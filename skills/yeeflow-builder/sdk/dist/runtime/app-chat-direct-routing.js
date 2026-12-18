import { deepFreeze, exact, int64, ProtocolError, requireValue, sha256 } from '../contracts/values.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { executeApprovedPortalIntent, readBackUnknownPortalWrite } from './service-portal-host.js';
import { same } from './step-record.js';
import { queryAppListReminders, queryNativeAppListReminders } from './app-reminder-routing.js';
import { deployAppChatCopilot, queryAppChatCopilotDeployments, readAppChatResourceDefinition, readBackAppChatCopilotDeploymentAccess } from './app-chat-copilot.js';
import { validateNativePortalGrantMutation } from './portal-section-rules.js';
import { executeApprovedAppPortalGrantMutation, executeApprovedAppPortalGrantReduction } from './service-portal-host.js';
export async function dispatchAppChatDirectRoute(hosts, context, input, signal) {
    switch (input.route) {
        case 'standaloneCopilotDeploy': {
            exact(input, ['route', 'request'], ['existingDeploymentId'], 'route');
            requireValue(hosts.businessComponents, 'TrustedHostUnavailable', input.route);
            const options = Object.hasOwn(input, 'existingDeploymentId') ? { existingDeploymentId: int64(input.existingDeploymentId, 'existingDeploymentId') } : {};
            return deepFreeze({ route: input.route, ...await deployAppChatCopilot(hosts.businessComponents, context, input.request, options, signal) });
        }
        case 'copilotDeploymentAccessReadback': {
            exact(input, ['route', 'requestHash'], [], 'route');
            requireValue(hosts.businessComponents, 'TrustedHostUnavailable', input.route);
            return deepFreeze({ route: input.route, ...await readBackAppChatCopilotDeploymentAccess(hosts.businessComponents, context, sha256(input.requestHash), signal) });
        }
        case 'listReminderWrite':
            throw new ProtocolError('AppChatListReminderWriteUnavailable', input.route);
        case 'directPortalGrant': {
            exact(input, ['route', 'request'], [], 'route');
            requireValue(hosts.portal, 'TrustedHostUnavailable', input.route);
            const request = deepFreeze(structuredClone(input.request));
            const scope = fixedAppEngineScope(context.scope);
            if (request?.operation !== 'ReduceExistingOperationBits')
                validateNativePortalGrantMutation(request);
            signal?.throwIfAborted();
            const approval = await hosts.portal.grantApproval({ ...context, scope }, request, signal);
            const result = request.operation === 'ReduceExistingOperationBits'
                ? await executeApprovedAppPortalGrantReduction(hosts.portal.execution, scope, request, approval, signal)
                : await executeApprovedAppPortalGrantMutation(hosts.portal.execution, scope, request, approval, signal);
            return deepFreeze({ route: input.route, status: result.outcome.status, ...result });
        }
        case 'portalIntent': {
            exact(input, ['route', 'intent'], [], 'route');
            requireValue(hosts.portal?.intentApproval, 'TrustedHostUnavailable', input.route);
            const scope = fixedAppEngineScope(context.scope), intent = deepFreeze(structuredClone(input.intent));
            const applicationId = intent.kind === 'Initialize' ? intent.input.applicationId : intent.applicationId;
            requireValue(applicationId === scope.applicationId, 'PortalIntentApplicationScopeMismatch', 'applicationId');
            signal?.throwIfAborted();
            const approval = await hosts.portal.intentApproval(context, intent, signal);
            const result = await executeApprovedPortalIntent(hosts.portal.execution, { ...approval, identity: scope.identity, intent }, signal);
            return deepFreeze({ route: input.route, status: result.outcome.status, ...result });
        }
        case 'portalIntentReadback': {
            exact(input, ['route', 'scope', 'preparation', 'unknown'], [], 'route');
            requireValue(hosts.portal, 'TrustedHostUnavailable', input.route);
            const appScope = fixedAppEngineScope(context.scope), scope = deepFreeze(structuredClone(input.scope));
            requireValue(same(scope.identity, appScope.identity) && scope.applicationId === appScope.applicationId, 'PortalUnknownReadbackApplicationScopeMismatch', 'scope');
            const result = await readBackUnknownPortalWrite(hosts.portal.execution, scope, input.preparation, input.unknown, signal);
            return deepFreeze({ route: input.route, ...result });
        }
        case 'listReminderQuery': {
            exact(input, ['route', 'query'], [], 'route');
            if (hosts.nativeReminders)
                return deepFreeze({ route: input.route, ...await queryNativeAppListReminders(hosts.nativeReminders, context.scope, input.query, signal) });
            requireValue(hosts.reminders, 'AppReminderHostToolUnavailable', input.route);
            const route = input.route;
            const reminders = await queryAppListReminders(hosts.reminders, context.scope, input.query, signal);
            return deepFreeze({ route, ...reminders });
        }
        case 'resourceDefinition': {
            exact(input, ['route', 'resourceType', 'resourceId'], [], 'route');
            requireValue(hosts.businessComponents, 'TrustedHostUnavailable', input.route);
            return deepFreeze({ route: input.route, ...await readAppChatResourceDefinition(hosts.businessComponents, context, { resourceType: input.resourceType, resourceId: input.resourceId }, signal) });
        }
        case 'copilotDeploymentQuery': {
            requireValue(hosts.businessComponents, 'TrustedHostUnavailable', input.route);
            if ('query' in input) {
                exact(input, ['route', 'query'], [], 'route');
                return deepFreeze({ route: input.route, ...await queryAppChatCopilotDeployments(hosts.businessComponents, context, input.query, signal) });
            }
            const scope = fixedAppEngineScope(context.scope);
            const native = { run: scope.identity, scope: { applicationId: scope.applicationId, listSetId: scope.applicationId, appId: scope.appId },
                actionKey: context.actionKey, attempt: context.attempt };
            exact(input, ['route', 'targetApplicationId'], ['sourceCopilotId'], 'route');
            const route = input.route, targetApplicationId = int64(input.targetApplicationId, 'targetApplicationId');
            requireValue(targetApplicationId === scope.applicationId, 'AppChatDeploymentTargetScopeMismatch', 'targetApplicationId');
            const sourceCopilotId = Object.hasOwn(input, 'sourceCopilotId') ? int64(input.sourceCopilotId, 'sourceCopilotId') : undefined;
            const deployments = await hosts.businessComponents.listDeployments(native, sourceCopilotId, signal);
            return deepFreeze({ route, targetApplicationId, ...deployments });
        }
        default:
            throw new ProtocolError('AppChatDirectRouteUnsupported', 'route');
    }
}
