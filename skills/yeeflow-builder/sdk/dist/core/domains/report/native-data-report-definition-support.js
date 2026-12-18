import { NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj } from '../../native-json-dom.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { createCompleteNativeReportTitle, createCompleteNativeReportBackingFields } from './native-backing-list.js';
export const nativeDataReportSetDefinitionInputSchema = "{\n  \"type\":\"object\",\"additionalProperties\":false,\n  \"required\":[\"name\",\"description\",\"schedule\",\"resource\"],\n  \"properties\":{\n    \"name\":{\"type\":\"string\",\"minLength\":1,\"pattern\":\"\\\\S\"},\n    \"description\":{\"type\":\"string\"},\n    \"schedule\":{\n      \"description\":\"All refresh settings, including notify, belong inside this object. Example: {\\\"times\\\":[\\\"9:00AM\\\"],\\\"frequency\\\":{\\\"type\\\":1,\\\"value\\\":[]},\\\"notify\\\":{\\\"admin\\\":true,\\\"others\\\":[]}}. Never put notify beside schedule.\",\n      \"type\":\"object\",\"additionalProperties\":false,\n      \"required\":[\"times\",\"frequency\",\"notify\"],\n      \"properties\":{\n        \"refresh\":{\"type\":\"boolean\",\"description\":\"Automatic refresh switch; false retains the configured times and frequency. Omission preserves the legacy enabled default.\"},\n        \"timeZone\":{\"type\":\"string\",\"minLength\":1,\"pattern\":\"\\\\S\",\"description\":\"Explicit refresh timezone Windows or IANA ID. Omit to retain the existing timezone or default to the merchant timezone on creation.\"},\n        \"times\":{\n          \"type\":\"array\",\"minItems\":1,\"uniqueItems\":true,\n          \"items\":{\"type\":\"string\",\"pattern\":\"^(?:0?[1-9]|1[0-2]):[0-5][0-9](?:AM|PM)$\"}\n        },\n        \"frequency\":{\n          \"type\":\"object\",\"additionalProperties\":false,\n          \"required\":[\"type\",\"value\"],\n          \"properties\":{\n            \"type\":{\"type\":\"integer\",\"enum\":[1,2]},\n            \"value\":{\n              \"type\":\"array\",\"uniqueItems\":true,\n              \"items\":{\"type\":\"string\",\"enum\":[\"0\",\"1\",\"2\",\"3\",\"4\",\"5\",\"6\"]}\n            }\n          },\n          \"allOf\":[\n            {\"if\":{\"properties\":{\"type\":{\"const\":1}},\"required\":[\"type\"]},\"then\":{\"properties\":{\"value\":{\"maxItems\":0}}}},\n            {\"if\":{\"properties\":{\"type\":{\"const\":2}},\"required\":[\"type\"]},\"then\":{\"properties\":{\"value\":{\"minItems\":1}}}}\n          ]\n        },\n        \"notify\":{\n          \"type\":\"object\",\"additionalProperties\":false,\n          \"required\":[\"admin\",\"others\"],\n          \"properties\":{\n            \"admin\":{\"type\":\"boolean\"},\n            \"others\":{\n              \"type\":\"array\",\"uniqueItems\":true,\n              \"items\":{\"type\":\"string\",\"pattern\":\"^[0-9]+$\"}\n            }\n          }\n        }\n      }\n    },\n    \"resource\":{\"type\":\"object\",\"description\":\"Complete logical Data Report Resource with exactly childshapes and lineType=rounded. Omit node position, SequenceFlow vertices and Data Source field source: the Tool deterministically derives persisted coordinates, obstacle-aware connector bends and Data Source self-lineage. Never pass generic nodes, edges, or flows properties. Pass an object, not a JSON string.\"}\n  }\n}";
const emptyType = { kind: 'object', name: 'System.Object', members: [] };
export const nativeDataReportScheduleInputProjectionJsonType = { kind: 'object', name: 'DataReportSetDefinitionTool.BuildAsync.Schedule', members: [
        { name: 'refresh', type: { kind: 'boolean' } }, { name: 'timeZone', type: { kind: 'string' } },
        { name: 'times', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'frequency', type: { kind: 'object', name: 'DataReportSetDefinitionTool.BuildAsync.Frequency', members: [{ name: 'type', type: { kind: 'int32' } }, { name: 'value', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] } },
        { name: 'notify', type: { kind: 'object', name: 'DataReportSetDefinitionTool.BuildAsync.Notify', members: [{ name: 'admin', type: { kind: 'boolean' } }, { name: 'others', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] } },
    ] };
/** One actual Source static Lazy per owning class/composition; default Lazy caching remains a primitive. */
export function createNativeDataReportScheduleInputSchema(schemas, primitives) {
    return schemas.CreateLazy(() => {
        const root = Node.parse(nativeDataReportSetDefinitionInputSchema, undefined, {}, primitives.HashContext);
        return schemas.FromText(primitives.NodeToJsonString(n(n(n(root).get('properties')).get('schedule'))));
    });
}
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** Complete private backing-field, schedule and result-issue helpers from DataReportSetDefinitionTool. */
export class NativeDataReportDefinitionSupport {
    Backing;
    Schemas;
    Primitives;
    ScheduleInputSchema;
    constructor(Backing, Schemas, Primitives, ScheduleInputSchema) {
        this.Backing = Backing;
        this.Schemas = Schemas;
        this.Primitives = Primitives;
        this.ScheduleInputSchema = ScheduleInputSchema;
    }
    ExceptionIs(error, family) {
        if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
            if (error.exceptionType === family || family === 'ArgumentException' && ['ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
                return true;
        return this.Primitives.ExceptionIs(error, family);
    }
    CreateFields(outputFields, existingFields) {
        let existingTitle = null;
        if (existingFields !== null)
            for (const field of existingFields)
                if (n(field).FieldName === 'Title') {
                    existingTitle = field;
                    break;
                }
        let titleOutput = null;
        if (existingTitle === null)
            titleOutput = this.Backing.TitleOutput(outputFields);
        else
            for (const field of source(outputFields))
                if (n(field).Id === existingTitle.InternalName) {
                    titleOutput = field;
                    break;
                }
        const p = this.Primitives, title = existingTitle ?? createCompleteNativeReportTitle(() => p.NextStringId(), titleOutput?.Id ?? 'RequestTitle', titleOutput?.Name ?? 'Request title', titleOutput === null ? p.SerializeToElement({}, emptyType, 'default') : this.ResolveBackingRules('input', titleOutput.Rules));
        const created = createCompleteNativeReportBackingFields(() => p.NextStringId(), title, select(outputFields, output => ({ InternalName: n(output).Id, DisplayName: n(output).Name, Type: n(output).ControlType,
            FieldType: this.Backing.FieldType(n(output).ControlType), Rules: this.ResolveBackingRules(n(output).ControlType, n(output).Rules) })), existingFields);
        if (titleOutput === null)
            return created;
        const byId = p.ToOrdinalDictionary(created, field => field.InternalName);
        return [...select(outputFields, output => p.DictionaryGet(byId, n(output).Id))];
    }
    ResolveBackingRules(controlType, rules) {
        const p = this.Primitives;
        if (rules.valueKind !== 'Object')
            return p.SerializeToElement({}, emptyType, 'default');
        const normalized = Node.parse(rules.getRawText(), undefined, {}, p.HashContext)?.asObject() ?? new Obj(undefined, undefined, p.HashContext);
        if (controlType === 'datepicker') {
            const removed = p.RemoveWithValue(normalized, 'showTime');
            if (removed.Removed)
                normalized.set('showtime', removed.Value);
        }
        return p.SerializeContextNodeToElement(normalized);
    }
    TryCreateSchedule(input, runContext, preservedTimeZone = null) {
        let scheduleTimes = null;
        const fail = (Error) => ({ Success: false, Schedules: null, ScheduleTimes: scheduleTimes, Error });
        const schemas = this.Schemas, validation = schemas.Evaluate(this.ScheduleInputSchema.Value, input, 'List');
        if (!schemas.IsValid(validation)) {
            const issues = [], seen = new Set();
            outer: for (const detail of schemas.Details(validation) ?? []) {
                if (schemas.IsValid(detail) || (schemas.Errors(detail)?.size ?? 0) === 0)
                    continue;
                for (const message of n(schemas.Errors(detail)).values()) {
                    const issue = `schedule${schemas.PathToString(schemas.InstanceLocation(detail))}: ${message}`;
                    if (seen.has(issue))
                        continue;
                    seen.add(issue);
                    issues.push(issue);
                    if (issues.length === 10)
                        break outer;
                }
            }
            return fail('Invalid schedule: times, frequency and notify must be inside schedule; notify must contain admin (Boolean) and others (user ID array), not be a top-level argument. ' + issues.join('; '));
        }
        const p = this.Primitives, requested = input.tryGetProperty('timeZone');
        let configured;
        if (requested !== undefined)
            configured = requested;
        else if (preservedTimeZone !== null)
            configured = p.SerializeToElement(preservedTimeZone, { kind: 'string' }, 'default');
        else {
            const value = n(runContext).get('timeZone');
            if (value === undefined)
                return fail('The Engine run context must provide the merchant timeZone for a Data Report schedule.');
            configured = value;
        }
        const resolved = this.TryResolveTimeZone(configured);
        if (!resolved.Success)
            return fail(resolved.Error);
        try {
            const frequency = input.getProperty('frequency'), frequencyType = p.GetInt32(frequency.getProperty('type'));
            const frequencyValue = [...select(frequency.getProperty('value').enumerateArray(), value => value.getString())];
            const normalizedTimes = [...select(input.getProperty('times').enumerateArray(), value => this.NormalizeRefreshTime(value.getString()))];
            const notify = input.getProperty('notify'), notifyAdmin = notify.getProperty('admin').getBoolean();
            const notifyOthers = [...select(notify.getProperty('others').enumerateArray(), value => value.getString())];
            scheduleTimes = [...select(normalizedTimes, value => this.ConvertToUtcTime(value, p.BaseUtcOffset(resolved.Zone)))];
            const refresh = input.tryGetProperty('refresh');
            return { Success: true, ScheduleTimes: scheduleTimes, Error: null, Schedules: { Refresh: refresh === undefined || refresh.getBoolean(), TimeZone: resolved.PersistedTimeZone,
                    Times: normalizedTimes, Frequency: { Type: frequencyType, Value: frequencyValue }, Notify: { Admin: notifyAdmin, EnableOther: notifyOthers.length > 0, Others: notifyOthers } } };
        }
        catch (error) {
            if (this.ExceptionIs(error, 'ArgumentException') || this.ExceptionIs(error, 'InvalidOperationException'))
                return fail(p.ExceptionMessage(error));
            throw error;
        }
    }
    TryResolveTimeZone(configured) {
        let persisted = '', zone = null, backend = null, frontend = null, direct = null;
        const fail = (Error) => ({ Success: false, PersistedTimeZone: persisted, Zone: zone, Error });
        try {
            let value = configured, parsed = null;
            if (configured.valueKind === 'String') {
                const raw = configured.getString();
                direct = raw === null ? null : trimBuilderWhitespace(raw);
                if (!isBuilderWhitespace(direct ?? '') && n(direct).startsWith('{')) {
                    parsed = new NativeJsonDocument(direct);
                    value = parsed.rootElement;
                    direct = null;
                }
            }
            if (value.valueKind === 'Object') {
                backend = this.ReadNonEmptyString(value, 'be');
                frontend = this.ReadNonEmptyString(value, 'fe');
            }
            else if (value.valueKind !== 'String') {
                parsed?.dispose();
                return fail('The schedule timeZone must be a timezone string or a merchant-context object containing be/fe identifiers.');
            }
            parsed?.dispose();
        }
        catch (error) {
            if (this.ExceptionIs(error, 'JsonException'))
                return fail('The schedule timeZone contains invalid JSON: ' + this.Primitives.ExceptionMessage(error));
            throw error;
        }
        if (isBuilderWhitespace(backend ?? '') && isBuilderWhitespace(frontend ?? '') && isBuilderWhitespace(direct ?? ''))
            return fail('The schedule timeZone must contain a non-empty timezone identifier.');
        persisted = backend ?? this.TryConvertIanaToWindows((frontend ?? direct)) ?? frontend ?? direct;
        const candidates = [backend, frontend, direct, persisted];
        function* validCandidates() { for (const value of candidates)
            if (!isBuilderWhitespace(value ?? ''))
                yield value; }
        for (const candidate of this.Primitives.DistinctOrdinalIgnoreCase(validCandidates())) {
            try {
                zone = this.Primitives.FindSystemTimeZoneById(candidate);
                return { Success: true, PersistedTimeZone: persisted, Zone: zone, Error: null };
            }
            catch (error) {
                if (this.ExceptionIs(error, 'TimeZoneNotFoundException'))
                    continue;
                if (this.ExceptionIs(error, 'InvalidTimeZoneException'))
                    return fail(`The schedule timeZone '${candidate}' is invalid.`);
                throw error;
            }
        }
        return fail(`The schedule timeZone '${persisted}' is not recognized by the runtime. Use a Windows or IANA timezone ID.`);
    }
    ReadNonEmptyString(value, propertyName) {
        const property = value.tryGetProperty(propertyName);
        return property !== undefined && property.valueKind === 'String' && !isBuilderWhitespace(property.getString() ?? '') ? trimBuilderWhitespace(property.getString()) : null;
    }
    TryConvertIanaToWindows(value) { const result = this.Primitives.TryConvertIanaIdToWindowsId(value); return result.Success ? result.WindowsId : null; }
    NormalizeRefreshTime(value) {
        const p = this.Primitives, parsed = p.TryParseExact(value, ['h:mmtt', 'hh:mmtt'], 'InvariantCulture', 'AllowWhiteSpaces');
        if (!parsed.Success)
            argument(`Refresh time '${value ?? ''}' must use h:mmAM/PM format.`);
        return p.ToUpperInvariant(p.FormatDateTime(parsed.Value, 'h:mmtt', 'InvariantCulture'));
    }
    ConvertToUtcTime(value, utcOffset) {
        const p = this.Primitives, parsed = p.ParseExact(value, 'h:mmtt', 'InvariantCulture', 'None');
        let utc = p.SubtractTimeSpan(p.TimeOfDay(parsed), utcOffset);
        while (p.CompareTimeSpan(utc, p.TimeSpanZero) < 0)
            utc = p.AddTimeSpan(utc, p.TimeSpanFromDays(1));
        while (p.CompareTimeSpan(utc, p.TimeSpanFromDays(1)) >= 0)
            utc = p.SubtractTimeSpan(utc, p.TimeSpanFromDays(1));
        return p.FormatTimeSpan(utc, String.raw `hh\:mm\:ss`, 'InvariantCulture');
    }
    FormatIssues(validation) {
        const schemas = this.Schemas, issues = [];
        outer: for (const detail of schemas.Details(validation) ?? []) {
            if (schemas.IsValid(detail) || (schemas.Errors(detail)?.size ?? 0) === 0)
                continue;
            for (const [keyword, message] of n(schemas.Errors(detail))) {
                const issue = { path: schemas.PathToString(schemas.InstanceLocation(detail)), schemaPath: schemas.PathToString(schemas.EvaluationPath(detail)), keyword, message };
                if (issues.some(item => item.path === issue.path && item.keyword === issue.keyword && item.message === issue.message))
                    continue;
                issues.push(issue);
                if (issues.length === 40)
                    break outer;
            }
        }
        return issues;
    }
}
