// JsonSchema.Net 9.6.0 RFC 3986/3987/6570 format rules; MIT, see json-schema-native-LICENSE.txt.
const ascii = (c) => /^[A-Za-z0-9._~-]$/.test(c);
const exact = (pattern, value) => pattern.exec(value)?.[0] === value;
const subdelim = (c) => "!$&'()*+,;=".includes(c);
const ucs = (c) => c >= 0xa0 && c <= 0xd7ff || c >= 0xf900 && c <= 0xfdcf
    || c >= 0xfdd0 && c <= 0xfdef || c >= 0xfff0 && c <= 0xfffd;
const privateBmp = (c) => c >= 0xe000 && c <= 0xf8ff;
const high = (c) => c >= 0xd800 && c <= 0xdbff;
const low = (c) => c >= 0xdc00 && c <= 0xdfff;
function characters(text, allowed, iri, privateQuery = false) {
    for (let i = 0; i < text.length; i++) {
        const c = text[i], code = text.charCodeAt(i);
        if (allowed(c))
            continue;
        if (c === '%' && /^[0-9A-Fa-f]{2}$/.test(text.slice(i + 1, i + 3))) {
            i += 2;
            continue;
        }
        if (iri && (ucs(code) || privateQuery && privateBmp(code)))
            continue;
        if (iri && high(code) && low(text.charCodeAt(i + 1))) {
            i++;
            continue;
        }
        return false;
    }
    return true;
}
export function nativeIpv4(value) {
    const parts = value.split('.');
    return parts.length === 4 && parts.every(p => exact(/(?:0|[1-9][0-9]{0,2})/, p) && Number(p) <= 255);
}
export function nativeIpv6(value) {
    function count(part, trailingIpv4) {
        if (part === '')
            return 0;
        let count = 0;
        const groups = part.split(':');
        for (const [i, group] of groups.entries()) {
            if (trailingIpv4 && i === groups.length - 1 && group.includes('.')) {
                if (!nativeIpv4(group))
                    return undefined;
                count += 2;
            }
            else {
                if (!exact(/[a-fA-F0-9]{1,4}/, group))
                    return undefined;
                count++;
            }
        }
        return count;
    }
    const compression = value.indexOf('::');
    if (compression < 0)
        return count(value, true) === 8;
    if (value.indexOf('::', compression + 1) >= 0)
        return false;
    const head = count(value.slice(0, compression), false), tail = count(value.slice(compression + 2), true);
    return head !== undefined && tail !== undefined && head + tail <= 7;
}
function authority(value, iri) {
    const at = value.indexOf('@');
    if (at >= 0 && !characters(value.slice(0, at), c => ascii(c) || subdelim(c) || c === ':', iri))
        return false;
    const hostAndPort = value.slice(at + 1);
    let authorityHost, port;
    if (hostAndPort.startsWith('[')) {
        const close = hostAndPort.indexOf(']');
        if (close < 0)
            return false;
        authorityHost = hostAndPort.slice(0, close + 1);
        if (close + 1 < hostAndPort.length) {
            if (hostAndPort[close + 1] !== ':')
                return false;
            port = hostAndPort.slice(close + 2);
        }
    }
    else {
        const colon = hostAndPort.indexOf(':');
        authorityHost = colon < 0 ? hostAndPort : hostAndPort.slice(0, colon);
        if (colon >= 0)
            port = hostAndPort.slice(colon + 1);
    }
    if (port !== undefined && !exact(/[0-9]*/, port))
        return false;
    if (authorityHost.startsWith('[')) {
        const ip = authorityHost.slice(1, -1);
        if (/^[vV]/.test(ip)) {
            const future = /^[vV][a-fA-F0-9]+\.(.+)$/.exec(ip);
            return !!future && future[0] === ip && [...future[1]].every(c => ascii(c) || subdelim(c) || c === ':');
        }
        return nativeIpv6(ip);
    }
    return characters(authorityHost, c => ascii(c) || subdelim(c), iri);
}
/** Preserves the native UTF-16 ucschar and surrogate-pair rules, including private IRI query characters. */
export function nativeUri(value, absolute, iri) {
    const fragmentAt = value.indexOf('#'), fragment = fragmentAt < 0 ? undefined : value.slice(fragmentAt + 1);
    const beforeFragment = fragmentAt < 0 ? value : value.slice(0, fragmentAt);
    const queryAt = beforeFragment.indexOf('?'), query = queryAt < 0 ? undefined : beforeFragment.slice(queryAt + 1);
    let path = queryAt < 0 ? beforeFragment : beforeFragment.slice(0, queryAt);
    const pchar = (c) => ascii(c) || subdelim(c) || c === ':' || c === '@';
    if (query !== undefined && !characters(query, c => pchar(c) || c === '/' || c === '?', iri, true))
        return false;
    if (fragment !== undefined && !characters(fragment, c => pchar(c) || c === '/' || c === '?', iri))
        return false;
    const scheme = /^[A-Za-z][A-Za-z0-9+.-]*:/.exec(path);
    if (scheme)
        path = path.slice(scheme[0].length);
    else if (absolute)
        return false;
    if (path.startsWith('//')) {
        const slash = path.indexOf('/', 2), authorityHost = slash < 0 ? path.slice(2) : path.slice(2, slash);
        if (!authority(authorityHost, iri))
            return false;
        path = slash < 0 ? '' : path.slice(slash);
    }
    else if (!scheme && !path.startsWith('/') && path.split('/')[0].includes(':'))
        return false;
    return characters(path, c => pchar(c) || c === '/', iri);
}
export function nativeUriTemplate(value) {
    for (let i = 0; i < value.length; i++) {
        const c = value[i], code = value.charCodeAt(i);
        if (c === '{') {
            const close = value.indexOf('}', i + 1);
            if (close < 0)
                return false;
            const expression = value.slice(i + 1, close).replace(/^[+#./;?&=,!@|]/, '');
            const varchar = '(?:[A-Za-z0-9_]|%[A-Fa-f0-9]{2})';
            const varspec = new RegExp('^' + varchar + '+(?:\\.' + varchar + '+)*(?::[1-9][0-9]{0,3}|\\*)?$');
            if (!expression.split(',').every(v => exact(varspec, v)))
                return false;
            i = close;
            continue;
        }
        if (c === '%') {
            if (!/^[0-9a-fA-F]{2}$/.test(value.slice(i + 1, i + 3)))
                return false;
            i += 2;
            continue;
        }
        if (code >= 0x80 && (ucs(code) || privateBmp(code)))
            continue;
        if (high(code) && low(value.charCodeAt(i + 1))) {
            i++;
            continue;
        }
        if (code > 0x20 && code < 0x7f && !'"<>\\^`{|}'.includes(c))
            continue;
        return false;
    }
    return true;
}
