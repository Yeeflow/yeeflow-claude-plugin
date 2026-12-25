import "./main-part44-native-workflow-designer-chat-tools.js";
import { nativeDataListMetadataJsonTypes, NativeChildRuntimeError, NativeDesignerClientToolBridgeCore, nativeDesignerClientToolBridgeMaxResultBytes, nativeListObject, NativeDesignerClientToolOptions, isBuilderWhitespace, NativeDesignerClientToolCall, nativeDesignerJsonPayloadWireOptions, NativeDesignerClientToolStatus, NativeTaskStatus, NativeSuspendReason, nativeJsonDomTypes, NativeJsonDomObject, NativeJsonDocument, NativeControlOperationKind, NativeJsonDomNode, NativeCollectionSceneToolSupport, trimBuilderWhitespace, NativeJsonDomValue, NativeJsonElement, controlTreeEntries, requireValue, object, text, initializeCompleteDashboardForm, regenerateInsertedControlIds, validateControlIds, ProtocolError, WorkflowGraphValidationError, logicalTool, deepFreeze, int64, exact, sha256, assertJson, validateHostModelOptions, assertAkAgentSecretFree, matchesMcpEndpoint, isNativeHost, registeredTool } from "./main-part0.js";
import { designerReceiptHash, NativeTaskRuntimeStateAccessor } from "./main-part22-native-task-runtime-state.js";
import { NativeToolExecutionResult } from "./main-part23-native-tool-execution-result.js";
import { NativeAIBuilderTool } from "./main-part25-native-builder-tool.js";
import { contentHash, prepareNativeComponentPermissions, compareNativeComponentPermissionReadback, native_agent_copilot_generated_default, akAgentDefinitionFromCarrier, decodeAkAgentCarrier } from "./main-part2.js";
import { currentCopilotDeploymentTool, resolveCopilotDeploymentBinding, prepareScopedAkAgentSave, prepareScopedKnowledgeSave, prepareScopedCustomServiceSave, prepareBusinessComponentPublishAfterSave, prepareScopedBusinessComponentPublish, prepareScopedCopilotDeployment, observeScopedBusinessComponentResponse, bindCopilotDeploymentAccess, checkCopilotDeploymentBinding, checkScopedBusinessAction, FileScopedReportSaveStore, observeScopedReportSaveResponse, ScopedReportPreparation, SCOPED_REPORT_READ_CONTRACTS, ScopedReportSaveCoordinator } from "./main-part37.js";
import { decodeBusinessIdAllocation, parseMcpBody, readBusinessComponentDetail, readBusinessComponentContract } from "./main-part1.js";
import { same26, asJson3, checkIdentity, currentAttempt, connectionOf } from "./main-part6.js";
import { openCurrentResourceAuthority } from "./main-part3.js";
import { createSnapshotCustomCodeCompiler } from "./main-part35.js";
import { checkPlannedUpdate } from "./main-part7.js";
import { cliReleaseRoot, currentCliResourceCatalog } from "./main-part4.js";


// dist/runtime/native-data-report-node-property-context.js
var nativeDataReportNodePropertyRequirementsJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.DataReportNodePropertyRequirements", constructorParameters: true, members: [
  { name: "TargetNodeId", type: { kind: "string" } },
  { name: "FilterFields", type: { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [], constructorParameter: false }
] };

// dist/runtime/native-data-report-node-filter-tool.js
var nativeDataReportNodeFilterStateJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportNodeFilterTool+FilterState", constructorParameters: true, members: [
  { name: "Current", type: { kind: "json-element" } },
  { name: "Mode", type: { kind: "string" } },
  { name: "LiteralOnly", type: { kind: "boolean" } },
  { name: "Fields", type: { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: "System.Collections.Generic.IReadOnlyList`1" } }
] };

// dist/runtime/native-designer-client-tool-bridge.js
var nativeDesignerClientActionJsonType = { kind: "object", name: "DesignerClientToolBridge.Action", members: [
  { name: "type", type: { kind: "string" } },
  { name: "cardId", type: { kind: "string" } },
  { name: "toolName", type: { kind: "string" } },
  { name: "toolCallID", type: { kind: "string" } },
  { name: "rootRunID", type: { kind: "string" } },
  { name: "runID", type: { kind: "string" } },
  { name: "expiresAt", type: { kind: "date-time-offset" } },
  { name: "arguments", type: { kind: "json-element" } },
  { name: "limits", type: { kind: "object", name: "DesignerClientToolBridge.Action.Limits", members: [{ name: "maxResultBytes", type: { kind: "int32" } }] } }
] };
function state(message) {
  throw new NativeChildRuntimeError("AIExecutionStateException", message, "AI_EXECUTION_INVALID_STATE");
}
function nullableLongValue(value) {
  if (value === null)
    throw new NativeChildRuntimeError("InvalidOperationException", "Nullable object must have a value.");
  return value;
}
var NativeDesignerClientToolBridge = class _NativeDesignerClientToolBridge {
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
  static Hash(value) {
    return designerReceiptHash(value);
  }
  static IsTerminal(status) {
    return NativeDesignerClientToolBridgeCore.IsTerminal(status);
  }
  CreateAction(call) {
    return {
      type: "designer.tool",
      cardId: this.Primitives.FormatInt64Invariant(nativeListObject(call).CardId),
      toolName: call.ToolName,
      toolCallID: call.ToolCallId,
      rootRunID: this.Primitives.FormatInt64Invariant(call.RootRunId),
      runID: this.Primitives.FormatInt64Invariant(call.RunId),
      expiresAt: call.ExpiresAt,
      arguments: call.Arguments,
      limits: { maxResultBytes: NativeDesignerClientToolOptions.GetResultLimit(call) }
    };
  }
  ValidateInvocation(invocation) {
    this.Core.ValidateInvocation(invocation);
  }
  async PrepareAsync(task, toolCallId, invocation, cancellationToken) {
    this.ValidateInvocation(invocation);
    nativeListObject(nativeListObject(this.Services).Options).Validate();
    if (nativeListObject(task).ChatId === null || nullableLongValue(task.ChatId) <= 0n || toolCallId === null || isBuilderWhitespace(toolCallId))
      state("Designer tools require a Chat and a real tool call identity.");
    const plan2 = await nativeListObject(this.Executions).GetPlanAsync(task.TenantId, task.PlanId, cancellationToken) ?? state("Designer execution plan was not found.");
    const root = await this.Executions.GetCurrentChatRootAsync(task.TenantId, nullableLongValue(task.ChatId), cancellationToken);
    if ((root?.RunId ?? null) !== plan2.RootRunId || NativeDesignerClientToolBridgeCore.IsTerminal(nativeListObject(root).Status))
      state("Designer execution is no longer current.");
    const existing = await nativeListObject(this.Services.Store).ListByPlanAsync(task.TenantId, task.PlanId, cancellationToken);
    const previous = this.Primitives.Query.SingleOrDefault(existing, function(call) {
      return nativeListObject(call).RunId === task.RunId && call.ToolCallId === toolCallId;
    });
    if (previous !== null) {
      if (previous.ToolName !== invocation.ToolName || _NativeDesignerClientToolBridge.Hash(previous.Arguments) !== _NativeDesignerClientToolBridge.Hash(invocation.Arguments))
        throw new NativeChildRuntimeError("AIExecutionConflictException", "The Designer tool call identity already has different arguments.", "AI_EXECUTION_CONFLICT", null, true);
      return previous;
    }
    if (((nativeListObject(existing).length + 1 | 0) + invocation.RequiredFollowupCalls | 0) > _NativeDesignerClientToolBridge.MaxCalls)
      throw new NativeChildRuntimeError("AIBuilderValidationException", "LIMIT_EXCEEDED: Designer tool budget cannot cover this call and its required context refresh.", "AI_INVALID_REQUEST");
    const now = this.Primitives.UtcNow;
    const prepared2 = new NativeDesignerClientToolCall({
      TenantId: task.TenantId,
      PlanId: task.PlanId,
      ChatId: nullableLongValue(task.ChatId),
      RootRunId: plan2.RootRunId,
      RunId: task.RunId,
      RootMessageId: task.RootMessageId,
      MessageId: task.RootMessageId,
      UserId: task.RunAsUserId,
      CardId: nativeListObject(this.Ids).NextId(),
      ToolCallId: toolCallId,
      ToolName: invocation.ToolName,
      Arguments: invocation.Arguments.clone(),
      IsInternal: invocation.ContinuationState !== null,
      CreatedAt: now,
      ExpiresAt: this.Primitives.AddHours(now, 24),
      MaxResultBytes: Math.min(_NativeDesignerClientToolBridge.MaxResultBytes, nativeListObject(this.Services.Options).MaxResultBytes),
      EnvelopeAllowanceBytes: nativeListObject(this.Services.Options).EnvelopeAllowanceBytes
    });
    if (BigInt(this.Primitives.GetSerializedUtf8ByteCount(this.CreateAction(prepared2), nativeDesignerClientActionJsonType, nativeDesignerJsonPayloadWireOptions)) + BigInt(nativeListObject(this.Services.Options).EnvelopeAllowanceBytes) > BigInt(nativeListObject(this.Services.Options).MaxActionBytes))
      throw new NativeChildRuntimeError("AIBuilderValidationException", "LIMIT_EXCEEDED: Designer action exceeds the complete-message limit.", "AI_INVALID_REQUEST");
    return await nativeListObject(this.Services.Store).CreateOrGetAsync(prepared2, cancellationToken);
  }
  async DispatchAsync(call, cancellationToken) {
    const task = await nativeListObject(this.Executions).GetTaskAsync(nativeListObject(call).TenantId, call.RunId, cancellationToken);
    const root = await this.Executions.GetCurrentChatRootAsync(call.TenantId, call.ChatId, cancellationToken);
    const checkpoint = await this.Executions.GetCheckpointAsync(call.TenantId, call.RunId, cancellationToken);
    const current = await nativeListObject(nativeListObject(this.Services).Store).GetAsync(call.TenantId, call.CardId, cancellationToken);
    if ((current?.Status ?? null) !== NativeDesignerClientToolStatus.Pending || this.Primitives.DateTimeOffsetLessThanOrEqual(nativeListObject(current).ExpiresAt, this.Primitives.UtcNow) || (root?.RunId ?? null) !== call.RootRunId || NativeDesignerClientToolBridgeCore.IsTerminal(nativeListObject(root).Status) || (task?.Status ?? null) !== NativeTaskStatus.AwaitingQueue || nativeListObject(task).SuspendReason !== NativeSuspendReason.ExternalJob || (checkpoint?.ExternalJobId ?? null) !== this.Primitives.FormatInt64Invariant(call.CardId) || nativeListObject(checkpoint).PendingToolCall !== call.ToolCallId && NativeTaskRuntimeStateAccessor.Create(nativeListObject(checkpoint).StateData, this.Primitives.RuntimeStateSerializer).GetPendingToolContinuation()?.ExternalToolCallId !== call.ToolCallId)
      return;
    await nativeListObject(this.Services.Dispatcher).DispatchAsync(nativeListObject(current), cancellationToken);
  }
};

