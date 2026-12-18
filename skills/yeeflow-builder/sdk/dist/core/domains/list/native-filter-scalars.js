import { isBuilderWhitespace } from '../../../contracts/text.js';
/** NumberStyles.Float allows ASCII whitespace and then trailing NULs in the original input. */
export function nativeFilterFiniteNumber(text) {
    const scalar = text.replace(/\0+$/, '').replace(/^[\u0009-\u000d ]+|[\u0009-\u000d ]+$/g, '');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(scalar) && Number.isFinite(Number(scalar));
}
/** Boolean.TryParse trims Char.IsWhiteSpace and NUL, with its original ASCII true/false comparison. */
export function nativeFilterBoolean(text) {
    let start = 0, end = text.length;
    const trim = (character) => character === '\0' || isBuilderWhitespace(character);
    while (start < end && trim(text[start]))
        start++;
    while (end > start && trim(text[end - 1]))
        end--;
    return /^(true|false)$/i.test(text.slice(start, end));
}
