import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { requireNativeSublistObject as requireObject } from './native-sublist-support.js';
import { readNativeSublistString as readString, readRequiredNativeSublistString as readRequiredString, readRequiredNativeSublistNodeString as readNode, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from './native-sublist-configuration.js';
export class NativeSublistColumnRequest {
    Field;
    Title;
    Id;
    Children;
    constructor(Field, Title, Id, Children) {
        this.Field = Field;
        this.Title = Title;
        this.Id = Id;
        this.Children = Children;
    }
}
export class NativeSublistOperationActionRequest {
    Label;
    Kind;
    Order;
    constructor(Label, Kind, Order) {
        this.Label = Label;
        this.Kind = Kind;
        this.Order = Order;
    }
}
export class NativeSublistOperationColumnRequest {
    Title;
    Label;
    IconOnly;
    DefaultDelete;
    Actions;
    constructor(Title, Label, IconOnly, DefaultDelete, Actions) {
        this.Title = Title;
        this.Label = Label;
        this.IconOnly = IconOnly;
        this.DefaultDelete = DefaultDelete;
        this.Actions = Actions;
    }
}
export class NativeSublistTableRequest {
    Columns;
    OperationColumn;
    RowActions;
    constructor(Columns, OperationColumn, RowActions) {
        this.Columns = Columns;
        this.OperationColumn = OperationColumn;
        this.RowActions = RowActions;
    }
}
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.SublistConfigureTableColumnsTool+' + name, constructorParameters: true, members });
const string = { kind: 'string' };
export const nativeSublistColumnRequestJsonType = record('ColumnRequest', [{ name: 'Field', type: string }, { name: 'Title', type: string }, { name: 'Id', type: string }, { name: 'Children', type: { kind: 'json-element', nullable: true } }]);
export const nativeSublistOperationActionRequestJsonType = record('OperationActionRequest', [{ name: 'Label', type: string }, { name: 'Kind', type: string }, { name: 'Order', type: { kind: 'int32', nullable: true } }]);
const actionsType = { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeSublistOperationActionRequestJsonType };
export const nativeSublistOperationColumnRequestJsonType = record('OperationColumnRequest', [{ name: 'Title', type: string }, { name: 'Label', type: string }, { name: 'IconOnly', type: { kind: 'boolean' } }, { name: 'DefaultDelete', type: { kind: 'boolean', nullable: true } }, { name: 'Actions', type: actionsType }]);
export const nativeSublistTableRequestJsonType = record('TableRequest', [{ name: 'Columns', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeSublistColumnRequestJsonType } }, { name: 'OperationColumn', type: nativeSublistOperationColumnRequestJsonType }, { name: 'RowActions', type: actionsType }]);
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistTableColumnsSupport {
    Primitives;
    static OperationActionKinds = new Set(['add', 'import', 'copy', 'move', 'delete', 'update', 'custom']);
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Object() { return new Obj(undefined, undefined, this.Primitives.HashContext); }
    Parse(source) {
        if (source === null || source.valueKind !== 'Object')
            argument('sublist_configure_table_columns requires configuration.columns.');
        const columns = source.tryGetProperty('columns');
        if (columns === undefined || columns.valueKind !== 'Array' || columns.getArrayLength() === 0)
            argument('sublist_configure_table_columns requires configuration.columns.');
        const fields = new Set(), result = [];
        for (const column of columns.enumerateArray()) {
            const fieldValue = column.tryGetProperty('field'), children = column.tryGetProperty('children'), hasField = fieldValue !== undefined, hasChildren = children !== undefined;
            if (hasField === hasChildren)
                argument('Each table column requires exactly one of field or children.');
            const field = hasField ? readString(fieldValue, 'field') : null;
            if (field !== null) {
                if (fields.has(field))
                    argument(`Sublist table field '${field}' was supplied more than once.`);
                fields.add(field);
            }
            if (hasChildren && (children.valueKind !== 'Array' || children.getArrayLength() === 0))
                argument('A composed column requires non-empty children.');
            const titleValue = column.tryGetProperty('title'), title = titleValue !== undefined ? readString(titleValue, 'title') : null;
            if (hasChildren && title === null)
                argument('A composed column requires title.');
            const idValue = column.tryGetProperty('id'), id = idValue !== undefined ? readString(idValue, 'id') : null;
            if (id !== null && result.some(item => item.Id === id))
                argument(`Column '${id}' was supplied more than once.`);
            result.push(new NativeSublistColumnRequest(field, title, id, hasChildren ? children.clone() : null));
        }
        const rowActionValues = source.tryGetProperty('rowActions'), rowActions = rowActionValues !== undefined ? this.ParseActions(rowActionValues, 'rowActions') : null;
        if (rowActions !== null && rowActions.length < 2)
            argument('rowActions requires at least two current-item actions; one current-item action requires operationColumn.actions.');
        let operation = null;
        const operationValue = source.tryGetProperty('operationColumn');
        if (operationValue !== undefined) {
            if (operationValue.valueKind !== 'Object')
                argument('operationColumn must be an object.');
            const defaultDeleteValue = operationValue.tryGetProperty('defaultDelete'), defaultDelete = defaultDeleteValue !== undefined ? defaultDeleteValue.getBoolean() : null;
            let actions = null;
            const actionValues = operationValue.tryGetProperty('actions');
            if (actionValues !== undefined) {
                if (actionValues.valueKind !== 'Array')
                    argument('operationColumn.actions must be an array.');
                actions = this.ParseActions(actionValues, 'operationColumn.actions');
            }
            const titleValue = operationValue.tryGetProperty('title'), title = titleValue === undefined ? null : titleValue.valueKind === 'String' ? titleValue.getString() : argument('operationColumn.title must be a string.');
            const labelValue = operationValue.tryGetProperty('label'), label = labelValue !== undefined ? readString(labelValue, 'label') : null, iconOnly = operationValue.tryGetProperty('iconOnly');
            operation = new NativeSublistOperationColumnRequest(title, label, iconOnly === undefined || iconOnly.getBoolean(), defaultDelete, actions);
        }
        return new NativeSublistTableRequest(result, operation, rowActions);
    }
    ParseActions(values, name) {
        if (values.valueKind !== 'Array')
            argument(`${name} must be an array.`);
        const labels = new Set(), kinds = new Set(), result = [];
        for (const action of values.enumerateArray()) {
            const label = readRequiredString(action, 'label');
            if (labels.has(label))
                argument(`Operation action '${label}' was supplied more than once.`);
            labels.add(label);
            const value = action.tryGetProperty('kind'), kind = value !== undefined ? readString(value, 'kind') : null;
            if (kind !== null && !NativeSublistTableColumnsSupport.OperationActionKinds.has(kind))
                argument(`Operation action kind '${kind}' is not supported.`);
            if (kind !== null && kind !== 'custom') {
                if (kinds.has(kind))
                    argument(`Operation action kind '${kind}' was supplied more than once. Keep the user-specified action and remove the duplicate.`);
                kinds.add(kind);
            }
            let order = null;
            const orderValue = action.tryGetProperty('order');
            if (orderValue !== undefined) {
                if (orderValue.valueKind !== 'Number')
                    argument(`Operation action '${label}' order must be a non-negative integer.`);
                const parsed = this.Primitives.TryGetInt32(orderValue);
                if (!parsed.success)
                    argument(`Operation action '${label}' order must be a non-negative integer.`);
                order = parsed.value;
            }
            result.push(new NativeSublistOperationActionRequest(label, kind, order));
        }
        return result;
    }
    *Objects(nodes) { for (const node of n(nodes))
        if (node instanceof Obj)
            yield node; }
    EnsureListColumns(sublist) {
        const value = n(sublist).get('children'), children = value instanceof Arr ? value : new Arr();
        sublist.set('children', children);
        let result = this.Primitives.FirstOrDefault(this.Objects(children), item => text(item.get('type')) === 'list-columns');
        if (result !== null)
            return result;
        result = this.Object();
        result.set('id', str(this.Primitives.NextGuid()));
        result.set('type', str('list-columns'));
        result.set('attrs', this.Object());
        result.set('children', new Arr());
        children.add(result);
        return result;
    }
    PlaceRowActionMenuBesideFirstField(column, menu) {
        const children = n(column).get('children')?.asArray() ?? invalid('The first business column must contain its field editor.'), field = this.Primitives.FirstOrDefault(this.Objects(children), () => true) ?? invalid('The first business column must contain its field editor.');
        const columnId = readNode(column, 'id'), rowId = this.Primitives.NextGuid(), operationsId = this.Primitives.NextGuid();
        children.clear();
        n(field.get('attrs')).asObject().set('parent', str(rowId));
        n(n(menu).get('attrs')).asObject().set('parent', str(operationsId));
        const operations = this.Object();
        operations.set('id', str(operationsId));
        operations.set('type', str('container'));
        operations.set('label', str('Row actions'));
        const attrs = this.Object(), style = this.Object();
        style.set('direction', this.LayoutValue('row'));
        style.set('align_items', this.LayoutValue('center'));
        style.set('justify_content', new Arr([null, null]));
        style.set('gap', this.LayoutValue('--sp--s150'));
        style.set('widthtype', this.LayoutValue('2'));
        attrs.set('style', style);
        const common = this.Object();
        common.set('zidx', this.LayoutValue(2));
        attrs.set('common', common);
        attrs.set('parent', str(rowId));
        operations.set('attrs', attrs);
        operations.set('children', new Arr([menu]));
        operations.set('nv_label', str('grid_table_col_item_operations'));
        const row = this.Object();
        row.set('id', str(rowId));
        row.set('type', str('container'));
        row.set('label', str('Row content'));
        const rowAttrs = this.Object(), rowStyle = this.Object();
        rowStyle.set('gap', this.LayoutValue('--sp--s075'));
        rowStyle.set('align_items', this.LayoutValue('center'));
        rowStyle.set('direction', this.LayoutValue('row'));
        rowStyle.set('justify_content', this.LayoutValue('space-between'));
        rowAttrs.set('style', rowStyle);
        rowAttrs.set('common', this.Object());
        rowAttrs.set('parent', str(columnId));
        row.set('attrs', rowAttrs);
        row.set('children', new Arr([field, operations]));
        row.set('nv_label', str('grid_table_col_item_title_column'));
        children.add(row);
    }
    LayoutValue(value) { return new Arr([null, Val.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : nativeJsonDomTypes.int32)]); }
    OrderActions(actions) { return this.Primitives.OrderByInt32ThenByOrdinal(actions, action => n(action).Order ?? this.DefaultActionOrder(action.Kind), action => n(action).Label); }
    DefaultActionOrder(kind) { switch (kind) {
        case 'add': return 10;
        case 'import': return 20;
        case 'update': return 30;
        case 'copy': return 40;
        case 'move': return 50;
        case 'delete': return 100;
        default: return 60;
    } }
    IconFor(kind) { switch (kind) {
        case 'add': return 'fa-regular fa-plus-large';
        case 'import': return 'fa-regular fa-file-import';
        case 'copy': return 'fa-regular fa-copy';
        case 'move': return 'fa-regular fa-arrow-up';
        case 'delete': return 'fa-regular fa-trash';
        case 'update': return 'fa-regular fa-pencil';
        default: return 'fa-regular fa-ellipsis';
    } }
    *FindActionButtons(node) { if (node instanceof Obj) {
        if (text(node.get('type')) === 'action_button')
            yield node;
        const children = node.get('children');
        if (children instanceof Arr)
            for (const child of children)
                if (child !== null)
                    yield* this.FindActionButtons(child);
    } }
    SetParents(node, parentId) { requireObject(node, 'attrs').set('parent', str(parentId)); const children = node.get('children'); if (!(children instanceof Arr))
        return; const nodeId = readNode(node, 'id'); for (const child of this.Objects(children))
        this.SetParents(child, nodeId); }
}
