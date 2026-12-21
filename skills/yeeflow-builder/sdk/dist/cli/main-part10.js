import "./main-part9.js";
import { contentHash, LocalResourceCatalog, bytesHash, decodeUatLayoutContext, decodeNumericReceipt, decodeStatusReceipt, validateReceipt, validateResult, native_data_report_generated_default, native_dashboard_generated_default, native_agent_copilot_generated_default, validateFixedAkAgentResources, validateFixedAkAgentInput, encodeValidatedAkAgentCandidate } from "./main-part1.js";
import { asJson3, same26, checkIdentity, checkDefinition, targetKey, connectionOf, currentAttempt, checkConnection, confirmedSubmission, document_library_create_generated_default, requireListTarget, fixRequest, interruptedSubmission, readPrivate, errorCode, LocalWriter, atomicReplace, readDefinitionChecks, completeNewFormRequiredFlags, createPrivateFile, privateDirectory, planDefinitionEvidence, plannedDefinition } from "./main-part6.js";
import { exact, text, sha256, requireValue, topologicalOrder, int64, deepFreeze, isNativeHost, matchesMcpEndpoint, validateAppWorkspace, validateAppIdentity, DOCUMENT_MCP_CONTRACT_HASHES, native_document_library_generated_default, DOCUMENT_SAMPLE_PATH, datePickerTimeZoneResource, notificationSamplePath, LIST_FORM_SECTION_SAMPLE, object, documentReadBody, nativeLayoutResources, parseMcpBody, validateDocumentMetadata, DocumentLibraryFacade, decodeDocumentList, decodeFieldLookupSources, decodeDocumentLayout, canonicalJson, DOCUMENT_LAYOUT_CARRIER_PATH, decodeUatView, decodeUatLayoutMetadataRead, contentDigest, prepareViewLayoutUpdate, decodeFormUpdateLayout, encodeDocument, ProtocolError, validateResourceContents, registeredTool, native_form_report_generated_default, normalizedScopes, FORM_REPORT_RESOURCE_REQUIREMENTS, scopeAllows, validateFormReportResources, assertJson, projectReportVariables, validateFormReportSource, prepareFormReport, prepareFormReportUpdate, validateOfflineFormReportCandidate, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, validateRealSourceFormReportResources, FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportDraftResources, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, validateFormReportStatusRepairResources, candidate, isDashboardSystemField, isActiveDataReportSourceField, dashboardStorageType, validateDashboardTableSource, validateDataReportGraphSource, dataReportGraphStorageType, dataReportCalculatedSourceType, prepareDataReport, prepareDataReportUpdate, validateOfflineDataReportCandidate, DASHBOARD_RESOURCE_REQUIREMENTS, validateDashboardResources, controlTreeEntries, dashboardResourceRequirements, dashboardControlTypes, dashboardStepTypes, dashboardCollectionStepTypes, prepareDashboardPage, prepareDashboardPageUpdate, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, dashboardActionSteps, dashboardOptionalControls, validateOfflineDashboardCandidate, AKAGENT_RESOURCE_REQUIREMENTS, prepareAkAgentCreate, prepareAkAgentUpdate, WORKFLOW_LIFECYCLE_TOOLS, pinnedTool, readJsonPointer, objectPlanId, decodeAppBaseline, validateAppBaseline, checkedAppExecutionInput, isMcpPermissionDenied, submittedAppIds } from "./main-part0.js";
import { cliReleaseRoot, currentCliResourceCatalog, createResourceSnapshot, restoreResourceSnapshot, captureAppPluginPublication, createCatalogSnapshot, native_bundle_generated_default, decodeListWorkflowDefinition, assertCliRelease, cliObjectPlanPublication, verifyCliPreparationResources, APP_EXECUTION_BINDING, appToolHash, appExecutionArguments, restoreCatalogSnapshot } from "./main-part3.js";
import { openCurrentResourceAuthority, captureCatalogLock, prepareNativeFormReportUpdate, prepareNativeRealSourceFormReport, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportStatusRepairContractHash, formReportSaveToolHash, REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_EXECUTION_BINDING, formReportNativeFactsHash, formReportExecutionArguments, realSourceFormReportFactsHash, anyFormReportExecutionArguments, isNativeFormReportDraftInput, formReportDraftExecutionArguments, prepareFormReportDraft, formReportDraftContractHash, validateFormReportDraftParent, formReportDraftSaveResponse, formReportSimulationResponse, dataReportScopes, dataReportResources, prepareDataReportParent, validateDataReportParent, prepareNativeDataReportUpdate, prepareNativeDashboardUpdate, native_workflow_generated_default, readNativeApprovalBaseline, readWorkflowResource } from "./main-part2.js";
import { captureListFieldDatePreparation } from "./main-part8.js";
import { DOCUMENT_CREATE_CONFIRMATION_HASH, validateDocumentCreateSubmission, basicListPlanHash, basicListRootStep, LocalStepStore, ListCoordinator } from "./main-part7.js";
import { listCreatePreflight, listFieldLookupReads, listCreateContinuation, standardListRootSnapshots, NativeAppAdapter, appWorkspace } from "./main-part9.js";


// dist/runtime/app-plan.js
var categories = ["Permissions", "Samples", "Publication", "Deployment", "Connection", "Runtime"];
function appExecutionPlanHash(input2, plan2) {
  return contentHash(asJson3({ input: input2, mode: plan2.mode, components: plan2.components }));
}
function validateAppExecutionPlan(input2, plan2) {
  exact(plan2, ["mode", "approval", "components"], [], "execution");
  exact(plan2.approval, ["reference", "planHash"], [], "approval");
  text(plan2.approval.reference, "approval.reference");
  sha256(plan2.approval.planHash);
  requireValue(plan2.mode === "LocalIntegration" && Array.isArray(plan2.components) && plan2.components.length > 0, "AppExecutionOutsideScope", "execution");
  requireValue(same26(plan2.components.map((c) => c.stepKey), input2.components.map((c) => c.stepKey)), "AppComponentPlanMismatch", "components");
  const runIds = /* @__PURE__ */ new Set();
  for (const c of plan2.components) {
    exact(c, ["stepKey", "dependencyStepKeys", "references", "manual"], ["child"], "component");
    text(c.stepKey, "stepKey");
    requireValue(Array.isArray(c.dependencyStepKeys) && Array.isArray(c.references) && Array.isArray(c.manual), "InvalidAppDependencies", c.stepKey);
    for (const key2 of c.dependencyStepKeys)
      text(key2, "dependency");
    const base3 = input2.components.find((b) => b.stepKey === c.stepKey);
    if (c.child) {
      exact(c.child, ["identity", "steps", "mode"], [], "child");
      checkIdentity(c.child.identity);
      requireValue(["Execute", "EvidenceOnly"].includes(c.child.mode) && c.child.identity.planRef === base3.childPlanRef && !runIds.has(c.child.identity.runId) && Array.isArray(c.child.steps) && c.child.steps.length > 0, "AppChildPlanMismatch", c.stepKey);
      runIds.add(c.child.identity.runId);
      const keys2 = /* @__PURE__ */ new Set();
      for (const s of c.child.steps) {
        exact(s, ["definition", "submittedSchemaHash"], [], "step");
        checkDefinition(s.definition);
        sha256(s.submittedSchemaHash);
        const target2 = s.definition.target;
        const appCreate = s.definition.objectKind === "AppRoot" && s.definition.operation === "Create";
        requireValue(input2.app && (appCreate || target2.applicationId === input2.app.applicationId) && (!("kind" in target2) || target2.workspaceId === input2.app.workspaceId && (!("appId" in target2) || target2.appId === input2.app.appId)) && !keys2.has(s.definition.stepKey), "AppChildOwnerMismatch", c.stepKey);
        keys2.add(s.definition.stepKey);
      }
      requireValue(c.child.steps.some((s) => s.definition.objectKind === base3.objectKind), "AppChildKindMismatch", c.stepKey);
      topologicalOrder([...keys2], c.child.steps.flatMap((s) => s.definition.dependencyStepKeys.map((dependency) => ({ node: s.definition.stepKey, dependency }))));
      if (base3.objectKind === "BasicList")
        for (const kind of ["BasicList", "Fields", "Form", "View", "FormDisplay"])
          requireValue(c.child.steps.some((s) => s.definition.objectKind === kind), "AppRequiredListBehaviorMissing", kind);
    }
    const refs = /* @__PURE__ */ new Set();
    for (const ref of c.references) {
      exact(ref, ["componentKey", "stepKey", "sourceSchemaHash", "expectedIds"], [], "reference");
      text(ref.stepKey, "reference.stepKey");
      sha256(ref.sourceSchemaHash);
      const source3 = plan2.components.find((s) => s.stepKey === ref.componentKey)?.child?.steps.find((s) => s.definition.stepKey === ref.stepKey);
      const key2 = ref.componentKey + ":" + ref.stepKey;
      requireValue(c.dependencyStepKeys.includes(ref.componentKey) && source3 && source3.submittedSchemaHash === ref.sourceSchemaHash && !refs.has(key2) && Array.isArray(ref.expectedIds) && ref.expectedIds.length > 0, "AppReferencePlanMismatch", key2);
      for (const id2 of ref.expectedIds)
        int64(id2);
      requireValue(new Set(ref.expectedIds).size === ref.expectedIds.length, "DuplicateAppReferenceId", key2);
      refs.add(key2);
    }
    const manualKeys = /* @__PURE__ */ new Set();
    for (const m of c.manual) {
      exact(m, ["key", "category"], [], "manual");
      text(m.key, "manual.key");
      requireValue(categories.includes(m.category) && !manualKeys.has(m.key), "InvalidAppManualRequirement", m.key);
      manualKeys.add(m.key);
    }
  }
  requireValue(plan2.approval.planHash === appExecutionPlanHash(input2, plan2), "AppApprovalHashMismatch", "planHash");
  const order = topologicalOrder(plan2.components.map((c) => c.stepKey), plan2.components.flatMap((c) => c.dependencyStepKeys.map((dependency) => ({ node: c.stepKey, dependency }))));
  const dependsOn2 = (key2, dependency) => plan2.components.find((c) => c.stepKey === key2).dependencyStepKeys.some((d) => d === dependency || dependsOn2(d, dependency));
  for (const [index, c] of plan2.components.entries())
    for (const other of plan2.components.slice(index + 1)) {
      const left = c.child, right = other.child;
      if (!left || !right)
        continue;
      const shared = left.steps.some((s) => right.steps.some((o) => targetKey({ identity: left.identity }, s) === targetKey({ identity: right.identity }, o)));
      requireValue(!shared || dependsOn2(c.stepKey, other.stepKey) || dependsOn2(other.stepKey, c.stepKey), "AppSharedTargetDependencyRequired", c.stepKey);
    }
  return order;
}
function validateAppManualAcknowledgements(input2, plan2, acknowledgements) {
  requireValue(Array.isArray(acknowledgements), "InvalidAppManualAcknowledgements", "manual");
  const keys2 = /* @__PURE__ */ new Set();
  for (const a of acknowledgements) {
    exact(a, ["componentKey", "key", "category", "planHash", "applicationId", "source", "status", "reference"], [], "acknowledgement");
    text(a.reference, "acknowledgement.reference");
    const requirement = plan2.components.find((c) => c.stepKey === a.componentKey)?.manual.find((m) => m.key === a.key), key2 = a.componentKey + ":" + a.key;
    requireValue(requirement?.category === a.category && a.planHash === plan2.approval.planHash && input2.app?.applicationId === a.applicationId && a.source === "LocalSimulation" && ["Acknowledged", "Unknown", "Failed", "Cancelled"].includes(a.status) && !keys2.has(key2), "AppManualBindingMismatch", key2);
    keys2.add(key2);
  }
}
function captureAppManualAcknowledgements(input2, plan2, acknowledgements) {
  const fixed = structuredClone(acknowledgements);
  validateAppManualAcknowledgements(input2, plan2, fixed);
  return deepFreeze(fixed);
}
function validateAppChildConnection(plan2, connection3) {
  for (const c of plan2.components)
    if (c.child)
      requireValue(same26(connectionOf(c.child.identity), connection3), "AppChildConnectionMismatch", c.stepKey);
}

// dist/runtime/app-coordinator.js
var nativeIssues = {
  BasicList: "AUTO-007",
  DocumentLibrary: "AUTO-010",
  WorkflowBundle: "AUTO-006",
  ListWorkflowBundle: "AUTO-006",
  Workflow: "AUTO-002",
  ScheduledWorkflow: "AUTO-011",
  FormReport: "AUTO-014",
  DataReport: "AUTO-016",
  DashboardPage: "AUTO-017",
  Agent: "AUTO-019",
  AIAgent: "AUTO-019",
  Copilot: "AUTO-019",
  Dashboard: "AUTO-017",
  Knowledge: "AUTO-022",
  CustomService: "AUTO-022",
  Portal: "AUTO-024"
};
var executableKinds = ["Fields", "View", "Form", "FormDisplay", "ListInfo", "Notification", "PublicForm"];
function executableStep(step) {
  if (executableKinds.includes(step.definition.objectKind))
    return true;
  const { objectKind, operation: operation4, target: target2 } = step.definition, request = currentAttempt(step).prepared?.request;
  if (!request || !same26(request.candidate.input.target, target2) || request.candidate.input.objectKind !== objectKind || request.candidate.input.operation !== operation4)
    return false;
  if (objectKind === "ListWorkflowBundle")
    return operation4 === "Update" || operation4 === "Create";
  if (operation4 !== "Update")
    return false;
  return ["AppRoot", "AppResource", "DocumentLibrary", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(objectKind) || objectKind === "Workflow" && "workflowType" in target2 && [2, 3].includes(target2.workflowType);
}
var AppCoordinator = class {
  store;
  connection;
  input;
  execution;
  advancing = false;
  order;
  constructor(store, connection3, input2, execution) {
    this.store = store;
    this.connection = connection3;
    checkConnection(connection3);
    exact(input2, ["planRef", "workspace", "components"], ["app"], "appPlan");
    text(input2.planRef, "planRef");
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "AppAdapterBindingMismatch", "connection");
    validateAppWorkspace(input2.workspace);
    requireValue(Array.isArray(input2.components), "InvalidAppComponents", "components");
    const keys2 = /* @__PURE__ */ new Set();
    for (const component of input2.components) {
      exact(component, ["stepKey", "objectKind", "childPlanRef"], [], "component");
      text(component.stepKey, "stepKey");
      text(component.objectKind, "objectKind");
      text(component.childPlanRef, "childPlanRef");
      requireValue(!keys2.has(component.stepKey), "DuplicateAppComponentStep", "stepKey");
      keys2.add(component.stepKey);
    }
    if (input2.app) {
      validateAppIdentity(input2.app);
      requireValue(input2.app.workspaceId === input2.workspace.workspaceId, "WrongAppWorkspace", "app");
    }
    this.input = deepFreeze(structuredClone(input2));
    this.connection = deepFreeze(structuredClone(connection3));
    this.order = execution ? validateAppExecutionPlan(this.input, execution) : [];
    if (execution) {
      validateAppChildConnection(execution, this.connection);
      this.execution = deepFreeze(structuredClone(execution));
    }
  }
  summary() {
    return {
      status: this.input.app ? "Ready" : "WaitingIdentity",
      app: this.input.app ?? null,
      components: this.input.components,
      nativeAppCreate: false,
      fullAppScheduling: false,
      blockedIssue: this.input.app ? null : "AUTO-008"
    };
  }
  async componentResult(stepKey, runId2, childStepKey, attempt) {
    requireValue(this.input.app, "AppIdentityUnconfirmed", "app");
    const component = this.input.components.find((c) => c.stepKey === stepKey);
    requireValue(component, "UnknownAppComponentStep", "stepKey");
    const child3 = this.execution?.components.find((c) => c.stepKey === stepKey)?.child;
    if (this.execution)
      requireValue(child3 && child3.identity.runId === runId2, "AppChildRunDrift", stepKey);
    const run = child3 ? await this.store.loadRetainedRun(runId2) : await this.store.loadRun(runId2);
    if (child3)
      this.checkChild(stepKey, child3, run);
    const step = run.steps.find((s) => s.definition.stepKey === childStepKey), state2 = step && currentAttempt(step);
    const submission = confirmedSubmission(run, childStepKey, attempt);
    requireValue(same26(connectionOf(run.identity), this.connection) && run.identity.planRef === component.childPlanRef && step && state2?.attempt === attempt && (step.definition.target.applicationId === this.input.app.applicationId || step.definition.objectKind === "AppRoot" && step.definition.operation === "Create" && same26(submission?.confirmedIds ?? [], [this.input.app.applicationId])) && (!("kind" in step.definition.target) || step.definition.target.workspaceId === this.input.app.workspaceId && (!("appId" in step.definition.target) || step.definition.target.appId === this.input.app.appId)) && step.definition.objectKind === component.objectKind, "AppComponentOwnerMismatch", "child");
    const componentId = step.definition.objectKind === "AppRoot" ? this.input.app.applicationId : "objectId" in step.definition.target ? step.definition.target.objectId : void 0;
    requireValue(submission && componentId && submission.confirmedIds.includes(componentId), "AppComponentReceiptUnconfirmed", "receipt");
    return deepFreeze({
      applicationId: this.input.app.applicationId,
      componentId,
      objectKind: component.objectKind,
      runId: runId2,
      planRef: run.identity.planRef,
      stepKey: childStepKey,
      attempt,
      actionRef: submission.actionRef,
      requestHash: submission.requestHash,
      proof: "OwnComponentReceiptConfirmed"
    });
  }
  plan() {
    requireValue(this.execution, "AppExecutionPlanMissing", "execution");
    return this.execution;
  }
  checkChild(key2, child3, run) {
    requireValue(same26(run.identity, child3.identity) && same26(run.steps.map((s) => s.definition), child3.steps.map((s) => s.definition)), "AppChildRunDrift", key2);
    for (const s of child3.steps) {
      const request = currentAttempt(run.steps.find((step) => step.definition.stepKey === s.definition.stepKey)).prepared?.request;
      if (request)
        requireValue(contentHash(asJson3(request.candidate.input.definition)) === s.submittedSchemaHash, "AppSubmittedSchemaDrift", s.definition.stepKey);
      if (s.definition.objectKind === "AppRoot") {
        const submission = confirmedSubmission(run, s.definition.stepKey);
        if (submission)
          requireValue(same26(submission.confirmedIds, [this.input.app.applicationId]), "AppChildOwnerMismatch", key2);
      }
    }
  }
  async runs(verifyRetained = true) {
    const runs = /* @__PURE__ */ new Map();
    for (const c of this.plan().components)
      if (c.child) {
        const run = verifyRetained ? await this.store.loadRetainedRun(c.child.identity.runId) : await this.store.loadRun(c.child.identity.runId);
        this.checkChild(c.stepKey, c.child, run);
        runs.set(c.stepKey, run);
      }
    return runs;
  }
  aggregate(runs, acknowledgements) {
    const plan2 = this.plan();
    const components = [];
    let next = null;
    for (const key2 of this.order) {
      const c = plan2.components.find((c2) => c2.stepKey === key2), run = runs.get(key2), kind = this.input.components.find((c2) => c2.stepKey === key2).objectKind;
      const submissions = new Map(run?.steps.map((s) => [s.definition.stepKey, confirmedSubmission(run, s.definition.stepKey)]) ?? []);
      const steps = run?.steps.map((s) => {
        const submission = submissions.get(s.definition.stepKey);
        let reference2 = null;
        if (submission) {
          const { sourceSchema: _schema, ...ref } = submission;
          reference2 = ref;
        }
        const attempts = s.attempts.map((a) => ({
          attempt: a.attempt,
          operationId: a.operationId,
          state: a.state,
          evidenceLevel: a.evidenceLevel,
          ...a.fileAction ? { actionRef: a.fileAction.actionRef } : {},
          ...a.prepared?.request ? { requestHash: a.prepared.request.requestHash } : {},
          ...a.result ? { result: a.result } : {},
          ...a.uncertainty ? { uncertainty: a.uncertainty } : {},
          ...a.noWrite ? { noWrite: a.noWrite } : {},
          ...a.pausedBy ? { pausedBy: a.pausedBy } : {}
        }));
        return { stepKey: s.definition.stepKey, attempts, submission: reference2 };
      }) ?? [];
      const manual = c.manual.map((m) => {
        const a = acknowledgements.find((a2) => a2.componentKey === key2 && a2.key === m.key);
        return { ...m, status: a?.status ?? "WaitingManual", ...a ? { reference: a.reference } : {} };
      });
      const unresolved2 = run?.steps.filter((s) => !submissions.get(s.definition.stepKey)) ?? [];
      const runnable = unresolved2.find((s) => {
        const state2 = currentAttempt(s).state;
        return (state2 === "Pending" || state2 === "Prepared") && executableStep(s) && s.definition.dependencyStepKeys.every((dep) => submissions.get(dep));
      });
      const states = unresolved2.map((s) => currentAttempt(s));
      const save = !this.input.app || !run ? "Blocked" : run.cancelled ? "Cancelled" : c.child?.mode === "Execute" && runnable ? "Ready" : states.some((a) => ["WaitingManual", "Submitting", "Succeeded"].includes(a.state)) ? "Unknown" : states.some((a) => a.result?.status === "Cancelled") ? "Cancelled" : states.some((a) => a.state === "Failed") ? "Failed" : unresolved2.length === 0 ? "Saved" : "Blocked";
      const blockedBy = c.dependencyStepKeys.filter((dep) => components.find((s) => s.stepKey === dep)?.status !== "Saved");
      const dependencyStates = blockedBy.map((dep) => components.find((s) => s.stepKey === dep).status);
      for (const ref of c.references) {
        const source3 = components.find((s) => s.stepKey === ref.componentKey)?.steps.find((s) => s.stepKey === ref.stepKey)?.submission;
        if (source3)
          requireValue(source3.sourceSchemaHash === ref.sourceSchemaHash && same26(source3.confirmedIds, ref.expectedIds), "AppReferenceDrift", ref.stepKey);
      }
      const status2 = save === "Unknown" || dependencyStates.includes("Unknown") || manual.some((m) => m.status === "Unknown") ? "Unknown" : save === "Cancelled" || manual.some((m) => m.status === "Cancelled") ? "Cancelled" : save === "Failed" || manual.some((m) => m.status === "Failed") ? "Failed" : save === "Blocked" ? "Blocked" : blockedBy.length ? dependencyStates.includes("WaitingManual") ? "WaitingManual" : "Blocked" : save === "Saved" && manual.some((m) => m.status !== "Acknowledged") ? "WaitingManual" : save;
      const issueId = !this.input.app ? "AUTO-008" : save === "Blocked" ? kind === "Workflow" && unresolved2.some((s) => "workflowType" in s.definition.target && s.definition.target.workflowType === 3) ? "AUTO-011" : nativeIssues[kind] ?? "AUTO-025" : null;
      components.push({ stepKey: key2, status: status2, save, steps, manual, blockedBy, issueId });
      if (status2 === "Ready" && !next && run && runnable) {
        next = { componentKey: key2, stepKey: runnable.definition.stepKey, attempt: currentAttempt(runnable).attempt, revision: run.revision };
      }
    }
    const statuses = components.map((c) => c.status);
    const status = next ? "Ready" : statuses.includes("Unknown") ? "Unknown" : statuses.includes("Cancelled") ? "Cancelled" : statuses.includes("Failed") ? "Failed" : components.some((c) => c.save === "Blocked") ? "Blocked" : statuses.includes("WaitingManual") ? "WaitingManual" : statuses.includes("Blocked") ? "Blocked" : statuses.every((s) => s === "Saved") ? "LocallyComplete" : "Ready";
    return deepFreeze({
      planRef: this.input.planRef,
      planHash: plan2.approval.planHash,
      status,
      components,
      next,
      proof: "LocalIntegrationOnly",
      nativeAppStatus: "Incomplete",
      automaticReadback: false,
      automaticReplay: false
    });
  }
  async capturedSummary(acknowledgements) {
    return this.aggregate(await this.runs(), acknowledgements);
  }
  async executionSummary(acknowledgements = []) {
    const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
    return this.capturedSummary(fixed);
  }
  /** One unfinished child step, using the very same domain handler as an independent operation. */
  async advance(handler, acknowledgements = []) {
    requireValue(!this.advancing, "AppCoordinatorBusy", "advance");
    this.advancing = true;
    try {
      const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
      const runs = await this.runs(), receipt = this.aggregate(runs, fixed), next = receipt.next;
      requireValue(next, "AppExecutionPaused", receipt.status);
      const run = runs.get(next.componentKey), step = run.steps.find((s) => s.definition.stepKey === next.stepKey);
      const component = this.plan().components.find((c) => c.stepKey === next.componentKey);
      const references = component.references.map((ref) => confirmedSubmission(runs.get(ref.componentKey), ref.stepKey));
      const submittedSchemaHash = component.child.steps.find((s) => s.definition.stepKey === next.stepKey).submittedSchemaHash;
      await handler(deepFreeze({
        componentKey: next.componentKey,
        identity: run.identity,
        revision: run.revision,
        step: step.definition,
        attempt: next.attempt,
        references,
        submittedSchemaHash,
        mode: "LocalIntegration"
      }));
      return await this.capturedSummary(fixed);
    } finally {
      this.advancing = false;
    }
  }
  /** Original retained packages/actions and original Store recovery; never creates or resends a child. */
  async resume(acknowledgements = []) {
    requireValue(!this.advancing, "AppCoordinatorBusy", "resume");
    this.advancing = true;
    try {
      const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
      const runs = await this.runs(false);
      const failures = [];
      for (const run of runs.values())
        try {
          await this.store.resume(run.identity, run.revision);
        } catch (error2) {
          failures.push(error2);
        }
      if (failures.length)
        throw failures[0];
      return await this.capturedSummary(fixed);
    } finally {
      this.advancing = false;
    }
  }
};

