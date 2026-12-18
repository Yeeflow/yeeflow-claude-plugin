// IriHelper character rules, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
import { nativeUriReservedMarks, isNativeUriGenDelimiter } from './native-uri-characters.js';
import { NativeUriComponents as C } from './native-uri-types.js';
export function isNativeUriIriUnicodeRange(value, isQuery) {
    if (value <= 0xffff)
        return value >= 0xa0 && value <= 0xd7ff || value >= 0xf900 && value <= 0xfdcf
            || value >= 0xfdf0 && value <= 0xffef || isQuery && value >= 0xe000 && value <= 0xf8ff;
    return (value & 0xffff) < 0xfffe && !(value >= 0xe0000 && value <= 0xe0fff) && (isQuery || value < 0xf0000);
}
export function isNativeUriIriReserved(code, component) {
    return (C.AbsoluteUri & component) === 0 ? component === 0 && isNativeUriGenDelimiter(code)
        : nativeUriReservedMarks.includes(String.fromCharCode(code));
}
