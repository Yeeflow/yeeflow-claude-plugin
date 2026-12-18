const white = (code) => code === 32 || code >= 9 && code <= 13;
const digit = (code) => code >= 48 && code <= 57;
/** Original BCL Integer fast path: ordinal leading signs, ASCII number
 * whitespace, unbounded leading zeros, Int32 range and trailing NULs. */
export function tryParseNativeCurrentCultureInt32(value, culture) {
    if (value === null || value.length === 0)
        return null;
    let at = 0;
    while (white(value.charCodeAt(at)))
        at++;
    let negative = false;
    if (culture.hasInvariantNumberSigns) {
        if (value[at] === '-' || value[at] === '+')
            negative = value[at++] === '-';
    }
    else if (culture.allowHyphenDuringParsing && value[at] === '-') {
        negative = true;
        at++;
    }
    else if (culture.positiveSign.length && value.startsWith(culture.positiveSign, at)) {
        at += culture.positiveSign.length;
    }
    else if (culture.negativeSign.length && value.startsWith(culture.negativeSign, at)) {
        negative = true;
        at += culture.negativeSign.length;
    }
    if (!digit(value.charCodeAt(at)))
        return null;
    const limit = negative ? 2147483648 : 2147483647;
    let result = 0;
    do {
        result = result * 10 + value.charCodeAt(at++) - 48;
        // Both BCL overflow and format failure return false in this TryParse entry.
        if (result > limit)
            return null;
    } while (digit(value.charCodeAt(at)));
    while (white(value.charCodeAt(at)))
        at++;
    while (at < value.length)
        if (value.charCodeAt(at++) !== 0)
            return null;
    return result === 0 ? 0 : negative ? -result : result;
}
