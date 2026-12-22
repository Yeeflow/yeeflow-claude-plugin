import "./main-part6.js";
import { contentHash, COMPONENT_PERMISSION_BINDING, ExecutionObservation, readReleaseText, DASHBOARD_SAVE_BINDING, isAkAgentSaveBinding, isAkAgentBinding, validateResult, AKAGENT_EXECUTION_BINDINGS, AKAGENT_SAVE_BINDINGS, isNativeAkAgentSaveInput, validateAkAgentSaveParent, isNativeDashboardSaveInput, validateDashboardSaveDispatch, validateDashboardSaveParent, isComponentPermissionInput, componentPermissionReadbackCall, componentPermissionToolHash, validatePermissionReadbackAction, validateComponentPermissionResponse, validateAkAgentSaveResponse, validateAkAgentResult, validateAkAgentSimulationResponse, validateDashboardSaveResponse, validateReceipt, LocalResourceCatalog, catalogKind, productionListObjectWriteHash, productionViewToolHashes, resourceDigest, decodeUatLayoutContext, decodeNumericReceipt } from "./main-part1.js";
import { asJson3, document_library_create_generated_default, currentAttempt, randomUUID3, LocalWriter, privateDirectory, join6, targetKey, same26, checkPlannedUpdate, plannedDefinition, readPrivate, checkedRun, confirmedSubmission, checkedWorkflowLifecycleInput, workflowLifecycleSource, nextWorkflowLifecyclePhase, workflowLifecycleCallData, decodeWorkflowLifecycleResponse, runFiles, errorCode, atomicReplace, checkIdentity, transitionStep, workflowLifecycleSummary, dependsOn, retainFile, resolve5, requireInstructionSource, createPreparationRevision, ViewCreatePreparer, ViewPreparer, checkBinding, validateWorkflowPreparedBinding, parseEnvelope, interruptedSubmission, validateNoWrite, businessReceipt, connectionOf, validateListWriteReadback, listDefaultStep, fixRequest, viewRawFilterOutputPath, requireListTarget, viewCreateMetadataHash, VIEW_CREATE_REVISION_20261106_RULES_HASH, UAT_VIEW_REVISION_20261106, captureNativeDateContext, restoreViewNativeDateContext, viewRawFilterBaselinePath } from "./main-part6.js";
import { requireValue, object, canonicalJson, registeredTool, objectPlanId, exact, deepFreeze, ProtocolError, text, sha256, isViewCreateInput, native_document_library_generated_default, native_form_generated_default, isAkAgentKind, DOCUMENT_MCP_CONTRACT_HASHES, JsonSchemaValidationError, encodeUatViewCreate, encodeUatView, assertJson, trimBuilderWhitespace, ordinalIgnoreCaseKey, int64, defaultViewColumns, controlTreeEntries, decodeFormUpdateLayout, decodeUatView, parseMcpBody, decodeUatMetadataReadV2, isNativeHost, prepareBasicList, prepareFields, encodeBasicList, validateFormWire, WORKFLOW_BUILDER_PHASES, normalizedScopes, scopeAllows, validateResourceContents, contentDigest, datePickerTimeZoneResource, PUBLIC_FORM_SECTION_SAMPLE, LIST_FORM_SECTION_SAMPLE, viewCreateFields, decodeUatLayoutMetadataRead, nativeLayoutResources, encodeUatViewLayoutUpdate, prepareListViewColumns, encodeUatViewColumns, checkViewCreateInput, finishViewCreate, buildViewCreate, compileViewFilterSchema, checkViewPrepareInput, buildViewFilter, encodeNativeViewFilterDateRights, withNativeFilterDateSource, validateViewFilter, finishViewFilter, prepareViewLayoutUpdate, hasCalculatedFieldFormula, DATA_LIST_FIELD_METADATA, validateListFieldCreateRules } from "./main-part0.js";
import { restoreCatalogSnapshot, restoreResourceSnapshot, isProductionAtomicSnapshotBound, assertWorkflowExecutionAuthority, WORKFLOW_NATIVE_SAVE_BINDING, native_fields_generated_default, native_view_generated_default, isLocalWorkflowBinding, APP_EXECUTION_BINDING, LIST_WORKFLOW_EXECUTION_BINDING, isNativeWorkflowExecutionInput, validateWorkflowSaveResponse, validateWorkflowResult, validateWorkflowSimulationObservation, validateListWorkflowResult, validateListWorkflowSaveResponse, validateAppResult, isAtomicNativeConnection, nativeViewReadTools } from "./main-part3.js";
import { permitsFormReportStatusRepairSnapshots, SCHEDULED_WORKFLOW_DRAFT_BINDING, SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, isFormReportNativeBinding, FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING, DATA_REPORT_EXECUTION_BINDING, DASHBOARD_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, basic_list_execution_generated_default, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, DATA_REPORT_DRAFT_BINDING, isNativeDataReportDraftInput, validateDataReportDraftParent, isNativeFormReportDraftInput, validateFormReportDraftParent, isNativeScheduledDraftInput, validateScheduledDraftParent, validateDashboardResult, validateDashboardSimulationResponse, validateDataReportDraftResponse, validateDataReportResult, validateDataReportSimulationResponse, validateFormReportDraftResponse, validateFormReportResult, validateFormReportSimulationResponse, validateScheduledDraftSaveResponse, native_basic_list_generated_default, openCurrentResourceAuthority } from "./main-part2.js";
import { native_notification_generated_default, native_public_form_generated_default } from "./main-part5.js";


// dist/runtime/document-create-execution.js
var DOCUMENT_CREATE_CONFIRMATION_HASH = contentHash(asJson3(document_library_create_generated_default));
function validateDocumentCreateSubmission(request) {
  const contexts = request?.candidate.input.resources.filter((r) => r.relativePath === "defaults/datalist/document/fixed-read.json") ?? [];
  requireValue(request && contexts.length === 1, "DocumentSafeCreateUnconfirmed", "AUTO-010");
  const context2 = object(JSON.parse(contexts[0].content), "context"), input2 = object(context2.input, "input");
  const target2 = request.candidate.input.target;
  requireValue(input2.initializeSystemFields === true && context2.createConfirmationHash === DOCUMENT_CREATE_CONFIRMATION_HASH && request.candidate.input.objectKind === "DocumentLibrary" && request.candidate.input.operation === "Create" && target2.listType === 16 && target2.listId === target2.objectId && request.binding.adapterBinding === document_library_create_generated_default.adapterBinding && request.binding.objectId === "document.info" && request.binding.operation === "create" && request.binding.toolName === "appbuilder_list_write" && request.validation.schemaHash === contentHash(asJson3(document_library_create_generated_default.createOperation.InputSchema)) && canonicalJson(request.arguments) === canonicalJson(asJson3({
    applicationId: target2.applicationId,
    listId: target2.listId,
    input: { Mode: "Create", Metadata: { Type: 16, Title: input2.title, Description: input2.description } }
  })), "DocumentSafeCreateUnconfirmed", "AUTO-010");
}

