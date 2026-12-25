import "./main-part20-native-workflow-context.js";
import { nativePlanRefJsonType, ordinalIgnoreCaseKey, NativeJsonElement, deserializeNativeJson, serializeNativeJson } from "./main-part0.js";
import { nativeChildConfigurationError } from "./main-part17-native-child-errors.js";


// dist/runtime/native-task-runtime-codec.js
var string = { kind: "string" };
var integer = { kind: "int32" };
var long = { kind: "int64" };
var boolean = { kind: "boolean" };
var element = { kind: "json-element" };
var nullable = function(type3) {
  return { ...type3, nullable: true };
};
var array2 = function(type3) {
  return { kind: "array", element: type3 };
};
var dictionary = function(value) {
  return { kind: "dictionary", value, comparer: "ordinal" };
};
var member = function(name, type3, defaultValue2, extra = {}) {
  return { name, type: type3, ...defaultValue2 === void 0 ? {} : { defaultValue: defaultValue2 }, ...extra };
};
var dto = function(name, members, constructorParameters = false) {
  return { kind: "object", name, members, ...constructorParameters ? { constructorParameters: true } : {} };
};
var enumeration = function(name, values) {
  return { kind: "clr-enum", name: "Akmii.AIBuilder.Engine." + (name === "PermissionApplyStatus" ? "HostServices." : "Execution.State.") + name, enumName: name, underlying: "int32", flags: false, fields: values.map(function(name2, index) {
    return { name: name2, value: BigInt(index) };
  }), converter: { allowStrings: true, allowNumbers: false, namingPolicy: "camel-case" } };
};
var retry = dto("AIChildAgentRetryIdentity", [member("ParentAgentType", string), member("ChildAgentType", string), member("Title", string), member("TargetObjectKey", nullable(string))], true);
var child2 = dto("AIToolChildAgentContinuationItem", [member("RunId", long), member("ResumeData", nullable(element)), member("RetryIdentity", nullable(retry))], true);
var continuation = dto("AIToolContinuationState", [member("CallId", string, void 0, { required: true }), member("ToolName", string, void 0, { required: true }), member("ChildRunIds", array2(long), []), member("ChildAgents", array2(child2), []), member("State", element), member("ExternalToolCallId", nullable(string)), member("ExternalResult", nullable(element)), member("RecoveryState", nullable(string))]);
var todoItem = dto("AITodoItem", [member("Key", string, void 0, { required: true }), member("Title", string, void 0, { required: true }), member("Description", nullable(string)), member("Status", enumeration("AITodoStatus", ["Pending", "InProgress", "Completed", "Cancelled"]), 0n), member("ResolutionReason", nullable(string)), member("ChildRunId", nullable(long)), member("ExpectedArtifactType", nullable(string)), member("TargetKey", nullable(string)), member("CreatedRevision", long), member("UpdatedRevision", long)]);
var todo = dto("AITodoState", [member("Revision", long), member("Items", array2(todoItem), [])]);
var question = dto("AIAgentQuestionReference", [member("QuestionId", string), member("OwnerRootRunId", long), member("SourceRunId", long), member("MessageId", long), member("SourceCheckpointSequence", long)], true);
var answer = dto("AIAgentAnswerReceipt", [member("Question", question), member("MessageId", long), member("Input", string), member("UserId", long)], true);
var handoff = dto("AIPlannerInputHandoff", [member("SourceRunId", long), member("Question", element), member("AnswerId", nullable(string)), member("Answer", nullable(string)), member("Reference", nullable(question)), member("AnswerMessageId", nullable(long)), member("AnswerUserId", nullable(long)), member("SavedConnectionId", nullable(long))], true);
var plan = dto("AIPlanConfirmationState", [member("DesignRevisionId", nullable(string)), member("DesignTreeHash", nullable(string)), member("RootPlanRef", nullable(nativePlanRefJsonType)), member("CardMessageId", long, void 0, { required: true }), member("Title", string, void 0, { required: true }), member("Markdown", string, void 0, { required: true }), member("Language", string, "en"), member("PlanHash", string, void 0, { required: true }), member("Revision", integer, void 0, { required: true }), member("Status", enumeration("AIPlanConfirmationStatus", ["AwaitingConfirmation", "Approved", "Superseded", "Cancelled"]), 0n), member("ExecutionStatus", enumeration("AIPlanExecutionStatus", ["NotStarted", "Running", "Completed", "Failed", "Cancelled"]), 0n)]);
var decision = dto("AIUserInputDecision", [member("Id", string, void 0, { required: true }), member("Question", string, void 0, { required: true }), member("Options", array2(string), []), member("AllowSkip", boolean)]);
var configuration = dto("ConnectionConfiguration", [member("Type", nullable(integer), void 0, { jsonName: "Type" }), member("Name", nullable(string), void 0, { jsonName: "Name" }), member("Description", nullable(string), void 0, { jsonName: "Description" }), member("Config", nullable(element), void 0, { jsonName: "Config" }), member("ReplaceCredentials", boolean, void 0, { jsonName: "ReplaceCredentials", ignore: "default" }), member("CredentialQuestions", nullable(dictionary(nullable(string))), void 0, { jsonName: "CredentialQuestions", ignore: "null" })]);
var direct = dto("DirectConnectionRequest", [member("Configuration", configuration), member("TargetId", nullable(long)), member("BaselineHash", nullable(string))], true);
var operation = dto("AIConnectionCredentialOperation", [member("PlanRef", nullable(nativePlanRefJsonType)), member("ExpiresAt", { kind: "date-time-offset" }), member("Paths", dictionary(string)), member("Direct", nullable(direct))], true);
var credential = dto("AIConnectionCredentialForm", [member("Name", string, void 0, { jsonName: "name" }), member("AuthType", string, void 0, { jsonName: "authType" }), member("Endpoint", nullable(string), void 0, { jsonName: "endpoint" }), member("Fields", dictionary(string), void 0, { jsonName: "fields" }), member("Operation", nullable(operation), void 0, { constructorParameter: false, ignore: "null" })], true);
var input = dto("AIUserInputRequest", [member("Reason", string, void 0, { required: true }), member("Decisions", array2(decision), void 0, { required: true }), member("CredentialForm", nullable(credential), void 0, { jsonName: "credentialForm", ignore: "null" })]);
var error = dto("ToolExecutionError", [member("Code", string, void 0, { jsonName: "code" }), member("Message", string, void 0, { jsonName: "message" }), member("Details", nullable(element), void 0, { jsonName: "details" })], true);
var completion = dto("AIToolAgentCompletion", [member("Content", element), member("Summary", nullable(string)), member("Error", nullable(error), void 0, { ignore: "null" })], true);
var nativeTaskRuntimeStateType = dto("AITaskRuntimeState", [
  member("SchemaVersion", integer, 1),
  member("Todo", todo, { Revision: 0n, Items: [] }),
  member("ChildTodoBindings", array2(dto("AIChildTodoBinding", [member("RunId", long), member("TodoKey", nullable(string))], true)), []),
  member("PendingToolContinuation", nullable(continuation)),
  member("DesignerReceiptHashes", dictionary(string), /* @__PURE__ */ new Map()),
  member("ToolOwnedChildRunIds", array2(long), []),
  member("UserInputRequest", nullable(input)),
  member("PlannerInputHandoff", nullable(handoff)),
  member("DeliveredPlannerAnswerId", nullable(string)),
  member("AgentAnswers", array2(answer), []),
  member("PlanConfirmation", nullable(plan)),
  member("ToolAgentCompletion", nullable(completion)),
  member("ConfirmedPermissionOutcomes", nullable(array2(dto("AIConfirmedPermissionOutcome", [member("PlanRef", nativePlanRefJsonType), member("Status", enumeration("PermissionApplyStatus", ["Applied", "Rejected", "Failed", "Unknown"]))], true))), void 0, { ignore: "null" }),
  member("ChildAgentRetryDrafts", array2(dto("AIChildAgentRetryDraft", [member("Identity", retry), member("Definition", element)], true)), [])
]);
var runtimePolicy = { propertyNamingPolicy: "camel-case", propertyNameCaseInsensitive: true, numberHandling: 1, defaultIgnoreCondition: "never", encoder: "storage", maxDepth: 224, unmappedMemberHandling: "skip" };
function needsOriginalConverter(value, type3) {
  if (value.valueKind === "Null")
    return false;
  if (type3.kind === "object" && type3.name === operation.name)
    return true;
  if (type3.kind === "array" && value.valueKind === "Array")
    return [...value.enumerateArray()].some(function(item) {
      return needsOriginalConverter(item, type3.element);
    });
  if (type3.kind === "object" && value.valueKind === "Object") {
    for (const property of value.enumerateObject()) {
      const selected2 = type3.members.find(function(m) {
        return ordinalIgnoreCaseKey(m.jsonName ?? m.name) === ordinalIgnoreCaseKey(property.name);
      });
      if (selected2 && needsOriginalConverter(property.value, selected2.type))
        return true;
    }
  }
  return false;
}
function deserializeNativeTaskRuntimeState(text6, host) {
  const raw2 = new NativeJsonElement(text6, { maxDepth: 224 });
  if (needsOriginalConverter(raw2, nativeTaskRuntimeStateType))
    return (host ?? nativeChildConfigurationError("The original DateTimeOffset runtime-state serializer is required for this value.")).deserialize(text6);
  return deserializeNativeJson(text6, nativeTaskRuntimeStateType, runtimePolicy);
}
function serializeNativeTaskRuntimeState(state2, host) {
  if (state2.UserInputRequest?.CredentialForm?.Operation != null || state2.ToolAgentCompletion?.Error?.Details != null && !(state2.ToolAgentCompletion.Error.Details instanceof NativeJsonElement))
    return (host ?? nativeChildConfigurationError("The original DateTimeOffset/object runtime-state serializer is required for this value.")).serialize(state2);
  return serializeNativeJson(state2, nativeTaskRuntimeStateType, runtimePolicy);
}
export { deserializeNativeTaskRuntimeState, serializeNativeTaskRuntimeState };
