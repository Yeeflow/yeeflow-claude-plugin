import "./main-part35.js";
import { exact, requireValue, object, validateWorkflowPermissionSnapshot, text, sha256, deepFreeze, scheduledDraftContractHash, candidate, normalizedScopes, scopeAllows, isScheduledWorkflowExecutionInput, registeredTool } from "./main-part0.js";
import { parseMcpBody, normalizeApprovalComponentRead } from "./main-part1.js";
import { contentHash } from "./main-part2.js";
import { asJson3, same26, dependsOn, checkIdentity, connectionOf, fixRequest, currentAttempt } from "./main-part6.js";
import { isNativeScheduledDraftInput, validateScheduledDraftParent, scheduledWorkflowSaveToolHash, SCHEDULED_WORKFLOW_DRAFT_BINDING, captureCatalogLock, workflowNativeFactsHash, encodeExistingSchedule, scheduledConstructionFactsHash, encodeScheduledDraftSettingsEdit, validateNativeApprovalDefinition, workflowNodeFinalizedContext, workflowNodeRunValidation, scheduledDraftSaveResponse, native_workflow_generated_default } from "./main-part3.js";
import { workflowSaveToolHash, WORKFLOW_NATIVE_SAVE_BINDING, captureAppPluginPublication, workflowSaveContractHash, workflowExecutionArguments, createCatalogSnapshot, withWorkflowDraftEditAuthority, workflowPrincipalFromCurrentUser, restoreCatalogSnapshot, workflowNativeSaveResponse } from "./main-part4.js";
import { NativeWorkflowAdapter } from "./main-part29-native-workflow.js";
import { scheduledWorkflowDraftResources } from "./main-part30.js";
import { readStandaloneApprovalWorkflowResources, readCompleteWorkflowResources } from "./main-part8.js";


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
export { workflowDraftMcpAccess, NativeWorkflowDraftEditStoreAdapter };
