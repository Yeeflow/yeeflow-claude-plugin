import { WorkflowGraphValidationError } from '../contracts/workflow-validation-error.js';
import { ProtocolError } from '../contracts/values.js';
export function workflowFormDiagnostic(command, error) {
    if (command === 'plan prepare' && error instanceof ProtocolError) {
        if (error.code === 'UnknownField' && /^definition\.[a-zA-Z]\w{0,48}$/.test(error.path))
            return { field: error.path, reason: 'Unsupported workflow definition field.' };
        if (error.code === 'workflow_variable_invalid') {
            const issue = /^(\/(?:basic|listref|filter|tempVars)(?:\/(?:\d+|value|type|id|name|fields))*) \[[^\]]*\] (\w+):/.exec(error.path);
            return { field: 'variables' + (issue?.[1] ?? ''), reason: 'Variable schema validation failed' + (issue ? ' (' + issue[2] + ')' : '') + '.' };
        }
        if (error instanceof WorkflowGraphValidationError) {
            const first = error.details[0];
            return { field: first && /^\/childshapes(?:\/[\w-]+)*$/.test(first.path) ? first.path : '/childshapes',
                reason: first?.hint.includes('taskOutcome') ? 'Invalid task outcome expression or route.' : error.summary };
        }
    }
    if (command === 'workflow initialize-definition' && error instanceof ProtocolError
        && error.code === 'workflow_initialization_invalid'
        && ['workflow.key', 'workflow.name', 'workflow.description', 'workflow.workflowType'].includes(error.path))
        return { reason: `Invalid ${error.path}` };
    if (command !== 'workflow prepare' || !(error instanceof ProtocolError)
        || !['workflow_form_build_failed', 'WorkflowFormConstructionFailed'].includes(error.code))
        return undefined;
    if (error.path === "Control type 'datepicker' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema.")
        return { reason: error.path };
    return undefined;
}
