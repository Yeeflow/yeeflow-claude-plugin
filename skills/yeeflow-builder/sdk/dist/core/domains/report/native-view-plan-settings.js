import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeDataListLayoutContract, tryNativeDataListLayoutInt32 } from '../list/native-layout-contract.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const paths = new Map([
    [999, ['Ext1/TitleField', 'Ext1/CoverField']],
    [100, ['LayoutView/Columns/StartTime', 'LayoutView/Columns/EndTime', 'LayoutView/Columns/Title', 'LayoutView/Columns/Description', 'LayoutView/ColorClass']],
    [102, ['LayoutView/Columns/DateTime', 'LayoutView/Columns/Title', 'LayoutView/Columns/SubTitle', 'LayoutView/Columns/Description', 'LayoutView/ColorClass']],
    [105, ['LayoutView/TaskNameField', 'LayoutView/StartDateField', 'LayoutView/EndDateField', 'LayoutView/GroupByField']],
    [998, ['LayoutView/TitleField', 'LayoutView/ImageField', 'LayoutView/SummaryField']],
]);
export const completeNativeReportViewFieldBindingPaths = (type) => paths.get(type) ?? [];
/** Complete original ValidateSetting, including recursive News ImageSetting and shared native contract validation. */
export function validateCompleteNativeReportViewSetting(view, setting, operations, formReport = false) {
    const invalid = (reason) => { throw new NativeChildRuntimeError('ArgumentException', `View '${view.Title ?? ''}' Type ${view.Type} setting '${setting.Path ?? ''}': ${reason}`); };
    setting = n(setting);
    const segments = n(setting.Path).split('/');
    view = n(view);
    const bindingPaths = completeNativeReportViewFieldBindingPaths(view.Type);
    if (setting.FieldKey !== null) {
        if (!bindingPaths.includes(setting.Path))
            invalid('not a field-binding path for this view Type. Supported paths: ' + bindingPaths.join(', '));
        if (setting.Value !== null && setting.Value.valueKind !== 'Null')
            invalid('use fieldKey or a literal value, not both.');
        return;
    }
    if (bindingPaths.includes(setting.Path))
        invalid('use fieldKey to bind a report field; do not supply a physical field name as a literal.');
    if ([100, 102].includes(view.Type) && setting.Path === 'LayoutView/Columns')
        invalid('bind each Columns member with fieldKey using its complete native path.');
    if (segments.length < 2 || segments.some(segment => segment.length === 0))
        invalid('a complete native LayoutView/ or Ext1/ path is required.');
    const property = segments[1], detail = formReport && setting.Path === 'LayoutView/Attr_IsViewDetail';
    const allowed = segments[0] === 'LayoutView' ? nativeDataListLayoutContract.GetViewProperties(view.Type).has(property) || detail
        : segments[0] === 'Ext1' && nativeDataListLayoutContract.GetExt1Properties(view.Type).has(property);
    if (!allowed)
        invalid('unsupported native property.');
    let valueType = null;
    if (segments.length === 2) {
        valueType = segments[0] === 'Ext1' ? 'string' : nativeDataListLayoutContract.GetSettingContracts(view.Type).get(property)?.Type
            ?? (['Records', 'SummaryLength'].includes(property) ? 'number' : property === 'OtherFieldSplit' ? 'string'
                : ['Hidden', 'Workcalendar', 'Attr_IsViewDetail'].includes(property) ? 'boolean' : property === 'ImageSetting' ? 'object'
                    : property === 'DefaultColor' ? view.Type === 100 ? 'object' : 'string' : 'array');
    }
    else if (segments.length === 3 && segments[0] === 'LayoutView') {
        if (view.Type === 998 && property === 'ImageSetting')
            valueType = segments[2] === 'Position' ? 'string' : ['Ratio', 'width'].includes(segments[2]) ? 'number' : null;
        else if (view.Type === 100 && property === 'DefaultColor' && ['background', 'color'].includes(segments[2]))
            valueType = 'string';
    }
    if (valueType === null)
        invalid('the full path is not supported; scalar properties cannot have child paths.');
    const value = setting.Value ?? new NativeJsonElement('null'), kind = value.valueKind;
    const valid = valueType === 'string' ? kind === 'String' : valueType === 'integer' ? kind === 'Number' && tryNativeDataListLayoutInt32(value) !== null
        : valueType === 'number' ? kind === 'Number' : valueType === 'boolean' ? kind === 'True' || kind === 'False' : valueType === 'array' ? kind === 'Array' : valueType === 'object' ? kind === 'Object' : false;
    if (!valid)
        invalid(`literal value must be ${valueType}.`);
    if (view.Type === 998 && property === 'ImageSetting') {
        if (segments.length === 2)
            for (const child of value.enumerateObject())
                validateCompleteNativeReportViewSetting(view, { Path: setting.Path + '/' + child.name, Value: child.value, FieldKey: null }, operations, formReport);
        else if (segments[2] === 'Position' && !['top', 'left', 'right'].includes(value.getString()))
            invalid('image position must be top, left, or right.');
        else if (segments[2] === 'Ratio' || segments[2] === 'width') {
            const number = operations.GetDouble(value);
            if (segments[2] === 'Ratio' && (number < 0.1 || number > 2) || segments[2] === 'width' && (number < 10 || number > 100))
                invalid('image Ratio must be 0.1 through 2 and width must be 10 through 100.');
        }
    }
    if (segments[0] === 'LayoutView' && segments.length === 2) {
        const native = operations.SerializeDefaultToElement(new Map([[property, value]]), { kind: 'dictionary', value: { kind: 'json-element' }, collection: 'System.Collections.Generic.Dictionary`2', comparer: 'ordinal' });
        const error = nativeDataListLayoutContract.GetSettingValidationError(view.Type, native);
        if (error !== null)
            invalid(error);
    }
}
