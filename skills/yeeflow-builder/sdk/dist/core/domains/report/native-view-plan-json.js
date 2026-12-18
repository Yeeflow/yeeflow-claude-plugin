import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeDesignPlanJsonPolicy } from '../../native-design-plan-json.js';
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, int32 = { kind: 'int32' }, element = { kind: 'json-element', nullable: true };
const record = (name, members) => ({ kind: 'object',
    name: 'Akmii.AIBuilder.Engine.DesignPlans.' + name, constructorParameters: true, members });
const list = (type) => ({ kind: 'array', element: type });
export const nativeReportViewSortJsonType = record('ReportViewSort', [{ name: 'FieldKey', type: string }, { name: 'Descending', type: boolean }]);
export const nativeReportViewReaderJsonType = record('ReportViewReader', [{ name: 'Id', type: string }, { name: 'Name', type: string },
    { name: 'Type', type: int32 }, { name: 'CurrentApplicationGroup', type: boolean }]);
export const nativeReportViewSettingJsonType = record('ReportViewSetting', [{ name: 'Path', type: string }, { name: 'Value', type: element }, { name: 'FieldKey', type: string }]);
export const nativeReportViewFilterConditionJsonType = record('ReportViewFilterCondition', [{ name: 'FieldKey', type: string }, { name: 'Operator', type: string },
    { name: 'Value', type: element }, { name: 'Expression', type: string }, { name: 'Pre', type: string, defaultValue: 'and' }]);
export const nativeReportViewFilterGroupJsonType = record('ReportViewFilterGroup', [{ name: 'Pre', type: string }, { name: 'Conditions', type: list(nativeReportViewFilterConditionJsonType) }]);
export const nativeReportViewFilterTermJsonType = record('ReportViewFilterTerm', [{ name: 'Condition', type: nativeReportViewFilterConditionJsonType }, { name: 'Group', type: nativeReportViewFilterGroupJsonType }]);
export const nativeReportViewPlanJsonType = record('ReportViewPlan', [
    { name: 'Type', type: int32 }, { name: 'Title', type: string }, { name: 'IsDefault', type: boolean }, { name: 'Requirement', type: string },
    { name: 'LayoutId', type: string, constructorParameter: false }, { name: 'Fields', type: list(string), constructorParameter: false },
    { name: 'Sort', type: list(nativeReportViewSortJsonType), constructorParameter: false },
    { name: 'IsItemPerm', type: { kind: 'boolean', nullable: true }, constructorParameter: false },
    { name: 'Read', type: list(nativeReportViewReaderJsonType), constructorParameter: false },
    { name: 'Filter', type: list(nativeReportViewFilterTermJsonType), constructorParameter: false },
    { name: 'Settings', type: list(nativeReportViewSettingJsonType), constructorParameter: false },
]);
export const nativeReportViewPlansJsonType = list(nativeReportViewPlanJsonType);
/** Options come from the actual call site: Context or the sole formal DesignPlanJson.Options. */
export const readCompleteNativeReportViewPlans = (json, options = nativeDesignPlanJsonPolicy) => deserializeNativeJson(json, nativeReportViewPlansJsonType, options);
export const writeCompleteNativeReportViewPlan = (plan, options = nativeDesignPlanJsonPolicy) => serializeNativeJson(plan, nativeReportViewPlanJsonType, options);
