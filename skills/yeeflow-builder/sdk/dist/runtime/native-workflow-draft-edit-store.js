import { registeredTool } from '../contracts/tool-names.js';
import { join } from 'node:path';
import { normalizeApprovalComponentRead, parseMcpBody } from '../adapters/index.js';
import { deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import approvalPins from '../contracts/native-workflow.generated.js';
import { candidate, isScheduledWorkflowExecutionInput, validateWorkflowPermissionSnapshot } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { captureAppPluginPublication } from './cli-release.js';
import { captureCatalogLock } from './catalog-binding.js';
import { NativeWorkflowAdapter } from './native-workflow.js';
import { scheduledWorkflowDraftResources } from './native-scheduled-workflow.js';
import { createCatalogSnapshot, restoreCatalogSnapshot } from './resource-snapshot.js';
import { encodeExistingSchedule, encodeScheduledDraftSettingsEdit, isNativeScheduledDraftInput, scheduledDraftContractHash, scheduledDraftSaveResponse, SCHEDULED_WORKFLOW_DRAFT_BINDING, validateScheduledDraftParent } from './scheduled-workflow-draft.js';
import { scheduledConstructionFactsHash } from './scheduled-workflow-construction.js';
import { scheduledWorkflowSaveToolHash } from './scheduled-workflow-native-codec.js';
import { checkIdentity, asJson, connectionOf, currentAttempt, dependsOn, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
import { workflowExecutionArguments, workflowNativeSaveResponse, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveContractHash, workflowSaveToolHash } from './workflow-execution.js';
import { withWorkflowDraftEditAuthority } from './workflow-draft-edit-authority.js';
import { validateNativeApprovalDefinition, workflowNativeFactsHash } from './workflow-native-codec.js';
import { workflowPrincipalFromCurrentUser } from './workflow-native-reads.js';
import { workflowNodeFinalizedContext, workflowNodeRunValidation } from './workflow-node-context.js';
import { readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources } from './workflow-resource-source.js';
/** MCP handoff reads are evidence for local validation. The connector enforces write permission. */
export function workflowDraftMcpAccess(reads) {
    exact(reads, ['baselineRead', 'principalRead', 'permissionsRead'], [], 'workflowDraftReads');
    requireValue(reads.permissionsRead && reads.principalRead, 'WorkflowApprovalAuthorityRequired', 'reads');
    const permissions = parseMcpBody(reads.permissionsRead);
    return { baselineRead: reads.baselineRead, approval: { principalRead: reads.principalRead,
            approvalPermissions: object(permissions, 'approvalPermissions') } };
}
const baselineFields = ['Category', 'Name', 'Key', 'IsItemPerm', 'AppID', 'ListID', 'ProcModelID', 'Description', 'Ext',
    'DefResourceID', 'DefResource', 'Status', 'DeployedDefID', 'WorkflowType', 'Settings', 'Deployed', 'NoRule', 'Perms'];
function completeBaseline(response, target) {
    const body = object(parseMcpBody(response), 'baselineRead');
    requireValue(response.isError !== true && body.Status === 0, 'WorkflowNativeBaselineUnconfirmed', 'baselineRead');
    const baseline = object(body.Data, 'baseline');
    exact(baseline, baselineFields, [], 'draftCarrier');
    requireValue(String(baseline.AppID) === String(target.appId) && baseline.ListID === '0' && baseline.ProcModelID === target.workflowId
        && baseline.Key === target.key && String(baseline.WorkflowType) === String(target.workflowType)
        && baseline.DefResourceID !== target.workflowId && baseline.DefResourceID !== target.applicationId, 'WorkflowDraftBaselineTargetMismatch', 'baseline');
    return baseline;
}
function approvalAccess(access, target) {
    requireValue(access.approval, 'WorkflowApprovalAuthorityRequired', 'approval');
    const { principalRead, approvalPermissions } = access.approval;
    const configuration = validateWorkflowPermissionSnapshot({ Component: 'ApprovalForm', AppID: target.appId,
        ListSetID: target.applicationId, ID: target.workflowId }, approvalPermissions);
    return { principalRead, permissionsHash: contentHash(asJson(configuration)) };
}
function ownCreate(run, target, stepKey, parent, own) {
    exact(parent, ['stepKey', 'attempt', 'requestHash'], [], 'confirmedCreate');
    text(parent.stepKey, 'confirmedCreate.stepKey');
    sha256(parent.requestHash);
    const step = run.steps.find(item => item.definition.stepKey === stepKey);
    requireValue(step?.definition.objectKind === 'Workflow' && step.definition.operation === 'Update' && same(step.definition.target, target)
        && dependsOn(run, step, parent.stepKey) && own && same(own.identity, run.identity) && same(own.definition.target, target)
        && own.definition.objectKind === 'Workflow' && own.definition.operation === 'Create' && own.requestHash === parent.requestHash
        && own.attempt === parent.attempt && own.definition.stepKey === parent.stepKey && same(own.confirmedIds, [target.workflowId])
        && own.proof === 'CompletedSaveAndPreservedRequest', 'WorkflowDraftOwnCreateRequired', 'confirmedCreate');
    return own;
}
function checkParent(input, baseline, own) {
    if (isNativeScheduledDraftInput(input))
        return validateScheduledDraftParent(input, own);
    const definition = object(own.sourceSchema, 'createDefinition');
    requireValue(definition.kind === 'NativeApprovalCandidate' && definition.operation === 'Create', 'WorkflowDraftOwnCreateRequired', 'definition');
    const detail = object(object(definition.request, 'request').detail, 'detail');
    requireValue(baseline.DefResourceID === detail.DefResourceID, 'WorkflowOwnBaselineMismatch', 'DefResourceID');
}
function editBinding(identity, scheduled) {
    return { environment: identity.environment, host: identity.host, objectId: scheduled ? 'workflow.scheduled' : 'workflow.approval',
        operation: 'update', toolName: 'appbuilder_component_save', contractHash: scheduled ? scheduledWorkflowSaveToolHash : workflowSaveToolHash,
        adapterBinding: scheduled ? SCHEDULED_WORKFLOW_DRAFT_BINDING : WORKFLOW_NATIVE_SAVE_BINDING };
}
export class NativeWorkflowDraftEditStoreAdapter {
    #identity;
    #approval;
    #publication;
    #currentRelease;
    #access;
    #validation;
    constructor(identity, release, host, dependencies = {}) {
        checkIdentity(identity);
        this.#identity = deepFreeze(structuredClone(identity));
        this.#access = host?.withAuthorizedDraft.bind(host);
        this.#validation = dependencies.finalizedValidation;
        this.#publication = captureAppPluginPublication(release);
        this.#currentRelease = deepFreeze(structuredClone(release.components.resources.current.release));
        this.#approval = new NativeWorkflowAdapter(connectionOf(this.#identity), release, dependencies);
    }
    async #authorized(request, use, signal) {
        signal?.throwIfAborted();
        requireValue(this.#access, 'WorkflowDraftEditHostRequired', 'host');
        let operation;
        await this.#access(deepFreeze({ identity: this.#identity, ...request }), access => {
            requireValue(!operation, 'WorkflowDraftAuthorizationAlreadyUsed', 'host');
            signal?.throwIfAborted();
            operation = use(access);
            return operation;
        }, signal);
        requireValue(operation, 'WorkflowDraftAuthorizationNotGranted', 'host');
        return operation;
    }
    async prepare(store, revision, stepKey, attempt, catalog, parentApp, edit, confirmedCreate, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ parentApp, edit, ...(confirmedCreate ? { confirmedCreate } : {}), scopes }));
        asJson(fixed);
        const { target } = fixed.edit;
        const existing = fixed.edit.kind === 'ScheduledDefinition';
        const scheduled = existing || fixed.edit.kind === 'ScheduledSettings';
        exact(fixed.edit, scheduled ? ['kind', 'target', existing ? 'changes' : 'settings'] : ['kind', 'target'], scheduled ? [] : ['forms', 'nodeContextRef', 'nodes', 'emailExpressions', 'listFieldAdditions', 'variables'], 'edit');
        requireValue(fixed.edit.kind === 'Approval' && target.workflowType === 2 || scheduled && target.workflowType === 3, 'WorkflowDraftEditBindingRequired', 'edit');
        const run = await store.loadRun(this.#identity.runId);
        requireValue(run.revision === revision && same(run.identity, this.#identity) && !run.cancelled, 'WorkflowDraftRunMismatch', 'run');
        const own = fixed.confirmedCreate
            ? ownCreate(run, target, stepKey, fixed.confirmedCreate, await store.confirmedSubmission(run.identity.runId, fixed.confirmedCreate.stepKey, fixed.confirmedCreate.attempt))
            : null;
        requireValue(existing ? !fixed.confirmedCreate : fixed.edit.kind === 'Approval' || own, 'WorkflowDraftOwnCreateRequired', 'confirmedCreate');
        const catalogLock = captureCatalogLock(catalog, 'WorkflowDraftCatalogChanged', signal), releaseDirectory = catalog.releaseDirectory;
        requireValue(same(catalogLock.release, this.#currentRelease), 'WorkflowDraftCurrentReleaseRequired', 'catalog');
        const logical = { applicationId: target.applicationId, workflowId: target.workflowId, key: target.key };
        return this.#authorized({ intent: 'Prepare', stepKey, attempt, target, parentApp: fixed.parentApp,
            ...(fixed.edit.kind === 'Approval' && fixed.edit.nodeContextRef ? { nodeContextRef: fixed.edit.nodeContextRef } : {}) }, async (access) => {
            const baselineRead = deepFreeze(structuredClone(access.baselineRead));
            const baseline = completeBaseline(baselineRead, target);
            const common = { objectKind: 'Workflow', operation: 'Update', parentApp: fixed.parentApp, publication: this.#publication,
                resourceRelease: catalogLock.release, allowedScopes: [...fixed.scopes], references: [] };
            let input;
            if (fixed.edit.kind === 'Approval') {
                const authority = approvalAccess(access, target);
                const { forms, nodeContextRef, nodes, emailExpressions, listFieldAdditions, variables } = fixed.edit;
                const pageAndFieldEdits = {
                    ...(forms !== undefined ? { forms } : {}),
                    ...(variables !== undefined ? { variables } : {}),
                    ...(listFieldAdditions !== undefined ? { listFieldAdditions } : {})
                };
                const context = await this.#approval.prepareDraftEditContext(catalog, { target: { ...logical, workflowType: 2 }, baselineRead,
                    principalRead: authority.principalRead, ...(nodeContextRef ? { nodeContextRef } : {}), ...(nodes ? { nodes } : {}),
                    ...(emailExpressions !== undefined ? { emailExpressions } : {}), ...pageAndFieldEdits }, fixed.scopes, signal);
                requireValue(same(context.source.release, catalogLock.release), 'WorkflowDraftCatalogChanged', 'release');
                input = { ...common, target: fixed.edit.target, definition: context.candidate, resources: context.source.resources,
                    nativeFactsHash: workflowNativeFactsHash, nativeSaveContractHash: workflowSaveContractHash, changedPaths: context.changedPaths,
                    builderBindings: context.source.builderBindings, nodeContextSnapshot: context.snapshot,
                    preparation: { kind: 'ApprovalDraftEdit', baseline, principal: context.principal,
                        ...(fixed.confirmedCreate ? { confirmedCreate: fixed.confirmedCreate } : {}),
                        actionPermissionsHash: authority.permissionsHash, ...pageAndFieldEdits } };
            }
            else if (fixed.edit.kind === 'ScheduledDefinition') {
                const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
                const { changes } = fixed.edit;
                exact(changes, [], ['name', 'description', 'settings', 'nodes', 'variables', 'pageurls'], 'changes');
                const encoded = encodeExistingSchedule({ ...changes, target: { ...logical, workflowType: 3 }, baselineRead }, this.#publication, resources, signal);
                input = { ...common, target: fixed.edit.target, ...encoded, resources, nativeFactsHash: scheduledConstructionFactsHash,
                    scheduledDraftContractHash, baselineRead: asJson(baselineRead), preparation: { kind: 'ScheduledDraftEdit', changes } };
            }
            else {
                const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal), { settings } = fixed.edit;
                input = { ...common, target: fixed.edit.target, definition: encodeScheduledDraftSettingsEdit({ target: { ...logical, workflowType: 3 }, baselineRead,
                        settings }, this.#publication, resources, signal), resources, nativeFactsHash: scheduledConstructionFactsHash,
                    scheduledDraftContractHash, confirmedCreate: fixed.confirmedCreate, baselineRead: asJson(baselineRead), changedPaths: ['/Settings'],
                    preparation: { kind: 'ScheduledDraftEdit', settings } };
            }
            if (own)
                checkParent(input, baseline, own);
            const built = candidate(input), args = workflowExecutionArguments(input), binding = editBinding(this.#identity, scheduled);
            const normalized = normalizedScopes(fixed.scopes), paths = input.resources.map(resource => resource.relativePath).filter(path => scopeAllows(path, normalized));
            const snapshot = await createCatalogSnapshot(catalog, paths, fixed.scopes, signal);
            catalogLock.check();
            requireValue(same(snapshot.release, input.resourceRelease) && releaseDirectory === catalog.releaseDirectory, 'WorkflowDraftCatalogChanged', 'catalog');
            const request = fixRequest({ candidate: built, binding, arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
                validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: binding.contractHash,
                    policy: 'ProductChangeScopedCompatibility', checkedPaths: input.changedPaths } });
            return withWorkflowDraftEditAuthority(input, authority => store.prepareRequest(this.#identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal, authority));
        }, signal);
    }
    async restore(store, revision, stepKey, attempt, scopes, signal) {
        const fixedScopes = [...scopes];
        const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
        const run = await store.loadRun(this.#identity.runId);
        requireValue(run.revision === revision && same(run.identity, this.#identity), 'WorkflowDraftRunMismatch', 'run');
        const step = run.steps.find(item => item.definition.stepKey === stepKey);
        const state = currentAttempt(step), input = request.candidate.input;
        requireValue(input.objectKind === 'Workflow' && same(input.publication, this.#publication) && same(input.allowedScopes, fixedScopes), 'WorkflowDraftFixedRequestMismatch', 'request');
        const baseline = isNativeScheduledDraftInput(input) && input.preparation.kind === 'ScheduledDraftEdit'
            ? completeBaseline(input.baselineRead, input.target)
            : !isScheduledWorkflowExecutionInput(input) && input.preparation.kind === 'ApprovalDraftEdit' ? input.preparation.baseline : undefined;
        requireValue(baseline && same(request.binding, editBinding(this.#identity, input.target.workflowType === 3)), 'WorkflowDraftFixedRequestMismatch', 'binding');
        return { request, run, state, input: input, baseline };
    }
    async #validateApproval(store, state, input, access, signal) {
        requireValue(input.preparation.kind === 'ApprovalDraftEdit', 'WorkflowDraftEditBindingRequired', 'preparation');
        const current = approvalAccess(access, input.target), principal = workflowPrincipalFromCurrentUser(current.principalRead);
        requireValue(current.permissionsHash === input.preparation.actionPermissionsHash && principal.id === input.preparation.principal.id, 'WorkflowApprovalAuthorityChanged', 'principal/permissions');
        const retained = state.prepared?.snapshots[0];
        requireValue(retained && 'kind' in retained.ref, 'WorkflowDraftCatalogMissing', 'snapshot');
        const original = await restoreCatalogSnapshot(retained.ref, { releaseDirectory: join(store.directory, retained.directory, 'release') }, signal);
        const source = await (input.nodeContextSnapshot?.kind === 'StandaloneWorkflowNodeSnapshot' ? readStandaloneApprovalWorkflowResources : readCompleteWorkflowResources)(original.catalog, input.allowedScopes, signal);
        requireValue(same(source.release, input.resourceRelease) && same(source.resources, input.resources) && same(source.builderBindings, input.builderBindings), 'WorkflowAgentSnapshotMismatch', 'resources');
        const node = await this.#approval.restoreNodeContext(input.nodeContextSnapshot, principal, input.definition.target, source, signal, input.definition.definition, input.preparation.baseline);
        validateNativeApprovalDefinition(input.definition.definition, input.definition.target, principal, { resources: source.resources, finalizedContext: workflowNodeFinalizedContext(node) }, input.publication, signal, workflowNodeRunValidation(node, this.#validation));
    }
    async claimMcpEdit(store, revision, stepKey, attempt, scopes, approvedRequestHash, reads, signal) {
        const { request, run, state, input, baseline } = await this.restore(store, revision, stepKey, attempt, scopes, signal);
        requireValue(!run.cancelled && state.state === 'Prepared' && !state.fileAction, 'WorkflowDraftEditNotSubmittable', 'state');
        requireValue(isNativeScheduledDraftInput(input) ? input.preparation.kind === 'ScheduledDraftEdit' && 'changes' in input.preparation
            : input.preparation.kind === 'ApprovalDraftEdit'
                && input.nodeContextSnapshot?.kind === 'StandaloneWorkflowNodeSnapshot' && !input.preparation.confirmedCreate, 'WorkflowDraftEditBindingRequired', 'preparation');
        requireValue(sha256(approvedRequestHash) === request.requestHash, 'WorkflowDraftApprovalMismatch', 'approvedRequestHash');
        const access = isNativeScheduledDraftInput(input) ? { baselineRead: reads.baselineRead } : workflowDraftMcpAccess(reads);
        requireValue(same(completeBaseline(access.baselineRead, input.target), baseline), 'WorkflowDraftBaselineChanged', 'carrier');
        if (!isNativeScheduledDraftInput(input))
            await this.#validateApproval(store, state, input, access, signal);
        return withWorkflowDraftEditAuthority(input, async (authority) => {
            const handoff = await store.fileHandoff(this.#identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.#identity), signal, authority);
            const claim = await store.claimNativeDispatch(this.#identity, handoff.run.revision, handoff.action, signal, authority);
            return { revision: claim.run.revision, action: handoff.action, requestHash: request.requestHash,
                nativeInvocation: { toolName: 'appbuilder_component_save', arguments: claim.request.arguments } };
        });
    }
    async acceptMcpEdit(store, revision, stepKey, attempt, scopes, actionRef, response, _legacyReadback, signal) {
        const { request, state, input } = await this.restore(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeScheduledDraftInput(input) ? input.preparation.kind === 'ScheduledDraftEdit' && 'changes' in input.preparation
            : input.preparation.kind === 'ApprovalDraftEdit'
                && input.nodeContextSnapshot?.kind === 'StandaloneWorkflowNodeSnapshot' && !input.preparation.confirmedCreate, 'WorkflowDraftEditBindingRequired', 'preparation');
        requireValue(state.fileAction?.actionRef === actionRef, 'WorkflowHostClaimMismatch', 'actionRef');
        if (isNativeScheduledDraftInput(input)) {
            return store.acceptReceipt(this.#identity, revision, { action: state.fileAction,
                outcome: scheduledDraftSaveResponse(input, request.requestHash, response) });
        }
        const previous = state.fileReceipts?.find(receipt => receipt.outcome.workflowSaveResponse
            && same(receipt.outcome.workflowSaveResponse.rawResponse, response));
        return store.acceptReceipt(this.#identity, revision, { action: state.fileAction,
            outcome: previous?.outcome ?? workflowNativeSaveResponse(input, request.requestHash, response) });
    }
    async submitOnce(store, revision, stepKey, attempt, scopes, signal) {
        const { request, run, state, input, baseline } = await this.restore(store, revision, stepKey, attempt, scopes, signal);
        requireValue(!run.cancelled && state.state === 'Prepared' && !state.fileAction, 'WorkflowDraftEditNotSubmittable', 'state');
        const parent = isNativeScheduledDraftInput(input) ? input.confirmedCreate
            : input.preparation.kind === 'ApprovalDraftEdit' ? input.preparation.confirmedCreate : undefined;
        const own = parent
            ? ownCreate(run, input.target, stepKey, parent, await store.confirmedSubmission(run.identity.runId, parent.stepKey, parent.attempt))
            : null;
        requireValue(input.preparation.kind === 'ApprovalDraftEdit' || own ||
            (input.preparation.kind === 'ScheduledDraftEdit' && 'changes' in input.preparation), 'WorkflowDraftOwnCreateRequired', 'confirmedCreate');
        if (own)
            checkParent(input, baseline, own);
        const nodeIdentity = !isNativeScheduledDraftInput(input) && input.nodeContextSnapshot?.kind === 'WorkflowNodeContextSnapshot'
            ? input.nodeContextSnapshot.material.identity : undefined;
        return this.#authorized({ intent: 'Submit', stepKey, attempt, target: input.target, parentApp: input.parentApp, requestHash: request.requestHash,
            ...(nodeIdentity ? { nodeContextRef: { tenantId: nodeIdentity.tenantId, planId: nodeIdentity.planId, nodeRunId: nodeIdentity.nodeRunId } } : {}) }, async (access) => {
            requireValue(same(completeBaseline(access.baselineRead, input.target), baseline), 'WorkflowDraftBaselineChanged', 'carrier');
            const save = access.save;
            requireValue(typeof save === 'function', 'WorkflowDraftWriteLeaseRequired', 'host');
            if (input.preparation.kind === 'ApprovalDraftEdit' && !isNativeScheduledDraftInput(input)) {
                await this.#validateApproval(store, state, input, access, signal);
            }
            return withWorkflowDraftEditAuthority(input, async (authority) => {
                const handoff = await store.fileHandoff(this.#identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.#identity), signal, authority);
                const claim = await store.claimNativeDispatch(this.#identity, handoff.run.revision, handoff.action, signal, authority);
                let response;
                try {
                    signal?.throwIfAborted();
                    response = asJson(await save({ registeredToolName: registeredTool('appbuilder_component_save'), arguments: claim.request.arguments }, signal));
                }
                catch {
                    response = { isError: true };
                }
                let observed = await store.loadRun(this.#identity.runId);
                if (signal?.aborted && !observed.cancelled)
                    observed = await store.cancelRun(this.#identity, observed.revision);
                return store.acceptReceipt(this.#identity, observed.revision, { action: handoff.action, outcome: isNativeScheduledDraftInput(input)
                        ? scheduledDraftSaveResponse(input, request.requestHash, response)
                        : workflowNativeSaveResponse(input, request.requestHash, response) });
            });
        }, signal);
    }
    async reconcileUnknown(store, revision, stepKey, attempt, scopes, signal) {
        const { request, state, input, baseline } = await this.restore(store, revision, stepKey, attempt, scopes, signal);
        requireValue(state.state === 'WaitingManual' && state.fileAction && !state.pausedBy, 'WorkflowDraftReconciliationUnavailable', 'action');
        const { actionRef } = state.fileAction;
        return this.#authorized({ intent: 'ReconcileUnknown', stepKey, attempt, target: input.target, parentApp: input.parentApp, actionRef,
            requestHash: request.requestHash }, async (access) => {
            const current = completeBaseline(access.baselineRead, input.target);
            const submission = object(object(request.arguments, 'arguments').detail, 'detail');
            const approval = input.preparation.kind === 'ApprovalDraftEdit' ? input.preparation : undefined;
            const transport = approval ? { ...normalizeApprovalComponentRead(current, approvalPins.contract.Schema), Deployed: false } : current;
            const permissionsMatch = !approval || approvalAccess(access, input.target).permissionsHash === approval.actionPermissionsHash;
            const observation = permissionsMatch && (!approval || current.Deployed === approval.baseline.Deployed) && same(transport, submission) ? 'SubmittedCarrierObserved'
                : permissionsMatch && same(current, baseline) ? 'OriginalCarrierObserved' : 'DifferentCarrierObserved';
            return deepFreeze({ actionRef, requestHash: request.requestHash, observation, readHash: contentHash(asJson(current)),
                status: 'Unknown', retryAllowed: false });
        }, signal);
    }
}
