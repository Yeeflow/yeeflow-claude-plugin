import "./main-part21-native-task-runtime-codec.js";
import { isBuilderWhitespace, NativeTodoStatus, NativeChildRuntimeError, trimBuilderWhitespace, serializeNativeJsonString, nativeTaskRuntimeState, NativeJsonElement, NativePlanConfirmationStatus, nativePlanRefEquals } from "./main-part0.js";
import { nativeChildValidationError, nativeExecutionStateError, nativeChildNotNull, nativeChildRequired, nativeChildConfigurationError } from "./main-part17-native-child-errors.js";
import { deserializeNativeTaskRuntimeState, serializeNativeTaskRuntimeState } from "./main-part21-native-task-runtime-codec.js";


// dist/runtime/native-task-runtime-state.js
import { createHash as createHash8 } from "node:crypto";
var blank = function(value) {
  return value == null || isBuilderWhitespace(value);
};
var unresolved = function(status) {
  return status === NativeTodoStatus.Pending || status === NativeTodoStatus.InProgress;
};
var sameIdentity = function(a, b) {
  return a.ParentAgentType === b.ParentAgentType && a.ChildAgentType === b.ChildAgentType && a.Title === b.Title && a.TargetObjectKey === b.TargetObjectKey;
};
function nextRevision(revision2) {
  if (revision2 === 9223372036854775807n)
    throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
  return revision2 + 1n;
}
var mutation = function(affectedKeys, todo2) {
  return { Success: true, Revision: todo2.Revision, AffectedKeys: [...affectedKeys], RemainingCount: todo2.Items.filter(function(i) {
    return unresolved(i.Status);
  }).length };
};
var todoStatusText = function(status) {
  return ["Pending", "InProgress", "Completed", "Cancelled"][Number(status)] ?? String(status);
};
var confirmationStatusText = function(status) {
  return ["AwaitingConfirmation", "Approved", "Superseded", "Cancelled"][Number(status)] ?? String(status);
};
var sameQuestion = function(a, b) {
  return a === b || a !== null && b !== null && a.QuestionId === b.QuestionId && a.OwnerRootRunId === b.OwnerRootRunId && a.SourceRunId === b.SourceRunId && a.MessageId === b.MessageId && a.SourceCheckpointSequence === b.SourceCheckpointSequence;
};
function requiredText(value, name, max) {
  if (blank(value))
    nativeChildValidationError("".concat(name, " is required."));
  const normalized = trimBuilderWhitespace(value);
  if (normalized.length > max)
    nativeChildValidationError("".concat(name, " cannot exceed ").concat(max, " characters."));
  return normalized;
}
function optionalText(value, name, max) {
  if (value === null)
    return null;
  const normalized = trimBuilderWhitespace(value);
  if (!normalized.length)
    return null;
  if (normalized.length > max)
    nativeChildValidationError("".concat(name, " cannot exceed ").concat(max, " characters."));
  return normalized;
}
function normalizeTodoId(value) {
  if (blank(value))
    nativeChildValidationError("Todo key is required.");
  const normalized = trimBuilderWhitespace(value);
  if (!/^[a-z][a-z0-9_-]{0,63}$/.test(normalized))
    nativeChildValidationError("Todo key '".concat(normalized, "' must match ^[a-z][a-z0-9_-]{0,63}$."));
  return normalized;
}
function uniqueKeys(values) {
  const seen = /* @__PURE__ */ new Set();
  for (const value of values) {
    const normalized = normalizeTodoId(value);
    if (seen.has(normalized))
      nativeChildValidationError("Todo key '".concat(normalized, "' appears more than once in the same operation."));
    seen.add(normalized);
  }
}
function validQuestion(reference2) {
  return reference2 !== null && !blank(reference2.QuestionId) && reference2.QuestionId.length <= 128 && reference2.OwnerRootRunId > 0n && reference2.SourceRunId > 0n && reference2.MessageId > 0n && reference2.SourceCheckpointSequence > 0n;
}
function validateNativeChildRetryDraft(draft) {
  if (draft == null || draft.Identity == null || blank(draft.Identity.ParentAgentType) || blank(draft.Identity.ChildAgentType) || blank(draft.Identity.Title) || ["Undefined", "Null"].includes(draft.Definition.valueKind))
    nativeExecutionStateError("The task runtime state contains an invalid child Agent retry draft.");
}
function validatePlan(confirmation) {
  if (confirmation.CardMessageId <= 0n)
    nativeExecutionStateError("The plan Card Message ID must be positive.");
  if (confirmation.Revision <= 0)
    nativeExecutionStateError("The plan revision must be positive.");
  if (blank(confirmation.Title) || blank(confirmation.Markdown))
    nativeExecutionStateError("The persisted plan confirmation is incomplete.");
}
function validateNativeToolContinuation(continuation2) {
  if (blank(continuation2.CallId) || continuation2.CallId !== trimBuilderWhitespace(continuation2.CallId))
    nativeExecutionStateError("The pending Tool continuation contains an invalid call ID.");
  if (blank(continuation2.ToolName) || continuation2.ToolName !== trimBuilderWhitespace(continuation2.ToolName))
    nativeExecutionStateError("The pending Tool continuation contains an invalid Tool name.");
  const ids = continuation2.ChildRunIds;
  if (ids == null || ids.length === 0 && blank(continuation2.ExternalToolCallId) && continuation2.RecoveryState === null || ids.some(function(id2) {
    return id2 <= 0n;
  }) || new Set(ids).size !== ids.length)
    nativeExecutionStateError("The pending Tool continuation contains invalid child Run IDs.");
  const children = continuation2.ChildAgents;
  if (children == null || children.length > 0 && (children.length !== ids.length || children.some(function(item, index) {
    return item.RunId !== ids[index];
  })) || children.some(function(item) {
    return item.ResumeData?.valueKind === "Undefined";
  }))
    nativeExecutionStateError("The pending Tool continuation contains invalid child Agent resume data.");
  if (continuation2.ExternalToolCallId !== null && (blank(continuation2.ExternalToolCallId) || continuation2.ExternalToolCallId !== trimBuilderWhitespace(continuation2.ExternalToolCallId) || ids.length > 0) || continuation2.ExternalResult !== null && (continuation2.ExternalToolCallId === null || continuation2.ExternalResult.valueKind === "Undefined"))
    nativeExecutionStateError("The pending Tool continuation contains invalid external receipt data.");
  if (continuation2.RecoveryState !== null && (!["blocked", "requested"].includes(continuation2.RecoveryState) || continuation2.ExternalToolCallId !== null || ids.length > 0))
    nativeExecutionStateError("The pending Tool continuation contains invalid recovery data.");
  if (children.some(function(item) {
    return item.RetryIdentity !== null && (blank(item.RetryIdentity.ParentAgentType) || blank(item.RetryIdentity.ChildAgentType) || blank(item.RetryIdentity.Title));
  }))
    nativeExecutionStateError("The pending Tool continuation contains an invalid child Agent retry identity.");
  if (continuation2.State.valueKind === "Undefined")
    nativeExecutionStateError("The pending Tool continuation contains undefined state.");
}
function designerReceiptHash(value) {
  const encode = function(value2, depth) {
    if (value2.valueKind === "Object" || value2.valueKind === "Array") {
      if (depth >= 1e3)
        throw new NativeChildRuntimeError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of 1000. Cannot write the next JSON object or array."));
      if (value2.valueKind === "Array")
        return "[" + [...value2.enumerateArray()].map(function(item) {
          return encode(item, depth + 1);
        }).join(",") + "]";
      return "{" + [...value2.enumerateObject()].sort(function(a, b) {
        return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
      }).map(function(property) {
        return serializeNativeJsonString(property.name, "basic-latin") + ":" + encode(property.value, depth + 1);
      }).join(",") + "}";
    }
    return value2.write("basic-latin", { maxDepth: 1e3, initialDepth: depth });
  };
  return createHash8("sha256").update(encode(value, 0)).digest("hex").toUpperCase();
}
function validateFieldKinds(form, decisions) {
  const invalid2 = function() {
    return nativeChildValidationError("The connection credential fields do not match the question.");
  };
  if (blank(form.Name) || blank(form.AuthType) || form.Fields.size !== decisions.length)
    invalid2();
  const ids = /* @__PURE__ */ new Set();
  for (const { Id, Options } of decisions) {
    if (ids.has(Id) || Options.length !== 0)
      invalid2();
    ids.add(Id);
    const kind = form.Fields.get(Id);
    if (kind !== "text" && kind !== "password")
      invalid2();
  }
}
function validateInput(input2) {
  requiredText(input2.Reason, "Reason", 2e3);
  if (input2.Decisions == null || input2.Decisions.length === 0)
    nativeChildValidationError("At least one user decision is required.");
  for (const decision2 of input2.Decisions) {
    if (decision2 == null)
      nativeChildValidationError("A user decision cannot be null.");
    requiredText(decision2.Question, "Question", 2e3);
    for (const option of decision2.Options ?? [])
      requiredText(option, "Options", 2e3);
  }
  if (input2.CredentialForm === null)
    uniqueKeys(input2.Decisions.map(function(d) {
      return d.Id;
    }));
  else {
    const decisions = input2.Decisions.map(function(d) {
      return { Id: requiredText(d.Id, "Id", 64), Question: requiredText(d.Question, "Question", 2e3), Options: (d.Options ?? []).map(function(o) {
        return requiredText(o, "Options", 2e3);
      }) };
    });
    validateFieldKinds(input2.CredentialForm, decisions);
  }
}
function validateNativeTaskRuntimeState(state2) {
  if (state2.SchemaVersion !== 1)
    nativeExecutionStateError("Unsupported task runtime state schema version '".concat(state2.SchemaVersion, "'."));
  if (state2.AgentAnswers == null || new Set(state2.AgentAnswers.map(function(a) {
    return a?.MessageId;
  })).size !== state2.AgentAnswers.length)
    nativeExecutionStateError("The persisted Agent answers contain null or duplicate message identities.");
  for (const answer2 of state2.AgentAnswers)
    if (answer2 == null || answer2.MessageId <= 0n || answer2.UserId <= 0n || blank(answer2.Input) || !validQuestion(answer2.Question) || answer2.MessageId === answer2.Question.MessageId)
      nativeExecutionStateError("The persisted Agent answer binding is invalid.");
  if (state2.PlannerInputHandoff?.Reference != null && (!validQuestion(state2.PlannerInputHandoff.Reference) || state2.PlannerInputHandoff.Reference.SourceRunId !== state2.PlannerInputHandoff.SourceRunId))
    nativeExecutionStateError("The persisted Agent question binding is invalid.");
  if (state2.Todo == null || state2.Todo.Items == null || state2.Todo.Revision < 0n)
    nativeExecutionStateError("The task todo state is invalid.");
  if (state2.Todo.Items.length > 50)
    nativeExecutionStateError("The task todo state exceeds the 50-item limit.");
  if (state2.ChildTodoBindings == null || state2.ChildTodoBindings.some(function(binding) {
    return binding == null || binding.RunId <= 0n || binding.TodoKey !== null && !state2.Todo.Items.some(function(item) {
      return item?.Key === binding.TodoKey;
    });
  }) || new Set(state2.ChildTodoBindings.map(function(b) {
    return b.RunId;
  })).size !== state2.ChildTodoBindings.length)
    nativeExecutionStateError("The persisted child Todo bindings are invalid.");
  const seen = /* @__PURE__ */ new Set();
  for (const item of state2.Todo.Items) {
    if (item == null)
      nativeExecutionStateError("The persisted task todo state contains a null item.");
    let normalized, artifact, target2;
    try {
      normalized = normalizeTodoId(item.Key);
      requiredText(item.Title, "Title", 200);
      optionalText(item.Description, "Description", 2e3);
      optionalText(item.ResolutionReason, "ResolutionReason", 1e3);
      artifact = optionalText(item.ExpectedArtifactType, "ExpectedArtifactType", 200);
      target2 = optionalText(item.TargetKey, "TargetKey", 200);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError && error2.exceptionType === "AIBuilderValidationException")
        nativeExecutionStateError("The persisted task todo state is invalid: ".concat(error2.message));
      throw error2;
    }
    if (seen.has(normalized))
      nativeExecutionStateError("The persisted task todo state contains duplicate key '".concat(normalized, "'."));
    seen.add(normalized);
    if (item.Key !== normalized || item.ExpectedArtifactType !== artifact || item.TargetKey !== target2)
      nativeExecutionStateError("Todo '".concat(normalized, "' contains non-canonical persisted values."));
    if (item.CreatedRevision < 1n || item.UpdatedRevision < item.CreatedRevision || item.UpdatedRevision > state2.Todo.Revision)
      nativeExecutionStateError("Todo '".concat(normalized, "' contains invalid revision metadata."));
    const resolved = item.Status === NativeTodoStatus.Completed || item.Status === NativeTodoStatus.Cancelled;
    if (resolved !== !blank(item.ResolutionReason))
      nativeExecutionStateError("Todo '".concat(normalized, "' contains inconsistent resolution data."));
    if (item.ChildRunId !== null && (item.ChildRunId <= 0n || blank(item.ExpectedArtifactType)))
      nativeExecutionStateError("Todo '".concat(normalized, "' contains invalid child Agent assignment data."));
    if (item.ChildRunId === null && item.ExpectedArtifactType !== null)
      nativeExecutionStateError("Todo '".concat(normalized, "' contains an Artifact type without a child Run ID."));
    if (item.ChildRunId === null && item.TargetKey !== null)
      nativeExecutionStateError("Todo '".concat(normalized, "' contains a target key without a child Run ID."));
  }
  if (state2.PendingToolContinuation !== null)
    validateNativeToolContinuation(state2.PendingToolContinuation);
  if (state2.UserInputRequest !== null) {
    try {
      validateInput(state2.UserInputRequest);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError && error2.exceptionType === "AIBuilderValidationException")
        nativeExecutionStateError("The persisted user input request is invalid: ".concat(error2.message));
      throw error2;
    }
  }
  if (state2.ToolOwnedChildRunIds == null || state2.ToolOwnedChildRunIds.some(function(id2) {
    return id2 <= 0n;
  }) || new Set(state2.ToolOwnedChildRunIds).size !== state2.ToolOwnedChildRunIds.length)
    nativeExecutionStateError("The task runtime state contains invalid Tool-owned child Run IDs.");
  if (state2.ChildAgentRetryDrafts == null)
    nativeExecutionStateError("The task runtime state contains invalid child Agent retry drafts.");
  for (const draft of state2.ChildAgentRetryDrafts)
    validateNativeChildRetryDraft(draft);
  for (let index = 0; index < state2.ChildAgentRetryDrafts.length; index++)
    if (state2.ChildAgentRetryDrafts.slice(0, index).some(function(d) {
      return sameIdentity(d.Identity, state2.ChildAgentRetryDrafts[index].Identity);
    }))
      nativeExecutionStateError("The task runtime state contains duplicate child Agent retry drafts.");
  if (state2.PlanConfirmation !== null)
    validatePlan(state2.PlanConfirmation);
  return state2;
}
var NativeTaskRuntimeStateAccessor = class _NativeTaskRuntimeStateAccessor {
  serializerHost;
  #state;
  constructor(state2, serializerHost) {
    this.serializerHost = serializerHost;
    this.#state = validateNativeTaskRuntimeState(state2);
  }
  static fromState(state2, serializerHost) {
    return new _NativeTaskRuntimeStateAccessor(state2, serializerHost);
  }
  static Create(stateData = null, serializerHost) {
    if (blank(stateData))
      return new _NativeTaskRuntimeStateAccessor(nativeTaskRuntimeState(), serializerHost);
    try {
      const state2 = deserializeNativeTaskRuntimeState(stateData, serializerHost) ?? nativeExecutionStateError("The task runtime state payload is empty.");
      return new _NativeTaskRuntimeStateAccessor(state2, serializerHost);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError)
        throw error2;
      if (error2 instanceof Error && "exceptionType" in error2 && ["JsonException", "JsonReaderException"].includes(String(error2.exceptionType)))
        nativeExecutionStateError("The task runtime state payload is invalid: ".concat(error2.message));
      throw error2;
    }
  }
  Serialize() {
    return serializeNativeTaskRuntimeState(this.#state, this.serializerHost);
  }
  GetPendingToolContinuation() {
    return this.#state.PendingToolContinuation;
  }
  GetToolOwnedChildRunIds() {
    return new Set(this.#state.ToolOwnedChildRunIds);
  }
  GetChildTodoBindings() {
    return [...this.#state.ChildTodoBindings];
  }
  /** Original CLR RunId overload: Select is evaluated before the child-item overload validates text. */
  SetPendingToolContinuationFromRunIds(callId, toolName, childRunIds, state2) {
    nativeChildNotNull(childRunIds, "source");
    const items2 = childRunIds.map(function(RunId) {
      return { RunId, ResumeData: null, RetryIdentity: null };
    });
    this.SetPendingToolContinuation(callId, toolName, items2, state2);
  }
  SetPendingToolContinuation(callId, toolName, children, state2) {
    if (children !== null && children !== void 0 && children.length > 0 && typeof children[0] === "bigint") {
      this.SetPendingToolContinuationFromRunIds(callId, toolName, children, state2);
      return;
    }
    nativeChildRequired(callId, "callId");
    nativeChildRequired(toolName, "toolName");
    nativeChildNotNull(children, "childAgents");
    const items2 = children.map(function(child3) {
      return typeof child3 === "bigint" ? { RunId: child3, ResumeData: null, RetryIdentity: null } : { ...child3, ResumeData: child3.ResumeData?.clone() ?? null };
    });
    const continuation2 = { CallId: trimBuilderWhitespace(callId), ToolName: trimBuilderWhitespace(toolName), ChildRunIds: items2.map(function(i) {
      return i.RunId;
    }), ChildAgents: items2, State: state2.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: null };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null)
      nativeExecutionStateError("A Tool continuation is already pending.");
    this.#state = { ...this.#state, PendingToolContinuation: continuation2 };
  }
  ClearPendingToolContinuation(callId) {
    nativeChildRequired(callId, "callId");
    const continuation2 = this.#state.PendingToolContinuation ?? nativeExecutionStateError("No Tool continuation is pending.");
    if (continuation2.CallId !== trimBuilderWhitespace(callId))
      nativeExecutionStateError("Pending Tool continuation '".concat(continuation2.CallId, "' does not match call '").concat(trimBuilderWhitespace(callId), "'."));
    this.#state = { ...this.#state, PendingToolContinuation: null, ToolOwnedChildRunIds: [.../* @__PURE__ */ new Set([...this.#state.ToolOwnedChildRunIds, ...continuation2.ChildRunIds])] };
  }
  SetPendingDesignerContinuation(callId, toolName, state2, externalToolCallId, result = null) {
    const continuation2 = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state2.clone(), ExternalToolCallId: externalToolCallId, ExternalResult: result?.clone() ?? null, RecoveryState: null };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
      nativeExecutionStateError("A different Tool continuation is already pending.");
    nativeChildNotNull(this.#state.DesignerReceiptHashes, "dictionary");
    const receipts = new Map(this.#state.DesignerReceiptHashes);
    if (result !== null)
      receipts.set(externalToolCallId, designerReceiptHash(result));
    this.#state = { ...this.#state, PendingToolContinuation: continuation2, DesignerReceiptHashes: receipts };
  }
  HasDesignerReceipt(toolCallId, resultHash) {
    if (resultHash === null)
      return false;
    if (this.#state.DesignerReceiptHashes === null)
      throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
    nativeChildNotNull(toolCallId, "key");
    return this.#state.DesignerReceiptHashes.has(toolCallId) && this.#state.DesignerReceiptHashes.get(toolCallId) === resultHash;
  }
  SetPendingRecoveryContinuation(callId, toolName, state2, requested = false) {
    const continuation2 = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state2.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: requested ? "requested" : "blocked" };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
      nativeExecutionStateError("A different Tool continuation is already pending.");
    this.#state = { ...this.#state, PendingToolContinuation: continuation2 };
  }
  SaveChildAgentRetryDraft(draft) {
    nativeChildNotNull(draft, "draft");
    validateNativeChildRetryDraft(draft);
    const normalized = { ...draft, Definition: draft.Definition.clone() };
    this.#state = { ...this.#state, ChildAgentRetryDrafts: [...this.#state.ChildAgentRetryDrafts.filter(function(d) {
      return !sameIdentity(d.Identity, normalized.Identity);
    }), normalized] };
  }
  TakeChildAgentRetryDraft(identity2) {
    nativeChildNotNull(identity2, "identity");
    const index = this.#state.ChildAgentRetryDrafts.findIndex(function(d) {
      return sameIdentity(d.Identity, identity2);
    });
    if (index < 0)
      return null;
    const draft = this.#state.ChildAgentRetryDrafts[index];
    this.#state = { ...this.#state, ChildAgentRetryDrafts: this.#state.ChildAgentRetryDrafts.filter(function(_, i) {
      return i !== index;
    }) };
    return draft.Definition.clone();
  }
  TrackChildRuns(runIds) {
    nativeChildNotNull(runIds, "runIds");
    const todoKey = this.#state.Todo.Items.find(function(item) {
      return unresolved(item.Status);
    })?.Key ?? null, bindings = [...this.#state.ChildTodoBindings];
    for (const runId2 of new Set(runIds)) {
      if (runId2 <= 0n)
        nativeChildValidationError("Child Run ID must be positive.");
      if (!bindings.some(function(b) {
        return b.RunId === runId2;
      }))
        bindings.push({ RunId: runId2, TodoKey: todoKey });
    }
    this.#state = { ...this.#state, ChildTodoBindings: bindings };
  }
  GetAgentAnswer(messageId) {
    return this.#state.AgentAnswers.find(function(a) {
      return a.MessageId === messageId;
    }) ?? null;
  }
  GetAgentAnswers() {
    return [...this.#state.AgentAnswers];
  }
  RecordAgentAnswer(answer2) {
    const existing = this.#state.AgentAnswers.find(function(a) {
      return a.MessageId === answer2.MessageId;
    });
    if (existing !== void 0 && !(existing.MessageId === answer2.MessageId && existing.UserId === answer2.UserId && existing.Input === answer2.Input && sameQuestion(existing.Question, answer2.Question)))
      throw new NativeChildRuntimeError("AIExecutionConflictException", "The Agent answer message is already bound to different content or another question.", "AI_EXECUTION_CONFLICT", null, true);
    if (existing === void 0)
      this.#state = { ...this.#state, AgentAnswers: [...this.#state.AgentAnswers, answer2] };
  }
  GetPlannerInputHandoff() {
    return this.#state.PlannerInputHandoff;
  }
  SetPlannerInputHandoff(handoff2) {
    this.#state = { ...this.#state, PlannerInputHandoff: handoff2 };
  }
  HasDeliveredPlannerAnswer(answerId) {
    return this.#state.DeliveredPlannerAnswerId === answerId;
  }
  RecordDeliveredPlannerAnswer(answerId) {
    nativeChildRequired(answerId, "answerId");
    this.#state = { ...this.#state, DeliveredPlannerAnswerId: answerId, UserInputRequest: null };
  }
  GetToolAgentCompletion() {
    return this.#state.ToolAgentCompletion;
  }
  SetToolAgentCompletion(content, summary2, error2 = null) {
    const previous = this.#state;
    let serialized;
    if (content === null)
      serialized = new NativeJsonElement("null");
    else {
      const host = this.serializerHost ?? nativeChildConfigurationError("The original runtime-state CLR Content serializer is required for this value.");
      const serialize = host.serializeToolContentToElement ?? nativeChildConfigurationError("The original runtime-state CLR Content serializer is required for this value.");
      serialized = serialize.call(host, content);
    }
    this.#state = { ...previous, ToolAgentCompletion: { Content: serialized, Summary: summary2, Error: error2 } };
  }
  GetTodoSnapshot(includeResolved = true) {
    return { ...this.#state.Todo, Items: this.#state.Todo.Items.filter(function(item) {
      return includeResolved || unresolved(item.Status);
    }).map(function(item) {
      return { ...item };
    }) };
  }
  get HasUnresolvedTodos() {
    return this.#state.Todo.Items.some(function(item) {
      return unresolved(item.Status);
    });
  }
  GetTodoByChildRunId(childRunId) {
    const item = this.#state.Todo.Items.find(function(item2) {
      return item2.ChildRunId === childRunId;
    });
    return item ? { ...item } : null;
  }
  Add(inputs2) {
    nativeChildNotNull(inputs2, "inputs");
    if (inputs2.length === 0)
      nativeChildValidationError("At least one todo item is required.");
    uniqueKeys(inputs2.map(function(i) {
      return i.Key;
    }));
    const current = new Map(this.#state.Todo.Items.map(function(i) {
      return [i.Key, i];
    })), additions = [];
    for (const input2 of inputs2) {
      const normalized = { Key: normalizeTodoId(input2.Key), Title: requiredText(input2.Title, "Title", 200), Description: optionalText(input2.Description, "Description", 2e3) }, existing = current.get(normalized.Key);
      if (existing) {
        if (existing.Title !== normalized.Title || existing.Description !== normalized.Description)
          nativeChildValidationError("Todo key '".concat(normalized.Key, "' already exists with different content."));
        continue;
      }
      additions.push(normalized);
    }
    if (current.size + additions.length > 50)
      nativeChildValidationError("A task may contain at most 50 todo items.");
    if (!additions.length)
      return mutation([], this.#state.Todo);
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: [...this.#state.Todo.Items, ...additions.map(function(input2) {
      return { ...input2, Status: NativeTodoStatus.Pending, ResolutionReason: null, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, CreatedRevision: revision2, UpdatedRevision: revision2 };
    })] };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation(additions.map(function(i) {
      return i.Key;
    }), todo2);
  }
  Complete(inputs2) {
    return this.#resolve(inputs2, NativeTodoStatus.Completed);
  }
  Cancel(inputs2) {
    return this.#resolve(inputs2, NativeTodoStatus.Cancelled);
  }
  #resolve(inputs2, targetStatus) {
    nativeChildNotNull(inputs2, "inputs");
    if (inputs2.length === 0)
      nativeChildValidationError("At least one todo item is required.");
    uniqueKeys(inputs2.map(function(i) {
      return i.Key;
    }));
    const resolutions = new Map(inputs2.map(function(input2) {
      return [normalizeTodoId(input2.Key), requiredText(input2.Reason, "Reason", 1e3)];
    }));
    for (const selected2 of resolutions.keys())
      if (!this.#state.Todo.Items.some(function(i) {
        return i.Key === selected2;
      }))
        nativeChildValidationError("Todo '".concat(selected2, "' was not found."));
    const revision2 = nextRevision(this.#state.Todo.Revision), affected = [], items2 = this.#state.Todo.Items.map(function(item) {
      const reason = resolutions.get(item.Key);
      if (reason === void 0 || item.Status === targetStatus)
        return item;
      if (!unresolved(item.Status))
        nativeChildValidationError("Todo '".concat(item.Key, "' is already resolved as '").concat(todoStatusText(item.Status), "'."));
      affected.push(item.Key);
      return { ...item, Status: targetStatus, ResolutionReason: reason, UpdatedRevision: revision2 };
    });
    if (!affected.length)
      return mutation([], this.#state.Todo);
    const todo2 = { Revision: revision2, Items: items2 };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation(affected, todo2);
  }
  StartCurrentTodo() {
    const first = this.#state.Todo.Items.find(function(i) {
      return unresolved(i.Status);
    });
    if (first?.Status !== NativeTodoStatus.Pending)
      return;
    const revision2 = nextRevision(this.#state.Todo.Revision);
    this.#state = { ...this.#state, Todo: { Revision: revision2, Items: this.#state.Todo.Items.map(function(item) {
      return item.Key === first.Key ? { ...item, Status: NativeTodoStatus.InProgress, UpdatedRevision: revision2 } : item;
    }) } };
  }
  AssignChild(keyValue, childRunId, expectedArtifactType, targetKey2 = null) {
    const selected2 = normalizeTodoId(keyValue);
    if (childRunId <= 0n)
      nativeChildValidationError("Child Run ID must be positive.");
    const artifact = requiredText(expectedArtifactType, "expectedArtifactType", 200), target2 = optionalText(targetKey2, "targetKey", 200), item = this.#state.Todo.Items.find(function(i) {
      return i.Key === selected2;
    }) ?? nativeChildValidationError("Todo '".concat(selected2, "' was not found."));
    if (!unresolved(item.Status))
      nativeChildValidationError("Resolved todo '".concat(selected2, "' cannot be assigned to a child Agent."));
    if (item.ChildRunId !== null) {
      if (item.ChildRunId === childRunId && item.ExpectedArtifactType === artifact && item.TargetKey === target2)
        return mutation([], this.#state.Todo);
      nativeChildValidationError("Todo '".concat(selected2, "' is already assigned to child run '").concat(item.ChildRunId, "'."));
    }
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: this.#state.Todo.Items.map(function(i) {
      return i.Key !== selected2 ? i : { ...i, Status: NativeTodoStatus.InProgress, ChildRunId: childRunId, ExpectedArtifactType: artifact, TargetKey: target2, UpdatedRevision: revision2 };
    }) };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation([selected2], todo2);
  }
  CompleteChild(childRunId, reason) {
    const selected2 = this.#state.Todo.Items.find(function(i) {
      return i.ChildRunId === childRunId;
    })?.Key;
    return selected2 === void 0 ? mutation([], this.GetTodoSnapshot()) : this.Complete([{ Key: selected2, Reason: reason }]);
  }
  ReleaseChildForClarification(childRunId) {
    if (childRunId <= 0n)
      nativeChildValidationError("Child Run ID must be positive.");
    const assigned = this.#state.Todo.Items.find(function(i) {
      return i.ChildRunId === childRunId;
    });
    if (!assigned)
      return mutation([], this.#state.Todo);
    if (!unresolved(assigned.Status))
      nativeChildValidationError("Resolved todo '".concat(assigned.Key, "' cannot release child Agent '").concat(childRunId, "'."));
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: this.#state.Todo.Items.map(function(i) {
      return i.ChildRunId !== childRunId ? i : { ...i, Status: NativeTodoStatus.Pending, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, UpdatedRevision: revision2 };
    }) };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation([assigned.Key], todo2);
  }
  get HasUserInputRequest() {
    return this.#state.UserInputRequest !== null;
  }
  GetUserInputRequest() {
    const input2 = this.#state.UserInputRequest;
    return input2 === null ? null : { ...input2, Decisions: input2.Decisions.map(function(d) {
      return { ...d, Options: [...d.Options] };
    }) };
  }
  ClearUserInputRequest() {
    this.#state = { ...this.#state, UserInputRequest: null };
  }
  RequestUserInput(reason, decisions) {
    return this.#requestUserInput(reason, decisions, null);
  }
  RequestConnectionCredentials(reason, decisions, form) {
    nativeChildNotNull(form, "form");
    return this.#requestUserInput(reason, decisions, form);
  }
  #requestUserInput(reason, decisions, form) {
    nativeChildNotNull(decisions, "decisions");
    const normalizedReason = requiredText(reason, "reason", 2e3);
    if (!decisions.length)
      nativeChildValidationError("At least one user decision is required.");
    const normalized = decisions.map(function(d) {
      if (d == null)
        nativeChildValidationError("A user decision cannot be null.");
      return { Id: form === null ? normalizeTodoId(d.Id) : requiredText(d.Id, "Id", 64), Question: requiredText(d.Question, "Question", 2e3), Options: (d.Options ?? []).map(function(o) {
        return requiredText(o, "Options", 2e3);
      }), AllowSkip: d.AllowSkip };
    });
    if (form === null)
      uniqueKeys(normalized.map(function(d) {
        return d.Id;
      }));
    else {
      validateFieldKinds(form, normalized);
      form = { ...form, Fields: new Map(form.Fields) };
    }
    const request = { Reason: normalizedReason, Decisions: normalized, CredentialForm: form };
    if (this.#state.UserInputRequest !== null)
      nativeChildValidationError("A user input request is already pending for this run.");
    this.#state = { ...this.#state, UserInputRequest: request };
    return request;
  }
  GetPlanConfirmation() {
    return this.#state.PlanConfirmation === null ? null : { ...this.#state.PlanConfirmation };
  }
  get HasApprovedPlan() {
    return this.#state.PlanConfirmation?.Status === NativePlanConfirmationStatus.Approved;
  }
  GetNextPlanRevision() {
    const revision2 = this.#state.PlanConfirmation?.Revision ?? 0;
    if (revision2 === 2147483647)
      throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
    return revision2 + 1;
  }
  SetPlanConfirmation(confirmation) {
    nativeChildNotNull(confirmation, "confirmation");
    validatePlan(confirmation);
    this.#state = { ...this.#state, PlanConfirmation: { ...confirmation } };
  }
  TransitionPlan(status, executionStatus) {
    const current = this.#state.PlanConfirmation ?? nativeChildValidationError("No plan is awaiting a decision.");
    if (current.Status !== NativePlanConfirmationStatus.AwaitingConfirmation)
      nativeChildValidationError("Plan revision '".concat(current.Revision, "' is already '").concat(confirmationStatusText(current.Status), "'."));
    const updated = { ...current, Status: status, ExecutionStatus: executionStatus };
    validatePlan(updated);
    this.#state = { ...this.#state, PlanConfirmation: updated };
    return { ...updated };
  }
  GetConfirmedPermissionStatus(reference2) {
    const matches = this.#state.ConfirmedPermissionOutcomes?.filter(function(result) {
      return nativePlanRefEquals(result.PlanRef, reference2);
    }) ?? [];
    if (matches.length > 1)
      throw new NativeChildRuntimeError("InvalidOperationException", "Sequence contains more than one matching element");
    return matches[0]?.Status ?? null;
  }
  RecordConfirmedPermissionStatus(reference2, status) {
    if (![0n, 1n, 2n].includes(status))
      throw new NativeChildRuntimeError("ArgumentException", "Only a confirmed permission outcome may be recorded.");
    const outcomes = this.#state.ConfirmedPermissionOutcomes ?? [];
    if (outcomes.some(function(result) {
      return nativePlanRefEquals(result.PlanRef, reference2) && result.Status === 0n;
    }))
      return;
    this.#state = { ...this.#state, ConfirmedPermissionOutcomes: [...outcomes.filter(function(result) {
      return !nativePlanRefEquals(result.PlanRef, reference2);
    }), { PlanRef: reference2, Status: status }] };
  }
  ResetConfirmedPermissionStatus(reference2) {
    this.#state = { ...this.#state, ConfirmedPermissionOutcomes: this.#state.ConfirmedPermissionOutcomes?.filter(function(result) {
      return !nativePlanRefEquals(result.PlanRef, reference2);
    }) ?? null };
  }
};
export { designerReceiptHash, NativeTaskRuntimeStateAccessor };
