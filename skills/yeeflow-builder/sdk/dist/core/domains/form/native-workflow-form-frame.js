import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError, nativeJsonAssemblyExceptionSource, nativeJsonRethrowableExceptionSource } from '../../../contracts/provider-json.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
const frameEnum = {
    kind: 'clr-enum', name: 'Akmii.AIBuilder.Engine.Context.AIWorkflowFormContextFrameType', enumName: 'AIWorkflowFormContextFrameType',
    underlying: 'int32', flags: false, fields: [
        { name: 'Request', value: 1n }, { name: 'Approve', value: 2n }, { name: 'PublicForm', value: 3n },
        { name: 'Print', value: 4n }, { name: 'PrintV2', value: 5n },
    ], converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' },
};
const frameType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIWorkflowFormContextFrame', constructorParameters: true, members: [
        { name: 'Id', jsonName: 'id', type: { kind: 'string' } }, { name: 'Title', jsonName: 'title', type: { kind: 'string' } },
        { name: 'Type', jsonName: 'type', type: frameEnum },
    ] };
export function readNativeWorkflowFormContextFrame(text) {
    const value = deserializeNativeJson(text, frameType, 'context');
    return value === null ? null : { Id: value.Id, Title: value.Title,
        Type: Number(value.Type) };
}
export function writeNativeWorkflowFormContextFrame(value) {
    return serializeNativeJson({ Id: value.Id, Title: value.Title, Type: BigInt(value.Type) }, frameType, 'context');
}
/** JsonElement.GetInt32's exception boundary over the shared Int32 token reader, without materializing raw numbers. */
function getInt32(value) {
    const raw = value.getRawText();
    if (value.valueKind !== 'Number')
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Number', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
    try {
        return deserializeNativeJson(raw, { kind: 'int32' });
    }
    catch (error) {
        if (!(error instanceof NativeJsonSerializerError) || error.exceptionType !== 'JsonException')
            throw error;
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.', nativeJsonAssemblyExceptionSource);
    }
}
/** Original TryCreateContextFrame intentionally permits trimmed empty id/title; its null checks remain distinct. */
export function tryCreateNativeWorkflowFormContextFrame(definition) {
    const id = definition.valueKind === 'Object' ? definition.tryGetProperty('id') : undefined;
    if (id === undefined)
        return null;
    const idText = id.getString();
    if (idText === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'Workflow Form Context Frame definition id must be a non-empty string.', 'AI_EXECUTION_INVALID_STATE');
    const title = definition.getProperty('title').getString();
    if (title === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'Workflow Form Context Frame definition title must be a non-empty string.', 'AI_EXECUTION_INVALID_STATE');
    const type = getInt32(definition.getProperty('type'));
    if (!frameEnum.fields.some(field => field.value === BigInt(type)))
        throw new NativeChildRuntimeError('AIExecutionStateException', `Workflow Form Context Frame type '${type}' is not supported.`, 'AI_EXECUTION_INVALID_STATE');
    return { Id: trimBuilderWhitespace(idText), Title: trimBuilderWhitespace(title), Type: type };
}