// dist/runtime/native-document-library.js
var childOperations = { Fields: "Create", View: "Update", Form: "Update", Notification: "Create" };
function bindingFor(kind, operation4, { host, environment }, published) {
  const unit = { DocumentLibrary: "info", Fields: "fields", View: "view", Form: "form", Notification: "notification" }[kind];
  const toolName = kind === "DocumentLibrary" ? "appbuilder_list_write" : kind === "Fields" ? "appbuilder_list_fields_write" : "appbuilder_list_object_write";
  return deepFreeze({
    host,
    environment,
    objectId: "document." + unit,
    operation: operation4.toLowerCase(),
    toolName,
    contractHash: sha256(published ? DOCUMENT_MCP_CONTRACT_HASHES[toolName] : native_document_library_generated_default.tools[toolName].declarationHash),
    adapterBinding: native_document_library_generated_default.adapterBinding
  });
}
function operationFor(input2) {
  if (input2.kind !== "DocumentLibrary")
    return native_document_library_generated_default.operations[input2.kind];
  if (input2.operation === "Update")
    return native_document_library_generated_default.updateOperation;
  return input2.initializeSystemFields === true ? document_library_create_generated_default.createOperation : native_document_library_generated_default.createOperation;
}
async function currentDocumentSnapshotSource(publication2, signal) {
  const agentType = "DocmentLibraryPlanAgent";
  const bundle = publication2.components.resources.bundles.find((item) => item.agentType === agentType);
  requireValue(bundle, "DocumentAgentProfileUnavailable", "release");
  const profileRoot = cliReleaseRoot(publication2), catalog = currentCliResourceCatalog(publication2);
  const snapshot = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
  requireValue(same26(snapshot.ref.profile, bundle.profile), "ReleaseSnapshotMismatch", "profile");
  return { ref: snapshot.ref, releaseDirectory: catalog.releaseDirectory, profileRoot };
}
var NativeDocumentLibraryAdapter = class {
  logger;
  dateContext;
  publication;
  identity;
  constructor(identity2, logger, dateContext, publication2) {
    this.logger = logger;
    this.dateContext = dateContext;
    this.publication = publication2;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && matchesMcpEndpoint(identity2), "DocumentAdapterBindingMismatch", "identity");
    if (publication2)
      cliReleaseRoot(publication2);
    this.identity = deepFreeze(structuredClone(identity2));
  }
  publishedOperation(kind, operation4) {
    if (operation4 !== "Create" && operation4 !== "Update" || kind !== "DocumentLibrary" && childOperations[kind] !== operation4)
      return false;
    const binding = bindingFor(kind, operation4, this.identity, true);
    const actionId = kind === "DocumentLibrary" ? `DocumentLibrary/${operation4}` : `DocumentLibrary/${kind}/${operation4}`;
    return this.publication?.environment === this.identity.environment && this.publication.host === this.identity.host && this.publication.endpoint === this.identity.endpoint && this.publication.contractHashes.includes(binding.contractHash) && this.publication.hostActions?.some((action) => action.id === actionId && action.toolName === binding.toolName) === true;
  }
  capabilities() {
    return deepFreeze({
      object: "Type16 Document Library",
      nativeCreate: true,
      createOptIn: "initializeSystemFields=true",
      nativeDefaults: "server creates system fields when Fields omitted",
      definitionUpdate: "Title/Description/IsVerRecord/HasComment/LayoutView",
      fields: "own-context complete shared FieldIntent additions",
      layoutUpdate: "complete-native-carrier Title; compatible non-default Form content; default View columns/static Filter/settings/row colors",
      notification: "disabled ordinary Create, own confirmed fields",
      formTemplateCreate: false,
      displayBindingNative: false,
      workflow: false,
      fileTools: ["lists_library_file_add", "lists_library_file_content_get"],
      fileBusinessImplemented: false,
      publicForm: false,
      permissions: false,
      publication: false,
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      ...this.publication ? {
        nativeCreate: this.publishedOperation("DocumentLibrary", "Create"),
        nativeUpdate: this.publishedOperation("DocumentLibrary", "Update"),
        fields: this.publishedOperation("Fields", "Create"),
        layoutUpdate: this.publishedOperation("View", "Update") || this.publishedOperation("Form", "Update"),
        viewUpdate: this.publishedOperation("View", "Update"),
        formUpdate: this.publishedOperation("Form", "Update"),
        notification: this.publishedOperation("Notification", "Create"),
        workflow: false
      } : {}
    });
  }
  async resources(sources, input2, reads, dateDefaults, signal) {
    signal?.throwIfAborted();
    requireValue(sources.length === 1 && sources[0].ref.agentType === "DocmentLibraryPlanAgent", "SnapshotBindingMismatch", "sources");
    const source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot, signal);
    const catalog = new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: snapshot.ref.release });
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const { allowedScopes } = await snapshot.resolveInstruction(signal);
    signal?.throwIfAborted();
    const paths = [DOCUMENT_SAMPLE_PATH];
    if (dateDefaults.timeZone !== void 0)
      paths.push(datePickerTimeZoneResource);
    if (input2.kind === "Fields")
      for (const type3 of new Set(input2.additions.map((field) => field.type))) {
        requireValue(typeof type3 === "string" && /^[a-z][a-z0-9_-]*$/.test(type3), "DocumentFieldTypeInvalid", "additions.type");
        paths.push("samples/datalist/field/" + type3 + "/default.json", "schemas/datalist/field/" + type3 + "/schema.json");
      }
    if (input2.kind === "Notification")
      paths.push(notificationSamplePath(input2.input.triggerType ?? 1), "schemas/datalist/notification/schema.json");
    if ("content" in input2 && "contentControlId" in input2.content)
      paths.push(LIST_FORM_SECTION_SAMPLE);
    if ("content" in input2)
      paths.push("schemas/datalist/form/schema.json");
    if ("layoutChange" in input2) {
      const layout = object(documentReadBody(reads.child).Layout, "Layout");
      requireValue(Number.isInteger(layout.Type), "DocumentLayoutIncomplete", "Type");
      paths.push(nativeLayoutResources(Number(layout.Type)).schema);
    }
    if ("filter" in input2) {
      const layout = object(documentReadBody(reads.child).Layout, "Layout");
      requireValue(Number.isInteger(layout.Type), "DocumentFilterLayoutIncomplete", "Type");
      paths.push("schemas/data-filter/schema.json", nativeLayoutResources(Number(layout.Type)).schema);
    }
    const resources = [];
    for (const path of new Set(paths)) {
      const scopes = path === LIST_FORM_SECTION_SAMPLE ? ["dashboard/layout"] : path === datePickerTimeZoneResource ? ["timezone"] : allowedScopes;
      const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, scopes, signal);
      resources.push({ relativePath, content, contentHash: contentHash2, kind });
    }
    return resources;
  }
  verifyReads(input2, reads, resources) {
    const create = input2.kind === "DocumentLibrary" && input2.operation === "Create";
    const layoutChange = input2.kind === "View" && "layoutChange" in input2;
    exact(reads, create ? ["contract", "discovery"] : input2.kind === "DocumentLibrary" ? ["contract", "metadata", "list"] : ["contract", "metadata", ...["View", "Form"].includes(input2.kind) ? ["child"] : []], input2.kind === "DocumentLibrary" && input2.operation === "Update" ? ["objects"] : input2.kind === "Fields" ? ["lookupSources"] : layoutChange ? ["objects", "views"] : [], "reads");
    const contract3 = object(parseMcpBody(reads.contract), "contract");
    const expectedOperation = operationFor(input2);
    requireValue(contract3.Target === expectedOperation.Target && contract3.Mode === expectedOperation.Mode, "DocumentOperationContractMismatch", "contract");
    if (create) {
      const b = object(parseMcpBody(reads.discovery), "discovery");
      requireValue(b.Status === 0 && Array.isArray(b.Data) && !b.Data.some((v) => String(object(v, "component").Name).trim().toLowerCase() === input2.title.trim().toLowerCase()), "DedicatedDocumentAlreadyExists", "discovery");
      return null;
    }
    const m = validateDocumentMetadata(documentReadBody(reads.metadata), input2.target, resources);
    requireValue(!m.ReadOnly, "DocumentReadOnly", "metadata");
    if (input2.kind === "DocumentLibrary")
      requireValue(documentReadBody(reads.list).AppID === m.AppId, "DocumentNativeScopeMismatch", "AppID");
    return m;
  }
  async build(store, input2, reads, resources, dependencies, dateDefaults, signal) {
    signal?.throwIfAborted();
    const metadata2 = this.verifyReads(input2, reads, resources), facade = new DocumentLibraryFacade();
    if (input2.kind === "DocumentLibrary") {
      if (input2.operation === "Create")
        return facade.create({ target: input2.target, title: input2.title, description: input2.description, resources });
      let formIds;
      if (input2.patch.LayoutView !== void 0) {
        requireValue(reads.objects !== void 0, "DocumentFormIndexMissing", "reads.objects");
        const index = object(documentReadBody(reads.objects), "objects");
        requireValue(Array.isArray(index.Items), "DocumentFormIndexMissing", "Items");
        formIds = index.Items.filter((v) => object(v, "object").Kind === "Form").map((v) => int64(object(v, "form").ObjectID));
      }
      return facade.update({
        target: input2.target,
        baseline: decodeDocumentList(reads.list, input2.target),
        patch: input2.patch,
        resources,
        ...formIds === void 0 ? {} : { formIds }
      });
    }
    if (input2.kind === "Fields") {
      const definitions = metadata2.Fields.map((c) => c.Definition);
      return facade.fields({
        target: input2.target,
        baseline: { definitions, contentHash: contentHash(definitions) },
        additions: input2.additions,
        approved: input2.approved,
        resources,
        ...dateDefaults
      }, metadata2, decodeFieldLookupSources(reads.lookupSources ?? [])).candidate;
    }
    if ("filter" in input2 && !input2.fieldSource) {
      const wire = decodeDocumentLayout(reads.child, input2.target, "View"), content = canonicalJson(asJson3(wire));
      resources = [...resources, { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: "Default" }];
      return facade.viewFilter(input2.target, decodeUatView(wire, input2.target).definition, { listId: input2.target.listId, fields: [], definitionProof: "HardValidatedFixedRequest" }, input2.filter, metadata2, resources).candidate;
    }
    if (input2.kind === "View" && "layoutChange" in input2) {
      requireValue(reads.objects !== void 0 && Array.isArray(reads.views), "DocumentLayoutContextMissing", "objects/views");
      const wire = decodeDocumentLayout(reads.child, input2.target, "View");
      const decoded = decodeUatView(wire, input2.target);
      const layouts = [decoded, ...reads.views.map((response3) => {
        const body = documentReadBody(response3), raw2 = object(body.Layout, "Layout");
        requireValue(typeof raw2.LayoutID === "string" && raw2.LayoutID !== input2.target.objectId, "DocumentLayoutContextIncomplete", "views");
        const neighborTarget = { ...input2.target, objectId: int64(raw2.LayoutID) };
        return decodeUatView(decodeDocumentLayout(response3, neighborTarget, "View"), neighborTarget);
      })];
      const index = documentReadBody(reads.objects);
      const decodedMetadata = decodeUatLayoutMetadataRead(documentReadBody(reads.metadata), { applicationId: input2.target.applicationId, listId: input2.target.listId, listType: 16 });
      const context2 = decodeUatLayoutContext(input2.target, decodedMetadata.definitions, index, layouts);
      const change = {
        target: input2.target,
        baseline: decoded.definition,
        baselineEvidence: { source: "McpRead", complete: true, contentHash: sha256(contentDigest(canonicalJson(decoded.definition))) },
        context: context2,
        change: input2.layoutChange
      };
      const prepared2 = prepareViewLayoutUpdate(change, resources);
      const content = canonicalJson(asJson3(wire));
      const withCarrier = { ...prepared2, input: { ...prepared2.input, resources: [
        ...prepared2.input.resources,
        { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: "Default" }
      ] } };
      return withCarrier;
    }
    if ("fieldSource" in input2 && input2.fieldSource) {
      exact(input2.fieldSource, ["stepKey", "attempt"], [], "fieldSource");
      requireValue(dependencies.includes(input2.fieldSource.stepKey), "DocumentFieldDependencyMissing", "fieldSource");
      const ids = input2.kind === "Notification" ? input2.input.scope?.fieldIds : input2.fieldIds;
      requireValue(Array.isArray(ids) && new Set(ids).size === ids.length, "DocumentFieldContextMissing", "fieldIds");
      const fields = [];
      for (const id2 of ids) {
        signal?.throwIfAborted();
        fields.push(await this.confirmedField(store, input2.fieldSource.stepKey, input2.fieldSource.attempt, id2, signal));
        signal?.throwIfAborted();
      }
      if (input2.kind === "Notification")
        return facade.notification({ ...input2.input, target: input2.target, fields, resources }, metadata2).candidate;
      const wire = decodeDocumentLayout(reads.child, input2.target, input2.kind);
      const content = canonicalJson(asJson3(wire));
      resources = [...resources, { relativePath: DOCUMENT_LAYOUT_CARRIER_PATH, content, contentHash: bytesHash(content), kind: "Default" }];
      if (input2.kind === "View") {
        const baseline = decodeUatView(wire, input2.target).definition;
        const context2 = { listId: input2.target.listId, fields, definitionProof: "HardValidatedFixedRequest" };
        return "filter" in input2 ? facade.viewFilter(input2.target, baseline, context2, input2.filter, metadata2, resources).candidate : facade.viewColumns(input2.target, baseline, context2, input2.columns, metadata2, resources);
      }
      const decoded = decodeFormUpdateLayout(wire, input2.target);
      exact(input2.content, "definition" in input2.content ? ["definition", "changedPaths"] : ["contentControlId", "controlIds"], [], "content");
      return "definition" in input2.content ? facade.formUpdate(input2.target, decoded.definition, input2.content.definition, fields, input2.content.changedPaths, metadata2, resources) : facade.formInsertion({ target: input2.target, baseline: decoded.definition, fields, resources, ...input2.content }, metadata2).candidate;
    }
    requireValue("title" in input2 && (input2.kind === "View" || input2.kind === "Form"), "DocumentPreparationIncomplete", "input");
    return facade.layoutTitle(input2.target, input2.kind, decodeDocumentLayout(reads.child, input2.target, input2.kind), input2.title, metadata2, resources);
  }
  async prepare(store, revision, stepKey, attempt, input2, reads, sources, signal) {
    signal?.throwIfAborted();
    input2 = deepFreeze(structuredClone(input2));
    reads = deepFreeze(structuredClone(reads));
    sources = deepFreeze(structuredClone(sources));
    if (this.publication) {
      requireValue(this.publishedOperation(input2.kind, input2.operation), "DocumentReleaseScopeUnavailable", "documentInput");
      if (input2.kind === "DocumentLibrary" && input2.operation === "Create")
        requireValue(input2.initializeSystemFields === true, "DocumentSafeCreateUnconfirmed", "initializeSystemFields");
    }
    exact(input2, ["kind", "operation", "target", ...input2.kind === "DocumentLibrary" ? input2.operation === "Create" ? ["title", "description"] : ["patch"] : input2.kind === "Fields" ? ["additions", "approved"] : input2.kind === "Notification" ? ["input", "fieldSource"] : "layoutChange" in input2 ? ["layoutChange"] : "filter" in input2 ? input2.fieldSource ? ["fieldSource", "fieldIds", "filter"] : ["filter"] : "fieldSource" in input2 ? ["fieldSource", "fieldIds", input2.kind === "Form" ? "content" : "columns"] : ["title"]], input2.kind === "DocumentLibrary" && input2.operation === "Create" ? ["initializeSystemFields"] : [], "documentInput");
    if ("initializeSystemFields" in input2)
      requireValue(input2.initializeSystemFields === true, "DocumentSafeCreateUnconfirmed", "initializeSystemFields");
    const started = performance.now();
    this.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", phase: "prepare", details: { objectKind: input2.kind } });
    try {
      const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey);
      signal?.throwIfAborted();
      requireValue(same26(run.identity, this.identity) && run.revision === revision && step && same26(requireListTarget(step.definition.target), input2.target) && step.definition.objectKind === input2.kind && step.definition.operation === input2.operation, "DocumentStepBindingMismatch", "step");
      const dateDefaults = input2.kind === "Fields" ? captureListFieldDatePreparation(input2.additions, this.dateContext) : {};
      const resources = await this.resources(sources, input2, reads, dateDefaults, signal);
      signal?.throwIfAborted();
      let built = await this.build(store, input2, reads, resources, step.definition.dependencyStepKeys, dateDefaults, signal);
      signal?.throwIfAborted();
      if (built.input.baseline)
        built = { ...built, baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(built.input.baseline)) } };
      const args = encodeDocument(built), binding = bindingFor(input2.kind, input2.operation, this.identity, this.publication !== void 0);
      const boundRun = currentAttempt(step).readAction ? run : (await store.bindDocumentReads(this.identity, revision, stepKey, attempt, binding, sources, signal)).run;
      signal?.throwIfAborted();
      const context2 = canonicalJson(asJson3({
        input: input2,
        reads,
        ...dateDefaults.currentTime === void 0 ? {} : { dateDefaults },
        ...input2.kind === "DocumentLibrary" && input2.operation === "Create" && input2.initializeSystemFields === true ? { createConfirmationHash: DOCUMENT_CREATE_CONFIRMATION_HASH } : {}
      }));
      built = { ...built, input: { ...built.input, resources: [
        ...built.input.resources,
        { relativePath: "defaults/datalist/document/fixed-read.json", content: context2, contentHash: bytesHash(context2), kind: "Default" }
      ] } };
      const request = fixRequest({
        candidate: built,
        binding,
        arguments: args,
        resourceSnapshotHash: contentHash(asJson3(sources.map((s) => s.ref.snapshotHash))),
        validation: {
          candidateHash: contentHash(asJson3(built)),
          encodedArgumentsHash: contentHash(args),
          schemaHash: contentHash(asJson3(operationFor(input2).InputSchema)),
          policy: "ProductChangeScopedCompatibility",
          checkedPaths: built.input.changedPaths
        }
      });
      const saved = await store.prepareRequest(this.identity, boundRun.revision, stepKey, attempt, request, sources, signal);
      signal?.throwIfAborted();
      this.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", phase: "prepare", status: "HardValidated", details: {
        durationMs: performance.now() - started,
        objectKind: input2.kind,
        modelCalls: 0,
        toolCalls: 0,
        payloadRemoved: 0
      } });
      return { run: saved, fixedRequest: request, nativeCreate: input2.kind === "DocumentLibrary" && input2.operation === "Create" && input2.initializeSystemFields === true };
    } catch (error2) {
      this.logger?.log({ level: signal?.aborted ? "INFO" : "ERROR", event: "stage.finished", component: "Runtime", phase: "prepare", status: signal?.aborted ? "Cancelled" : "Failed", details: {
        durationMs: performance.now() - started,
        errorCode: signal?.aborted ? "DocumentPreparationCancelled" : error2 instanceof ProtocolError ? error2.code : "DocumentPreparationFailed"
      } });
      throw error2;
    }
  }
  async fixed(store, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
    signal?.throwIfAborted();
    requireValue(same26(run.identity, this.identity) && current?.attempt === attempt && step && request && request.binding.adapterBinding === native_document_library_generated_default.adapterBinding && same26(request.candidate.input.target, requireListTarget(step.definition.target)) && same26(request.arguments, encodeDocument(request.candidate)), "DocumentMissingFixedRequest", "request");
    if (this.publication) {
      const input2 = request.candidate.input;
      requireValue((input2.objectKind === "DocumentLibrary" || input2.objectKind === "Fields" || input2.objectKind === "View" || input2.objectKind === "Form" || input2.objectKind === "Notification") && (input2.operation === "Create" || input2.operation === "Update") && this.publishedOperation(input2.objectKind, input2.operation) && same26(request.binding, bindingFor(input2.objectKind, input2.operation, this.identity, true)), "DocumentReleaseScopeUnavailable", "request.binding");
    }
    const context2 = request.candidate.input.resources.filter((r) => r.relativePath === "defaults/datalist/document/fixed-read.json");
    validateResourceContents(request.candidate.input.resources);
    requireValue(context2.length === 1 && current.readAction, "DocumentReadPreparationBindingMismatch", "context");
    const retained3 = object(JSON.parse(context2[0].content), "context");
    if (this.publication)
      requireValue(retained3.input !== void 0 && retained3.reads !== void 0, "DocumentReadPreparationBindingMismatch", "input/reads");
    if (retained3.input !== void 0) {
      const input2 = retained3.input;
      requireValue(same26(input2.target, step.definition.target) && input2.kind === step.definition.objectKind && input2.operation === step.definition.operation && retained3.reads !== void 0, "DocumentReadPreparationBindingMismatch", "input/reads");
      const resources = request.candidate.input.resources.filter((r) => !["defaults/datalist/document/fixed-read.json", DOCUMENT_LAYOUT_CARRIER_PATH].includes(r.relativePath));
      const expected = await this.build(store, input2, retained3.reads, resources, step.definition.dependencyStepKeys, retained3.dateDefaults ?? {}, signal);
      signal?.throwIfAborted();
      requireValue(same26(expected.input.definition, request.candidate.input.definition) && same26(expected.input.baseline ?? null, request.candidate.input.baseline ?? null) && same26(expected.input.changedPaths, request.candidate.input.changedPaths) && same26(expected.input.references, request.candidate.input.references), "DocumentReconstructionMismatch", "candidate");
    }
    return { run, step, current, request };
  }
  async restorePrepared(store, revision, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal);
    signal?.throwIfAborted();
    const fixed = await this.fixed(store, stepKey, attempt, signal);
    signal?.throwIfAborted();
    requireValue(fixed.run.revision === revision, "RevisionConflict", "revision");
    return deepFreeze(structuredClone(fixed.request));
  }
  async verifyCreate(store, revision, stepKey, attempt, reads, signal) {
    const fixed = await this.fixed(store, stepKey, attempt, signal), input2 = fixed.request.candidate.input;
    const receipt = fixed.current.result?.receipt;
    requireValue(fixed.run.revision === revision && input2.objectKind === "DocumentLibrary" && input2.operation === "Create" && fixed.current.state === "Succeeded" && receipt?.kind === "McpList" && receipt.Kind === "List" && receipt.ListId === input2.target.listId && same26(receipt.ObjectIds, [input2.target.listId]), "DocumentCreateNotReceiptConfirmed", "run");
    const { applicationId, listId } = input2.target;
    const args = { applicationId, listId };
    const library = { receipt, readVerified: reads !== void 0 };
    if (!reads)
      return { status: "NeedsReads", library, calls: [
        { toolName: "appbuilder_list_metadata_get", arguments: args },
        { toolName: "appbuilder_list_objects_list", arguments: args }
      ], remoteWrite: false };
    exact(reads, ["metadata", "objects"], ["view"], "documentReadback");
    const metadata2 = documentReadBody(reads.metadata);
    decodeUatLayoutMetadataRead(metadata2, { ...args, listType: 16 });
    requireValue(metadata2.Title === input2.definition.Title, "DocumentReadbackTitleMismatch", "metadata/Title");
    const index = documentReadBody(reads.objects);
    requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "DocumentReadbackIndexIncomplete", "objects/Items");
    const defaults = index.Items.map((item) => object(item, "objects/Items")).filter((item) => item.Kind === "View" && item.IsDefault === true);
    if (!defaults.length)
      return { status: "Partial", library, missing: ["DefaultView"], remoteWrite: false };
    requireValue(defaults.length === 1, "DocumentReadbackDefaultViewAmbiguous", "objects/Items");
    const objectId = int64(defaults[0].ObjectID);
    const view = { ...args, objectId, kind: "View" };
    if (!reads.view)
      return {
        status: "NeedsReads",
        library,
        calls: [{ toolName: "appbuilder_list_object_get", arguments: view }],
        remoteWrite: false
      };
    const saved = decodeUatView(documentReadBody(reads.view).Layout, { ...input2.target, objectId }).definition;
    requireValue(saved.IsDefault === true, "DocumentReadbackDefaultViewMismatch", "view/IsDefault");
    const actualUrl = saved.Ext1 == null ? null : object(saved.Ext1, "view/Ext1").Url ?? null;
    if (actualUrl !== "default")
      return {
        status: "Partial",
        library,
        missing: ["DefaultViewUrl"],
        defaultView: { objectId, actualUrl, expectedUrl: "default" },
        remoteWrite: false
      };
    const viewStep = fixed.run.steps.find((step) => step.definition.objectKind === "View" && same26(step.definition.target, { ...input2.target, objectId }));
    const viewResult = viewStep && currentAttempt(viewStep).result;
    const viewReceipt = viewResult?.status === "Succeeded" && viewResult.receipt?.kind === "McpList" && viewResult.receipt.Kind === "View" && viewResult.receipt.ListId === listId && same26(viewResult.receipt.ObjectIds, [objectId]) ? viewResult.receipt : null;
    return { status: "ReadVerified", library, defaultView: { objectId, title: saved.Title, receipt: viewReceipt, readVerified: true }, remoteWrite: false };
  }
  async submitHandoff(store, revision, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    const fixed = await this.fixed(store, stepKey, attempt, signal);
    signal?.throwIfAborted();
    if (fixed.step.definition.objectKind === "DocumentLibrary" && fixed.step.definition.operation === "Create")
      validateDocumentCreateSubmission(fixed.request);
    const result = await store.fileHandoff(this.identity, revision, stepKey, attempt, "Submit", fixed.request.binding, connectionOf(this.identity), signal);
    signal?.throwIfAborted();
    return result;
  }
  async dispatchGate(store, revision, action, signal) {
    signal?.throwIfAborted();
    const fixed = await this.fixed(store, action.stepKey, action.attempt, signal);
    signal?.throwIfAborted();
    requireValue(action.kind === "Submit" && same26(action.identity, this.identity) && same26(action.binding, fixed.request.binding), "DocumentActionBindingMismatch", "action");
    if (fixed.step.definition.objectKind === "DocumentLibrary" && fixed.step.definition.operation === "Create")
      validateDocumentCreateSubmission(fixed.request);
    const claim = await store.claimNativeDispatch(this.identity, revision, action, signal);
    signal?.throwIfAborted();
    return { ...claim, call: {
      action,
      toolName: action.binding.toolName,
      registeredToolName: registeredTool(action.binding.toolName),
      declarationHash: action.binding.contractHash,
      arguments: claim.request.arguments
    }, dispatch: "native-host-once", authorization: "required-at-host" };
  }
  async submitApprovedCreate(store, revision, stepKey, attempt, host, signal) {
    const request = await this.restorePrepared(store, revision, stepKey, attempt, signal);
    const input2 = request.candidate.input;
    requireValue(input2.objectKind === "DocumentLibrary" && input2.operation === "Create", "DocumentCreateAuthorizationOutsideScope", "operation");
    validateDocumentCreateSubmission(request);
    const authorization = deepFreeze({
      identity: this.identity,
      stepKey,
      attempt,
      target: input2.target,
      requestHash: request.requestHash,
      declarationHash: request.binding.contractHash
    });
    let entered = false;
    const result = await host.withAuthorizedDocumentCreate(authorization, async (access2) => {
      requireValue(!entered, "DocumentCreateAuthorizationReentered", "authorization");
      entered = true;
      requireValue(same26(access2.authorization, authorization), "DocumentCreateAuthorizationMismatch", "authorization");
      requireValue(access2.permissionPreflight !== "Denied", "DocumentCreatePermissionDenied", "authorization");
      requireValue(access2.permissionPreflight === "Allowed" || access2.permissionPreflight === "Unavailable", "InvalidDocumentCreatePreflight", "authorization");
      const handoff2 = await this.submitHandoff(store, revision, stepKey, attempt, signal);
      const claim = await this.dispatchGate(store, handoff2.run.revision, handoff2.action, signal);
      requireValue(claim.request.requestHash === authorization.requestHash && claim.call.registeredToolName === registeredTool("appbuilder_list_write"), "DocumentCreateAuthorizationMismatch", "claim");
      let response3;
      try {
        signal?.throwIfAborted();
        response3 = structuredClone(await access2.create(deepFreeze({ registeredToolName: claim.call.registeredToolName, arguments: claim.request.arguments }), signal));
        asJson3(response3);
      } catch {
        response3 = { isError: true };
      }
      const accepted = await this.acceptResponse(store, claim.run.revision, handoff2.action, response3);
      return { ...accepted, action: handoff2.action, automaticReplay: false };
    }, signal);
    requireValue(entered, "DocumentCreateAuthorizationUnavailable", "host");
    return result;
  }
  async acceptResponse(store, revision, action, response3) {
    const fixed = await this.fixed(store, action.stepKey, action.attempt);
    requireValue(action.kind === "Submit" && same26(action.identity, this.identity) && same26(action.binding, fixed.request.binding), "DocumentActionBindingMismatch", "action");
    const input2 = fixed.request.candidate.input, target2 = requireListTarget(input2.target), kind = input2.objectKind === "DocumentLibrary" ? "List" : input2.objectKind;
    const ids = input2.objectKind === "Fields" ? input2.definition.Upserts.map((f) => f.FieldID) : [target2.objectId];
    let result, body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      const expected = { Kind: kind, ListId: target2.listId, ObjectIds: ids };
      result = fixed.request.binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[fixed.request.binding.toolName] ? decodeNumericReceipt(body, "List", { success: 0, failed: [] }, expected, response3.isError === true) : decodeStatusReceipt(body, expected, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidDocumentMcpContent");
    }
    if (result.status !== "Succeeded") {
      try {
        const receipt = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(receipt);
        const observed = receipt;
        if (observed.Kind === kind && observed.ListId === input2.target.listId && observed.ObjectIds.every((id2) => ids.includes(id2)))
          result = validateResult({ ...result, partialReceipts: [observed] });
      } catch {
      }
    }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    this.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "receipt",
      status: result.status,
      context: { requestId: action.operationId, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey: action.stepKey, attempt: action.attempt, actionRef: action.actionRef },
      details: { toolName: action.binding.toolName, actualStatus: result.actualStatus ?? null, automaticReadback: false, automaticReplay: false }
    });
    return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
  }
  async confirmedField(store, stepKey, attempt, id2, signal) {
    const fixed = await this.fixed(store, stepKey, attempt, signal), input2 = fixed.request.candidate.input, result = fixed.current.result;
    signal?.throwIfAborted();
    requireValue(input2.objectKind === "Fields" && fixed.current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "Fields" && result.receipt.ListId === input2.target.listId && same26(result.receipt.ObjectIds, input2.definition.Upserts.map((f) => f.FieldID)), "DocumentFieldNotReceiptConfirmed", "result");
    const fields = input2.definition.Upserts.filter((f) => f.FieldID === id2);
    requireValue(fields.length === 1, "DocumentFieldReferenceMissing", "fieldId");
    return deepFreeze({
      field: structuredClone(fields[0]),
      proof: "WriteAcknowledged",
      definitionProof: "HardValidatedFixedRequest",
      isFilterMapping: "unavailable",
      actionRef: fixed.current.fileAction.actionRef,
      runId: fixed.run.identity.runId
    });
  }
};

