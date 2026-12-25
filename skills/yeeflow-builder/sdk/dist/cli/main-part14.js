import "./main-part13.js";
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, NativeJsonDomArray, nativeContextScopeChainJsonType, isBuilderWhitespace, nativeControlFormulaArtifactJsonType, NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, emptyNativeContextScope, nativeControlExpressionArtifactJsonType, nativeListObject, nativeListAgentFrameFromDefinition, frame, NativeChildRuntimeError, readNativeFormDefinition, NativeJsonDomNode, validateNativeFormControlTypeName, canonicalFormControlType, nativeFormSchemaTypesContain, buildNativeControlToolContract, buildNativeTogglePanelControlToolContract, applyNativeFormControlRunContextDefaults, publishNativeFormControlNode, nativeFormTraverse, nativeFormDomView, nativeFormDomNode, NativeFormTreeVisitAction, nativeControlSortingProducerContextJsonType, isNativeFormAnalyticsControlType, prepareNativeFormControlReplacement, nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentFrameKind, nativeControlStyleParentContextJsonType, projectNativeFormControlDetails, nativeChildAgentRequest, parseNativeFormControlBuildContract, buildNativeFormCodeInitialDefinition, NativeJsonElement, buildNativeFormFormulaInitialDefinition, parseNativeFormControlRequest, resolveNativeFormControlAgentType, isNativeFormAgentProperty, setNativeFormControlOneRow, applyNativeFormControlOverrides, applyNativeFormControlPresentationDefaults, readNativeFormRequiredString, NativeFormJsonPointer, NativeDirectFormulaBuildError, nativeDataListInfoDefinitionJsonType, nativeDataListFieldDefinitionJsonType, nativeListFlowMappingInfoJsonType, nativeDataListPublicFormInfoJsonType, nativeDataListLayoutDefinitionJsonType, nativeListReminderMetadataJsonType, nativeListTriggerBindingJsonType, findNativeFormControlLocation, findNativeFormRequiredControl, readNativeFormParentId, resolveNativeJsonSerializerPolicy, NativeFormPropertySchemaCore, trimBuilderWhitespace, validateNativeWorkflowFormPropertyIssues, prepareNativeLegacyFormControlForEdit, nativeLookupControlAttrs, resolveNativeLookupControlSourceFields, validateNativeLookupListBindings, NativeLookupControlFieldError, applyNativeControlToolOverrides, resolveNativeFormRoot, evaluateEmbeddedSchema, exact, object, text, requireValue, formPointerSet, NativeDesignPlanBaselineContextCore, mapNativeListSequence, NativeAkAgentBaselineComponent, NativeAkAgentBaselineDirectory, NativeDesignPlanBaselineFrame, nativeDesignPlanJsonPolicy, nativeFormulaWorkflowFrameValue, readNativeFormulaWorkflowFrame, NativeToolExecutionStatus, nativeDataListMetadataJsonTypes, NativeDesignerClientToolBridgeCore, nativeDesignerClientToolBridgeMaxResultBytes, NativeDesignerClientToolOptions, NativeDesignerClientToolCall, nativeDesignerJsonPayloadWireOptions, NativeDesignerClientToolStatus, NativeTaskStatus, NativeSuspendReason, NativeJsonDocument, NativeControlOperationKind, NativeCollectionSceneToolSupport, controlTreeEntries, initializeCompleteDashboardForm, regenerateInsertedControlIds, validateControlIds, ProtocolError, WorkflowGraphValidationError, logicalTool, deepFreeze, int64, sha256, assertJson, validateHostModelOptions, assertAkAgentSecretFree, matchesMcpEndpoint, isNativeHost, registeredTool } from "./main-part0.js";
import { nativeChildArgument, createNativeContextFrame, NativeToolExecutionResult, appendNativeContextFrame, withNativeWorkflowConnectionEndpoints, NativeDesignerClientToolInvocation, designerReceiptHash, NativeTaskRuntimeStateAccessor, NativeAIBuilderTool } from "./main-part9.js";
import { NativeWorkflowFormAgentContext, NativeListFormAgentContext, createNativeChildAgentSequence, currentCopilotDeploymentTool, resolveCopilotDeploymentBinding, prepareScopedAkAgentSave, prepareScopedKnowledgeSave, prepareScopedCustomServiceSave, prepareBusinessComponentPublishAfterSave, prepareScopedBusinessComponentPublish, prepareScopedCopilotDeployment, observeScopedBusinessComponentResponse, bindCopilotDeploymentAccess, checkCopilotDeploymentBinding, checkScopedBusinessAction } from "./main-part13.js";
import { contentHash, prepareNativeComponentPermissions, compareNativeComponentPermissionReadback, native_agent_copilot_generated_default, akAgentDefinitionFromCarrier, decodeAkAgentCarrier } from "./main-part2.js";
import { decodeBusinessIdAllocation, parseMcpBody, readBusinessComponentDetail, readBusinessComponentContract } from "./main-part1.js";
import { same26, asJson3, checkIdentity, currentAttempt, connectionOf } from "./main-part6.js";
import { openCurrentResourceAuthority } from "./main-part3.js";
import { createSnapshotCustomCodeCompiler, FileScopedReportSaveStore, observeScopedReportSaveResponse, ScopedReportPreparation, SCOPED_REPORT_READ_CONTRACTS, ScopedReportSaveCoordinator } from "./main-part12.js";
import { checkPlannedUpdate } from "./main-part7.js";
import { cliReleaseRoot, currentCliResourceCatalog } from "./main-part4.js";


