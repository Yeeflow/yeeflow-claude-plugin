import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
function firstNonEmptyString(source, ...names) {
    for (const name of names) {
        const value = source.tryGetProperty(name);
        if (value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
            return trimBuilderWhitespace(value.getString());
    }
    return null;
}
function tryReadTrustedSelection(intent) {
    let field = new NativeJsonElement(), aggregation = null;
    if (intent.valueKind !== 'Object')
        return { field, aggregation, success: false };
    const topLevelField = intent.tryGetProperty('field') ?? intent.tryGetProperty('valueField'), hasTopLevelField = topLevelField?.valueKind === 'Object';
    const aggregationValue = intent.tryGetProperty('aggregation');
    if (aggregationValue?.valueKind === 'String') {
        field = hasTopLevelField ? topLevelField : new NativeJsonElement();
        aggregation = aggregationValue.getString();
    }
    else if (aggregationValue?.valueKind === 'Object') {
        aggregation = firstNonEmptyString(aggregationValue, 'function', 'aggregation');
        const nestedField = aggregationValue.tryGetProperty('field');
        if (nestedField?.valueKind === 'Object')
            field = nestedField;
        else if (hasTopLevelField)
            field = topLevelField;
    }
    return { field, aggregation, success: field.valueKind === 'Object' && aggregation !== null && !isBuilderWhitespace(aggregation) };
}
function normalizeAggregation(aggregation, text) {
    switch (text.ToLowerInvariant(trimBuilderWhitespace(aggregation))) {
        case 'count': return 'count';
        case 'countdistinct':
        case 'count_distinct':
        case 'distinctcount':
        case 'distinct-count': return 'countDistinct';
        case 'sum':
        case 'total': return 'sum';
        case 'average':
        case 'avg':
        case 'mean': return 'avg';
        case 'max':
        case 'maximum': return 'max';
        case 'min':
        case 'minimum': return 'min';
        default: throw new NativeChildRuntimeError('ArgumentException', `Unsupported trusted analytics aggregation '${aggregation}'. (Parameter 'aggregation')`, null, 'aggregation');
    }
}
/** Full DashboardAnalyticsIntentSupport.ApplyTrustedFieldMeasure and its complete selection/aggregation helpers. */
export function applyNativeDashboardTrustedFieldMeasure(target, intent, text, preserveExplicitValues = false) {
    if (preserveExplicitValues) {
        const values = n(target).get('values');
        if (values instanceof ArrayNode && values.count > 0)
            return;
    }
    const selection = tryReadTrustedSelection(intent);
    if (!selection.success)
        return;
    const fieldName = firstNonEmptyString(selection.field, 'FieldName', 'fieldName', 'fieldId', 'id', 'InternalName', 'internalName');
    if (fieldName === null || selection.aggregation === null)
        return;
    const field = new ObjectNode([['field', Value.create(fieldName, nativeJsonDomTypes.string, undefined, text.Hash)],
        ['aggregation', Value.create(normalizeAggregation(selection.aggregation, text), nativeJsonDomTypes.string, undefined, text.Hash)]], undefined, text.Hash);
    n(target).set('values', new ArrayNode([field], undefined, text.Hash));
}
/** Full original ApplyTrustedSort, including first present property semantics and original rejection boundaries. */
export function applyNativeDashboardTrustedSort(target, intent, text) {
    const sort = intent.tryGetProperty('sort');
    if (sort === undefined)
        return;
    if (sort.valueKind === 'String') {
        const value = Value.create(sort.getString(), nativeJsonDomTypes.string, undefined, text.Hash);
        n(target).set('sort', value);
        return;
    }
    if (sort.valueKind !== 'Object')
        return;
    const by = firstNonEmptyString(sort, 'by'), direction = firstNonEmptyString(sort, 'direction');
    if (by === null || direction === null)
        return;
    let normalizedDirection;
    switch (text.ToLowerInvariant(direction)) {
        case 'asc':
        case 'ascending':
            normalizedDirection = 'Ascending';
            break;
        case 'desc':
        case 'descending':
            normalizedDirection = 'Descending';
            break;
        default: throw new NativeChildRuntimeError('ArgumentException', 'Dashboard analytics sort.direction must be asc or desc.');
    }
    let normalizedBy;
    switch (text.ToLowerInvariant(by)) {
        case 'category':
        case 'time':
            normalizedBy = 'category';
            break;
        case 'sub-category':
        case 'subcategory':
            normalizedBy = 'subCategory';
            break;
        case 'value':
            normalizedBy = 'value';
            break;
        default: throw new NativeChildRuntimeError('ArgumentException', 'Dashboard analytics sort.by must be category, time, sub-category, or value.');
    }
    const value = Value.create(normalizedBy + normalizedDirection, nativeJsonDomTypes.string, undefined, text.Hash);
    n(target).set('sort', value);
}
