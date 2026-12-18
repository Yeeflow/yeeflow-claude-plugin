import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeJsonElementDeepEquals, resolveNativeJsonSerializerPolicy } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const contextOptions = { maxDepth: resolveNativeJsonSerializerPolicy('context').maxDepth };
const parse = (json) => new NativeJsonElement(json, contextOptions);
const equal = (left, right) => left === undefined || right === undefined ? left === right : nativeJsonElementDeepEquals(left, right);
export function equalNativeListChild(type, left, right) {
    return left === null || right === null ? left === right : equal(parse(type.serialize(left)), parse(type.serialize(right)));
}
function mergeNode(before, desired, current, path) {
    if (equal(before, desired) || equal(desired, current))
        return current?.getRawText();
    if (equal(before, current))
        return desired?.getRawText();
    if (!(before?.valueKind === 'Object' && desired?.valueKind === 'Object' && current?.valueKind === 'Object'))
        return invalid(`List object changed at '${path}'.`);
    const properties = (value) => new Map([...value.enumerateObject()].map(({ name, value }) => [name, value]));
    const prior = properties(before), proposed = properties(desired), live = properties(current);
    const result = new Map([...live].map(([key, value]) => [key, value.getRawText()]));
    for (const key of new Set([...prior.keys(), ...proposed.keys()])) {
        const old = prior.get(key), next = proposed.get(key), actual = live.get(key);
        if (equal(old, next))
            continue;
        const child = path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
        const merged = mergeNode(old, next, actual, child);
        if (merged === undefined)
            result.delete(key);
        else
            result.set(key, merged);
    }
    return '{' + [...result].map(([key, value]) => JSON.stringify(key) + ':' + value).join(',') + '}';
}
export function mergeNativeListChild(type, before, desired, current, path) {
    const node = (value) => parse(type.serialize(value));
    const merged = mergeNode(node(before), node(desired), node(current), path);
    return type.deserialize(merged ?? 'null') ?? invalid(`List object '${path}' could not be decoded.`);
}
export function mergeNativeListWorkflowBundle(bundleType, triggerType, before, desired, current) {
    if (current.Workflow?.Id !== desired.Workflow?.Id || current.Workflow?.Key !== desired.Workflow?.Key
        || current.Mapping?.ID !== desired.Mapping?.ID || current.Mapping?.DefKey !== desired.Mapping?.DefKey)
        return invalid('The List Workflow or mapping identity changed.');
    const byId = (triggers) => new Map((triggers ?? []).map(trigger => [trigger.ID, trigger]));
    const previous = byId(before?.Triggers ?? null), triggers = byId(current.Triggers);
    for (const trigger of desired.Triggers ?? []) {
        const id = trigger.ID, prior = previous.get(id), actual = triggers.get(id), path = `/notifications/${id}`;
        if (prior && equalNativeListChild(triggerType, prior, trigger))
            continue;
        if (prior && actual)
            triggers.set(id, mergeNativeListChild(triggerType, prior, trigger, actual, path));
        else if (!prior && !actual)
            triggers.set(id, trigger);
        else if (!actual || !equalNativeListChild(triggerType, trigger, actual))
            return invalid(`List Workflow trigger changed at '${path}'.`);
    }
    if (before === null)
        return { ...desired, Triggers: [...triggers.values()] };
    const withoutTriggers = (bundle) => ({ ...bundle, Triggers: [] });
    const merged = mergeNativeListChild(bundleType, withoutTriggers(before), withoutTriggers(desired), withoutTriggers(current), '');
    return { ...merged, Triggers: [...triggers.values()] };
}
