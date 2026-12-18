import { NativeJsonDateTimeOffsetValue } from '../contracts/native-json-date-time-offset-value.js';
export { NativeJsonDateTimeOffsetValue } from '../contracts/native-json-date-time-offset-value.js';
/*!
 * JsonHelpers.Date and JsonWriterHelper.Date, dotnet/runtime v10.0.13.
 * Copyright (c) .NET Foundation and Contributors. Licensed under the MIT license.
 * See json-schema-native-LICENSE.txt.
 */
import { getNativeJsonString, NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../contracts/provider-json.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
const ticksPerSecond = 10000000n, ticksPerMinute = 600000000n, ticksPerDay = 864000000000n, maxTicks = 3155378975999999999n;
const days365 = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
const days366 = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335, 366];
const leap = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
const daysBeforeYear = (year) => { const y = year - 1; return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400); };
const utf8 = new TextEncoder();
function two(source, at) {
    const a = source[at], b = source[at + 1];
    return a !== undefined && b !== undefined && a >= 48 && a <= 57 && b >= 48 && b <= 57 ? (a - 48) * 10 + b - 48 : undefined;
}
function parseOffset(source, at, data) {
    const hours = two(source, at);
    if (hours === undefined)
        return false;
    data.offsetHours = hours;
    if (source.length - at === 2)
        return true;
    if (source.length - at !== 5 || source[at + 2] !== 58)
        return false;
    const minutes = two(source, at + 3);
    if (minutes === undefined)
        return false;
    data.offsetMinutes = minutes;
    return true;
}
/** Original byte-oriented extended ISO parser, including reduced seconds and up to 16 fractional digits. */
function parseParts(source) {
    if (source.length < 10 || source.length > 42)
        return undefined;
    const data = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0, fraction: 0, offsetHours: 0, offsetMinutes: 0, offsetToken: 0 };
    for (let at = 0; at < 4; at++) {
        const b = source[at];
        if (b < 48 || b > 57)
            return undefined;
        data.year = data.year * 10 + b - 48;
    }
    const month = two(source, 5), day = two(source, 8);
    if (source[4] !== 45 || source[7] !== 45 || month === undefined || day === undefined)
        return undefined;
    data.month = month;
    data.day = day;
    if (source.length === 10)
        return data;
    if (source.length < 16 || source[10] !== 84 || source[13] !== 58)
        return undefined;
    const hour = two(source, 11), minute = two(source, 14);
    if (hour === undefined || minute === undefined)
        return undefined;
    data.hour = hour;
    data.minute = minute;
    if (source.length === 16)
        return data;
    let token = source[16], at = 17;
    if (token === 90) {
        data.offsetToken = token;
        return at === source.length ? data : undefined;
    }
    if (token === 43 || token === 45) {
        data.offsetToken = token;
        return parseOffset(source, at, data) ? data : undefined;
    }
    if (token !== 58 || source.length < 19)
        return undefined;
    const second = two(source, 17);
    if (second === undefined)
        return undefined;
    data.second = second;
    if (source.length === 19)
        return data;
    token = source[19];
    at = 20;
    if (token === 90) {
        data.offsetToken = token;
        return at === source.length ? data : undefined;
    }
    if (token === 43 || token === 45) {
        data.offsetToken = token;
        return parseOffset(source, at, data) ? data : undefined;
    }
    if (token !== 46 || source.length < 21)
        return undefined;
    let digits = 0;
    const fractionEnd = Math.min(at + 16, source.length);
    while (at < fractionEnd && source[at] >= 48 && source[at] <= 57) {
        if (digits < 7) {
            data.fraction = data.fraction * 10 + source[at] - 48;
            digits++;
        }
        at++;
    }
    if (data.fraction !== 0)
        while (digits < 7) {
            data.fraction *= 10;
            digits++;
        }
    if (at === source.length)
        return data;
    token = source[at++];
    if (token === 90) {
        data.offsetToken = token;
        return at === source.length ? data : undefined;
    }
    if (token === 43 || token === 45) {
        data.offsetToken = token;
        return parseOffset(source, at, data) ? data : undefined;
    }
    return undefined;
}
function dateTicks(data) {
    if (data.year === 0 || data.month < 1 || data.month > 12 || data.day < 1 || data.hour > 23 || data.minute > 59 || data.second > 59)
        return undefined;
    const months = leap(data.year) ? days366 : days365;
    if (data.day > months[data.month] - months[data.month - 1])
        return undefined;
    return BigInt(daysBeforeYear(data.year) + months[data.month - 1] + data.day - 1) * ticksPerDay + BigInt(data.hour * 3600 + data.minute * 60 + data.second) * ticksPerSecond + BigInt(data.fraction);
}
function valueWithOffset(ticks, offset) {
    if (ticks - offset < 0n || ticks - offset > maxTicks)
        return undefined;
    return new NativeJsonDateTimeOffsetValue(ticks, offset);
}
export function tryParseNativeJsonDateTimeOffsetBytes(source, resolveLocalOffset) {
    const data = parseParts(source);
    if (!data)
        return undefined;
    const ticks = dateTicks(data);
    if (ticks === undefined)
        return undefined;
    if (data.offsetToken !== 0) {
        if (data.offsetHours > 14 || data.offsetMinutes > 59 || data.offsetHours === 14 && data.offsetMinutes !== 0)
            return undefined;
        let offset = BigInt(data.offsetHours * 60 + data.offsetMinutes) * ticksPerMinute;
        if (data.offsetToken === 45)
            offset = -offset;
        return valueWithOffset(ticks, offset);
    }
    if (!resolveLocalOffset)
        throw new TypeError('SourceHost local DateTimeOffset offset resolution is required.');
    const resolved = resolveLocalOffset({ kind: 'local', ticks: ticks.toString(), source: 'parsed' });
    if (typeof resolved.offsetTicks !== 'string' || !/^[-]?[0-9]+$/.test(resolved.offsetTicks))
        throw new TypeError('Actual SourceHost TimeZoneInfo offset ticks are required.');
    return valueWithOffset(ticks, BigInt(resolved.offsetTicks));
}
/** Read a lexer-validated JSON string token; the original raw byte bound precedes unescaping. */
export function readNativeJsonDateTimeOffsetToken(rawLiteral, resolveLocalOffset) {
    const bytes = utf8.encode(rawLiteral.slice(1, -1));
    if (bytes.length < 10 || bytes.length > 252)
        return undefined;
    return tryParseNativeJsonDateTimeOffsetBytes(utf8.encode(getNativeJsonString(rawLiteral)), resolveLocalOffset);
}
/** Original Element checks lifetime before String kind, then uses the same bounded raw/escaped ISO parser. */
export function tryGetNativeJsonElementDateTimeOffset(element, resolveLocalOffset) {
    const raw = element.getRawText(), kind = element.valueKind;
    if (kind !== 'String')
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'String', but the target element has type '${kind}'.`, nativeJsonRethrowableExceptionSource);
    const value = readNativeJsonDateTimeOffsetToken(raw, resolveLocalOffset);
    return { success: value !== undefined, value: value ?? new NativeJsonDateTimeOffsetValue(0n) };
}
export function getNativeJsonElementDateTimeOffset(element, resolveLocalOffset) {
    const result = tryGetNativeJsonElementDateTimeOffset(element, resolveLocalOffset);
    if (!result.success)
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.', nativeJsonRethrowableExceptionSource);
    return result.value;
}
/** Utf8Formatter('O') + TrimDateTimeOffset; dedicated DateTimeOffset writing bypasses the JSON encoder. */
export function writeNativeJsonDateTimeOffset(value) {
    if (!(value instanceof NativeJsonDateTimeOffsetValue))
        throw new TypeError('A code-side actual CLR DateTimeOffset value is required.');
    const totalDays = Number(value.ticks / ticksPerDay);
    let low = 1, high = 10000;
    while (low + 1 < high) {
        const mid = Math.floor((low + high) / 2);
        if (daysBeforeYear(mid) <= totalDays)
            low = mid;
        else
            high = mid;
    }
    const dayOfYear = totalDays - daysBeforeYear(low), months = leap(low) ? days366 : days365;
    let month = 1;
    while (dayOfYear >= months[month])
        month++;
    const day = dayOfYear - months[month - 1] + 1, seconds = Number(value.ticks % ticksPerDay / ticksPerSecond);
    const pad = (n, width = 2) => n.toString().padStart(width, '0');
    let fraction = (value.ticks % ticksPerSecond).toString().padStart(7, '0');
    while (fraction.endsWith('0'))
        fraction = fraction.slice(0, -1);
    const offsetMinutes = Number((value.offsetTicks < 0n ? -value.offsetTicks : value.offsetTicks) / ticksPerMinute);
    return '"' + pad(low, 4) + '-' + pad(month) + '-' + pad(day) + 'T' + pad(Math.floor(seconds / 3600)) + ':' + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60) + (fraction ? '.' + fraction : '') + (value.offsetTicks < 0n ? '-' : '+') + pad(Math.floor(offsetMinutes / 60)) + ':' + pad(offsetMinutes % 60) + '"';
}
/** PropertyNameCore uses the same byte parser and dedicated writer, independent of DictionaryKeyPolicy. */
export function readNativeJsonDateTimeOffsetPropertyName(rawLiteral, resolveLocalOffset) {
    const value = readNativeJsonDateTimeOffsetToken(rawLiteral, resolveLocalOffset);
    if (value === undefined)
        throw new NativeJsonValueError('FormatException', 'The JSON value is not in a supported DateTimeOffset format.', nativeJsonRethrowableExceptionSource);
    return value;
}
export const writeNativeJsonDateTimeOffsetPropertyName = writeNativeJsonDateTimeOffset;
export function getNativeJsonDateTimeOffsetSchema(_numberHandling = 0) {
    return { type: 'string', format: 'date-time' };
}
