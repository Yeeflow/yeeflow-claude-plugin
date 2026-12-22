#!/usr/bin/env node
import "./main-part13.js";
import { requireValue, matchesMcpEndpoint, assertJson, object, deepFreeze, exact, sha256, registeredTool, isNativeHost, text, int64, canonicalJson, prepareLocalApprovalWorkflow, FormMutationError, ProtocolError, NativeFileHostAdapter, CodexHostAdapter, product, ListFieldFormulaError } from "./main-part0.js";
import { checkIdentity, same26, asJson3, currentAttempt, connectionOf, checkPlannedUpdate, managedUpdateInputs, managedUpdate, workflowLifecycleSummary, requireListTarget, isDashboardFieldPath, canonicalLocalPath, createRuntimeLogger } from "./main-part6.js";
import { FileScopedReportSaveStore, observeScopedReportSaveResponse, ScopedReportPreparation, SCOPED_REPORT_READ_CONTRACTS, ScopedReportSaveCoordinator, portalExecutionScopeHash, WORKFLOW_SAVE_HOST_COMMAND, WORKFLOW_LIFECYCLE_HOST_COMMAND, WorkflowHostExecutor, workflowDraftMcpAccess, NativeWorkflowDraftEditStoreAdapter, fixedAppEngineScope, validatePublishedCustomCode, NativeListWorkflowStoreAdapter, NativeWorkflowStoreAdapter, NativeAgentStoreAdapter, NativeCopilotStoreAdapter, NativeDashboardStoreAdapter, DATA_REPORT_PUBLICATION_CONTRACTS, DataReportPublicationStore, NativeDataReportStoreAdapter, NativeScheduledWorkflowStoreAdapter, buildBuilderInstructionProfile, readBuilderControlSchemaBehavior } from "./main-part11.js";
import { currentCliResourceCatalog, cliReleaseRoot, createResourceSnapshot, isAtomicNativeConnection, assertCliRelease, captureAppPluginPublication, cliObjectPlanPublication, cliReleaseStatus, isNewResourcePreparation, currentCliResourceSource, verifyCliPreparationResources, decodeListWorkflowDefinition, composeForm, currentCliResourceSnapshot, loadCliRelease } from "./main-part3.js";
import { prepareNotificationDelete, prepareListSampleRecords, prepareNativeListMaintenance, prepareExistingListChildDraft, decodeNotificationDelete, decodeSampleRecordsReceipt, decodeNativeListMaintenanceReceipt, decodeListChildDraftReceipt, NativeListWriteJournal, SERVICE_PORTAL_COMMANDS, SERVICE_PORTAL_COMMAND_INPUTS, ServicePortalCliAdapter, dispatchAppChatDirectRoute, NativeBusinessComponentStore, NativeBusinessComponentExecutor, NativeAgentRunStore } from "./main-part12.js";
import { contentHash, LocalResourceCatalog, ClaudeCodeHostAdapter, ExecutionObservation } from "./main-part1.js";
import { LocalStepStore, readCompleteWorkflowExpressionResources, readCompleteWorkflowResources, diagnosticLogs, diagnosticStatus, diagnosticRun, exportDiagnostics, ListCoordinator, NativeViewAdapter, schemaValidationDiagnostic } from "./main-part7.js";
import { portalRequestHash, portalConnectionHash, portalSummaryRead, portalInfoRead, portalSectionRead, previewPortalMenuAccess, ComponentPermissionStoreAdapter, NativeScheduledWorkflowAdapter, NativeAppAdapter, NativeWorkflowBundleAdapter, preflightListFields, publishedListCreatePreflight, AppCoordinator, listCreateContinuation, verifyListCreate, prepareStandardListChild, NativeBasicListAdapter, reconcileListDefault, reconcileListFields, claimNextListWrite, acceptNextListWrite, listRunPreparationUpgrade, NativePublicFormAdapter, PublicFormBaselineReader } from "./main-part9.js";
import { SCHEDULED_PUBLICATION_COMMANDS, WORKFLOW_PUBLISH_COMMAND, WORKFLOW_PUBLICATION_STATUS_COMMAND, ScheduledWorkflowPublicationStore, WorkflowPublicationStore, OBJECT_PLAN_COMMAND_INPUTS, runCreationPlan, executeObjectPlanCommand, editPublicForm, creationExecution, cliRunDirectory, NativeAgentAdapter, NativeCopilotAdapter, NativeDashboardAdapter, inspectDataReportGraphSource, NativeDataReportAdapter, NativeFormReportStoreAdapter, NativeFormReportAdapter, RealSourceFormReportAdapter, NativeDocumentLibraryAdapter, NativeAppStoreAdapter, currentDocumentSnapshotSource, DashboardResourceScopeDenied } from "./main-part10.js";
import { evaluateStandaloneWorkflowExpression, readWorkflowResource, prepareCurrentDataReportGraphSave, prepareCurrentDataReportGraph, FormReportParentStatusError } from "./main-part2.js";
import { AGENT_RUNTIME_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMAND_INPUTS, BUSINESS_COMPONENT_COMMANDS, AGENT_RUNTIME_COMMANDS, join21, BusinessComponentCliAdapter, businessComponentMcpCall, assertAgentRunPublication, AgentRuntimeCliAdapter, agentRunMcpCall, composeDashboardLayout, runControlStyles, resolve9, relative3, randomUUID23, fileURLToPath, readFile3, workflowFormDiagnostic, pathToFileURL } from "./main-part13.js";
import { notificationAuthorityFromPublication, initializeCurrentWorkflowDefinition, evaluateCurrentWorkflowFormula, NativeWorkflowAdapter, NativeFieldsAdapter, NativeFormAdapter, NativeNotificationAdapter, NotificationBaselineReader } from "./main-part8.js";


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
  const input2 = deepFreeze(structuredClone(exact(raw2, keys2.filter((key2) => !optional.includes(key2)), ["directory", ...keys2.filter((key2) => optional.includes(key2))], "input")));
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
    const step = run.steps.find((item) => item.definition.stepKey === binding.stepKey);
    requireValue(step && step.definition.objectKind === input2.objectKind && step.definition.operation === (input2.operation ?? "Update") && (input2.stepKey === void 0 || binding.stepKey === input2.stepKey), "ScopedReportRunTargetMismatch", "stepKey");
    const attempt = currentAttempt(step);
    requireValue(attempt.state === "Pending" && attempt.attempt === binding.attempt, "ScopedReportStepNotPending", binding.stepKey);
    if (step.definition.operation === "Create")
      requireValue(input2.objectKind === "DataReport" && release.hostActions?.some((action) => action.id === "DataReport/CreateGraph" && action.path.prepare.includes(commands.dataReportCreate)), "ScopedReportCreateActionUnavailable", "release");
    const claim2 = await store.claimOnce(asJson3(identity2), revision2, binding, sha256(input2.requestHash));
    return { status: "Ready", ...claim2, nativeInvocation: claim2.call };
  }
  requireValue(Array.isArray(input2.reportReads), "ScopedReportOriginalReadsRequired", "reportReads");
  const evidence = input2.reportReads.map((entry, index) => exact(entry, ["call", "response"], [], "reportReads/" + index));
  const scoped2 = new ScopedReportPreparation(runStore, {
    connection: connectionOf(identity2),
    declarations: SCOPED_REPORT_READ_CONTRACTS,
    async read(call) {
      const results = evidence.filter((entry) => same26(entry.call, call));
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
    requireValue(release.hostActions?.some((action) => action.id === "DataReport/CreateGraph" && action.path.prepare.includes(commands.dataReportCreate)), "ScopedReportCreateActionUnavailable", "release");
  const catalog = currentCliResourceCatalog(release);
  const { allowedScopes } = await catalog.resolveInstruction(profiles2[kind], signal);
  const prepared2 = kind === "Dashboard" ? await coordinator.prepareDashboard(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : kind === "FormReport" ? await coordinator.prepareFormReport(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : operation4 === "Create" ? await coordinator.prepareDataReportCreate(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal) : await coordinator.prepareDataReport(identity2, revision2, catalog, input2.reportInput, allowedScopes, signal);
  if (!approvedHash)
    return { status: "Prepared", request: prepared2.request, requestHash: prepared2.requestHash };
  const claim = await coordinator.claim(asJson3(identity2), revision2, prepared2, signal);
  return { status: "Ready", ...claim, nativeInvocation: claim.call };
}

// dist/cli/list-write-lifecycle.js
import { join as join19, resolve as resolve8 } from "node:path";
var LIST_WRITE_CLI_COMMANDS = Object.freeze({
  prepare: "list write prepare",
  claim: "list write claim",
  accept: "list write accept"
});
var LIST_WRITE_CLI_COMMAND_INPUTS = Object.freeze({
  [LIST_WRITE_CLI_COMMANDS.prepare]: ["identity", "revision", "stepKey", "attempt", "preparation"],
  [LIST_WRITE_CLI_COMMANDS.claim]: ["identity", "revision", "stepKey", "attempt", "preparation", "artifact"],
  [LIST_WRITE_CLI_COMMANDS.accept]: ["identity", "revision", "stepKey", "attempt", "artifact", "claim", "response"]
});
function targetOf2(preparation) {
  return preparation.kind === "SampleRecords" || preparation.kind === "NotificationDelete" ? preparation.target : preparation.input.target;
}
function listAgent(preparation) {
  if (preparation.kind === "SampleRecords" || preparation.kind === "NotificationDelete")
    return "ListAgent";
  if (preparation.kind === "Maintenance")
    return preparation.input.target.listType === 16 ? "DocmentLibraryPlanAgent" : "ListAgent";
  return preparation.input.kind === "PublicForm" ? "PublicFormFormAgent" : "ListAgent";
}
async function currentSnapshotSource(release, agentType, signal) {
  const bundle = release.components.resources.bundles.find((value) => value.agentType === agentType);
  requireValue(bundle, "ListWriteAgentProfileUnavailable", "release");
  const profileRoot = cliReleaseRoot(release), catalog = currentCliResourceCatalog(release);
  const snapshot = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
  requireValue(same26(snapshot.ref.profile, bundle.profile) && same26(snapshot.ref.release, catalog.lock), "ListWriteSnapshotMismatch", "profile/release");
  return deepFreeze({ ref: snapshot.ref, releaseDirectory: catalog.releaseDirectory, profileRoot });
}
async function sourceFor(preparation, release, services, signal) {
  if (preparation.kind === "SampleRecords" || preparation.kind === "NotificationDelete")
    return void 0;
  return (services.resolveSnapshotSource ?? currentSnapshotSource)(release, listAgent(preparation), signal);
}
async function prepareArtifact(preparation, source3, services, signal) {
  signal?.throwIfAborted();
  assertJson(preparation);
  if (preparation.kind === "NotificationDelete")
    return prepareNotificationDelete(preparation);
  if (preparation.kind === "SampleRecords") {
    exact(preparation, ["kind", "target", "records", "reads"], [], "preparation");
    exact(preparation.reads, ["contract", "metadata"], ["lookupEvidence"], "reads");
    const codec = services.lookupCodec;
    return prepareListSampleRecords(preparation.target, preparation.records, preparation.reads.contract, preparation.reads.metadata, preparation.reads.lookupEvidence ?? [], codec);
  }
  if (preparation.kind === "Maintenance") {
    exact(preparation, ["kind", "input", "reads"], [], "preparation");
    requireValue(source3, "ListWriteSnapshotUnavailable", "source");
    return prepareNativeListMaintenance(preparation.input, preparation.reads, source3, signal);
  }
  requireValue(preparation.kind === "ChildDraft", "ListWritePreparationKindUnsupported", "kind");
  exact(preparation, ["kind", "input", "reads"], [], "preparation");
  requireValue(source3, "ListWriteSnapshotUnavailable", "source");
  return prepareExistingListChildDraft(preparation.input, preparation.reads, source3, signal);
}
function operationBinding(step, revision2, artifact) {
  checkIdentity(step.identity);
  requireValue(isNativeHost(step.identity.host) && isAtomicNativeConnection(step.identity), "NativeListWriteHostUnsupported", "identity");
  requireValue(Number.isSafeInteger(step.attempt) && step.attempt > 0 && Number.isSafeInteger(revision2) && revision2 > 0, "InvalidListWriteStep", "attempt/revision");
  const { requestHash, ...prepared2 } = artifact;
  requireValue(sha256(requestHash) === contentHash(asJson3(prepared2)), "ListWriteArtifactMismatch", "requestHash");
  const actions3 = { List: "UpdateList", Fields: "UpdateFields", Notification: "UpdateDisabledNotification", PublicForm: "UpdateUnpublishedPublicForm" };
  const action = artifact.kind === "NotificationDelete" ? "DeleteNotification" : artifact.kind === "ListSampleRecords" ? "CreateSampleRecords" : artifact.kind === "ListChildDraft" && artifact.notificationStatus !== void 0 ? "SetNotificationStatus" : artifact.kind === "ListChildDraft" && (artifact.preserveStatus || artifact.publicFormStatus !== void 0) ? artifact.expectedReceipt.Kind === "PublicForm" ? "UpdateExistingPublicForm" : "UpdateExistingNotification" : actions3[artifact.expectedReceipt.Kind];
  requireValue(action, "ListWriteActionUnsupported", "artifact");
  const approvalHash = contentHash(asJson3({ requestHash, revision: revision2, identity: step.identity, stepKey: step.stepKey, attempt: step.attempt, target: artifact.target }));
  return deepFreeze({
    identity: step.identity,
    stepKey: text(step.stepKey, "stepKey"),
    attempt: step.attempt,
    target: artifact.target,
    action,
    requestHash,
    approvalHash,
    tool: artifact.contract.tool,
    declarationHash: sha256(artifact.contract.toolHash)
  });
}
function expectedRunStep(artifact) {
  if (artifact.kind === "NotificationDelete")
    return { objectKind: "Notification", operations: ["Delete"] };
  if (artifact.kind === "ListSampleRecords")
    return { objectKind: "BasicList", operations: ["Create", "Update"] };
  if (artifact.kind === "NativeListMaintenance") {
    if (artifact.expectedReceipt.Kind === "List")
      return { objectKind: artifact.target.listType === 16 ? "DocumentLibrary" : "BasicList", operations: ["Update"] };
    return { objectKind: "Fields", operations: ["Update"] };
  }
  return { objectKind: artifact.expectedReceipt.Kind, operations: ["Update"] };
}
function bindRunStep(run, stepKey, attempt, target2, artifact, revision2, phase) {
  requireValue(matchesMcpEndpoint(run.identity) && (phase === "Accept" ? run.revision >= revision2 : run.revision === revision2), "ListWriteRunUnavailable", "run");
  const step = run.steps.find((value) => value.definition.stepKey === stepKey);
  requireValue(step, "ListWriteRunStepMissing", "stepKey");
  const expected = expectedRunStep(artifact);
  requireValue(same26(step.definition.target, target2) && same26(target2, artifact.target) && step.definition.objectKind === expected.objectKind && expected.operations.includes(step.definition.operation), "ListWriteRunStepMismatch", "target/objectKind/operation");
  const attemptRecord = step.attempts.find((value) => value.attempt === attempt);
  requireValue(attemptRecord, "ListWriteRunAttemptMissing", "attempt");
  if (phase !== "Accept")
    requireValue(currentAttempt(step).attempt === attempt && !run.cancelled, "ListWriteRunStepNotCurrent", "attempt");
  return step;
}
function requirePublishedNotificationAction(release, artifact) {
  const id2 = artifact.kind === "NotificationDelete" ? "Notification/Delete" : artifact.kind === "ListChildDraft" && artifact.notificationStatus !== void 0 ? "Notification/SetStatus" : void 0;
  if (id2 !== void 0) {
    requireValue(release.hostActions?.some((action) => action.id === id2 && action.toolName === artifact.contract.tool), id2 === "Notification/Delete" ? "NotificationDeleteActionUnavailable" : "NotificationStatusActionUnavailable", "release");
  }
}
function explicitApproval(value, binding, revision2) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value), "ListWriteExplicitApprovalRequired", "approval");
  const approved = exact(value, ["decision", "actionRef", "requestHash", "identity", "revision", "stepKey", "attempt", "target"], [], "approval");
  requireValue(approved.decision === "Approved" && typeof approved.actionRef === "string" && approved.actionRef.trim().length > 0 && approved.requestHash === binding.requestHash && same26(approved.identity, binding.identity) && approved.revision === revision2 && approved.stepKey === binding.stepKey && approved.attempt === binding.attempt && same26(approved.target, binding.target), "ListWriteExplicitApprovalMismatch", "approval");
  return approved;
}
async function openContext(input2, projectRoot, logger, release, signal) {
  signal?.throwIfAborted();
  const identity2 = input2.identity, revision2 = input2.revision, stepKey = text(input2.stepKey, "stepKey"), attempt = input2.attempt;
  requireValue(Number.isSafeInteger(revision2) && revision2 > 0 && Number.isSafeInteger(attempt) && attempt > 0, "InvalidListWriteStep", "revision/attempt");
  const directory = input2.directory === void 0 ? join19(projectRoot, ".ai-builder", "shared-builder", "local") : resolve8(text(input2.directory, "directory"));
  const store = await LocalStepStore.open({ directory, logger, publication: release });
  const run = await store.loadRun(identity2.runId);
  requireValue(same26(run.identity, identity2), "RunIdentityMismatch", "identity");
  return { store, run, identity: identity2, revision: revision2, stepKey, attempt };
}
function acceptedResult(artifact, response3) {
  if (artifact.kind === "NotificationDelete")
    return decodeNotificationDelete(artifact, response3);
  const received = response3 ?? { isError: true };
  if (artifact.kind === "ListSampleRecords") {
    const decoded2 = decodeSampleRecordsReceipt(artifact, artifact.requestHash, received);
    return decoded2.status === "IdentitiesConfirmed" ? { kind: "SampleRecords", status: "Succeeded", recordIds: decoded2.recordIds, valuesVerified: false, automaticReplay: false } : { kind: "SampleRecords", status: "Unknown", valuesVerified: false, possiblePartialWrite: true, automaticReplay: false };
  }
  if (artifact.kind === "NativeListMaintenance") {
    const decoded2 = decodeNativeListMaintenanceReceipt(artifact, artifact.requestHash, received);
    return { kind: "Maintenance", status: decoded2.status, result: asJson3(decoded2), automaticReplay: false };
  }
  const decoded = decodeListChildDraftReceipt(artifact, received);
  return { kind: "ChildDraft", status: decoded.status, result: asJson3(decoded), automaticReplay: false };
}
async function executeListWriteCliCommand(command, rawInput, projectRoot, logger, release, approval, signal, services = {}) {
  requireValue(Object.hasOwn(LIST_WRITE_CLI_COMMAND_INPUTS, command), "UnknownListWriteCommand", "command");
  assertJson(rawInput);
  const input2 = deepFreeze(structuredClone(rawInput));
  exact(input2, [...LIST_WRITE_CLI_COMMAND_INPUTS[command]], command === LIST_WRITE_CLI_COMMANDS.accept ? ["directory", "readback"] : ["directory"], "input");
  signal?.throwIfAborted();
  requireValue(release, "VerifiedPluginPublicationRequired", "release");
  assertCliRelease(release, command, input2);
  if (command === LIST_WRITE_CLI_COMMANDS.prepare) {
    const context2 = await openContext(input2, projectRoot, logger, release, signal), preparation = input2.preparation;
    const target2 = targetOf2(preparation);
    const source3 = await sourceFor(preparation, release, services, signal);
    const artifact = await prepareArtifact(preparation, source3, services, signal);
    requirePublishedNotificationAction(release, artifact);
    bindRunStep(context2.run, context2.stepKey, context2.attempt, target2, artifact, context2.revision, "Prepare");
    return deepFreeze({
      status: "Prepared",
      requestHash: artifact.requestHash,
      target: artifact.target,
      artifact,
      run: { revision: context2.revision, stepKey: context2.stepKey, attempt: context2.attempt },
      retry: false
    });
  }
  if (command === LIST_WRITE_CLI_COMMANDS.claim) {
    const context2 = await openContext(input2, projectRoot, logger, release, signal), preparation = input2.preparation;
    const artifact = input2.artifact, target2 = targetOf2(preparation);
    bindRunStep(context2.run, context2.stepKey, context2.attempt, target2, artifact, context2.revision, "Claim");
    const source3 = await sourceFor(preparation, release, services, signal);
    const rebuilt = await prepareArtifact(preparation, source3, services, signal);
    requireValue(same26(rebuilt, artifact), "ListWriteArtifactMismatch", "requestHash");
    requirePublishedNotificationAction(release, rebuilt);
    const proposedBinding = operationBinding(context2, context2.revision, artifact);
    const approved = explicitApproval(approval ?? await services.confirm?.(proposedBinding, signal), proposedBinding, context2.revision);
    signal?.throwIfAborted();
    const journal = await NativeListWriteJournal.open(join19(context2.store.directory, "list-write-journal"));
    const claim = await journal.claim(proposedBinding);
    requireValue(claim, "ListWriteAlreadyClaimed", "attempt");
    requireValue(same26(claim.binding, proposedBinding), "ListWriteClaimMismatch", "claim");
    return deepFreeze({ status: "Claimed", claim, approvalRef: approved.actionRef, call: {
      registeredToolName: registeredTool(proposedBinding.tool),
      arguments: asJson3(artifact.arguments)
    }, retry: false });
  }
  if (command === LIST_WRITE_CLI_COMMANDS.accept) {
    const context2 = await openContext(input2, projectRoot, logger, release, signal), artifact = input2.artifact;
    const claim = input2.claim, response3 = input2.response;
    bindRunStep(context2.run, context2.stepKey, context2.attempt, artifact.target, artifact, context2.revision, "Accept");
    const binding = operationBinding({ identity: context2.identity, stepKey: context2.stepKey, attempt: context2.attempt }, context2.revision, artifact);
    requireValue(same26(claim.binding, binding) && typeof claim.actionRef === "string" && claim.actionRef.trim().length > 0, "ListWriteClaimMismatch", "claim");
    const journal = await NativeListWriteJournal.open(join19(context2.store.directory, "list-write-journal"));
    const prior = await journal.inspect(claim);
    requirePublishedNotificationAction(release, artifact);
    requireValue(artifact.kind === "NotificationDelete" || input2.readback === void 0, "ListWriteUnexpectedReadback", "readback");
    if (prior.outcome && artifact.kind === "NotificationDelete") {
      requireValue(same26(prior.outcome.response, response3), "ListWriteJournalOutcomeMismatch", "response");
      const result2 = object(prior.outcome.result, "result");
      return deepFreeze({ status: result2.status, claim, result: result2, rawResponse: response3, automaticReplay: false });
    }
    const result = acceptedResult(artifact, response3);
    await journal.finish(claim, response3, asJson3(result));
    requireValue(!prior.outcome || same26(prior.outcome, { response: response3, result: asJson3(result) }), "ListWriteJournalOutcomeMismatch", "response");
    return deepFreeze({ status: result.status, claim, result, rawResponse: response3, automaticReplay: false });
  }
  requireValue(false, "UnknownListWriteCommand", "command");
}

// dist/cli/service-portal-lifecycle.js
import { randomUUID as randomUUID21 } from "node:crypto";
import { join as join20 } from "node:path";
var portalDeclarationDigests = Object.freeze({
  appbuilder_component_get: "sha256:cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6",
  appbuilder_list_metadata_get: "sha256:64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe",
  // UAT MCP declaration with the required string type parameter (Bug 26271).
  appbuilder_portal_create: "sha256:5ebe10cd562ef709aa9f2c484cb432c7776a474174eda1ab920cada3ac8e6d9e",
  appbuilder_portal_domain_check: "sha256:bb1109f3115cc1e9f3ac68f8e087ae7e41fe9a2b268bcf3dd753ded799e15f25",
  appbuilder_portal_section_get: "sha256:e1236c8b09a45f8872d82ffd202a64e118bbc1c6f4506e35339f8b76f6fa3a75",
  appbuilder_portal_section_write: "sha256:56858efbd452892a0d7861637dff6a6308dacb0ce37586f70eb15fc95a8c0956",
  appbuilder_portal_summary_get: "sha256:6d9383efc717722cd81c978268a8223d6a94eae054a6976eff47659dbd25c3ac"
});
var portalToolDeclarations = Object.freeze(Object.fromEntries(Object.entries(portalDeclarationDigests).map(([tool2, digest3]) => [tool2, sha256(digest3.slice("sha256:".length), tool2)])));
var contracts = "service-portal host-contracts";
var commands2 = SERVICE_PORTAL_COMMANDS;
var inputs = SERVICE_PORTAL_COMMAND_INPUTS;
var SERVICE_PORTAL_LIFECYCLE_INPUTS = {
  ...inputs,
  [contracts]: [],
  [commands2.prepare]: [...inputs[commands2.prepare], "portalReads"],
  [commands2.claim]: [...inputs[commands2.claim], "portalReads", "approvedRequestHash"],
  [commands2.accept]: [...inputs[commands2.accept], "requestHash", "actionRef"],
  [commands2.readback]: [...inputs[commands2.readback], "portalReads"]
};
async function executeServicePortalLifecycle(command, raw2, openStore, release, signal) {
  requireValue(Object.hasOwn(SERVICE_PORTAL_LIFECYCLE_INPUTS, command) && release && matchesMcpEndpoint(release), "ServicePortalPublicationRequired", "release");
  assertJson(raw2);
  const keys2 = SERVICE_PORTAL_LIFECYCLE_INPUTS[command];
  const required3 = command === commands2.claim ? [...inputs[commands2.claim], "approvedRequestHash"] : keys2;
  const optional = command === commands2.claim ? ["directory", "portalReads"] : ["directory"];
  const input2 = deepFreeze(structuredClone(exact(raw2, required3, optional, "input")));
  if (command === contracts)
    return { status: "Ready", declarations: portalToolDeclarations };
  const identity2 = input2.identity;
  checkIdentity(identity2);
  const runStore = await openStore(input2.directory), run = await runStore.loadRun(identity2.runId);
  requireValue(same26(run.identity, identity2), "PortalRunScopeMismatch", "identity");
  const evidence = input2.portalReads ?? [];
  requireValue(Array.isArray(evidence), "PortalOriginalReadsRequired", "portalReads");
  const reads = evidence.map((entry, index) => exact(entry, ["request", "response"], [], "portalReads/" + index));
  const catalog = currentCliResourceCatalog(release);
  const { allowedScopes } = await catalog.resolveInstruction("ServicePortalAgent", command === commands2.accept ? void 0 : signal);
  const observation = (request) => {
    const matches = reads.filter((read3) => same26(read3.request, request));
    requireValue(matches.length === 1, "PortalOriginalReadMissingOrAmbiguous", request.tool);
    return {
      requestHash: portalRequestHash(request),
      connectionHash: portalConnectionHash(connectionOf(identity2)),
      response: object(matches[0].response, "response")
    };
  };
  const host = {
    verifiedDeclarationHash: contentHash(portalToolDeclarations),
    async authorizePreparation(scope2) {
      const current = await runStore.loadRun(identity2.runId);
      requireValue(!current.cancelled && same26(current.identity, scope2.identity) && current.steps.some((step) => "applicationId" in step.definition.target && step.definition.target.applicationId === scope2.applicationId), "PortalRunScopeMismatch", "applicationId");
    },
    async readAuthorized(scope2, request) {
      requireValue(scope2.applicationId === request.arguments.applicationId, "PortalRunScopeMismatch", "applicationId");
      return observation(request);
    },
    async claimAuthorizedWrite(scope2, preparation) {
      requireValue(command === commands2.claim && preparation.requestHash === sha256(input2.approvedRequestHash, "approvedRequestHash"), "PortalExplicitApprovalMismatch", "approvedRequestHash");
      return {
        actionRef: randomUUID21(),
        requestHash: preparation.requestHash,
        connectionHash: preparation.connectionHash,
        scopeHash: portalExecutionScopeHash(scope2)
      };
    },
    async authorizeUnknownReadback(scope2) {
      requireValue(command === commands2.readback && same26(scope2.identity, identity2), "PortalReadbackScopeMismatch", "identity");
    }
  };
  const adapter = new ServicePortalCliAdapter(join20(runStore.directory, "service-portal"), host, catalog, allowedScopes);
  const base3 = { identity: identity2, approvalRef: input2.approvalRef };
  if (command === commands2.claim) {
    const result2 = await adapter.execute(command, base3, signal);
    requireValue(result2 && "request" in result2, "PortalIntentNotClaimable", "approvalRef");
    return { ...result2, status: "Ready", nativeInvocation: { toolName: result2.request.tool, arguments: result2.request.arguments } };
  }
  if (command === commands2.accept) {
    const stored = await adapter.execute(commands2.status, base3);
    requireValue(stored && "claim" in stored && stored.claim?.actionRef === input2.actionRef && stored.claim?.requestHash === sha256(input2.requestHash, "requestHash"), "PortalHostReceiptScopeMismatch", "actionRef");
    const accepted = await adapter.execute(command, { ...base3, response: input2.response });
    requireValue(accepted && "outcome" in accepted && accepted.outcome, "PortalIntentReceiptNotExpected", "response");
    return { status: accepted.outcome.status, record: accepted };
  }
  let intent = input2.intent;
  if (command === commands2.prepare) {
    const rawIntent = object(intent, "intent");
    if (rawIntent.kind !== "Initialize" && !Object.hasOwn(rawIntent, "approved")) {
      const app = rawIntent.applicationId;
      const summary2 = observation(portalSummaryRead(app));
      if (rawIntent.kind === "Info") {
        intent = { ...rawIntent, approved: { summary: summary2, info: observation(portalInfoRead(app)) } };
      } else if (rawIntent.kind === "Section" || rawIntent.kind === "NativeGrant") {
        const section = rawIntent.kind === "NativeGrant" ? "Permissions" : object(rawIntent.patch, "patch").section;
        intent = { ...rawIntent, approved: { summary: summary2, section: observation(portalSectionRead(app, section)) } };
      }
    }
  }
  const result = await adapter.execute(command, command === commands2.prepare ? { ...base3, intent } : base3, signal);
  if (command === commands2.prepare && result && "execution" in result) {
    const warnings = previewPortalMenuAccess(connectionOf(identity2), result.execution.preparation, observation);
    if (warnings?.length)
      return { ...result, warnings };
  }
  return result ? { ...result } : { status: "NotPrepared" };
}

// dist/cli/workflow-host.js
function approvalStoreRoutes(release) {
  function route2(id2, enabled) {
    const action = release?.hostActions?.find((item) => item.id === id2);
    if (!enabled || !action || !release?.appEnvironment)
      return null;
    const { prepare: prepare2, handoff: handoff2, claim, accept } = action.path;
    if (![...prepare2, ...handoff2 ? [handoff2] : [], claim, accept].every((command) => release.commands.includes(command)))
      return null;
    return action;
  }
  return {
    create: route2("ApprovalWorkflow/Create", release?.capabilities.workflowStandaloneCreate === true),
    publish: route2("ApprovalWorkflow/Publish", release?.capabilities.workflowMinimalLifecycle?.available === true)
  };
}
var prepare = "workflow store-prepare-host-draft-edit";
var restore = "workflow host-restore-draft-edit";
var submit = "workflow host-submit-draft-edit";
var reconcile = "workflow host-reconcile-draft-edit";
var WORKFLOW_MCP_DRAFT_PREPARE = "workflow mcp-prepare-draft-edit";
var mcpClaim = "workflow mcp-claim-draft-edit";
var mcpAccept = "workflow mcp-accept-draft-edit";
var base2 = ["identity", "revision"];
var source2 = [...base2, "stepKey", "attempt"];
var scoped = [...source2, "workflowAllowedScopes"];
var mcpAcceptRequired = [...scoped, "actionRef", "response"];
var scheduledTarget = ["identity", "scheduledPublicationTarget"];
var scheduled = SCHEDULED_PUBLICATION_COMMANDS;
var listPublication = {
  prepare: "bundle publication-prepare",
  claim: "bundle publication-claim",
  accept: "bundle publication-accept",
  status: "bundle publication-status"
};
var listTarget = ["identity", "listPublicationTarget"];
var listPublicationInputs = {
  [listPublication.prepare]: [...listTarget, "listPublicationRead"],
  [listPublication.claim]: [...listTarget, "approvedRequestHash"],
  [listPublication.accept]: [...listTarget, "actionRef", "requestHash", "response"],
  [listPublication.status]: listTarget
};
var scheduledInputs = {
  [scheduled.prepare]: [...scheduledTarget, "scheduledPublicationRead"],
  [scheduled.claim]: [...scheduledTarget, "approvedRequestHash"],
  [scheduled.accept]: [...scheduledTarget, "actionRef", "requestHash", "response"],
  [scheduled.status]: scheduledTarget
};
var WORKFLOW_HOST_COMMAND_INPUTS = deepFreeze({
  ...scheduledInputs,
  ...listPublicationInputs,
  [WORKFLOW_SAVE_HOST_COMMAND]: [...base2, "action", "workflowAllowedScopes"],
  [WORKFLOW_LIFECYCLE_HOST_COMMAND]: [...base2, "workflowAllowedScopes"],
  [WORKFLOW_PUBLISH_COMMAND]: source2,
  [WORKFLOW_PUBLICATION_STATUS_COMMAND]: source2,
  [prepare]: [...scoped, "workflowParentApp", "workflowDraftEdit"],
  [restore]: scoped,
  [submit]: scoped,
  [reconcile]: scoped,
  [WORKFLOW_MCP_DRAFT_PREPARE]: [...scoped, "workflowParentApp", "workflowDraftEdit", "workflowDraftReads"],
  [mcpClaim]: [...scoped, "workflowDraftReads", "approvedRequestHash"],
  [mcpAccept]: [...mcpAcceptRequired, "readbackResponse"]
});
function isWorkflowHostCommand(command) {
  return Object.hasOwn(WORKFLOW_HOST_COMMAND_INPUTS, command);
}
function need3(value, field) {
  requireValue(value !== void 0 && value !== null, "MissingInput", field);
  return value;
}
function observedSave(run, stepKey) {
  const step = run.steps.find((item) => item.definition.stepKey === stepKey);
  requireValue(step, "WorkflowHostClaimMismatch", "step");
  const attempt = currentAttempt(step);
  return { status: attempt.result?.status ?? attempt.state, result: attempt.result ?? null, revision: run.revision };
}
async function executeWorkflowHostCommand(command, raw2, openStore, release, hosts, signal) {
  assertJson(raw2);
  const optional = ["directory"];
  if (command === prepare)
    optional.push("workflowDraftConfirmedCreate");
  if (command === mcpAccept)
    optional.push("readbackResponse");
  if (command === mcpClaim)
    optional.push("workflowDraftReads");
  const required3 = command === mcpAccept ? mcpAcceptRequired : WORKFLOW_HOST_COMMAND_INPUTS[command].filter((key2) => !optional.includes(key2));
  const input2 = deepFreeze(structuredClone(exact(raw2, required3, optional, "input")));
  requireValue(release, "WorkflowPublicationRequired", "verifiedPluginRelease");
  assertCliRelease(release, command, { identity: input2.identity });
  const listWorkflow = Object.hasOwn(listPublicationInputs, command);
  if (listWorkflow || Object.hasOwn(scheduledInputs, command)) {
    const commands3 = listWorkflow ? listPublication : scheduled;
    const { directory, identity: identity3, [listWorkflow ? "listPublicationTarget" : "scheduledPublicationTarget"]: target2, [listWorkflow ? "listPublicationRead" : "scheduledPublicationRead"]: read3, approvedRequestHash, actionRef, requestHash, response: response3 } = input2;
    requireValue(matchesMcpEndpoint(release), "ScheduledPublicationHostMismatch", "release");
    exact(target2, listWorkflow ? ["applicationId", "workflowId", "key", "listId"] : ["applicationId", "workflowId", "key"], [], "target");
    const store2 = new ScheduledWorkflowPublicationStore(await openStore(directory));
    if (command === commands3.prepare)
      return { status: "Prepared", preparation: await store2.prepare(identity3, target2, read3, signal) };
    if (command === commands3.accept)
      return store2.accept(identity3, target2, actionRef, requestHash, response3);
    if (command === commands3.status)
      return store2.status(identity3, target2);
    const claim = await store2.claim(identity3, target2, approvedRequestHash, signal);
    return {
      status: "Ready",
      ...claim,
      call: { registeredToolName: claim.request.registeredToolName, arguments: claim.request.arguments },
      nativeInvocation: { toolName: "appbuilder_component_publish", arguments: claim.request.arguments }
    };
  }
  signal?.throwIfAborted();
  const { identity: identity2, revision: revision2, workflowAllowedScopes } = input2;
  requireValue(Number.isSafeInteger(revision2) && revision2 > 0, "InvalidInput", "revision");
  const actions3 = hosts.workflowActions;
  if (command === WORKFLOW_SAVE_HOST_COMMAND || command === WORKFLOW_LIFECYCLE_HOST_COMMAND) {
    requireValue(actions3, "WorkflowActionHostRequired", "host");
    const scopes2 = need3(workflowAllowedScopes, "workflowAllowedScopes");
    const executor = new WorkflowHostExecutor(identity2, release, actions3, hosts.workflow);
    const store2 = await openStore(input2.directory);
    if (command === WORKFLOW_SAVE_HOST_COMMAND) {
      const action = need3(input2.action, "action");
      const result3 = await executor.submitDraft(store2, revision2, action, scopes2, signal);
      return observedSave(result3.run, action.stepKey);
    }
    const result2 = await executor.lifecycleNext(store2, revision2, scopes2, signal);
    const summary2 = "calls" in result2.summary ? { ...result2.summary, calls: result2.summary.calls.map(({ phase, result: result3 }) => ({ phase, status: result3?.status ?? "Unknown" })) } : result2.summary;
    return { ...summary2, revision: result2.run.revision };
  }
  const stepKey = need3(input2.stepKey, "stepKey"), attempt = need3(input2.attempt, "attempt");
  requireValue(typeof stepKey === "string" && stepKey.length > 0 && Number.isSafeInteger(attempt) && attempt > 0, "InvalidInput", "source");
  if (command === WORKFLOW_PUBLISH_COMMAND || command === WORKFLOW_PUBLICATION_STATUS_COMMAND) {
    const host = actions3 && ("withCurrentWorkflowDraft" in actions3 || "readWorkflowDraft" in actions3) ? actions3 : void 0;
    requireValue(command !== WORKFLOW_PUBLISH_COMMAND || host, "WorkflowPublicationHostRequired", "host");
    const adapter2 = new WorkflowPublicationStore(identity2, release, host), store2 = await openStore(input2.directory);
    const record3 = command === WORKFLOW_PUBLISH_COMMAND ? await adapter2.publish(store2, revision2, stepKey, attempt, signal) : await adapter2.status(store2, revision2, stepKey, attempt, signal);
    return record3 ? {
      status: record3.observation.status,
      actionRef: record3.action.actionRef,
      requestHash: record3.action.requestHash,
      baselineHash: record3.baselineHash,
      observation: record3.observation
    } : { status: "NotClaimed" };
  }
  if (command === WORKFLOW_MCP_DRAFT_PREPARE || command === mcpClaim || command === mcpAccept) {
    const scopes2 = need3(workflowAllowedScopes, "workflowAllowedScopes"), store2 = await openStore(input2.directory);
    if (command === WORKFLOW_MCP_DRAFT_PREPARE) {
      const edit = need3(input2.workflowDraftEdit, "workflowDraftEdit");
      requireValue(edit.kind === "ScheduledDefinition" || edit.kind === "Approval" && edit.nodeContextRef === void 0 && (Array.isArray(edit.nodes) || edit.nodes === void 0 && (edit.variables !== void 0 || edit.forms !== void 0 || edit.listFieldAdditions !== void 0)) && (edit.forms === void 0 || Array.isArray(edit.forms)), "WorkflowDraftGraphRequired", "workflowDraftEdit");
      const reads = need3(input2.workflowDraftReads, "workflowDraftReads");
      const access2 = edit.kind === "ScheduledDefinition" ? { baselineRead: reads.baselineRead } : workflowDraftMcpAccess(reads);
      const adapter3 = new NativeWorkflowDraftEditStoreAdapter(identity2, release, {
        withAuthorizedDraft: (request2, use) => {
          requireValue(request2.intent === "Prepare", "WorkflowDraftEditBindingRequired", "intent");
          return use(access2);
        }
      });
      const run = await adapter3.prepare(store2, revision2, stepKey, attempt, currentCliResourceCatalog(release), need3(input2.workflowParentApp, "workflowParentApp"), edit, void 0, scopes2, signal);
      const request = await store2.restoreFixedRequest(identity2, run.revision, stepKey, attempt, signal);
      return { status: "Prepared", revision: run.revision, requestHash: request.requestHash };
    }
    const adapter2 = new NativeWorkflowDraftEditStoreAdapter(identity2, release);
    if (command === mcpClaim)
      return { status: "Ready", ...await adapter2.claimMcpEdit(store2, revision2, stepKey, attempt, scopes2, need3(input2.approvedRequestHash, "approvedRequestHash"), input2.workflowDraftReads, signal) };
    const result2 = await adapter2.acceptMcpEdit(store2, revision2, stepKey, attempt, scopes2, need3(input2.actionRef, "actionRef"), need3(input2.response, "response"), void 0, signal);
    return observedSave(result2.run, stepKey);
  }
  requireValue(hosts.workflowDraftEdits, "WorkflowDraftEditHostRequired", "host");
  const adapter = new NativeWorkflowDraftEditStoreAdapter(identity2, release, hosts.workflowDraftEdits, hosts.workflow);
  const scopes = need3(workflowAllowedScopes, "workflowAllowedScopes"), store = await openStore(input2.directory);
  if (command === prepare) {
    const run = await adapter.prepare(store, revision2, stepKey, attempt, currentCliResourceCatalog(release), need3(input2.workflowParentApp, "workflowParentApp"), need3(input2.workflowDraftEdit, "workflowDraftEdit"), input2.workflowDraftConfirmedCreate, scopes, signal);
    return { status: "Prepared", revision: run.revision };
  }
  if (command === restore) {
    const restored = await adapter.restore(store, revision2, stepKey, attempt, scopes, signal);
    return { status: restored.state.state, requestHash: restored.request.requestHash, revision: restored.run.revision };
  }
  if (command === reconcile)
    return adapter.reconcileUnknown(store, revision2, stepKey, attempt, scopes, signal);
  const result = await adapter.submitOnce(store, revision2, stepKey, attempt, scopes, signal);
  return observedSave(result.run, stepKey);
}

// dist/cli/app-chat-host.js
var APP_CHAT_HOST_COMMAND = "app host-direct";
var APP_CHAT_HOST_COMMAND_INPUTS = ["identity", "applicationId", "stepKey", "attempt", "appChatRoute"];
async function executeAppChatHostCommand(raw2, release, services, signal) {
  assertJson(raw2);
  const input2 = deepFreeze(structuredClone(exact(raw2, [...APP_CHAT_HOST_COMMAND_INPUTS], [], "input")));
  requireValue(release, "AppPublicationRequired", "release");
  assertCliRelease(release, APP_CHAT_HOST_COMMAND, input2);
  const publication2 = captureAppPluginPublication(release);
  const applicationId = int64(input2.applicationId, "applicationId"), actionKey = text(input2.stepKey, "stepKey"), attempt = input2.attempt;
  const requestedScope = fixedAppEngineScope({ identity: input2.identity, applicationId, appId: publication2.parameters.appId });
  requireValue(typeof attempt === "number" && Number.isSafeInteger(attempt) && attempt > 0, "InvalidInput", "attempt");
  const route2 = object(input2.appChatRoute, "appChatRoute");
  const host = services.appChat;
  requireValue(host, "TrustedHostUnavailable", APP_CHAT_HOST_COMMAND);
  signal?.throwIfAborted();
  const scope2 = fixedAppEngineScope(await host.currentScope(signal));
  assertJson(scope2);
  assertJson(requestedScope);
  requireValue(canonicalJson(scope2) === canonicalJson(requestedScope), "AppChatHostScopeMismatch", "scope");
  signal?.throwIfAborted();
  const result = await dispatchAppChatDirectRoute(host, { scope: scope2, actionKey, attempt }, route2, signal);
  return { status: "Ready", ...result };
}

// dist/cli/standalone-workflow-artifacts.js
async function executeStandaloneWorkflowExpression(raw2, release, signal) {
  requireValue(release, "WorkflowPublicationRequired", "release");
  const input2 = exact(raw2, ["workflowExpression"], [], "input");
  assertCliRelease(release, "workflow compile-expression", input2);
  const { expressionMode, frames = [], segments } = exact(input2.workflowExpression, ["expressionMode", "segments"], ["frames"], "workflowExpression");
  requireValue(expressionMode === "flow" || expressionMode === "email", "ExpressionModeInvalid", "workflowExpression.expressionMode");
  assertJson(segments);
  const submission = { expressionMode, segments: structuredClone(segments) };
  requireValue(Array.isArray(frames), "ExpressionContextMismatch", "workflowExpression.frames");
  const context2 = frames.map((value, index) => {
    const frame2 = exact(value, ["kind"], ["data", "objectKey"], `workflowExpression.frames[${index}]`);
    const { kind, data: data3, objectKey } = frame2;
    requireValue(typeof kind === "string" && kind.length > 0 && (objectKey === void 0 || objectKey === null || typeof objectKey === "string"), "ExpressionContextMismatch", `workflowExpression.frames[${index}]`);
    if (data3 !== void 0)
      assertJson(data3);
    return { kind, ...objectKey !== void 0 ? { objectKey } : {}, ...data3 !== void 0 ? { data: structuredClone(data3) } : {} };
  });
  const { resources } = await readCompleteWorkflowExpressionResources(currentCliResourceCatalog(release), signal);
  const validation = evaluateStandaloneWorkflowExpression(resources, submission, context2);
  return { status: validation.accepted ? "Ready" : "Failed", validation, nativeSubmit: false };
}

// dist/runtime/workbuddy-local/workflow.js
import { randomUUID as randomUUID22 } from "node:crypto";
async function preparePublishedApprovalWorkflow(resourceCatalog, input2, signal) {
  const { resources } = await readCompleteWorkflowResources(resourceCatalog, ["workflow", "control"], signal);
  try {
    return await prepareLocalApprovalWorkflow(input2, resources, randomUUID22, async (source3) => {
      const result = await validatePublishedCustomCode(resourceCatalog, "component", source3, signal);
      requireValue(result.valid && result.compiledCode, "WorkflowComponentCompilationFailed", result.diagnostics.map((item) => item.code + ": " + item.message).join(", "));
      return result.compiledCode;
    });
  } catch (error2) {
    if (error2 instanceof FormMutationError)
      throw new ProtocolError(error2.code ?? "workflow_form_build_failed", error2.message);
    throw error2;
  }
}

// dist/cli/main.js
function summary(run) {
  const attempts = run.steps.map(currentAttempt);
  const status = attempts.some((a) => a.state === "WaitingManual") ? "Unknown" : run.cancelled ? "Cancelled" : attempts.some((a) => a.state === "Submitting") ? "Accepted" : attempts.some((a) => a.state === "Failed") ? "Failed" : attempts.every((a) => a.state === "Succeeded") ? "Succeeded" : "Ready";
  return {
    status,
    retryDisposition: ["Unknown", "Accepted"].includes(status) ? "manual" : "none",
    runId: run.identity.runId,
    planRef: run.identity.planRef,
    planHash: run.identity.planHash,
    revision: run.revision,
    cancelled: run.cancelled,
    steps: run.steps.map((step) => {
      const a = currentAttempt(step);
      return {
        stepKey: step.definition.stepKey,
        attempt: a.attempt,
        operationId: a.operationId,
        state: a.state,
        evidenceLevel: a.evidenceLevel,
        ...a.prepared?.objectPlanHash ? { objectPlanHash: a.prepared.objectPlanHash } : {},
        ...a.prepared ? {
          artifactHash: a.prepared.kind === "PreparedView" ? a.prepared.view.artifactHash : a.prepared.request.requestHash,
          payloadHash: a.prepared.payloadHash,
          snapshotRefs: a.prepared.snapshots.map((s) => s.ref)
        } : {},
        ...a.fileAction ? { actionRef: a.fileAction.actionRef } : {},
        ...a.result ? { result: a.result } : {},
        ...a.pausedBy ? { pausedBy: a.pausedBy } : {}
      };
    })
  };
}
function exitCode(status) {
  return status === "Accepted" ? 2 : ["Unknown", "WaitingIdentity"].includes(String(status)) ? 3 : status === "Unsupported" ? 4 : ["Failed", "Cancelled", "RepairRequired"].includes(String(status)) ? 1 : 0;
}
function required2(value, path) {
  requireValue(value !== void 0, "MissingInput", path);
  return value;
}
var keys = {
  ...SERVICE_PORTAL_LIFECYCLE_INPUTS,
  ...SCOPED_REPORT_LIFECYCLE_INPUTS,
  ...LIST_WRITE_CLI_COMMAND_INPUTS,
  [LIST_WRITE_CLI_COMMANDS.claim]: [...LIST_WRITE_CLI_COMMAND_INPUTS[LIST_WRITE_CLI_COMMANDS.claim], "approvedRequestHash"],
  [LIST_WRITE_CLI_COMMANDS.accept]: [...LIST_WRITE_CLI_COMMAND_INPUTS[LIST_WRITE_CLI_COMMANDS.accept], "readback"],
  ...AGENT_RUNTIME_COMMAND_INPUTS,
  ...BUSINESS_COMPONENT_COMMAND_INPUTS,
  ...OBJECT_PLAN_COMMAND_INPUTS,
  ...managedUpdateInputs,
  ...WORKFLOW_HOST_COMMAND_INPUTS,
  [APP_CHAT_HOST_COMMAND]: APP_CHAT_HOST_COMMAND_INPUTS,
  "permissions store-capabilities": ["identity"],
  "permissions store-prepare": ["identity", "revision", "stepKey", "attempt", "permissionInput", "permissionTools"],
  "permissions store-verify": ["identity", "revision", "stepKey", "attempt", "response"],
  "permissions store-restore": ["identity", "revision", "stepKey", "attempt"],
  "permissions store-handoff": ["identity", "revision", "stepKey", "attempt"],
  "permissions store-dispatch-gate": ["identity", "revision", "action"],
  "permissions store-accept-response": ["identity", "revision", "action", "response"],
  "permissions store-readback": ["identity", "revision", "stepKey", "attempt"],
  "permissions store-accept-readback": ["identity", "revision", "action", "response"],
  "permissions store-new-attempt": ["identity", "revision", "stepKey", "attempt"],
  "release status": ["availableHostTools"],
  "agent store-prepare-save-create": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "akAgentSaveInput"],
  "agent store-prepare-save-update": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "akAgentSaveInput"],
  "agent store-save-handoff": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "agent store-save-dispatch-gate": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "agent store-accept-save-response": ["identity", "revision", "action", "response", "akAgentAllowedScopes"],
  "agent store-confirmed-save": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "copilot store-prepare-save-create": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "akAgentSaveInput"],
  "copilot store-prepare-save-update": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "akAgentSaveInput"],
  "copilot store-save-handoff": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "copilot store-save-dispatch-gate": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "copilot store-accept-save-response": ["identity", "revision", "action", "response", "akAgentAllowedScopes"],
  "copilot store-confirmed-save": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "agent store-capabilities": ["identity"],
  "agent store-restore": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "agent store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "agent store-claim-simulation": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "agent store-dispatch-gate": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "agent store-accept-simulated-response": ["identity", "revision", "action", "response", "akAgentAllowedScopes"],
  "agent store-prepare-update": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "agentUpdateInput"],
  "agent capabilities": ["akAgentConnection"],
  "agent submit-handoff": ["akAgentConnection"],
  "agent prepare-create": ["akAgentConnection", "agentCreateInput", "akAgentSource", "akAgentAllowedScopes"],
  "agent prepare-update": ["akAgentConnection", "agentUpdateInput", "akAgentSource", "akAgentAllowedScopes"],
  "agent prepare-create-snapshot": ["akAgentConnection", "agentCreateInput", "akAgentSource", "akAgentAllowedScopes"],
  "agent prepare-update-snapshot": ["akAgentConnection", "agentUpdateInput", "akAgentSource", "akAgentAllowedScopes"],
  "agent restore-preparation": ["akAgentConnection", "akAgentSnapshot", "akAgentSource", "akAgentAllowedScopes"],
  "copilot store-capabilities": ["identity"],
  "copilot store-restore": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "copilot store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "akAgentAllowedScopes"],
  "copilot store-claim-simulation": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "copilot store-dispatch-gate": ["identity", "revision", "action", "akAgentAllowedScopes"],
  "copilot store-accept-simulated-response": ["identity", "revision", "action", "response", "akAgentAllowedScopes"],
  "copilot store-prepare-update": ["identity", "revision", "stepKey", "attempt", "akAgentSource", "akAgentAllowedScopes", "akAgentParentApp", "copilotUpdateInput"],
  "copilot capabilities": ["akAgentConnection"],
  "copilot submit-handoff": ["akAgentConnection"],
  "copilot prepare-create": ["akAgentConnection", "copilotCreateInput", "akAgentSource", "akAgentAllowedScopes"],
  "copilot prepare-update": ["akAgentConnection", "copilotUpdateInput", "akAgentSource", "akAgentAllowedScopes"],
  "copilot prepare-create-snapshot": ["akAgentConnection", "copilotCreateInput", "akAgentSource", "akAgentAllowedScopes"],
  "copilot prepare-update-snapshot": ["akAgentConnection", "copilotUpdateInput", "akAgentSource", "akAgentAllowedScopes"],
  "copilot restore-preparation": ["akAgentConnection", "akAgentSnapshot", "akAgentSource", "akAgentAllowedScopes"],
  "dashboard capabilities": ["dashboardConnection"],
  "dashboard prepare-create": ["dashboardConnection", "dashboardCreateInput", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard prepare-update": ["dashboardConnection", "dashboardUpdateInput", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard submit-handoff": ["dashboardConnection"],
  "dashboard prepare-create-snapshot": ["dashboardConnection", "dashboardCreateInput", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard prepare-update-snapshot": ["dashboardConnection", "dashboardUpdateInput", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard restore-preparation": ["dashboardConnection", "dashboardSnapshot", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard prepare-native-update": ["dashboardConnection", "dashboardNativeInput", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard restore-native-context": ["dashboardConnection", "dashboardPreparation", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard store-prepare-save-create": ["identity", "revision", "stepKey", "attempt", "dashboardSaveInput", "dashboardParentApp", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard store-prepare-save-update": ["identity", "revision", "stepKey", "attempt", "dashboardSaveInput", "dashboardParentApp", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard store-save-handoff": ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
  "dashboard store-save-dispatch-gate": ["identity", "revision", "action", "dashboardAllowedScopes"],
  "dashboard store-accept-save-response": ["identity", "revision", "action", "response", "dashboardAllowedScopes"],
  "dashboard store-confirmed-save": ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
  "dashboard store-capabilities": ["identity"],
  "dashboard store-prepare-update": ["identity", "revision", "stepKey", "attempt", "dashboardNativeInput", "dashboardParentApp", "dashboardSource", "dashboardAllowedScopes"],
  "dashboard store-restore": ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
  "dashboard store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
  "dashboard store-claim-simulation": ["identity", "revision", "action", "dashboardAllowedScopes"],
  "dashboard store-accept-simulated-response": ["identity", "revision", "action", "response", "dashboardAllowedScopes"],
  "dashboard store-dispatch-gate": ["identity", "revision", "action", "dashboardAllowedScopes"],
  "data-report prepare-parent-create": ["dataReportConnection", "dataReportParentInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report prepare-parent-rename": ["dataReportConnection", "dataReportParentInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report restore-parent-context": ["dataReportConnection", "dataReportParentContext", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-prepare-parent-create": ["identity", "revision", "stepKey", "attempt", "dataReportParentInput", "dataReportParentApp", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-prepare-parent-rename": ["identity", "revision", "stepKey", "attempt", "dataReportParentInput", "dataReportParentApp", "dataReportSource", "dataReportAllowedScopes"],
  "data-report capabilities": ["dataReportConnection"],
  "data-report prepare-graph": ["dataReportSource", "dataReportAllowedScopes", "dataReportGraphInput"],
  "data-report graph-source-preflight": ["response"],
  "data-report prepare-graph-save": ["dataReportSource", "dataReportAllowedScopes", "dataReportGraphSaveInput"],
  "data-report prepare-create": ["dataReportConnection", "dataReportCreateInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report prepare-update": ["dataReportConnection", "dataReportUpdateInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report prepare-create-snapshot": ["dataReportConnection", "dataReportCreateInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report prepare-update-snapshot": ["dataReportConnection", "dataReportUpdateInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report restore-preparation": ["dataReportConnection", "dataReportSnapshot", "dataReportSource", "dataReportAllowedScopes"],
  "data-report prepare-native-update": ["dataReportConnection", "dataReportNativeInput", "dataReportSource", "dataReportAllowedScopes"],
  "data-report restore-native-context": ["dataReportConnection", "dataReportPreparation", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-prepare-draft-create": ["identity", "revision", "stepKey", "attempt", "dataReportDraftInput", "dataReportParentApp", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-prepare-draft-rename": ["identity", "revision", "stepKey", "attempt", "dataReportDraftInput", "dataReportParentApp", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-draft-handoff": ["identity", "revision", "stepKey", "attempt", "dataReportAllowedScopes"],
  "data-report store-draft-dispatch-gate": ["identity", "revision", "action", "dataReportAllowedScopes"],
  "data-report store-accept-draft-response": ["identity", "revision", "action", "response", "dataReportAllowedScopes"],
  "data-report store-confirmed-draft": ["identity", "revision", "stepKey", "attempt", "dataReportAllowedScopes"],
  "data-report store-capabilities": ["identity"],
  "data-report store-prepare-update": ["identity", "revision", "stepKey", "attempt", "dataReportNativeInput", "dataReportParentApp", "dataReportSource", "dataReportAllowedScopes"],
  "data-report store-restore": ["identity", "revision", "stepKey", "attempt", "dataReportAllowedScopes"],
  "data-report store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "dataReportAllowedScopes"],
  "data-report store-claim-simulation": ["identity", "revision", "action", "dataReportAllowedScopes"],
  "data-report store-accept-simulated-response": ["identity", "revision", "action", "response", "dataReportAllowedScopes"],
  "data-report store-dispatch-gate": ["identity", "revision", "action", "dataReportAllowedScopes"],
  "data-report submit-handoff": ["dataReportConnection"],
  "form-report capabilities": ["formReportConnection"],
  "form-report prepare-create": ["formReportConnection", "formReportCreateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-update": ["formReportConnection", "formReportUpdateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-create-snapshot": ["formReportConnection", "formReportCreateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-update-snapshot": ["formReportConnection", "formReportUpdateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report restore-preparation": ["formReportConnection", "formReportSnapshot", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-native-update": ["formReportConnection", "formReportNativeInput", "formReportSource", "formReportAllowedScopes"],
  "form-report restore-native-context": ["formReportConnection", "formReportPreparation", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-real-create": ["formReportConnection", "formReportRealCreateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report prepare-real-update": ["formReportConnection", "formReportRealUpdateInput", "formReportSource", "formReportAllowedScopes"],
  "form-report restore-real-context": ["formReportConnection", "formReportRealContext", "formReportSource", "formReportAllowedScopes"],
  "form-report store-prepare-real-create": ["identity", "revision", "stepKey", "attempt", "formReportRealCreateInput", "formReportParentApp", "formReportSource", "formReportAllowedScopes"],
  "form-report store-prepare-real-update": ["identity", "revision", "stepKey", "attempt", "formReportRealUpdateInput", "formReportParentApp", "formReportSource", "formReportAllowedScopes"],
  "form-report store-prepare-status-repair": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes", "formReportSource", "formReportParentApp", "formReportStatusRepairInput"],
  "form-report store-prepare-draft-create": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes", "formReportDraftCreateInput", "formReportDraftComponents", "formReportDraftAllocation", "formReportSource", "formReportParentApp"],
  "form-report store-prepare-draft-rename": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes", "formReportDraftRenameInput", "formReportSource", "formReportParentApp"],
  "form-report store-draft-handoff": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes"],
  "form-report store-confirmed-draft": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes"],
  "form-report store-draft-dispatch-gate": ["identity", "revision", "action", "formReportAllowedScopes"],
  "form-report store-accept-draft-response": ["identity", "revision", "action", "formReportAllowedScopes", "response"],
  "form-report store-capabilities": ["identity"],
  "form-report store-prepare-update": ["identity", "revision", "stepKey", "attempt", "formReportNativeInput", "formReportParentApp", "formReportSource", "formReportAllowedScopes"],
  "form-report store-restore": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes"],
  "form-report store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "formReportAllowedScopes"],
  "form-report store-claim-simulation": ["identity", "revision", "action", "formReportAllowedScopes"],
  "form-report store-accept-simulated-response": ["identity", "revision", "action", "response", "formReportAllowedScopes"],
  "form-report store-dispatch-gate": ["identity", "revision", "action", "formReportAllowedScopes"],
  "form-report submit-handoff": ["formReportConnection"],
  "document capabilities": ["identity"],
  "document prepare": ["identity", "revision", "stepKey", "attempt", "documentInput", "documentReads", "snapshots"],
  "document restore-prepared": ["identity", "revision", "stepKey", "attempt"],
  "document verify-create": ["identity", "revision", "stepKey", "attempt", "documentReadback"],
  "document submit-handoff": ["identity", "revision", "stepKey", "attempt"],
  "document dispatch-gate": ["identity", "revision", "action"],
  "document accept-response": ["identity", "revision", "action", "response"],
  "app store-prepare-create": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appReads", "appCreateInput"],
  "app store-prepare-settings": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appSettingsInput", "response"],
  "app store-prepare-resources": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appResourceInput", "appResourceBaseline"],
  "app store-submit-handoff": ["identity", "revision", "stepKey", "attempt", "appAllowedScopes", "response", "compactAppResult"],
  "app store-dispatch-gate": ["identity", "revision", "action", "appAllowedScopes", "compactAppResult", "availableHostTools"],
  "app store-accept-response": ["identity", "revision", "action", "response", "appAllowedScopes"],
  "app store-resolve-identity": ["identity", "revision", "stepKey", "response"],
  "app store-confirmed-identity": ["identity", "stepKey"],
  "app capabilities": ["appConnection"],
  "scheduled decode": ["scheduledResource"],
  "bundle decode": ["bundleResource"],
  "bundle store-capabilities": ["identity"],
  "bundle store-prepare-update": ["identity", "revision", "stepKey", "attempt", "bundleStoreSource", "bundleStoreScopes", "bundleStoreParentApp", "bundleStoreTarget", "bundleStorePreparation"],
  "bundle store-prepare-create": ["identity", "revision", "stepKey", "attempt", "bundleStoreSource", "bundleStoreScopes", "bundleStoreParentApp", "bundleStoreTarget", "bundleStorePreparation"],
  "bundle store-restore": ["identity", "revision", "stepKey", "attempt", "bundleStoreScopes"],
  "bundle store-submit-handoff": ["identity", "revision", "stepKey", "attempt", "bundleStoreScopes"],
  "bundle store-dispatch-gate": ["identity", "revision", "action", "bundleStoreScopes", "freshBundle"],
  "bundle store-accept-response": ["identity", "revision", "action", "response", "bundleStoreScopes"],
  "bundle store-confirmed-source": ["identity", "revision", "stepKey", "attempt", "bundleStoreScopes"],
  "workflow store-capabilities": ["identity"],
  "workflow store-prepare-create": ["identity", "revision", "stepKey", "attempt", "workflowSource", "workflowAllowedScopes", "workflowParentApp", "workflowReads", "workflowCreateInput"],
  "workflow store-prepare-rename": ["identity", "revision", "stepKey", "attempt", "workflowSource", "workflowAllowedScopes", "workflowParentApp", "workflowRenameInput"],
  "workflow store-prepare-native-create": ["identity", "revision", "stepKey", "attempt", "workflowSource", "workflowAllowedScopes", "workflowParentApp", "workflowReads", "workflowCreateInput"],
  "workflow store-prepare-native-rename": ["identity", "revision", "stepKey", "attempt", "workflowSource", "workflowAllowedScopes", "workflowParentApp", "workflowRenameInput"],
  "workflow store-submit-handoff": ["identity", "revision", "stepKey", "attempt", "workflowAllowedScopes"],
  "workflow store-accept-response": ["identity", "revision", "action", "response", "workflowAllowedScopes"],
  "workflow store-confirmed-source": ["identity", "revision", "stepKey", "attempt", "workflowAllowedScopes"],
  "workflow store-lifecycle-initialize": ["identity", "revision", "stepKey", "attempt", "workflowAllowedScopes", "workflowLifecycleInput"],
  "workflow store-lifecycle-next": ["identity", "revision", "workflowAllowedScopes"],
  "workflow store-lifecycle-accept": ["identity", "revision", "workflowAllowedScopes", "lifecycleActionRef", "response"],
  "workflow store-restore": ["identity", "revision", "stepKey", "attempt", "workflowAllowedScopes"],
  "workflow store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "workflowAllowedScopes"],
  "workflow store-claim-simulation": ["identity", "revision", "action", "workflowAllowedScopes"],
  "workflow store-accept-simulated-response": ["identity", "revision", "action", "response", "workflowAllowedScopes"],
  "workflow store-dispatch-gate": ["identity", "revision", "action", "workflowAllowedScopes"],
  "workflow capabilities": ["workflowConnection"],
  "workflow initialize-definition": ["workflowSource", "workflowAllowedScopes", "workflowInitialization"],
  "workflow prepare": ["workflowInput"],
  "workflow prepare-definition": ["workflowConnection", "workflowSource", "workflowAllowedScopes", "workflowReads", "workflowDefinitionInput"],
  "workflow validate-formula": ["workflowSource", "workflowAllowedScopes", "workflowFormula"],
  "workflow compile-expression": ["workflowExpression"],
  "workflow prepare-native-create": ["workflowConnection", "workflowSource", "workflowAllowedScopes", "workflowReads", "workflowCreateInput"],
  "workflow prepare-native-rename": ["workflowConnection", "workflowSource", "workflowAllowedScopes", "workflowRenameInput"],
  "workflow restore-native-context": ["workflowConnection", "workflowSource", "workflowAllowedScopes", "workflowPreparation"],
  "workflow submit-handoff": ["workflowConnection"],
  "data-report publication-contracts": [],
  "data-report publication-prepare": ["identity", "revision", "dataReportPublicationTarget", "dataReportPublicationRead"],
  "data-report publication-claim": ["identity", "revision", "dataReportPublicationTarget", "dataReportPublicationRead", "dataReportPublicationRequestHash"],
  "data-report publication-accept": ["identity", "dataReportPublicationTarget", "dataReportPublicationActionRef", "dataReportPublicationRequestHash", "response"],
  "data-report publication-status": ["identity", "dataReportPublicationTarget"],
  "app prepare-create": ["appConnection", "appReads", "appCreateInput", "appSource", "appAllowedScopes"],
  "app prepare-settings": ["appConnection", "appSettingsInput", "appSource", "appAllowedScopes"],
  "app prepare-portal-settings": ["appConnection", "portalSettingsInput", "appSource", "appAllowedScopes"],
  "app prepare-resources": ["appConnection", "appResourceInput", "appResourceBaseline", "appSource", "appAllowedScopes"],
  "app prepare-create-context": ["appConnection", "appReads", "appCreateInput", "appSource", "appAllowedScopes"],
  "app restore-create-context": ["appConnection", "appPreparation", "appSource", "appAllowedScopes"],
  "app bind-create-response": ["appConnection", "appPreparation", "appAction", "appAllowedScopes"],
  "app analyze-create-response": ["appConnection", "appResponseContext", "appAction", "response", "appAllowedScopes"],
  "app submit-handoff": ["appConnection"],
  "app summary": ["appConnection", "appPlan"],
  "app component-result": ["appConnection", "appPlan", "stepKey", "runId", "childStepKey", "attempt"],
  "list init": ["identity", "listPlan"],
  "list create-preflight": ["listPlan", "listDefaultOperations", "listPreflightContracts", "additions"],
  "list continuation": ["identity", "listPlan"],
  "list claim-next": ["identity", "listPlan", "revision"],
  "list accept-next": ["identity", "listPlan", "revision", "action", "response", "hostDurationMs"],
  "list reconcile-create": ["identity", "listPlan", "revision", "listCreateReadback"],
  "list reconcile-default": ["identity", "listPlan", "revision", "stepKey", "listDefaultReadback"],
  "list reconcile-fields": ["identity", "listPlan", "revision", "listFieldsReadback"],
  "list verify-create": ["identity", "listPlan", "listReadback"],
  "list prepare-create": ["identity", "listPlan", "revision", "listCreateReads", "snapshots", "listDefaultTitles"],
  "list prepare-standard-child": ["identity", "listPlan", "revision", "listChildReads", "listDefaultTitles"],
  "list restore-create": ["identity", "listPlan", "revision"],
  "list submit-handoff": ["identity", "listPlan", "revision"],
  "list dispatch-gate": ["identity", "listPlan", "revision", "action"],
  "list accept-response": ["identity", "listPlan", "revision", "action", "response"],
  "list draft": ["identity", "listPlan"],
  "list next": ["identity", "listPlan"],
  "list summary": ["identity", "listPlan"],
  "list attach-defaults": ["identity", "listPlan", "revision", "listMetadata", "listMissingViewId"],
  "list initialize-children": ["identity", "listPlan", "revision", "listMetadata", "listChildIdentities"],
  "list resume": ["identity", "listPlan", "revision"],
  "list repair": ["identity", "listPlan", "revision", "stepKey", "attempt"],
  "list fields": ["identity", "listPlan"],
  "list form": ["identity", "listPlan"],
  "list notification-scope": ["identity", "listPlan"],
  "list child-context": ["identity", "listPlan", "revision", "stepKey", "attempt"],
  "list bind-child-reads": ["identity", "listPlan", "revision", "stepKey", "attempt", "listChildReads", "snapshots"],
  "list prepare-child": ["identity", "listPlan", "revision", "stepKey", "attempt", "listChildReads", "listChildInput", "snapshots"],
  "list restore-child": ["identity", "listPlan", "revision", "stepKey", "attempt"],
  "bundle capabilities": ["bundleConnection"],
  "bundle prepare": ["bundleConnection", "bundleReads", "bundleInput", "bundleSource", "bundleAllowedScopes"],
  "bundle prepare-native-create": ["bundleConnection", "bundleReads", "bundleNativeCreateInput", "bundleSource", "bundleAllowedScopes"],
  "bundle prepare-native-title-update": ["bundleConnection", "bundleNativeTitleInput", "bundleSource", "bundleAllowedScopes"],
  "bundle restore-native-context": ["bundleConnection", "bundlePreparation", "bundleSource", "bundleAllowedScopes"],
  "bundle submit-handoff": ["bundleConnection"],
  "scheduled capabilities": ["scheduledConnection"],
  "scheduled prepare-create": ["scheduledConnection", "scheduledReads", "scheduledInput", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-update": ["scheduledConnection", "scheduledTarget", "scheduledBaseline", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-create-snapshot": ["scheduledConnection", "scheduledReads", "scheduledInput", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-update-snapshot": ["scheduledConnection", "scheduledTarget", "scheduledBaseline", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled restore-preparation": ["scheduledConnection", "scheduledSnapshot", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-native-rename": ["scheduledConnection", "scheduledRenameInput", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled restore-native-context": ["scheduledConnection", "scheduledPreparation", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-native-create": ["scheduledConnection", "scheduledCreateCarrierInput", "scheduledReads", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled prepare-native-carrier-rename": ["scheduledConnection", "scheduledRenameInput", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled restore-construction": ["scheduledConnection", "scheduledConstruction", "scheduledSource", "scheduledAllowedScopes"],
  "scheduled store-prepare-create": ["identity", "revision", "stepKey", "attempt", "scheduledSource", "scheduledAllowedScopes", "scheduledParentApp", "scheduledCreateCarrierInput", "scheduledReads"],
  "scheduled store-prepare-carrier-rename": ["identity", "revision", "stepKey", "attempt", "scheduledSource", "scheduledAllowedScopes", "scheduledParentApp", "scheduledRenameInput"],
  "scheduled store-capabilities": ["identity"],
  "scheduled store-prepare-draft-create": ["identity", "revision", "stepKey", "attempt", "scheduledSource", "scheduledAllowedScopes", "scheduledParentApp", "scheduledCreateCarrierInput", "scheduledReads", "scheduledAllocation"],
  "scheduled store-prepare-draft-rename": ["identity", "revision", "stepKey", "attempt", "scheduledSource", "scheduledAllowedScopes", "scheduledParentApp", "scheduledRenameInput", "scheduledConfirmedCreate", "scheduledBaselineRead"],
  "scheduled store-draft-handoff": ["identity", "revision", "stepKey", "attempt", "scheduledAllowedScopes"],
  "scheduled store-draft-dispatch-gate": ["identity", "revision", "action", "scheduledAllowedScopes"],
  "scheduled store-accept-draft-response": ["identity", "revision", "action", "response", "scheduledAllowedScopes"],
  "scheduled store-confirmed-draft": ["identity", "revision", "stepKey", "attempt", "scheduledAllowedScopes"],
  "scheduled store-prepare-rename": ["identity", "revision", "stepKey", "attempt", "scheduledSource", "scheduledAllowedScopes", "scheduledParentApp", "scheduledRenameInput"],
  "scheduled store-restore": ["identity", "revision", "stepKey", "attempt", "scheduledAllowedScopes"],
  "scheduled store-simulation-handoff": ["identity", "revision", "stepKey", "attempt", "scheduledAllowedScopes"],
  "scheduled store-claim-simulation": ["identity", "revision", "action", "scheduledAllowedScopes"],
  "scheduled store-accept-simulated-response": ["identity", "revision", "action", "response", "scheduledAllowedScopes"],
  "scheduled store-dispatch-gate": ["identity", "revision", "action", "scheduledAllowedScopes"],
  "scheduled submit-handoff": ["scheduledConnection"],
  "notification bind-reads": ["identity", "revision", "stepKey", "attempt", "notificationOperation", "notificationReads", "snapshots"],
  "notification prepare": ["identity", "revision", "stepKey", "attempt", "notificationOperation", "notificationReads", "snapshots", "notificationInput"],
  "notification prepare-update": ["identity", "revision", "stepKey", "attempt", "notificationOperation", "notificationReads", "snapshots", "createStepKey", "createAttempt", "baselineDirectory"],
  "notification submit-handoff": ["identity", "revision", "stepKey", "attempt", "notificationOperation"],
  "notification dispatch-gate": ["identity", "revision", "action", "notificationOperation"],
  "notification accept-response": ["identity", "revision", "action", "response", "notificationOperation"],
  "notification baseline-prepare": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory", "snapshot"],
  "notification baseline-dispatch": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory"],
  "notification baseline-accept": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory", "baselineAction", "response"],
  "public-form edit": ["identity", "publicFormTarget", "publicFormReads", "publicFormUpdateInput", "snapshots", "editSummary", "review"],
  "public-form capabilities": ["identity", "publicFormOperation"],
  "public-form bind-reads": ["identity", "revision", "stepKey", "attempt", "publicFormOperation", "publicFormReads", "snapshots"],
  "public-form prepare": ["identity", "revision", "stepKey", "attempt", "publicFormOperation", "publicFormReads", "snapshots", "publicFormInput"],
  "public-form prepare-update": ["identity", "revision", "stepKey", "attempt", "publicFormOperation", "publicFormReads", "snapshots", "createStepKey", "createAttempt", "baselineDirectory", "publicFormUpdateInput"],
  "public-form restore-prepared": ["identity", "revision", "stepKey", "attempt", "publicFormOperation"],
  "public-form submit-handoff": ["identity", "revision", "stepKey", "attempt", "publicFormOperation"],
  "public-form dispatch-gate": ["identity", "revision", "action", "publicFormOperation"],
  "public-form accept-response": ["identity", "revision", "action", "response", "publicFormOperation"],
  "public-form baseline-prepare": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory", "snapshot"],
  "public-form baseline-dispatch": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory"],
  "public-form baseline-accept": ["identity", "revision", "createStepKey", "createAttempt", "baselineDirectory", "publicFormBaselineAction", "response"],
  "form bind-reads": ["identity", "revision", "stepKey", "attempt", "formOperation", "formReads", "snapshots", "listPlan"],
  "form prepare": ["identity", "revision", "stepKey", "attempt", "formOperation", "formReads", "snapshots", "formInput", "listPlan"],
  "form prepare-existing-fields": ["identity", "revision", "stepKey", "attempt", "formOperation", "formReads", "snapshots", "existingFieldsFormInput"],
  "form prepare-update": ["identity", "revision", "stepKey", "attempt", "formOperation", "formReads", "snapshots", "formUpdateInput", "listPlan"],
  "form restore-prepared": ["identity", "revision", "stepKey", "attempt", "formOperation", "listPlan"],
  "form verify-readback": ["identity", "revision", "stepKey", "attempt", "formOperation", "listPlan", "response"],
  "form prepare-display": ["identity", "revision", "stepKey", "attempt", "formOperation", "formReads", "snapshots", "formStepKey", "formAttempt", "listPlan"],
  "form submit-handoff": ["identity", "revision", "stepKey", "attempt", "formOperation", "listPlan"],
  "form dispatch-gate": ["identity", "revision", "action", "formOperation", "listPlan"],
  "form accept-response": ["identity", "revision", "action", "response", "formOperation", "listPlan"],
  "fields bind-reads": ["identity", "revision", "stepKey", "attempt", "fieldsReads", "snapshots"],
  "fields prepare": ["identity", "revision", "stepKey", "attempt", "fieldsReads", "snapshots", "additions", "approved"],
  "fields submit-handoff": ["identity", "revision", "stepKey", "attempt"],
  "fields dispatch-gate": ["identity", "revision", "action"],
  "fields reconcile": ["identity", "revision", "stepKey", "attempt", "listFieldsReadback"],
  "fields accept-response": ["identity", "revision", "action", "response"],
  "native read-handoff": ["identity", "revision", "stepKey", "attempt", "nativeOperation", "snapshots"],
  "native read-layout-handoff": ["identity", "revision", "stepKey", "attempt", "nativeOperation", "snapshots"],
  "native layout-neighbor-read-handoff": ["identity", "revision", "reads"],
  "native decode-read": ["identity", "revision", "nativeOperation", "reads"],
  "native prepare-create": ["identity", "revision", "stepKey", "attempt", "viewInput", "reads", "snapshots"],
  "native prepare-layout-create": ["identity", "revision", "stepKey", "attempt", "viewInput", "reads", "snapshots"],
  "native prepare-update": ["identity", "revision", "stepKey", "attempt", "viewInput", "reads", "snapshots"],
  "native prepare-layout-update": ["identity", "revision", "stepKey", "attempt", "viewLayoutUpdateInput", "reads", "snapshots"],
  "native submit-handoff": ["identity", "revision", "stepKey", "attempt", "nativeOperation"],
  "native dispatch-gate": ["identity", "revision", "nativeOperation", "action"],
  "native accept-response": ["identity", "revision", "nativeOperation", "action", "response"],
  capabilities: ["host"],
  resources: ["builderAgentType", "operation", "path", "query", "page", "offset", "length"],
  "resources snapshot-create": ["builderAgentType"],
  "run init": ["identity", "steps"],
  "run status": ["runId", "environment"],
  "run resume": ["identity", "revision", "writerOwnerId", "recoveryToken"],
  "run cancel": ["identity", "revision"],
  "run new-attempt": ["identity", "revision", "stepKey", "attempt"],
  "view prepare": ["identity", "revision", "stepKey", "attempt", "value", "fixedRequest", "host"],
  "read handoff": ["identity", "revision", "stepKey", "attempt", "host", "snapshots"],
  "submit handoff": ["identity", "revision", "stepKey", "attempt", "host"],
  "prepared handoff": ["identity", "revision", "stepKey", "attempt", "host"],
  "accept-receipt": ["identity", "revision", "receipt"],
  "diagnostics status": ["runId", "environment"],
  "diagnostics logs": ["diagnostics", "environment"],
  "diagnostics export": ["diagnostics", "outputDirectory", "runId", "environment"],
  "builder profile": ["builderAgentType"],
  "builder form-compose": ["formDesign"],
  "builder dashboard-layout": ["dashboardLayout"],
  "builder control-styles": ["controlStyle"],
  "builder validate-custom-code": ["customCode"]
};
var publicationSourceInputs = [
  "akAgentSource",
  "appSource",
  "bundleSource",
  "bundleStoreSource",
  "dashboardSource",
  "dataReportSource",
  "formReportSource",
  "scheduledSource",
  "workflowSource"
];
var cliCommandNames = Object.freeze(Object.keys(keys).sort());
async function executeCreationPlans(plans, projectRoot, logger, release, host, signal) {
  const completed = [];
  for await (const planId of plans) {
    const result = await runCreationPlan(planId, release, host, (command, input2) => executeCli(command, input2, projectRoot, logger, release, signal), signal);
    if (result.status !== "ReceiptsConfirmed")
      return { ...result, planId, completed };
    completed.push({ ...result, planId });
  }
  return { status: completed.length ? "ReceiptsConfirmed" : "Empty", completed };
}
async function executeCli(command, input2, projectRoot, logger, release, signal, hostServices = {}) {
  return executeCommand(command, input2, projectRoot, logger, release, signal, hostServices);
}
async function executeCommand(command, input2, projectRoot, logger, release, signal, hostServices, approvedPlan) {
  requireValue(Object.hasOwn(keys, command), "UnknownCommand", "command");
  const notificationContext = command.startsWith("notification ") || ["list bind-child-reads", "list prepare-child", "list restore-child"].includes(command);
  exact(input2, [], [...keys[command], "directory", ...notificationContext ? ["notificationAuthoritySource"] : []], "input");
  if (release)
    assertCliRelease(release, command, input2);
  if (Object.hasOwn(OBJECT_PLAN_COMMAND_INPUTS, command))
    return executeObjectPlanCommand(command, input2, projectRoot, release, keys, (prepareCommand, prepareInput, plan2) => executeCommand(prepareCommand, prepareInput, projectRoot, logger, release, signal, hostServices, plan2), signal, {
      ...hostServices.creationHost ? { host: hostServices.creationHost } : {},
      execute: (next, args) => executeCommand(next, args, projectRoot, logger, release, signal, hostServices)
    });
  if (command === "public-form edit") {
    return editPublicForm(input2, (next, args) => executeCommand(next, args, projectRoot, logger, release, signal, hostServices));
  }
  const planning = cliObjectPlanPublication(release);
  const saveActions = planning ? release?.hostActions?.filter((action) => action.path.handoff) : void 0;
  requireValue(approvedPlan || !saveActions?.some((action) => action.path.prepare.includes(command)) && !(planning && (command === "report-designer prepare-data-report-create" || command === BUSINESS_COMPONENT_COMMANDS.prepareDefinition || command === WORKFLOW_MCP_DRAFT_PREPARE)), "ObjectPlanApprovalRequired", "command");
  if (command === APP_CHAT_HOST_COMMAND)
    return executeAppChatHostCommand(input2, release, hostServices, signal);
  if (command === "resources" || command.startsWith("builder ") || command.startsWith("permissions ") || command.startsWith("agent ") || command.startsWith("copilot ") || command.startsWith("list ") || command.startsWith("document ") || command.startsWith("scheduled ") || command.startsWith("form-report ") || command.startsWith("data-report ") || command.startsWith("dashboard ")) {
    assertJson(input2);
    input2 = deepFreeze(structuredClone(input2));
  }
  if (command.startsWith("form-report ") && !["form-report store-accept-simulated-response", "form-report store-accept-draft-response"].includes(command) || command.startsWith("data-report ") && !["data-report store-accept-simulated-response", "data-report store-accept-draft-response", "data-report publication-accept"].includes(command))
    signal?.throwIfAborted();
  if ((command.startsWith("agent ") || command.startsWith("copilot ")) && command !== AGENT_RUNTIME_COMMANDS.accept && !command.endsWith("store-accept-simulated-response") && !command.endsWith("store-accept-save-response"))
    signal?.throwIfAborted();
  if (command.startsWith("dashboard ") && !["dashboard store-accept-simulated-response", "dashboard store-accept-save-response"].includes(command))
    signal?.throwIfAborted();
  if (command.startsWith("scheduled ") && !["scheduled store-accept-simulated-response", "scheduled store-accept-draft-response", "scheduled publication-accept"].includes(command))
    signal?.throwIfAborted();
  if (command.startsWith("document ") && command !== "document accept-response")
    signal?.throwIfAborted();
  if (command === "release status" || command === "app store-dispatch-gate") {
    const tools = input2.availableHostTools;
    requireValue(tools === void 0 || Array.isArray(tools) && tools.every((name) => typeof name === "string" && name.length > 0), "InvalidHostToolInventory", "availableHostTools");
  }
  if (command === "release status") {
    exact(input2, [], ["availableHostTools"], "input");
    return {
      ...cliReleaseStatus(release, hostServices.builderDesignPlan, input2.availableHostTools),
      ...release?.commands.includes("plan execute") ? { creationExecution: creationExecution(release, hostServices.creationHost) } : {}
    };
  }
  if (release && isNewResourcePreparation(command)) {
    const sources = publicationSourceInputs.filter((key2) => keys[command].includes(key2) && input2[key2] === void 0);
    if (sources.length) {
      const current = currentCliResourceSource(release);
      input2 = { ...input2, ...Object.fromEntries(sources.map((key2) => [key2, current])) };
    }
  }
  await verifyCliPreparationResources(release, command, input2, projectRoot, signal);
  const openStore = (directory2) => LocalStepStore.open({
    directory: cliRunDirectory(projectRoot, directory2),
    logger,
    ...release ? { publication: release } : {},
    ...approvedPlan ? { objectPlan: approvedPlan } : {},
    requirePlanForHandoff: saveActions?.some((action) => action.path.handoff === command) ?? false,
    requirePlanForNativeClaim: Boolean(planning)
  });
  if (Object.hasOwn(managedUpdateInputs, command)) {
    const id2 = command.startsWith("scheduled ") ? "ScheduledWorkflow/Manage" : "Connection/Update";
    requireValue(release && matchesMcpEndpoint(release) && release.hostActions?.some((action) => action.id === id2), "ManagedActionUnavailable", "release");
    return managedUpdate(command, input2, await openStore(input2.directory), command.startsWith("connection ") ? currentCliResourceCatalog(release) : void 0);
  }
  if (Object.hasOwn(BUSINESS_COMPONENT_COMMAND_INPUTS, command)) {
    requireValue(release && matchesMcpEndpoint(release), "BusinessComponentPublicationRequired", "release");
    const fixed = deepFreeze(structuredClone(input2));
    assertJson(fixed);
    const raw2 = fixed;
    const identity3 = required2(fixed.identity, "identity"), stepKey2 = text(fixed.stepKey, "stepKey");
    const runStore = await openStore(fixed.directory), run = await runStore.loadRun(identity3.runId);
    requireValue(same26(run.identity, identity3), "BusinessComponentRunMismatch", "identity");
    const store2 = new NativeBusinessComponentStore(join21(runStore.directory, "business-components"));
    const catalog = currentCliResourceCatalog(release);
    const adapter2 = new BusinessComponentCliAdapter(store2, catalog, hostServices.businessComponents);
    if (command === BUSINESS_COMPONENT_COMMANDS.accept) {
      return { ...await adapter2.accept(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"), required2(fixed.response, "response")) };
    }
    if (command === BUSINESS_COMPONENT_COMMANDS.status) {
      const call = await store2.restoreClaimed(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"));
      return call ? await adapter2.status(call) ?? { status: "Unknown" } : { status: "NotClaimed" };
    }
    if (command === BUSINESS_COMPONENT_COMMANDS.reconcileSave)
      return { ...await adapter2.reconcileSave(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"), required2(raw2.freshBaselineResponse, "freshBaselineResponse")) };
    signal?.throwIfAborted();
    requireValue(!run.cancelled, "BusinessComponentRunCancelled", "run");
    if (command === BUSINESS_COMPONENT_COMMANDS.claim) {
      const claim = await adapter2.claim(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"), raw2.freshBaselineResponse, raw2.freshModelContractResponse, raw2.availableHostTools);
      const call = businessComponentMcpCall(claim);
      return { status: "Ready", claim, call, nativeInvocation: call };
    }
    const scope2 = object(raw2.scope, "scope");
    requireValue(run.steps.some((step) => "applicationId" in step.definition.target && step.definition.target.applicationId === scope2.applicationId), "BusinessComponentRunMismatch", "scope/applicationId");
    switch (command) {
      case BUSINESS_COMPONENT_COMMANDS.hostSaveArtifact: {
        requireValue(raw2.revision === run.revision, "RevisionConflict", "revision");
        const host2 = hostServices.businessComponents;
        requireValue(host2, "BusinessAgentTrustedHostRequired", "host");
        const intent = object(raw2.agentArtifactIntent, "agentArtifactIntent");
        const profile = intent.componentType === "AIAgent" ? "AkAgent" : intent.componentType === "Copilot" ? "Copilot" : "";
        requireValue(profile, "BusinessComponentKindUnsupported", "agentArtifactIntent.componentType");
        const { allowedScopes } = await catalog.resolveInstruction(profile, signal);
        const context2 = { run: identity3, scope: scope2, actionKey: stepKey2, attempt: raw2.attempt, catalog, allowedScopes };
        const executor = new NativeBusinessComponentExecutor(host2, store2);
        const call = await executor.prepareAgentArtifactTemplate(context2, intent, required2(raw2.agentArtifactTemplate, "agentArtifactTemplate"), signal);
        return { ...await executor.submit(call, signal) };
      }
      case BUSINESS_COMPONENT_COMMANDS.prepareDefinition: {
        if (approvedPlan || raw2.revision !== void 0)
          requireValue(raw2.revision === run.revision, "RevisionConflict", "revision");
        const profiles2 = { AIAgent: "AkAgent", Copilot: "Copilot", Knowledge: "AppKnowledgeAgent", CustomService: "AppCustomServiceAgent" };
        const kind = text(raw2.componentType, "componentType");
        requireValue(Object.hasOwn(profiles2, kind), "BusinessComponentKindUnsupported", "componentType");
        const { allowedScopes } = await catalog.resolveInstruction(profiles2[kind], signal);
        return { status: "Prepared", preparation: await adapter2.prepareDefinition({ ...raw2, allowedScopes: [...allowedScopes] }, signal, approvedPlan) };
      }
      case BUSINESS_COMPONENT_COMMANDS.preparePublish:
        return { status: "Prepared", preparation: await adapter2.preparePublish(raw2) };
      case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentDisabled:
        return { status: "Prepared", preparation: await adapter2.prepareDeploymentDisabled(raw2) };
      case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentAccess: {
        const prepared2 = await adapter2.prepareDeploymentAccess(raw2);
        return { status: "Prepared", ...prepared2 };
      }
      case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentEnable:
        return { status: "Prepared", preparation: await adapter2.prepareDeploymentEnable(raw2) };
    }
  }
  if (Object.hasOwn(AGENT_RUNTIME_COMMAND_INPUTS, command)) {
    assertAgentRunPublication(release);
    const raw2 = input2;
    const identity3 = required2(input2.identity, "identity"), stepKey2 = text(raw2.stepKey, "stepKey");
    const runStore = await openStore(input2.directory), run = await runStore.loadRun(identity3.runId);
    requireValue(same26(run.identity, identity3), "AgentRunIdentityMismatch", "identity");
    const store2 = new NativeAgentRunStore(join21(runStore.directory, "agent-runtime"));
    const adapter2 = new AgentRuntimeCliAdapter(store2);
    if (command === AGENT_RUNTIME_COMMANDS.status) {
      const call = await store2.restoreClaimed(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"));
      return call ? await adapter2.status(call) ?? { status: "Unknown" } : { status: "NotClaimed" };
    }
    if (command === AGENT_RUNTIME_COMMANDS.accept)
      return { ...await adapter2.accept(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"), required2(input2.response, "response")) };
    requireValue(!run.cancelled, "AgentRunCancelled", "run");
    if (command === AGENT_RUNTIME_COMMANDS.claim) {
      const call = await adapter2.claim(identity3, stepKey2, sha256(raw2.requestHash, "requestHash"));
      return { status: "Ready", call, nativeInvocation: agentRunMcpCall(call) };
    }
    const scope2 = object(raw2.scope, "scope");
    requireValue(run.steps.some((step) => step.definition.target.applicationId === scope2.applicationId), "AgentRunIdentityMismatch", "scope");
    return { status: "Prepared", call: await adapter2.prepare(raw2) };
  }
  if (Object.hasOwn(SCOPED_REPORT_LIFECYCLE_INPUTS, command))
    return executeScopedReportLifecycle(command, input2, openStore, release, signal, approvedPlan);
  if (Object.hasOwn(SERVICE_PORTAL_LIFECYCLE_INPUTS, command))
    return executeServicePortalLifecycle(command, input2, openStore, release, signal);
  if (Object.hasOwn(LIST_WRITE_CLI_COMMAND_INPUTS, command)) {
    const { approvedRequestHash, ...raw2 } = input2;
    const result = await executeListWriteCliCommand(command, raw2, projectRoot, logger, release, void 0, signal, {
      async confirm(binding) {
        requireValue(binding.requestHash === sha256(approvedRequestHash, "approvedRequestHash"), "ListWriteExplicitApprovalMismatch", "approvedRequestHash");
        return {
          decision: "Approved",
          requestHash: binding.requestHash,
          actionRef: binding.approvalHash,
          identity: binding.identity,
          revision: required2(input2.revision, "revision"),
          stepKey: binding.stepKey,
          attempt: binding.attempt,
          target: binding.target
        };
      }
    });
    if (approvedPlan && command === LIST_WRITE_CLI_COMMANDS.prepare && "artifact" in result) {
      const args = object(object(result.artifact, "artifact").arguments, "arguments");
      checkPlannedUpdate(approvedPlan, asJson3(args.input));
    }
    return command === LIST_WRITE_CLI_COMMANDS.claim ? { ...result, nativeInvocation: result.call } : result;
  }
  if (isWorkflowHostCommand(command))
    return executeWorkflowHostCommand(command, input2, openStore, release, hostServices, signal);
  const notificationAuthority = () => input2.notificationAuthoritySource ?? (release ? notificationAuthorityFromPublication(release) : void 0);
  if (command.startsWith("permissions store-")) {
    requireValue(release, "PermissionPublicationRequired", "verifiedPluginRelease");
    assertCliRelease(release, command, input2);
    const adapter2 = new ComponentPermissionStoreAdapter(required2(input2.identity, "identity"), release);
    if (command === "permissions store-capabilities")
      return { status: "Ready", ...adapter2.capabilities() };
    const store2 = await openStore(input2.directory);
    const revision3 = required2(input2.revision, "revision");
    if (command === "permissions store-dispatch-gate")
      return { status: "Ready", ...await adapter2.dispatchGate(store2, revision3, required2(input2.action, "action"), signal) };
    if (command === "permissions store-accept-response")
      return { status: "Observed", ...await adapter2.acceptResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response")) };
    if (command === "permissions store-accept-readback")
      return { status: "Observed", ...await adapter2.acceptReadback(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response")) };
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "permissions store-prepare") {
      const intent = required2(input2.permissionInput, "permissionInput");
      const context2 = approvedPlan ? { source: "ApprovedObjectPlan", planHash: approvedPlan.planHash } : required2(intent.context, "permissionInput/context");
      if (approvedPlan)
        requireValue(!Object.hasOwn(intent, "context"), "PermissionPlanContextMustBeOmitted", "permissionInput/context");
      else
        requireValue(!Object.hasOwn(context2, "source"), "PermissionObjectPlanBindingRequired", "permissionInput/context");
      return { status: "Prepared", run: await adapter2.prepare(store2, revision3, stepKey2, attempt2, { ...intent, context: context2 }, required2(input2.permissionTools, "permissionTools"), signal) };
    }
    if (command === "permissions store-verify")
      return adapter2.verifyApplied(store2, revision3, stepKey2, attempt2, input2.response, signal);
    if (command === "permissions store-restore")
      return { status: "Ready", request: await adapter2.restore(store2, revision3, stepKey2, attempt2, signal) };
    if (command === "permissions store-handoff")
      return { status: "Accepted", ...await adapter2.handoff(store2, revision3, stepKey2, attempt2, signal) };
    if (command === "permissions store-readback")
      return { status: "Ready", ...await adapter2.readback(store2, revision3, stepKey2, attempt2, signal) };
    if (command === "permissions store-new-attempt")
      return { status: "Pending", run: await adapter2.newAttempt(store2, revision3, stepKey2, attempt2) };
  }
  if (command === "scheduled decode") {
    const { encoding, text: text6 } = readWorkflowResource(required2(input2.scheduledResource, "scheduledResource"), signal);
    const definition = object(JSON.parse(text6), "definition");
    requireValue(definition.workflowType === 3 && definition.graphver === 2 && Array.isArray(definition.childshapes), "ScheduledDefinitionRootMismatch", "scheduledResource");
    return { status: "Ready", encoding, definition };
  }
  if (command === "bundle decode")
    return { status: "Ready", ...decodeListWorkflowDefinition(required2(input2.bundleResource, "bundleResource"), signal) };
  if (command.startsWith("bundle store-")) {
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(release, "BundleStorePublicationRequired", "verifiedPluginRelease");
    assertCliRelease(release, command, fixed);
    const adapter2 = new NativeListWorkflowStoreAdapter(required2(fixed.identity, "identity"), release);
    if (command === "bundle store-capabilities")
      return { status: "Ready", ...adapter2.capabilities() };
    const store2 = await openStore(fixed.directory);
    const revision3 = required2(fixed.revision, "revision"), scopes = required2(fixed.bundleStoreScopes, "bundleStoreScopes");
    if (command === "bundle store-dispatch-gate")
      return { status: "Ready", ...await adapter2.dispatchGate(store2, revision3, required2(fixed.action, "action"), scopes, signal, fixed.freshBundle) };
    if (command === "bundle store-accept-response") {
      const action = required2(fixed.action, "action");
      const { run } = await adapter2.acceptResponse(store2, revision3, action, required2(fixed.response, "response"), scopes);
      const step = run.steps.find((item) => item.definition.stepKey === action.stepKey);
      const attempt3 = step && currentAttempt(step);
      const planId = attempt3?.prepared?.objectPlanHash;
      const saved = summary(run);
      if (attempt3?.state === "Succeeded" && planId)
        return { ...saved, status: "SaveConfirmed", next: { command: "plan next", input: { planId } } };
      return saved;
    }
    const stepKey2 = required2(fixed.stepKey, "stepKey"), attempt2 = required2(fixed.attempt, "attempt");
    if (command === "bundle store-submit-handoff")
      return { status: "Accepted", ...await adapter2.submitHandoff(store2, revision3, stepKey2, attempt2, scopes, signal) };
    if (command === "bundle store-restore")
      return { status: "Ready", request: (await adapter2.restorePrepared(store2, revision3, stepKey2, attempt2, scopes, signal)).request };
    if (command === "bundle store-confirmed-source")
      return { status: "Ready", parent: await adapter2.confirmedSource(store2, revision3, stepKey2, attempt2, scopes, signal) };
    const source3 = required2(fixed.bundleStoreSource, "bundleStoreSource");
    exact(source3, ["releaseDirectory", "lock"], [], "bundleStoreSource");
    const preparation = required2(fixed.bundleStorePreparation, "bundleStorePreparation");
    if (command === "bundle store-prepare-create") {
      requireValue(preparation.kind === "Create", "BundleStorePreparationModeMismatch", "preparation");
      return summary(await adapter2.prepareCreate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source3), required2(fixed.bundleStoreParentApp, "bundleStoreParentApp"), required2(fixed.bundleStoreTarget, "bundleStoreTarget"), preparation, scopes, signal));
    }
    requireValue(command === "bundle store-prepare-update" && preparation.kind !== "Create", "BundleStorePreparationModeMismatch", "preparation");
    return summary(await adapter2.prepareUpdate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source3), required2(fixed.bundleStoreParentApp, "bundleStoreParentApp"), required2(fixed.bundleStoreTarget, "bundleStoreTarget"), preparation, scopes, signal));
  }
  if (command.startsWith("workflow store-")) {
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(release, "WorkflowPublicationRequired", "verifiedPluginRelease");
    assertCliRelease(release, command, fixed);
    const identity3 = required2(fixed.identity, "identity");
    const workflow = new NativeWorkflowStoreAdapter(identity3, release, {
      ...hostServices.workflow,
      async observePreparation(phase, status, durationMs) {
        logger.log({
          level: "INFO",
          event: status === "Started" ? "stage.started" : "stage.finished",
          component: "Runtime",
          phase,
          status,
          context: {
            requestId: identity3.planRef,
            traceId: identity3.runId,
            runId: identity3.runId,
            planRef: identity3.planRef,
            objectKind: "Workflow",
            ...fixed.stepKey ? { stepKey: fixed.stepKey } : {},
            ...fixed.attempt ? { attempt: fixed.attempt } : {}
          },
          ...durationMs === void 0 ? {} : { durationMs }
        });
        await logger.flush?.();
      }
    });
    if (command === "workflow store-capabilities")
      return { status: "Ready", ...workflow.capabilities(), storeRoutes: approvalStoreRoutes(release) };
    const store2 = await openStore(fixed.directory);
    const revision3 = required2(fixed.revision, "revision"), scopes = required2(fixed.workflowAllowedScopes, "workflowAllowedScopes");
    if (command === "workflow store-lifecycle-next") {
      const next = await workflow.lifecycleNext(store2, revision3, scopes, signal);
      return { status: next.call ? "Accepted" : next.summary.status, ...next };
    }
    if (command === "workflow store-lifecycle-accept") {
      const result = await workflow.acceptLifecycleResponse(store2, revision3, required2(fixed.lifecycleActionRef, "lifecycleActionRef"), required2(fixed.response, "response"), scopes);
      const lifecycle = workflowLifecycleSummary(result.run);
      return { status: lifecycle.status, run: result.run, summary: lifecycle, duplicate: result.duplicate };
    }
    if (command === "workflow store-dispatch-gate")
      return workflow.dispatchGate(store2, revision3, required2(fixed.action, "action"), scopes, signal);
    if (command === "workflow store-claim-simulation")
      return { status: "Ready", ...await workflow.claimSimulation(store2, revision3, required2(fixed.action, "action"), scopes, signal) };
    if (command === "workflow store-accept-response") {
      const result = await workflow.acceptResponse(store2, revision3, required2(fixed.action, "action"), required2(fixed.response, "response"), scopes);
      return { ...summary(result.run), duplicate: result.duplicate, identitySource: "CompletedSaveAndPreservedRequest" };
    }
    if (command === "workflow store-accept-simulated-response") {
      const result = await workflow.acceptSimulatedResponse(store2, revision3, required2(fixed.action, "action"), required2(fixed.response, "response"), scopes);
      return { ...summary(result.run), nativeSubmit: false, formalIdentity: null, mode: result.mode, responseHash: result.responseHash };
    }
    const stepKey2 = required2(fixed.stepKey, "stepKey"), attempt2 = required2(fixed.attempt, "attempt");
    if (command === "workflow store-lifecycle-initialize") {
      const run2 = await workflow.initializeLifecycle(store2, revision3, stepKey2, attempt2, required2(fixed.workflowLifecycleInput, "workflowLifecycleInput"), scopes, signal);
      const lifecycle = workflowLifecycleSummary(run2);
      return { status: lifecycle.status, run: run2, summary: lifecycle };
    }
    if (command === "workflow store-submit-handoff")
      return { status: "Accepted", ...await workflow.submitHandoff(store2, revision3, stepKey2, attempt2, scopes, signal) };
    if (command === "workflow store-confirmed-source")
      return { status: "Ready", source: await workflow.confirmedSource(store2, revision3, stepKey2, attempt2, scopes, signal) };
    if (command === "workflow store-simulation-handoff")
      return { status: "Accepted", ...await workflow.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes, signal) };
    if (command === "workflow store-restore") {
      const restored = await workflow.restorePrepared(store2, revision3, stepKey2, attempt2, scopes, signal);
      return { ...summary(restored.run), request: restored.request, nativeSubmit: restored.input.nativeSaveContractHash !== void 0, formalIdentity: null };
    }
    const source3 = required2(fixed.workflowSource, "workflowSource");
    exact(source3, ["releaseDirectory", "lock"], [], "workflowSource");
    const catalog = new LocalResourceCatalog(source3), parent = required2(fixed.workflowParentApp, "workflowParentApp");
    const native = command === "workflow store-prepare-native-create" || command === "workflow store-prepare-native-rename";
    const mode = native ? "Native" : "Simulation";
    const run = command.endsWith("create") ? await workflow.prepareCreate(store2, revision3, stepKey2, attempt2, catalog, parent, required2(fixed.workflowReads, "workflowReads"), required2(fixed.workflowCreateInput, "workflowCreateInput"), scopes, signal, mode) : await workflow.prepareRename(store2, revision3, stepKey2, attempt2, catalog, parent, required2(fixed.workflowRenameInput, "workflowRenameInput"), scopes, signal, mode);
    return { ...summary(run), nativeSubmit: native, formalIdentity: null };
  }
  if (command.startsWith("workflow ")) {
    if (command === "workflow compile-expression")
      return executeStandaloneWorkflowExpression(input2, release, signal);
    if (command === "workflow prepare") {
      requireValue(release, "WorkflowPublicationRequired", "release");
      return {
        status: "Ready",
        saved: false,
        storeRoutes: approvalStoreRoutes(release),
        workflow: await preparePublishedApprovalWorkflow(currentCliResourceCatalog(release), input2.workflowInput, signal)
      };
    }
    if (release)
      assertCliRelease(release, command, input2);
    if (command === "workflow initialize-definition" || command === "workflow validate-formula") {
      const source4 = required2(input2.workflowSource, "workflowSource"), scopes2 = required2(input2.workflowAllowedScopes, "workflowAllowedScopes");
      const catalog = new LocalResourceCatalog(source4);
      if (command === "workflow initialize-definition")
        return {
          status: "Ready",
          definition: await initializeCurrentWorkflowDefinition(catalog, scopes2, required2(input2.workflowInitialization, "workflowInitialization"), signal),
          nativeSubmit: false
        };
      const formula = required2(input2.workflowFormula, "workflowFormula");
      exact(formula, ["expressionJson", "frames", "state"], [], "workflowFormula");
      const validation = await evaluateCurrentWorkflowFormula(catalog, scopes2, formula.expressionJson, formula.frames, formula.state, signal);
      return { status: validation.accepted ? "Ready" : "Failed", validation, nativeSubmit: false };
    }
    const workflow = new NativeWorkflowAdapter(required2(input2.workflowConnection, "workflowConnection"), release, hostServices.workflow);
    if (command === "workflow capabilities")
      return { status: "Ready", ...workflow.capabilities(), storeRoutes: approvalStoreRoutes(release) };
    if (command === "workflow submit-handoff")
      return workflow.submitHandoff();
    const source3 = required2(input2.workflowSource, "workflowSource"), scopes = required2(input2.workflowAllowedScopes, "workflowAllowedScopes");
    const resourceCatalog = new LocalResourceCatalog({ lock: source3.lock, releaseDirectory: source3.releaseDirectory });
    if (command === "workflow prepare-definition")
      return {
        status: "Ready",
        nativeSubmit: false,
        formalIdentity: null,
        definition: await workflow.prepareCreate(resourceCatalog, required2(input2.workflowReads, "workflowReads"), required2(input2.workflowDefinitionInput, "workflowDefinitionInput"), scopes, signal)
      };
    const preparation = command === "workflow prepare-native-create" ? await workflow.prepareNativeCreateContext(resourceCatalog, required2(input2.workflowReads, "workflowReads"), required2(input2.workflowCreateInput, "workflowCreateInput"), scopes, signal) : command === "workflow prepare-native-rename" ? await workflow.prepareNativeRenameContext(resourceCatalog, required2(input2.workflowRenameInput, "workflowRenameInput"), scopes, signal) : await workflow.restoreNativeContext(resourceCatalog, required2(input2.workflowPreparation, "workflowPreparation"), scopes, signal);
    return { status: "Ready", nativeSubmit: false, formalIdentity: null, preparation };
  }
  if (command.startsWith("agent ") || command.startsWith("copilot ")) {
    if (command.includes(" store-")) {
      requireValue(release, "AkAgentPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
      const isAgent2 = command.startsWith("agent "), identity3 = required2(input2.identity, "identity");
      const agent = isAgent2 ? new NativeAgentStoreAdapter(identity3, release) : new NativeCopilotStoreAdapter(identity3, release);
      if (command.endsWith("store-capabilities"))
        return { status: "Ready", ...agent.capabilities() };
      const store2 = await openStore(input2.directory);
      const revision3 = required2(input2.revision, "revision"), scopes2 = required2(input2.akAgentAllowedScopes, "akAgentAllowedScopes");
      if (command.endsWith("store-save-dispatch-gate"))
        return { status: "Ready", ...await agent.saveDispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command.endsWith("store-accept-save-response"))
        return { status: "Observed", ...await agent.acceptSaveResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      if (command.endsWith("store-claim-simulation"))
        return { status: "Ready", ...await agent.claimSimulation(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command.endsWith("store-dispatch-gate"))
        return agent.dispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command.endsWith("store-accept-simulated-response"))
        return { status: "Observed", ...await agent.acceptSimulatedResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
      if (command.endsWith("store-save-handoff"))
        return { status: "Accepted", ...await agent.saveHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command.endsWith("store-confirmed-save"))
        return { status: "Ready", submission: await agent.confirmedSave(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command.endsWith("store-simulation-handoff"))
        return { status: "Accepted", ...await agent.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command.endsWith("store-restore"))
        return { status: "Ready", nativeSubmit: false, formalIdentity: null, request: await agent.restorePrepared(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      const source4 = required2(input2.akAgentSource, "akAgentSource");
      exact(source4, ["releaseDirectory", "lock"], [], "akAgentSource");
      const resourceCatalog2 = new LocalResourceCatalog(source4), parent = required2(input2.akAgentParentApp, "akAgentParentApp");
      if (command.endsWith("store-prepare-save-create") || command.endsWith("store-prepare-save-update")) {
        const p = required2(input2.akAgentSaveInput, "akAgentSaveInput");
        requireValue(p.kind === (command.endsWith("-create") ? "AkAgentSaveCreate" : "AkAgentSaveUpdate"), "AkAgentSaveCommandMismatch", "kind");
        return { status: "Prepared", nativeSubmit: true, run: await agent.prepareSave(store2, revision3, stepKey2, attempt2, resourceCatalog2, parent, p, scopes2, signal) };
      }
      const run = agent instanceof NativeAgentStoreAdapter ? await agent.prepareUpdate(store2, revision3, stepKey2, attempt2, resourceCatalog2, parent, required2(input2.agentUpdateInput, "agentUpdateInput"), scopes2, signal) : await agent.prepareUpdate(store2, revision3, stepKey2, attempt2, resourceCatalog2, parent, required2(input2.copilotUpdateInput, "copilotUpdateInput"), scopes2, signal);
      signal?.throwIfAborted();
      return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run };
    }
    const isAgent = command.startsWith("agent "), connection3 = required2(input2.akAgentConnection, "akAgentConnection");
    const adapter2 = isAgent ? new NativeAgentAdapter(connection3, logger) : new NativeCopilotAdapter(connection3, logger);
    if (command.endsWith("capabilities"))
      return { status: "Ready", ...adapter2.capabilities() };
    if (command.endsWith("submit-handoff"))
      return adapter2.submitHandoff();
    const source3 = required2(input2.akAgentSource, "akAgentSource");
    exact(source3, ["releaseDirectory", "lock"], [], "akAgentSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.akAgentAllowedScopes, "akAgentAllowedScopes");
    if (command.endsWith("restore-preparation"))
      return {
        status: "Ready",
        nativeSubmit: false,
        formalIdentity: null,
        snapshot: await adapter2.restorePreparation(resourceCatalog, required2(input2.akAgentSnapshot, "akAgentSnapshot"), scopes, signal)
      };
    if (command.endsWith("-snapshot")) {
      const snapshot = adapter2 instanceof NativeAgentAdapter ? command.includes("prepare-create") ? await adapter2.prepareCreateSnapshot(resourceCatalog, required2(input2.agentCreateInput, "agentCreateInput"), scopes, signal) : await adapter2.prepareUpdateSnapshot(resourceCatalog, required2(input2.agentUpdateInput, "agentUpdateInput"), scopes, signal) : command.includes("prepare-create") ? await adapter2.prepareCreateSnapshot(resourceCatalog, required2(input2.copilotCreateInput, "copilotCreateInput"), scopes, signal) : await adapter2.prepareUpdateSnapshot(resourceCatalog, required2(input2.copilotUpdateInput, "copilotUpdateInput"), scopes, signal);
      signal?.throwIfAborted();
      return { status: "Ready", nativeSubmit: false, formalIdentity: null, snapshot };
    }
    const result = adapter2 instanceof NativeAgentAdapter ? command.endsWith("prepare-create") ? await adapter2.prepareOfflineCreate(resourceCatalog, required2(input2.agentCreateInput, "agentCreateInput"), scopes, signal) : await adapter2.prepareOfflineUpdate(resourceCatalog, required2(input2.agentUpdateInput, "agentUpdateInput"), scopes, signal) : command.endsWith("prepare-create") ? await adapter2.prepareOfflineCreate(resourceCatalog, required2(input2.copilotCreateInput, "copilotCreateInput"), scopes, signal) : await adapter2.prepareOfflineUpdate(resourceCatalog, required2(input2.copilotUpdateInput, "copilotUpdateInput"), scopes, signal);
    signal?.throwIfAborted();
    return result;
  }
  if (command.startsWith("dashboard ")) {
    if (command.startsWith("dashboard store-")) {
      requireValue(release, "DashboardPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
      const report2 = new NativeDashboardStoreAdapter(required2(input2.identity, "identity"), release);
      if (command === "dashboard store-capabilities")
        return { status: "Ready", ...report2.capabilities() };
      const store2 = await openStore(input2.directory);
      const revision3 = required2(input2.revision, "revision"), scopes2 = required2(input2.dashboardAllowedScopes, "dashboardAllowedScopes");
      if (command === "dashboard store-save-dispatch-gate")
        return { status: "Ready", ...await report2.saveDispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "dashboard store-accept-save-response")
        return { status: "Observed", ...await report2.acceptSaveResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      if (command === "dashboard store-claim-simulation")
        return { status: "Ready", ...await report2.claimSimulation(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "dashboard store-dispatch-gate")
        return report2.dispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command === "dashboard store-accept-simulated-response")
        return { status: "Observed", ...await report2.acceptSimulatedResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
      if (command === "dashboard store-save-handoff")
        return { status: "Accepted", ...await report2.saveHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "dashboard store-confirmed-save")
        return { status: "Ready", confirmed: await report2.confirmedSave(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "dashboard store-simulation-handoff")
        return { status: "Accepted", ...await report2.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "dashboard store-restore")
        return { status: "Ready", nativeSubmit: false, formalIdentity: null, request: await report2.restorePrepared(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      const source4 = required2(input2.dashboardSource, "dashboardSource");
      exact(source4, ["releaseDirectory", "lock"], [], "dashboardSource");
      if (command === "dashboard store-prepare-save-create" || command === "dashboard store-prepare-save-update") {
        const p = required2(input2.dashboardSaveInput, "dashboardSaveInput");
        requireValue(p.kind === (command.endsWith("-create") ? "DashboardSaveCreate" : "DashboardSaveUpdate"), "DashboardSaveCommandMismatch", "kind");
        return { status: "Prepared", nativeSubmit: true, run: await report2.prepareSave(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.dashboardParentApp, "dashboardParentApp"), p, scopes2, signal) };
      }
      return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run: await report2.prepareUpdate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.dashboardParentApp, "dashboardParentApp"), required2(input2.dashboardNativeInput, "dashboardNativeInput"), scopes2, signal) };
    }
    const report = new NativeDashboardAdapter(required2(input2.dashboardConnection, "dashboardConnection"), logger);
    if (command === "dashboard capabilities")
      return { status: "Ready", ...report.capabilities() };
    if (command === "dashboard submit-handoff")
      return report.submitHandoff();
    const source3 = required2(input2.dashboardSource, "dashboardSource");
    exact(source3, ["releaseDirectory", "lock"], [], "dashboardSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.dashboardAllowedScopes, "dashboardAllowedScopes");
    if (command === "dashboard restore-preparation")
      return {
        status: "PreparedSnapshot",
        nativeSubmit: false,
        snapshot: await report.restorePreparation(resourceCatalog, required2(input2.dashboardSnapshot, "dashboardSnapshot"), scopes, signal)
      };
    if (command === "dashboard prepare-native-update")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.prepareNativeUpdateContext(resourceCatalog, required2(input2.dashboardNativeInput, "dashboardNativeInput"), scopes, signal)
      };
    if (command === "dashboard restore-native-context")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.restoreNativeContext(resourceCatalog, required2(input2.dashboardPreparation, "dashboardPreparation"), scopes, signal)
      };
    if (command === "dashboard prepare-create-snapshot" || command === "dashboard prepare-update-snapshot") {
      const snapshot = command === "dashboard prepare-create-snapshot" ? await report.prepareCreateSnapshot(resourceCatalog, required2(input2.dashboardCreateInput, "dashboardCreateInput"), scopes, signal) : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required2(input2.dashboardUpdateInput, "dashboardUpdateInput"), scopes, signal);
      signal?.throwIfAborted();
      return { status: "PreparedSnapshot", nativeSubmit: false, snapshot };
    }
    const prepared2 = command === "dashboard prepare-create" ? await report.prepareOfflineCreate(resourceCatalog, required2(input2.dashboardCreateInput, "dashboardCreateInput"), scopes, signal) : await report.prepareOfflineUpdate(resourceCatalog, required2(input2.dashboardUpdateInput, "dashboardUpdateInput"), scopes, signal);
    signal?.throwIfAborted();
    return { status: "OfflineCandidate", prepared: prepared2 };
  }
  if (command === "data-report graph-source-preflight") {
    return { status: "Ready", ...inspectDataReportGraphSource(required2(input2.response, "response")), remoteWrite: false };
  }
  if (command.startsWith("data-report ")) {
    if (command.startsWith("data-report publication-")) {
      requireValue(release, "DataReportPublicationRequired", "verifiedPluginRelease");
      if (command === "data-report publication-contracts")
        return { status: "Ready", contracts: DATA_REPORT_PUBLICATION_CONTRACTS };
      const identity3 = required2(input2.identity, "identity"), target2 = required2(input2.dataReportPublicationTarget, "dataReportPublicationTarget");
      const publication2 = new DataReportPublicationStore(await openStore(input2.directory));
      if (command === "data-report publication-status") {
        const record4 = await publication2.status(identity3, target2);
        return record4 ? { ...record4, status: record4.result.status } : { status: "NotClaimed" };
      }
      if (command === "data-report publication-accept") {
        const record4 = await publication2.accept(identity3, target2, required2(input2.dataReportPublicationActionRef, "dataReportPublicationActionRef"), required2(input2.dataReportPublicationRequestHash, "dataReportPublicationRequestHash"), required2(input2.response, "response"));
        return { ...record4, status: record4.result.status };
      }
      const revision3 = required2(input2.revision, "revision"), read3 = required2(input2.dataReportPublicationRead, "dataReportPublicationRead");
      if (command === "data-report publication-prepare")
        return { status: "Prepared", preparation: await publication2.prepare(identity3, revision3, target2, read3) };
      const record3 = await publication2.claim(identity3, revision3, target2, read3, required2(input2.dataReportPublicationRequestHash, "dataReportPublicationRequestHash"), signal);
      return { status: "Ready", ...record3, nativeInvocation: { toolName: "appbuilder_component_publish", arguments: record3.call.arguments } };
    }
    if (command === "data-report prepare-graph-save") {
      const source4 = required2(input2.dataReportSource, "dataReportSource");
      const prepared3 = await prepareCurrentDataReportGraphSave(new LocalResourceCatalog(source4), required2(input2.dataReportGraphSaveInput, "dataReportGraphSaveInput"), required2(input2.dataReportAllowedScopes, "dataReportAllowedScopes"), signal);
      return { status: "OfflineNativeCandidate", nativeSubmit: false, prepared: prepared3 };
    }
    if (command === "data-report prepare-graph") {
      const source4 = required2(input2.dataReportSource, "dataReportSource");
      const result = await prepareCurrentDataReportGraph(new LocalResourceCatalog(source4), required2(input2.dataReportGraphInput, "dataReportGraphInput"), required2(input2.dataReportAllowedScopes, "dataReportAllowedScopes"), signal);
      return { status: result.valid ? "Ready" : "Failed", nativeSubmit: false, result };
    }
    if (command.startsWith("data-report store-")) {
      requireValue(release, "DataReportPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
      const report2 = new NativeDataReportStoreAdapter(required2(input2.identity, "identity"), release);
      if (command === "data-report store-capabilities")
        return { status: "Ready", ...report2.capabilities() };
      const store2 = await openStore(input2.directory);
      const revision3 = required2(input2.revision, "revision"), scopes2 = required2(input2.dataReportAllowedScopes, "dataReportAllowedScopes");
      if (command === "data-report store-draft-dispatch-gate")
        return { status: "Ready", ...await report2.draftDispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "data-report store-accept-draft-response")
        return { status: "Observed", ...await report2.acceptDraftResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      if (command === "data-report store-claim-simulation")
        return { status: "Ready", ...await report2.claimSimulation(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "data-report store-dispatch-gate")
        return report2.dispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command === "data-report store-accept-simulated-response")
        return { status: "Observed", ...await report2.acceptSimulatedResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
      if (command === "data-report store-draft-handoff")
        return { status: "Accepted", ...await report2.draftHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "data-report store-confirmed-draft")
        return { status: "Ready", confirmed: await report2.confirmedDraft(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "data-report store-simulation-handoff")
        return { status: "Accepted", ...await report2.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "data-report store-restore")
        return { status: "Ready", nativeSubmit: false, formalIdentity: null, request: await report2.restorePrepared(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      const source4 = required2(input2.dataReportSource, "dataReportSource");
      exact(source4, ["releaseDirectory", "lock"], [], "dataReportSource");
      if (command === "data-report store-prepare-draft-create" || command === "data-report store-prepare-draft-rename") {
        const p = required2(input2.dataReportDraftInput, "dataReportDraftInput");
        requireValue(p.kind === (command.endsWith("-create") ? "DataReportDraftCreate" : "DataReportDraftRename"), "DataReportDraftCommandMismatch", "kind");
        return { status: "Prepared", nativeSubmit: true, run: await report2.prepareDraft(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.dataReportParentApp, "dataReportParentApp"), p, scopes2, signal) };
      }
      if (command === "data-report store-prepare-parent-create" || command === "data-report store-prepare-parent-rename") {
        const preparation = required2(input2.dataReportParentInput, "dataReportParentInput");
        requireValue(preparation.kind === (command.endsWith("-create") ? "DataReportParentCreate" : "DataReportParentRename"), "DataReportParentCommandMismatch", "kind");
        return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run: await report2.prepareParent(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.dataReportParentApp, "dataReportParentApp"), preparation, scopes2, signal) };
      }
      return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run: await report2.prepareUpdate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.dataReportParentApp, "dataReportParentApp"), required2(input2.dataReportNativeInput, "dataReportNativeInput"), scopes2, signal) };
    }
    const report = new NativeDataReportAdapter(required2(input2.dataReportConnection, "dataReportConnection"), logger);
    if (command === "data-report capabilities")
      return { status: "Ready", ...report.capabilities() };
    if (command === "data-report submit-handoff")
      return report.submitHandoff();
    const source3 = required2(input2.dataReportSource, "dataReportSource");
    exact(source3, ["releaseDirectory", "lock"], [], "dataReportSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.dataReportAllowedScopes, "dataReportAllowedScopes");
    if (command === "data-report prepare-parent-create" || command === "data-report prepare-parent-rename") {
      const preparation = required2(input2.dataReportParentInput, "dataReportParentInput");
      requireValue(preparation.kind === (command.endsWith("-create") ? "DataReportParentCreate" : "DataReportParentRename"), "DataReportParentCommandMismatch", "kind");
      return { status: "PreparedParentContext", nativeSubmit: false, context: await report.prepareParentContext(resourceCatalog, preparation, scopes, signal) };
    }
    if (command === "data-report restore-parent-context")
      return {
        status: "PreparedParentContext",
        nativeSubmit: false,
        context: await report.restoreParentContext(resourceCatalog, required2(input2.dataReportParentContext, "dataReportParentContext"), scopes, signal)
      };
    if (command === "data-report restore-preparation")
      return {
        status: "PreparedSnapshot",
        nativeSubmit: false,
        snapshot: await report.restorePreparation(resourceCatalog, required2(input2.dataReportSnapshot, "dataReportSnapshot"), scopes, signal)
      };
    if (command === "data-report prepare-native-update")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.prepareNativeUpdateContext(resourceCatalog, required2(input2.dataReportNativeInput, "dataReportNativeInput"), scopes, signal)
      };
    if (command === "data-report restore-native-context")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.restoreNativeContext(resourceCatalog, required2(input2.dataReportPreparation, "dataReportPreparation"), scopes, signal)
      };
    if (command === "data-report prepare-create-snapshot" || command === "data-report prepare-update-snapshot") {
      const snapshot = command === "data-report prepare-create-snapshot" ? await report.prepareCreateSnapshot(resourceCatalog, required2(input2.dataReportCreateInput, "dataReportCreateInput"), scopes, signal) : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required2(input2.dataReportUpdateInput, "dataReportUpdateInput"), scopes, signal);
      signal?.throwIfAborted();
      return { status: "PreparedSnapshot", nativeSubmit: false, snapshot };
    }
    const prepared2 = command === "data-report prepare-create" ? await report.prepareOfflineCreate(resourceCatalog, required2(input2.dataReportCreateInput, "dataReportCreateInput"), scopes, signal) : await report.prepareOfflineUpdate(resourceCatalog, required2(input2.dataReportUpdateInput, "dataReportUpdateInput"), scopes, signal);
    signal?.throwIfAborted();
    return { status: "OfflineCandidate", prepared: prepared2 };
  }
  if (command.startsWith("form-report ")) {
    if (command.startsWith("form-report store-")) {
      requireValue(release, "ReportPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
      const report2 = new NativeFormReportStoreAdapter(required2(input2.identity, "identity"), release);
      if (command === "form-report store-capabilities")
        return { status: "Ready", ...report2.capabilities() };
      const store2 = await openStore(input2.directory);
      const revision3 = required2(input2.revision, "revision"), scopes2 = required2(input2.formReportAllowedScopes, "formReportAllowedScopes");
      if (command === "form-report store-draft-dispatch-gate")
        return report2.draftDispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command === "form-report store-accept-draft-response")
        return { status: "Observed", ...await report2.acceptDraftResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      if (command === "form-report store-claim-simulation")
        return { status: "Ready", ...await report2.claimSimulation(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "form-report store-dispatch-gate")
        return report2.dispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command === "form-report store-accept-simulated-response")
        return { status: "Observed", ...await report2.acceptSimulatedResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
      if (command === "form-report store-draft-handoff")
        return { status: "Accepted", ...await report2.draftHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "form-report store-confirmed-draft")
        return { status: "Ready", source: await report2.confirmedDraft(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "form-report store-simulation-handoff")
        return { status: "Accepted", ...await report2.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "form-report store-restore")
        return { status: "Ready", nativeSubmit: false, formalIdentity: null, request: await report2.restorePrepared(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      const source4 = required2(input2.formReportSource, "formReportSource");
      exact(source4, ["releaseDirectory", "lock"], [], "formReportSource");
      if (command === "form-report store-prepare-status-repair")
        return { status: "Prepared", nativeSubmit: true, run: await report2.prepareStatusRepair(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.formReportParentApp, "formReportParentApp"), required2(input2.formReportStatusRepairInput, "formReportStatusRepairInput"), scopes2, signal) };
      if (command === "form-report store-prepare-draft-create")
        return { status: "Prepared", nativeSubmit: true, formalIdentity: null, run: await report2.prepareDraftCreate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.formReportParentApp, "formReportParentApp"), required2(input2.formReportDraftCreateInput, "formReportDraftCreateInput"), required2(input2.formReportDraftComponents, "formReportDraftComponents"), required2(input2.formReportDraftAllocation, "formReportDraftAllocation"), scopes2, signal) };
      if (command === "form-report store-prepare-draft-rename") {
        const rename2 = required2(input2.formReportDraftRenameInput, "formReportDraftRenameInput");
        return { status: "Prepared", nativeSubmit: true, formalIdentity: null, run: await report2.prepareDraftRename(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.formReportParentApp, "formReportParentApp"), rename2.target, rename2.baseline, rename2.name, rename2.confirmedCreate, rename2.baselineRead, scopes2, signal) };
      }
      if (command === "form-report store-prepare-real-create" || command === "form-report store-prepare-real-update") {
        const catalog = new LocalResourceCatalog(source4), parent = required2(input2.formReportParentApp, "formReportParentApp");
        const run = command === "form-report store-prepare-real-create" ? await report2.prepareRealCreate(store2, revision3, stepKey2, attempt2, catalog, parent, required2(input2.formReportRealCreateInput, "formReportRealCreateInput"), scopes2, signal) : await report2.prepareRealUpdate(store2, revision3, stepKey2, attempt2, catalog, parent, required2(input2.formReportRealUpdateInput, "formReportRealUpdateInput"), scopes2, signal);
        signal?.throwIfAborted();
        return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run };
      }
      return { status: "Prepared", nativeSubmit: false, formalIdentity: null, run: await report2.prepareUpdate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.formReportParentApp, "formReportParentApp"), required2(input2.formReportNativeInput, "formReportNativeInput"), scopes2, signal) };
    }
    const report = new NativeFormReportAdapter(required2(input2.formReportConnection, "formReportConnection"), logger);
    if (command === "form-report capabilities")
      return { status: "Ready", ...report.capabilities() };
    if (command === "form-report submit-handoff")
      return report.submitHandoff();
    const source3 = required2(input2.formReportSource, "formReportSource");
    exact(source3, ["releaseDirectory", "lock"], [], "formReportSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.formReportAllowedScopes, "formReportAllowedScopes");
    if (["form-report prepare-real-create", "form-report prepare-real-update", "form-report restore-real-context"].includes(command)) {
      const actual = new RealSourceFormReportAdapter(required2(input2.formReportConnection, "formReportConnection"));
      const context2 = command === "form-report restore-real-context" ? await actual.restoreContext(resourceCatalog, required2(input2.formReportRealContext, "formReportRealContext"), scopes, signal) : command === "form-report prepare-real-create" ? await actual.prepareCreateContext(resourceCatalog, required2(input2.formReportRealCreateInput, "formReportRealCreateInput"), scopes, signal) : await actual.prepareUpdateContext(resourceCatalog, required2(input2.formReportRealUpdateInput, "formReportRealUpdateInput"), scopes, signal);
      signal?.throwIfAborted();
      return { status: "RealSourceCandidate", nativeSubmit: false, formalIdentity: null, context: context2 };
    }
    if (command === "form-report restore-preparation")
      return {
        status: "PreparedSnapshot",
        nativeSubmit: false,
        snapshot: await report.restorePreparation(resourceCatalog, required2(input2.formReportSnapshot, "formReportSnapshot"), scopes, signal)
      };
    if (command === "form-report prepare-native-update")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.prepareNativeUpdateContext(resourceCatalog, required2(input2.formReportNativeInput, "formReportNativeInput"), scopes, signal)
      };
    if (command === "form-report restore-native-context")
      return {
        status: "OfflineNativeCandidate",
        nativeSubmit: false,
        context: await report.restoreNativeContext(resourceCatalog, required2(input2.formReportPreparation, "formReportPreparation"), scopes, signal)
      };
    if (command === "form-report prepare-create-snapshot" || command === "form-report prepare-update-snapshot") {
      const snapshot = command === "form-report prepare-create-snapshot" ? await report.prepareCreateSnapshot(resourceCatalog, required2(input2.formReportCreateInput, "formReportCreateInput"), scopes, signal) : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required2(input2.formReportUpdateInput, "formReportUpdateInput"), scopes, signal);
      signal?.throwIfAborted();
      return { status: "PreparedSnapshot", nativeSubmit: false, snapshot };
    }
    const prepared2 = command === "form-report prepare-create" ? await report.prepareOfflineCreate(resourceCatalog, required2(input2.formReportCreateInput, "formReportCreateInput"), scopes, signal) : await report.prepareOfflineUpdate(resourceCatalog, required2(input2.formReportUpdateInput, "formReportUpdateInput"), scopes, signal);
    signal?.throwIfAborted();
    return { status: "OfflineCandidate", prepared: prepared2 };
  }
  if (command.startsWith("scheduled ")) {
    if (command.startsWith("scheduled store-")) {
      requireValue(release, "ScheduledPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
      const scheduled3 = new NativeScheduledWorkflowStoreAdapter(required2(input2.identity, "identity"), release);
      if (command === "scheduled store-capabilities")
        return { status: "Ready", ...scheduled3.capabilities() };
      const store2 = await openStore(input2.directory);
      const revision3 = required2(input2.revision, "revision"), scopes2 = required2(input2.scheduledAllowedScopes, "scheduledAllowedScopes");
      if (command === "scheduled store-draft-dispatch-gate")
        return { status: "Ready", ...await scheduled3.draftDispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "scheduled store-accept-draft-response")
        return { status: "Ready", ...await scheduled3.acceptDraftResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      if (command === "scheduled store-dispatch-gate")
        return scheduled3.dispatchGate(store2, revision3, required2(input2.action, "action"), scopes2, signal);
      if (command === "scheduled store-claim-simulation")
        return { status: "Ready", ...await scheduled3.claimSimulation(store2, revision3, required2(input2.action, "action"), scopes2, signal) };
      if (command === "scheduled store-accept-simulated-response")
        return { status: "Ready", ...await scheduled3.acceptSimulatedResponse(store2, revision3, required2(input2.action, "action"), required2(input2.response, "response"), scopes2) };
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
      if (command === "scheduled store-draft-handoff")
        return { status: "Accepted", ...await scheduled3.draftHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "scheduled store-confirmed-draft")
        return { status: "Ready", source: await scheduled3.confirmedDraft(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "scheduled store-simulation-handoff")
        return { status: "Accepted", ...await scheduled3.simulationHandoff(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      if (command === "scheduled store-restore")
        return { status: "Ready", nativeSubmit: false, formalIdentity: null, request: await scheduled3.restorePrepared(store2, revision3, stepKey2, attempt2, scopes2, signal) };
      const source4 = required2(input2.scheduledSource, "scheduledSource");
      exact(source4, ["releaseDirectory", "lock"], [], "scheduledSource");
      if (command === "scheduled store-prepare-draft-create")
        return {
          status: "Ready",
          nativeSubmit: true,
          formalIdentity: null,
          run: await scheduled3.prepareDraftCreate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.scheduledParentApp, "scheduledParentApp"), required2(input2.scheduledCreateCarrierInput, "scheduledCreateCarrierInput"), required2(input2.scheduledReads, "scheduledReads"), required2(input2.scheduledAllocation, "scheduledAllocation"), scopes2, signal)
        };
      if (command === "scheduled store-prepare-draft-rename")
        return {
          status: "Ready",
          nativeSubmit: true,
          formalIdentity: null,
          run: await scheduled3.prepareDraftRename(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.scheduledParentApp, "scheduledParentApp"), required2(input2.scheduledRenameInput, "scheduledRenameInput"), required2(input2.scheduledConfirmedCreate, "scheduledConfirmedCreate"), required2(input2.scheduledBaselineRead, "scheduledBaselineRead"), scopes2, signal)
        };
      if (command === "scheduled store-prepare-create")
        return {
          status: "Ready",
          nativeSubmit: false,
          formalIdentity: null,
          run: await scheduled3.prepareCreate(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.scheduledParentApp, "scheduledParentApp"), required2(input2.scheduledCreateCarrierInput, "scheduledCreateCarrierInput"), required2(input2.scheduledReads, "scheduledReads"), scopes2, signal)
        };
      if (command === "scheduled store-prepare-carrier-rename")
        return {
          status: "Ready",
          nativeSubmit: false,
          formalIdentity: null,
          run: await scheduled3.prepareCarrierRename(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.scheduledParentApp, "scheduledParentApp"), required2(input2.scheduledRenameInput, "scheduledRenameInput"), scopes2, signal)
        };
      return { status: "Ready", nativeSubmit: false, formalIdentity: null, run: await scheduled3.prepareRename(store2, revision3, stepKey2, attempt2, new LocalResourceCatalog(source4), required2(input2.scheduledParentApp, "scheduledParentApp"), required2(input2.scheduledRenameInput, "scheduledRenameInput"), scopes2, signal) };
    }
    if (["scheduled prepare-native-create", "scheduled prepare-native-carrier-rename", "scheduled restore-construction"].includes(command)) {
      requireValue(release, "ScheduledPublicationRequired", "verifiedPluginRelease");
      assertCliRelease(release, command, input2);
    }
    const scheduled2 = new NativeScheduledWorkflowAdapter(required2(input2.scheduledConnection, "scheduledConnection"), logger, release);
    if (command === "scheduled capabilities")
      return { status: "Ready", ...scheduled2.capabilities() };
    if (command === "scheduled submit-handoff")
      return scheduled2.submitHandoff();
    const source3 = required2(input2.scheduledSource, "scheduledSource");
    exact(source3, ["releaseDirectory", "lock"], [], "scheduledSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.scheduledAllowedScopes, "scheduledAllowedScopes");
    if (command === "scheduled prepare-native-create")
      return {
        status: "Ready",
        nativeSubmit: false,
        context: await scheduled2.prepareNativeCreateContext(resourceCatalog, required2(input2.scheduledCreateCarrierInput, "scheduledCreateCarrierInput"), required2(input2.scheduledReads, "scheduledReads"), scopes, signal)
      };
    if (command === "scheduled prepare-native-carrier-rename")
      return {
        status: "Ready",
        nativeSubmit: false,
        context: await scheduled2.prepareNativeCarrierRenameContext(resourceCatalog, required2(input2.scheduledRenameInput, "scheduledRenameInput"), scopes, signal)
      };
    if (command === "scheduled restore-construction")
      return {
        status: "Ready",
        nativeSubmit: false,
        context: await scheduled2.restoreConstructionContext(resourceCatalog, required2(input2.scheduledConstruction, "scheduledConstruction"), scopes, signal)
      };
    if (command === "scheduled prepare-native-rename")
      return {
        status: "Ready",
        nativeSubmit: false,
        context: await scheduled2.prepareNativeRenameContext(resourceCatalog, required2(input2.scheduledRenameInput, "scheduledRenameInput"), scopes, signal)
      };
    if (command === "scheduled restore-native-context")
      return {
        status: "Ready",
        nativeSubmit: false,
        context: await scheduled2.restoreNativeContext(resourceCatalog, required2(input2.scheduledPreparation, "scheduledPreparation"), scopes, signal)
      };
    if (command === "scheduled restore-preparation")
      return {
        status: "Ready",
        nativeSubmit: false,
        snapshot: await scheduled2.restorePreparation(resourceCatalog, required2(input2.scheduledSnapshot, "scheduledSnapshot"), scopes, signal)
      };
    if (command.endsWith("-snapshot"))
      return { status: "Ready", nativeSubmit: false, snapshot: command === "scheduled prepare-create-snapshot" ? await scheduled2.prepareCreateSnapshot(resourceCatalog, required2(input2.scheduledReads, "scheduledReads"), required2(input2.scheduledInput, "scheduledInput"), scopes, signal) : await scheduled2.prepareOfflineUpdateSnapshot(resourceCatalog, required2(input2.scheduledTarget, "scheduledTarget"), required2(input2.scheduledBaseline, "scheduledBaseline"), scopes, signal) };
    const prepared2 = command === "scheduled prepare-create" ? await scheduled2.prepareCreate(resourceCatalog, required2(input2.scheduledReads, "scheduledReads"), required2(input2.scheduledInput, "scheduledInput"), scopes, signal) : await scheduled2.prepareOfflineUpdate(resourceCatalog, required2(input2.scheduledTarget, "scheduledTarget"), required2(input2.scheduledBaseline, "scheduledBaseline"), scopes, signal);
    return { status: "Ready", proof: "OfflineHardValidatedCandidate", preparedScheduledWorkflow: prepared2, nativeSubmit: false, issueIds: ["AUTO-011", "AUTO-012"] };
  }
  if (command === "document capabilities")
    return { status: "Ready", ...new NativeDocumentLibraryAdapter(required2(input2.identity, "identity"), logger, void 0, release).capabilities() };
  if (command.startsWith("app store-")) {
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(release, "AppPublicationRequired", "pluginRelease");
    assertCliRelease(release, command, fixed);
    const identity3 = required2(fixed.identity, "identity"), app = new NativeAppStoreAdapter(identity3, release, logger);
    const store2 = await openStore(fixed.directory);
    if (command === "app store-resolve-identity")
      return {
        status: "Ready",
        nativeSubmit: false,
        ...await app.resolveIdentity(store2, required2(fixed.revision, "revision"), required2(fixed.stepKey, "stepKey"), required2(fixed.response, "response"))
      };
    if (command === "app store-confirmed-identity")
      return { status: "Ready", formalIdentity: await app.confirmedApp(store2, required2(fixed.stepKey, "stepKey")) };
    const revision3 = required2(fixed.revision, "revision"), scopes = required2(fixed.appAllowedScopes, "appAllowedScopes");
    if (command === "app store-submit-handoff") {
      const handoff3 = await app.submitHandoff(store2, revision3, required2(fixed.stepKey, "stepKey"), required2(fixed.attempt, "attempt"), scopes, signal, fixed.response);
      return fixed.compactAppResult === true ? { status: "Accepted", revision: handoff3.run.revision, action: handoff3.action } : { status: "Accepted", ...handoff3 };
    }
    if (command === "app store-dispatch-gate") {
      const claim = await app.dispatchGate(store2, revision3, required2(fixed.action, "action"), scopes, signal, fixed.availableHostTools);
      return fixed.compactAppResult === true ? { status: "Ready", revision: claim.run.revision, action: claim.action, call: claim.call } : { status: "Ready", ...claim };
    }
    if (command === "app store-accept-response")
      return { ...summary((await app.acceptResponse(store2, revision3, required2(fixed.action, "action"), required2(fixed.response, "response"), scopes)).run) };
    const source3 = required2(fixed.appSource, "appSource"), catalog = new LocalResourceCatalog(source3), stepKey2 = required2(fixed.stepKey, "stepKey");
    let settings = fixed.appSettingsInput;
    if (command === "app store-prepare-settings" && fixed.response !== void 0) {
      requireValue(settings && !Object.hasOwn(settings, "baseline"), "AppBaselineAmbiguous", "appSettingsInput.baseline");
      const { baseline } = await app.resolveIdentity(store2, revision3, stepKey2, fixed.response);
      settings = { ...settings, baseline };
    }
    const run = command === "app store-prepare-create" ? await app.prepareCreate(store2, revision3, stepKey2, catalog, required2(fixed.appReads, "appReads"), required2(fixed.appCreateInput, "appCreateInput"), scopes, signal) : command === "app store-prepare-settings" ? await app.prepareSettings(store2, revision3, stepKey2, catalog, required2(settings, "appSettingsInput"), scopes, signal) : await app.prepareResources(store2, revision3, stepKey2, catalog, required2(fixed.appResourceInput, "appResourceInput"), required2(fixed.appResourceBaseline, "appResourceBaseline"), scopes, signal);
    return summary(run);
  }
  if (command.startsWith("app ") && !["app summary", "app component-result"].includes(command)) {
    if (release)
      assertCliRelease(release, command, input2);
    const app = new NativeAppAdapter(required2(input2.appConnection, "appConnection"), logger, release);
    if (command === "app capabilities")
      return { status: "Ready", ...app.capabilities() };
    if (command === "app submit-handoff")
      return app.submitHandoff();
    if (command === "app bind-create-response")
      return {
        status: "Ready",
        nativeSubmit: false,
        responseContext: app.bindCreateResponseContext(required2(input2.appPreparation, "appPreparation"), required2(input2.appAction, "appAction"), required2(input2.appAllowedScopes, "appAllowedScopes"), signal)
      };
    if (command === "app analyze-create-response")
      return { ...app.analyzeCreateResponse(required2(input2.appResponseContext, "appResponseContext"), required2(input2.appAction, "appAction"), required2(input2.response, "response"), required2(input2.appAllowedScopes, "appAllowedScopes"), signal) };
    const source3 = required2(input2.appSource, "appSource");
    exact(source3, ["releaseDirectory", "lock"], [], "appSource");
    const resourceCatalog = new LocalResourceCatalog(source3), scopes = required2(input2.appAllowedScopes, "appAllowedScopes");
    if (command === "app prepare-create-context" || command === "app restore-create-context")
      return {
        status: "Ready",
        nativeSubmit: false,
        preparationContext: command === "app prepare-create-context" ? await app.prepareCreateContext(resourceCatalog, required2(input2.appReads, "appReads"), required2(input2.appCreateInput, "appCreateInput"), scopes, signal) : await app.restoreCreateContext(resourceCatalog, required2(input2.appPreparation, "appPreparation"), scopes, signal)
      };
    if (command === "app prepare-portal-settings")
      return {
        status: "Ready",
        nativeSubmit: false,
        preparedPortal: await app.preparePortalSettings(resourceCatalog, required2(input2.portalSettingsInput, "portalSettingsInput"), scopes, signal)
      };
    const prepared2 = command === "app prepare-create" ? await app.prepareCreate(resourceCatalog, required2(input2.appReads, "appReads"), required2(input2.appCreateInput, "appCreateInput"), scopes, signal) : command === "app prepare-settings" ? await app.prepareSettings(resourceCatalog, required2(input2.appSettingsInput, "appSettingsInput"), scopes, signal) : await app.prepareResources(resourceCatalog, required2(input2.appResourceInput, "appResourceInput"), required2(input2.appResourceBaseline, "appResourceBaseline"), scopes, signal);
    return { status: "Ready", proof: "OfflineHardValidatedCandidateAndCodec", preparedApp: prepared2, nativeSubmit: false, issueId: "AUTO-008" };
  }
  if (command === "builder form-compose") {
    return composeForm(required2(input2.formDesign, "formDesign"), release ? currentCliResourceCatalog(release) : void 0, signal);
  }
  if (command === "builder dashboard-layout") {
    requireValue(release, "VerifiedPluginPublicationRequired", "release");
    return composeDashboardLayout(currentCliResourceCatalog(release), required2(input2.dashboardLayout, "dashboardLayout"), signal);
  }
  if (command === "builder control-styles") {
    requireValue(release, "VerifiedPluginPublicationRequired", "release");
    return runControlStyles(currentCliResourceCatalog(release), input2.controlStyle, signal);
  }
  if (command === "builder validate-custom-code") {
    requireValue(release, "VerifiedPluginPublicationRequired", "release");
    const request = exact(input2.customCode, ["codeType", "code"], [], "customCode");
    requireValue(typeof request.codeType === "string" && typeof request.code === "string", "InvalidCustomCodeInput", "customCode");
    const validation = await validatePublishedCustomCode(currentCliResourceCatalog(release), request.codeType, request.code, signal);
    return { status: validation.valid ? "Ready" : "Failed", validation };
  }
  if (command === "resources snapshot-create") {
    requireValue(release, "VerifiedPluginPublicationRequired", "release");
    return { status: "Ready", snapshot: await currentCliResourceSnapshot(release, required2(input2.builderAgentType, "builderAgentType"), signal) };
  }
  if (command === "builder profile" || command === "resources") {
    requireValue(release, "VerifiedPluginPublicationRequired", "release");
    const resourceCatalog = currentCliResourceCatalog(release);
    const agentType = required2(input2.builderAgentType, "builderAgentType");
    if (command === "builder profile") {
      const profile = await buildBuilderInstructionProfile(resourceCatalog, agentType, signal);
      const applicationHost = ["AppAgent", "AppChatAgent", "AppPlanAgent"].includes(agentType) ? {
        profileTools: "EmbeddedBuilderOnly",
        settingsRead: "appbuilder_application_get",
        resourcesRead: "appbuilder_resource_list",
        ...release.commands.includes("resources") ? { catalogCommand: "resources" } : {},
        settingsActions: (release.hostActions ?? []).filter((action) => ["AppRoot/Update", "AppResource/Save"].includes(action.id))
      } : void 0;
      return { status: "Ready", ...applicationHost ? { applicationHost } : {}, content: profile.content, stateBackedContent: profile.stateBackedContent, manifest: profile.manifest };
    }
    const { allowedScopes } = await resourceCatalog.resolveInstruction(agentType, signal);
    const result = { status: "Ready", release: resourceCatalog.lock };
    if (input2.operation === "list")
      return { ...result, page: await resourceCatalog.list(input2.path ?? "", allowedScopes, signal, input2.page) };
    if (input2.operation === "search")
      return { ...result, page: await resourceCatalog.search(required2(input2.query, "query"), allowedScopes, signal, input2.page) };
    if (input2.operation === "get") {
      const document = await resourceCatalog.get(required2(input2.path, "path"), allowedScopes, signal);
      return { ...result, document, ...readBuilderControlSchemaBehavior(document) };
    }
    requireValue(input2.operation === "segment", "UnknownResourceOperation", "operation");
    return { ...result, segment: await resourceCatalog.getSegment(required2(input2.path, "path"), allowedScopes, input2.offset ?? 0, input2.length ?? 4096, signal) };
  }
  const selectedHost = release?.host ?? input2.host?.connection.host;
  const adapter = selectedHost === "workbuddy" ? new NativeFileHostAdapter("workbuddy", input2.host) : selectedHost === "claude" ? new ClaudeCodeHostAdapter(input2.host) : new CodexHostAdapter(input2.host);
  if (command === "capabilities")
    return {
      status: "Ready",
      local: ["capabilities", "resources", "run init/status/resume/cancel/new-attempt", "view prepare", "prepared/read/submit handoff", "accept-receipt", "diagnostics status/logs/export"],
      host: adapter.capabilities(),
      realCodec: "unsupported",
      subAgents: "unavailable",
      unknownManualUnlock: "unsupported",
      postSuccessReadback: false,
      performanceLimits: false
    };
  if (command.startsWith("bundle ")) {
    if (release)
      assertCliRelease(release, command, input2);
    const bundle = new NativeWorkflowBundleAdapter(required2(input2.bundleConnection, "bundleConnection"), logger, release);
    if (command === "bundle capabilities")
      return { status: "Ready", ...bundle.capabilities() };
    if (command === "bundle submit-handoff")
      return bundle.submitHandoff();
    const source3 = required2(input2.bundleSource, "bundleSource");
    exact(source3, ["releaseDirectory", "lock"], [], "bundleSource");
    const resourceCatalog = new LocalResourceCatalog(source3);
    if (command !== "bundle prepare") {
      const scopes = required2(input2.bundleAllowedScopes, "bundleAllowedScopes");
      const preparation = command === "bundle prepare-native-create" ? await bundle.prepareNativeCreateContext(resourceCatalog, required2(input2.bundleReads, "bundleReads"), required2(input2.bundleNativeCreateInput, "bundleNativeCreateInput"), scopes, signal) : command === "bundle prepare-native-title-update" ? await bundle.prepareNativeTitleUpdateContext(resourceCatalog, required2(input2.bundleNativeTitleInput, "bundleNativeTitleInput"), scopes, signal) : await bundle.restoreNativeContext(resourceCatalog, required2(input2.bundlePreparation, "bundlePreparation"), scopes, signal);
      return { status: "Ready", nativeSubmit: false, formalIdentity: null, preparation };
    }
    const prepared2 = await bundle.prepareCreate(resourceCatalog, required2(input2.bundleReads, "bundleReads"), required2(input2.bundleInput, "bundleInput"), required2(input2.bundleAllowedScopes, "bundleAllowedScopes"), signal);
    return { status: "Ready", proof: "OfflineHardValidatedCandidate", preparedBundle: prepared2, nativeSubmit: false };
  }
  const environment = release?.environment ?? input2.environment ?? input2.identity?.environment ?? input2.host?.connection.environment ?? "uat";
  if (command === "list create-preflight") {
    if (input2.additions !== void 0) {
      exact(input2, ["additions"], [], "input");
      requireValue(release && Array.isArray(input2.additions), "ListFieldDesignRequired", "additions");
      const error2 = await preflightListFields(release, input2.additions, signal);
      return error2 ? { status: "Failed", error: error2, remoteWrite: false } : { status: "FieldsChecked", remoteWrite: false };
    }
    return publishedListCreatePreflight(release, required2(input2.listPlan, "listPlan"), required2(input2.listDefaultOperations, "listDefaultOperations"), input2.listPreflightContracts, signal);
  }
  if (command === "diagnostics logs") {
    await logger.flush();
    return { status: "Ready", ...await diagnosticLogs(projectRoot, environment, input2.diagnostics) };
  }
  const directory = resolve9(input2.directory ?? join21(projectRoot, ".ai-builder/shared-builder/local"));
  const inside = relative3(join21(projectRoot, ".ai-builder"), directory);
  requireValue(inside !== "" && !inside.startsWith(".."), "StorePathEscape", "directory");
  const store = await openStore(directory);
  if (release && input2.runId)
    assertCliRelease(release, command, { identity: (await store.loadRun(input2.runId)).identity });
  if (command === "app summary" || command === "app component-result") {
    const coordinator = new AppCoordinator(store, required2(input2.appConnection, "appConnection"), required2(input2.appPlan, "appPlan"));
    if (command === "app summary")
      return coordinator.summary();
    return { status: "Ready", component: await coordinator.componentResult(required2(input2.stepKey, "stepKey"), required2(input2.runId, "runId"), required2(input2.childStepKey, "childStepKey"), required2(input2.attempt, "attempt")) };
  }
  if (command === "diagnostics status")
    return {
      status: "Ready",
      ...diagnosticStatus(logger),
      storeDirectory: directory,
      writer: await store.writerOwner() ?? null,
      ...input2.runId ? { run: diagnosticRun(await store.loadRun(input2.runId)) } : {}
    };
  if (command === "diagnostics export") {
    await logger.flush();
    return { status: "Ready", ...await exportDiagnostics(projectRoot, environment, logger, input2.diagnostics ?? {}, required2(input2.outputDirectory, "outputDirectory"), input2.runId ? await store.loadRun(input2.runId) : void 0) };
  }
  if (command === "run status")
    return summary(await store.loadRun(required2(input2.runId, "runId")));
  const identity2 = required2(input2.identity, "identity");
  if (command.startsWith("list ")) {
    const coordinator = new ListCoordinator(store, identity2, required2(input2.listPlan, "listPlan"));
    if (command === "list continuation") {
      requireValue(release, "VerifiedPluginPublicationRequired", "release");
      return { ...await listCreateContinuation(coordinator, release, signal) };
    }
    if (command === "list verify-create") {
      return verifyListCreate(coordinator, input2.listReadback);
    }
    if (command === "list init") {
      await coordinator.start();
      return { ...await coordinator.summary() };
    }
    if (command === "list draft")
      return { status: "Unsupported", ...coordinator.draft([]) };
    if (command === "list next" || command === "list summary")
      return { ...await coordinator.summary() };
    if (command === "list fields")
      return { status: "Ready", ...await coordinator.fields() };
    if (command === "list form")
      return { status: "Ready", ...await coordinator.form() };
    if (command === "list notification-scope")
      return { status: "Ready", ...await coordinator.notificationScope() };
    const selectedRevision = required2(input2.revision, "revision");
    if (command === "list prepare-standard-child") {
      requireValue(release && approvedPlan, "ObjectPlanApprovalRequired", "command");
      return prepareStandardListChild(coordinator, release, selectedRevision, input2.listDefaultTitles, input2.listChildReads, logger, signal);
    }
    if (command === "list reconcile-create") {
      return new NativeBasicListAdapter(identity2, coordinator.plan).reconcileCreate(store, selectedRevision, input2.listCreateReadback);
    }
    if (command === "list reconcile-default")
      return reconcileListDefault(coordinator, selectedRevision, required2(input2.stepKey, "stepKey"), input2.listDefaultReadback);
    if (command === "list reconcile-fields")
      return reconcileListFields(coordinator, selectedRevision, input2.listFieldsReadback);
    if (command === "list claim-next")
      return claimNextListWrite(coordinator, selectedRevision, logger);
    if (command === "list accept-next") {
      return acceptNextListWrite(coordinator, selectedRevision, required2(input2.action, "action"), required2(input2.response, "response"), logger, input2.hostDurationMs);
    }
    if (command === "list initialize-children") {
      if (release) {
        const upgrade = await listRunPreparationUpgrade(coordinator, release, selectedRevision);
        if (upgrade)
          return { ...await coordinator.summary(), status: "Unsupported", error: upgrade };
      }
      await coordinator.initializeChildren(selectedRevision, required2(input2.listMetadata, "listMetadata"), required2(input2.listChildIdentities, "listChildIdentities"));
      return { ...await coordinator.summary() };
    }
    if (["list prepare-create", "list restore-create", "list submit-handoff", "list dispatch-gate", "list accept-response"].includes(command)) {
      const root = new NativeBasicListAdapter(identity2, coordinator.plan);
      if (command === "list prepare-create") {
        const run = await root.prepare(store, selectedRevision, required2(input2.listCreateReads, "listCreateReads"), required2(input2.snapshots, "snapshots"));
        return { status: "Ready", revision: run.revision, proof: "HardValidatedFixedRequest", remoteWrite: false };
      }
      if (command === "list restore-create")
        return { status: "Ready", fixedRequest: await root.restorePrepared(store, selectedRevision), remoteWrite: false };
      if (command === "list submit-handoff")
        return { status: "Accepted", ...await root.submitHandoff(store, selectedRevision) };
      if (command === "list dispatch-gate")
        return { status: "Accepted", ...await root.dispatchGate(store, selectedRevision, required2(input2.action, "action")) };
      return { status: "Ready", ...await root.acceptResponse(store, selectedRevision, required2(input2.action, "action"), required2(input2.response, "response")) };
    }
    if (command === "list child-context")
      return { status: "Ready", context: await coordinator.childContext(selectedRevision, required2(input2.stepKey, "stepKey"), required2(input2.attempt, "attempt")) };
    if (["list bind-child-reads", "list prepare-child", "list restore-child"].includes(command)) {
      const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt"), restore2 = command === "list restore-child";
      const child3 = await coordinator.childContext(selectedRevision, stepKey2, attempt2, restore2 ? "Restore" : "Prepare");
      const createsView = child3.objectKind === "View" && child3.operation === "Create";
      requireValue(!createsView || restore2, "ListViewCreateRequiresNativePrepare", stepKey2);
      const plan2 = coordinator.plan, fieldAdapter = new NativeFieldsAdapter(identity2, logger), viewAdapter = new NativeViewAdapter(identity2, createsView ? "create" : "update", logger);
      const formAdapter = child3.objectKind === "Form" || child3.objectKind === "FormDisplay" ? new NativeFormAdapter(identity2, child3.objectKind === "Form" ? child3.operation === "Create" ? "form" : "form-update" : "display", logger, plan2) : void 0;
      const notification = child3.objectKind === "Notification" ? new NativeNotificationAdapter(identity2, "create", plan2, notificationAuthority()) : void 0;
      if (restore2) {
        const request = await (child3.objectKind === "Fields" ? fieldAdapter : child3.objectKind === "View" ? viewAdapter : formAdapter ?? notification).restorePrepared(store, selectedRevision, stepKey2, attempt2);
        return { status: "Ready", request, proof: "HardValidatedFixedRequest", automaticReplay: false, automaticReadback: false };
      }
      const sources = required2(input2.snapshots, "snapshots");
      const reads = required2(input2.listChildReads, "listChildReads"), key2 = child3.objectKind === "FormDisplay" ? "display" : child3.objectKind.toLowerCase();
      exact(reads, [key2], [], "listChildReads");
      if (command === "list bind-child-reads") {
        const bound = child3.objectKind === "Fields" ? await fieldAdapter.bindReads(store, selectedRevision, stepKey2, attempt2, required2(reads.fields, "fields"), sources) : child3.objectKind === "View" ? await viewAdapter.bindListReads(store, selectedRevision, stepKey2, attempt2, required2(reads.view, "view"), sources, plan2) : formAdapter ? await formAdapter.bindReads(store, selectedRevision, stepKey2, attempt2, required2(child3.objectKind === "Form" ? reads.form : reads.display, key2), sources) : await notification.bindReads(store, selectedRevision, stepKey2, attempt2, required2(reads.notification, "notification"), sources);
        return { status: "Ready", ...bound, proof: "NecessaryReadBinding", remoteRead: false };
      }
      const childInput = input2.listChildInput ?? {};
      const inputKey = child3.objectKind === "Form" && child3.operation === "Create" ? "formCreate" : key2;
      exact(childInput, ["Form", "View", "Notification"].includes(child3.objectKind) ? [inputKey] : [], [], "listChildInput");
      const prepared2 = child3.objectKind === "Fields" ? await fieldAdapter.prepare(store, selectedRevision, stepKey2, attempt2, required2(reads.fields, "fields"), sources, plan2.fields, plan2.fields.map(({ fieldId, generatedIds, ...intent }) => intent)) : child3.objectKind === "Form" ? child3.operation === "Create" ? await formAdapter.prepareListCreate(store, selectedRevision, stepKey2, attempt2, required2(reads.form, "form"), sources, required2(childInput.formCreate, "formCreate")) : await formAdapter.prepareUpdate(store, selectedRevision, stepKey2, attempt2, required2(reads.form, "form"), sources, required2(childInput.form, "form")) : child3.objectKind === "FormDisplay" ? await formAdapter.prepareDisplay(store, selectedRevision, stepKey2, attempt2, required2(reads.display, "display"), sources, child3.form.stepKey, child3.form.attempt) : child3.objectKind === "View" ? await viewAdapter.prepareListColumns(store, selectedRevision, stepKey2, attempt2, required2(reads.view, "view"), sources, required2(childInput.view, "view"), plan2) : await notification.prepareList(store, selectedRevision, stepKey2, attempt2, required2(reads.notification, "notification"), sources, required2(childInput.notification, "notification"));
      const saved = "run" in prepared2 ? prepared2.run : prepared2;
      return { status: "Ready", revision: saved.revision, stepKey: stepKey2, attempt: attempt2, proof: "HardValidatedFixedRequest", remoteWrite: false };
    }
    if (command === "list resume")
      return { ...await coordinator.resume(selectedRevision) };
    if (command === "list repair")
      return { ...await coordinator.repair(selectedRevision, required2(input2.stepKey, "stepKey"), required2(input2.attempt, "attempt")) };
    await coordinator.attachDefaults(selectedRevision, required2(input2.listMetadata, "listMetadata"), input2.listMissingViewId);
    return { ...await coordinator.summary() };
  }
  if (command === "run init")
    return summary(await store.createRun(identity2, required2(input2.steps, "steps")));
  const revision2 = required2(input2.revision, "revision");
  requireValue(Number.isSafeInteger(revision2) && revision2 > 0, "InvalidRevision", "revision");
  if (command.startsWith("document ")) {
    const document = new NativeDocumentLibraryAdapter(identity2, logger, void 0, release);
    if (command !== "document accept-response")
      signal?.throwIfAborted();
    if (command === "document dispatch-gate")
      return { status: "Accepted", ...await document.dispatchGate(store, revision2, required2(input2.action, "action"), signal) };
    if (command === "document accept-response") {
      const accepted = await document.acceptResponse(store, revision2, required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(accepted.run), ...accepted };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "document verify-create")
      return document.verifyCreate(store, revision2, stepKey2, attempt2, input2.documentReadback, signal);
    if (command === "document restore-prepared")
      return { status: "Ready", fixedRequest: await document.restorePrepared(store, revision2, stepKey2, attempt2, signal), remoteWrite: false };
    if (command === "document submit-handoff")
      return { status: "Accepted", ...await document.submitHandoff(store, revision2, stepKey2, attempt2, signal) };
    const snapshots = input2.snapshots ?? (release ? [await currentDocumentSnapshotSource(release, signal)] : void 0);
    const prepared2 = await document.prepare(store, revision2, stepKey2, attempt2, required2(input2.documentInput, "documentInput"), required2(input2.documentReads, "documentReads"), required2(snapshots, "snapshots"), signal);
    return { status: "Ready", ...prepared2, proof: "HardValidatedFixedRequest", remoteWrite: false };
  }
  if (command.startsWith("notification ")) {
    if (command.startsWith("notification baseline-")) {
      const create = new NativeNotificationAdapter(identity2, "create", void 0, notificationAuthority()), key2 = required2(input2.createStepKey, "createStepKey"), attempt3 = required2(input2.createAttempt, "createAttempt");
      const confirmed2 = await create.confirmedNotification(store, key2, attempt3), run = await store.loadRun(identity2.runId);
      requireValue(run.revision === revision2, "RevisionConflict", "revision");
      requireValue(!run.cancelled || command === "notification baseline-accept", "RunCancelled", "identity");
      const target2 = requireListTarget(run.steps.find((s) => s.definition.stepKey === key2).definition.target);
      const reader = new NotificationBaselineReader(required2(input2.baselineDirectory, "baselineDirectory"), identity2, store);
      if (command === "notification baseline-prepare")
        return { status: "Ready", readStep: await reader.prepare(confirmed2, target2, required2(input2.snapshot, "snapshot")) };
      if (command === "notification baseline-dispatch")
        return { status: "Accepted", call: await reader.dispatch(confirmed2) };
      const baseline = await reader.confirmed(confirmed2).catch(() => void 0);
      requireValue(!baseline, "BaselineReadAlreadySucceeded", "read");
      const result2 = await reader.accept(confirmed2, required2(input2.baselineAction, "baselineAction"), required2(input2.response, "response"));
      return { status: result2.phase === "Succeeded" ? "Succeeded" : "Unknown", readStep: result2 };
    }
    const notification = new NativeNotificationAdapter(identity2, required2(input2.notificationOperation, "notificationOperation"), void 0, notificationAuthority());
    if (command === "notification accept-response") {
      const result2 = await notification.acceptResponse(store, required2(input2.revision, "revision"), required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(result2.run), duplicate: result2.duplicate, callSucceeded: result2.callSucceeded };
    }
    if (command === "notification dispatch-gate") {
      const result2 = await notification.dispatchGate(store, required2(input2.revision, "revision"), required2(input2.action, "action"));
      return { ...summary(result2.run), call: result2.call, action: result2.action };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "notification submit-handoff") {
      const result2 = await notification.submitHandoff(store, revision2, stepKey2, attempt2);
      return { ...summary(result2.run), action: result2.action, payload: result2.payload };
    }
    const reads = required2(input2.notificationReads, "notificationReads"), sources = required2(input2.snapshots, "snapshots");
    if (command === "notification bind-reads") {
      const result2 = await notification.bindReads(store, revision2, stepKey2, attempt2, reads, sources);
      return { ...summary(result2.run), action: result2.action };
    }
    const result = command === "notification prepare" ? await notification.prepare(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.notificationInput, "notificationInput")) : await notification.prepareUpdate(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.createStepKey, "createStepKey"), required2(input2.createAttempt, "createAttempt"), required2(input2.baselineDirectory, "baselineDirectory"));
    return { ...summary(result.run), preparedNotification: result.prepared, fixedRequest: result.fixedRequest, proof: result.proof };
  }
  if (command.startsWith("public-form ")) {
    const form = new NativePublicFormAdapter(identity2, command.includes("baseline-") ? "create" : required2(input2.publicFormOperation, "publicFormOperation"), logger);
    if (command === "public-form capabilities")
      return { status: "Ready", ...form.capabilities() };
    if (command.includes("baseline-")) {
      const create = await form.confirmedPublicForm(store, required2(input2.createStepKey, "createStepKey"), required2(input2.createAttempt, "createAttempt"));
      const reader = new PublicFormBaselineReader(required2(input2.baselineDirectory, "baselineDirectory"), identity2, store);
      if (command === "public-form baseline-prepare")
        return { status: "Ready", readStep: await reader.prepare(create, requireListTarget((await store.loadRun(identity2.runId)).steps.find((s) => s.definition.stepKey === create.stepKey).definition.target), required2(input2.snapshot, "snapshot")) };
      if (command === "public-form baseline-dispatch")
        return { status: "Ready", call: await reader.dispatch(create) };
      const readStep = await reader.accept(create, required2(input2.publicFormBaselineAction, "publicFormBaselineAction"), required2(input2.response, "response"));
      return { status: readStep.phase === "Succeeded" ? "Ready" : "Unknown", readStep };
    }
    if (command === "public-form accept-response") {
      const result2 = await form.acceptResponse(store, required2(input2.revision, "revision"), required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(result2.run), duplicate: result2.duplicate };
    }
    if (command === "public-form dispatch-gate") {
      const result2 = await form.dispatchGate(store, required2(input2.revision, "revision"), required2(input2.action, "action"));
      return { ...summary(result2.run), call: result2.call, dispatch: result2.dispatch };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "public-form submit-handoff") {
      const result2 = await form.submitHandoff(store, required2(input2.revision, "revision"), stepKey2, attempt2);
      return { ...summary(result2.run), action: result2.action, payload: result2.payload };
    }
    if (command === "public-form restore-prepared")
      return { status: "Ready", fixedRequest: await form.restorePrepared(store, required2(input2.revision, "revision"), stepKey2, attempt2), remoteWrite: false };
    const reads = required2(input2.publicFormReads, "publicFormReads"), sources = required2(input2.snapshots, "snapshots");
    if (command === "public-form bind-reads") {
      const result2 = await form.bindReads(store, required2(input2.revision, "revision"), stepKey2, attempt2, reads, sources);
      return { ...summary(result2.run), action: result2.action };
    }
    let publicFormRevision = required2(input2.revision, "revision");
    if (command === "public-form prepare-update" && reads.existing !== void 0) {
      required2(input2.publicFormUpdateInput, "publicFormUpdateInput");
      requireValue(input2.createStepKey === void 0 && input2.createAttempt === void 0 && input2.baselineDirectory === void 0, "UnexpectedPublicFormCreateDependency", "publicFormReads.existing");
      const step = (await store.loadRun(identity2.runId)).steps.find((item) => item.definition.stepKey === stepKey2);
      if (step && !currentAttempt(step).readAction) {
        const bound = await form.bindReads(store, publicFormRevision, stepKey2, attempt2, reads, sources);
        publicFormRevision = bound.run.revision;
      }
    }
    const result = command === "public-form prepare" ? await form.prepare(store, publicFormRevision, stepKey2, attempt2, reads, sources, required2(input2.publicFormInput, "publicFormInput")) : await form.prepareUpdate(store, publicFormRevision, stepKey2, attempt2, reads, sources, input2.createStepKey, input2.createAttempt, input2.baselineDirectory, required2(input2.publicFormUpdateInput, "publicFormUpdateInput"));
    return { ...summary(result.run), fixedRequest: result.fixedRequest };
  }
  if (command.startsWith("form ")) {
    if (release)
      assertCliRelease(release, command, input2);
    const form = new NativeFormAdapter(identity2, required2(input2.formOperation, "formOperation"), logger, input2.listPlan);
    if (command === "form accept-response") {
      const result2 = await form.acceptResponse(store, revision2, required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(result2.run), duplicate: result2.duplicate, receiptSource: "host-reported" };
    }
    if (command === "form dispatch-gate") {
      const result2 = await form.dispatchGate(store, revision2, required2(input2.action, "action"));
      return { ...summary(result2.run), action: result2.action, call: result2.call, dispatch: result2.dispatch, authorization: result2.authorization };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "form verify-readback")
      return form.verifyReadback(store, revision2, stepKey2, attempt2, input2.response);
    if (command === "form restore-prepared")
      return { status: "Ready", fixedRequest: await form.restorePrepared(store, revision2, stepKey2, attempt2), remoteWrite: false };
    if (command === "form submit-handoff") {
      const result2 = await form.submitHandoff(store, revision2, stepKey2, attempt2);
      return { ...summary(result2.run), action: result2.action, payload: result2.payload, dispatch: "requires-one-time-native-gate" };
    }
    const reads = required2(input2.formReads, "formReads"), sources = required2(input2.snapshots, "snapshots");
    if (command === "form bind-reads") {
      const result2 = await form.bindReads(store, revision2, stepKey2, attempt2, reads, sources);
      return { ...summary(result2.run), action: result2.action, dispatch: "none-already-host-observed" };
    }
    if (command === "form prepare-existing-fields") {
      const result2 = await form.prepareExistingFields(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.existingFieldsFormInput, "existingFieldsFormInput"));
      return { ...summary(result2.run), preparedForm: result2.prepared, fixedRequest: result2.fixedRequest };
    }
    const result = command === "form prepare-update" ? await form.prepareUpdate(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.formUpdateInput, "formUpdateInput")) : command === "form prepare" ? await form.prepare(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.formInput, "formInput")) : await form.prepareDisplay(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.formStepKey, "formStepKey"), required2(input2.formAttempt, "formAttempt"));
    return { ...summary(result.run), preparedForm: result.prepared, fixedRequest: result.fixedRequest };
  }
  if (command.startsWith("fields ")) {
    const fields = new NativeFieldsAdapter(identity2, logger);
    if (command === "fields accept-response") {
      const result2 = await fields.acceptResponse(store, revision2, required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(result2.run), duplicate: result2.duplicate, confirmedFields: result2.confirmedFields, receiptSource: "host-reported" };
    }
    if (command === "fields dispatch-gate") {
      const result2 = await fields.dispatchGate(store, revision2, required2(input2.action, "action"));
      return { ...summary(result2.run), action: result2.action, call: result2.call, dispatch: result2.dispatch, authorization: result2.authorization };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "fields reconcile") {
      const recovered = await fields.reconcileUnknown(store, revision2, stepKey2, attempt2, input2.listFieldsReadback);
      return "calls" in recovered ? recovered : { ...summary(recovered.run), duplicate: recovered.duplicate };
    }
    if (command === "fields submit-handoff") {
      const result2 = await fields.submitHandoff(store, revision2, stepKey2, attempt2);
      return { ...summary(result2.run), action: result2.action, payload: result2.payload, dispatch: "requires-one-time-native-gate" };
    }
    const reads = required2(input2.fieldsReads, "fieldsReads"), sources = required2(input2.snapshots, "snapshots");
    if (command === "fields bind-reads") {
      const result2 = await fields.bindReads(store, revision2, stepKey2, attempt2, reads, sources);
      return { ...summary(result2.run), action: result2.action, dispatch: "none-already-host-observed" };
    }
    const result = await fields.prepare(store, revision2, stepKey2, attempt2, reads, sources, required2(input2.additions, "additions"), required2(input2.approved, "approved"));
    return { ...summary(result.run), preparedFields: result.preparedFields, fixedRequest: result.fixedRequest, skippedFields: result.skippedFields };
  }
  if (command.startsWith("native ")) {
    const operation4 = ["native prepare-create", "native prepare-layout-create"].includes(command) ? "create" : ["native prepare-update", "native prepare-layout-update"].includes(command) ? "update" : command === "native layout-neighbor-read-handoff" ? required2(input2.reads, "reads").action.binding.operation === "create" ? "create" : "update" : required2(input2.nativeOperation, "nativeOperation");
    const native = new NativeViewAdapter(identity2, operation4, logger);
    if (command === "native layout-neighbor-read-handoff")
      return { status: "Ready", ...await native.layoutNeighborReadHandoff(store, revision2, required2(input2.reads, "reads")) };
    if (command === "native decode-read")
      return { status: "Ready", context: await native.decodeReads(store, revision2, required2(input2.reads, "reads")), source: "host-reported-response", authorization: "none-from-file" };
    if (command === "native accept-response") {
      const result = await native.acceptResponse(store, revision2, required2(input2.action, "action"), required2(input2.response, "response"));
      return { ...summary(result.run), duplicate: result.duplicate, receiptSource: "host-reported", execution: "native-host-handoff" };
    }
    if (command === "native dispatch-gate") {
      const result = await native.dispatchGate(store, revision2, required2(input2.action, "action"));
      return { ...summary(result.run), action: result.action, call: result.call, dispatch: result.dispatch, authorization: result.authorization };
    }
    const stepKey2 = required2(input2.stepKey, "stepKey"), attempt2 = required2(input2.attempt, "attempt");
    if (command === "native read-handoff" || command === "native read-layout-handoff") {
      const result = await native.readHandoff(store, revision2, stepKey2, attempt2, required2(input2.snapshots, "snapshots"), command === "native read-layout-handoff");
      return { ...summary(result.run), action: result.action, calls: result.calls, dispatch: result.dispatch };
    }
    if (command === "native submit-handoff") {
      const result = await native.submitHandoff(store, revision2, stepKey2, attempt2);
      return { ...summary(result.run), action: result.action, payload: result.payload, dispatch: "requires-one-time-native-gate" };
    }
    const reads = required2(input2.reads, "reads"), sources = required2(input2.snapshots, "snapshots");
    const run = command === "native prepare-create" ? await native.prepareCreate(store, revision2, stepKey2, attempt2, required2(input2.viewInput, "viewInput"), reads, sources) : command === "native prepare-layout-create" ? await native.prepareLayoutCreate(store, revision2, stepKey2, attempt2, required2(input2.viewInput, "viewInput"), reads, sources) : command === "native prepare-layout-update" ? await native.prepareLayoutUpdate(store, revision2, stepKey2, attempt2, required2(input2.viewLayoutUpdateInput, "viewLayoutUpdateInput"), reads, sources) : await native.prepareUpdate(store, revision2, stepKey2, attempt2, required2(input2.viewInput, "viewInput"), reads, sources);
    const prepared2 = currentAttempt(run.steps.find((s) => s.definition.stepKey === stepKey2)).prepared;
    return { ...summary(run), preparedView: prepared2.kind === "PreparedView" ? prepared2.view : null, fixedRequest: prepared2.request };
  }
  if (command === "run resume") {
    const { writerOwnerId, recoveryToken: legacyOwnerId } = input2;
    requireValue(writerOwnerId === void 0 || legacyOwnerId === void 0 || writerOwnerId === legacyOwnerId, "WriterRecoveryIdentityMismatch", "writerOwnerId");
    const ownerId = writerOwnerId ?? legacyOwnerId;
    if (ownerId !== void 0)
      await store.recoverWriter(text(ownerId, "writerOwnerId"));
    return summary(await store.resume(identity2, revision2));
  }
  if (command === "run cancel")
    return summary(await store.cancelRun(identity2, revision2));
  if (command === "accept-receipt") {
    const result = await store.acceptReceipt(identity2, revision2, required2(input2.receipt, "receipt"));
    return { ...summary(result.run), duplicate: result.duplicate, receiptSource: "host-reported", validation: "local-correlation-only", liveAdapter: "unsupported", businessRuntime: "unproven" };
  }
  const stepKey = required2(input2.stepKey, "stepKey"), attempt = required2(input2.attempt, "attempt");
  if (command === "run new-attempt")
    return summary(await store.newAttempt(identity2, revision2, stepKey, attempt));
  if (command === "view prepare") {
    const value = required2(input2.value, "value");
    exact(value, ["input", "snapshots", "binding"], ["fixed"], "value");
    if (input2.fixedRequest)
      adapter.requireHandoff(true);
    const run = await store.prepareView(identity2, revision2, stepKey, attempt, { ...value, ...input2.fixedRequest ? { encode: () => input2.fixedRequest } : {} });
    const prepared2 = currentAttempt(run.steps.find((s) => s.definition.stepKey === stepKey)).prepared;
    return {
      ...summary(run),
      artifactRef: { directory, runId: identity2.runId, stepKey, attempt },
      preview: prepared2.kind === "PreparedView" ? { diffPaths: prepared2.view.diffPaths, allocatedKeys: prepared2.view.allocatedKeys, projectionIgnored: prepared2.view.projectionIgnored, payloadRemoved: prepared2.view.payloadRemoved } : {}
    };
  }
  const host = adapter.requireHandoff(command !== "read handoff");
  const handoff2 = command === "read handoff" ? await store.readHandoff(identity2, revision2, stepKey, attempt, host.binding, host.connection, required2(input2.snapshots, "snapshots")) : await store.fileHandoff(identity2, revision2, stepKey, attempt, command === "submit handoff" ? "Submit" : "PreparedView", host.binding, host.connection);
  return {
    ...summary(handoff2.run),
    action: handoff2.action,
    payload: handoff2.payload,
    execution: host.mode,
    dispatch: command === "prepared handoff" ? "host-review-only-requires-independent-codec" : "offline-host-request",
    retryDisposition: "manual"
  };
}
var localSystemErrorCodes = /* @__PURE__ */ new Set(["EACCES", "EPERM", "ENOENT", "EEXIST", "ENOTDIR", "EISDIR", "ELOOP", "ENOSPC", "EROFS", "EIO", "EMFILE", "EBUSY", "EXDEV"]);
var localSystemOperations = /* @__PURE__ */ new Set(["realpath", "lstat", "stat", "access", "mkdir", "open", "read", "write", "fsync", "rename", "unlink", "link", "chmod", "scandir"]);
function dashboardFieldDiagnostic(error2) {
  if (!(error2 instanceof ProtocolError) || !/^(?:UnknownField|MissingField|Dashboard\w+|Invalid(?:String|Object|Int64))$/.test(error2.code))
    return void 0;
  const path = error2.path;
  if (!isDashboardFieldPath(path))
    return void 0;
  return { field: path, invalidPaths: [path] };
}
function localSystemDiagnostic(error2) {
  const { code, syscall } = error2 ?? {};
  return typeof code === "string" && localSystemErrorCodes.has(code) ? { systemErrorCode: code, ...typeof syscall === "string" && localSystemOperations.has(syscall) ? { systemOperation: syscall } : {} } : void 0;
}
var InvalidCommandInputJson = class extends ProtocolError {
  location;
  constructor(error2) {
    super("InvalidInputJson", "command input");
    const match = / at position \d+ \(line (\d+) column (\d+)\)$/.exec(error2.message);
    if (match)
      this.location = { line: Number(match[1]), column: Number(match[2]) };
  }
};
async function main(argv = process.argv.slice(2), hostServices = {}) {
  let logger, command = "unavailable";
  const observation = new ExecutionObservation();
  let finish3 = observation.stage("startup"), phase = "startup";
  let context2 = { requestId: "cli-" + randomUUID23(), traceId: "cli" };
  try {
    const words = [], options = {};
    for (let i = 0; i < argv.length; i++) {
      const arg = argv[i];
      if (!arg.startsWith("--")) {
        requireValue(Object.keys(options).length === 0, "InvalidArguments", "arguments");
        words.push(arg);
        continue;
      }
      requireValue(["--input", "--project-root", "--log-level", "--diagnostic-seconds"].includes(arg) && !Object.hasOwn(options, arg) && argv[i + 1] && !argv[i + 1].startsWith("--"), "InvalidArguments", "arguments");
      options[arg] = argv[++i];
    }
    command = words.join(" ");
    requireValue(Object.hasOwn(keys, command), "UnknownCommand", "command");
    const projectRoot = resolve9(required2(options["--project-root"], "project-root"));
    const loggingOptions = { logLevel: options["--log-level"], diagnosticSeconds: options["--diagnostic-seconds"] };
    requireValue(await canonicalLocalPath(projectRoot) === projectRoot, "InvalidProjectRoot", "project-root");
    const release = await loadCliRelease(fileURLToPath(new URL("../../", import.meta.url)));
    let input2 = {};
    if (options["--input"]) {
      const bytes = await readFile3(resolve9(options["--input"]), "utf8");
      let parsed;
      try {
        parsed = JSON.parse(bytes);
      } catch (error2) {
        if (!(error2 instanceof SyntaxError))
          throw error2;
        logger = await createRuntimeLogger({
          ...loggingOptions,
          projectRoot,
          environment: release?.environment ?? "uat",
          host: release?.host ?? "codex",
          pluginVersion: release?.pluginVersion ?? "0.1.0",
          sdkVersion: "0.1.0",
          processInstanceId: "cli-" + randomUUID23()
        });
        throw new InvalidCommandInputJson(error2);
      }
      input2 = object(parsed, "input");
    }
    if (release)
      assertCliRelease(release, command, input2);
    if (release && keys[command].includes("environment") && input2.environment === void 0)
      input2.environment = release.environment;
    context2 = {
      ...context2,
      traceId: input2.identity?.runId ?? input2.runId ?? "cli",
      ...input2.identity ? { runId: input2.identity.runId, planRef: input2.identity.planRef } : input2.runId ? { runId: input2.runId } : {},
      ...input2.stepKey ? { stepKey: input2.stepKey, attempt: input2.attempt } : {},
      ...input2.receipt?.action ? { actionRef: input2.receipt.action.actionRef } : {}
    };
    logger = await createRuntimeLogger({ ...loggingOptions, projectRoot, environment: release?.environment ?? input2.environment ?? input2.identity?.environment ?? input2.host?.connection.environment ?? "uat", host: release?.host ?? input2.identity?.host ?? input2.host?.connection.host ?? "codex", pluginVersion: release?.pluginVersion ?? "0.1.0", sdkVersion: "0.1.0", processInstanceId: "cli-" + randomUUID23() });
    finish3("Succeeded");
    finish3 = void 0;
    logger.log({ level: "INFO", event: "runtime.started", component: "CLI", context: context2 });
    phase = command.includes("handoff") || command.endsWith("dispatch-gate") || /[ -]claim$/.test(command) ? "handoff" : command === "accept-receipt" || /[ -]accept(?:-response)?$/.test(command) ? "receipt" : command.includes("resume") ? "recovery" : command.includes("prepare") ? "prepare" : "read";
    finish3 = observation.stage(phase);
    logger.log({ level: "INFO", event: "stage.started", component: "CLI", phase, context: context2 });
    const original = await executeCli(command, input2, projectRoot, logger, release, void 0, hostServices);
    const result = release?.host === "claude" || release?.host === "workbuddy" ? new ClaudeCodeHostAdapter().projectHandoff(original, command, product.plugins[release.host], release.host) : original;
    if (result.action && typeof result.action === "object" && "actionRef" in result.action && typeof result.action.actionRef === "string")
      context2 = { ...context2, actionRef: result.action.actionRef };
    const completed = finish3(String(result.status), { modelCalls: 0, mcpCalls: 0 });
    finish3 = void 0;
    logger.log({ level: "INFO", event: "stage.finished", component: "CLI", phase, context: context2, durationMs: completed.durationMs, status: String(result.status) });
    logger.log({
      level: "INFO",
      event: "run.statistics",
      component: "CLI",
      ...observation.summary(["Failed", "Cancelled", "Unknown"].includes(String(result.status)) ? result.status : "Succeeded"),
      context: context2
    });
    await logger.close();
    process.stdout.write(JSON.stringify({
      protocolVersion: "1.0",
      sdkVersion: "0.1.0",
      command,
      ...result,
      ...release ? { logging: logger.effectiveConfiguration() } : {}
    }) + "\n");
    return exitCode(result.status);
  } catch (error2) {
    const code = error2 instanceof ProtocolError ? error2.code : error2 instanceof Error && error2.message === "LocalWriterConflict" ? "LocalWriterConflict" : "CliOperationFailed";
    const status = ["TrustedHostUnavailable", "RequiredHostCapabilityUnavailable", "UntrustedHostEvidence"].includes(code) ? "Unsupported" : "Failed";
    const details = error2 instanceof InvalidCommandInputJson ? { inputStage: "CommandInput", ...error2.location } : error2 instanceof FormReportParentStatusError ? { field: error2.path, expectedStatus: error2.expectedStatus, actualStatus: error2.actualStatus } : error2 instanceof ListFieldFormulaError ? { field: error2.field, reason: error2.reason, formulaPath: error2.formulaPath } : code === "SampleFieldNotWritableUseFieldName" && error2 instanceof ProtocolError ? { field: error2.path, expectedKey: "FieldName", fieldSource: "data_fields_get" } : (code === "ReportDraftParentMismatch" || code === "ReportSettingsInvalid") && error2 instanceof ProtocolError ? { field: error2.path } : error2 instanceof DashboardResourceScopeDenied ? { resourcePath: error2.path, requiredScope: error2.requiredScope } : code === "AppMetadataParentRequired" || code === "AppMetadataParentMissing" ? { field: "Metadatas[].ParentID", root: "CategoryID", child: "Parent metadata ID in the same category" } : code === "DataReportResourceDraftRequired" ? { field: "detail.Model.ResourceDraft", expected: "Serialized report graph object" } : code === "RequiredFormIdMissing" ? { field: "Model.Settings.Fields", requiredSystemKey: "FormID", count: 1 } : code === "AppSchemaConst" ? schemaValidationDiagnostic(error2) : code === "InvalidMcpEvidenceJson" ? { inputStage: "McpEvidence" } : workflowFormDiagnostic(command, error2) ?? dashboardFieldDiagnostic(error2) ?? (code === "ObjectPlanPublicationMismatch" || code === "RunSnapshotBindingMismatch" ? { recoveryDiscovery: "OriginalPublicationOrCompatibleMigrationRequired" } : code === "CliOperationFailed" ? localSystemDiagnostic(error2) : void 0);
    const diagnostic = {
      level: "ERROR",
      event: "runtime.error",
      component: "CLI",
      phase,
      status,
      errorCode: code,
      retryDisposition: "none",
      ...details ? { details } : {}
    };
    const completed = finish3?.("Failed");
    logger?.log({ ...diagnostic, context: context2 });
    logger?.log({ level: "INFO", event: "stage.finished", component: "CLI", phase, context: context2, status: "Failed", ...completed ? { durationMs: completed.durationMs } : {} });
    logger?.log({ level: "INFO", event: "run.statistics", component: "CLI", context: context2, ...observation.summary("Failed") });
    await logger?.close();
    process.stderr.write(JSON.stringify(diagnostic) + "\n");
    process.stdout.write(JSON.stringify({
      protocolVersion: "1.0",
      sdkVersion: "0.1.0",
      command,
      status,
      error: { code, ...details ? { details } : {} },
      retryDisposition: "none",
      ...command === "run cancel" ? { cancellationDurability: "unconfirmed", restartAction: "explicitly-cancel-again" } : {}
    }) + "\n");
    return exitCode(status);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve9(process.argv[1])).href)
  process.exitCode = await main();
export {
  cliCommandNames,
  dashboardFieldDiagnostic,
  executeCli,
  executeCreationPlans,
  main
};

