import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignPlanAgentTypes as Types, nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
import { NativeListAgentContext } from './native-list-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const blank = (value) => value === null || isBuilderWhitespace(value);
const terminal = (status) => status === NativeTaskStatus.Completed || status === NativeTaskStatus.Failed || status === NativeTaskStatus.Cancelled;
/** Complete original reservation discovery, ancestry, active-write checks and fixed-index reconciliation. */
export class NativeDataListPlanningReservations {
    Baselines;
    Serialization;
    RetryIdentity;
    Primitives;
    constructor(Baselines, Serialization, RetryIdentity, Primitives) {
        this.Baselines = Baselines;
        this.Serialization = Serialization;
        this.RetryIdentity = RetryIdentity;
        this.Primitives = Primitives;
    }
    async ReadAsync(context, node, baseline, path, objectId, ct) {
        if (path !== '/listFlowMappings' || (n(node).PlannerAgentType !== Types.DataList && node.PlannerAgentType !== Types.DocumentLibrary))
            return null;
        const mappingId = this.Primitives.TryParseInvariantInt64NumberStylesNone(objectId);
        if (mappingId === null || mappingId <= 1n)
            return null;
        const chatId = n(n(context).Task).ChatId;
        if (chatId === null)
            return null;
        const store = context.ExecutionStore;
        if (store === null)
            return null;
        const contexts = context.AgentContextStore;
        if (contexts === null)
            return null;
        const definition = this.Baselines.ReadDataListDefinition(n(baseline).Definition), indexJson = n(definition.AdditionalProperties).get('objectIndex');
        if (indexJson === undefined)
            return null;
        const index = this.Serialization.DeserializeContextObjectIndex(indexJson) ?? invalid('The fixed List object index is invalid.');
        if (any(index.Workflows, item => n(item).MappingId === objectId))
            return null;
        const tasks = await store.GetTasksByChatAsync(context.Task.TenantId, chatId, ct), byId = this.Primitives.ToTaskDictionary(tasks);
        const candidates = [...where(tasks, task => n(task).AgentType === 'ListAgent' && task.TenantId === context.Task.TenantId && task.ChatId === chatId
                && task.PlanId !== context.Task.PlanId && task.RunAsUserId === context.Task.RunAsUserId && terminal(task.Status))];
        const ordered = candidates.map(task => ({ task, runId: n(task).RunId }));
        ordered.sort((left, right) => left.runId > right.runId ? -1 : left.runId < right.runId ? 1 : 0);
        for (const candidate of ordered) {
            const source = n(candidate.task), record = await contexts.GetAsync(source.TenantId, source.RunId, ct);
            if (record === null)
                continue;
            const loaded = context.ContextRegistry.Deserialize(source, record);
            if (!(loaded instanceof NativeListAgentContext))
                continue;
            const previous = loaded, state = previous.State;
            if ((state.ListDefinition === null ? null : n(state.ListDefinition.ListInfo).ListId) !== n(definition.ListInfo).ListId
                || !n(state.PendingListWorkflows).has(mappingId))
                continue;
            const pending = state.PendingListWorkflows.get(mappingId);
            let root = source;
            const visited = new Set();
            while (root.ParentRunId !== null) {
                const parent = root.ParentRunId;
                if (visited.has(root.RunId))
                    break;
                visited.add(root.RunId);
                if (!byId.has(parent))
                    break;
                root = n(byId.get(parent));
            }
            if (root.ParentRunId !== null || !await this.RetryIdentity.MatchesAsync(contexts, context.ContextRegistry, root, context.Task.RunAsUserId, context.RunContext, ct))
                continue;
            if (any(tasks, task => n(task).PlanId === source.PlanId && !terminal(task.Status)) || n(state.PendingObjectWrites).size > 0)
                invalid('The previous execution is active or has an unknown write outcome; resolve it before creating a replacement workflow.');
            if (n(state.ObjectWrites).has('workflow:' + (objectId ?? '')) || any(n(state.ListDefinition).ListFlowMappings, mapping => n(mapping).ID === mappingId))
                invalid('The previous workflow was applied or acknowledged; its absence from the fixed index requires reconciliation.');
            if (n(n(pending).Mapping).ID !== mappingId || blank(n(pending.Workflow).Key)
                || pending.Mapping.DefKey !== pending.Workflow.Key || any(index.Workflows, item => this.Primitives.EqualsOrdinalIgnoreCase(n(item).WorkflowKey, pending.Workflow.Key)))
                invalid('The reserved workflow identity conflicts with the fixed List index.');
            const current = await (n(context.HostServices).DataLists ?? invalid('List object queries are unavailable.')).ListObjectsAsync(n(definition.ListInfo).ListId, ct)
                ?? invalid('The current List object index is unavailable.');
            if (this.Baselines.Bindings.Integrity.Hash(this.Serialization.SerializeContextObjectIndexToElement(current)) !== this.Baselines.Bindings.Integrity.Hash(indexJson))
                invalid('The List object scope changed after planning. Refresh the plan before resolving the reservation.');
            return NativeToolExecutionResult.Ok({ baseline: n(node.Contract).Baseline, persisted: false, state: 'reserved_not_saved',
                reservation: { mappingId: objectId, workflowKey: pending.Workflow.Key, name: pending.Workflow.Name, sourceRunId: this.Primitives.FormatInt64Invariant(source.RunId) },
                instruction: "This mapping exists only in a previous terminal execution's reservation. Plan the requested workflow as a creation from the current saved baseline; execution tools allocate its IDs. Do not use the reserved mapping as an existing Workflow target or require platform maintenance solely because it is absent from the saved index." });
        }
        return null;
    }
}
