// EnumConverter<T>, dotnet/runtime v10, .NET Foundation MIT.
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonValueError, serializeNativeJsonString } from '../contracts/provider-json.js';
import { nativeCamelCaseName } from './native-json-naming.js';
const integerTypes = { sbyte: { bits: 8, signed: true }, byte: { bits: 8, signed: false }, int16: { bits: 16, signed: true }, uint16: { bits: 16, signed: false }, int32: { bits: 32, signed: true }, uint32: { bits: 32, signed: false }, int64: { bits: 64, signed: true }, uint64: { bits: 64, signed: false } };
const converters = new WeakMap();
/** One converter per fixed CLR descriptor and serializer encoder, matching cached type metadata. */
export function prepareNativeJsonEnumConverter(type, encoder) {
    let byEncoder = converters.get(type);
    if (!byEncoder) {
        byEncoder = new Map();
        converters.set(type, byEncoder);
    }
    let converter = byEncoder.get(encoder);
    if (!converter) {
        converter = new NativeJsonEnumConverter(type, encoder);
        byEncoder.set(encoder, converter);
    }
    return converter;
}
function populationCount(value) { let count = 0; while (value) {
    value &= value - 1n;
    count++;
} return count; }
function convertedName(name, policy) { return policy === 'none' ? name : policy === 'camel-case' ? nativeCamelCaseName(name) : policy(name); }
function trimStart(value) { let at = 0; while (at < value.length && isBuilderWhitespace(value[at]))
    at++; return value.slice(at); }
function trimEnd(value) { let at = value.length; while (at > 0 && isBuilderWhitespace(value[at - 1]))
    at--; return value.slice(0, at); }
