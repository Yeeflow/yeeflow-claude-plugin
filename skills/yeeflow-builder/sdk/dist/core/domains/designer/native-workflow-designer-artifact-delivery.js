// Complete DesignerWorkflowArtifactDelivery Equal/MergeDelta/AddObjectChanges and its code-side anonymous values.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, anyNativeListSequence } from '../list/native-definition-projection.js';
import { nativeWorkflowFormValidationIssueJsonType } from '../form/native-workflow-form-validator.js';
export class NativeDesignerWorkflowArtifactNoChanges {
    changed;
    constructor(changed = false) {
        this.changed = changed;
    }
}
export class NativeDesignerWorkflowArtifactFormIssues {
    Issues;
    constructor(Issues) {
        this.Issues = Issues;
    }
}
export class NativeDesignerWorkflowArtifactFlowTarget {
    kind = 'flow';
}
export class NativeDesignerWorkflowArtifactFlowValue {
    childshapes;
    constructor(childshapes) {
        this.childshapes = childshapes;
    }
}
export class NativeDesignerWorkflowArtifactFlowChange {
    op = 'upsert';
    target = new NativeDesignerWorkflowArtifactFlowTarget();
    replaceDefinition = true;
    value;
    constructor(shapes) { this.value = new NativeDesignerWorkflowArtifactFlowValue(shapes); }
}
export const nativeDesignerWorkflowArtifactNoChangesJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'changed', type: { kind: 'boolean' } },
    ] };
export const nativeDesignerWorkflowArtifactFormIssuesJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'Issues', type: { kind: 'array', element: nativeWorkflowFormValidationIssueJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
export function equalNativeDesignerWorkflowArtifactElements(left, right, hashContext) {
    return Node.deepEquals(Node.parse(left.getRawText(), undefined, {}, hashContext), Node.parse(right.getRawText(), undefined, {}, hashContext));
}
/** Typed state omits native fields. Objects retain them, and ID arrays merge entries in updated order. */
export function mergeNativeDesignerWorkflowArtifactDelta(native, baseline, updated) {
    if (Node.deepEquals(baseline, updated))
        return native?.deepClone() ?? null;
    if (native instanceof Obj && baseline instanceof Obj && updated instanceof Obj) {
        const result = native.deepClone().asObject();
        const updatedKeys = new Set([...updated].map(([key]) => key));
        for (const [key] of baseline)
            if (!updatedKeys.has(key))
                result.remove(key);
        for (const [key, value] of updated)
            if (!Node.deepEquals(baseline.get(key), value))
                result.set(key, mergeNativeDesignerWorkflowArtifactDelta(native.get(key), baseline.get(key), value));
        return result;
    }
    if (native instanceof Arr && baseline instanceof Arr && updated instanceof Arr) {
        let identified = true;
        identifiedItems: for (const items of [baseline, updated])
            for (const item of items)
                if (!(item instanceof Obj) || !(item.get('id') instanceof Value)) {
                    identified = false;
                    break identifiedItems;
                }
        if (identified) {
            const result = new Arr([], undefined, native.hashContext);
            const find = (items, id) => {
                for (const old of items)
                    if ((old?.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === id)
                        return old;
                return null;
            };
            for (const item of updated) {
                const id = n(n(item).get('id')).getValue(nativeJsonDomTypes.string);
                result.add(mergeNativeDesignerWorkflowArtifactDelta(find(native, id), find(baseline, id), item));
            }
            return result;
        }
    }
    return updated?.deepClone() ?? null;
}
export function addNativeDesignerWorkflowObjectChanges(changes, kind, previous, updated, hashContext, group = null) {
    const text = (value) => Value.create(value, nativeJsonDomTypes.string, undefined, hashContext);
    const id = (item) => n(n(item).get('id')).toString();
    const target = (value) => {
        const result = new Obj([['kind', text(kind)], ['id', text(value)]], undefined, hashContext);
        if (group !== null)
            result.set('variableGroup', text(group));
        return result;
    };
    for (const item of previous ?? []) {
        if (!anyNativeListSequence(updated, next => id(next) === id(item)))
            changes.add(new Obj([['op', text('delete')], ['target', target(id(item))]], undefined, hashContext));
    }
    for (const item of n(updated)) {
        let old = null;
        for (const candidate of previous ?? [])
            if (id(candidate) === id(item)) {
                old = candidate;
                break;
            }
        if (Node.deepEquals(old, item))
            continue;
        const change = new Obj([['op', text('upsert')], ['target', target(id(item))], ['value', n(item).deepClone()]], undefined, hashContext), removed = [];
        if (old !== null) {
            const oldObject = old.asObject(), updatedKeys = new Set([...n(item).asObject()].map(([key]) => key));
            for (const [key] of oldObject)
                if (!updatedKeys.has(key))
                    removed.push('/' + key.replace(/~/g, '~0').replace(/\//g, '~1'));
        }
        if (removed.length > 0)
            change.set('unsetPaths', Node.serializeToNode(removed, { clrType: 'System.String[]', jsonType: { kind: 'array', element: { kind: 'string' }, clrArray: true }, serializerOptions: 'default' }, hashContext));
        changes.add(change);
    }
}
