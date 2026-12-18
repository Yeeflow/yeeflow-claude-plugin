/*!
 * Adapted from dotnet/runtime v8.0.30 System.Guid.TryParse and its
 * Number.TryParseBinaryIntegerHexNumberStyle tail parser:
 * https://github.com/dotnet/runtime/blob/v8.0.30/src/libraries/System.Private.CoreLib/src/System/Guid.cs
 * https://github.com/dotnet/runtime/blob/v8.0.30/src/libraries/System.Private.CoreLib/src/System/Number.Parsing.cs
 *
 * The MIT License (MIT)
 * Copyright (c) .NET Foundation and Contributors
 * All rights reserved.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { isBuilderWhitespace, trimBuilderWhitespace } from './text.js';
const nibble = (character) => {
    const value = character.charCodeAt(0);
    if (value >= 48 && value <= 57)
        return value - 48;
    if (value >= 65 && value <= 70)
        return value - 55;
    return value >= 97 && value <= 102 ? value - 87 : -1;
};
const hexPrefix = (value, index) => value[index] === '0' && (value[index + 1] === 'x' || value[index + 1] === 'X');
const hex = (value, length) => value.toString(16).padStart(length, '0');
function plainHex(value) {
    for (let i = 0; i < value.length; i++)
        if (nibble(value[i]) < 0)
            return null;
    return value.toLowerCase(); // Only the ASCII hex characters have passed the check.
}
function undashed(value) {
    if (value.length !== 32)
        return null;
    const compact = plainHex(value);
    return compact === null ? null : compact.slice(0, 8) + '-' + compact.slice(8, 12) + '-' + compact.slice(12, 16) + '-' + compact.slice(16, 20) + '-' + compact.slice(20);
}
/** Guid's historical integer parser: one '+', one '0x', arbitrary leading zeros, then at most eight significant digits. */
function compatibleHex(value) {
    let index = value[0] === '+' ? 1 : 0;
    if (hexPrefix(value, index))
        index += 2;
    while (value[index] === '0')
        index++;
    let parsed = 0, digits = 0;
    for (; index < value.length; index++) {
        const digit = nibble(value[index]);
        if (digit < 0)
            return null;
        parsed = (parsed * 16 + digit) >>> 0;
        digits++;
    }
    // Empty content after removing '+'/'0x' also denotes zero in this internal parser.
    return digits > 8 ? null : parsed;
}
/** AllowHexSpecifier does not allow a prefix, sign or whitespace, but its native number parser permits trailing NULs. */
function compatibleTail(value) {
    let parsed = 0, index = 0;
    while (index < value.length) {
        const digit = nibble(value[index]);
        if (digit < 0)
            break;
        parsed = (parsed * 16 + digit) >>> 0;
        index++;
    }
    if (index === 0)
        return null;
    while (index < value.length)
        if (value[index++] !== '\0')
            return null;
    return parsed;
}
function dashed(value) {
    if (value.length !== 36 || value[8] !== '-' || value[13] !== '-' || value[18] !== '-' || value[23] !== '-')
        return null;
    const compact = value.slice(0, 8) + value.slice(9, 13) + value.slice(14, 18) + value.slice(19, 23) + value.slice(24);
    if (plainHex(compact) !== null)
        return value.toLowerCase();
    // The tail's NUL compatibility is reachable only through Guid's explicit rare-prefix fallback.
    if (!value.includes('x') && !value.includes('X') && !value.includes('+'))
        return null;
    const parts = [value.slice(0, 8), value.slice(9, 13), value.slice(14, 18), value.slice(19, 23), value.slice(24, 28)].map(compatibleHex);
    const tail = compatibleTail(value.slice(28));
    if (parts.some(part => part === null) || tail === null)
        return null;
    return hex(parts[0], 8) + '-' + hex(parts[1], 4) + '-' + hex(parts[2], 4) + '-' + hex(parts[3], 4) + '-' + hex(parts[4], 4) + hex(tail, 8);
}
function hexadecimal(value) {
    // Dispatch and minimum length are checked before this stage, as in TryParseGuid.
    const characters = [];
    for (let i = 0; i < value.length; i++)
        if (!isBuilderWhitespace(value[i]))
            characters.push(value[i]);
    const source = characters.join('');
    if (source[0] !== '{')
        return null;
    let cursor = 1;
    const number = (delimiter) => {
        if (!hexPrefix(source, cursor))
            return null;
        cursor += 2;
        const end = source.indexOf(delimiter, cursor);
        if (end <= cursor)
            return null;
        const parsed = compatibleHex(source.slice(cursor, end));
        cursor = end + 1;
        return parsed;
    };
    const a = number(',');
    if (a === null)
        return null;
    const b = number(',');
    if (b === null)
        return null;
    const c = number(',');
    if (c === null || source[cursor++] !== '{')
        return null;
    const bytes = [];
    for (let i = 0; i < 8; i++) {
        const byte = number(i === 7 ? '}' : ',');
        if (byte === null || byte > 255)
            return null;
        bytes.push(byte);
    }
    if (cursor !== source.length - 1 || source[cursor] !== '}')
        return null;
    return hex(a, 8) + '-' + hex(b & 0xffff, 4) + '-' + hex(c & 0xffff, 4) + '-' + bytes.slice(0, 2).map(byte => hex(byte, 2)).join('')
        + '-' + bytes.slice(2).map(byte => hex(byte, 2)).join('');
}
/** .NET 8 Guid.TryParse(string): all N/D/B/P/X formats and native compatibility branches, normalized to lowercase D format. */
export function parseNativeGuid(input) {
    if (input == null)
        return null;
    const value = trimBuilderWhitespace(input);
    if (value.length < 32)
        return null;
    if (value[0] === '(')
        return value.length === 38 && value[37] === ')' ? dashed(value.slice(1, 37)) : null;
    if (value[0] === '{')
        return value[9] === '-'
            ? value.length === 38 && value[37] === '}' ? dashed(value.slice(1, 37)) : null
            : hexadecimal(value);
    if (value[8] === '-')
        return dashed(value);
    return undashed(value);
}
/** .NET 8 Guid.TryParseExact(string, string): the raw input's minimum length precedes trimming, including for X. */
export function parseNativeGuidExact(input, format) {
    if (input == null || format == null || format.length !== 1 || input.length < 32)
        return null;
    const value = trimBuilderWhitespace(input);
    switch (format.charCodeAt(0) | 0x20) {
        case 0x64: return dashed(value);
        case 0x6e: return undashed(value);
        case 0x62: return value.length === 38 && value[0] === '{' && value[37] === '}' ? dashed(value.slice(1, 37)) : null;
        case 0x70: return value.length === 38 && value[0] === '(' && value[37] === ')' ? dashed(value.slice(1, 37)) : null;
        case 0x78: return hexadecimal(value);
        default: return null;
    }
}
export function isNativeGuid(input) { return parseNativeGuid(input) !== null; }
