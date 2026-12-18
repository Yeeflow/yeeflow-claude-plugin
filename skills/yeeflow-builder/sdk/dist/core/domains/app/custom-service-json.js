import { deserializeNativeJson, serializeNativeJson, resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
const variable = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.CustomServiceVariable', members: [
        { name: 'Id', jsonName: 'id', type: { kind: 'string' }, required: true },
        { name: 'Type', jsonName: 'type', type: { kind: 'string' }, required: true },
        { name: 'Description', jsonName: 'desc', type: { kind: 'string' } },
    ] };
const config = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.CustomServiceDraftConfig', members: ['Params', 'Connections', 'Outputs'].map(name => ({ name, jsonName: name.toLowerCase(), type: { kind: 'array', element: variable }, defaultValue: [] })),
};
const save = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.CustomServiceSaveData', members: [
        { name: 'ID', jsonName: 'ID', type: { kind: 'string' } },
        { name: 'Category', jsonName: 'Category', type: { kind: 'string' }, required: true },
        { name: 'Name', jsonName: 'Name', type: { kind: 'string' }, required: true },
        { name: 'Description', jsonName: 'Description', type: { kind: 'string' } },
        { name: 'ImplType', jsonName: 'ImplType', type: { kind: 'string' }, defaultValue: '0' },
        { name: 'DraftCode', jsonName: 'DraftCode', type: { kind: 'string' }, required: true },
        { name: 'DraftConfig', jsonName: 'DraftConfig', type: config, required: true },
    ] };
const definition = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.CustomServiceDefinition', members: [
        { name: 'ID', jsonName: 'ID', type: { kind: 'int64', longString: true } },
        { name: 'Name', jsonName: 'Name', type: { kind: 'string' }, required: true },
        { name: 'Description', jsonName: 'Description', type: { kind: 'string' } },
        { name: 'ImplType', jsonName: 'ImplType', type: { kind: 'int32' } },
        { name: 'Status', jsonName: 'Status', type: { kind: 'int32' } },
        { name: 'DraftCode', jsonName: 'DraftCode', type: { kind: 'string' }, required: true },
        { name: 'DraftConfig', jsonName: 'DraftConfig', type: { kind: 'json-element' }, required: true },
        { name: 'ExtData', jsonName: 'ExtData', type: { kind: 'json-element', nullable: true } },
    ] };
const types = { CustomServiceVariable: variable, CustomServiceDraftConfig: config, CustomServiceSaveData: save, CustomServiceDefinition: definition };
export function deserializeNativeCustomServiceJson(text, type, options = 'default') {
    return deserializeNativeJson(text, types[type], options);
}
export function serializeNativeCustomServiceJson(value, type, options = 'default') {
    return serializeNativeJson(value, types[type], options);
}
/** Agent tool LoadServiceConfigAsync uses the default serializer, independently of host projection options. */
export function readNativeCustomServiceDraftConfig(text) {
    return deserializeNativeCustomServiceJson(text, 'CustomServiceDraftConfig');
}
const hostOptions = Object.freeze({ ...resolveNativeJsonSerializerPolicy('context'), propertyNameCaseInsensitive: true });
/** Original FromHost uses its private context-derived policy, independently of the tool's default reader. */
export function customServiceFromCompleteNativeHost(value, category) {
    const DraftConfig = deserializeNativeCustomServiceJson(value.DraftConfig.getRawText(), 'CustomServiceDraftConfig', hostOptions);
    if (DraftConfig === null)
        throw Object.assign(new Error('Missing service variable configuration.'), { exceptionType: 'InvalidDataException' });
    return { ID: value.ID.toString(), Category: category, Name: value.Name, Description: value.Description,
        ImplType: value.ImplType.toString(), DraftCode: value.DraftCode, DraftConfig };
}
