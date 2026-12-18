import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { nativePlanRefEquals, NativePlanConfirmationStatus, NativePlanExecutionStatus } from '../contracts/native-task-runtime-state.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanStatus, NativeSharedResourceData, nativeApplicationScopeEquals, getRequiredApplicationScope, NativeApplicationScopeValidationError, nativeJsonElementDeepEquals, serializeNativeJson, nativeListObject as n, anyNativeListSequence as any, filterNativeListSequence as where } from '../core/index.js';
import { NativeChatAgentContext } from './native-chat-agent-context.js';
import { NativeTaskRuntimeStateAccessor } from './native-task-runtime-state.js';
import { NativeApprovedPlanRetryIdentity } from './native-approved-plan-retry-identity.js';
const restoredPlanType = { kind: 'object', name: 'System.Object', members: [
        { name: 'title', type: { kind: 'string' } }, { name: 'markdown', type: { kind: 'string' } },
    ] };
/** Complete ApprovedPlanExecutionRecovery.RestoreAsync. AppRuntime imports only its existing interface; composition passes this same instance.
 * The actual AppExecution.MatchesScope, Validator, RetryIdentity and SharedResourceContext classes are directly reused.
 */
export class NativeApprovedPlanExecutionRecoveryRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async RestoreAsync(context, reference, cancellationToken) {
        const store = this.Bindings.ExecutionStore(context);
        if (store === null)
            return null;
        const contexts = this.Bindings.AgentContextStore(context);
        if (contexts === null)
            return null;
        if (this.Bindings.DesignPlans(context) === null || !(this.Bindings.AgentContext(context).Current instanceof NativeChatAgentContext))
            return null;
        const chatId = this.Bindings.Task(context).ChatId;
        if (chatId === null || this.Bindings.Task(context).ParentRunId !== null)
            return null;
        if ((await this.CurrentRoot(store, this.Bindings.Task(context).TenantId, chatId, cancellationToken))?.RunId !== this.Bindings.Task(context).RunId)
            return null;
        const current = await this.CurrentPlan(store, this.Bindings.Task(context).TenantId, chatId, cancellationToken);
        if (current?.Status !== NativePlanConfirmationStatus.Approved)
            return null;
        const executionStatus = current.ExecutionStatus;
        if (executionStatus !== NativePlanExecutionStatus.Failed && executionStatus !== NativePlanExecutionStatus.Running
            || current.RootPlanRef === null || reference !== null && !nativePlanRefEquals(current.RootPlanRef, reference))
            return null;
        reference = current.RootPlanRef;
        const tree = await this.Bindings.DesignPlans(context).GetAsync(this.Bindings.Task(context).TenantId, reference.RevisionId, cancellationToken);
        if (tree === null || n(tree.Revision).TenantId !== this.Bindings.Task(context).TenantId || n(tree.Revision).Status !== NativeDesignPlanStatus.Approved
            || n(tree.Revision).CardMessageId !== current.CardMessageId || n(tree.Revision).ApprovedByUserId !== this.Bindings.Task(context).RunAsUserId
            || !this.Bindings.AppExecution.MatchesScope(context, tree, reference, current))
            return null;
        this.Bindings.Validator.ValidateFrozen(tree);
        const restoredPlan = new NativeJsonElement(serializeNativeJson({ title: current.Title, markdown: current.Markdown }, restoredPlanType, 'default'));
        if (current.ExecutionStatus === NativePlanExecutionStatus.Running) {
            if (n(n(tree.Revision).Execution).Status !== 'Failed')
                return null;
            const pendingPlan = this.Bindings.AgentContext(context).Current.Plan;
            if (pendingPlan === null || !nativeJsonElementDeepEquals(pendingPlan, restoredPlan))
                return null;
        }
        const tasks = await store.GetTasksByChatAsync(this.Bindings.Task(context).TenantId, chatId, cancellationToken);
        if (any(tasks, task => n(task).RunId !== this.Bindings.Task(context).RunId && !this.Terminal(n(task).Status)))
            return null;
        const candidates = Array.from(where(tasks, task => n(task).RunId !== this.Bindings.Task(context).RunId && n(task).ParentRunId === null
            && n(task).AgentType === this.Bindings.Task(context).AgentType && n(task).RunAsUserId === this.Bindings.Task(context).RunAsUserId
            && this.Terminal(n(task).Status)));
        // Source OrderByDescending buffers the filtered candidates before computing every key, then stably orders those keys.
        const ordered = candidates.map(source => ({ Source: source, RunId: n(source).RunId }));
        ordered.sort((left, right) => left.RunId === right.RunId ? 0 : left.RunId > right.RunId ? -1 : 1);
        for (const candidate of ordered) {
            const source = n(candidate.Source);
            const checkpoint = await store.GetCheckpointAsync(this.Bindings.Task(context).TenantId, source.RunId, cancellationToken);
            const approved = NativeTaskRuntimeStateAccessor.Create(checkpoint?.StateData ?? null, this.Bindings.RuntimeStateSerializer).GetPlanConfirmation();
            if (approved?.Status !== NativePlanConfirmationStatus.Approved || approved.CardMessageId !== current.CardMessageId || approved.Revision !== current.Revision
                || approved.DesignRevisionId !== current.DesignRevisionId || !nativePlanRefEquals(approved.RootPlanRef, reference))
                continue;
            if (!await this.Bindings.RetryIdentity.MatchesAsync(contexts, this.Bindings.ContextRegistry(context), source, this.Bindings.Task(context).RunAsUserId, this.Bindings.RunContext(context), cancellationToken))
                return null;
            const plan = await store.GetPlanAsync(this.Bindings.Task(context).TenantId, source.PlanId, cancellationToken);
            if (plan === null || plan.ChatId !== chatId)
                return null;
            const shared = NativeSharedResourceData.Parse(plan.SharedResourceData, this.Bindings.SharedJson);
            try {
                if (n(shared.Resources).length > 0) {
                    const scope = getRequiredApplicationScope(this.Bindings.RunContext(context));
                    if (any(shared.Resources, resource => !nativeApplicationScopeEquals(n(resource).Scope, scope)))
                        return null;
                }
            }
            catch (error) {
                if (error instanceof NativeApplicationScopeValidationError || this.Bindings.Primitives.ExceptionIs(error, 'AIBuilderValidationException'))
                    return null;
                throw error;
            }
            if (!this.Bindings.Primitives.PlanConfirmationEquals(await this.CurrentPlan(store, this.Bindings.Task(context).TenantId, chatId, cancellationToken), current)
                || (await this.CurrentRoot(store, this.Bindings.Task(context).TenantId, chatId, cancellationToken))?.RunId !== this.Bindings.Task(context).RunId)
                return null;
            await this.Bindings.SharedResources(context).RegisterAsync(shared.Resources, cancellationToken);
            const restored = { ...current, ExecutionStatus: NativePlanExecutionStatus.Running };
            await this.Bindings.AgentContext(context).SetPlanAsync(restoredPlan, null, cancellationToken);
            await this.SaveCurrentPlan(store, this.Bindings.Task(context).TenantId, chatId, restored, cancellationToken);
            this.Bindings.RuntimeState(context).SetPlanConfirmation(restored);
            return restored;
        }
        return null;
    }
    Terminal(status) {
        return status === NativeTaskStatus.Completed || status === NativeTaskStatus.Failed || status === NativeTaskStatus.Cancelled;
    }
    /** Original interface defaults are invoked only after the call's actual arguments have been evaluated. */
    CurrentRoot(store, tenantId, chatId, cancellationToken) {
        const read = store.GetCurrentChatRootAsync;
        if (read === undefined)
            throw new NativeChildRuntimeError('NotSupportedException', 'The execution store must implement Chat root Slot lookup before user Chat runs are enabled.');
        return read.call(store, tenantId, chatId, cancellationToken);
    }
    CurrentPlan(store, tenantId, chatId, cancellationToken) {
        const read = store.GetCurrentChatPlanAsync;
        return read === undefined ? Promise.resolve(null) : read.call(store, tenantId, chatId, cancellationToken);
    }
    SaveCurrentPlan(store, tenantId, chatId, plan, cancellationToken) {
        const save = store.SaveCurrentChatPlanAsync;
        if (save === undefined)
            throw new NativeChildRuntimeError('NotSupportedException', 'The execution store must implement Chat-scoped Plan persistence before user-confirmed planning is enabled.');
        return save.call(store, tenantId, chatId, plan, cancellationToken);
    }
}
