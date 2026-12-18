import { product } from '../contracts/product-profile.js';
import { isNativeHost } from '../contracts/native-host.js';
import { requireValue } from '../contracts/values.js';
import basic from '../contracts/native-basic-list.generated.js';
import execution from '../contracts/basic-list-execution.generated.js';
import fields from '../contracts/native-fields.generated.js';
import form from '../contracts/native-form.generated.js';
import view from '../contracts/native-view.generated.js';
import app from '../contracts/native-app.generated.js';
import { productionListObjectWriteHash, productionViewToolHashes } from '../contracts/production-atomic-create.generated.js';
import { applicationSaveToolHash } from './mcp-tool-revisions.js';
import { canonicalReleaseJson } from './resource-release.js';
import { currentCliResourceSource } from './cli-release.js';
/** These endpoints share selected wire contracts, not native acceptance evidence. */
export function atomicNativeEndpoint(environment) {
    return product.endpoints[environment];
}
export function isAtomicNativeConnection(connection) {
    return ['uat', 'production'].includes(connection.environment) && connection.endpoint === atomicNativeEndpoint(connection.environment);
}
export const productionAtomicContractHashes = Object.freeze([...new Set([
        applicationSaveToolHash, productionListObjectWriteHash, ...Object.values(productionViewToolHashes), ...Object.values(basic.tools).map(t => t.declarationHash),
        ...Object.values(fields.tools).map(t => t.declarationHash), ...Object.values(form.tools).map(t => t.declarationHash),
        ...Object.values(view.tools).map(t => t.declarationHash)
    ])].sort());
/** Production enables only the implemented atomic paths. No registration-wide fallback. */
export function checkProductionAtomicBinding(binding) {
    const root = binding.adapterBinding === execution.adapterBinding && binding.objectId === 'list.info'
        && binding.operation === 'create' && binding.toolName === 'appbuilder_list_write';
    const append = binding.adapterBinding === fields.adapterBinding && binding.objectId === 'list.fields'
        && binding.operation === 'create' && binding.toolName === 'appbuilder_list_fields_write';
    const forms = binding.adapterBinding === form.adapterBinding && (binding.objectId === 'list.form' && ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write'
        || binding.objectId === 'list.form-display' && binding.operation === 'update' && binding.toolName === 'appbuilder_list_write');
    const views = binding.adapterBinding === view.adapterBinding && binding.objectId === 'list.view'
        && (['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write'
            || binding.operation === 'create' && binding.toolName === 'appbuilder_list_contract'
            || binding.operation === 'read' && binding.toolName === 'appbuilder_list_object_get');
    const shell = binding.adapterBinding === app.adapterBinding && binding.objectId === 'app.info'
        && binding.operation === 'create' && binding.toolName === 'appbuilder_application_save';
    const selected = [basic.tools, fields.tools, form.tools, view.tools].flatMap(tools => Object.entries(tools))
        .find(([name]) => name === binding.toolName)?.[1];
    requireValue(binding.environment === 'production' && isNativeHost(binding.host) && (root || append || forms || views || shell)
        && binding.contractHash === (shell ? applicationSaveToolHash : views
            ? productionViewToolHashes[binding.toolName] : selected?.declarationHash), 'ContractMismatch', 'production.atomicBinding');
}
export function isProductionAtomicSnapshotBound(binding, release, publication) {
    checkProductionAtomicBinding(binding);
    return publication?.environment === 'production' && publication.host === binding.host
        && publication.components.resources.productionBinding === true
        && canonicalReleaseJson(release) === canonicalReleaseJson(currentCliResourceSource(publication).lock);
}
