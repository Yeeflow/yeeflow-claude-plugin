import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode } from '../../native-json-node.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
// These maps contain view identities only. Every field and child stays in the
// canonical DOM; neither a dictionary nor an array of children is cached here.
const views = new WeakMap();
const nodes = new WeakMap();
export function nativeFormDomNode(view) {
    return view !== null && typeof view === 'object' ? nodes.get(view) : undefined;
}
/** Explicit compatibility import. It never infers a CLR JsonValue type. */
export function nativeFormImportDom(value, context) {
    if (value === null)
        return null;
    const existing = nativeFormDomNode(value);
    if (existing)
        return existing;
    if (value instanceof NativeJsonElement)
        return NativeJsonDomNode.fromElement(value, undefined, context);
    if (value instanceof Map) {
        const node = new NativeJsonDomObject(undefined, undefined, context);
        for (const [key, child] of value)
            node.add(key, nativeFormImportDom(child, context));
        return node;
    }
    if (Array.isArray(value))
        return new NativeJsonDomArray(value.map(child => nativeFormImportDom(child, context)), undefined, context);
    throw new TypeError('A native Form JSON node is required.');
}
class ObjectView extends Map {
    #node;
    constructor(node) { super(); this.#node = node; }
    get size() { return this.#node.count; }
    get(key) {
        const result = this.#node.tryGetPropertyValue(key);
        return result.found ? nativeFormDomView(result.value) : undefined;
    }
    set(key, value) {
        this.#node.set(key, nativeFormImportDom(value, this.#node.hashContext));
        return this;
    }
    has(key) { return this.#node.containsKey(key); }
    delete(key) { return this.#node.remove(key); }
    clear() { this.#node.clear(); }
    *entries() {
        for (const [key, value] of this.#node)
            yield [key, nativeFormDomView(value)];
    }
    *keys() { yield* this.#node.keys; }
    *values() { for (const value of this.#node.values)
        yield nativeFormDomView(value); }
    [Symbol.iterator]() { return this.entries(); }
    forEach(callback, thisArg) {
        for (const [key, value] of this)
            callback.call(thisArg, value, key, this);
    }
}
const arrayIndex = (key) => typeof key === 'string' && /^(0|[1-9][0-9]*)$/.test(key)
    && Number(key) < 4294967295 ? Number(key) : undefined;
const integer = (value) => Number.isNaN(value) || value === 0 ? 0 : Math.trunc(value);
function arrayView(node) {
    const target = [];
    const values = function* () { for (const child of node)
        yield nativeFormDomView(child); };
    const splice = function (start, deleteCount, ...items) {
        const length = node.count, offset = integer(Number(start));
        const index = offset < 0 ? Math.max(length + offset, 0) : Math.min(offset, length);
        const count = arguments.length < 2 ? length - index : Math.min(Math.max(integer(Number(deleteCount)), 0), length - index);
        const removed = node.toArray().slice(index, index + count).map(nativeFormDomView);
        node.removeRange(index, count);
        for (let at = 0; at < items.length; at++)
            node.insert(index + at, nativeFormImportDom(items[at], node.hashContext));
        return removed;
    };
    return new Proxy(target, {
        get(array, key, receiver) {
            const index = arrayIndex(key);
            if (index !== undefined)
                return index < node.count ? nativeFormDomView(node.getAt(index)) : undefined;
            if (key === 'length')
                return node.count;
            if (key === Symbol.iterator || key === 'values')
                return values;
            if (key === 'splice')
                return splice;
            if (key === 'push')
                return (...items) => { for (const item of items)
                    node.add(nativeFormImportDom(item, node.hashContext)); return node.count; };
            if (key === 'unshift')
                return (...items) => { splice(0, 0, ...items); return node.count; };
            if (key === 'pop')
                return () => node.count ? splice(node.count - 1, 1)[0] : undefined;
            if (key === 'shift')
                return () => node.count ? splice(0, 1)[0] : undefined;
            return Reflect.get(array, key, receiver);
        },
        has(array, key) { const index = arrayIndex(key); return index === undefined ? Reflect.has(array, key) : index < node.count; },
        set(array, key, value, receiver) {
            const index = arrayIndex(key);
            if (index !== undefined) {
                const child = nativeFormImportDom(value, node.hashContext);
                if (index === node.count)
                    node.add(child);
                else
                    node.setAt(index, child);
                return true;
            }
            if (key === 'length') {
                if (!Number.isInteger(value) || value < 0 || value > 4294967295)
                    throw new RangeError('Invalid array length');
                if (value > node.count)
                    throw new TypeError('JsonArray does not support sparse extension.');
                node.removeRange(value, node.count - value);
                return true;
            }
            return Reflect.set(array, key, value, receiver);
        },
        ownKeys() { return [...Array.from({ length: node.count }, (_, index) => String(index)), 'length']; },
        getOwnPropertyDescriptor(array, key) {
            const index = arrayIndex(key);
            return index !== undefined && index < node.count ? { configurable: true, enumerable: true, writable: true, value: nativeFormDomView(node.getAt(index)) }
                : key === 'length' ? { ...Reflect.getOwnPropertyDescriptor(array, key), value: node.count } : Reflect.getOwnPropertyDescriptor(array, key);
        },
    });
}
/** Map/Array/Element callback shape over a physical JsonNode. Casting stays lazy. */
export function nativeFormDomView(node) {
    if (node === null)
        return null;
    const previous = views.get(node);
    if (previous)
        return previous;
    let view;
    if (node instanceof NativeJsonDomObject)
        view = new ObjectView(node);
    else if (node instanceof NativeJsonDomArray)
        view = arrayView(node);
    else {
        // JsonElement reflection is deferred until a caller explicitly asks for it.
        // Domain Try/GetValue operations use the physical JsonValue and its CLR type.
        view = new Proxy(new NativeJsonElement(), { get(_target, key) {
                if (key === 'valueKind')
                    return node.getValueKind();
                const element = node.underlyingElement ?? new NativeJsonElement(node.write());
                const value = Reflect.get(element, key, element);
                return typeof value === 'function' ? value.bind(element) : value;
            } });
    }
    views.set(node, view);
    nodes.set(view, node);
    return view;
}
export function nativeFormParse(json, context, maxDepth = 64) {
    if (context === undefined)
        throw new TypeError('The host NativeJsonDomHashContext is required.');
    return nativeFormDomView(NativeJsonDomNode.parse(json, undefined, { maxDepth }, context));
}
export function cloneNativeFormNode(value) {
    const node = nativeFormDomNode(value);
    return node ? nativeFormDomView(node.deepClone()) : cloneNativeJsonNode(value);
}
