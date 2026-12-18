import { registeredTool } from '../contracts/tool-names.js';
import { join, resolve } from 'node:path';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { asJson, assertCliRelease, checkIdentity, cliReleaseRoot, contentHash, createResourceSnapshot, currentAttempt, currentCliResourceCatalog, decodeListChildDraftReceipt, decodeNativeListMaintenanceReceipt, decodeNotificationDelete, decodeSampleRecordsReceipt, isAtomicNativeConnection, LocalStepStore, NativeListWriteJournal, prepareExistingListChildDraft, prepareListSampleRecords, prepareNativeListMaintenance, prepareNotificationDelete, same } from '../runtime/index.js';
export const LIST_WRITE_CLI_COMMANDS = Object.freeze({
    prepare: 'list write prepare', claim: 'list write claim', accept: 'list write accept'
});
export const LIST_WRITE_CLI_COMMAND_INPUTS = Object.freeze({
    [LIST_WRITE_CLI_COMMANDS.prepare]: ['identity', 'revision', 'stepKey', 'attempt', 'preparation'],
    [LIST_WRITE_CLI_COMMANDS.claim]: ['identity', 'revision', 'stepKey', 'attempt', 'preparation', 'artifact'],
    [LIST_WRITE_CLI_COMMANDS.accept]: ['identity', 'revision', 'stepKey', 'attempt', 'artifact', 'claim', 'response']
});
function targetOf(preparation) {
    return preparation.kind === 'SampleRecords' || preparation.kind === 'NotificationDelete' ? preparation.target : preparation.input.target;
}
function listAgent(preparation) {
    if (preparation.kind === 'SampleRecords' || preparation.kind === 'NotificationDelete')
        return 'ListAgent';
    if (preparation.kind === 'Maintenance')
        return preparation.input.target.listType === 16 ? 'DocmentLibraryPlanAgent' : 'ListAgent';
    return preparation.input.kind === 'PublicForm' ? 'PublicFormFormAgent' : 'ListAgent';
}
async function currentSnapshotSource(release, agentType, signal) {
    const bundle = release.components.resources.bundles.find(value => value.agentType === agentType);
    requireValue(bundle, 'ListWriteAgentProfileUnavailable', 'release');
    const profileRoot = cliReleaseRoot(release), catalog = currentCliResourceCatalog(release);
    const snapshot = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
    requireValue(same(snapshot.ref.profile, bundle.profile) && same(snapshot.ref.release, catalog.lock), 'ListWriteSnapshotMismatch', 'profile/release');
    return deepFreeze({ ref: snapshot.ref, releaseDirectory: catalog.releaseDirectory, profileRoot });
}
async function sourceFor(preparation, release, services, signal) {
    if (preparation.kind === 'SampleRecords' || preparation.kind === 'NotificationDelete')
        return undefined;
    return (services.resolveSnapshotSource ?? currentSnapshotSource)(release, listAgent(preparation), signal);
}
async function prepareArtifact(preparation, source, services, signal) {
    signal?.throwIfAborted();
    assertJson(preparation);
    if (preparation.kind === 'NotificationDelete')
        return prepareNotificationDelete(preparation);
    if (preparation.kind === 'SampleRecords') {
        exact(preparation, ['kind', 'target', 'records', 'reads'], [], 'preparation');
        exact(preparation.reads, ['contract', 'metadata'], ['lookupEvidence'], 'reads');
        const codec = services.lookupCodec;
        return prepareListSampleRecords(preparation.target, preparation.records, preparation.reads.contract, preparation.reads.metadata, preparation.reads.lookupEvidence ?? [], codec);
    }
    if (preparation.kind === 'Maintenance') {
        exact(preparation, ['kind', 'input', 'reads'], [], 'preparation');
        requireValue(source, 'ListWriteSnapshotUnavailable', 'source');
        return prepareNativeListMaintenance(preparation.input, preparation.reads, source, signal);
    }
    requireValue(preparation.kind === 'ChildDraft', 'ListWritePreparationKindUnsupported', 'kind');
    exact(preparation, ['kind', 'input', 'reads'], [], 'preparation');
    requireValue(source, 'ListWriteSnapshotUnavailable', 'source');
    return prepareExistingListChildDraft(preparation.input, preparation.reads, source, signal);
}
function operationBinding(step, revision, artifact) {
    checkIdentity(step.identity);
    requireValue(step.identity.environment === 'uat' && isNativeHost(step.identity.host) && isAtomicNativeConnection(step.identity), 'NativeListWriteHostUnsupported', 'identity');
    requireValue(Number.isSafeInteger(step.attempt) && step.attempt > 0 && Number.isSafeInteger(revision) && revision > 0, 'InvalidListWriteStep', 'attempt/revision');
    const { requestHash, ...prepared } = artifact;
    requireValue(sha256(requestHash) === contentHash(asJson(prepared)), 'ListWriteArtifactMismatch', 'requestHash');
    const actions = { List: 'UpdateList', Fields: 'UpdateFields', Notification: 'UpdateDisabledNotification', PublicForm: 'UpdateUnpublishedPublicForm' };
    const action = artifact.kind === 'NotificationDelete' ? 'DeleteNotification' : artifact.kind === 'ListSampleRecords' ? 'CreateSampleRecords'
        : artifact.kind === 'ListChildDraft' && artifact.notificationStatus !== undefined ? 'SetNotificationStatus'
            : artifact.kind === 'ListChildDraft' && (artifact.preserveStatus || artifact.publicFormStatus !== undefined)
                ? artifact.expectedReceipt.Kind === 'PublicForm' ? 'UpdateExistingPublicForm' : 'UpdateExistingNotification'
                : actions[artifact.expectedReceipt.Kind];
    requireValue(action, 'ListWriteActionUnsupported', 'artifact');
    const approvalHash = contentHash(asJson({ requestHash, revision, identity: step.identity, stepKey: step.stepKey, attempt: step.attempt, target: artifact.target }));
    return deepFreeze({ identity: step.identity, stepKey: text(step.stepKey, 'stepKey'), attempt: step.attempt, target: artifact.target, action,
        requestHash, approvalHash, tool: artifact.contract.tool, declarationHash: sha256(artifact.contract.toolHash) });
}
function expectedRunStep(artifact) {
    if (artifact.kind === 'NotificationDelete')
        return { objectKind: 'Notification', operations: ['Delete'] };
    if (artifact.kind === 'ListSampleRecords')
        return { objectKind: 'BasicList', operations: ['Create', 'Update'] };
    if (artifact.kind === 'NativeListMaintenance') {
        if (artifact.expectedReceipt.Kind === 'List')
            return { objectKind: artifact.target.listType === 16 ? 'DocumentLibrary' : 'BasicList', operations: ['Update'] };
        return { objectKind: 'Fields', operations: ['Update'] };
    }
    return { objectKind: artifact.expectedReceipt.Kind, operations: ['Update'] };
}
function bindRunStep(run, stepKey, attempt, target, artifact, revision, phase) {
    requireValue(run.identity.environment === 'uat' && (phase === 'Accept' ? run.revision >= revision : run.revision === revision), 'ListWriteRunUnavailable', 'run');
    const step = run.steps.find(value => value.definition.stepKey === stepKey);
    requireValue(step, 'ListWriteRunStepMissing', 'stepKey');
    const expected = expectedRunStep(artifact);
    requireValue(same(step.definition.target, target) && same(target, artifact.target)
        && step.definition.objectKind === expected.objectKind && expected.operations.includes(step.definition.operation), 'ListWriteRunStepMismatch', 'target/objectKind/operation');
    const attemptRecord = step.attempts.find(value => value.attempt === attempt);
    requireValue(attemptRecord, 'ListWriteRunAttemptMissing', 'attempt');
    if (phase !== 'Accept')
        requireValue(currentAttempt(step).attempt === attempt && !run.cancelled, 'ListWriteRunStepNotCurrent', 'attempt');
    return step;
}
function requirePublishedNotificationAction(release, artifact) {
    const id = artifact.kind === 'NotificationDelete' ? 'Notification/Delete'
        : artifact.kind === 'ListChildDraft' && artifact.notificationStatus !== undefined ? 'Notification/SetStatus' : undefined;
    if (id !== undefined) {
        requireValue(release.hostActions?.some(action => action.id === id && action.toolName === artifact.contract.tool), id === 'Notification/Delete' ? 'NotificationDeleteActionUnavailable' : 'NotificationStatusActionUnavailable', 'release');
    }
}
function explicitApproval(value, binding, revision) {
    requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), 'ListWriteExplicitApprovalRequired', 'approval');
    const approved = exact(value, ['decision', 'actionRef', 'requestHash', 'identity', 'revision', 'stepKey', 'attempt', 'target'], [], 'approval');
    requireValue(approved.decision === 'Approved' && typeof approved.actionRef === 'string' && approved.actionRef.trim().length > 0
        && approved.requestHash === binding.requestHash && same(approved.identity, binding.identity) && approved.revision === revision
        && approved.stepKey === binding.stepKey && approved.attempt === binding.attempt && same(approved.target, binding.target), 'ListWriteExplicitApprovalMismatch', 'approval');
    return approved;
}
async function openContext(input, projectRoot, logger, release, signal) {
    signal?.throwIfAborted();
    const identity = input.identity, revision = input.revision, stepKey = text(input.stepKey, 'stepKey'), attempt = input.attempt;
    requireValue(Number.isSafeInteger(revision) && revision > 0 && Number.isSafeInteger(attempt) && attempt > 0, 'InvalidListWriteStep', 'revision/attempt');
    const directory = input.directory === undefined ? join(projectRoot, '.ai-builder', 'shared-builder', 'local') : resolve(text(input.directory, 'directory'));
    const store = await LocalStepStore.open({ directory, logger, publication: release });
    const run = await store.loadRun(identity.runId);
    requireValue(same(run.identity, identity), 'RunIdentityMismatch', 'identity');
    return { store, run, identity, revision, stepKey, attempt };
}
function acceptedResult(artifact, response) {
    if (artifact.kind === 'NotificationDelete')
        return decodeNotificationDelete(artifact, response);
    const received = response ?? { isError: true };
    if (artifact.kind === 'ListSampleRecords') {
        const decoded = decodeSampleRecordsReceipt(artifact, artifact.requestHash, received);
        return decoded.status === 'IdentitiesConfirmed'
            ? { kind: 'SampleRecords', status: 'Succeeded', recordIds: decoded.recordIds, valuesVerified: false, automaticReplay: false }
            : { kind: 'SampleRecords', status: 'Unknown', valuesVerified: false, possiblePartialWrite: true, automaticReplay: false };
    }
    if (artifact.kind === 'NativeListMaintenance') {
        const decoded = decodeNativeListMaintenanceReceipt(artifact, artifact.requestHash, received);
        return { kind: 'Maintenance', status: decoded.status, result: asJson(decoded), automaticReplay: false };
    }
    const decoded = decodeListChildDraftReceipt(artifact, received);
    return { kind: 'ChildDraft', status: decoded.status, result: asJson(decoded), automaticReplay: false };
}
/** Standalone prepare/claim/accept command handler. Approval is injected by the trusted host, never read from JSON input. */
export async function executeListWriteCliCommand(command, rawInput, projectRoot, logger, release, approval, signal, services = {}) {
    requireValue(Object.hasOwn(LIST_WRITE_CLI_COMMAND_INPUTS, command), 'UnknownListWriteCommand', 'command');
    assertJson(rawInput);
    const input = deepFreeze(structuredClone(rawInput));
    exact(input, [...LIST_WRITE_CLI_COMMAND_INPUTS[command]], command === LIST_WRITE_CLI_COMMANDS.accept ? ['directory', 'readback'] : ['directory'], 'input');
    signal?.throwIfAborted();
    requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
    assertCliRelease(release, command, input);
    if (command === LIST_WRITE_CLI_COMMANDS.prepare) {
        const context = await openContext(input, projectRoot, logger, release, signal), preparation = input.preparation;
        const target = targetOf(preparation);
        const source = await sourceFor(preparation, release, services, signal);
        const artifact = await prepareArtifact(preparation, source, services, signal);
        requirePublishedNotificationAction(release, artifact);
        bindRunStep(context.run, context.stepKey, context.attempt, target, artifact, context.revision, 'Prepare');
        return deepFreeze({ status: 'Prepared', requestHash: artifact.requestHash, target: artifact.target, artifact,
            run: { revision: context.revision, stepKey: context.stepKey, attempt: context.attempt }, retry: false });
    }
    if (command === LIST_WRITE_CLI_COMMANDS.claim) {
        const context = await openContext(input, projectRoot, logger, release, signal), preparation = input.preparation;
        const artifact = input.artifact, target = targetOf(preparation);
        bindRunStep(context.run, context.stepKey, context.attempt, target, artifact, context.revision, 'Claim');
        const source = await sourceFor(preparation, release, services, signal);
        const rebuilt = await prepareArtifact(preparation, source, services, signal);
        requireValue(same(rebuilt, artifact), 'ListWriteArtifactMismatch', 'requestHash');
        requirePublishedNotificationAction(release, rebuilt);
        const proposedBinding = operationBinding(context, context.revision, artifact);
        const approved = explicitApproval(approval ?? await services.confirm?.(proposedBinding, signal), proposedBinding, context.revision);
        signal?.throwIfAborted();
        const journal = await NativeListWriteJournal.open(join(context.store.directory, 'list-write-journal'));
        const claim = await journal.claim(proposedBinding);
        requireValue(claim, 'ListWriteAlreadyClaimed', 'attempt');
        requireValue(same(claim.binding, proposedBinding), 'ListWriteClaimMismatch', 'claim');
        return deepFreeze({ status: 'Claimed', claim, approvalRef: approved.actionRef, call: { registeredToolName: registeredTool(proposedBinding.tool),
                arguments: asJson(artifact.arguments) }, retry: false });
    }
    if (command === LIST_WRITE_CLI_COMMANDS.accept) {
        const context = await openContext(input, projectRoot, logger, release, signal), artifact = input.artifact;
        const claim = input.claim, response = input.response;
        bindRunStep(context.run, context.stepKey, context.attempt, artifact.target, artifact, context.revision, 'Accept');
        const binding = operationBinding({ identity: context.identity, stepKey: context.stepKey, attempt: context.attempt }, context.revision, artifact);
        requireValue(same(claim.binding, binding) && typeof claim.actionRef === 'string' && claim.actionRef.trim().length > 0, 'ListWriteClaimMismatch', 'claim');
        const journal = await NativeListWriteJournal.open(join(context.store.directory, 'list-write-journal'));
        const prior = await journal.inspect(claim);
        requirePublishedNotificationAction(release, artifact);
        requireValue(artifact.kind === 'NotificationDelete' || input.readback === undefined, 'ListWriteUnexpectedReadback', 'readback');
        if (prior.outcome && artifact.kind === 'NotificationDelete') {
            requireValue(same(prior.outcome.response, response), 'ListWriteJournalOutcomeMismatch', 'response');
            const result = object(prior.outcome.result, 'result');
            return deepFreeze({ status: result.status, claim, result, rawResponse: response, automaticReplay: false });
        }
        const result = acceptedResult(artifact, response);
        await journal.finish(claim, response, asJson(result));
        requireValue(!prior.outcome || same(prior.outcome, { response, result: asJson(result) }), 'ListWriteJournalOutcomeMismatch', 'response');
        return deepFreeze({ status: result.status, claim, result, rawResponse: response, automaticReplay: false });
    }
    requireValue(false, 'UnknownListWriteCommand', 'command');
}
