import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { requireNativeSublistObject } from './native-sublist-support.js';
import { visitNativeControlToolTree } from './native-control-tool-support.js';
import { throwNativeSublistArgument } from './native-sublist-configuration.js';
const ownedPaths = ['/id', '/type', '/binding', '/label', '/children', '/attrs/list_field', '/attrs/list_field_binding', '/attrs/list_control_id', '/attrs/parent', '/attrs/calculated', '/attrs/control_display', '/attrs/control_validation', '/attrs/control_event_rule', '/attrs/validate'];
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistFieldConfiguration {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    CreateLayoutCopy(editor, layout = null) {
        const copy = n(layout ?? editor).deepClone().asObject(), oldId = n(copy.get('id')).getValue(nativeJsonDomTypes.string);
        if (layout === null || oldId === n(n(editor).get('id')).getValue(nativeJsonDomTypes.string))
            copy.set('id', Val.create(this.Primitives.NextGuid(), nativeJsonDomTypes.string));
        this.RewriteRuleOwner(copy, oldId);
        return copy;
    }
    RewriteRuleOwner(control, oldId) {
        const rewrite = (node) => {
            if (node instanceof Obj) {
                if (text(node.get('controlId')) === oldId)
                    node.set('controlId', n(n(control).get('id')).deepClone());
                for (const [, child] of [...node])
                    rewrite(child);
            }
            else if (node instanceof Arr)
                for (const child of node)
                    rewrite(child);
        };
        for (const key of ['control_display', 'control_validation', 'control_event_rule'])
            rewrite(n(control).get('attrs')?.get(key) ?? null);
    }
    LayoutEditors(sublist, layout) {
        const existing = this.Primitives.CreateOrdinalDictionary();
        if (layout !== null)
            visitNativeControlToolTree(layout, 0, child => {
                if (child.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true
                    && text(child.get('attrs')?.get('list_control_id')) === text(n(sublist).get('id'))) {
                    const binding = text(child.get('binding'));
                    if (binding !== null)
                        existing.TryAdd(binding, child);
                }
            });
        const fields = n(n(n(sublist).get('attrs')).get('list-fields')).asArray();
        const result = this.Primitives.CreateOrdinalDictionary();
        for (const field of fields) {
            if (!(field instanceof Obj) || !(field.get('control') instanceof Obj))
                continue;
            const key = n(field.get('id')).getValue(nativeJsonDomTypes.string);
            const value = this.CreateLayoutCopy(n(field.get('control')).asObject(), existing.GetValueOrDefault(n(field.get('id')).getValue(nativeJsonDomTypes.string)));
            result.Add(key, value);
        }
        return result;
    }
    IsStaticPath(path, configurations) {
        for (const owned of ownedPaths)
            if (this.Overlaps(path, owned))
                return false;
        for (const formula of this.FormulaPaths(configurations))
            if (this.Overlaps(path, formula))
                return false;
        return true;
    }
    Overlaps(left, right) { return left === right || n(left).startsWith(`${right ?? ''}/`) || n(right).startsWith(`${left ?? ''}/`); }
    *FormulaPaths(configurations) {
        for (const [key, definition] of n(configurations)) {
            if (key === 'attrs') {
                const properties = definition?.get('properties');
                yield* this.Walk(properties instanceof Obj ? properties : null, '/attrs');
            }
            else if (definition instanceof Obj) {
                const path = '/' + this.Encode(key);
                if (definition.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true)
                    yield path;
                const properties = definition.get('properties');
                yield* this.Walk(properties instanceof Obj ? properties : null, path);
            }
        }
    }
    *Walk(properties, prefix) {
        for (const [key, property] of properties ?? []) {
            const path = prefix + '/' + this.Encode(key);
            if (property?.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true)
                yield path;
            const nested = property?.get('properties');
            yield* this.Walk(nested instanceof Obj ? nested : null, path);
        }
    }
    Encode(key) { return n(key).replace(/~/g, '~0').replace(/\//g, '~1'); }
    FindEditor(sublist, field) {
        const fields = n(sublist).get('attrs')?.get('list-fields')?.asArray();
        const objects = fields === undefined ? null : (function* () { for (const item of fields)
            if (item instanceof Obj)
                yield item; })();
        const descriptor = objects === null ? null : this.Primitives.SingleOrDefault(nativeListEnumerable(objects), item => text(item.get('id')) === field);
        const control = descriptor?.get('control');
        return control instanceof Obj ? control : throwNativeSublistArgument(`Sublist field '${field ?? ''}' has no configured editor.`);
    }
    ApplyToCopies(sublist, field, apply) {
        visitNativeControlToolTree(sublist, 0, child => {
            if (text(child.get('binding')) === field && child.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true
                && text(child.get('attrs')?.get('list_control_id')) === text(n(sublist).get('id')))
                n(apply)(child);
        });
    }
    SyncEditor(sublist, field, editor, previous) {
        this.ApplyToCopies(sublist, field, copy => {
            if (text(copy.get('type')) === text(n(editor).get('type'))) {
                for (const [key, value] of editor) {
                    if (key === 'attrs') {
                        for (const [attr, setting] of n(editor.get('attrs')).asObject())
                            if (!Node.deepEquals(setting, previous?.get('attrs')?.get(attr) ?? null))
                                requireNativeSublistObject(copy, 'attrs').set(attr, setting?.deepClone() ?? null);
                    }
                    else if (key !== 'id' && !Node.deepEquals(value, previous?.get(key) ?? null))
                        copy.set(key, value?.deepClone() ?? null);
                }
                this.RewriteRuleOwner(copy, n(editor.get('id')).getValue(nativeJsonDomTypes.string));
                return;
            }
            const old = copy.deepClone().asObject();
            copy.clear();
            for (const [key, value] of n(editor))
                copy.set(key, value?.deepClone() ?? null);
            copy.set('id', old.get('id')?.deepClone() ?? null);
            if (old.containsKey('displayLabel'))
                copy.set('displayLabel', old.get('displayLabel')?.deepClone() ?? null);
            for (const attr of ['parent', 'common', 'style']) {
                const attrs = old.get('attrs');
                if (attrs instanceof Obj && attrs.containsKey(attr))
                    requireNativeSublistObject(copy, 'attrs').set(attr, attrs.get(attr)?.deepClone() ?? null);
            }
            this.RewriteRuleOwner(copy, n(editor.get('id')).getValue(nativeJsonDomTypes.string));
        });
    }
    ValidateRange(editor) {
        const attrs = n(editor).get('attrs');
        if (!(attrs instanceof Obj))
            return;
        const min = attrs.get('number_min');
        if (!(min instanceof Val))
            return;
        const minimum = this.Primitives.TryGetDouble(min);
        if (!minimum.success)
            return;
        const max = attrs.get('number_max');
        if (!(max instanceof Val))
            return;
        const maximum = this.Primitives.TryGetDouble(max);
        if (maximum.success && minimum.value > maximum.value)
            throwNativeSublistArgument('number_min must not exceed number_max.');
    }
}
