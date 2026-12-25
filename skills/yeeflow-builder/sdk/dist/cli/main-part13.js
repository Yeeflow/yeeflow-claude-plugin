import "./main-part12.js";
import { checkIdentity, asJson3, same26, connectionOf, native_notification_generated_default, native_public_form_generated_default, interruptedSubmission } from "./main-part6.js";
import { text, exact, requireValue, deepFreeze, normalizedScopes, assertJson, NativeDesignPlanAgentTypes, int64, sha256, registeredTool, pinnedTool, object, matchesMcpEndpoint, isNativeHost, assertAkAgentSecretFree, validatePermissionConfiguration, ProtocolError, readNativeAkAgentDefinition, NativeAkAgentUpdatePlan, validateCompleteNativeAkAgentArtifact, compileNativeJsonSchemaRaw, prepareKnowledgeDefinition, compileNativeFilterOutputSchema, NativeJsonElement, collectNativeFilterFormulaExpressions, scopeAllows, prepareCompleteCustomServiceSave, prepareCustomServiceDefinitionSave, customServiceFromHost, validateCustomCode, prepareAkAgentCreate, prepareAkAgentUpdate, validatePermissionApplication, validateComponentPermissionSnapshot, permissionPrincipalKey, nativeNodeObject, completeNativeAkAgentSelectedSourceBindings, prepareCompleteNativeAkAgentSelectedSource, nativeJsonNodeDeepEquals, initializeCompleteNativeAkAgentListBindings, initializeCompleteNativeAkAgentDocumentSettings, validateHostModelOptions, prepareComponentPermissionChanges, canonicalJson, updateListMetadata, normalizeDataListFieldDefault, isNativeGuid, requireFixedResource, datePickerMode, configureDataListFields, validateSpecifiedDatePickerDefault, hasCalculatedFieldFormula, ListFieldFormulaError, validateDataListFieldRules, ordinalIgnoreCaseKey, validateCalculatedFieldFormulas, compileJsonSchema, evaluateListNotificationMetadata, validateNotificationDelivery, validateNotificationRules, prepareCompletePublicFormUpdate, NativeChildRuntimeError, NativeChildAgentStartMode, trimBuilderWhitespace, isBuilderWhitespace, nativeTaskStep, NativeTaskStatus, NativeSuspendReason, NativeChildAgentSequence, nativeDataListMetadataJsonTypes, __template, nativeControlFormulaArtifactJsonType, nativeContextScopeChainJsonType, emptyNativeContextScope, NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, NativeAgentArtifactSource, resolveNativeWorkflowDelegatedIntent, tryCreateNativeWorkflowFormContextFrame, writeNativeWorkflowFormContextFrame, readNativeWorkflowFormContextFrame, NativeJsonParseError, readNativeContextFrame } from "./main-part0.js";
import { contentHash, akAgentDefinitionFromCarrier, decodeAkAgentCarrier, native_agent_copilot_generated_default, encodeAkAgentCandidate, comparePermissionSnapshot, compareNativeComponentPermissionReadback, decodePermissionApply, native_data_report_generated_default, decodeNumericReceipt, validateResult } from "./main-part2.js";
import { portalApprovedIntentHash, portalIntentOperation, portalExecutionScopeHash, acceptPortalIntentWrite, prepareApprovedPortalIntent, claimApprovedPortalIntent, verifySavedPortalSection, readBackUnknownPortalWrite, fixedAppEngineScope, executeApprovedAppPortalGrantReduction, executeApprovedAppPortalGrantMutation, executeApprovedPortalIntent } from "./main-part12.js";
import { portalRequestHash, portalConnectionHash, observeUnknownPortalWrite, validateNativePortalGrantMutation } from "./main-part10.js";
import { privateDirectory, readPrivate, errorCode, atomicReplace, LocalWriter, validateNativeFilterFormulas } from "./main-part7.js";
import { native_workflow_generated_default, openCurrentResourceAuthority } from "./main-part3.js";
import { native_bundle_generated_default, copilotDeploymentSaveToolHash, native_fields_generated_default, restoreResourceSnapshot } from "./main-part4.js";
import { isMcpPermissionDenied, parseMcpBody, checkBusinessComponentScope, readBusinessComponentDetail, readBusinessComponentContract, decodeKnowledgeDetail, encodeKnowledgeDetail, decodeCustomServiceDetail, encodeCustomServiceDetail, readBusinessComponentSummaries, readBusinessCopilotDeployments, decodeBusinessIdAllocation, decodeUatLayoutMetadataRead, validateFormWire, decodeNotification, encodeNotification, decodePublicForm, decodeUatMetadataReadV2, encodePublicForm } from "./main-part1.js";
import { captureAkAgentCatalogEntry, akAgentResources } from "./main-part11.js";
import { requireListOperation, listCurrentResources, readListFieldFormulaResources, formValidationFields } from "./main-part8.js";
import { notificationDelivery, completeFormResources, nativeChildConfigurationError, nativeChildNotNull, nativeChildArgument, nativeChildRequired, NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames, nativeExecutionStateError, createNativeContextFrame, replaceOrAppendNativeContextFrame, appendNativeContextFrame } from "./main-part9.js";


