import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
export const nativeDataListInfoDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DataListInfoDefinition', constructorParameters: false,
    extensionData: 'AdditionalProperties', members: [
        { name: 'IsBreakInherit', type: { kind: 'boolean', nullable: true }, ignore: 'null' },
        { name: 'ListId', jsonName: 'ListID', type: { kind: 'string' }, required: true },
        { name: 'Title', type: { kind: 'string' }, required: true },
        { name: 'Description', type: { kind: 'string' }, defaultValue: '' },
        { name: 'Status', type: { kind: 'int32' }, defaultValue: 1 },
        { name: 'Flags', type: { kind: 'int32' }, defaultValue: 1 },
        { name: 'Type', type: { kind: 'int32' }, defaultValue: 1 },
        { name: 'LayoutView', type: { kind: 'json-element' }, ignore: 'default' },
        { name: 'IsVerRecord', type: { kind: 'boolean' } },
        { name: 'HasComment', type: { kind: 'boolean' } },
        { name: 'IsItemPerm', type: { kind: 'boolean' }, defaultValue: true },
    ],
};
export function normalizeNativeDataListInfoDefinition(value) {
    if (value)
        value.AdditionalProperties ??= new Map();
    return value;
}
export function readNativeDataListInfoDefinition(text) {
    return normalizeNativeDataListInfoDefinition(deserializeNativeJson(text, nativeDataListInfoDefinitionJsonType, 'context'));
}
export function writeNativeDataListInfoDefinition(value) {
    return serializeNativeJson(value, nativeDataListInfoDefinitionJsonType, 'context');
}
