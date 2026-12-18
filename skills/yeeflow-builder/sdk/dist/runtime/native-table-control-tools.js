import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeTableGridSupport, setNativeTableCellPosition, validateNativeTableTrack, applyNativeControlToolOverrides, NativeFormJsonPointer, nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const integer = (value) => n(value).getValue(nativeJsonDomTypes.int32);
/** Complete original TableConfigureLayoutTool.GetTable, using the sole full ControlToolSupport. */
export function getNativeTableLayoutDefinition(context, support) {
    const table = support.GetCurrentDefinition(context);
    if (text(table.get('type')) !== 'table-v2')
        throw new NativeChildRuntimeError('InvalidOperationException', "The table layout Tools require the current root control to be type 'table-v2'.");
    return table;
}
/** Every original handler in TableGridTools, TableConfigureDimensionsTool and TableApplyFormulaTool. */
export class NativeTableControlToolHandlers {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    Object() { return new Obj(undefined, undefined, this.Context.HashContext); }
    Position(row, column) { return this.Context.FormatCurrentCultureInt32(row) + ',' + this.Context.FormatCurrentCultureInt32(column); }
    async ConfigureGrid(rows, columns, label, ct) {
        if (rows < 1 || rows > 100 || columns < 1 || columns > 50)
            argument('Grid limits: 1–100 rows, 1–50 columns.');
        const b = this.Context, table = getNativeTableLayoutDefinition(b.AgentContext.Current, b.Support);
        for (const [row, column] of b.Coordinates(b.Grid.Occupied(table)))
            if (row >= rows || column >= columns)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Resizing would discard an existing cell or merge.');
        const attrs = n(table.get('attrs')).asObject();
        for (const [name, count, defaultSize] of [['rows', rows, 70], ['columns', columns, 180]]) {
            const previous = attrs.get(name);
            let devices;
            if (previous instanceof Obj)
                devices = previous;
            else {
                devices = this.Object();
                const settings = this.Object();
                settings.set('list', new Arr());
                devices.set('1', settings);
            }
            for (const [, value] of devices) {
                const tracks = n(n(value).get('list')).asArray();
                while (tracks.count > count)
                    tracks.removeAt((tracks.count - 1) | 0);
                while (tracks.count < count) {
                    const track = this.Object();
                    track.set('value', Val.create(defaultSize, nativeJsonDomTypes.int32));
                    track.set('unit', str('px'));
                    tracks.add(track);
                }
            }
            if (devices.parent === null)
                attrs.set(name, devices);
        }
        if (label !== null)
            table.set('label', str(label));
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), ct);
        return new Result({ rows, columns });
    }
    async UpsertCells(cells, ct) {
        const b = this.Context, table = getNativeTableLayoutDefinition(b.AgentContext.Current, b.Support), children = n(table.get('children')).asArray();
        const mergeNode = n(table.get('attrs')).get('table-merges'), merges = mergeNode instanceof Obj ? mergeNode : this.Object();
        if (merges.parent === null)
            n(table.get('attrs')).set('table-merges', merges);
        const results = [];
        for (const input of cells.enumerateArray()) {
            const idValue = input.tryGetProperty('controlId'), id = idValue === undefined ? null : idValue.getString();
            let cell = id === null ? null : b.SingleOrDefault(where(children, node => node instanceof Obj), node => text(node.get('id')) === id);
            if (id !== null && cell === null)
                argument('controlId is not an existing direct table cell.');
            const create = cell === null;
            if (create) {
                const type = input.getProperty('type').getString(), sample = await b.Support.LoadDefaultControlSampleAsync(type, ct);
                cell = this.Object();
                cell.set('id', str(b.NextGuid()));
                cell.set('type', str(type));
                cell.set('label', str(input.getProperty('label').getString()));
                cell.set('attrs', this.Object());
                if (sample.get('children') instanceof Arr)
                    argument('Table cells must be primitive controls; nested layout controls require their own builder.');
                for (const key of ['ver', 'showtime', 'date_picker', 'displayStyle']) {
                    const value = sample.get('attrs')?.get(key);
                    if (value !== undefined && value !== null)
                        n(cell.get('attrs')).set(key, value.deepClone());
                }
            }
            else {
                const typeValue = input.tryGetProperty('type');
                if (typeValue !== undefined && typeValue.getString() !== text(n(n(cell).get('type'))))
                    argument('Changing an existing cell type is not an attribute update.');
            }
            const oldRow = create ? -1 : integer(n(n(cell).get('attrs')).get('table-row-index')), oldColumn = create ? -1 : integer(n(n(cell).get('attrs')).get('table-col-index'));
            const placement = create || any(['row', 'column', 'rowSpan', 'columnSpan'], key => input.tryGetProperty(key) !== undefined);
            if (placement) {
                const previous = merges.get(this.Position(oldRow, oldColumn)), oldMerge = previous instanceof Arr ? previous : null;
                const oldRowSpan = oldMerge === null ? 1 : (b.Max(oldMerge, node => integer(n(node).get(0))) - oldRow + 1) | 0;
                const oldColumnSpan = oldMerge === null ? 1 : (b.Max(oldMerge, node => integer(n(node).get(1))) - oldColumn + 1) | 0;
                const read = (key, fallback) => { const value = input.tryGetProperty(key); return value === undefined ? fallback : b.GetInt32(value); };
                const row = read('row', oldRow), column = read('column', oldColumn), rs = read('rowSpan', oldRowSpan), cs = read('columnSpan', oldColumnSpan);
                if (row < 0 || column < 0 || rs < 1 || cs < 1)
                    argument('Create requires a valid row/column and positive spans.');
                if (!create) {
                    children.remove(cell);
                    merges.remove(this.Position(oldRow, oldColumn));
                }
                const occupied = b.Grid.Occupied(table), rowCount = n(n(n(n(table.get('attrs')).get('rows')).get('1')).get('list')).asArray().count;
                const columnCount = n(n(n(n(table.get('attrs')).get('columns')).get('1')).get('list')).asArray().count, coords = new Arr();
                for (let r = row; r < ((row + rs) | 0); r = (r + 1) | 0)
                    for (let c = column; c < ((column + cs) | 0); c = (c + 1) | 0) {
                        if (r >= rowCount || c >= columnCount || b.Grid.Primitives.ContainsCoordinate(occupied, r, c))
                            argument('Cell/span overlaps an existing cell or exceeds the grid.');
                        coords.add(new Arr([Val.create(r, nativeJsonDomTypes.int32), Val.create(c, nativeJsonDomTypes.int32)]));
                    }
                if (Math.imul(rs, cs) > 1)
                    merges.set(this.Position(row, column), coords);
                setNativeTableCellPosition(n(cell), row, column);
                children.add(cell);
            }
            const label = input.tryGetProperty('label');
            if (label !== undefined)
                n(cell).set('label', str(label.getString()));
            const display = input.tryGetProperty('displayLabel');
            if (display !== undefined)
                n(cell).set('displayLabel', new Arr([null, Val.create(display.getBoolean(), nativeJsonDomTypes.boolean)]));
            const cellType = text(n(n(cell).get('type'))), schema = await b.Support.LoadControlConfigurationsAsync(cellType, ct);
            let properties = input.tryGetProperty('properties') ?? b.SerializeDefaultEmptyObjectArrayToElement();
            properties = b.Grid.NormalizeProperties(schema, n(cell), properties);
            const contract = await b.Support.LoadControlToolContractAsync(cellType, ct, true);
            applyNativeControlToolOverrides(n(cell), properties, contract, false, true, b.Support.Bindings.CurrentCulture, b.Support.Bindings.Normalization, b.HashContext);
            if (create)
                for (const [key] of where(contract.Properties, pair => n(pair[1]).Required))
                    if (NativeFormJsonPointer.Get(n(cell), key, b.Support.Bindings.CurrentCulture) === null)
                        argument(`Control type '${cellType}' requires property '${key}' or its documented children.`);
            const issues = [];
            await new NativeWorkflowFormDefinitionValidator(b.Support.Bindings.ResourceCatalog, b.FormValidatorBindings).ValidateControlAsync(n(cell), cellType, '$', issues, ct);
            if (issues.length > 0)
                return Result.Reject('table_cell_properties_invalid', 'Cell properties failed Schema validation.', { issues });
            results.push({ id: text(n(n(cell).get('id'))), label: text(n(cell).get('label')), row: integer(n(n(cell).get('attrs')).get('table-row-index')), column: integer(n(n(cell).get('attrs')).get('table-col-index')) });
        }
        b.Grid.Validate(table, false);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), ct);
        return new Result({ cells: results });
    }
    async ApplyFormula(controlId, path, formulaArtifactRunId, errorFormulaArtifactRunId = null, validationId = null, errorMessage = null, ct) {
        const b = this.Context, current = b.AgentContext.GetRequired(b.ContextType), pending = b.ClonePendingFormulaArtifacts(n(current.State).PendingFormulaArtifacts);
        const read = (id) => {
            const removed = b.RemovePendingFormulaArtifact(pending, id);
            if (!removed.Removed)
                argument('Formula artifact must be pending for this table and can be consumed only once.');
            const expression = n(Node.parse(n(removed.Value).Expression.getRawText(), undefined, {}, b.HashContext)).asArray();
            if (expression.count === 0)
                argument('Formula must not be empty.');
            return expression;
        };
        const table = getNativeTableLayoutDefinition(current, b.Support), target = b.SingleOrDefault(where(n(table.get('children')).asArray(), node => node instanceof Obj), cell => text(cell.get('id')) === controlId) ?? argument('Unknown table cell controlId.');
        const type = text(n(target.get('type'))), schema = await b.Support.LoadControlConfigurationsAsync(type, ct), property = b.Grid.Property(schema, path);
        if (path === '/attrs/control_validation') {
            const blankBinding = () => { const binding = text(target.get('binding')); return binding === null || isBuilderWhitespace(binding); };
            if (text(property.get('valueType')) !== 'array' || blankBinding() || (errorFormulaArtifactRunId === null) === (errorMessage === null))
                argument('Validation needs a supported bound cell and separate condition/error artifacts.');
            const previous = n(target.get('attrs')).get('control_validation'), rules = previous instanceof Arr ? previous : new Arr();
            let rule;
            if (validationId === null) {
                rule = this.Object();
                rule.set('id', str(b.NextGuid()));
                rule.set('controlId', str(controlId));
            }
            else
                rule = b.SingleOrDefault(where(rules, node => node instanceof Obj), entry => text(entry.get('id')) === validationId) ?? argument('Unknown validationId.');
            rule.set('formulas', read(formulaArtifactRunId));
            if (errorMessage === null)
                rule.set('error', read(errorFormulaArtifactRunId));
            else {
                const token = this.Object();
                token.set('type', str('str'));
                token.set('value', str(errorMessage));
                rule.set('error', new Arr([token]));
            }
            if (validationId === null)
                rules.add(rule);
            if (rules.parent === null)
                n(target.get('attrs')).set('control_validation', rules);
        }
        else {
            if (property.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) !== true || text(property.get('valueType')) !== 'array' || errorFormulaArtifactRunId !== null || errorMessage !== null || validationId !== null)
                argument('Path must be an isFormula array property. Display rules use control_upsert_dynamic_display_rule.');
            NativeFormJsonPointer.SetElement(target, path, b.SerializeDefaultNodeToElement(read(formulaArtifactRunId)), b.HashContext);
        }
        const issues = [];
        await new NativeWorkflowFormDefinitionValidator(b.Support.Bindings.ResourceCatalog, b.FormValidatorBindings).ValidateControlAsync(target, type, '$', issues, ct);
        if (issues.length > 0)
            return Result.Reject('table_formula_invalid', 'Formula property failed Schema validation.', { issues });
        await b.AgentContext.UpdateStateAsync(b.ContextType, value => b.WithTableState(value.State, () => ({ Definition: b.SerializeDefaultNodeToElement(table), PendingFormulaArtifacts: pending })), ct);
        return new Result({ applied: true, controlId, path });
    }
}
/** Original nested Handler captures the actual accessor when CreateHandler runs. */
export class NativeTableConfigureDimensionsHandler {
    AgentContext;
    Context;
    constructor(AgentContext, Context) {
        this.AgentContext = AgentContext;
        this.Context = Context;
    }
    async ConfigureAsync(device = 1, label = null, columns = null, rows = null, cancellationToken) {
        if (device < 1 || device > 3)
            argument('device must be 1, 2 or 3.');
        if (label === null && columns === null && rows === null)
            argument('Provide label, columns or rows.');
        if (label !== null && (isBuilderWhitespace(label) || label.length > 200))
            argument('label must contain 1–200 characters.');
        const b = this.Context, table = b.Support.GetCurrentDefinition(this.AgentContext.Current);
        if (text(table.get('type')) !== 'table-v2')
            invalid('Expected table-v2.');
        const attrs = n(table.get('attrs')).asObject();
        for (const [name, list] of [['columns', columns], ['rows', rows]]) {
            if (list === null)
                continue;
            const count = attrs.get(name)?.get('1')?.get('list')?.asArray().count ?? invalid('Configure the PC grid first.');
            if (list.valueKind !== 'Array' || list.getArrayLength() !== count || count === 0)
                argument(`${name} must contain exactly ${b.FormatCurrentCultureInt32(count)} tracks; this tool cannot resize the grid.`);
            for (const track of list.enumerateArray())
                validateNativeTableTrack(track, name === 'rows', b.Grid.Primitives);
            const devices = n(attrs.get(name)).asObject(), settings = devices.get(b.FormatCurrentCultureInt32(device))?.asObject() ?? new Obj(undefined, undefined, b.HashContext);
            settings.set('list', Node.parse(list.getRawText(), undefined, {}, b.HashContext));
            if (settings.parent === null)
                devices.set(b.FormatCurrentCultureInt32(device), settings);
        }
        if (label !== null)
            table.set('label', str(label));
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(table), cancellationToken);
        return new Result({ configured: true, device });
    }
}
export const nativeTableConfigureGridParameters = [{ "Name": "rows", "ClrType": "System.Int32", "Description": null, "Optional": false }, { "Name": "columns", "ClrType": "System.Int32", "Description": null, "Optional": false }, { "Name": "label", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "ct", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": false }];
export class NativeTableConfigureGridTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "table_configure_grid"; }
    get EventDisplayName() { return "Configure Table Grid"; }
    get Description() { return "Set the fixed table-v2 grid size without creating a header or cells. Preserves existing cells, merges, IDs and track sizes. Appended tracks use 180px columns and 70px rows; use table_configure_dimensions for individual device sizes. Cannot shrink across occupied cells or merges."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["label"]); }
    CreateHandler(context) {
        const handler = new NativeTableControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ConfigureGrid(...args);
        return this.bindings.BindHandler('ConfigureGrid', execute, nativeTableConfigureGridParameters);
    }
}
export const nativeTableUpsertCellsParameters = [{ "Name": "cells", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "ct", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": false }];
export const nativeTableUpsertCellsInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"cells\"],\"properties\":{\"cells\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"type\":\"object\",\"additionalProperties\":false,\"properties\":{\n\"controlId\":{\"type\":\"string\"},\"type\":{\"type\":\"string\"},\"row\":{\"type\":\"integer\",\"minimum\":0},\"column\":{\"type\":\"integer\",\"minimum\":0},\"rowSpan\":{\"type\":\"integer\",\"minimum\":1},\"columnSpan\":{\"type\":\"integer\",\"minimum\":1},\"label\":{\"type\":\"string\"},\"displayLabel\":{\"type\":\"boolean\"},\"properties\":{\"type\":\"array\",\"items\":{\"type\":\"object\",\"required\":[\"path\",\"value\"],\"properties\":{\"path\":{\"type\":\"string\"},\"value\":{}}}}\n}}}}}";
export class NativeTableUpsertCellsTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "table_upsert_cells"; }
    get EventDisplayName() { return "Configure Table Cells"; }
    get Description() { return "Create or update fixed table cells, including row zero. On create supply type,row,column,label; optional rowSpan/columnSpan merge a rectangle and may contain any supported control. On update supply existing controlId; omit unchanged placement/spans/properties to preserve them. Properties accept all documented static Schema paths, not just key properties. Static objects are merged by documented leaves; scalar responsive values set PC only (or provide an explicit device array). Formula properties, validation and Action bindings require dedicated tools. Never rebuild an existing cell just to change its properties."; }
    get InputSchemaJson() { return nativeTableUpsertCellsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeTableControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.UpsertCells(...args);
        return this.bindings.BindHandler('UpsertCells', execute, nativeTableUpsertCellsParameters);
    }
}
export const nativeTableConfigureDimensionsParameters = [{ "Name": "device", "ClrType": "System.Int32", "Description": null, "Optional": true, "DefaultValue": 1 }, { "Name": "label", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "columns", "ClrType": "System.Nullable`1[System.Text.Json.JsonElement]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "rows", "ClrType": "System.Nullable`1[System.Text.Json.JsonElement]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeTableConfigureDimensionsInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"properties\":{\n  \"device\":{\"type\":\"integer\",\"enum\":[1,2,3]},\n  \"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n  \"columns\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"type\":\"object\"}},\n  \"rows\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"type\":\"object\"}}\n},\"anyOf\":[{\"required\":[\"label\"]},{\"required\":[\"columns\"]},{\"required\":[\"rows\"]}]}";
export class NativeTableConfigureDimensionsTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "table_configure_dimensions"; }
    get EventDisplayName() { return "Configure Table Dimensions"; }
    get Description() { return "Update a table-v2 label and/or complete column/row sizing lists for one device (1 PC, 2 Pad, 3 Mobile). Track counts must match the existing grid. Preserves all cells, merges, and other device settings. Each track uses {sizing:default,value:number,unit:px|%|fr|em|rem|vw|vh|auto}, or {sizing:minmax,min:number,minU:unit,max:number,maxU:unit}. Rows do not support % or em. Use value:null with auto."; }
    get InputSchemaJson() { return nativeTableConfigureDimensionsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["device", "label"]); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeTableConfigureDimensionsHandler(execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler('ConfigureDimensions', execute, nativeTableConfigureDimensionsParameters);
    }
}
export const nativeTableApplyFormulaParameters = [{ "Name": "controlId", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "path", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "formulaArtifactRunId", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "errorFormulaArtifactRunId", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "validationId", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "errorMessage", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "ct", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeTableApplyFormulaTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "table_apply_formula"; }
    get EventDisplayName() { return "Apply Table Cell Formula"; }
    get Description() { return "Apply a pending Formula Agent artifact to a cell's Schema-marked isFormula array property. For custom validation use path=/attrs/control_validation and additionally provide errorMessage for a literal message, or errorFormulaArtifactRunId for a computed message: formulaArtifactRunId is the boolean failure condition, errorFormulaArtifactRunId is the string error message. Never send formula tokens. Existing validation rules are preserved; optional validationId updates an existing rule in place."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["controlId"]); }
    CreateHandler(context) {
        const handler = new NativeTableControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ApplyFormula(...args);
        return this.bindings.BindHandler('ApplyFormula', execute, nativeTableApplyFormulaParameters);
    }
}
