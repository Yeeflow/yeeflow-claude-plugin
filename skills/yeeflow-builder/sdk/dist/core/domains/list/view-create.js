import { candidate } from '../../candidate.js';
import { assertJson, canonicalJson, exact, int64, object, requireValue, sha256, text } from '../../../contracts/values.js';
import { filterKey, mutateFilter, resolveFilterMetadata } from './filter.js';
import { validateViewDefinitionFilter } from './view.js';
import { buildViewColumn } from './view-column.js';
import { configureLayout } from './layout-configure.js';
import { supportedLayoutTypes } from './layout-contract.js';
import { resolveDataFilterTarget } from './filter-target.js';
const systemFieldNames = { '-1': 'ListDataID', '-2': 'CreatedBy', '-3': 'ModifiedBy', '-4': 'Created', '-5': 'Modified' };
export function viewCreateFilterPath(input) {
    return [0, 999, 104].includes(input.layout?.type ?? 0) ? '/LayoutView/filter' : '/LayoutView/Filter';
}
export function checkViewCreateInput(input) {
    assertJson(input);
    exact(input, ['operation', 'target', 'owner', 'metadataEvidence', 'readActionHash', 'fields', 'title', 'url', 'isItemPerm', 'read', 'columns', 'sort', 'query', 'filter', 'fixedKeys'], ['isDefault', 'layout'], 'create');
    requireValue(input.operation === 'Create', 'ViewModeUnsupported', 'operation');
    exact(input.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    int64(input.target.applicationId);
    int64(input.target.listId);
    int64(input.target.objectId);
    exact(input.owner, ['applicationId', 'listId', 'listSetId', 'listType', 'scope'], [], 'owner');
    requireValue((input.target.listType === 1 || input.target.listType === 16 && input.layout !== undefined) && input.owner.listType === input.target.listType && input.owner.scope === 'Application'
        && input.owner.applicationId === input.target.applicationId && input.owner.listId === input.target.listId, 'ViewOwnerMismatch', 'owner');
    text(input.owner.listSetId, 'listSetId');
    exact(input.metadataEvidence, ['source', 'contentHash', 'complete'], [], 'metadataEvidence');
    requireValue(['HostRead', 'McpRead'].includes(input.metadataEvidence.source) && input.metadataEvidence.complete === true, 'UntrustedMetadata', 'metadataEvidence');
    sha256(input.metadataEvidence.contentHash);
    sha256(input.readActionHash);
    exact(input.fields, ['listId', 'values'], [], 'fields');
    requireValue(input.fields.listId === input.target.listId && Array.isArray(input.fields.values), 'FieldSourceMismatch', 'fields');
    const names = new Set(), ids = new Set();
    for (const field of input.fields.values) {
        exact(field, ['fieldId', 'displayName', 'fieldName', 'type', 'rules'], [], 'field');
        const name = text(field.fieldName, 'fieldName'), rawId = text(field.fieldId, 'fieldId');
        const id = rawId.startsWith('-') ? rawId : int64(rawId);
        if (id.startsWith('-'))
            requireValue(systemFieldNames[id] === name, 'UnsupportedSystemFieldBinding', 'fields');
        text(field.displayName, 'displayName');
        text(field.type, 'type');
        requireValue(!ids.has(id) && !names.has(name), 'DuplicateField', 'fields');
        names.add(name);
        ids.add(id);
    }
    if (Object.hasOwn(input, 'isDefault'))
        requireValue(typeof input.isDefault === 'boolean', 'InvalidDefaultView', 'isDefault');
    text(input.title, 'title');
    text(input.url, 'url');
    requireValue(typeof input.isItemPerm === 'boolean' && Array.isArray(input.read) && (input.isItemPerm || input.read.length === 0), 'InvalidViewRead', 'read');
    const principals = new Set();
    for (const p of input.read) {
        exact(p, ['ID', 'Type'], [], 'read');
        int64(p.ID);
        requireValue([1, 2, 3].includes(p.Type) && !principals.has(p.Type + ':' + p.ID), 'InvalidViewPrincipal', 'read');
        principals.add(p.Type + ':' + p.ID);
    }
    requireValue(Array.isArray(input.columns) && (input.layout !== undefined || input.columns.length > 0) && Array.isArray(input.sort) && input.sort.length <= 2
        && Array.isArray(input.query), 'InvalidViewShape', 'layout/sort/query');
    const selected = new Set(), mobile = new Set();
    for (const c of input.columns) {
        exact(c, ['fieldName', 'show', 'mobile'], [], 'columns');
        requireValue(names.has(c.fieldName) && !selected.has(c.fieldName), 'UnknownOrDuplicateField', 'columns');
        selected.add(c.fieldName);
        requireValue(typeof c.show === 'boolean' && Number.isInteger(c.mobile) && c.mobile >= 0 && c.mobile <= 5
            && (c.mobile === 0 || !mobile.has(c.mobile)), 'InvalidColumnSetting', 'columns');
        if (c.mobile)
            mobile.add(c.mobile);
    }
    const sorts = new Set();
    for (const s of input.sort) {
        exact(s, ['fieldName', 'descending'], [], 'sort');
        requireValue(names.has(s.fieldName) && !sorts.has(s.fieldName) && typeof s.descending === 'boolean', 'InvalidSort', 'sort');
        sorts.add(s.fieldName);
    }
    requireValue(input.query.every(name => names.has(name)) && new Set(input.query).size === input.query.length, 'InvalidQuery', 'query');
    requireValue(Array.isArray(input.fixedKeys), 'InvalidFixedKeys', 'fixedKeys');
    const keys = input.fixedKeys.map(filterKey);
    requireValue(new Set(keys).size === keys.length, 'DuplicateFilterKey', 'fixedKeys');
    requireValue(input.filter.operation === 'create', 'InvalidFilterMode', 'filter.operation');
    if (input.layout) {
        exact(input.layout, ['type', 'settings', 'context'], [], 'layout');
        exact(input.layout.context, ['fields', 'layouts', 'viewIndex'], ['appCategory'], 'layout.context');
        requireValue(supportedLayoutTypes(input.target.listType).includes(input.layout.type), 'UnsupportedViewType', 'layout.type');
        object(input.layout.settings, 'layout.settings');
        requireValue(input.columns.length === 0 && input.sort.length === 0 && input.query.length === 0, 'AmbiguousLayoutSettings', 'columns/sort/query');
        requireValue(Array.isArray(input.layout.context.fields) && Array.isArray(input.layout.context.layouts)
            && Array.isArray(input.layout.context.viewIndex), 'IncompleteLayoutContext', 'layout.context');
        const native = input.layout.context.fields;
        for (const field of input.fields.values) {
            const matches = native.filter(f => f.FieldID === field.fieldId);
            requireValue(matches.length === 1 && matches[0].FieldName === field.fieldName && matches[0].Type === field.type
                && matches[0].DisplayName === field.displayName && canonicalJson(matches[0].Rules) === canonicalJson(field.rules), 'LayoutFieldSourceMismatch', 'layout.context.fields');
        }
    }
}
/** Domain-owned construction: all bindings come from fixed metadata and explicit settings, never from a sample View. */
export function buildViewCreate(input, resources = []) {
    if (input.layout) {
        const settings = structuredClone(input.layout.settings);
        const ext = settings.Ext1 === undefined ? {} : object(settings.Ext1, 'settings.Ext1');
        requireValue(ext.Url === undefined || ext.Url === input.url, 'AmbiguousLayoutSettings', 'url');
        settings.Ext1 = { ...ext, Url: input.url };
        const configured = configureLayout({ operation: 'create', type: input.layout.type, settings,
            title: input.title, isItemPerm: input.isItemPerm, read: input.read,
            ...(input.isDefault === undefined ? {} : { isDefault: input.isDefault }) }, { ...input.layout.context, listType: input.target.listType, generatedId: input.target.objectId, resources });
        requireValue(configured.formulas.length === 0, 'LayoutFormulaPending', 'layout.settings');
        const target = resolveDataFilterTarget(configured.definition, viewCreateFilterPath(input));
        const changed = mutateFilter(undefined, input.filter, 'create', input.fields.values, input.fixedKeys);
        resolveFilterMetadata(changed.nodes, undefined, input.fields.values);
        target.parent[target.property] = changed.nodes;
        return { definition: target.root, allocatedKeys: changed.allocatedKeys };
    }
    const fields = new Map(input.fields.values.map(f => [f.fieldName, f]));
    const changed = mutateFilter(undefined, input.filter, 'create', input.fields.values, input.fixedKeys);
    resolveFilterMetadata(changed.nodes, undefined, input.fields.values);
    const definition = { LayoutID: input.target.objectId, Type: 0, Title: input.title,
        LayoutView: { layout: input.columns.map((c, i) => {
                const f = fields.get(c.fieldName);
                return buildViewColumn(f, c.show, i + 1, c.mobile);
            }), sort: input.sort.map(s => ({ SortName: s.fieldName, SortByDesc: s.descending })),
            query: input.query.map(name => { const f = fields.get(name); return { FieldName: f.fieldName, ID: f.fieldId, Name: f.displayName, Type: f.type }; }), filter: changed.nodes },
        Ext1: { Url: input.url }, IsDefault: input.isDefault ?? false, IsItemPerm: input.isItemPerm, Read: structuredClone(input.read) };
    return { definition, allocatedKeys: changed.allocatedKeys };
}
export function finishViewCreate(input, built, resources, validator, dateEnvironment) {
    validateViewDefinitionFilter(input.target, input.fields.values, built.definition, validator, viewCreateFilterPath(input), dateEnvironment);
    // Reconstruct the complete Create definition from its fixed metadata and resources.
    const expected = buildViewCreate(input, resources);
    requireValue(canonicalJson(built.definition) === canonicalJson(expected.definition) && canonicalJson(built.allocatedKeys) === canonicalJson(expected.allocatedKeys), 'CreateDefinitionMismatch', 'definition');
    const paths = Object.keys(built.definition).map(key => '/' + key);
    const referencedNames = new Set([...input.columns.map(c => c.fieldName), ...input.query, ...input.sort.map(s => s.fieldName)]);
    if (input.layout) {
        const view = object(built.definition.LayoutView, 'LayoutView');
        const ext = object(built.definition.Ext1, 'Ext1');
        const add = (value) => {
            if (typeof value === 'string')
                referencedNames.add(value);
            else if (value && !Array.isArray(value) && typeof value === 'object' && typeof value.FieldName === 'string')
                referencedNames.add(value.FieldName);
        };
        for (const key of ['layout', 'query'])
            if (Array.isArray(view[key]))
                view[key].forEach(add);
        for (const key of ['sort', 'Sort'])
            if (Array.isArray(view[key]))
                for (const sort of view[key])
                    add(object(sort, key).SortName);
        for (const key of ['ColorClass', 'TitleField', 'ImageField', 'SummaryField', 'TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField'])
            add(view[key]);
        if ([100, 102].includes(built.definition.Type))
            Object.values(object(view.Columns, 'Columns')).forEach(v => add(v));
        if (Array.isArray(view.OtherField))
            view.OtherField.forEach(add);
        for (const key of ['TitleField', 'CoverField', 'CategoryField'])
            add(ext[key]);
        if (Array.isArray(view.rowColor))
            for (const color of view.rowColor) {
                const rules = object(color, 'rowColor').r;
                if (Array.isArray(rules))
                    for (const rule of rules)
                        add(object(rule, 'rowColor.r').FieldName);
            }
    }
    const nodes = resolveDataFilterTarget(built.definition, viewCreateFilterPath(input)).current;
    for (const node of nodes) {
        const leaves = Array.isArray(node.conditions) && node.conditions.length ? node.conditions : [node];
        for (const leaf of leaves)
            referencedNames.add(text(object(leaf, 'filter').left, 'filter.left'));
    }
    const result = candidate({ objectKind: 'View', operation: 'Create', target: input.target, definition: built.definition, changedPaths: paths,
        references: input.fields.values.filter(f => referencedNames.has(f.fieldName) && !f.fieldId.startsWith('-'))
            .map(f => ({ id: int64(f.fieldId), kind: 'Field', ownerId: input.target.listId })), resources });
    return { candidate: result, diffPaths: paths, allocatedKeys: built.allocatedKeys, projectionIgnored: [], payloadRemoved: [] };
}
