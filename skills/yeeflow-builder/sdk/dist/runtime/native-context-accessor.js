import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeJsonElementDeepEquals } from '../core/index.js';
import { NativeAgentContextRegistryRuntime } from './native-context-scope.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
function serializeContextObject(host, value) {
    // Original expression evaluates value.GetType() before entering Serialize.
    if (value == null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return host.serializeContextObject(value);
}
export class NativeAgentContextAccessorRuntime {
    task;
    contextStore;
    registry;
    host;
    #current;
    constructor(task, contextStore, registry, current, host) {
        this.task = task;
        this.contextStore = contextStore;
        this.registry = registry;
        this.host = host;
        this.#current = current;
    }
    get Current() { return this.#current; }
    static async LoadAsync(task, contextStore, registry, host, signal) {
        let record = await contextStore.GetAsync(task.TenantId, task.RunId, signal);
        if (record === null) {
            if (task.ParentRunId !== null)
                nativeExecutionStateError(`Child Agent Context for run '${task.RunId}' was not created with its required inputs.`);
            const initial = registry.Create(task);
            record = NativeAgentContextRegistryRuntime.Serialize(initial, { serializeRequirements: context => serializeContextObject(host, context.RequirementsObject), serializeState: context => serializeContextObject(host, context.StateObject) });
            await contextStore.CreateAsync(record, signal);
        }
        return new NativeAgentContextAccessorRuntime(task, contextStore, registry, registry.Deserialize(task, record), host);
    }
    GetRequired(type) {
        return type.is(this.#current) ? this.#current : nativeExecutionStateError(`Agent '${this.task.AgentType}' cannot access Context '${type.name}'.`);
    }
    async SetPlanAsync(plan, stateProjection = null, signal) {
        if (this.#current.Plan !== null) {
            if (nativeJsonElementDeepEquals(this.#current.Plan, plan))
                return;
            nativeExecutionStateError(`Agent Context for run '${this.task.RunId}' already has a submitted plan.`);
        }
        const projectedState = this.registry.ProjectPlanState(this.#current, stateProjection ?? plan);
        const saved = await this.contextStore.TrySetPlanAndStateAsync(this.task.TenantId, this.task.RunId, plan.write('storage', { maxDepth: 224 }), serializeContextObject(this.host, projectedState), this.#current.Version, signal);
        if (!saved)
            this.#concurrencyError();
        await this.#reload(signal);
    }
    async ReplacePlanAsync(plan, stateProjection = null, signal) {
        if (this.#current.Plan === null)
            nativeExecutionStateError(`Agent Context for run '${this.task.RunId}' has no submitted plan to replace.`);
        const projectedState = this.registry.ProjectPlanState(this.#current, stateProjection ?? plan);
        // The interface default throws only after the original call arguments have been evaluated.
        const tenantId = this.task.TenantId, runId = this.task.RunId, planData = plan.write('storage', { maxDepth: 224 }), stateData = serializeContextObject(this.host, projectedState), version = this.#current.Version;
        const replace = this.contextStore.TryReplacePlanAndStateAsync;
        if (replace === undefined)
            throw new NativeChildRuntimeError('NotSupportedException', 'The Agent Context store does not support versioned plan replacement.');
        const saved = await replace.call(this.contextStore, tenantId, runId, planData, stateData, version, signal);
        if (!saved)
            this.#concurrencyError();
        await this.#reload(signal);
    }
    async UpdateStateAsync(type, update, signal) {
        nativeChildNotNull(update, 'update');
        const state = update(this.GetRequired(type));
        if (state == null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Agent Context state update returned null.');
        await this.#saveState(state, signal);
    }
    async SetDefinitionAsync(definition, signal) {
        const state = this.host.agentState(this.#current.StateObject) ?? nativeExecutionStateError(`Agent Context for run '${this.task.RunId}' cannot update its definition.`);
        await this.#saveState(state.WithDefinition(definition), signal);
    }
    BuildModelInstructions(resourceSnapshot) { return this.host.modelInstructionContext(this.#current).BuildModelInstructions(resourceSnapshot); }
    async #saveState(state, signal) {
        const saved = await this.contextStore.TryUpdateStateAsync(this.task.TenantId, this.task.RunId, serializeContextObject(this.host, state), this.#current.Version, signal);
        if (!saved)
            this.#concurrencyError();
        await this.#reload(signal);
    }
    async #reload(signal) {
        const record = await this.contextStore.GetAsync(this.task.TenantId, this.task.RunId, signal) ?? nativeExecutionStateError(`Agent Context for run '${this.task.RunId}' disappeared after update.`);
        this.#current = this.registry.Deserialize(this.task, record);
    }
    #concurrencyError() { return nativeExecutionStateError(`Agent Context for run '${this.task.RunId}' was modified concurrently.`); }
}
