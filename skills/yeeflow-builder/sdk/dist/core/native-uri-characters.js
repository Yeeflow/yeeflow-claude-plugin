// UriHelper character rules, .NET 8.0.30. MIT; see json-schema-native-LICENSE.txt.
export const nativeUriDummyChar = 0xffff;
export const nativeUriReservedMarks = ";/?:@&=+$,#[]!'()*";
export const nativeUriUnreserved = '-.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz~';
export const nativeUriUnreservedReserved = "!#$&'()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]_abcdefghijklmnopqrstuvwxyz~";
export const nativeUriUnreservedReservedExceptHash = "!$&'()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]_abcdefghijklmnopqrstuvwxyz~";
export const nativeUriUnreservedReservedExceptQueryHash = "!$&'()*+,-./0123456789:;=@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]_abcdefghijklmnopqrstuvwxyz~";
function hexDigit(value) {
    if (value >= 48 && value <= 57)
        return value - 48;
    const lower = value | 32;
    return lower >= 97 && lower <= 102 ? lower - 87 : -1;
}
export function decodeNativeUriHex(first, second) {
    const a = hexDigit(first), b = hexDigit(second);
    return a < 0 || b < 0 ? nativeUriDummyChar : a * 16 + b;
}
export function percentEncodeNativeUriByte(byte) {
    const digits = '0123456789ABCDEF';
    return '%' + digits[(byte & 255) >> 4] + digits[byte & 15];
}
export function isNativeUriGenDelimiter(code) { return ':/?#[]@'.includes(String.fromCharCode(code)); }
export function isNativeUriUnsafeToUnescape(code) {
    return code <= 0x1f || code >= 0x7f && code <= 0x9f || (nativeUriReservedMarks + '%\\#').includes(String.fromCharCode(code));
}
export function isNativeUriLws(code) { return code === 32 || code === 10 || code === 13 || code === 9; }
export function isNativeUriBidiControl(code) { return code >= 0x200e && code <= 0x202e && !(code >= 0x2010 && code <= 0x2029); }
export function stripNativeUriBidiControls(value) {
    return value.replace(/[\u200e\u200f\u202a-\u202e]/g, '');
}
