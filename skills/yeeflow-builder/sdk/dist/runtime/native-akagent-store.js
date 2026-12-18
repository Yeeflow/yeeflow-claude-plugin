import { registeredTool } from '../contracts/tool-names.js';
import { AKAGENT_SAVE_BINDINGS, akAgentExecutionBinding, anyAkAgentExecutionArguments, prepareAkAgentSave, isNativeAkAgentSaveInput, akAgentSaveResponse, validateAkAgentSaveParent } from './akagent-save.js';
import { assertJson, deepFreeze, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { NativeAgentAdapter, NativeCopilotAdapter, akAgentScopes, captureAkAgentCatalogEntry, akAgentResources } from './native-agent-copilot.js';
import { AKAGENT_EXECUTION_BINDINGS, akAgentObjectId, akAgentExecutionArguments, akAgentNativeFactsHash, akAgentSaveToolHash, akAgentSimulationResponse, prepareNativeAkAgentUpdate } from './akagent-execution.js';
import { createCatalogSnapshot } from './resource-snapshot.js';
import { captureAppPluginPublication } from './cli-release.js';
import { asJson, checkIdentity, connectionOf, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
/** Finite per-kind Update on the original Store. No native dispatcher or synthetic Agent profile. */
class AkAgentStoreAdapter {
    agentKind;
    identity;
    publication;
    constructor(agentKind, identity, release) {
        this.agentKind = agentKind;
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.publication = captureAppPluginPublication(release);
        if (agentKind === 'AIAgent')
            new NativeAgentAdapter(connectionOf(identity));
        else
            new NativeCopilotAdapter(connectionOf(identity));
        requireValue(this.publication.host === identity.host && this.publication.environment === identity.environment && this.publication.endpoint === identity.endpoint, 'AkAgentStorePublicationMismatch', 'identity/publication');
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: akAgentObjectId(this.agentKind), agentKind: this.agentKind, storeIntegration: 'OriginalLocalStepStore',
            preparation: ['FiniteUpdate'], restoreOriginals: true, localSimulationOnce: true, nativeCreate: false, nativeSubmit: false, formalIdentity: null,
            automaticReadback: false, automaticReplay: false, nativeBlockers: ['AUTO-020', 'AUTO-021'], nativeSave: { available: true, binding: AKAGENT_SAVE_BINDINGS[this.agentKind], nativeCreate: true, nativeSubmit: true, formalIdentity: 'OwnCompletedAkAgentSave' } });
    }
    binding(input) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: akAgentObjectId(this.agentKind), operation: input?.operation.toLowerCase() ?? 'update',
            toolName: 'appbuilder_component_save', contractHash: akAgentSaveToolHash, adapterBinding: input ? akAgentExecutionBinding(input) : AKAGENT_EXECUTION_BINDINGS[this.agentKind] });
    }
    async prepareSave(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), entry = captureAkAgentCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
        const resources = await akAgentResources(catalog, fixed.scopes, signal), definition = prepareAkAgentSave(fixed.input, resources);
        requireValue(definition.agentKind === this.agentKind, 'AkAgentSaveKindMismatch', 'kind');
        const execution = { objectKind: this.agentKind, operation: definition.operation,
            target: { kind: this.agentKind, workspaceId: fixed.parentApp.workspaceId, ...definition.target }, parentApp: fixed.parentApp,
            definition, preparation: definition.domain, publication: this.publication, resourceRelease: catalog.lock,
            nativeFactsHash: akAgentNativeFactsHash, allowedScopes: [...fixed.scopes], resources, references: [], changedPaths: definition.domain.changedPaths };
        if (fixed.input.kind === 'AkAgentSaveUpdate') {
            const p = fixed.input, own = await store.confirmedSubmission(this.identity.runId, p.confirmedCreate.stepKey, p.confirmedCreate.attempt);
            const b = p.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : undefined;
            requireValue(own && same(own.identity, this.identity) && (!prior || same(prior.identity, this.identity)), 'AkAgentSaveOwnParentMismatch', 'identity');
            validateAkAgentSaveParent(execution, own, prior);
        }
        entry.check();
        const built = candidate(execution), args = anyAkAgentExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, resources.map(r => r.relativePath), fixed.scopes, signal);
        entry.check();
        requireValue(same(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'AkAgentSaveCatalogChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(execution), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: akAgentSaveToolHash,
                policy: execution.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        entry.check();
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
        entry.check();
        return run;
    }
    async saveHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeAkAgentSaveInput(request.candidate.input), 'AkAgentSaveContractRequired', 'input');
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async saveDispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes }));
        const request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
        requireValue(isNativeAkAgentSaveInput(request.candidate.input), 'AkAgentSaveContractRequired', 'input');
        const claim = await store.claimNativeDispatch(this.identity, revision, fixed.action, signal);
        signal?.throwIfAborted();
        return { ...claim, call: { registeredToolName: registeredTool('appbuilder_component_save'), arguments: claim.request.arguments } };
    }
    async acceptSaveResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        const request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(isNativeAkAgentSaveInput(request.candidate.input), 'AkAgentSaveContractRequired', 'input');
        return store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: akAgentSaveResponse(request.candidate.input, request.requestHash, asJson(fixed.response)) });
    }
    async confirmedSave(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeAkAgentSaveInput(request.candidate.input), 'AkAgentSaveContractRequired', 'input');
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), entry = captureAkAgentCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
        requireValue(fixed.input.kind === this.agentKind, 'AkAgentKindInvalid', 'input');
        const connection = connectionOf(this.identity);
        const preparation = this.agentKind === 'AIAgent'
            ? await new NativeAgentAdapter(connection).prepareUpdateSnapshot(catalog, fixed.input, fixed.scopes, signal)
            : await new NativeCopilotAdapter(connection).prepareUpdateSnapshot(catalog, fixed.input, fixed.scopes, signal);
        entry.check();
        const target = { kind: this.agentKind, workspaceId: fixed.parentApp.workspaceId, ...preparation.candidate.input.target };
        const execution = { objectKind: this.agentKind, operation: 'Update', target, parentApp: fixed.parentApp,
            definition: prepareNativeAkAgentUpdate(preparation.candidate), preparation: preparation.candidate, publication: this.publication,
            resourceRelease: preparation.release, nativeFactsHash: akAgentNativeFactsHash, allowedScopes: [...fixed.scopes],
            resources: preparation.candidate.input.resources, references: [], changedPaths: preparation.candidate.diff.map(d => d.path) };
        const built = candidate(execution), args = akAgentExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), fixed.scopes, signal);
        entry.check();
        requireValue(same(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'AkAgentCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: akAgentSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        entry.check();
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
        entry.check();
        return run;
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        const fixedScopes = akAgentScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue((input.objectKind === 'AIAgent' || input.objectKind === 'Copilot') && input.objectKind === this.agentKind && same(request.binding, this.binding(input))
            && same(input.publication, this.publication) && same(input.allowedScopes, fixedScopes) && same(request.arguments, anyAkAgentExecutionArguments(input)), 'AkAgentStoreRequestMismatch', 'request');
        signal?.throwIfAborted();
        return request;
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
        signal?.throwIfAborted();
        return { ...handoff, mode: 'AkAgentSimulation', agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        const claimed = await store.claimAkAgentSimulation(this.identity, revision, fixed, this.agentKind, signal);
        signal?.throwIfAborted();
        return { ...claimed, mode: 'AkAgentSimulation', agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
    }
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: akAgentSimulationResponse(asJson(parseMcpBody(fixed.response)), this.agentKind) });
        return { ...result, mode: 'AkAgentSimulation', agentKind: this.agentKind, nativeSubmit: false, formalIdentity: null };
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        requireValue(false, 'AkAgentSaveUnconfirmed', 'safeDraftPayload/formalOwnIdentity');
    }
}
export class NativeAgentStoreAdapter extends AkAgentStoreAdapter {
    constructor(identity, release) { super('AIAgent', identity, release); }
}
export class NativeCopilotStoreAdapter extends AkAgentStoreAdapter {
    constructor(identity, release) { super('Copilot', identity, release); }
}
