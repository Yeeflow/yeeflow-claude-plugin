import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { requireNativeSublistObject as requireObject } from './native-sublist-support.js';
import { throwNativeSublistArgument as argument } from './native-sublist-configuration.js';
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistCardSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Object() { return new Obj(undefined, undefined, this.Primitives.HashContext); }
    /** Both original card classes have this exact full deferred recursive member. */
    *EnumerateObjects(node) {
        if (node instanceof Obj) {
            yield node;
            for (const child of node.get('children')?.asArray() ?? [])
                yield* this.EnumerateObjects(child);
        }
        else if (node instanceof Arr)
            for (const child of node)
                yield* this.EnumerateObjects(child);
    }
    ContainsFlexGrid(children) {
        for (const child of children.enumerateArray()) {
            if (child.valueKind !== 'Object')
                continue;
            const type = child.tryGetProperty('type');
            if (type !== undefined && type.getString() === 'flex_grid')
                return true;
            const nested = child.tryGetProperty('children');
            if (nested !== undefined && nested.valueKind === 'Array' && this.ContainsFlexGrid(nested))
                return true;
        }
        return false;
    }
    GetExistingRowButtons(body) { return this.ReadButtons(body, true); }
    GetRowButtons(body) { return this.ReadButtons(body, false); }
    ReadButtons(body, forReplaceBody) {
        const buttons = [];
        for (const node of this.EnumerateObjects(body))
            if (text(node.get('type')) === 'action_button') {
                const label = text(node.get('label'));
                if (label !== null && label.length > 0)
                    buttons.push(node);
            }
        const duplicates = [];
        for (const group of this.Primitives.GroupByOrdinal(buttons, button => n(button.get('label')).getValue(nativeJsonDomTypes.string)))
            if (this.Primitives.Count(group.Values) > 1)
                duplicates.push(group.Key);
        if (duplicates.length > 0)
            argument(`Existing row action_button labels must be unique${forReplaceBody ? ' before replaceBody' : ''}: ${duplicates.join(', ')}.`);
        const result = this.Primitives.CreateOrdinalDictionary();
        for (const button of buttons)
            result.Add(n(button.get('label')).getValue(nativeJsonDomTypes.string), button);
        return result;
    }
    CreateBody(sublist) {
        const body = this.Object();
        body.set('id', str(this.Primitives.NextGuid()));
        body.set('type', str('list-body'));
        body.set('attrs', this.Object());
        body.set('children', new Arr());
        n(body.get('attrs')).set('list_control_id', str(n(n(sublist).get('id')).getValue(nativeJsonDomTypes.string)));
        const value = sublist.get('children'), children = value instanceof Arr ? value : new Arr();
        sublist.set('children', children);
        children.add(body);
        return body;
    }
    ConfigureTracks(attrs, columns, mobileColumns) {
        const tracks = new Arr();
        for (let index = 0; index < columns; index = (index + 1) | 0) {
            const track = this.Object();
            track.set('value', Val.create(1, nativeJsonDomTypes.int32));
            track.set('unit', str('fr'));
            tracks.add(track);
        }
        const definition = this.Object();
        definition.set('list', tracks);
        definition.set('last', n(tracks.getAt((tracks.count - 1) | 0)).deepClone());
        const mobileTracks = new Arr();
        for (let index = 0; index < mobileColumns; index = (index + 1) | 0) {
            const track = this.Object();
            track.set('value', Val.create(1, nativeJsonDomTypes.int32));
            track.set('unit', str('fr'));
            mobileTracks.add(track);
        }
        const devices = this.Object();
        devices.set('1', definition.deepClone());
        devices.set('2', definition.deepClone());
        const mobile = this.Object();
        mobile.set('list', mobileTracks);
        mobile.set('last', n(mobileTracks.getAt((mobileTracks.count - 1) | 0)).deepClone());
        devices.set('3', mobile);
        n(attrs).set('columns', devices);
    }
    SetGridSpan(child, request, parentType) {
        const columnValue = request.tryGetProperty('columnSpan'), rowValue = request.tryGetProperty('rowSpan'), hasColumn = columnValue !== undefined, hasRow = rowValue !== undefined;
        if (parentType !== 'flex_grid') {
            if (hasColumn || hasRow)
                argument('columnSpan and rowSpan are valid only for direct flex_grid children.');
            return;
        }
        if (!hasColumn && !hasRow)
            return;
        const columnSpan = hasColumn ? this.Primitives.GetInt32(columnValue) : 1, rowSpan = hasRow ? this.Primitives.GetInt32(rowValue) : 1, attrs = requireObject(child, 'attrs'), common = attrs.get('common')?.asObject() ?? this.Object(), grid = common.get('grid')?.asObject() ?? this.Object(), position = grid.get('position')?.asArray() ?? new Arr();
        while (position.count < 2)
            position.add(null);
        position.setAt(1, this.Position(columnSpan, rowSpan));
        grid.set('position', position);
        common.set('grid', grid);
        attrs.set('common', common);
    }
    SetSpan(child, request, columns, mobileColumns) {
        const columnValue = request.tryGetProperty('columnSpan'), columnSpan = columnValue !== undefined ? this.Primitives.GetInt32(columnValue) : 1, rowValue = request.tryGetProperty('rowSpan'), rowSpan = rowValue !== undefined ? this.Primitives.GetInt32(rowValue) : 1;
        if (columnSpan > columns)
            argument(`columnSpan ${this.Primitives.FormatCurrentCultureInt32(columnSpan)} exceeds desktopColumns ${this.Primitives.FormatCurrentCultureInt32(columns)}.`);
        const attrs = requireObject(child, 'attrs'), common = attrs.get('common')?.asObject() ?? this.Object(), grid = common.get('grid')?.asObject() ?? this.Object(), position = grid.get('position')?.asArray() ?? new Arr();
        while (position.count < 4)
            position.add(null);
        position.setAt(1, this.Position(columnSpan, rowSpan));
        position.setAt(3, this.Position(Math.min(columnSpan, mobileColumns), rowSpan));
        grid.set('position', position);
        common.set('grid', grid);
        attrs.set('common', common);
    }
    Position(columnSpan, rowSpan) { const value = this.Object(); value.set('cSpan', Val.create(columnSpan, nativeJsonDomTypes.int32)); value.set('rSpan', Val.create(rowSpan, nativeJsonDomTypes.int32)); return value; }
}
