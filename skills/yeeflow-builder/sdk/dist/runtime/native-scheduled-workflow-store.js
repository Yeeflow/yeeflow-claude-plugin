import { registeredTool } from '../contracts/tool-names.js';
import { captureCatalogLock } from './catalog-binding.js';
import { scheduledWorkflowDraftResources } from './native-scheduled-workflow.js';
import { SCHEDULED_WORKFLOW_DRAFT_BINDING, scheduledDraftContractHash, prepareScheduledDraftCreate, prepareScheduledDraftRename, isNativeScheduledDraftInput, scheduledDraftSaveResponse, validateScheduledDraftParent } from './scheduled-workflow-draft.js';
import { assertJson, deepFreeze, requireValue } from '../contracts/values.js';
import { candidate, prepareScheduledWorkflow } from '../core/index.js';
import { NativeScheduledWorkflowAdapter, scheduledWorkflowScopes } from './native-scheduled-workflow.js';
import { SCHEDULED_WORKFLOW_EXECUTION_BINDING, scheduledWorkflowSaveToolHash, scheduledNativeContractHash, scheduledWorkflowExecutionArguments } from './scheduled-workflow-native-codec.js';
import { SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, scheduledConstructionFactsHash } from './scheduled-workflow-construction.js';
import { workflowExecutionArguments, workflowSimulationResponse } from './workflow-execution.js';
import { createCatalogSnapshot } from './resource-snapshot.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
import { approvalWorkflowInitialViewport } from './workflow-initial-viewport.js';
/** Finite Name-only carrier preparation on the original Store. No native executor or identity acceptance. */
export class NativeScheduledWorkflowStoreAdapter {
    identity;
    publication;
    workflow;
    constructor(identity, publication) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.workflow = new NativeScheduledWorkflowAdapter(connectionOf(identity), undefined, publication);
        requireValue(this.workflow.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        this.publication = this.workflow.publication;
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'workflow.scheduled', workflowType: 3, storeIntegration: 'OriginalLocalStepStore',
            preparation: ['CarrierRename', 'CreateProductBody', 'IndependentCarrierRename'], createPreparation: true, definitionAuthority: 'ProductSchemaOnly', restoreOriginals: true, localSimulationOnce: true, nativeSubmit: false, disabledDraft: { nativeSubmit: true, saveContractHash: scheduledDraftContractHash, ownCreateBoundRename: true },
            formalIdentity: null, publication: false, enablement: false, automaticReadback: false, automaticReplay: false,
            nativeBlockers: ['AUTO-011', 'AUTO-012'] });
    }
    binding(operation = 'update', construction = false, nativeDraft = false) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: 'workflow.scheduled',
            operation, toolName: 'appbuilder_component_save', contractHash: scheduledWorkflowSaveToolHash, adapterBinding: nativeDraft ? SCHEDULED_WORKFLOW_DRAFT_BINDING : construction ? SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING : SCHEDULED_WORKFLOW_EXECUTION_BINDING });
    }
    async prepareRename(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory;
        const context = await this.workflow.prepareNativeRenameContext(catalog, fixed.input, fixed.scopes, signal);
        const target = { kind: 'Workflow', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...fixed.input.target };
        const execution = { objectKind: 'Workflow', operation: 'Update', target, parentApp: fixed.parentApp,
            definition: context.candidate, preparation: { kind: 'ScheduledRename', baseline: fixed.input.baseline, name: fixed.input.name }, publication: this.publication,
            resourceRelease: context.release, nativeFactsHash: scheduledNativeContractHash, allowedScopes: [...fixed.scopes], resources: context.source.resources,
            references: [], changedPaths: ['/Name'] };
        const built = candidate(execution), args = scheduledWorkflowExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, context.source.resources.map(r => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, context.release) && catalog.releaseDirectory === releaseDirectory, 'ScheduledCatalogSourceChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: scheduledWorkflowSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: ['/Name'] } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async prepareCreate(store, revision, stepKey, attempt, catalog, parentApp, input, reads, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, reads, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, reads, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const context = await this.workflow.prepareNativeCreateContext(catalog, fixed.input, fixed.reads, fixed.scopes, signal);
        requireValue(catalog.get === get, 'ScheduledCatalogEntryChanged', 'catalog.get');
        return this.prepareConstruction(store, revision, stepKey, attempt, catalog, fixed.parentApp, context, fixed.scopes, releaseDirectory, get, signal);
    }
    async prepareCarrierRename(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const context = await this.workflow.prepareNativeCarrierRenameContext(catalog, fixed.input, fixed.scopes, signal);
        requireValue(catalog.get === get, 'ScheduledCatalogEntryChanged', 'catalog.get');
        return this.prepareConstruction(store, revision, stepKey, attempt, catalog, fixed.parentApp, context, fixed.scopes, releaseDirectory, get, signal);
    }
    async prepareConstruction(store, revision, stepKey, attempt, catalog, parentApp, context, scopes, releaseDirectory, get, signal) {
        const target = { kind: 'Workflow', workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...context.candidate.target };
        const created = context.source.kind === 'ScheduledCreate';
        const execution = { objectKind: 'Workflow', operation: created ? 'Create' : 'Update', target, parentApp,
            definition: context.candidate, preparation: context.source.kind === 'ScheduledCreate'
                ? { kind: 'ScheduledCreate', source: context.source.input, reads: asJson(context.source.reads) } : { kind: 'ScheduledCarrierRename', source: context.source.input },
            publication: this.publication, resourceRelease: context.release, nativeFactsHash: scheduledConstructionFactsHash,
            allowedScopes: [...scopes], resources: context.source.resources, references: [], changedPaths: created ? ['/definition'] : ['/Name'] };
        const built = candidate(execution), args = workflowExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, context.source.resources.map(r => r.relativePath), scopes, signal);
        requireValue(same(snapshot.release, context.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, 'ScheduledCatalogSourceChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(created ? 'create' : 'update', true), arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])), validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args),
                schemaHash: scheduledWorkflowSaveToolHash, policy: created ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        signal?.throwIfAborted();
        const fixedScopes = scheduledWorkflowScopes(scopes, signal);
        const request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(input.objectKind === 'Workflow' && input.target.workflowType === 3, 'ScheduledFixedRequestMismatch', 'kind');
        requireValue(input.preparation.kind !== 'ScheduledDraftEdit', 'WorkflowDraftEditDedicatedHostRequired', 'preparation');
        requireValue(same(request.binding, this.binding(input.operation === 'Create' ? 'create' : 'update', input.preparation.kind !== 'ScheduledRename', isNativeScheduledDraftInput(input))) && same(input.publication, this.publication) && same(input.allowedScopes, fixedScopes)
            && same(request.arguments, workflowExecutionArguments(input)), 'ScheduledFixedRequestMismatch', 'request');
        if (isNativeScheduledDraftInput(input))
            await this.checkOwnCreate(store, input);
        signal?.throwIfAborted();
        return request;
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
        return { ...handoff, mode: 'WorkflowSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        signal?.throwIfAborted();
        const claim = await store.claimWorkflowSimulation(this.identity, revision, fixed, signal);
        signal?.throwIfAborted();
        return { ...claim, mode: 'WorkflowSimulation', nativeSubmit: false, formalIdentity: null };
    }
    /** Explicit local fixture observation. Late acknowledgements are retained even after caller cancellation. */
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === fixed.action.stepKey);
        requireValue(step && same(currentAttempt(step).fileAction, fixed.action), 'FileActionMismatch', 'action');
        const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: workflowSimulationResponse(asJson(fixed.response)) });
        return { ...result, mode: 'WorkflowSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        requireValue(false, 'ScheduledSaveContractUnconfirmed', 'Type3Draft/rootMapping/formalIdentityReceipt');
    }
    async prepareDraftCreate(store, revision, stepKey, attempt, catalog, parentApp, input, reads, allocation, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, reads, allocation, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, reads, allocation, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
        const { nodeIds, ...createInput } = fixed.input.input;
        const prepared = prepareScheduledWorkflow({ ...fixed.input.input, resources });
        const graph = prepared.definition.definitionJson;
        // Persist the completed graph as the source so older prepared drafts can still replay their original bytes.
        const source = graph.graphposition === undefined
            ? { ...fixed.input, input: { ...createInput, definitionJson: { ...graph, graphposition: approvalWorkflowInitialViewport(graph.childshapes) } } }
            : fixed.input;
        const definition = prepareScheduledDraftCreate(source, fixed.allocation, this.publication, resources, signal);
        return this.prepareDraft(store, revision, stepKey, attempt, catalog, fixed.parentApp, definition, { kind: 'ScheduledCreate', source, reads: asJson(fixed.reads) }, { allocation: fixed.allocation }, resources, fixed.scopes, releaseDirectory, get, signal);
    }
    async prepareDraftRename(store, revision, stepKey, attempt, catalog, parentApp, input, confirmedCreate, baselineRead, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, confirmedCreate, baselineRead, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, confirmedCreate, baselineRead, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const resources = await scheduledWorkflowDraftResources(catalog, fixed.scopes, signal);
        const definition = prepareScheduledDraftRename(fixed.input, asJson(fixed.baselineRead), this.publication, resources, signal);
        return this.prepareDraft(store, revision, stepKey, attempt, catalog, fixed.parentApp, definition, { kind: 'ScheduledCarrierRename', source: fixed.input }, { confirmedCreate: fixed.confirmedCreate, baselineRead: asJson(fixed.baselineRead) }, resources, fixed.scopes, releaseDirectory, get, signal);
    }
    async prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, definition, preparation, identity, resources, scopes, releaseDirectory, get, signal) {
        const binding = captureCatalogLock(catalog, 'ScheduledCatalogSourceChanged', signal);
        const created = definition.operation === 'Create';
        const execution = { objectKind: 'Workflow', operation: created ? 'Create' : 'Update',
            target: { kind: 'Workflow', workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...definition.target }, parentApp,
            definition, preparation, publication: this.publication, resourceRelease: binding.release, nativeFactsHash: scheduledConstructionFactsHash,
            scheduledDraftContractHash, ...identity, resources, allowedScopes: [...scopes], references: [], changedPaths: created ? ['/definition'] : ['/Name'] };
        await this.checkOwnCreate(store, execution);
        signal?.throwIfAborted();
        const built = candidate(execution), args = workflowExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, resources.map(r => r.relativePath), scopes, signal);
        binding.check();
        requireValue(same(snapshot.release, binding.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, 'ScheduledCatalogSourceChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(created ? 'create' : 'update', true, true), arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])), validation: { candidateHash: contentHash(asJson(built)),
                encodedArgumentsHash: contentHash(args), schemaHash: scheduledWorkflowSaveToolHash,
                policy: created ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async checkOwnCreate(store, input) {
        if (input.operation === 'Create')
            return;
        const parent = input.confirmedCreate;
        requireValue(parent && input.preparation.kind === 'ScheduledCarrierRename', 'ScheduledOwnCreateRequired', 'parent');
        const own = await store.confirmedSubmission(this.identity.runId, parent.stepKey, parent.attempt);
        requireValue(own && same(own.identity, this.identity), 'ScheduledOwnCreateRequired', 'identity');
        validateScheduledDraftParent(input, own);
    }
    async draftHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeScheduledDraftInput(request.candidate.input), 'ScheduledDraftContractRequired', 'input');
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async draftDispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes }));
        const request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
        requireValue(isNativeScheduledDraftInput(request.candidate.input), 'ScheduledDraftContractRequired', 'input');
        const claim = await store.claimNativeDispatch(this.identity, revision, fixed.action, signal);
        signal?.throwIfAborted();
        return { ...claim, call: { registeredToolName: registeredTool('appbuilder_component_save'), arguments: claim.request.arguments } };
    }
    async acceptDraftResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        const request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(isNativeScheduledDraftInput(request.candidate.input), 'ScheduledDraftContractRequired', 'input');
        return store.acceptReceipt(this.identity, revision, { action: fixed.action,
            outcome: scheduledDraftSaveResponse(request.candidate.input, request.requestHash, asJson(fixed.response)) });
    }
    async submitDraftOnce(store, revision, action, call, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call;
        const claim = await this.draftDispatchGate(store, revision, fixed.action, fixed.scopes, signal);
        let response;
        try {
            signal?.throwIfAborted();
            response = await callback(claim.request, signal);
        }
        catch {
            response = { isError: true };
        }
        let run = await store.loadRun(this.identity.runId);
        if (signal?.aborted && !run.cancelled)
            run = await store.cancelRun(this.identity, run.revision);
        return this.acceptDraftResponse(store, run.revision, fixed.action, response, fixed.scopes);
    }
    async confirmedDraft(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        if (!isNativeScheduledDraftInput(request.candidate.input))
            return null;
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    confirmedWorkflow() { return null; }
}
