import { deepFreeze, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { compareNativeComponentPermissionReadback, prepareNativeComponentPermissions, validateNativeComponentPermissionTools, nativeComponentPermissionTools } from './native-component-permissions.js';
import { COMPONENT_PERMISSION_BINDING, componentPermissionExecutionArguments, componentPermissionReadbackCall, componentPermissionResponse, componentPermissionToolHash, isComponentPermissionInput } from './component-permission-execution.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
import { captureAppPluginPublication } from './cli-release.js';
/** One consumer of the original Store; this class exposes fixed tool calls and never invokes MCP. */
export class ComponentPermissionStoreAdapter {
    identity;
    publication;
    constructor(identity, release) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.publication = captureAppPluginPublication(release);
        requireValue(this.publication.environment === identity.environment && this.publication.host === identity.host && this.publication.endpoint === identity.endpoint, 'PermissionStorePublicationMismatch', 'identity');
        Object.freeze(this);
    }
    binding() { return { environment: this.identity.environment, host: this.identity.host, objectId: 'component.permissions', operation: 'update', toolName: nativeComponentPermissionTools.apply.name, contractHash: componentPermissionToolHash, adapterBinding: COMPONENT_PERMISSION_BINDING }; }
    capabilities() { return deepFreeze({ storeIntegration: 'OriginalLocalStepStore', components: ['ApprovalForm', 'DataList', 'DocumentLibrary', 'DataReport', 'FormReport', 'Dashboard', 'View', 'CopilotDeployment', 'Application'], completeConfiguration: true, nativeInvocation: false, onceDispatchClaim: true, unknownAutomaticReplay: false, readback: 'ExplicitReadOnlyHandoff', retry: 'OriginalStoreKnownNoWriteOnly' }); }
    async prepare(store, revision, stepKey, attempt, value, declarations, signal) {
        signal?.throwIfAborted();
        validateNativeComponentPermissionTools(declarations);
        const p = prepareNativeComponentPermissions(value, true), t = p.target;
        const input = { objectKind: 'ComponentPermissions', operation: 'Update', target: { applicationId: t.ListSetID, appId: t.AppID, component: t.Component, componentId: t.ID, ...(t.ParentListID == null ? {} : { parentListId: t.ParentListID }) }, definition: p, baseline: p.baseline, changedPaths: ['/Configuration'], references: [], resources: [], declarations: structuredClone(declarations), publication: this.publication };
        const built = { ...candidate(input), baselineEvidence: { source: 'McpRead', complete: true, contentHash: contentHash(asJson(p.baseline)) } }, args = componentPermissionExecutionArguments(input);
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([])), validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: componentPermissionToolHash, policy: 'ProductChangeScopedCompatibility', checkedPaths: ['/Configuration'] } });
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [], signal);
    }
    async restore(store, revision, stepKey, attempt, signal) {
        const request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(isComponentPermissionInput(input) && same(input.publication, this.publication) && same(request.binding, this.binding()) && same(request.arguments, componentPermissionExecutionArguments(input)), 'PermissionStoreRequestMismatch', 'request');
        return request;
    }
    async handoff(store, revision, stepKey, attempt, signal) {
        const request = await this.restore(store, revision, stepKey, attempt, signal);
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async dispatchGate(store, revision, action, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restore(store, revision, fixed.stepKey, fixed.attempt, signal);
        const claimed = await store.claimNativeDispatch(this.identity, revision, fixed, signal);
        return { ...claimed, call: { toolName: claimed.request.binding.toolName, arguments: claimed.request.arguments }, nativeInvocation: false, automaticReplay: false };
    }
    async acceptResponse(store, revision, action, response) {
        const fixed = deepFreeze(structuredClone({ action, response })), request = await this.restore(store, revision, fixed.action.stepKey, fixed.action.attempt), input = request.candidate.input;
        requireValue(isComponentPermissionInput(input), 'PermissionStoreRequestMismatch', 'input');
        const outcome = componentPermissionResponse(input, request.requestHash, asJson(fixed.response));
        return store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome });
    }
    async newAttempt(store, revision, stepKey, attempt) { const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey); requireValue(step?.definition.objectKind === 'ComponentPermissions' && same(run.identity, this.identity), 'PermissionStepMismatch', 'step'); return store.newAttempt(this.identity, revision, stepKey, attempt); }
    async readback(store, revision, stepKey, attempt, signal) {
        await this.restore(store, revision, stepKey, attempt, signal);
        return store.permissionReadbackHandoff(this.identity, revision, stepKey, attempt, signal);
    }
    async acceptReadback(store, revision, readAction, response) {
        const fixed = deepFreeze(structuredClone({ readAction, response })), request = await this.restore(store, revision, fixed.readAction.stepKey, fixed.readAction.attempt), input = request.candidate.input;
        requireValue(isComponentPermissionInput(input), 'PermissionStoreRequestMismatch', 'input');
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === fixed.readAction.stepKey);
        requireValue(step, 'UnknownStep', 'step');
        const attempt = currentAttempt(step);
        requireValue(attempt.attempt === fixed.readAction.attempt && same(attempt.permissionReadbackAction, fixed.readAction) && attempt.fileAction, 'PermissionReadbackActionMismatch', 'action');
        const outcome = componentPermissionResponse(input, request.requestHash, asJson(fixed.response), 'Readback', contentHash(asJson(fixed.readAction)));
        return store.acceptReceipt(this.identity, revision, { action: attempt.fileAction, outcome });
    }
    async verifyApplied(store, revision, stepKey, attempt, response, signal) {
        const request = await this.restore(store, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(isComponentPermissionInput(input), 'PermissionStoreRequestMismatch', 'input');
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(item => item.definition.stepKey === stepKey);
        const current = step && currentAttempt(step), receipt = current?.result?.receipt;
        requireValue(run.revision === revision && current?.attempt === attempt && current.state === 'Succeeded'
            && receipt?.kind === 'ComponentPermissionAcknowledgement' && receipt.requestHash === request.requestHash, 'PermissionVerificationNotAvailable', 'step');
        if (response === undefined)
            return { status: 'NeedsReads', call: componentPermissionReadbackCall(input), remoteWrite: false };
        const observed = compareNativeComponentPermissionReadback(input.definition, response, true);
        return { status: observed.matched ? 'ReadVerified' : 'Failed',
            verification: observed.matched ? 'CompleteConfiguration' : 'ReadbackMismatch',
            ...observed, requestHash: request.requestHash, remoteWrite: false };
    }
}
