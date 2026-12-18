import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable } from './native-definition-projection.js';
import { normalizeNativeDataListFieldDefaultValue, validateNativeDataListFieldDefaultValue } from './native-field-rules.js';
const argument = (message, parameter) => { throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter); };
const invalidOperation = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
const string = (value, hashContext) => Val.create(value, nativeJsonDomTypes.string, undefined, hashContext);
export function readOptionalNativeInitialFieldString(source, property) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? '') ? trimBuilderWhitespace(n(value.getString())) : null;
}
export function readRequiredNativeInitialFieldString(source, property) {
    return readOptionalNativeInitialFieldString(source, property) ?? argument(`fields[].${property} is required.`, 'source');
}
export function parseNativeInitialListField(value) {
    if (value.valueKind !== 'Object')
        argument('Each fields item must be an object.');
    const type = readRequiredNativeInitialFieldString(value, 'type');
    if (!['autonumber', 'checkbox', 'cost-center-picker', 'currency', 'datepicker', 'file-upload', 'hyperlink', 'icon-upload', 'identity-picker', 'input', 'input_number', 'list', 'location-picker', 'lookup', 'metadata', 'mutiple-metadata', 'organization-picker', 'percent', 'radio', 'rate', 'richtext', 'signer', 'switch', 'tag', 'textarea', 'time', 'calculated-column'].includes(type))
        argument(`Unsupported Data List field Type '${type}'.`, 'value');
    const rules = value.tryGetProperty('rules');
    if (rules !== undefined && rules.valueKind !== 'Object')
        argument('fields[].rules must be an object.', 'value');
    const FormulaTask = readOptionalNativeInitialFieldString(value, 'formulaTask'), FormulaRulePath = readOptionalNativeInitialFieldString(value, 'formulaRulePath');
    if (type === 'calculated-column' && isBuilderWhitespace(FormulaTask ?? ''))
        argument('calculated-column requires formulaTask.', 'value');
    if (FormulaTask !== null && type !== 'calculated-column' && type !== 'autonumber')
        argument('formulaTask is supported only for calculated-column and autonumber.', 'value');
    if (type === 'autonumber' && FormulaTask !== null && FormulaRulePath !== 'prefix.variable' && FormulaRulePath !== 'suffix.variable')
        argument('autonumber formulaTask requires formulaRulePath prefix.variable or suffix.variable.', 'value');
    return { Type: type, DisplayName: readRequiredNativeInitialFieldString(value, 'displayName'), InternalName: readRequiredNativeInitialFieldString(value, 'internalName'), Configuration: value.clone(), FormulaTask, FormulaRulePath };
}
export function parseNativeInitialListFields(fields) {
    if (fields === null || fields.valueKind === 'Null')
        return [];
    if (fields.valueKind !== 'Array')
        argument('fields must be an array.', 'source');
    return [...fields.enumerateArray()].map(parseNativeInitialListField);
}
export function describeNativeInitialFormulaFields(fields) {
    return [...nativeListEnumerable(fields)].map(value => { const field = n(value); return `${field.DisplayName ?? ''} (FieldName=${field.FieldName ?? ''}, InternalName=${field.InternalName ?? ''}, Type=${field.Type ?? ''})`; }).join('; ');
}
export function cloneNativeInitialFieldDefaultValue(type, value, primitives) {
    value = normalizeNativeDataListFieldDefaultValue(type, value, primitives);
    validateNativeDataListFieldDefaultValue(type, value);
    if (['organization-picker', 'identity-picker', 'location-picker'].includes(type) && value.valueKind === 'String') {
        const currentUser = value.getString();
        if (isNativeInitialCurrentUserDefault(type, currentUser === null ? null : trimBuilderWhitespace(currentUser)))
            return new NativeJsonElement(serializeNativeJson('CurrentUser', { kind: 'string' }, 'default'));
    }
    return value.clone();
}
export function isNativeInitialCurrentUserDefault(type, value) {
    return value === 'CurrentUser' || value === '当前用户' || type === 'organization-picker' && (value === '当前用户部门' || value === '当前用户所属部门');
}
const radioPalette = ['#1677ff', '#13c2c2', '#52c41a', '#faad14', '#fa541c', '#f5222d', '#722ed1', '#eb2f96'];
export function ensureNativeInitialRadioColorChoices(rules, primitives) {
    if (rules.get('options') !== null)
        argument('radio Rules.options is not supported; use Rules.choices.');
    const configured = rules.get('choices');
    if (configured instanceof Arr) {
        for (const choice of configured) {
            const value = choice instanceof Val ? choice.tryGetValue(nativeJsonDomTypes.string) : null;
            if (!value?.success || isBuilderWhitespace(value.value ?? ''))
                argument('radio Rules.choices entries must be non-empty strings; label/value objects are not supported.');
        }
    }
    else if (configured !== null)
        argument('radio Rules.choices must be an array of non-empty strings.');
    if (rules.get('show_color')?.getValue(nativeJsonDomTypes.boolean) !== true)
        return;
    const choices = rules.get('choices') instanceof Arr ? rules.get('choices') : argument('radio Rules.show_color requires a non-empty Rules.choices array.');
    if (choices.count === 0)
        argument('radio Rules.show_color requires a non-empty Rules.choices array.');
    const colors = new Arr(undefined, undefined, rules.hashContext);
    for (let index = 0; index < choices.count; index++) {
        const value = choices.getAt(index)?.getValue(nativeJsonDomTypes.string);
        if (isBuilderWhitespace(value ?? ''))
            argument('radio Rules.choices entries must be non-empty strings.');
        const item = new Obj(undefined, undefined, rules.hashContext), color = new Obj(undefined, undefined, rules.hashContext);
        item.set('value', string(value ?? null, rules.hashContext));
        item.set('key', string(primitives.NewGuid(), rules.hashContext));
        color.set('background', string(radioPalette[index % radioPalette.length], rules.hashContext));
        color.set('color', string('#ffffff', rules.hashContext));
        item.set('color', color);
        colors.add(item);
    }
    rules.set('color_choices', colors);
}
export function resolveNativeInitialFieldType(type, rules) {
    if (['currency', 'input_number', 'percent'].includes(type))
        return 'Decimal';
    if (type === 'datepicker' || type === 'time')
        return 'Datetime';
    if (type === 'switch')
        return 'Bit';
    if (type === 'metadata')
        return 'Bigint';
    if (type !== 'calculated-column')
        return 'Text';
    const result = rules.get('calculated_result')?.get('type')?.getValue(nativeJsonDomTypes.string);
    return result === 'input' || result === 'text' ? 'Text' : result === 'number' || result === 'currency' ? 'Decimal' : result === 'datetime' ? 'Datetime' : result === 'boolean' ? 'Bit' : argument('calculated-column rules.calculated_result.type is required.');
}
export function resolveNativeInitialFieldIsFilter(type, rules) {
    return ['checkbox', 'datepicker', 'input', 'metadata', 'mutiple-metadata'].includes(type) || type === 'radio' && rules.get('show_color')?.getValue(nativeJsonDomTypes.boolean) !== true;
}
export function validateNativeInitialFieldUniqueness(existing, candidate) {
    const fields = [...nativeListEnumerable(existing)];
    if (candidate.Type === 'tag' && fields.some(field => n(field).Type === 'tag'))
        invalidOperation("A Data List can contain only one Type 'tag' field.");
    for (const key of ['FieldName', 'InternalName', 'DisplayName'])
        if (fields.some(field => n(field)[key] === candidate[key]))
            invalidOperation(`Initial Data List field '${candidate[key] ?? ''}' must be unique.`);
}
export function requiredNativeInitialText(value, name) { return !isBuilderWhitespace(value ?? '') ? trimBuilderWhitespace(n(value)) : argument(`${name} is required.`, name); }
export function validateNativeInitialListType(type) { if (type !== 1 && type !== 16)
    argument(`Unsupported Data List Type '${type}'.`, 'type'); }
