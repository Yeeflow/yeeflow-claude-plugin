import "./main-part34-native-workflow-store.js";
import { checkIdentity, connectionOf, currentAttempt, same26, fixRequest, asJson3 } from "./main-part6.js";
import { deepFreeze, requireValue, candidate, registeredTool, scheduledDraftContractHash, assertJson, prepareScheduledWorkflow, validateCustomCode, exact, contentDigest, readControlSchemaBehavior } from "./main-part0.js";
import { NativeWorkflowAdapter } from "./main-part29-native-workflow.js";
import { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash, listWorkflowExecutionFactsHash, rebuildListWorkflowExecution, listWorkflowExecutionArguments, createCatalogSnapshot, restoreCatalogSnapshot, listWorkflowSaveResponse, workflowExecutionArguments, workflowSimulationResponse, captureAppPluginPublication } from "./main-part4.js";
import { listWorkflowBundleResources } from "./main-part31-native-workflow-bundle.js";
import { contentHash, DASHBOARD_SAVE_BINDING, prepareDashboardSave, validateDashboardSaveParent, isNativeDashboardSaveInput, dashboardSaveResponse, akAgentObjectId, AKAGENT_SAVE_BINDINGS, akAgentSaveToolHash, akAgentExecutionBinding, AKAGENT_EXECUTION_BINDINGS, prepareAkAgentSave, akAgentNativeFactsHash, validateAkAgentSaveParent, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput, akAgentSaveResponse, prepareNativeAkAgentUpdate, akAgentExecutionArguments, akAgentSimulationResponse, canonicalReleaseJson, resourceDigest } from "./main-part2.js";
import { NativeScheduledWorkflowAdapter, scheduledWorkflowScopes, scheduledWorkflowDraftResources } from "./main-part30.js";
import { scheduledWorkflowSaveToolHash, SCHEDULED_WORKFLOW_DRAFT_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_EXECUTION_BINDING, scheduledNativeContractHash, scheduledWorkflowExecutionArguments, scheduledConstructionFactsHash, isNativeScheduledDraftInput, approvalWorkflowInitialViewport, prepareScheduledDraftCreate, prepareScheduledDraftRename, captureCatalogLock, validateScheduledDraftParent, scheduledDraftSaveResponse, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING, dataReportSaveToolHash, dataReportExecutionBinding, DATA_REPORT_EXECUTION_BINDING, dataReportDraftResources, prepareDataReportDraft, dataReportNativeFactsHash, validateDataReportDraftParent, dataReportExecutionArguments, isNativeDataReportDraftInput, dataReportDraftSaveResponse, dataReportScopes, dataReportSimulationResponse, dashboardSaveToolHash, dashboardExecutionBinding, DASHBOARD_EXECUTION_BINDING, dashboardNativeFactsHash2, dashboardExecutionArguments, dashboardSimulationResponse, openCurrentResourceAuthority } from "./main-part3.js";
import { NativeDataReportAdapter, NativeDashboardAdapter, captureDashboardCatalogEntry, dashboardPageResources, dashboardScopes, NativeAgentAdapter, NativeCopilotAdapter, captureAkAgentCatalogEntry, akAgentResources, akAgentScopes } from "./main-part33.js";
import { parseMcpBody } from "./main-part1.js";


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
export { NativeListWorkflowStoreAdapter, NativeScheduledWorkflowStoreAdapter, createSnapshotCustomCodeCompiler, validatePublishedCustomCode, NativeAgentStoreAdapter, NativeCopilotStoreAdapter, NativeDashboardStoreAdapter, NativeDataReportStoreAdapter, buildBuilderInstructionProfile, readBuilderControlSchemaBehavior };
