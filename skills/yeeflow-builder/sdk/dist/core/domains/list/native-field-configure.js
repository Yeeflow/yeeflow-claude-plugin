import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDecimalValue } from '../../../contracts/native-json-decimal-value.js';
import { ensureNativeInitialRadioColorChoices, isNativeInitialCurrentUserDefault } from './native-initialize.js';
import { normalizeNativeDataListFieldDefaultValue, validateNativeDataListFieldDefaultValue, normalizeNativeDataListFileTypeRestrictions, normalizeNativeDataListFieldLookupAddition, normalizeNativeDataListFieldRoundedTo, normalizeNativeDataListFieldDisplayThousandths, normalizeNativeDataListFieldListVariables } from './native-field-rules.js';
import { DATA_LIST_FIELD_METADATA } from './field-configure.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any } from './native-definition-projection.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const invalidOperation = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
const argument = (message, parameter) => { throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter); };
export function hasNativeConfiguredListFieldMetadata(type) {
    if (type === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
    return Object.hasOwn(DATA_LIST_FIELD_METADATA, type);
}
function metadata(type) {
    if (!hasNativeConfiguredListFieldMetadata(type))
        throw new NativeChildRuntimeError('KeyNotFoundException', `The given key '${type}' was not present in the dictionary.`);
    const value = DATA_LIST_FIELD_METADATA[type];
    return { FieldType: value[0], IsFilter: value[1], Status: value[2] };
}
export function requiredNativeConfiguredListInputString(source, property, name) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? '') ? trimBuilderWhitespace(n(value.getString())) : argument(`${name} is required.`, name);
}
export function optionalNativeConfiguredListInputString(source, property) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? '') ? trimBuilderWhitespace(n(value.getString())) : null;
}
export function requiredNativeConfiguredListFieldString(source, property) {
    const value = n(source).get(property)?.getValue(nativeJsonDomTypes.string);
    return value !== null && value !== undefined && value.length > 0 ? value : invalid(`List field must contain non-empty '${property}'.`);
}
export function requiredNativeConfiguredListFieldValue(value, name) {
    return !isBuilderWhitespace(value ?? '') ? trimBuilderWhitespace(n(value)) : argument(`${name} must be non-empty.`, name);
}
export function parseNativeConfiguredListFieldObject(source, name, hashContext) {
    return Node.parse(source.getRawText(), undefined, {}, hashContext)?.asObject() ?? invalid(`${name} must be a JSON object.`);
}
export function ensureNativeConfiguredListFieldTypeChange(original, requested, field) {
    if (original === requested)
        return;
    if (original === 'input' && n(field).get('Rules')?.get('encrypt')?.getValue(nativeJsonDomTypes.boolean) === true)
        invalidOperation('An encrypted input field cannot change Type.');
    const allowed = original === 'input' || original === 'radio' ? requested === 'input' || requested === 'radio'
        : (original === 'input_number' || original === 'currency' || original === 'percent') && (requested === 'input_number' || requested === 'currency' || requested === 'percent');
    if (!allowed)
        invalidOperation(`Data List field Type '${original ?? ''}' cannot change to '${requested ?? ''}'.`);
}
export function calculatedNativeConfiguredListFieldMetadata(field) {
    const type = n(field).get('Rules')?.get('calculated_result')?.get('type')?.getValue(nativeJsonDomTypes.string);
    const fieldType = type === 'input' || type === 'text' ? 'Text' : type === 'number' || type === 'currency' ? 'Decimal' : type === 'datetime' ? 'Datetime' : type === 'boolean' ? 'Bit'
        : invalidOperation('calculated-column Rules.calculated_result.type must be input, text, number, currency, datetime, or boolean.');
    return { FieldType: fieldType, IsFilter: false, Status: 3 };
}
export function applyNativeConfiguredListFieldMetadata(field) {
    const type = requiredNativeConfiguredListFieldString(field, 'Type'), value = type === 'calculated-column' ? calculatedNativeConfiguredListFieldMetadata(field) : metadata(type);
    const isFilter = type === 'radio' && field.get('Rules')?.get('show_color')?.getValue(nativeJsonDomTypes.boolean) === true ? false : value.IsFilter;
    field.set('FieldType', Val.create(value.FieldType, nativeJsonDomTypes.string, undefined, field.hashContext));
    field.set('IsFilter', Val.create(isFilter, nativeJsonDomTypes.boolean, undefined, field.hashContext));
    field.set('IsSystem', Val.create(field.get('IsSystem')?.getValue(nativeJsonDomTypes.boolean) === true, nativeJsonDomTypes.boolean, undefined, field.hashContext));
    field.set('Status', Val.create(value.Status, nativeJsonDomTypes.int32, undefined, field.hashContext));
}
export function validateNativeConfiguredListFieldConstraints(existingFields, candidate, hashContext) {
    const candidateId = requiredNativeConfiguredListFieldString(candidate, 'FieldID'), candidateType = requiredNativeConfiguredListFieldString(candidate, 'Type');
    const others = [...where(select(where(existingFields, item => item.valueKind === 'Object'), item => parseNativeConfiguredListFieldObject(item, 'existingFields item', hashContext)), item => item.get('FieldID')?.getValue(nativeJsonDomTypes.string) !== candidateId)];
    if (candidateType === 'tag' && any(others, item => item.get('Type')?.getValue(nativeJsonDomTypes.string) === 'tag'))
        invalidOperation("A Data List can contain only one Type 'tag' field.");
    for (const name of ['FieldName', 'InternalName', 'DisplayName']) {
        const value = requiredNativeConfiguredListFieldString(candidate, name);
        if (any(others, item => item.get(name)?.getValue(nativeJsonDomTypes.string) === value))
            invalidOperation(`${name} '${value}' must be unique within the Data List.`);
    }
}
/** Complete Tool-owned normalization; every shared Rules Validator algorithm remains the unique existing implementation. */
export class NativeListFieldRuleConfiguration {
    Primitives;
    Serialization;
    HashContext;
    constructor(Primitives, Serialization, HashContext) {
        this.Primitives = Primitives;
        this.Serialization = Serialization;
        this.HashContext = HashContext;
    }
    NormalizePercent(value, name) {
        let numeric;
        const decimal = value instanceof Val ? value.tryGetValue('System.Decimal') : null;
        if (decimal?.success)
            numeric = decimal.value;
        else {
            const textValue = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
            if (!textValue?.success || isBuilderWhitespace(textValue.value ?? ''))
                argument(`${name} must be a number or a percentage such as '20%'.`, name);
            let trimmed = trimBuilderWhitespace(textValue.value), hasPercentSign = trimmed.endsWith('%');
            if (hasPercentSign)
                trimmed = trimBuilderWhitespace(trimmed.slice(0, -1));
            numeric = this.Primitives.TryParseDecimal(trimmed, 111, 'InvariantCulture') ?? argument(`${name} must be a number or a percentage such as '20%'.`, name);
            if (hasPercentSign || this.Primitives.GreaterThanDecimal(this.Primitives.AbsDecimal(numeric), new NativeJsonDecimalValue(1n)))
                numeric = this.Primitives.DivideDecimal(numeric, new NativeJsonDecimalValue(100n));
        }
        return this.Primitives.GreaterThanDecimal(this.Primitives.AbsDecimal(numeric), new NativeJsonDecimalValue(1n)) ? this.Primitives.DivideDecimal(numeric, new NativeJsonDecimalValue(100n)) : numeric;
    }
    NormalizePercentRule(rules, property) {
        const value = n(rules).get(property);
        if (value === null)
            return;
        rules.set(property, Val.create(this.NormalizePercent(value, 'rules.' + property), nativeJsonDomTypes.decimal, undefined, rules.hashContext));
    }
    NormalizeAutonumberAffix(rules, name) {
        const value = n(rules).get(name), text = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
        if (!text?.success)
            return;
        const result = new Obj(undefined, undefined, rules.hashContext);
        result.set('value', Val.create(text.value, nativeJsonDomTypes.string, undefined, rules.hashContext));
        rules.set(name, result);
    }
    NormalizeDefaultValue(type, value) {
        value = normalizeNativeDataListFieldDefaultValue(type, value, this.Primitives);
        validateNativeDataListFieldDefaultValue(type, value);
        let text;
        if (['organization-picker', 'identity-picker', 'location-picker'].includes(type) && value.valueKind === 'String'
            && isNativeInitialCurrentUserDefault(type, (text = value.getString()) === null ? null : trimBuilderWhitespace(text)))
            return this.Primitives.SerializeDefaultStringToElement('CurrentUser');
        if (type !== 'percent')
            return value;
        const numericValue = Node.parse(value.getRawText(), undefined, {}, this.HashContext) ?? argument('defaultValue cannot be null.', 'value');
        const normalized = this.NormalizePercent(numericValue, 'defaultValue');
        return this.Primitives.SerializeDefaultStringToElement(this.Primitives.FormatInvariantDecimal(normalized));
    }
    NormalizeRequestedRules(type, requestedRules, isCreate) {
        const normalized = n(Node.parse(requestedRules.getRawText(), undefined, {}, this.HashContext)).asObject();
        const result = type === 'calculated-column' ? requestedRules.tryGetProperty('calculated_result') : undefined;
        if (result?.valueKind === 'String' && !isBuilderWhitespace(result.getString() ?? '')) {
            const value = new Obj(undefined, undefined, this.HashContext);
            value.set('type', Val.create(result.getString(), nativeJsonDomTypes.string, undefined, this.HashContext));
            normalized.set('calculated_result', value);
        }
        const calculated = type === 'calculated-column' ? normalized.get('calculated_result') : null;
        if (calculated instanceof Obj && calculated.get('type')?.getValue(nativeJsonDomTypes.string) === 'textarea')
            calculated.set('type', Val.create('text', nativeJsonDomTypes.string, undefined, this.HashContext));
        if (type === 'autonumber') {
            this.NormalizeAutonumberAffix(normalized, 'prefix');
            this.NormalizeAutonumberAffix(normalized, 'suffix');
        }
        if (type === 'radio')
            ensureNativeInitialRadioColorChoices(normalized, this.Primitives);
        if (type === 'file-upload') {
            if (normalized.get('file_types') !== null)
                normalizeNativeDataListFileTypeRestrictions(normalized, this.Primitives);
            else if (isCreate)
                normalized.set('file_typeslimit', Val.create(false, nativeJsonDomTypes.boolean, undefined, this.HashContext));
        }
        if (type === 'lookup')
            normalizeNativeDataListFieldLookupAddition(normalized);
        if (type === 'percent') {
            this.NormalizePercentRule(normalized, 'number_min');
            this.NormalizePercentRule(normalized, 'number_max');
        }
        if (type === 'input_number' || type === 'currency' || type === 'percent')
            normalizeNativeDataListFieldRoundedTo(normalized, this.Primitives);
        if (type === 'input_number' || type === 'currency')
            normalizeNativeDataListFieldDisplayThousandths(normalized);
        if (isCreate && type === 'list')
            normalizeNativeDataListFieldListVariables(normalized, this.Primitives);
        return this.Serialization.SerializeDefaultNodeToElement(normalized);
    }
    NormalizeRules(field, isCreate) {
        const rules = n(field).get('Rules')?.asObject() ?? invalid('Data List field Rules must be a JSON object.');
        field.set('Rules', rules);
        const type = requiredNativeConfiguredListFieldString(field, 'Type');
        if (type === 'input_number' || type === 'currency' || type === 'percent') {
            normalizeNativeDataListFieldRoundedTo(rules, this.Primitives);
            if (rules.get('rounded-to') === null)
                rules.set('rounded-to', Val.create('0', nativeJsonDomTypes.string, undefined, rules.hashContext));
            if (type === 'input_number' || type === 'currency') {
                normalizeNativeDataListFieldDisplayThousandths(rules);
                if (rules.get('displayThousandths') === null)
                    rules.set('displayThousandths', Val.create('0', nativeJsonDomTypes.string, undefined, rules.hashContext));
            }
            return;
        }
        if (isCreate && (type === 'radio' || type === 'checkbox')) {
            if (rules.get('displayStyle') === null)
                rules.set('displayStyle', Val.create('dropdown', nativeJsonDomTypes.string, undefined, rules.hashContext));
            return;
        }
        if (isCreate && type === 'file-upload') {
            if (rules.get('file_types') === null)
                rules.set('file_typeslimit', Val.create(false, nativeJsonDomTypes.boolean, undefined, rules.hashContext));
            return;
        }
        if (type !== 'calculated-column')
            return;
        const result = rules.get('calculated_result');
        if (!(result instanceof Obj))
            return;
        const configured = result.get('attrs'), attrs = configured instanceof Obj ? configured : new Obj(undefined, undefined, rules.hashContext);
        result.set('attrs', attrs);
        const resultType = result.get('type')?.getValue(nativeJsonDomTypes.string);
        if (resultType === 'number' || resultType === 'currency') {
            normalizeNativeDataListFieldRoundedTo(attrs, this.Primitives);
            if (attrs.get('rounded-to') === null)
                attrs.set('rounded-to', Val.create('0', nativeJsonDomTypes.string, undefined, attrs.hashContext));
            normalizeNativeDataListFieldDisplayThousandths(attrs);
            if (attrs.get('displayThousandths') === null)
                attrs.set('displayThousandths', Val.create('0', nativeJsonDomTypes.string, undefined, attrs.hashContext));
        }
    }
    MergeRules(target, changes) {
        for (const [key, value] of n(changes)) {
            const existing = n(target).get(key);
            if (existing instanceof Obj && value instanceof Obj)
                this.MergeRules(existing, value);
            else
                target.set(key, value?.deepClone() ?? null);
        }
    }
}
