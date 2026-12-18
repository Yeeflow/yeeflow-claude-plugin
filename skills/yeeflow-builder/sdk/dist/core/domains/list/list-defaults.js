import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { ProtocolError } from '../../../contracts/values.js';
/** Initializer rules apply before either system-field builder runs. */
export function validateListDefaultOptions(type, _options) {
    if (type !== 1 && type !== 16)
        throw new ProtocolError('ListTypeUnsupported', `Unsupported Data List Type '${type}'. (Parameter 'type')`);
}
function positiveNativeLong(value) {
    // NumberStyles.Integer accepts ASCII numeric whitespace and a leading sign, within Int64.
    const match = /^[\u0009-\u000d ]*([+-]?[0-9]+)[\u0009-\u000d ]*\0*$/.exec(value);
    if (!match)
        return false;
    const parsed = BigInt(match[1]);
    return parsed > 0n && parsed <= 9223372036854775807n;
}
/** Plan identity positions first; each field is finalized only after that host identity is allocated. */
export function prepareListDefaultFields(type, options, libraryFields) {
    validateListDefaultOptions(type);
    const label = typeof options.titleFieldDisplayName === 'string' && options.titleFieldDisplayName.trim() ? options.titleFieldDisplayName.trim() : 'Title';
    let placeholder = typeof options.titleFieldPlaceholder === 'string' && options.titleFieldPlaceholder.trim() ? options.titleFieldPlaceholder.trim() : undefined;
    if (placeholder === undefined && label !== 'Title')
        placeholder = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(label) ? `请输入${label}` : `Please input ${label}`;
    if (type === 16) {
        if (!Array.isArray(libraryFields) || !libraryFields.length)
            throw new ProtocolError('ListDefaultFieldsInvalid', 'Document library default fields sample cannot be empty.');
        const fields = structuredClone(libraryFields), allocationIndexes = [], titleUpdates = [];
        fields.forEach((field, index) => {
            field.Rules ??= {};
            field.FieldIndex ??= 0;
            field.IsFilter ??= false;
            field.IsSystem ??= false;
            field.IsUnique ??= false;
            field.Status ??= 0;
            if (field.DefaultValue == null)
                delete field.DefaultValue;
            if (positiveNativeLong(field.FieldID))
                allocationIndexes.push(index);
            if (field.InternalName === 'Title')
                titleUpdates.push({ index,
                    ...(options.titleFieldDisplayName?.trim() ? { displayName: label } : {}),
                    ...(placeholder === undefined ? {} : { placeholder }),
                    ...(options.titleFieldRequired === undefined ? {} : { required: options.titleFieldRequired }) });
        });
        return { fields, allocationIndexes, titleUpdates };
    }
    const field = (Type, DisplayName, FieldID, FieldName, FieldType, Status, Rules, DefaultValue) => ({ Type, DisplayName, FieldID, FieldName, FieldType, FieldIndex: FieldName === 'Title' ? 1 : 0, InternalName: FieldName, IsFilter: true, IsSystem: true, IsUnique: false, Status, Rules, ...(DefaultValue === undefined ? {} : { DefaultValue }) });
    const readonly = { displayLabel: true, readonly: true }, date = { ...readonly, showtime: true, dateformat: '0' };
    const fields = [field('input', 'Id', '-1', 'ListDataID', 'Bigint', 2, { ...readonly }), field('input', label, '', 'Title', 'Text', 1, { ...(placeholder === undefined ? {} : { placeholder }), ...(options.titleFieldRequired === undefined ? {} : { required: options.titleFieldRequired }) }, ''),
        field('identity-picker', 'Created By', '-2', 'CreatedBy', 'Bigint', 2, { ...readonly }), field('identity-picker', 'Modified By', '-3', 'ModifiedBy', 'Bigint', 2, { ...readonly }), field('datepicker', 'Created Time', '-4', 'Created', 'Datetime', 2, { ...date }), field('datepicker', 'Modified Time', '-5', 'Modified', 'Datetime', 2, { ...date })];
    return { fields, allocationIndexes: [1], titleUpdates: [] };
}
export function finalizeListDefaultField(plan, index, generatedId) {
    const field = structuredClone(plan.fields[index]);
    if (plan.allocationIndexes.includes(index)) {
        if (!generatedId)
            throw new ProtocolError('ListDefaultIdentityMissing', 'FieldID');
        field.FieldID = generatedId;
    }
    const update = plan.titleUpdates.find(update => update.index === index);
    if (update) {
        field.Rules ??= {};
        if (typeof field.Rules !== 'object' || Array.isArray(field.Rules))
            throw new ProtocolError('InvalidOperationException', "The node must be of type 'JsonObject'.");
        if (update.displayName !== undefined)
            field.DisplayName = update.displayName;
        if (update.required !== undefined)
            field.Rules.required = update.required;
        if (update.placeholder !== undefined)
            field.Rules.placeholder = update.placeholder;
    }
    return field;
}
/** Fixed resources are parsed once; no host IDs are allocated by this pure wrapper. */
export function createListDefaultFields(type, options, generatedIds, resources) {
    const sample = type === 16 ? JSON.parse(requireFixedResource(resources, 'samples/datalist/listinfo/library-list-system-fields.json', 'Sample').content) : undefined;
    const plan = prepareListDefaultFields(type, options, sample);
    if (type !== 16 && !generatedIds[0])
        throw new ProtocolError('ListDefaultIdentityMissing', 'Title.FieldID');
    let allocated = 0;
    return plan.fields.map((_, index) => finalizeListDefaultField(plan, index, plan.allocationIndexes.includes(index) ? generatedIds[allocated++] : undefined));
}
export function createListDefaultInfo(listId, formId, title, description, type) {
    validateListDefaultOptions(type);
    return { ListID: listId, Title: title, Description: description, Status: 1, Flags: 1, Type: type, LayoutView: { add: formId, edit: formId, view: formId, opentype: { view: 'slide' }, modalsize: { view: 2, add: 2, edit: 2 } }, IsVerRecord: false, HasComment: false, IsItemPerm: true };
}
