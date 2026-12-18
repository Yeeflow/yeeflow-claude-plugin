import { NativeJsonElement } from './native-json-element.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource, serializeNativeJsonString, nativeJsonRawStringsEqual } from '../contracts/provider-json.js';
export function nativeNodeObject(node) {
    if (node instanceof Map)
        return node;
    if (!(node instanceof NativeJsonElement) || node.valueKind !== 'Object')
        return undefined;
    const object = new Map();
    for (const property of node.enumerateObject()) {
        const name = property.name;
        if (object.has(name))
            throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${name} (Parameter 'key')`, undefined, 'key');
        object.set(name, property.value);
    }
    return object;
}
function nodeArray(node) {
    return Array.isArray(node) ? node : node instanceof NativeJsonElement && node.valueKind === 'Array' ? [...node.enumerateArray()] : undefined;
}
function kind(node) {
    return node === null ? 'Null' : node instanceof Map ? 'Object' : Array.isArray(node) ? 'Array' : node.valueKind;
}
export function cloneNativeJsonNode(node) {
    return node instanceof NativeJsonElement ? node.clone() : node instanceof Map ? new Map([...node].map(([key, value]) => [key, cloneNativeJsonNode(value)])) : Array.isArray(node) ? node.map(cloneNativeJsonNode) : null;
}
export function writeNativeJsonNode(node, encoder = 'basic-latin', maxDepth = 1000) {
    function encode(node, depth) {
        if (node instanceof NativeJsonElement)
            return node.write(encoder, { maxDepth, initialDepth: depth });
        if ((node instanceof Map || Array.isArray(node)) && depth >= maxDepth)
            throw new NativeJsonValueError('InvalidOperationException', `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of ${maxDepth}. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
        if (node instanceof Map)
            return '{' + [...node].map(([key, value]) => serializeNativeJsonString(key, encoder) + ':' + encode(value, depth + 1)).join(',') + '}';
        if (Array.isArray(node))
            return '[' + node.map(value => encode(value, depth + 1)).join(',') + ']';
        return 'null';
    }
    return encode(node, 0);
}
function normalNumber(text) {
    const match = /^(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(text);
    const rawExponent = BigInt(match[4] ?? '0');
    if (rawExponent < -2147483648n || rawExponent > 2147483647n)
        throw new NativeJsonValueError('ArgumentOutOfRangeException', "The exponent value in the specified JSON number is too large. (Parameter 'exponent')", undefined, 'exponent');
    const significant = match[2] + (match[3] ?? ''), digits = significant.replace(/^0+|0+$/g, '');
    if (!digits)
        return { negative: false, digits: '', exponent: 0 };
    const trailing = significant.length - significant.replace(/0+$/, '').length;
    return { negative: match[1] === '-', digits, exponent: (Number(rawExponent) - (match[3]?.length ?? 0) + trailing) | 0 };
}
/** JsonNode numeric equality uses decimal tokens and an Int32 exponent, independent of CLR double. */
export function nativeJsonNodeDeepEquals(left, right) {
    const type = kind(left);
    if (type !== kind(right))
        return false;
    if (['Null', 'True', 'False'].includes(type))
        return true;
    if (type === 'String')
        return nativeJsonRawStringsEqual(left.getRawText(), right.getRawText());
    if (type === 'Number') {
        const a = normalNumber(left.getRawText()), b = normalNumber(right.getRawText());
        return a.negative === b.negative && a.digits === b.digits && a.exponent === b.exponent;
    }
    if (type === 'Array') {
        const a = nodeArray(left), b = nodeArray(right);
        return a.length === b.length && a.every((value, index) => nativeJsonNodeDeepEquals(value, b[index]));
    }
    const a = nativeNodeObject(left), b = nativeNodeObject(right);
    return a.size === b.size && [...a].every(([key, value]) => b.has(key) && nativeJsonNodeDeepEquals(value, b.get(key)));
}
function identity(node) {
    const object = nativeNodeObject(node);
    if (!object)
        return undefined;
    const id = ['ID', 'Id', 'id'].map(key => object.get(key)).find(value => value !== undefined && kind(value) !== 'Null');
    if (id === undefined)
        return undefined;
    return nativeJsonNodeToString(id) ?? undefined;
}
/** JsonNode.ToString keeps strings unquoted and writes other nodes with the default indented writer. */
export function nativeJsonNodeToString(node) {
    if (node === undefined || node === null || kind(node) === 'Null')
        return null;
    return kind(node) === 'String' ? node.getString() : writeIndented(node, 0);
}
function writeIndented(node, depth) {
    const type = kind(node), padding = '  '.repeat(depth), inner = padding + '  ';
    if ((type === 'Object' || type === 'Array') && depth >= 1000)
        throw new NativeJsonValueError('InvalidOperationException', `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of 1000. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
    if (type === 'Object') {
        const entries = node instanceof Map ? [...node] : [...node.enumerateObject()].map(property => [property.name, property.value]);
        return entries.length ? '{\n' + entries.map(([name, value]) => inner + serializeNativeJsonString(name) + ': ' + writeIndented(value, depth + 1)).join(',\n') + '\n' + padding + '}' : '{}';
    }
    const array = nodeArray(node);
    if (array)
        return array.length ? '[\n' + array.map(value => inner + writeIndented(value, depth + 1)).join(',\n') + '\n' + padding + ']' : '[]';
    return writeNativeJsonNode(node);
}
/** The original AkAgentDefinition converter's recursive Apply, including identity-based array retention. */
export function applyNativeJsonNode(raw, before, after) {
    if (nativeJsonNodeDeepEquals(before, after))
        return cloneNativeJsonNode(raw);
    const oldObject = nativeNodeObject(before), newObject = nativeNodeObject(after);
    if (oldObject && newObject) {
        const result = nativeNodeObject(cloneNativeJsonNode(raw)) ?? new Map();
        for (const key of new Set([...oldObject.keys(), ...newObject.keys()])) {
            if (oldObject.has(key) === newObject.has(key) && nativeJsonNodeDeepEquals(oldObject.get(key) ?? null, newObject.get(key) ?? null))
                continue;
            if (!newObject.has(key))
                result.delete(key);
            else
                result.set(key, applyNativeJsonNode(result.get(key) ?? null, oldObject.get(key) ?? null, newObject.get(key)));
        }
        return result;
    }
    const oldArray = nodeArray(before), newArray = nodeArray(after), rawArray = nodeArray(raw);
    if (oldArray && newArray && rawArray)
        return newArray.map(item => {
            const id = identity(item), index = id === undefined ? -1 : oldArray.findIndex(original => identity(original) === id);
            return index >= 0 && index < rawArray.length ? applyNativeJsonNode(rawArray[index], oldArray[index], item) : cloneNativeJsonNode(item);
        });
    return cloneNativeJsonNode(after);
}