// dist/runtime/native-sample-json-id-regenerator.js
import { randomUUID as randomUUID19 } from "node:crypto";
var NativeSampleJsonIdRegenerator = class {
  static CreateId() {
    return randomUUID19();
  }
  static RegenerateIds(sample) {
    if (sample instanceof NativeJsonDomObject) {
      if (sample.containsKey("id") && !sample.containsKey("exprType"))
        sample.set("id", NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
      for (const [, value] of [...sample])
        this.RegenerateIds(value);
    } else if (sample instanceof NativeJsonDomArray) {
      for (const child3 of sample)
        this.RegenerateIds(child3);
    }
  }
  static RegenerateControlIds(control) {
    if (control instanceof NativeJsonDomArray) {
      for (const child3 of control)
        this.RegenerateControlIds(child3);
      return;
    }
    if (!(control instanceof NativeJsonDomObject))
      return;
    control.set("id", NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
    const children = control.get("children");
    if (children instanceof NativeJsonDomArray)
      for (const child3 of children)
        this.RegenerateControlIds(child3);
  }
};

// dist/runtime/native-formula-context.js
var ns3 = "Akmii.AIBuilder.Engine.Context.";
var string4 = { kind: "string" };
var element3 = { kind: "json-element", nullable: true };
var requirementsReadType = { kind: "object", name: ns3 + "WorkflowFormulaAgentRequirements", constructorParameters: true, members: [
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
  { name: "ExistingFormula", type: element3, constructorParameter: false }
] };
var requirementsWriteType = { ...requirementsReadType, members: [...requirementsReadType.members, { name: "Operation", type: string4 }] };
var stateType2 = { kind: "object", name: ns3 + "WorkflowFormulaAgentState", members: [
  { name: "Definition", type: element3 },
  { name: "IsSubmitted", type: { kind: "boolean" } },
  { name: "LoadedFunctions", type: { kind: "array", element: string4 }, defaultValue: [] },
  { name: "LoadedSamples", type: { kind: "array", element: string4 }, defaultValue: [] }
] };
var invocationType = {
  kind: "object",
  name: ns3 + "AIWorkflowFormulaInvocationContextFrame",
  constructorParameters: true,
  members: ["NodeType", "Path", "FormulaSurface"].map(function(name) {
    return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string4 };
  })
};
function normalizeNativeWorkflowFormulaScope(scope2) {
  if (scope2 === "form")
    return "workflow.form";
  if (scope2 === "list")
    return "list.field";
  if (["workflow", "workflow.form", "list.field", "list.form", "list.workflow", "akagent", "datareport", "dashboard", "list.workflow.form"].includes(scope2))
    return scope2;
  return nativeChildArgument("Formula scope must be 'workflow', 'workflow.form', 'list.field', 'list.form', 'list.workflow', 'list.workflow.form', 'akagent', 'datareport', or 'dashboard'.", "scope");
}
function parseNativeWorkflowFormulaIntent(source3) {
  const invalid2 = function(message) {
    return nativeChildArgument(message, "source");
  };
  const optional = function(value, name) {
    const property = value.tryGetProperty(name);
    if (property === void 0)
      return null;
    if (property.valueKind !== "String" || isBuilderWhitespace(property.getString() ?? ""))
      invalid2("Formula intent property '" + name + "' must be a non-empty string.");
    return property.getString();
  };
  const required3 = function(value, name) {
    return optional(value, name) ?? invalid2("Formula intent property '" + name + "' must be a non-empty string.");
  };
  if (source3.valueKind !== "Object")
    invalid2("Formula intent must be a JSON object.");
  const scope2 = normalizeNativeWorkflowFormulaScope(required3(source3, "scope")), expected = required3(source3, "expectedValueType");
  const insertion = source3.tryGetProperty("insertionContext");
  if (insertion !== void 0 && insertion.valueKind !== "Object")
    invalid2("Formula intent insertionContext must be an object.");
  const insertionContext = insertion?.clone() ?? null;
  const references = source3.tryGetProperty("references");
  if (references?.valueKind !== "Array")
    invalid2("Formula intent references must be an array.");
  const items2 = [];
  for (const reference2 of references.enumerateArray()) {
    if (reference2.valueKind !== "Object")
      invalid2("Each Formula intent reference must be an object.");
    if (required3(reference2, "type") !== "expr")
      invalid2("Each Formula intent reference type must be 'expr'.");
    const key = optional(reference2, "key"), ctx = optional(reference2, "ctx");
    const unexpected = [...reference2.enumerateObject()].find(function(property) {
      return !["type", "exprType", "valueType", "id", "name", "key", "ctx"].includes(property.name);
    });
    if (unexpected !== void 0)
      invalid2("Formula intent reference property '" + unexpected.name + "' is not supported.");
    items2.push({
      ExprType: required3(reference2, "exprType"),
      ValueType: required3(reference2, "valueType"),
      Id: required3(reference2, "id"),
      Name: required3(reference2, "name"),
      Key: key,
      Ctx: ctx
    });
  }
  return { Scope: scope2, ExpectedValueType: expected, InsertionContext: insertionContext, References: items2 };
}

// dist/runtime/native-direct-formula.js
var nativeDirectFormulaEventPaths = Object.freeze(["source.kind", "source.id", "source.fieldId"]);

// dist/runtime/native-specialized-control-state.js
var ns4 = "Akmii.AIBuilder.Engine.Context.";
var string5 = { kind: "string" };
var element4 = { kind: "json-element", nullable: true };
var dictionary3 = function(value) {
  return { kind: "dictionary", value, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
};
var sceneSlot = {
  kind: "object",
  name: ns4 + "WorkflowCollectionSceneSlot",
  constructorParameters: true,
  members: [{ name: "NvLabel", type: string5 }, { name: "Type", type: string5 }]
};
var nativeWorkflowCollectionSampleSelectionJsonType = {
  kind: "object",
  name: ns4 + "WorkflowCollectionSampleSelection",
  constructorParameters: true,
  members: [
    { name: "SampleId", type: string5 },
    { name: "SampleFile", type: string5 },
    { name: "RootType", type: string5 },
    { name: "PrimaryCollectionNodeId", type: string5 },
    { name: "FallbackUsed", type: { kind: "boolean" } },
    { name: "RequestedCapabilities", type: { kind: "array", element: string5 }, constructorParameter: false, defaultValue: [] },
    { name: "SceneSlots", type: dictionary3(sceneSlot), constructorParameter: false, defaultValue: /* @__PURE__ */ new Map() }
  ]
};
function requirementsType2(name) {
  return { kind: "object", name: ns4 + name, constructorParameters: true, members: [
    { name: "ControlIntent", type: { kind: "json-element" } },
    { name: "ContextScope", type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } }
  ] };
}
function stateType3(name, extra = []) {
  return {
    kind: "object",
    name: ns4 + name,
    members: [
      { name: "Definition", type: element4 },
      ...extra,
      { name: "AppliedChildArtifacts", type: dictionary3(string5), defaultValue: /* @__PURE__ */ new Map() },
      { name: "PendingFormulaArtifacts", type: dictionary3(nativeControlFormulaArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() }
    ]
  };
}
var NativeSpecializedControlStateBase = class {
  Definition;
  AppliedChildArtifacts;
  PendingFormulaArtifacts;
  constructor(values) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string5) : values.AppliedChildArtifacts;
    this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === void 0 ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
  }
};
function createRequirementsCodec(name, ctor) {
  const descriptor = requirementsType2(name);
  return {
    name,
    is: function(value) {
      return value instanceof ctor;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ ControlIntent: value.ControlIntent, ContextScope: value.ContextScope }, descriptor, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, descriptor, "context");
      return value === null ? null : new ctor(value.ControlIntent, value.ContextScope);
    }
  };
}
function createStateCodec(name, descriptor, ctor) {
  return {
    name,
    is: function(value) {
      return value instanceof ctor;
    },
    serialize: function(value) {
      return serializeNativeJson(value, descriptor, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, descriptor, "context");
      return value === null ? null : new ctor(value);
    }
  };
}
var NativeWorkflowTableControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowTableControlAgentState = class _NativeWorkflowTableControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeWorkflowTableControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowTableControlRequirementsType = createRequirementsCodec("WorkflowTableControlAgentRequirements", NativeWorkflowTableControlAgentRequirements);
var nativeWorkflowTableControlStateType = createStateCodec("WorkflowTableControlAgentState", stateType3("WorkflowTableControlAgentState"), NativeWorkflowTableControlAgentState);
var NativeWorkflowKanbanControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowKanbanControlAgentState = class _NativeWorkflowKanbanControlAgentState extends NativeSpecializedControlStateBase {
  ResolvedDataSource;
  ResolvedFields;
  constructor(values = {}) {
    super(values);
    this.ResolvedDataSource = values.ResolvedDataSource === void 0 ? null : values.ResolvedDataSource;
    this.ResolvedFields = values.ResolvedFields === void 0 ? null : values.ResolvedFields;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowKanbanControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowKanbanControlRequirementsType = createRequirementsCodec("WorkflowKanbanControlAgentRequirements", NativeWorkflowKanbanControlAgentRequirements);
var nativeWorkflowKanbanControlStateType = createStateCodec("WorkflowKanbanControlAgentState", stateType3("WorkflowKanbanControlAgentState", [{ name: "ResolvedDataSource", type: element4 }, { name: "ResolvedFields", type: element4 }]), NativeWorkflowKanbanControlAgentState);
var NativeWorkflowGanttControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowGanttControlAgentState = class _NativeWorkflowGanttControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeWorkflowGanttControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowGanttControlRequirementsType = createRequirementsCodec("WorkflowGanttControlAgentRequirements", NativeWorkflowGanttControlAgentRequirements);
var nativeWorkflowGanttControlStateType = createStateCodec("WorkflowGanttControlAgentState", stateType3("WorkflowGanttControlAgentState"), NativeWorkflowGanttControlAgentState);
var NativeWorkflowCollectionControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowCollectionControlAgentState = class _NativeWorkflowCollectionControlAgentState extends NativeSpecializedControlStateBase {
  SelectedSample;
  CardTemplateBodyReplaced;
  constructor(values = {}) {
    super(values);
    this.SelectedSample = values.SelectedSample === void 0 ? null : values.SelectedSample;
    this.CardTemplateBodyReplaced = values.CardTemplateBodyReplaced ?? false;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowCollectionControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowCollectionControlRequirementsType = createRequirementsCodec("WorkflowCollectionControlAgentRequirements", NativeWorkflowCollectionControlAgentRequirements);
var nativeWorkflowCollectionControlStateType = createStateCodec("WorkflowCollectionControlAgentState", stateType3("WorkflowCollectionControlAgentState", [{ name: "SelectedSample", type: nativeWorkflowCollectionSampleSelectionJsonType }, { name: "CardTemplateBodyReplaced", type: { kind: "boolean" } }]), NativeWorkflowCollectionControlAgentState);
var NativeWorkflowSublistControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowSublistControlAgentState = class _NativeWorkflowSublistControlAgentState extends NativeSpecializedControlStateBase {
  OperationColumnIds;
  constructor(values = {}) {
    super(values);
    this.OperationColumnIds = values.OperationColumnIds === void 0 ? [] : values.OperationColumnIds;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowSublistControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowSublistControlRequirementsType = createRequirementsCodec("WorkflowSublistControlAgentRequirements", NativeWorkflowSublistControlAgentRequirements);
var nativeWorkflowSublistControlStateType = createStateCodec("WorkflowSublistControlAgentState", stateType3("WorkflowSublistControlAgentState", [{ name: "OperationColumnIds", type: { kind: "array", element: string5 }, defaultValue: [] }]), NativeWorkflowSublistControlAgentState);
var NativeDashboardAnalyticsControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeDashboardAnalyticsControlAgentState = class _NativeDashboardAnalyticsControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeDashboardAnalyticsControlAgentState({ ...this, Definition: definition.clone() });
  }
};
var nativeDashboardAnalyticsControlRequirementsType = createRequirementsCodec("DashboardAnalyticsControlAgentRequirements", NativeDashboardAnalyticsControlAgentRequirements);
var nativeDashboardAnalyticsControlStateType = createStateCodec("DashboardAnalyticsControlAgentState", stateType3("DashboardAnalyticsControlAgentState"), NativeDashboardAnalyticsControlAgentState);

// dist/runtime/native-control-context.js
var ns5 = "Akmii.AIBuilder.Engine.Context.";
var string6 = { kind: "string" };
var requirementsJsonType2 = { kind: "object", name: ns5 + "WorkflowControlAgentRequirements", constructorParameters: true, members: [
  { name: "ControlIntent", type: { kind: "json-element" } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } }
] };
var dictionary4 = function(value) {
  return { kind: "dictionary", value, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
};
var stateJsonType = { kind: "object", name: ns5 + "WorkflowControlAgentState", members: [
  { name: "Definition", type: { kind: "json-element", nullable: true } },
  { name: "AppliedChildArtifacts", type: dictionary4(string6), defaultValue: /* @__PURE__ */ new Map() },
  { name: "PendingFormulaArtifacts", type: dictionary4(nativeControlFormulaArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() },
  { name: "PendingExpressionArtifacts", type: dictionary4(nativeControlExpressionArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() }
] };

// dist/runtime/native-list-context.js
function createNativeListFrame(definition) {
  return createNativeContextFrame("datalist", nativeListObject(nativeListObject(definition).ListInfo).ListId, { value: nativeListAgentFrameFromDefinition(definition), type: frame });
}

// dist/runtime/native-form-control-query.js
function readNativeFormContextDefinition(bindings, operation4) {
  const state2 = bindings.StateFromObject(bindings.AgentContext.Current.StateObject);
  if (state2 === null)
    throw new NativeChildRuntimeError("InvalidOperationException", "Agent '".concat(bindings.AgentContext.Current.AgentType, "' does not expose a Form definition state."));
  const definition = state2.Definition;
  if (definition === null)
    throw new NativeChildRuntimeError("InvalidOperationException", "Form definition must be initialized before ".concat(operation4, "."));
  return definition;
}
function readNativeFormDefinitionForContext(bindings, owner, operation4 = "this operation") {
  return readNativeFormDefinition(readNativeFormContextDefinition(bindings, operation4), owner, bindings.JsonDomHashContext);
}

// dist/runtime/native-standard-views.js
var element5 = { kind: "json-element" };
var string7 = { kind: "string" };
var int323 = { kind: "int32" };
var boolean2 = { kind: "boolean" };
var emptyArray = { kind: "array", element: { kind: "object", name: "System.Object", members: [] } };
var member2 = function(name, type3) {
  return { name, type: type3 };
};
var object3 = function(name, members) {
  return { kind: "object", name, members };
};
var grid = object3("ListCreateStandardViews.Grid", [member2("layout", element5), ...["sort", "query", "filter"].map(function(name) {
  return member2(name, emptyArray);
})]);
var news = object3("ListCreateStandardViews.News", [
  member2("Columns", int323),
  member2("Records", int323),
  member2("TitleField", string7),
  member2("SummaryField", string7),
  member2("ImageSetting", object3("ListCreateStandardViews.ImageSetting", [member2("Position", string7), member2("Ratio", { kind: "double" }), member2("width", int323)])),
  member2("SummaryLength", int323),
  member2("OtherField", { kind: "array", element: string7 }),
  member2("OtherFieldSplit", string7),
  ...["Sort", "query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var calendar = object3("ListCreateStandardViews.Calendar", [
  member2("Scope", int323),
  member2("Columns", object3("ListCreateStandardViews.CalendarColumns", ["StartTime", "EndTime", "Title", "Description"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("DefaultColor", object3("ListCreateStandardViews.CalendarColor", ["background", "color"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("Hidden", boolean2),
  ...["ExternalSetting", "query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var timeline = object3("ListCreateStandardViews.Timeline", [
  member2("Scope", int323),
  member2("Columns", object3("ListCreateStandardViews.TimelineColumns", ["DateTime", "Title", "Description"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("DefaultColor", string7),
  ...["query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var gantt = object3("ListCreateStandardViews.Gantt", [...["Scope", "TaskNameField", "StartDateField", "EndDateField"].map(function(name) {
  return member2(name, string7);
}), ...["Sort", "query", "Filter"].map(function(name) {
  return member2(name, emptyArray);
})]);
var ext = object3("ListCreateStandardViews.Ext1", [member2("Url", string7)]);

// dist/runtime/native-specialized-control-context.js
var ns6 = "Akmii.AIBuilder.Engine.Context.";
var dataSourceContext = {
  kind: "object",
  name: ns6 + "WorkflowSpecializedControlScope+ControlDataSourceContext",
  constructorParameters: true,
  members: [{ name: "DataSource", type: { kind: "json-element", nullable: true } }, { name: "Fields", type: { kind: "json-element", nullable: true } }]
};

// dist/runtime/native-layout-configure.js
var nativeLayoutConfigureParameters = [
  { Name: "operation", ClrType: "System.String", Description: null, Optional: false },
  { Name: "settings", ClrType: "System.Text.Json.JsonElement", Description: null, Optional: false },
  { Name: "type", ClrType: "System.Nullable<System.Int32>", Description: null, Optional: true, DefaultValue: null },
  ...["layoutId", "title"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  ...["isDefault", "isItemPerm"].map(function(Name) {
    return { Name, ClrType: "System.Nullable<System.Boolean>", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "read", ClrType: "System.Nullable<System.Text.Json.JsonElement>", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/native-layout-delegation.js
var intentType = { kind: "object", name: "DataListLayoutDelegationTool.Intent", members: [
  ...["operation", "requirement"].map(function(name) {
    return { name, type: { kind: "string" } };
  }),
  { name: "type", type: { kind: "int32", nullable: true } },
  ...["title", "layoutId"].map(function(name) {
    return { name, type: { kind: "string", nullable: true } };
  }),
  ...["targetDefault", "isDefault", "isItemPerm"].map(function(name) {
    return { name, type: { kind: "boolean", nullable: true } };
  })
] };

// dist/runtime/native-form-control-build-support.js
function invalidData(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function invalidOperation(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
function argument2(message) {
  throw new NativeChildRuntimeError("ArgumentException", message);
}
function nullReference2() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
var string8 = function(value) {
  return NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
};
function parseObject(content, message, hash2) {
  return NativeJsonDomNode.parse(content, void 0, {}, hash2)?.asObject() ?? invalidData(message);
}
var NativeFormControlBuildSupport = class _NativeFormControlBuildSupport {
  Bindings;
  static ControlSchemaDirectory = "schemas/control";
  static ControlSampleDirectory = "samples/control";
  static KeyControlsPath = "schemas/control/key-controls.json";
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  Object() {
    return new NativeJsonDomObject(void 0, void 0, this.Bindings.JsonDomHashContext);
  }
  async GetRequiredAsync(path, cancellationToken) {
    return await this.Bindings.ResourceCatalog.GetAsync(path, ["control"], cancellationToken) ?? invalidOperation("Required control resource '".concat(path, "' was not found."));
  }
  /** Original ControlToolSupport.LoadDefaultSampleAsync differs from FormControlBuildSupport's direct sample reader. */
  async LoadDefaultControlSampleAsync(type3, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    if (type3 === "toggle-panel") {
      const toggle = await this.LoadDefaultControlSampleAsync("toggle", cancellationToken), children = toggle.get("children")?.asArray();
      let panel = null;
      if (children !== void 0) {
        for (const child3 of children)
          if (child3 instanceof NativeJsonDomObject && child3.get("type")?.getValue(nativeJsonDomTypes.string) === "toggle-panel") {
            panel = child3;
            break;
          }
      }
      return panel === null ? invalidData("Toggle default sample must contain a toggle-panel template.") : panel.deepClone().asObject();
    }
    const document = await this.GetRequiredAsync("samples/control/".concat(type3, "/default.json"), cancellationToken);
    const sample = parseObject(document.Content, "Default sample '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    if (sample.get("type")?.getValue(nativeJsonDomTypes.string) !== type3)
      invalidData("Default sample '".concat(document.RelativePath, "' does not match control type '").concat(type3, "'."));
    return sample;
  }
  async LoadDefaultSampleAsync(type3, cancellationToken) {
    const path = "samples/control/".concat(type3, "/default.json"), document = await this.GetRequiredAsync(path, cancellationToken);
    return parseObject(document.Content, "Default sample '".concat(document.RelativePath, "' must contain a JSON object."), this.Bindings.JsonDomHashContext);
  }
  async LoadControlSampleAsync(type3, sampleName, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    if (sampleName === null || isBuilderWhitespace(sampleName) || sampleName.includes("/") || sampleName.includes("\\"))
      throw new NativeChildRuntimeError("ArgumentException", "A sample name must be a file name without a path. (Parameter 'sampleName')", null, "sampleName");
    const document = await this.GetRequiredAsync("samples/control/".concat(type3, "/").concat(sampleName, ".json"), cancellationToken);
    const sample = parseObject(document.Content, "Control sample '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    if (sample.get("type")?.getValue(nativeJsonDomTypes.string) !== type3)
      invalidData("Control sample '".concat(document.RelativePath, "' does not match control type '").concat(type3, "'."));
    return sample;
  }
  /** Complete generic original ControlToolSupport configuration readers. */
  async TryLoadControlConfigurationsAsync(type3, cancellationToken) {
    type3 = canonicalFormControlType(type3);
    validateNativeFormControlTypeName(type3);
    const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(type3, "/schema.json"), ["control"], cancellationToken);
    if (document === null)
      return null;
    const schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    const types2 = schema.get("control_types")?.asArray() ?? invalidData("Control Schema '".concat(document.RelativePath, "' must contain control_types."));
    if (!nativeFormSchemaTypesContain(types2, type3))
      invalidData("Control Schema '".concat(document.RelativePath, "' does not declare '").concat(type3, "'."));
    return schema.get("configurations")?.asObject() ?? invalidData("Control Schema '".concat(document.RelativePath, "' must contain configurations."));
  }
  async LoadControlConfigurationsAsync(type3, cancellationToken) {
    return await this.TryLoadControlConfigurationsAsync(type3, cancellationToken) ?? invalidOperation("Required control resource 'schemas/control/".concat(type3, "/schema.json' was not found."));
  }
  async LoadTogglePanelSchemaAsync(cancellationToken) {
    const configurations = await this.LoadControlConfigurationsAsync("toggle", cancellationToken);
    const description2 = configurations.get("children")?.get("description")?.getValue(nativeJsonDomTypes.string) ?? invalidData("Toggle Schema must declare its inline toggle-panel definition.");
    const properties2 = NativeJsonDomNode.parse(description2, void 0, {}, this.Bindings.JsonDomHashContext)?.get("items")?.get("properties")?.asObject() ?? invalidData("Toggle Schema must declare inline panel properties.");
    const result = this.Object();
    result.set("control_types", new NativeJsonDomArray([string8("toggle-panel")]));
    result.set("configurations", properties2.deepClone());
    return result;
  }
  /** Entire original ControlToolSupport.LoadContractAsync, using its full eight-member contract. */
  async LoadControlToolContractAsync(type3, cancellationToken, includeAllProperties = false) {
    if (type3 === "toggle-panel")
      return await this.LoadTogglePanelControlToolContractAsync(cancellationToken);
    const configurations = await this.LoadControlConfigurationsAsync(type3, cancellationToken);
    return buildNativeControlToolContract(type3, configurations, includeAllProperties);
  }
  /** Entire original LoadTogglePanelContractAsync, reusing the sole inline-panel schema loader. */
  async LoadTogglePanelControlToolContractAsync(cancellationToken) {
    return buildNativeTogglePanelControlToolContract(await this.LoadTogglePanelSchemaAsync(cancellationToken));
  }
  async PrepareInitialControlAsync(controlType, cancellationToken, replacementControlId = null) {
    var _this = this;
    let control;
    if (replacementControlId === null && ["table-v2", "kanban", "gantt"].includes(controlType)) {
      control = this.Object();
      control.set("id", string8(NativeSampleJsonIdRegenerator.CreateId()));
      control.set("type", string8(controlType));
      control.set("label", string8(controlType === "table-v2" ? "Table" : controlType === "kanban" ? "Kanban" : "Gantt"));
      const attrs = this.Object();
      if (controlType === "kanban") {
        attrs.set("data", this.Object());
        attrs.set("actions", new NativeJsonDomArray());
      }
      if (controlType === "gantt") {
        const data3 = this.Object(), gantt2 = this.Object();
        gantt2.set("fields", this.Object());
        gantt2.set("atts", this.Object());
        data3.set("gantt", gantt2);
        attrs.set("data", data3);
      }
      control.set("attrs", attrs);
      if (controlType === "table-v2")
        control.set("children", new NativeJsonDomArray());
      else if (controlType === "kanban") {
        const node = function(type3) {
          const item = _this.Object();
          item.set("id", string8(NativeSampleJsonIdRegenerator.CreateId()));
          item.set("type", string8(type3));
          item.set("attrs", _this.Object());
          item.set("children", new NativeJsonDomArray());
          return item;
        };
        control.set("children", new NativeJsonDomArray([node("kanban-body"), node("kanban-footer")]));
      }
    } else {
      control = await this.LoadDefaultControlSampleAsync(controlType, cancellationToken);
      NativeSampleJsonIdRegenerator.RegenerateIds(control);
      if (control.get("binding")?.getValue(nativeJsonDomTypes.string)?.startsWith("__filter_") === true)
        control.set("binding", string8(""));
      applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
      if (replacementControlId !== null) {
        control.set("id", string8(replacementControlId));
        const extension = control.get("exts");
        if (extension instanceof NativeJsonDomObject)
          extension.set("i", string8(replacementControlId));
      }
    }
    if (controlType === "list") {
      const currentAttrs = control.get("attrs"), attrs = currentAttrs instanceof NativeJsonDomObject ? currentAttrs : this.Object();
      for (const name of ["list-fields", "list-variables", "actions"])
        attrs.set(name, new NativeJsonDomArray());
      control.set("attrs", attrs);
      control.set("binding", string8(""));
      control.set("children", new NativeJsonDomArray());
    }
    return publishNativeFormControlNode(control);
  }
  CreateControlAgentIntent(operation4, controlType, requirement) {
    const intent = this.Object();
    intent.set("operation", string8(operation4));
    intent.set("controlType", string8(controlType));
    intent.set("requirement", string8(requirement));
    return intent;
  }
  WorkflowVariables() {
    const current = this.Bindings.AgentContext.Current;
    return current instanceof NativeWorkflowFormAgentContext ? this.Bindings.ContextOperations.GetRequiredWorkflowFrame(current.Requirements.ContextScope).Variables : null;
  }
  /** Original ControlQueryFormulaSupport.CreateSortingBindingsFrame, retaining its root children lookup. */
  CreateSortingBindingsFrame(form) {
    const ids = [], root = NativeJsonDomNode.parse(form.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext);
    nativeFormTraverse(nativeFormDomView(root?.get("children") ?? null), function(value) {
      const control = nativeFormDomNode(value).asObject();
      if (control.get("type")?.toString() === "sorting-filters") {
        const binding = control.get("binding")?.toString();
        if (binding !== void 0 && binding.startsWith("__filter_")) {
          const list = control.get("attrs")?.get("sort_list");
          if (list instanceof NativeJsonDomArray && list.count > 0)
            ids.push(binding.slice(9));
        }
      }
      return { action: NativeFormTreeVisitAction.Continue };
    });
    return createNativeContextFrame("sorting-filter-bindings", null, { value: { VariableIds: ids }, type: nativeControlSortingProducerContextJsonType });
  }
  async PrepareControlAgentRequestAsync(controlType, intent, initialDefinition, cancellationToken, targetControlId = null, workflowVariables = null, styleParentType = null) {
    let frames = [];
    const analytics = isNativeFormAnalyticsControlType(controlType);
    if (!analytics) {
      validateNativeFormControlTypeName(controlType);
      let schema;
      if (controlType === "toggle-panel")
        schema = await this.LoadTogglePanelSchemaAsync(cancellationToken);
      else {
        const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(controlType, "/schema.json"), ["control"], cancellationToken) ?? invalidOperation("Required control Schema for '".concat(controlType, "' was not found."));
        schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
      }
      const types2 = schema.get("control_types");
      if (!(types2 instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types2, controlType))
        invalidData("Control Schema does not declare control type '".concat(controlType, "'."));
      if (intent.get("startsFromSample")?.getValue(nativeJsonDomTypes.boolean) === true) {
        const existing = intent.get("existingControl");
        if (existing instanceof NativeJsonDomObject) {
          const existingType = existing.get("type")?.getValue(nativeJsonDomTypes.string);
          if (typeof existingType === "string" && existingType !== controlType)
            initialDefinition = prepareNativeFormControlReplacement(existing, initialDefinition, schema, workflowVariables ?? this.WorkflowVariables(), this.Bindings.JsonDomHashContext);
        }
      }
      frames = [createNativeContextFrame("workflow.control.schema", controlType, { value: { ControlType: controlType, ControlSchema: this.Bindings.SerializeDefaultNodeToElement(schema) }, type: nativeWorkflowControlSchemaContextJsonType })];
      const id2 = initialDefinition.tryGetProperty("id");
      if (styleParentType !== null && id2?.valueKind === "String")
        frames.push(createNativeContextFrame(nativeControlStyleParentFrameKind, id2.getString(), { value: { ParentType: styleParentType }, type: nativeControlStyleParentContextJsonType }));
    }
    if (this.Bindings.AgentContext.Current instanceof NativeWorkflowFormAgentContext || this.Bindings.AgentContext.Current instanceof NativeListFormAgentContext) {
      const state2 = this.Bindings.StateFromObject(this.Bindings.AgentContext.Current.StateObject);
      if (state2 !== null) {
        const form = state2.Definition;
        if (form !== null)
          frames = [...frames, this.CreateSortingBindingsFrame(form)];
      }
    }
    const initial = NativeJsonDomNode.parse(initialDefinition.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext) ?? nullReference2();
    intent.set("controlSummary", projectNativeFormControlDetails(initial.asObject(), true));
    return nativeChildAgentRequest({
      AgentType: analytics ? "DashboardAnalyticsControlAgent" : "FormControlAgent",
      UserMessage: intent.toJsonString("context"),
      DisplayTitle: "".concat(targetControlId === null ? "Create" : "Update", " ").concat(controlType, " control"),
      TargetObjectKey: targetControlId,
      InitialDefinition: initialDefinition,
      AdditionalContextFrames: frames
    });
  }
  async LoadKeyControlTypesAsync(cancellationToken) {
    const document = await this.GetRequiredAsync(_NativeFormControlBuildSupport.KeyControlsPath, cancellationToken);
    const values = NativeJsonDomNode.parse(document.Content, void 0, {}, this.Bindings.JsonDomHashContext)?.asArray() ?? invalidData("Key control list '".concat(_NativeFormControlBuildSupport.KeyControlsPath, "' must contain a JSON array."));
    const types2 = /* @__PURE__ */ new Set();
    for (const value of values) {
      const type3 = value?.getValue(nativeJsonDomTypes.string) ?? invalidData("Key control list '".concat(_NativeFormControlBuildSupport.KeyControlsPath, "' contains an invalid type."));
      validateNativeFormControlTypeName(type3);
      types2.add(type3);
    }
    return types2;
  }
  async TryLoadContractAsync(type3, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    const path = "schemas/control/".concat(type3, "/schema.json"), document = await this.Bindings.ResourceCatalog.GetAsync(path, ["control"], cancellationToken);
    return document === null ? null : parseNativeFormControlBuildContract(type3, document.Content, document.RelativePath, this.Bindings.JsonDomHashContext);
  }
  Placement(request, target2, controlId, parentId, displayIndex, agentType, kind, path = null, oneRow = false) {
    return {
      Kind: kind,
      Target: target2,
      ControlId: controlId,
      ParentControlId: parentId,
      DisplayIndex: displayIndex,
      Type: request.Type,
      PropertyPath: path,
      AgentType: agentType,
      OneRow: oneRow,
      Placeholder: kind === "control" ? request.Placeholder : null,
      NvLabel: kind === "control" ? request.NvLabel : null
    };
  }
  CreateSpecialPropertyRequest(request, property, rule2, control, id2, index, target2, parentId) {
    const requirement = property.Requirement ?? invalidOperation("Special property '".concat(property.Path, "' requires a requirement."));
    if (rule2.IsCode && rule2.IsFormula)
      invalidData("Control property '".concat(property.Path, "' cannot be marked both isCode and isFormula."));
    if (rule2.IsCode)
      return nativeChildAgentRequest({
        AgentType: "FrontendCustomCodeAgent",
        UserMessage: serializeNativeJson({ codeType: "component", requirement, controlId: id2, propertyPath: property.Path }, {
          kind: "object",
          name: "System.Object",
          members: ["codeType", "requirement", "controlId", "propertyPath"].map(function(name) {
            return { name, type: { kind: "string" } };
          })
        }, "context"),
        DisplayTitle: "Build ".concat(request.Type, " custom code"),
        TargetObjectKey: id2,
        InitialDefinition: buildNativeFormCodeInitialDefinition(control, property.Path, this.Bindings.CurrentCulture),
        AdditionalContextFrames: [createNativeContextFrame("form.control", id2), createNativeContextFrame("custom-code", property.Path)],
        ResumeData: this.Placement(request, target2, id2, parentId, index, "FrontendCustomCodeAgent", "property", property.Path)
      });
    if (!rule2.IsFormula)
      invalidData("Control property '".concat(property.Path, "' is not marked isCode or isFormula."));
    const intent = new NativeJsonElement(serializeNativeJson({ scope: "form", expectedValueType: "array", insertionContext: { targetType: "workflowControlProperty", controlId: id2, targetPath: property.Path, instruction: requirement }, references: [] }, {
      kind: "object",
      name: "System.Object",
      members: [
        { name: "scope", type: { kind: "string" } },
        { name: "expectedValueType", type: { kind: "string" } },
        { name: "insertionContext", type: { kind: "object", name: "System.Object", members: ["targetType", "controlId", "targetPath", "instruction"].map(function(name) {
          return { name, type: { kind: "string" } };
        }) } },
        { name: "references", type: { kind: "array", clrArray: true, element: { kind: "object", name: "System.Object", members: [] } } }
      ]
    }, "default"));
    parseNativeWorkflowFormulaIntent(intent);
    return nativeChildAgentRequest({
      AgentType: "WorkflowFormulaAgent",
      UserMessage: intent.getRawText(),
      DisplayTitle: "Configure ".concat(request.Type, " calculated formula"),
      TargetObjectKey: id2,
      InitialDefinition: buildNativeFormFormulaInitialDefinition(control, property.Path, this.Bindings.CurrentCulture),
      AdditionalContextFrames: [createNativeContextFrame("form.control", id2), createNativeContextFrame("formula", property.Path)],
      ResumeData: this.Placement(request, target2, id2, parentId, index, "WorkflowFormulaAgent", "property", property.Path)
    });
  }
  async BuildAsync(definition, _keyTypes, displayIndex, target2, parentControlId, oneRow, cancellationToken, parentControlType = null) {
    const request = parseNativeFormControlRequest(definition), contract3 = await this.TryLoadContractAsync(request.Type, cancellationToken), agentType = resolveNativeFormControlAgentType(request.Type);
    if (agentType === "FormControlAgent" && request.Requirement === null && contract3 !== null && request.Properties !== null && request.Properties.every(function(property) {
      return contract3.Properties.has(property.Path);
    }) && request.Properties.every(function(property) {
      return property.Requirement === null && property.FormulaDirectSource === null || isNativeFormAgentProperty(contract3.Properties.get(property.Path));
    })) {
      const control = await this.LoadDefaultSampleAsync(request.Type, cancellationToken);
      NativeSampleJsonIdRegenerator.RegenerateIds(control);
      if (control.get("binding")?.getValue(nativeJsonDomTypes.string)?.startsWith("__filter_") === true)
        control.set("binding", string8(""));
      if (oneRow)
        setNativeFormControlOneRow(control);
      applyNativeFormControlOverrides(control, request.Properties, contract3, this.Bindings.JsonDomHashContext);
      applyNativeFormControlPresentationDefaults(control, request.Placeholder, request.NvLabel);
      applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
      const id2 = readNativeFormRequiredString(control, "id", "Default sample for control type '".concat(request.Type, "'")), children = [];
      for (const property of request.Properties)
        if (property.Requirement !== null || property.FormulaDirectSource !== null) {
          const rule2 = contract3.Properties.get(property.Path);
          if (property.FormulaDirectSource !== null) {
            if (!rule2.IsFormula || rule2.IsCode)
              argument2("Control property '".concat(property.Path, "' is not a Formula-only property."));
            try {
              const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(property.FormulaDirectSource, cancellationToken);
              NativeFormJsonPointer.SetElement(control, property.Path, resolution.Expression, this.Bindings.JsonDomHashContext);
            } catch (error2) {
              if (!(error2 instanceof NativeDirectFormulaBuildError))
                throw error2;
              const wrapped = new NativeChildRuntimeError("ArgumentException", "".concat(error2.message, " (Parameter '").concat(property.Path, "')"), null, property.Path);
              Object.defineProperties(wrapped, { cause: { value: error2 }, InnerException: { value: error2 } });
              throw wrapped;
            }
            continue;
          }
          children.push(this.CreateSpecialPropertyRequest(request, property, rule2, control, id2, displayIndex, target2, parentControlId));
        }
      return { DirectControl: control, DirectControlId: id2, ChildRequests: children };
    }
    if (request.Requirement === null || isBuilderWhitespace(request.Requirement))
      argument2("Control type '".concat(request.Type, "' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema."));
    const intent = this.CreateControlAgentIntent("create", request.Type, request.Requirement);
    intent.set("parentControlId", string8(parentControlId));
    if (request.Type === "kanban" || request.Type === "gantt")
      for (const key of ["dataSource", "fields"]) {
        const value = definition.tryGetProperty(key);
        if (value !== void 0)
          intent.set(key, NativeJsonDomNode.parse(value.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
      }
    let initial = await this.PrepareInitialControlAsync(request.Type, cancellationToken);
    if (oneRow || request.Properties !== null && request.Properties.length > 0) {
      const control = parseObject(initial.getRawText(), "Initial definition for control type '".concat(request.Type, "' must contain an object."), this.Bindings.JsonDomHashContext);
      if (oneRow)
        setNativeFormControlOneRow(control);
      if (request.Properties !== null && request.Properties.length > 0)
        applyNativeFormControlOverrides(control, request.Properties, contract3 ?? invalidOperation("Control type '".concat(request.Type, "' requires a Schema before applying properties.")), this.Bindings.JsonDomHashContext, false);
      initial = publishNativeFormControlNode(control);
    }
    let child3;
    if (agentType === "FormControlAgent")
      child3 = await this.PrepareControlAgentRequestAsync(request.Type, intent, initial, cancellationToken, null, null, parentControlType);
    else {
      const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(request.Type, "/schema.json"), ["control"], cancellationToken) ?? invalidOperation("Required control Schema for '".concat(request.Type, "' was not found."));
      const schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext), types2 = schema.get("control_types");
      if (!(types2 instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types2, request.Type))
        invalidData("Control Schema '".concat(document.RelativePath, "' does not declare control type '").concat(request.Type, "'."));
      intent.set("controlSchema", schema);
      child3 = nativeChildAgentRequest({ AgentType: agentType, UserMessage: intent.toJsonString("context"), DisplayTitle: "Create ".concat(request.Type, " control"), InitialDefinition: initial });
    }
    return { DirectControl: null, DirectControlId: null, ChildRequests: [{ ...child3, ResumeData: this.Placement(request, target2, parentControlId, parentControlId, displayIndex, agentType, "control", null, oneRow) }] };
  }
};

// dist/runtime/native-definition-validator.js
var type2 = function(clrType, jsonType) {
  return { clrType, jsonType };
};
var array3 = function(name, item) {
  return type2("System.Collections.Generic.IReadOnlyList<".concat(name, ">"), { kind: "array", element: item });
};
var infoType = type2("Akmii.AIBuilder.Engine.Context.DataListInfoDefinition", nativeDataListInfoDefinitionJsonType);
var fieldsType2 = array3("Akmii.AIBuilder.Engine.Context.DataListFieldDefinition", nativeDataListFieldDefinitionJsonType);
var mappingsType = array3("Akmii.AIBuilder.Engine.Context.ListFlowMappingInfo", nativeListFlowMappingInfoJsonType);
var publicFormsType = array3("Akmii.AIBuilder.Engine.Context.DataListPublicFormInfo", nativeDataListPublicFormInfoJsonType);
var layoutsType = array3("Akmii.AIBuilder.Engine.Context.DataListLayoutDefinition", nativeDataListLayoutDefinitionJsonType);
var reminderMetadataType = array3("DataListDefinitionValidator.ReminderMetadata", nativeListReminderMetadataJsonType);
var triggerBindingsType = array3("DataListDefinitionValidator.TriggerBinding", nativeListTriggerBindingJsonType);

// dist/runtime/native-form-context-support.js
function invalidData2(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var NativeFormContextSupport = class {
  static ReadDefinition = readNativeFormContextDefinition;
  static Read = readNativeFormDefinitionForContext;
  static SaveAsync(bindings, definition, cancellationToken) {
    return bindings.AgentContext.SetDefinitionAsync(bindings.SerializeDefaultNodeToElement(definition), cancellationToken);
  }
  static GetSchemaResource(agentTypeOrAccessor) {
    const agentType = typeof agentTypeOrAccessor === "string" ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
    switch (agentType) {
      case "WorkflowFormAgent":
        return ["schemas/workflow/form/schema.json", ["workflow/form"]];
      case "ListFormAgent":
        return ["schemas/datalist/form/schema.json", ["datalist/form"]];
      case "PublicFormFormAgent":
        return ["schemas/datalist/publicform/form/schema.json", ["datalist/publicform/form", "datalist/form"]];
      case "DashboardAgent":
        return ["schemas/dashboard/form/schema.json", ["dashboard/form"]];
      default:
        throw new NativeChildRuntimeError("InvalidOperationException", "Agent '".concat(agentType, "' is not a supported Form Agent."));
    }
  }
  static async LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
    const agentType = typeof agentTypeOrAccessor === "string" ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
    const [schemaPath, scopes] = this.GetSchemaResource(agentType);
    nativeListObject(logger).LogDebug("Loading Form schema. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}", agentType, schemaPath, scopes.join(","));
    const document = await nativeListObject(resourceCatalog).GetAsync(schemaPath, scopes, cancellationToken);
    if (document === null) {
      nativeListObject(logger).LogWarning("Form schema was not found. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}", agentType, schemaPath, scopes.join(","));
      throw new NativeChildRuntimeError("InvalidOperationException", "Form schema '".concat(schemaPath, "' was not found."));
    }
    nativeListObject(logger).LogDebug("Loaded Form schema. AgentType={AgentType} SchemaPath={SchemaPath} ContentLength={ContentLength}", agentType, schemaPath, nativeListObject(document.Content).length);
    return NativeJsonDomNode.parse(document.Content, void 0, {}, hashContext)?.asObject() ?? invalidData2("Form schema '".concat(schemaPath, "' must contain a JSON object."));
  }
};
var NativeFormControlMutationSupport = class {
  static ReadForm(bindings) {
    return NativeFormContextSupport.Read(bindings, "Form", "mutating controls");
  }
  static Find = findNativeFormControlLocation;
  static FindRequired(roots, formRoot, controlId) {
    return findNativeFormRequiredControl(roots, formRoot, controlId);
  }
  static ParentId = readNativeFormParentId;
  static ReadId(control, description2) {
    const value = nativeListObject(control).get("id");
    if (value instanceof NativeJsonDomValue) {
      const id2 = value.tryGetValue(nativeJsonDomTypes.string);
      if (id2.success && typeof id2.value === "string" && !isBuilderWhitespace(id2.value))
        return id2.value;
    }
    return description2;
  }
  static SaveAsync = NativeFormContextSupport.SaveAsync;
};

// dist/runtime/native-form-upsert-control.js
var nativeFormUpsertControlParameters = [
  { Name: "controlType", ClrType: "System.String", Description: "Workflow UI control type.", Optional: false },
  { Name: "requirement", ClrType: "System.String", Description: "Complete requirement for exactly one control, including the exact requested display label.", Optional: false },
  ...["controlId", "parentControlId", "beforeControlId", "afterControlId"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "dataContext", ClrType: "System.Nullable<System.Text.Json.JsonElement>", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/native-designer-chat-scope.js
var nativeDesignerDefaultMaxInputBytes = 512 * 1024;

// dist/runtime/native-designer-workflow-scope.js
var wireJson = resolveNativeJsonSerializerPolicy({ ...resolveNativeJsonSerializerPolicy("context"), propertyNamingPolicy: "camel-case", propertyNameCaseInsensitive: true });

// dist/runtime/native-designer-draft-domain.js
var emptyAffectedNodes = Object.freeze([]);
var completedTask = Promise.resolve();

// dist/runtime/native-form-property-schema.js
var NativeFormPropertySchema = class extends NativeFormPropertySchemaCore {
  static async LoadAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
    return await NativeFormContextSupport.LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken);
  }
};

// dist/runtime/native-list-child-merge.js
var contextOptions = { maxDepth: resolveNativeJsonSerializerPolicy("context").maxDepth };

// dist/runtime/native-form-set-properties.js
function invalidData3(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function argument3(message, parameter2) {
  throw new NativeChildRuntimeError("ArgumentException", message + (parameter2 === void 0 ? "" : " (Parameter '".concat(parameter2, "')")), null, parameter2 ?? null);
}
function source(values) {
  if (values === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
  return values;
}
function defaultElement(value, type3) {
  return new NativeJsonElement(serializeNativeJson(value, type3, "default"));
}
var codeIntentType = { kind: "object", name: "System.Object", members: [
  { name: "codeType", type: { kind: "string" } },
  { name: "requirement", type: { kind: "string" } },
  { name: "propertyPath", type: { kind: "string" } }
] };
var formulaIntentType = { kind: "object", name: "System.Object", members: [
  { name: "scope", type: { kind: "string" } },
  { name: "expectedValueType", type: { kind: "string" } },
  { name: "insertionContext", type: { kind: "object", name: "System.Object", members: [
    { name: "targetType", type: { kind: "string" } },
    { name: "targetPath", type: { kind: "string" } },
    { name: "instruction", type: { kind: "string" } }
  ] } },
  { name: "references", type: { kind: "array", clrArray: true, element: { kind: "object", name: "System.Object", members: [] } } }
] };
var codeInitialType = { kind: "object", name: "System.Object", members: [
  { name: "codeType", type: { kind: "string" } },
  { name: "language", type: { kind: "string" } },
  { name: "code", type: { kind: "string" } },
  { name: "documentVersion", type: { kind: "int32" } }
] };
var NativeFormSetPropertiesHandler = class _NativeFormSetPropertiesHandler {
  Bindings;
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  async SetAsync(properties2, controlId = null, cancellationToken) {
    var _this = this;
    const changes = this.ParseChanges(properties2), normalizedControlId = controlId === null || isBuilderWhitespace(controlId) ? null : trimBuilderWhitespace(controlId);
    if (controlId !== null && normalizedControlId === null)
      argument3("controlId must be a non-empty control ID when provided.", "controlId");
    const definitionElement = NativeFormContextSupport.ReadDefinition(this.Bindings, normalizedControlId === null ? "setting Form properties" : "setting properties on Form control '".concat(normalizedControlId, "'"));
    const definition = NativeJsonDomNode.parse(definitionElement.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? invalidData3("Form definition must contain a JSON object.");
    if (normalizedControlId !== null)
      return await this.SetControlPropertiesAsync(definition, normalizedControlId, changes, cancellationToken);
    const schema = await NativeFormPropertySchema.LoadAsync(this.Bindings.ResourceCatalog, this.Bindings.AgentType, this.Bindings.Logger, this.Bindings.JsonDomHashContext, cancellationToken);
    const paths = /* @__PURE__ */ new Set(), agentChanges = [];
    for (let index = 0; index < changes.length; index++) {
      let change = changes[index];
      if (paths.has(change.Path))
        argument3("Duplicate form property path '".concat(change.Path ?? "", "'."));
      paths.add(change.Path);
      const property = NativeFormPropertySchema.GetPropertyDefinition(schema, change.Path), padding = change.Value;
      if (this.Bindings.AgentType === "ListFormAgent" && ["/formAction/onLoad", "/formAction/onSubmit", "/formAction/onReject"].includes(change.Path ?? "") && padding != null) {
        if (padding.valueKind !== "String")
          return NativeToolExecutionResult.Reject("form_property_invalid", "Use a Form Action ID or an empty string to unbind.");
        const id2 = padding.getString(), actions3 = definition.get("actions");
        if (id2 && !(actions3 instanceof NativeJsonDomArray && [...actions3].some(function(action) {
          return action instanceof NativeJsonDomObject && action.get("id")?.getValue(nativeJsonDomTypes.string) === id2;
        })))
          return NativeToolExecutionResult.Reject("form_property_invalid", "Bind a saved Form-level Action ID from this Form.");
      }
      if (change.Path === "/formdef/attrs/container/padding" && padding?.valueKind === "Array") {
        let invalid2 = padding.getArrayLength() < 2 || padding.enumerateArray().next().value.valueKind !== "Null";
        if (!invalid2) {
          let slot2 = 0;
          for (const item of padding.enumerateArray())
            if (slot2++ > 0 && item.valueKind !== "Null" && item.valueKind !== "Object") {
              invalid2 = true;
              break;
            }
        }
        if (invalid2)
          return NativeToolExecutionResult.Reject("form_padding_invalid", 'Content padding uses device slots, for example [null,{"top":20,"right":20,"bottom":20,"left":20}]. Each slot must be null or an edge object, never a CSS shorthand array.');
      }
      if (property.get("allowDevice")?.getValue(nativeJsonDomTypes.boolean) === true && change.Value !== null && ["String", "Number", "True", "False"].includes(change.Value.valueKind)) {
        const scalar3 = change.Value, previous = NativeFormJsonPointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
        let devices;
        if (previous instanceof NativeJsonDomObject) {
          const map = previous.deepClone().asObject();
          map.set("1", NativeJsonDomNode.parse(scalar3.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
          devices = map;
        } else {
          const array4 = previous instanceof NativeJsonDomArray ? previous.deepClone().asArray() : new NativeJsonDomArray(void 0, void 0, this.Bindings.JsonDomHashContext);
          while (array4.count < 2)
            array4.add(null);
          array4.setAt(1, NativeJsonDomNode.parse(scalar3.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
          devices = array4;
        }
        change = { ...change, Value: this.Bindings.SerializeDefaultNodeToElement(devices) };
        changes[index] = change;
      }
      if (change.Value !== null && !change.IsDirectFormula) {
        const issues = validateNativeWorkflowFormPropertyIssues(NativeJsonDomNode.parse(change.Value.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext), property, change.Path, this.Bindings.PropertyValidation);
        if (issues.length > 0)
          return NativeToolExecutionResult.Reject("form_property_invalid", issues.map(function(issue3) {
            return "".concat(issue3.Path, ": ").concat(issue3.Message);
          }).join("; "));
      }
      if (change.FormulaDirectSource !== null) {
        const agentType = NativeFormPropertySchema.GetAgentType({ ...change, Requirement: "direct formula source" }, property);
        if (agentType !== "WorkflowFormulaAgent")
          argument3("Form property '".concat(change.Path ?? "", "' is not a Formula property."));
        try {
          const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(change.FormulaDirectSource, cancellationToken);
          changes[index] = { ...change, Value: resolution.Expression, FormulaDirectSource: null, IsDirectFormula: true };
          continue;
        } catch (error2) {
          if (!(error2 instanceof NativeDirectFormulaBuildError))
            throw error2;
          return NativeToolExecutionResult.Reject(error2.Code, error2.message, error2.Details);
        }
      }
      if (change.Requirement !== null)
        agentChanges.push({ ...change, AgentType: NativeFormPropertySchema.GetAgentType(change, property) });
    }
    if (agentChanges.length === 0) {
      const updated = _NativeFormSetPropertiesHandler.ApplyStaticChanges(definition, changes, this.Bindings);
      await NativeFormContextSupport.SaveAsync(this.Bindings, updated, cancellationToken);
      return new NativeToolExecutionResult({
        paths: changes.map(function(change) {
          return change.Path;
        }),
        controlId: null,
        formulasApplied: changes.filter(function(change) {
          return change.IsDirectFormula;
        }).length,
        directFormulasApplied: changes.filter(function(change) {
          return change.IsDirectFormula;
        }).length
      });
    }
    const requests = agentChanges.map(function(change) {
      return nativeChildAgentRequest({
        AgentType: change.AgentType,
        UserMessage: (change.AgentType === "WorkflowFormulaAgent" ? _this.BuildFormulaIntent(change) : _this.BuildCodeIntent(change)).getRawText(),
        DisplayTitle: change.AgentType === "WorkflowFormulaAgent" ? "Configure form property formula" : "Build form property custom code",
        TargetObjectKey: change.Path,
        AdditionalContextFrames: [createNativeContextFrame(change.AgentType === "WorkflowFormulaAgent" ? "formula" : "custom-code", change.Path)],
        InitialDefinition: _this.BuildInitialDefinition(change, definition)
      });
    });
    const sequence = await createNativeChildAgentSequence(this.Bindings.ChildFactory, requests, cancellationToken);
    const state2 = { Changes: changes.map(function(change) {
      return agentChanges.find(function(agent) {
        return agent.Path === change.Path;
      }) ?? change;
    }) };
    return NativeToolExecutionResult.WaitForChildAgents(sequence, state2, this.Bindings.ToolResultSerializer);
  }
  async SetControlPropertiesAsync(definition, controlId, changes, cancellationToken) {
    const location = NativeFormControlMutationSupport.Find(definition, controlId);
    if (location === void 0)
      return NativeToolExecutionResult.Reject("control_not_found", "Form control '".concat(controlId, "' was not found."), { controlId });
    const requirementChanges = changes.filter(function(change) {
      return change.Requirement !== null || change.FormulaDirectSource !== null;
    });
    if (requirementChanges.length > 0)
      return NativeToolExecutionResult.Reject("control_property_requirement_unsupported", "Control properties accept only value. Use the dedicated control formula or code Tool for Agent-backed control behavior.", { controlId, paths: requirementChanges.map(function(change) {
        return change.Path;
      }) });
    const control = nativeFormDomNode(location.control).asObject(), controlType = control.get("type")?.getValue(nativeJsonDomTypes.string) ?? invalidData3("Form control '".concat(controlId, "' must contain a non-empty type."));
    const isTogglePanel = controlType === "toggle-panel";
    if (isTogglePanel && nativeFormDomNode(location.parent)?.get("type")?.getValue(nativeJsonDomTypes.string) !== "toggle")
      return NativeToolExecutionResult.Reject("toggle_panel_parent_invalid", "A toggle-panel must belong to a toggle control.");
    const panelChanges = isTogglePanel ? changes.filter(function(change) {
      return change.Path !== "/attrs/active-default";
    }) : [...changes];
    const parentChanges = isTogglePanel ? changes.filter(function(change) {
      return change.Path === "/attrs/active-default";
    }) : [];
    const support = new NativeFormControlBuildSupport(this.Bindings), contract3 = isTogglePanel ? await support.LoadTogglePanelControlToolContractAsync(cancellationToken) : await support.LoadControlToolContractAsync(controlType, cancellationToken, true);
    const structuralPaths = [...new Set(changes.map(function(change) {
      return change.Path;
    }).filter(function(path) {
      return ["/id", "/type", "/children"].includes(path) || nativeListObject(path).startsWith("/children/");
    }))];
    if (structuralPaths.length > 0)
      return NativeToolExecutionResult.Reject("control_property_structural", "Control identity and children must be changed with the dedicated structural Tools.", { controlId, paths: structuralPaths });
    const updatedDefinition = definition.deepClone().asObject(), found = NativeFormControlMutationSupport.Find(updatedDefinition, controlId);
    const updatedControl = nativeFormDomNode(found?.control)?.asObject() ?? invalidData3("Form control '".concat(controlId, "' was not found after cloning the Form definition."));
    try {
      if (controlType === "table")
        updatedControl.set("attrs", prepareNativeLegacyFormControlForEdit(updatedControl, this.Bindings.Legacy).get("attrs")?.deepClone() ?? null);
      if (panelChanges.length > 0)
        this.ApplyControlChanges(updatedControl, panelChanges, contract3);
      const lookupAttrs = nativeLookupControlAttrs(updatedControl);
      if (lookupAttrs !== null) {
        const changed = /* @__PURE__ */ new Set(), lists = this.Bindings.HostServices?.DataLists ?? null;
        for (const change of panelChanges) {
          const parts = NativeFormJsonPointer.Parse(nativeListObject(change.Path));
          if (parts[0] !== "attrs")
            continue;
          if (parts.length === 1) {
            for (const [key] of lookupAttrs)
              changed.add(key);
            break;
          }
          changed.add(parts[1]);
        }
        await resolveNativeLookupControlSourceFields(lists, lookupAttrs, changed, cancellationToken);
        const current = this.Bindings.AgentContext.Current;
        if (controlType === "lookup-list" && ["addition-list", "addition", "listid"].some(function(key) {
          return changed.has(key);
        }) && current instanceof NativeWorkflowFormAgentContext) {
          const frame2 = [...current.Requirements.ContextScope?.Frames ?? []].reverse().find(function(item) {
            return item?.Kind === "workflow";
          });
          const variables = frame2 ? this.Bindings.ContextOperations.GetWorkflowFrameData(frame2)?.Variables ?? null : null;
          const issues = await validateNativeLookupListBindings([updatedControl], variables, lists, cancellationToken);
          if (issues.length > 0)
            return NativeToolExecutionResult.Reject("control_property_invalid", issues.map(function(issue3) {
              return issue3.Message;
            }).join(" | "), { controlId, issues });
        }
      }
      if (parentChanges.length > 0) {
        const updatedLocation = NativeFormControlMutationSupport.Find(updatedDefinition, controlId) ?? invalidData3("Form control '".concat(controlId, "' was not found after cloning the Form definition."));
        const updatedParent = nativeFormDomNode(updatedLocation.parent)?.asObject() ?? invalidData3("A toggle-panel must belong to a toggle control.");
        const toggleContract = await support.LoadControlToolContractAsync("toggle", cancellationToken, true);
        this.ApplyControlChanges(updatedParent, parentChanges, toggleContract);
      }
    } catch (error2) {
      if (!(error2 instanceof NativeLookupControlFieldError) && !this.Bindings.IsArgumentException(error2) && !this.Bindings.IsInvalidDataException(error2))
        throw error2;
      return NativeToolExecutionResult.Reject("control_property_invalid", error2.message, { controlId, controlType });
    }
    await NativeFormContextSupport.SaveAsync(this.Bindings, updatedDefinition, cancellationToken);
    return new NativeToolExecutionResult({ paths: changes.map(function(change) {
      return change.Path;
    }), controlId, formulasApplied: 0 });
  }
  ApplyControlChanges(control, changes, contract3) {
    const entryType = { kind: "object", name: "System.Object", members: [
      { name: "path", type: { kind: "string" } },
      { name: "value", type: { kind: "json-element" } }
    ] };
    const values = changes.map(function(change) {
      if (change.Value === null)
        throw new NativeChildRuntimeError("InvalidOperationException", "Nullable object must have a value.");
      return { path: change.Path, value: change.Value };
    });
    const overrides = new NativeJsonElement(serializeNativeJson(values, { kind: "array", element: entryType, collection: "System.Collections.Generic.IEnumerable`1" }, "default"));
    applyNativeControlToolOverrides(control, overrides, contract3, false, false, this.Bindings.CurrentCulture, this.Bindings.ControlNormalization, this.Bindings.JsonDomHashContext);
  }
  static ApplyStaticChanges(definition, changes, bindings) {
    const updated = nativeListObject(definition).deepClone().asObject();
    for (const change of source(changes))
      if (nativeListObject(change).Value !== null)
        this.ApplyStaticChange(updated, change, bindings);
    return updated;
  }
  static ApplyStaticChange(definition, change, bindings) {
    const value = change.Value;
    if (value === null)
      throw new NativeChildRuntimeError("InvalidOperationException", "Static Form property '".concat(change.Path ?? "", "' has no value."));
    if (change.Path === "/title") {
      const title = value.getString();
      definition.set("title", NativeJsonDomValue.create(title, nativeJsonDomTypes.string, void 0, bindings.JsonDomHashContext));
      resolveNativeFormRoot(definition).set("title", NativeJsonDomValue.create(title, nativeJsonDomTypes.string, void 0, bindings.JsonDomHashContext));
    } else
      NativeFormJsonPointer.SetElement(definition, change.Path, value, bindings.JsonDomHashContext);
  }
  BuildFormulaIntent(change) {
    const intent = defaultElement({
      scope: "form",
      expectedValueType: "inferred-from-requirement",
      insertionContext: { targetType: "workflowFormProperty", targetPath: change.Path, instruction: change.Requirement },
      references: []
    }, formulaIntentType);
    parseNativeWorkflowFormulaIntent(intent);
    return intent;
  }
  BuildCodeIntent(change) {
    return defaultElement({ codeType: "component", requirement: change.Requirement, propertyPath: change.Path }, codeIntentType);
  }
  BuildInitialDefinition(change, definition) {
    const existing = NativeFormJsonPointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
    if (change.AgentType === "FrontendCustomCodeAgent") {
      const text6 = existing instanceof NativeJsonDomValue ? existing.tryGetValue(nativeJsonDomTypes.string) : null;
      return new NativeJsonElement(serializeNativeJson({ codeType: "component", language: "typescriptreact", code: text6?.success ? text6.value ?? "" : "", documentVersion: 0 }, codeInitialType, "context"), { maxDepth: 224 });
    }
    if (existing === null)
      return null;
    const formula = new NativeJsonElement(existing.toJsonString("context"), { maxDepth: 224 });
    return formula.valueKind === "Array" && formula.getArrayLength() > 0 ? formula : null;
  }
  static SaveAsync = NativeFormContextSupport.SaveAsync;
  ParseChanges(properties2) {
    if (properties2.valueKind !== "Array" || properties2.getArrayLength() === 0)
      argument3("properties must be a non-empty JSON array.", "properties");
    const changes = [];
    for (const item of properties2.enumerateArray()) {
      const path = item.valueKind === "Object" ? item.tryGetProperty("path") : void 0;
      const pathText = path?.valueKind === "String" ? path.getString() : null;
      if (pathText === null || isBuilderWhitespace(pathText))
        argument3("Each form property must specify a non-empty path and either value or requirement.", "properties");
      const value = item.tryGetProperty("value"), hasValue = value !== void 0;
      const requirement = item.tryGetProperty("requirement"), hasRequirement = requirement?.valueKind === "String" && !isBuilderWhitespace(requirement.getString());
      const direct2 = item.tryGetProperty("formulaDirectSource"), hasDirect = direct2?.valueKind === "Object";
      if (Number(hasValue) + Number(hasRequirement) + Number(hasDirect) !== 1)
        argument3("Each form property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.", "properties");
      changes.push({
        Path: path.getString(),
        Value: hasValue ? value.clone() : null,
        Requirement: hasRequirement ? trimBuilderWhitespace(requirement.getString()) : null,
        AgentType: null,
        FormulaDirectSource: hasDirect ? direct2.clone() : null,
        IsDirectFormula: false
      });
    }
    return changes;
  }
};

// dist/runtime/native-form-control-styles.js
function applicationStyleOptions(layout, includeFonts, includeColors) {
  const attrs = isObject(layout) && isObject(layout.attrs) ? layout.attrs : {};
  function read3(section, color) {
    const entries = attrs[section];
    if (entries == null)
      return [];
    if (!Array.isArray(entries))
      throw new Error("".concat(section, " must be an array."));
    const options = [];
    for (const entry of entries) {
      if (entry == null)
        continue;
      if (!isObject(entry) || entry.label != null && typeof entry.label !== "string")
        throw new Error("Invalid ".concat(section, " label."));
      if (typeof entry.label !== "string" || entry.label.trim().length === 0)
        continue;
      const normalized = entry.label.replace(/\s+/g, "_");
      const key = color ? entry.id === "extra-color-1" || entry.id === "extra-color-2" ? "var(--c--".concat(entry.id, ")") : "var(--cus-c--".concat(normalized, ")") : "cus-f--".concat(normalized);
      options.push({ key, label: entry.label });
    }
    const counts = /* @__PURE__ */ new Map();
    for (const option of options)
      counts.set(option.key, (counts.get(option.key) ?? 0) + 1);
    return options.filter(function(option) {
      return counts.get(option.key) === 1;
    });
  }
  return { fonts: includeFonts ? read3("CustomFonts", false) : [], colors: includeColors ? read3("CustomColors", true) : [] };
}
function mergeNativeColorOptions(defaults, custom) {
  return [...new Map([...defaults, ...custom].map(function(option) {
    return [option.key, option];
  })).values()];
}
function colorPaths(schema, path = "") {
  const paths = new Set(schema.$comment === "global-color" ? [path] : []);
  if (isObject(schema.properties)) {
    for (const [name, child3] of Object.entries(schema.properties))
      if (isObject(child3))
        for (const member3 of colorPaths(child3, "".concat(path, "/").concat(name.replaceAll("~", "~0").replaceAll("/", "~1"))))
          paths.add(member3);
  }
  for (const keyword of ["oneOf", "anyOf", "allOf"])
    if (Array.isArray(schema[keyword])) {
      for (const child3 of schema[keyword])
        if (isObject(child3))
          for (const member3 of colorPaths(child3, path))
            paths.add(member3);
    }
  return [...paths];
}
function prepareColorChanges(fields, changes, control, options) {
  const appliedColors = {};
  const custom = /* @__PURE__ */ new Set();
  let allowed;
  for (const { path, value } of changes) {
    const members = fields.get(path)?.colorPaths;
    if (!members?.length)
      continue;
    const previous = readPointer(control, path);
    for (const member3 of members) {
      const color = member3 === "" ? value : readPointer(value, member3);
      const oldColor = member3 === "" ? previous : readPointer(previous ?? null, member3);
      if (typeof color !== "string" || color === oldColor)
        continue;
      appliedColors[path + member3] = color;
      const isCustom = color.startsWith("var(--cus-c--");
      if (!isCustom && !color.startsWith("var(--c--"))
        continue;
      allowed ??= new Set(options.map(function(option) {
        return option.key;
      }));
      if (!allowed.has(color))
        throw new Error("Unknown global color reference. Use an available color option.");
      if (isCustom)
        custom.add(color);
    }
  }
  return { appliedColors, colorReferences: [...custom] };
}
function bindNativeCustomTypographyOptions(fields, options) {
  return fields.map(function(field) {
    return field.path === field.typographyPath ? {
      ...field,
      typographyOptions: options,
      schema: { ...field.schema, enum: [...field.schema.enum, ...options.map(function(option) {
        return option.key;
      })] }
    } : field;
  });
}
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function readPointer(root, path) {
  let current = root;
  for (const part of NativeFormJsonPointer.Parse(path)) {
    if (!isObject(current) || !Object.hasOwn(current, part))
      return void 0;
    current = current[part];
  }
  return current;
}
async function readNativeControlStyleCatalog(catalog, scopes, type3, target2, mode, state2, signal, parentType) {
  async function load(path) {
    const document = await catalog.GetAsync(path, scopes, signal);
    if (document === null)
      throw new Error("Style resource '".concat(path, "' is unavailable."));
    return document.Content;
  }
  async function loadSchema(path) {
    if (!path.startsWith("schemas/control/shared/") || path.includes("..") || path.includes("\\"))
      throw new Error("Invalid shared control schema reference '".concat(path, "'."));
    return JSON.parse(await load(path));
  }
  const directory = JSON.parse(await load("schemas/control/styles/catalog.json"));
  let fontFamilySchema;
  if (directory.version !== 1)
    throw new Error("Unsupported control style catalog version.");
  const seen = /* @__PURE__ */ new Set(), fields = [];
  const unavailable = [];
  const ids = Object.hasOwn(directory.index, type3) ? directory.index[type3] : [];
  for (const id2 of ids) {
    for (const rule2 of directory.groups[id2].configurations) {
      const location = { path: rule2.path, target: rule2.target, mode: rule2.mode ?? null, state: rule2.state ?? null };
      if (seen.has(rule2.path))
        throw new Error("Duplicate style path '".concat(rule2.path, "' for '").concat(type3, "'."));
      seen.add(rule2.path);
      if (target2 != null && target2 !== location.target || mode != null && location.mode != null && mode !== location.mode || state2 != null && state2 !== location.state)
        continue;
      if (rule2.review != null || !matchesParent(rule2.condition, parentType)) {
        unavailable.push({ ...location, availability: "unsupported", reason: rule2.review ?? rule2.condition ?? null });
        continue;
      }
      let schema = rule2.enum === void 0 ? { type: rule2.valueType } : { type: "string", enum: Object.keys(rule2.enum) };
      const schemaRef = rule2.schemaRefByControl?.[type3] ?? rule2.schemaRef;
      if (schemaRef !== void 0) {
        schema = await loadSchema(schemaRef);
      }
      if (schemaRef === "schemas/control/shared/typography.json") {
        const definitions = schema.$defs;
        const referenceSchema = definitions?.globalTypography;
        if (referenceSchema)
          fields.push({
            ...location,
            description: referenceSchema.description,
            device: true,
            schema: structuredClone(referenceSchema),
            condition: rule2.condition ?? null,
            typographyPath: rule2.path
          });
        const properties2 = schema.properties;
        for (const [name, member3] of Object.entries(properties2 ?? {})) {
          if (!member3)
            throw new Error("Missing nested style field '".concat(rule2.path, "/").concat(name, "'."));
          const child3 = name === "fam" && directory.fontFamilySchemaRef !== void 0 ? fontFamilySchema ??= await loadSchema(directory.fontFamilySchemaRef) : member3;
          const alternatives = child3.oneOf;
          const device = alternatives?.some(function(candidate3) {
            return candidate3.type === "array";
          }) ?? false;
          fields.push(withSpacingVariables({
            ...location,
            path: "".concat(rule2.path, "/").concat(name),
            description: child3.description,
            device,
            schema: deviceSchema(child3, device),
            condition: rule2.condition ?? null,
            typographyPath: rule2.path
          }, directory.systemSpacingVariables));
        }
      } else {
        const spacingVariables = rule2.useSystemSpacingVariables ? directory.systemSpacingVariables : rule2.spacingVariables ?? directory.systemSpacingVariables;
        if (rule2.useSystemSpacingVariables && spacingVariables === void 0)
          throw new Error("Missing system spacing variables in the control style catalog.");
        const fieldSchema = deviceSchema(schema, rule2.allowDevice === true);
        const colors = rule2.isColor ? [""] : colorPaths(fieldSchema);
        fields.push(withSpacingVariables({
          ...location,
          description: rule2.description,
          device: rule2.allowDevice === true,
          schema: fieldSchema,
          colorPaths: colors.length > 0 ? colors : null,
          condition: rule2.condition ?? null,
          requiredStringMembers: null,
          ...rule2.enum === void 0 ? {} : { enumLabels: rule2.enum }
        }, spacingVariables));
      }
    }
  }
  let colorOptions = [];
  if (fields.some(function(field) {
    return (field.colorPaths?.length ?? 0) > 0;
  }) && directory.globalColorOptionsRef !== void 0) {
    const schema = await loadSchema(directory.globalColorOptionsRef);
    colorOptions = schema.oneOf.map(function(option) {
      return { key: option.const, label: option.title };
    });
  }
  return { fields, unavailable, colorOptions };
}
function fieldsForLayout(control, fields) {
  if (control.type !== "list")
    return fields;
  const attrs = isObject(control.attrs) ? control.attrs : {};
  const pattern = attrs["list-pattern"], layout = attrs["list-display-preference"];
  const dynamic = pattern === "dynamic" || !pattern && layout === "dynamic";
  const table = layout !== "card", card = layout !== "list";
  const summary2 = Array.isArray(attrs["list-fields-summary"]) && attrs["list-fields-summary"].length > 0;
  return fields.filter(function({ target: target2, path }) {
    switch (target2) {
      case "body":
        return dynamic && table;
      case "items":
        return dynamic && card;
      case "footer":
        return dynamic;
      case "card":
        return !dynamic && card;
      case "add":
      case "delete":
      case "fallback":
        return !dynamic;
      case "header":
        return table && (dynamic || !path.endsWith("/iconColor") && !path.endsWith("/sortingColor"));
      case "table":
        if (!table)
          return false;
        switch (path.split("/")[3]) {
          case "tw":
          case "twu":
          case "ta":
          case "cwt":
            return true;
          case "border":
          case "row":
            return !dynamic;
          case "summary":
          case "title":
          case "value":
            return !dynamic && summary2;
          default:
            return dynamic;
        }
      default:
        return true;
    }
  });
}
function matchesParent(condition, parentType) {
  return condition == null || condition === "parent-grid" && parentType === "flex_grid" || condition === "parent-container" && parentType === "container";
}
function deviceSchema(schema, device) {
  const alternatives = schema.oneOf;
  if (!device || !alternatives?.some(function(candidate3) {
    return candidate3.type === "array";
  }))
    return schema;
  const scalar3 = alternatives.filter(function(candidate3) {
    return candidate3.type !== "array";
  });
  if (scalar3.length !== 1)
    throw new Error("The device style has no unique single-device schema.");
  return scalar3[0];
}
function withSpacingVariables(field, variables) {
  if (!variables?.length)
    return field;
  const keys2 = variables.map(function(variable) {
    return variable.key;
  });
  return allowVariables(field.schema) ? { ...field, spacingVariables: variables } : field;
  function allowVariables(child3) {
    const types2 = Array.isArray(child3.type) ? child3.type : [child3.type];
    if (types2.includes("number") || types2.includes("integer")) {
      if (!types2.includes("string")) {
        const numeric = { ...child3 };
        for (const key of Object.keys(child3))
          delete child3[key];
        child3.anyOf = [numeric, { enum: keys2 }];
      }
      return true;
    }
    const properties2 = isObject(child3.properties) ? Object.values(child3.properties) : [];
    const alternatives = [child3.oneOf, child3.anyOf].flatMap(function(value) {
      return Array.isArray(value) ? value : [];
    });
    let supportsVariables = false;
    for (const member3 of [...properties2, child3.items, ...alternatives]) {
      if (isObject(member3) && allowVariables(member3))
        supportsVariables = true;
    }
    return supportsVariables;
  }
}
function merge3(previous, next, path, schema) {
  if (!Array.isArray(next) && schema !== void 0) {
    const singleDeviceSchema = deviceSchema(schema, true);
    if (singleDeviceSchema !== schema)
      return mergeSlot(previous, 1, next, path, singleDeviceSchema);
  }
  if (!isObject(next))
    return structuredClone(next);
  if (previous != null && !isObject(previous))
    throw new Error("Cannot merge the existing style object at '".concat(path, "'."));
  const result = Object.assign(/* @__PURE__ */ Object.create(null), structuredClone(previous ?? {}));
  const properties2 = schema?.properties;
  for (const [key, value] of Object.entries(next))
    result[key] = value === null ? null : merge3(result[key], value, "".concat(path, "/").concat(key), properties2?.[key]);
  return result;
}
function readDeviceSlots(current, path) {
  let slots;
  if (Array.isArray(current)) {
    if (current.length < 2 || current.length > 4 || current[0] !== null)
      throw new Error("Cannot merge the existing device values at '".concat(path, "'."));
    slots = structuredClone(current);
  } else if (isObject(current) && Object.keys(current).length > 0 && Object.keys(current).every(function(key) {
    return ["1", "2", "3"].includes(key);
  })) {
    slots = [null, current["1"] ?? null, current["2"] ?? null, current["3"] ?? null].map(function(value) {
      return structuredClone(value);
    });
  } else {
    slots = [null, structuredClone(current ?? null), null, null];
  }
  while (slots.length < 4)
    slots.push(null);
  return slots;
}
function mergeSlot(current, slot2, value, path, schema) {
  const slots = readDeviceSlots(current, path);
  slots[slot2] = merge3(slots[slot2], value, path, schema);
  return slots;
}
var typographyDeviceFields = /* @__PURE__ */ new Set(["size", "sizeu", "lh", "lhu", "ls", "lsu"]);
function mergeTypographySlot(current, slot2, value, path) {
  const slots = mergeSlot(current, slot2, value, path);
  if (path.startsWith("/attrs/heads/ty/"))
    while (slots.length > 2 && slots.at(-1) === null)
      slots.pop();
  return slots;
}
function readTypography(previous, editedFields, path) {
  function readLocal(value) {
    if (value == null)
      return {};
    if (isObject(value))
      return structuredClone(value);
    throw new Error("The typography is not a local object.");
  }
  if (typeof previous === "string")
    return {};
  if (isObject(previous) && Object.keys(previous).length > 0 && Object.keys(previous).every(function(key) {
    return ["1", "2", "3"].includes(key);
  }))
    return readTypography(readDeviceSlots(previous, path), editedFields, path);
  if (!Array.isArray(previous))
    return readLocal(previous);
  const slots = readDeviceSlots(previous, path);
  if (slots.some(function(value) {
    return typeof value === "string";
  }))
    return {};
  const desktop = readLocal(slots[1]);
  const local = structuredClone(desktop);
  for (const slot2 of [2, 3]) {
    if (slots[slot2] == null)
      continue;
    const device = readLocal(slots[slot2]);
    for (const field of /* @__PURE__ */ new Set([...Object.keys(desktop), ...Object.keys(device)])) {
      if (!typographyDeviceFields.has(field)) {
        if (!editedFields.has(field) && JSON.stringify(desktop[field]) !== JSON.stringify(device[field]))
          throw new Error("Cannot convert legacy typography with different device values for '".concat(field, "'."));
        continue;
      }
      const values = readDeviceSlots(device[field], "".concat(path, "/").concat(field));
      const value = values[slot2] ?? values[1];
      if (value != null)
        local[field] = mergeTypographySlot(local[field], slot2, value, "".concat(path, "/").concat(field));
      else if (desktop[field] != null)
        throw new Error("Cannot preserve a legacy typography device default for '".concat(field, "'."));
    }
  }
  return local;
}
function mergeTypography(previous, edits, path) {
  const editedFields = new Set(edits.map(function(edit) {
    return edit.field;
  }));
  const local = readTypography(previous, editedFields, path);
  for (const slot2 of [1, 2, 3]) {
    const device = edits.filter(function(edit) {
      return edit.slot === slot2;
    });
    if (device.length === 0)
      continue;
    for (const { field, value } of device.sort(function(first, second) {
      return first.field.localeCompare(second.field);
    })) {
      local[field] = typographyDeviceFields.has(field) ? mergeTypographySlot(local[field], slot2, value, "".concat(path, "/").concat(field)) : structuredClone(value);
    }
    if (device.some(function(edit) {
      return edit.field === "size" || edit.field === "sizeu";
    })) {
      const sizes = readDeviceSlots(local.size, "".concat(path, "/size"));
      const units3 = readDeviceSlots(local.sizeu, "".concat(path, "/sizeu"));
      const size = sizes[slot2] ?? sizes[1], usesCalc = (units3[slot2] ?? units3[1]) === "calc";
      const requiredUnit = typeof size === "number" && usesCalc ? "px" : typeof size === "string" && !usesCalc && size.includes("(") ? "calc" : null;
      if (requiredUnit !== null) {
        if (device.some(function(edit) {
          return edit.field === "sizeu";
        }))
          throw new Error("The font size is incompatible with its CSS unit.");
        local.sizeu = mergeTypographySlot(local.sizeu, slot2, requiredUnit, "".concat(path, "/sizeu"));
      }
    }
  }
  return local;
}
function normalizeNativeControlStyleProposal(fields, changes) {
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > 30)
    throw new Error("Provide between 1 and 30 style changes.");
  const rules = new Map(fields.map(function(field) {
    return [field.path, field];
  }));
  const entries = [];
  for (const change of changes) {
    if (!isObject(change) || Object.keys(change).some(function(key) {
      return !["path", "value", "device"].includes(key);
    }) || typeof change.path !== "string" || change.value == null)
      throw new Error("The proposal contains an unsupported style path or value.");
    if (change.device != null && typeof change.device !== "string")
      throw new Error("Invalid device at '".concat(change.path, "'."));
    const device = typeof change.device === "string" ? change.device : null;
    const direct2 = rules.get(change.path);
    if (direct2 !== void 0) {
      entries.push({ change: { path: change.path, value: structuredClone(change.value), device }, source: change.path, field: direct2, device, alias: false });
      continue;
    }
    const source3 = change.path;
    const parents = fields.filter(function(field) {
      return field.colorPaths?.some(function(member3) {
        return member3.length > 0 && field.path + member3 === source3;
      }) && colorPaths(field.schema).some(function(member3) {
        return member3.length > 0 && field.path + member3 === source3;
      });
    });
    if (parents.length !== 1) {
      const suggestions = fields.filter(function(field) {
        return source3.startsWith(field.path + "/");
      }).map(function(field) {
        return field.path;
      });
      throw new Error("Unsupported style path '".concat(source3, "': expected one declared color member. Authorized parent fields: ").concat(suggestions.join(", "), "."));
    }
    const parent = parents[0];
    if (device !== null || parent.device || typeof change.value !== "string")
      throw new Error("Invalid color member '".concat(source3, "': use a string with no device override. Authorized parent: '").concat(parent.path, "'."));
    let patch = {};
    const value = patch;
    const segments = NativeFormJsonPointer.Parse(source3.slice(parent.path.length));
    for (const segment of segments.slice(0, -1)) {
      const child3 = {};
      Object.defineProperty(patch, segment, { value: child3, enumerable: true, configurable: true, writable: true });
      patch = child3;
    }
    Object.defineProperty(patch, segments.at(-1), { value: change.value, enumerable: true, configurable: true, writable: true });
    entries.push({ change: { path: parent.path, value }, source: source3, field: parent, device: null, alias: true });
  }
  const groups = /* @__PURE__ */ new Map();
  const keyOf = function(entry) {
    return JSON.stringify([entry.field.path, entry.device ?? "desktop"]);
  };
  for (const entry of entries) {
    const key = keyOf(entry), group = groups.get(key) ?? [];
    group.push(entry);
    groups.set(key, group);
  }
  function combine(first, next, path, source3) {
    if (!isObject(first) || !isObject(next)) {
      if (evaluateEquality(first, next))
        return first;
      throw new Error("Conflicting style values at '".concat(path, "' from '").concat(source3, "'."));
    }
    for (const [name, value] of Object.entries(next)) {
      const merged = Object.hasOwn(first, name) ? combine(first[name], value, "".concat(path, "/").concat(name), source3) : structuredClone(value);
      Object.defineProperty(first, name, { value: merged, enumerable: true, configurable: true, writable: true });
    }
    return first;
  }
  function evaluateEquality(first, next) {
    if (Array.isArray(first) && Array.isArray(next))
      return first.length === next.length && first.every(function(value, index) {
        return evaluateEquality(value, next[index]);
      });
    return first === next;
  }
  function constants5(patch, schema) {
    if (!isObject(schema.properties))
      return;
    for (const name of Array.isArray(schema.required) ? schema.required : []) {
      if (typeof name !== "string")
        continue;
      const member3 = schema.properties[name];
      if (!Object.hasOwn(patch, name) && isObject(member3) && Object.hasOwn(member3, "const"))
        Object.defineProperty(patch, name, { value: structuredClone(member3.const), enumerable: true, configurable: true, writable: true });
    }
    for (const [name, value] of Object.entries(patch)) {
      const member3 = schema.properties[name];
      if (isObject(value) && isObject(member3))
        constants5(value, member3);
    }
  }
  const emitted = /* @__PURE__ */ new Set(), result = [];
  for (const entry of entries) {
    const key = keyOf(entry), group = groups.get(key);
    if (!group.some(function(candidate3) {
      return candidate3.alias;
    })) {
      result.push(entry.change);
      continue;
    }
    if (emitted.has(key))
      continue;
    emitted.add(key);
    if (group.some(function(candidate3) {
      return candidate3.device !== null;
    }))
      throw new Error("Invalid device selection at '".concat(entry.field.path, "': colors are shared across devices."));
    if (group.filter(function(candidate3) {
      return !candidate3.alias;
    }).length > 1)
      throw new Error("Duplicate style parent '".concat(entry.field.path, "'."));
    let merged = structuredClone(group[0].change.value);
    for (const candidate3 of group.slice(1))
      merged = combine(merged, candidate3.change.value, entry.field.path, candidate3.source);
    if (isObject(merged))
      constants5(merged, entry.field.schema);
    result.push({ path: entry.field.path, value: merged });
  }
  return result;
}
function prepareNativeControlStyleChanges(control, fields, changes, parentType, colorOptions = []) {
  return prepareStyleProposal(control, fields, changes, parentType, colorOptions).changes;
}
function prepareStyleProposal(control, fields, rawChanges, parentType, colorOptions = []) {
  fields = fieldsForLayout(control, fields);
  const changes = normalizeNativeControlStyleProposal(fields, rawChanges);
  const rules = new Map(fields.map(function(field) {
    return [field.path, field];
  }));
  const seen = /* @__PURE__ */ new Set(), proposed = /* @__PURE__ */ new Map();
  const headingTypography = "/attrs/heads/ty";
  const typographyEdits = /* @__PURE__ */ new Map();
  const referencePaths = /* @__PURE__ */ new Set();
  const fontReferences = /* @__PURE__ */ new Set();
  for (const change of changes) {
    const rule2 = rules.get(change.path);
    if (!matchesParent(rule2.condition, parentType))
      throw new Error("Style '".concat(rule2.path, "' requires '").concat(rule2.condition, "'."));
    const slot2 = change.device == null ? rule2.device ? 1 : 0 : change.device === "desktop" ? 1 : change.device === "tablet" ? 2 : change.device === "mobile" ? 3 : -1;
    const key = "".concat(rule2.path, ":").concat(slot2);
    if (slot2 < 0 || change.device != null && !rule2.device || seen.has(key))
      throw new Error("Invalid or duplicate device selection at '".concat(rule2.path, "'."));
    seen.add(key);
    if (rule2.device && Array.isArray(change.value) || evaluateEmbeddedSchema(JSON.stringify(rule2.schema), change.value).length > 0)
      throw new Error("Invalid style value at '".concat(rule2.path, "'."));
    const typographyPath = rule2.typographyPath ?? (rule2.path.startsWith(headingTypography + "/") ? headingTypography : null);
    if (typographyPath !== null) {
      if (typographyPath === rule2.path) {
        if (typographyEdits.has(rule2.path))
          throw new Error("Choose global or local typography for one region in a batch.");
        referencePaths.add(rule2.path);
        const previous = proposed.get(rule2.path) ?? readPointer(control, rule2.path);
        const slots = isObject(previous) && !["1", "2", "3"].some(function(key2) {
          return Object.hasOwn(previous, key2);
        }) ? [null, null, null, null] : readDeviceSlots(previous, rule2.path);
        if (typeof change.value === "string" && change.value.startsWith("cus-f--") && slots[slot2] !== change.value)
          fontReferences.add(change.value);
        slots[slot2] = structuredClone(change.value);
        while (slots.length > 2 && slots.at(-1) === null)
          slots.pop();
        proposed.set(rule2.path, slots);
        continue;
      }
      if (referencePaths.has(typographyPath))
        throw new Error("Choose global or local typography for one region in a batch.");
      const edits = typographyEdits.get(typographyPath) ?? [];
      edits.push({ field: rule2.path.slice(typographyPath.length + 1), slot: Math.max(1, slot2), value: change.value });
      typographyEdits.set(typographyPath, edits);
      continue;
    }
    let current = proposed.get(rule2.path) ?? readPointer(control, rule2.path);
    if (rule2.path === "/attrs/content/bdr" && Array.isArray(current)) {
      const radiusSlots = readDeviceSlots(current, rule2.path);
      if (radiusSlots[2] === null && radiusSlots[3] === null)
        current = radiusSlots[1];
    }
    const merged = slot2 === 0 ? merge3(current, change.value, rule2.path, rule2.schema) : mergeSlot(current, slot2, change.value, rule2.path, rule2.schema);
    if ((rule2.path === "/attrs/common/background/normal" || rule2.path === "/attrs/common/background/hover") && isObject(merged) && merged.type == null && isObject(change.value)) {
      const classic = isObject(change.value.classic) && Object.keys(change.value.classic).length > 0;
      const gradient = isObject(change.value.gradient) && Object.keys(change.value.gradient).length > 0;
      if (classic !== gradient)
        merged.type = classic ? "classic" : "gradient";
    }
    proposed.set(rule2.path, merged);
  }
  for (const [path, edits] of typographyEdits)
    proposed.set(path, mergeTypography(readPointer(control, path), edits, path));
  const result = [];
  for (const [path, value] of proposed) {
    if (JSON.stringify(readPointer(control, path)) === JSON.stringify(value))
      continue;
    for (const name of rules.get(path)?.requiredStringMembers ?? []) {
      const member3 = isObject(value) ? value[name] : null;
      if (typeof member3 !== "string" || !member3.trim())
        throw new Error("Style '".concat(path, "' requires '").concat(name, "'."));
    }
    result.push({ path, value });
  }
  return { changes: result, fontReferences: [...fontReferences], ...prepareColorChanges(rules, result, control, colorOptions) };
}
function describeStyleFields(control, fields) {
  const readonly = control.readonly === true || readPointer(control, "/attrs/readonly") === true;
  return fields.map(function(field) {
    return {
      ...field,
      currentValue: readPointer(control, field.path) ?? null,
      availability: field.state === "focus" || field.mode === "readonly" && !readonly || field.mode === "editable" && readonly ? "configurable-inactive" : "effective"
    };
  });
}
var parameters = [
  { Name: "controlId", ClrType: "System.String", Description: "The control ID from the current state.", Optional: false },
  ...["requirement", "target", "mode", "state"].map(function(Name) {
    return {
      Name,
      ClrType: "System.String",
      Description: Name === "requirement" ? "Optional style requirement. Omit to inspect coverage only." : null,
      Optional: true,
      DefaultValue: null
    };
  }),
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/control-styles.js
async function runControlStyles(catalog, raw2, signal) {
  const input2 = exact(raw2, ["control"], ["requirement", "parentType", "target", "mode", "state", "applicationLayout", "proposal"], "controlStyle");
  const control = object(input2.control, "control");
  const controlId = text(control.id, "control.id"), controlType = text(control.type, "control.type");
  const requirement = input2.requirement == null ? null : text(input2.requirement, "requirement");
  const target2 = input2.target == null ? null : text(input2.target, "target");
  const mode = input2.mode == null ? null : text(input2.mode, "mode");
  const state2 = input2.state == null ? null : text(input2.state, "state");
  requireValue(mode == null || mode === "editable" || mode === "readonly", "InvalidStyleMode", "mode");
  const parentType = input2.parentType == null ? null : text(input2.parentType, "parentType");
  const owner = await catalog.resolveInstruction("FormControlAgent", signal);
  const styles = await readNativeControlStyleCatalog({
    async GetAsync(path, scopes, token) {
      return { Content: (await catalog.get(path, scopes, token)).content };
    }
  }, owner.allowedScopes, controlType, target2, mode, state2, signal, parentType);
  styles.fields = fieldsForLayout(control, styles.fields);
  const options = applicationStyleOptions(input2.applicationLayout, styles.fields.some(function(field) {
    return field.typographyPath === field.path;
  }), styles.fields.some(function(field) {
    return field.colorPaths?.length;
  }));
  const fields = bindNativeCustomTypographyOptions(styles.fields, options.fonts);
  const colorOptions = mergeNativeColorOptions(styles.colorOptions, options.colors);
  const task = { controlId, controlType, parentType, requirement, fields: describeStyleFields(control, fields), colorOptions };
  if (requirement === null && input2.proposal === void 0)
    return { status: "Ready", ...task, unavailable: styles.unavailable };
  const snapshot = await catalog.resolveBuilderSnapshot("ControlStyleAgent", signal);
  requireValue(snapshot.resultSchemaJson, "ControlStyleResultSchemaUnavailable", "ControlStyleAgent");
  if (input2.proposal === void 0)
    return {
      status: "AwaitingProposal",
      agentType: snapshot.agentType,
      instructions: snapshot.instructions,
      resultSchema: JSON.parse(snapshot.resultSchemaJson),
      task,
      unavailable: styles.unavailable
    };
  const proposal = object(input2.proposal, "proposal");
  const diagnostics = evaluateEmbeddedSchema(snapshot.resultSchemaJson, proposal);
  if (diagnostics.length)
    return { status: "InvalidProposal", diagnostics };
  requireValue(proposal.controlId === controlId, "ControlStyleTargetMismatch", "proposal.controlId");
  if (proposal.clarification)
    return { status: "Clarification", clarification: proposal.clarification };
  try {
    const changes = prepareNativeControlStyleChanges(control, fields, proposal.changes, parentType, colorOptions);
    const updated = structuredClone(control);
    for (const change of changes)
      formPointerSet(updated, change.path, change.value);
    return { status: "Prepared", control: updated, changedPaths: changes.map(function(change) {
      return change.path;
    }) };
  } catch (error2) {
    if (!(error2 instanceof Error))
      throw error2;
    return { status: "InvalidProposal", reason: error2.message };
  }
}

// dist/runtime/native-expression-context.js
var ns7 = "Akmii.AIBuilder.Engine.Context.";
var string9 = { kind: "string" };
var raw = { kind: "json-element", nullable: true };
var requirementsType3 = { kind: "object", name: ns7 + "WorkflowExpressionAgentRequirements", constructorParameters: true, members: [
  { name: "ExpressionIntent", type: { kind: "json-element" } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
  { name: "InitialDefinition", type: raw, constructorParameter: false }
] };
var requirementsWriteType2 = { ...requirementsType3, members: [...requirementsType3.members, { name: "Operation", type: string9 }, { name: "Scope", type: string9 }] };
var stateType4 = { kind: "object", name: ns7 + "WorkflowExpressionAgentState", members: [
  { name: "Definition", type: raw },
  { name: "IsSubmitted", type: { kind: "boolean" } },
  { name: "LoadedSamples", type: { kind: "array", element: string9 }, defaultValue: [] }
] };

// dist/runtime/native-expression-submit-tool.js
var text4 = { kind: "string" };
var fieldReferenceType = { kind: "object", name: "System.Object", members: ["type", "prop", "label"].map(function(name) {
  return { name, type: text4 };
}) };

// dist/runtime/native-workflow-node-expression-tools.js
var string10 = { kind: "string" };
var continuationType2 = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateExpressionTool+ContinuationState", constructorParameters: true, members: [
  ...["Alias", "Path", "TargetKey", "ExpectedArtifactType", "ChildRunId", "ExpressionMode", "CacheKey"].map(function(name) {
    return { name, type: string10 };
  }),
  { name: "ReplaceExisting", type: { kind: "boolean" } }
] };
var delegateParameters = [
  ...["alias", "path", "task"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: false };
  }),
  { Name: "cacheKey", ClrType: "System.String", Description: null, Optional: true, DefaultValue: null },
  { Name: "replaceExisting", ClrType: "System.Boolean", Description: null, Optional: true, DefaultValue: false },
  { Name: "title", ClrType: "System.String", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];
var applyParameters = [...["alias", "path", "expressionArtifactRunId"].map(function(Name) {
  return { Name, ClrType: "System.String", Description: null, Optional: false };
}), { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }];

// dist/runtime/native-notification-add.js
var emptyReceiver = new NativeJsonElement('{"Identities":[],"ListDefs":[]}');
var parameter = function(Name, ClrType, Description) {
  return { Name, ClrType, Description, Optional: true, ...Name !== "cancellationToken" ? { DefaultValue: null } : {} };
};
var nativeNotificationAddParameters = [
  parameter("rules", "System.Nullable<System.Text.Json.JsonElement>", "Legacy Rules: use Rules.Rules and Rules.Conditions; condition rows belong to add_condition."),
  parameter("receiver", "System.Nullable<System.Text.Json.JsonElement>", "Legacy normal-reminder Receiver. Type 2 requires explicit Identities and empty ListDefs; omit for workflow triggers."),
  parameter("name", "System.String", "Legacy reminder title."),
  parameter("sendType", "System.Nullable<System.Int32>", "Legacy delivery channel."),
  parameter("type", "System.Nullable<System.Int32>", "Legacy trigger type."),
  parameter("from", "System.String", "Legacy sender: empty/default, 0/system default, or an exact MailSetting ID confirmed through get_mail_settings in this execution chain."),
  parameter("subject", "System.String", "Legacy subject expression HTML."),
  parameter("content", "System.String", "Legacy email expression HTML."),
  parameter("status", "System.Nullable<System.Int32>", "Legacy status: 0 disabled, 1 enabled."),
  parameter("categoryId", "System.String", "Reserved workflow mapping ID as the exact decimal string returned by list_add_workflow_mapping; omit for normal reminders."),
  parameter("notification", "System.Nullable<System.Text.Json.JsonElement>", "Preferred native reminder object. Omit ID; do not combine with legacy parameters."),
  parameter("notifications", "System.Nullable<System.Text.Json.JsonElement>", "Complete native reminder objects to create atomically. Omit IDs; each item may be a normal reminder or workflow trigger."),
  parameter("reminders", "System.Nullable<System.Text.Json.JsonElement>", "Compact reminder specs: title/name (optional), type (defaults to 1), subject and content (required for normal reminders), receiver (required for normal reminders), categoryId (reserved workflow mapping ID as a decimal string; omit for normal reminders), and ruleSettings (only the type-specific settings object, not the outer Rules wrapper). The tool generates IDs, default title, Conditions, RunAsUser, and fixed delivery/status properties."),
  parameter("cancellationToken", "System.Threading.CancellationToken", null)
];

// dist/runtime/native-notification-tools.js
var description = function(Name, ClrType, Description, Optional) {
  return { Name, ClrType, Description, Optional, ...Optional && Name !== "cancellationToken" ? { DefaultValue: null } : {} };
};
var nativeNotificationUpdateParameters = [
  description("notificationId", "System.String", "Trusted existing reminder ID.", false),
  description("name", "System.String", "Optional replacement reminder name.", true),
  description("sendType", "System.Nullable<System.Int32>", "Optional replacement delivery channel. Workflow triggers always retain SendType 16.", true),
  description("receiver", "System.Nullable<System.Text.Json.JsonElement>", "Optional complete replacement Receiver object for a normal reminder.", true),
  description("ruleSettings", "System.Nullable<System.Text.Json.JsonElement>", "Optional complete replacement for Rules.Rules. Use ruleSettingsChanges for a partial edit.", true),
  description("from", "System.String", "Optional sender: empty for the default, 0 for the system default, or the exact MailSetting ID confirmed by get_mail_settings in this execution chain. Omit to preserve the existing sender; never pass a name or Connection ID.", true),
  description("status", "System.Nullable<System.Int32>", "Optional replacement status: 0 disabled or 1 enabled.", true),
  description("runAsUser", "System.String", "Workflow triggers only: CreatedBy, ModifiedBy, or the exact InternalName of an identity-picker field in this List.", true),
  description("ruleSettingsChanges", "System.Nullable<System.Text.Json.JsonElement>", "Optional changes to top-level properties in Rules.Rules. Omitted settings are preserved.", true),
  description("cancellationToken", "System.Threading.CancellationToken", null, true)
];
var intentType2 = { kind: "object", name: "System.Object", members: ["expressionMode", "requirement"].map(function(name) {
  return { name, type: { kind: "string" } };
}) };
var nativeNotificationDelegateParameters = [
  description("notificationId", "System.String", null, false),
  description("path", "System.String", null, false),
  description("task", "System.String", "One precise expression-editor requirement.", false),
  description("cancellationToken", "System.Threading.CancellationToken", null, true)
];

// dist/runtime/native-design-plan-baseline-context.js
var invalid = function(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
};
var NativeDesignPlanBaselineContext = class {
  Baselines;
  Primitives;
  static FrameKind = NativeDesignPlanBaselineContextCore.FrameKind;
  constructor(Baselines, Primitives) {
    this.Baselines = Baselines;
    this.Primitives = Primitives;
  }
  async BuildAsync(context2, tree, node, ct) {
    const baseline = await this.Baselines.ResolveAsync(context2, tree, node, ct);
    if (baseline === null)
      return emptyNativeContextScope;
    return this.CreateScope(nativeListObject(node.Contract).Baseline, baseline.Definition);
  }
  CreateScope(reference2, definition) {
    const p = this.Primitives;
    let agentDirectory = null;
    if (nativeListObject(nativeListObject(reference2).ResourceRef).Kind === "akagent") {
      const agent = p.Deserialize(definition, p.AgentType, "context") ?? invalid("The Agent planning baseline is invalid.");
      const id2 = p.FormatInt64Invariant(agent.ID), name = agent.Name, type3 = agent.Type;
      let index = 0;
      const components = Array.from(mapNativeListSequence(agent.Components, function(value) {
        const currentIndex = index++;
        return new NativeAkAgentBaselineComponent("/Components/" + p.FormatCurrentCultureInt32(currentIndex), p.FormatInt64Invariant(nativeListObject(value).ID), value.Name, value.Type, value.SubType);
      }));
      agentDirectory = new NativeAkAgentBaselineDirectory(id2, name, type3, components);
    }
    const objectKey = nativeListObject(reference2.ResourceRef).Id, frame2 = new NativeDesignPlanBaselineFrame(reference2, NativeDesignPlanBaselineContextCore.Members(definition, ""), agentDirectory);
    let scope2 = appendNativeContextFrame(emptyNativeContextScope, createNativeContextFrame(NativeDesignPlanBaselineContextCore.FrameKind, objectKey, { value: frame2, type: p.FrameJsonType }));
    if (nativeListObject(reference2.ResourceRef).Kind === "workflow") {
      const workflow = p.Deserialize(definition, p.WorkflowType, nativeDesignPlanJsonPolicy) ?? invalid("The Workflow planning baseline is invalid.");
      const objectKey2 = workflow.Key, key = workflow.Key, name = workflow.Name, description2 = workflow.Description, type3 = workflow.WorkflowType, variables = nativeListObject(workflow.DefinitionJson).Variables, id2 = workflow.Id;
      const pages = Array.from(mapNativeListSequence(nativeListObject(workflow.DefinitionJson).PageUrls, function(page) {
        return {
          Id: NativeDesignPlanBaselineContextCore.Text(page, "id") ?? invalid("The baseline form ID is missing."),
          Type: NativeDesignPlanBaselineContextCore.Number(page, "type", p),
          Name: NativeDesignPlanBaselineContextCore.Text(page, "name"),
          Title: NativeDesignPlanBaselineContextCore.Text(page, "title") ?? "",
          PageType: NativeDesignPlanBaselineContextCore.Number(page, "pagetype", p)
        };
      }));
      const nodes = Array.from(mapNativeListSequence(nativeListObject(workflow.DefinitionJson).Nodes, function(node) {
        const id3 = NativeDesignPlanBaselineContextCore.Text(node, "id") ?? NativeDesignPlanBaselineContextCore.Text(node, "resourceid") ?? invalid("The baseline node ID is missing.");
        const stencil = node.tryGetProperty("stencil"), type4 = stencil === void 0 ? "" : NativeDesignPlanBaselineContextCore.Text(stencil, "id") ?? "";
        const properties2 = node.tryGetProperty("properties"), name2 = properties2 === void 0 ? null : NativeDesignPlanBaselineContextCore.NodeName(properties2);
        return withNativeWorkflowConnectionEndpoints({ Id: id3, Type: type4, Name: name2, SourceNodeId: null, TargetNodeId: null }, node);
      }));
      const value = {
        Key: key,
        Name: name,
        Description: description2,
        WorkflowType: type3,
        Variables: variables,
        Id: id2,
        Pages: pages,
        Nodes: nodes
      };
      scope2 = appendNativeContextFrame(scope2, createNativeContextFrame("workflow", objectKey2, nativeFormulaWorkflowFrameValue(value)));
    } else if (nativeListObject(reference2.ResourceRef).Kind === "datalist") {
      const list = p.Deserialize(definition, p.ListType, nativeDesignPlanJsonPolicy) ?? invalid("The Data List planning baseline is invalid.");
      scope2 = appendNativeContextFrame(scope2, createNativeListFrame(list));
    }
    return scope2;
  }
};

// dist/runtime/native-workflow-node-formula-tools.js
var string11 = { kind: "string" };
var continuationType3 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateFormulaTool+FormulaContinuationState",
  constructorParameters: true,
  members: ["Alias", "Path", "TargetKey", "ExpectedArtifactType", "ChildRunId", "ExpectedValueType", "CacheKey"].map(function(name) {
    return { name, type: string11 };
  })
};
var delegateParameters2 = [
  ...["alias", "path"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: false };
  }),
  ...["formulaIntent", "task", "formulaDirectSource", "cacheKey", "title", "taskOutcomeConstant"].map(function(Name) {
    return { Name, ClrType: Name === "formulaIntent" || Name === "formulaDirectSource" ? "System.Nullable<System.Text.Json.JsonElement>" : "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];
var applyParameters2 = [...["alias", "path", "formulaArtifactRunId"].map(function(Name) {
  return { Name, ClrType: "System.String", Description: null, Optional: false };
}), { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }];

// dist/runtime/native-workflow-node-property-tools.js
var string12 = { kind: "string" };
var continuationType4 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodePropertyDelegateExpressionTool+ContinuationState",
  constructorParameters: true,
  members: ["RunId", "Path", "Target", "ArtifactType"].map(function(name) {
    return { name, type: string12 };
  })
};

// dist/runtime/native-workflow-designer-context.js
var requirementsType4 = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.WorkflowDesignerChatRequirements", members: [
  ...["Context", "ChatContext"].map(function(name) {
    return { name, type: { kind: "dictionary", value: { kind: "json-element" }, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" }, defaultValue: new NativeJsonDictionary({ kind: "json-element" }) };
  }),
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } }
] };

// dist/runtime/native-workflow-designer-chat-tools.js
var text5 = { kind: "string" };
var strings2 = { kind: "array", element: text5, clrArray: true };
var searchType = { kind: "object", name: "System.Object", members: [
  ...["kinds", "formIDs", "variableGroups"].map(function(name) {
    return { name, type: strings2 };
  }),
  { name: "keyword", type: text5 },
  { name: "fields", type: strings2 },
  ...["match", "sourceID", "targetID"].map(function(name) {
    return { name, type: text5 };
  }),
  { name: "limit", type: { kind: "int32" } },
  { name: "cursor", type: text5 }
] };
function listFieldSearch(context2, keyword, formIDs) {
  if (keyword === null || isBuilderWhitespace(keyword))
    return NativeToolExecutionResult.Reject("invalid_designer_search", "Supply one exact Data List FieldName in keyword.");
  if (!context2)
    return NativeToolExecutionResult.Reject("invalid_designer_search", "Data List field lookup is available for List Forms, Public Forms and List Workflow forms.");
  const { owner, scope: scope2 } = context2;
  if (owner.kind === "form") {
    if (formIDs !== null && (formIDs.length !== 1 || formIDs[0] !== owner.formId))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Use the current form ID for Data List field lookup.");
    formIDs = [owner.formId];
  } else {
    const frame2 = scope2.Frames.find(function(item) {
      return item.Kind === "workflow";
    });
    const workflow = frame2 && readNativeFormulaWorkflowFrame(frame2);
    if (workflow?.WorkflowType !== 1 || !formIDs?.length || formIDs.some(function(id2) {
      return !workflow.Pages.some(function(page) {
        return page.Id === id2;
      });
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Use formIDs from the current List Workflow's pages.");
  }
  const frames = scope2.Frames.filter(function(frame2) {
    return frame2.Kind === "datalist";
  });
  const data3 = frames.length === 1 ? frames[0]?.Data : null;
  const fields = data3?.valueKind === "Object" ? data3.tryGetProperty("fields") : void 0;
  const matches = fields?.valueKind === "Array" ? [...fields.enumerateArray()].filter(function(field) {
    const name = field.valueKind === "Object" ? field.tryGetProperty("FieldName") : void 0;
    return name?.valueKind === "String" && name.getString() === keyword;
  }) : [];
  if (matches.length !== 1)
    return NativeToolExecutionResult.Reject("designer_list_field_mapping_missing", "The current datalist frame must contain a unique mapping for FieldName '".concat(keyword, "'."));
  if (owner.kind === "form")
    return { formIDs, keyword };
  const internalName = matches[0].tryGetProperty("InternalName");
  const binding = internalName?.valueKind === "String" ? internalName.getString() : null;
  if (binding === null || isBuilderWhitespace(binding))
    return NativeToolExecutionResult.Reject("designer_list_field_mapping_missing", "The current datalist frame is missing InternalName for FieldName '".concat(keyword, "'."));
  return { formIDs, keyword: "____customListFields_" + binding };
}
var searchNativeDesignerObjects = createNativeDesignerSearchHandler(false);
function createNativeDesignerSearchHandler(includeControlCapabilities, getFieldContext) {
  return function search(kinds2 = null, formIDs = null, variableGroups2 = null, keyword = null, fields = null, match = "contains", sourceID = null, targetID = null, limit = 50, cursor = null, resolveListFieldBinding = false) {
    if (fields?.some(function(field) {
      return !["id", "label", "nv_label", "type", "name", "binding", "title", "variableGroup"].includes(field);
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "fields must contain searchable object property names such as binding. Supply one search value in keyword.");
    if (!["contains", "exact"].includes(match) || limit < 1 || limit > 100 || kinds2?.some(function(kind) {
      return !["dataReport", "form", "control", "flow", "node", "sequenceFlow", "variable"].includes(kind);
    }) || variableGroups2?.some(function(group) {
      return !["basic", "listref", "tempVars", "filter"].includes(group);
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Search filters or pagination are invalid.");
    let value = { kinds: kinds2, formIDs, variableGroups: variableGroups2, keyword, fields, match, sourceID, targetID, limit, cursor };
    if (resolveListFieldBinding) {
      const resolved = listFieldSearch(getFieldContext?.(), keyword, formIDs);
      if (resolved instanceof NativeToolExecutionResult)
        return resolved;
      value = {
        ...resolved,
        kinds: ["control"],
        fields: ["binding"],
        match: "exact",
        limit,
        cursor,
        variableGroups: null,
        sourceID: null,
        targetID: null
      };
    }
    const args = new NativeJsonElement(serializeNativeJson(value, searchType, "wire"));
    const state2 = includeControlCapabilities && (!value.kinds?.length || value.kinds.includes("control")) ? new NativeJsonElement("{}") : null;
    return new NativeToolExecutionResult(null, new NativeDesignerClientToolInvocation("searchDesignerObjects", args, state2), NativeToolExecutionStatus.AwaitingExternalJob);
  };
}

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
export { SCOPED_REPORT_LIFECYCLE_INPUTS, AGENT_RUNTIME_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMANDS, AGENT_RUNTIME_COMMANDS, join21, BusinessComponentCliAdapter, businessComponentMcpCall, assertAgentRunPublication, AgentRuntimeCliAdapter, agentRunMcpCall, executeScopedReportLifecycle, composeDashboardLayout, runControlStyles, resolve9, relative3, randomUUID23, fileURLToPath, readFile3, workflowFormDiagnostic, pathToFileURL };
