// Source: AIChildAgentSequenceDispatcher.CreateAsync, including side effects before a later child fails.
import { NativeChildAgentSequence, NativeChildAgentStartMode } from '../contracts/native-child-agent.js';
import { nativeTaskStep, NativeTaskStatus, NativeSuspendReason } from '../contracts/native-task-models.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeChildArgument, nativeChildConfigurationError } from './native-child-errors.js';
function checkedSequence(parent, index) {
    // checked(parent.Sequence + index + 1) checks each left-associated Int32 addition.
    const first = parent + index;
    if (!Number.isInteger(parent) || parent < -2147483648 || parent > 2147483647 || first < -2147483648 || first > 2147483647 || first + 1 > 2147483647)
        throw new NativeChildRuntimeError('OverflowException', 'Arithmetic operation resulted in an overflow.');
    return first + 1;
}
function initialDraft(context, mode, identity) {
    switch (mode) {
        case NativeChildAgentStartMode.ResumeFromDraft: return context.RuntimeState.TakeChildAgentRetryDraft(identity);
        case NativeChildAgentStartMode.ExecuteApprovedPlan: return null;
        default: throw new NativeChildRuntimeError('ArgumentOutOfRangeException', `Unknown child Agent start mode. (Parameter 'startMode')\nActual value was ${mode}.`, null, 'startMode');
    }
}
function serializeResume(context, value) {
    if (context.SerializeResumeDataToElement)
        return context.SerializeResumeDataToElement(value);
    return nativeChildConfigurationError('The original default CLR ResumeData serializer is required for this runtime type.');
}
export async function createNativeChildAgentSequence(context, requests, signal) {
    nativeChildNotNull(context, 'context');
    nativeChildNotNull(requests, 'requests');
    if (requests.length === 0)
        nativeChildArgument('At least one child Agent request is required.', 'requests');
    const items = [];
    let previousRunId = null;
    for (let index = 0; index < requests.length; index++) {
        const request = requests[index];
        if (request == null)
            nativeChildArgument(`Child Agent request at index '${index}' is null.`, 'requests');
        nativeChildRequired(request.AgentType, 'AgentType');
        const agentType = trimBuilderWhitespace(request.AgentType);
        nativeChildRequired(request.UserMessage, 'UserMessage');
        const taskInput = trimBuilderWhitespace(request.UserMessage);
        const childDefinition = context.AgentRegistry.GetRequired(agentType);
        const title = request.DisplayTitle === null || isBuilderWhitespace(request.DisplayTitle) ? childDefinition.Name : trimBuilderWhitespace(request.DisplayTitle);
        const operationKey = request.OperationKey === null ? null : trimBuilderWhitespace(request.OperationKey);
        const retryIdentity = { ParentAgentType: context.AgentDefinition.AgentType, ChildAgentType: agentType, Title: operationKey ?? title, TargetObjectKey: operationKey ?? (request.TargetObjectKey === null ? null : trimBuilderWhitespace(request.TargetObjectKey)) };
        // Null-coalescing is lazy: explicit initial skips draft consumption and even unknown StartMode validation.
        const initialDefinition = request.InitialDefinition ?? initialDraft(context, request.StartMode, retryIdentity);
        const childRunId = request.ReservedRunId ?? context.IdGenerator.NextId();
        if (childRunId <= 0n)
            nativeChildArgument('Child run identity must be positive.');
        const childTask = nativeTaskStep({ TenantId: context.Task.TenantId, PlanId: context.Task.PlanId, ChatId: context.Task.ChatId, RootMessageId: context.Task.RootMessageId, RunId: childRunId, ParentRunId: context.Task.RunId, AgentType: agentType, Title: title, TaskInput: taskInput,
            Status: previousRunId === null ? NativeTaskStatus.Pending : NativeTaskStatus.AwaitingDependency, SuspendReason: previousRunId === null ? NativeSuspendReason.None : NativeSuspendReason.DependencyRequired, RunAsUserId: context.Task.RunAsUserId, Sequence: checkedSequence(context.Task.Sequence, index) });
        const childContext = context.ContextRegistry.CreateChild(childTask, context.AgentContext.Current, null, null, request.TargetObjectKey, request.AdditionalContextFrames, initialDefinition);
        if (request.Resources !== null) {
            const prepare = context.PrepareChildResourceSnapshotAsync ?? nativeChildConfigurationError('Child resource bindings require snapshot preparation.');
            await prepare(childTask, { ...childDefinition, Resources: request.Resources }, signal);
        }
        await context.Scheduler.CreateChildTaskAsync(childTask, context.AgentContext.Current, previousRunId === null ? [] : [previousRunId], context.Task.RunId, childContext.RequirementsObject, childContext, signal);
        context.RuntimeState.TrackChildRuns([childRunId]);
        items.push({ RunId: childRunId, ResumeData: request.ResumeData === null ? null : serializeResume(context, request.ResumeData), RetryIdentity: retryIdentity });
        previousRunId = childRunId;
    }
    return new NativeChildAgentSequence(items);
}
