import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { tryNativeDataListLayoutInt32 } from './native-layout-contract.js';
import { singleNativeDataListField } from './native-default-view-fields.js';
function argument(message, parameter = null) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === null ? '' : ` (Parameter '${parameter}')`), null, parameter);
}
export const nativeRowColorHasMultiple = (rules) => rules.valueKind === 'Object' && rules.tryGetProperty('multiple')?.valueKind === 'True';
export const nativeRowColorIsEncrypted = (rules) => rules.valueKind === 'Object' && rules.tryGetProperty('encrypt')?.valueKind === 'True';
export function nativeRowColorEffectiveType(field) {
    if (field.Type !== 'calculated-column')
        return field.Type;
    const result = field.Rules.valueKind === 'Object' ? field.Rules.tryGetProperty('calculated_result') : undefined;
    const type = result?.valueKind === 'Object' ? result.tryGetProperty('type') : undefined;
    return type?.valueKind === 'String' && !isBuilderWhitespace(type.getString()) ? type.getString() : 'text';
}
export function nativeRowColorAllowedComparisons(field) {
    if (nativeRowColorIsEncrypted(field.Rules))
        return new Set([0, 5, 6, 7]);
    const type = nativeRowColorEffectiveType(field), multiple = nativeRowColorHasMultiple(field.Rules);
    switch (type) {
        case 'text':
        case 'input':
        case 'autonumber': return new Set([0, 5, 6, 7, 8, 9, 17]);
        case 'hyperlink': return new Set([0, 5, 6, 7, 8]);
        case 'select':
        case 'radio':
        case 'metadata': return new Set([0, 5, 6, 7, 9, 17]);
        case 'checkbox': return new Set([6, 7, 9, 17]);
        case 'number':
        case 'input_number':
        case 'percent':
        case 'currency': return new Set([0, 5, 3, 2, 4, 1, 6, 7, 9, 17]);
        case 'date':
        case 'datetime':
        case 'datepicker':
        case 'time': return new Set([0, 5, 3, 2, 4, 1, 6, 7, 16]);
        case 'boolean':
        case 'switch': return new Set([0]);
        case 'mutiple-metadata': return new Set([10, 18, 6, 7]);
        case 'lookup': return new Set(multiple ? [10, 18, 6, 7, 9, 17] : [0, 5, 6, 7, 9, 17]);
        case 'identity-picker': return new Set(multiple ? [10, 18, 12, 6, 7, 9, 17] : [0, 5, 11, 6, 7, 9, 17]);
        case 'cost-center-picker':
        case 'organization-picker': if (multiple)
            return new Set([10, 18, 6, 7, 9, 17]);
        case 'location-picker': return new Set([0, 6, 7, 9, 17]);
        case 'tag': return new Set([9, 10]);
        default: return new Set([0, 5, 3, 2, 4, 1, 6, 7]);
    }
}
export function requiredNativeRowColorString(source, property, name) {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()) ? trimBuilderWhitespace(value.getString()) : argument(`${name} is required.`, name);
}
export function optionalNativeRowColorId(source) {
    const value = source.tryGetProperty('id');
    if (value === undefined || value.valueKind === 'Null' || value.valueKind === 'Undefined')
        return null;
    const id = value.valueKind === 'String' ? parseNativeGuid(value.getString()) : null;
    return id ?? argument('rowColors[].id must be a UUID when supplied.');
}
export const isNativeRowColorHex = (value) => value.length === 7 && value[0] === '#' && !/[^0-9a-fA-F]/.test(value.slice(1));
export function normalizeNativeRowColorCondition(condition, fields, hashContext) {
    if (condition.valueKind !== 'Object')
        argument('rowColors[].conditions entries must be objects.');
    const name = requiredNativeRowColorString(condition, 'fieldName', 'rowColors[].conditions[].fieldName');
    const field = singleNativeDataListField(fields, item => item.FieldName === name) ?? argument(`Row-color condition references unknown FieldName '${name}'.`);
    const compareValue = condition.tryGetProperty('compare'), compare = compareValue?.valueKind === 'Number' ? tryNativeDataListLayoutInt32(compareValue) : null;
    if (compare === null)
        argument('rowColors[].conditions[].compare must be an integer.');
    const allowed = nativeRowColorAllowedComparisons(field);
    if (!allowed.has(compare))
        argument(`Compare ${compare} is not supported for field '${field.FieldName ?? ''}' of Type '${field.Type ?? ''}'. Allowed comparisons: ${[...allowed].sort((a, b) => a - b).join(', ')}.`);
    const omitsValue = [6, 7, 11, 12].includes(compare), value = condition.tryGetProperty('value'), hasValue = value !== undefined && value.valueKind !== 'Null' && value.valueKind !== 'Undefined';
    if (omitsValue && hasValue)
        argument(`Compare ${compare} for field '${field.FieldName ?? ''}' must omit value.`);
    if (!omitsValue && !hasValue)
        argument(`Compare ${compare} for field '${field.FieldName ?? ''}' requires value.`);
    if (compare === 16 && value?.valueKind !== 'Object')
        argument(`Compare 16 (Between) for field '${field.FieldName ?? ''}' requires an object value.`);
    const rule = new NativeJsonDomObject(undefined, undefined, hashContext);
    rule.set('FieldName', NativeJsonDomValue.create(field.FieldName, nativeJsonDomTypes.string));
    rule.set('Compare', NativeJsonDomValue.create(compare, nativeJsonDomTypes.int32));
    if (hasValue)
        rule.set('Value', compare === 16 ? NativeJsonDomNode.parse(value.getRawText(), undefined, {}, hashContext)
            : NativeJsonDomValue.create(value.valueKind === 'String' ? value.getString() : value.getRawText(), nativeJsonDomTypes.string));
    return rule;
}
/** Entire original normalization; Guid allocation happens before condition normalization, as in Source. */
export function normalizeNativeRowColors(rowColors, fields, newGuidString, hashContext) {
    const ids = new Set(), result = new NativeJsonDomArray([], undefined, hashContext);
    for (const item of rowColors.enumerateArray()) {
        if (item.valueKind !== 'Object')
            argument('rowColors entries must be objects.', 'rowColors');
        const color = requiredNativeRowColorString(item, 'color', 'rowColors[].color');
        if (!isNativeRowColorHex(color))
            argument('rowColors[].color must use #RRGGBB format.', 'rowColors');
        const conditions = item.tryGetProperty('conditions');
        if (conditions?.valueKind !== 'Array' || conditions.getArrayLength() === 0)
            argument('rowColors[].conditions must be a non-empty array.', 'rowColors');
        const id = optionalNativeRowColorId(item) ?? newGuidString(), key = ordinalIgnoreCaseKey(id);
        if (ids.has(key))
            argument('rowColors[].id values must be unique UUIDs.', 'rowColors');
        ids.add(key);
        const rules = new NativeJsonDomArray([], undefined, hashContext);
        for (const condition of conditions.enumerateArray())
            rules.add(normalizeNativeRowColorCondition(condition, fields, hashContext));
        const row = new NativeJsonDomObject(undefined, undefined, hashContext);
        row.set('c', NativeJsonDomValue.create(color, nativeJsonDomTypes.string));
        row.set('r', rules);
        row.set('id', NativeJsonDomValue.create(id, nativeJsonDomTypes.string));
        result.add(row);
    }
    return result;
}