// dist/runtime/native-form-report.js
import { performance as performance10 } from "node:perf_hooks";
import { randomUUID as randomUUID10 } from "node:crypto";
deepFreeze(native_form_report_generated_default);
function formReportScopes(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes) && allowedScopes.every((s) => typeof s === "string"), "ReportAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const [path] of FORM_REPORT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
function validateFixedFormReportResources(resources) {
  validateFormReportResources(resources);
}
async function formReportResources(resourceCatalog, allowedScopes, signal) {
  const scopes = formReportScopes(allowedScopes, signal), source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
  const resources = [];
  for (const [path, kind] of FORM_REPORT_RESOURCE_REQUIREMENTS) {
    const document = await source3.read(path, scopes, signal);
    requireValue(document.kind === kind, "ReportResourceMetadataMismatch", path);
    resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
  }
  validateFixedFormReportResources(resources);
  return deepFreeze(resources);
}
function schemaHash(variables, forms) {
  assertJson(variables);
  assertJson(forms);
  return contentHash({ variables, forms });
}
function projectFormReportSource(response3, approved, resources) {
  const b = object(parseMcpBody(response3), "metadata");
  requireValue(b.WorkflowType === 2 && typeof b.Published === "boolean" && b.ProcessModelId === approved.workflowId && b.Key === approved.key && b.ListSetId === approved.listSetId && Array.isArray(b.Forms), "ApprovalReportMetadataMismatch", "metadata");
  requireValue(b.Published, "FormReportSourceUnpublished", "metadata.Published");
  const forms = b.Forms.map((raw2) => {
    const f = object(raw2, "metadata/Forms");
    return { id: f.Id, name: f.Name, type: f.Type };
  });
  const variables = projectReportVariables(b.Variables);
  const source3 = {
    kind: "ApprovalReportSource",
    identity: structuredClone(approved),
    variables: structuredClone(variables),
    forms,
    proof: "McpSavedApprovalMetadata",
    schemaHash: schemaHash(variables, forms)
  };
  validateFormReportSource(source3, { applicationId: approved.applicationId, listSetId: approved.listSetId }, resources);
  return deepFreeze(source3);
}
var NativeFormReportAdapter = class {
  logger;
  connection;
  constructor(connection3, logger) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "ReportAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "report.form",
      offlineCreate: true,
      offlineNarrowUpdate: true,
      sourceProjection: true,
      carrierCodec: true,
      preparationSnapshots: true,
      restoreOriginalRelease: true,
      nativeNarrowUpdateCodec: true,
      nativeCreateCodec: false,
      nativeSubmit: false,
      nativeBaselineRead: false,
      formalIdentityConfirmed: false,
      ordinaryListChildWrites: false,
      publication: false,
      runtimeProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_form_report_generated_default.saveSemantics
    });
  }
  async observe(operation4, work) {
    const started = performance10.now(), requestId = randomUUID10(), context2 = { requestId, traceId: requestId, objectKind: "FormReport", operation: operation4 };
    this.logger?.log({ level: "INFO", event: "stage.started", component: "HostMcpAdapter", phase: "prepare", context: context2 });
    try {
      const result = await work();
      this.logger?.log({
        level: "INFO",
        event: "stage.finished",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        status: "OfflineCandidate",
        durationMs: performance10.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 }
      });
      return result;
    } catch (error2) {
      this.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance10.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 },
        errorCode: error2 instanceof ProtocolError ? error2.code : "ReportPreparationFailed"
      });
      throw error2;
    }
  }
  async prepareOfflineCreate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareCreateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = formReportScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    object(fixed.source, "source");
    object(fixed.target, "target");
    const binding = captureCatalogLock(resourceCatalog, "ReportCatalogEntryChanged", signal), directory = this.directory(resourceCatalog);
    const snapshot = await this.observe("Create", async () => {
      requireValue(fixed.source.proof === "OfflineFixture" && fixed.target.applicationId === fixed.target.listSetId, "ReportOfflineBindingMismatch", "input");
      requireValue(fixed.source.schemaHash === schemaHash(fixed.source.variables, fixed.source.forms), "ReportSourceHashMismatch", "source");
      const resources = await formReportResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareFormReport({ ...fixed, resources });
      signal?.throwIfAborted();
      requireValue(this.directory(resourceCatalog) === directory, "ReportCatalogEntryChanged", "releaseDirectory");
      binding.check();
      return this.snapshot(candidate3, binding.release, directory, scopes);
    });
    signal?.throwIfAborted();
    return snapshot;
  }
  async prepareOfflineUpdate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = formReportScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    object(fixed.source, "source");
    object(fixed.target, "target");
    object(fixed.baseline, "baseline");
    const binding = captureCatalogLock(resourceCatalog, "ReportCatalogEntryChanged", signal), directory = this.directory(resourceCatalog);
    const snapshot = await this.observe("Update", async () => {
      requireValue(fixed.baseline.proof === "OfflineFixture" && fixed.source.proof === "OfflineFixture" && fixed.target.applicationId === fixed.target.listSetId, "ReportOfflineBindingMismatch", "input");
      requireValue(fixed.source.schemaHash === schemaHash(fixed.source.variables, fixed.source.forms), "ReportSourceHashMismatch", "source");
      const resources = await formReportResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareFormReportUpdate({ ...fixed, resources });
      signal?.throwIfAborted();
      requireValue(this.directory(resourceCatalog) === directory, "ReportCatalogEntryChanged", "releaseDirectory");
      binding.check();
      return this.snapshot(candidate3, binding.release, directory, scopes);
    });
    signal?.throwIfAborted();
    return snapshot;
  }
  directory(catalog) {
    requireValue(catalog !== null && typeof catalog === "object", "InvalidCatalog", "catalog");
    return text(catalog.releaseDirectory, "catalog.releaseDirectory");
  }
  snapshot(candidate3, release, releaseDirectory, allowedScopes) {
    const material2 = {
      kind: "FormReportPreparationSnapshot",
      formatVersion: "1.0",
      connection: this.connection,
      release,
      releaseDirectory,
      allowedScopes,
      candidate: candidate3
    };
    assertJson(material2);
    return deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
  }
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = formReportScopes(allowedScopes, signal), binding = captureCatalogLock(resourceCatalog, "ReportCatalogEntryChanged", signal);
    assertJson(snapshot);
    const fixed = deepFreeze(structuredClone(snapshot));
    exact(fixed, ["kind", "formatVersion", "connection", "release", "releaseDirectory", "allowedScopes", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    assertJson(material2);
    requireValue(fixed.kind === "FormReportPreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, binding.release) && fixed.releaseDirectory === this.directory(resourceCatalog) && same26(fixed.allowedScopes, scopes) && sha256(snapshotHash) === contentHash(material2), "ReportSnapshotMismatch", "snapshot");
    this.validateCandidate(fixed.candidate);
    const reread = await formReportResources(resourceCatalog, scopes, signal);
    requireValue(same26(reread, fixed.candidate.resources), "ReportSnapshotResourcesMismatch", "resources");
    binding.check();
    return fixed;
  }
  async prepareNativeUpdateContext(resourceCatalog, input2, allowedScopes, signal) {
    signal?.throwIfAborted();
    assertJson(input2);
    exact(input2, ["preparation", "baseline"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    const material2 = {
      kind: "FormReportNativePreparationContext",
      formatVersion: "1.0",
      preparation,
      candidate: prepareNativeFormReportUpdate(preparation.candidate, fixed.baseline)
    };
    signal?.throwIfAborted();
    return deepFreeze({ ...material2, contextHash: contentHash(material2) });
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    signal?.throwIfAborted();
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "preparation", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "FormReportNativePreparationContext" && fixed.formatVersion === "1.0" && sha256(contextHash) === contentHash(material2), "ReportNativeContextMismatch", "context");
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    object(fixed.candidate, "candidate");
    requireValue(same26(fixed.candidate, prepareNativeFormReportUpdate(preparation.candidate, fixed.candidate.baseline)), "ReportNativeCandidateMismatch", "candidate");
    signal?.throwIfAborted();
    return fixed;
  }
  validateCandidate(p) {
    validateOfflineFormReportCandidate(p);
  }
  submitHandoff() {
    requireValue(false, "FormReportSaveUnconfirmed", "authorizedApprovalSource/safeParentCarrier/formalFormReportReceipt");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "FormReportNativeBaselineUnconfirmed", "formalParentIdentity/independentCompleteRead");
  }
};

// dist/runtime/real-source-form-report.js
deepFreeze(native_form_report_generated_default);
function sourceDirectory(catalog) {
  return catalog.releaseDirectory;
}
function realSourceFormReportScopes(scopes, signal) {
  return reportScopes(scopes, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, signal);
}
function reportScopes(scopes, requirements2, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(scopes) && scopes.every((s) => typeof s === "string"), "ReportAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...scopes]), normalized = normalizedScopes(fixed);
  for (const [path] of requirements2)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
async function realSourceFormReportResources(resourceCatalog, scopes, signal) {
  return readFixedResources(resourceCatalog, scopes, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, validateRealSourceFormReportResources, signal);
}
function formReportDraftResources(catalog, scopes, signal) {
  return readFixedResources(catalog, scopes, FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportDraftResources, signal);
}
function formReportStatusRepairResources(catalog, scopes, signal) {
  return readFixedResources(catalog, scopes, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, validateFormReportStatusRepairResources, signal);
}
async function readFixedResources(resourceCatalog, scopes, requirements2, validate, signal) {
  const fixedScopes = reportScopes(scopes, requirements2, signal);
  const source3 = await openCurrentResourceAuthority(resourceCatalog, signal), resources = [];
  for (const [path, kind] of requirements2) {
    const document = await source3.read(path, fixedScopes, signal);
    requireValue(document.kind === kind, "ReportResourceMetadataMismatch", path);
    resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
  }
  validate(resources);
  return deepFreeze(resources);
}
var RealSourceFormReportAdapter = class {
  connection;
  constructor(connection3) {
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "ReportAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "report.form",
      actualSourceProjection: true,
      completeParentCreatePreparation: true,
      independentLocalUpdatePreparation: true,
      restoreOriginalRelease: true,
      nativeSubmit: false,
      formalIdentity: null,
      nativeBaselineRead: false
    });
  }
  prepareCreateContext(catalog, input2, scopes, signal) {
    return this.prepare(catalog, { kind: "RealSourceCreate", input: input2 }, scopes, signal);
  }
  prepareUpdateContext(catalog, input2, scopes, signal) {
    return this.prepare(catalog, { kind: "RealSourceUpdate", input: input2 }, scopes, signal);
  }
  async prepare(resourceCatalog, input2, scopes, signal) {
    const fixedScopes = realSourceFormReportScopes(scopes, signal);
    assertJson(input2);
    const preparation = deepFreeze(structuredClone(input2)), directory = sourceDirectory(resourceCatalog), get = resourceCatalog.get;
    const binding = captureCatalogLock(resourceCatalog, "ReportRealReleaseNotFixed", signal);
    requireValue(typeof directory === "string" && directory.length > 0, "ReportCatalogDirectoryRequired", "catalog");
    const resources = await realSourceFormReportResources(resourceCatalog, fixedScopes, signal);
    const candidate3 = prepareNativeRealSourceFormReport(preparation, resources);
    binding.check();
    requireValue(sourceDirectory(resourceCatalog) === directory && resourceCatalog.get === get, "ReportCatalogEntryChanged", "catalog");
    signal?.throwIfAborted();
    const material2 = {
      kind: "RealSourceFormReportContext",
      formatVersion: "1.0",
      connection: this.connection,
      release: binding.release,
      releaseDirectory: directory,
      allowedScopes: fixedScopes,
      preparation,
      resources,
      candidate: candidate3
    };
    return deepFreeze({ ...material2, contextHash: contentHash(asJson3(material2)) });
  }
  async restoreContext(resourceCatalog, context2, scopes, signal) {
    const fixedScopes = realSourceFormReportScopes(scopes, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "connection", "release", "releaseDirectory", "allowedScopes", "preparation", "resources", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "RealSourceFormReportContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, resourceCatalog.lock) && same26(fixed.allowedScopes, fixedScopes) && fixed.releaseDirectory === sourceDirectory(resourceCatalog) && sha256(contextHash) === contentHash(asJson3(material2)), "ReportRealContextMismatch", "context");
    validateRealSourceFormReportResources(fixed.resources);
    const rebuilt = await this.prepare(resourceCatalog, fixed.preparation, fixedScopes, signal);
    requireValue(same26(rebuilt, fixed), "ReportRealContextReconstructionMismatch", "context");
    signal?.throwIfAborted();
    return fixed;
  }
};

// dist/runtime/native-form-report-store.js
var NativeFormReportStoreAdapter = class {
  identity;
  publication;
  report;
  realReport;
  constructor(identity2, release) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.publication = captureAppPluginPublication(release);
    this.report = new NativeFormReportAdapter(connectionOf(identity2));
    this.realReport = new RealSourceFormReportAdapter(connectionOf(identity2));
    requireValue(this.publication.host === identity2.host && this.publication.environment === identity2.environment && this.publication.endpoint === identity2.endpoint, "ReportStorePublicationMismatch", "identity/publication");
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "report.form",
      storeIntegration: "OriginalLocalStepStore",
      preparation: ["FiniteUpdate", "RealSourceParentCreate", "IndependentLocalParentUpdate"],
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeCreate: false,
      nativeSubmit: false,
      formalIdentity: null,
      nativeDraft: { binding: FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportStatusRepairContractHash, nativeCreate: true, nativeSubmit: true, formalIdentity: "OwnCompletedFormReportSave", status: 0, statusStability: "TemporaryUserApproved", listItemPermissions: true, refresh: false, pageProof: false, dataProof: false },
      nativeStatusRepair: { binding: FORM_REPORT_STATUS_REPAIR_BINDING, nativeSubmit: true, changedPaths: ["/List/Status"], fromStatus: 0, toStatus: 1, requiresOwnConfirmedSavedParent: true, refresh: false, publication: false },
      automaticReadback: false,
      automaticReplay: false,
      nativeBlockers: ["AUTO-013", "AUTO-014"]
    });
  }
  binding(operation4 = "update", real = false, draft = false, repair = false) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "report.form",
      operation: operation4,
      toolName: "appbuilder_component_save",
      contractHash: formReportSaveToolHash,
      adapterBinding: repair ? FORM_REPORT_STATUS_REPAIR_BINDING : draft ? FORM_REPORT_DRAFT_BINDING : real ? REAL_SOURCE_FORM_REPORT_BINDING : FORM_REPORT_EXECUTION_BINDING
    });
  }
  async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory;
    const context2 = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
    const target2 = { kind: "FormReport", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context2.candidate.target };
    const execution = {
      objectKind: "FormReport",
      operation: "Update",
      target: target2,
      parentApp: fixed.parentApp,
      definition: context2.candidate,
      preparation: context2.preparation.candidate,
      publication: this.publication,
      resourceRelease: context2.preparation.release,
      nativeFactsHash: formReportNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources: context2.preparation.candidate.resources,
      references: [],
      changedPaths: context2.preparation.candidate.diff.map((d) => d.path)
    };
    const built = candidate(execution), args = formReportExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map((r) => r.relativePath), fixed.scopes, signal);
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "ReportCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: formReportSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async prepareRealCreate(store, revision, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const context2 = await this.realReport.prepareCreateContext(catalog, fixed.input, fixed.scopes, signal);
    return this.prepareReal(store, revision, stepKey, attempt, catalog, fixed.parentApp, context2, releaseDirectory, get, signal);
  }
  async prepareRealUpdate(store, revision, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const context2 = await this.realReport.prepareUpdateContext(catalog, fixed.input, fixed.scopes, signal);
    return this.prepareReal(store, revision, stepKey, attempt, catalog, fixed.parentApp, context2, releaseDirectory, get, signal);
  }
  async prepareReal(store, revision, stepKey, attempt, catalog, parentApp, context2, releaseDirectory, get, signal) {
    const target2 = { kind: "FormReport", workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...context2.candidate.target };
    const execution = {
      objectKind: "FormReport",
      operation: context2.candidate.operation,
      target: target2,
      parentApp,
      definition: context2.candidate,
      preparation: context2.preparation,
      publication: this.publication,
      resourceRelease: context2.release,
      nativeFactsHash: realSourceFormReportFactsHash,
      allowedScopes: [...context2.allowedScopes],
      resources: context2.resources,
      references: [],
      changedPaths: context2.candidate.domain.diff.map((d) => d.path)
    };
    const built = candidate(execution), args = anyFormReportExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map((r) => r.relativePath), context2.allowedScopes, signal);
    requireValue(same26(snapshot.release, context2.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "ReportCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(execution.operation === "Create" ? "create" : "update", true),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: formReportSaveToolHash,
        policy: execution.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
    const capturedScopes = formReportScopes(scopes, signal);
    const request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(input2.objectKind === "FormReport", "ReportStoreRequestMismatch", "kind");
    const draft = isNativeFormReportDraftInput(input2), real = input2.definition.kind === "NativeRealSourceFormReportCandidate", fixedScopes = real ? realSourceFormReportScopes(capturedScopes, signal) : formReportScopes(capturedScopes, signal);
    requireValue(input2.objectKind === "FormReport" && same26(request.binding, this.binding(input2.operation === "Create" ? "create" : "update", real, draft, draft && input2.preparation.kind === "FormReportStatusRepair")) && same26(input2.publication, this.publication) && same26(input2.allowedScopes, fixedScopes) && same26(request.arguments, isNativeFormReportDraftInput(input2) ? formReportDraftExecutionArguments(input2) : anyFormReportExecutionArguments(input2)), "ReportStoreRequestMismatch", "request");
    signal?.throwIfAborted();
    return request;
  }
  async prepareDraftCreate(store, revision, stepKey, attempt, catalog, parentApp, input2, components, allocation, scopes, signal) {
    return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: "FormReportDraftCreate", input: input2, components, allocation }, scopes, signal);
  }
  async prepareDraftRename(store, revision, stepKey, attempt, catalog, parentApp, target2, baseline, name, confirmedCreate, baselineRead, scopes, signal) {
    return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: "FormReportDraftRename", target: target2, baseline, name, confirmedCreate, baselineRead: asJson3(baselineRead) }, scopes, signal);
  }
  async prepareStatusRepair(store, revision, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: "FormReportStatusRepair", ...input2 }, scopes, signal);
  }
  async prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const captured = structuredClone({ parentApp, input: input2, scopes });
    let parentSubmission = null;
    if (captured.input.kind !== "FormReportDraftCreate") {
      const parent = captured.input.kind === "FormReportStatusRepair" ? captured.input.confirmedSaved : captured.input.confirmedCreate;
      const own = parentSubmission = await store.confirmedSubmission(this.identity.runId, parent.stepKey, parent.attempt);
      requireValue(own && same26(own.identity, this.identity) && own.requestHash === parent.requestHash, "ReportDraftOwnCreateRequired", "identity");
      const prior = await this.restorePrepared(store, revision, parent.stepKey, parent.attempt, scopes, signal);
      requireValue(isNativeFormReportDraftInput(prior.candidate.input), "ReportDraftContractRequired", "parent");
      const preparation = prior.candidate.input.preparation;
      const sourceMetadata = preparation.kind === "FormReportDraftCreate" ? preparation.input.sourceMetadata : preparation.sourceMetadata;
      requireValue(captured.input.sourceMetadata === void 0 || sourceMetadata !== void 0 && same26(captured.input.sourceMetadata, sourceMetadata), "ReportDraftSourceMismatch", "sourceMetadata");
      if (sourceMetadata !== void 0)
        captured.input.sourceMetadata = structuredClone(sourceMetadata);
    }
    const fixed = deepFreeze(captured), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const binding = captureCatalogLock(catalog, "ReportCatalogEntryChanged", signal);
    const repair = fixed.input.kind === "FormReportStatusRepair";
    const resources = await (repair ? formReportStatusRepairResources : formReportDraftResources)(catalog, fixed.scopes, signal), definition = prepareFormReportDraft(fixed.input, this.publication, resources);
    const execution = {
      objectKind: "FormReport",
      operation: definition.operation,
      target: { kind: "FormReport", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...definition.target },
      parentApp: fixed.parentApp,
      definition,
      preparation: fixed.input,
      publication: this.publication,
      resourceRelease: binding.release,
      nativeFactsHash: realSourceFormReportFactsHash,
      formReportDraftContractHash: repair ? formReportStatusRepairContractHash : formReportDraftContractHash,
      allowedScopes: [...fixed.scopes],
      resources,
      references: [],
      changedPaths: definition.operation === "Create" ? ["/FormReport"] : repair ? ["/List/Status"] : ["/Model/Name", "/List/Title"]
    };
    if (execution.preparation.kind !== "FormReportDraftCreate") {
      validateFormReportDraftParent(execution, parentSubmission);
    }
    signal?.throwIfAborted();
    const built = candidate(execution), args = formReportDraftExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map((r) => r.relativePath), fixed.scopes, signal);
    binding.check();
    requireValue(same26(snapshot.release, binding.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "ReportCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(definition.operation === "Create" ? "create" : "update", false, true, repair),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: formReportSaveToolHash,
        policy: definition.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async draftHandoff(store, revision, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
    requireValue(isNativeFormReportDraftInput(request.candidate.input), "ReportDraftContractRequired", "input");
    return store.fileHandoff(this.identity, revision, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async draftDispatchGate(store, revision, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
    requireValue(isNativeFormReportDraftInput(request.candidate.input), "ReportDraftContractRequired", "input");
    const claim = await store.claimNativeDispatch(this.identity, revision, fixed.action, signal);
    signal?.throwIfAborted();
    return { ...claim, call: { registeredToolName: registeredTool("appbuilder_component_save"), arguments: claim.request.arguments } };
  }
  async acceptDraftResponse(store, revision, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(isNativeFormReportDraftInput(request.candidate.input), "ReportDraftContractRequired", "input");
    return store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: formReportDraftSaveResponse(request.candidate.input, request.requestHash, asJson3(fixed.response)) });
  }
  async submitDraftOnce(store, revision, action, call, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call, claim = await this.draftDispatchGate(store, revision, fixed.action, fixed.scopes, signal);
    let response3;
    try {
      signal?.throwIfAborted();
      response3 = await callback(claim.request, signal);
    } catch {
      response3 = { isError: true };
    }
    let run = await store.loadRun(this.identity.runId);
    if (signal?.aborted && !run.cancelled)
      run = await store.cancelRun(this.identity, run.revision);
    return this.acceptDraftResponse(store, run.revision, fixed.action, response3, fixed.scopes);
  }
  async confirmedDraft(store, revision, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
    if (!isNativeFormReportDraftInput(request.candidate.input))
      return null;
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
    signal?.throwIfAborted();
    return { ...handoff2, mode: "FormReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
    const claimed = await store.claimFormReportSimulation(this.identity, revision, fixed, signal);
    signal?.throwIfAborted();
    return { ...claimed, mode: "FormReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  /** Explicit local fixture observation; a late response does not become native acceptance. */
  async acceptSimulatedResponse(store, revision, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: formReportSimulationResponse(asJson3(parseMcpBody(fixed.response))) });
    return { ...result, mode: "FormReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async dispatchGate(store, revision, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
    requireValue(false, "FormReportSaveUnconfirmed", "authorizedApprovalSource/safeParentCarrier/formalFormReportReceipt");
  }
};

// dist/runtime/native-data-report.js
import { performance as performance11 } from "node:perf_hooks";
import { randomUUID as randomUUID11 } from "node:crypto";
deepFreeze(native_data_report_generated_default);
function captureCatalog(resourceCatalog, signal) {
  const binding = captureCatalogLock(resourceCatalog, "DataReportCatalogEntryChanged", signal);
  const catalog = resourceCatalog;
  const releaseDirectory = catalog.releaseDirectory;
  const check2 = () => {
    binding.check();
    requireValue(catalog.releaseDirectory === releaseDirectory, "DataReportCatalogEntryChanged", "catalog.releaseDirectory");
  };
  return { release: binding.release, releaseDirectory, check: check2 };
}
var sourceHash = (source3) => contentHash(source3);
var material = (source3) => {
  const { kind, proof, schemaHash: schemaHash2, ...values } = source3;
  return values;
};
function projectDashboardTableSource(response3, fieldIds) {
  const source3 = projectSource(response3, (definitions) => fieldIds ?? definitions.flatMap((field) => {
    if (isDashboardSystemField(field))
      return [String(field.FieldID)];
    if (field.IsSystem === true && field.FieldName !== "Title")
      return [];
    if (!isActiveDataReportSourceField(field))
      return [];
    const type3 = dashboardStorageType(field);
    return type3 && field.FieldType === type3 ? [String(field.FieldID)] : [];
  }));
  validateDashboardTableSource(source3, { applicationId: source3.applicationId, listSetId: source3.listSetId });
  return deepFreeze(source3);
}
function projectDataReportGraphSource(response3, includeConditionFields = false) {
  const source3 = projectSource(response3, (definitions) => definitions.filter((field) => graphSourceRejection(field) === void 0).map((f) => String(f.FieldID)), includeConditionFields);
  validateDataReportGraphSource(source3, { applicationId: source3.applicationId, listSetId: source3.listSetId });
  return deepFreeze(source3);
}
function graphSourceRejection(field) {
  if (field.IsSystem === true && field.FieldName === "ListDataID")
    return;
  if (!isActiveDataReportSourceField(field))
    return "Inactive";
  if (field.IsSystem === true && field.FieldName !== "Title")
    return "SystemField";
  const storageType = dataReportGraphStorageType(field.Type) ?? dataReportCalculatedSourceType(field)?.storageType;
  if (!storageType)
    return "UnsupportedControlType";
  if (field.FieldType !== storageType)
    return "StorageTypeMismatch";
}
function inspectDataReportGraphSource(response3) {
  const data3 = graphSourceMetadata(response3);
  return { listId: data3.listId, applicationId: data3.applicationId, fields: data3.definitions.map((field) => ({
    fieldId: field.FieldID,
    fieldName: field.FieldName,
    displayName: field.DisplayName,
    controlType: dataReportCalculatedSourceType(field)?.controlType ?? field.Type,
    storageType: field.FieldType,
    unsupportedReason: graphSourceRejection(field) ?? null
  })) };
}
function graphSourceMetadata(response3) {
  const b = object(parseMcpBody(response3), "metadata");
  requireValue(b.Status === 0, "DataReportMetadataFailed", "metadata/Status");
  const d = object(b.Data, "metadata/Data");
  requireValue(typeof d.ListSetId === "string" && typeof d.ListId === "string" && Number.isInteger(d.Type) && Number(d.Type) >= -2147483648 && Number(d.Type) <= 2147483647 && Number.isSafeInteger(d.AppId) && Array.isArray(d.Fields), "DataReportMetadataMismatch", "metadata/Data");
  return {
    applicationId: d.ListSetId,
    listId: d.ListId,
    appId: Number(d.AppId),
    listType: Number(d.Type),
    definitions: d.Fields.map((f) => object(object(f, "Fields").Definition, "Definition"))
  };
}
function projectSource(response3, select, includeConditionFields = false) {
  const { applicationId, listId, appId: appId2, listType, definitions } = graphSourceMetadata(response3);
  const selectedIds = select(definitions);
  requireValue(new Set(selectedIds).size === selectedIds.length, "DataReportMetadataFieldDuplicate", "Fields");
  const fields = selectedIds.map((id2) => {
    const found = definitions.filter((f2) => f2.FieldID === id2);
    requireValue(found.length === 1, "DataReportMetadataFieldMissing", "Fields");
    const f = object(found[0], "Definition");
    const selected2 = Object.fromEntries(["FieldID", "ListID", "FieldName", "FieldType", "FieldIndex", "InternalName", "DisplayName", "Type", "Rules", "Status"].map((k) => [k, f[k]]));
    if (selected2.Rules === null)
      selected2.Rules = "{}";
    assertJson(selected2);
    return selected2;
  });
  const names = includeConditionFields ? [...new Set(definitions.map((field) => field.FieldName).filter((name) => typeof name === "string" && name.length > 0))] : [];
  const extraNames = names.some((name) => !fields.some((field) => field.FieldName === name));
  const values = { applicationId, listSetId: applicationId, appId: appId2, listId, listType, fields, ...extraNames ? { conditionFieldNames: names } : {} };
  return { kind: "DataReportSource", proof: "McpListMetadata", ...values, schemaHash: sourceHash(values) };
}
var NativeDataReportAdapter = class {
  logger;
  connection;
  constructor(connection3, logger) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "DataReportAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "report.data",
      offlineCreate: true,
      offlineNarrowUpdate: true,
      sourceProjection: true,
      carrierCodec: true,
      parentConstruction: { create: true, independentNameOnlyUpdate: true, display: "Type0OutputColumns", wireMapping: "SupportedPropertiesWithDomainSidecar" },
      refresh: false,
      pipelineProven: false,
      layoutContent: false,
      preparationSnapshots: true,
      restoreOriginalRelease: true,
      nativeNarrowUpdateCodec: true,
      nativeCreateCodec: false,
      nativeSubmit: false,
      nativeBaselineRead: false,
      formalIdentityConfirmed: false,
      ordinaryListChildWrites: false,
      publication: false,
      runtimeProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_data_report_generated_default.saveSemantics
    });
  }
  async prepareParentContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal);
    assertJson(input2);
    const fixed = deepFreeze(structuredClone(input2));
    const entry = captureCatalog(resourceCatalog, signal), releaseDirectory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const context2 = await this.observe(fixed.kind === "DataReportParentCreate" ? "Create" : "Update", async () => {
      const resources = await dataReportResources(resourceCatalog, scopes, signal), candidate3 = prepareDataReportParent(fixed, resources);
      const material2 = {
        kind: "DataReportParentContext",
        formatVersion: "1.0",
        connection: this.connection,
        release: entry.release,
        releaseDirectory,
        allowedScopes: scopes,
        candidate: candidate3
      };
      entry.check();
      return deepFreeze({ ...material2, contextHash: contentHash(material2) });
    });
    entry.check();
    return context2;
  }
  async restoreParentContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    const entry = captureCatalog(resourceCatalog, signal);
    exact(fixed, ["kind", "formatVersion", "connection", "release", "releaseDirectory", "allowedScopes", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "DataReportParentContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, entry.release) && fixed.releaseDirectory === entry.releaseDirectory && same26(fixed.allowedScopes, scopes) && sha256(contextHash) === contentHash(material2), "DataReportParentContextMismatch", "context");
    validateDataReportParent(fixed.candidate);
    requireValue(same26(await dataReportResources(resourceCatalog, scopes, signal), fixed.candidate.domain.resources), "DataReportSnapshotResourcesMismatch", "resources");
    entry.check();
    return fixed;
  }
  async observe(operation4, work) {
    const started = performance11.now(), requestId = randomUUID11(), context2 = { requestId, traceId: requestId, objectKind: "DataReport", operation: operation4 };
    this.logger?.log({ level: "INFO", event: "stage.started", component: "HostMcpAdapter", phase: "prepare", context: context2 });
    try {
      const result = await work();
      this.logger?.log({
        level: "INFO",
        event: "stage.finished",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        status: "OfflineCandidate",
        durationMs: performance11.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 }
      });
      return result;
    } catch (error2) {
      this.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance11.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 },
        errorCode: error2 instanceof ProtocolError ? error2.code : "DataReportPreparationFailed"
      });
      throw error2;
    }
  }
  async prepareOfflineCreate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareCreateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    object(fixed.source, "source");
    object(fixed.target, "target");
    const entry = captureCatalog(resourceCatalog, signal), directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const snapshot = await this.observe("Create", async () => {
      requireValue(fixed.target.applicationId === fixed.target.listSetId, "DataReportOfflineBindingMismatch", "input");
      requireValue(fixed.source.schemaHash === sourceHash(material(fixed.source)), "DataReportSourceHashMismatch", "source");
      const resources = await dataReportResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareDataReport({ ...fixed, resources });
      entry.check();
      return this.snapshot(candidate3, entry.release, directory, scopes);
    });
    entry.check();
    return snapshot;
  }
  async prepareOfflineUpdate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    object(fixed.source, "source");
    object(fixed.target, "target");
    object(fixed.baseline, "baseline");
    const entry = captureCatalog(resourceCatalog, signal), directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const snapshot = await this.observe("Update", async () => {
      requireValue(fixed.baseline.proof === "OfflineFixture" && fixed.target.applicationId === fixed.target.listSetId, "DataReportOfflineBindingMismatch", "input");
      requireValue(fixed.source.schemaHash === sourceHash(material(fixed.source)), "DataReportSourceHashMismatch", "source");
      const resources = await dataReportResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareDataReportUpdate({ ...fixed, resources });
      entry.check();
      return this.snapshot(candidate3, entry.release, directory, scopes);
    });
    entry.check();
    return snapshot;
  }
  snapshot(candidate3, release, releaseDirectory, allowedScopes) {
    this.validateCandidate(candidate3);
    const material2 = {
      kind: "DataReportPreparationSnapshot",
      formatVersion: "1.0",
      connection: this.connection,
      release,
      releaseDirectory,
      allowedScopes,
      candidate: candidate3
    };
    assertJson(material2);
    return deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
  }
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal), entry = captureCatalog(resourceCatalog, signal);
    assertJson(snapshot);
    const fixed = deepFreeze(structuredClone(snapshot));
    exact(fixed, ["kind", "formatVersion", "connection", "release", "releaseDirectory", "allowedScopes", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    assertJson(material2);
    requireValue(fixed.kind === "DataReportPreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, "catalog.releaseDirectory") && same26(fixed.allowedScopes, scopes) && sha256(snapshotHash) === contentHash(material2), "DataReportSnapshotMismatch", "snapshot");
    this.validateCandidate(fixed.candidate);
    const reread = await dataReportResources(resourceCatalog, scopes, signal);
    requireValue(same26(reread, fixed.candidate.resources), "DataReportSnapshotResourcesMismatch", "resources");
    entry.check();
    return fixed;
  }
  async prepareNativeUpdateContext(resourceCatalog, input2, allowedScopes, signal) {
    const entry = captureCatalog(resourceCatalog, signal);
    assertJson(input2);
    exact(input2, ["preparation", "baseline"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    const material2 = {
      kind: "DataReportNativePreparationContext",
      formatVersion: "1.0",
      preparation,
      candidate: prepareNativeDataReportUpdate(preparation.candidate, fixed.baseline)
    };
    entry.check();
    return deepFreeze({ ...material2, contextHash: contentHash(material2) });
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    const entry = captureCatalog(resourceCatalog, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "preparation", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "DataReportNativePreparationContext" && fixed.formatVersion === "1.0" && sha256(contextHash) === contentHash(material2), "DataReportNativeContextMismatch", "context");
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    object(fixed.candidate, "candidate");
    requireValue(same26(fixed.candidate, prepareNativeDataReportUpdate(preparation.candidate, fixed.candidate.baseline)), "DataReportNativeCandidateMismatch", "candidate");
    entry.check();
    return fixed;
  }
  validateCandidate(p) {
    validateOfflineDataReportCandidate(p);
  }
  submitHandoff() {
    requireValue(false, "DataReportSaveUnconfirmed", "safeParentCarrier/formalDataReportReceipt");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "DataReportNativeBaselineUnconfirmed", "formalDataReportIdentity/independentCompleteRead");
  }
};

// dist/runtime/native-dashboard-page.js
import { performance as performance12 } from "node:perf_hooks";
import { randomUUID as randomUUID12 } from "node:crypto";
deepFreeze(native_dashboard_generated_default);
var DashboardResourceScopeDenied = class extends ProtocolError {
  requiredScope;
  constructor(path) {
    super("ResourceScopeDenied", path);
    this.requiredScope = path.split("/").slice(1, -1).join("/");
  }
};
function dashboardScopes(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes) && allowedScopes.every((s) => typeof s === "string"), "DashboardAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const [path] of DASHBOARD_RESOURCE_REQUIREMENTS) {
    if (!scopeAllows(path, normalized))
      throw new DashboardResourceScopeDenied(path);
  }
  return fixed;
}
function validateFixedDashboardResources(resources) {
  validateDashboardResources(resources);
}
function captureDashboardCatalogEntry(resourceCatalog, signal) {
  const binding = captureCatalogLock(resourceCatalog, "DashboardCatalogEntryChanged", signal);
  const catalog = resourceCatalog;
  const releaseDirectory = catalog.releaseDirectory;
  const check2 = () => {
    binding.check();
    requireValue(catalog.releaseDirectory === releaseDirectory, "DashboardCatalogEntryChanged", "catalog.releaseDirectory");
  };
  return { release: binding.release, releaseDirectory, check: check2 };
}
function dashboardPageResources(catalog, scopes, signal, page, edits) {
  requireValue(edits === void 0 || Array.isArray(edits), "InvalidArray", "edits");
  const trees = page === void 0 ? [] : [page];
  const authored = edits === void 0 && page ? object(page, "page").actions : [];
  requireValue(authored == null || Array.isArray(authored), "DashboardActionInvalid", "actions");
  const actions3 = [...authored ?? []];
  for (const edit of edits ?? []) {
    if (edit?.kind === "UpsertAction")
      actions3.push(edit.action);
    object(edit, "edit");
    if (edit.kind === "AppendControl" || edit.kind === "ReplaceControl")
      trees.push(edit.control);
  }
  const controls = controlTreeEntries(trees);
  const types2 = new Set(controls.map(({ control }) => String(control.type)));
  const authoredTrees = edits === void 0 ? trees : trees.slice(page === void 0 ? 0 : 1);
  for (const { control } of controlTreeEntries(authoredTrees)) {
    if (control.type !== "collection" && control.type !== "kanban")
      continue;
    const local = object(control.attrs, "attrs").actions;
    if (Array.isArray(local))
      actions3.push(...local);
  }
  return dashboardResources(catalog, scopes, signal, types2.has("bar-chart"), types2.has("data-list"), types2.has("pie-chart"), actions3.flatMap((a) => Array.isArray(a?.steps) ? a.steps.map((step) => step?.type) : []), [...types2]);
}
async function dashboardResources(resourceCatalog, allowedScopes, signal, includeBarChart = false, includeDataList = false, includePieChart = false, stepTypes = [], controls = []) {
  const scopes = dashboardScopes(allowedScopes, signal), source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
  const resources = [];
  const requirements2 = dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart, stepTypes, controls), normalized = normalizedScopes(scopes);
  for (const [path, kind] of requirements2) {
    if (!scopeAllows(path, normalized))
      throw new DashboardResourceScopeDenied(path);
    const document = await source3.read(path, scopes, signal);
    requireValue(document.kind === kind, "DashboardResourceMetadataMismatch", path);
    resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
  }
  validateFixedDashboardResources(resources);
  return deepFreeze(resources);
}
var NativeDashboardAdapter = class {
  logger;
  connection;
  constructor(connection3, logger) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "DashboardAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "dashboard.page",
      offlineCreate: true,
      offlineNarrowUpdate: true,
      carrierCodec: true,
      controlTypes: dashboardControlTypes,
      pageStepTypes: dashboardStepTypes,
      collectionOnlyStepTypes: dashboardCollectionStepTypes,
      controlsPersistedIndependently: false,
      preparationSnapshots: true,
      restoreOriginalRelease: true,
      nativeNarrowUpdateCodec: true,
      offlineCreateCodec: true,
      nativeSubmit: false,
      nativeBaselineRead: false,
      formalIdentityConfirmed: false,
      publication: false,
      nativeLayoutProven: false,
      nativeDataFilterProven: false,
      nativeSummaryProven: false,
      nativeActionsProven: false,
      restoreRunProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_dashboard_generated_default.saveSemantics
    });
  }
  async observe(operation4, work) {
    const started = performance12.now(), requestId = randomUUID12(), context2 = { requestId, traceId: requestId, objectKind: "Dashboard", operation: operation4 };
    this.logger?.log({ level: "INFO", event: "stage.started", component: "HostMcpAdapter", phase: "prepare", context: context2 });
    try {
      const result = await work();
      this.logger?.log({
        level: "INFO",
        event: "stage.finished",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        status: "OfflineCandidate",
        durationMs: performance12.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 }
      });
      return result;
    } catch (error2) {
      this.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance12.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 },
        errorCode: error2 instanceof ProtocolError ? error2.code : "DashboardPreparationFailed"
      });
      throw error2;
    }
  }
  async prepareOfflineCreate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareCreateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = dashboardScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    if (fixed.source !== null)
      object(fixed.source, "source");
    object(fixed.target, "target");
    const entry = captureDashboardCatalogEntry(resourceCatalog, signal), directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const snapshot = await this.observe("Create", async () => {
      requireValue(fixed.target.applicationId === fixed.target.listSetId, "DashboardOfflineBindingMismatch", "input");
      const resources = await dashboardPageResources(resourceCatalog, scopes, signal, fixed.page);
      const candidate3 = prepareDashboardPage({ ...fixed, resources });
      entry.check();
      return this.snapshot(candidate3, entry.release, directory, scopes);
    });
    entry.check();
    return snapshot;
  }
  async prepareOfflineUpdate(resourceCatalog, input2, scopes, signal) {
    const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, input2, scopes, signal);
    signal?.throwIfAborted();
    return snapshot.candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = dashboardScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2));
    if (fixed.source !== null)
      object(fixed.source, "source");
    object(fixed.target, "target");
    object(fixed.baseline, "baseline");
    const entry = captureDashboardCatalogEntry(resourceCatalog, signal), directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const snapshot = await this.observe("Update", async () => {
      requireValue(fixed.baseline.proof === "OfflineFixture" && fixed.target.applicationId === fixed.target.listSetId, "DashboardOfflineBindingMismatch", "input");
      const resources = await dashboardPageResources(resourceCatalog, scopes, signal, fixed.baseline.definition.LayoutView, fixed.edits);
      const candidate3 = prepareDashboardPageUpdate({ ...fixed, resources });
      entry.check();
      return this.snapshot(candidate3, entry.release, directory, scopes);
    });
    entry.check();
    return snapshot;
  }
  snapshot(candidate3, release, releaseDirectory, allowedScopes) {
    this.validateCandidate(candidate3);
    const material2 = {
      kind: "DashboardPreparationSnapshot",
      formatVersion: "1.0",
      connection: this.connection,
      release,
      releaseDirectory,
      allowedScopes,
      candidate: candidate3
    };
    assertJson(material2);
    return deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
  }
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = dashboardScopes(allowedScopes, signal), entry = captureDashboardCatalogEntry(resourceCatalog, signal);
    assertJson(snapshot);
    const fixed = deepFreeze(structuredClone(snapshot));
    exact(fixed, ["kind", "formatVersion", "connection", "release", "releaseDirectory", "allowedScopes", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    assertJson(material2);
    requireValue(fixed.kind === "DashboardPreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, "catalog.releaseDirectory") && same26(fixed.allowedScopes, scopes) && sha256(snapshotHash) === contentHash(material2), "DashboardSnapshotMismatch", "snapshot");
    this.validateCandidate(fixed.candidate);
    const reread = await dashboardResources(resourceCatalog, scopes, signal, fixed.candidate.resources.some((r) => r.relativePath === DASHBOARD_BAR_CHART_SCHEMA), fixed.candidate.resources.some((r) => r.relativePath === DASHBOARD_DATA_LIST_SCHEMA), fixed.candidate.resources.some((r) => r.relativePath === DASHBOARD_PIE_CHART_SCHEMA), dashboardActionSteps.filter((t) => fixed.candidate.resources.some((r) => r.relativePath === "schemas/action/step/" + t + "/schema.json")), dashboardOptionalControls(fixed.candidate.resources));
    requireValue(same26(reread, fixed.candidate.resources), "DashboardSnapshotResourcesMismatch", "resources");
    entry.check();
    return fixed;
  }
  async prepareNativeUpdateContext(resourceCatalog, input2, allowedScopes, signal) {
    const entry = captureDashboardCatalogEntry(resourceCatalog, signal);
    assertJson(input2);
    exact(input2, ["preparation", "baseline"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    const material2 = {
      kind: "DashboardNativePreparationContext",
      formatVersion: "1.0",
      preparation,
      candidate: prepareNativeDashboardUpdate(preparation.candidate, fixed.baseline)
    };
    entry.check();
    return deepFreeze({ ...material2, contextHash: contentHash(material2) });
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    const entry = captureDashboardCatalogEntry(resourceCatalog, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "preparation", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "DashboardNativePreparationContext" && fixed.formatVersion === "1.0" && sha256(contextHash) === contentHash(material2), "DashboardNativeContextMismatch", "context");
    const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
    object(fixed.candidate, "candidate");
    requireValue(same26(fixed.candidate, prepareNativeDashboardUpdate(preparation.candidate, fixed.candidate.baseline)), "DashboardNativeCandidateMismatch", "candidate");
    entry.check();
    return fixed;
  }
  validateCandidate(p) {
    validateOfflineDashboardCandidate(p);
  }
  submitHandoff() {
    requireValue(false, "DashboardSaveUnconfirmed", "safePageCarrier/formalDashboardReceipt");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "DashboardNativeBaselineUnconfirmed", "formalDashboardIdentity/independentCompleteRead");
  }
};

// dist/runtime/native-agent-copilot.js
import { performance as performance13 } from "node:perf_hooks";
import { randomUUID as randomUUID13 } from "node:crypto";
deepFreeze(native_agent_copilot_generated_default);
function akAgentScopes(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes) && allowedScopes.every((s) => typeof s === "string"), "AkAgentAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const [path] of AKAGENT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
function captureAkAgentCatalogEntry(resourceCatalog, signal) {
  const binding = captureCatalogLock(resourceCatalog, "AkAgentCatalogEntryChanged", signal);
  const catalog = resourceCatalog;
  const releaseDirectory = catalog.releaseDirectory;
  const check2 = () => {
    binding.check();
    requireValue(catalog.releaseDirectory === releaseDirectory, "AkAgentCatalogEntryChanged", "catalog.releaseDirectory");
  };
  return { release: binding.release, releaseDirectory, check: check2 };
}
async function akAgentResources(resourceCatalog, allowedScopes, signal) {
  const scopes = akAgentScopes(allowedScopes, signal), source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
  const resources = [];
  for (const [path, kind] of AKAGENT_RESOURCE_REQUIREMENTS) {
    const document = await source3.read(path, scopes, signal);
    requireValue(document.kind === kind, "AkAgentResourceMetadataMismatch", path);
    resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
  }
  validateFixedAkAgentResources(resources);
  return deepFreeze(resources);
}
var AkAgentAdapter = class {
  agentKind;
  logger;
  connection;
  constructor(agentKind, connection3, logger) {
    this.agentKind = agentKind;
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "AkAgentAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: this.agentKind === "AIAgent" ? "agent.definition" : "copilot.definition",
      type: this.agentKind === "AIAgent" ? 0 : 1,
      offlineCreate: true,
      offlineNarrowUpdate: true,
      carrierCodec: true,
      queryItemsBinding: "OfflineCandidate",
      knowledgeBinding: "OfflineFixtureOnly",
      preparationSnapshots: true,
      restoreOriginalRelease: true,
      nativeSubmit: false,
      nativeBaselineRead: false,
      formalIdentityConfirmed: false,
      connectionConfiguration: "HostOnly",
      publication: false,
      deployment: false,
      nativeToolsRunProven: false,
      nativeKnowledgeRunProven: false,
      restoreRunProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_agent_copilot_generated_default.saveSemantics
    });
  }
  async observe(operation4, work) {
    const start = performance13.now(), id2 = randomUUID13(), context2 = { requestId: id2, traceId: id2, objectKind: this.agentKind, operation: operation4 };
    this.logger?.log({ level: "INFO", event: "stage.started", component: "HostMcpAdapter", phase: "prepare", context: context2 });
    try {
      const result = await work();
      this.logger?.log({
        level: "INFO",
        event: "stage.finished",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance13.now() - start,
        status: "OfflineCandidate",
        counters: { mcpCalls: 0, modelCalls: 0 }
      });
      return result;
    } catch (e) {
      this.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance13.now() - start,
        counters: { mcpCalls: 0, modelCalls: 0 },
        errorCode: e instanceof ProtocolError ? e.code : "AkAgentPreparationFailed"
      });
      throw e;
    }
  }
  async prepare(resourceCatalog, input2, allowedScopes, operation4, signal) {
    const scopes = akAgentScopes(allowedScopes, signal);
    assertJson(input2);
    object(input2, "input");
    const fixed = deepFreeze(structuredClone(input2)), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
    const result = await this.observe(operation4, async () => {
      validateFixedAkAgentInput(fixed, this.agentKind);
      const complete = { ...fixed, resources: await akAgentResources(resourceCatalog, scopes, signal) };
      const candidate3 = operation4 === "Create" ? prepareAkAgentCreate(complete) : prepareAkAgentUpdate(complete);
      entry.check();
      return this.validateCandidate(candidate3);
    });
    entry.check();
    return result;
  }
  async prepareOfflineCreate(resourceCatalog, input2, scopes, signal) {
    return this.prepare(resourceCatalog, input2, scopes, "Create", signal);
  }
  async prepareOfflineUpdate(resourceCatalog, input2, scopes, signal) {
    return this.prepare(resourceCatalog, input2, scopes, "Update", signal);
  }
  snapshot(candidate3, release, directory, scopes) {
    const material2 = {
      kind: "AkAgentPreparationSnapshot",
      formatVersion: "1.0",
      agentKind: this.agentKind,
      connection: this.connection,
      release,
      releaseDirectory: directory,
      allowedScopes: scopes,
      candidate: candidate3
    };
    return deepFreeze({ ...material2, snapshotHash: contentHash(material2) });
  }
  async prepareCreateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
    const directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const result = await this.prepareOfflineCreate(resourceCatalog, input2, scopes, signal);
    entry.check();
    return this.snapshot(result.prepared, entry.release, directory, scopes);
  }
  async prepareUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
    const directory = text(entry.releaseDirectory, "catalog.releaseDirectory");
    const result = await this.prepareOfflineUpdate(resourceCatalog, input2, scopes, signal);
    entry.check();
    return this.snapshot(result.prepared, entry.release, directory, scopes);
  }
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
    assertJson(snapshot);
    const fixed = deepFreeze(structuredClone(snapshot));
    exact(fixed, ["kind", "formatVersion", "agentKind", "connection", "release", "releaseDirectory", "allowedScopes", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    requireValue(fixed.kind === "AkAgentPreparationSnapshot" && fixed.formatVersion === "1.0" && fixed.agentKind === this.agentKind && same26(fixed.connection, this.connection) && same26(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, "catalog.releaseDirectory") && same26(fixed.allowedScopes, scopes) && sha256(snapshotHash) === contentHash(material2), "AkAgentSnapshotMismatch", "snapshot");
    this.validateCandidate(fixed.candidate);
    const reread = await akAgentResources(resourceCatalog, scopes, signal);
    requireValue(same26(reread, fixed.candidate.input.resources), "AkAgentSnapshotResourcesMismatch", "resources");
    entry.check();
    return fixed;
  }
  validateCandidate(candidate3) {
    return encodeValidatedAkAgentCandidate(candidate3, this.agentKind);
  }
  submitHandoff() {
    requireValue(false, "AkAgentSaveUnconfirmed", "safeDraftPayload/formalOwnIdentity");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "AkAgentNativeBaselineUnconfirmed", "ownIdentity/independentCompleteRead");
  }
};
var NativeAgentAdapter = class extends AkAgentAdapter {
  constructor(connection3, logger) {
    super("AIAgent", connection3, logger);
  }
};
var NativeCopilotAdapter = class extends AkAgentAdapter {
  constructor(connection3, logger) {
    super("Copilot", connection3, logger);
  }
};