// dist/runtime/local-step-store.js
function observedReadAction(run, step, binding, snapshots) {
  const current = currentAttempt(step);
  const observation = { operationId: current.operationId, target: step.definition.target, binding };
  const hash2 = contentHash(asJson3(observation));
  return {
    formatVersion: "1.0",
    actionRef: randomUUID3(),
    kind: "Read",
    identity: run.identity,
    stepKey: step.definition.stepKey,
    attempt: current.attempt,
    ...observation,
    artifactHash: hash2,
    payloadHash: hash2,
    snapshots: snapshots.map((snapshot) => snapshot.ref)
  };
}
var LocalStepStore = class _LocalStepStore {
  options;
  directory;
  writer;
  // checkedRun returns a deeply frozen record. Always reread the private file, even on a hit.
  #lastRun;
  validated = /* @__PURE__ */ new Map();
  cancelledRuns = /* @__PURE__ */ new Set();
  constructor(options, directory) {
    this.options = options;
    this.directory = directory;
    this.writer = new LocalWriter(directory);
  }
  static async open(options) {
    const directory = await privateDirectory(options.directory);
    await privateDirectory(join6(directory, "runs"));
    await privateDirectory(join6(directory, "snapshots"));
    return new _LocalStepStore(options, directory);
  }
  writerOwner() {
    return this.writer.owner();
  }
  async recoverWriter(expectedToken) {
    await this.writer.recover(expectedToken);
    this.log({ level: "INFO", event: "stage.finished", component: "Store", phase: "recovery", status: "WriterRecovered" });
  }
  log(record3) {
    try {
      this.options.logger?.log(record3);
    } catch {
    }
  }
  path(runId2) {
    return join6(this.directory, "runs", contentHash(runId2) + ".json");
  }
  context(run, step) {
    const attempt = step && currentAttempt(step), prepared2 = attempt?.prepared, action = attempt?.fileAction ?? attempt?.readAction;
    return {
      requestId: attempt?.operationId ?? run.identity.runId,
      traceId: run.identity.runId,
      runId: run.identity.runId,
      planRef: run.identity.planRef,
      ...step ? {
        stepKey: step.definition.stepKey,
        attempt: attempt.attempt,
        objectKind: step.definition.objectKind,
        operation: step.definition.operation,
        targetRef: targetKey(run, step),
        ...action ? { actionRef: action.actionRef } : {}
      } : {},
      ...prepared2 ? {
        adapterBinding: prepared2.binding.adapterBinding,
        toolName: prepared2.binding.toolName,
        contractHash: prepared2.binding.contractHash,
        ...prepared2.kind === "PreparedView" ? { artifactHash: prepared2.view.artifactHash } : {},
        requestHash: prepared2.payloadHash
      } : action ? { adapterBinding: action.binding.adapterBinding, toolName: action.binding.toolName, contractHash: action.binding.contractHash, artifactHash: action.artifactHash, requestHash: action.payloadHash } : {}
    };
  }
  bindObjectPlan(run, step, prepared2) {
    const plan2 = this.options.objectPlan;
    if (!plan2)
      return;
    const toolMatches = plan2.toolName === prepared2.binding.toolName || prepared2.binding.adapterBinding === COMPONENT_PERMISSION_BINDING && prepared2.binding.toolName === registeredTool(plan2.toolName);
    requireValue(same26(plan2.identity, run.identity) && same26(plan2.step, step.definition) && prepared2.request && toolMatches, "ObjectPlanPreparationMismatch", "step");
    const candidate3 = prepared2.request.candidate.input;
    if (plan2.workflowRequirements?.some((r) => r.definitionChecks?.length)) {
      checkPlannedUpdate(plan2, plannedDefinition(candidate3), candidate3.objectKind === "ListWorkflowBundle" ? "ListWorkflowPlanMismatch" : "ObjectDefinitionPlanMismatch");
    }
    prepared2.objectPlanHash = objectPlanId(plan2.planHash);
  }
  async readRun(path) {
    const text6 = await readPrivate(path);
    if (this.#lastRun?.path === path && this.#lastRun.text === text6)
      return this.#lastRun.record;
    const envelope = exact(JSON.parse(text6), ["record", "recordHash"], [], "store");
    requireValue(envelope.recordHash === contentHash(asJson3(envelope.record)), "StoreIntegrityMismatch", "recordHash");
    const record3 = checkedRun(envelope.record);
    this.#lastRun = { path, text: text6, record: record3 };
    return record3;
  }
  async loadRun(runId2) {
    const run = await this.readRun(this.path(runId2));
    requireValue(run.identity.runId === runId2, "RunIdentityMismatch", "runId");
    return run;
  }
  /** Read-only recovery of an exact request and its retained original resource/profile bytes. */
  async restoreFixedRequest(identity2, revision2, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    const fixed = structuredClone(identity2), run = await this.loadRun(fixed.runId);
    signal?.throwIfAborted();
    requireValue(same26(run.identity, fixed) && run.revision === revision2, "FixedRequestRecoveryBindingMismatch", "run");
    const step = this.step(run, stepKey, attempt), prepared2 = currentAttempt(step).prepared;
    requireValue(prepared2?.request, "MissingFixedRequest", "prepared");
    this.checkPrepared(run, step, prepared2);
    for (const snapshot of prepared2.snapshots) {
      signal?.throwIfAborted();
      await this.restore(snapshot);
      signal?.throwIfAborted();
    }
    return deepFreeze(structuredClone(prepared2.request));
  }
  async confirmedSubmission(runId2, stepKey, attempt) {
    const run = await this.loadRun(runId2), submission = confirmedSubmission(run, stepKey, attempt);
    if (submission)
      for (const snapshot of currentAttempt(run.steps.find((s) => s.definition.stepKey === stepKey)).prepared.snapshots)
        await this.restore(snapshot);
    return submission;
  }
  async initializeWorkflowLifecycle(identity2, revision2, stepKey, attempt, input2, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ identity: identity2, input: input2 }));
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), source3 = confirmedSubmission(run, stepKey, attempt);
      requireValue(source3 && !run.cancelled && !run.workflowLifecycle, "WorkflowLifecycleInitializationRejected", "run");
      const lifecycle = {
        formatVersion: "T20-MinimalLifecycle-1.0",
        sourceStepKey: stepKey,
        sourceAttempt: attempt,
        sourceRequestHash: source3.requestHash,
        input: fixed.input,
        inputHash: contentHash(asJson3(fixed.input)),
        calls: []
      };
      checkedWorkflowLifecycleInput(fixed.input, workflowLifecycleSource(run, lifecycle));
      for (const snapshot of currentAttempt(this.step(run, stepKey, attempt)).prepared.snapshots)
        await this.restore(snapshot);
      run.workflowLifecycle = lifecycle;
      return this.save(run, revision2, signal);
    });
  }
  /** Commit one pending runtime call before the host can transmit it. A pending write is never re-exposed. */
  async claimWorkflowLifecycle(identity2, revision2, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone(identity2));
    return this.locked(async () => {
      const run = await this.edit(fixed, revision2), lifecycle = run.workflowLifecycle;
      requireValue(lifecycle && !run.cancelled, "WorkflowLifecycleUnavailable", "run");
      const phase = nextWorkflowLifecyclePhase(lifecycle);
      requireValue(phase, "WorkflowLifecyclePaused", "phase");
      for (const snapshot of currentAttempt(this.step(run, lifecycle.sourceStepKey, lifecycle.sourceAttempt)).prepared.snapshots)
        await this.restore(snapshot);
      const call = { actionRef: randomUUID3(), ...workflowLifecycleCallData(run, lifecycle, phase) };
      lifecycle.calls.push(call);
      const saved = await this.save(run, revision2, signal);
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: { ...this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
        phase: "handoff",
        status: "WorkflowLifecycleClaimed",
        details: { phase: call.phase, automaticReplay: false }
      });
      return { run: saved, call: deepFreeze(structuredClone(call)) };
    });
  }
  async acceptWorkflowLifecycleResponse(identity2, revision2, actionRef, response3) {
    const fixed = deepFreeze(structuredClone({ identity: identity2, actionRef, response: response3 }));
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), lifecycle = run.workflowLifecycle;
      requireValue(lifecycle, "WorkflowLifecycleUnavailable", "run");
      const index = lifecycle.calls.findIndex((c) => c.actionRef === fixed.actionRef), call = lifecycle.calls[index];
      requireValue(call, "WorkflowLifecycleActionMismatch", "actionRef");
      const responseHash = contentHash(fixed.response);
      if (call.response !== void 0) {
        requireValue(call.responseHash === responseHash && same26(call.response, fixed.response), "WorkflowLifecycleDuplicateResponseConflict", "response");
        return { run: checkedRun(run), duplicate: true };
      }
      requireValue(index === lifecycle.calls.length - 1, "WorkflowLifecycleActionMismatch", "actionRef");
      const prior = { ...lifecycle, calls: lifecycle.calls.slice(0, index) };
      call.response = fixed.response;
      call.responseHash = responseHash;
      call.result = decodeWorkflowLifecycleResponse(run, prior, call.phase, fixed.response);
      const saved = await this.save(run, revision2);
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: { ...this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
        phase: "handoff",
        status: "WorkflowLifecycle" + call.result.status,
        details: { phase: call.phase, responseHash, automaticReplay: false }
      });
      return { run: saved, duplicate: false };
    });
  }
  /** Read-only fixed-resource check; no latest release selection and no product reads. */
  async loadRetainedRun(runId2) {
    const run = await this.loadRun(runId2);
    for (const step of run.steps) {
      const attempt = currentAttempt(step);
      if (attempt.prepared)
        for (const snapshot of attempt.prepared.snapshots)
          await this.restore(snapshot);
      else if (attempt.readAction)
        for (const ref of attempt.readAction.snapshots)
          await this.restore({ ref, directory: "snapshots/" + ref.snapshotHash });
    }
    return run;
  }
  async allRuns() {
    const result = [];
    for (const file of await runFiles(join6(this.directory, "runs"))) {
      const run = await this.readRun(join6(this.directory, "runs", file));
      requireValue(file === contentHash(run.identity.runId) + ".json", "RunIdentityMismatch", "file");
      result.push(run);
    }
    return result;
  }
  async save(run, expected, signal) {
    signal?.throwIfAborted();
    let previous;
    if (expected === 0) {
      try {
        await readPrivate(this.path(run.identity.runId));
        throw new ProtocolError("RunAlreadyExists", "runId");
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
    } else {
      previous = await this.loadRun(run.identity.runId);
      requireValue(previous.revision === expected, "RevisionConflict", "revision");
    }
    signal?.throwIfAborted();
    const record3 = checkedRun({ ...run, revision: expected + 1 });
    const changed = record3.steps.filter((step) => {
      const before = previous?.steps.find((other) => other.definition.stepKey === step.definition.stepKey);
      return !before || !same26(currentAttempt(before), currentAttempt(step));
    });
    const context2 = this.context(record3, changed[0]);
    const observation = new ExecutionObservation(), finish3 = observation.stage("save");
    try {
      const path = this.path(run.identity.runId), text6 = JSON.stringify({ record: record3, recordHash: contentHash(asJson3(record3)) });
      await atomicReplace(path, text6, this.abortableWriteFault(signal), record3.revision);
      this.#lastRun = { path, text: text6, record: record3 };
      finish3("Succeeded", { fileWrites: 1 });
      for (const step of changed)
        this.log({
          level: "INFO",
          event: "step.transitioned",
          component: "Store",
          context: this.context(record3, step),
          status: currentAttempt(step).state,
          details: { revision: record3.revision, expectedRevision: expected, evidenceLevel: currentAttempt(step).evidenceLevel, pausedBy: currentAttempt(step).pausedBy ?? "none" }
        });
      const statistics = observation.summary("Succeeded");
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: context2,
        phase: "save",
        status: "AtomicWrite",
        durationMs: statistics.durationMs,
        counters: { fileWrites: 1 },
        details: { revision: record3.revision, expectedRevision: expected, bytes: Buffer.byteLength(JSON.stringify(record3)) }
      });
      this.log({ level: "INFO", event: "run.statistics", component: "Store", context: context2, ...statistics });
      return record3;
    } catch (error2) {
      if (signal?.aborted) {
        finish3("Cancelled");
        this.log({
          level: "INFO",
          event: "stage.finished",
          component: "Store",
          context: context2,
          phase: "save",
          status: "Cancelled",
          details: { revision: record3.revision, expectedRevision: expected }
        });
        throw error2;
      }
      finish3("Failed");
      this.log({ level: "ERROR", event: "runtime.error", component: "Store", context: context2, phase: "save", status: "Failed", errorCode: "StorePersistenceFailed", retryDisposition: "none", details: { revision: record3.revision, expectedRevision: expected } });
      throw error2;
    }
  }
  /** Abort before rename; retain any already committed local record or native claim. */
  abortableWriteFault(signal) {
    if (!signal)
      return this.options.writeFault;
    return async (context2) => {
      const committed = context2.point === "afterRename" || context2.point === "afterDirectorySync";
      if (!committed)
        signal.throwIfAborted();
      await this.options.writeFault?.(context2);
      if (!committed)
        signal.throwIfAborted();
    };
  }
  async locked(action) {
    try {
      return await this.writer.withWriter(action);
    } catch (error2) {
      this.log({ level: "ERROR", event: "runtime.error", component: "Store", status: "Failed", errorCode: error2 instanceof ProtocolError ? error2.code : error2 instanceof Error && error2.message === "LocalWriterConflict" ? "LocalWriterConflict" : "StoreOperationFailed", retryDisposition: "none" });
      throw error2;
    }
  }
  async edit(identity2, revision2) {
    checkIdentity(identity2);
    const run = await this.loadRun(identity2.runId);
    requireValue(same26(run.identity, identity2), "RunBindingMismatch", "identity");
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    return structuredClone(run);
  }
  step(run, stepKey, attempt) {
    const step = run.steps.find((step2) => step2.definition.stepKey === stepKey);
    requireValue(step, "UnknownStep", stepKey);
    requireValue(currentAttempt(step).attempt === attempt, "AttemptConflict", stepKey);
    return step;
  }
  move(step, to) {
    const attempt = currentAttempt(step);
    attempt.state = transitionStep(attempt.state, to);
  }
  dependencyPaused(attempt, source3 = attempt.pausedBy) {
    return Boolean(source3 && attempt.pausedBy === source3 && attempt.state === "WaitingManual" && !attempt.result && !attempt.fileAction && attempt.uncertainty?.error?.code === "DependencyPaused");
  }
  async targetAvailable(run, step, request = currentAttempt(step).prepared?.request) {
    const key2 = targetKey(run, step);
    for (const existing of await this.allRuns())
      for (const other of existing.steps) {
        if (existing.identity.runId === run.identity.runId && other.definition.stepKey === step.definition.stepKey)
          continue;
        if (targetKey(existing, other) !== key2)
          continue;
        if (existing.identity.runId !== run.identity.runId && existing.workflowLifecycle?.sourceStepKey === other.definition.stepKey) {
          const status = workflowLifecycleSummary(existing).status, last = existing.workflowLifecycle.calls.at(-1);
          requireValue(!["Ready", "Unknown"].includes(status) && !(status === "Cancelled" && last && (!last.result || last.result.status === "Unknown")), "WorkflowLifecycleTargetOwned", "target");
        }
        const previous = currentAttempt(other);
        if (existing.cancelled && this.dependencyPaused(previous))
          continue;
        if (existing.identity.runId === run.identity.runId) {
          if (dependsOn(run, step, other.definition.stepKey) && previous.state === "Succeeded" && step.definition.objectKind !== "Fields")
            continue;
          if (dependsOn(run, other, step.definition.stepKey) && ["Pending", "Prepared"].includes(previous.state))
            continue;
        }
        if (previous.state === "Succeeded" && step.definition.objectKind === "Fields" && step.definition.operation === "Create") {
          const input2 = request?.candidate.input;
          if (input2?.objectKind === "Fields") {
            const prior = previous.prepared?.request?.candidate.input;
            requireValue(prior?.objectKind === "Fields", "AlreadySucceededTarget", step.definition.stepKey);
            const created = new Set(prior.definition.Upserts.map((field) => field.FieldID));
            requireValue(input2.definition.Upserts.every((field) => !created.has(field.FieldID)), "AlreadySucceededTarget", step.definition.stepKey);
          }
          continue;
        }
        requireValue(previous.state === "Succeeded" ? step.definition.operation !== "Create" : previous.state === "Failed" && previous.noWrite, previous.state === "Succeeded" ? "AlreadySucceededTarget" : "SharedTargetPausedOrOwned", step.definition.stepKey);
      }
  }
  async createRun(identity2, steps) {
    const input2 = structuredClone({ identity: identity2, steps });
    return this.locked(async () => {
      const run = {
        formatVersion: "1.0",
        sdkVersion: "0.1.0",
        protocolVersion: "1.0",
        revision: 1,
        identity: input2.identity,
        cancelled: false,
        steps: input2.steps.map((definition) => ({ definition, attempts: [{ attempt: 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" }] }))
      };
      checkedRun(run);
      for (const step of run.steps)
        await this.targetAvailable(run, step);
      return this.save(run, 0);
    });
  }
  async retain(source3) {
    if ("kind" in source3.ref) {
      const snapshot2 = await restoreCatalogSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory });
      const retained4 = { ref: snapshot2.ref, directory: "snapshots/" + snapshot2.ref.snapshotHash }, root2 = join6(this.directory, retained4.directory);
      for (const name of ["package.json", "manifest.json", "lock.json"])
        await retainFile(join6(root2, "release", name), await readReleaseText(join6(resolve5(source3.releaseDirectory), name), readPrivate));
      await this.restore(retained4);
      return retained4;
    }
    const instruction = requireInstructionSource(source3);
    const snapshot = await restoreResourceSnapshot(instruction.ref, { releaseDirectory: instruction.releaseDirectory }, instruction.profileRoot);
    const retained3 = { ref: snapshot.ref, directory: "snapshots/" + snapshot.ref.snapshotHash }, root = join6(this.directory, retained3.directory);
    for (const name of ["package.json", "manifest.json", "lock.json"])
      await retainFile(join6(root, "release", name), await readReleaseText(join6(resolve5(source3.releaseDirectory), name), readPrivate));
    await retainFile(join6(root, "profiles", snapshot.ref.profile.relativePath), snapshot.profileContent);
    await this.restore(retained3);
    return retained3;
  }
  restore(snapshot) {
    requireValue(snapshot.directory === "snapshots/" + snapshot.ref.snapshotHash, "SnapshotPathMismatch", "snapshot");
    const root = join6(this.directory, snapshot.directory);
    if ("kind" in snapshot.ref)
      return restoreCatalogSnapshot(snapshot.ref, { releaseDirectory: join6(root, "release") }).then(() => void 0);
    return restoreResourceSnapshot(snapshot.ref, { releaseDirectory: join6(root, "release") }, join6(root, "profiles"));
  }
  async preparer(run, definition, prepared2, create = false) {
    const libraryViewCreate = create && definition.objectKind === "View" && definition.operation === "Create" && definition.target.listType === 16 && prepared2.binding.objectId === "list.view" && prepared2.binding.operation === "create" && createPreparationRevision(prepared2.binding) !== void 0;
    requireValue(prepared2.snapshots.length === (libraryViewCreate ? 3 : 2), "SnapshotBindingMismatch", "snapshots");
    const viewSnapshot = await this.restore(prepared2.snapshots[0]), filterSnapshot = await this.restore(prepared2.snapshots[1]);
    requireValue(viewSnapshot && filterSnapshot, "InstructionSnapshotRequired", "snapshot");
    requireValue(viewSnapshot.ref.release.sourceRevision === filterSnapshot.ref.release.sourceRevision, "SnapshotBindingMismatch", "snapshots");
    const listSnapshot = libraryViewCreate ? await this.restore(prepared2.snapshots[2]) : void 0;
    requireValue(!libraryViewCreate || listSnapshot, "InstructionSnapshotRequired", "listSnapshot");
    const options = { viewSnapshot, filterSnapshot, ...listSnapshot ? { listSnapshot } : {}, context: this.context(run), ...this.options.logger ? { logger: this.options.logger } : {} };
    return create ? new ViewCreatePreparer(options, createPreparationRevision(prepared2.binding)) : new ViewPreparer(options);
  }
  checkPrepared(run, step, prepared2, newPreparation = false) {
    exact(prepared2.binding, ["environment", "host", "objectId", "operation", "toolName", "contractHash", "adapterBinding"], [], "binding");
    for (const key2 of ["objectId", "operation", "toolName", "adapterBinding"])
      text(prepared2.binding[key2], key2);
    sha256(prepared2.binding.contractHash);
    checkBinding(prepared2.binding);
    const readAction = currentAttempt(step).readAction;
    if (readAction)
      requireValue(same26(readAction.snapshots, prepared2.snapshots.map((s) => s.ref)) && readAction.binding.adapterBinding === prepared2.binding.adapterBinding, "ReadPreparationBindingMismatch", "prepared");
    requireValue(prepared2.binding.environment === run.identity.environment && prepared2.binding.host === run.identity.host && prepared2.binding.operation === step.definition.operation.toLowerCase(), "AdapterBindingMismatch", "binding");
    requireValue(prepared2.snapshots.every((snapshot) => snapshot.ref.release.sdkVersion === run.sdkVersion && snapshot.ref.release.protocolVersion === run.protocolVersion), "SnapshotVersionMismatch", "snapshots");
    requireValue(prepared2.snapshots.every((snapshot) => {
      if (run.identity.environment !== "production")
        return snapshot.ref.release.resourceVersion.startsWith(run.identity.environment + "-");
      if (newPreparation)
        return isProductionAtomicSnapshotBound(prepared2.binding, snapshot.ref.release, this.options.publication);
      return snapshot.ref.release.resourceVersion.startsWith("production-");
    }), "SnapshotEnvironmentMismatch", "snapshots");
    for (const previousStep of run.steps)
      for (const previousAttempt of previousStep.attempts)
        if (previousAttempt.prepared) {
          const previous = previousAttempt.prepared;
          if (previousStep.definition.stepKey === step.definition.stepKey)
            requireValue(same26(previous.binding, prepared2.binding), "RunAdapterBindingMismatch", "binding");
          for (const snapshot of prepared2.snapshots)
            for (const prior of previous.snapshots) {
              requireValue(same26(snapshot.ref.release, prior.ref.release) || "kind" in snapshot.ref && "kind" in prior.ref && permitsFormReportStatusRepairSnapshots(prepared2.request?.candidate.input, previous.request?.candidate.input, snapshot.ref.release, prior.ref.release), "RunSnapshotBindingMismatch", "release");
              if (!("kind" in snapshot.ref) && !("kind" in prior.ref) && snapshot.ref.agentType === prior.ref.agentType)
                requireValue(same26(snapshot.ref, prior.ref), "RunSnapshotBindingMismatch", "profile");
            }
        }
    if (prepared2.kind === "PreparedView")
      requireValue(same26(prepared2.input.target, step.definition.target) && step.definition.objectKind === "View" && step.definition.operation === (isViewCreateInput(prepared2.input) ? prepared2.input.operation : "Update") && prepared2.view.candidate.input.operation === step.definition.operation && same26(prepared2.view.candidate.input.target, step.definition.target) && prepared2.binding.objectId === "list.view", "StepTargetMismatch", "prepared");
    if (prepared2.kind === "PreparedView" && isViewCreateInput(prepared2.input))
      requireValue(readAction && readAction.binding.operation === "create" && readAction.binding.toolName === "appbuilder_list_contract" && prepared2.input.readActionHash === contentHash(asJson3(readAction)), "ReadPreparationBindingMismatch", "Create.readAction");
    validateWorkflowPreparedBinding(run.identity, step.definition, prepared2);
    if (prepared2.request) {
      parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "store", traceId: "store" }, message: "FixedRequest", payload: prepared2.request });
      requireValue(same26(prepared2.request.candidate.input.target, step.definition.target) && prepared2.request.candidate.input.objectKind === step.definition.objectKind && prepared2.request.candidate.input.operation === step.definition.operation && same26(prepared2.request.binding, prepared2.binding) && prepared2.request.resourceSnapshotHash === contentHash(asJson3(prepared2.snapshots.map((snapshot) => snapshot.ref.snapshotHash))) && (prepared2.kind !== "PreparedView" || same26(prepared2.request.candidate, prepared2.view.candidate)), "FixedRequestBindingMismatch", "request");
    }
  }
  async prepareView(identity2, revision2, stepKey, attempt, value) {
    requireValue(!isViewCreateInput(value.input), "ViewModeUnsupported", "prepareView");
    return this.prepareStoredView(identity2, revision2, stepKey, attempt, value);
  }
  async prepareCreate(identity2, revision2, stepKey, attempt, value) {
    requireValue(isViewCreateInput(value.input) && value.input.operation === "Create", "ViewModeUnsupported", "prepareCreate");
    return this.prepareStoredView(identity2, revision2, stepKey, attempt, value);
  }
  async prepareStoredView(identity2, revision2, stepKey, attempt, value) {
    const { encode, ...data3 } = value, input2 = structuredClone(data3), fixedIdentity = structuredClone(identity2);
    return this.locked(async () => {
      const run = await this.edit(fixedIdentity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending", "StepNotPreparable", stepKey);
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of input2.snapshots)
        snapshots.push(await this.retain(source3));
      const preparer = await this.preparer(run, step.definition, { snapshots, binding: input2.binding }, isViewCreateInput(input2.input));
      const { prepared: view } = await this.prepareArtifact(preparer, input2.input, input2.fixed);
      const request = encode?.(view);
      const prepared2 = structuredClone({
        kind: "PreparedView",
        input: input2.input,
        view,
        binding: input2.binding,
        snapshots,
        ...request ? { request } : {},
        payloadHash: contentHash(asJson3(request ?? view))
      });
      this.bindObjectPlan(run, step, prepared2);
      this.checkPrepared(run, step, prepared2, true);
      current.prepared = prepared2;
      this.move(step, "Prepared");
      const saved = await this.save(run, revision2);
      this.validated.set(current.operationId, preparer);
      return saved;
    });
  }
  prepareArtifact(preparer, input2, fixed) {
    if (isViewCreateInput(input2)) {
      requireValue(preparer instanceof ViewCreatePreparer, "ViewModeUnsupported", "preparer");
      return preparer.prepareCreate(input2, fixed);
    }
    requireValue(preparer instanceof ViewPreparer, "ViewModeUnsupported", "preparer");
    return preparer.prepareView(input2, fixed);
  }
  /** T02 fixed transport artifact, already domain/codec validated by its producer; no new codec or domain builder here. */
  async prepareRequest(identity2, revision2, stepKey, attempt, request, sources, signal, workflowAuthority) {
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, request, sources });
    assertWorkflowExecutionAuthority(fixed.request.candidate.input, workflowAuthority);
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending", "StepNotPreparable", stepKey);
      await this.targetAvailable(run, step, fixed.request);
      signal?.throwIfAborted();
      const snapshots = [];
      for (const source3 of fixed.sources) {
        signal?.throwIfAborted();
        snapshots.push(await this.retain(source3));
      }
      signal?.throwIfAborted();
      const prepared2 = { kind: "FixedRequest", request: fixed.request, binding: fixed.request.binding, snapshots, payloadHash: contentHash(asJson3(fixed.request)) };
      this.bindObjectPlan(run, step, prepared2);
      this.checkPrepared(run, step, prepared2, true);
      current.prepared = prepared2;
      this.move(step, "Prepared");
      const signalBound = fixed.request.binding.adapterBinding === COMPONENT_PERMISSION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || fixed.request.binding.adapterBinding === native_document_library_generated_default.adapterBinding || fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || isFormReportNativeBinding(fixed.request.binding.adapterBinding) || fixed.request.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || fixed.request.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || fixed.request.binding.adapterBinding === DATA_REPORT_EXECUTION_BINDING || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(fixed.request.binding.adapterBinding) || isAkAgentSaveBinding(fixed.request.binding.adapterBinding) || isAkAgentBinding(fixed.request.binding.adapterBinding);
      const saved = await this.save(run, revision2, signalBound ? signal : void 0);
      if (signal?.aborted && signalBound)
        signal.throwIfAborted();
      if (signal?.aborted) {
        const cancelled = structuredClone(saved);
        this.cancel(cancelled);
        await this.save(cancelled, saved.revision);
        signal.throwIfAborted();
      }
      return saved;
    });
  }
  /** Add newly resolved child targets without rewriting the approved identity or any prior attempt. */
  async appendSteps(identity2, revision2, steps) {
    const fixed = structuredClone({ identity: identity2, steps });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && fixed.steps.length > 0 && run.steps.every((step) => currentAttempt(step).state === "Succeeded"), "StepsNotAppendable", "steps");
      for (const definition of fixed.steps)
        run.steps.push({ definition, attempts: [{ attempt: 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" }] });
      checkedRun(run);
      return this.save(run, revision2);
    });
  }
  pause(run, source3) {
    const blocked = /* @__PURE__ */ new Set([source3.definition.stepKey]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const step of run.steps)
        if (!blocked.has(step.definition.stepKey) && (targetKey(run, step) === targetKey(run, source3) || step.definition.dependencyStepKeys.some((key2) => blocked.has(key2)))) {
          blocked.add(step.definition.stepKey);
          changed = true;
        }
    }
    for (const step of run.steps)
      if (blocked.has(step.definition.stepKey) && step !== source3 && ["Pending", "Prepared"].includes(currentAttempt(step).state)) {
        const attempt = currentAttempt(step);
        attempt.pausedBy = source3.definition.stepKey;
        attempt.uncertainty = interruptedSubmission("Transport", "DependencyPaused");
        attempt.evidenceLevel = "Unknown";
        this.move(step, "WaitingManual");
      }
  }
  outcome(run, step, value, lateReceipt = false) {
    const attempt = currentAttempt(step);
    requireValue(attempt.state === "Submitting" || lateReceipt && attempt.fileAction && attempt.state === "WaitingManual" && !attempt.pausedBy, "StepNotSubmitting", step.definition.stepKey);
    const finish3 = (state2) => {
      if (lateReceipt && attempt.state === "WaitingManual")
        attempt.state = state2;
      else
        this.move(step, state2);
    };
    delete attempt.uncertainty;
    this.validated.delete(attempt.operationId);
    const result = validateResult(value.result);
    attempt.result = result;
    if (value.noWrite) {
      validateNoWrite(value.noWrite, attempt, result);
      attempt.noWrite = structuredClone(value.noWrite);
    }
    if (businessReceipt(result)) {
      attempt.evidenceLevel = "BusinessReceipt";
      finish3("Succeeded");
    } else if (result.status === "Unknown" || result.receipt?.kind === "HostAcknowledged") {
      attempt.evidenceLevel = result.receipt ? "CallObserved" : result.partialReceipts.length ? "PartialReceipt" : "Unknown";
      if (result.receipt?.kind === "HostAcknowledged")
        attempt.uncertainty = interruptedSubmission("Transport", "HostAcknowledgementOnly");
      finish3("WaitingManual");
      this.pause(run, step);
    } else {
      attempt.evidenceLevel = attempt.noWrite ? "KnownNoWrite" : result.partialReceipts.length ? "PartialReceipt" : "None";
      finish3("Failed");
    }
  }
  cancel(run) {
    run.cancelled = true;
    this.cancelledRuns.add(run.identity.runId);
    for (const step of run.steps) {
      const attempt = currentAttempt(step);
      if (!["Pending", "Prepared"].includes(attempt.state) && !this.dependencyPaused(attempt))
        continue;
      attempt.result = validateResult({ status: "Cancelled", partialReceipts: [] });
      this.validated.delete(attempt.operationId);
      attempt.noWrite = { source: "LocalPreDispatch", operationId: attempt.operationId, code: "CancelledBeforeDispatch" };
      attempt.evidenceLevel = "KnownNoWrite";
      attempt.state = "Failed";
      delete attempt.pausedBy;
      delete attempt.uncertainty;
    }
  }
  async cancelRun(identity2, revision2) {
    const fixed = structuredClone(identity2);
    return this.locked(async () => {
      const run = await this.edit(fixed, revision2);
      this.cancel(run);
      return this.save(run, revision2);
    });
  }
  /** Record a host-observed preparation error while no prepared request or submit action exists. */
  async rejectPreparation(identity2, revision2, stepKey, attempt, error2) {
    asJson3(error2);
    const fixed = structuredClone({ identity: identity2, error: error2 });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.prepared && !current.fileAction, "PreparationAlreadyExposed", stepKey);
      const result = validateResult({ status: "Failed", partialReceipts: [], error: { ...fixed.error, source: "Protocol", disposition: "none" } });
      const noWrite = { source: "LocalPreDispatch", operationId: current.operationId, code: fixed.error.code };
      validateNoWrite(noWrite, current, result);
      current.result = result;
      current.noWrite = noWrite;
      current.evidenceLevel = "KnownNoWrite";
      this.move(step, "Failed");
      return this.save(run, revision2);
    });
  }
  async newAttempt(identity2, revision2, stepKey, attempt) {
    const fixed = structuredClone(identity2);
    return this.locked(async () => {
      const run = await this.edit(fixed, revision2), step = this.step(run, stepKey, attempt), previous = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && previous.state === "Failed" && previous.noWrite, "AttemptNotRetryable", stepKey);
      if (previous.noWrite.source === "VerifiedReadback")
        await this.targetAvailable(run, step);
      step.attempts.push({ attempt: attempt + 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" });
      return this.save(run, revision2);
    });
  }
  /** Explicit recovery is local-only; a missing final receipt can never cause a call. */
  async resume(identity2, revision2) {
    const fixed = structuredClone(identity2);
    return this.locked(async () => {
      const run = await this.edit(fixed, revision2);
      let changed = false;
      for (const step of run.steps)
        if (currentAttempt(step).state === "Submitting") {
          this.outcome(run, step, { result: interruptedSubmission("Transport", "SubmissionReceiptMissing") });
          changed = true;
        }
      const saved = changed ? await this.save(run, revision2) : checkedRun(run);
      for (const step of saved.steps) {
        const attempt = currentAttempt(step);
        if (attempt.readAction)
          for (const ref of attempt.readAction.snapshots)
            await this.restore({ ref, directory: "snapshots/" + ref.snapshotHash });
        if (attempt.prepared) {
          if (attempt.state === "Prepared")
            await this.restorePrepared(saved, step);
          else
            for (const snapshot of attempt.prepared.snapshots)
              await this.restore(snapshot);
        }
      }
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: this.context(saved),
        phase: "recovery",
        status: changed ? "Unknown" : "Restored",
        details: { recoveryDiscovery: changed ? "SubmittingWithoutReceipt" : "FixedRun", automaticReadback: false, automaticReplay: false }
      });
      return saved;
    });
  }
  async restorePrepared(run, step) {
    const attempt = currentAttempt(step), prepared2 = attempt.prepared;
    this.checkPrepared(run, step, prepared2);
    if (prepared2.kind === "FixedRequest") {
      for (const snapshot of prepared2.snapshots)
        await this.restore(snapshot);
      return;
    }
    const restored = await this.preparer(run, step.definition, prepared2, isViewCreateInput(prepared2.input)), preparer = this.validated.get(attempt.operationId) ?? restored;
    await this.prepareArtifact(preparer, prepared2.input, prepared2.view);
    this.validated.set(attempt.operationId, preparer);
  }
  async submissionPreflight(run, step, binding, connection3, requiresRequest, workflowAuthority) {
    const current = currentAttempt(step);
    if (step.definition.objectKind === "DocumentLibrary" && step.definition.operation === "Create")
      validateDocumentCreateSubmission(current.prepared?.request);
    requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Prepared" && !current.fileAction, "StepNotSubmittable", step.definition.stepKey);
    requireValue(same26(connectionOf(run.identity), connection3), "AdapterConnectionMismatch", "connection");
    requireValue(same26(current.prepared.binding, binding), "AdapterBindingMismatch", "binding");
    requireValue(!requiresRequest || current.prepared.request, "MissingFixedRequest", "prepared");
    if (requiresRequest && current.prepared.request)
      assertWorkflowExecutionAuthority(current.prepared.request.candidate.input, workflowAuthority);
    requireValue(step.definition.dependencyStepKeys.every((key2) => currentAttempt(run.steps.find((s) => s.definition.stepKey === key2)).state === "Succeeded"), "DependencyNotSucceeded", step.definition.stepKey);
    await this.targetAvailable(run, step);
  }
  /** Necessary pre-prepare read. T10 owns decoding returned wire data into a trusted typed baseline. */
  async readHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, false);
  }
  /** Create reads owner/Fields only. The not-yet-created target is never queried as an existing View. */
  async readCreateHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, true);
  }
  /** Complete layout readers keep the original action barrier and bind Type16 defaults to their ListAgent snapshot. */
  async readCompleteViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    requireValue(binding.operation === "create" || binding.operation === "read", "AdapterBindingMismatch", "binding.operation");
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, binding.operation === "create", true);
  }
  /** Record an observed Document read before storing the validated write. */
  async bindDocumentReads(identity2, revision2, stepKey, attempt, binding, sources, signalOrLegacyEvidence, legacySignal) {
    const signal = typeof signalOrLegacyEvidence === "string" ? legacySignal : signalOrLegacyEvidence;
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      signal?.throwIfAborted();
      requireValue(!run.cancelled && current.state === "Pending" && !current.readAction && step.definition.target.listType === 16 && fixed.binding.adapterBinding === "codex-native-document-library-v1", "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await this.targetAvailable(run, step);
      signal?.throwIfAborted();
      const snapshots = [];
      for (const source3 of fixed.sources) {
        signal?.throwIfAborted();
        snapshots.push(await this.retain(source3));
        signal?.throwIfAborted();
      }
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "DocmentLibraryPlanAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction };
    });
  }
  /** Record an observed Fields read for legacy callers. Preparation can consume refreshed responses. */
  async bindFieldsReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && current.state === "Pending" && !current.readAction && step.definition.objectKind === "Fields" && step.definition.operation === "Create" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_fields_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "ListAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction };
    });
  }
  /** Bind only the finite Notification inputs. A baseline Read has its own durable action/step outside the two write steps. */
  async bindNotificationReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && step.definition.objectKind === "Notification" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_notification_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "ListAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction };
    });
  }
  /** Bind only the finite PublicForm inputs. A baseline Read has its own durable action/step outside the two write steps. */
  async bindPublicFormReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && step.definition.objectKind === "PublicForm" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_public_form_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "PublicFormFormAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction };
    });
  }
  /** Bind the necessary host-observed Form/ListInfo reads without another MCP dispatch. */
  async bindFormReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    return this.bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, false);
  }
  async bindDefaultViewReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    return this.bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, true);
  }
  async bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, defaultView) {
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      const defaultForm = step.definition.stepKey === "default-form" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead";
      const standaloneForm = !step.definition.identitySource && run.identity.environment === fixed.binding.environment && fixed.binding.host === run.identity.host && fixed.binding.objectId === "list.form" && fixed.binding.operation === "update" && fixed.binding.toolName === "appbuilder_list_object_write" && fixed.binding.contractHash === native_form_generated_default.tools.appbuilder_list_object_write.declarationHash;
      const form = step.definition.objectKind === "Form" && (step.definition.operation === "Create" || step.definition.operation === "Update" && (defaultForm || standaloneForm));
      const display = step.definition.objectKind === "FormDisplay" && step.definition.operation === "Update";
      const view = defaultView && step.definition.objectKind === "View" && step.definition.operation === "Update" && step.definition.stepKey === "default-view" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead";
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && (defaultView ? view : form || display) && (step.definition.target.listType === 1 || !defaultView && step.definition.target.listType === 16) && fixed.binding.adapterBinding === (defaultView ? native_view_generated_default.adapterBinding : native_form_generated_default.adapterBinding), "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === (form ? "ListFormAgent" : "ListAgent"), "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction };
    });
  }
  async readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, create, complete = false) {
    const fixed = structuredClone({ identity: identity2, binding, connection: connection3, sources });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction, "ReadNotAvailable", stepKey);
      requireValue(same26(connectionOf(run.identity), fixed.connection), "AdapterConnectionMismatch", "connection");
      checkBinding(fixed.binding);
      requireValue(fixed.binding.host === run.identity.host && fixed.binding.environment === run.identity.environment && fixed.binding.objectId === "list.view" && fixed.binding.operation === (create ? "create" : "read") && (!create || fixed.binding.toolName === "appbuilder_list_contract") && step.definition.operation === (create ? "Create" : "Update") && step.definition.objectKind === "View" && (step.definition.target.listType === 1 || complete && step.definition.target.listType === 16), "AdapterBindingMismatch", "binding");
      await this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await this.retain(source3));
      const libraryDefaults = complete && create && step.definition.target.listType === 16;
      requireValue(snapshots.length === (libraryDefaults ? 3 : 2) && snapshots[0].ref.agentType === "ListLayoutAgent" && snapshots[1].ref.agentType === "FilterPlanningAgent" && (!libraryDefaults || snapshots[2].ref.agentType === "ListAgent") && snapshots.every((s) => same26(snapshots[0].ref.release, s.ref.release)) && snapshots.every((s) => run.identity.environment === "production" ? isProductionAtomicSnapshotBound(fixed.binding, s.ref.release, this.options.publication) : s.ref.release.resourceVersion.startsWith(run.identity.environment + "-")), "SnapshotBindingMismatch", "snapshots");
      const payload = create ? { target: "View", mode: "Create" } : { applicationId: step.definition.target.applicationId, listId: step.definition.target.listId, kind: "View", objectId: step.definition.target.objectId };
      const hash2 = contentHash(payload);
      current.readAction = {
        formatVersion: "1.0",
        actionRef: randomUUID3(),
        kind: "Read",
        identity: run.identity,
        stepKey,
        attempt,
        operationId: current.operationId,
        target: step.definition.target,
        binding: fixed.binding,
        artifactHash: hash2,
        payloadHash: hash2,
        snapshots: snapshots.map((s) => s.ref)
      };
      const saved = await this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).readAction, payload };
    });
  }
  /** Fix action association in the Submitting barrier, then expose it once. No host callback or network call. */
  async claimNativeDispatch(identity2, revision2, action, signal, workflowAuthority) {
    return this.claimDispatch(identity2, revision2, action, false, signal, workflowAuthority);
  }
  /** Explicit local simulation only. It grants no native transport authority. */
  async claimWorkflowSimulation(identity2, revision2, action, signal, workflowAuthority) {
    return this.claimDispatch(identity2, revision2, action, "Workflow", signal, workflowAuthority);
  }
  async claimFormReportSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "FormReport", signal);
  }
  async claimDataReportSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "DataReport", signal);
  }
  async claimDashboardSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "Dashboard", signal);
  }
  async claimAkAgentSimulation(identity2, revision2, action, kind, signal) {
    requireValue(isAkAgentKind(kind), "AkAgentKindInvalid", "kind");
    return this.claimDispatch(identity2, revision2, action, kind, signal);
  }
  async claimDispatch(identity2, revision2, action, simulation, signal, workflowAuthority) {
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, action });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, fixed.action.stepKey, fixed.action.attempt), current = currentAttempt(step);
      signal?.throwIfAborted();
      if (!simulation && this.options.requirePlanForNativeClaim)
        requireValue(current.prepared?.objectPlanHash, "ObjectPlanApprovalRequired", "prepared");
      requireValue(!run.cancelled && !this.cancelledRuns.has(identity2.runId) && current.state === "Submitting" && fixed.action.kind === "Submit" && same26(current.fileAction, fixed.action) && (simulation ? step.definition.objectKind === simulation && (isAkAgentKind(simulation) ? fixed.action.binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS[simulation] : simulation === "Workflow" ? isLocalWorkflowBinding(fixed.action.binding.adapterBinding) : simulation === "FormReport" ? [FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING].includes(fixed.action.binding.adapterBinding) : simulation === "Dashboard" ? fixed.action.binding.adapterBinding === DASHBOARD_EXECUTION_BINDING : [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING].includes(fixed.action.binding.adapterBinding)) : (step.definition.objectKind !== "Workflow" || [WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(fixed.action.binding.adapterBinding)) && (/* @__PURE__ */ new Set([COMPONENT_PERMISSION_BINDING, basic_list_execution_generated_default.adapterBinding, native_view_generated_default.adapterBinding, native_fields_generated_default.adapterBinding, native_form_generated_default.adapterBinding, native_notification_generated_default.adapterBinding, native_public_form_generated_default.adapterBinding, native_document_library_generated_default.adapterBinding, APP_EXECUTION_BINDING, LIST_WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, DATA_REPORT_DRAFT_BINDING, DASHBOARD_SAVE_BINDING, ...Object.values(AKAGENT_SAVE_BINDINGS)])).has(fixed.action.binding.adapterBinding)) && current.prepared?.request, "HostDispatchGateClosed", "action");
      await this.restorePrepared(run, step);
      signal?.throwIfAborted();
      const input2 = current.prepared?.request?.candidate.input;
      assertWorkflowExecutionAuthority(input2, workflowAuthority);
      if (!simulation && isNativeAkAgentSaveInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "AkAgentSaveUpdate", "AkAgentSaveOwnCreateRequired", "parent");
        validateAkAgentSaveParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : void 0);
      }
      if (!simulation && isNativeDashboardSaveInput(input2))
        validateDashboardSaveDispatch(input2);
      if (!simulation && isNativeDashboardSaveInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "DashboardSaveUpdate", "DashboardSaveOwnCreateRequired", "parent");
        validateDashboardSaveParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : void 0);
      }
      if (!simulation && isNativeDataReportDraftInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "DataReportDraftRename", "DataReportDraftOwnCreateRequired", "parent");
        validateDataReportDraftParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt));
      }
      if (!simulation && isNativeFormReportDraftInput(input2) && input2.preparation.kind !== "FormReportDraftCreate") {
        const parent = input2.preparation.kind === "FormReportStatusRepair" ? input2.preparation.confirmedSaved : input2.preparation.confirmedCreate;
        validateFormReportDraftParent(input2, confirmedSubmission(run, parent.stepKey, parent.attempt));
      }
      if (!simulation && isNativeScheduledDraftInput(input2) && input2.operation === "Update" && !(input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation)) {
        const parent = input2.confirmedCreate;
        requireValue(parent, "ScheduledOwnCreateRequired", "parent");
        validateScheduledDraftParent(input2, confirmedSubmission(run, parent.stepKey, parent.attempt));
      }
      if (!simulation)
        this.requireBasicListFields(run, step);
      const reportSimulation = simulation && (isAkAgentKind(simulation) || ["FormReport", "DataReport", "Dashboard"].includes(step.definition.objectKind));
      const reportPrefix = isAkAgentKind(simulation) ? "akagent-" + simulation.toLowerCase() : simulation === "Dashboard" ? "dashboard" : simulation === "DataReport" ? "data-report" : "form-report";
      const reportMode = isAkAgentKind(simulation) ? simulation + "Simulation" : simulation === "Dashboard" ? "DashboardSimulation" : simulation === "DataReport" ? "DataReportSimulation" : "FormReportSimulation";
      const path = join6(this.directory, (reportSimulation ? reportPrefix + "-simulation-" : simulation ? "workflow-simulation-" : "native-dispatch-") + contentHash(asJson3(fixed.action)) + ".json");
      let exists = false;
      try {
        await readPrivate(path);
        exists = true;
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      signal?.throwIfAborted();
      requireValue(!exists, reportSimulation ? "ReportSimulationAlreadyClaimed" : simulation ? "WorkflowSimulationAlreadyClaimed" : "NativeDispatchAlreadyClaimed", "action");
      const claim = { formatVersion: "1.0", ...simulation ? { mode: reportSimulation ? reportMode : "WorkflowSimulation" } : {}, actionHash: contentHash(asJson3(fixed.action)), requestHash: current.prepared.request.requestHash };
      try {
        await atomicReplace(path, JSON.stringify(claim), this.abortableWriteFault(signal), run.revision);
      } catch (error2) {
        if (signal?.aborted)
          signal.throwIfAborted();
        this.outcome(run, step, {
          result: validateResult({ status: "Failed", partialReceipts: [], error: { code: "NativeDispatchPersistenceFailed", paths: [], source: "Host", disposition: "none" } }),
          noWrite: { source: "Adapter", operationId: fixed.action.operationId, code: "NativeDispatchPersistenceFailed" }
        });
        await this.save(run, revision2);
        throw error2;
      }
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: this.context(run, step),
        phase: "handoff",
        status: simulation ? "WorkflowSimulationClaimed" : "NativeDispatchClaimed",
        details: { automaticReadback: false, automaticReplay: false }
      });
      return { run: checkedRun(run), action: deepFreeze(fixed.action), request: current.prepared.request };
    });
  }
  requireBasicListFields(run, step) {
    const request = currentAttempt(step).prepared?.request;
    if (request?.binding.adapterBinding !== basic_list_execution_generated_default.adapterBinding)
      return;
    requireValue(request.candidate.input.objectKind === "BasicList", "BasicListTitleFieldRequired", "Fields");
    if (request.candidate.input.definition.Fields?.length === 1)
      return;
    const contexts = request.candidate.input.resources.filter((r) => r.relativePath === "defaults/datalist/list/fixed-create.json");
    requireValue(contexts.length === 1, "BasicListTitleFieldRequired", "Fields");
    const context2 = object(JSON.parse(contexts[0].content), "context"), plan2 = object(context2.plan, "plan");
    requireValue(plan2.systemFieldMode === "ServerDefault" && !Object.hasOwn(plan2, "titleFieldId") && contentHash(asJson3(plan2)) === run.identity.planHash && !Object.hasOwn(request.candidate.input.definition, "Fields") && !Object.hasOwn(object(object(request.arguments, "arguments").input, "input"), "Fields"), "BasicListTitleFieldRequired", "Fields");
  }
  async fileHandoff(identity2, revision2, stepKey, attempt, kind, binding, connection3, signal, workflowAuthority) {
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, binding, connection: connection3 });
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step), prepared2 = current.prepared;
      signal?.throwIfAborted();
      if (kind === "Submit" && this.options.requirePlanForHandoff)
        requireValue(prepared2?.objectPlanHash, "ObjectPlanApprovalRequired", "prepared");
      await this.submissionPreflight(run, step, fixed.binding, fixed.connection, kind === "Submit", workflowAuthority);
      signal?.throwIfAborted();
      requireValue(prepared2 && (kind === "PreparedView" ? prepared2.kind === "PreparedView" : kind === "Submit"), "MissingFixedRequest", "prepared");
      await this.restorePrepared(run, step);
      signal?.throwIfAborted();
      if (kind === "Submit")
        this.requireBasicListFields(run, step);
      const action = {
        formatVersion: "1.0",
        actionRef: randomUUID3(),
        kind,
        identity: run.identity,
        stepKey,
        attempt,
        operationId: current.operationId,
        target: step.definition.target,
        binding: prepared2.binding,
        artifactHash: prepared2.kind === "PreparedView" ? prepared2.view.artifactHash : prepared2.request.requestHash,
        payloadHash: prepared2.payloadHash,
        snapshots: prepared2.snapshots.map((s) => s.ref)
      };
      current.fileAction = action;
      this.move(step, "Submitting");
      const saved = await this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return {
        run: saved,
        action: currentAttempt(saved.steps.find((s) => s.definition.stepKey === stepKey)).fileAction,
        payload: deepFreeze(structuredClone(kind === "Submit" ? prepared2.request : prepared2))
      };
    });
  }
  /** Freeze the read-only verification of the already uncertain permission Submit action. */
  async permissionReadbackHandoff(identity2, revision2, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    const fixed = structuredClone(identity2);
    return this.locked(async () => {
      const run = await this.edit(fixed, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step), request = current.prepared?.request;
      requireValue(!run.cancelled && current.state === "WaitingManual" && !current.pausedBy && current.fileAction && request && isComponentPermissionInput(request.candidate.input), "PermissionReadbackNotAvailable", "step");
      await this.restorePrepared(run, step);
      signal?.throwIfAborted();
      const call = componentPermissionReadbackCall(request.candidate.input), binding = { ...request.binding, operation: "read", toolName: call.toolName, contractHash: componentPermissionToolHash };
      if (current.permissionReadbackAction)
        return { run, action: current.permissionReadbackAction, call };
      const action = { formatVersion: "1.0", actionRef: randomUUID3(), kind: "Read", identity: run.identity, stepKey, attempt, operationId: current.operationId, target: step.definition.target, binding, artifactHash: request.requestHash, payloadHash: contentHash(asJson3(call.arguments)), snapshots: [] };
      current.permissionReadbackAction = action;
      const saved = await this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return { run: saved, action, call };
    });
  }
  /** Receipt for the durable action and original artifact only. No Unknown manual unlock or replay. */
  async acceptReceipt(identity2, revision2, receipt) {
    const fixed = structuredClone({ identity: identity2, receipt });
    return this.locked(async () => {
      checkIdentity(fixed.identity);
      exact(fixed.receipt, ["action", "outcome"], [], "receipt");
      const loaded = await this.loadRun(fixed.identity.runId);
      requireValue(same26(loaded.identity, fixed.identity), "RunBindingMismatch", "identity");
      const run = structuredClone(loaded), step = this.step(run, fixed.receipt.action.stepKey, fixed.receipt.action.attempt), current = currentAttempt(step);
      requireValue(current.fileAction && same26(current.fileAction, fixed.receipt.action), "FileActionMismatch", "action");
      exact(fixed.receipt.outcome, ["result"], ["basicListCreateReadback", "listFieldsReadback", "listDefaultReadback", "permissionResponse", "noWrite", "observation", "workflowSaveResponse", "scheduledSaveResponse", "formReportDraftResponse", "dataReportDraftResponse", "dashboardSaveResponse", "bundleResponse", "formReportResponse", "dataReportResponse", "dashboardResponse", "akAgentResponse", "akAgentSaveResponse"], "outcome");
      const result = validateResult(fixed.receipt.outcome.result);
      if (fixed.receipt.outcome.noWrite) {
        requireValue(["Adapter", "VerifiedReadback"].includes(fixed.receipt.outcome.noWrite.source), "InvalidNoWriteEvidence", "noWrite");
        validateNoWrite(fixed.receipt.outcome.noWrite, current, result);
      }
      requireValue(step.definition.objectKind === "Workflow" || !fixed.receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
      const documentRequest = current.prepared?.request, appInput = documentRequest?.candidate.input;
      validateListWriteReadback(documentRequest, result, fixed.receipt.outcome.basicListCreateReadback, fixed.receipt.outcome.listFieldsReadback, fixed.receipt.outcome.listDefaultReadback, fixed.receipt.outcome.noWrite);
      if (fixed.receipt.outcome.listDefaultReadback)
        requireValue(documentRequest && current.prepared?.objectPlanHash && (step.definition.stepKey === "display" || step.definition.identitySource) && step.definition.stepKey === listDefaultStep(documentRequest), "ListDefaultReadbackOutsideScope", step.definition.stepKey);
      const listWriteReadback = fixed.receipt.outcome.basicListCreateReadback || fixed.receipt.outcome.listFieldsReadback || fixed.receipt.outcome.listDefaultReadback;
      if (listWriteReadback) {
        const actionHash = contentHash(asJson3(fixed.receipt.action));
        const bytes = await readPrivate(join6(this.directory, "native-dispatch-" + actionHash + ".json")).catch((error2) => {
          if (errorCode(error2) !== "ENOENT")
            throw error2;
          throw new ProtocolError("ListCreateDispatchClaimRequired", "claim");
        });
        const claim = exact(JSON.parse(bytes), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === actionHash && claim.requestHash === documentRequest?.requestHash, "ListCreateDispatchClaimMismatch", "claim");
      }
      if (documentRequest?.binding.adapterBinding === native_document_library_generated_default.adapterBinding && documentRequest.binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[documentRequest.binding.toolName]) {
        const actionHash = contentHash(asJson3(fixed.receipt.action));
        const bytes = await readPrivate(join6(this.directory, "native-dispatch-" + actionHash + ".json")).catch((error2) => {
          if (errorCode(error2) !== "ENOENT")
            throw error2;
          throw new ProtocolError("DocumentDispatchClaimRequired", "claim");
        });
        const claim = exact(JSON.parse(bytes), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === actionHash && claim.requestHash === documentRequest.requestHash, "DocumentDispatchClaimMismatch", "claim");
      }
      requireValue(isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !fixed.receipt.outcome.scheduledSaveResponse, "UnexpectedScheduledSaveResponse", "outcome");
      requireValue(step.definition.objectKind === "Workflow" && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !fixed.receipt.outcome.workflowSaveResponse, "UnexpectedWorkflowSaveResponse", "outcome");
      requireValue(appInput?.objectKind === "ListWorkflowBundle" || !fixed.receipt.outcome.bundleResponse, "UnexpectedBundleResponse", "outcome");
      requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? "") || !fixed.receipt.outcome.formReportDraftResponse, "UnexpectedReportDraftResponse", "outcome");
      requireValue(!isNativeFormReportDraftInput(appInput) || !fixed.receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
      requireValue(step.definition.objectKind === "FormReport" || !fixed.receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
      requireValue(isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !fixed.receipt.outcome.dataReportDraftResponse, "UnexpectedDataReportDraftResponse", "outcome");
      requireValue(!isNativeDataReportDraftInput(appInput) || !fixed.receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
      requireValue(step.definition.objectKind === "DataReport" || !fixed.receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
      requireValue(isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !fixed.receipt.outcome.dashboardSaveResponse, "UnexpectedDashboardSaveResponse", "outcome");
      requireValue(step.definition.objectKind === "Dashboard" || !fixed.receipt.outcome.dashboardResponse, "UnexpectedDashboardSimulationResponse", "outcome");
      requireValue(isAkAgentKind(step.definition.objectKind) || !fixed.receipt.outcome.akAgentResponse, "UnexpectedAkAgentSimulationResponse", "outcome");
      requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? "") || !fixed.receipt.outcome.akAgentSaveResponse, "UnexpectedAkAgentSaveResponse", "outcome");
      requireValue(isComponentPermissionInput(appInput) || !fixed.receipt.outcome.permissionResponse, "UnexpectedPermissionResponse", "outcome");
      if (isComponentPermissionInput(appInput)) {
        exact(fixed.receipt.outcome, ["result", "permissionResponse"], [], "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "PermissionDispatchClaimMismatch", "claim");
        if (current.permissionReadbackAction)
          validatePermissionReadbackAction(appInput, current.prepared.request.requestHash, current.permissionReadbackAction);
        validateComponentPermissionResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.permissionResponse, current.permissionReadbackAction ? contentHash(asJson3(current.permissionReadbackAction)) : void 0);
      } else if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? "")) {
        requireValue(!fixed.receipt.outcome.akAgentResponse && !fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedAkAgentSaveObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AkAgentSaveClaimMismatch", "claim");
        validateAkAgentSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.akAgentSaveResponse);
      } else if (isAkAgentKind(step.definition.objectKind)) {
        const kind = step.definition.objectKind;
        validateAkAgentResult(result);
        validateAkAgentSimulationResponse(result, fixed.receipt.outcome.akAgentResponse, kind);
        requireValue(!fixed.receipt.outcome.noWrite, "AkAgentSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "akagent-" + kind.toLowerCase() + "-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === kind + "Simulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AkAgentSimulationClaimMismatch", "claim");
      } else if (isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedDashboardSaveObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DashboardSaveClaimMismatch", "claim");
        validateDashboardSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dashboardSaveResponse);
      } else if (step.definition.objectKind === "Dashboard") {
        validateDashboardResult(result);
        validateDashboardSimulationResponse(result, fixed.receipt.outcome.dashboardResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "DashboardSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "dashboard-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "DashboardSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DashboardSimulationClaimMismatch", "claim");
      } else if (isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedDataReportDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DataReportDraftClaimMismatch", "claim");
        validateDataReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dataReportDraftResponse);
      } else if (step.definition.objectKind === "DataReport") {
        validateDataReportResult(result);
        validateDataReportSimulationResponse(result, fixed.receipt.outcome.dataReportResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "DataReportSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "data-report-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "DataReportSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DataReportSimulationClaimMismatch", "claim");
      } else if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? "")) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedReportDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ReportDraftClaimMismatch", "claim");
        validateFormReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.formReportDraftResponse);
      } else if (step.definition.objectKind === "FormReport") {
        validateFormReportResult(result);
        validateFormReportSimulationResponse(result, fixed.receipt.outcome.formReportResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "ReportSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "form-report-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "FormReportSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ReportSimulationClaimMismatch", "claim");
      } else if (isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedScheduledDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ScheduledDraftClaimMismatch", "claim");
        validateScheduledDraftSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.scheduledSaveResponse);
      } else if (step.definition.objectKind === "Workflow" && isNativeWorkflowExecutionInput(appInput) && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedWorkflowObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "WorkflowNativeClaimMismatch", "claim");
        validateWorkflowSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.workflowSaveResponse);
      } else if (step.definition.objectKind === "Workflow") {
        validateWorkflowResult(result);
        validateWorkflowSimulationObservation(result, fixed.receipt.outcome.observation);
        requireValue(!fixed.receipt.outcome.noWrite, "WorkflowSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "workflow-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "WorkflowSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "WorkflowSimulationClaimMismatch", "claim");
      } else if (appInput?.objectKind === "ListWorkflowBundle") {
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "BundleStoreDispatchClaimMismatch", "claim");
        requireValue(!fixed.receipt.outcome.noWrite, "BundleStoreNoWriteUnsupported", "outcome");
        validateListWorkflowResult(appInput, result);
        validateListWorkflowSaveResponse(appInput, result, fixed.receipt.outcome.bundleResponse);
      } else if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource") {
        const claim = exact(JSON.parse(await readPrivate(join6(this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AppDispatchClaimMismatch", "claim");
        validateAppResult(appInput, current.prepared.request.requestHash, result);
      } else {
        const ids = step.definition.objectKind === "Fields" && current.prepared?.request?.candidate.input.objectKind === "Fields" ? current.prepared.request.candidate.input.definition.Upserts.map((f) => f.FieldID) : [step.definition.target.objectId];
        if ((/* @__PURE__ */ new Set([native_form_generated_default.adapterBinding, native_notification_generated_default.adapterBinding, native_public_form_generated_default.adapterBinding, native_document_library_generated_default.adapterBinding])).has(current.prepared?.binding.adapterBinding ?? "")) {
          requireValue(!result.receipt || result.receipt.kind === "McpList", "ReceiptKindMismatch", "receipt");
          requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && result.receipt?.kind === "McpList" && same26(result.receipt.ObjectIds, ids), "ReceiptTargetMismatch", "receipt");
        }
        for (const observed of [...result.partialReceipts, ...result.receipt ? [result.receipt] : []]) {
          if (observed.kind === "HostObject")
            requireValue(observed.ListId === step.definition.target.listId && observed.ObjectId === step.definition.target.objectId, "ReceiptTargetMismatch", "receipt");
          if (observed.kind === "McpList") {
            const kind = ["DocumentLibrary", "BasicList", "FormDisplay"].includes(step.definition.objectKind) ? "List" : step.definition.objectKind;
            requireValue(observed.ListId === step.definition.target.listId && observed.Kind === kind && (step.definition.objectKind === "Fields" ? result.status === "Unknown" ? observed.ObjectIds.every((id2) => ids.includes(id2)) : same26(observed.ObjectIds, ids) : observed.ObjectIds.includes(step.definition.target.objectId)), "ReceiptTargetMismatch", "receipt");
          }
          if (step.definition.objectKind === "View")
            requireValue(["HostObject", "HostDefinition", "McpList", "McpBoolean", "HostAcknowledged"].includes(observed.kind), "ReceiptKindMismatch", "receipt");
        }
      }
      this.checkPrepared(run, step, current.prepared);
      for (const snapshot of current.prepared.snapshots)
        await this.restore(snapshot);
      const receiptHash = contentHash(asJson3(fixed.receipt));
      if (current.fileReceipts?.some((r) => r.receiptHash === receiptHash))
        return { run: loaded, duplicate: true };
      requireValue(run.revision === revision2, "RevisionConflict", "revision");
      requireValue(current.state === "Submitting" || current.state === "WaitingManual" && !current.pausedBy, "ReceiptConflict", "receipt");
      if (listWriteReadback)
        requireValue((!run.cancelled || fixed.receipt.outcome.listFieldsReadback) && current.state === "WaitingManual" && current.result?.status === "Unknown" && current.result.partialReceipts.length === 0, "ListCreateReadbackUnavailable", step.definition.stepKey);
      const outcome = structuredClone(fixed.receipt.outcome);
      for (const prior of current.result?.partialReceipts ?? [])
        if (!outcome.result.partialReceipts.some((r) => same26(r, prior)))
          outcome.result.partialReceipts.push(prior);
      if (outcome.noWrite)
        validateNoWrite(outcome.noWrite, current, outcome.result);
      this.outcome(run, step, outcome, true);
      if (run.cancelled && fixed.receipt.outcome.listFieldsReadback)
        this.cancel(run);
      if ((businessReceipt(outcome.result) || outcome.noWrite?.source === "VerifiedReadback") && !run.cancelled)
        for (const dependent of run.steps) {
          const paused = currentAttempt(dependent);
          if (this.dependencyPaused(paused, step.definition.stepKey)) {
            paused.state = paused.prepared ? "Prepared" : "Pending";
            paused.evidenceLevel = "None";
            delete paused.pausedBy;
            delete paused.uncertainty;
          }
        }
      (current.fileReceipts ??= []).push({ receiptHash, outcome: fixed.receipt.outcome });
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: this.context(run, step),
        phase: "receipt",
        status: result.status,
        ...result.serverRequestId ? { serverRequestId: result.serverRequestId } : {}
      });
      return { run: await this.save(run, revision2), duplicate: false };
    });
  }
  /** Host callback receives the exact frozen local artifact. It is not encoded transport authority. */
  handoff(identity2, revision2, stepKey, attempt, adapter, signal) {
    return this.dispatch(identity2, revision2, stepKey, attempt, adapter, false, signal);
  }
  async dispatch(identity2, revision2, stepKey, attempt, adapter, requiresRequest, signal) {
    const fixed = structuredClone({ identity: identity2, binding: adapter.binding, connection: adapter.connection }), call = adapter.dispatch.bind(adapter);
    return this.locked(async () => {
      const run = await this.edit(fixed.identity, revision2), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(step.definition.objectKind !== "FormReport", "FormReportIdentityReceiptUnconfirmed", "transport");
      requireValue(!isAkAgentKind(step.definition.objectKind), "AkAgentIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "Dashboard", "DashboardIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "DataReport", "DataReportIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "ComponentPermissions", "PermissionDispatchClaimRequired", "transport");
      requireValue(step.definition.objectKind !== "Workflow", "WorkflowIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "ListWorkflowBundle", "BundleStoreNativeClaimRequired", "transport");
      await this.submissionPreflight(run, step, fixed.binding, fixed.connection, requiresRequest);
      const onAbort = () => {
        this.cancelledRuns.add(run.identity.runId);
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      try {
        if (signal?.aborted) {
          this.cancel(run);
          return this.save(run, revision2);
        }
        await this.restorePrepared(run, step);
        if (signal?.aborted) {
          this.cancel(run);
          return this.save(run, revision2);
        }
        this.move(step, "Submitting");
        const submitting = await this.save(run, revision2);
        const mutable = structuredClone(submitting), submittedStep = this.step(mutable, stepKey, attempt);
        if (signal?.aborted) {
          this.outcome(mutable, submittedStep, {
            result: validateResult({ status: "Cancelled", partialReceipts: [] }),
            noWrite: { source: "LocalPreDispatch", operationId: current.operationId, code: "CancelledBeforeDispatch" }
          });
          this.cancel(mutable);
          return this.save(mutable, submitting.revision);
        }
        const observation = new ExecutionObservation(), finish3 = observation.stage("handoff", "host-reported");
        this.log({ level: "INFO", event: "stage.started", component: "Store", context: this.context(mutable, submittedStep), phase: "handoff" });
        let outcome;
        let returned;
        try {
          const value = await call(deepFreeze(structuredClone(current.prepared)), current.operationId, signal);
          returned = value;
          exact(value, ["result"], ["noWrite"], "outcome");
          validateResult(value.result);
          if (value.noWrite) {
            requireValue(value.noWrite.source === "Adapter", "InvalidNoWriteEvidence", "noWrite.source");
            validateNoWrite(value.noWrite, current, value.result);
          }
          outcome = structuredClone(value);
        } catch {
          const unknown2 = structuredClone(interruptedSubmission(signal?.aborted ? "User" : "Transport", signal?.aborted ? "CancelledInFlight" : "MissingOrInvalidReceipt"));
          const result = returned?.result;
          for (const receipt of [...Array.isArray(result?.partialReceipts) ? result.partialReceipts : [], ...result?.receipt ? [result.receipt] : []]) {
            try {
              validateReceipt(receipt);
              unknown2.partialReceipts.push(structuredClone(receipt));
            } catch {
            }
          }
          if (typeof result?.actualStatus === "string" || typeof result?.actualStatus === "number" && Number.isSafeInteger(result.actualStatus))
            unknown2.actualStatus = result.actualStatus;
          outcome = { result: validateResult(unknown2) };
        }
        this.outcome(mutable, submittedStep, outcome);
        if (signal?.aborted)
          this.cancel(mutable);
        finish3(outcome.result.status);
        const statistics = observation.summary(outcome.result.status);
        this.log({
          level: "INFO",
          event: "stage.finished",
          component: "Store",
          context: this.context(mutable, submittedStep),
          phase: "handoff",
          status: outcome.result.status,
          durationMs: statistics.durationMs,
          ...outcome.result.serverRequestId ? { serverRequestId: outcome.result.serverRequestId } : {}
        });
        this.log({ level: "INFO", event: "run.statistics", component: "Store", context: this.context(mutable, submittedStep), ...statistics });
        const saved = await this.save(mutable, submitting.revision);
        if (signal?.aborted && !saved.cancelled) {
          const cancelled = structuredClone(saved);
          this.cancel(cancelled);
          return this.save(cancelled, saved.revision);
        }
        return saved;
      } finally {
        signal?.removeEventListener("abort", onAbort);
      }
    });
  }
  submit(identity2, revision2, stepKey, attempt, adapter, signal) {
    const binding = structuredClone(adapter.binding), connection3 = structuredClone(adapter.connection), submit2 = adapter.submit.bind(adapter);
    return this.dispatch(identity2, revision2, stepKey, attempt, { binding, connection: connection3, async dispatch(prepared2, _operationId, signal2) {
      return { result: await submit2(prepared2.request, signal2) };
    } }, true, signal);
  }
};

// dist/runtime/diagnostics.js
import { constants as constants4 } from "node:fs";
import { lstat as lstat6, open as open4, readdir as readdir4, realpath as realpath3 } from "node:fs/promises";
import { join as join7, relative, resolve as resolve6 } from "node:path";
import { createHash as createHash7, randomUUID as randomUUID4 } from "node:crypto";
function schemaValidationDiagnostic(error2) {
  if (!(error2 instanceof JsonSchemaValidationError) || error2.code !== "AppSchemaConst")
    return;
  const { path, schemaPath, expectedConst, actualConst } = error2.issues[0];
  if (!/^#(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(schemaPath) || !/^(?:\/[A-Za-z0-9_-]+)*$/.test(path))
    return;
  return { invalidPaths: [path], schemaPath: schemaPath.slice(1), ...expectedConst !== void 0 ? { expectedConst, actualConst } : {} };
}
var logRef = (value) => typeof value === "string" && /^id:[a-f0-9]{24}$/.test(value) ? value : "id:" + createHash7("sha256").update(String(value)).digest("hex").slice(0, 24);
var enums = {
  level: ["TRACE", "DEBUG", "INFO", "WARN", "ERROR"],
  event: ["runtime.started", "stage.started", "stage.finished", "step.transitioned", "run.statistics", "runtime.error", "logging.degraded"],
  component: ["Runtime", "CLI", "Worker", "Bridge", "HostMcpAdapter", "Catalog", "Store"],
  environment: ["uat", "production"],
  host: ["codex", "claude", "workbuddy", "product"],
  phase: ["startup", "read", "model", "build", "compile", "validate", "diff", "prepare", "handoff", "save", "publish", "receipt", "recovery"],
  status: ["Pending", "Prepared", "Submitting", "Accepted", "Succeeded", "Failed", "WaitingManual", "Unknown", "Cancelled", "Restored", "WriterRecovered", "AtomicWrite"],
  retryDisposition: ["none", "manual"],
  observationSource: ["runtime-direct", "host-reported", "unavailable"]
};
var numberKeys = /* @__PURE__ */ new Set([
  "fields",
  "controls",
  "nodes",
  "records",
  "inputBytes",
  "artifactBytes",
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
var errorCodes = /* @__PURE__ */ new Set([
  "FileActionMismatch",
  "RevisionConflict",
  "AttemptConflict",
  "ReceiptConflict",
  "ReceiptTargetMismatch",
  "ReceiptKindMismatch",
  "MissingFixedRequest",
  "AdapterBindingMismatch",
  "AdapterConnectionMismatch",
  "ReadPreparationBindingMismatch",
  "StorePersistenceFailed",
  "LocalWriterConflict",
  "SharedTargetPausedOrOwned",
  "StepNotSubmittable",
  "RunBindingMismatch",
  "AttemptNotRetryable",
  "TrustedHostUnavailable",
  "RequiredHostCapabilityUnavailable",
  "UntrustedHostEvidence",
  "SubmissionReceiptMissing",
  "CliOperationFailed",
  "LoggingDegraded"
]);
function diagnosticRecord(value) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value), "InvalidDiagnosticRecord", "log");
  const raw2 = value, record3 = {};
  for (const [key2, choices] of Object.entries(enums))
    if (choices.includes(String(raw2[key2])))
      record3[key2] = raw2[key2];
  if (typeof raw2.timestamp === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(raw2.timestamp))
    record3.timestamp = raw2.timestamp;
  for (const key2 of ["requestId", "traceId", "parentRequestId", "runId", "planRef", "stepKey", "actionRef", "targetRef", "serverRequestId", "processInstanceId", "adapterBinding", "errorCode"])
    if (raw2[key2] !== void 0)
      record3[key2] = logRef(raw2[key2]);
  if (typeof raw2.errorCode === "string" && errorCodes.has(raw2.errorCode))
    record3.errorCode = raw2.errorCode;
  for (const key2 of ["contractHash", "resourceSnapshotHash", "artifactHash", "requestHash"])
    if (typeof raw2[key2] === "string" && /^[a-f0-9]{64}$/.test(raw2[key2]))
      record3[key2] = raw2[key2];
  for (const key2 of ["eventSequence", "attempt", "droppedCount", "durationMs"])
    if (typeof raw2[key2] === "number" && Number.isFinite(raw2[key2]) && raw2[key2] >= 0)
      record3[key2] = raw2[key2];
  for (const key2 of ["complete", "loggingDegraded", "truncated"])
    if (typeof raw2[key2] === "boolean")
      record3[key2] = raw2[key2];
  for (const key2 of ["workload", "timings", "counters"])
    if (raw2[key2] && typeof raw2[key2] === "object") {
      record3[key2] = Object.fromEntries(Object.entries(raw2[key2]).filter(([name, number]) => numberKeys.has(name) && typeof number === "number" && Number.isFinite(number) && number >= 0));
    }
  return record3;
}
function diagnosticRun(run) {
  return {
    runRef: logRef(run.identity.runId),
    revision: run.revision,
    cancelled: run.cancelled,
    steps: run.steps.map((step) => {
      const attempt = currentAttempt(step);
      return {
        stepRef: logRef(step.definition.stepKey),
        attempt: attempt.attempt,
        state: attempt.state,
        evidenceLevel: attempt.evidenceLevel,
        ...attempt.result ? { resultStatus: attempt.result.status } : {},
        ...attempt.fileAction ? { actionRef: logRef(attempt.fileAction.actionRef) } : {}
      };
    })
  };
}
function diagnosticStatus(logger) {
  return {
    sdkVersion: "0.1.0",
    protocolVersion: "1.0",
    logging: logger.effectiveConfiguration(),
    hostIntermediateState: "unavailable",
    hostSession: "excluded",
    upload: false,
    performanceLimits: false
  };
}
async function diagnosticLogs(projectRoot, environment, query = {}) {
  projectRoot = resolve6(projectRoot);
  requireValue(["uat", "production"].includes(environment) && await realpath3(projectRoot) === projectRoot, "DiagnosticPathEscape", "logs");
  exact(query, [], ["limit", "cursor", "runId", "stepKey", "traceId"], "query");
  const limit = query.limit ?? 100;
  requireValue(Number.isSafeInteger(limit) && limit >= 1 && limit <= 200, "InvalidDiagnosticLimit", "limit");
  for (const key2 of ["runId", "stepKey", "traceId"])
    requireValue(query[key2] === void 0 || typeof query[key2] === "string", "InvalidDiagnosticFilter", key2);
  if (query.cursor) {
    exact(query.cursor, ["file", "offset"], [], "cursor");
    requireValue(/^\d{4}-\d\d-\d\d\/[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(query.cursor.file) && Number.isSafeInteger(query.cursor.offset) && query.cursor.offset >= 0, "InvalidDiagnosticCursor", "cursor");
  }
  const root = join7(projectRoot, ".ai-builder/logs/shared-builder", environment), files = [];
  try {
    requireValue(await realpath3(root) === root, "DiagnosticPathEscape", "logs");
    for (const day of await readdir4(root, { withFileTypes: true }))
      if (day.isDirectory() && /^\d{4}-\d\d-\d\d$/.test(day.name)) {
        for (const file of await readdir4(join7(root, day.name), { withFileTypes: true }))
          if (file.isFile() && /^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
            files.push(day.name + "/" + file.name);
      }
  } catch (error2) {
    if (errorCode(error2) !== "ENOENT")
      throw error2;
  }
  files.sort();
  if (query.cursor)
    requireValue(files.includes(query.cursor.file), "DiagnosticCursorUnavailable", "cursor");
  const records = [];
  let scannedBytes = 0, malformed = 0, incomplete = false;
  for (const file of files) {
    if (query.cursor && file < query.cursor.file)
      continue;
    let offset = query.cursor?.file === file ? query.cursor.offset : 0;
    requireValue(await realpath3(join7(root, file)) === join7(root, file), "DiagnosticPathEscape", "logs");
    const handle = await open4(join7(root, file), constants4.O_RDONLY | constants4.O_NOFOLLOW);
    try {
      const info = await handle.stat();
      requireValue(info.isFile() && offset <= info.size, "DiagnosticCursorUnavailable", "cursor");
      while (offset < info.size) {
        const buffer = Buffer.alloc(Math.min(16385, info.size - offset));
        const { bytesRead } = await handle.read(buffer, 0, buffer.length, offset);
        const end = buffer.subarray(0, bytesRead).indexOf(10);
        if (end < 0) {
          incomplete = true;
          break;
        }
        offset += end + 1;
        scannedBytes += end + 1;
        try {
          const record3 = diagnosticRecord(JSON.parse(buffer.subarray(0, end).toString("utf8")));
          if (Object.entries(query).filter(([key2]) => ["runId", "stepKey", "traceId"].includes(key2)).every(([key2, value]) => record3[key2] === logRef(value)))
            records.push(record3);
        } catch {
          malformed++;
        }
        if (records.length >= limit || scannedBytes >= 1024 * 1024)
          return { records, scannedBytes, malformed, incomplete, continuation: { file, offset } };
      }
    } finally {
      await handle.close();
    }
  }
  return { records, scannedBytes, malformed, incomplete, continuation: null };
}
async function exportDiagnostics(projectRoot, environment, logger, query, outputDirectory, run) {
  projectRoot = resolve6(projectRoot);
  const directory = resolve6(outputDirectory), parent = join7(projectRoot, ".ai-builder");
  requireValue(relative(parent, directory) !== "" && !relative(parent, directory).startsWith(".."), "DiagnosticOutputEscape", "directory");
  await privateDirectory(directory);
  requireValue((await lstat6(directory)).isDirectory(), "DiagnosticOutputEscape", "directory");
  const logs = await diagnosticLogs(projectRoot, environment, query);
  const status = diagnosticStatus(logger);
  status.logging.path = status.logging.path.startsWith(projectRoot + "/") ? relative(projectRoot, status.logging.path) : "stderr-or-custom-sink";
  const bundle = {
    formatVersion: "1.0",
    status,
    ...run ? { run: diagnosticRun(run) } : {},
    logs,
    exclusions: ["business-bodies", "credentials", "host-sessions"],
    uploaded: false
  };
  const path = join7(directory, "diagnostics-" + randomUUID4() + ".json");
  await atomicReplace(path, JSON.stringify(bundle));
  return { path, bundleHash: contentHash(asJson3(bundle)), records: logs.records.length, continuation: logs.continuation, uploaded: false };
}

// dist/runtime/fix-view-wire.js
function fixPreparedViewCreate(view, input2, binding, snapshots, rulesHash) {
  const { artifactHash, ...material2 } = view;
  requireValue(view.kind === "PreparedView" && view.policy === "ProductStrict" && view.validationPasses === 1 && view.rulesHash === rulesHash && view.inputHash === contentHash(asJson3(input2)) && artifactHash === contentHash(asJson3(material2)) && view.candidateHash === contentHash(asJson3(view.candidate.input.definition)) && same26(view.resourceSnapshotHashes, snapshots) && view.candidate.input.objectKind === "View" && view.candidate.input.operation === "Create" && same26(view.candidate.input.target, input2.target) && view.candidate.input.baseline === void 0 && view.candidate.baselineEvidence === void 0, "FixedArtifactMismatch", "create");
  const args = { applicationId: input2.target.applicationId, listId: input2.target.listId, kind: "View", input: {
    Mode: "Create",
    ObjectId: input2.target.objectId,
    Definition: { Layout: encodeUatViewCreate(view.candidate.input.definition, input2.target, input2.isDefault ?? (input2.layout !== void 0 && input2.layout.context.viewIndex.length === 0)) }
  } };
  return fixRequest({ candidate: view.candidate, validation: {
    candidateHash: contentHash(asJson3(view.candidate)),
    encodedArgumentsHash: contentHash(args),
    schemaHash: view.schemas[1].contentHash,
    policy: view.policy,
    checkedPaths: view.diffPaths
  }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}
function fixPreparedViewUpdate(view, decoded, binding) {
  const { artifactHash, ...material2 } = view;
  requireValue(view.kind === "PreparedView" && view.validationPasses === 1 && view.policy === "ProductChangeScopedCompatibility" && artifactHash === contentHash(asJson3(material2)) && view.candidateHash === contentHash(asJson3(view.candidate.input.definition)), "FixedArtifactMismatch", "view");
  const paths = view.candidate.input.changedPaths;
  requireValue(paths.length === 1 && paths[0].startsWith("/LayoutView/"), "ChangeOutsideScope", "changedPaths");
  const outputs = view.schemas.filter((resource) => resource.relativePath === viewRawFilterOutputPath);
  requireValue(outputs.length <= 1, "FixedArtifactMismatch", "filterOutput");
  const args = { applicationId: decoded.target.applicationId, listId: decoded.target.listId, kind: "View", input: {
    Mode: "Update",
    ObjectId: decoded.target.objectId,
    Definition: { Layout: encodeUatView(decoded, view.candidate.input.definition, paths[0], outputs[0]?.content) }
  } };
  return fixRequest({ candidate: view.candidate, validation: {
    candidateHash: contentHash(asJson3(view.candidate)),
    encodedArgumentsHash: contentHash(args),
    schemaHash: view.schemas[0].contentHash,
    policy: view.policy,
    checkedPaths: paths
  }, binding, arguments: args, resourceSnapshotHash: contentHash(view.resourceSnapshotHashes) });
}

// dist/runtime/list-operation-contract.js
var carriers = {
  List: { ToolName: "appbuilder_list_write", DefinitionMember: "Metadata" },
  Fields: { ToolName: "appbuilder_list_fields_write", DefinitionMember: "Fields" },
  Form: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Layout" },
  View: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Layout" },
  PublicForm: { ToolName: "appbuilder_list_object_write", DefinitionMember: "PublicForm" },
  Notification: { ToolName: "appbuilder_list_object_write", DefinitionMember: "Notification" },
  SampleRecords: { ToolName: "appbuilder_list_sample_records_create", DefinitionMember: "records" }
};
function listOperationMismatches(value, target2, mode) {
  const observed = object(value, "contract");
  const expected = { Target: target2, Mode: mode, ...carriers[target2] };
  return Object.entries(expected).filter(([field, value2]) => observed[field] !== value2).map(([field]) => field);
}
function requireListOperation(value, target2, mode) {
  const mismatches = listOperationMismatches(value, target2, mode);
  requireValue(mismatches.length === 0, "OperationContractMismatch", mismatches.join(","));
}

// dist/runtime/form-validation-metadata.js
function formValidationFields(metadata2) {
  return deepFreeze(metadata2.definitions.map(({ Definition }) => {
    const field = structuredClone(Definition);
    const rules = typeof field.Rules === "string" ? JSON.parse(field.Rules) : field.Rules;
    if (rules !== void 0) {
      assertJson(rules);
      return { ...field, Rules: rules };
    }
    return field;
  }));
}

// dist/runtime/standard-list-defaults.js
var STANDARD_LIST_DEFAULT_VIEW_URL = "default";
function validateStandardListFieldOrder(order, names) {
  if (order === void 0)
    return;
  requireValue(Array.isArray(order) && order.length === names.length && new Set(order).size === names.length && order.every((name) => typeof name === "string" && names.includes(name)), "InvalidStandardListFieldOrder", "fieldOrder");
}
var rule = (rules, key2) => rules !== null && typeof rules === "object" && !Array.isArray(rules) && rules[key2] === true;
var editableType = (type3) => type3 !== "autonumber" && type3 !== "calculated-column";
var requiredFormField = (field) => field.editable && (field.required || field.name === "Title");
function planStandardListDefaults(plan2) {
  requireValue(plan2.titleFieldId !== void 0 || plan2.systemFieldMode === "ServerDefault", "BasicListTitleFieldRequired", "Title");
  const fields = [
    {
      name: "Title",
      type: "input",
      required: plan2.titleFieldOptions?.titleFieldRequired === true,
      editable: true,
      ...plan2.titleFieldId === void 0 ? {} : { id: plan2.titleFieldId }
    },
    ...plan2.fields.map((field) => ({
      name: trimBuilderWhitespace(text(field.internalName, "internalName")),
      type: field.type,
      id: field.fieldId,
      required: rule(field.rules, "required"),
      editable: editableType(field.type) && !rule(field.rules, "readonly")
    }))
  ];
  const names = fields.map((field) => ordinalIgnoreCaseKey(text(field.name, "internalName")));
  requireValue(new Set(names).size === names.length, "DuplicateStandardListField", "fields");
  validateStandardListFieldOrder(plan2.fieldOrder, fields.map((field) => field.name));
  if (plan2.fieldOrder) {
    const positions = new Map(plan2.fieldOrder.map((name, index) => [name, index]));
    fields.sort((a, b) => positions.get(a.name) - positions.get(b.name));
  }
  const form = fields.filter((field) => field.editable).map((field) => field.name);
  const view = fields.filter((field) => field.type !== "richtext" && field.type !== "list").map((field) => field.name);
  assertStandardListDefaultCoverage(fields, {
    form: form.map((name) => ({ name, editable: true })),
    view: view.map((name) => ({ name, visible: true }))
  });
  return deepFreeze({
    applicationId: plan2.applicationId,
    listId: plan2.listId,
    fields,
    form,
    view,
    ...plan2.fieldOrder ? { enforceFormOrder: true } : {}
  });
}
function assertStandardListDefaultCoverage(fields, coverage) {
  if (coverage.form) {
    for (const field of fields.filter(requiredFormField)) {
      const matches = coverage.form.filter((control) => control.name === field.name);
      requireValue(matches.length === 1 && matches[0].editable, "StandardListDefaultFormFieldMissingOrNotEditable", field.name);
    }
  }
  if (coverage.view) {
    const title = coverage.view.filter((column) => column.name === "Title");
    requireValue(title.length === 1 && title[0].visible, "StandardListDefaultViewTitleNotVisible", "Title");
  }
}
function resolveStandardListDefaultFields(plan2, metadata2) {
  requireValue(metadata2.owner.applicationId === plan2.applicationId && metadata2.owner.listId === plan2.listId && metadata2.owner.listType === 1, "StandardListDefaultOwnerMismatch", "metadata");
  const definitions = formValidationFields(metadata2);
  const resolved = plan2.fields.map((field) => {
    const matches = definitions.filter((definition2) => definition2.InternalName === field.name);
    const definition = matches[0];
    requireValue(matches.length === 1 && definition && definition.ListID === plan2.listId && definition.Type === field.type && (field.id === void 0 || definition.FieldID === field.id) && definition.IsSystem === (field.name === "Title") && (field.name !== "Title" || definition.FieldName === "Title"), "StandardListDefaultFieldMismatch", field.name);
    int64(definition.FieldID, field.name);
    const required3 = rule(definition.Rules, "required");
    const editable = editableType(definition.Type) && !rule(definition.Rules, "readonly");
    requireValue((!field.required || required3) && (!field.editable || editable), "StandardListDefaultFieldRulesMismatch", field.name);
    return { ...field, required: field.required || required3, definition };
  });
  const byName = new Map(resolved.map((field) => [field.name, field.definition]));
  for (const definition of definitions) {
    if (!definition.IsSystem && editableType(definition.Type) && rule(definition.Rules, "required") && !rule(definition.Rules, "readonly")) {
      requireValue(byName.has(definition.InternalName), "UnplannedRequiredStandardListField", definition.InternalName);
    }
  }
  return deepFreeze({
    scope: { applicationId: plan2.applicationId, listId: plan2.listId },
    fields: resolved,
    form: plan2.form.map((name) => byName.get(name)),
    view: plan2.view.map((name) => byName.get(name)),
    ...plan2.enforceFormOrder ? { enforceFormOrder: true } : {}
  });
}
function buildStandardListDefaultViewColumns(fields) {
  return defaultViewColumns(fields.view);
}
function assertStandardListDefaultForm(fields, definition) {
  const controls = controlTreeEntries(definition.LayoutView).flatMap(({ control }) => {
    const field = fields.fields.find((value) => value.definition.FieldName === control.binding || value.definition.FieldID === control.fieldID);
    if (!field)
      return [];
    requireValue(control.binding === field.definition.FieldName && control.fieldID === field.definition.FieldID && control.type === field.type, "StandardListDefaultFormBindingMismatch", field.name);
    const attrs = control.attrs;
    return [{ name: field.name, editable: control.readonly !== true && control.disabled !== true && control.hidden !== true && !rule(attrs, "readonly") && !rule(attrs, "disabled") && !rule(attrs, "hidden") && (!field.required || rule(attrs, "required")) }];
  });
  assertStandardListDefaultCoverage(fields.fields, { form: controls });
  if (fields.enforceFormOrder) {
    const planned = new Set(fields.form.map((field) => field.InternalName));
    const actual = controls.filter((control) => planned.has(control.name));
    requireValue(actual.length === fields.form.length && actual.every((control, index) => control.name === fields.form[index].InternalName), "StandardListDefaultFormOrderMismatch", "Form");
  }
}
function assertStandardListDefaultView(fields, definition) {
  const columns = object(definition.LayoutView, "LayoutView").layout;
  requireValue(definition.Type === 0 && definition.IsDefault === true && Array.isArray(columns), "StandardListDefaultViewMismatch", "View");
  const coverage = columns.flatMap((value) => {
    const column = object(value, "column");
    const field = fields.fields.find((entry) => entry.definition.FieldName === column.FieldName || entry.definition.FieldID === column.FieldID);
    if (!field)
      return [];
    requireValue(column.FieldID === field.definition.FieldID && column.FieldName === field.definition.FieldName && column.Type === field.type, "StandardListDefaultViewBindingMismatch", field.name);
    return [{ name: field.name, visible: column.Show === true }];
  });
  assertStandardListDefaultCoverage(fields.fields, { view: coverage });
  const planned = new Set(fields.view.map((field) => field.InternalName));
  const visible = coverage.filter((column) => column.visible && planned.has(column.name));
  requireValue(visible.length === fields.view.length && visible.every((column, index) => column.name === fields.view[index].InternalName), "StandardListDefaultViewColumnsMismatch", "View");
}
function assertDisplay(value, formId) {
  const layout = object(typeof value === "string" ? JSON.parse(value) : value, "LayoutView");
  for (const mode of ["add", "edit", "view"]) {
    requireValue(layout[mode] === formId, "StandardListDefaultDisplayBindingMismatch", mode);
  }
}
function assertStandardListDefaultRequest(fields, target2, kind, args, formId) {
  const request = object(args, "request"), input2 = object(request.input, "request.input");
  requireValue(target2.listType === 1 && fields.scope.applicationId === target2.applicationId && fields.scope.listId === target2.listId && request.applicationId === target2.applicationId && request.listId === target2.listId, "StandardListDefaultOwnerMismatch", kind);
  if (kind === "FormDisplay") {
    requireValue(input2.Mode === "Update" && target2.objectId === target2.listId, "StandardListDefaultRequestMismatch", kind);
    assertDisplay(object(input2.Metadata, "Metadata").LayoutView, int64(formId));
    return;
  }
  requireValue(request.kind === kind && input2.Mode === "Create" && input2.ObjectId === target2.objectId, "StandardListDefaultRequestMismatch", kind);
  const layout = object(input2.Definition, "Definition").Layout;
  if (kind === "Form")
    assertStandardListDefaultForm(fields, decodeFormUpdateLayout(layout, target2).definition);
  else
    assertStandardListDefaultView(fields, decodeUatView(layout, target2).definition);
}
function readData(response3, label2) {
  const body = object(parseMcpBody(response3), label2);
  requireValue(body.Status === 0, "StandardListDefaultReadUnavailable", label2);
  return object(body.Data, label2 + ".Data");
}
function verifyStandardListDefaultsReadback(plan2, ids, reads, expectedViewUrl, expectedFields = []) {
  const formId = int64(ids.formId, "formId"), viewId = int64(ids.viewId, "viewId");
  const base3 = { applicationId: int64(plan2.applicationId), listId: int64(plan2.listId), listType: 1 };
  const metadata2 = readData(reads.metadata, "metadata");
  const fields = resolveStandardListDefaultFields(plan2, decodeUatMetadataReadV2(metadata2, base3));
  for (const expected of expectedFields.filter((field) => field.Type === "radio" && rule(field.Rules, "show_color"))) {
    const actual = fields.fields.find((field) => field.definition.FieldID === expected.FieldID)?.definition;
    const actualRules = object(actual?.Rules, "Rules");
    const expectedRules = object(expected.Rules, "Rules");
    for (const key2 of ["show_color", "choices", "color_choices"]) {
      const saved = actualRules[key2];
      requireValue(saved !== void 0 && canonicalJson(saved) === canonicalJson(expectedRules[key2]), "StandardListRadioColorsReadbackMismatch", `${expected.InternalName}.Rules.${key2}`);
    }
  }
  const index = object(metadata2.ObjectIndex, "metadata.ObjectIndex");
  requireValue(Array.isArray(index.Items), "IncompleteObjectIndex", "metadata.ObjectIndex.Items");
  const items2 = index.Items.map((item) => object(item, "metadata.ObjectIndex.Items"));
  requireValue(items2.filter((item) => item.Kind === "Form" && item.Type === 1 && item.ObjectID === formId).length === 1, "StandardListDefaultFormMissingFromIndex", "metadata.ObjectIndex.Items");
  const defaultViews = items2.filter((item) => item.Kind === "View" && item.IsDefault === true);
  requireValue(defaultViews.length === 1 && defaultViews[0].Type === 0 && defaultViews[0].ObjectID === viewId, "StandardListDefaultViewMismatchInIndex", "metadata.ObjectIndex.Items");
  assertStandardListDefaultForm(fields, decodeFormUpdateLayout(readData(reads.form, "Form").Layout, { ...base3, objectId: formId }).definition);
  const view = decodeUatView(readData(reads.view, "View").Layout, { ...base3, objectId: viewId }).definition;
  assertStandardListDefaultView(fields, view);
  if (expectedViewUrl !== void 0) {
    requireValue(object(view.Ext1, "View.Ext1").Url === expectedViewUrl, "StandardListDefaultViewUrlMismatch", "View.Ext1.Url");
  }
  assertDisplay(metadata2.LayoutView, formId);
}

// dist/runtime/list-coordinator.js
var rootKey = "create-list";
var childKeys = ["fields", "default-form", "default-view", "display"];
var kinds = ["BasicList", "Fields", "Form", "View", "FormDisplay", "Notification"];
var modes = ["Create", "Create", "Update", "Update", "Update", "Create"];
var requiredKeys = (plan2) => [rootKey, ...childKeys.filter((key2) => key2 !== "fields" || plan2.fields.length > 0), ...plan2.notificationId ? ["notification"] : []];
var guid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
function confirmedFieldAddition(intent, saved) {
  if (intent.generatedIds !== void 0 || intent.type !== "radio" || intent.rules?.show_color !== true)
    return intent;
  const rules = object(saved.Rules, "field.Rules");
  requireValue(Array.isArray(rules.color_choices), "InvalidConfirmedRadioChoices", intent.internalName);
  const generatedIds = rules.color_choices.map((choice) => text(object(choice, "color_choices").key, "color_choices.key"));
  requireValue(Array.isArray(intent.rules.choices) && generatedIds.length === intent.rules.choices.length && generatedIds.every((id2) => guid.test(id2)) && new Set(generatedIds.map((id2) => id2.toLowerCase())).size === generatedIds.length, "InvalidConfirmedRadioChoices", intent.internalName);
  return { ...intent, generatedIds };
}
function checkPlan(plan2) {
  exact(plan2, ["applicationId", "listId", "title", "description", "fields"], ["notificationId", "titleFieldId", "systemFieldMode", "titleFieldOptions", "fieldOrder"], "plan");
  int64(plan2.applicationId);
  int64(plan2.listId);
  text(plan2.title, "title");
  requireValue(plan2.title.trim().length > 0 && typeof plan2.description === "string" && Array.isArray(plan2.fields), "ListPlanOutsideScope", "plan");
  if (Object.hasOwn(plan2, "notificationId"))
    int64(plan2.notificationId, "notificationId");
  if (Object.hasOwn(plan2, "systemFieldMode"))
    requireValue(plan2.systemFieldMode === "ServerDefault" && !Object.hasOwn(plan2, "titleFieldId"), "InvalidSystemFieldMode", "plan");
  const ids = [plan2.listId, ...plan2.notificationId ? [int64(plan2.notificationId)] : []];
  if (Object.hasOwn(plan2, "titleFieldId"))
    ids.push(int64(plan2.titleFieldId, "titleFieldId"));
  if (Object.hasOwn(plan2, "titleFieldOptions")) {
    requireValue(plan2.titleFieldId, "BasicListTitleFieldRequired", "titleFieldOptions");
    const options = exact(plan2.titleFieldOptions, [], ["titleFieldDisplayName", "titleFieldPlaceholder", "titleFieldRequired"], "titleFieldOptions");
    for (const key2 of ["titleFieldDisplayName", "titleFieldPlaceholder"])
      if (Object.hasOwn(options, key2))
        requireValue(typeof options[key2] === "string", "InvalidTitleFieldOptions", key2);
    if (Object.hasOwn(options, "titleFieldRequired"))
      requireValue(typeof options.titleFieldRequired === "boolean", "InvalidTitleFieldOptions", "titleFieldRequired");
  }
  const names = /* @__PURE__ */ new Set(), internal = /* @__PURE__ */ new Set();
  for (const field of plan2.fields) {
    exact(field, ["fieldId", "displayName", "internalName", "type"], ["defaultValue", "isUnique", "rules", "generatedIds"], "field");
    ids.push(int64(field.fieldId));
    const name = ordinalIgnoreCaseKey(text(field.displayName, "displayName")), key2 = ordinalIgnoreCaseKey(text(field.internalName, "internalName"));
    if (plan2.titleFieldId || plan2.systemFieldMode)
      requireValue(name !== "TITLE" && key2 !== "TITLE", "DuplicateTitleField", "fields");
    text(field.type, "type");
    requireValue(!names.has(name) && !internal.has(key2), "InvalidListFields", "fields");
    names.add(name);
    internal.add(key2);
  }
  requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "plan");
  validateStandardListFieldOrder(plan2.fieldOrder, ["Title", ...plan2.fields.map((field) => trimBuilderWhitespace(field.internalName))]);
}
function basicListPlanHash(plan2) {
  checkPlan(plan2);
  return contentHash(asJson3(plan2));
}
function target(plan2, objectId = plan2.listId) {
  return { applicationId: plan2.applicationId, listId: plan2.listId, objectId, listType: 1 };
}
function basicListRootStep(plan2) {
  return { stepKey: rootKey, target: target(plan2), objectKind: "BasicList", operation: "Create", dependencyStepKeys: [] };
}
function readUnboundListFormDisplay(value) {
  if (value === void 0 || value === null)
    return {};
  requireValue(typeof value === "string", "IncompleteDisplayBaseline", "LayoutView");
  const display = object(JSON.parse(value), "LayoutView");
  requireValue(["add", "edit", "view"].every((key2) => !Object.hasOwn(display, key2)), "ListChildrenAlreadyInitialized", "LayoutView");
  return display;
}
function confirmed(step) {
  const a = currentAttempt(step), result = a.result, request = a.prepared?.request, receipt = result?.receipt;
  if (a.state !== "Succeeded" || result?.status !== "Succeeded" || result.actualStatus !== 0 || !a.fileAction || !request || receipt?.kind !== "McpList")
    return [];
  const kind = step.definition.objectKind === "BasicList" || step.definition.objectKind === "FormDisplay" ? "List" : step.definition.objectKind;
  const ids = request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts.map((f) => f.FieldID) : [requireListTarget(step.definition.target).objectId];
  return receipt.Kind === kind && receipt.ListId === requireListTarget(step.definition.target).listId && receipt.Deleted === false && (!receipt.DeletedIds || receipt.DeletedIds.length === 0) && same26(receipt.ObjectIds, ids) ? receipt.ObjectIds : [];
}
var ListCoordinator = class {
  store;
  advancing = false;
  plan;
  identity;
  constructor(store, identity2, plan2) {
    this.store = store;
    checkIdentity(identity2);
    requireValue(identity2.planHash === basicListPlanHash(plan2), "ListPlanBindingMismatch", "planHash");
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2), "ListCoordinatorOutsideScope", "identity");
    this.identity = deepFreeze(structuredClone(identity2));
    this.plan = deepFreeze(structuredClone(plan2));
  }
  start() {
    return this.store.createRun(this.identity, [basicListRootStep(this.plan)]);
  }
  confirmed(step) {
    const ids = confirmed(step), input2 = currentAttempt(step).prepared?.request?.candidate.input;
    if (!ids.length || !input2)
      return [];
    if (input2.objectKind === "BasicList" && !same26(input2.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, input2.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition))
      return [];
    if (step.definition.stepKey === "default-view" && input2.objectKind === "View" && (input2.definition.IsDefault !== true || input2.definition.Type !== 0))
      return [];
    if (input2.objectKind === "Fields") {
      if (!same26(input2.definition.Upserts.map((f) => f.FieldID), this.plan.fields.map((f) => f.fieldId)) || !input2.definition.Upserts.every((f, i) => f.ListID === this.plan.listId && f.Type === this.plan.fields[i].type && f.DisplayName === this.plan.fields[i].displayName && f.InternalName === this.plan.fields[i].internalName))
        return [];
      const context2 = input2.resources.filter((resource) => resource.relativePath === "defaults/datalist/field/fixed-read.json");
      if (context2.length || this.plan.fields.some((field) => ["defaultValue", "rules", "isUnique"].some((key2) => Object.hasOwn(field, key2)))) {
        if (context2.length !== 1)
          return [];
        const captured = object(JSON.parse(context2[0].content), "fields/context");
        if (!same26(captured.approved, this.approvedFields()))
          return [];
        const rebuilt = prepareFields({
          target: requireListTarget(step.definition.target),
          baseline: captured.baseline,
          additions: this.plan.fields.map((field, index) => confirmedFieldAddition(field, input2.definition.Upserts[index])),
          approved: this.approvedFields(),
          resources: input2.resources,
          ...typeof captured.currentTime === "string" ? { currentTime: captured.currentTime } : {},
          ...captured.timeZone === void 0 ? {} : { timeZone: asJson3(captured.timeZone) }
        }, captured.lookupSources);
        if (!same26(rebuilt.added, input2.definition.Upserts))
          return [];
      }
    }
    return ids;
  }
  async run() {
    const run = await this.store.loadRun(this.identity.runId);
    requireValue(same26(run.identity, this.identity), "ListPlanBindingMismatch", "identity");
    checkedRun(run);
    const keys2 = requiredKeys(this.plan);
    requireValue(run.steps.length === 1 || run.steps.length === keys2.length, "IncompleteListSteps", "steps");
    requireValue(same26(run.steps[0].definition, basicListRootStep(this.plan)), "ListPlanBindingMismatch", "root");
    const form = run.steps.find((step) => step.definition.stepKey === "default-form");
    for (const [i, step] of run.steps.entries()) {
      const j = [rootKey, ...childKeys, "notification"].indexOf(step.definition.stepKey);
      requireValue(step.definition.stepKey === keys2[i] && requireListTarget(step.definition.target).applicationId === this.plan.applicationId && requireListTarget(step.definition.target).listId === this.plan.listId && requireListTarget(step.definition.target).listType === 1, "ListPlanBindingMismatch", "steps");
      if (i)
        requireValue(same26(step.definition.dependencyStepKeys, [keys2[i - 1]]), "ListStepOrderMismatch", "dependencies");
      const expected = j === 2 || j === 3 ? form.definition.operation : modes[j];
      const mixedDefaults = j === 3 && ["Create", "Update"].includes(step.definition.operation);
      requireValue(step.definition.objectKind === kinds[j] && (step.definition.operation === expected || mixedDefaults) && (!(j === 2 || j === 3) || ["Create", "Update"].includes(step.definition.operation)), "ListStepOrderMismatch", "operation");
      if ([1, 4].includes(j))
        requireValue(requireListTarget(step.definition.target).objectId === this.plan.listId, "ListPlanBindingMismatch", "target");
      if (j === 5)
        requireValue(requireListTarget(step.definition.target).objectId === this.plan.notificationId, "ListPlanBindingMismatch", "notification");
      if (j === 2 || j === 3)
        requireValue(step.definition.identitySource && same26(step.definition.identitySource, form.definition.identitySource), "DefaultIdentitySourceMissing", "identitySource");
    }
    return run;
  }
  /** Host supplied necessary identity read. It neither verifies a save nor attests host authentication. */
  async attachDefaults(revision2, metadata2, missingViewId, missingFormId) {
    const newViewId = missingViewId === void 0 ? void 0 : int64(missingViewId, "missingViewId");
    const newFormId = missingFormId === void 0 ? void 0 : int64(missingFormId, "missingFormId");
    requireValue(newFormId === void 0 || newViewId === void 0, "DefaultRecoveryOutsideScope", "identities");
    const captured = structuredClone(asJson3(metadata2));
    const run = await this.run();
    requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, "ListNotReceiptConfirmed", rootKey);
    const response3 = object(parseMcpBody(captured), "metadata");
    requireValue(response3.Status === 0, "ListIdentityReadUnavailable", "Status");
    const data3 = object(response3.Data, "metadata.Data");
    requireValue(data3.ListId === this.plan.listId && data3.ListSetId === this.plan.applicationId && data3.Type === 1 && data3.ReadOnly === false, "ListIdentityReadMismatch", "metadata");
    const index = object(data3.ObjectIndex, "ObjectIndex");
    requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteObjectIndex", "Items");
    const items2 = index.Items.map((v) => object(v, "item"));
    const forms = items2.filter((v) => v.Kind === "Form");
    let formId = newFormId;
    if (formId !== void 0) {
      requireValue(Object.hasOwn(data3, "LayoutView"), "IncompleteDisplayBaseline", "LayoutView");
      readUnboundListFormDisplay(data3.LayoutView);
      requireValue(forms.length === 0 && !items2.some((item) => item.ObjectID === newFormId), "DefaultIdentityUnavailable", "ObjectIndex");
    } else {
      requireValue(typeof data3.LayoutView === "string", "IncompleteDisplayBaseline", "LayoutView");
      const display = object(JSON.parse(data3.LayoutView), "LayoutView");
      formId = int64(display.add, "add");
      requireValue(display.edit === formId && display.view === formId, "AmbiguousDefaultForm", "LayoutView");
      requireValue(forms.filter((item) => item.Type === 1 && item.ObjectID === formId).length === 1, "DefaultIdentityUnavailable", "ObjectIndex");
    }
    const layouts = items2.filter((v) => v.Kind === "View"), defaults = layouts.filter((v) => v.IsDefault === true);
    requireValue(newViewId === void 0 ? defaults.length === 1 && defaults[0].Type === 0 && (newFormId === void 0 || layouts.every((item) => typeof item.IsDefault === "boolean")) : layouts.length === 0 && !items2.some((item) => item.ObjectID === newViewId), "DefaultIdentityUnavailable", "ObjectIndex");
    const viewId = newViewId ?? int64(defaults[0].ObjectID), ids = [
      this.plan.listId,
      formId,
      viewId,
      ...this.plan.fields.map((f) => f.fieldId),
      ...this.plan.titleFieldId ? [this.plan.titleFieldId] : [],
      ...this.plan.notificationId ? [this.plan.notificationId] : []
    ];
    requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "defaults");
    return this.appendChildren(run, revision2, response3, formId, viewId, newFormId === void 0 ? "Update" : "Create", newViewId === void 0 ? "Update" : "Create");
  }
  /** Empty observed index permits planned child Create IDs; these IDs are not observed saved defaults. */
  async initializeChildren(revision2, metadata2, identities2) {
    asJson3({ metadata: metadata2, identities: identities2 });
    const captured = structuredClone({ metadata: metadata2, identities: identities2 });
    const selected2 = object(captured.identities, "identities");
    exact(selected2, ["formId", "viewId"], [], "identities");
    const formId = int64(selected2.formId, "formId"), viewId = int64(selected2.viewId, "viewId");
    const run = await this.run();
    requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, "ListNotReceiptConfirmed", rootKey);
    const response3 = object(parseMcpBody(captured.metadata), "metadata");
    requireValue(response3.Status === 0, "ListIdentityReadUnavailable", "Status");
    const data3 = object(response3.Data, "Data"), index = object(data3.ObjectIndex, "ObjectIndex");
    requireValue(data3.ListId === this.plan.listId && data3.ListSetId === this.plan.applicationId && data3.Type === 1 && data3.ReadOnly === false, "ListIdentityReadMismatch", "metadata");
    requireValue(Array.isArray(index.Items) && index.Items.length === 0 && (index.TotalCount === void 0 || index.TotalCount === 0), "ListChildrenAlreadyInitialized", "ObjectIndex");
    readUnboundListFormDisplay(data3.LayoutView);
    const ids = [
      this.plan.listId,
      formId,
      viewId,
      ...this.plan.fields.map((f) => f.fieldId),
      ...this.plan.titleFieldId ? [this.plan.titleFieldId] : [],
      ...this.plan.notificationId ? [this.plan.notificationId] : []
    ];
    requireValue(new Set(ids).size === ids.length, "DuplicateListIdentity", "identities");
    return this.appendChildren(run, revision2, response3, formId, viewId, "Create");
  }
  appendChildren(run, revision2, response3, formId, viewId, operation4, viewOperation = operation4) {
    const identitySource = { kind: "McpNecessaryIdentityRead", responseHash: contentHash(asJson3(response3)) };
    const definitions = [
      ...this.plan.fields.length ? [{ stepKey: "fields", target: target(this.plan), objectKind: "Fields", operation: "Create", dependencyStepKeys: [rootKey] }] : [],
      { stepKey: "default-form", target: target(this.plan, formId), objectKind: "Form", operation: operation4, dependencyStepKeys: [this.plan.fields.length ? "fields" : rootKey], identitySource },
      { stepKey: "default-view", target: target(this.plan, viewId), objectKind: "View", operation: viewOperation, dependencyStepKeys: ["default-form"], identitySource },
      { stepKey: "display", target: target(this.plan), objectKind: "FormDisplay", operation: "Update", dependencyStepKeys: ["default-view"] },
      ...this.plan.notificationId ? [{
        stepKey: "notification",
        target: target(this.plan, this.plan.notificationId),
        objectKind: "Notification",
        operation: "Create",
        dependencyStepKeys: ["display"]
      }] : []
    ];
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    if (run.steps.length > 1) {
      requireValue(same26(run.steps.slice(1).map((s) => s.definition), definitions), "DefaultIdentityChanged", "steps");
      return run;
    }
    return this.store.appendSteps(this.identity, revision2, definitions);
  }
  receipt(run) {
    const requiredStepKeys = requiredKeys(this.plan), missingStepKeys = requiredStepKeys.filter((k) => !run.steps.some((s) => s.definition.stepKey === k));
    const steps = run.steps.flatMap((s) => s.attempts.map((a2) => ({
      stepKey: s.definition.stepKey,
      attempt: a2.attempt,
      operationId: a2.operationId,
      state: a2.state,
      ...a2.fileAction ? { actionRef: a2.fileAction.actionRef } : {},
      ...a2.prepared?.request ? { requestHash: a2.prepared.request.requestHash } : {},
      ...a2.result ? { result: a2.result } : {},
      confirmedIds: a2 === currentAttempt(s) ? this.confirmed(s).map((id2) => int64(id2)) : []
    })));
    const unresolved2 = run.steps.find((s) => this.confirmed(s).length === 0), a = unresolved2 && currentAttempt(unresolved2);
    const status = run.cancelled ? "Cancelled" : !unresolved2 && missingStepKeys.length === 0 ? "Succeeded" : a?.state === "WaitingManual" || a?.state === "Submitting" || a?.state === "Succeeded" ? "Unknown" : a?.state === "Failed" ? "RepairRequired" : !unresolved2 ? "WaitingIdentity" : "Ready";
    return deepFreeze({
      runId: run.identity.runId,
      planRef: run.identity.planRef,
      planHash: run.identity.planHash,
      revision: run.revision,
      status,
      requiredStepKeys,
      missingStepKeys,
      steps,
      cancelled: run.cancelled,
      proof: status === "Succeeded" ? "WriteAcknowledged" : "Incomplete",
      ...status === "Ready" && unresolved2 ? { nextStepKey: unresolved2.definition.stepKey } : {}
    });
  }
  async summary() {
    return this.receipt(await this.run());
  }
  async resume(revision2) {
    await this.run();
    return this.receipt(await this.store.resume(this.identity, revision2));
  }
  /** At most one selected step; no automatic retry, polling, compensation or replacement storage pipeline. */
  async advance(handler) {
    requireValue(!this.advancing, "ListCoordinatorBusy", "advance");
    this.advancing = true;
    try {
      const run = await this.run(), receipt = this.receipt(run);
      requireValue(receipt.status === "Ready" && receipt.nextStepKey, "ListStepPaused", receipt.status);
      const step = run.steps.find((s) => s.definition.stepKey === receipt.nextStepKey);
      if (step.definition.objectKind === "BasicList" && isAtomicNativeConnection(this.identity))
        this.requireNativeCreate(currentAttempt(step).prepared?.request);
      const fields = ["Form", "View", "FormDisplay", "Notification"].includes(step.definition.objectKind) ? this.fieldContext(run) : void 0;
      await handler(deepFreeze(structuredClone(step.definition)), currentAttempt(step).attempt, fields);
      return await this.summary();
    } finally {
      this.advancing = false;
    }
  }
  async repair(revision2, stepKey, attempt) {
    const run = await this.run(), receipt = this.receipt(run), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(receipt.status === "RepairRequired" && step && run.steps.find((s) => this.confirmed(s).length === 0) === step, "ListRepairOutsideScope", stepKey);
    return this.receipt(await this.store.newAttempt(this.identity, revision2, stepKey, attempt));
  }
  /** Receipt-confirmed fields from this List's retained request; never reload metadata to supplement identity. */
  fieldContext(run) {
    if (this.plan.fields.length === 0)
      return deepFreeze({ listId: this.plan.listId, definitionProof: "HardValidatedFixedRequest", fields: [] });
    const step = run.steps.find((s) => s.definition.stepKey === "fields"), a = step && currentAttempt(step), input2 = a?.prepared?.request?.candidate.input;
    requireValue(step && this.confirmed(step).length === this.plan.fields.length && input2?.objectKind === "Fields", "FieldsNotReceiptConfirmed", "fields");
    return deepFreeze({ listId: this.plan.listId, definitionProof: "HardValidatedFixedRequest", fields: input2.definition.Upserts.map((field) => ({
      field,
      proof: "WriteAcknowledged",
      definitionProof: "HardValidatedFixedRequest",
      isFilterMapping: "unavailable",
      actionRef: a.fileAction.actionRef,
      runId: run.identity.runId
    })) });
  }
  async fields() {
    return this.fieldContext(await this.run());
  }
  approvedFields() {
    return deepFreeze(this.plan.fields.map(({ fieldId, generatedIds, ...intent }) => structuredClone(intent)));
  }
  formContext(run) {
    const step = run.steps.find((s) => s.definition.stepKey === "default-form");
    requireValue(step && this.confirmed(step).length === 1, "FormNotReceiptConfirmed", "default-form");
    const a = currentAttempt(step);
    return deepFreeze({
      formId: requireListTarget(step.definition.target).objectId,
      listId: this.plan.listId,
      stepKey: "default-form",
      attempt: a.attempt,
      actionRef: a.fileAction.actionRef,
      requestHash: a.prepared.request.requestHash,
      proof: "WriteAcknowledged"
    });
  }
  async form() {
    return this.formContext(await this.run());
  }
  /** Preparation selects only the next unresolved child. Restoration may inspect its original fixed attempt. */
  async childContext(revision2, stepKey, attempt, purpose = "Prepare") {
    const run = await this.run(), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    requireValue(step && stepKey !== rootKey && currentAttempt(step).attempt === attempt && ["Prepare", "Restore"].includes(purpose), "ListChildOutsideScope", stepKey);
    if (purpose === "Prepare")
      requireValue(!run.cancelled && this.receipt(run).nextStepKey === stepKey, "ListStepPaused", stepKey);
    requireValue(this.confirmed(run.steps[0]).length === 1 && step.definition.dependencyStepKeys.every((key2) => {
      const parent = run.steps.find((s) => s.definition.stepKey === key2);
      return parent && this.confirmed(parent).length > 0;
    }), "ListPrefixNotReceiptConfirmed", stepKey);
    return deepFreeze({
      runId: run.identity.runId,
      revision: revision2,
      stepKey,
      attempt,
      objectKind: step.definition.objectKind,
      operation: step.definition.operation,
      target: structuredClone(requireListTarget(step.definition.target)),
      ...stepKey !== "fields" ? { fields: this.fieldContext(run) } : {},
      ...stepKey === "display" ? { form: this.formContext(run) } : {},
      ...step.definition.identitySource ? { identitySource: structuredClone(step.definition.identitySource) } : {}
    });
  }
  async notificationScope() {
    requireValue(this.plan.notificationId, "NotificationOutsidePlan", "notification");
    const context2 = await this.fields();
    return deepFreeze({
      applicationId: this.plan.applicationId,
      listId: this.plan.listId,
      title: this.plan.title + " Notification",
      fieldIds: context2.fields.map((f) => f.field.FieldID),
      fieldActionRef: context2.fields[0]?.actionRef ?? currentAttempt((await this.run()).steps[0]).fileAction.actionRef,
      fieldRunId: this.identity.runId
    });
  }
  /** Never treat product initialization/local placeholders as a native safe Create contract. */
  requireNativeCreate(request) {
    requireValue(request, "BasicListSafetyUnconfirmed", native_basic_list_generated_default.safety.issueId);
    requireValue(this.plan.titleFieldId || this.plan.systemFieldMode === "ServerDefault", "BasicListTitleFieldRequired", "plan/titleFieldId");
    requireValue(request && request.binding.adapterBinding === basic_list_execution_generated_default.adapterBinding && request.binding.operation === "create" && request.candidate.input.objectKind === "BasicList" && same26(request.candidate.input.target, target(this.plan)) && same26(request.candidate.input.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, request.candidate.input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition) && same26(request.arguments, encodeBasicList(request.candidate.input.definition, target(this.plan))), "BasicListSafetyUnconfirmed", native_basic_list_generated_default.safety.issueId);
    validateFormWire(request.arguments, native_basic_list_generated_default.createOperation.InputSchema);
  }
  draft(resources) {
    const candidate3 = prepareBasicList(target(this.plan), this.plan.title, this.plan.description, resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
    requireValue(candidate3.input.objectKind === "BasicList", "InvalidBasicList", "candidate");
    const argumentsValue = encodeBasicList(candidate3.input.definition, requireListTarget(candidate3.input.target));
    validateFormWire(argumentsValue, native_basic_list_generated_default.createOperation.InputSchema);
    return deepFreeze({
      candidate: candidate3,
      arguments: argumentsValue,
      nativeExecution: "Blocked",
      issueId: native_basic_list_generated_default.safety.issueId,
      safety: native_basic_list_generated_default.safety,
      proof: "HardValidatedLocalDraft",
      automaticReadback: false,
      automaticReplay: false
    });
  }
};

// dist/runtime/workflow-resource-source.js
async function readCompleteWorkflowResources(catalog, allowedScopes, signal) {
  return readCompleteNativePhaseResources(catalog, allowedScopes, WORKFLOW_BUILDER_PHASES, signal);
}
async function readStandaloneApprovalWorkflowResources(catalog, allowedScopes, signal) {
  const [workflow, formula, expression] = await Promise.all([
    readCompleteWorkflowResources(catalog, allowedScopes, signal),
    readWorkflowFormulaResources(catalog, allowedScopes, signal),
    readCompleteWorkflowExpressionResources(catalog, signal)
  ]);
  const resources = /* @__PURE__ */ new Map();
  for (const source3 of [workflow, formula, expression]) {
    requireValue(same26(source3.release, workflow.release), "MixedResourceRelease", "workflow");
    for (const resource of source3.resources) {
      const previous = resources.get(resource.relativePath);
      requireValue(!previous || same26(previous, resource), "MixedResourceRelease", resource.relativePath);
      resources.set(resource.relativePath, resource);
    }
  }
  return deepFreeze({ ...workflow, resources: [...resources.values()] });
}
async function readCompleteWorkflowExpressionResources(catalog, signal) {
  return readCompleteNativePhaseResources(catalog, [], [{ agentType: "WorkflowExpressionAgent", paths: [] }], signal);
}
async function readCompleteNativePhaseResources(catalog, allowedScopes, phases2, signal) {
  requireValue(catalog instanceof LocalResourceCatalog, "VerifiedResourceCatalogRequired", "catalog");
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const { release, manifest } = authority, scopes = deepFreeze([...allowedScopes]);
  const unchanged = () => {
    signal?.throwIfAborted();
    requireValue(catalog.lock === release, "MixedResourceRelease", "catalog");
  };
  unchanged();
  const resolutions = [];
  for (const phase of phases2) {
    const resolution = await LocalResourceCatalog.prototype.resolveInstruction.call(catalog, phase.agentType, signal);
    unchanged();
    const declaration = manifest.agents.find((agent) => agent.agentType === phase.agentType);
    const file = manifest.files.find((file2) => file2.path === declaration?.path);
    requireValue(declaration && file && resolution.agentType === phase.agentType && resolution.binding?.source.relativePath === declaration.path && resolution.binding.source.contentHash === file.sha256 && same26(resolution.allowedScopes, declaration.allowedResourceScopes), "WorkflowAgentBindingMismatch", phase.agentType);
    const preloads = file.references.filter((reference2) => reference2.relation === "preload").map((reference2) => reference2.path);
    requireValue(same26(resolution.preloads.map((preload) => preload.relativePath).sort(), preloads.sort()), "WorkflowAgentBindingMismatch", phase.agentType + "/preloads");
    for (const preload of resolution.preloads)
      requireValue(manifest.files.some((file2) => file2.path === preload.relativePath && file2.sha256 === preload.contentHash), "WorkflowAgentBindingMismatch", preload.relativePath);
    resolutions.push(resolution);
  }
  for (const child3 of phases2.slice(1))
    requireValue(resolutions[0].binding.children.includes(child3.agentType), "WorkflowAgentBindingMismatch", child3.agentType);
  const pathsByPhase = phases2.map((phase, index) => {
    const agentScopes = normalizedScopes(resolutions[index].allowedScopes), callerScopes = normalizedScopes(scopes);
    return [...new Set(phase.paths.flatMap((path) => {
      const files = manifest.files.filter((file) => (file.path === path || file.path.startsWith(path + "/")) && catalogKind(file.path) && (!file.path.startsWith("schemas/") || file.path.endsWith(".json")));
      requireValue(files.length > 0, "MissingRequiredResource", path);
      for (const file of files) {
        requireValue(scopeAllows(file.path, agentScopes), "WorkflowAgentResourceScopeDenied", file.path);
        requireValue(scopeAllows(file.path, callerScopes), "ResourceScopeDenied", file.path);
      }
      return files.map((file) => file.path);
    }))];
  });
  const resources = /* @__PURE__ */ new Map(), builderBindings = [];
  const add = (resource) => {
    const previous = resources.get(resource.relativePath);
    requireValue(!previous || same26(previous, resource), "MixedResourceRelease", resource.relativePath);
    resources.set(resource.relativePath, resource);
  };
  for (const [index, phase] of phases2.entries()) {
    const resolution = resolutions[index], snapshot = await LocalResourceCatalog.prototype.resolveBuilderSnapshot.call(catalog, phase.agentType, signal);
    unchanged();
    requireValue(snapshot.agentType === phase.agentType, "WorkflowAgentBindingMismatch", phase.agentType);
    sha256(snapshot.snapshotId);
    const snapshotResources = snapshot.resources.map((document) => ({
      relativePath: document.relativePath,
      kind: document.kind,
      content: document.content,
      contentHash: document.contentHash
    }));
    validateResourceContents(snapshotResources);
    for (const document of snapshotResources) {
      const file = manifest.files.find((file2) => file2.path === document.relativePath);
      requireValue(file && (file.sha256 === document.contentHash || file.sha256 === contentDigest("\uFEFF" + document.content)), "WorkflowAgentSnapshotMismatch", document.relativePath);
    }
    requireValue(snapshot.snapshotId === contentDigest(snapshotResources.map((document) => document.relativePath + "|" + document.contentHash).join("\n")), "WorkflowAgentSnapshotMismatch", phase.agentType);
    const resultSchema = manifest.agents.find((agent) => agent.agentType === phase.agentType)?.modelSchemas.find((schema) => schema.role === "result");
    const paths = /* @__PURE__ */ new Set([...resolution.preloads.map((preload) => preload.relativePath), ...resultSchema ? [resultSchema.sourcePath] : []]);
    for (const path of paths) {
      const document = snapshot.resources.find((resource) => resource.relativePath === path);
      requireValue(document, "MissingFixedResource", path);
      add({ relativePath: document.relativePath, kind: document.kind, content: document.content, contentHash: document.contentHash });
    }
    builderBindings.push({
      agentType: phase.agentType,
      sourcePath: resolution.binding.source.relativePath,
      sourceHash: sha256(resolution.binding.source.contentHash),
      snapshotId: sha256(snapshot.snapshotId),
      allowedScopes: resolution.allowedScopes
    });
    for (const path of pathsByPhase[index]) {
      const { relativePath, kind, contentHash: contentHash2, content } = await authority.read(path, resolution.allowedScopes, signal);
      add({ relativePath, kind, contentHash: contentHash2, content });
    }
    unchanged();
  }
  const result = [...resources.values()].sort((a, b) => a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0);
  validateResourceContents(result);
  unchanged();
  return deepFreeze({ release, resources: result, builderBindings });
}
function readWorkflowFormulaResources(catalog, allowedScopes, signal) {
  return readCompleteNativePhaseResources(catalog, allowedScopes, [{ agentType: "WorkflowFormulaAgent", paths: ["schemas/workflow/function"] }], signal);
}

// dist/runtime/list-current-resources.js
var FILTER_OUTPUT_SCHEMA_PATH = "schemas/data-filter/schema.json";
async function readListFieldFormulaResources(source3, signal) {
  const catalog = new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: source3.ref.release });
  const formula = await catalog.resolveInstruction("WorkflowFormulaAgent", signal);
  return (await readWorkflowFormulaResources(catalog, formula.allowedScopes, signal)).resources;
}
async function listCurrentResources(source3, snapshot, signal) {
  const [authority, instruction] = await Promise.all([
    openCurrentResourceAuthority(new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: snapshot.ref.release }), signal),
    snapshot.resolveInstruction(signal)
  ]);
  async function read3(path, scopes, readSignal = signal) {
    const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, scopes, readSignal);
    requireValue(kind === "Schema" || kind === "Sample", "UnsupportedResourceKind", path);
    return { relativePath, content, contentHash: contentHash2, kind };
  }
  return {
    manifest: authority.manifest,
    get: (path, readSignal) => read3(path, instruction.allowedScopes, readSignal),
    fieldTimeZones: async (readSignal = signal) => {
      const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(datePickerTimeZoneResource, ["timezone"], readSignal);
      requireValue(kind === "Timezone", "UnsupportedResourceKind", relativePath);
      return { relativePath, content, contentHash: contentHash2, kind };
    },
    filterSchema: (readSignal) => {
      requireValue(snapshot.ref.agentType === "FilterPlanningAgent", "SnapshotAgentMismatch", FILTER_OUTPUT_SCHEMA_PATH);
      return read3(FILTER_OUTPUT_SCHEMA_PATH, ["data-filter"], readSignal);
    },
    sectionSample: (readSignal) => {
      const publicForm = snapshot.ref.agentType === "PublicFormFormAgent";
      requireValue(publicForm || snapshot.ref.agentType === "ListFormAgent", "SnapshotAgentMismatch", "sectionSample");
      return read3(publicForm ? PUBLIC_FORM_SECTION_SAMPLE : LIST_FORM_SECTION_SAMPLE, ["dashboard/layout"], readSignal);
    },
    publicFormGridSectionSample: (readSignal) => {
      requireValue(snapshot.ref.agentType === "PublicFormFormAgent", "SnapshotAgentMismatch", "publicFormGridSectionSample");
      return read3(LIST_FORM_SECTION_SAMPLE, ["dashboard/layout"], readSignal);
    }
  };
}

