import { isNativeHost } from '../contracts/native-host.js';
import { compressMarkedWorkflowResource, decompressMarkedWorkflowResource, WORKFLOW_RESOURCE_MARKER } from './workflow-resource-container.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, ProtocolError, requireValue } from '../contracts/values.js';
import { validateApprovalWorkflow, validateEditedVariableBindings } from '../core/index.js';
import { validateFinalizedApprovalDefinition, validateFinalizedApprovalDefinitionStages } from '../core/index.js';
import { normalizeApprovalComponentRead, prepareApprovalComponentRename, validateApprovalComponentCarrier } from '../adapters/index.js';
import { contentHash } from './content-hash.js';
import facts from '../contracts/workflow-native-codec.generated.js';
import pins from '../contracts/native-workflow.generated.js';
import { approvalWorkflowInitialViewport } from './workflow-initial-viewport.js';
deepFreeze(facts);
requireValue(facts.marker === WORKFLOW_RESOURCE_MARKER, 'WorkflowNativeMarker', 'facts.marker');
export const workflowNativeFactsHash = contentHash(facts);
const json = (value) => { assertJson(value); return value; };
const equal = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
function publicationAppId(publication) {
    requireValue(publication.kind === 'AppPluginPublication' && publication.environment === 'uat' && isNativeHost(publication.host)
        && publication.endpoint === pins.endpoint && Number.isInteger(publication.parameters.appId)
        && publication.parameters.appId > 0 && publication.parameters.appId <= 999, 'WorkflowPublicationMismatch', 'publication');
    return publication.parameters.appId;
}
/** Native container only. Updates retain the original compressed bytes rather than recompressing. */
export function compressApprovalWorkflowDefinition(definition, signal) {
    signal?.throwIfAborted();
    assertJson(definition);
    requireValue(definition.workflowType === 2 && definition.graphver === 2, 'WorkflowNativeType', 'definition');
    return compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + '\n', signal);
}
export function decompressApprovalWorkflowDefinition(encoded, signal) {
    const raw = decompressMarkedWorkflowResource(encoded, signal);
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        throw new ProtocolError('WorkflowNativeJson', 'DefResource');
    }
    const definition = object(parsed, 'definition');
    assertJson(definition);
    requireValue(definition.workflowType === 2 && definition.graphver === 2, 'WorkflowNativeType', 'definition');
    signal?.throwIfAborted();
    return definition;
}
/** Validation projection removes only the native envelope and the proven page-role binding.
 * The native object and its extensions/byte string are never replaced by this projection. */
export function validateNativeApprovalDefinition(definition, target, _principal, sources, publication, signal, services) {
    signal?.throwIfAborted();
    assertJson(definition);
    requireValue(definition.workflowType === 2 && definition.graphver === 2 && definition.ProcModelAppID === publicationAppId(publication)
        && definition.AppListSetID === target.applicationId && definition.defkey === target.key
        && definition.ProcModelListID === null && definition.ProcModelListSetID === null, 'WorkflowNativeIdentity', 'definition');
    for (const key of ['flowPage', 'iconURL', 'lineType', 'graphzoom', 'properties'])
        requireValue(equal(definition[key], facts.rootTemplate[key]), 'WorkflowNativeEnvelope', key);
    const position = exact(definition.graphposition, ['x', 'y', 'width', 'height'], [], 'graphposition');
    requireValue(Object.values(position).every(value => typeof value === 'number' && Number.isFinite(value)), 'WorkflowNativeEnvelope', 'graphposition');
    object(definition.ext, 'ext');
    requireValue(sources.finalizedContext, 'WorkflowFinalizedContextRequired', 'finalizedContext');
    validateFinalizedApprovalDefinition(definition, sources, sources.finalizedContext, services);
    signal?.throwIfAborted();
}
function candidate(operation, target, definition, detail, baseline) {
    validateApprovalComponentCarrier(detail, pins.contract.Schema);
    requireValue(detail.Deployed === false, 'WorkflowSaveOnlyRequired', 'Deployed');
    const request = { applicationId: target.applicationId, componentType: 'ApprovalForm', deleteMissing: false, detail: detail };
    return deepFreeze(structuredClone({ kind: 'NativeApprovalCandidate', operation, target, definition, request, baseline,
        requestHash: contentHash(json(request)), definitionHash: contentHash(json(definition)), publicationCommand: 'SaveOnly', formalIdentity: null, nativeSubmit: false }));
}
/** Encode the validated candidate using the original native envelope and retained pages. */
export function prepareNativeApprovalCreate(prepared, principal, publication, input, signal, services) {
    validateApprovalWorkflow(prepared.definition, prepared.target, principal, prepared, false, prepared.createName, services);
    const built = encodeNativeApprovalCreate(prepared, publication, input, signal);
    validateNativeApprovalDefinition(built.definition, prepared.target, principal, prepared, publication, signal, services);
    return built;
}
/** Deterministic comparison of captured originals only. This does not issue execution authority,
 * apply artifacts, revalidate against today's clock or accept a new raw definition for saving. */
