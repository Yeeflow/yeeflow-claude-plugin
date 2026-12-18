import { parseNativeJson, serializeProviderJsonNode, materializeProviderJson, validateNativeJsonText } from '../contracts/provider-json.js';
import { NativeJsonElement } from './native-json-element.js';
const numberTokens = new WeakMap();
const properties = new WeakMap();
const rawElements = new WeakMap();
const stringElements = new WeakMap();
class NativeString {
    constructor(element) {
        stringElements.set(this, element);
        Object.defineProperty(this, Symbol.toPrimitive, { value: () => element.getString() });
    }
}
export const nativeIsString = (value) => typeof value === 'string'
    || value !== null && typeof value === 'object' && stringElements.has(value);
class NativeNumber {
    constructor(text) { numberTokens.set(this, text); }
}
export const nativeNumber = (value) => typeof value === 'number'
    || value !== null && typeof value === 'object' && numberTokens.has(value);
export const nativeRecord = (value) => value !== null
    && typeof value === 'object' && !Array.isArray(value) && !nativeNumber(value) && !nativeIsString(value);
export const nativeNumberText = (value) => typeof value === 'number' ? JSON.stringify(value) : numberTokens.get(value);
export const nativeEntries = (value) => properties.has(value) ? properties.get(value).map(([name, child]) => [name, child]) : Object.entries(value);
export const nativeKeys = (value) => nativeEntries(value).map(([key]) => key);
export const nativePropertyCount = (value) => properties.has(value) ? properties.get(value).length : Object.keys(value).length;
export const nativeHasOwn = (value, name) => rawElements.has(value)
    ? rawElements.get(value).tryGetProperty(name) !== undefined : Object.hasOwn(value, name);
