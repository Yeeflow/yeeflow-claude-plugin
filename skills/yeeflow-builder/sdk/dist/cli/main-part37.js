import "./main-part36-native-workflow-draft-edit-store.js";
import { checkIdentity, currentAttempt, same26, asJson3, workflowLifecycleSummary, nextWorkflowLifecyclePhase, workflowLifecycleCallData, connectionOf } from "./main-part6.js";
import { deepFreeze, requireValue, registeredTool, sha256, WORKFLOW_LIFECYCLE_TOOLS, pinnedTool, exact, int64, object, matchesMcpEndpoint, isNativeHost, prepareDashboardPageUpdate, text, native_form_report_generated_default, workflowIdentifier, formReportViewSample, formReportListViewSample, assertJson, canonicalJson, isBuilderWhitespace, trimBuilderWhitespace, normalizedScopes, PORTAL_SETTINGS_RESOURCE_PATHS, NativeDesignPlanAgentTypes, assertAkAgentSecretFree, validatePermissionConfiguration, ProtocolError, readNativeAkAgentDefinition, NativeAkAgentUpdatePlan, validateCompleteNativeAkAgentArtifact, compileNativeJsonSchemaRaw, prepareKnowledgeDefinition, compileNativeFilterOutputSchema, NativeJsonElement, collectNativeFilterFormulaExpressions, scopeAllows, prepareCompleteCustomServiceSave, prepareCustomServiceDefinitionSave, customServiceFromHost, validateCustomCode, prepareAkAgentCreate, prepareAkAgentUpdate, validatePermissionApplication, validateComponentPermissionSnapshot, permissionPrincipalKey, nativeNodeObject, completeNativeAkAgentSelectedSourceBindings, prepareCompleteNativeAkAgentSelectedSource, nativeJsonNodeDeepEquals, initializeCompleteNativeAkAgentListBindings, initializeCompleteNativeAkAgentDocumentSettings, validateHostModelOptions, prepareComponentPermissionChanges } from "./main-part0.js";
import { NativeWorkflowStoreAdapter } from "./main-part34-native-workflow-store.js";
import { assertCliRelease, WORKFLOW_NATIVE_SAVE_BINDING, native_fields_generated_default, native_bundle_generated_default, copilotDeploymentSaveToolHash } from "./main-part4.js";
import { NativeListWorkflowStoreAdapter, NativeScheduledWorkflowStoreAdapter } from "./main-part35.js";
import { isNativeScheduledDraftInput, native_workflow_generated_default, prepareNativeDashboardUpdate, dataReportScopes, prepareCurrentDataReportGraphSave, openCurrentResourceAuthority, prepareScopedFormReportViewColumns, prepareScopedFormReportViews, prepareScopedFormReportUpdate } from "./main-part3.js";
import { withWorkflowHostAction, recordWorkflowPublication, verifyWorkflowPublicationBaseline, ensureNoWorkflowPublicationClaim, dashboardScopes, captureDashboardCatalogEntry, dashboardPageResources, projectDashboardTableSource, projectDataReportGraphSource, formReportResources, projectFormReportSource, captureAkAgentCatalogEntry, akAgentResources } from "./main-part33.js";
import { contentHash, native_data_report_generated_default, dashboard_native_schema_generated_default, inspectDataReportDraftBaseline, data_report_native_schema_generated_default, projectDataReportBaselineDefinition, akAgentDefinitionFromCarrier, decodeAkAgentCarrier, native_agent_copilot_generated_default, encodeAkAgentCandidate, comparePermissionSnapshot, compareNativeComponentPermissionReadback, decodePermissionApply } from "./main-part2.js";
import { parseMcpBody, decodeDashboardCarrier, requireDashboardCarrierSourceExtension, decodeFormReportCarrier, isMcpPermissionDenied, checkBusinessComponentScope, readBusinessComponentDetail, readBusinessComponentContract, decodeKnowledgeDetail, encodeKnowledgeDetail, decodeCustomServiceDetail, encodeCustomServiceDetail, readBusinessComponentSummaries, readBusinessCopilotDeployments, decodeBusinessIdAllocation } from "./main-part1.js";
import { LocalWriter, readPrivate, errorCode, atomicReplace, privateDirectory, validateNativeFilterFormulas } from "./main-part7.js";
import { validateNativePortalGrantMutation, validatePortalInitialize, portalSectionRead, portalConnectionHash, portalRequestHash, preparePortalInitialize, portalDomainCheck, portalSummaryRead, observePortalSummary, portalInfoRead, preparePortalInfoUpdate, portalDashboardRead, portalGrantListRead, prepareNativePortalGrantMutation, portalResourceTarget, preparePortalSectionUpdate, observeUnknownPortalWrite, observePortalWrite, comparePortalWriteReadback, portalListOperationBits } from "./main-part32.js";