// dist/runtime/service-portal-store.js
function attemptId(identity2, approvalRef) {
  checkIdentity(identity2);
  text(approvalRef, "approvalRef");
  return contentHash(asJson3({ identity: identity2, approvalRef }));
}
function validateRecord(value, expectedId, identity2, approvalRef) {
  const record3 = exact(value, ["formatVersion", "attemptId", "identity", "approvalRef", "status", "execution"], ["claim", "writeObservation", "outcome", "readback"], "portal record");
  requireValue(record3.formatVersion === "1.0" && record3.attemptId === expectedId && same26(record3.identity, identity2) && record3.approvalRef === approvalRef && ["Prepared", "Claimed", "Accepted"].includes(record3.status), "PortalIntentRecordBindingMismatch", "record");
  const { execution } = record3;
  requireValue(execution.scope.identity && same26(execution.scope.identity, identity2) && execution.scope.approvalRef === approvalRef && execution.scope.intentHash === portalApprovedIntentHash(execution.intent) && execution.scope.applicationId === execution.preparation.request.arguments.applicationId && execution.scope.operation === portalIntentOperation(execution.intent), "PortalIntentRecordBindingMismatch", "execution");
  requireValue(execution.preparation.requestHash === portalRequestHash(execution.preparation.request) && execution.preparation.connectionHash === portalConnectionHash({
    environment: identity2.environment,
    host: identity2.host,
    endpoint: identity2.endpoint,
    connectionIdentity: identity2.connectionIdentity
  }), "PortalIntentRecordBindingMismatch", "preparation");
  if (record3.status === "Prepared") {
    requireValue(!record3.claim && !record3.writeObservation && !record3.outcome, "PortalIntentRecordStateMismatch", "record");
  } else {
    requireValue(record3.claim && record3.claim.scopeHash === portalExecutionScopeHash(execution.scope) && record3.claim.connectionHash === execution.preparation.connectionHash && record3.claim.requestHash === execution.preparation.requestHash, "PortalIntentRecordClaimMismatch", "claim");
    if (record3.status === "Claimed")
      requireValue(!record3.writeObservation && !record3.outcome, "PortalIntentRecordStateMismatch", "record");
    else {
      requireValue(Object.hasOwn(record3, "writeObservation") && Object.hasOwn(record3, "outcome"), "PortalIntentRecordStateMismatch", "record");
      const expected = acceptPortalIntentWrite(execution, record3.claim, record3.writeObservation?.response ?? null);
      const priorUnknown = expected.outcome.status === "Created" && record3.outcome?.status === "Unknown" && same26(record3.outcome, observeUnknownPortalWrite(execution.preparation, record3.claim));
      requireValue(same26(record3.writeObservation ?? null, expected.writeObservation) && (same26(record3.outcome, expected.outcome) || priorUnknown), "PortalIntentRecordReceiptMismatch", "receipt");
    }
  }
  return record3;
}
var ServicePortalIntentStore = class {
  #host;
  #directory;
  constructor(directory, host) {
    this.#directory = directory;
    this.#host = host;
  }
  async path(identity2, approvalRef) {
    const directory = await privateDirectory(this.#directory);
    const id2 = attemptId(identity2, approvalRef), attemptDirectory = await privateDirectory("".concat(directory, "/").concat(id2));
    return { directory: attemptDirectory, path: "".concat(attemptDirectory, "/record.json"), id: id2 };
  }
  async load(path, id2, identity2, approvalRef) {
    try {
      const envelope = exact(JSON.parse(await readPrivate(path)), ["record", "recordHash"], [], "portal store");
      requireValue(envelope.recordHash === contentHash(asJson3(envelope.record)), "PortalIntentRecordHashMismatch", "recordHash");
      return deepFreeze(validateRecord(envelope.record, id2, identity2, approvalRef));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async persist(path, record3) {
    const envelope = { record: record3, recordHash: contentHash(asJson3(record3)) };
    await atomicReplace(path, JSON.stringify(envelope));
  }
  async prepare(input2, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = {
      identity: deepFreeze(structuredClone(input2.identity)),
      approvalRef: text(input2.approvalRef, "approvalRef"),
      catalog: input2.catalog,
      allowedScopes: deepFreeze([...input2.allowedScopes]),
      intent: deepFreeze(structuredClone(input2.intent))
    };
    const execution = await prepareApprovedPortalIntent(this.#host, fixed, signal);
    const { directory, path, id: id2 } = await this.path(fixed.identity, fixed.approvalRef);
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.load(path, id2, fixed.identity, fixed.approvalRef);
      if (current) {
        requireValue(current.status === "Prepared" && same26(current.execution, execution), "PortalIntentAttemptAlreadyExists", "approvalRef");
        return current;
      }
      const record3 = {
        formatVersion: "1.0",
        attemptId: id2,
        identity: fixed.identity,
        approvalRef: fixed.approvalRef,
        status: "Prepared",
        execution
      };
      await _this.persist(path, record3);
      return deepFreeze(record3);
    });
  }
  async status(identity2, approvalRef) {
    const { path, id: id2 } = await this.path(identity2, approvalRef);
    return this.load(path, id2, identity2, approvalRef);
  }
  async claim(input2, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = {
      identity: deepFreeze(structuredClone(input2.identity)),
      approvalRef: text(input2.approvalRef, "approvalRef"),
      allowedScopes: normalizedScopes(input2.allowedScopes)
    };
    const { directory, path, id: id2 } = await this.path(fixed.identity, fixed.approvalRef);
    return new LocalWriter(directory).withWriter(async function() {
      const record3 = await _this.load(path, id2, fixed.identity, fixed.approvalRef);
      requireValue(record3?.status === "Prepared", "PortalIntentNotClaimable", "attempt");
      requireValue(same26(fixed.allowedScopes, record3.execution.scope.resourceScopes), "PortalIntentResourceScopeMismatch", "allowedScopes");
      const { execution } = record3;
      await _this.#host.authorizePreparation(execution.scope, signal);
      const claim = await claimApprovedPortalIntent(_this.#host, execution, signal);
      const next = { ...record3, status: "Claimed", claim };
      await _this.persist(path, next);
      return deepFreeze({ record: next, request: execution.preparation.request, claim });
    });
  }
  async accept(identity2, approvalRef, response3) {
    var _this = this;
    const { directory, path, id: id2 } = await this.path(identity2, approvalRef);
    return new LocalWriter(directory).withWriter(async function() {
      const record3 = await _this.load(path, id2, identity2, approvalRef);
      requireValue(record3?.status === "Claimed" && record3.claim, "PortalIntentReceiptNotExpected", "attempt");
      const accepted = acceptPortalIntentWrite(record3.execution, record3.claim, response3 === null ? null : structuredClone(response3));
      const next = { ...record3, status: "Accepted", ...accepted };
      await _this.persist(path, next);
      return deepFreeze(next);
    });
  }
  async readback(identity2, approvalRef, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const { directory, path, id: id2 } = await this.path(identity2, approvalRef);
    return new LocalWriter(directory).withWriter(async function() {
      const record3 = await _this.load(path, id2, identity2, approvalRef);
      requireValue(record3?.status === "Accepted" && (record3.outcome?.status === "Unknown" || record3.outcome?.status === "Saved"), "PortalIntentReadbackUnavailable", "attempt");
      const result = record3.outcome.status === "Saved" ? await verifySavedPortalSection(_this.#host, record3.execution, record3.outcome, signal) : await readBackUnknownPortalWrite(_this.#host, record3.execution.scope, record3.execution.preparation, record3.outcome, signal);
      const next = { ...record3, readback: asJson3(result) };
      await _this.persist(path, next);
      return deepFreeze(next);
    });
  }
};

// dist/runtime/service-portal-cli.js
var SERVICE_PORTAL_COMMANDS = deepFreeze({
  prepare: "service-portal host-prepare",
  claim: "service-portal host-claim",
  accept: "service-portal host-accept",
  status: "service-portal host-status",
  readback: "service-portal host-readback"
});
var SERVICE_PORTAL_COMMAND_INPUTS = deepFreeze({
  [SERVICE_PORTAL_COMMANDS.prepare]: ["identity", "approvalRef", "intent"],
  [SERVICE_PORTAL_COMMANDS.claim]: ["identity", "approvalRef"],
  [SERVICE_PORTAL_COMMANDS.accept]: ["identity", "approvalRef", "response"],
  [SERVICE_PORTAL_COMMANDS.status]: ["identity", "approvalRef"],
  [SERVICE_PORTAL_COMMANDS.readback]: ["identity", "approvalRef"]
});
var SERVICE_PORTAL_HOST_ACTIONS = deepFreeze([
  "ServicePortal/Create",
  "ServicePortal/Info/Update",
  "ServicePortal/Groups/Update",
  "ServicePortal/Resources/Update",
  "ServicePortal/Permissions/Update",
  "ServicePortal/LoginAuths/Update"
]);
var ServicePortalCliAdapter = class {
  #store;
  #catalog;
  #allowedScopes;
  constructor(directory, host, catalog, allowedScopes) {
    this.#store = new ServicePortalIntentStore(directory, host);
    this.#catalog = catalog;
    this.#allowedScopes = normalizedScopes(allowedScopes);
  }
  async execute(command, raw2, signal) {
    const fields = SERVICE_PORTAL_COMMAND_INPUTS[command];
    requireValue(fields, "ServicePortalCommandUnavailable", "command");
    assertJson(raw2);
    const input2 = deepFreeze(structuredClone(exact(raw2, fields, [], "input")));
    const identity2 = input2.identity;
    checkIdentity(identity2);
    const approvalRef = text(input2.approvalRef, "approvalRef");
    const fixed = { identity: identity2, approvalRef };
    switch (command) {
      case SERVICE_PORTAL_COMMANDS.prepare:
        return this.#store.prepare({
          ...fixed,
          catalog: this.#catalog,
          allowedScopes: this.#allowedScopes,
          intent: input2.intent
        }, signal);
      case SERVICE_PORTAL_COMMANDS.claim:
        return this.#store.claim({ ...fixed, catalog: this.#catalog, allowedScopes: this.#allowedScopes }, signal);
      case SERVICE_PORTAL_COMMANDS.accept: {
        const response3 = input2.response;
        requireValue(response3 === null || typeof response3 === "object" && !Array.isArray(response3), "InvalidPortalMcpResponse", "response");
        return this.#store.accept(identity2, approvalRef, response3);
      }
      case SERVICE_PORTAL_COMMANDS.status:
        return this.#store.status(identity2, approvalRef);
      case SERVICE_PORTAL_COMMANDS.readback:
        return this.#store.readback(identity2, approvalRef, signal);
      default:
        throw new Error("ServicePortalCommandUnavailable");
    }
  }
};

// dist/runtime/app-component-routing.js
var routes = /* @__PURE__ */ new Map([
  [NativeDesignPlanAgentTypes.ApprovalWorkflow, ["workflow-plan", "workflow", "delegate_to_workflow_agent"]],
  [NativeDesignPlanAgentTypes.ScheduledWorkflow, ["workflow-plan", "workflow", "delegate_to_workflow_agent"]],
  [NativeDesignPlanAgentTypes.Dashboard, ["dashboard-plan", "dashboard", "delegate_to_dashboard_agent"]],
  [NativeDesignPlanAgentTypes.DataList, ["datalist-plan", "datalist", "delegate_to_list_agent"]],
  [NativeDesignPlanAgentTypes.DocumentLibrary, ["datalist-plan", "datalist", "delegate_to_list_agent"]],
  [NativeDesignPlanAgentTypes.FormReport, ["formreport-plan", "formreport", "delegate_to_formreport_agent"]],
  [NativeDesignPlanAgentTypes.DataReport, ["datareport-plan", "datareport", "delegate_to_datareport_agent"]],
  [NativeDesignPlanAgentTypes.AkAgent, ["akagent-plan", "akagent", "delegate_to_akagent"]],
  [NativeDesignPlanAgentTypes.Knowledge, ["app-knowledge-plan", "knowledge", "delegate_to_knowledge_agent"]],
  [NativeDesignPlanAgentTypes.Connection, ["app-connection-plan", "connection", "apply_app_connection"]],
  [NativeDesignPlanAgentTypes.CustomService, ["app-custom-service-plan", "custom-service", "delegate_to_custom_service_agent"]],
  [NativeDesignPlanAgentTypes.ServicePortal, ["app-service-portal-plan", "service-portal", "delegate_to_service_portal_agent"]]
]);

// dist/runtime/app-reminder-routing.js
var appListReminderTool = "manage_list_reminders";
function fixedQuery(input2) {
  exact(input2, ["workflowKey"], ["listId"], "query");
  const workflowKey = text(input2.workflowKey, "workflowKey");
  requireValue(workflowKey.trim() === workflowKey, "InvalidAppReminderWorkflowKey", "workflowKey");
  return deepFreeze({ workflowKey, ...Object.hasOwn(input2, "listId") ? { listId: int64(input2.listId, "listId") } : {} });
}
function hash(value) {
  assertJson(value);
  return contentHash(value);
}
async function queryAppListReminders(host, app, input2, signal) {
  const scope2 = fixedAppEngineScope(app), target2 = fixedQuery(input2), { workflowKey, listId: expectedListId } = target2;
  const declaration = host.declarationHash(appListReminderTool);
  requireValue(declaration, "AppReminderHostToolUnavailable", appListReminderTool);
  const declarationHash = sha256(declaration), bindingHash = hash({ scope: scope2, target: target2, declarationHash, tool: appListReminderTool });
  signal?.throwIfAborted();
  const resolved = await host.resolveListWorkflow(deepFreeze({ scope: scope2, target: target2, bindingHash }), signal);
  signal?.throwIfAborted();
  requireValue(resolved && same26(resolved.scope, scope2) && resolved.bindingHash === bindingHash, "AppReminderWorkflowUnconfirmed", "scope");
  exact(resolved.target, ["listId", "workflowKey"], [], "target");
  const listId = int64(resolved.target.listId, "listId");
  requireValue(resolved.target.workflowKey === workflowKey && (expectedListId === void 0 || listId === expectedListId), "AppReminderWorkflowMismatch", "target");
  requireValue(host.declarationHash(appListReminderTool), "AppReminderDeclarationChanged", appListReminderTool);
  const material2 = { scope: scope2, target: { workflowKey, listId }, bindingHash };
  const requestHash = hash(material2), request = deepFreeze({ ...material2, requestHash });
  const receipt = await host.queryListReminders(request, signal);
  signal?.throwIfAborted();
  requireValue(receipt.requestHash === requestHash, "AppReminderReadMismatch", "receipt");
  if (receipt.status === "PermissionDenied")
    return deepFreeze({ status: "PermissionDenied" });
  requireValue(receipt.status === "Completed", "AppReminderQueryUnconfirmed", appListReminderTool);
  const data3 = structuredClone(receipt.data);
  assertJson(data3);
  return deepFreeze({ status: "Completed", target: request.target, data: data3 });
}
var workflowRead = registeredTool("appbuilder_workflow_metadata_get");
var listIndex = registeredTool("appbuilder_list_objects_list");
var bundleRead2 = registeredTool("appbuilder_list_object_get");
var NATIVE_APP_REMINDER_READ_CONTRACTS = deepFreeze({
  [workflowRead]: native_workflow_generated_default.tools[pinnedTool("appbuilder_workflow_metadata_get")].declarationHash,
  [listIndex]: native_bundle_generated_default.tools[pinnedTool("appbuilder_list_objects_list")].declarationHash,
  [bundleRead2]: native_bundle_generated_default.tools[pinnedTool("appbuilder_list_object_get")].declarationHash
});
function nativeListData(body, path) {
  const envelope = object(body, path);
  requireValue(envelope.Status === 0, "AppReminderNativeReadFailed", path);
  return object(envelope.Data, "".concat(path, ".Data"));
}
async function queryNativeAppListReminders(host, app, input2, signal) {
  const scope2 = fixedAppEngineScope(app), query = fixedQuery(input2), { workflowKey } = query;
  const connection3 = connectionOf(scope2.identity), { appId: appId2, applicationId } = scope2;
  requireValue(/^[a-zA-Z0-9_-]{1,200}$/.test(workflowKey), "InvalidAppReminderWorkflowKey", "workflowKey");
  const checkReadAuthority = function() {
    signal?.throwIfAborted();
    requireValue(matchesMcpEndpoint(connection3) && isNativeHost(connection3.host) && same26(host.currentConnection(), connection3), "AppReminderConnectionMismatch", "scope");
    for (const tool2 of [workflowRead, listIndex, bundleRead2]) {
      requireValue(host.declarationHash(tool2), "AppReminderDeclarationChanged", tool2);
    }
  };
  checkReadAuthority();
  await host.authorizeRead(scope2, query, signal);
  const read3 = async function(call) {
    checkReadAuthority();
    const request = deepFreeze(call), declarationHash = NATIVE_APP_REMINDER_READ_CONTRACTS[call.tool];
    const requestHash = hash({ scope: scope2, query, request, declarationHash });
    const receipt = await host.read(scope2, request, requestHash, signal);
    checkReadAuthority();
    requireValue(receipt.requestHash === requestHash, "AppReminderReadMismatch", request.tool);
    return isMcpPermissionDenied(receipt.response) ? null : { data: parseMcpBody(receipt.response) };
  };
  const denied = { status: "PermissionDenied" };
  const metadataRead = await read3({ tool: workflowRead, arguments: { applicationId, key: workflowKey } });
  if (metadataRead === null)
    return denied;
  requireValue(metadataRead.data !== null, "AppReminderWorkflowUnconfirmed", "workflow");
  const workflow = object(metadataRead.data, "workflow");
  requireValue(workflow.AppId === appId2 && workflow.ListSetId === applicationId && workflow.Key === workflowKey && workflow.WorkflowType === 1, "AppReminderWorkflowMismatch", "workflow");
  const listId = int64(workflow.ListId, "workflow.ListId"), workflowId = int64(workflow.ProcessModelId, "workflow.ProcessModelId");
  requireValue((/* @__PURE__ */ new Set([applicationId, listId, workflowId])).size === 3 && (query.listId === void 0 || query.listId === listId), "AppReminderWorkflowMismatch", "listId");
  const indexRead = await read3({ tool: listIndex, arguments: { applicationId, listId } });
  if (indexRead === null)
    return denied;
  const index = object(indexRead.data, "index"), { Items: items2 } = nativeListData(indexRead.data, "index");
  requireValue(Array.isArray(items2) && (index.TotalCount == null || index.TotalCount === 0 || index.TotalCount === items2.length), "AppReminderMappingUnconfirmed", "index");
  const entries = items2.map(function(item) {
    return object(item, "index.Item");
  });
  const matches = entries.filter(function(row) {
    return row.Kind === "WorkflowBundle" && (row.WorkflowKey === workflowKey || row.WorkflowID === workflowId);
  });
  requireValue(matches.length === 1 && matches[0]?.WorkflowKey === workflowKey && matches[0].WorkflowID === workflowId, "AppReminderMappingUnconfirmed", "index");
  const mappingId = int64(matches[0].ObjectID, "index.ObjectID");
  requireValue(![applicationId, listId, workflowId].includes(mappingId) && (matches[0].MappingID == null || matches[0].MappingID === mappingId) && entries.filter(function(row) {
    return row.ObjectID === mappingId;
  }).length === 1, "AppReminderMappingUnconfirmed", "index.MappingID");
  const result = await read3({ tool: bundleRead2, arguments: { applicationId, listId, kind: "WorkflowBundle", objectId: mappingId } });
  if (result === null)
    return denied;
  const bundle = object(nativeListData(result.data, "bundle").WorkflowBundle, "bundle.WorkflowBundle");
  const saved = object(bundle.Workflow, "bundle.Workflow"), mapping = object(bundle.Mapping, "bundle.Mapping");
  requireValue(saved.AppID === appId2 && saved.ListID === listId && saved.ProcModelID === workflowId && saved.Key === workflowKey && saved.WorkflowType === 1 && mapping.ListID === listId && mapping.ID === mappingId && typeof mapping.DefKey === "string" && mapping.DefKey.toUpperCase() === workflowKey.toUpperCase(), "AppReminderBundleMismatch", "bundle");
  requireValue(Array.isArray(bundle.Triggers), "AppReminderTriggerUnconfirmed", "bundle.Triggers");
  const identities2 = /* @__PURE__ */ new Set([applicationId, listId, workflowId, mappingId]);
  const triggers = bundle.Triggers.map(function(value) {
    const row = object(value, "trigger"), id2 = int64(row.ID, "trigger.ID");
    const { Type: type3, Status: status } = row, title = row.Title ?? null, rules = row.Rules ?? null;
    requireValue(!identities2.has(id2) && row.ListID === listId && row.CategoryID === mappingId && row.SendType === 16 && (type3 === 1 || type3 === 3 || type3 === 4) && (status === 0 || status === 1) && (title === null || typeof title === "string") && (rules === null || typeof rules === "string"), "AppReminderTriggerMismatch", "trigger");
    identities2.add(id2);
    return { id: id2, listId, mappingId, type: type3, status, title, rules };
  });
  return deepFreeze({ status: "Completed", target: { workflowKey, listId, workflowId, mappingId }, triggers });
}

// dist/runtime/app-chat-copilot.js
function nativeContext(context2) {
  const { identity: identity2, appId: appId2, applicationId } = fixedAppEngineScope(context2.scope);
  const actionKey = text(context2.actionKey, "actionKey");
  requireValue(Number.isSafeInteger(context2.attempt) && context2.attempt > 0, "BusinessComponentInvalidAttempt", "attempt");
  requireValue(appId2 === 30 || appId2 === 41, "AppChatCopilotUnsupportedApplication", "scope.appId");
  return deepFreeze({ run: identity2, scope: { appId: appId2, applicationId, listSetId: applicationId }, actionKey, attempt: context2.attempt });
}
function nativeTarget(application) {
  exact(application, ["AppID", "ListSetID"], [], "TargetApplication");
  const { AppID: appId2, ListSetID: listSetId } = application;
  requireValue(appId2 === 30 || appId2 === 41, "AppChatCopilotUnsupportedApplication", "TargetApplication.AppID");
  return { appId: appId2, listSetId: int64(listSetId, "TargetApplication.ListSetID"), applicationId: listSetId };
}
function stageContext(context2, stage) {
  return { ...context2, actionKey: "app-chat-copilot:".concat(contentHash([context2.actionKey, stage])) };
}
async function readAppChatResourceDefinition(host, context2, input2, signal) {
  exact(input2, ["resourceType", "resourceId"], [], "resourceDefinition");
  const { resourceType } = input2, resourceId = int64(input2.resourceId, "resourceId");
  requireValue(resourceType === "agent" || resourceType === "copilot", "AppChatResourceTypeUnsupported", "resourceType");
  const definition = await host.readComponent(nativeContext(context2), resourceType === "agent" ? "AIAgent" : "Copilot", resourceId, signal);
  return deepFreeze({ resourceType, resourceId, definition });
}
async function queryAppChatCopilotDeployments(host, context2, input2, signal) {
  exact(input2, [], ["SourceAgentID", "TargetApplication"], "query");
  const source3 = input2.SourceAgentID == null ? void 0 : int64(input2.SourceAgentID, "SourceAgentID");
  requireValue(input2.TargetApplication != null, source3 === void 0 ? "AppChatDeploymentQueryTargetRequired" : "AppChatCrossApplicationDeploymentInventoryUnavailable", "TargetApplication");
  const target2 = nativeTarget(input2.TargetApplication);
  const result = await host.queryAppChatDeployments(nativeContext(context2), target2, source3, signal);
  return deepFreeze({ targetApplicationId: target2.applicationId, ...result });
}
function deploymentAccess(input2, target2) {
  exact(input2, ["Mode", "Read"], [], "Access");
  requireValue(Array.isArray(input2.Read), "AppChatDeploymentAccessRequired", "Access.Read");
  for (const principal of input2.Read) {
    exact(principal, ["Kind"], ["ID", "GroupScope", "GroupApplication", "Name"], "Access.Read");
    if (principal.GroupApplication != null)
      exact(principal.GroupApplication, ["AppID", "ListSetID"], [], "Access.Read.GroupApplication");
    requireValue(principal.Name == null || typeof principal.Name === "string", "AppChatDeploymentPrincipalInvalid", "Access.Read.Name");
  }
  const access2 = { Type: "DeploymentAccess", Mode: input2.Mode, Read: input2.Read };
  assertJson(access2);
  assertAkAgentSecretFree(access2);
  validatePermissionConfiguration({ Component: "CopilotDeployment", AppID: target2.appId, ListSetID: target2.listSetId, ID: "1" }, access2);
  return access2;
}
async function deployAppChatCopilot(host, context2, input2, options = {}, signal) {
  exact(input2, ["SourceAgentID", "TargetApplication", "Status", "Access"], [], "deploy");
  exact(options, [], ["existingDeploymentId"], "options");
  const native = nativeContext(context2), resourceId = int64(input2.SourceAgentID, "SourceAgentID");
  const target2 = nativeTarget(input2.TargetApplication), status = input2.Status;
  requireValue(status === "Disabled" || status === "Enabled", "AppChatDeploymentStatusRequired", "Status");
  const access2 = deepFreeze(structuredClone(deploymentAccess(input2.Access, target2)));
  const management2 = Object.hasOwn(options, "existingDeploymentId") ? { existingDeploymentId: int64(options.existingDeploymentId, "deploymentId") } : void 0;
  const receipts = [];
  let deploymentId;
  let stage = "disabled";
  const result = function(resultStatus, code) {
    return deepFreeze({
      status: resultStatus,
      ...deploymentId ? { deploymentId } : {},
      ...code ? { code } : {},
      receipts: [...receipts],
      automaticReplay: false
    });
  };
  function record3(call, outcome) {
    receipts.push({ stage, actionKey: call.actionKey, attempt: call.attempt, requestHash: call.requestHash, outcome: outcome.status });
  }
  try {
    await host.authorizeStandaloneDeployment(native, {
      resourceId,
      target: target2,
      status,
      access: access2,
      ...management2 ? { deploymentId: management2.existingDeploymentId } : {}
    }, signal);
    const disabled = await host.prepareDeployment(stageContext(native, stage), resourceId, target2, management2, signal);
    const placed = await host.submit(disabled, signal);
    record3(disabled, placed);
    if (placed.status !== "Deployed")
      return result(placed.status === "PermissionDenied" ? "Rejected" : "Unknown", "AppChatDeploymentNotConfirmed");
    deploymentId = placed.deploymentId;
    stage = "access";
    const permissions = await host.prepareDeploymentAccess(stageContext(native, stage), resourceId, target2, disabled, access2, signal);
    const applied = await host.submit(permissions, signal);
    record3(permissions, applied);
    if (applied.status !== "Applied")
      return result("Unknown", "AppChatDeploymentAccessNotConfirmed");
    if (status === "Disabled")
      return result("Deployed");
    stage = "enable";
    const enable = await host.prepareEnableDeployment(stageContext(native, stage), resourceId, target2, disabled, permissions, signal);
    const enabled = await host.submit(enable, signal);
    record3(enable, enabled);
    return enabled.status === "Deployed" ? result("Deployed") : result("Unknown", "AppChatDeploymentEnableNotConfirmed");
  } catch (error2) {
    if (receipts.length !== 0)
      return result("Unknown", "AppChatDeploymentPartiallyCompleted");
    signal?.throwIfAborted();
    if (error2 instanceof ProtocolError) {
      if (error2.code === "BusinessComponentAlreadyClaimed" || error2.code === "BusinessComponentClaimMismatch")
        throw error2;
      const failed = ["BusinessComponentHostReadFailed", "BusinessComponentToolUnavailable", "BusinessComponentRegisteredContractMismatch", "BusinessComponentConnectionMismatch"].includes(error2.code);
      return result(failed ? "Failed" : "Rejected", error2.code);
    }
    throw error2;
  }
}
async function readBackAppChatCopilotDeploymentAccess(host, context2, accessRequestHash, signal) {
  const native = nativeContext(context2);
  const call = await host.restoreClaimedAction(native.run, stageContext(native, "access").actionKey, accessRequestHash);
  requireValue(call?.action.operation === "ConfigureDeploymentAccess" && call.attempt === native.attempt, "AppChatDeploymentAccessClaimMissing", "requestHash");
  return host.reconcileDeploymentAccess(stageContext(native, "manual-access-readback"), call, signal);
}

// dist/runtime/app-chat-direct-routing.js
async function dispatchAppChatDirectRoute(hosts, context2, input2, signal) {
  switch (input2.route) {
    case "standaloneCopilotDeploy": {
      exact(input2, ["route", "request"], ["existingDeploymentId"], "route");
      requireValue(hosts.businessComponents, "TrustedHostUnavailable", input2.route);
      const options = Object.hasOwn(input2, "existingDeploymentId") ? { existingDeploymentId: int64(input2.existingDeploymentId, "existingDeploymentId") } : {};
      return deepFreeze({ route: input2.route, ...await deployAppChatCopilot(hosts.businessComponents, context2, input2.request, options, signal) });
    }
    case "copilotDeploymentAccessReadback": {
      exact(input2, ["route", "requestHash"], [], "route");
      requireValue(hosts.businessComponents, "TrustedHostUnavailable", input2.route);
      return deepFreeze({ route: input2.route, ...await readBackAppChatCopilotDeploymentAccess(hosts.businessComponents, context2, sha256(input2.requestHash), signal) });
    }
    case "listReminderWrite":
      throw new ProtocolError("AppChatListReminderWriteUnavailable", input2.route);
    case "directPortalGrant": {
      exact(input2, ["route", "request"], [], "route");
      requireValue(hosts.portal, "TrustedHostUnavailable", input2.route);
      const request = deepFreeze(structuredClone(input2.request));
      const scope2 = fixedAppEngineScope(context2.scope);
      if (request?.operation !== "ReduceExistingOperationBits")
        validateNativePortalGrantMutation(request);
      signal?.throwIfAborted();
      const approval = await hosts.portal.grantApproval({ ...context2, scope: scope2 }, request, signal);
      const result = request.operation === "ReduceExistingOperationBits" ? await executeApprovedAppPortalGrantReduction(hosts.portal.execution, scope2, request, approval, signal) : await executeApprovedAppPortalGrantMutation(hosts.portal.execution, scope2, request, approval, signal);
      return deepFreeze({ route: input2.route, status: result.outcome.status, ...result });
    }
    case "portalIntent": {
      exact(input2, ["route", "intent"], [], "route");
      requireValue(hosts.portal?.intentApproval, "TrustedHostUnavailable", input2.route);
      const scope2 = fixedAppEngineScope(context2.scope), intent = deepFreeze(structuredClone(input2.intent));
      const applicationId = intent.kind === "Initialize" ? intent.input.applicationId : intent.applicationId;
      requireValue(applicationId === scope2.applicationId, "PortalIntentApplicationScopeMismatch", "applicationId");
      signal?.throwIfAborted();
      const approval = await hosts.portal.intentApproval(context2, intent, signal);
      const result = await executeApprovedPortalIntent(hosts.portal.execution, { ...approval, identity: scope2.identity, intent }, signal);
      return deepFreeze({ route: input2.route, status: result.outcome.status, ...result });
    }
    case "portalIntentReadback": {
      exact(input2, ["route", "scope", "preparation", "unknown"], [], "route");
      requireValue(hosts.portal, "TrustedHostUnavailable", input2.route);
      const appScope = fixedAppEngineScope(context2.scope), scope2 = deepFreeze(structuredClone(input2.scope));
      requireValue(same26(scope2.identity, appScope.identity) && scope2.applicationId === appScope.applicationId, "PortalUnknownReadbackApplicationScopeMismatch", "scope");
      const result = await readBackUnknownPortalWrite(hosts.portal.execution, scope2, input2.preparation, input2.unknown, signal);
      return deepFreeze({ route: input2.route, ...result });
    }
    case "listReminderQuery": {
      exact(input2, ["route", "query"], [], "route");
      if (hosts.nativeReminders)
        return deepFreeze({ route: input2.route, ...await queryNativeAppListReminders(hosts.nativeReminders, context2.scope, input2.query, signal) });
      requireValue(hosts.reminders, "AppReminderHostToolUnavailable", input2.route);
      const route2 = input2.route;
      const reminders = await queryAppListReminders(hosts.reminders, context2.scope, input2.query, signal);
      return deepFreeze({ route: route2, ...reminders });
    }
    case "resourceDefinition": {
      exact(input2, ["route", "resourceType", "resourceId"], [], "route");
      requireValue(hosts.businessComponents, "TrustedHostUnavailable", input2.route);
      return deepFreeze({ route: input2.route, ...await readAppChatResourceDefinition(hosts.businessComponents, context2, { resourceType: input2.resourceType, resourceId: input2.resourceId }, signal) });
    }
    case "copilotDeploymentQuery": {
      requireValue(hosts.businessComponents, "TrustedHostUnavailable", input2.route);
      if ("query" in input2) {
        exact(input2, ["route", "query"], [], "route");
        return deepFreeze({ route: input2.route, ...await queryAppChatCopilotDeployments(hosts.businessComponents, context2, input2.query, signal) });
      }
      const scope2 = fixedAppEngineScope(context2.scope);
      const native = {
        run: scope2.identity,
        scope: { applicationId: scope2.applicationId, listSetId: scope2.applicationId, appId: scope2.appId },
        actionKey: context2.actionKey,
        attempt: context2.attempt
      };
      exact(input2, ["route", "targetApplicationId"], ["sourceCopilotId"], "route");
      const route2 = input2.route, targetApplicationId = int64(input2.targetApplicationId, "targetApplicationId");
      requireValue(targetApplicationId === scope2.applicationId, "AppChatDeploymentTargetScopeMismatch", "targetApplicationId");
      const sourceCopilotId = Object.hasOwn(input2, "sourceCopilotId") ? int64(input2.sourceCopilotId, "sourceCopilotId") : void 0;
      const deployments = await hosts.businessComponents.listDeployments(native, sourceCopilotId, signal);
      return deepFreeze({ route: route2, targetApplicationId, ...deployments });
    }
    default:
      throw new ProtocolError("AppChatDirectRouteUnsupported", "route");
  }
}

// dist/runtime/native-business-agent-artifact.js
var metadata = /* @__PURE__ */ new Set(["Name", "Description", "IconUrl", "Status", "Draft", "Settings", "Attr", "Components"]);
var componentMetadata = /* @__PURE__ */ new Set(["Name", "Description", "IconUrl", "NameDescType", "Status", "Settings", "Attr"]);
var protectedFields = function(value, editable) {
  return Object.fromEntries(Object.entries(value).filter(function([key]) {
    return !editable.has(key);
  }));
};
function nativeDefinition(carrier2, kind, schema) {
  const definition = akAgentDefinitionFromCarrier(carrier2, kind, schema);
  const jsonText = function(value, raw2, components) {
    return "{" + Object.entries(value).map(function([key, value2]) {
      const original = raw2[key];
      const content = key === "Components" && components !== void 0 ? components : ["Draft", "Settings", "IconUrl", "Attr"].includes(key) && typeof original === "string" ? original : JSON.stringify(value2);
      return "".concat(JSON.stringify(key), ":").concat(content);
    }).join(",") + "}";
  };
  return readNativeAkAgentDefinition(jsonText(definition, carrier2, "[" + definition.Components.map(function(item, index) {
    return jsonText(item, carrier2.Components[index]);
  }).join(",") + "]"));
}
async function validateNativeBusinessAgentArtifact(context2, kind, resourceId, artifact, schema, prior, plan2, authority, host, signal) {
  const carrier2 = decodeAkAgentCarrier(artifact, kind, schema);
  const detail = object(carrier2, "artifact");
  assertJson(detail);
  const originalCarrier = prior && decodeAkAgentCarrier(prior, kind, schema);
  requireValue(carrier2.ID === int64(resourceId) && (carrier2.AppID === void 0 || carrier2.AppID === context2.scope.appId) && (carrier2.ListSetID === void 0 || carrier2.ListSetID === context2.scope.listSetId), "BusinessComponentSaveIdentityMismatch", "artifact");
  const definition = nativeDefinition(carrier2, kind, schema);
  const baseline = originalCarrier ? nativeDefinition(originalCarrier, kind, schema) : null;
  requireValue(definition && Boolean(plan2) === Boolean(baseline), "BusinessAgentUpdatePlanMismatch", "plan");
  const rootProperties = object(schema.Properties, "schema.Properties");
  const componentProperties = object(object(object(rootProperties.Components, "Components").Items, "Items").Properties, "Items.Properties");
  const known = function(value, properties2) {
    return Object.keys(value).every(function(key) {
      return Object.hasOwn(properties2, key);
    });
  };
  const newComponent = function(value) {
    return known(value, componentProperties) && !Object.hasOwn(value, "Errors");
  };
  if (baseline && prior && plan2 && originalCarrier) {
    requireValue(same26(protectedFields(detail, metadata), protectedFields(prior, metadata)), "BusinessAgentProtectedCarrierChanged", "artifact");
    exact(plan2, ["UpdatedPaths", "EditedComponentIds", "AddedComponents"], [], "plan");
    new NativeAkAgentUpdatePlan(host.updatePlanPrimitives, { ...plan2, RemovedComponentIds: [] }).ValidateResult(baseline, definition);
    const originals = new Map(originalCarrier.Components.map(function(component) {
      return [component.ID, component];
    }));
    const edited = new Set(plan2.EditedComponentIds);
    for (const component of carrier2.Components) {
      const original = originals.get(component.ID);
      if (!original)
        requireValue(newComponent(component), "BusinessAgentNewCarrierMetadata", "Components");
      else
        requireValue(same26(protectedFields(original, componentMetadata), protectedFields(component, componentMetadata)) && (edited.has(component.ID) || same26(original, component)), "BusinessAgentProtectedCarrierChanged", "Components");
    }
  } else {
    requireValue(!definition.IsPublished && definition.Status === 0 && !Object.hasOwn(detail, "Publisher") && !Object.hasOwn(detail, "PublishDate") && known(detail, rootProperties) && carrier2.Components.every(newComponent), "BusinessAgentNewCarrierMetadata", "artifact");
  }
  const validation = validateCompleteNativeAkAgentArtifact(definition, kind === "Copilot", baseline);
  let compiled;
  let step = validation.next();
  while (!step.done) {
    signal?.throwIfAborted();
    const request = step.value;
    if (request.kind === "ReadSchema")
      step = validation.next(await authority.read(request.relativePath, context2.allowedScopes, signal));
    else if (request.kind === "CompileVariableValueSchema") {
      compiled = compileNativeJsonSchemaRaw(request.document.content, { assertFormats: false });
      step = validation.next();
    } else if (request.kind === "EvaluateVariableValue") {
      requireValue(compiled, "BusinessAgentValueSchemaUnavailable", "artifact");
      step = validation.next(compiled.evaluateListText(request.value.getRawText()).valid);
    } else
      step = validation.next();
  }
  requireValue(step.value === null, "BusinessAgentArtifactInvalid", step.value?.code ?? "artifact");
  const { scope: scope2, run, actionKey, attempt } = context2;
  await host.validateBindings({ scope: scope2, run, actionKey, attempt }, definition, baseline, signal);
  signal?.throwIfAborted();
  return deepFreeze(detail);
}

// dist/runtime/scoped-business-components.js
var currentCopilotDeploymentTool = "appbuilder_copilot_deployment_save";
var legacyCopilotDeploymentTool = "appbuilder_copilot_deploy";
function checkContext(context2) {
  checkBusinessComponentScope(context2.scope);
  checkIdentity(context2.run);
  requireValue(isNativeHost(context2.run.host) && matchesMcpEndpoint(context2.run), "BusinessComponentHostUnsupported", "run");
  text(context2.actionKey, "actionKey");
  requireValue(Number.isSafeInteger(context2.attempt) && context2.attempt > 0, "BusinessComponentInvalidAttempt", "attempt");
}
var json24 = function(value) {
  assertJson(value);
  return value;
};
var preparedActions = /* @__PURE__ */ new WeakSet();
function isPreparedScopedBusinessAction(call) {
  return preparedActions.has(call);
}
function scopedRead(context2, kind, resourceId, read3) {
  requireValue(same26(read3.run, context2.run), "BusinessComponentBaselineRunMismatch", "baseline");
  return readBusinessComponentDetail(context2.scope, kind, resourceId, read3);
}
function scopedContract(context2, kind, contract3) {
  requireValue(same26(contract3.run, context2.run) && contract3.componentType === kind, "BusinessComponentContractRunMismatch", "contract");
  return readBusinessComponentContract(contract3.response, kind);
}
function baselineFor(context2, kind, resourceId, input2) {
  requireValue(input2.operation === "Create" && input2.baseline === void 0 || input2.operation === "Update" && input2.baseline, "BusinessComponentBaselineRequiredForUpdate", "operation");
  return input2.baseline && scopedRead(context2, kind, resourceId, input2.baseline);
}
function bindAction(context2, action, deploymentBinding) {
  checkContext(context2);
  int64(action.resourceId);
  const applicationId = action.operation === "Deploy" ? action.arguments.sourceApplicationId : action.arguments.applicationId;
  requireValue((action.operation === "ConfigureDeploymentAccess" || applicationId === context2.scope.applicationId) && action.resourceId !== context2.scope.applicationId, "BusinessComponentScopeMismatch", "arguments");
  const { run, scope: scope2, actionKey, attempt } = context2;
  const toolName = action.operation === "Deploy" ? deploymentBinding?.toolName ?? currentCopilotDeploymentTool : action.operation === "ConfigureDeploymentAccess" ? "appbuilder_component_permissions_apply" : action.operation === "Publish" ? "appbuilder_component_publish" : "appbuilder_component_save";
  const call = { toolName, run, scope: scope2, actionKey, attempt, action };
  assertAkAgentSecretFree(call);
  const prepared2 = deepFreeze({ ...structuredClone(call), requestHash: contentHash(json24(call)) });
  preparedActions.add(prepared2);
  return prepared2;
}
function bindCopilotDeploymentAccess(context2, action) {
  return bindAction(context2, {
    ...action,
    operation: "ConfigureDeploymentAccess",
    contractHash: sha256(native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_permissions_apply")].declarationHash)
  });
}
function bindSave(context2, componentType, resourceId, detail, schema, resourceManifestHash, prior, agentUpdatePlanHash) {
  requireValue(detail.ID === resourceId && (!prior || !same26(prior, detail)), "BusinessComponentSaveUnchangedOrMismatched", "detail");
  return bindAction(context2, {
    resourceId,
    operation: prior ? "Update" : "Create",
    schemaHash: contentHash(schema),
    resourceManifestHash: sha256(resourceManifestHash),
    contractHash: sha256(native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_save")].declarationHash),
    ...prior ? { baselineHash: contentHash(prior) } : {},
    ...agentUpdatePlanHash ? { agentUpdatePlanHash } : {},
    arguments: { applicationId: context2.scope.applicationId, componentType, deleteMissing: false, detail }
  });
}
async function prepareScopedKnowledgeSave(context2, input2, signal) {
  checkContext(context2);
  const { baseline: _baseline, operation: _operation, contract: contract3, formulaHost, ...preparation } = input2;
  const schema = scopedContract(context2, "Knowledge", contract3);
  const prior = baselineFor(context2, "Knowledge", preparation.resourceId, input2);
  const authority = await openCurrentResourceAuthority(context2.catalog, signal);
  const [knowledge, filter] = await Promise.all(["schemas/app/knowledge/schema.json", "schemas/data-filter/schema.json"].map(function(path) {
    return authority.read(path, context2.allowedScopes, signal);
  }));
  const baseline = prior && decodeKnowledgeDetail(prior, schema);
  const definition = prepareKnowledgeDefinition({ ...preparation, ...baseline ? { baseline } : {} }, json24(JSON.parse(knowledge.content)), compileNativeFilterOutputSchema(filter.content));
  for (const source3 of definition.Datas) {
    const conditions = new NativeJsonElement(JSON.stringify(source3.Settings.Conditions));
    if (!collectNativeFilterFormulaExpressions(conditions).length)
      continue;
    const scopes = normalizedScopes(context2.allowedScopes);
    requireValue(formulaHost && ["schemas/workflow/formula/schema.json", "schemas/workflow/function/index.json", "schemas/workflow/formula/expression/schema.json"].every(function(path) {
      return scopeAllows(path, scopes);
    }), "KnowledgeFormulaValidationUnavailable", "Conditions");
    await validateNativeFilterFormulas(formulaHost, conditions, signal);
  }
  signal?.throwIfAborted();
  return bindSave(context2, "Knowledge", input2.resourceId, encodeKnowledgeDetail(definition, schema, prior), schema, authority.release.manifestSha256, prior);
}
async function prepareScopedCustomServiceSave(context2, input2, signal) {
  checkContext(context2);
  if ("artifact" in input2)
    requireValue(input2.artifact.runId === input2.expectedArtifactRunId, "CustomServiceArtifactRunMismatch", "artifact");
  assertAkAgentSecretFree("artifact" in input2 ? input2.artifact : input2.definition);
  const schema = scopedContract(context2, "CustomService", input2.contract);
  const prior = baselineFor(context2, "CustomService", input2.resourceId, input2);
  const authority = await openCurrentResourceAuthority(context2.catalog, signal);
  const resource = await authority.read("schemas/app/custom-service/schema.json", context2.allowedScopes, signal);
  const applicationCategory = "".concat(context2.scope.appId, "_").concat(context2.scope.listSetId);
  const baseline = prior && decodeCustomServiceDetail(prior, schema);
  const saveContext = {
    applicationCategory,
    targetServiceIds: [int64(input2.resourceId)],
    resultSchema: json24(JSON.parse(resource.content)),
    ...baseline ? { baseline } : { allocatedCreateId: input2.resourceId }
  };
  const definition = "artifact" in input2 ? prepareCompleteCustomServiceSave(input2.artifact, { ...saveContext, executor: input2.editor }) : prepareCustomServiceDefinitionSave(input2.definition, saveContext);
  if (baseline) {
    const existing = customServiceFromHost(baseline, applicationCategory).DraftConfig.connections;
    const updated = customServiceFromHost(definition, applicationCategory).DraftConfig.connections;
    requireValue(existing.every(function(current) {
      return updated.some(function(candidate3) {
        return candidate3.id === current.id && candidate3.type === current.type;
      });
    }), "CustomServiceConnectionReferenceChanged", "DraftConfig.connections");
  }
  requireValue((await validateCustomCode("service", definition.DraftCode, input2.compiler)).valid, "CustomServiceCodeInvalid", "DraftCode");
  signal?.throwIfAborted();
  return bindSave(context2, "CustomService", input2.resourceId, encodeCustomServiceDetail(definition, schema, prior), schema, authority.release.manifestSha256, prior);
}
async function prepareScopedAkAgentSave(context2, input2, contract3, signal) {
  checkContext(context2);
  const kind = input2.operation === "Create" ? input2.definition.kind : input2.kind;
  const schema = scopedContract(context2, kind, contract3);
  const catalogEntry = captureAkAgentCatalogEntry(context2.catalog, signal);
  const resources = await akAgentResources(context2.catalog, context2.allowedScopes, signal);
  catalogEntry.check();
  const target2 = { ...context2.scope, agentId: int64(input2.resourceId) };
  const prior = baselineFor(context2, kind, input2.resourceId, input2);
  const references = { lists: [], knowledge: [] };
  if (input2.listMetadataReads !== void 0) {
    requireValue(Array.isArray(input2.listMetadataReads), "AkAgentSourceProofUnconfirmed", "listMetadataReads");
    references.lists = input2.listMetadataReads.map(function(read3) {
      requireValue(same26(read3.run, context2.run) && read3.toolName === "appbuilder_list_metadata_get" && read3.arguments?.applicationId === target2.applicationId, "AkAgentSourceProofUnconfirmed", "listMetadataReads");
      const body = object(parseMcpBody(read3.response), "metadata"), data3 = object(body.Data, "metadata.Data");
      requireValue(body.Status === 0 && data3.Type === 1 && data3.ListSetId === target2.listSetId && data3.AppId === target2.appId && data3.ListId === read3.arguments.listId && Array.isArray(data3.Fields), "AkAgentSourceProofUnconfirmed", "listMetadataReads");
      const listId = int64(data3.ListId);
      const fields = data3.Fields.map(function(value) {
        return object(object(value, "field").Definition, "field.Definition");
      }).filter(function(field) {
        return field.ListID === listId && field.Status === 1;
      }).map(function(field) {
        return { FieldName: text(field.FieldName, "FieldName"), DisplayName: text(field.DisplayName, "DisplayName"), Type: text(field.Type, "Type") };
      });
      return {
        kind: "AkAgentListSource",
        proof: "McpListMetadata",
        applicationId: target2.applicationId,
        listSetId: target2.listSetId,
        appId: target2.appId,
        listId,
        listType: 1,
        fields
      };
    });
  }
  if (input2.operation === "Create") {
    const knowledge = input2.definition.references.knowledge;
    const reads = input2.knowledgeReads ?? [];
    requireValue(Array.isArray(reads) && reads.length === knowledge.length && same26(input2.definition.references.lists, references.lists), "AkAgentSourceProofUnconfirmed", "references");
    for (const [index, reference2] of knowledge.entries()) {
      const read3 = reads[index];
      requireValue(read3.toolName === "appbuilder_component_get", "AkAgentSourceProofUnconfirmed", "knowledgeReads");
      const detail2 = scopedRead(context2, "Knowledge", reference2.id, read3);
      let icon;
      try {
        icon = typeof detail2.IconUrl === "string" ? JSON.parse(detail2.IconUrl) : detail2.IconUrl;
      } catch {
        requireValue(false, "AkAgentSourceProofUnconfirmed", "knowledgeReads.IconUrl");
      }
      requireValue(reference2.proof === "McpKnowledgeMetadata" && detail2.Name === reference2.name && (detail2.Description ?? "") === reference2.description && same26(icon ?? {}, reference2.icon) && (["Enabled", 1, "1"].includes(detail2.Status) ? 1 : ["Disabled", 0, "0"].includes(detail2.Status) ? 0 : -1) === reference2.status, "AkAgentSourceProofUnconfirmed", "knowledgeReads");
    }
  }
  const prepared2 = input2.operation === "Create" ? prepareAkAgentCreate({ ...input2.definition, target: target2, resources }) : (function() {
    const carrier2 = decodeAkAgentCarrier(prior, kind, schema);
    return prepareAkAgentUpdate({
      kind,
      target: target2,
      resources,
      edits: input2.edits,
      references,
      requiredBindings: { tools: false, knowledge: false },
      baseline: { carrier: carrier2, definition: akAgentDefinitionFromCarrier(carrier2, kind, schema), proof: "McpOwnBaseline", complete: true }
    });
  })();
  requireValue(prepared2.unresolvedDependencies.every(function(item) {
    return item === "HistoricalBindingsNotRevalidated";
  }) && prepared2.payloadRemoved.length === 0, "AkAgentSaveReferencesUnresolved", "preparation");
  const detail = object(encodeAkAgentCandidate(prepared2, schema), "carrier");
  assertJson(detail);
  signal?.throwIfAborted();
  return bindSave(context2, kind, input2.resourceId, detail, schema, catalogEntry.release.manifestSha256, prior);
}
async function prepareScopedNativeAgentArtifact(context2, input2, host, signal) {
  checkContext(context2);
  const schema = scopedContract(context2, input2.kind, input2.contract);
  const prior = baselineFor(context2, input2.kind, input2.resourceId, input2);
  const authority = await openCurrentResourceAuthority(context2.catalog, signal);
  const plan2 = input2.plan && deepFreeze(structuredClone(input2.plan));
  const detail = await validateNativeBusinessAgentArtifact(context2, input2.kind, input2.resourceId, input2.artifact, schema, prior, plan2, authority, host, signal);
  return bindSave(context2, input2.kind, input2.resourceId, detail, schema, authority.release.manifestSha256, prior, plan2 && contentHash(json24(plan2)));
}
function prepareScopedBusinessComponentPublish(context2, kind, resourceId, saved) {
  requireValue(["AIAgent", "Copilot", "CustomService"].includes(kind), "BusinessComponentNotPublishable", "kind");
  const detail = scopedRead(context2, kind, resourceId, saved);
  if (kind !== "CustomService")
    requireValue((kind === "AIAgent" ? ["Agent", 0, "0"] : ["Copilot", 1, "1"]).includes(detail.Type), "BusinessComponentBaselineTypeMismatch", "baseline");
  return bindAction(context2, {
    operation: "Publish",
    resourceId,
    contractHash: sha256(native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_publish")].declarationHash),
    baselineHash: contentHash(detail),
    arguments: { applicationId: context2.scope.applicationId, kind, resourceId }
  });
}
function prepareBusinessComponentPublishAfterSave(context2, kind, resourceId, save) {
  checkScopedBusinessAction(save, context2.run, save.requestHash);
  const action = save.action;
  requireValue(["AIAgent", "Copilot", "CustomService"].includes(kind) && same26(save.scope, context2.scope) && save.actionKey !== context2.actionKey && (action.operation === "Create" || action.operation === "Update") && action.resourceId === resourceId && action.arguments.componentType === kind, "BusinessComponentSaveDependencyMismatch", "afterSave");
  return bindAction(context2, {
    operation: "Publish",
    resourceId,
    contractHash: sha256(native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_publish")].declarationHash),
    baselineHash: contentHash(action.arguments.detail),
    saveSource: { actionKey: save.actionKey, requestHash: save.requestHash },
    arguments: { applicationId: context2.scope.applicationId, kind, resourceId }
  });
}
function prepareScopedCopilotDeployment(context2, resourceId, source3, target2, stage, binding) {
  checkBusinessComponentScope(target2);
  const args = { sourceApplicationId: context2.scope.applicationId, sourceCopilotId: resourceId, targetApplicationId: target2.applicationId };
  if (stage.status === "Disabled")
    return bindCopilotDeployment(context2, resourceId, source3, target2, void 0, binding);
  requireValue(stage.status === "Enabled" && same26(stage.access.run, context2.run) && stage.disabled.call.actionKey !== context2.actionKey, "CopilotDeploymentStageMismatch", "stage");
  const disabled = stage.disabled.call.action;
  requireValue(disabled.operation === "Deploy" && same26(stage.disabled.call.scope, context2.scope) && disabled.targetAppId === target2.appId && same26(disabled.arguments, { ...args, status: "Disabled" }), "CopilotDeploymentStageMismatch", "disabled");
  const receipt = observeScopedBusinessComponentResponse(stage.disabled.call, context2.run, stage.disabled.claimedRequestHash, stage.disabled.response);
  requireValue(receipt.status === "Deployed", "CopilotDeploymentNotConfirmed", "disabled");
  if ("preserveAccess" in stage.access) {
    const body = object(parseMcpBody(stage.disabled.response), "disabledResponse");
    const snapshot = object(body.Permissions, "Permissions");
    const expected = stage.access.preserveAccess;
    requireValue(disabled.baselineHash === contentHash(scopedRead(context2, "Copilot", resourceId, source3)) && same26(snapshot.Configuration, expected) && comparePermissionSnapshot(snapshot.Target, expected, stage.access.readback).matched, "CopilotDeploymentAccessUnconfirmed", "preserveAccess");
    return bindCopilotDeployment(context2, resourceId, source3, target2, { deploymentId: receipt.deploymentId, access: expected }, binding);
  }
  const access2 = compareNativeComponentPermissionReadback(stage.access.prepared, stage.access.readback);
  requireValue(access2.matched && access2.target.Component === "CopilotDeployment" && access2.target.ID === receipt.deploymentId && access2.target.AppID === target2.appId && access2.target.ListSetID === target2.listSetId && access2.expected.Type === "DeploymentAccess", "CopilotDeploymentAccessUnconfirmed", "access");
  return bindCopilotDeployment(context2, resourceId, source3, target2, { deploymentId: receipt.deploymentId, access: access2.expected }, binding);
}
function bindCopilotDeployment(context2, resourceId, source3, target2, update, binding) {
  checkBusinessComponentScope(target2);
  validatePermissionApplication({ AppID: context2.scope.appId, ListSetID: context2.scope.listSetId });
  validatePermissionApplication({ AppID: target2.appId, ListSetID: target2.listSetId });
  const detail = scopedRead(context2, "Copilot", resourceId, source3);
  requireValue(["Copilot", 1, "1"].includes(detail.Type) && detail.IsPublished === true, "CopilotDeploymentSourceNotPublished", "source");
  return bindAction(context2, {
    operation: "Deploy",
    resourceId,
    targetAppId: target2.appId,
    contractHash: binding?.contractHash ?? sha256(copilotDeploymentSaveToolHash),
    baselineHash: contentHash(detail),
    ...binding?.evidence ? { bindingEvidence: binding.evidence } : {},
    ...update?.access ? { expectedAccess: update.access } : {},
    arguments: {
      sourceApplicationId: context2.scope.applicationId,
      sourceCopilotId: resourceId,
      targetApplicationId: target2.applicationId,
      status: update?.access ? "Enabled" : "Disabled",
      ...update ? { deploymentId: int64(update.deploymentId) } : {}
    }
  }, binding);
}
function checkScopedBusinessAction(call, run, claimedRequestHash) {
  checkContext(call);
  const { requestHash, ...request } = call;
  if (call.action.operation === "Deploy") {
    requireValue(call.toolName === currentCopilotDeploymentTool ? call.action.bindingEvidence === void 0 || call.action.bindingEvidence === "WireContract" : call.toolName === legacyCopilotDeploymentTool && call.action.bindingEvidence === void 0, "BusinessComponentRegisteredContractMismatch", call.toolName);
  }
  requireValue(same26(call.run, run) && requestHash === sha256(claimedRequestHash) && requestHash === contentHash(json24(request)), "BusinessComponentClaimMismatch", "request");
}
function observeScopedBusinessComponentResponse(call, claimedRun, claimedRequestHash, response3) {
  checkScopedBusinessAction(call, claimedRun, claimedRequestHash);
  const { requestHash } = call;
  try {
    if (response3 && isMcpPermissionDenied(response3))
      return deepFreeze({ status: "PermissionDenied", requestHash, responseHash: contentHash(json24(response3)) });
    const body = object(parseMcpBody(response3 ?? {}), "response");
    assertAkAgentSecretFree(body);
    const responseHash = contentHash(json24(body));
    if (call.action.operation === "ConfigureDeploymentAccess") {
      const result = decodePermissionApply(body);
      if (result.status === "Succeeded")
        return deepFreeze({ status: "Applied", requestHash, responseHash });
      if (result.status === "Failed")
        return deepFreeze({ status: "Failed", requestHash, responseHash });
    } else if (call.action.operation === "Publish") {
      requireValue((body.ResourceId === call.action.resourceId || body.Status === "Failed" && body.ResourceId === null) && (body.ApplicationId === void 0 || body.ApplicationId === call.scope.applicationId) && (body.Kind === void 0 || body.Kind === call.action.arguments.kind), "BusinessComponentPublicationTargetMismatch", "ResourceId");
      if (body.Status === "Published" || body.Status === "Failed")
        return deepFreeze({ status: body.Status, requestHash, responseHash });
    } else if (call.action.operation === "Deploy") {
      const { action } = call, expected = action.arguments;
      const deploymentId = int64(body.DeploymentId);
      if (body.Status === "Unknown" && (!expected.deploymentId || expected.deploymentId === deploymentId))
        return deepFreeze({ status: "Unknown", requestHash, pendingDeploymentId: deploymentId });
      const deployment = object(body.Deployment, "Deployment");
      requireValue(body.Status === "Deployed" && deployment.Id === deploymentId && deployment.SourceCopilotId === expected.sourceCopilotId && (deployment.SourceApplicationId === void 0 || deployment.SourceApplicationId === expected.sourceApplicationId) && deployment.TargetApplicationId === expected.targetApplicationId && deployment.Status === expected.status && (expected.deploymentId === void 0 || expected.deploymentId === deploymentId), "CopilotDeploymentReceiptMismatch", "Deployment");
      const permissions = object(body.Permissions, "Permissions");
      validateComponentPermissionSnapshot({
        Component: "CopilotDeployment",
        ID: deploymentId,
        AppID: action.targetAppId,
        ListSetID: expected.targetApplicationId
      }, permissions, false);
      const configuration2 = permissions.Configuration;
      requireValue(configuration2.Type === "DeploymentAccess" && (!action.expectedAccess || configuration2.Mode === action.expectedAccess.Mode && same26(configuration2.Read.map(permissionPrincipalKey).sort(), action.expectedAccess.Read.map(permissionPrincipalKey).sort())), "CopilotDeploymentAccessUnconfirmed", "Permissions");
      return deepFreeze({ status: "Deployed", deploymentId, deploymentStatus: expected.status, requestHash, responseHash });
    } else {
      exact(body, ["Status", "Data"], ["Message", "TotalCount"], "response");
      if (response3?.isError !== true && body.Status === 0 && body.Data === true)
        return deepFreeze({ status: "Acknowledged", identityConfirmed: true, requestHash, responseHash });
    }
  } catch {
  }
  return deepFreeze({ status: "Unknown", requestHash });
}

// dist/runtime/native-business-components.js
var hashes = {
  appbuilder_component_contract: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_contract")].declarationHash,
  appbuilder_component_get: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_get")].declarationHash,
  appbuilder_component_list: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_list")].declarationHash,
  appbuilder_component_permissions_get: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_permissions_get")].declarationHash,
  appbuilder_list_metadata_get: native_data_report_generated_default.tools.appbuilder_list_metadata_get.declarationHash,
  appbuilder_component_permissions_apply: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_permissions_apply")].declarationHash,
  appbuilder_component_save: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_save")].declarationHash,
  appbuilder_component_publish: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_publish")].declarationHash,
  appbuilder_copilot_deploy: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_copilot_deploy")].declarationHash,
  appbuilder_copilot_deployments_list: native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_copilot_deployments_list")].declarationHash,
  utils_generate_ids: native_fields_generated_default.tools.utils_generate_ids.declarationHash
};
var connection2 = function({ host, environment, endpoint: endpoint2, connectionIdentity }) {
  return { host, environment, endpoint: endpoint2, connectionIdentity };
};
var digest2 = function(value) {
  assertJson(value);
  return contentHash(value);
};
var targetOf = function(intent) {
  return "target" in intent ? intent.target : void 0;
};
var readScope = function(scope2) {
  return { AppID: scope2.appId, ListSetID: scope2.listSetId };
};
var accessTarget = function(intent) {
  return { Component: "CopilotDeployment", ID: intent.deploymentId, ...readScope(intent.target) };
};
var requireKind = function(kind) {
  return requireValue(["AIAgent", "Copilot", "Knowledge", "CustomService"].includes(kind), "BusinessComponentKindUnsupported", "componentType");
};
var accessMatches = function(current, expected) {
  return expected.Type === "DeploymentAccess" && Array.isArray(expected.Read) && current.Mode === expected.Mode && same26(current.Read.map(permissionPrincipalKey).sort(), expected.Read.map(permissionPrincipalKey).sort());
};
function checkBusinessComponentConnection(host, run, signal) {
  signal?.throwIfAborted();
  checkIdentity(run);
  requireValue(isNativeHost(run.host) && matchesMcpEndpoint(run) && same26(host.currentConnection(), connection2(run)), "BusinessComponentConnectionMismatch", "run");
}
function resolveCopilotDeploymentBinding(host, run, signal) {
  checkBusinessComponentConnection(host, run, signal);
  const currentHash = host.declarationHash(registeredTool(currentCopilotDeploymentTool));
  requireValue(currentHash !== void 0, "BusinessComponentRegisteredContractMismatch", currentCopilotDeploymentTool);
  return { toolName: currentCopilotDeploymentTool, contractHash: sha256(currentHash, currentCopilotDeploymentTool) };
}
function checkCopilotDeploymentBinding(host, run, binding, signal) {
  const { toolName, contractHash } = binding;
  const registered = registeredTool(toolName);
  requireValue(toolName === currentCopilotDeploymentTool && host !== void 0 || toolName === legacyCopilotDeploymentTool && contractHash === hashes[legacyCopilotDeploymentTool], "BusinessComponentRegisteredContractMismatch", toolName);
  if (host) {
    checkBusinessComponentConnection(host, run, signal);
    requireValue(host.declarationHash(registered), "BusinessComponentRegisteredContractMismatch", toolName);
  }
  return registered;
}
var NativeBusinessComponentExecutor = class {
  host;
  store;
  prepared = /* @__PURE__ */ new WeakMap();
  sourceRevalidation = /* @__PURE__ */ new WeakMap();
  constructor(host, store) {
    this.host = host;
    this.store = store;
  }
  checkConnection(run, signal) {
    checkBusinessComponentConnection(this.host, run, signal);
  }
  tool(name, run, signal, frozenHash) {
    if (name === currentCopilotDeploymentTool || name === legacyCopilotDeploymentTool) {
      requireValue(frozenHash !== void 0, "BusinessComponentRegisteredContractMismatch", name);
      return checkCopilotDeploymentBinding(this.host, run, { toolName: name, contractHash: frozenHash }, signal);
    }
    this.checkConnection(run, signal);
    const registered = registeredTool(name);
    requireValue(this.host.declarationHash(registered), "BusinessComponentToolUnavailable", name);
    requireValue(frozenHash === void 0 || frozenHash === hashes[name], "BusinessComponentRegisteredContractMismatch", name);
    return registered;
  }
  async read(name, args, run, signal) {
    const tool2 = this.tool(name, run, signal);
    let response3;
    try {
      response3 = await this.host.read(tool2, args, run, signal);
    } catch (error2) {
      signal?.throwIfAborted();
      if (error2 instanceof ProtocolError && error2.code === "PermissionDenied")
        throw error2;
      requireValue(false, "BusinessComponentHostReadFailed", name);
    }
    this.tool(name, run, signal);
    requireValue(!isMcpPermissionDenied(response3), "PermissionDenied", name);
    return response3;
  }
  async authorize(context2, intent, signal) {
    const { run, scope: scope2, actionKey, attempt } = context2;
    this.checkConnection(run, signal);
    text(actionKey, "actionKey");
    requireValue(Number.isSafeInteger(attempt) && attempt > 0, "BusinessComponentInvalidAttempt", "attempt");
    const request = deepFreeze(structuredClone({ run, scope: scope2, actionKey, attempt, intent }));
    assertAkAgentSecretFree(request);
    const target2 = targetOf(request.intent);
    checkBusinessComponentScope(request.scope);
    if (target2)
      checkBusinessComponentScope(target2);
    const approval = await this.host.approveAction(request, signal);
    requireValue(approval && same26(approval.run, run) && approval.approvalHash === digest2(request), "BusinessComponentActionNotApproved", "intent");
    const sourceQuery = request.intent.operation === "QueryAppChatDeployments" && request.intent.sourceCopilotId !== void 0;
    if (this.host.manageApplication && (sourceQuery || !["List", "Read", "ListDeployments", "QueryAppChatDeployments", "ReconcileSave", "ReconcileDeploymentAccess"].includes(intent.operation))) {
      let subjectId;
      for (const app of target2 && !sourceQuery && !same26(request.scope, target2) ? [request.scope, target2] : [request.scope]) {
        this.checkConnection(run, signal);
        const manage = await this.host.manageApplication(run, app, signal);
        if (manage === void 0)
          continue;
        requireValue(manage && manage.role === "Manage" && same26(manage.run, run) && same26(manage.scope, app), "BusinessComponentManageUnconfirmed", "scope");
        const subject = int64(manage.subjectId, "subjectId");
        requireValue(subjectId === void 0 || subjectId === subject, "BusinessComponentManageSubjectMismatch", "scope");
        subjectId = subject;
      }
    }
    this.checkConnection(run, signal);
    return request;
  }
  async baseline(context2, componentType, componentId, signal) {
    const args = { applicationId: context2.scope.applicationId, componentType, componentId: int64(componentId) };
    const read3 = { run: context2.run, arguments: args, response: await this.read("appbuilder_component_get", args, context2.run, signal) };
    readBusinessComponentDetail(context2.scope, componentType, componentId, read3);
    return deepFreeze(structuredClone(read3));
  }
  async listComponents(context2, componentType, signal) {
    requireKind(componentType);
    const { run, scope: scope2 } = await this.authorize(context2, { operation: "List", componentType }, signal);
    const response3 = await this.read("appbuilder_component_list", { applicationId: scope2.applicationId, componentType }, run, signal);
    return deepFreeze(readBusinessComponentSummaries(scope2, response3));
  }
  async readComponent(context2, componentType, resourceId, signal) {
    requireKind(componentType);
    int64(resourceId);
    const request = await this.authorize(context2, { operation: "Read", componentType, resourceId }, signal);
    const read3 = await this.baseline(request, componentType, resourceId, signal);
    return deepFreeze(readBusinessComponentDetail(request.scope, componentType, resourceId, read3));
  }
  async listDeployments(context2, sourceCopilotId, signal) {
    const filter = sourceCopilotId === void 0 ? {} : { sourceCopilotId: int64(sourceCopilotId) };
    const { run, scope: scope2 } = await this.authorize(context2, { operation: "ListDeployments", ...filter }, signal);
    const response3 = await this.read("appbuilder_copilot_deployments_list", { applicationId: scope2.applicationId, ...filter }, run, signal);
    return deepFreeze(readBusinessCopilotDeployments(scope2, response3, filter.sourceCopilotId));
  }
  async queryAppChatDeployments(context2, target2, sourceCopilotId, signal) {
    const filter = sourceCopilotId === void 0 ? {} : { sourceCopilotId: int64(sourceCopilotId) };
    const request = await this.authorize(context2, { operation: "QueryAppChatDeployments", target: target2, ...filter }, signal);
    requireValue(request.intent.operation === "QueryAppChatDeployments", "BusinessComponentDeploymentIntentMismatch", "intent");
    const destination = request.intent.target;
    if (filter.sourceCopilotId)
      await this.baseline(request, "Copilot", filter.sourceCopilotId, signal);
    const response3 = await this.read("appbuilder_copilot_deployments_list", { applicationId: destination.applicationId, ...filter }, request.run, signal);
    return deepFreeze(readBusinessCopilotDeployments(destination, response3, filter.sourceCopilotId));
  }
  async authorizeStandaloneDeployment(context2, intent, signal) {
    const request = await this.authorize(context2, { ...intent, operation: "StandaloneDeployment" }, signal);
    resolveCopilotDeploymentBinding(this.host, request.run, signal);
    for (const name of ["appbuilder_component_get", "appbuilder_component_permissions_get", "appbuilder_component_permissions_apply"])
      this.tool(name, request.run, signal);
    requireValue(request.intent.operation === "StandaloneDeployment", "BusinessComponentDeploymentIntentMismatch", "intent");
    const { target: target2, deploymentId, resourceId } = request.intent;
    if (!deploymentId) {
      const response3 = await this.read("appbuilder_copilot_deployments_list", { applicationId: target2.applicationId, sourceCopilotId: resourceId }, request.run, signal);
      const deployments = readBusinessCopilotDeployments(target2, response3, resourceId);
      requireValue(deployments.items.length === 0, "AppChatExistingDeploymentIdRequired", "deploymentId");
      requireValue(deployments.isComplete, "AppChatDeploymentInventoryIncomplete", "deploymentId");
    }
  }
  async restoreClaimedAction(run, actionKey, requestHash) {
    this.checkConnection(run);
    return this.store.restoreClaimed(run, actionKey, requestHash);
  }
  async ids(run, count, signal) {
    if (!count)
      return [];
    const response3 = await this.read("utils_generate_ids", { count }, run, signal);
    try {
      return decodeBusinessIdAllocation(response3, count);
    } catch {
      requireValue(false, "BusinessComponentAllocationMismatch", "allocation");
    }
  }
  async prepareSave(context2, intent, build, signal) {
    requireKind(intent.componentType);
    const request = await this.authorize(context2, intent, signal);
    const approved = request.intent;
    requireValue(approved.operation === "Create" || approved.operation === "Update", "BusinessComponentSaveIntentMismatch", "operation");
    const { componentType, childCount, operation: operation4, knowledgeSourceIds } = approved;
    const knowledgeCreate = componentType === "Knowledge" && operation4 === "Create";
    const childrenKey = componentType === "Knowledge" ? "Datas" : componentType === "CustomService" ? null : "Components";
    const plan2 = operation4 === "Update" ? approved.agentUpdatePlan : void 0;
    const maxChildren = componentType === "Knowledge" ? 50 : childrenKey && (operation4 === "Create" || plan2) ? 999 : 0;
    requireValue((knowledgeCreate ? approved.enabledKnowledge === true : !Object.hasOwn(approved, "enabledKnowledge")) && (!plan2 || childrenKey === "Components" && plan2.AddedComponents?.length === childCount) && (knowledgeSourceIds === void 0 || componentType === "Knowledge" && Array.isArray(knowledgeSourceIds) && new Set(knowledgeSourceIds).size === knowledgeSourceIds.length && knowledgeSourceIds.every(function(id2) {
      return int64(id2);
    })) && Number.isInteger(childCount) && childCount >= 0 && childCount <= maxChildren, "BusinessComponentSaveIntentMismatch", "intent");
    const { run, scope: scope2 } = request;
    const resourceManifestHash = context2.catalog.lock?.manifestSha256;
    const contract3 = { run, componentType, response: await this.read("appbuilder_component_contract", { componentType }, run, signal) };
    const schemaHash2 = contentHash(readBusinessComponentContract(contract3.response, componentType));
    const allocated = await this.ids(run, childCount + (operation4 === "Create" ? 1 : 0), signal);
    const resourceId = operation4 === "Create" ? int64(allocated.shift()) : int64(approved.resourceId);
    requireValue(resourceId !== scope2.applicationId && !allocated.includes(resourceId) && !allocated.includes(scope2.applicationId), "BusinessComponentAllocationMismatch", "allocation");
    const baseline = operation4 === "Update" ? await this.baseline(request, componentType, resourceId, signal) : void 0;
    const prior = baseline && readBusinessComponentDetail(scope2, componentType, resourceId, baseline);
    const call = await build(deepFreeze({ resourceId, childIds: allocated, contract: contract3, ...baseline ? { baseline } : {} }));
    const action = call.action;
    requireValue(action.operation === operation4 && action.resourceId === resourceId && action.arguments.componentType === componentType && action.schemaHash === schemaHash2 && action.baselineHash === (prior && contentHash(prior)) && action.agentUpdatePlanHash === (plan2 && digest2(plan2)) && action.resourceManifestHash === resourceManifestHash, "BusinessComponentSaveIntentMismatch", "prepared");
    if (childrenKey) {
      const records = function(value) {
        return (value?.[childrenKey] ?? []).map(function(item) {
          return object(item, childrenKey);
        });
      };
      const sources = records(action.arguments.detail), existing = records(prior);
      const oldIds = new Set(existing.map(function(item) {
        return item.ID;
      }));
      requireValue(same26(sources.map(function(item) {
        return item.ID;
      }).filter(function(id2) {
        return !oldIds.has(id2);
      }).sort(), [...allocated].sort()), "BusinessComponentAllocationMismatch", childrenKey);
      if (componentType === "Knowledge") {
        const effective = new Set(sources.map(function(source3) {
          return int64(source3.Source, "source.Source");
        }));
        requireValue(existing.every(function(source3) {
          return effective.has(int64(source3.Source, "baseline.Source"));
        }), "BusinessKnowledgeSourceRemoved", childrenKey);
        if (knowledgeSourceIds !== void 0) {
          const expected = /* @__PURE__ */ new Set([...knowledgeSourceIds.map(function(id2) {
            return int64(id2);
          }), ...existing.map(function(source3) {
            return int64(source3.Source);
          })]);
          requireValue(same26([...effective].sort(), [...expected].sort()), "BusinessKnowledgeSourceScopeMismatch", childrenKey);
        }
      }
    }
    return this.register(call, request);
  }
  async prepareAgentArtifact(context2, intent, resolveArtifact, signal) {
    var _this = this;
    const approved = deepFreeze(structuredClone(intent));
    requireValue(approved.componentType === "AIAgent" || approved.componentType === "Copilot", "BusinessComponentSaveIntentMismatch", "intent");
    const validation = this.host.agentValidation;
    requireValue(validation, "BusinessAgentHostValidationUnavailable", "agentValidation");
    const validateBindings = validation.validateBindings, updatePlanPrimitives = validation.updatePlanPrimitives;
    const checkValidation = function() {
      _this.checkConnection(context2.run, signal);
      requireValue(_this.host.agentValidation === validation && validation.validateBindings === validateBindings && validation.updatePlanPrimitives === updatePlanPrimitives, "BusinessAgentHostValidationChanged", "agentValidation");
    };
    const trustedValidation = { updatePlanPrimitives, validateBindings: async function(...args) {
      checkValidation();
      const [, definition, baseline, bindingSignal] = args;
      const variableTypes = function(draft) {
        return ["InputVariables", "OutputVariables"].map(function(direction) {
          return (draft?.[direction] ?? []).filter(function(item) {
            return item?.Id;
          }).map(function(item) {
            return [item.Id, item.Type];
          });
        });
      };
      const variablesChanged = baseline !== null && !same26(variableTypes(definition.Draft), variableTypes(baseline.Draft));
      for (const component of definition.Components ?? []) {
        if (!component)
          continue;
        const original = baseline?.Components?.find(function(item) {
          return item?.ID === component.ID;
        });
        if (original && original.Source === component.Source && original.Settings.getRawText() === component.Settings.getRawText() && (component.Type !== 2 || !variablesChanged))
          continue;
        if (component.Type === 2 && component.SubType === 1) {
          const settings2 = nativeNodeObject(component.Settings);
          requireValue(settings2, "BusinessAgentToolSourceValidationUnavailable", "Components.Settings");
          const sourceData = object(JSON.parse(component.Settings.getProperty("Data").getRawText()), "Components.Settings.Data");
          const componentId2 = int64(sourceData.Value, "Components.Settings.Data.Value");
          requireValue(typeof sourceData.AppID === "number" && Number.isSafeInteger(sourceData.AppID) && sourceData.AppID > 0, "BusinessAgentSourceScopeInvalid", "Components.Settings.Data.AppID");
          const scope3 = { applicationId: int64(sourceData.ListSetID), listSetId: int64(sourceData.ListSetID), appId: sourceData.AppID };
          const readArgs2 = { applicationId: scope3.applicationId, componentType: "AIAgent", componentId: componentId2 };
          const response4 = await _this.read("appbuilder_component_get", readArgs2, context2.run, bindingSignal);
          const detail = readBusinessComponentDetail(scope3, "AIAgent", componentId2, { arguments: readArgs2, response: response4 });
          const sourceSchema2 = native_agent_copilot_generated_default.nativeSchemas.AIAgent;
          const source3 = nativeDefinition(decodeAkAgentCarrier(detail, "AIAgent", sourceSchema2), "AIAgent", sourceSchema2);
          const initialized = completeNativeAkAgentSelectedSourceBindings(prepareCompleteNativeAkAgentSelectedSource(settings2), source3, { appId: scope3.appId, listSetId: scope3.listSetId }, /* @__PURE__ */ new Map());
          const runType = component.Settings.tryGetProperty("runType");
          if (runType?.valueKind === "String" && runType.getString() === "2")
            initialized.delete("Outputs");
          requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), "BusinessAgentSourceBindingsInvalid", "Components.Settings");
          continue;
        }
        if (component.Type === 2 && [3, 4, 5, 6].includes(component.SubType)) {
          const settings2 = nativeNodeObject(component.Settings);
          requireValue(settings2, "BusinessAgentToolSourceValidationUnavailable", "Components.Settings");
          const source3 = object(JSON.parse(component.Settings.getProperty("Data").getRawText()), "Components.Settings.Data");
          const listId = int64(source3.Value, "Components.Settings.Data.Value");
          requireValue(source3.AppID === context2.scope.appId && source3.ListSetID === context2.scope.listSetId, "BusinessAgentListSourceInvalid", "Components.Settings.Data");
          const response4 = await _this.read("appbuilder_list_metadata_get", { applicationId: context2.scope.applicationId, listId }, context2.run, bindingSignal);
          const body = object(parseMcpBody(response4), "metadata"), data3 = object(body.Data, "metadata.Data");
          requireValue(body.Status === 0 && data3.ListId === listId && data3.ListSetId === context2.scope.listSetId && data3.AppId === context2.scope.appId && data3.Type === 1 && Array.isArray(data3.Fields), "BusinessAgentListSourceInvalid", "metadata");
          const write = component.SubType !== 3;
          requireValue(!write || data3.ReadOnly === false, "BusinessAgentListReadOnlyOrUnknown", "metadata.ReadOnly");
          const fields = data3.Fields.map(function(item) {
            const entry = object(item, "field"), field = object(entry.Definition, "field.Definition");
            if (field.ListID !== listId || field.Status !== 1)
              return null;
            requireValue(!write || typeof entry.ReadOnly === "boolean", "BusinessAgentFieldReadOnlyUnknown", "field.ReadOnly");
            return {
              FieldID: null,
              FieldName: text(field.FieldName, "FieldName"),
              InternalName: null,
              Type: text(field.Type, "Type"),
              DisplayName: text(field.DisplayName, "DisplayName"),
              IsUnique: false,
              IsSystem: false,
              ReadOnly: entry.ReadOnly === true,
              Rules: new NativeJsonElement("{}"),
              DefaultValue: null
            };
          }).filter(function(field) {
            return field !== null;
          });
          const metadata2 = {
            AppId: context2.scope.appId,
            ListSetId: context2.scope.listSetId,
            ListId: listId,
            Title: null,
            Type: 1,
            TypeName: null,
            ReadOnly: false,
            Fields: fields,
            ObjectIndex: null,
            LayoutView: null,
            IsVerRecord: false
          };
          const initialized = initializeCompleteNativeAkAgentListBindings(settings2, metadata2, component.SubType);
          requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), "BusinessAgentListNotInitialized", "Components.Settings");
          continue;
        }
        if (component.Type === 2 && component.SubType === 11) {
          const settings2 = nativeNodeObject(component.Settings);
          const mode = component.Settings.tryGetProperty("generateMode");
          const templates = component.Settings.tryGetProperty("templateFiles");
          requireValue(settings2 && mode?.valueKind === "String" && mode.getString() === "generate" && (templates === void 0 || templates.valueKind === "Null" || templates.valueKind === "Array" && templates.getArrayLength() === 0), "BusinessAgentToolSourceValidationUnavailable", "Components");
          const initialized = initializeCompleteNativeAkAgentDocumentSettings(settings2, function() {
            throw new ProtocolError("BusinessAgentToolSourceValidationUnavailable", "Components");
          });
          requireValue(nativeJsonNodeDeepEquals(component.Settings, initialized), "BusinessAgentDocumentNotInitialized", "Components.Settings");
          continue;
        }
        requireValue(component.Type === 1, "BusinessAgentToolSourceValidationUnavailable", "Components");
        const settings = object(JSON.parse(component.Settings.getRawText()), "Components.Settings");
        const match = typeof settings.Category === "string" ? settings.Category.match(/^(\d+)_(\d+)$/) : null;
        requireValue(match && Number.isSafeInteger(Number(match[1])) && Number(match[1]) > 0, "BusinessAgentKnowledgeScopeInvalid", "Components.Settings.Category");
        const scope2 = { applicationId: int64(match[2]), listSetId: int64(match[2]), appId: Number(match[1]) };
        const componentId = int64(component.Source, "Components.Source");
        const readArgs = { applicationId: scope2.applicationId, componentType: "Knowledge", componentId };
        const response3 = await _this.read("appbuilder_component_get", readArgs, context2.run, bindingSignal);
        readBusinessComponentDetail(scope2, "Knowledge", componentId, { arguments: readArgs, response: response3 });
      }
      await validateBindings.apply(validation, args);
      checkValidation();
    } };
    let revalidate;
    const call = await this.prepareSave(context2, approved, async function(inputs2) {
      const { resourceId, contract: contract3, baseline } = inputs2;
      requireValue(approved.operation === "Create" || baseline, "BusinessComponentBaselineRequiredForUpdate", "baseline");
      const original = approved.operation === "Update" ? { operation: "Update", baseline, plan: approved.agentUpdatePlan } : { operation: "Create" };
      const artifact = deepFreeze(structuredClone(await resolveArtifact(inputs2, signal)));
      checkValidation();
      const validateModel = async function(modelSignal) {
        if (approved.operation !== "Create")
          return;
        const carrier2 = object(artifact, "artifact");
        requireValue(typeof carrier2.Draft === "string", "BusinessAgentArtifactInvalid", "Draft");
        const draft = object(JSON.parse(carrier2.Draft), "Draft");
        const model = object(draft.Model, "Draft.Model");
        const response3 = await _this.read("appbuilder_component_contract", { componentType: approved.componentType, includeModelOptions: true }, context2.run, modelSignal);
        requireValue(response3.isError !== true, "AkAgentModelOptionsUnavailable", "contract");
        const body = parseMcpBody(response3);
        requireValue(object(body, "contract").Type === approved.componentType, "AkAgentModelOptionsUnavailable", "contract.Type");
        validateHostModelOptions(model, body);
      };
      await validateModel(signal);
      const input2 = { ...original, kind: approved.componentType, resourceId, contract: contract3, artifact };
      const prepared2 = await prepareScopedNativeAgentArtifact(context2, input2, trustedValidation, signal);
      revalidate = async function(submitSignal) {
        await validateModel(submitSignal);
        const fresh = await prepareScopedNativeAgentArtifact(context2, input2, trustedValidation, submitSignal);
        requireValue(fresh.requestHash === prepared2.requestHash, "BusinessAgentSourceChanged", "artifact");
      };
      return prepared2;
    }, signal);
    requireValue(revalidate, "BusinessAgentHostValidationUnavailable", "agentValidation");
    this.sourceRevalidation.set(call, revalidate);
    return call;
  }
  /** The host approves the exact template hash; allocated IDs are substituted only after approval. */
  async prepareAgentArtifactTemplate(context2, intent, template, signal) {
    const fixed = deepFreeze(structuredClone(template));
    assertJson(fixed);
    const approved = { ...intent, artifactTemplateHash: digest2(fixed) };
    return this.prepareAgentArtifact(context2, approved, async function({ resourceId, childIds }) {
      const artifact = structuredClone(object(fixed, "artifactTemplate"));
      requireValue(artifact.ID === (intent.operation === "Create" ? "@allocated:root" : resourceId), "BusinessAgentTemplateIdentityMismatch", "artifactTemplate.ID");
      artifact.ID = resourceId;
      requireValue(Array.isArray(artifact.Components), "BusinessAgentTemplateInvalid", "artifactTemplate.Components");
      const used = /* @__PURE__ */ new Set();
      for (const value of artifact.Components) {
        const component = object(value, "artifactTemplate.Components");
        if (typeof component.ID !== "string" || !component.ID.startsWith("@allocated:"))
          continue;
        const indexText = component.ID.slice("@allocated:".length);
        requireValue(/^(0|[1-9]\d*)$/.test(indexText), "BusinessAgentTemplateAllocationMismatch", "Components.ID");
        const index = Number(indexText);
        requireValue(Number.isSafeInteger(index) && index < childIds.length && !used.has(index), "BusinessAgentTemplateAllocationMismatch", "Components.ID");
        component.ID = childIds[index];
        used.add(index);
      }
      requireValue(used.size === childIds.length, "BusinessAgentTemplateAllocationMismatch", "Components.ID");
      assertJson(artifact);
      return artifact;
    }, signal);
  }
  async prepareDefinition(context2, intent, resolveEditorResult, signal) {
    return this.prepareSave(context2, intent, async function(inputs2) {
      const { resourceId, childIds, contract: contract3, baseline } = inputs2;
      const { kind, ...result } = await resolveEditorResult(inputs2, signal);
      requireValue(kind === contract3.componentType, "BusinessComponentSaveIntentMismatch", "editor");
      const original = baseline ? { operation: "Update", baseline } : { operation: "Create" };
      if (kind === "Knowledge" && "edit" in result)
        return prepareScopedKnowledgeSave(context2, {
          ...result,
          ...original,
          resourceId,
          allocatedSourceIds: childIds,
          contract: contract3
        }, signal);
      if (kind === "CustomService" && "artifact" in result)
        return prepareScopedCustomServiceSave(context2, {
          ...result,
          ...original,
          resourceId,
          contract: contract3
        }, signal);
      if ((kind === "AIAgent" || kind === "Copilot") && baseline && "edits" in result)
        return prepareScopedAkAgentSave(context2, { operation: "Update", kind, baseline, resourceId, edits: result.edits }, contract3, signal);
      if ((kind === "AIAgent" || kind === "Copilot") && !baseline && "definition" in result && result.definition.kind === kind) {
        requireValue(result.definition.kind !== "Copilot" || !result.definition.modelSelection, "BusinessAgentHostArtifactRequired", "modelSelection");
        return prepareScopedAkAgentSave(context2, { operation: "Create", resourceId, definition: result.definition }, contract3, signal);
      }
      requireValue(false, "BusinessComponentSaveIntentMismatch", "editor");
    }, signal);
  }
  async preparePublish(context2, componentType, resourceId, afterSave, signal) {
    requireValue(["AIAgent", "Copilot", "CustomService"].includes(componentType), "BusinessComponentNotPublishable", "componentType");
    int64(resourceId);
    const request = await this.authorize(context2, {
      operation: "Publish",
      componentType,
      resourceId,
      ...afterSave ? { afterSave: afterSave.requestHash } : {}
    }, signal);
    if (afterSave) {
      const call2 = prepareBusinessComponentPublishAfterSave(context2, componentType, resourceId, afterSave);
      const receipt = await this.store.lookup(afterSave);
      requireValue(receipt?.status === "ReadVerified" || receipt?.status === "Acknowledged", "BusinessComponentSaveDependencyUnverified", "afterSave");
      return this.register(call2, request);
    }
    const call = prepareScopedBusinessComponentPublish(context2, componentType, resourceId, await this.baseline(context2, componentType, resourceId, signal));
    return this.register(call, request);
  }
  async confirmedDisabled(context2, resourceId, target2, disabled) {
    const action = disabled.action;
    requireValue(same26(disabled.run, context2.run) && same26(disabled.scope, context2.scope) && disabled.actionKey !== context2.actionKey && action.operation === "Deploy" && action.resourceId === resourceId && action.arguments.status === "Disabled" && action.arguments.sourceApplicationId === context2.scope.applicationId && action.arguments.sourceCopilotId === resourceId && action.arguments.targetApplicationId === target2.applicationId && action.targetAppId === target2.appId, "BusinessComponentDeploymentDependencyMismatch", "disabled");
    const receipt = await this.store.lookup(disabled);
    requireValue(receipt?.status === "Deployed" && receipt.deploymentStatus === "Disabled", "BusinessComponentDisabledUnverified", "disabled");
    return { deploymentId: receipt.deploymentId, sourceHash: action.baselineHash };
  }
  async prepareDeploymentAccess(context2, resourceId, target2, disabled, access2, signal) {
    const { deploymentId, sourceHash: sourceHash2 } = await this.confirmedDisabled(context2, resourceId, target2, disabled);
    const request = await this.authorize(context2, {
      operation: "ConfigureDeploymentAccess",
      resourceId,
      deploymentId,
      target: target2,
      disabledRequestHash: disabled.requestHash,
      access: access2
    }, signal);
    const intent = request.intent;
    requireValue(intent.operation === "ConfigureDeploymentAccess", "BusinessComponentDeploymentIntentMismatch", "intent");
    const snapshot = await this.readDeploymentAccess(request.run, intent, signal);
    const configuration2 = prepareComponentPermissionChanges(snapshot, { Mode: intent.access.Mode, Read: intent.access.Read });
    requireValue(configuration2.Type === "DeploymentAccess" && accessMatches(configuration2, intent.access), "CopilotDeploymentAccessUnconfirmed", "access");
    return this.register(bindCopilotDeploymentAccess(request, {
      resourceId,
      targetAppId: target2.appId,
      baselineHash: sourceHash2,
      disabledRequestHash: disabled.requestHash,
      permissionBaselineHash: digest2(snapshot),
      arguments: {
        applicationId: intent.target.applicationId,
        component: "CopilotDeployment",
        componentId: deploymentId,
        configuration: configuration2
      }
    }), request);
  }
  async prepareEnableDeployment(context2, resourceId, target2, disabled, accessAction, signal) {
    requireValue(accessAction.action.operation === "ConfigureDeploymentAccess", "BusinessComponentAccessDependencyMismatch", "access");
    return this.prepareDeployment(context2, resourceId, target2, { disabled, accessAction }, signal);
  }
  async prepareDeployment(context2, resourceId, target2, option, signal) {
    let intent;
    let stage;
    let disabledSourceHash;
    if (option && "disabled" in option) {
      const { disabled, accessAction } = option;
      const { deploymentId, sourceHash: sourceHash2 } = await this.confirmedDisabled(context2, resourceId, target2, disabled);
      disabledSourceHash = sourceHash2;
      const action = accessAction?.action;
      requireValue(action?.operation === "ConfigureDeploymentAccess" && same26(accessAction.run, context2.run) && same26(accessAction.scope, context2.scope) && accessAction.actionKey !== context2.actionKey && action.resourceId === resourceId && action.disabledRequestHash === disabled.requestHash && action.baselineHash === sourceHash2 && action.arguments.componentId === deploymentId && action.arguments.applicationId === target2.applicationId && action.targetAppId === target2.appId, "BusinessComponentAccessDependencyMismatch", "access");
      const access2 = action.arguments.configuration;
      const result = await this.store.lookup(accessAction);
      requireValue(result?.status === "Applied" || result?.status === "AccessReadVerified", "BusinessComponentAccessDependencyUnverified", "access");
      intent = {
        operation: "EnableDeployment",
        resourceId,
        deploymentId,
        target: target2,
        disabledRequestHash: disabled.requestHash,
        access: access2,
        accessRequestHash: accessAction.requestHash
      };
    } else {
      const published = option && "afterPublish" in option ? option.afterPublish : void 0;
      const deploymentId = option && "existingDeploymentId" in option ? int64(option.existingDeploymentId, "deploymentId") : void 0;
      if (published) {
        const action = published.action;
        requireValue(same26(published.run, context2.run) && same26(published.scope, context2.scope) && published.actionKey !== context2.actionKey && action.operation === "Publish" && action.arguments.kind === "Copilot" && action.resourceId === resourceId, "BusinessComponentPublicationDependencyMismatch", "afterPublish");
        const receipt = await this.store.lookup(published);
        requireValue(receipt?.status === "Published", "BusinessComponentPublicationDependencyUnverified", "afterPublish");
      }
      intent = {
        operation: "DeployDisabled",
        resourceId,
        target: target2,
        ...published ? { afterPublish: published.requestHash } : {},
        ...deploymentId ? { deploymentId } : {}
      };
    }
    const request = await this.authorize(context2, intent, signal);
    if (request.intent.operation === "EnableDeployment") {
      await this.verifyAccess(request.run, request.intent, signal);
      stage = { deploymentId: request.intent.deploymentId, access: request.intent.access };
    }
    requireValue(request.intent.operation === "DeployDisabled" || request.intent.operation === "EnableDeployment", "BusinessComponentDeploymentIntentMismatch", "action");
    if (request.intent.operation === "DeployDisabled" && request.intent.deploymentId)
      stage = { deploymentId: request.intent.deploymentId };
    const binding = resolveCopilotDeploymentBinding(this.host, request.run, signal);
    const call = bindCopilotDeployment(request, resourceId, await this.baseline(request, "Copilot", resourceId, signal), request.intent.target, stage, binding);
    this.tool(call.toolName, request.run, signal, call.action.contractHash);
    requireValue(!disabledSourceHash || call.action.baselineHash === disabledSourceHash, "BusinessComponentBaselineChanged", "source");
    return this.register(call, request);
  }
  async readDeploymentAccess(run, intent, signal) {
    const target2 = accessTarget(intent);
    exact(intent.access, ["Type", "Mode", "Read"], [], "access");
    requireValue(intent.access.Type === "DeploymentAccess" && Array.isArray(intent.access.Read), "CopilotDeploymentAccessUnconfirmed", "access");
    for (const principal of intent.access.Read)
      exact(principal, ["Kind"], ["ID", "Ref", "GroupScope", "GroupApplication", "Name"], "access.Read");
    validatePermissionConfiguration(target2, intent.access);
    const response3 = await this.read("appbuilder_component_permissions_get", {
      applicationId: intent.target.applicationId,
      component: target2.Component,
      componentId: target2.ID
    }, run, signal);
    let snapshot;
    try {
      snapshot = object(parseMcpBody(response3), "permissions");
    } catch {
      requireValue(false, "CopilotDeploymentAccessUnconfirmed", "access");
    }
    assertAkAgentSecretFree(snapshot);
    validateComponentPermissionSnapshot(target2, snapshot, false);
    exact(snapshot.Configuration, ["Type", "Mode", "Read"], [], "permissions.Configuration");
    return snapshot;
  }
  async verifyAccess(run, intent, signal) {
    const { Configuration: current } = await this.readDeploymentAccess(run, intent, signal);
    requireValue(current.Type === "DeploymentAccess" && accessMatches(current, intent.access), "CopilotDeploymentAccessUnconfirmed", "access");
  }
  register(call, request) {
    requireValue(isPreparedScopedBusinessAction(call) && same26(call.scope, request.scope) && call.actionKey === request.actionKey && call.attempt === request.attempt, "BusinessComponentNotPrepared", "action");
    checkScopedBusinessAction(call, request.run, call.requestHash);
    this.prepared.set(call, request);
    return call;
  }
  async submit(call, signal) {
    var _this = this;
    const request = this.prepared.get(call);
    requireValue(request, "BusinessComponentNotPrepared", "action");
    const { run, intent } = request, { action } = call;
    requireValue(action.operation !== "Deploy" || action.bindingEvidence === void 0, "BusinessComponentRegisteredContractMismatch", call.toolName);
    requireValue(!await this.store.lookup(call), "BusinessComponentAlreadyClaimed", "action");
    await this.authorize(request, intent, signal);
    const toolName = this.tool(call.toolName, run, signal, action.contractHash);
    const permit = await this.host.confirmWrite(toolName, call, signal);
    requireValue(permit && same26(permit.run, run) && permit.requestHash === call.requestHash, "BusinessComponentPermitMismatch", "action");
    if (intent.operation === "EnableDeployment")
      await this.verifyAccess(run, intent, signal);
    await this.sourceRevalidation.get(call)?.(signal);
    this.tool(call.toolName, run, signal, action.contractHash);
    return this.store.dispatch(call, async function() {
      _this.tool(call.toolName, run, signal, action.contractHash);
      const response3 = await permit.invoke(signal);
      _this.checkConnection(run, signal);
      return observeScopedBusinessComponentResponse(call, run, call.requestHash, response3);
    });
  }
  async reconcileSave(context2, call, signal) {
    const { action } = call;
    if (action.operation === "Deploy") {
      checkScopedBusinessAction(call, context2.run, call.requestHash);
      requireValue(same26(context2.scope, call.scope) && context2.actionKey !== call.actionKey, "BusinessComponentReadbackUnsupported", "action");
      const { targetApplicationId: applicationId, sourceCopilotId } = action.arguments;
      const target2 = { applicationId, listSetId: applicationId, appId: action.targetAppId };
      const { run } = await this.authorize(context2, {
        operation: "ReconcileDeployment",
        resourceId: action.resourceId,
        target: target2,
        requestHash: call.requestHash
      }, signal);
      const current2 = await this.store.lookup(call);
      requireValue(current2, "BusinessComponentClaimMissing", "action");
      if (current2.status !== "Unknown" || !("pendingDeploymentId" in current2))
        return current2;
      const deploymentsResponse = await this.read("appbuilder_copilot_deployments_list", { applicationId, sourceCopilotId }, run, signal);
      const permissionsResponse = await this.read("appbuilder_component_permissions_get", { applicationId, component: "CopilotDeployment", componentId: int64(current2.pendingDeploymentId) }, run, signal);
      const evidence = { deploymentsResponse, permissionsResponse };
      assertJson(evidence);
      return this.store.reconcileDeployment(call, evidence);
    }
    requireValue((action.operation === "Create" || action.operation === "Update") && same26(context2.scope, call.scope) && context2.actionKey !== call.actionKey, "BusinessComponentReadbackUnsupported", "action");
    const { componentType } = action.arguments;
    checkScopedBusinessAction(call, context2.run, call.requestHash);
    await this.authorize(context2, { operation: "ReconcileSave", componentType, resourceId: action.resourceId, requestHash: call.requestHash }, signal);
    const current = await this.store.lookup(call);
    requireValue(current, "BusinessComponentClaimMissing", "action");
    if (current.status !== "Unknown")
      return current;
    let observed;
    try {
      observed = await this.baseline(context2, componentType, action.resourceId, signal);
    } catch (error2) {
      signal?.throwIfAborted();
      if (error2 instanceof ProtocolError && error2.code === "PermissionDenied")
        throw error2;
      return current;
    }
    const detail = readBusinessComponentDetail(context2.scope, componentType, action.resourceId, observed);
    const definitionHash = contentHash(detail);
    if (definitionHash !== contentHash(action.arguments.detail))
      return current;
    return this.store.recordReadback(call, {
      status: "ReadVerified",
      resourceId: action.resourceId,
      definitionHash,
      responseHash: contentHash(parseMcpBody(observed.response)),
      requestHash: call.requestHash
    });
  }
  async reconcileDeploymentAccess(context2, call, signal) {
    const { action } = call;
    requireValue(action.operation === "ConfigureDeploymentAccess" && same26(context2.scope, call.scope) && context2.actionKey !== call.actionKey, "BusinessComponentReadbackUnsupported", "action");
    checkScopedBusinessAction(call, context2.run, call.requestHash);
    const { applicationId, componentId, configuration: configuration2 } = action.arguments;
    const intent = {
      operation: "ReconcileDeploymentAccess",
      resourceId: action.resourceId,
      deploymentId: componentId,
      target: { applicationId, listSetId: applicationId, appId: action.targetAppId },
      disabledRequestHash: action.disabledRequestHash,
      access: configuration2,
      requestHash: call.requestHash
    };
    const request = await this.authorize(context2, intent, signal);
    const current = await this.store.lookup(call);
    requireValue(current, "BusinessComponentClaimMissing", "action");
    if (current.status !== "Unknown" && current.status !== "Applied")
      return current;
    const snapshot = await this.readDeploymentAccess(request.run, intent, signal);
    if (snapshot.Configuration.Type !== "DeploymentAccess" || !accessMatches(snapshot.Configuration, configuration2))
      return current;
    return this.store.recordReadback(call, {
      status: "AccessReadVerified",
      requestHash: call.requestHash,
      responseHash: digest2(snapshot),
      deploymentId: componentId
    });
  }
};

// dist/runtime/native-business-component-store.js
import { join as join15 } from "node:path";
function decodeOutcome(value, call) {
  const result = exact(value, ["status", "requestHash"], [
    "responseHash",
    "resourceId",
    "definitionHash",
    "identityConfirmed",
    "deploymentId",
    "deploymentStatus",
    "pendingDeploymentId",
    "originalResponseHash"
  ], "outcome");
  checkScopedBusinessAction(call, call.run, sha256(result.requestHash));
  const { action } = call;
  const save = action.operation === "Create" || action.operation === "Update";
  switch (result.status) {
    case "Unknown":
      exact(result, ["status", "requestHash"], ["originalResponseHash", "pendingDeploymentId"], "outcome");
      if (result.pendingDeploymentId !== void 0) {
        const id2 = int64(result.pendingDeploymentId);
        requireValue(action.operation === "Deploy" && (!action.arguments.deploymentId || action.arguments.deploymentId === id2), "BusinessComponentOutcomeMismatch", "outcome");
      }
      break;
    case "PermissionDenied":
      exact(result, ["status", "requestHash", "responseHash"], ["originalResponseHash"], "outcome");
      break;
    case "Acknowledged":
      exact(result, ["status", "requestHash", "responseHash", "identityConfirmed"], ["originalResponseHash"], "outcome");
      requireValue(save && typeof result.identityConfirmed === "boolean", "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "ReadVerified": {
      exact(result, ["status", "requestHash", "responseHash", "resourceId", "definitionHash"], ["originalResponseHash"], "outcome");
      requireValue(save && result.resourceId === action.resourceId && result.definitionHash === contentHash(action.arguments.detail), "BusinessComponentOutcomeMismatch", "outcome");
      break;
    }
    case "Published":
    case "Applied":
    case "Failed":
      exact(result, ["status", "requestHash", "responseHash"], ["originalResponseHash"], "outcome");
      requireValue(action.operation === "Publish" && result.status !== "Applied" || action.operation === "ConfigureDeploymentAccess" && result.status !== "Published", "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "Deployed":
      exact(result, ["status", "requestHash", "responseHash", "deploymentId", "deploymentStatus"], ["originalResponseHash"], "outcome");
      int64(result.deploymentId);
      requireValue(action.operation === "Deploy" && result.deploymentStatus === action.arguments.status && (action.arguments.deploymentId === void 0 || action.arguments.deploymentId === result.deploymentId), "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "AccessReadVerified":
      exact(result, ["status", "requestHash", "responseHash", "deploymentId"], ["originalResponseHash"], "outcome");
      requireValue(action.operation === "ConfigureDeploymentAccess" && result.deploymentId === action.arguments.componentId, "BusinessComponentOutcomeMismatch", "outcome");
      break;
    default:
      requireValue(false, "BusinessComponentOutcomeMismatch", "outcome");
  }
  if (result.status !== "Unknown")
    sha256(result.responseHash);
  if (result.originalResponseHash !== void 0)
    sha256(result.originalResponseHash);
  return result;
}
var NativeBusinessComponentStore = class {
  directory;
  constructor(directory) {
    this.directory = directory;
  }
  actionDirectory(call) {
    return join15(this.directory, contentHash([call.run.runId, call.actionKey]));
  }
  async restoreClaimed(run, actionKey, requestHash) {
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let stored;
    try {
      stored = JSON.parse(await readPrivate(join15(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
    assertAkAgentSecretFree(stored);
    const call = exact(stored, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "request");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    return await this.lookup(call) ? deepFreeze(call) : null;
  }
  async lookup(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    try {
      const stored = JSON.parse(await readPrivate(join15(directory, "outcome.json")));
      return decodeOutcome(stored, call);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  /** Persist a prepared, fully bound action before the host dispatches its MCP call. */
  async prepare(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    checkScopedBusinessAction(call, call.run, call.requestHash);
    assertAkAgentSecretFree(call);
    assertJson(call);
    return new LocalWriter(directory).withWriter(async function() {
      let existing;
      try {
        existing = JSON.parse(await readPrivate(join15(directory, "prepared.json")));
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      requireValue(existing === void 0, "BusinessComponentAlreadyPrepared", "action");
      await atomicReplace(join15(directory, "prepared.json"), canonicalJson(call));
      return deepFreeze(structuredClone(call));
    });
  }
  /** Claim exactly once and return the MCP request. Unknown claims are never made available for replay. */
  async claim(run, actionKey, requestHash, validatePrepared) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join15(directory, "prepared.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "BusinessComponentPreparationMissing", "action");
      throw error2;
    }
    assertAkAgentSecretFree(raw2);
    const call = exact(raw2, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "prepared");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    const unknown2 = decodeOutcome({ status: "Unknown", requestHash: call.requestHash }, call);
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "BusinessComponentAlreadyClaimed", "action");
      requireValue(call.action.operation !== "Deploy" || call.toolName === currentCopilotDeploymentTool, "BusinessComponentToolRevisionChanged", "toolName");
      await validatePrepared?.(call);
      assertJson(call);
      await atomicReplace(join15(directory, "request.json"), canonicalJson(call));
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(unknown2));
      return deepFreeze(structuredClone(call));
    });
  }
  /** Accepts only the original response for an existing claim, with no implicit retry or verification read. */
  async acceptResponse(run, actionKey, requestHash, response3) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join15(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "BusinessComponentClaimMissing", "action");
      throw error2;
    }
    assertAkAgentSecretFree(raw2);
    const call = exact(raw2, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "request");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    const originalResponse = structuredClone(response3);
    assertJson(originalResponse);
    const originalResponseHash = contentHash(originalResponse);
    const observed = decodeOutcome(observeScopedBusinessComponentResponse(call, run, requestHash, response3), call);
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown") {
        requireValue(current.requestHash === observed.requestHash && ("originalResponseHash" in current ? current.originalResponseHash : void 0) === originalResponseHash, "BusinessComponentOriginalResponseMismatch", "response");
        return current;
      }
      if ("originalResponseHash" in current) {
        requireValue(current.originalResponseHash === originalResponseHash, "BusinessComponentOriginalResponseMismatch", "response");
        return current;
      }
      const accepted = observed.status === "Unknown" ? { status: "Unknown", requestHash: observed.requestHash, originalResponseHash } : { ...observed, originalResponseHash };
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async dispatch(call, invoke) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    const unknown2 = decodeOutcome({ status: "Unknown", requestHash: call.requestHash }, call);
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "BusinessComponentAlreadyClaimed", "action");
      assertAkAgentSecretFree(call);
      assertJson(call);
      await atomicReplace(join15(directory, "request.json"), canonicalJson(call));
      assertJson(unknown2);
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(unknown2));
      try {
        const observed = decodeOutcome(await invoke(), call);
        if (observed.status !== "Unknown" || "pendingDeploymentId" in observed) {
          assertJson(observed);
          await atomicReplace(join15(directory, "outcome.json"), canonicalJson(observed));
        }
        return observed;
      } catch {
        return await _this.lookup(call) ?? unknown2;
      }
    });
  }
  async recoverClaimWriter(call, expectedToken) {
    requireValue(await this.lookup(call), "BusinessComponentClaimMissing", "action");
    await new LocalWriter(await privateDirectory(this.actionDirectory(call))).recover(expectedToken);
  }
  /** Rebuild the verified receipt in memory. Never persist permission principals or return them to the CLI. */
  deploymentReceipt(call, evidence, outcome) {
    const { action } = call;
    requireValue(action.operation === "Deploy", "BusinessComponentReadbackUnsupported", "action");
    const reads = exact(evidence, ["deploymentsResponse", "permissionsResponse"], ["originalResponse"], "deploymentReadback");
    const expected = action.arguments;
    let id2;
    if ("originalResponseHash" in outcome) {
      requireValue(reads.originalResponse && outcome.originalResponseHash === contentHash(reads.originalResponse), "BusinessComponentOriginalResponseMismatch", "originalResponse");
      const original = object(parseMcpBody(reads.originalResponse), "originalResponse");
      id2 = int64(original.DeploymentId);
      requireValue(original.Status === "Unknown" && (!expected.deploymentId || expected.deploymentId === id2), "CopilotDeploymentReceiptMismatch", "DeploymentId");
    } else {
      requireValue("pendingDeploymentId" in outcome, "BusinessComponentOriginalResponseMismatch", "originalResponse");
      id2 = int64(outcome.pendingDeploymentId);
    }
    const list = reads.deploymentsResponse;
    const scope2 = { applicationId: expected.targetApplicationId, listSetId: expected.targetApplicationId, appId: action.targetAppId };
    const deployments = readBusinessCopilotDeployments(scope2, list, expected.sourceCopilotId);
    const index = deployments.items.findIndex(function(item) {
      return item.id === id2 && item.status === expected.status;
    });
    requireValue(index >= 0, "CopilotDeploymentReceiptMismatch", "deployments");
    const items2 = object(parseMcpBody(list), "deployments").Items;
    return { structuredContent: {
      Status: "Deployed",
      DeploymentId: id2,
      Deployment: items2[index],
      Permissions: parseMcpBody(reads.permissionsResponse)
    } };
  }
  async reconcileDeployment(call, evidence) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown")
        return current;
      const receipt = _this.deploymentReceipt(call, evidence, current);
      const verified = observeScopedBusinessComponentResponse(call, call.run, call.requestHash, receipt);
      requireValue(verified.status === "Deployed", "CopilotDeploymentReceiptMismatch", "deploymentReadback");
      const accepted = "originalResponseHash" in current ? { ...verified, originalResponseHash: current.originalResponseHash } : verified;
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async recordReadback(call, next) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    const outcome = decodeOutcome(next, call);
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown" && !(current.status === "Applied" && outcome.status === "AccessReadVerified"))
        return current;
      const accepted = "originalResponseHash" in current ? { ...outcome, originalResponseHash: current.originalResponseHash } : outcome;
      assertJson(accepted);
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
};

