import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, getNativeTableCellRow, ensureNativeTableExistingCellsFit, getNativeTableAddCellsDimensions, NativeTableMergedRegion, validateNativeTableMergedRegion, readNativeTableExistingMergeCells, createNativeTableHeadingRequest, throwNativeTableArgumentOutOfRange, setNativeTableCellPosition, tryGetNativeTableCellIndex, serializeNativeJson, nativeListObject as n, mapNativeListSequence as select } from '../core/index.js';
import { getNativeTableLayoutDefinition } from './native-table-control-tools.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null); }
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
/** Source Handler base contains no business replacement: it records the same two constructor captures. */
class NativeCapturedTableHandler {
    ResourceCatalog;
    AgentContext;
    Bindings;
    constructor(ResourceCatalog, AgentContext, Bindings) {
        this.ResourceCatalog = ResourceCatalog;
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
    }
    Object() { return new Obj(undefined, undefined, this.Bindings.HashContext); }
}
export class NativeTableConfigureLayoutHandler extends NativeCapturedTableHandler {
    async ConfigureAsync(columns, dataRows, label = null, headerHeight = null, rowHeight = null, cancellationToken) {
        if (columns.valueKind !== 'Array' || columns.getArrayLength() === 0)
            argument('columns must be a non-empty JSON array.', 'columns');
        if (dataRows < 1 || dataRows > 100)
            throwNativeTableArgumentOutOfRange('dataRows');
        const actualHeaderHeight = headerHeight ?? 48, actualRowHeight = rowHeight ?? 70;
        if (actualHeaderHeight <= 0 || actualRowHeight <= 0)
            throwNativeTableArgumentOutOfRange('Table row heights must be greater than zero.');
        const b = this.Bindings, table = getNativeTableLayoutDefinition(this.AgentContext.Current, b.Support), requested = [];
        for (const column of columns.enumerateArray()) {
            const title = trimBuilderWhitespace(column.getProperty('title').getString() ?? '');
            if (title.length === 0)
                argument('Every table column needs a title.', 'columns');
            const widthElement = column.tryGetProperty('width'), width = widthElement === undefined ? 180 : b.GetDouble(widthElement);
            if (width <= 0)
                argument('Every table column width must be greater than zero.', 'columns');
            requested.push([title, width]);
        }
        const rowCount = (dataRows + 1) | 0;
        ensureNativeTableExistingCellsFit(table, rowCount, requested.length);
        const attrs = table.get('attrs')?.asObject() ?? invalid('table-v2 must contain an attrs object.');
        const columnDevices = this.Object(), columnSettings = this.Object();
        const columnTracks = [...select(requested, column => { const node = this.Object(); node.set('value', Val.create(column[1], nativeJsonDomTypes.double)); node.set('unit', str('px')); return node; })];
        columnSettings.set('list', new Arr(columnTracks));
        columnDevices.set('1', columnSettings);
        attrs.set('columns', columnDevices);
        const rowDevices = this.Object(), rowSettings = this.Object();
        const rowTracks = [...select(b.Range(0, rowCount), index => { const node = this.Object(); node.set('value', Val.create(index === 0 ? actualHeaderHeight : actualRowHeight, nativeJsonDomTypes.double)); node.set('unit', str('px')); return node; })];
        rowSettings.set('list', new Arr(rowTracks));
        rowDevices.set('1', rowSettings);
        attrs.set('rows', rowDevices);
        attrs.remove('table-merges');
        if (label !== null && !isBuilderWhitespace(label))
            table.set('label', str(trimBuilderWhitespace(label)));
        const children = table.get('children')?.asArray() ?? invalid('table-v2 must expose a children array.');
        for (let index = (children.count - 1) | 0; index >= 0; index = (index - 1) | 0) {
            const child = children.getAt(index)?.asObject() ?? invalid('A table child must be an object.');
            if (text(child.get('type')) === 'heading' && getNativeTableCellRow(child) === 0)
                children.removeAt(index);
        }
        for (const [title] of requested) {
            const request = createNativeTableHeadingRequest(title), heading = await b.Support.BuildFromRequestAsync(request, 1, cancellationToken);
            heading.set('label', str(title));
            setNativeTableCellPosition(heading, 0, b.Count(children, child => getNativeTableCellRow(child?.asObject() ?? null) === 0));
            children.add(heading);
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), cancellationToken);
        return new Result({ columns: requested.length, rows: rowCount, headerCells: requested.length });
    }
}
export class NativeTableAddCellsHandler extends NativeCapturedTableHandler {
    async AddAsync(cells, cancellationToken) {
        if (cells.valueKind !== 'Array' || cells.getArrayLength() === 0)
            argument('cells must be a non-empty JSON array.', 'cells');
        const b = this.Bindings, table = getNativeTableLayoutDefinition(this.AgentContext.Current, b.Support), [rows, columns] = getNativeTableAddCellsDimensions(table), children = n(table.get('children')).asArray(), p = b.Grid.Primitives, occupied = p.CreateCoordinateSet();
        for (const existing of children) {
            const control = existing?.asObject() ?? invalid('A table child must be an object.'), row = tryGetNativeTableCellIndex(control, 'table-row-index');
            if (!row.success)
                invalid('Every table child must have table row and column indexes.');
            const column = tryGetNativeTableCellIndex(control, 'table-col-index');
            if (!column.success)
                invalid('Every table child must have table row and column indexes.');
            p.AddCoordinate(occupied, row.value, column.value);
        }
        const ids = [];
        for (const cell of cells.enumerateArray()) {
            const row = b.GetInt32(cell.getProperty('row')), column = b.GetInt32(cell.getProperty('column'));
            if (row < 1 || row >= rows || column < 0 || column >= columns)
                throwNativeTableArgumentOutOfRange('cells', 'Table cell position is outside the configured data grid.');
            if (!p.AddCoordinate(occupied, row, column))
                invalidOperation(`Table cell (${b.FormatCurrentCultureInt32(row)}, ${b.FormatCurrentCultureInt32(column)}) is already occupied.`);
            const request = new NativeJsonElement(serializeNativeJson({ type: cell.getProperty('type').getString(), properties: cell.getProperty('properties').clone() }, { kind: 'object', name: 'System.Object', members: [{ name: 'type', type: { kind: 'string' } }, { name: 'properties', type: { kind: 'json-element' } }] }, 'default'));
            const control = await b.Support.BuildFromRequestAsync(request, 1, cancellationToken);
            setNativeTableCellPosition(control, row, column);
            children.add(control);
            ids.push(text(n(control.get('id'))));
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), cancellationToken);
        return new Result({ ids });
    }
}
/** Original one-accessor constructor is retained independently of the Catalog-capturing handlers. */
export class NativeTableSetDataCellDisplayLabelsHandler {
    AgentContext;
    Bindings;
    constructor(AgentContext, Bindings) {
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
    }
    async SetAsync(displayLabel, cancellationToken) {
        const b = this.Bindings, table = getNativeTableLayoutDefinition(this.AgentContext.Current, b.Support), children = table.get('children')?.asArray() ?? invalid('table-v2 must expose a children array.');
        let changed = 0;
        for (const node of children) {
            const cell = node?.asObject() ?? invalid('A table child must be an object.'), row = tryGetNativeTableCellIndex(cell, 'table-row-index');
            if (!row.success || row.value < 0)
                invalid('Every table child must have a table row index.');
            if (row.value === 0)
                continue;
            cell.set('displayLabel', Val.create(displayLabel, nativeJsonDomTypes.boolean));
            changed = (changed + 1) | 0;
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), cancellationToken);
        return new Result({ displayLabel, changed });
    }
}
export class NativeTableAddMergedRegionsHandler extends NativeCapturedTableHandler {
    async AddAsync(additionalRows, additionalColumns, regions, rowHeight = null, columnWidth = null, cancellationToken) {
        if (additionalRows < 0 || additionalRows > 50)
            throwNativeTableArgumentOutOfRange('additionalRows');
        if (additionalColumns < 0 || additionalColumns > 50)
            throwNativeTableArgumentOutOfRange('additionalColumns');
        if (regions.valueKind !== 'Array' || regions.getArrayLength() === 0)
            argument('regions must be a non-empty JSON array.', 'regions');
        const actualRowHeight = rowHeight ?? 70, actualColumnWidth = columnWidth ?? 180;
        if (actualRowHeight <= 0 || actualColumnWidth <= 0)
            throwNativeTableArgumentOutOfRange('Appended table sizes must be greater than zero.');
        const b = this.Bindings, table = getNativeTableLayoutDefinition(this.AgentContext.Current, b.Support);
        const columns = table.get('attrs')?.get('columns')?.get('1')?.get('list')?.asArray() ?? invalidOperation('Configure the table layout before adding merged regions.');
        const rows = table.get('attrs')?.get('rows')?.get('1')?.get('list')?.asArray() ?? invalidOperation('Configure the table layout before adding merged regions.');
        if (columns.count === 0 || rows.count === 0)
            invalidOperation('Configure the table layout before adding merged regions.');
        for (let index = 0; index < additionalColumns; index = (index + 1) | 0) {
            const track = this.Object();
            track.set('value', Val.create(actualColumnWidth, nativeJsonDomTypes.double));
            track.set('unit', str('px'));
            columns.add(track);
        }
        for (let index = 0; index < additionalRows; index = (index + 1) | 0) {
            const track = this.Object();
            track.set('value', Val.create(actualRowHeight, nativeJsonDomTypes.double));
            track.set('unit', str('px'));
            rows.add(track);
        }
        const rowCount = rows.count, columnCount = columns.count, children = table.get('children')?.asArray() ?? invalid('table-v2 must expose a children array.'), p = b.Grid.Primitives, usedCells = p.CreateCoordinateSet();
        for (const node of children) {
            const cell = node?.asObject() ?? invalid('A table child must be an object.'), row = tryGetNativeTableCellIndex(cell, 'table-row-index');
            if (!row.success)
                invalid('Every table child must have table row and column indexes.');
            const column = tryGetNativeTableCellIndex(cell, 'table-col-index');
            if (!column.success)
                invalid('Every table child must have table row and column indexes.');
            p.AddCoordinate(usedCells, row.value, column.value);
        }
        const attrs = n(table.get('attrs')).asObject(), merges = attrs.get('table-merges')?.asObject() ?? this.Object();
        attrs.set('table-merges', merges);
        const occupiedByMerge = readNativeTableExistingMergeCells(merges, p), requested = [];
        for (const region of regions.enumerateArray()) {
            const item = new NativeTableMergedRegion(b.GetInt32(region.getProperty('startRow')), b.GetInt32(region.getProperty('startColumn')), b.GetInt32(region.getProperty('endRow')), b.GetInt32(region.getProperty('endColumn')), trimBuilderWhitespace(region.getProperty('text').getString() ?? ''));
            validateNativeTableMergedRegion(item, rowCount, columnCount);
            for (const [row, column] of item.Cells()) {
                const label = () => `Merged region (${b.FormatCurrentCultureInt32(item.StartRow)}, ${b.FormatCurrentCultureInt32(item.StartColumn)}) to (${b.FormatCurrentCultureInt32(item.EndRow)}, ${b.FormatCurrentCultureInt32(item.EndColumn)})`;
                if (p.ContainsCoordinate(usedCells, row, column))
                    invalidOperation(label() + ' overlaps an existing table cell.');
                if (!p.AddCoordinate(occupiedByMerge, row, column))
                    invalidOperation(label() + ' overlaps another merged region.');
            }
            requested.push(item);
        }
        const ids = [];
        for (const region of requested) {
            const mergeCells = new Arr();
            for (const [row, column] of region.Cells()) {
                const cell = new Arr();
                cell.add(Val.create(row, nativeJsonDomTypes.int32));
                cell.add(Val.create(column, nativeJsonDomTypes.int32));
                mergeCells.add(cell);
            }
            merges.set(b.FormatCurrentCultureInt32(region.StartRow) + ',' + b.FormatCurrentCultureInt32(region.StartColumn), mergeCells);
            const request = createNativeTableHeadingRequest(region.Text), heading = await b.Support.BuildFromRequestAsync(request, 1, cancellationToken);
            heading.set('label', str(region.Text));
            setNativeTableCellPosition(heading, region.StartRow, region.StartColumn);
            children.add(heading);
            ids.push(text(n(heading.get('id'))));
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), cancellationToken);
        return new Result({ ids, rows: rowCount, columns: columnCount });
    }
}
export const nativeTableConfigureLayoutParameters = [{ "Name": "columns", "ClrType": "System.Text.Json.JsonElement", "Description": "Ordered header columns. A width is in pixels; omitted widths default to 180.", "Optional": false }, { "Name": "dataRows", "ClrType": "System.Int32", "Description": "Number of editable rows below the generated header row.", "Optional": false }, { "Name": "label", "ClrType": "System.String", "Description": "Optional table label.", "Optional": true, "DefaultValue": null }, { "Name": "headerHeight", "ClrType": "System.Nullable`1[System.Double]", "Description": "Optional header row height in pixels; defaults to 48.", "Optional": true, "DefaultValue": null }, { "Name": "rowHeight", "ClrType": "System.Nullable`1[System.Double]", "Description": "Optional data row height in pixels; defaults to 70.", "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeTableConfigureLayoutInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"columns\", \"dataRows\"],\n  \"properties\": {\n    \"label\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 200 },\n    \"columns\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"maxItems\": 50,\n      \"items\": {\n        \"type\": \"object\",\n        \"additionalProperties\": false,\n        \"required\": [\"title\"],\n        \"properties\": {\n          \"title\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 200 },\n          \"width\": { \"type\": \"number\", \"exclusiveMinimum\": 0 }\n        }\n      }\n    },\n    \"dataRows\": { \"type\": \"integer\", \"minimum\": 1, \"maximum\": 100 },\n    \"headerHeight\": { \"type\": \"number\", \"exclusiveMinimum\": 0 },\n    \"rowHeight\": { \"type\": \"number\", \"exclusiveMinimum\": 0 }\n  }\n}";
export class NativeTableConfigureLayoutTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "table_configure_layout";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeTableConfigureLayoutTool.ToolName; }
    get EventDisplayName() { return "Configure Table Layout"; }
    get Description() { return "Configure a table-v2 grid and create its header cells from approved heading Samples. Existing non-header cells are preserved when they still fit the requested grid."; }
    get InputSchemaJson() { return nativeTableConfigureLayoutInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["label"]); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        const handler = new NativeTableConfigureLayoutHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeTableConfigureLayoutParameters);
    }
}
export const nativeTableAddCellsParameters = [{ "Name": "cells", "ClrType": "System.Text.Json.JsonElement", "Description": "Controls to add. Row zero is reserved for headers created by table_configure_layout.", "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeTableAddCellsInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"cells\"],\n  \"properties\": {\n    \"cells\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"items\": {\n        \"type\": \"object\",\n        \"additionalProperties\": false,\n        \"required\": [\"row\", \"column\", \"type\", \"properties\"],\n        \"properties\": {\n          \"row\": { \"type\": \"integer\", \"minimum\": 1 },\n          \"column\": { \"type\": \"integer\", \"minimum\": 0 },\n          \"type\": { \"type\": \"string\", \"minLength\": 1 },\n          \"properties\": { \"type\": \"array\" }\n        }\n      }\n    }\n  }\n}";
export class NativeTableAddCellsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "table_add_cells";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeTableAddCellsTool.ToolName; }
    get EventDisplayName() { return "Add Table Cells"; }
    get Description() { return "Add sample-based controls to unoccupied table-v2 cells. Placement is validated against the configured table grid."; }
    get InputSchemaJson() { return nativeTableAddCellsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        const handler = new NativeTableAddCellsHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.AddAsync(...args);
        return this.bindings.BindHandler(execute, nativeTableAddCellsParameters);
    }
}
export const nativeTableSetDataCellDisplayLabelsParameters = [{ "Name": "displayLabel", "ClrType": "System.Boolean", "Description": "Whether input-control titles should be displayed.", "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeTableSetDataCellDisplayLabelsInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"displayLabel\"],\n  \"properties\": {\n    \"displayLabel\": { \"type\": \"boolean\" }\n  }\n}";
export class NativeTableSetDataCellDisplayLabelsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "table_set_data_cell_display_labels";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeTableSetDataCellDisplayLabelsTool.ToolName; }
    get EventDisplayName() { return "Set Table Cell Labels"; }
    get Description() { return "Set displayLabel for every data-row control in table-v2 while preserving each control's label text. Header cells are never changed."; }
    get InputSchemaJson() { return nativeTableSetDataCellDisplayLabelsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["displayLabel"]); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        const handler = new NativeTableSetDataCellDisplayLabelsHandler(execution.AgentContext, execution);
        const execute = (...args) => handler.SetAsync(...args);
        return this.bindings.BindHandler(execute, nativeTableSetDataCellDisplayLabelsParameters);
    }
}
export const nativeTableAddMergedRegionsParameters = [{ "Name": "additionalRows", "ClrType": "System.Int32", "Description": "Rows to append before merging. Use zero when the existing grid is sufficient.", "Optional": false }, { "Name": "additionalColumns", "ClrType": "System.Int32", "Description": "Columns to append before merging. Use zero when the existing grid is sufficient.", "Optional": false }, { "Name": "regions", "ClrType": "System.Text.Json.JsonElement", "Description": "Merged regions, each with inclusive start/end coordinates and the text placed in its anchor cell.", "Optional": false }, { "Name": "rowHeight", "ClrType": "System.Nullable`1[System.Double]", "Description": "Height in pixels for appended rows; defaults to 70.", "Optional": true, "DefaultValue": null }, { "Name": "columnWidth", "ClrType": "System.Nullable`1[System.Double]", "Description": "Width in pixels for appended columns; defaults to 180.", "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeTableAddMergedRegionsInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"additionalRows\", \"additionalColumns\", \"regions\"],\n  \"properties\": {\n    \"additionalRows\": { \"type\": \"integer\", \"minimum\": 0, \"maximum\": 50 },\n    \"additionalColumns\": { \"type\": \"integer\", \"minimum\": 0, \"maximum\": 50 },\n    \"rowHeight\": { \"type\": \"number\", \"exclusiveMinimum\": 0 },\n    \"columnWidth\": { \"type\": \"number\", \"exclusiveMinimum\": 0 },\n    \"regions\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"maxItems\": 20,\n      \"items\": {\n        \"type\": \"object\",\n        \"additionalProperties\": false,\n        \"required\": [\"startRow\", \"startColumn\", \"endRow\", \"endColumn\", \"text\"],\n        \"properties\": {\n          \"startRow\": { \"type\": \"integer\", \"minimum\": 0 },\n          \"startColumn\": { \"type\": \"integer\", \"minimum\": 0 },\n          \"endRow\": { \"type\": \"integer\", \"minimum\": 0 },\n          \"endColumn\": { \"type\": \"integer\", \"minimum\": 0 },\n          \"text\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 500 }\n        }\n      }\n    }\n  }\n}";
export class NativeTableAddMergedRegionsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "table_add_merged_regions";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeTableAddMergedRegionsTool.ToolName; }
    get EventDisplayName() { return "Add Table Merged Regions"; }
    get Description() { return "Extend a table-v2 grid when needed, then add merged, empty-cell regions containing text. Existing cells and merged regions are never overwritten."; }
    get InputSchemaJson() { return nativeTableAddMergedRegionsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        const handler = new NativeTableAddMergedRegionsHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.AddAsync(...args);
        return this.bindings.BindHandler(execute, nativeTableAddMergedRegionsParameters);
    }
}
