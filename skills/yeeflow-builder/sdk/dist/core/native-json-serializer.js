import { NativeJsonElement, NativeJsonDocument } from './native-json-element.js';
import { nativeCamelCaseName } from './native-json-naming.js';
import { prepareNativeJsonEnumConverter } from './native-json-enum.js';
import { createNativeStrictEnumConverter } from './native-json-strict-enum.js';
import { NativeJsonDateTimeOffsetValue, readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset } from './native-json-date-time-offset.js';
import { NativeJsonDecimalValue, tryReadNativeJsonDecimal, writeNativeJsonDecimal } from './native-json-decimal.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { getNativeJsonString, materializeProviderJson, nativeJsonPosition, NativeJsonParseError, NativeJsonValueError, nativeJsonRethrowableExceptionSource, scanNativeJson, serializeNativeJsonString, validateNativeJsonText } from '../contracts/provider-json.js';
const profilePolicies = Object.freeze(Object.fromEntries(['default', 'web', 'tool', 'wire', 'context'].map(profile => [profile, Object.freeze({
        propertyNamingPolicy: profile === 'web' || profile === 'tool' ? 'camel-case' : 'none',
        propertyNameCaseInsensitive: profile === 'web' || profile === 'tool',
        numberHandling: profile === 'web' || profile === 'tool' ? 1 : 0,
        defaultIgnoreCondition: ['tool', 'wire', 'context'].includes(profile) ? 'when-writing-null' : 'never',
        encoder: profile === 'context' ? 'storage' : 'basic-latin',
        maxDepth: profile === 'context' ? 224 : 64,
        unmappedMemberHandling: profile === 'tool' ? 'disallow' : 'skip',
    })])));
