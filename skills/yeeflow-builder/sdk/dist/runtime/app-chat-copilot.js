import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { assertJson, deepFreeze, exact, int64, ProtocolError, requireValue, text } from '../contracts/values.js';
import { validatePermissionConfiguration } from '../core/index.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { contentHash } from './content-hash.js';
function nativeContext(context) {
    const { identity, appId, applicationId } = fixedAppEngineScope(context.scope);
    const actionKey = text(context.actionKey, 'actionKey');
    requireValue(Number.isSafeInteger(context.attempt) && context.attempt > 0, 'BusinessComponentInvalidAttempt', 'attempt');
    requireValue(appId === 30 || appId === 41, 'AppChatCopilotUnsupportedApplication', 'scope.appId');
    return deepFreeze({ run: identity, scope: { appId, applicationId, listSetId: applicationId }, actionKey, attempt: context.attempt });
}
function nativeTarget(application) {
    exact(application, ['AppID', 'ListSetID'], [], 'TargetApplication');
    const { AppID: appId, ListSetID: listSetId } = application;
    requireValue(appId === 30 || appId === 41, 'AppChatCopilotUnsupportedApplication', 'TargetApplication.AppID');
    return { appId, listSetId: int64(listSetId, 'TargetApplication.ListSetID'), applicationId: listSetId };
}
function stageContext(context, stage) {
    return { ...context, actionKey: `app-chat-copilot:${contentHash([context.actionKey, stage])}` };
}
export async function readAppChatResourceDefinition(host, context, input, signal) {
    exact(input, ['resourceType', 'resourceId'], [], 'resourceDefinition');
    const { resourceType } = input, resourceId = int64(input.resourceId, 'resourceId');
    requireValue(resourceType === 'agent' || resourceType === 'copilot', 'AppChatResourceTypeUnsupported', 'resourceType');
    const definition = await host.readComponent(nativeContext(context), resourceType === 'agent' ? 'AIAgent' : 'Copilot', resourceId, signal);
    return deepFreeze({ resourceType, resourceId, definition });
}
export async function queryAppChatCopilotDeployments(host, context, input, signal) {
    exact(input, [], ['SourceAgentID', 'TargetApplication'], 'query');
    const source = input.SourceAgentID == null ? undefined : int64(input.SourceAgentID, 'SourceAgentID');
    requireValue(input.TargetApplication != null, source === undefined ? 'AppChatDeploymentQueryTargetRequired'
        : 'AppChatCrossApplicationDeploymentInventoryUnavailable', 'TargetApplication');
    const target = nativeTarget(input.TargetApplication);
    const result = await host.queryAppChatDeployments(nativeContext(context), target, source, signal);
    return deepFreeze({ targetApplicationId: target.applicationId, ...result });
}
function deploymentAccess(input, target) {
    exact(input, ['Mode', 'Read'], [], 'Access');
    requireValue(Array.isArray(input.Read), 'AppChatDeploymentAccessRequired', 'Access.Read');
    for (const principal of input.Read) {
        exact(principal, ['Kind'], ['ID', 'GroupScope', 'GroupApplication', 'Name'], 'Access.Read');
        if (principal.GroupApplication != null)
            exact(principal.GroupApplication, ['AppID', 'ListSetID'], [], 'Access.Read.GroupApplication');
        requireValue(principal.Name == null || typeof principal.Name === 'string', 'AppChatDeploymentPrincipalInvalid', 'Access.Read.Name');
    }
    const access = { Type: 'DeploymentAccess', Mode: input.Mode, Read: input.Read };
    assertJson(access);
    assertAkAgentSecretFree(access);
    validatePermissionConfiguration({ Component: 'CopilotDeployment', AppID: target.appId, ListSetID: target.listSetId, ID: '1' }, access);
    return access;
}
export async function deployAppChatCopilot(host, context, input, options = {}, signal) {
    exact(input, ['SourceAgentID', 'TargetApplication', 'Status', 'Access'], [], 'deploy');
    exact(options, [], ['existingDeploymentId'], 'options');
    const native = nativeContext(context), resourceId = int64(input.SourceAgentID, 'SourceAgentID');
    const target = nativeTarget(input.TargetApplication), status = input.Status;
    requireValue(status === 'Disabled' || status === 'Enabled', 'AppChatDeploymentStatusRequired', 'Status');
    const access = deepFreeze(structuredClone(deploymentAccess(input.Access, target)));
    const management = Object.hasOwn(options, 'existingDeploymentId') ? { existingDeploymentId: int64(options.existingDeploymentId, 'deploymentId') } : undefined;
    const receipts = [];
    let deploymentId;
    let stage = 'disabled';
    const result = (resultStatus, code) => deepFreeze({ status: resultStatus,
        ...(deploymentId ? { deploymentId } : {}), ...(code ? { code } : {}), receipts: [...receipts], automaticReplay: false });
    function record(call, outcome) {
        receipts.push({ stage, actionKey: call.actionKey, attempt: call.attempt, requestHash: call.requestHash, outcome: outcome.status });
    }
    try {
        await host.authorizeStandaloneDeployment(native, { resourceId, target, status, access,
            ...(management ? { deploymentId: management.existingDeploymentId } : {}) }, signal);
        const disabled = await host.prepareDeployment(stageContext(native, stage), resourceId, target, management, signal);
        const placed = await host.submit(disabled, signal);
        record(disabled, placed);
        if (placed.status !== 'Deployed')
            return result(placed.status === 'PermissionDenied' ? 'Rejected' : 'Unknown', 'AppChatDeploymentNotConfirmed');
        deploymentId = placed.deploymentId;
        stage = 'access';
        const permissions = await host.prepareDeploymentAccess(stageContext(native, stage), resourceId, target, disabled, access, signal);
        const applied = await host.submit(permissions, signal);
        record(permissions, applied);
        if (applied.status !== 'Applied')
            return result('Unknown', 'AppChatDeploymentAccessNotConfirmed');
        if (status === 'Disabled')
            return result('Deployed');
        stage = 'enable';
        const enable = await host.prepareEnableDeployment(stageContext(native, stage), resourceId, target, disabled, permissions, signal);
        const enabled = await host.submit(enable, signal);
        record(enable, enabled);
        return enabled.status === 'Deployed' ? result('Deployed') : result('Unknown', 'AppChatDeploymentEnableNotConfirmed');
    }
    catch (error) {
        if (receipts.length !== 0)
            return result('Unknown', 'AppChatDeploymentPartiallyCompleted');
        signal?.throwIfAborted();
        if (error instanceof ProtocolError) {
            if (error.code === 'BusinessComponentAlreadyClaimed' || error.code === 'BusinessComponentClaimMismatch')
                throw error;
            const failed = ['BusinessComponentHostReadFailed', 'BusinessComponentToolUnavailable', 'BusinessComponentRegisteredContractMismatch', 'BusinessComponentConnectionMismatch'].includes(error.code);
            return result(failed ? 'Failed' : 'Rejected', error.code);
        }
        throw error;
    }
}
export async function readBackAppChatCopilotDeploymentAccess(host, context, accessRequestHash, signal) {
    const native = nativeContext(context);
    const call = await host.restoreClaimedAction(native.run, stageContext(native, 'access').actionKey, accessRequestHash);
    requireValue(call?.action.operation === 'ConfigureDeploymentAccess' && call.attempt === native.attempt, 'AppChatDeploymentAccessClaimMissing', 'requestHash');
    return host.reconcileDeploymentAccess(stageContext(native, 'manual-access-readback'), call, signal);
}
