import { assertJson, deepFreeze, exact, requireValue, text } from '../contracts/values.js';
import { isMcpPermissionDenied, parseMcpBody } from '../adapters/index.js';
import { deserializePermissionJson, permissionPrincipalKey, serializePermissionJson, validateComponentPermissionSnapshot, validatePermissionDirectSave, validatePermissionPrincipal } from '../core/index.js';
import { connectionOf, currentAttempt, same } from './step-record.js';
import { contentHash } from './content-hash.js';
import { nativeComponentPermissionRead, validateNativeComponentPermissionTools } from './native-component-permissions.js';
import { portalConnectionHash } from './uat-service-portal.js';
function hashJson(value) { assertJson(value); return contentHash(value); }
export function applicationRoleRead(application, context) {
    exact(application, ['AppID', 'ListSetID'], [], 'application');
    requireValue(context.agentType === 'AppChatAgent', 'ApplicationRoleChatRequired', 'context');
    return nativeComponentPermissionRead(application, { Component: 'Application', ID: application.ListSetID }, context);
}
export function applicationRoleReadHash(request) { return hashJson(request); }
export function applicationRoleIntentHash(intent) { return hashJson(intent); }
function roleApproval(adapter, input, request) {
    const { intent, stepKey, attempt } = input;
    return deepFreeze({ identity: adapter.identity, application: intent.application, stepKey: text(stepKey, 'stepKey'), attempt,
        approvalRef: text(input.approvalRef, 'approvalRef'), intentHash: applicationRoleIntentHash(intent), toolHash: request.toolHash });
}
export async function prepareScopedApplicationRoles(adapter, store, host, input, signal) {
    const fixed = deepFreeze(structuredClone(input));
    const { intent, declarations, stepKey, attempt, revision } = fixed;
    exact(intent, ['application', 'context', 'approved', 'changes'], [], 'intent');
    requireValue(Number.isSafeInteger(attempt) && attempt > 0, 'InvalidApplicationRoleAttempt', 'attempt');
    validateNativeComponentPermissionTools(declarations);
    const request = applicationRoleRead(intent.application, intent.context), identity = adapter.identity;
    validatePermissionDirectSave(intent.context.agentType, intent.context.parentRunId, intent.context.rootMessageId, intent.context.chatId);
    const scope = roleApproval(adapter, fixed, request);
    requireValue(adapter.publication.parameters.appId === intent.application.AppID, 'ApplicationRolePublicationMismatch', 'application');
    const run = await store.loadRun(identity.runId), step = run.steps.find(record => record.definition.stepKey === stepKey);
    requireValue(run.revision === revision && same(run.identity, identity) && !run.cancelled && step?.definition.objectKind === 'ComponentPermissions'
        && same(step.definition.target, { applicationId: intent.application.ListSetID, appId: intent.application.AppID, component: 'Application', componentId: intent.application.ListSetID }), 'ApplicationRoleStepMismatch', 'step');
    const state = currentAttempt(step);
    requireValue(state.state === 'Pending' && state.attempt === attempt, 'ApplicationRoleStepNotPending', 'attempt');
    const connectionHash = portalConnectionHash(connectionOf(identity)), requestHash = applicationRoleReadHash(request);
    const base = { scope: intent.application, target: { Component: 'Application', ID: intent.application.ListSetID }, context: intent.context };
    const read = (observed) => {
        requireValue(observed.connectionHash === connectionHash && observed.requestHash === requestHash, 'ApplicationRoleReadMismatch', 'application');
        requireValue(!isMcpPermissionDenied(observed.response), 'PermissionDenied', 'application');
        const body = parseMcpBody(observed.response);
        const source = observed.response.content?.find(part => part.type === 'text')?.text ?? JSON.stringify(body);
        const dto = deserializePermissionJson(source, 'ComponentPermissionSnapshot', 'web');
        const permissions = JSON.parse(serializePermissionJson(dto, 'ComponentPermissionSnapshot', 'wire'));
        validateComponentPermissionSnapshot(request.target, permissions, false);
        requireValue(permissions.Configuration.Type === 'ApplicationRoles', 'ApplicationRoleConfigurationRequired', 'application');
        return new Map(permissions.Configuration.DirectGrants.map(grant => [permissionPrincipalKey(grant.Principal), grant]));
    };
    const approved = read(intent.approved), approvedChanges = new Map();
    requireValue(Array.isArray(intent.changes) && intent.changes.length > 0, 'ApplicationRoleChangesRequired', 'changes');
    for (const change of intent.changes) {
        exact(change, ['principal', 'role'], [], 'change');
        exact(change.principal, ['Kind'], ['ID', 'GroupScope', 'GroupApplication'], 'principal');
        if (change.principal.GroupApplication != null)
            exact(change.principal.GroupApplication, ['AppID', 'ListSetID'], [], 'principal.GroupApplication');
        validatePermissionPrincipal(request.target, change.principal);
        requireValue(change.principal.Kind !== 'Everyone' && (change.role === null || ['Read', 'Write', 'Manage'].includes(change.role)), 'ApplicationRoleChangeUnsupported', 'change');
        const key = permissionPrincipalKey(change.principal);
        requireValue(!approvedChanges.has(key) && (approved.get(key)?.Role ?? null) !== change.role, 'ApplicationRoleDeltaInvalid', 'changes');
        approvedChanges.set(key, change);
    }
    signal?.throwIfAborted();
    await host.authorizeRoleChanges(scope, intent, signal);
    signal?.throwIfAborted();
    const observation = deepFreeze(structuredClone(await host.readAuthorizedRoles(scope, request, signal)));
    const latest = read(observation);
    let modified = false;
    for (const [key, change] of approvedChanges) {
        const current = latest.get(key), role = current?.Role ?? null;
        requireValue(role === (approved.get(key)?.Role ?? null) || role === change.role, 'ApplicationRoleBaselineConflict', 'changes');
        if (role === change.role)
            continue;
        if (change.role === null)
            latest.delete(key);
        else
            latest.set(key, { Principal: current?.Principal ?? change.principal, Role: change.role });
        modified = true;
    }
    requireValue(modified, 'ApplicationRoleNoChange', 'changes');
    return adapter.prepare(store, revision, stepKey, attempt, { ...base, baseline: observation.response,
        changes: { DirectGrants: [...latest.values()] } }, declarations, signal);
}
function boundStoreObservation(observation, action, requestHash) {
    const fixed = deepFreeze(structuredClone(observation));
    requireValue(fixed.actionRef === action.actionRef && fixed.requestHash === requestHash
        && fixed.connectionHash === portalConnectionHash(connectionOf(action.identity)), 'ApplicationRoleReceiptMismatch', 'observation');
    return fixed.response;
}
export async function executeScopedApplicationRoles(adapter, store, host, input, signal) {
    const fixed = deepFreeze(structuredClone(input)), { stepKey, attempt, intent } = fixed;
    const prepared = await prepareScopedApplicationRoles(adapter, store, host, fixed, signal);
    const request = await adapter.restore(store, prepared.revision, stepKey, attempt, signal);
    const approval = roleApproval(adapter, fixed, applicationRoleRead(intent.application, intent.context));
    await host.authorizeRoleWrite(approval, request, signal);
    signal?.throwIfAborted();
    const handoff = await adapter.handoff(store, prepared.revision, stepKey, attempt, signal);
    const claim = await adapter.dispatchGate(store, handoff.run.revision, handoff.action, signal);
    const action = deepFreeze(claim.action), requestHash = claim.request.requestHash;
    const evidence = { action, requestHash, automaticReplay: false, automaticReadback: false };
    try {
        signal?.throwIfAborted();
        const observed = await host.dispatchClaimedRoles(approval, action, deepFreeze(claim.call), signal);
        const response = boundStoreObservation(observed, action, requestHash);
        const accepted = await adapter.acceptResponse(store, claim.run.revision, action, response);
        const result = currentAttempt(accepted.run.steps.find(step => step.definition.stepKey === stepKey)).result;
        return deepFreeze({ ...evidence, status: result.status, revision: accepted.run.revision, result });
    }
    catch {
        return deepFreeze({ ...evidence, status: 'Unknown', revision: claim.run.revision });
    }
}
export async function readBackUnknownScopedApplicationRoles(adapter, store, host, input, signal) {
    const fixed = deepFreeze(structuredClone(input)), { action, revision } = fixed;
    const run = await store.loadRun(adapter.identity.runId), step = run.steps.find(record => record.definition.stepKey === action.stepKey);
    requireValue(run.revision === revision && same(run.identity, adapter.identity) && !run.cancelled && step, 'ApplicationRoleReadbackMismatch', 'run');
    const state = currentAttempt(step);
    requireValue(action.kind === 'Submit' && same(state.fileAction, action) && state.state === 'WaitingManual', 'ApplicationRoleReadbackMismatch', 'action');
    const retained = await adapter.restore(store, revision, action.stepKey, action.attempt, signal), candidate = retained.candidate.input;
    requireValue(candidate.objectKind === 'ComponentPermissions' && candidate.target.component === 'Application', 'ApplicationRoleReadbackMismatch', 'target');
    signal?.throwIfAborted();
    await host.authorizeUnknownRoleReadback(action, signal);
    signal?.throwIfAborted();
    const readback = await adapter.readback(store, revision, action.stepKey, action.attempt, signal);
    const readAction = deepFreeze(readback.action), request = deepFreeze(readback.call), requestHash = applicationRoleReadHash(request);
    const observation = await host.readUnknownRoles(readAction, request, requestHash, signal);
    const response = boundStoreObservation(observation, readAction, requestHash);
    requireValue(!isMcpPermissionDenied(response), 'PermissionDenied', 'readback');
    const accepted = await adapter.acceptReadback(store, readback.run.revision, readAction, response);
    const result = currentAttempt(accepted.run.steps.find(record => record.definition.stepKey === action.stepKey)).result;
    return deepFreeze({ action, readAction, status: result.status, result, revision: accepted.run.revision, automaticReplay: false });
}
