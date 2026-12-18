import { isFieldWriteAcknowledgement } from '../../../contracts/form.js';
import { candidate } from '../../candidate.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { DOCUMENT_SAMPLE_PATH } from '../../../contracts/document-library.js';
import { assertJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, text } from '../../../contracts/values.js';
import { buildViewColumn } from './view-column.js';
import { filterKey, mutateFilter, resolveFilterMetadata, validateFilterDomain } from './filter.js';
import { FilterSourceError } from './filter-source-error.js';
import { normalizeNativeViewFilterCurrent } from './native-filter-date.js';
import { resolveDataFilterTarget } from './filter-target.js';
import { supportedLayoutTypes, validateLayoutDefinition } from './layout-contract.js';
export { allowedFilterOperators, effectiveFilterType, filterOperator, filterKey } from './filter.js';
export { compileViewFilterSchema, diffViewPaths } from './view-structure.js';
import { diffViewPaths } from './view-structure.js';
/** Append explicitly selected own columns to a complete observed default View, preserving all prior columns/settings. */
export function prepareListViewColumns(target, baseline, fields, input, resources) {
    assertJson(input);
    exact(input, ['columns'], [], 'columns');
    if (target.listType === 16)
        requireFixedResource(resources, DOCUMENT_SAMPLE_PATH, 'Sample');
    requireValue((target.listType === 1 || target.listType === 16) && baseline.LayoutID === target.objectId && baseline.Type === 0 && baseline.IsDefault === true
        && fields.listId === target.listId && fields.definitionProof === 'HardValidatedFixedRequest' && Array.isArray(fields.fields), 'ListViewOutsideScope', 'baseline/fields');
    requireValue(Array.isArray(input.columns) && input.columns.length > 0, 'NoViewColumnsRequested', 'columns');
    const definition = structuredClone(baseline), layout = object(definition.LayoutView, 'LayoutView');
    requireValue(Array.isArray(layout.layout), 'IncompleteViewColumns', 'LayoutView/layout');
    const existing = layout.layout.map(v => object(v, 'column')), names = new Set(existing.map(v => text(v.FieldName, 'FieldName')));
    const orders = existing.map(v => { requireValue(Number.isSafeInteger(v.Order) && Number(v.Order) >= 0, 'UnknownColumnOrder', 'Order'); return Number(v.Order); });
    const ids = new Set(existing.map(v => String(v.FieldID))), selected = new Set();
    const mobile = new Set(existing.map(v => v.Mobile).filter(v => typeof v === 'number' && v > 0));
    let order = Math.max(0, ...orders);
    const columns = input.columns.map(choice => {
        exact(choice, ['fieldId', 'show', 'mobile'], [], 'column');
        int64(choice.fieldId);
        const matches = fields.fields.filter(f => f.field.FieldID === choice.fieldId);
        requireValue(matches.length === 1 && !selected.has(choice.fieldId), 'MissingOrAmbiguousConfirmedField', 'column');
        selected.add(choice.fieldId);
        const confirmed = matches[0], f = confirmed.field;
        requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === 'HardValidatedFixedRequest'
            && confirmed.runId.length > 0 && confirmed.actionRef.length > 0 && f.ListID === target.listId, 'UnconfirmedViewField', 'field');
        requireValue(!ids.has(f.FieldID) && !names.has(f.FieldName), 'ViewColumnAlreadyExists', 'column');
        requireValue(typeof choice.show === 'boolean' && Number.isInteger(choice.mobile) && choice.mobile >= 0 && choice.mobile <= 5
            && (choice.mobile === 0 || !mobile.has(choice.mobile)), 'InvalidColumnSetting', 'column');
        if (choice.mobile)
            mobile.add(choice.mobile);
        requireValue(Number.isSafeInteger(++order), 'UnknownColumnOrder', 'Order');
        return buildViewColumn({ fieldId: f.FieldID, displayName: f.DisplayName, fieldName: f.FieldName, type: f.Type, rules: f.Rules }, choice.show, order, choice.mobile);
    });
    layout.layout = [...layout.layout, ...columns];
    return deepFreeze(candidate({ objectKind: 'View', operation: 'Update', target, baseline, definition, changedPaths: ['/LayoutView/layout'],
        references: input.columns.map(c => ({ id: c.fieldId, kind: 'Field', ownerId: target.listId })), resources }));
}
export function checkViewPrepareInput(input) {
    assertJson(input);
    exact(input, ['target', 'baseline', 'baselineEvidence', 'fields', 'plan', 'mode', 'approvedPaths', 'fixedKeys'], [], 'input');
    exact(input.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    int64(input.target.applicationId);
    int64(input.target.listId);
    int64(input.target.objectId);
    requireValue(supportedLayoutTypes(input.target.listType).includes(input.baseline.Type), 'UnsupportedViewType', 'Type');
    requireValue(Array.isArray(input.approvedPaths) && input.approvedPaths.length === 1
        && input.approvedPaths[0].startsWith('/LayoutView/'), 'ChangeOutsideScope', 'approvedPaths');
    const filterTarget = resolveDataFilterTarget(input.baseline, input.approvedPaths[0]);
    requireValue(['auto', 'create', 'modify', 'replace', 'append', 'delete'].includes(input.mode), 'InvalidFilterMode', 'mode');
    requireValue(Array.isArray(input.fixedKeys), 'InvalidFixedKeys', 'fixedKeys');
    const fixedIds = input.fixedKeys.map(filterKey);
    requireValue(new Set(fixedIds).size === fixedIds.length, 'DuplicateFilterKey', 'fixedKeys');
    exact(input.baselineEvidence, ['source', 'contentHash', 'complete'], [], 'baselineEvidence');
    requireValue(['HostRead', 'McpRead'].includes(input.baselineEvidence.source) && input.baselineEvidence.complete === true, 'UntrustedBaseline', 'baselineEvidence');
    exact(input.fields, ['listId', 'values'], [], 'fields');
    requireValue(input.fields.listId === (filterTarget.listId ?? input.target.listId) && Array.isArray(input.fields.values), 'FieldSourceMismatch', 'fields');
    const names = new Set();
    for (const field of input.fields.values) {
        exact(field, ['fieldName', 'type', 'rules'], ['metadata'], 'field');
        text(field.fieldName, 'fieldName');
        text(field.type, 'type');
        requireValue(!names.has(field.fieldName), 'AmbiguousField', 'fields');
        names.add(field.fieldName);
        if (field.metadata) {
            exact(field.metadata, ['listId', 'source', 'categoryId', 'items'], [], 'metadata');
            requireValue(field.metadata.listId === input.fields.listId && Array.isArray(field.metadata.items), 'MetadataSourceMismatch', 'metadata');
            text(field.metadata.source, 'source');
            text(field.metadata.categoryId, 'categoryId');
            const ids = new Set();
            for (const item of field.metadata.items) {
                exact(item, ['id', 'name'], ['code'], 'metadata.item');
                text(item.id, 'id');
                text(item.name, 'name');
                requireValue(!ids.has(item.id) && (item.code === undefined || item.code === null || typeof item.code === 'string'), 'InvalidMetadataOptions', 'metadata.items');
                ids.add(item.id);
            }
        }
    }
}
export function buildViewFilter(input, rightReplacements, baselineLayoutView) {
    const target = resolveDataFilterTarget(input.baseline, input.approvedPaths[0]);
    let normalized, current = target.current;
    const changed = mutateFilter(current, input.plan, input.mode, input.fields.values, input.fixedKeys, rightReplacements, undefined, baselineLayoutView === undefined ? undefined : () => {
        normalized = normalizeNativeViewFilterCurrent(baselineLayoutView, input.approvedPaths[0].slice('/LayoutView'.length), input.fixedKeys);
        current = JSON.parse(normalized.json);
        return { nodes: current, allocatedKeys: normalized.allocatedKeys };
    });
    resolveFilterMetadata(changed.nodes, current, input.fields.values);
    Object.defineProperty(target.parent, target.property, { value: changed.nodes, writable: true, enumerable: true, configurable: true });
    return { definition: target.root, allocatedKeys: changed.allocatedKeys,
        ...(normalized === undefined ? {} : { normalizedCurrentJson: normalized.json }) };
}
export function validateViewFilter(input, definition, validator, dateEnvironment) {
    return validateViewDefinitionFilter(input.target, input.fields.values, definition, validator, input.approvedPaths[0], dateEnvironment);
}
/** Shared hard checks without an invented existing View or baseline evidence. */
export function validateViewDefinitionFilter(target, fields, definition, validator, path = '/LayoutView/filter', dateEnvironment) {
    requireValue(int64(definition.LayoutID) === target.objectId, 'IdentityMismatch', 'LayoutID');
    object(definition.LayoutView, 'LayoutView');
    const ext = object(definition.Ext1, 'Ext1');
    requireValue(typeof ext.Url === 'string' && ext.Url.trim(), 'MissingViewUrl', 'Ext1/Url');
    requireValue(typeof definition.Title === 'string' && typeof definition.IsDefault === 'boolean' && typeof definition.IsItemPerm === 'boolean', 'InvalidViewShape', 'View');
    requireValue(!definition.IsDefault || !definition.IsItemPerm, 'DefaultViewPermission', 'IsItemPerm');
    const read = definition.Read ?? [];
    requireValue(Array.isArray(read) && (definition.IsItemPerm || read.length === 0), 'InvalidViewRead', 'Read');
    for (const item of read) {
        const principal = object(item, 'Read');
        requireValue(typeof principal.ID === 'string' && principal.ID.trim()
            && Number.isInteger(principal.Type) && Number(principal.Type) >= 1 && Number(principal.Type) <= 3, 'InvalidViewPrincipal', 'Read');
    }
    validateLayoutDefinition(definition, target.listType);
    const filter = resolveDataFilterTarget(definition, path).current;
    const schemaProjection = structuredClone(filter);
    const projectionIgnored = [];
    if (Array.isArray(schemaProjection))
        schemaProjection.forEach((node, i) => {
            const project = (value, path, isGroup) => {
                object(value, path);
                for (const key of isGroup ? ['left', 'op', 'showCus'] : ['showCus'])
                    if (value[key] === null) {
                        delete value[key];
                        projectionIgnored.push(path + '/' + key);
                    }
            };
            object(node, 'filter');
            const isGroup = Array.isArray(node.conditions) && node.conditions.length > 0;
            project(node, path + '/' + i, isGroup);
            if (isGroup)
                node.conditions.forEach((child, j) => project(child, `${path}/${i}/conditions/${j}`, false));
        });
    try {
        validator.validate(schemaProjection);
    }
    catch (error) {
        if (error instanceof ProtocolError)
            throw new FilterSourceError(error.code, error.path, 'Data Filter output failed structural Schema validation.');
        throw error;
    }
    validateFilterDomain(filter, fields, dateEnvironment, true);
    return projectionIgnored;
}
export function finishViewFilter(input, built, resources, projectionIgnored = []) {
    const diffPaths = diffViewPaths(input.baseline, built.definition);
    const path = input.approvedPaths[0];
    requireValue(diffPaths.every(p => p === path || p.startsWith(path + '/') || path.startsWith(p + '/')), 'ChangeOutsideScope', 'diff');
    const result = candidate({ objectKind: 'View', operation: 'Update', target: input.target, definition: built.definition, baseline: input.baseline,
        changedPaths: [path], references: [], resources });
    return { candidate: { ...result, baselineEvidence: structuredClone(input.baselineEvidence) }, diffPaths, allocatedKeys: built.allocatedKeys,
        projectionIgnored: [...projectionIgnored, ...Object.keys(object(input.baseline.LayoutView, 'LayoutView')).map(k => '/LayoutView/' + k.replace(/~/g, '~0').replace(/\//g, '~1')).filter(p => p !== path && !path.startsWith(p + '/'))],
        payloadRemoved: diffPaths.filter(path => {
            const at = (root) => path.slice(1).split('/').reduce((v, key) => v !== null && typeof v === 'object' ? v[key.replace(/~1/g, '/').replace(/~0/g, '~')] : undefined, root);
            return at(input.baseline) !== undefined && at(built.definition) === undefined;
        }) };
}
