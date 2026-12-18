import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../../../contracts/values.js';
import { validateWorkflowVariables, workflowIdentifier } from '../workflow/variables.js';
import { requireFixedResource, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema } from '../../json-schema.js';
import { contentDigest } from '../../../contracts/content-digest.js';
import { createCompleteFormReportFields, reportStorageType } from '../report/backing-list.js';
import { configureReportViews } from '../report/view-edits.js';
import { normalizeFormReportFilterKeys, formReportBackingRules } from './settings.js';
export const FORM_REPORT_RESOURCE_PATHS = ['schemas/workflow/variables/schema.json', 'schemas/workflow/formreport/schema.json',
    'schemas/workflow/formreport/fields/schema.json', 'schemas/workflow/formreport/filters/schema.json',
    'samples/workflow/formreport/canonical.json', ...['text-input', 'number-input_number', 'boolean-switch', 'date-datepicker', 'file-file-upload']
        .map(name => 'samples/workflow/formreport/fields/' + name + '.json')];
export const FORM_REPORT_RESOURCE_REQUIREMENTS = deepFreeze(FORM_REPORT_RESOURCE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : 'Sample']));
export function validateFormReportResources(resources) {
    requireFixedResources(resources, FORM_REPORT_RESOURCE_REQUIREMENTS);
    requireValue(resources.length === FORM_REPORT_RESOURCE_REQUIREMENTS.length, 'FormReportResourceSetMismatch', 'resources');
}
const variants = { text: 'text-input', number: 'number-input_number', boolean: 'boolean-switch', date: 'date-datepicker', file: 'file-file-upload' };
const systemDefs = { FormID: 'formId', TrackingNo: 'trackingNo', RequestTitle: 'requestTitle',
    Applicant: 'applicant', Submitter: 'submitter', Department: 'department', Submitted: 'submissionDate', LastModified: 'modifiedTime',
    Status: 'flowStatus', LineManager: 'lineManager', EmployeeNo: 'employeeNo' };
