import { deepFreeze, exact, requireValue, sha256 } from '../contracts/values.js';
import { catalogKind, normalizedScopes, scopeAllows, resourcePath } from '../resources/index.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { canonicalReleaseJson, resourceDigest } from './resource-release.js';
async function bindingRefs(catalog, agentType, signal) {
    const instruction = await catalog.resolveInstruction(agentType, signal);
    const paths = new Map(instruction.preloads.map(entry => [entry.relativePath, entry]));
    for (const fragment of instruction.fragments)
        paths.set(fragment.document.relativePath, fragment.document);
    // The release lock pins every on-demand resource, beyond this preloaded subset.
    const resources = [...paths.values()].sort((a, b) => a.relativePath < b.relativePath ? -1 : 1)
        .map(entry => ({ relativePath: entry.relativePath, contentHash: entry.contentHash, length: entry.length }));
    return { resources, scopes: instruction.allowedScopes };
}
function fixedReader(catalog, ref, profileContent, scopes) {
    return Object.freeze({ ref, profileContent,
        get: (path, signal) => catalog.get(path, scopes, signal),
        resolveSchema: (request, signal) => {
            requireValue(request.usage === 'original' || request.agentType === ref.agentType, 'SnapshotAgentMismatch', 'schema');
            return catalog.resolveSchema(request, scopes, signal);
        },
        resolveInstruction: (signal) => catalog.resolveInstruction(ref.agentType, signal) });
}
/** Caller retains ref plus the original release/profile in T08. No persistence or latest selection here. */
export async function createResourceSnapshot(catalog, agentType, profile, signal) {
    const source = { root: profile.root, relativePath: resourcePath(profile.relativePath) };
    const binding = await bindingRefs(catalog, agentType, signal);
    const document = await catalog.fileCache.read({ root: source.root, relativePath: source.relativePath, namespace: 'profile-new-run',
        authorize: () => resourcePath(source.relativePath), ...(signal ? { signal } : {}) });
    requireValue(document.content.trim(), 'EmptyProfile', source.relativePath);
    const material = { formatVersion: '1.0', sdkVersion: '0.1.0', protocolVersion: '1.0',
        release: catalog.lock, agentType, profile: { relativePath: source.relativePath, contentHash: document.contentHash, length: document.length }, resources: binding.resources };
    const ref = deepFreeze({ ...material, snapshotHash: resourceDigest(canonicalReleaseJson(material)) });
    return fixedReader(catalog, ref, document.content, binding.scopes);
}
function validateRef(ref) {
    exact(ref, ['formatVersion', 'sdkVersion', 'protocolVersion', 'release', 'agentType', 'profile', 'resources', 'snapshotHash'], [], 'snapshot');
    exact(ref.profile, ['relativePath', 'contentHash', 'length'], [], 'snapshot.profile');
    requireValue(ref.formatVersion === '1.0' && ref.sdkVersion === '0.1.0' && ref.protocolVersion === '1.0', 'SnapshotVersionMismatch', 'snapshot');
    resourcePath(ref.profile.relativePath);
    sha256(ref.profile.contentHash);
    requireValue(Number.isSafeInteger(ref.profile.length) && ref.profile.length > 0, 'InvalidProfileLength', 'snapshot');
    for (const resource of ref.resources) {
        exact(resource, ['relativePath', 'contentHash', 'length'], [], 'snapshot.resources');
        resourcePath(resource.relativePath);
        sha256(resource.contentHash);
    }
    const { snapshotHash, ...material } = ref;
    requireValue(sha256(snapshotHash) === resourceDigest(canonicalReleaseJson(material)), 'SnapshotHashMismatch', 'snapshot');
    return snapshotHash;
}
export async function restoreResourceSnapshot(ref, options, profileRoot, signal) {
    validateRef(ref);
    // Fix the input before awaiting I/O; callers cannot change a reference during restore.
    const fixed = deepFreeze(structuredClone(ref)), catalog = new LocalResourceCatalog({ ...options, lock: fixed.release });
    const binding = await bindingRefs(catalog, fixed.agentType, signal);
    requireValue(canonicalReleaseJson(binding.resources) === canonicalReleaseJson(fixed.resources), 'SnapshotResourceMismatch', 'snapshot');
    const profile = await catalog.fileCache.read({ root: profileRoot, relativePath: fixed.profile.relativePath,
        namespace: 'profile:' + fixed.profile.contentHash, expectedHash: fixed.profile.contentHash, expectedLength: fixed.profile.length,
        authorize: () => resourcePath(fixed.profile.relativePath), ...(signal ? { signal } : {}) });
    return fixedReader(catalog, fixed, profile.content, binding.scopes);
}
/** Retains the caller's scopes and exact Catalog release; no synthetic Agent profile. */
export async function createCatalogSnapshot(catalog, paths, allowedScopes, signal) {
    signal?.throwIfAborted();
    const scopes = deepFreeze([...allowedScopes]), fixedPaths = deepFreeze([...paths]), normalized = normalizedScopes(scopes);
    const lock = catalog.lock, get = catalog.get, verify = catalog.verifyRelease, releaseDirectory = catalog.releaseDirectory;
    exact(lock, ['formatVersion', 'resourceVersion', 'packageSha256', 'manifestSha256', 'sourceRevision', 'sdkVersion', 'protocolVersion'], [], 'catalog.lock');
    const lockBytes = canonicalReleaseJson(lock), release = deepFreeze(structuredClone(lock));
    const check = () => {
        signal?.throwIfAborted();
        requireValue(catalog.lock === lock && catalog.get === get && catalog.verifyRelease === verify && catalog.releaseDirectory === releaseDirectory && canonicalReleaseJson(lock) === lockBytes, 'CatalogSourceChanged', 'catalog');
    };
    requireValue(typeof get === 'function' && typeof verify === 'function' && new Set(fixedPaths).size === fixedPaths.length, 'InvalidCatalogSnapshotSource', 'catalog/paths');
    check();
    await verify.call(catalog, signal);
    check();
    const resources = [];
    for (const path of fixedPaths) {
        resourcePath(path);
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
        check();
        const document = await get.call(catalog, path, scopes, signal);
        check();
        requireValue(document.relativePath === path && document.kind === catalogKind(path) && typeof document.content === 'string'
            && document.contentHash === resourceDigest(document.content) && document.length === Buffer.byteLength(document.content), 'CatalogDocumentMismatch', path);
        resources.push({ relativePath: path, contentHash: document.contentHash, length: document.length });
    }
    check();
    const material = { kind: 'Catalog', formatVersion: '1.0', sdkVersion: '0.1.0', protocolVersion: '1.0',
        release, allowedScopes: scopes, resources };
    check();
    return deepFreeze({ ...material, snapshotHash: resourceDigest(canonicalReleaseJson(material)) });
}
export async function restoreCatalogSnapshot(ref, options, signal) {
    exact(ref, ['kind', 'formatVersion', 'sdkVersion', 'protocolVersion', 'release', 'allowedScopes', 'resources', 'snapshotHash'], [], 'snapshot');
    const { snapshotHash, ...material } = ref;
    requireValue(ref.kind === 'Catalog' && ref.formatVersion === '1.0' && ref.sdkVersion === '0.1.0' && ref.protocolVersion === '1.0'
        && sha256(snapshotHash) === resourceDigest(canonicalReleaseJson(material)), 'CatalogSnapshotMismatch', 'snapshot');
    const fixed = deepFreeze(structuredClone(ref)), catalog = new LocalResourceCatalog({ ...options, lock: fixed.release });
    const actual = await createCatalogSnapshot(catalog, fixed.resources.map(r => r.relativePath), fixed.allowedScopes, signal);
    requireValue(canonicalReleaseJson(actual) === canonicalReleaseJson(fixed), 'CatalogSnapshotMismatch', 'resources');
    return { ref: fixed, catalog };
}
