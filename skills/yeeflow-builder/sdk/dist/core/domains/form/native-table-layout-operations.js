import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete original TableConfigureLayoutTool.SetCellPosition. */
export function setNativeTableCellPosition(control, row, column) {
    const attrs = n(control).get('attrs')?.asObject();
    if (attrs === undefined)
        throw new NativeChildRuntimeError('InvalidDataException', 'Every table cell control must contain an attrs object.');
    attrs.set('table-row-index', NativeJsonDomValue.create(row, nativeJsonDomTypes.int32));
    attrs.set('table-col-index', NativeJsonDomValue.create(column, nativeJsonDomTypes.int32));
}
