// System.Uri.UnescapeDataString, UriHelper and PercentEncodingHelper (.NET 8.0.30).
// Licensed to the .NET Foundation under the MIT license; see json-schema-native-LICENSE.txt.
import { decodeNativeUriUtf8 } from './native-uri-rune.js';
export class NativeUriError extends Error {
    exceptionType;
    parameterName;
    nativeMessage;
    constructor(exceptionType, message, parameterName) {
        super(message);
        this.exceptionType = exceptionType;
        this.parameterName = parameterName;
        this.nativeMessage = message;
    }
}
function hexDigit(value) {
    if (value >= 48 && value <= 57)
        return value - 48;
    const lower = value | 32;
    return lower >= 97 && lower <= 102 ? lower - 87 : -1;
}
function escapedByte(input, offset) {
    if (input.charCodeAt(offset) !== 37 || offset + 2 >= input.length)
        return -1;
    const high = hexDigit(input.charCodeAt(offset + 1)), low = hexDigit(input.charCodeAt(offset + 2));
    return high < 0 || low < 0 ? -1 : high * 16 + low;
}
/** Full UnescapeAll path: malformed escapes and ill-formed UTF8 keep their original spelling.
 * Literal UTF16, reserved characters, '+' and newly decoded '%' receive no second pass.
 */
export function unescapeNativeUriDataString(value) {
    if (value == null)
        throw new NativeUriError('ArgumentNullException', "Value cannot be null. (Parameter 'stringToUnescape')", 'stringToUnescape');
    let next = value.indexOf('%');
    if (next < 0)
        return value;
    const result = [];
    let copied = 0;
    while (next < value.length) {
        const byte = escapedByte(value, next);
        if (byte < 0) {
            next++;
            continue;
        }
        result.push(value.slice(copied, next));
        if (byte <= 0x7f) {
            result.push(String.fromCharCode(byte));
            next += 3;
        }
        else {
            // The native four-byte window only gathers contiguous non-ASCII escapes.
            const bytes = [byte];
            for (let offset = next + 3; bytes.length < 4; offset += 3) {
                const following = escapedByte(value, offset);
                if (following < 0x80)
                    break;
                bytes.push(following);
            }
            const decoded = decodeNativeUriUtf8(bytes), end = next + decoded.consumed * 3;
            result.push(decoded.status === 'Done' ? String.fromCodePoint(decoded.scalar) : value.slice(next, end));
            next = end;
        }
        copied = next;
    }
    result.push(value.slice(copied));
    return result.join('');
}
