import { pinnedTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { parseMcpBody } from '../adapters/index.js';
import { checkedListWorkflowExecutionInput, listWorkflowLogicalTarget, prepareListWorkflowBundle } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { assertJson, canonicalJson, exact, object, requireValue, sha256 } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { prepareListWorkflowDefinitionEdit, bindListWorkflowTriggerFields, prepareNativeListWorkflowCreate, prepareSavedNativeListWorkflowUpdate, listWorkflowNativeFactsHash } from './list-workflow-native-codec.js';
import { validateListWorkflowCreateReads } from './list-workflow-create-reads.js';
import policies from '../contracts/list-workflow-store-policies.generated.js';
import pins from '../contracts/native-bundle.generated.js';
const json = (v) => { assertJson(v); return v; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export const LIST_WORKFLOW_EXECUTION_BINDING = 'codex-local-list-workflow-t15-v1';
export const listWorkflowSaveToolHash = sha256(pins.tools[pinnedTool('appbuilder_list_object_write')].declarationHash);
export const listWorkflowExecutionFactsHash = contentHash(json({ original: listWorkflowNativeFactsHash, policies: policies.map(p => ({ path: p.relativePath, hash: p.contentHash })) }));
export function rebuildListWorkflowExecution(value) {
    const input = checkedListWorkflowExecutionInput(value), prep = input.preparation;
    requireValue(input.nativeFactsHash === listWorkflowExecutionFactsHash && input.publication.environment === 'uat'
        && isNativeHost(input.publication.host) && input.publication.endpoint === pins.endpoint, 'BundleStorePublicationMismatch', 'publication/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    requireValue(input.resources.every(r => scopeAllows(r.relativePath, scopes)), 'BundleStoreScopeMismatch', 'resources');
    const resources = input.resources.filter(r => r.kind !== 'Default');
    if (prep.kind === 'Create') {
        exact(prep, ['kind', 'workflow', 'nativeInput', 'reads'], [], 'preparation');
        exact(prep.nativeInput, ['definitionResourceId', 'hostReads'], [], 'nativeInput');
        requireValue(input.operation === 'Create' && same(prep.workflow.target, listWorkflowLogicalTarget(input.target))
            && object(object(parseMcpBody(prep.nativeInput.hostReads.listInfo), 'listInfo').Data, 'listInfo.Data').WorkspaceID === input.target.workspaceId, 'BundleStoreNecessaryReadMismatch', 'target/listInfo');
        validateListWorkflowCreateReads(prep.reads, prep.workflow, prep.nativeInput.definitionResourceId);
        const hostReads = { metadata: prep.nativeInput.hostReads.metadata, listInfo: prep.nativeInput.hostReads.listInfo };
        const workflow = bindListWorkflowTriggerFields(prep.workflow, hostReads, input.publication);
        const logical = prepareListWorkflowBundle({ ...workflow, resources });
        const built = prepareNativeListWorkflowCreate(logical, { definitionResourceId: prep.nativeInput.definitionResourceId,
            hostReads }, input.publication);
        requireValue(same(input.changedPaths, logical.diff.map(d => d.path)), 'BundleStoreChangedPathsMismatch', 'changedPaths');
        return built;
    }
    if (prep.kind === 'DefinitionEdit')
        exact(prep, ['kind', 'baseline', 'reads', 'fields'], ['nodes', 'variables', 'pageurls', 'name', 'description', 'triggerConditions', 'triggerEdits', 'addTriggers'], 'preparation');
    else
        exact(prep, ['kind', 'baseline', 'reads', 'parent', 'fields'], prep.kind === 'TriggerTitleUpdate' ? ['triggerId', 'title'] : [], 'preparation');
    exact(prep.reads, ['bundle', 'metadata', 'listInfo', 'workflowMetadata'], [], 'reads');
    const baselineRead = object(parseMcpBody(prep.reads.bundle), 'bundle'), metadata = object(parseMcpBody(prep.reads.workflowMetadata), 'workflowMetadata');
    const listInfo = object(parseMcpBody(prep.reads.listInfo), 'listInfo');
    requireValue(baselineRead.Status === 0 && same(object(baselineRead.Data, 'bundle.Data').WorkflowBundle, prep.baseline)
        && object(listInfo.Data, 'listInfo.Data').WorkspaceID === input.target.workspaceId
        && metadata.AppId === input.target.appId && metadata.ListSetId === input.target.applicationId && metadata.ListId === input.target.listId
        && metadata.ProcessModelId === input.target.workflowId && metadata.Key === input.target.key && metadata.WorkflowType === 1
        && (prep.kind === 'DefinitionEdit' ? typeof metadata.Published === 'boolean' : metadata.Published === false), 'BundleStoreNecessaryReadMismatch', 'reads');
    if (prep.kind === 'DefinitionEdit') {
        const built = prepareListWorkflowDefinitionEdit(listWorkflowLogicalTarget(input.target), prep, resources, { metadata: prep.reads.metadata, listInfo: prep.reads.listInfo }, input.publication, metadata.Published === true);
        requireValue(same(input.changedPaths, built.logical.diff.map(d => d.path)), 'BundleStoreChangedPathsMismatch', 'changedPaths');
        return built;
    }
    const change = prep.kind === 'LayoutRepair' ? { kind: prep.kind } : { kind: prep.kind, triggerId: prep.triggerId, title: prep.title };
    const built = prepareSavedNativeListWorkflowUpdate(listWorkflowLogicalTarget(input.target), prep.baseline, prep.fields, resources, { metadata: prep.reads.metadata, listInfo: prep.reads.listInfo }, input.publication, prep.parent, change);
    requireValue(same(input.changedPaths, built.logical.diff.map(d => d.path)), 'BundleStoreChangedPathsMismatch', 'changedPaths');
    return built;
}
export function listWorkflowExecutionArguments(input) {
    const built = rebuildListWorkflowExecution(input);
    requireValue(same(input.definition, built), 'BundleStoreCandidateMismatch', 'definition');
    return json(built.request);
}
/** Mapping is the only echoed identity; the other submitted IDs never become a Receipt. */
export function validateListWorkflowResult(input, result) {
    requireValue(!result.receipt || result.receipt.kind === 'McpList', 'BundleStoreReceiptKindMismatch', 'receipt');
    if (result.receipt)
        requireValue(result.receipt.ListId === input.target.listId && result.receipt.Kind === 'WorkflowBundle'
            && same(result.receipt.ObjectIds, [input.target.objectId]) && result.receipt.Deleted === false && same(result.receipt.DeletedIds, []), 'BundleStoreReceiptTargetMismatch', 'receipt');
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && result.receipt?.kind === 'McpList' && !result.partialReceipts.length, 'BundleStoreReceiptRequired', 'result');
}
export function listWorkflowSaveResponse(input, rawResponse) {
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'BundleSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    try {
        const raw = object(rawResponse, 'response'), body = object(parseMcpBody(raw), 'body'), r = body.Receipt;
        if (typeof body.Status === 'number' || typeof body.Status === 'string')
            result.actualStatus = body.Status;
        if (raw.isError !== true && body.Status === 0 && body.Data === true
            && (body.PartialReceipts === undefined || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)
            && r && typeof r === 'object' && !Array.isArray(r)) {
            const receipt = r;
            if (receipt.ListId === input.target.listId && receipt.Kind === 'WorkflowBundle' && same(receipt.ObjectIds, [input.target.objectId])
                && receipt.Deleted === false && same(receipt.DeletedIds, [])) {
                result.status = 'Succeeded';
                delete result.error;
                result.receipt = { kind: 'McpList', ListId: input.target.listId, Kind: 'WorkflowBundle', ObjectIds: [input.target.objectId], Deleted: false, DeletedIds: [] };
            }
        }
        if (typeof raw.serverRequestId === 'string')
            result.serverRequestId = raw.serverRequestId;
    }
    catch { /* Preserve malformed/transport responses as Unknown, never NoWrite. */ }
    const bundleResponse = { kind: 'ListWorkflowSaveResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
    return { result, bundleResponse };
}
export function validateListWorkflowSaveResponse(input, result, response) {
    requireValue(response, 'BundleStoreResponseRequired', 'bundleResponse');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'bundleResponse');
    const rebuilt = listWorkflowSaveResponse(input, response.rawResponse);
    requireValue(same(rebuilt.result, result) && same(rebuilt.bundleResponse, response), 'BundleStoreResponseMismatch', 'bundleResponse/result');
}
