import { prepareCompleteNativeAkAgentSelectedSource, readCompleteNativeRequestedAgentScope, completeNativeAkAgentSelectedSourceBindings, AkAgentInitializationError } from '../core/index.js';
import { isAkAgentSourceException, isExpectedAkAgentSourceServiceFailure } from './ak-agent-workflow-source.js';
/** Actual Source lookup is by selected ID, independently of the creating application's scope.
 * Cancellation filters only the original OperationCanceledException; successful reads are not preempted after await.
 */
export async function initializeCompleteNativeAkAgentSelectedSource(input, context) {
    const prepared = prepareCompleteNativeAkAgentSelectedSource(input), { service, signal, runContext, culture, onUnexpectedFailure: log } = context;
    if (service === null)
        throw new AkAgentInitializationError('agent_definition_invalid', 'The host must provide selected Agent variables before creating a Run Agent component.');
    const requested = readCompleteNativeRequestedAgentScope(prepared.data, culture);
    let source;
    try {
        source = await service.getAgent(prepared.id, signal);
    }
    catch (error) {
        const cancelled = isAkAgentSourceException(error, 'OperationCanceledException')
            || error instanceof DOMException && error.name === 'AbortError';
        if (cancelled && signal?.aborted)
            throw error;
        if (isAkAgentSourceException(error, 'NotSupportedException'))
            throw new AkAgentInitializationError('agent_definition_invalid', 'The host does not expose selected Agent variables required to create a Run Agent component.');
        if (!isExpectedAkAgentSourceServiceFailure(error))
            log(error, 'ReadSelectedAgentVariables', prepared.id);
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Agent variables could not be loaded.');
    }
    return completeNativeAkAgentSelectedSourceBindings(prepared, source, requested, runContext);
}
