// IriHelper.EscapeUnescapeIri, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
import { decodeNativeUriHex, nativeUriDummyChar, percentEncodeNativeUriByte, isNativeUriUnsafeToUnescape } from './native-uri-characters.js';
import { isNativeUriIriUnicodeRange, isNativeUriIriReserved } from './native-uri-iri-range.js';
import { decodeNativeUriUtf16, encodeNativeUriRune } from './native-uri-rune.js';
import { unescapeNativeUriPercentUtf8 } from './native-uri-percent.js';
import { NativeUriComponents as C } from './native-uri-types.js';
export function escapeUnescapeNativeUriIri(value, start, end, component) {
    const output = [];
    for (let i = start; i < end; i++) {
        const code = value.charCodeAt(i);
        if (code === 37) {
            if (end - i <= 2) {
                output.push(value[i]);
                continue;
            }
            const escaped = decodeNativeUriHex(value.charCodeAt(i + 1), value.charCodeAt(i + 2));
            if (escaped === nativeUriDummyChar || escaped === 37 || isNativeUriIriReserved(escaped, component) || isNativeUriUnsafeToUnescape(escaped)) {
                output.push(value.slice(i, i + 3));
                i += 2;
            }
            else if (escaped <= 127) {
                output.push(String.fromCharCode(escaped));
                i += 2;
            }
            else {
                const unicode = unescapeNativeUriPercentUtf8(value, i, end, true, component === C.Query);
                output.push(unicode.text);
                i += unicode.consumed - 1;
            }
        }
        else if (code > 127) {
            const rune = decodeNativeUriUtf16(value, i, end), pair = rune.status === 'Done' && rune.consumed === 2;
            if (isNativeUriIriUnicodeRange(pair ? rune.scalar : code, component === C.Query))
                output.push(value.slice(i, i + rune.consumed));
            else
                for (const byte of encodeNativeUriRune(rune.scalar))
                    output.push(percentEncodeNativeUriByte(byte));
            i += rune.consumed - 1;
        }
        else
            output.push(value[i]);
    }
    return output.join('');
}
