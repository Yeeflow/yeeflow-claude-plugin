import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { canonicalFormControlType } from './legacy.js';
const scalar = (value, hashContext) => Val.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32, undefined, hashContext);
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export function prepareNativeLegacyFormControlForEdit(source, operations) {
    const control = n(source).deepClone().asObject(), type = control.get('type')?.getValue(nativeJsonDomTypes.string) ?? '', canonical = canonicalFormControlType(type);
    if (type === canonical)
        return control;
    const attrs = control.get('attrs');
    if (!(attrs instanceof Obj))
        invalidData(`Legacy control '${type}' must contain attrs.`);
    control.set('type', scalar(canonical, control.hashContext));
    if (type === 'select')
        attrs.set('displayStyle', scalar('dropdown', attrs.hashContext));
    else if (type === 'file') {
        control.set('displayLabel', scalar(false, control.hashContext));
        attrs.set('file_multiple', scalar(true, attrs.hashContext));
        attrs.set('file_upload_type', scalar('uploadAttachment', attrs.hashContext));
    }
    else if (type === 'table')
        upgradeTable(attrs, operations);
    return control;
}
export function prepareNativeLegacyFormControlForValidation(source, operations, configurations) {
    const control = prepareNativeLegacyFormControlForEdit(source, operations);
    if (control.get('type')?.getValue(nativeJsonDomTypes.string) === 'kanban') {
        const list = control.get('attrs')?.get('data')?.get('list');
        if (list instanceof Obj) {
            const appId = list.get('AppID'), text = appId instanceof Val ? appId.tryGetValue(nativeJsonDomTypes.string) : null;
            if (text?.success) {
                const numeric = operations.TryParseInvariantInt32None(text.value);
                if (numeric !== null)
                    list.set('AppID', scalar(numeric, list.hashContext));
            }
        }
    }
    if (control.get('type')?.getValue(nativeJsonDomTypes.string) === 'radio') {
        const attrs = control.get('attrs'), choices = attrs instanceof Obj ? attrs.get('choices') : null;
        if (choices instanceof Arr)
            for (let index = 0; index < choices.count; index++) {
                const option = choices.getAt(index), value = option instanceof Obj ? option.get('value') : null, text = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
                if (text?.success)
                    choices.setAt(index, scalar(text.value, choices.hashContext));
            }
    }
    if (control.get('type')?.getValue(nativeJsonDomTypes.string) === 'checkbox'
        && configurations?.get('value')?.get('valueType')?.getValue(nativeJsonDomTypes.string) === 'array') {
        const value = control.get('value');
        if (value instanceof Val) {
            const kind = value.getValueKind();
            if (kind === 'False')
                control.remove('value');
            else if (kind === 'String' || kind === 'Number')
                control.set('value', new Arr([scalar(value.toString(), control.hashContext)], undefined, control.hashContext));
        }
    }
    return control;
}
function truthy(value, operations) {
    if (value === null)
        return false;
    switch (value.getValueKind()) {
        case 'False':
        case 'Null': return false;
        case 'String': return n(value.getValue(nativeJsonDomTypes.string)).length > 0;
        case 'Number': return operations.ParseInvariantDouble(value.toJsonString()) !== 0;
        default: return true;
    }
}
function fallback(value, defaultValue, operations) { return truthy(value, operations) ? n(value).deepClone() : defaultValue; }
function trackCount(value, operations) {
    if (!truthy(value, operations))
        return 3;
    const count = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.int32) : null;
    if (count?.success && count.value > 0 && count.value <= 1000)
        return count.value;
    return invalidData('Legacy table row and column counts must be positive integers up to 1000.');
}
function upgradeTable(attrs, operations) {
    if (truthy(attrs.get('ver'), operations))
        return;
    const hash = attrs.hashContext, columns = trackCount(attrs.get('table-col'), operations), rows = trackCount(attrs.get('table-row'), operations);
    const border = n(attrs.get('table-borders')?.deepClone() ?? scalar(63, hash)), noBorder = border.toString() === '0';
    const width = noBorder ? n(scalar(0, hash)) : fallback(attrs.get('line-width'), n(scalar(1, hash)), operations);
    const style = noBorder ? 'none' : fallback(attrs.get('line-type'), n(scalar('solid', hash)), operations).toString();
    const borderType = style === 'solid' ? '1' : style === 'double' ? '2' : style === 'dotted' ? '3' : style === 'dashed' ? '4' : '0';
    const edgeWidths = new Obj(undefined, undefined, hash);
    for (const edge of ['top', 'right', 'bottom', 'left'])
        edgeWidths.set(edge, width.deepClone());
    const tableStyle = new Obj(undefined, undefined, hash);
    tableStyle.set('table-text-align', fallback(attrs.get('table-text-align'), n(scalar('left', hash)), operations));
    tableStyle.set('bgcolor', fallback(attrs.get('background-color'), n(scalar('inherit', hash)), operations));
    tableStyle.set('border-width', new Arr([null, edgeWidths], undefined, hash));
    tableStyle.set('border', scalar(border.toString(), hash));
    tableStyle.set('border-type', scalar(borderType, hash));
    tableStyle.set('border-color', fallback(attrs.get('sketchpicker'), n(scalar('#000000', hash)), operations));
    const widthsValue = attrs.get('table-width'), widths = widthsValue instanceof Arr ? widthsValue : null, heightsValue = attrs.get('table-min-height'), heights = heightsValue instanceof Arr ? heightsValue : null;
    const columnTracks = new Arr(undefined, undefined, hash), rowTracks = new Arr(undefined, undefined, hash);
    for (let index = 0; index < columns; index++) {
        const value = widths === null ? scalar(Math.trunc(100 / columns), hash) : index < widths.count ? widths.getAt(index) : null;
        columnTracks.add(truthy(value, operations) ? new Obj([['value', n(value).deepClone()], ['unit', scalar('%', hash)]], undefined, hash) : null);
    }
    for (let index = 0; index < rows; index++) {
        const value = heights !== null && index < heights.count ? heights.getAt(index) : null;
        rowTracks.add(new Obj([['value', fallback(value, n(scalar(30, hash)), operations)], ['unit', scalar('px', hash)]], undefined, hash));
    }
    attrs.set('ver', scalar(1, hash));
    attrs.set('style', tableStyle);
    attrs.set('table-merges', attrs.get('table-merges')?.deepClone() ?? new Obj(undefined, undefined, hash));
    attrs.set('columns', new Obj([['1', new Obj([['list', columnTracks]], undefined, hash)]], undefined, hash));
    attrs.set('rows', new Obj([['1', new Obj([['list', rowTracks]], undefined, hash)]], undefined, hash));
}
