import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { permissionBlank } from '../permissions/text.js';
/** Entire original DataReportDesignerGraphMerge.cs, preserving the three parsed graphs and authored differences only. */
export class NativeDataReportDesignerGraphMerge {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Apply(native, prepared, edited) {
        const p = this.Primitives;
        return p.SerializeDefaultNodeToElement(this.Merge(Node.parse(native.getRawText(), undefined, {}, p.HashContext), Node.parse(prepared.getRawText(), undefined, {}, p.HashContext), Node.parse(edited.getRawText(), undefined, {}, p.HashContext)));
    }
    Merge(native, prepared, edited) {
        if (Node.deepEquals(prepared, edited))
            return native?.deepClone() ?? null;
        if (prepared instanceof Obj && edited instanceof Obj) {
            const result = native instanceof Obj ? native.deepClone().asObject() : new Obj([], undefined, this.Primitives.HashContext);
            for (const [name] of prepared)
                if (!edited.containsKey(name))
                    result.remove(name);
            for (const [name, value] of edited) {
                const previous = prepared.tryGetPropertyValue(name);
                if (previous.found)
                    result.set(name, this.Merge(native instanceof Obj ? native.get(name) : null, previous.value, value));
                else
                    result.set(name, value?.deepClone() ?? null);
            }
            return result;
        }
        if (native instanceof Arr && prepared instanceof Arr && edited instanceof Arr) {
            const originalItems = this.TryIndex(native);
            if (originalItems !== null) {
                const beforeItems = this.TryIndex(prepared);
                if (beforeItems !== null && this.TryIndex(edited) !== null) {
                    const result = new Arr([], undefined, this.Primitives.HashContext), d = this.Primitives.Dictionary;
                    for (const item of edited) {
                        const id = n(n(item).get('id')).getValue('System.String'), original = d.TryGet(originalItems, id);
                        const previous = original.Found ? d.TryGet(beforeItems, id) : null;
                        result.add(original.Found && previous?.Found ? this.Merge(original.Value, previous.Value, item) : n(item).deepClone());
                    }
                    return result;
                }
            }
        }
        return edited?.deepClone() ?? null;
    }
    TryIndex(array) {
        const d = this.Primitives.Dictionary, items = d.NewOrdinal();
        for (const item of array) {
            if (!(item instanceof Obj))
                return null;
            const value = item.get('id');
            if (!(value instanceof Value))
                return null;
            const id = value.tryGetValue('System.String');
            if (!id.success || permissionBlank(id.value) || !d.TryAdd(items, id.value, item))
                return null;
        }
        return items;
    }
}
