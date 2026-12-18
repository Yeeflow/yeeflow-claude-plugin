/*!
 * Utf8Parser.Number/Decimal, Number.TryNumberToDecimal and invariant Decimal G formatting,
 * dotnet/runtime v8.0.30; DecimalConverter, v10.0.13. .NET Foundation MIT.
 * See json-schema-native-LICENSE.txt.
 */
import { NativeJsonDecimalValue } from '../contracts/native-json-decimal-value.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { getNativeJsonString, NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../contracts/provider-json.js';
export { NativeJsonDecimalValue } from '../contracts/native-json-decimal-value.js';
const utf8 = new TextEncoder(), max64 = (1n << 64n) - 1n, max96 = (1n << 96n) - 1n, highLimit = 429496729n, lowLimit = 0x9999999999999999n;
const digit = (b) => b !== undefined && b >= 48 && b <= 57;
/** Numeric fragment parser, not a JSON lexer. The Source keeps 30 digits plus a nonzero tail. */
function parseNumber(source, allowExponent) {
    if (source.length === 0)
        return undefined;
    const number = { digits: new Uint8Array(31), scale: 0, negative: false, hasNonZeroTail: false };
    let at = 0, out = 0, count = 0, tail = 0;
    if (source[at] === 45 || source[at] === 43) {
        number.negative = source[at] === 45;
        if (++at >= source.length)
            return undefined;
    }
    const beforeStart = at;
    while (source[at] === 48)
        at++;
    if (at === source.length)
        return { number, bytesConsumed: at, usedExponent: false };
    const significantStart = at;
    while (digit(source[at])) {
        const b = source[at++];
        count++;
        if (count >= 30)
            tail |= b - 48;
    }
    number.hasNonZeroTail = tail !== 0;
    const beforeCount = at - beforeStart, significantCount = at - significantStart;
    out = Math.min(significantCount, 30);
    number.digits.set(source.subarray(significantStart, significantStart + out));
    number.scale = significantCount;
    if (at === source.length)
        return { number, bytesConsumed: at, usedExponent: false };
    let afterCount = 0;
    if (source[at] === 46) {
        const afterStart = ++at;
        while (digit(source[at])) {
            const b = source[at++];
            count++;
            if (count >= 30)
                tail |= b - 48;
        }
        number.hasNonZeroTail = tail !== 0;
        afterCount = at - afterStart;
        let copyStart = afterStart;
        if (out === 0)
            while (copyStart < at && source[copyStart] === 48) {
                number.scale--;
                copyStart++;
            }
        const copied = Math.min(at - copyStart, 30 - out);
        number.digits.set(source.subarray(copyStart, copyStart + copied), out);
        out += copied;
        if (at === source.length)
            return beforeCount === 0 && afterCount === 0 ? undefined : { number, bytesConsumed: at, usedExponent: false };
    }
    if (beforeCount === 0 && afterCount === 0)
        return undefined;
    if ((source[at] & ~32) !== 69)
        return { number, bytesConsumed: at, usedExponent: false };
    if (!allowExponent || ++at === source.length)
        return undefined;
    let negativeExponent = false;
    if (source[at] === 45 || source[at] === 43) {
        negativeExponent = source[at] === 45;
        if (++at === source.length)
            return undefined;
    }
    if (!digit(source[at]))
        return undefined;
    let exponent = 0;
    while (digit(source[at])) {
        exponent = Math.min(4294967295, exponent * 10 + source[at++] - 48);
    }
    number.scale = negativeExponent ? Math.max(-2147483648, number.scale - exponent) : Math.min(2147483647, number.scale + exponent);
    return { number, bytesConsumed: at, usedExponent: true };
}
/** Same low64/high32 accumulation, ties-even tail test and overflow carry as TryNumberToDecimal. */
function numberToDecimal(number) {
    const { digits, negative } = number;
    let at = 0, c = digits[at], e = number.scale;
    if (c === 0) {
        const negated = Number(BigInt.asIntN(32, -BigInt(e)));
        return new NativeJsonDecimalValue(0n, Math.min(28, Math.max(0, negated)), negative);
    }
    if (e > 29)
        return undefined;
    let low = 0n, high = 0n;
    while (e > -28) {
        e--;
        low = BigInt.asUintN(64, low * 10n + BigInt(c - 48));
        c = digits[++at];
        if (low >= max64 / 10n)
            break;
        if (c === 0) {
            while (e > 0) {
                e--;
                low = BigInt.asUintN(64, low * 10n);
                if (low >= max64 / 10n)
                    break;
            }
            break;
        }
    }
    while ((e > 0 || c !== 0 && e > -28) && (high < highLimit || high === highLimit && (low < lowLimit || low === lowLimit && c <= 53))) {
        let coefficient = ((high << 64n) | low) * 10n;
        if (c !== 0) {
            coefficient += BigInt(c - 48);
            c = digits[++at];
        }
        low = BigInt.asUintN(64, coefficient);
        high = BigInt.asUintN(32, coefficient >> 64n);
        e--;
    }
    if (c >= 53) {
        let round = true;
        if (c === 53 && (low & 1n) === 0n) {
            c = digits[++at];
            let zeroTail = !number.hasNonZeroTail;
            while (c !== 0 && zeroTail) {
                zeroTail = c === 48;
                c = digits[++at];
            }
            if (zeroTail)
                round = false;
        }
        if (round) {
            low = BigInt.asUintN(64, low + 1n);
            if (low === 0n) {
                high = BigInt.asUintN(32, high + 1n);
                if (high === 0n) {
                    low = 0x999999999999999an;
                    high = highLimit;
                    e++;
                }
            }
        }
    }
    if (e > 0)
        return undefined;
    return e <= -29 ? new NativeJsonDecimalValue(0n, 28, negative) : new NativeJsonDecimalValue((high << 64n) | low, -e, negative);
}
export function tryParseNativeJsonDecimalUtf8(source, standardFormat = '') {
    if (!['', '\0', 'G', 'g', 'E', 'e', 'F', 'f'].includes(standardFormat))
        throw new NativeJsonValueError('FormatException', 'Format specifier was invalid.');
    const parsed = parseNumber(source, standardFormat !== 'F' && standardFormat !== 'f');
    if (!parsed || (standardFormat === 'E' || standardFormat === 'e') && !parsed.usedExponent)
        return undefined;
    const value = numberToDecimal(parsed.number);
    return value ? { value, bytesConsumed: parsed.bytesConsumed } : undefined;
}
/** Reader/GetDecimal/TryGetDecimal require consumption of the entire number span. */
export function tryReadNativeJsonDecimal(text) {
    const bytes = utf8.encode(text), parsed = tryParseNativeJsonDecimalUtf8(bytes);
    return parsed?.bytesConsumed === bytes.length ? parsed.value : undefined;
}
/** JsonElement's instance/lifetime check precedes its Number-kind check and complete-span conversion. */
export function tryGetNativeJsonElementDecimal(element) {
    const raw = element.getRawText(), kind = element.valueKind;
    if (kind !== 'Number')
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Number', but the target element has type '${kind}'.`, nativeJsonRethrowableExceptionSource);
    const value = tryReadNativeJsonDecimal(raw);
    return { success: value !== undefined, value: value ?? new NativeJsonDecimalValue(0n) };
}
export function getNativeJsonElementDecimal(element) {
    const result = tryGetNativeJsonElementDecimal(element);
    if (!result.success)
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.', nativeJsonRethrowableExceptionSource);
    return result.value;
}
export function readNativeJsonDecimalPropertyName(rawLiteral) {
    const value = tryReadNativeJsonDecimal(getNativeJsonString(rawLiteral));
    if (!value)
        throw new NativeJsonValueError('FormatException', 'The JSON value is either too large or too small for a Decimal.', nativeJsonRethrowableExceptionSource);
    return value;
}
/** Default invariant G preserves all stored decimal zeros, suppresses the sign of zero and never switches to exponent notation. */
export function formatNativeJsonDecimal(value) {
    if (!(value instanceof NativeJsonDecimalValue))
        throw new TypeError('A code-side actual CLR Decimal value is required.');
    const digits = value.coefficient.toString().padStart(value.scale + 1, '0');
    return (value.negative && value.coefficient !== 0n ? '-' : '') + (value.scale === 0 ? digits : digits.slice(0, -value.scale) + '.' + digits.slice(-value.scale));
}
export function writeNativeJsonDecimal(value, numberHandling = 0) {
    const text = formatNativeJsonDecimal(value);
    return numberHandling & 2 ? '"' + text + '"' : text;
}
export function writeNativeJsonDecimalPropertyName(value) { return '"' + formatNativeJsonDecimal(value) + '"'; }
export function compareNativeJsonDecimal(left, right) {
    if (right.coefficient === 0n)
        return left.coefficient === 0n ? 0 : left.negative ? -1 : 1;
    if (left.coefficient === 0n)
        return right.negative ? 1 : -1;
    if (left.negative !== right.negative)
        return left.negative ? -1 : 1;
    let a = left.coefficient, b = right.coefficient, scale = right.scale - left.scale, sign = right.negative ? -1 : 1;
    if (scale < 0) {
        [a, b] = [b, a];
        scale = -scale;
        sign = sign === 1 ? -1 : 1;
    }
    while (scale > 0) {
        a *= 10n ** BigInt(Math.min(9, scale));
        if (a > max96)
            return sign;
        scale -= 9;
    }
    return a === b ? 0 : a > b ? sign : sign === 1 ? -1 : 1;
}
/** Decimal numeric schema plus the exporter's Nullable<T> MakeNullable and rendered type order. */
export function getNativeJsonDecimalSchema(numberHandling = 0, nullable = false) {
    return numberHandling & 3 ? { type: nullable ? ['string', 'number', 'null'] : ['string', 'number'], pattern: '^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?$' } : { type: nullable ? ['number', 'null'] : 'number' };
}
