import { prepareCompleteNativeAkAgentCallApiSettings, initializeCompleteNativeAkAgentCallApiBindings } from '../core/index.js';
export function initializeCompleteNativeAkAgentCallApiSettings(input, context) {
    const prepared = prepareCompleteNativeAkAgentCallApiSettings(input);
    context.signal?.throwIfAborted();
    return initializeCompleteNativeAkAgentCallApiBindings(prepared, context.connections, context.baseline, context.refreshConnection);
}
