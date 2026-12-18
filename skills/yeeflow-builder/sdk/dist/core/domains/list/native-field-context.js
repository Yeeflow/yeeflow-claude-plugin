import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormulaListFieldContextFrameJsonType, readNativeListFieldTargetField } from '../workflow/formula-native-context.js';
import { nativeDataListFieldDefinitionJsonType, normalizeNativeDataListFieldDefinition } from './native-field-definition.js';
import { nativeDataListInfoDefinitionJsonType, normalizeNativeDataListInfoDefinition } from './native-info-definition.js';
export const nativeListFieldContextFrameJsonType = nativeFormulaListFieldContextFrameJsonType(nativeDataListFieldDefinitionJsonType);
const fieldCodec = {
    jsonType: nativeDataListFieldDefinitionJsonType,
    normalize: (value) => normalizeNativeDataListFieldDefinition(value),
};
/** Source TryGetTargetField delegates to the existing complete algorithm with its actual full field codec. */
export function tryGetNativeListFieldTargetField(frame) {
    return readNativeListFieldTargetField(frame?.Data ?? null, fieldCodec);
}
export function readNativeListFieldContextFrame(text) {
    const value = deserializeNativeJson(text, nativeListFieldContextFrameJsonType, 'context');
    if (value !== null)
        normalizeNativeDataListFieldDefinition(value.TargetField);
    return value;
}
export function writeNativeListFieldContextFrame(value) {
    return serializeNativeJson(value, nativeListFieldContextFrameJsonType, 'context');
}
/** Typed value passed directly to AIContextFrame.Create by the actual ListInitialize Source producer. */
export function nativeListFieldContextFrameValue(value) {
    return { value, type: nativeListFieldContextFrameJsonType };
}
export const nativeDataListFieldBatchContextFrameJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIDataListFieldBatchContextFrame', members: [
        { name: 'ListInfo', jsonName: 'listInfo', type: nativeDataListInfoDefinitionJsonType, required: true },
        { name: 'Fields', jsonName: 'fields', type: { kind: 'array', element: nativeDataListFieldDefinitionJsonType }, defaultValue: [] },
    ],
};
export function readNativeDataListFieldBatchContextFrame(text) {
    const value = deserializeNativeJson(text, nativeDataListFieldBatchContextFrameJsonType, 'context');
    if (value !== null) {
        normalizeNativeDataListInfoDefinition(value.ListInfo);
        if (value.Fields !== null)
            for (const field of value.Fields)
                normalizeNativeDataListFieldDefinition(field);
    }
    return value;
}
export function writeNativeDataListFieldBatchContextFrame(value) {
    return serializeNativeJson(value, nativeDataListFieldBatchContextFrameJsonType, 'context');
}
export function nativeDataListFieldBatchContextFrameValue(value) {
    return { value, type: nativeDataListFieldBatchContextFrameJsonType };
}
/** Original GetRequired selects the last datalist frame and deserializes the complete batch record. */
export function getRequiredNativeDataListFieldBatchContextFrame(scope) {
    if (scope === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'scope')", null, 'scope');
    const frames = scope.Frames;
    if (frames === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    let selected = null;
    for (let index = frames.length - 1; index >= 0; index--) {
        const frame = frames[index];
        if (frame === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (frame.Kind === 'datalist') {
            selected = frame;
            break;
        }
    }
    const value = selected?.Data === null || selected === null ? null : readNativeDataListFieldBatchContextFrame(selected.Data.getRawText());
    if (value === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'Data List field batch Context Scope must contain a typed datalist Frame.', 'AI_EXECUTION_INVALID_STATE');
    return value;
}
