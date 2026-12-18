import { deserializeNativeJson, serializeNativeJson, NativeJsonDictionary } from '../../native-json-serializer.js';
const prefix = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.AkAgent.AkAgentAccessAppResourcesSettings+';
const extension = { extensionData: 'AdditionalProperties', extensionDataDefault: new NativeJsonDictionary({ kind: 'json-element' }) };
const application = { kind: 'object', name: prefix + 'AccessApplication', members: [
        { name: 'WorkspaceID', type: { kind: 'string' }, required: true },
        { name: 'AppID', type: { kind: 'int32' }, required: true, numberHandling: 1 },
        { name: 'ListSetID', type: { kind: 'string' }, required: true }, { name: 'Value', type: { kind: 'string' } },
    ] };
const permissions = { kind: 'object', name: prefix + 'AccessResourcePermissions', ...extension, members: [
        { name: 'Permissions', jsonName: 'permissions', type: { kind: 'int32' }, required: true },
    ] };
const item = { kind: 'object', name: prefix + 'AccessResourceItem', ...extension, members: [
        { name: 'Id', jsonName: 'id', type: { kind: 'string' }, required: true },
        { name: 'Permissions', jsonName: 'permissions', type: { kind: 'int32' }, required: true },
    ] };
const config = { kind: 'object', name: prefix + 'AccessResourceConfig', ...extension, members: [
        { name: 'All', jsonName: 'all', type: permissions, ignore: 'null' },
        { name: 'Items', jsonName: 'items', type: { kind: 'array', element: item }, ignore: 'null' },
    ] };
const resources = { kind: 'dictionary', value: config };
export const nativeAccessResourcesJsonTypes = { AccessApplication: application, AccessResourceConfig: config,
    AccessResourcePermissions: permissions, AccessResourceItem: item, Resources: resources };
export function deserializeNativeAccessResourcesJson(text, type, options = 'default') {
    return deserializeNativeJson(text, nativeAccessResourcesJsonTypes[type], options);
}
export function serializeNativeAccessResourcesJson(value, type, options = 'default') {
    return serializeNativeJson(value, nativeAccessResourcesJsonTypes[type], options);
}
