import "./main-part11.js";
import { checkIdentity, connectionOf, same26, fixRequest, asJson3, currentAttempt, workflowLifecycleSummary, dependsOn, nextWorkflowLifecyclePhase, workflowLifecycleCallData } from "./main-part6.js";
import { deepFreeze, requireValue, candidate, normalizedScopes, scopeAllows, isScheduledWorkflowExecutionInput, registeredTool, scheduledDraftContractHash, assertJson, prepareScheduledWorkflow, validateCustomCode, exact, contentDigest, readControlSchemaBehavior, object, validateWorkflowPermissionSnapshot, text, sha256, WORKFLOW_LIFECYCLE_TOOLS, pinnedTool, int64, matchesMcpEndpoint, isNativeHost, prepareDashboardPageUpdate, native_form_report_generated_default, workflowIdentifier, formReportViewSample, formReportListViewSample, canonicalJson, isBuilderWhitespace, trimBuilderWhitespace, PORTAL_SETTINGS_RESOURCE_PATHS } from "./main-part0.js";
import { NativeWorkflowAdapter } from "./main-part9.js";
import { workflowSaveContractHash, workflowSaveToolHash, WORKFLOW_NATIVE_SAVE_BINDING, WORKFLOW_EXECUTION_BINDING, workflowExecutionArguments, issueWorkflowExecutionAuthority, createCatalogSnapshot, restoreCatalogSnapshot, workflowPrincipalFromReads, workflowNativeSaveResponse, workflowSimulationResponse, LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash, listWorkflowExecutionFactsHash, rebuildListWorkflowExecution, listWorkflowExecutionArguments, listWorkflowSaveResponse, captureAppPluginPublication, withWorkflowDraftEditAuthority, workflowPrincipalFromCurrentUser, assertCliRelease, native_fields_generated_default } from "./main-part4.js";
import { workflowNativeFactsHash, workflowNodeContextSnapshot, workflowNodeFinalizedContext, validateNativeApprovalDefinition, workflowNodeRunValidation, scheduledWorkflowSaveToolHash, SCHEDULED_WORKFLOW_DRAFT_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_EXECUTION_BINDING, scheduledNativeContractHash, scheduledWorkflowExecutionArguments, scheduledConstructionFactsHash, isNativeScheduledDraftInput, approvalWorkflowInitialViewport, prepareScheduledDraftCreate, prepareScheduledDraftRename, captureCatalogLock, validateScheduledDraftParent, scheduledDraftSaveResponse, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING, dataReportSaveToolHash, dataReportExecutionBinding, DATA_REPORT_EXECUTION_BINDING, dataReportDraftResources, prepareDataReportDraft, dataReportNativeFactsHash, validateDataReportDraftParent, dataReportExecutionArguments, isNativeDataReportDraftInput, dataReportDraftSaveResponse, dataReportScopes, dataReportSimulationResponse, dashboardSaveToolHash, dashboardExecutionBinding, DASHBOARD_EXECUTION_BINDING, dashboardNativeFactsHash2, dashboardExecutionArguments, dashboardSimulationResponse, openCurrentResourceAuthority, encodeExistingSchedule, encodeScheduledDraftSettingsEdit, native_workflow_generated_default, prepareNativeDashboardUpdate, prepareCurrentDataReportGraphSave, prepareScopedFormReportViewColumns, prepareScopedFormReportViews, prepareScopedFormReportUpdate } from "./main-part3.js";
import { contentHash, DASHBOARD_SAVE_BINDING, prepareDashboardSave, validateDashboardSaveParent, isNativeDashboardSaveInput, dashboardSaveResponse, akAgentObjectId, AKAGENT_SAVE_BINDINGS, akAgentSaveToolHash, akAgentExecutionBinding, AKAGENT_EXECUTION_BINDINGS, prepareAkAgentSave, akAgentNativeFactsHash, validateAkAgentSaveParent, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput, akAgentSaveResponse, prepareNativeAkAgentUpdate, akAgentExecutionArguments, akAgentSimulationResponse, canonicalReleaseJson, resourceDigest, native_data_report_generated_default, dashboard_native_schema_generated_default, inspectDataReportDraftBaseline, data_report_native_schema_generated_default, projectDataReportBaselineDefinition } from "./main-part2.js";
import { readStandaloneApprovalWorkflowResources, readCompleteWorkflowResources } from "./main-part8.js";
import { listWorkflowBundleResources, NativeScheduledWorkflowAdapter, scheduledWorkflowScopes, scheduledWorkflowDraftResources, validateNativePortalGrantMutation, validatePortalInitialize, portalSectionRead, portalConnectionHash, portalRequestHash, preparePortalInitialize, portalDomainCheck, portalSummaryRead, observePortalSummary, portalInfoRead, preparePortalInfoUpdate, portalDashboardRead, portalGrantListRead, prepareNativePortalGrantMutation, portalResourceTarget, preparePortalSectionUpdate, observeUnknownPortalWrite, observePortalWrite, comparePortalWriteReadback, portalListOperationBits } from "./main-part10.js";
import { NativeDataReportAdapter, NativeDashboardAdapter, captureDashboardCatalogEntry, dashboardPageResources, dashboardScopes, NativeAgentAdapter, NativeCopilotAdapter, captureAkAgentCatalogEntry, akAgentResources, akAgentScopes, withWorkflowHostAction, recordWorkflowPublication, verifyWorkflowPublicationBaseline, ensureNoWorkflowPublicationClaim, projectDashboardTableSource, projectDataReportGraphSource, formReportResources, projectFormReportSource } from "./main-part11.js";
import { parseMcpBody, normalizeApprovalComponentRead, decodeDashboardCarrier, requireDashboardCarrierSourceExtension, decodeFormReportCarrier } from "./main-part1.js";
import { LocalWriter, readPrivate, errorCode, atomicReplace, privateDirectory } from "./main-part7.js";


