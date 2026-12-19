import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { canonicalJson, deepFreeze, object, requireValue, sha256 } from '../contracts/values.js';
import { resourcePath } from '../resources/index.js';
export const resourceDigest = (bytes) => sha256(createHash('sha256').update(bytes).digest('hex'));
export const canonicalReleaseJson = (value) => canonicalJson(value) + '\n';
export function parseReleaseBytes(packageText, manifestText, lockText) {
    const pkg = JSON.parse(packageText), manifest = JSON.parse(manifestText), lock = JSON.parse(lockText);
    requireValue((pkg.formatVersion === '1.0' || pkg.formatVersion === '2.0') && lock.formatVersion === '1.0' && manifest.formatVersion === '1.0', 'ReleaseFormatMismatch', 'release');
    requireValue(resourceDigest(packageText) === sha256(lock.packageSha256), 'PackageHashMismatch', 'release');
    requireValue(resourceDigest(manifestText) === sha256(lock.manifestSha256), 'ManifestHashMismatch', 'release');
    if (pkg.formatVersion === '1.0') {
        requireValue(canonicalReleaseJson(pkg.manifest) === manifestText, 'MixedManifest', 'release');
    }
    else {
        requireValue(pkg.manifestSha256 === lock.manifestSha256 && Array.isArray(pkg.blocks)
            && pkg.blocks.length > 0 && pkg.blocks.length <= 16, 'MixedManifest', 'release');
        const files = [];
        for (const block of pkg.blocks) {
            requireValue(typeof block === 'string', 'InvalidResourceBlock', 'release');
            const bytes = Buffer.from(block, 'base64');
            requireValue(bytes.toString('base64') === block, 'NonCanonicalBase64', 'release');
            const content = JSON.parse(gunzipSync(bytes, { maxOutputLength: 4 * 1024 * 1024 }).toString('utf8'));
            requireValue(Array.isArray(content) && content.length > 0, 'InvalidResourceBlock', 'release');
            for (const text of content) {
                const file = manifest.files[files.length];
                requireValue(file && typeof text === 'string', 'PackageFileSetMismatch', 'release');
                files.push({ path: file.path, base64: Buffer.from(text).toString('base64') });
            }
        }
        pkg.files = files;
    }
    requireValue((manifest.environment === 'uat' || manifest.environment === 'production') && manifest.sdkVersion === '0.1.0' && manifest.protocolVersion === '1.0'
        && lock.sdkVersion === manifest.sdkVersion && lock.protocolVersion === manifest.protocolVersion, 'ReleaseVersionMismatch', 'release');
    requireValue(pkg.formatVersion === (manifest.environment === 'production' ? '2.0' : '1.0'), 'ReleaseEnvironmentMismatch', 'package');
    requireValue(lock.sourceRevision === manifest.source.revision && /^[a-f0-9]{40}$/.test(lock.sourceRevision), 'MixedSourceRevision', 'release');
    requireValue(lock.resourceVersion === manifest.resourceVersion, 'MixedResourceVersion', 'release');
    const { resourceVersion, ...material } = manifest;
    requireValue(resourceVersion === manifest.environment + '-' + resourceDigest(canonicalReleaseJson(material)), 'ResourceVersionMismatch', 'release');
    const paths = manifest.files.map(file => resourcePath(file.path));
    requireValue(canonicalReleaseJson(paths) === canonicalReleaseJson([...new Set(paths)].sort()), 'UnsortedOrDuplicateFiles', 'release');
    requireValue(new Set(paths.map(path => path.toLowerCase())).size === paths.length, 'CaseAlias', 'release');
    requireValue(canonicalReleaseJson(pkg.files.map((file) => file.path)) === canonicalReleaseJson(paths), 'PackageFileSetMismatch', 'release');
    const included = new Set(paths);
    const generatedPaths = new Set();
    const agentDeclarations = new Map();
    for (let i = 0; i < paths.length; i++) {
        const file = manifest.files[i], encoded = pkg.files[i].base64;
        requireValue(typeof encoded === 'string', 'InvalidBase64', file.path);
        const bytes = Buffer.from(encoded, 'base64');
        requireValue(bytes.toString('base64') === encoded, 'NonCanonicalBase64', file.path);
        requireValue(Number.isSafeInteger(file.length) && bytes.length === file.length, 'FileLengthMismatch', file.path);
        requireValue(resourceDigest(bytes) === sha256(file.sha256), 'FileHashMismatch', file.path);
        for (const ref of file.references)
            requireValue(included.has(resourcePath(ref.path)), 'MissingDependency', ref.path);
        if (manifest.sourceInventory && file.path.startsWith('agents/') && file.path.endsWith('/definition.json')) {
            const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
            agentDeclarations.set(file.path, object(JSON.parse(text), file.path));
        }
    }
    // The lock proves integrity; inclusion/licensing is separate from Catalog scope.
    requireValue(manifest.license?.mode === 'local-uat-only' && manifest.license.distributionApproved === false, 'UnsupportedLicenseMode', 'release');
    for (const agent of manifest.agents) {
        requireValue(included.has(resourcePath(agent.path)), 'MissingAgent', agent.path);
        for (const schema of agent.modelSchemas) {
            requireValue(included.has(resourcePath(schema.sourcePath)) && included.has(resourcePath(schema.projectionPath)), 'MissingModelSchema', agent.path);
            generatedPaths.add(schema.projectionPath);
        }
    }
    if (manifest.sourceInventory) {
        const inventory = manifest.sourceInventory;
        const resources = inventory.resources;
        requireValue(Array.isArray(resources) && inventory.files > 0 && resources.length === inventory.files
            && inventory.agents === manifest.agents.length, 'IncompleteSourceInventory', 'release');
        const sourcePaths = resources.map(file => resourcePath(file.path)), sourceSet = new Set(sourcePaths);
        requireValue(canonicalReleaseJson(sourcePaths) === canonicalReleaseJson([...sourceSet].sort()), 'IncompleteSourceInventory', 'release');
        const filesByPath = new Map(manifest.files.map(file => [file.path, file]));
        for (const file of resources) {
            const packed = filesByPath.get(file.path);
            requireValue(packed && packed.length === file.length && packed.sha256 === file.sha256, 'SourceInventoryMismatch', file.path);
        }
        requireValue(resourceDigest(canonicalReleaseJson(resources)) === manifest.source.selectedContentSha256, 'SourceInventoryHashMismatch', 'release');
        requireValue(canonicalReleaseJson(sourcePaths.filter(path => path.startsWith('agents/') && path.endsWith('/definition.json')))
            === canonicalReleaseJson(manifest.agents.map(agent => agent.path).sort())
            && new Set(manifest.agents.map(agent => agent.agentType)).size === manifest.agents.length, 'IncompleteAgentInventory', 'release');
        for (const agent of manifest.agents) {
            const declaration = agentDeclarations.get(agent.path);
            const resources = object(declaration?.resources, agent.path);
            const scopes = Object.hasOwn(resources, 'allowedResourceScopes') ? resources.allowedResourceScopes : [];
            requireValue(declaration?.agentType === agent.agentType && canonicalReleaseJson(scopes) === canonicalReleaseJson(agent.allowedResourceScopes), 'AgentSourceMismatch', agent.path);
        }
        const summary = 'prompts/capabilities/control-behavior.generated.md';
        if (manifest.agents.some(agent => filesByPath.get(agent.path)?.references.some(ref => ref.path === summary && ref.relation === 'provider-control-behavior-summary')))
            generatedPaths.add(summary);
        requireValue(paths.every(path => sourceSet.has(path) !== generatedPaths.has(path)), 'SourceInventoryMismatch', 'release files');
    }
    return deepFreeze({ manifest, lock, files: pkg.files });
}
/** Shared with the T03 CLI; no second verifier or product reader in Runtime. */
export function verifyReleaseBytes(packageText, manifestText, lockText) {
    const release = parseReleaseBytes(packageText, manifestText, lockText);
    return { resourceVersion: release.lock.resourceVersion, files: release.files.length,
        bytes: Buffer.byteLength(packageText), packageSha256: release.lock.packageSha256 };
}
