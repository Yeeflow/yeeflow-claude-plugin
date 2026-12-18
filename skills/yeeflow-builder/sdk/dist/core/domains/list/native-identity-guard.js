import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, singleNativeListSequence } from './native-definition-projection.js';
import { NativeDataListDeletionKind as Kind, nativeDataListDeletionTargetEquals } from './native-deletion-contracts.js';
import { nativeListInvariantId, validateNativeListDeletionTargets } from './native-deletion-planning.js';
export function requireNativeListIdentity(condition, path) { if (!condition)
    throw new NativeChildRuntimeError('InvalidDataException', `Existing Data List identity must remain unchanged: ${path}.`); }
export function readNativeListIdentityStringProperty(value, name) {
    const property = value.valueKind === 'Object' ? value.tryGetProperty(name) : undefined;
    return property?.valueKind === 'String' ? property.getString() : null;
}
export const nativeListIdentityNodeId = (node) => readNativeListIdentityStringProperty(node, 'resourceid') ?? '';
export function nativeListIdentityConditionKeys(node) {
    const result = new Set(), properties = node.valueKind === 'Object' ? node.tryGetProperty('properties') : undefined;
    const conditions = properties?.valueKind === 'Object' ? properties.tryGetProperty('conditioninfo') : undefined;
    if (conditions?.valueKind !== 'Array')
        return result;
    for (const condition of conditions.enumerateArray()) {
        const key = readNativeListIdentityStringProperty(condition, 'key');
        if (key !== null && key.length > 0)
            result.add(key);
    }
    return result;
}
export function* nativeListIdentityControlIds(node) {
    const children = node.valueKind === 'Object' ? node.tryGetProperty('children') : undefined;
    if (children?.valueKind !== 'Array')
        return;
    for (const child of children.enumerateArray()) {
        const id = readNativeListIdentityStringProperty(child, 'id');
        if (id !== null && id.length > 0)
            yield id;
        yield* nativeListIdentityControlIds(child);
    }
}
export function preserveNativeListControlIds(baseline, updated, path) {
    const existing = new Set(nativeListIdentityControlIds(baseline)), current = new Set(nativeListIdentityControlIds(updated));
    requireNativeListIdentity([...existing].every(id => current.has(id)), path + '.children[].id');
}
export function preserveNativeListIdentities(baseline, updated, key, sameIdentity, path, numbers) {
    const current = new Map();
    for (const value of nativeListEnumerable(updated)) {
        const item = n(value), id = key(item);
        if (id === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
        if (current.has(id))
            throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${typeof id === 'bigint' ? numbers.FormatCurrentCultureInt64(id) : id}`);
        current.set(id, item);
    }
    for (const value of n(baseline)) {
        const original = n(value), id = key(original);
        if (id === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
        requireNativeListIdentity(current.has(id) && sameIdentity(original, current.get(id)), path);
    }
}
/** Entire original identity guard, including explicitly approved deletion pruning and nested controls/Workflow conditions. */
export function validateNativeListIdentity(baseline, updated, numbers, approvedDeletions = null, approvedMappingDeletions = null) {
    if (approvedDeletions !== null && approvedDeletions.length > 0) {
        validateNativeListDeletionTargets(baseline, approvedDeletions);
        const deleted = (kind, id) => approvedDeletions.some(target => nativeDataListDeletionTargetEquals(target, { Kind: kind, Id: id }));
        requireNativeListIdentity(!any(n(updated).Fields, field => deleted(Kind.Field, n(field).FieldId)), 'approved field deletion');
        requireNativeListIdentity(!any(updated.Layouts, view => deleted(Kind.View, n(view).LayoutId)), 'approved view deletion');
        requireNativeListIdentity(!any(updated.Forms, form => deleted(Kind.Form, n(form).LayoutId)), 'approved form deletion');
        requireNativeListIdentity(!any(updated.Notifications, notification => deleted(Kind.Notification, nativeListInvariantId(n(notification).ID))), 'approved notification deletion');
        requireNativeListIdentity(!any(updated.Workflows, workflow => deleted(Kind.Workflow, n(workflow).Id ?? '')), 'approved workflow deletion');
        requireNativeListIdentity(!any(updated.PublicForms, form => deleted(Kind.PublicForm, nativeListInvariantId(n(form).ID))), 'approved public form deletion');
        for (const value of where(n(baseline).Fields, field => deleted(Kind.Field, n(field).FieldId))) {
            const field = n(value);
            requireNativeListIdentity(!any(updated.Fields, item => n(item).FieldName === field.FieldName || n(item).InternalName === field.InternalName), 'deleted field FieldName/InternalName');
        }
        for (const value of where(baseline.Workflows, workflow => deleted(Kind.Workflow, n(workflow).Id ?? ''))) {
            const workflow = n(value);
            requireNativeListIdentity(!any(updated.Workflows, item => n(item).Key === workflow.Key), 'deleted workflow key');
        }
        baseline = { ...baseline, Fields: [...where(baseline.Fields, field => !deleted(Kind.Field, n(field).FieldId))], Layouts: [...where(baseline.Layouts, view => !deleted(Kind.View, n(view).LayoutId))],
            Forms: [...where(baseline.Forms, form => !deleted(Kind.Form, n(form).LayoutId))], Notifications: [...where(baseline.Notifications, notification => !deleted(Kind.Notification, nativeListInvariantId(n(notification).ID)))],
            Workflows: [...where(baseline.Workflows, workflow => !deleted(Kind.Workflow, n(workflow).Id ?? ''))], PublicForms: [...where(baseline.PublicForms, form => !deleted(Kind.PublicForm, nativeListInvariantId(n(form).ID)))] };
    }
    if (approvedMappingDeletions !== null && approvedMappingDeletions.length > 0) {
        requireNativeListIdentity(new Set(approvedMappingDeletions).size === approvedMappingDeletions.length && all(approvedMappingDeletions, id => [...nativeListEnumerable(n(baseline).ListFlowMappings)].filter(mapping => n(mapping).ID === id).length === 1)
            && all(n(updated).ListFlowMappings, mapping => !approvedMappingDeletions.includes(n(mapping).ID)), 'approved workflow mapping deletion');
        baseline = { ...baseline, ListFlowMappings: [...where(baseline.ListFlowMappings, mapping => !approvedMappingDeletions.includes(n(mapping).ID))] };
    }
    requireNativeListIdentity(n(n(baseline).ListInfo).ListId === n(n(updated).ListInfo).ListId, 'listInfo.ListID');
    requireNativeListIdentity(n(baseline.ListInfo).Type === n(updated.ListInfo).Type, 'listInfo.Type');
    preserveNativeListIdentities(baseline.Fields, updated.Fields, field => field.FieldId, (old, current) => old.FieldName === current.FieldName && old.InternalName === current.InternalName, 'fields[].FieldID/FieldName/InternalName', numbers);
    preserveNativeListIdentities(baseline.Layouts, updated.Layouts, view => view.LayoutId, () => true, 'views[].LayoutID', numbers);
    preserveNativeListIdentities(baseline.Forms, updated.Forms, form => form.LayoutId, () => true, 'forms[].LayoutID', numbers);
    preserveNativeListIdentities(baseline.Notifications, updated.Notifications, notification => notification.ID, () => true, 'notifications[].ID', numbers);
    preserveNativeListIdentities(baseline.ListFlowMappings, updated.ListFlowMappings, mapping => mapping.ID, (old, current) => old.DefKey === current.DefKey, 'listFlowMappings[].ID/DefKey', numbers);
    preserveNativeListIdentities(baseline.Workflows, updated.Workflows, workflow => workflow.Key, (old, current) => old.Id === current.Id, 'workflows[].key/id', numbers);
    preserveNativeListIdentities(baseline.PublicForms, updated.PublicForms, form => form.ID, () => true, 'publicForms[].ID', numbers);
    for (const value of n(baseline.Forms)) {
        const form = n(value);
        preserveNativeListControlIds(form.LayoutView, single(updated.Forms, item => item.LayoutId === form.LayoutId).LayoutView, 'forms[].LayoutView');
    }
    for (const value of n(baseline.PublicForms)) {
        const form = n(value);
        preserveNativeListControlIds(form.Resource, single(updated.PublicForms, item => item.ID === form.ID).Resource, 'publicForms[].Resource');
    }
    for (const value of n(baseline.Workflows)) {
        const workflow = n(value), current = single(updated.Workflows, item => item.Key === workflow.Key);
        const nodes = [...where(n(workflow.DefinitionJson).Nodes, node => nativeListIdentityNodeId(node).length > 0)];
        const currentNodes = [...where(n(current.DefinitionJson).Nodes, node => nativeListIdentityNodeId(node).length > 0)];
        preserveNativeListIdentities(nodes, currentNodes, nativeListIdentityNodeId, (old, item) => readNativeListIdentityStringProperty(old, 'id') === readNativeListIdentityStringProperty(item, 'id'), 'workflows[].definitionJson.childshapes[].resourceid/id', numbers);
        for (const node of where(n(workflow.DefinitionJson).Nodes, node => nativeListIdentityNodeId(node).length > 0)) {
            const candidate = single(n(current.DefinitionJson).Nodes, item => nativeListIdentityNodeId(item) === nativeListIdentityNodeId(node)), existingKeys = nativeListIdentityConditionKeys(node), keys = nativeListIdentityConditionKeys(candidate);
            requireNativeListIdentity([...existingKeys].every(key => keys.has(key)), 'workflows[].definitionJson.childshapes[].properties.conditioninfo[].key');
        }
    }
}
function single(values, predicate) {
    return n(singleNativeListSequence(values, value => predicate(n(value))));
}
