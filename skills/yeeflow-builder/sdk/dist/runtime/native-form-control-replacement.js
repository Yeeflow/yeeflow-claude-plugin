// Remaining complete FormControlReplacementSupport.ValidateAsync / WorkflowVariables.
import { NativeJsonDomObject, nativeJsonDomTypes, requiredNativeFormControlVariableType, validateNativeFormControlWorkflowBinding, collectNativeFormControlIds, findNativeFormReferences } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeWorkflowFormAgentContext } from './native-form-context.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
export function getNativeFormControlWorkflowVariables(bindings) {
    const current = bindings.AgentContext.Current;
    return current instanceof NativeWorkflowFormAgentContext ? bindings.ContextOperations.GetRequiredWorkflowFrame(current.Requirements.ContextScope).Variables : null;
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function validateBinding(variables, owner, property, requiredType) {
    const issue = validateNativeFormControlWorkflowBinding(variables, owner, property, requiredType);
    return issue === null ? null : NativeToolExecutionResult.Reject(issue.Code, issue.Message);
}
/** Full replacement validation business; the original actual validator is instantiated, not delegated to a successful port. */
export async function validateNativeFormControlReplacementAsync(bindings, form, existing, replacement, cancellationToken, workflowVariables = null) {
    workflowVariables ??= getNativeFormControlWorkflowVariables(bindings);
    const type = (replacement.get('type') ?? nullReference()).getValue(nativeJsonDomTypes.string);
    let bindingError = validateBinding(workflowVariables, replacement, 'binding', requiredNativeFormControlVariableType(type));
    if (bindingError !== null)
        return bindingError;
    if (type === 'daterange') {
        bindingError = validateBinding(workflowVariables, (replacement.get('attrs') ?? nullReference()).asObject(), 'binding-date-range', 'date');
        if (bindingError !== null)
            return bindingError;
        if ((replacement.get('binding')?.toString() ?? null) === (replacement.get('attrs')?.get('binding-date-range')?.toString() ?? null))
            return NativeToolExecutionResult.Reject('control_binding_invalid', 'Date range requires two distinct date variables.');
    }
    const remainingIds = collectNativeFormControlIds(replacement);
    for (const removedId of collectNativeFormControlIds(existing)) {
        if (remainingIds.has(removedId))
            continue;
        const references = findNativeFormReferences(form, existing, removedId);
        if (references.length > 0)
            return NativeToolExecutionResult.Reject('control_has_references', `Replacement removes referenced control '${removedId ?? ''}'.`, { references });
    }
    const validation = await new NativeWorkflowFormDefinitionValidator(bindings.ResourceCatalog, bindings.Validation)
        .ValidateControlSubtreeAsync(bindings.SerializeDefaultNodeToElement(replacement), cancellationToken);
    return validation.IsValid ? null : NativeToolExecutionResult.Reject('control_validation_failed', 'Replacement control failed validation.', { Issues: validation.Issues });
}
