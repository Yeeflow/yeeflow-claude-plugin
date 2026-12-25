import "./chunk-O6GIJIIM-part27.js";
import { requireValue, ordinalIgnoreCaseKey, NativeJsonValueError, nativeJsonAssemblyExceptionSource, validateNativeJsonText, scanNativeJson, nativeJsonRethrowableExceptionSource, getNativeJsonString, normalizeNativeJsonString, serializeProviderJsonNode, assertJson, canonicalJson, object, exact, objectPlanId, sha256, deepFreeze, require_ajv, require__, require__2, require_dist, parseNativeJson, materializeProviderJson, ProtocolError } from "./chunk-O6GIJIIM-part27.js";
import { __toESM } from "./chunk-O6GIJIIM-part0.js";
import { require_fast_uri } from "./chunk-O6GIJIIM-part24-fast-uri-index.js";


// dist/contracts/resource-scope.js
function resourcePath(path) {
  requireValue(typeof path === "string" && path.length > 0 && !path.includes("\\") && !/[\x00-\x1f\x7f:%?#]/.test(path) && path.split("/").every(function(part2) {
    return part2 && part2 !== "." && part2 !== "..";
  }), "PathEscape", "resource");
  requireValue(!path.startsWith("resources/"), "ResourceRootPrefix", path);
  return path;
}
function normalizedScopes(scopes) {
  return scopes.map(function(scope) {
    return ordinalIgnoreCaseKey(resourcePath(scope.replace(/\\/g, "/").replace(/^\/+|\/+$/g, ""))).replace(/[A-Z]/g, function(character) {
      return character.toLowerCase();
    });
  });
}
function scopeAllows(path, scopes) {
  const parts2 = ordinalIgnoreCaseKey(path).split("/");
  const scope = parts2.length === 2 ? parts2[0] : parts2.slice(1).join("/");
  return scopes.some(function(value) {
    const allowed2 = ordinalIgnoreCaseKey(value);
    return scope === allowed2 || scope.startsWith(allowed2 + "/");
  });
}

// dist/contracts/native-json-element.js
var documentLifetimes = /* @__PURE__ */ new WeakMap();
function checkLifetime(state) {
  if (state.disposed)
    throw new NativeJsonValueError("ObjectDisposedException", "Cannot access a disposed object.\nObject name: 'JsonDocument'.", nativeJsonAssemblyExceptionSource);
}
function readDocument(text36, maxDepth) {
  if (maxDepth < 0)
    throw new NativeJsonValueError("ArgumentOutOfRangeException", "Max depth must be positive. (Parameter 'value')");
  validateNativeJsonText(text36);
  const frames = [];
  let root;
  const append2 = function(value) {
    const frame2 = frames.at(-1);
    if (!frame2)
      root = value;
    else if (frame2.kind === "Array")
      frame2.items.push(value);
    else {
      frame2.properties.push(Object.freeze({ ...frame2.key, value }));
      delete frame2.key;
    }
  };
  scanNativeJson(text36, function(token) {
    if (token.type === "PropertyName") {
      frames.at(-1).key = { start: token.start, end: token.stringEnd };
      return;
    }
    if (token.type === "StartObject" || token.type === "StartArray") {
      frames.push({ kind: token.type === "StartObject" ? "Object" : "Array", start: token.start, properties: [], items: [] });
      return;
    }
    if (token.type === "EndObject" || token.type === "EndArray") {
      const frame2 = frames.pop();
      append2(Object.freeze({ kind: frame2.kind, start: frame2.start, end: token.end, properties: Object.freeze(frame2.properties), items: Object.freeze(frame2.items) }));
      return;
    }
    append2(Object.freeze({ kind: token.type, start: token.start, end: token.end, properties: Object.freeze([]), items: Object.freeze([]) }));
  }, { maxDepth });
  return { text: text36, root, disposed: false };
}
var NativeJsonElement = class _NativeJsonElement {
  #state;
  #value;
  constructor(text36, options = {}) {
    if (text36 !== void 0) {
      const state = readDocument(text36, options.maxDepth ?? 64);
      this.#state = state;
      this.#value = state.root;
      documentLifetimes.set(this, function() {
        state.disposed = true;
      });
    }
  }
  static #bound(state, value) {
    const element14 = new _NativeJsonElement();
    element14.#state = state;
    element14.#value = value;
    return element14;
  }
  #check() {
    if (!this.#value)
      throw new NativeJsonValueError("InvalidOperationException", "Operation is not valid due to the current state of the object.", nativeJsonAssemblyExceptionSource);
    checkLifetime(this.#state);
    return this.#value;
  }
  #require(kind3) {
    const value = this.#check();
    if (value.kind !== kind3)
      throw new NativeJsonValueError("InvalidOperationException", "The requested operation requires an element of type '".concat(kind3, "', but the target element has type '").concat(value.kind, "'."), nativeJsonRethrowableExceptionSource);
    return value;
  }
  /** Equality with default(JsonElement) compares the struct state without accessing its document. */
  isDefaultValue() {
    return this.#value === void 0;
  }
  get valueKind() {
    return this.#value ? this.#check().kind : "Undefined";
  }
  getRawText() {
    const value = this.#check();
    return this.#state.text.slice(value.start, value.end);
  }
  getString() {
    if (this.#check().kind === "Null")
      return null;
    this.#require("String");
    return getNativeJsonString(this.getRawText());
  }
  tryGetProperty(name) {
    if (name == null)
      throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'propertyName')");
    const value = this.#require("Object"), text36 = this.#state.text;
    if (!value.properties.length)
      return void 0;
    const bytes = function(text37) {
      return new TextEncoder().encode(text37).length;
    };
    let at6 = value.properties.length - 1;
    if ((name.length + 1) * 3 >= 256) {
      while (at6 >= 0 && bytes(text36.slice(value.properties[at6].start + 1, value.properties[at6].end - 1)) < name.length)
        at6--;
      if (at6 < 0)
        return void 0;
    }
    if (normalizeNativeJsonString(name) !== name)
      throw new NativeJsonValueError("ArgumentException", "Cannot transcode invalid UTF-16 string to UTF-8 JSON text.");
    const nameBytes = bytes(name);
    for (; at6 >= 0; at6--) {
      const property2 = value.properties[at6];
      const raw3 = text36.slice(property2.start + 1, property2.end - 1), escape4 = raw3.indexOf("\\");
      if (escape4 < 0 ? raw3 === name : bytes(raw3) > nameBytes && nameBytes > bytes(raw3.slice(0, escape4)) && name.startsWith(raw3.slice(0, escape4)) && getNativeJsonString(text36.slice(property2.start, property2.end)) === name)
        return _NativeJsonElement.#bound(this.#state, property2.value);
    }
    return void 0;
  }
  getProperty(name) {
    const value = this.tryGetProperty(name);
    if (!value)
      throw new NativeJsonValueError("KeyNotFoundException", "The given key was not present in the dictionary.");
    return value;
  }
  *enumerateObject() {
    const value = this.#require("Object");
    for (const property2 of value.properties) {
      const state = this.#state;
      checkLifetime(state);
      const rawName2 = function() {
        checkLifetime(state);
        return state.text.slice(property2.start, property2.end);
      };
      const view3 = { get name() {
        return getNativeJsonString(rawName2());
      }, value: _NativeJsonElement.#bound(state, property2.value) };
      yield Object.defineProperties(view3, {
        getRawName: { value: rawName2, enumerable: false },
        nameIsEscaped: { get: function() {
          return rawName2().includes("\\");
        }, enumerable: false }
      });
    }
  }
  *enumerateArray() {
    for (const item3 of this.#require("Array").items) {
      checkLifetime(this.#state);
      yield _NativeJsonElement.#bound(this.#state, item3);
    }
  }
  /** JsonElement.GetBoolean reads kind directly; Undefined uses the same wrong-type boundary. */
  getBoolean() {
    const kind3 = this.valueKind;
    if (kind3 === "True")
      return true;
    if (kind3 === "False")
      return false;
    throw new NativeJsonValueError("InvalidOperationException", "The requested operation requires an element of type 'Boolean', but the target element has type '".concat(kind3, "'."), nativeJsonRethrowableExceptionSource);
  }
  getArrayLength() {
    return this.#require("Array").items.length;
  }
  write(encoder = "basic-latin", options = {}) {
    if ((options.maxDepth ?? 0) < 0)
      throw new NativeJsonValueError("ArgumentOutOfRangeException", "Max depth must be positive. (Parameter 'value')");
    const maxDepth = options.maxDepth || 1e3;
    function encode3(element14, depth) {
      const kind3 = element14.valueKind;
      if ((kind3 === "Object" || kind3 === "Array") && depth >= maxDepth)
        throw new NativeJsonValueError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of ").concat(maxDepth, ". Cannot write the next JSON object or array."), nativeJsonRethrowableExceptionSource);
      switch (kind3) {
        case "Object":
          return "{" + [...element14.enumerateObject()].map(function(property2) {
            return serializeProviderJsonNode(property2.name, encoder) + ":" + encode3(property2.value, depth + 1);
          }).join(",") + "}";
        case "Array":
          return "[" + [...element14.enumerateArray()].map(function(item3) {
            return encode3(item3, depth + 1);
          }).join(",") + "]";
        case "String":
          return serializeProviderJsonNode(element14.getString(), encoder);
        default:
          return element14.getRawText();
      }
    }
    return encode3(this, options.initialDepth ?? 0);
  }
  clone() {
    if (!this.#value)
      return new _NativeJsonElement();
    this.#check();
    return _NativeJsonElement.#bound({ text: this.#state.text, root: this.#value, disposed: false }, this.#value);
  }
};
var NativeJsonDocument = class {
  rootElement;
  constructor(text36, options = {}) {
    this.rootElement = new NativeJsonElement(text36, options);
  }
  dispose() {
    documentLifetimes.get(this.rootElement)();
  }
};

// dist/contracts/native-json-date-time-offset-value.js
var ticksPerMinute = 600000000n;
var maxTicks = 3155378975999999999n;
var maxOffset = 840n * ticksPerMinute;
var NativeJsonDateTimeOffsetValue = class {
  ticks;
  offsetTicks;
  utcTicks;
  constructor(ticks, offsetTicks = 0n) {
    if (typeof ticks !== "bigint" || typeof offsetTicks !== "bigint" || ticks < 0n || ticks > maxTicks || offsetTicks < -maxOffset || offsetTicks > maxOffset || offsetTicks % ticksPerMinute !== 0n || ticks - offsetTicks < 0n || ticks - offsetTicks > maxTicks)
      throw new TypeError("A valid actual CLR DateTimeOffset ticks and whole-minute offset are required.");
    this.ticks = ticks;
    this.offsetTicks = offsetTicks;
    this.utcTicks = ticks - offsetTicks;
    Object.freeze(this);
  }
  /** DateTimeOffset.Equals compares UTC ticks, including default-value ignore checks. */
  isDefaultValue() {
    return this.utcTicks === 0n;
  }
};

// dist/contracts/native-json-decimal-value.js
var NativeJsonDecimalValue = class _NativeJsonDecimalValue {
  coefficient;
  scale;
  negative;
  constructor(coefficient, scale = 0, negative = false) {
    if (typeof coefficient !== "bigint" || coefficient < 0n || coefficient >= 1n << 96n || !Number.isInteger(scale) || scale < 0 || scale > 28 || typeof negative !== "boolean")
      throw new TypeError("Actual CLR Decimal UInt96 coefficient, scale 0..28 and sign are required.");
    this.coefficient = coefficient;
    this.scale = scale;
    this.negative = negative;
    Object.freeze(this);
  }
  static fromBits(bits) {
    if (bits === null)
      throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'bits')", void 0, "bits");
    if (bits.some(function(bit) {
      return !Number.isInteger(bit) || bit < -2147483648 || bit > 2147483647;
    }))
      throw new TypeError("Actual CLR Decimal Int32 bits are required.");
    if (bits.length !== 4)
      throw new NativeJsonValueError("ArgumentException", "Decimal constructor requires an array or span of four valid decimal bytes.");
    const flags = bits[3] >>> 0;
    if ((flags & 2130771967) !== 0 || (flags >>> 16 & 255) > 28)
      throw new NativeJsonValueError("ArgumentException", "Decimal constructor requires an array or span of four valid decimal bytes.");
    return new _NativeJsonDecimalValue(BigInt(bits[0] >>> 0) | BigInt(bits[1] >>> 0) << 32n | BigInt(bits[2] >>> 0) << 64n, flags >>> 16 & 255, flags >>> 31 !== 0);
  }
  getBits() {
    return Object.freeze([Number(BigInt.asIntN(32, this.coefficient)), Number(BigInt.asIntN(32, this.coefficient >> 32n)), Number(BigInt.asIntN(32, this.coefficient >> 64n)), this.scale << 16 | (this.negative ? -2147483648 : 0)]);
  }
  /** Decimal.Equals treats all sign/scale representations of zero as the default value. */
  isDefaultValue() {
    return this.coefficient === 0n;
  }
};

// dist/contracts/native-task-models.js
function nativeTaskInt64(value) {
  if (typeof value !== "bigint" || value < -9223372036854775808n || value > 9223372036854775807n)
    throw new TypeError("An actual signed CLR Int64 value is required.");
  return value;
}
var NativeExecutionKind;
(function(NativeExecutionKind2) {
  NativeExecutionKind2[NativeExecutionKind2["UserRequest"] = 1] = "UserRequest";
  NativeExecutionKind2[NativeExecutionKind2["AgentTest"] = 2] = "AgentTest";
})(NativeExecutionKind || (NativeExecutionKind = {}));
var NativeTaskStatus;
(function(NativeTaskStatus2) {
  NativeTaskStatus2[NativeTaskStatus2["Pending"] = 1] = "Pending";
  NativeTaskStatus2[NativeTaskStatus2["Running"] = 2] = "Running";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingInput"] = 3] = "AwaitingInput";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingDependency"] = 4] = "AwaitingDependency";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingQueue"] = 5] = "AwaitingQueue";
  NativeTaskStatus2[NativeTaskStatus2["Completed"] = 6] = "Completed";
  NativeTaskStatus2[NativeTaskStatus2["Failed"] = 7] = "Failed";
  NativeTaskStatus2[NativeTaskStatus2["Cancelled"] = 8] = "Cancelled";
})(NativeTaskStatus || (NativeTaskStatus = {}));
var NativeSuspendReason;
(function(NativeSuspendReason2) {
  NativeSuspendReason2[NativeSuspendReason2["None"] = 0] = "None";
  NativeSuspendReason2[NativeSuspendReason2["InputRequired"] = 1] = "InputRequired";
  NativeSuspendReason2[NativeSuspendReason2["DependencyRequired"] = 2] = "DependencyRequired";
  NativeSuspendReason2[NativeSuspendReason2["ToolApproval"] = 3] = "ToolApproval";
  NativeSuspendReason2[NativeSuspendReason2["TimeoutYield"] = 4] = "TimeoutYield";
  NativeSuspendReason2[NativeSuspendReason2["RateLimited"] = 5] = "RateLimited";
  NativeSuspendReason2[NativeSuspendReason2["ExternalJob"] = 6] = "ExternalJob";
  NativeSuspendReason2[NativeSuspendReason2["Queued"] = 7] = "Queued";
  NativeSuspendReason2[NativeSuspendReason2["QuotaRequired"] = 8] = "QuotaRequired";
})(NativeSuspendReason || (NativeSuspendReason = {}));
var NativeAgentRunOutcome;
(function(NativeAgentRunOutcome2) {
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Completed"] = 1] = "Completed";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingInput"] = 2] = "AwaitingInput";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingDependency"] = 3] = "AwaitingDependency";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingQueue"] = 4] = "AwaitingQueue";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Failed"] = 5] = "Failed";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Cancelled"] = 6] = "Cancelled";
})(NativeAgentRunOutcome || (NativeAgentRunOutcome = {}));
var NativeChatExecutionCreateOutcome;
(function(NativeChatExecutionCreateOutcome2) {
  NativeChatExecutionCreateOutcome2[NativeChatExecutionCreateOutcome2["Created"] = 1] = "Created";
  NativeChatExecutionCreateOutcome2[NativeChatExecutionCreateOutcome2["ActiveRootExists"] = 2] = "ActiveRootExists";
})(NativeChatExecutionCreateOutcome || (NativeChatExecutionCreateOutcome = {}));
var NativeChatExecutionCancellationOutcome;
(function(NativeChatExecutionCancellationOutcome2) {
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["Cancelled"] = 1] = "Cancelled";
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["AlreadyTerminal"] = 2] = "AlreadyTerminal";
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["RootChanged"] = 3] = "RootChanged";
})(NativeChatExecutionCancellationOutcome || (NativeChatExecutionCancellationOutcome = {}));
var nativeTaskStep = function(values3) {
  const task2 = {
    TenantId: 0n,
    PlanId: 0n,
    ChatId: null,
    RootMessageId: null,
    RunId: 0n,
    ParentRunId: null,
    Title: "",
    TaskInput: "",
    Status: NativeTaskStatus.Pending,
    SuspendReason: NativeSuspendReason.None,
    RunAsUserId: 0n,
    OutputDigest: null,
    OutputSchemaVersion: null,
    Sequence: 0,
    Version: 0n,
    LeaseOwner: null,
    LeaseExpiresAt: null,
    ...values3
  };
  for (const key2 of ["TenantId", "PlanId", "RunId", "RunAsUserId", "Version", "ChatId", "RootMessageId", "ParentRunId"])
    if (task2[key2] !== null)
      nativeTaskInt64(task2[key2]);
  return task2;
};

// dist/contracts/native-context-scope.js
var emptyNativeContextScope = Object.freeze({ Frames: Object.freeze([]) });
var NativeAgentArtifactSource;
(function(NativeAgentArtifactSource2) {
  NativeAgentArtifactSource2[NativeAgentArtifactSource2["ModelResponse"] = 0] = "ModelResponse";
  NativeAgentArtifactSource2[NativeAgentArtifactSource2["ContextStateDefinition"] = 1] = "ContextStateDefinition";
})(NativeAgentArtifactSource || (NativeAgentArtifactSource = {}));

// dist/contracts/native-child-error.js
var NativeChildRuntimeError = class extends Error {
  exceptionType;
  code;
  parameterName;
  isTransient;
  nativeMessage;
  constructor(exceptionType, message, code = null, parameterName = null, isTransient = false) {
    super(message);
    this.exceptionType = exceptionType;
    this.code = code;
    this.parameterName = parameterName;
    this.isTransient = isTransient;
    this.nativeMessage = message;
  }
};

// dist/contracts/native-child-agent.js
var NativeChildAgentStartMode;
(function(NativeChildAgentStartMode2) {
  NativeChildAgentStartMode2[NativeChildAgentStartMode2["ResumeFromDraft"] = 0] = "ResumeFromDraft";
  NativeChildAgentStartMode2[NativeChildAgentStartMode2["ExecuteApprovedPlan"] = 1] = "ExecuteApprovedPlan";
})(NativeChildAgentStartMode || (NativeChildAgentStartMode = {}));
var NativeAgentExecutionMode;
(function(NativeAgentExecutionMode2) {
  NativeAgentExecutionMode2[NativeAgentExecutionMode2["Inline"] = 1] = "Inline";
  NativeAgentExecutionMode2[NativeAgentExecutionMode2["Durable"] = 2] = "Durable";
})(NativeAgentExecutionMode || (NativeAgentExecutionMode = {}));
var NativeAgentContinuationMode;
(function(NativeAgentContinuationMode2) {
  NativeAgentContinuationMode2[NativeAgentContinuationMode2["WaitForResult"] = 1] = "WaitForResult";
  NativeAgentContinuationMode2[NativeAgentContinuationMode2["ContinueImmediately"] = 2] = "ContinueImmediately";
})(NativeAgentContinuationMode || (NativeAgentContinuationMode = {}));
var NativeAgentChildResultMode;
(function(NativeAgentChildResultMode2) {
  NativeAgentChildResultMode2[NativeAgentChildResultMode2["ApplyToParent"] = 1] = "ApplyToParent";
  NativeAgentChildResultMode2[NativeAgentChildResultMode2["ReturnToParent"] = 2] = "ReturnToParent";
})(NativeAgentChildResultMode || (NativeAgentChildResultMode = {}));
var NativeAgentPlanningMode;
(function(NativeAgentPlanningMode2) {
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Disabled"] = 0] = "Disabled";
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Required"] = 1] = "Required";
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Optional"] = 2] = "Optional";
})(NativeAgentPlanningMode || (NativeAgentPlanningMode = {}));
var NativeAgentPlanFormat;
(function(NativeAgentPlanFormat2) {
  NativeAgentPlanFormat2[NativeAgentPlanFormat2["Markdown"] = 1] = "Markdown";
  NativeAgentPlanFormat2[NativeAgentPlanFormat2["Structured"] = 2] = "Structured";
})(NativeAgentPlanFormat || (NativeAgentPlanFormat = {}));
var NativeAgentPlanConfirmationMode;
(function(NativeAgentPlanConfirmationMode2) {
  NativeAgentPlanConfirmationMode2[NativeAgentPlanConfirmationMode2["None"] = 0] = "None";
  NativeAgentPlanConfirmationMode2[NativeAgentPlanConfirmationMode2["User"] = 1] = "User";
})(NativeAgentPlanConfirmationMode || (NativeAgentPlanConfirmationMode = {}));
var NativeAgentPlanExecutionMode;
(function(NativeAgentPlanExecutionMode2) {
  NativeAgentPlanExecutionMode2[NativeAgentPlanExecutionMode2["Sequential"] = 1] = "Sequential";
})(NativeAgentPlanExecutionMode || (NativeAgentPlanExecutionMode = {}));
var NativeAgentConversationMode;
(function(NativeAgentConversationMode2) {
  NativeAgentConversationMode2[NativeAgentConversationMode2["MainChat"] = 1] = "MainChat";
  NativeAgentConversationMode2[NativeAgentConversationMode2["TaskLocal"] = 2] = "TaskLocal";
})(NativeAgentConversationMode || (NativeAgentConversationMode = {}));
var NativeAgentOutputMode;
(function(NativeAgentOutputMode2) {
  NativeAgentOutputMode2[NativeAgentOutputMode2["User"] = 1] = "User";
  NativeAgentOutputMode2[NativeAgentOutputMode2["ParentAgent"] = 2] = "ParentAgent";
})(NativeAgentOutputMode || (NativeAgentOutputMode = {}));
var nativeChildAgentRequest = function(values3) {
  return { ReservedRunId: null, DisplayTitle: null, TargetObjectKey: null, InitialDefinition: null, Resources: null, StartMode: NativeChildAgentStartMode.ResumeFromDraft, OperationKey: null, AdditionalContextFrames: [], ResumeData: null, ...values3 };
};
var NativeChildAgentSequence = class _NativeChildAgentSequence {
  Items;
  constructor(Items) {
    this.Items = Items;
  }
  static fromRunIds(ids) {
    if (ids == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return new _NativeChildAgentSequence(ids.map(function(RunId) {
      return { RunId, ResumeData: null, RetryIdentity: null };
    }));
  }
  get ChildRunIds() {
    if (this.Items == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return this.Items.map(function(item3) {
      if (item3 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item3.RunId;
    });
  }
};

// dist/contracts/native-task-runtime-state.js
var NativeTodoStatus = { Pending: 0n, InProgress: 1n, Completed: 2n, Cancelled: 3n };
var NativePlanConfirmationStatus = { AwaitingConfirmation: 0n, Approved: 1n, Superseded: 2n, Cancelled: 3n };
var nativeTaskRuntimeState = function(values3 = {}) {
  return { SchemaVersion: 1, Todo: { Revision: 0n, Items: [] }, ChildTodoBindings: [], PendingToolContinuation: null, DesignerReceiptHashes: /* @__PURE__ */ new Map(), ToolOwnedChildRunIds: [], UserInputRequest: null, PlannerInputHandoff: null, DeliveredPlannerAnswerId: null, AgentAnswers: [], PlanConfirmation: null, ToolAgentCompletion: null, ConfirmedPermissionOutcomes: null, ChildAgentRetryDrafts: [], ...values3 };
};
var nativePlanRefEquals = function(left, right) {
  return left === right || left !== null && right !== null && left.RevisionId === right.RevisionId && left.NodeId === right.NodeId;
};
var nativePlanRefJsonType = {
  kind: "object",
  name: "PlanRef",
  constructorParameters: true,
  members: [
    { name: "RevisionId", type: { kind: "string" } },
    { name: "NodeId", type: { kind: "string" } },
    { name: "ContentHash", type: { kind: "string" }, defaultValue: "" }
  ]
};

// dist/contracts/native-agent-resources.js
var NativeBuilderResourceKind;
(function(NativeBuilderResourceKind2) {
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Prompt"] = 1] = "Prompt";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Schema"] = 2] = "Schema";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Sample"] = 3] = "Sample";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Skill"] = 4] = "Skill";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["BestPractice"] = 5] = "BestPractice";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Default"] = 6] = "Default";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Timezone"] = 7] = "Timezone";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Sdk"] = 8] = "Sdk";
})(NativeBuilderResourceKind || (NativeBuilderResourceKind = {}));

// dist/contracts/native-tool-execution-result.js
var NativeToolExecutionStatus;
(function(NativeToolExecutionStatus2) {
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Completed"] = 0] = "Completed";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Rejected"] = 1] = "Rejected";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["RequiresConfirmation"] = 2] = "RequiresConfirmation";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingExternalJob"] = 3] = "AwaitingExternalJob";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingSubAgent"] = 4] = "AwaitingSubAgent";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingChildAgents"] = 5] = "AwaitingChildAgents";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingTaskPlan"] = 6] = "AwaitingTaskPlan";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Failed"] = 7] = "Failed";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingRecovery"] = 8] = "AwaitingRecovery";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingUserInput"] = 9] = "AwaitingUserInput";
})(NativeToolExecutionStatus || (NativeToolExecutionStatus = {}));
var NativeToolExecutionErrorValue = class {
  Code;
  Message;
  Details;
  constructor(Code, Message, Details = null) {
    this.Code = Code;
    this.Message = Message;
    this.Details = Details;
  }
};
var NativeToolRecoveryWait = class {
  ContinuationState;
  constructor(ContinuationState) {
    this.ContinuationState = ContinuationState;
  }
};
var NativeToolChildAgentWaitItem = class {
  RunId;
  ResumeData;
  RetryIdentity;
  constructor(RunId, ResumeData = null, RetryIdentity = null) {
    this.RunId = RunId;
    this.ResumeData = ResumeData;
    this.RetryIdentity = RetryIdentity;
  }
};
var NativeToolChildAgentWait = class _NativeToolChildAgentWait {
  Items;
  ContinuationState;
  constructor(Items, ContinuationState) {
    this.Items = Items;
    this.ContinuationState = ContinuationState;
  }
  static fromRunIds(childRunIds, continuationState) {
    if (childRunIds == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return new _NativeToolChildAgentWait(childRunIds.map(function(RunId) {
      return new NativeToolChildAgentWaitItem(RunId);
    }), continuationState);
  }
  get ChildRunIds() {
    if (this.Items == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return this.Items.map(function(item3) {
      if (item3 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item3.RunId;
    });
  }
};

// dist/contracts/native-form-context.js
var NativeWorkflowFormContextFrameType;
(function(NativeWorkflowFormContextFrameType2) {
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Request"] = 1] = "Request";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Approve"] = 2] = "Approve";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["PublicForm"] = 3] = "PublicForm";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Print"] = 4] = "Print";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["PrintV2"] = 5] = "PrintV2";
})(NativeWorkflowFormContextFrameType || (NativeWorkflowFormContextFrameType = {}));

