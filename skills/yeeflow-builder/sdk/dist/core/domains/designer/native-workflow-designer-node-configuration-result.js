import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
function index(value, nodes) {
    if (!(value instanceof Obj))
        return;
    const id = value.get('resourceid')?.toString() ?? value.get('id')?.toString() ?? null;
    if (id !== null && value.get('stencil') instanceof Obj)
        nodes.set(id, value);
    for (const field of ['childshapes', 'children']) {
        const children = value.get(field);
        if (children instanceof Arr)
            for (const child of children)
                index(child, nodes);
    }
}
const parse = (value, hash) => Node.parse(value.getRawText(), undefined, {}, hash);
export function projectNativeDesignerNodeConfigurationResult(state, applied, hash) {
    const result = new Arr([], undefined, hash), changes = n(state).Changes;
    if (changes === null || changes.valueKind !== 'Array')
        return result;
    const baseline = new Map();
    if (state.Original !== null)
        index(parse(state.Original, hash), baseline);
    for (const change of changes.enumerateArray()) {
        if (change.getProperty('op').getString() !== 'upsert')
            continue;
        const kind = change.getProperty('target').getProperty('kind').getString();
        if (kind !== 'flow' && kind !== 'node' && kind !== 'sequenceFlow')
            continue;
        const nodes = new Map(), changeValue = parse(change.getProperty('value'), hash);
        index(changeValue, nodes);
        if (kind === 'node' && nodes.size === 0 && changeValue instanceof Obj) {
            const updated = changeValue.get('properties');
            if (updated instanceof Obj) {
                const targetId = change.getProperty('target').tryGetProperty('id'), nodeId = targetId?.getString();
                if (nodeId != null && baseline.has(nodeId)) {
                    const node = baseline.get(nodeId).deepClone().asObject();
                    node.set('properties', updated.deepClone());
                    nodes.set(nodeId, node);
                }
            }
        }
        for (const [id, node] of nodes) {
            const type = node.get('stencil')?.get('id')?.toString() ?? null;
            if (type === null)
                continue;
            const before = baseline.get(id), props = node.get('properties'), originalProps = before?.get('properties'), properties = props instanceof Obj ? props : new Obj([], undefined, hash), originalProperties = originalProps instanceof Obj ? originalProps : new Obj([], undefined, hash), changedProperties = new Obj([], undefined, hash);
            for (const [name, value] of properties)
                if (!originalProperties.containsKey(name) || !Node.deepEquals(originalProperties.get(name), value))
                    changedProperties.set(name, value?.deepClone() ?? null);
            const removedProperties = new Arr([], undefined, hash);
            for (const [name] of originalProperties)
                if (!properties.containsKey(name))
                    removedProperties.add(Value.create(name, nativeJsonDomTypes.string, undefined, hash));
            if (before !== undefined && changedProperties.count === 0 && removedProperties.count === 0)
                continue;
            result.add(new Obj([
                ['id', Value.create(id, nativeJsonDomTypes.string, undefined, hash)], ['type', Value.create(type, nativeJsonDomTypes.string, undefined, hash)], ['name', properties.get('name')?.deepClone() ?? null],
                ['changeKind', Value.create(before === undefined ? 'added' : 'updated', nativeJsonDomTypes.string, undefined, hash)], ['changedProperties', changedProperties], ['removedProperties', removedProperties],
                ['evidence', Value.create(applied ? 'artifact_applied' : 'artifact_no_change', nativeJsonDomTypes.string, undefined, hash)], ['runtimeVerified', Value.create(false, nativeJsonDomTypes.boolean, undefined, hash)],
            ], undefined, hash));
        }
    }
    return result;
}
