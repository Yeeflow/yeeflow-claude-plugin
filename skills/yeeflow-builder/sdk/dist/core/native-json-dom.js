// Licensed to the .NET Foundation under one or more agreements.
// The .NET Foundation licenses this file to you under the MIT license.
// Source: System.Text.Json.Nodes, runtime v10.0.13. See native-json-dom-source-map.md.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDateTimeOffsetValue } from '../contracts/native-json-date-time-offset-value.js';
import { NativeJsonDecimalValue } from '../contracts/native-json-decimal-value.js';
import { compareNativeJsonDecimal, tryGetNativeJsonElementDecimal } from './native-json-decimal.js';
import { tryGetNativeJsonElementDateTimeOffset } from './native-json-date-time-offset.js';
import { NativeJsonValueError, NativeJsonParseError, scanNativeJson, validateNativeJsonText, nativeJsonPosition, serializeNativeJsonString, nativeJsonRawStringsEqual, nativeJsonRethrowableExceptionSource } from '../contracts/provider-json.js';
import { deserializeNativeJson, serializeNativeJson, resolveNativeJsonSerializerPolicy, NativeJsonSerializerError } from './native-json-serializer.js';
import { nativeJsonNodeDeepEquals } from './native-json-node.js';
import { NativeJsonDomList, NativeJsonDomOrderedDictionary, NativeJsonDomHashContext, NativeJsonDomCollection, NativeJsonDomDependencyError, domFailure, domNull, domNodeNonNegative, domOrderedNonNegative, domIterator } from './native-json-dom-collections.js';
export { NativeJsonDomHashContext, NativeJsonDomCollection, NativeJsonDomDependencyError, NativeJsonDomOrdinalIgnoreCaseContext } from './native-json-dom-collections.js';
function dependency(api) { throw new NativeJsonDomDependencyError(api); }
function wrong(type) { return domFailure('InvalidOperationException', `The node must be of type '${type}'.`); }
function nodeOptions(options) {
    if (options === undefined)
        return undefined;
    if (!options || Reflect.ownKeys(options).some(name => name !== 'propertyNameCaseInsensitive') || typeof options.propertyNameCaseInsensitive !== 'boolean')
        throw new TypeError('Original JsonNodeOptions metadata is required.');
    return Object.freeze({ ...options });
}
function nodeInput(node) { if (node !== null && !(node instanceof NativeJsonDomNode))
    throw new TypeError('A NativeJsonDomNode or CLR null is required.'); }
function propertyName(name) { domNull(name, 'propertyName'); if (typeof name !== 'string')
    throw new TypeError('A code-side CLR String propertyName is required.'); }
const pathSpecialCharacters = new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function pathProperty(name) { for (let at = 0; at < name.length; at++)
    if (pathSpecialCharacters.has(name.charCodeAt(at)))
        return `['${name}']`; return '.' + name; }
