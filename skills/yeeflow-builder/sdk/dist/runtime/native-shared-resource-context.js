import { NativeSharedResourceData, nativeApplicationScopeEquals, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original SharedResourceContext.ReadAsync/RegisterAsync/ResolveAsync. */
export class NativeSharedResourceContext {
    Store;
    TenantId;
    PlanId;
    Json;
    Query;
    constructor(Store, TenantId, PlanId, Json, Query) {
        this.Store = Store;
        this.TenantId = TenantId;
        this.PlanId = PlanId;
        this.Json = Json;
        this.Query = Query;
    }
    async ReadAsync(cancellationToken) {
        const plan = await this.Store.GetPlanAsync(this.TenantId, this.PlanId, cancellationToken)
            ?? invalid('The shared resource execution Plan is unavailable.');
        return NativeSharedResourceData.Parse(plan.SharedResourceData, this.Json);
    }
    async RegisterAsync(resources, cancellationToken) {
        new NativeSharedResourceData(this.Json, { Resources: resources }).Validate();
        if (n(resources).length === 0)
            return;
        for (let retry = 0; retry < 4; retry++) {
            const current = await this.ReadAsync(cancellationToken);
            const merged = this.Query.ToSharedResourceDictionaryOrdinal(current.Resources, item => n(item).Ref);
            let changed = false;
            for (const resource of nativeListEnumerable(resources)) {
                const previous = merged.TryGetValue(n(resource).Ref);
                if (previous.found) {
                    if (n(previous.value).Type !== n(resource).Type || n(previous.value).Id !== n(resource).Id
                        || !nativeApplicationScopeEquals(n(previous.value).Scope, n(resource).Scope))
                        invalid(`Shared resource reference '${n(resource).Ref ?? ''}' conflicts with its persisted binding.`);
                }
                else {
                    merged.Add(n(resource).Ref, resource);
                    changed = true;
                }
            }
            if (!changed)
                return;
            const updated = new NativeSharedResourceData(this.Json, { Version: this.Query.CheckedIncrementInt64(current.Version), Resources: [...merged.Values] });
            if (await this.Store.TryUpdateSharedResourcesAsync(this.TenantId, this.PlanId, updated.Serialize(), current.Version, cancellationToken))
                return;
        }
        invalid('Shared resource registration conflicted repeatedly; retry without repeating the host save.');
    }
    async ResolveAsync(reference, type, scope, cancellationToken) {
        const data = await this.ReadAsync(cancellationToken);
        const resource = this.Query.SingleOrDefault(data.Resources, item => n(item).Ref === reference)
            ?? invalid(`Shared resource '${reference}' has not been registered.`);
        if (resource.Type !== type || !nativeApplicationScopeEquals(resource.Scope, scope))
            invalid(`Shared resource '${reference}' has a different type or application scope.`);
        return resource;
    }
}