// dist/runtime/native-workflow-store.js
import { setTimeout as wait } from "node:timers/promises";
var NativeWorkflowStoreAdapter = class {
  identity;
  publication;
  workflow;
  lifecycleEnabled;
  dependencies;
  constructor(identity2, publication2, dependencies = {}) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.dependencies = Object.freeze({ ...dependencies });
    this.workflow = new NativeWorkflowAdapter(connectionOf(identity2), publication2, this.dependencies);
    requireValue(this.workflow.publication, "WorkflowPublicationRequired", "verifiedPluginRelease");
    this.publication = this.workflow.publication;
    this.lifecycleEnabled = publication2.capabilities.workflowMinimalLifecycle?.available === true;
    Object.freeze(this);
  }
  capabilities() {
    const completeCreate = this.workflow.capabilities().completeCreate;
    return deepFreeze({
      object: "workflow.approval",
      workflowType: 2,
      storeIntegration: "OriginalLocalStepStore",
      completeCreate,
      preparation: ["Create", "Rename", "ApprovalDraftEdit"],
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeSubmit: true,
      formalIdentity: null,
      publication: this.lifecycleEnabled,
      minimalLifecycle: this.lifecycleEnabled,
      automaticReplay: false,
      automaticReadback: false,
      nativeSaveContractHash: workflowSaveContractHash,
      nativeBlockers: completeCreate.blockers
    });
  }
  binding(operation4, native = false) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "workflow.approval",
      operation: operation4.toLowerCase(),
      toolName: "appbuilder_component_save",
      contractHash: workflowSaveToolHash,
      adapterBinding: native ? WORKFLOW_NATIVE_SAVE_BINDING : WORKFLOW_EXECUTION_BINDING
    });
  }
  async prepare(store, revision2, stepKey, attempt, catalog, parentApp, preparation, definition, resources, scopes, signal, native = false, builderBindings, nodeContext) {
    signal?.throwIfAborted();
    const releaseDirectory = catalog.releaseDirectory;
    const operation4 = definition.operation === "Create" ? "Create" : "Update";
    const input2 = {
      objectKind: "Workflow",
      operation: operation4,
      target: workflowStoreTarget(parentApp, definition.target),
      parentApp,
      definition,
      preparation,
      publication: this.publication,
      resourceRelease: structuredClone(catalog.lock),
      nativeFactsHash: workflowNativeFactsHash,
      ...native ? { nativeSaveContractHash: workflowSaveContractHash } : {},
      ...builderBindings === void 0 ? {} : { builderBindings: structuredClone(builderBindings) },
      ...nodeContext ? { nodeContextSnapshot: workflowNodeContextSnapshot(nodeContext) } : {},
      allowedScopes: [...scopes],
      resources,
      references: [],
      changedPaths: operation4 === "Create" ? ["/definition"] : ["/Name"]
    };
    const built = candidate(input2), args = workflowExecutionArguments(input2);
    const authority = nodeContext ? issueWorkflowExecutionAuthority(input2, nodeContext, this.dependencies.finalizedValidation) : void 0;
    const normalized = normalizedScopes(scopes);
    const paths = resources.map(function(resource) {
      return resource.relativePath;
    }).filter(function(path) {
      return !builderBindings || scopeAllows(path, normalized);
    });
    const snapshot = await createCatalogSnapshot(catalog, paths, scopes, signal);
    requireValue(same26(snapshot.release, input2.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "WorkflowCatalogSourceChanged", "catalog");
    signal?.throwIfAborted();
    const request = fixRequest({
      candidate: built,
      binding: this.binding(operation4, native),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: workflowSaveToolHash,
        policy: operation4 === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: input2.changedPaths
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal, authority);
  }
  async prepareCreate(store, revision2, stepKey, attempt, catalog, parentApp, reads, input2, scopes, signal, mode = "Simulation") {
    requireValue(mode === "Simulation" || mode === "Native", "WorkflowPreparationModeInvalid", "mode");
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ parentApp, reads, input: input2, scopes }));
    const context2 = await this.workflow.prepareNativeCreateContext(catalog, fixed.reads, fixed.input, fixed.scopes, signal);
    requireValue(context2.source.operation === "Create", "WorkflowPreparationMismatch", "source");
    const { snapshot } = context2.source;
    const definitionJson = snapshot.candidate.createDefinition;
    requireValue(definitionJson, "WorkflowDefinitionRequired", "definitionJson");
    const nodeContext = this.workflow.nodeContextForPreparation(context2);
    return this.prepare(store, revision2, stepKey, attempt, catalog, fixed.parentApp, {
      kind: "Create",
      input: {
        ...fixed.input.workflow,
        definitionJson,
        principal: snapshot.principal,
        ...nodeContext ? { finalizedContext: workflowNodeFinalizedContext(nodeContext) } : {}
      },
      nativeIds: fixed.input.nativeIds,
      reads: asJson3(fixed.reads)
    }, context2.candidate, snapshot.candidate.resources, fixed.scopes, signal, mode === "Native", snapshot.builderBindings, nodeContext);
  }
  async prepareRename(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal, mode = "Simulation") {
    requireValue(mode === "Simulation" || mode === "Native", "WorkflowPreparationModeInvalid", "mode");
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes }));
    const context2 = await this.workflow.prepareNativeRenameContext(catalog, fixed.input, fixed.scopes, signal);
    requireValue(context2.source.operation === "Rename", "WorkflowPreparationMismatch", "source");
    return this.prepare(store, revision2, stepKey, attempt, catalog, fixed.parentApp, {
      kind: "Rename",
      baseline: fixed.input.baseline,
      name: fixed.input.name,
      principal: fixed.input.principal
    }, context2.candidate, context2.source.resources, fixed.scopes, signal, mode === "Native", context2.source.builderBindings);
  }
  /** Reloads the original attempt, complete source release and caller scopes. It cannot select today's definition. */
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    signal?.throwIfAborted();
    const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId);
    requireValue(run.revision === revision2 && same26(run.identity, this.identity), "WorkflowRunBindingMismatch", "run");
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(step, "UnknownStep", stepKey);
    const state2 = currentAttempt(step), request = state2.prepared?.request;
    requireValue(state2.attempt === attempt && request?.candidate.input.objectKind === "Workflow", "MissingWorkflowFixedRequest", "request");
    const input2 = request.candidate.input;
    requireValue(!isScheduledWorkflowExecutionInput(input2), "WorkflowTypeMismatch", "input");
    requireValue(same26(input2.publication, this.publication) && same26(input2.target, step.definition.target) && same26(request.binding, this.binding(input2.operation, input2.nativeSaveContractHash !== void 0)), "WorkflowFixedRequestMismatch", "request");
    const snapshots = state2.prepared.snapshots;
    requireValue(snapshots.length === 1 && "kind" in snapshots[0].ref, "CatalogSnapshotRequired", "snapshot");
    const ref = snapshots[0].ref;
    requireValue("kind" in ref && same26(ref.allowedScopes, fixedScopes) && same26(input2.allowedScopes, fixedScopes), "WorkflowScopeBindingMismatch", "scopes");
    const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + "/" + snapshots[0].directory + "/release" }, signal);
    let nodeContext;
    if (input2.builderBindings !== void 0) {
      const readSource = input2.nodeContextSnapshot?.kind === "StandaloneWorkflowNodeSnapshot" ? readStandaloneApprovalWorkflowResources : readCompleteWorkflowResources;
      const source3 = await readSource(original.catalog, fixedScopes, signal);
      requireValue(same26(source3.release, input2.resourceRelease) && same26(source3.builderBindings, input2.builderBindings) && same26(source3.resources, input2.resources), "WorkflowAgentSnapshotMismatch", "restoredWorkflowSource");
      if (input2.operation === "Create") {
        requireValue(input2.preparation.kind === "Create" && input2.nodeContextSnapshot, "WorkflowNodeContextCapabilityRequired", "preparation");
        const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target2 } = input2.target;
        const principal = workflowPrincipalFromReads(input2.preparation.reads, target2);
        nodeContext = await this.workflow.restoreNodeContext(input2.nodeContextSnapshot, principal, target2, source3, signal, input2.preparation.input.definitionJson);
      } else if (input2.preparation.kind === "ApprovalDraftEdit") {
        requireValue(input2.nodeContextSnapshot, "WorkflowNodeContextCapabilityRequired", "preparation");
        const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target2 } = input2.target;
        nodeContext = await this.workflow.restoreNodeContext(input2.nodeContextSnapshot, input2.preparation.principal, target2, source3, signal, input2.definition.definition, input2.preparation.baseline);
        validateNativeApprovalDefinition(input2.definition.definition, input2.definition.target, input2.preparation.principal, { resources: source3.resources, finalizedContext: workflowNodeFinalizedContext(nodeContext) }, input2.publication, signal, workflowNodeRunValidation(nodeContext, this.dependencies.finalizedValidation));
      }
    }
    if (!input2.builderBindings) {
      for (const resource of input2.resources) {
        const document = await original.catalog.get(resource.relativePath, fixedScopes, signal);
        requireValue(document.content === resource.content && document.contentHash === resource.contentHash, "WorkflowResourceHashMismatch", resource.relativePath);
      }
    }
    const authority = nodeContext && input2.preparation.kind === "Create" ? issueWorkflowExecutionAuthority(input2, nodeContext, this.dependencies.finalizedValidation) : void 0;
    requireValue(same26(request.arguments, workflowExecutionArguments(input2)), "WorkflowFixedRequestMismatch", "request.arguments");
    signal?.throwIfAborted();
    return { run, step, state: state2, request, input: input2, authority };
  }
  async simulationHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const fixed = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(fixed.request.binding.adapterBinding === WORKFLOW_EXECUTION_BINDING, "WorkflowSimulationBindingRequired", "request");
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", fixed.request.binding, connectionOf(this.identity), signal, fixed.authority);
    await this.abortBarrier(store, handoff2.run.revision, signal);
    return { ...handoff2, mode: "WorkflowSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision2, action, scopes, signal) {
    const fixedAction = deepFreeze(structuredClone(action));
    const fixed = await this.restorePrepared(store, revision2, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
    requireValue(same26(fixedAction, fixed.state.fileAction), "FileActionMismatch", "action");
    const claim = await store.claimWorkflowSimulation(this.identity, revision2, fixedAction, signal, fixed.authority);
    await this.abortBarrier(store, claim.run.revision, signal);
    return { ...claim, mode: "WorkflowSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async abortBarrier(store, revision2, signal) {
    if (signal?.aborted) {
      const cancelled = await store.cancelRun(this.identity, revision2);
      await store.resume(this.identity, cancelled.revision);
      signal.throwIfAborted();
    }
  }
  async submitHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const fixed = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, "WorkflowNativeSaveContractRequired", "request");
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", fixed.request.binding, connectionOf(this.identity), signal, fixed.authority);
    await this.abortBarrier(store, handoff2.run.revision, signal);
    return handoff2;
  }
  /** Durable native claim precedes exposure of the one exact registered call. Old simulations remain closed. */
  async dispatchGate(store, revision2, action, scopes, signal) {
    const fixedAction = deepFreeze(structuredClone(action));
    const fixed = await this.restorePrepared(store, revision2, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
    requireValue(fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, "WorkflowIdentityReceiptUnconfirmed", "transport");
    requireValue(same26(fixedAction, fixed.state.fileAction), "FileActionMismatch", "action");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixedAction, signal, fixed.authority);
    await this.abortBarrier(store, claim.run.revision, signal);
    return { ...claim, call: { registeredToolName: registeredTool("appbuilder_component_save"), arguments: claim.request.arguments } };
  }
  async acceptResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    const restored = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(restored.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING && same26(fixed.action, restored.state.fileAction), "WorkflowNativeSaveContractRequired", "action");
    return store.acceptReceipt(this.identity, revision2, {
      action: fixed.action,
      outcome: workflowNativeSaveResponse(restored.input, restored.request.requestHash, asJson3(fixed.response))
    });
  }
  async submitOnce(store, revision2, action, call, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call;
    const claim = await this.dispatchGate(store, revision2, fixed.action, fixed.scopes, signal);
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
    return this.acceptResponse(store, run.revision, fixed.action, response3, fixed.scopes);
  }
  async confirmedSource(store, revision2, stepKey, attempt, scopes, signal) {
    const fixed = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    if (fixed.request.binding.adapterBinding !== WORKFLOW_NATIVE_SAVE_BINDING)
      return null;
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  async initializeLifecycle(store, revision2, stepKey, attempt, input2, scopes, signal) {
    requireValue(this.lifecycleEnabled, "WorkflowLifecycleNotInRelease", "release");
    const fixed = deepFreeze(structuredClone({ input: input2, scopes }));
    await this.restorePrepared(store, revision2, stepKey, attempt, fixed.scopes, signal);
    return store.initializeWorkflowLifecycle(this.identity, revision2, stepKey, attempt, fixed.input, signal);
  }
  async lifecycleNext(store, revision2, scopes, signal) {
    requireValue(this.lifecycleEnabled, "WorkflowLifecycleNotInRelease", "release");
    const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId), lifecycle = run.workflowLifecycle;
    requireValue(lifecycle, "WorkflowLifecycleUnavailable", "run");
    await this.restorePrepared(store, revision2, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixedScopes, signal);
    const summary2 = workflowLifecycleSummary(run);
    if (summary2.status !== "Ready")
      return { run, summary: summary2, call: null };
    const claim = await store.claimWorkflowLifecycle(this.identity, revision2, signal);
    return { ...claim, summary: workflowLifecycleSummary(claim.run) };
  }
  async acceptLifecycleResponse(store, revision2, actionRef, response3, scopes) {
    requireValue(this.lifecycleEnabled, "WorkflowLifecycleNotInRelease", "release");
    const fixed = deepFreeze(structuredClone({ actionRef, response: response3, scopes })), run = await store.loadRun(this.identity.runId), lifecycle = run.workflowLifecycle;
    requireValue(lifecycle, "WorkflowLifecycleUnavailable", "run");
    await this.restorePrepared(store, revision2, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixed.scopes);
    return store.acceptWorkflowLifecycleResponse(this.identity, revision2, fixed.actionRef, asJson3(fixed.response));
  }
  /** The host transports exact plugin-generated calls; the original Run owns progress and all raw outcomes. */
  async runLifecycle(store, call, scopes, signal) {
    const fixedScopes = deepFreeze([...scopes]), callback = call;
    while (true) {
      let run = await store.loadRun(this.identity.runId);
      if (signal?.aborted && !run.cancelled)
        run = await store.cancelRun(this.identity, run.revision);
      const next = await this.lifecycleNext(store, run.revision, fixedScopes);
      if (!next.call)
        return { run: next.run, summary: next.summary };
      let raw2;
      try {
        signal?.throwIfAborted();
        raw2 = await callback(next.call, signal);
      } catch {
        raw2 = { isError: true };
      }
      run = await store.loadRun(this.identity.runId);
      if (signal?.aborted && !run.cancelled)
        run = await store.cancelRun(this.identity, run.revision);
      const accepted = await this.acceptLifecycleResponse(store, run.revision, next.call.actionRef, raw2, fixedScopes);
      if (accepted.run.workflowLifecycle.calls.at(-1).result.status === "Pending") {
        try {
          await wait(1e3, void 0, { signal });
        } catch {
        }
      }
    }
  }
  async acceptSimulatedResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    const state2 = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(same26(state2.state.fileAction, fixed.action), "FileActionMismatch", "action");
    const outcome = workflowSimulationResponse(asJson3(fixed.response));
    const accepted = await store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome });
    return { ...accepted, responseHash: contentHash(asJson3(fixed.response)), mode: "WorkflowSimulation", formalIdentity: null };
  }
  /** Test callback only. Once claimed, every outcome stays Unknown; no retries or identity promotion. */
  async runSimulation(store, revision2, action, simulate, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), callback = simulate;
    const claim = await this.claimSimulation(store, revision2, fixed.action, fixed.scopes, signal);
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
    return this.acceptSimulatedResponse(store, run.revision, fixed.action, response3, fixed.scopes);
  }
  /** Legacy simulation observation helper; native confirmations use confirmedSource with the retained Store. */
  confirmedWorkflow() {
    return null;
  }
};
function workflowStoreTarget(parent, workflow) {
  return deepFreeze({ kind: "Workflow", workspaceId: parent.workspaceId, appId: parent.appId, ...workflow });
}

