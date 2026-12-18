import { isNativeHost } from '../contracts/native-host.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkScheduledWorkflowTarget, validateScheduledWorkflowResources, checkedWorkflowExecutionInput, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS } from '../core/index.js';
import { renameScheduledComponentCarrier } from '../adapters/index.js';
import pins from '../contracts/native-scheduled-workflow.generated.js';
import { bytesHash, contentHash } from './content-hash.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
deepFreeze(pins);
export const scheduledNativeContractHash = sha256(pins.contractHash);
/** Finite verified-publication representation shared by the two independent Type3 carrier codecs. */
export function validateScheduledWorkflowPublication(publication) {
    exact(publication, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(publication.parameters, ['appId'], [], 'parameters');
    requireValue(publication.kind === 'AppPluginPublication' && publication.formatVersion === '1.0' && isNativeHost(publication.host)
        && publication.environment === 'uat' && publication.endpoint === pins.endpoint && publication.sdkVersion === '0.1.0'
        && publication.protocolVersion === '1.0' && Number.isInteger(publication.parameters.appId)
        && publication.parameters.appId >= 1 && publication.parameters.appId <= 999, 'ScheduledPublicationMismatch', 'publication');
    text(publication.pluginVersion, 'pluginVersion');
    sha256(publication.manifestHash);
    sha256(publication.configurationHash);
}
/** Only a complete explicit carrier is supported. No Type2 root/default/read normalization is inferred. */
export function prepareNativeScheduledRename(baseline, name, target, publication, resources, signal) {
    signal?.throwIfAborted();
    assertJson(baseline);
    object(baseline, 'baseline');
    checkScheduledWorkflowTarget(target);
    validateScheduledWorkflowResources(resources);
    validateScheduledWorkflowPublication(publication);
    for (const key of ['AppID', 'ListID', 'ProcModelID', 'Name', 'Key', 'WorkflowType', 'Settings', 'DefResource', 'Deployed'])
        requireValue(Object.hasOwn(baseline, key), 'IncompleteScheduledCarrier', key);
    int64(baseline.ListID, 'ListID');
    requireValue(baseline.AppID === publication.parameters.appId && baseline.ProcModelID === target.workflowId && baseline.Key === target.key
        && baseline.WorkflowType === 3, 'ScheduledNativeBindingMismatch', 'AppID/ProcModelID/Key/WorkflowType');
    const detail = renameScheduledComponentCarrier(baseline, name, pins.contract.Schema);
    text(detail.DefResource, 'DefResource');
    // The static Type3 carrier proves base64 representation only. Preserve the opaque bytes without assuming a Type2 marker/root.
    requireValue(same({ ...detail, Name: baseline.Name }, baseline), 'ScheduledNativeRenameOutsideScope', 'detail');
    const request = { applicationId: target.applicationId, componentType: 'ScheduleForm', deleteMissing: false, detail };
    signal?.throwIfAborted();
    return deepFreeze({ kind: 'NativeScheduledRenameCandidate', operation: 'Rename', target: structuredClone(target), baseline: structuredClone(baseline),
        request, requestHash: contentHash(request), opaqueDefinitionHash: bytesHash(detail.DefResource), settingsHash: bytesHash(detail.Settings),
        saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export const SCHEDULED_WORKFLOW_EXECUTION_BINDING = 'codex-local-scheduled-workflow-t21-v1';
export const scheduledWorkflowSaveToolHash = sha256(pins.tools.appbuilder_component_save.declarationHash);
export function scheduledWorkflowExecutionArguments(input) {
    const fixed = checkedWorkflowExecutionInput(input), scopes = normalizedScopes(fixed.allowedScopes);
    for (const [path] of SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target } = fixed.target;
    const rebuilt = prepareNativeScheduledRename(fixed.preparation.baseline, fixed.preparation.name, target, fixed.publication, fixed.resources);
    requireValue(same(rebuilt, fixed.definition) && fixed.nativeFactsHash === scheduledNativeContractHash, 'ScheduledNativeCandidateMismatch', 'definition/facts');
    return rebuilt.request;
}
