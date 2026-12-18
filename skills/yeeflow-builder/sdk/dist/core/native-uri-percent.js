// PercentEncodingHelper, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
import { decodeNativeUriHex, nativeUriDummyChar } from './native-uri-characters.js';
import { decodeNativeUriUtf8 } from './native-uri-rune.js';
import { isNativeUriIriUnicodeRange } from './native-uri-iri-range.js';
/** Input starts at a valid non-ASCII escape; consumed counts original UTF16 units. */
export function unescapeNativeUriPercentUtf8(input, start, end, iriParsing, isQuery) {
    const result = [];
    let next = start;
    while (next < end) {
        const bytes = [];
        for (let position = next; position + 2 < end && input.charCodeAt(position) === 37 && bytes.length < 4; position += 3) {
            const byte = decodeNativeUriHex(input.charCodeAt(position + 1), input.charCodeAt(position + 2));
            if (byte < 128 || byte === nativeUriDummyChar)
                break;
            bytes.push(byte);
        }
        if (!bytes.length)
            break;
        const rune = decodeNativeUriUtf8(bytes), stop = next + rune.consumed * 3;
        result.push(rune.status === 'Done' && (!iriParsing || isNativeUriIriUnicodeRange(rune.scalar, isQuery))
            ? String.fromCodePoint(rune.scalar) : input.slice(next, stop));
        next = stop;
    }
    return { text: result.join(''), consumed: next - start };
}
