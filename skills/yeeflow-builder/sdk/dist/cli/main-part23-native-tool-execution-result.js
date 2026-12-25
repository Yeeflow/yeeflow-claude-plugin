import "./main-part22-native-task-runtime-state.js";
import { nativeAIJsonStorageOptions, NativeJsonElement, serializeNativeJson, NativeToolExecutionStatus, NativeToolRecoveryWait, NativeToolExecutionErrorValue, NativeChildAgentSequence, NativeChildRuntimeError, NativeToolChildAgentWaitItem, NativeToolChildAgentWait } from "./main-part0.js";
import { nativeChildConfigurationError, nativeChildRequired, nativeChildNotNull, nativeChildArgument } from "./main-part17-native-child-errors.js";
import { designerReceiptHash } from "./main-part22-native-task-runtime-state.js";


// dist/runtime/native-tool-execution-result.js
var storagePolicy = nativeAIJsonStorageOptions;
var emptyContinuationType = { kind: "object", name: "System.Object", members: [] };
function serializeStorage(value, host) {
  if (value === void 0)
    throw new TypeError("An actual CLR continuation value cannot be undefined.");
  if (value === null)
    return new NativeJsonElement(serializeNativeJson(null, { kind: "json-element", nullable: true }, storagePolicy), { maxDepth: 224 });
  const serializer = host ?? nativeChildConfigurationError("The original AIJsonSerializer Storage-options CLR continuation serializer is required for this runtime type.");
  return serializer.SerializeStorageToElement(value);
}
var NativeDesignerClientToolInvocation = class {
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
    const type3 = { kind: "object", name: "System.Object", members: [
      { name: "key", type: { kind: "string", nullable: true } },
      { name: "ToolName", type: { kind: "string" } },
      { name: "Arguments", type: { kind: "json-element" } },
      { name: "state", type: { kind: "json-element", nullable: true } }
    ] };
    const identity2 = { key: this.InternalCallKey, ToolName: this.ToolName, Arguments: this.Arguments, state: this.ContinuationState };
    const element6 = new NativeJsonElement(serializeNativeJson(identity2, type3, "default"));
    return (outerCallId ?? "") + ":designer:" + designerReceiptHash(element6);
  }
};
var NativeToolExecutionResult = class _NativeToolExecutionResult {
  Content;
  StructData;
  Status;
  Confirmation;
  Error;
  CompletesAgent;
  Summary;
  constructor(Content, StructData = null, Status = NativeToolExecutionStatus.Completed, Confirmation = null, Error2 = null, CompletesAgent = false, Summary = null) {
    this.Content = Content;
    this.StructData = StructData;
    this.Status = Status;
    this.Confirmation = Confirmation;
    this.Error = Error2;
    this.CompletesAgent = CompletesAgent;
    this.Summary = Summary;
  }
  static WaitForDesignerClient(toolName, args, continuationState, internalCallKey = null, requiredFollowupCalls = 0, host) {
    const argumentsClone = args.clone();
    const invocation = arguments.length === 2 ? new NativeDesignerClientToolInvocation(toolName, argumentsClone) : new NativeDesignerClientToolInvocation(toolName, argumentsClone, serializeStorage(continuationState, host), internalCallKey, requiredFollowupCalls);
    return new _NativeToolExecutionResult(null, invocation, NativeToolExecutionStatus.AwaitingExternalJob);
  }
  static Ok(content = null, structData = null) {
    return new _NativeToolExecutionResult(content, structData);
  }
  static WaitForUserInput(request) {
    return new _NativeToolExecutionResult(null, request, NativeToolExecutionStatus.AwaitingUserInput);
  }
  static WaitForRecovery(continuationState, host) {
    const wait2 = new NativeToolRecoveryWait(serializeStorage(continuationState, host));
    return new _NativeToolExecutionResult(null, wait2, NativeToolExecutionStatus.AwaitingRecovery);
  }
  static CompleteAgent(summary2, content = null, structData = null) {
    nativeChildRequired(summary2, "summary");
    return new _NativeToolExecutionResult(content, structData, NativeToolExecutionStatus.Completed, null, null, true, summary2);
  }
  static Reject(code, message, details = null) {
    nativeChildRequired(code, "code");
    nativeChildRequired(message, "message");
    const error2 = new NativeToolExecutionErrorValue(code, message, details);
    return new _NativeToolExecutionResult({ success: false, error: error2 }, null, NativeToolExecutionStatus.Rejected, null, error2);
  }
  static FailAgent(code, message, details = null) {
    nativeChildRequired(code, "code");
    nativeChildRequired(message, "message");
    const error2 = new NativeToolExecutionErrorValue(code, message, details);
    return new _NativeToolExecutionResult({ outcome: "error", summary: message, data: error2 }, null, NativeToolExecutionStatus.Failed, null, error2, false, message);
  }
  /** Explicit code-side selection of the original IReadOnlyList<long> overload, including null's LINQ guard. */
  static WaitForChildRunIds(childRunIds, continuationState = null, host) {
    return _NativeToolExecutionResult.WaitForChildAgents(NativeChildAgentSequence.fromRunIds(childRunIds), continuationState, host);
  }
  static WaitForChildAgents(sequence, continuationState = null, host) {
    nativeChildNotNull(sequence, "sequence");
    nativeChildNotNull(sequence.Items, "source");
    const items2 = [...sequence.Items];
    const runIds = items2.map(function(item) {
      if (item == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item.RunId;
    });
    if (runIds.length === 0 || runIds.some(function(runId2) {
      return runId2 <= 0n;
    }) || new Set(runIds).size !== runIds.length)
      nativeChildArgument("At least one unique positive child Run ID is required.", "sequence");
    const waitItems = items2.map(function(item) {
      return new NativeToolChildAgentWaitItem(item.RunId, item.ResumeData?.clone() ?? null, item.RetryIdentity);
    });
    const continuation2 = continuationState === null ? new NativeJsonElement(serializeNativeJson({}, emptyContinuationType, storagePolicy), { maxDepth: 224 }) : serializeStorage(continuationState, host);
    return new _NativeToolExecutionResult(null, new NativeToolChildAgentWait(waitItems, continuation2), NativeToolExecutionStatus.AwaitingChildAgents);
  }
};
export { NativeToolExecutionResult, NativeDesignerClientToolInvocation };
