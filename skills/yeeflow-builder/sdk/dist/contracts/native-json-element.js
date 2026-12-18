import { getNativeJsonString, normalizeNativeJsonString, validateNativeJsonText, scanNativeJson, serializeProviderJsonNode, NativeJsonValueError, nativeJsonAssemblyExceptionSource, nativeJsonRethrowableExceptionSource } from './provider-json.js';
const documentLifetimes = new WeakMap();
function checkLifetime(state) {
    if (state.disposed)
        throw new NativeJsonValueError('ObjectDisposedException', "Cannot access a disposed object.\nObject name: 'JsonDocument'.", nativeJsonAssemblyExceptionSource);
}
function readDocument(text, maxDepth) {
    if (maxDepth < 0)
        throw new NativeJsonValueError('ArgumentOutOfRangeException', "Max depth must be positive. (Parameter 'value')");
    // Tree metadata comes from the existing lexer. Caller-owned AST objects never enter this document.
    validateNativeJsonText(text);
    const frames = [];
    let root;
    const append = (value) => {
        const frame = frames.at(-1);
        if (!frame)
            root = value;
        else if (frame.kind === 'Array')
            frame.items.push(value);
        else {
            frame.properties.push(Object.freeze({ ...frame.key, value }));
            delete frame.key;
        }
    };
    scanNativeJson(text, (token) => {
        if (token.type === 'PropertyName') {
            frames.at(-1).key = { start: token.start, end: token.stringEnd };
            return;
        }
        if (token.type === 'StartObject' || token.type === 'StartArray') {
            frames.push({ kind: token.type === 'StartObject' ? 'Object' : 'Array', start: token.start, properties: [], items: [] });
            return;
        }
        if (token.type === 'EndObject' || token.type === 'EndArray') {
            const frame = frames.pop();
            append(Object.freeze({ kind: frame.kind, start: frame.start, end: token.end, properties: Object.freeze(frame.properties), items: Object.freeze(frame.items) }));
            return;
        }
        append(Object.freeze({ kind: token.type, start: token.start, end: token.end, properties: Object.freeze([]), items: Object.freeze([]) }));
    }, { maxDepth });
    return { text, root: root, disposed: false };
}
/** JsonElement retains immutable raw spans, duplicate property order and unrounded numeric tokens. */
export class NativeJsonElement {
    #state;
    #value;
    constructor(text, options = {}) {
        if (text !== undefined) {
            const state = readDocument(text, options.maxDepth ?? 64);
            this.#state = state;
            this.#value = state.root;
            documentLifetimes.set(this, () => { state.disposed = true; });
        }
    }
    static #bound(state, value) {
        const element = new NativeJsonElement();
        element.#state = state;
        element.#value = value;
        return element;
    }
    #check() {
        if (!this.#value)
            throw new NativeJsonValueError('InvalidOperationException', 'Operation is not valid due to the current state of the object.', nativeJsonAssemblyExceptionSource);
        checkLifetime(this.#state);
        return this.#value;
    }
    #require(kind) {
        const value = this.#check();
        if (value.kind !== kind)
            throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type '${kind}', but the target element has type '${value.kind}'.`, nativeJsonRethrowableExceptionSource);
        return value;
    }
    /** Equality with default(JsonElement) compares the struct state without accessing its document. */
    isDefaultValue() { return this.#value === undefined; }
    get valueKind() { return this.#value ? this.#check().kind : 'Undefined'; }
    getRawText() { const value = this.#check(); return this.#state.text.slice(value.start, value.end); }
    getString() {
        if (this.#check().kind === 'Null')
            return null;
        this.#require('String');
        return getNativeJsonString(this.getRawText());
    }
    tryGetProperty(name) {
        if (name == null)
            throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'propertyName')");
        const value = this.#require('Object'), text = this.#state.text;
        if (!value.properties.length)
            return undefined;
        const bytes = (text) => new TextEncoder().encode(text).length;
        let at = value.properties.length - 1;
        // The Source long-name path searches for a viable raw span before strict UTF-16 transcoding.
        if ((name.length + 1) * 3 >= 256) {
            while (at >= 0 && bytes(text.slice(value.properties[at].start + 1, value.properties[at].end - 1)) < name.length)
                at--;
            if (at < 0)
                return undefined;
        }
        if (normalizeNativeJsonString(name) !== name)
            throw new NativeJsonValueError('ArgumentException', 'Cannot transcode invalid UTF-16 string to UTF-8 JSON text.');
        const nameBytes = bytes(name);
        for (; at >= 0; at--) {
            const property = value.properties[at];
            const raw = text.slice(property.start + 1, property.end - 1), escape = raw.indexOf('\\');
            if (escape < 0 ? raw === name : bytes(raw) > nameBytes && nameBytes > bytes(raw.slice(0, escape)) && name.startsWith(raw.slice(0, escape))
                && getNativeJsonString(text.slice(property.start, property.end)) === name)
                return NativeJsonElement.#bound(this.#state, property.value);
        }
        return undefined;
    }
    getProperty(name) {
        const value = this.tryGetProperty(name);
        if (!value)
            throw new NativeJsonValueError('KeyNotFoundException', 'The given key was not present in the dictionary.');
        return value;
    }
    *enumerateObject() {
        const value = this.#require('Object');
        for (const property of value.properties) {
            const state = this.#state;
            checkLifetime(state);
            const rawName = () => { checkLifetime(state); return state.text.slice(property.start, property.end); };
            const view = { get name() { return getNativeJsonString(rawName()); }, value: NativeJsonElement.#bound(state, property.value) };
            yield Object.defineProperties(view, {
                getRawName: { value: rawName, enumerable: false },
                nameIsEscaped: { get: () => rawName().includes('\\'), enumerable: false },
            });
        }
    }
    *enumerateArray() {
        for (const item of this.#require('Array').items) {
            checkLifetime(this.#state);
            yield NativeJsonElement.#bound(this.#state, item);
        }
    }
    /** JsonElement.GetBoolean reads kind directly; Undefined uses the same wrong-type boundary. */
    getBoolean() {
        const kind = this.valueKind;
        if (kind === 'True')
            return true;
        if (kind === 'False')
            return false;
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Boolean', but the target element has type '${kind}'.`, nativeJsonRethrowableExceptionSource);
    }
    getArrayLength() { return this.#require('Array').items.length; }
    write(encoder = 'basic-latin', options = {}) {
        if ((options.maxDepth ?? 0) < 0)
            throw new NativeJsonValueError('ArgumentOutOfRangeException', "Max depth must be positive. (Parameter 'value')");
        const maxDepth = options.maxDepth || 1000;
        function encode(element, depth) {
            const kind = element.valueKind;
            if ((kind === 'Object' || kind === 'Array') && depth >= maxDepth)
                throw new NativeJsonValueError('InvalidOperationException', `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of ${maxDepth}. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
            switch (kind) {
                case 'Object': return '{' + [...element.enumerateObject()].map(property => serializeProviderJsonNode(property.name, encoder) + ':' + encode(property.value, depth + 1)).join(',') + '}';
                case 'Array': return '[' + [...element.enumerateArray()].map(item => encode(item, depth + 1)).join(',') + ']';
                case 'String': return serializeProviderJsonNode(element.getString(), encoder);
                default: return element.getRawText();
            }
        }
        return encode(this, options.initialDepth ?? 0);
    }
    clone() {
        if (!this.#value)
            return new NativeJsonElement();
        this.#check();
        // Immutable nodes can be shared; the clone owns its lifetime independently of its source document.
        return NativeJsonElement.#bound({ text: this.#state.text, root: this.#value, disposed: false }, this.#value);
    }
}
export class NativeJsonDocument {
    rootElement;
    constructor(text, options = {}) { this.rootElement = new NativeJsonElement(text, options); }
    dispose() { documentLifetimes.get(this.rootElement)(); }
}
