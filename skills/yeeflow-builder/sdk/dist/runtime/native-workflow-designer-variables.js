import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomArray as Arr, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../core/index.js';
import { validateNativeWorkflowVariableDraft } from '../core/index.js';
import { findNativeWorkflowVariableById, serializeNativeWorkflowVariables } from '../core/index.js';
import { mergeNativeDesignerObjects, unsetNativeDesignerObjectPaths, validateNativeDesignerVariableRegistry } from './native-workflow-designer-frame-projection.js';
function immutableChanged(existing, patch) {
    return ['type', 'idx'].some(key => patch.containsKey(key) && !Node.deepEquals(existing.get(key), patch.get(key)));
}
function preserveListrefFields(existing, patch) {
    const fields = patch.get('fields'), previous = existing.get('fields');
    if (!(fields instanceof Arr) || !(previous instanceof Arr))
        return true;
    for (let index = 0; index < fields.count; index++) {
        const field = fields.get(index);
        if (!(field instanceof Obj))
            continue;
        const id = field.get('id')?.toString();
        if (id === undefined)
            continue;
        const oldIndex = findNativeWorkflowVariableById(previous, id);
        if (oldIndex < 0)
            continue;
        const merged = previous.get(oldIndex).deepClone().asObject();
        if (immutableChanged(merged, field))
            return false;
        mergeNativeDesignerObjects(merged, field);
        fields.set(index, merged);
    }
    return true;
}
export async function prepareNativeWorkflowDesignerVariableChanges(variables, mutations, bindings, signal) {
    const hash = bindings.JsonDomHashContext, baseline = serializeNativeWorkflowVariables(variables, bindings), registry = baseline.deepClone().asObject();
    const failure = (code, message, issues = []) => ({ error: { code, message, issues } });
    const changes = [];
    for (const mutation of mutations.enumerateArray()) {
        const operation = mutation.getProperty('operation').getString(), id = mutation.getProperty('id').getString(), group = mutation.getProperty('variableGroup').getString(), target = JSON.stringify({ kind: 'variable', id, variableGroup: group });
        const entries = registry.get(group).asArray(), index = findNativeWorkflowVariableById(entries, id);
        if (operation === 'create' ? index >= 0 : index < 0)
            return failure(operation === 'create' ? 'OBJECT_ALREADY_EXISTS' : 'OBJECT_NOT_FOUND', 'Variable operation precondition failed.');
        if (operation === 'delete') {
            entries.removeAt(index);
            changes.push(`{"op":"delete","target":${target}}`);
            continue;
        }
        const patch = Node.parse(mutation.getProperty('value').getRawText(), undefined, {}, hash).asObject();
        const idNode = Value.create(id, nativeJsonDomTypes.string, undefined, hash);
        if (patch.containsKey('id') && !Node.deepEquals(patch.get('id'), idNode))
            return failure('IDENTITY_MISMATCH', 'Variable value.id must match its address.');
        const merged = index < 0 ? new Obj([], undefined, hash) : entries.get(index).deepClone().asObject();
        if (index >= 0 && (immutableChanged(merged, patch) || group === 'listref' && !preserveListrefFields(merged, patch)))
            return failure('IDENTITY_MISMATCH', 'Existing variable and listref field type and idx are immutable.');
        mergeNativeDesignerObjects(merged, patch);
        merged.set('id', idNode);
        const paths = mutation.tryGetProperty('unsetPaths');
        if (paths)
            unsetNativeDesignerObjectPaths(merged, [...paths.enumerateArray()].map(path => path.getString()), bindings);
        if (index < 0)
            entries.add(merged);
        else
            entries.set(index, merged);
        changes.push(`{"op":"upsert","target":${target},"value":${merged.toJsonString()}${paths ? `,"unsetPaths":${paths.getRawText()}` : ''}}`);
    }
    const schema = await bindings.ReadVariableSchema(signal);
    signal?.throwIfAborted();
    if (schema === null)
        return failure('designer_variable_schema_unavailable', 'The variable schema is unavailable.');
    const validation = validateNativeWorkflowVariableDraft(registry, baseline, schema, bindings);
    if (validation.Errors?.length)
        return failure('workflow_variable_invalid', 'The changed Workflow variable configuration does not match the authoritative Schema.', validation.Errors.slice(0, 20));
    validateNativeDesignerVariableRegistry(registry, baseline);
    return { changes: new NativeJsonElement(`[${changes.join(',')}]`, { maxDepth: 224 }),
        variables: new NativeJsonElement(registry.toJsonString(), { maxDepth: 224 }), warnings: validation.Warnings ?? [] };
}
