import { assertJson, ProtocolError, requireValue } from './values.js';
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => Object.hasOwn(value, key) ? value[key] : undefined;
/** Read an existing value without creating intermediate properties. */
export function readJsonPointer(root, pointer) {
    requireValue(pointer.startsWith('/') && !/~(?![01])/.test(pointer), 'InvalidJsonPointer', pointer);
    let value = root;
    for (const token of pointer.slice(1).split('/')) {
        const key = token.replace(/~1/g, '/').replace(/~0/g, '~');
        if (isObject(value))
            value = own(value, key);
        else if (Array.isArray(value) && /^(0|[1-9]\d*)$/.test(key))
            value = value[Number(key)];
        else
            return undefined;
    }
    return value;
}
/** Protocol JSON property navigation only; source discovery and target suitability belong to Core. */
export function resolveJsonProperty(definition, pointer, label = 'JSON property', errorCode = 'InvalidJsonPointer') {
    assertJson(definition);
    const fail = (message) => { throw new ProtocolError(errorCode, message); };
    if (!pointer.startsWith('/') || pointer.slice(1).split('/').some(segment => !segment))
        fail(`'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`);
    if (/~(?![01])/.test(pointer))
        fail('Invalid JSON Pointer escape.');
    const root = structuredClone(definition);
    const segments = pointer.slice(1).split('/').map(segment => segment.replace(/~1/g, '/').replace(/~0/g, '~'));
    const ancestors = [];
    let current = root;
    for (let index = 0; index < segments.length; index++) {
        if (isObject(current))
            ancestors.push(current);
        if (index === segments.length - 1)
            break;
        const key = segments[index];
        if (isObject(current)) {
            if (own(current, key) == null)
                Object.defineProperty(current, key, { value: {}, enumerable: true, writable: true, configurable: true });
            current = own(current, key);
        }
        else if (Array.isArray(current) && /^\s*[+-]?\d+\s*$/.test(key)) {
            const position = Number(key);
            if (position < 0 || position > 2147483647 || position >= current.length)
                fail(`The ${label} parent path does not exist.`);
            current = current[position];
        }
        else
            fail(`The ${label} parent path does not exist.`);
    }
    if (!isObject(current))
        return fail(`A ${label} must be an object property.`);
    const property = segments.at(-1);
    return { root, parent: current, property, ancestors, current: own(current, property) ?? [] };
}
