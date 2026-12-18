import { pinnedTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { SCHEDULED_WORKFLOW_DRAFT_BINDING, isNativeScheduledDraftInput, scheduledDraftExecutionArguments } from './scheduled-workflow-draft.js';
import { isScheduledWorkflowExecutionInput } from '../core/index.js';
import { scheduledWorkflowExecutionArguments, SCHEDULED_WORKFLOW_EXECUTION_BINDING } from './scheduled-workflow-native-codec.js';
import { SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, scheduledConstructionExecutionArguments } from './scheduled-workflow-construction.js';
import { WORKFLOW_SAVE_CONTRACT } from '../contracts/workflow-save-contract.js';
import { assertJson, canonicalJson, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkedWorkflowExecutionInput, prepareApprovalWorkflow, rebuildPreservedFinalizedWorkflow } from '../core/index.js';
import { workflowNodeContextSnapshot, workflowNodeFinalizedContext, assertWorkflowNodeContextDefinition, assertWorkflowNodeContextResourceSource, workflowNodeRunValidation } from './workflow-node-context.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { WORKFLOW_RESOURCE_PATHS } from '../core/index.js';
import { encodeApprovalDraftEdit, prepareNativeApprovalCreate, rebuildPreservedFinalizedApprovalCreate, prepareNativeApprovalRename, readNativeApprovalBaseline, workflowNativeFactsHash } from './workflow-native-codec.js';
import { workflowPrincipalFromReads, validateStandaloneWorkflowListMappings } from './workflow-native-reads.js';
import { contentHash } from './content-hash.js';
import { parseMcpBody } from '../adapters/index.js';
import pins from '../contracts/native-workflow.generated.js';
import { assertWorkflowDraftEditAuthority } from './workflow-draft-edit-authority.js';
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export const WORKFLOW_EXECUTION_BINDING = 'codex-local-workflow-t20-v1';
export const WORKFLOW_NATIVE_SAVE_BINDING = 'codex-native-workflow-t20-preserved-save-v1';
export const workflowSaveContractHash = contentHash(json(WORKFLOW_SAVE_CONTRACT));
export function isLocalWorkflowBinding(binding) { return binding === WORKFLOW_EXECUTION_BINDING || binding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || binding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING; }
export function isWorkflowStoreBinding(binding) { return isLocalWorkflowBinding(binding) || binding === WORKFLOW_NATIVE_SAVE_BINDING || binding === SCHEDULED_WORKFLOW_DRAFT_BINDING; }
export function isNativeWorkflowExecutionInput(input) {
    return input?.objectKind === 'Workflow' && 'nativeSaveContractHash' in input && input.nativeSaveContractHash === workflowSaveContractHash;
}
export function workflowExecutionBinding(input) {
    if (isNativeScheduledDraftInput(input))
        return SCHEDULED_WORKFLOW_DRAFT_BINDING;
    if (isScheduledWorkflowExecutionInput(input))
        return input.preparation.kind === 'ScheduledRename'
            ? SCHEDULED_WORKFLOW_EXECUTION_BINDING : SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING;
    return input.nativeSaveContractHash !== undefined ? WORKFLOW_NATIVE_SAVE_BINDING : WORKFLOW_EXECUTION_BINDING;
}
export const workflowSaveToolHash = sha256(pins.tools[pinnedTool('appbuilder_component_save')].declarationHash);
/** Original deterministic comparison only. It cannot authorize a new complete native save. */
export function rebuildPreservedWorkflowExecutionArguments(value) {
    if (isNativeScheduledDraftInput(value))
        return scheduledDraftExecutionArguments(value);
    if (isScheduledWorkflowExecutionInput(value))
        return value.preparation.kind === 'ScheduledRename'
            ? scheduledWorkflowExecutionArguments(value)
            : scheduledConstructionExecutionArguments(value);
    const input = checkedWorkflowExecutionInput(value), pub = input.publication;
    if (input.nativeSaveContractHash !== undefined)
        requireValue(input.nativeSaveContractHash === workflowSaveContractHash, 'WorkflowSaveContractMismatch', 'nativeSaveContractHash');
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'publication.parameters');
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && pub.environment === 'uat' && isNativeHost(pub.host)
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0', 'WorkflowPublicationMismatch', 'publication');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    const scopes = normalizedScopes(input.allowedScopes);
    for (const path of WORKFLOW_RESOURCE_PATHS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target } = input.target;
    const preparation = input.preparation;
    let rebuilt;
    if (input.operation === 'Create') {
        exact(preparation, ['kind', 'input', 'nativeIds', 'reads'], [], 'preparation');
        requireValue(preparation.kind === 'Create', 'WorkflowPreparationMismatch', 'preparation');
        const reads = preparation.reads;
        const principal = workflowPrincipalFromReads(reads, target);
        requireValue(same(principal, preparation.input.principal) && same(preparation.input.target, target), 'WorkflowPreparationMismatch', 'source');
        const snapshot = input.nodeContextSnapshot;
        requireValue(same(snapshot.material.identity.target, target) && snapshot.material.identity.principalId === principal.id
            && same(snapshot.material.context, preparation.input.finalizedContext)
            && same(snapshot.material.graph.nodes, preparation.input.definitionJson?.childshapes), 'WorkflowNodeContextDefinitionMismatch', 'preservedSource');
        const prepared = rebuildPreservedFinalizedWorkflow({ ...preparation.input, resources: input.resources });
        if (snapshot.kind === 'StandaloneWorkflowNodeSnapshot')
            validateStandaloneWorkflowListMappings(prepared.definition.definitionJson, reads.listMetadata ?? []);
        rebuilt = rebuildPreservedFinalizedApprovalCreate(prepared, pub, preparation.nativeIds);
    }
    else if (preparation.kind === 'ApprovalDraftEdit') {
        exact(preparation, ['kind', 'baseline', 'principal', 'actionPermissionsHash'], ['confirmedCreate', 'forms', 'listFieldAdditions', 'variables'], 'preparation');
        sha256(preparation.actionPermissionsHash);
        const snapshot = input.nodeContextSnapshot;
        requireValue(same(snapshot.material.identity.target, target) && snapshot.material.identity.principalId === preparation.principal.id, 'WorkflowNodeContextDefinitionMismatch', 'preservedSource');
        const edit = encodeApprovalDraftEdit(preparation.baseline, target, pub, snapshot.material.graph.nodes, preparation.forms, undefined, preparation.listFieldAdditions, preparation.variables);
        requireValue(same(edit.candidate.definition.variables, snapshot.material.context.workflow.variables), 'WorkflowParentFrameMismatch', 'variables');
        requireValue(same(edit.changedPaths, input.changedPaths), 'WorkflowCandidateMismatch', 'changedPaths');
        rebuilt = edit.candidate;
    }
    else {
        exact(preparation, ['kind', 'baseline', 'name', 'principal'], [], 'preparation');
        requireValue(preparation.kind === 'Rename', 'WorkflowPreparationMismatch', 'preparation');
        rebuilt = prepareNativeApprovalRename(preparation.baseline, preparation.name, target, pub);
    }
    requireValue(same(rebuilt, input.definition), 'WorkflowNativeCandidateMismatch', 'definition');
    requireValue(input.nativeFactsHash === workflowNativeFactsHash, 'WorkflowNativeFactsMismatch', 'facts');
    return json(rebuilt.request);
}
/** Kept for existing protocol/receipt consumers; it is not a native authority grant. */
export const workflowExecutionArguments = rebuildPreservedWorkflowExecutionArguments;
const executionAuthorities = new WeakMap();
export function isWorkflowDraftEdit(input) {
    if (input.objectKind !== 'Workflow' || !input.preparation || typeof input.preparation !== 'object' || !('kind' in input.preparation))
        return false;
    return input.preparation.kind === 'ApprovalDraftEdit' || input.preparation.kind === 'ScheduledDraftEdit';
}
export function requiresWorkflowExecutionAuthority(input) {
    return isWorkflowDraftEdit(input) || input.objectKind === 'Workflow' && input.operation === 'Create' && input.builderBindings !== undefined;
}
/** A real NodeContext capability plus the complete original artifact validators are both mandatory. */
export function issueWorkflowExecutionAuthority(value, capability, services) {
    const input = checkedWorkflowExecutionInput(value);
    requireValue(requiresWorkflowExecutionAuthority(input) && input.preparation.kind === 'Create', 'WorkflowAuthorityOutsideCompleteCreate', 'input');
    const snapshot = workflowNodeContextSnapshot(capability), binding = input.builderBindings.find(item => item.agentType === 'WorkflowNodeAgent');
    requireValue(same(input.nodeContextSnapshot, snapshot), 'WorkflowNodeContextDefinitionMismatch', 'snapshot');
    requireValue(snapshot.material.identity.environment === input.publication.environment
        && snapshot.material.identity.host === input.publication.host && snapshot.material.identity.endpoint === input.publication.endpoint, 'WorkflowNodeContextIdentityMismatch', 'publication');
    const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target } = input.target;
    assertWorkflowNodeContextResourceSource(capability, input.resourceRelease, binding);
    assertWorkflowNodeContextDefinition(capability, target, json(input.preparation.input.definitionJson.childshapes));
    requireValue(same(input.preparation.input.finalizedContext, workflowNodeFinalizedContext(capability)), 'WorkflowNodeContextDefinitionMismatch', 'finalizedContext');
    const validation = workflowNodeRunValidation(capability, services);
    const rebuilt = prepareNativeApprovalCreate(prepareApprovalWorkflow({ ...input.preparation.input, resources: input.resources }, validation), input.preparation.input.principal, input.publication, input.preparation.nativeIds, undefined, validation);
    requireValue(same(rebuilt, input.definition), 'WorkflowNativeCandidateMismatch', 'definition');
    rebuildPreservedWorkflowExecutionArguments(input);
    const authority = Object.freeze({});
    executionAuthorities.set(authority, contentHash(json(input)));
    return authority;
}
export function assertWorkflowExecutionAuthority(input, authority) {
    if (isWorkflowDraftEdit(input))
        return assertWorkflowDraftEditAuthority(input, authority);
    if (!requiresWorkflowExecutionAuthority(input))
        return;
    requireValue(authority && executionAuthorities.get(authority) === contentHash(json(input)), 'WorkflowExecutionAuthorityRequired', 'completeCreate');
}
/** Nonidentity acknowledgements may be observed in Unknown, but never confirm Workflow persistence. */
export function validateWorkflowResult(result) {
    requireValue(result.status !== 'Succeeded' && result.receipt === undefined, 'WorkflowIdentityReceiptUnconfirmed', 'result');
    for (const receipt of result.partialReceipts) {
        requireValue(receipt.kind === 'McpBoolean' || receipt.kind === 'HostAcknowledged', 'WorkflowIdentityReceiptUnconfirmed', 'partialReceipts');
        exact(receipt, receipt.kind === 'McpBoolean' ? ['kind', 'acknowledged'] : ['kind'], [], 'acknowledgement');
        requireValue(receipt.kind !== 'McpBoolean' || receipt.acknowledged === true, 'InvalidWorkflowAcknowledgement', 'acknowledgement');
    }
}
export function workflowSimulationResponse(response) {
    assertJson(response);
    const result = { status: 'Unknown', partialReceipts: [],
        error: { code: 'WorkflowIdentityReceiptUnconfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    const raw = response;
    try {
        const body = parseMcpBody(raw);
        if (typeof body.Status === 'number' || typeof body.Status === 'string')
            result.actualStatus = body.Status;
        const observations = [...(Array.isArray(body.PartialReceipts) ? body.PartialReceipts : []), ...(body.Receipt ? [body.Receipt] : [])];
        if (body.Status === 0 && body.Data === true)
            observations.unshift({ kind: 'McpBoolean', acknowledged: true });
        for (const value of observations) {
            try {
                const r = value;
                validateWorkflowResult({ ...result, partialReceipts: [r] });
                if (!result.partialReceipts.some(prior => same(prior, r)))
                    result.partialReceipts.push(structuredClone(r));
            }
            catch { /* Other receipt shapes remain in rawResponse; no foreign identity is accepted. */ }
        }
    }
    catch { /* Invalid/transport responses are kept raw, with Unknown outcome. */ }
    if (typeof raw.serverRequestId === 'string' && raw.serverRequestId.trim().length > 0)
        result.serverRequestId = raw.serverRequestId;
    return { result, observation: { kind: 'WorkflowSimulationResponse', rawResponse: response, responseHash: contentHash(response) } };
}
export function validateWorkflowSimulationObservation(result, observation) {
    requireValue(observation, 'WorkflowSimulationObservationRequired', 'observation');
    exact(observation, ['kind', 'rawResponse', 'responseHash'], [], 'observation');
    const rebuilt = workflowSimulationResponse(observation.rawResponse);
    requireValue(same(rebuilt.observation, observation) && same(rebuilt.result, result), 'WorkflowSimulationObservationMismatch', 'observation');
}
function validateApprovalDraftEditReadback(input, response) {
    requireValue(input.preparation.kind === 'ApprovalDraftEdit', 'WorkflowDraftReadbackOutsideEdit', 'preparation');
    const raw = response;
    const body = object(parseMcpBody(raw), 'readback');
    assertJson(body);
    requireValue(raw.isError !== true && body.Status === 0, 'WorkflowDraftReadbackUnconfirmed', 'Status');
    const data = object(body.Data, 'readback.Data');
    const current = readNativeApprovalBaseline(data, input.target, input.publication);
    const args = object(workflowExecutionArguments(input), 'arguments'), submitted = object(args.detail, 'detail');
    requireValue(same({ ...current.normalized, Deployed: false }, submitted) && same(current.definition, input.definition.definition), 'WorkflowDraftReadbackMismatch', 'definition');
    return contentHash(response);
}
export function workflowNativeSaveResponse(input, requestHash, rawResponse) {
    return buildWorkflowSaveOutcome(input, requestHash, rawResponse);
}
function buildWorkflowSaveOutcome(input, requestHash, rawResponse, readbackResponse) {
    requireValue(input.target.workflowType === 2 && input.nativeSaveContractHash === workflowSaveContractHash, 'WorkflowSaveContractMismatch', 'input');
    const args = workflowExecutionArguments(input);
    const detail = args.detail;
    const result = { status: 'Unknown', partialReceipts: [],
        error: { code: 'WorkflowSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    try {
        const raw = rawResponse, body = parseMcpBody(raw);
        if (typeof body.Status === 'number' || typeof body.Status === 'string')
            result.actualStatus = body.Status;
        if (raw.isError !== true && body.Status === 0 && (body.Data === undefined || body.Data === true)
            && (input.preparation.kind !== 'ApprovalDraftEdit' || Object.keys(body).every(key => ['Status', 'Data', 'Message', 'PartialReceipts', 'TotalCount'].includes(key))
                && (body.TotalCount == null || body.TotalCount === 0))
            && body.Receipt === undefined && (body.PartialReceipts === undefined || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)) {
            const readbackHash = input.preparation.kind === 'ApprovalDraftEdit' && readbackResponse !== undefined
                ? validateApprovalDraftEditReadback(input, readbackResponse) : undefined;
            result.status = 'Succeeded';
            delete result.error;
            const t = input.target;
            result.receipt = { kind: 'WorkflowSaveAcknowledgement', source: 'CompletedSaveAndPreservedRequest',
                applicationId: t.applicationId, appId: t.appId, workspaceId: t.workspaceId, workflowId: t.workflowId, key: t.key, workflowType: 2,
                definitionResourceId: String(detail.DefResourceID),
                requestHash: sha256(requestHash), responseHash: contentHash(rawResponse), saveContractHash: sha256(workflowSaveContractHash),
                ...(readbackHash ? { readbackHash: sha256(readbackHash) } : {}) };
        }
        if (typeof raw.serverRequestId === 'string' && (raw.serverRequestId.length > 0 || input.preparation.kind !== 'ApprovalDraftEdit'))
            result.serverRequestId = raw.serverRequestId;
    }
    catch { /* Malformed/transport responses remain Unknown; never infer NoWrite or retry. */ }
    const workflowSaveResponse = { kind: 'WorkflowSaveResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse),
        ...(readbackResponse === undefined ? {} : { readbackResponse: structuredClone(readbackResponse) }) };
    return { result, workflowSaveResponse };
}
export function validateNativeWorkflowResult(input, requestHash, result) {
    requireValue(input.nativeSaveContractHash === workflowSaveContractHash && input.target.workflowType === 2, 'WorkflowSaveContractMismatch', 'input');
    requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === 'WorkflowSaveAcknowledgement'), 'WorkflowSaveReceiptMismatch', 'receipt');
    if (result.receipt?.kind === 'WorkflowSaveAcknowledgement') {
        const r = result.receipt, t = input.target, args = workflowExecutionArguments(input);
        requireValue(r.source === 'CompletedSaveAndPreservedRequest' && r.applicationId === t.applicationId && r.appId === t.appId
            && r.workspaceId === t.workspaceId && r.workflowId === t.workflowId && r.key === t.key && r.workflowType === 2
            && r.definitionResourceId === args.detail.DefResourceID
            && r.requestHash === requestHash && r.saveContractHash === workflowSaveContractHash, 'WorkflowSaveReceiptMismatch', 'receipt');
        if (input.preparation.kind !== 'ApprovalDraftEdit')
            requireValue(r.readbackHash === undefined, 'WorkflowSaveReadbackOutsideEdit', 'receipt.readbackHash');
    }
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && result.receipt?.kind === 'WorkflowSaveAcknowledgement', 'WorkflowSaveReceiptRequired', 'result');
}
export function validateWorkflowSaveResponse(input, requestHash, result, response) {
    requireValue(response, 'WorkflowSaveResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], ['readbackResponse'], 'response');
    // Preserve the original validation of historical receipts that contain readback evidence.
    const rebuilt = buildWorkflowSaveOutcome(input, requestHash, response.rawResponse, response.readbackResponse);
    requireValue(same(result, rebuilt.result) && same(response, rebuilt.workflowSaveResponse), 'WorkflowSaveResponseMismatch', 'response/result');
    validateNativeWorkflowResult(input, requestHash, result);
}
