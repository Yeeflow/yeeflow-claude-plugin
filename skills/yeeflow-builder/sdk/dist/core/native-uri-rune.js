const incomplete = (consumed) => ({ status: 'NeedMoreData', scalar: 0xfffd, consumed });
const invalid = (consumed) => ({ status: 'InvalidData', scalar: 0xfffd, consumed });
const decoded = (scalar, consumed) => ({ status: 'Done', scalar, consumed });
/** Consumes the maximal subpart of an ill-formed sequence, including truncated input. */
export function decodeNativeUriUtf8(bytes) {
    if (bytes.length === 0)
        return incomplete(0);
    const first = bytes[0];
    if (first <= 0x7f)
        return decoded(first, 1);
    if (first < 0xc2 || first > 0xf4)
        return invalid(1);
    if (bytes.length === 1)
        return incomplete(1);
    const second = bytes[1];
    if (second < 0x80 || second > 0xbf || first === 0xe0 && second < 0xa0
        || first === 0xed && second >= 0xa0 || first === 0xf0 && second < 0x90
        || first === 0xf4 && second > 0x8f)
        return invalid(1);
    if (first <= 0xdf)
        return decoded((first - 0xc0) * 64 + second - 0x80, 2);
    if (bytes.length === 2)
        return incomplete(2);
    const third = bytes[2];
    if (third < 0x80 || third > 0xbf)
        return invalid(2);
    if (first <= 0xef)
        return decoded((first - 0xe0) * 4096 + (second - 0x80) * 64 + third - 0x80, 3);
    if (bytes.length === 3)
        return incomplete(3);
    const fourth = bytes[3];
    if (fourth < 0x80 || fourth > 0xbf)
        return invalid(3);
    return decoded((first - 0xf0) * 262144 + (second - 0x80) * 4096 + (third - 0x80) * 64 + fourth - 0x80, 4);
}
export function decodeNativeUriUtf16(input, offset = 0, end = input.length) {
    if (offset >= end)
        return incomplete(0);
    const first = input.charCodeAt(offset);
    if (first < 0xd800 || first > 0xdfff)
        return decoded(first, 1);
    if (first > 0xdbff)
        return invalid(1);
    if (offset + 1 >= end)
        return incomplete(1);
    const second = input.charCodeAt(offset + 1);
    if (second < 0xdc00 || second > 0xdfff)
        return invalid(1);
    return decoded(0x10000 + (first - 0xd800) * 1024 + second - 0xdc00, 2);
}
/** Callers supply the valid Rune scalar obtained from DecodeFromUtf8/Utf16. */
export function encodeNativeUriRune(scalar) {
    if (scalar <= 0x7f)
        return [scalar];
    if (scalar <= 0x7ff)
        return [0xc0 | scalar >> 6, 0x80 | scalar & 63];
    if (scalar <= 0xffff)
        return [0xe0 | scalar >> 12, 0x80 | scalar >> 6 & 63, 0x80 | scalar & 63];
    return [0xf0 | scalar >> 18, 0x80 | scalar >> 12 & 63, 0x80 | scalar >> 6 & 63, 0x80 | scalar & 63];
}
