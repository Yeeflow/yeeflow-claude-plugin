import { assertJson, object, requireValue } from '../../../contracts/values.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const truthy = (value) => value !== undefined && value !== null && value !== false && value !== '' && value !== 0;
const nativeText = (value) => typeof value === 'string' ? value : JSON.stringify(value);
const fallback = (value, defaultValue) => structuredClone(truthy(value) ? value : defaultValue);
const aliases = { select: 'radio', file: 'file-upload', 'file-upload-merge': 'file-upload', organization: 'organization-picker', number_int: 'input_number', table: 'table-v2' };
export const canonicalFormControlType = (type) => Object.hasOwn(aliases, type) ? aliases[type] : type;
function trackCount(value) {
    if (!truthy(value))
        return 3;
    requireValue(typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 1000, 'CONTROL_LEGACY_INVALID', 'Legacy table row and column counts must be positive integers up to 1000.');
    return value;
}
function upgradeTable(attrs) {
    if (truthy(attrs.ver))
        return;
    const columns = trackCount(attrs['table-col']), rows = trackCount(attrs['table-row']);
    const border = structuredClone(attrs['table-borders'] ?? 63), noBorder = nativeText(border) === '0';
    const width = noBorder ? 0 : fallback(attrs['line-width'], 1), style = noBorder ? 'none' : nativeText(fallback(attrs['line-type'], 'solid'));
    const widths = Array.isArray(attrs['table-width']) ? attrs['table-width'] : undefined, heights = Array.isArray(attrs['table-min-height']) ? attrs['table-min-height'] : undefined;
    attrs.ver = 1;
    attrs.style = { 'table-text-align': fallback(attrs['table-text-align'], 'left'), bgcolor: fallback(attrs['background-color'], 'inherit'),
        'border-width': [null, { top: structuredClone(width), right: structuredClone(width), bottom: structuredClone(width), left: structuredClone(width) }],
        border: nativeText(border), 'border-type': { solid: '1', double: '2', dotted: '3', dashed: '4' }[style] ?? '0', 'border-color': fallback(attrs.sketchpicker, '#000000') };
    attrs['table-merges'] = structuredClone(attrs['table-merges'] ?? {});
    attrs.columns = { '1': { list: Array.from({ length: columns }, (_, i) => {
                const value = widths === undefined ? Math.trunc(100 / columns) : widths[i];
                return truthy(value) ? { value: structuredClone(value), unit: '%' } : null;
            }) } };
    attrs.rows = { '1': { list: Array.from({ length: rows }, (_, i) => ({ value: fallback(heights?.[i], 30), unit: 'px' })) } };
}
/** Same edit migration as LegacyFormControlCompatibility, performed on a clone. */
export function prepareLegacyFormControlForEdit(source) {
    assertJson(source);
    const control = structuredClone(object(source, 'control'));
    requireValue(control.type === undefined || control.type === null || typeof control.type === 'string', 'InvalidControlType', 'type');
    const type = typeof control.type === 'string' ? control.type : '', canonical = canonicalFormControlType(type);
    if (type === canonical)
        return control;
    requireValue(record(control.attrs), 'CONTROL_LEGACY_INVALID', `Legacy control '${type}' must contain attrs.`);
    const attrs = control.attrs;
    control.type = canonical;
    if (type === 'select')
        attrs.displayStyle = 'dropdown';
    else if (type === 'file') {
        control.displayLabel = false;
        attrs.file_multiple = true;
        attrs.file_upload_type = 'uploadAttachment';
    }
    else if (type === 'table')
        upgradeTable(attrs);
    return control;
}
/** Validation-only normalization does not rewrite stored lookup or native identities. */
export function prepareLegacyFormControlForValidation(source, configurations) {
    const control = prepareLegacyFormControlForEdit(source);
    if (control.type === 'kanban' && record(control.attrs) && record(control.attrs.data) && record(control.attrs.data.list)) {
        const list = control.attrs.data.list, appId = list.AppID;
        if (typeof appId === 'string' && /^\d+$/.test(appId) && BigInt(appId) <= 2147483647n)
            list.AppID = Number(appId);
    }
    if (control.type === 'radio' && record(control.attrs) && Array.isArray(control.attrs.choices))
        control.attrs.choices = control.attrs.choices.map(choice => record(choice) && typeof choice.value === 'string' ? choice.value : choice);
    if (control.type === 'checkbox' && record(configurations) && record(configurations.value) && configurations.value.valueType === 'array') {
        if (control.value === false)
            delete control.value;
        else if (typeof control.value === 'string' || typeof control.value === 'number')
            control.value = [String(control.value)];
    }
    return control;
}
