import { deepFreeze, requireValue } from '../contracts/values.js';
import { catalogKind, normalizedScopes, resourcePath, scopeAllows } from '../resources/index.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { canonicalReleaseJson, resourceDigest } from './resource-release.js';
/** Bind actual verified publication bytes; a version string or caller-supplied manifest is not evidence. */
export async function openCurrentResourceAuthority(catalog, signal) {
    signal?.throwIfAborted();
    requireValue(catalog instanceof LocalResourceCatalog, 'VerifiedResourceCatalogRequired', 'catalog');
    const release = catalog.lock, releaseDirectory = catalog.releaseDirectory;
    const checkBinding = () => requireValue(catalog.lock === release && catalog.releaseDirectory === releaseDirectory, 'MixedResourceRelease', 'catalog');
    const manifest = await LocalResourceCatalog.prototype.getReleaseManifest.call(catalog, signal);
    checkBinding();
    const inventory = manifest.sourceInventory?.resources;
    requireValue(inventory, 'CompleteCurrentResourcePublicationRequired', 'resources');
    requireValue(manifest.resourceVersion === release.resourceVersion && manifest.source.revision === release.sourceRevision
        && resourceDigest(canonicalReleaseJson(manifest)) === release.manifestSha256, 'MixedResourceRelease', 'catalog');
    const sourceByPath = new Map(inventory.map(file => [file.path, file]));
    return deepFreeze({ release, manifest, async read(relativePath, allowedScopes, readSignal = signal) {
            readSignal?.throwIfAborted();
            const path = resourcePath(relativePath), kind = catalogKind(path), scopes = Object.freeze([...allowedScopes]);
            requireValue(kind && scopeAllows(path, normalizedScopes(scopes)), 'ResourceScopeDenied', path);
            checkBinding();
            const source = sourceByPath.get(path);
            requireValue(source, 'MissingRequiredResource', path);
            const document = await LocalResourceCatalog.prototype.get.call(catalog, path, scopes, readSignal);
            readSignal?.throwIfAborted();
            checkBinding();
            requireValue(document.relativePath === path && document.kind === kind && document.length === source.length
                && Buffer.byteLength(document.content) === source.length && document.contentHash === source.sha256
                && resourceDigest(document.content) === source.sha256, 'FixedResourceIdentityMismatch', path);
            return document;
        } });
}
