import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { requireValue, text } from '../../../contracts/values.js';
import { FormMutationError, requireFormMutation } from '../form/mutations.js';
import { readFormPropertyResource } from '../form/property-resource.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const optionalString = (value) => typeof value === 'string' ? value : undefined;
function rules(value) {
    if (record(value))
        return structuredClone(value);
    if (typeof value === 'string' && !isBuilderWhitespace(value)) {
        try {
            const parsed = readFormPropertyResource(value).value;
            if (parsed === null)
                return {};
            requireFormMutation(record(parsed), "The node must be of type 'JsonObject'.");
            return parsed;
        }
        catch (exception) {
            if (!(exception instanceof NativeJsonParseError))
                throw exception;
        }
    }
    return {};
}
function fieldName(value) {
    if (typeof value === 'string' && !isBuilderWhitespace(value))
        return trimBuilderWhitespace(value);
    if (record(value))
        return optionalString(value.FieldName) ?? optionalString(value.fieldName);
    return undefined;
}
/** Native DataListFormSupport binding, presentation defaults and complete sublist editor construction. */
export function dataListFieldControl(field, id, uuid) {
    text(id, 'control/id');
    const attrs = rules(field.Rules);
    requireValue(attrs.readonly == null || typeof attrs.readonly === 'boolean', 'InvalidFieldReadonly', 'Rules.readonly');
    if (field.Type === 'autonumber')
        delete attrs.required;
    const control = { id, binding: field.FieldName, type: field.Type, label: field.DisplayName, readonly: attrs.readonly === true, attrs,
        fieldID: field.FieldID, isFilter: field.IsFilter, isUnique: field.IsUnique, isSystem: field.IsSystem, status: field.Status, nv_label: `field_${field.FieldName}` };
    if (!record(attrs.common))
        attrs.common = {};
    const common = attrs.common;
    common.margin ??= [null, { top: 0, right: 0, bottom: 0, left: 0 }];
    if (['textarea', 'richtext', 'list', 'collection', 'comments', 'kanban', 'gantt', 'table-v2'].includes(field.Type))
        common.grid = { position: [null, { type: '2', cStart: 1, cEnd: -1 }] };
    if (field.DefaultValue != null)
        control.value = structuredClone(field.DefaultValue);
    if (field.Type === 'list' && !Array.isArray(attrs['list-fields']) && Array.isArray(attrs['list-variables'])) {
        const fields = [];
        for (const variable of attrs['list-variables']) {
            if (!record(variable))
                continue;
            const sourceType = optionalString(variable.type), binding = optionalString(variable.field) ?? optionalString(variable.id);
            if (sourceType === undefined || isBuilderWhitespace(sourceType) || binding === undefined || isBuilderWhitespace(binding))
                continue;
            requireValue(variable.editable == null || typeof variable.editable === 'boolean', 'InvalidListVariableEditable', 'editable');
            const type = { text: 'input', number: 'input_number', boolean: 'switch', date: 'datepicker', file: 'file-upload', metadata: 'metadata', user: 'identity-picker', costcenter: 'cost-center-picker', groupselect: 'organization-picker', location: 'location-picker', lookup: 'lookup', img: 'icon-upload', 'mutiple-metadata': 'mutiple-metadata' }[sourceType] ?? 'input';
            const editor = { list_field: true, list_field_binding: field.FieldName, list_control_id: id };
            let value = variable.value;
            if (typeof value === 'string') {
                try {
                    value = JSON.parse(value);
                }
                catch (exception) {
                    if (!(exception instanceof SyntaxError))
                        throw exception;
                    value = null;
                }
            }
            if (['metadata', 'mutiple-metadata'].includes(sourceType) && record(value)) {
                for (const key of ['source', 'categoryId'])
                    if (value[key] != null)
                        editor[key] = structuredClone(value[key]);
            }
            if (sourceType === 'lookup') {
                if (record(value)) {
                    if (value.AppID != null)
                        editor.appid = structuredClone(value.AppID);
                    if (value.ListID != null)
                        editor.listid = structuredClone(value.ListID);
                }
                editor.listfield = fieldName(variable.displayFieldName) ?? (record(value) ? fieldName(value.displayFieldName) ?? fieldName(value.listfield) ?? fieldName(value.listField) ?? fieldName(value.displayField) : undefined) ?? 'Title';
            }
            fields.push({ idx: optionalString(variable.idx) ?? uuid(), id: binding, name: optionalString(variable.name) ?? binding, type: sourceType,
                editable: typeof variable.editable === 'boolean' ? variable.editable : true, control: { id: uuid(), type, binding, label: optionalString(variable.name) ?? binding, attrs: editor } });
        }
        if (fields.length)
            attrs['list-fields'] = fields;
    }
    return control;
}
/** Workflow Forms use InternalName with their native prefix; FieldID is never a generic binding. */
export function dataListWorkflowFieldControl(field, id) {
    text(id, 'control/id');
    return { id, type: field.Type, label: field.DisplayName, attrs: rules(field.Rules), isListControl: true,
        identifier: field.FieldName, InternalName: field.InternalName, fieldID: field.FieldID, binding: `____customListFields_${field.InternalName}` };
}
export function resolveDataListFormField(fields, reference) {
    const normalized = trimBuilderWhitespace(reference);
    requireFormMutation(normalized.length > 0, 'Each list field reference must be non-empty.');
    const matches = fields.filter(field => [field.DisplayName, field.InternalName, field.FieldName, field.FieldID].includes(normalized));
    if (matches.length !== 1)
        throw new FormMutationError(matches.length
            ? `Data List field reference '${reference}' is ambiguous; use InternalName or FieldName.`
            : `Data List field '${reference}' was not found in the trusted datalist Context Frame.`);
    return matches[0];
}
