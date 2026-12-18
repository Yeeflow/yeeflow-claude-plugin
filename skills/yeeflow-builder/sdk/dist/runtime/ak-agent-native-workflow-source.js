import { prepareCompleteNativeAkAgentWorkflowSource, completeNativeAkAgentWorkflowSourceBindings, AkAgentInitializationError } from '../core/index.js';
import { isAkAgentSourceException, isExpectedAkAgentSourceServiceFailure } from './ak-agent-workflow-source.js';
export async function initializeCompleteNativeAkAgentWorkflowSource(input, context) {
    const prepared = prepareCompleteNativeAkAgentWorkflowSource(input), { service, signal, onUnexpectedFailure: log } = context;
    if (service === null)
        throw new AkAgentInitializationError('agent_definition_invalid', 'The host must provide selected Workflow variables before validating Start Workflow bindings.');
    let workflow;
    try {
        workflow = await service.getWorkflowMetadata(prepared.key, signal);
    }
    catch (error) {
        const cancelled = isAkAgentSourceException(error, 'OperationCanceledException')
            || error instanceof DOMException && error.name === 'AbortError';
        if (cancelled && signal?.aborted)
            throw error;
        if (isAkAgentSourceException(error, 'NotSupportedException'))
            throw new AkAgentInitializationError('agent_definition_invalid', 'The host does not expose selected Workflow variables required to validate Start Workflow bindings.');
        if (!isExpectedAkAgentSourceServiceFailure(error))
            log(error, 'ReadSelectedWorkflowVariables', prepared.key);
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Workflow variables could not be loaded.');
    }
    return completeNativeAkAgentWorkflowSourceBindings(prepared, workflow);
}
