import { isBuilderWhitespace } from '../contracts/text.js';
import { AkAgentInitializationError, readCompleteWorkflowBasicVariables, requiredCompleteAkAgentSourceId, validateCompleteAkAgentSourceIdentity, validateCompleteAkAgentSourceVariables } from '../core/index.js';
/** The actual Source bridge can preserve a native service failure's exception type. */
export class AkAgentSourceServiceError extends Error {
    exceptionType;
    constructor(exceptionType, message, options) {
        super(message, options);
        this.exceptionType = exceptionType;
    }
}
/** Exact built-in CLR inheritance, independently checked against the original runtime; no name-prefix matching. */
const sourceExceptionFamilies = {
    NotSupportedException: ['NotSupportedException', 'PlatformNotSupportedException'],
    OperationCanceledException: ['OperationCanceledException', 'TaskCanceledException'],
    OutOfMemoryException: ['OutOfMemoryException', 'InsufficientMemoryException'],
    ArgumentException: ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'DuplicateWaitObjectException', 'CultureNotFoundException',
        'DecoderFallbackException', 'EncoderFallbackException', 'InvalidEnumArgumentException', 'InvalidAsynchronousStateException'],
};
export function isAkAgentSourceException(error, family) {
    return error instanceof AkAgentSourceServiceError && sourceExceptionFamilies[family].includes(error.exceptionType);
}
/** Trusted host capability, permission and parameter refusals are ordinary failures, not system errors. */
export function isExpectedAkAgentSourceServiceFailure(error) {
    return isAkAgentSourceException(error, 'NotSupportedException') || isAkAgentSourceException(error, 'ArgumentException')
        || error instanceof AkAgentSourceServiceError && ['UnauthorizedAccessException', 'SecurityException', 'AIBuilderValidationException'].includes(error.exceptionType);
}
/** Legacy Provider compatibility entry, retaining its identity/abort guards.
 * Full Source behavior and complete host metadata use initializeCompleteNativeAkAgentWorkflowSource.
 */
export async function initializeCompleteAkAgentWorkflowSource(input, context) {
    const settings = structuredClone(input), data = settings.get('Data');
    if (!(data instanceof Map))
        throw new AkAgentInitializationError('agent_definition_invalid', 'Start Workflow requires Settings.Data from the selected Workflow.');
    const key = requiredCompleteAkAgentSourceId(data, 'Start Workflow');
    const inputs = Array.isArray(settings.get('Inputs')) ? settings.get('Inputs') : [];
    const outputs = Array.isArray(settings.get('Outputs')) ? settings.get('Outputs') : [];
    const service = context.service, read = service?.getWorkflowMetadata, log = context.onUnexpectedFailure, signal = context.signal;
    if (!service)
        throw new AkAgentInitializationError('agent_definition_invalid', 'The host must provide selected Workflow variables before validating Start Workflow bindings.');
    const unchanged = () => {
        signal?.throwIfAborted();
        if (context.service !== service || service.getWorkflowMetadata !== read || context.onUnexpectedFailure !== log)
            throw new Error('Workflow source service changed during invocation.');
    };
    unchanged();
    let workflow;
    try {
        workflow = await read.call(service, key, signal);
    }
    catch (error) {
        signal?.throwIfAborted();
        if (isAkAgentSourceException(error, 'NotSupportedException'))
            throw new AkAgentInitializationError('agent_definition_invalid', 'The host does not expose selected Workflow variables required to validate Start Workflow bindings.');
        if (!isExpectedAkAgentSourceServiceFailure(error))
            log(error, 'ReadSelectedWorkflowVariables', key);
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Workflow variables could not be loaded.');
    }
    unchanged();
    workflow = structuredClone(workflow);
    if (!workflow || workflow.key !== key)
        throw new AkAgentInitializationError('agent_definition_invalid', `Selected Workflow '${key}' was not found or is not accessible.`);
    if (workflow.workflowType !== 2)
        throw new AkAgentInitializationError('agent_definition_invalid', 'Start Workflow only supports Approval Workflow type 2.');
    if (workflow.appId <= 0 || workflow.listSetId == null || isBuilderWhitespace(workflow.listSetId))
        throw new AkAgentInitializationError('agent_definition_invalid', 'Selected Workflow metadata does not contain a valid AppID and ListSetID.');
    validateCompleteAkAgentSourceIdentity(data, { appId: workflow.appId, listSetId: workflow.listSetId }, 'Start Workflow');
    data.set('AppID', { number: String(workflow.appId) });
    data.set('ListSetID', workflow.listSetId);
    const variables = readCompleteWorkflowBasicVariables(workflow.variables);
    const preparedInputs = validateCompleteAkAgentSourceVariables(inputs, variables, 'Start Workflow Inputs');
    const preparedOutputs = validateCompleteAkAgentSourceVariables(outputs, variables, 'Start Workflow Outputs');
    // Original local fallback arrays are validated without inserting missing Inputs/Outputs into settings.
    if (Array.isArray(settings.get('Inputs')))
        settings.set('Inputs', preparedInputs);
    if (Array.isArray(settings.get('Outputs')))
        settings.set('Outputs', preparedOutputs);
    return settings;
}