const defaultLayoutType = { kind: 'object', name: 'ListInitializeTool.DefaultLayoutView', members: [
        ...['add', 'edit', 'view'].map(name => ({ name, type: { kind: 'string' } })),
        { name: 'opentype', type: { kind: 'object', name: 'ListInitializeTool.OpenType', members: [{ name: 'view', type: { kind: 'string' } }] } },
        { name: 'modalsize', type: { kind: 'object', name: 'ListInitializeTool.ModalSize', members: ['view', 'add', 'edit'].map(name => ({ name, type: { kind: 'int32' } })) } },
    ] };
export function createNativeInitialDefaultLayoutView(formLayoutId) {
    return new NativeJsonElement(serializeNativeJson({ add: formLayoutId, edit: formLayoutId, view: formLayoutId, opentype: { view: 'slide' }, modalsize: { view: 2, add: 2, edit: 2 } }, defaultLayoutType, 'default'));
}
export function writeNativeInitialFieldFormula(rules, targetPath, formula) {
    if (targetPath === 'calculated') {
        rules.set('calculated', formula);
        return;
    }
    const parts = n(targetPath).split('.').filter(part => part.length !== 0);
    if (parts.length === 0)
        throw new NativeChildRuntimeError('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
    const existing = rules.get(parts[0]), parent = existing instanceof Obj ? existing : new Obj(undefined, undefined, rules.hashContext);
    if (parts.length < 2)
        throw new NativeChildRuntimeError('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
    parent.set(parts[1], formula);
    rules.set(parts[0], parent);
}
export function createNativeInitialTitleFieldRules(placeholder, required, hashContext) {
    const rules = new Obj(undefined, undefined, hashContext);
    if (placeholder !== null)
        rules.set('placeholder', string(placeholder, hashContext));
    if (required !== null)
        rules.set('required', Val.create(required, nativeJsonDomTypes.boolean, undefined, hashContext));
    return rules.toJsonString();
}
export function createNativeInitialTitleFieldPlaceholder(displayName) {
    const chinese = [...n(displayName)].some(character => { const code = character.charCodeAt(0); return code >= 0x3400 && code <= 0x4dbf || code >= 0x4e00 && code <= 0x9fff || code >= 0xf900 && code <= 0xfaff; });
    return chinese ? `请输入${displayName}` : `Please input ${displayName}`;
}
export function createNativeInitialSystemField(type, displayName, fieldId, fieldName, fieldType, fieldIndex, internalName, status, rules, defaultValue = null) {
    return { Type: type, DisplayName: displayName, FieldId: fieldId, FieldName: fieldName, FieldType: fieldType, FieldIndex: fieldIndex, InternalName: internalName, IsFilter: true, IsSystem: true, IsUnique: false, Status: status,
        Rules: parseNativeInitialJson(rules), DefaultValue: defaultValue === null ? null : new NativeJsonElement(serializeNativeJson(defaultValue, { kind: 'string' }, 'default')), AdditionalProperties: new Map() };
}
export function parseNativeInitialJson(json) {
    const document = new NativeJsonDocument(json);
    try {
        return document.rootElement.clone();
    }
    finally {
        document.dispose();
    }
}
export function createNativeInitialStandardSystemFields(titleFieldId, titleFieldDisplayName, titleFieldPlaceholder, titleFieldRequired, hashContext) {
    return [
        createNativeInitialSystemField('input', 'Id', '-1', 'ListDataID', 'Bigint', 0, 'ListDataID', 2, '{"displayLabel":true,"readonly":true}'),
        createNativeInitialSystemField('input', titleFieldDisplayName, titleFieldId, 'Title', 'Text', 1, 'Title', 1, createNativeInitialTitleFieldRules(titleFieldPlaceholder, titleFieldRequired, hashContext), ''),
        createNativeInitialSystemField('identity-picker', 'Created By', '-2', 'CreatedBy', 'Bigint', 0, 'CreatedBy', 2, '{"displayLabel":true,"readonly":true}'),
        createNativeInitialSystemField('identity-picker', 'Modified By', '-3', 'ModifiedBy', 'Bigint', 0, 'ModifiedBy', 2, '{"displayLabel":true,"readonly":true}'),
        createNativeInitialSystemField('datepicker', 'Created Time', '-4', 'Created', 'Datetime', 0, 'Created', 2, '{"displayLabel":true,"readonly":true,"showtime":true,"dateformat":"0"}'),
        createNativeInitialSystemField('datepicker', 'Modified Time', '-5', 'Modified', 'Datetime', 0, 'Modified', 2, '{"displayLabel":true,"readonly":true,"showtime":true,"dateformat":"0"}'),
    ];
}
