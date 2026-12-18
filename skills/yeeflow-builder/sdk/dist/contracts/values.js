export const PROTOCOL_VERSION = '1.0';
export const SDK_VERSION = '0.1.0';
export class ProtocolError extends Error {
    code;
    path;
    constructor(code, path) {
        super(`${code}: ${path}`);
        this.code = code;
        this.path = path;
    }
}
export function requireValue(condition, code, path) {
    if (!condition)
        throw new ProtocolError(code, path);
}
/** C# long: positive decimal, canonical spelling; never convert through a JS number. */
export function int64(value, path = 'id') {
    requireValue(typeof value === 'string' && /^[1-9]\d*$/.test(value), 'InvalidInt64', path);
    requireValue(value.length <= 19 && BigInt(value) <= 9223372036854775807n, 'InvalidInt64', path);
    return value;
}
export function sha256(value, path = 'hash') {
    requireValue(typeof value === 'string' && /^[a-f0-9]{64}$/.test(value), 'InvalidHash', path);
    return value;
}
// Persisted object plans used SHA-256 filenames in earlier releases.
export function objectPlanId(value) {
    requireValue(typeof value === 'string' && /^(?:plan-[a-z0-9_-]{1,64}-[1-9][0-9]*|[a-f0-9]{64})$/.test(value), 'InvalidObjectPlanId', 'planId');
    return value;
}
export function text(value, path) {
    requireValue(typeof value === 'string' && value.length > 0, 'InvalidString', path);
    return value;
}
export function object(value, path) {
    requireValue(value !== null && typeof value === 'object' && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype, 'InvalidObject', path);
    return value;
}
export function exact(value, required, optional, path) {
    const record = object(value, path);
    for (const key of Object.keys(record))
        requireValue(required.includes(key) || optional.includes(key), 'UnknownField', `${path}.${key}`);
    for (const key of required)
        requireValue(Object.hasOwn(record, key), 'MissingField', `${path}.${key}`);
    return record;
}
/** The envelope is strict; business extensions remain JSON and are domain-validated separately. */
export function assertJson(value, path = '$', active = new Set()) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean')
        return;
    if (typeof value === 'number') {
        requireValue(Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value)), 'UnsafeNumber', path);
        return;
    }
    requireValue(typeof value === 'object' && value !== null && !active.has(value), 'InvalidJson', path);
    active.add(value);
    if (Array.isArray(value))
        value.forEach((item, index) => assertJson(item, `${path}[${index}]`, active));
    else
        for (const [key, item] of Object.entries(object(value, path))) {
            requireValue(!['__proto__', 'constructor', 'prototype'].includes(key), 'UnsafeKey', path);
            assertJson(item, `${path}.${key}`, active);
        }
    active.delete(value);
}
export function canonicalJson(value) {
    assertJson(value);
    const encode = (v) => Array.isArray(v) ? `[${v.map(encode).join(',')}]`
        : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${encode(v[k])}`).join(',')}}`
            : JSON.stringify(v);
    return encode(value);
}
export function deepFreeze(value) {
    if (value !== null && typeof value === 'object') {
        for (const item of Object.values(value))
            deepFreeze(item);
        Object.freeze(value);
    }
    return value;
}
