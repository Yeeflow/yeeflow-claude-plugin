import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { createCompleteNativeReportTitle, createCompleteNativeReportBackingFields, NativeReportNullReferenceError } from '../report/native-backing-list.js';
import { getNextNativeDataListFieldIndex, createNativeDataListFieldName } from '../list/native-field-identity.js';
import { normalizeNativeDataListFieldRules } from '../../data-list-metadata-json.js';
export function readCompleteNativeFormReportBackingRules(reportField, fieldType, hashContext, normalizeRoundedTo) {
    const rules = reportField.tryGetProperty('Rules');
    if (rules?.valueKind !== 'Object')
        return new NativeJsonElement('{}');
    const sourceType = fieldType === 'textarea' ? reportField.tryGetProperty('Type') : undefined;
    if (sourceType?.valueKind === 'String' && sourceType.getString() === 'list')
        return new NativeJsonElement('{}');
    const normalized = NativeJsonDomNode.parse(rules.getRawText(), undefined, {}, hashContext).asObject();
    if (fieldType !== null && ['input_number', 'currency', 'percent'].includes(fieldType))
        normalizeRoundedTo(normalized);
    if (fieldType === 'currency' && normalized.remove(''))
        normalized.set('displayFormat', NativeJsonDomValue.create('symbol', nativeJsonDomTypes.string));
    if (fieldType === 'organization-picker') {
        const value = normalized.get('treeselect');
        if (normalized.remove('treeselect'))
            normalized.set('metadata-treeselect', value);
    }
    return new NativeJsonElement(normalized.toJsonString('context'), { maxDepth: 224 });
}
export function resolveCompleteNativeFormReportFieldType(type) {
    return ['input_number', 'currency', 'percent'].includes(type ?? '') ? 'Decimal' : ['datepicker', 'time'].includes(type ?? '') ? 'Datetime'
        : type === 'switch' ? 'Bit' : type === 'metadata' ? 'Bigint' : 'Text';
}
/** Complete CreateFields preserves the original strict GetProperty/GetString and lazy output traversal. */
export function createCompleteNativeFormReportFields(settings, existingFields, nextId, hashContext, normalizeRoundedTo, getNextFieldIndex = getNextNativeDataListFieldIndex, createFieldName = createNativeDataListFieldName) {
    const reportFields = [...settings.getProperty('Fields').enumerateArray()];
    let requestTitle = null;
    for (const field of reportFields)
        if (field.getProperty('Key').getString() === 'RequestTitle') {
            requestTitle = field;
            break;
        }
    const existingTitle = existingFields?.find(field => {
        if (field === null)
            throw new NativeReportNullReferenceError();
        return field.FieldName === 'Title';
    });
    const title = existingTitle ? { ...existingTitle,
        DisplayName: requestTitle?.getProperty('Label').getString() ?? existingTitle.DisplayName,
        Rules: normalizeNativeDataListFieldRules(requestTitle ? readCompleteNativeFormReportBackingRules(requestTitle, null, hashContext, normalizeRoundedTo) : existingTitle.Rules) }
        : createCompleteNativeReportTitle(nextId, 'RequestTitle', requestTitle?.getProperty('Label').getString() ?? 'Request title', requestTitle ? readCompleteNativeFormReportBackingRules(requestTitle, null, hashContext, normalizeRoundedTo) : new NativeJsonElement('{}'));
    function* outputFields() {
        for (const field of reportFields) {
            if (field.getProperty('Key').getString() === 'RequestTitle')
                continue;
            const type = field.getProperty('L_Type').getString();
            yield { InternalName: field.getProperty('Key').getString(), DisplayName: field.getProperty('Label').getString(),
                Type: type, FieldType: resolveCompleteNativeFormReportFieldType(type), Rules: readCompleteNativeFormReportBackingRules(field, type, hashContext, normalizeRoundedTo) };
        }
    }
    return createCompleteNativeReportBackingFields(nextId, title, outputFields(), existingFields, getNextFieldIndex, createFieldName);
}
