import { NativeToolExecutionResult } from './native-tool-execution-result.js';
export function findNativeWorkflowNodeInvalidUnicode(value, primitives) {
    if (value !== null)
        for (let index = 0; index < value.length; index++) {
            const current = value.charCodeAt(index);
            if (current === 0xfffd)
                return { index, codePoint: 'U+FFFD' };
            if (primitives.IsHighSurrogate(current)) {
                if (index + 1 < value.length && primitives.IsLowSurrogate(value.charCodeAt(index + 1))) {
                    index++;
                    continue;
                }
                return { index, codePoint: 'U+' + primitives.FormatInt32Hex4(current) };
            }
            if (primitives.IsLowSurrogate(current))
                return { index, codePoint: 'U+' + primitives.FormatInt32Hex4(current) };
        }
    return null;
}
/** Complete original Validate/Reject, preserving task-before-title first failure. */
export function validateNativeWorkflowNodeDelegationText(task, title, primitives) {
    for (const [parameter, value] of [['task', task], ['title', title]]) {
        const invalid = findNativeWorkflowNodeInvalidUnicode(value, primitives);
        if (invalid !== null)
            return NativeToolExecutionResult.Reject('invalid_unicode_in_workflow_node_delegation', `Delegation parameter '${parameter}' contains invalid Unicode text. Rebuild it from the authoritative workflow requirements and retry; do not copy the rejected text.`, { parameter, index: invalid.index, codePoint: invalid.codePoint });
    }
    return null;
}
