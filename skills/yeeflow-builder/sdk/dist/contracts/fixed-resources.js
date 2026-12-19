import { exact, requireValue, sha256 } from './values.js';
import { contentDigest } from './content-digest.js';
/** The snapshot binds this complete identity to verified resource bytes; it is not a domain policy version. */
export function assertResourceReleaseIdentity(value) {
    const lock = exact(value, ['formatVersion', 'resourceVersion', 'packageSha256', 'manifestSha256', 'sourceRevision', 'sdkVersion', 'protocolVersion'], [], 'release');
    requireValue(lock.formatVersion === '1.0' && lock.sdkVersion === '0.1.0' && lock.protocolVersion === '1.0'
        && typeof lock.resourceVersion === 'string' && /^(?:uat|production)-[a-f0-9]{64}$/.test(lock.resourceVersion)
        && typeof lock.sourceRevision === 'string' && /^[a-f0-9]{40}$/.test(lock.sourceRevision), 'InvalidResourceReleaseLock', 'release');
    sha256(lock.packageSha256);
    sha256(lock.manifestSha256);
}
// A Store restore creates fresh objects for the same release. Reuse digest work
// only for identical immutable strings, never by path, caller identity or hash alone.
// Limit retained text and entry count independently. No document is served from here.
const verifiedText = new Map();
const maxUnits = 8 * 1024 * 1024;
let retainedUnits = 0;
function verifyContent(content, hash, path) {
    if (verifiedText.get(hash) === content)
        return;
    requireValue(contentDigest(content) === hash, 'ResourceHashMismatch', path);
    if (content.length > maxUnits || verifiedText.has(hash))
        return;
    if (verifiedText.size >= 4096 || retainedUnits + content.length > maxUnits) {
        verifiedText.clear();
        retainedUnits = 0;
    }
    verifiedText.set(hash, content);
    retainedUnits += content.length;
}
/** Check exact UTF-8 bytes before a domain consumes any resource JSON. */
export function validateResourceContents(resources) {
    requireValue(Array.isArray(resources), 'InvalidArray', 'resources');
    const paths = new Set();
    for (const resource of resources) {
        exact(resource, ['relativePath', 'content', 'contentHash', 'kind'], [], 'resources');
        requireValue(typeof resource.content === 'string', 'InvalidResource', 'content');
        sha256(resource.contentHash);
        requireValue(typeof resource.relativePath === 'string' && /^[a-z][a-z-]*\/.+/.test(resource.relativePath)
            && !resource.relativePath.split('/').some((p) => ['', '.', '..'].includes(p))
            && !resource.relativePath.includes('\\') && !resource.relativePath.startsWith('resources/'), 'InvalidResourcePath', 'relativePath');
        requireValue(['Schema', 'Sample', 'Skill', 'BestPractice', 'Prompt', 'Default', 'Sdk', 'Timezone'].includes(resource.kind), 'InvalidResourceKind', 'kind');
        requireValue(!paths.has(resource.relativePath), 'DuplicateFixedResource', resource.relativePath);
        paths.add(resource.relativePath);
        verifyContent(resource.content, resource.contentHash, resource.relativePath);
    }
}
export function requireFixedResource(resources, path, kind) {
    return requireFixedResources(resources, [[path, kind]]).get(path);
}
/** Resolve the complete consumed set before parsing its first member. Other fixed resources are retained. */
export function requireFixedResources(resources, required) {
    validateResourceContents(resources);
    const selected = new Map();
    for (const [path, kind] of required) {
        const resource = resources.find(r => r.relativePath === path);
        requireValue(resource, 'MissingFixedResource', path);
        requireValue(resource.kind === kind, 'FixedResourceKindMismatch', path);
        selected.set(path, resource);
    }
    return selected;
}