// dist/runtime/native-list-workflow-store.js
var NativeListWorkflowStoreAdapter = class {
  identity;
  publication;
  constructor(identity2, release) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    const workflow = new NativeWorkflowAdapter(connectionOf(identity2), release);
    requireValue(workflow.publication, "BundleStorePublicationRequired", "release");
    this.publication = workflow.publication;
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "ListWorkflowBundle",
      workflowType: 1,
      storeIntegration: "OriginalLocalStepStore",
      nativeCreate: true,
      localCreatePreparation: true,
      isolatedNativeCreate: true,
      preparation: ["Create", "LayoutRepair", "TriggerTitleUpdate", "DefinitionEdit"],
      wholeBundleAtomicSave: true,
      publication: false,
      runtime: false,
      automaticReplay: false,
      automaticReadback: false
    });
  }
  binding(operation4) {
    return {
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "list.workflow-bundle",
      operation: operation4 === "Create" ? "create" : "update",
      toolName: "appbuilder_list_object_write",
      adapterBinding: LIST_WORKFLOW_EXECUTION_BINDING,
      contractHash: listWorkflowSaveToolHash
    };
  }
  async parent(store, parent, target2) {
    if (parent.kind !== "StoreParent")
      return;
    const run = await store.loadRun(parent.runId), submitted = await store.confirmedSubmission(parent.runId, parent.stepKey, parent.attempt);
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === parent.stepKey;
    }), state2 = step && currentAttempt(step), request = state2?.prepared?.request;
    requireValue(submitted && step?.definition.objectKind === "ListWorkflowBundle" && same26(step.definition.target, target2) && run.identity.environment === this.identity.environment && run.identity.host === this.identity.host && run.identity.endpoint === this.identity.endpoint && run.identity.connectionIdentity === this.identity.connectionIdentity && parent.runId !== this.identity.runId && parent.requestHash === submitted.requestHash && parent.sourceSchemaHash === submitted.sourceSchemaHash && parent.actionRef === submitted.actionRef && parent.operationId === submitted.operationId && request?.candidate.input.objectKind === "ListWorkflowBundle" && same26(parent.request, request.arguments) && state2?.fileReceipts?.some(function(r) {
      return r.outcome.result.status === "Succeeded" && same26(r.outcome.bundleResponse?.rawResponse, parent.response);
    }), "BundleStoreParentMismatch", "originalStore");
  }
  async prepareUpdate(store, revision2, stepKey, attempt, catalog, parentApp, target2, preparation, scopes, signal) {
    requireValue(preparation.kind === "DefinitionEdit" || preparation.kind === "LayoutRepair" || preparation.kind === "TriggerTitleUpdate", "BundleStorePreparationModeMismatch", "preparation");
    return this.prepare(store, revision2, stepKey, attempt, catalog, parentApp, target2, preparation, scopes, signal);
  }
  async prepareCreate(store, revision2, stepKey, attempt, catalog, parentApp, target2, preparation, scopes, signal) {
    requireValue(preparation.kind === "Create", "BundleStorePreparationModeMismatch", "preparation");
    return this.prepare(store, revision2, stepKey, attempt, catalog, parentApp, target2, preparation, scopes, signal);
  }
  async prepare(store, revision2, stepKey, attempt, catalog, parentApp, target2, preparation, scopes, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ parentApp, target: target2, preparation, scopes })), releaseDirectory = catalog.releaseDirectory;
    const lock = catalog.lock, resourceRelease = deepFreeze(structuredClone(lock)), get = catalog.get, verify = catalog.verifyRelease;
    const checkSource = function() {
      signal?.throwIfAborted();
      requireValue(catalog.releaseDirectory === releaseDirectory && catalog.lock === lock && same26(catalog.lock, resourceRelease) && catalog.get === get && catalog.verifyRelease === verify, "BundleStoreCatalogChanged", "catalog");
    };
    checkSource();
    if ("parent" in fixed.preparation)
      await this.parent(store, fixed.preparation.parent, fixed.target);
    checkSource();
    const resources = await listWorkflowBundleResources(catalog, fixed.scopes, signal);
    checkSource();
    const prep = fixed.preparation;
    const triggerId = prep.kind === "TriggerTitleUpdate" ? prep.triggerId : void 0;
    const common = {
      objectKind: "ListWorkflowBundle",
      target: fixed.target,
      parentApp: fixed.parentApp,
      publication: this.publication,
      resourceRelease,
      nativeFactsHash: listWorkflowExecutionFactsHash,
      allowedScopes: [...fixed.scopes],
      resources,
      references: [],
      changedPaths: prep.kind === "DefinitionEdit" ? [
        ...prep.nodes !== void 0 ? ["/childshapes"] : [],
        ...prep.variables !== void 0 ? ["/variables"] : [],
        ...prep.pageurls !== void 0 ? ["/pageurls"] : [],
        ...prep.name === void 0 ? [] : ["/Workflow/Name", ...prep.name.trim() === prep.baseline.Mapping.Title ? [] : ["/Mapping/Title"]],
        ...prep.description === void 0 ? [] : ["/Workflow/Description"],
        ...(prep.triggerConditions ?? []).map(function(change) {
          return "/Triggers/" + prep.baseline.Triggers.findIndex(function(t) {
            return t.ID === change.triggerId;
          }) + "/Rules/Conditions";
        }),
        ...(prep.triggerEdits ?? []).map(function(change) {
          return "/Triggers/" + prep.baseline.Triggers.findIndex(function(t) {
            return t.ID === change.triggerId;
          });
        }),
        ...(prep.addTriggers ?? []).map(function(_, i) {
          return "/Triggers/" + (prep.baseline.Triggers.length + i);
        })
      ] : prep.kind === "Create" ? ["/WorkflowBundle"] : prep.kind === "LayoutRepair" ? ["/childshapes/0/position", "/childshapes/1/position", "/graphposition"] : ["/Triggers/" + prep.baseline.Triggers.findIndex(function(t) {
        return t.ID === triggerId;
      }) + "/Title"]
    };
    const base3 = fixed.preparation.kind === "Create" ? { ...common, operation: "Create", preparation: fixed.preparation, definition: null } : { ...common, operation: "Update", preparation: fixed.preparation, definition: null };
    const definition = rebuildListWorkflowExecution(base3);
    const input2 = { ...base3, definition }, built = candidate(input2), args = listWorkflowExecutionArguments(input2);
    const ref = await createCatalogSnapshot(catalog, resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    checkSource();
    requireValue(same26(ref.release, input2.resourceRelease), "BundleStoreCatalogChanged", "catalog");
    signal?.throwIfAborted();
    const request = fixRequest({
      candidate: built,
      binding: this.binding(input2.operation),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([ref.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: listWorkflowSaveToolHash,
        policy: input2.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: input2.changedPaths
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref, releaseDirectory }], signal);
  }
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    signal?.throwIfAborted();
    const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId);
    requireValue(run.revision === revision2 && same26(run.identity, this.identity), "BundleStoreRunMismatch", "run");
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(step, "UnknownStep", stepKey);
    const state2 = currentAttempt(step), request = state2.prepared?.request;
    requireValue(state2.attempt === attempt && request?.candidate.input.objectKind === "ListWorkflowBundle", "BundleStoreRequestRequired", "request");
    const input2 = request.candidate.input;
    requireValue(same26(input2.publication, this.publication) && same26(request.binding, this.binding(input2.operation)) && same26(input2.target, step.definition.target) && same26(request.arguments, listWorkflowExecutionArguments(input2)), "BundleStoreFixedRequestMismatch", "request");
    if ("parent" in input2.preparation)
      await this.parent(store, input2.preparation.parent, input2.target);
    const retained3 = state2.prepared.snapshots;
    requireValue(retained3.length === 1 && "kind" in retained3[0].ref, "CatalogSnapshotRequired", "snapshot");
    const ref = retained3[0].ref;
    requireValue("kind" in ref && same26(ref.allowedScopes, fixedScopes) && same26(input2.allowedScopes, fixedScopes), "BundleStoreScopeMismatch", "scopes");
    const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + "/" + retained3[0].directory + "/release" }, signal);
    for (const r of input2.resources) {
      const d = await original.catalog.get(r.relativePath, fixedScopes, signal);
      requireValue(d.content === r.content && d.contentHash === r.contentHash, "BundleStoreResourceHashMismatch", r.relativePath);
    }
    signal?.throwIfAborted();
    return { run, step, state: state2, request, input: input2 };
  }
  async abortBarrier(store, revision2, signal) {
    if (signal?.aborted) {
      const cancelled = await store.cancelRun(this.identity, revision2);
      await store.resume(this.identity, cancelled.revision);
      signal.throwIfAborted();
    }
  }
  async submitHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const fixed = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", fixed.request.binding, connectionOf(this.identity));
    await this.abortBarrier(store, handoff2.run.revision, signal);
    return handoff2;
  }
  async dispatchGate(store, revision2, action, scopes, signal, _freshBundle) {
    const fixedAction = deepFreeze(structuredClone(action)), fixed = await this.restorePrepared(store, revision2, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
    requireValue(same26(fixedAction, fixed.state.fileAction), "FileActionMismatch", "action");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixedAction);
    await this.abortBarrier(store, claim.run.revision, signal);
    return { ...claim, call: { registeredToolName: registeredTool("appbuilder_list_object_write"), arguments: claim.request.arguments } };
  }
  async acceptResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    const restored = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(same26(fixed.action, restored.state.fileAction), "FileActionMismatch", "action");
    return store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: listWorkflowSaveResponse(restored.input, asJson3(fixed.response)) });
  }
  async confirmedSource(store, revision2, stepKey, attempt, scopes, signal) {
    const fixed = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const submitted = await store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    const response3 = fixed.state.fileReceipts?.find(function(r) {
      return r.outcome.result.status === "Succeeded";
    })?.outcome.bundleResponse;
    if (!submitted || !response3)
      return null;
    return deepFreeze({
      kind: "StoreParent",
      runId: this.identity.runId,
      stepKey,
      attempt,
      requestHash: submitted.requestHash,
      sourceSchemaHash: submitted.sourceSchemaHash,
      actionRef: submitted.actionRef,
      operationId: submitted.operationId,
      request: fixed.input.definition.request,
      response: response3.rawResponse
    });
  }
  async submitOnce(store, revision2, action, call, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes }));
    const claim = await this.dispatchGate(store, revision2, fixed.action, fixed.scopes, signal);
    let response3;
    try {
      signal?.throwIfAborted();
      response3 = await call(claim.request, signal);
    } catch {
      response3 = { isError: true };
    }
    let run = await store.loadRun(this.identity.runId);
    if (signal?.aborted && !run.cancelled)
      run = await store.cancelRun(this.identity, run.revision);
    return this.acceptResponse(store, run.revision, fixed.action, response3, fixed.scopes);
  }
};

