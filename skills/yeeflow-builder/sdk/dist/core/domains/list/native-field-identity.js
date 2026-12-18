import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
const maximumIndexes = new Map([['Bigint', 300], ['Text', 300], ['Bit', 50], ['Datetime', 100], ['Decimal', 200]]);
function maximum(fieldType) {
    if (fieldType === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", undefined, 'key');
    const result = maximumIndexes.get(fieldType);
    if (result === undefined)
        throw new NativeJsonValueError('InvalidOperationException', `Unsupported Data List FieldType '${fieldType}'.`);
    return result;
}
/** Complete DataListFieldIdentity.CreateFieldName; the caller supplies the original CLR Int32 value. */
export function createNativeDataListFieldName(fieldType, fieldIndex) {
    const limit = maximum(fieldType);
    if (fieldIndex < 1 || fieldIndex > limit)
        throw new NativeJsonValueError('InvalidOperationException', `Data List FieldType '${fieldType}' allows FieldIndex values from 1 to ${limit}; received ${fieldIndex}.`);
    return `${fieldType}${fieldIndex}`;
}
/** Complete GetNextFieldIndex, checking storage type before enumerating the original lazy identities. */
export function getNextNativeDataListFieldIndex(fields, fieldType) {
    const limit = maximum(fieldType), indexes = new Set(), names = new Set();
    if (fields === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    for (const field of fields) {
        names.add(field.FieldName);
        if (!field.IsSystem && field.FieldType === fieldType && field.FieldIndex > 0)
            indexes.add(field.FieldIndex);
    }
    for (let index = 1; index <= limit; index++) {
        if (!indexes.has(index) && !names.has(createNativeDataListFieldName(fieldType, index)))
            return index;
    }
    throw new NativeJsonValueError('InvalidOperationException', `Data List FieldType '${fieldType}' has reached its maximum of ${limit} fields.`);
}