/** One resolver shared by DTO and raw-node boundaries; the returned policy is an immutable snapshot. */
export function resolveNativeJsonSerializerPolicy(options = 'default') {
    if (typeof options === 'string') {
        const policy = Object.hasOwn(profilePolicies, options) ? profilePolicies[options] : undefined;
        if (!policy)
            throw new TypeError(`Unsupported native JSON serializer profile: ${options}.`);
        return policy;
    }
    if (!options || typeof options !== 'object')
        throw new TypeError('Native JSON serializer policy is required.');
    const fields = ['propertyNamingPolicy', 'propertyNameCaseInsensitive', 'numberHandling', 'defaultIgnoreCondition', 'encoder', 'maxDepth', 'unmappedMemberHandling', 'dictionaryKeyPolicy'];
    if (Reflect.ownKeys(options).some(key => typeof key !== 'string' || !fields.includes(key)))
        throw new TypeError('Unsupported native JSON serializer policy option.');
    const policy = { ...options };
    if (!['none', 'camel-case'].includes(policy.propertyNamingPolicy) || typeof policy.propertyNameCaseInsensitive !== 'boolean'
        || !Number.isInteger(policy.numberHandling) || policy.numberHandling < 0 || policy.numberHandling > 7
        || !['never', 'when-writing-null', 'when-writing-default'].includes(policy.defaultIgnoreCondition)
        || !['basic-latin', 'storage', 'unsafe-relaxed'].includes(policy.encoder)
        || !Number.isInteger(policy.maxDepth) || policy.maxDepth < 0 || policy.maxDepth > 2147483647
        || !['skip', 'disallow'].includes(policy.unmappedMemberHandling)
        || policy.dictionaryKeyPolicy !== undefined && !['none', 'camel-case'].includes(policy.dictionaryKeyPolicy))
        throw new TypeError('Invalid native JSON serializer policy.');
    return Object.freeze({ ...policy, maxDepth: policy.maxDepth || 64 });
}
export class NativeJsonSerializerError extends Error {
    exceptionType;
    path;
    lineNumber;
    bytePositionInLine;
    nativeMessage;
    constructor(exceptionType, message, path, lineNumber, bytePositionInLine) {
        super(message);
        this.exceptionType = exceptionType;
        this.path = path;
        this.lineNumber = lineNumber;
        this.bytePositionInLine = bytePositionInLine;
        this.nativeMessage = message;
    }
}
// Dictionary/HashHelpers entry order and version rules, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
const dictionaryPrimes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function dictionaryPrime(min) {
    for (const prime of dictionaryPrimes)
        if (prime >= min)
            return prime;
    for (let candidate = min | 1; candidate < 2147483647; candidate += 2) {
        let prime = true;
        for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate)); divisor <= limit; divisor += 2)
            if (candidate % divisor === 0) {
                prime = false;
                break;
            }
        if (prime && (candidate - 1) % 101 !== 0)
            return candidate;
    }
    return min;
}
function checkDictionaryType(type) {
    if (type.keyType !== undefined && type.keyType !== 'string')
        throw new TypeError('Only CLR String dictionary keys are supported.');
    if (type.comparer !== undefined && type.comparer !== 'ordinal')
        throw new TypeError('A custom dictionary comparer requires its original Source implementation.');
    if (type.collection !== undefined && type.collection !== 'System.Collections.Generic.Dictionary`2' && type.collection !== 'System.Collections.Generic.IReadOnlyDictionary`2')
        throw new TypeError('The declared dictionary collection requires its original Source converter.');
}
function dictionaryFailure(type, message) {
    throw new NativeJsonSerializerError(type, message, null, null, null);
}
function dictionaryKey(key) {
    if (key === null)
        dictionaryFailure('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
    if (typeof key !== 'string')
        throw new TypeError('Native Dictionary requires a CLR String key.');
}
function dictionaryCapacity(capacity, minimum = 0) {
    if (!Number.isInteger(capacity) || capacity > 2147483647)
        throw new TypeError('Native Dictionary capacity requires a CLR Int32.');
    if (capacity < minimum)
        dictionaryFailure('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'capacity')");
}
/**
 * Standard CLR Dictionary<String,T> with ordinal keys, entry-slot reuse and original enumerator versions.
 * Ordinary Map remains a writer input only when the host supplies values in its already fixed CLR enumeration order;
 * Map deletion/reinsertion does not acquire these CLR mutation semantics. Custom comparers are not substituted.
 */
export class NativeJsonDictionary extends Map {
    valueType;
    #slots = [];
    #indices = new Map();
    #free = [];
    #version = 0;
    #capacity = 0;
    #default;
    constructor(valueType, entries = [], capacity = 0) {
        super();
        if (arguments.length > 3)
            throw new TypeError('Unsupported native Dictionary constructor option.');
        if (!valueType || typeof valueType !== 'object' || !valueType.kind)
            throw new TypeError('The original CLR TValue descriptor is required.');
        if (valueType.kind === 'enum' && !valueType.nullable && valueType.zeroValue === undefined)
            throw new TypeError('The original CLR enum zero-value metadata is required for Dictionary TValue.');
        this.valueType = valueType;
        this.#default = defaultValue(valueType);
        dictionaryCapacity(capacity);
        if (capacity > 0)
            this.#capacity = dictionaryPrime(capacity);
        for (const [key, value] of entries)
            this.add(key, value);
    }
    get size() { return this.#indices.size; }
    has(key) { dictionaryKey(key); return this.#indices.has(key); }
    get(key) { dictionaryKey(key); const index = this.#indices.get(key); return index === undefined ? undefined : this.#slots[index].value; }
    getItem(key) {
        dictionaryKey(key);
        const index = this.#indices.get(key);
        if (index === undefined)
            dictionaryFailure('KeyNotFoundException', `The given key '${key}' was not present in the dictionary.`);
        return this.#slots[index].value;
    }
    tryGetValue(key) {
        dictionaryKey(key);
        const index = this.#indices.get(key);
        return { found: index !== undefined, value: index === undefined ? cloneDefault(this.#default) : this.#slots[index].value };
    }
    #insert(key, value, behavior) {
        dictionaryKey(key);
        const old = this.#indices.get(key);
        if (old !== undefined) {
            if (behavior === 'overwrite') {
                this.#slots[old].value = value;
                return true;
            }
            if (behavior === 'throw')
                dictionaryFailure('ArgumentException', `An item with the same key has already been added. Key: ${key}`);
            return false;
        }
        if (this.#capacity === 0)
            this.#capacity = dictionaryPrime(0);
        const free = this.#free.pop();
        const index = free ?? this.#slots.length;
        if (index === this.#capacity) {
            const twice = this.#capacity * 2;
            this.#capacity = twice > 2147483587 && this.#capacity < 2147483587 ? 2147483587 : dictionaryPrime(twice | 0);
        }
        this.#slots[index] = { key, value };
        this.#indices.set(key, index);
        this.#version++;
        return true;
    }
    set(key, value) { this.#insert(key, value, 'overwrite'); return this; }
    add(key, value) { this.#insert(key, value, 'throw'); }
    tryAdd(key, value) { return this.#insert(key, value, 'skip'); }
    delete(key) {
        dictionaryKey(key);
        const index = this.#indices.get(key);
        if (index === undefined)
            return false;
        this.#slots[index] = undefined;
        this.#indices.delete(key);
        this.#free.push(index);
        return true;
    }
    remove(key) {
        const found = this.tryGetValue(key);
        if (found.found)
            this.delete(key);
        return { removed: found.found, value: found.value };
    }
    clear() { this.#slots = []; this.#indices.clear(); this.#free = []; }
    ensureCapacity(capacity) {
        dictionaryCapacity(capacity);
        if (this.#capacity >= capacity)
            return this.#capacity;
        this.#capacity = dictionaryPrime(capacity);
        this.#version++;
        return this.#capacity;
    }
    trimExcess(capacity = this.size) {
        dictionaryCapacity(capacity, this.size);
        const size = dictionaryPrime(capacity);
        if (size >= this.#capacity)
            return;
        this.#slots = this.#slots.filter((entry) => entry !== undefined);
        this.#indices.clear();
        this.#slots.forEach((entry, index) => this.#indices.set(entry.key, index));
        this.#free = [];
        this.#capacity = size;
        this.#version++;
    }
    getEnumerator() {
        const dictionary = this, version = this.#version;
        let index = 0, current = Object.freeze([null, cloneDefault(this.#default)]);
        const checkVersion = () => { if (version !== dictionary.#version)
            dictionaryFailure('InvalidOperationException', 'Collection was modified; enumeration operation may not execute.'); };
        return {
            moveNext() {
                checkVersion();
                while (index < dictionary.#slots.length) {
                    const entry = dictionary.#slots[index++];
                    if (entry) {
                        current = Object.freeze([entry.key, entry.value]);
                        return true;
                    }
                }
                index = dictionary.#slots.length + 1;
                current = Object.freeze([null, cloneDefault(dictionary.#default)]);
                return false;
            },
            get current() { return current; },
            get checkedCurrent() {
                if (index === 0 || index === dictionary.#slots.length + 1)
                    dictionaryFailure('InvalidOperationException', 'Enumeration has either not started or has already finished.');
                return current;
            },
            reset() { checkVersion(); index = 0; current = Object.freeze([null, cloneDefault(dictionary.#default)]); },
            dispose() { },
        };
    }
    entries() {
        const enumerator = this.getEnumerator();
        return (function* () { while (enumerator.moveNext())
            yield [...enumerator.current]; return undefined; })();
    }
    keys() { const iterator = this.entries(); return (function* () { for (const [key] of iterator)
        yield key; return undefined; })(); }
    values() { const iterator = this.entries(); return (function* () { for (const [, value] of iterator)
        yield value; return undefined; })(); }
    [Symbol.iterator]() { return this.entries(); }
    forEach(callback, thisArg) {
        for (const [key, value] of this)
            callback.call(thisArg, value, key, this);
    }
}
function memberName(member, options) {
    return member.jsonName ?? (options.propertyNamingPolicy === 'camel-case' ? nativeCamelCaseName(member.name) : member.name);
}
function clrType(type) {
    if (type.kind === 'object' || type.kind === 'parse-value-converter')
        return type.name;
    if (type.kind === 'dictionary')
        return `${type.collection ?? 'System.Collections.Generic.Dictionary`2'}[System.String,${clrType(type.value)}]`;
    if (type.kind === 'array')
        return type.clrArray ? `${clrType(type.element)}[]` : `${type.collection ?? 'System.Collections.Generic.IReadOnlyList`1'}[${clrType(type.element)}]`;
    const name = type.kind === 'enum' || type.kind === 'clr-enum' || type.kind === 'strict-enum' ? type.name : `System.${{ string: 'String', boolean: 'Boolean', int32: 'Int32', int64: 'Int64', double: 'Double', decimal: 'Decimal', 'json-element': 'Text.Json.JsonElement', 'date-time-offset': 'DateTimeOffset' }[type.kind]}`;
    return type.nullable && type.kind !== 'string' ? `System.Nullable\`1[${name}]` : name;
}
function missingPropertyNames(members, options) {
    // System.Text.Json 10.0.13 uses a soft 60-character cutoff in the diagnostic list.
    let names = '';
    for (const member of members) {
        names += (names ? ', ' : '') + `'${memberName(member, options)}'`;
        if (names.length >= 60)
            break;
    }
    return names;
}
function defaultValue(type) {
    if (type.kind === 'object' || type.kind === 'array' || type.kind === 'dictionary' || type.kind === 'string' || type.kind === 'parse-value-converter' || type.nullable)
        return null;
    if (type.kind === 'enum')
        return type.zeroValue ?? type.values[0];
    if (type.kind === 'clr-enum' || type.kind === 'strict-enum')
        return 0n;
    if (type.kind === 'date-time-offset')
        return new NativeJsonDateTimeOffsetValue(0n);
    if (type.kind === 'decimal')
        return new NativeJsonDecimalValue(0n);
    if (type.kind === 'json-element')
        return new NativeJsonElement();
    return type.kind === 'boolean' ? false : type.kind === 'int64' ? 0n : 0;
}
function cloneDefault(value) {
    if (value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue)
        return value;
    if (value instanceof NativeJsonElement)
        return value.clone();
    if (value instanceof NativeJsonDictionary)
        return new NativeJsonDictionary(value.valueType, [...value].map(([name, item]) => [name, cloneDefault(item)]));
    if (value instanceof Map)
        return new Map([...value].map(([name, item]) => [name, cloneDefault(item)]));
    if (Array.isArray(value))
        return value.map(cloneDefault);
    if (value && typeof value === 'object')
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneDefault(item)]));
    return value;
}
function objectDefaults(type) {
    const value = {};
    for (const member of type.members) {
        if (member.ignore === 'always')
            continue;
        const initial = member.defaultValue ?? defaultValue(member.type);
        value[member.name] = cloneDefault(initial);
    }
    if (type.extensionData)
        value[type.extensionData] = cloneDefault(type.extensionDataDefault ?? null);
    if (type.tag)
        value.Type = type.tag;
    return value;
}
const pathSpecialCharacters = new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function propertyPath(path, name) {
    for (let i = 0; i < name.length; i++)
        if (pathSpecialCharacters.has(name.charCodeAt(i)))
            return `${path}['${name}']`;
    return `${path}.${name}`;
}
function integer(text, bits, quoted, longString) {
    if (quoted && longString)
        text = text.replace(/\0+$/, '').replace(/^[\t\n\v\f\r ]+|[\t\n\v\f\r ]+$/g, '');
    if (!(quoted ? /^[+-]?\d+$/ : /^-?\d+$/).test(text))
        return undefined;
    const n = BigInt(text), limit = 1n << BigInt(bits - 1);
    return n >= -limit && n < limit ? n : undefined;
}
/** Enum metadata is resolved before reading tokens, as in JsonTypeInfo configuration. */
function prepareConverters(type, encoder) {
    const enums = new Map(), strictEnums = new Map(), visited = new Set();
    function visit(type) {
        if (visited.has(type))
            return;
        visited.add(type);
        if (type.kind === 'clr-enum')
            enums.set(type, prepareNativeJsonEnumConverter(type, encoder));
        else if (type.kind === 'strict-enum')
            strictEnums.set(type, createNativeStrictEnumConverter(type));
        else if (type.kind === 'parse-value-converter') {
            if (type.valueType !== 'reference' || type.handleNull !== false || typeof type.name !== 'string' || !type.name
                || typeof type.converter?.Read !== 'function' || typeof type.converter?.Write !== 'function'
                || !Array.isArray(type.writerOperations?.serializeMembers) || !Array.isArray(type.writerOperations?.directMembers)
                || [...type.writerOperations.serializeMembers, ...type.writerOperations.directMembers].some(name => typeof name !== 'string'))
                throw new TypeError('The original reference-type ParseValue custom converter implementation is required.');
        }
        else if (type.kind === 'array') {
            if (type.clrArray !== undefined && type.clrArray !== true)
                throw new TypeError('A CLR SZArray descriptor requires actual Type.IsSZArray metadata.');
            if (type.clrArray && type.collection !== undefined)
                throw new TypeError('A CLR SZArray descriptor cannot also declare a generic collection.');
            visit(type.element);
        }
        else if (type.kind === 'dictionary')
            visit(type.value);
        else if (type.kind === 'object')
            for (const member of type.members)
                if (member.ignore !== 'always')
                    visit(member.type);
    }
    visit(type);
    return { enums, strictEnums };
}
/** Descriptor-driven System.Text.Json DTO conversion over the shared, lossless lexer. */
export function deserializeNativeJson(text, type, options = 'default') {
    const policy = resolveNativeJsonSerializerPolicy(options);
    const { enums, strictEnums } = prepareConverters(type, policy.encoder);
    validateNativeJsonText(text);
    const stack = [];
    let result = null, skipDepth, errorPath = '$';
    let capture;
    function error(message, path, token, append = false, unsupported = false) {
        const position = nativeJsonPosition(text, token.end);
        if (append)
            message += ` Path: ${path} | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`;
        throw new NativeJsonSerializerError(unsupported ? 'NotSupportedException' : 'JsonException', message, unsupported ? null : path, unsupported ? null : position.lineNumber, unsupported ? null : position.bytePositionInLine);
    }
    function conversion(type, path, token) {
        const frame = stack.at(-1);
        const errorType = frame?.type.kind === 'object' && frame.type.constructorParameters && type.kind !== 'object' && type.kind !== 'array' && type.kind !== 'dictionary' ? frame.type : type;
        return error(`The JSON value could not be converted to ${clrType(errorType)}.`, path, token, true);
    }
    function readString(token, target, path) {
        try {
            return materializeProviderJson(token.value);
        }
        catch {
            return conversion(target, path, token);
        }
    }
    function missingDiscriminator(frame, token) {
        return error(`The JSON payload for polymorphic interface or abstract type '${clrType(frame.type)}' must specify a type discriminator.`, frame.path, token, true, true);
    }
    function finishMetadata(frame, token) {
        if (frame.metadataPending === undefined)
            return;
        const base = frame.type;
        if (base.kind !== 'object' || !base.discriminator)
            return;
        const derived = base.discriminator.types[String(frame.metadataPending)];
        if (!derived)
            error(`Read unrecognized type discriminator id '${frame.metadataPending}'.`, frame.path, token, true);
        frame.type = derived;
        frame.value = objectDefaults(derived);
        delete frame.metadataPending;
    }
    function consume(token) {
        if (capture) {
            if ((token.type === 'EndObject' || token.type === 'EndArray') && token.depth === capture.depth) {
                capture.complete(text.slice(capture.start, token.end), token);
                capture = undefined;
            }
            return;
        }
        if (skipDepth !== undefined) {
            if ((token.type === 'EndObject' || token.type === 'EndArray') && token.depth === skipDepth) {
                skipDepth = undefined;
                errorPath = stack.at(-1)?.path ?? '$';
            }
            return;
        }
        const frame = stack.at(-1);
        if (token.type === 'PropertyName') {
            if (!frame || frame.type.kind !== 'object' && frame.type.kind !== 'dictionary')
                throw new Error('JSON property without an object frame.');
            finishMetadata(frame, token);
            const keyPath = frame.type.kind === 'dictionary' ? frame.dictionaryPath ?? frame.path : frame.path;
            const name = readString(token, frame.type.kind === 'dictionary' ? { kind: 'string' } : frame.type, keyPath), path = propertyPath(frame.path, name);
            errorPath = path;
            if (frame.type.kind === 'dictionary') {
                frame.dictionaryPath = path;
                frame.pending = { type: frame.type.value, dictionaryKey: name, path };
                return;
            }
            const discriminator = frame.type.discriminator;
            if (frame.metadataName && (name === '$id' || name === '$ref' || name === frame.metadataName && frame.ordinaryMemberSeen))
                error('The metadata property is either not supported by the type or is not the first property in the deserialized JSON object.', path, token, true);
            if (name === frame.metadataName) {
                if (frame.metadataSeen)
                    error(`Deserialized object contains a duplicate '${name}' metadata property.`, path, token, true);
                frame.metadataSeen = true;
                frame.pending = { path, metadata: true };
                return;
            }
            if (discriminator)
                missingDiscriminator(frame, token);
            frame.ordinaryMemberSeen = true;
            const normalized = policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(name) : name;
            const member = frame.type.members.find(member => {
                const candidate = memberName(member, policy);
                return (policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(candidate) : candidate) === normalized;
            });
            if (!member && !frame.type.extensionData && (frame.type.disallow ?? policy.unmappedMemberHandling === 'disallow'))
                error(`The JSON property '${name}' could not be mapped to any .NET member contained in type '${frame.type.name}'.`, path, token);
            frame.pending = member && member.ignore !== 'always' && member.readOnly !== true ? { type: member.type, member, path }
                : !member && frame.type.extensionData ? { type: { kind: 'json-element' }, extensionKey: name, path } : { path };
            return;
        }
        if (token.type === 'EndObject' || token.type === 'EndArray') {
            if (!frame)
                throw new Error('JSON end without a frame.');
            errorPath = frame.type.kind === 'dictionary' ? frame.dictionaryPath ?? frame.path : frame.path;
            const completedPath = errorPath;
            finishMetadata(frame, token);
            if (frame.type.kind === 'object') {
                if (frame.type.discriminator)
                    missingDiscriminator(frame, token);
                const missing = frame.type.members.filter(member => member.required && !frame.seen.has(member.name));
                if (missing.length)
                    error(`JSON deserialization for type '${frame.type.name}' was missing required properties including: ${missingPropertyNames(missing, policy)}.`, frame.path, token);
                for (const property of frame.buffered) {
                    try {
                        frame.value[property.member.name] = deserializeNativeJson(property.value.getRawText(), property.member.type, { ...policy, numberHandling: property.member.numberHandling ?? frame.numberHandling });
                    }
                    catch (failure) {
                        if (!(failure instanceof NativeJsonSerializerError) || failure.path === null)
                            throw failure;
                        const path = property.path + failure.path.slice(1);
                        const position = nativeJsonPosition(text, token.end);
                        const message = failure.nativeMessage.replace(/ Path: .*? \| LineNumber: \d+ \| BytePositionInLine: \d+\.$/s, ` Path: ${path} | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`);
                        throw new NativeJsonSerializerError(failure.exceptionType, message, path, position.lineNumber, position.bytePositionInLine);
                    }
                }
            }
            stack.pop();
            frame.assign(frame.value);
            if (!stack.length && frame.type.kind === 'dictionary')
                errorPath = completedPath;
            return;
        }
        if (frame?.pending?.metadata) {
            const { path } = frame.pending;
            delete frame.pending;
            if (token.type !== 'String' && token.type !== 'Number')
                error(`The '$id', '$ref' or '$type' metadata properties must be JSON strings. Current token type is '${token.type}'.`, path, token, true);
            if (token.type === 'String')
                frame.metadataPending = readString(token, frame.type, path);
            else {
                const value = integer(token.value.number, 32, false, false);
                if (value === undefined)
                    conversion(frame.type, path, token);
                frame.metadataPending = Number(value);
            }
            errorPath = frame.path;
            return;
        }
        let numberHandling = policy.numberHandling;
        let target = type, path = '$', assign = (value) => { result = value; };
        if (frame) {
            if (frame.type.kind === 'array') {
                target = frame.type.element;
                numberHandling = frame.numberHandling;
                const values = frame.value;
                path = `${frame.path}[${values.length}]`;
                assign = value => { values.push(value); };
            }
            else {
                const pending = frame.pending;
                delete frame.pending;
                if (!pending?.type) {
                    if (token.type === 'StartObject' || token.type === 'StartArray')
                        skipDepth = token.depth;
                    else
                        errorPath = frame.path;
                    return;
                }
                target = pending.type;
                numberHandling = frame.type.kind === 'dictionary' ? frame.numberHandling : pending.member?.numberHandling ?? (frame.type.kind === 'object' ? frame.type.numberHandling : undefined) ?? policy.numberHandling;
                path = pending.path;
                if (frame.type.kind === 'object' && frame.type.constructorParameters && pending.member?.constructorParameter === false) {
                    target = { kind: 'json-element' };
                    assign = value => { frame.buffered.push({ member: pending.member, path, value: value }); frame.seen.add(pending.member.name); };
                }
                else {
                    assign = value => {
                        if (pending.dictionaryKey !== undefined) {
                            frame.value.set(pending.dictionaryKey, value);
                            return;
                        }
                        const record = frame.value;
                        if (pending.extensionKey !== undefined && frame.type.kind === 'object') {
                            const extras = (record[frame.type.extensionData] ??= new Map());
                            extras.set(pending.extensionKey, value);
                        }
                        else {
                            record[pending.member.name] = value;
                            frame.seen.add(pending.member.name);
                        }
                    };
                }
            }
        }
        const completed = assign;
        assign = value => { completed(value); errorPath = frame?.type.kind === 'array' ? `${frame.path}[${frame.value.length}]` : frame?.type.kind === 'dictionary' ? frame.dictionaryPath ?? frame.path : frame?.path ?? '$'; };
        errorPath = path;
        if (target.kind === 'dictionary')
            checkDictionaryType(target);
        if (token.type === 'Null' && (target.kind === 'object' || target.kind === 'array' || target.kind === 'dictionary' || target.kind === 'string' || target.kind === 'parse-value-converter' || target.nullable)) {
            assign(null);
            return;
        }
        if (target.kind === 'json-element') {
            if (token.type === 'StartObject' || token.type === 'StartArray')
                capture = { depth: token.depth, start: token.start, complete: raw => assign(new NativeJsonElement(raw, { maxDepth: policy.maxDepth })) };
            else
                assign(new NativeJsonElement(text.slice(token.start, token.end), { maxDepth: policy.maxDepth }));
            return;
        }
        if (target.kind === 'parse-value-converter') {
            const converterType = target;
            const read = (raw, endToken) => {
                const document = new NativeJsonDocument(raw, { maxDepth: policy.maxDepth });
                try {
                    assign(converterType.converter.Read(document.rootElement, policy));
                }
                catch (failure) {
                    if (failure instanceof NativeJsonSerializerError && failure.exceptionType === 'JsonException') {
                        const position = nativeJsonPosition(text, endToken.end);
                        // Original ReadCore fills only missing JsonException location properties on the same exception.
                        // Retain its message, identity, inner exception and any already established independent-read path.
                        if (failure.path === null)
                            Object.defineProperty(failure, 'path', { value: path });
                        if (failure.lineNumber === null)
                            Object.defineProperty(failure, 'lineNumber', { value: position.lineNumber });
                        if (failure.bytePositionInLine === null)
                            Object.defineProperty(failure, 'bytePositionInLine', { value: position.bytePositionInLine });
                    }
                    if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource
                        && (failure.exceptionType === 'InvalidOperationException' || failure.exceptionType === 'FormatException'))
                        conversion(converterType, path, endToken);
                    throw failure;
                }
                finally {
                    document.dispose();
                }
            };
            if (token.type === 'StartObject' || token.type === 'StartArray')
                capture = { depth: token.depth, start: token.start, complete: read };
            else
                read(text.slice(token.start, token.end), token);
            return;
        }
        if (target.kind === 'object' || target.kind === 'array' || target.kind === 'dictionary') {
            if (token.type !== (target.kind === 'array' ? 'StartArray' : 'StartObject'))
                conversion(target, path, token);
            stack.push({ type: target, path, value: target.kind === 'object' ? objectDefaults(target) : target.kind === 'dictionary' ? new NativeJsonDictionary(target.value) : [], seen: new Set(), numberHandling: target.kind === 'object' ? target.numberHandling ?? policy.numberHandling : numberHandling, buffered: [], metadataSeen: false, ordinaryMemberSeen: false, ...(target.kind === 'object' && target.discriminator ? { metadataName: target.discriminator.name } : {}), assign });
            if (target.kind === 'array')
                errorPath = `${path}[0]`;
            return;
        }
        if (target.kind === 'clr-enum') {
            const converter = enums.get(target);
            if (!converter.supported)
                error(`The type '${target.name}' is not supported.`, path, token, true, true);
            const value = token.type === 'String' ? converter.readString(readString(token, target, path)) : token.type === 'Number' ? converter.readNumber(token.value.number) : undefined;
            if (value === undefined)
                conversion(target, path, token);
            assign(value);
            return;
        }
        if (target.kind === 'strict-enum') {
            if (token.type !== 'String')
                error(`Expected a supported ${target.enumName} name.`, path, token);
            let name;
            try {
                name = getNativeJsonString(text.slice(token.start, token.stringEnd ?? token.end));
            }
            catch (failure) {
                if (failure instanceof NativeJsonValueError && failure.exceptionType === 'InvalidOperationException' && failure.source === nativeJsonRethrowableExceptionSource)
                    conversion(target, path, token);
                throw failure;
            }
            const value = strictEnums.get(target).readName(name);
            if (value === undefined)
                error(`Expected a supported ${target.enumName} name.`, path, token);
            assign(value);
            return;
        }
        if (target.kind === 'date-time-offset') {
            if (token.type !== 'String')
                conversion(target, path, token);
            let value;
            try {
                value = readNativeJsonDateTimeOffsetToken(text.slice(token.start, token.stringEnd ?? token.end), target.resolveLocalOffset);
            }
            catch (failure) {
                if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource)
                    conversion(target, path, token);
                throw failure;
            }
            if (value === undefined)
                conversion(target, path, token);
            assign(value);
            return;
        }
        if (target.kind === 'enum') {
            if (token.type !== 'String')
                error(`Expected a supported ${target.name.split('.').at(-1)} name.`, path, token);
            const value = readString(token, target, path);
            if (!target.values.includes(value))
                error(`Expected a supported ${target.name.split('.').at(-1)} name.`, path, token);
            assign(value);
            return;
        }
        if (target.kind === 'string') {
            if (token.type !== 'String')
                conversion(target, path, token);
            assign(readString(token, target, path));
            return;
        }
        if (target.kind === 'boolean') {
            if (token.type !== 'True' && token.type !== 'False')
                conversion(target, path, token);
            assign(token.type === 'True');
            return;
        }
        if (target.kind === 'decimal') {
            if (token.type !== 'Number' && !(token.type === 'String' && (numberHandling & 1)))
                conversion(target, path, token);
            const literal = token.type === 'String' ? readString(token, target, path) : token.value.number;
            const value = tryReadNativeJsonDecimal(literal);
            if (value === undefined)
                conversion(target, path, token);
            assign(value);
            return;
        }
        if (target.kind === 'double') {
            const quoted = token.type === 'String';
            if (token.type !== 'Number' && !(quoted && (numberHandling & 5)))
                conversion(target, path, token);
            const literal = quoted ? readString(token, target, path) : token.value.number;
            const number = quoted && !(numberHandling & 1) && !['NaN', 'Infinity', '-Infinity'].includes(literal)
                ? undefined : readNativeDouble(literal, quoted);
            if (number === undefined)
                conversion(target, path, token);
            assign(number);
            return;
        }
        const quoted = token.type === 'String', bits = target.kind === 'int64' ? 64 : 32;
        const numberText = quoted ? readString(token, target, path) : token.type === 'Number' ? token.value.number : '';
        if (token.type !== 'Number' && !(quoted && (numberHandling & 1 || target.longString))) {
            if (target.longString)
                error('Expected an Int64 number or string.', path, token);
            conversion(target, path, token);
        }
        const number = integer(numberText, bits, quoted, target.longString ?? false);
        if (number === undefined) {
            if (quoted && target.longString)
                error('Expected an Int64 number or string.', path, token);
            conversion(target, path, token);
        }
        assign(target.kind === 'int64' ? number : Number(number));
    }
    try {
        scanNativeJson(text, consume, { maxDepth: policy.maxDepth });
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        const message = error.message.replace(' LineNumber:', ` Path: ${errorPath} | LineNumber:`);
        throw new NativeJsonSerializerError('JsonException', message, errorPath, error.lineNumber, error.bytePositionInLine);
    }
    return result;
}
// JsonCollection/Dictionary converters call internal scalar Write directly when number handling is absent.
function directCollectionWrite(type, numberHandling) {
    if (type.kind === 'json-element' || type.kind === 'string' || type.kind === 'boolean' || type.kind === 'clr-enum' || type.kind === 'date-time-offset')
        return true;
    return (type.kind === 'int32' || type.kind === 'int64' || type.kind === 'double' || type.kind === 'decimal') && !type.longString && numberHandling === 0;
}
// Only synchronous custom Write calls share this writer continuation. No task/session state is stored here.
// A stack preserves nested reentry; try/finally restores the previous writer even when a converter throws.
const parseValueConverterWriterContexts = [];
/** Serialize the declared DTO type, preserving member order and its per-member converter policy. */
export function serializeNativeJson(value, type, options = 'default') {
    const policy = resolveNativeJsonSerializerPolicy(options);
    const { enums, strictEnums } = prepareConverters(type, policy.encoder);
    const encoder = policy.encoder;
    const quote = (text) => serializeNativeJsonString(text, encoder);
    function encode(value, type, path, depth = 0, numberHandling = policy.numberHandling, throughConverter = true) {
        if (type.kind === 'dictionary')
            checkDictionaryType(type);
        // TryWrite checks depth before handling CLR null; property nulls bypass TryWrite below.
        if (throughConverter && depth >= policy.maxDepth)
            throw new NativeJsonSerializerError('JsonException', `A possible object cycle was detected. This can either be due to a cycle or if the object depth is larger than the maximum allowed depth of ${policy.maxDepth}. Consider using ReferenceHandler.Preserve on JsonSerializerOptions to support cycles. Path: ${path}.`, path, null, null);
        if (value === null)
            return 'null';
        if (type.kind === 'parse-value-converter') {
            parseValueConverterWriterContexts.push({ path, depth, operations: type.writerOperations });
            try {
                return type.converter.Write(value, policy);
            }
            finally {
                parseValueConverterWriterContexts.pop();
            }
        }
        if (type.kind === 'date-time-offset')
            return writeNativeJsonDateTimeOffset(value);
        if (type.kind === 'decimal')
            return writeNativeJsonDecimal(value, numberHandling);
        if (type.kind === 'clr-enum') {
            const converter = enums.get(type);
            if (!converter.supported)
                throw new NativeJsonSerializerError('NotSupportedException', `The type '${type.name}' is not supported. Path: ${path}.`, path, null, null);
            const encoded = converter.writeValue(value);
            if (encoded === undefined)
                throw new NativeJsonSerializerError('JsonException', `The object or value could not be serialized. Path: ${path}.`, path, null, null);
            return encoded;
        }
        if (type.kind === 'strict-enum') {
            const name = strictEnums.get(type).writeName(value);
            if (name === undefined)
                throw new NativeJsonSerializerError('JsonException', `Unsupported ${type.enumName} value.`, path, null, null);
            return quote(name);
        }
        if (type.kind === 'json-element') {
            try {
                return value.write(encoder, { maxDepth: policy.maxDepth, initialDepth: depth });
            }
            catch (failure) {
                if (!(failure instanceof NativeJsonValueError) || failure.exceptionType !== 'InvalidOperationException' || failure.source !== nativeJsonRethrowableExceptionSource)
                    throw failure;
                throw new NativeJsonSerializerError('JsonException', `The object or value could not be serialized. Path: ${path}.`, path, null, null);
            }
        }
        if (type.kind === 'dictionary') {
            const fields = [];
            for (const [key, item] of value) {
                dictionaryKey(key);
                const name = policy.dictionaryKeyPolicy === 'camel-case' ? nativeCamelCaseName(key) : key;
                // IReadOnlyDictionary uses DictionaryDefaultConverter: every TValue goes through TryWrite.
                const directWrite = type.collection !== 'System.Collections.Generic.IReadOnlyDictionary`2' && directCollectionWrite(type.value, numberHandling);
                fields.push(quote(name) + ':' + encode(item, type.value, path, depth + 1, numberHandling, !directWrite));
            }
            return '{' + fields.join(',') + '}';
        }
        if (type.kind === 'object') {
            const record = value;
            let concrete = type;
            const fields = [];
            if (type.discriminator) {
                const derived = type.discriminator.types[String(record.Type)];
                if (!derived)
                    throw new TypeError('Unknown DTO discriminator.');
                concrete = derived;
                fields.push(quote(type.discriminator.name) + ':' + quote(String(record.Type)));
            }
            numberHandling = concrete.numberHandling ?? policy.numberHandling;
            for (const member of concrete.members) {
                if (member.ignore === 'always')
                    continue;
                const item = record[member.name] === undefined ? member.defaultValue ?? defaultValue(member.type) : record[member.name];
                const ignore = member.ignore ?? (policy.defaultIgnoreCondition === 'when-writing-null' ? 'null' : policy.defaultIgnoreCondition === 'when-writing-default' ? 'default' : 'never');
                if (item === null && (ignore === 'null' || ignore === 'default'))
                    continue;
                if (ignore === 'default' && member.type.kind === 'enum' && !member.type.nullable && member.type.zeroValue === undefined)
                    throw new TypeError('Native enum CLR zero-value metadata is required for ignoring defaults.');
                if (ignore === 'default' && (item === defaultValue(member.type) || member.type.kind === 'json-element' && !member.type.nullable && item instanceof NativeJsonElement && item.isDefaultValue() || member.type.kind === 'date-time-offset' && !member.type.nullable && item instanceof NativeJsonDateTimeOffsetValue && item.isDefaultValue() || member.type.kind === 'decimal' && !member.type.nullable && item instanceof NativeJsonDecimalValue && item.isDefaultValue()))
                    continue;
                const writer = parseValueConverterWriterContexts.at(-1), operations = writer?.depth === depth ? writer.operations : undefined;
                // Source custom WriteProperty calls Serialize(writer, value), including non-ignored nulls;
                // direct WriteNumber calls do not pass through a scalar converter's TryWrite depth check.
                const serializeMember = operations?.serializeMembers.includes(member.name) ?? false;
                const directMember = operations?.directMembers.includes(member.name) ?? false;
                const text = item === null && !serializeMember ? 'null' : encode(item, member.type, propertyPath(path, member.name), depth + 1, member.numberHandling ?? numberHandling, !directMember);
                fields.push(quote(memberName(member, policy)) + ':' + text);
            }
            if (concrete.extensionData && record[concrete.extensionData] != null)
                for (const [name, item] of record[concrete.extensionData])
                    fields.push(quote(name) + ':' + encode(item, { kind: 'json-element' }, propertyPath(path, concrete.extensionData), depth + 1, policy.numberHandling, false));
            return '{' + fields.join(',') + '}';
        }
        // The original WriteStack reports member names without array indices; ReadStack retains indices.
        if (type.kind === 'array')
            return '[' + value.map(item => encode(item, type.element, path, depth + 1, numberHandling, !directCollectionWrite(type.element, numberHandling))).join(',') + ']';
        if (type.kind === 'int32' || type.kind === 'int64')
            return type.longString ? quote(String(value)) : numberHandling & 2 ? '"' + String(value) + '"' : String(value);
        if (type.kind === 'double') {
            const number = value;
            if (!Number.isFinite(number) && (numberHandling & 6))
                return '"' + (Number.isNaN(number) ? 'NaN' : number < 0 ? '-Infinity' : 'Infinity') + '"';
            const text = writeNativeDouble(number);
            return numberHandling & 2 ? '"' + text + '"' : text;
        }
        if (type.kind === 'enum' && !type.values.includes(value))
            throw new NativeJsonSerializerError('JsonException', `Unsupported ${type.name.split('.').at(-1)} value.`, path, null, null);
        return typeof value === 'string' ? quote(value) : String(value);
    }
    const writer = parseValueConverterWriterContexts.at(-1);
    return encode(value, type, writer?.path ?? '$', writer?.depth ?? 0);
}
function readNativeDouble(text, quoted) {
    if (quoted && ['NaN', 'Infinity', '-Infinity'].includes(text))
        return text === 'NaN' ? NaN : text === 'Infinity' ? Infinity : -Infinity;
    if (!/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(text))
        return undefined;
    const value = Number(text);
    return quoted && !Number.isFinite(value) ? undefined : value;
}
function writeNativeDouble(value) {
    if (!Number.isFinite(value))
        throw new NativeJsonSerializerError('ArgumentException', ".NET number values such as positive and negative infinity cannot be written as valid JSON. To make it work when using 'JsonSerializer', consider specifying 'JsonNumberHandling.AllowNamedFloatingPointLiterals' (see https://learn.microsoft.com/dotnet/api/system.text.json.serialization.jsonnumberhandling).", null, null, null);
    if (Object.is(value, -0))
        return '-0';
    const sign = value < 0 ? '-' : '', parts = Math.abs(value).toString().split(/[eE]/), mantissa = parts[0];
    const point = mantissa.indexOf('.'), raw = mantissa.replace('.', ''), first = raw.search(/[1-9]/);
    if (first < 0)
        return '0';
    const exponent = (point < 0 ? raw.length : point) - first - 1 + Number(parts[1] ?? 0), digits = raw.slice(first).replace(/0+$/, '');
    if (exponent < -4 || exponent >= 17)
        return sign + digits[0] + (digits.length > 1 ? '.' + digits.slice(1) : '') + 'E' + (exponent < 0 ? '-' : '+') + Math.abs(exponent).toString().padStart(2, '0');
    const decimal = exponent + 1;
    return sign + (decimal <= 0 ? '0.' + '0'.repeat(-decimal) + digits : decimal >= digits.length ? digits + '0'.repeat(decimal - digits.length) : digits.slice(0, decimal) + '.' + digits.slice(decimal));
}
