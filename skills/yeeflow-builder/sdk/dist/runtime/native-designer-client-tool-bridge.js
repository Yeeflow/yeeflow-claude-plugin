import { NativeDesignerClientToolCall, NativeDesignerClientToolStatus, nativeDesignerClientToolBridgeMaxResultBytes } from '../contracts/native-designer-client-tools.js';
import { NativeTaskStatus, NativeSuspendReason } from '../contracts/native-task-models.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignerClientToolBridgeCore, NativeDesignerClientToolOptions, nativeDesignerJsonPayloadWireOptions, nativeListObject as n } from '../core/index.js';
import { NativeDesignerClientToolServices } from './native-designer-client-tool-services.js';
import { NativeTaskRuntimeStateAccessor, designerReceiptHash } from './native-task-runtime-state.js';
export const nativeDesignerClientActionJsonType = { kind: 'object', name: 'DesignerClientToolBridge.Action', members: [
        { name: 'type', type: { kind: 'string' } }, { name: 'cardId', type: { kind: 'string' } }, { name: 'toolName', type: { kind: 'string' } },
        { name: 'toolCallID', type: { kind: 'string' } }, { name: 'rootRunID', type: { kind: 'string' } }, { name: 'runID', type: { kind: 'string' } },
        { name: 'expiresAt', type: { kind: 'date-time-offset' } }, { name: 'arguments', type: { kind: 'json-element' } },
        { name: 'limits', type: { kind: 'object', name: 'DesignerClientToolBridge.Action.Limits', members: [{ name: 'maxResultBytes', type: { kind: 'int32' } }] } },
    ] };
