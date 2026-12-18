import { deepFreeze } from '../contracts/values.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { AppGroupInputError, AppGroupValidationError, buildCompleteAppGroups, completeAppSettingsInputFailure, validateCompleteAppGroupRecords } from '../core/index.js';
const scopeEqual = (a, b) => a != null && a.AppId === b.AppId && a.ListSetId === b.ListSetId;
/** Actual AppSettingsBatchPersistence group preparation; trusted services supply current host and execution-registry facts. */
export async function prepareCompleteAppGroupBatch(input, context) {
    const data = structuredClone(input), resources = deepFreeze(structuredClone([...context.resources])), scope = deepFreeze(structuredClone(context.scope));
    const services = context.services, getApp = services.getApp, getGroups = services.getGroups, readShared = context.readSharedResources, allocator = context.allocator, signal = context.signal;
    const unchanged = () => {
        signal?.throwIfAborted();
        if (services.getApp !== getApp || services.getGroups !== getGroups || context.readSharedResources !== readShared)
            throw new Error('Group preparation service changed during invocation.');
    };
    unchanged();
    const failure = completeAppSettingsInputFailure('user-groups', data, resources, false);
    if (failure != null)
        throw new AppGroupInputError('$.data', failure);
    const app = await getApp.call(services);
    unchanged();
    if (!app)
        throw new AppGroupValidationError('The bound application does not exist; settings cannot create an application.');
    if (app.ID !== scope.ListSetId || app.Title == null || isBuilderWhitespace(app.Title))
        throw new AppGroupValidationError('The application definition differs from its trusted host scope.');
    const existing = structuredClone(await getGroups.call(services));
    unchanged();
    const batch = buildCompleteAppGroups(existing, data.groups, allocator);
    if (batch.Bindings.some(binding => binding.Ref != null)) {
        const shared = await readShared.call(context);
        unchanged();
        for (const binding of batch.Bindings.filter(binding => binding.Ref != null)) {
            const matches = shared.filter(resource => resource.Ref === binding.Ref);
            if (matches.length > 1)
                throw new Error('Sequence contains more than one matching element');
            const prior = matches[0];
            if (prior && (prior.Type !== 'usergroup' || prior.Id !== binding.Id || !scopeEqual(prior.Scope, scope)))
                throw new AppGroupInputError(binding.InputPath, 'The group ref is already bound to another saved resource; no host save was performed.');
        }
    }
    validateCompleteAppGroupRecords(batch.Records, resources);
    unchanged();
    return batch;
}
