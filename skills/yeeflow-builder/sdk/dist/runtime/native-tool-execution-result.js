// Source Tools/Infrastructure/ToolExecutionResult.cs and DesignerClientTools.DesignerClientToolInvocation.
import { NativeToolExecutionStatus, NativeToolChildAgentWait, NativeToolExecutionErrorValue, NativeToolRecoveryWait, NativeToolChildAgentWaitItem } from '../contracts/native-tool-execution-result.js';
import { NativeChildAgentSequence } from '../contracts/native-child-agent.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { serializeNativeJson, nativeAIJsonStorageOptions } from '../core/index.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeChildArgument, nativeChildConfigurationError } from './native-child-errors.js';
import { designerReceiptHash } from './native-task-runtime-state.js';
const storagePolicy = nativeAIJsonStorageOptions;
/** Only the original null-coalescing new {} branch uses this fixed, complete empty object model. */
const emptyContinuationType = { kind: 'object', name: 'System.Object', members: [] };
function serializeStorage(value, host) {
    if (value === undefined)
        throw new TypeError('An actual CLR continuation value cannot be undefined.');
    if (value === null)
        return new NativeJsonElement(serializeNativeJson(null, { kind: 'json-element', nullable: true }, storagePolicy), { maxDepth: 224 });
    const serializer = host ?? nativeChildConfigurationError('The original AIJsonSerializer Storage-options CLR continuation serializer is required for this runtime type.');
    return serializer.SerializeStorageToElement(value);
}
export class NativeDesignerClientToolInvocation {
    ToolName;
    Arguments;
    ContinuationState;
    InternalCallKey;
    RequiredFollowupCalls;
    constructor(ToolName, Arguments, ContinuationState = null, InternalCallKey = null, RequiredFollowupCalls = 0) {
        this.ToolName = ToolName;
        this.Arguments = Arguments;
        this.ContinuationState = ContinuationState;
        this.InternalCallKey = InternalCallKey;
        this.RequiredFollowupCalls = RequiredFollowupCalls;
    }
    ResolveCallId(outerCallId) {
        if (this.ContinuationState === null)
            return outerCallId;
        // Original anonymous envelope members, under default JsonSerializer options before canonical hashing.
        const type = { kind: 'object', name: 'System.Object', members: [
                { name: 'key', type: { kind: 'string', nullable: true } }, { name: 'ToolName', type: { kind: 'string' } },
                { name: 'Arguments', type: { kind: 'json-element' } }, { name: 'state', type: { kind: 'json-element', nullable: true } },
            ] };
        const identity = { key: this.InternalCallKey, ToolName: this.ToolName, Arguments: this.Arguments, state: this.ContinuationState };
        const element = new NativeJsonElement(serializeNativeJson(identity, type, 'default'));
        return (outerCallId ?? '') + ':designer:' + designerReceiptHash(element);
    }
}
export class NativeToolExecutionResult {
    Content;
    StructData;
    Status;
    Confirmation;
    Error;
    CompletesAgent;
    Summary;
    constructor(Content, StructData = null, Status = NativeToolExecutionStatus.Completed, Confirmation = null, Error = null, CompletesAgent = false, Summary = null) {
        this.Content = Content;
        this.StructData = StructData;
        this.Status = Status;
        this.Confirmation = Confirmation;
        this.Error = Error;
        this.CompletesAgent = CompletesAgent;
        this.Summary = Summary;
    }
    static WaitForDesignerClient(toolName, args, continuationState, internalCallKey = null, requiredFollowupCalls = 0, host) {
        // Clone runs before continuation serialization. Two arguments select the original no-continuation overload.
        const argumentsClone = args.clone();
        const invocation = arguments.length === 2 ? new NativeDesignerClientToolInvocation(toolName, argumentsClone) : new NativeDesignerClientToolInvocation(toolName, argumentsClone, serializeStorage(continuationState, host), internalCallKey, requiredFollowupCalls);
        return new NativeToolExecutionResult(null, invocation, NativeToolExecutionStatus.AwaitingExternalJob);
    }
    static Ok(content = null, structData = null) { return new NativeToolExecutionResult(content, structData); }
    static WaitForUserInput(request) { return new NativeToolExecutionResult(null, request, NativeToolExecutionStatus.AwaitingUserInput); }
    static WaitForRecovery(continuationState, host) {
        const wait = new NativeToolRecoveryWait(serializeStorage(continuationState, host));
        return new NativeToolExecutionResult(null, wait, NativeToolExecutionStatus.AwaitingRecovery);
    }
    static CompleteAgent(summary, content = null, structData = null) {
        nativeChildRequired(summary, 'summary');
        return new NativeToolExecutionResult(content, structData, NativeToolExecutionStatus.Completed, null, null, true, summary);
    }
    static Reject(code, message, details = null) {
        nativeChildRequired(code, 'code');
        nativeChildRequired(message, 'message');
        const error = new NativeToolExecutionErrorValue(code, message, details);
        return new NativeToolExecutionResult({ success: false, error }, null, NativeToolExecutionStatus.Rejected, null, error);
    }
    static FailAgent(code, message, details = null) {
        nativeChildRequired(code, 'code');
        nativeChildRequired(message, 'message');
        const error = new NativeToolExecutionErrorValue(code, message, details);
        return new NativeToolExecutionResult({ outcome: 'error', summary: message, data: error }, null, NativeToolExecutionStatus.Failed, null, error, false, message);
    }
    /** Explicit code-side selection of the original IReadOnlyList<long> overload, including null's LINQ guard. */
    static WaitForChildRunIds(childRunIds, continuationState = null, host) {
        return NativeToolExecutionResult.WaitForChildAgents(NativeChildAgentSequence.fromRunIds(childRunIds), continuationState, host);
    }
    static WaitForChildAgents(sequence, continuationState = null, host) {
        nativeChildNotNull(sequence, 'sequence');
        nativeChildNotNull(sequence.Items, 'source');
        const items = [...sequence.Items];
        const runIds = items.map(item => {
            if (item == null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return item.RunId;
        });
        if (runIds.length === 0 || runIds.some(runId => runId <= 0n) || new Set(runIds).size !== runIds.length)
            nativeChildArgument('At least one unique positive child Run ID is required.', 'sequence');
        // Source completes every ResumeData Clone before it invokes continuation serialization.
        const waitItems = items.map(item => new NativeToolChildAgentWaitItem(item.RunId, item.ResumeData?.clone() ?? null, item.RetryIdentity));
        const continuation = continuationState === null ? new NativeJsonElement(serializeNativeJson({}, emptyContinuationType, storagePolicy), { maxDepth: 224 }) : serializeStorage(continuationState, host);
        return new NativeToolExecutionResult(null, new NativeToolChildAgentWait(waitItems, continuation), NativeToolExecutionStatus.AwaitingChildAgents);
    }
}