function state(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
function nullableLongValue(value) { if (value === null)
    throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.'); return value; }
/** Entire original durable preparation/delivery control flow; no checkpoint, budget or dispatch decision is delegated. */
export class NativeDesignerClientToolBridge {
    Services;
    Executions;
    Ids;
    Core;
    Primitives;
    static MaxActionBytes = NativeDesignerClientToolBridgeCore.MaxActionBytes;
    static MaxResultBytes = nativeDesignerClientToolBridgeMaxResultBytes;
    static MaxCalls = NativeDesignerClientToolBridgeCore.MaxCalls;
    constructor(Services, Executions, Ids, Core, Primitives) {
        this.Services = Services;
        this.Executions = Executions;
        this.Ids = Ids;
        this.Core = Core;
        this.Primitives = Primitives;
    }
    static Hash(value) { return designerReceiptHash(value); }
    static IsTerminal(status) { return NativeDesignerClientToolBridgeCore.IsTerminal(status); }
    CreateAction(call) {
        return { type: 'designer.tool', cardId: this.Primitives.FormatInt64Invariant(n(call).CardId), toolName: call.ToolName, toolCallID: call.ToolCallId,
            rootRunID: this.Primitives.FormatInt64Invariant(call.RootRunId), runID: this.Primitives.FormatInt64Invariant(call.RunId), expiresAt: call.ExpiresAt,
            arguments: call.Arguments, limits: { maxResultBytes: NativeDesignerClientToolOptions.GetResultLimit(call) } };
    }
    ValidateInvocation(invocation) { this.Core.ValidateInvocation(invocation); }
    async PrepareAsync(task, toolCallId, invocation, cancellationToken) {
        this.ValidateInvocation(invocation);
        n(n(this.Services).Options).Validate();
        if (n(task).ChatId === null || nullableLongValue(task.ChatId) <= 0n || toolCallId === null || isBuilderWhitespace(toolCallId))
            state('Designer tools require a Chat and a real tool call identity.');
        const plan = await n(this.Executions).GetPlanAsync(task.TenantId, task.PlanId, cancellationToken) ?? state('Designer execution plan was not found.');
        const root = await this.Executions.GetCurrentChatRootAsync(task.TenantId, nullableLongValue(task.ChatId), cancellationToken);
        if ((root?.RunId ?? null) !== plan.RootRunId || NativeDesignerClientToolBridgeCore.IsTerminal(n(root).Status))
            state('Designer execution is no longer current.');
        const existing = await n(this.Services.Store).ListByPlanAsync(task.TenantId, task.PlanId, cancellationToken);
        const previous = this.Primitives.Query.SingleOrDefault(existing, call => n(call).RunId === task.RunId && call.ToolCallId === toolCallId);
        if (previous !== null) {
            if (previous.ToolName !== invocation.ToolName || NativeDesignerClientToolBridge.Hash(previous.Arguments) !== NativeDesignerClientToolBridge.Hash(invocation.Arguments))
                throw new NativeChildRuntimeError('AIExecutionConflictException', 'The Designer tool call identity already has different arguments.', 'AI_EXECUTION_CONFLICT', null, true);
            return previous;
        }
        if ((((n(existing).length + 1) | 0) + invocation.RequiredFollowupCalls | 0) > NativeDesignerClientToolBridge.MaxCalls)
            throw new NativeChildRuntimeError('AIBuilderValidationException', 'LIMIT_EXCEEDED: Designer tool budget cannot cover this call and its required context refresh.', 'AI_INVALID_REQUEST');
        const now = this.Primitives.UtcNow;
        const prepared = new NativeDesignerClientToolCall({ TenantId: task.TenantId, PlanId: task.PlanId, ChatId: nullableLongValue(task.ChatId), RootRunId: plan.RootRunId,
            RunId: task.RunId, RootMessageId: task.RootMessageId, MessageId: task.RootMessageId, UserId: task.RunAsUserId, CardId: n(this.Ids).NextId(),
            ToolCallId: toolCallId, ToolName: invocation.ToolName, Arguments: invocation.Arguments.clone(), IsInternal: invocation.ContinuationState !== null,
            CreatedAt: now, ExpiresAt: this.Primitives.AddHours(now, 24), MaxResultBytes: Math.min(NativeDesignerClientToolBridge.MaxResultBytes, n(this.Services.Options).MaxResultBytes),
            EnvelopeAllowanceBytes: n(this.Services.Options).EnvelopeAllowanceBytes });
        if (BigInt(this.Primitives.GetSerializedUtf8ByteCount(this.CreateAction(prepared), nativeDesignerClientActionJsonType, nativeDesignerJsonPayloadWireOptions)) + BigInt(n(this.Services.Options).EnvelopeAllowanceBytes) > BigInt(n(this.Services.Options).MaxActionBytes))
            throw new NativeChildRuntimeError('AIBuilderValidationException', 'LIMIT_EXCEEDED: Designer action exceeds the complete-message limit.', 'AI_INVALID_REQUEST');
        return await n(this.Services.Store).CreateOrGetAsync(prepared, cancellationToken);
    }
    async DispatchAsync(call, cancellationToken) {
        const task = await n(this.Executions).GetTaskAsync(n(call).TenantId, call.RunId, cancellationToken);
        const root = await this.Executions.GetCurrentChatRootAsync(call.TenantId, call.ChatId, cancellationToken);
        const checkpoint = await this.Executions.GetCheckpointAsync(call.TenantId, call.RunId, cancellationToken);
        const current = await n(n(this.Services).Store).GetAsync(call.TenantId, call.CardId, cancellationToken);
        if ((current?.Status ?? null) !== NativeDesignerClientToolStatus.Pending || this.Primitives.DateTimeOffsetLessThanOrEqual(n(current).ExpiresAt, this.Primitives.UtcNow)
            || (root?.RunId ?? null) !== call.RootRunId || NativeDesignerClientToolBridgeCore.IsTerminal(n(root).Status)
            || (task?.Status ?? null) !== NativeTaskStatus.AwaitingQueue || n(task).SuspendReason !== NativeSuspendReason.ExternalJob
            || (checkpoint?.ExternalJobId ?? null) !== this.Primitives.FormatInt64Invariant(call.CardId)
            || n(checkpoint).PendingToolCall !== call.ToolCallId && NativeTaskRuntimeStateAccessor.Create(n(checkpoint).StateData, this.Primitives.RuntimeStateSerializer).GetPendingToolContinuation()?.ExternalToolCallId !== call.ToolCallId)
            return;
        await n(this.Services.Dispatcher).DispatchAsync(n(current), cancellationToken);
    }
}