// dist/runtime/native-agent-run-store.js
import { join as join16 } from "node:path";
function check(call, run, requestHash) {
  const { requestHash: storedHash, ...request } = call;
  requireValue(call.run.runId === run.runId && call.run.planRef === run.planRef && call.run.planHash === run.planHash && call.run.host === run.host && call.run.environment === run.environment && call.run.endpoint === run.endpoint && call.run.connectionIdentity === run.connectionIdentity && storedHash === sha256(requestHash) && storedHash === contentHash(request), "AgentRunClaimMismatch", "request");
  int64(call.agentID, "agentID");
  int64(call.scope.applicationId, "scope.applicationId");
  int64(call.scope.listSetId, "scope.listSetId");
  requireValue(call.scope.applicationId === call.scope.listSetId && Number.isSafeInteger(call.scope.appId) && (call.scope.appId === 30 || call.scope.appId === 41), "AgentRunScopeMismatch", "scope");
  requireValue(call.actionKey.length > 0 && Number.isSafeInteger(call.attempt) && call.attempt > 0, "AgentRunAttemptInvalid", "actionKey/attempt");
  sha256(call.membershipHash);
  sha256(call.inputContractHash);
  assertJson(call.request);
  assertAkAgentSecretFree(call.request);
}
function decodeOutcome2(value, call) {
  const record3 = exact(value, ["status", "requestHash"], ["responseHash", "productStatus"], "outcome");
  requireValue(record3.requestHash === call.requestHash, "AgentRunOutcomeMismatch", "outcome.requestHash");
  if (record3.status === "Unknown") {
    exact(record3, ["status", "requestHash"], [], "outcome");
    return record3;
  }
  requireValue(record3.status === "Accepted", "AgentRunOutcomeMismatch", "outcome.status");
  exact(record3, ["status", "requestHash", "responseHash"], ["productStatus"], "outcome");
  sha256(record3.responseHash);
  requireValue(record3.productStatus === void 0 || Number.isSafeInteger(record3.productStatus), "AgentRunOutcomeMismatch", "outcome.productStatus");
  return record3;
}
var NativeAgentRunStore = class {
  directory;
  constructor(directory) {
    this.directory = directory;
  }
  actionDirectory(call) {
    return join16(this.directory, contentHash([call.run.runId, call.actionKey]));
  }
  async prepare(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    check(call, call.run, call.requestHash);
    assertJson(call);
    return new LocalWriter(directory).withWriter(async function() {
      let existing;
      try {
        existing = JSON.parse(await readPrivate(join16(directory, "prepared.json")));
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      requireValue(existing === void 0, "AgentRunAlreadyPrepared", "action");
      await atomicReplace(join16(directory, "prepared.json"), canonicalJson(call));
      return deepFreeze(structuredClone(call));
    });
  }
  async claim(run, actionKey, requestHash) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "prepared.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "AgentRunPreparationMissing", "action");
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "prepared");
    check(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "AgentRunClaimMismatch", "actionKey");
    const unknown2 = { status: "Unknown", requestHash: call.requestHash };
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "AgentRunAlreadyClaimed", "action");
      await atomicReplace(join16(directory, "request.json"), canonicalJson(call));
      await atomicReplace(join16(directory, "outcome.json"), canonicalJson(unknown2));
      return deepFreeze(structuredClone(call));
    });
  }
  async acceptResponse(run, actionKey, requestHash, response3) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "AgentRunClaimMissing", "action");
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "request");
    check(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "AgentRunClaimMismatch", "actionKey");
    const original = structuredClone(response3);
    assertJson(original);
    const responseHash = contentHash(original);
    let productStatus;
    const body = original.structuredContent;
    if (body && typeof body === "object" && !Array.isArray(body) && Number.isSafeInteger(body.Status))
      productStatus = body.Status;
    const accepted = {
      status: "Accepted",
      requestHash: call.requestHash,
      responseHash,
      ...productStatus === void 0 ? {} : { productStatus }
    };
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "AgentRunClaimMissing", "action");
      if (current.status === "Accepted") {
        requireValue(current.responseHash === responseHash, "AgentRunOriginalResponseMismatch", "response");
        return current;
      }
      await atomicReplace(join16(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async lookup(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    try {
      return decodeOutcome2(JSON.parse(await readPrivate(join16(directory, "outcome.json"))), call);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async restoreClaimed(run, actionKey, requestHash) {
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "request");
    check(call, run, requestHash);
    return await this.lookup(call) ? deepFreeze(call) : null;
  }
};

// dist/adapters/list-maintenance/index.js
function decodeSuccessfulListRead(response3, path) {
  const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], path);
  requireValue(body.Status === 0, "ListReadUnavailable", path);
  return body.Data;
}
function decodeMaintenanceOwner(response3, target2) {
  const listType = target2.listType;
  requireValue(listType === 1 || listType === 16, "UnsupportedListType", "target");
  return decodeUatLayoutMetadataRead(decodeSuccessfulListRead(response3, "metadata"), { ...target2, listType });
}
function decodeListMaintenanceRoot(response3, owner) {
  const root = object(decodeSuccessfulListRead(response3, "list"), "list.Data");
  assertJson(root);
  requireValue(root.ListID === owner.owner.listId && root.AppID === owner.metadataAppId && root.Type === owner.owner.listType && typeof root.Title === "string" && Number.isInteger(root.Status), "ListMaintenanceOwnerMismatch", "list.Data");
  const metadata2 = object(owner.wire, "metadata.Data");
  for (const key of ["Title", "LayoutView", "IsVerRecord", "HasComment"]) {
    if (Object.hasOwn(metadata2, key))
      requireValue(Object.hasOwn(root, key) && canonicalJson(metadata2[key]) === canonicalJson(root[key]), "ListMaintenanceBaselineMismatch", key);
  }
  return root;
}
function decodeListMaintenanceFields(response3, owner) {
  const fields = decodeSuccessfulListRead(response3, "fields");
  const native = owner.definitions.map(function(field) {
    return { definition: field.Definition, readOnly: field.ReadOnly };
  });
  assertJson(fields);
  requireValue(Array.isArray(fields) && canonicalJson(fields) === canonicalJson(native.map(function(field) {
    return field.definition;
  })), "ListMaintenanceBaselineMismatch", "Fields");
  return native;
}
function decodeMaintenanceFormIds(owner) {
  const index = object(object(owner.wire, "metadata.Data").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "CompleteFormIndexRequired", "ObjectIndex");
  const ids = /* @__PURE__ */ new Set();
  for (const raw2 of index.Items) {
    const item = object(raw2, "ObjectIndex.Item");
    if (item.Kind !== "Form")
      continue;
    const id2 = int64(item.ObjectID, "ObjectID");
    requireValue(item.Type === 1 && !ids.has(id2), "InvalidFormIndex", id2);
    ids.add(id2);
  }
  return [...ids];
}

