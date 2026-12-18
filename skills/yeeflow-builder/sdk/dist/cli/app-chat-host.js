import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { assertCliRelease, captureAppPluginPublication, dispatchAppChatDirectRoute, fixedAppEngineScope } from '../runtime/index.js';
export const APP_CHAT_HOST_COMMAND = 'app host-direct';
export const APP_CHAT_HOST_COMMAND_INPUTS = ['identity', 'applicationId', 'stepKey', 'attempt', 'appChatRoute'];
export async function executeAppChatHostCommand(raw, release, services, signal) {
    assertJson(raw);
    const input = deepFreeze(structuredClone(exact(raw, [...APP_CHAT_HOST_COMMAND_INPUTS], [], 'input')));
    requireValue(release, 'AppPublicationRequired', 'release');
    assertCliRelease(release, APP_CHAT_HOST_COMMAND, input);
    const publication = captureAppPluginPublication(release);
    const applicationId = int64(input.applicationId, 'applicationId'), actionKey = text(input.stepKey, 'stepKey'), attempt = input.attempt;
    const requestedScope = fixedAppEngineScope({ identity: input.identity, applicationId, appId: publication.parameters.appId });
    requireValue(typeof attempt === 'number' && Number.isSafeInteger(attempt) && attempt > 0, 'InvalidInput', 'attempt');
    const route = object(input.appChatRoute, 'appChatRoute');
    const host = services.appChat;
    requireValue(host, 'TrustedHostUnavailable', APP_CHAT_HOST_COMMAND);
    signal?.throwIfAborted();
    const scope = fixedAppEngineScope(await host.currentScope(signal));
    assertJson(scope);
    assertJson(requestedScope);
    requireValue(canonicalJson(scope) === canonicalJson(requestedScope), 'AppChatHostScopeMismatch', 'scope');
    signal?.throwIfAborted();
    const result = await dispatchAppChatDirectRoute(host, { scope, actionKey, attempt }, route, signal);
    return { status: 'Ready', ...result };
}
