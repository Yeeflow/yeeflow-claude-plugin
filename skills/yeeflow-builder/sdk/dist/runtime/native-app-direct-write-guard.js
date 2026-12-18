import { NativePlanConfirmationStatus, NativePlanExecutionStatus } from '../contracts/native-task-runtime-state.js';
import { NativeAgentPlanningMode } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeListObject as n, nativeListEnumerable as sequence, anyNativeListSequence as any } from '../core/index.js';
function invalid(message) {
    throw new NativeChildRuntimeError('InvalidDataException', message);
}
/** Entire original AppDirectWriteGuard.ValidateAsync; every permission/unfinished-plan decision stays here. */
export class NativeAppDirectWriteGuard {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ValidateAsync(context, ct) {
        const b = this.Bindings;
        if (b.Task(context).AgentType !== 'AppChatAgent' || b.Task(context).ParentRunId !== null)
            invalid('Direct application writes belong to the root AppChat request.');
        if (n(n(b.AgentDefinition(context)).Planning).Mode !== NativeAgentPlanningMode.Optional)
            invalid('Direct configuration requires the optional planning policy.');
        const store = b.ExecutionStore(context) ?? invalid('The accepted request store is unavailable.');
        const chat = b.Task(context).ChatId;
        if (chat === null || chat <= 0n)
            invalid('The direct request has no Chat identity.');
        const checkpoint = await b.GetCheckpointAsync(store, b.Task(context).TenantId, b.Task(context).RunId, ct);
        const last = checkpoint === null ? null : b.LastOrDefault(checkpoint.Messages, message => b.RoleEqualsAssistant(message));
        // OfType guards its source when called, but enumerates the original SDK contents only in Any.
        const contents = last === null ? null : sequence(b.Contents(last));
        const calls = contents === null ? null : { *[Symbol.iterator]() {
                for (const content of contents) {
                    const call = b.AsFunctionCall(content);
                    if (call !== null)
                        yield call;
                }
            } };
        if (calls !== null && any(calls, call => {
            const name = b.CallName(call);
            return name === 'submit_plan' || name === 'delegate_to_app_agent';
        }))
            invalid('Do not mix direct settings saves with plan submission or application delegation in one model turn.');
        const plan = await b.GetCurrentChatPlanAsync(store, b.Task(context).TenantId, b.NullableInt64Value(b.Task(context).ChatId), ct);
        if (plan === null || plan.Status === NativePlanConfirmationStatus.Cancelled)
            return;
        const executionStatus = plan.ExecutionStatus;
        if (executionStatus === NativePlanExecutionStatus.Completed || executionStatus === NativePlanExecutionStatus.Cancelled)
            return;
        const plans = b.DesignPlans(context), revision = plans === null ? null : plan.DesignRevisionId;
        const tree = plans !== null && revision !== null ? await plans.GetAsync(b.Task(context).TenantId, revision, ct) : null;
        const rootRun = tree === null ? null : n(n(tree.Revision).Generation).RootRunId;
        const source = rootRun !== null && rootRun > 0n ? await b.GetTaskAsync(store, b.Task(context).TenantId, n(n(n(tree).Revision).Generation).RootRunId, ct) : null;
        const message = source?.RootMessageId ?? null;
        if (message === null || message <= 0n || n(source).RootMessageId === b.Task(context).RootMessageId)
            invalid('This accepted request already has an unfinished plan. Continue its approval/execution flow instead of bypassing it with a direct save.');
    }
}