// dist/core/domains/list/maintenance.js
var actions = ["add", "edit", "view"];
var presentation = ["placeholder", "displayLabel", "showtime", "dateformat", "displayThousandths", "rounded-to"];
var fieldKeys = ["ListID", "FieldID", "FieldName", "FieldType", "FieldIndex", "DisplayName", "InternalName", "Type", "Status", "Category", "IsSort", "IsSystem", "IsUnique"];
var nullableFieldKeys = ["DefaultValue", "Rules", "Ext1", "Ext2", "Ext3"];
function sameListValue(left, right) {
  return left === void 0 || right === void 0 ? left === right : canonicalJson(left) === canonicalJson(right);
}
function patchListMetadata(before, patch, formIds) {
  assertJson(before);
  assertJson(patch);
  exact(patch, [], ["Title", "Description", "IsVerRecord", "HasComment", "LayoutView"], "patch");
  const { Title, Description, IsVerRecord, HasComment, LayoutView } = patch;
  requireValue((Title === void 0 || typeof Title === "string") && (Description === void 0 || typeof Description === "string") && (IsVerRecord === void 0 || typeof IsVerRecord === "boolean") && (HasComment === void 0 || typeof HasComment === "boolean"), "InvalidMetadataPatch", "patch");
  if (LayoutView !== void 0) {
    exact(LayoutView, [], [...actions, "opentype", "modalsize"], "LayoutView");
    if (LayoutView.opentype !== void 0)
      for (const value of Object.values(exact(LayoutView.opentype, [], actions, "opentype")))
        requireValue(typeof value === "string" && ["current", "modal", "slide", "new"].includes(value), "InvalidFormOpenType", "opentype");
    if (LayoutView.modalsize !== void 0)
      for (const value of Object.values(exact(LayoutView.modalsize, [], actions, "modalsize")))
        requireValue(typeof value === "number" && [-1, 0, 1, 2, 3].includes(value), "InvalidFormModalSize", "modalsize");
  }
  const prior = before.LayoutView;
  requireValue((prior === void 0 || prior === null || typeof prior === "string") && (before.Type === 1 || before.Type === 16) && typeof before.Status === "number" && typeof before.Title === "string", "InvalidMetadataBaseline", "ListInfo");
  const current = { ...before, ListID: int64(before.ListID), Type: before.Type, Status: before.Status, Title: before.Title };
  if (typeof prior === "string" && prior !== "")
    current.LayoutView = JSON.parse(prior);
  else
    delete current.LayoutView;
  const updated = updateListMetadata(current, {
    ...Title === void 0 ? {} : { title: Title },
    ...Description === void 0 ? {} : { description: Description },
    ...IsVerRecord === void 0 ? {} : { isVerRecord: IsVerRecord },
    ...HasComment === void 0 ? {} : { hasComment: HasComment },
    ...LayoutView === void 0 ? {} : { layoutView: LayoutView }
  });
  const changes = {};
  for (const key of ["Title", "Description", "IsVerRecord", "HasComment"]) {
    if (patch[key] !== void 0 && updated[key] !== before[key])
      changes[key] = updated[key];
  }
  if (LayoutView !== void 0 && !sameListValue(updated.LayoutView, current.LayoutView)) {
    const next = object(updated.LayoutView, "LayoutView");
    const original = current.LayoutView === void 0 ? {} : object(current.LayoutView, "baseline.LayoutView");
    if (actions.some(function(action) {
      return original[action] !== next[action];
    })) {
      requireValue(formIds !== void 0, "CompleteFormIndexRequired", "LayoutView");
      for (const action of actions)
        requireValue(next[action] === "default" && original[action] === "default" || formIds.includes(int64(next[action], action)), "UnknownFormBinding", action);
    }
    changes.LayoutView = canonicalJson(updated.LayoutView);
  }
  requireValue(Object.keys(changes).length > 0, "EmptyListMaintenanceChange", "patch");
  return changes;
}
function patchExistingListFields(fields, patches, resources) {
  assertJson(patches);
  requireValue(Array.isArray(patches) && patches.length > 0, "EmptyListMaintenanceChange", "fields");
  const writes = /* @__PURE__ */ new Map();
  const formulas = [];
  for (const patch of patches) {
    exact(patch, ["fieldId"], ["displayName", "presentation", "formula", "dateDefault", "rules", "defaultValue", "isUnique", "generatedIds"], "fieldPatch");
    const id2 = int64(patch.fieldId);
    const source3 = fields.find(function(field) {
      return field.definition.FieldID === id2;
    });
    requireValue(!writes.has(id2) && source3 && !source3.readOnly && (source3.definition.IsSystem === false || source3.definition.IsSystem === true && source3.definition.FieldName === "Title"), "ExistingFieldNotWritable", id2);
    const original = exact(source3.definition, fieldKeys, [...nullableFieldKeys, "IsIndex", "Created", "Modified", "CreatedBy", "ModifiedBy"], "field");
    for (const key of ["FieldName", "FieldType", "DisplayName", "InternalName", "Type"])
      requireValue(typeof original[key] === "string" && original[key].trim().length > 0, "IncompleteFieldCarrier", key);
    for (const key of ["Category", "FieldIndex", "Status"])
      requireValue(Number.isSafeInteger(original[key]), "IncompleteFieldCarrier", key);
    const renameOnly = patch.displayName !== void 0 && Object.keys(patch).every(function(key) {
      return key === "fieldId" || key === "displayName";
    });
    requireValue((original.IsIndex === void 0 || original.IsIndex === false || original.IsIndex === true && renameOnly) && typeof original.IsSort === "boolean" && typeof original.IsUnique === "boolean", "UnmappedFieldCarrier", "field");
    for (const key of nullableFieldKeys)
      requireValue(original[key] == null || typeof original[key] === "string", "IncompleteFieldCarrier", key);
    const definition = Object.fromEntries([...fieldKeys, ...nullableFieldKeys].filter(function(key) {
      return Object.hasOwn(original, key);
    }).map(function(key) {
      return [key, source3.definition[key]];
    }));
    if (patch.displayName !== void 0) {
      requireValue(typeof patch.displayName === "string" && patch.displayName.trim().length > 0, "InvalidFieldDisplayName", id2);
      definition.DisplayName = patch.displayName.trim();
    }
    if (patch.isUnique !== void 0) {
      requireValue(!original.IsSystem && typeof patch.isUnique === "boolean", "InvalidFieldUniqueness", id2);
      definition.IsUnique = patch.isUnique;
    }
    if (patch.defaultValue !== void 0) {
      requireValue(original.Type !== "datepicker", "UseDateDefault", id2);
      const value = patch.defaultValue === null ? null : normalizeDataListFieldDefault(String(original.Type), patch.defaultValue);
      definition.DefaultValue = value == null || typeof value === "string" ? value : canonicalJson(value);
    }
    const ids = patch.generatedIds ?? [];
    requireValue(Array.isArray(ids) && ids.every(function(id3) {
      return typeof id3 === "string" && isNativeGuid(id3);
    }) && new Set(ids.map(function(id3) {
      return id3.toLowerCase();
    })).size === ids.length, "InvalidFieldAllocation", "generatedIds");
    if (patch.rules !== void 0 || patch.presentation !== void 0 || patch.formula !== void 0 || patch.dateDefault !== void 0) {
      const requested = patch.presentation === void 0 ? {} : exact(patch.presentation, [], presentation, "presentation");
      const control = String(original.Type);
      requireValue(/^[a-z][a-z0-9_-]*$/.test(control), "InvalidFieldType", control);
      requireValue(patch.formula === void 0 || control === "calculated-column", "ExistingFieldFormulaUnsupported", id2);
      const schema = object(JSON.parse(requireFixedResource(resources, "schemas/datalist/field/".concat(control, "/schema.json"), "Schema").content), "schema");
      const properties2 = object(object(object(schema.configurations, "configurations").Rules, "Rules").properties, "properties");
      for (const key of Object.keys(requested))
        requireValue(Object.hasOwn(properties2, key), "UnsupportedFieldPresentation", key);
      const rules = typeof original.Rules === "string" ? object(JSON.parse(original.Rules), "Rules") : {};
      const updates = patch.rules === void 0 ? {} : object(patch.rules, "rules");
      for (const key of Object.keys(updates)) {
        requireValue(Object.hasOwn(properties2, key) && !Object.hasOwn(requested, key) && key !== "calculated" && !(control === "datepicker" && key === datePickerMode), "InvalidFieldRulePatch", key);
      }
      const configured = patch.rules === void 0 ? rules : configureDataListFields({
        fields: [{ ...source3.definition, Rules: rules }],
        changes: [{ fieldName: String(original.FieldName), type: control, rules: patch.rules }],
        allocations: [{ uuids: ids }],
        resources
      }).configured[0].Rules;
      const merged = { ...object(configured, "Rules"), ...requested, ...patch.formula === void 0 ? {} : { calculated: patch.formula } };
      if (patch.dateDefault !== void 0) {
        requireValue(control === "datepicker", "ExistingFieldDateDefaultUnsupported", id2);
        const { mode, value } = exact(patch.dateDefault, ["mode"], ["value"], "dateDefault");
        requireValue(mode === "0" || mode === "1", "InvalidDateDefaultMode", "dateDefault.mode");
        merged[datePickerMode] = mode;
        if (mode === "1") {
          definition.DefaultValue = validateSpecifiedDatePickerDefault(value, function(path) {
            throw new ProtocolError("InvalidDateDefaultValue", path);
          });
        } else {
          requireValue(!Object.hasOwn(patch.dateDefault, "value"), "UnexpectedDateDefaultValue", "dateDefault.value");
          if (original.DefaultValue != null)
            definition.DefaultValue = null;
        }
      }
      if (patch.formula !== void 0) {
        const internalName = text(original.InternalName, "InternalName");
        if (!hasCalculatedFieldFormula({ rules: merged }))
          throw new ListFieldFormulaError("ListFieldFormulaDefinitionRequired", internalName, "FORMULA_OR_RESULT_TYPE_MISSING");
        if (!sameListValue(rules.calculated, patch.formula))
          formulas.push({ fieldId: id2, internalName, expression: patch.formula });
      }
      validateDataListFieldRules(control, merged, resources, { baselineRules: rules, allowFormulaValues: patch.formula !== void 0 });
      if (!sameListValue(merged, rules))
        definition.Rules = canonicalJson(merged);
    }
    requireValue(Object.entries(definition).some(function([key, value]) {
      return !sameListValue(value, source3.definition[key]);
    }), "EmptyListMaintenanceChange", id2);
    writes.set(id2, definition);
  }
  for (const key of ["FieldID", "FieldName", "InternalName"]) {
    const values = fields.map(function(field) {
      return ordinalIgnoreCaseKey(text(field.definition[key], key));
    });
    requireValue(new Set(values).size === values.length, "DuplicateFieldStorageIdentity", key);
  }
  const names = /* @__PURE__ */ new Map();
  for (const field of fields) {
    const name = writes.get(String(field.definition.FieldID))?.DisplayName ?? field.definition.DisplayName;
    if (typeof name === "string") {
      const key = ordinalIgnoreCaseKey(name);
      names.set(key, (names.get(key) ?? 0) + 1);
    }
  }
  for (const field of writes.values())
    requireValue(names.get(ordinalIgnoreCaseKey(String(field.DisplayName))) === 1, "DuplicateFieldDisplayName", String(field.FieldID));
  if (formulas.length)
    validateCalculatedFieldFormulas(formulas, fields.map(function(field) {
      return writes.get(String(field.definition.FieldID)) ?? field.definition;
    }), resources);
  return [...writes.values()];
}