// dist/contracts/native-direct-formula.js
var NativeDirectFormulaBuildError = class extends Error {
  Code;
  Details;
  constructor(Code, message, Details = null) {
    super(message);
    this.Code = Code;
    this.Details = Details;
  }
};

// dist/core/domains/permissions/rules.js
var maxPermissionPrincipals = 1e3;
var PermissionArgumentError = class extends Error {
  name = "ArgumentException";
};
var PermissionArgumentNullError = class extends Error {
  name = "ArgumentNullException";
  constructor(parameter) {
    super("Value cannot be null. (Parameter '".concat(parameter, "')"));
  }
};
var PermissionDataError = class extends Error {
  name = "InvalidDataException";
};
function permissionArgument(message) {
  throw new PermissionArgumentError(message);
}
function positivePermissionID(value) {
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value) || value.length > 19 || BigInt(value) > 9223372036854775807n)
    permissionArgument("A canonical positive numeric identity is required.");
  return BigInt(value);
}
function validatePermissionApplication(application4) {
  if (application4 == null)
    throw new PermissionArgumentNullError("application");
  if (application4.AppID !== 30 && application4.AppID !== 41)
    permissionArgument("Unsupported application type.");
  positivePermissionID(application4.ListSetID);
}
var permissionComponentKinds = ["ApprovalForm", "DataList", "DocumentLibrary", "DataReport", "FormReport", "Dashboard", "View", "CopilotDeployment", "Application"];
function validateComponentPermissionTarget(target6) {
  if (target6 == null)
    throw new PermissionArgumentNullError("target");
  if (!permissionComponentKinds.includes(target6.Component))
    permissionArgument("Unsupported component type.");
  validatePermissionApplication(target6);
  positivePermissionID(target6.ID);
  if (target6.Component === "Application" && target6.ID !== target6.ListSetID)
    permissionArgument("Application permission identity must equal ListSetID.");
  if (target6.Component === "View")
    positivePermissionID(target6.ParentListID);
  else if (target6.ParentListID != null)
    permissionArgument("ParentListID is only valid for a View.");
}
function normalizePermissionConfiguration(configuration2) {
  if (configuration2 == null)
    throw new PermissionArgumentNullError("configuration");
  return configuration2.Type === "ListRoles" && !configuration2.BreakInherit ? { ...configuration2, DirectGrants: [] } : configuration2;
}
function permissionPrincipalKey(principal3) {
  return "".concat(principal3.Kind, ":").concat(principal3.ID ?? "", ":").concat(principal3.GroupScope ?? "", ":").concat(principal3.GroupApplication?.AppID ?? "", ":").concat(principal3.GroupApplication?.ListSetID ?? "");
}
function validatePermissionPrincipal(target6, principal3) {
  if (principal3 == null || !["User", "Organization", "Group", "Everyone"].includes(principal3.Kind))
    permissionArgument("Unsupported permission identity.");
  if (principal3.Ref != null)
    permissionArgument("Resolve permission group references before calling the host.");
  if (principal3.Kind === "Everyone") {
    if (principal3.ID != null || principal3.GroupScope != null || principal3.GroupApplication != null)
      permissionArgument("Everyone has no physical identity fields.");
    return;
  }
  positivePermissionID(principal3.ID);
  if (principal3.Kind !== "Group") {
    if (principal3.GroupScope != null || principal3.GroupApplication != null)
      permissionArgument("Group metadata is only valid for groups.");
    return;
  }
  if (principal3.GroupScope == null || !["Application", "Global"].includes(principal3.GroupScope))
    permissionArgument("Group scope is required.");
  if (principal3.GroupScope === "Application") {
    if (principal3.GroupApplication == null || principal3.GroupApplication.AppID !== target6.AppID || principal3.GroupApplication.ListSetID !== target6.ListSetID)
      permissionArgument("Application group belongs to another application.");
  } else if (principal3.GroupApplication != null)
    permissionArgument("Global groups have no application scope.");
}
function permissionConfigurationType(component3) {
  switch (component3) {
    case "Application":
      return "ApplicationRoles";
    case "DataList":
    case "DocumentLibrary":
      return "ListRoles";
    case "DataReport":
    case "FormReport":
      return "ReportRoles";
    case "Dashboard":
    case "View":
      return "LayoutRoles";
    case "ApprovalForm":
      return "WorkflowActions";
    case "CopilotDeployment":
      return "DeploymentAccess";
    default:
      return permissionArgument("Unsupported component type.");
  }
}
function members(target6, values3, active, required3 = false) {
  if (values3 == null || values3.length > maxPermissionPrincipals || !active && values3.length !== 0 || required3 && values3.length === 0)
    permissionArgument("Invalid permission audience.");
  const keys = /* @__PURE__ */ new Set();
  for (const principal3 of values3) {
    validatePermissionPrincipal(target6, principal3);
    const key2 = permissionPrincipalKey(principal3);
    if (keys.has(key2))
      permissionArgument("Duplicate permission identity.");
    keys.add(key2);
  }
}
function validatePermissionConfiguration(target6, supplied) {
  validateComponentPermissionTarget(target6);
  const configuration2 = normalizePermissionConfiguration(supplied), type2 = permissionConfigurationType(target6.Component);
  const supported = type2 === "ApplicationRoles" || type2 === "ListRoles" ? ["Read", "Write", "Manage"] : type2 === "ReportRoles" ? ["Read", "Manage"] : type2 === "LayoutRoles" ? ["Read"] : [];
  function grants(values3, active) {
    if (values3 == null || values3.length > maxPermissionPrincipals || !active && values3.length !== 0)
      permissionArgument("Provide the complete valid role membership for the selected mode.");
    const keys = /* @__PURE__ */ new Set();
    for (const grant2 of values3) {
      if (grant2 == null || !supported.includes(grant2.Role))
        permissionArgument("Unsupported permission role.");
      validatePermissionPrincipal(target6, grant2.Principal);
      const key2 = permissionPrincipalKey(grant2.Principal);
      if (keys.has(key2))
        permissionArgument("An identity can have only one role.");
      keys.add(key2);
      if (grant2.Principal.Kind === "Everyone" && grant2.Role === "Manage")
        permissionArgument("Everyone cannot receive the Manage role.");
    }
  }
  if (configuration2.Type !== type2)
    permissionArgument("Permission configuration does not match the component type.");
  switch (configuration2.Type) {
    case "ApplicationRoles":
      grants(configuration2.DirectGrants, true);
      break;
    case "ListRoles":
      grants(configuration2.DirectGrants, configuration2.BreakInherit);
      break;
    case "ReportRoles":
      grants(configuration2.DirectGrants, configuration2.BreakInherit);
      if (configuration2.Export == null || !["Disabled", "AllViewers", "Selected"].includes(configuration2.Export.Mode))
        permissionArgument("Export configuration is required.");
      members(target6, configuration2.Export.Members, configuration2.Export.Mode === "Selected");
      if (configuration2.Export.Members.some(function(p) {
        return p.Kind === "Everyone";
      }))
        permissionArgument("Use AllViewers to allow all report viewers to export.");
      break;
    case "LayoutRoles":
      grants(configuration2.DirectGrants, configuration2.IsRestricted);
      break;
    case "WorkflowActions":
      for (const audience2 of [configuration2.Submit, configuration2.ViewApplication]) {
        if (audience2 == null || !["Unrestricted", "Selected"].includes(audience2.Mode))
          permissionArgument("An explicit audience is required.");
        members(target6, audience2.Members, audience2.Mode === "Selected", audience2.Mode === "Selected");
      }
      break;
    case "DeploymentAccess":
      if (!["Application", "Custom"].includes(configuration2.Mode))
        permissionArgument("Unsupported deployment access mode.");
      members(target6, configuration2.Read, configuration2.Mode === "Custom");
      break;
  }
}

// dist/core/domains/permissions/text.js
var whitespace = "[\\u0009-\\u000d\\u0020\\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
var blank = new RegExp("^".concat(whitespace, "*$"));
var trim = new RegExp("^".concat(whitespace, "+|").concat(whitespace, "+$"), "g");
function permissionBlank(value) {
  return value == null || blank.test(value);
}
function permissionTrim(value) {
  return value.replace(trim, "");
}

// dist/core/domains/permissions/changes.js
function mergeComponentPermissionChanges(current, changes) {
  const fields2 = Object.keys(changes).filter(function(key2) {
    return changes[key2] != null;
  });
  function only(...allowed2) {
    if (fields2.length === 0 || fields2.some(function(field3) {
      return !allowed2.includes(field3);
    }))
      permissionArgument("Supply permission changes supported by the selected component.");
  }
  const effective = changes.BreakInherit ?? ((changes.DirectGrants?.length ?? 0) > 0 ? true : null);
  switch (current.Type) {
    case "ApplicationRoles":
      only("DirectGrants");
      return { ...current, DirectGrants: changes.DirectGrants ?? current.DirectGrants };
    case "ListRoles":
    case "ReportRoles": {
      only("BreakInherit", "DirectGrants", ...current.Type === "ReportRoles" ? ["Export"] : []);
      if (changes.BreakInherit === true && !current.BreakInherit && changes.DirectGrants == null)
        permissionArgument("Provide DirectGrants when breaking permission inheritance.");
      const BreakInherit = effective ?? current.BreakInherit;
      const DirectGrants = changes.BreakInherit === false ? [] : changes.DirectGrants ?? current.DirectGrants ?? null;
      return current.Type === "ReportRoles" ? { ...current, BreakInherit, DirectGrants, Export: changes.Export ?? current.Export } : { ...current, BreakInherit, DirectGrants };
    }
    case "LayoutRoles":
      only("IsRestricted", "DirectGrants");
      if (changes.IsRestricted === true && !current.IsRestricted && changes.DirectGrants == null)
        permissionArgument("Provide DirectGrants when restricting layout access.");
      return { ...current, IsRestricted: changes.IsRestricted ?? current.IsRestricted, DirectGrants: changes.IsRestricted === false ? [] : changes.DirectGrants ?? current.DirectGrants };
    case "WorkflowActions":
      only("Submit", "ViewApplication");
      return { ...current, Submit: changes.Submit ?? current.Submit, ViewApplication: changes.ViewApplication ?? current.ViewApplication };
    case "DeploymentAccess":
      only("Mode", "Read");
      if (changes.Mode === "Custom" && current.Mode !== "Custom" && changes.Read == null)
        permissionArgument("Provide Read members when enabling custom deployment access.");
      if (changes.Mode === "Application" && (changes.Read?.length ?? 0) > 0)
        permissionArgument("Application deployment access cannot have a custom Read list.");
      return { ...current, Mode: changes.Mode ?? current.Mode, Read: changes.Mode === "Application" ? [] : changes.Read ?? current.Read };
    default:
      return permissionArgument("The component has an unsupported permission configuration.");
  }
}
function resolveComponentPermissionToolTarget(scope, input2, metadata2) {
  let id10 = input2.ID;
  if (input2.WorkflowKey != null) {
    if (input2.Component !== "ApprovalForm" || id10 != null || permissionBlank(input2.WorkflowKey))
      permissionArgument("WorkflowKey is only valid for ApprovalForm and cannot be combined with ID.");
    const key2 = permissionTrim(input2.WorkflowKey);
    if (metadata2 == null || metadata2.Key !== key2 || metadata2.WorkflowType !== 2 || metadata2.AppId !== scope.AppID || metadata2.ListSetId !== scope.ListSetID)
      permissionArgument("The approval Workflow is unavailable in the current application.");
    id10 = metadata2.ProcessModelID;
  }
  if (input2.Component === "Application" && id10 == null)
    id10 = scope.ListSetID;
  const target6 = { Component: input2.Component, AppID: scope.AppID, ListSetID: scope.ListSetID, ID: id10, ...input2.ParentListID === void 0 ? {} : { ParentListID: input2.ParentListID } };
  validateComponentPermissionTarget(target6);
  return target6;
}
function sameComponentPermissionTarget(a, b) {
  return a != null && b != null && a.Component === b.Component && a.AppID === b.AppID && a.ListSetID === b.ListSetID && a.ID === b.ID && (a.ParentListID ?? null) === (b.ParentListID ?? null);
}
function validateComponentPermissionSnapshot(requested, snapshot, allowDeploymentRedirect = true) {
  if (snapshot == null || !sameComponentPermissionTarget(snapshot.Target, requested) && !(allowDeploymentRedirect && requested.Component === "CopilotDeployment" && sameComponentPermissionTarget(snapshot.Target, { ...requested, AppID: snapshot.Target.AppID, ListSetID: snapshot.Target.ListSetID })))
    throw new PermissionDataError(allowDeploymentRedirect ? "The permission query returned another component." : "Permission response targets another component.");
  validatePermissionConfiguration(snapshot.Target, snapshot.Configuration);
}
function prepareComponentPermissionChanges(snapshot, changes) {
  const configuration2 = normalizePermissionConfiguration(mergeComponentPermissionChanges(snapshot.Configuration, changes));
  validatePermissionConfiguration(snapshot.Target, configuration2);
  return configuration2;
}
function validatePermissionRootChat(agentType, parentRunId) {
  if (!["AppChatAgent", "DataReportChatAgent"].includes(agentType) || parentRunId != null)
    permissionArgument("Direct component permission tools belong to a supported root Chat.");
}
function validatePermissionDirectSave(agentType, parentRunId, rootMessageId, chatId) {
  validatePermissionRootChat(agentType, parentRunId);
  if (rootMessageId == null || rootMessageId <= 0 || chatId == null || chatId <= 0)
    permissionArgument("Permission changes require an accepted independent Chat request.");
}

// dist/core/domains/permissions/execution.js
var same = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function validatePermissionPreparationContext(context3, writing) {
  object(context3, "context");
  if ("source" in context3) {
    exact(context3, ["source", "planHash"], [], "context");
    requireValue(context3.source === "ApprovedObjectPlan", "PermissionAuthorizationSourceInvalid", "context");
    objectPlanId(context3.planHash);
    return;
  }
  exact(context3, ["agentType", "parentRunId", "rootMessageId", "chatId"], [], "context");
  if (writing)
    validatePermissionDirectSave(context3.agentType, context3.parentRunId, context3.rootMessageId, context3.chatId);
  else
    validatePermissionRootChat(context3.agentType, context3.parentRunId);
}
function checkComponentPermissionExecutionTarget(target6, operation) {
  exact(target6, ["applicationId", "appId", "component", "componentId"], ["parentListId"], "target");
  requireValue(operation === "Update", "PermissionOperationOutsideScope", "operation");
  validateComponentPermissionTarget({ Component: target6.component, AppID: target6.appId, ListSetID: target6.applicationId, ID: target6.componentId, ...target6.parentListId === void 0 ? {} : { ParentListID: target6.parentListId } });
}
function checkedComponentPermissionExecutionInput(value) {
  assertJson(value);
  exact(value, ["objectKind", "operation", "target", "definition", "baseline", "changedPaths", "references", "resources", "declarations", "publication"], [], "input");
  requireValue(value.objectKind === "ComponentPermissions" && same(value.changedPaths, ["/Configuration"]) && same(value.references, []) && same(value.resources, []), "PermissionExecutionInputInvalid", "input");
  checkComponentPermissionExecutionTarget(value.target, value.operation);
  const p = value.definition;
  exact(p, ["formatVersion", "input", "target", "baseline", "configuration", "arguments", "toolHash", "contentHash"], [], "definition");
  const i = p.input;
  exact(i, ["scope", "target", "changes", "baseline", "context"], ["metadata"], "definition.input");
  validatePermissionPreparationContext(i.context, true);
  const requested = resolveComponentPermissionToolTarget(i.scope, i.target, i.metadata);
  validateComponentPermissionSnapshot(requested, p.baseline);
  const actual = { applicationId: p.target.ListSetID, appId: p.target.AppID, component: p.target.Component, componentId: p.target.ID, ...p.target.ParentListID == null ? {} : { parentListId: p.target.ParentListID } };
  requireValue(same(actual, value.target) && same(p.target, p.baseline.Target) && same(value.baseline, p.baseline) && same(p.configuration, prepareComponentPermissionChanges(p.baseline, i.changes)), "PermissionExecutionCandidateMismatch", "candidate");
  sha256(p.toolHash);
  sha256(p.contentHash);
  return deepFreeze(structuredClone(value));
}

// dist/core/graph.js
function validateDirectedAcyclicGraph(graph, errors) {
  const ids = new Set(graph.nodes), adjacency = new Map(graph.nodes.map(function(id10) {
    return [id10, []];
  }));
  requireValue(ids.size === graph.nodes.length && graph.roots.length > 0, errors.unreachable, errors.path);
  for (const { source: source2, target: target6 } of graph.edges) {
    requireValue(ids.has(source2) && ids.has(target6), errors.unreachable, errors.path);
    adjacency.get(source2).push(target6);
  }
  const visited = /* @__PURE__ */ new Set(), active = /* @__PURE__ */ new Set();
  const visit = function(id10) {
    requireValue(ids.has(id10), errors.unreachable, errors.path);
    requireValue(!active.has(id10), errors.cycle, id10);
    if (visited.has(id10))
      return;
    active.add(id10);
    for (const target6 of adjacency.get(id10))
      visit(target6);
    active.delete(id10);
    visited.add(id10);
  };
  for (const id10 of graph.roots)
    visit(id10);
  requireValue(visited.size === ids.size, errors.unreachable, errors.path);
}
function topologicalOrder(nodes2, dependencies) {
  const keys = new Set(nodes2), incoming = new Map(nodes2.map(function(key2) {
    return [key2, []];
  }));
  requireValue(keys.size === nodes2.length, "DuplicateGraphNode", "nodes");
  for (const { node: node2, dependency: dependency2 } of dependencies) {
    requireValue(keys.has(node2) && keys.has(dependency2), "UnknownGraphDependency", node2);
    requireValue(!incoming.get(node2).includes(dependency2), "DuplicateGraphDependency", node2);
    incoming.get(node2).push(dependency2);
  }
  const ordered = [], active = /* @__PURE__ */ new Set(), done = /* @__PURE__ */ new Set();
  const visit = function(key2) {
    requireValue(!active.has(key2), "DependencyCycle", key2);
    if (done.has(key2))
      return;
    active.add(key2);
    for (const dependency2 of incoming.get(key2))
      visit(dependency2);
    active.delete(key2);
    done.add(key2);
    ordered.push(key2);
  };
  for (const key2 of nodes2)
    visit(key2);
  return ordered;
}

// dist/contracts/content-digest.js
var constants = Object.freeze([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var rotate = function(word, bits) {
  return word >>> bits | word << 32 - bits;
};
function utf8Bytes(content) {
  const bytes = [];
  for (const character of content) {
    let point = character.codePointAt(0);
    if (point >= 55296 && point <= 57343)
      point = 65533;
    if (point < 128)
      bytes.push(point);
    else if (point < 2048)
      bytes.push(192 | point >>> 6, 128 | point & 63);
    else if (point < 65536)
      bytes.push(224 | point >>> 12, 128 | point >>> 6 & 63, 128 | point & 63);
    else
      bytes.push(240 | point >>> 18, 128 | point >>> 12 & 63, 128 | point >>> 6 & 63, 128 | point & 63);
  }
  return bytes;
}
function contentDigest(content) {
  requireValue(typeof content === "string", "InvalidResourceContent", "content");
  const bytes = utf8Bytes(content);
  const bitLength = BigInt(bytes.length) * 8n;
  bytes.push(128);
  while (bytes.length % 64 !== 56)
    bytes.push(0);
  for (let shift = 56n; shift >= 0n; shift -= 8n)
    bytes.push(Number(bitLength >> shift & 255n));
  const state = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  const words2 = new Uint32Array(64);
  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const index2 = offset + i * 4;
      words2[i] = bytes[index2] << 24 | bytes[index2 + 1] << 16 | bytes[index2 + 2] << 8 | bytes[index2 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const x = words2[i - 15], y = words2[i - 2];
      words2[i] = words2[i - 16] + (rotate(x, 7) ^ rotate(x, 18) ^ x >>> 3) + words2[i - 7] + (rotate(y, 17) ^ rotate(y, 19) ^ y >>> 10);
    }
    let [a, b, c, d, e, f, g, h] = state;
    for (let i = 0; i < 64; i++) {
      const first = h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + (e & f ^ ~e & g) + constants[i] + words2[i];
      const second = (rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22)) + (a & b ^ a & c ^ b & c);
      h = g;
      g = f;
      f = e;
      e = d + first >>> 0;
      d = c;
      c = b;
      b = a;
      a = first + second >>> 0;
    }
    for (const [i, word] of [a, b, c, d, e, f, g, h].entries())
      state[i] = state[i] + word >>> 0;
  }
  return state.map(function(word) {
    return word.toString(16).padStart(8, "0");
  }).join("");
}

// dist/contracts/fixed-resources.js
function assertResourceReleaseIdentity(value) {
  const lock = exact(value, ["formatVersion", "resourceVersion", "packageSha256", "manifestSha256", "sourceRevision", "sdkVersion", "protocolVersion"], [], "release");
  requireValue(lock.formatVersion === "1.0" && lock.sdkVersion === "0.1.0" && lock.protocolVersion === "1.0" && typeof lock.resourceVersion === "string" && /^(?:uat|production)-[a-f0-9]{64}$/.test(lock.resourceVersion) && typeof lock.sourceRevision === "string" && /^[a-f0-9]{40}$/.test(lock.sourceRevision), "InvalidResourceReleaseLock", "release");
  sha256(lock.packageSha256);
  sha256(lock.manifestSha256);
}
var verifiedText = /* @__PURE__ */ new Map();
var maxUnits = 8 * 1024 * 1024;
var retainedUnits = 0;
function verifyContent(content, hash, path) {
  if (verifiedText.get(hash) === content)
    return;
  requireValue(contentDigest(content) === hash, "ResourceHashMismatch", path);
  if (content.length > maxUnits || verifiedText.has(hash))
    return;
  if (verifiedText.size >= 4096 || retainedUnits + content.length > maxUnits) {
    verifiedText.clear();
    retainedUnits = 0;
  }
  verifiedText.set(hash, content);
  retainedUnits += content.length;
}
function validateResourceContents(resources3) {
  requireValue(Array.isArray(resources3), "InvalidArray", "resources");
  const paths2 = /* @__PURE__ */ new Set();
  for (const resource8 of resources3) {
    exact(resource8, ["relativePath", "content", "contentHash", "kind"], [], "resources");
    requireValue(typeof resource8.content === "string", "InvalidResource", "content");
    sha256(resource8.contentHash);
    requireValue(typeof resource8.relativePath === "string" && /^[a-z][a-z-]*\/.+/.test(resource8.relativePath) && !resource8.relativePath.split("/").some(function(p) {
      return ["", ".", ".."].includes(p);
    }) && !resource8.relativePath.includes("\\") && !resource8.relativePath.startsWith("resources/"), "InvalidResourcePath", "relativePath");
    requireValue(["Schema", "Sample", "Skill", "BestPractice", "Prompt", "Default", "Sdk", "Timezone"].includes(resource8.kind), "InvalidResourceKind", "kind");
    requireValue(!paths2.has(resource8.relativePath), "DuplicateFixedResource", resource8.relativePath);
    paths2.add(resource8.relativePath);
    verifyContent(resource8.content, resource8.contentHash, resource8.relativePath);
  }
}
function requireFixedResource(resources3, path, kind3) {
  return requireFixedResources(resources3, [[path, kind3]]).get(path);
}
function requireFixedResources(resources3, required3) {
  validateResourceContents(resources3);
  const selected = /* @__PURE__ */ new Map();
  for (const [path, kind3] of required3) {
    const resource8 = resources3.find(function(r) {
      return r.relativePath === path;
    });
    requireValue(resource8, "MissingFixedResource", path);
    requireValue(resource8.kind === kind3, "FixedResourceKindMismatch", path);
    selected.set(path, resource8);
  }
  return selected;
}

// dist/core/json-schema.js
var import_ajv = __toESM(require_ajv());
var import__ = __toESM(require__());
var import__2 = __toESM(require__2());
var import_ajv_formats = __toESM(require_dist());

// node_modules/ajv/dist/refs/json-schema-draft-06.json
var json_schema_draft_06_default = {
  $schema: "http://json-schema.org/draft-06/schema#",
  $id: "http://json-schema.org/draft-06/schema#",
  title: "Core schema meta-schema",
  definitions: {
    schemaArray: {
      type: "array",
      minItems: 1,
      items: { $ref: "#" }
    },
    nonNegativeInteger: {
      type: "integer",
      minimum: 0
    },
    nonNegativeIntegerDefault0: {
      allOf: [{ $ref: "#/definitions/nonNegativeInteger" }, { default: 0 }]
    },
    simpleTypes: {
      enum: ["array", "boolean", "integer", "null", "number", "object", "string"]
    },
    stringArray: {
      type: "array",
      items: { type: "string" },
      uniqueItems: true,
      default: []
    }
  },
  type: ["object", "boolean"],
  properties: {
    $id: {
      type: "string",
      format: "uri-reference"
    },
    $schema: {
      type: "string",
      format: "uri"
    },
    $ref: {
      type: "string",
      format: "uri-reference"
    },
    title: {
      type: "string"
    },
    description: {
      type: "string"
    },
    default: {},
    examples: {
      type: "array",
      items: {}
    },
    multipleOf: {
      type: "number",
      exclusiveMinimum: 0
    },
    maximum: {
      type: "number"
    },
    exclusiveMaximum: {
      type: "number"
    },
    minimum: {
      type: "number"
    },
    exclusiveMinimum: {
      type: "number"
    },
    maxLength: { $ref: "#/definitions/nonNegativeInteger" },
    minLength: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
    pattern: {
      type: "string",
      format: "regex"
    },
    additionalItems: { $ref: "#" },
    items: {
      anyOf: [{ $ref: "#" }, { $ref: "#/definitions/schemaArray" }],
      default: {}
    },
    maxItems: { $ref: "#/definitions/nonNegativeInteger" },
    minItems: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
    uniqueItems: {
      type: "boolean",
      default: false
    },
    contains: { $ref: "#" },
    maxProperties: { $ref: "#/definitions/nonNegativeInteger" },
    minProperties: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
    required: { $ref: "#/definitions/stringArray" },
    additionalProperties: { $ref: "#" },
    definitions: {
      type: "object",
      additionalProperties: { $ref: "#" },
      default: {}
    },
    properties: {
      type: "object",
      additionalProperties: { $ref: "#" },
      default: {}
    },
    patternProperties: {
      type: "object",
      additionalProperties: { $ref: "#" },
      default: {}
    },
    dependencies: {
      type: "object",
      additionalProperties: {
        anyOf: [{ $ref: "#" }, { $ref: "#/definitions/stringArray" }]
      }
    },
    propertyNames: { $ref: "#" },
    const: {},
    enum: {
      type: "array",
      minItems: 1,
      uniqueItems: true
    },
    type: {
      anyOf: [
        { $ref: "#/definitions/simpleTypes" },
        {
          type: "array",
          items: { $ref: "#/definitions/simpleTypes" },
          minItems: 1,
          uniqueItems: true
        }
      ]
    },
    format: { type: "string" },
    allOf: { $ref: "#/definitions/schemaArray" },
    anyOf: { $ref: "#/definitions/schemaArray" },
    oneOf: { $ref: "#/definitions/schemaArray" },
    not: { $ref: "#" }
  },
  default: {}
};

// dist/core/json-schema-diagnostics.js
var import_fast_uri = __toESM(require_fast_uri());

