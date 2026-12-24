import "./main-part5.js";
import { deepFreeze, requireValue, isNativeHost, permissionToolNames, native_document_library_generated_default, DOCUMENT_MCP_CONTRACT_HASHES, native_form_generated_default, exact, object, parseMcpBody, decodeUatMetadataReadV2, decodeFormUpdateLayout, decodeUatView, assertJson, canonicalJson, decodeFieldsReads, encodeFields, candidate, sha256, text, UAT_VIEW_CONTRACT, encodeBasicList, PROTOCOL_VERSION, SDK_VERSION, view_create_source_generated_default, matchesMcpEndpoint, int64, registeredTool, WORKFLOW_LIFECYCLE_TOOLS, pinnedTool, isAkAgentKind, checkComponentPermissionExecutionTarget, checkAkAgentExecutionTarget, checkDashboardExecutionTarget, checkDataReportParentExecutionTarget, checkRealSourceFormReportExecutionTarget, checkFormReportExecutionTarget, checkListWorkflowExecutionTarget, checkWorkflowExecutionTarget, checkAppExecutionTarget, normalizedScopes, scopeAllows, objectPlanId, compileJsonSchema, readJsonPointer, readNativeFilterCheckpointMetadata, isBuilderWhitespace, nativeFilterEffectiveType, nativeFilterAllowedOperators, NativeFilterClarificationError, requireNativeFilterMetadataValue, requireNativeFilterMetadataSequence, NativeFilterHostException, nativeFilterExceptionType, nativeFilterExceptionMessage, routeNativeFilterTarget, collectNativeFilterFormulaExpressions, collectNativeFilterFormulaFunctions, NativeJsonValueError, serializeNativeJson, nativeDataListMetadataJsonTypes, NativeFilterNullReferenceError, NativeJsonElement, normalizeNativeFilterCurrentElement, nativeFilterSourceFields, nativeFilterScopeFields, readNativeFilterTrustedControlFields, ordinalIgnoreCaseKey, containsNativeFilterFormulaRequirement, nativeFilterFieldContractJsonType, nativeChildAgentRequest, nativeFilterJsonOptions, normalizeNativeFilterPlanRequirement, deserializeNativeJson, nativeFilterInputJsonType, nativeFilterPlanJsonType, readNativeFilterConfigureState, readNativeFilterPlanArtifact, normalizeNativeLookupFilterFields, applyNativeFilterRawSchema, resolveNativeFilterMetadata, validateNativeFilterOutputRawSchema, nativeLayoutResources, prepareViewLayoutUpdate, checkViewPrepareInput, compileViewFilterSchema, buildViewFilter, encodeNativeViewFilterDateRights, withNativeFilterDateSource, validateViewFilter, finishViewFilter, resolveJsonProperty, ProtocolError, checkViewCreateInput, buildViewCreate, finishViewCreate } from "./main-part0.js";
import { registration_generated_default } from "./main-part4.js";
import { COMPONENT_PERMISSION_BINDING, componentPermissionToolHash, isAkAgentSaveBinding, AKAGENT_SAVE_BINDINGS, akAgentObjectId, akAgentSaveToolHash, isAkAgentBinding, AKAGENT_EXECUTION_BINDINGS, DASHBOARD_SAVE_BINDING, productionViewToolHashes, contentHash, bytesHash, componentPermissionExecutionArguments, akAgentExecutionBinding, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput, isNativeDashboardSaveInput, productionListObjectWriteHash, validateResult, validateAkAgentSaveResponse, validateDashboardSaveResponse, isComponentPermissionInput, validateComponentPermissionResult, validateAkAgentSaveResult, validateAkAgentResult, validateDashboardSaveResult, validatePermissionReadbackAction, validateComponentPermissionResponse, validateAkAgentSimulationResponse, resourceDigest, ExecutionObservation } from "./main-part1.js";
import { basic_list_execution_generated_default, native_basic_list_generated_default, DASHBOARD_EXECUTION_BINDING, dashboardSaveToolHash, DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING, dataReportSaveToolHash, FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportSaveToolHash, SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, scheduledWorkflowSaveToolHash, dashboardExecutionBinding, dashboardExecutionArguments, dataReportExecutionBinding, dataReportExecutionArguments, isNativeFormReportDraftInput, formReportNativeBinding, formReportDraftExecutionArguments, anyFormReportExecutionArguments, isNativeDataReportDraftInput, isFormReportNativeBinding, validateDataReportDraftResult, validateDataReportDraftResponse, validateFormReportDraftResult, validateFormReportDraftResponse, isNativeScheduledDraftInput, validateScheduledDraftResult, validateScheduledDraftSaveResponse, validateFormReportResult, validateDashboardResult, validateDataReportResult, validateFormReportSimulationResponse, validateDataReportSimulationResponse, validateDashboardSimulationResponse, openCurrentResourceAuthority, readWorkflowResource } from "./main-part2.js";
import { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash, WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveToolHash, APP_EXECUTION_BINDING, appToolHash, native_fields_generated_default, native_view_generated_default, listWorkflowExecutionArguments, workflowExecutionBinding, workflowExecutionArguments, appExecutionArguments, isNativeWorkflowExecutionInput, validateNativeWorkflowResult, validateWorkflowSaveResponse, validateAppResult, validateWorkflowResult, validateListWorkflowResult, isWorkflowStoreBinding, validateWorkflowSimulationObservation, validateListWorkflowSaveResponse } from "./main-part3.js";
import { native_public_form_generated_default, native_notification_generated_default } from "./main-part5.js";


// dist/runtime/registry.js
deepFreeze(registration_generated_default);
var units = new Map(registration_generated_default.units.map((unit) => [unit.objectId, unit]));
var operations = new Map(registration_generated_default.operations.map((action) => [`${action.objectId}/${action.operation}`, action]));
function capability(objectId, operation4, host, environment = "uat") {
  requireValue(environment === "uat" || environment === "production", "HistoricalEnvironmentNotExecutable", "environment");
  requireValue(["codex", "claude", "workbuddy", "product"].includes(host), "UnknownHost", "host");
  const unit = units.get(objectId);
  const action = operations.get(`${objectId}/${operation4}`);
  requireValue(unit && action, "OperationOutsideScope", `${objectId}/${operation4}`);
  const extension = ["Knowledge", "CustomService", "ServicePortal"].includes(unit.domain);
  const fieldsUpdate = ["list.fields", "document.fields"].includes(objectId) && operation4 !== "create" && operation4 !== "read";
  const scope2 = operation4 === "delete" ? "disabled-delete" : extension ? "design-only" : fieldsUpdate ? "fields-add-only" : ["outside-builder-scope", "outside-object-builder-flow", "runtime-only", "not-in-first-scope", "not-supported", "not-planned", "not-required"].includes(action.interfaceStatus) ? "not-provided" : "planned";
  return deepFreeze({
    ...unit,
    ...action,
    host,
    environment,
    objectKind: objectId,
    scope: scope2,
    ...registration_generated_default.initialImplementationState,
    implementationStatus: "planned",
    executionEnabled: false,
    remoteGuarantees: { conditionalWrite: "unsupported", serverDeduplication: "unsupported", operationResultQuery: "absent" }
  });
}
function checkBinding(binding) {
  requireValue(["uat", "production"].includes(binding.environment), "InvalidEnvironment", "binding.environment");
  if (binding.adapterBinding === COMPONENT_PERMISSION_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "component.permissions" && binding.contractHash === componentPermissionToolHash && (binding.operation === "update" && binding.toolName === permissionToolNames.apply || binding.operation === "read" && binding.toolName === permissionToolNames.get), "PermissionBindingMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === basic_list_execution_generated_default.adapterBinding) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.info" && binding.operation === "create" && binding.toolName === "appbuilder_list_write" && binding.contractHash === native_basic_list_generated_default.tools.appbuilder_list_write.declarationHash, "ContractMismatch", "list.binding");
    return;
  }
  if (isAkAgentSaveBinding(binding.adapterBinding)) {
    const kind = binding.adapterBinding === AKAGENT_SAVE_BINDINGS.AIAgent ? "AIAgent" : "Copilot";
    requireValue(isNativeHost(binding.host) && binding.objectId === akAgentObjectId(kind) && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_component_save" && binding.contractHash === akAgentSaveToolHash, "ContractMismatch", "akAgent.nativeBinding");
    return;
  }
  if (isAkAgentBinding(binding.adapterBinding)) {
    const kind = binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS.AIAgent ? "AIAgent" : "Copilot";
    requireValue(isNativeHost(binding.host) && binding.objectId === akAgentObjectId(kind) && binding.operation === "update" && binding.toolName === "appbuilder_component_save" && binding.contractHash === akAgentSaveToolHash, "ContractMismatch", "akAgent.binding");
    return;
  }
  if ([DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(binding.adapterBinding)) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "dashboard.page" && (binding.operation === "update" || binding.adapterBinding === DASHBOARD_SAVE_BINDING && binding.operation === "create") && binding.toolName === "appbuilder_component_save" && binding.contractHash === dashboardSaveToolHash, "ContractMismatch", "dashboard.binding");
    return;
  }
  if ([DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "report.data" && (binding.operation === "update" || [DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding) && binding.operation === "create") && binding.toolName === "appbuilder_component_save" && binding.contractHash === dataReportSaveToolHash, "ContractMismatch", "dataReport.binding");
    return;
  }
  if (binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || binding.adapterBinding === FORM_REPORT_DRAFT_BINDING || binding.adapterBinding === FORM_REPORT_STATUS_REPAIR_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "report.form" && (binding.operation === "update" || binding.operation === "create" && [REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) && binding.toolName === "appbuilder_component_save" && binding.contractHash === formReportSaveToolHash, "ContractMismatch", "report.binding");
    return;
  }
  if (binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "workflow.scheduled" && (binding.operation === "update" || binding.operation === "create" && [SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(binding.adapterBinding)) && binding.toolName === "appbuilder_component_save" && binding.contractHash === scheduledWorkflowSaveToolHash, "ContractMismatch", "scheduled.binding");
    return;
  }
  if (binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.workflow-bundle" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === listWorkflowSaveToolHash, "ContractMismatch", "bundle.binding");
    return;
  }
  if (binding.adapterBinding === WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
    requireValue(isNativeHost(binding.host) && binding.objectId === "workflow.approval" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_component_save" && binding.contractHash === workflowSaveToolHash, "ContractMismatch", "workflow.binding");
    return;
  }
  if (binding.adapterBinding === APP_EXECUTION_BINDING) {
    requireValue(isNativeHost(binding.host) && ["create", "update"].includes(binding.operation) && (binding.objectId === "app.info" ? binding.toolName === "appbuilder_application_save" : ["app.group", "app.metadata", "app.tag", "app.theme"].includes(binding.objectId) && binding.operation === "update" && binding.toolName === "appbuilder_resource_save") && binding.contractHash === appToolHash(binding.toolName), "ContractMismatch", "app.binding");
    return;
  }
  const entry = capability(binding.objectId, binding.operation, binding.host, binding.environment);
  const action = entry.selectedAction;
  if (binding.adapterBinding === native_document_library_generated_default.adapterBinding) {
    const tools = {
      "document.info": "appbuilder_list_write",
      "document.fields": "appbuilder_list_fields_write",
      "document.view": "appbuilder_list_object_write",
      "document.form": "appbuilder_list_object_write",
      "document.notification": "appbuilder_list_object_write"
    };
    const selected2 = native_document_library_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && tools[binding.objectId] === binding.toolName && ["create", "update"].includes(binding.operation) && selected2 && (binding.contractHash === selected2.declarationHash || binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[binding.toolName]) && (binding.objectId !== "document.fields" || binding.operation === "create") && (binding.objectId !== "document.notification" || binding.operation === "create") && (!["document.view", "document.form"].includes(binding.objectId) || binding.operation === "update"), "ContractMismatch", "document.binding");
    return;
  }
  if (binding.adapterBinding === native_public_form_generated_default.adapterBinding) {
    const read3 = binding.operation === "read" && binding.toolName === "appbuilder_list_object_get";
    const write = ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const selected2 = native_public_form_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.public-form" && (read3 || write) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_notification_generated_default.adapterBinding) {
    const read3 = binding.operation === "read" && binding.toolName === "appbuilder_list_object_get";
    const write = ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const selected2 = native_notification_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.notification" && (read3 || write) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_form_generated_default.adapterBinding) {
    const form = binding.objectId === "list.form" && ["create", "update"].includes(binding.operation) && binding.toolName === "appbuilder_list_object_write";
    const display = binding.objectId === "list.form-display" && binding.operation === "update" && binding.toolName === "appbuilder_list_write";
    const selected2 = native_form_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && (form || display) && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  if (binding.adapterBinding === native_fields_generated_default.adapterBinding) {
    const selected2 = native_fields_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.fields" && binding.operation === "create" && selected2 && binding.contractHash === selected2.declarationHash, "ContractMismatch", "binding");
    return;
  }
  requireValue(action.mcpTools.includes(binding.toolName), "UnregisteredTool", "binding.toolName");
  if (binding.adapterBinding === native_view_generated_default.adapterBinding) {
    const selected2 = native_view_generated_default.tools[binding.toolName];
    requireValue(isNativeHost(binding.host) && binding.objectId === "list.view" && ["create", "update", "read"].includes(binding.operation) && selected2 && binding.contractHash === (binding.environment === "production" ? productionViewToolHashes[binding.toolName] : selected2.declarationHash), "ContractMismatch", "binding.contractHash");
    return;
  }
  const contract3 = registration_generated_default.contractIndex.tools[binding.toolName];
  requireValue(contract3 && binding.contractHash === contract3.safeContentHash, "ContractMismatch", "binding.contractHash");
}

// dist/runtime/managed-update.js
import { randomUUID as randomUUID2 } from "node:crypto";
import { join as join4 } from "node:path";

// dist/runtime/step-file.js
import { constants as constants2 } from "node:fs";
import { link, lstat as lstat4, mkdir, open as open2, readdir as readdir2, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { dirname, join as join3, resolve as resolve3 } from "node:path";

// dist/runtime/basic-list-create-readback.js
var LIST_FIELDS_ABSENT = "ListFieldsAbsentOnReadback";
function listDefaultReadbackCalls(step, target2) {
  const { applicationId, listId, objectId } = target2;
  const metadata2 = { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } };
  if (step === "display")
    return { metadata: metadata2 };
  const kind = step === "default-form" ? "Form" : "View";
  return { metadata: metadata2, layout: { toolName: "appbuilder_list_object_get", arguments: { applicationId, listId, kind, objectId } } };
}
function listDefaultStep(request) {
  const { input: input2 } = request.candidate;
  const { binding } = request;
  requireValue(input2.target.listType === 1, "ListDefaultReadbackOutsideScope", "listType");
  if (input2.objectKind === "Form" && input2.operation === "Create" && binding.adapterBinding === native_form_generated_default.adapterBinding && binding.objectId === "list.form" && binding.toolName === "appbuilder_list_object_write")
    return "default-form";
  if (input2.objectKind === "View" && input2.operation === "Create" && binding.objectId === "list.view" && binding.adapterBinding === native_view_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write")
    return "default-view";
  requireValue(input2.objectKind === "FormDisplay" && input2.operation === "Update" && binding.adapterBinding === native_form_generated_default.adapterBinding && binding.objectId === "list.form-display" && binding.toolName === "appbuilder_list_write", "ListDefaultReadbackOutsideScope", "request");
  return "display";
}
function defaultReadData(observed, call) {
  exact(observed, ["toolName", "arguments", "response"], [], "listDefaultReadback");
  requireValue(observed.toolName === call.toolName && equal3(observed.arguments, call.arguments), "ListDefaultReadbackCallMismatch", call.toolName);
  const body = object(parseMcpBody(observed.response), "response");
  requireValue(body.Status === 0, "ListDefaultReadbackUnavailable", call.toolName);
  return object(body.Data, "Data");
}
function normalizedLayoutValue(key2, value) {
  if (["LayoutView", "Ext1", "Ext2"].includes(key2) && typeof value === "string")
    return JSON.parse(value);
  if (key2 === "LayoutInResources" && Array.isArray(value))
    return value.map((entry) => {
      const resource = object(entry, key2);
      return { ...resource, Resource: typeof resource.Resource === "string" ? JSON.parse(resource.Resource) : resource.Resource };
    });
  return value;
}
function listDefaultReadbackResult(request, reads) {
  const step = listDefaultStep(request);
  const target2 = request.candidate.input.target;
  const calls = listDefaultReadbackCalls(step, target2);
  exact(reads, calls.layout ? ["metadata", "layout"] : ["metadata"], [], "listDefaultReadback");
  const metadata2 = defaultReadData(reads.metadata, calls.metadata);
  const owner = decodeUatMetadataReadV2(metadata2, target2);
  requireValue(!owner.readOnly, "ListDefaultReadbackUnavailable", "metadata");
  const args = object(request.arguments, "arguments"), input2 = object(args.input, "input");
  requireValue(args.applicationId === target2.applicationId && args.listId === target2.listId, "ListDefaultReadbackMismatch", "request owner");
  const kind = step === "display" ? "List" : step === "default-form" ? "Form" : "View";
  if (!calls.layout) {
    const expected = object(input2.Metadata, "Metadata").LayoutView;
    requireValue(input2.Mode === "Update" && target2.objectId === target2.listId && typeof metadata2.LayoutView === "string" && equal3(normalizedLayoutValue("LayoutView", metadata2.LayoutView), normalizedLayoutValue("LayoutView", expected)), "ListDefaultReadbackMismatch", "Display.LayoutView");
  } else {
    const expected = object(object(input2.Definition, "Definition").Layout, "Layout");
    requireValue(args.kind === kind && input2.Mode === "Create" && input2.ObjectId === target2.objectId && (kind === "Form" || expected.IsDefault === true), "ListDefaultReadbackMismatch", "request");
    const items2 = object(metadata2.ObjectIndex, "ObjectIndex").Items;
    requireValue(Array.isArray(items2) && items2.filter((value) => {
      const item = object(value, "ObjectIndex.Item");
      return item.ObjectID === target2.objectId && item.Kind === kind && item.Type === expected.Type && (kind === "Form" || item.IsDefault === true);
    }).length === 1, "ListDefaultReadbackMismatch", "ObjectIndex");
    const layout = defaultReadData(reads.layout, calls.layout).Layout;
    if (kind === "Form")
      decodeFormUpdateLayout(layout, target2);
    else
      decodeUatView(layout, target2);
    const actual = object(layout, "Layout");
    for (const [key2, value] of Object.entries(expected)) {
      const observed = kind === "Form" && key2 === "LayoutView" ? actual[key2] ?? null : actual[key2];
      requireValue(observed !== void 0 && equal3(normalizedLayoutValue(key2, observed), normalizedLayoutValue(key2, value)), "ListDefaultReadbackMismatch", key2);
    }
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: target2.listId, Kind: kind, ObjectIds: [target2.objectId], Deleted: false }
  };
}
function listFieldsReadbackCalls(applicationId, listId) {
  return {
    metadata: { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } },
    fields: { toolName: "data_fields_get", arguments: { input: { TargetType: "List", ListScope: "Flowcraft", ListID: listId } } }
  };
}
function basicListCreateReadbackCalls(applicationId, listId) {
  return {
    metadata: { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } },
    info: { toolName: "lists_get", arguments: { listID: listId, listScope: "Flowcraft" } }
  };
}
function equal3(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
}
function basicListCreateReadbackResult(request, reads) {
  const input2 = request.candidate.input;
  requireValue(input2.objectKind === "BasicList" && input2.operation === "Create" && request.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding, "ListCreateReadbackOutsideScope", "request");
  const { applicationId, listId } = input2.target;
  const definition = input2.definition;
  exact(reads, ["metadata", "info"], [], "listCreateReadback");
  const calls = basicListCreateReadbackCalls(applicationId, listId);
  for (const key2 of ["metadata", "info"]) {
    const read3 = reads[key2];
    exact(read3, ["toolName", "arguments", "response"], [], key2);
    requireValue(read3.toolName === calls[key2].toolName && equal3(read3.arguments, calls[key2].arguments), "ListCreateReadbackCallMismatch", key2);
  }
  const metadata2 = object(parseMcpBody(reads.metadata.response), "metadata");
  const info = object(parseMcpBody(reads.info.response), "info");
  requireValue(metadata2.Status === 0 && info.Status === 0, "ListCreateReadbackUnavailable", "Status");
  const data3 = object(info.Data, "info.Data");
  const decoded = decodeUatMetadataReadV2(metadata2.Data, { applicationId, listId });
  requireValue(!decoded.readOnly && object(metadata2.Data, "metadata.Data").Title === definition.Title && data3.ListID === listId && data3.Type === 1 && data3.Title === definition.Title && (data3.Description === definition.Description || data3.Description === null && definition.Description === ""), "ListCreateReadbackMismatch", "list");
  const field = decoded.definitions.find((row) => row.Definition.FieldID === decoded.listFields[0]?.fieldId)?.Definition;
  const expected = definition.Fields?.[0];
  requireValue(decoded.listFields.length === 1 && field?.FieldName === "Title" && field.IsSystem === true && field.Type === "input" && field.DisplayName === (expected?.DisplayName ?? "Title"), "ListCreateReadbackMismatch", "Title");
  if (expected) {
    const rules = object(typeof field.Rules === "string" && field.Rules ? JSON.parse(field.Rules) : {}, "Title.Rules");
    const expectedRules = object(expected.Rules, "expected.Title.Rules");
    requireValue(field.FieldID === expected.FieldID && field.InternalName === expected.InternalName && rules.placeholder === expectedRules.placeholder && (rules.required ?? false) === (expectedRules.required ?? false), "ListCreateReadbackMismatch", "Title.Options");
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: listId, Kind: "List", ObjectIds: [listId], Deleted: false }
  };
}
function listFieldsReadbackResult(request, reads) {
  return verifyListFieldsReadback(request, reads, false);
}
function verifyListFieldsReadback(request, reads, persisted) {
  const { input: input2 } = request.candidate;
  requireValue(input2.objectKind === "Fields" && input2.operation === "Create" && input2.target.listType === 1 && request.binding.adapterBinding === native_fields_generated_default.adapterBinding && request.binding.toolName === "appbuilder_list_fields_write", "ListFieldsReadbackOutsideScope", "request");
  const { applicationId, listId } = input2.target;
  const calls = listFieldsReadbackCalls(applicationId, listId);
  exact(reads, ["metadata", "fields"], [], "listFieldsReadback");
  const fieldsCall = persisted && reads.fields?.toolName === "lists_fields_get" ? { toolName: "lists_fields_get", arguments: { listID: listId, listScope: "Flowcraft" } } : calls.fields;
  for (const key2 of ["metadata", "fields"]) {
    const read3 = reads[key2];
    exact(read3, ["toolName", "arguments", "response"], [], key2);
    const call = key2 === "fields" ? fieldsCall : calls.metadata;
    requireValue(read3.toolName === call.toolName && equal3(read3.arguments, call.arguments), "ListFieldsReadbackCallMismatch", key2);
  }
  const observed = decodeFieldsReads(reads.metadata.response, reads.fields.response, input2.target).definitions.map((value) => object(value, "field"));
  const fieldsResponse = object(parseMcpBody(reads.fields.response), "fieldsResponse");
  requireValue(fieldsResponse.TotalCount === void 0 || fieldsResponse.TotalCount === observed.length, "ListFieldsReadbackUnavailable", "TotalCount");
  const args = object(encodeFields(input2.definition.Upserts, input2.target), "arguments");
  requireValue(equal3(args, request.arguments), "ListFieldsReadbackMismatch", "arguments");
  const upserts = object(object(args.input, "input").Fields, "Fields").Upserts;
  const ids = input2.definition.Upserts.map((field) => field.FieldID);
  const names = ["FieldName", "InternalName", "DisplayName"];
  if (upserts.every((expected) => !observed.some((actual) => actual.FieldID === expected.FieldID || names.some((key2) => String(actual[key2]).toLowerCase() === String(expected[key2]).toLowerCase())))) {
    const context2 = input2.resources.find((resource) => resource.relativePath === "defaults/datalist/field/fixed-read.json");
    requireValue(context2, "ListFieldsReadbackUnavailable", "baseline");
    const baseline = object(object(JSON.parse(context2.content), "fixed-read").baseline, "baseline").definitions;
    const observedIds = new Set(observed.map((field) => field.FieldID));
    requireValue(Array.isArray(baseline) && baseline.every((field) => observedIds.has(object(field, "baseline field").FieldID)), "ListFieldsReadbackUnavailable", "baseline");
    return {
      status: "Failed",
      partialReceipts: [],
      error: { code: LIST_FIELDS_ABSENT, paths: [], source: "Host", disposition: "none" }
    };
  }
  for (const expected of upserts) {
    const matches = observed.filter((value) => value.FieldID === expected.FieldID);
    const actual = matches[0];
    requireValue(matches.length === 1 && actual, "ListFieldsReadbackMismatch", "FieldID");
    for (const [key2, value] of Object.entries(expected)) {
      if (key2 === "DefaultValue" && value === null && !Object.hasOwn(actual, key2))
        continue;
      requireValue(Object.hasOwn(actual, key2), "ListFieldsReadbackMismatch", key2);
      if (key2 === "Rules") {
        requireValue(typeof actual.Rules === "string" && typeof value === "string" && equal3(JSON.parse(actual.Rules), JSON.parse(value)), "ListFieldsReadbackMismatch", key2);
      } else {
        requireValue(equal3(actual[key2], value), "ListFieldsReadbackMismatch", key2);
      }
    }
  }
  return {
    status: "Succeeded",
    actualStatus: 0,
    partialReceipts: [],
    receipt: { kind: "McpList", source: "VerifiedReadback", ListId: listId, Kind: "Fields", ObjectIds: ids, Deleted: false }
  };
}
function validateListWriteReadback(request, result, reads, fields, defaults, noWrite, persisted = false) {
  const reconciled = result.receipt?.kind === "McpList" && result.receipt.source === "VerifiedReadback";
  const absent = fields !== void 0 && result.error?.code === LIST_FIELDS_ABSENT && result.status === "Failed";
  requireValue(noWrite?.source === "VerifiedReadback" === absent && (!absent || noWrite?.code === LIST_FIELDS_ABSENT), "ListFieldsReadbackEvidenceMismatch", "noWrite");
  requireValue([reads, fields, defaults].filter((value) => value !== void 0).length === Number(reconciled || absent) && !result.partialReceipts.some((receipt) => receipt.kind === "McpList" && receipt.source === "VerifiedReadback"), "ListCreateReadbackEvidenceMismatch", "outcome");
  if (reads !== void 0)
    requireValue(request && equal3(result, basicListCreateReadbackResult(request, reads)), "ListCreateReadbackEvidenceMismatch", "outcome");
  if (fields !== void 0)
    requireValue(request && equal3(result, verifyListFieldsReadback(request, fields, persisted)), "ListFieldsReadbackEvidenceMismatch", "outcome");
  if (defaults !== void 0)
    requireValue(request && equal3(result, listDefaultReadbackResult(request, defaults)), "ListDefaultReadbackEvidenceMismatch", "outcome");
}

