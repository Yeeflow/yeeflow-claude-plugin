import { nativeJsonStorageLiteralRanges } from './native-json-storage-data.js';
export class NativeJsonParseError extends Error {
    lineNumber;
    bytePositionInLine;
    exceptionType = 'JsonReaderException';
    path = null;
    nativeMessage;
    constructor(message, lineNumber, bytePositionInLine) {
        super(`${message} LineNumber: ${lineNumber} | BytePositionInLine: ${bytePositionInLine}.`);
        this.lineNumber = lineNumber;
        this.bytePositionInLine = bytePositionInLine;
        this.nativeMessage = this.message;
        Object.defineProperty(this, 'source', { value: nativeJsonAssemblyExceptionSource, enumerable: false });
    }
}
/** Actual unmarked ThrowHelper/JsonDocument exception provenance, independent of rethrowable markers. */
export const nativeJsonAssemblyExceptionSource = 'System.Text.Json';
/** ThrowHelper's marker used by the original JsonConverter.WriteCore exception filter. */
export const nativeJsonRethrowableExceptionSource = 'System.Text.Json.Rethrowable';
export class NativeJsonValueError extends Error {
    exceptionType;
    source;
    parameterName;
    path = null;
    lineNumber = null;
    bytePositionInLine = null;
    nativeMessage;
    constructor(exceptionType, message, source, parameterName) {
        super(message);
        this.exceptionType = exceptionType;
        this.nativeMessage = message;
        Object.defineProperty(this, 'source', { value: source, enumerable: false });
        Object.defineProperty(this, 'parameterName', { value: parameterName, enumerable: false });
    }
}
const endDepth = 'Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed.';
const endValue = 'Expected a value, but instead reached end of data.';
const endString = 'Expected end of string, but instead reached end of data.';
const endDigit = "Expected a digit ('0'-'9'), but instead reached end of data.";
const digit = (c) => c !== undefined && c >= '0' && c <= '9';
/** Encoding.UTF8 replacement fallback for isolated literal surrogates. */
export function normalizeNativeJsonString(text) {
    return text.replace(/[\ud800-\udfff]/g, (s, index, whole) => {
        const n = s.charCodeAt(0);
        return n <= 0xdbff && whole.charCodeAt(index + 1) >= 0xdc00 && whole.charCodeAt(index + 1) <= 0xdfff
            || n >= 0xdc00 && whole.charCodeAt(index - 1) >= 0xd800 && whole.charCodeAt(index - 1) <= 0xdbff ? s : '\ufffd';
    });
}
/** JsonDocument.Parse and JsonSerializer.Deserialize string overloads transcode strictly. */
export function validateNativeJsonText(text) {
    if (text == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'json')");
    if (normalizeNativeJsonString(text) !== text)
        throw new NativeJsonValueError('ArgumentException', 'Cannot transcode invalid UTF-16 string to UTF-8 JSON text.');
}
function firstByte(code) {
    if (code >= 0xd800 && code <= 0xdfff)
        code = 0xfffd;
    return code < 0x80 ? code : code < 0x800 ? 0xc0 | code >> 6 : code < 0x10000 ? 0xe0 | code >> 12 : 0xf0 | code >> 18;
}
/** Offsets use UTF-16 input indexes; diagnostics use .NET's transcoded UTF-8 byte positions. */
export function nativeJsonPosition(text, offset) {
    let lineNumber = 0, bytePositionInLine = 0;
    for (let i = 0; i < offset; i++) {
        const c = text.charCodeAt(i);
        if (c === 10) {
            lineNumber++;
            bytePositionInLine = 0;
        }
        else if (c < 0x80)
            bytePositionInLine++;
        else if (c < 0x800)
            bytePositionInLine += 2;
        else if (c >= 0xd800 && c <= 0xdbff && text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff) {
            bytePositionInLine += 4;
            i++;
        }
        else
            bytePositionInLine += 3;
    }
    return { lineNumber, bytePositionInLine };
}
/** JsonDocument's default grammar: comments/trailing commas/multiple roots are disabled. */
function readNativeJson(text, options, onToken, singleValue = false) {
    const maxDepth = options.maxDepth || 64;
    if (!Number.isInteger(maxDepth) || maxDepth < 1)
        throw new RangeError('Max depth must be positive.');
    let at = 0;
    const emit = (type, start, depth, value, stringEnd) => {
        onToken?.({ type, start, end: at, depth, ...(value === undefined ? {} : { value }), ...(stringEnd === undefined ? {} : { stringEnd }) });
    };
    function fail(message) {
        const position = nativeJsonPosition(text, at);
        throw new NativeJsonParseError(message, position.lineNumber, position.bytePositionInLine);
    }
    const character = () => {
        const code = text.codePointAt(at);
        return code >= 32 && code < 127 ? text[at] : '0x' + firstByte(code).toString(16).toUpperCase().padStart(2, '0');
    };
    const space = () => { while (at < text.length && ' \t\r\n'.includes(text[at]))
        at++; };
    function string() {
        const start = at++;
        while (at < text.length) {
            const c = text[at];
            if (c === '"') {
                at++;
                // This lexer models UTF-8 bytes produced with Encoding.UTF8's replacement fallback.
                const literal = normalizeNativeJsonString(text.slice(start, at));
                return JSON.parse(literal);
            }
            if (text.charCodeAt(at) < 32)
                fail(`'${character()}' is invalid within a JSON string. The string should be correctly escaped.`);
            if (c === '\\') {
                at++;
                if (at === text.length)
                    fail(endString);
                if (text[at] === 'u') {
                    at++;
                    for (let i = 0; i < 4; i++, at++) {
                        if (at === text.length)
                            fail(endString);
                        if (!/[0-9a-fA-F]/.test(text[at]))
                            fail(`'${character()}' is not a hex digit following '\\u' within a JSON string. The string should be correctly escaped.`);
                    }
                    continue;
                }
                if (!'"\\/bfnrt'.includes(text[at]))
                    fail(`'${character()}' is an invalid escapable character within a JSON string. The string should be correctly escaped.`);
            }
            at++;
        }
        fail(endString);
    }
    function number(depth) {
        const start = at;
        function digits(context) {
            if (at === text.length)
                fail(endDigit);
            if (!digit(text[at]))
                fail(`'${character()}' is invalid within a number, ${context}. Expected a digit ('0'-'9').`);
            while (digit(text[at]))
                at++;
        }
        if (text[at] === '-') {
            at++;
            if (at === text.length)
                fail(endDigit);
            if (!digit(text[at]))
                fail(`'${character()}' is invalid within a number, immediately after a sign character ('+' or '-'). Expected a digit ('0'-'9').`);
        }
        if (text[at] === '0') {
            at++;
            if (digit(text[at]))
                fail(`Invalid leading zero before '${character()}'.`);
        }
        else
            digits("immediately after a sign character ('+' or '-')");
        const delimiter = () => at === text.length || ' \t\r\n,]}\/'.includes(text[at]);
        if (text[at] === '.') {
            at++;
            digits("immediately after a decimal point ('.')");
            if (!delimiter() && text[at] !== 'e' && text[at] !== 'E')
                fail(`'${character()}' is an invalid end of a number. Expected 'E' or 'e'.`);
        }
        if (text[at] === 'e' || text[at] === 'E') {
            at++;
            if (text[at] === '+' || text[at] === '-')
                at++;
            digits("immediately after a sign character ('+' or '-')");
        }
        if (at === text.length && depth > 0)
            fail(`'${text[at - 1]}' is an invalid end of a number. Expected a delimiter.`);
        if (!delimiter())
            fail(`'${character()}' is an invalid end of a number. Expected a delimiter.`);
        const result = { number: text.slice(start, at) };
        emit('Number', start, depth, result);
        return result;
    }
    function value(depth, afterToken = false) {
        space();
        if (at === text.length)
            fail(endDepth);
        const c = text[at];
        if (afterToken && c === '/')
            fail("'/' is invalid after a value. Expected either ',', '}', or ']'.");
        if (c === '"') {
            const start = at, result = string();
            emit('String', start, depth, result);
            return result;
        }
        if (c === '[' || c === '{') {
            const object = c === '{', end = object ? '}' : ']';
            if (depth >= maxDepth)
                fail(`The maximum configured depth of ${maxDepth} has been exceeded. Cannot read next JSON ${object ? 'object' : 'array'}.`);
            const start = at++;
            emit(object ? 'StartObject' : 'StartArray', start, depth);
            space();
            const items = [], properties = [];
            if (text[at] === end) {
                const start = at++;
                emit(object ? 'EndObject' : 'EndArray', start, depth);
                return object ? { properties } : items;
            }
            let firstItem = true;
            for (;;) {
                if (at === text.length)
                    fail(endDepth);
                if (object) {
                    if (firstItem && text[at] === '/')
                        fail("'/' is invalid after a value. Expected either ',', '}', or ']'.");
                    if (text[at] !== '"')
                        fail(`'${character()}' is an invalid start of a property name. Expected a '"'.`);
                    const keyStart = at, key = string(), stringEnd = at;
                    space();
                    if (at === text.length)
                        fail(endValue);
                    if (text[at] !== ':')
                        fail(`'${character()}' is invalid after a property name. Expected a ':'.`);
                    at++;
                    emit('PropertyName', keyStart, depth + 1, key, stringEnd);
                    properties.push([key, value(depth + 1, true)]);
                }
                else
                    items.push(value(depth + 1, firstItem));
                space();
                if (at === text.length)
                    fail(endDepth);
                if (text[at] === end) {
                    const start = at++;
                    emit(object ? 'EndObject' : 'EndArray', start, depth);
                    return object ? { properties } : items;
                }
                if (text[at] !== ',')
                    fail(`'${character()}' is invalid after a value. Expected either ',', '}', or ']'.`);
                const comma = at++;
                space();
                if (at === text.length) {
                    at = comma;
                    fail('Expected start of a property name or value, but instead reached end of data.');
                }
                if (text[at] === end)
                    fail(`The JSON ${object ? 'object' : 'array'} contains a trailing comma at the end which is not supported in this mode. Change the reader options.`);
                firstItem = false;
            }
        }
        if (c === '-' || digit(c))
            return number(depth);
        for (const [literal, result] of [['true', true], ['false', false], ['null', null]])
            if (c === literal[0]) {
                const start = at;
                for (const expected of literal) {
                    // Utf8JsonReader.CheckLiteral locates the mismatch, while ThrowInvalidLiteral
                    // passes the complete remaining UTF-8 span to ThrowHelper for its diagnostic.
                    if (text[at] !== expected)
                        fail(`'${normalizeNativeJsonString(text.slice(start))}' is an invalid JSON literal. Expected the literal '${literal}'.`);
                    at++;
                }
                emit(result === null ? 'Null' : result ? 'True' : 'False', start, depth, result);
                return result;
            }
        fail(`'${character()}' is an invalid start of a value.`);
    }
    space();
    if (at === text.length)
        fail('The input does not contain any JSON tokens. Expected the input to start with a valid JSON token, when isFinalBlock is true.');
    const node = value(0);
    if (singleValue)
        return node;
    space();
    if (at !== text.length)
        fail(`'${character()}' is invalid after a single JSON value. Expected end of data.`);
    return node;
}
export function parseNativeJson(text, options = {}) {
    return readNativeJson(text, options);
}
/** Source DTO converters can reject a token before later input is read, using this same lexer. */
export function scanNativeJson(text, onToken, options = {}) {
    return readNativeJson(text, options, onToken);
}
/** JsonNode.Parse(ref reader) consumes one complete value; its caller decides when to inspect trailing input. */
export function scanNativeJsonValue(text, onToken, options = {}) {
    return readNativeJson(text, options, onToken, true);
}
function readString(value) {
    for (let i = 0; i < value.length; i++) {
        const code = value.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff) {
            if (i + 1 === value.length)
                throw new NativeJsonValueError('InvalidOperationException', 'Cannot read incomplete UTF-16 JSON text as string with missing low surrogate.', nativeJsonRethrowableExceptionSource);
            const next = value.charCodeAt(++i);
            if (next >= 0xdc00 && next <= 0xdfff)
                continue;
            throw new NativeJsonValueError('InvalidOperationException', `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${next.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource);
        }
        if (code >= 0xdc00 && code <= 0xdfff)
            throw new NativeJsonValueError('InvalidOperationException', `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${code.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource);
    }
    return value;
}
/** GetString for a lexer-validated string span. Ported from dotnet/runtime v10.0.13 JsonReaderHelper.Unescaping (MIT). */
export function getNativeJsonString(rawLiteral) {
    const raw = normalizeNativeJsonString(rawLiteral);
    const invalid = (code) => { throw new NativeJsonValueError('InvalidOperationException', `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${code.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource); };
    for (let at = 1; at < raw.length - 1; at++) {
        if (raw[at] !== '\\')
            continue;
        if (raw[++at] !== 'u')
            continue;
        const code = parseInt(raw.slice(at + 1, at + 5), 16);
        at += 4;
        if (code >= 0xdc00 && code <= 0xdfff)
            invalid(code);
        if (code < 0xd800 || code > 0xdbff)
            continue;
        if (raw.slice(at + 1, at + 3) !== '\\u')
            throw new NativeJsonValueError('InvalidOperationException', 'Cannot read incomplete UTF-16 JSON text as string with missing low surrogate.', nativeJsonRethrowableExceptionSource);
        const low = parseInt(raw.slice(at + 3, at + 7), 16);
        if (low < 0xdc00 || low > 0xdfff)
            invalid(low);
        at += 6;
    }
    return JSON.parse(raw);
}
/** JsonDocument.TextEquals checks raw UTF-8 length and prefix before unescaping a validated string span. */
export function nativeJsonStringValueEquals(rawLiteral, text) {
    if (normalizeNativeJsonString(text) !== text)
        return false;
    const raw = rawLiteral.slice(1, -1), escape = raw.indexOf('\\'), bytes = (value) => new TextEncoder().encode(value).length;
    const rawBytes = bytes(raw), textBytes = bytes(text);
    if (textBytes > rawBytes)
        return false;
    if (escape < 0)
        return raw === text;
    if (textBytes < Math.floor(rawBytes / 6) || !text.startsWith(raw.slice(0, escape)))
        return false;
    return getNativeJsonString(rawLiteral) === text;
}
/** JsonElement.DeepEquals unescapes both escaped inputs; otherwise only its escaped input needs TextEquals. */
export function nativeJsonRawStringsEqual(left, right) {
    const escapedLeft = left.includes('\\'), escapedRight = right.includes('\\');
    if (escapedLeft && escapedRight)
        return getNativeJsonString(left) === getNativeJsonString(right);
    if (escapedRight)
        [left, right] = [right, left];
    return nativeJsonStringValueEquals(left, right.slice(1, -1));
}
/** JsonNode object materialization differs from JsonDocument's duplicate-preserving parser. */
export function materializeProviderJson(node) {
    if (typeof node === 'string')
        return readString(node);
    if (Array.isArray(node))
        return node.map(materializeProviderJson);
    if (node && typeof node === 'object' && 'properties' in node) {
        const result = new Map();
        for (const [key] of node.properties) {
            readString(key);
            if (result.has(key))
                throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${key} (Parameter 'key')`, undefined, 'key');
            result.set(key, null);
        }
        for (const [key, value] of node.properties)
            result.set(key, materializeProviderJson(value));
        return result;
    }
    return node;
}
/** Provider strings retain the established BOM and eager JsonObject materialization policy. */
export function parseProviderJson(text) {
    return materializeProviderJson(parseNativeJson(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text));
}
/** System.Text.Json's default BasicLatin encoder, including HTML-sensitive ASCII. */
const characterEscapes = { 8: '\\b', 9: '\\t', 10: '\\n', 12: '\\f', 13: '\\r', 92: '\\\\' };
function storageLiteral(code) {
    let low = 0, high = nativeJsonStorageLiteralRanges.length - 1;
    while (low <= high) {
        const mid = (low + high) >>> 1, range = nativeJsonStorageLiteralRanges[mid];
        if (code < range[0])
            high = mid - 1;
        else if (code > range[1])
            low = mid + 1;
        else
            return true;
    }
    return false;
}
function quote(text, encoder, typed = false) {
    let result = '"';
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        if (typed && (c >= 0xd800 && c <= 0xdbff && !(text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff)
            || c >= 0xdc00 && c <= 0xdfff && !(text.charCodeAt(i - 1) >= 0xd800 && text.charCodeAt(i - 1) <= 0xdbff)))
            result += '\\uFFFD';
        else if (encoder === 'unsafe-relaxed' && c === 34)
            result += '\\"';
        else if (characterEscapes[c])
            result += characterEscapes[c];
        else if (encoder !== 'basic-latin' ? !storageLiteral(c) && !(encoder === 'unsafe-relaxed' && [38, 39, 43, 60, 62, 96].includes(c)) : c < 32 || c > 126 || [34, 38, 39, 43, 60, 62, 96].includes(c))
            result += '\\u' + c.toString(16).toUpperCase().padStart(4, '0');
        else
            result += text[i];
    }
    return result + '"';
}
/** Utf8JsonWriter string inputs escape replacement characters originating from isolated UTF-16. */
export function serializeNativeJsonString(text, encoder = 'basic-latin') { return quote(text, encoder, true); }
export function serializeProviderJsonNode(node, encoder = 'basic-latin') {
    if (node instanceof Map)
        return '{' + [...node].map(([key, value]) => quote(key, encoder) + ':' + serializeProviderJsonNode(value, encoder)).join(',') + '}';
    if (Array.isArray(node))
        return '[' + node.map(value => serializeProviderJsonNode(value, encoder)).join(',') + ']';
    if (typeof node === 'string')
        return quote(node, encoder);
    if (node && typeof node === 'object')
        return node.number;
    return String(node);
}