// dist/core/json-schema-value.js
var numberTokens = /* @__PURE__ */ new WeakMap();
var properties = /* @__PURE__ */ new WeakMap();
var rawElements = /* @__PURE__ */ new WeakMap();
var stringElements = /* @__PURE__ */ new WeakMap();
var NativeString = class {
  constructor(element14) {
    stringElements.set(this, element14);
    Object.defineProperty(this, Symbol.toPrimitive, { value: function() {
      return element14.getString();
    } });
  }
};
var nativeIsString = function(value) {
  return typeof value === "string" || value !== null && typeof value === "object" && stringElements.has(value);
};
var NativeNumber = class {
  constructor(text36) {
    numberTokens.set(this, text36);
  }
};
var nativeNumber = function(value) {
  return typeof value === "number" || value !== null && typeof value === "object" && numberTokens.has(value);
};
var nativeRecord = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && !nativeNumber(value) && !nativeIsString(value);
};
var nativeNumberText = function(value) {
  return typeof value === "number" ? JSON.stringify(value) : numberTokens.get(value);
};
var nativeEntries = function(value) {
  return properties.has(value) ? properties.get(value).map(function([name, child2]) {
    return [name, child2];
  }) : Object.entries(value);
};
var nativeKeys = function(value) {
  return nativeEntries(value).map(function([key2]) {
    return key2;
  });
};
var nativePropertyCount = function(value) {
  return properties.has(value) ? properties.get(value).length : Object.keys(value).length;
};
var nativeHasOwn = function(value, name) {
  return rawElements.has(value) ? rawElements.get(value).tryGetProperty(name) !== void 0 : Object.hasOwn(value, name);
};
function nativeFirstProperty(value, name) {
  for (const entry of properties.get(value) ?? Object.entries(value))
    if (entry[0] === name)
      return entry[1];
  return void 0;
}
function nativeProperty(value, name) {
  if (rawElements.has(value) && !rawElements.get(value).tryGetProperty(name))
    return void 0;
  return value[name];
}
function rawValue(node2, element14) {
  if (typeof node2 === "string")
    return new NativeString(element14);
  if (node2 === null || typeof node2 !== "object")
    return node2;
  if (Array.isArray(node2)) {
    const children4 = [...element14.enumerateArray()];
    return node2.map(function(child2, index2) {
      return rawValue(child2, children4[index2]);
    });
  }
  if ("number" in node2)
    return new NativeNumber(node2.number);
  const children3 = [...element14.enumerateObject()];
  const entries2 = node2.properties.map(function([name, child2], index2) {
    return [name, rawValue(child2, children3[index2].value)];
  });
  const value = Object.fromEntries(entries2);
  const lazyEntries = entries2.map(function(entry, index2) {
    const lazy = [...entry];
    Object.defineProperty(lazy, "0", { get: function() {
      return children3[index2].name;
    } });
    return lazy;
  });
  properties.set(value, lazyEntries);
  rawElements.set(value, element14);
  return value;
}
function readNativeValue(text36) {
  validateNativeJsonText(text36);
  return rawValue(parseNativeJson(text36), new NativeJsonElement(text36));
}
function nativeString(value) {
  if (typeof value !== "string")
    return stringElements.get(value).getString();
  materializeProviderJson(value);
  return value;
}
function nativeValueText(value) {
  if (nativeNumber(value))
    return nativeNumberText(value);
  if (Array.isArray(value))
    return "[" + value.map(nativeValueText).join(",") + "]";
  if (nativeRecord(value))
    return "{" + nativeEntries(value).map(function([key2, child2]) {
      return nativeValueText(key2) + ":" + nativeValueText(child2);
    }).join(",") + "}";
  if (nativeIsString(value))
    return serializeProviderJsonNode(nativeString(value));
  return value === null ? "null" : value ? "true" : "false";
}
function cloneNativeValue(value) {
  if (typeof value === "number")
    return value;
  if (nativeNumber(value))
    return new NativeNumber(nativeNumberText(value));
  if (nativeIsString(value))
    return typeof value === "string" ? value : new NativeString(stringElements.get(value).clone());
  if (Array.isArray(value))
    return value.map(cloneNativeValue);
  if (!nativeRecord(value))
    return value;
  if (rawElements.has(value))
    return readNativeValue(rawElements.get(value).getRawText());
  const entries2 = nativeEntries(value).map(function([key2, child2]) {
    return [key2, cloneNativeValue(child2)];
  });
  const result2 = Object.fromEntries(entries2);
  properties.set(result2, entries2);
  return result2;
}
function exponent(text36) {
  let value = 0;
  for (const digit4 of text36.replace(/^[+-]/, ""))
    value = value * 10 + Number(digit4) | 0;
  return text36.startsWith("-") ? -value | 0 : value;
}
function normalized(text36) {
  const negative = text36.startsWith("-"), parts2 = text36.replace(/^-/, "").split(/[eE]/);
  const mantissa = parts2[0], point = mantissa.indexOf("."), digits2 = mantissa.replace(".", "");
  const first = digits2.search(/[1-9]/);
  if (first < 0)
    return { negative: false, digits: "", exponent: 0 };
  return {
    negative,
    digits: digits2.slice(first).replace(/0+$/, ""),
    exponent: (point < 0 ? digits2.length : point) - first - 1 + exponent(parts2[1] ?? "0") | 0
  };
}
function nativeNumberCompare(a, b) {
  const left = normalized(nativeNumberText(a)), right = normalized(nativeNumberText(b));
  if (!left.digits && !right.digits)
    return 0;
  if (!left.digits)
    return right.negative ? 1 : -1;
  if (!right.digits)
    return left.negative ? -1 : 1;
  if (left.negative !== right.negative)
    return left.negative ? -1 : 1;
  const sign = left.negative ? -1 : 1;
  if (left.exponent !== right.exponent)
    return (left.exponent > right.exponent ? 1 : -1) * sign;
  return (left.digits > right.digits ? 1 : left.digits < right.digits ? -1 : 0) * sign;
}
function nativeIsInteger(value) {
  const text36 = nativeNumberText(value), parts2 = text36.split(/[eE]/), mantissa = parts2[0], exp = exponent(parts2[1] ?? "0");
  const point = mantissa.indexOf(".");
  if (point < 0)
    return exp >= 0;
  if (exp >= mantissa.length - point - 1)
    return true;
  const start = Math.max(point + 1, point + 1 + exp | 0);
  return /^0*$/.test(mantissa.slice(start));
}
function modularPower(base, power, modulus) {
  let result2 = 1n;
  while (power > 0) {
    if (power % 2)
      result2 = result2 * base % modulus;
    base = base * base % modulus;
    power = Math.floor(power / 2);
  }
  return result2;
}
function nativeDivides(value, divisor) {
  const a = normalized(nativeNumberText(value)), b = normalized(nativeNumberText(divisor));
  if (!b.digits)
    return false;
  if (!a.digits)
    return true;
  const shift = b.digits.length - 1 - b.exponent - (a.digits.length - 1 - a.exponent) | 0;
  if (shift < 0)
    return false;
  const modulus = BigInt(b.digits);
  return BigInt(a.digits) * modularPower(10n, shift, modulus) % modulus === 0n;
}
function nativeCounter(value) {
  const numeric = Number(nativeNumberText(value));
  if (numeric >= 9223372036854776e3)
    return 9223372036854775807n;
  if (numeric <= -9223372036854776e3)
    return -9223372036854775808n;
  return BigInt(Math.trunc(numeric));
}
var NativeNumberValueError = class extends Error {
  exceptionType = "FormatException";
  nativeMessage = this.message;
  constructor() {
    super("One of the identified items was in an invalid format.");
  }
};
function decimal(value) {
  const text36 = nativeNumberText(value), parts2 = text36.replace(/^-/, "").split(/[eE]/), mantissa = parts2[0];
  const point = mantissa.indexOf("."), digits2 = mantissa.replace(".", "").replace(/^0+/, "") || "0";
  if (digits2 === "0")
    return 0n;
  const exp = BigInt(parts2[1] ?? "0") - BigInt(point < 0 ? 0 : mantissa.length - point - 1);
  const magnitude = BigInt(digits2.length) + exp;
  if (magnitude > 29n)
    throw new NativeNumberValueError();
  if (magnitude < -28n)
    return 0n;
  const maximum = 79228162514264337593543950335n;
  const [integral, fractional = ""] = mantissa.split(".");
  const hasNonZeroTail = /[1-9]/.test((integral.replace(/^0+/, "") + fractional).slice(29));
  for (let scale = Math.min(28, Math.max(0, Number(-exp))); scale >= 0; scale--) {
    const shift = exp + BigInt(scale);
    let coefficient;
    if (shift >= 0)
      coefficient = BigInt(digits2) * 10n ** shift;
    else {
      const divisor = 10n ** -shift, raw3 = BigInt(digits2), remainder = raw3 % divisor;
      coefficient = raw3 / divisor;
      if (remainder * 2n > divisor || remainder * 2n === divisor && (coefficient % 2n === 1n || hasNonZeroTail))
        coefficient++;
    }
    if (coefficient <= maximum)
      return coefficient * 10n ** BigInt(28 - scale) * (text36.startsWith("-") ? -1n : 1n);
  }
  throw new NativeNumberValueError();
}
function nativeEquivalent(a, b) {
  if (nativeNumber(a) || nativeNumber(b))
    return nativeNumber(a) && nativeNumber(b) && decimal(a) === decimal(b);
  if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every(function(value, i) {
      return nativeEquivalent(value, b[i]);
    });
  if (nativeRecord(a) || nativeRecord(b)) {
    if (!nativeRecord(a) || !nativeRecord(b))
      return false;
    if (nativePropertyCount(a) !== nativePropertyCount(b))
      return false;
    const left = nativeEntries(a), right = nativeEntries(b);
    const groups = /* @__PURE__ */ new Map();
    for (const [key2, value] of [...left, ...right])
      groups.set(key2, [...groups.get(key2) ?? [], value]);
    return [...groups.values()].every(function(group2) {
      return group2.length === 2 && nativeEquivalent(group2[0], group2[1]);
    });
  }
  if (nativeIsString(a) || nativeIsString(b))
    return nativeIsString(a) && nativeIsString(b) && nativeString(a) === nativeString(b);
  if (typeof a !== typeof b || a === null || b === null)
    return a === b;
  return a === b;
}
function equalityBucket(value) {
  if (nativeRecord(value))
    return "{" + nativeEntries(value).sort(function([a], [b]) {
      return a < b ? -1 : a > b ? 1 : 0;
    }).map(function([key2, child2]) {
      return JSON.stringify(key2) + ":" + equalityBucket(child2);
    }).join(",") + "}";
  if (Array.isArray(value))
    return "[" + value.map(equalityBucket).join(",") + "]";
  return nativeValueText(value);
}
function nativeDuplicates(items) {
  const seen = /* @__PURE__ */ new Map(), result2 = [];
  for (const [index2, value] of items.entries()) {
    const key2 = nativeNumber(value) ? "decimal:" + decimal(value) : equalityBucket(value);
    const entries2 = seen.get(key2) ?? [], match = entries2.find(function(entry) {
      return nativeEquivalent(entry.value, value);
    });
    if (match)
      result2.push("(".concat(match.index, ",").concat(index2, ")"));
    else {
      entries2.push({ value, index: index2 });
      seen.set(key2, entries2);
    }
  }
  return result2;
}

// dist/core/json-schema-errors.js
var NativeSchemaBuildError = class extends ProtocolError {
  nativeMessage;
  exceptionType;
  constructor(code, path, nativeMessage, exceptionType = "JsonSchemaException") {
    super(code, path);
    this.nativeMessage = nativeMessage;
    this.exceptionType = exceptionType;
  }
};

