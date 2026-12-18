import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativeAIJsonStorageOptions } from '../../native-ai-json-options.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete original private snapshot. Only unchanged, uniquely identified native switch string defaults become Boolean in this clone. */
export function createNativeDesignerControlValidationSnapshot(baseline, candidate, primitives) {
    function* Controls(form) {
        const children = n(form).get('children');
        if (!(children instanceof Arr))
            return;
        for (const control of children)
            if (control instanceof Obj) {
                yield control;
                yield* Controls(control);
            }
    }
    function NativeDefault(control) {
        const type = control.get('type');
        if (!(type instanceof Val))
            return { matched: false, value: null };
        const typeName = type.tryGetValue(nativeJsonDomTypes.string);
        if (!typeName.success || typeName.value !== 'switch')
            return { matched: false, value: null };
        const node = control.get('value');
        if (!(node instanceof Val))
            return { matched: false, value: null };
        const value = node.tryGetValue(nativeJsonDomTypes.string);
        return { matched: value.success && (value.value === 'true' || value.value === 'false'), value: value.success ? value.value : null };
    }
    const original = primitives.DeserializeDefinitionObject(baseline, nativeAIJsonStorageOptions), groups = new Map();
    for (const control of Controls(original)) {
        if (!NativeDefault(control).matched)
            continue;
        const id = control.get('id');
        if (!(id instanceof Val))
            continue;
        const key = id.tryGetValue(nativeJsonDomTypes.string);
        if (!key.success || key.value === null || key.value === '')
            continue;
        const groupKey = n(control.get('id')).getValue(nativeJsonDomTypes.string);
        const group = groups.get(groupKey);
        if (group === undefined)
            groups.set(groupKey, [control]);
        else
            group.push(control);
    }
    const nativeDefaults = new NativeJsonDictionary({ kind: 'string' });
    for (const [key, group] of groups)
        if (group.length === 1)
            nativeDefaults.add(key, n(group[0].get('value')).getValue(nativeJsonDomTypes.string));
    const snapshot = primitives.DeserializeDefinitionObject(candidate, nativeAIJsonStorageOptions);
    for (const control of Controls(snapshot)) {
        const value = NativeDefault(control);
        if (!value.matched)
            continue;
        const id = control.get('id');
        if (!(id instanceof Val))
            continue;
        const key = id.tryGetValue(nativeJsonDomTypes.string);
        if (!key.success || key.value === null)
            continue;
        const prior = nativeDefaults.tryGetValue(key.value);
        if (prior.found && prior.value === value.value)
            control.set('value', Val.create(value.value === 'true', nativeJsonDomTypes.boolean, undefined, control.hashContext));
    }
    return primitives.SerializeDefinitionNodeToElement(n(snapshot), nativeAIJsonStorageOptions);
}