// dist/contracts/uat-view-revision.generated.js
var uat_view_revision_generated_default = { "version": "20261106T023559Z", "endpoint": "disabled:test-endpoint", "snapshotHash": "90e0a0e2ac0123ec21dc119ad4beccc8dab05609b6c5847d2a7c3bae0da87fc6", "sourcePath": "docs/plugins/shared-builder/Mcp-view-contract.uat.20261106.json", "adapterBinding": "t10-uat-view-revision:90e0a0e2ac0123ec21dc119ad4beccc8dab05609b6c5847d2a7c3bae0da87fc6", "metadataVersion": "2.0", "operations": { "create": { "operationHash": "584550d6183558c163b7c09cdab726e2f23fd4783302482cb641dd7d67b04799", "rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "update": { "operationHash": "217dcd83c566f55822a0a25a4bb1fc8d49765a9f2f383d3a30e630977332628f", "rules": "input.Definition.Layout must match listId and ObjectId (LayoutID). Form Type must be 1; View Type must not be 1. Update replaces the complete layout including its permissions. Setting a default View retires the previous default. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." } } };

// dist/runtime/protocol.js
function json16(value) {
  assertJson(value);
  return value;
}
function checkedCandidate(value) {
  const record3 = exact(value, ["kind", "input"], ["baselineEvidence"], "candidate");
  requireValue(record3.kind === "Candidate", "WrongMessageKind", "candidate.kind");
  const result = candidate(record3.input);
  if (result.input.baseline) {
    const evidence = exact(record3.baselineEvidence, ["source", "contentHash", "complete"], [], "baselineEvidence");
    requireValue(["HostRead", "McpRead"].includes(String(evidence.source)) && evidence.complete === true, "UntrustedBaseline", "baselineEvidence");
    requireValue(contentHash(json16(result.input.baseline)) === sha256(evidence.contentHash), "BaselineHashMismatch", "baseline");
  } else
    requireValue(record3.baselineEvidence === void 0, "UnexpectedBaselineEvidence", "baselineEvidence");
  for (const resource of result.input.resources)
    requireValue(bytesHash(resource.content) === resource.contentHash, "ResourceHashMismatch", resource.relativePath);
  return deepFreeze({ ...result, ...record3.baselineEvidence ? { baselineEvidence: structuredClone(record3.baselineEvidence) } : {} });
}
function checkedBinding(value) {
  const binding = exact(value, ["environment", "host", "objectId", "operation", "toolName", "contractHash", "adapterBinding"], [], "binding");
  for (const key2 of ["objectId", "operation", "toolName", "adapterBinding"])
    text(binding[key2], `binding.${key2}`);
  sha256(binding.contractHash);
  checkBinding(binding);
  return binding;
}
function checkedValidation(value, input2, argumentsValue) {
  const record3 = exact(value, ["candidateHash", "encodedArgumentsHash", "schemaHash", "policy", "checkedPaths"], [], "validation");
  sha256(record3.schemaHash);
  requireValue(record3.candidateHash === contentHash(json16(input2)), "StaleValidation", "validation.candidateHash");
  requireValue(record3.encodedArgumentsHash === contentHash(argumentsValue), "StaleCodecValidation", "validation.encodedArgumentsHash");
  requireValue(["ProductStrict", "ProductChangeScopedCompatibility"].includes(String(record3.policy)), "InvalidValidationPolicy", "validation.policy");
  requireValue(Array.isArray(record3.checkedPaths) && record3.checkedPaths.every((p) => typeof p === "string"), "InvalidPaths", "validation.checkedPaths");
  requireValue(input2.input.changedPaths.every((p) => record3.checkedPaths.some((c) => p === c || p.startsWith(c + "/"))), "MissingChangeValidation", "validation.checkedPaths");
  return record3;
}
function fixRequest(input2) {
  exact(input2, ["candidate", "validation", "binding", "arguments", "resourceSnapshotHash"], [], "fixed");
  const fixedCandidate = checkedCandidate(input2.candidate);
  const binding = checkedBinding(input2.binding);
  const args = json16(input2.arguments);
  if (fixedCandidate.input.objectKind === "ComponentPermissions") {
    requireValue(binding.adapterBinding === COMPONENT_PERMISSION_BINDING && binding.objectId === "component.permissions" && binding.operation === "update" && binding.contractHash === componentPermissionToolHash && canonicalJson(args) === canonicalJson(componentPermissionExecutionArguments(fixedCandidate.input)), "PermissionFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === componentPermissionToolHash && input2.validation.policy === "ProductChangeScopedCompatibility" && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "PermissionValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "AIAgent" || fixedCandidate.input.objectKind === "Copilot") {
    const kind = fixedCandidate.input.objectKind;
    requireValue(binding.adapterBinding === akAgentExecutionBinding(fixedCandidate.input) && binding.objectId === akAgentObjectId(kind) && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(anyAkAgentExecutionArguments(fixedCandidate.input)), "AkAgentFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (isNativeAkAgentSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "AkAgentValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "Dashboard") {
    requireValue(binding.adapterBinding === dashboardExecutionBinding(fixedCandidate.input) && binding.objectId === "dashboard.page" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(dashboardExecutionArguments(fixedCandidate.input)), "DashboardFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (isNativeDashboardSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "DashboardValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "DataReport") {
    requireValue(binding.adapterBinding === dataReportExecutionBinding(fixedCandidate.input) && binding.objectId === "report.data" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(dataReportExecutionArguments(fixedCandidate.input)), "DataReportFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.definition.kind === "NativeDataReportDraftCandidate" && fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "DataReportValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "FormReport") {
    requireValue(binding.adapterBinding === (isNativeFormReportDraftInput(fixedCandidate.input) ? formReportNativeBinding(fixedCandidate.input) : fixedCandidate.input.definition.kind === "NativeRealSourceFormReportCandidate" ? REAL_SOURCE_FORM_REPORT_BINDING : FORM_REPORT_EXECUTION_BINDING) && binding.objectId === "report.form" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(isNativeFormReportDraftInput(fixedCandidate.input) ? formReportDraftExecutionArguments(fixedCandidate.input) : anyFormReportExecutionArguments(fixedCandidate.input)), "ReportFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "ReportValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "ListWorkflowBundle") {
    requireValue(binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING && binding.objectId === "list.workflow-bundle" && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(listWorkflowExecutionArguments(fixedCandidate.input)), "BundleStoreFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === listWorkflowSaveToolHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "BundleStoreValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "Workflow") {
    requireValue(binding.adapterBinding === workflowExecutionBinding(fixedCandidate.input) && binding.objectId === (fixedCandidate.input.target.workflowType === 3 ? "workflow.scheduled" : "workflow.approval") && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(workflowExecutionArguments(fixedCandidate.input)), "WorkflowFixedRequestMismatch", "arguments/binding");
    requireValue(input2.validation.schemaHash === binding.contractHash && input2.validation.policy === (fixedCandidate.input.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility") && canonicalJson(json16(input2.validation.checkedPaths)) === canonicalJson(json16(fixedCandidate.input.changedPaths)), "WorkflowValidationMismatch", "validation");
  } else if (fixedCandidate.input.objectKind === "AppRoot" || fixedCandidate.input.objectKind === "AppResource") {
    requireValue(binding.objectId === (fixedCandidate.input.objectKind === "AppRoot" ? "app.info" : "app." + fixedCandidate.input.target.category.toLowerCase()) && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(appExecutionArguments(fixedCandidate.input)), "AppFixedRequestMismatch", "arguments/binding");
  } else {
    const unit = { DocumentLibrary: "info", BasicList: "info", View: "view", Form: "form", ListInfo: "info", Fields: "fields", FormDisplay: "form-display", Notification: "notification", PublicForm: "public-form" }[fixedCandidate.input.objectKind];
    const domain = fixedCandidate.input.target.listType === 16 ? "document" : "list";
    const nativeLibraryView = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === "View" && ["codex", "claude", "workbuddy", "product"].includes(binding.host) && binding.adapterBinding === native_view_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === (binding.environment === "production" ? productionListObjectWriteHash : native_view_generated_default.tools.appbuilder_list_object_write.declarationHash);
    const completeLibraryCreate = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === "View" && fixedCandidate.input.operation === "Create" && ["codex", "claude", "workbuddy", "product"].includes(binding.host) && binding.adapterBinding === uat_view_revision_generated_default.adapterBinding && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === UAT_VIEW_CONTRACT.tools.appbuilder_list_object_write.safeContentHash;
    const libraryForm = fixedCandidate.input.target.listType === 16 && binding.adapterBinding === native_form_generated_default.adapterBinding && (fixedCandidate.input.objectKind === "Form" && binding.objectId === "list.form" && binding.toolName === "appbuilder_list_object_write" && binding.contractHash === native_form_generated_default.tools.appbuilder_list_object_write.declarationHash || fixedCandidate.input.objectKind === "FormDisplay" && binding.objectId === "list.form-display" && binding.toolName === "appbuilder_list_write" && binding.contractHash === native_form_generated_default.tools.appbuilder_list_write.declarationHash);
    requireValue((binding.objectId === `${domain}.${unit}` || (nativeLibraryView || completeLibraryCreate) && binding.objectId === "list.view" || libraryForm) && binding.operation === fixedCandidate.input.operation.toLowerCase(), "OperationMismatch", "binding");
    const outer = exact(args, ["applicationId", "listId", "input"], ["View", "Form", "Notification", "PublicForm"].includes(fixedCandidate.input.objectKind) ? ["kind"] : [], "arguments");
    requireValue(outer.applicationId === fixedCandidate.input.target.applicationId && outer.listId === fixedCandidate.input.target.listId, "IdentityMismatch", "arguments");
    const operationInput = object(outer.input, "arguments.input");
    requireValue(operationInput.Mode === fixedCandidate.input.operation && !Object.hasOwn(operationInput, "DeleteIds") && !Object.hasOwn(operationInput, "Deletes"), "OperationMismatch", "arguments.input");
    if (fixedCandidate.input.objectKind === "Notification" || fixedCandidate.input.objectKind === "PublicForm") {
      const kind = fixedCandidate.input.objectKind;
      requireValue(outer.kind === kind, "OperationMismatch", "kind");
      exact(operationInput, ["Mode", "ObjectId", "Definition"], [], "input");
      const definition = object(exact(operationInput.Definition, [kind], [], "Definition")[kind], kind);
      const approved = object(fixedCandidate.input.definition, kind);
      const allowedStatus = definition.Status === approved.Status && (definition.Status === 0 || definition.Status === 1 || kind === "PublicForm" && definition.Status === 2);
      requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId && definition.ID === operationInput.ObjectId && definition.ListID === fixedCandidate.input.target.listId && allowedStatus, "IdentityMismatch", kind);
    } else if (fixedCandidate.input.objectKind === "View" || fixedCandidate.input.objectKind === "Form") {
      requireValue(outer.kind === fixedCandidate.input.objectKind, "OperationMismatch", "arguments.kind");
      exact(operationInput, ["Mode", "ObjectId", "Definition"], [], "arguments.input");
      requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId, "IdentityMismatch", "ObjectId");
      const definition = exact(operationInput.Definition, ["Layout"], [], "arguments.input.Definition");
      const layout = object(definition.Layout, "Layout");
      requireValue(layout.LayoutID === fixedCandidate.input.target.objectId && layout.ListID === fixedCandidate.input.target.listId, "IdentityMismatch", "Layout");
    } else if (fixedCandidate.input.objectKind === "Fields") {
      const changes = ["codex-native-fields-v1", "codex-native-document-library-v1"].includes(binding.adapterBinding) ? exact(exact(operationInput, ["Mode", "Fields"], [], "arguments.input").Fields, ["Upserts"], [], "Fields") : exact(operationInput, ["Mode", "Upserts"], [], "arguments.input");
      requireValue(Array.isArray(changes.Upserts) && changes.Upserts.length > 0, "InvalidFields", "Upserts");
    } else {
      exact(operationInput, ["Mode", "Metadata"], fixedCandidate.input.objectKind === "BasicList" ? ["Fields"] : [], "arguments.input");
      object(operationInput.Metadata, "Metadata");
      if (fixedCandidate.input.objectKind === "BasicList")
        requireValue(canonicalJson(args) === canonicalJson(encodeBasicList(fixedCandidate.input.definition, fixedCandidate.input.target)), "BasicListFieldsMismatch", "arguments");
    }
  }
  const fixed = {
    kind: "FixedRequest",
    candidate: fixedCandidate,
    validation: checkedValidation(input2.validation, fixedCandidate, args),
    binding,
    arguments: args,
    resourceSnapshotHash: sha256(input2.resourceSnapshotHash)
  };
  return deepFreeze(structuredClone({ ...fixed, requestHash: contentHash(json16(fixed)) }));
}
function parseEnvelope(value) {
  const envelope = exact(value, ["protocolVersion", "sdkVersion", "context", "message", "payload"], [], "envelope");
  requireValue(envelope.protocolVersion === PROTOCOL_VERSION && envelope.sdkVersion === SDK_VERSION, "VersionMismatch", "version");
  const context2 = exact(envelope.context, ["requestId", "traceId"], ["parentRequestId", "runId", "planRef", "stepKey", "attempt"], "context");
  for (const [key2, val] of Object.entries(context2)) {
    if (key2 === "attempt")
      requireValue(Number.isSafeInteger(val) && Number(val) > 0, "InvalidAttempt", key2);
    else
      text(val, `context.${key2}`);
  }
  let payload;
  if (envelope.message === "Candidate")
    payload = checkedCandidate(envelope.payload);
  else if (envelope.message === "FixedRequest") {
    const fixed = exact(envelope.payload, ["kind", "candidate", "validation", "binding", "arguments", "requestHash", "resourceSnapshotHash"], [], "fixed");
    requireValue(fixed.kind === "FixedRequest", "WrongMessageKind", "fixed.kind");
    const { kind: _kind, requestHash, ...input2 } = fixed;
    payload = fixRequest(input2);
    requireValue(payload.requestHash === requestHash, "RequestHashMismatch", "requestHash");
  } else {
    requireValue(envelope.message === "Result", "UnknownMessage", "message");
    payload = validateResult(envelope.payload);
  }
  return deepFreeze({ protocolVersion: PROTOCOL_VERSION, sdkVersion: SDK_VERSION, context: structuredClone(context2), message: envelope.message, payload });
}
function transitionStep(from, to) {
  const allowed = {
    Pending: ["Prepared", "Failed", "WaitingManual"],
    Prepared: ["Submitting", "Failed", "WaitingManual"],
    Submitting: ["Succeeded", "Failed", "WaitingManual"],
    Succeeded: [],
    Failed: [],
    WaitingManual: []
  };
  requireValue(allowed[from]?.includes(to), "InvalidStepTransition", `${from}/${to}`);
  return to;
}
function interruptedSubmission(source3, code) {
  return validateResult({ status: "Unknown", partialReceipts: [], error: { code, paths: [], source: source3, disposition: "manual" } });
}

// dist/runtime/view-source.generated.js
var VIEW_RULES_HASH = "d9a6a083b588eb12dc9ef455b1f71fd19d91951d4913bcd72760100081bfbfc9";

// dist/runtime/uat-view-revision.js
var UAT_VIEW_REVISION_20261106 = deepFreeze(uat_view_revision_generated_default);
var VIEW_CREATE_REVISION_20261106_RULES_HASH = contentHash({
  create: view_create_source_generated_default.rulesHash,
  filter: VIEW_RULES_HASH,
  contract: uat_view_revision_generated_default.operations.create.operationHash,
  revision: uat_view_revision_generated_default.snapshotHash
});
function usesUatViewRevision20261106(binding) {
  return binding.adapterBinding === uat_view_revision_generated_default.adapterBinding;
}
function createPreparationRevision(binding) {
  return usesUatViewRevision20261106(binding) || binding.adapterBinding === native_view_generated_default.adapterBinding ? uat_view_revision_generated_default.snapshotHash : void 0;
}

// dist/runtime/workflow-lifecycle.js
var json17 = (v) => {
  assertJson(v);
  return v;
};
var same25 = (a, b) => canonicalJson(json17(a)) === canonicalJson(json17(b));
var phases = ["Publish", "Start", "TasksBefore", "TaskVariables", "Handle", "TasksAfter", "FormVariables"];
var toolNames = ["appbuilder_component_publish", "workflow_form_start", "workflow_tasks_query", "workflow_task_variables_get", "workflow_task_handle", "workflow_tasks_query", "workflow_form_variables_get"];
var taskPageSize = 100;
function workflowLifecycleSource(run, lifecycle) {
  const step = run.steps.find((s) => s.definition.stepKey === lifecycle.sourceStepKey), state2 = step?.attempts.at(-1);
  const request = state2?.prepared?.request, input2 = request?.candidate.input;
  requireValue(matchesMcpEndpoint(run.identity) && isNativeHost(run.identity.host) && state2?.attempt === lifecycle.sourceAttempt && state2.state === "Succeeded" && state2.result?.status === "Succeeded" && state2.result.receipt?.kind === "WorkflowSaveAcknowledgement" && request?.requestHash === lifecycle.sourceRequestHash && input2?.objectKind === "Workflow" && input2.target.workflowType === 2 && "nativeSaveContractHash" in input2, "WorkflowLifecycleSaveUnconfirmed", "source");
  requireValue(input2.objectKind === "Workflow" && input2.target.workflowType === 2 && "nativeSaveContractHash" in input2, "WorkflowLifecycleTypeMismatch", "source");
  if (object(lifecycle.input, "lifecycle.input").kind !== "PublishOnly")
    requireValue(run.steps.every((s) => s.attempts.at(-1)?.state === "Succeeded"), "WorkflowLifecycleSaveIncomplete", "steps");
  return input2;
}
function checkedWorkflowLifecycleInput(input2, source3) {
  object(input2, "lifecycle.input");
  if ("kind" in input2) {
    exact(input2, ["kind"], [], "lifecycle.input");
    requireValue(input2.kind === "PublishOnly", "WorkflowLifecycleInputInvalid", "kind");
    return deepFreeze(structuredClone(input2));
  }
  exact(input2, ["applicantId", "variableId", "startValue", "handledValue", "outcome", "comments"], [], "lifecycle.input");
  int64(input2.applicantId);
  for (const key2 of ["variableId", "startValue", "handledValue", "comments"])
    text(input2[key2], key2);
  requireValue(input2.startValue.length <= 2e3 && input2.handledValue.length <= 2e3 && input2.comments.length <= 2e3 && ["Approved", "Rejected"].includes(input2.outcome), "WorkflowLifecycleInputInvalid", "input");
  const definition = source3.definition.definition, nodes = definition.childshapes;
  requireValue(nodes.length === 5 && nodes.every((n) => ["StartNoneEvent", "MultiAssignmentTask", "EndNoneEvent", "SequenceFlow"].includes(n.stencil.id)), "WorkflowLifecycleGraphOutsideScope", "definition");
  const task = nodes.find((n) => n.stencil.id === "MultiAssignmentTask"), assignments = task?.properties.usertaskassignment;
  requireValue(Array.isArray(assignments) && assignments.length === 1, "WorkflowLifecycleAssignmentOutsideScope", "assignment");
  const assignment = object(assignments[0], "assignment");
  requireValue(task && task.properties.tasktype === "approve" && assignment.type === "user" && assignment.method === "direct" && assignment.value === input2.applicantId && same25(task.properties.notifyrules, []) && nodes.filter((n) => n.stencil.id !== "SequenceFlow").every((n) => n.properties.isenabledemail === false), "WorkflowLifecycleAssignmentOutsideScope", "task");
  requireValue(definition.variables.basic.length === 1 && definition.variables.basic[0].id === input2.variableId && definition.variables.basic[0].type === "text" && definition.variables.listref.length === 0, "WorkflowLifecycleVariableOutsideScope", "variables");
  return deepFreeze(structuredClone(input2));
}
function response(lifecycle, phase) {
  return lifecycle.calls.find((c) => c.phase === phase && c.result?.status === "Succeeded")?.result;
}
function taskPage(lifecycle) {
  return lifecycle.calls.at(-1)?.result?.nextPage ?? 1;
}
function nextWorkflowLifecyclePhase(lifecycle) {
  const last = lifecycle.calls.at(-1);
  if (!last)
    return "Publish";
  if (!last.result || ["Unknown", "Failed"].includes(last.result.status))
    return null;
  if (last.result.status === "Pending")
    return lifecycle.calls.filter((c) => c.phase === last.phase).length < 5 ? last.phase : null;
  if ("kind" in lifecycle.input)
    return null;
  return phases[phases.indexOf(last.phase) + 1] ?? null;
}
function workflowLifecycleCallData(run, lifecycle, phase) {
  const source3 = workflowLifecycleSource(run, lifecycle), input2 = lifecycle.input;
  const started = response(lifecycle, "Start")?.instance, taskId = response(lifecycle, "TasksBefore")?.taskId;
  let args;
  if (phase === "Publish")
    args = { applicationId: source3.target.applicationId, kind: "Workflow", resourceId: source3.target.workflowId };
  else {
    requireValue(!("kind" in input2), "WorkflowLifecyclePhaseOutsideScope", phase);
    if (phase === "Start")
      args = { key: source3.target.key, request: { ApplicantID: input2.applicantId, Variables: { [input2.variableId]: input2.startValue } } };
    else {
      requireValue(started, "WorkflowLifecycleInstanceUnconfirmed", "Start");
      if (phase === "TasksBefore")
        args = { input: { Action: "List", Status: "Pending", WorkflowKey: source3.target.key, PageIndex: taskPage(lifecycle), PageSize: taskPageSize } };
      else if (phase === "FormVariables")
        args = { id: started.id, select: input2.variableId };
      else {
        requireValue(taskId, "WorkflowLifecycleTaskUnconfirmed", "TasksBefore");
        if (phase === "TasksAfter")
          args = { input: { Action: "Get", TaskId: taskId } };
        else
          args = phase === "TaskVariables" ? { id: taskId } : { id: taskId, request: { Outcome: input2.outcome, Comments: input2.comments, Variables: { [input2.variableId]: input2.handledValue } } };
      }
    }
  }
  const name = toolNames[phases.indexOf(phase)];
  const registeredToolName = registeredTool(name);
  const contractHash = sha256(WORKFLOW_LIFECYCLE_TOOLS[pinnedTool(name)].declarationHash);
  const requestHash = contentHash(json17({ identity: run.identity, sourceRequestHash: lifecycle.sourceRequestHash, inputHash: lifecycle.inputHash, phase, registeredToolName, contractHash, arguments: args }));
  return { phase, registeredToolName, contractHash, arguments: args, requestHash };
}
function decodeWorkflowLifecycleResponse(run, lifecycle, phase, raw2) {
  try {
    const body = object(parseMcpBody(raw2), "response");
    const source3 = workflowLifecycleSource(run, lifecycle), input2 = lifecycle.input;
    if (phase === "Publish") {
      requireValue(body.ResourceId === source3.target.workflowId, "WorkflowLifecyclePublicationTargetMismatch", "ResourceId");
      if (body.Status === "Failed")
        return { status: "Failed", errorCode: "WorkflowPublicationFailed" };
      requireValue(body.Status === "Published", "WorkflowLifecyclePublicationUnknown", "Status");
      return { status: "Succeeded" };
    }
    requireValue(!("kind" in input2), "WorkflowLifecyclePhaseOutsideScope", phase);
    requireValue(body.Status === 0, "WorkflowLifecycleResponseUnknown", "Status");
    if (phase === "Start") {
      const data3 = exact(body.Data, ["ApplicationID", "FlowNo"], ["link"], "Data");
      requireValue(data3.link == null || typeof data3.link === "string", "WorkflowLifecycleResponseUnknown", "Data.link");
      int64(data3.ApplicationID);
      text(data3.FlowNo, "FlowNo");
      return { status: "Succeeded", instance: { id: data3.ApplicationID, flowNo: data3.FlowNo } };
    }
    if (phase === "Handle") {
      requireValue(body.Data === "True", "WorkflowLifecycleHandleUnknown", "Data");
      return { status: "Succeeded" };
    }
    if (phase === "TaskVariables" || phase === "FormVariables") {
      const data3 = body.Data;
      requireValue(data3 && data3[input2.variableId] === (phase === "TaskVariables" ? input2.startValue : input2.handledValue), "WorkflowLifecycleVariableMismatch", "Data");
      return { status: "Succeeded" };
    }
    requireValue(Array.isArray(body.Data), "WorkflowLifecycleTasksIncomplete", "Data");
    const instance = response(lifecycle, "Start").instance;
    if (phase === "TasksAfter") {
      requireValue(body.Data.length === 1, "WorkflowLifecycleTasksIncomplete", "Data");
      const task2 = object(body.Data[0], "Data");
      requireValue(task2.TaskId === response(lifecycle, "TasksBefore").taskId && task2.ApplicationId === instance.id && task2.WorkflowKey === source3.target.key && task2.AssigneeId === input2.applicantId, "WorkflowLifecycleTaskScopeMismatch", "Data");
      if (task2.CompletedAt === null)
        return { status: "Pending" };
      text(task2.CompletedAt, "CompletedAt");
      return { status: "Succeeded" };
    }
    const page = taskPage(lifecycle), offset = (page - 1) * taskPageSize, total = body.TotalCount;
    requireValue(typeof total === "number" && Number.isSafeInteger(total) && total >= 0 && body.Data.length === Math.min(taskPageSize, Math.max(0, total - offset)), "WorkflowLifecycleTasksIncomplete", "Data");
    const tasks = body.Data.map((item) => object(item, "Data")).filter((task2) => task2.ApplicationId === instance.id);
    if (tasks.length === 0)
      return total > offset + taskPageSize ? { status: "Pending", nextPage: page + 1 } : { status: "Pending" };
    const task = tasks[0];
    requireValue(tasks.length === 1 && task.WorkflowKey === source3.target.key && task.AssigneeId === input2.applicantId && task.CompletedAt === null, "WorkflowLifecycleTaskScopeMismatch", "Data");
    int64(task.TaskId);
    return { status: "Succeeded", taskId: task.TaskId };
  } catch {
    return { status: "Unknown", errorCode: "WorkflowLifecycleResponseUnconfirmed" };
  }
}
function validateWorkflowLifecycle(run) {
  const lifecycle = run.workflowLifecycle;
  if (!lifecycle)
    return;
  exact(lifecycle, ["formatVersion", "sourceStepKey", "sourceAttempt", "sourceRequestHash", "input", "inputHash", "calls"], [], "lifecycle");
  requireValue(lifecycle.formatVersion === "T20-MinimalLifecycle-1.0" && Number.isSafeInteger(lifecycle.sourceAttempt) && lifecycle.sourceAttempt > 0 && Array.isArray(lifecycle.calls), "WorkflowLifecycleInvalid", "lifecycle");
  sha256(lifecycle.sourceRequestHash);
  sha256(lifecycle.inputHash);
  checkedWorkflowLifecycleInput(lifecycle.input, workflowLifecycleSource(run, lifecycle));
  requireValue(lifecycle.inputHash === contentHash(json17(lifecycle.input)), "WorkflowLifecycleInputHashMismatch", "input");
  const prior = { ...lifecycle, calls: [] }, refs = /* @__PURE__ */ new Set();
  for (const call of lifecycle.calls) {
    exact(call, ["actionRef", "phase", "registeredToolName", "contractHash", "arguments", "requestHash"], ["response", "responseHash", "result"], "call");
    text(call.actionRef, "actionRef");
    requireValue(!refs.has(call.actionRef), "WorkflowLifecycleDuplicateAction", "actionRef");
    refs.add(call.actionRef);
    requireValue(nextWorkflowLifecyclePhase(prior) === call.phase && same25({ phase: call.phase, registeredToolName: call.registeredToolName, contractHash: call.contractHash, arguments: call.arguments, requestHash: call.requestHash }, workflowLifecycleCallData(run, prior, call.phase)), "WorkflowLifecycleCallMismatch", "call");
    if (call.response !== void 0) {
      requireValue(call.responseHash === contentHash(call.response) && same25(call.result, decodeWorkflowLifecycleResponse(run, prior, call.phase, call.response)), "WorkflowLifecycleResponseMismatch", "response");
    } else
      requireValue(call.result === void 0 && call.responseHash === void 0, "WorkflowLifecycleResponseRequired", "result");
    prior.calls.push(call);
  }
}
function workflowLifecycleSummary(run) {
  validateWorkflowLifecycle(run);
  const lifecycle = run.workflowLifecycle;
  if (!lifecycle)
    return { status: "NotStarted", next: null };
  const last = lifecycle.calls.at(-1), next = nextWorkflowLifecyclePhase(lifecycle);
  const publishOnly = "kind" in lifecycle.input;
  const finalPhase = publishOnly ? "Publish" : "FormVariables";
  const status = run.cancelled ? "Cancelled" : next ? "Ready" : last?.result?.status === "Succeeded" && last.phase === finalPhase ? "Complete" : last?.result?.status === "Failed" ? "Failed" : "Unknown";
  const proof = status === "Complete" ? publishOnly ? "WorkflowPublicationVerified" : "MinimalWorkflowLifecycleVerified" : "Incomplete";
  return deepFreeze({
    status,
    next: run.cancelled ? null : next,
    proof,
    terminalStateVerified: false,
    historyVerified: false,
    automaticReplay: false,
    calls: structuredClone(lifecycle.calls)
  });
}

// dist/runtime/step-record.js
function confirmedSubmission(run, stepKey, attempt) {
  const step = run.steps.find((s) => s.definition.stepKey === stepKey);
  if (!step)
    return null;
  const state2 = currentAttempt(step), request = state2.prepared?.request, result = state2.result, receipt = result?.receipt;
  if (attempt !== void 0 && state2.attempt !== attempt)
    return null;
  if (isAkAgentKind(step.definition.objectKind) && !(request && isAkAgentSaveBinding(request.binding.adapterBinding) && isNativeAkAgentSaveInput(request.candidate.input)) || step.definition.objectKind === "Dashboard" && !(request && request.binding.adapterBinding === DASHBOARD_SAVE_BINDING && isNativeDashboardSaveInput(request.candidate.input)) || step.definition.objectKind === "DataReport" && !(request && request.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING && isNativeDataReportDraftInput(request.candidate.input)) || step.definition.objectKind === "FormReport" && !(request && isFormReportNativeBinding(request.binding.adapterBinding) && isNativeFormReportDraftInput(request.candidate.input)) || step.definition.objectKind === "Workflow" && ![WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(request?.binding.adapterBinding ?? ""))
    return null;
  if (state2.state !== "Succeeded" || result?.status !== "Succeeded" || result.actualStatus !== 0 || !state2.fileAction || !request || result.partialReceipts.length)
    return null;
  if (!same26(request.candidate.input.target, step.definition.target) || request.candidate.input.objectKind !== step.definition.objectKind || request.candidate.input.operation !== step.definition.operation || !same26(request.binding, state2.fileAction.binding))
    return null;
  let ids;
  if (isNativeAkAgentSaveInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "AkAgentSaveAcknowledgement")
      return null;
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.akAgentSaveResponse;
    if (!response3)
      return null;
    validateAkAgentSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.agentId, ...receipt.componentIds];
  } else if (isNativeDashboardSaveInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "DashboardSaveAcknowledgement")
      return null;
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.dashboardSaveResponse;
    if (!response3)
      return null;
    validateDashboardSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.pageId];
  } else if (isNativeDataReportDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "DataReportSaveAcknowledgement")
      return null;
    validateDataReportDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.dataReportDraftResponse;
    if (!response3)
      return null;
    validateDataReportDraftResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.reportId];
  } else if (isNativeFormReportDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "FormReportSaveAcknowledgement")
      return null;
    validateFormReportDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.formReportDraftResponse;
    if (!response3)
      return null;
    validateFormReportDraftResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.reportId];
  } else if (isNativeScheduledDraftInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "ScheduledWorkflowSaveAcknowledgement")
      return null;
    validateScheduledDraftResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.scheduledSaveResponse;
    if (!response3)
      return null;
    validateScheduledDraftSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.workflowId];
  } else if (isNativeWorkflowExecutionInput(request.candidate.input)) {
    if (run.cancelled || receipt?.kind !== "WorkflowSaveAcknowledgement")
      return null;
    validateNativeWorkflowResult(request.candidate.input, request.requestHash, result);
    const response3 = state2.fileReceipts?.find((r) => r.outcome.result.status === "Succeeded")?.outcome.workflowSaveResponse;
    if (!response3)
      return null;
    validateWorkflowSaveResponse(request.candidate.input, request.requestHash, result, response3);
    ids = [receipt.workflowId];
  } else if (request.candidate.input.objectKind === "AppRoot") {
    validateAppResult(request.candidate.input, request.requestHash, result);
    if (receipt?.kind !== "AppAcknowledgement" || receipt.data !== receipt.applicationId)
      return null;
    ids = [receipt.applicationId];
  } else {
    if (receipt?.kind !== "McpList" || receipt.ListId !== step.definition.target.listId || receipt.Deleted !== false || receipt.DeletedIds?.length)
      return null;
    const kind = ["BasicList", "DocumentLibrary", "ListInfo", "FormDisplay"].includes(step.definition.objectKind) ? "List" : step.definition.objectKind === "ListWorkflowBundle" ? "WorkflowBundle" : step.definition.objectKind;
    ids = request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts.map((f) => f.FieldID) : [step.definition.target.objectId];
    if (receipt.Kind !== kind || !same26(receipt.ObjectIds, ids))
      return null;
  }
  return deepFreeze({
    identity: run.identity,
    definition: step.definition,
    attempt: state2.attempt,
    operationId: state2.operationId,
    actionRef: state2.fileAction.actionRef,
    requestHash: request.requestHash,
    sourceSchema: request.candidate.input.definition,
    sourceSchemaHash: contentHash(asJson3(request.candidate.input.definition)),
    confirmedIds: ids,
    proof: isNativeAkAgentSaveInput(request.candidate.input) || request.candidate.input.objectKind === "Workflow" || isNativeDashboardSaveInput(request.candidate.input) || isNativeDataReportDraftInput(request.candidate.input) || isNativeFormReportDraftInput(request.candidate.input) ? "CompletedSaveAndPreservedRequest" : "OwnReceiptAndSubmittedSchema"
  });
}
var asJson3 = (value) => {
  assertJson(value);
  return value;
};
var same26 = (left, right) => canonicalJson(asJson3(left)) === canonicalJson(asJson3(right));
var currentAttempt = (step) => step.attempts[step.attempts.length - 1];
var dependsOn = (run, step, key2) => step.definition.dependencyStepKeys.some((dependency) => dependency === key2 || dependsOn(run, run.steps.find((s) => s.definition.stepKey === dependency), key2));
function checkConnection(value) {
  exact(value, ["environment", "host", "endpoint", "connectionIdentity"], [], "connection");
  requireValue(["uat", "production"].includes(value.environment) && ["codex", "claude", "workbuddy", "product"].includes(value.host), "InvalidConnection", "connection");
  const url = new URL(text(value.endpoint, "endpoint"));
  requireValue(["https:", "http:"].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash && url.href === value.endpoint, "InvalidEndpoint", "endpoint");
  text(value.connectionIdentity, "connectionIdentity");
}
function connectionOf(identity2) {
  const { environment, host, endpoint: endpoint2, connectionIdentity } = identity2;
  return { environment, host, endpoint: endpoint2, connectionIdentity };
}
function checkIdentity(value) {
  exact(value, ["runId", "planRef", "planHash", "environment", "host", "endpoint", "connectionIdentity"], [], "identity");
  text(value.runId, "runId");
  text(value.planRef, "planRef");
  if (value.planHash !== value.runId)
    sha256(value.planHash);
  checkConnection(connectionOf(value));
}
function checkDefinition(value) {
  exact(value, ["stepKey", "target", "objectKind", "operation", "dependencyStepKeys"], ["identitySource"], "step");
  if (value.identitySource) {
    exact(value.identitySource, ["kind", "responseHash"], [], "identitySource");
    requireValue(value.identitySource.kind === "McpNecessaryIdentityRead", "InvalidIdentitySource", "kind");
    sha256(value.identitySource.responseHash);
  }
  text(value.stepKey, "stepKey");
  if (value.operation === "Delete") {
    requireValue(value.objectKind !== "AppRoot" && value.objectKind !== "AppResource", "AppOperationOutsideScope", "operation");
    requireValue(value.objectKind === "Notification" && !value.identitySource, "InvalidStepDefinition", "step");
    exact(value.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
    for (const key2 of ["applicationId", "listId", "objectId"])
      int64(value.target[key2]);
    requireValue(value.target.listType === 1 && value.target.objectId !== value.target.listId, "InvalidStepDefinition", "target");
  } else if (value.objectKind === "ComponentPermissions") {
    checkComponentPermissionExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "PermissionIdentitySourceUnexpected", "identitySource");
  } else if (isAkAgentKind(value.objectKind)) {
    checkAkAgentExecutionTarget(value.target, value.operation, true);
    requireValue(value.target.kind === value.objectKind && !value.identitySource, "AkAgentFormalIdentityUnavailable", "identitySource/target");
  } else if (value.objectKind === "Dashboard") {
    checkDashboardExecutionTarget(value.target, value.operation, true);
    requireValue(!value.identitySource, "DashboardFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "DataReport") {
    checkDataReportParentExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "DataReportFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "FormReport") {
    (value.operation === "Create" ? checkRealSourceFormReportExecutionTarget : checkFormReportExecutionTarget)(value.target, value.operation);
    requireValue(!value.identitySource, "FormReportFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "ListWorkflowBundle") {
    checkListWorkflowExecutionTarget(value.target, value.operation);
  } else if (value.objectKind === "Workflow") {
    checkWorkflowExecutionTarget(value.target, value.operation);
    requireValue(!value.identitySource, "WorkflowFormalIdentityUnavailable", "identitySource");
  } else if (value.objectKind === "AppRoot" || value.objectKind === "AppResource")
    checkAppExecutionTarget(value.target, value.operation, value.objectKind);
  else {
    exact(value.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
    for (const key2 of ["applicationId", "listId", "objectId"])
      int64(value.target[key2]);
    requireValue([1, 16].includes(requireListTarget(value.target).listType) && ["DocumentLibrary", "BasicList", "View", "Form", "ListInfo", "Fields", "FormDisplay", "Notification", "PublicForm"].includes(value.objectKind) && ["Create", "Update"].includes(value.operation), "InvalidStepDefinition", "step");
  }
  requireValue(Array.isArray(value.dependencyStepKeys) && value.dependencyStepKeys.every((key2) => typeof key2 === "string" && key2.length > 0) && new Set(value.dependencyStepKeys).size === value.dependencyStepKeys.length, "InvalidDependencies", "step");
}
function targetKey(run, step) {
  const target2 = isAkAgentKind(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, agentId: step.definition.target.agentId } : step.definition.objectKind === "Dashboard" ? { applicationId: step.definition.target.applicationId, pageId: step.definition.target.pageId } : ["DataReport", "FormReport"].includes(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, reportId: step.definition.target.reportId } : step.definition.objectKind === "Workflow" ? { applicationId: step.definition.target.applicationId, workflowId: step.definition.target.workflowId } : step.definition.objectKind === "AppRoot" ? { ...step.definition.target, category: "Root" } : step.definition.target;
  return contentHash(asJson3({
    environment: run.identity.environment,
    endpoint: run.identity.endpoint,
    target: target2,
    objectKind: isAkAgentKind(step.definition.objectKind) ? "AkAgent" : step.definition.objectKind
  }));
}
function validateNoWrite(evidence, attempt, result) {
  exact(evidence, ["source", "operationId", "code"], [], "noWrite");
  requireValue(["LocalPreDispatch", "Adapter", "VerifiedReadback"].includes(evidence.source) && evidence.operationId === attempt.operationId && ["Failed", "Cancelled"].includes(result.status) && result.partialReceipts.length === 0 && !result.receipt, "InvalidNoWriteEvidence", "noWrite");
  requireValue(/^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(evidence.code), "InvalidNoWriteEvidence", "noWrite.code");
}
function businessReceipt(result) {
  return result.status === "Succeeded" && result.receipt?.kind !== "HostAcknowledged";
}
function validateWorkflowPreparedBinding(identity2, definition, prepared2) {
  if (definition.objectKind === "ComponentPermissions" || prepared2.request?.candidate.input.objectKind === "ComponentPermissions") {
    const input3 = prepared2.request?.candidate.input;
    requireValue(prepared2.kind === "FixedRequest" && isComponentPermissionInput(input3) && definition.objectKind === "ComponentPermissions" && same26(input3.target, definition.target) && input3.operation === definition.operation && same26(prepared2.request.binding, prepared2.binding) && prepared2.snapshots.length === 0 && prepared2.request.resourceSnapshotHash === contentHash(asJson3([])) && input3.publication.environment === identity2.environment && input3.publication.host === identity2.host && input3.publication.endpoint === identity2.endpoint, "PermissionStoreBindingMismatch", "prepared");
    const context2 = input3.definition.input.context;
    if ("source" in context2)
      requireValue(context2.source === "ApprovedObjectPlan" && context2.planHash === prepared2.objectPlanHash, "PermissionObjectPlanBindingRequired", "prepared/objectPlanHash");
    return;
  }
  if (!["Workflow", "ListWorkflowBundle", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(definition.objectKind) && !["Workflow", "ListWorkflowBundle", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(prepared2.request?.candidate.input.objectKind ?? ""))
    return;
  const input2 = prepared2.request?.candidate.input;
  requireValue(prepared2.kind === "FixedRequest" && input2 && (input2.objectKind === "AIAgent" || input2.objectKind === "Copilot" || input2.objectKind === "Dashboard" || input2.objectKind === "DataReport" || input2.objectKind === "FormReport" || input2.objectKind === "Workflow" || input2.objectKind === "ListWorkflowBundle") && input2.objectKind === definition.objectKind && same26(input2.target, definition.target) && input2.operation === definition.operation && same26(prepared2.request.binding, prepared2.binding) && input2.publication.environment === identity2.environment && input2.publication.host === identity2.host && input2.publication.endpoint === identity2.endpoint && prepared2.request.resourceSnapshotHash === contentHash(asJson3(prepared2.snapshots.map((s) => s.ref.snapshotHash))) && prepared2.snapshots.length === 1 && "kind" in prepared2.snapshots[0].ref, "WorkflowStoreBindingMismatch", "prepared");
  requireValue(input2.objectKind === "AIAgent" || input2.objectKind === "Copilot" || input2.objectKind === "Dashboard" || input2.objectKind === "DataReport" || input2.objectKind === "FormReport" || input2.objectKind === "Workflow" || input2.objectKind === "ListWorkflowBundle", "WorkflowStoreBindingMismatch", "kind");
  const ref = prepared2.snapshots[0].ref;
  const completeApproval = input2.objectKind === "Workflow" && input2.target.workflowType === 2 && "builderBindings" in input2 && input2.builderBindings !== void 0;
  const scopes = completeApproval ? normalizedScopes(input2.allowedScopes) : void 0;
  const catalogResources = scopes ? input2.resources.filter((resource) => scopeAllows(resource.relativePath, scopes)) : input2.resources;
  requireValue("kind" in ref && same26(ref.release, input2.resourceRelease) && same26(ref.allowedScopes, input2.allowedScopes) && same26(ref.resources, catalogResources.map((r) => ({ relativePath: r.relativePath, contentHash: r.contentHash, length: Buffer.byteLength(r.content) }))), "WorkflowSnapshotBindingMismatch", "snapshot");
}
function checkedRun(value) {
  assertJson(value);
  exact(value, ["formatVersion", "sdkVersion", "protocolVersion", "revision", "identity", "cancelled", "steps"], ["workflowLifecycle"], "run");
  requireValue(value.formatVersion === "1.0" && value.sdkVersion === "0.1.0" && value.protocolVersion === "1.0", "StoreVersionMismatch", "run");
  requireValue(Number.isSafeInteger(value.revision) && value.revision > 0 && typeof value.cancelled === "boolean" && Array.isArray(value.steps) && value.steps.length > 0, "InvalidRun", "run");
  checkIdentity(value.identity);
  const keys2 = new Set(value.steps.map((step) => step.definition.stepKey));
  requireValue(keys2.size === value.steps.length, "DuplicateStep", "steps");
  for (const step of value.steps) {
    exact(step, ["definition", "attempts"], [], "step");
    checkDefinition(step.definition);
    requireValue(Array.isArray(step.attempts) && step.attempts.length > 0, "InvalidAttempts", "attempts");
    for (const key2 of step.definition.dependencyStepKeys)
      requireValue(keys2.has(key2) && key2 !== step.definition.stepKey, "InvalidDependency", key2);
    for (const [index, attempt] of step.attempts.entries()) {
      exact(attempt, ["attempt", "operationId", "state", "evidenceLevel"], ["prepared", "result", "uncertainty", "noWrite", "pausedBy", "readAction", "fileAction", "fileReceipts", "permissionReadbackAction"], "attempt");
      requireValue(attempt.attempt === index + 1, "InvalidAttempt", "attempt");
      text(attempt.operationId, "operationId");
      requireValue(["Pending", "Prepared", "Submitting", "Succeeded", "Failed", "WaitingManual"].includes(attempt.state) && ["None", "BusinessReceipt", "CallObserved", "PartialReceipt", "KnownNoWrite", "Unknown"].includes(attempt.evidenceLevel), "InvalidStepState", "attempt");
      requireValue(!["Prepared", "Submitting", "Succeeded"].includes(attempt.state) || attempt.prepared, "MissingPrepared", "attempt");
      if (attempt.prepared) {
        const prepared2 = attempt.prepared;
        requireValue(["PreparedView", "FixedRequest"].includes(prepared2.kind), "InvalidPreparedKind", "prepared");
        exact(prepared2, prepared2.kind === "PreparedView" ? ["kind", "input", "view", "binding", "snapshots", "payloadHash"] : ["kind", "request", "binding", "snapshots", "payloadHash"], prepared2.kind === "PreparedView" ? ["request", "objectPlanHash"] : ["objectPlanHash"], "prepared");
        if (Object.hasOwn(prepared2, "objectPlanHash"))
          objectPlanId(prepared2.objectPlanHash);
        requireValue(prepared2.payloadHash === contentHash(asJson3(prepared2.kind === "PreparedView" ? prepared2.request ?? prepared2.view : prepared2.request)), "PayloadHashMismatch", "prepared");
        requireValue(Array.isArray(prepared2.snapshots) && (step.definition.objectKind === "ComponentPermissions" ? prepared2.snapshots.length === 0 : prepared2.snapshots.length > 0), "SnapshotBindingMismatch", "prepared");
        for (const snapshot of prepared2.snapshots) {
          exact(snapshot, ["ref", "directory"], [], "snapshot");
          requireValue(snapshot.directory === "snapshots/" + sha256(snapshot.ref.snapshotHash), "SnapshotPathMismatch", "snapshot");
        }
        if (prepared2.kind === "PreparedView") {
          const { artifactHash, ...material2 } = prepared2.view;
          requireValue(sha256(artifactHash) === contentHash(asJson3(material2)) && same26(prepared2.view.resourceSnapshotHashes, prepared2.snapshots.map((s) => s.ref.snapshotHash)), "FixedArtifactMismatch", "prepared");
        }
        if (prepared2.request)
          parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "store", traceId: "store" }, message: "FixedRequest", payload: prepared2.request });
        validateWorkflowPreparedBinding(value.identity, step.definition, prepared2);
      }
      if (attempt.result) {
        validateResult(attempt.result);
        const appInput = attempt.prepared?.request?.candidate.input;
        if (isComponentPermissionInput(appInput))
          validateComponentPermissionResult(appInput, attempt.prepared.request.requestHash, attempt.result);
        if (step.definition.objectKind === "Workflow") {
          if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING)
            validateScheduledDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else if (isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING)
            validateNativeWorkflowResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateWorkflowResult(attempt.result);
        }
        if (step.definition.objectKind === "FormReport") {
          if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? ""))
            validateFormReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateFormReportResult(attempt.result);
        }
        if (isAkAgentKind(step.definition.objectKind)) {
          if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? ""))
            validateAkAgentSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateAkAgentResult(attempt.result);
        }
        if (step.definition.objectKind === "Dashboard") {
          if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING)
            validateDashboardSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateDashboardResult(attempt.result);
        }
        if (step.definition.objectKind === "DataReport") {
          if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING)
            validateDataReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
          else
            validateDataReportResult(attempt.result);
        }
        if (appInput?.objectKind === "ListWorkflowBundle")
          validateListWorkflowResult(appInput, attempt.result);
        if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource")
          validateAppResult(appInput, attempt.prepared.request.requestHash, attempt.result);
      }
      for (const action of [attempt.readAction, attempt.fileAction, attempt.permissionReadbackAction])
        if (action) {
          exact(action, ["formatVersion", "actionRef", "kind", "identity", "stepKey", "attempt", "operationId", "target", "binding", "artifactHash", "payloadHash", "snapshots"], [], "action");
          requireValue(action.formatVersion === "1.0" && same26(action.identity, value.identity) && action.stepKey === step.definition.stepKey && action.attempt === attempt.attempt && action.operationId === attempt.operationId && same26(action.target, step.definition.target), "ActionBindingMismatch", "action");
          text(action.actionRef, "actionRef");
          sha256(action.artifactHash);
          sha256(action.payloadHash);
          const listColumns = step.definition.objectKind === "View" && step.definition.operation === "Update" && step.definition.stepKey === "default-view" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead" && action.binding.adapterBinding === native_view_generated_default.adapterBinding && action.binding.operation === "update";
          const libraryViewCreate = step.definition.objectKind === "View" && step.definition.operation === "Create" && step.definition.target.listType === 16 && createPreparationRevision(action.binding) !== void 0 && action.binding.objectId === "list.view" && action.binding.operation === "create";
          if (libraryViewCreate)
            requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 3 && action.snapshots[0].agentType === "ListLayoutAgent" && action.snapshots[1].agentType === "FilterPlanningAgent" && action.snapshots[2].agentType === "ListAgent" && action.snapshots.every((ref) => same26(ref.release, action.snapshots[0].release)), "SnapshotBindingMismatch", "libraryViewCreate");
          if (listColumns)
            requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 1 && action.snapshots[0].agentType === "ListAgent", "SnapshotBindingMismatch", "listColumns");
          requireValue(Array.isArray(action.snapshots) && action.snapshots.length === (step.definition.objectKind === "ComponentPermissions" ? 0 : step.definition.objectKind === "Fields" || action.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding || action.binding.adapterBinding === "codex-native-document-library-v1" || action.binding.adapterBinding === "codex-native-form-display-v1" || action.binding.adapterBinding === "codex-native-notification-v1" || action.binding.adapterBinding === "codex-native-public-form-v1" || action.binding.adapterBinding === "codex-native-app-t18-v1" || isFormReportNativeBinding(action.binding.adapterBinding) || action.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || action.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(action.binding.adapterBinding) || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(action.binding.adapterBinding) || isAkAgentSaveBinding(action.binding.adapterBinding) || isAkAgentBinding(action.binding.adapterBinding) || isWorkflowStoreBinding(action.binding.adapterBinding) || action.binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING || listColumns ? 1 : libraryViewCreate ? 3 : 2), "SnapshotBindingMismatch", "action");
        }
      if (attempt.permissionReadbackAction) {
        const input2 = attempt.prepared?.request?.candidate.input;
        requireValue(isComponentPermissionInput(input2) && attempt.fileAction, "PermissionReadbackActionMismatch", "action");
        validatePermissionReadbackAction(input2, attempt.prepared.request.requestHash, attempt.permissionReadbackAction);
      }
      if (attempt.readAction)
        requireValue(attempt.readAction.kind === "Read", "ActionKindMismatch", "readAction");
      if (attempt.fileAction) {
        const action = attempt.fileAction, prepared2 = attempt.prepared;
        requireValue(prepared2 && ["PreparedView", "Submit"].includes(action.kind) && same26(action.binding, prepared2.binding) && action.payloadHash === prepared2.payloadHash && action.artifactHash === (prepared2.kind === "PreparedView" ? prepared2.view.artifactHash : prepared2.request.requestHash) && same26(action.snapshots, prepared2.snapshots.map((s) => s.ref)), "ActionArtifactMismatch", "action");
      }
      if (attempt.fileReceipts) {
        requireValue(attempt.fileAction && Array.isArray(attempt.fileReceipts) && attempt.fileReceipts.length > 0, "MissingFileAction", "receipts");
        for (const receipt of attempt.fileReceipts) {
          exact(receipt, ["receiptHash", "outcome"], [], "receipt");
          requireValue(receipt.receiptHash === contentHash(asJson3({ action: attempt.fileAction, outcome: receipt.outcome })), "FileReceiptHashMismatch", "receipt");
          exact(receipt.outcome, ["result"], ["basicListCreateReadback", "listFieldsReadback", "listDefaultReadback", "permissionResponse", "noWrite", "observation", "workflowSaveResponse", "scheduledSaveResponse", "formReportDraftResponse", "dataReportDraftResponse", "dashboardSaveResponse", "bundleResponse", "formReportResponse", "dataReportResponse", "dashboardResponse", "akAgentResponse", "akAgentSaveResponse"], "outcome");
          validateResult(receipt.outcome.result);
          validateListWriteReadback(attempt.prepared?.request, receipt.outcome.result, receipt.outcome.basicListCreateReadback, receipt.outcome.listFieldsReadback, receipt.outcome.listDefaultReadback, receipt.outcome.noWrite, true);
          if (receipt.outcome.listDefaultReadback)
            requireValue(attempt.prepared?.request && attempt.prepared.objectPlanHash && (step.definition.stepKey === "display" || step.definition.identitySource) && step.definition.stepKey === listDefaultStep(attempt.prepared.request), "ListDefaultReadbackOutsideScope", step.definition.stepKey);
          const appInput = attempt.prepared?.request?.candidate.input;
          requireValue(isComponentPermissionInput(appInput) || !receipt.outcome.permissionResponse, "UnexpectedPermissionResponse", "outcome");
          if (isComponentPermissionInput(appInput)) {
            requireValue(!receipt.outcome.noWrite, "PermissionNoWriteUnsupported", "outcome");
            validateComponentPermissionResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.permissionResponse, attempt.permissionReadbackAction ? contentHash(asJson3(attempt.permissionReadbackAction)) : void 0);
          }
          if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
            requireValue(!receipt.outcome.observation && !receipt.outcome.noWrite, "UnexpectedScheduledDraftObservation", "outcome");
            validateScheduledDraftSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.scheduledSaveResponse);
          } else if (step.definition.objectKind === "Workflow" && isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
            requireValue(!receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
            validateWorkflowSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.workflowSaveResponse);
          } else if (step.definition.objectKind === "Workflow") {
            validateWorkflowResult(receipt.outcome.result);
            validateWorkflowSimulationObservation(receipt.outcome.result, receipt.outcome.observation);
          } else
            requireValue(!receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
          requireValue(isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !receipt.outcome.scheduledSaveResponse, "UnexpectedScheduledSaveResponse", "outcome");
          requireValue(step.definition.objectKind === "Workflow" && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !receipt.outcome.workflowSaveResponse, "UnexpectedWorkflowSaveResponse", "outcome");
          requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? "") || !receipt.outcome.formReportDraftResponse, "UnexpectedReportDraftResponse", "outcome");
          if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? "")) {
            requireValue(!receipt.outcome.formReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedReportDraftObservation", "outcome");
            validateFormReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.formReportDraftResponse);
          } else if (step.definition.objectKind === "FormReport") {
            validateFormReportResult(receipt.outcome.result);
            validateFormReportSimulationResponse(receipt.outcome.result, receipt.outcome.formReportResponse);
          } else
            requireValue(!receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
          requireValue(isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !receipt.outcome.dataReportDraftResponse, "UnexpectedDataReportDraftResponse", "outcome");
          if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
            requireValue(!receipt.outcome.dataReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedDataReportDraftObservation", "outcome");
            validateDataReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dataReportDraftResponse);
          } else if (step.definition.objectKind === "DataReport") {
            validateDataReportResult(receipt.outcome.result);
            validateDataReportSimulationResponse(receipt.outcome.result, receipt.outcome.dataReportResponse);
          } else
            requireValue(!receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
          if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? "")) {
            requireValue(!receipt.outcome.akAgentResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedAkAgentSaveObservation", "outcome");
            validateAkAgentSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.akAgentSaveResponse);
          } else if (isAkAgentKind(step.definition.objectKind)) {
            validateAkAgentResult(receipt.outcome.result);
            validateAkAgentSimulationResponse(receipt.outcome.result, receipt.outcome.akAgentResponse, step.definition.objectKind);
          } else
            requireValue(!receipt.outcome.akAgentResponse, "UnexpectedAkAgentSimulationResponse", "outcome");
          requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? "") || !receipt.outcome.akAgentSaveResponse, "UnexpectedAkAgentSaveResponse", "outcome");
          if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
            requireValue(!receipt.outcome.dashboardResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, "UnexpectedDashboardObservation", "outcome");
            validateDashboardSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dashboardSaveResponse);
          } else if (step.definition.objectKind === "Dashboard") {
            validateDashboardResult(receipt.outcome.result);
            validateDashboardSimulationResponse(receipt.outcome.result, receipt.outcome.dashboardResponse);
          } else
            requireValue(!receipt.outcome.dashboardResponse, "UnexpectedDashboardSimulationResponse", "outcome");
          requireValue(isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !receipt.outcome.dashboardSaveResponse, "UnexpectedDashboardSaveResponse", "outcome");
          if (appInput?.objectKind === "ListWorkflowBundle") {
            validateListWorkflowResult(appInput, receipt.outcome.result);
            validateListWorkflowSaveResponse(appInput, receipt.outcome.result, receipt.outcome.bundleResponse);
          } else
            requireValue(!receipt.outcome.bundleResponse, "UnexpectedBundleResponse", "outcome");
          if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource")
            validateAppResult(appInput, attempt.prepared.request.requestHash, receipt.outcome.result);
          if (receipt.outcome.noWrite)
            validateNoWrite(receipt.outcome.noWrite, attempt, receipt.outcome.result);
        }
        requireValue(new Set(attempt.fileReceipts.map((r) => r.receiptHash)).size === attempt.fileReceipts.length, "DuplicateFileReceipt", "receipts");
      }
      if (attempt.result?.receipt?.kind === "McpList" && attempt.result.receipt.source === "VerifiedReadback")
        requireValue(attempt.fileReceipts?.some((r) => (r.outcome.basicListCreateReadback || r.outcome.listFieldsReadback || r.outcome.listDefaultReadback) && same26(r.outcome.result, attempt.result)), "ListCreateReadbackEvidenceMismatch", "result");
      if (attempt.noWrite?.source === "VerifiedReadback")
        requireValue(attempt.fileReceipts?.some((r) => r.outcome.listFieldsReadback && same26(r.outcome.noWrite, attempt.noWrite) && same26(r.outcome.result, attempt.result)), "ListFieldsReadbackEvidenceMismatch", "noWrite");
      if (attempt.uncertainty)
        requireValue(validateResult(attempt.uncertainty).status === "Unknown" && attempt.state === "WaitingManual", "InvalidUncertainty", "attempt");
      if (attempt.noWrite) {
        requireValue(attempt.result, "MissingNoWriteResult", "attempt");
        validateNoWrite(attempt.noWrite, attempt, attempt.result);
      }
      if (["Pending", "Prepared", "Submitting"].includes(attempt.state))
        requireValue(!attempt.result && !attempt.noWrite && !attempt.uncertainty && attempt.evidenceLevel === "None", "InvalidPendingEvidence", "attempt");
      if (attempt.state === "Pending")
        requireValue(!attempt.prepared, "UnexpectedPrepared", "attempt");
      if (attempt.state === "Failed")
        requireValue(attempt.result && ["Failed", "Cancelled"].includes(attempt.result.status) && !attempt.uncertainty, "InvalidFailedResult", "attempt");
      if (attempt.state === "WaitingManual")
        requireValue(!attempt.noWrite && (attempt.result?.status === "Unknown" || attempt.uncertainty), "MissingUnknownEvidence", "attempt");
      if (attempt.pausedBy !== void 0)
        requireValue(keys2.has(attempt.pausedBy) && attempt.pausedBy !== step.definition.stepKey && attempt.state === "WaitingManual", "InvalidDependencyPause", "attempt");
      if (attempt.state === "Succeeded")
        requireValue(attempt.result && businessReceipt(attempt.result) && attempt.evidenceLevel === "BusinessReceipt", "MissingBusinessReceipt", "attempt");
      if (index < step.attempts.length - 1)
        requireValue(attempt.state === "Failed" && attempt.noWrite, "AttemptNotRetryable", "attempt");
    }
  }
  const visited = /* @__PURE__ */ new Set(), active = /* @__PURE__ */ new Set();
  const visit2 = (key2) => {
    requireValue(!active.has(key2), "DependencyCycle", key2);
    if (visited.has(key2))
      return;
    active.add(key2);
    for (const dependency of value.steps.find((s) => s.definition.stepKey === key2).definition.dependencyStepKeys)
      visit2(dependency);
    active.delete(key2);
    visited.add(key2);
  };
  for (const key2 of keys2)
    visit2(key2);
  requireValue(new Set(value.steps.flatMap((step) => step.attempts.map((attempt) => attempt.operationId))).size === value.steps.reduce((count, step) => count + step.attempts.length, 0), "DuplicateOperationId", "attempts");
  for (const [index, step] of value.steps.entries())
    for (const other of value.steps.slice(index + 1))
      requireValue(targetKey(value, step) !== targetKey(value, other) || dependsOn(value, step, other.definition.stepKey) || dependsOn(value, other, step.definition.stepKey), "SharedTargetDependencyRequired", "steps");
  validateWorkflowLifecycle(value);
  return deepFreeze(structuredClone(value));
}
function requireListTarget(target2) {
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "listTarget");
  int64(target2.applicationId);
  int64(target2.listId);
  int64(target2.objectId);
  requireValue(target2.listType === 1 || target2.listType === 16, "ListTargetRequired", "target");
  return target2;
}
function requireInstructionSource(source3) {
  requireValue(!("kind" in source3.ref) && typeof source3.profileRoot === "string", "InstructionSnapshotRequired", "source");
  return source3;
}

