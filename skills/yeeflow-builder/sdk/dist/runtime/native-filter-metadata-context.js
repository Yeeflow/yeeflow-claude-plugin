import { readNativeFilterCheckpointMetadata } from '../core/index.js';
/** Complete original execution-store selection: task identity, newest run, last call, reverse results and source-specific scope. */
export async function readNativeFilterMetadataContext(host, listId, source, categoryId, listSetId, signal) {
    const store = host.executionStore;
    if (store === undefined)
        return null;
    const identity = host.task, tasks = await store.getTasksByPlanAsync(identity.TenantId, identity.PlanId, signal), selected = tasks.filter(task => task.TenantId === identity.TenantId && task.PlanId === identity.PlanId && task.ChatId === identity.ChatId)
        .sort((left, right) => left.RunId === right.RunId ? 0 : left.RunId > right.RunId ? -1 : 1);
    for (const task of selected) {
        const checkpoint = await store.getCheckpointAsync(identity.TenantId, task.RunId, signal);
        if (checkpoint === null)
            continue;
        const result = readNativeFilterCheckpointMetadata(checkpoint, listId, source, categoryId, listSetId);
        if (result !== null)
            return result;
    }
    return null;
}
