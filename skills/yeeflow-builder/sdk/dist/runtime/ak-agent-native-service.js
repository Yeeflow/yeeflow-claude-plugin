import { cloneCompleteNativeAkAgentServiceSettings, requiredCompleteNativeAkAgentServiceId, readNativeCustomServiceDraftConfig, initializeCompleteNativeAkAgentServiceBindings, validateCompleteNativeAkAgentServiceBindings, AkAgentInitializationError } from '../core/index.js';
/** Complete InitializeServiceAsync/ValidateServiceAsync source reads and cancellation order.
 * Unexpected exceptions propagate to the caller's unified task logging boundary.
 */
async function serviceSettings(input, context, validate) {
    const settings = cloneCompleteNativeAkAgentServiceSettings(input), service = context.service;
    if (service === null)
        return settings;
    const id = requiredCompleteNativeAkAgentServiceId(settings), selected = await service.getCustomService(id, context.signal);
    if (selected === null)
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Custom Service is unavailable in the current application.');
    if (selected.ID.toString() !== id)
        throw new AkAgentInitializationError('agent_definition_invalid', 'Custom Service identity does not match the selected source.');
    const config = readNativeCustomServiceDraftConfig(selected.DraftConfig.getRawText());
    if (config === null)
        throw new AkAgentInitializationError('agent_definition_invalid', 'Custom Service variable configuration is unavailable.');
    const steps = validate ? validateCompleteNativeAkAgentServiceBindings(settings, config, context.connections, context.baseline, context.refreshConnections)
        : initializeCompleteNativeAkAgentServiceBindings(settings, config, context.connections);
    for (;;) {
        const step = steps.next();
        if (step.done)
            return step.value;
        context.signal?.throwIfAborted();
    }
}
export function initializeCompleteNativeAkAgentServiceSource(input, context) {
    return serviceSettings(input, context, false);
}
export function validateCompleteNativeAkAgentServiceSource(input, context) {
    return serviceSettings(input, context, true);
}