// dist/runtime/native-scheduled-workflow-store.js
var NativeScheduledWorkflowStoreAdapter = class {
  identity;
  publication;
  workflow;
  constructor(identity2, publication2) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.workflow = new NativeScheduledWorkflowAdapter(connectionOf(identity2), void 0, publication2);
    requireValue(this.workflow.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    this.publication = this.workflow.publication;
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "workflow.scheduled",
      workflowType: 3,
      storeIntegration: "OriginalLocalStepStore",
      preparation: ["CarrierRename", "CreateProductBody", "IndependentCarrierRename"],
      createPreparation: true,
      definitionAuthority: "ProductSchemaOnly",
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeSubmit: false,
      disabledDraft: { nativeSubmit: true, saveContractHash: scheduledDraftContractHash, ownCreateBoundRename: true },
      formalIdentity: null,
      publication: false,
      enablement: false,
      automaticReadback: false,
      automaticReplay: false,
      nativeBlockers: ["AUTO-011", "AUTO-012"]
    });
  }
  binding(operation4 = "update", construction = false, nativeDraft = false) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "workflow.scheduled",
      operation: operation4,
      toolName: "appbuilder_component_save",
      contractHash: scheduledWorkflowSaveToolHash,
      adapterBinding: nativeDraft ? SCHEDULED_WORKFLOW_DRAFT_BINDING : construction ? SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING : SCHEDULED_WORKFLOW_EXECUTION_BINDING
    });
  }
  async prepareRename(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory;
    const context2 = await this.workflow.prepareNativeRenameContext(catalog, fixed.input, fixed.scopes, signal);
    const target2 = { kind: "Workflow", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...fixed.input.target };
    const execution = {
      objectKind: "Workflow",
      operation: "Update",
      target: target2,
      parentApp: fixed.parentApp,
      definition: context2.candidate,
      preparation: { kind: "ScheduledRename", baseline: fixed.input.baseline, name: fixed.input.name },
      publication: this.publication,
      resourceRelease: context2.release,
      nativeFactsHash: scheduledNativeContractHash,
      allowedScopes: [...fixed.scopes],
      resources: context2.source.resources,
      references: [],
      changedPaths: ["/Name"]
    };
    const built = candidate(execution), args = scheduledWorkflowExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, context2.source.resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    requireValue(same26(snapshot.release, context2.release) && catalog.releaseDirectory === releaseDirectory, "ScheduledCatalogSourceChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: scheduledWorkflowSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: ["/Name"]
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async prepareCreate(store, revision2, stepKey, attempt, catalog, parentApp, input2, reads, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, reads, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, reads, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const context2 = await this.workflow.prepareNativeCreateContext(catalog, fixed.input, fixed.reads, fixed.scopes, signal);
    requireValue(catalog.get === get, "ScheduledCatalogEntryChanged", "catalog.get");
    return this.prepareConstruction(store, revision2, stepKey, attempt, catalog, fixed.parentApp, context2, fixed.scopes, releaseDirectory, get, signal);
  }
  async prepareCarrierRename(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const context2 = await this.workflow.prepareNativeCarrierRenameContext(catalog, fixed.input, fixed.scopes, signal);
    requireValue(catalog.get === get, "ScheduledCatalogEntryChanged", "catalog.get");
    return this.prepareConstruction(store, revision2, stepKey, attempt, catalog, fixed.parentApp, context2, fixed.scopes, releaseDirectory, get, signal);
  }
  async prepareConstruction(store, revision2, stepKey, attempt, catalog, parentApp, context2, scopes, releaseDirectory, get, signal) {
    const target2 = { kind: "Workflow", workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...context2.candidate.target };
    const created = context2.source.kind === "ScheduledCreate";
    const execution = {
      objectKind: "Workflow",
      operation: created ? "Create" : "Update",
      target: target2,
      parentApp,
      definition: context2.candidate,
      preparation: context2.source.kind === "ScheduledCreate" ? { kind: "ScheduledCreate", source: context2.source.input, reads: asJson3(context2.source.reads) } : { kind: "ScheduledCarrierRename", source: context2.source.input },
      publication: this.publication,
      resourceRelease: context2.release,
      nativeFactsHash: scheduledConstructionFactsHash,
      allowedScopes: [...scopes],
      resources: context2.source.resources,
      references: [],
      changedPaths: created ? ["/definition"] : ["/Name"]
    };
    const built = candidate(execution), args = workflowExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, context2.source.resources.map(function(r) {
      return r.relativePath;
    }), scopes, signal);
    requireValue(same26(snapshot.release, context2.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "ScheduledCatalogSourceChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(created ? "create" : "update", true),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: scheduledWorkflowSaveToolHash,
        policy: created ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    signal?.throwIfAborted();
    const fixedScopes = scheduledWorkflowScopes(scopes, signal);
    const request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(input2.objectKind === "Workflow" && input2.target.workflowType === 3, "ScheduledFixedRequestMismatch", "kind");
    requireValue(input2.preparation.kind !== "ScheduledDraftEdit", "WorkflowDraftEditDedicatedHostRequired", "preparation");
    requireValue(same26(request.binding, this.binding(input2.operation === "Create" ? "create" : "update", input2.preparation.kind !== "ScheduledRename", isNativeScheduledDraftInput(input2))) && same26(input2.publication, this.publication) && same26(input2.allowedScopes, fixedScopes) && same26(request.arguments, workflowExecutionArguments(input2)), "ScheduledFixedRequestMismatch", "request");
    if (isNativeScheduledDraftInput(input2))
      await this.checkOwnCreate(store, input2);
    signal?.throwIfAborted();
    return request;
  }
  async simulationHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
    return { ...handoff2, mode: "WorkflowSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    signal?.throwIfAborted();
    const claim = await store.claimWorkflowSimulation(this.identity, revision2, fixed, signal);
    signal?.throwIfAborted();
    return { ...claim, mode: "WorkflowSimulation", nativeSubmit: false, formalIdentity: null };
  }
  /** Explicit local fixture observation. Late acknowledgements are retained even after caller cancellation. */
  async acceptSimulatedResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === fixed.action.stepKey;
    });
    requireValue(step && same26(currentAttempt(step).fileAction, fixed.action), "FileActionMismatch", "action");
    const result = await store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: workflowSimulationResponse(asJson3(fixed.response)) });
    return { ...result, mode: "WorkflowSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async dispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    requireValue(false, "ScheduledSaveContractUnconfirmed", "Type3Draft/rootMapping/formalIdentityReceipt");
  }
  async prepareDraftCreate(store, revision2, stepKey, attempt, catalog, parentApp, input2, reads, allocation, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, reads, allocation, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, reads, allocation, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
    const { nodeIds, ...createInput } = fixed.input.input;
    const prepared2 = prepareScheduledWorkflow({ ...fixed.input.input, resources });
    const graph = prepared2.definition.definitionJson;
    const source3 = graph.graphposition === void 0 ? { ...fixed.input, input: { ...createInput, definitionJson: { ...graph, graphposition: approvalWorkflowInitialViewport(graph.childshapes) } } } : fixed.input;
    const definition = prepareScheduledDraftCreate(source3, fixed.allocation, this.publication, resources, signal);
    return this.prepareDraft(store, revision2, stepKey, attempt, catalog, fixed.parentApp, definition, { kind: "ScheduledCreate", source: source3, reads: asJson3(fixed.reads) }, { allocation: fixed.allocation }, resources, fixed.scopes, releaseDirectory, get, signal);
  }
  async prepareDraftRename(store, revision2, stepKey, attempt, catalog, parentApp, input2, confirmedCreate, baselineRead, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, confirmedCreate, baselineRead, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, confirmedCreate, baselineRead, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
    const definition = prepareScheduledDraftRename(fixed.input, asJson3(fixed.baselineRead), this.publication, resources, signal);
    return this.prepareDraft(store, revision2, stepKey, attempt, catalog, fixed.parentApp, definition, { kind: "ScheduledCarrierRename", source: fixed.input }, { confirmedCreate: fixed.confirmedCreate, baselineRead: asJson3(fixed.baselineRead) }, resources, fixed.scopes, releaseDirectory, get, signal);
  }
  async prepareDraft(store, revision2, stepKey, attempt, catalog, parentApp, definition, preparation, identity2, resources, scopes, releaseDirectory, get, signal) {
    const binding = captureCatalogLock(catalog, "ScheduledCatalogSourceChanged", signal);
    const created = definition.operation === "Create";
    const execution = {
      objectKind: "Workflow",
      operation: created ? "Create" : "Update",
      target: { kind: "Workflow", workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...definition.target },
      parentApp,
      definition,
      preparation,
      publication: this.publication,
      resourceRelease: binding.release,
      nativeFactsHash: scheduledConstructionFactsHash,
      scheduledDraftContractHash,
      ...identity2,
      resources,
      allowedScopes: [...scopes],
      references: [],
      changedPaths: created ? ["/definition"] : ["/Name"]
    };
    await this.checkOwnCreate(store, execution);
    signal?.throwIfAborted();
    const built = candidate(execution), args = workflowExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, resources.map(function(r) {
      return r.relativePath;
    }), scopes, signal);
    binding.check();
    requireValue(same26(snapshot.release, binding.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "ScheduledCatalogSourceChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(created ? "create" : "update", true, true),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: scheduledWorkflowSaveToolHash,
        policy: created ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async checkOwnCreate(store, input2) {
    if (input2.operation === "Create")
      return;
    const parent = input2.confirmedCreate;
    requireValue(parent && input2.preparation.kind === "ScheduledCarrierRename", "ScheduledOwnCreateRequired", "parent");
    const own = await store.confirmedSubmission(this.identity.runId, parent.stepKey, parent.attempt);
    requireValue(own && same26(own.identity, this.identity), "ScheduledOwnCreateRequired", "identity");
    validateScheduledDraftParent(input2, own);
  }
  async draftHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeScheduledDraftInput(request.candidate.input), "ScheduledDraftContractRequired", "input");
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async draftDispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes }));
    const request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
    requireValue(isNativeScheduledDraftInput(request.candidate.input), "ScheduledDraftContractRequired", "input");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixed.action, signal);
    signal?.throwIfAborted();
    return { ...claim, call: { registeredToolName: registeredTool("appbuilder_component_save"), arguments: claim.request.arguments } };
  }
  async acceptDraftResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    const request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(isNativeScheduledDraftInput(request.candidate.input), "ScheduledDraftContractRequired", "input");
    return store.acceptReceipt(this.identity, revision2, {
      action: fixed.action,
      outcome: scheduledDraftSaveResponse(request.candidate.input, request.requestHash, asJson3(fixed.response))
    });
  }
  async submitDraftOnce(store, revision2, action, call, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call;
    const claim = await this.draftDispatchGate(store, revision2, fixed.action, fixed.scopes, signal);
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
  async confirmedDraft(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    if (!isNativeScheduledDraftInput(request.candidate.input))
      return null;
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  confirmedWorkflow() {
    return null;
  }
};

// dist/runtime/native-data-report-store.js
var NativeDataReportStoreAdapter = class {
  identity;
  publication;
  report;
  constructor(identity2, release) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.publication = captureAppPluginPublication(release);
    this.report = new NativeDataReportAdapter(connectionOf(identity2));
    requireValue(this.publication.host === identity2.host && this.publication.environment === identity2.environment && this.publication.endpoint === identity2.endpoint, "DataReportStorePublicationMismatch", "identity/publication");
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "report.data",
      storeIntegration: "OriginalLocalStepStore",
      preparation: ["FiniteUpdate"],
      parentConstruction: { create: true, independentNameOnlyUpdate: true, binding: DATA_REPORT_PARENT_BINDING },
      nativeDraft: { binding: DATA_REPORT_DRAFT_BINDING, nativeCreate: true, nativeSubmit: true, formalIdentity: "OwnCompletedDataReportSave", publisherInvocation: false, savedPublicationState: "Unconfirmed", initialLoadMayOccurOnSave: true, initialLoadOnPublish: true },
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeCreate: false,
      nativeSubmit: false,
      formalIdentity: null,
      automaticReadback: false,
      automaticReplay: false,
      nativeBlockers: ["LegacyOfflineBinding"]
    });
  }
  binding(input2) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "report.data",
      operation: input2?.operation === "Create" ? "create" : "update",
      toolName: "appbuilder_component_save",
      contractHash: dataReportSaveToolHash,
      adapterBinding: input2 ? dataReportExecutionBinding(input2) : DATA_REPORT_EXECUTION_BINDING
    });
  }
  async prepareDraft(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
    const resources = await dataReportDraftResources(catalog, fixed.scopes, signal), definition = prepareDataReportDraft(fixed.input, resources);
    const execution = {
      objectKind: "DataReport",
      operation: definition.operation,
      target: {
        kind: "DataReport",
        workspaceId: fixed.parentApp.workspaceId,
        appId: fixed.parentApp.appId,
        ...definition.target
      },
      parentApp: fixed.parentApp,
      definition,
      preparation: definition.domain,
      publication: this.publication,
      resourceRelease: catalog.lock,
      nativeFactsHash: dataReportNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources,
      references: [],
      changedPaths: definition.domain.diff.map(function(d) {
        return d.path;
      })
    };
    if (fixed.input.kind === "DataReportDraftRename") {
      const p = fixed.input.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
      requireValue(own && same26(own.identity, this.identity), "DataReportDraftOwnCreateRequired", "identity");
      validateDataReportDraftParent(execution, own);
    }
    signal?.throwIfAborted();
    const built = candidate(execution), args = dataReportExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "DataReportDraftCatalogChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(execution),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: dataReportSaveToolHash,
        policy: definition.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async draftHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeDataReportDraftInput(request.candidate.input), "DataReportDraftContractRequired", "input");
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async draftDispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
    requireValue(isNativeDataReportDraftInput(request.candidate.input), "DataReportDraftContractRequired", "input");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixed.action, signal);
    signal?.throwIfAborted();
    return {
      ...claim,
      call: {
        registeredToolName: registeredTool("appbuilder_component_save"),
        arguments: claim.request.arguments
      }
    };
  }
  async acceptDraftResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes })), request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(isNativeDataReportDraftInput(request.candidate.input), "DataReportDraftContractRequired", "input");
    return store.acceptReceipt(this.identity, revision2, {
      action: fixed.action,
      outcome: dataReportDraftSaveResponse(request.candidate.input, request.requestHash, asJson3(fixed.response))
    });
  }
  async confirmedDraft(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeDataReportDraftInput(request.candidate.input), "DataReportDraftContractRequired", "input");
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  async prepareParent(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get, release = structuredClone(catalog.lock);
    const context2 = await this.report.prepareParentContext(catalog, fixed.input, fixed.scopes, signal);
    const execution = {
      objectKind: "DataReport",
      operation: context2.candidate.operation,
      target: { kind: "DataReport", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context2.candidate.target },
      parentApp: fixed.parentApp,
      definition: context2.candidate,
      preparation: context2.candidate.domain,
      publication: this.publication,
      resourceRelease: context2.release,
      nativeFactsHash: dataReportNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources: context2.candidate.domain.resources,
      references: [],
      changedPaths: context2.candidate.domain.diff.map(function(d) {
        return d.path;
      })
    };
    const built = candidate(execution), args = dataReportExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    requireValue(same26(snapshot.release, release) && same26(release, context2.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "DataReportCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(execution),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: dataReportSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async prepareUpdate(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), releaseDirectory = catalog.releaseDirectory;
    const context2 = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
    const target2 = { kind: "DataReport", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context2.candidate.target };
    const execution = {
      objectKind: "DataReport",
      operation: "Update",
      target: target2,
      parentApp: fixed.parentApp,
      definition: context2.candidate,
      preparation: context2.preparation.candidate,
      publication: this.publication,
      resourceRelease: context2.preparation.release,
      nativeFactsHash: dataReportNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources: context2.preparation.candidate.resources,
      references: [],
      changedPaths: context2.preparation.candidate.diff.map(function(d) {
        return d.path;
      })
    };
    const built = candidate(execution), args = dataReportExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "DataReportCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: dataReportSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
  }
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    const fixedScopes = dataReportScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(input2.objectKind === "DataReport" && same26(request.binding, this.binding(input2)) && same26(input2.publication, this.publication) && same26(input2.allowedScopes, fixedScopes) && same26(request.arguments, dataReportExecutionArguments(input2)), "DataReportStoreRequestMismatch", "request");
    if (isNativeDataReportDraftInput(input2) && input2.definition.construction.kind === "DataReportDraftRename") {
      const p = input2.definition.construction.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
      requireValue(own && same26(own.identity, this.identity), "DataReportDraftOwnCreateRequired", "identity");
      validateDataReportDraftParent(input2, own);
    }
    signal?.throwIfAborted();
    return request;
  }
  async simulationHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
    signal?.throwIfAborted();
    return { ...handoff2, mode: "DataReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    const claimed = await store.claimDataReportSimulation(this.identity, revision2, fixed, signal);
    signal?.throwIfAborted();
    return { ...claimed, mode: "DataReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  /** Explicit local fixture observation; a late response does not become native acceptance. */
  async acceptSimulatedResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    const result = await store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: dataReportSimulationResponse(asJson3(parseMcpBody(fixed.response))) });
    return { ...result, mode: "DataReportSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async dispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    requireValue(false, "DataReportSaveUnconfirmed", "safeParentCarrier/formalDataReportReceipt");
  }
};

