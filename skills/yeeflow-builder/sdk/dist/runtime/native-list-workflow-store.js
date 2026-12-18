import { registeredTool } from '../contracts/tool-names.js';
import { parseMcpBody } from '../adapters/index.js';
import { NativeWorkflowAdapter } from './native-workflow.js';
import { LocalStepStore } from './local-step-store.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { deepFreeze, object, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { listWorkflowBundleResources } from './native-workflow-bundle.js';
import { createCatalogSnapshot, restoreCatalogSnapshot } from './resource-snapshot.js';
import { contentHash, fixRequest } from './protocol.js';
import { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowExecutionFactsHash, rebuildListWorkflowExecution, listWorkflowExecutionArguments, listWorkflowSaveToolHash, listWorkflowSaveResponse } from './list-workflow-execution.js';
/** Type1 Bundle adapter over the original Store, retaining its durable claim and receipt history. */
export class NativeListWorkflowStoreAdapter {
    identity;
    publication;
    constructor(identity, release) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        const workflow = new NativeWorkflowAdapter(connectionOf(identity), release);
        requireValue(workflow.publication, 'BundleStorePublicationRequired', 'release');
        this.publication = workflow.publication;
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'ListWorkflowBundle', workflowType: 1, storeIntegration: 'OriginalLocalStepStore',
            nativeCreate: true, localCreatePreparation: true, isolatedNativeCreate: true, preparation: ['Create', 'LayoutRepair', 'TriggerTitleUpdate', 'DefinitionEdit'], wholeBundleAtomicSave: true,
            publication: false, runtime: false, automaticReplay: false, automaticReadback: false });
    }
    binding(operation) {
        return { environment: this.identity.environment, host: this.identity.host, objectId: 'list.workflow-bundle', operation: operation === 'Create' ? 'create' : 'update',
            toolName: 'appbuilder_list_object_write', adapterBinding: LIST_WORKFLOW_EXECUTION_BINDING, contractHash: listWorkflowSaveToolHash };
    }
    async parent(store, parent, target) {
        if (parent.kind !== 'StoreParent')
            return;
        const run = await store.loadRun(parent.runId), submitted = await store.confirmedSubmission(parent.runId, parent.stepKey, parent.attempt);
        const step = run.steps.find(s => s.definition.stepKey === parent.stepKey), state = step && currentAttempt(step), request = state?.prepared?.request;
        requireValue(submitted && step?.definition.objectKind === 'ListWorkflowBundle' && same(step.definition.target, target)
            && run.identity.environment === this.identity.environment && run.identity.host === this.identity.host && run.identity.endpoint === this.identity.endpoint
            && run.identity.connectionIdentity === this.identity.connectionIdentity && parent.runId !== this.identity.runId
            && parent.requestHash === submitted.requestHash && parent.sourceSchemaHash === submitted.sourceSchemaHash
            && parent.actionRef === submitted.actionRef && parent.operationId === submitted.operationId
            && request?.candidate.input.objectKind === 'ListWorkflowBundle' && same(parent.request, request.arguments)
            && state?.fileReceipts?.some(r => r.outcome.result.status === 'Succeeded' && same(r.outcome.bundleResponse?.rawResponse, parent.response)), 'BundleStoreParentMismatch', 'originalStore');
    }
    async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, target, preparation, scopes, signal) {
        requireValue(preparation.kind === 'DefinitionEdit' || preparation.kind === 'LayoutRepair' || preparation.kind === 'TriggerTitleUpdate', 'BundleStorePreparationModeMismatch', 'preparation');
        return this.prepare(store, revision, stepKey, attempt, catalog, parentApp, target, preparation, scopes, signal);
    }
    async prepareCreate(store, revision, stepKey, attempt, catalog, parentApp, target, preparation, scopes, signal) {
        requireValue(preparation.kind === 'Create', 'BundleStorePreparationModeMismatch', 'preparation');
        return this.prepare(store, revision, stepKey, attempt, catalog, parentApp, target, preparation, scopes, signal);
    }
    async prepare(store, revision, stepKey, attempt, catalog, parentApp, target, preparation, scopes, signal) {
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ parentApp, target, preparation, scopes })), releaseDirectory = catalog.releaseDirectory;
        const lock = catalog.lock, resourceRelease = deepFreeze(structuredClone(lock)), get = catalog.get, verify = catalog.verifyRelease;
        const checkSource = () => {
            signal?.throwIfAborted();
            requireValue(catalog.releaseDirectory === releaseDirectory && catalog.lock === lock && same(catalog.lock, resourceRelease)
                && catalog.get === get && catalog.verifyRelease === verify, 'BundleStoreCatalogChanged', 'catalog');
        };
        checkSource();
        if ('parent' in fixed.preparation)
            await this.parent(store, fixed.preparation.parent, fixed.target);
        checkSource();
        const resources = await listWorkflowBundleResources(catalog, fixed.scopes, signal);
        checkSource();
        const prep = fixed.preparation;
        const triggerId = prep.kind === 'TriggerTitleUpdate' ? prep.triggerId : undefined;
        const common = { objectKind: 'ListWorkflowBundle', target: fixed.target, parentApp: fixed.parentApp,
            publication: this.publication, resourceRelease, nativeFactsHash: listWorkflowExecutionFactsHash,
            allowedScopes: [...fixed.scopes], resources, references: [], changedPaths: prep.kind === 'DefinitionEdit'
                ? [...(prep.nodes !== undefined ? ['/childshapes'] : []), ...(prep.variables !== undefined ? ['/variables'] : []),
                    ...(prep.pageurls !== undefined ? ['/pageurls'] : []),
                    ...(prep.name === undefined ? [] : ['/Workflow/Name', ...(prep.name.trim() === prep.baseline.Mapping.Title ? [] : ['/Mapping/Title'])]),
                    ...(prep.description === undefined ? [] : ['/Workflow/Description']),
                    ...(prep.triggerConditions ?? []).map(change => '/Triggers/' + prep.baseline.Triggers.findIndex(t => t.ID === change.triggerId) + '/Rules/Conditions'),
                    ...(prep.triggerEdits ?? []).map(change => '/Triggers/' + prep.baseline.Triggers.findIndex(t => t.ID === change.triggerId)),
                    ...(prep.addTriggers ?? []).map((_, i) => '/Triggers/' + (prep.baseline.Triggers.length + i))]
                : prep.kind === 'Create' ? ['/WorkflowBundle'] : prep.kind === 'LayoutRepair'
                    ? ['/childshapes/0/position', '/childshapes/1/position', '/graphposition']
                    : ['/Triggers/' + prep.baseline.Triggers.findIndex(t => t.ID === triggerId) + '/Title'] };
        // The pure rebuild deliberately ignores this placeholder definition, then fixRequest compares the complete candidate.
        const base = fixed.preparation.kind === 'Create'
            ? { ...common, operation: 'Create', preparation: fixed.preparation, definition: null }
            : { ...common, operation: 'Update', preparation: fixed.preparation, definition: null };
        const definition = rebuildListWorkflowExecution(base);
        const input = { ...base, definition }, built = candidate(input), args = listWorkflowExecutionArguments(input);
        const ref = await createCatalogSnapshot(catalog, resources.map(r => r.relativePath), fixed.scopes, signal);
        checkSource();
        requireValue(same(ref.release, input.resourceRelease), 'BundleStoreCatalogChanged', 'catalog');
        signal?.throwIfAborted();
        const request = fixRequest({ candidate: built, binding: this.binding(input.operation), arguments: args, resourceSnapshotHash: contentHash(asJson([ref.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: listWorkflowSaveToolHash,
                policy: input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: input.changedPaths } });
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref, releaseDirectory }], signal);
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        signal?.throwIfAborted();
        const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId);
        requireValue(run.revision === revision && same(run.identity, this.identity), 'BundleStoreRunMismatch', 'run');
        const step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        const state = currentAttempt(step), request = state.prepared?.request;
        requireValue(state.attempt === attempt && request?.candidate.input.objectKind === 'ListWorkflowBundle', 'BundleStoreRequestRequired', 'request');
        const input = request.candidate.input;
        requireValue(same(input.publication, this.publication) && same(request.binding, this.binding(input.operation)) && same(input.target, step.definition.target)
            && same(request.arguments, listWorkflowExecutionArguments(input)), 'BundleStoreFixedRequestMismatch', 'request');
        if ('parent' in input.preparation)
            await this.parent(store, input.preparation.parent, input.target);
        const retained = state.prepared.snapshots;
        requireValue(retained.length === 1 && 'kind' in retained[0].ref, 'CatalogSnapshotRequired', 'snapshot');
        const ref = retained[0].ref;
        requireValue('kind' in ref && same(ref.allowedScopes, fixedScopes) && same(input.allowedScopes, fixedScopes), 'BundleStoreScopeMismatch', 'scopes');
        const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + '/' + retained[0].directory + '/release' }, signal);
        for (const r of input.resources) {
            const d = await original.catalog.get(r.relativePath, fixedScopes, signal);
            requireValue(d.content === r.content && d.contentHash === r.contentHash, 'BundleStoreResourceHashMismatch', r.relativePath);
        }
        signal?.throwIfAborted();
        return { run, step, state, request, input: input };
    }
    async abortBarrier(store, revision, signal) {
        if (signal?.aborted) {
            const cancelled = await store.cancelRun(this.identity, revision);
            await store.resume(this.identity, cancelled.revision);
            signal.throwIfAborted();
        }
    }
    async submitHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const fixed = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', fixed.request.binding, connectionOf(this.identity));
        await this.abortBarrier(store, handoff.run.revision, signal);
        return handoff;
    }
    async dispatchGate(store, revision, action, scopes, signal, freshBundle) {
        const current = structuredClone(freshBundle);
        const fixedAction = deepFreeze(structuredClone(action)), fixed = await this.restorePrepared(store, revision, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
        requireValue(same(fixedAction, fixed.state.fileAction), 'FileActionMismatch', 'action');
        if (fixed.input.preparation.kind === 'DefinitionEdit') {
            requireValue(current, 'BundleFreshReadRequired', 'freshBundle');
            const body = object(parseMcpBody(current), 'freshBundle');
            requireValue(body.Status === 0 && same(object(body.Data, 'freshBundle.Data').WorkflowBundle, fixed.input.preparation.baseline), 'BundleDraftChanged', 'freshBundle');
        }
        const claim = await store.claimNativeDispatch(this.identity, revision, fixedAction);
        await this.abortBarrier(store, claim.run.revision, signal);
        return { ...claim, call: { registeredToolName: registeredTool('appbuilder_list_object_write'), arguments: claim.request.arguments } };
    }
    async acceptResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        const restored = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(same(fixed.action, restored.state.fileAction), 'FileActionMismatch', 'action');
        return store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: listWorkflowSaveResponse(restored.input, asJson(fixed.response)) });
    }
    async confirmedSource(store, revision, stepKey, attempt, scopes, signal) {
        const fixed = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const submitted = await store.confirmedSubmission(this.identity.runId, stepKey, attempt);
        const response = fixed.state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.bundleResponse;
        if (!submitted || !response)
            return null;
        return deepFreeze({ kind: 'StoreParent', runId: this.identity.runId, stepKey, attempt, requestHash: submitted.requestHash,
            sourceSchemaHash: submitted.sourceSchemaHash, actionRef: submitted.actionRef, operationId: submitted.operationId,
            request: fixed.input.definition.request, response: response.rawResponse });
    }
    async submitOnce(store, revision, action, call, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes }));
        const claim = await this.dispatchGate(store, revision, fixed.action, fixed.scopes, signal);
        let response;
        try {
            signal?.throwIfAborted();
            response = await call(claim.request, signal);
        }
        catch {
            response = { isError: true };
        }
        let run = await store.loadRun(this.identity.runId);
        if (signal?.aborted && !run.cancelled)
            run = await store.cancelRun(this.identity, run.revision);
        return this.acceptResponse(store, run.revision, fixed.action, response, fixed.scopes);
    }
}
export function listWorkflowStoreTarget(parent, target) {
    return deepFreeze({ ...target, kind: 'ListWorkflow', workspaceId: parent.workspaceId, appId: parent.appId });
}