// dist/core/json-schema-unicode.js
var nativeUnicodeRanges = { "Cc": [[0, 31], [127, 159]], "Zs": [[32, 32], [160, 160], [5760, 5760], [8192, 8202], [8239, 8239], [8287, 8287], [12288, 12288]], "Po": [[33, 35], [37, 39], [42, 42], [44, 44], [46, 47], [58, 59], [63, 64], [92, 92], [161, 161], [167, 167], [182, 183], [191, 191], [894, 894], [903, 903], [1370, 1375], [1417, 1417], [1472, 1472], [1475, 1475], [1478, 1478], [1523, 1524], [1545, 1546], [1548, 1549], [1563, 1563], [1565, 1567], [1642, 1645], [1748, 1748], [1792, 1805], [2039, 2041], [2096, 2110], [2142, 2142], [2404, 2405], [2416, 2416], [2557, 2557], [2678, 2678], [2800, 2800], [3191, 3191], [3204, 3204], [3572, 3572], [3663, 3663], [3674, 3675], [3844, 3858], [3860, 3860], [3973, 3973], [4048, 4052], [4057, 4058], [4170, 4175], [4347, 4347], [4960, 4968], [5742, 5742], [5867, 5869], [5941, 5942], [6100, 6102], [6104, 6106], [6144, 6149], [6151, 6154], [6468, 6469], [6686, 6687], [6816, 6822], [6824, 6829], [7002, 7008], [7037, 7038], [7164, 7167], [7227, 7231], [7294, 7295], [7360, 7367], [7379, 7379], [8214, 8215], [8224, 8231], [8240, 8248], [8251, 8254], [8257, 8259], [8263, 8273], [8275, 8275], [8277, 8286], [11513, 11516], [11518, 11519], [11632, 11632], [11776, 11777], [11782, 11784], [11787, 11787], [11790, 11798], [11800, 11801], [11803, 11803], [11806, 11807], [11818, 11822], [11824, 11833], [11836, 11839], [11841, 11841], [11843, 11855], [11858, 11860], [12289, 12291], [12349, 12349], [12539, 12539], [42238, 42239], [42509, 42511], [42611, 42611], [42622, 42622], [42738, 42743], [43124, 43127], [43214, 43215], [43256, 43258], [43260, 43260], [43310, 43311], [43359, 43359], [43457, 43469], [43486, 43487], [43612, 43615], [43742, 43743], [43760, 43761], [44011, 44011], [65040, 65046], [65049, 65049], [65072, 65072], [65093, 65094], [65097, 65100], [65104, 65106], [65108, 65111], [65119, 65121], [65128, 65128], [65130, 65131], [65281, 65283], [65285, 65287], [65290, 65290], [65292, 65292], [65294, 65295], [65306, 65307], [65311, 65312], [65340, 65340], [65377, 65377], [65380, 65381]], "Sc": [[36, 36], [162, 165], [1423, 1423], [1547, 1547], [2046, 2047], [2546, 2547], [2555, 2555], [2801, 2801], [3065, 3065], [3647, 3647], [6107, 6107], [8352, 8384], [43064, 43064], [65020, 65020], [65129, 65129], [65284, 65284], [65504, 65505], [65509, 65510]], "Ps": [[40, 40], [91, 91], [123, 123], [3898, 3898], [3900, 3900], [5787, 5787], [8218, 8218], [8222, 8222], [8261, 8261], [8317, 8317], [8333, 8333], [8968, 8968], [8970, 8970], [9001, 9001], [10088, 10088], [10090, 10090], [10092, 10092], [10094, 10094], [10096, 10096], [10098, 10098], [10100, 10100], [10181, 10181], [10214, 10214], [10216, 10216], [10218, 10218], [10220, 10220], [10222, 10222], [10627, 10627], [10629, 10629], [10631, 10631], [10633, 10633], [10635, 10635], [10637, 10637], [10639, 10639], [10641, 10641], [10643, 10643], [10645, 10645], [10647, 10647], [10712, 10712], [10714, 10714], [10748, 10748], [11810, 11810], [11812, 11812], [11814, 11814], [11816, 11816], [11842, 11842], [11861, 11861], [11863, 11863], [11865, 11865], [11867, 11867], [12296, 12296], [12298, 12298], [12300, 12300], [12302, 12302], [12304, 12304], [12308, 12308], [12310, 12310], [12312, 12312], [12314, 12314], [12317, 12317], [64831, 64831], [65047, 65047], [65077, 65077], [65079, 65079], [65081, 65081], [65083, 65083], [65085, 65085], [65087, 65087], [65089, 65089], [65091, 65091], [65095, 65095], [65113, 65113], [65115, 65115], [65117, 65117], [65288, 65288], [65339, 65339], [65371, 65371], [65375, 65375], [65378, 65378]], "Pe": [[41, 41], [93, 93], [125, 125], [3899, 3899], [3901, 3901], [5788, 5788], [8262, 8262], [8318, 8318], [8334, 8334], [8969, 8969], [8971, 8971], [9002, 9002], [10089, 10089], [10091, 10091], [10093, 10093], [10095, 10095], [10097, 10097], [10099, 10099], [10101, 10101], [10182, 10182], [10215, 10215], [10217, 10217], [10219, 10219], [10221, 10221], [10223, 10223], [10628, 10628], [10630, 10630], [10632, 10632], [10634, 10634], [10636, 10636], [10638, 10638], [10640, 10640], [10642, 10642], [10644, 10644], [10646, 10646], [10648, 10648], [10713, 10713], [10715, 10715], [10749, 10749], [11811, 11811], [11813, 11813], [11815, 11815], [11817, 11817], [11862, 11862], [11864, 11864], [11866, 11866], [11868, 11868], [12297, 12297], [12299, 12299], [12301, 12301], [12303, 12303], [12305, 12305], [12309, 12309], [12311, 12311], [12313, 12313], [12315, 12315], [12318, 12319], [64830, 64830], [65048, 65048], [65078, 65078], [65080, 65080], [65082, 65082], [65084, 65084], [65086, 65086], [65088, 65088], [65090, 65090], [65092, 65092], [65096, 65096], [65114, 65114], [65116, 65116], [65118, 65118], [65289, 65289], [65341, 65341], [65373, 65373], [65376, 65376], [65379, 65379]], "Sm": [[43, 43], [60, 62], [124, 124], [126, 126], [172, 172], [177, 177], [215, 215], [247, 247], [1014, 1014], [1542, 1544], [8260, 8260], [8274, 8274], [8314, 8316], [8330, 8332], [8472, 8472], [8512, 8516], [8523, 8523], [8592, 8596], [8602, 8603], [8608, 8608], [8611, 8611], [8614, 8614], [8622, 8622], [8654, 8655], [8658, 8658], [8660, 8660], [8692, 8959], [8992, 8993], [9084, 9084], [9115, 9139], [9180, 9185], [9655, 9655], [9665, 9665], [9720, 9727], [9839, 9839], [10176, 10180], [10183, 10213], [10224, 10239], [10496, 10626], [10649, 10711], [10716, 10747], [10750, 11007], [11056, 11076], [11079, 11084], [64297, 64297], [65122, 65122], [65124, 65126], [65291, 65291], [65308, 65310], [65372, 65372], [65374, 65374], [65506, 65506], [65513, 65516]], "Pd": [[45, 45], [1418, 1418], [1470, 1470], [5120, 5120], [6150, 6150], [8208, 8213], [11799, 11799], [11802, 11802], [11834, 11835], [11840, 11840], [11869, 11869], [12316, 12316], [12336, 12336], [12448, 12448], [65073, 65074], [65112, 65112], [65123, 65123], [65293, 65293]], "Nd": [[48, 57], [1632, 1641], [1776, 1785], [1984, 1993], [2406, 2415], [2534, 2543], [2662, 2671], [2790, 2799], [2918, 2927], [3046, 3055], [3174, 3183], [3302, 3311], [3430, 3439], [3558, 3567], [3664, 3673], [3792, 3801], [3872, 3881], [4160, 4169], [4240, 4249], [6112, 6121], [6160, 6169], [6470, 6479], [6608, 6617], [6784, 6793], [6800, 6809], [6992, 7001], [7088, 7097], [7232, 7241], [7248, 7257], [42528, 42537], [43216, 43225], [43264, 43273], [43472, 43481], [43504, 43513], [43600, 43609], [44016, 44025], [65296, 65305]], "Lu": [[65, 90], [192, 214], [216, 222], [256, 256], [258, 258], [260, 260], [262, 262], [264, 264], [266, 266], [268, 268], [270, 270], [272, 272], [274, 274], [276, 276], [278, 278], [280, 280], [282, 282], [284, 284], [286, 286], [288, 288], [290, 290], [292, 292], [294, 294], [296, 296], [298, 298], [300, 300], [302, 302], [304, 304], [306, 306], [308, 308], [310, 310], [313, 313], [315, 315], [317, 317], [319, 319], [321, 321], [323, 323], [325, 325], [327, 327], [330, 330], [332, 332], [334, 334], [336, 336], [338, 338], [340, 340], [342, 342], [344, 344], [346, 346], [348, 348], [350, 350], [352, 352], [354, 354], [356, 356], [358, 358], [360, 360], [362, 362], [364, 364], [366, 366], [368, 368], [370, 370], [372, 372], [374, 374], [376, 377], [379, 379], [381, 381], [385, 386], [388, 388], [390, 391], [393, 395], [398, 401], [403, 404], [406, 408], [412, 413], [415, 416], [418, 418], [420, 420], [422, 423], [425, 425], [428, 428], [430, 431], [433, 435], [437, 437], [439, 440], [444, 444], [452, 452], [455, 455], [458, 458], [461, 461], [463, 463], [465, 465], [467, 467], [469, 469], [471, 471], [473, 473], [475, 475], [478, 478], [480, 480], [482, 482], [484, 484], [486, 486], [488, 488], [490, 490], [492, 492], [494, 494], [497, 497], [500, 500], [502, 504], [506, 506], [508, 508], [510, 510], [512, 512], [514, 514], [516, 516], [518, 518], [520, 520], [522, 522], [524, 524], [526, 526], [528, 528], [530, 530], [532, 532], [534, 534], [536, 536], [538, 538], [540, 540], [542, 542], [544, 544], [546, 546], [548, 548], [550, 550], [552, 552], [554, 554], [556, 556], [558, 558], [560, 560], [562, 562], [570, 571], [573, 574], [577, 577], [579, 582], [584, 584], [586, 586], [588, 588], [590, 590], [880, 880], [882, 882], [886, 886], [895, 895], [902, 902], [904, 906], [908, 908], [910, 911], [913, 929], [931, 939], [975, 975], [978, 980], [984, 984], [986, 986], [988, 988], [990, 990], [992, 992], [994, 994], [996, 996], [998, 998], [1e3, 1e3], [1002, 1002], [1004, 1004], [1006, 1006], [1012, 1012], [1015, 1015], [1017, 1018], [1021, 1071], [1120, 1120], [1122, 1122], [1124, 1124], [1126, 1126], [1128, 1128], [1130, 1130], [1132, 1132], [1134, 1134], [1136, 1136], [1138, 1138], [1140, 1140], [1142, 1142], [1144, 1144], [1146, 1146], [1148, 1148], [1150, 1150], [1152, 1152], [1162, 1162], [1164, 1164], [1166, 1166], [1168, 1168], [1170, 1170], [1172, 1172], [1174, 1174], [1176, 1176], [1178, 1178], [1180, 1180], [1182, 1182], [1184, 1184], [1186, 1186], [1188, 1188], [1190, 1190], [1192, 1192], [1194, 1194], [1196, 1196], [1198, 1198], [1200, 1200], [1202, 1202], [1204, 1204], [1206, 1206], [1208, 1208], [1210, 1210], [1212, 1212], [1214, 1214], [1216, 1217], [1219, 1219], [1221, 1221], [1223, 1223], [1225, 1225], [1227, 1227], [1229, 1229], [1232, 1232], [1234, 1234], [1236, 1236], [1238, 1238], [1240, 1240], [1242, 1242], [1244, 1244], [1246, 1246], [1248, 1248], [1250, 1250], [1252, 1252], [1254, 1254], [1256, 1256], [1258, 1258], [1260, 1260], [1262, 1262], [1264, 1264], [1266, 1266], [1268, 1268], [1270, 1270], [1272, 1272], [1274, 1274], [1276, 1276], [1278, 1278], [1280, 1280], [1282, 1282], [1284, 1284], [1286, 1286], [1288, 1288], [1290, 1290], [1292, 1292], [1294, 1294], [1296, 1296], [1298, 1298], [1300, 1300], [1302, 1302], [1304, 1304], [1306, 1306], [1308, 1308], [1310, 1310], [1312, 1312], [1314, 1314], [1316, 1316], [1318, 1318], [1320, 1320], [1322, 1322], [1324, 1324], [1326, 1326], [1329, 1366], [4256, 4293], [4295, 4295], [4301, 4301], [5024, 5109], [7312, 7354], [7357, 7359], [7680, 7680], [7682, 7682], [7684, 7684], [7686, 7686], [7688, 7688], [7690, 7690], [7692, 7692], [7694, 7694], [7696, 7696], [7698, 7698], [7700, 7700], [7702, 7702], [7704, 7704], [7706, 7706], [7708, 7708], [7710, 7710], [7712, 7712], [7714, 7714], [7716, 7716], [7718, 7718], [7720, 7720], [7722, 7722], [7724, 7724], [7726, 7726], [7728, 7728], [7730, 7730], [7732, 7732], [7734, 7734], [7736, 7736], [7738, 7738], [7740, 7740], [7742, 7742], [7744, 7744], [7746, 7746], [7748, 7748], [7750, 7750], [7752, 7752], [7754, 7754], [7756, 7756], [7758, 7758], [7760, 7760], [7762, 7762], [7764, 7764], [7766, 7766], [7768, 7768], [7770, 7770], [7772, 7772], [7774, 7774], [7776, 7776], [7778, 7778], [7780, 7780], [7782, 7782], [7784, 7784], [7786, 7786], [7788, 7788], [7790, 7790], [7792, 7792], [7794, 7794], [7796, 7796], [7798, 7798], [7800, 7800], [7802, 7802], [7804, 7804], [7806, 7806], [7808, 7808], [7810, 7810], [7812, 7812], [7814, 7814], [7816, 7816], [7818, 7818], [7820, 7820], [7822, 7822], [7824, 7824], [7826, 7826], [7828, 7828], [7838, 7838], [7840, 7840], [7842, 7842], [7844, 7844], [7846, 7846], [7848, 7848], [7850, 7850], [7852, 7852], [7854, 7854], [7856, 7856], [7858, 7858], [7860, 7860], [7862, 7862], [7864, 7864], [7866, 7866], [7868, 7868], [7870, 7870], [7872, 7872], [7874, 7874], [7876, 7876], [7878, 7878], [7880, 7880], [7882, 7882], [7884, 7884], [7886, 7886], [7888, 7888], [7890, 7890], [7892, 7892], [7894, 7894], [7896, 7896], [7898, 7898], [7900, 7900], [7902, 7902], [7904, 7904], [7906, 7906], [7908, 7908], [7910, 7910], [7912, 7912], [7914, 7914], [7916, 7916], [7918, 7918], [7920, 7920], [7922, 7922], [7924, 7924], [7926, 7926], [7928, 7928], [7930, 7930], [7932, 7932], [7934, 7934], [7944, 7951], [7960, 7965], [7976, 7983], [7992, 7999], [8008, 8013], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8031], [8040, 8047], [8120, 8123], [8136, 8139], [8152, 8155], [8168, 8172], [8184, 8187], [8450, 8450], [8455, 8455], [8459, 8461], [8464, 8466], [8469, 8469], [8473, 8477], [8484, 8484], [8486, 8486], [8488, 8488], [8490, 8493], [8496, 8499], [8510, 8511], [8517, 8517], [8579, 8579], [11264, 11311], [11360, 11360], [11362, 11364], [11367, 11367], [11369, 11369], [11371, 11371], [11373, 11376], [11378, 11378], [11381, 11381], [11390, 11392], [11394, 11394], [11396, 11396], [11398, 11398], [11400, 11400], [11402, 11402], [11404, 11404], [11406, 11406], [11408, 11408], [11410, 11410], [11412, 11412], [11414, 11414], [11416, 11416], [11418, 11418], [11420, 11420], [11422, 11422], [11424, 11424], [11426, 11426], [11428, 11428], [11430, 11430], [11432, 11432], [11434, 11434], [11436, 11436], [11438, 11438], [11440, 11440], [11442, 11442], [11444, 11444], [11446, 11446], [11448, 11448], [11450, 11450], [11452, 11452], [11454, 11454], [11456, 11456], [11458, 11458], [11460, 11460], [11462, 11462], [11464, 11464], [11466, 11466], [11468, 11468], [11470, 11470], [11472, 11472], [11474, 11474], [11476, 11476], [11478, 11478], [11480, 11480], [11482, 11482], [11484, 11484], [11486, 11486], [11488, 11488], [11490, 11490], [11499, 11499], [11501, 11501], [11506, 11506], [42560, 42560], [42562, 42562], [42564, 42564], [42566, 42566], [42568, 42568], [42570, 42570], [42572, 42572], [42574, 42574], [42576, 42576], [42578, 42578], [42580, 42580], [42582, 42582], [42584, 42584], [42586, 42586], [42588, 42588], [42590, 42590], [42592, 42592], [42594, 42594], [42596, 42596], [42598, 42598], [42600, 42600], [42602, 42602], [42604, 42604], [42624, 42624], [42626, 42626], [42628, 42628], [42630, 42630], [42632, 42632], [42634, 42634], [42636, 42636], [42638, 42638], [42640, 42640], [42642, 42642], [42644, 42644], [42646, 42646], [42648, 42648], [42650, 42650], [42786, 42786], [42788, 42788], [42790, 42790], [42792, 42792], [42794, 42794], [42796, 42796], [42798, 42798], [42802, 42802], [42804, 42804], [42806, 42806], [42808, 42808], [42810, 42810], [42812, 42812], [42814, 42814], [42816, 42816], [42818, 42818], [42820, 42820], [42822, 42822], [42824, 42824], [42826, 42826], [42828, 42828], [42830, 42830], [42832, 42832], [42834, 42834], [42836, 42836], [42838, 42838], [42840, 42840], [42842, 42842], [42844, 42844], [42846, 42846], [42848, 42848], [42850, 42850], [42852, 42852], [42854, 42854], [42856, 42856], [42858, 42858], [42860, 42860], [42862, 42862], [42873, 42873], [42875, 42875], [42877, 42878], [42880, 42880], [42882, 42882], [42884, 42884], [42886, 42886], [42891, 42891], [42893, 42893], [42896, 42896], [42898, 42898], [42902, 42902], [42904, 42904], [42906, 42906], [42908, 42908], [42910, 42910], [42912, 42912], [42914, 42914], [42916, 42916], [42918, 42918], [42920, 42920], [42922, 42926], [42928, 42932], [42934, 42934], [42936, 42936], [42938, 42938], [42940, 42940], [42942, 42942], [42944, 42944], [42946, 42946], [42948, 42951], [42953, 42953], [42960, 42960], [42966, 42966], [42968, 42968], [42997, 42997], [65313, 65338]], "Sk": [[94, 94], [96, 96], [168, 168], [175, 175], [180, 180], [184, 184], [706, 709], [722, 735], [741, 747], [749, 749], [751, 767], [885, 885], [900, 901], [2184, 2184], [8125, 8125], [8127, 8129], [8141, 8143], [8157, 8159], [8173, 8175], [8189, 8190], [12443, 12444], [42752, 42774], [42784, 42785], [42889, 42890], [43867, 43867], [43882, 43883], [64434, 64450], [65342, 65342], [65344, 65344], [65507, 65507]], "Pc": [[95, 95], [8255, 8256], [8276, 8276], [65075, 65076], [65101, 65103], [65343, 65343]], "Ll": [[97, 122], [181, 181], [223, 246], [248, 255], [257, 257], [259, 259], [261, 261], [263, 263], [265, 265], [267, 267], [269, 269], [271, 271], [273, 273], [275, 275], [277, 277], [279, 279], [281, 281], [283, 283], [285, 285], [287, 287], [289, 289], [291, 291], [293, 293], [295, 295], [297, 297], [299, 299], [301, 301], [303, 303], [305, 305], [307, 307], [309, 309], [311, 312], [314, 314], [316, 316], [318, 318], [320, 320], [322, 322], [324, 324], [326, 326], [328, 329], [331, 331], [333, 333], [335, 335], [337, 337], [339, 339], [341, 341], [343, 343], [345, 345], [347, 347], [349, 349], [351, 351], [353, 353], [355, 355], [357, 357], [359, 359], [361, 361], [363, 363], [365, 365], [367, 367], [369, 369], [371, 371], [373, 373], [375, 375], [378, 378], [380, 380], [382, 384], [387, 387], [389, 389], [392, 392], [396, 397], [402, 402], [405, 405], [409, 411], [414, 414], [417, 417], [419, 419], [421, 421], [424, 424], [426, 427], [429, 429], [432, 432], [436, 436], [438, 438], [441, 442], [445, 447], [454, 454], [457, 457], [460, 460], [462, 462], [464, 464], [466, 466], [468, 468], [470, 470], [472, 472], [474, 474], [476, 477], [479, 479], [481, 481], [483, 483], [485, 485], [487, 487], [489, 489], [491, 491], [493, 493], [495, 496], [499, 499], [501, 501], [505, 505], [507, 507], [509, 509], [511, 511], [513, 513], [515, 515], [517, 517], [519, 519], [521, 521], [523, 523], [525, 525], [527, 527], [529, 529], [531, 531], [533, 533], [535, 535], [537, 537], [539, 539], [541, 541], [543, 543], [545, 545], [547, 547], [549, 549], [551, 551], [553, 553], [555, 555], [557, 557], [559, 559], [561, 561], [563, 569], [572, 572], [575, 576], [578, 578], [583, 583], [585, 585], [587, 587], [589, 589], [591, 659], [661, 687], [881, 881], [883, 883], [887, 887], [891, 893], [912, 912], [940, 974], [976, 977], [981, 983], [985, 985], [987, 987], [989, 989], [991, 991], [993, 993], [995, 995], [997, 997], [999, 999], [1001, 1001], [1003, 1003], [1005, 1005], [1007, 1011], [1013, 1013], [1016, 1016], [1019, 1020], [1072, 1119], [1121, 1121], [1123, 1123], [1125, 1125], [1127, 1127], [1129, 1129], [1131, 1131], [1133, 1133], [1135, 1135], [1137, 1137], [1139, 1139], [1141, 1141], [1143, 1143], [1145, 1145], [1147, 1147], [1149, 1149], [1151, 1151], [1153, 1153], [1163, 1163], [1165, 1165], [1167, 1167], [1169, 1169], [1171, 1171], [1173, 1173], [1175, 1175], [1177, 1177], [1179, 1179], [1181, 1181], [1183, 1183], [1185, 1185], [1187, 1187], [1189, 1189], [1191, 1191], [1193, 1193], [1195, 1195], [1197, 1197], [1199, 1199], [1201, 1201], [1203, 1203], [1205, 1205], [1207, 1207], [1209, 1209], [1211, 1211], [1213, 1213], [1215, 1215], [1218, 1218], [1220, 1220], [1222, 1222], [1224, 1224], [1226, 1226], [1228, 1228], [1230, 1231], [1233, 1233], [1235, 1235], [1237, 1237], [1239, 1239], [1241, 1241], [1243, 1243], [1245, 1245], [1247, 1247], [1249, 1249], [1251, 1251], [1253, 1253], [1255, 1255], [1257, 1257], [1259, 1259], [1261, 1261], [1263, 1263], [1265, 1265], [1267, 1267], [1269, 1269], [1271, 1271], [1273, 1273], [1275, 1275], [1277, 1277], [1279, 1279], [1281, 1281], [1283, 1283], [1285, 1285], [1287, 1287], [1289, 1289], [1291, 1291], [1293, 1293], [1295, 1295], [1297, 1297], [1299, 1299], [1301, 1301], [1303, 1303], [1305, 1305], [1307, 1307], [1309, 1309], [1311, 1311], [1313, 1313], [1315, 1315], [1317, 1317], [1319, 1319], [1321, 1321], [1323, 1323], [1325, 1325], [1327, 1327], [1376, 1416], [4304, 4346], [4349, 4351], [5112, 5117], [7296, 7304], [7424, 7467], [7531, 7543], [7545, 7578], [7681, 7681], [7683, 7683], [7685, 7685], [7687, 7687], [7689, 7689], [7691, 7691], [7693, 7693], [7695, 7695], [7697, 7697], [7699, 7699], [7701, 7701], [7703, 7703], [7705, 7705], [7707, 7707], [7709, 7709], [7711, 7711], [7713, 7713], [7715, 7715], [7717, 7717], [7719, 7719], [7721, 7721], [7723, 7723], [7725, 7725], [7727, 7727], [7729, 7729], [7731, 7731], [7733, 7733], [7735, 7735], [7737, 7737], [7739, 7739], [7741, 7741], [7743, 7743], [7745, 7745], [7747, 7747], [7749, 7749], [7751, 7751], [7753, 7753], [7755, 7755], [7757, 7757], [7759, 7759], [7761, 7761], [7763, 7763], [7765, 7765], [7767, 7767], [7769, 7769], [7771, 7771], [7773, 7773], [7775, 7775], [7777, 7777], [7779, 7779], [7781, 7781], [7783, 7783], [7785, 7785], [7787, 7787], [7789, 7789], [7791, 7791], [7793, 7793], [7795, 7795], [7797, 7797], [7799, 7799], [7801, 7801], [7803, 7803], [7805, 7805], [7807, 7807], [7809, 7809], [7811, 7811], [7813, 7813], [7815, 7815], [7817, 7817], [7819, 7819], [7821, 7821], [7823, 7823], [7825, 7825], [7827, 7827], [7829, 7837], [7839, 7839], [7841, 7841], [7843, 7843], [7845, 7845], [7847, 7847], [7849, 7849], [7851, 7851], [7853, 7853], [7855, 7855], [7857, 7857], [7859, 7859], [7861, 7861], [7863, 7863], [7865, 7865], [7867, 7867], [7869, 7869], [7871, 7871], [7873, 7873], [7875, 7875], [7877, 7877], [7879, 7879], [7881, 7881], [7883, 7883], [7885, 7885], [7887, 7887], [7889, 7889], [7891, 7891], [7893, 7893], [7895, 7895], [7897, 7897], [7899, 7899], [7901, 7901], [7903, 7903], [7905, 7905], [7907, 7907], [7909, 7909], [7911, 7911], [7913, 7913], [7915, 7915], [7917, 7917], [7919, 7919], [7921, 7921], [7923, 7923], [7925, 7925], [7927, 7927], [7929, 7929], [7931, 7931], [7933, 7933], [7935, 7943], [7952, 7957], [7968, 7975], [7984, 7991], [8e3, 8005], [8016, 8023], [8032, 8039], [8048, 8061], [8064, 8071], [8080, 8087], [8096, 8103], [8112, 8116], [8118, 8119], [8126, 8126], [8130, 8132], [8134, 8135], [8144, 8147], [8150, 8151], [8160, 8167], [8178, 8180], [8182, 8183], [8458, 8458], [8462, 8463], [8467, 8467], [8495, 8495], [8500, 8500], [8505, 8505], [8508, 8509], [8518, 8521], [8526, 8526], [8580, 8580], [11312, 11359], [11361, 11361], [11365, 11366], [11368, 11368], [11370, 11370], [11372, 11372], [11377, 11377], [11379, 11380], [11382, 11387], [11393, 11393], [11395, 11395], [11397, 11397], [11399, 11399], [11401, 11401], [11403, 11403], [11405, 11405], [11407, 11407], [11409, 11409], [11411, 11411], [11413, 11413], [11415, 11415], [11417, 11417], [11419, 11419], [11421, 11421], [11423, 11423], [11425, 11425], [11427, 11427], [11429, 11429], [11431, 11431], [11433, 11433], [11435, 11435], [11437, 11437], [11439, 11439], [11441, 11441], [11443, 11443], [11445, 11445], [11447, 11447], [11449, 11449], [11451, 11451], [11453, 11453], [11455, 11455], [11457, 11457], [11459, 11459], [11461, 11461], [11463, 11463], [11465, 11465], [11467, 11467], [11469, 11469], [11471, 11471], [11473, 11473], [11475, 11475], [11477, 11477], [11479, 11479], [11481, 11481], [11483, 11483], [11485, 11485], [11487, 11487], [11489, 11489], [11491, 11492], [11500, 11500], [11502, 11502], [11507, 11507], [11520, 11557], [11559, 11559], [11565, 11565], [42561, 42561], [42563, 42563], [42565, 42565], [42567, 42567], [42569, 42569], [42571, 42571], [42573, 42573], [42575, 42575], [42577, 42577], [42579, 42579], [42581, 42581], [42583, 42583], [42585, 42585], [42587, 42587], [42589, 42589], [42591, 42591], [42593, 42593], [42595, 42595], [42597, 42597], [42599, 42599], [42601, 42601], [42603, 42603], [42605, 42605], [42625, 42625], [42627, 42627], [42629, 42629], [42631, 42631], [42633, 42633], [42635, 42635], [42637, 42637], [42639, 42639], [42641, 42641], [42643, 42643], [42645, 42645], [42647, 42647], [42649, 42649], [42651, 42651], [42787, 42787], [42789, 42789], [42791, 42791], [42793, 42793], [42795, 42795], [42797, 42797], [42799, 42801], [42803, 42803], [42805, 42805], [42807, 42807], [42809, 42809], [42811, 42811], [42813, 42813], [42815, 42815], [42817, 42817], [42819, 42819], [42821, 42821], [42823, 42823], [42825, 42825], [42827, 42827], [42829, 42829], [42831, 42831], [42833, 42833], [42835, 42835], [42837, 42837], [42839, 42839], [42841, 42841], [42843, 42843], [42845, 42845], [42847, 42847], [42849, 42849], [42851, 42851], [42853, 42853], [42855, 42855], [42857, 42857], [42859, 42859], [42861, 42861], [42863, 42863], [42865, 42872], [42874, 42874], [42876, 42876], [42879, 42879], [42881, 42881], [42883, 42883], [42885, 42885], [42887, 42887], [42892, 42892], [42894, 42894], [42897, 42897], [42899, 42901], [42903, 42903], [42905, 42905], [42907, 42907], [42909, 42909], [42911, 42911], [42913, 42913], [42915, 42915], [42917, 42917], [42919, 42919], [42921, 42921], [42927, 42927], [42933, 42933], [42935, 42935], [42937, 42937], [42939, 42939], [42941, 42941], [42943, 42943], [42945, 42945], [42947, 42947], [42952, 42952], [42954, 42954], [42961, 42961], [42963, 42963], [42965, 42965], [42967, 42967], [42969, 42969], [42998, 42998], [43002, 43002], [43824, 43866], [43872, 43880], [43888, 43967], [64256, 64262], [64275, 64279], [65345, 65370]], "So": [[166, 166], [169, 169], [174, 174], [176, 176], [1154, 1154], [1421, 1422], [1550, 1551], [1758, 1758], [1769, 1769], [1789, 1790], [2038, 2038], [2554, 2554], [2928, 2928], [3059, 3064], [3066, 3066], [3199, 3199], [3407, 3407], [3449, 3449], [3841, 3843], [3859, 3859], [3861, 3863], [3866, 3871], [3892, 3892], [3894, 3894], [3896, 3896], [4030, 4037], [4039, 4044], [4046, 4047], [4053, 4056], [4254, 4255], [5008, 5017], [5741, 5741], [6464, 6464], [6622, 6655], [7009, 7018], [7028, 7036], [8448, 8449], [8451, 8454], [8456, 8457], [8468, 8468], [8470, 8471], [8478, 8483], [8485, 8485], [8487, 8487], [8489, 8489], [8494, 8494], [8506, 8507], [8522, 8522], [8524, 8525], [8527, 8527], [8586, 8587], [8597, 8601], [8604, 8607], [8609, 8610], [8612, 8613], [8615, 8621], [8623, 8653], [8656, 8657], [8659, 8659], [8661, 8691], [8960, 8967], [8972, 8991], [8994, 9e3], [9003, 9083], [9085, 9114], [9140, 9179], [9186, 9254], [9280, 9290], [9372, 9449], [9472, 9654], [9656, 9664], [9666, 9719], [9728, 9838], [9840, 10087], [10132, 10175], [10240, 10495], [11008, 11055], [11077, 11078], [11085, 11123], [11126, 11157], [11159, 11263], [11493, 11498], [11856, 11857], [11904, 11929], [11931, 12019], [12032, 12245], [12272, 12283], [12292, 12292], [12306, 12307], [12320, 12320], [12342, 12343], [12350, 12351], [12688, 12689], [12694, 12703], [12736, 12771], [12800, 12830], [12842, 12871], [12880, 12880], [12896, 12927], [12938, 12976], [12992, 13311], [19904, 19967], [42128, 42182], [43048, 43051], [43062, 43063], [43065, 43065], [43639, 43641], [64832, 64847], [64975, 64975], [65021, 65023], [65508, 65508], [65512, 65512], [65517, 65518], [65532, 65533]], "Lo": [[170, 170], [186, 186], [443, 443], [448, 451], [660, 660], [1488, 1514], [1519, 1522], [1568, 1599], [1601, 1610], [1646, 1647], [1649, 1747], [1749, 1749], [1774, 1775], [1786, 1788], [1791, 1791], [1808, 1808], [1810, 1839], [1869, 1957], [1969, 1969], [1994, 2026], [2048, 2069], [2112, 2136], [2144, 2154], [2160, 2183], [2185, 2190], [2208, 2248], [2308, 2361], [2365, 2365], [2384, 2384], [2392, 2401], [2418, 2432], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2493, 2493], [2510, 2510], [2524, 2525], [2527, 2529], [2544, 2545], [2556, 2556], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2649, 2652], [2654, 2654], [2674, 2676], [2693, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2749, 2749], [2768, 2768], [2784, 2785], [2809, 2809], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2869, 2873], [2877, 2877], [2908, 2909], [2911, 2913], [2929, 2929], [2947, 2947], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 3001], [3024, 3024], [3077, 3084], [3086, 3088], [3090, 3112], [3114, 3129], [3133, 3133], [3160, 3162], [3165, 3165], [3168, 3169], [3200, 3200], [3205, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3261, 3261], [3293, 3294], [3296, 3297], [3313, 3314], [3332, 3340], [3342, 3344], [3346, 3386], [3389, 3389], [3406, 3406], [3412, 3414], [3423, 3425], [3450, 3455], [3461, 3478], [3482, 3505], [3507, 3515], [3517, 3517], [3520, 3526], [3585, 3632], [3634, 3635], [3648, 3653], [3713, 3714], [3716, 3716], [3718, 3722], [3724, 3747], [3749, 3749], [3751, 3760], [3762, 3763], [3773, 3773], [3776, 3780], [3804, 3807], [3840, 3840], [3904, 3911], [3913, 3948], [3976, 3980], [4096, 4138], [4159, 4159], [4176, 4181], [4186, 4189], [4193, 4193], [4197, 4198], [4206, 4208], [4213, 4225], [4238, 4238], [4352, 4680], [4682, 4685], [4688, 4694], [4696, 4696], [4698, 4701], [4704, 4744], [4746, 4749], [4752, 4784], [4786, 4789], [4792, 4798], [4800, 4800], [4802, 4805], [4808, 4822], [4824, 4880], [4882, 4885], [4888, 4954], [4992, 5007], [5121, 5740], [5743, 5759], [5761, 5786], [5792, 5866], [5873, 5880], [5888, 5905], [5919, 5937], [5952, 5969], [5984, 5996], [5998, 6e3], [6016, 6067], [6108, 6108], [6176, 6210], [6212, 6264], [6272, 6276], [6279, 6312], [6314, 6314], [6320, 6389], [6400, 6430], [6480, 6509], [6512, 6516], [6528, 6571], [6576, 6601], [6656, 6678], [6688, 6740], [6917, 6963], [6981, 6988], [7043, 7072], [7086, 7087], [7098, 7141], [7168, 7203], [7245, 7247], [7258, 7287], [7401, 7404], [7406, 7411], [7413, 7414], [7418, 7418], [8501, 8504], [11568, 11623], [11648, 11670], [11680, 11686], [11688, 11694], [11696, 11702], [11704, 11710], [11712, 11718], [11720, 11726], [11728, 11734], [11736, 11742], [12294, 12294], [12348, 12348], [12353, 12438], [12447, 12447], [12449, 12538], [12543, 12543], [12549, 12591], [12593, 12686], [12704, 12735], [12784, 12799], [13312, 19903], [19968, 40980], [40982, 42124], [42192, 42231], [42240, 42507], [42512, 42527], [42538, 42539], [42606, 42606], [42656, 42725], [42895, 42895], [42999, 42999], [43003, 43009], [43011, 43013], [43015, 43018], [43020, 43042], [43072, 43123], [43138, 43187], [43250, 43255], [43259, 43259], [43261, 43262], [43274, 43301], [43312, 43334], [43360, 43388], [43396, 43442], [43488, 43492], [43495, 43503], [43514, 43518], [43520, 43560], [43584, 43586], [43588, 43595], [43616, 43631], [43633, 43638], [43642, 43642], [43646, 43695], [43697, 43697], [43701, 43702], [43705, 43709], [43712, 43712], [43714, 43714], [43739, 43740], [43744, 43754], [43762, 43762], [43777, 43782], [43785, 43790], [43793, 43798], [43808, 43814], [43816, 43822], [43968, 44002], [44032, 55203], [55216, 55238], [55243, 55291], [63744, 64109], [64112, 64217], [64285, 64285], [64287, 64296], [64298, 64310], [64312, 64316], [64318, 64318], [64320, 64321], [64323, 64324], [64326, 64433], [64467, 64829], [64848, 64911], [64914, 64967], [65008, 65019], [65136, 65140], [65142, 65276], [65382, 65391], [65393, 65437], [65440, 65470], [65474, 65479], [65482, 65487], [65490, 65495], [65498, 65500]], "Pi": [[171, 171], [8216, 8216], [8219, 8220], [8223, 8223], [8249, 8249], [11778, 11778], [11780, 11780], [11785, 11785], [11788, 11788], [11804, 11804], [11808, 11808]], "Cf": [[173, 173], [1536, 1541], [1564, 1564], [1757, 1757], [1807, 1807], [2192, 2193], [2274, 2274], [6158, 6158], [8203, 8207], [8234, 8238], [8288, 8292], [8294, 8303], [65279, 65279], [65529, 65531]], "No": [[178, 179], [185, 185], [188, 190], [2548, 2553], [2930, 2935], [3056, 3058], [3192, 3198], [3416, 3422], [3440, 3448], [3882, 3891], [4969, 4988], [6128, 6137], [6618, 6618], [8304, 8304], [8308, 8313], [8320, 8329], [8528, 8543], [8585, 8585], [9312, 9371], [9450, 9471], [10102, 10131], [11517, 11517], [12690, 12693], [12832, 12841], [12872, 12879], [12881, 12895], [12928, 12937], [12977, 12991], [43056, 43061]], "Pf": [[187, 187], [8217, 8217], [8221, 8221], [8250, 8250], [11779, 11779], [11781, 11781], [11786, 11786], [11789, 11789], [11805, 11805], [11809, 11809]], "Lt": [[453, 453], [456, 456], [459, 459], [498, 498], [8072, 8079], [8088, 8095], [8104, 8111], [8124, 8124], [8140, 8140], [8188, 8188]], "Lm": [[688, 705], [710, 721], [736, 740], [748, 748], [750, 750], [884, 884], [890, 890], [1369, 1369], [1600, 1600], [1765, 1766], [2036, 2037], [2042, 2042], [2074, 2074], [2084, 2084], [2088, 2088], [2249, 2249], [2417, 2417], [3654, 3654], [3782, 3782], [4348, 4348], [6103, 6103], [6211, 6211], [6823, 6823], [7288, 7293], [7468, 7530], [7544, 7544], [7579, 7615], [8305, 8305], [8319, 8319], [8336, 8348], [11388, 11389], [11631, 11631], [11823, 11823], [12293, 12293], [12337, 12341], [12347, 12347], [12445, 12446], [12540, 12542], [40981, 40981], [42232, 42237], [42508, 42508], [42623, 42623], [42652, 42653], [42775, 42783], [42864, 42864], [42888, 42888], [42994, 42996], [43e3, 43001], [43471, 43471], [43494, 43494], [43632, 43632], [43741, 43741], [43763, 43764], [43868, 43871], [43881, 43881], [65392, 65392], [65438, 65439]], "Mn": [[768, 879], [1155, 1159], [1425, 1469], [1471, 1471], [1473, 1474], [1476, 1477], [1479, 1479], [1552, 1562], [1611, 1631], [1648, 1648], [1750, 1756], [1759, 1764], [1767, 1768], [1770, 1773], [1809, 1809], [1840, 1866], [1958, 1968], [2027, 2035], [2045, 2045], [2070, 2073], [2075, 2083], [2085, 2087], [2089, 2093], [2137, 2139], [2200, 2207], [2250, 2273], [2275, 2306], [2362, 2362], [2364, 2364], [2369, 2376], [2381, 2381], [2385, 2391], [2402, 2403], [2433, 2433], [2492, 2492], [2497, 2500], [2509, 2509], [2530, 2531], [2558, 2558], [2561, 2562], [2620, 2620], [2625, 2626], [2631, 2632], [2635, 2637], [2641, 2641], [2672, 2673], [2677, 2677], [2689, 2690], [2748, 2748], [2753, 2757], [2759, 2760], [2765, 2765], [2786, 2787], [2810, 2815], [2817, 2817], [2876, 2876], [2879, 2879], [2881, 2884], [2893, 2893], [2901, 2902], [2914, 2915], [2946, 2946], [3008, 3008], [3021, 3021], [3072, 3072], [3076, 3076], [3132, 3132], [3134, 3136], [3142, 3144], [3146, 3149], [3157, 3158], [3170, 3171], [3201, 3201], [3260, 3260], [3263, 3263], [3270, 3270], [3276, 3277], [3298, 3299], [3328, 3329], [3387, 3388], [3393, 3396], [3405, 3405], [3426, 3427], [3457, 3457], [3530, 3530], [3538, 3540], [3542, 3542], [3633, 3633], [3636, 3642], [3655, 3662], [3761, 3761], [3764, 3772], [3784, 3790], [3864, 3865], [3893, 3893], [3895, 3895], [3897, 3897], [3953, 3966], [3968, 3972], [3974, 3975], [3981, 3991], [3993, 4028], [4038, 4038], [4141, 4144], [4146, 4151], [4153, 4154], [4157, 4158], [4184, 4185], [4190, 4192], [4209, 4212], [4226, 4226], [4229, 4230], [4237, 4237], [4253, 4253], [4957, 4959], [5906, 5908], [5938, 5939], [5970, 5971], [6002, 6003], [6068, 6069], [6071, 6077], [6086, 6086], [6089, 6099], [6109, 6109], [6155, 6157], [6159, 6159], [6277, 6278], [6313, 6313], [6432, 6434], [6439, 6440], [6450, 6450], [6457, 6459], [6679, 6680], [6683, 6683], [6742, 6742], [6744, 6750], [6752, 6752], [6754, 6754], [6757, 6764], [6771, 6780], [6783, 6783], [6832, 6845], [6847, 6862], [6912, 6915], [6964, 6964], [6966, 6970], [6972, 6972], [6978, 6978], [7019, 7027], [7040, 7041], [7074, 7077], [7080, 7081], [7083, 7085], [7142, 7142], [7144, 7145], [7149, 7149], [7151, 7153], [7212, 7219], [7222, 7223], [7376, 7378], [7380, 7392], [7394, 7400], [7405, 7405], [7412, 7412], [7416, 7417], [7616, 7679], [8400, 8412], [8417, 8417], [8421, 8432], [11503, 11505], [11647, 11647], [11744, 11775], [12330, 12333], [12441, 12442], [42607, 42607], [42612, 42621], [42654, 42655], [42736, 42737], [43010, 43010], [43014, 43014], [43019, 43019], [43045, 43046], [43052, 43052], [43204, 43205], [43232, 43249], [43263, 43263], [43302, 43309], [43335, 43345], [43392, 43394], [43443, 43443], [43446, 43449], [43452, 43453], [43493, 43493], [43561, 43566], [43569, 43570], [43573, 43574], [43587, 43587], [43596, 43596], [43644, 43644], [43696, 43696], [43698, 43700], [43703, 43704], [43710, 43711], [43713, 43713], [43756, 43757], [43766, 43766], [44005, 44005], [44008, 44008], [44013, 44013], [64286, 64286], [65024, 65039], [65056, 65071]], "Cn": [[888, 889], [896, 899], [907, 907], [909, 909], [930, 930], [1328, 1328], [1367, 1368], [1419, 1420], [1424, 1424], [1480, 1487], [1515, 1518], [1525, 1535], [1806, 1806], [1867, 1868], [1970, 1983], [2043, 2044], [2094, 2095], [2111, 2111], [2140, 2141], [2143, 2143], [2155, 2159], [2191, 2191], [2194, 2199], [2436, 2436], [2445, 2446], [2449, 2450], [2473, 2473], [2481, 2481], [2483, 2485], [2490, 2491], [2501, 2502], [2505, 2506], [2511, 2518], [2520, 2523], [2526, 2526], [2532, 2533], [2559, 2560], [2564, 2564], [2571, 2574], [2577, 2578], [2601, 2601], [2609, 2609], [2612, 2612], [2615, 2615], [2618, 2619], [2621, 2621], [2627, 2630], [2633, 2634], [2638, 2640], [2642, 2648], [2653, 2653], [2655, 2661], [2679, 2688], [2692, 2692], [2702, 2702], [2706, 2706], [2729, 2729], [2737, 2737], [2740, 2740], [2746, 2747], [2758, 2758], [2762, 2762], [2766, 2767], [2769, 2783], [2788, 2789], [2802, 2808], [2816, 2816], [2820, 2820], [2829, 2830], [2833, 2834], [2857, 2857], [2865, 2865], [2868, 2868], [2874, 2875], [2885, 2886], [2889, 2890], [2894, 2900], [2904, 2907], [2910, 2910], [2916, 2917], [2936, 2945], [2948, 2948], [2955, 2957], [2961, 2961], [2966, 2968], [2971, 2971], [2973, 2973], [2976, 2978], [2981, 2983], [2987, 2989], [3002, 3005], [3011, 3013], [3017, 3017], [3022, 3023], [3025, 3030], [3032, 3045], [3067, 3071], [3085, 3085], [3089, 3089], [3113, 3113], [3130, 3131], [3141, 3141], [3145, 3145], [3150, 3156], [3159, 3159], [3163, 3164], [3166, 3167], [3172, 3173], [3184, 3190], [3213, 3213], [3217, 3217], [3241, 3241], [3252, 3252], [3258, 3259], [3269, 3269], [3273, 3273], [3278, 3284], [3287, 3292], [3295, 3295], [3300, 3301], [3312, 3312], [3316, 3327], [3341, 3341], [3345, 3345], [3397, 3397], [3401, 3401], [3408, 3411], [3428, 3429], [3456, 3456], [3460, 3460], [3479, 3481], [3506, 3506], [3516, 3516], [3518, 3519], [3527, 3529], [3531, 3534], [3541, 3541], [3543, 3543], [3552, 3557], [3568, 3569], [3573, 3584], [3643, 3646], [3676, 3712], [3715, 3715], [3717, 3717], [3723, 3723], [3748, 3748], [3750, 3750], [3774, 3775], [3781, 3781], [3783, 3783], [3791, 3791], [3802, 3803], [3808, 3839], [3912, 3912], [3949, 3952], [3992, 3992], [4029, 4029], [4045, 4045], [4059, 4095], [4294, 4294], [4296, 4300], [4302, 4303], [4681, 4681], [4686, 4687], [4695, 4695], [4697, 4697], [4702, 4703], [4745, 4745], [4750, 4751], [4785, 4785], [4790, 4791], [4799, 4799], [4801, 4801], [4806, 4807], [4823, 4823], [4881, 4881], [4886, 4887], [4955, 4956], [4989, 4991], [5018, 5023], [5110, 5111], [5118, 5119], [5789, 5791], [5881, 5887], [5910, 5918], [5943, 5951], [5972, 5983], [5997, 5997], [6001, 6001], [6004, 6015], [6110, 6111], [6122, 6127], [6138, 6143], [6170, 6175], [6265, 6271], [6315, 6319], [6390, 6399], [6431, 6431], [6444, 6447], [6460, 6463], [6465, 6467], [6510, 6511], [6517, 6527], [6572, 6575], [6602, 6607], [6619, 6621], [6684, 6685], [6751, 6751], [6781, 6782], [6794, 6799], [6810, 6815], [6830, 6831], [6863, 6911], [6989, 6991], [7039, 7039], [7156, 7163], [7224, 7226], [7242, 7244], [7305, 7311], [7355, 7356], [7368, 7375], [7419, 7423], [7958, 7959], [7966, 7967], [8006, 8007], [8014, 8015], [8024, 8024], [8026, 8026], [8028, 8028], [8030, 8030], [8062, 8063], [8117, 8117], [8133, 8133], [8148, 8149], [8156, 8156], [8176, 8177], [8181, 8181], [8191, 8191], [8293, 8293], [8306, 8307], [8335, 8335], [8349, 8351], [8385, 8399], [8433, 8447], [8588, 8591], [9255, 9279], [9291, 9311], [11124, 11125], [11158, 11158], [11508, 11512], [11558, 11558], [11560, 11564], [11566, 11567], [11624, 11630], [11633, 11646], [11671, 11679], [11687, 11687], [11695, 11695], [11703, 11703], [11711, 11711], [11719, 11719], [11727, 11727], [11735, 11735], [11743, 11743], [11870, 11903], [11930, 11930], [12020, 12031], [12246, 12271], [12284, 12287], [12352, 12352], [12439, 12440], [12544, 12548], [12592, 12592], [12687, 12687], [12772, 12783], [12831, 12831], [42125, 42127], [42183, 42191], [42540, 42559], [42744, 42751], [42955, 42959], [42962, 42962], [42964, 42964], [42970, 42993], [43053, 43055], [43066, 43071], [43128, 43135], [43206, 43213], [43226, 43231], [43348, 43358], [43389, 43391], [43470, 43470], [43482, 43485], [43519, 43519], [43575, 43583], [43598, 43599], [43610, 43611], [43715, 43738], [43767, 43776], [43783, 43784], [43791, 43792], [43799, 43807], [43815, 43815], [43823, 43823], [43884, 43887], [44014, 44015], [44026, 44031], [55204, 55215], [55239, 55242], [55292, 55295], [64110, 64111], [64218, 64255], [64263, 64274], [64280, 64284], [64311, 64311], [64317, 64317], [64319, 64319], [64322, 64322], [64325, 64325], [64451, 64466], [64912, 64913], [64968, 64974], [64976, 65007], [65050, 65055], [65107, 65107], [65127, 65127], [65132, 65135], [65141, 65141], [65277, 65278], [65280, 65280], [65471, 65473], [65480, 65481], [65488, 65489], [65496, 65497], [65501, 65503], [65511, 65511], [65519, 65528], [65534, 65535]], "Me": [[1160, 1161], [6846, 6846], [8413, 8416], [8418, 8420], [42608, 42610]], "Mc": [[2307, 2307], [2363, 2363], [2366, 2368], [2377, 2380], [2382, 2383], [2434, 2435], [2494, 2496], [2503, 2504], [2507, 2508], [2519, 2519], [2563, 2563], [2622, 2624], [2691, 2691], [2750, 2752], [2761, 2761], [2763, 2764], [2818, 2819], [2878, 2878], [2880, 2880], [2887, 2888], [2891, 2892], [2903, 2903], [3006, 3007], [3009, 3010], [3014, 3016], [3018, 3020], [3031, 3031], [3073, 3075], [3137, 3140], [3202, 3203], [3262, 3262], [3264, 3268], [3271, 3272], [3274, 3275], [3285, 3286], [3315, 3315], [3330, 3331], [3390, 3392], [3398, 3400], [3402, 3404], [3415, 3415], [3458, 3459], [3535, 3537], [3544, 3551], [3570, 3571], [3902, 3903], [3967, 3967], [4139, 4140], [4145, 4145], [4152, 4152], [4155, 4156], [4182, 4183], [4194, 4196], [4199, 4205], [4227, 4228], [4231, 4236], [4239, 4239], [4250, 4252], [5909, 5909], [5940, 5940], [6070, 6070], [6078, 6085], [6087, 6088], [6435, 6438], [6441, 6443], [6448, 6449], [6451, 6456], [6681, 6682], [6741, 6741], [6743, 6743], [6753, 6753], [6755, 6756], [6765, 6770], [6916, 6916], [6965, 6965], [6971, 6971], [6973, 6977], [6979, 6980], [7042, 7042], [7073, 7073], [7078, 7079], [7082, 7082], [7143, 7143], [7146, 7148], [7150, 7150], [7154, 7155], [7204, 7211], [7220, 7221], [7393, 7393], [7415, 7415], [12334, 12335], [43043, 43044], [43047, 43047], [43136, 43137], [43188, 43203], [43346, 43347], [43395, 43395], [43444, 43445], [43450, 43451], [43454, 43456], [43567, 43568], [43571, 43572], [43597, 43597], [43643, 43643], [43645, 43645], [43755, 43755], [43758, 43759], [43765, 43765], [44003, 44004], [44006, 44007], [44009, 44010], [44012, 44012]], "Nl": [[5870, 5872], [8544, 8578], [8581, 8584], [12295, 12295], [12321, 12329], [12344, 12346], [42726, 42735]], "Zl": [[8232, 8232]], "Zp": [[8233, 8233]], "Cs": [[55296, 57343]], "Co": [[57344, 63743]] };

