import { canonicalJson, deepFreeze, int64, object, requireValue, text } from '../contracts/values.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { controlTreeEntries, defaultViewColumns } from '../core/index.js';
import { decodeFormUpdateLayout, decodeUatMetadataReadV2, decodeUatView, parseMcpBody } from '../adapters/index.js';
import { formValidationFields } from './form-validation-metadata.js';
export { allocateStandardListDefaultFormControls } from '../core/index.js';
export const STANDARD_LIST_DEFAULT_VIEW_URL = 'default';
export function validateStandardListFieldOrder(order, names) {
    if (order === undefined)
        return;
    requireValue(Array.isArray(order) && order.length === names.length
        && new Set(order).size === names.length && order.every(name => typeof name === 'string' && names.includes(name)), 'InvalidStandardListFieldOrder', 'fieldOrder');
}
const rule = (rules, key) => rules !== null && typeof rules === 'object' && !Array.isArray(rules) && rules[key] === true;
const editableType = (type) => type !== 'autonumber' && type !== 'calculated-column';
const requiredFormField = (field) => field.editable && (field.required || field.name === 'Title');
/** Logical names are InternalName, independent of FieldID and the allocated storage FieldName. */
export function planStandardListDefaults(plan) {
    requireValue(plan.titleFieldId !== undefined || plan.systemFieldMode === 'ServerDefault', 'BasicListTitleFieldRequired', 'Title');
    const fields = [
        { name: 'Title', type: 'input', required: plan.titleFieldOptions?.titleFieldRequired === true, editable: true,
            ...(plan.titleFieldId === undefined ? {} : { id: plan.titleFieldId }) },
        ...plan.fields.map(field => ({
            name: trimBuilderWhitespace(text(field.internalName, 'internalName')), type: field.type, id: field.fieldId,
            required: rule(field.rules, 'required'), editable: editableType(field.type) && !rule(field.rules, 'readonly'),
        })),
    ];
    const names = fields.map(field => ordinalIgnoreCaseKey(text(field.name, 'internalName')));
    requireValue(new Set(names).size === names.length, 'DuplicateStandardListField', 'fields');
    validateStandardListFieldOrder(plan.fieldOrder, fields.map(field => field.name));
    if (plan.fieldOrder) {
        const positions = new Map(plan.fieldOrder.map((name, index) => [name, index]));
        fields.sort((a, b) => positions.get(a.name) - positions.get(b.name));
    }
    const form = fields.filter(field => field.editable).map(field => field.name);
    const view = fields.filter(field => field.type !== 'richtext' && field.type !== 'list').map(field => field.name);
    assertStandardListDefaultCoverage(fields, {
        form: form.map(name => ({ name, editable: true })),
        view: view.map(name => ({ name, visible: true })),
    });
    return deepFreeze({ applicationId: plan.applicationId, listId: plan.listId, fields, form, view,
        ...(plan.fieldOrder ? { enforceFormOrder: true } : {}) });
}
/** Shared coverage rules for the logical preflight, fixed write carriers and saved definitions. */
export function assertStandardListDefaultCoverage(fields, coverage) {
    if (coverage.form) {
        for (const field of fields.filter(requiredFormField)) {
            const matches = coverage.form.filter(control => control.name === field.name);
            requireValue(matches.length === 1 && matches[0].editable, 'StandardListDefaultFormFieldMissingOrNotEditable', field.name);
        }
    }
    if (coverage.view) {
        const title = coverage.view.filter(column => column.name === 'Title');
        requireValue(title.length === 1 && title[0].visible, 'StandardListDefaultViewTitleNotVisible', 'Title');
    }
}
export function resolveStandardListDefaultFields(plan, metadata) {
    requireValue(metadata.owner.applicationId === plan.applicationId && metadata.owner.listId === plan.listId
        && metadata.owner.listType === 1, 'StandardListDefaultOwnerMismatch', 'metadata');
    const definitions = formValidationFields(metadata);
    const resolved = plan.fields.map(field => {
        const matches = definitions.filter(definition => definition.InternalName === field.name);
        const definition = matches[0];
        requireValue(matches.length === 1 && definition && definition.ListID === plan.listId
            && definition.Type === field.type && (field.id === undefined || definition.FieldID === field.id)
            && definition.IsSystem === (field.name === 'Title') && (field.name !== 'Title' || definition.FieldName === 'Title'), 'StandardListDefaultFieldMismatch', field.name);
        int64(definition.FieldID, field.name);
        const required = rule(definition.Rules, 'required');
        const editable = editableType(definition.Type) && !rule(definition.Rules, 'readonly');
        requireValue((!field.required || required) && (!field.editable || editable), 'StandardListDefaultFieldRulesMismatch', field.name);
        return { ...field, required: field.required || required, definition };
    });
    const byName = new Map(resolved.map(field => [field.name, field.definition]));
    for (const definition of definitions) {
        if (!definition.IsSystem && editableType(definition.Type) && rule(definition.Rules, 'required') && !rule(definition.Rules, 'readonly')) {
            requireValue(byName.has(definition.InternalName), 'UnplannedRequiredStandardListField', definition.InternalName);
        }
    }
    return deepFreeze({
        scope: { applicationId: plan.applicationId, listId: plan.listId },
        fields: resolved,
        form: plan.form.map(name => byName.get(name)),
        view: plan.view.map(name => byName.get(name)),
        ...(plan.enforceFormOrder ? { enforceFormOrder: true } : {}),
    });
}
/** Values for ViewCreateInput.layout.settings.layout. */
export function buildStandardListDefaultViewColumns(fields) {
    return defaultViewColumns(fields.view);
}
export function assertStandardListDefaultForm(fields, definition) {
    const controls = controlTreeEntries(definition.LayoutView).flatMap(({ control }) => {
        const field = fields.fields.find(value => value.definition.FieldName === control.binding || value.definition.FieldID === control.fieldID);
        if (!field)
            return [];
        requireValue(control.binding === field.definition.FieldName && control.fieldID === field.definition.FieldID && control.type === field.type, 'StandardListDefaultFormBindingMismatch', field.name);
        const attrs = control.attrs;
        return [{ name: field.name, editable: control.readonly !== true && control.disabled !== true && control.hidden !== true
                    && !rule(attrs, 'readonly') && !rule(attrs, 'disabled') && !rule(attrs, 'hidden') && (!field.required || rule(attrs, 'required')) }];
    });
    assertStandardListDefaultCoverage(fields.fields, { form: controls });
    if (fields.enforceFormOrder) {
        const planned = new Set(fields.form.map(field => field.InternalName));
        const actual = controls.filter(control => planned.has(control.name));
        requireValue(actual.length === fields.form.length && actual.every((control, index) => control.name === fields.form[index].InternalName), 'StandardListDefaultFormOrderMismatch', 'Form');
    }
}
export function assertStandardListDefaultView(fields, definition) {
    const columns = object(definition.LayoutView, 'LayoutView').layout;
    requireValue(definition.Type === 0 && definition.IsDefault === true && Array.isArray(columns), 'StandardListDefaultViewMismatch', 'View');
    const coverage = columns.flatMap(value => {
        const column = object(value, 'column');
        const field = fields.fields.find(entry => entry.definition.FieldName === column.FieldName || entry.definition.FieldID === column.FieldID);
        if (!field)
            return [];
        requireValue(column.FieldID === field.definition.FieldID && column.FieldName === field.definition.FieldName
            && column.Type === field.type, 'StandardListDefaultViewBindingMismatch', field.name);
        return [{ name: field.name, visible: column.Show === true }];
    });
    assertStandardListDefaultCoverage(fields.fields, { view: coverage });
    const planned = new Set(fields.view.map(field => field.InternalName));
    const visible = coverage.filter(column => column.visible && planned.has(column.name));
    requireValue(visible.length === fields.view.length && visible.every((column, index) => column.name === fields.view[index].InternalName), 'StandardListDefaultViewColumnsMismatch', 'View');
}
function assertDisplay(value, formId) {
    const layout = object(typeof value === 'string' ? JSON.parse(value) : value, 'LayoutView');
    for (const mode of ['add', 'edit', 'view']) {
        requireValue(layout[mode] === formId, 'StandardListDefaultDisplayBindingMismatch', mode);
    }
}
export function assertStandardListDefaultRequest(fields, target, kind, args, formId) {
    const request = object(args, 'request'), input = object(request.input, 'request.input');
    requireValue(target.listType === 1 && fields.scope.applicationId === target.applicationId && fields.scope.listId === target.listId
        && request.applicationId === target.applicationId && request.listId === target.listId, 'StandardListDefaultOwnerMismatch', kind);
    if (kind === 'FormDisplay') {
        requireValue(input.Mode === 'Update' && target.objectId === target.listId, 'StandardListDefaultRequestMismatch', kind);
        assertDisplay(object(input.Metadata, 'Metadata').LayoutView, int64(formId));
        return;
    }
    requireValue(request.kind === kind && input.Mode === 'Create' && input.ObjectId === target.objectId, 'StandardListDefaultRequestMismatch', kind);
    const layout = object(input.Definition, 'Definition').Layout;
    if (kind === 'Form')
        assertStandardListDefaultForm(fields, decodeFormUpdateLayout(layout, target).definition);
    else
        assertStandardListDefaultView(fields, decodeUatView(layout, target).definition);
}
function readData(response, label) {
    const body = object(parseMcpBody(response), label);
    requireValue(body.Status === 0, 'StandardListDefaultReadUnavailable', label);
    return object(body.Data, label + '.Data');
}
/** The host supplies the actual same-connection metadata, Form and View reads after the display binding save. */
export function verifyStandardListDefaultsReadback(plan, ids, reads, expectedViewUrl, expectedFields = []) {
    const formId = int64(ids.formId, 'formId'), viewId = int64(ids.viewId, 'viewId');
    const base = { applicationId: int64(plan.applicationId), listId: int64(plan.listId), listType: 1 };
    const metadata = readData(reads.metadata, 'metadata');
    const fields = resolveStandardListDefaultFields(plan, decodeUatMetadataReadV2(metadata, base));
    for (const expected of expectedFields.filter(field => field.Type === 'radio' && rule(field.Rules, 'show_color'))) {
        const actual = fields.fields.find(field => field.definition.FieldID === expected.FieldID)?.definition;
        const actualRules = object(actual?.Rules, 'Rules');
        const expectedRules = object(expected.Rules, 'Rules');
        for (const key of ['show_color', 'choices', 'color_choices']) {
            const saved = actualRules[key];
            requireValue(saved !== undefined && canonicalJson(saved) === canonicalJson(expectedRules[key]), 'StandardListRadioColorsReadbackMismatch', `${expected.InternalName}.Rules.${key}`);
        }
    }
    const index = object(metadata.ObjectIndex, 'metadata.ObjectIndex');
    requireValue(Array.isArray(index.Items), 'IncompleteObjectIndex', 'metadata.ObjectIndex.Items');
    const items = index.Items.map(item => object(item, 'metadata.ObjectIndex.Items'));
    requireValue(items.filter(item => item.Kind === 'Form' && item.Type === 1 && item.ObjectID === formId).length === 1, 'StandardListDefaultFormMissingFromIndex', 'metadata.ObjectIndex.Items');
    const defaultViews = items.filter(item => item.Kind === 'View' && item.IsDefault === true);
    requireValue(defaultViews.length === 1 && defaultViews[0].Type === 0 && defaultViews[0].ObjectID === viewId, 'StandardListDefaultViewMismatchInIndex', 'metadata.ObjectIndex.Items');
    assertStandardListDefaultForm(fields, decodeFormUpdateLayout(readData(reads.form, 'Form').Layout, { ...base, objectId: formId }).definition);
    const view = decodeUatView(readData(reads.view, 'View').Layout, { ...base, objectId: viewId }).definition;
    assertStandardListDefaultView(fields, view);
    if (expectedViewUrl !== undefined) {
        requireValue(object(view.Ext1, 'View.Ext1').Url === expectedViewUrl, 'StandardListDefaultViewUrlMismatch', 'View.Ext1.Url');
    }
    assertDisplay(metadata.LayoutView, formId);
}
