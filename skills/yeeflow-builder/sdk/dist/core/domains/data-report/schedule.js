import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { compileJsonSchema } from '../../json-schema.js';
import { nativeDataReportSetDefinitionInputSchema } from '../report/native-data-report-definition-support.js';
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = (value) => typeof value === 'string' && value.trim() ? value.trim() : undefined;
export const DATA_REPORT_TIMEZONE_RESOURCE = ['timezone/timezone.json', 'Timezone'];
function timeZoneQuery(configured) {
    let value = configured, direct;
    if (typeof configured === 'string') {
        direct = configured.trim();
        if (direct?.startsWith('{')) {
            try {
                value = JSON.parse(direct);
                direct = undefined;
            }
            catch (error) {
                return 'The schedule timeZone contains invalid JSON: ' + error.message;
            }
        }
    }
    let backend, frontend;
    if (object(value)) {
        backend = nonempty(value.be);
        frontend = nonempty(value.fe);
    }
    else if (typeof value !== 'string')
        return 'The schedule timeZone must be a timezone string or a merchant-context object containing be/fe identifiers.';
    if (!backend && !frontend && !direct)
        return 'The schedule timeZone must contain a non-empty timezone identifier.';
    return { ...(backend ? { backend } : {}), ...(frontend ? { frontend } : {}), ...(direct ? { direct } : {}) };
}
/** The input schema is extracted from the fixed authoritative Tool metadata before calling Core. */
function scheduleInput(input, runContext, inputSchema, preservedTimeZone) {
    const validation = compileJsonSchema(inputSchema).evaluate(input);
    if (!validation.valid)
        return { valid: false, error: 'Invalid schedule: times, frequency and notify must be inside schedule; notify must contain admin (Boolean) and others (user ID array), not be a top-level argument. '
                + [...new Set(validation.issues.map(issue => `schedule${issue.path}: ${issue.message}`))].slice(0, 10).join('; ') };
    const schedule = input;
    const configured = schedule.timeZone ?? preservedTimeZone ?? runContext.timeZone;
    if (configured === undefined)
        return { valid: false, error: 'The Engine run context must provide the merchant timeZone for a Data Report schedule.' };
    const query = timeZoneQuery(configured);
    return typeof query === 'string' ? { valid: false, error: query } : { valid: true, schedule, query };
}
function convertSchedule(schedule, zone) {
    if (!zone.valid)
        return zone;
    if (!zone.persistedTimeZone.trim() || !Number.isInteger(zone.baseUtcOffsetSeconds))
        throw new Error('The timezone resolver returned invalid canonical facts.');
    const normalizedTimes = schedule.times.map(value => {
        const match = /^(0?[1-9]|1[0-2]):([0-5][0-9])(AM|PM)$/.exec(value);
        if (!match)
            throw new Error(`Refresh time '${value}' must use h:mmAM/PM format.`);
        return Number(match[1]) + ':' + match[2] + match[3];
    });
    const scheduleTimes = normalizedTimes.map(value => {
        const match = /^(\d+):(\d+)(AM|PM)$/.exec(value);
        const local = (Number(match[1]) % 12 + (match[3] === 'PM' ? 12 : 0)) * 3600 + Number(match[2]) * 60;
        const utc = ((local - zone.baseUtcOffsetSeconds) % 86400 + 86400) % 86400;
        return [Math.floor(utc / 3600), Math.floor(utc / 60) % 60, utc % 60].map(v => String(v).padStart(2, '0')).join(':');
    });
    return { valid: true, schedules: { Refresh: schedule.refresh ?? true, TimeZone: zone.persistedTimeZone, Times: normalizedTimes,
            Frequency: { Type: schedule.frequency.type, Value: structuredClone(schedule.frequency.value) },
            Notify: { Admin: schedule.notify.admin, EnableOther: schedule.notify.others.length > 0, Others: structuredClone(schedule.notify.others) } }, scheduleTimes };
}
export async function prepareCompleteDataReportSchedule(input, runContext, inputSchema, resolveTimeZone, preservedTimeZone) {
    const checked = scheduleInput(input, runContext, inputSchema, preservedTimeZone);
    return checked.valid ? convertSchedule(checked.schedule, await resolveTimeZone(checked.query)) : checked;
}
export function prepareCatalogDataReportSchedule(input, merchantTimeZone, resources) {
    const schema = JSON.parse(nativeDataReportSetDefinitionInputSchema).properties.schedule;
    const checked = scheduleInput(input, merchantTimeZone === undefined ? {} : { timeZone: merchantTimeZone }, schema);
    if (!checked.valid)
        return checked;
    const entries = JSON.parse(requireFixedResource(resources, ...DATA_REPORT_TIMEZONE_RESOURCE).content);
    if (!Array.isArray(entries))
        return { valid: false, error: 'Invalid Data Report timezone catalog.' };
    const identifiers = [checked.query.backend, checked.query.frontend, checked.query.direct].filter((value) => value !== undefined);
    const matches = identifiers.map(id => entries.filter(entry => object(entry) && [entry.be, entry.fe].some(alias => typeof alias === 'string'
        && ordinalIgnoreCaseKey(alias) === ordinalIgnoreCaseKey(id))));
    const zone = matches[0]?.[0];
    if (!zone || matches.some(rows => rows.length !== 1 || rows[0] !== zone) || !nonempty(zone.be))
        return { valid: false, error: 'Data Report timeZone is unknown, ambiguous or inconsistent in the current timezone catalog: ' + identifiers.join(', ') };
    const offset = /^\(UTC(?:([+-])(\d{2}):([0-5]\d))?\)/.exec(typeof zone.name === 'string' ? zone.name : '');
    if (!offset || Number(offset[2] ?? 0) > 14)
        return { valid: false, error: 'Data Report timezone catalog has an invalid UTC offset.' };
    const baseUtcOffsetSeconds = (Number(offset[2] ?? 0) * 60 + Number(offset[3] ?? 0)) * 60 * (offset[1] === '-' ? -1 : 1);
    return convertSchedule(checked.schedule, { valid: true, persistedTimeZone: zone.be, baseUtcOffsetSeconds });
}
