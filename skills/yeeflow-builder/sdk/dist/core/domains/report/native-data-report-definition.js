import { nativeDataListInfoDefinitionJsonType } from '../list/native-info-definition.js';
import { nativeDataListFieldDefinitionJsonType } from '../list/native-field-definition.js';
import { nativeDataListLayoutDefinitionJsonType } from '../list/native-layout-definition.js';
const string = { kind: 'string' }, integer = { kind: 'int32' }, boolean = { kind: 'boolean' };
const strings = { kind: 'array', element: string };
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, members });
export const nativeDataReportScheduleFrequencyDefinitionJsonType = record('DataReportScheduleFrequencyDefinition', [
    { name: 'Type', jsonName: 'Type', type: integer, required: true }, { name: 'Value', jsonName: 'Value', type: strings, required: true },
]);
export const nativeDataReportScheduleNotifyDefinitionJsonType = record('DataReportScheduleNotifyDefinition', [
    { name: 'Admin', jsonName: 'Admin', type: boolean, defaultValue: true }, { name: 'EnableOther', jsonName: 'EnableOther', type: boolean },
    { name: 'Others', jsonName: 'Others', type: strings, defaultValue: [] },
]);
export const nativeDataReportScheduleDefinitionJsonType = record('DataReportScheduleDefinition', [
    { name: 'Refresh', jsonName: 'Refresh', type: boolean, defaultValue: true }, { name: 'TimeZone', jsonName: 'TimeZone', type: string, required: true },
    { name: 'Times', jsonName: 'Times', type: strings, required: true },
    { name: 'Frequency', jsonName: 'Frequency', type: nativeDataReportScheduleFrequencyDefinitionJsonType, required: true },
    { name: 'Notify', jsonName: 'Notify', type: nativeDataReportScheduleNotifyDefinitionJsonType, required: true },
]);
export const nativeDataReportAttributeDefinitionJsonType = record('DataReportAttributeDefinition', [{ name: 'IsExport', jsonName: 'isExport', type: boolean, defaultValue: true }]);
export const nativeDataReportInfoDefinitionJsonType = record('DataReportInfoDefinition', [
    { name: 'Id', jsonName: 'ID', type: string, required: true }, { name: 'Name', jsonName: 'Name', type: string, required: true },
    { name: 'Description', jsonName: 'Description', type: string }, { name: 'Status', jsonName: 'Status', type: integer, defaultValue: 1 },
    { name: 'Attr', jsonName: 'Attr', type: nativeDataReportAttributeDefinitionJsonType },
    { name: 'Schedules', jsonName: 'Schedules', type: nativeDataReportScheduleDefinitionJsonType, required: true },
    { name: 'ScheduleTimes', jsonName: 'ScheduleTimes', type: strings }, { name: 'Resource', jsonName: 'Resource', type: string, required: true },
]);
export const nativeDataReportDefinitionJsonType = record('DataReportDefinition', [
    { name: 'ListInfo', jsonName: 'listInfo', type: nativeDataListInfoDefinitionJsonType, required: true },
    { name: 'Fields', jsonName: 'fields', type: { kind: 'array', element: nativeDataListFieldDefinitionJsonType }, defaultValue: [] },
    { name: 'Views', jsonName: 'views', type: { kind: 'array', element: nativeDataListLayoutDefinitionJsonType }, defaultValue: [] },
    { name: 'DataReport', jsonName: 'datareport', type: nativeDataReportInfoDefinitionJsonType, required: true },
]);
