import { object, ProtocolError } from '../../../contracts/values.js';
import { filterKey } from './filter.js';
import { validateAllLayouts } from './layout-contract.js';
function allowed(field) {
    const r = field.Rules && typeof field.Rules === 'object' && !Array.isArray(field.Rules) ? field.Rules : {};
    if (r.encrypt === true)
        return [0, 5, 6, 7];
    const result = r.calculated_result, type = field.Type === 'calculated-column' ? result && typeof result === 'object' && !Array.isArray(result) && typeof result.type === 'string' && result.type.trim() ? result.type : 'text' : field.Type;
    if (['text', 'input', 'autonumber'].includes(type))
        return [0, 5, 6, 7, 8, 9, 17];
    if (type === 'hyperlink')
        return [0, 5, 6, 7, 8];
    if (['select', 'radio', 'metadata'].includes(type))
        return [0, 5, 6, 7, 9, 17];
    if (type === 'checkbox')
        return [6, 7, 9, 17];
    if (['number', 'input_number', 'percent', 'currency'].includes(type))
        return [0, 5, 3, 2, 4, 1, 6, 7, 9, 17];
    if (['date', 'datetime', 'datepicker', 'time'].includes(type))
        return [0, 5, 3, 2, 4, 1, 6, 7, 16];
    if (['boolean', 'switch'].includes(type))
        return [0];
    if (type === 'mutiple-metadata')
        return [10, 18, 6, 7];
    if (type === 'lookup')
        return r.multiple === true ? [10, 18, 6, 7, 9, 17] : [0, 5, 6, 7, 9, 17];
    if (type === 'identity-picker')
        return r.multiple === true ? [10, 18, 12, 6, 7, 9, 17] : [0, 5, 11, 6, 7, 9, 17];
    if (['cost-center-picker', 'organization-picker'].includes(type))
        return r.multiple === true ? [10, 18, 6, 7, 9, 17] : [0, 6, 7, 9, 17];
    if (type === 'location-picker')
        return [0, 6, 7, 9, 17];
    if (type === 'tag')
        return [9, 10];
    return [0, 5, 3, 2, 4, 1, 6, 7];
}
/** Product row colours have their own comparison and literal encoding contract. */
export function configureRowColors(layout, colors, fields, listType, layouts, generatedIds = []) {
    const fail = (message) => { throw new ProtocolError('RowColorRejected', message); };
    if (!Array.isArray(colors))
        fail("rowColors must be an array. (Parameter 'rowColors')");
    if ([100, 102].includes(layout.Type))
        fail('Calendar (Type 100) and Timeline (Type 102) use DefaultColor, ColorClass, and ColorClassSetting instead of rowColor.');
    const ids = new Set();
    let allocated = 0;
    const rows = colors.map(raw => {
        const c = object(raw, 'rowColors');
        const color = typeof c.color === 'string' ? c.color.trim() : '';
        if (!color)
            fail("rowColors[].color is required. (Parameter 'rowColors[].color')");
        if (!/^#[0-9a-f]{6}$/i.test(color))
            fail("rowColors[].color must use #RRGGBB format. (Parameter 'rowColors')");
        if (!Array.isArray(c.conditions) || !c.conditions.length)
            fail("rowColors[].conditions must be a non-empty array. (Parameter 'rowColors')");
        let key;
        try {
            key = filterKey(c.id ?? generatedIds[allocated++]);
        }
        catch {
            fail('rowColors[].id must be a UUID when supplied.');
        }
        const normalized = key.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
        if (ids.has(normalized))
            fail("rowColors[].id values must be unique UUIDs. (Parameter 'rowColors')");
        ids.add(normalized);
        const rules = c.conditions.map(raw => {
            const r = object(raw, 'condition'), name = typeof r.fieldName === 'string' ? r.fieldName.trim() : '';
            if (!name)
                fail("rowColors[].conditions[].fieldName is required. (Parameter 'rowColors[].conditions[].fieldName')");
            const found = fields.filter(f => f.FieldName === name);
            if (found.length !== 1)
                fail(`Row-color condition references unknown FieldName '${name}'.`);
            const f = found[0];
            const compare = r.compare;
            if (!Number.isInteger(compare) || Number(compare) < -2147483648 || Number(compare) > 2147483647)
                fail('rowColors[].conditions[].compare must be an integer.');
            const permitted = allowed(f);
            if (!permitted.includes(compare))
                fail(`Compare ${compare} is not supported for field '${f.FieldName}' of Type '${f.Type}'. Allowed comparisons: ${permitted.sort((a, b) => a - b).join(', ')}.`);
            const omit = [6, 7, 11, 12].includes(compare), has = r.value != null;
            if (omit && has)
                fail(`Compare ${compare} for field '${f.FieldName}' must omit value.`);
            if (!omit && !has)
                fail(`Compare ${compare} for field '${f.FieldName}' requires value.`);
            if (compare === 16 && (r.value === null || typeof r.value !== 'object' || Array.isArray(r.value)))
                fail(`Compare 16 (Between) for field '${f.FieldName}' requires an object value.`);
            return { FieldName: f.FieldName, Compare: compare, ...(has ? { Value: compare === 16 ? structuredClone(r.value) : typeof r.value === 'string' ? r.value : JSON.stringify(r.value) } : {}) };
        });
        return { c: color, r: rules, id: normalized };
    });
    const result = structuredClone(layout);
    result.LayoutView.rowColor = rows;
    for (const key of ['Read', 'Ext2', 'Ext3'])
        if (result[key] == null)
            delete result[key];
    validateAllLayouts([...layouts.filter(l => l.LayoutID !== result.LayoutID), result], listType, false);
    return result;
}