// dist/runtime/cli-object-plan.js
import { isAbsolute as isAbsolute3, join as join11, relative as relative2, resolve as resolve7, sep as sep2 } from "node:path";

// dist/runtime/workflow-publication-store.js
import { randomUUID as randomUUID14 } from "node:crypto";
import { join as join10 } from "node:path";

// dist/runtime/workflow-host-authority.js
function checkWorkflowHostContract(host, release, identity2, toolName, contractHash, signal) {
  signal?.throwIfAborted();
  requireValue(same26(host.connection, connectionOf(identity2)), "WorkflowHostConnectionMismatch", "connection");
  requireValue(host.registeredContractHashes[toolName] && release.contractHashes.includes(contractHash), "WorkflowHostToolContractMismatch", "tool");
}
async function withWorkflowHostAction(host, release, action, execute, signal) {
  const fixed = deepFreeze(structuredClone(action));
  const check2 = () => checkWorkflowHostContract(host, release, fixed.identity, fixed.registeredToolName, fixed.contractHash, signal);
  check2();
  let operation4;
  await host.withAuthorizedCall(fixed, (dispatch) => {
    check2();
    requireValue(!operation4 && typeof dispatch === "function", "WorkflowHostAuthorityRequired", "host");
    let dispatched = false;
    operation4 = execute(async (transportSignal) => {
      check2();
      transportSignal?.throwIfAborted();
      requireValue(!dispatched, "WorkflowHostCallAlreadyDispatched", "host");
      dispatched = true;
      const raw2 = await dispatch(transportSignal);
      asJson3(raw2);
      return deepFreeze(structuredClone(raw2));
    });
    return operation4;
  }, signal);
  requireValue(operation4, "WorkflowHostAuthorityRequired", "host");
  return operation4;
}

