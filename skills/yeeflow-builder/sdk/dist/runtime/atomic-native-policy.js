import { product } from '../contracts/product-profile.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { requireValue } from '../contracts/values.js';
import basic from '../contracts/native-basic-list.generated.js';
import fields from '../contracts/native-fields.generated.js';
import form from '../contracts/native-form.generated.js';
import view from '../contracts/native-view.generated.js';
import { productionListObjectWriteHash, productionViewToolHashes } from '../contracts/production-atomic-create.generated.js';
import { applicationSaveToolHash } from './mcp-tool-revisions.js';
import { canonicalReleaseJson } from './resource-release.js';
import { currentCliResourceSource } from './cli-release.js';
/** These endpoints share selected wire contracts, not native acceptance evidence. */
export function atomicNativeEndpoint(environment) {
    return product.endpoints[environment];
}
export function isAtomicNativeConnection(connection) {
    return matchesMcpEndpoint(connection);
}
export const productionAtomicContractHashes = Object.freeze([...new Set([
        applicationSaveToolHash, productionListObjectWriteHash, ...Object.values(productionViewToolHashes), ...Object.values(basic.tools).map(t => t.declarationHash),
        ...Object.values(fields.tools).map(t => t.declarationHash), ...Object.values(form.tools).map(t => t.declarationHash),
        ...Object.values(view.tools).map(t => t.declarationHash)
    ])].sort());
export function isProductionAtomicSnapshotBound(binding, release, publication) {
    requireValue(binding.environment === 'production' && isNativeHost(binding.host), 'ContractMismatch', 'binding');
    return publication?.environment === 'production' && publication.host === binding.host
        && publication.components.resources.productionBinding === true
        && canonicalReleaseJson(release) === canonicalReleaseJson(currentCliResourceSource(publication).lock);
}
