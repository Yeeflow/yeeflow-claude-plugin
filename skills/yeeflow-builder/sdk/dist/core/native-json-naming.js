// JsonCamelCaseNamingPolicy.FixCasing, .NET Foundation MIT; see json-schema-native-LICENSE.txt.
import { nativeUnicodeRanges } from './json-schema-unicode.js';
function isUpper(code) {
    return nativeUnicodeRanges.Lu.some(([first, last]) => code >= first && code <= last);
}
/** Source UTF-16 casing control flow. Non-ASCII lowercasing needs the original host's invariant casing. */
export function nativeCamelCaseName(name) {
    if (!name.length || !isUpper(name.charCodeAt(0)))
        return name;
    const chars = name.split('');
    const lower = (index) => {
        const code = chars[index].charCodeAt(0);
        if (code > 127)
            throw new TypeError('SourceHost invariant character casing is required for non-ASCII JSON naming.');
        if (code >= 65 && code <= 90)
            chars[index] = String.fromCharCode(code + 32);
    };
    for (let i = 0; i < chars.length; i++) {
        if (i === 1 && !isUpper(chars[i].charCodeAt(0)))
            break;
        if (i > 0 && i + 1 < chars.length && !isUpper(chars[i + 1].charCodeAt(0))) {
            if (chars[i + 1] === ' ')
                lower(i);
            break;
        }
        lower(i);
    }
    return chars.join('');
}
