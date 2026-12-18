import { NativeJsonSerializerError, nativeListObject as n, nativeListEnumerable, getRequiredNativeListAgentFrame } from '../core/index.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { emptyNativeContextScope, appendNativeContextFrames } from './native-context-scope.js';
import { nativeChildValidationError } from './native-child-errors.js';
import { nativeDesignerExceptionMatches } from './native-designer-primitives.js';
export const nativeDesignerDefaultMaxInputBytes = 512 * 1024;
const jsonError = (message) => { throw new NativeJsonSerializerError('JsonException', message, null, null, null); };
/** Full original shared DesignerChatScope class. T's actual Context-options deserialize is the only typed primitive binding. */
export class NativeDesignerChatScopeSupport {
    static RequireList(frames, listId) {
        let count = 0;
        for (const frame of nativeListEnumerable(frames))
            if (n(frame).Kind === 'datalist')
                count++;
        if (count !== 1)
            nativeChildValidationError('INVALID_ARGUMENT: Form Designer requires exactly one datalist frame.');
        const list = getRequiredNativeListAgentFrame(appendNativeContextFrames(emptyNativeContextScope, frames));
        if (list.ListInfo === null || list.ListInfo.ListId !== listId)
            nativeChildValidationError('IDENTITY_MISMATCH: The datalist frame must match Scope.listID.');
    }
    static Read(context, type, primitives, maxInputBytes = nativeDesignerDefaultMaxInputBytes) {
        primitives.ThrowIfNegativeOrZero(maxInputBytes, 'maxInputBytes');
        const source = n(context).get('Scope');
        if (source === undefined || source.valueKind !== 'Object')
            return nativeChildValidationError('INVALID_ARGUMENT: Designer Context.Scope is required.');
        let size = new TextEncoder().encode(source.getRawText()).length;
        const selected = context.get('Selected');
        if (selected !== undefined) {
            if (selected.valueKind !== 'Array')
                nativeChildValidationError('INVALID_ARGUMENT: Designer Selected must be an array.');
            size += new TextEncoder().encode(selected.getRawText()).length;
        }
        if (size > maxInputBytes)
            nativeChildValidationError('LIMIT_EXCEEDED: Designer Scope and Selected exceed the input limit.');
        try {
            const scope = type.deserialize(source.getRawText()) ?? jsonError('Designer Scope cannot be null.');
            if (scope.Frames === null || scope.Frames.some(frame => frame === null || frame.Kind === null || isBuilderWhitespace(frame.Kind)))
                jsonError('Designer Scope requires valid frames.');
            if (scope.Frames.some(frame => frame.Kind === 'workflow'))
                jsonError('A non-Workflow Designer cannot supply a Workflow frame.');
            scope.Validate();
            return scope;
        }
        catch (exception) {
            if (!nativeDesignerExceptionMatches(exception, 'JsonException', primitives) && !nativeDesignerExceptionMatches(exception, 'AIExecutionStateException', primitives)
                && !nativeDesignerExceptionMatches(exception, 'InvalidOperationException', primitives))
                throw exception;
            return nativeChildValidationError(`INVALID_ARGUMENT: Invalid Designer Scope: ${exception.message}`);
        }
    }
    static RequireIdentity(value, property) {
        if (value === null || isBuilderWhitespace(value) || value !== trimBuilderWhitespace(value))
            nativeChildValidationError(`INVALID_ARGUMENT: Scope.${property ?? ''} must be a nonempty identity without surrounding whitespace.`);
    }
}
