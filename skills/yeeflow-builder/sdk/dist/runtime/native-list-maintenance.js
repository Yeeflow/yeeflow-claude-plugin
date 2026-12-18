import { requireListOperation } from './list-operation-contract.js';
import { deepFreeze, exact, int64, object, requireValue, sha256 } from '../contracts/values.js';
import { parseMcpBody, validateFormWire } from '../adapters/index.js';
import { decodeListMaintenanceFields, decodeListMaintenanceRoot, decodeMaintenanceFormIds, decodeMaintenanceOwner } from '../adapters/list-maintenance/index.js';
import { patchExistingListFields, patchListMetadata } from '../core/domains/list/index.js';
import { contentHash, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { asJson, same } from './step-record.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { listCurrentResources, readListFieldFormulaResources } from './list-current-resources.js';
export const listMaintenanceContracts = deepFreeze({
    List: { tool: 'appbuilder_list_write', toolHash: 'e8c4a89d54246e1a33d39105423445bed3357dab221a165664a5dccd9915bb39', operationHash: 'a79e6308b05e828dbe7eea355689da96556546d467da69e47ca3fa037e613a1e' },
    Fields: { tool: 'appbuilder_list_fields_write', toolHash: '06cf00fb4e11ceb9139c92e93edd1186acc1bfb94f5ab9f16a7eef3d1c866a3f', operationHash: '523f77956ce74ef30078d09b9b1a93e1ab5f8b54ea289755bb8779bc0bc10286' }
});
export async function prepareNativeListMaintenance(input, reads, source, signal) {
    return buildNativeListMaintenance(input, reads, source, true, signal);
}
async function buildNativeListMaintenance(input, reads, source, current, signal) {
    asJson({ input, reads, source });
    const fixed = structuredClone({ input, reads, source });
    const target = fixed.input.target, kind = fixed.input.kind;
    requireValue(kind === 'List' || kind === 'Fields', 'UnsupportedListMaintenanceKind', 'kind');
    exact(fixed.input, ['kind', 'target', kind === 'List' ? 'patch' : 'patches'], [], 'input');
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    requireValue(int64(target.objectId) === int64(target.listId), 'ListMaintenanceOwnerMismatch', 'objectId');
    exact(fixed.reads, ['contract', 'metadata', kind === 'List' ? 'list' : 'fields'], [], 'reads');
    const operation = object(parseMcpBody(fixed.reads.contract), 'contract');
    requireListOperation(asJson(operation), kind, 'Update');
    const operationHash = contentHash(asJson(operation));
    const contract = { ...listMaintenanceContracts[kind], operationHash };
    const owner = decodeMaintenanceOwner(fixed.reads.metadata, target);
    requireValue(!owner.readOnly, 'ReadOnlyListMaintenance', 'metadata');
    requireValue(fixed.source.ref.agentType === (target.listType === 1 ? 'ListAgent' : 'DocmentLibraryPlanAgent'), 'ListMaintenanceSnapshotAgentMismatch', 'source');
    const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
    const catalog = current ? await listCurrentResources(fixed.source, snapshot, signal) : snapshot;
    const resources = [];
    let before, change, ids;
    if (fixed.input.kind === 'List') {
        const root = decodeListMaintenanceRoot(fixed.reads.list, owner);
        const patch = fixed.input.patch;
        const actionChange = patch.LayoutView && ['add', 'edit', 'view'].some(key => Object.hasOwn(patch.LayoutView, key));
        const formIds = actionChange ? decodeMaintenanceFormIds(owner) : undefined;
        change = { Metadata: patchListMetadata(root, patch, formIds) };
        before = root;
        ids = [target.listId];
    }
    else {
        const fields = decodeListMaintenanceFields(fixed.reads.fields, owner);
        requireValue(Array.isArray(fixed.input.patches), 'InvalidFieldPatches', 'patches');
        const fieldTypes = new Set();
        let needsFormula = false;
        for (const patch of fixed.input.patches) {
            if (patch.rules === undefined && patch.presentation === undefined && patch.formula === undefined && patch.dateDefault === undefined)
                continue;
            const fieldType = fields.find(field => field.definition.FieldID === patch.fieldId && !field.readOnly)?.definition.Type;
            fieldTypes.add(fieldType);
            if (patch.formula !== undefined && fieldType === 'calculated-column')
                needsFormula = true;
        }
        for (const fieldType of fieldTypes) {
            requireValue(typeof fieldType === 'string' && /^[a-z][a-z0-9_-]*$/.test(fieldType), 'ExistingFieldNotWritable', 'fieldPatch');
            const path = `schemas/datalist/field/${fieldType}/schema.json`;
            const resource = await catalog.get(path, signal);
            requireValue(resource?.kind === 'Schema', 'MissingFieldSchema', path);
            resources.push({ relativePath: resource.relativePath, content: resource.content, contentHash: resource.contentHash, kind: resource.kind });
        }
        if (needsFormula)
            resources.push(...await readListFieldFormulaResources(fixed.source, signal));
        const upserts = patchExistingListFields(fields, fixed.input.patches, resources);
        change = { Fields: { Upserts: upserts } };
        before = fields.map(field => field.definition);
        ids = upserts.map(field => int64(field.FieldID));
    }
    signal?.throwIfAborted();
    const argumentsValue = { applicationId: target.applicationId, listId: target.listId, input: { Mode: 'Update', ...change } };
    validateFormWire(argumentsValue, operation.InputSchema);
    const artifact = { kind: 'NativeListMaintenance', contract, target, operation: 'Update', arguments: argumentsValue,
        baselineHash: contentHash(before), readsHash: contentHash(asJson(fixed.reads)), approvalHash: contentHash(asJson(fixed.input)), snapshotHash: fixed.source.ref.snapshotHash,
        resources, expectedReceipt: { Kind: kind, ListId: target.listId, ObjectIds: ids.map(id => int64(id)) } };
    return deepFreeze({ ...artifact, requestHash: contentHash(asJson(artifact)) });
}
export async function revalidateNativeListMaintenance(artifact, input, reads, source, signal) {
    const rebuilt = await buildNativeListMaintenance(input, reads, source, false, signal);
    const { requestHash, ...prepared } = artifact;
    requireValue(contentHash(asJson(prepared)) === requestHash && same(artifact, {
        ...rebuilt, readsHash: artifact.readsHash, requestHash,
        contract: { ...rebuilt.contract, operationHash: artifact.contract.operationHash },
    }), 'ListMaintenanceArtifactMismatch', 'request');
    return deepFreeze(structuredClone(artifact));
}
export function decodeNativeListMaintenanceReceipt(artifact, requestHash, response) {
    const { requestHash: expected, ...prepared } = artifact;
    requireValue(sha256(requestHash) === expected && contentHash(asJson(prepared)) === expected, 'ListMaintenanceArtifactMismatch', 'requestHash');
    try {
        const body = object(parseMcpBody(response), 'response');
        if (body.Receipt !== undefined) {
            const receipt = object(body.Receipt, 'Receipt');
            requireValue(receipt.Deleted === false && (receipt.DeletedIds == null || same(receipt.DeletedIds, [])), 'UnexpectedListMaintenanceDeletion', 'Receipt');
        }
        return decodeNumericReceipt(body, 'List', { success: 0, failed: [] }, artifact.expectedReceipt);
    }
    catch {
        return validateResult({ status: 'Unknown', partialReceipts: [], error: { code: 'ListMaintenanceUncertain', paths: [], source: 'Protocol', disposition: 'manual' } });
    }
}
