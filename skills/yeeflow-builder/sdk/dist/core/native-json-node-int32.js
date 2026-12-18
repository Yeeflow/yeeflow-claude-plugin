import { ProtocolError } from '../contracts/values.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonElement } from './native-json-element.js';
import { nativeNodeObject, writeNativeJsonNode } from './native-json-node.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError } from './native-json-serializer.js';
import { tryParseNativeCurrentCultureInt32 } from './native-current-culture-int32.js';
const authored = new WeakMap();
/** Code-side value/type binding, never a TryGet result or a serialized output.
 * Its producer owns Source type accuracy and immutable serializer metadata.
 * Reference values retain their original mutation/lifetime, like JsonValue<T>. */
export class NativeAuthoredJsonValue {
    constructor(binding) {
        authored.set(this, Object.freeze({ ...binding, serializationType: Object.freeze({ ...binding.serializationType }) }));
        Object.freeze(this);
    }
}
function parsedInt32(value) {
    if (value.valueKind !== 'Number')
        return undefined;
    try {
        return deserializeNativeJson(value.getRawText(), { kind: 'int32' });
    }
    catch (error) {
        if (error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
            return undefined;
        throw error;
    }
}
function property(value, name, options) {
    const object = value instanceof NativeJsonElement ? nativeNodeObject(value) : value;
    if (!options.propertyNameCaseInsensitive)
        return object.get(name);
    const keys = new Set(), query = ordinalIgnoreCaseKey(name);
    let result;
    for (const [key, item] of object) {
        const identity = ordinalIgnoreCaseKey(key);
        if (keys.has(identity))
            throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${key} (Parameter 'key')`);
        keys.add(identity);
        if (identity === query)
            result = item;
    }
    return result;
}
const authoredPrimitiveTypes = new Set(['System.Byte', 'System.SByte', 'System.Int16', 'System.UInt16', 'System.Int32', 'System.UInt32',
    'System.Int64', 'System.UInt64', 'System.Int128', 'System.UInt128', 'System.Double', 'System.String', 'System.Char', 'System.Boolean']);
function authoredText(binding) {
    // Other CLR types have no complete representation in the current shared
    // serializer. Keep their real Source cases; never substitute a prewritten JSON.
    if (binding.serializationType.kind === 'enum')
        throw new ProtocolError('DependencyIncomplete', `NativeJsonValueSerializer.Enum.${binding.serializationType.name}`);
    if (!authoredPrimitiveTypes.has(binding.underlyingClrType))
        throw new ProtocolError('DependencyIncomplete', `NativeJsonValueSerializer.${binding.underlyingClrType}`);
    return serializeNativeJson(binding.value, binding.serializationType);
}
/** AkAgentInitializeTool.Handler.TryGetInt: native Int32 first, then the same
 * Foundation writer, literal Trim('"') and the original CurrentCulture parser. */
export function tryGetNativeJsonNodeInt32(value, name, culture, options = {}) {
    if (value === null) {
        const error = new Error('Object reference not set to an instance of an object.');
        Object.assign(error, { exceptionType: 'NullReferenceException' });
        throw error;
    }
    if (name === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'propertyName')");
    const node = property(value, name, options);
    if (node === undefined || node === null || node instanceof NativeJsonElement && node.valueKind === 'Null')
        return null;
    let text;
    if (node instanceof NativeAuthoredJsonValue) {
        const binding = authored.get(node);
        if (binding.value === null)
            return null;
        if (binding.underlyingClrType === 'System.Int32')
            return binding.value;
        if (binding.underlyingClrType === 'System.Text.Json.JsonElement' && binding.value instanceof NativeJsonElement) {
            if (binding.value.valueKind === 'Null')
                return null;
            const direct = parsedInt32(binding.value);
            if (direct !== undefined)
                return direct;
            text = writeNativeJsonNode(binding.value);
        }
        else
            text = authoredText(binding);
    }
    else {
        if (node instanceof NativeJsonElement) {
            const direct = parsedInt32(node);
            if (direct !== undefined)
                return direct;
        }
        text = writeNativeJsonNode(node);
    }
    let start = 0, end = text.length;
    while (text.charCodeAt(start) === 34)
        start++;
    while (end > start && text.charCodeAt(end - 1) === 34)
        end--;
    if (!culture)
        throw new ProtocolError('DependencyIncomplete', 'SourceHost.CurrentCulture.NumberFormatInfo');
    return tryParseNativeCurrentCultureInt32(text.slice(start, end), culture);
}
