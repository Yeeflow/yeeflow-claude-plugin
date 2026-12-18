import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../../../contracts/values.js';
import { validateDirectedAcyclicGraph } from '../../graph.js';
import { requireFixedResource, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { contentDigest } from '../../../contracts/content-digest.js';
import { createCompleteDataReportFields, createReportListInfo } from '../report/backing-list.js';
import { DATA_REPORT_GRAPH_REQUIREMENTS, validateCompleteDataReportGraph } from './graph.js';
export const DATA_REPORT_RESOURCE_PATHS = ['schemas/datareport/schema.json', ...DATA_REPORT_GRAPH_REQUIREMENTS];
deepFreeze(DATA_REPORT_RESOURCE_PATHS);
export const DATA_REPORT_RESOURCE_REQUIREMENTS = deepFreeze(DATA_REPORT_RESOURCE_PATHS.map(path => [path, 'Schema']));
export function validateDataReportResources(resources) {
    requireFixedResources(resources, DATA_REPORT_RESOURCE_REQUIREMENTS);
    requireValue(resources.length === DATA_REPORT_RESOURCE_REQUIREMENTS.length, 'DataReportResourceSetMismatch', 'resources');
}
const equal = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
function identifier(id, prefix, legacy) {
    const value = text(id, 'graph/id');
    requireValue(value.startsWith(prefix) && value.length > 2, 'DataReportIdentityInvalid', 'graph/id');
    if (!legacy)
        int64(value.slice(2), 'graph/id');
}
function binding(target) {
    exact(target, ['applicationId', 'listSetId', 'reportId'], [], 'target');
    Object.values(target).forEach(id => int64(id));
}
const graphStorageTypes = new Map([
    ['input', 'Text'], ['input_number', 'Decimal'], ['lookup', 'Text'], ['radio', 'Text'],
    ['datepicker', 'Datetime'],
]);
export function dataReportGraphStorageType(type) {
    return graphStorageTypes.get(type);
}
export function validateDataReportSource(source, target) {
    validateSource(source, target, 'report');
}
export function validateDataReportGraphSource(source, target) {
    validateSource(source, target, 'graph');
}
const dashboardChartFieldTypes = new Map([
    ['currency', 'Decimal'], ['percent', 'Decimal'], ['rate', 'Decimal'], ['organization-picker', 'Text'],
    ['identity-picker', 'Text'], ['textarea', 'Text'], ['switch', 'Bit'],
]);
const calculatedFieldTypes = new Map([
    ['input', { controlType: 'input', storageType: 'Text' }],
    ['text', { controlType: 'input', storageType: 'Text' }],
    ['number', { controlType: 'input_number', storageType: 'Decimal' }],
    ['currency', { controlType: 'currency', storageType: 'Decimal' }],
    ['datetime', { controlType: 'datepicker', storageType: 'Datetime' }],
    ['boolean', { controlType: 'switch', storageType: 'Bit' }],
]);
export function dataReportCalculatedSourceType(field) {
    if (field.Type !== 'calculated-column' || typeof field.Rules !== 'string')
        return undefined;
    try {
        return calculatedFieldTypes.get(JSON.parse(field.Rules)?.calculated_result?.type);
    }
    catch {
        return undefined;
    }
}
export function isActiveDataReportSourceField(field) {
    return field.Status === 1 || field.Type === 'calculated-column' && field.Status === 3;
}
// Standard List fields have fixed negative identities and do not belong to a single list.
const dashboardSystemFields = new Map([
    ['-1', ['ListDataID', 'input', 'Bigint']],
    ['-2', ['CreatedBy', 'identity-picker', 'Bigint']],
    ['-3', ['ModifiedBy', 'identity-picker', 'Bigint']],
    ['-4', ['Created', 'datepicker', 'Datetime']],
    ['-5', ['Modified', 'datepicker', 'Datetime']],
]);
export function isDashboardSystemField(field) {
    const spec = typeof field.FieldID === 'string' && dashboardSystemFields.get(field.FieldID);
    return !!spec && field.ListID === '0' && field.FieldIndex === 0 && field.Status === 2
        && field.FieldName === spec[0] && field.InternalName === spec[0] && field.Type === spec[1] && field.FieldType === spec[2];
}
export function dashboardStorageType(field) {
    return dataReportGraphStorageType(field.Type) ?? dataReportCalculatedSourceType(field)?.storageType
        ?? dashboardChartFieldTypes.get(String(field.Type));
}
export function validateDashboardChartSource(source, target) {
    validateSource(source, target, 'dashboard-chart');
}
export function validateDashboardTableSource(source, target) {
    validateSource(source, target, 'dashboard-table');
}
function validateSource(source, target, mode) {
    assertJson(source);
    object(source, 'source');
    exact(target, ['applicationId', 'listSetId'], ['reportId'], 'target');
    Object.values(target).forEach(id => int64(id));
    exact(source, ['kind', 'applicationId', 'listSetId', 'appId', 'listId', 'listType', 'proof', 'schemaHash', 'fields'], ['conditionFieldNames'], 'source');
    int64(source.listId);
    sha256(source.schemaHash);
    requireValue(source.kind === 'DataReportSource' && source.applicationId === target.applicationId && source.listSetId === target.listSetId
        && source.listId !== target.reportId && Number.isInteger(source.listType) && source.listType >= -2147483648 && source.listType <= 2147483647 && Number.isInteger(source.appId) && source.appId > 0 && source.appId <= 999
        && ['OfflineFixture', 'McpListMetadata'].includes(source.proof) && Array.isArray(source.fields) && source.fields.length > 0, 'DataReportSourceMismatch', 'source');
    const schemaHash = source.schemaHash;
    if (source.conditionFieldNames !== undefined)
        requireValue(mode === 'graph' && Array.isArray(source.conditionFieldNames)
            && source.conditionFieldNames.every(name => typeof name === 'string' && name.length > 0)
            && new Set(source.conditionFieldNames).size === source.conditionFieldNames.length
            && source.fields.every(field => source.conditionFieldNames.includes(field.FieldName)), 'DataReportSourceMismatch', 'source/conditionFieldNames');
    const material = { applicationId: source.applicationId, listSetId: source.listSetId, appId: source.appId, listId: source.listId, listType: source.listType, fields: source.fields,
        ...(source.conditionFieldNames === undefined ? {} : { conditionFieldNames: source.conditionFieldNames }) };
    requireValue(contentDigest(canonicalJson(material)) === schemaHash, 'DataReportSourceHashMismatch', 'source/schemaHash');
    const ids = new Set(), names = new Set(), internal = new Set();
    for (const f of source.fields) {
        exact(f, ['FieldID', 'ListID', 'FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'DisplayName', 'Type', 'Rules', 'Status'], [], 'source/field');
        text(f.InternalName, 'InternalName');
        text(f.DisplayName, 'DisplayName');
        object(JSON.parse(f.Rules), 'Rules');
        const system = (mode === 'dashboard-table' || mode === 'dashboard-chart' || mode === 'graph' && f.FieldID === '-1')
            && isDashboardSystemField(f);
        if (!system)
            int64(f.FieldID);
        const fieldType = mode === 'dashboard-chart' || mode === 'dashboard-table' ? dashboardStorageType(f)
            : mode === 'graph' ? dataReportGraphStorageType(f.Type) ?? dataReportCalculatedSourceType(f)?.storageType
                : f.Type === 'input' ? 'Text' : f.Type === 'input_number' ? 'Decimal' : undefined;
        const title = mode !== 'report' && f.FieldName === 'Title' && f.InternalName === 'Title' && f.Type === 'input';
        const active = mode === 'report' ? f.Status === 1 : isActiveDataReportSourceField(f);
        const physical = f.ListID === source.listId && active && fieldType !== undefined && f.FieldType === fieldType
            && Number.isInteger(f.FieldIndex) && (f.FieldIndex > 0 || mode === 'dashboard-table' && title && f.FieldIndex === 0)
            && (title || f.FieldName === f.FieldType + f.FieldIndex);
        requireValue((system || physical) && !ids.has(f.FieldID) && !names.has(f.FieldName) && !internal.has(f.InternalName), 'DataReportSourceFieldInvalid', 'source/field');
        ids.add(f.FieldID);
        names.add(f.FieldName);
        internal.add(f.InternalName);
    }
}
/** Independent DataReport graph. Only input -> map(s) -> output and scalar identity expressions are migrated. */
export function validateDataReportGraph(graph, source, legacy = false) {
    object(source, 'source');
    validateDataReportSource(source, { applicationId: source.applicationId, listSetId: source.listSetId });
    assertJson(graph);
    object(graph, 'graph');
    requireValue(Array.isArray(graph.childshapes) && ['normal', 'rounded', 'smooth'].includes(graph.lineType), 'DataReportGraphInvalid', 'graph');
    if (!legacy)
        exact(graph, ['childshapes', 'lineType'], [], 'graph');
    const ids = new Map();
    for (const n of graph.childshapes) {
        object(n, 'node');
        object(n.stencil, 'stencil');
        object(n.properties, 'properties');
        identifier(n.id, 's_', legacy);
        requireValue(!ids.has(n.id), 'DuplicateDataReportNode', n.id);
        if (!legacy)
            exact(n.stencil, ['id'], [], 'stencil');
        requireValue(['input', 'map', 'output', 'SequenceFlow'].includes(n.stencil.id), 'DataReportOperationNotMigrated', n.id);
        ids.set(n.id, n);
        if (!legacy)
            exact(n, n.stencil.id === 'SequenceFlow' ? ['id', 'stencil', 'properties', 'source', 'target'] : ['id', 'stencil', 'properties', 'position', 'incoming', 'outgoing'], n.stencil.id === 'SequenceFlow' ? ['vertices'] : [], 'node');
        text(n.properties.name, 'name');
        requireValue(typeof n.properties.desc === 'string', 'DataReportGraphInvalid', 'desc');
    }
    const nodes = graph.childshapes.filter(n => n.stencil.id !== 'SequenceFlow');
    const flows = graph.childshapes.filter(n => n.stencil.id === 'SequenceFlow');
    const inputs = nodes.filter(n => n.stencil.id === 'input');
    requireValue(inputs.length === 1 && nodes.filter(n => n.stencil.id === 'output').length === 1
        && nodes.some(n => n.stencil.id === 'map'), 'DataReportTerminalsInvalid', 'graph');
    const nodeReference = (ref) => {
        object(ref, 'reference');
        if (!legacy)
            exact(ref, ['id'], [], 'reference');
        const n = ids.get(ref.id);
        requireValue(n && n.stencil.id !== 'SequenceFlow', 'DanglingDataReportFlow', 'reference');
        return n;
    };
    const pairs = new Set();
    for (const f of flows) {
        const from = nodeReference(f.source), to = nodeReference(f.target), pair = JSON.stringify([from.id, to.id]);
        requireValue(from.id !== to.id && from.stencil.id !== 'output' && to.stencil.id !== 'input' && !pairs.has(pair)
            && !(from.stencil.id === 'input' && to.stencil.id === 'output') && f.properties.linetype === graph.lineType, 'IllegalDataReportFlow', f.id);
        pairs.add(pair);
        if (!legacy)
            exact(f.properties, ['name', 'desc', 'linetype'], [], 'flow/properties');
        for (const v of f.vertices ?? []) {
            exact(v, ['x', 'y'], [], 'vertex');
            requireValue(typeof v.x === 'number' && typeof v.y === 'number', 'DataReportPositionInvalid', 'vertex');
        }
    }
    for (const n of nodes) {
        requireValue(typeof n.position?.x === 'number' && typeof n.position.y === 'number', 'DataReportPositionInvalid', n.id);
        if (!legacy)
            exact(n.position, ['x', 'y'], [], 'position');
        for (const direction of ['incoming', 'outgoing']) {
            const refs = n[direction];
            requireValue(Array.isArray(refs), 'DataReportReferencesInvalid', n.id);
            refs.forEach(r => object(r, 'reference'));
            if (!legacy)
                refs.forEach(r => exact(r, ['id'], [], 'reference'));
            const actual = refs.map(r => r.id), expected = flows.filter(f => (direction === 'incoming' ? f.target : f.source).id === n.id).map(f => f.id);
            requireValue(new Set(actual).size === actual.length && actual.length === expected.length && expected.every(id => actual.includes(id)), 'NonReciprocalDataReportFlow', n.id);
        }
        requireValue(n.stencil.id === 'input' ? !n.incoming.length && n.outgoing.length > 0
            : n.stencil.id === 'output' ? n.incoming.length === 1 && !n.outgoing.length : n.incoming.length === 1 && n.outgoing.length > 0, 'DataReportDependenciesInvalid', n.id);
    }
    validateDirectedAcyclicGraph({ nodes: nodes.map(n => n.id), roots: [inputs[0].id], edges: flows.map(f => ({ source: f.source.id, target: f.target.id })) }, { cycle: 'DataReportCycle', unreachable: 'DataReportDisconnected', path: 'graph' });
    const resolved = new Map(), created = new Set();
    const resolve = (node) => {
        if (resolved.has(node.id))
            return resolved.get(node.id);
        let fields;
        if (node.stencil.id === 'input') {
            const p = node.properties;
            if (!legacy)
                exact(p, ['name', 'desc', 'appId', 'listSetId', 'listId', 'fields', 'conditions'], [], 'input/properties');
            requireValue(p.appId === source.appId && p.listSetId === source.listSetId && p.listId === source.listId
                && Array.isArray(p.conditions) && p.conditions.length === 0 && Array.isArray(p.fields) && p.fields.length > 0, 'DataReportSourceBindingInvalid', node.id);
            fields = p.fields.map(f => {
                object(f, 'input/field');
                if (!legacy)
                    exact(f, ['id', 'fieldName', 'name', 'type', 'source'], [], 'input/field');
                identifier(f.id, 'f_', legacy);
                const found = source.fields.filter(s => s.FieldName === f.fieldName);
                requireValue(found.length === 1 && found[0].Type === f.type && found[0].DisplayName === f.name && f.source === node.id + '#' + f.id && !created.has(f.id), 'DataReportSourceFieldMismatch', f.id);
                created.add(f.id);
                return { id: f.id, name: f.name, controlType: f.type, rules: {}, sourceFieldId: found[0].FieldID };
            });
        }
        else {
            const upstreamNode = nodeReference(flows.find(f => f.target.id === node.id).source), upstream = resolve(upstreamNode);
            if (node.stencil.id === 'output') {
                if (!legacy)
                    exact(node.properties, ['name', 'desc'], [], 'output/properties');
                fields = upstream;
            }
            else {
                const p = node.properties;
                if (!legacy)
                    exact(p, ['name', 'desc', 'fields'], [], 'map/properties');
                requireValue(Array.isArray(p.fields), 'DataReportMapRequiresCalculation', node.id);
                p.fields.forEach(f => object(f, 'map/field'));
                requireValue(Array.isArray(p.fields) && p.fields.length > 0 && (upstreamNode.stencil.id !== 'input' || p.fields.some(f => f.type === 'calculated')), 'DataReportMapRequiresCalculation', node.id);
                fields = p.fields.map(f => {
                    identifier(f.id, 'f_', legacy);
                    text(f.name, 'field/name');
                    if (f.type === 'calculated') {
                        const c = f;
                        object(c.rules, 'rules');
                        object(c.rules.calculated_result, 'result');
                        if (!legacy)
                            exact(c, ['id', 'name', 'type', 'source', 'rules'], [], 'calculated');
                        if (!legacy) {
                            exact(c.rules, ['calculated_result', 'calculated'], [], 'rules');
                            exact(c.rules.calculated_result, ['type', 'attrs'], [], 'result');
                        }
                        requireValue(Array.isArray(c.rules.calculated) && c.rules.calculated.length === 1 && equal(c.rules.calculated_result.attrs, {}), 'DataReportExpressionNotMigrated', c.id);
                        const expr = c.rules.calculated[0];
                        object(expr, 'expression');
                        if (!legacy)
                            exact(expr, ['id', 'exprType', 'type', 'name'], [], 'expression');
                        const origin = upstream.find(u => u.id === expr.id);
                        requireValue(origin && expr.exprType === 'list_field' && expr.type === 'expr' && expr.name === origin.name
                            && c.rules.calculated_result.type === (origin.controlType === 'input' ? 'input' : 'number') && c.source === node.id + '#' + c.id && !created.has(c.id), 'DataReportExpressionReferenceInvalid', c.id);
                        created.add(c.id);
                        return { ...origin, id: c.id, name: c.name, rules: {} };
                    }
                    if (!legacy)
                        exact(f, ['id', 'name', 'type', 'source'], ['fieldName'], 'inherited');
                    const origin = upstream.find(u => u.id === f.id), prior = upstreamNode.properties.fields.find(u => u.id === f.id);
                    requireValue(origin && prior && f.type === origin.controlType && f.source === prior.source
                        && (f.fieldName === undefined || f.fieldName === prior.fieldName), 'DataReportInheritedFieldInvalid', f.id);
                    return { ...origin, name: f.name };
                });
            }
        }
        requireValue(new Set(fields.map(f => f.id)).size === fields.length && new Set(fields.map(f => f.name.toLowerCase())).size === fields.length, 'DuplicateDataReportOutput', node.id);
        resolved.set(node.id, fields);
        return fields;
    };
    const result = resolve(nodes.find(n => n.stencil.id === 'output'));
    requireValue(resolved.size === nodes.length, 'DataReportDisconnected', 'graph');
    return result;
}
function matrix(definition, source, outputs) {
    const graph = JSON.parse(definition.datareport.Resource), input = graph.childshapes.find(n => n.stencil.id === 'input');
    return outputs.map(o => {
        const s = source.fields.find(f => f.FieldID === o.sourceFieldId), component = input.properties.fields.find(f => f.fieldName === s.FieldName), target = definition.fields.find(f => f.InternalName === o.id);
        return { sourceListId: source.listId, sourceFieldId: s.FieldID, sourceFieldName: s.FieldName, componentFieldId: component.id,
            outputFieldId: o.id, targetReportId: definition.datareport.ID, targetFieldId: target.FieldID, targetFieldName: target.FieldName,
            operation: component.id === o.id ? 'Inherited' : 'IdentityExpression' };
    });
}
export function validateDataReport(definition, target, source, resources, baseline) {
    assertJson(definition);
    object(definition, 'definition');
    validateDataReportSource(source, target);
    validateDataReportResources(resources);
    const schema = JSON.parse(requireFixedResource(resources, DATA_REPORT_RESOURCE_PATHS[0], 'Schema').content);
    const previous = baseline;
    if (previous !== undefined)
        assertJson(previous);
    compileJsonSchema(schema).validate(definition, previous);
    binding(target);
    const d = definition.datareport, l = definition.listInfo;
    object(d, 'datareport');
    object(l, 'listInfo');
    requireValue(Number.isInteger(d.Status) && Number.isInteger(l.Status) && Number.isInteger(l.Flags)
        && typeof l.IsVerRecord === 'boolean' && typeof l.HasComment === 'boolean'
        && l.IsItemPerm === true && Object.hasOwn(l, 'LayoutView'), 'DataReportIncomplete', 'datareport/listInfo');
    object(d.Attr, 'Attr');
    requireValue(typeof d.Attr.isExport === 'boolean', 'DataReportIncomplete', 'Attr/isExport');
    const schedule = d.Schedules;
    object(schedule, 'Schedules');
    object(schedule.Frequency, 'Frequency');
    object(schedule.Notify, 'Notify');
    const strings = (value) => Array.isArray(value) && value.every(item => typeof item === 'string');
    requireValue(typeof schedule.Refresh === 'boolean' && typeof schedule.TimeZone === 'string' && strings(schedule.Times)
        && [1, 2].includes(schedule.Frequency.Type) && strings(schedule.Frequency.Value)
        && typeof schedule.Notify.Admin === 'boolean' && typeof schedule.Notify.EnableOther === 'boolean' && strings(schedule.Notify.Others)
        && (d.ScheduleTimes === undefined || Array.isArray(d.ScheduleTimes)), 'DataReportIncomplete', 'Schedules');
    requireValue(d.ID === target.reportId && l.ListID === target.reportId && l.Type === 64 && d.Name === l.Title && d.Description === l.Description, 'DataReportIdentityMismatch', 'definition');
    text(d.Name, 'Name');
    requireValue(typeof d.Description === 'string', 'DataReportIncomplete', 'Description');
    if (!baseline) {
        exact(definition, ['listInfo', 'fields', 'views', 'datareport'], [], 'definition');
        exact(l, ['ListID', 'Type', 'Title', 'Description', 'Status', 'Flags', 'LayoutView', 'IsVerRecord', 'HasComment', 'IsItemPerm'], [], 'listInfo');
        exact(d, ['ID', 'Name', 'Description', 'Status', 'Attr', 'Schedules', 'ScheduleTimes', 'Resource'], [], 'datareport');
        requireValue(l.Status === 1 && l.Flags === 1 && l.IsVerRecord === false && l.HasComment === false
            && equal(l.LayoutView, { isViewDetail: true, isExport: true }) && d.Status === 1 && equal(d.Attr, { isExport: true })
            && equal(d.Schedules, { Refresh: false, TimeZone: 'China Standard Time', Times: ['12:00AM'], Frequency: { Type: 1, Value: [] }, Notify: { Admin: false, EnableOther: false, Others: [] } })
            && equal(d.ScheduleTimes, ['00:00:00']), 'DataReportOfflineDefaultsInvalid', 'definition');
    }
    const graph = JSON.parse(d.Resource), outputs = validateDataReportGraph(graph, source, !!baseline);
    if (!baseline || d.Resource !== baseline.datareport.Resource)
        validateCompleteDataReportGraph(graph, resources);
    requireValue(Array.isArray(definition.fields) && Array.isArray(definition.views), 'DataReportIncomplete', 'definition');
    const seen = new Set(), names = new Set();
    for (const field of definition.fields) {
        object(field, 'field');
        requireValue(Number.isInteger(field.Status) && Number.isInteger(field.FieldIndex)
            && ['IsFilter', 'IsSystem', 'IsUnique'].every(key => typeof field[key] === 'boolean') && Object.hasOwn(field, 'Rules'), 'DataReportIncomplete', 'field');
        text(field.InternalName, 'field/InternalName');
        text(field.DisplayName, 'field/DisplayName');
        int64(field.FieldID);
        requireValue(field.FieldID !== target.reportId && field.FieldID !== source.listId && !source.fields.some(s => s.FieldID === field.FieldID)
            && (field.ListID === undefined || field.ListID === target.reportId) && !seen.has(field.FieldID) && !names.has(field.FieldName), 'DataReportBackingIdentityInvalid', 'fields');
        seen.add(field.FieldID);
        names.add(field.FieldName);
        if (!baseline) {
            exact(field, ['FieldID', 'Type', 'DisplayName', 'FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'IsFilter', 'IsSystem', 'IsUnique', 'Status', 'Rules'], [], 'field');
            requireValue(field.Status === 1 && field.IsFilter === false && field.IsUnique === false && Number.isInteger(field.FieldIndex)
                && (field.FieldName === 'Title' ? field.FieldIndex === 0 : field.FieldIndex > 0 && field.FieldName === field.FieldType + field.FieldIndex && field.IsSystem === false), 'DataReportBackingFieldInvalid', 'field');
        }
    }
    const title = definition.fields.filter(f => f.FieldName === 'Title');
    requireValue(title.length === 1 && title[0].Type === 'input' && title[0].FieldType === 'Text' && title[0].IsSystem
        && (baseline ? title[0].InternalName === 'RequestTitle' || outputs.some(f => f.id === title[0].InternalName && f.controlType === 'input')
            : title[0].InternalName === (outputs.find(f => f.controlType === 'input')?.id ?? 'RequestTitle')), 'DataReportTitleBindingInvalid', 'fields');
    requireValue(definition.fields.length === outputs.length + (title[0].InternalName === 'RequestTitle' ? 1 : 0), 'DataReportOutputMappingInvalid', 'fields');
    for (const o of outputs) {
        const fs = definition.fields.filter(f => f.InternalName === o.id), f = fs[0];
        requireValue(fs.length === 1 && f && f.DisplayName === o.name && f.Type === o.controlType && f.FieldType === (o.controlType === 'input' ? 'Text' : 'Decimal'), 'DataReportOutputMappingInvalid', o.id);
        if (!baseline)
            requireValue(equal(f.Rules, o.rules), 'DataReportBackingRulesInvalid', o.id);
    }
    requireValue(definition.views.length > 0, 'DataReportViewMissing', 'views');
    for (const v of definition.views) {
        object(v, 'view');
        requireValue(Number.isInteger(v.Type) && typeof v.Title === 'string' && Object.hasOwn(v, 'LayoutView')
            && typeof v.IsDefault === 'boolean' && typeof v.IsItemPerm === 'boolean', 'DataReportIncomplete', 'view');
        int64(v.LayoutID);
        requireValue(!seen.has(v.LayoutID) && v.LayoutID !== target.reportId && v.LayoutID !== source.listId
            && !source.fields.some(f => f.FieldID === v.LayoutID) && (v.ListID === undefined || v.ListID === target.reportId), 'DataReportViewIdentityInvalid', 'views');
        seen.add(v.LayoutID);
        if (!baseline) {
            exact(v, ['LayoutID', 'Type', 'Title', 'LayoutView', 'Ext1', 'IsDefault', 'IsItemPerm', 'Read'], [], 'view');
            requireValue(v.Type === 0 && v.Title === 'All Items' && equal(v.LayoutView, {}) && equal(v.Ext1, { Url: 'all-items' })
                && v.IsDefault === true && v.IsItemPerm === false && equal(v.Read, []) && definition.views.length === 1, 'DataReportDefaultViewMismatch', 'views');
        }
    }
    return outputs;
}
export function prepareDataReport(input) {
    exact(input, ['target', 'source', 'name', 'description', 'nodeIds', 'flowIds', 'selections', 'fieldIds', 'viewId', 'resources'], [], 'input');
    assertJson(input);
    validateDataReportSource(input.source, input.target);
    validateDataReportResources(input.resources);
    requireValue(input.nodeIds.length === 3 && input.flowIds.length === 2 && input.selections.length > 0, 'DataReportInputInvalid', 'input');
    const [inputId, mapId, outputId] = input.nodeIds, [first, second] = input.flowIds;
    const inherited = [], selected = [];
    for (const s of input.selections) {
        exact(s, ['sourceFieldId', 'componentFieldId', 'outputFieldId', 'kind'], [], 'selection');
        const f = input.source.fields.find(f => f.FieldID === s.sourceFieldId);
        requireValue(f, 'DataReportSourceFieldMissing', 'selection');
        const origin = { id: s.componentFieldId, fieldName: f.FieldName, name: f.DisplayName, type: f.Type, source: inputId + '#' + s.componentFieldId };
        inherited.push(origin);
        if (s.kind === 'Inherited') {
            requireValue(s.outputFieldId === s.componentFieldId, 'DataReportInheritedIdentityChanged', 'selection');
            selected.push(structuredClone(origin));
        }
        else {
            requireValue(s.kind === 'IdentityExpression', 'DataReportSelectionNotMigrated', 'selection');
            selected.push({ id: s.outputFieldId, name: f.DisplayName, type: 'calculated', source: mapId + '#' + s.outputFieldId,
                rules: { calculated_result: { type: f.Type === 'input' ? 'input' : 'number', attrs: {} }, calculated: [{ id: s.componentFieldId, exprType: 'list_field', type: 'expr', name: f.DisplayName }] } });
        }
    }
    const sourceNode = { id: inputId, stencil: { id: 'input' }, properties: { name: 'Source', desc: '', appId: input.source.appId, listSetId: input.source.listSetId, listId: input.source.listId, fields: inherited, conditions: [] }, position: { x: 100, y: 200 }, incoming: [], outgoing: [{ id: first }] };
    const mapNode = { id: mapId, stencil: { id: 'map' }, properties: { name: 'Projection', desc: '', fields: selected }, position: { x: 400, y: 200 }, incoming: [{ id: first }], outgoing: [{ id: second }] };
    const outputNode = { id: outputId, stencil: { id: 'output' }, properties: { name: 'Output', desc: '' }, position: { x: 700, y: 200 }, incoming: [{ id: second }], outgoing: [] };
    const flow = (id, source, target) => ({ id, stencil: { id: 'SequenceFlow' }, properties: { name: 'Flow', desc: '', linetype: 'normal' }, source: { id: source }, target: { id: target } });
    const graph = { childshapes: [sourceNode, mapNode, outputNode, flow(first, inputId, mapId), flow(second, mapId, outputId)], lineType: 'normal' };
    const outputs = input.selections.map((s, i) => ({ id: s.outputFieldId, name: inherited[i].name,
        controlType: inherited[i].type, rules: {}, sourceFieldId: s.sourceFieldId }));
    const count = outputs.length + (outputs.some(f => f.controlType === 'input') ? 0 : 1);
    requireValue(input.fieldIds.length === count, 'DataReportFieldIdsInvalid', 'fieldIds');
    let nextId = 0;
    const { outputFields } = validateCompleteDataReportGraph(graph, input.resources);
    const fields = createCompleteDataReportFields(() => int64(input.fieldIds[nextId++]), outputFields);
    const listInfo = createReportListInfo(input.target.reportId, text(input.name, 'name'), input.description, 64);
    const definition = { listInfo, fields,
        views: [{ LayoutID: int64(input.viewId), Type: 0, Title: 'All Items', LayoutView: {}, Ext1: { Url: 'all-items' }, IsDefault: true, IsItemPerm: false, Read: [] }],
        datareport: { ID: input.target.reportId, Name: listInfo.Title, Description: listInfo.Description, Status: 1, Attr: { isExport: true },
            Schedules: { Refresh: false, TimeZone: 'China Standard Time', Times: ['12:00AM'], Frequency: { Type: 1, Value: [] }, Notify: { Admin: false, EnableOther: false, Others: [] } },
            ScheduleTimes: ['00:00:00'], Resource: canonicalJson(graph) } };
    validateDataReport(definition, input.target, input.source, input.resources);
    return deepFreeze({ kind: 'DataReportCandidate', operation: 'Create', target: structuredClone(input.target), source: structuredClone(input.source), definition,
        matrix: matrix(definition, input.source, outputs), resources: structuredClone(input.resources), diff: [{ path: '/DataReport', after: definition }] });
}
export function prepareDataReportUpdate(input) {
    exact(input, ['target', 'source', 'baseline', 'edits', 'resources'], [], 'input');
    assertJson(input);
    exact(input.baseline, ['definition', 'sourceSchemaHash', 'proof'], [], 'baseline');
    requireValue(input.baseline.proof === 'OfflineFixture' && input.baseline.sourceSchemaHash === input.source.schemaHash, 'DataReportSourceSchemaChanged', 'baseline');
    const d = structuredClone(input.baseline.definition);
    const diff = [];
    if (d.listInfo?.IsItemPerm === false) {
        d.listInfo.IsItemPerm = true;
        diff.push({ path: '/listInfo/IsItemPerm', before: false, after: true });
    }
    validateDataReport(d, input.target, input.source, input.resources, input.baseline.definition);
    const paths = new Set(), graph = JSON.parse(d.datareport.Resource);
    requireValue(Array.isArray(input.edits) && input.edits.length > 0, 'EmptyDataReportUpdate', 'edits');
    const change = (obj, key, value, path) => {
        requireValue(typeof value === 'string' && !paths.has(path) && obj[key] !== value, 'DataReportEditInvalid', path);
        diff.push({ path, before: obj[key], after: value });
        paths.add(path);
        obj[key] = value;
    };
    for (const e of input.edits) {
        exact(e, ['kind', 'value'], e.kind === 'NodeDescription' ? ['nodeId'] : [], 'edit');
        if (e.kind === 'Name' || e.kind === 'Description') {
            requireValue(typeof e.value === 'string', 'DataReportEditInvalid', e.kind);
            const normalized = e.kind === 'Name' ? text(e.value, 'Name').trim() : e.value.trim();
            change(d.datareport, e.kind, normalized, '/datareport/' + e.kind);
            change(d.listInfo, e.kind === 'Name' ? 'Title' : 'Description', normalized, '/listInfo/' + (e.kind === 'Name' ? 'Title' : 'Description'));
        }
        else {
            requireValue(e.kind === 'NodeDescription', 'DataReportEditNotMigrated', 'kind');
            const i = graph.childshapes.findIndex(n => n.id === e.nodeId);
            requireValue(i >= 0, 'DataReportEditNodeMissing', 'nodeId');
            change(graph.childshapes[i].properties, 'desc', e.value, '/datareport/Resource/childshapes/' + i + '/properties/desc');
        }
    }
    if (input.edits.some(e => e.kind === 'NodeDescription'))
        d.datareport.Resource = JSON.stringify(graph);
    const outputs = validateDataReport(d, input.target, input.source, input.resources, input.baseline.definition);
    return deepFreeze({ kind: 'DataReportCandidate', operation: 'Update', target: structuredClone(input.target), source: structuredClone(input.source), definition: d,
        matrix: matrix(d, input.source, outputs), resources: structuredClone(input.resources), baseline: structuredClone(input.baseline), diff });
}
export class DataReportFacade {
    prepareCreate(input) { return prepareDataReport(input); }
    prepareUpdate(input) { return prepareDataReportUpdate(input); }
}
/** Reconstruct complete finite intent; hashes and fixture labels confer no execution authority. */
export function validateOfflineDataReportCandidate(p) {
    assertJson(p);
    exact(p, ['kind', 'operation', 'target', 'source', 'definition', 'matrix', 'resources', 'diff'], ['baseline'], 'candidate');
    object(p.target, 'target');
    object(p.source, 'source');
    requireValue(p.kind === 'DataReportCandidate' && ['Create', 'Update'].includes(p.operation) && p.target.applicationId === p.target.listSetId, 'DataReportCandidateInvalid', 'candidate');
    validateDataReportSource(p.source, p.target);
    object(p.definition, 'definition');
    object(p.definition.datareport, 'datareport');
    requireValue(Array.isArray(p.matrix) && Array.isArray(p.diff), 'DataReportCandidateInvalid', 'matrix/diff');
    validateDataReportResources(p.resources);
    let expected;
    if (p.operation === 'Create') {
        requireValue(p.baseline === undefined, 'DataReportCandidateInvalid', 'baseline');
        validateDataReport(p.definition, p.target, p.source, p.resources);
        const graph = object(JSON.parse(p.definition.datareport.Resource), 'graph'), nodes = graph.childshapes;
        const fieldIds = [p.definition.fields.find(f => f.FieldName === 'Title'), ...p.definition.fields.filter(f => f.FieldName !== 'Title')].map(f => f.FieldID);
        expected = prepareDataReport({ target: p.target, source: p.source, name: p.definition.datareport.Name, description: p.definition.datareport.Description,
            nodeIds: ['input', 'map', 'output'].map(t => nodes.find(n => n.stencil.id === t).id), flowIds: nodes.filter(n => n.stencil.id === 'SequenceFlow').map(n => n.id),
            selections: p.matrix.map(r => { object(r, 'matrix/row'); return { sourceFieldId: r.sourceFieldId, componentFieldId: r.componentFieldId, outputFieldId: r.outputFieldId, kind: r.operation }; }), fieldIds, viewId: p.definition.views[0].LayoutID, resources: p.resources });
    }
    else {
        requireValue(p.baseline?.proof === 'OfflineFixture', 'DataReportCandidateInvalid', 'baseline');
        object(p.baseline.definition, 'baseline/definition');
        object(p.baseline.definition.datareport, 'baseline/datareport');
        const edits = [];
        const graph = object(JSON.parse(p.baseline.definition.datareport.Resource), 'baseline/graph');
        for (const d of p.diff) {
            object(d, 'diff');
            if (d.path === '/datareport/Name' || d.path === '/datareport/Description')
                edits.push({ kind: d.path.endsWith('Name') ? 'Name' : 'Description', value: d.after });
            const m = /^\/datareport\/Resource\/childshapes\/(\d+)\/properties\/desc$/.exec(d.path);
            if (m) {
                requireValue(Array.isArray(graph.childshapes) && graph.childshapes[Number(m[1])], 'DataReportCandidateInvalid', 'diff/node');
                edits.push({ kind: 'NodeDescription', nodeId: object(graph.childshapes[Number(m[1])], 'baseline/node').id, value: d.after });
            }
        }
        expected = prepareDataReportUpdate({ target: p.target, source: p.source, baseline: p.baseline, edits, resources: p.resources });
    }
    requireValue(equal(expected, p), 'DataReportCandidateDiffMismatch', 'candidate');
}