function equal(a, b) { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); }
function resource(sources, path) {
    const found = sources.resources.filter(r => r.relativePath === path);
    requireValue(found.length === 1, 'FormReportResourceUnavailable', path);
    return JSON.parse(found[0].content);
}
function authority(sources) { object(sources, 'sources'); validateFormReportResources(sources.resources); }
function target(value) {
    exact(value, ['applicationId', 'listSetId', 'reportId'], [], 'target');
    for (const id of Object.values(value))
        int64(id, 'target');
}
/** Validates only saved-source projection semantics. It does not validate or construct a Workflow graph. */
export function validateFormReportSource(source, binding, resources) {
    assertJson(source);
    exact(binding, ['applicationId', 'listSetId'], ['reportId'], 'target');
    for (const id of Object.values(binding))
        int64(id, 'target');
    exact(source, ['kind', 'identity', 'proof', 'schemaHash', 'variables', 'forms'], [], 'source');
    const i = exact(source.identity, ['applicationId', 'listSetId', 'workflowId', 'key', 'workflowType'], [], 'source/identity');
    for (const key of ['applicationId', 'listSetId', 'workflowId'])
        int64(i[key], 'source/identity/' + key);
    workflowIdentifier(i.key, 'source/key');
    sha256(source.schemaHash);
    requireValue(source.kind === 'ApprovalReportSource' && ['OfflineFixture', 'McpSavedApprovalMetadata'].includes(source.proof)
        && i.workflowType === 2 && i.applicationId === binding.applicationId && i.listSetId === binding.listSetId
        && i.workflowId !== binding.reportId, 'FormReportSourceIdentityMismatch', 'source/identity');
    const projection = { variables: source.variables, forms: source.forms };
    assertJson(projection);
    requireValue(contentDigest(canonicalJson(projection)) === source.schemaHash, 'ReportSourceHashMismatch', 'source/schemaHash');
    validateWorkflowVariables(source.variables, true, resources);
    requireValue(Array.isArray(source.forms) && source.forms.some(f => f.type === 1), 'ApprovalRequestFormMissing', 'source/forms');
    const ids = new Set();
    for (const f of source.forms) {
        exact(f, ['id', 'name', 'type'], [], 'source/form');
        workflowIdentifier(f.id, 'source/form/id');
        text(f.name, 'source/form/name');
        requireValue([1, 2].includes(f.type) && !ids.has(f.id), 'ApprovalFormIdentityInvalid', 'source/forms');
        ids.add(f.id);
    }
}
/** Known system branches only: materialize constants from the pinned schema, never normalize an existing mapping. */
function systemMapping(key, label, sources) {
    requireValue(Object.hasOwn(systemDefs, key), 'UnknownReportSystemField', 'key');
    const defs = object(object(resource(sources, 'schemas/workflow/formreport/fields/schema.json'), 'schema').$defs, '$defs');
    const props = {};
    const collect = (raw) => {
        const s = object(raw, 'systemSchema');
        if (s.$ref) {
            const ref = text(s.$ref, '$ref');
            requireValue(ref.startsWith('#/$defs/'), 'UnsupportedSystemSchemaRef', '$ref');
            collect(defs[ref.slice(8)]);
        }
        for (const branch of s.allOf ?? [])
            collect(branch);
        Object.assign(props, s.properties ?? {});
    };
    collect(defs[systemDefs[key]]);
    const constants = (raw) => {
        const s = object(raw, 'systemConstant');
        if (Object.hasOwn(s, 'const')) {
            assertJson(s.const);
            return structuredClone(s.const);
        }
        if (s.type === 'null')
            return null;
        if (s.type === 'object')
            return Object.fromEntries(Object.entries(s.properties ?? {}).map(([k, v]) => [k, constants(v)]));
        requireValue(false, 'UnsupportedSystemConstant', 'systemSchema');
    };
    const fields = Object.fromEntries(Object.entries(props).filter(([k]) => !['Label', 'Error'].includes(k)).map(([k, s]) => [k, constants(s)]));
    return { ...fields, Label: text(label, 'Label'), Error: {} };
}
function sourceVariable(source, id, childId) {
    const matches = source.variables.basic.filter(v => v.id === id);
    requireValue(matches.length === 1, 'ReportSourceVariableMissing', 'ID');
    const parent = matches[0];
    if (!childId)
        return { variable: parent, key: parent.type === 'list' ? 'vlist_' + id : 'v_' + id };
    requireValue(parent.type === 'list', 'ReportChildParentMismatch', 'PropName');
    const lists = source.variables.listref.filter(l => l.id === parent.value);
    const children = lists[0]?.fields.filter(v => v.id === childId) ?? [];
    requireValue(lists.length === 1 && children.length === 1, 'ReportChildSourceMissing', 'PropName');
    return { variable: children[0], key: 'vlist_' + id + '_' + childId };
}
function mapping(selection, source, sources) {
    object(selection, 'selection');
    if (selection.kind === 'System') {
        exact(selection, ['kind', 'key', 'label'], [], 'selection');
        return systemMapping(selection.key, selection.label, sources);
    }
    exact(selection, ['kind', 'variableId', 'label'], ['childId'], 'selection');
    requireValue(selection.kind === 'Variable', 'InvalidReportSelection', 'kind');
    workflowIdentifier(selection.variableId, 'variableId');
    if (selection.childId !== undefined)
        workflowIdentifier(selection.childId, 'childId');
    const childId = selection.childId ?? '', resolved = sourceVariable(source, selection.variableId, childId);
    const binding = { Name: resolved.variable.name, Label: text(selection.label, 'Label'), ID: selection.variableId,
        Key: resolved.key, Type: resolved.variable.type, PropName: childId };
    if (resolved.variable.type === 'user') {
        // User-created workflow variables use the report schema's multi-value display default.
        return { ...binding, IsSystem: false, Required: false, L_Type: 'identity-picker', Rules: { multiple: true }, Error: {} };
    }
    requireValue(Object.hasOwn(variants, resolved.variable.type), 'ReportMappingTypeNotMigrated', 'Type');
    const samples = resource(sources, 'samples/workflow/formreport/fields/' + variants[resolved.variable.type] + '.json');
    requireValue(Array.isArray(samples) && samples.length > 0, 'ReportMappingSampleInvalid', 'sample');
    const sample = object(samples[0], 'sample');
    return { ...structuredClone(sample), ...binding };
}
export function prepareFormReportMapping(selection, source, sources) {
    authority(sources);
    object(source, 'source');
    object(source.identity, 'source/identity');
    validateFormReportSource(source, { applicationId: source.identity.applicationId, listSetId: source.identity.listSetId }, sources.resources);
    return mapping(selection, source, sources);
}
function settings(definition) {
    const s = object(JSON.parse(definition.formreport.Settings), 'Settings');
    requireValue(Array.isArray(s.Fields) && s.Fields.length > 0 && typeof s.SubListID === 'string', 'IncompleteReportSettings', 'Settings');
    return s;
}
function mappingSelection(mapping) {
    return mapping.IsSystem ? { kind: 'System', key: mapping.Key, label: mapping.Label }
        : { kind: 'Variable', variableId: mapping.ID, label: mapping.Label, ...(mapping.PropName ? { childId: mapping.PropName } : {}) };
}
function validateFilters(rows, source) {
    requireValue(Array.isArray(rows) && rows.length, 'ReportFiltersInvalid', 'Filters');
    normalizeFormReportFilterKeys({ Fields: [], SubListID: '', Filters: rows }, () => {
        requireValue(false, 'ReportFilterIdentityInvalid', 'key');
    });
    const types = new Map(Object.keys(systemDefs).map(key => [key,
        ['Submitted', 'LastModified'].includes(key) ? 'date' : key === 'Status' ? 'status'
            : ['FormID', 'RequestTitle', 'TrackingNo', 'EmployeeNo'].includes(key) ? 'text' : 'reference']));
    for (const variable of source.variables.basic)
        types.set('v_' + variable.id, variable.type);
    const visit = (items) => {
        const pre = object(items[0], 'condition').pre;
        for (const raw of items) {
            const row = object(raw, 'condition'), left = text(row.left, 'left'), op = text(row.op, 'op');
            requireValue(row.pre === pre, 'ReportFilterConnectorMismatch', left);
            if (Array.isArray(row.conditions)) {
                visit(row.conditions);
                continue;
            }
            const type = types.get(left);
            requireValue(type && (['isNull', 'isNotNull'].includes(op)
                || (type === 'status' && op === 'in') || (type === 'date' && op.startsWith('dt.'))
                || (type === 'number' && op.startsWith('n.')) || (type === 'boolean' && op.startsWith('b.'))
                || (type === 'text' && (op.startsWith('s.') || ['contains', 'notContains', 'startWith', 'endWith'].includes(op)))), 'ReportFilterSourceMismatch', left);
            if (op === 'in') {
                const values = JSON.parse(text(row.right, 'right'));
                requireValue(new Set(values).size === values.length, 'ReportFilterStatusDuplicate', left);
            }
        }
    };
    visit(rows);
}
/** Root identity and every mapped dependency stay strict; untouched historical extension values stay in the payload. */
export function validateFormReport(definition, binding, source, sources, baseline) {
    authority(sources);
    assertJson(definition);
    object(definition, 'definition');
    target(binding);
    validateFormReportSource(source, binding, sources.resources);
    const schemaPath = 'schemas/workflow/formreport/schema.json';
    const readSchema = (path) => JSON.parse(requireFixedResource(sources.resources, path, 'Schema').content);
    const baseUri = 'https://builder.invalid/' + schemaPath;
    const references = Object.fromEntries(['fields/schema.json', 'filters/schema.json'].map(path => [new URL(path, baseUri).href,
        readSchema('schemas/workflow/formreport/' + path)]));
    const previous = baseline;
    if (previous !== undefined)
        assertJson(previous);
    const schema = readSchema(schemaPath), options = { baseUri, references };
    compileJsonSchema(schema, options).validate(definition, previous);
    object(definition.formreport, 'formreport');
    object(definition.listInfo, 'listInfo');
    const model = definition.formreport, list = definition.listInfo, s = settings(definition);
    const settingsSchema = { $defs: object(schema, 'schema').$defs, $ref: '#/$defs/formReportSettings' };
    assertJson(settingsSchema);
    assertJson(s);
    const previousSettings = baseline ? settings(baseline) : undefined;
    if (previousSettings !== undefined)
        assertJson(previousSettings);
    compileJsonSchema(settingsSchema, options).validate(s, previousSettings);
    requireValue(model.ID === binding.reportId && list.ListID === binding.reportId && list.Type === 32 && model.DefKey === source.identity.key
        && model.Name === list.Title && model.Description === list.Description, 'FormReportIdentityMismatch', 'formreport/listInfo');
    text(model.Name, 'Name');
    object(JSON.parse(model.Attr), 'Attr');
    requireValue(typeof model.Description === 'string' && Array.isArray(definition.fields) && Array.isArray(definition.views), 'FormReportIncomplete', 'definition');
    if (!baseline) {
        exact(definition, ['listInfo', 'fields', 'views', 'formreport'], [], 'definition');
        exact(model, ['ID', 'DefKey', 'Name', 'Description', 'Attr', 'Settings'], [], 'formreport');
        exact(list, ['ListID', 'Type', 'Title', 'Description', 'Status', 'Flags', 'LayoutView', 'IsVerRecord', 'HasComment', 'IsItemPerm'], [], 'listInfo');
        const defaults = object(object(resource(sources, 'samples/workflow/formreport/canonical.json'), 'sample').listInfo, 'sample/listInfo');
        for (const key of ['Status', 'Flags', 'LayoutView', 'IsVerRecord', 'HasComment', 'IsItemPerm'])
            requireValue(equal(list[key], defaults[key]), 'ReportListDefaultsMismatch', 'listInfo/' + key);
        requireValue(equal(JSON.parse(model.Attr), list.LayoutView), 'ReportAttrLayoutMismatch', 'Attr');
        exact(s, ['Fields', 'SubListID'], ['Filters'], 'Settings');
    }
    if (s.Filters !== undefined && (!baseline || !equal(s.Filters, settings(baseline).Filters ?? null)))
        validateFilters(s.Filters, source);
    for (const f of s.Fields)
        object(f, 'Settings/Fields');
    const keys = new Set(), labels = new Set();
    requireValue(s.Fields.filter(f => f.Key === 'FormID' && f.IsSystem).length === 1, 'RequiredFormIdMissing', 'Settings/Fields');
    if (s.SubListID)
        requireValue(source.variables.basic.some(v => v.type === 'list' && 'vlist_' + v.id === s.SubListID), 'ReportSubListMissing', 'SubListID');
    const prior = baseline ? settings(baseline).Fields : [];
    for (const f of s.Fields) {
        object(f, 'Settings/Fields');
        const expected = mapping(mappingSelection(f), source, sources);
        const old = prior.find(p => p.Key === f.Key), unchanged = old && equal({ ...f, Label: old.Label }, old);
        if (old && !f.IsSystem) {
            expected.Rules = f.Rules;
            expected.L_Type = f.L_Type;
        }
        if (!unchanged)
            requireValue(equal(f, expected), 'ReportSourceMappingMismatch', 'Settings/Fields');
        else
            for (const k of ['Name', 'ID', 'Key', 'Type', 'IsSystem', 'Required', 'PropName', 'L_Type'])
                requireValue(equal(f[k], expected[k]), 'ReportSourceMappingMismatch', 'Settings/Fields/' + k);
        requireValue(!f.PropName || s.SubListID === 'vlist_' + f.ID, 'ReportSubListMismatch', 'SubListID/PropName');
        requireValue(!keys.has(f.Key) && !labels.has(f.Label.toLowerCase()), 'DuplicateReportMapping', 'Settings/Fields');
        keys.add(f.Key);
        labels.add(f.Label.toLowerCase());
    }
    const seen = new Map(['FieldID', 'FieldName', 'InternalName', 'DisplayName'].map(k => [k, new Set()]));
    for (const field of definition.fields) {
        int64(field.FieldID, 'FieldID');
        requireValue(field.FieldID !== binding.reportId && field.FieldID !== source.identity.workflowId, 'ReportChildIdentityCollision', 'FieldID');
        if (!baseline) {
            exact(field, ['FieldID', 'Type', 'DisplayName', 'FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'IsFilter', 'IsUnique', 'IsSystem', 'Status', 'Rules'], [], 'field');
            requireValue(field.IsFilter === false && field.IsUnique === false && field.Status === 1 && Number.isInteger(field.FieldIndex)
                && field.FieldIndex >= 0 && (field.InternalName === 'RequestTitle' ? field.FieldIndex === 0 : field.FieldName === field.FieldType + field.FieldIndex), 'ReportFieldDefaultsMismatch', 'fields');
        }
        for (const [key, values] of seen) {
            const v = text(field[key], key).toLowerCase();
            requireValue(!values.has(v), 'DuplicateReportField', key);
            values.add(v);
        }
        if (field.ListID !== undefined)
            requireValue(field.ListID === binding.reportId, 'ReportFieldOwnerMismatch', 'ListID');
    }
    const titles = definition.fields.filter(f => f.InternalName === 'RequestTitle');
    requireValue(titles.length === 1 && titles[0].FieldName === 'Title' && titles[0].IsSystem === true && titles[0].FieldType === 'Text'
        && titles[0].Type === 'input', 'ReportTitleFieldInvalid', 'fields');
    if (!baseline)
        requireValue(definition.fields.length === s.Fields.length + (keys.has('RequestTitle') ? 0 : 1), 'ReportUnmappedBackingField', 'fields');
    for (const f of s.Fields) {
        const matched = definition.fields.filter(field => field.InternalName === f.Key);
        requireValue(matched.length === 1, 'ReportBackingMappingMissing', 'fields/InternalName');
        const field = matched[0];
        requireValue(field.DisplayName === f.Label && field.Type === f.L_Type && field.FieldType === reportStorageType(f.L_Type, false)
            && field.IsSystem === (f.Key === 'RequestTitle'), 'ReportBackingMappingMismatch', 'fields');
        const old = baseline?.fields.find(p => p.FieldID === field.FieldID);
        requireValue(old && equal({ ...field, DisplayName: old.DisplayName }, old) || equal(field.Rules, formReportBackingRules(f, f.Key === 'RequestTitle' ? undefined : f.L_Type)), 'ReportBackingRulesMismatch', 'fields/Rules');
    }
    const viewIds = new Set();
    for (const v of definition.views) {
        int64(v.LayoutID, 'LayoutID');
        text(v.Title, 'Title');
        requireValue(!viewIds.has(v.LayoutID) && v.LayoutID !== binding.reportId && !seen.get('FieldID').has(v.LayoutID)
            && v.LayoutID !== source.identity.workflowId && (v.ListID === undefined || v.ListID === binding.reportId), 'ReportLayoutIdentityMismatch', 'views');
        viewIds.add(v.LayoutID);
        if (!baseline) {
            exact(v, ['LayoutID', 'Type', 'Title', 'LayoutView', 'Ext1', 'IsDefault', 'IsItemPerm', 'Read'], [], 'view');
            requireValue(!v.IsItemPerm && equal(v.Read, []), 'ReportLayoutInvalid', 'views');
        }
    }
    if (!baseline) {
        const sample = object(object(resource(sources, 'samples/workflow/formreport/canonical.json'), 'sample').views[0], 'sample/view');
        requireValue(definition.views.length > 0, 'ReportLayoutInvalid', 'views');
        const rebuilt = [{ ...sample, LayoutID: definition.views[0].LayoutID }];
        if (sources.views !== undefined)
            configureReportViews(rebuilt, definition.fields, sources.views, 32);
        requireValue(equal(rebuilt, definition.views), 'ReportLayoutInvalid', 'views');
    }
}
export function prepareFormReport(input) {
    exact(input, ['target', 'source', 'name', 'description', 'selections', 'subListId', 'fieldIds', 'viewId', 'resources'], ['filters', 'views'], 'input');
    authority(input);
    assertJson(input);
    validateFormReportSource(input.source, input.target, input.resources);
    requireValue(Array.isArray(input.selections) && input.selections.length > 0, 'EmptyReportSelections', 'selections');
    const mappings = input.selections.map(s => mapping(s, input.source, input));
    const count = mappings.length + (mappings.some(m => m.Key === 'RequestTitle') ? 0 : 1);
    requireValue(Array.isArray(input.fieldIds) && input.fieldIds.length === count && new Set(input.fieldIds).size === count, 'ReportFieldIdsInvalid', 'fieldIds');
    for (const id of [...input.fieldIds, input.viewId]) {
        int64(id);
        requireValue(id !== input.target.reportId && id !== input.source.identity.workflowId, 'ReportChildIdentityCollision', 'id');
    }
    const canonical = object(resource(input, 'samples/workflow/formreport/canonical.json'), 'sample');
    let nextId = 0;
    const fields = createCompleteFormReportFields(() => int64(input.fieldIds[nextId++]), { Fields: mappings, SubListID: input.subListId });
    const listInfo = { ...structuredClone(object(canonical.listInfo, 'sample/listInfo')), ListID: input.target.reportId,
        Title: text(input.name, 'name'), Description: input.description };
    const view = object(canonical.views[0], 'sample/view');
    const definition = { listInfo, fields, views: [{ ...structuredClone(view), LayoutID: int64(input.viewId) }],
        formreport: { ID: input.target.reportId, DefKey: input.source.identity.key, Name: input.name, Description: input.description,
            Attr: JSON.stringify(listInfo.LayoutView), Settings: canonicalJson({ Fields: mappings, SubListID: input.subListId, ...(input.filters !== undefined && { Filters: input.filters }) }) } };
    if (input.views !== undefined)
        configureReportViews(definition.views, fields, input.views, 32);
    validateFormReport(definition, input.target, input.source, input);
    return deepFreeze({ kind: 'FormReportCandidate', operation: 'Create', target: structuredClone(input.target), source: structuredClone(input.source),
        definition, ...(input.views && { views: structuredClone(input.views) }), resources: structuredClone(input.resources), diff: [{ path: '/FormReport', after: definition }] });
}
export function prepareFormReportUpdate(input) {
    return applyFormReportUpdate(input, ['OfflineFixture', 'ConfirmedReportIndependentRead']);
}
/** Edits against a locally constructed parent never claim an independent native baseline read. */
export function prepareLocalFormReportUpdate(input) {
    return applyFormReportUpdate(input, ['LocalPreparedParent']);
}
function applyFormReportUpdate(input, proofs) {
    exact(input, ['target', 'source', 'baseline', 'edits', 'resources'], [], 'input');
    authority(input);
    assertJson(input);
    object(input.source, 'source');
    const b = input.baseline;
    exact(b, ['definition', 'sourceIdentity', 'sourceSchemaHash', 'proof'], [], 'baseline');
    sha256(b.sourceSchemaHash);
    requireValue(proofs.includes(b.proof) && equal(b.sourceIdentity, input.source.identity)
        && b.sourceSchemaHash === input.source.schemaHash, 'ReportSourceSchemaChanged', 'baseline/source');
    validateFormReport(b.definition, input.target, input.source, input, b.definition);
    requireValue(Array.isArray(input.edits) && input.edits.length > 0, 'EmptyReportUpdate', 'edits');
    const d = structuredClone(b.definition), s = settings(d), diff = [], paths = new Set();
    const originalMappingCount = s.Fields.length;
    let settingsChanged = false;
    const change = (obj, key, value, path) => {
        if (key === 'Description')
            requireValue(typeof value === 'string', 'InvalidString', path);
        else
            text(value, path);
        requireValue(!paths.has(path) && obj[key] !== value, 'DuplicateOrEmptyReportEdit', path);
        diff.push({ path, before: obj[key], after: value });
        obj[key] = value;
        paths.add(path);
    };
    for (const edit of input.edits) {
        if (edit.kind === 'setFilters' || edit.kind === 'reorderFields' || edit.kind === 'updateField'
            || edit.kind === 'addFilter' || edit.kind === 'removeFilter' || edit.kind === 'updateFilter') {
            const prior = structuredClone(s);
            if (edit.kind === 'setFilters') {
                exact(edit, ['kind', 'filters'], [], 'edit');
                if (edit.filters === null)
                    delete s.Filters;
                else
                    s.Filters = structuredClone(edit.filters);
            }
            else if (edit.kind === 'addFilter' || edit.kind === 'removeFilter' || edit.kind === 'updateFilter') {
                const rows = s.Filters ?? [];
                requireValue(Array.isArray(rows), 'ReportFiltersInvalid', 'Filters');
                const index = new Map();
                const visit = (items) => {
                    for (const item of items) {
                        const row = object(item, 'condition');
                        const key = text(row.key, 'key');
                        requireValue(!index.has(key), 'ReportFilterIdentityInvalid', key);
                        index.set(key, { row, items });
                        if (Array.isArray(row.conditions))
                            visit(row.conditions);
                    }
                };
                visit(rows);
                if (edit.kind === 'addFilter') {
                    exact(edit, ['kind', 'condition'], ['parentKey'], 'edit');
                    const target = edit.parentKey === undefined ? rows : index.get(edit.parentKey)?.row.conditions;
                    requireValue(Array.isArray(target), 'ReportFilterGroupMissing', 'parentKey');
                    target.push(structuredClone(edit.condition));
                }
                else {
                    const entry = index.get(edit.conditionKey);
                    requireValue(entry, 'ReportFilterMissing', 'conditionKey');
                    if (edit.kind === 'removeFilter') {
                        exact(edit, ['kind', 'conditionKey'], [], 'edit');
                        entry.items.splice(entry.items.indexOf(entry.row), 1);
                    }
                    else {
                        exact(edit, ['kind', 'conditionKey', 'properties'], [], 'edit');
                        exact(edit.properties, [], ['pre', 'left', 'op', 'right'], 'properties');
                        Object.assign(entry.row, structuredClone(edit.properties));
                    }
                }
                if (rows.length)
                    s.Filters = rows;
                else
                    delete s.Filters;
            }
            else if (edit.kind === 'reorderFields') {
                exact(edit, ['kind', 'keys'], [], 'edit');
                const keys = edit.keys, fields = new Map(s.Fields.map(f => [f.Key, f]));
                requireValue(Array.isArray(keys) && keys.length === fields.size && new Set(keys).size === keys.length
                    && keys.every(k => fields.has(k)), 'ReportFieldOrderInvalid', 'keys');
                s.Fields = keys.map(k => fields.get(k));
            }
            else {
                exact(edit, ['kind', 'key', 'properties'], [], 'edit');
                const m = s.Fields.find(f => f.Key === edit.key), index = d.fields.findIndex(f => f.InternalName === edit.key);
                requireValue(m && index >= 0, 'ReportEditMappingMissing', edit.key);
                const field = d.fields[index], props = edit.properties;
                exact(props, [], ['Rules', 'L_Type', 'Label'], 'properties');
                if (props.Label !== undefined) {
                    m.Label = text(props.Label, 'Label');
                    change(field, 'DisplayName', m.Label, '/fields/' + index + '/DisplayName');
                }
                if (props.Rules !== undefined || props.L_Type !== undefined) {
                    requireValue(!m.IsSystem, 'ReportSystemRulesImmutable', edit.key);
                    if (props.L_Type !== undefined)
                        m.L_Type = text(props.L_Type, 'L_Type');
                    requireValue(reportStorageType(m.L_Type, false) === field.FieldType, 'ReportBackingMappingMismatch', edit.key);
                    if (props.Rules !== undefined)
                        m.Rules = { ...object(m.Rules ?? {}, 'Rules'), ...object(props.Rules, 'Rules') };
                    if (field.Type !== m.L_Type)
                        change(field, 'Type', m.L_Type, '/fields/' + index + '/Type');
                    const rules = formReportBackingRules(m, m.L_Type);
                    if (!equal(field.Rules, rules)) {
                        diff.push({ path: '/fields/' + index + '/Rules', before: field.Rules, after: rules });
                        field.Rules = rules;
                    }
                }
            }
            requireValue(!equal(prior, s), 'DuplicateOrEmptyReportEdit', edit.kind);
            diff.push({ path: '/formreport/Settings', before: prior, after: structuredClone(s) });
            settingsChanged = true;
            continue;
        }
        if (edit.kind === 'AppendVariableMapping' || edit.kind === 'AppendSystemMapping') {
            exact(edit, ['kind', 'selection', 'fieldId'], [], 'edit');
            requireValue(b.proof === 'LocalPreparedParent' && input.source.proof === 'McpSavedApprovalMetadata'
                && edit.selection?.kind === (edit.kind === 'AppendSystemMapping' ? 'System' : 'Variable'), 'ReportRealVariableMappingRequired', 'selection');
            const entry = mapping(edit.selection, input.source, input), id = int64(edit.fieldId);
            requireValue(!s.Fields.some(old => old.Key === entry.Key) && !d.fields.some(field => field.InternalName === entry.Key || field.FieldID === id), 'DuplicateReportMapping', 'selection/fieldId');
            const addition = createCompleteFormReportFields(() => id, { Fields: [entry], SubListID: s.SubListID }, d.fields)
                .find(field => field.InternalName === entry.Key);
            requireValue(addition, 'ReportBackingMappingMissing', 'selection');
            diff.push({ path: '/formreport/Settings/Fields/' + s.Fields.length, after: entry }, { path: '/fields/' + d.fields.length, after: addition });
            s.Fields.push(entry);
            d.fields.push(addition);
            settingsChanged = true;
            continue;
        }
        exact(edit, ['kind', 'value'], edit.kind === 'MappingLabel' ? ['key'] : edit.kind === 'ViewTitle' ? ['viewId'] : [], 'edit');
        if (edit.kind === 'Name' || edit.kind === 'Description') {
            change(d.formreport, edit.kind, edit.value, '/formreport/' + edit.kind);
            change(d.listInfo, edit.kind === 'Name' ? 'Title' : 'Description', edit.value, '/listInfo/' + (edit.kind === 'Name' ? 'Title' : 'Description'));
        }
        else if (edit.kind === 'MappingLabel') {
            const i = s.Fields.findIndex(f => f.Key === edit.key), fieldIndex = d.fields.findIndex(f => f.InternalName === edit.key);
            requireValue(i >= 0 && i < originalMappingCount && fieldIndex >= 0, 'ReportEditMappingMissing', 'key');
            change(s.Fields[i], 'Label', edit.value, '/formreport/Settings/Fields/' + i + '/Label');
            change(d.fields[fieldIndex], 'DisplayName', edit.value, '/fields/' + fieldIndex + '/DisplayName');
            settingsChanged = true;
        }
        else {
            requireValue(edit.kind === 'ViewTitle', 'UnsupportedReportEdit', 'kind');
            const i = d.views.findIndex(v => v.LayoutID === edit.viewId);
            requireValue(i >= 0, 'ReportEditLayoutMissing', 'viewId');
            change(d.views[i], 'Title', edit.value, '/views/' + i + '/Title');
        }
    }
    if (settingsChanged)
        d.formreport.Settings = JSON.stringify(s);
    validateFormReport(d, input.target, input.source, input, b.definition);
    return deepFreeze({ kind: 'FormReportCandidate', operation: 'Update', target: structuredClone(input.target), source: structuredClone(input.source),
        ...(b.proof === 'OfflineFixture' && diff.some(d => d.path === '/formreport/Settings') && { edits: structuredClone(input.edits) }),
        definition: d, baseline: structuredClone(b), diff, resources: structuredClone(input.resources) });
}
export class FormReportFacade {
    prepareCreate(input) { return prepareFormReport(input); }
    prepareUpdate(input) { return prepareFormReportUpdate(input); }
}
export function validateOfflineFormReportCandidate(p) {
    assertJson(p);
    exact(p, ['kind', 'operation', 'target', 'source', 'definition', 'resources', 'diff'], ['baseline', 'views', 'edits'], 'prepared');
    object(p.source, 'source');
    object(p.target, 'target');
    object(p.definition, 'definition');
    requireValue(p.kind === 'FormReportCandidate' && ['Create', 'Update'].includes(p.operation) && p.source.proof === 'OfflineFixture'
        && p.target.applicationId === p.target.listSetId, 'ReportCandidateInvalid', 'prepared');
    validateFormReportResources(p.resources);
    if (p.operation === 'Create') {
        requireValue(p.baseline === undefined, 'ReportCandidateInvalid', 'baseline');
        // Reconstruct from the fixed mappings/identities; rejects hidden field, layout and diff mutations.
        object(p.definition.formreport, 'formreport');
        const s = object(JSON.parse(p.definition.formreport.Settings), 'Settings');
        requireValue(Array.isArray(s.Fields) && Array.isArray(p.definition.fields) && Array.isArray(p.definition.views) && p.definition.views.length > 0, 'ReportCandidateInvalid', 'definition');
        const selections = s.Fields.map(raw => {
            const f = object(raw, 'Settings/Fields');
            return f.IsSystem ? { kind: 'System', key: f.Key, label: f.Label }
                : { kind: 'Variable', variableId: f.ID, label: f.Label, ...(f.PropName ? { childId: f.PropName } : {}) };
        });
        const expected = prepareFormReport({ target: p.target, source: p.source, name: p.definition.formreport.Name, description: p.definition.formreport.Description,
            ...(p.views && { views: p.views }), ...(s.Filters !== undefined && { filters: s.Filters }),
            selections, subListId: s.SubListID, fieldIds: p.definition.fields.map(f => f.FieldID), viewId: p.definition.views[0].LayoutID, resources: p.resources });
        requireValue(equal(p, expected), 'ReportCandidateDiffMismatch', 'definition/diff');
    }
    else {
        requireValue(p.baseline?.proof === 'OfflineFixture', 'ReportCandidateInvalid', 'baseline');
        object(p.baseline.definition, 'baseline/definition');
        object(p.baseline.definition.formreport, 'baseline/formreport');
        const edits = [];
        requireValue(Array.isArray(p.diff), 'ReportCandidateInvalid', 'diff');
        for (const diff of p.diff) {
            object(diff, 'diff');
            if (diff.path === '/formreport/Name' || diff.path === '/formreport/Description')
                edits.push({ kind: diff.path.endsWith('Name') ? 'Name' : 'Description', value: diff.after });
            const mapping = /^\/formreport\/Settings\/Fields\/(\d+)\/Label$/.exec(diff.path), view = /^\/views\/(\d+)\/Title$/.exec(diff.path);
            if (mapping) {
                const s = object(JSON.parse(p.baseline.definition.formreport.Settings), 'baseline/Settings');
                requireValue(Array.isArray(s.Fields) && s.Fields[Number(mapping[1])], 'ReportCandidateInvalid', 'diff/mapping');
                const f = object(s.Fields[Number(mapping[1])], 'baseline/mapping');
                edits.push({ kind: 'MappingLabel', key: f.Key, value: diff.after });
            }
            if (view) {
                requireValue(Array.isArray(p.baseline.definition.views) && p.baseline.definition.views[Number(view[1])], 'ReportCandidateInvalid', 'diff/view');
                edits.push({ kind: 'ViewTitle', viewId: p.baseline.definition.views[Number(view[1])].LayoutID, value: diff.after });
            }
        }
        const expected = prepareFormReportUpdate({ target: p.target, source: p.source, baseline: p.baseline, edits: p.edits ?? edits, resources: p.resources });
        requireValue(equal(p, expected), 'ReportCandidateDiffMismatch', 'definition/diff');
    }
}