// dist/core/native-regex-data.js
var nativeRegexBlocks = { "IsAlphabeticPresentationForms": [[64256, 64335]], "IsArabic": [[1536, 1791]], "IsArabicPresentationForms-A": [[64336, 65023]], "IsArabicPresentationForms-B": [[65136, 65279]], "IsArmenian": [[1328, 1423]], "IsArrows": [[8592, 8703]], "IsBasicLatin": [[0, 127]], "IsBengali": [[2432, 2559]], "IsBlockElements": [[9600, 9631]], "IsBopomofo": [[12544, 12591]], "IsBopomofoExtended": [[12704, 12735]], "IsBoxDrawing": [[9472, 9599]], "IsBraillePatterns": [[10240, 10495]], "IsBuhid": [[5952, 5983]], "IsCJKCompatibility": [[13056, 13311]], "IsCJKCompatibilityForms": [[65072, 65103]], "IsCJKCompatibilityIdeographs": [[63744, 64255]], "IsCJKRadicalsSupplement": [[11904, 12031]], "IsCJKSymbolsandPunctuation": [[12288, 12351]], "IsCJKUnifiedIdeographs": [[19968, 40959]], "IsCJKUnifiedIdeographsExtensionA": [[13312, 19903]], "IsCherokee": [[5024, 5119]], "IsCombiningDiacriticalMarks": [[768, 879]], "IsCombiningDiacriticalMarksforSymbols": [[8400, 8447]], "IsCombiningHalfMarks": [[65056, 65071]], "IsCombiningMarksforSymbols": [[8400, 8447]], "IsControlPictures": [[9216, 9279]], "IsCurrencySymbols": [[8352, 8399]], "IsCyrillic": [[1024, 1279]], "IsCyrillicSupplement": [[1280, 1327]], "IsDevanagari": [[2304, 2431]], "IsDingbats": [[9984, 10175]], "IsEnclosedAlphanumerics": [[9312, 9471]], "IsEnclosedCJKLettersandMonths": [[12800, 13055]], "IsEthiopic": [[4608, 4991]], "IsGeneralPunctuation": [[8192, 8303]], "IsGeometricShapes": [[9632, 9727]], "IsGeorgian": [[4256, 4351]], "IsGreek": [[880, 1023]], "IsGreekExtended": [[7936, 8191]], "IsGreekandCoptic": [[880, 1023]], "IsGujarati": [[2688, 2815]], "IsGurmukhi": [[2560, 2687]], "IsHalfwidthandFullwidthForms": [[65280, 65519]], "IsHangulCompatibilityJamo": [[12592, 12687]], "IsHangulJamo": [[4352, 4607]], "IsHangulSyllables": [[44032, 55215]], "IsHanunoo": [[5920, 5951]], "IsHebrew": [[1424, 1535]], "IsHighPrivateUseSurrogates": [[56192, 56319]], "IsHighSurrogates": [[55296, 56191]], "IsHiragana": [[12352, 12447]], "IsIPAExtensions": [[592, 687]], "IsIdeographicDescriptionCharacters": [[12272, 12287]], "IsKanbun": [[12688, 12703]], "IsKangxiRadicals": [[12032, 12255]], "IsKannada": [[3200, 3327]], "IsKatakana": [[12448, 12543]], "IsKatakanaPhoneticExtensions": [[12784, 12799]], "IsKhmer": [[6016, 6143]], "IsKhmerSymbols": [[6624, 6655]], "IsLao": [[3712, 3839]], "IsLatin-1Supplement": [[128, 255]], "IsLatinExtended-A": [[256, 383]], "IsLatinExtended-B": [[384, 591]], "IsLatinExtendedAdditional": [[7680, 7935]], "IsLetterlikeSymbols": [[8448, 8527]], "IsLimbu": [[6400, 6479]], "IsLowSurrogates": [[56320, 57343]], "IsMalayalam": [[3328, 3455]], "IsMathematicalOperators": [[8704, 8959]], "IsMiscellaneousMathematicalSymbols-A": [[10176, 10223]], "IsMiscellaneousMathematicalSymbols-B": [[10624, 10751]], "IsMiscellaneousSymbols": [[9728, 9983]], "IsMiscellaneousSymbolsandArrows": [[11008, 11263]], "IsMiscellaneousTechnical": [[8960, 9215]], "IsMongolian": [[6144, 6319]], "IsMyanmar": [[4096, 4255]], "IsNumberForms": [[8528, 8591]], "IsOgham": [[5760, 5791]], "IsOpticalCharacterRecognition": [[9280, 9311]], "IsOriya": [[2816, 2943]], "IsPhoneticExtensions": [[7424, 7551]], "IsPrivateUse": [[57344, 63743]], "IsPrivateUseArea": [[57344, 63743]], "IsRunic": [[5792, 5887]], "IsSinhala": [[3456, 3583]], "IsSmallFormVariants": [[65104, 65135]], "IsSpacingModifierLetters": [[688, 767]], "IsSpecials": [[65520, 65535]], "IsSuperscriptsandSubscripts": [[8304, 8351]], "IsSupplementalArrows-A": [[10224, 10239]], "IsSupplementalArrows-B": [[10496, 10623]], "IsSupplementalMathematicalOperators": [[10752, 11007]], "IsSyriac": [[1792, 1871]], "IsTagalog": [[5888, 5919]], "IsTagbanwa": [[5984, 6015]], "IsTaiLe": [[6480, 6527]], "IsTamil": [[2944, 3071]], "IsTelugu": [[3072, 3199]], "IsThaana": [[1920, 1983]], "IsThai": [[3584, 3711]], "IsTibetan": [[3840, 4095]], "IsUnifiedCanadianAboriginalSyllabics": [[5120, 5759]], "IsVariationSelectors": [[65024, 65039]], "IsYiRadicals": [[42128, 42191]], "IsYiSyllables": [[40960, 42127]], "IsYijingHexagramSymbols": [[19904, 19967]], "_xmlC": [[45, 46], [48, 58], [65, 90], [95, 95], [97, 122], [183, 183], [192, 214], [216, 246], [248, 305], [308, 318], [321, 328], [330, 382], [384, 451], [461, 496], [500, 501], [506, 535], [592, 680], [699, 705], [720, 721], [768, 837], [864, 865], [902, 906], [908, 908], [910, 929], [931, 974], [976, 982], [986, 986], [988, 988], [990, 990], [992, 992], [994, 1011], [1025, 1036], [1038, 1103], [1105, 1116], [1118, 1153], [1155, 1158], [1168, 1220], [1223, 1224], [1227, 1228], [1232, 1259], [1262, 1269], [1272, 1273], [1329, 1366], [1369, 1369], [1377, 1414], [1425, 1441], [1443, 1465], [1467, 1469], [1471, 1471], [1473, 1474], [1476, 1476], [1488, 1514], [1520, 1522], [1569, 1594], [1600, 1618], [1632, 1641], [1648, 1719], [1722, 1726], [1728, 1742], [1744, 1747], [1749, 1768], [1770, 1773], [1776, 1785], [2305, 2307], [2309, 2361], [2364, 2381], [2385, 2388], [2392, 2403], [2406, 2415], [2433, 2435], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2492, 2492], [2494, 2500], [2503, 2504], [2507, 2509], [2519, 2519], [2524, 2525], [2527, 2531], [2534, 2545], [2562, 2562], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2620, 2620], [2622, 2626], [2631, 2632], [2635, 2637], [2649, 2652], [2654, 2654], [2662, 2676], [2689, 2691], [2693, 2699], [2701, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2748, 2757], [2759, 2761], [2763, 2765], [2784, 2784], [2790, 2799], [2817, 2819], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2870, 2873], [2876, 2883], [2887, 2888], [2891, 2893], [2902, 2903], [2908, 2909], [2911, 2913], [2918, 2927], [2946, 2947], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 2997], [2999, 3001], [3006, 3010], [3014, 3016], [3018, 3021], [3031, 3031], [3047, 3055], [3073, 3075], [3077, 3084], [3086, 3088], [3090, 3112], [3114, 3123], [3125, 3129], [3134, 3140], [3142, 3144], [3146, 3149], [3157, 3158], [3168, 3169], [3174, 3183], [3202, 3203], [3205, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3262, 3268], [3270, 3272], [3274, 3277], [3285, 3286], [3294, 3294], [3296, 3297], [3302, 3311], [3330, 3331], [3333, 3340], [3342, 3344], [3346, 3368], [3370, 3385], [3390, 3395], [3398, 3400], [3402, 3405], [3415, 3415], [3424, 3425], [3430, 3439], [3585, 3630], [3632, 3642], [3648, 3662], [3664, 3673], [3713, 3714], [3716, 3716], [3719, 3720], [3722, 3722], [3725, 3725], [3732, 3735], [3737, 3743], [3745, 3747], [3749, 3749], [3751, 3751], [3754, 3755], [3757, 3758], [3760, 3769], [3771, 3773], [3776, 3780], [3782, 3782], [3784, 3789], [3792, 3801], [3864, 3865], [3872, 3881], [3893, 3893], [3895, 3895], [3897, 3897], [3902, 3911], [3913, 3945], [3953, 3972], [3974, 3979], [3984, 3989], [3991, 3991], [3993, 4013], [4017, 4023], [4025, 4025], [4256, 4293], [4304, 4342], [4352, 4352], [4354, 4355], [4357, 4359], [4361, 4361], [4363, 4364], [4366, 4370], [4412, 4412], [4414, 4414], [4416, 4416], [4428, 4428], [4430, 4430], [4432, 4432], [4436, 4437], [4441, 4441], [4447, 4449], [4451, 4451], [4453, 4453], [4455, 4455], [4457, 4457], [4461, 4462], [4466, 4467], [4469, 4469], [4510, 4510], [4520, 4520], [4523, 4523], [4526, 4527], [4535, 4536], [4538, 4538], [4540, 4546], [4587, 4587], [4592, 4592], [4601, 4601], [7680, 7835], [7840, 7929], [7936, 7957], [7960, 7965], [7968, 8005], [8008, 8013], [8016, 8023], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8061], [8064, 8116], [8118, 8124], [8126, 8126], [8130, 8132], [8134, 8140], [8144, 8147], [8150, 8155], [8160, 8172], [8178, 8180], [8182, 8188], [8400, 8412], [8417, 8417], [8486, 8486], [8490, 8491], [8494, 8494], [8576, 8578], [12293, 12293], [12295, 12295], [12321, 12335], [12337, 12341], [12353, 12436], [12441, 12442], [12445, 12446], [12449, 12538], [12540, 12542], [12549, 12588], [19968, 40869], [44032, 55203]], "_xmlD": [[48, 57], [1632, 1641], [1776, 1785], [2406, 2415], [2534, 2543], [2662, 2671], [2790, 2799], [2918, 2927], [3047, 3055], [3174, 3183], [3302, 3311], [3430, 3439], [3664, 3673], [3792, 3801], [3872, 3881], [4160, 4169], [4969, 4977], [6112, 6121], [6160, 6169], [65296, 65305]], "_xmlI": [[58, 58], [65, 90], [95, 95], [97, 122], [192, 214], [216, 246], [248, 305], [308, 318], [321, 328], [330, 382], [384, 451], [461, 496], [500, 501], [506, 535], [592, 680], [699, 705], [902, 902], [904, 906], [908, 908], [910, 929], [931, 974], [976, 982], [986, 986], [988, 988], [990, 990], [992, 992], [994, 1011], [1025, 1036], [1038, 1103], [1105, 1116], [1118, 1153], [1168, 1220], [1223, 1224], [1227, 1228], [1232, 1259], [1262, 1269], [1272, 1273], [1329, 1366], [1369, 1369], [1377, 1414], [1488, 1514], [1520, 1522], [1569, 1594], [1601, 1610], [1649, 1719], [1722, 1726], [1728, 1742], [1744, 1747], [1749, 1749], [1765, 1766], [2309, 2361], [2365, 2365], [2392, 2401], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2524, 2525], [2527, 2529], [2544, 2545], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2649, 2652], [2654, 2654], [2674, 2676], [2693, 2699], [2701, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2749, 2749], [2784, 2784], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2870, 2873], [2877, 2877], [2908, 2909], [2911, 2913], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 2997], [2999, 3001], [3077, 3084], [3086, 3088], [3090, 3112], [3114, 3123], [3125, 3129], [3168, 3169], [3205, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3294, 3294], [3296, 3297], [3333, 3340], [3342, 3344], [3346, 3368], [3370, 3385], [3424, 3425], [3585, 3630], [3632, 3632], [3634, 3635], [3648, 3653], [3713, 3714], [3716, 3716], [3719, 3720], [3722, 3722], [3725, 3725], [3732, 3735], [3737, 3743], [3745, 3747], [3749, 3749], [3751, 3751], [3754, 3755], [3757, 3758], [3760, 3760], [3762, 3763], [3773, 3773], [3776, 3780], [3904, 3911], [3913, 3945], [4256, 4293], [4304, 4342], [4352, 4352], [4354, 4355], [4357, 4359], [4361, 4361], [4363, 4364], [4366, 4370], [4412, 4412], [4414, 4414], [4416, 4416], [4428, 4428], [4430, 4430], [4432, 4432], [4436, 4437], [4441, 4441], [4447, 4449], [4451, 4451], [4453, 4453], [4455, 4455], [4457, 4457], [4461, 4462], [4466, 4467], [4469, 4469], [4510, 4510], [4520, 4520], [4523, 4523], [4526, 4527], [4535, 4536], [4538, 4538], [4540, 4546], [4587, 4587], [4592, 4592], [4601, 4601], [7680, 7835], [7840, 7929], [7936, 7957], [7960, 7965], [7968, 8005], [8008, 8013], [8016, 8023], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8061], [8064, 8116], [8118, 8124], [8126, 8126], [8130, 8132], [8134, 8140], [8144, 8147], [8150, 8155], [8160, 8172], [8178, 8180], [8182, 8188], [8486, 8486], [8490, 8491], [8494, 8494], [8576, 8578], [12295, 12295], [12321, 12329], [12353, 12436], [12449, 12538], [12549, 12588], [19968, 40869], [44032, 55203]], "_xmlW": [[36, 36], [43, 43], [48, 57], [60, 62], [65, 90], [94, 94], [96, 122], [124, 124], [126, 126], [162, 170], [172, 172], [174, 182], [184, 186], [188, 190], [192, 544], [546, 563], [592, 685], [688, 750], [768, 847], [864, 879], [884, 885], [890, 890], [900, 902], [904, 906], [908, 908], [910, 929], [931, 974], [976, 1014], [1024, 1158], [1160, 1230], [1232, 1269], [1272, 1273], [1280, 1295], [1329, 1366], [1369, 1369], [1377, 1415], [1425, 1441], [1443, 1465], [1467, 1469], [1471, 1471], [1473, 1474], [1476, 1476], [1488, 1514], [1520, 1522], [1569, 1594], [1600, 1621], [1632, 1641], [1646, 1747], [1749, 1756], [1758, 1773], [1776, 1790], [1808, 1836], [1840, 1866], [1920, 1969], [2305, 2307], [2309, 2361], [2364, 2381], [2384, 2388], [2392, 2403], [2406, 2415], [2433, 2435], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2492, 2492], [2494, 2500], [2503, 2504], [2507, 2509], [2519, 2519], [2524, 2525], [2527, 2531], [2534, 2554], [2562, 2562], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2620, 2620], [2622, 2626], [2631, 2632], [2635, 2637], [2649, 2652], [2654, 2654], [2662, 2676], [2689, 2691], [2693, 2699], [2701, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2748, 2757], [2759, 2761], [2763, 2765], [2768, 2768], [2784, 2784], [2790, 2799], [2817, 2819], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2870, 2873], [2876, 2883], [2887, 2888], [2891, 2893], [2902, 2903], [2908, 2909], [2911, 2913], [2918, 2928], [2946, 2947], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 2997], [2999, 3001], [3006, 3010], [3014, 3016], [3018, 3021], [3031, 3031], [3047, 3058], [3073, 3075], [3077, 3084], [3086, 3088], [3090, 3112], [3114, 3123], [3125, 3129], [3134, 3140], [3142, 3144], [3146, 3149], [3157, 3158], [3168, 3169], [3174, 3183], [3202, 3203], [3205, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3262, 3268], [3270, 3272], [3274, 3277], [3285, 3286], [3294, 3294], [3296, 3297], [3302, 3311], [3330, 3331], [3333, 3340], [3342, 3344], [3346, 3368], [3370, 3385], [3390, 3395], [3398, 3400], [3402, 3405], [3415, 3415], [3424, 3425], [3430, 3439], [3458, 3459], [3461, 3478], [3482, 3505], [3507, 3515], [3517, 3517], [3520, 3526], [3530, 3530], [3535, 3540], [3542, 3542], [3544, 3551], [3570, 3571], [3585, 3642], [3647, 3662], [3664, 3673], [3713, 3714], [3716, 3716], [3719, 3720], [3722, 3722], [3725, 3725], [3732, 3735], [3737, 3743], [3745, 3747], [3749, 3749], [3751, 3751], [3754, 3755], [3757, 3769], [3771, 3773], [3776, 3780], [3782, 3782], [3784, 3789], [3792, 3801], [3804, 3805], [3840, 3843], [3859, 3897], [3902, 3911], [3913, 3946], [3953, 3972], [3974, 3979], [3984, 3991], [3993, 4028], [4030, 4044], [4047, 4047], [4096, 4129], [4131, 4135], [4137, 4138], [4140, 4146], [4150, 4153], [4160, 4169], [4176, 4185], [4256, 4293], [4304, 4344], [4352, 4441], [4447, 4514], [4520, 4601], [4608, 4614], [4616, 4678], [4680, 4680], [4682, 4685], [4688, 4694], [4696, 4696], [4698, 4701], [4704, 4742], [4744, 4744], [4746, 4749], [4752, 4782], [4784, 4784], [4786, 4789], [4792, 4798], [4800, 4800], [4802, 4805], [4808, 4814], [4816, 4822], [4824, 4846], [4848, 4878], [4880, 4880], [4882, 4885], [4888, 4894], [4896, 4934], [4936, 4954], [4969, 4988], [5024, 5108], [5121, 5740], [5743, 5750], [5761, 5786], [5792, 5866], [5870, 5872], [5888, 5900], [5902, 5908], [5920, 5940], [5952, 5971], [5984, 5996], [5998, 6e3], [6002, 6003], [6016, 6099], [6103, 6103], [6107, 6108], [6112, 6121], [6155, 6157], [6160, 6169], [6176, 6263], [6272, 6313], [7680, 7835], [7840, 7929], [7936, 7957], [7960, 7965], [7968, 8005], [8008, 8013], [8016, 8023], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8061], [8064, 8116], [8118, 8132], [8134, 8147], [8150, 8155], [8157, 8175], [8178, 8180], [8182, 8190], [8260, 8260], [8274, 8274], [8304, 8305], [8308, 8316], [8319, 8332], [8352, 8369], [8400, 8426], [8448, 8506], [8509, 8523], [8531, 8579], [8592, 9e3], [9003, 9139], [9143, 9166], [9216, 9254], [9280, 9290], [9312, 9470], [9472, 9747], [9750, 9751], [9753, 9853], [9856, 9865], [9985, 9988], [9990, 9993], [9996, 10023], [10025, 10059], [10061, 10061], [10063, 10066], [10070, 10070], [10072, 10078], [10081, 10087], [10102, 10132], [10136, 10159], [10161, 10174], [10192, 10213], [10224, 10626], [10649, 10711], [10716, 10747], [10750, 11007], [11904, 11929], [11931, 12019], [12032, 12245], [12272, 12283], [12292, 12295], [12306, 12307], [12320, 12335], [12337, 12348], [12350, 12351], [12353, 12438], [12441, 12447], [12449, 12538], [12540, 12543], [12549, 12588], [12593, 12686], [12688, 12727], [12784, 12828], [12832, 12867], [12881, 12923], [12927, 13003], [13008, 13054], [13056, 13174], [13179, 13277], [13280, 13310], [13312, 19893], [19968, 40869], [40960, 42124], [42128, 42182], [44032, 55203], [63744, 64045], [64048, 64106], [64256, 64262], [64275, 64279], [64285, 64310], [64312, 64316], [64318, 64318], [64320, 64321], [64323, 64324], [64326, 64433], [64467, 64829], [64848, 64911], [64914, 64967], [65008, 65020], [65024, 65039], [65056, 65059], [65122, 65122], [65124, 65126], [65129, 65129], [65136, 65140], [65142, 65276], [65284, 65284], [65291, 65291], [65296, 65305], [65308, 65310], [65313, 65338], [65342, 65342], [65344, 65370], [65372, 65372], [65374, 65374], [65382, 65470], [65474, 65479], [65482, 65487], [65490, 65495], [65498, 65500], [65504, 65510], [65512, 65518], [65532, 65533]] };
var nativeRegexMessages = { "AlternationHasNamedCapture": "Alternation conditions do not capture and cannot be named.", "AlternationHasComment": "Alternation conditions cannot be comments.", "ShorthandClassInCharacterRange": "Cannot include class \\{0} in character range.", "QuantifierOrCaptureGroupOutOfRange": "Quantifier and capture group numbers must be less than or equal to Int32.MaxValue.", "CaptureGroupOfZero": "Capture number cannot be zero.", "UnescapedEndingBackslash": "Illegal \\ at end of pattern.", "ReversedQuantifierRange": "Illegal {x,y} with x > y.", "InvalidUnicodePropertyEscape": "Incomplete \\p{X} character escape.", "CaptureGroupNameInvalid": "Invalid group name: Group names must begin with a word character.", "MalformedNamedReference": "Malformed \\k<...> named back reference.", "AlternationHasMalformedReference": "Conditional alternation is missing a closing parenthesis after the group number {0}.", "MalformedUnicodePropertyEscape": "Malformed \\p{X} character escape.", "MissingControlCharacter": "Missing control character.", "NestedQuantifiersNotParenthesized": "Nested quantifier '{0}'.", "InsufficientClosingParentheses": "Not enough )'s.", "QuantifierAfterNothing": "Quantifier '{0}' following nothing.", "ReversedCharacterRange": "[x-y] range in reverse order.", "ExclusionGroupNotLast": "A subtraction must be the last element in a character class.", "InsufficientOrInvalidHexDigits": "Insufficient or invalid hexadecimal digits.", "AlternationHasTooManyConditions": "Too many | in (?()|).", "InsufficientOpeningParentheses": "Too many )'s.", "UndefinedNumberedReference": "Reference to undefined group number {0}.", "UndefinedNamedReference": "Reference to undefined group name '{0}'.", "AlternationHasUndefinedReference": "Conditional alternation refers to an undefined group number {0}.", "UnrecognizedUnicodeProperty": "Unknown property '{0}'.", "UnrecognizedControlCharacter": "Unrecognized control character.", "UnrecognizedEscape": "Unrecognized escape sequence \\{0}.", "InvalidGroupingConstruct": "Unrecognized grouping construct.", "UnterminatedBracket": "Unterminated [] set.", "UnterminatedComment": "Unterminated (?#...) comment." };

