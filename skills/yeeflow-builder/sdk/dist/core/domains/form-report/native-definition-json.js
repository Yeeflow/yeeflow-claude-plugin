import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeDataListInfoDefinitionJsonType, normalizeNativeDataListInfoDefinition } from '../list/native-info-definition.js';
import { nativeDataListFieldDefinitionJsonType, normalizeNativeDataListFieldDefinition } from '../list/native-field-definition.js';
import { nativeDataListLayoutDefinitionJsonType, normalizeNativeDataListLayoutDefinition } from '../list/native-layout-definition.js';
export const nativeFormReportInfoDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.FormReportInfoDefinition', members: [
        { name: 'Id', jsonName: 'ID', type: { kind: 'string' }, required: true }, { name: 'DefKey', jsonName: 'DefKey', type: { kind: 'string' }, required: true },
        { name: 'Name', jsonName: 'Name', type: { kind: 'string' }, required: true }, { name: 'Description', jsonName: 'Description', type: { kind: 'string' }, defaultValue: '' },
        { name: 'Attr', jsonName: 'Attr', type: { kind: 'string' }, required: true }, { name: 'Settings', jsonName: 'Settings', type: { kind: 'string' }, required: true },
    ],
};
export const nativeFormReportDefinitionJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.FormReportDefinition', members: [
        { name: 'ListInfo', jsonName: 'listInfo', type: nativeDataListInfoDefinitionJsonType, required: true },
        { name: 'Fields', jsonName: 'fields', type: { kind: 'array', element: nativeDataListFieldDefinitionJsonType }, defaultValue: [] },
        { name: 'Views', jsonName: 'views', type: { kind: 'array', element: nativeDataListLayoutDefinitionJsonType }, defaultValue: [] },
        { name: 'FormReport', jsonName: 'formreport', type: nativeFormReportInfoDefinitionJsonType, required: true },
    ],
};
export function readCompleteNativeFormReportDefinition(text) {
    const value = deserializeNativeJson(text, nativeFormReportDefinitionJsonType, 'context');
    if (value !== null) {
        normalizeNativeDataListInfoDefinition(value.ListInfo);
        if (value.Fields !== null)
            for (const field of value.Fields)
                normalizeNativeDataListFieldDefinition(field);
        if (value.Views !== null)
            for (const view of value.Views)
                normalizeNativeDataListLayoutDefinition(view);
    }
    return value;
}
export function writeCompleteNativeFormReportDefinition(value) {
    return serializeNativeJson(value, nativeFormReportDefinitionJsonType, 'context');
}