// dist/runtime/native-view.js
var NATIVE_VIEW_CONTRACT = deepFreeze(native_view_generated_default);
var nativeViewTools = { ...native_view_generated_default.tools, ...nativeViewReadTools };
var listColumnsContextPath = "defaults/datalist/view/fixed-list-columns.json";
var layoutUpdateContextPath = "defaults/datalist/view/fixed-layout-update.json";
var layoutCreateContextPath = "defaults/datalist/view/fixed-layout-create.json";
var filterUpdateContextPath = "defaults/datalist/view/fixed-filter-update.json";
var isDefaultListViewCreate = (step) => step.stepKey === "default-view" && step.objectKind === "View" && step.operation === "Create" && step.identitySource?.kind === "McpNecessaryIdentityRead" && step.target.listType === 1;
async function currentViewSources(sources) {
  requireValue(sources.length > 0 && sources.every((source3) => same26(source3.ref.release, sources[0].ref.release)), "SnapshotBindingMismatch", "sources");
  const restored = await Promise.all(sources.map(async (source3) => {
    const snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const current = await listCurrentResources(source3, snapshot);
    return { snapshot, current };
  }));
  return { snapshots: restored.map((entry) => entry.snapshot), currentResources: new Map(restored.map((entry) => [entry.snapshot.ref.snapshotHash, entry.current])) };
}
var NativeViewAdapter = class {
  identity;
  operation;
  logger;
  trustedNativeDateHostService;
  binding;
  constructor(identity2, operation4, logger, trustedNativeDateHostService) {
    this.identity = identity2;
    this.operation = operation4;
    this.logger = logger;
    this.trustedNativeDateHostService = trustedNativeDateHostService;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2) && ["create", "update"].includes(operation4), "AdapterBindingMismatch", "native");
    this.identity = deepFreeze(structuredClone(identity2));
    this.binding = deepFreeze({
      environment: identity2.environment,
      host: identity2.host,
      objectId: "list.view",
      operation: operation4,
      toolName: "appbuilder_list_object_write",
      contractHash: sha256(identity2.environment === "production" ? productionListObjectWriteHash : native_view_generated_default.tools.appbuilder_list_object_write.declarationHash),
      adapterBinding: native_view_generated_default.adapterBinding
    });
  }
  capabilities() {
    return {
      execution: "native-host-handoff",
      authentication: "host-managed",
      authorization: "human-instruction-at-host",
      statusSuccess: 0,
      unclassifiedStatus: "Unknown",
      descriptorProvenance: native_view_generated_default.descriptorProvenance,
      cancellation: "stop-current-task",
      rollback: false,
      remoteCancel: false,
      automaticReplay: false,
      automaticReadback: false,
      serverNoWrite: false,
      Conflict: false,
      liveExecution: "host-observed-only"
    };
  }
  route(action, name, args) {
    return deepFreeze({
      action,
      toolName: name,
      registeredToolName: registeredTool(name),
      declarationHash: this.toolHash(name),
      arguments: asJson3(args)
    });
  }
  toolHash(name) {
    return this.identity.environment === "production" ? productionViewToolHashes[name] : nativeViewTools[name].declarationHash;
  }
  async readHandoff(store, revision2, stepKey, attempt, sources, completeLayout = false) {
    return this.viewReadHandoff(store, revision2, stepKey, attempt, sources, completeLayout, completeLayout);
  }
  /** Complete Filter Update needs its original two snapshots and own body, without a neighboring layout read. */
  async readFilterHandoff(store, revision2, stepKey, attempt, sources) {
    requireValue(this.operation === "update", "ViewModeUnsupported", "readFilterHandoff");
    return this.viewReadHandoff(store, revision2, stepKey, attempt, sources, true, false);
  }
  async viewReadHandoff(store, revision2, stepKey, attempt, sources, complete, layoutIndex) {
    const create = this.operation === "create", name = create ? "appbuilder_list_contract" : "appbuilder_list_object_get";
    const binding = { ...this.binding, operation: create ? "create" : "read", toolName: name, contractHash: sha256(this.toolHash(name)) };
    const read3 = complete ? store.readCompleteViewHandoff : create ? store.readCreateHandoff : store.readHandoff;
    const handoff2 = await read3.call(store, this.identity, revision2, stepKey, attempt, binding, connectionOf(this.identity), sources);
    const calls = [
      this.route(handoff2.action, "appbuilder_list_contract", { target: "View", mode: create ? "Create" : "Update" }),
      this.route(handoff2.action, "appbuilder_list_metadata_get", { applicationId: requireListTarget(handoff2.action.target).applicationId, listId: requireListTarget(handoff2.action.target).listId })
    ];
    if (!create)
      calls.push(this.route(handoff2.action, "appbuilder_list_object_get", handoff2.payload));
    if (layoutIndex)
      calls.push(this.route(handoff2.action, "appbuilder_list_objects_list", { applicationId: requireListTarget(handoff2.action.target).applicationId, listId: requireListTarget(handoff2.action.target).listId }));
    return { ...handoff2, calls, dispatch: "native-host-read-only" };
  }
  async decodeReads(store, revision2, reads) {
    return (await this.decodeReadsForStep(store, revision2, reads)).context;
  }
  async decodeReadsForStep(store, revision2, reads) {
    exact(reads, ["action", "contract", "metadata"], ["view", "objects", "views"], "nativeReads");
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === reads.action.stepKey);
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && !run.cancelled && step && currentAttempt(step).state === "Pending" && same26(currentAttempt(step).readAction, reads.action) && reads.action.binding.adapterBinding === native_view_generated_default.adapterBinding && reads.action.binding.operation === (this.operation === "create" ? "create" : "read"), "ReadPreparationBindingMismatch", "reads.action");
    const contract3 = parseMcpBody(reads.contract);
    requireListOperation(contract3, "View", this.operation === "create" ? "Create" : "Update");
    const metadata2 = this.metadata(reads.metadata, requireListTarget(reads.action.target));
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    if (this.operation === "create")
      requireValue(reads.view === void 0, "UnexpectedObjectBody", "Create.view");
    const fields = { listId: requireListTarget(reads.action.target).listId, values: viewCreateFields(metadata2) }, owner = metadata2.owner;
    let layoutContext;
    let layoutUpdateBaseline;
    if (this.operation === "create" && reads.views !== void 0) {
      const target2 = requireListTarget(reads.action.target);
      layoutContext = this.observedLayoutContext(reads, target2, this.neighborViews(reads, target2));
    } else if (this.operation === "update" && reads.views !== void 0) {
      const target2 = requireListTarget(reads.action.target), full = this.completeLayoutReads(reads, target2);
      const baseline = full.decoded.definition;
      layoutContext = full.context;
      layoutUpdateBaseline = { target: target2, baseline, baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(baseline)) }, context: full.context };
    } else if (reads.objects) {
      const body = object(parseMcpBody(reads.objects), "objects");
      requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "objects");
      const index = object(body.Data, "objects.Data");
      requireValue(Array.isArray(index.Items), "IncompleteViewIndex", "objects.Items");
      layoutContext = {
        fields: this.layoutFields(metadata2),
        layouts: [],
        viewIndex: index.Items.filter((v) => object(v, "object").Kind === "View").map((v) => {
          const entry = object(v, "View");
          requireValue(typeof entry.ObjectID === "string" && (entry.Url == null || typeof entry.Url === "string"), "IncompleteViewIndex", "View");
          return { LayoutID: entry.ObjectID, ...entry.Url === void 0 ? {} : { Url: entry.Url } };
        })
      };
    }
    const context2 = {
      action: reads.action,
      owner,
      metadata: metadata2,
      fields,
      ...layoutContext === void 0 ? {} : { layoutContext },
      ...layoutUpdateBaseline === void 0 ? {} : { layoutUpdateBaseline },
      metadataEvidence: { source: "McpRead", complete: true, contentHash: viewCreateMetadataHash({
        owner,
        fields,
        ...layoutContext === void 0 ? {} : { layout: { type: 0, settings: {}, context: layoutContext } }
      }) },
      readActionHash: contentHash(asJson3(reads.action))
    };
    return { step: step.definition, context: context2 };
  }
  metadata(response3, target2) {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "metadata");
    requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "metadata.Status/Data");
    return target2.listType === 16 ? decodeUatLayoutMetadataRead(body.Data, { ...target2, listType: 16 }) : decodeUatMetadataReadV2(body.Data, target2);
  }
  /** Also used for the independent, explicitly requested new-object read; does not alter a save result. */
  decodeView(response3, target2) {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "view");
    requireValue(body.Status === 0 && body.Data !== null, "ReadUnavailable", "view.Status/Data");
    const data3 = object(body.Data, "Data");
    for (const key2 of Object.keys(data3))
      requireValue(key2 === "Layout" || ["Notification", "WorkflowBundle", "PublicForm"].includes(key2) && data3[key2] === null, "UnexpectedObjectBody", key2);
    return decodeUatView(data3.Layout, target2);
  }
  async prepareCreate(store, revision2, stepKey, attempt, input2, reads, sources) {
    requireValue(this.operation === "create", "ViewModeUnsupported", "prepareCreate");
    const { step, context: context2 } = await this.decodeReadsForStep(store, revision2, reads);
    requireValue(!isDefaultListViewCreate(step), "DefaultListViewRequiresCompleteCreate", "viewInput");
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(context2.action.target)) && same26(input2.owner, context2.owner) && same26(input2.fields, context2.fields) && same26(input2.metadataEvidence, context2.metadataEvidence) && same26(input2.layout?.context ?? null, context2.layoutContext ?? null) && input2.readActionHash === context2.readActionHash, "UntrustedCreateMetadata", "input");
    const { currentResources, snapshots } = await currentViewSources(sources);
    const layout = nativeLayoutResources(input2.layout?.type ?? 0);
    await Promise.all(snapshots.map((snapshot) => {
      const current = currentResources.get(snapshot.ref.snapshotHash);
      return snapshot.ref.agentType === "FilterPlanningAgent" ? current.filterSchema() : current.get(layout.schema);
    }));
    return store.prepareCreate(this.identity, revision2, stepKey, attempt, {
      input: input2,
      binding: this.binding,
      snapshots: sources,
      encode: (view) => fixPreparedViewCreate(view, input2, this.binding, reads.action.snapshots.map((s) => s.snapshotHash), VIEW_CREATE_REVISION_20261106_RULES_HASH)
    });
  }
  /** Complete Create uses the original preparer and durable request chain with all observed neighbors retained. */
  async prepareLayoutCreate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, standardListPlan) {
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue, ...standardListPlan === void 0 ? {} : { standardListPlan } });
    const input2 = deepFreeze(structuredClone(inputValue2)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    standardListPlan = deepFreeze(structuredClone(standardListPlan));
    requireValue(this.operation === "create" && input2.layout && Array.isArray(reads.views), "IncompleteLayoutContext", "Create.reads");
    const { step, context: context2 } = await this.decodeReadsForStep(store, revision2, reads);
    if (isDefaultListViewCreate(step))
      this.checkDefaultListCreate(input2, context2.layoutContext);
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.owner, context2.owner) && same26(input2.fields, context2.fields) && same26(input2.metadataEvidence, context2.metadataEvidence) && same26(input2.layout.context, context2.layoutContext) && input2.readActionHash === context2.readActionHash && same26(reads.action.snapshots, sources.map((source3) => source3.ref)), "UntrustedCreateMetadata", "input");
    const { snapshots, currentResources } = await currentViewSources(sources);
    const views = snapshots.filter((snapshot) => snapshot.ref.agentType === "ListLayoutAgent"), filters = snapshots.filter((snapshot) => snapshot.ref.agentType === "FilterPlanningAgent"), lists = snapshots.filter((snapshot) => snapshot.ref.agentType === "ListAgent");
    requireValue(views.length === 1 && filters.length === 1 && lists.length === (input2.target.listType === 16 ? 1 : 0) && snapshots.length === (input2.target.listType === 16 ? 3 : 2), "SnapshotBindingMismatch", "sources");
    const prepared2 = await new ViewCreatePreparer({
      viewSnapshot: views[0],
      filterSnapshot: filters[0],
      currentResources,
      ...lists[0] ? { listSnapshot: lists[0] } : {},
      ...await this.captureDateOptions(),
      context: { requestId: reads.action.operationId, traceId: this.identity.runId },
      ...this.logger ? { logger: this.logger } : {}
    }, UAT_VIEW_REVISION_20261106.snapshotHash).prepareCreate(input2);
    requireValue(standardListPlan === void 0 || isDefaultListViewCreate(step), "ListChildOutsideScope", stepKey);
    if (standardListPlan !== void 0) {
      const definition = object(prepared2.prepared.candidate.input.definition, "View");
      requireValue(object(definition.Ext1, "View.Ext1").Url === STANDARD_LIST_DEFAULT_VIEW_URL, "StandardListDefaultViewUrlUnavailable", "View.Ext1.Url");
    }
    const request = this.layoutCreateRequest(input2, reads, prepared2.prepared, standardListPlan);
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
  }
  layoutCreateRequest(input2, reads, prepared2, standardListPlan) {
    const original = fixPreparedViewCreate(prepared2, input2, this.binding, reads.action.snapshots.map((source3) => source3.snapshotHash), VIEW_CREATE_REVISION_20261106_RULES_HASH);
    validateFormWire(original.arguments, native_form_generated_default.formOperation.InputSchema);
    if (standardListPlan !== void 0) {
      requireValue(this.identity.planHash === basicListPlanHash(standardListPlan), "ListPlanBindingMismatch", "planHash");
      const metadata2 = object(parseMcpBody(reads.metadata), "metadata");
      const fields = resolveStandardListDefaultFields(planStandardListDefaults(standardListPlan), decodeUatMetadataReadV2(metadata2.Data, input2.target));
      assertStandardListDefaultRequest(fields, input2.target, "View", original.arguments);
    }
    const content = JSON.stringify({ input: input2, reads, prepared: prepared2, ...standardListPlan === void 0 ? {} : { standardListPlan } }), candidate3 = { ...original.candidate, input: {
      ...original.candidate.input,
      resources: [...original.candidate.input.resources, { relativePath: layoutCreateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }]
    } };
    return fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: original.arguments,
      resourceSnapshotHash: original.resourceSnapshotHash,
      validation: { ...original.validation, candidateHash: contentHash(asJson3(candidate3)) }
    });
  }
  checkDefaultListCreate(input2, observed) {
    requireValue(input2.isDefault === true && input2.layout?.type === 0 && observed, "DefaultListViewRequiresCompleteCreate", "viewInput");
    requireValue(observed.layouts.every((layout) => layout.IsDefault === false), "DefaultListViewAlreadyExists", "views");
  }
  async captureDateOptions() {
    if (!this.trustedNativeDateHostService)
      return {};
    return { nativeDateContext: await captureNativeDateContext(this.trustedNativeDateHostService, this.identity), nativeDateContextIdentity: this.identity };
  }
  filterUpdateRequest(input2, reads, prepared2) {
    requireValue(reads.view, "IncompleteLayoutContext", "view");
    const decoded = this.decodeView(reads.view, input2.target), original = fixPreparedViewUpdate(prepared2, decoded, this.binding);
    const content = JSON.stringify({ input: input2, reads, prepared: prepared2 }), candidate3 = { ...original.candidate, input: {
      ...original.candidate.input,
      resources: [...original.candidate.input.resources, { relativePath: filterUpdateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }]
    } };
    return fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: original.arguments,
      resourceSnapshotHash: original.resourceSnapshotHash,
      validation: { ...original.validation, candidateHash: contentHash(asJson3(candidate3)) }
    });
  }
  async prepareUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    return this.prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, this.trustedNativeDateHostService !== void 0);
  }
  async prepareFilterUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    return this.prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, true);
  }
  async prepareNativeUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue, complete) {
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue });
    const input2 = deepFreeze(structuredClone(inputValue2)), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    requireValue(this.operation === "update" && reads.view, "ViewModeUnsupported", "prepareUpdate");
    const context2 = await this.decodeReads(store, revision2, reads), decoded = this.decodeView(reads.view, requireListTarget(reads.action.target));
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.baseline, decoded.definition) && same26(input2.fields, { listId: input2.target.listId, values: context2.metadata.updateFields }) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) }) && same26(reads.action.snapshots, sources.map((source3) => source3.ref)), "UntrustedViewBaseline", "input");
    const { snapshots, currentResources } = await currentViewSources(sources);
    if (complete) {
      const views = snapshots.filter((snapshot) => snapshot.ref.agentType === "ListLayoutAgent"), filters = snapshots.filter((snapshot) => snapshot.ref.agentType === "FilterPlanningAgent");
      requireValue(views.length === 1 && filters.length === 1 && snapshots.length === 2, "SnapshotBindingMismatch", "sources");
      const result = await new ViewPreparer({
        viewSnapshot: views[0],
        filterSnapshot: filters[0],
        currentResources,
        context: { requestId: reads.action.operationId, traceId: this.identity.runId },
        ...await this.captureDateOptions(),
        ...this.logger ? { logger: this.logger } : {}
      }).prepareFilterUpdate(input2, text(object(decoded.wire, "baseline").LayoutView, "LayoutView"));
      return store.prepareRequest(this.identity, revision2, stepKey, attempt, this.filterUpdateRequest(input2, reads, result.prepared), sources);
    }
    await Promise.all(snapshots.map((snapshot) => {
      const current = currentResources.get(snapshot.ref.snapshotHash);
      return snapshot.ref.agentType === "FilterPlanningAgent" ? current.filterSchema() : current.get(nativeLayoutResources(input2.baseline.Type).schema);
    }));
    return store.prepareView(this.identity, revision2, stepKey, attempt, {
      input: input2,
      binding: this.binding,
      snapshots: sources,
      encode: (view) => fixPreparedViewUpdate(view, decoded, this.binding)
    });
  }
  /** Follow the observed same-list index once to collect necessary neighboring view definitions. */
  async layoutNeighborReadHandoff(store, revision2, reads) {
    const fixed = deepFreeze(structuredClone(reads)), context2 = await this.decodeReads(store, revision2, fixed);
    requireValue(context2.layoutContext, "IncompleteLayoutContext", "reads");
    if (this.operation === "update") {
      requireValue(fixed.view, "IncompleteLayoutContext", "view");
      this.decodeView(fixed.view, requireListTarget(fixed.action.target));
    }
    const target2 = requireListTarget(fixed.action.target), ids = context2.layoutContext.viewIndex.map((view) => view.LayoutID);
    requireValue(new Set(ids).size === ids.length && ids.includes(target2.objectId) === (this.operation === "update"), "IncompleteViewIndex", "objects");
    return { action: fixed.action, calls: ids.filter((id2) => this.operation === "create" || id2 !== target2.objectId).map((objectId) => this.route(fixed.action, "appbuilder_list_object_get", { applicationId: target2.applicationId, listId: target2.listId, kind: "View", objectId })), dispatch: "native-host-read-only" };
  }
  observedLayoutContext(reads, target2, layouts) {
    requireValue(reads.objects, "IncompleteLayoutContext", "objects");
    requireListOperation(parseMcpBody(reads.contract), "View", this.operation === "create" ? "Create" : "Update");
    const metadata2 = this.metadata(reads.metadata, target2);
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    const body = object(parseMcpBody(reads.objects), "objects");
    requireValue(body.Status === 0, "ReadUnavailable", "objects");
    const index = object(body.Data, "objects.Data");
    requireValue(Array.isArray(index.Items), "IncompleteViewIndex", "Items");
    const context2 = decodeUatLayoutContext(target2, metadata2.definitions, index, layouts);
    if (this.operation === "create")
      requireValue(!context2.viewIndex.some((view) => view.LayoutID === target2.objectId), "IncompleteViewIndex", "Create.objectId");
    return context2;
  }
  neighborViews(reads, target2) {
    requireValue(reads.views === void 0 || Array.isArray(reads.views), "IncompleteLayoutContext", "views");
    return (reads.views ?? []).map((response3) => {
      const layout = object(object(parseMcpBody(response3), "view").Data, "Data").Layout;
      const objectId = text(object(layout, "Layout").LayoutID, "LayoutID");
      return this.decodeView(response3, { ...target2, objectId });
    });
  }
  completeLayoutReads(reads, target2) {
    requireValue(reads.view && this.operation === "update", "IncompleteLayoutContext", "reads");
    const decoded = this.decodeView(reads.view, target2);
    return { decoded, context: this.observedLayoutContext(reads, target2, [decoded, ...this.neighborViews(reads, target2)]) };
  }
  layoutFields(metadata2) {
    return metadata2.definitions.map(({ Definition: field }, index) => ({
      FieldID: field.FieldID,
      FieldName: text(field.FieldName, "FieldName"),
      InternalName: text(field.InternalName, "InternalName"),
      DisplayName: text(field.DisplayName, "DisplayName"),
      Type: text(field.Type, "Type"),
      Rules: metadata2.updateFields[index].rules,
      IsSystem: field.IsSystem === true
    }));
  }
  async prepareLayoutUpdate(store, revision2, stepKey, attempt, inputValue2, readsValue, sourcesValue) {
    asJson3({ inputValue: inputValue2, readsValue, sourcesValue });
    const supplied = structuredClone(inputValue2), reads = deepFreeze(structuredClone(readsValue)), sources = deepFreeze(structuredClone(sourcesValue));
    const context2 = await this.decodeReads(store, revision2, reads);
    const target2 = requireListTarget(reads.action.target);
    const full = context2.layoutUpdateBaseline && reads.view ? { decoded: this.decodeView(reads.view, target2), context: context2.layoutUpdateBaseline.context } : this.completeLayoutReads(reads, target2);
    let input2;
    if ("title" in supplied) {
      exact(supplied, ["title"], [], "viewLayoutUpdateInput");
      requireValue(context2.layoutUpdateBaseline, "IncompleteLayoutContext", "views");
      input2 = { ...context2.layoutUpdateBaseline, change: { kind: "Settings", settings: {}, title: text(supplied.title, "title") } };
    } else
      input2 = deepFreeze(supplied);
    requireValue(reads.action.stepKey === stepKey && reads.action.attempt === attempt && same26(input2.target, requireListTarget(reads.action.target)) && same26(input2.baseline, full.decoded.definition) && same26(input2.context, full.context) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(full.decoded.definition)) }) && same26(reads.action.snapshots, sources.map((source3) => source3.ref)), "UntrustedViewBaseline", "input");
    const selected2 = sources.filter((source3) => source3.ref.agentType === "ListLayoutAgent");
    requireValue(selected2.length === 1, "SnapshotBindingMismatch", "sources");
    const { snapshots, currentResources } = await currentViewSources(selected2);
    const prepared2 = await new ViewPreparer({
      viewSnapshot: snapshots[0],
      currentResources,
      context: { requestId: reads.action.operationId, traceId: this.identity.runId },
      ...this.logger ? { logger: this.logger } : {}
    }).prepareLayoutUpdate(input2);
    const content = JSON.stringify({ input: input2, reads });
    const candidate3 = { ...prepared2.candidate, input: { ...prepared2.candidate.input, resources: [
      ...prepared2.resources,
      { relativePath: layoutUpdateContextPath, content, contentHash: resourceDigest(content), kind: "Default" }
    ] } };
    const args = { applicationId: input2.target.applicationId, listId: input2.target.listId, kind: "View", input: {
      Mode: "Update",
      ObjectId: input2.target.objectId,
      Definition: { Layout: encodeUatViewLayoutUpdate(full.decoded, candidate3.input.definition) }
    } };
    if ("title" in supplied)
      requireValue(same26(args.input.Definition.Layout, { ...object(full.decoded.wire, "Layout"), Title: supplied.title }), "UnexpectedViewRenameChange", "Layout");
    validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    const request = fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map((source3) => source3.ref.snapshotHash))),
      validation: {
        candidateHash: contentHash(asJson3(candidate3)),
        encodedArgumentsHash: contentHash(asJson3(args)),
        schemaHash: contentHash(asJson3(native_form_generated_default.formOperation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: candidate3.input.changedPaths
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
  }
  listReads(reads, target2) {
    exact(reads, ["contract", "metadata", "view"], [], "reads");
    requireListOperation(parseMcpBody(reads.contract), "View", "Update");
    const metadata2 = this.metadata(reads.metadata, target2);
    requireValue(!metadata2.readOnly, "ReadOnlyViewDefinition", "metadata");
    const decoded = this.decodeView(reads.view, target2);
    requireValue(decoded.definition.IsDefault === true, "ListViewOutsideScope", "IsDefault");
    return decoded;
  }
  async bindListReads(store, revision2, stepKey, attempt, reads, sources, plan2) {
    asJson3({ reads, sources, plan: plan2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, plan: plan2 }));
    const child3 = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision2, stepKey, attempt);
    requireValue(this.operation === "update" && child3.objectKind === "View", "ListChildOutsideScope", stepKey);
    this.listReads(fixed.reads, child3.target);
    return store.bindDefaultViewReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async prepareListColumns(store, revision2, stepKey, attempt, reads, sources, input2, plan2) {
    asJson3({ reads, sources, input: input2, plan: plan2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, input: input2, plan: plan2 }));
    const child3 = await new ListCoordinator(store, this.identity, fixed.plan).childContext(revision2, stepKey, attempt);
    requireValue(this.operation === "update" && child3.objectKind === "View", "ListChildOutsideScope", stepKey);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
    requireValue(run.revision === revision2 && action && same26(action.snapshots, fixed.sources.map((s) => s.ref)) && fixed.sources.length === 1, "ReadPreparationBindingMismatch", "reads");
    const decoded = this.listReads(fixed.reads, child3.target), built = prepareListViewColumns(child3.target, decoded.definition, child3.fields, fixed.input, []);
    const context2 = JSON.stringify({ plan: fixed.plan, input: fixed.input, baselineWire: decoded.wire });
    const candidate3 = {
      ...built,
      baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) },
      input: { ...built.input, resources: [{ relativePath: listColumnsContextPath, content: context2, contentHash: resourceDigest(context2), kind: "Default" }] }
    };
    const args = {
      applicationId: child3.target.applicationId,
      listId: child3.target.listId,
      kind: "View",
      input: { Mode: "Update", ObjectId: child3.target.objectId, Definition: { Layout: encodeUatViewColumns(decoded, built.input.definition) } }
    };
    validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    const request = fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(fixed.sources.map((s) => s.ref.snapshotHash))),
      validation: {
        candidateHash: contentHash(asJson3(candidate3)),
        encodedArgumentsHash: contentHash(asJson3(args)),
        schemaHash: contentHash(asJson3(native_form_generated_default.formOperation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: ["/LayoutView/layout"]
      }
    });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, fixed.sources);
  }
  async fixed(store, revision2, stepKey, attempt, checkRevision = true) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), current = step && currentAttempt(step);
    requireValue(same26(run.identity, this.identity) && (!checkRevision || run.revision === revision2) && current?.attempt === attempt && current.prepared?.request, "MissingFixedRequest", "request");
    const request = current.prepared.request;
    const createContexts = request.candidate.input.resources.filter((resource) => resource.relativePath === layoutCreateContextPath);
    const layoutContexts = request.candidate.input.resources.filter((resource) => resource.relativePath === layoutUpdateContextPath);
    const filterContexts = request.candidate.input.resources.filter((resource) => resource.relativePath === filterUpdateContextPath);
    const defaultListCreate = isDefaultListViewCreate(step.definition);
    if (defaultListCreate)
      requireValue(current.prepared.kind === "FixedRequest" && createContexts.length === 1, "DefaultListViewRequiresCompleteCreate", "request");
    if (current.prepared.kind === "FixedRequest" && createContexts.length) {
      requireValue(this.operation === "create" && createContexts.length === 1 && layoutContexts.length === 0 && filterContexts.length === 0, "AdapterBindingMismatch", "layoutCreate");
      const captured = exact(JSON.parse(createContexts[0].content), ["input", "reads", "prepared"], ["standardListPlan"], "context");
      const input2 = captured.input, reads = captured.reads, prepared2 = captured.prepared;
      requireValue(same26(reads.action, current.readAction) && same26(reads.action.snapshots, current.prepared.snapshots.map((snapshot) => snapshot.ref)) && Array.isArray(reads.views) && reads.view === void 0 && input2.layout && same26(input2.target, requireListTarget(step.definition.target)), "ReadPreparationBindingMismatch", "Create.context");
      const target2 = requireListTarget(step.definition.target), metadata2 = this.metadata(reads.metadata, target2);
      const legacyFields = { listId: target2.listId, values: metadata2.listFields };
      const fields = same26(input2.fields, legacyFields) ? legacyFields : { listId: target2.listId, values: viewCreateFields(metadata2) };
      const context2 = this.observedLayoutContext(reads, target2, this.neighborViews(reads, target2));
      if (defaultListCreate)
        this.checkDefaultListCreate(input2, context2);
      requireValue(same26(input2.owner, metadata2.owner) && same26(input2.fields, fields) && same26(input2.layout.context, context2) && same26(input2.metadataEvidence, { source: "McpRead", complete: true, contentHash: viewCreateMetadataHash({ owner: metadata2.owner, fields, layout: { type: 0, settings: {}, context: context2 } }) }) && input2.readActionHash === contentHash(asJson3(reads.action)), "UntrustedCreateMetadata", "input");
      checkViewCreateInput(input2);
      const filters = prepared2.schemas.filter((resource) => resource.relativePath === "schemas/data-filter/schema.json");
      requireValue(filters.length === 1, "ViewSourceMismatch", "filter");
      const dateEnvironment = await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared2.schemas);
      const result = finishViewCreate(input2, buildViewCreate(input2, prepared2.schemas), prepared2.schemas, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
      requireValue(same26(result.candidate, prepared2.candidate), "CodecCandidateMismatch", "Create.candidate");
      requireValue(captured.standardListPlan === void 0 || defaultListCreate, "ListChildOutsideScope", stepKey);
      requireValue(same26(request, this.layoutCreateRequest(input2, reads, prepared2, captured.standardListPlan)), "CodecCandidateMismatch", "Create.request");
    } else if (current.prepared.kind === "FixedRequest" && filterContexts.length) {
      requireValue(this.operation === "update" && filterContexts.length === 1 && layoutContexts.length === 0 && createContexts.length === 0, "AdapterBindingMismatch", "filterUpdate");
      const captured = exact(JSON.parse(filterContexts[0].content), ["input", "reads", "prepared"], [], "context");
      const input2 = captured.input, reads = captured.reads, prepared2 = captured.prepared;
      requireValue(same26(reads.action, current.readAction) && same26(reads.action.snapshots, current.prepared.snapshots.map((snapshot) => snapshot.ref)) && reads.view, "ReadPreparationBindingMismatch", "filterUpdate.context");
      const target2 = requireListTarget(step.definition.target), decoded = this.decodeView(reads.view, target2), metadata2 = this.metadata(reads.metadata, target2);
      requireValue(same26(input2.target, target2) && same26(input2.baseline, decoded.definition) && same26(input2.fields, { listId: target2.listId, values: metadata2.updateFields }) && same26(input2.baselineEvidence, { source: "McpRead", complete: true, contentHash: contentHash(asJson3(decoded.definition)) }), "UntrustedViewBaseline", "input");
      const filters = prepared2.schemas.filter((resource) => resource.relativePath === "schemas/data-filter/schema.json");
      requireValue(filters.length === 1, "ViewSourceMismatch", "filter");
      const rawBaselines = prepared2.schemas.filter((resource) => resource.relativePath === viewRawFilterBaselinePath), layoutText = text(object(decoded.wire, "baseline").LayoutView, "LayoutView");
      requireValue(rawBaselines.length === 1 && rawBaselines[0].kind === "Default" && rawBaselines[0].content === layoutText && rawBaselines[0].contentHash === resourceDigest(layoutText) && prepared2.inputHash === contentHash(asJson3({ input: input2, baselineLayoutView: layoutText })), "FixedArtifactMismatch", "filterBaseline");
      checkViewPrepareInput(input2);
      const rightReplacements = /* @__PURE__ */ new Set(), built = buildViewFilter(input2, rightReplacements, layoutText);
      const filterPointer = input2.approvedPaths[0].slice("/LayoutView".length), rawOutput = encodeNativeViewFilterDateRights(layoutText, built.definition.LayoutView, filterPointer, rightReplacements, built.normalizedCurrentJson), outputs = prepared2.schemas.filter((resource) => resource.relativePath === viewRawFilterOutputPath);
      requireValue(outputs.length === 1 && outputs[0].kind === "Default" && outputs[0].content === rawOutput && outputs[0].contentHash === resourceDigest(rawOutput), "FixedArtifactMismatch", "filterOutput");
      const dateEnvironment = withNativeFilterDateSource(await restoreViewNativeDateContext(this.trustedNativeDateHostService, this.identity, prepared2.schemas), rawOutput, filterPointer);
      const projection2 = validateViewFilter(input2, built.definition, compileViewFilterSchema(JSON.parse(filters[0].content)), dateEnvironment);
      const rebuilt = finishViewFilter(input2, built, prepared2.schemas, projection2);
      requireValue(same26(rebuilt.candidate, prepared2.candidate) && same26(rebuilt.allocatedKeys, prepared2.allocatedKeys), "CodecCandidateMismatch", "filterUpdate.candidate");
      requireValue(same26(request, this.filterUpdateRequest(input2, reads, prepared2)), "CodecCandidateMismatch", "filterUpdate.request");
    } else if (current.prepared.kind === "FixedRequest" && layoutContexts.length) {
      requireValue(this.operation === "update" && layoutContexts.length === 1, "AdapterBindingMismatch", "layoutUpdate");
      const captured = object(JSON.parse(layoutContexts[0].content), "context");
      const input2 = captured.input, reads = captured.reads;
      requireValue(same26(reads.action, current.readAction), "ReadPreparationBindingMismatch", "action");
      const full = this.completeLayoutReads(reads, requireListTarget(step.definition.target));
      requireValue(same26(input2.target, requireListTarget(step.definition.target)) && same26(input2.baseline, full.decoded.definition) && same26(input2.context, full.context), "UntrustedViewBaseline", "input");
      const rebuilt = prepareViewLayoutUpdate(input2, request.candidate.input.resources);
      requireValue(same26(rebuilt.input.definition, request.candidate.input.definition) && same26(rebuilt.input.baseline, request.candidate.input.baseline) && same26(rebuilt.input.references, request.candidate.input.references) && same26(rebuilt.input.changedPaths, request.candidate.input.changedPaths), "CodecCandidateMismatch", "definition");
      const wire = object(object(object(request.arguments, "arguments").input, "input").Definition, "Definition").Layout;
      requireValue(same26(wire, encodeUatViewLayoutUpdate(full.decoded, rebuilt.input.definition)), "CodecCandidateMismatch", "Layout");
    } else if (current.prepared.kind === "FixedRequest") {
      requireValue(this.operation === "update" && step?.definition.stepKey === "default-view", "AdapterBindingMismatch", "step");
      const contexts = request.candidate.input.resources.filter((r) => r.relativePath === listColumnsContextPath);
      requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
      const context2 = object(JSON.parse(contexts[0].content), "context"), plan2 = context2.plan;
      requireValue(basicListPlanHash(plan2) === this.identity.planHash, "ListPlanBindingMismatch", "context");
      const child3 = await new ListCoordinator(store, this.identity, plan2).childContext(run.revision, stepKey, attempt, "Restore");
      const decoded = decodeUatView(context2.baselineWire, child3.target), built = prepareListViewColumns(child3.target, decoded.definition, child3.fields, context2.input, []);
      requireValue(same26(built.input.definition, request.candidate.input.definition) && same26(built.input.baseline, request.candidate.input.baseline) && same26(built.input.changedPaths, request.candidate.input.changedPaths), "CodecCandidateMismatch", "definition");
      const args = object(request.arguments, "arguments"), wire = object(object(object(args.input, "input").Definition, "Definition").Layout, "Layout");
      requireValue(same26(wire, encodeUatViewColumns(decoded, built.input.definition)), "CodecCandidateMismatch", "Layout");
      validateFormWire(args, native_form_generated_default.formOperation.InputSchema);
    }
    this.checkRequest(request, requireListTarget(step.definition.target));
    return { run, step, request };
  }
  checkRequest(request, target2) {
    parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "native-codec", traceId: "native-codec" }, message: "FixedRequest", payload: request });
    requireValue(same26(request.binding, this.binding) && same26(request.candidate.input.target, target2), "AdapterBindingMismatch", "request");
    const args = exact(request.arguments, ["applicationId", "listId", "kind", "input"], [], "arguments"), input2 = exact(args.input, ["Mode", "ObjectId", "Definition"], [], "input");
    const definition = exact(input2.Definition, ["Layout"], [], "Definition"), decoded = decodeUatView(definition.Layout, target2);
    const expected = structuredClone(request.candidate.input.definition);
    if (this.operation === "create")
      expected.ListID = target2.listId;
    requireValue(args.applicationId === target2.applicationId && args.listId === target2.listId && args.kind === "View" && input2.Mode === (this.operation === "create" ? "Create" : "Update") && input2.ObjectId === target2.objectId && same26(decoded.definition, expected), "CodecCandidateMismatch", "request");
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.fixed(store, revision2, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    return deepFreeze(structuredClone((await this.fixed(store, revision2, stepKey, attempt)).request));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding), "FileActionMismatch", "action");
    await this.fixed(store, revision2, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: this.route(action, "appbuilder_list_object_write", claim.request.arguments), dispatch: "native-host-once", authorization: "required-at-host" };
  }
  receipt(response3, target2) {
    let body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
    } catch {
      return interruptedSubmission("Transport", "InvalidMcpContent");
    }
    const result = decodeNumericReceipt(body, "List", native_view_generated_default.status, { ListId: target2.listId, Kind: "View", ObjectIds: [target2.objectId] }, response3.isError !== void 0 && response3.isError !== false);
    if (result.status === "Succeeded")
      return validateResult({ ...result, ...response3.serverRequestId ? { serverRequestId: response3.serverRequestId } : {} });
    const partialReceipts = [...result.partialReceipts];
    try {
      const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
      validateReceipt(raw2);
      const r = raw2;
      requireValue(r.ListId === target2.listId && r.Kind === "View" && r.ObjectIds.length === 1 && r.ObjectIds[0] === target2.objectId, "ReceiptTargetMismatch", "Receipt");
      partialReceipts.push(r);
    } catch {
    }
    return validateResult({ ...result, partialReceipts, ...response3.serverRequestId ? { serverRequestId: response3.serverRequestId } : {} });
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    const { step } = await this.fixed(store, revision2, action.stepKey, action.attempt, false);
    requireValue(same26(currentAttempt(step).fileAction, action), "FileActionMismatch", "action");
    const result = this.receipt(response3, requireListTarget(action.target));
    this.logger?.log({
      level: result.status === "Unknown" ? "WARN" : "INFO",
      event: "stage.finished",
      component: "HostMcpAdapter",
      phase: "receipt",
      status: result.status,
      ...result.error ? { errorCode: result.error.code, retryDisposition: result.error.disposition } : {},
      context: {
        requestId: action.operationId,
        traceId: action.identity.runId,
        runId: action.identity.runId,
        planRef: action.identity.planRef,
        stepKey: action.stepKey,
        attempt: action.attempt,
        actionRef: action.actionRef,
        objectKind: "View",
        operation: this.operation,
        toolName: action.binding.toolName,
        adapterBinding: action.binding.adapterBinding,
        contractHash: action.binding.contractHash,
        artifactHash: action.artifactHash,
        requestHash: action.payloadHash
      },
      details: { invalidPaths: result.error?.paths ?? [], automaticReadback: false, automaticReplay: false }
    });
    return store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
  }
};

