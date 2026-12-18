import { NativeJsonElement } from '../../native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject, nativeListEnumerable } from './native-definition-projection.js';
export const nativeLibraryDefaultFieldsSamplePath = 'samples/datalist/listinfo/library-list-system-fields.json';
export function singleNativeDataListField(fields, predicate, required = false) {
    let result = null;
    for (const value of nativeListEnumerable(fields)) {
        const field = nativeListObject(value);
        if (!predicate(field))
            continue;
        if (result !== null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
        result = field;
    }
    if (result === null && required)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
    return result;
}
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
export function selectNativeDataListDefaultViewFields(listType, fields, businessFields, requested = null) {
    if (requested !== null) {
        if (requested.length === 0 || requested.some(value => isBuilderWhitespace(value ?? '')) || new Set(requested).size !== requested.length)
            argument('defaultViewFields must contain non-empty, unique InternalName values.');
        return requested.map(name => singleNativeDataListField(fields, field => field.InternalName === name)
            ?? argument(`defaultViewFields references unknown InternalName '${name}'.`));
    }
    const candidates = [...nativeListEnumerable(businessFields)].filter(value => { const field = nativeListObject(value); return !field.IsSystem && field.Type !== 'richtext' && field.Type !== 'list'; });
    const fallback = listType === 16 ? ['Title', 'Text4', 'Bigint2', 'ModifiedBy', 'Modified'] : ['Title'];
    if (candidates.length === 0)
        return fallback.map(name => singleNativeDataListField(fields, field => field.FieldName === name) ?? argument(`Default view requires field '${name}'.`));
    if (candidates.length > (listType === 16 ? 8 : 10))
        argument('Too many default view candidates. Supply the exact ordered columns from the approved plan; do not silently truncate or choose again.');
    return listType === 16 ? [singleNativeDataListField(fields, field => field.InternalName === 'Title', true), singleNativeDataListField(fields, field => field.InternalName === 'FileInfo', true), ...candidates.map(nativeListObject)] : candidates.map(nativeListObject);
}
export function nativeDataListBusinessFields(fields, libraryFields) {
    return [...nativeListEnumerable(fields)].filter(value => {
        const field = nativeListObject(value);
        return !field.IsSystem && ![...nativeListEnumerable(libraryFields)].some(value => { const builtIn = nativeListObject(value); return builtIn.FieldName === field.FieldName && builtIn.InternalName === field.InternalName; });
    }).map(nativeListObject);
}
export function nativeDataListDefaultMobilePosition(fields, index) {
    const field = nativeListObject(fields[index]);
    if (field.Type === 'icon-upload' && !fields.slice(0, index).some(value => nativeListObject(value).Type === 'icon-upload'))
        return 1;
    const hasTitle = fields.some(value => nativeListObject(value).FieldName === 'Title');
    if (field.FieldName === 'Title')
        return 2;
    return !hasTitle && field.Type !== 'icon-upload' && !fields.slice(0, index).some(value => nativeListObject(value).Type !== 'icon-upload') ? 2 : 0;
}
const columnType = { kind: 'object', name: 'DataListDefaultViewFields.Column', members: [
        ...['DisplayName', 'FieldName', 'FieldID'].map(name => ({ name, type: nativeJsonDomTypes.string.jsonType })),
        { name: 'Show', type: { kind: 'boolean' } }, { name: 'Order', type: { kind: 'int32' } }, { name: 'Type', type: { kind: 'string' } }, { name: 'Mobile', type: { kind: 'int32' } },
    ] };
export function nativeDataListDefaultViewColumns(fields) {
    const rows = [...nativeListEnumerable(fields)].map((value, index) => {
        const field = nativeListObject(value);
        return {
            DisplayName: field.DisplayName, FieldName: field.FieldName, FieldID: field.FieldId, Show: true, Order: index + 1, Type: field.Type,
            Mobile: nativeDataListDefaultMobilePosition(nativeListObject(fields), index),
        };
    });
    return new NativeJsonElement(serializeNativeJson(rows, { kind: 'array', element: columnType }, 'default'));
}
/** Complete original trusted DataListViewDescriptors.Create/Bind, using the one native JsonObject implementation. */
export function bindNativeDataListViewDescriptor(descriptor, field, query) {
    const definition = nativeListObject(field);
    descriptor.set('FieldName', NativeJsonDomValue.create(definition.FieldName, nativeJsonDomTypes.string));
    descriptor.set(query ? 'ID' : 'FieldID', NativeJsonDomValue.create(definition.FieldId, nativeJsonDomTypes.string));
    descriptor.set('Type', NativeJsonDomValue.create(definition.Type, nativeJsonDomTypes.string));
}
export function createNativeDataListViewDescriptor(field, query, hashContext) {
    const descriptor = new NativeJsonDomObject(undefined, undefined, hashContext);
    bindNativeDataListViewDescriptor(descriptor, field, query);
    descriptor.set(query ? 'Name' : 'DisplayName', NativeJsonDomValue.create(nativeListObject(field).DisplayName, nativeJsonDomTypes.string));
    return descriptor;
}
