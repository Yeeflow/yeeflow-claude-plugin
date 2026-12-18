import { NativeJsonDomObject, NativeJsonDomValue } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { singleNativeDataListField } from './native-default-view-fields.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
export function resolveNativeDataListLayoutFieldName(fieldName, fields, allowInternalName = true) {
    const field = singleNativeDataListField(fields, candidate => candidate.FieldName === fieldName);
    if (field !== null)
        return field;
    const internal = allowInternalName ? singleNativeDataListField(fields, candidate => candidate.InternalName === fieldName) : null;
    return internal ?? argument(`Field reference '${fieldName ?? ''}' does not match a FieldName or InternalName in the current Data List.`);
}
/** Complete original DataListFieldReferences.Resolve: no invented trimming or multi-key search precedence. */
export function resolveNativeDataListLayoutField(value, fields) {
    if (value instanceof NativeJsonDomValue) {
        const scalar = value.tryGetValue('System.String');
        if (scalar.success)
            return resolveNativeDataListLayoutFieldName(scalar.value, fields);
    }
    if (!(value instanceof NativeJsonDomObject))
        argument('A layout field reference must be a FieldName string or field descriptor object.');
    const fieldName = value.get('FieldName')?.getValue('System.String'), fieldId = value.get('FieldID')?.getValue('System.String'), displayName = value.get('DisplayName')?.getValue('System.String');
    const field = !isBuilderWhitespace(fieldName ?? '') ? singleNativeDataListField(fields, item => item.FieldName === fieldName)
        : !isBuilderWhitespace(fieldId ?? '') ? singleNativeDataListField(fields, item => item.FieldId === fieldId)
            : !isBuilderWhitespace(displayName ?? '') ? singleNativeDataListField(fields, item => item.DisplayName === displayName) : null;
    if (field === null)
        argument('Field descriptor must identify an existing field by FieldName, FieldID, or DisplayName.');
    if (!isBuilderWhitespace(fieldName ?? '') && field.FieldName !== fieldName || !isBuilderWhitespace(fieldId ?? '') && field.FieldId !== fieldId
        || !isBuilderWhitespace(displayName ?? '') && field.DisplayName !== displayName)
        argument('Field descriptor properties must refer to the same existing field.');
    return field;
}
