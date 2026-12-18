import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomValue } from '../../native-json-dom.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { LAYOUT_CONTRACTS } from './layout-contract.js';
import { nativeLayoutTypes } from '../../../contracts/layout.js';
const setting = (Type, values = {}) => ({ Type, Properties: null, RequiredProperties: null, AllowedIntegerValues: null, AllowedStringValues: null, DefaultValue: null, ...values });
const set = (...values) => new Set(values);
export const nativeDataListNewsOtherFieldNames = set('CreatedBy', 'Created', 'Modified', 'ModifiedBy');
const emptySettings = new Map();
const settings = new Map([
    [100, new Map([['Columns', setting('object', { Properties: set('StartTime', 'EndTime', 'Title', 'Description'), RequiredProperties: set('StartTime', 'EndTime', 'Title') })], ['Scope', setting('integer', { AllowedIntegerValues: new Set([2, 4, 8]) })]])],
    [102, new Map([['Columns', setting('object', { Properties: set('DateTime', 'SubTitle', 'Title', 'Description'), RequiredProperties: set('DateTime', 'Title') })], ['Scope', setting('integer', { AllowedIntegerValues: new Set([1, 2]) })]])],
    [998, new Map([['Columns', setting('integer', { DefaultValue: 2 })]])],
    [105, new Map([['Scope', setting('string', { AllowedStringValues: set('weeks', 'month', 'quarter', 'year'), DefaultValue: 'month' })]])],
]);
const viewProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(([type, value]) => [Number(type), new Set(value.view)])), extProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(([type, value]) => [Number(type), new Set(value.ext)])), requiredViewProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(([type, value]) => [Number(type), new Set(value.requiredView)])), requiredExtProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(([type, value]) => [Number(type), new Set(value.requiredExt)]));
const resources = new Map(Object.entries(LAYOUT_CONTRACTS).map(([type, value]) => [Number(type), value]));
function known(type, values) {
    const result = values.get(type);
    if (result !== undefined)
        return result;
    throw new NativeJsonValueError('ArgumentOutOfRangeException', `Unsupported Data List layout Type. (Parameter 'type')\nActual value was ${type}.`, undefined, 'type');
}
/** Uses the shared original JsonElement numeric converter, without projecting exponent/wide tokens to JS numbers. */
export function tryNativeDataListLayoutInt32(value) {
    if (value.valueKind !== 'Number')
        return null;
    const node = NativeJsonDomNode.fromElement(value), result = node instanceof NativeJsonDomValue ? node.tryGetValue('System.Int32') : null;
    return result?.success ? result.value : null;
}
const nonempty = (value) => value.valueKind === 'String' && !isBuilderWhitespace(value.getString());
const hexDigits = (value) => !/[^0-9a-fA-F]/.test(value);
function hexColor(value) {
    if (!nonempty(value))
        return false;
    const text = value.getString();
    return text[0] === '#' && [4, 5, 7, 9].includes(text.length) && hexDigits(text.slice(1));
}
function rowColorError(view) {
    const colors = view.tryGetProperty('rowColor');
    if (colors === undefined)
        return null;
    if (colors.valueKind !== 'Array')
        return 'LayoutView.rowColor must be an array.';
    const ids = new Set();
    for (const color of colors.enumerateArray()) {
        if (color.valueKind !== 'Object')
            return 'LayoutView.rowColor entries must be objects.';
        let value = color.tryGetProperty('c');
        if (value?.valueKind !== 'String' || value.getString().length !== 7 || value.getString()[0] !== '#' || !hexDigits(value.getString().slice(1)))
            return 'LayoutView.rowColor[].c must use #RRGGBB format.';
        value = color.tryGetProperty('id');
        const id = value?.valueKind === 'String' ? parseNativeGuid(value.getString()) : null;
        if (id === null || ids.has(id))
            return 'LayoutView.rowColor[].id must be a unique UUID.';
        ids.add(id);
        value = color.tryGetProperty('r');
        if (value?.valueKind !== 'Array' || value.getArrayLength() === 0)
            return 'LayoutView.rowColor[].r must be a non-empty array.';
        for (const rule of value.enumerateArray()) {
            if (rule.valueKind !== 'Object')
                return 'LayoutView.rowColor[].r[] requires FieldName and integer Compare.';
            const field = rule.tryGetProperty('FieldName');
            if (field === undefined || !nonempty(field))
                return 'LayoutView.rowColor[].r[] requires FieldName and integer Compare.';
            const compare = rule.tryGetProperty('Compare');
            if (compare === undefined || tryNativeDataListLayoutInt32(compare) === null)
                return 'LayoutView.rowColor[].r[] requires FieldName and integer Compare.';
        }
    }
    return null;
}
function mobileError(type, view) {
    const columns = view.tryGetProperty('layout');
    if (columns?.valueKind !== 'Array')
        return null;
    const positions = new Map();
    for (const column of columns.enumerateArray()) {
        if (column.valueKind !== 'Object')
            continue;
        const mobile = column.tryGetProperty('Mobile');
        if (mobile === undefined)
            continue;
        const position = tryNativeDataListLayoutInt32(mobile);
        if (position === null || position < 0 || position > 5)
            return 'LayoutView.layout[].Mobile must be an integer from 0 through 5.';
        if (type !== 0 && position !== 0)
            return 'LayoutView.layout[].Mobile is supported only for List Type 0 and must be 0 for other layout Types.';
        if (position === 0)
            continue;
        const field = column.tryGetProperty('FieldName'), name = field?.valueKind === 'String' ? field.getString() ?? '<unknown>' : '<unknown>', existing = positions.get(position);
        if (existing !== undefined)
            return `LayoutView.layout[].Mobile position ${position} is assigned to both '${existing}' and '${name}'.`;
        positions.set(position, name);
    }
    return null;
}
function calendarColorError(value, path) {
    if (value.valueKind !== 'Object')
        return `${path} must be an object containing background and color hex values for Calendar Type 100.`;
    const background = value.tryGetProperty('background');
    if (background === undefined || !hexColor(background))
        return `${path} must contain background and color hexadecimal CSS values for Calendar Type 100.`;
    const foreground = value.tryGetProperty('color');
    if (foreground === undefined || !hexColor(foreground))
        return `${path} must contain background and color hexadecimal CSS values for Calendar Type 100.`;
    return ordinalIgnoreCaseKey(background.getString()) === ordinalIgnoreCaseKey(foreground.getString()) ? `${path}.background and ${path}.color must not be the same for Calendar Type 100.` : null;
}
function calendarError(view) {
    const defaultColor = view.tryGetProperty('DefaultColor');
    if (defaultColor !== undefined) {
        const error = calendarColorError(defaultColor, 'LayoutView.DefaultColor');
        if (error !== null)
            return error;
    }
    const mappings = view.tryGetProperty('ColorClassSetting');
    if (mappings !== undefined) {
        if (mappings.valueKind !== 'Array')
            return 'LayoutView.ColorClassSetting must be an array for Calendar Type 100.';
        for (const mapping of mappings.enumerateArray()) {
            if (mapping.valueKind !== 'Object')
                return 'LayoutView.ColorClassSetting entries must be objects for Calendar Type 100.';
            const color = mapping.tryGetProperty('Color');
            if (color === undefined)
                return 'LayoutView.ColorClassSetting.Color is required for Calendar Type 100.';
            const error = calendarColorError(color, 'LayoutView.ColorClassSetting.Color');
            if (error !== null)
                return error;
        }
    }
    const sources = view.tryGetProperty('ExternalSetting');
    if (sources === undefined)
        return null;
    if (sources.valueKind !== 'Array')
        return 'LayoutView.ExternalSetting must be an array for Calendar Type 100.';
    for (const source of sources.enumerateArray()) {
        if (source.valueKind !== 'Object')
            return 'LayoutView.ExternalSetting entries must be objects for Calendar Type 100.';
        if (source.tryGetProperty('Begin') !== undefined || source.tryGetProperty('End') !== undefined || source.tryGetProperty('Title') !== undefined)
            return 'External Calendar field mappings must be in ExternalSetting.Columns using StartTime, EndTime, and Title; Begin, End, and Title are not valid source properties.';
        const columns = source.tryGetProperty('Columns');
        if (columns?.valueKind !== 'Object')
            return 'LayoutView.ExternalSetting.Columns must be an object for Calendar Type 100.';
        if (source.tryGetProperty('AppID')?.valueKind !== 'Number')
            return 'LayoutView.ExternalSetting.AppID is required for Calendar Type 100.';
        const listId = source.tryGetProperty('ListID');
        if (listId === undefined || !nonempty(listId))
            return 'LayoutView.ExternalSetting.ListID is required for Calendar Type 100.';
        for (const name of ['StartTime', 'EndTime', 'Title']) {
            const value = columns.tryGetProperty(name);
            if (value === undefined || !nonempty(value))
                return `LayoutView.ExternalSetting.Columns.${name} is required for Calendar Type 100.`;
        }
        const viewMode = source.tryGetProperty('View');
        if (viewMode !== undefined) {
            const mode = tryNativeDataListLayoutInt32(viewMode);
            if (mode !== 1 && mode !== 2)
                return 'LayoutView.ExternalSetting.View must be 1 or 2 for Calendar Type 100.';
        }
        const color = source.tryGetProperty('DefaultColor');
        if (color !== undefined) {
            const error = calendarColorError(color, 'LayoutView.ExternalSetting.DefaultColor');
            if (error !== null)
                return error;
        }
    }
    return null;
}
/** Entire original GetSettingValidationError and private validation chain; duplicate properties stay in source order. */
export function getNativeDataListLayoutSettingValidationError(type, view) {
    if (type === 998) {
        const otherFields = view.tryGetProperty('OtherField');
        if (otherFields !== undefined) {
            if (otherFields.valueKind !== 'Array')
                return 'LayoutView.OtherField must contain only CreatedBy, Created, Modified, or ModifiedBy for News Type 998.';
            for (const field of otherFields.enumerateArray())
                if (field.valueKind !== 'String' || !nativeDataListNewsOtherFieldNames.has(field.getString()))
                    return 'LayoutView.OtherField must contain only CreatedBy, Created, Modified, or ModifiedBy for News Type 998.';
        }
    }
    for (const [name, contract] of settings.get(type) ?? emptySettings) {
        const value = view.tryGetProperty(name);
        if (value === undefined)
            continue;
        const path = 'LayoutView.' + name;
        if (contract.Type === 'object') {
            if (value.valueKind !== 'Object')
                return `${path} must be an object for Type ${type}.`;
            for (const property of value.enumerateObject()) {
                if (!contract.Properties.has(property.name))
                    return `${path}.${property.name} is not valid for Type ${type}.`;
                if (!nonempty(property.value))
                    return `${path}.${property.name} must be a non-empty string for Type ${type}.`;
            }
            for (const property of contract.RequiredProperties)
                if (value.tryGetProperty(property) === undefined)
                    return `${path}.${property} is required for Type ${type}.`;
        }
        else if (contract.Type === 'integer') {
            const integer = tryNativeDataListLayoutInt32(value);
            if (integer === null)
                return `${path} must be an integer for Type ${type}.`;
            if (contract.AllowedIntegerValues !== null && !contract.AllowedIntegerValues.has(integer))
                return `${path} must be one of ${[...contract.AllowedIntegerValues].sort((a, b) => a - b).join(', ')} for Type ${type}.`;
        }
        else {
            if (!nonempty(value))
                return `${path} must be a non-empty string for Type ${type}.`;
            if (contract.AllowedStringValues !== null && !contract.AllowedStringValues.has(value.getString()))
                return `${path} must be one of ${[...contract.AllowedStringValues].sort().join(', ')} for Type ${type}.`;
        }
    }
    return mobileError(type, view) ?? rowColorError(view) ?? (type === 100 ? calendarError(view) : null);
}
/** Complete public Source contract; table/resource identities are shared with the existing layout metadata. */
export const nativeDataListLayoutContract = {
    NewsOtherFieldNames: nativeDataListNewsOtherFieldNames, IsKnownType: (type) => viewProperties.has(type),
    GetSchemaPath: (type) => 'schemas/datalist/layout/' + known(type, resources).schema + '/schema.json',
    GetSamplePath: (type) => 'samples/datalist/layout/' + known(type, resources).sample + '.json',
    GetSampleName: (type) => known(type, resources).sample,
    GetViewProperties: (type) => known(type, viewProperties), GetExt1Properties: (type) => known(type, extProperties),
    GetRequiredViewProperties: (type) => known(type, requiredViewProperties), GetRequiredExt1Properties: (type) => known(type, requiredExtProperties),
    GetSettingContracts: (type) => settings.get(type) ?? emptySettings, GetSettingValidationError: getNativeDataListLayoutSettingValidationError,
    GetSupportedTypes: (listType) => new Set(nativeLayoutTypes(listType)),
};
