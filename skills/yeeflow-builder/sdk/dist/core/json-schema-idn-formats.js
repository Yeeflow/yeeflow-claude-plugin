// JsonSchema.Net 9.6.0 IDNA/Punycode rules, including its contextual and Bidi approximations.
// MIT, see json-schema-native-LICENSE.txt.
const letter = (c) => /^\p{L}$/u.test(c);
const nonspacing = (c) => /^\p{Mn}$/u.test(c);
const transparent = (c) => /^[\p{Mn}\p{Me}\p{Cf}]$/u.test(c);
const rtl = (c) => letter(c) && /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(c);
const ltr = (c) => letter(c) && !rtl(c);
const arabicNumber = (c) => /[\u0600-\u0605\u0660-\u0669\u066b\u066c\u06dd]/.test(c);
const europeanNumber = (c) => /[0-9\u06f0-\u06f9\uff10-\uff19]/.test(c);
const virama = (c) => /[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0bcd\u0c4d\u0ccd\u0d4d\u0dca]/.test(c);
const rightJoining = (c) => /[آ-إاةد-زوٱ-ٳٵ-ٷڈ-ڙۀۃ-ۋۍۏےۓەۮۯݙ-ݛݫݬݱݳݴݸݹܐܕ-ܙܞܨܪܬܯݍ]/.test(c);
function joining(c) {
    if (/[‌‍ءٴ]/.test(c))
        return 'U';
    if (transparent(c))
        return 'T';
    if (!letter(c))
        return 'U';
    if (rightJoining(c))
        return 'R';
    return /[ؠ-ۿܐ-ݿߊ-ߪࡠ-ࣉᠠ-ᡸ]/.test(c) ? 'D' : 'U';
}
function joiningNeighbors(label, index) {
    let before = index - 1, after = index + 1;
    while (before >= 0 && joining(label[before]) === 'T')
        before--;
    while (after < label.length && joining(label[after]) === 'T')
        after++;
    return before >= 0 && /[LD]/.test(joining(label[before])) && after < label.length && /[RD]/.test(joining(label[after]));
}
function allowedCategory(c) {
    if (/[\u00b7\u0375\u05f3\u05f4\u06fd\u06fe\u0f0b\u3007\u30fb]/.test(c))
        return true;
    if (/[\u0640\u07fa\u302e\u302f\u3031-\u3035\u303b]/.test(c))
        return false;
    return !/[\p{P}\p{S}\p{Z}\p{Cc}\p{Co}]/u.test(c);
}
function validLabel(label) {
    if (!label || label.startsWith('-') || label.endsWith('-') || label.slice(2, 4) === '--')
        return false;
    for (let i = 0; i < label.length; i++) {
        const c = label[i], code = label.charCodeAt(i);
        if (code < 128) {
            if (!/^[A-Za-z0-9-]$/.test(c))
                return false;
        }
        else if (code >= 0xd800 && code <= 0xdbff) {
            const low = label.charCodeAt(++i);
            if (!(low >= 0xdc00 && low <= 0xdfff))
                return false;
        }
        else if (code >= 0xdc00 && code <= 0xdfff || !allowedCategory(c))
            return false;
    }
    if (/^[\p{Mn}\p{Mc}\p{Me}]/u.test(label[0]))
        return false;
    for (let i = 0; i < label.length; i++) {
        const c = label[i];
        if (c === '·' && (label[i - 1] !== 'l' || label[i + 1] !== 'l'))
            return false;
        if (c === '͵' && !/[\u0370-\u03ff]/.test(label[i + 1] ?? ''))
            return false;
        if (/[׳״]/.test(c) && !/[\u0590-\u05ff]/.test(label[i - 1] ?? ''))
            return false;
        if (c === '・' && ![...label].some(ch => ch !== '・' && /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/.test(ch)))
            return false;
        if (/[\u0660-\u0669]/.test(c) && /[\u06f0-\u06f9]/.test(label) || /[\u06f0-\u06f9]/.test(c) && /[\u0660-\u0669]/.test(label))
            return false;
        if (c === '‍' && !(i > 0 && nonspacing(label[i - 1]) && virama(label[i - 1])))
            return false;
        if (c === '‌' && !(i > 0 && virama(label[i - 1])) && !joiningNeighbors(label, i))
            return false;
    }
    return true;
}
function bidi(label) {
    const isRtl = rtl(label[0]);
    if (!isRtl && !ltr(label[0]))
        return false;
    let european = false, arabic = false;
    for (let i = 0; i < label.length; i++) {
        const c = label[i];
        if (isRtl ? ltr(c) : rtl(c) || arabicNumber(c))
            return false;
        european ||= europeanNumber(c);
        arabic ||= arabicNumber(c);
    }
    if (isRtl && european && arabic)
        return false;
    let end = label.length - 1;
    while (end > 0 && /^[\p{Mn}\p{Me}]$/u.test(label[end]))
        end--;
    const last = label[end];
    return isRtl ? rtl(last) || europeanNumber(last) || arabicNumber(last) : ltr(last) || europeanNumber(last);
}
const threshold = (k, bias) => k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
function adapt(delta, count, first) {
    delta = Math.floor(delta / (first ? 700 : 2));
    delta += Math.floor(delta / count);
    let k = 0;
    while (delta > 455) {
        delta = Math.floor(delta / 35);
        k += 36;
    }
    return k + Math.floor(36 * delta / (delta + 38));
}
const encodeDigit = (v) => String.fromCharCode(v < 26 ? 97 + v : 48 + v - 26);
const decodeDigit = (c) => /^[0-9]$/.test(c) ? c.charCodeAt(0) - 48 + 26
    : /^[a-z]$/i.test(c) ? c.toLowerCase().charCodeAt(0) - 97 : -1;
