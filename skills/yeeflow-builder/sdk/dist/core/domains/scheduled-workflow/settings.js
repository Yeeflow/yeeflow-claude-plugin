import { assertJson, object, requireValue } from '../../../contracts/values.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { trimBuilderWhitespace as trim } from '../../../contracts/text.js';
export const SCHEDULED_SETTINGS_RESOURCES = [
    ['schemas/workflow/scheduled-settings/schema.json', 'Schema'], ['timezone/timezone.json', 'Timezone'],
];
function contract(resources) {
    const fixed = requireFixedResources(resources, SCHEDULED_SETTINGS_RESOURCES);
    const schema = object(JSON.parse(fixed.get(SCHEDULED_SETTINGS_RESOURCES[0][0]).content), 'scheduled-settings-schema');
    const zones = JSON.parse(fixed.get(SCHEDULED_SETTINGS_RESOURCES[1][0]).content);
    requireValue(Array.isArray(zones), 'ScheduledTimezonesUnavailable', 'timezone');
    return { schema, zones: zones.filter((z) => z !== null && typeof z === 'object' && ['name', 'fe', 'be'].every(k => typeof z[k] === 'string')) };
}
function resolve(value, zones) {
    const candidate = ordinalIgnoreCaseKey(trim(value)), offset = (name) => name.startsWith('(') && name.indexOf(')') > 1 ? name.slice(1, name.indexOf(')')) : undefined;
    const matches = zones.filter(zone => [zone.name, zone.fe, zone.be, offset(zone.name)].some(alias => alias !== undefined && ordinalIgnoreCaseKey(alias) === candidate));
    const backend = [...new Set(matches.filter(zone => trim(zone.be)).map(zone => ordinalIgnoreCaseKey(zone.be)))];
    if (backend.length === 1)
        return { zone: matches.find(zone => ordinalIgnoreCaseKey(zone.be) === backend[0]) };
    return { error: backend.length > 1
            ? `TimeZone '${value}' is ambiguous. Use the timezone resource's full display name or frontend value (for example 'Asia/Shanghai') instead of a UTC offset alone.`
            : `TimeZone '${value}' was not found in the timezone resource. Use a resource display name, frontend value, or backend value.` };
}
export function resolveScheduledSettingsTimeZone(value, resources) {
    return resolve(value, contract(resources).zones);
}
function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
        return false;
    const [year, month, day] = value.split('-').map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return year > 0 && month >= 1 && month <= 12 && day > 0 && day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
/** ScheduledWorkflowConfigureSettingsTool's complete normalization and rejection stages.
 * The caller supplies its fixed Catalog documents and trusted Run timeZone; values are never mutated. */
export function configureScheduledWorkflowSettings(input, resources, runTimeZone, workflowType = 3) {
    assertJson(input);
    const reject = (message, code = 'scheduled_workflow_settings_invalid') => ({ configured: false, code, message });
    if (workflowType !== 3)
        return reject('Scheduled Settings can only be configured for WorkflowType 3.', 'scheduled_workflow_required');
    const { schema, zones } = contract(resources), settings = structuredClone(object(input, 'settings'));
    const defaultZone = runTimeZone && trim(runTimeZone) ? resolve(runTimeZone, zones) : undefined;
    if (settings.TimeZone === undefined || settings.TimeZone === null)
        settings.TimeZone = defaultZone && 'zone' in defaultZone ? defaultZone.zone.be : 'UTC';
    else if (typeof settings.TimeZone === 'string') {
        const selected = resolve(settings.TimeZone, zones);
        if ('error' in selected)
            return reject(selected.error, 'scheduled_workflow_timezone_invalid');
        settings.TimeZone = selected.zone.be;
    }
    if (typeof settings.Frequency === 'string' && ['1', '2'].includes(settings.Frequency) && (!Array.isArray(settings.Values) || !settings.Values.length))
        return reject('Weekly and Monthly schedules require non-empty Values from the approved plan. Weekly: 0=Sunday through 6=Saturday; Monthly: 1-31, or 0 for the last day. StartDate does not determine the selected recurrence days.');
    delete schema.$schema;
    delete schema.$id;
    const zoneSchema = object(object(schema.properties, 'properties').TimeZone, 'TimeZone');
    zoneSchema.enum = [...new Set(zones.flatMap(zone => [zone.name, zone.fe, zone.be, zone.name.startsWith('(') ? zone.name.slice(1, zone.name.indexOf(')')) : '']).filter(Boolean))];
    schema.required = schema.required.filter(name => name !== 'TimeZone');
    if (!compileJsonSchema(schema).evaluate(settings).valid)
        return reject('Settings do not match the scheduled workflow contract.');
    if (typeof settings.Interval !== 'number' || settings.Interval > 2147483647)
        return reject('Settings do not match the scheduled workflow contract.');
    if (!date(settings.StartDate) || !date(settings.EndDate) || settings.EndDate <= settings.StartDate)
        return reject('EndDate must be a real yyyy-MM-dd date later than StartDate.');
    if (settings.IsWorkday && settings.Frequency !== '0')
        return reject('IsWorkday is supported only for Daily Frequency (0).');
    if (settings.Values !== undefined && settings.Values !== null && settings.Frequency === '0')
        return reject('Values is supported only for Weekly or Monthly Frequency.');
    return { configured: true, settings: settings };
}
