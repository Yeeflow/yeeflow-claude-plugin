import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeDataListFieldDefinitionJsonType, normalizeNativeDataListFieldDefinition } from './native-field-definition.js';
import { nativeDataListInfoDefinitionJsonType, normalizeNativeDataListInfoDefinition } from './native-info-definition.js';
const string = { kind: 'string' }, int32 = { kind: 'int32' };
const array = (element) => ({ kind: 'array', element });
const object = (name, members, constructorParameters = false) => ({
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, members, constructorParameters,
});
const form = object('AIDataListFormContextReference', [
    { name: 'LayoutId', jsonName: 'layoutId', type: string }, { name: 'Title', jsonName: 'title', type: string },
], true);
const view = { ...form, name: 'Akmii.AIBuilder.Engine.Context.AIDataListViewContextReference' };
const publicForm = object('AIDataListPublicFormContextReference', [
    { name: 'Id', jsonName: 'id', type: string }, { name: 'Name', jsonName: 'name', type: string },
], true);
const notification = object('AIDataListNotificationContextReference', [
    { name: 'Id', jsonName: 'id', type: string }, { name: 'Title', jsonName: 'title', type: string },
    { name: 'Type', jsonName: 'type', type: int32 }, { name: 'Status', jsonName: 'status', type: int32 },
], true);
const workflow = object('AIDataListWorkflowContextReference', [
    { name: 'Id', jsonName: 'id', type: string, ignore: 'null' },
    { name: 'Key', jsonName: 'key', type: string }, { name: 'Name', jsonName: 'name', type: string },
    { name: 'Triggers', jsonName: 'triggers', type: array(notification) },
    { name: 'MappingIds', jsonName: 'mappingIds', type: array(string), defaultValue: [], constructorParameter: false },
], true);
const frame = object('AIListAgentContextFrame', [
    { name: 'ListInfo', jsonName: 'listInfo', type: nativeDataListInfoDefinitionJsonType, required: true },
    { name: 'Fields', jsonName: 'fields', type: array(nativeDataListFieldDefinitionJsonType), defaultValue: [] },
    { name: 'Forms', jsonName: 'forms', type: array(form), defaultValue: [] },
    { name: 'Views', jsonName: 'views', type: array(view), defaultValue: [] },
    { name: 'PublicForms', jsonName: 'publicForms', type: array(publicForm), defaultValue: [] },
    { name: 'Notifications', jsonName: 'notifications', type: array(notification), defaultValue: [] },
    { name: 'Workflows', jsonName: 'workflows', type: array(workflow), defaultValue: [] },
]);
export { frame as nativeListAgentContextFrameJsonType };
export function readNativeListAgentContextFrame(text) {
    const value = deserializeNativeJson(text, frame, 'context');
    if (value)
        normalizeNativeDataListInfoDefinition(value.ListInfo);
    if (value?.Fields)
        for (const field of value.Fields)
            normalizeNativeDataListFieldDefinition(field);
    return value;
}
export function writeNativeListAgentContextFrame(value) {
    return serializeNativeJson(value, frame, 'context');
}
