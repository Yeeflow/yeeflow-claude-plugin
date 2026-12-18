// Complete registered JsonSchema.Net 9.6.0 formats, derived from d3b5142c.
// MIT, see json-schema-native-LICENSE.txt.
import { nativeHostname, nativeIdnHostname } from './json-schema-idn-formats.js';
import { nativeIpv4, nativeIpv6, nativeUri, nativeUriTemplate } from './json-schema-uri-formats.js';
import { nativeRegexFormat } from './json-schema-regex.js';
const exact = (pattern, value) => pattern.exec(value)?.[0] === value;
function date(value) {
    if (!exact(/[0-9]{4}-[0-9]{2}-[0-9]{2}/, value))
        return false;
    const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8));
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return month >= 1 && month <= 12 && day >= 1 && day <= days[month];
}
function time(value, allowLeap) {
    let local, offset;
    if (/[zZ]$/.test(value) && value.at(-1)?.toLowerCase() === 'z') {
        local = value.slice(0, -1);
        offset = 'Z';
    }
    else {
        const index = Math.max(value.lastIndexOf('+'), value.lastIndexOf('-'));
        if (index <= 0)
            return false;
        local = value.slice(0, index);
        offset = value.slice(index);
    }
    const fractions = local.split('.'), parts = fractions[0].split(':');
    if (parts.length !== 3 || !parts.every(p => exact(/[0-9]{2}/, p)))
        return false;
    if (fractions.length > 1 && !exact(/[0-9]+/, fractions[1]))
        return false;
    const [hour, minute, second] = parts.map(Number);
    if (hour > 23 || minute > 59 || second > (allowLeap ? 60 : 59))
        return false;
    let utcMinutes = hour * 60 + minute;
    if (offset !== 'Z') {
        if (!exact(/[+-][0-9]{2}:[0-9]{2}/, offset))
            return false;
        const hours = Number(offset.slice(1, 3)), minutes = Number(offset.slice(4));
        if (hours > 23 || minutes > 59)
            return false;
        utcMinutes += (offset[0] === '+' ? -1 : 1) * (hours * 60 + minutes);
    }
    return second !== 60 || ((utcMinutes % 1440) + 1440) % 1440 === 1439;
}
function dateTime(value, suffix) {
    const suffixAt = value.indexOf('['), core = suffixAt < 0 ? value : value.slice(0, suffixAt);
    if (!exact(/[0-9]{4}-[0-9]{2}-[0-9]{2}[Tt_ ][0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]+)?(?:[Zz]|[+-][0-9]{2}:[0-9]{2})/, core))
        return false;
    if (!date(core.slice(0, 10)) || !time(core.slice(11), true))
        return false;
    if (suffixAt < 0)
        return true;
    return suffix && exact(/(?:\[!?(?:(?!\.{1,2}[/\]])[A-Za-z._][A-Za-z0-9._+\-]{0,13}(?:\/(?!\.{1,2}[/\]])[A-Za-z._][A-Za-z0-9._+\-]{0,13})*|[+\-](?:[01][0-9]|2[0-3]):[0-5][0-9])\])?(?:\[!?[a-z_][a-z0-9_\-]*=[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\])*/, value.slice(suffixAt));
}
function duration(value) {
    if (!value.startsWith('P') || value.trim() !== value)
        return false;
    let index = 1;
    function component(unit) {
        let end = index;
        while (/[0-9]/.test(value[end] ?? '') && end < value.length)
            end++;
        if (value[end] !== unit)
            return false;
        index = end + 1;
        return true;
    }
    const week = component('W');
    if (week)
        return index === value.length;
    const year = component('Y'), month = component('M'), day = component('D');
    if (year && day && !month)
        return false;
    if (value[index] !== 'T')
        return (year || month || day) && index === value.length;
    index++;
    const hour = component('H'), minute = component('M'), second = component('S');
    return (hour || minute || second) && !(hour && second && !minute) && index === value.length;
}
function addressLiteral(domain) {
    if (!domain.startsWith('[') || !domain.endsWith(']'))
        return false;
    const content = domain.slice(1, -1);
    return /^IPv6:/i.test(content) ? nativeIpv6(content.slice(5)) : nativeIpv4(content);
}
function email(value) {
    let index = 0;
    if (value.startsWith('"')) {
        index++;
        while (index < value.length && value[index] !== '"') {
            if (value[index] === '\\')
                index++;
            const c = value.charCodeAt(index++);
            if (!(c >= 32 && c <= 126))
                return false;
        }
        if (value[index++] !== '"')
            return false;
    }
    else {
        for (;;) {
            const start = index;
            while (index < value.length && /[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]/.test(value[index]))
                index++;
            if (start === index)
                return false;
            if (value[index] !== '.')
                break;
            index++;
        }
    }
    if (value[index++] !== '@')
        return false;
    const domain = value.slice(index);
    if (domain.startsWith('['))
        return addressLiteral(domain);
    return !!domain && domain.split('.').every(label => label.length <= 63
        && exact(/[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?/, label));
}
function idnEmail(value) {
    if (!value.trim())
        return false;
    const at = value.lastIndexOf('@');
    if (at <= 0 || at === value.length - 1)
        return false;
    const local = value.slice(0, at), domain = value.slice(at + 1);
    if (local.startsWith('"') ? !local.endsWith('"') : local.startsWith('.') || local.endsWith('.') || local.includes('..'))
        return false;
    return domain.startsWith('[') ? addressLiteral(domain) : nativeIdnHostname(domain);
}
const jsonPointer = (value) => value === '' || value.startsWith('/') && value.split('/').slice(1).every(p => !/~(?![01])/.test(p));
function relativePointer(value) {
    const match = /^(0|[1-9][0-9]*)(?:([+-])([0-9]+))?/.exec(value);
    if (!match || Number(match[1]) > 4294967295 || match[3] !== undefined && Number(match[3]) > 2147483647)
        return false;
    const rest = value.slice(match[0].length);
    return rest === '#' || jsonPointer(rest);
}
export function installNativeFormats(engine, registryDialect = 'v1') {
    const modern = registryDialect === 'v1' || /\/v1/.test(registryDialect), leapTime = /draft-07|2019-09|2020-12/.test(registryDialect);
    const formats = {
        date, time: value => time(value, leapTime), 'date-time': value => dateTime(value, modern), duration, email,
        hostname: nativeHostname, 'idn-hostname': nativeIdnHostname, 'idn-email': idnEmail,
        ipv4: nativeIpv4, ipv6: nativeIpv6, uri: value => nativeUri(value, true, false),
        'uri-reference': value => nativeUri(value, false, false), iri: value => nativeUri(value, true, true),
        'iri-reference': value => nativeUri(value, false, true), 'uri-template': nativeUriTemplate,
        uuid: value => exact(/[A-Fa-f0-9]{8}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{12}/, value),
        regex: nativeRegexFormat, 'json-pointer': jsonPointer, 'relative-json-pointer': relativePointer
    };
    for (const [name, validate] of Object.entries(formats))
        engine.addFormat(name, { type: 'string', validate });
}
