import { assertResourceReleaseIdentity, validateResourceContents } from '../contracts/fixed-resources.js';
import { canonicalJson, requireValue } from '../contracts/values.js';
import { catalogKind, normalizedScopes, resourcePath, scopeAllows } from '../resources/index.js';
/** Read a complete fixed resource set through Catalog with the caller's existing scopes. */
export async function loadCompleteBuilderResources(resourceCatalog, requestedPaths, allowedScopes, signal) {
    const paths = requestedPaths.map(resourcePath), scopes = [...allowedScopes], normalized = normalizedScopes(scopes);
    assertResourceReleaseIdentity(resourceCatalog.lock);
    const lock = structuredClone(resourceCatalog.lock);
    const unchanged = () => requireValue(canonicalJson(resourceCatalog.lock) === canonicalJson(lock), 'MixedResourceRelease', 'catalog');
    signal?.throwIfAborted();
    const manifest = await resourceCatalog.getReleaseManifest(signal);
    unchanged();
    requireValue(manifest.resourceVersion === lock.resourceVersion && manifest.source.revision === lock.sourceRevision
        && manifest.sourceInventory && manifest.sourceInventory.agents === manifest.agents.length, 'CompleteBuilderResourcePublicationRequired', 'catalog');
    const selected = new Map();
    for (const path of paths) {
        const matching = manifest.files.filter(file => file.path === path || file.path.startsWith(path + '/'));
        requireValue(matching.length > 0, 'MissingRequiredResource', path);
        for (const file of matching) {
            const kind = catalogKind(file.path);
            if (!kind || kind === 'Schema' && !file.path.endsWith('.json'))
                continue;
            requireValue(scopeAllows(file.path, normalized), 'ResourceScopeDenied', file.path);
            selected.set(file.path, kind);
        }
        requireValue([...selected.keys()].some(file => file === path || file.startsWith(path + '/')), 'UnsupportedResourceKind', path);
    }
    const result = [];
    for (const [path, kind] of [...selected].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
        signal?.throwIfAborted();
        const document = await resourceCatalog.get(path, scopes, signal);
        unchanged();
        const identity = manifest.files.find(file => file.path === path);
        requireValue(document.relativePath === path && document.kind === kind && document.contentHash === identity.sha256, 'FixedResourceIdentityMismatch', path);
        result.push({ relativePath: path, kind, content: document.content, contentHash: document.contentHash });
    }
    validateResourceContents(result);
    signal?.throwIfAborted();
    return result;
}