// dist/runtime/native-dashboard-store.js
var NativeDashboardStoreAdapter = class {
  identity;
  publication;
  report;
  constructor(identity2, release) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.publication = captureAppPluginPublication(release);
    this.report = new NativeDashboardAdapter(connectionOf(identity2));
    requireValue(this.publication.host === identity2.host && this.publication.environment === identity2.environment && this.publication.endpoint === identity2.endpoint, "DashboardStorePublicationMismatch", "identity/publication");
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "dashboard.page",
      storeIntegration: "OriginalLocalStepStore",
      preparation: ["FiniteUpdate"],
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeCreate: false,
      nativeSubmit: false,
      formalIdentity: null,
      automaticReadback: false,
      automaticReplay: false,
      nativeBlockers: ["AUTO-017", "AUTO-018"],
      nativeSave: { binding: DASHBOARD_SAVE_BINDING, nativeCreate: true, nativeSubmit: true, structuralUpdate: false, formalIdentity: "OwnCompletedDashboardSave", publicationRequired: false, queriesOnPageOpen: true }
    });
  }
  binding(input2) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: "dashboard.page",
      operation: input2?.operation.toLowerCase() ?? "update",
      toolName: "appbuilder_component_save",
      contractHash: dashboardSaveToolHash,
      adapterBinding: input2 ? dashboardExecutionBinding(input2) : DASHBOARD_EXECUTION_BINDING
    });
  }
  async prepareSave(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const captured = structuredClone({ parentApp, input: input2, scopes });
    requireValue(captured.input.intent.nativeActionStep === void 0 || captured.input.intent.nativeActionStep === true, "DashboardSaveIntentInvalid", "nativeActionStep");
    requireValue(captured.input.intent.stateExpression === void 0 || captured.input.intent.stateExpression === "SingleVariable", "DashboardSaveIntentInvalid", "stateExpression");
    if (captured.input.intent.create.source !== null && captured.input.intent.create.page === void 0) {
      captured.input.intent.nativeActionStep = true;
      captured.input.intent.stateExpression = "SingleVariable";
    }
    const fixed = deepFreeze(captured), releaseDirectory = catalog.releaseDirectory, get = catalog.get, entry = captureDashboardCatalogEntry(catalog, signal);
    const resources = await dashboardPageResources(catalog, fixed.scopes, signal, fixed.input.intent.create.page, fixed.input.kind === "DashboardSaveUpdate" ? fixed.input.edits : void 0), definition = prepareDashboardSave(fixed.input, resources);
    const execution = {
      objectKind: "Dashboard",
      operation: definition.operation,
      target: {
        kind: "Dashboard",
        workspaceId: fixed.parentApp.workspaceId,
        appId: fixed.parentApp.appId,
        ...definition.target
      },
      parentApp: fixed.parentApp,
      definition,
      preparation: definition.domain,
      publication: this.publication,
      resourceRelease: catalog.lock,
      nativeFactsHash: dashboardNativeFactsHash2,
      allowedScopes: [...fixed.scopes],
      resources,
      references: [],
      changedPaths: definition.domain.changedPaths
    };
    if (fixed.input.kind === "DashboardSaveUpdate") {
      const p = fixed.input.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
      requireValue(own && same26(own.identity, this.identity), "DashboardSaveOwnCreateRequired", "identity");
      const b = fixed.input.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : void 0;
      requireValue(!prior || same26(prior.identity, this.identity), "DashboardSaveOwnBaselineMismatch", "identity");
      validateDashboardSaveParent(execution, own, prior);
    }
    entry.check();
    const built = candidate(execution), args = dashboardExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, "DashboardSaveCatalogChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(execution),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: dashboardSaveToolHash,
        policy: definition.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    entry.check();
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    entry.check();
    return run;
  }
  async saveHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeDashboardSaveInput(request.candidate.input), "DashboardSaveContractRequired", "input");
    requireValue(request.candidate.input.definition.nativeSubmit, "DashboardStructuralSaveReceiptUnsupported", "native receipt");
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async saveDispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
    requireValue(isNativeDashboardSaveInput(request.candidate.input), "DashboardSaveContractRequired", "input");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixed.action, signal);
    signal?.throwIfAborted();
    return {
      ...claim,
      call: {
        registeredToolName: registeredTool("appbuilder_component_save"),
        arguments: claim.request.arguments
      }
    };
  }
  async acceptSaveResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes })), request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(isNativeDashboardSaveInput(request.candidate.input), "DashboardSaveContractRequired", "input");
    return store.acceptReceipt(this.identity, revision2, {
      action: fixed.action,
      outcome: dashboardSaveResponse(request.candidate.input, request.requestHash, asJson3(fixed.response))
    });
  }
  async confirmedSave(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeDashboardSaveInput(request.candidate.input), "DashboardSaveContractRequired", "input");
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  async prepareUpdate(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), entry = captureDashboardCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
    const context2 = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
    entry.check();
    const target2 = { kind: "Dashboard", workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context2.candidate.target };
    const execution = {
      objectKind: "Dashboard",
      operation: "Update",
      target: target2,
      parentApp: fixed.parentApp,
      definition: context2.candidate,
      preparation: context2.preparation.candidate,
      publication: this.publication,
      resourceRelease: context2.preparation.release,
      nativeFactsHash: dashboardNativeFactsHash2,
      allowedScopes: [...fixed.scopes],
      resources: context2.preparation.candidate.resources,
      references: [],
      changedPaths: context2.preparation.candidate.diff.map(function(d) {
        return d.path;
      })
    };
    const built = candidate(execution), args = dashboardExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    entry.check();
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "DashboardCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: dashboardSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    entry.check();
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    entry.check();
    return run;
  }
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    const fixedScopes = dashboardScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(input2.objectKind === "Dashboard" && same26(request.binding, this.binding(input2)) && same26(input2.publication, this.publication) && same26(input2.allowedScopes, fixedScopes) && same26(request.arguments, dashboardExecutionArguments(input2)), "DashboardStoreRequestMismatch", "request");
    if (isNativeDashboardSaveInput(input2) && input2.definition.construction.kind === "DashboardSaveUpdate") {
      const p = input2.definition.construction.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
      requireValue(own && same26(own.identity, this.identity), "DashboardSaveOwnCreateRequired", "identity");
      const b = input2.definition.construction.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : void 0;
      requireValue(!prior || same26(prior.identity, this.identity), "DashboardSaveOwnBaselineMismatch", "identity");
      validateDashboardSaveParent(input2, own, prior);
    }
    signal?.throwIfAborted();
    return request;
  }
  async simulationHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
    signal?.throwIfAborted();
    return { ...handoff2, mode: "DashboardSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    const claimed = await store.claimDashboardSimulation(this.identity, revision2, fixed, signal);
    signal?.throwIfAborted();
    return { ...claimed, mode: "DashboardSimulation", nativeSubmit: false, formalIdentity: null };
  }
  /** Explicit local fixture observation; a late response does not become native acceptance. */
  async acceptSimulatedResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    const result = await store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: dashboardSimulationResponse(asJson3(parseMcpBody(fixed.response))) });
    return { ...result, mode: "DashboardSimulation", nativeSubmit: false, formalIdentity: null };
  }
  async dispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    requireValue(false, "DashboardSaveUnconfirmed", "safePageCarrier/formalDashboardReceipt");
  }
};