function encodePunycode(value) {
    const points = [...value].map(c => c.codePointAt(0)), basic = points.filter(p => p < 128);
    let output = basic.map(p => String.fromCharCode(p)).join('');
    if (basic.length)
        output += '-';
    let n = 128, delta = 0, bias = 72, handled = basic.length;
    while (handled < points.length) {
        const m = Math.min(...points.filter(p => p >= n));
        delta += (m - n) * (handled + 1);
        n = m;
        for (const point of points) {
            if (point < n)
                delta++;
            if (point !== n)
                continue;
            let q = delta;
            for (let k = 36;; k += 36) {
                const t = threshold(k, bias);
                if (q < t)
                    break;
                output += encodeDigit(t + (q - t) % (36 - t));
                q = Math.floor((q - t) / (36 - t));
            }
            output += encodeDigit(q);
            bias = adapt(delta, handled + 1, handled === basic.length);
            delta = 0;
            handled++;
        }
        delta++;
        n++;
    }
    return output;
}
function decodePunycode(encoded) {
    const delimiter = encoded.lastIndexOf('-'), points = [];
    for (let i = 0; i < delimiter; i++) {
        const p = encoded.charCodeAt(i);
        if (p >= 128)
            return undefined;
        points.push(p);
    }
    const basicCount = points.length;
    let n = 128, index = 0, bias = 72;
    for (let position = delimiter > 0 ? delimiter + 1 : 0; position < encoded.length;) {
        const oldIndex = index;
        let weight = 1;
        for (let k = 36;; k += 36) {
            if (position >= encoded.length)
                return undefined;
            const digit = decodeDigit(encoded[position++]);
            if (digit < 0)
                return undefined;
            index += digit * weight;
            if (index > 2147483647)
                return undefined;
            const t = threshold(k, bias);
            if (digit < t)
                break;
            weight *= 36 - t;
            if (weight > 2147483647)
                return undefined;
        }
        if (points.length === 63)
            return undefined;
        bias = adapt(index - oldIndex, points.length + 1, oldIndex === 0);
        n += Math.floor(index / (points.length + 1));
        index %= points.length + 1;
        if (n > 0x10ffff || n >= 0xd800 && n <= 0xdfff)
            return undefined;
        points.splice(index, 0, n);
        index++;
    }
    if (points.length === basicCount)
        return undefined;
    const decoded = String.fromCodePoint(...points);
    return encodePunycode(decoded).toLowerCase() === encoded.toLowerCase() ? decoded : undefined;
}
const ace = (value) => value.slice(0, 4).toLowerCase() === 'xn--';
const isAscii = (value) => [...value].every(c => c.charCodeAt(0) < 128);
function ulabel(value) {
    if (!value || value.length > 63)
        return undefined;
    if (ace(value)) {
        const decoded = decodePunycode(value.slice(4));
        return decoded === undefined ? undefined : { label: decoded, aceLength: value.length };
    }
    if (!isAscii(value) && /[-－﹣]/.test(value) && value.length >= 4) {
        const mapped = value.normalize('NFKC').toLowerCase();
        if (ace(mapped)) {
            if (mapped.length > 63)
                return undefined;
            const decoded = decodePunycode(mapped.slice(4));
            return decoded === undefined ? undefined : { label: decoded, aceLength: mapped.length };
        }
    }
    return { label: value, aceLength: 0 };
}
function mappedLength(value) {
    const mapped = value.normalize('NFKC').toLowerCase();
    return ace(mapped) || isAscii(mapped) ? mapped.length : mapped.length > 63 ? 64 : encodePunycode(mapped).length + 4;
}
export function nativeIdnHostname(value) {
    if (!value || value.includes('_') || /^[.。．｡]|[.。．｡]$/.test(value))
        return false;
    const labels = value.split(/[.。．｡]/), decoded = [];
    let length = -1, estimated = false;
    for (const label of labels) {
        const converted = ulabel(label);
        if (!converted || !validLabel(converted.label))
            return false;
        decoded.push(converted.label);
        let asciiLength = converted.aceLength;
        if (!asciiLength) {
            if (isAscii(label))
                asciiLength = label.length;
            else {
                const encoded = encodePunycode(label);
                if (encoded.length <= 59) {
                    asciiLength = encoded.length + 4;
                    estimated = true;
                }
                else
                    asciiLength = mappedLength(label);
            }
        }
        if (asciiLength > 63)
            return false;
        length += 1 + asciiLength;
    }
    if (length > 253 && (!estimated || labels.reduce((n, label) => n + 1 + (isAscii(label) ? label.length : mappedLength(label)), -1) > 253))
        return false;
    return !decoded.some(l => [...l].some(c => rtl(c) || arabicNumber(c))) || decoded.every(bidi);
}
export function nativeHostname(value) {
    if (!value || value.length > 255 || value.includes('_') || value.startsWith('.') || value.endsWith('.'))
        return false;
    const labels = value.split('.'), decoded = [];
    for (const label of labels) {
        if (/[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?/.exec(label)?.[0] !== label)
            return false;
        if (label.slice(2, 4) !== '--') {
            decoded.push(label);
            continue;
        }
        if (!ace(label))
            return false;
        const converted = decodePunycode(label.slice(4));
        if (!converted || !validLabel(converted))
            return false;
        decoded.push(converted);
    }
    return !decoded.some(l => [...l].some(c => rtl(c) || arabicNumber(c))) || decoded.every(bidi);
}
