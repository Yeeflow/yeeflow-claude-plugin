import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { lowerNativeUriInvariant } from '../../native-uri-casing.js';
export const nativeWorkflowExpressionIntentJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowExpressionIntent', constructorParameters: true, members: [
        { name: 'Usage', type: { kind: 'string' } }, { name: 'InsertionContext', type: { kind: 'json-element', nullable: true } },
        { name: 'References', type: { kind: 'array', element: { kind: 'json-element' } } },
        { name: 'ExpressionMode', type: { kind: 'string' }, constructorParameter: false },
    ] };
/** Entire original NormalizeExpressionMode, through the sole Invariant casing implementation. */
export function normalizeNativeWorkflowExpressionMode(source, casing) {
    const mode = source === null ? '' : lowerNativeUriInvariant(trimBuilderWhitespace(source), casing);
    if (mode === '' || mode === 'flow')
        return 'flow';
    if (mode === 'email')
        return 'email';
    throw new NativeChildRuntimeError('ArgumentException', "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')", null, 'source');
}
/** Complete original AuthoritativeExpressionMode getter business. */
export function getNativeAuthoritativeExpressionMode(intent, casing) {
    if (intent.valueKind !== 'Object')
        return null;
    const mode = intent.tryGetProperty('expressionMode');
    return mode?.valueKind === 'String' ? normalizeNativeWorkflowExpressionMode(mode.getString(), casing) : null;
}
/** Complete original GetExpressionMode default, distinct from the nullable authoritative getter. */
export function getNativeWorkflowExpressionMode(intent, casing) {
    return getNativeAuthoritativeExpressionMode(intent, casing) ?? 'flow';
}
/** Full original legacy/string WorkflowExpressionIntent.Parse, including clone and field evaluation order. */
export function parseNativeWorkflowExpressionIntent(source, casing) {
    if (source.valueKind === 'String') {
        const usage = source.getString();
        if (isBuilderWhitespace(usage ?? ''))
            throw new NativeChildRuntimeError('ArgumentException', "Expression intent must be a non-empty string. (Parameter 'source')", null, 'source');
        return { Usage: usage, InsertionContext: null, References: [], ExpressionMode: null };
    }
    if (source.valueKind !== 'Object')
        throw new NativeChildRuntimeError('ArgumentException', "Expression intent must be a string or legacy object. (Parameter 'source')", null, 'source');
    const readString = (name) => { const value = source.tryGetProperty(name); return value?.valueKind === 'String' ? value.getString() : null; };
    const usage = readString('usage'), requirement = readString('requirement'), mode = getNativeAuthoritativeExpressionMode(source, casing);
    const insertion = source.tryGetProperty('insertionContext'), initial = insertion?.valueKind === 'Object' ? insertion.clone() : null;
    const reference = source.tryGetProperty('references'), references = [];
    if (reference?.valueKind === 'Array')
        for (const value of reference.enumerateArray())
            references.push(value.clone());
    return { Usage: usage ?? requirement, InsertionContext: initial, References: references, ExpressionMode: mode };
}
