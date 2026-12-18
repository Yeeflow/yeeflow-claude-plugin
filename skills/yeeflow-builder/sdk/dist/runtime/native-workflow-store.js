import { registeredTool } from '../contracts/tool-names.js';
import { setTimeout as wait } from 'node:timers/promises';
import { workflowLifecycleSummary } from './workflow-lifecycle.js';
import { workflowNodeContextSnapshot, workflowNodeFinalizedContext, workflowNodeRunValidation } from './workflow-node-context.js';
import { readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources } from './workflow-resource-source.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { deepFreeze, requireValue } from '../contracts/values.js';
import { candidate, isScheduledWorkflowExecutionInput } from '../core/index.js';
import { NativeWorkflowAdapter } from './native-workflow.js';
import { workflowPrincipalFromReads } from './workflow-native-reads.js';
import { workflowExecutionArguments, workflowSimulationResponse, WORKFLOW_EXECUTION_BINDING, workflowSaveToolHash, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveContractHash, workflowNativeSaveResponse, issueWorkflowExecutionAuthority } from './workflow-execution.js';
import { validateNativeApprovalDefinition, workflowNativeFactsHash } from './workflow-native-codec.js';
import { LocalStepStore } from './local-step-store.js';
import { createCatalogSnapshot, restoreCatalogSnapshot } from './resource-snapshot.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
/** Type 2 finalized Create and preserved name-only Update over the original Store. */
export class NativeWorkflowStoreAdapter {
    identity;
    publication;
    workflow;
    lifecycleEnabled;
    dependencies;
    constructor(identity, publication, dependencies = {}) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.dependencies = Object.freeze({ ...dependencies });
        this.workflow = new NativeWorkflowAdapter(connectionOf(identity), publication, this.dependencies);
        requireValue(this.workflow.publication, 'WorkflowPublicationRequired', 'verifiedPluginRelease');
        this.publication = this.workflow.publication;
        this.lifecycleEnabled = publication.capabilities.workflowMinimalLifecycle?.available === true;
        Object.freeze(this);
    }
    capabilities() {
        const completeCreate = this.workflow.capabilities().completeCreate;
        return deepFreeze({ object: 'workflow.approval', workflowType: 2, storeIntegration: 'OriginalLocalStepStore', completeCreate,
            preparation: ['Create', 'Rename', 'ApprovalDraftEdit'], restoreOriginals: true, localSimulationOnce: true, nativeSubmit: true,
            formalIdentity: null, publication: this.lifecycleEnabled, minimalLifecycle: this.lifecycleEnabled, automaticReplay: false, automaticReadback: false,
            nativeSaveContractHash: workflowSaveContractHash, nativeBlockers: completeCreate.blockers });
    }
    binding(operation, native = false) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: 'workflow.approval',
            operation: operation.toLowerCase(), toolName: 'appbuilder_component_save', contractHash: workflowSaveToolHash,
            adapterBinding: native ? WORKFLOW_NATIVE_SAVE_BINDING : WORKFLOW_EXECUTION_BINDING });
    }
    async prepare(store, revision, stepKey, attempt, catalog, parentApp, preparation, definition, resources, scopes, signal, native = false, builderBindings, nodeContext) {
        signal?.throwIfAborted();
        const releaseDirectory = catalog.releaseDirectory;
        const operation = definition.operation === 'Create' ? 'Create' : 'Update';
        const input = { objectKind: 'Workflow', operation,
            target: workflowStoreTarget(parentApp, definition.target), parentApp, definition, preparation,
            publication: this.publication, resourceRelease: structuredClone(catalog.lock), nativeFactsHash: workflowNativeFactsHash,
            ...(native ? { nativeSaveContractHash: workflowSaveContractHash } : {}),
            ...(builderBindings === undefined ? {} : { builderBindings: structuredClone(builderBindings) }),
            ...(nodeContext ? { nodeContextSnapshot: workflowNodeContextSnapshot(nodeContext) } : {}),
            allowedScopes: [...scopes], resources, references: [], changedPaths: operation === 'Create' ? ['/definition'] : ['/Name'] };
        const built = candidate(input), args = workflowExecutionArguments(input);
        const authority = nodeContext ? issueWorkflowExecutionAuthority(input, nodeContext, this.dependencies.finalizedValidation) : undefined;
        // The retained package includes the original Provider declarations and preload bytes. Catalog
        // snapshot reads only caller-authorized business paths; restore also replays the original Provider.
        const normalized = normalizedScopes(scopes);
        const paths = resources.map(resource => resource.relativePath).filter(path => !builderBindings || scopeAllows(path, normalized));
        const snapshot = await createCatalogSnapshot(catalog, paths, scopes, signal);
        requireValue(same(snapshot.release, input.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'WorkflowCatalogSourceChanged', 'catalog');
        signal?.throwIfAborted();
        const request = fixRequest({ candidate: built, binding: this.binding(operation, native), arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])), validation: {
                candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: workflowSaveToolHash,
                policy: operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: input.changedPaths
            } });
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal, authority);
    }
    async prepareCreate(store, revision, stepKey, attempt, catalog, parentApp, reads, input, scopes, signal, mode = 'Simulation') {
        requireValue(mode === 'Simulation' || mode === 'Native', 'WorkflowPreparationModeInvalid', 'mode');
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ parentApp, reads, input, scopes }));
        const context = await this.workflow.prepareNativeCreateContext(catalog, fixed.reads, fixed.input, fixed.scopes, signal);
        requireValue(context.source.operation === 'Create', 'WorkflowPreparationMismatch', 'source');
        const { snapshot } = context.source;
        const definitionJson = snapshot.candidate.createDefinition;
        requireValue(definitionJson, 'WorkflowDefinitionRequired', 'definitionJson');
        const nodeContext = this.workflow.nodeContextForPreparation(context);
        return this.prepare(store, revision, stepKey, attempt, catalog, fixed.parentApp, { kind: 'Create',
            input: { ...fixed.input.workflow, definitionJson, principal: snapshot.principal,
                ...(nodeContext ? { finalizedContext: workflowNodeFinalizedContext(nodeContext) } : {}) },
            nativeIds: fixed.input.nativeIds, reads: asJson(fixed.reads) }, context.candidate, snapshot.candidate.resources, fixed.scopes, signal, mode === 'Native', snapshot.builderBindings, nodeContext);
    }
    async prepareRename(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal, mode = 'Simulation') {
        requireValue(mode === 'Simulation' || mode === 'Native', 'WorkflowPreparationModeInvalid', 'mode');
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes }));
        const context = await this.workflow.prepareNativeRenameContext(catalog, fixed.input, fixed.scopes, signal);
        requireValue(context.source.operation === 'Rename', 'WorkflowPreparationMismatch', 'source');
        return this.prepare(store, revision, stepKey, attempt, catalog, fixed.parentApp, { kind: 'Rename', baseline: fixed.input.baseline,
            name: fixed.input.name, principal: fixed.input.principal }, context.candidate, context.source.resources, fixed.scopes, signal, mode === 'Native', context.source.builderBindings);
    }
    /** Reloads the original attempt, complete source release and caller scopes. It cannot select today's definition. */
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        signal?.throwIfAborted();
        const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId);
        requireValue(run.revision === revision && same(run.identity, this.identity), 'WorkflowRunBindingMismatch', 'run');
        const step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        const state = currentAttempt(step), request = state.prepared?.request;
        requireValue(state.attempt === attempt && request?.candidate.input.objectKind === 'Workflow', 'MissingWorkflowFixedRequest', 'request');
        const input = request.candidate.input;
        requireValue(!isScheduledWorkflowExecutionInput(input), 'WorkflowTypeMismatch', 'input');
        requireValue(same(input.publication, this.publication) && same(input.target, step.definition.target)
            && same(request.binding, this.binding(input.operation, input.nativeSaveContractHash !== undefined)), 'WorkflowFixedRequestMismatch', 'request');
        const snapshots = state.prepared.snapshots;
        requireValue(snapshots.length === 1 && 'kind' in snapshots[0].ref, 'CatalogSnapshotRequired', 'snapshot');
        const ref = snapshots[0].ref;
        requireValue('kind' in ref && same(ref.allowedScopes, fixedScopes) && same(input.allowedScopes, fixedScopes), 'WorkflowScopeBindingMismatch', 'scopes');
        const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + '/' + snapshots[0].directory + '/release' }, signal);
        let nodeContext;
        if (input.builderBindings !== undefined) {
            const readSource = input.nodeContextSnapshot?.kind === 'StandaloneWorkflowNodeSnapshot'
                ? readStandaloneApprovalWorkflowResources : readCompleteWorkflowResources;
            const source = await readSource(original.catalog, fixedScopes, signal);
            requireValue(same(source.release, input.resourceRelease) && same(source.builderBindings, input.builderBindings)
                && same(source.resources, input.resources), 'WorkflowAgentSnapshotMismatch', 'restoredWorkflowSource');
            if (input.operation === 'Create') {
                requireValue(input.preparation.kind === 'Create' && input.nodeContextSnapshot, 'WorkflowNodeContextCapabilityRequired', 'preparation');
                const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target } = input.target;
                const principal = workflowPrincipalFromReads(input.preparation.reads, target);
                nodeContext = await this.workflow.restoreNodeContext(input.nodeContextSnapshot, principal, target, source, signal, input.preparation.input.definitionJson);
            }
            else if (input.preparation.kind === 'ApprovalDraftEdit') {
                requireValue(input.nodeContextSnapshot, 'WorkflowNodeContextCapabilityRequired', 'preparation');
                const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target } = input.target;
                nodeContext = await this.workflow.restoreNodeContext(input.nodeContextSnapshot, input.preparation.principal, target, source, signal, input.definition.definition, input.preparation.baseline);
                validateNativeApprovalDefinition(input.definition.definition, input.definition.target, input.preparation.principal, { resources: source.resources, finalizedContext: workflowNodeFinalizedContext(nodeContext) }, input.publication, signal, workflowNodeRunValidation(nodeContext, this.dependencies.finalizedValidation));
            }
        }
        // Provider preload authorization differs from tool Catalog scopes; readComplete already authenticated those bytes.
        if (!input.builderBindings) {
            for (const resource of input.resources) {
                const document = await original.catalog.get(resource.relativePath, fixedScopes, signal);
                requireValue(document.content === resource.content && document.contentHash === resource.contentHash, 'WorkflowResourceHashMismatch', resource.relativePath);
            }
        }
        const authority = nodeContext && input.preparation.kind === 'Create'
            ? issueWorkflowExecutionAuthority(input, nodeContext, this.dependencies.finalizedValidation) : undefined;
        requireValue(same(request.arguments, workflowExecutionArguments(input)), 'WorkflowFixedRequestMismatch', 'request.arguments');
        signal?.throwIfAborted();
        return { run, step, state, request, input, authority };
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const fixed = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(fixed.request.binding.adapterBinding === WORKFLOW_EXECUTION_BINDING, 'WorkflowSimulationBindingRequired', 'request');
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', fixed.request.binding, connectionOf(this.identity), signal, fixed.authority);
        await this.abortBarrier(store, handoff.run.revision, signal);
        return { ...handoff, mode: 'WorkflowSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixedAction = deepFreeze(structuredClone(action));
        const fixed = await this.restorePrepared(store, revision, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
        requireValue(same(fixedAction, fixed.state.fileAction), 'FileActionMismatch', 'action');
        const claim = await store.claimWorkflowSimulation(this.identity, revision, fixedAction, signal, fixed.authority);
        await this.abortBarrier(store, claim.run.revision, signal);
        return { ...claim, mode: 'WorkflowSimulation', nativeSubmit: false, formalIdentity: null };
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
        requireValue(fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, 'WorkflowNativeSaveContractRequired', 'request');
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', fixed.request.binding, connectionOf(this.identity), signal, fixed.authority);
        await this.abortBarrier(store, handoff.run.revision, signal);
        return handoff;
    }
    /** Durable native claim precedes exposure of the one exact registered call. Old simulations remain closed. */
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixedAction = deepFreeze(structuredClone(action));
        const fixed = await this.restorePrepared(store, revision, fixedAction.stepKey, fixedAction.attempt, scopes, signal);
        requireValue(fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, 'WorkflowIdentityReceiptUnconfirmed', 'transport');
        requireValue(same(fixedAction, fixed.state.fileAction), 'FileActionMismatch', 'action');
        const claim = await store.claimNativeDispatch(this.identity, revision, fixedAction, signal, fixed.authority);
        await this.abortBarrier(store, claim.run.revision, signal);
        return { ...claim, call: { registeredToolName: registeredTool('appbuilder_component_save'), arguments: claim.request.arguments } };
    }
    async acceptResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        const restored = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(restored.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING && same(fixed.action, restored.state.fileAction), 'WorkflowNativeSaveContractRequired', 'action');
        return store.acceptReceipt(this.identity, revision, { action: fixed.action,
            outcome: workflowNativeSaveResponse(restored.input, restored.request.requestHash, asJson(fixed.response)) });
    }
    async submitOnce(store, revision, action, call, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call;
        const claim = await this.dispatchGate(store, revision, fixed.action, fixed.scopes, signal);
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
        return this.acceptResponse(store, run.revision, fixed.action, response, fixed.scopes);
    }
    async confirmedSource(store, revision, stepKey, attempt, scopes, signal) {
        const fixed = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        if (fixed.request.binding.adapterBinding !== WORKFLOW_NATIVE_SAVE_BINDING)
            return null;
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    async initializeLifecycle(store, revision, stepKey, attempt, input, scopes, signal) {
        requireValue(this.lifecycleEnabled, 'WorkflowLifecycleNotInRelease', 'release');
        const fixed = deepFreeze(structuredClone({ input, scopes }));
        await this.restorePrepared(store, revision, stepKey, attempt, fixed.scopes, signal);
        return store.initializeWorkflowLifecycle(this.identity, revision, stepKey, attempt, fixed.input, signal);
    }
    async lifecycleNext(store, revision, scopes, signal) {
        requireValue(this.lifecycleEnabled, 'WorkflowLifecycleNotInRelease', 'release');
        const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.identity.runId), lifecycle = run.workflowLifecycle;
        requireValue(lifecycle, 'WorkflowLifecycleUnavailable', 'run');
        await this.restorePrepared(store, revision, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixedScopes, signal);
        const summary = workflowLifecycleSummary(run);
        if (summary.status !== 'Ready')
            return { run, summary, call: null };
        const claim = await store.claimWorkflowLifecycle(this.identity, revision, signal);
        return { ...claim, summary: workflowLifecycleSummary(claim.run) };
    }
    async acceptLifecycleResponse(store, revision, actionRef, response, scopes) {
        requireValue(this.lifecycleEnabled, 'WorkflowLifecycleNotInRelease', 'release');
        const fixed = deepFreeze(structuredClone({ actionRef, response, scopes })), run = await store.loadRun(this.identity.runId), lifecycle = run.workflowLifecycle;
        requireValue(lifecycle, 'WorkflowLifecycleUnavailable', 'run');
        await this.restorePrepared(store, revision, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixed.scopes);
        return store.acceptWorkflowLifecycleResponse(this.identity, revision, fixed.actionRef, asJson(fixed.response));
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
            let raw;
            try {
                signal?.throwIfAborted();
                raw = await callback(next.call, signal);
            }
            catch {
                raw = { isError: true };
            }
            run = await store.loadRun(this.identity.runId);
            if (signal?.aborted && !run.cancelled)
                run = await store.cancelRun(this.identity, run.revision);
            const accepted = await this.acceptLifecycleResponse(store, run.revision, next.call.actionRef, raw, fixedScopes);
            if (accepted.run.workflowLifecycle.calls.at(-1).result.status === 'Pending') {
                try {
                    await wait(1000, undefined, { signal });
                }
                catch { /* The next loop records cancellation without another transport. */ }
            }
        }
    }
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        const state = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(same(state.state.fileAction, fixed.action), 'FileActionMismatch', 'action');
        const outcome = workflowSimulationResponse(asJson(fixed.response));
        const accepted = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome });
        return { ...accepted, responseHash: contentHash(asJson(fixed.response)), mode: 'WorkflowSimulation', formalIdentity: null };
    }
    /** Test callback only. Once claimed, every outcome stays Unknown; no retries or identity promotion. */
    async runSimulation(store, revision, action, simulate, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), callback = simulate;
        const claim = await this.claimSimulation(store, revision, fixed.action, fixed.scopes, signal);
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
        return this.acceptSimulatedResponse(store, run.revision, fixed.action, response, fixed.scopes);
    }
    /** Legacy simulation observation helper; native confirmations use confirmedSource with the retained Store. */
    confirmedWorkflow() { return null; }
}
export function workflowStoreTarget(parent, workflow) {
    return deepFreeze({ kind: 'Workflow', workspaceId: parent.workspaceId, appId: parent.appId, ...workflow });
}
