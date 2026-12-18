import { hasNativeFormText } from './native-text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export class FormMutationError extends Error {
    code;
    details;
    constructor(message, code, details, detailsRaw) {
        super(message);
        this.code = code;
        this.details = details;
        if (detailsRaw !== undefined)
            Object.defineProperty(this, 'detailsRaw', { value: detailsRaw, enumerable: false });
    }
}
export function requireFormMutation(condition, message) {
    if (!condition)
        throw new FormMutationError(message);
}
function formPointerSegments(pointer) {
    requireFormMutation(hasNativeFormText(pointer) && pointer.startsWith('/') && !pointer.split('/').slice(1).some(key => !key), `'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`);
    return pointer.slice(1).split('/').map(key => key.replace(/~1/g, '/').replace(/~0/g, '~'));
}
function formPointerParent(value, parts) {
    let current = value;
    for (const key of parts.slice(0, -1)) {
        current[key] ??= {};
        if (!record(current[key]))
            throw new Error("The node must be of type 'JsonObject'.");
        current = current[key];
    }
    return { parent: current, key: parts.at(-1) };
}
export function formPointerSet(value, pointer, replacement) {
    const parts = formPointerSegments(pointer);
    requireFormMutation(replacement !== null, 'JSON Pointer value must be valid JSON.');
    const { parent, key } = formPointerParent(value, parts);
    parent[key] = structuredClone(replacement);
}
/** Native JsonNode overload validates the path before dereferencing its nullable value. */
export function formPointerSetNode(value, pointer, replacement) {
    const { parent, key } = formPointerParent(value, formPointerSegments(pointer));
    requireFormMutation(replacement !== null, 'Object reference not set to an instance of an object.');
    parent[key] = structuredClone(replacement);
}
