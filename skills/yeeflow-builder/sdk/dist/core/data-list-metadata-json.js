import { deserializeNativeJson, serializeNativeJson } from './native-json-serializer.js';
import { NativeJsonElement } from './native-json-element.js';
import { NativeJsonDateTimeOffsetValue } from '../contracts/native-json-date-time-offset-value.js';
import { NativeJsonDecimalValue } from '../contracts/native-json-decimal-value.js';
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, int32 = { kind: 'int32' }, element = { kind: 'json-element' }, nullableElement = { kind: 'json-element', nullable: true };
const object = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.' + name, constructorParameters: true, members });
const member = (name, type) => ({ name, type });
const array = (element) => ({ kind: 'array', element });
const field = object('DataListFieldMetadata', [
    member('FieldID', string),
    member('FieldName', string),
    member('InternalName', string),
    member('Type', string),
    member('DisplayName', string),
    member('IsUnique', boolean),
    member('IsSystem', boolean),
    member('ReadOnly', boolean),
    { ...member('Rules', element), defaultValue: new NativeJsonElement('{}') },
    { ...member('DefaultValue', nullableElement), ignore: 'null', constructorParameter: false }
]);
const view = object('DataListViewIndexEntry', [
    member('LayoutId', string),
    member('Title', string),
    member('IsDefault', boolean),
    member('Url', string),
    { ...member('Type', int32), constructorParameter: false }
]);
const form = object('DataListFormIndexEntry', [
    member('LayoutId', string),
    member('Title', string)
]);
const notification = object('DataListNotificationIndexEntry', [
    member('NotificationId', string),
    member('Title', string),
    member('MappingId', string),
    { ...member('Type', int32), constructorParameter: false },
    { ...member('SendType', int32), constructorParameter: false },
    { ...member('Status', int32), constructorParameter: false }
]);
const workflow = object('DataListWorkflowIndexEntry', [
    member('MappingId', string),
    member('WorkflowId', string),
    member('WorkflowKey', string),
    member('Title', string)
]);
const publicForm = object('DataListPublicFormIndexEntry', [
    member('PublicFormId', string),
    member('Name', string)
]);
const index = object('DataListObjectIndex', [
    member('Views', array(view)),
    member('Forms', array(form)),
    member('Notifications', array(notification)),
    member('Workflows', array(workflow)),
    member('PublicForms', array(publicForm))
]);
const metadata = object('DataListMetadata', [
    member('AppId', int32),
    member('ListSetId', string),
    member('ListId', string),
    member('Title', string),
    member('Type', int32),
    member('TypeName', string),
    member('ReadOnly', boolean),
    member('Fields', array(field)),
    { ...member('ObjectIndex', index), ignore: 'null', constructorParameter: false },
    { ...member('LayoutView', nullableElement), constructorParameter: false },
    { ...member('IsVerRecord', boolean), constructorParameter: false }
]);
export const nativeDataListMetadataJsonTypes = { DataListMetadata: metadata, DataListFieldMetadata: field, DataListObjectIndex: index, DataListViewIndexEntry: view, DataListFormIndexEntry: form, DataListNotificationIndexEntry: notification, DataListWorkflowIndexEntry: workflow, DataListPublicFormIndexEntry: publicForm };
const emptyFieldRules = new NativeJsonElement('{}');
/** DataListFieldRulesJson.Normalize retains every non-null raw value, including strings and duplicate properties. */
export function normalizeNativeDataListFieldRules(rules) {
    return rules.valueKind === 'Undefined' || rules.valueKind === 'Null' ? emptyFieldRules : rules;
}
function normalizeFieldRules(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || value instanceof NativeJsonElement
        || value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue || value instanceof Map)
        return value;
    if (!(value.Rules instanceof NativeJsonElement))
        return value;
    let rules = normalizeNativeDataListFieldRules(value.Rules);
    // One backing value implements the record's getter/init behavior. Do not mutate caller-owned DTOs during writing.
    return Object.defineProperty({ ...value }, 'Rules', { enumerable: true,
        get: () => rules,
        set: (next) => { rules = normalizeNativeDataListFieldRules(next); } });
}
function normalizeRules(value, type) {
    if (type === 'DataListFieldMetadata')
        return normalizeFieldRules(value);
    if (type !== 'DataListMetadata' || !value || typeof value !== 'object' || Array.isArray(value) || value instanceof NativeJsonElement
        || value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue || value instanceof Map)
        return value;
    return Array.isArray(value.Fields) ? { ...value, Fields: value.Fields.map(normalizeFieldRules) } : value;
}
/** The actual field init setter maps only Null/Undefined JsonElement Rules to its empty object. */
export function deserializeNativeDataListJson(text, type, options = 'context') {
    return normalizeRules(deserializeNativeJson(text, nativeDataListMetadataJsonTypes[type], options), type);
}
export function serializeNativeDataListJson(value, type, options = 'context') {
    return serializeNativeJson(normalizeRules(value, type), nativeDataListMetadataJsonTypes[type], options);
}
export function readNativeDataListMetadata(text, options = 'context') { return deserializeNativeDataListJson(text, 'DataListMetadata', options); }
export function writeNativeDataListMetadata(value, options = 'context') { return serializeNativeDataListJson(value, 'DataListMetadata', options); }
