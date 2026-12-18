import { registeredTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { deepFreeze, requireValue, sha256, text } from '../contracts/values.js';
import { contentHash } from './protocol.js';
import { asJson, checkIdentity, same } from './step-record.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { decodeNativeListMaintenanceReceipt, revalidateNativeListMaintenance } from './native-list-maintenance.js';
import { decodeSampleRecordsReceipt, reconcileSampleRecordReadbacks, revalidateListSampleRecords, sampleRecordReadbackCalls } from './list-sample-records.js';
import { decodeListChildDraftReceipt, prepareExistingListChildDraft } from './native-list-child-draft.js';
function bind(step, artifact) {
    checkIdentity(step.identity);
    requireValue(step.identity.environment === 'uat' && isNativeHost(step.identity.host) && isAtomicNativeConnection(step.identity), 'NativeListWriteHostUnsupported', 'identity');
    requireValue(Number.isSafeInteger(step.attempt) && step.attempt > 0, 'InvalidListWriteAttempt', 'attempt');
    const { requestHash, ...prepared } = artifact;
    requireValue(sha256(requestHash) === contentHash(asJson(prepared)), 'ListWriteArtifactMismatch', 'requestHash');
    const actions = { List: 'UpdateList', Fields: 'UpdateFields', Notification: 'UpdateDisabledNotification', PublicForm: 'UpdateUnpublishedPublicForm' };
    const action = artifact.kind === 'ListSampleRecords' ? 'CreateSampleRecords'
        : artifact.kind === 'ListChildDraft' && artifact.notificationStatus !== undefined ? 'SetNotificationStatus'
            : artifact.kind === 'ListChildDraft' && (artifact.preserveStatus || artifact.publicFormStatus !== undefined)
                ? artifact.expectedReceipt.Kind === 'PublicForm' ? 'UpdateExistingPublicForm' : 'UpdateExistingNotification'
                : actions[artifact.expectedReceipt.Kind];
    return deepFreeze(structuredClone({ identity: step.identity, stepKey: text(step.stepKey, 'stepKey'), attempt: step.attempt, target: artifact.target,
        action,
        requestHash, approvalHash: sha256(artifact.approvalHash), tool: artifact.contract.tool, declarationHash: sha256(artifact.contract.toolHash) }));
}
function uncertain(binding) {
    return { status: 'Unknown', possiblePartialWrite: binding.action === 'CreateSampleRecords', automaticReplay: false };
}
async function execute(host, binding, authorize, rebuild, decode, signal) {
    let entered = false;
    let claim;
    let result;
    signal?.throwIfAborted();
    try {
        await authorize(async (access) => {
            requireValue(!entered, 'ListWriteAuthorizationReentered', 'binding');
            entered = true;
            requireValue(same(access.binding, binding), 'ListWriteAuthorizationMismatch', 'binding');
            requireValue(access.permissionPreflight !== 'Denied', 'ListWritePermissionDenied', 'target');
            requireValue(access.permissionPreflight === 'Allowed' || access.permissionPreflight === 'Unavailable', 'InvalidListWritePreflight', 'target');
            const fixed = await rebuild(access);
            signal?.throwIfAborted();
            const received = await host.claim(binding);
            requireValue(received, 'ListWriteAlreadyClaimed', 'attempt');
            requireValue(same(received.binding, binding) && text(received.actionRef, 'actionRef'), 'ListWriteClaimMismatch', 'claim');
            claim = deepFreeze(structuredClone(received));
            let response = null;
            try {
                signal?.throwIfAborted();
                const call = deepFreeze({ registeredToolName: registeredTool(binding.tool), arguments: asJson(fixed.arguments) });
                const observed = structuredClone(await access.dispatch(call, signal));
                asJson(observed);
                response = deepFreeze(observed);
                result = decode(response);
            }
            catch {
                result = uncertain(binding);
            }
            await host.finish(claim, response, asJson(result));
        });
    }
    catch (error) {
        if (!claim)
            throw error;
        return deepFreeze({ claim, result: uncertain(binding), automaticReplay: false });
    }
    requireValue(claim && result, 'ListWriteAuthorizationUnavailable', 'binding');
    return deepFreeze({ claim, result, automaticReplay: false });
}
export async function dispatchApprovedListMaintenance(host, step, artifact, input, source, signal) {
    const fixed = deepFreeze(structuredClone({ artifact, input, source }));
    const binding = bind(step, fixed.artifact);
    return execute(host, binding, use => host.withAuthorizedMaintenance(binding, use, signal), access => revalidateNativeListMaintenance(fixed.artifact, fixed.input, access.reads, fixed.source, signal), response => decodeNativeListMaintenanceReceipt(fixed.artifact, binding.requestHash, response), signal);
}
export async function dispatchApprovedListSampleRecords(host, step, artifact, records, signal) {
    const fixed = deepFreeze(structuredClone({ artifact, records }));
    const binding = bind(step, fixed.artifact);
    return execute(host, binding, use => host.withAuthorizedSampleCreate(binding, use, signal), async (access) => {
        return revalidateListSampleRecords(fixed.artifact, binding.target, fixed.records, access.contract, access.metadata, access.lookupEvidence, access.codec);
    }, response => {
        const result = decodeSampleRecordsReceipt(fixed.artifact, binding.requestHash, response);
        return result.status === 'IdentitiesConfirmed' ? result : uncertain(binding);
    }, signal);
}
export async function dispatchApprovedListChildDraft(host, step, artifact, input, source, signal) {
    const fixed = deepFreeze(structuredClone({ artifact, input, source }));
    const binding = bind(step, fixed.artifact), authorize = host.withAuthorizedChildDraft?.bind(host);
    requireValue(authorize, 'ListChildDraftAuthorizationUnavailable', 'host');
    return execute(host, binding, use => authorize(binding, use, signal), async (access) => {
        const rebuilt = await prepareExistingListChildDraft(fixed.input, access.reads, fixed.source, signal);
        requireValue(same(rebuilt, fixed.artifact), 'ListWriteArtifactMismatch', 'requestHash');
        return rebuilt;
    }, response => decodeListChildDraftReceipt(fixed.artifact, response), signal);
}
export async function readbackApprovedListSampleRecords(host, claim, artifact, signal) {
    const fixed = deepFreeze(structuredClone({ claim, artifact }));
    const binding = bind(fixed.claim.binding, fixed.artifact);
    requireValue(same(binding, fixed.claim.binding) && text(fixed.claim.actionRef, 'actionRef'), 'ListWriteClaimMismatch', 'claim');
    const calls = sampleRecordReadbackCalls(fixed.artifact, binding.requestHash);
    let entered = false;
    const result = await host.withAuthorizedSampleReadback(fixed.claim, async (access) => {
        requireValue(!entered, 'ListWriteAuthorizationReentered', 'claim');
        entered = true;
        requireValue(same(access.claim, fixed.claim), 'ListReadbackBindingMismatch', 'claim');
        const observations = [];
        for (const call of calls) {
            signal?.throwIfAborted();
            try {
                observations.push({ call, response: structuredClone(await access.read(call, signal)) });
            }
            catch {
                signal?.throwIfAborted();
            }
        }
        signal?.throwIfAborted();
        return reconcileSampleRecordReadbacks(fixed.artifact, binding.requestHash, observations, access.codec);
    }, signal);
    requireValue(entered, 'ListReadbackAuthorizationUnavailable', 'claim');
    return result;
}
