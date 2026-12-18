import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { requireNativeSublistObject as requireObject } from './native-sublist-support.js';
import { readNativeSublistString as readString, readNativeSublistEnum as readEnum, readRequiredNativeSublistNodeString as readNode, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from './native-sublist-configuration.js';
export class NativeSublistDynamicContinuationState {
    ChildId;
    Type;
    Placement;
    constructor(ChildId, Type, Placement) {
        this.ChildId = ChildId;
        this.Type = Type;
        this.Placement = Placement;
    }
}
export class NativeSublistDynamicRequest {
    Type;
    Label;
    Placement;
    ColumnField;
    ParentId;
    ValueMode;
    FixedValues;
    FormulaTask;
    FormulaDirectSource;
    constructor(Type, Label, Placement, ColumnField, ParentId, ValueMode, FixedValues, FormulaTask, FormulaDirectSource) {
        this.Type = Type;
        this.Label = Label;
        this.Placement = Placement;
        this.ColumnField = ColumnField;
        this.ParentId = ParentId;
        this.ValueMode = ValueMode;
        this.FixedValues = FixedValues;
        this.FormulaTask = FormulaTask;
        this.FormulaDirectSource = FormulaDirectSource;
    }
    static Parse(source) {
        if (source === null || source.valueKind !== 'Object')
            argument('sublist_add_dynamic_child requires a configuration object.');
        const type = readEnum(source.getProperty('type'), 'type', ['dynamic-image', 'dynamic-file', 'dynamic-user']), placement = readEnum(source.getProperty('placement'), 'placement', ['item', 'footer', 'column']), columnValue = source.tryGetProperty('columnField'), column = columnValue !== undefined ? readString(columnValue, 'columnField') : null;
        if (placement === 'column' && column === null)
            argument('columnField is required when placement is column.');
        const mode = readEnum(source.getProperty('valueMode'), 'valueMode', ['fixed', 'formula']), labelValue = source.tryGetProperty('label'), label = labelValue !== undefined ? readString(labelValue, 'label') : null, parentValue = source.tryGetProperty('parentId'), parent = parentValue !== undefined ? readString(parentValue, 'parentId') : null;
        if (mode === 'fixed') {
            const values = source.tryGetProperty('fixedValues');
            if (values === undefined || values.valueKind !== 'Array' || values.getArrayLength() === 0)
                argument('fixedValues must be a non-empty array when valueMode is fixed.');
            const fixed = [];
            for (const item of values.enumerateArray())
                fixed.push(readString(item, 'fixedValues'));
            return new NativeSublistDynamicRequest(type, label, placement, column, parent, mode, fixed, null, null);
        }
        const task = source.tryGetProperty('formulaTask'), hasTask = task !== undefined && task.valueKind === 'String' && !isBuilderWhitespace(task.getString() ?? ''), direct = source.tryGetProperty('formulaDirectSource'), hasDirect = direct !== undefined && direct.valueKind === 'Object';
        if (hasTask === hasDirect)
            argument('Supply exactly one of formulaTask or formulaDirectSource when valueMode is formula.');
        return new NativeSublistDynamicRequest(type, label, placement, column, parent, mode, null, hasTask ? readString(task, 'formulaTask') : null, hasDirect ? direct.clone() : null);
    }
}
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.SublistAddDynamicChildTool+' + name, constructorParameters: true, members });
export const nativeSublistDynamicContinuationJsonType = record('ContinuationState', ['ChildId', 'Type', 'Placement'].map(name => ({ name, type: { kind: 'string' } })));
export const nativeSublistDynamicRequestJsonType = record('Request', [...['Type', 'Label', 'Placement', 'ColumnField', 'ParentId', 'ValueMode'].map(name => ({ name, type: { kind: 'string' } })), { name: 'FixedValues', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: { kind: 'string' } } }, { name: 'FormulaTask', type: { kind: 'string' } }, { name: 'FormulaDirectSource', type: { kind: 'json-element', nullable: true } }]);
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistDynamicChildSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Object() { return new Obj(undefined, undefined, this.Primitives.HashContext); }
    *Objects(nodes) { for (const node of n(nodes))
        if (node instanceof Obj)
            yield node; }
    ConfigureFixedValue(attrs, request) {
        const nodes = [];
        for (const value of nativeListEnumerable(n(request).FixedValues))
            nodes.push(str(value));
        const values = new Arr(nodes);
        if (request.Type === 'dynamic-image') {
            const image = this.Object();
            image.set('url', values);
            n(attrs).set('dynamic-source', image);
        }
        else if (request.Type === 'dynamic-user') {
            const users = this.Object();
            users.set('value', values);
            n(attrs).set('users', users);
        }
        else if (request.Type === 'dynamic-file')
            argument('dynamic-file supports source=7 only through its expression property, not fixedValues.');
        else
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'Type')", null, 'Type');
    }
    ApplyFormula(attrs, type, formula) {
        if (type === 'dynamic-image') {
            const value = n(attrs).get('dynamic-source'), image = value instanceof Obj ? value : this.Object();
            attrs.set('dynamic-source', image);
            image.set('variable', n(formula).deepClone());
            image.remove('url');
        }
        else if (type === 'dynamic-file')
            n(attrs).set('dynamic-source', n(formula).deepClone());
        else if (type === 'dynamic-user') {
            const value = n(attrs).get('users'), users = value instanceof Obj ? value : this.Object();
            attrs.set('users', users);
            users.set('variable', n(formula).deepClone());
            users.remove('value');
        }
        else
            invalid(`Unsupported Sublist dynamic child type '${type ?? ''}'.`);
    }
    AddToLayout(sublist, child, placement, columnField, parentId) {
        if (parentId !== null) {
            const parent = this.FindObject(sublist, parentId) ?? argument(`Dynamic child parent '${parentId}' does not exist.`, 'parentId');
            if (!['container', 'flex_grid'].includes(text(parent.get('type')) ?? ''))
                argument('Dynamic child parentId must reference a container or flex_grid.', 'parentId');
            const value = parent.get('children'), children = value instanceof Arr ? value : new Arr();
            parent.set('children', children);
            requireObject(child, 'attrs').set('parent', str(parentId));
            children.add(child);
            return text(child.get('id')) ?? invalid('Dynamic child is missing its generated ID.');
        }
        if (placement === 'column') {
            const column = this.FindTableColumn(sublist, columnField), value = column.get('children');
            if (!(value instanceof Arr))
                invalid(`Sublist table column '${columnField ?? ''}' must contain a children array.`);
            requireObject(child, 'attrs').set('parent', str(readNode(column, 'id')));
            value.add(child);
            return text(child.get('id')) ?? invalid('Dynamic child is missing its generated ID.');
        }
        const value = n(sublist).get('children'), children = value instanceof Arr ? value : new Arr();
        sublist.set('children', children);
        const type = placement === 'footer' ? 'list-footer' : 'list-body', node = this.Primitives.FirstOrDefault(this.Objects(children), item => text(item.get('type')) === type) ?? this.CreateLayoutNode(type, children);
        requireObject(node, 'attrs').set('list_control_id', str(readNode(sublist, 'id')));
        const candidate = node.get('children'), nodeChildren = candidate instanceof Arr ? candidate : new Arr();
        node.set('children', nodeChildren);
        requireObject(child, 'attrs').set('parent', str(n(node.get('id')).getValue(nativeJsonDomTypes.string)));
        nodeChildren.add(child);
        return text(child.get('id')) ?? invalid('Dynamic child is missing its generated ID.');
    }
    FindTableColumn(sublist, field) {
        const children = n(sublist).get('children')?.asArray(), columns = (children === undefined ? null : this.Primitives.FirstOrDefault(this.Objects(children), node => text(node.get('type')) === 'list-columns')) ?? argument('Configure Sublist table columns before adding a dynamic column child.', 'field'), nodes = columns.get('children')?.asArray();
        const column = nodes === undefined ? null : this.Primitives.SingleOrDefault(this.Objects(nodes), candidate => { const content = candidate.get('children')?.asArray(); return content !== undefined && content.count > 0 && text(content.getAt(0)?.get('binding')) === field; });
        return column ?? argument(`No dynamic Sublist table column has primary field '${field ?? ''}'.`, 'field');
    }
    CreateLayoutNode(type, children) { const node = this.Object(); node.set('id', str(this.Primitives.NextGuid())); node.set('type', str(type)); node.set('attrs', this.Object()); node.set('children', new Arr()); n(children).add(node); return node; }
    FindObject(node, id) {
        if (node instanceof Obj) {
            if (text(node.get('id')) === id)
                return node;
            for (const [, value] of node) {
                const found = this.FindObject(value, id);
                if (found !== null)
                    return found;
            }
        }
        else if (node instanceof Arr)
            for (const value of node) {
                const found = this.FindObject(value, id);
                if (found !== null)
                    return found;
            }
        return null;
    }
}
