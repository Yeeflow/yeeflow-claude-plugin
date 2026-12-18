// Source: Execution/AITaskModels.cs and AITaskStatus.cs. CLR long values never pass through Number.
import { NativeJsonDateTimeOffsetValue } from './native-json-date-time-offset-value.js';
export function nativeTaskInt64(value) {
    if (typeof value !== 'bigint' || value < -9223372036854775808n || value > 9223372036854775807n)
        throw new TypeError('An actual signed CLR Int64 value is required.');
    return value;
}
export var NativeExecutionKind;
(function (NativeExecutionKind) {
    NativeExecutionKind[NativeExecutionKind["UserRequest"] = 1] = "UserRequest";
    NativeExecutionKind[NativeExecutionKind["AgentTest"] = 2] = "AgentTest";
})(NativeExecutionKind || (NativeExecutionKind = {}));
export var NativeTaskStatus;
(function (NativeTaskStatus) {
    NativeTaskStatus[NativeTaskStatus["Pending"] = 1] = "Pending";
    NativeTaskStatus[NativeTaskStatus["Running"] = 2] = "Running";
    NativeTaskStatus[NativeTaskStatus["AwaitingInput"] = 3] = "AwaitingInput";
    NativeTaskStatus[NativeTaskStatus["AwaitingDependency"] = 4] = "AwaitingDependency";
    NativeTaskStatus[NativeTaskStatus["AwaitingQueue"] = 5] = "AwaitingQueue";
    NativeTaskStatus[NativeTaskStatus["Completed"] = 6] = "Completed";
    NativeTaskStatus[NativeTaskStatus["Failed"] = 7] = "Failed";
    NativeTaskStatus[NativeTaskStatus["Cancelled"] = 8] = "Cancelled";
})(NativeTaskStatus || (NativeTaskStatus = {}));
export var NativeSuspendReason;
(function (NativeSuspendReason) {
    NativeSuspendReason[NativeSuspendReason["None"] = 0] = "None";
    NativeSuspendReason[NativeSuspendReason["InputRequired"] = 1] = "InputRequired";
    NativeSuspendReason[NativeSuspendReason["DependencyRequired"] = 2] = "DependencyRequired";
    NativeSuspendReason[NativeSuspendReason["ToolApproval"] = 3] = "ToolApproval";
    NativeSuspendReason[NativeSuspendReason["TimeoutYield"] = 4] = "TimeoutYield";
    NativeSuspendReason[NativeSuspendReason["RateLimited"] = 5] = "RateLimited";
    NativeSuspendReason[NativeSuspendReason["ExternalJob"] = 6] = "ExternalJob";
    NativeSuspendReason[NativeSuspendReason["Queued"] = 7] = "Queued";
    NativeSuspendReason[NativeSuspendReason["QuotaRequired"] = 8] = "QuotaRequired";
})(NativeSuspendReason || (NativeSuspendReason = {}));
export var NativeAgentRunOutcome;
(function (NativeAgentRunOutcome) {
    NativeAgentRunOutcome[NativeAgentRunOutcome["Completed"] = 1] = "Completed";
    NativeAgentRunOutcome[NativeAgentRunOutcome["AwaitingInput"] = 2] = "AwaitingInput";
    NativeAgentRunOutcome[NativeAgentRunOutcome["AwaitingDependency"] = 3] = "AwaitingDependency";
    NativeAgentRunOutcome[NativeAgentRunOutcome["AwaitingQueue"] = 4] = "AwaitingQueue";
    NativeAgentRunOutcome[NativeAgentRunOutcome["Failed"] = 5] = "Failed";
    NativeAgentRunOutcome[NativeAgentRunOutcome["Cancelled"] = 6] = "Cancelled";
})(NativeAgentRunOutcome || (NativeAgentRunOutcome = {}));
export var NativeChatExecutionCreateOutcome;
(function (NativeChatExecutionCreateOutcome) {
    NativeChatExecutionCreateOutcome[NativeChatExecutionCreateOutcome["Created"] = 1] = "Created";
    NativeChatExecutionCreateOutcome[NativeChatExecutionCreateOutcome["ActiveRootExists"] = 2] = "ActiveRootExists";
})(NativeChatExecutionCreateOutcome || (NativeChatExecutionCreateOutcome = {}));
export var NativeChatExecutionCancellationOutcome;
(function (NativeChatExecutionCancellationOutcome) {
    NativeChatExecutionCancellationOutcome[NativeChatExecutionCancellationOutcome["Cancelled"] = 1] = "Cancelled";
    NativeChatExecutionCancellationOutcome[NativeChatExecutionCancellationOutcome["AlreadyTerminal"] = 2] = "AlreadyTerminal";
    NativeChatExecutionCancellationOutcome[NativeChatExecutionCancellationOutcome["RootChanged"] = 3] = "RootChanged";
})(NativeChatExecutionCancellationOutcome || (NativeChatExecutionCancellationOutcome = {}));
export const nativeTaskStep = (values) => {
    const task = {
        TenantId: 0n, PlanId: 0n, ChatId: null, RootMessageId: null, RunId: 0n, ParentRunId: null, Title: '', TaskInput: '', Status: NativeTaskStatus.Pending,
        SuspendReason: NativeSuspendReason.None, RunAsUserId: 0n, OutputDigest: null, OutputSchemaVersion: null, Sequence: 0, Version: 0n, LeaseOwner: null, LeaseExpiresAt: null, ...values,
    };
    for (const key of ['TenantId', 'PlanId', 'RunId', 'RunAsUserId', 'Version', 'ChatId', 'RootMessageId', 'ParentRunId'])
        if (task[key] !== null)
            nativeTaskInt64(task[key]);
    return task;
};
export const nativeExecutionPlan = (values = {}) => ({ TenantId: 0n, PlanId: 0n, ChatId: null, RequestedByUserId: 0n, RootRunId: 0n, Goal: '', Status: NativeTaskStatus.Pending, ExecutionKind: NativeExecutionKind.UserRequest, PlanVersion: 1, SharedResourceData: null, ...values });
export const nativeTaskCheckpoint = (values = {}) => ({ TenantId: 0n, PlanId: 0n, RunId: 0n, AttemptNo: 0, Sequence: 0n, Messages: [], PendingToolCall: null, ExternalJobId: null, StateData: null, Version: 0n, ...values });
export const nativeTaskAttempt = (values = {}) => ({ TenantId: 0n, PlanId: 0n, RunId: 0n, AttemptNo: 0, ExecutedByUserId: null, StartedAt: new NativeJsonDateTimeOffsetValue(0n), EndedAt: null, Outcome: null, ErrorCode: null, ErrorMessageSafe: null, InputTokens: 0n, OutputTokens: 0n, DurationMs: 0n, ...values });
export const nativeTaskDependency = (values) => ({ DependencyType: 1, Required: true, ...values });
export const nativeTaskEvent = (values) => ({ TenantId: 0n, PlanId: 0n, ChatId: null, RunId: 0n, Sequence: 0n, ActorUserId: null, Payload: '', CreatedAt: new NativeJsonDateTimeOffsetValue(0n), ...values });
