import { deepFreeze } from '../../../contracts/values.js';
import { APP_SETTINGS_INPUT_REQUIREMENTS } from './settings-input.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
import { AppGroupInputError, applyCompletePortalGroupChanges } from './groups.js';
export class AppGroupValidationError extends Error {
}
export const APP_GROUP_PREPARATION_RESOURCE_PATHS = deepFreeze([...APP_SETTINGS_INPUT_REQUIREMENTS, 'schemas/app/user-groups/schema.json']);
/** Required refs come from the approved dependent plan contracts, including the common permissions contracts. */
export function validateCompleteAppGroupReferences(changes, requiredReferences) {
    const required = [...new Set(requiredReferences)], supplied = new Set(changes.filter(change => Object.hasOwn(change, 'ref')).map(change => change.ref));
    if (required.some(reference => !supplied.has(reference)))
        throw new AppGroupInputError('$.data.groups[].ref', 'Provide the exact dependent plan group references before saving: ' + required.join(', '));
}
/** Call after the host save succeeds; registry persistence and conflict recovery remain with the execution runtime. */
export function completeAppGroupRegistrations(batch, scope, runId) {
    return deepFreeze(batch.Bindings.map(binding => {
        const records = batch.Records.filter(record => record.ID === binding.Id);
        if (records.length !== 1)
            throw new AppGroupValidationError('Saved group bindings are unavailable.');
        return { Ref: binding.Ref ?? `group:${binding.Id}`, Type: 'usergroup', Id: binding.Id, Name: records[0].Name,
            OperationId: runId, Scope: structuredClone(scope) };
    }));
}
/** Original Tool metadata is resolved by the runtime from the bound resource snapshot, never supplied by model input. */
export function buildCompletePortalGroupInputSchema(original, updating) {
    const schema = structuredClone(original);
    if (schema == null || typeof schema !== 'object' || Array.isArray(schema))
        throw new AppGroupValidationError('Portal group Tool schema is unavailable.');
    const relax = (node) => {
        if (Array.isArray(node))
            node.forEach(relax);
        else if (node != null && typeof node === 'object') {
            for (const keyword of ['default', 'enum', 'minLength', 'maxLength', 'pattern', 'format', 'minimum', 'maximum'])
                delete node[keyword];
            Object.values(node).forEach(relax);
        }
    };
    if (updating)
        relax(schema);
    return deepFreeze(schema);
}
/** Full schema and draft projection stage; save/unknown-write recovery and live permission reads belong to the common runtime. */
export function prepareCompletePortalGroupDraft(existing, changes, context) {
    const schema = buildCompletePortalGroupInputSchema(context.originalInputSchema, context.updating);
    if (!compileNativeJsonSchema(schema).evaluateList({ groups: changes }).valid)
        throw new AppGroupValidationError('The section input does not match its tool input schema.');
    return applyCompletePortalGroupChanges(existing, changes, context.allocator);
}
