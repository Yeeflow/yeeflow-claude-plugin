import { assertJson, canonicalJson, exact, int64, object, requireValue } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { nativeLayoutResources } from '../../../contracts/layout.js';
import { candidate } from '../../candidate.js';
import { contentDigest } from '../../content-digest.js';
import { configureLayout } from './layout-configure.js';
import { configureRowColors } from './row-color.js';
/** Original configuration stages operate on the complete trusted layout collection. */
export function prepareViewLayoutUpdate(input, resources) {
    assertJson(input);
    exact(input, ['target', 'baseline', 'baselineEvidence', 'context', 'change'], [], 'layoutUpdate');
    const { target, baseline, context, change } = input;
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    int64(target.applicationId);
    int64(target.listId);
    int64(target.objectId);
    requireValue(baseline.LayoutID === target.objectId && (baseline.ListID === undefined || baseline.ListID === target.listId), 'ViewOwnerMismatch', 'baseline');
    exact(input.baselineEvidence, ['source', 'complete', 'contentHash'], [], 'baselineEvidence');
    requireValue(['HostRead', 'McpRead'].includes(input.baselineEvidence.source) && input.baselineEvidence.complete === true
        && input.baselineEvidence.contentHash === contentDigest(canonicalJson(baseline)), 'BaselineHashMismatch', 'baselineEvidence');
    exact(context, ['fields', 'layouts', 'viewIndex'], ['appCategory'], 'context');
    requireValue(Array.isArray(context.fields) && Array.isArray(context.layouts) && Array.isArray(context.viewIndex)
        && context.layouts.filter(layout => layout.LayoutID === target.objectId).length === 1
        && canonicalJson(context.layouts.find(layout => layout.LayoutID === target.objectId)) === canonicalJson(baseline), 'IncompleteLayoutContext', 'context');
    const schemaPath = nativeLayoutResources(baseline.Type).schema;
    const schema = object(JSON.parse(requireFixedResource(resources, schemaPath, 'Schema').content), 'layoutMetadata');
    requireValue(schema.type === baseline.Type, 'LayoutMetadataMismatch', schemaPath);
    let definition;
    if (change.kind === 'Settings') {
        exact(change, ['kind', 'settings'], ['title', 'isDefault'], 'change');
        if (Object.hasOwn(change, 'title'))
            requireValue(typeof change.title === 'string', 'InvalidLayoutTitle', 'title');
        if (Object.hasOwn(change, 'isDefault'))
            requireValue(typeof change.isDefault === 'boolean', 'InvalidDefaultView', 'isDefault');
        const result = configureLayout({ operation: 'update', settings: change.settings,
            ...(change.title === undefined ? {} : { title: change.title }), ...(change.isDefault === undefined ? {} : { isDefault: change.isDefault }) }, { ...context, listType: target.listType, existing: baseline, resources });
        requireValue(result.formulas.length === 0, 'LayoutFormulaPending', 'change.settings');
        definition = result.definition;
    }
    else {
        requireValue(change.kind === 'RowColors', 'InvalidLayoutChange', 'kind');
        exact(change, ['kind', 'rowColors', 'generatedIds'], [], 'change');
        definition = configureRowColors(baseline, change.rowColors, context.fields, target.listType, context.layouts, change.generatedIds);
    }
    // Native optional null carriers remain unchanged while source DTO serialization omits them.
    for (const key of ['Read', 'Ext2', 'Ext3'])
        if (Object.hasOwn(baseline, key) && !Object.hasOwn(definition, key))
            definition[key] = structuredClone(baseline[key]);
    const paths = Object.keys(definition).filter(key => baseline[key] === undefined || canonicalJson(definition[key]) !== canonicalJson(baseline[key])).map(key => '/' + key);
    const names = new Set();
    if (change.kind === 'RowColors')
        for (const row of change.rowColors)
            for (const condition of row.conditions)
                names.add(condition.fieldName.trim());
    const add = (value) => {
        if (typeof value === 'string')
            names.add(value);
        else if (value && !Array.isArray(value) && typeof value === 'object' && typeof value.FieldName === 'string')
            names.add(value.FieldName);
    };
    const view = object(definition.LayoutView, 'LayoutView'), ext = object(definition.Ext1 ?? {}, 'Ext1');
    for (const key of ['layout', 'query', 'OtherField'])
        if (Array.isArray(view[key]))
            for (const value of view[key])
                add(value);
    for (const key of ['sort', 'Sort'])
        if (Array.isArray(view[key]))
            for (const value of view[key])
                add(object(value, key).SortName);
    for (const key of ['ColorClass', 'TitleField', 'ImageField', 'SummaryField', 'TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField'])
        add(view[key]);
    if ([100, 102].includes(definition.Type))
        for (const value of Object.values(object(view.Columns, 'Columns')))
            add(value);
    for (const key of ['TitleField', 'CoverField', 'CategoryField'])
        add(ext[key]);
    return candidate({ objectKind: 'View', operation: 'Update', target, baseline, definition, changedPaths: paths,
        references: context.fields.filter(field => names.has(field.FieldName) && /^[1-9][0-9]*$/.test(field.FieldID))
            .map(field => ({ id: int64(field.FieldID), kind: 'Field', ownerId: target.listId })), resources });
}
