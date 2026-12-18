import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { findNativeDelegatedPlanIntent, nativeDelegatedTaskInstructions } from '../../native-delegated-intent.js';
export function hasNativeNonEmptyControlType(intent) {
    if (intent.valueKind !== 'Object')
        return false;
    const controlType = intent.tryGetProperty('controlType');
    return controlType?.valueKind === 'String' && !isBuilderWhitespace(controlType.getString());
}
export function tryParseNativeStructuredControlIntent(taskInput) {
    if (taskInput === null || isBuilderWhitespace(taskInput))
        return undefined;
    try {
        const root = new NativeJsonElement(taskInput);
        return hasNativeNonEmptyControlType(root) ? root.clone() : undefined;
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return undefined;
    }
}
/** Original WorkflowAgentContext.ResolveDelegatedIntent, preserving structured control discriminators. */
export function resolveNativeWorkflowDelegatedIntent(creation) {
    if (creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey)) {
        const intent = findNativeDelegatedPlanIntent(creation.PlanDetails, creation.TaskKey);
        if (intent !== undefined) {
            if (hasNativeNonEmptyControlType(intent))
                return intent;
            return tryParseNativeStructuredControlIntent(creation.Task.TaskInput) ?? intent;
        }
    }
    return tryParseNativeStructuredControlIntent(creation.Task.TaskInput) ?? nativeDelegatedTaskInstructions(creation);
}
export function parseNativeWorkflowDelegatedIntent(intent) {
    if (intent.valueKind !== 'Object')
        return intent;
    const instructions = intent.tryGetProperty('Instructions');
    if (instructions?.valueKind !== 'String')
        return intent;
    try {
        const root = new NativeJsonElement(instructions.getString());
        return root.valueKind === 'Object' ? root.clone() : intent;
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return intent;
    }
}
export function resolveNativeWorkflowObjectKey(intent, ...names) {
    const source = parseNativeWorkflowDelegatedIntent(intent);
    for (const name of names) {
        const property = source.valueKind === 'Object' ? source.tryGetProperty(name) : undefined;
        const value = property?.valueKind === 'String' ? property.getString() : null;
        const trimmed = value === null ? null : trimBuilderWhitespace(value);
        if (trimmed !== null && !isBuilderWhitespace(trimmed))
            return trimmed;
    }
    return null;
}