export function rebuildPreservedFinalizedApprovalCreate(prepared, publication, input, signal) {
    requireValue(prepared.constructionMode === 'CompleteFinalized' && prepared.finalizedContext, 'WorkflowFinalizedContextRequired', 'preservedCandidate');
    validateFinalizedApprovalDefinitionStages(prepared.definition.definitionJson, prepared, prepared.finalizedContext);
    return encodeNativeApprovalCreate(prepared, publication, input, signal);
}
function encodeNativeApprovalCreate(prepared, publication, input, signal) {
    signal?.throwIfAborted();
    exact(input, ['definitionResourceId'], [], 'nativeIds');
    int64(input.definitionResourceId);
    requireValue(prepared.operation === 'Create' && input.definitionResourceId !== prepared.target.workflowId
        && input.definitionResourceId !== prepared.target.applicationId, 'WorkflowNativeIdentity', 'definitionResourceId');
    requireValue(prepared.constructionMode === 'CompleteFinalized' && prepared.finalizedContext, 'WorkflowFinalizedContextRequired', 'constructionMode');
    const graph = structuredClone(prepared.definition.definitionJson);
    const appId = publicationAppId(publication);
    const definition = { ...structuredClone(facts.rootTemplate), ...graph, ProcModelAppID: appId,
        AppListSetID: prepared.target.applicationId, defkey: prepared.target.key,
        graphposition: approvalWorkflowInitialViewport(graph.childshapes) };
    const detail = { Name: prepared.definition.Name, Key: prepared.target.key, IsItemPerm: false, AppID: appId,
        ProcModelID: prepared.target.workflowId, Description: prepared.definition.Description, DefResourceID: input.definitionResourceId,
        Status: 0, DeployedDefID: '0', WorkflowType: 2, Deployed: false,
        NoRule: { Prefix: prepared.target.key + '{date}{index}', StartIndex: 1, CustomLength: 5, AutoIncrement: 1 },
        DefResource: compressApprovalWorkflowDefinition(definition, signal) };
    return candidate('Create', prepared.target, definition, detail, null);
}
export function readNativeApprovalBaseline(baseline, target, publication, signal) {
    signal?.throwIfAborted();
    const normalized = normalizeApprovalComponentRead(baseline, pins.contract.Schema);
    requireValue(normalized.AppID === publicationAppId(publication) && normalized.ProcModelID === target.workflowId
        && normalized.Key === target.key && normalized.ListID === '0' && [0, 1].includes(normalized.Status)
        && normalized.Settings === undefined, 'WorkflowNativeBaselineScope', 'baseline');
    int64(normalized.DefResourceID, 'DefResourceID');
    requireValue(normalized.Deployed ? normalized.Status === 1 && typeof normalized.DeployedDefID === 'string' && normalized.DeployedDefID !== '0'
        : normalized.Status === 0 && normalized.DeployedDefID === '0', 'WorkflowNativePublicationState', 'baseline');
    if (normalized.Deployed)
        int64(normalized.DeployedDefID, 'DeployedDefID');
    requireValue(normalized.DefResourceID !== target.workflowId && normalized.DefResourceID !== target.applicationId, 'WorkflowNativeIdentity', 'DefResourceID');
    const definition = decompressApprovalWorkflowDefinition(normalized.DefResource, signal);
    requireValue(definition.workflowType === 2
        && definition.ProcModelAppID === publicationAppId(publication) && definition.AppListSetID === target.applicationId
        && definition.defkey === target.key && definition.ProcModelListID === null && definition.ProcModelListSetID === null, 'WorkflowNativeIdentity', 'preservedBaseline');
    return { normalized, definition };
}
export function appendWorkflowListFields(variables, additions) {
    if (additions === undefined)
        return variables;
    requireValue(Array.isArray(additions), 'InvalidWorkflowListFields', 'listFieldAdditions');
    const result = structuredClone(variables);
    for (const addition of additions) {
        exact(addition, ['listrefId', 'field'], [], 'listFieldAdditions');
        const list = result.listref.find(item => item.id === addition.listrefId);
        requireValue(list && addition.field && typeof addition.field.id === 'string' && !list.fields.some(item => item.id === addition.field.id), 'InvalidWorkflowListField', 'listrefId/field.id');
        list.fields.push(addition.field);
    }
    return result;
}
const variableGroups = ['basic', 'listref', 'filter', 'tempVars'];
/** Match workflow_upsert_variable: replace complete entries by ID within their own group. */
export function editApprovalVariables(original, edits, additions) {
    if (edits === undefined)
        return appendWorkflowListFields(original, additions);
    exact(edits, [], [...variableGroups], 'variables');
    const result = structuredClone(original);
    for (const key of variableGroups) {
        const entries = edits[key];
        if (entries === undefined)
            continue;
        requireValue(Array.isArray(entries), 'InvalidWorkflowVariables', key);
        const seen = new Set();
        const group = result[key];
        for (const entry of entries) {
            requireValue(entry && typeof entry.id === 'string' && entry.id.trim(), 'InvalidWorkflowIdentifier', key);
            requireValue(!seen.has(entry.id), 'DuplicateWorkflowVariable', key);
            seen.add(entry.id);
            const index = group.findIndex(item => item.id === entry.id);
            if (index === -1)
                group.push(structuredClone(entry));
            else
                group[index] = structuredClone(entry);
        }
    }
    for (const list of original.listref) {
        const updated = result.listref.find(item => item.id === list.id);
        requireValue(updated && Array.isArray(updated.fields) && list.fields.every(field => updated.fields.some(item => item?.id === field.id)), 'WorkflowListFieldRemovalUnsupported', list.id);
    }
    return appendWorkflowListFields(result, additions);
}
export function encodeApprovalDraftEdit(baseline, target, publication, nodes, forms, signal, listFieldAdditions, variableEdits) {
    const { normalized, definition } = readNativeApprovalBaseline(baseline, target, publication, signal);
    const variables = editApprovalVariables(definition.variables, variableEdits, listFieldAdditions);
    const pageurls = forms ?? definition.pageurls;
    if (variableEdits !== undefined)
        validateEditedVariableBindings(pageurls, definition.variables, variables);
    const changedPaths = [
        ...(equal(nodes, definition.childshapes) ? [] : ['/childshapes']),
        ...(equal(pageurls, definition.pageurls) ? [] : ['/pageurls']),
        ...variableGroups.filter(key => !equal(variables[key], definition.variables[key])).map(key => '/variables/' + key),
    ];
    requireValue(changedPaths.length > 0, 'WorkflowEditUnchanged', 'definitionJson');
    const edited = { ...definition, childshapes: nodes, pageurls, variables };
    const detail = { ...normalized, Deployed: false, DefResource: compressApprovalWorkflowDefinition(edited, signal) };
    return { candidate: candidate('DraftEdit', target, edited, detail, baseline), changedPaths };
}
/** Caller-supplied native input is a local rename candidate, never a confirmed Create identity or a business Run. */
export function prepareNativeApprovalRename(baseline, name, target, publication, signal) {
    const { definition } = readNativeApprovalBaseline(baseline, target, publication, signal);
    const renamed = prepareApprovalComponentRename(baseline, name, pins.contract.Schema);
    requireValue(renamed.detail.DefResource === baseline.DefResource, 'WorkflowBaselinePreservationFailed', 'DefResource');
    return candidate('Rename', target, definition, renamed.detail, renamed.baseline);
}