// dist/runtime/workflow-publication-store.js
var WORKFLOW_PUBLISH_COMMAND = "workflow host-publish-definition";
var WORKFLOW_PUBLICATION_STATUS_COMMAND = "workflow host-publication-status";
var SCHEDULED_PUBLICATION_COMMANDS = {
  prepare: "scheduled publication-prepare",
  claim: "scheduled publication-claim",
  accept: "scheduled publication-accept",
  status: "scheduled publication-status"
};
var publishTool = registeredTool("appbuilder_component_publish");
var componentRead = registeredTool("appbuilder_component_get");
var bundleRead = registeredTool("appbuilder_list_object_get");
var WORKFLOW_PUBLICATION_CONTRACTS = deepFreeze({
  [publishTool]: WORKFLOW_LIFECYCLE_TOOLS[pinnedTool("appbuilder_component_publish")].declarationHash,
  [componentRead]: native_workflow_generated_default.tools[pinnedTool("appbuilder_component_get")].declarationHash,
  [bundleRead]: native_bundle_generated_default.tools[pinnedTool("appbuilder_list_object_get")].declarationHash
});
function workflowPublicationSource(request) {
  const input2 = request.candidate.input;
  requireValue(input2.objectKind === "Workflow" || input2.objectKind === "ListWorkflowBundle", "WorkflowPublicationSourceRequired", "request");
  return input2;
}
function nonNullFields(value) {
  return Object.fromEntries(Object.entries(object(value, "carrier")).filter(([, entry]) => entry !== null));
}
function matchesBaseline(request, response3, signal) {
  const input2 = workflowPublicationSource(request), target2 = input2.target, args = object(request.arguments, "save");
  const body = object(parseMcpBody(response3), "draft response"), data3 = object(body.Data, "draft");
  requireValue(body.Status === 0, "WorkflowPublicationBaselineUnconfirmed", "draft");
  const bundle = input2.objectKind === "ListWorkflowBundle";
  const native = bundle ? object(data3.WorkflowBundle, "WorkflowBundle") : data3;
  const submitted = bundle ? object(object(object(args.input, "input").Definition, "definition").WorkflowBundle, "WorkflowBundle") : object(args.detail, "detail");
  if (bundle) {
    exact(native, ["Workflow", "Mapping", "Triggers"], [], "WorkflowBundle");
    requireValue(same26(nonNullFields(native.Mapping), nonNullFields(submitted.Mapping)) && Array.isArray(native.Triggers) && Array.isArray(submitted.Triggers) && same26(native.Triggers.map(nonNullFields), submitted.Triggers.map(nonNullFields)), "WorkflowPublicationBundleChanged", "mapping/triggers");
  }
  const carrier2 = bundle ? object(native.Workflow, "Workflow") : native;
  const saved = bundle ? object(submitted.Workflow, "saved workflow") : submitted;
  const raw2 = Object.fromEntries(Object.entries(carrier2).map(([name, value]) => [name, asJson3(value)]));
  const current = input2.objectKind === "Workflow" && input2.target.workflowType === 2 ? nonNullFields(readNativeApprovalBaseline(raw2, input2.target, input2.publication, signal).normalized) : nonNullFields(raw2);
  const workflowType = input2.objectKind === "ListWorkflowBundle" ? 1 : input2.target.workflowType;
  const listId = input2.objectKind === "ListWorkflowBundle" ? input2.target.listId : "0";
  const draftEdit = input2.objectKind === "Workflow" ? input2.preparation.kind === "ApprovalDraftEdit" || input2.preparation.kind === "ScheduledDraftEdit" : input2.preparation.kind === "DefinitionEdit";
  requireValue(String(current.AppID) === String(target2.appId) && String(current.WorkflowType) === String(workflowType) && current.ProcModelID === target2.workflowId && current.Key === target2.key && current.ListID === listId && (draftEdit || current.Deployed === false && String(current.Status) === "0" && current.DeployedDefID === "0"), "WorkflowPublicationBaselineTargetMismatch", "carrier");
  const expected = { ...nonNullFields(saved), ListID: listId };
  if (workflowType === 3 && draftEdit) {
    requireValue(response3.isError !== true && current.Deployed === false && saved.Deployed === false && same26(JSON.parse(readWorkflowResource(text(current.DefResource, "DefResource"), signal).text), JSON.parse(readWorkflowResource(text(saved.DefResource, "DefResource"), signal).text)) && same26(JSON.parse(text(current.Settings, "Settings")), JSON.parse(text(saved.Settings, "Settings"))), "WorkflowPublicationDraftChanged", "definition");
    current.DefResource = saved.DefResource;
    current.Settings = saved.Settings;
    expected.AppID = target2.appId;
    expected.WorkflowType = 3;
  }
  if (bundle && draftEdit && current.DefResource !== saved.DefResource) {
    const decoded = structuredClone(decodeListWorkflowDefinition(text(current.DefResource, "DefResource"), signal).definition);
    if (decoded.listInfo != null)
      requireValue(object(decoded.listInfo, "listInfo").ListID === listId, "WorkflowPublicationDraftChanged", "listInfo");
    delete decoded.listInfo;
    delete decoded.listFields;
    requireValue(same26(decoded, decodeListWorkflowDefinition(text(saved.DefResource, "DefResource"), signal).definition), "WorkflowPublicationDraftChanged", "definition");
    current.DefResource = saved.DefResource;
  }
  const normalized = { ...current, AppID: target2.appId, WorkflowType: workflowType, Status: draftEdit ? current.Status : 0, Deployed: false };
  requireValue(same26(normalized, expected), "WorkflowPublicationDraftChanged", "carrier");
  return contentHash(asJson3(data3));
}
async function verifyWorkflowPublicationBaseline(host, release, identity2, request, use, signal) {
  const scopedHost = host;
  requireValue(typeof scopedHost.withCurrentWorkflowDraft === "function" || typeof scopedHost.readWorkflowDraft === "function", "WorkflowPublicationDraftReadRequired", "host");
  const input2 = workflowPublicationSource(request), target2 = input2.target;
  const key2 = { applicationId: target2.applicationId, workflowId: target2.workflowId, key: target2.key };
  const registeredToolName = input2.objectKind === "ListWorkflowBundle" ? bundleRead : componentRead;
  const args = input2.objectKind === "ListWorkflowBundle" ? { applicationId: key2.applicationId, listId: input2.target.listId, objectId: input2.target.objectId, kind: "WorkflowBundle" } : { applicationId: key2.applicationId, componentId: key2.workflowId, componentType: input2.target.workflowType === 2 ? "ApprovalForm" : "ScheduleForm" };
  const read3 = deepFreeze({
    identity: identity2,
    target: key2,
    savedRequestHash: request.requestHash,
    registeredToolName,
    contractHash: WORKFLOW_PUBLICATION_CONTRACTS[registeredToolName],
    arguments: asJson3(args)
  });
  const check2 = () => checkWorkflowHostContract(host, release, identity2, registeredToolName, read3.contractHash, signal);
  check2();
  let consumed = false;
  let operation4;
  const useRead = (response3) => {
    requireValue(!consumed, "WorkflowPublicationReadAlreadyUsed", "draft");
    consumed = true;
    check2();
    operation4 = use(matchesBaseline(request, response3, signal));
    return operation4;
  };
  if (scopedHost.withCurrentWorkflowDraft)
    await scopedHost.withCurrentWorkflowDraft(read3, useRead, signal);
  else
    await useRead(await scopedHost.readWorkflowDraft(read3, signal));
  requireValue(operation4, "WorkflowPublicationBaselineUnconfirmed", "host");
  return operation4;
}
function claimPath(store, identity2, target2, prefix2 = "workflow-publication") {
  return join10(store.directory, `${prefix2}-${contentHash(asJson3({
    environment: identity2.environment,
    endpoint: identity2.endpoint,
    applicationId: target2.applicationId,
    workflowId: target2.workflowId
  }))}.json`);
}
async function loadClaim(path) {
  try {
    const envelope = exact(JSON.parse(await readPrivate(path)), ["record", "recordHash"], [], "workflow publication");
    requireValue(envelope.recordHash === contentHash(asJson3(envelope.record)), "WorkflowPublicationRecordMismatch", "record");
    return envelope.record;
  } catch (error2) {
    if (errorCode(error2) === "ENOENT")
      return null;
    throw error2;
  }
}
async function ensureNoWorkflowPublicationClaim(store, identity2, target2) {
  requireValue(!await loadClaim(claimPath(store, identity2, target2)), "WorkflowPublicationAlreadyClaimed", "target");
  requireValue(!(await scheduledPublicationHistory(store, identity2, target2)).some(scheduledPublicationUnresolved), "WorkflowPublicationAlreadyClaimed", "target");
}
function observe(response3, resourceId) {
  try {
    requireValue(response3.isError !== true, "WorkflowPublicationResponseError", "response");
    const body = exact(parseMcpBody(response3), ["Status", "ResourceId"], ["Code", "Message"], "receipt");
    if (body.ResourceId === resourceId && (body.Status === "Published" || body.Status === "Failed") && [body.Code, body.Message].every((value) => value === void 0 || value === null || typeof value === "string"))
      return { status: body.Status, resourceId, responseHash: contentHash(asJson3(response3)) };
  } catch {
    return { status: "Unknown", reason: "UnconfirmedResponse" };
  }
  return { status: "Unknown", reason: "UnconfirmedResponse" };
}
function scheduledPublicationRequest(identity2, target2) {
  checkIdentity(identity2);
  requireValue(matchesMcpEndpoint(identity2) && isNativeHost(identity2.host), "ScheduledPublicationHostMismatch", "identity");
  exact(target2, ["applicationId", "workflowId", "key"], ["listId"], "target");
  if (target2.listId !== void 0)
    int64(target2.listId, "target.listId");
  const args = { applicationId: int64(target2.applicationId), kind: "Workflow", resourceId: int64(target2.workflowId) };
  text(target2.key, "target.key");
  const descriptor = deepFreeze({
    identity: identity2,
    target: target2,
    registeredToolName: publishTool,
    contractHash: WORKFLOW_PUBLICATION_CONTRACTS[publishTool],
    arguments: args,
    policy: target2.listId === void 0 ? "PublishCurrentSavedSchedule" : "PublishCurrentSavedListWorkflow"
  });
  return deepFreeze({ ...descriptor, requestHash: contentHash(asJson3(descriptor)) });
}
var scheduledClaimPath = (store, identity2, target2) => claimPath(store, identity2, target2, "scheduled-publication");
function scheduledPublicationUnresolved(record3) {
  return !!record3.actionRef && (!record3.observation || record3.observation.status === "Unknown");
}
async function scheduledPublicationHistory(store, identity2, target2) {
  const path = scheduledClaimPath(store, identity2, target2);
  try {
    const envelope = exact(JSON.parse(await readPrivate(path)), ["history", "historyHash"], [], "publication history");
    requireValue(Array.isArray(envelope.history) && envelope.historyHash === contentHash(asJson3(envelope.history)), "ScheduledPublicationRecordMismatch", "history");
    const history = envelope.history;
    for (const { request } of history) {
      requireValue(scheduledClaimPath(store, request.identity, request.target) === path && same26(request, scheduledPublicationRequest(request.identity, request.target)), "ScheduledPublicationRecordMismatch", "request");
    }
    return history;
  } catch (error2) {
    if (errorCode(error2) === "ENOENT")
      return [];
    throw error2;
  }
}
var ScheduledWorkflowPublicationStore = class {
  store;
  writer;
  constructor(store) {
    this.store = store;
    this.writer = new LocalWriter(store.directory);
  }
  find(history, request) {
    const record3 = history.find((item) => item.request.identity.runId === request.identity.runId);
    requireValue(!record3 || same26(record3.request, request), "ScheduledPublicationRecordMismatch", "record");
    return record3;
  }
  async put(request, history) {
    await atomicReplace(scheduledClaimPath(this.store, request.identity, request.target), JSON.stringify({ history, historyHash: contentHash(asJson3(history)) }));
  }
  async checkRun(request, forDispatch) {
    const run = await this.store.loadRun(request.identity.runId);
    requireValue(same26(run.identity, request.identity) && (!forDispatch || !run.cancelled) && run.steps.some(({ definition }) => "applicationId" in definition.target && definition.target.applicationId === request.target.applicationId), "ScheduledPublicationRunMismatch", "run");
  }
  async prepare(identity2, target2, read3, signal) {
    const request = scheduledPublicationRequest(identity2, target2);
    exact(read3, ["toolName", "arguments", "response"], target2.listId ? ["bundleReadback"] : ["componentReadback"], "read");
    requireValue(read3.toolName === "appbuilder_workflow_metadata_get" && same26(read3.arguments, { applicationId: target2.applicationId, key: target2.key }), "ScheduledPublicationReadMismatch", "read");
    const data3 = object(parseMcpBody(read3.response), "workflow metadata");
    if (!target2.listId) {
      const run = await this.store.loadRun(identity2.runId);
      for (const step of run.steps) {
        const attempt = currentAttempt(step), source3 = attempt.prepared?.request;
        const input2 = source3?.candidate.input;
        if (!source3 || input2?.objectKind !== "Workflow" || input2.preparation.kind !== "ScheduledDraftEdit" || input2.target.workflowId !== target2.workflowId)
          continue;
        const saved = await this.store.confirmedSubmission(identity2.runId, step.definition.stepKey, attempt.attempt);
        requireValue(saved?.requestHash === source3.requestHash && input2.target.applicationId === target2.applicationId && input2.target.key === target2.key, "WorkflowPublicationSaveUnconfirmed", "source");
        requireValue(read3.componentReadback, "WorkflowPublicationDraftReadRequired", "componentReadback");
        matchesBaseline(source3, read3.componentReadback, signal);
      }
    }
    if (target2.listId) {
      const run = await this.store.loadRun(identity2.runId);
      for (const step of run.steps) {
        const source3 = currentAttempt(step).prepared?.request;
        const input2 = source3?.candidate.input;
        if (!source3 || input2?.objectKind !== "ListWorkflowBundle" || input2.preparation.kind !== "DefinitionEdit" || input2.target.workflowId !== target2.workflowId)
          continue;
        const submission = await this.store.confirmedSubmission(identity2.runId, step.definition.stepKey, currentAttempt(step).attempt);
        requireValue(submission?.requestHash === source3.requestHash && input2.target.listId === target2.listId && input2.target.applicationId === target2.applicationId && input2.target.key === target2.key, "WorkflowPublicationSaveUnconfirmed", "source");
        requireValue(read3.bundleReadback, "WorkflowPublicationDraftReadRequired", "bundleReadback");
        matchesBaseline(source3, read3.bundleReadback, signal);
      }
    }
    requireValue(data3.ListSetId === target2.applicationId && data3.Key === target2.key && read3.response.isError !== true && data3.ProcessModelId === target2.workflowId && (target2.listId === void 0 ? data3.WorkflowType === 3 : data3.WorkflowType === 1 && data3.ListId === target2.listId), "ScheduledPublicationTargetMismatch", "target");
    await this.writer.withWriter(async () => {
      await this.checkRun(request, true);
      const history = await scheduledPublicationHistory(this.store, identity2, target2), existing = this.find(history, request);
      requireValue(!existing?.actionRef, "ScheduledPublicationAlreadyClaimed", "run");
      signal?.throwIfAborted();
      if (!existing)
        await this.put(request, [...history, { request }]);
    });
    return request;
  }
  async claim(identity2, target2, approvedRequestHash, signal) {
    const request = scheduledPublicationRequest(identity2, target2);
    requireValue(sha256(approvedRequestHash) === request.requestHash, "ScheduledPublicationApprovalRequired", "approval");
    return this.writer.withWriter(async () => {
      await this.checkRun(request, true);
      const history = await scheduledPublicationHistory(this.store, identity2, target2), record3 = this.find(history, request);
      requireValue(record3 && !record3.actionRef, "ScheduledPublicationNotClaimable", "run");
      const legacy = await loadClaim(claimPath(this.store, identity2, target2));
      requireValue(!history.some(scheduledPublicationUnresolved) && legacy?.observation.status !== "Unknown", "ScheduledPublicationUnresolved", "target");
      signal?.throwIfAborted();
      const claim = { request, actionRef: randomUUID14() };
      await this.put(request, history.map((item) => item === record3 ? claim : item));
      return deepFreeze(claim);
    });
  }
  async accept(identity2, target2, actionRef, requestHash, response3) {
    const request = scheduledPublicationRequest(identity2, target2);
    return this.writer.withWriter(async () => {
      await this.checkRun(request, false);
      const history = await scheduledPublicationHistory(this.store, identity2, target2), record3 = this.find(history, request);
      requireValue(record3 && record3.actionRef === text(actionRef, "actionRef") && request.requestHash === sha256(requestHash) && !record3.observation, "ScheduledPublicationClaimMismatch", "claim");
      const observation = observe(response3, target2.workflowId);
      await this.put(request, history.map((item) => item === record3 ? { ...record3, observation } : item));
      return observation;
    });
  }
  async nextForCreatedListWorkflow(identity2, target2, mappingId) {
    return this.nextForWorkflow(identity2, target2, mappingId);
  }
  async nextForWorkflow(identity2, target2, mappingId) {
    const publication2 = await this.status(identity2, target2);
    const schedule2 = target2.listId === void 0;
    const input2 = { identity: identity2, directory: this.store.directory, [schedule2 ? "scheduledPublicationTarget" : "listPublicationTarget"]: target2 };
    if (publication2.status === "NotPrepared")
      return { publication: publication2, status: "AwaitingPublicationRead", next: {
        command: schedule2 ? "scheduled publication-prepare" : "bundle publication-prepare",
        input: input2,
        requiredInput: schedule2 ? "scheduledPublicationRead" : "listPublicationRead",
        calls: [
          { toolName: "appbuilder_workflow_metadata_get", arguments: { applicationId: target2.applicationId, key: target2.key } },
          ...schedule2 ? [{ toolName: "appbuilder_component_get", arguments: {
            applicationId: target2.applicationId,
            componentId: target2.workflowId,
            componentType: "ScheduleForm"
          } }] : [],
          ...mappingId ? [{ toolName: "appbuilder_list_object_get", arguments: {
            applicationId: target2.applicationId,
            listId: target2.listId,
            kind: "WorkflowBundle",
            objectId: mappingId
          } }] : []
        ]
      } };
    if (publication2.status === "Prepared")
      return { publication: publication2, status: "AwaitingPublication", next: {
        command: schedule2 ? "scheduled publication-claim" : "bundle publication-claim",
        input: { ...input2, approvedRequestHash: scheduledPublicationRequest(identity2, target2).requestHash }
      } };
    return { publication: publication2, status: publication2.status === "Published" ? "ReceiptsConfirmed" : publication2.status, next: null };
  }
  async status(identity2, target2) {
    const request = scheduledPublicationRequest(identity2, target2);
    await this.checkRun(request, false);
    const record3 = this.find(await scheduledPublicationHistory(this.store, identity2, target2), request);
    return record3?.observation ?? { status: record3?.actionRef ? "Unknown" : record3 ? "Prepared" : "NotPrepared" };
  }
};
async function recordWorkflowPublication(store, target2, action, dispatch, requireCurrent, signal) {
  const { identity: identity2, baselineHash } = action;
  requireValue(baselineHash && action.actionRef, "WorkflowPublicationClaimMismatch", "action");
  const path = claimPath(store, identity2, target2), writer = new LocalWriter(store.directory);
  const put = (record4) => atomicReplace(path, JSON.stringify({ record: record4, recordHash: contentHash(asJson3(record4)) }));
  const claimed = { action, baselineHash, observation: { status: "Unknown", reason: "ClaimedWithoutReceipt" } };
  await writer.withWriter(async () => {
    await requireCurrent();
    await ensureNoWorkflowPublicationClaim(store, identity2, target2);
    signal?.throwIfAborted();
    await put(claimed);
  });
  let response3;
  let observation;
  try {
    await requireCurrent();
    response3 = await dispatch();
    observation = observe(response3, target2.workflowId);
  } catch {
    response3 = { isError: true };
    observation = { status: "Unknown", reason: "TransportInterrupted" };
  }
  const record3 = { action, baselineHash, observation };
  await writer.withWriter(async () => {
    requireValue(same26(await loadClaim(path), claimed), "WorkflowPublicationRecordMismatch", "record");
    await put(record3);
  });
  return { record: deepFreeze(record3), response: response3 };
}
var WorkflowPublicationStore = class {
  release;
  host;
  #identity;
  constructor(identity2, release, host) {
    this.release = release;
    this.host = host;
    checkIdentity(identity2);
    this.#identity = deepFreeze(structuredClone(identity2));
  }
  async status(store, revision, stepKey, attempt, signal) {
    assertCliRelease(this.release, WORKFLOW_PUBLICATION_STATUS_COMMAND, { identity: this.#identity });
    const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
    const record3 = await loadClaim(claimPath(store, this.#identity, workflowPublicationSource(request).target));
    if (!record3 || !same26(record3.action.identity, this.#identity) || !same26(record3.action.source, { stepKey, attempt, requestHash: request.requestHash }))
      return null;
    return deepFreeze(record3);
  }
  async publish(store, revision, stepKey, attempt, signal) {
    assertCliRelease(this.release, WORKFLOW_PUBLISH_COMMAND, { identity: this.#identity });
    const host = this.host;
    requireValue(host && matchesMcpEndpoint(this.#identity), "WorkflowPublicationHostRequired", "host");
    const requireRun = async () => {
      const run = await store.loadRun(this.#identity.runId);
      requireValue(same26(run.identity, this.#identity) && run.revision === revision && !run.cancelled && !run.workflowLifecycle, "WorkflowPublicationRunMismatch", "run");
    };
    await requireRun();
    const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
    const input2 = workflowPublicationSource(request);
    requireValue(same26(input2.publication, captureAppPluginPublication(this.release)), "WorkflowPublicationReleaseMismatch", "release");
    const submission = await store.confirmedSubmission(this.#identity.runId, stepKey, attempt);
    const objectId = input2.objectKind === "ListWorkflowBundle" ? input2.target.objectId : input2.target.workflowId;
    requireValue(submission?.requestHash === request.requestHash && same26(submission.identity, this.#identity) && same26(submission.confirmedIds, [objectId]), "WorkflowPublicationSaveUnconfirmed", "source");
    const target2 = input2.target, identity2 = this.#identity;
    const resourceId = int64(target2.workflowId);
    await ensureNoWorkflowPublicationClaim(store, identity2, target2);
    return verifyWorkflowPublicationBaseline(host, this.release, identity2, request, async (baselineHash) => {
      const descriptor = {
        identity: identity2,
        operation: "PublishDefinition",
        registeredToolName: publishTool,
        contractHash: WORKFLOW_PUBLICATION_CONTRACTS[publishTool],
        arguments: { applicationId: target2.applicationId, kind: "Workflow", resourceId },
        source: { stepKey, attempt, requestHash: request.requestHash },
        actionRef: randomUUID14(),
        baselineHash
      };
      const action = deepFreeze({ ...descriptor, requestHash: contentHash(asJson3(descriptor)) });
      return withWorkflowHostAction(host, this.release, action, async (dispatch) => {
        const result = await recordWorkflowPublication(store, target2, action, () => dispatch(signal), requireRun, signal);
        return result.record;
      }, signal);
    }, signal);
  }
};

// dist/runtime/cli-object-plan.js
var OBJECT_PLAN_COMMAND_INPUTS = {
  "plan create": ["design"],
  "plan show": ["planId", "planHash"],
  "plan approve": ["planId", "planHash", "decision"],
  "plan start": ["planId", "planHash"],
  "plan next": ["planId", "planHash"],
  "plan prepare": ["planId", "planHash", "revision", "attempt"],
  "plan prepare-list-next": ["planId", "planHash", "revision", "listChildReads"]
};
async function editPublicForm(input2, invoke) {
  const { identity: identity2, directory, snapshots, publicFormTarget, publicFormReads, publicFormUpdateInput, review } = input2;
  const summary2 = nonblank3(input2.editSummary, "editSummary");
  requireValue(review === void 0 || typeof review === "boolean", "InvalidPublicFormReview", "review");
  requireValue(object(publicFormReads, "publicFormReads").existing, "PublicFormBaselineUnavailable", "publicFormReads.existing");
  requireValue(Array.isArray(snapshots) && snapshots.length === 1, "SnapshotBindingMismatch", "snapshots");
  const update = exact(publicFormUpdateInput, ["definition", "changedPaths"], ["fieldSource"], "publicFormUpdateInput");
  requireValue(Array.isArray(update.changedPaths) && update.changedPaths.length > 0, "InvalidPublicFormChangedPaths", "changedPaths");
  const paths = update.changedPaths.map((path) => text(path, "changedPaths"));
  const definition = object(update.definition, "definition");
  const textPaths = ["/Name", "/Desc", "/Resource/attrs/pageInfo"];
  const direct2 = review !== true && update.fieldSource === void 0 && paths.every((path) => textPaths.includes(path) && typeof readJsonPointer(definition, path) === "string");
  const stepKey = "update-public-form";
  const title = direct2 ? "Update the existing Public Form" : "Review changes to the existing Public Form";
  const draft = await invoke("plan create", { design: {
    object: "Public form",
    operation: "update",
    title,
    markdown: [
      "# " + title,
      "",
      summary2,
      "",
      "Requested definition paths",
      "",
      ...paths.map((path) => "- " + JSON.stringify(path))
    ].join("\n"),
    requirements: [{ sourceText: summary2, design: summary2, inputPaths: ["/publicFormUpdateInput/changedPaths", ...paths.filter((path) => readJsonPointer(definition, path) !== void 0).map((path) => "/publicFormUpdateInput/definition" + path)] }],
    execution: {
      actionId: "PublicForm/Save",
      command: "public-form prepare-update",
      input: {
        identity: identity2,
        ...directory === void 0 ? {} : { directory },
        snapshots,
        stepKey,
        publicFormOperation: "update",
        publicFormReads,
        publicFormUpdateInput
      },
      initialize: { stepKey, objectKind: "PublicForm", operation: "Update", target: publicFormTarget, dependencyStepKeys: [] }
    }
  } });
  const planHash = draft.planHash;
  if (!direct2)
    return invoke("plan next", { planHash });
  if (draft.status === "Draft")
    await invoke("plan approve", { planHash, decision: "direct" });
  let progress = await invoke("plan start", { planHash });
  const next = progress.next;
  if (next?.command === "plan prepare") {
    await invoke(next.command, next.input);
    progress = await invoke("plan next", { planHash });
  }
  return progress;
}
function cliRunDirectory(projectRoot, directory) {
  return resolve7(directory ?? join11(projectRoot, ".ai-builder/shared-builder/local"));
}
function nonblank3(value, path) {
  const result = text(value, path);
  requireValue(result.trim(), "IncompleteObjectPlan", path);
  return result;
}
function inputValue(input2, pointer) {
  const path = text(pointer, "inputPath");
  const value = readJsonPointer(input2, path);
  requireValue(value !== void 0, "UnmappedObjectPlanRequirement", path);
  return value;
}
async function preparationFor(design, operation4, actions3, release, commandInputs, projectRoot) {
  if (design.execution === void 0)
    return;
  const execution = exact(design.execution, ["actionId", "command", "input"], ["initialize"], "execution");
  const command = text(execution.command, "execution.command");
  const action = actions3?.find((item) => item.id === execution.actionId && item.path.prepare.includes(command));
  requireValue(action && commandInputs[command] && release.hostActions?.some((item) => item.id === action.id && item.toolName === action.toolName && item.path.prepare.includes(command)), "ObjectPlanExecutionUnavailable", "execution.command");
  const input2 = { ...exact(execution.input, ["identity"], [...commandInputs[command].filter((key2) => !["identity", "revision", "attempt"].includes(key2)), "directory"], "execution.input") };
  assertCliRelease(release, command, input2);
  let identity2 = input2.identity;
  if (execution.initialize !== void 0 && identity2 && identity2.planHash === void 0) {
    identity2 = { ...identity2, planHash: input2.listPlan ? basicListPlanHash(input2.listPlan) : identity2.runId };
    input2.identity = identity2;
  }
  checkIdentity(identity2);
  const directory = cliRunDirectory(projectRoot, input2.directory === void 0 ? void 0 : text(input2.directory, "directory"));
  const location = relative2(join11(projectRoot, ".ai-builder"), directory);
  requireValue(location && location !== ".." && !location.startsWith(".." + sep2) && !isAbsolute3(location), "StorePathEscape", "directory");
  let definitions;
  const initialize = execution.initialize !== void 0;
  if (initialize) {
    const step2 = command === "list prepare-create" && execution.initialize === "standard-list" ? basicListRootStep(input2.listPlan) : execution.initialize;
    checkDefinition(step2);
    requireValue(step2.dependencyStepKeys.length === 0 && !step2.identitySource, "ObjectPlanInitialStepRequired", "execution.initialize");
    definitions = [step2];
  } else {
    const store = await LocalStepStore.open({ directory, publication: release });
    const run = await store.loadRun(identity2.runId).catch((error2) => {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    });
    requireValue(run && same26(run.identity, identity2) && !run.cancelled, "ObjectPlanRunMismatch", "identity");
    definitions = run.steps.map((item) => item.definition);
  }
  const stepKey = command === "list prepare-create" ? "create-list" : text(input2.stepKey, "stepKey");
  if (command === "business-component prepare-definition") {
    const scope2 = exact(input2.scope, ["applicationId", "appId", "listSetId"], [], "execution.input.scope");
    const kind = text(input2.componentType, "execution.input.componentType");
    requireValue(action.id === kind + "/SaveScopedDefinition" && input2.operation === (operation4 === "create" ? "Create" : "Update"), "ObjectPlanOperationMismatch", stepKey);
    const anchor = definitions.find((item) => "applicationId" in item.target && item.target.applicationId === scope2.applicationId);
    requireValue(anchor, "BusinessComponentRunMismatch", "scope/applicationId");
    return {
      actionId: action.id,
      command,
      input: { ...input2, directory },
      step: anchor,
      identity: identity2,
      toolName: action.toolName,
      ...initialize ? { initialize } : {}
    };
  }
  const step = definitions.find((item) => item.stepKey === stepKey);
  requireValue(step && step.operation.toLowerCase() === operation4, "ObjectPlanOperationMismatch", stepKey);
  if (command === "workflow mcp-prepare-draft-edit") {
    const edit = object(input2.workflowDraftEdit, "workflowDraftEdit");
    const scheduled2 = action.id === "ScheduledWorkflow/SaveDefinition";
    requireValue(step.objectKind === "Workflow" && "workflowType" in step.target && step.target.workflowType === (scheduled2 ? 3 : 2) && edit.kind === (scheduled2 ? "ScheduledDefinition" : "Approval") && same26(edit.target, step.target), "ObjectPlanOperationMismatch", stepKey);
  }
  if (command === "list write prepare" && operation4 === "update") {
    const preparation = object(input2.preparation, "preparation");
    const child3 = object(preparation.input, "input");
    const library = String(design.object).startsWith("Document Library");
    requireValue(same26(child3.target, step.target) && step.target.listType === (library ? 16 : 1) && child3.kind === (step.objectKind === "BasicList" ? "List" : step.objectKind), "ObjectPlanOperationMismatch", stepKey);
  }
  if (design.object === "Document Library view" && operation4 === "create") {
    requireValue(step.objectKind === "View" && step.target.listType === 16, "ObjectPlanOperationMismatch", stepKey);
  }
  if (command === "public-form prepare" || command === "public-form prepare-update") {
    requireValue(step.objectKind === "PublicForm" && input2.publicFormOperation === operation4, "ObjectPlanOperationMismatch", "publicFormOperation");
  }
  if (command === "document prepare") {
    const kind = step.objectKind === "DocumentLibrary" ? "" : "/" + step.objectKind;
    requireValue(action.id === `DocumentLibrary${kind}/${step.operation}`, "ObjectPlanOperationMismatch", "execution.actionId");
  }
  if (command === "list prepare-child") {
    const kind = {
      "Fields/Create": "Fields",
      "Form/Create": "Form",
      "Form/Update": "Form",
      "FormDisplay/Update": "FormDisplay",
      "View/Update": "View",
      "Notification/Save": "Notification"
    }[action.id];
    requireValue(kind === step.objectKind, "ObjectPlanOperationMismatch", "execution.actionId");
  }
  if (command === "list write prepare" && step.objectKind === "Notification") {
    const preparation = object(input2.preparation, "preparation");
    if (step.operation === "Delete") {
      requireValue(action.id === "Notification/Delete" && preparation.kind === "NotificationDelete", "ObjectPlanOperationMismatch", "execution.actionId");
    } else {
      const child3 = object(preparation.input, "preparation.input");
      const patch = object(child3.patch, "preparation.input.patch");
      const expected = Object.hasOwn(patch, "Status") ? "Notification/SetStatus" : "Notification/UpdateDisabled";
      requireValue(action.id === expected && preparation.kind === "ChildDraft" && child3.kind === "Notification", "ObjectPlanOperationMismatch", "execution.actionId");
    }
  }
  let standardList;
  if (command === "list prepare-create" && input2.listDefaultTitles !== void 0) {
    const titles = exact(input2.listDefaultTitles, ["form", "view"], [], "listDefaultTitles");
    const formTitle = nonblank3(titles.form, "listDefaultTitles.form"), viewTitle = nonblank3(titles.view, "listDefaultTitles.view");
    const plan2 = input2.listPlan;
    requireValue(release.commands.includes("plan prepare-list-next") && !plan2.notificationId && basicListPlanHash(plan2) === identity2.planHash, "StandardListCreationOutsideScope", "listPlan");
    const reads = exact(input2.listCreateReads, ["contract", "components", "preflight"], [], "listCreateReads");
    const preflight = exact(reads.preflight, ["defaults", "contracts"], [], "preflight");
    requireValue(preflight.defaults === "create", "StandardListCreationOutsideScope", "listCreateReads.preflight.defaults");
    const steps = [
      { stepKey: "create-list", actionId: "BasicList/Create" },
      ...plan2.fields.length ? [{ stepKey: "fields", actionId: "Fields/Create" }] : [],
      { stepKey: "default-form", actionId: "Form/Create" },
      { stepKey: "default-view", actionId: "View/Create" },
      { stepKey: "display", actionId: "FormDisplay/Update" }
    ];
    for (const { actionId } of steps) {
      requireValue(release.hostActions?.some((entry) => entry.id === actionId), "ObjectPlanExecutionUnavailable", actionId);
    }
    const checked = listCreatePreflight(plan2, preflight.defaults, preflight.contracts);
    requireValue(checked.status === "Ready", checked.status === "Failed" ? checked.error.code : "ListCreatePreflightRequired", checked.status === "Failed" ? checked.error.operations.map((operation5) => operation5.id).join(", ") : "listCreateReads.preflight");
    const lookupSources = listFieldLookupReads(plan2).map((call) => call.arguments);
    standardList = {
      steps,
      fields: plan2.fields,
      ...lookupSources.length ? { lookupSources } : {},
      form: { title: formTitle, fields: checked.defaultFields.form },
      view: { title: viewTitle, columns: checked.defaultFields.view },
      displayModes: ["add", "edit", "view"]
    };
  }
  if (initialize && command === "list prepare-create") {
    const listPlan = input2.listPlan;
    requireValue(basicListPlanHash(listPlan) === identity2.planHash && same26(step, basicListRootStep(listPlan)), "ListPlanBindingMismatch", "execution.initialize");
    requireValue(execution.initialize !== "standard-list" || standardList, "StandardListCreationOutsideScope", "execution.initialize");
  }
  return { actionId: action.id, command, ...standardList ? { standardList } : {}, input: { ...input2, directory }, step, identity: identity2, toolName: action.toolName, ...initialize ? { initialize } : {} };
}
function completeFormDraft(execution) {
  if (execution.step.objectKind !== "Form")
    return;
  const input2 = execution.input;
  const child3 = execution.command === "list prepare-child";
  const owner = child3 ? input2.listChildInput : input2;
  const key2 = child3 ? execution.step.operation === "Create" ? "formCreate" : "form" : execution.command === "form prepare-existing-fields" ? "existingFieldsFormInput" : execution.step.operation === "Create" ? "formInput" : "formUpdateInput";
  const draft = owner?.[key2];
  if (!draft?.definition)
    return;
  return { definition: draft.definition, replace(definition) {
    const changed = { ...draft, definition };
    if (child3)
      input2.listChildInput = { ...owner, [key2]: changed };
    else
      input2[key2] = changed;
  } };
}
async function buildPlan(raw2, release, commandInputs, projectRoot) {
  const publication2 = cliObjectPlanPublication(release);
  const design = exact(raw2, ["object", "operation", "title", "markdown", "requirements"], ["unresolved", "deferred", "execution", "skipPublish"], "design");
  const objectName = text(design.object, "design.object"), operation4 = text(design.operation, "design.operation");
  const route2 = publication2.routes.routes.find((item) => item.object === objectName);
  requireValue(route2 && (operation4 === "create" || operation4 === "update" || operation4 === "delete" && objectName === "List notification") && Object.hasOwn(route2.operations, operation4), "ObjectPlanRouteUnavailable", "design");
  const execution = await preparationFor(design, operation4, route2.operations[operation4].hostActions, release, commandInputs, projectRoot);
  const unresolved2 = design.unresolved ?? [];
  requireValue(Array.isArray(unresolved2), "InvalidObjectPlan", "unresolved");
  requireValue(Array.isArray(design.requirements) && design.requirements.length > 0, "IncompleteObjectPlan", "requirements");
  const requirements2 = design.requirements.map((entry) => {
    const requirement = exact(entry, ["sourceText", "design"], ["inputPaths", "requestAssertions", "definitionChecks"], "requirement");
    const paths = requirement.inputPaths ?? [];
    requireValue(Array.isArray(paths), "UnmappedObjectPlanRequirement", "requirement");
    requireValue(execution || paths.length === 0, "ObjectPlanExecutionUnavailable", "requirement");
    return {
      sourceText: nonblank3(requirement.sourceText, "sourceText"),
      design: nonblank3(requirement.design, "requirement.design"),
      ...requirement.definitionChecks === void 0 ? {} : { definitionChecks: readDefinitionChecks(requirement.definitionChecks) },
      paths
    };
  });
  if (execution && operation4 === "create" && requirements2.some((requirement) => requirement.definitionChecks?.length)) {
    const form = completeFormDraft(execution);
    if (form) {
      const definition = completeNewFormRequiredFlags(form.definition, requirements2, execution.step.stepKey);
      if (definition !== form.definition)
        form.replace(definition);
    }
  }
  const mappedRequirements = requirements2.map(({ paths, ...requirement }) => ({
    ...requirement,
    inputs: paths.map((path) => ({ path: text(path, "inputPath"), value: inputValue(execution.input, path) }))
  }));
  const blockers = unresolved2.map((item) => nonblank3(item, "unresolved"));
  const deferred = design.deferred ?? [];
  requireValue(Array.isArray(deferred), "InvalidObjectPlan", "deferred");
  const deferredItems = deferred.map((item) => nonblank3(item, "deferred"));
  const sections = [nonblank3(design.markdown, "markdown")];
  if (execution?.command === "list prepare-create") {
    const view = execution.standardList?.view;
    sections.push("## Required list components", "Completion requires the list, planned fields, default form, default view and form display bindings.", view ? `Default view: ${view.title} (${view.columns.join(", ")})` : "Plan the child actions separately and confirm the default view before reporting completion.");
  }
  const listCreate = objectName === "List Workflow" && operation4 === "create";
  const listEdit = objectName === "List Workflow" && operation4 === "update" && execution?.input.bundleStorePreparation?.kind === "DefinitionEdit";
  const scheduleEdit = execution?.actionId === "ScheduledWorkflow/SaveDefinition";
  if (scheduleEdit) {
    for (const requirement of requirements2)
      requireValue(requirement.definitionChecks?.length && requirement.definitionChecks.every((check2) => !("issue" in check2) && !check2.binding && (!check2.stepKey || check2.stepKey === execution.step.stepKey) && /^\/(Name|Description|Settings|definitionJson)(\/|$)/.test(check2.path)), "ScheduledDefinitionChecksRequired", "requirements.definitionChecks");
  }
  if (execution && (listCreate || listEdit)) {
    for (const requirement of requirements2) {
      requireValue(requirement.definitionChecks?.length && requirement.definitionChecks.every((check2) => !("issue" in check2) && !check2.binding && (!check2.stepKey || check2.stepKey === execution.step.stepKey) && /^\/(Workflow\/definitionJson|Triggers|Mapping|Workflow\/(Name|Description))(\/|$)/.test(check2.path)), "ListWorkflowDefinitionChecksRequired", "requirements.definitionChecks");
    }
  }
  const scheduleRead = scheduleEdit ? object(object(execution.input.workflowDraftReads, "workflowDraftReads").baselineRead, "baselineRead") : void 0;
  const publishedSchedule = scheduleRead && object(parseMcpBody(scheduleRead), "response").Data;
  const revisePublished = scheduleEdit ? object(publishedSchedule, "Data").DeployedDefID !== "0" : listEdit && readJsonPointer(execution.input, "/bundleStorePreparation/baseline/Workflow/DeployedDefID") !== "0";
  requireValue(design.skipPublish === void 0 || (listCreate || listEdit || scheduleEdit) && typeof design.skipPublish === "boolean", "InvalidObjectPlanPublication", "design.skipPublish");
  const publishAfterCreate = (listCreate || revisePublished || (listEdit || scheduleEdit) && design.skipPublish === false) && design.skipPublish !== true && route2.operations.publish?.hostActions?.some((action) => action.id === (scheduleEdit ? "ScheduledWorkflow/Publish" : "WorkflowBundle/Publish")) === true;
  if (scheduleEdit)
    sections.push("## Publication", publishAfterCreate ? "Verify the saved draft and publish this scheduled workflow. Activation remains separate." : "Save as a draft only.");
  else if (publishAfterCreate)
    sections.push("## Publication", "After the save is confirmed, publish this list workflow and verify its publication receipt.");
  else if (listCreate || listEdit)
    sections.push("## Publication", design.skipPublish || listEdit && !revisePublished ? "Save as a draft only." : "This release has no list workflow publication action.");
  if (objectName === "Dashboard" && operation4 === "create" && execution) {
    const page = readJsonPointer(execution.input, "/dashboardSaveInput/intent/create/page/children");
    const loose = Array.isArray(page) && page.some((node) => node && typeof node === "object" && !Array.isArray(node) && ["summary", "bar-chart", "pie-chart", "dashboard-chart", "collection", "data-list"].includes(String(node.type)));
    if (loose)
      sections.push("## Dashboard layout review", "The draft places business controls directly at the page root. Compare their visible titles and grouping with the approved design. The local builder dashboard-layout command assembles the standard Builder templates.");
  }
  if (blockers.length)
    sections.push("## Unresolved prerequisites", blockers.join("\n"));
  if (deferredItems.length)
    sections.push("## Deferred requirements", deferredItems.join("\n"));
  return {
    formatVersion: "1.0",
    manifestHash: publication2.manifestHash,
    environment: release.environment,
    object: objectName,
    operation: operation4,
    planner: route2.operations[operation4].profiles?.planner ?? route2.planner,
    title: nonblank3(design.title, "title"),
    markdown: sections.join("\n\n"),
    requirements: mappedRequirements,
    unresolved: blockers,
    ...publishAfterCreate ? { publishAfterCreate } : {},
    ...deferredItems.length ? { deferred: deferredItems } : {},
    ...execution ? { execution } : {}
  };
}
async function readRecord(path) {
  try {
    return await readPrivate(path);
  } catch (error2) {
    if (errorCode(error2) !== "ENOENT")
      throw error2;
  }
}
async function publishRecord(path, value, conflict) {
  try {
    await createPrivateFile(path, value);
  } catch (error2) {
    if (errorCode(error2) !== "EEXIST")
      throw error2;
    requireValue(await readRecord(path) === value, conflict, "planHash");
  }
}
async function saveObjectPlan(directory, plan2) {
  const scope2 = (plan2.execution?.identity.runId ?? plan2.object).toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 64);
  const bytes = canonicalJson(plan2);
  for (let revision = 1; ; revision++) {
    const id2 = "plan-" + scope2 + "-" + revision;
    const path = join11(directory, id2 + ".json");
    const existing = await readRecord(path);
    if (existing === bytes)
      return id2;
    if (existing !== void 0)
      continue;
    try {
      await createPrivateFile(path, bytes);
      return id2;
    } catch (error2) {
      if (errorCode(error2) !== "EEXIST")
        throw error2;
      if (await readRecord(path) === bytes)
        return id2;
    }
  }
}
async function executeObjectPlanCommand(command, raw2, projectRoot, release, commandInputs, prepare2, signal) {
  requireValue(release && cliObjectPlanPublication(release), "ObjectPlanPublicationRequired", "release");
  signal?.throwIfAborted();
  assertJson(raw2);
  const keys2 = OBJECT_PLAN_COMMAND_INPUTS[command];
  const optional = keys2.filter((key2) => key2 === "attempt" || key2 === "planHash" || key2 === "planId");
  const input2 = deepFreeze(structuredClone(exact(raw2, keys2.filter((key2) => !optional.includes(key2)), optional, "input")));
  const directory = await privateDirectory(join11(projectRoot, ".ai-builder/shared-builder/plans"));
  requireValue(input2.planHash === void 0 || input2.planId === void 0 || input2.planHash === input2.planId, "ObjectPlanIdMismatch", "planId");
  const draft = command === "plan create" ? await buildPlan(input2.design, release, commandInputs, projectRoot) : void 0;
  const planHash = draft ? await saveObjectPlan(directory, draft) : objectPlanId(input2.planId ?? input2.planHash);
  const legacy = !planHash.startsWith("plan-");
  const path = join11(directory, planHash + ".json"), approvalPath = join11(directory, planHash + ".approval.json");
  const bytes = await readRecord(path);
  requireValue(bytes, "ObjectPlanNotFound", "planHash");
  if (!legacy) {
    const snapshotPath = join11(directory, planHash + ".review.json");
    if (draft)
      await publishRecord(snapshotPath, canonicalJson(draft), "ObjectPlanIntegrityMismatch");
    requireValue(await readRecord(snapshotPath) === bytes, "ObjectPlanIntegrityMismatch", "planId");
  }
  const plan2 = JSON.parse(bytes);
  const markdownPath = legacy ? join11(directory, planHash + ".md") : join11(await privateDirectory(join11(directory, planHash)), "plan.md");
  if (legacy)
    requireValue(planHash === contentHash(plan2), "ObjectPlanIntegrityMismatch", "planHash");
  await publishRecord(markdownPath, plan2.markdown, "ObjectPlanMarkdownMismatch");
  const show = (approval2) => {
    const { execution: execution2, ...design } = plan2;
    const checks2 = execution2 ? planDefinitionEvidence(plan2.requirements, execution2.step.stepKey, (key2) => key2 === execution2.step.stepKey ? completeFormDraft(execution2)?.definition : void 0) : {};
    return { ...checks2, status: approval2 ? "Approved" : "Draft", planId: planHash, planHash, planFile: relative2(projectRoot, path), markdownFile: relative2(projectRoot, markdownPath), approval: approval2 ?? null, plan: {
      ...design,
      execution: execution2 ? {
        command: execution2.command,
        actionId: execution2.actionId,
        step: execution2.step,
        initializesRun: execution2.initialize === true,
        ...execution2.standardList ? { standardList: execution2.standardList } : {}
      } : null
    } };
  };
  if (command === "plan approve") {
    requireValue(input2.decision === "reviewed" || input2.decision === "direct", "InvalidObjectPlanDecision", "decision");
    requireValue(plan2.manifestHash === cliObjectPlanPublication(release).manifestHash, "ObjectPlanPublicationMismatch", "planHash");
    requireValue(plan2.unresolved.length === 0, "IncompleteObjectPlan", "unresolved");
    await publishRecord(approvalPath, input2.decision, "ObjectPlanAlreadyApproved");
  }
  const approval = await readRecord(approvalPath);
  requireValue(approval === void 0 || approval === "reviewed" || approval === "direct", "ObjectPlanIntegrityMismatch", "approval");
  if (command === "plan next" && !approval)
    return { ...show(), next: plan2.unresolved.length ? null : { command: "plan approve", input: { planId: planHash }, requiresUserApproval: true } };
  if (command === "plan next" && !plan2.execution)
    return { ...show(approval), next: null, executionStatus: "GuidanceOnly" };
  if (command === "plan start" || command === "plan next") {
    requireValue(approval, "ObjectPlanApprovalRequired", "planHash");
    requireValue(plan2.manifestHash === cliObjectPlanPublication(release).manifestHash, "ObjectPlanPublicationMismatch", "planHash");
    const execution2 = plan2.execution;
    requireValue(execution2, "ObjectPlanExecutionUnavailable", "planHash");
    const { identity: identity2, step, initialize } = execution2;
    const store = await LocalStepStore.open({ directory: String(execution2.input.directory), publication: release });
    let run = await store.loadRun(identity2.runId).catch((error2) => {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    });
    if (command === "plan start") {
      requireValue(initialize, "ObjectPlanInitializationUnavailable", "planHash");
      signal?.throwIfAborted();
      if (!run) {
        await verifyCliPreparationResources(release, "run init", {}, projectRoot, signal);
        signal?.throwIfAborted();
        run = await store.createRun(identity2, [step]);
      }
    }
    if (!run) {
      requireValue(initialize, "ObjectPlanRunMismatch", "identity");
      return { status: "AwaitingRun", planHash, next: { command: "plan start", input: { planId: planHash } } };
    }
    const boundStep = run.steps.find((item) => same26(item.definition, step));
    requireValue(same26(identity2, run.identity) && boundStep, "ObjectPlanRunMismatch", "identity");
    const attempt = currentAttempt(boundStep), revision = run.revision;
    const checks2 = planDefinitionEvidence(plan2.requirements, step.stepKey, (key2) => {
      const selected2 = run.steps.find((item) => item.definition.stepKey === key2);
      const prepared2 = selected2 && currentAttempt(selected2).prepared;
      if (!prepared2 || prepared2.objectPlanHash !== planHash)
        return void 0;
      const candidate3 = prepared2.request?.candidate ?? (prepared2.kind === "PreparedView" ? prepared2.view.candidate : void 0);
      return candidate3 ? plannedDefinition(candidate3.input) : void 0;
    });
    const base3 = { ...checks2, planHash, runId: identity2.runId, revision, ...plan2.deferred ? { deferred: plan2.deferred } : {} };
    const nextPrepare = { command: "plan prepare", input: {
      planId: planHash,
      revision,
      ...commandInputs[execution2.command].includes("attempt") ? { attempt: attempt.attempt } : {}
    } };
    const recoverFields = step.objectKind === "Fields" && step.operation === "Create" && attempt.prepared?.request?.candidate.input.target.listType === 1 && attempt.prepared.objectPlanHash === planHash && attempt.state === "WaitingManual" && attempt.result?.status === "Unknown" && !attempt.result.partialReceipts.length;
    const fieldsNext = recoverFields ? { command: "fields reconcile", input: {
      identity: identity2,
      revision,
      stepKey: step.stepKey,
      attempt: attempt.attempt,
      directory: store.directory
    } } : null;
    if (run.cancelled && !execution2.standardList)
      return { ...base3, status: "Cancelled", next: fieldsNext };
    if (execution2.standardList || execution2.command === "list prepare-create" && attempt.state === "Succeeded") {
      requireValue(!attempt.prepared || attempt.prepared.objectPlanHash === planHash, "ObjectPlanPreparationMismatch", step.stepKey);
      const coordinator = new ListCoordinator(store, identity2, execution2.input.listPlan);
      const summary2 = await coordinator.summary();
      requireValue(summary2.revision === revision, "RevisionConflict", "revision");
      const common = { ...summary2, ...base3 };
      if (summary2.status === "Succeeded")
        return { ...common, status: "ReceiptsConfirmed", next: null };
      const listInputs = { identity: identity2, listPlan: coordinator.plan, directory: store.directory };
      if (summary2.nextStepKey === step.stepKey && !attempt.prepared)
        return { ...common, next: nextPrepare };
      const current = summary2.nextStepKey && run.steps.find((item) => item.definition.stepKey === summary2.nextStepKey);
      if (current) {
        const { objectKind, operation: operation4, stepKey } = current.definition;
        if (!execution2.standardList || (objectKind === "Form" || objectKind === "View") && operation4 === "Update") {
          return { ...common, status: "SeparatePlanRequired", stepKey, next: null };
        }
        const prepared2 = currentAttempt(current).prepared;
        requireValue(!prepared2 || prepared2.objectPlanHash === planHash, "ObjectPlanPreparationMismatch", stepKey);
      }
      const status2 = await listCreateContinuation(coordinator, release, signal);
      requireValue(status2.revision === revision, "RevisionConflict", "revision");
      const continuation2 = "continuation" in status2 ? status2.continuation : void 0;
      const next = continuation2 && "command" in continuation2 ? { ...continuation2, input: {
        ...continuation2.command === "run new-attempt" ? { directory: store.directory } : listInputs,
        ..."input" in continuation2 ? continuation2.input : {},
        revision
      } } : continuation2 ? {
        command: "plan prepare-list-next",
        input: { planId: planHash, revision },
        stepKey: continuation2.stepKey,
        calls: continuation2.calls,
        requiredInput: "listChildReads"
      } : null;
      return { ...common, ..."upgrade" in status2 ? { upgrade: status2.upgrade } : {}, next };
    }
    const action = release.hostActions?.find((item) => item.id === execution2.actionId);
    const confirmed2 = Boolean(attempt.prepared?.objectPlanHash === planHash && confirmedSubmission(run, step.stepKey));
    const details = { stepKey: step.stepKey, attempt: attempt.attempt, state: attempt.state, receiptConfirmed: confirmed2 };
    if (execution2.actionId === "ScheduledWorkflow/SaveDefinition") {
      const target2 = step.target;
      requireValue("workflowType" in target2 && target2.workflowType === 3, "ObjectPlanPublicationMismatch", step.stepKey);
      if (confirmed2 && plan2.publishAfterCreate) {
        const { applicationId, workflowId, key: key2 } = target2;
        const progress = await new ScheduledWorkflowPublicationStore(store).nextForWorkflow(identity2, { applicationId, workflowId, key: key2 });
        return { ...base3, steps: [details], ...progress };
      }
      if (confirmed2)
        return { ...base3, status: "ReceiptsConfirmed", steps: [details], next: null };
      if (attempt.state === "Pending")
        return { ...base3, status: "Ready", steps: [details], next: nextPrepare };
      if (attempt.state === "Prepared" && !attempt.fileAction) {
        requireValue(attempt.prepared?.objectPlanHash === planHash, "ObjectPlanPreparationMismatch", step.stepKey);
        return { ...base3, status: "Prepared", steps: [details], next: {
          command: action.path.claim,
          input: {
            identity: identity2,
            directory: store.directory,
            revision,
            stepKey: step.stepKey,
            attempt: attempt.attempt,
            workflowAllowedScopes: execution2.input.workflowAllowedScopes,
            approvedRequestHash: attempt.prepared.request.requestHash
          },
          requiredInput: "workflowDraftReads"
        } };
      }
    }
    if (!action.path.handoff)
      return {
        ...base3,
        status: "ActionStatusRequired",
        steps: [details],
        actionPath: action.path,
        preparation: nextPrepare,
        next: null
      };
    if (confirmed2 && plan2.publishAfterCreate) {
      const target2 = step.target;
      requireValue(step.objectKind === "ListWorkflowBundle" && (step.operation === "Create" || step.operation === "Update") && "workflowId" in target2 && "listId" in target2 && typeof target2.listId === "string", "ObjectPlanPublicationMismatch", step.stepKey);
      const { applicationId, listId, workflowId, key: key2 } = target2;
      const progress = await new ScheduledWorkflowPublicationStore(store).nextForCreatedListWorkflow(identity2, { applicationId, listId, workflowId, key: key2 }, step.operation === "Update" && "objectId" in target2 ? target2.objectId : void 0);
      return { ...base3, steps: [details], ...progress };
    }
    if (confirmed2)
      return { ...base3, status: "ReceiptsConfirmed", steps: [details], next: null };
    if (attempt.state === "Pending")
      return { ...base3, status: "Ready", steps: [details], next: nextPrepare };
    if (attempt.state === "Prepared") {
      requireValue(attempt.prepared?.objectPlanHash === planHash, "ObjectPlanPreparationMismatch", step.stepKey);
      const keys3 = commandInputs[action.path.handoff];
      const available = { ...execution2.input, identity: identity2, revision, stepKey: step.stepKey, attempt: attempt.attempt };
      const handoffKeys = action.path.handoff === "app store-submit-handoff" ? keys3.filter((key2) => key2 !== "response" && key2 !== "compactAppResult") : keys3;
      const input3 = Object.fromEntries(handoffKeys.filter((key2) => available[key2] !== void 0).map((key2) => [key2, available[key2]]));
      if (action.path.handoff === "app store-submit-handoff" && "category" in step.target && step.target.category === "Menus")
        input3.compactAppResult = true;
      return { ...base3, status: "Prepared", steps: [details], next: {
        command: action.path.handoff,
        input: { ...input3, directory: store.directory },
        remainingInputKeys: handoffKeys.filter((key2) => !Object.hasOwn(input3, key2))
      } };
    }
    if (attempt.state === "Failed" && attempt.noWrite?.source === "VerifiedReadback") {
      return { ...base3, status: "RepairRequired", steps: [details], next: {
        command: "run new-attempt",
        input: { identity: identity2, revision, stepKey: step.stepKey, attempt: attempt.attempt, directory: store.directory }
      } };
    }
    const status = attempt.state === "Submitting" ? "AwaitingReceipt" : attempt.state === "Succeeded" ? "ReceiptUnconfirmed" : attempt.state;
    return {
      ...base3,
      status,
      steps: [details],
      next: fieldsNext,
      ...attempt.fileAction ? { action: attempt.fileAction } : {}
    };
  }
  if (command !== "plan prepare" && command !== "plan prepare-list-next")
    return show(approval);
  requireValue(approval, "ObjectPlanApprovalRequired", "planHash");
  requireValue(plan2.manifestHash === cliObjectPlanPublication(release).manifestHash, "ObjectPlanPublicationMismatch", "planHash");
  const execution = plan2.execution;
  requireValue(execution, "ObjectPlanExecutionUnavailable", "planHash");
  requireValue(typeof input2.revision === "number" && Number.isSafeInteger(input2.revision) && input2.revision > 0, "InvalidRevision", "revision");
  if (command === "plan prepare-list-next") {
    requireValue(execution.command === "list prepare-create" && execution.input.listDefaultTitles !== void 0, "StandardListCreationOutsideScope", "planHash");
    const { identity: identity2 } = execution, listPlan = execution.input.listPlan, directory2 = String(execution.input.directory);
    const store = await LocalStepStore.open({ directory: directory2, publication: release });
    const coordinator = new ListCoordinator(store, identity2, listPlan);
    const receipt = await coordinator.summary();
    requireValue(receipt.revision === input2.revision && receipt.nextStepKey && receipt.nextStepKey !== "create-list", "ListStepPaused", receipt.status);
    const run = await store.loadRun(identity2.runId);
    requireValue(currentAttempt(run.steps[0]).prepared?.objectPlanHash === planHash, "ObjectPlanRunMismatch", "create-list");
    const selected2 = run.steps.find((entry) => entry.definition.stepKey === receipt.nextStepKey);
    const { definition: step } = selected2, prepared2 = currentAttempt(selected2).prepared;
    requireValue(!prepared2 || prepared2.objectPlanHash === planHash, "ObjectPlanPreparationMismatch", step.stepKey);
    const actions3 = { fields: "Fields/Create", "default-form": "Form/Create", "default-view": "View/Create", display: "FormDisplay/Update" };
    const actionId = actions3[step.stepKey];
    const action = release.hostActions?.find((entry) => entry.id === actionId);
    requireValue(action && (step.objectKind === "FormDisplay" ? step.operation === "Update" : step.operation === "Create"), "StandardListCreationOutsideScope", step.stepKey);
    const result2 = await prepare2("list prepare-standard-child", {
      identity: identity2,
      listPlan,
      directory: directory2,
      revision: input2.revision,
      listDefaultTitles: execution.input.listDefaultTitles,
      listChildReads: input2.listChildReads
    }, { planHash, identity: identity2, step, toolName: action.toolName });
    return { ...result2, objectPlanHash: planHash };
  }
  const attemptInput = commandInputs[execution.command].includes("attempt");
  requireValue(attemptInput === Object.hasOwn(input2, "attempt"), "ObjectPlanAttemptMismatch", "attempt");
  if (attemptInput)
    requireValue(typeof input2.attempt === "number" && Number.isSafeInteger(input2.attempt) && input2.attempt > 0, "InvalidAttempt", "attempt");
  signal?.throwIfAborted();
  const snapshots = execution.command === "list prepare-create" && execution.input.snapshots === void 0 ? { snapshots: await standardListRootSnapshots(release, execution.step, signal) } : {};
  const result = await prepare2(execution.command, { ...execution.input, ...snapshots, revision: input2.revision, ...attemptInput ? { attempt: input2.attempt } : {} }, {
    planHash,
    identity: execution.identity,
    step: execution.step,
    toolName: execution.toolName,
    ...execution.step.objectKind === "ListWorkflowBundle" || plan2.operation === "update" ? { workflowRequirements: plan2.requirements } : {}
  });
  return { ...result, objectPlanHash: planHash };
}

// dist/runtime/native-app-store.js
var NativeAppStoreAdapter = class {
  identity;
  publication;
  app;
  constructor(identity2, pluginRelease, logger) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.app = new NativeAppAdapter(connectionOf(identity2), logger, pluginRelease);
    requireValue(this.app.publication, "AppPublicationRequired", "pluginRelease");
    this.publication = this.app.publication;
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "App",
      storeIntegration: "OriginalLocalStepStore",
      nativeCreate: true,
      nativeUpdate: ["Info", "Appearance/header-navigation", "Appearance/custom-colors-fonts", "Css", "Menus/append-empty-top-level-group", "Menus/move-existing-items", "Menus/icons-display-names", "Menus/process-items", "Menus/remove-items", "Menus/remove-empty-groups", "Menus/verified-components", "Group", "Metadata", "Tag", "Theme/master"],
      navigation: "GroupsMoveIconsDisplayNamesAndVerifiedComponents",
      runtimeProofRequired: true,
      clientResourceIds: true,
      controlThemeCreate: false,
      permissions: false,
      groupMembers: false,
      publication: false,
      automaticReplay: false,
      automaticReadback: false
    });
  }
  async readIdentity(store, revision, stepKey, responseHash) {
    const run = await store.loadRun(this.identity.runId);
    requireValue(!run.cancelled && run.revision === revision && same26(run.identity, this.identity), "AppRunBindingMismatch", "run");
    const step = run.steps.find((s) => s.definition.stepKey === stepKey), definition = step?.definition;
    requireValue(step && definition?.operation === "Update" && (definition.objectKind === "AppRoot" || definition.objectKind === "AppResource") && "kind" in definition.target && definition.target.kind === "App", "AppUpdateRequired", "step");
    const { workspaceId, appId: appId2 } = definition.target, applicationId = int64(definition.target.applicationId);
    requireValue(appId2 === this.publication.parameters.appId, "AppPublicationBindingMismatch", "target.appId");
    const bindingHash = contentHash(asJson3({
      tool: "appbuilder_application_get",
      run: run.identity,
      publication: this.publication,
      revision,
      definition,
      operationId: currentAttempt(step).operationId,
      responseHash
    }));
    return { proof: "McpApplicationRead", applicationId, listSetId: applicationId, workspaceId, appId: appId2, responseHash, bindingHash };
  }
  async resolveIdentity(store, revision, stepKey, response3) {
    const body = object(parseMcpBody(structuredClone(response3)), "application");
    requireValue(body.Status === 0, "AppReadFailed", "application.Status");
    const wire = object(body.Data, "application.Data"), responseHash = contentHash(asJson3(wire));
    const formalIdentity = await this.readIdentity(store, revision, stepKey, responseHash);
    const { workspaceId, appId: appId2, applicationId } = formalIdentity;
    requireValue(wire.ID === applicationId && wire.WorkspaceID === workspaceId && (wire.AppID === void 0 || wire.AppID === appId2 || wire.AppID === String(appId2)) && (wire.ListSetID === void 0 || wire.ListSetID === applicationId), "AppBaselineOwnerMismatch", "application.Data");
    const baseline = decodeAppBaseline(wire, formalIdentity, responseHash);
    validateAppBaseline(baseline);
    return deepFreeze({ formalIdentity, baseline });
  }
  binding(input2) {
    const toolName = input2.objectKind === "AppRoot" ? "appbuilder_application_save" : "appbuilder_resource_save";
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: input2.objectKind === "AppRoot" ? "app.info" : "app." + input2.target.category.toLowerCase(),
      operation: input2.operation.toLowerCase(),
      toolName,
      adapterBinding: APP_EXECUTION_BINDING,
      contractHash: appToolHash(toolName, this.identity.environment)
    });
  }
  async save(store, revision, stepKey, catalog, preparation, prepared2, scopes, signal) {
    signal?.throwIfAborted();
    const releaseDirectory = catalog.releaseDirectory, fixedScopes = deepFreeze([...scopes]), fixedPreparation = deepFreeze(structuredClone(preparation));
    const owner = prepared2.identity;
    if (owner?.proof === "McpApplicationRead")
      requireValue(same26(owner, await this.readIdentity(store, revision, stepKey, owner.responseHash)), "AppReadBindingMismatch", "identity");
    const input2 = {
      objectKind: preparation.kind === "Resources" ? "AppResource" : "AppRoot",
      operation: prepared2.operation,
      target: {
        kind: "App",
        workspaceId: prepared2.workspaceId,
        appId: this.publication.parameters.appId,
        category: prepared2.category,
        ...prepared2.identity ? { applicationId: prepared2.identity.applicationId } : { title: fixedPreparation.kind === "Create" ? fixedPreparation.input.info.Title : "" }
      },
      definition: prepared2,
      changedPaths: prepared2.changedPaths,
      references: [],
      resources: prepared2.resources,
      preparation: fixedPreparation,
      publication: this.publication
    };
    const built = candidate(input2), args = appExecutionArguments(input2), binding = this.binding(input2);
    const ref = await createCatalogSnapshot(catalog, prepared2.resources.map((r) => r.relativePath), fixedScopes, signal);
    signal?.throwIfAborted();
    requireValue(catalog.releaseDirectory === releaseDirectory && prepared2.resources.every((resource) => ref.resources.some((entry) => entry.relativePath === resource.relativePath && entry.contentHash === resource.contentHash)), "CatalogSourceChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      arguments: args,
      binding,
      resourceSnapshotHash: contentHash(asJson3([ref.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: prepared2.resources[0]?.contentHash ?? contentHash(asJson3({ category: "Css", checkedPaths: prepared2.changedPaths })),
        policy: prepared2.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: prepared2.changedPaths
      }
    });
    return store.prepareRequest(this.identity, revision, stepKey, 1, request, [{ ref, releaseDirectory }], signal);
  }
  async prepareCreate(store, revision, stepKey, catalog, reads, input2, scopes, signal) {
    const info = { IconUrl: JSON.stringify({ b: "#2d7ff9", i: "*text*", c: "#fff" }), ...input2.info };
    const fixed = deepFreeze(structuredClone({ reads, input: { ...input2, info }, scopes }));
    const context2 = await this.app.prepareCreateContext(catalog, fixed.reads, fixed.input, fixed.scopes, signal);
    const preparation = { kind: "Create", input: {
      workspace: appWorkspace(fixed.reads, fixed.input.referenceApplicationId, fixed.input.info.WorkspaceID, fixed.input.info.Title),
      info: fixed.input.info
    } };
    return this.save(store, revision, stepKey, catalog, preparation, context2.candidate, fixed.scopes, signal);
  }
  async prepareSettings(store, revision, stepKey, catalog, input2, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ input: input2, scopes }));
    const prepared2 = await this.app.prepareSettings(catalog, fixed.input, fixed.scopes, signal);
    return this.save(store, revision, stepKey, catalog, { kind: "Settings", input: fixed.input }, prepared2, fixed.scopes, signal);
  }
  async prepareResources(store, revision, stepKey, catalog, input2, baseline, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ input: input2, baseline, scopes }));
    const prepared2 = await this.app.prepareResources(catalog, fixed.input, fixed.baseline, fixed.scopes, signal, "ChangedOnly");
    return this.save(store, revision, stepKey, catalog, { kind: "Resources", input: fixed.input, baseline: fixed.baseline }, prepared2, fixed.scopes, signal);
  }
  /** Reconstruct against retained originals; caller cannot substitute today's release or publication. */
  async fixed(store, revision, stepKey, attempt, scopes, signal, identityRecovery = false) {
    signal?.throwIfAborted();
    const fixedScopes = deepFreeze([...scopes]);
    const run = await store.loadRun(this.identity.runId);
    requireValue(run.revision === revision && same26(run.identity, this.identity), "AppRunBindingMismatch", "run");
    const step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(step, "UnknownStep", stepKey);
    const state2 = currentAttempt(step), request = state2.prepared?.request;
    requireValue(state2.attempt === attempt && request && (request.candidate.input.objectKind === "AppRoot" || request.candidate.input.objectKind === "AppResource"), "MissingAppFixedRequest", "request");
    const input2 = checkedAppExecutionInput(request.candidate.input);
    const originalPublication = input2.publication, current = this.publication, expectedBinding = this.binding(input2);
    const publicationMatches = identityRecovery ? originalPublication.environment === current.environment && originalPublication.endpoint === current.endpoint && originalPublication.host === current.host && same26(originalPublication.parameters, current.parameters) : same26(originalPublication, current);
    const bindingMatches = identityRecovery ? request.binding.environment === expectedBinding.environment && request.binding.host === expectedBinding.host && request.binding.objectId === expectedBinding.objectId && request.binding.operation === expectedBinding.operation && request.binding.toolName === expectedBinding.toolName && request.binding.adapterBinding === expectedBinding.adapterBinding : same26(request.binding, expectedBinding);
    requireValue(publicationMatches && bindingMatches && same26(input2.target, step.definition.target) && same26(request.arguments, appExecutionArguments(input2)), "AppFixedRequestMismatch", "request");
    const snapshots = state2.prepared.snapshots;
    requireValue(snapshots.length === 1 && "kind" in snapshots[0].ref, "CatalogSnapshotRequired", "snapshots");
    const ref = snapshots[0].ref;
    requireValue("kind" in ref && same26(ref.allowedScopes, fixedScopes), "AppScopeBindingMismatch", "scopes");
    const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + "/" + snapshots[0].directory + "/release" }, signal);
    for (const resource of input2.resources) {
      const document = await original.catalog.get(resource.relativePath, fixedScopes, signal);
      requireValue(document.content === resource.content && document.contentHash === resource.contentHash, "AppSchemaSourceMismatch", resource.relativePath);
    }
    signal?.throwIfAborted();
    return { run, step, state: state2, request, input: input2 };
  }
  async submitHandoff(store, revision, stepKey, attempt, scopes, signal, freshRead) {
    const observed = structuredClone(freshRead);
    const fixed = await this.fixed(store, revision, stepKey, attempt, scopes, signal);
    const preparation = fixed.input.preparation;
    if (observed && preparation.kind === "Settings") {
      const { baseline } = await this.resolveIdentity(store, revision, stepKey, observed);
      requireValue(same26(baseline.wire, preparation.input.baseline.wire), "AppSettingsBaselineChanged", "response");
    }
    return store.fileHandoff(this.identity, revision, stepKey, attempt, "Submit", fixed.request.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision, action, scopes, signal) {
    const frozen = deepFreeze(structuredClone(action));
    const fixed = await this.fixed(store, revision, frozen.stepKey, frozen.attempt, scopes, signal);
    requireValue(same26(frozen, fixed.state.fileAction) && same26(frozen.identity, this.identity), "FileActionMismatch", "action");
    const claim = await store.claimNativeDispatch(this.identity, revision, frozen);
    signal?.throwIfAborted();
    return { ...claim, call: { toolName: claim.request.binding.toolName, registeredToolName: registeredTool(claim.request.binding.toolName), arguments: claim.request.arguments } };
  }
  async acceptResponse(store, revision, action, response3, scopes) {
    const frozen = deepFreeze(structuredClone({ action, response: response3 }));
    const fixed = await this.fixed(store, revision, action.stepKey, action.attempt, scopes);
    requireValue(same26(frozen.action, fixed.state.fileAction), "FileActionMismatch", "action");
    let result = isMcpPermissionDenied(frozen.response) ? validateResult({ status: "Failed", partialReceipts: [], error: { code: "PermissionDenied", paths: [], source: "Host", disposition: "none" } }) : interruptedSubmission("Transport", "AppSaveNotConfirmed");
    try {
      const body = object(parseMcpBody(frozen.response), "response");
      const appId2 = fixed.input.operation === "Create" ? int64(body.Data) : fixed.input.target.applicationId;
      const confirmed2 = body.Status === 0 && (fixed.input.objectKind === "AppRoot" ? body.Data === appId2 : body.Data === true);
      if (confirmed2)
        result = validateResult({ status: "Succeeded", actualStatus: 0, partialReceipts: [], receipt: {
          kind: "AppAcknowledgement",
          applicationId: appId2,
          workspaceId: fixed.input.target.workspaceId,
          appId: fixed.input.target.appId,
          category: fixed.input.target.category,
          requestHash: fixed.request.requestHash,
          responseHash: contentHash(asJson3(frozen.response)),
          submittedIds: submittedAppIds(fixed.input),
          data: fixed.input.objectKind === "AppRoot" ? appId2 : true
        } });
      else if (typeof body.Status === "number" || typeof body.Status === "string")
        result = validateResult({ ...result, actualStatus: body.Status });
    } catch {
    }
    if (frozen.response.serverRequestId)
      result = validateResult({ ...result, serverRequestId: frozen.response.serverRequestId });
    return store.acceptReceipt(this.identity, revision, { action: frozen.action, outcome: { result } });
  }
  async confirmedApp(store, stepKey) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    if (!step)
      return null;
    const state2 = currentAttempt(step), receipt = state2.result?.receipt, input2 = state2.prepared?.request?.candidate.input;
    if (state2.state !== "Succeeded" || receipt?.kind !== "AppAcknowledgement" || input2?.objectKind !== "AppRoot" || input2.operation !== "Create" || !state2.fileAction)
      return null;
    await this.fixed(store, run.revision, stepKey, state2.attempt, state2.prepared.snapshots[0].ref.allowedScopes, void 0, true);
    return deepFreeze({
      applicationId: receipt.applicationId,
      listSetId: receipt.applicationId,
      workspaceId: receipt.workspaceId,
      appId: receipt.appId,
      actionRef: state2.fileAction.actionRef,
      requestHash: receipt.requestHash,
      proof: "AppReceiptConfirmed"
    });
  }
};
export { NativeDataReportAdapter, NativeDashboardAdapter, captureDashboardCatalogEntry, dashboardPageResources, dashboardScopes, NativeAgentAdapter, NativeCopilotAdapter, captureAkAgentCatalogEntry, akAgentResources, akAgentScopes, withWorkflowHostAction, recordWorkflowPublication, verifyWorkflowPublicationBaseline, ensureNoWorkflowPublicationClaim, projectDashboardTableSource, projectDataReportGraphSource, formReportResources, projectFormReportSource, SCHEDULED_PUBLICATION_COMMANDS, WORKFLOW_PUBLISH_COMMAND, WORKFLOW_PUBLICATION_STATUS_COMMAND, ScheduledWorkflowPublicationStore, WorkflowPublicationStore, OBJECT_PLAN_COMMAND_INPUTS, executeObjectPlanCommand, editPublicForm, cliRunDirectory, inspectDataReportGraphSource, NativeFormReportStoreAdapter, NativeFormReportAdapter, RealSourceFormReportAdapter, NativeDocumentLibraryAdapter, NativeAppStoreAdapter, AppCoordinator, currentDocumentSnapshotSource, DashboardResourceScopeDenied };