// dist/runtime/native-collection-configure-tool.js
function collectionArgument(message, parameter2 = null) {
  throw new NativeChildRuntimeError("ArgumentException", message + (parameter2 === null ? "" : " (Parameter '".concat(parameter2, "')")), null, parameter2);
}
function collectionInvalid(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var collectionText = function(node) {
  return node?.getValue(nativeJsonDomTypes.string) ?? null;
};
var collectionBlank = function(value) {
  return value === null || isBuilderWhitespace(value);
};
var collectionOrdinal = function(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
};
function collectionObject(hash2, initializer) {
  const result = new NativeJsonDomObject(void 0, void 0, hash2);
  if (initializer !== void 0)
    for (const [key, value] of initializer())
      result.set(key, value());
  return result;
}

// dist/runtime/native-collection-configure-children-tool.js
var displayTypes = /* @__PURE__ */ new Set([
  "container",
  "table-v2",
  "table",
  "flex_grid",
  "heading",
  "text-editor",
  "picture",
  "line",
  "gap",
  "action_button",
  "aktabs",
  "ak-tabs-tab",
  "toggle",
  "toggle-panel",
  "icon",
  "icon_list",
  "dropbar",
  "steps-bar",
  "progress",
  "progress-circle",
  "timer",
  "alert",
  "qrcode",
  "barcode",
  "list-qrcode",
  "dynamic-field",
  "video-player",
  "dynamic-image",
  "dynamic-user",
  "dynamic-file",
  "embed",
  "document-embed"
]);
var dataTypes = /* @__PURE__ */ new Set([
  "collection",
  "timeline-h",
  "timeline-v",
  "news",
  "gallery",
  "data-list",
  "gantt",
  "document-library",
  "pie-chart",
  "bar-chart",
  "line-chart",
  "dashboard-chart",
  "funnel-chart",
  "colorblock-chart",
  "summary",
  "pivot-table"
]);
var supportedTypes = /* @__PURE__ */ new Set([...displayTypes, ...dataTypes]);
var emptyProperties = new NativeJsonDocument("[]").rootElement.clone();

// dist/runtime/native-collection-sample-tools.js
function operation2(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
var NativeCollectionSelectSampleHandler = class {
  Bindings;
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  async SelectAsync(requirement = null, cancellationToken) {
    const b = this.Bindings, accessor = b.AgentContext;
    if (b.Support.ReadOperation(accessor.Current).Kind !== NativeControlOperationKind.Create)
      return NativeToolExecutionResult.Reject("collection_sample_selection_create_only", "Sample selection is only valid when creating a Collection scene; updates preserve the trusted existing scene.");
    const request = this.ParseRequest(requirement), document = await this.GetRequiredAsync(NativeCollectionSelectSampleTool.SampleIndexPath, cancellationToken), index = NativeJsonDomNode.parse(document.Content, void 0, {}, b.Support.Bindings.JsonDomHashContext)?.asObject() ?? collectionInvalid("Collection Sample index must be a JSON object."), candidates = this.ParseCandidates(index), selected2 = this.Select(candidates, request), fallback = selected2.IsDefault;
    await accessor.UpdateStateAsync(b.ContextType, function(current) {
      return b.WithRecord(current.State, function() {
        return { SelectedSample: b.ConstructRecord("WorkflowCollectionSampleSelection", [
          selected2.Id,
          selected2.File,
          selected2.RootType,
          selected2.PrimaryCollectionNodeId,
          fallback
        ], function() {
          return {
            RequestedCapabilities: [...request.RequiredCapabilities].sort(collectionOrdinal),
            SceneSlots: new Map([...selected2.SceneSlots].map(function([key, value]) {
              return [key, b.ConstructRecord("WorkflowCollectionSceneSlot", [value.NvLabel, value.Type], function() {
                return {};
              })];
            }))
          };
        }) };
      });
    }, cancellationToken);
    const sample = await this.GetRequiredAsync("samples/control/collection/".concat(selected2.File), cancellationToken), root = NativeJsonDomNode.parse(sample.Content, void 0, {}, b.Support.Bindings.JsonDomHashContext)?.asObject() ?? collectionInvalid("Collection Sample '".concat(selected2.File, "' must be a JSON object."));
    return new NativeToolExecutionResult({
      sampleId: selected2.Id,
      sampleFile: selected2.File,
      rootType: selected2.RootType,
      primaryCollectionNodeId: selected2.PrimaryCollectionNodeId,
      fallbackUsed: fallback,
      matchedCapabilities: [...selected2.Capabilities].filter(function(cap) {
        return request.RequiredCapabilities.has(cap);
      }).sort(function(a, c) {
        return b.CompareCurrentCultureStrings(a, c);
      }),
      sceneSlots: [...selected2.SceneSlots].map(function([role, slot2]) {
        return {
          role,
          type: slot2.Type
        };
      }),
      templateFields: NativeCollectionSceneToolSupport.FindDynamicFields(root),
      templateVariables: NativeCollectionSceneToolSupport.FindTemplateVariables(root)
    });
  }
  async GetRequiredAsync(path, cancellationToken) {
    return await this.Bindings.Support.Bindings.ResourceCatalog.GetAsync(path, ["control"], cancellationToken) ?? operation2("Required Collection Sample resource '".concat(path, "' was not found."));
  }
  Select(candidates, request) {
    let fallback = null;
    for (const candidate3 of candidates)
      if (candidate3.IsDefault) {
        if (fallback !== null)
          operation2("Sequence contains more than one matching element");
        fallback = candidate3;
      }
    fallback ??= collectionInvalid("Collection Sample index must declare exactly one default Sample.");
    if ([...request.RequiredCapabilities].every(function(cap) {
      return cap === "list";
    }))
      return fallback;
    const selected2 = candidates.filter(function(candidate3) {
      return !candidate3.IsDefault && [...request.RequiredCapabilities].every(function(cap) {
        return candidate3.Capabilities.has(cap);
      });
    }).sort(function(a, b) {
      return a.Capabilities.size - b.Capabilities.size || b.Priority - a.Priority || collectionOrdinal(a.Id, b.Id);
    })[0];
    return selected2 ?? fallback;
  }
  ParseRequest(value) {
    const required3 = /* @__PURE__ */ new Set();
    if (value === null || value.valueKind === "Null" || value.valueKind === "Undefined")
      return { RequiredCapabilities: required3 };
    if (value.valueKind !== "Object")
      collectionArgument("Collection sample requirement must be an object.", "value");
    const view = value.tryGetProperty("view");
    if (view?.valueKind === "String") {
      const item = view.getString();
      if (item === "list" || item === "card")
        required3.add(item);
    }
    if (value.tryGetProperty("responsive")?.valueKind === "True")
      required3.add("responsive");
    const selection = value.tryGetProperty("selectionMode");
    if (selection?.valueKind === "String" && selection.getString() === "multiple")
      required3.add("multi-select");
    const features = value.tryGetProperty("features");
    if (features !== void 0) {
      if (features.valueKind !== "Array")
        collectionArgument("features must be an array.", "value");
      for (const item of features.enumerateArray()) {
        if (item.valueKind !== "String" || collectionBlank(item.getString()))
          collectionArgument("Each feature must be a non-empty string.", "value");
        required3.add(trimBuilderWhitespace(nativeListObject(item.getString())));
      }
    }
    return { RequiredCapabilities: required3 };
  }
  ParseCandidates(index) {
    const samples = index.get("samples")?.asArray() ?? collectionInvalid("Collection Sample index must contain a samples array."), result = [];
    for (const sample of samples)
      if (sample instanceof NativeJsonDomObject) {
        const id2 = this.Required(sample, "id"), file = this.Required(sample, "file"), rootType = this.Optional(sample, "rootType") ?? "collection", primary = this.Optional(sample, "primaryCollectionNodeId"), isDefault = sample.get("isDefault")?.getValue(nativeJsonDomTypes.boolean) === true, priority = sample.get("priority")?.getValue(nativeJsonDomTypes.int32) ?? 0, capabilities = /* @__PURE__ */ new Set();
        const array4 = sample.get("capabilities")?.asArray();
        if (array4 !== void 0) {
          for (const value of array4)
            if (value instanceof NativeJsonDomValue)
              capabilities.add(value.getValue(nativeJsonDomTypes.string));
        }
        const slots = this.ParseSceneSlots(sample);
        result.push({
          Id: id2,
          File: file,
          RootType: rootType,
          PrimaryCollectionNodeId: primary,
          IsDefault: isDefault,
          Priority: priority,
          Capabilities: capabilities,
          SceneSlots: slots
        });
      }
    return result;
  }
  ParseSceneSlots(sample) {
    const result = /* @__PURE__ */ new Map(), slots = sample.get("sceneSlots");
    if (!(slots instanceof NativeJsonDomObject))
      return result;
    for (const [role, node] of slots) {
      const slot2 = node?.asObject() ?? collectionInvalid("Collection Sample scene slot '".concat(role, "' must be an object.")), nvLabel = this.Required(slot2, "nvLabel"), type3 = this.Required(slot2, "type");
      result.set(role, {
        NvLabel: nvLabel,
        Type: type3
      });
    }
    return result;
  }
  Required(value, name) {
    return this.Optional(value, name) ?? collectionInvalid("Collection Sample index entry requires '".concat(name, "'."));
  }
  Optional(value, name) {
    const raw2 = collectionText(value.get(name)), trimmed = raw2 === null ? null : trimBuilderWhitespace(raw2);
    return trimmed !== null && trimmed.length > 0 ? trimmed : null;
  }
};
var nativeCollectionSelectSampleParameters = [{
  Name: "requirement",
  ClrType: "System.Nullable`1[System.Text.Json.JsonElement]",
  Description: "Normalized visual and behavioral requirements for the Collection scene.",
  Optional: true,
  DefaultValue: null
}, {
  Name: "cancellationToken",
  ClrType: "System.Threading.CancellationToken",
  Description: null,
  Optional: true
}];
var nativeCollectionBindTemplateParameters = ["source", "fieldBindings", "variableBindings"].map(function(Name) {
  return {
    Name,
    ClrType: "System.Text.Json.JsonElement",
    Description: null,
    Optional: false
  };
}).concat({
  Name: "cancellationToken",
  ClrType: "System.Threading.CancellationToken",
  Description: null,
  Optional: true
});
var NativeCollectionSelectSampleTool = class _NativeCollectionSelectSampleTool extends NativeAIBuilderTool {
  Operations;
  static ToolName = "collection_select_sample";
  static SampleIndexPath = "samples/control/collection/index.json";
  constructor(platform, Operations) {
    super(platform);
    this.Operations = Operations;
  }
  get Name() {
    return _NativeCollectionSelectSampleTool.ToolName;
  }
  get EventDisplayName() {
    return "Select Collection Sample";
  }
  get AgentContextType() {
    return this.Operations.GetCollectionContextType();
  }
  get Description() {
    return "Select the best approved Collection Sample for a normalized scene requirement. Use this before initializing a new Collection; if no specialized Sample covers every requested capability, it selects Default Collection.";
  }
  get InputSchemaJson() {
    return nativeCollectionSelectSampleInputSchema;
  }
  CreateEventDescription(call) {
    return this.DescribeEvent(call, ["view", "selectionMode"]);
  }
  CreateHandler(context2) {
    return this.Operations.BindHandler(new NativeCollectionSelectSampleHandler(this.Operations.GetExecutionBindings(context2)), nativeCollectionSelectSampleParameters);
  }
};
var nativeCollectionSelectSampleInputSchema = '{\n  "type": "object", "additionalProperties": false,\n  "required": ["requirement"],\n  "properties": {\n    "requirement": {\n      "type": "object", "additionalProperties": false,\n      "properties": {\n        "view": { "type": "string", "enum": ["list", "card", "default"] },\n        "responsive": { "type": "boolean" },\n        "selectionMode": { "type": "string", "enum": ["none", "multiple"] },\n        "features": {\n          "type": "array", "maxItems": 20, "uniqueItems": true,\n          "items": { "type": "string", "enum": ["search", "create", "pagination", "row-edit", "row-delete", "batch-actions", "image", "user", "attachment", "progress", "status"] }\n        }\n      }\n    }\n  }\n}';

// dist/runtime/native-collection-scene-tools.js
function operation3(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
var NativeCollectionSceneConfigureHandler = class {
  Bindings;
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  scalar(value) {
    return NativeJsonDomValue.create(value, typeof value === "number" ? nativeJsonDomTypes.int32 : typeof value === "boolean" ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.string, void 0, this.Bindings.Support.Bindings.JsonDomHashContext);
  }
  async ConfigureAsync(configuration2 = null, cancellationToken) {
    if (configuration2 === null || configuration2.valueKind !== "Object")
      collectionArgument("collection_scene_configure requires a configuration object.", "configuration");
    const b = this.Bindings, accessor = b.AgentContext, root = b.Support.GetCurrentDefinition(accessor.Current), slots = await this.LoadSlotsAsync(cancellationToken), changed = [];
    const title = configuration2.tryGetProperty("title");
    if (title !== void 0) {
      const node = this.ResolveSlot(root, slots, "title"), attrs = this.EnsureObject(node, "attrs"), headc = this.EnsureObject(attrs, "headc"), content = this.EnsureObject(headc, "title");
      content.set("value", this.scalar(this.ReadText(title, "title")));
      content.set("variable", null);
      changed.push("title");
    }
    const search = configuration2.tryGetProperty("search");
    if (search !== void 0) {
      if (search.valueKind !== "Object")
        collectionArgument("search must be an object.", "configuration");
      const node = this.ResolveSlot(root, slots, "search"), label2 = search.tryGetProperty("label");
      if (label2 !== void 0)
        node.set("label", this.scalar(this.ReadText(label2, "search.label")));
      const placeholder = search.tryGetProperty("placeholder");
      if (placeholder !== void 0)
        this.EnsureObject(node, "attrs").set("placeholder", this.scalar(this.ReadText(placeholder, "search.placeholder")));
      changed.push("search");
    }
    const primary = configuration2.tryGetProperty("primaryAction");
    if (primary !== void 0) {
      const label2 = primary.valueKind === "Object" ? primary.tryGetProperty("label") : void 0;
      if (primary.valueKind !== "Object" || label2 === void 0)
        collectionArgument("primaryAction.label is required.", "configuration");
      this.ResolveSlot(root, slots, "primaryAction").set("label", this.scalar(this.ReadText(label2, "primaryAction.label")));
      changed.push("primaryAction");
    }
    const batch = configuration2.tryGetProperty("batchActions");
    if (batch !== void 0) {
      if (batch.valueKind !== "Object")
        collectionArgument("batchActions must be an object.", "configuration");
      const complete = batch.tryGetProperty("completeLabel");
      if (complete !== void 0) {
        this.ResolveSlot(root, slots, "batchCompleteAction").set("label", this.scalar(this.ReadText(complete, "batchActions.completeLabel")));
        changed.push("batchCompleteAction");
      }
      const remove = batch.tryGetProperty("deleteLabel");
      if (remove !== void 0) {
        this.ResolveSlot(root, slots, "batchDeleteAction").set("label", this.scalar(this.ReadText(remove, "batchActions.deleteLabel")));
        changed.push("batchDeleteAction");
      }
    }
    const pagination = configuration2.tryGetProperty("pagination");
    if (pagination !== void 0) {
      this.ConfigurePagination(root, pagination);
      changed.push("pagination");
    }
    if (changed.length === 0)
      collectionArgument("collection_scene_configure requires at least one supported scene change.", "configuration");
    await accessor.UpdateStateAsync(b.ContextType, function(current) {
      return b.WithRecord(current.State, function() {
        return { Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root) };
      });
    }, cancellationToken);
    return new NativeToolExecutionResult({
      configured: true,
      changedSlots: [...new Set(changed)],
      availableSlots: this.GetAvailableSlots(root, slots).sort(collectionOrdinal)
    });
  }
  async LoadSlotsAsync(cancellationToken) {
    const b = this.Bindings, document = await b.Support.Bindings.ResourceCatalog.GetAsync(NativeCollectionSceneConfigureTool.SampleIndexPath, ["control"], cancellationToken) ?? operation3("Collection Sample index was not found."), samples = NativeJsonDomNode.parse(document.Content, void 0, {}, b.Support.Bindings.JsonDomHashContext)?.get("samples")?.asArray() ?? collectionInvalid("Collection Sample index must contain a samples array."), result = /* @__PURE__ */ new Map();
    for (const sample of samples)
      if (sample instanceof NativeJsonDomObject) {
        const slots = sample.get("sceneSlots");
        if (!(slots instanceof NativeJsonDomObject))
          continue;
        for (const [role, node] of slots) {
          const slot2 = node?.asObject() ?? collectionInvalid("Collection scene slot '".concat(role, "' must be an object.")), candidate3 = {
            NvLabel: this.ReadRequiredString(slot2, "nvLabel"),
            Type: this.ReadRequiredString(slot2, "type")
          }, existing = result.get(role);
          if (existing !== void 0 && (existing.NvLabel !== candidate3.NvLabel || existing.Type !== candidate3.Type))
            collectionInvalid("Collection scene slot '".concat(role, "' has inconsistent selectors."));
          result.set(role, candidate3);
        }
      }
    return result;
  }
  ResolveSlot(root, slots, role) {
    const slot2 = slots.get(role) ?? operation3("Collection Samples do not declare scene slot '".concat(role, "'."));
    return NativeCollectionSceneToolSupport.FindRequiredNode(root, slot2.NvLabel, slot2.Type);
  }
  GetAvailableSlots(root, slots) {
    return [...slots].filter(function([, slot2]) {
      return NativeCollectionSceneToolSupport.FindNodes(root, slot2.NvLabel, slot2.Type).length === 1;
    }).map(function([role]) {
      return role;
    });
  }
  ConfigurePagination(root, pagination) {
    if (pagination.valueKind !== "Object")
      collectionArgument("pagination must be an object.", "pagination");
    const mode = pagination.tryGetProperty("mode"), semantic = mode !== void 0, enabled = pagination.tryGetProperty("enabled");
    if (semantic === (enabled !== void 0) || semantic && pagination.tryGetProperty("pageSize") !== void 0 || !semantic && pagination.tryGetProperty("count") !== void 0)
      collectionArgument("Use pagination.mode/count or legacy enabled/pageSize, never both.", "pagination");
    let paged, size;
    if (semantic) {
      const name = mode.valueKind === "String" ? mode.getString() : null;
      if (name !== "topN" && name !== "paged")
        collectionArgument("pagination.mode must be topN or paged and requires count.", "pagination");
      size = pagination.tryGetProperty("count") ?? collectionArgument("pagination.mode must be topN or paged and requires count.", "pagination");
      paged = name === "paged";
    } else {
      if (enabled?.valueKind !== "True" && enabled?.valueKind !== "False")
        collectionArgument("pagination.enabled must be a boolean.", "pagination");
      paged = enabled.getBoolean();
      size = pagination.tryGetProperty("pageSize") ?? new NativeJsonElement();
    }
    if (size.valueKind !== "Undefined") {
      const count = this.Bindings.TryGetInt32(size);
      if (!count.success || count.value < 1 || count.value > 1e3)
        collectionArgument("pagination.count or pageSize must be an integer from 1 through 1000.", "pagination");
    }
    const collection = NativeCollectionSceneToolSupport.GetPrimaryCollection(root, null), attrs = this.EnsureObject(collection, "attrs"), data3 = this.EnsureObject(attrs, "data");
    data3.set("limit", this.scalar(!paged));
    if (size.valueKind !== "Undefined")
      data3.set("ps", this.scalar(this.Bindings.GetInt32(size)));
  }
  EnsureObject(parent, property) {
    const value = parent.get(property);
    if (value instanceof NativeJsonDomObject)
      return value;
    const created = collectionObject(this.Bindings.Support.Bindings.JsonDomHashContext);
    parent.set(property, created);
    return created;
  }
  ReadText(value, property) {
    if (value.valueKind !== "String" || collectionBlank(value.getString()))
      collectionArgument("".concat(property, " must be a non-empty string."));
    return trimBuilderWhitespace(value.getString());
  }
  ReadRequiredString(value, property) {
    const raw2 = collectionText(value.get(property)), trimmed = raw2 === null ? null : trimBuilderWhitespace(raw2);
    return trimmed !== null && trimmed.length > 0 ? trimmed : collectionInvalid("Collection scene slot requires '".concat(property, "'."));
  }
};
var nativeCollectionSceneConfigureParameters = [{
  Name: "configuration",
  ClrType: "System.Nullable`1[System.Text.Json.JsonElement]",
  Description: "Requested changes to declared non-Collection scene slots.",
  Optional: true,
  DefaultValue: null
}, {
  Name: "cancellationToken",
  ClrType: "System.Threading.CancellationToken",
  Description: null,
  Optional: true
}];
var NativeCollectionSceneConfigureTool = class _NativeCollectionSceneConfigureTool extends NativeAIBuilderTool {
  Operations;
  static ToolName = "collection_scene_configure";
  static SampleIndexPath = NativeCollectionSelectSampleTool.SampleIndexPath;
  constructor(platform, Operations) {
    super(platform);
    this.Operations = Operations;
  }
  get Name() {
    return _NativeCollectionSceneConfigureTool.ToolName;
  }
  get EventDisplayName() {
    return "Configure Collection Scene";
  }
  get AgentContextType() {
    return this.Operations.GetCollectionContextType();
  }
  get Description() {
    return "Update declared non-Collection slots in a Collection scene: title, search text, primary action text, batch-action text, and legacy pagination or Top N. Pagination is retained for existing calls; new default data ordering, Top N, and page-size requests are applied by the parent Control Agent. It can modify only slots declared by the selected Collection Samples; never provide node IDs, paths, raw control JSON, or Action bindings.";
  }
  get InputSchemaJson() {
    return nativeCollectionSceneConfigureInputSchema;
  }
  CreateEventDescription(call) {
    return this.DescribeEvent(call, ["title"]);
  }
  CreateHandler(context2) {
    return this.Operations.BindHandler(new NativeCollectionSceneConfigureHandler(this.Operations.GetExecutionBindings(context2)), nativeCollectionSceneConfigureParameters);
  }
};
var nativeCollectionSceneConfigureInputSchema = '{\n  "type": "object", "additionalProperties": false, "required": ["configuration"],\n  "properties": {\n    "configuration": {\n      "type": "object", "additionalProperties": false, "minProperties": 1,\n      "properties": {\n        "title": { "type": "string", "minLength": 1, "maxLength": 200 },\n        "search": {\n          "type": "object", "additionalProperties": false, "minProperties": 1,\n          "properties": {\n            "label": { "type": "string", "minLength": 1, "maxLength": 200 },\n            "placeholder": { "type": "string", "minLength": 1, "maxLength": 200 }\n          }\n        },\n        "primaryAction": {\n          "type": "object", "additionalProperties": false, "required": ["label"],\n          "properties": { "label": { "type": "string", "minLength": 1, "maxLength": 200 } }\n        },\n        "batchActions": {\n          "type": "object", "additionalProperties": false, "minProperties": 1,\n          "properties": {\n            "completeLabel": { "type": "string", "minLength": 1, "maxLength": 200 },\n            "deleteLabel": { "type": "string", "minLength": 1, "maxLength": 200 }\n          }\n        },\n        "pagination": {\n          "type": "object", "additionalProperties": false,\n          "oneOf": [\n            { "required": ["mode", "count"], "not": { "anyOf": [{ "required": ["enabled"] }, { "required": ["pageSize"] }] } },\n            { "required": ["enabled"], "not": { "anyOf": [{ "required": ["mode"] }, { "required": ["count"] }] } }\n          ],\n          "properties": {\n            "mode": { "type": "string", "enum": ["topN", "paged"], "description": "topN fixes the total number returned; paged sets records per page." },\n            "count": { "type": "integer", "minimum": 1, "maximum": 1000 },\n            "enabled": { "type": "boolean" },\n            "pageSize": { "type": "integer", "minimum": 1, "maximum": 1000 }\n          }\n        }\n      }\n    }\n  }\n}';

// dist/runtime/native-sublist-table-child-builder.js
var emptyProperties2 = new NativeJsonElement("[]");

// dist/runtime/native-sublist-card-tools.js
var emptyProperties3 = new NativeJsonElement("[]");

// dist/runtime/dashboard-layout.js
import { randomUUID as randomUUID20 } from "node:crypto";
function slot(root, name) {
  const matches = controlTreeEntries(root).filter(function({ control }) {
    return control.nv_label === name;
  });
  requireValue(matches.length === 1, "DashboardTemplateSlotInvalid", name);
  return matches[0].control;
}
function heading(root, name, value) {
  const head = object(slot(root, name).attrs.headc, name);
  object(head.title, name).value = value;
}
async function composeDashboardLayout(catalog, design, signal) {
  const title = text(design.title, "title");
  const { allowedScopes } = await catalog.resolveInstruction("DashboardAgent", signal);
  const layoutDir = "samples/dashboard/layout/";
  const [form, index] = await Promise.all(["samples/dashboard/form/default.json", layoutDir + "index.json"].map(function(path) {
    return catalog.get(path, allowedScopes, signal);
  }));
  const { relativePath, kind, contentHash: contentHash2, content } = form;
  const page = initializeCompleteDashboardForm(title, design.description ?? null, [{ relativePath, kind, contentHash: contentHash2, content }], randomUUID20);
  page.actions ??= [];
  const body = slot(page, "content");
  if (design.showHeading === false) {
    body.children = body.children.filter(function(c) {
      return c.nv_label !== "page_title_section";
    });
    page.attrs.hideHeaderAll = false;
  }
  const templates = JSON.parse(index.content).samples;
  const ids = /* @__PURE__ */ new Set();
  if (design.metrics?.length) {
    ids.add("kpi_container");
    ids.add("kpi_card");
  }
  for (const group of design.groups ?? []) {
    if (group.split === "input-grid")
      ids.add("section-1-column-w-grid");
    else if (group.split === "6/4")
      ids.add("section-6-4-columns");
    else {
      ids.add("card-container");
      ids.add("content_card");
    }
  }
  const samples = new Map(await Promise.all([...ids].map(async function(id2) {
    const template = templates.find(function(t) {
      return t.id === id2;
    });
    requireValue(template, "DashboardTemplateMissing", id2);
    const doc = await catalog.get(layoutDir + template.file, allowedScopes, signal);
    return [id2, doc.content];
  })));
  const instantiate = function(id2) {
    const root = JSON.parse(samples.get(id2));
    regenerateInsertedControlIds(root, randomUUID20);
    return root;
  };
  const planned = /* @__PURE__ */ new Map();
  if (design.metrics?.length) {
    const row = instantiate("kpi_container");
    row.children = design.metrics.map(function(metric) {
      const card = instantiate("kpi_card");
      heading(card, "kpi_card_summary_title", text(metric.title, "metric.title"));
      if (metric.icon)
        object(slot(card, "kpi_card_icon").attrs.icon, "icon").icon = metric.icon;
      const parent = slot(card, "kpi_card_summary_content");
      const value = slot(parent, "kpi_card_summary_value");
      parent.children = parent.children.map(function(c) {
        return c === value ? { ...metric.value, nv_label: value.nv_label } : c;
      });
      if (metric.sourceText)
        planned.set(card.id, { sourceText: metric.sourceText, design: metric.title });
      return card;
    });
    body.children.push(row);
  }
  for (const group of design.groups ?? []) {
    const split = group.split === "6/4";
    const grid2 = group.split === "input-grid";
    requireValue(Array.isArray(group.cards) && group.cards.length > 0 && (!split || group.cards.length === 2) && (!grid2 || group.cards.length === 1), "DashboardLayoutCardsInvalid", "groups/cards");
    const section = instantiate(group.split === "input-grid" ? "section-1-column-w-grid" : split ? "section-6-4-columns" : "card-container");
    group.cards.forEach(function(spec, index2) {
      let card = section;
      if (split)
        card = slot(section, index2 === 0 ? "content_card_60_wrapper" : "content_card_40_wrapper");
      else if (!grid2)
        card = instantiate("content_card");
      heading(card, "section_title_text", text(spec.title, "card.title"));
      heading(card, "section_title_description", spec.description ?? "");
      slot(card, grid2 ? "section_content_grid" : "section_content_area").children = spec.controls;
      if (spec.sourceText)
        planned.set(card.id, { sourceText: spec.sourceText, design: spec.title });
      if (!split && !grid2)
        (section.children ??= []).push(card);
    });
    body.children.push(section);
  }
  body.children.push(...design.contentControls ?? []);
  validateControlIds(page);
  const entries = controlTreeEntries(page);
  const requirements2 = entries.flatMap(function({ control, path }) {
    const item = planned.get(String(control.id));
    return item ? [{ ...item, inputPaths: ["/dashboardSaveInput/intent/create/page" + path + "/id"] }] : [];
  });
  return { status: "Ready", page, controlIds: entries.map(function({ control }) {
    return control.id;
  }), requirements: requirements2 };
}

// dist/cli/main.js
import { readFile as readFile3 } from "node:fs/promises";
import { join as join21, relative as relative3, resolve as resolve9 } from "node:path";
import { randomUUID as randomUUID23 } from "node:crypto";
import { pathToFileURL, fileURLToPath } from "node:url";

// dist/cli/workflow-diagnostic.js
function workflowFormDiagnostic(command, error2) {
  if (command === "plan prepare" && error2 instanceof ProtocolError) {
    if (error2.code === "UnknownField" && /^definition\.[a-zA-Z]\w{0,48}$/.test(error2.path))
      return { field: error2.path, reason: "Unsupported workflow definition field." };
    if (error2.code === "workflow_variable_invalid") {
      const issue3 = /^(\/(?:basic|listref|filter|tempVars)(?:\/(?:\d+|value|type|id|name|fields))*) \[[^\]]*\] (\w+):/.exec(error2.path);
      return { field: "variables" + (issue3?.[1] ?? ""), reason: "Variable schema validation failed" + (issue3 ? " (" + issue3[2] + ")" : "") + "." };
    }
    if (error2 instanceof WorkflowGraphValidationError) {
      const first = error2.details[0];
      return {
        field: first && /^\/childshapes(?:\/[\w-]+)*$/.test(first.path) ? first.path : "/childshapes",
        reason: first?.hint.includes("taskOutcome") ? "Invalid task outcome expression or route." : error2.summary
      };
    }
  }
  if (command === "workflow initialize-definition" && error2 instanceof ProtocolError && error2.code === "workflow_initialization_invalid" && ["workflow.key", "workflow.name", "workflow.description", "workflow.workflowType"].includes(error2.path))
    return { reason: "Invalid ".concat(error2.path) };
  if (command !== "workflow prepare" || !(error2 instanceof ProtocolError) || !["workflow_form_build_failed", "WorkflowFormConstructionFailed"].includes(error2.code))
    return void 0;
  if (error2.path === "Control type 'datepicker' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema.")
    return { reason: error2.path };
  return void 0;
}

// dist/cli/business-components.js
var BUSINESS_COMPONENT_COMMANDS = Object.freeze({
  prepareDefinition: "business-component prepare-definition",
  hostSaveArtifact: "business-component host-save-agent-artifact",
  preparePublish: "business-component prepare-publish",
  reconcileSave: "business-component reconcile-save",
  prepareDeploymentDisabled: "business-component prepare-deployment-disabled",
  prepareDeploymentAccess: "business-component prepare-deployment-access",
  prepareDeploymentEnable: "business-component prepare-deployment-enable",
  claim: "business-component claim",
  accept: "business-component accept",
  status: "business-component status"
});
var BUSINESS_COMPONENT_COMMAND_INPUTS = Object.freeze({
  [BUSINESS_COMPONENT_COMMANDS.hostSaveArtifact]: ["identity", "scope", "stepKey", "attempt", "revision", "agentArtifactIntent", "agentArtifactTemplate"],
  [BUSINESS_COMPONENT_COMMANDS.prepareDefinition]: [
    "identity",
    "scope",
    "stepKey",
    "attempt",
    "revision",
    "componentType",
    "operation",
    "resourceId",
    "contractResponse",
    "allocationResponse",
    "baselineResponse",
    "allowedScopes",
    "definitionInput"
  ],
  [BUSINESS_COMPONENT_COMMANDS.preparePublish]: ["identity", "scope", "stepKey", "attempt", "componentType", "resourceId", "baselineResponse", "afterSave"],
  [BUSINESS_COMPONENT_COMMANDS.reconcileSave]: ["identity", "stepKey", "requestHash", "freshBaselineResponse"],
  [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentDisabled]: ["identity", "scope", "stepKey", "attempt", "resourceId", "target", "sourceRead", "availableHostTools"],
  [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentAccess]: [
    "identity",
    "scope",
    "stepKey",
    "attempt",
    "resourceId",
    "target",
    "disabledAction",
    "disabledResponse",
    "permissionInput",
    "sourceRead"
  ],
  [BUSINESS_COMPONENT_COMMANDS.prepareDeploymentEnable]: [
    "identity",
    "scope",
    "stepKey",
    "attempt",
    "resourceId",
    "target",
    "disabledAction",
    "disabledResponse",
    "accessAction",
    "accessReadback",
    "preserveAccess",
    "permissionPreparation",
    "sourceRead",
    "availableHostTools"
  ],
  [BUSINESS_COMPONENT_COMMANDS.claim]: ["identity", "stepKey", "requestHash", "freshBaselineResponse", "freshModelContractResponse", "availableHostTools"],
  [BUSINESS_COMPONENT_COMMANDS.accept]: ["identity", "stepKey", "requestHash", "response"],
  [BUSINESS_COMPONENT_COMMANDS.status]: ["identity", "stepKey", "requestHash"]
});
var copilotDeploymentWireHash = contentHash({
  toolName: currentCopilotDeploymentTool,
  required: {
    sourceApplicationId: "int64-string",
    sourceCopilotId: "int64-string",
    targetApplicationId: "int64-string",
    status: ["Disabled", "Enabled"]
  },
  optional: { deploymentId: "int64-string" }
});
function deploymentToolInventory(value) {
  if (value === void 0)
    return void 0;
  requireValue(Array.isArray(value) && value.every(function(name) {
    return typeof name === "string" && name.length > 0;
  }), "InvalidHostToolInventory", "availableHostTools");
  return new Set(value.map(logicalTool));
}
function need(value, key) {
  requireValue(value !== void 0 && value !== null, "MissingInput", key);
  return value;
}
function response2(value, key) {
  return object(value, key);
}
function context(input2, catalog) {
  const run = object(input2.identity, "identity");
  const scope2 = object(input2.scope, "scope");
  return {
    run,
    scope: scope2,
    actionKey: String(input2.stepKey),
    attempt: Number(input2.attempt),
    catalog,
    allowedScopes: Array.isArray(input2.allowedScopes) ? input2.allowedScopes : []
  };
}
function scopedRead2(ctx, kind, id2, raw2) {
  return deepFreeze({ run: ctx.run, arguments: { applicationId: ctx.scope.applicationId, componentType: kind, componentId: int64(id2) }, response: response2(raw2, "baselineResponse") });
}
function contractResponse(ctx, kind, raw2) {
  return { run: ctx.run, componentType: kind, response: response2(raw2, "contractResponse") };
}
function allocatedIds(raw2, expected) {
  if (expected === 0 && raw2 === void 0)
    return [];
  requireValue(raw2 !== void 0, "MissingInput", "allocationResponse");
  return decodeBusinessIdAllocation(response2(raw2, "allocationResponse"), expected);
}
function deploymentContext(raw2, catalog) {
  return context(raw2, catalog);
}
function deploymentSource(raw2, ctx) {
  const source3 = object(raw2.sourceRead, "sourceRead");
  requireValue(same26(source3.run, ctx.run), "BusinessComponentBaselineRunMismatch", "sourceRead");
  return source3;
}
function knowledgeInput(raw2) {
  const selectable = raw2.knowledge.selectable.map(function(source3) {
    return { ...source3, fields: source3.fields.map(function(field) {
      const value = field;
      const rules = value.rules ?? value.Rules ?? "{}";
      const rulesText = typeof rules === "string" ? rules : JSON.stringify(rules);
      return { ...value, rules: new NativeJsonElement(rulesText) };
    }) };
  });
  return { ...raw2.knowledge, selectable, configuredFilters: new Map(Object.entries(raw2.knowledge.configuredFilters ?? {})) };
}
function requireCliSourceFree(call) {
  if (call.action.operation !== "Create" && call.action.operation !== "Update" || !["AIAgent", "Copilot"].includes(call.action.arguments.componentType))
    return;
  const components = call.action.arguments.detail.Components;
  requireValue(Array.isArray(components) && components.length === 0, "BusinessAgentTrustedHostRequired", "Components");
}
function containsSubmitted(actual, expected) {
  if (Array.isArray(expected))
    return Array.isArray(actual) && actual.length === expected.length && expected.every(function(value, index) {
      return containsSubmitted(actual[index], value);
    });
  if (expected !== null && typeof expected === "object") {
    if (actual === null || typeof actual !== "object" || Array.isArray(actual))
      return false;
    return Object.entries(expected).every(function([key, value]) {
      return Object.hasOwn(actual, key) && containsSubmitted(actual[key], value);
    });
  }
  return actual === expected;
}
var BusinessComponentCliAdapter = class {
  store;
  catalog;
  deploymentRegistry;
  constructor(store, catalog, deploymentRegistry) {
    this.store = store;
    this.catalog = catalog;
    this.deploymentRegistry = deploymentRegistry;
  }
  deploymentBinding(run, tools) {
    if (this.deploymentRegistry)
      return resolveCopilotDeploymentBinding(this.deploymentRegistry, run);
    const inventory = deploymentToolInventory(tools);
    requireValue(inventory?.has(currentCopilotDeploymentTool), "BusinessComponentRegisteredContractMismatch", currentCopilotDeploymentTool);
    return { toolName: currentCopilotDeploymentTool, contractHash: copilotDeploymentWireHash, evidence: "WireContract" };
  }
  async prepareDefinition(raw2, signal, plan2) {
    const ctx = context(raw2, this.catalog), kind = raw2.componentType, operation4 = raw2.operation;
    requireValue(["AIAgent", "Copilot", "Knowledge", "CustomService"].includes(kind) && ["Create", "Update"].includes(operation4), "BusinessComponentKindUnsupported", "componentType");
    const id2 = int64(raw2.resourceId, "resourceId"), spec = object(raw2.definitionInput, "definitionInput");
    requireValue(spec.componentType === kind && spec.operation === operation4, "BusinessComponentSaveIntentMismatch", "definitionInput");
    const contract3 = contractResponse(ctx, kind, need(raw2.contractResponse, "contractResponse"));
    const baseline = operation4 === "Update" ? scopedRead2(ctx, kind, id2, need(raw2.baselineResponse, "baselineResponse")) : void 0;
    const createChildCount = kind === "Knowledge" && spec.componentType === "Knowledge" ? spec.knowledge.edit.Sources?.filter(function(source3) {
      return source3.ID === void 0;
    }).length ?? 0 : (spec.componentType === "AIAgent" || spec.componentType === "Copilot") && spec.operation === "Create" ? (function() {
      const bindings = object(spec.definition, "definition").bindings;
      requireValue(Array.isArray(bindings), "BusinessComponentSaveIntentMismatch", "bindings");
      return bindings.length;
    })() : (spec.componentType === "AIAgent" || spec.componentType === "Copilot") && spec.operation === "Update" ? spec.edits.filter(function(edit) {
      return edit.kind === "AddQueryItems";
    }).length : 0;
    const ids = allocatedIds(raw2.allocationResponse, (operation4 === "Create" ? 1 : 0) + createChildCount);
    const resourceId = operation4 === "Create" ? ids.shift() : id2;
    requireValue(resourceId === id2, "BusinessComponentAllocationMismatch", "resourceId");
    let call;
    if (kind === "AIAgent" || kind === "Copilot") {
      if (operation4 === "Create") {
        requireValue(spec.componentType === kind && "definition" in spec, "BusinessComponentSaveIntentMismatch", "definitionInput");
        let definition = object(spec.definition, "definition");
        const { bindings, modelSelection: selection } = definition;
        if (selection !== void 0) {
          requireValue(kind === "Copilot" && Array.isArray(bindings) && bindings.length === 0, "AkAgentNativeBindingOutsideScope", "bindings");
          const supplied = object(selection, "modelSelection");
          const contractBody = parseMcpBody(contract3.response);
          requireValue(object(contractBody, "contract").Type === "Copilot" && object(supplied.contract, "modelSelection.contract").Type === "Copilot", "AkAgentSaveContractMismatch", "contract");
          definition = { ...definition, modelSelection: { ...supplied, contract: contractBody } };
        }
        requireValue(Array.isArray(bindings) && same26(bindings.map(function(binding) {
          return object(binding, "binding").componentId;
        }), ids) && !ids.includes(resourceId) && !ids.includes(ctx.scope.applicationId), "BusinessComponentAllocationMismatch", "Components");
        call = await prepareScopedAkAgentSave(ctx, {
          operation: operation4,
          resourceId,
          definition,
          ...spec.listMetadataReads === void 0 ? {} : { listMetadataReads: spec.listMetadataReads },
          ...spec.knowledgeReads === void 0 ? {} : { knowledgeReads: spec.knowledgeReads }
        }, contract3, signal);
      } else {
        requireValue(spec.componentType === kind && "edits" in spec && baseline, "BusinessComponentSaveIntentMismatch", "definitionInput");
        const added = spec.edits.flatMap(function(edit) {
          return edit.kind === "AddQueryItems" ? [edit.binding.componentId] : [];
        });
        requireValue(same26(added, ids) && !ids.includes(resourceId) && !ids.includes(ctx.scope.applicationId), "BusinessComponentAllocationMismatch", "Components");
        call = await prepareScopedAkAgentSave(ctx, {
          operation: operation4,
          kind,
          resourceId,
          baseline,
          edits: spec.edits,
          ...spec.listMetadataReads === void 0 ? {} : { listMetadataReads: spec.listMetadataReads }
        }, contract3, signal);
      }
    } else if (kind === "Knowledge") {
      requireValue(spec.componentType === kind && "knowledge" in spec, "BusinessComponentSaveIntentMismatch", "definitionInput");
      const sourceIds = ids;
      call = await prepareScopedKnowledgeSave(ctx, {
        ...knowledgeInput(spec),
        operation: operation4,
        resourceId,
        ...baseline ? { baseline } : {},
        allocatedSourceIds: sourceIds,
        contract: contract3
      }, signal);
    } else {
      requireValue(spec.componentType === kind, "BusinessComponentSaveIntentMismatch", "definitionInput");
      const direct2 = "definition" in spec;
      if (direct2)
        exact(spec, ["componentType", "operation", "definition"], [], "definitionInput");
      else
        requireValue("artifact" in spec && "editor" in spec, "BusinessComponentSaveIntentMismatch", "definitionInput");
      const authority = await openCurrentResourceAuthority(this.catalog, signal);
      const compilerFiles = await Promise.all(["custom-code-compiler/babel.min.js", "custom-code-compiler/babel-manifest.json"].map(function(path) {
        return authority.read(path, ["custom-code-compiler"], signal);
      }));
      const compiler = createSnapshotCustomCodeCompiler(compilerFiles.map(function(item) {
        return {
          relativePath: item.relativePath,
          kind: item.kind,
          content: item.content,
          contentHash: item.contentHash
        };
      }));
      const input2 = direct2 ? { definition: spec.definition } : {
        artifact: spec.artifact,
        expectedArtifactRunId: spec.expectedArtifactRunId,
        editor: spec.editor
      };
      call = await prepareScopedCustomServiceSave(ctx, {
        ...input2,
        resourceId,
        contract: contract3,
        compiler,
        ...operation4 === "Update" ? { operation: operation4, baseline: need(baseline, "baselineResponse") } : { operation: operation4 }
      }, signal);
    }
    checkPlannedUpdate(plan2, asJson3(object(call.action.arguments, "arguments").detail));
    return this.store.prepare(call);
  }
  async preparePublish(raw2) {
    const ctx = deploymentContext(raw2, this.catalog), kind = raw2.componentType;
    const id2 = int64(raw2.resourceId, "resourceId");
    if (raw2.afterSave !== void 0) {
      const source3 = exact(raw2.afterSave, ["actionKey", "requestHash"], [], "afterSave");
      requireValue(typeof source3.actionKey === "string", "BusinessComponentSaveDependencyMismatch", "afterSave");
      const save = await this.confirmedSave(ctx.run, source3.actionKey, sha256(source3.requestHash));
      return this.store.prepare(prepareBusinessComponentPublishAfterSave(ctx, kind, id2, save));
    }
    const read3 = scopedRead2(ctx, kind, id2, need(raw2.baselineResponse, "baselineResponse"));
    return this.store.prepare(prepareScopedBusinessComponentPublish(ctx, kind, id2, read3));
  }
  async confirmedSave(run, actionKey, requestHash) {
    const save = await this.store.restoreClaimed(run, actionKey, requestHash);
    const receipt = save && await this.store.lookup(save);
    requireValue(save && (receipt?.status === "Acknowledged" || receipt?.status === "ReadVerified"), "BusinessComponentSaveDependencyUnverified", "afterSave");
    return save;
  }
  async prepareDeploymentDisabled(raw2) {
    const ctx = deploymentContext(raw2, this.catalog), id2 = int64(raw2.resourceId, "resourceId");
    const source3 = deploymentSource(raw2, ctx);
    const target2 = object(raw2.target, "target");
    const binding = this.deploymentBinding(ctx.run, raw2.availableHostTools);
    return this.store.prepare(prepareScopedCopilotDeployment(ctx, id2, source3, target2, { status: "Disabled" }, binding));
  }
  async confirmedDisabled(disabled, value) {
    const raw2 = need(value, "disabledResponse");
    const disabledOutcome = await this.store.lookup(disabled);
    requireValue(disabledOutcome?.status === "Deployed" && disabledOutcome.deploymentStatus === "Disabled", "CopilotDeploymentDisabledReceiptMismatch", "disabledResponse");
    const disabledResponse = Object.hasOwn(object(raw2, "disabledResponse"), "originalResponse") ? this.store.deploymentReceipt(disabled, raw2, disabledOutcome) : response2(raw2, "disabledResponse");
    requireValue(disabledOutcome.responseHash === contentHash(parseMcpBody(disabledResponse)), "CopilotDeploymentDisabledReceiptMismatch", "disabledResponse");
    return { disabledResponse, disabledOutcome };
  }
  async prepareDeploymentAccess(raw2) {
    const ctx = deploymentContext(raw2, this.catalog), id2 = int64(raw2.resourceId, "resourceId");
    const disabled = object(raw2.disabledAction, "disabledAction");
    requireValue(disabled.action.operation === "Deploy" && disabled.action.arguments.status === "Disabled", "CopilotDeploymentStageMismatch", "disabledAction");
    const { disabledResponse } = await this.confirmedDisabled(disabled, raw2.disabledResponse);
    const receipt = observeScopedBusinessComponentResponse(disabled, ctx.run, disabled.requestHash, disabledResponse);
    requireValue(receipt.status === "Deployed" && receipt.deploymentStatus === "Disabled", "CopilotDeploymentNotConfirmed", "disabledResponse");
    const prepared2 = prepareNativeComponentPermissions(object(raw2.permissionInput, "permissionInput"));
    requireValue(prepared2.target.Component === "CopilotDeployment" && prepared2.target.ID === receipt.deploymentId, "CopilotDeploymentAccessUnconfirmed", "permissionInput.target");
    const target2 = object(raw2.target, "target");
    requireValue(prepared2.target.AppID === target2.appId && prepared2.target.ListSetID === target2.listSetId, "CopilotDeploymentTargetMismatch", "permissionInput");
    const source3 = deploymentSource(raw2, ctx);
    const detail = readBusinessComponentDetail(ctx.scope, "Copilot", id2, source3);
    assertJson(prepared2.baseline);
    const configuration2 = prepared2.configuration;
    requireValue(configuration2.Type === "DeploymentAccess", "CopilotDeploymentAccessUnconfirmed", "permissionInput.configuration");
    const call = await this.store.prepare(bindCopilotDeploymentAccess(ctx, {
      resourceId: id2,
      targetAppId: target2.appId,
      baselineHash: contentHash(detail),
      disabledRequestHash: disabled.requestHash,
      permissionBaselineHash: contentHash(prepared2.baseline),
      arguments: {
        applicationId: target2.applicationId,
        component: "CopilotDeployment",
        componentId: receipt.deploymentId,
        configuration: configuration2
      }
    }));
    return deepFreeze({ action: call, permissionPreparation: prepared2 });
  }
  async prepareDeploymentEnable(raw2) {
    const ctx = deploymentContext(raw2, this.catalog), id2 = int64(raw2.resourceId, "resourceId"), target2 = object(raw2.target, "target");
    const disabled = object(raw2.disabledAction, "disabledAction");
    const accessReadback = response2(need(raw2.accessReadback, "accessReadback"), "accessReadback");
    const { disabledResponse, disabledOutcome } = await this.confirmedDisabled(disabled, raw2.disabledResponse);
    const source3 = deploymentSource(raw2, ctx);
    if (raw2.preserveAccess !== void 0) {
      requireValue(raw2.accessAction === void 0 && raw2.permissionPreparation === void 0, "CopilotDeploymentStageMismatch", "preserveAccess");
      const preserveAccess = exact(raw2.preserveAccess, ["Type", "Mode", "Read"], [], "preserveAccess");
      return this.store.prepare(prepareScopedCopilotDeployment(ctx, id2, source3, target2, {
        status: "Enabled",
        disabled: { call: disabled, claimedRequestHash: disabled.requestHash, response: disabledResponse },
        access: { run: ctx.run, preserveAccess, readback: accessReadback }
      }, this.deploymentBinding(ctx.run, raw2.availableHostTools)));
    }
    const accessAction = object(raw2.accessAction, "accessAction");
    const prepared2 = object(raw2.permissionPreparation, "permissionPreparation");
    const detail = readBusinessComponentDetail(ctx.scope, "Copilot", id2, source3);
    const appliedAccess = accessAction.action;
    const accessArguments = appliedAccess.arguments;
    requireValue(accessAction.toolName === "appbuilder_component_permissions_apply" && appliedAccess.operation === "ConfigureDeploymentAccess" && appliedAccess.resourceId === id2 && appliedAccess.targetAppId === target2.appId && appliedAccess.disabledRequestHash === disabled.requestHash && accessArguments.applicationId === target2.applicationId && accessArguments.component === "CopilotDeployment" && accessArguments.componentId === disabledOutcome.deploymentId && appliedAccess.baselineHash === contentHash(detail) && appliedAccess.permissionBaselineHash === contentHash(prepared2.baseline) && prepared2.target.Component === "CopilotDeployment" && prepared2.target.ID === disabledOutcome.deploymentId && prepared2.target.AppID === target2.appId && prepared2.target.ListSetID === target2.listSetId && contentHash(accessArguments) === contentHash(prepared2.arguments), "BusinessComponentAccessDependencyMismatch", "accessAction");
    const accessOutcome = await this.store.lookup(accessAction);
    requireValue(accessOutcome?.status === "Applied" || accessOutcome?.status === "AccessReadVerified", "BusinessComponentAccessDependencyUnverified", "accessAction");
    const compare2 = compareNativeComponentPermissionReadback(prepared2, accessReadback);
    requireValue(compare2.matched, "CopilotDeploymentAccessUnconfirmed", "accessReadback");
    const binding = this.deploymentBinding(ctx.run, raw2.availableHostTools);
    const call = prepareScopedCopilotDeployment(ctx, id2, source3, target2, {
      status: "Enabled",
      disabled: {
        call: disabled,
        claimedRequestHash: disabled.requestHash,
        response: disabledResponse
      },
      access: { run: ctx.run, prepared: prepared2, readback: accessReadback }
    }, binding);
    return this.store.prepare(call);
  }
  claim(run, actionKey, requestHash, _freshBaselineResponse, freshModelContractResponse, availableHostTools) {
    var _this = this;
    return this.store.claim(run, actionKey, requestHash, async function(call) {
      requireCliSourceFree(call);
      if (call.action.operation === "Create" && call.action.arguments.componentType === "Copilot") {
        const draft = object(JSON.parse(String(call.action.arguments.detail.Draft)), "Draft");
        const model = object(draft.Model, "Model");
        if (model.Id !== "default" || model.Type !== "" || model.ConnectionId !== "" || model.Temperature != null) {
          requireValue(freshModelContractResponse !== void 0, "AkAgentModelOptionsUnavailable", "freshModelContractResponse");
          const fresh = response2(freshModelContractResponse, "freshModelContractResponse");
          requireValue(fresh.isError !== true, "AkAgentModelOptionsUnavailable", "freshModelContractResponse");
          readBusinessComponentContract(fresh, "Copilot");
          const body = parseMcpBody(fresh);
          requireValue(object(body, "contract").Type === "Copilot", "AkAgentSaveContractMismatch", "contract");
          validateHostModelOptions(model, body);
        }
      }
      if (call.action.operation === "Deploy") {
        const { toolName } = call;
        requireValue(toolName === currentCopilotDeploymentTool, "BusinessComponentRegisteredContractMismatch", toolName);
        const inventory = _this.deploymentRegistry ? void 0 : deploymentToolInventory(availableHostTools);
        if (call.action.bindingEvidence === "WireContract") {
          requireValue(!_this.deploymentRegistry && toolName === currentCopilotDeploymentTool && inventory?.has(toolName) && call.action.contractHash === copilotDeploymentWireHash, "BusinessComponentRegisteredContractMismatch", toolName);
          return;
        }
        requireValue(inventory === void 0 || inventory.has(toolName), "BusinessComponentRegisteredContractMismatch", toolName);
        checkCopilotDeploymentBinding(_this.deploymentRegistry, run, { toolName, contractHash: call.action.contractHash });
        return;
      }
      if (call.action.operation !== "Publish" && call.action.operation !== "Update")
        return;
      if (call.action.operation === "Publish" && call.action.saveSource) {
        const { action, scope: scope2, attempt } = call;
        const save = await _this.confirmedSave(run, action.saveSource.actionKey, action.saveSource.requestHash);
        const expected = prepareBusinessComponentPublishAfterSave({ run, scope: scope2, actionKey, attempt }, action.arguments.kind, action.resourceId, save);
        requireValue(same26(call, expected), "BusinessComponentSaveDependencyMismatch", "afterSave");
        return;
      }
    });
  }
  async reconcileSave(run, actionKey, requestHash, freshBaselineResponse) {
    const call = await this.store.restoreClaimed(run, actionKey, requestHash);
    if (!call)
      return null;
    if (call.action.operation === "Deploy")
      return this.store.reconcileDeployment(call, freshBaselineResponse);
    if (call.action.operation !== "Create" && call.action.operation !== "Update")
      requireValue(false, "BusinessComponentReadbackUnsupported", "action");
    const current = await this.store.lookup(call);
    requireValue(current, "BusinessComponentClaimMissing", "action");
    if (current.status !== "Unknown")
      return current;
    const kind = call.action.arguments.componentType, resourceId = call.action.resourceId;
    const read3 = scopedRead2({ run, scope: call.scope, actionKey, attempt: call.attempt, catalog: this.catalog, allowedScopes: [] }, kind, resourceId, freshBaselineResponse);
    const detail = readBusinessComponentDetail(call.scope, kind, resourceId, read3);
    const submitted = call.action.arguments.detail;
    const definitionHash = contentHash(submitted);
    if (kind === "AIAgent" || kind === "Copilot") {
      const schema = native_agent_copilot_generated_default.nativeSchemas[kind];
      const expected = akAgentDefinitionFromCarrier(decodeAkAgentCarrier(submitted, kind, schema), kind, schema);
      const actual = akAgentDefinitionFromCarrier(decodeAkAgentCarrier(detail, kind, schema), kind, schema);
      if (!containsSubmitted(actual, expected))
        return current;
    } else if (contentHash(detail) !== definitionHash)
      return current;
    return this.store.recordReadback(call, {
      status: "ReadVerified",
      requestHash: call.requestHash,
      responseHash: contentHash(parseMcpBody(read3.response)),
      resourceId,
      definitionHash
    });
  }
  accept(run, actionKey, requestHash, response3) {
    return this.store.acceptResponse(run, actionKey, requestHash, response3);
  }
  status(call) {
    return this.store.lookup(call);
  }
};
function businessComponentMcpCall(call) {
  checkScopedBusinessAction(call, call.run, call.requestHash);
  requireCliSourceFree(call);
  assertAkAgentSecretFree(call);
  return deepFreeze({
    actionKey: call.actionKey,
    attempt: call.attempt,
    requestHash: call.requestHash,
    toolName: call.toolName,
    arguments: structuredClone(call.action.arguments)
  });
}

// dist/cli/agent-runtime.js
var AGENT_RUNTIME_COMMANDS = Object.freeze({
  prepare: "agent runtime-prepare",
  claim: "agent runtime-claim",
  accept: "agent runtime-accept",
  status: "agent runtime-status"
});
var AGENT_RUNTIME_COMMAND_INPUTS = Object.freeze({
  [AGENT_RUNTIME_COMMANDS.prepare]: ["identity", "scope", "stepKey", "attempt", "agentID", "request", "publishedListRead", "agentRead"],
  [AGENT_RUNTIME_COMMANDS.claim]: ["identity", "stepKey", "requestHash"],
  [AGENT_RUNTIME_COMMANDS.accept]: ["identity", "stepKey", "requestHash", "response"],
  [AGENT_RUNTIME_COMMANDS.status]: ["identity", "stepKey", "requestHash"]
});
function assertAgentRunPublication(release) {
  requireValue(release && matchesMcpEndpoint(release) && isNativeHost(release.host) && release.capabilities?.agentRuntime?.available === true && release.hostActions?.some(function(action) {
    return action.id === "AIAgent/Run" && action.toolName === "agents_run" && action.path.prepare.includes(AGENT_RUNTIME_COMMANDS.prepare) && action.path.claim === AGENT_RUNTIME_COMMANDS.claim && action.path.accept === AGENT_RUNTIME_COMMANDS.accept;
  }), "AgentRunPublicationRequired", "release");
  cliReleaseRoot(release);
}
function mcp(value, path) {
  return object(value, path);
}
function checkPublishedMember(scope2, agentID, raw2) {
  const evidence = object(raw2, "publishedListRead");
  exact(evidence, ["toolName", "arguments", "response"], [], "publishedListRead");
  requireValue(evidence.toolName === "agents_list", "AgentRunPublishedListToolMismatch", "publishedListRead.toolName");
  const args = object(evidence.arguments, "publishedListRead.arguments");
  exact(args, ["listID", "listScope"], ["pageIndex", "pageSize"], "publishedListRead.arguments");
  requireValue(args.listID === scope2.applicationId && args.listScope === (scope2.appId === 30 ? "Settings" : "Flowcraft"), "AgentRunApplicationMembershipScopeMismatch", "publishedListRead.arguments");
  requireValue(args.pageIndex === void 0 || Number.isSafeInteger(args.pageIndex) && args.pageIndex > 0, "AgentRunPublishedListArgumentsInvalid", "publishedListRead.arguments.pageIndex");
  requireValue(args.pageSize === void 0 || Number.isSafeInteger(args.pageSize) && args.pageSize > 0 && args.pageSize <= 1e3, "AgentRunPublishedListArgumentsInvalid", "publishedListRead.arguments.pageSize");
  const response3 = mcp(evidence.response, "publishedListRead.response");
  const body = object(parseMcpBody(response3), "agents_list");
  requireValue(body.Status === 0 && Array.isArray(body.Data), "AgentRunApplicationMembershipUnconfirmed", "publishedListResponse");
  const members = body.Data.map(function(value, index) {
    return object(value, "agents_list.Data[".concat(index, "]"));
  });
  requireValue(members.some(function(member3) {
    return String(member3.Id) === agentID;
  }), "AgentRunApplicationMembershipUnconfirmed", "agentID");
  assertJson({ arguments: args, body });
  requireValue(scope2.appId === 30 || scope2.appId === 41, "AgentRunScopeMismatch", "scope.appId");
  return { arguments: args, body };
}
function checkAgentRead(agentID, raw2) {
  const evidence = object(raw2, "agentRead");
  exact(evidence, ["toolName", "arguments", "response"], [], "agentRead");
  requireValue(evidence.toolName === "agents_get", "AgentRunGetToolMismatch", "agentRead.toolName");
  const args = object(evidence.arguments, "agentRead.arguments");
  exact(args, ["agentID"], [], "agentRead.arguments");
  requireValue(args.agentID === agentID, "AgentRunGetArgumentMismatch", "agentRead.arguments.agentID");
  const body = object(parseMcpBody(mcp(evidence.response, "agentRead.response")), "agents_get");
  requireValue(body.Status === 0, "AgentRunPublishedContractReadFailed", "agentRead.response");
  const detail = object(body.Data, "agents_get.Data");
  requireValue(String(detail.Id) === agentID && detail.InputVariables !== void 0 && detail.InputVariables !== null, "AgentRunPublishedContractMismatch", "agentRead.response.Data");
  assertJson({ arguments: args, detail });
  return { detail, material: { arguments: args, detail } };
}
function variableType(value, path) {
  requireValue(["text", "number", "boolean", "date", "img", "file", "richtext"].includes(value), "AgentRunInputContractUnsupported", path);
  return value;
}
function validateRequest(request, variables) {
  const input2 = object(request, "request");
  requireValue(Array.isArray(variables), "AgentRunInputContractUnavailable", "agentResponse.Data.InputVariables");
  const contract3 = variables.map(function(item, index) {
    const record3 = object(item, "InputVariables[".concat(index, "]"));
    const id2 = text(record3.Id, "InputVariables[".concat(index, "].Id")), type3 = variableType(record3.Type, "InputVariables[".concat(index, "].Type"));
    return { id: id2, type: type3 };
  });
  requireValue(new Set(contract3.map(function(item) {
    return item.id;
  })).size === contract3.length, "AgentRunInputContractInvalid", "InputVariables");
  const byId = new Map(contract3.map(function(item) {
    return [item.id, item.type];
  }));
  for (const [key, value] of Object.entries(input2)) {
    const type3 = byId.get(key);
    requireValue(type3 !== void 0, "AgentRunInputVariableUnknown", "request.".concat(key));
    const valid = type3 === "number" ? typeof value === "number" : type3 === "boolean" ? typeof value === "boolean" : ["text", "richtext", "date"].includes(type3) ? typeof value === "string" : false;
    requireValue(valid, "AgentRunInputValueTypeMismatch", "request.".concat(key));
  }
}
var AgentRuntimeCliAdapter = class {
  store;
  constructor(store) {
    this.store = store;
  }
  async prepare(raw2) {
    const run = object(raw2.identity, "identity");
    const scope2 = object(raw2.scope, "scope");
    const actionKey = text(raw2.stepKey, "stepKey"), attempt = Number(raw2.attempt), agentID = int64(raw2.agentID, "agentID");
    requireValue(isNativeHost(run.host) && matchesMcpEndpoint(run), "AgentRunHostUnsupported", "identity");
    requireValue(scope2.applicationId === scope2.listSetId && (scope2.appId === 30 || scope2.appId === 41), "AgentRunScopeMismatch", "scope");
    const membership = checkPublishedMember(scope2, agentID, need2(raw2.publishedListRead, "publishedListRead"));
    const { detail, material: agentMaterial } = checkAgentRead(agentID, need2(raw2.agentRead, "agentRead"));
    const request = need2(raw2.request, "request");
    assertJson(request);
    assertAkAgentSecretFree(request);
    validateRequest(request, detail.InputVariables);
    const call = {
      run,
      scope: scope2,
      actionKey,
      attempt,
      agentID,
      request: structuredClone(request),
      membershipHash: contentHash(membership),
      inputContractHash: contentHash(agentMaterial)
    };
    return this.store.prepare(deepFreeze({ ...call, requestHash: contentHash(call) }));
  }
  claim(run, actionKey, requestHash) {
    return this.store.claim(run, actionKey, requestHash);
  }
  accept(run, actionKey, requestHash, response3) {
    return this.store.acceptResponse(run, actionKey, requestHash, response3);
  }
  status(call) {
    return this.store.lookup(call);
  }
};
function need2(value, path) {
  requireValue(value !== void 0 && value !== null, "MissingInput", path);
  return value;
}
function agentRunMcpCall(call) {
  return deepFreeze({
    actionKey: call.actionKey,
    attempt: call.attempt,
    requestHash: call.requestHash,
    toolName: "agents_run",
    arguments: { agentID: call.agentID, request: structuredClone(call.request) }
  });
}

// dist/cli/scoped-report-lifecycle.js
import { join as join18 } from "node:path";
var commands = {
  dashboard: "report-designer prepare-dashboard",
  formReport: "report-designer prepare-form-report",
  dataReport: "report-designer prepare-data-report",
  dataReportCreate: "report-designer prepare-data-report-create",
  claim: "report-designer claim",
  accept: "report-designer accept",
  verifyDataReport: "report-designer verify-data-report"
};
var preparationKeys = ["identity", "revision", "reportInput", "reportReads"];
var SCOPED_REPORT_LIFECYCLE_INPUTS = {
  [commands.dashboard]: [...preparationKeys, "stepKey"],
  [commands.formReport]: [...preparationKeys, "stepKey"],
  [commands.dataReport]: [...preparationKeys, "stepKey"],
  [commands.dataReportCreate]: [...preparationKeys, "stepKey"],
  [commands.claim]: [...preparationKeys, "binding", "objectKind", "requestHash", "stepKey", "operation"],
  [commands.accept]: ["identity", "revision", "reportRequest", "action", "response"],
  [commands.verifyDataReport]: ["identity", "revision", "binding", "requestHash", "reportRead"]
};
async function executeScopedReportLifecycle(command, raw2, openStore, release, signal, plan2) {
  requireValue(Object.hasOwn(SCOPED_REPORT_LIFECYCLE_INPUTS, command) && release && matchesMcpEndpoint(release), "ScopedReportPublicationRequired", "release");
  assertJson(raw2);
  const keys2 = SCOPED_REPORT_LIFECYCLE_INPUTS[command];
  const optional = ["stepKey", "operation"];
  if (command === commands.claim) {
    optional.push("binding");
    if (Object.hasOwn(object(raw2, "input"), "binding"))
      optional.push("reportInput", "reportReads");
  }
  const input2 = deepFreeze(structuredClone(exact(raw2, keys2.filter(function(key) {
    return !optional.includes(key);
  }), ["directory", ...keys2.filter(function(key) {
    return optional.includes(key);
  })], "input")));
  const identity2 = input2.identity, revision2 = input2.revision;
  checkIdentity(identity2);
  requireValue(Number.isSafeInteger(revision2) && revision2 > 0, "ScopedReportRunMismatch", "revision");
  const runStore = await openStore(input2.directory), run = await runStore.loadRun(identity2.runId);
  requireValue(same26(run.identity, identity2), "ScopedReportRunMismatch", "identity");
  const store = new FileScopedReportSaveStore(join18(runStore.directory, "scoped-report-saves"));
  if (command === commands.verifyDataReport)
    return store.verifyDataReport(asJson3(identity2), revision2, input2.binding, sha256(input2.requestHash), input2.reportRead);
  if (command === commands.accept) {
    const request = object(input2.reportRequest, "reportRequest");
    const action = asJson3(input2.action), response3 = object(input2.response, "response");
    const outcome = observeScopedReportSaveResponse(request, action, response3);
    return { ...await store.accept(asJson3(identity2), revision2, request.binding, request.requestHash, action, outcome) };
  }
  signal?.throwIfAborted();
  requireValue(!run.cancelled && run.revision === revision2, "ScopedReportRunMismatch", "revision");
  if (command === commands.claim && input2.binding !== void 0) {
    const binding = exact(input2.binding, ["runId", "revision", "stepKey", "attempt"], [], "binding");
    const step = run.steps.find(function(item) {
      return item.definition.stepKey === binding.stepKey;
    });
    requireValue(step && step.definition.objectKind === input2.objectKind && step.definition.operation === (input2.operation ?? "Update") && (input2.stepKey === void 0 || binding.stepKey === input2.stepKey), "ScopedReportRunTargetMismatch", "stepKey");
    const attempt = currentAttempt(step);
    requireValue(attempt.state === "Pending" && attempt.attempt === binding.attempt, "ScopedReportStepNotPending", binding.stepKey);
    if (step.definition.operation === "Create")
      requireValue(input2.objectKind === "DataReport" && release.hostActions?.some(function(action) {
        return action.id === "DataReport/CreateGraph" && action.path.prepare.includes(commands.dataReportCreate);
      }), "ScopedReportCreateActionUnavailable", "release");
    const claim2 = await store.claimOnce(asJson3(identity2), revision2, binding, sha256(input2.requestHash));
    return { status: "Ready", ...claim2, nativeInvocation: claim2.call };
  }
  requireValue(Array.isArray(input2.reportReads), "ScopedReportOriginalReadsRequired", "reportReads");
  const evidence = input2.reportReads.map(function(entry, index) {
    return exact(entry, ["call", "response"], [], "reportReads/" + index);
  });
  const scoped2 = new ScopedReportPreparation(runStore, {
    connection: connectionOf(identity2),
    declarations: SCOPED_REPORT_READ_CONTRACTS,
    async read(call) {
      const results = evidence.filter(function(entry) {
        return same26(entry.call, call);
      });
      requireValue(results.length === 1, "ScopedReportOriginalReadMissingOrAmbiguous", call.tool);
      return object(results[0].response, "response");
    }
  });
  const approvedHash = command === commands.claim ? sha256(input2.requestHash, "requestHash") : void 0;
  const coordinator = new ScopedReportSaveCoordinator(scoped2, {
    async prepare(identityValue, preparedRevision, request) {
      requireValue(input2.stepKey === void 0 || request.binding.stepKey === input2.stepKey, "ScopedReportRunTargetMismatch", "stepKey");
      if (plan2) {
        checkPlannedUpdate(plan2, asJson3(object(request.request, "request").detail));
        const operation5 = request.actionId === "DataReport/CreateGraph" ? "Create" : "Update";
        requireValue(same26(plan2.identity, identity2) && plan2.step.stepKey === request.binding.stepKey && plan2.step.objectKind === request.object && plan2.step.operation === operation5 && same26(plan2.step.target, request.target) && request.registeredToolName === registeredTool(plan2.toolName), "ObjectPlanPreparationMismatch", "step");
      }
      if (approvedHash) {
        requireValue(request.requestHash === approvedHash, "ScopedReportApprovedRequestChanged", "requestHash");
        return store.assertPrepared(identityValue, preparedRevision, request);
      }
      return store.prepare(identityValue, preparedRevision, request);
    },
    claimOnce: store.claimOnce.bind(store),
    accept: store.accept.bind(store)
  });
  const kind = command === commands.claim ? input2.objectKind : command === commands.dashboard ? "Dashboard" : command === commands.formReport ? "FormReport" : "DataReport";
  const profiles2 = { Dashboard: "DashboardDesignerChatAgent", FormReport: "FormReportAgent", DataReport: "DataReportDesignerChatAgent" };
  requireValue(typeof kind === "string" && Object.hasOwn(profiles2, kind), "ScopedReportPreparationKindMismatch", "objectKind");
  const operation4 = command === commands.dataReportCreate ? "Create" : input2.operation ?? "Update";
  requireValue(operation4 === "Update" || operation4 === "Create" && kind === "DataReport", "ScopedReportPreparationKindMismatch", "operation");
  if (operation4 === "Create")
    requireValue(release.hostActions?.some(function(action) {
      return action.id === "DataReport/CreateGraph" && action.path.prepare.includes(commands.dataReportCreate);
    }), "ScopedReportCreateActionUnavailable", "release");
  const catalog = currentCliResourceCatalog(release);
  const { allowedScopes } = await catalog.resolveInstruction(profiles2[kind], signal);
  const prepared2 = kind === "Dashboard" ? await coordinator.prepareDashboard(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : kind === "FormReport" ? await coordinator.prepareFormReport(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : operation4 === "Create" ? await coordinator.prepareDataReportCreate(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : await coordinator.prepareDataReport(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal);
  if (!approvedHash)
    return { status: "Prepared", request: prepared2.request, requestHash: prepared2.requestHash };
  const claim = await coordinator.claim(asJson3(identity2), revision2, prepared2, signal);
  return { status: "Ready", ...claim, nativeInvocation: claim.call };
}
export { SCOPED_REPORT_LIFECYCLE_INPUTS, AGENT_RUNTIME_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMANDS, AGENT_RUNTIME_COMMANDS, join21, BusinessComponentCliAdapter, businessComponentMcpCall, assertAgentRunPublication, AgentRuntimeCliAdapter, agentRunMcpCall, executeScopedReportLifecycle, composeDashboardLayout, resolve9, relative3, randomUUID23, fileURLToPath, readFile3, workflowFormDiagnostic, pathToFileURL };
