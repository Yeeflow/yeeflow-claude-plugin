import { NativeJsonElement } from '../../native-json-element.js';
import { nativeJsonNodeDeepEquals } from '../../native-json-node.js';
import { deserializeNativeJson, serializeNativeJson, resolveNativeJsonSerializerPolicy, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../../../contracts/provider-json.js';
export class NativeAkAgentValidationValueError extends Error {
    exceptionType;
    constructor(exceptionType, message) {
        super(message);
        this.exceptionType = exceptionType;
    }
}
/** JsonElement.ToString, distinct from the JsonNode indented writer. */
export function nativeAkAgentElementText(value) {
    if (value === undefined || ['Null', 'Undefined'].includes(value.valueKind))
        return '';
    if (value.valueKind === 'String')
        return value.getString();
    if (value.valueKind === 'True')
        return 'True';
    if (value.valueKind === 'False')
        return 'False';
    return value.getRawText();
}
/** Original Same<JsonElement/JsonElement?> uses the context serializer and JsonNode.DeepEquals. */
export function sameCompleteNativeAkAgentElements(before, after) {
    if (before instanceof NativeJsonElement && after instanceof NativeJsonElement && (before.valueKind === 'Undefined' || after.valueKind === 'Undefined'))
        return before.valueKind === after.valueKind;
    const node = (value) => new NativeJsonElement(serializeNativeJson(value, { kind: 'json-element', nullable: true }, 'context'), { maxDepth: resolveNativeJsonSerializerPolicy('context').maxDepth });
    return nativeJsonNodeDeepEquals(node(before), node(after));
}
export function sameCompleteNativeAkAgentProperty(before, after, key) {
    const a = before.valueKind === 'Object' ? before.tryGetProperty(key) : undefined;
    const b = after.valueKind === 'Object' ? after.tryGetProperty(key) : undefined;
    return (a !== undefined) === (b !== undefined) && (a === undefined || sameCompleteNativeAkAgentElements(a, b));
}
export function nativeAkAgentElementInt32(value) {
    if (value.valueKind === 'Undefined')
        value.getRawText();
    if (value.valueKind !== 'Number')
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Number', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
    try {
        return deserializeNativeJson(value.getRawText(), { kind: 'int32' });
    }
    catch (error) {
        if (error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
            throw new NativeAkAgentValidationValueError('FormatException', 'One of the identified items was in an invalid format.');
        throw error;
    }
}
export function nativeAkAgentNullReference() {
    throw new NativeAkAgentValidationValueError('NullReferenceException', 'Object reference not set to an instance of an object.');
}
/** Artifact passes the original JsonElement directly, without the document initializer's default serializer boundary. */
export function isCompleteNativeAkAgentDocumentNameElement(value) {
    if (value.valueKind !== 'Object')
        return false;
    const type = value.tryGetProperty('type');
    if (type?.valueKind !== 'Number')
        return false;
    let mode;
    try {
        mode = nativeAkAgentElementInt32(type);
    }
    catch (error) {
        if (error instanceof NativeAkAgentValidationValueError && error.exceptionType === 'FormatException')
            return false;
        throw error;
    }
    const content = value.tryGetProperty('value');
    if (!content)
        return false;
    return mode === 1 && content.valueKind === 'Object' || mode === 2 && content.valueKind === 'Array' && content.getArrayLength() > 0
        && [...content.enumerateArray()].every(token => token.valueKind === 'Object');
}
