import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
export function createNativeDataListDefinition(ListInfo, values = {}) {
    return { AdditionalProperties: new Map(), Items: new Map(), ListInfo, Fields: [], Layouts: [], Forms: [],
        Notifications: [], ListFlowMappings: [], Workflows: [], PublicForms: [], ...values };
}
/** Original IJsonOnDeserialized callback. Full deserialization is supplied by the actual whole-record Context codec. */
export function readNativeDataListDefinition(json, codec) {
    const value = codec.deserialize(json);
    if (value !== null)
        value.AdditionalProperties.delete('permissions');
    return value;
}
const string = { kind: 'string' }, int32 = { kind: 'int32' }, long = { kind: 'int64', longString: true }, element = { kind: 'json-element' };
const object = (name, members) => ({
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, constructorParameters: false,
    extensionData: 'AdditionalProperties', members,
});
export const nativeListRemindRuleInfoJsonType = object('ListRemindRuleInfo', [
    { name: 'ID', jsonName: 'ID', type: long },
    { name: 'CategoryID', jsonName: 'CategoryID', type: { ...long, nullable: true }, ignore: 'null' },
    { name: 'Title', jsonName: 'Title', type: string, defaultValue: '' },
    { name: 'SendType', jsonName: 'SendType', type: int32, defaultValue: 1 },
    { name: 'Type', jsonName: 'Type', type: int32, defaultValue: 1 },
    ...['From', 'Subject', 'Content'].map(name => ({ name, jsonName: name, type: string, defaultValue: '' })),
    { name: 'Rules', jsonName: 'Rules', type: element },
    { name: 'Receiver', jsonName: 'Receiver', type: element, ignore: 'default' },
    { name: 'Status', jsonName: 'Status', type: int32 },
]);
export const nativeListFlowMappingInfoJsonType = object('ListFlowMappingInfo', [
    { name: 'ID', jsonName: 'ID', type: long },
    ...['Setting', 'Title', 'Description', 'DefKey', 'Ext1', 'Ext2', 'Ext3'].map(name => ({ name, jsonName: name, type: string, defaultValue: '' })),
]);
export const nativeDataListPublicFormInfoJsonType = object('DataListPublicFormInfo', [
    { name: 'ID', jsonName: 'ID', type: long }, { name: 'Type', jsonName: 'Type', type: int32 },
    ...['Name', 'Desc'].map(name => ({ name, jsonName: name, type: string, defaultValue: '' })),
    { name: 'Ext', jsonName: 'Ext', type: element, defaultValue: new NativeJsonElement('{}') },
    { name: 'Status', jsonName: 'Status', type: int32 },
    { name: 'Resource', jsonName: 'Resource', type: element, defaultValue: new NativeJsonElement('{}') },
]);
const ownedTypes = { ListRemindRuleInfo: nativeListRemindRuleInfoJsonType, ListFlowMappingInfo: nativeListFlowMappingInfoJsonType, DataListPublicFormInfo: nativeDataListPublicFormInfoJsonType };
export function readNativeListOwnedJson(json, type) {
    const value = deserializeNativeJson(json, ownedTypes[type], 'context');
    if (value)
        value.AdditionalProperties ??= new Map();
    return value;
}
export function writeNativeListOwnedJson(value, type) {
    return serializeNativeJson(value, ownedTypes[type], 'context');
}
export var NativeDataListObjectWriteMode;
(function (NativeDataListObjectWriteMode) {
    NativeDataListObjectWriteMode[NativeDataListObjectWriteMode["Create"] = 0] = "Create";
    NativeDataListObjectWriteMode[NativeDataListObjectWriteMode["Update"] = 1] = "Update";
    NativeDataListObjectWriteMode[NativeDataListObjectWriteMode["Delete"] = 2] = "Delete";
})(NativeDataListObjectWriteMode || (NativeDataListObjectWriteMode = {}));
export var NativeDataListObjectKind;
(function (NativeDataListObjectKind) {
    NativeDataListObjectKind[NativeDataListObjectKind["ListInfo"] = 0] = "ListInfo";
    NativeDataListObjectKind[NativeDataListObjectKind["Fields"] = 1] = "Fields";
    NativeDataListObjectKind[NativeDataListObjectKind["View"] = 2] = "View";
    NativeDataListObjectKind[NativeDataListObjectKind["Form"] = 3] = "Form";
    NativeDataListObjectKind[NativeDataListObjectKind["Notification"] = 4] = "Notification";
    NativeDataListObjectKind[NativeDataListObjectKind["WorkflowBundle"] = 5] = "WorkflowBundle";
    NativeDataListObjectKind[NativeDataListObjectKind["PublicForm"] = 6] = "PublicForm";
    NativeDataListObjectKind[NativeDataListObjectKind["SampleRecords"] = 7] = "SampleRecords";
})(NativeDataListObjectKind || (NativeDataListObjectKind = {}));
export const nativeDataListExecutionResultArtifactType = 'datalist.execution-result';
export const createNativeDataListSavedObject = (Kind, ObjectId, Mode = NativeDataListObjectWriteMode.Update) => ({ Kind, ObjectId, Mode });
/** Original record equality used by deletion receipt reconciliation. */
export function nativeDataListSavedObjectEquals(left, right) {
    return left === right || left !== null && right !== null && left.Kind === right.Kind && left.ObjectId === right.ObjectId && left.Mode === right.Mode;
}