// dist/runtime/workflow-host-execution.js
var WORKFLOW_SAVE_HOST_COMMAND = "workflow host-submit-draft";
var WORKFLOW_LIFECYCLE_HOST_COMMAND = "workflow host-lifecycle-next";
var WorkflowHostExecutor = class {
  release;
  host;
  dependency;
  #identity;
  #approval;
  constructor(identity2, release, host, dependency) {
    this.release = release;
    this.host = host;
    this.dependency = dependency;
    checkIdentity(identity2);
    this.#identity = deepFreeze(structuredClone(identity2));
  }
  approval() {
    return this.#approval ??= new NativeWorkflowStoreAdapter(this.#identity, this.release, this.dependency);
  }
  async submitDraft(store, revision2, action, scopes, signal) {
    var _this = this;
    assertCliRelease(this.release, WORKFLOW_SAVE_HOST_COMMAND, { identity: this.#identity });
    const fixed = deepFreeze(structuredClone({ action, scopes }));
    const { stepKey, attempt, actionRef } = fixed.action;
    const request = await store.restoreFixedRequest(this.#identity, revision2, stepKey, attempt, signal);
    const run = await store.loadRun(this.#identity.runId), step = run.steps.find(function(step2) {
      return step2.definition.stepKey === stepKey;
    });
    const retained3 = step && currentAttempt(step).fileAction;
    requireValue(run.revision === revision2 && !run.cancelled && retained3 && same26(retained3, fixed.action), "WorkflowHostClaimMismatch", "action");
    const input2 = request.candidate.input;
    const submit2 = function(dispatch) {
      if (input2.objectKind === "ListWorkflowBundle")
        return new NativeListWorkflowStoreAdapter(_this.#identity, _this.release).submitOnce(store, revision2, fixed.action, dispatch, fixed.scopes, signal);
      if (isNativeScheduledDraftInput(input2) && input2.preparation.kind !== "ScheduledDraftEdit")
        return new NativeScheduledWorkflowStoreAdapter(_this.#identity, _this.release).submitDraftOnce(store, revision2, fixed.action, dispatch, fixed.scopes, signal);
      requireValue(input2.objectKind === "Workflow" && input2.target.workflowType === 2 && input2.preparation.kind !== "ApprovalDraftEdit" && request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, "WorkflowHostDraftSaveUnavailable", "request");
      return _this.approval().submitOnce(store, revision2, fixed.action, dispatch, fixed.scopes, signal);
    };
    requireValue(input2.objectKind === "ListWorkflowBundle" || input2.objectKind === "Workflow" && input2.preparation.kind !== "ScheduledDraftEdit" && input2.preparation.kind !== "ApprovalDraftEdit" && (isNativeScheduledDraftInput(input2) || request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING), "WorkflowHostDraftSaveUnavailable", "request");
    const expectedTool = input2.objectKind === "ListWorkflowBundle" ? "appbuilder_list_object_write" : "appbuilder_component_save";
    requireValue(request.binding.toolName === expectedTool && same26(fixed.action.binding, request.binding), "WorkflowHostToolBindingMismatch", "action");
    const preparation = input2.preparation;
    const baseline = "baseline" in preparation ? preparation.baseline : preparation.kind === "ScheduledCarrierRename" ? preparation.source.baseline : void 0;
    requireValue(input2.operation !== "Update" || baseline, "WorkflowHostDraftBaselineRequired", "request");
    return withWorkflowHostAction(this.host, this.release, {
      identity: this.#identity,
      operation: "SaveDraft",
      registeredToolName: registeredTool(expectedTool),
      arguments: request.arguments,
      contractHash: request.binding.contractHash,
      requestHash: request.requestHash,
      actionRef,
      source: { stepKey, attempt, requestHash: request.requestHash },
      ...baseline ? { baselineHash: contentHash(asJson3(baseline)) } : {}
    }, function(dispatch) {
      return submit2(async function(claimed, transportSignal) {
        requireValue(same26(claimed, request), "WorkflowHostClaimMismatch", "request");
        return dispatch(transportSignal);
      });
    }, signal);
  }
  async lifecycleNext(store, revision2, scopes, signal) {
    var _this = this;
    assertCliRelease(this.release, WORKFLOW_LIFECYCLE_HOST_COMMAND, { identity: this.#identity });
    const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.#identity.runId);
    const lifecycle = run.workflowLifecycle;
    requireValue(same26(run.identity, this.#identity) && run.revision === revision2 && lifecycle, "WorkflowHostLifecycleRunMismatch", "run");
    const summary2 = workflowLifecycleSummary(run), phase = nextWorkflowLifecyclePhase(lifecycle);
    if (summary2.status !== "Ready" || !phase)
      return { run, summary: summary2 };
    const adapter = this.approval();
    const expected = workflowLifecycleCallData(run, lifecycle, phase);
    const execute = function(publication2) {
      const action = {
        identity: _this.#identity,
        operation: phase,
        registeredToolName: expected.registeredToolName,
        arguments: expected.arguments,
        contractHash: expected.contractHash,
        requestHash: expected.requestHash,
        source: { stepKey: lifecycle.sourceStepKey, attempt: lifecycle.sourceAttempt, requestHash: lifecycle.sourceRequestHash },
        ...publication2 ? { baselineHash: publication2.baselineHash } : {}
      };
      return withWorkflowHostAction(_this.host, _this.release, action, async function(dispatch) {
        const claimed = await adapter.lifecycleNext(store, revision2, fixedScopes, signal), { call } = claimed;
        requireValue(call?.requestHash === expected.requestHash, "WorkflowHostClaimMismatch", "lifecycle");
        let raw2;
        if (publication2) {
          const recorded = await recordWorkflowPublication(store, publication2.target, { ...action, actionRef: call.actionRef }, function() {
            return dispatch(signal);
          }, async function() {
            const current2 = await store.loadRun(_this.#identity.runId);
            requireValue(current2.revision === claimed.run.revision && !current2.cancelled && same26(current2.workflowLifecycle?.calls.at(-1), call), "WorkflowHostClaimMismatch", "lifecycle");
          }, signal);
          raw2 = recorded.record.observation.status === "Unknown" ? { isError: true } : recorded.response;
        } else {
          try {
            raw2 = await dispatch(signal);
          } catch {
            raw2 = { isError: true };
          }
        }
        let current = await store.loadRun(_this.#identity.runId);
        if (signal?.aborted && !current.cancelled)
          current = await store.cancelRun(_this.#identity, current.revision);
        const accepted = await adapter.acceptLifecycleResponse(store, current.revision, call.actionRef, raw2, fixedScopes);
        return { run: accepted.run, summary: workflowLifecycleSummary(accepted.run) };
      }, signal);
    };
    if (phase !== "Publish")
      return execute();
    const restored = await adapter.restorePrepared(store, revision2, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixedScopes, signal);
    return verifyWorkflowPublicationBaseline(this.host, this.release, this.#identity, restored.request, async function(baselineHash) {
      await ensureNoWorkflowPublicationClaim(store, _this.#identity, restored.input.target);
      return execute({ target: restored.input.target, baselineHash });
    }, signal);
  }
};

// dist/runtime/data-report-publication-store.js
import { join as join13 } from "node:path";
import { randomUUID as randomUUID16 } from "node:crypto";
var DATA_REPORT_PUBLICATION_TOOL = registeredTool("appbuilder_component_publish");
var readPin = native_data_report_generated_default.tools.appbuilder_component_get;
var DATA_REPORT_PUBLICATION_CONTRACTS = deepFreeze({
  componentGet: sha256(readPin.declarationHash),
  componentPublish: sha256(WORKFLOW_LIFECYCLE_TOOLS[pinnedTool("appbuilder_component_publish")].declarationHash)
});
function checkTarget(target2) {
  exact(target2, ["applicationId", "reportId"], [], "target");
  int64(target2.applicationId);
  int64(target2.reportId);
  requireValue(target2.applicationId !== target2.reportId, "DataReportPublicationTargetInvalid", "target");
}
function publicationCall(identity2, target2, baselineHash) {
  const call = {
    formatVersion: "DataReportPublication-1.0",
    identity: identity2,
    registeredToolName: DATA_REPORT_PUBLICATION_TOOL,
    arguments: { applicationId: target2.applicationId, kind: "DataReport", resourceId: target2.reportId },
    baselineHash: sha256(baselineHash),
    contractHash: DATA_REPORT_PUBLICATION_CONTRACTS.componentPublish,
    policy: "PublishCurrentSavedDefinitionWithPossibleInitialLoad"
  };
  return deepFreeze({ ...call, requestHash: contentHash(asJson3(call)) });
}
function publicationBaseline(response3, target2) {
  const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "read");
  requireValue(body.Status === 0, "DataReportPublicationReadFailed", "read");
  const detail = object(body.Data, "detail");
  const model = object(detail.Model, "Model"), list = object(detail.List, "List");
  requireValue(model.ID === target2.reportId && list.ListID === target2.reportId && (list.Type === 64 || list.Type === "64") && Array.isArray(detail.Fields) && detail.Fields.length > 0 && Array.isArray(detail.Layouts) && [...detail.Fields, ...detail.Layouts].every(function(child3) {
    return object(child3, "detail item").ListID === target2.reportId;
  }), "DataReportPublicationBaselineMismatch", "detail");
  const draft = typeof model.ResourceDraft === "string" ? model.ResourceDraft.trim() : "";
  let resource;
  try {
    resource = draft ? JSON.parse(draft) : null;
  } catch {
    resource = null;
  }
  requireValue(resource !== null && typeof resource === "object" && !Array.isArray(resource), "DataReportResourceDraftRequired", "detail.Model.ResourceDraft");
  return deepFreeze(structuredClone(detail));
}
function observe2(target2, response3) {
  try {
    const body = exact(parseMcpBody(response3), ["Status", "ResourceId"], ["Code", "Message"], "publish");
    if (body.ResourceId === target2.reportId && (body.Status === "Published" || body.Status === "Failed") && [body.Code, body.Message].every(function(value) {
      return value === void 0 || value === null || typeof value === "string";
    }))
      return { status: body.Status, resourceId: target2.reportId, responseHash: contentHash(asJson3(response3)) };
  } catch {
    return { status: "Unknown", reason: "NoExactResponse" };
  }
  return { status: "Unknown", reason: "NoExactResponse" };
}
var DataReportPublicationStore = class {
  store;
  host;
  writer;
  constructor(store, host) {
    this.store = store;
    this.host = host;
    this.writer = new LocalWriter(store.directory);
  }
  path(identity2, target2) {
    const { environment, endpoint: endpoint2 } = identity2;
    return join13(this.store.directory, "data-report-publication-".concat(contentHash(asJson3({ environment, endpoint: endpoint2, target: target2 })), ".json"));
  }
  async load(identity2, target2) {
    const path = this.path(identity2, target2);
    let raw2;
    try {
      raw2 = await readPrivate(path);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return [];
      throw error2;
    }
    const envelope = exact(JSON.parse(raw2), ["history", "historyHash"], [], "publication history");
    requireValue(Array.isArray(envelope.history) && contentHash(asJson3(envelope.history)) === envelope.historyHash, "DataReportPublicationRecordMismatch", "history");
    const history = envelope.history;
    for (const record3 of history) {
      exact(record3, ["actionRef", "call"], ["observation"], "publication record");
      const owner = record3.call.identity;
      checkIdentity(owner);
      requireValue(this.path(owner, target2) === path && same26(record3.call, publicationCall(owner, target2, record3.call.baselineHash)), "DataReportPublicationRecordMismatch", "call");
      const observation = record3.observation;
      if (observation?.status === "Unknown") {
        exact(observation, ["status", "reason"], [], "observation");
        requireValue(["NoExactResponse", "TransportInterrupted"].includes(observation.reason), "DataReportPublicationRecordMismatch", "observation");
      } else if (observation) {
        exact(observation, ["status", "resourceId", "responseHash"], [], "observation");
        requireValue(observation.resourceId === target2.reportId && ["Published", "Failed"].includes(observation.status), "DataReportPublicationRecordMismatch", "observation");
        sha256(observation.responseHash);
      }
    }
    return history;
  }
  async put(identity2, target2, history) {
    await atomicReplace(this.path(identity2, target2), JSON.stringify({ history, historyHash: contentHash(asJson3(history)) }));
  }
  async requireRun(identity2, target2, revision2) {
    const run = await this.store.loadRun(identity2.runId);
    requireValue(same26(run.identity, identity2) && (revision2 === void 0 || run.revision === revision2 && !run.cancelled), "DataReportPublicationRunMismatch", "run");
    if (revision2 !== void 0) {
      const unfinished = run.steps.some(function({ definition, attempts }) {
        return definition.objectKind === "DataReport" && "kind" in definition.target && definition.target.kind === "DataReport" && definition.target.applicationId === target2.applicationId && definition.target.reportId === target2.reportId && attempts.at(-1)?.state !== "Succeeded";
      });
      requireValue(!unfinished, "DataReportPublicationSaveUnconfirmed", "run");
    }
    return run;
  }
  async available(identity2, target2) {
    const history = await this.load(identity2, target2);
    requireValue(!history.some(function(record3) {
      return record3.call.identity.runId === identity2.runId;
    }), "DataReportPublicationAlreadyClaimed", "run");
    requireValue(history.every(function(record3) {
      return record3.observation && record3.observation.status !== "Unknown";
    }), "DataReportPublicationUnresolved", "target");
    return history;
  }
  async status(identity2, target2) {
    checkIdentity(identity2);
    checkTarget(target2);
    const fixed = deepFreeze(structuredClone({ identity: identity2, target: target2 }));
    await this.requireRun(fixed.identity, fixed.target);
    const record3 = (await this.load(fixed.identity, fixed.target)).find(function(record4) {
      return same26(record4.call.identity, fixed.identity);
    });
    return record3 ? deepFreeze({
      actionRef: record3.actionRef,
      call: record3.call,
      result: record3.observation ?? { status: "Unknown", reason: "ClaimedWithoutReceipt" }
    }) : null;
  }
  async prepare(identity2, revision2, target2, read3) {
    checkIdentity(identity2);
    checkTarget(target2);
    requireValue(matchesMcpEndpoint(identity2) && isNativeHost(identity2.host), "DataReportPublicationHostMismatch", "host");
    const fixed = deepFreeze(structuredClone({ identity: identity2, target: target2, read: read3 }));
    exact(fixed.read, ["toolName", "contractHash", "arguments", "response"], [], "read");
    requireValue(fixed.read.toolName === "appbuilder_component_get" && same26(fixed.read.arguments, { applicationId: fixed.target.applicationId, componentType: "DataReport", componentId: fixed.target.reportId }), "DataReportPublicationReadMismatch", "read");
    const run = await this.requireRun(fixed.identity, fixed.target, revision2);
    requireValue(run.steps.some(function(step) {
      return "applicationId" in step.definition.target && step.definition.target.applicationId === fixed.target.applicationId;
    }), "DataReportPublicationRunMismatch", "applicationId");
    await this.available(fixed.identity, fixed.target);
    const baseline = publicationBaseline(fixed.read.response, fixed.target);
    return publicationCall(fixed.identity, fixed.target, contentHash(asJson3(baseline)));
  }
  async claim(identity2, revision2, target2, read3, approvedRequestHash, signal) {
    const call = await this.prepare(identity2, revision2, target2, read3);
    requireValue(approvedRequestHash === call.requestHash, "DataReportPublicationApprovalRequired", "approval");
    return this.claimCall(call, revision2, signal);
  }
  async claimCall(call, revision2, signal, checkHost) {
    var _this = this;
    const target2 = { applicationId: call.arguments.applicationId, reportId: call.arguments.resourceId };
    return this.writer.withWriter(async function() {
      await _this.requireRun(call.identity, target2, revision2);
      const history = await _this.available(call.identity, target2);
      checkHost?.();
      signal?.throwIfAborted();
      const record3 = { actionRef: randomUUID16(), call };
      await _this.put(call.identity, target2, [...history, record3]);
      return deepFreeze(record3);
    });
  }
  async accept(identity2, target2, actionRef, requestHash, response3) {
    var _this = this;
    checkIdentity(identity2);
    checkTarget(target2);
    sha256(requestHash);
    const fixed = deepFreeze(structuredClone({ identity: identity2, target: target2, response: response3 }));
    await this.requireRun(fixed.identity, fixed.target);
    return this.writer.withWriter(async function() {
      const history = await _this.load(fixed.identity, fixed.target), record3 = history.at(-1);
      requireValue(record3 && record3.actionRef === actionRef && record3.call.requestHash === requestHash && same26(record3.call.identity, fixed.identity) && !record3.observation, "DataReportPublicationClaimMismatch", "publication record");
      const observation = observe2(fixed.target, fixed.response);
      await _this.put(fixed.identity, fixed.target, [...history.slice(0, -1), { ...record3, observation }]);
      return deepFreeze({ ...record3, result: observation });
    });
  }
  async publish(identity2, revision2, target2, signal) {
    var _this = this;
    const host = this.host;
    requireValue(host, "DataReportPublicationHostMismatch", "host");
    checkIdentity(identity2);
    checkTarget(target2);
    const fixed = deepFreeze(structuredClone({ identity: identity2, target: target2 }));
    const checkHost = function() {
      return requireValue(matchesMcpEndpoint(fixed.identity) && isNativeHost(fixed.identity.host) && same26(host.connection, connectionOf(fixed.identity)) && host.declarations.componentGet && host.declarations.componentPublish, "DataReportPublicationHostMismatch", "host");
    };
    checkHost();
    signal?.throwIfAborted();
    await this.requireRun(fixed.identity, fixed.target, revision2);
    await this.available(fixed.identity, fixed.target);
    const response3 = await host.readComponent({ applicationId: fixed.target.applicationId, componentType: "DataReport", componentId: fixed.target.reportId }, signal);
    const baseline = publicationBaseline(response3, fixed.target);
    const call = publicationCall(fixed.identity, fixed.target, contentHash(asJson3(baseline)));
    checkHost();
    signal?.throwIfAborted();
    const approval = await host.authorizePublish(call, baseline, signal);
    requireValue(approval?.requestHash === call.requestHash, "DataReportPublicationApprovalRequired", "approval");
    const record3 = await this.claimCall(call, revision2, signal, checkHost);
    let observation;
    try {
      await this.requireRun(fixed.identity, fixed.target, revision2);
      checkHost();
      signal?.throwIfAborted();
      observation = observe2(fixed.target, await host.publish(call, signal));
    } catch {
      observation = { status: "Unknown", reason: "TransportInterrupted" };
    }
    await this.writer.withWriter(async function() {
      const history = await _this.load(fixed.identity, fixed.target);
      requireValue(history.length > 0 && same26(history.at(-1), record3), "DataReportPublicationClaimMismatch", "publication record");
      await _this.put(fixed.identity, fixed.target, [...history.slice(0, -1), { ...record3, observation }]);
    });
    return deepFreeze({ ...record3, result: observation });
  }
};

// dist/runtime/scoped-report-preparation.js
var getComponent = registeredTool("appbuilder_component_get");
var getList = registeredTool("appbuilder_list_metadata_get");
var getWorkflow = registeredTool("appbuilder_workflow_metadata_get");
var listComponents = registeredTool("appbuilder_component_list");
var generateIds = registeredTool("utils_generate_ids");
var reportTitleNamespace = ["DataReport", "DataList", "Document", "FormNewReport"];
var SCOPED_REPORT_READ_CONTRACTS = deepFreeze({
  [getComponent]: native_data_report_generated_default.tools.appbuilder_component_get.declarationHash,
  [getList]: native_data_report_generated_default.tools.appbuilder_list_metadata_get.declarationHash,
  [getWorkflow]: native_workflow_generated_default.tools[pinnedTool("appbuilder_workflow_metadata_get")].declarationHash,
  [listComponents]: native_data_report_generated_default.tools.appbuilder_component_list.declarationHash,
  [generateIds]: native_fields_generated_default.tools.utils_generate_ids.declarationHash
});
var notExecuted = { writeStatus: "NotDispatched", renderingStatus: "NotObserved", dataExecutionStatus: "NotObserved" };
var freezeCopy = function(value) {
  asJson3(value);
  return deepFreeze(structuredClone(value));
};
var trustedPreparations = /* @__PURE__ */ new WeakSet();
function trustedPreparation(value) {
  const prepared2 = deepFreeze(value);
  trustedPreparations.add(prepared2);
  return prepared2;
}
function assertTrustedScopedReportPreparation(value) {
  requireValue(typeof value === "object" && value !== null && trustedPreparations.has(value), "ScopedReportPreparationUntrusted", "preparation");
}
function scope(target2, id2, idKey) {
  exact(target2, ["applicationId", "listSetId", idKey], [], "target");
  int64(target2.applicationId);
  int64(id2);
  requireValue(target2.applicationId === target2.listSetId && target2.applicationId !== id2, "ScopedReportTargetMismatch", "target");
}
function data2(response3) {
  const body = object(parseMcpBody(response3), "response");
  requireValue(response3.isError !== true && body.Status === 0, "ScopedReportReadFailed", "response/Status");
  return object(body.Data, "response/Data");
}
function graphSourceIds(graph) {
  requireValue(Array.isArray(graph?.childshapes), "InvalidDataReportGraph", "graph/childshapes");
  return [...new Set(graph.childshapes.flatMap(function(shape, index) {
    const path = "graph/childshapes/" + index, node = object(shape, path);
    return object(node.stencil, path + "/stencil").id === "input" ? [int64(object(node.properties, path + "/properties").listId)] : [];
  }))];
}
function needsConditionFields(graph, source3) {
  const known = new Set(source3.fields.map(function(field) {
    return field.FieldName;
  }));
  const missing = function(value) {
    return Array.isArray(value) && value.some(function(raw2) {
      const condition = object(raw2, "graph/condition");
      return Array.isArray(condition.conditions) && condition.conditions.length > 0 ? missing(condition.conditions) : typeof condition.left === "string" && !known.has(condition.left);
    });
  };
  return graph.childshapes.some(function(shape) {
    return shape.stencil.id === "input" && shape.properties.listId === source3.listId && missing(shape.properties.conditions);
  });
}
var ScopedReportPreparation = class {
  store;
  host;
  constructor(store, host) {
    this.store = store;
    this.host = host;
  }
  async start(identity2, revision2, target2, kind, signal, operation4 = "Update") {
    var _this = this;
    checkIdentity(identity2);
    const fixed = freezeCopy(identity2);
    const verify = async function() {
      signal?.throwIfAborted();
      requireValue(matchesMcpEndpoint(fixed) && isNativeHost(fixed.host) && same26(connectionOf(fixed), _this.host.connection), "ScopedReportConnectionMismatch", "host");
      const run = await _this.store.loadRun(fixed.runId);
      requireValue(same26(run.identity, fixed) && run.revision === revision2 && !run.cancelled, "ScopedReportRunMismatch", "run");
      const planned = run.steps.flatMap(function(step2) {
        const { definition } = step2, stepTarget = definition.target;
        return definition.objectKind === kind && definition.operation === operation4 && "kind" in stepTarget && stepTarget.kind === kind && Object.entries(target2).every(function([key, value]) {
          return object(stepTarget, "step/target")[key] === value;
        }) ? [{ step: step2, appId: stepTarget.appId, target: stepTarget }] : [];
      });
      requireValue(planned.length === 1, "ScopedReportRunTargetMismatch", "run/steps");
      const { step, appId: appId3, target: executionTarget } = planned[0], attempt = currentAttempt(step);
      requireValue(attempt.state === "Pending", "ScopedReportStepNotPending", step.definition.stepKey);
      signal?.throwIfAborted();
      const binding2 = deepFreeze({ runId: fixed.runId, revision: revision2, stepKey: step.definition.stepKey, attempt: attempt.attempt });
      return { binding: binding2, appId: appId3, target: structuredClone(executionTarget) };
    };
    const { appId: appId2, binding, target: runTarget } = await verify();
    const read3 = async function(call) {
      await verify();
      const expectedHash = SCOPED_REPORT_READ_CONTRACTS[call.tool];
      requireValue(_this.host.declarations[call.tool] === expectedHash, "ScopedReportReadContractUnavailable", call.tool);
      const response3 = await _this.host.read(freezeCopy(call), signal);
      await verify();
      requireValue(_this.host.declarations[call.tool] === expectedHash, "ScopedReportReadContractUnavailable", call.tool);
      return response3;
    };
    const component = function(applicationId, componentId, componentType) {
      return read3({ tool: getComponent, args: { applicationId, componentId, componentType } }).then(data2);
    };
    const list = async function(applicationId, listId) {
      const response3 = await read3({ tool: getList, args: { applicationId, listId } });
      const metadata2 = data2(response3);
      requireValue(metadata2.ListId === listId && metadata2.ListSetId === applicationId && Number.isInteger(metadata2.Type) && metadata2.AppId === appId2 && Array.isArray(metadata2.Fields), "ScopedReportListMismatch", "list");
      return { response: response3, fields: metadata2.Fields };
    };
    return { appId: appId2, binding, target: runTarget, read: read3, component, list, verify };
  }
  async dashboard(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const fixed = freezeCopy(input2), { target: target2 } = fixed, scopes = freezeCopy([...allowedScopes]);
    exact(fixed, ["target", "sourceListId", "edits"], ["additionalSourceListIds"], "input");
    scope(target2, target2.pageId, "pageId");
    if (fixed.sourceListId !== null) {
      int64(fixed.sourceListId);
      requireValue(fixed.sourceListId !== target2.pageId && fixed.sourceListId !== target2.applicationId, "ScopedReportListMismatch", "sourceListId");
    }
    const session = await this.start(identity2, revision2, target2, "Dashboard", signal);
    dashboardScopes(scopes, signal);
    const entry = captureDashboardCatalogEntry(catalog, signal);
    const carrier2 = decodeDashboardCarrier(await session.component(target2.applicationId, target2.pageId, "Dashboard"), dashboard_native_schema_generated_default.Schema);
    requireValue(carrier2.LayoutID === target2.pageId && carrier2.ListID === target2.listSetId, "ScopedReportBaselineMismatch", "dashboard");
    requireDashboardCarrierSourceExtension(carrier2);
    const page = JSON.parse(carrier2.LayoutView ?? carrier2.LayoutInResources.find(function(item) {
      return item.ID === target2.pageId;
    }).Resource);
    const resources = await dashboardPageResources(catalog, scopes, signal, page, fixed.edits);
    const extra = fixed.additionalSourceListIds ?? [];
    requireValue(Array.isArray(extra) && (!extra.length || fixed.sourceListId !== null), "DashboardSourceInvalid", "additionalSourceListIds");
    const ids = fixed.sourceListId === null ? [] : [fixed.sourceListId, ...extra];
    requireValue(new Set(ids).size === ids.length, "DashboardSourceInvalid", "sourceListId");
    const sources = [];
    for (const id2 of ids) {
      requireValue(int64(id2) !== target2.pageId && id2 !== target2.applicationId, "ScopedReportListMismatch", "sourceListId");
      const list = await session.list(target2.applicationId, id2);
      sources.push(projectDashboardTableSource(list.response));
    }
    const [source3 = null, ...additionalSources] = sources;
    const definition = { ...carrier2, Type: 103, LayoutView: page };
    const prepared2 = prepareDashboardPageUpdate({ target: target2, source: source3, ...additionalSources.length && { additionalSources }, resources, edits: fixed.edits, baseline: {
      definition,
      proof: "OfflineFixture",
      sourceSchemaHash: source3?.schemaHash ?? contentHash(null)
    } });
    const candidate3 = prepareNativeDashboardUpdate(prepared2, carrier2);
    await session.verify();
    entry.check();
    return trustedPreparation({
      object: "Dashboard",
      target: session.target,
      prepared: prepared2,
      candidate: candidate3,
      binding: session.binding,
      changedPaths: prepared2.diff.map(function(diff) {
        return diff.path;
      }),
      baselineHash: contentHash(asJson3(carrier2)),
      baselineStatus: "ScopedComponentRead",
      ...notExecuted
    });
  }
  async dataReport(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const fixed = freezeCopy(input2), { target: target2, baselineDefinition, ...edit } = fixed, scopes = dataReportScopes(allowedScopes, signal);
    exact(fixed, ["target"], ["name", "description", "graph", "fieldIds", "baselineDefinition", "schedule", "merchantTimeZone", "views"], "input");
    scope(target2, target2.reportId, "reportId");
    const session = await this.start(identity2, revision2, target2, "DataReport", signal);
    const observed = await session.component(target2.applicationId, target2.reportId, "DataReport");
    const baseline = observed;
    const carrier2 = inspectDataReportDraftBaseline(baseline, data_report_native_schema_generated_default.Schema);
    requireValue(carrier2.Model.ID === target2.reportId && (!baselineDefinition || carrier2.Model.ResourceDraft === baselineDefinition.datareport.Resource), "ScopedReportBaselineMismatch", "dataReport");
    if (Object.keys(edit).length && !baselineDefinition && Object.keys(edit).every(function(key) {
      return key === "name" || key === "description";
    })) {
      const name = edit.name === void 0 ? carrier2.Model.Name : text(edit.name, "name").trim();
      requireValue(edit.description === void 0 || typeof edit.description === "string", "InvalidString", "description");
      requireValue(name.length > 0, "InvalidString", "name");
      if (name !== carrier2.Model.Name)
        await this.assertDataReportTitleAvailable(session.read, target2, name, true);
      const detail = structuredClone(baseline);
      const changedPaths = [];
      if (edit.name !== void 0) {
        detail.Model.Name = name;
        detail.List.Title = name;
        changedPaths.push("/Model/Name", "/List/Title");
      }
      if (edit.description !== void 0) {
        detail.Model.Description = edit.description;
        detail.List.Description = edit.description;
        changedPaths.push("/Model/Description", "/List/Description");
      }
      const definition2 = projectDataReportBaselineDefinition(inspectDataReportDraftBaseline(detail, data_report_native_schema_generated_default.Schema));
      const request = { applicationId: target2.applicationId, componentType: "DataReport", deleteMissing: false, detail };
      const candidate4 = {
        definition: definition2,
        request,
        requestHash: contentHash(request),
        saveSemantics: "Unconfirmed",
        nativeSubmit: false,
        formalIdentity: null
      };
      await session.verify();
      return trustedPreparation({
        object: "DataReport",
        target: session.target,
        prepared: candidate4,
        candidate: candidate4,
        binding: session.binding,
        changedPaths,
        baselineHash: contentHash(asJson3(observed)),
        baselineStatus: "ScopedComponentRead",
        ...notExecuted
      });
    }
    const definition = baselineDefinition ?? projectDataReportBaselineDefinition(carrier2);
    if (edit.name !== void 0 && text(edit.name, "name").trim() !== carrier2.Model.Name)
      await this.assertDataReportTitleAvailable(session.read, target2, edit.name, true);
    const previousGraph = JSON.parse(carrier2.Model.ResourceDraft);
    const graph = edit.graph ?? previousGraph;
    const previousIds = graphSourceIds(previousGraph), nextIds = graphSourceIds(graph);
    const metadata2 = /* @__PURE__ */ new Map();
    for (const listId of /* @__PURE__ */ new Set([...previousIds, ...nextIds])) {
      requireValue(listId !== target2.reportId && listId !== target2.applicationId, "ScopedReportListMismatch", "graph/source");
      const { response: response3 } = await session.list(target2.applicationId, listId);
      const source3 = projectDataReportGraphSource(response3);
      metadata2.set(listId, needsConditionFields(previousGraph, source3) || needsConditionFields(graph, source3) ? projectDataReportGraphSource(response3, true) : source3);
    }
    const prior = previousIds.map(function(id2) {
      return metadata2.get(id2);
    });
    const candidate3 = await prepareCurrentDataReportGraphSave(catalog, {
      ...edit,
      target: target2,
      graph,
      fieldIds: edit.fieldIds ?? [],
      name: edit.name ?? definition.datareport.Name,
      description: edit.description ?? definition.datareport.Description,
      sources: nextIds.map(function(id2) {
        return metadata2.get(id2);
      }),
      baseline: {
        target: target2,
        definition,
        carrier: carrier2,
        proof: "OfflineFixture",
        sources: prior,
        sourceSchemaHashes: Object.fromEntries(prior.map(function(source3) {
          return [source3.listId, source3.schemaHash];
        }))
      }
    }, scopes, signal);
    const added = candidate3.definition.views.filter(function(v) {
      return !carrier2.Layouts.some(function(old) {
        return old.LayoutID === v.LayoutID;
      });
    });
    if (added.length) {
      const allocation = await session.read({ tool: generateIds, args: { count: added.length } });
      const supplied = object(allocation.structuredContent, "allocation").result;
      requireValue(allocation.isError !== true && same26(supplied, added.map(function(view) {
        return view.LayoutID;
      })) && same26(parseMcpBody({ content: allocation.content ?? [] }), supplied), "ReportLayoutAllocationMismatch", "allocation");
    }
    await session.verify();
    return trustedPreparation({
      object: "DataReport",
      target: session.target,
      prepared: candidate3,
      candidate: candidate3,
      binding: session.binding,
      changedPaths: ["/DataReport"],
      baselineHash: contentHash(asJson3(observed)),
      baselineStatus: "ScopedComponentReadWithLocalProjection",
      ...notExecuted
    });
  }
  async createDataReport(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const fixed = freezeCopy(input2), { target: target2 } = fixed, scopes = dataReportScopes(allowedScopes, signal);
    exact(fixed, ["target", "name", "description", "graph", "fieldIds", "viewId"], ["schedule", "merchantTimeZone", "views"], "input");
    scope(target2, target2.reportId, "reportId");
    const session = await this.start(identity2, revision2, target2, "DataReport", signal, "Create");
    await this.assertDataReportTitleAvailable(session.read, target2, fixed.name);
    const sources = [];
    for (const listId of graphSourceIds(fixed.graph)) {
      requireValue(listId !== target2.reportId && listId !== target2.applicationId, "ScopedReportListMismatch", "graph/source");
      const { response: response3 } = await session.list(target2.applicationId, listId);
      const source3 = projectDataReportGraphSource(response3);
      sources.push(needsConditionFields(fixed.graph, source3) ? projectDataReportGraphSource(response3, true) : source3);
    }
    const candidate3 = await prepareCurrentDataReportGraphSave(catalog, { ...fixed, sources }, scopes, signal);
    const ids = /* @__PURE__ */ new Set([target2.reportId, fixed.viewId, ...fixed.fieldIds, ...(fixed.views ?? []).map(function(v) {
      return v.viewId;
    })]);
    const graph = JSON.parse(candidate3.definition.datareport.Resource);
    for (const shape of graph.childshapes) {
      ids.add(shape.id.slice(2));
      for (const fields of [shape.properties.fields, shape.properties.groups, shape.properties.metrics, shape.properties.dimensions])
        for (const field of fields ?? [])
          ids.add(field.id.slice(2));
    }
    requireValue(ids.size <= 1e3, "DataReportAllocationSizeUnsupported", "graph");
    const allocation = await session.read({ tool: generateIds, args: { count: ids.size } });
    const supplied = object(allocation.structuredContent, "allocation").result;
    requireValue(allocation.isError !== true && Array.isArray(supplied) && supplied.length === ids.size && new Set(supplied).size === ids.size && supplied.every(function(id2) {
      return ids.has(int64(id2));
    }) && same26(parseMcpBody({ content: allocation.content ?? [] }), supplied), "DataReportAllocationMismatch", "allocation");
    await session.verify();
    return trustedPreparation({
      object: "DataReport",
      target: session.target,
      prepared: candidate3,
      candidate: candidate3,
      binding: session.binding,
      changedPaths: ["/DataReport"],
      baselineHash: contentHash(asJson3({ supplied, sources: sources.map(function(source3) {
        return source3.schemaHash;
      }) })),
      baselineStatus: "NewComponent",
      ...notExecuted
    });
  }
  async assertDataReportTitleAvailable(read3, target2, title, updating = false) {
    const name = text(title, "name").trim().toLowerCase();
    for (const componentType of reportTitleNamespace) {
      const response3 = await read3({ tool: listComponents, args: { applicationId: target2.applicationId, componentType } });
      const body = object(parseMcpBody(response3), "components");
      requireValue(response3.isError !== true && body.Status === 0 && Array.isArray(body.Data) && (body.TotalCount == null || body.TotalCount === body.Data.length), "DataReportComponentDiscoveryFailed", componentType);
      for (const entry of body.Data) {
        const found = object(entry, "component");
        const id2 = int64(found.ID);
        if (updating && componentType === "DataReport" && id2 === target2.reportId)
          continue;
        requireValue(id2 !== target2.reportId && text(found.Name, "Name").trim().toLowerCase() !== name, "DataReportAlreadyExists", componentType);
      }
    }
  }
  async formReport(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const fixed = freezeCopy(input2), { target: target2 } = fixed, scopes = freezeCopy([...allowedScopes]);
    exact(fixed, ["target", "workflowId"], ["baselineDefinition", "edits", "appendListView", "appendViews", "updateListView"], "input");
    const batch = "appendViews" in fixed ? fixed.appendViews : void 0;
    const views = fixed.appendListView !== void 0 ? [fixed.appendListView] : batch;
    const updateListView = "updateListView" in fixed ? fixed.updateListView : void 0;
    const { baselineDefinition: baseline, edits } = fixed;
    requireValue(Number(fixed.appendListView !== void 0) + Number(batch !== void 0) + Number(updateListView !== void 0) + Number(baseline !== void 0 && Array.isArray(edits)) === 1 && (views === void 0 || Array.isArray(views) && views.length > 0) && (views === void 0 && updateListView === void 0 || baseline === void 0 && edits === void 0), "ScopedFormReportUpdateIntentInvalid", "input");
    scope(target2, target2.reportId, "reportId");
    int64(fixed.workflowId);
    const session = await this.start(identity2, revision2, target2, "FormReport", signal);
    const resources = await formReportResources(catalog, scopes, signal);
    const observed = await session.component(target2.applicationId, target2.reportId, "FormNewReport");
    const carrier2 = decodeFormReportCarrier(observed, native_form_report_generated_default.contract.Schema);
    requireValue(carrier2.Model.ID === target2.reportId, "ScopedReportBaselineMismatch", "formReport");
    if (baseline) {
      requireValue(same26(carrier2.Model, baseline.formreport) && same26(JSON.parse(text(carrier2.List.LayoutView, "List/LayoutView")), baseline.listInfo.LayoutView), "ScopedReportBaselineMismatch", "formReport");
      for (const view of baseline.views) {
        const stored = carrier2.Layouts.find(function(item) {
          return item.LayoutID === view.LayoutID;
        });
        requireValue(stored && same26(JSON.parse(text(stored.LayoutView, "Layouts/LayoutView")), view.LayoutView), "ScopedReportBaselineMismatch", "formReport/layout");
      }
    }
    const key = workflowIdentifier(carrier2.Model.DefKey, "DefKey");
    const response3 = await session.read({ tool: getWorkflow, args: { applicationId: target2.applicationId, key } });
    const workflow = object(parseMcpBody(response3), "workflow");
    requireValue(workflow.AppId === session.appId && typeof workflow.Published === "boolean", "ScopedReportWorkflowMismatch", "workflow");
    const source3 = projectFormReportSource(response3, {
      applicationId: target2.applicationId,
      listSetId: target2.listSetId,
      key,
      workflowId: fixed.workflowId,
      workflowType: 2
    }, resources);
    if (views !== void 0 || updateListView !== void 0) {
      const authority = await openCurrentResourceAuthority(catalog, signal);
      const samples = await Promise.all([...new Set(views ? views.map(formReportViewSample) : [formReportListViewSample])].map(async function(path) {
        const sample = await authority.read(path, scopes, signal);
        requireValue(sample.kind === "Sample", "ReportResourceMetadataMismatch", path);
        return { relativePath: sample.relativePath, content: sample.content, contentHash: sample.contentHash, kind: sample.kind };
      }));
      const allocate = async function(count) {
        const allocation = await session.read({ tool: generateIds, args: { count } });
        const supplied = object(allocation.structuredContent, "allocation").result;
        requireValue(allocation.isError !== true && Array.isArray(supplied) && supplied.length === count && same26(parseMcpBody({ content: allocation.content ?? [] }), supplied), "ReportLayoutAllocationMismatch", "allocation");
        const ids2 = supplied.map(function(value) {
          return int64(value, "allocation/ID");
        });
        requireValue(ids2.every(function(id2) {
          return id2 !== source3.identity.workflowId && id2 !== target2.applicationId;
        }), "ReportLayoutIdentityMismatch", "ID");
        return ids2;
      };
      if (updateListView !== void 0) {
        const mappings = updateListView.appendMappings;
        requireValue(mappings === void 0 || Array.isArray(mappings) && mappings.length > 0, "ReportMappingsInvalid", "appendMappings");
        const context2 = mappings ? { source: source3, resources, fieldIds: await allocate(mappings.length) } : void 0;
        const { prepared: prepared3, candidate: candidate4, changedPaths } = prepareScopedFormReportViewColumns(target2, carrier2, updateListView, samples, context2);
        await session.verify();
        return trustedPreparation({
          object: "FormReport",
          target: session.target,
          prepared: prepared3,
          candidate: candidate4,
          binding: session.binding,
          changedPaths,
          baselineHash: contentHash(asJson3(observed)),
          baselineStatus: "ScopedComponentRead",
          ...notExecuted
        });
      }
      requireValue(views, "ScopedFormReportUpdateIntentInvalid", "input");
      const ids = await allocate(views.length);
      const result = prepareScopedFormReportViews(target2, carrier2, views, ids, samples);
      await session.verify();
      return trustedPreparation({
        object: "FormReport",
        target: session.target,
        prepared: batch ? result.prepared : result.prepared[0],
        candidate: result.candidate,
        binding: session.binding,
        changedPaths: views.map(function(_, index) {
          return "/Layouts/" + (carrier2.Layouts.length + index);
        }),
        baselineHash: contentHash(asJson3(observed)),
        baselineStatus: "ScopedComponentRead",
        ...notExecuted
      });
    }
    requireValue(baseline && edits, "ScopedFormReportUpdateIntentInvalid", "input");
    const { prepared: prepared2, candidate: candidate3 } = prepareScopedFormReportUpdate({ target: target2, source: source3, resources, edits, baseline: {
      definition: baseline,
      sourceIdentity: source3.identity,
      sourceSchemaHash: source3.schemaHash,
      proof: "OfflineFixture"
    } }, carrier2);
    await session.verify();
    return trustedPreparation({
      object: "FormReport",
      target: session.target,
      prepared: prepared2,
      candidate: candidate3,
      binding: session.binding,
      changedPaths: prepared2.diff.map(function(diff) {
        return diff.path;
      }),
      baselineHash: contentHash(asJson3(carrier2)),
      baselineStatus: "ScopedComponentReadWithLocalProjection",
      unmappedDomainProperties: ["fields.IsFilter", "views.Read"],
      ...notExecuted
    });
  }
};

// dist/runtime/scoped-report-save.js
import { randomUUID as randomUUID17 } from "node:crypto";
import { join as join14 } from "node:path";
var tool = registeredTool("appbuilder_component_save");
var trustedSavePreparations = /* @__PURE__ */ new WeakSet();
var trustedStoreRequests = /* @__PURE__ */ new WeakSet();
var actionIds = {
  Dashboard: "Dashboard/UpdateScoped",
  FormReport: "FormReport/UpdateScoped",
  DataReport: "DataReport/SaveGraph"
};
var componentTypes = {
  Dashboard: "Dashboard",
  FormReport: "FormNewReport",
  DataReport: "DataReport"
};
var detailId = function(kind, detail) {
  return kind === "Dashboard" ? detail.LayoutID : object(detail.Model, "detail/Model").ID;
};
var json23 = function(value) {
  assertJson(value);
  return value;
};
var same29 = function(left, right) {
  return canonicalJson(json23(left)) === canonicalJson(json23(right));
};
function checkedRequest(preparation) {
  assertJson(preparation);
  const { object: kind, target: target2, candidate: candidate3 } = preparation;
  exact(target2, ["kind", "workspaceId", "appId", "applicationId", "listSetId", ...kind === "Dashboard" ? ["pageId"] : ["reportId"]], [], "target");
  const objectId = kind === "Dashboard" ? target2.pageId : target2.reportId;
  int64(target2.applicationId);
  int64(target2.listSetId);
  int64(objectId);
  requireValue(target2.kind === kind && target2.applicationId === target2.listSetId && Number.isInteger(target2.appId) && target2.appId > 0 && target2.applicationId !== objectId && preparation.binding.revision >= 0 && preparation.binding.attempt > 0 && preparation.binding.stepKey.length > 0 && preparation.binding.runId.length > 0 && Array.isArray(preparation.changedPaths) && preparation.changedPaths.length > 0 && preparation.changedPaths.every(function(path) {
    return typeof path === "string" && path.startsWith("/");
  }), "ScopedReportSaveTargetMismatch", "target/binding/changedPaths");
  const request = object(candidate3.request, "candidate/request");
  exact(request, ["applicationId", "componentType", "deleteMissing", "detail"], [], "candidate/request");
  const detail = object(request.detail, "candidate/request/detail");
  requireValue(preparation.writeStatus === "NotDispatched" && request.applicationId === target2.applicationId && request.componentType === componentTypes[kind] && request.deleteMissing === false && detailId(kind, detail) === objectId, "ScopedReportSaveRequestMismatch", "candidate/request");
  if (kind === "Dashboard")
    requireValue(detail.ListID === target2.listSetId, "ScopedReportSaveOwnerMismatch", "candidate/request/detail/ListID");
  else
    requireValue(object(detail.List, "candidate/request/detail/List").ListID === target2.reportId, "ScopedReportSaveOwnerMismatch", "candidate/request/detail/List");
  requireValue(candidate3.requestHash === contentHash(json23(candidate3.request)) && preparation.baselineHash === sha256(preparation.baselineHash), "ScopedReportSaveHashMismatch", "candidate/requestHash");
  return json23(request);
}
function makeStoreRequest(preparation) {
  const request = checkedRequest(preparation);
  const create = preparation.baselineStatus === "NewComponent";
  requireValue(!create || preparation.object === "DataReport", "ScopedReportPreparationKindMismatch", "object");
  return deepFreeze({
    actionId: create ? "DataReport/CreateGraph" : actionIds[preparation.object],
    object: preparation.object,
    target: structuredClone(preparation.target),
    binding: structuredClone(preparation.binding),
    candidate: structuredClone(preparation.candidate),
    request,
    requestHash: contentHash(request),
    candidateHash: contentHash(json23(preparation.candidate)),
    registeredToolName: tool,
    baselineHash: preparation.baselineHash,
    baselineStatus: preparation.baselineStatus,
    checkedPaths: [...preparation.changedPaths],
    policy: "ProductChangeScopedCompatibility"
  });
}
function storeRequest(preparation) {
  requireValue(trustedSavePreparations.has(preparation), "ScopedReportPreparationUntrusted", "preparation");
  const request = makeStoreRequest(preparation);
  trustedStoreRequests.add(request);
  return request;
}
function checkRunBinding(identity2, revision2, binding) {
  const run = object(identity2, "identity");
  requireValue(run.runId === binding.runId && revision2 === binding.revision, "ScopedReportSaveRunMismatch", "identity/revision");
}
function preparationFromStoreRequest(request) {
  return {
    object: request.object,
    target: request.target,
    candidate: request.candidate,
    binding: request.binding,
    changedPaths: request.checkedPaths,
    baselineHash: request.baselineHash,
    baselineStatus: request.baselineStatus,
    writeStatus: "NotDispatched"
  };
}
function responseOutcome(preparation, requestHash, action, rawResponse) {
  const raw2 = json23(rawResponse), result = { status: "Unknown", partialReceipts: [] };
  let acknowledgement;
  try {
    const body = object(parseMcpBody(rawResponse), "response");
    if (typeof body.Status === "number" || typeof body.Status === "string")
      result.actualStatus = body.Status;
    const exactFields = preparation.object === "FormReport" ? ["Status"] : ["Status", "Data"];
    exact(body, exactFields, preparation.object === "FormReport" ? ["Data", "Message", "TotalCount", "Receipt", "PartialReceipts"] : ["Message", "TotalCount"], "response");
    const accepted = rawResponse.isError !== true && body.Status === 0 && (preparation.object === "FormReport" ? body.Data === void 0 || body.Data === true : body.Data === true) && body.Receipt === void 0 && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0);
    if (accepted) {
      const detail = object(object(checkedRequest(preparation), "request").detail, "request/detail");
      const objectId = preparation.object === "Dashboard" ? preparation.target.pageId : preparation.target.reportId;
      acknowledgement = deepFreeze({
        kind: "ScopedReportSaveAcknowledgement",
        object: preparation.object,
        workspaceId: preparation.target.workspaceId,
        appId: preparation.target.appId,
        applicationId: preparation.target.applicationId,
        listSetId: preparation.target.listSetId,
        objectId: int64(objectId),
        componentType: componentTypes[preparation.object],
        requestHash: sha256(requestHash),
        responseHash: contentHash(raw2),
        actionHash: contentHash(action)
      });
      result.status = "Succeeded";
      result.receipt = acknowledgement;
      delete result.error;
      requireValue(detailId(preparation.object, detail) === objectId, "ScopedReportSaveIdentityMismatch", "request/detail");
    }
  } catch {
    acknowledgement = void 0;
    delete result.receipt;
  }
  if (!acknowledgement) {
    result.status = "Unknown";
    result.error = { code: "ScopedReportSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" };
  }
  return deepFreeze({
    status: acknowledgement ? "Succeeded" : "Unknown",
    result,
    response: { kind: "ScopedReportSaveResponse", rawResponse: raw2, responseHash: contentHash(raw2) },
    ...acknowledgement ? { acknowledgement } : {}
  });
}
function observeScopedReportSaveResponse(request, action, rawResponse) {
  return responseOutcome(preparationFromStoreRequest(request), request.requestHash, action, rawResponse);
}
function recordOutcome(outcome) {
  return json23(outcome);
}
var FileScopedReportSaveStore = class {
  directory;
  constructor(directory) {
    this.directory = directory;
  }
  actionDirectory(binding) {
    return join14(this.directory, contentHash([binding.runId, binding.stepKey, binding.attempt]));
  }
  async readJson(path) {
    try {
      return json23(JSON.parse(await readPrivate(path)));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async prepare(identity2, revision2, request) {
    var _this = this;
    checkRunBinding(identity2, revision2, request.binding);
    requireValue(trustedStoreRequests.has(request), "ScopedReportStoreRequestUntrusted", "request");
    const preparation = preparationFromStoreRequest(request), rebuilt = makeStoreRequest(preparation);
    requireValue(same29(rebuilt, request), "ScopedReportStoreRequestMismatch", "request");
    const directory = await privateDirectory(this.actionDirectory(request.binding));
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(await _this.readJson(join14(directory, "prepared.json")) === null, "ScopedReportSaveAlreadyPrepared", "action");
      await atomicReplace(join14(directory, "prepared.json"), canonicalJson(json23({ identity: identity2, revision: revision2, request })));
      return { requestHash: request.requestHash };
    });
  }
  /** Compare a newly rebuilt, Hard-Validated preparation with the exact record previously shown for approval. */
  async assertPrepared(identity2, revision2, request) {
    var _this = this;
    checkRunBinding(identity2, revision2, request.binding);
    requireValue(trustedStoreRequests.has(request), "ScopedReportStoreRequestUntrusted", "request");
    const rebuilt = makeStoreRequest(preparationFromStoreRequest(request));
    requireValue(same29(rebuilt, request), "ScopedReportStoreRequestMismatch", "request");
    const directory = await privateDirectory(this.actionDirectory(request.binding));
    return new LocalWriter(directory).withWriter(async function() {
      const prepared2 = await _this.readJson(join14(directory, "prepared.json"));
      requireValue(prepared2, "ScopedReportSavePreparationMissing", "action");
      const record3 = object(prepared2, "prepared");
      requireValue(same29(record3.identity, identity2) && record3.revision === revision2 && same29(record3.request, request), "ScopedReportSavePreparationChanged", "prepared");
      return { requestHash: request.requestHash };
    });
  }
  async claimOnce(identity2, revision2, binding, requestHash) {
    var _this = this;
    checkRunBinding(identity2, revision2, binding);
    const directory = await privateDirectory(this.actionDirectory(binding));
    return new LocalWriter(directory).withWriter(async function() {
      const prepared2 = await _this.readJson(join14(directory, "prepared.json"));
      requireValue(prepared2, "ScopedReportSavePreparationMissing", "action");
      const record3 = object(prepared2, "prepared");
      requireValue(same29(record3.identity, identity2) && record3.revision === revision2, "ScopedReportSaveRunMismatch", "prepared");
      const request = object(record3.request, "prepared/request");
      const rebuilt = makeStoreRequest(preparationFromStoreRequest(request));
      requireValue(same29(binding, request.binding) && requestHash === request.requestHash && same29(rebuilt, request), "ScopedReportSaveRequestMismatch", "request");
      if (request.object === "Dashboard") {
        const payload = object(rebuilt.request, "request");
        requireDashboardCarrierSourceExtension(object(payload.detail, "request/detail"));
      }
      requireValue(await _this.readJson(join14(directory, "claim.json")) === null, "ScopedReportSaveAlreadyClaimed", "action");
      const action = {
        formatVersion: "1.0",
        actionRef: randomUUID17(),
        kind: "Submit",
        identity: json23(identity2),
        stepKey: binding.stepKey,
        attempt: binding.attempt,
        requestHash: sha256(requestHash),
        binding: json23(binding),
        toolName: tool,
        argumentsHash: contentHash(request.request)
      };
      const claim = deepFreeze({ action, requestHash, call: { registeredToolName: tool, arguments: request.request } });
      await atomicReplace(join14(directory, "claim.json"), canonicalJson(json23({ identity: identity2, revision: revision2, requestHash, claim })));
      return claim;
    });
  }
  async accept(identity2, revision2, binding, requestHash, action, outcome) {
    var _this = this;
    checkRunBinding(identity2, revision2, binding);
    const directory = await privateDirectory(this.actionDirectory(binding));
    return new LocalWriter(directory).withWriter(async function() {
      const claimRaw = await _this.readJson(join14(directory, "claim.json"));
      requireValue(claimRaw, "ScopedReportSaveClaimMissing", "action");
      const claimRecord = object(claimRaw, "claim");
      const claim = object(claimRecord.claim, "claim/claim");
      requireValue(same29(claimRecord.identity, identity2) && claimRecord.revision === revision2 && claimRecord.requestHash === requestHash && same29(claim.action, action) && claim.requestHash === requestHash, "ScopedReportSaveClaimMismatch", "action");
      const requestRaw = await _this.readJson(join14(directory, "prepared.json"));
      requireValue(requestRaw, "ScopedReportSavePreparationMissing", "action");
      const request = object(object(requestRaw, "prepared").request, "prepared/request");
      requireValue(same29(makeStoreRequest(preparationFromStoreRequest(request)), request) && request.requestHash === requestHash && same29(request.request, claim.call.arguments), "ScopedReportSaveRequestMismatch", "request");
      const observed = responseOutcome(preparationFromStoreRequest(request), requestHash, action, object(outcome.response, "outcome/response").rawResponse);
      requireValue(same29(observed, outcome), "ScopedReportSaveOutcomeMismatch", "outcome");
      const outcomePath = join14(directory, "outcome.json"), existing = await _this.readJson(outcomePath);
      if (existing) {
        const stored = object(existing, "storedOutcome");
        requireValue(stored.requestHash === requestHash && stored.actionHash === contentHash(action) && same29(stored.outcome, recordOutcome(outcome)), "ScopedReportSaveOriginalResponseMismatch", "response");
        return outcome;
      }
      await atomicReplace(outcomePath, canonicalJson({ requestHash, actionHash: contentHash(action), outcome: recordOutcome(outcome) }));
      return outcome;
    });
  }
  async status(binding, requestHash) {
    const directory = await privateDirectory(this.actionDirectory(binding)), raw2 = await this.readJson(join14(directory, "outcome.json"));
    if (raw2) {
      const stored = object(raw2, "outcome");
      requireValue(stored.requestHash === requestHash, "ScopedReportSaveRequestMismatch", "requestHash");
      return object(stored.outcome, "outcome/value");
    }
    const claimed = await this.readJson(join14(directory, "claim.json"));
    if (!claimed)
      return null;
    const record3 = object(claimed, "claim");
    requireValue(record3.requestHash === requestHash, "ScopedReportSaveRequestMismatch", "requestHash");
    return { status: "Unknown", state: "ClaimedAwaitingOriginalResponse", action: object(record3.claim, "claim/claim").action };
  }
  async verifyDataReport(identity2, revision2, binding, requestHash, read3) {
    checkRunBinding(identity2, revision2, binding);
    const directory = await privateDirectory(this.actionDirectory(binding));
    const record3 = object(await this.readJson(join14(directory, "prepared.json")), "prepared");
    const request = object(record3.request, "prepared/request");
    requireValue(same29(record3.identity, identity2) && record3.revision === revision2 && same29(request.binding, binding) && request.object === "DataReport" && request.requestHash === requestHash && same29(makeStoreRequest(preparationFromStoreRequest(request)), request), "ScopedReportSaveRequestMismatch", "request");
    const outcome = await this.status(binding, requestHash);
    requireValue(outcome?.status === "Succeeded" && outcome.acknowledgement, "ScopedReportSaveNotConfirmed", "action");
    const target2 = request.target;
    const evidence = exact(read3, ["call", "response"], [], "reportRead");
    requireValue(same29(evidence.call, {
      tool: registeredTool("appbuilder_component_get"),
      args: { applicationId: target2.applicationId, componentType: "DataReport", componentId: target2.reportId }
    }), "DataReportReadbackTargetMismatch", "reportRead/call");
    const response3 = object(evidence.response, "response");
    const body = object(parseMcpBody(response3), "response");
    requireValue(response3.isError !== true && body.Status === 0, "DataReportReadbackFailed", "reportRead/response");
    const saved = inspectDataReportDraftBaseline(body.Data, data_report_native_schema_generated_default.Schema);
    const expected = inspectDataReportDraftBaseline(object(request.request, "request").detail, data_report_native_schema_generated_default.Schema);
    const compareJson = function(left, right) {
      return left !== void 0 && right !== void 0 && same29(JSON.parse(left), JSON.parse(right));
    };
    const sameSchedule = function(left, right) {
      return left === void 0 && right === void 0 || compareJson(left, right);
    };
    const metadataOnly = request.checkedPaths.every(function(path) {
      return ["/Model/Name", "/List/Title", "/Model/Description", "/List/Description"].includes(path);
    });
    requireValue(saved.Model.ID === expected.Model.ID && saved.Model.Name === expected.Model.Name && saved.Model.Description === expected.Model.Description && (!request.checkedPaths.includes("/List/Description") || saved.List.Description === expected.List.Description) && saved.List.Title === expected.List.Title && compareJson(saved.Model.Attr, expected.Model.Attr) && compareJson(saved.Model.ResourceDraft, expected.Model.ResourceDraft) && sameSchedule(saved.Model.Schedules, expected.Model.Schedules) && sameSchedule(saved.Model.ScheduleTimes, expected.Model.ScheduleTimes) && compareJson(saved.List.LayoutView, expected.List.LayoutView) && (!metadataOnly || saved.List.IsItemPerm === expected.List.IsItemPerm && same29(saved.List.Perms ?? [], expected.List.Perms ?? []) && same29(saved.List.AdvancePerms ?? [], expected.List.AdvancePerms ?? [])) && saved.Fields.length === expected.Fields.length && expected.Fields.every(function(f) {
      return saved.Fields.some(function(s) {
        return s.FieldID === f.FieldID && s.FieldName === f.FieldName && s.InternalName === f.InternalName && s.DisplayName === f.DisplayName && s.Type === f.Type && s.FieldType === f.FieldType;
      });
    }) && saved.Layouts.length === expected.Layouts.length && expected.Layouts.every(function(v) {
      return saved.Layouts.some(function(s) {
        return s.LayoutID === v.LayoutID && s.Type === v.Type && s.Title === v.Title && s.IsDefault === v.IsDefault && compareJson(s.LayoutView, v.LayoutView) && (!metadataOnly || s.IsItemPerm === v.IsItemPerm && same29(s.Perms ?? [], v.Perms ?? []));
      });
    }), "DataReportReadbackDefinitionMismatch", "reportRead/response");
    return {
      status: "SavedDefinitionVerified",
      reportId: target2.reportId,
      operation: request.actionId === "DataReport/CreateGraph" ? "Create" : "Update",
      requestHash,
      readbackHash: contentHash(json23(response3)),
      dataExecutionStatus: "NotObserved"
    };
  }
};
var ScopedReportSaveCoordinator = class {
  scoped;
  store;
  constructor(scoped2, store) {
    this.scoped = scoped2;
    this.store = store;
  }
  async savePreparation(identity2, revision2, source3, objectKind, signal) {
    signal?.throwIfAborted();
    assertTrustedScopedReportPreparation(source3);
    const trusted = source3;
    requireValue(trusted.object === objectKind, "ScopedReportPreparationKindMismatch", "object");
    checkRunBinding(identity2, revision2, trusted.binding);
    trustedSavePreparations.add(trusted);
    const preparation = trusted;
    const request = storeRequest(preparation), stored = await this.store.prepare(identity2, revision2, request, signal);
    requireValue(stored.requestHash === request.requestHash, "ScopedReportStoreRequestMismatch", "requestHash");
    return deepFreeze({ preparation, request, requestHash: request.requestHash });
  }
  async prepareDashboard(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const source3 = await this.scoped.dashboard(identity2, revision2, catalog, input2, allowedScopes, signal);
    return this.savePreparation(json23(identity2), revision2, source3, "Dashboard", signal);
  }
  async prepareFormReport(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const source3 = await this.scoped.formReport(identity2, revision2, catalog, input2, allowedScopes, signal);
    return this.savePreparation(json23(identity2), revision2, source3, "FormReport", signal);
  }
  async prepareDataReport(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const source3 = await this.scoped.dataReport(identity2, revision2, catalog, input2, allowedScopes, signal);
    return this.savePreparation(json23(identity2), revision2, source3, "DataReport", signal);
  }
  async prepareDataReportCreate(identity2, revision2, catalog, input2, allowedScopes, signal) {
    const source3 = await this.scoped.createDataReport(identity2, revision2, catalog, input2, allowedScopes, signal);
    return this.savePreparation(json23(identity2), revision2, source3, "DataReport", signal);
  }
  async claim(identity2, revision2, prepared2, signal) {
    signal?.throwIfAborted();
    checkRunBinding(identity2, revision2, prepared2.preparation.binding);
    requireValue(prepared2.requestHash === prepared2.request.requestHash && same29(prepared2.request, storeRequest(prepared2.preparation)), "ScopedReportStoreRequestMismatch", "prepared");
    const claim = await this.store.claimOnce(identity2, revision2, prepared2.preparation.binding, prepared2.requestHash, signal);
    requireValue(claim.requestHash === prepared2.requestHash && claim.call.registeredToolName === tool && same29(claim.call.arguments, prepared2.request.request), "ScopedReportSaveClaimMismatch", "claim");
    return deepFreeze(claim);
  }
  async accept(identity2, revision2, prepared2, claim, rawResponse) {
    checkRunBinding(identity2, revision2, prepared2.preparation.binding);
    requireValue(claim.requestHash === prepared2.requestHash && claim.call.registeredToolName === tool && same29(claim.call.arguments, prepared2.request.request), "ScopedReportSaveClaimMismatch", "requestHash");
    const outcome = responseOutcome(prepared2.preparation, prepared2.requestHash, claim.action, rawResponse);
    return this.store.accept(identity2, revision2, prepared2.preparation.binding, prepared2.requestHash, claim.action, outcome);
  }
  async dispatchOnce(identity2, revision2, prepared2, invoke, signal) {
    const claim = await this.claim(identity2, revision2, prepared2, signal);
    const rawResponse = await invoke(claim.call.registeredToolName, claim.call.arguments);
    return this.accept(identity2, revision2, prepared2, claim, rawResponse);
  }
};

// dist/runtime/native-control-rule-tool-contract.js
var text3 = { type: "string", minLength: 1 };
var runId = { type: "string", pattern: "^[1-9][0-9]*$" };
var scalar = { type: ["number", "string"] };
var schemaObject = function(properties2, required3 = []) {
  return { type: "object", additionalProperties: false, properties: properties2, ...required3.length ? { required: required3 } : {} };
};
var reference = function(name) {
  return { $ref: "#/$defs/".concat(name) };
};
var edgeValues = schemaObject({ top: scalar, right: scalar, bottom: scalar, left: scalar });
var edgeSlot = { anyOf: [reference("edgeValues"), { type: "null" }] };
var units2 = { type: ["string", "null"] };
var responsive = function(slot2, shorthand) {
  return { anyOf: [
    { type: "array", minItems: 2, maxItems: 4, prefixItems: [{ type: "null" }], items: slot2 },
    { type: "object", minProperties: 1, patternProperties: { "^[1-3]$": slot2 }, additionalProperties: false },
    shorthand
  ] };
};
var validationProperties = { failureFormulaArtifactRunId: runId, errorFormulaArtifactRunId: runId };
var validationSchema = function(target2) {
  return schemaObject({ [target2]: text3, ...validationProperties }, [target2, ...Object.keys(validationProperties)]);
};
var nativeControlRuleToolContracts = {
  control_read_rules: {
    event: "Read Control Rules",
    keys: ["controlId", "field"],
    owners: ["FormControlAgent", "WorkflowSublistControlAgent", "DashboardAnalyticsControlAgent"],
    description: "Read rules and the exact Schema-derived capabilities for one control ID or canonical Sublist field.",
    schema: { ...schemaObject({ controlId: text3, field: text3 }), oneOf: [{ required: ["controlId"] }, { required: ["field"] }] }
  },
  control_upsert_dynamic_display_rule: {
    event: "Upsert Dynamic Display Rule",
    keys: ["operation", "controlId"],
    owners: ["FormControlAgent", "WorkflowSublistControlAgent", "DashboardAnalyticsControlAgent"],
    description: "Create, update, reorder, or remove one display rule. Create and formula replacement consume a pending Boolean Formula artifact.",
    schema: {
      ...schemaObject({
        operation: { enum: ["create", "update"] },
        controlId: text3,
        ruleId: text3,
        formulaArtifactRunId: runId,
        action: { enum: ["hidden", "show", "readonly", "editable", "set_background", "set_border_color", "set_font_color", "style_class", "dynamic_icon"] },
        color: { enum: ["red", "yellow", "blue", "black"] },
        actionStyle: schemaObject({ normal: reference("styleState"), hover: reference("styleState") }, ["normal"]),
        iconType: { ...text3, maxLength: 500 },
        insertBeforeRuleId: text3,
        insertAfterRuleId: text3,
        deleted: { type: "boolean" }
      }, ["operation", "controlId"]),
      $defs: {
        styleState: schemaObject({ color: { type: "string" }, bgcolor: { type: "string" }, border: reference("border") }),
        border: schemaObject({
          type: { enum: ["99", "0", "1", "2", "3", "4", "5"] },
          color: { type: "string" },
          width: reference("deviceEdgeValues"),
          widthu: reference("deviceUnits"),
          radius: reference("deviceEdgeValues"),
          radiusUnit: reference("deviceUnits"),
          boxShadow: reference("boxShadow")
        }),
        edgeValues,
        edgeSlot,
        deviceEdgeValues: responsive(reference("edgeSlot"), reference("edgeValues")),
        deviceUnits: responsive(units2, { type: "string" }),
        boxShadow: schemaObject({ color: { type: "string" }, x: scalar, y: scalar, blur: scalar, spread: scalar, position: { type: "string" } })
      }
    }
  },
  control_apply_custom_validation: {
    event: "Apply Custom Control Validation",
    keys: ["controlId"],
    owners: ["FormControlAgent", "WorkflowSublistControlAgent"],
    description: "Append a failure condition and message using distinct Boolean and string Formula artifacts, or supply validationId and only the string artifact to replace an existing message.",
    schema: {
      ...schemaObject({ controlId: text3, validationId: text3, ...validationProperties }, ["controlId", "errorFormulaArtifactRunId"]),
      oneOf: [{ required: ["failureFormulaArtifactRunId"] }, { required: ["validationId"] }]
    }
  },
  sublist_apply_field_validation: {
    event: "Apply Sublist Field Validation",
    keys: ["field"],
    owners: ["WorkflowSublistControlAgent"],
    description: "Append custom validation to one canonical Sublist field editor and its owned layout copies.",
    schema: validationSchema("field")
  }
};

// dist/runtime/native-control-rule-tools.js
var CONTROL_RULE_TOOL_NAMES = deepFreeze({
  read: "control_read_rules",
  display: "control_upsert_dynamic_display_rule",
  validation: "control_apply_custom_validation",
  sublistFieldValidation: "sublist_apply_field_validation"
});

// dist/runtime/app-navigation-host.js
function fixedAppEngineScope(input2) {
  const fixed = structuredClone(input2);
  exact(fixed, ["identity", "appId", "applicationId"], [], "navigation");
  checkIdentity(fixed.identity);
  requireValue(Number.isInteger(fixed.appId) && fixed.appId >= 0 && fixed.appId <= 2147483647, "InvalidNavigationApplication", "appId");
  requireValue(typeof fixed.applicationId === "string" && !isBuilderWhitespace(fixed.applicationId), "InvalidNavigationApplication", "applicationId");
  fixed.applicationId = trimBuilderWhitespace(fixed.applicationId);
  return deepFreeze(fixed);
}

// dist/runtime/service-portal-host.js
function hashJson(value) {
  assertJson(value);
  return contentHash(value);
}
function portalExecutionScopeHash(scope2) {
  return hashJson(scope2);
}
function portalIntentOperation(intent) {
  return intent.kind === "NativeGrant" ? "Permissions" : intent.kind === "Section" ? intent.patch.section : intent.kind;
}
function validateIntent(intent) {
  switch (intent.kind) {
    case "NativeGrant":
      exact(intent, ["kind", "appId", "applicationId", "portalId", "grant", "approved"], [], "intent");
      validateNativePortalGrantMutation(intent.grant);
      requireValue(Number.isSafeInteger(intent.appId) && intent.appId > 0 && intent.appId <= 2147483647 && intent.portalId === intent.grant.portalId, "PortalGrantScopeMismatch", "intent");
      return int64(intent.applicationId);
    case "Initialize":
      exact(intent, ["kind", "input"], [], "intent");
      return validatePortalInitialize(intent.input);
    case "Info":
    case "Section":
      exact(intent, ["kind", "applicationId", "portalId", "approved", "patch"], [], "intent");
      requireValue(Number.isSafeInteger(intent.portalId) && intent.portalId > 0, "InvalidPortalId", "portalId");
      if (intent.kind === "Section")
        portalSectionRead(intent.applicationId, intent.patch.section);
      return int64(intent.applicationId);
    default:
      throw new Error("UnsupportedPortalIntent");
  }
}
async function readScoped(host, scope2, request, signal) {
  signal?.throwIfAborted();
  const observation = structuredClone(await host.readAuthorized(scope2, request, signal));
  signal?.throwIfAborted();
  requireValue(observation.connectionHash === portalConnectionHash(connectionOf(scope2.identity)) && observation.requestHash === portalRequestHash(request), "PortalReadBindingMismatch", request.tool);
  return observation;
}
async function executeApprovedPortalIntent(host, input2, signal) {
  validateIntent(input2.intent);
  return executePortalIntent(host, input2, signal);
}
async function buildPortalExecution(host, input2, signal) {
  const identity2 = deepFreeze(structuredClone(input2.identity)), intent = deepFreeze(structuredClone(input2.intent));
  const { catalog } = input2, resourceScopes = normalizedScopes(input2.allowedScopes);
  checkIdentity(identity2);
  requireValue(matchesMcpEndpoint(identity2), "PortalHostEnvironmentUnsupported", "identity");
  const connection3 = connectionOf(identity2), applicationId = validateIntent(intent);
  const operation4 = portalIntentOperation(intent);
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const scope2 = deepFreeze({
    identity: identity2,
    applicationId,
    operation: operation4,
    approvalRef: text(input2.approvalRef, "approvalRef"),
    intentHash: hashJson(intent),
    publicationHash: sha256(authority.release.manifestSha256),
    declarationHash: sha256(host.verifiedDeclarationHash),
    resourceScopes
  });
  await host.authorizePreparation(scope2, signal);
  const read3 = function(request) {
    return readScoped(host, scope2, request, signal);
  };
  let preparation;
  if (intent.kind === "Initialize") {
    preparation = preparePortalInitialize(connection3, intent.input, await read3(portalDomainCheck(applicationId, intent.input.domain, 0)));
  } else {
    const summary2 = await read3(portalSummaryRead(applicationId));
    const prior = observePortalSummary(connection3, applicationId, summary2);
    requireValue(prior.ID === intent.portalId, "PortalSectionTargetChanged", "portalId");
    const aligned = { applicationId, portalId: intent.portalId };
    if (intent.kind === "Info") {
      const info = await read3(portalInfoRead(applicationId));
      const groups = intent.patch.DefaultGroupId !== void 0 ? await read3(portalSectionRead(applicationId, "Groups")) : void 0;
      const domain = intent.patch.Domain;
      const domainCheck = domain !== void 0 && domain !== prior.Domain ? await read3(portalDomainCheck(applicationId, domain, aligned.portalId)) : void 0;
      const resources = [];
      if (Object.hasOwn(intent.patch, "Settings")) {
        for (const path of PORTAL_SETTINGS_RESOURCE_PATHS) {
          const schema = await authority.read(path, scope2.resourceScopes, signal);
          requireValue(schema.kind === "Schema", "PortalSchemaSourceMismatch", path);
          resources.push({ relativePath: path, content: schema.content, contentHash: schema.contentHash, kind: "Schema" });
        }
      }
      preparation = preparePortalInfoUpdate(connection3, {
        ...aligned,
        approved: intent.approved,
        latest: { summary: summary2, info },
        patch: intent.patch,
        ...groups ? { groups } : {},
        ...domainCheck ? { domainCheck } : {}
      }, resources);
    } else if (intent.kind === "NativeGrant") {
      const evidence = "dashboardId" in intent.grant ? { dashboard: await read3(portalDashboardRead(applicationId, intent.grant.dashboardId)) } : { list: await read3(portalGrantListRead(applicationId, intent.grant.listId)) };
      const groups = await read3(portalSectionRead(applicationId, "Groups"));
      const resources = await read3(portalSectionRead(applicationId, "Resources"));
      const section = await read3(portalSectionRead(applicationId, "Permissions"));
      preparation = prepareNativePortalGrantMutation(connection3, intent, intent.grant, intent.approved, { summary: summary2, ...evidence, groups, resources, section });
    } else {
      const target2 = portalResourceTarget(intent.patch);
      const evidence = !target2 ? {} : target2.type === 103 ? { dashboard: await read3(portalDashboardRead(applicationId, target2.id)) } : { list: await read3(portalGrantListRead(applicationId, target2.id)) };
      const section = await read3(portalSectionRead(applicationId, intent.patch.section));
      preparation = preparePortalSectionUpdate(connection3, {
        ...aligned,
        approved: intent.approved,
        latest: { summary: summary2, section },
        patch: intent.patch,
        ...evidence
      });
    }
  }
  signal?.throwIfAborted();
  const checkAuthority = function() {
    return requireValue(catalog.lock === authority.release, "PortalHostAuthorityChanged", "scope");
  };
  checkAuthority();
  return { execution: deepFreeze({ scope: scope2, intent, preparation }), checkAuthority };
}
function validatePreparedPortalIntent(execution) {
  const { scope: scope2, intent, preparation } = execution;
  validateIntent(intent);
  checkIdentity(scope2.identity);
  requireValue(matchesMcpEndpoint(scope2.identity) && scope2.applicationId === validateIntent(intent) && scope2.operation === portalIntentOperation(intent) && scope2.intentHash === portalApprovedIntentHash(intent) && preparation.connectionHash === portalConnectionHash(connectionOf(scope2.identity)) && preparation.requestHash === portalRequestHash(preparation.request) && preparation.request.arguments.applicationId === scope2.applicationId, "PortalPreparedIntentBindingMismatch", "execution");
}
async function prepareApprovedPortalIntent(host, input2, signal) {
  validateIntent(input2.intent);
  return (await buildPortalExecution(host, input2, signal)).execution;
}
async function claimApprovedPortalIntent(host, execution, signal) {
  const fixed = deepFreeze(structuredClone(execution));
  validatePreparedPortalIntent(fixed);
  signal?.throwIfAborted();
  const claim = deepFreeze(structuredClone(await host.claimAuthorizedWrite(fixed.scope, fixed.preparation, signal)));
  requireValue(claim.scopeHash === portalExecutionScopeHash(fixed.scope), "PortalHostClaimScopeMismatch", "claim");
  observeUnknownPortalWrite(fixed.preparation, claim);
  return claim;
}
function acceptPortalIntentWrite(execution, claim, response3) {
  const fixed = deepFreeze(structuredClone(execution));
  validateIntent(fixed.intent);
  checkIdentity(fixed.scope.identity);
  requireValue(matchesMcpEndpoint(fixed.scope.identity) && fixed.scope.applicationId === validateIntent(fixed.intent) && fixed.scope.operation === portalIntentOperation(fixed.intent) && fixed.scope.intentHash === portalApprovedIntentHash(fixed.intent) && fixed.preparation.connectionHash === portalConnectionHash(connectionOf(fixed.scope.identity)) && fixed.preparation.requestHash === portalRequestHash(fixed.preparation.request) && fixed.preparation.request.arguments.applicationId === fixed.scope.applicationId && claim.scopeHash === portalExecutionScopeHash(fixed.scope), "PortalHostReceiptScopeMismatch", "receipt");
  const unknown2 = observeUnknownPortalWrite(fixed.preparation, claim);
  if (response3 === null)
    return deepFreeze({ writeObservation: null, outcome: unknown2 });
  const writeObservation = deepFreeze({ ...claim, scopeHash: claim.scopeHash, response: structuredClone(response3) });
  requireValue(writeObservation.scopeHash === claim.scopeHash, "PortalHostReceiptScopeMismatch", "receipt");
  return deepFreeze({ writeObservation, outcome: observePortalWrite(fixed.preparation, claim, writeObservation) });
}
async function executePortalIntent(host, input2, signal) {
  const { execution, checkAuthority } = await buildPortalExecution(host, input2, signal);
  const { scope: scope2, preparation } = execution;
  const claim = await claimApprovedPortalIntent(host, execution, signal);
  const unknown2 = observeUnknownPortalWrite(preparation, claim);
  let writeObservation = null;
  try {
    signal?.throwIfAborted();
    checkAuthority();
    const observation = writeObservation = deepFreeze(structuredClone(await host.dispatchClaimedWrite(scope2, preparation, claim, signal)));
    checkAuthority();
    requireValue(observation.scopeHash === claim.scopeHash, "PortalHostReceiptScopeMismatch", "receipt");
    return deepFreeze({ ...execution, writeObservation, outcome: observePortalWrite(preparation, claim, observation) });
  } catch {
    return deepFreeze({ ...execution, writeObservation, outcome: unknown2 });
  }
}
async function readBackUnknownPortalWrite(host, scope2, preparation, unknown2, signal) {
  const fixed = deepFreeze(structuredClone({ scope: scope2, preparation, unknown: unknown2 }));
  checkIdentity(fixed.scope.identity);
  requireValue(matchesMcpEndpoint(fixed.scope.identity) && fixed.scope.applicationId === fixed.preparation.request.arguments.applicationId && fixed.scope.operation === (fixed.preparation.request.tool === "appbuilder_portal_create" ? "Initialize" : fixed.preparation.request.arguments.section) && fixed.preparation.connectionHash === portalConnectionHash(connectionOf(fixed.scope.identity)) && fixed.unknown.status === "Unknown" && fixed.unknown.applicationId === fixed.scope.applicationId, "PortalUnknownReadbackMismatch", "scope");
  observeUnknownPortalWrite(fixed.preparation, fixed.unknown);
  signal?.throwIfAborted();
  await host.authorizeUnknownReadback(fixed.scope, fixed.preparation, fixed.unknown, signal);
  return readPortalWriteProjection(host, fixed.scope, fixed.preparation, fixed.unknown, signal);
}
async function verifySavedPortalSection(host, execution, outcome, signal) {
  const { scope: scope2, preparation } = execution;
  signal?.throwIfAborted();
  await host.authorizePreparation(scope2, signal);
  return readPortalWriteProjection(host, scope2, preparation, outcome, signal);
}
async function readPortalWriteProjection(host, scope2, preparation, outcome, signal) {
  const { applicationId } = scope2;
  const summary2 = await readScoped(host, scope2, portalSummaryRead(applicationId), signal);
  const request = preparation.request;
  const args = request.tool === "appbuilder_portal_section_write" ? request.arguments : void 0;
  if (args)
    requireValue(observePortalSummary(connectionOf(scope2.identity), applicationId, summary2).ID === args.portalId, "PortalSectionTargetChanged", "portalId");
  const readRequest = args && (args.section === "Info" ? portalInfoRead(applicationId) : portalSectionRead(applicationId, args.section));
  const section = readRequest && await readScoped(host, scope2, readRequest, signal);
  return comparePortalWriteReadback(preparation, outcome, { summary: summary2, ...section ? { section } : {} });
}
function portalApprovedIntentHash(value) {
  validateIntent(value);
  return hashJson(value);
}
function nativeGrantIntent(app, input2, baseline) {
  const scope2 = fixedAppEngineScope(app), grant = deepFreeze(structuredClone(input2));
  validateNativePortalGrantMutation(grant);
  const { appId: appId2, applicationId, identity: identity2 } = scope2, { portalId } = grant;
  const approved = deepFreeze(structuredClone(baseline));
  return { identity: identity2, intent: { kind: "NativeGrant", appId: appId2, applicationId, portalId, grant, approved } };
}
async function executeApprovedAppPortalGrantMutation(host, app, input2, approval, signal) {
  const result = await executePortalIntent(host, { ...approval, ...nativeGrantIntent(app, input2, approval.approved) }, signal);
  const outcome = result.outcome.status === "Saved" ? { ...result.outcome, status: "SectionAcknowledged" } : result.outcome;
  return deepFreeze({ ...result, outcome });
}
async function executeApprovedAppPortalGrantReduction(host, app, input2, approval, signal) {
  const { applicationId, identity: identity2 } = fixedAppEngineScope(app);
  exact(input2, ["operation", "portalId", "grantId", "listId", "groupId", "operationBits"], [], "grant");
  const { operation: operation4, portalId, operationBits } = input2;
  requireValue(operation4 === "ReduceExistingOperationBits", "AppPortalDirectGrantOperationUnavailable", "operation");
  const id2 = int64(input2.grantId, "grantId"), listId = int64(input2.listId, "listId"), groupId = int64(input2.groupId, "groupId");
  requireValue(Number.isInteger(operationBits) && operationBits > 0 && operationBits <= portalListOperationBits && (operationBits & ~portalListOperationBits) === 0, "InvalidAppPortalGrantOperationBits", "operationBits");
  const { approved, approvalRef, catalog, allowedScopes } = approval;
  const result = await executeApprovedPortalIntent(host, {
    identity: identity2,
    approvalRef,
    catalog,
    allowedScopes,
    intent: {
      kind: "Section",
      applicationId,
      portalId,
      approved,
      patch: { section: "Permissions", id: id2, listId, groupId, changes: { Perm: operationBits } }
    }
  }, signal);
  const outcome = result.outcome.status === "Saved" ? { ...result.outcome, status: "SectionAcknowledged" } : result.outcome;
  return deepFreeze({ ...result, outcome });
}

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
export { checkScopedBusinessAction, currentCopilotDeploymentTool, observeScopedBusinessComponentResponse, resolveCopilotDeploymentBinding, prepareScopedAkAgentSave, prepareScopedKnowledgeSave, prepareScopedCustomServiceSave, prepareBusinessComponentPublishAfterSave, prepareScopedBusinessComponentPublish, prepareScopedCopilotDeployment, bindCopilotDeploymentAccess, checkCopilotDeploymentBinding, FileScopedReportSaveStore, observeScopedReportSaveResponse, ScopedReportPreparation, SCOPED_REPORT_READ_CONTRACTS, ScopedReportSaveCoordinator, SERVICE_PORTAL_COMMANDS, SERVICE_PORTAL_COMMAND_INPUTS, portalExecutionScopeHash, ServicePortalCliAdapter, WORKFLOW_SAVE_HOST_COMMAND, WORKFLOW_LIFECYCLE_HOST_COMMAND, WorkflowHostExecutor, fixedAppEngineScope, dispatchAppChatDirectRoute, NativeBusinessComponentExecutor, DATA_REPORT_PUBLICATION_CONTRACTS, DataReportPublicationStore };