// dist/runtime/native-list-maintenance.js
var listMaintenanceContracts = deepFreeze({
  List: { tool: "appbuilder_list_write", toolHash: "e8c4a89d54246e1a33d39105423445bed3357dab221a165664a5dccd9915bb39", operationHash: "a79e6308b05e828dbe7eea355689da96556546d467da69e47ca3fa037e613a1e" },
  Fields: { tool: "appbuilder_list_fields_write", toolHash: "06cf00fb4e11ceb9139c92e93edd1186acc1bfb94f5ab9f16a7eef3d1c866a3f", operationHash: "523f77956ce74ef30078d09b9b1a93e1ab5f8b54ea289755bb8779bc0bc10286" }
});
async function prepareNativeListMaintenance(input2, reads, source3, signal) {
  return buildNativeListMaintenance(input2, reads, source3, true, signal);
}
async function buildNativeListMaintenance(input2, reads, source3, current, signal) {
  asJson3({ input: input2, reads, source: source3 });
  const fixed = structuredClone({ input: input2, reads, source: source3 });
  const target2 = fixed.input.target, kind = fixed.input.kind;
  requireValue(kind === "List" || kind === "Fields", "UnsupportedListMaintenanceKind", "kind");
  exact(fixed.input, ["kind", "target", kind === "List" ? "patch" : "patches"], [], "input");
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  requireValue(int64(target2.objectId) === int64(target2.listId), "ListMaintenanceOwnerMismatch", "objectId");
  exact(fixed.reads, ["contract", "metadata", kind === "List" ? "list" : "fields"], [], "reads");
  const operation4 = object(parseMcpBody(fixed.reads.contract), "contract");
  requireListOperation(asJson3(operation4), kind, "Update");
  const operationHash = contentHash(asJson3(operation4));
  const contract3 = { ...listMaintenanceContracts[kind], operationHash };
  const owner = decodeMaintenanceOwner(fixed.reads.metadata, target2);
  requireValue(!owner.readOnly, "ReadOnlyListMaintenance", "metadata");
  requireValue(fixed.source.ref.agentType === (target2.listType === 1 ? "ListAgent" : "DocmentLibraryPlanAgent"), "ListMaintenanceSnapshotAgentMismatch", "source");
  const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
  const catalog = current ? await listCurrentResources(fixed.source, snapshot, signal) : snapshot;
  const resources = [];
  let before, change, ids;
  if (fixed.input.kind === "List") {
    const root = decodeListMaintenanceRoot(fixed.reads.list, owner);
    const patch = fixed.input.patch;
    const actionChange = patch.LayoutView && ["add", "edit", "view"].some(function(key) {
      return Object.hasOwn(patch.LayoutView, key);
    });
    const formIds = actionChange ? decodeMaintenanceFormIds(owner) : void 0;
    change = { Metadata: patchListMetadata(root, patch, formIds) };
    before = root;
    ids = [target2.listId];
  } else {
    const fields = decodeListMaintenanceFields(fixed.reads.fields, owner);
    requireValue(Array.isArray(fixed.input.patches), "InvalidFieldPatches", "patches");
    const fieldTypes = /* @__PURE__ */ new Set();
    let needsFormula = false;
    for (const patch of fixed.input.patches) {
      if (patch.rules === void 0 && patch.presentation === void 0 && patch.formula === void 0 && patch.dateDefault === void 0)
        continue;
      const fieldType = fields.find(function(field) {
        return field.definition.FieldID === patch.fieldId && !field.readOnly;
      })?.definition.Type;
      fieldTypes.add(fieldType);
      if (patch.formula !== void 0 && fieldType === "calculated-column")
        needsFormula = true;
    }
    for (const fieldType of fieldTypes) {
      requireValue(typeof fieldType === "string" && /^[a-z][a-z0-9_-]*$/.test(fieldType), "ExistingFieldNotWritable", "fieldPatch");
      const path = "schemas/datalist/field/".concat(fieldType, "/schema.json");
      const resource = await catalog.get(path, signal);
      requireValue(resource?.kind === "Schema", "MissingFieldSchema", path);
      resources.push({ relativePath: resource.relativePath, content: resource.content, contentHash: resource.contentHash, kind: resource.kind });
    }
    if (needsFormula)
      resources.push(...await readListFieldFormulaResources(fixed.source, signal));
    const upserts = patchExistingListFields(fields, fixed.input.patches, resources);
    change = { Fields: { Upserts: upserts } };
    before = fields.map(function(field) {
      return field.definition;
    });
    ids = upserts.map(function(field) {
      return int64(field.FieldID);
    });
  }
  signal?.throwIfAborted();
  const argumentsValue = { applicationId: target2.applicationId, listId: target2.listId, input: { Mode: "Update", ...change } };
  validateFormWire(argumentsValue, operation4.InputSchema);
  const artifact = {
    kind: "NativeListMaintenance",
    contract: contract3,
    target: target2,
    operation: "Update",
    arguments: argumentsValue,
    baselineHash: contentHash(before),
    readsHash: contentHash(asJson3(fixed.reads)),
    approvalHash: contentHash(asJson3(fixed.input)),
    snapshotHash: fixed.source.ref.snapshotHash,
    resources,
    expectedReceipt: { Kind: kind, ListId: target2.listId, ObjectIds: ids.map(function(id2) {
      return int64(id2);
    }) }
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function decodeNativeListMaintenanceReceipt(artifact, requestHash, response3) {
  const { requestHash: expected, ...prepared2 } = artifact;
  requireValue(sha256(requestHash) === expected && contentHash(asJson3(prepared2)) === expected, "ListMaintenanceArtifactMismatch", "requestHash");
  try {
    const body = object(parseMcpBody(response3), "response");
    if (body.Receipt !== void 0) {
      const receipt = object(body.Receipt, "Receipt");
      requireValue(receipt.Deleted === false && (receipt.DeletedIds == null || same26(receipt.DeletedIds, [])), "UnexpectedListMaintenanceDeletion", "Receipt");
    }
    return decodeNumericReceipt(body, "List", { success: 0, failed: [] }, artifact.expectedReceipt);
  } catch {
    return validateResult({ status: "Unknown", partialReceipts: [], error: { code: "ListMaintenanceUncertain", paths: [], source: "Protocol", disposition: "manual" } });
  }
}

// dist/runtime/list-sample-records.js
var listSampleContract = deepFreeze({
  tool: "appbuilder_list_sample_records_create",
  toolHash: "a30d90b862aeb2c4f651eabb7094feafa15dd58fda4b3b997f0ea75e0ff6e4ce",
  operationHash: "b865cb6be9b4b7171430ad9631a2851d73d0706f3add9267d2b34d69f3e98092",
  readTool: "lists_item_get",
  readToolHash: "a42a1e5ac24dac716c574caabb6a66734f4fc9fd5358d30ea0dc2a9b3360b2d8"
});
function recordCall(listId, recordId, fields) {
  return { tool: "lists_item_get", arguments: {
    listScope: "Flowcraft",
    columnType: "FieldName",
    listID: int64(listId),
    id: int64(recordId),
    fields: ["ListDataID", ...[...new Set(fields)].filter(function(field) {
      return field !== "ListDataID";
    }).sort()].join(",")
  } };
}
function readExactRecord(observation, call) {
  requireValue(same26(observation.call, call), "ListRecordReadCallMismatch", "call");
  const record3 = object(decodeSuccessfulListRead(observation.response, "record"), "record.Data");
  requireValue(record3.ListDataID === call.arguments.id && Object.values(record3).every(function(value) {
    return typeof value === "string";
  }), "ListRecordReadIdentityMismatch", "ListDataID");
  return record3;
}
function scalar2(type3, value, rules) {
  if (typeof value !== "string" || rules.required === true && !value.trim())
    return false;
  if (type3 === "input" || type3 === "textarea")
    return rules.encrypt !== true;
  if (["input_number", "currency", "percent"].includes(type3))
    return /^[+-]?\d+(?:\.\d+)?$/.test(value);
  if (type3 === "switch")
    return value === "true" || value === "false";
  if (type3 === "radio")
    return Array.isArray(rules.choices) && rules.choices.includes(value);
  if (type3 === "time")
    return /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
  if (type3 === "datepicker") {
    const date = value.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(date).toISOString().slice(0, 10) === date && (rules.showtime !== true || value.length > 10);
  }
  return false;
}
function sampleOwner(metadata2, target2) {
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  const owner = decodeMaintenanceOwner(metadata2, target2);
  requireValue(target2.objectId === target2.listId && target2.listType === 1 && (owner.metadataAppId === 30 || owner.metadataAppId === 41), "SampleListScopeUnsupported", "target");
  return owner;
}
function sampleLookupReadCall(target2, metadata2, fieldName, reference2) {
  exact(reference2, ["listId", "recordId"], [], "lookup");
  const destination = sampleOwner(metadata2, target2);
  const field = destination.definitions.find(function(field2) {
    return !field2.ReadOnly && field2.Definition.IsSystem === false && field2.Definition.FieldName === fieldName;
  });
  requireValue(field?.Definition.Type === "lookup" && typeof field.Definition.Rules === "string", "SampleLookupFieldUnsupported", fieldName);
  const rule2 = object(JSON.parse(field.Definition.Rules), "lookup.Rules");
  requireValue(rule2.appid === destination.metadataAppId && rule2.listsetid === target2.applicationId && rule2.listid === int64(reference2.listId) && rule2["max-selection"] === 1 && rule2.readonly !== true && typeof rule2.listfield === "string" && /^[A-Za-z][A-Za-z0-9_]*$/.test(rule2.listfield), "SampleLookupSourceMismatch", fieldName);
  return deepFreeze(recordCall(reference2.listId, reference2.recordId, [rule2.listfield]));
}
function prepareListSampleRecords(target2, records, contract3, metadata2, lookupEvidence = [], codec) {
  assertJson({ target: target2, records, contract: contract3, metadata: metadata2, lookupEvidence });
  const operation4 = object(parseMcpBody(contract3), "contract");
  requireListOperation(asJson3(operation4), "SampleRecords", "Create");
  const owner = sampleOwner(metadata2, target2);
  requireValue(!owner.readOnly && Array.isArray(records) && records.length > 0 && records.length <= 1e3, "InvalidSampleRecords", "records");
  const fields = new Map(owner.definitions.map(function(field) {
    return [field.Definition.FieldName, field];
  }));
  const requiredLookups = owner.definitions.filter(function(field) {
    return !field.ReadOnly && !field.Definition.IsSystem && field.Definition.Type === "lookup" && typeof field.Definition.Rules === "string" && object(JSON.parse(field.Definition.Rules), "lookup.Rules").required === true;
  }).map(function(field) {
    return text(field.Definition.FieldName, "FieldName");
  });
  const ids = /* @__PURE__ */ new Set();
  const lookups = [];
  const evidenceByCall = /* @__PURE__ */ new Map();
  const usedEvidence = /* @__PURE__ */ new Set();
  for (const evidence of lookupEvidence) {
    const key = contentHash(asJson3(evidence.read.call));
    requireValue(!evidenceByCall.has(key), "AmbiguousSampleLookupEvidence", "lookupEvidence");
    evidenceByCall.set(key, evidence);
  }
  const ordered = records.map(function(record3) {
    exact(record3, ["id", "values"], [], "record");
    const Id = int64(record3.id);
    requireValue(!ids.has(Id), "DuplicateSampleRecord", Id);
    ids.add(Id);
    const values = object(record3.values, "values"), supplied = Object.entries(values);
    requireValue(supplied.length > 0, "InvalidSampleRecords", Id);
    for (const fieldName of requiredLookups)
      requireValue(Object.hasOwn(values, fieldName), "RequiredSampleLookupMissing", fieldName);
    const Values = Object.fromEntries(supplied.map(function([fieldName, value]) {
      const field = fields.get(fieldName);
      requireValue(field, "SampleFieldNotWritableUseFieldName", fieldName);
      requireValue(field.Definition.ListID === target2.listId && (fieldName === "Title" && field.Definition.Type === "input" || !field.ReadOnly && field.Definition.IsSystem === false), "SampleFieldNotWritable", fieldName);
      const definition = field.Definition;
      requireValue(definition.Rules == null || typeof definition.Rules === "string", "InvalidSampleFieldRules", fieldName);
      const rules = definition.Rules == null ? {} : object(JSON.parse(definition.Rules), "Rules");
      requireValue(rules.readonly !== true, "SampleFieldNotWritable", fieldName);
      if (definition.Type !== "lookup") {
        requireValue(typeof definition.Type === "string" && scalar2(definition.Type, value, rules), "UnsupportedSampleValue", fieldName);
        return [fieldName, value];
      }
      requireValue(codec && typeof codec.id === "string" && codec.id.trim().length > 0, "SampleLookupCodecUnavailable", fieldName);
      const reference2 = value;
      const call = sampleLookupReadCall(target2, metadata2, fieldName, reference2);
      const key = contentHash(asJson3(call)), matched = evidenceByCall.get(key);
      requireValue(matched && matched.target.applicationId === target2.applicationId && matched.target.listId === reference2.listId, "SampleLookupSourceMismatch", fieldName);
      const source3 = sampleOwner(matched.metadata, matched.target);
      requireValue(source3.metadataAppId === owner.metadataAppId, "SampleLookupSourceMismatch", fieldName);
      requireValue(source3.updateFields.some(function(field2) {
        return field2.fieldName === rules.listfield;
      }), "SampleLookupSourceFieldMissing", fieldName);
      const row = readExactRecord(matched.read, call);
      requireValue(typeof row[String(rules.listfield)] === "string", "SampleLookupSourceFieldMissing", fieldName);
      const wire = codec.encodeSingleRecord(reference2.recordId);
      requireValue(typeof wire === "string" && wire.length > 0 && codec.decodeSingleRecord(wire) === reference2.recordId, "SampleLookupCodecMismatch", fieldName);
      lookups.push({ recordId: Id, fieldName, sourceId: reference2.recordId, sourceListId: reference2.listId, evidenceHash: contentHash(asJson3(matched)) });
      usedEvidence.add(key);
      return [fieldName, wire];
    }));
    return { Id, Values };
  });
  requireValue(usedEvidence.size === lookupEvidence.length, "UnboundSampleLookupEvidence", "lookupEvidence");
  const argumentsValue = { applicationId: target2.applicationId, listId: target2.listId, records: ordered };
  compileJsonSchema(asJson3(operation4.InputSchema)).validate(asJson3(argumentsValue));
  const artifact = {
    kind: "ListSampleRecords",
    target: structuredClone(target2),
    contract: listSampleContract,
    atomic: false,
    automaticReplay: false,
    arguments: argumentsValue,
    readsHash: contentHash(asJson3({ contract: contract3, metadata: metadata2, lookupEvidence })),
    approvalHash: contentHash(asJson3({ target: target2, records })),
    lookupCodecId: lookups.length ? codec.id : null,
    lookups
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function verifyArtifact(artifact, requestHash) {
  const { requestHash: expected, ...prepared2 } = artifact;
  requireValue(expected === requestHash && expected === contentHash(asJson3(prepared2)), "SampleRecordsArtifactMismatch", "requestHash");
}
function decodeSampleRecordsReceipt(artifact, requestHash, response3) {
  verifyArtifact(artifact, requestHash);
  try {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "sampleReceipt");
    const data3 = exact(body.Data, ["ListId", "RecordIds", "Atomic"], [], "sampleReceipt.Data");
    if (body.Status === 0 && data3.ListId === artifact.target.listId && data3.Atomic === false && same26(data3.RecordIds, artifact.arguments.records.map(function(record3) {
      return record3.Id;
    }))) {
      return deepFreeze({ status: "IdentitiesConfirmed", recordIds: artifact.arguments.records.map(function(record3) {
        return record3.Id;
      }), valuesVerified: false, automaticReplay: false });
    }
  } catch {
    return { status: "Uncertain", possiblePartialWrite: true, automaticReplay: false };
  }
  return { status: "Uncertain", possiblePartialWrite: true, automaticReplay: false };
}

// dist/runtime/native-list-child-draft.js
async function prepareExistingListChildDraft(input2, reads, source3, signal) {
  asJson3({ input: input2, reads, source: source3 });
  const fixed = structuredClone({ input: input2, reads, source: source3 });
  const { kind, target: target2 } = fixed.input;
  requireValue(kind === "Notification" || kind === "PublicForm", "ListChildDraftKindUnsupported", "kind");
  exact(fixed.input, ["kind", "target", "patch"], [], "input");
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  exact(fixed.reads, ["contract", "metadata", "child"], kind === "Notification" ? ["recipients", "mailSetting"] : [], "reads");
  const childId = int64(target2.objectId, "objectId");
  requireValue(childId !== int64(target2.listId), "ListChildDraftTargetMismatch", "objectId");
  const patch = object(fixed.input.patch, "patch");
  let notificationStatus;
  if (kind === "Notification" && Object.hasOwn(patch, "Status")) {
    const { Status } = exact(patch, ["Status"], [], "patch");
    requireValue(Status === 0 || Status === 1, "InvalidNotificationStatus", "patch.Status");
    notificationStatus = Status;
  } else {
    exact(patch, [], kind === "Notification" ? ["Title", "Subject", "Content", "Receiver", "SendType", "From", "Rules"] : ["Name", "Desc", "Resource", "Status"], "patch");
    requireValue(Object.keys(patch).length > 0 && Object.entries(patch).every(function([key, value]) {
      if (["Resource", "Rules", "Receiver"].includes(key))
        return !!object(value, key);
      if (key === "Status")
        return value === 0 || value === 1 || value === 2;
      if (key === "SendType")
        return typeof value === "number" && [1, 2, 4, 8].includes(value);
      return typeof value === "string" && (key === "Desc" || key === "From" || value.trim().length > 0);
    }), "InvalidListChildDraftPatch", "patch");
  }
  const pins8 = kind === "Notification" ? native_notification_generated_default : native_public_form_generated_default;
  const operation4 = pins8.updateOperation;
  const owner = decodeMaintenanceOwner(fixed.reads.metadata, target2);
  requireValue(!owner.readOnly, "ReadOnlyListChildDraft", "metadata");
  const index = object(object(owner.wire, "metadata").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteObjectIndex", "ObjectIndex");
  const matches = index.Items.map(function(item) {
    return object(item, "item");
  }).filter(function(item) {
    return item.ObjectID === childId;
  });
  requireValue(matches.length === 1 && matches[0].Kind === kind, "ListChildDraftTargetMismatch", "ObjectIndex");
  const otherMembers = ["Layout", "Notification", "WorkflowBundle", "PublicForm"].filter(function(member3) {
    return member3 !== kind;
  });
  const child3 = exact(decodeSuccessfulListRead(fixed.reads.child, "child"), [kind], otherMembers, "child.Data");
  requireValue(otherMembers.every(function(member3) {
    return child3[member3] === void 0 || child3[member3] === null;
  }), "ListChildDraftTargetMismatch", "child.Data");
  const native = object(child3[kind], kind);
  requireValue(target2.listType === 1 || target2.listType === 16 && kind === "Notification", "ListChildDraftListTypeUnsupported", "target");
  const expectedAgent = kind === "PublicForm" ? "PublicFormFormAgent" : "ListAgent";
  requireValue(fixed.source.ref.agentType === expectedAgent, "ListChildDraftSnapshotAgentMismatch", "source");
  const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
  const keys2 = Object.keys(patch).filter(function(key) {
    return patch[key] !== native[key];
  });
  requireValue(keys2.length > 0, "EmptyListChildDraftChange", "patch");
  let args;
  if (fixed.input.kind === "Notification") {
    const current = await listCurrentResources(fixed.source, snapshot, signal);
    await current.get("schemas/datalist/notification/schema.json", signal);
    const baseline = decodeNotification(native, target2);
    requireValue(baseline.Status === 0 || baseline.Status === 1, "InvalidNotificationStatus", "Notification.Status");
    object(baseline.Rules, "Rules");
    object(baseline.Receiver, "Receiver");
    const definition = notificationStatus === void 0 ? { ...baseline, ...fixed.input.patch } : { ...baseline, Status: notificationStatus };
    const metadata2 = evaluateListNotificationMetadata([definition]);
    requireValue(metadata2.valid && (notificationStatus !== void 0 || typeof definition.Subject === "string" && typeof definition.Content === "string"), "NotificationMetadataInvalid", "definition");
    const fields = formValidationFields(owner);
    const delivery = notificationDelivery(fixed.reads, definition.From === baseline.From ? void 0 : definition.From);
    validateNotificationDelivery(definition, { ...delivery, fields }, baseline);
    if (Object.hasOwn(patch, "Rules"))
      validateNotificationRules(definition, fields);
    args = encodeNotification(definition, target2, "Update", native);
  } else {
    const baseline = decodePublicForm(native, target2);
    const resources = await completeFormResources(fixed.source, snapshot, true);
    const fields = formValidationFields(decodeUatMetadataReadV2(owner.wire, target2));
    const definition = { ...baseline.definition, ...fixed.input.patch };
    if (fixed.input.patch.Resource !== void 0) {
      definition.Ext = object(definition.Resource, "Resource").ext;
      keys2.push("Ext");
    }
    const candidate3 = prepareCompletePublicFormUpdate(target2, baseline.definition, definition, [], keys2.map(function(key) {
      return "/" + key;
    }), resources, fields);
    args = encodePublicForm(candidate3.input.definition, target2, "Update", baseline);
  }
  validateFormWire(args, operation4.InputSchema);
  signal?.throwIfAborted();
  const artifact = {
    kind: "ListChildDraft",
    target: target2,
    arguments: args,
    contract: {
      tool: "appbuilder_list_object_write",
      toolHash: pins8.tools.appbuilder_list_object_write.declarationHash
    },
    expectedReceipt: { Kind: kind, ListId: int64(target2.listId), ObjectIds: [childId] },
    readsHash: contentHash(asJson3(fixed.reads)),
    approvalHash: contentHash(asJson3(fixed.input)),
    snapshotHash: fixed.source.ref.snapshotHash,
    ...native.Status !== 0 && !Object.hasOwn(patch, "Status") ? { preserveStatus: true } : {},
    ...kind === "PublicForm" && Object.hasOwn(patch, "Status") ? { publicFormStatus: patch.Status } : {},
    ...notificationStatus === void 0 ? {} : { notificationStatus }
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function decodeListChildDraftReceipt(artifact, response3) {
  try {
    return decodeNumericReceipt(parseMcpBody(response3), "List", { success: 0, failed: [] }, artifact.expectedReceipt);
  } catch {
    return interruptedSubmission("Transport", "ListChildDraftUncertain");
  }
}

// dist/runtime/native-notification-delete.js
function notificationIndex(metadata2, target2) {
  const owner = decodeMaintenanceOwner(metadata2, target2);
  const index = object(object(owner.wire, "metadata.Data").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteNotificationObjectIndex", "ObjectIndex");
  return { owner, items: index.Items.map(function(item) {
    return object(item, "ObjectIndex.Items");
  }) };
}
function prepareNotificationDelete(preparation) {
  const fixed = structuredClone(preparation);
  exact(fixed, ["kind", "target", "reads"], [], "preparation");
  exact(fixed.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
  exact(fixed.reads, ["contract", "metadata"], [], "reads");
  const { target: target2, reads } = fixed;
  const applicationId = int64(target2.applicationId), listId = int64(target2.listId), id2 = int64(target2.objectId);
  requireValue(fixed.kind === "NotificationDelete" && target2.listType === 1 && id2 !== listId, "NotificationDeleteTargetMismatch", "target");
  const { owner, items: items2 } = notificationIndex(reads.metadata, target2);
  const matches = items2.filter(function(item) {
    return item.ObjectID === id2;
  });
  requireValue(!owner.readOnly && matches.length === 1 && matches[0].Kind === "Notification", "NotificationDeleteTargetMismatch", "ObjectIndex");
  const contract3 = object(parseMcpBody(reads.contract), "contract");
  const tool2 = "appbuilder_list_object_write";
  requireValue(contract3.ToolName === tool2 && contract3.Mode === "Delete" && contract3.Target === "Notification" && contract3.DefinitionMember === "Notification", "NotificationDeleteContractMismatch", "contract");
  const args = { applicationId, listId, kind: "Notification", input: { Mode: "Delete", DeleteIds: [id2] } };
  assertJson(contract3.InputSchema);
  validateFormWire(args, contract3.InputSchema);
  assertJson(reads);
  const artifact = {
    kind: "NotificationDelete",
    target: target2,
    arguments: args,
    readsHash: contentHash(reads),
    contract: { tool: tool2, toolHash: native_notification_generated_default.tools.appbuilder_list_object_write.declarationHash }
  };
  const material2 = artifact;
  assertJson(material2);
  return deepFreeze({ ...artifact, requestHash: contentHash(material2) });
}
function decodeNotificationDelete(artifact, response3, _legacyReadback) {
  const pending = { kind: "NotificationDelete", status: "Unknown", automaticReplay: false };
  try {
    const body = object(parseMcpBody(response3 ?? { isError: true }), "response");
    const receipt = object(body.Receipt, "Receipt");
    const { target: target2 } = artifact;
    requireValue(body.Status === 0 && body.Data === true && receipt.Kind === "Notification" && receipt.ListId === target2.listId && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0) && receipt.Deleted === true && Array.isArray(receipt.DeletedIds) && receipt.DeletedIds.length === 1 && receipt.DeletedIds[0] === target2.objectId, "NotificationDeleteReceiptMismatch", "Receipt");
    requireValue(response3?.isError !== true, "NotificationDeleteReceiptMismatch", "response");
    return { ...pending, status: "Succeeded", deletedId: target2.objectId };
  } catch {
    return pending;
  }
}

// dist/runtime/native-list-write-journal.js
import { randomUUID as randomUUID18 } from "node:crypto";
import { join as join17 } from "node:path";
var NativeListWriteJournal = class _NativeListWriteJournal {
  directory;
  writer;
  constructor(directory) {
    this.directory = directory;
    this.writer = new LocalWriter(directory);
  }
  static async open(directory) {
    return new _NativeListWriteJournal(await privateDirectory(directory));
  }
  path(identity2, stepKey) {
    checkIdentity(identity2);
    return join17(this.directory, "".concat(contentHash(asJson3({ runId: identity2.runId, stepKey: text(stepKey, "stepKey") })), ".json"));
  }
  async read(path) {
    try {
      const entry = JSON.parse(await readPrivate(path));
      requireValue(entry.claim && Object.hasOwn(entry, "outcome") && this.path(entry.claim.binding.identity, entry.claim.binding.stepKey) === path, "InvalidListWriteJournalEntry", "journal");
      return deepFreeze(entry);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async claim(binding) {
    var _this = this;
    const fixed = deepFreeze(structuredClone(binding));
    const path = this.path(fixed.identity, fixed.stepKey);
    return this.writer.withWriter(async function() {
      if (await _this.read(path))
        return null;
      const claim = deepFreeze({ binding: fixed, actionRef: randomUUID18() });
      await atomicReplace(path, canonicalJson(asJson3({ claim, outcome: null })));
      return claim;
    });
  }
  async finish(claim, response3, result) {
    var _this = this;
    const fixed = deepFreeze(structuredClone({ claim, outcome: { response: response3, result } }));
    const path = this.path(fixed.claim.binding.identity, fixed.claim.binding.stepKey);
    await this.writer.withWriter(async function() {
      const prior = await _this.read(path);
      requireValue(prior && same26(prior.claim, fixed.claim), "ListWriteClaimMismatch", "journal");
      if (prior.outcome) {
        requireValue(same26(prior.outcome, fixed.outcome), "ListWriteJournalOutcomeMismatch", "journal");
        return;
      }
      await atomicReplace(path, canonicalJson(asJson3(fixed)));
    });
  }
  async inspect(claim) {
    const fixed = deepFreeze(structuredClone(claim));
    const entry = await this.inspectStep(fixed.binding.identity, fixed.binding.stepKey);
    requireValue(entry && same26(entry.claim, fixed), "ListWriteClaimMismatch", "journal");
    return entry;
  }
  async inspectStep(identity2, stepKey) {
    const fixed = deepFreeze(structuredClone(identity2));
    const entry = await this.read(this.path(fixed, stepKey));
    requireValue(!entry || same26(entry.claim.binding.identity, fixed), "ListWriteClaimMismatch", "journal");
    return entry;
  }
};

// dist/runtime/native-child-agent-dispatcher.js
function checkedSequence(parent, index) {
  const first = parent + index;
  if (!Number.isInteger(parent) || parent < -2147483648 || parent > 2147483647 || first < -2147483648 || first > 2147483647 || first + 1 > 2147483647)
    throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
  return first + 1;
}
function initialDraft(context2, mode, identity2) {
  switch (mode) {
    case NativeChildAgentStartMode.ResumeFromDraft:
      return context2.RuntimeState.TakeChildAgentRetryDraft(identity2);
    case NativeChildAgentStartMode.ExecuteApprovedPlan:
      return null;
    default:
      throw new NativeChildRuntimeError("ArgumentOutOfRangeException", "Unknown child Agent start mode. (Parameter 'startMode')\nActual value was ".concat(mode, "."), null, "startMode");
  }
}
function serializeResume(context2, value) {
  if (context2.SerializeResumeDataToElement)
    return context2.SerializeResumeDataToElement(value);
  return nativeChildConfigurationError("The original default CLR ResumeData serializer is required for this runtime type.");
}
async function createNativeChildAgentSequence(context2, requests, signal) {
  nativeChildNotNull(context2, "context");
  nativeChildNotNull(requests, "requests");
  if (requests.length === 0)
    nativeChildArgument("At least one child Agent request is required.", "requests");
  const items2 = [];
  let previousRunId = null;
  for (let index = 0; index < requests.length; index++) {
    const request = requests[index];
    if (request == null)
      nativeChildArgument("Child Agent request at index '".concat(index, "' is null."), "requests");
    nativeChildRequired(request.AgentType, "AgentType");
    const agentType = trimBuilderWhitespace(request.AgentType);
    nativeChildRequired(request.UserMessage, "UserMessage");
    const taskInput = trimBuilderWhitespace(request.UserMessage);
    const childDefinition = context2.AgentRegistry.GetRequired(agentType);
    const title = request.DisplayTitle === null || isBuilderWhitespace(request.DisplayTitle) ? childDefinition.Name : trimBuilderWhitespace(request.DisplayTitle);
    const operationKey = request.OperationKey === null ? null : trimBuilderWhitespace(request.OperationKey);
    const retryIdentity = { ParentAgentType: context2.AgentDefinition.AgentType, ChildAgentType: agentType, Title: operationKey ?? title, TargetObjectKey: operationKey ?? (request.TargetObjectKey === null ? null : trimBuilderWhitespace(request.TargetObjectKey)) };
    const initialDefinition = request.InitialDefinition ?? initialDraft(context2, request.StartMode, retryIdentity);
    const childRunId = request.ReservedRunId ?? context2.IdGenerator.NextId();
    if (childRunId <= 0n)
      nativeChildArgument("Child run identity must be positive.");
    const childTask = nativeTaskStep({
      TenantId: context2.Task.TenantId,
      PlanId: context2.Task.PlanId,
      ChatId: context2.Task.ChatId,
      RootMessageId: context2.Task.RootMessageId,
      RunId: childRunId,
      ParentRunId: context2.Task.RunId,
      AgentType: agentType,
      Title: title,
      TaskInput: taskInput,
      Status: previousRunId === null ? NativeTaskStatus.Pending : NativeTaskStatus.AwaitingDependency,
      SuspendReason: previousRunId === null ? NativeSuspendReason.None : NativeSuspendReason.DependencyRequired,
      RunAsUserId: context2.Task.RunAsUserId,
      Sequence: checkedSequence(context2.Task.Sequence, index)
    });
    const childContext = context2.ContextRegistry.CreateChild(childTask, context2.AgentContext.Current, null, null, request.TargetObjectKey, request.AdditionalContextFrames, initialDefinition);
    if (request.Resources !== null) {
      const prepare2 = context2.PrepareChildResourceSnapshotAsync ?? nativeChildConfigurationError("Child resource bindings require snapshot preparation.");
      await prepare2(childTask, { ...childDefinition, Resources: request.Resources }, signal);
    }
    await context2.Scheduler.CreateChildTaskAsync(childTask, context2.AgentContext.Current, previousRunId === null ? [] : [previousRunId], context2.Task.RunId, childContext.RequirementsObject, childContext, signal);
    context2.RuntimeState.TrackChildRuns([childRunId]);
    items2.push({ RunId: childRunId, ResumeData: request.ResumeData === null ? null : serializeResume(context2, request.ResumeData), RetryIdentity: retryIdentity });
    previousRunId = childRunId;
  }
  return new NativeChildAgentSequence(items2);
}

// dist/runtime/workflow-metadata-tools.js
var string2 = { kind: "string" };
var dto2 = function(name, members, constructorParameters = false) {
  return { kind: "object", name, members, constructorParameters };
};
var continuationType = dto2("WorkflowSetRequestTitleTool.ContinuationState", [{ name: "ExpectedArtifactType", type: string2 }], true);
var metadataSchema = JSON.stringify({
  type: "object",
  additionalProperties: false,
  anyOf: [{ required: ["name"] }, { required: ["description"] }],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 200 },
    description: { type: "string", maxLength: 2e3 }
  }
});
var taskDescription = "Request-title generation rule from the approved plan, including the text and data references to combine.";
var requestTitleSchema = JSON.stringify({
  type: "object",
  additionalProperties: false,
  required: ["task"],
  properties: { task: { type: "string", description: taskDescription, minLength: 1, maxLength: 2e3 } }
});

// dist/runtime/native-filter-planning-tools.js
var fieldListType = { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: "System.Collections.Generic.List`1" };

// dist/runtime/native-data-filter-schema.js
var _a;
var knowledgeSchema = String.raw(_a || (_a = __template(['{"type":"object","additionalProperties":false,"required":["path","requirement"],"properties":{\n  "path":{"type":"string","description":"Exact filterTargets.path returned by app_knowledge_prepare."},\n  "mode":{"type":"string","enum":["auto","create","modify","replace","append","delete"]},\n  "requirement":{"description":"Pass the complete approved filter intent in natural language, including OR/AND and expression requirements unchanged. Use [] only to clear.","anyOf":[{"type":"string","minLength":1},{"type":"array","maxItems":0}]}\n}}'])));
var _b;
var baseSchema = String.raw(_b || (_b = __template(['{\n  "type": "object",\n  "additionalProperties": false,\n  "required": ["configuration"],\n  "properties": {\n    "configuration": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["logic", "filters"],\n      "properties": {\n        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between root filters. The first persisted filter is always and." },\n        "filters": { "type": "array", "maxItems": 50, "items": { "$ref": "#/$defs/filter" } }\n      }\n    }\n  },\n  "$defs": {\n    "filter": {\n      "oneOf": [\n        { "$ref": "#/$defs/leaf" },\n        { "$ref": "#/$defs/group" }\n      ]\n    },\n    "leaf": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["field", "operator"],\n      "properties": {\n        "field": { "type": "string", "minLength": 1, "maxLength": 128, "description": "Trusted data-source FieldName." },\n        "operator": { "type": "string", "enum": ["equals", "lessThanOrEqual", "greaterThanOrEqual", "greaterThan", "lessThan", "notEqual", "empty", "notEmpty", "startsWith", "in", "contains", "isCurrentUser", "containsCurrentUser", "endsWith", "between", "notIn", "notContains"], "description": "Semantic comparison operator. Use these names, never persisted numeric op codes. Examples: greaterThanOrEqual means >=, greaterThan means >, in means IN." },\n        "staticValue": { "description": "Semantic fixed right operand. IN and NOT IN require an array; BETWEEN requires { start, end }." },\n        "formulaRequirement": { "type": "string", "minLength": 1, "maxLength": 20000, "description": "Business requirement for a Formula right operand." },\n        "aiLabel": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: label for an AI-generated right operand; pair with aiDescription." },\n        "aiDescription": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: description for an AI-generated right operand; pair with aiLabel." }\n      },\n      "allOf": [\n        {\n          "not": { "required": ["staticValue", "formulaRequirement"] }\n        }\n      ]\n    },\n    "group": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["logic", "conditions"],\n      "properties": {\n        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between this group\'s direct leaf conditions." },\n        "conditions": { "type": "array", "minItems": 1, "maxItems": 50, "items": { "$ref": "#/$defs/leaf" } }\n      }\n    }\n  }\n}'])));
var _c;
var sourceSchema = String.raw(_c || (_c = __template(['{"type":"object","additionalProperties":false,"required":["listId","fields"],"description":"Trusted source identity and fields supplied by the user or task. Takes precedence over target bindings and is used without source verification or a host metadata lookup. Preserve exact FieldName and rules. Type is optional: standard TextN, DatetimeN, DecimalN, BigintN, BitN and system FieldNames determine the storage type. Preserve an explicitly supplied control type; do not ask for type when FieldName determines storage type.","properties":{"listId":{"type":"string","minLength":1},"fields":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["fieldName","rules"],"properties":{"fieldName":{"type":"string","minLength":1},"internalName":{"type":"string"},"displayName":{"type":"string"},"type":{"type":"string","minLength":1},"rules":{"type":"object"}}}}}}'])));
var _d;
var anyOfSchema = String.raw(_d || (_d = __template(['[{"required":["configuration"]},{"required":["path","requirement"]},{"required":["alias","requirement"]}]'])));

// dist/runtime/native-form-context.js
var ns2 = "Akmii.AIBuilder.Engine.Context.";
var element2 = { kind: "json-element" };
var optionalElement = { kind: "json-element", nullable: true };
var string3 = { kind: "string" };
var hashDictionary = { kind: "dictionary", value: string3, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
var formulaDictionary = { kind: "dictionary", value: nativeControlFormulaArtifactJsonType, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
var requirementsType = function(name, reserved) {
  return { kind: "object", name: ns2 + name, constructorParameters: true, members: [
    { name: "FormIntent", type: element2 },
    // Preserve nested Scope/Frame deserialization through the unique SDK metadata.
    { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
    ...reserved ? [{ name: "ReservedFormId", type: string3, constructorParameter: false }] : []
  ] };
};
var stateType = function(name, formulas) {
  return { kind: "object", name: ns2 + name, members: [
    { name: "Definition", type: optionalElement },
    { name: "AppliedChildArtifacts", type: hashDictionary, defaultValue: /* @__PURE__ */ new Map() },
    ...formulas ? [{ name: "PendingFormulaArtifacts", type: formulaDictionary, defaultValue: /* @__PURE__ */ new Map() }] : []
  ] };
};
var workflowStateType = stateType("WorkflowFormAgentState", false);
var listStateType = stateType("ListFormAgentState", true);
var NativeWorkflowFormAgentRequirements = class {
  FormIntent;
  ContextScope;
  ReservedFormId;
  constructor(FormIntent, ContextScope = emptyNativeContextScope, ReservedFormId = null) {
    this.FormIntent = FormIntent;
    this.ContextScope = ContextScope;
    this.ReservedFormId = ReservedFormId;
  }
};
var NativeListFormAgentRequirements = class {
  FormIntent;
  ContextScope;
  constructor(FormIntent, ContextScope = emptyNativeContextScope) {
    this.FormIntent = FormIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowFormAgentState = class _NativeWorkflowFormAgentState {
  Definition;
  AppliedChildArtifacts;
  constructor(values = {}) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string3) : values.AppliedChildArtifacts;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowFormAgentState({ ...this, Definition: definition });
  }
};
var NativeListFormAgentState = class _NativeListFormAgentState {
  Definition;
  AppliedChildArtifacts;
  PendingFormulaArtifacts;
  constructor(values = {}) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string3) : values.AppliedChildArtifacts;
    this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === void 0 ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
  }
  WithDefinition(definition) {
    return new _NativeListFormAgentState({ ...this, Definition: definition.clone() });
  }
};
function createNativeWorkflowFormRequirementsType() {
  const type3 = requirementsType("WorkflowFormAgentRequirements", true);
  return {
    name: "WorkflowFormAgentRequirements",
    is: function(value) {
      return value instanceof NativeWorkflowFormAgentRequirements;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope, ReservedFormId: value.ReservedFormId }, type3, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, type3, "context");
      return value === null ? null : new NativeWorkflowFormAgentRequirements(value.FormIntent, value.ContextScope, value.ReservedFormId);
    }
  };
}
function createNativeListFormRequirementsType() {
  const type3 = requirementsType("ListFormAgentRequirements", false);
  return {
    name: "ListFormAgentRequirements",
    is: function(value) {
      return value instanceof NativeListFormAgentRequirements;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope }, type3, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, type3, "context");
      return value === null ? null : new NativeListFormAgentRequirements(value.FormIntent, value.ContextScope);
    }
  };
}
var nativeWorkflowFormStateType = {
  name: "WorkflowFormAgentState",
  is: function(value) {
    return value instanceof NativeWorkflowFormAgentState;
  },
  serialize: function(value) {
    return serializeNativeJson({ Definition: value.Definition, AppliedChildArtifacts: value.AppliedChildArtifacts }, workflowStateType, "context");
  },
  deserialize(json25) {
    const value = deserializeNativeJson(json25, workflowStateType, "context");
    return value === null ? null : new NativeWorkflowFormAgentState(value);
  }
};
var nativeListFormStateType = {
  name: "ListFormAgentState",
  is: function(value) {
    return value instanceof NativeListFormAgentState;
  },
  serialize: function(value) {
    return serializeNativeJson({
      Definition: value.Definition,
      AppliedChildArtifacts: value.AppliedChildArtifacts,
      PendingFormulaArtifacts: value.PendingFormulaArtifacts
    }, listStateType, "context");
  },
  deserialize(json25) {
    const value = deserializeNativeJson(json25, listStateType, "context");
    return value === null ? null : new NativeListFormAgentState(value);
  }
};
var NativeWorkflowFormAgentContext = class _NativeWorkflowFormAgentContext extends NativeAgentContextRuntime {
  Bindings;
  static FrameKind = "workflow.form";
  AgentType = "WorkflowFormAgent";
  constructor(execution, requirements2, state2, Bindings) {
    super(execution, requirements2, state2, createNativeWorkflowFormRequirementsType(), nativeWorkflowFormStateType, Bindings.JsonDomHashContext);
    this.Bindings = Bindings;
  }
  static CreateRegistration(bindings) {
    var _this = this;
    return NativeAgentContextRegistrationRuntime.Create("WorkflowFormAgent", function(execution, requirements2, state2) {
      return new _NativeWorkflowFormAgentContext(execution, requirements2, state2, bindings);
    }, NativeWorkflowFormAgentState, {
      requirementsType: createNativeWorkflowFormRequirementsType(),
      stateType: nativeWorkflowFormStateType,
      getRuntimeTypeName: function(value) {
        return bindings.GetRuntimeTypeName(value);
      },
      childRequirementsFactory: function(creation) {
        return _this.CreateChildRequirements(creation, bindings);
      },
      stateContextIs: function(context2) {
        return context2 instanceof _NativeWorkflowFormAgentContext;
      },
      artifactSource: NativeAgentArtifactSource.ContextStateDefinition
    });
  }
  static CreateChildRequirements(creation, bindings) {
    const designer = bindings.DesignerContextType.is(creation.ParentContext);
    const intent = designer ? new NativeJsonElement(creation.Task.TaskInput) : resolveNativeWorkflowDelegatedIntent(creation);
    let requirements2 = this.CreateRequirements(intent, appendNativeContextFrames(bindings.Workflow.InheritScope(creation), creation.AdditionalContextFrames), creation.TargetObjectKey);
    if (designer && intent.tryGetProperty("operation")?.getString() === "create") {
      const reservedId = creation.TargetObjectKey ?? nativeExecutionStateError("Designer Form creation requires a reserved target identity.");
      if (isBuilderWhitespace(reservedId) || intent.tryGetProperty("id")?.getString() !== reservedId)
        nativeExecutionStateError("Designer Form creation intent must match the reserved target identity.");
      requirements2 = new NativeWorkflowFormAgentRequirements(requirements2.FormIntent, requirements2.ContextScope, reservedId);
    }
    return requirements2;
  }
  static CreateRootRequirements(workflow, intent, bindings) {
    return this.CreateRequirements(intent, bindings.CreateRootWorkflowScope(workflow));
  }
  static CreateRequirements(intent, parentScope, targetObjectKey = null) {
    const value = tryCreateNativeWorkflowFormContextFrame(intent), frame2 = createNativeContextFrame(this.FrameKind, value === null ? targetObjectKey : value.Id);
    return new NativeWorkflowFormAgentRequirements(intent, replaceOrAppendNativeContextFrame(parentScope, value === null ? frame2 : { ...frame2, Data: new NativeJsonElement(writeNativeWorkflowFormContextFrame(value), { maxDepth: 224 }) }));
  }
  static GetRequiredFrame(scope2) {
    nativeChildNotNull(scope2, "scope");
    const frame2 = lastFrame(scope2, this.FrameKind);
    return (frame2?.Data === null || frame2 === void 0 ? null : readNativeWorkflowFormContextFrame(frame2.Data.getRawText())) ?? nativeExecutionStateError("Workflow Form Context Scope must contain a typed form Frame.");
  }
};
function lastFrame(scope2, kind) {
  const frames = scopeFrames(scope2);
  for (let index = frames.length - 1; index >= 0; index--) {
    const frame2 = frames[index];
    if (frameKind(frame2) === kind)
      return frame2;
  }
  return void 0;
}
function scopeFrames(scope2) {
  if (scope2 === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  nativeChildNotNull(scope2.Frames, "source");
  return scope2.Frames;
}
function frameKind(frame2) {
  if (frame2 === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  return frame2.Kind;
}
function listInput(input2) {
  if (isBuilderWhitespace(input2))
    return new NativeJsonElement("{}");
  try {
    return new NativeJsonElement(input2).clone();
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    const wrapped = new NativeChildRuntimeError("ArgumentException", "ListFormAgent task input must be valid JSON.");
    Object.defineProperty(wrapped, "cause", { value: error2 });
    throw wrapped;
  }
}
function optionalString(source3, name) {
  const property = source3.valueKind === "Object" ? source3.tryGetProperty(name) : void 0;
  const text6 = property?.valueKind === "String" ? property.getString() : null;
  return text6 === null || isBuilderWhitespace(text6) ? null : trimBuilderWhitespace(text6);
}
function idReferences(definition, name) {
  const values = definition?.valueKind === "Object" ? definition.tryGetProperty(name) : void 0;
  if (values?.valueKind !== "Array")
    return [];
  const references = [];
  for (const value of values.enumerateArray()) {
    const id2 = value.valueKind === "Object" ? value.tryGetProperty("id") : void 0;
    if (id2?.valueKind === "String" && !isBuilderWhitespace(id2.getString()))
      references.push({ Id: id2.getString() });
  }
  return references;
}
function actions2(definition) {
  const values = definition?.valueKind === "Object" ? definition.tryGetProperty("actions") : void 0;
  if (values?.valueKind !== "Array")
    return [];
  const result = [];
  for (const value of values.enumerateArray()) {
    const id2 = optionalString(value, "id");
    if (id2 === null)
      continue;
    const name = optionalString(value, "name");
    if (name !== null)
      result.push({ Id: id2, Name: name });
  }
  return result;
}
function isNativeListFormUpdate(agentType, intent) {
  const operation4 = intent.valueKind === "Object" ? intent.tryGetProperty("operation") : void 0;
  return agentType === "ListFormAgent" && operation4?.valueKind === "String" && trimBuilderWhitespace(operation4.getString() ?? "") === "update";
}
var NativeListFormAgentContext = class _NativeListFormAgentContext extends NativeAgentContextRuntime {
  Bindings;
  AgentType;
  static FrameKind = "datalist.form";
  constructor(execution, requirements2, state2, Bindings, AgentType = "ListFormAgent") {
    super(execution, requirements2, state2, createNativeListFormRequirementsType(), nativeListFormStateType, Bindings.JsonDomHashContext);
    this.Bindings = Bindings;
    this.AgentType = AgentType;
  }
  get Variables() {
    return { TempVars: idReferences(this.State.Definition, "tempVars"), Filter: idReferences(this.State.Definition, "filterVars") };
  }
  get Actions() {
    return actions2(this.State.Definition);
  }
  BuildModelInstructions(snapshot) {
    const instructions = super.BuildModelInstructions(snapshot);
    if (!isNativeListFormUpdate(this.AgentType, this.Requirements.FormIntent))
      return instructions;
    let root = this.State.Definition;
    if (root?.valueKind === "Object") {
      const wrapped = root.tryGetProperty("formDef");
      const lower = root.tryGetProperty("formdef");
      if (wrapped?.valueKind === "Object")
        root = wrapped;
      else if (lower?.valueKind === "Object")
        root = lower;
    }
    const children = root?.valueKind === "Object" ? root.tryGetProperty("children") : void 0;
    const suffix = children?.valueKind !== "Array" ? "unavailable (no loaded children array). Do not initialize or overwrite the target Form." : [...children.enumerateArray()].length === 0 ? "loaded and empty. The target Form exists and has no controls to move." : "loaded with existing controls.";
    return instructions + "\n\nCurrent Form layout: " + suffix;
  }
  static CreateRegistration(bindings, agentType = "ListFormAgent") {
    var _this = this;
    return NativeAgentContextRegistrationRuntime.Create(agentType, function(execution, requirements2, state2) {
      return new _NativeListFormAgentContext(execution, requirements2, state2, bindings, agentType);
    }, NativeListFormAgentState, {
      requirementsType: createNativeListFormRequirementsType(),
      stateType: nativeListFormStateType,
      getRuntimeTypeName: function(value) {
        return bindings.GetRuntimeTypeName(value);
      },
      rootRequirementsFactory: function(task) {
        return _this.CreateRootRequirements(task);
      },
      childRequirementsFactory: function(creation) {
        return _this.CreateChildRequirements(creation, bindings);
      },
      stateContextIs: function(context2) {
        return context2 instanceof _NativeListFormAgentContext;
      },
      artifactSource: NativeAgentArtifactSource.ContextStateDefinition
    });
  }
  static CreatePublicFormRegistration(bindings) {
    return this.CreateRegistration(bindings, "PublicFormFormAgent");
  }
  static CreateRootRequirements(task) {
    const source3 = listInput(task.TaskInput), supplied = source3.tryGetProperty("intent");
    const intent = supplied?.valueKind === "Object" ? supplied.clone() : source3.clone();
    const frames = source3.tryGetProperty("Frames") ?? source3.tryGetProperty("contextFrames");
    if (frames === void 0)
      return new NativeListFormAgentRequirements(intent);
    if (frames.valueKind !== "Array")
      throw new NativeChildRuntimeError("ArgumentException", "ListFormAgent contextFrames must be an array.");
    const values = [...frames.enumerateArray()].map(function(frame2) {
      return readNativeContextFrame(frame2.getRawText()) ?? (function() {
        throw new NativeChildRuntimeError("ArgumentException", "ListFormAgent context frame is invalid.");
      })();
    });
    return new NativeListFormAgentRequirements(intent, { Frames: values });
  }
  static CreateChildRequirements(creation, bindings) {
    const taskIntent = listInput(creation.Task.TaskInput), operation4 = taskIntent.valueKind === "Object" ? taskIntent.tryGetProperty("operation") : void 0;
    const intent = operation4?.valueKind === "String" ? taskIntent : creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey) ? creation.PlanDetails.clone() : taskIntent;
    const scoped2 = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject);
    let scope2 = scoped2 === null ? emptyNativeContextScope : scoped2.ContextScope;
    if (bindings.List.ContextType.is(creation.ParentContext))
      scope2 = bindings.List.InheritScope(creation);
    else if (bindings.PortalContextType.is(creation.ParentContext)) {
      const user = bindings.GetPortalUser(creation.ParentContext);
      if (user?.List == null)
        nativeExecutionStateError("PortalUser must be initialized before form delegation.");
      scope2 = replaceOrAppendNativeContextFrame(scope2, bindings.CreatePortalUserListFrame({ ListInfo: user.List, Fields: user.Fields, Layouts: user.Layouts, Forms: user.Forms }));
    } else if (creation.ParentContext instanceof _NativeListFormAgentContext)
      scope2 = creation.ParentContext.CreateCurrentFrame(scope2);
    if (scopeFrames(scope2).every(function(frame2) {
      return frameKind(frame2) !== "datalist";
    }))
      nativeExecutionStateError("ListFormAgent must inherit a datalist Context Frame.");
    return new NativeListFormAgentRequirements(intent, appendNativeContextFrames(scope2, creation.AdditionalContextFrames));
  }
  CreateCurrentFrame(scope2) {
    const formId = lastFrame(this.Requirements.ContextScope, _NativeListFormAgentContext.FrameKind)?.ObjectKey ?? optionalString(this.Requirements.FormIntent, "formId");
    const frame2 = createNativeContextFrame(_NativeListFormAgentContext.FrameKind, formId);
    return this.AddOrReplaceCurrentFrame(scope2, { ...frame2, Data: new NativeJsonElement(this.Bindings.ListFormFrameType.serialize({ Variables: this.Variables, Actions: this.Actions }), { maxDepth: 224 }) });
  }
  static CreateFrameForDefinition(formId, definition, bindings) {
    const frame2 = createNativeContextFrame(this.FrameKind, formId);
    return { ...frame2, Data: new NativeJsonElement(bindings.ListFormFrameType.serialize({ Variables: { TempVars: idReferences(definition, "tempVars"), Filter: idReferences(definition, "filterVars") }, Actions: actions2(definition) }), { maxDepth: 224 }) };
  }
  AddOrReplaceCurrentFrame(scope2, frame2) {
    const frames = [...scopeFrames(scope2)];
    const index = frames.findIndex(function(value) {
      return frameKind(value) === _NativeListFormAgentContext.FrameKind;
    });
    if (index < 0)
      return appendNativeContextFrame(scope2, frame2);
    frames[index] = frame2;
    return { ...scope2, Frames: frames };
  }
  static GetRequiredFrame(scope2, bindings) {
    nativeChildNotNull(scope2, "scope");
    const frame2 = lastFrame(scope2, this.FrameKind);
    return (frame2?.Data === null || frame2 === void 0 ? null : bindings.ListFormFrameType.deserialize(frame2.Data.getRawText())) ?? nativeExecutionStateError("Data List Form Context Scope must contain a typed datalist.form Frame.");
  }
  static GetRequiredDataList(scope2, bindings) {
    return bindings.GetRequiredDataList(scope2);
  }
};
export { NativeWorkflowFormAgentContext, NativeListFormAgentContext, createNativeChildAgentSequence, currentCopilotDeploymentTool, resolveCopilotDeploymentBinding, prepareScopedAkAgentSave, prepareScopedKnowledgeSave, prepareScopedCustomServiceSave, prepareBusinessComponentPublishAfterSave, prepareScopedBusinessComponentPublish, prepareScopedCopilotDeployment, observeScopedBusinessComponentResponse, bindCopilotDeploymentAccess, checkCopilotDeploymentBinding, checkScopedBusinessAction, prepareNotificationDelete, prepareListSampleRecords, prepareNativeListMaintenance, prepareExistingListChildDraft, decodeNotificationDelete, decodeSampleRecordsReceipt, decodeNativeListMaintenanceReceipt, decodeListChildDraftReceipt, NativeListWriteJournal, SERVICE_PORTAL_COMMANDS, SERVICE_PORTAL_COMMAND_INPUTS, ServicePortalCliAdapter, dispatchAppChatDirectRoute, NativeBusinessComponentStore, NativeBusinessComponentExecutor, NativeAgentRunStore };