// dist/runtime/native-akagent-store.js
var AkAgentStoreAdapter = class {
  agentKind;
  identity;
  publication;
  constructor(agentKind, identity2, release) {
    this.agentKind = agentKind;
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.publication = captureAppPluginPublication(release);
    if (agentKind === "AIAgent")
      new NativeAgentAdapter(connectionOf(identity2));
    else
      new NativeCopilotAdapter(connectionOf(identity2));
    requireValue(this.publication.host === identity2.host && this.publication.environment === identity2.environment && this.publication.endpoint === identity2.endpoint, "AkAgentStorePublicationMismatch", "identity/publication");
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: akAgentObjectId(this.agentKind),
      agentKind: this.agentKind,
      storeIntegration: "OriginalLocalStepStore",
      preparation: ["FiniteUpdate"],
      restoreOriginals: true,
      localSimulationOnce: true,
      nativeCreate: false,
      nativeSubmit: false,
      formalIdentity: null,
      automaticReadback: false,
      automaticReplay: false,
      nativeBlockers: ["AUTO-020", "AUTO-021"],
      nativeSave: { available: true, binding: AKAGENT_SAVE_BINDINGS[this.agentKind], nativeCreate: true, nativeSubmit: true, formalIdentity: "OwnCompletedAkAgentSave" }
    });
  }
  binding(input2) {
    return deepFreeze({
      environment: this.identity.environment,
      host: this.identity.host,
      objectId: akAgentObjectId(this.agentKind),
      operation: input2?.operation.toLowerCase() ?? "update",
      toolName: "appbuilder_component_save",
      contractHash: akAgentSaveToolHash,
      adapterBinding: input2 ? akAgentExecutionBinding(input2) : AKAGENT_EXECUTION_BINDINGS[this.agentKind]
    });
  }
  async prepareSave(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), entry = captureAkAgentCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
    const resources = await akAgentResources(catalog, fixed.scopes, signal), definition = prepareAkAgentSave(fixed.input, resources);
    requireValue(definition.agentKind === this.agentKind, "AkAgentSaveKindMismatch", "kind");
    const execution = {
      objectKind: this.agentKind,
      operation: definition.operation,
      target: { kind: this.agentKind, workspaceId: fixed.parentApp.workspaceId, ...definition.target },
      parentApp: fixed.parentApp,
      definition,
      preparation: definition.domain,
      publication: this.publication,
      resourceRelease: catalog.lock,
      nativeFactsHash: akAgentNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources,
      references: [],
      changedPaths: definition.domain.changedPaths
    };
    if (fixed.input.kind === "AkAgentSaveUpdate") {
      const p = fixed.input, own = await store.confirmedSubmission(this.identity.runId, p.confirmedCreate.stepKey, p.confirmedCreate.attempt);
      const b = p.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : void 0;
      requireValue(own && same26(own.identity, this.identity) && (!prior || same26(prior.identity, this.identity)), "AkAgentSaveOwnParentMismatch", "identity");
      validateAkAgentSaveParent(execution, own, prior);
    }
    entry.check();
    const built = candidate(execution), args = anyAkAgentExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    entry.check();
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "AkAgentSaveCatalogChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(execution),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: akAgentSaveToolHash,
        policy: execution.operation === "Create" ? "ProductStrict" : "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    signal?.throwIfAborted();
    entry.check();
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    entry.check();
    return run;
  }
  async saveHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeAkAgentSaveInput(request.candidate.input), "AkAgentSaveContractRequired", "input");
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async saveDispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone({ action, scopes }));
    const request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
    requireValue(isNativeAkAgentSaveInput(request.candidate.input), "AkAgentSaveContractRequired", "input");
    const claim = await store.claimNativeDispatch(this.identity, revision2, fixed.action, signal);
    signal?.throwIfAborted();
    return { ...claim, call: { registeredToolName: registeredTool("appbuilder_component_save"), arguments: claim.request.arguments } };
  }
  async acceptSaveResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    const request = await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    requireValue(isNativeAkAgentSaveInput(request.candidate.input), "AkAgentSaveContractRequired", "input");
    return store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: akAgentSaveResponse(request.candidate.input, request.requestHash, asJson3(fixed.response)) });
  }
  async confirmedSave(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeAkAgentSaveInput(request.candidate.input), "AkAgentSaveContractRequired", "input");
    return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
  }
  async prepareUpdate(store, revision2, stepKey, attempt, catalog, parentApp, input2, scopes, signal) {
    signal?.throwIfAborted();
    assertJson({ parentApp, input: input2, scopes });
    const fixed = deepFreeze(structuredClone({ parentApp, input: input2, scopes })), entry = captureAkAgentCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
    requireValue(fixed.input.kind === this.agentKind, "AkAgentKindInvalid", "input");
    const connection3 = connectionOf(this.identity);
    const preparation = this.agentKind === "AIAgent" ? await new NativeAgentAdapter(connection3).prepareUpdateSnapshot(catalog, fixed.input, fixed.scopes, signal) : await new NativeCopilotAdapter(connection3).prepareUpdateSnapshot(catalog, fixed.input, fixed.scopes, signal);
    entry.check();
    const target2 = { kind: this.agentKind, workspaceId: fixed.parentApp.workspaceId, ...preparation.candidate.input.target };
    const execution = {
      objectKind: this.agentKind,
      operation: "Update",
      target: target2,
      parentApp: fixed.parentApp,
      definition: prepareNativeAkAgentUpdate(preparation.candidate),
      preparation: preparation.candidate,
      publication: this.publication,
      resourceRelease: preparation.release,
      nativeFactsHash: akAgentNativeFactsHash,
      allowedScopes: [...fixed.scopes],
      resources: preparation.candidate.input.resources,
      references: [],
      changedPaths: preparation.candidate.diff.map(function(d) {
        return d.path;
      })
    };
    const built = candidate(execution), args = akAgentExecutionArguments(execution);
    const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(function(r) {
      return r.relativePath;
    }), fixed.scopes, signal);
    entry.check();
    requireValue(same26(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, "AkAgentCatalogEntryChanged", "catalog");
    const request = fixRequest({
      candidate: built,
      binding: this.binding(),
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
      validation: {
        candidateHash: contentHash(asJson3(built)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: akAgentSaveToolHash,
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: execution.changedPaths
      }
    });
    entry.check();
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    entry.check();
    return run;
  }
  async restorePrepared(store, revision2, stepKey, attempt, scopes, signal) {
    const fixedScopes = akAgentScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue((input2.objectKind === "AIAgent" || input2.objectKind === "Copilot") && input2.objectKind === this.agentKind && same26(request.binding, this.binding(input2)) && same26(input2.publication, this.publication) && same26(input2.allowedScopes, fixedScopes) && same26(request.arguments, anyAkAgentExecutionArguments(input2)), "AkAgentStoreRequestMismatch", "request");
    signal?.throwIfAborted();
    return request;
  }
  async simulationHandoff(store, revision2, stepKey, attempt, scopes, signal) {
    const request = await this.restorePrepared(store, revision2, stepKey, attempt, scopes, signal);
    const handoff2 = await store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
    signal?.throwIfAborted();
    return { ...handoff2, mode: "AkAgentSimulation", agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
  }
  async claimSimulation(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    const claimed = await store.claimAkAgentSimulation(this.identity, revision2, fixed, this.agentKind, signal);
    signal?.throwIfAborted();
    return { ...claimed, mode: "AkAgentSimulation", agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
  }
  async acceptSimulatedResponse(store, revision2, action, response3, scopes) {
    const fixed = deepFreeze(structuredClone({ action, response: response3, scopes }));
    await this.restorePrepared(store, revision2, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
    const result = await store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome: akAgentSimulationResponse(asJson3(parseMcpBody(fixed.response)), this.agentKind) });
    return { ...result, mode: "AkAgentSimulation", agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
  }
  async dispatchGate(store, revision2, action, scopes, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restorePrepared(store, revision2, fixed.stepKey, fixed.attempt, scopes, signal);
    requireValue(false, "AkAgentSaveUnconfirmed", "safeDraftPayload/formalOwnIdentity");
  }
};
var NativeAgentStoreAdapter = class extends AkAgentStoreAdapter {
  constructor(identity2, release) {
    super("AIAgent", identity2, release);
  }
};
var NativeCopilotStoreAdapter = class extends AkAgentStoreAdapter {
  constructor(identity2, release) {
    super("Copilot", identity2, release);
  }
};

// dist/runtime/custom-code-compiler.js
import vm from "node:vm";
function validatePublishedCustomCode(catalog, codeType, code, signal) {
  signal?.throwIfAborted();
  return validateCustomCode(codeType, code, { async compile(selectedType, source3, fileName) {
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const resources = await Promise.all(["babel.min.js", "babel-manifest.json"].map(async function(file) {
      const { relativePath, kind, content, contentHash: contentHash2 } = await authority.read("custom-code-compiler/" + file, ["custom-code-compiler"], signal);
      return { relativePath, kind, content, contentHash: contentHash2 };
    }));
    signal?.throwIfAborted();
    return createSnapshotCustomCodeCompiler(resources).compile(selectedType, source3, fileName);
  } });
}
function createSnapshotCustomCodeCompiler(resources) {
  const selected2 = /* @__PURE__ */ new Map();
  for (const file of ["babel.min.js", "babel-manifest.json"]) {
    const path = "custom-code-compiler/" + file, matches = resources.filter(function(r) {
      return r.relativePath === path;
    });
    requireValue(matches.length === 1, "MissingFixedResource", path);
    const resource = matches[0];
    exact(resource, ["relativePath", "content", "contentHash", "kind"], [], path);
    requireValue(resource.kind === "Sdk" && typeof resource.content === "string" && contentDigest(resource.content) === resource.contentHash, "ResourceHashMismatch", path);
    selected2.set(path, resource);
  }
  const manifest = JSON.parse(selected2.get("custom-code-compiler/babel-manifest.json").content);
  const source3 = selected2.get("custom-code-compiler/babel.min.js");
  requireValue(source3.contentHash === manifest.sha256, "CustomCodeCompilerHashMismatch", source3.relativePath);
  const context2 = vm.createContext({});
  new vm.Script(source3.content, { filename: "babel.min.js" }).runInContext(context2);
  const babel = context2.Babel;
  requireValue(babel.version === manifest.version, "CustomCodeCompilerVersionMismatch", "version");
  return { async compile(codeType, code, filename) {
    try {
      const presets = codeType === "component" ? [["env", { modules: "commonjs" }], ["typescript", { allExtensions: true, isTSX: true }], ["react", { runtime: "classic" }]] : [["env", { modules: "commonjs" }], "typescript"];
      if (!["component", "action", "service"].includes(codeType))
        throw new Error("Unsupported custom code type: " + codeType);
      const compiledCode = babel.transform(code, { sourceType: "module", presets, filename, comments: false, minified: false }).code ?? "";
      new vm.Script(compiledCode, { filename });
      return { success: true, compiledCode, diagnostics: [], compilerVersion: babel.version };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e), location = /\((\d+):(\d+)\)/.exec(message);
      const line = location ? Math.max(0, Number(location[1]) - 1) : null, character = location ? Number(location[2]) : null;
      return { success: false, compiledCode: null, compilerVersion: "babel-standalone", diagnostics: [{ code: "BABEL_TRANSFORM", message, severity: "error", line, character, endLine: line, endCharacter: character }] };
    }
  } };
}

// dist/runtime/builder-instruction-profile.js
function readBuilderControlSchemaBehavior(document) {
  if (document.kind === "Schema" && /^schemas\/control\/.+\/schema\.json$/.test(document.relativePath))
    return readControlSchemaBehavior(JSON.parse(document.content));
  return void 0;
}
async function buildBuilderInstructionProfile(resourceCatalog, agentType, signal) {
  const release = deepFreeze(structuredClone(resourceCatalog.lock));
  const unchanged = function() {
    return requireValue(canonicalReleaseJson(resourceCatalog.lock) === canonicalReleaseJson(release), "ProfileReleaseMismatch", "profile");
  };
  const publication2 = await resourceCatalog.getReleaseManifest(signal);
  unchanged();
  requireValue(publication2.sourceInventory?.agents === publication2.agents.length, "CompleteBuilderResourcePublicationRequired", "profile");
  const instruction = await resourceCatalog.resolveInstruction(agentType, signal);
  unchanged();
  requireValue(instruction.binding, "MissingProfileBinding", agentType);
  const snapshot = await resourceCatalog.resolveBuilderSnapshot(agentType, signal);
  unchanged();
  signal?.throwIfAborted();
  const schemas = { plan: snapshot.planSchemaJson, output: snapshot.outputSchemaJson, result: snapshot.resultSchemaJson };
  return deepFreeze({
    content: snapshot.instructions,
    stateBackedContent: snapshot.stateBackedInstructions,
    manifest: {
      formatVersion: "builder-profile-1.0",
      agentType,
      release,
      snapshotId: snapshot.snapshotId,
      contentHash: resourceDigest(snapshot.instructions),
      length: Buffer.byteLength(snapshot.instructions),
      stateBackedContentHash: resourceDigest(snapshot.stateBackedInstructions),
      stateBackedLength: Buffer.byteLength(snapshot.stateBackedInstructions),
      binding: instruction.binding,
      allowedScopes: instruction.allowedScopes,
      schemaHashes: Object.fromEntries(Object.entries(schemas).map(function([role, content]) {
        return [role, content === null ? null : resourceDigest(content)];
      })),
      resourceHashes: snapshot.resources.map(function(resource) {
        return { relativePath: resource.relativePath, kind: resource.kind, contentHash: resource.contentHash };
      })
    }
  });
}

// dist/runtime/native-workflow-draft-edit-store.js
import { join as join12 } from "node:path";
function workflowDraftMcpAccess(reads) {
  exact(reads, ["baselineRead", "principalRead", "permissionsRead"], [], "workflowDraftReads");
  requireValue(reads.permissionsRead && reads.principalRead, "WorkflowApprovalAuthorityRequired", "reads");
  const permissions = parseMcpBody(reads.permissionsRead);
  return { baselineRead: reads.baselineRead, approval: {
    principalRead: reads.principalRead,
    approvalPermissions: object(permissions, "approvalPermissions")
  } };
}
var baselineFields = [
  "Category",
  "Name",
  "Key",
  "IsItemPerm",
  "AppID",
  "ListID",
  "ProcModelID",
  "Description",
  "Ext",
  "DefResourceID",
  "DefResource",
  "Status",
  "DeployedDefID",
  "WorkflowType",
  "Settings",
  "Deployed",
  "NoRule",
  "Perms"
];
function completeBaseline(response3, target2) {
  const body = object(parseMcpBody(response3), "baselineRead");
  requireValue(response3.isError !== true && body.Status === 0, "WorkflowNativeBaselineUnconfirmed", "baselineRead");
  const baseline = object(body.Data, "baseline");
  exact(baseline, baselineFields, [], "draftCarrier");
  requireValue(String(baseline.AppID) === String(target2.appId) && baseline.ListID === "0" && baseline.ProcModelID === target2.workflowId && baseline.Key === target2.key && String(baseline.WorkflowType) === String(target2.workflowType) && baseline.DefResourceID !== target2.workflowId && baseline.DefResourceID !== target2.applicationId, "WorkflowDraftBaselineTargetMismatch", "baseline");
  return baseline;
}
function approvalAccess(access2, target2) {
  requireValue(access2.approval, "WorkflowApprovalAuthorityRequired", "approval");
  const { principalRead, approvalPermissions } = access2.approval;
  const configuration2 = validateWorkflowPermissionSnapshot({
    Component: "ApprovalForm",
    AppID: target2.appId,
    ListSetID: target2.applicationId,
    ID: target2.workflowId
  }, approvalPermissions);
  return { principalRead, permissionsHash: contentHash(asJson3(configuration2)) };
}
function ownCreate(run, target2, stepKey, parent, own) {
  exact(parent, ["stepKey", "attempt", "requestHash"], [], "confirmedCreate");
  text(parent.stepKey, "confirmedCreate.stepKey");
  sha256(parent.requestHash);
  const step = run.steps.find(function(item) {
    return item.definition.stepKey === stepKey;
  });
  requireValue(step?.definition.objectKind === "Workflow" && step.definition.operation === "Update" && same26(step.definition.target, target2) && dependsOn(run, step, parent.stepKey) && own && same26(own.identity, run.identity) && same26(own.definition.target, target2) && own.definition.objectKind === "Workflow" && own.definition.operation === "Create" && own.requestHash === parent.requestHash && own.attempt === parent.attempt && own.definition.stepKey === parent.stepKey && same26(own.confirmedIds, [target2.workflowId]) && own.proof === "CompletedSaveAndPreservedRequest", "WorkflowDraftOwnCreateRequired", "confirmedCreate");
  return own;
}
function checkParent(input2, baseline, own) {
  if (isNativeScheduledDraftInput(input2))
    return validateScheduledDraftParent(input2, own);
  const definition = object(own.sourceSchema, "createDefinition");
  requireValue(definition.kind === "NativeApprovalCandidate" && definition.operation === "Create", "WorkflowDraftOwnCreateRequired", "definition");
  const detail = object(object(definition.request, "request").detail, "detail");
  requireValue(baseline.DefResourceID === detail.DefResourceID, "WorkflowOwnBaselineMismatch", "DefResourceID");
}
function editBinding(identity2, scheduled2) {
  return {
    environment: identity2.environment,
    host: identity2.host,
    objectId: scheduled2 ? "workflow.scheduled" : "workflow.approval",
    operation: "update",
    toolName: "appbuilder_component_save",
    contractHash: scheduled2 ? scheduledWorkflowSaveToolHash : workflowSaveToolHash,
    adapterBinding: scheduled2 ? SCHEDULED_WORKFLOW_DRAFT_BINDING : WORKFLOW_NATIVE_SAVE_BINDING
  };
}
var NativeWorkflowDraftEditStoreAdapter = class {
  #identity;
  #approval;
  #publication;
  #currentRelease;
  #access;
  #validation;
  constructor(identity2, release, host, dependencies = {}) {
    checkIdentity(identity2);
    this.#identity = deepFreeze(structuredClone(identity2));
    this.#access = host?.withAuthorizedDraft.bind(host);
    this.#validation = dependencies.finalizedValidation;
    this.#publication = captureAppPluginPublication(release);
    this.#currentRelease = deepFreeze(structuredClone(release.components.resources.current.release));
    this.#approval = new NativeWorkflowAdapter(connectionOf(this.#identity), release, dependencies);
  }
  async #authorized(request, use, signal) {
    signal?.throwIfAborted();
    requireValue(this.#access, "WorkflowDraftEditHostRequired", "host");
    let operation4;
    await this.#access(deepFreeze({ identity: this.#identity, ...request }), function(access2) {
      requireValue(!operation4, "WorkflowDraftAuthorizationAlreadyUsed", "host");
      signal?.throwIfAborted();
      operation4 = use(access2);
      return operation4;
    }, signal);
    requireValue(operation4, "WorkflowDraftAuthorizationNotGranted", "host");
    return operation4;
  }
  async prepare(store, revision2, stepKey, attempt, catalog, parentApp, edit, confirmedCreate, scopes, signal) {
    var _this = this;
    const fixed = deepFreeze(structuredClone({ parentApp, edit, ...confirmedCreate ? { confirmedCreate } : {}, scopes }));
    asJson3(fixed);
    const { target: target2 } = fixed.edit;
    const existing = fixed.edit.kind === "ScheduledDefinition";
    const scheduled2 = existing || fixed.edit.kind === "ScheduledSettings";
    exact(fixed.edit, scheduled2 ? ["kind", "target", existing ? "changes" : "settings"] : ["kind", "target"], scheduled2 ? [] : ["forms", "nodeContextRef", "nodes", "emailExpressions", "listFieldAdditions", "variables"], "edit");
    requireValue(fixed.edit.kind === "Approval" && target2.workflowType === 2 || scheduled2 && target2.workflowType === 3, "WorkflowDraftEditBindingRequired", "edit");
    const run = await store.loadRun(this.#identity.runId);
    requireValue(run.revision === revision2 && same26(run.identity, this.#identity) && !run.cancelled, "WorkflowDraftRunMismatch", "run");
    const own = fixed.confirmedCreate ? ownCreate(run, target2, stepKey, fixed.confirmedCreate, await store.confirmedSubmission(run.identity.runId, fixed.confirmedCreate.stepKey, fixed.confirmedCreate.attempt)) : null;
    requireValue(existing ? !fixed.confirmedCreate : fixed.edit.kind === "Approval" || own, "WorkflowDraftOwnCreateRequired", "confirmedCreate");
    const catalogLock = captureCatalogLock(catalog, "WorkflowDraftCatalogChanged", signal), releaseDirectory = catalog.releaseDirectory;
    requireValue(same26(catalogLock.release, this.#currentRelease), "WorkflowDraftCurrentReleaseRequired", "catalog");
    const logical = { applicationId: target2.applicationId, workflowId: target2.workflowId, key: target2.key };
    return this.#authorized({
      intent: "Prepare",
      stepKey,
      attempt,
      target: target2,
      parentApp: fixed.parentApp,
      ...fixed.edit.kind === "Approval" && fixed.edit.nodeContextRef ? { nodeContextRef: fixed.edit.nodeContextRef } : {}
    }, async function(access2) {
      const baselineRead = deepFreeze(structuredClone(access2.baselineRead));
      const baseline = completeBaseline(baselineRead, target2);
      const common = {
        objectKind: "Workflow",
        operation: "Update",
        parentApp: fixed.parentApp,
        publication: _this.#publication,
        resourceRelease: catalogLock.release,
        allowedScopes: [...fixed.scopes],
        references: []
      };
      let input2;
      if (fixed.edit.kind === "Approval") {
        const authority = approvalAccess(access2, target2);
        const { forms, nodeContextRef, nodes, emailExpressions, listFieldAdditions, variables } = fixed.edit;
        const pageAndFieldEdits = {
          ...forms !== void 0 ? { forms } : {},
          ...variables !== void 0 ? { variables } : {},
          ...listFieldAdditions !== void 0 ? { listFieldAdditions } : {}
        };
        const context2 = await _this.#approval.prepareDraftEditContext(catalog, {
          target: { ...logical, workflowType: 2 },
          baselineRead,
          principalRead: authority.principalRead,
          ...nodeContextRef ? { nodeContextRef } : {},
          ...nodes ? { nodes } : {},
          ...emailExpressions !== void 0 ? { emailExpressions } : {},
          ...pageAndFieldEdits
        }, fixed.scopes, signal);
        requireValue(same26(context2.source.release, catalogLock.release), "WorkflowDraftCatalogChanged", "release");
        input2 = {
          ...common,
          target: fixed.edit.target,
          definition: context2.candidate,
          resources: context2.source.resources,
          nativeFactsHash: workflowNativeFactsHash,
          nativeSaveContractHash: workflowSaveContractHash,
          changedPaths: context2.changedPaths,
          builderBindings: context2.source.builderBindings,
          nodeContextSnapshot: context2.snapshot,
          preparation: {
            kind: "ApprovalDraftEdit",
            baseline,
            principal: context2.principal,
            ...fixed.confirmedCreate ? { confirmedCreate: fixed.confirmedCreate } : {},
            actionPermissionsHash: authority.permissionsHash,
            ...pageAndFieldEdits
          }
        };
      } else if (fixed.edit.kind === "ScheduledDefinition") {
        const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
        const { changes } = fixed.edit;
        exact(changes, [], ["name", "description", "settings", "nodes", "variables", "pageurls"], "changes");
        const encoded = encodeExistingSchedule({ ...changes, target: { ...logical, workflowType: 3 }, baselineRead }, _this.#publication, resources, signal);
        input2 = {
          ...common,
          target: fixed.edit.target,
          ...encoded,
          resources,
          nativeFactsHash: scheduledConstructionFactsHash,
          scheduledDraftContractHash,
          baselineRead: asJson3(baselineRead),
          preparation: { kind: "ScheduledDraftEdit", changes }
        };
      } else {
        const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal), { settings } = fixed.edit;
        input2 = {
          ...common,
          target: fixed.edit.target,
          definition: encodeScheduledDraftSettingsEdit({
            target: { ...logical, workflowType: 3 },
            baselineRead,
            settings
          }, _this.#publication, resources, signal),
          resources,
          nativeFactsHash: scheduledConstructionFactsHash,
          scheduledDraftContractHash,
          confirmedCreate: fixed.confirmedCreate,
          baselineRead: asJson3(baselineRead),
          changedPaths: ["/Settings"],
          preparation: { kind: "ScheduledDraftEdit", settings }
        };
      }
      if (own)
        checkParent(input2, baseline, own);
      const built = candidate(input2), args = workflowExecutionArguments(input2), binding = editBinding(_this.#identity, scheduled2);
      const normalized = normalizedScopes(fixed.scopes), paths = input2.resources.map(function(resource) {
        return resource.relativePath;
      }).filter(function(path) {
        return scopeAllows(path, normalized);
      });
      const snapshot = await createCatalogSnapshot(catalog, paths, fixed.scopes, signal);
      catalogLock.check();
      requireValue(same26(snapshot.release, input2.resourceRelease) && releaseDirectory === catalog.releaseDirectory, "WorkflowDraftCatalogChanged", "catalog");
      const request = fixRequest({
        candidate: built,
        binding,
        arguments: args,
        resourceSnapshotHash: contentHash(asJson3([snapshot.snapshotHash])),
        validation: {
          candidateHash: contentHash(asJson3(built)),
          encodedArgumentsHash: contentHash(args),
          schemaHash: binding.contractHash,
          policy: "ProductChangeScopedCompatibility",
          checkedPaths: input2.changedPaths
        }
      });
      return withWorkflowDraftEditAuthority(input2, function(authority) {
        return store.prepareRequest(_this.#identity, revision2, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal, authority);
      });
    }, signal);
  }
  async restore(store, revision2, stepKey, attempt, scopes, signal) {
    const fixedScopes = [...scopes];
    const request = await store.restoreFixedRequest(this.#identity, revision2, stepKey, attempt, signal);
    const run = await store.loadRun(this.#identity.runId);
    requireValue(run.revision === revision2 && same26(run.identity, this.#identity), "WorkflowDraftRunMismatch", "run");
    const step = run.steps.find(function(item) {
      return item.definition.stepKey === stepKey;
    });
    const state2 = currentAttempt(step), input2 = request.candidate.input;
    requireValue(input2.objectKind === "Workflow" && same26(input2.publication, this.#publication) && same26(input2.allowedScopes, fixedScopes), "WorkflowDraftFixedRequestMismatch", "request");
    const baseline = isNativeScheduledDraftInput(input2) && input2.preparation.kind === "ScheduledDraftEdit" ? completeBaseline(input2.baselineRead, input2.target) : !isScheduledWorkflowExecutionInput(input2) && input2.preparation.kind === "ApprovalDraftEdit" ? input2.preparation.baseline : void 0;
    requireValue(baseline && same26(request.binding, editBinding(this.#identity, input2.target.workflowType === 3)), "WorkflowDraftFixedRequestMismatch", "binding");
    return { request, run, state: state2, input: input2, baseline };
  }
  async #validateApproval(store, state2, input2, access2, signal) {
    requireValue(input2.preparation.kind === "ApprovalDraftEdit", "WorkflowDraftEditBindingRequired", "preparation");
    const current = approvalAccess(access2, input2.target), principal = workflowPrincipalFromCurrentUser(current.principalRead);
    requireValue(current.permissionsHash === input2.preparation.actionPermissionsHash && principal.id === input2.preparation.principal.id, "WorkflowApprovalAuthorityChanged", "principal/permissions");
    const retained3 = state2.prepared?.snapshots[0];
    requireValue(retained3 && "kind" in retained3.ref, "WorkflowDraftCatalogMissing", "snapshot");
    const original = await restoreCatalogSnapshot(retained3.ref, { releaseDirectory: join12(store.directory, retained3.directory, "release") }, signal);
    const source3 = await (input2.nodeContextSnapshot?.kind === "StandaloneWorkflowNodeSnapshot" ? readStandaloneApprovalWorkflowResources : readCompleteWorkflowResources)(original.catalog, input2.allowedScopes, signal);
    requireValue(same26(source3.release, input2.resourceRelease) && same26(source3.resources, input2.resources) && same26(source3.builderBindings, input2.builderBindings), "WorkflowAgentSnapshotMismatch", "resources");
    const node = await this.#approval.restoreNodeContext(input2.nodeContextSnapshot, principal, input2.definition.target, source3, signal, input2.definition.definition, input2.preparation.baseline);
    validateNativeApprovalDefinition(input2.definition.definition, input2.definition.target, principal, { resources: source3.resources, finalizedContext: workflowNodeFinalizedContext(node) }, input2.publication, signal, workflowNodeRunValidation(node, this.#validation));
  }
  async claimMcpEdit(store, revision2, stepKey, attempt, scopes, approvedRequestHash, reads, signal) {
    var _this = this;
    const { request, run, state: state2, input: input2 } = await this.restore(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(!run.cancelled && state2.state === "Prepared" && !state2.fileAction, "WorkflowDraftEditNotSubmittable", "state");
    requireValue(isNativeScheduledDraftInput(input2) ? input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation : input2.preparation.kind === "ApprovalDraftEdit" && input2.nodeContextSnapshot?.kind === "StandaloneWorkflowNodeSnapshot" && !input2.preparation.confirmedCreate, "WorkflowDraftEditBindingRequired", "preparation");
    requireValue(sha256(approvedRequestHash) === request.requestHash, "WorkflowDraftApprovalMismatch", "approvedRequestHash");
    if (!isNativeScheduledDraftInput(input2)) {
      requireValue(reads, "WorkflowApprovalAuthorityRequired", "reads");
      await this.#validateApproval(store, state2, input2, workflowDraftMcpAccess(reads), signal);
    }
    return withWorkflowDraftEditAuthority(input2, async function(authority) {
      const handoff2 = await store.fileHandoff(_this.#identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(_this.#identity), signal, authority);
      const claim = await store.claimNativeDispatch(_this.#identity, handoff2.run.revision, handoff2.action, signal, authority);
      return {
        revision: claim.run.revision,
        action: handoff2.action,
        requestHash: request.requestHash,
        nativeInvocation: { toolName: "appbuilder_component_save", arguments: claim.request.arguments }
      };
    });
  }
  async acceptMcpEdit(store, revision2, stepKey, attempt, scopes, actionRef, response3, _legacyReadback, signal) {
    const { request, state: state2, input: input2 } = await this.restore(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(isNativeScheduledDraftInput(input2) ? input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation : input2.preparation.kind === "ApprovalDraftEdit" && input2.nodeContextSnapshot?.kind === "StandaloneWorkflowNodeSnapshot" && !input2.preparation.confirmedCreate, "WorkflowDraftEditBindingRequired", "preparation");
    requireValue(state2.fileAction?.actionRef === actionRef, "WorkflowHostClaimMismatch", "actionRef");
    if (isNativeScheduledDraftInput(input2)) {
      return store.acceptReceipt(this.#identity, revision2, {
        action: state2.fileAction,
        outcome: scheduledDraftSaveResponse(input2, request.requestHash, response3)
      });
    }
    const previous = state2.fileReceipts?.find(function(receipt) {
      return receipt.outcome.workflowSaveResponse && same26(receipt.outcome.workflowSaveResponse.rawResponse, response3);
    });
    return store.acceptReceipt(this.#identity, revision2, {
      action: state2.fileAction,
      outcome: previous?.outcome ?? workflowNativeSaveResponse(input2, request.requestHash, response3)
    });
  }
  async submitOnce(store, revision2, stepKey, attempt, scopes, signal) {
    var _this = this;
    const { request, run, state: state2, input: input2, baseline } = await this.restore(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(!run.cancelled && state2.state === "Prepared" && !state2.fileAction, "WorkflowDraftEditNotSubmittable", "state");
    const parent = isNativeScheduledDraftInput(input2) ? input2.confirmedCreate : input2.preparation.kind === "ApprovalDraftEdit" ? input2.preparation.confirmedCreate : void 0;
    const own = parent ? ownCreate(run, input2.target, stepKey, parent, await store.confirmedSubmission(run.identity.runId, parent.stepKey, parent.attempt)) : null;
    requireValue(input2.preparation.kind === "ApprovalDraftEdit" || own || input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation, "WorkflowDraftOwnCreateRequired", "confirmedCreate");
    if (own)
      checkParent(input2, baseline, own);
    const nodeIdentity = !isNativeScheduledDraftInput(input2) && input2.nodeContextSnapshot?.kind === "WorkflowNodeContextSnapshot" ? input2.nodeContextSnapshot.material.identity : void 0;
    return this.#authorized({
      intent: "Submit",
      stepKey,
      attempt,
      target: input2.target,
      parentApp: input2.parentApp,
      requestHash: request.requestHash,
      ...nodeIdentity ? { nodeContextRef: { tenantId: nodeIdentity.tenantId, planId: nodeIdentity.planId, nodeRunId: nodeIdentity.nodeRunId } } : {}
    }, async function(access2) {
      const save = access2.save;
      requireValue(typeof save === "function", "WorkflowDraftWriteLeaseRequired", "host");
      if (input2.preparation.kind === "ApprovalDraftEdit" && !isNativeScheduledDraftInput(input2)) {
        await _this.#validateApproval(store, state2, input2, access2, signal);
      }
      return withWorkflowDraftEditAuthority(input2, async function(authority) {
        const handoff2 = await store.fileHandoff(_this.#identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(_this.#identity), signal, authority);
        const claim = await store.claimNativeDispatch(_this.#identity, handoff2.run.revision, handoff2.action, signal, authority);
        let response3;
        try {
          signal?.throwIfAborted();
          response3 = asJson3(await save({ registeredToolName: registeredTool("appbuilder_component_save"), arguments: claim.request.arguments }, signal));
        } catch {
          response3 = { isError: true };
        }
        let observed = await store.loadRun(_this.#identity.runId);
        if (signal?.aborted && !observed.cancelled)
          observed = await store.cancelRun(_this.#identity, observed.revision);
        return store.acceptReceipt(_this.#identity, observed.revision, { action: handoff2.action, outcome: isNativeScheduledDraftInput(input2) ? scheduledDraftSaveResponse(input2, request.requestHash, response3) : workflowNativeSaveResponse(input2, request.requestHash, response3) });
      });
    }, signal);
  }
  async reconcileUnknown(store, revision2, stepKey, attempt, scopes, signal) {
    const { request, state: state2, input: input2, baseline } = await this.restore(store, revision2, stepKey, attempt, scopes, signal);
    requireValue(state2.state === "WaitingManual" && state2.fileAction && !state2.pausedBy, "WorkflowDraftReconciliationUnavailable", "action");
    const { actionRef } = state2.fileAction;
    return this.#authorized({
      intent: "ReconcileUnknown",
      stepKey,
      attempt,
      target: input2.target,
      parentApp: input2.parentApp,
      actionRef,
      requestHash: request.requestHash
    }, async function(access2) {
      const current = completeBaseline(access2.baselineRead, input2.target);
      const submission = object(object(request.arguments, "arguments").detail, "detail");
      const approval = input2.preparation.kind === "ApprovalDraftEdit" ? input2.preparation : void 0;
      const transport = approval ? { ...normalizeApprovalComponentRead(current, native_workflow_generated_default.contract.Schema), Deployed: false } : current;
      const permissionsMatch = !approval || approvalAccess(access2, input2.target).permissionsHash === approval.actionPermissionsHash;
      const observation = permissionsMatch && (!approval || current.Deployed === approval.baseline.Deployed) && same26(transport, submission) ? "SubmittedCarrierObserved" : permissionsMatch && same26(current, baseline) ? "OriginalCarrierObserved" : "DifferentCarrierObserved";
      return deepFreeze({
        actionRef,
        requestHash: request.requestHash,
        observation,
        readHash: contentHash(asJson3(current)),
        status: "Unknown",
        retryAllowed: false
      });
    }, signal);
  }
};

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
export { portalApprovedIntentHash, portalIntentOperation, portalExecutionScopeHash, acceptPortalIntentWrite, prepareApprovedPortalIntent, claimApprovedPortalIntent, verifySavedPortalSection, readBackUnknownPortalWrite, fixedAppEngineScope, executeApprovedAppPortalGrantReduction, executeApprovedAppPortalGrantMutation, executeApprovedPortalIntent, createSnapshotCustomCodeCompiler, FileScopedReportSaveStore, observeScopedReportSaveResponse, ScopedReportPreparation, SCOPED_REPORT_READ_CONTRACTS, ScopedReportSaveCoordinator, WORKFLOW_SAVE_HOST_COMMAND, WORKFLOW_LIFECYCLE_HOST_COMMAND, WorkflowHostExecutor, workflowDraftMcpAccess, NativeWorkflowDraftEditStoreAdapter, validatePublishedCustomCode, NativeListWorkflowStoreAdapter, NativeWorkflowStoreAdapter, NativeAgentStoreAdapter, NativeCopilotStoreAdapter, NativeDashboardStoreAdapter, DATA_REPORT_PUBLICATION_CONTRACTS, DataReportPublicationStore, NativeDataReportStoreAdapter, NativeScheduledWorkflowStoreAdapter, buildBuilderInstructionProfile, readBuilderControlSchemaBehavior };
