import { ListFieldFormulaError } from '../../../contracts/fields.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { assertJson, canonicalJson, exact, int64, object, ProtocolError, requireValue, text } from '../../../contracts/values.js';
import { updateListMetadata } from './list-metadata.js';
import { validateDataListFieldRules } from './field-rules.js';
import { hasCalculatedFieldFormula, validateCalculatedFieldFormulas } from './fields.js';
import { isDataListFieldGuid } from './field-guid.js';
import { configureDataListFields, normalizeDataListFieldDefault } from './field-configure.js';
import { datePickerMode, validateSpecifiedDatePickerDefault } from './field-date-default.js';
const actions = ['add', 'edit', 'view'];
const presentation = ['placeholder', 'displayLabel', 'showtime', 'dateformat', 'displayThousandths', 'rounded-to'];
const fieldKeys = ['ListID', 'FieldID', 'FieldName', 'FieldType', 'FieldIndex', 'DisplayName', 'InternalName', 'Type', 'Status', 'Category', 'IsSort', 'IsSystem', 'IsUnique'];
const nullableFieldKeys = ['DefaultValue', 'Rules', 'Ext1', 'Ext2', 'Ext3'];
function sameListValue(left, right) {
    return left === undefined || right === undefined ? left === right : canonicalJson(left) === canonicalJson(right);
}
export function patchListMetadata(before, patch, formIds) {
    assertJson(before);
    assertJson(patch);
    exact(patch, [], ['Title', 'Description', 'IsVerRecord', 'HasComment', 'LayoutView'], 'patch');
    const { Title, Description, IsVerRecord, HasComment, LayoutView } = patch;
    requireValue((Title === undefined || typeof Title === 'string') && (Description === undefined || typeof Description === 'string')
        && (IsVerRecord === undefined || typeof IsVerRecord === 'boolean') && (HasComment === undefined || typeof HasComment === 'boolean'), 'InvalidMetadataPatch', 'patch');
    if (LayoutView !== undefined) {
        exact(LayoutView, [], [...actions, 'opentype', 'modalsize'], 'LayoutView');
        if (LayoutView.opentype !== undefined)
            for (const value of Object.values(exact(LayoutView.opentype, [], actions, 'opentype')))
                requireValue(typeof value === 'string' && ['current', 'modal', 'slide', 'new'].includes(value), 'InvalidFormOpenType', 'opentype');
        if (LayoutView.modalsize !== undefined)
            for (const value of Object.values(exact(LayoutView.modalsize, [], actions, 'modalsize')))
                requireValue(typeof value === 'number' && [-1, 0, 1, 2, 3].includes(value), 'InvalidFormModalSize', 'modalsize');
    }
    const prior = before.LayoutView;
    requireValue((prior === undefined || prior === null || typeof prior === 'string') && (before.Type === 1 || before.Type === 16)
        && typeof before.Status === 'number' && typeof before.Title === 'string', 'InvalidMetadataBaseline', 'ListInfo');
    const current = { ...before, ListID: int64(before.ListID), Type: before.Type, Status: before.Status, Title: before.Title };
    if (typeof prior === 'string' && prior !== '')
        current.LayoutView = JSON.parse(prior);
    else
        delete current.LayoutView;
    const updated = updateListMetadata(current, {
        ...(Title === undefined ? {} : { title: Title }), ...(Description === undefined ? {} : { description: Description }),
        ...(IsVerRecord === undefined ? {} : { isVerRecord: IsVerRecord }), ...(HasComment === undefined ? {} : { hasComment: HasComment }),
        ...(LayoutView === undefined ? {} : { layoutView: LayoutView })
    });
    const changes = {};
    for (const key of ['Title', 'Description', 'IsVerRecord', 'HasComment']) {
        if (patch[key] !== undefined && updated[key] !== before[key])
            changes[key] = updated[key];
    }
    if (LayoutView !== undefined && !sameListValue(updated.LayoutView, current.LayoutView)) {
        const next = object(updated.LayoutView, 'LayoutView');
        const original = current.LayoutView === undefined ? {} : object(current.LayoutView, 'baseline.LayoutView');
        if (actions.some(action => original[action] !== next[action])) {
            requireValue(formIds !== undefined, 'CompleteFormIndexRequired', 'LayoutView');
            for (const action of actions)
                requireValue((next[action] === 'default' && original[action] === 'default')
                    || formIds.includes(int64(next[action], action)), 'UnknownFormBinding', action);
        }
        changes.LayoutView = canonicalJson(updated.LayoutView);
    }
    requireValue(Object.keys(changes).length > 0, 'EmptyListMaintenanceChange', 'patch');
    return changes;
}
export function patchExistingListFields(fields, patches, resources) {
    assertJson(patches);
    requireValue(Array.isArray(patches) && patches.length > 0, 'EmptyListMaintenanceChange', 'fields');
    const writes = new Map();
    const formulas = [];
    for (const patch of patches) {
        exact(patch, ['fieldId'], ['displayName', 'presentation', 'formula', 'dateDefault', 'rules', 'defaultValue', 'isUnique', 'generatedIds'], 'fieldPatch');
        const id = int64(patch.fieldId);
        const source = fields.find(field => field.definition.FieldID === id);
        requireValue(!writes.has(id) && source && !source.readOnly && (source.definition.IsSystem === false || source.definition.IsSystem === true && source.definition.FieldName === 'Title'), 'ExistingFieldNotWritable', id);
        const original = exact(source.definition, fieldKeys, [...nullableFieldKeys, 'IsIndex', 'Created', 'Modified', 'CreatedBy', 'ModifiedBy'], 'field');
        for (const key of ['FieldName', 'FieldType', 'DisplayName', 'InternalName', 'Type'])
            requireValue(typeof original[key] === 'string' && original[key].trim().length > 0, 'IncompleteFieldCarrier', key);
        for (const key of ['Category', 'FieldIndex', 'Status'])
            requireValue(Number.isSafeInteger(original[key]), 'IncompleteFieldCarrier', key);
        requireValue(original.IsIndex !== true && (original.IsIndex === undefined || original.IsIndex === false)
            && typeof original.IsSort === 'boolean' && typeof original.IsUnique === 'boolean', 'UnmappedFieldCarrier', 'field');
        for (const key of nullableFieldKeys)
            requireValue(original[key] == null || typeof original[key] === 'string', 'IncompleteFieldCarrier', key);
        const definition = Object.fromEntries([...fieldKeys, ...nullableFieldKeys]
            .filter(key => Object.hasOwn(original, key)).map(key => [key, source.definition[key]]));
        if (patch.displayName !== undefined) {
            requireValue(typeof patch.displayName === 'string' && patch.displayName.trim().length > 0, 'InvalidFieldDisplayName', id);
            definition.DisplayName = patch.displayName.trim();
        }
        if (patch.isUnique !== undefined) {
            requireValue(!original.IsSystem && typeof patch.isUnique === 'boolean', 'InvalidFieldUniqueness', id);
            definition.IsUnique = patch.isUnique;
        }
        if (patch.defaultValue !== undefined) {
            requireValue(original.Type !== 'datepicker', 'UseDateDefault', id);
            const value = patch.defaultValue === null ? null : normalizeDataListFieldDefault(String(original.Type), patch.defaultValue);
            definition.DefaultValue = value == null || typeof value === 'string' ? value : canonicalJson(value);
        }
        const ids = patch.generatedIds ?? [];
        requireValue(Array.isArray(ids) && ids.every(id => typeof id === 'string' && isDataListFieldGuid(id))
            && new Set(ids.map(id => id.toLowerCase())).size === ids.length, 'InvalidFieldAllocation', 'generatedIds');
        if (patch.rules !== undefined || patch.presentation !== undefined || patch.formula !== undefined || patch.dateDefault !== undefined) {
            const requested = patch.presentation === undefined ? {} : exact(patch.presentation, [], presentation, 'presentation');
            const control = String(original.Type);
            requireValue(/^[a-z][a-z0-9_-]*$/.test(control), 'InvalidFieldType', control);
            requireValue(patch.formula === undefined || control === 'calculated-column', 'ExistingFieldFormulaUnsupported', id);
            const schema = object(JSON.parse(requireFixedResource(resources, `schemas/datalist/field/${control}/schema.json`, 'Schema').content), 'schema');
            const properties = object(object(object(schema.configurations, 'configurations').Rules, 'Rules').properties, 'properties');
            for (const key of Object.keys(requested))
                requireValue(Object.hasOwn(properties, key), 'UnsupportedFieldPresentation', key);
            const rules = typeof original.Rules === 'string' ? object(JSON.parse(original.Rules), 'Rules') : {};
            const updates = patch.rules === undefined ? {} : object(patch.rules, 'rules');
            for (const key of Object.keys(updates)) {
                requireValue(Object.hasOwn(properties, key) && !Object.hasOwn(requested, key) && key !== 'calculated'
                    && !(control === 'datepicker' && key === datePickerMode), 'InvalidFieldRulePatch', key);
            }
            const configured = patch.rules === undefined ? rules : configureDataListFields({
                fields: [{ ...source.definition, Rules: rules }],
                changes: [{ fieldName: String(original.FieldName), type: control, rules: patch.rules }],
                allocations: [{ uuids: ids }], resources
            }).configured[0].Rules;
            const merged = { ...object(configured, 'Rules'), ...requested, ...(patch.formula === undefined ? {} : { calculated: patch.formula }) };
            if (patch.dateDefault !== undefined) {
                requireValue(control === 'datepicker', 'ExistingFieldDateDefaultUnsupported', id);
                const { mode, value } = exact(patch.dateDefault, ['mode'], ['value'], 'dateDefault');
                requireValue(mode === '0' || mode === '1', 'InvalidDateDefaultMode', 'dateDefault.mode');
                merged[datePickerMode] = mode;
                if (mode === '1') {
                    definition.DefaultValue = validateSpecifiedDatePickerDefault(value, path => {
                        throw new ProtocolError('InvalidDateDefaultValue', path);
                    });
                }
                else {
                    requireValue(!Object.hasOwn(patch.dateDefault, 'value'), 'UnexpectedDateDefaultValue', 'dateDefault.value');
                    if (original.DefaultValue != null)
                        definition.DefaultValue = null;
                }
            }
            if (patch.formula !== undefined) {
                const internalName = text(original.InternalName, 'InternalName');
                if (!hasCalculatedFieldFormula({ rules: merged }))
                    throw new ListFieldFormulaError('ListFieldFormulaDefinitionRequired', internalName, 'FORMULA_OR_RESULT_TYPE_MISSING');
                if (!sameListValue(rules.calculated, patch.formula))
                    formulas.push({ fieldId: id, internalName, expression: patch.formula });
            }
            validateDataListFieldRules(control, merged, resources, { baselineRules: rules, allowFormulaValues: patch.formula !== undefined });
            if (!sameListValue(merged, rules))
                definition.Rules = canonicalJson(merged);
        }
        requireValue(Object.entries(definition).some(([key, value]) => !sameListValue(value, source.definition[key])), 'EmptyListMaintenanceChange', id);
        writes.set(id, definition);
    }
    for (const key of ['FieldID', 'FieldName', 'InternalName']) {
        const values = fields.map(field => ordinalIgnoreCaseKey(text(field.definition[key], key)));
        requireValue(new Set(values).size === values.length, 'DuplicateFieldStorageIdentity', key);
    }
    const names = new Map();
    for (const field of fields) {
        const name = writes.get(String(field.definition.FieldID))?.DisplayName ?? field.definition.DisplayName;
        if (typeof name === 'string') {
            const key = ordinalIgnoreCaseKey(name);
            names.set(key, (names.get(key) ?? 0) + 1);
        }
    }
    for (const field of writes.values())
        requireValue(names.get(ordinalIgnoreCaseKey(String(field.DisplayName))) === 1, 'DuplicateFieldDisplayName', String(field.FieldID));
    if (formulas.length)
        validateCalculatedFieldFormulas(formulas, fields.map(field => writes.get(String(field.definition.FieldID)) ?? field.definition), resources);
    return [...writes.values()];
}