// dist/core/native-regex-parser.js
var NativeRegexOptions = {
  IgnoreCase: 1,
  Multiline: 2,
  ExplicitCapture: 4,
  Compiled: 8,
  Singleline: 16,
  IgnorePatternWhitespace: 32,
  RightToLeft: 64,
  ECMAScript: 256
};
var O = NativeRegexOptions;
var MAX = 2147483647;
var wordCategories = ["Lu", "Ll", "Lt", "Lm", "Lo", "Mn", "Nd", "Pc"];
var ecmaWord = [[48, 57], [65, 90], [95, 95], [97, 122], [304, 304]];
var optionBits = { i: O.IgnoreCase, m: O.Multiline, n: O.ExplicitCapture, s: O.Singleline, x: O.IgnorePatternWhitespace };
var characterEscapes2 = { a: 7, b: 8, e: 27, f: 12, n: 10, r: 13, t: 9, v: 11 };
var anchorKinds = { b: "boundary", B: "nonBoundary", A: "beginning", G: "start", Z: "endZ", z: "end" };
var rangesContain = function(ranges2, n) {
  return ranges2.some(function([lo, hi]) {
    return n >= lo && n <= hi;
  });
};
function nativeRegexWord(n, ecma, boundary = false) {
  if (n < 0 || n > 65535)
    return false;
  return ecma ? rangesContain(ecmaWord, n) : wordCategories.some(function(c) {
    return rangesContain(nativeUnicodeRanges[c], n);
  }) || boundary && (n === 8204 || n === 8205);
}
var isWord = function(c) {
  return c !== void 0 && nativeRegexWord(c.charCodeAt(0), false, true);
};
var isDigit = function(c) {
  return c !== void 0 && c >= "0" && c <= "9";
};
var isSpace = function(c) {
  return c !== void 0 && " 	\n\r\f".includes(c);
};
function category(name) {
  return (Object.hasOwn(nativeUnicodeRanges, name) ? nativeUnicodeRanges[name] : void 0) ?? (Object.hasOwn(nativeRegexBlocks, name) ? nativeRegexBlocks[name] : void 0) ?? (name.length === 1 && "CLMNPSZ".includes(name) ? Object.entries(nativeUnicodeRanges).filter(function([key2]) {
    return key2[0] === name;
  }).flatMap(function([, ranges2]) {
    return ranges2;
  }) : void 0);
}
function complement(ranges2) {
  const bits = new Uint8Array(65536);
  for (const [lo, hi] of ranges2)
    bits.fill(1, lo, hi + 1);
  const result2 = [];
  for (let i = 0; i < bits.length; i++)
    if (!bits[i]) {
      const lo = i;
      while (i + 1 < bits.length && !bits[i + 1])
        i++;
      result2.push([lo, i]);
    }
  return result2;
}
var shorthand = function(c, ecma) {
  const lower = c.toLowerCase();
  const ranges2 = lower === "d" ? ecma ? [[48, 57]] : nativeUnicodeRanges.Nd : lower === "s" ? ecma ? [[9, 13], [32, 32]] : [[9, 13], [32, 32], [133, 133], [160, 160], [5760, 5760], [8192, 8202], [8232, 8233], [8239, 8239], [8287, 8287], [12288, 12288]] : ecma ? ecmaWord : wordCategories.flatMap(function(c2) {
    return nativeUnicodeRanges[c2];
  });
  return c === lower ? ranges2 : complement(ranges2);
};
var Parser = class {
  pattern;
  initialOptions;
  pos = 0;
  options;
  auto = 1;
  captop = 1;
  ignoreNext = false;
  slots = /* @__PURE__ */ new Map([[0, 0]]);
  names = /* @__PURE__ */ new Map();
  nameOrder = [];
  constructor(pattern, initialOptions) {
    this.pattern = pattern;
    this.initialOptions = initialOptions;
    this.options = initialOptions;
  }
  error(key2, ...args) {
    let message = nativeRegexMessages[key2];
    if (message === void 0)
      throw new Error("Unknown native regex resource " + key2);
    message = message.replace(/\{(\d+)\}/g, function(_, n) {
      return String(args[Number(n)]);
    });
    throw new NativeSchemaBuildError("InvalidJsonSchemaPattern", "pattern", "Invalid pattern '".concat(this.pattern, "' at offset ").concat(this.pos, ". ").concat(message), "RegexParseException");
  }
  node(kind3, data2 = {}) {
    return { kind: kind3, options: this.options, children: [], ...data2 };
  }
  decimal() {
    let n = 0;
    while (isDigit(this.pattern[this.pos])) {
      const d = Number(this.pattern[this.pos++]);
      if (n > 214748364 || n === 214748364 && d > 7)
        this.error("QuantifierOrCaptureGroupOutOfRange");
      n = n * 10 + d;
    }
    return n;
  }
  capname() {
    const start = this.pos;
    while (isWord(this.pattern[this.pos]))
      this.pos++;
    return this.pattern.slice(start, this.pos);
  }
  scanOptions() {
    let off = false;
    for (; this.pos < this.pattern.length; this.pos++) {
      const c = this.pattern[this.pos];
      if (c === "-")
        off = true;
      else if (c === "+")
        off = false;
      else {
        const bit = optionBits[c.toLowerCase()];
        if (!bit)
          return;
        this.options = off ? this.options & ~bit : this.options | bit;
      }
    }
  }
  blank() {
    for (; ; ) {
      if (this.options & O.IgnorePatternWhitespace)
        while (isSpace(this.pattern[this.pos]))
          this.pos++;
      if (this.options & O.IgnorePatternWhitespace && this.pattern[this.pos] === "#") {
        const end = this.pattern.indexOf("\n", this.pos);
        this.pos = end < 0 ? this.pattern.length : end;
      } else if (this.pattern.slice(this.pos, this.pos + 3) === "(?#") {
        const end = this.pattern.indexOf(")", this.pos);
        if (end < 0) {
          this.pos = this.pattern.length;
          this.error("UnterminatedComment");
        }
        this.pos = end + 1;
      } else
        return;
    }
  }
  charEscape() {
    const c = this.pattern[this.pos++];
    if (c >= "0" && c <= "7") {
      this.pos--;
      let n = 0, count2 = 0;
      while (count2++ < 3 && this.pattern[this.pos] !== void 0 && this.pattern[this.pos] >= "0" && this.pattern[this.pos] <= "7") {
        n = n * 8 + Number(this.pattern[this.pos++]);
        if (this.options & O.ECMAScript && n >= 32)
          break;
      }
      return n & 255;
    }
    if (c === "u" || c === "x") {
      let count2 = c === "u" ? 4 : 2, n = 0;
      if (this.pos + count2 <= this.pattern.length)
        while (count2 > 0) {
          const digit4 = this.pattern[this.pos++];
          if (!/^[0-9A-Fa-f]$/.test(digit4))
            break;
          n = n * 16 + parseInt(digit4, 16);
          count2--;
        }
      if (count2 > 0)
        this.error("InsufficientOrInvalidHexDigits");
      return n;
    }
    if (characterEscapes2[c] !== void 0)
      return characterEscapes2[c];
    if (c === "c") {
      if (this.pos === this.pattern.length)
        this.error("MissingControlCharacter");
      let n = this.pattern.charCodeAt(this.pos++);
      if (n >= 97 && n <= 122)
        n -= 32;
      n = n - 64 & 65535;
      if (n >= 32)
        this.error("UnrecognizedControlCharacter");
      return n;
    }
    if (!(this.options & O.ECMAScript) && isWord(c))
      this.error("UnrecognizedEscape", c);
    return c.charCodeAt(0);
  }
  property() {
    if (this.pos + 2 >= this.pattern.length)
      this.error("InvalidUnicodePropertyEscape");
    if (this.pattern[this.pos++] !== "{")
      this.error("MalformedUnicodePropertyEscape");
    const start = this.pos;
    while (isWord(this.pattern[this.pos]) || this.pattern[this.pos] === "-")
      this.pos++;
    const name = this.pattern.slice(start, this.pos);
    if (this.pos === this.pattern.length || this.pattern[this.pos++] !== "}")
      this.error("InvalidUnicodePropertyEscape");
    return name;
  }
  charClass(scanOnly) {
    let previous = 0, inRange2 = false, first = true, closed = false, negate = false, subtraction;
    const ranges2 = [];
    const categories = [];
    if (this.pattern[this.pos] === "^") {
      this.pos++;
      negate = true;
      if (this.options & O.ECMAScript) {
        if (this.pos === this.pattern.length)
          throw new NativeSchemaBuildError("InvalidJsonSchemaPattern", "pattern", "Index was outside the bounds of the array.", "IndexOutOfRangeException");
        if (this.pattern[this.pos] === "]")
          first = false;
      }
    }
    for (; this.pos < this.pattern.length; first = false) {
      let translated = false, c = this.pattern[this.pos++], n = c.charCodeAt(0);
      if (c === "]" && !first) {
        closed = true;
        break;
      }
      if (c === "\\" && this.pos < this.pattern.length) {
        c = this.pattern[this.pos++];
        if ("dDsSwWpP".includes(c)) {
          if (!scanOnly && inRange2)
            this.error("ShorthandClassInCharacterRange", c);
          if (c === "p" || c === "P") {
            const name = this.property();
            if (!scanOnly) {
              let added = category(name);
              if (!added)
                this.error("UnrecognizedUnicodeProperty", name);
              if (this.options & O.IgnoreCase && ["Lu", "Ll", "Lt"].includes(name))
                added = ["Lu", "Ll", "Lt"].flatMap(function(n2) {
                  return nativeUnicodeRanges[n2];
                });
              if (Object.hasOwn(nativeRegexBlocks, name))
                ranges2.push(...c === "P" ? complement(added) : added);
              else
                categories.push({ ranges: added, negate: c === "P" });
            }
          } else if (!scanOnly) {
            if (this.options & O.ECMAScript)
              ranges2.push(...shorthand(c, true));
            else
              categories.push({ ranges: shorthand(c.toLowerCase(), false), negate: c !== c.toLowerCase() });
          }
          continue;
        }
        if (c === "-") {
          if (!scanOnly) {
            if (inRange2) {
              if (previous > 45)
                this.error("ReversedCharacterRange");
              ranges2.push([previous, 45]);
              inRange2 = false;
              previous = 0;
            } else
              ranges2.push([45, 45]);
          }
          continue;
        }
        this.pos--;
        n = this.charEscape();
        c = String.fromCharCode(n);
        translated = true;
      }
      if (inRange2) {
        inRange2 = false;
        if (!scanOnly) {
          if (c === "[" && !translated && !first) {
            ranges2.push([previous, previous]);
            subtraction = this.charClass(scanOnly);
            if (this.pos < this.pattern.length && this.pattern[this.pos] !== "]")
              this.error("ExclusionGroupNotLast");
          } else {
            if (previous > n)
              this.error("ReversedCharacterRange");
            ranges2.push([previous, n]);
          }
        }
      } else if (this.pos + 1 < this.pattern.length && this.pattern[this.pos] === "-" && this.pattern[this.pos + 1] !== "]") {
        previous = n;
        inRange2 = true;
        this.pos++;
      } else if (c === "-" && !translated && this.pattern[this.pos] === "[" && !first) {
        this.pos++;
        const sub = this.charClass(scanOnly);
        if (!scanOnly) {
          subtraction = sub;
          if (this.pos < this.pattern.length && this.pattern[this.pos] !== "]")
            this.error("ExclusionGroupNotLast");
        }
      } else if (!scanOnly)
        ranges2.push([n, n]);
    }
    if (!closed)
      this.error("UnterminatedBracket");
    return { ranges: ranges2, negate, ignoreCase: Boolean(this.options & O.IgnoreCase), ...categories.length ? { categories } : {}, ...subtraction ? { subtraction } : {} };
  }
  backslash(scanOnly) {
    const c = this.pattern[this.pos];
    if (anchorKinds[c]) {
      this.pos++;
      return this.node(anchorKinds[c]);
    }
    if ("wWsSdD".includes(c)) {
      this.pos++;
      return this.node("set", { charClass: { ranges: scanOnly ? [] : shorthand(c, Boolean(this.options & O.ECMAScript)), negate: false, ignoreCase: false } });
    }
    if (c === "p" || c === "P") {
      this.pos++;
      if (scanOnly)
        return this.node("empty");
      const name = this.property();
      let ranges2 = category(name);
      if (!ranges2)
        this.error("UnrecognizedUnicodeProperty", name);
      if (this.options & O.IgnoreCase && ["Lu", "Ll", "Lt"].includes(name))
        ranges2 = ["Lu", "Ll", "Lt"].flatMap(function(n) {
          return nativeUnicodeRanges[n];
        });
      const isBlock = Object.hasOwn(nativeRegexBlocks, name);
      return this.node("set", { charClass: {
        ranges: isBlock ? c === "P" ? complement(ranges2) : ranges2 : [],
        negate: false,
        ignoreCase: Boolean(this.options & O.IgnoreCase),
        ...!isBlock ? { categories: [{ ranges: ranges2, negate: c === "P" }] } : {}
      } });
    }
    return this.basicBackslash(scanOnly);
  }
  basicBackslash(scanOnly) {
    const start = this.pos;
    let c = this.pattern[this.pos], close = "", angled = false;
    if (c === "k") {
      if (this.pos + 1 < this.pattern.length) {
        this.pos++;
        c = this.pattern[this.pos++];
        if (c === "<" || c === "'") {
          angled = true;
          close = c === "'" ? "'" : ">";
        }
      }
      if (!angled || this.pos === this.pattern.length)
        this.error("MalformedNamedReference");
      c = this.pattern[this.pos];
    } else if ((c === "<" || c === "'") && this.pos + 1 < this.pattern.length) {
      angled = true;
      close = c === "'" ? "'" : ">";
      this.pos++;
      c = this.pattern[this.pos];
    }
    if (angled && isDigit(c)) {
      const n = this.decimal();
      if (this.pos < this.pattern.length && this.pattern[this.pos++] === close) {
        if (!scanOnly && !this.slots.has(n))
          this.error("UndefinedNumberedReference", n);
        return this.node("reference", { value: n });
      }
    } else if (!angled && c >= "1" && c <= "9") {
      if (this.options & O.ECMAScript) {
        let n = -1, next = Number(c);
        const refPosition = this.pos - 1;
        while (next <= this.captop) {
          if (this.slots.has(next) && this.slots.get(next) < refPosition)
            n = next;
          this.pos++;
          if (this.pos === this.pattern.length || !isDigit(c = this.pattern[this.pos]))
            break;
          next = next * 10 + Number(c) | 0;
        }
        if (n >= 0)
          return this.node("reference", { value: n });
      } else {
        const n = this.decimal();
        if (scanOnly)
          return this.node("empty");
        if (this.slots.has(n))
          return this.node("reference", { value: n });
        if (n <= 9)
          this.error("UndefinedNumberedReference", n);
      }
    } else if (angled && isWord(c)) {
      const name = this.capname();
      if (this.pos < this.pattern.length && this.pattern[this.pos++] === close) {
        if (!scanOnly && !this.names.has(name))
          this.error("UndefinedNamedReference", name);
        return this.node("reference", { value: this.names.get(name) ?? -1 });
      }
    }
    this.pos = start;
    return this.node("one", { value: this.charEscape() });
  }
  noteSlot(n, pos) {
    if (!this.slots.has(n)) {
      this.slots.set(n, pos);
      if (this.captop <= n)
        this.captop = n === MAX ? n : n + 1;
    }
  }
  countCaptures() {
    const stack = [];
    while (this.pos < this.pattern.length) {
      const start = this.pos, c = this.pattern[this.pos++];
      if (c === "\\") {
        if (this.pos < this.pattern.length)
          this.backslash(true);
      } else if (c === "#" && this.options & O.IgnorePatternWhitespace) {
        this.pos--;
        this.blank();
      } else if (c === "[")
        this.charClass(true);
      else if (c === ")") {
        if (stack.length)
          this.options = stack.pop();
      } else if (c === "(") {
        if (this.pattern.slice(this.pos, this.pos + 2) === "?#") {
          this.pos--;
          this.blank();
        } else {
          stack.push(this.options);
          if (this.pattern[this.pos] === "?") {
            this.pos++;
            if (this.pos + 1 < this.pattern.length && (this.pattern[this.pos] === "<" || this.pattern[this.pos] === "'")) {
              this.pos++;
              const first = this.pattern[this.pos];
              if (first !== "0" && isWord(first)) {
                if (first >= "1" && first <= "9")
                  this.noteSlot(this.decimal(), start);
                else {
                  const name = this.capname();
                  if (!this.names.has(name)) {
                    this.names.set(name, start);
                    this.nameOrder.push(name);
                  }
                }
              }
            } else {
              this.scanOptions();
              if (this.pattern[this.pos] === ")") {
                this.pos++;
                stack.pop();
              } else if (this.pattern[this.pos] === "(") {
                this.ignoreNext = true;
                continue;
              }
            }
          } else if (!(this.options & O.ExplicitCapture) && !this.ignoreNext)
            this.noteSlot(this.auto++, start);
        }
        this.ignoreNext = false;
      }
    }
    for (const name of this.nameOrder) {
      while (this.slots.has(this.auto))
        this.auto++;
      const position = this.names.get(name);
      this.names.set(name, this.auto);
      this.noteSlot(this.auto++, position);
    }
    this.pos = 0;
    this.options = this.initialOptions;
    this.auto = 1;
    this.ignoreNext = false;
  }
  trueQuantifier() {
    return "*+?".includes(this.pattern[this.pos] ?? "!") || /^\{[0-9]+(?:,[0-9]*)?\}/.test(this.pattern.slice(this.pos));
  }
  concatenate(children3) {
    if (this.options & O.RightToLeft)
      children3.reverse();
    return children3.length === 0 ? this.node("empty") : children3.length === 1 ? children3[0] : this.node("concat", { children: children3 });
  }
  groupOpen(parentKind) {
    let kind3 = "capture", value = -1, uncap = -1;
    if (this.pos === this.pattern.length || this.pattern[this.pos] !== "?" || this.pattern[this.pos + 1] === ")") {
      if (this.options & O.ExplicitCapture || this.ignoreNext) {
        this.ignoreNext = false;
        kind3 = "group";
      } else
        value = this.auto++;
    } else {
      this.pos++;
      if (this.pos === this.pattern.length)
        this.error("InvalidGroupingConstruct");
      const c = this.pattern[this.pos++];
      if (c === ":")
        kind3 = "group";
      else if (c === "=" || c === "!") {
        kind3 = c === "=" ? "positive" : "negative";
        this.options &= ~O.RightToLeft;
      } else if (c === ">")
        kind3 = "atomic";
      else if (c === "<" || c === "'") {
        const close = c === "'" ? "'" : ">";
        if (this.pos === this.pattern.length)
          this.error("InvalidGroupingConstruct");
        const first = this.pattern[this.pos];
        if (c === "<" && (first === "=" || first === "!")) {
          this.pos++;
          kind3 = first === "=" ? "positive" : "negative";
          this.options |= O.RightToLeft;
        } else {
          let proceed = false;
          if (isDigit(first)) {
            value = this.decimal();
            if (!this.slots.has(value))
              value = -1;
            if (this.pos < this.pattern.length && this.pattern[this.pos] !== close && this.pattern[this.pos] !== "-")
              this.error("CaptureGroupNameInvalid");
            if (value === 0)
              this.error("CaptureGroupOfZero");
          } else if (isWord(first)) {
            value = this.names.get(this.capname()) ?? -1;
            if (this.pos < this.pattern.length && this.pattern[this.pos] !== close && this.pattern[this.pos] !== "-")
              this.error("CaptureGroupNameInvalid");
          } else if (first === "-")
            proceed = true;
          else
            this.error("CaptureGroupNameInvalid");
          if ((value !== -1 || proceed) && this.pos + 1 < this.pattern.length && this.pattern[this.pos] === "-") {
            this.pos++;
            const first2 = this.pattern[this.pos];
            if (isDigit(first2)) {
              uncap = this.decimal();
              if (!this.slots.has(uncap))
                this.error("UndefinedNumberedReference", uncap);
            } else if (isWord(first2)) {
              const name = this.capname();
              uncap = this.names.get(name) ?? -1;
              if (uncap === -1)
                this.error("UndefinedNamedReference", name);
            } else
              this.error("CaptureGroupNameInvalid");
            if (this.pos < this.pattern.length && this.pattern[this.pos] !== close)
              this.error("CaptureGroupNameInvalid");
          }
          if (value === -1 && uncap === -1 || this.pos === this.pattern.length)
            this.error("InvalidGroupingConstruct");
          if (this.pattern[this.pos++] !== close)
            this.error("InvalidGroupingConstruct");
        }
      } else if (c === "(") {
        const paren = this.pos;
        if (isDigit(this.pattern[this.pos])) {
          value = this.decimal();
          if (this.pos === this.pattern.length || this.pattern[this.pos++] !== ")")
            this.error("AlternationHasMalformedReference", value);
          if (!this.slots.has(value))
            this.error("AlternationHasUndefinedReference", value);
          kind3 = "referenceConditional";
        } else {
          if (isWord(this.pattern[this.pos])) {
            const name = this.capname();
            if (this.names.has(name) && this.pos < this.pattern.length && this.pattern[this.pos++] === ")") {
              value = this.names.get(name);
              kind3 = "referenceConditional";
            }
          }
          if (kind3 !== "referenceConditional") {
            kind3 = "expressionConditional";
            this.pos = paren - 1;
            this.ignoreNext = true;
            if (this.pattern.slice(this.pos, this.pos + 3) === "(?#")
              this.error("AlternationHasComment");
            if (this.pattern.slice(this.pos, this.pos + 3) === "(?'" || this.pattern.slice(this.pos, this.pos + 3) === "(?<" && !["!", "="].includes(this.pattern[this.pos + 3] ?? ""))
              this.error("AlternationHasNamedCapture");
          }
        }
      } else {
        this.pos--;
        kind3 = "group";
        if (parentKind !== "expressionConditional")
          this.scanOptions();
        if (this.pos === this.pattern.length)
          this.error("InvalidGroupingConstruct");
        const end = this.pattern[this.pos++];
        if (end === ")")
          return void 0;
        if (end !== ":")
          this.error("InvalidGroupingConstruct");
      }
    }
    return this.node(kind3, { value, uncap });
  }
  scan() {
    var _this = this;
    const root = { open: this.node("capture", { value: 0, uncap: -1 }), parts: [], children: [], savedOptions: this.options };
    const stack = [];
    let frame2 = root, previousQuantifier = false;
    const addPart = function() {
      return frame2.parts.push(_this.concatenate(frame2.children.splice(0)));
    };
    const finish = function() {
      addPart();
      const open = frame2.open;
      if (open.kind === "referenceConditional" || open.kind === "expressionConditional") {
        if (frame2.parts.length > 2)
          _this.error("AlternationHasTooManyConditions");
        return { ...open, children: frame2.condition ? [frame2.condition, ...frame2.parts] : frame2.parts };
      }
      const child2 = frame2.parts.length === 1 ? frame2.parts[0] : { kind: "alternate", options: open.options, children: frame2.parts };
      return { ...open, children: [child2] };
    };
    for (; ; ) {
      this.blank();
      const c = this.pattern[this.pos];
      if (c === void 0) {
        if (stack.length)
          this.error("InsufficientClosingParentheses");
        return finish();
      }
      if (c === "|") {
        this.pos++;
        addPart();
        previousQuantifier = false;
        continue;
      }
      if (this.trueQuantifier()) {
        this.pos++;
        this.error(previousQuantifier ? "NestedQuantifiersNotParenthesized" : "QuantifierAfterNothing", c);
      }
      previousQuantifier = false;
      this.pos++;
      let unit;
      if (c === "(") {
        const savedOptions = this.options, open = this.groupOpen(frame2.open.kind);
        if (open) {
          stack.push(frame2);
          frame2 = { open, parts: [], children: [], savedOptions };
        }
        continue;
      }
      if (c === ")") {
        if (!stack.length)
          this.error("InsufficientOpeningParentheses");
        unit = finish();
        this.options = frame2.savedOptions;
        frame2 = stack.pop();
        if (frame2.open.kind === "expressionConditional" && !frame2.condition) {
          frame2.condition = unit;
          continue;
        }
      } else if (c === "[")
        unit = this.node("set", { charClass: this.charClass(false) });
      else if (c === "\\") {
        if (this.pos === this.pattern.length)
          this.error("UnescapedEndingBackslash");
        unit = this.backslash(false);
      } else if (c === "^")
        unit = this.node(this.options & O.Multiline ? "bol" : "beginning");
      else if (c === "$")
        unit = this.node(this.options & O.Multiline ? "eol" : "endZ");
      else if (c === ".")
        unit = this.node("set", { charClass: { ranges: this.options & O.Singleline ? [[0, 65535]] : [[10, 10]], negate: !(this.options & O.Singleline), ignoreCase: false } });
      else
        unit = this.node("one", { value: c.charCodeAt(0) });
      this.blank();
      if (this.trueQuantifier()) {
        const q = this.pattern[this.pos++];
        let min = 0, max = MAX;
        if (q === "?")
          max = 1;
        else if (q === "+")
          min = 1;
        else if (q === "{") {
          min = max = this.decimal();
          if (this.pattern[this.pos] === ",") {
            this.pos++;
            max = this.pattern[this.pos] === "}" ? MAX : this.decimal();
          }
          this.pos++;
        }
        this.blank();
        let lazy = false;
        if (this.pattern[this.pos] === "?") {
          this.pos++;
          lazy = true;
        }
        if (min > max)
          this.error("ReversedQuantifierRange");
        const repeatKind = unit.kind === "one" || unit.kind === "notone" || unit.kind === "set" ? unit.kind : "general";
        const quantifierMulti = repeatKind === "one" && min === max && min >= 2 && max <= 64;
        unit = this.node("repeat", { children: [unit], min, max, lazy, repeatKind, quantifierMulti });
        previousQuantifier = true;
      }
      frame2.children.push(unit);
    }
  }
  parse() {
    this.countCaptures();
    const root = this.scan();
    const numbers = [...this.slots.keys()].sort(function(a, b) {
      return a - b;
    }), numberNames = /* @__PURE__ */ new Map();
    for (const [name, n] of this.names)
      numberNames.set(n, name);
    return {
      pattern: this.pattern,
      options: this.initialOptions,
      root,
      groupNumbers: numbers,
      groupNames: numbers.map(function(n) {
        return numberNames.get(n) ?? String(n);
      })
    };
  }
};
function parseNativeRegex(pattern, options) {
  return new Parser(pattern, options).parse();
}
function normalizeNativeRegexPattern(pattern) {
  return pattern.replaceAll("{Letter}", "{L}").replaceAll("{digit}", "{Nd}");
}
function nativeRegexRequiresUnicode(pattern) {
  for (let i = 0; i < pattern.length - 1; i++)
    if (pattern[i] === "\\") {
      if ("pPu".includes(pattern[i + 1]) && pattern[i + 2] === "{")
        return true;
      i++;
    }
  return false;
}
function parseNativeSchemaRegex(patternInput, compiled = false) {
  const pattern = normalizeNativeRegexPattern(patternInput);
  return parseNativeRegex(pattern, (nativeRegexRequiresUnicode(pattern) ? 0 : O.ECMAScript) | (compiled ? O.Compiled : 0));
}