export function nativeFirstProperty(value, name) {
    for (const entry of properties.get(value) ?? Object.entries(value))
        if (entry[0] === name)
            return entry[1];
    return undefined;
}
export function nativeProperty(value, name) {
    if (rawElements.has(value) && !rawElements.get(value).tryGetProperty(name))
        return undefined;
    return value[name];
}
export function nativeValue(node) {
    if (node === null || typeof node !== 'object')
        return node;
    if (Array.isArray(node))
        return node.map(nativeValue);
    if ('number' in node)
        return new NativeNumber(node.number);
    const entries = node.properties.map(([key, value]) => [key, nativeValue(value)]);
    const value = Object.fromEntries(entries);
    properties.set(value, entries);
    return value;
}
function rawValue(node, element) {
    if (typeof node === 'string')
        return new NativeString(element);
    if (node === null || typeof node !== 'object')
        return node;
    if (Array.isArray(node)) {
        const children = [...element.enumerateArray()];
        return node.map((child, index) => rawValue(child, children[index]));
    }
    if ('number' in node)
        return new NativeNumber(node.number);
    const children = [...element.enumerateObject()];
    const entries = node.properties.map(([name, child], index) => [name, rawValue(child, children[index].value)]);
    const value = Object.fromEntries(entries);
    const lazyEntries = entries.map((entry, index) => {
        const lazy = [...entry];
        Object.defineProperty(lazy, '0', { get: () => children[index].name });
        return lazy;
    });
    properties.set(value, lazyEntries);
    rawElements.set(value, element);
    return value;
}
export function readNativeValue(text) {
    // JsonDocument.Parse(string) transcodes strictly, before its UTF-8 reader examines grammar.
    validateNativeJsonText(text);
    return rawValue(parseNativeJson(text), new NativeJsonElement(text));
}
export function nativeString(value) {
    if (typeof value !== 'string')
        return stringElements.get(value).getString();
    materializeProviderJson(value);
    return value;
}
export function nativeValueText(value) {
    if (nativeNumber(value))
        return nativeNumberText(value);
    if (Array.isArray(value))
        return '[' + value.map(nativeValueText).join(',') + ']';
    if (nativeRecord(value))
        return '{' + nativeEntries(value).map(([key, child]) => nativeValueText(key) + ':' + nativeValueText(child)).join(',') + '}';
    if (nativeIsString(value))
        return serializeProviderJsonNode(nativeString(value));
    return value === null ? 'null' : value ? 'true' : 'false';
}
export function cloneNativeValue(value) {
    if (typeof value === 'number')
        return value;
    if (nativeNumber(value))
        return new NativeNumber(nativeNumberText(value));
    if (nativeIsString(value))
        return typeof value === 'string' ? value : new NativeString(stringElements.get(value).clone());
    if (Array.isArray(value))
        return value.map(cloneNativeValue);
    if (!nativeRecord(value))
        return value;
    if (rawElements.has(value))
        return readNativeValue(rawElements.get(value).getRawText());
    const entries = nativeEntries(value).map(([key, child]) => [key, cloneNativeValue(child)]);
    const result = Object.fromEntries(entries);
    properties.set(result, entries);
    return result;
}
function exponent(text) {
    let value = 0;
    for (const digit of text.replace(/^[+-]/, ''))
        value = (value * 10 + Number(digit)) | 0;
    return text.startsWith('-') ? -value | 0 : value;
}
function normalized(text) {
    const negative = text.startsWith('-'), parts = text.replace(/^-/, '').split(/[eE]/);
    const mantissa = parts[0], point = mantissa.indexOf('.'), digits = mantissa.replace('.', '');
    const first = digits.search(/[1-9]/);
    if (first < 0)
        return { negative: false, digits: '', exponent: 0 };
    return { negative, digits: digits.slice(first).replace(/0+$/, ''),
        exponent: ((point < 0 ? digits.length : point) - first - 1 + exponent(parts[1] ?? '0')) | 0 };
}
export function nativeNumberCompare(a, b) {
    const left = normalized(nativeNumberText(a)), right = normalized(nativeNumberText(b));
    if (!left.digits && !right.digits)
        return 0;
    if (!left.digits)
        return right.negative ? 1 : -1;
    if (!right.digits)
        return left.negative ? -1 : 1;
    if (left.negative !== right.negative)
        return left.negative ? -1 : 1;
    const sign = left.negative ? -1 : 1;
    if (left.exponent !== right.exponent)
        return (left.exponent > right.exponent ? 1 : -1) * sign;
    return (left.digits > right.digits ? 1 : left.digits < right.digits ? -1 : 0) * sign;
}
export function nativeIsInteger(value) {
    const text = nativeNumberText(value), parts = text.split(/[eE]/), mantissa = parts[0], exp = exponent(parts[1] ?? '0');
    const point = mantissa.indexOf('.');
    if (point < 0)
        return exp >= 0;
    if (exp >= mantissa.length - point - 1)
        return true;
    // Source checks only the remaining fractional digits, even for a negative exponent.
    const start = Math.max(point + 1, (point + 1 + exp) | 0);
    return /^0*$/.test(mantissa.slice(start));
}
function modularPower(base, power, modulus) {
    let result = 1n;
    while (power > 0) {
        if (power % 2)
            result = result * base % modulus;
        base = base * base % modulus;
        power = Math.floor(power / 2);
    }
    return result;
}
export function nativeDivides(value, divisor) {
    const a = normalized(nativeNumberText(value)), b = normalized(nativeNumberText(divisor));
    if (!b.digits)
        return false;
    if (!a.digits)
        return true;
    const shift = ((b.digits.length - 1 - b.exponent) - (a.digits.length - 1 - a.exponent)) | 0;
    if (shift < 0)
        return false; // Normalization removes trailing zeros, so a larger divisor scale cannot divide a.
    const modulus = BigInt(b.digits);
    return BigInt(a.digits) * modularPower(10n, shift, modulus) % modulus === 0n;
}
export function nativeCounter(value) {
    const numeric = Number(nativeNumberText(value));
    if (numeric >= 9223372036854775807)
        return 9223372036854775807n;
    if (numeric <= -9223372036854775808)
        return -9223372036854775808n;
    return BigInt(Math.trunc(numeric));
}
export class NativeNumberValueError extends Error {
    exceptionType = 'FormatException';
    nativeMessage = this.message;
    constructor() { super('One of the identified items was in an invalid format.'); }
}
function decimal(value) {
    const text = nativeNumberText(value), parts = text.replace(/^-/, '').split(/[eE]/), mantissa = parts[0];
    const point = mantissa.indexOf('.'), digits = mantissa.replace('.', '').replace(/^0+/, '') || '0';
    if (digits === '0')
        return 0n;
    const exp = BigInt(parts[1] ?? '0') - BigInt(point < 0 ? 0 : mantissa.length - point - 1);
    const magnitude = BigInt(digits.length) + exp;
    if (magnitude > 29n)
        throw new NativeNumberValueError();
    if (magnitude < -28n)
        return 0n;
    const maximum = 79228162514264337593543950335n;
    const [integral, fractional = ''] = mantissa.split('.');
    // Utf8Parser marks the 30th digit as tail even when it remains in its buffer; it affects midpoint rounding.
    const hasNonZeroTail = /[1-9]/.test((integral.replace(/^0+/, '') + fractional).slice(29));
    for (let scale = Math.min(28, Math.max(0, Number(-exp))); scale >= 0; scale--) {
        const shift = exp + BigInt(scale);
        let coefficient;
        if (shift >= 0)
            coefficient = BigInt(digits) * 10n ** shift;
        else {
            const divisor = 10n ** -shift, raw = BigInt(digits), remainder = raw % divisor;
            coefficient = raw / divisor;
            if (remainder * 2n > divisor || remainder * 2n === divisor && (coefficient % 2n === 1n || hasNonZeroTail))
                coefficient++;
        }
        if (coefficient <= maximum)
            return coefficient * 10n ** BigInt(28 - scale) * (text.startsWith('-') ? -1n : 1n);
    }
    throw new NativeNumberValueError();
}
export function nativeEquivalent(a, b) {
    if (nativeNumber(a) || nativeNumber(b))
        return nativeNumber(a) && nativeNumber(b) && decimal(a) === decimal(b);
    if (Array.isArray(a) || Array.isArray(b))
        return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, i) => nativeEquivalent(value, b[i]));
    if (nativeRecord(a) || nativeRecord(b)) {
        if (!nativeRecord(a) || !nativeRecord(b))
            return false;
        if (nativePropertyCount(a) !== nativePropertyCount(b))
            return false;
        const left = nativeEntries(a), right = nativeEntries(b);
        const groups = new Map();
        for (const [key, value] of [...left, ...right])
            groups.set(key, [...groups.get(key) ?? [], value]);
        return [...groups.values()].every(group => group.length === 2 && nativeEquivalent(group[0], group[1]));
    }
    if (nativeIsString(a) || nativeIsString(b))
        return nativeIsString(a) && nativeIsString(b) && nativeString(a) === nativeString(b);
    if (typeof a !== typeof b || a === null || b === null)
        return a === b;
    return a === b;
}
function equalityBucket(value) {
    if (nativeRecord(value))
        return '{' + nativeEntries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
            .map(([key, child]) => JSON.stringify(key) + ':' + equalityBucket(child)).join(',') + '}';
    if (Array.isArray(value))
        return '[' + value.map(equalityBucket).join(',') + ']';
    return nativeValueText(value);
}
export function nativeDuplicates(items) {
    const seen = new Map(), result = [];
    for (const [index, value] of items.entries()) {
        // UniqueItems uses decimal hashing only for top-level numbers; nested numbers retain raw-text hashing.
        const key = nativeNumber(value) ? 'decimal:' + decimal(value) : equalityBucket(value);
        const entries = seen.get(key) ?? [], match = entries.find(entry => nativeEquivalent(entry.value, value));
        if (match)
            result.push(`(${match.index},${index})`);
        else {
            entries.push({ value, index });
            seen.set(key, entries);
        }
    }
    return result;
}
