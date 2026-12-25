import "./main-part33.js";
import { checkIdentity, connectionOf, same26, fixRequest, asJson3, currentAttempt, workflowLifecycleSummary } from "./main-part6.js";
import { deepFreeze, requireValue, candidate, normalizedScopes, scopeAllows, isScheduledWorkflowExecutionInput, registeredTool } from "./main-part0.js";
import { NativeWorkflowAdapter } from "./main-part29-native-workflow.js";
import { workflowSaveContractHash, workflowSaveToolHash, WORKFLOW_NATIVE_SAVE_BINDING, WORKFLOW_EXECUTION_BINDING, workflowExecutionArguments, issueWorkflowExecutionAuthority, createCatalogSnapshot, restoreCatalogSnapshot, workflowPrincipalFromReads, workflowNativeSaveResponse, workflowSimulationResponse } from "./main-part4.js";
import { workflowNativeFactsHash, workflowNodeContextSnapshot, workflowNodeFinalizedContext, validateNativeApprovalDefinition, workflowNodeRunValidation } from "./main-part3.js";
import { contentHash } from "./main-part2.js";
import { readStandaloneApprovalWorkflowResources, readCompleteWorkflowResources } from "./main-part8.js";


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
export { NativeWorkflowStoreAdapter };