// dist/runtime/list-field-resources.js
import { randomUUID as randomUUID5 } from "node:crypto";
function fieldResourcePaths(type3) {
  return [`samples/datalist/field/${type3}/default.json`, `schemas/datalist/field/${type3}/schema.json`];
}
function checkListFieldDesign(fields) {
  const incomplete = [];
  for (const [index, field] of fields.entries()) {
    const path = `fields[${index}]`;
    requireValue(field && typeof field.type === "string", "InvalidListFieldType", path + ".type");
    if (field.type === "calculated-column" && !hasCalculatedFieldFormula(field))
      incomplete.push({ id: "Fields/Create", ...field.displayName ? { fieldName: field.displayName } : {}, path: path + ".rules", compatible: false });
    if (field.type !== "calculated-column" && !Object.hasOwn(DATA_LIST_FIELD_METADATA, field.type)) {
      return { code: "InvalidListFieldType", operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: `fields[${index}].type`,
        type: field.type,
        candidates: field.type === "date" ? ["datepicker"] : [],
        compatible: false
      }] };
    }
  }
  if (incomplete.length)
    return { code: "ListFieldFormulaDefinitionRequired", operations: incomplete };
}
async function checkListFieldResources(fields, current) {
  const invalid2 = checkListFieldDesign(fields);
  if (invalid2)
    return invalid2;
  const inventory = new Set(current.manifest.sourceInventory.resources.map((file) => file.path));
  const paths = /* @__PURE__ */ new Set();
  for (const [index, field] of fields.entries()) {
    const required3 = fieldResourcePaths(field.type);
    const missing = required3.filter((path) => !inventory.has(path));
    if (missing.length)
      return { code: "MissingRequiredResource", operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: `fields[${index}].type`,
        type: field.type,
        missing,
        compatible: false
      }] };
    for (const path of required3)
      paths.add(path);
  }
  const resources = await Promise.all([...paths].map(async (path) => {
    const { relativePath, contentHash: contentHash2, content, kind } = await current.get(path);
    requireValue(kind === "Schema" || kind === "Sample", "UnsupportedResourceKind", path);
    return { relativePath, contentHash: contentHash2, content, kind };
  }));
  for (const [index, field] of fields.entries()) {
    try {
      validateListFieldCreateRules(field, resources, randomUUID5);
    } catch (error2) {
      if (!(error2 instanceof ProtocolError))
        throw error2;
      return { code: error2.code, operations: [{
        id: "Fields/Create",
        ...field.displayName ? { fieldName: field.displayName } : {},
        path: `fields[${index}]`,
        reason: error2.path,
        compatible: false
      }] };
    }
  }
}

