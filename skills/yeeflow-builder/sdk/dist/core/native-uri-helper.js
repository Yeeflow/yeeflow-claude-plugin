// UriHelper escape/unescape modes, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
import { decodeNativeUriHex, nativeUriDummyChar, percentEncodeNativeUriByte, isNativeUriUnsafeToUnescape } from './native-uri-characters.js';
import { decodeNativeUriUtf16, encodeNativeUriRune } from './native-uri-rune.js';
import { isNativeUriIriUnicodeRange } from './native-uri-iri-range.js';
import { unescapeNativeUriPercentUtf8 } from './native-uri-percent.js';
import { NativeUriUnescapeMode as M } from './native-uri-types.js';
import { NativeUriFormatError } from './native-uri-errors.js';
import { NativeUriError } from './native-uri-unescape.js';
const invalidSequenceMessage = 'Invalid URI: There is an invalid sequence in the string.';
export function escapeNativeUriString(value, checkExistingEscaped, noEscape) {
    if (value == null)
        throw new NativeUriError('ArgumentNullException', "Value cannot be null. (Parameter 'stringToEscape')", 'stringToEscape');
    let index = 0;
    while (index < value.length && noEscape.includes(value[index]))
        index++;
    if (index === value.length)
        return value;
    const output = [value.slice(0, index)];
    while (index < value.length) {
        const code = value.charCodeAt(index);
        if (code > 127) {
            const rune = decodeNativeUriUtf16(value, index);
            for (const byte of encodeNativeUriRune(rune.scalar))
                output.push(percentEncodeNativeUriByte(byte));
            index += rune.consumed;
        }
        else if (!noEscape.includes(value[index])) {
            if (code === 37 && checkExistingEscaped && index + 2 < value.length
                && decodeNativeUriHex(value.charCodeAt(index + 1), value.charCodeAt(index + 2)) !== nativeUriDummyChar) {
                output.push(value.slice(index, index + 3));
                index += 3;
            }
            else {
                output.push(percentEncodeNativeUriByte(code));
                index++;
            }
        }
        else {
            const start = index++;
            while (index < value.length && noEscape.includes(value[index]))
                index++;
            output.push(value.slice(start, index));
        }
    }
    return output.join('');
}
/** Source caller supplies its own range and three reserved chars. iriSyntax is the
 * computed IriParsingStatic result (null syntax allows IRI), not an indication
 * that a syntax object exists, or the SafeUnescaped/UnescapeAll mode.
 */
export function unescapeNativeUriString(value, start, end, reserved, mode, iriSyntax, isQuery) {
    if ((mode & M.EscapeUnescape) === M.CopyOnly)
        return value.slice(start, end);
    const iriParsing = iriSyntax && (mode & M.EscapeUnescape) === M.EscapeUnescape;
    const output = [];
    let copied = start, next = start;
    while (next < end) {
        let code = 0, escape = false;
        for (; next < end; next++) {
            code = value.charCodeAt(next);
            if (code === 37) {
                if ((mode & M.Unescape) === 0)
                    escape = true;
                else if (next + 2 < end) {
                    code = decodeNativeUriHex(value.charCodeAt(next + 1), value.charCodeAt(next + 2));
                    if (mode >= M.UnescapeAll) {
                        if (code === nativeUriDummyChar) {
                            if (mode >= M.UnescapeAllOrThrow)
                                throw new NativeUriFormatError(invalidSequenceMessage);
                            continue;
                        }
                    }
                    else if (code === nativeUriDummyChar) {
                        if ((mode & M.Escape) !== 0)
                            escape = true;
                        else
                            continue;
                    }
                    else if (code === 37 || reserved.includes(code)
                        || (mode & M.V1ToStringFlag) === 0 && isNativeUriUnsafeToUnescape(code)
                        || iriParsing && (code <= 0x9f && isNativeUriUnsafeToUnescape(code) || code > 0x9f && !isNativeUriIriUnicodeRange(code, isQuery))) {
                        next += 2;
                        continue;
                    }
                }
                else if (mode >= M.UnescapeAll) {
                    if (mode >= M.UnescapeAllOrThrow)
                        throw new NativeUriFormatError(invalidSequenceMessage);
                    continue;
                }
                else
                    escape = true;
                break;
            }
            else if ((mode & (M.Unescape | M.UnescapeAll)) === (M.Unescape | M.UnescapeAll))
                continue;
            else if ((mode & M.Escape) !== 0 && (reserved.includes(code)
                || (mode & M.V1ToStringFlag) === 0 && (code <= 0x1f || code >= 0x7f && code <= 0x9f))) {
                escape = true;
                break;
            }
        }
        output.push(value.slice(copied, next));
        if (next < end) {
            if (escape) {
                output.push(percentEncodeNativeUriByte(value.charCodeAt(next)));
                next++;
            }
            else if (code <= 127) {
                output.push(String.fromCharCode(code));
                next += 3;
            }
            else {
                const unicode = unescapeNativeUriPercentUtf8(value, next, end, iriParsing, isQuery);
                output.push(unicode.text);
                next += unicode.consumed;
            }
            copied = next;
        }
    }
    return output.join('');
}
