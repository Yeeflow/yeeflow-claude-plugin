import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { assertJson, int64, object, requireValue, text } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { nextFieldIndex } from '../../field-index.js';
import { dataListLookupSourceIssue, FieldRulesError, validateDataListFieldRules } from './field-rules.js';
import { datePickerMode, datePickerTimeZoneResource, resolveDatePickerDefault } from './field-date-default.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { applyFieldLookupBinding, collectFieldLookupBindings, rejectDirectFieldLookupFilter, validateFieldLookupRebind } from './field-lookup.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonblank = (value) => typeof value === 'string' && !isBuilderWhitespace(value);
// This is the complete DataListFieldConfigureTool metadata table, not a subset inferred from samples.
export const DATA_LIST_FIELD_METADATA = {
    autonumber: ['Text', false, 3], checkbox: ['Text', true, 1], 'cost-center-picker': ['Text', false, 1], currency: ['Decimal', false, 1],
    datepicker: ['Datetime', true, 1], 'file-upload': ['Text', false, 1], hyperlink: ['Text', false, 1], 'icon-upload': ['Text', false, 1],
    'identity-picker': ['Text', false, 1], input: ['Text', true, 1], input_number: ['Decimal', false, 1], list: ['Text', false, 1],
    'location-picker': ['Text', false, 1], lookup: ['Text', false, 1], metadata: ['Bigint', true, 1], 'mutiple-metadata': ['Text', true, 1],
    'organization-picker': ['Text', false, 1], percent: ['Decimal', false, 1], radio: ['Text', true, 1], rate: ['Decimal', false, 1],
    richtext: ['Text', false, 1], signer: ['Text', false, 1], switch: ['Bit', false, 1], tag: ['Text', false, 1], textarea: ['Text', false, 1], time: ['Datetime', false, 1]
};
function merge(target, changes) {
    for (const [key, value] of Object.entries(changes)) {
        if (record(target[key]) && record(value))
            merge(target[key], value);
        else
            target[key] = structuredClone(value);
    }
}
function precision(rules) {
    const value = rules['rounded-to'];
    if (value == null)
        return;
    const normalized = typeof value === 'string' && /^[0-9]+$/.test(value) ? Number(value) : value;
    requireValue(typeof normalized === 'number' && Number.isInteger(normalized) && normalized >= 0 && normalized <= 10, 'datalist_field_invalid', 'rules.rounded-to must be a string or number from 0 to 10.');
    rules['rounded-to'] = String(normalized);
}
function thousandths(rules) {
    if (typeof rules.displayThousandths === 'number' && Number.isInteger(rules.displayThousandths)
        && rules.displayThousandths >= -2147483648 && rules.displayThousandths <= 2147483647)
        rules.displayThousandths = String(rules.displayThousandths);
}
function percent(value, name) {
    let numeric;
    if (typeof value === 'number')
        numeric = value;
    else {
        requireValue(nonblank(value), 'datalist_field_invalid', `${name} must be a number or a percentage such as '20%'.`);
        let trimmed = trimBuilderWhitespace(value);
        const suffix = trimmed.endsWith('%');
        if (suffix)
            trimmed = trimBuilderWhitespace(trimmed.slice(0, -1));
        requireValue(/^[+-]?(?:[\d,]+(?:\.\d*)?|\.\d+)[+-]?$/.test(trimmed), 'datalist_field_invalid', `${name} must be a number or a percentage such as '20%'.`);
        if (/[+-]$/.test(trimmed))
            trimmed = trimmed.at(-1) + trimmed.slice(0, -1);
        numeric = Number(trimmed.replace(/,/g, ''));
        if (suffix || Math.abs(numeric) > 1)
            numeric /= 100;
    }
    requireValue(Number.isFinite(numeric), 'datalist_field_invalid', name);
    return Math.abs(numeric) > 1 ? numeric / 100 : numeric;
}
export function normalizeDataListFieldDefault(type, value) {
    if (type === 'switch') {
        const requested = typeof value === 'boolean' ? String(value) : typeof value === 'string' ? trimBuilderWhitespace(value).toLowerCase() : '';
        if (['true', 'yes', 'y', '1', '是', '是的', '对', '开启', '开', '启用'].includes(requested))
            return 'true';
        if (['false', 'no', 'n', '0', '否', '不是', '不', '关闭', '关', '禁用'].includes(requested))
            return 'false';
        throw new Error('switch defaultValue must clearly mean true/yes/是 or false/no/否.');
    }
    if (['organization-picker', 'identity-picker', 'location-picker'].includes(type) && typeof value === 'string'
        && (['CurrentUser', '当前用户'].includes(trimBuilderWhitespace(value)) || type === 'organization-picker' && ['当前用户部门', '当前用户所属部门'].includes(trimBuilderWhitespace(value))))
        return 'CurrentUser';
    return type === 'percent' ? String(percent(value, 'defaultValue')) : structuredClone(value);
}
const fileCategories = { doc: 'word', docx: 'word', xls: 'excel', xlsx: 'excel', ppt: 'ppt', pptx: 'ppt', pdf: 'pdf', jpg: 'img', jpeg: 'img', png: 'img', gif: 'img', webp: 'img', mp4: 'video', mov: 'video', avi: 'video', mkv: 'video', mp3: 'audio', wav: 'audio', aac: 'audio', flac: 'audio' };
function fileTypes(rules) {
    const supplied = rules.file_types, configured = record(supplied) ? supplied : {}, requested = Array.isArray(supplied) ? supplied : configured.value;
    requireValue(Array.isArray(requested), 'datalist_field_invalid', 'file-upload Rules.file_types must be an array of extensions or an object with a value array.');
    const values = [], custom = [];
    for (const item of requested) {
        requireValue(nonblank(item), 'datalist_field_invalid', 'file-upload Rules.file_types.value entries must be non-empty strings.');
        const value = trimBuilderWhitespace(item).toLowerCase(), category = ['word', 'excel', 'ppt', 'pdf', 'img', 'video', 'audio'].includes(value) ? value : fileCategories[value];
        if (category) {
            if (!values.includes(category))
                values.push(category);
        }
        else if (value !== 'other')
            custom.push(value.replace(/^\.+/, ''));
    }
    if (nonblank(configured.cusValue))
        custom.push(...configured.cusValue.split(',').map(value => trimBuilderWhitespace(value).replace(/^\.+/, '').toLowerCase()).filter(Boolean));
    const unique = [...new Set(custom)];
    requireValue(!requested.some(value => typeof value === 'string' && value.toLowerCase() === 'other') || unique.length > 0, 'datalist_field_invalid', "file-upload Rules.file_types.value 'other' requires Rules.file_types.cusValue.");
    if (unique.length) {
        values.push('other');
        configured.cusValue = unique.join(',');
    }
    else
        delete configured.cusValue;
    configured.value = values;
    rules.file_types = configured;
    rules.file_typeslimit = true;
}
const palette = ['#1677ff', '#13c2c2', '#52c41a', '#faad14', '#fa541c', '#f5222d', '#722ed1', '#eb2f96'];
function radioChoiceColors(choices, requested, uuid) {
    const colors = new Map();
    if (requested !== undefined) {
        requireValue(Array.isArray(requested), 'datalist_field_invalid', 'radio Rules.color_choices must be an array.');
        for (const entry of requested) {
            requireValue(record(entry) && typeof entry.value === 'string' && choices.includes(entry.value)
                && !colors.has(entry.value) && record(entry.color) && nonblank(entry.color.background) && nonblank(entry.color.color), 'datalist_field_invalid', 'radio Rules.color_choices must provide one background and foreground per configured option.');
            colors.set(entry.value, entry.color);
        }
        requireValue(colors.size === choices.length, 'datalist_field_invalid', 'radio Rules.color_choices must cover all configured options.');
    }
    return choices.map((value, index) => ({ value, key: uuid(),
        color: colors.get(value) ?? { background: palette[index % palette.length], color: '#ffffff' } }));
}
function normalizeRequested(type, rules, create, uuid) {
    const result = structuredClone(rules);
    if (type === 'calculated-column') {
        if (nonblank(result.calculated_result))
            result.calculated_result = { type: result.calculated_result };
        if (record(result.calculated_result) && result.calculated_result.type === 'textarea')
            result.calculated_result.type = 'text';
    }
    if (type === 'autonumber')
        for (const key of ['prefix', 'suffix'])
            if (typeof result[key] === 'string')
                result[key] = { value: result[key] };
    if (type === 'radio') {
        requireValue(result.options == null, 'datalist_field_invalid', 'radio Rules.options is not supported; use Rules.choices.');
        if (result.choices != null)
            requireValue(Array.isArray(result.choices) && result.choices.every(nonblank), 'datalist_field_invalid', 'radio Rules.choices entries must be non-empty strings; label/value objects are not supported.');
        if (result.show_color === true) {
            requireValue(Array.isArray(result.choices) && result.choices.length > 0 && result.choices.every(nonblank), 'datalist_field_invalid', 'radio Rules.show_color requires a non-empty Rules.choices array.');
            result.color_choices = radioChoiceColors(result.choices, result.color_choices, uuid);
        }
    }
    if (type === 'file-upload') {
        if (result.file_types != null)
            fileTypes(result);
        else if (create)
            result.file_typeslimit = false;
    }
    if (type === 'lookup' && Array.isArray(result.addition))
        for (const item of result.addition)
            if (record(item))
                item.IsShow ??= true;
    if (type === 'percent')
        for (const key of ['number_min', 'number_max'])
            if (result[key] != null)
                result[key] = percent(result[key], `rules.${key}`);
    if (['input_number', 'currency', 'percent'].includes(type))
        precision(result);
    if (['input_number', 'currency'].includes(type))
        thousandths(result);
    if (create && type === 'list' && Array.isArray(result['list-variables']))
        result['list-variables'] = result['list-variables'].map((entry, index) => {
            if (!record(entry) || Object.keys(entry).some(key => !['idx', 'id', 'name', 'type', 'editable', 'value', 'displayFieldName'].includes(key))
                || !Object.hasOwn(entry, 'type') || !Object.hasOwn(entry, 'editable'))
                return entry;
            const normalized = { idx: uuid(), id: `field_${index + 1}`, name: nonblank(entry.name) ? trimBuilderWhitespace(entry.name) : `field${index + 1}`, type: structuredClone(entry.type), editable: structuredClone(entry.editable) };
            for (const key of ['value', 'displayFieldName'])
                if (entry[key] != null)
                    normalized[key] = structuredClone(entry[key]);
            return normalized;
        });
    return result;
}
function normalizeRules(field, create) {
    const rules = object(field.Rules, 'Rules'), type = field.Type;
    if (['input_number', 'currency', 'percent'].includes(type)) {
        precision(rules);
        rules['rounded-to'] ??= '0';
        if (type !== 'percent') {
            thousandths(rules);
            rules.displayThousandths ??= '0';
        }
        return;
    }
    if (create && ['radio', 'checkbox'].includes(type)) {
        rules.displayStyle ??= 'dropdown';
        return;
    }
    if (create && type === 'file-upload') {
        if (rules.file_types == null)
            rules.file_typeslimit = false;
        return;
    }
    if (type === 'calculated-column' && record(rules.calculated_result)) {
        const result = rules.calculated_result;
        if (!record(result.attrs))
            result.attrs = {};
        if (['number', 'currency'].includes(String(result.type))) {
            const attrs = result.attrs;
            precision(attrs);
            attrs['rounded-to'] ??= '0';
            thousandths(attrs);
            attrs.displayThousandths ??= '0';
        }
    }
}
/** Complete create/update batch behavior. Allocation is supplied by the host; no IDs are inferred or minted here. */
export function configureDataListFields(input) {
    assertJson(input.fields);
    assertJson(input.changes);
    requireValue(input.changes.length > 0, 'EmptyFieldsBatch', 'changes');
    const fields = structuredClone(input.fields), configured = [];
    for (const field of fields) {
        field.Rules ??= {};
        if (field.DefaultValue == null)
            delete field.DefaultValue;
    }
    for (const [changeIndex, change] of input.changes.entries()) {
        requireValue(nonblank(change.type), 'InvalidString', 'type');
        const type = trimBuilderWhitespace(change.type);
        requireValue(Object.hasOwn(DATA_LIST_FIELD_METADATA, type) || type === 'calculated-column', 'UnsupportedFieldType', type);
        const fieldName = nonblank(change.fieldName) ? trimBuilderWhitespace(change.fieldName) : undefined;
        requireValue(!input.createOnly || !fieldName, 'ExistingFieldOutsideCreateScope', 'fieldName');
        const matches = fields.filter(field => field.FieldName === fieldName);
        requireValue(!fieldName || matches.length === 1, 'FieldNotFoundOrAmbiguous', fieldName ?? 'fieldName');
        const existing = fieldName ? matches[0] : undefined, create = !existing;
        requireValue(create || change.internalName === undefined, 'ImmutableFieldInternalName', 'InternalName');
        requireValue(!create || change.displayName !== undefined && change.internalName !== undefined, 'FieldNamesRequired', 'displayName/internalName');
        if (create && type === 'lookup') {
            const issue = dataListLookupSourceIssue(change.rules);
            if (issue)
                throw new FieldRulesError(type, issue.path, issue.message, {});
        }
        const allocation = input.allocations[changeIndex];
        let uuidIndex = 0;
        const uuid = () => text(allocation?.uuids?.[uuidIndex++], 'allocatedUuid');
        const sample = () => {
            const value = object(JSON.parse(requireFixedResource(input.resources, `samples/datalist/field/${type}/default.json`, 'Sample').content), 'sample');
            requireValue(value.Type === type, 'FieldSampleMismatch', type);
            return value;
        };
        let field = existing ? structuredClone(existing) : sample();
        if (create) {
            requireValue(allocation, 'MissingFieldIdAllocation', type);
            field.FieldID = int64(allocation.fieldId);
            field.DefaultValue = null;
            normalizeRules(field, true);
        }
        const originalType = field.Type;
        if (existing?.IsSystem) {
            requireValue(existing.FieldName === 'Title', 'SystemFieldProtected', fieldName);
            requireValue(change.isUnique === undefined, 'SystemTitleUniqueProtected', 'IsUnique');
        }
        if (originalType !== type) {
            requireValue(!(originalType === 'input' && record(field.Rules) && field.Rules.encrypt === true), 'EncryptedFieldTypeImmutable', 'Type');
            requireValue(['input', 'radio'].includes(originalType) && ['input', 'radio'].includes(type)
                || ['input_number', 'currency', 'percent'].includes(originalType) && ['input_number', 'currency', 'percent'].includes(type), 'FieldTypeChangeNotAllowed', 'Type');
            const replacement = sample();
            for (const key of ['FieldID', 'FieldName', 'InternalName', 'DisplayName', 'IsUnique', 'IsSystem'])
                replacement[key] = structuredClone(field[key] ?? null);
            field = replacement;
        }
        if (change.displayName !== undefined) {
            requireValue(nonblank(change.displayName), 'InvalidString', 'displayName');
            field.DisplayName = trimBuilderWhitespace(change.displayName);
        }
        if (create) {
            requireValue(nonblank(change.internalName), 'InvalidString', 'internalName');
            field.InternalName = trimBuilderWhitespace(change.internalName);
        }
        if (Object.hasOwn(change, 'defaultValue'))
            field.DefaultValue = normalizeDataListFieldDefault(type, change.defaultValue);
        if (change.isUnique !== undefined)
            field.IsUnique = change.isUnique;
        if (change.rules !== undefined) {
            let requested = structuredClone(object(change.rules, 'rules'));
            const lookup = type === 'lookup' || type === 'list';
            const raw = lookup ? new NativeJsonElement(JSON.stringify(requested)) : null;
            const fail = (path, message) => { throw new FieldRulesError(type, path, message, {}); };
            if (type === 'lookup')
                rejectDirectFieldLookupFilter(raw, fail);
            if (!create && originalType === type && type === 'radio' && (Object.hasOwn(requested, 'choices') || Object.hasOwn(requested, 'show_color')))
                for (const key of ['choices', 'show_color'])
                    if (!Object.hasOwn(requested, key) && record(existing?.Rules) && Object.hasOwn(existing.Rules, key))
                        requested[key] = structuredClone(existing.Rules[key]);
            requested = normalizeRequested(type, requested, create, uuid);
            if (!create && originalType === type) {
                const merged = record(field.Rules) ? structuredClone(field.Rules) : {};
                merge(merged, requested);
                if (type === 'lookup')
                    validateFieldLookupRebind(merged, record(field.Rules) ? field.Rules : null, requested, raw, fail);
                requested = merged;
            }
            validateDataListFieldRules(type, requested, input.resources, { sampleRules: field.Rules, allowFormulaValues: type === 'calculated-column' && input.allowCalculatedFormula === true, ...(!create && originalType === type ? { baselineRules: existing.Rules } : {}) });
            if (lookup) {
                for (const binding of collectFieldLookupBindings(type, requested, create || originalType !== type ? null : raw, fail)) {
                    const sources = input.lookupSources?.filter(source => source.ListId === binding.listId);
                    applyFieldLookupBinding(binding, sources?.length === 1 ? sources[0] : null, fail);
                }
            }
            field.Rules = requested;
            if (create || originalType !== type)
                normalizeRules(field, create);
        }
        if (create) {
            const rules = object(field.Rules, 'Rules');
            if (['metadata', 'mutiple-metadata', 'datepicker', 'time'].includes(type) || type === 'radio' && rules.displayStyle === 'dropdown')
                if (!nonblank(rules.placeholder)) {
                    const name = trimBuilderWhitespace(field.DisplayName);
                    rules.placeholder = /[\u3400-\u9fff\uf900-\ufaff]/.test(name) ? `请选择${name}` : `Please select ${name}`;
                }
        }
        if (type === 'datepicker') {
            const rules = object(field.Rules, 'Rules');
            const modeSupplied = change.rules !== undefined && Object.hasOwn(change.rules, datePickerMode);
            if (create || modeSupplied || (Object.hasOwn(change, 'defaultValue') && Object.hasOwn(rules, datePickerMode))) {
                if (create && !modeSupplied)
                    rules[datePickerMode] = change.defaultValue == null ? 'none' : '1';
                const value = resolveDatePickerDefault(rules[datePickerMode], change.defaultValue, input.dateContext ?? {}, () => {
                    return input.resources.some(item => item.relativePath === datePickerTimeZoneResource)
                        ? JSON.parse(requireFixedResource(input.resources, datePickerTimeZoneResource, 'Timezone').content) : undefined;
                }, (path, message) => { throw new FieldRulesError(type, path, message, {}); });
                if (value === undefined)
                    delete field.DefaultValue;
                else
                    field.DefaultValue = value;
            }
        }
        if (create || originalType !== type || change.rules && Object.hasOwn(change.rules, 'show_color')) {
            let metadata = DATA_LIST_FIELD_METADATA[type];
            if (type === 'calculated-column') {
                const result = object(object(field.Rules, 'Rules').calculated_result, 'calculated_result'), storage = { input: 'Text', text: 'Text', number: 'Decimal', currency: 'Decimal', datetime: 'Datetime', boolean: 'Bit' }[String(result.type)];
                requireValue(storage, 'InvalidCalculatedResultType', 'calculated_result.type');
                metadata = [storage, false, 3];
            }
            requireValue(metadata, 'MissingFieldMetadata', type);
            field.FieldType = metadata[0];
            field.IsFilter = type === 'radio' && object(field.Rules, 'Rules').show_color === true ? false : metadata[1];
            field.Status = metadata[2];
            field.IsSystem = field.IsSystem === true;
        }
        if (create) {
            field.FieldIndex = nextFieldIndex([...fields, ...input.reservedFields ?? []], field.FieldType);
            field.FieldName = field.FieldType + field.FieldIndex;
        }
        const others = fields.filter(value => value.FieldID !== field.FieldID);
        requireValue(type !== 'tag' || !others.some(value => value.Type === 'tag'), 'DuplicateTagField', 'Type');
        for (const key of ['FieldName', 'InternalName', 'DisplayName'])
            requireValue(!others.some(value => value[key] === field[key]), 'DuplicateFieldIdentity', key);
        if (field.DefaultValue == null)
            delete field.DefaultValue;
        field.FieldIndex ??= 0;
        if (create)
            fields.push(field);
        else
            for (let index = 0; index < fields.length; index++)
                if (fields[index].FieldID === field.FieldID)
                    fields[index] = field;
        configured.push(field);
    }
    return { fields, configured };
}