// dist/runtime/local-path.js
import { realpathSync } from "node:fs";
import { realpath as realpath2 } from "node:fs/promises";
async function canonicalLocalPath(path) {
  try {
    return await realpath2(path);
  } catch (error2) {
    if (process.platform !== "win32" || error2?.code !== "EPERM")
      throw error2;
    return realpathSync(path);
  }
}

// dist/runtime/step-file.js
function errorCode(error2) {
  return error2?.code;
}
async function privateDirectory(path) {
  const directory = resolve3(path), parent = dirname(directory);
  if (directory !== parent)
    await privateDirectory(parent);
  const info = await lstat4(directory).catch(async (error2) => {
    if (directory === parent || errorCode(error2) !== "ENOENT")
      throw error2;
    try {
      await mkdir(directory, { mode: 448 });
    } catch (error3) {
      if (errorCode(error3) !== "EEXIST")
        throw error3;
    }
    return lstat4(directory);
  });
  requireValue(info.isDirectory() && await canonicalLocalPath(directory) === directory, "StorePathEscape", "directory");
  return directory;
}
async function readPrivate(path) {
  const file = await open2(path, constants2.O_RDONLY | constants2.O_NOFOLLOW);
  try {
    requireValue((await file.stat()).isFile(), "InvalidStoreFile", "file");
    return await file.readFile("utf8");
  } finally {
    await file.close();
  }
}
async function syncDirectory(path) {
  if (process.platform === "win32")
    return;
  const file = await open2(path, constants2.O_RDONLY);
  try {
    await file.sync();
  } finally {
    await file.close();
  }
}
async function atomicReplace(path, content, fault, revision2) {
  const temporary = join3(dirname(path), "." + randomUUID() + ".tmp");
  const point = (point2) => fault?.({ point: point2, path, ...revision2 === void 0 ? {} : { revision: revision2 } });
  try {
    await point("beforeWrite");
    const file = await open2(temporary, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await point("afterFileSync");
    await point("beforeRename");
    try {
      requireValue((await lstat4(path)).isFile(), "InvalidStoreFile", "file");
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
    await rename(temporary, path);
    await point("afterRename");
    await syncDirectory(dirname(path));
    await point("afterDirectorySync");
  } finally {
    try {
      await unlink(temporary);
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
  }
}
async function retainFile(path, content) {
  await privateDirectory(dirname(path));
  let file;
  try {
    file = await open2(path, "wx", 384);
  } catch (error2) {
    if (errorCode(error2) !== "EEXIST")
      throw error2;
    requireValue(await readPrivate(path) === content, "RetainedFileMismatch", "file");
    return;
  }
  try {
    await file.writeFile(content, "utf8");
    await file.sync();
  } finally {
    await file.close();
  }
  await syncDirectory(dirname(path));
}
async function linkPrivateFile(path, content) {
  const temporary = join3(dirname(path), "." + randomUUID() + ".tmp"), file = await open2(temporary, "wx", 384);
  try {
    try {
      await file.writeFile(content);
      await file.sync();
    } finally {
      await file.close();
    }
    await link(temporary, path);
  } finally {
    await unlink(temporary);
  }
}
async function createPrivateFile(path, content) {
  await linkPrivateFile(path, content);
  await syncDirectory(dirname(path));
}
async function claimWriter(path, owner) {
  await linkPrivateFile(path, canonicalJson(asJson3(owner)));
}
var LocalWriter = class {
  directory;
  lock;
  recovery;
  constructor(directory) {
    this.directory = directory;
    this.lock = join3(directory, "writer.json");
    this.recovery = join3(directory, "recovery.json");
  }
  async owner() {
    try {
      return JSON.parse(await readPrivate(this.lock));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return void 0;
      throw error2;
    }
  }
  async recovering() {
    try {
      await lstat4(this.recovery);
      return true;
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return false;
      throw error2;
    }
  }
  async withWriter(action) {
    requireValue(!await this.recovering(), "WriterRecoveryActive", "writer");
    const owner = { token: randomUUID(), pid: process.pid, machine: hostname() };
    try {
      await claimWriter(this.lock, owner);
    } catch (error2) {
      if (errorCode(error2) === "EEXIST")
        throw new Error("LocalWriterConflict");
      throw error2;
    }
    try {
      await syncDirectory(this.directory);
      requireValue(!await this.recovering(), "WriterRecoveryActive", "writer");
      return await action();
    } finally {
      const retained3 = await this.owner();
      if (retained3 && same26(retained3, owner))
        await unlink(this.lock);
    }
  }
  /** Explicit local crash recovery. No timeout, stale lease guessing or automatic lock stealing. */
  async recover(expectedToken) {
    try {
      await claimWriter(this.recovery, { token: randomUUID(), pid: process.pid, machine: hostname() });
    } catch (error2) {
      if (errorCode(error2) === "EEXIST")
        throw new Error("WriterRecoveryActive");
      throw error2;
    }
    try {
      const owner = await this.owner();
      requireValue(owner && owner.token === expectedToken && owner.machine === hostname() && Number.isSafeInteger(owner.pid) && owner.pid > 0, "WriterRecoveryIdentityMismatch", "writer");
      let dead = false;
      try {
        process.kill(owner.pid, 0);
      } catch (error2) {
        dead = errorCode(error2) === "ESRCH";
      }
      requireValue(dead, "WriterStillAliveOrUnverifiable", "writer");
      requireValue(same26(await this.owner(), owner), "WriterRecoveryIdentityMismatch", "writer");
      await unlink(this.lock);
      await syncDirectory(this.directory);
    } finally {
      await unlink(this.recovery);
    }
  }
};
async function runFiles(directory) {
  return (await readdir2(directory)).filter((name) => /^[a-f0-9]{64}\.json$/.test(name)).sort();
}

// dist/runtime/managed-update.js
var management = "appbuilder_workflow_manage";
var resourceSave = "appbuilder_resource_save";
var base = ["identity", "target", "change"];
var acceptFields = [...base, "actionRef", "response"];
var managedUpdateInputs = {
  "scheduled management-prepare": [...base, "reads"],
  "scheduled management-claim": [...base, "reads", "approvedRequestHash"],
  "scheduled management-accept": [...acceptFields, "readback"],
  "connection update-prepare": [...base, "reads"],
  "connection update-claim": [...base, "reads", "approvedRequestHash"],
  "connection update-accept": [...acceptFields, "readback"]
};
function read(raw2, toolName, args) {
  const observation = exact(raw2, ["toolName", "arguments", "response"], [], "read");
  const response3 = object(observation.response, "response");
  requireValue(observation.toolName === toolName && same26(observation.arguments, args) && response3.isError !== true, "ManagedReadMismatch", "read");
  return object(parseMcpBody(response3), "response");
}
function connectionInventory(raw2, applicationId) {
  const body = read(raw2, "appbuilder_resource_list", { applicationId, resourceType: "Connection" });
  requireValue(body.Status === 0 && Array.isArray(body.Data) && (body.TotalCount == null || body.TotalCount === body.Data.length), "ConnectionInventoryIncomplete", "Data");
  return body.Data.map((item) => object(item, "Connection"));
}
function connection(raw2, applicationId, id2) {
  const inventory = connectionInventory(raw2, applicationId);
  const matches = inventory.filter((item) => item.ID === id2);
  requireValue(matches.length === 1, "ConnectionTargetMismatch", "ID");
  const selected2 = exact(matches[0], ["ID", "Name", "Type", "Status", "Config"], ["Description", "UserConnectionID"], "Connection");
  requireValue([1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].includes(selected2.Type) && [0, 1, 2, 4, 5].includes(selected2.Status) && typeof selected2.Name === "string" && (selected2.Description == null || typeof selected2.Description === "string") && (selected2.UserConnectionID == null || typeof selected2.UserConnectionID === "string"), "ConnectionSchemaMismatch", "Connection");
  const config = object(selected2.Config, "Config");
  requireValue(Object.keys(config).every((key2) => ["Environment", "Timeout", "AuthenticationMethod", "AllowedMethods", "AllowedDomains", "BaseUrl"].includes(key2)) && (config.AuthenticationMethod === void 0 || config.AuthenticationMethod === "None") && (config.BaseUrl === void 0 || typeof config.BaseUrl === "string" && /^https:\/\/[a-z0-9.-]+\/?$/i.test(config.BaseUrl)) && (config.Environment === void 0 || ["Test", "Prod"].includes(config.Environment)) && (config.Timeout === void 0 || typeof config.Timeout === "number" || typeof config.Timeout === "string" && /^\d+$/.test(config.Timeout)) && (config.AllowedMethods === void 0 || Array.isArray(config.AllowedMethods) && config.AllowedMethods.every((v) => ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(v))) && (config.AllowedDomains === void 0 || Array.isArray(config.AllowedDomains) && config.AllowedDomains.every((v) => typeof v === "string" && /^[a-z0-9.-]+$/i.test(v))), "ConnectionRequiresPrivateConfigurationHost", "Config");
  return { selected: selected2, rows: inventory.map(({ ID, Name }) => ({ ID, Name })) };
}
function schedule(raw2, applicationId, workflowId) {
  const state2 = read(raw2, management, { applicationId, workflowId, action: "GetStatus" });
  requireValue(state2.Status === "Read" && state2.WorkflowId === workflowId && [0, 1, 2].includes(state2.DefinitionStatus), "SchedulePublishedStatusRequired", "DefinitionStatus");
  const definitionId = int64(state2.DefinitionId, "DefinitionId");
  const snapshot = state2.Schedule == null ? void 0 : object(state2.Schedule, "Schedule");
  const entries = snapshot?.Entries;
  const complete = snapshot?.HasMore === false && Array.isArray(entries) && snapshot.TotalCount === entries.length;
  const nextRunTime = state2.DefinitionStatus === 1 && complete && typeof snapshot.NextRunTime === "string" && entries.some((entry) => entry?.IsRun === true && entry.ExecuteTime === snapshot.NextRunTime) ? snapshot.NextRunTime : null;
  return {
    definitionId,
    state: state2.DefinitionStatus,
    complete,
    nextRunTime,
    timeBasis: snapshot?.TimeBasis ?? null,
    timeZone: snapshot?.TimeZone ?? null
  };
}
async function managedUpdate(command, input2, store, catalog) {
  assertJson(input2);
  if (command.endsWith("-accept"))
    exact(input2, acceptFields, ["directory", "readback"], "input");
  else if (command.endsWith("-claim"))
    exact(input2, [...base, "approvedRequestHash"], ["directory", "reads"], "input");
  else
    exact(input2, managedUpdateInputs[command], ["directory"], "input");
  const identity2 = input2.identity;
  checkIdentity(identity2);
  const isSchedule = command.startsWith("scheduled ");
  const target2 = exact(input2.target, ["applicationId", isSchedule ? "workflowId" : "connectionId"], [], "target");
  const applicationId = int64(target2.applicationId), id2 = int64(isSchedule ? target2.workflowId : target2.connectionId);
  const run = await store.loadRun(identity2.runId);
  const accept = command.endsWith("-accept");
  requireValue(matchesMcpEndpoint(identity2) && same26(identity2, run.identity) && (accept || !run.cancelled) && run.steps.some((step) => step.definition.target.applicationId === applicationId), "ManagedRunMismatch", "identity");
  const change = isSchedule ? exact(input2.change, ["action"], [], "change") : exact(input2.change, [], ["Name", "Description"], "change");
  if (isSchedule)
    requireValue(change.action === "Enable" || change.action === "Disable", "InvalidScheduleAction", "action");
  if (!isSchedule)
    requireValue(Object.keys(change).length > 0 && Object.values(change).every((value) => typeof value === "string"), "InvalidConnectionChange", "change");
  const desired = change.action === "Enable" ? 1 : 2;
  const intentHash = contentHash(asJson3({ identity: identity2, target: target2, change }));
  const path = join4(store.directory, "managed-" + contentHash(asJson3({ target: target2, endpoint: identity2.endpoint })) + ".json");
  return new LocalWriter(store.directory).withWriter(async () => {
    let history = [];
    try {
      const record3 = JSON.parse(await readPrivate(path));
      requireValue(Array.isArray(record3.history) && contentHash(record3.history) === record3.hash, "ManagedRecordMismatch", "record");
      history = record3.history;
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
    const save = () => atomicReplace(path, JSON.stringify({ history, hash: contentHash(asJson3(history)) }));
    const prior = history.find((row) => row.intentHash === intentHash);
    if (accept) {
      requireValue(prior?.actionRef && prior.actionRef === input2.actionRef && !prior.finished, "ManagedClaimRequired", "actionRef");
      const raw2 = input2.response;
      try {
        const body = object(parseMcpBody(raw2), "response");
        if (isSchedule && prior.expected && raw2.isError !== true && body.WorkflowId === id2 && body.DefinitionId === prior.expected && (body.Status === "Failed" || body.Status === "Succeeded" && body.DefinitionStatus === desired)) {
          prior.finished = true;
          await save();
          if (body.Status === "Failed")
            return { status: "Failed", automaticReplay: false };
          return { status: "Succeeded", proof: "WriteAcknowledged", definitionId: prior.expected, requestedStatus: desired };
        }
        if (!isSchedule && raw2.isError !== true && body.Status === 0 && body.Data === true) {
          prior.finished = true;
          await save();
          return { status: "Succeeded", proof: "WriteAcknowledged" };
        }
      } catch {
      }
      return { status: "Unknown", automaticReplay: false };
    }
    requireValue(!history.some((row) => row.actionRef && !row.finished) && !prior?.actionRef, "ManagedAlreadyClaimed", "target");
    const claim = async (record3, nativeInvocation2) => {
      requireValue(sha256(input2.approvedRequestHash) === record3.requestHash, "ManagedApprovalMismatch", "approvedRequestHash");
      record3.actionRef = randomUUID2();
      delete record3.nativeInvocation;
      await save();
      return { status: "Ready", requestHash: record3.requestHash, actionRef: record3.actionRef, nativeInvocation: nativeInvocation2 };
    };
    if (command.endsWith("-claim") && prior?.nativeInvocation) {
      requireValue(contentHash(asJson3({ nativeInvocation: prior.nativeInvocation, intentHash })) === prior.requestHash, "ManagedRecordMismatch", "request");
      return claim(prior, prior.nativeInvocation);
    }
    let nativeInvocation, expected, legacyBaseline;
    if (isSchedule) {
      const reads = exact(input2.reads, ["metadata", "status"], [], "reads");
      const metadata2 = object(reads.metadata, "metadata");
      const key2 = text(object(metadata2.arguments, "arguments").key, "key");
      const workflow = read(metadata2, "appbuilder_workflow_metadata_get", { applicationId, key: key2 });
      requireValue(workflow.WorkflowType === 3 && workflow.ListSetId === applicationId && workflow.ProcessModelId === id2 && workflow.Key === key2 && workflow.Published === true, "ScheduledPublicationTargetMismatch", "metadata");
      const state2 = schedule(reads.status, applicationId, id2);
      if (state2.state === desired)
        return { status: "AlreadyInRequestedState", schedule: state2 };
      legacyBaseline = [state2.definitionId, state2.state];
      expected = state2.definitionId;
      nativeInvocation = { toolName: management, arguments: { applicationId, workflowId: id2, action: change.action } };
    } else {
      const { selected: selected2, rows: rows3 } = connection(input2.reads, applicationId, id2);
      const updated = { ...selected2, ...change };
      const name = text(updated.Name, "Name").trim();
      requireValue(name && name === updated.Name && !rows3.some((row) => row.ID !== id2 && String(row.Name).trim().toLowerCase() === name.toLowerCase()) && !same26(updated, selected2) && (change.Description === void 0 || (selected2.Type === 6 ? typeof change.Description === "string" && change.Description.trim() : change.Description === "")), "InvalidConnectionChange", "change");
      requireValue(catalog, "ConnectionCatalogRequired", "catalog");
      const { allowedScopes } = await catalog.resolveInstruction("AppAgent");
      const schema = await (await openCurrentResourceAuthority(catalog)).read("schemas/app/connection/schema.json", allowedScopes);
      compileJsonSchema(JSON.parse(schema.content)).validate(asJson3(updated), asJson3(selected2));
      legacyBaseline = selected2;
      nativeInvocation = { toolName: resourceSave, arguments: { applicationId, resourceType: "Connection", deleteMissing: false, items: [updated] } };
    }
    if (command.endsWith("-prepare")) {
      const requestHash = contentHash(asJson3({ nativeInvocation, intentHash }));
      const prepared2 = { intentHash, requestHash, nativeInvocation, ...expected ? { expected } : {} };
      if (prior)
        Object.assign(prior, prepared2);
      else
        history.push(prepared2);
      await save();
      return { status: "Prepared", requestHash };
    }
    const baseline = contentHash(asJson3(legacyBaseline));
    requireValue(prior && prior.requestHash === contentHash(asJson3({ nativeInvocation, intentHash, baseline })), "ManagedApprovalMismatch", "approvedRequestHash");
    return claim(prior, nativeInvocation);
  });
}

// dist/runtime/plan-definition-checks.js
function readDefinitionChecks(raw2) {
  if (!Array.isArray(raw2))
    return [{ issue: "Expected an array of definition checks." }];
  return raw2.map((item) => {
    if (!isRecord(item) || !Object.hasOwn(item, "expected"))
      return { issue: "Missing expected value." };
    const { path, expected, stepKey, binding, pageId } = item;
    if (typeof path !== "string" || !path.startsWith("/") || /~(?![01])/.test(path))
      return { issue: "Invalid definition path." };
    if (stepKey !== void 0 && (typeof stepKey !== "string" || !stepKey.trim()))
      return { issue: "Invalid step key." };
    if (binding !== void 0 && (typeof binding !== "string" || !binding.trim()))
      return { issue: "Invalid field binding." };
    if (pageId !== void 0 && (!binding || typeof pageId !== "string" || !pageId.trim()))
      return { issue: "Expected a page ID and field binding." };
    if (Object.keys(item).some((key2) => !["path", "expected", "stepKey", "binding", "pageId"].includes(key2)))
      return { issue: "Unknown definition check property." };
    return { path, expected, ...pageId === void 0 ? {} : { pageId }, ...binding === void 0 ? {} : { binding }, ...stepKey === void 0 ? {} : { stepKey } };
  });
}
function isRecord(value) {
  return value != null && typeof value === "object" && !Array.isArray(value);
}
function boundControl(definition, binding, pageId) {
  const matches = [];
  function visit2(node) {
    if (!isRecord(node))
      return;
    if (node.binding === binding)
      matches.push(node);
    if (Array.isArray(node.children))
      node.children.forEach(visit2);
  }
  if (!isRecord(definition))
    return;
  const graph = isRecord(definition.definition) ? definition.definition : definition;
  if (isRecord(graph) && Array.isArray(graph.pageurls)) {
    for (const page of graph.pageurls) {
      if (isRecord(page) && (pageId === void 0 || page.id === pageId) && page.formdef)
        visit2(page.formdef);
    }
    if (matches.length > 1)
      return null;
  } else if (pageId === void 0 && definition.LayoutView !== void 0)
    visit2(definition.LayoutView);
  return matches.length === 1 ? matches[0] : void 0;
}
function completeNewFormRequiredFlags(definition, requirements2, stepKey) {
  let result = definition;
  for (const requirement of requirements2) {
    for (const check2 of requirement.definitionChecks ?? []) {
      if ("issue" in check2 || check2.pageId || !check2.binding || check2.path !== "/attrs/required" || check2.expected !== true || (check2.stepKey ?? stepKey) !== stepKey)
        continue;
      const control = boundControl(result, check2.binding);
      if (!control || !["input", "textarea", "lookup", "datepicker"].includes(String(control.type)) || control.readonly === true || !isRecord(control.attrs) || control.attrs.readonly === true || Object.hasOwn(control.attrs, "required"))
        continue;
      if (result === definition)
        result = structuredClone(definition);
      const target2 = boundControl(result, check2.binding);
      target2.attrs.required = true;
    }
  }
  return result;
}
function planDefinitionEvidence(requirements2, rootStep, definitionFor) {
  const evidence = requirements2.flatMap(({ sourceText, design, definitionChecks }) => (definitionChecks ?? []).map((check2) => {
    if ("issue" in check2)
      return { sourceText, design, stepKey: rootStep, status: "CannotCheck", detail: check2.issue };
    const stepKey = check2.stepKey ?? rootStep;
    const definition = definitionFor(stepKey);
    const root = definition !== void 0 && check2.binding ? boundControl(definition, check2.binding, check2.pageId) : definition;
    const scope2 = {
      sourceText,
      design,
      stepKey,
      ...check2.binding ? { binding: check2.binding } : {},
      ...check2.pageId ? { pageId: check2.pageId } : {},
      path: check2.path
    };
    if (check2.binding && root === null)
      return {
        ...scope2,
        status: "CannotCheck",
        detail: check2.pageId ? "Multiple controls share this binding on the page." : "Multiple controls share this binding. Specify pageId."
      };
    const actual = root === void 0 ? void 0 : readJsonPointer(root, check2.path);
    let status = "AwaitingDefinition";
    if (definition !== void 0)
      status = actual !== void 0 && same26(actual, check2.expected) ? "Matched" : "MissingOrDifferent";
    return { ...scope2, status };
  }));
  return evidence.length ? { definitionEvidence: evidence } : {};
}
function plannedDefinition(input2) {
  const definition = input2.definition;
  if (input2.objectKind === "ListWorkflowBundle" && isRecord(definition) && isRecord(definition.logical))
    return definition.logical.definition;
  if (input2.objectKind === "Workflow" && isRecord(definition) && isRecord(definition.request) && isRecord(definition.request.detail) && definition.request.componentType === "ScheduleForm") {
    const detail = definition.request.detail;
    if (typeof detail.Settings === "string" && typeof detail.DefResource === "string")
      return { ...detail, Settings: JSON.parse(detail.Settings), definitionJson: JSON.parse(readWorkflowResource(detail.DefResource).text) };
  }
  return definition;
}
function checkPlannedUpdate(plan2, definition, code = "ObjectDefinitionPlanMismatch") {
  if (!plan2?.workflowRequirements?.length)
    return;
  const key2 = plan2.step.stepKey;
  const evidence = planDefinitionEvidence(plan2.workflowRequirements, key2, (id2) => id2 === key2 ? definition : void 0);
  const failed = evidence.definitionEvidence?.find((item) => item.status !== "Matched");
  requireValue(!failed, code, failed && "path" in failed ? failed.path : key2);
}

// dist/runtime/logger.js
import { createHash as createHash5 } from "node:crypto";
import { performance as performance5 } from "node:perf_hooks";

// dist/runtime/log-policy.generated.js
var log_policy_generated_default = { "sourceHash": "dba7d55dd9e15e86ac233ff843f3e7653b41bac81a2488137cec8664789dbffb", "policy": { "version": "1.0", "spec": "Plugin-debugging-and-logging.md", "implementationStatus": "T02-runtime-implemented; host/CLI integration and release validation pending", "format": "jsonl", "stdoutReservedForProtocol": true, "redaction": "event-field-allowlist + recursive sensitive filtering + free-text sanitization; opaque payloads omitted", "maxEventBytes": 16384, "rotationFileBytes": 10485760, "maxEnvironmentBytes": 104857600, "diagnosticMaxDurationSeconds": 1800, "automaticUpload": false, "runtimeLevelOption": "--log-level", "runtimeDiagnosticDurationOption": "--diagnostic-seconds", "logSchemaVersion": "1.0" }, "environments": { "production": { "defaultLevel": "INFO", "allowedRuntimeLevels": ["info", "warn", "error", "debug"], "retentionDays": 14, "temporaryLevels": ["debug"], "filePathPattern": ".ai-builder/logs/shared-builder/production/YYYY-MM-DD/<processInstanceId>.jsonl", "payloadBodyLogging": false }, "uat": { "defaultLevel": "DEBUG", "allowedRuntimeLevels": ["info", "warn", "error", "debug", "trace"], "retentionDays": 7, "temporaryLevels": ["trace"], "filePathPattern": ".ai-builder/logs/shared-builder/uat/YYYY-MM-DD/<processInstanceId>.jsonl", "payloadBodyLogging": false } } };

// dist/runtime/log-file.js
import { access, chmod, mkdir as mkdir2, lstat as lstat5, open as open3, readdir as readdir3, stat, unlink as unlink2 } from "node:fs/promises";
import { constants as constants3 } from "node:fs";
import { join as join5, resolve as resolve4, isAbsolute as isAbsolute2 } from "node:path";
var FileLogSink = class _FileLogSink {
  options;
  environmentRoot;
  path;
  handle;
  active;
  activePath;
  lease;
  bytes = 0;
  rotation = 0;
  currentPath;
  constructor(options, environmentRoot, path) {
    this.options = options;
    this.environmentRoot = environmentRoot;
    this.path = path;
    this.currentPath = path;
  }
  static async create(options) {
    requireValue(isAbsolute2(options.projectRoot) && ["uat", "production"].includes(options.environment) && /^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), "InvalidLogPath", "logging");
    const root = resolve4(options.projectRoot);
    requireValue(await canonicalLocalPath(root) === root && (await stat(root)).isDirectory(), "InvalidProjectRoot", "logging");
    await access(root, constants3.W_OK);
    let directory = root;
    const date = (options.now?.() ?? /* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    for (const segment of [".ai-builder", "logs", "shared-builder", options.environment, date]) {
      directory = join5(directory, segment);
      await mkdir2(directory, { mode: 448 }).catch((error2) => {
        if (error2.code !== "EEXIST")
          throw error2;
      });
      const info = await lstat5(directory);
      requireValue(info.isDirectory() && !info.isSymbolicLink(), "LogPathEscape", "logging");
      await chmod(directory, 448);
    }
    const sink = new _FileLogSink(options, join5(root, ".ai-builder/logs/shared-builder", options.environment), join5(directory, options.processInstanceId + ".jsonl"));
    try {
      sink.lease = await open3(sink.path + ".lease", "wx", 384);
      sink.active = await open3(sink.path + ".active", "wx", 384);
      sink.activePath = sink.path + ".active";
      sink.handle = await open3(sink.path, "wx", 384);
      await sink.clean();
      return sink;
    } catch (error2) {
      await sink.handle?.close();
      if (sink.active) {
        await sink.active.close();
        await unlink2(sink.activePath).catch(() => {
        });
      }
      if (sink.lease) {
        await sink.lease.close();
        await unlink2(sink.path + ".lease").catch(() => {
        });
      }
      throw error2;
    }
  }
  async write(line) {
    requireValue(this.handle, "LogSinkClosed", "logging");
    const size = Buffer.byteLength(line);
    if (this.bytes + size > log_policy_generated_default.policy.rotationFileBytes) {
      await this.handle.close();
      this.handle = void 0;
      await this.active?.close();
      this.active = void 0;
      if (this.activePath)
        await unlink2(this.activePath);
      this.activePath = void 0;
      this.currentPath = this.path.replace(/\.jsonl$/, `.${++this.rotation}.jsonl`);
      this.active = await open3(this.currentPath + ".active", "wx", 384);
      this.activePath = this.currentPath + ".active";
      this.handle = await open3(this.currentPath, "wx", 384);
      this.bytes = 0;
      await this.clean();
    }
    await this.handle.writeFile(line, "utf8");
    this.bytes += size;
  }
  async close() {
    await this.handle?.close();
    this.handle = void 0;
    await this.active?.close();
    this.active = void 0;
    if (this.activePath)
      await unlink2(this.activePath).catch((error2) => {
        if (error2.code !== "ENOENT")
          throw error2;
      });
    this.activePath = void 0;
    await this.lease?.close();
    this.lease = void 0;
    await unlink2(this.path + ".lease").catch((error2) => {
      if (error2.code !== "ENOENT")
        throw error2;
    });
  }
  async clean() {
    const cutoff = (this.options.now?.() ?? /* @__PURE__ */ new Date()).getTime() - log_policy_generated_default.environments[this.options.environment].retentionDays * 864e5;
    const files = [];
    for (const day of await readdir3(this.environmentRoot, { withFileTypes: true })) {
      if (!day.isDirectory() || !/^\d{4}-\d{2}-\d{2}$/.test(day.name))
        continue;
      for (const file of await readdir3(join5(this.environmentRoot, day.name), { withFileTypes: true })) {
        if (!file.isFile() || !/^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
          continue;
        const path = join5(this.environmentRoot, day.name, file.name);
        const info = await stat(path).catch(() => null);
        if (!info)
          continue;
        const active = await lstat5(path + ".active").then(() => true, () => false);
        files.push({ path, size: info.size, modified: info.mtimeMs, active });
      }
    }
    let total = files.reduce((sum2, file) => sum2 + file.size, 0);
    for (const file of files.sort((a, b) => a.modified - b.modified)) {
      if (file.active || file.modified >= cutoff && total <= log_policy_generated_default.policy.maxEnvironmentBytes)
        continue;
      if (await lstat5(file.path + ".active").then(() => true, () => false))
        continue;
      await unlink2(file.path).catch((error2) => {
        if (error2.code !== "ENOENT")
          throw error2;
      });
      total -= file.size;
    }
  }
};

// dist/runtime/logger.js
var weights = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4 };
var digest = (value) => createHash5("sha256").update(value).digest("hex");
var opaque = (value) => {
  const type3 = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  return typeof value === "string" ? { type: type3, length: Buffer.byteLength(value), hash: digest(value) } : { type: type3 };
};
var sensitive = /token|secret|password|credential|authorization|headers?|cookie|config|prompt|message|cause|stack|definition|payload|attachment|records?|codeBody|expression|content|draft|resourceBody/i;
var detailKeys = /* @__PURE__ */ new Set([
  "invalidPaths",
  "parameterKeys",
  "relativePaths",
  "expectedType",
  "actualType",
  "dataType",
  "statusType",
  "idSource",
  "fieldCount",
  "triggerCount",
  "preservedCount",
  "isError",
  "automaticReadback",
  "automaticReplay",
  "cacheSource",
  "refreshReason",
  "queueWaitMs",
  "bytes",
  "exitCode",
  "timeoutSource",
  "cancellationSource",
  "loggingDegraded",
  "loggingErrorCode",
  "opaque",
  "nested",
  "revision",
  "expectedRevision",
  "evidenceLevel",
  "pausedBy",
  "recoveryDiscovery",
  "actualStatus",
  "systemErrorCode",
  "systemOperation",
  "inputStage",
  "line",
  "column",
  "expectedConst",
  "actualConst"
]);
var contextKeys = /* @__PURE__ */ new Set([
  "requestId",
  "traceId",
  "parentRequestId",
  "runId",
  "planRef",
  "stepKey",
  "attempt",
  "actionRef",
  "objectKind",
  "operation",
  "targetRef",
  "adapterBinding",
  "toolName",
  "contractHash",
  "resourceSnapshotHash",
  "artifactHash",
  "requestHash"
]);
var identities = /* @__PURE__ */ new Set(["runId", "planRef", "targetRef", "actionRef", "serverRequestId"]);
function sanitizeText(value) {
  return value.replace(/https?:\/\/\S+|Bearer\s+\S+|\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/gi, "[redacted]").replace(/(?:token|secret|password|api[_-]?key|authorization)\s*[:=]\s*[^\s,;]+/gi, "[redacted]").replace(/(?:[A-Z]:\\|\/Users\/|\/home\/|\/private\/|\/tmp\/)[^\s]*/g, "[path]");
}
function label(value) {
  if (typeof value !== "string")
    return "unavailable";
  const cleaned = sanitizeText(value);
  return /^[A-Za-z0-9_.:/~[\]-]{1,256}$/.test(cleaned) ? cleaned : `[redacted:${digest(value).slice(0, 16)}]`;
}
function isDashboardFieldPath(path) {
  return path.length <= 190 && /^(?:\/?LayoutView|actions|step|tempVars|filterVars|formAction|setvar_var|setvar_val|edit|page|control|attrs)(?:[/.](?:[a-zA-Z_][a-zA-Z0-9_-]{0,38}|\d{1,6}))*$/.test(path) && !/secret|token|password|authorization|cookie|api[_-]?key|bearer/i.test(path);
}
function redactDetails(value, depth = 0, seen = /* @__PURE__ */ new Set()) {
  if (depth > 8)
    return opaque(value);
  if (typeof value === "string") {
    if (value.startsWith("{") || value.startsWith("[") || value.length >= 24 && /^[A-Za-z0-9+/=_-]+$/.test(value))
      return opaque(value);
    return label(value);
  }
  if (value === null || typeof value === "boolean")
    return value;
  if (typeof value === "number")
    return Number.isFinite(value) ? value : "unavailable";
  if (typeof value !== "object" || seen.has(value))
    return opaque(value);
  seen.add(value);
  let result;
  if (Array.isArray(value))
    result = value.slice(0, 100).map((item) => redactDetails(item, depth + 1, seen));
  else {
    const safe = /* @__PURE__ */ Object.create(null);
    for (const [key2, item] of Object.entries(value).slice(0, 100)) {
      if (sensitive.test(key2))
        continue;
      if (key2 === "invalidPaths" && Array.isArray(item) && item.length === 1 && typeof item[0] === "string" && isDashboardFieldPath(item[0])) {
        safe[key2] = [item[0]];
        continue;
      }
      if (key2 === "schemaPath" && typeof item === "string" && /^(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(item)) {
        safe[key2] = item;
        continue;
      }
      if (detailKeys.has(key2))
        safe[key2] = key2 === "opaque" ? opaque(item) : redactDetails(item, depth + 1, seen);
    }
    result = safe;
  }
  seen.delete(value);
  return result;
}
function numbers(value) {
  if (!value || typeof value !== "object")
    return {};
  const allowed = /* @__PURE__ */ new Set([
    "fields",
    "controls",
    "nodes",
    "records",
    "inputBytes",
    "artifactBytes",
    "temperature",
    "startup",
    "read",
    "model",
    "build",
    "compile",
    "validate",
    "diff",
    "prepare",
    "handoff",
    "save",
    "publish",
    "receipt",
    "recovery",
    "userWait",
    "queueWait",
    "modelCalls",
    "mcpCalls",
    "fileReads",
    "fileWrites",
    "cacheHits",
    "cacheMisses",
    "cacheRefreshes",
    "initializations",
    "reuses",
    "retries",
    "repairs",
    "inputTokens",
    "outputTokens"
  ]);
  return Object.fromEntries(Object.entries(value).filter(([key2, val]) => allowed.has(key2) && (typeof val === "number" && Number.isFinite(val) && val >= 0 || key2 === "temperature" && ["cold", "warm"].includes(String(val)))));
}
var RuntimeLogger = class {
  options;
  sequence = 0;
  queue = [];
  pumping;
  closed = false;
  fallbackCount = 0;
  droppedCount = 0;
  traceCount = 0;
  degraded = false;
  utc;
  monotonic;
  started;
  capacity;
  baseLevel;
  requested;
  diagnosticMs;
  levelSource;
  constructor(options) {
    this.options = options;
    requireValue(["uat", "production"].includes(options.environment), "InvalidEnvironment", "logging");
    requireValue(/^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), "InvalidProcessId", "logging");
    this.utc = options.utcNow ?? (() => /* @__PURE__ */ new Date());
    this.monotonic = options.monotonicNow ?? (() => performance5.now());
    this.started = this.monotonic();
    this.capacity = options.queueCapacity ?? 256;
    requireValue(Number.isSafeInteger(this.capacity) && this.capacity > 0, "InvalidQueueCapacity", "logging");
    requireValue(Number.isSafeInteger(options.traceEvery ?? 1) && (options.traceEvery ?? 1) > 0, "InvalidTraceSampling", "logging");
    const policy2 = log_policy_generated_default.environments[options.environment];
    this.baseLevel = policy2.defaultLevel;
    const value = options.logLevel ?? options.env?.YEEFLOW_BUILDER_LOG_LEVEL;
    this.levelSource = options.logLevel !== void 0 ? "explicit" : value !== void 0 ? "environment" : "package-default";
    requireValue(value === void 0 || policy2.allowedRuntimeLevels.includes(value.toLowerCase()), "InvalidLogLevel", "YEEFLOW_BUILDER_LOG_LEVEL");
    this.requested = value?.toUpperCase() ?? this.baseLevel;
    if (policy2.temporaryLevels.includes(this.requested.toLowerCase())) {
      const duration = options.diagnosticSeconds ?? options.env?.YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS;
      requireValue(duration && /^\d+$/.test(duration) && Number(duration) >= 1 && Number(duration) <= log_policy_generated_default.policy.diagnosticMaxDurationSeconds, "InvalidDiagnosticDuration", "YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS");
      this.diagnosticMs = Number(duration) * 1e3;
    }
  }
  effectiveConfiguration() {
    const active = this.diagnosticMs !== void 0 && this.monotonic() - this.started < this.diagnosticMs;
    const level = this.diagnosticMs === void 0 || active ? this.requested : this.baseLevel;
    return {
      environment: this.options.environment,
      level,
      source: active ? "temporary" : this.diagnosticMs !== void 0 ? "package-default-after-expiry" : this.levelSource,
      ...active ? { expiresInMs: Math.max(0, this.diagnosticMs - (this.monotonic() - this.started)), expiresAt: new Date(this.utc().getTime() + Math.max(0, this.diagnosticMs - (this.monotonic() - this.started))).toISOString() } : {},
      policyVersion: log_policy_generated_default.policy.version,
      policyHash: log_policy_generated_default.sourceHash,
      path: this.options.sink.path ?? "stderr-or-custom-sink",
      loggingDegraded: this.degraded,
      droppedCount: this.droppedCount,
      queueLength: this.queue.length
    };
  }
  log(input2) {
    try {
      if (this.closed) {
        this.fail("LoggerClosed");
        return;
      }
      requireValue(Object.hasOwn(weights, input2.level) && ["runtime.started", "stage.started", "stage.finished", "step.transitioned", "run.statistics", "runtime.error", "logging.degraded"].includes(input2.event) && ["Runtime", "CLI", "Worker", "Bridge", "HostMcpAdapter", "Catalog", "Store"].includes(input2.component), "InvalidLogRecord", "logging");
      const urgent = input2.level === "WARN" || input2.level === "ERROR" || input2.status === "Unknown";
      if (!urgent && weights[input2.level] < weights[this.effectiveConfiguration().level])
        return;
      if (!urgent && input2.level === "TRACE" && this.traceCount++ % (this.options.traceEvery ?? 1) !== 0) {
        this.droppedCount++;
        return;
      }
      const record3 = {
        logSchemaVersion: log_policy_generated_default.policy.logSchemaVersion,
        timestamp: this.utc().toISOString(),
        level: input2.level,
        event: input2.event,
        component: input2.component,
        environment: this.options.environment,
        host: this.options.host,
        pluginVersion: label(this.options.pluginVersion),
        sdkVersion: label(this.options.sdkVersion),
        processInstanceId: this.options.processInstanceId,
        eventSequence: ++this.sequence,
        droppedCount: this.droppedCount
      };
      if (input2.context)
        for (const [key2, value] of Object.entries(input2.context)) {
          if (!contextKeys.has(key2))
            continue;
          record3[key2] = identities.has(key2) ? `id:${digest(String(value)).slice(0, 24)}` : key2 === "attempt" ? Number.isSafeInteger(value) ? value : "unavailable" : label(value);
        }
      for (const key2 of ["status", "phase", "errorCode", "retryDisposition", "observationSource", "modelName", "modelVersion"])
        if (input2[key2] !== void 0)
          record3[key2] = label(input2[key2]);
      if (input2.serverRequestId)
        record3.serverRequestId = `id:${digest(input2.serverRequestId).slice(0, 24)}`;
      if (typeof input2.durationMs === "number" && Number.isFinite(input2.durationMs) && input2.durationMs >= 0)
        record3.durationMs = input2.durationMs;
      if (input2.complete !== void 0)
        record3.complete = input2.complete === true && !this.degraded && this.droppedCount === 0;
      for (const key2 of ["workload", "timings", "counters"])
        if (input2[key2])
          record3[key2] = numbers(input2[key2]);
      if (input2.details)
        record3.details = redactDetails(input2.details);
      let line = JSON.stringify(record3);
      if (Buffer.byteLength(line) + 1 > log_policy_generated_default.policy.maxEventBytes) {
        delete record3.details;
        delete record3.workload;
        delete record3.timings;
        delete record3.counters;
        record3.truncated = true;
        line = JSON.stringify(record3);
      }
      if (this.queue.length >= this.capacity) {
        this.droppedCount++;
        this.fail("QueueFull");
        if (urgent)
          this.fallback(line + "\n");
        return;
      }
      this.queue.push(line + "\n");
      this.pump();
    } catch {
      this.fail("SerializationFailed");
    }
  }
  pump() {
    if (this.pumping)
      return;
    this.pumping = (async () => {
      while (this.queue.length) {
        const line = this.queue.shift();
        try {
          await this.options.sink.write(line);
        } catch {
          this.fail("SinkWriteFailed");
          this.fallback(line);
        }
      }
    })().finally(() => {
      this.pumping = void 0;
      if (this.queue.length)
        this.pump();
    });
  }
  fail(code) {
    this.degraded = true;
    this.fallback(JSON.stringify({
      logSchemaVersion: log_policy_generated_default.policy.logSchemaVersion,
      timestamp: this.utc().toISOString(),
      level: "WARN",
      event: "logging.degraded",
      component: "Runtime",
      environment: this.options.environment,
      host: this.options.host,
      pluginVersion: label(this.options.pluginVersion),
      sdkVersion: label(this.options.sdkVersion),
      processInstanceId: this.options.processInstanceId,
      eventSequence: ++this.sequence,
      loggingDegraded: true,
      errorCode: code,
      droppedCount: this.droppedCount
    }) + "\n");
  }
  fallback(line) {
    if (this.fallbackCount++ >= 32)
      return;
    try {
      (this.options.stderr ?? ((line2) => {
        process.stderr.write(line2);
      }))(line);
    } catch {
    }
  }
  async flush() {
    while (this.pumping || this.queue.length) {
      this.pump();
      await this.pumping;
    }
  }
  async close() {
    if (this.closed)
      return;
    this.closed = true;
    await this.flush();
    try {
      await this.options.sink.close();
    } catch {
      this.fail("SinkCloseFailed");
    }
  }
  markUnavailable() {
    this.fail("FileLoggingUnavailable");
  }
};
async function createRuntimeLogger(options) {
  let sink;
  let unavailable = false;
  try {
    sink = await FileLogSink.create({ projectRoot: options.projectRoot, environment: options.environment, processInstanceId: options.processInstanceId });
  } catch {
    unavailable = true;
    sink = { async write() {
      throw new Error("FileLoggingUnavailable");
    }, async close() {
    } };
  }
  let logger;
  try {
    logger = new RuntimeLogger({ ...options, sink });
  } catch (error2) {
    await sink.close();
    throw error2;
  }
  if (unavailable)
    logger.markUnavailable();
  return logger;
}

// dist/runtime/prepare-view.js
import { performance as performance6 } from "node:perf_hooks";

// dist/runtime/native-date-context.js
import { createHash as createHash6 } from "node:crypto";
var retainedContexts = /* @__PURE__ */ new WeakMap();
var maxDateTimeTicks = 3155378975999999999n;
var json18 = (value) => {
  assertJson(value);
  return value;
};
var same27 = (a, b) => canonicalJson(json18(a)) === canonicalJson(json18(b));
function dateTimeTicks(value, path) {
  requireValue(typeof value === "string" && /^(0|[1-9]\d*)$/.test(value) && value.length <= 19 && BigInt(value) <= maxDateTimeTicks, "InvalidNativeDateTicks", path);
}
function offsetTicks(value) {
  requireValue(typeof value === "string" && /^(0|-?[1-9]\d*)$/.test(value) && value.length <= 20 && BigInt(value) >= -9223372036854775808n && BigInt(value) <= 9223372036854775807n, "InvalidNativeDateOffsetTicks", "offsetTicks");
}
function checkedIdentity2(value) {
  const identity2 = exact(value, ["environment", "host", "endpoint", "connectionIdentity", "runId", "planRef", "planHash"], [], "identity");
  requireValue(["uat", "production"].includes(String(identity2.environment)) && ["codex", "claude", "workbuddy", "product"].includes(String(identity2.host)), "NativeDateIdentityMismatch", "identity");
  for (const key2 of ["endpoint", "connectionIdentity", "runId", "planRef"])
    text(identity2[key2], `identity.${key2}`);
  if (identity2.planHash !== identity2.runId)
    sha256(identity2.planHash, "identity.planHash");
  return deepFreeze(structuredClone(value));
}
function checkedSourceIdentity(value) {
  const identity2 = exact(value, ["hostId", "runtimeIdentity", "sourceIdentity"], [], "sourceHostIdentity");
  for (const key2 of Object.keys(identity2))
    text(identity2[key2], `sourceHostIdentity.${key2}`);
  return deepFreeze(structuredClone(value));
}
function checkedRawContent(value, path) {
  const raw2 = exact(value, ["format", "encoding", "content", "contentHash"], [], path);
  text(raw2.format, `${path}.format`);
  text(raw2.content, `${path}.content`);
  requireValue(raw2.encoding === "base64" && typeof raw2.content === "string", "NativeDateRawContentMismatch", path);
  const bytes = Buffer.from(raw2.content, "base64");
  requireValue(bytes.toString("base64") === raw2.content, "NativeDateRawContentMismatch", path);
  requireValue(createHash6("sha256").update(bytes).digest("hex") === sha256(raw2.contentHash, `${path}.contentHash`), "NativeDateRawHashMismatch", path);
}
function checkedMaterial(value, identity2, sourceHostIdentity) {
  assertJson(value);
  exact(value, ["identity", "sourceHostIdentity", "context", "timeZoneRules", "hostProof"], [], "material");
  checkedIdentity2(value.identity);
  checkedSourceIdentity(value.sourceHostIdentity);
  requireValue(same27(value.identity, identity2) && same27(value.sourceHostIdentity, sourceHostIdentity), "NativeDateIdentityMismatch", "material");
  const context2 = exact(value.context, ["hostNowLocalTicks", "calendarTwoDigitYearMax", "localTimeZoneEvidence"], [], "context");
  dateTimeTicks(context2.hostNowLocalTicks, "context.hostNowLocalTicks");
  requireValue(Number.isSafeInteger(context2.calendarTwoDigitYearMax), "InvalidNativeDateCalendar", "calendarTwoDigitYearMax");
  const evidence = exact(context2.localTimeZoneEvidence, ["hostId", "timeZoneId", "rulesHash"], [], "localTimeZoneEvidence");
  text(evidence.timeZoneId, "timeZoneId");
  sha256(evidence.rulesHash, "rulesHash");
  checkedRawContent(value.timeZoneRules, "timeZoneRules");
  checkedRawContent(value.hostProof, "hostProof");
  requireValue(evidence.hostId === sourceHostIdentity.hostId && evidence.rulesHash === value.timeZoneRules.contentHash, "NativeDateRulesMismatch", "localTimeZoneEvidence");
  return deepFreeze(structuredClone(value));
}
function hostService(service2) {
  requireValue(service2, "NativeDateHostUnavailable", "trustedHostService");
  const capture = service2.capture, restore2 = service2.restore, sourceIdentityReference = service2.sourceHostIdentity;
  requireValue(typeof capture === "function" && typeof restore2 === "function", "NativeDateHostUnavailable", "trustedHostService");
  return Object.freeze({
    service: service2,
    capture,
    restore: restore2,
    sourceIdentityReference,
    sourceHostIdentity: checkedSourceIdentity(sourceIdentityReference)
  });
}
function checkHostUnchanged(host) {
  requireValue(host.service.capture === host.capture && host.service.restore === host.restore && host.service.sourceHostIdentity === host.sourceIdentityReference && same27(checkedSourceIdentity(host.service.sourceHostIdentity), host.sourceHostIdentity), "NativeDateHostChanged", "trustedHostService");
}
function issue2(binding, identity2, sourceHostIdentity, original) {
  const record3 = exact(binding, ["material", "resolveOffset"], ["compareInvariantWord", "lowerInvariantCharacter"], "hostBinding");
  const resolverMethod = record3.resolveOffset;
  requireValue(typeof resolverMethod === "function", "NativeDateHostUnavailable", "resolveOffset");
  const comparerMethod = record3.compareInvariantWord;
  requireValue(comparerMethod === void 0 || typeof comparerMethod === "function", "NativeDateHostUnavailable", "compareInvariantWord");
  const lowererMethod = record3.lowerInvariantCharacter;
  requireValue(lowererMethod === void 0 || typeof lowererMethod === "function", "NativeDateHostUnavailable", "lowerInvariantCharacter");
  const material2 = checkedMaterial(record3.material, identity2, sourceHostIdentity);
  const body = { kind: "NativeDateContextSnapshot", formatVersion: "1.0", material: material2 };
  const snapshot = deepFreeze({ ...body, snapshotHash: contentHash(json18(body)) });
  if (original)
    requireValue(same27(snapshot, original), "NativeDateRestorationMismatch", "snapshot");
  const receiver = Object.freeze({
    material: material2,
    resolveOffset: resolverMethod,
    ...comparerMethod === void 0 ? {} : { compareInvariantWord: comparerMethod },
    ...lowererMethod === void 0 ? {} : { lowerInvariantCharacter: lowererMethod }
  });
  const hostResolver = resolverMethod.bind(receiver);
  const hostComparer = comparerMethod?.bind(receiver);
  const hostLowerer = lowererMethod?.bind(receiver);
  const resolveOffset = (query) => {
    const fixed = structuredClone(query);
    exact(fixed, ["kind", "ticks", "source"], [], "offsetQuery");
    requireValue(fixed.kind === "utc" || fixed.kind === "local", "InvalidNativeDateOffsetQuery", "kind");
    requireValue(fixed.source === "hostNow" || fixed.source === "parsed", "InvalidNativeDateOffsetQuery", "source");
    dateTimeTicks(fixed.ticks, "offsetQuery.ticks");
    const result = hostResolver(deepFreeze(fixed));
    exact(result, ["offsetTicks"], ["ambiguousLocalDst"], "offsetResult");
    offsetTicks(result.offsetTicks);
    requireValue(result.ambiguousLocalDst === void 0 || typeof result.ambiguousLocalDst === "boolean", "InvalidNativeDateOffsetResult", "ambiguousLocalDst");
    return deepFreeze(structuredClone(result));
  };
  const compareInvariantWord = (query) => {
    requireValue(hostComparer, "DependencyIncomplete", "nativeDateHost.compareInvariantWord");
    const fixed = structuredClone(query);
    exact(fixed, ["candidate", "token"], [], "wordQuery");
    requireValue(typeof fixed.candidate === "string" && typeof fixed.token === "string", "InvalidNativeInvariantDateWordQuery", "wordQuery");
    const result = hostComparer(deepFreeze(fixed));
    requireValue(typeof result === "boolean", "InvalidNativeInvariantDateWordResult", "compareInvariantWord");
    return result;
  };
  const capability2 = Object.freeze({});
  const lowerInvariantCharacter = (query) => {
    requireValue(hostLowerer, "DependencyIncomplete", "nativeDateHost.lowerInvariantCharacter");
    const fixed = structuredClone(query);
    exact(fixed, ["value"], [], "characterQuery");
    requireValue(typeof fixed.value === "string" && fixed.value.length === 1, "InvalidNativeInvariantDateCharacterQuery", "value");
    const result = hostLowerer(deepFreeze(fixed));
    requireValue(typeof result === "string" && result.length === 1, "InvalidNativeInvariantDateCharacterResult", "lowerInvariantCharacter");
    return result;
  };
  retainedContexts.set(capability2, { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
  return capability2;
}
async function captureNativeDateContext(service2, identity2, signal) {
  signal?.throwIfAborted();
  const host = hostService(service2), fixedIdentity = checkedIdentity2(identity2);
  const binding = await host.capture.call(host.service, fixedIdentity, signal);
  signal?.throwIfAborted();
  checkHostUnchanged(host);
  return issue2(binding, fixedIdentity, host.sourceHostIdentity);
}
async function restoreNativeDateContext(service2, identity2, snapshot, signal) {
  signal?.throwIfAborted();
  const host = hostService(service2), fixedIdentity = checkedIdentity2(identity2);
  const original = deepFreeze(structuredClone(snapshot));
  const body = exact(original, ["kind", "formatVersion", "material", "snapshotHash"], [], "snapshot");
  requireValue(body.kind === "NativeDateContextSnapshot" && body.formatVersion === "1.0", "NativeDateSnapshotMismatch", "snapshot");
  checkedMaterial(original.material, fixedIdentity, host.sourceHostIdentity);
  requireValue(contentHash(json18({ kind: original.kind, formatVersion: original.formatVersion, material: original.material })) === sha256(original.snapshotHash), "NativeDateSnapshotHashMismatch", "snapshotHash");
  const binding = await host.restore.call(host.service, original, signal);
  signal?.throwIfAborted();
  checkHostUnchanged(host);
  return issue2(binding, fixedIdentity, host.sourceHostIdentity, original);
}
function retained2(value, identity2) {
  const context2 = retainedContexts.get(value);
  requireValue(context2, "TrustedNativeDateContextRequired", "dateContext");
  requireValue(same27(context2.snapshot.material.identity, checkedIdentity2(identity2)), "NativeDateIdentityMismatch", "dateContext.identity");
  return context2;
}
function nativeDateContextSnapshot(value, identity2) {
  return retained2(value, identity2).snapshot;
}
function nativeDateParseEnvironment(value, identity2) {
  const { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter } = retained2(value, identity2);
  return Object.freeze({ context: snapshot.material.context, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
}

// dist/runtime/view-date-context.js
var viewNativeDateContextPath = "defaults/datalist/view/fixed-native-date-context.json";
var viewRawFilterBaselinePath = "defaults/datalist/view/fixed-filter-baseline.json";
var viewRawFilterOutputPath = "defaults/datalist/view/fixed-filter-output.json";
function retainViewNativeDateContext(options, resources) {
  const { nativeDateContext: context2, nativeDateContextIdentity: identity2 } = options;
  if (context2 === void 0 && identity2 === void 0)
    return void 0;
  requireValue(context2 && identity2, "DependencyIncomplete", "nativeDateContext");
  const snapshot = nativeDateContextSnapshot(context2, identity2), content = JSON.stringify(snapshot);
  resources.push({ relativePath: viewNativeDateContextPath, content, contentHash: resourceDigest(content), kind: "Default" });
  return nativeDateParseEnvironment(context2, identity2);
}
async function restoreViewNativeDateContext(service2, identity2, resources, signal) {
  const records = resources.filter((resource) => resource.relativePath === viewNativeDateContextPath);
  if (records.length === 0)
    return void 0;
  requireValue(records.length === 1 && records[0].kind === "Default" && resourceDigest(records[0].content) === records[0].contentHash, "NativeDateSnapshotHashMismatch", "dateContext");
  const snapshot = JSON.parse(records[0].content);
  const context2 = await restoreNativeDateContext(service2, identity2, snapshot, signal);
  return nativeDateParseEnvironment(context2, identity2);
}

// dist/runtime/native-filter-metadata-context.js
async function readNativeFilterMetadataContext(host, listId, source3, categoryId, listSetId, signal) {
  const store = host.executionStore;
  if (store === void 0)
    return null;
  const identity2 = host.task, tasks = await store.getTasksByPlanAsync(identity2.TenantId, identity2.PlanId, signal), selected2 = tasks.filter((task) => task.TenantId === identity2.TenantId && task.PlanId === identity2.PlanId && task.ChatId === identity2.ChatId).sort((left, right) => left.RunId === right.RunId ? 0 : left.RunId > right.RunId ? -1 : 1);
  for (const task of selected2) {
    const checkpoint = await store.getCheckpointAsync(identity2.TenantId, task.RunId, signal);
    if (checkpoint === null)
      continue;
    const result = readNativeFilterCheckpointMetadata(checkpoint, listId, source3, categoryId, listSetId);
    if (result !== null)
      return result;
  }
  return null;
}

// dist/runtime/native-filter-metadata.js
function readRule(rules, key2) {
  const value = rules.valueKind === "Object" ? rules.tryGetProperty(key2) : void 0, text6 = value?.valueKind === "String" ? value.getString() : null;
  return text6 === null || isBuilderWhitespace(text6) ? null : text6;
}
async function loadNativeFilterMetadata(host, listId, fields, sourceScope, signal) {
  const result = [], queried = /* @__PURE__ */ new Map();
  let appCategories = null;
  for (const original of fields ?? []) {
    const field = original;
    let type3, operators;
    try {
      type3 = nativeFilterEffectiveType(field, host.dateEnvironment);
      operators = nativeFilterAllowedOperators(field, field?.FieldName === "ListDataID" ? "input_number" : type3);
    } catch (error2) {
      if (error2 instanceof NativeFilterClarificationError)
        continue;
      throw error2;
    }
    const selected2 = requireNativeFilterMetadataValue(original);
    if (type3 !== "metadata" && type3 !== "mutiple-metadata") {
      result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: null, MetadataQueryError: null });
      continue;
    }
    const source3 = readRule(selected2.Rules, "source"), category2 = readRule(selected2.Rules, "categoryId");
    if (source3 === null || category2 === null || listId === null) {
      result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: null, MetadataQueryError: "Metadata binding is incomplete in the trusted list definition." });
      continue;
    }
    let cache = queried.get(source3);
    if (cache === void 0) {
      cache = /* @__PURE__ */ new Map();
      queried.set(source3, cache);
    }
    let lookup = cache.get(category2);
    if (lookup === void 0) {
      try {
        let catalog = await readNativeFilterMetadataContext(host, listId, source3, category2, sourceScope?.ListSetId ?? null, signal);
        if (catalog === null && source3 === "app" && sourceScope !== null && host.appResources !== void 0) {
          const scope2 = host.getRequiredApplicationScope();
          if (sourceScope.AppId === scope2.AppId && sourceScope.ListSetId === scope2.ListSetId) {
            appCategories ??= await host.appResources.getAppMetadatasAsync(signal);
            const matches = requireNativeFilterMetadataSequence(appCategories).filter((item) => requireNativeFilterMetadataValue(item).CategoryID.toString() === category2);
            if (matches.length !== 1)
              throw new NativeFilterHostException("InvalidDataException", "The bound metadata category is missing or ambiguous in the source application.");
            const matched = requireNativeFilterMetadataValue(matches[0]), items2 = requireNativeFilterMetadataSequence(matched.Metadatas).filter((item) => requireNativeFilterMetadataValue(item).Status === 1).map((item) => ({ Id: requireNativeFilterMetadataValue(item).ID.toString(), Name: requireNativeFilterMetadataValue(item).Name, Code: requireNativeFilterMetadataValue(item).Code }));
            catalog = { ListId: listId, Source: source3, CategoryId: category2, Items: items2, Name: matched.Name };
          }
        }
        if (catalog === null)
          throw new NativeFilterHostException("NotSupportedException", "No complete metadata options are available for this bound category in the execution context.");
        if (catalog.ListId !== listId || catalog.Source !== source3 || catalog.CategoryId !== category2 || catalog.Items === null || catalog.Items.some((item) => requireNativeFilterMetadataValue(item).Id === null || isBuilderWhitespace(requireNativeFilterMetadataValue(item).Id) || requireNativeFilterMetadataValue(item).Name === null || isBuilderWhitespace(requireNativeFilterMetadataValue(item).Name)) || new Set(catalog.Items.map((item) => requireNativeFilterMetadataValue(item).Id)).size !== catalog.Items.length)
          throw new NativeFilterHostException("InvalidDataException", "The metadata query returned an invalid identity, duplicate IDs or another source/category.");
        lookup = { Value: catalog, Error: null };
      } catch (error2) {
        if (!["NotSupportedException", "IO.InvalidDataException", "InvalidDataException", "UnauthorizedAccessException", "Akmii.AIBuilder.Engine.Errors.AIBuilderValidationException"].includes(nativeFilterExceptionType(error2) ?? ""))
          throw error2;
        lookup = { Value: null, Error: nativeFilterExceptionMessage(error2) };
      }
      cache.set(category2, lookup);
    }
    result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: lookup.Value, MetadataQueryError: lookup.Error });
  }
  return result;
}

// dist/runtime/native-filter-target.js
async function resolveNativeFilterTarget(host, path, signal) {
  const knowledge = host.knowledge, definition = knowledge === void 0 ? await host.getOrInitializeDefinitionAsync(signal) : null;
  return routeNativeFilterTarget(path, definition, knowledge, host.hashContext, (value) => host.tryParseInt32(value));
}

// dist/runtime/native-filter-formula-validation.js
async function validateNativeFilterFormulas(host, value, signal) {
  const expressions = collectNativeFilterFormulaExpressions(value);
  if (expressions.length === 0)
    return;
  const resources = [];
  for (const path of ["schemas/workflow/formula/schema.json", "schemas/workflow/function/index.json", "schemas/workflow/formula/expression/schema.json"]) {
    const document = await host.resourceCatalog.GetAsync(path, ["workflow"], signal);
    if (document === null)
      throw new NativeFilterClarificationError(`Formula validation resource '${path}' is unavailable.`);
    resources.push(document);
  }
  const requirements2 = host.createChildRequirementsFromCurrentTaskAndParent();
  for (const expression of expressions) {
    const formula = host.createWorkflowFormulaAgentContext(requirements2, collectNativeFilterFormulaFunctions(expression)), context2 = host.createValidationContext(resources, resources[resources.length - 1].Content, ["workflow"]), issues = await host.validateArtifactAsync(context2, expression, formula, signal);
    if (issues.Count > 0)
      throw new NativeJsonValueError("ArgumentException", "Filter formula failed validation: " + serializeNativeJson(issues.IssuesJson, { kind: "json-element" }));
  }
}

// dist/runtime/native-filter-configure.js
var nullableText = { kind: "string", nullable: true };
var fieldsType = { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata };
var argument = (message) => {
  throw new NativeJsonValueError("ArgumentException", message);
};
var nonnull = (value) => {
  if (value === null)
    throw new NativeFilterNullReferenceError();
  return value;
};
function inputError(error2) {
  return error2 instanceof NativeFilterClarificationError || [
    "ArgumentException",
    "ArgumentNullException",
    "ArgumentOutOfRangeException",
    "JsonException",
    "JsonReaderException",
    "Text.Json.JsonException",
    "Text.Json.JsonReaderException",
    "IO.InvalidDataException",
    "InvalidDataException",
    "InvalidOperationException",
    "Json.Schema.JsonSchemaException"
  ].includes(nativeFilterExceptionType(error2) ?? "");
}
var NativeFilterConfigureExecution = class {
  host;
  constructor(host) {
    this.host = host;
  }
  failure(path, error2) {
    const message = nativeFilterExceptionMessage(error2), clarification = error2 instanceof NativeFilterClarificationError;
    return this.host.contextKind === "AppKnowledge" ? { Kind: "Rejected", Code: clarification ? "knowledge_filter_needs_clarification" : "knowledge_filter_invalid", Message: message } : clarification ? { Kind: "NeedsClarification", Path: path, Question: message, Candidates: error2.candidates } : { Kind: "ValidationFailed", Path: path, Errors: [message] };
  }
  async execute(path, mode, requirement, signal, source3 = null) {
    try {
      if (path === null || isBuilderWhitespace(path))
        argument("path is required.");
      if (requirement === null || requirement.valueKind === "Null" || requirement.valueKind === "Undefined")
        argument("requirement is required; use [] with mode auto or replace to clear filters. Null is not accepted.");
      mode ??= "auto";
      if (!["auto", "create", "modify", "replace", "append", "delete"].includes(mode))
        argument("Invalid filter mode.");
      const target2 = await resolveNativeFilterTarget(this.host, path, signal), type3 = target2.Type, originalCurrent = target2.Current, current = mode === "replace" && !["Array", "Null"].includes(originalCurrent.valueKind) ? new NativeJsonElement("[]") : new NativeJsonElement(normalizeNativeFilterCurrentElement(originalCurrent, this.host.allocateFilterKeys()).json);
      let listId = source3?.ListId ?? target2.ListId, sourceScope = null;
      const currentList = this.host.contextKind === "List" && this.host.listDefinition !== null ? this.host.createListFrameFromCurrentDefinition(this.host.listDefinition) : this.host.scopedListFrame, usesCurrentList = listId === null && (type3 === "list-layout" || target2.Owner.get("attrs")?.get("listtype")?.getValue("System.String") === "current");
      if (usesCurrentList && currentList !== null)
        listId = currentList.ListInfo.ListId;
      if (source3 === null && this.host.contextKind === "AppKnowledge") {
        const selected2 = this.host.resolveKnowledgeSource(listId);
        source3 = { ListId: selected2.ListID, Fields: selected2.Fields };
        sourceScope = { AppId: selected2.AppID, ListSetId: selected2.ListSetID };
      }
      let fields = source3 === null ? null : nativeFilterSourceFields(source3);
      if (fields === null && usesCurrentList && currentList !== null)
        fields = nativeFilterScopeFields(currentList.Fields);
      if (fields === null && listId !== null && this.host.dataLists !== void 0) {
        try {
          const metadata2 = await this.host.dataLists.getDataListMetadataAsync(listId, signal);
          if (metadata2 !== null && metadata2.ListId === listId) {
            fields = metadata2.Fields;
            sourceScope = { AppId: metadata2.AppId, ListSetId: metadata2.ListSetId };
          }
        } catch (error2) {
          if (nativeFilterExceptionType(error2) !== "NotSupportedException")
            throw error2;
        }
      }
      if (source3 === null && this.host.contextKind === "Collection") {
        const intentFields = readNativeFilterTrustedControlFields(nonnull(this.host.collectionControlIntent));
        if (fields === null)
          fields = intentFields;
        else if (intentFields !== null && intentFields.length > 0) {
          const existing = fields;
          fields = [...fields, ...intentFields.filter((candidate3) => existing.every((field) => ordinalIgnoreCaseKey(nonnull(field).FieldName ?? "") !== ordinalIgnoreCaseKey(nonnull(candidate3).FieldName ?? "")))];
        }
      }
      const layout = this.host.layoutRequirements;
      if (source3 === null && this.host.contextKind === "ListLayout" && layout !== null && (listId === null || listId === layout.ListInfo.ListId))
        fields = nativeFilterScopeFields(layout.Fields);
      const value = nonnull(requirement), contracts2 = value.valueKind === "Array" && value.getArrayLength() === 0 ? null : await loadNativeFilterMetadata(this.host, listId, fields, sourceScope, signal), state2 = { Kind: "filter-plan", Path: path, Mode: mode, ControlType: type3, CurrentFilter: current, Fields: fields, Legacy: false, FieldContracts: contracts2, BoundListId: target2.IsLookupControlFilter ? listId : null };
      if (value.valueKind === "String" || containsNativeFilterFormulaRequirement(value)) {
        const payload = { requirement: value, mode, currentFilter: current, controlType: type3, listId, fieldMetadata: fields, fieldContracts: contracts2, approvedDesign: this.approvedDesign() }, payloadType = { kind: "object", name: "FilterPlanningInput", members: [
          { name: "requirement", type: { kind: "json-element" } },
          { name: "mode", type: nullableText },
          { name: "currentFilter", type: { kind: "json-element" } },
          { name: "controlType", type: nullableText },
          { name: "listId", type: nullableText },
          { name: "fieldMetadata", type: fieldsType },
          { name: "fieldContracts", type: { kind: "array", element: nativeFilterFieldContractJsonType } },
          { name: "approvedDesign", type: nullableText }
        ] }, request = nativeChildAgentRequest({ AgentType: "FilterPlanningAgent", UserMessage: serializeNativeJson(payload, payloadType, nativeFilterJsonOptions), DisplayTitle: "Plan filter changes" }), sequence = await this.host.createChildAgentSequenceAsync([request], signal);
        return { Kind: "WaitForChildAgents", Sequence: sequence, ContinuationState: state2 };
      }
      let plan2;
      if (value.valueKind === "Array" && value.getArrayLength() === 0)
        plan2 = { Operation: mode === "create" || mode === "append" ? mode : "clear", Conditions: [], Changes: [], Unresolved: [] };
      else {
        const structured = normalizeNativeFilterPlanRequirement(value, this.host), array4 = structured.valueKind === "Array";
        plan2 = array4 ? { Operation: "replace", Conditions: deserializeNativeJson(structured.getRawText(), { kind: "array", element: nativeFilterInputJsonType, collection: "System.Collections.Generic.List`1" }, nativeFilterJsonOptions), Changes: [], Unresolved: [] } : deserializeNativeJson(structured.getRawText(), nativeFilterPlanJsonType, nativeFilterJsonOptions);
        if (plan2 === null)
          argument("A structured filter requirement must be an object or condition array.");
        if (array4 || structured.tryGetProperty("operation") === void 0) {
          if (mode === "auto" && current.getArrayLength() !== 0)
            throw new NativeFilterClarificationError("Specify append, modify or replace for an existing filter.");
          plan2.Operation = mode === "modify" ? "update" : mode === "auto" ? "create" : mode;
        }
      }
      return await this.apply(state2, plan2, null, signal);
    } catch (error2) {
      if (inputError(error2))
        return this.failure(path, error2);
      throw error2;
    }
  }
  async resume(continuationState, childResults, signal) {
    const state2 = readNativeFilterConfigureState(continuationState);
    try {
      const target2 = await resolveNativeFilterTarget(this.host, nonnull(state2).Path, signal);
      if (state2?.BoundListId == null && target2.IsLookupControlFilter)
        return { Kind: "Rejected", Code: "lookup_filter_requires_reconfiguration", Message: "This pending lookup filter has no recorded source list. Configure the filter again for the current bound list." };
      if (childResults.length !== 1 || !childResults[0].IsSuccessful || childResults[0].Artifact?.ArtifactType !== "data-filter-plan")
        argument("FilterPlanningAgent did not submit a validated plan.");
      const planned = readNativeFilterPlanArtifact(childResults[0].Artifact.Content);
      if (planned === null)
        argument("Missing filter plan.");
      return await this.apply(nonnull(state2), planned.Plan, planned.Formulas, signal, target2);
    } catch (error2) {
      if (inputError(error2))
        return this.failure(nonnull(state2).Path, error2);
      throw error2;
    }
  }
  approvedDesign() {
    if (this.host.contextKind !== "AppKnowledge" || this.host.task.TaskInput == null)
      return null;
    try {
      return this.host.readKnowledgeExecutionInput(this.host.task.TaskInput)?.ApprovedDesign ?? null;
    } catch (error2) {
      if (["JsonException", "JsonReaderException", "Text.Json.JsonException", "Text.Json.JsonReaderException"].includes(nativeFilterExceptionType(error2) ?? ""))
        return null;
      throw error2;
    }
  }
  async apply(state2, plan2, formulas, signal, resolvedTarget) {
    const target2 = resolvedTarget ?? await resolveNativeFilterTarget(this.host, state2.Path, signal), bound = state2.BoundListId ?? null;
    if (bound !== null && (!target2.IsLookupControlFilter || target2.ListId !== bound || target2.Type !== state2.ControlType))
      throw new NativeFilterClarificationError(`The lookup must be bound to the planned source list '${bound}' before applying its filter.`);
    const current = bound !== null && state2.Fields !== null && state2.CurrentFilter.valueKind === "Array" && state2.CurrentFilter.getArrayLength() > 0 && !["clear", "replace", "create"].includes(plan2?.Operation ?? "") ? normalizeNativeLookupFilterFields(state2.CurrentFilter, state2.Fields, this.host.hashContext) : state2.CurrentFilter;
    const result = applyNativeFilterRawSchema(current, plan2, {
      mode: state2.Mode,
      controlType: state2.ControlType,
      formulas,
      resolveLookupFields: bound !== null,
      fields: state2.Fields,
      fixedKeys: this.host.allocateFilterKeys(),
      outputSchema: this.host.outputSchema,
      ...this.host.dateEnvironment === void 0 ? {} : { dateEnvironment: this.host.dateEnvironment }
    });
    let value = new NativeJsonElement(result.json);
    if (!state2.Legacy && state2.Fields === null && value.getArrayLength() > 0)
      throw new NativeFilterClarificationError("Field metadata for the bound data source is unavailable; supply source.listId and source.fields from the user-provided field definitions before changing filters.");
    value = new NativeJsonElement(resolveNativeFilterMetadata(value, state2.FieldContracts, current, this.host.hashContext));
    validateNativeFilterOutputRawSchema(value, this.host.outputSchema, null, this.host.dateEnvironment);
    if (!state2.Legacy)
      await validateNativeFilterFormulas(this.host, value, signal);
    target2.set(value);
    const definition = new NativeJsonElement(target2.Root.toJsonString());
    await this.host.setDefinitionAsync(definition, signal);
    return { Kind: "Success", Path: state2.Path, Value: value, Operation: plan2.Operation, Definition: definition, AllocatedKeys: result.allocatedKeys };
  }
};

// dist/runtime/prepare-view.js
async function viewResource(options, snapshot, path, kind, filter, signal) {
  const current = options.currentResources?.get(snapshot.ref.snapshotHash);
  if (current)
    return filter ? current.filterSchema(signal) : current.get(path, signal);
  const bound = filter ? await snapshot.resolveSchema({ usage: "filter-output", agentType: "FilterPlanningAgent" }, signal) : void 0;
  const document = bound?.document ?? await snapshot.get(path, signal);
  requireValue((!bound || bound.usage === "filter-output" && bound.sourcePath === path && bound.sourceHash === document.contentHash) && document.relativePath === path && document.kind === kind && resourceDigest(document.content) === document.contentHash, "ViewSourceMismatch", path);
  return { relativePath: path, kind, content: document.content, contentHash: document.contentHash };
}
var ViewPreparer = class {
  options;
  compiler;
  previous;
  constructor(options) {
    this.options = options;
  }
  /** Original requirement bytes enter the complete Source execution before provider JSON projection. */
  async prepareNativeFilterRequirement(path, mode, requirement, source3 = null, signal) {
    requireValue(this.options.nativeFilterHost, "DependencyIncomplete", "nativeFilterExecutionHost");
    signal?.throwIfAborted();
    return new NativeFilterConfigureExecution(this.options.nativeFilterHost).execute(path, mode, requirement, signal, source3);
  }
  /** Actual retained child result/continuation data uses the same Source Apply path. */
  async resumeNativeFilterRequirement(state2, children, signal) {
    requireValue(this.options.nativeFilterHost, "DependencyIncomplete", "nativeFilterExecutionHost");
    signal?.throwIfAborted();
    return new NativeFilterConfigureExecution(this.options.nativeFilterHost).resume(state2, children, signal);
  }
  async prepareLayoutUpdate(inputValue2, signal) {
    const input2 = deepFreeze(structuredClone(inputValue2)), snapshot = this.options.viewSnapshot;
    requireValue(snapshot.ref.agentType === "ListLayoutAgent", "SnapshotBindingMismatch", "viewSnapshot");
    signal?.throwIfAborted();
    const path = nativeLayoutResources(input2.baseline.Type).schema;
    const resources = [await viewResource(this.options, snapshot, path, "Schema", false, signal)];
    const candidate3 = { ...prepareViewLayoutUpdate(input2, resources), baselineEvidence: input2.baselineEvidence };
    signal?.throwIfAborted();
    this.options.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "prepare",
      status: "HardValidated",
      context: { ...this.options.context, objectKind: "View", operation: "Update" },
      details: { layoutType: input2.baseline.Type, changeKind: input2.change.kind }
    });
    return deepFreeze({ candidate: candidate3, resources, resourceSnapshotHashes: [snapshot.ref.snapshotHash] });
  }
  /** One public call reads fixed inputs, builds, validates once, checks diff and freezes the artifact. */
  async prepareView(inputValue2, fixed, signal) {
    return this.prepare(inputValue2, fixed, signal);
  }
  /** Explicit complete Update resolves current metadata and retains the observed native JSON carrier. */
  async prepareFilterUpdate(inputValue2, baselineLayoutView, fixed, signal) {
    return this.prepare(inputValue2, fixed, signal, baselineLayoutView);
  }
  async prepare(inputValue2, fixed, signal, baselineLayoutView) {
    const observation = new ExecutionObservation(this.options.now), total = observation.stage("prepare");
    const context2 = { ...this.options.context, objectKind: "View", operation: "Update" };
    let initialized = false;
    const stage = async (phase, action) => {
      const finish3 = observation.stage(phase), start = performance6.now();
      this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase });
      try {
        const value = await action();
        finish3("Succeeded");
        this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase, status: "Succeeded", durationMs: performance6.now() - start });
        return value;
      } catch (error2) {
        finish3("Failed");
        this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase, status: "Failed", durationMs: performance6.now() - start });
        throw error2;
      }
    };
    this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase: "prepare" });
    try {
      checkViewPrepareInput(inputValue2);
      const input2 = structuredClone(inputValue2);
      if (baselineLayoutView !== void 0)
        requireValue(canonicalJson(JSON.parse(baselineLayoutView)) === canonicalJson(input2.baseline.LayoutView), "BaselineCodecMismatch", "baselineLayoutView");
      requireValue(resourceDigest(canonicalJson(input2.baseline)) === sha256(input2.baselineEvidence.contentHash), "BaselineHashMismatch", "baselineEvidence");
      const inputHash = resourceDigest(canonicalJson(baselineLayoutView === void 0 ? input2 : { input: input2, baselineLayoutView }));
      const { viewSnapshot, filterSnapshot } = this.options;
      requireValue(filterSnapshot, "SnapshotBindingMismatch", "filterSnapshot");
      requireValue(viewSnapshot.ref.agentType === "ListLayoutAgent" && filterSnapshot.ref.agentType === "FilterPlanningAgent" && canonicalJson(viewSnapshot.ref.release) === canonicalJson(filterSnapshot.ref.release), "SnapshotBindingMismatch", "snapshots");
      const schemas = await stage("read", async () => {
        const filter = await viewResource(this.options, filterSnapshot, "schemas/data-filter/schema.json", "Schema", true, signal);
        const layoutPath = nativeLayoutResources(input2.baseline.Type).schema;
        const layout = await viewResource(this.options, viewSnapshot, layoutPath, "Schema", false, signal);
        return { filter, layout };
      });
      const resourceSnapshotHashes = [sha256(viewSnapshot.ref.snapshotHash), sha256(filterSnapshot.ref.snapshotHash)];
      const resources = [schemas.filter, schemas.layout];
      const nativeDateEnvironment = retainViewNativeDateContext(this.options, resources);
      if (baselineLayoutView !== void 0)
        resources.push({
          relativePath: viewRawFilterBaselinePath,
          content: baselineLayoutView,
          contentHash: resourceDigest(baselineLayoutView),
          kind: "Default"
        });
      const validator = await stage("compile", () => {
        const reused = this.compiler?.hash === schemas.filter.contentHash;
        const finish3 = observation.stage("startup");
        if (!reused) {
          initialized = true;
          this.compiler = { hash: schemas.filter.contentHash, validator: compileViewFilterSchema(JSON.parse(schemas.filter.content)) };
        }
        finish3("Succeeded", { initializations: reused ? 0 : 1, reuses: reused ? 1 : 0 });
        return this.compiler.validator;
      });
      const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : void 0);
      const rightReplacements = /* @__PURE__ */ new Set();
      if (reusable && baselineLayoutView !== void 0) {
        const rebuilt = buildViewFilter(input2, rightReplacements, baselineLayoutView);
        requireValue(canonicalJson(rebuilt.definition) === canonicalJson(reusable.candidate.input.definition) && canonicalJson(rebuilt.allocatedKeys) === canonicalJson(reusable.allocatedKeys), "FixedArtifactMismatch", "filterDefinition");
        const rawOutput = encodeNativeViewFilterDateRights(baselineLayoutView, rebuilt.definition.LayoutView, input2.approvedPaths[0].slice("/LayoutView".length), rightReplacements, rebuilt.normalizedCurrentJson);
        resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput, contentHash: resourceDigest(rawOutput), kind: "Default" });
      }
      if (reusable) {
        exact(reusable, [
          "kind",
          "policy",
          "inputHash",
          "candidateHash",
          "artifactHash",
          "resourceSnapshotHashes",
          "schemas",
          "rulesHash",
          "validationPasses",
          "candidate",
          "diffPaths",
          "allocatedKeys",
          "projectionIgnored",
          "payloadRemoved"
        ], [], "prepared");
        const { artifactHash, ...material2 } = reusable;
        requireValue(reusable.kind === "PreparedView" && reusable.inputHash === inputHash && reusable.rulesHash === VIEW_RULES_HASH && resourceDigest(canonicalJson(material2)) === artifactHash && resourceDigest(canonicalJson(reusable.candidate.input.definition)) === reusable.candidateHash && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes) && canonicalJson(reusable.schemas) === canonicalJson(resources), "FixedArtifactMismatch", "prepared");
      }
      let prepared2;
      const reusedValidation = reusable !== void 0 && reusable === this.previous;
      if (reusedValidation)
        prepared2 = reusable;
      else {
        const built = await stage("build", () => reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] } : buildViewFilter(input2, rightReplacements, baselineLayoutView));
        if (!reusable && baselineLayoutView !== void 0) {
          const rawOutput2 = encodeNativeViewFilterDateRights(baselineLayoutView, built.definition.LayoutView, input2.approvedPaths[0].slice("/LayoutView".length), rightReplacements, built.normalizedCurrentJson);
          resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput2, contentHash: resourceDigest(rawOutput2), kind: "Default" });
        }
        const rawOutput = resources.find((resource) => resource.relativePath === viewRawFilterOutputPath)?.content;
        const dateEnvironment = rawOutput === void 0 ? nativeDateEnvironment : withNativeFilterDateSource(nativeDateEnvironment, rawOutput, input2.approvedPaths[0].slice("/LayoutView".length));
        const projectionIgnored = await stage("validate", () => validateViewFilter(input2, built.definition, validator, dateEnvironment));
        const result = await stage("diff", () => finishViewFilter(input2, built, resources, projectionIgnored));
        const material2 = {
          ...result,
          kind: "PreparedView",
          policy: "ProductChangeScopedCompatibility",
          inputHash,
          candidateHash: resourceDigest(canonicalJson(built.definition)),
          resourceSnapshotHashes,
          schemas: resources,
          rulesHash: sha256(VIEW_RULES_HASH),
          validationPasses: 1
        };
        prepared2 = { ...material2, artifactHash: resourceDigest(canonicalJson(material2)) };
        if (reusable)
          requireValue(prepared2.artifactHash === reusable.artifactHash, "FixedArtifactMismatch", "prepared");
        prepared2 = deepFreeze(prepared2);
        this.previous = prepared2;
      }
      signal?.throwIfAborted();
      total("Prepared", { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
      requireValue(prepared2.candidate.input.objectKind === "View", "FixedArtifactMismatch", "objectKind");
      const definition = prepared2.candidate.input.definition;
      const statistics = observation.summary("Prepared", {
        fields: input2.fields.values.length,
        nodes: resolveJsonProperty(definition, input2.approvedPaths[0]).current.reduce((count, node) => count + 1 + (node.conditions?.length ?? 0), 0),
        inputBytes: Buffer.byteLength(canonicalJson(input2)),
        artifactBytes: Buffer.byteLength(canonicalJson(prepared2)),
        temperature: initialized ? "cold" : "warm"
      });
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: { ...context2, artifactHash: prepared2.artifactHash }, phase: "prepare", status: "Prepared", durationMs: statistics.durationMs });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      return { prepared: prepared2, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared2.allocatedKeys.length };
    } catch (error2) {
      total("Failed");
      this.options.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "Runtime",
        context: context2,
        phase: "prepare",
        status: "Failed",
        errorCode: error2 instanceof ProtocolError ? error2.code : "ViewPrepareFailed",
        retryDisposition: "none",
        details: { invalidPaths: error2 instanceof ProtocolError ? [error2.path] : [] }
      });
      const statistics = observation.summary("Failed");
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase: "prepare", status: "Failed", durationMs: statistics.durationMs });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      throw error2;
    }
  }
};

