import { configureReportViews } from '../report/view-edits.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { FieldRulesError, validateDataListFieldRules } from '../list/field-rules.js';
import { validateNativeFilterLiteralConditions } from '../list/native-filter-literal-operands.js';
import { validateAllLayouts } from '../list/layout-contract.js';
import { createCompleteDataReportFields, createReportListInfo, validateCompleteDataReportBackingFields } from '../report/backing-list.js';
import { DATA_REPORT_RESOURCE_REQUIREMENTS, dataReportCalculatedSourceType, validateDataReportGraphSource } from './data-report.js';
import { dataReportControlType, prepareCompleteDataReportGraph, validateCompleteDataReportGraph, validateDataReportSourceSuccessors } from './graph.js';
import { layoutCompleteDataReportGraph } from './layout.js';
import { DATA_REPORT_TIMEZONE_RESOURCE, prepareCatalogDataReportSchedule } from './schedule.js';
import { DataReportValidationError } from './errors.js';
import { dataReportOutputLayout } from './parent.js';
// The local complete definition schema needs both values even when MCP omits scheduling.
export function inactiveReportSchedule() {
    return { Schedules: { Refresh: false, TimeZone: 'UTC', Times: ['12:00AM'], Frequency: { Type: 1, Value: [] },
            Notify: { Admin: false, EnableOther: false, Others: [] } }, ScheduleTimes: ['00:00:00'] };
}
const fieldRulesPath = (type) => `schemas/datalist/field/${type}/schema.json`;
export function dataReportGraphSaveRequirements(input) {
    assertJson(input);
    const shared = ['target', 'name', 'description', 'graph', 'sources', 'fieldIds'];
    if (Object.hasOwn(input, 'baseline'))
        exact(input, [...shared, 'baseline'], ['schedule', 'merchantTimeZone', 'views'], 'dataReportGraphSaveInput');
    else
        exact(input, [...shared, 'viewId'], ['schedule', 'merchantTimeZone', 'views'], 'dataReportGraphSaveInput');
    requireValue(Array.isArray(input.graph?.childshapes), 'InvalidDataReportGraph', 'graph/childshapes');
    const fieldTypes = new Set();
    for (const shape of input.graph.childshapes) {
        const node = object(shape, 'shape'), stencil = object(node.stencil, 'stencil'), properties = object(node.properties, 'properties');
        requireValue(typeof stencil.id === 'string', 'InvalidDataReportGraph', 'stencil/id');
        if (!Array.isArray(properties.fields))
            continue;
        if (stencil.id === 'input' && properties.fields.some(field => object(field, 'field').type === 'datepicker')) {
            fieldTypes.add('datepicker');
        }
        if (stencil.id !== 'map')
            continue;
        for (const raw of properties.fields) {
            const field = object(raw, 'field');
            if (field.type !== 'calculated')
                continue;
            const { type, attrs } = object(object(field.rules, 'rules').calculated_result, 'calculated_result');
            if (!attrs || !Object.keys(object(attrs, 'attrs')).length)
                continue;
            const resultType = dataReportControlType({ type: text(type, 'calculated_result/type'), rules: attrs });
            requireValue(/^[a-z][a-z0-9_-]*$/.test(resultType), 'InvalidDataReportFieldType', 'calculated_result/type');
            fieldTypes.add(resultType);
        }
    }
    return [...DATA_REPORT_RESOURCE_REQUIREMENTS, DATA_REPORT_TIMEZONE_RESOURCE, ...[...fieldTypes].sort().map(type => [fieldRulesPath(type), 'Schema'])];
}
function claim(occupied, id, prefix) {
    if (prefix)
        requireValue(typeof id === 'string' && id.startsWith(prefix), 'DataReportIdentityInvalid', 'graph/id');
    const numeric = int64(prefix ? id.slice(2) : id);
    requireValue(!occupied.has(numeric), 'DataReportGraphIdCollision', numeric);
    occupied.add(numeric);
}
function bindGraphSources(resource, sources, occupied) {
    const conditionFields = Object.create(null);
    const dateRules = new Map();
    const fieldIds = new Set(), authoredFields = new Set(), usedSources = new Set();
    for (const shape of resource.childshapes) {
        claim(occupied, shape.id, 's_');
        const { properties, stencil } = shape;
        for (const key of ['fields', 'groups', 'metrics', 'dimensions']) {
            const values = properties[key] ?? [];
            requireValue(Array.isArray(values), 'InvalidDataReportGraph', shape.id + '/' + key);
            for (const raw of values) {
                const field = object(raw, 'field'), fieldId = text(field.id, 'field/id');
                if (!fieldIds.has(fieldId))
                    claim(occupied, fieldId, 'f_');
                fieldIds.add(fieldId);
                if (stencil.id === 'input' || field.type === 'calculated' || ['group', 'distinct'].includes(stencil.id)) {
                    requireValue(!authoredFields.has(fieldId), 'DataReportGraphDuplicateFieldId', fieldId);
                    authoredFields.add(fieldId);
                }
            }
        }
        if (stencil.id === 'input') {
            const source = sources.get(text(properties.listId, 'listId'));
            requireValue(source && properties.listSetId === source.listSetId && properties.appId === source.appId, 'DataReportGraphSourceMismatch', shape.id);
            usedSources.add(source.listId);
            const metadata = new Map(source.fields.map(field => [field.FieldName, field]));
            for (const field of properties.fields ?? []) {
                const original = metadata.get(text(field.fieldName, 'fieldName'));
                requireValue(original && (dataReportCalculatedSourceType(original)?.controlType ?? original.Type) === field.type, 'DataReportGraphSourceFieldMismatch', shape.id + '/' + field.id);
                if (original.Type === 'datepicker') {
                    const rules = object(JSON.parse(original.Rules), 'source/field/Rules');
                    // Output fields inherit the picker format. Source-list input and default-value rules stay on the source.
                    const format = {};
                    for (const key of ['date_picker', 'showtime', 'dateformat', 'minuteStep']) {
                        if (Object.hasOwn(rules, key))
                            format[key] = rules[key];
                    }
                    dateRules.set(shape.id + '#' + field.id, format);
                }
            }
            conditionFields[shape.id] = source.conditionFieldNames ?? [...metadata.keys()];
        }
    }
    requireValue(usedSources.size === sources.size, 'DataReportGraphUnusedSource', 'sources');
    return { conditionFields, dateRules };
}
function applySourceDateRules(fields, dateRules) {
    for (const field of fields) {
        const source = field.definition.source;
        const rules = typeof source === 'string' && field.type === 'datepicker' ? dateRules.get(source) : undefined;
        if (rules !== undefined)
            field.rules = structuredClone(rules);
    }
}
export function prepareDataReportGraphSaveDefinition(input, resources) {
    const requirements = dataReportGraphSaveRequirements(input), fixed = requireFixedResources(resources, requirements);
    requireValue(resources.length === requirements.length, 'DataReportResourceSetMismatch', 'resources');
    const { target, baseline } = input;
    exact(target, ['applicationId', 'listSetId', 'reportId'], [], 'target');
    for (const id of Object.values(target))
        int64(id);
    const name = text(input.name, 'name').trim();
    requireValue(typeof input.description === 'string' && Array.isArray(input.fieldIds) && Array.isArray(input.sources) && input.sources.length > 0, 'InvalidDataReportGraphSaveInput', 'description/fieldIds/sources');
    const sources = new Map(), occupied = new Set([target.applicationId, target.listSetId]);
    for (const source of input.sources) {
        validateDataReportGraphSource(source, target);
        requireValue(!sources.has(source.listId) && source.appId === input.sources[0].appId, 'DataReportGraphSourceMismatch', 'sources');
        sources.set(source.listId, source);
        occupied.add(source.listId);
        for (const field of source.fields)
            occupied.add(field.FieldID);
    }
    for (const source of baseline?.sources ?? []) {
        validateDataReportGraphSource(source, target);
        requireValue(source.appId === input.sources[0].appId, 'DataReportGraphSourceMismatch', 'baseline/sources');
        occupied.add(source.listId);
        for (const field of source.fields)
            occupied.add(field.FieldID);
    }
    claim(occupied, target.reportId);
    const schema = compileJsonSchema(JSON.parse(fixed.get(DATA_REPORT_RESOURCE_REQUIREMENTS[0][0]).content));
    const validated = baseline === undefined ? undefined : validateGraphSaveBaseline(baseline, target, sources, occupied, resources, schema);
    const prior = validated?.definition;
    if (!prior)
        claim(occupied, int64(input.viewId));
    for (const id of input.fieldIds) {
        requireValue(!validated?.baselineIds.has(id), 'DataReportGraphIdCollision', id);
        claim(occupied, id);
    }
    const resource = layoutCompleteDataReportGraph(input.graph, prior?.datareport.Resource).resource;
    const { conditionFields, dateRules } = bindGraphSources(resource, sources, occupied);
    const prepared = prepareCompleteDataReportGraph(resource, resources, conditionFields);
    applySourceDateRules(prepared.graph.outputFields, dateRules);
    validateDataReportSourceSuccessors(prepared.resource);
    for (const { id, stencil, properties } of prepared.resource.childshapes) {
        if (stencil.id !== 'filter')
            continue;
        try {
            validateNativeFilterLiteralConditions(new NativeJsonElement(JSON.stringify(properties.conditions)));
        }
        catch (error) {
            if (!(error instanceof NativeJsonValueError))
                throw error;
            throw new DataReportValidationError(`Data Filter '${id}': ${error.message}`);
        }
    }
    let next = 0;
    const fields = createCompleteDataReportFields(() => {
        const id = input.fieldIds[next++];
        requireValue(id, 'DataReportGraphMissingBackingFieldId', 'fieldIds');
        return id;
    }, prepared.graph.outputFields, prior?.fields);
    requireValue(next === input.fieldIds.length, 'DataReportGraphUnusedBackingFieldId', 'fieldIds');
    const preservedRules = new Set();
    if (validated) {
        const before = new Map(validated.outputFields.map(field => [field.id, canonicalJson(field.rules)]));
        const after = new Map(prepared.graph.outputFields.map(field => [field.id, canonicalJson(field.rules)]));
        const retained = new Map(fields.map(field => [field.FieldID, field]));
        for (const original of validated.definition.fields) {
            const field = retained.get(original.FieldID);
            requireValue(field && field.FieldName === original.FieldName && field.FieldIndex === original.FieldIndex
                && field.InternalName === original.InternalName && field.Type === original.Type && field.FieldType === original.FieldType, 'DataReportGraphBackingFieldChangeUnsupported', original.InternalName);
            const sameRules = before.get(original.InternalName) === after.get(original.InternalName);
            Object.assign(field, { ...original, DisplayName: field.DisplayName, Rules: sameRules ? original.Rules : field.Rules });
            if (sameRules)
                preservedRules.add(field.FieldID);
        }
    }
    validateCompleteDataReportBackingFields(fields, prepared.graph.outputFields, !prior);
    for (const field of fields) {
        if (preservedRules.has(field.FieldID))
            continue;
        try {
            validateDataListFieldRules(field.Type, field.Rules, resources);
        }
        catch (error) {
            if (!(error instanceof FieldRulesError))
                throw error;
            throw new DataReportValidationError(`Backing field '${field.InternalName}': ${error.message}`);
        }
    }
    const views = prior?.views ?? [{ LayoutID: int64(input.viewId), Type: 0, Title: 'All Items', LayoutView: dataReportOutputLayout(fields),
            Ext1: { Url: 'all-items' }, IsDefault: true, IsItemPerm: false, Read: [] }];
    if (input.views !== undefined) {
        requireValue(Array.isArray(input.views), 'ReportViewEditRequired', 'views');
        for (const edit of input.views)
            if (!views.some(v => v.LayoutID === edit.viewId))
                claim(occupied, int64(edit.viewId));
        configureReportViews(views, fields, input.views, 64);
    }
    validateAllLayouts(views, 64);
    const settings = prior?.datareport ?? inactiveReportSchedule();
    let schedules = settings.Schedules, scheduleTimes = settings.ScheduleTimes;
    if (input.schedule !== undefined) {
        const zone = input.baseline?.carrier.Model.Schedules === undefined ? input.merchantTimeZone : schedules.TimeZone;
        const schedule = prepareCatalogDataReportSchedule(input.schedule, zone, resources);
        requireValue(schedule.valid, 'DataReportScheduleInvalid', schedule.valid ? 'schedule' : schedule.error);
        schedules = schedule.schedules;
        scheduleTimes = schedule.scheduleTimes;
    }
    requireValue(schedules && scheduleTimes, 'DataReportScheduleInvalid', 'schedule');
    const description = input.description.trim();
    const list = prior ? { ...prior.listInfo, Title: name, Description: description, IsItemPerm: true } : createReportListInfo(target.reportId, name, description, 64);
    const definition = {
        listInfo: { ...list, Type: 64, LayoutView: list.LayoutView }, fields, views,
        datareport: { ...(prior?.datareport ?? { ID: target.reportId, Status: 1, Attr: { isExport: true } }), Name: name,
            Description: description, Schedules: schedules, ScheduleTimes: scheduleTimes, Resource: canonicalJson(prepared.resource) },
    };
    schema.validate(definition);
    return deepFreeze({ definition, graph: prepared.graph });
}
function validateGraphSaveBaseline(baseline, target, sources, occupied, resources, schema) {
    exact(baseline, ['target', 'proof', 'sourceSchemaHashes', 'definition', 'carrier'], ['sources'], 'baseline');
    object(baseline.carrier, 'baseline/carrier');
    const baselineTarget = exact(baseline.target, ['applicationId', 'listSetId', 'reportId'], [], 'baseline/target');
    requireValue(baseline.proof === 'OfflineFixture' && Object.entries(target).every(([key, value]) => baselineTarget[key] === value), 'DataReportGraphBaselineTargetMismatch', 'baseline/target');
    const baselineSources = new Map();
    const priorSources = baseline.sources === undefined ? sources : new Map(baseline.sources.map(source => [source.listId, source]));
    requireValue(baseline.sources === undefined || baseline.sources.length === priorSources.size, 'DataReportGraphSourceMismatch', 'baseline/sources');
    for (const [id, hash] of Object.entries(object(baseline.sourceSchemaHashes, 'baseline/sourceSchemaHashes'))) {
        const source = priorSources.get(id), retained = sources.get(id);
        requireValue(source && hash === source.schemaHash && (!retained || retained.schemaHash === hash), 'DataReportSourceSchemaChanged', id);
        baselineSources.set(id, source);
    }
    requireValue(baseline.sources === undefined || baseline.sources.length === baselineSources.size, 'DataReportGraphUnusedSource', 'baseline/sources');
    const prior = structuredClone(baseline.definition);
    // Keep the read value for binding against the original carrier. Only the output schema requires true.
    schema.validate(prior.listInfo?.IsItemPerm === false
        ? { ...prior, listInfo: { ...prior.listInfo, IsItemPerm: true } }
        : prior);
    requireValue(prior.datareport.ID === target.reportId && prior.listInfo.ListID === target.reportId && prior.datareport.Name === prior.listInfo.Title
        && prior.datareport.Description === prior.listInfo.Description, 'DataReportGraphBaselineTargetMismatch', 'baseline/definition');
    const physical = new Set();
    for (const field of prior.fields) {
        requireValue((field.FieldName === 'Title' ? field.FieldIndex === 0 : field.FieldIndex > 0 && field.FieldName === field.FieldType + field.FieldIndex)
            && !physical.has(field.FieldName), 'DataReportGraphBaselineFieldMismatch', field.FieldName);
        physical.add(field.FieldName);
        claim(occupied, field.FieldID);
    }
    for (const view of prior.views)
        claim(occupied, view.LayoutID);
    const graph = JSON.parse(prior.datareport.Resource);
    requireValue(Array.isArray(graph?.childshapes), 'InvalidDataReportGraph', 'baseline/definition/datareport/Resource');
    const baselineIds = new Set(occupied);
    const { conditionFields, dateRules } = bindGraphSources(graph, baselineSources, baselineIds);
    const resolved = validateCompleteDataReportGraph(graph, resources, conditionFields);
    applySourceDateRules(resolved.outputFields, dateRules);
    validateCompleteDataReportBackingFields(prior.fields, resolved.outputFields, false);
    return { definition: prior, baselineIds, outputFields: resolved.outputFields };
}