export class NativeJsonEnumConverter {
    supported;
    #enumName;
    #flags;
    #encoder;
    #range;
    #fields = [];
    #index = new Map();
    #writeCache = new Map();
    #readCache = new Map();
    #allowStrings;
    #allowNumbers;
    #namingPolicy;
    constructor(type, encoder) {
        this.#enumName = type.enumName;
        this.#flags = type.flags;
        this.#encoder = encoder;
        this.#range = typeof type.underlying === 'string' ? integerTypes[type.underlying] : undefined;
        this.supported = this.#range !== undefined;
        this.#allowStrings = type.converter.allowStrings;
        this.#allowNumbers = type.converter.allowNumbers;
        this.#namingPolicy = type.converter.namingPolicy;
        if (!this.supported)
            return;
        const fields = type.fields.map(field => {
            if (typeof field.value !== 'bigint' || !this.#inRange(field.value))
                throw new TypeError('Actual CLR enum underlying values are required.');
            const attribute = Object.prototype.hasOwnProperty.call(field, 'attributeName');
            const kind = attribute ? 'attribute' : this.#namingPolicy === 'none' ? 'default' : 'policy';
            const originalName = attribute ? field.attributeName : field.name;
            const jsonName = this.#resolveName(originalName, this.#namingPolicy, kind);
            return { key: BigInt.asUintN(64, field.value), kind, originalName: originalName, jsonName };
        });
        if (type.flags)
            fields.sort((left, right) => populationCount(right.key) - populationCount(left.key));
        this.#fields.push(...fields);
        for (const field of fields) {
            this.#addField(field);
            if (!this.#writeCache.has(field.key))
                this.#writeCache.set(field.key, serializeNativeJsonString(field.jsonName, encoder));
            if (!this.#readCache.has(field.jsonName))
                this.#readCache.set(field.jsonName, field.key);
        }
        if (this.#namingPolicy !== 'none')
            for (const field of fields)
                if (field.kind === 'policy')
                    this.#addField({ ...field, kind: 'default', jsonName: field.originalName });
    }
    #resolveName(name, policy, kind) {
        const jsonName = kind === 'attribute' ? name : name == null ? name : convertedName(name, policy);
        if (jsonName != null && typeof jsonName !== 'string')
            throw new TypeError('A code-side enum naming policy must return a CLR string or null.');
        if (!jsonName || isBuilderWhitespace(jsonName[0]) || isBuilderWhitespace(jsonName.at(-1)) || this.#flags && jsonName.includes(','))
            throw new NativeJsonValueError('InvalidOperationException', `Enum type '${this.#enumName}' uses unsupported identifier '${jsonName ?? ''}'. It must not be null, empty, or containing leading or trailing whitespace. Flags enums must additionally not contain commas.`);
        return jsonName;
    }
    #addField(field) {
        const key = ordinalIgnoreCaseKey(field.jsonName), first = this.#index.get(key);
        if (!first) {
            this.#index.set(key, field);
            return;
        }
        const conflicts = (current) => current.kind === 'default' || field.kind !== 'default' && current.jsonName === field.jsonName;
        if (conflicts(first) || first.conflicts?.some(conflicts))
            return;
        (first.conflicts ??= []).push(field);
    }
    #inRange(value) {
        const range = this.#range;
        return range.signed ? value >= -(1n << BigInt(range.bits - 1)) && value < (1n << BigInt(range.bits - 1)) : value >= 0n && value < (1n << BigInt(range.bits));
    }
    #value(key) { return this.#range.signed ? BigInt.asIntN(this.#range.bits, key) : BigInt.asUintN(this.#range.bits, key); }
    readNumber(text) {
        if (!this.supported || !this.#allowNumbers || !/^(-?[0-9]+)$/.test(text) || !this.#range.signed && text.startsWith('-'))
            return undefined;
        const value = BigInt(text);
        return this.#inRange(value) ? value : undefined;
    }
    readString(text) { return this.#allowStrings ? this.readPropertyName(text) : undefined; }
    /** ReadAsPropertyNameCore ignores DictionaryKeyPolicy and does not require AllowStrings. */
    readPropertyName(text) {
        if (!this.supported)
            return undefined;
        const source = trimBuilderWhitespace(text), cached = this.#readCache.get(source);
        if (cached !== undefined)
            return this.#value(cached);
        let value;
        // IntegerRegex is ^\s*(?:\+|\-)?[0-9]+\s*$; the Source trims the same whitespace first.
        if (/^[+-]?[0-9]+$/.test(source)) {
            if (this.#allowNumbers) {
                const number = BigInt(source);
                if (this.#inRange(number))
                    value = number;
            }
        }
        else {
            let rest = source, key = 0n;
            do {
                const comma = rest.indexOf(','), next = comma < 0 ? rest : trimEnd(rest.slice(0, comma));
                rest = comma < 0 ? '' : trimStart(rest.slice(comma + 1));
                const first = this.#index.get(ordinalIgnoreCaseKey(next));
                const match = first && (first.kind === 'default' || first.jsonName === next ? first : first.conflicts?.find(field => field.kind === 'default' || field.jsonName === next));
                if (!match)
                    return undefined;
                key |= match.key;
                if (!rest) {
                    value = this.#value(key);
                    break;
                }
            } while (rest);
        }
        if (value !== undefined && this.#readCache.size < 64)
            this.#readCache.set(source, BigInt.asUintN(64, value));
        return value;
    }
    #defined(key) {
        if (!this.#flags)
            return this.#fields.some(field => field.key === key);
        let remaining = key;
        for (const field of this.#fields)
            if (field.key === 0n ? key === 0n : (remaining & field.key) === field.key) {
                remaining &= ~field.key;
                if (remaining === 0n)
                    return true;
            }
        return false;
    }
    #format(key, policy) {
        if (!this.#flags) {
            const field = this.#fields.find(field => field.key === key);
            return this.#resolveName(field.originalName, policy, field.kind);
        }
        let remaining = key;
        const names = [];
        for (const field of this.#fields)
            if (field.key === 0n ? key === 0n : (remaining & field.key) === field.key) {
                remaining &= ~field.key;
                names.push(policy === 'none' ? field.jsonName : this.#resolveName(field.originalName, policy, field.kind));
                if (remaining === 0n)
                    break;
            }
        return names.join(', ');
    }
    #checkedValue(value) { if (typeof value !== 'bigint' || !this.#inRange(value))
        throw new TypeError('A CLR enum value with its declared underlying range is required.'); return BigInt.asUintN(64, value); }
    writeValue(value) {
        if (!this.supported)
            return undefined;
        const key = this.#checkedValue(value);
        if (this.#allowStrings) {
            const cached = this.#writeCache.get(key);
            if (cached !== undefined)
                return cached;
            if (this.#defined(key)) {
                const encoded = serializeNativeJsonString(this.#format(key, 'none'), this.#encoder);
                if (this.#writeCache.size < 64)
                    this.#writeCache.set(key, encoded);
                return encoded;
            }
        }
        return this.#allowNumbers ? value.toString() : undefined;
    }
    /** Encoded JSON property name, including quotes; undefined enum keys remain numeric property names. */
    writePropertyName(value, dictionaryKeyPolicy = 'none') {
        if (!this.supported)
            return undefined;
        const key = this.#checkedValue(value), policy = dictionaryKeyPolicy === this.#namingPolicy ? 'none' : dictionaryKeyPolicy;
        if (policy === 'none') {
            const cached = this.#writeCache.get(key);
            if (cached !== undefined)
                return cached;
        }
        if (this.#defined(key)) {
            const encoded = serializeNativeJsonString(this.#format(key, policy), this.#encoder);
            if (policy === 'none' && this.#writeCache.size < 64)
                this.#writeCache.set(key, encoded);
            return encoded;
        }
        return serializeNativeJsonString(value.toString(), this.#encoder);
    }
    /** BCL GetSchema ignores number handling and the integer component when strings are enabled. */
    getSchema(_numberHandling = 0) {
        if (!this.supported)
            return undefined;
        if (!this.#allowStrings)
            return { type: 'integer' };
        return this.#flags ? { type: 'string' } : { enum: this.#fields.map(field => field.jsonName) };
    }
}
