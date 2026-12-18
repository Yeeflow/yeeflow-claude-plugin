import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonElement as Element } from '../../../contracts/native-json-element.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { tryGetNativeTableCellIndex } from './native-specialized-control-support.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null); }
export function throwNativeTableArgumentOutOfRange(parameter, message = 'Specified argument was out of the range of valid values.') {
    throw new NativeChildRuntimeError('ArgumentOutOfRangeException', `${message} (Parameter '${parameter}')`, null, parameter);
}
/** Full Source GetCellRow delegates to its existing sole TryGetCellIndex. */
export function getNativeTableCellRow(control) { const index = tryGetNativeTableCellIndex(control, 'table-row-index'); return index.success ? index.value : -1; }
export function ensureNativeTableExistingCellsFit(table, rows, columns) {
    for (const node of n(table).get('children')?.asArray() ?? []) {
        const cell = node?.asObject() ?? invalid('A table child must be an object.');
        const row = tryGetNativeTableCellIndex(cell, 'table-row-index');
        if (!row.success)
            invalid('Every existing table child must have table row and column indexes.');
        const column = tryGetNativeTableCellIndex(cell, 'table-col-index');
        if (!column.success)
            invalid('Every existing table child must have table row and column indexes.');
        if (row.value < 0 || row.value >= rows || column.value < 0 || column.value >= columns)
            invalidOperation('The requested table layout would discard an existing cell. Configure a larger grid or remove that cell explicitly first.');
    }
}
export function getNativeTableAddCellsDimensions(table) {
    const columns = n(table).get('attrs')?.get('columns')?.get('1')?.get('list')?.asArray() ?? invalidOperation('Configure the table layout before adding cells.');
    const rows = table.get('attrs')?.get('rows')?.get('1')?.get('list')?.asArray() ?? invalidOperation('Configure the table layout before adding cells.');
    if (columns.count === 0 || rows.count < 2)
        invalidOperation('Configure at least one table column and one data row before adding cells.');
    return [rows.count, columns.count];
}
export class NativeTableMergedRegion {
    StartRow;
    StartColumn;
    EndRow;
    EndColumn;
    Text;
    constructor(StartRow, StartColumn, EndRow, EndColumn, Text) {
        this.StartRow = StartRow;
        this.StartColumn = StartColumn;
        this.EndRow = EndRow;
        this.EndColumn = EndColumn;
        this.Text = Text;
    }
    *Cells() {
        for (let row = this.StartRow; row <= this.EndRow; row = (row + 1) | 0)
            for (let column = this.StartColumn; column <= this.EndColumn; column = (column + 1) | 0)
                yield [row, column];
    }
}
export const nativeTableMergedRegionJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.TableAddMergedRegionsTool+MergedRegion', constructorParameters: true,
    members: [...['StartRow', 'StartColumn', 'EndRow', 'EndColumn'].map(name => ({ name, type: { kind: 'int32' } })), { name: 'Text', type: { kind: 'string' } }] };
export function validateNativeTableMergedRegion(region, rows, columns) {
    if (n(n(region).Text).length === 0)
        argument('Every merged region needs text.');
    if (region.StartRow < 0 || region.StartColumn < 0 || region.EndRow < region.StartRow || region.EndColumn < region.StartColumn || region.EndRow >= rows || region.EndColumn >= columns)
        throwNativeTableArgumentOutOfRange('region', 'Merged region is outside the configured table grid.');
    if (region.StartRow === region.EndRow && region.StartColumn === region.EndColumn)
        argument('A merged region must contain at least two cells.', 'region');
}
/** Full Source out assignment order, including failed JsonValue.TryGetValue overwriting an out value. */
export function tryReadNativeTableMergeCoordinate(node) {
    let row = -1, column = -1;
    if (!(node instanceof Arr) || node.count !== 2)
        return { success: false, row, column };
    const rowNode = node.getAt(0);
    if (!(rowNode instanceof Val))
        return { success: false, row, column };
    const parsedRow = rowNode.tryGetValue(nativeJsonDomTypes.int32);
    row = parsedRow.value;
    if (!parsedRow.success)
        return { success: false, row, column };
    const columnNode = node.getAt(1);
    if (!(columnNode instanceof Val))
        return { success: false, row, column };
    const parsedColumn = columnNode.tryGetValue(nativeJsonDomTypes.int32);
    column = parsedColumn.value;
    return { success: parsedColumn.success, row, column };
}
export function readNativeTableExistingMergeCells(merges, primitives) {
    const result = primitives.CreateCoordinateSet();
    for (const [key, value] of n(merges)) {
        const cells = value?.asArray() ?? invalid(`table-merges entry '${key}' must contain a cell list.`);
        if (cells.count < 2)
            invalid(`table-merges entry '${key}' must contain at least two cells.`);
        for (const cell of cells) {
            const coordinate = tryReadNativeTableMergeCoordinate(cell);
            if (!coordinate.success)
                invalid(`table-merges entry '${key}' is invalid.`);
            primitives.AddCoordinate(result, coordinate.row, coordinate.column);
        }
    }
    return result;
}
/** The original complete anonymous heading request; reused by both original parent handlers. */
export function createNativeTableHeadingRequest(title) {
    return new Element(serializeNativeJson({ type: 'heading', properties: [{ path: '/attrs/headc/title/value', value: title }] }, {
        kind: 'object', name: 'System.Object', members: [{ name: 'type', type: { kind: 'string' } }, { name: 'properties', type: { kind: 'array', clrArray: true, element: {
                        kind: 'object', name: 'System.Object', members: [{ name: 'path', type: { kind: 'string' } }, { name: 'value', type: { kind: 'string' } }],
                    } } }],
    }, 'default'));
}