// dist/runtime/field-date-preparation.js
function captureListFieldDatePreparation(fields, context2) {
  if (!fields.some((field) => field.type === "datepicker" && field.rules?.date_type === "0"))
    return {};
  const timestamp = context2 && Object.hasOwn(context2, "currentTime") ? context2.currentTime : (/* @__PURE__ */ new Date()).toISOString();
  requireValue(typeof timestamp === "string", "InvalidTenantDateContext", "currentTime");
  return { currentTime: timestamp, ...context2?.timeZone === void 0 ? {} : { timeZone: structuredClone(asJson3(context2.timeZone)) } };
}
export { requireListOperation, listCurrentResources, fieldResourcePaths, readListFieldFormulaResources, captureListFieldDatePreparation, basicListPlanHash, ListCoordinator, LocalStepStore, formValidationFields, resolveStandardListDefaultFields, planStandardListDefaults, assertStandardListDefaultForm, readUnboundListFormDisplay, readWorkflowFormulaResources, readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources, checkListFieldDesign, checkListFieldResources, listOperationMismatches, STANDARD_LIST_DEFAULT_VIEW_URL, NativeViewAdapter, buildStandardListDefaultViewColumns, verifyStandardListDefaultsReadback, DOCUMENT_CREATE_CONFIRMATION_HASH, validateDocumentCreateSubmission, basicListRootStep, readCompleteWorkflowExpressionResources, diagnosticLogs, diagnosticStatus, diagnosticRun, exportDiagnostics, schemaValidationDiagnostic };
