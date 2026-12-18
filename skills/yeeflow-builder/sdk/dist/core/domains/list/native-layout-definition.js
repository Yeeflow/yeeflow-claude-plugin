import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { hasNativeFormText } from '../form/native-text.js';
export const nativeDataListLayoutDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DataListLayoutDefinition', extensionData: 'AdditionalProperties',
    members: [
        { name: 'LayoutId', jsonName: 'LayoutID', type: { kind: 'string' }, required: true },
        { name: 'Type', type: { kind: 'int32' } },
        { name: 'Title', type: { kind: 'string' }, defaultValue: '', ignore: 'never' },
        { name: 'LayoutView', type: { kind: 'json-element' } },
        { name: 'IsDefault', type: { kind: 'boolean' } },
        { name: 'IsItemPerm', type: { kind: 'boolean' } },
        { name: 'Read', type: { kind: 'json-element', nullable: true }, ignore: 'null' },
        { name: 'Ext1', type: { kind: 'json-element', nullable: true } },
        { name: 'Ext2', type: { kind: 'json-element', nullable: true } },
        { name: 'Ext3', type: { kind: 'json-element', nullable: true } },
    ],
};
export function normalizeNativeDataListLayoutDefinition(value) {
    if (value)
        value.AdditionalProperties ??= new Map();
    return value;
}
export function readNativeDataListLayoutDefinition(text) {
    return normalizeNativeDataListLayoutDefinition(deserializeNativeJson(text, nativeDataListLayoutDefinitionJsonType, 'context'));
}
export function writeNativeDataListLayoutDefinition(value) {
    return serializeNativeJson(value, nativeDataListLayoutDefinitionJsonType, 'context');
}
export function withNativeDefaultViewTitle(value) {
    return hasNativeFormText(value.Title) ? value : { ...value, Title: 'All Items' };
}
