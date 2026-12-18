import { parseNativeGuidExact } from '../contracts/native-guid.js';
import { registeredTool } from '../contracts/tool-names.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { validateEditedVariableBindings, checkedWorkflowExecutionInput, validateScheduledWorkflowDraftResources, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, checkScheduledWorkflowTarget, scheduledDraftContractHash, configureScheduledWorkflowSettings, validateScheduledWorkflow } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { decodeScheduledWorkflowSettings, encodeScheduledWorkflowSettings, parseMcpBody, validateScheduledComponentCarrier } from '../adapters/index.js';
export { scheduledDraftContractHash } from '../core/index.js';
import carrierPins from '../contracts/native-scheduled-workflow.generated.js';
import { decodeScheduledDefinition, prepareNativeScheduledCreate, scheduledConstructionFactsHash, validateScheduledCreateReads } from './scheduled-workflow-construction.js';
import { validateScheduledWorkflowPublication } from './scheduled-workflow-native-codec.js';
import { contentHash, bytesHash } from './content-hash.js';
import { compressMarkedWorkflowResource } from './workflow-resource-container.js';
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export const SCHEDULED_WORKFLOW_DRAFT_BINDING = 'codex-native-scheduled-workflow-t21-disabled-draft-v1';
export function isNativeScheduledDraftInput(input) {
    return input?.objectKind === 'Workflow' && 'scheduledDraftContractHash' in input && input.scheduledDraftContractHash === scheduledDraftContractHash;
}
export function validateScheduledDraftAllocation(allocation, workflowId, definitionId) {
    exact(allocation, ['registeredToolName', 'rawResponse', 'responseHash'], [], 'allocation');
    requireValue(allocation.registeredToolName === registeredTool('utils_generate_ids')
        && allocation.responseHash === contentHash(allocation.rawResponse), 'ScheduledAllocationMismatch', 'allocation');
    const raw = allocation.rawResponse;
    const structured = object(raw.structuredContent, 'allocation.structuredContent');
    const ids = structured.result;
    requireValue(raw.isError !== true && Array.isArray(ids) && ids.length === 2 && ids[0] === workflowId && ids[1] === definitionId
        && workflowId !== definitionId && workflowId !== '900000000021', 'ScheduledAllocationMismatch', 'ids');
    int64(workflowId, 'workflowId');
    int64(definitionId, 'definitionId');
    requireValue(same(parseMcpBody({ content: raw.content ?? [] }), ids), 'ScheduledAllocationResponseMismatch', 'content');
}
function finish(base) {
    return deepFreeze({ ...base, kind: 'NativeScheduledDraftCandidate', saveSemantics: 'CompletedScheduledDraftSaveAndPreservedRequest',
        nativeSubmit: true, draftContractHash: scheduledDraftContractHash });
}
export function prepareScheduledDraftCreate(source, allocation, pub, resources, signal) {
    signal?.throwIfAborted();
    assertJson(source);
    const construction = validateScheduledWorkflowDraftResources(resources);
    requireValue(source.controls.Deployed === false && source.controls.Status === 0 && source.controls.DeployedDefID === '0', 'ScheduledDisabledDraftRequired', 'controls');
    validateScheduledDraftAllocation(allocation, source.input.target.workflowId, source.controls.DefResourceID);
    const candidate = prepareNativeScheduledCreate(source, pub, construction, signal);
    return finish(candidate);
}
function readScheduledDraftBaseline(read, target, pub, existing = false) {
    validateScheduledWorkflowPublication(pub);
    checkScheduledWorkflowTarget(target);
    const body = object(parseMcpBody(read), 'baselineRead');
    requireValue(read.isError !== true && body.Status === 0, 'ScheduledBaselineReadMismatch', 'baseline');
    const b = object(body.Data, 'baseline');
    assertJson(b);
    for (const k of ['AppID', 'ProcModelID', 'Name', 'Key', 'WorkflowType', 'Settings', 'DefResource', 'DefResourceID', 'Deployed'])
        requireValue(Object.hasOwn(b, k), 'IncompleteScheduledCarrier', k);
    requireValue(String(b.AppID) === String(pub.parameters.appId) && b.ProcModelID === target.workflowId
        && b.Key === target.key && String(b.WorkflowType) === '3' && (existing ? typeof b.Deployed === 'boolean' : b.Deployed === false), 'ScheduledNativeBindingMismatch', 'baseline');
    int64(b.DefResourceID, 'DefResourceID');
    const schema = object(carrierPins.contract.Schema, 'Schema'), properties = object(schema.Properties, 'properties');
    requireValue(Object.keys(b).every(k => Object.hasOwn(properties, k)), 'ScheduledUnknownCarrierField', 'baseline');
    return { baseline: b, Name: text(b.Name, 'baseline.Name'), Settings: text(b.Settings, 'Settings'), DefResource: text(b.DefResource, 'DefResource') };
}
/** The complete own native GET is the compatibility baseline. Only Name is rewritten. */
export function prepareScheduledDraftRename(source, baselineRead, pub, resources, signal) {
    signal?.throwIfAborted();
    assertJson(source);
    exact(source, ['target', 'baseline', 'name'], [], 'source');
    validateScheduledWorkflowDraftResources(resources);
    const { baseline: b, Name, Settings, DefResource } = readScheduledDraftBaseline(baselineRead, source.target, pub);
    requireValue(same(b, source.baseline), 'ScheduledBaselineReadMismatch', 'baseline');
    text(source.name, 'Name');
    requireValue(source.name !== Name, 'ScheduledRenameUnchanged', 'Name');
    const detail = { ...structuredClone(source.baseline), Name: source.name };
    requireValue(same({ ...detail, Name }, b), 'ScheduledRenameOutsideScope', 'detail');
    const request = { applicationId: source.target.applicationId, componentType: 'ScheduleForm', deleteMissing: false, detail };
    signal?.throwIfAborted();
    return finish({ operation: 'Rename', target: structuredClone(source.target), request, requestHash: contentHash(request),
        definitionHash: bytesHash(DefResource), settingsHash: bytesHash(Settings),
        definitionAuthority: 'ProductSchemaOnly', nativeRootMapping: 'Unconfirmed', formalIdentity: null });
}
export function prepareScheduledDraftEdit(input, pub, resources, signal, existing = false) {
    signal?.throwIfAborted();
    assertJson(input);
    exact(input, ['target', 'baselineRead'], ['name', 'description', 'settings', 'nodes', 'variables', 'pageurls'], 'input');
    const { target, baselineRead, settings, nodes, variables, pageurls } = structuredClone(input);
    const sources = { resources: validateScheduledWorkflowDraftResources(resources) };
    const { baseline, Name, Settings, DefResource } = readScheduledDraftBaseline(baselineRead, target, pub, existing);
    if (existing)
        requireValue(baseline.DefResourceID !== target.workflowId && baseline.DefResourceID !== target.applicationId, 'ScheduledDefinitionIdentityMismatch', 'DefResourceID');
    if (existing && baseline.DeployedDefID !== '0') {
        int64(baseline.DeployedDefID, 'DeployedDefID');
        requireValue([0, 1, 2, '0', '1', '2'].includes(baseline.Status), 'ScheduledPublishedStateMismatch', 'Status');
    }
    else
        requireValue(baseline.Deployed === false && baseline.DeployedDefID === '0' && String(baseline.Status) === '0', 'ScheduledDisabledDraftRequired', 'baseline');
    const name = input.name === undefined ? Name : text(input.name, 'Name');
    requireValue(input.description === undefined || typeof input.description === 'string', 'InvalidDescription', 'Description');
    requireValue((nodes === undefined || Array.isArray(nodes)) && variables !== null, 'InvalidScheduledGraph', 'definitionJson');
    const original = decodeScheduledDefinition(DefResource, resources, signal);
    const originalSettings = decodeScheduledWorkflowSettings(Settings);
    const configured = settings === undefined ? undefined : configureScheduledWorkflowSettings(json(settings), resources);
    if (configured)
        requireValue(configured.configured, configured.configured ? '' : configured.code, configured.configured ? 'Settings' : configured.message);
    const newSettings = configured?.settings ?? originalSettings;
    if (configured)
        requireValue(Object.keys(originalSettings).every(key => ['TimeZone', 'Times', 'StartDate', 'EndDate', 'Frequency', 'Interval', 'Values', 'IsWorkday'].includes(key)), 'ScheduledTriggerExtensionsUnconfirmed', 'Settings');
    if (pageurls !== undefined) {
        requireValue(Array.isArray(pageurls), 'InvalidWorkflowForms', 'pageurls');
        requireValue(Array.isArray(original.pageurls), 'InvalidWorkflowForms', 'baseline.pageurls');
        const prior = new Map(original.pageurls.map(value => {
            const page = object(value, 'baseline.pageurls');
            return [text(page.id, 'baseline.pageurls.id'), page.type];
        }));
        const ids = new Set();
        for (const page of pageurls) {
            const id = parseNativeGuidExact(text(page?.id, 'pageurls.id'), 'D');
            requireValue(id && id !== '00000000-0000-0000-0000-000000000000', 'InvalidWorkflowFormId', page.id);
            requireValue(!ids.has(id), 'DuplicateWorkflowForm', page.id);
            ids.add(id);
            requireValue((!prior.has(page.id) || prior.get(page.id) === page.type) && page.formdef?.pagetype === page.type, 'InvalidWorkflowFormType', page.id);
            prior.delete(page.id);
        }
        requireValue(!prior.size, 'WorkflowFormRemovalUnsupported', 'pageurls');
    }
    const definitionJson = { ...original, pageurls: pageurls ?? original.pageurls, childshapes: nodes ?? original.childshapes, variables: variables ?? original.variables };
    validateScheduledWorkflow({ id: target.workflowId, key: target.key, Name: name, Description: input.description ?? String(baseline.Description ?? ''),
        workflowType: 3, Settings: newSettings, definitionJson }, target, sources);
    if (variables !== undefined)
        validateEditedVariableBindings(definitionJson.pageurls, original.variables, variables);
    const detail = { ...baseline, Name: name, Deployed: false, ...(input.description === undefined ? {} : { Description: input.description }), Settings: configured ? encodeScheduledWorkflowSettings(newSettings, Settings) : Settings,
        DefResource: same(definitionJson, original) ? DefResource : compressMarkedWorkflowResource(JSON.stringify(definitionJson, null, 2) + '\n', signal) };
    const changedPaths = ['Name', 'Description', 'Settings', 'DefResource'].filter(k => detail[k] !== baseline[k]).map(k => `/${k}`);
    requireValue(changedPaths.length > 0, 'ScheduledEditUnchanged', 'definition');
    const request = { applicationId: target.applicationId, componentType: 'ScheduleForm', deleteMissing: false, detail };
    signal?.throwIfAborted();
    return deepFreeze({ kind: 'ScheduledDraftDefinitionEdit', operation: 'Update', target, changedPaths,
        request, requestHash: contentHash(request), baselineReadHash: contentHash(json(baselineRead)), nativeSubmit: false });
}
export function encodeScheduledDraftSettingsEdit(input, pub, resources, signal) {
    const prepared = prepareScheduledDraftEdit(input, pub, resources, signal);
    requireValue(same(prepared.changedPaths, ['/Settings']), 'ScheduledGraphWriteContractUnconfirmed', 'changedPaths');
    return encodeEdit(prepared, pub);
}
export function encodeExistingSchedule(input, pub, resources, signal) {
    const prepared = prepareScheduledDraftEdit(input, pub, resources, signal, true);
    return { definition: encodeEdit(prepared, pub), changedPaths: prepared.changedPaths };
}
function encodeEdit(prepared, pub) {
    const { ListID, ...detail } = prepared.request.detail;
    requireValue(ListID === '0', 'ScheduledDisabledDraftRequired', 'ListID');
    const projection = { ...detail, AppID: pub.parameters.appId, WorkflowType: 3, Status: Number(detail.Status) };
    for (const name of ['Category', 'Description', 'Ext', 'NoRule', 'Perms'])
        if (projection[name] === null)
            delete projection[name];
    validateScheduledComponentCarrier(projection, carrierPins.contract.Schema);
    return finish({ operation: 'DraftEdit', target: prepared.target, request: prepared.request, requestHash: prepared.requestHash,
        definitionHash: bytesHash(text(prepared.request.detail.DefResource, 'DefResource')),
        settingsHash: bytesHash(text(prepared.request.detail.Settings, 'Settings')),
        definitionAuthority: 'ProductSchemaOnly', nativeRootMapping: 'Unconfirmed', formalIdentity: null });
}
export function scheduledDraftExecutionArguments(value) {
    const input = checkedWorkflowExecutionInput(value), scopes = normalizedScopes(input.allowedScopes);
    for (const [path] of SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    let rebuilt;
    if (input.preparation.kind === 'ScheduledCreate') {
        requireValue(input.allocation, 'ScheduledAllocationRequired', 'allocation');
        validateScheduledCreateReads(input.preparation.reads, input.preparation.source.input.target, input.preparation.source.input.name);
        rebuilt = prepareScheduledDraftCreate(input.preparation.source, input.allocation, input.publication, input.resources);
    }
    else if (input.preparation.kind === 'ScheduledDraftEdit' && 'changes' in input.preparation) {
        exact(input.preparation.changes, [], ['name', 'description', 'settings', 'nodes', 'variables', 'pageurls'], 'changes');
        const result = encodeExistingSchedule({ ...input.preparation.changes, target: input.definition.target,
            baselineRead: input.baselineRead }, input.publication, input.resources);
        requireValue(same(result.changedPaths, input.changedPaths), 'ScheduledCandidateMismatch', 'changedPaths');
        rebuilt = result.definition;
    }
    else {
        requireValue(input.confirmedCreate && input.baselineRead !== undefined, 'ScheduledOwnCreateRequired', 'confirmedCreate');
        exact(input.confirmedCreate, ['stepKey', 'attempt', 'requestHash'], [], 'confirmedCreate');
        text(input.confirmedCreate.stepKey, 'stepKey');
        sha256(input.confirmedCreate.requestHash);
        requireValue(Number.isInteger(input.confirmedCreate.attempt) && input.confirmedCreate.attempt > 0, 'ScheduledOwnCreateRequired', 'attempt');
        rebuilt = input.preparation.kind === 'ScheduledDraftEdit'
            ? encodeScheduledDraftSettingsEdit({ target: input.definition.target, baselineRead: input.baselineRead,
                settings: input.preparation.settings }, input.publication, input.resources)
            : prepareScheduledDraftRename(input.preparation.source, input.baselineRead, input.publication, input.resources);
    }
    requireValue(same(rebuilt, input.definition) && same(rebuilt.target, { applicationId: input.target.applicationId,
        workflowId: input.target.workflowId, key: input.target.key, workflowType: 3 }) && input.nativeFactsHash === scheduledConstructionFactsHash, 'ScheduledNativeCandidateMismatch', 'definition/facts/target');
    return json(rebuilt.request);
}
export function scheduledDraftSaveResponse(input, requestHash, rawResponse) {
    const args = scheduledDraftExecutionArguments(input), detail = object(args.detail, 'detail');
    const result = { status: 'Unknown', partialReceipts: [],
        error: { code: 'ScheduledDraftSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    try {
        const raw = rawResponse, body = object(parseMcpBody(raw), 'response');
        if (typeof body.Status === 'number' || typeof body.Status === 'string')
            result.actualStatus = body.Status;
        if (raw.isError !== true && body.Status === 0 && (body.Data === undefined || body.Data === true)
            && (input.preparation.kind !== 'ScheduledDraftEdit' || Object.keys(body).every(key => ['Status', 'Data', 'Message', 'PartialReceipts', 'TotalCount'].includes(key)))
            && body.Receipt === undefined && (body.PartialReceipts === undefined || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)) {
            result.status = 'Succeeded';
            delete result.error;
            const t = input.target;
            result.receipt = { kind: 'ScheduledWorkflowSaveAcknowledgement', source: 'CompletedScheduledDraftSaveAndPreservedRequest',
                applicationId: t.applicationId, appId: t.appId, workspaceId: t.workspaceId, workflowId: t.workflowId, key: t.key, workflowType: 3,
                definitionResourceId: String(detail.DefResourceID), requestHash: sha256(requestHash), responseHash: contentHash(rawResponse), saveContractHash: scheduledDraftContractHash };
        }
        if (typeof raw.serverRequestId === 'string' && (raw.serverRequestId.length > 0 || input.preparation.kind !== 'ScheduledDraftEdit'))
            result.serverRequestId = raw.serverRequestId;
    }
    catch { /* Retain malformed/transport responses as Unknown, without replay or NoWrite inference. */ }
    const scheduledSaveResponse = { kind: 'ScheduledDraftSaveResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
    return { result, scheduledSaveResponse };
}
export function validateScheduledDraftResult(input, requestHash, result) {
    const args = scheduledDraftExecutionArguments(input), t = input.target, r = result.receipt;
    requireValue(result.partialReceipts.length === 0 && (!r || r.kind === 'ScheduledWorkflowSaveAcknowledgement'), 'ScheduledDraftReceiptMismatch', 'receipt');
    if (r?.kind === 'ScheduledWorkflowSaveAcknowledgement')
        requireValue(r.source === 'CompletedScheduledDraftSaveAndPreservedRequest'
            && r.applicationId === t.applicationId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.workflowId === t.workflowId
            && r.key === t.key && r.workflowType === 3 && r.definitionResourceId === object(args.detail, 'detail').DefResourceID
            && r.requestHash === requestHash && r.saveContractHash === scheduledDraftContractHash, 'ScheduledDraftReceiptMismatch', 'receipt');
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && r?.kind === 'ScheduledWorkflowSaveAcknowledgement', 'ScheduledDraftReceiptRequired', 'result');
}
export function validateScheduledDraftSaveResponse(input, requestHash, result, response) {
    requireValue(response, 'ScheduledDraftResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = scheduledDraftSaveResponse(input, requestHash, response.rawResponse);
    requireValue(same(result, rebuilt.result) && same(response, rebuilt.scheduledSaveResponse), 'ScheduledDraftResponseMismatch', 'response/result');
    validateScheduledDraftResult(input, requestHash, result);
}
/** Also used by the original Store barrier, so generic fixed-request callers cannot forge a parent. */
export function validateScheduledDraftParent(input, own) {
    if (input.operation === 'Create')
        return;
    const parent = input.confirmedCreate;
    requireValue(parent && (input.preparation.kind === 'ScheduledCarrierRename' || input.preparation.kind === 'ScheduledDraftEdit') && own && own.definition.operation === 'Create'
        && own.definition.objectKind === 'Workflow' && own.requestHash === parent.requestHash && own.attempt === parent.attempt
        && own.definition.stepKey === parent.stepKey && same(own.definition.target, input.target)
        && same(own.confirmedIds, [input.target.workflowId]) && object(own.sourceSchema, 'sourceSchema').kind === 'NativeScheduledDraftCandidate', 'ScheduledOwnCreateRequired', 'parent');
    const detail = own.sourceSchema.request.detail;
    if (input.preparation.kind === 'ScheduledDraftEdit') {
        const baseline = readScheduledDraftBaseline(input.baselineRead, input.definition.target, input.publication).baseline;
        requireValue(baseline.ListID === '0', 'ScheduledOwnBaselineMismatch', 'ListID');
        for (const key of ['ProcModelID', 'Key', 'DefResourceID', 'Deployed', 'DeployedDefID'])
            requireValue(same(baseline[key], detail[key]), 'ScheduledOwnBaselineMismatch', key);
        return;
    }
    for (const key of ['ProcModelID', 'Key', 'DefResourceID', 'DefResource', 'Settings', 'Deployed', 'Name'])
        requireValue(same(input.preparation.source.baseline[key], detail[key]), 'ScheduledOwnBaselineMismatch', key);
}
