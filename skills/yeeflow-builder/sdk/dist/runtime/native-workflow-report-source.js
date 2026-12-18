import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeFormReportPlanCompletionCore, nativeWorkflowVariablesJsonType, serializeNativeJson } from '../core/index.js';
/** Validate the final saved Workflow against its approved report source before external writes. */
export function validateNativeWorkflowReportSource(source, workflow) {
    if (workflow.Key !== source.WorkflowKey)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow key does not match the approved Form Report source.');
    const variables = workflow.DefinitionJson?.Variables;
    if (variables == null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The saved Workflow variables are missing.');
    const value = new NativeJsonElement(serializeNativeJson(variables, nativeWorkflowVariablesJsonType, 'context'));
    NativeFormReportPlanCompletionCore.RequireDeclaredWorkflowFields(value, source.Fields ?? []);
}
