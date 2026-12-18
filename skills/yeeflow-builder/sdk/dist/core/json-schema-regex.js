// JsonSchema.Net 9.6.0 RegexOrPattern normalization and ECMA format policy.
// MIT, see json-schema-native-LICENSE.txt.
import { NativeSchemaBuildError } from './json-schema-errors.js';
import { nativeUnicodeRanges } from './json-schema-unicode.js';
import { normalizeNativeRegexPattern as normalize, nativeRegexRequiresUnicode as requiresUnicode, parseNativeSchemaRegex } from './native-regex-parser.js';
function parseError(pattern, offset, message) {
    throw new NativeSchemaBuildError('InvalidJsonSchemaPattern', 'pattern', `Invalid pattern '${pattern}' at offset ${offset}. ${message}`, 'RegexParseException');
}
const ecmaSpace = [[9, 13], [32, 32]];
const unicodeSpace = [[9, 13], [32, 32], [133, 133], [160, 160], [5760, 5760], [8192, 8202], [8232, 8233], [8239, 8239], [8287, 8287], [12288, 12288]];
function classContents(ranges, negative = false) {
    const included = new Uint8Array(65536);
    for (const [start, end] of ranges)
        included.fill(1, start, end + 1);
    const hex = (n) => '\\u' + n.toString(16).padStart(4, '0');
    let result = '';
    for (let i = 0; i < 65536; i++)
        if (Boolean(included[i]) !== negative) {
            const start = i;
            while (i + 1 < 65536 && Boolean(included[i + 1]) !== negative)
                i++;
            result += hex(start) + (i === start ? '' : '-' + hex(i));
        }
    return result;
}
function propertyRanges(name) {
    return nativeUnicodeRanges[name] ?? (name.length === 1 ? Object.entries(nativeUnicodeRanges)
        .filter(([key]) => key[0] === name).flatMap(([, value]) => value) : undefined);
}
/** Checks and translates in one pass so literal delimiters retain their native class context. */
function translateCharacters(pattern, unicode) {
    let result = '', classStart, classFirst = false, classNegated = false, groups = 0;
    for (let i = 0; i < pattern.length; i++) {
        const c = pattern[i];
        if (c === '\\') {
            if (++i === pattern.length)
                parseError(pattern, i, 'Illegal \\ at end of pattern.');
            classFirst = false;
            const escape = pattern[i];
            let ranges;
            if (escape === 's' || escape === 'S')
                ranges = unicode ? unicodeSpace : ecmaSpace;
            else if (escape === 'd' || escape === 'D')
                ranges = unicode ? nativeUnicodeRanges.Nd : [[48, 57]];
            else if (escape === 'w' || escape === 'W')
                ranges = unicode ? ['Lu', 'Ll', 'Lt', 'Lm', 'Lo', 'Mn', 'Nd', 'Pc'].flatMap(name => nativeUnicodeRanges[name])
                    : [[48, 57], [65, 90], [95, 95], [97, 122], [304, 304]];
            else if ((escape === 'p' || escape === 'P') && pattern[i + 1] === '{') {
                const end = pattern.indexOf('}', i + 2), name = pattern.slice(i + 2, end);
                ranges = propertyRanges(name);
                if (end < 0 || !ranges)
                    parseError(pattern, end < 0 ? pattern.length : end + 1, `Unknown property '${name}'.`);
                i = end;
            }
            else if (escape === 'u' || escape === 'x') {
                const length = escape === 'u' ? 4 : 2, start = i + 1;
                if (start + length > pattern.length)
                    parseError(pattern, start, 'Insufficient or invalid hexadecimal digits.');
                for (let j = start; j < start + length; j++)
                    if (!/[0-9a-fA-F]/.test(pattern[j]))
                        parseError(pattern, j + 1, 'Insufficient or invalid hexadecimal digits.');
                result += '\\' + escape + pattern.slice(start, start + length);
                i += length;
                continue;
            }
            if (ranges) {
                const contents = classContents(ranges, 'SDWP'.includes(escape));
                result += classStart !== undefined ? contents : '[' + contents + ']';
            }
            else
                result += '\\' + escape;
            continue;
        }
        if (classStart !== undefined) {
            if (c === '^' && classFirst && !classNegated) {
                classNegated = true;
                // ECMAScript permits the empty negated class [^]; default mode treats its first ] as a literal.
                if (!unicode)
                    classFirst = false;
                result += c;
            }
            else if (c === ']' && !classFirst) {
                classStart = undefined;
                result += c;
            }
            else {
                result += c === ']' ? '\\]' : c;
                classFirst = false;
            }
            continue;
        }
        if (c === '[') {
            classStart = i;
            classFirst = true;
            classNegated = false;
            result += c;
        }
        else if (c === '(') {
            groups++;
            result += c;
        }
        else if (c === ')') {
            if (!groups)
                parseError(pattern, i + 1, "Too many )'s.");
            groups--;
            result += c;
        }
        else if (c === '.')
            result += '[^\\n]';
        else if (c === '$')
            result += '(?=\\n?(?![\\u0000-\\uffff]))';
        else
            result += c;
    }
    if (classStart !== undefined)
        parseError(pattern, pattern.length, 'Unterminated [] set.');
    if (groups)
        parseError(pattern, pattern.length, "Not enough )'s.");
    return result;
}
export function nativeRegex(patternInput) {
    const pattern = normalize(patternInput);
    return new RegExp(translateCharacters(pattern, requiresUnicode(pattern)));
}
export function nativeRegexFormat(pattern) {
    // CheckRegex inspects every backslash before its separate translation pass.
    for (let i = 0; i < pattern.length - 1; i++)
        if (pattern[i] === '\\' && 'aeAGzZ'.includes(pattern[i + 1]))
            return false;
    let translated = '', inClass = false;
    for (let i = 0; i < pattern.length; i++) {
        const c = pattern[i];
        if (c === '\\') {
            const next = pattern[i + 1];
            translated += c;
            if (next !== undefined)
                translated += pattern[++i];
            continue;
        }
        if (inClass) {
            if (c === ']')
                inClass = false;
            translated += c;
            continue;
        }
        if (c === '[') {
            if (pattern[i + 1] === ']') {
                translated += '(?!)';
                i++;
                continue;
            }
            if (pattern.slice(i + 1, i + 3) === '^]') {
                translated += '[\\s\\S]';
                i += 2;
                continue;
            }
            inClass = true;
        }
        else if (c === '(' && pattern[i + 1] === '?') {
            const prefix = pattern.slice(i + 2);
            if (!/^(?:[:=!<]|[ims]+(?:-[ims]+)?:|-[ims]+:)/.test(prefix))
                return false;
        }
        translated += c;
    }
    try {
        parseNativeSchemaRegex(translated);
        return true;
    }
    catch {
        return false;
    }
}