// dist/core/json-schema-regex.js
function parseError(pattern, offset, message) {
  throw new NativeSchemaBuildError("InvalidJsonSchemaPattern", "pattern", "Invalid pattern '".concat(pattern, "' at offset ").concat(offset, ". ").concat(message), "RegexParseException");
}
var ecmaSpace = [[9, 13], [32, 32]];
var unicodeSpace = [[9, 13], [32, 32], [133, 133], [160, 160], [5760, 5760], [8192, 8202], [8232, 8233], [8239, 8239], [8287, 8287], [12288, 12288]];
function classContents(ranges2, negative = false) {
  const included = new Uint8Array(65536);
  for (const [start, end] of ranges2)
    included.fill(1, start, end + 1);
  const hex3 = function(n) {
    return "\\u" + n.toString(16).padStart(4, "0");
  };
  let result2 = "";
  for (let i = 0; i < 65536; i++)
    if (Boolean(included[i]) !== negative) {
      const start = i;
      while (i + 1 < 65536 && Boolean(included[i + 1]) !== negative)
        i++;
      result2 += hex3(start) + (i === start ? "" : "-" + hex3(i));
    }
  return result2;
}
function propertyRanges(name) {
  return nativeUnicodeRanges[name] ?? (name.length === 1 ? Object.entries(nativeUnicodeRanges).filter(function([key2]) {
    return key2[0] === name;
  }).flatMap(function([, value]) {
    return value;
  }) : void 0);
}
function translateCharacters(pattern, unicode) {
  let result2 = "", classStart, classFirst = false, classNegated = false, groups = 0;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "\\") {
      if (++i === pattern.length)
        parseError(pattern, i, "Illegal \\ at end of pattern.");
      classFirst = false;
      const escape4 = pattern[i];
      let ranges2;
      if (escape4 === "s" || escape4 === "S")
        ranges2 = unicode ? unicodeSpace : ecmaSpace;
      else if (escape4 === "d" || escape4 === "D")
        ranges2 = unicode ? nativeUnicodeRanges.Nd : [[48, 57]];
      else if (escape4 === "w" || escape4 === "W")
        ranges2 = unicode ? ["Lu", "Ll", "Lt", "Lm", "Lo", "Mn", "Nd", "Pc"].flatMap(function(name) {
          return nativeUnicodeRanges[name];
        }) : [[48, 57], [65, 90], [95, 95], [97, 122], [304, 304]];
      else if ((escape4 === "p" || escape4 === "P") && pattern[i + 1] === "{") {
        const end = pattern.indexOf("}", i + 2), name = pattern.slice(i + 2, end);
        ranges2 = propertyRanges(name);
        if (end < 0 || !ranges2)
          parseError(pattern, end < 0 ? pattern.length : end + 1, "Unknown property '".concat(name, "'."));
        i = end;
      } else if (escape4 === "u" || escape4 === "x") {
        const length2 = escape4 === "u" ? 4 : 2, start = i + 1;
        if (start + length2 > pattern.length)
          parseError(pattern, start, "Insufficient or invalid hexadecimal digits.");
        for (let j = start; j < start + length2; j++)
          if (!/[0-9a-fA-F]/.test(pattern[j]))
            parseError(pattern, j + 1, "Insufficient or invalid hexadecimal digits.");
        result2 += "\\" + escape4 + pattern.slice(start, start + length2);
        i += length2;
        continue;
      }
      if (ranges2) {
        const contents = classContents(ranges2, "SDWP".includes(escape4));
        result2 += classStart !== void 0 ? contents : "[" + contents + "]";
      } else
        result2 += "\\" + escape4;
      continue;
    }
    if (classStart !== void 0) {
      if (c === "^" && classFirst && !classNegated) {
        classNegated = true;
        if (!unicode)
          classFirst = false;
        result2 += c;
      } else if (c === "]" && !classFirst) {
        classStart = void 0;
        result2 += c;
      } else {
        result2 += c === "]" ? "\\]" : c;
        classFirst = false;
      }
      continue;
    }
    if (c === "[") {
      classStart = i;
      classFirst = true;
      classNegated = false;
      result2 += c;
    } else if (c === "(") {
      groups++;
      result2 += c;
    } else if (c === ")") {
      if (!groups)
        parseError(pattern, i + 1, "Too many )'s.");
      groups--;
      result2 += c;
    } else if (c === ".")
      result2 += "[^\\n]";
    else if (c === "$")
      result2 += "(?=\\n?(?![\\u0000-\\uffff]))";
    else
      result2 += c;
  }
  if (classStart !== void 0)
    parseError(pattern, pattern.length, "Unterminated [] set.");
  if (groups)
    parseError(pattern, pattern.length, "Not enough )'s.");
  return result2;
}
function nativeRegex(patternInput) {
  const pattern = normalizeNativeRegexPattern(patternInput);
  return new RegExp(translateCharacters(pattern, nativeRegexRequiresUnicode(pattern)));
}
function nativeRegexFormat(pattern) {
  for (let i = 0; i < pattern.length - 1; i++)
    if (pattern[i] === "\\" && "aeAGzZ".includes(pattern[i + 1]))
      return false;
  let translated = "", inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "\\") {
      const next = pattern[i + 1];
      translated += c;
      if (next !== void 0)
        translated += pattern[++i];
      continue;
    }
    if (inClass) {
      if (c === "]")
        inClass = false;
      translated += c;
      continue;
    }
    if (c === "[") {
      if (pattern[i + 1] === "]") {
        translated += "(?!)";
        i++;
        continue;
      }
      if (pattern.slice(i + 1, i + 3) === "^]") {
        translated += "[\\s\\S]";
        i += 2;
        continue;
      }
      inClass = true;
    } else if (c === "(" && pattern[i + 1] === "?") {
      const prefix4 = pattern.slice(i + 2);
      if (!/^(?:[:=!<]|[ims]+(?:-[ims]+)?:|-[ims]+:)/.test(prefix4))
        return false;
    }
    translated += c;
  }
  try {
    parseNativeSchemaRegex(translated);
    return true;
  } catch {
    return false;
  }
}