const primitiveKinds = Object.freeze({
    'System.String': 'String', 'System.Char': 'String', 'System.Boolean': 'Undefined',
    'System.SByte': 'Number', 'System.Byte': 'Number', 'System.Int16': 'Number', 'System.UInt16': 'Number', 'System.Int32': 'Number', 'System.UInt32': 'Number', 'System.Int64': 'Number', 'System.UInt64': 'Number', 'System.Single': 'Number', 'System.Double': 'Number', 'System.Decimal': 'Number',
    'System.DateTime': 'String', 'System.DateTimeOffset': 'String', 'System.TimeSpan': 'String', 'System.DateOnly': 'String', 'System.TimeOnly': 'String', 'System.Guid': 'String', 'System.Uri': 'String', 'System.Version': 'String', 'System.Half': 'Number', 'System.UInt128': 'Number', 'System.Int128': 'Number',
});
/** Only these actual CLR primitive converters exist in the single shared serializer. */
const primitiveSerializerKinds = Object.freeze({
    'System.String': 'string', 'System.Char': 'string', 'System.Boolean': 'boolean', 'System.Int32': 'int32', 'System.Int64': 'int64', 'System.Double': 'double', 'System.Decimal': 'decimal', 'System.DateTimeOffset': 'date-time-offset',
});
export const nativeJsonDomTypes = Object.freeze({
    string: Object.freeze({ clrType: 'System.String', jsonType: { kind: 'string' } }),
    boolean: Object.freeze({ clrType: 'System.Boolean', jsonType: { kind: 'boolean' } }),
    int32: Object.freeze({ clrType: 'System.Int32', jsonType: { kind: 'int32' } }),
    int64: Object.freeze({ clrType: 'System.Int64', jsonType: { kind: 'int64' } }),
    double: Object.freeze({ clrType: 'System.Double', jsonType: { kind: 'double' } }),
    decimal: Object.freeze({ clrType: 'System.Decimal', jsonType: { kind: 'decimal' } }),
    element: Object.freeze({ clrType: 'System.Text.Json.JsonElement', jsonType: { kind: 'json-element' } }),
    dateTimeOffset: Object.freeze({ clrType: 'System.DateTimeOffset', jsonType: { kind: 'date-time-offset' } }),
});
function clr(request) { return typeof request === 'string' ? request : request.clrType; }
function requestDescriptor(request) {
    if (typeof request !== 'string')
        return request.jsonType;
    return Object.values(nativeJsonDomTypes).find(info => info.clrType === request)?.jsonType;
}
function valueDefault(request) {
    if (typeof request !== 'string' && request.nullableUnderlyingClrType !== undefined)
        return null;
    if (typeof request !== 'string' && request.defaultValue !== undefined)
        return request.defaultValue;
    const type = clr(request);
    if (type === 'System.Boolean')
        return false;
    if (type === 'System.Char')
        return '\0';
    if (type === 'System.Int64' || type === 'System.UInt64')
        return 0n;
    if (type === 'System.Decimal')
        return new NativeJsonDecimalValue(0n);
    if (primitiveKinds[type] === 'Number') {
        if (!['System.Int32', 'System.Int16', 'System.UInt16', 'System.SByte', 'System.Byte', 'System.UInt32', 'System.Double', 'System.Single'].includes(type))
            dependency(`CLR default(${type}) unique value representation`);
        return 0;
    }
    if (type === 'System.Text.Json.JsonElement')
        return new NativeJsonElement();
    if (type === 'System.DateTimeOffset')
        return new NativeJsonDateTimeOffsetValue(0n);
    if (primitiveKinds[type] === 'String' && !['System.String', 'System.Uri', 'System.Version'].includes(type))
        dependency(`CLR default(${type}) actual nominal value`);
    if (typeof request !== 'string' && request.isValueType)
        dependency(`CLR default(${type}) actual nominal value`);
    if (!['System.String', 'System.Object', 'System.Uri', 'System.Version'].includes(type) && (typeof request === 'string' || request.isValueType === undefined))
        dependency(`CLR default(${type}) actual value/reference type metadata`);
    return null;
}
function writeContext(options) {
    if (Reflect.ownKeys(options).some(key => !['encoder', 'maxDepth', 'indented', 'serializerOptions'].includes(String(key))))
        dependency('JsonWriterOptions option');
    const policy = options.serializerOptions === undefined ? undefined : resolveNativeJsonSerializerPolicy(options.serializerOptions);
    const maxDepth = options.maxDepth ?? policy?.maxDepth ?? 1000;
    if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 2147483647)
        throw new TypeError('A code-side CLR non-negative Int32 MaxDepth is required.');
    return { encoder: options.encoder ?? policy?.encoder ?? 'basic-latin', maxDepth: maxDepth || 1000, indented: options.indented ?? false, serializerOptions: options.serializerOptions };
}
function startContainer(context, depth) {
    if (depth >= context.maxDepth)
        throw new NativeJsonValueError('InvalidOperationException', `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of ${context.maxDepth}. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
}
/** Formatting consumes the unique lexer tokens; it never reparses with a second JSON parser. */
function indentJson(text, depth, maxDepth) {
    const tokens = [];
    scanNativeJson(text, token => tokens.push(token), { maxDepth });
    const stack = [];
    let result = '';
    const prefix = () => { const parent = stack.at(-1); if (parent && !parent.object) {
        if (parent.count++)
            result += ',';
        result += '\n' + '  '.repeat(depth + stack.length);
    } };
    for (const token of tokens) {
        if (token.type === 'PropertyName') {
            const parent = stack.at(-1);
            if (parent.count++)
                result += ',';
            result += '\n' + '  '.repeat(depth + stack.length) + text.slice(token.start, token.stringEnd) + ': ';
        }
        else if (token.type === 'StartObject' || token.type === 'StartArray') {
            prefix();
            result += token.type === 'StartObject' ? '{' : '[';
            stack.push({ object: token.type === 'StartObject', count: 0 });
        }
        else if (token.type === 'EndObject' || token.type === 'EndArray') {
            const parent = stack.pop();
            if (parent.count)
                result += '\n' + '  '.repeat(depth + stack.length);
            result += token.type === 'EndObject' ? '}' : ']';
        }
        else {
            prefix();
            result += text.slice(token.start, token.end);
        }
    }
    return result;
}
function writeElement(element, context, depth) {
    const text = element.write(context.encoder, { maxDepth: context.maxDepth, initialDepth: depth });
    return context.indented ? indentJson(text, depth, context.maxDepth) : text;
}
function writeChild(node, context, depth) { return node === null ? 'null' : node.writeCore(context, depth); }
/** JsonNode base: physical Parent, lazy inherited Options, casts, Root/Path and replacement. */
export class NativeJsonDomNode {
    #parent = null;
    #options;
    #hashContext;
    constructor(options, hashContext) {
        this.#options = nodeOptions(options);
        this.#hashContext = hashContext;
        if (hashContext !== undefined && !(hashContext instanceof NativeJsonDomHashContext))
            throw new TypeError('An actual SourceHost NativeJsonDomHashContext is required.');
    }
    get parent() { return this.#parent; }
    get options() { if (this.#options === undefined && this.#parent !== null)
        this.#options = this.#parent.options; return this.#options; }
    get hashContext() { return this.#hashContext ?? this.#parent?.hashContext; }
    get root() { let node = this; while (node.parent !== null)
        node = node.parent; return node; }
    get underlyingElement() { return undefined; }
    asObject() { return this instanceof NativeJsonDomObject ? this : wrong('JsonObject'); }
    asArray() { return this instanceof NativeJsonDomArray ? this : wrong('JsonArray'); }
    asValue() { return this instanceof NativeJsonDomValue ? this : wrong('JsonValue'); }
    getValue(_request) { return wrong('JsonValue'); }
    get(key) { return typeof key === 'string' ? this.asObject().get(key) : this instanceof NativeJsonDomArray ? this.getAt(key) : this instanceof NativeJsonDomObject ? this.getAt(key)[1] : wrong('JsonArray, JsonObject'); }
    set(key, node) {
        if (typeof key === 'string')
            this.asObject().set(key, node);
        else if (this instanceof NativeJsonDomArray)
            this.setAt(key, node);
        else if (this instanceof NativeJsonDomObject)
            this.setAt(key, node);
        else
            wrong('JsonArray, JsonObject');
    }
    /** Internal original Parent setter used by materialization/detach, not a new public adoption rule. */
    setParentCore(parent) { this.#parent = parent; }
    assignParentCore(parent) {
        if (this.parent !== null)
            domFailure('InvalidOperationException', 'The node already has a parent.');
        for (let ancestor = parent; ancestor !== null; ancestor = ancestor.parent)
            if (ancestor === this)
                domFailure('InvalidOperationException', 'A node cycle was detected.');
        this.#parent = parent;
    }
    getPath() { return this.parent === null ? '$' : this.parent.pathForChildCore(this); }
    pathForChildCore(_child) { return this.getPath(); }
    getPropertyName() {
        if (!(this.parent instanceof NativeJsonDomObject))
            domFailure('InvalidOperationException', "The node must have a parent node of type 'JsonObject'.");
        return this.parent.propertyNameCore(this);
    }
    getElementIndex() {
        if (!(this.parent instanceof NativeJsonDomArray))
            domFailure('InvalidOperationException', "The node must have a parent node of type 'JsonArray'.");
        return this.parent.indexOf(this);
    }
    replaceWith(node) {
        if (this.parent instanceof NativeJsonDomObject)
            this.parent.set(this.getPropertyName(), node);
        else if (this.parent instanceof NativeJsonDomArray)
            this.parent.setAt(this.getElementIndex(), node);
    }
    replaceWithValue(value, typeInfo) {
        if (this.parent === null)
            return;
        this.replaceWith(NativeJsonDomNode.convertFromValue(value, typeInfo));
    }
    toJsonString(options) { return this.write(options === undefined ? {} : { serializerOptions: options }); }
    toString() { return this.write({ indented: true }); }
    write(options = {}) { return this.writeCore(writeContext(options), 0); }
    static deepEquals(left, right) { return left === null ? right === null : right === null ? false : left.deepEqualsCore(right); }
    static fromElement(element, options, hashContext) {
        switch (element.valueKind) {
            case 'Null': return null;
            case 'Object': return NativeJsonDomObject.fromElement(element, options, hashContext);
            case 'Array': return NativeJsonDomArray.fromElement(element, options, hashContext);
            default: return new NativeJsonDomElementValue(element, options, hashContext);
        }
    }
    static parse(json, options, documentOptions = {}, hashContext) {
        domNull(json, 'json');
        if (Reflect.ownKeys(documentOptions).some(key => key !== 'maxDepth'))
            dependency('JsonDocumentOptions comments/trailing commas/duplicate policy');
        return this.fromElement(new NativeJsonElement(json, documentOptions), options, hashContext);
    }
    static convertFromValue(value, typeInfo, options, hashContext) {
        if (value === null)
            return null;
        if (value instanceof NativeJsonDomNode)
            return value;
        if (value instanceof NativeJsonElement)
            return this.fromElement(value, options, hashContext);
        if (!typeInfo)
            dependency('JsonNode.ConvertFromValue<T> actual JsonTypeInfo<T>');
        return NativeJsonDomValue.create(value, typeInfo, options, hashContext);
    }
    static serializeToNode(value, typeInfo, hashContext) {
        domNull(typeInfo, 'jsonTypeInfo');
        if (typeInfo.converterIsInternal === false)
            dependency('JsonSerializer.SerializeToNode original custom CLR converter');
        const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? 'default');
        const raw = new NativeJsonElement(serializeNativeJson(value, typeInfo.jsonType, policy), { maxDepth: policy.maxDepth });
        const options = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
        // Write.Node.WriteNode serializes and calls JsonNode.Parse, not Deserialize<JsonNode>.
        return this.fromElement(raw, options, hashContext);
    }
    /** JsonNodeConverter.Read uses copied primitive payloads; WriteNode/Parse uses Element values. */
    static deserialize(json, options, hashContext) {
        const policy = resolveNativeJsonSerializerPolicy(options ?? 'default');
        const nodeOptions = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
        validateNativeJsonText(json);
        let firstToken, result = null;
        try {
            scanNativeJson(json, token => {
                if (firstToken !== undefined)
                    return;
                firstToken = token;
                if (token.type === 'String' || token.type === 'Number' || token.type === 'True' || token.type === 'False') {
                    // CopyString runs while the reader is on the root token, before trailing input.
                    result = new NativeJsonDomJsonPrimitiveValue(new NativeJsonElement(json.slice(token.start, token.end)), nodeOptions, hashContext);
                }
            }, { maxDepth: policy.maxDepth });
        }
        catch (failure) {
            let converted;
            if (failure instanceof NativeJsonParseError) {
                converted = new NativeJsonSerializerError('JsonException', failure.message.replace(' LineNumber:', ' Path: $ | LineNumber:'), '$', failure.lineNumber, failure.bytePositionInLine);
            }
            else if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource && (failure.exceptionType === 'InvalidOperationException' || failure.exceptionType === 'FormatException')) {
                const position = nativeJsonPosition(json, firstToken.end);
                converted = new NativeJsonSerializerError('JsonException', `The JSON value could not be converted to System.Text.Json.Nodes.JsonNode. Path: $ | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`, '$', position.lineNumber, position.bytePositionInLine);
            }
            else
                throw failure;
            // ReadCore rethrows with the original exception as InnerException.
            Object.defineProperty(converted, 'innerException', { value: failure, enumerable: false });
            throw converted;
        }
        return firstToken?.type === 'StartObject' || firstToken?.type === 'StartArray'
            ? this.fromElement(new NativeJsonElement(json, { maxDepth: policy.maxDepth }), nodeOptions, hashContext) : result;
    }
}
/** JsonObject's dictionary exists once; untouched raw objects do not decode names or detect duplicates. */
export class NativeJsonDomObject extends NativeJsonDomNode {
    #element;
    #dictionary;
    #keys;
    #values;
    constructor(properties, options, hashContext) {
        super(options, hashContext);
        if (properties !== undefined) {
            const dictionary = this.newDictionaryCore(properties instanceof NativeJsonDomCollection ? properties.count : 0);
            for (const [name, node] of properties) {
                nodeInput(node);
                dictionary.add(name, node);
                node?.assignParentCore(this);
            }
            this.#dictionary = dictionary;
        }
    }
    static fromElement(element, options, hashContext) {
        if (element.valueKind === 'Null')
            return null;
        if (element.valueKind !== 'Object')
            domFailure('InvalidOperationException', "The element must be of type 'Object'");
        const node = new NativeJsonDomObject(undefined, options, hashContext);
        node.#element = element;
        return node;
    }
    newDictionaryCore(capacity = 0) {
        const options = this.options, context = this.hashContext;
        if (context === undefined)
            dependency('JsonObject original SourceHost StringComparer hash context');
        return new NativeJsonDomOrderedDictionary(null, context, options?.propertyNameCaseInsensitive ?? false, capacity);
    }
    get dictionary() {
        if (this.#dictionary !== undefined)
            return this.#dictionary;
        const dictionary = this.newDictionaryCore();
        if (this.#element !== undefined)
            for (const property of this.#element.enumerateObject()) {
                const node = NativeJsonDomNode.fromElement(property.value, this.options, this.hashContext);
                node?.setParentCore(this);
                dictionary.add(property.name, node);
            }
        this.#dictionary = dictionary;
        this.#element = undefined;
        return dictionary;
    }
    get underlyingElement() { return this.#element; }
    get count() { return this.dictionary.count; }
    getValueKind() { return 'Object'; }
    get(name) { if (typeof name === 'number')
        return this.getAt(name)[1]; propertyName(name); return this.dictionary.tryGetValue(name).value; }
    tryGetPropertyValue(name) { propertyName(name); return this.dictionary.tryGetValue(name); }
    containsKey(name) { propertyName(name); return this.dictionary.indexOf(name) >= 0; }
    indexOf(name) { propertyName(name); return this.dictionary.indexOf(name); }
    getAt(index) { return this.dictionary.getAt(index); }
    set(name, node) {
        if (typeof name === 'number') {
            this.setAt(name, node);
            return;
        }
        propertyName(name);
        nodeInput(node);
        const dictionary = this.dictionary, added = dictionary.tryAdd(name, node);
        if (!added.added) {
            const existing = dictionary.getAt(added.index)[1];
            if (node === existing)
                return;
            existing?.setParentCore(null);
            dictionary.setAt(added.index, node);
        }
        node?.assignParentCore(this);
    }
    add(name, node) { propertyName(name); nodeInput(node); this.dictionary.add(name, node); node?.assignParentCore(this); }
    tryAdd(name, node) { propertyName(name); nodeInput(node); const result = this.dictionary.tryAdd(name, node); if (result.added)
        node?.assignParentCore(this); return result; }
    setAt(index, node) { nodeInput(node); const dictionary = this.dictionary, existing = dictionary.getAt(index)[1]; dictionary.setAt(index, node); existing?.setParentCore(null); node?.assignParentCore(this); }
    setPairAt(index, name, node) { propertyName(name); nodeInput(node); const dictionary = this.dictionary, existing = dictionary.getAt(index)[1]; dictionary.setPairAt(index, name, node); existing?.setParentCore(null); node?.assignParentCore(this); }
    insert(index, name, node) { propertyName(name); nodeInput(node); this.dictionary.insert(index, name, node); node?.assignParentCore(this); }
    remove(name) { propertyName(name); const removed = this.dictionary.remove(name); if (removed.removed)
        removed.value?.setParentCore(null); return removed.removed; }
    removePair(name, _node) { return this.remove(name); }
    removeAt(index) { const dictionary = this.dictionary, node = dictionary.getAt(index)[1]; dictionary.removeAt(index); node?.setParentCore(null); }
    clear() { if (this.#dictionary === undefined) {
        this.#element = undefined;
        return;
    } for (const [, node] of this.#dictionary.entries())
        node?.setParentCore(null); this.#dictionary.clear(); }
    containsPair(name, node) { const dictionary = this.dictionary; domNull(name, 'item'); const found = dictionary.tryGetValue(name); return found.found && found.value === node; }
    indexOfPair(name, node) { const found = this.dictionary.tryGetValue(name); return found.found && found.value === node ? found.index : -1; }
    copyTo(array, index) { this.dictionary.copyTo(array, index); }
    getEnumerator() { return this.dictionary.getEnumerator(); }
    entries() { return this.dictionary.entries(); }
    get keys() {
        const dictionary = this.dictionary;
        return this.#keys ??= new NativeJsonDomReadOnlyCollection(dictionary, pair => pair[0], name => dictionary.indexOf(name));
    }
    get values() {
        return this.#values ??= new NativeJsonDomReadOnlyCollection(this.dictionary, pair => pair[1]);
    }
    [Symbol.iterator]() { return this.entries(); }
    propertyNameCore(node) { for (const [name, value] of this.dictionary.entries())
        if (value === node)
            return name; return ''; }
    pathForChildCore(child) {
        for (const [name, value] of this.dictionary.entries())
            if (value === child)
                return this.getPath() + pathProperty(name);
        return domFailure('InvalidOperationException', 'Nullable object must have a value.');
    }
    deepClone() {
        if (this.#dictionary === undefined)
            return this.#element === undefined ? new NativeJsonDomObject(undefined, this.options, this.hashContext) : NativeJsonDomObject.fromElement(this.#element.clone(), this.options, this.hashContext);
        const clone = new NativeJsonDomObject(undefined, this.options, this.hashContext);
        clone.#dictionary = clone.newDictionaryCore(this.#dictionary.count);
        for (const [name, node] of this.#dictionary.entries())
            clone.add(name, node?.deepClone() ?? null);
        return clone;
    }
    deepEqualsCore(other) {
        if (other instanceof NativeJsonDomArray)
            return false;
        if (other instanceof NativeJsonDomValue)
            return other.deepEqualsCore(this);
        if (!(other instanceof NativeJsonDomObject))
            return false;
        const current = this.dictionary, compared = other.dictionary;
        if (current.count !== compared.count)
            return false;
        for (const [name, node] of current.entries()) {
            const found = compared.tryGetValue(name);
            if (!found.found || !NativeJsonDomNode.deepEquals(node, found.value))
                return false;
        }
        return true;
    }
    writeCore(context, depth) {
        if (this.#dictionary === undefined && this.#element !== undefined)
            return writeElement(this.#element, context, depth);
        startContainer(context, depth);
        const entries = this.dictionary.entries(), parts = [];
        for (const [name, node] of entries)
            parts.push(serializeNativeJsonString(name, context.encoder) + (context.indented ? ': ' : ':') + writeChild(node, context, depth + 1));
        return containerText('{', '}', parts, context, depth);
    }
}
/** Original OrderedDictionary Keys/Values are live read-only collection views, not copied arrays. */
export class NativeJsonDomReadOnlyCollection {
    dictionary;
    select;
    find;
    constructor(dictionary, select, find) {
        this.dictionary = dictionary;
        this.select = select;
        this.find = find;
    }
    get count() { return this.dictionary.count; }
    get isReadOnly() { return true; }
    getAt(index) { return this.select(this.dictionary.getAt(index)); }
    indexOf(value) { if (this.find)
        return this.find(value); for (let at = 0; at < this.count; at++)
        if (this.getAt(at) === value)
            return at; return -1; }
    contains(value) { return this.indexOf(value) >= 0; }
    copyTo(array, index) {
        domNull(array, 'array');
        domOrderedNonNegative(index, 'arrayIndex');
        if (array.length - index < this.count)
            domFailure('ArgumentException', "Destination array is not long enough to copy all the items in the collection. Check array index and length. (Parameter 'array')", 'array');
        for (let at = 0; at < this.count; at++)
            array[index++] = this.getAt(at);
    }
    getEnumerator() {
        const original = this.dictionary.getEnumerator(), select = this.select;
        return { moveNext: () => original.moveNext(), get current() { return select(original.current); }, get checkedCurrent() { return select(original.checkedCurrent); }, reset: () => original.reset(), dispose: () => original.dispose() };
    }
    [Symbol.iterator]() {
        // The IEnumerable<T> empty branch uses the original shared empty enumerator.
        if (this.count === 0)
            return { next: () => ({ done: true, value: undefined }), [Symbol.iterator]() { return this; } };
        return domIterator(this.getEnumerator());
    }
    readOnly() { throw new NativeJsonSerializerError('NotSupportedException', 'Specified method is not supported.', null, null, null); }
    add(_value) { this.readOnly(); }
    clear() { this.readOnly(); }
    remove(_value) { return this.readOnly(); }
    insert(_index, _value) { this.readOnly(); }
    removeAt(_index) { this.readOnly(); }
    setAt(_index, _value) { this.readOnly(); }
}
/** JsonArray owns each physical child; Count/index access materialize once, ToArray snapshots references. */
export class NativeJsonDomArray extends NativeJsonDomNode {
    #element;
    #list;
    constructor(items, options, hashContext) {
        super(options, hashContext);
        if (items !== undefined) {
            domNull(items, 'collection');
            const list = new NativeJsonDomList(null, items);
            for (const node of list.toArray()) {
                nodeInput(node);
                node?.assignParentCore(this);
            }
            this.#list = list;
        }
    }
    static fromElement(element, options, hashContext) {
        if (element.valueKind === 'Null')
            return null;
        if (element.valueKind !== 'Array')
            domFailure('InvalidOperationException', "The element must be of type 'Array'");
        const node = new NativeJsonDomArray(undefined, options, hashContext);
        node.#element = element;
        return node;
    }
    get list() {
        if (this.#list !== undefined)
            return this.#list;
        const list = new NativeJsonDomList(null, undefined, this.#element?.getArrayLength() ?? 0);
        if (this.#element !== undefined)
            for (const element of this.#element.enumerateArray()) {
                const node = NativeJsonDomNode.fromElement(element, this.options, this.hashContext);
                node?.assignParentCore(this);
                list.add(node);
            }
        this.#list = list;
        this.#element = undefined;
        return list;
    }
    get underlyingElement() { return this.#element; }
    get count() { return this.list.count; }
    getValueKind() { return 'Array'; }
    getAt(index) { return this.list.get(index); }
    setAt(index, node) { nodeInput(node); node?.assignParentCore(this); const list = this.list; list.get(index)?.setParentCore(null); list.set(index, node); }
    add(node) { nodeInput(node); node?.assignParentCore(this); this.list.add(node); }
    addValue(value, typeInfo) { this.add(NativeJsonDomNode.convertFromValue(value, typeInfo, this.options, this.hashContext)); }
    insert(index, node) { nodeInput(node); node?.assignParentCore(this); this.list.insert(index, node); }
    contains(node) { return this.list.indexOf(node) >= 0; }
    indexOf(node) { return this.list.indexOf(node); }
    remove(node) { const removed = this.list.remove(node); if (removed)
        node?.setParentCore(null); return removed; }
    removeAt(index) { const list = this.list, node = list.get(index); list.removeAt(index); node?.setParentCore(null); }
    removeAll(match) {
        domNull(match, 'match');
        return this.list.removeAll(node => { if (!match(node))
            return false; node?.setParentCore(null); return true; });
    }
    removeRange(index, count) {
        domNodeNonNegative(index, 'index');
        domNodeNonNegative(count, 'count');
        const list = this.list;
        if (list.count - index < count)
            domFailure('ArgumentException', 'Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.');
        if (count > 0) {
            for (let at = 0; at < count; at++)
                list.get(index + at)?.setParentCore(null);
            list.removeRange(index, count);
        }
    }
    clear() { if (this.#list === undefined) {
        this.#element = undefined;
        return;
    } for (let at = 0; at < this.#list.count; at++)
        this.#list.get(at)?.setParentCore(null); this.#list.clear(); }
    copyTo(array, index) { this.list.copyTo(array, index); }
    toArray() { return this.list.toArray(); }
    getEnumerator() { return this.list.getEnumerator(); }
    [Symbol.iterator]() { return this.list.values(); }
    *getValues(request) {
        for (const node of this.list.values()) {
            if (node === null) {
                if (!['System.String', 'System.Object'].includes(clr(request)) && !(typeof request !== 'string' && request.nullableUnderlyingClrType !== undefined))
                    dependency('GetValues<T> CLR null unboxing');
                yield null;
            }
            else
                yield node.getValue(request);
        }
    }
    pathForChildCore(child) { return this.getPath() + `[${this.list.indexOf(child) >>> 0}]`; }
    deepClone() {
        if (this.#list === undefined)
            return this.#element === undefined ? new NativeJsonDomArray(undefined, this.options, this.hashContext) : NativeJsonDomArray.fromElement(this.#element.clone(), this.options, this.hashContext);
        const clone = new NativeJsonDomArray(undefined, this.options, this.hashContext);
        clone.#list = new NativeJsonDomList(null, undefined, this.#list.count);
        for (let at = 0; at < this.#list.count; at++)
            clone.add(this.#list.get(at)?.deepClone() ?? null);
        return clone;
    }
    deepEqualsCore(other) {
        if (other instanceof NativeJsonDomObject)
            return false;
        if (other instanceof NativeJsonDomValue)
            return other.deepEqualsCore(this);
        if (!(other instanceof NativeJsonDomArray))
            return false;
        const current = this.list, compared = other.list;
        if (current.count !== compared.count)
            return false;
        for (let at = 0; at < current.count; at++)
            if (!NativeJsonDomNode.deepEquals(current.get(at), compared.get(at)))
                return false;
        return true;
    }
    writeCore(context, depth) {
        if (this.#list === undefined && this.#element !== undefined)
            return writeElement(this.#element, context, depth);
        startContainer(context, depth);
        const parts = [];
        for (const node of this.list.values())
            parts.push(writeChild(node, context, depth + 1));
        return containerText('[', ']', parts, context, depth);
    }
}
function containerText(start, end, parts, context, depth) {
    if (!parts.length)
        return start + end;
    return context.indented ? start + '\n' + '  '.repeat(depth + 1) + parts.join(',\n' + '  '.repeat(depth + 1)) + '\n' + '  '.repeat(depth) + end : start + parts.join(',') + end;
}
/** JsonValue base dispatch plus actual type-driven generic creation. */
export class NativeJsonDomValue extends NativeJsonDomNode {
    deepEqualsCore(other) {
        if (this.getValueKind() !== other.getValueKind())
            return false;
        return elementEquals(toComparisonElement(this), toComparisonElement(other));
    }
    static create(value, typeInfo, options, hashContext) {
        if (value === null)
            return null;
        if (value instanceof NativeJsonDomNode)
            domFailure('ArgumentException', "A JsonNode cannot be used as a value. (Parameter 'value')", 'value');
        if (value instanceof NativeJsonElement && typeInfo?.converterIsInternal !== false) {
            if (value.valueKind === 'Null')
                return null;
            if (value.valueKind === 'Object' || value.valueKind === 'Array')
                domFailure('InvalidOperationException', 'The element cannot be an object or array.');
            return new NativeJsonDomElementValue(value, options, hashContext);
        }
        if (!typeInfo)
            dependency('JsonValue.Create<T> actual JsonTypeInfo<T>');
        const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? 'default');
        return primitiveKinds[typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType] !== undefined && typeInfo.converterIsInternal !== false && !(policy.numberHandling & 2)
            ? new NativeJsonDomPrimitiveValue(value, typeInfo, options, hashContext) : new NativeJsonDomCustomizedValue(value, typeInfo, options, hashContext);
    }
    static createWithTypeInfo(value, typeInfo, options, hashContext) {
        domNull(typeInfo, 'jsonTypeInfo');
        return this.create(value, typeInfo, options, hashContext);
    }
}
/** JsonValueOfElement preserves the original document lifetime and permits BCL primitive conversions only. */
export class NativeJsonDomElementValue extends NativeJsonDomValue {
    value;
    constructor(value, options, hashContext) {
        super(options, hashContext);
        this.value = value;
    }
    get underlyingElement() { return this.value; }
    getValueKind() { return this.value.valueKind; }
    deepClone() { return new NativeJsonDomElementValue(this.value.clone(), this.options, this.hashContext); }
    toString() { return this.value.valueKind === 'String' ? this.value.getString() : super.toString(); }
    tryGetValue(request) {
        const type = typeof request === 'string' ? request : request.nullableUnderlyingClrType ?? request.clrType;
        // JsonElement is an actual CLR struct, so boxed Element also satisfies ValueType.
        if (type === 'System.Object' || type === 'System.ValueType' || type === 'System.Text.Json.JsonElement')
            return { success: true, value: this.value };
        return tryElementValue(this.value, request);
    }
    getValue(request) {
        const result = this.tryGetValue(request);
        if (!result.success)
            domFailure('InvalidOperationException', `An element of type '${this.value.valueKind}' cannot be converted to a '${clr(request)}'.`);
        return result.value;
    }
    deepEqualsCore(other) {
        if (other.underlyingElement !== undefined)
            return elementEquals(this.value, other.underlyingElement);
        if (other instanceof NativeJsonDomValue)
            return other.deepEqualsCore(this);
        return super.deepEqualsCore(other);
    }
    writeCore(context, depth) { return writeElement(this.value, context, depth); }
}
class NativeJsonDomTypedValue extends NativeJsonDomValue {
    value;
    typeInfo;
    constructor(value, typeInfo, options, hashContext) {
        super(options, hashContext);
        this.value = value;
        this.typeInfo = typeInfo;
        domNull(typeInfo, 'jsonTypeInfo');
    }
    tryGetValue(request) {
        const target = typeof request === 'string' ? request : request.nullableUnderlyingClrType ?? request.clrType;
        const runtime = this.typeInfo.runtimeClrType ?? this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
        if (target === 'System.Object' || runtime === target || this.typeInfo.assignableTo?.includes(target))
            return { success: true, value: this.value };
        // Actual Is(T) is also true for implemented interfaces/base classes. A missing
        // graph cannot establish a negative result for an arbitrary CLR target.
        if (this.typeInfo.assignableTo === undefined && !['System.String', 'System.Boolean', 'System.Char', 'System.Int32', 'System.Int64', 'System.Double', 'System.Decimal', 'System.DateTimeOffset', 'System.Text.Json.JsonElement'].includes(target))
            dependency(`CLR Is(${target}) actual runtime base/interface metadata`);
        return { success: false, value: valueDefault(request) };
    }
    getValue(request) {
        const result = this.tryGetValue(request);
        if (!result.success)
            domFailure('InvalidOperationException', `A value of type '${this.typeInfo.clrType}' cannot be converted to a '${clr(request)}'.`);
        return result.value;
    }
    serializeValueCore(context) {
        if (this.typeInfo.converterIsInternal === false)
            dependency('JsonValue customized original CLR converter');
        const actualType = this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
        if (primitiveKinds[actualType] !== undefined && primitiveSerializerKinds[actualType] !== this.typeInfo.jsonType.kind)
            dependency(`JsonValue<${actualType}> original unique CLR converter`);
        const policy = resolveNativeJsonSerializerPolicy(context.serializerOptions ?? this.typeInfo.serializerOptions ?? 'default');
        return serializeNativeJson(this.value, this.typeInfo.jsonType, { ...policy, encoder: context.encoder });
    }
    writeCore(context, depth) {
        const text = this.serializeValueCore(context);
        return writeElement(new NativeJsonElement(text, { maxDepth: Math.max(64, context.maxDepth) }), context, depth);
    }
}
/** Primitive kind is fixed at construction; CLR Equals short-circuits before JSON conversion. */
export class NativeJsonDomPrimitiveValue extends NativeJsonDomTypedValue {
    #kind;
    constructor(value, typeInfo, options, hashContext) {
        super(value, typeInfo, options, hashContext);
        const actualType = typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType;
        const kind = primitiveKinds[actualType];
        if (kind === undefined)
            dependency('JsonValuePrimitive<T> supported CLR type');
        this.#kind = actualType === 'System.Boolean' ? value ? 'True' : 'False' : kind;
    }
    getValueKind() { return this.#kind; }
    deepClone() { return new NativeJsonDomPrimitiveValue(this.value, this.typeInfo, this.options, this.hashContext); }
    toString() { return this.typeInfo.clrType === 'System.String' ? this.value : super.toString(); }
    writeCore(context, depth) {
        const effective = { ...context, serializerOptions: context.serializerOptions ?? 'default' };
        if ((this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType) === 'System.DateTimeOffset') {
            // The built-in Date converter writes preformatted UTF8 directly. Rewriting it
            // as an Element string would incorrectly apply the generic string encoder.
            // Scalar writer tokens do not increase CurrentDepth or check container depth.
            return this.serializeValueCore(effective);
        }
        return super.writeCore(effective, depth);
    }
    deepEqualsCore(other) {
        if (other instanceof NativeJsonDomValue) {
            const converted = other.tryGetValue(this.typeInfo);
            if (converted.success) {
                if (this.value instanceof NativeJsonDecimalValue && converted.value instanceof NativeJsonDecimalValue)
                    return compareNativeJsonDecimal(this.value, converted.value) === 0;
                if (this.value instanceof NativeJsonDateTimeOffsetValue && converted.value instanceof NativeJsonDateTimeOffsetValue)
                    return this.value.utcTicks === converted.value.utcTicks;
                return this.value === converted.value || typeof this.value === 'number' && typeof converted.value === 'number' && Number.isNaN(this.value) && Number.isNaN(converted.value);
            }
        }
        return super.deepEqualsCore(other);
    }
}
/** Customized<T> caches kind only, preserves the CLR object alias and clones by actual serialization. */
export class NativeJsonDomCustomizedValue extends NativeJsonDomTypedValue {
    #kind;
    writeCore(context, depth) {
        if (depth !== 0)
            dependency('JsonTypeInfo.Serialize original writer CurrentDepth/serializer context');
        return super.writeCore(context, depth);
    }
    getValueKind() {
        if (this.#kind === undefined)
            this.#kind = readFirstKind(this.write());
        return this.#kind;
    }
    deepClone() { return NativeJsonDomNode.serializeToNode(this.value, this.typeInfo, this.hashContext); }
}
/** Serializer root primitives store copied UTF8 primitive payloads, not boxed JsonElement values. */
export class NativeJsonDomJsonPrimitiveValue extends NativeJsonDomValue {
    #element;
    constructor(element, options, hashContext) {
        super(options, hashContext);
        if (!['String', 'Number', 'True', 'False'].includes(element.valueKind))
            dependency('JsonValueOfJsonPrimitive primitive token');
        this.#element = element.valueKind === 'String' ? new NativeJsonElement(serializeNativeJsonString(element.getString(), 'unsafe-relaxed')) : element.clone();
    }
    getValueKind() { return this.#element.valueKind; }
    deepClone() { return new NativeJsonDomJsonPrimitiveValue(this.#element, this.options, this.hashContext); }
    toString() { return this.#element.valueKind === 'String' ? this.#element.getString() : super.toString(); }
    tryGetValue(request) {
        if (clr(request) === 'System.Text.Json.JsonElement')
            return { success: true, value: this.#element.clone() };
        if (clr(request) === 'System.Object')
            return { success: false, value: null };
        return tryElementValue(this.#element, request);
    }
    getValue(request) {
        const result = this.tryGetValue(request);
        if (!result.success)
            domFailure('InvalidOperationException', `An element of type '${this.#element.valueKind}' cannot be converted to a '${clr(request)}'.`);
        return result.value;
    }
    writeCore(context, depth) { return writeElement(this.#element, context, depth); }
}
function tryElementValue(element, request) {
    const kind = element.valueKind, type = typeof request === 'string' ? request : request.nullableUnderlyingClrType ?? request.clrType;
    if (type === 'System.String' && kind === 'String')
        return { success: true, value: element.getString() };
    if (type === 'System.Char' && kind === 'String') {
        const value = element.getString();
        return value.length === 1 ? { success: true, value } : { success: false, value: valueDefault(request) };
    }
    if (type === 'System.Boolean' && (kind === 'True' || kind === 'False'))
        return { success: true, value: kind === 'True' };
    const numeric = ['System.Int32', 'System.Int64', 'System.Double', 'System.Decimal', 'System.Int16', 'System.UInt16', 'System.SByte', 'System.Byte', 'System.UInt32', 'System.UInt64', 'System.Single'];
    const stringTypes = ['System.DateTime', 'System.DateTimeOffset', 'System.Guid'];
    if (!(kind === 'Number' && numeric.includes(type) || kind === 'String' && stringTypes.includes(type)))
        return { success: false, value: valueDefault(request) };
    const descriptor = requestDescriptor(request);
    if (primitiveSerializerKinds[type] === undefined || descriptor?.kind !== primitiveSerializerKinds[type])
        dependency(`JsonElement.TryGetValue<${type}> original unique CLR converter/type metadata`);
    if (type === 'System.Decimal')
        return tryGetNativeJsonElementDecimal(element);
    if (type === 'System.DateTimeOffset')
        return tryGetNativeJsonElementDateTimeOffset(element, descriptor?.kind === 'date-time-offset' ? descriptor.resolveLocalOffset : undefined);
    if (descriptor === undefined)
        dependency(`JsonElement.TryGetValue<${type}> unique primitive converter`);
    try {
        return { success: true, value: deserializeNativeJson(element.getRawText(), descriptor) };
    }
    catch (failure) {
        if (!(failure instanceof NativeJsonSerializerError) || failure.exceptionType !== 'JsonException')
            throw failure;
        // A matching primitive branch boxes the failed converter's underlying T default,
        // including Nullable<T>; a wrong-kind branch above returns default(Nullable<T>).
        return { success: false, value: valueDefault(type) };
    }
}
/** ComputeValueKind reads only the first Utf8JsonReader token, through the unique lexer. */
function readFirstKind(json) {
    const complete = Symbol('first JSON token');
    let kind;
    try {
        scanNativeJson(json, token => {
            kind = token.type === 'StartObject' ? 'Object' : token.type === 'StartArray' ? 'Array'
                : token.type === 'String' || token.type === 'Number' || token.type === 'True' || token.type === 'False' || token.type === 'Null' ? token.type : undefined;
            if (kind === undefined)
                dependency('JsonReaderHelper.ToValueKind unexpected token');
            throw complete;
        });
    }
    catch (error) {
        if (error !== complete)
            throw error;
    }
    return kind ?? dependency('JsonReaderHelper.ToValueKind missing token');
}
function toComparisonElement(node) {
    return node.underlyingElement ?? new NativeJsonElement(node.write(), { maxDepth: 64 });
}
function rawName(property) {
    return property.getRawName();
}
/** JsonElement.DeepEquals optimistic pairwise branch and unordered FIFO repeated-key semantics. */
function elementEquals(left, right) {
    // CheckValidInstance precedes kind matching, including Undefined elements.
    left.getRawText();
    right.getRawText();
    const kind = left.valueKind;
    if (kind !== right.valueKind)
        return false;
    if (kind !== 'Object' && kind !== 'Array')
        return nativeJsonNodeDeepEquals(left, right);
    if (kind === 'Array') {
        if (left.getArrayLength() !== right.getArrayLength())
            return false;
        const compared = right.enumerateArray();
        for (const node of left.enumerateArray())
            if (!elementEquals(node, compared.next().value))
                return false;
        return true;
    }
    const current = [...left.enumerateObject()], compared = [...right.enumerateObject()];
    if (current.length !== compared.length)
        return false;
    for (let at = 0; at < current.length; at++) {
        if (nativeJsonRawStringsEqual(rawName(current[at]), rawName(compared[at]))) {
            if (!elementEquals(current[at].value, compared[at].value))
                return false;
            continue;
        }
        const queues = new Map();
        for (let index = at; index < compared.length; index++) {
            const property = compared[index], name = property.name;
            let queue = queues.get(name);
            if (!queue) {
                queue = { values: [], index: 0 };
                queues.set(name, queue);
            }
            queue.values.push(property.value);
        }
        for (let index = at; index < current.length; index++) {
            const property = current[index], queue = queues.get(property.name);
            if (!queue || queue.index >= queue.values.length || !elementEquals(property.value, queue.values[queue.index++]))
                return false;
        }
        return true;
    }
    return true;
}
export { elementEquals as nativeJsonElementDeepEquals };
