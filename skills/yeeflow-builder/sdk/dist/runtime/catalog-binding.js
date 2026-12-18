import { canonicalJson, deepFreeze, requireValue } from '../contracts/values.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
/** Release identity belongs to the current Catalog; domain authority comes from its required document hashes. */
export function checkedResourceReleaseLock(value) {
    assertResourceReleaseIdentity(value);
    return deepFreeze(structuredClone(value));
}
export function captureCatalogLock(resourceCatalog, changedCode, signal) {
    const original = resourceCatalog.lock, release = checkedResourceReleaseLock(original);
    const bytes = canonicalJson(release);
    const check = () => {
        signal?.throwIfAborted();
        requireValue(resourceCatalog.lock === original && canonicalJson(resourceCatalog.lock) === bytes, changedCode, 'catalog.lock');
    };
    check();
    return { release, check };
}
