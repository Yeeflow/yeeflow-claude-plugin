import { ProtocolError } from '../../../contracts/values.js';
import { filterKey } from './filter.js';
import { nativeLayoutTypes, nativeLayoutResources, NATIVE_LAYOUT_SOURCES } from '../../../contracts/layout.js';
const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v) => typeof v === 'string' && v.trim().length > 0;
const integer = (v) => Number.isInteger(v) && Number(v) >= -2147483648 && Number(v) <= 2147483647;
export const LAYOUT_CONTRACTS = {
    0: { ...NATIVE_LAYOUT_SOURCES[0], view: ['layout', 'sort', 'query', 'filter', 'rowColor'], ext: ['Url'], requiredView: ['layout'], requiredExt: ['Url'] },
    999: { ...NATIVE_LAYOUT_SOURCES[999], view: ['layout', 'sort', 'query', 'filter', 'rowColor'], ext: ['Url', 'TitleField', 'CoverField'], requiredView: [], requiredExt: ['Url'] },
    104: { ...NATIVE_LAYOUT_SOURCES[104], view: ['layout', 'sort', 'query', 'filter', 'rowColor'], ext: ['Url', 'TitleField', 'CoverField', 'CategoryField', 'IncludeUncategorized'], requiredView: [], requiredExt: ['Url', 'TitleField', 'CategoryField'] },
    100: { ...NATIVE_LAYOUT_SOURCES[100], view: ['Scope', 'Columns', 'DefaultColor', 'ColorClass', 'Hidden', 'ColorClassSetting', 'ExternalSetting', 'query', 'Filter', 'Workcalendar', 'Attr_IsViewDetail'], ext: ['Url'], requiredView: ['Scope', 'Columns'], requiredExt: ['Url'] },
    102: { ...NATIVE_LAYOUT_SOURCES[102], view: ['Scope', 'Columns', 'DefaultColor', 'ColorClass', 'ColorClassSetting', 'query', 'Filter'], ext: ['Url'], requiredView: ['Scope', 'Columns'], requiredExt: ['Url'] },
    998: { ...NATIVE_LAYOUT_SOURCES[998], view: ['Columns', 'Records', 'TitleField', 'ImageField', 'ImageSetting', 'SummaryField', 'SummaryLength', 'OtherField', 'OtherFieldSplit', 'Sort', 'query', 'Filter', 'rowColor'], ext: ['Url'], requiredView: ['Columns', 'Records', 'TitleField'], requiredExt: ['Url'] },
    105: { ...NATIVE_LAYOUT_SOURCES[105], view: ['TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField', 'Scope', 'Sort', 'query', 'Filter', 'rowColor'], ext: ['Url'], requiredView: ['Scope', 'TaskNameField', 'StartDateField', 'EndDateField'], requiredExt: ['Url'] }
};
export function supportedLayoutTypes(listType) {
    return nativeLayoutTypes(listType);
}
export function layoutResources(type) {
    return nativeLayoutResources(type);
}
/** Mirrors DataListLayoutDefinitionValidator; construction settings are a separate validation stage. */
export function validateLayoutDefinition(layout, listType) {
    const fail = (message) => { throw new ProtocolError('InvalidLayoutDefinition', message); };
    if (!str(layout.LayoutID))
        fail('layouts[].LayoutID is required.');
    if (!obj(layout.LayoutView))
        fail('layouts[].LayoutView must be a JSON object.');
    const view = layout.LayoutView;
    if (listType === 128) {
        if (layout.Type !== 0)
            fail('PortalUser requires a native Type 0 view.');
        return;
    }
    if (!obj(layout.Ext1) || !str(layout.Ext1.Url))
        fail('layouts[].Ext1.Url is required.');
    if (layout.IsDefault && layout.IsItemPerm)
        fail('The default layout must be available to all users: IsDefault=true requires IsItemPerm=false.');
    const read = layout.Read ?? [];
    if (!Array.isArray(read))
        fail('layouts[].Read must be an array.');
    if (!layout.IsItemPerm && read.length)
        fail('layouts[].Read must be empty when IsItemPerm is false.');
    for (const p of read)
        if (!obj(p) || !str(p.ID) || !integer(p.Type) || p.Type < 1 || p.Type > 3)
            fail('layouts[].Read entries require ID and numeric Type 1 (user), 2 (organization), or 3 (user group).');
    if (!supportedLayoutTypes(listType).includes(layout.Type))
        fail(`Layout Type '${layout.Type}' is not supported by Data List Type '${listType}'.`);
    const required = layout.Type === 100 || layout.Type === 102 ? ['Columns', 'Scope'] : layout.Type === 998 ? ['Columns'] : layout.Type === 105 ? ['Scope'] : [];
    for (const p of required)
        if (view[p] === undefined || view[p] === null)
            fail(`layouts[].LayoutView.${p} is required for Type '${layout.Type}'.`);
}
export function validateAllLayouts(layouts, listType, requireExactlyOneDefault = true) {
    if (!layouts.length)
        throw new ProtocolError('InvalidLayoutDefinition', 'A Data List must contain at least one layout.');
    layouts.forEach(v => validateLayoutDefinition(v, listType));
    if (listType === 128) {
        if (layouts.length !== 1)
            throw new ProtocolError('InvalidLayoutDefinition', 'PortalUser requires exactly one native view.');
        return;
    }
    const urls = layouts.map(v => v.Ext1.Url).map(v => v.trim().toLowerCase());
    if (new Set(urls).size !== urls.length)
        throw new ProtocolError('InvalidLayoutDefinition', 'views[].Ext1.Url must be unique across the current Data List views.');
    const count = layouts.filter(v => v.IsDefault).length;
    if (requireExactlyOneDefault && count !== 1)
        throw new ProtocolError('InvalidLayoutDefinition', `A Data List must have exactly one default layout, but found ${count}.`);
}
const hex = (v) => typeof v === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
function calendarColor(value, path) {
    if (!obj(value))
        return `${path} must be an object containing background and color hex values for Calendar Type 100.`;
    if (!hex(value.background) || !hex(value.color))
        return `${path} must contain background and color hexadecimal CSS values for Calendar Type 100.`;
    if (String(value.background).toLowerCase() === String(value.color).toLowerCase())
        return `${path}.background and ${path}.color must not be the same for Calendar Type 100.`;
}
/** Complete product settings contract, preserving its first-error text and evaluation order. */
export function layoutSettingError(type, view) {
    if (type === 998 && Object.hasOwn(view, 'OtherField') && (!Array.isArray(view.OtherField) || view.OtherField.some(v => !['CreatedBy', 'Created', 'Modified', 'ModifiedBy'].includes(String(v)))))
        return 'LayoutView.OtherField must contain only CreatedBy, Created, Modified, or ModifiedBy for News Type 998.';
    const props = type === 100 ? ['StartTime', 'EndTime', 'Title', 'Description'] : ['DateTime', 'SubTitle', 'Title', 'Description'];
    const required = type === 100 ? ['StartTime', 'EndTime', 'Title'] : ['DateTime', 'Title'];
    if ((type === 100 || type === 102) && Object.hasOwn(view, 'Columns')) {
        if (!obj(view.Columns))
            return `LayoutView.Columns must be an object for Type ${type}.`;
        for (const [key, value] of Object.entries(view.Columns)) {
            if (!props.includes(key))
                return `LayoutView.Columns.${key} is not valid for Type ${type}.`;
            if (!str(value))
                return `LayoutView.Columns.${key} must be a non-empty string for Type ${type}.`;
        }
        for (const key of required)
            if (!Object.hasOwn(view.Columns, key))
                return `LayoutView.Columns.${key} is required for Type ${type}.`;
    }
    if ((type === 100 || type === 102) && Object.hasOwn(view, 'Scope')) {
        if (!integer(view.Scope))
            return `LayoutView.Scope must be an integer for Type ${type}.`;
        const values = type === 100 ? [2, 4, 8] : [1, 2];
        if (!values.includes(view.Scope))
            return `LayoutView.Scope must be one of ${values.join(', ')} for Type ${type}.`;
    }
    if (type === 998 && Object.hasOwn(view, 'Columns') && !integer(view.Columns))
        return 'LayoutView.Columns must be an integer for Type 998.';
    if (type === 105 && Object.hasOwn(view, 'Scope')) {
        if (!str(view.Scope))
            return 'LayoutView.Scope must be a non-empty string for Type 105.';
        if (!['month', 'quarter', 'weeks', 'year'].includes(view.Scope))
            return 'LayoutView.Scope must be one of month, quarter, weeks, year for Type 105.';
    }
    if (Array.isArray(view.layout)) {
        const used = new Map();
        for (const c of view.layout) {
            if (!obj(c) || !Object.hasOwn(c, 'Mobile'))
                continue;
            if (!integer(c.Mobile) || c.Mobile < 0 || c.Mobile > 5)
                return 'LayoutView.layout[].Mobile must be an integer from 0 through 5.';
            if (type !== 0 && c.Mobile !== 0)
                return 'LayoutView.layout[].Mobile is supported only for List Type 0 and must be 0 for other layout Types.';
            if (c.Mobile === 0)
                continue;
            const name = typeof c.FieldName === 'string' ? c.FieldName : '<unknown>';
            if (used.has(c.Mobile))
                return `LayoutView.layout[].Mobile position ${c.Mobile} is assigned to both '${used.get(c.Mobile)}' and '${name}'.`;
            used.set(c.Mobile, name);
        }
    }
    if (Object.hasOwn(view, 'rowColor')) {
        if (!Array.isArray(view.rowColor))
            return 'LayoutView.rowColor must be an array.';
        const ids = new Set();
        for (const c of view.rowColor) {
            if (!obj(c))
                return 'LayoutView.rowColor entries must be objects.';
            if (typeof c.c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.c))
                return 'LayoutView.rowColor[].c must use #RRGGBB format.';
            let id;
            try {
                id = filterKey(c.id);
            }
            catch {
                return 'LayoutView.rowColor[].id must be a unique UUID.';
            }
            if (ids.has(id))
                return 'LayoutView.rowColor[].id must be a unique UUID.';
            ids.add(id);
            if (!Array.isArray(c.r) || !c.r.length)
                return 'LayoutView.rowColor[].r must be a non-empty array.';
            for (const r of c.r)
                if (!obj(r) || !str(r.FieldName) || !integer(r.Compare))
                    return 'LayoutView.rowColor[].r[] requires FieldName and integer Compare.';
        }
    }
    if (type !== 100)
        return;
    if (Object.hasOwn(view, 'DefaultColor')) {
        const error = calendarColor(view.DefaultColor, 'LayoutView.DefaultColor');
        if (error)
            return error;
    }
    if (Object.hasOwn(view, 'ColorClassSetting')) {
        if (!Array.isArray(view.ColorClassSetting))
            return 'LayoutView.ColorClassSetting must be an array for Calendar Type 100.';
        for (const mapping of view.ColorClassSetting) {
            if (!obj(mapping))
                return 'LayoutView.ColorClassSetting entries must be objects for Calendar Type 100.';
            if (!Object.hasOwn(mapping, 'Color'))
                return 'LayoutView.ColorClassSetting.Color is required for Calendar Type 100.';
            const error = calendarColor(mapping.Color, 'LayoutView.ColorClassSetting.Color');
            if (error)
                return error;
        }
    }
    if (!Object.hasOwn(view, 'ExternalSetting'))
        return;
    if (!Array.isArray(view.ExternalSetting))
        return 'LayoutView.ExternalSetting must be an array for Calendar Type 100.';
    for (const source of view.ExternalSetting) {
        if (!obj(source))
            return 'LayoutView.ExternalSetting entries must be objects for Calendar Type 100.';
        if (['Begin', 'End', 'Title'].some(k => Object.hasOwn(source, k)))
            return 'External Calendar field mappings must be in ExternalSetting.Columns using StartTime, EndTime, and Title; Begin, End, and Title are not valid source properties.';
        if (!obj(source.Columns))
            return 'LayoutView.ExternalSetting.Columns must be an object for Calendar Type 100.';
        if (typeof source.AppID !== 'number')
            return 'LayoutView.ExternalSetting.AppID is required for Calendar Type 100.';
        if (!str(source.ListID))
            return 'LayoutView.ExternalSetting.ListID is required for Calendar Type 100.';
        for (const key of ['StartTime', 'EndTime', 'Title'])
            if (!str(source.Columns[key]))
                return `LayoutView.ExternalSetting.Columns.${key} is required for Calendar Type 100.`;
        if (Object.hasOwn(source, 'View') && (!integer(source.View) || ![1, 2].includes(source.View)))
            return 'LayoutView.ExternalSetting.View must be 1 or 2 for Calendar Type 100.';
        if (Object.hasOwn(source, 'DefaultColor')) {
            const error = calendarColor(source.DefaultColor, 'LayoutView.ExternalSetting.DefaultColor');
            if (error)
                return error;
        }
    }
}
