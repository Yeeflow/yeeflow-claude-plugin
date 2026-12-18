// Complete WorkflowNodeGraphJson GUID materialization, retaining update-vs-create parsing differences.
import { parseNativeGuid, parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
function part(segment, primitives) {
    const match = new NativeRegexMatcher('^(?<name>[A-Za-z_][A-Za-z0-9_-]*)(?<array>\\[\\])?$', primitives.RegexServices, primitives.RegexTimeoutMilliseconds).match(segment);
    return match.success ? { name: n(match.groups.find(group => group.name === 'name')).value, array: n(match.groups.find(group => group.name === 'array')).success } : null;
}
function string(node) { const read = node instanceof Value ? node.tryGetValue(nativeJsonDomTypes.string) : null; return read?.success ? read.value : null; }
function* paths(contract) {
    const seen = new Set();
    for (const property of n(n(contract).Properties).values())
        for (const path of nativeListEnumerable(n(property).GuidPaths)) {
            if (seen.has(path))
                continue;
            seen.add(path);
            yield n(path).split('.').map(trimBuilderWhitespace).filter(part => part.length > 0);
        }
}
export function materializeNativeWorkflowGuidFields(values, contract, replaceExisting, primitives) {
    for (const path of paths(contract))
        materializeNativeWorkflowGuidFieldsAtPath(values, path, 0, replaceExisting, primitives);
}
export function materializeNativeWorkflowGuidFieldsAtPath(current, segments, index, replaceExisting, primitives) {
    if (index >= segments.length || !(current instanceof Obj))
        return;
    const match = part(segments[index], primitives);
    if (match === null)
        return;
    if (match.array) {
        const array = current.get(match.name);
        if (!(array instanceof Arr))
            return;
        for (const child of array)
            materializeNativeWorkflowGuidFieldsAtPath(child, segments, index + 1, replaceExisting, primitives);
        return;
    }
    if (index === segments.length - 1) {
        const value = string(current.get(match.name));
        if (replaceExisting || isBuilderWhitespace(value ?? '') || parseNativeGuid(value) === '00000000-0000-0000-0000-000000000000')
            current.set(match.name, Value.create(primitives.NewGuidString(), nativeJsonDomTypes.string, undefined, current.hashContext));
        return;
    }
    materializeNativeWorkflowGuidFieldsAtPath(current.get(match.name), segments, index + 1, replaceExisting, primitives);
}
export function materializeNativeWorkflowGuidFieldsForUpdate(values, existing, contract, primitives) {
    for (const path of paths(contract))
        materializeNativeWorkflowGuidFieldsForUpdateAtPath(values, existing, path, 0, primitives);
}
function materializeNativeWorkflowGuidFieldsForUpdateAtPath(current, existing, segments, index, primitives) {
    if (index >= segments.length || !(current instanceof Obj))
        return;
    const owner = existing instanceof Obj ? existing : null, match = part(segments[index], primitives);
    if (match === null)
        return;
    if (match.array) {
        const array = current.get(match.name);
        if (!(array instanceof Arr))
            return;
        const old = owner?.get(match.name), oldArray = old instanceof Arr ? old : null;
        for (let item = 0; item < array.count; item++) {
            const existingItem = oldArray !== null && item < oldArray.count ? oldArray.get(item) : null;
            materializeNativeWorkflowGuidFieldsForUpdateAtPath(array.get(item), existingItem, segments, index + 1, primitives);
        }
        return;
    }
    if (index === segments.length - 1) {
        const id = parseNativeGuidExact(string(owner?.get(match.name) ?? null), 'D');
        current.set(match.name, Value.create(id !== null && id !== '00000000-0000-0000-0000-000000000000' ? id : primitives.NewGuidString(), nativeJsonDomTypes.string, undefined, current.hashContext));
        return;
    }
    materializeNativeWorkflowGuidFieldsForUpdateAtPath(current.get(match.name), owner?.get(match.name) ?? null, segments, index + 1, primitives);
}
