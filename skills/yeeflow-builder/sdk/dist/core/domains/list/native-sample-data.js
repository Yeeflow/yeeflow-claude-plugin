import { nativeListObject as n } from './native-definition-projection.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
export const nativeDefaultSampleDataItems = 10, nativeMaxSampleDataItems = 50;
export function nativeSampleRuleIsTrue(field, name) { return field.Rules.valueKind === 'Object' && field.Rules.tryGetProperty(name)?.valueKind === 'True'; }
export function isWritableNativeSampleField(field) {
    return (!field.IsSystem || field.FieldName === 'Title') && field.Type !== 'autonumber' && field.Type !== 'calculated-column' && !nativeSampleRuleIsTrue(field, 'readonly');
}
export function isNumericNativeSampleField(field) { return ['input_number', 'currency', 'percent', 'rate'].includes(field.Type ?? ''); }
/** Entire original advisory validator; the first warning never modifies or rejects the retained sample records. */
export class NativeDataListSampleDataValidator {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    GetWarnings(definition) { const warning = this.GetFirstWarning(definition); return warning === null ? [] : [warning]; }
    GetFirstWarning(definition) {
        const value = n(definition);
        if (value.Items === null || value.Items.size === 0)
            return null;
        if (value.Fields === null)
            return 'fields must be an array.';
        const fields = new Map();
        for (const field of value.Fields) {
            if (field === null || isBuilderWhitespace(field.FieldName ?? ''))
                return 'Every sample-data field must have a non-empty FieldName.';
            if (fields.has(field.FieldName))
                return `Duplicate FieldName '${field.FieldName ?? ''}'.`;
            fields.set(field.FieldName, field);
        }
        const unique = new Map([...fields.values()].filter(field => field.IsUnique).map(field => [field.FieldName, new Set()]));
        for (const [id, row] of value.Items) {
            if (id <= 0n)
                return 'Sample record IDs must be positive.';
            if (row === null || row.size === 0)
                return `items[${id}] has no field values.`;
            for (const [name, text] of row) {
                if (text === null)
                    return `items[${id}].${name} is null.`;
                const field = fields.get(name);
                if (field === undefined)
                    return `items[${id}].${name} must use an exact existing FieldName.`;
                if (!isWritableNativeSampleField(field))
                    return `items[${id}].${name} is generated or read-only and should be omitted.`;
                const warning = this.GetValueWarning(field, text, `items[${id}].${name}`);
                if (warning !== null)
                    return warning;
                if (field.IsUnique && !isBuilderWhitespace(text)) {
                    const key = ordinalIgnoreCaseKey(this.UniqueKey(field, text)), seen = n(unique.get(name));
                    if (seen.has(key))
                        return `items[${id}].${name} duplicates a unique field value in this batch.`;
                    seen.add(key);
                }
            }
            for (const field of fields.values())
                if (isWritableNativeSampleField(field) && nativeSampleRuleIsTrue(field, 'required') && isBuilderWhitespace(row.get(field.FieldName) ?? ''))
                    return `items[${id}].${field.FieldName ?? ''} is required.`;
        }
        return null;
    }
    UniqueKey(field, value) {
        const number = isNumericNativeSampleField(field) ? this.Primitives.TryParseDecimal(value, 167, 'InvariantCulture') : null;
        return number !== null ? this.Primitives.DecimalToString(number, 'G29', 'InvariantCulture') : field.Type === 'switch' ? this.Primitives.ToLowerInvariant(value) : value;
    }
    GetValueWarning(field, value, path) {
        if (!['input', 'textarea', 'richtext', 'radio', 'input_number', 'currency', 'percent', 'rate', 'switch', 'datepicker', 'time'].includes(field.Type ?? ''))
            return `${path}: sample values for '${field.Type ?? ''}' cannot be verified by Engine and are retained as supplied.`;
        if (isBuilderWhitespace(value))
            return null;
        if (isNumericNativeSampleField(field) && this.Primitives.TryParseDecimal(value, 167, 'InvariantCulture') === null)
            return `${path} must be an invariant numeric string without grouping separators.`;
        if (field.Type === 'switch' && value !== 'true' && value !== 'false')
            return `${path} must be 'true' or 'false'.`;
        if (field.Type === 'datepicker' && this.Primitives.TryParseDateTimeOffsetExact(value, ['yyyy-MM-dd', 'yyyy-MM-dd HH:mm:ss', "yyyy-MM-dd'T'HH:mm:ssK", "yyyy-MM-dd'T'HH:mm:ss.FFFFFFFK"], 'InvariantCulture', 64) === null)
            return `${path} must be an ISO date or date-time string.`;
        if (field.Type === 'time' && this.Primitives.TryParseTimeOnlyExact(value, ['HH:mm', 'HH:mm:ss'], 'InvariantCulture', 0) === null)
            return `${path} must be HH:mm or HH:mm:ss.`;
        if (field.Type === 'radio') {
            const choices = field.Rules.valueKind === 'Object' ? field.Rules.tryGetProperty('choices') : undefined;
            if (choices?.valueKind !== 'Array' || ![...choices.enumerateArray()].some(choice => choice.valueKind === 'String' && choice.getString() === value))
                return `${path} must match one of Rules.choices exactly.`;
        }
        return null;
    }
}