// dist/runtime/prepare-view-create.js
import { performance as performance7 } from "node:perf_hooks";
var json19 = (value) => value;
var VIEW_CREATE_RULES_HASH = contentHash({ create: view_create_source_generated_default.rulesHash, filter: VIEW_RULES_HASH, contract: view_create_source_generated_default.operationHash });
var viewCreateMetadataHash = (input2) => contentHash(json19({
  owner: input2.owner,
  fields: input2.fields,
  ...input2.layout === void 0 ? {} : { layoutContext: input2.layout.context }
}));
var ViewCreatePreparer = class {
  options;
  validator;
  previous;
  rulesHash;
  constructor(options, revision2) {
    this.options = options;
    requireValue(revision2 === void 0 || revision2 === UAT_VIEW_REVISION_20261106.snapshotHash, "OperationContractMismatch", "create.revision");
    this.rulesHash = revision2 === void 0 ? VIEW_CREATE_RULES_HASH : VIEW_CREATE_REVISION_20261106_RULES_HASH;
  }
  async prepareCreate(inputValue2, fixed, signal) {
    const observation = new ExecutionObservation(this.options.now), total = observation.stage("prepare"), start = performance7.now();
    const context2 = { ...this.options.context, objectKind: "View", operation: "Create" };
    this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase: "prepare" });
    try {
      signal?.throwIfAborted();
      checkViewCreateInput(inputValue2);
      const input2 = structuredClone(inputValue2), inputHash = contentHash(json19(input2));
      requireValue(viewCreateMetadataHash(input2) === input2.metadataEvidence.contentHash, "MetadataHashMismatch", "metadataEvidence");
      const { viewSnapshot, filterSnapshot } = this.options;
      requireValue(filterSnapshot, "SnapshotBindingMismatch", "filterSnapshot");
      requireValue(viewSnapshot.ref.agentType === "ListLayoutAgent" && filterSnapshot.ref.agentType === "FilterPlanningAgent" && canonicalJson(json19(viewSnapshot.ref.release)) === canonicalJson(json19(filterSnapshot.ref.release)), "SnapshotBindingMismatch", "snapshots");
      const filter = await viewResource(this.options, filterSnapshot, "schemas/data-filter/schema.json", "Schema", true, signal);
      const paths = nativeLayoutResources(input2.layout?.type ?? 0);
      const layout = await viewResource(this.options, viewSnapshot, paths.schema, "Schema", false, signal);
      const resources = [filter, layout];
      if (input2.layout) {
        resources.push(await viewResource(this.options, viewSnapshot, paths.sample, "Sample", false, signal));
      }
      const resourceSnapshotHashes = [viewSnapshot.ref.snapshotHash, filterSnapshot.ref.snapshotHash];
      if (input2.target.listType === 16) {
        const listSnapshot = this.options.listSnapshot;
        requireValue(listSnapshot && listSnapshot.ref.agentType === "ListAgent" && canonicalJson(json19(listSnapshot.ref.release)) === canonicalJson(json19(viewSnapshot.ref.release)), "SnapshotBindingMismatch", "listSnapshot");
        resources.push(await viewResource(this.options, listSnapshot, "samples/datalist/listinfo/library-list-system-fields.json", "Sample", false, signal));
        resourceSnapshotHashes.push(listSnapshot.ref.snapshotHash);
      }
      const dateEnvironment = retainViewNativeDateContext(this.options, resources);
      const cold = !this.validator;
      this.validator ??= compileViewFilterSchema(JSON.parse(filter.content));
      const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : void 0);
      if (reusable) {
        exact(reusable, [
          "kind",
          "policy",
          "inputHash",
          "candidateHash",
          "artifactHash",
          "resourceSnapshotHashes",
          "schemas",
          "rulesHash",
          "validationPasses",
          "candidate",
          "diffPaths",
          "allocatedKeys",
          "projectionIgnored",
          "payloadRemoved"
        ], [], "prepared");
        const { artifactHash, ...material2 } = reusable;
        requireValue(reusable.kind === "PreparedView" && reusable.policy === "ProductStrict" && reusable.inputHash === inputHash && reusable.validationPasses === 1 && reusable.rulesHash === this.rulesHash && contentHash(json19(material2)) === artifactHash && contentHash(json19(reusable.candidate.input.definition)) === reusable.candidateHash && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes) && canonicalJson(json19(reusable.schemas)) === canonicalJson(json19(resources)), "FixedArtifactMismatch", "prepared");
      }
      let prepared2;
      const reusedValidation = reusable !== void 0 && reusable === this.previous;
      if (reusedValidation)
        prepared2 = reusable;
      else {
        const built = reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] } : buildViewCreate(input2, resources);
        const result = finishViewCreate(input2, built, resources, this.validator, dateEnvironment);
        const material2 = {
          ...result,
          kind: "PreparedView",
          policy: "ProductStrict",
          inputHash,
          candidateHash: contentHash(json19(built.definition)),
          resourceSnapshotHashes,
          schemas: resources,
          rulesHash: this.rulesHash,
          validationPasses: 1
        };
        prepared2 = deepFreeze({ ...material2, artifactHash: contentHash(json19(material2)) });
        if (reusable)
          requireValue(prepared2.artifactHash === reusable.artifactHash, "FixedArtifactMismatch", "prepared");
        this.previous = prepared2;
      }
      signal?.throwIfAborted();
      total("Prepared", { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
      const statistics = observation.summary("Prepared", {
        fields: input2.fields.values.length,
        inputBytes: Buffer.byteLength(canonicalJson(json19(input2))),
        artifactBytes: Buffer.byteLength(canonicalJson(json19(prepared2))),
        temperature: cold ? "cold" : "warm"
      });
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: { ...context2, artifactHash: prepared2.artifactHash }, phase: "prepare", status: "Prepared", durationMs: performance7.now() - start });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      return { prepared: prepared2, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared2.allocatedKeys.length };
    } catch (error2) {
      total("Failed");
      this.options.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "Runtime",
        context: context2,
        phase: "prepare",
        status: "Failed",
        errorCode: error2 instanceof ProtocolError ? error2.code : "ViewCreatePrepareFailed",
        retryDisposition: "none",
        details: { invalidPaths: error2 instanceof ProtocolError ? [error2.path] : [] }
      });
      throw error2;
    }
  }
};

