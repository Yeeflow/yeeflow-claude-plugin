import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset } from '../../native-json-date-time-offset.js';
export const datePickerMode = 'date_type';
export const datePickerTimeZoneResource = 'timezone/timezone.json';
const unixEpochTicks = 621355968000000000n;
const utcOffset = () => ({ offsetTicks: '0' });
function zoneCandidates(timeZone) {
    if (typeof timeZone === 'string') {
        const zone = trimBuilderWhitespace(timeZone);
        if (!zone.startsWith('{'))
            return zone ? [zone] : [];
        try {
            timeZone = JSON.parse(zone);
        }
        catch {
            return [];
        }
    }
    if (timeZone === null || typeof timeZone !== 'object')
        return [];
    const profile = timeZone;
    return [profile.fe, profile.be].flatMap(value => typeof value === 'string' && !isBuilderWhitespace(value) ? [trimBuilderWhitespace(value)] : []);
}
function zoneFormat(zone) {
    if (/^[+-]/.test(zone))
        return undefined;
    try {
        return new Intl.DateTimeFormat('en', { timeZone: zone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit' });
    }
    catch (error) {
        if (!(error instanceof RangeError))
            throw error;
    }
}
function timeZoneFormat(timeZone, loadZones) {
    let zones;
    for (const candidate of zoneCandidates(timeZone)) {
        const direct = zoneFormat(candidate);
        if (direct)
            return direct;
        zones ??= loadZones();
        if (!Array.isArray(zones))
            continue;
        const mapped = zones.find(entry => typeof entry?.be === 'string' && entry.be.toLowerCase() === candidate.toLowerCase());
        const format = typeof mapped?.fe === 'string' ? zoneFormat(mapped.fe) : undefined;
        if (format)
            return format;
    }
}
export function validateSpecifiedDatePickerDefault(defaultValue, invalid) {
    if (typeof defaultValue === 'string' && readNativeJsonDateTimeOffsetToken(JSON.stringify(defaultValue), utcOffset))
        return defaultValue;
    return invalid('DefaultValue', "Rules.date_type '1' requires a valid ISO date in DefaultValue.");
}
export function resolveDatePickerDefault(mode, defaultValue, context, loadZones, invalid) {
    if (mode === 'none')
        return undefined;
    if (mode === '1')
        return validateSpecifiedDatePickerDefault(defaultValue, invalid);
    if (mode !== '0')
        return invalid('Rules.date_type', "Rules.date_type must be the string 'none', '0', or '1'.");
    const timestamp = context.currentTime;
    const parsed = typeof timestamp === 'string' ? readNativeJsonDateTimeOffsetToken(JSON.stringify(timestamp), utcOffset) : undefined;
    if (!parsed)
        return invalid('DefaultValue', "The run context currentTime must be a valid ISO date-time for a 'today' default.");
    const format = timeZoneFormat(context.timeZone, loadZones);
    if (!format)
        return writeNativeJsonDateTimeOffset(parsed).slice(1, 11);
    const ticks = parsed.utcTicks - unixEpochTicks;
    const utcMilliseconds = Number((ticks < 0n ? ticks - 9999n : ticks) / 10000n);
    const parts = new Map(format.formatToParts(utcMilliseconds).map(part => [part.type, part.value]));
    return `${parts.get('year').padStart(4, '0')}-${parts.get('month')}-${parts.get('day')}`;
}
