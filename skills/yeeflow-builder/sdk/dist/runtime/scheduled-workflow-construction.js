import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import pins from '../contracts/scheduled-workflow-construction.generated.js';
import carrierPins from '../contracts/native-scheduled-workflow.generated.js';
import { prepareScheduledWorkflow, checkScheduledWorkflowTarget, validateScheduledWorkflowConstructionResources, checkedWorkflowExecutionInput, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, SCHEDULED_WORKFLOW_NAME } from '../core/index.js';
import { validateScheduledComponentCarrier, encodeScheduledWorkflowSettings, parseMcpBody } from '../adapters/index.js';
import { compressMarkedWorkflowResource, readWorkflowResource } from './workflow-resource-container.js';
import { validateScheduledWorkflowPublication } from './scheduled-workflow-native-codec.js';
import { bytesHash, contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function validateScheduledCreateReads(reads, target, name = SCHEDULED_WORKFLOW_NAME) {
    exact(reads, ['contract', 'components', 'keyCheck'], [], 'reads');
    checkScheduledWorkflowTarget(target);
    const contract = object(parseMcpBody(reads.contract), 'contract');
    requireValue(reads.contract.isError !== true && contract.Type === 'ScheduleForm', 'ScheduledCreateContractMismatch', 'contract.Type');
    const components = object(parseMcpBody(reads.components), 'components');
    requireValue(components.Status === 0 && Array.isArray(components.Data), 'ScheduledComponentsUnavailable', 'components');
    for (const item of components.Data) {
        const value = object(item, 'component');
        int64(value.ID, 'component/ID');
        requireValue(value.ID !== target.workflowId && String(value.Name).trim().toLowerCase() !== name.trim().toLowerCase(), 'DedicatedScheduledWorkflowAlreadyExists', 'components');
    }
    const check = exact(parseMcpBody(reads.keyCheck), ['Exists', 'Key'], [], 'keyCheck');
    requireValue(check.Key === target.key && check.Exists === false, 'ScheduledKeyUnavailable', 'keyCheck');
}
deepFreeze(pins);
export const SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING = 'codex-local-scheduled-workflow-t21-construction-v1';
export const scheduledConstructionFactsHash = pins.contractHash;
/** A utility-proven container around the product DTO body, with its native UI root mapping still unconfirmed. */
export function decodeScheduledDefinition(encoded, resources, signal) {
    validateScheduledWorkflowConstructionResources(resources);
    const decoded = object(JSON.parse(readWorkflowResource(encoded, signal).text), 'definitionJson');
    assertJson(decoded);
    requireValue(decoded.workflowType === 3 && decoded.graphver === 2 && Array.isArray(decoded.pageurls) && Array.isArray(decoded.childshapes), 'ScheduledDefinitionRootMismatch', 'definitionJson');
    object(decoded.variables, 'variables');
    for (const node of decoded.childshapes)
        object(node, 'node');
    signal?.throwIfAborted();
    return deepFreeze(structuredClone(decoded));
}
function finish(operation, target, detail, signal) {
    validateScheduledComponentCarrier(detail, carrierPins.contract.Schema);
    const encoded = text(detail.DefResource, 'DefResource'), settings = text(detail.Settings, 'Settings');
    text(detail.Name, 'Name');
    const request = { applicationId: target.applicationId, componentType: 'ScheduleForm', deleteMissing: false, detail };
    signal?.throwIfAborted();
    return deepFreeze({ kind: 'NativeScheduledConstructionCandidate', operation, target: structuredClone(target), request,
        requestHash: contentHash(request), definitionHash: bytesHash(encoded), settingsHash: bytesHash(settings),
        definitionAuthority: 'ProductSchemaOnly', nativeRootMapping: 'Unconfirmed', saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function prepareNativeScheduledCreate(source, pub, resources, signal) {
    signal?.throwIfAborted();
    assertJson(source);
    exact(source, ['input', 'controls'], [], 'source');
    exact(source.input, ['target', 'settings'], ['nodeIds', 'name', 'description', 'definitionJson'], 'input');
    checkScheduledWorkflowTarget(source.input.target);
    validateScheduledWorkflowPublication(pub);
    exact(source.controls, ['DefResourceID', 'Status', 'Deployed', 'DeployedDefID'], ['ListID'], 'controls');
    int64(source.controls.DefResourceID, 'DefResourceID');
    requireValue(source.controls.DefResourceID !== source.input.target.workflowId, 'ScheduledDefinitionIdentityMismatch', 'DefResourceID');
    const prepared = prepareScheduledWorkflow({ ...source.input, resources: validateScheduledWorkflowConstructionResources(resources) });
    const definition = prepared.definition;
    const encoded = compressMarkedWorkflowResource(JSON.stringify(definition.definitionJson, null, 2) + '\n', signal);
    requireValue(same(decodeScheduledDefinition(encoded, resources, signal), definition.definitionJson), 'ScheduledDefinitionRoundtripMismatch', 'definitionJson');
    const detail = { ...structuredClone(source.controls), AppID: pub.parameters.appId, ProcModelID: source.input.target.workflowId,
        Name: definition.Name, Description: definition.Description, Key: source.input.target.key, WorkflowType: 3,
        Settings: encodeScheduledWorkflowSettings(definition.Settings), DefResource: encoded };
    return finish('Create', source.input.target, detail, signal);
}
/** An independent Name-only update preserves Settings, compression bytes, publication state and unknown JSON. */
export function prepareNativeScheduledCarrierRename(source, pub, resources, signal) {
    signal?.throwIfAborted();
    assertJson(source);
    exact(source, ['target', 'baseline', 'name'], [], 'source');
    validateScheduledWorkflowConstructionResources(resources);
    validateScheduledWorkflowPublication(pub);
    checkScheduledWorkflowTarget(source.target);
    object(source.baseline, 'baseline');
    text(source.name, 'Name');
    for (const k of ['AppID', 'ProcModelID', 'Name', 'Key', 'WorkflowType', 'Settings', 'DefResource', 'Deployed'])
        requireValue(Object.hasOwn(source.baseline, k), 'IncompleteScheduledCarrier', k);
    const baseline = source.baseline;
    requireValue(baseline.AppID === pub.parameters.appId && baseline.ProcModelID === source.target.workflowId
        && baseline.Key === source.target.key && baseline.WorkflowType === 3, 'ScheduledNativeBindingMismatch', 'baseline');
    validateScheduledComponentCarrier(baseline, carrierPins.contract.Schema);
    return finish('Rename', source.target, { ...structuredClone(baseline), Name: source.name }, signal);
}
export function scheduledConstructionExecutionArguments(input) {
    const fixed = checkedWorkflowExecutionInput(input), scopes = normalizedScopes(fixed.allowedScopes);
    for (const [path] of SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    if (fixed.preparation.kind === 'ScheduledCreate')
        validateScheduledCreateReads(fixed.preparation.reads, fixed.preparation.source.input.target, fixed.preparation.source.input.name);
    const rebuilt = fixed.preparation.kind === 'ScheduledCreate'
        ? prepareNativeScheduledCreate(fixed.preparation.source, fixed.publication, fixed.resources)
        : prepareNativeScheduledCarrierRename(fixed.preparation.source, fixed.publication, fixed.resources);
    requireValue(same(rebuilt.target, { applicationId: fixed.target.applicationId, workflowId: fixed.target.workflowId, key: fixed.target.key, workflowType: 3 })
        && same(rebuilt, fixed.definition) && fixed.nativeFactsHash === scheduledConstructionFactsHash, 'ScheduledNativeCandidateMismatch', 'definition/facts/target');
    return rebuilt.request;
}