// dist/runtime/local-step-store.js
import { randomUUID as randomUUID3 } from "node:crypto";
import { join as join6, resolve as resolve5 } from "node:path";

// dist/contracts/document-library-create.generated.js
var document_library_create_generated_default = { "date": "2026-11-10", "adapterBinding": "codex-native-document-library-v1", "scope": "Type16 root Create with explicit server system-field initialization; Fields omitted", "confirmation": { "source": "Human user in T19 chat, 2026-11-10", "instruction": "接口做了调整，修复了没有传fields的问题，目前不传fields，系统默认字段会自动创建，请重试创建接口调用。" }, "createOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Create", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "automaticReplay": false };
export { asJson3, document_library_create_generated_default, currentAttempt, randomUUID3, LocalWriter, privateDirectory, join6, targetKey, same26, checkPlannedUpdate, plannedDefinition, readPrivate, checkedRun, confirmedSubmission, checkedWorkflowLifecycleInput, workflowLifecycleSource, nextWorkflowLifecyclePhase, workflowLifecycleCallData, decodeWorkflowLifecycleResponse, runFiles, errorCode, atomicReplace, checkIdentity, transitionStep, workflowLifecycleSummary, dependsOn, retainFile, resolve5, requireInstructionSource, createPreparationRevision, ViewCreatePreparer, ViewPreparer, checkBinding, validateWorkflowPreparedBinding, parseEnvelope, interruptedSubmission, validateNoWrite, businessReceipt, connectionOf, validateListWriteReadback, listDefaultStep, fixRequest, viewRawFilterOutputPath, requireListTarget, viewCreateMetadataHash, VIEW_CREATE_REVISION_20261106_RULES_HASH, UAT_VIEW_REVISION_20261106, captureNativeDateContext, restoreViewNativeDateContext, viewRawFilterBaselinePath, listFieldsReadbackCalls, listFieldsReadbackResult, LIST_FIELDS_ABSENT, checkConnection, basicListCreateReadbackCalls, basicListCreateReadbackResult, listDefaultReadbackCalls, listDefaultReadbackResult, checkDefinition, readDefinitionChecks, completeNewFormRequiredFlags, createPrivateFile, planDefinitionEvidence, validateNativeFilterFormulas, managedUpdateInputs, managedUpdate, isDashboardFieldPath, canonicalLocalPath, createRuntimeLogger };
