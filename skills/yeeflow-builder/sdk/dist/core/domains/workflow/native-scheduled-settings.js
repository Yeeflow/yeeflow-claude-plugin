// ScheduledWorkflowConfigureSettingsTool: complete contract composition and normalization.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray } from '../../native-json-dom.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { nativeScheduledWorkflowSettingsJsonType } from './native-workflow-definitions.js';
const schemaPath = 'schemas/workflow/scheduled-settings/schema.json', timezonePath = 'timezone/timezone.json';
const configurationOwner = 'scheduled_workflow_configure_settings';
function fail(kind, message) { throw new NativeChildRuntimeError(kind, message); }
const text = (object, key) => object.get(key)?.getValue('System.String') ?? null;
function distinct(values) {
    const seen = new Set(), result = [];
    for (const value of values) {
        const key = ordinalIgnoreCaseKey(value);
        if (!seen.has(key)) {
            seen.add(key);
            result.push(value);
        }
    }
    return result;
}
function utcOffset(displayName) {
    if (displayName === null || isBuilderWhitespace(displayName) || !displayName.startsWith('('))
        return null;
    const end = displayName.indexOf(')');
    return end > 1 ? displayName.slice(1, end) : null;
}
function* aliases(zone) {
    yield text(zone, 'be');
    yield text(zone, 'fe');
    const name = text(zone, 'name');
    yield name;
    yield utcOffset(name);
}
export function resolveNativeScheduledTimeZone(value, zones) {
    const candidate = ordinalIgnoreCaseKey(trimBuilderWhitespace(value));
    const objects = [...zones].filter((zone) => zone instanceof NativeJsonDomObject);
    const exact = objects.filter(zone => [...aliases(zone)].some(alias => alias !== null && ordinalIgnoreCaseKey(alias) === candidate));
    const matches = exact.length > 0 ? exact : objects.filter(zone => { const offset = utcOffset(text(zone, 'name')); return offset !== null && ordinalIgnoreCaseKey(offset) === candidate; });
    const backends = distinct(matches.map(zone => text(zone, 'be')).filter((value) => value !== null && !isBuilderWhitespace(value)));
    return backends.length === 1 ? { success: true, backend: backends[0] } : { success: false, error: backends.length > 1
            ? `TimeZone '${value}' is ambiguous. Use the timezone resource's full display name or frontend value (for example 'Asia/Shanghai') instead of a UTC offset alone.`
            : `TimeZone '${value}' was not found in the timezone resource. Use a resource display name, frontend value, or backend value.` };
}
/** Lookup is only the actual IReadOnlyDictionary.TryGetValue operation, preserving its comparer and Source order. */
export function buildNativeScheduledSettingsContract(snapshot, readRunContext, hashContext) {
    const document = (path) => {
        if (snapshot === null)
            fail('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (snapshot.Resources === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        let result = null, found = false;
        for (const resource of snapshot.Resources) {
            if (resource === null)
                fail('NullReferenceException', 'Object reference not set to an instance of an object.');
            if (resource.RelativePath !== null && ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(path)) {
                if (found)
                    fail('InvalidOperationException', 'Sequence contains more than one matching element');
                found = true;
                result = resource.Content;
            }
        }
        return result ?? fail('AIBuilderConfigurationException', `WorkflowAgent must preload '${path}' before ${configurationOwner} can be created.`);
    };
    const parse = (json) => NativeJsonDomNode.parse(json, undefined, {}, hashContext);
    const settings = parse(document(schemaPath))?.asObject() ?? fail('AIBuilderConfigurationException', `Scheduled Settings schema '${schemaPath}' must be a JSON object.`);
    settings.remove('$schema');
    settings.remove('$id');
    const zones = parse(document(timezonePath))?.asArray() ?? fail('AIBuilderConfigurationException', `Timezone resource '${timezonePath}' must be a JSON array.`);
    const accepted = distinct([...zones].filter((zone) => zone instanceof NativeJsonDomObject)
        .flatMap(zone => [...aliases(zone)]).filter((value) => value !== null && !isBuilderWhitespace(value)));
    if (accepted.length === 0)
        fail('AIBuilderConfigurationException', `Timezone resource '${timezonePath}' contains no usable timezone values.`);
    const timeZone = settings.get('properties')?.get('TimeZone')?.asObject()
        ?? fail('AIBuilderConfigurationException', `Scheduled Settings schema '${schemaPath}' must define properties.TimeZone.`);
    const configured = readRunContext('timeZone');
    let DefaultTimeZone = 'UTC';
    if (configured?.valueKind === 'String' && !isBuilderWhitespace(configured.getString())) {
        const resolved = resolveNativeScheduledTimeZone(configured.getString(), zones);
        if (resolved.success)
            DefaultTimeZone = resolved.backend;
    }
    const value = (text) => parse(serializeNativeJson(text, { kind: 'string' }));
    timeZone.set('default', value(DefaultTimeZone));
    timeZone.set('enum', new NativeJsonDomArray(accepted.map(value), undefined, hashContext));
    const required = settings.get('required')?.asArray() ?? fail('AIBuilderConfigurationException', `Scheduled Settings schema '${schemaPath}' must define required properties.`);
    settings.set('required', new NativeJsonDomArray([...required].filter(item => item?.getValue('System.String') !== 'TimeZone')
        .map(item => item?.deepClone() ?? fail('NullReferenceException', 'Object reference not set to an instance of an object.')), undefined, hashContext));
    const root = parse('{"type":"object","additionalProperties":false,"required":["settings"],"properties":{}}').asObject();
    root.get('properties').asObject().set('settings', settings);
    return { InputSchemaJson: root.toJsonString(), DefaultTimeZone, Zones: zones };
}
/** DateOnly.TryParseExact yyyy-MM-dd/InvariantCulture/None: complete finite Gregorian date domain. */
function dateKey(value) {
    if (value === null || value.length !== 10 || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value))
        return null;
    const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8));
    if (year < 1 || month < 1 || month > 12 || day < 1)
        return null;
    const lengths = [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return day <= lengths[month - 1] ? year * 10000 + month * 100 + day : null;
}
export function evaluateNativeScheduledSettings(settings, contract, hashContext) {
    const invalid = (message = 'Settings do not match the scheduled workflow contract.') => ({ accepted: false, code: 'scheduled_workflow_settings_invalid', message });
    const normalized = NativeJsonDomNode.parse(settings.getRawText(), undefined, {}, hashContext)?.asObject() ?? fail('JsonException', 'Settings must be an object.');
    const configured = normalized.get('TimeZone');
    if (configured === null)
        normalized.set('TimeZone', NativeJsonDomNode.parse(serializeNativeJson(contract.DefaultTimeZone, { kind: 'string' }), undefined, {}, hashContext));
    else if (configured.getValueKind() === 'String') {
        const resolved = resolveNativeScheduledTimeZone(configured.getValue('System.String'), contract.Zones);
        if (!resolved.success)
            return { accepted: false, code: 'scheduled_workflow_timezone_invalid', message: resolved.error };
        normalized.set('TimeZone', NativeJsonDomNode.parse(serializeNativeJson(resolved.backend, { kind: 'string' }), undefined, {}, hashContext));
    }
    const element = new NativeJsonElement(normalized.toJsonString('default')), frequency = element.tryGetProperty('Frequency'), values = element.tryGetProperty('Values');
    if (frequency?.valueKind === 'String' && ['1', '2'].includes(frequency.getString()) && (values?.valueKind !== 'Array' || values.getArrayLength() === 0))
        return invalid('Weekly and Monthly schedules require non-empty Values from the approved plan. Weekly: 0=Sunday through 6=Saturday; Monthly: 1-31, or 0 for the last day. StartDate does not determine the selected recurrence days.');
    const input = serializeNativeJson({ settings: element }, { kind: 'object', name: 'System.Object', members: [{ name: 'settings', type: { kind: 'json-element' } }] });
    if (!compileNativeJsonSchemaRaw(contract.InputSchemaJson).evaluateHierarchyText(input).valid)
        return invalid();
    let parsed;
    try {
        parsed = deserializeNativeJson(element.getRawText(), nativeScheduledWorkflowSettingsJsonType, 'context')
            ?? fail('JsonException', 'Settings are empty.');
    }
    catch (error) {
        if (!(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException') && !(error instanceof NativeChildRuntimeError && error.exceptionType === 'JsonException'))
            throw error;
        return invalid();
    }
    const start = dateKey(parsed.StartDate), end = dateKey(parsed.EndDate);
    if (start === null || end === null || end <= start)
        return invalid('EndDate must be a real yyyy-MM-dd date later than StartDate.');
    if (parsed.IsWorkday && parsed.Frequency !== '0')
        return invalid('IsWorkday is supported only for Daily Frequency (0).');
    if (parsed.Values !== null && parsed.Frequency === '0')
        return invalid('Values is supported only for Weekly or Monthly Frequency.');
    return { accepted: true, Settings: parsed };
}
