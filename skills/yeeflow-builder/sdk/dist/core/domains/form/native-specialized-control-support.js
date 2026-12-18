import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, singleNativeListSequence as single, filterNativeListSequence as filter } from '../list/native-definition-projection.js';
import { visitNativeControlToolTree as visit } from './native-control-tool-support.js';
import { NativeControlRecordSortValidationCore } from './native-control-record-sort-validation.js';
import { NativeFormJsonPointer } from './native-json-pointer.js';
export class NativeKanbanField {
    Id;
    Label;
    Type;
    constructor(Id, Label, Type) {
        this.Id = Id;
        this.Label = Label;
        this.Type = Type;
    }
}
export class NativeGanttField {
    Id;
    Label;
    Type;
    FieldId;
    Multiple;
    constructor(Id, Label, Type, FieldId, Multiple) {
        this.Id = Id;
        this.Label = Label;
        this.Type = Type;
        this.FieldId = FieldId;
        this.Multiple = Multiple;
    }
}
export const nativeKanbanFieldJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.KanbanField', constructorParameters: true,
    members: ['Id', 'Label', 'Type'].map(name => ({ name, type: { kind: 'string' } })) };
export const nativeGanttFieldJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.GanttField', constructorParameters: true,
    members: [...['Id', 'Label', 'Type', 'FieldId'].map(name => ({ name, type: { kind: 'string' } })), { name: 'Multiple', type: { kind: 'boolean', nullable: true } }] };
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const value = (text) => Val.create(text, nativeJsonDomTypes.string);
const blank = (text) => text === null || isBuilderWhitespace(text);
const objects = (array) => filter(array, node => node instanceof Obj);
function minimumCoordinate(values, index) {
    let minimum = values[0][index];
    for (let at = 1; at < values.length; at++)
        if (values[at][index] < minimum)
            minimum = values[at][index];
    return minimum;
}
function maximumCoordinate(values, index) {
    let maximum = values[0][index];
    for (let at = 1; at < values.length; at++)
        if (values[at][index] > maximum)
            maximum = values[at][index];
    return maximum;
}
/** All pure KanbanSupport members. Runtime owns the original typed-context and Catalog overloads. */
export class NativeKanbanSupportCore {
    Primitives;
    RecordSort;
    constructor(Primitives, RecordSort) {
        this.Primitives = Primitives;
        this.RecordSort = RecordSort;
    }
    Validate(root, intent, hasPendingFormulas = false, hostFields = null, validateRecordSort = true) {
        const data = n(root).get('attrs')?.get('data')?.asObject() ?? invalid('Kanban data is required.');
        const source = n(intent).get('dataSource')?.asObject() ?? invalid('Trusted dataSource is required.');
        if (text(data.get('list')?.get('ListID')) !== text(source.get('ListID')))
            invalid('Kanban source differs from trusted dataSource.');
        this.Field(intent, text(data.get('cateField')) ?? invalid('Kanban category field is required.'));
        this.Region(root, 'body');
        this.Region(root, 'footer');
        if (n(root.get('children')).asArray().count !== 2)
            invalid('Kanban requires exactly body and footer.');
        const categorySort = data.get('cateSort')?.get('SortName');
        if (categorySort instanceof Val)
            this.Field(intent, text(categorySort));
        const sort = validateRecordSort ? data.get('sort') : null;
        if (sort instanceof Arr) {
            const issue = this.RecordSort.Check(sort, data.get('list')?.get('ListID')?.toString() ?? null, intent, hostFields, true);
            if (issue !== null)
                invalid(issue.Message);
        }
        const filters = (array) => {
            for (const filter of array ?? []) {
                if (!(filter instanceof Obj))
                    continue;
                const left = filter.get('left');
                if (left instanceof Val)
                    this.Field(intent, text(left));
                const group = filter.get('conditions');
                if (group instanceof Arr)
                    filters(group);
            }
        };
        const filter = data.get('filter');
        filters(filter instanceof Arr ? filter : null);
        const ids = new Set();
        visit(root, 0, node => { ids.add(text(n(node.get('id')))); });
        const actions = new Set();
        const actionArray = root.get('attrs')?.get('actions')?.asArray();
        for (const action of actionArray ?? []) {
            if (!(action instanceof Obj))
                continue;
            const id = text(n(action.get('id')));
            if (actions.has(id))
                invalid('Kanban local actions require unique IDs and coll type.');
            actions.add(id);
            if (text(action.get('type')) !== 'coll')
                invalid('Kanban local actions require unique IDs and coll type.');
        }
        visit(root, 0, node => {
            if (node.containsKey('binding'))
                invalid('Kanban cards cannot bind form inputs.');
            const field = node.get('attrs')?.get('obj-f');
            if (field instanceof Val)
                this.Field(intent, text(field));
            const reference = node.get('attrs')?.get('control_action');
            if (reference instanceof Val && !actions.has(text(reference)))
                invalid('Kanban button references an unknown local Action.');
            for (const rule of node.get('attrs')?.get('control_display')?.asArray() ?? []) {
                if (!(rule instanceof Obj))
                    continue;
                if (!ids.has(text(n(rule.get('controlId')))))
                    invalid('Kanban display rule references a missing control.');
                const category = n(rule.get('formulas')).toJsonString().includes('__ctx_kanban');
                if (category && text(n(rule.get('controlId'))) !== text(n(root.get('id'))))
                    invalid('Category rules must target the Kanban root.');
            }
        });
        const references = (node) => {
            if (node instanceof Obj) {
                if (text(node.get('exprType')) === 'variable_ctx') {
                    const ctx = text(node.get('ctx')), id = text(node.get('id'));
                    if (ctx === '__ctx_coll' && id !== 'ListDataID') {
                        const field = this.Field(intent, id ?? '');
                        if (text(node.get('valueType')) !== field.Type)
                            invalid(`Kanban field '${id ?? ''}' requires formula valueType '${field.Type ?? ''}'.`);
                    }
                    else if (ctx === '__ctx_kanban' && id !== '_cate' && id !== '_count')
                        invalid('Invalid Kanban category reference.');
                    else if (ctx !== '__ctx_coll' && ctx !== '__ctx_kanban')
                        invalid('Foreign record context in Kanban.');
                }
                for (const [, child] of node)
                    references(child);
            }
            else if (node instanceof Arr)
                for (const child of node)
                    references(child);
        };
        references(root);
        if (hasPendingFormulas)
            invalid('Kanban has unapplied Formula artifacts.');
    }
    Node(type) {
        const node = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
        node.set('id', value(this.Primitives.NextGuid()));
        node.set('type', value(type));
        node.set('attrs', new Obj(undefined, undefined, this.Primitives.JsonDomHashContext));
        node.set('children', new Arr());
        return node;
    }
    Obj(parent, key) {
        const existing = n(parent).get(key);
        if (existing instanceof Obj)
            return existing;
        const created = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
        parent.set(key, created);
        return created;
    }
    Field(intent, id) {
        const fieldArray = n(intent).get('fields');
        if (!(fieldArray instanceof Arr))
            invalid('dependency_required: trusted intent.fields is missing.');
        const field = this.Primitives.SingleOrDefaultEnumerable(objects(fieldArray), field => text(field.get('id') ?? field.get('FieldName')) === id)
            ?? invalid(`Unknown trusted field '${id ?? ''}'.`);
        const label = text(field.get('label') ?? field.get('DisplayName')), type = text(field.get('type') ?? field.get('Type'));
        if (blank(label) || blank(type))
            invalid(`Trusted field '${id ?? ''}' requires a label and type.`);
        return new NativeKanbanField(id, label, type);
    }
    Variable(field) {
        const node = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
        node.set('exprType', value('variable_ctx'));
        node.set('valueType', value(n(field).Type));
        node.set('id', value(field.Id));
        node.set('ctx', value('__ctx_coll'));
        node.set('type', value('expr'));
        node.set('name', value('Collection item:' + (field.Label ?? '')));
        return node;
    }
    Region(root, region) { return single(objects(n(n(root).get('children')).asArray()), node => text(node.get('type')) === 'kanban-' + (region ?? '')); }
    Find(root, id) {
        let result = null;
        visit(root, 0, node => { if (text(node.get('id')) === id)
            result = node; });
        return result ?? argument(`Control '${id ?? ''}' is not in the target region.`);
    }
    Contains(root, target) { let found = false; visit(root, 0, node => { if (node === target)
        found = true; }); return found; }
    Summary(root) {
        const nodes = [];
        visit(root, 0, node => {
            nodes.push({ id: node.get('id'), type: node.get('type'), label: node.get('label'),
                field: node.get('attrs')?.get('obj-f') ?? null, parentId: node.parent?.parent?.get('id') ?? null });
        });
        return nodes;
    }
    EnsureUnreferenced(root, node) {
        const ids = new Set();
        visit(node, 0, current => { ids.add(text(n(current.get('id')))); });
        const scan = (current) => {
            if (current === node)
                return;
            if (current instanceof Obj)
                for (const [key, child] of current) {
                    if (key === 'controlId' && child instanceof Val && ids.has(text(child)))
                        invalid('Remove referencing display rules before deleting this control.');
                    scan(child);
                }
            else if (current instanceof Arr)
                for (const child of current)
                    scan(child);
        };
        scan(root);
    }
}
/** All pure GanttSupport members and its entire validation flow. */
export class NativeGanttSupportCore {
    Primitives;
    RecordSort;
    constructor(Primitives, RecordSort) {
        this.Primitives = Primitives;
        this.RecordSort = RecordSort;
    }
    Obj(owner, name) {
        const existing = n(owner).get(name);
        if (existing instanceof Obj)
            return existing;
        const created = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
        owner.set(name, created);
        return created;
    }
    Field(intent, id) {
        const fields = n(intent).get('fields')?.asArray();
        const field = fields === undefined ? null : this.Primitives.SingleOrDefaultEnumerable(objects(fields), field => text(field.get('id') ?? field.get('FieldName')) === id);
        if (field === null)
            invalid(`Unknown trusted Gantt field '${id ?? ''}'.`);
        const label = n(field.get('label') ?? field.get('DisplayName') ?? value(id)).getValue(nativeJsonDomTypes.string);
        const type = n(field.get('type') ?? field.get('Type') ?? value('')).getValue(nativeJsonDomTypes.string);
        const fieldId = text(field.get('fieldId') ?? field.get('FieldID')), multiple = field.get('multiple')?.getValue(nativeJsonDomTypes.boolean);
        return new NativeGanttField(id, label, type, fieldId, multiple ?? null);
    }
    Validate(root, intent, hasPendingFormulas = false, hostFields = null, validateRecordSort = true) {
        if (text(n(root).get('type')) !== 'gantt')
            invalid('Gantt root type is invalid.');
        const data = root.get('attrs')?.get('data')?.asObject() ?? invalid('Gantt requires attrs.data.');
        if (blank(text(data.get('list')?.get('ListID'))))
            invalid('Gantt requires a source ListID.');
        if ((n(intent).get('dataSource')?.get('ListID')?.toString() ?? null) !== (data.get('list')?.get('ListID')?.toString() ?? null))
            invalid('Gantt source differs from trusted dataSource.');
        const mappings = data.get('gantt')?.get('fields')?.asObject() ?? invalid('Gantt requires data.gantt.fields.');
        const roles = [['text', 'input', null], ['start_date', 'datepicker', null], ['end_date', 'datepicker', null], ['progress', 'percent', null], ['dependency', 'lookup', true], ['parent', 'lookup', false]];
        for (const [role, type, multiple] of roles) {
            const mapping = mappings.get(role);
            if (!(mapping instanceof Obj))
                continue;
            const field = this.Field(intent, text(mapping.get('FieldName')) ?? '');
            if (field.Type !== type || multiple !== null && field.Multiple !== null && field.Multiple !== multiple)
                invalid(`Gantt ${role} mapping has an incompatible trusted field.`);
        }
        if (mappings.get('text') === null || mappings.get('start_date') === null || mappings.get('end_date') === null)
            invalid('Gantt requires text, start_date, and end_date mappings.');
        const assigned = [];
        for (const [, mapping] of mappings)
            if (mapping instanceof Obj) {
                const name = text(mapping.get('FieldName'));
                if (name !== null)
                    assigned.push(name);
            }
        if (new Set(assigned).size !== assigned.length)
            invalid('A Gantt field cannot serve multiple semantic roles.');
        const sort = validateRecordSort ? data.get('sort') : null;
        if (sort instanceof Arr) {
            const issue = this.RecordSort.Check(sort, data.get('list')?.get('ListID')?.toString() ?? null, intent, hostFields, true);
            if (issue !== null)
                invalid(issue.Message);
        }
        const filters = data.get('filter');
        this.ValidateFields(filters instanceof Arr ? filters : null, intent);
        if (hasPendingFormulas)
            invalid('Gantt has unapplied Formula artifacts.');
    }
    ValidateFields(values, intent) {
        if (values === null)
            return;
        for (const item of values) {
            if (!(item instanceof Obj))
                continue;
            const left = item.get('left');
            if (left instanceof Val)
                this.Field(intent, text(left));
            const conditions = item.get('conditions');
            this.ValidateFields(conditions instanceof Arr ? conditions : null, intent);
        }
    }
}
/** Entire TableGridSupport and its original pure property, normalization, occupancy and validation members. */
export class NativeTableGridSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Occupied(table) {
        const result = this.Primitives.CreateCoordinateSet();
        for (const cell of n(n(table).get('children')).asArray())
            if (cell instanceof Obj)
                this.Primitives.AddCoordinate(result, n(n(cell.get('attrs')).get('table-row-index')).getValue(nativeJsonDomTypes.int32), n(n(cell.get('attrs')).get('table-col-index')).getValue(nativeJsonDomTypes.int32));
        const merges = table.get('attrs')?.get('table-merges');
        for (const [, coords] of merges instanceof Obj ? merges : new Obj(undefined, undefined, this.Primitives.JsonDomHashContext))
            for (const coord of n(coords).asArray()) {
                const array = n(coord);
                this.Primitives.AddCoordinate(result, n(array.get(0)).getValue(nativeJsonDomTypes.int32), n(array.get(1)).getValue(nativeJsonDomTypes.int32));
            }
        return result;
    }
    Property(schema, path) {
        let scope = schema, definition = null;
        for (const part of n(path).replace(/^\/+/, '').split('/')) {
            const node = n(scope).get(part.replace(/~1/g, '/').replace(/~0/g, '~'));
            definition = node instanceof Obj ? node : argument(`Undocumented property '${path}'.`);
            const properties = definition.get('properties');
            scope = properties instanceof Obj ? properties : new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
        }
        return n(definition);
    }
    NormalizeProperties(schema, cell, properties) {
        const flattened = new Arr();
        const add = (path, input) => {
            const definition = this.Property(schema, path);
            if (definition.get('properties') instanceof Obj && input.valueKind === 'Object') {
                for (const child of input.enumerateObject())
                    add(path + '/' + child.name.replace(/~/g, '~0').replace(/\//g, '~1'), child.value);
                return;
            }
            this.RequireStatic(schema, path);
            let normalized = Node.parse(input.getRawText(), undefined, {}, this.Primitives.JsonDomHashContext);
            if (definition.get('allowDevice')?.getValue(nativeJsonDomTypes.boolean) === true && input.valueKind !== 'Array') {
                const clone = NativeFormJsonPointer.Get(cell, path, this.Primitives.CurrentCulture)?.deepClone();
                const devices = clone instanceof Arr ? clone : new Arr();
                while (devices.count < 2)
                    devices.add(null);
                devices.setAt(1, normalized);
                normalized = devices;
            }
            const property = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
            property.set('path', value(path));
            property.set('value', normalized);
            flattened.add(property);
        };
        for (const property of properties.enumerateArray())
            add(property.getProperty('path').getString(), property.getProperty('value'));
        return this.Primitives.SerializeDefaultNodeToElement(flattened);
    }
    RequireStatic(schema, path) {
        if (['/id', '/type', '/children'].includes(path) || n(path).includes('control_display') || path.includes('control_validation') || path.includes('control_event_rule') || path.includes('control_action') || path.includes('table-row-index') || path.includes('table-col-index'))
            argument('This property is owned by a structural, formula, validation or Action tool.');
        if (this.HasAgentProperty(this.Property(schema, path)))
            argument(`'${path}' contains Agent-backed properties; set individual static leaves or use a formula tool.`);
    }
    HasAgentProperty(definition) {
        if (n(definition).get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true || definition.get('isCode')?.getValue(nativeJsonDomTypes.boolean) === true || definition.get('isFormulaVars')?.getValue(nativeJsonDomTypes.boolean) === true)
            return true;
        const properties = definition.get('properties');
        if (properties instanceof Obj)
            for (const [, property] of properties)
                if (property instanceof Obj && this.HasAgentProperty(property))
                    return true;
        return false;
    }
    Validate(table, requireComplete) {
        const rows = n(n(n(n(n(table).get('attrs')).get('rows')).get('1')).get('list')).asArray().count;
        const columns = n(n(n(n(table.get('attrs')).get('columns')).get('1')).get('list')).asArray().count, cells = this.Primitives.CreateCoordinateSet();
        for (const cell of n(table.get('children')).asArray()) {
            if (!(cell instanceof Obj))
                continue;
            const row = n(n(cell.get('attrs')).get('table-row-index')).getValue(nativeJsonDomTypes.int32), column = n(n(cell.get('attrs')).get('table-col-index')).getValue(nativeJsonDomTypes.int32);
            if (row < 0 || column < 0 || row >= rows || column >= columns || !this.Primitives.AddCoordinate(cells, row, column))
                invalid('Invalid or duplicate table cell position.');
        }
        const merged = this.Primitives.CreateCoordinateSet(), merges = table.get('attrs')?.get('table-merges');
        for (const [key, node] of merges instanceof Obj ? merges : new Obj(undefined, undefined, this.Primitives.JsonDomHashContext)) {
            const anchor = key.split(',').map(part => this.Primitives.ParseCurrentCultureInt32(part)), coords = [];
            for (const coord of n(node).asArray()) {
                const array = n(coord);
                coords.push([n(array.get(0)).getValue(nativeJsonDomTypes.int32), n(array.get(1)).getValue(nativeJsonDomTypes.int32)]);
            }
            if (anchor.length !== 2 || coords.length < 2 || !this.Primitives.ContainsCoordinate(cells, anchor[0], anchor[1]) || minimumCoordinate(coords, 0) !== anchor[0] || minimumCoordinate(coords, 1) !== anchor[1])
                invalid('Merge must have a top-left anchor control.');
            if (coords.length !== Math.imul((maximumCoordinate(coords, 0) - anchor[0] + 1) | 0, (maximumCoordinate(coords, 1) - anchor[1] + 1) | 0))
                invalid('Merge must cover a complete rectangle.');
            for (const [row, column] of coords) {
                if (row < 0 || column < 0 || row >= rows || column >= columns || !this.Primitives.AddCoordinate(merged, row, column) || ((row !== anchor[0] || column !== anchor[1]) && this.Primitives.ContainsCoordinate(cells, row, column)))
                    invalid('Invalid merge overlap or bounds.');
            }
        }
        if (requireComplete && this.Primitives.CountCoordinates(this.Occupied(table)) !== Math.imul(rows, columns))
            invalid('Table contains unconfigured cells. Complete the planned content or explicitly represent intentional blank cells.');
    }
}
/** Original TableConfigureLayoutTool.TryGetCellIndex. The out value remains -1 before an attempted conversion. */
export function tryGetNativeTableCellIndex(control, name) {
    const node = control?.get('attrs')?.get(name);
    if (!(node instanceof Val))
        return { success: false, value: -1 };
    const result = node.tryGetValue(nativeJsonDomTypes.int32);
    return { success: result.success, value: result.value };
}
/** Entire TableConfigureDimensionsTool.ValidateTrack. */
export function validateNativeTableTrack(track, row, primitives) {
    if (track.valueKind !== 'Object')
        argument('Each track must be an object.');
    const sizing = track.tryGetProperty('sizing'), mode = sizing === undefined ? 'default' : sizing.getString() ?? '';
    const units = row ? ['px', 'vw', 'fr', 'vh', 'rem', 'auto'] : ['px', '%', 'fr', 'em', 'rem', 'vw', 'vh', 'auto'];
    const unit = (key) => {
        const property = track.tryGetProperty(key);
        if (property === undefined || property.valueKind !== 'String' || !units.includes(property.getString()))
            argument(`Invalid or missing ${key}.`);
        return property.getString();
    };
    const number = (key) => {
        const property = track.tryGetProperty(key);
        if (property === undefined || property.valueKind !== 'Number')
            argument(`${key} must be a nonnegative finite number.`);
        const result = primitives.TryGetDouble(property);
        if (!result.success || !Number.isFinite(result.value) || result.value < 0)
            argument(`${key} must be a nonnegative finite number.`);
        return result.value;
    };
    if (mode === 'minmax') {
        const min = number('min'), max = number('max'), minUnit = unit('minU'), maxUnit = unit('maxU');
        if (minUnit === maxUnit && min > max)
            argument('min exceeds max for the same unit.');
    }
    else if (mode === 'default') {
        if (unit('unit') === 'auto') {
            const property = track.tryGetProperty('value');
            if (property === undefined || property.valueKind !== 'Null')
                argument('auto requires value:null.');
        }
        else
            number('value');
    }
    else
        argument('sizing must be default or minmax.');
}