// dist/core/json-schema-native.js
var keywords = {
  "06": [
    "$id",
    "format",
    "additionalItems",
    "additionalProperties",
    "allOf",
    "anyOf",
    "$comment",
    "const",
    "default",
    "definitions",
    "dependencies",
    "description",
    "enum",
    "examples",
    "exclusiveMaximum",
    "exclusiveMinimum",
    "items",
    "maximum",
    "maxItems",
    "maxLength",
    "maxProperties",
    "minimum",
    "minItems",
    "minLength",
    "minProperties",
    "multipleOf",
    "not",
    "oneOf",
    "pattern",
    "patternProperties",
    "properties",
    "propertyNames",
    "$ref",
    "required",
    "$schema",
    "title",
    "type",
    "uniqueItems"
  ],
  "07": [
    "$id",
    "format",
    "additionalItems",
    "additionalProperties",
    "allOf",
    "anyOf",
    "$comment",
    "const",
    "contentEncoding",
    "contentMediaType",
    "default",
    "definitions",
    "dependencies",
    "description",
    "else",
    "enum",
    "examples",
    "exclusiveMaximum",
    "exclusiveMinimum",
    "if",
    "items",
    "maximum",
    "maxItems",
    "maxLength",
    "maxProperties",
    "minimum",
    "minItems",
    "minLength",
    "minProperties",
    "multipleOf",
    "not",
    "oneOf",
    "pattern",
    "patternProperties",
    "properties",
    "propertyNames",
    "readOnly",
    "$ref",
    "required",
    "$schema",
    "then",
    "title",
    "type",
    "uniqueItems",
    "writeOnly"
  ],
  "201909": [
    "format",
    "additionalItems",
    "additionalProperties",
    "allOf",
    "anyOf",
    "$comment",
    "const",
    "contains",
    "contentEncoding",
    "contentMediaType",
    "contentSchema",
    "default",
    "$defs",
    "dependentRequired",
    "dependentSchemas",
    "deprecated",
    "description",
    "else",
    "enum",
    "examples",
    "exclusiveMaximum",
    "exclusiveMinimum",
    "$id",
    "if",
    "items",
    "maxContains",
    "maximum",
    "maxItems",
    "maxLength",
    "maxProperties",
    "minContains",
    "minimum",
    "minItems",
    "minLength",
    "minProperties",
    "multipleOf",
    "not",
    "oneOf",
    "pattern",
    "patternProperties",
    "properties",
    "propertyNames",
    "readOnly",
    "$recursiveAnchor",
    "$recursiveRef",
    "$ref",
    "required",
    "$schema",
    "then",
    "title",
    "type",
    "unevaluatedItems",
    "unevaluatedProperties",
    "uniqueItems",
    "$vocabulary",
    "writeOnly"
  ],
  "202012": [
    "format",
    "additionalProperties",
    "allOf",
    "$anchor",
    "anyOf",
    "$comment",
    "const",
    "contains",
    "contentEncoding",
    "contentMediaType",
    "contentSchema",
    "default",
    "$defs",
    "dependentRequired",
    "dependentSchemas",
    "deprecated",
    "description",
    "$dynamicAnchor",
    "$dynamicRef",
    "else",
    "enum",
    "examples",
    "exclusiveMaximum",
    "exclusiveMinimum",
    "$id",
    "if",
    "items",
    "maxContains",
    "maximum",
    "maxItems",
    "maxLength",
    "maxProperties",
    "minContains",
    "minimum",
    "minItems",
    "minLength",
    "minProperties",
    "multipleOf",
    "not",
    "oneOf",
    "pattern",
    "patternProperties",
    "prefixItems",
    "properties",
    "propertyNames",
    "readOnly",
    "$ref",
    "required",
    "$schema",
    "then",
    "title",
    "type",
    "unevaluatedItems",
    "unevaluatedProperties",
    "uniqueItems",
    "$vocabulary",
    "writeOnly"
  ],
  "v1": [
    "additionalProperties",
    "allOf",
    "$anchor",
    "anyOf",
    "$comment",
    "const",
    "contains",
    "contentEncoding",
    "contentMediaType",
    "contentSchema",
    "default",
    "$defs",
    "dependentRequired",
    "dependentSchemas",
    "deprecated",
    "description",
    "$dynamicAnchor",
    "$dynamicRef",
    "else",
    "enum",
    "examples",
    "exclusiveMaximum",
    "exclusiveMinimum",
    "format",
    "$id",
    "if",
    "items",
    "maxContains",
    "maximum",
    "maxItems",
    "maxLength",
    "maxProperties",
    "minContains",
    "minimum",
    "minItems",
    "minLength",
    "minProperties",
    "multipleOf",
    "not",
    "oneOf",
    "pattern",
    "patternProperties",
    "prefixItems",
    "properties",
    "propertyNames",
    "readOnly",
    "$ref",
    "required",
    "$schema",
    "then",
    "title",
    "type",
    "unevaluatedItems",
    "unevaluatedProperties",
    "uniqueItems",
    "writeOnly"
  ]
};
function nativeDialect(id10) {
  if (id10 === void 0 || /^https:\/\/json-schema.org\/v1(?:\/2026)?#?$/.test(id10))
    return "v1";
  if (/^http:\/\/json-schema.org\/draft-06\/schema#?$/.test(id10))
    return "06";
  if (/^http:\/\/json-schema.org\/draft-07\/schema#?$/.test(id10))
    return "07";
  if (/^https:\/\/json-schema.org\/draft\/2019-09\/schema#?$/.test(id10))
    return "201909";
  if (/^https:\/\/json-schema.org\/draft\/2020-12\/schema#?$/.test(id10))
    return "202012";
  throw new NativeSchemaBuildError("UnsupportedJsonSchemaDialect", id10, "Cannot find dialect with ID '".concat(id10, "'. If the meta-schema is based on Draft 2019-09 or Draft 2020-12 and carries a $vocabulary keyword, simply add the meta-schema to the schema registry. Otherwise, explicitly register the dialect."));
}
var isNativeKeyword = function(dialect, keyword) {
  return keywords[dialect].includes(keyword);
};
var schemaValue = function(v) {
  return typeof v === "boolean" || nativeRecord(v);
};
var kind = function(v) {
  return v === null ? "Null" : Array.isArray(v) ? "Array" : nativeNumber(v) ? "Number" : nativeIsString(v) ? "String" : typeof v === "object" ? "Object" : v ? "True" : "False";
};
var stringKeywords = /* @__PURE__ */ new Set(["$comment", "contentEncoding", "contentMediaType", "description", "format", "pattern", "title", "$anchor", "$dynamicAnchor", "$ref", "$dynamicRef", "$recursiveRef"]);
var booleanKeywords = /* @__PURE__ */ new Set(["deprecated", "readOnly", "writeOnly", "uniqueItems", "$recursiveAnchor"]);
var numericKeywords = /* @__PURE__ */ new Set(["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf"]);
var nonnegativeKeywords = /* @__PURE__ */ new Set(["minContains", "maxContains", "minItems", "maxItems", "minLength", "maxLength", "minProperties", "maxProperties"]);
var maps = /* @__PURE__ */ new Set(["$defs", "definitions", "properties", "patternProperties", "dependentSchemas"]);
var alternatives = /* @__PURE__ */ new Set(["allOf", "anyOf", "oneOf", "prefixItems"]);
var schemas = /* @__PURE__ */ new Set(["additionalProperties", "additionalItems", "contains", "contentSchema", "items", "propertyNames", "unevaluatedItems", "unevaluatedProperties"]);
var conditionals = /* @__PURE__ */ new Set(["if", "then", "else", "not"]);
var typeNames = /* @__PURE__ */ new Set(["object", "array", "string", "number", "integer", "boolean", "null"]);
function checkNativeSchema(input2, inherited = "v1") {
  if (typeof input2 === "boolean")
    return;
  if (!nativeRecord(input2))
    throw new NativeSchemaBuildError("InvalidJsonSchema", "schema", "Schemas may only booleans or objects.  Received ".concat(kind(input2)), "ArgumentException");
  const declaredDialect = nativeProperty(input2, "$schema");
  if (declaredDialect !== void 0 && (!nativeIsString(declaredDialect) || !/^[a-z][a-z0-9+.-]*:/i.test(nativeString(declaredDialect))))
    throw new NativeSchemaBuildError("InvalidJsonSchema", "$schema", "$schema value MUST be an absolute IRI");
  const dialect = declaredDialect === void 0 ? inherited : nativeDialect(String(declaredDialect));
  const priority = function(key2) {
    return !isNativeKeyword(dialect, key2) ? -Infinity : key2 === "$schema" ? -3 : key2 === "$vocabulary" ? -2 : key2 === "$id" ? -1 : key2.startsWith("unevaluated") ? 2 : ["additionalProperties", "then", "else"].includes(key2) ? 1 : 0;
  };
  for (const [key2, value] of nativeEntries(input2).sort(function([a], [b]) {
    return priority(a) - priority(b);
  })) {
    const fail7 = function(message) {
      throw new NativeSchemaBuildError("InvalidJsonSchema", key2, message);
    };
    if (!isNativeKeyword(dialect, key2)) {
      if (dialect === "v1")
        throw new NativeSchemaBuildError("UnsupportedAppSchemaKeyword", key2, "Unknown keywords (".concat(key2, ") are disallowed for this dialect."));
      continue;
    }
    if (stringKeywords.has(key2)) {
      if (!nativeIsString(value))
        fail7("'".concat(key2, "' value must be a string, found ").concat(kind(value)));
      if (key2 === "pattern")
        nativeRegex(nativeString(value));
      if (key2 === "$anchor" || key2 === "$dynamicAnchor" || key2 === "$dynamicRef") {
        const anchor2 = String(value), pattern = key2 === "$dynamicRef" ? "^#[A-Za-z_][-A-Za-z0-9._]*$" : key2 === "$anchor" && dialect === "201909" ? "^[A-Za-z][-A-Za-z0-9.:_]*$" : "^[A-Za-z_][-A-Za-z0-9._]*$";
        if (!nativeRegex(pattern).test(anchor2))
          fail7("'".concat(key2, "' value").concat(key2 === "$dynamicAnchor" ? " '".concat(anchor2, "'") : "", " must match '").concat(pattern, "'"));
      }
    } else if (booleanKeywords.has(key2)) {
      if (typeof value !== "boolean")
        fail7("'".concat(key2, "' value must be a boolean, found ").concat(kind(value)));
    } else if (numericKeywords.has(key2)) {
      if (!nativeNumber(value))
        fail7("'".concat(key2, "' value must be a number, found ").concat(kind(value)));
    } else if (nonnegativeKeywords.has(key2)) {
      if (!nativeNumber(value))
        fail7("'".concat(key2, "' value must be a ").concat(key2 === "maxContains" || key2 === "maxItems" ? "integer" : "number", ", found ").concat(kind(value)));
      const numeric = Number(nativeNumberText(value));
      if (numeric !== Math.trunc(numeric))
        fail7("'".concat(key2, "' value must be a integer, found Number"));
      if (nativeCounter(value) < 0n)
        fail7("'".concat(key2, "' value must be non-negative, found ").concat(nativeCounter(value)));
    } else if (key2 === "enum" || key2 === "examples" || key2 === "required") {
      if (!Array.isArray(value))
        fail7("'".concat(key2, "' value must be an array, found ").concat(kind(value)).concat(key2 === "required" ? "." : ""));
      if (key2 === "required" && value.some(function(v) {
        return !nativeIsString(v);
      }))
        fail7("'required' value must be an array of strings.");
      if (key2 === "required")
        for (const name of value)
          nativeString(name);
    } else if (key2 === "type") {
      if (!nativeIsString(value) && !Array.isArray(value))
        fail7("'type' must be either a string or an array of strings");
      for (const type2 of Array.isArray(value) ? value : [value]) {
        if (!nativeIsString(type2))
          fail7("A 'type' array may only contain strings");
        nativeString(type2);
        if (!typeNames.has(String(type2)))
          fail7("'".concat(type2, "' is not a valid JSON Schema value type"));
      }
    } else if (key2 === "$id") {
      if (!nativeIsString(value))
        fail7("'$id' requires a string in the format of a URI");
      if (!["06", "07"].includes(dialect) && String(value).includes("#") && !String(value).endsWith("#"))
        fail7("'$id' must not contain a non-empty fragment");
    } else if (maps.has(key2)) {
      if (!nativeRecord(value))
        fail7("'".concat(key2, "' value must be an object, found ").concat(kind(value)));
      for (const [, child2] of nativeEntries(value)) {
        if (!schemaValue(child2))
          fail7("Values must be valid schemas");
        checkNativeSchema(child2, dialect);
      }
      if (key2 === "patternProperties")
        for (const pattern of Object.keys(value))
          nativeRegex(pattern);
    } else if (alternatives.has(key2)) {
      if (!Array.isArray(value))
        fail7("'".concat(key2, "' value must be an array, found ").concat(kind(value)).concat(key2 === "prefixItems" ? "" : "."));
      if (key2 !== "prefixItems" && value.length === 0)
        fail7("'".concat(key2, "' requires at least one subschema."));
      for (const child2 of value) {
        if (!schemaValue(child2))
          fail7(key2 === "prefixItems" ? "Values must be valid schemas" : "'".concat(key2, "' values must be valid schemas."));
        checkNativeSchema(child2, dialect);
      }
    } else if (conditionals.has(key2) || schemas.has(key2)) {
      if (key2 === "items" && ["06", "07", "201909"].includes(dialect) && Array.isArray(value)) {
        for (const child2 of value) {
          if (!schemaValue(child2))
            fail7("Values must be valid schemas");
          checkNativeSchema(child2, dialect);
        }
      } else {
        if (!schemaValue(value))
          fail7(conditionals.has(key2) ? "'".concat(key2, "' values must be valid schemas.") : "'".concat(key2, "' value must be ").concat(key2 === "items" && ["06", "07", "201909"].includes(dialect) ? "an object" : "a valid schema", ", found ").concat(kind(value)));
        if (key2 !== "contentSchema")
          checkNativeSchema(value, dialect);
      }
    } else if (key2 === "dependencies" || key2 === "dependentRequired") {
      if (!nativeRecord(value))
        fail7("'".concat(key2, "' value must be an object, found ").concat(kind(value)));
      for (const child2 of Object.values(value)) {
        if (Array.isArray(child2) && child2.every(function(v) {
          return nativeIsString(v);
        })) {
          for (const name of child2)
            String(name);
          continue;
        }
        if (key2 === "dependencies" && schemaValue(child2)) {
          checkNativeSchema(child2, dialect);
          continue;
        }
        fail7(key2 === "dependencies" ? "Values must be an arrays of strings or a valid schemas" : "Values must be arrays of strings");
      }
    } else if (key2 === "$vocabulary") {
      if (!nativeRecord(value))
        fail7("'$vocabulary' value must be an object, found ".concat(kind(value)));
      if (Object.values(value).some(function(v) {
        return typeof v !== "boolean";
      }))
        fail7("Vocabulary requirements must be booleans");
    }
  }
}

// dist/core/json-schema-uri-data.js
var nativeUriUnicodeLiteralRanges = Object.freeze({
  path: Object.freeze([[160, 55295], [63744, 64975], [65008, 65519], [65536, 131069], [131072, 196605], [196608, 262141], [262144, 327677], [327680, 393213], [393216, 458749], [458752, 524285], [524288, 589821], [589824, 655357], [655360, 720893], [720896, 786429], [786432, 851965], [851968, 917501], [921600, 983037]].map(function(range) {
    return Object.freeze(range);
  })),
  query: Object.freeze([[160, 55295], [57344, 64975], [65008, 65519], [65536, 131069], [131072, 196605], [196608, 262141], [262144, 327677], [327680, 393213], [393216, 458749], [458752, 524285], [524288, 589821], [589824, 655357], [655360, 720893], [720896, 786429], [786432, 851965], [851968, 917501], [921600, 983037], [983040, 1048573], [1048576, 1114109]].map(function(range) {
    return Object.freeze(range);
  })),
  fragment: Object.freeze([[160, 55295], [63744, 64975], [65008, 65519], [65536, 131069], [131072, 196605], [196608, 262141], [262144, 327677], [327680, 393213], [393216, 458749], [458752, 524285], [524288, 589821], [589824, 655357], [655360, 720893], [720896, 786429], [786432, 851965], [851968, 917501], [921600, 983037]].map(function(range) {
    return Object.freeze(range);
  }))
});

// dist/core/json-schema-uri.js
function nativeUriDisplay(text36) {
  const query = text36.indexOf("?"), fragment = text36.indexOf("#");
  return text36.replace(/%(?:C[2-9A-F]|D[0-9A-F])%[89AB][0-9A-F]|%E[0-9A-F](?:%[89AB][0-9A-F]){2}|%F[0-4](?:%[89AB][0-9A-F]){3}/gi, function(escaped, offset) {
    let value;
    try {
      value = decodeURIComponent(escaped);
    } catch {
      return escaped;
    }
    const code = value.codePointAt(0);
    const component3 = fragment >= 0 && offset > fragment ? "fragment" : query >= 0 && offset > query ? "query" : "path";
    return nativeUriUnicodeLiteralRanges[component3].some(function([start, end]) {
      return code >= start && code <= end;
    }) ? value : escaped;
  });
}

// dist/core/json-schema-diagnostics.js
function getNativeSchemaListDetails(result2) {
  const queue = [result2], details = [];
  for (let index2 = 0; index2 < queue.length; index2++) {
    const current = queue[index2];
    queue.push(...current.details);
    details.push({ ...current, details: [] });
  }
  return details;
}
function getNativeSchemaLeafIssues(result2) {
  if (result2.valid)
    return [];
  const invalidChildren = result2.details.filter(function(detail) {
    return !detail.valid;
  });
  return invalidChildren.length ? invalidChildren.flatMap(getNativeSchemaLeafIssues) : Object.entries(result2.errors).map(function([keyword, message]) {
    return "".concat(result2.path, " [").concat(result2.evaluationPath, "] ").concat(keyword, ": ").concat(message);
  });
}
var pointer = function(v) {
  return String(v).replace(/~/g, "~0").replace(/\//g, "~1");
};
var append = function(p, ...keys) {
  return p + keys.map(function(key2) {
    return "/" + pointer(key2);
  }).join("");
};
var unique = function(values3) {
  return [...new Set(values3)];
};
var typeOrder = ["object", "array", "boolean", "string", "number", "integer", "null"];
function serializedToken(value) {
  try {
    return nativeValueText(value);
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError)
      throw new NativeSchemaBuildError("JsonSchemaSerialization", "value", "The object or value could not be serialized. Path: $.", "JsonException");
    throw error2;
  }
}
function valueType(value) {
  return value === null ? "null" : Array.isArray(value) ? "array" : nativeNumber(value) ? nativeIsInteger(value) ? "integer" : "number" : nativeIsString(value) ? "string" : typeof value;
}
function assertionMessage(keyword, schema3, value) {
  const limit = schema3[keyword];
  switch (keyword) {
    case "type": {
      const expected = unique((Array.isArray(limit) ? limit : [limit]).map(String));
      return "Value is ".concat(nativeValueText(valueType(value)), " but should be ").concat(nativeValueText(typeOrder.filter(function(t) {
        return expected.includes(t);
      }).join(", ") || "0"));
    }
    case "const":
      return "Expected " + nativeValueText(serializedToken(limit));
    case "enum":
      serializedToken(value);
      serializedToken(limit);
      return "Value should match one of the values specified by the enum";
    case "required":
      return "Required properties " + nativeValueText(unique(limit.map(String).filter(function(name) {
        return !nativeHasOwn(value, name);
      }))) + " are not present";
    case "dependentRequired": {
      const missing2 = nativeEntries(limit).flatMap(function([key2, requirements]) {
        return nativeHasOwn(value, key2) ? requirements.filter(function(name) {
          return !nativeHasOwn(value, String(name));
        }) : [];
      });
      return "Some required property dependencies are missing: " + nativeValueText(unique(missing2.map(String)));
    }
    case "minimum":
      return "".concat(nativeNumberText(value), " should be at least ").concat(nativeNumberText(limit));
    case "maximum":
      return "".concat(nativeNumberText(value), " should be at most ").concat(nativeNumberText(limit));
    case "exclusiveMinimum":
      return "".concat(nativeNumberText(value), " should be greater than ").concat(nativeNumberText(limit));
    case "exclusiveMaximum":
      return "".concat(nativeNumberText(value), " should be less than ").concat(nativeNumberText(limit));
    case "multipleOf":
      return "".concat(nativeNumberText(value), " should be a multiple of ").concat(nativeNumberText(limit));
    case "minLength":
      return "Value should be at least ".concat(nativeCounter(limit), " characters");
    case "maxLength":
      return "Value should be at most ".concat(nativeCounter(limit), " characters");
    case "minItems":
      return "Value should have at least ".concat(nativeCounter(limit), " items");
    case "maxItems":
      return "Value should have at most ".concat(nativeCounter(limit), " items");
    case "minProperties":
      return "Value should have at least ".concat(nativeCounter(limit), " properties");
    case "maxProperties":
      return "Value should have at most ".concat(nativeCounter(limit), " properties");
    case "pattern":
      return "The string value is not a match for the indicated regular expression";
    case "format":
      return "Value does not match format " + nativeValueText(limit);
    case "uniqueItems": {
      const duplicates = nativeDuplicates(value);
      return "Found duplicates at the following index pairs: " + nativeValueText(duplicates);
    }
    default:
      throw new ProtocolError("MissingNativeSchemaDiagnostic", keyword);
  }
}
var mapKeywords = ["properties", "patternProperties", "$defs", "definitions", "dependentSchemas"];
var arrayKeywords = ["allOf", "anyOf", "oneOf", "prefixItems"];
var singleKeywords = [
  "additionalProperties",
  "additionalItems",
  "contains",
  "not",
  "if",
  "then",
  "else",
  "propertyNames",
  "unevaluatedItems",
  "unevaluatedProperties"
];
var applicators = /* @__PURE__ */ new Set([...mapKeywords, ...arrayKeywords, ...singleKeywords, "items", "dependencies", "$ref", "$dynamicRef", "$recursiveRef"]);
var annotations = /* @__PURE__ */ new Set([
  "contentEncoding",
  "contentMediaType",
  "contentSchema",
  "default",
  "deprecated",
  "description",
  "examples",
  "format",
  "readOnly",
  "title",
  "writeOnly"
]);
var anonymousSchemaBaseUri = "https://json-everything.lib/shared";
function createSchemaDiagnostics(schema3, options, atomic) {
  const resources3 = /* @__PURE__ */ new Map(), anchors = /* @__PURE__ */ new Map(), dynamic = /* @__PURE__ */ new Map();
  const recursive = /* @__PURE__ */ new Map();
  function build(value, base, schemaPointer, inheritedDialect, relativePath = "", referencePointer = schemaPointer) {
    const dialect = nativeRecord(value) && nativeIsString(value.$schema) ? nativeString(value.$schema) : inheritedDialect;
    const declaresId = nativeRecord(value) && nativeIsString(value.$id);
    if (declaresId) {
      base = import_fast_uri.default.resolve(base, String(value.$id));
      referencePointer = "";
    }
    const descendantPrefix = declaresId ? relativePath : schemaPointer;
    const node2 = { schema: value, base: base.split("#")[0], schemaPointer, referencePointer, dialect, children: [], keywordChildren: /* @__PURE__ */ new Map() };
    if (referencePointer === "")
      resources3.set(node2.base, node2);
    if (!nativeRecord(value))
      return node2;
    if (nativeIsString(value.$anchor))
      anchors.set(node2.base + "#" + value.$anchor, node2);
    if (nativeIsString(value.$dynamicAnchor)) {
      dynamic.set(node2.base + "#" + value.$dynamicAnchor, node2);
      if (dialect.includes("2020-12"))
        anchors.set(node2.base + "#" + value.$dynamicAnchor, node2);
    }
    if (value.$recursiveAnchor === true)
      recursive.set(node2.base, node2);
    function child2(definition, childValue, ...keys) {
      const key2 = append("", ...keys);
      const localPath = keys.length > 1 ? append("", ...keys.slice(1)) : relativePath;
      const target6 = build(childValue, node2.base, append(descendantPrefix, keys[0]) + localPath, dialect, localPath, append(referencePointer, ...keys));
      const group2 = node2.keywordChildren.get(definition) ?? /* @__PURE__ */ new Map();
      group2.set(key2, [...group2.get(key2) ?? [], target6]);
      node2.keywordChildren.set(definition, group2);
      node2.children.push(target6);
    }
    for (const [key2, definition] of nativeEntries(value)) {
      if (mapKeywords.includes(key2) && nativeRecord(definition))
        for (const [name, childValue] of nativeEntries(definition))
          child2(definition, childValue, key2, name);
      else if (arrayKeywords.includes(key2) && Array.isArray(definition) || key2 === "items" && Array.isArray(definition))
        definition.forEach(function(v, i) {
          return child2(definition, v, key2, i);
        });
      else if (singleKeywords.includes(key2) || key2 === "items")
        child2(definition, definition, key2);
      else if (key2 === "dependencies" && nativeRecord(definition)) {
        for (const [name, v] of nativeEntries(definition))
          if (!Array.isArray(v))
            child2(definition, v, key2, name);
      }
    }
    return node2;
  }
  for (const [id10, reference] of Object.entries(options.references ?? {})) {
    const node2 = build(reference, options.referenceBaseUris?.[id10] ?? id10, "", options.defaultDialect ?? "v1");
    resources3.set(id10.split("#")[0], node2);
  }
  const root = build(schema3, typeof schema3 === "boolean" ? "https://json-schema.org/" + schema3 : options.baseUri ?? anonymousSchemaBaseUri, "", options.defaultDialect ?? "v1");
  function resolve2(node2, reference) {
    const resolved = import_fast_uri.default.resolve(node2.base, reference), hash = resolved.indexOf("#");
    const base = hash < 0 ? resolved : resolved.slice(0, hash), fragment = hash < 0 ? "" : resolved.slice(hash + 1);
    if (fragment && !fragment.startsWith("/")) {
      const anchor2 = anchors.get(resolved);
      if (anchor2)
        return anchor2;
    } else {
      let target6 = resources3.get(base);
      if (target6 && fragment) {
        const decoded = decodeURIComponent(fragment);
        const find2 = function(n) {
          return n.referencePointer === decoded ? n : n.children.map(find2).find(function(v) {
            return v !== void 0;
          });
        };
        target6 = find2(target6);
      }
      if (target6)
        return target6;
    }
    throw new NativeSchemaBuildError("UnsupportedAppSchemaRef", resolved, "Could not resolve '".concat(nativeUriDisplay(resolved), "'"), "RefResolutionException");
  }
  const checkedCycles = /* @__PURE__ */ new Set();
  function detectCycles(node2) {
    if (checkedCycles.has(node2))
      return;
    checkedCycles.add(node2);
    const found = /* @__PURE__ */ new Set([node2]);
    let current = node2;
    while (nativeRecord(current.schema) && nativeIsString(current.schema.$ref)) {
      const reference = nativeString(current.schema.$ref);
      let target6;
      try {
        target6 = resolve2(current, reference);
      } catch (error2) {
        if (error2 instanceof NativeSchemaBuildError && error2.exceptionType === "RefResolutionException")
          break;
        throw error2;
      }
      if (found.has(target6))
        throw new NativeSchemaBuildError("JsonSchemaEvaluationCycle", "$ref", "Cycle detected starting with a reference to '".concat(reference, "'"));
      found.add(target6);
      current = target6;
    }
    for (const child2 of node2.children)
      detectCycles(child2);
  }
  detectCycles(root);
  function evaluate(node2, value, path, evaluationPath, scope, active) {
    const result2 = {
      valid: true,
      path,
      schemaPath: nativeUriDisplay(node2.base + "#" + node2.schemaPointer),
      evaluationPath,
      errors: {},
      annotations: {},
      details: []
    };
    if (typeof node2.schema === "boolean") {
      result2.valid = node2.schema;
      if (!node2.schema)
        result2.errors[""] = "All values fail against the false schema";
      return result2;
    }
    const schema4 = node2.schema, localScope = scope.at(-1) === node2.base ? scope : [...scope, node2.base];
    const dialect = nativeDialect(node2.dialect === "v1" ? void 0 : node2.dialect);
    const registration = node2.base + "#" + node2.schemaPointer + "|" + path;
    if (active.has(registration))
      throw new NativeSchemaBuildError("JsonSchemaEvaluationCycle", evaluationPath, "Cycle detected at evaluation path '".concat(evaluationPath, "' and instance location '").concat(path, "'"));
    const nextActive = new Set(active);
    nextActive.add(registration);
    let activeDefinition;
    const child2 = function(key2, v = value, p = path, e = evaluationPath + key2, ordinal5 = 0) {
      const target6 = node2.keywordChildren.get(activeDefinition)?.get(key2)?.[ordinal5];
      if (!target6)
        throw new ProtocolError("InvalidJsonSchema", node2.base + "#" + append(node2.schemaPointer, key2));
      return evaluate(target6, v, p, e, localScope, nextActive);
    };
    const fail7 = function(key2, message) {
      result2.valid = false;
      if (message !== void 0)
        result2.errors[key2] = message;
    };
    const summarized = function(key2, details, message, always = false) {
      result2.details.push(...details);
      if (details.some(function(d) {
        return !d.valid;
      }))
        fail7(key2, options.includeApplicatorErrors === false && !always ? void 0 : message);
    };
    let ifValid;
    const priority = function(key2) {
      return key2 === "$ref" && ["06", "07"].includes(dialect) ? -4 : key2 === "$schema" ? -3 : key2 === "$vocabulary" ? -2 : key2 === "$id" ? -1 : key2 === "unevaluatedItems" || key2 === "unevaluatedProperties" ? 2 : ["additionalProperties", "then", "else"].includes(key2) ? 1 : 0;
    };
    for (const [key2, definition] of nativeEntries(schema4).sort(function([a], [b]) {
      return priority(a) - priority(b);
    })) {
      activeDefinition = definition;
      if (!isNativeKeyword(dialect, key2)) {
        result2.annotations[key2] = cloneNativeValue(definition);
        continue;
      }
      if (!applicators.has(key2)) {
        const atom = { [key2]: definition };
        if (node2.dialect !== "v1")
          atom.$schema = node2.dialect;
        if (atomic(atom, value).some(function(error2) {
          return error2.keyword === key2;
        }))
          fail7(key2, assertionMessage(key2, atom, value));
        if (annotations.has(key2))
          result2.annotations[key2] = cloneNativeValue(definition);
        continue;
      }
      if (key2 === "$ref" || key2 === "$dynamicRef" || key2 === "$recursiveRef") {
        let target6;
        if (key2 === "$dynamicRef") {
          const ref = import_fast_uri.default.resolve(node2.base, String(definition)), anchor2 = ref.slice(ref.indexOf("#") + 1);
          target6 = dynamic.has(ref) ? localScope.map(function(base) {
            return dynamic.get(base + "#" + anchor2);
          }).find(function(v) {
            return v !== void 0;
          }) : resolve2(node2, String(definition));
        } else if (key2 === "$recursiveRef" && recursive.has(node2.base))
          target6 = localScope.map(function(base) {
            return recursive.get(base);
          }).find(function(v) {
            return v !== void 0;
          });
        else
          target6 = resolve2(node2, String(definition));
        const detail = evaluate(target6, value, path, append(evaluationPath, key2), localScope, nextActive);
        result2.details.push(detail);
        if (!detail.valid)
          fail7(key2);
        if (key2 === "$ref" && options.defaultDialect && ["06", "07"].includes(nativeDialect(options.defaultDialect)))
          break;
      } else if (["allOf", "anyOf", "oneOf"].includes(key2)) {
        const details = definition.map(function(_, i) {
          return child2(append("", key2, i));
        });
        result2.details.push(...details);
        const matches6 = details.filter(function(d) {
          return d.valid;
        }).length;
        if (key2 === "allOf" && matches6 !== details.length)
          fail7(key2, options.includeApplicatorErrors === false ? void 0 : "Value does not match all of the specified schemas; failing schema indexes: " + nativeValueText(details.flatMap(function(d, i) {
            return d.valid ? [] : [i];
          })));
        if (key2 === "anyOf" && matches6 === 0)
          fail7(key2, options.includeApplicatorErrors === false ? void 0 : "Value does not match any of the specified schemas");
        if (key2 === "oneOf" && matches6 !== 1)
          fail7(key2, options.includeApplicatorErrors === false ? void 0 : "Expected 1 matching subschema but found ".concat(matches6));
      } else if (key2 === "not" || key2 === "if") {
        const detail = child2(append("", key2));
        result2.details.push(detail);
        if (key2 === "not" && detail.valid)
          fail7(key2, options.includeApplicatorErrors === false ? void 0 : "The subschema passed evaluation but was expected to fail");
        if (key2 === "if")
          ifValid = detail.valid;
      } else if (key2 === "then" || key2 === "else") {
        if (ifValid !== (key2 === "then"))
          continue;
        const detail = child2(append("", key2));
        result2.details.push(detail);
        if (!detail.valid)
          fail7(key2, options.includeApplicatorErrors === false ? void 0 : key2 === "then" ? "The if condition passed, but the then schema did not" : "The if subschema failed, but the else subschema passed");
      } else if (key2 === "properties" && nativeRecord(value)) {
        const ordinals = /* @__PURE__ */ new Map();
        const details = nativeKeys(definition).flatMap(function(name) {
          const ordinal5 = ordinals.get(name) ?? 0;
          ordinals.set(name, ordinal5 + 1);
          const instance = nativeFirstProperty(value, name);
          return instance !== void 0 ? [child2(append("", key2, name), instance, append(path, name), evaluationPath + append("", key2, name), ordinal5)] : [];
        });
        result2.annotations.properties = unique(nativeKeys(definition).filter(function(name) {
          return nativeFirstProperty(value, name) !== void 0;
        }));
        summarized(key2, details, "Some properties did not match the required schema: " + nativeValueText(unique(details.filter(function(d) {
          return !d.valid;
        }).map(function(d) {
          return d.path.slice(path.length + 1).replace(/~1/g, "/").replace(/~0/g, "~");
        }))));
      } else if (key2 === "patternProperties" && nativeRecord(value)) {
        const details = [], names3 = [], failed = [];
        for (const pattern of nativeKeys(definition))
          for (const [name, property2] of nativeEntries(value)) {
            if (!nativeRegex(pattern).test(name))
              continue;
            const detail = child2(append("", key2, pattern), property2, append(path, name));
            details.push(detail);
            names3.push(name);
            if (!detail.valid)
              failed.push(name);
          }
        result2.annotations.patternProperties = unique(names3);
        summarized(key2, details, "Some properties did not match their pattern-based schemas: " + nativeValueText(unique(failed)));
      } else if (["additionalProperties", "unevaluatedProperties", "propertyNames"].includes(key2) && nativeRecord(value)) {
        const evaluated = /* @__PURE__ */ new Set();
        if (key2 === "additionalProperties") {
          if (nativeRecord(schema4.properties))
            nativeKeys(schema4.properties).forEach(function(n) {
              return evaluated.add(n);
            });
          if (nativeRecord(schema4.patternProperties)) {
            for (const n of nativeKeys(value))
              if (nativeKeys(schema4.patternProperties).some(function(p) {
                return nativeRegex(p).test(n);
              }))
                evaluated.add(n);
          }
        }
        const all = key2 === "unevaluatedProperties" && collectProperties(result2, evaluated);
        const entries2 = all ? [] : nativeEntries(value).filter(function([name]) {
          return !evaluated.has(name);
        }), names3 = entries2.map(function([name]) {
          return name;
        });
        const details = entries2.map(function([name, property2]) {
          return child2(append("", key2), key2 === "propertyNames" ? name : property2, append(path, name));
        });
        if (key2 !== "propertyNames")
          result2.annotations[key2] = true;
        const text36 = key2 === "propertyNames" ? "Some property names did not match the required schema: " : key2 === "additionalProperties" ? "Some additional properties did not match the required schema: " : "Some unevaluated properties did not match the required schema: ";
        summarized(key2, details, text36 + nativeValueText(unique(names3.filter(function(_, i) {
          return !details[i].valid;
        }))), key2 === "propertyNames");
      } else if (key2 === "dependentSchemas" && nativeRecord(value)) {
        const names3 = nativeKeys(value).filter(function(n) {
          return Object.hasOwn(definition, n);
        });
        const details = names3.map(function(n) {
          return child2(append("", key2, n));
        });
        summarized(key2, details, "Some properties failed their dependent schemas: " + nativeValueText(unique(names3.filter(function(_, i) {
          return !details[i].valid;
        }))), true);
      } else if (key2 === "dependencies" && nativeRecord(value)) {
        const missing2 = [];
        for (const [name, dependency2] of nativeEntries(definition)) {
          if (!nativeHasOwn(value, name))
            continue;
          if (Array.isArray(dependency2))
            missing2.push(...dependency2.filter(function(n) {
              return !nativeHasOwn(value, String(n));
            }));
          else {
            const detail = child2(append("", key2, name));
            result2.details.push(detail);
            if (!detail.valid)
              fail7(key2);
          }
        }
        if (missing2.length)
          fail7(key2, "Some required property dependencies are missing: " + nativeValueText(unique(missing2.map(String))));
      } else if (key2 === "contains" && Array.isArray(value)) {
        const details = value.map(function(v, i) {
          return child2(append("", key2), v, append(path, i));
        });
        result2.details.push(...details);
        const matches6 = details.flatMap(function(d, i) {
          return d.valid ? [i] : [];
        }), minimum = schema4.minContains === void 0 ? 1n : nativeCounter(schema4.minContains), maximum = schema4.maxContains === void 0 ? 9223372036854775807n : nativeCounter(schema4.maxContains);
        result2.annotations.contains = matches6;
        if (BigInt(matches6.length) < minimum)
          fail7(key2, "Value should contain at least ".concat(minimum, " matching items"));
        else if (BigInt(matches6.length) > maximum)
          fail7(key2, "Value should contain no more than ".concat(maximum, " matching items"));
      } else if (key2 === "prefixItems" && Array.isArray(value)) {
        const details = definition.slice(0, value.length).map(function(_, i) {
          return child2(append("", key2, i), value[i], append(path, i));
        });
        result2.annotations.prefixItems = details.length - 1;
        summarized(key2, details, "Some prefix items do not match the required schema; failing indexes: " + nativeValueText(details.flatMap(function(d, i) {
          return d.valid ? [] : [i];
        })));
      } else if (key2 === "items" && Array.isArray(value)) {
        const tuple = Array.isArray(definition), modern = node2.dialect === "v1" || /2020-12|\/v1/.test(node2.dialect);
        const offset = modern && Array.isArray(schema4.prefixItems) ? schema4.prefixItems.length : 0;
        const count2 = tuple ? definition.length : !modern && typeof definition === "boolean" ? 1 : value.length;
        const details = value.slice(offset, offset + count2).map(function(v, i) {
          return child2(append("", key2, ...tuple ? [i] : []), v, append(path, i), modern ? append(evaluationPath, key2, key2) : tuple || typeof definition === "boolean" ? append(evaluationPath, i, key2, i) : append(evaluationPath, key2));
        });
        result2.annotations.items = tuple || !modern && typeof definition === "boolean" ? details.length - 1 : true;
        summarized(key2, details, "Some items do not match the required schema; failing indexes: " + nativeValueText(details.flatMap(function(d, i) {
          return d.valid ? [] : [offset + i];
        })));
      } else if (key2 === "additionalItems" && Array.isArray(value) && Array.isArray(schema4.items)) {
        const offset = schema4.items.length, details = value.slice(offset).map(function(v, i) {
          return child2(append("", key2), v, append(path, offset + i), append(evaluationPath, key2, key2));
        });
        result2.annotations.additionalItems = true;
        summarized(key2, details, "Some items do not match the required schema; failing indexes: " + nativeValueText(details.flatMap(function(d, i) {
          return d.valid ? [] : [offset + i];
        })));
      } else if (key2 === "unevaluatedItems" && Array.isArray(value)) {
        const evaluated = /* @__PURE__ */ new Set();
        collectItems(result2, evaluated, value.length, /2019-09/.test(node2.dialect));
        const indexes = value.map(function(_, i) {
          return i;
        }).filter(function(i) {
          return !evaluated.has(i);
        });
        const details = indexes.map(function(index2, i) {
          return child2(append("", key2), value[index2], append(path, /2019-09/.test(node2.dialect) ? i : index2));
        });
        result2.annotations.unevaluatedItems = true;
        summarized(key2, details, "Some unevaluated items did not match the required schema; failing indexes: " + nativeValueText(indexes.filter(function(_, i) {
          return !details[i].valid;
        })));
      }
    }
    if (!result2.valid && !options.preserveDroppedAnnotations)
      result2.annotations = {};
    for (const key2 of options.ignoredAnnotations ?? [])
      delete result2.annotations[key2];
    if (options.addAnnotationForUnknownKeywords) {
      const unknown2 = nativeKeys(schema4).filter(function(key2) {
        return !isNativeKeyword(dialect, key2);
      });
      if (unknown2.length)
        result2.annotations.$unknownKeywords = unknown2;
    }
    return result2;
  }
  function collectProperties(result2, names3) {
    if (result2.annotations.additionalProperties !== void 0 || result2.annotations.unevaluatedProperties !== void 0)
      return true;
    for (const key2 of ["properties", "patternProperties"])
      if (Array.isArray(result2.annotations[key2]))
        for (const name of result2.annotations[key2])
          names3.add(String(name));
    for (const d of result2.details)
      if (d.valid && d.path === result2.path && collectProperties(d, names3))
        return true;
    return false;
  }
  function collectItems(result2, indexes, length2, old) {
    const annotations2 = result2.annotations;
    if (annotations2.unevaluatedItems !== void 0 || old && annotations2.additionalItems !== void 0 || !old && annotations2.items !== void 0 || old && annotations2.items === true) {
      for (let i = 0; i < length2; i++)
        indexes.add(i);
    }
    const last4 = Number(annotations2[old ? "items" : "prefixItems"] ?? -1);
    if (Number.isFinite(last4))
      for (let i = 0; i <= last4; i++)
        indexes.add(i);
    if (!old && Array.isArray(annotations2.contains))
      for (const index2 of annotations2.contains)
        indexes.add(Number(index2));
    for (const d of result2.details)
      if (d.valid && d.path === result2.path)
        collectItems(d, indexes, length2, old);
  }
  const evaluateHierarchy = function(value) {
    return evaluate(root, value, "", "", [], /* @__PURE__ */ new Set());
  };
  function evaluateList(value) {
    const result2 = evaluateHierarchy(value), queue = [result2], diagnostics = [];
    for (let i = 0; i < queue.length; i++) {
      const current = queue[i];
      queue.push(...current.details);
      if (!current.valid && Object.keys(current.errors).length)
        diagnostics.push({ path: current.path, schemaPath: current.schemaPath, errors: current.errors });
    }
    return { valid: result2.valid, diagnostics };
  }
  return { evaluateHierarchy, evaluateList };
}
export { nativeRegexFormat, nativeDialect, nativeIsString, nativeString, nativeNumber, nativeIsInteger, nativeRecord, nativeEntries, isNativeKeyword, nativeEquivalent, nativeNumberCompare, nativeDivides, nativeCounter, nativePropertyCount, nativeHasOwn, nativeRegex, nativeDuplicates, import__2, import__, import_ajv, json_schema_draft_06_default, import_ajv_formats, checkNativeSchema, createSchemaDiagnostics, readNativeValue, nativeValueText, NativeSchemaBuildError, requireFixedResource, requireFixedResources, contentDigest, validateDirectedAcyclicGraph, NativeJsonElement, NativeJsonDocument, getNativeSchemaLeafIssues, validateResourceContents, nativeUnicodeRanges, NativeJsonDateTimeOffsetValue, NativeJsonDecimalValue, assertResourceReleaseIdentity, normalizedScopes, scopeAllows, checkedComponentPermissionExecutionInput, NativeChildRuntimeError, NativeDirectFormulaBuildError, sameComponentPermissionTarget, PermissionDataError, validatePermissionConfiguration, getNativeSchemaListDetails, NativeRegexOptions, parseNativeSchemaRegex, nativeRegexWord, nativePlanRefJsonType, NativeTaskStatus, prepareComponentPermissionChanges, PermissionArgumentError, PermissionArgumentNullError, validatePermissionApplication, normalizePermissionConfiguration, permissionPrincipalKey, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, validatePermissionPreparationContext, checkComponentPermissionExecutionTarget, topologicalOrder, resourcePath, NativeSuspendReason, nativeTaskStep, emptyNativeContextScope, NativeAgentArtifactSource, NativeChildAgentStartMode, nativeChildAgentRequest, NativeChildAgentSequence, NativeTodoStatus, NativePlanConfirmationStatus, nativeTaskRuntimeState, nativePlanRefEquals, NativeToolExecutionStatus, NativeToolExecutionErrorValue, NativeToolRecoveryWait, NativeToolChildAgentWaitItem, NativeToolChildAgentWait };
