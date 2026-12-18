import { registeredTool } from '../contracts/tool-names.js';
import { DATA_REPORT_DRAFT_BINDING, dataReportDraftResources, prepareDataReportDraft, isNativeDataReportDraftInput, dataReportDraftSaveResponse, validateDataReportDraftParent } from './data-report-draft.js';
import { assertJson, deepFreeze, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { NativeDataReportAdapter, dataReportScopes } from './native-data-report.js';
import { DATA_REPORT_EXECUTION_BINDING, dataReportExecutionBinding, dataReportExecutionArguments, dataReportNativeFactsHash, dataReportSaveToolHash, dataReportSimulationResponse } from './data-report-execution.js';
import { DATA_REPORT_PARENT_BINDING } from './data-report-parent.js';
import { createCatalogSnapshot } from './resource-snapshot.js';
import { captureAppPluginPublication } from './cli-release.js';
import { asJson, checkIdentity, connectionOf, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
/** Finite Type64 native draft operations on the original Store; legacy bindings keep their offline gates. */
export class NativeDataReportStoreAdapter {
    identity;
    publication;
    report;
    constructor(identity, release) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.publication = captureAppPluginPublication(release);
        this.report = new NativeDataReportAdapter(connectionOf(identity));
        requireValue(this.publication.host === identity.host && this.publication.environment === identity.environment && this.publication.endpoint === identity.endpoint, 'DataReportStorePublicationMismatch', 'identity/publication');
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'report.data', storeIntegration: 'OriginalLocalStepStore', preparation: ['FiniteUpdate'],
            parentConstruction: { create: true, independentNameOnlyUpdate: true, binding: DATA_REPORT_PARENT_BINDING },
            nativeDraft: { binding: DATA_REPORT_DRAFT_BINDING, nativeCreate: true, nativeSubmit: true, formalIdentity: 'OwnCompletedDataReportSave', publisherInvocation: false, savedPublicationState: 'Unconfirmed', initialLoadMayOccurOnSave: true, initialLoadOnPublish: true },
            restoreOriginals: true, localSimulationOnce: true, nativeCreate: false, nativeSubmit: false, formalIdentity: null,
            automaticReadback: false, automaticReplay: false, nativeBlockers: ['LegacyOfflineBinding'] });
    }
    binding(input) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: 'report.data', operation: input?.operation === 'Create' ? 'create' : 'update',
            toolName: 'appbuilder_component_save', contractHash: dataReportSaveToolHash, adapterBinding: input ? dataReportExecutionBinding(input) : DATA_REPORT_EXECUTION_BINDING });
    }
    async prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const resources = await dataReportDraftResources(catalog, fixed.scopes, signal), definition = prepareDataReportDraft(fixed.input, resources);
        const execution = {
            objectKind: 'DataReport',
            operation: definition.operation,
            target: {
                kind: 'DataReport',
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
            changedPaths: definition.domain.diff.map((d) => d.path)
        };
        if (fixed.input.kind === 'DataReportDraftRename') {
            const p = fixed.input.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
            requireValue(own && same(own.identity, this.identity), 'DataReportDraftOwnCreateRequired', 'identity');
            validateDataReportDraftParent(execution, own);
        }
        signal?.throwIfAborted();
        const built = candidate(execution), args = dataReportExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map((r) => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, execution.resourceRelease) &&
            catalog.releaseDirectory === releaseDirectory &&
            catalog.get === get, 'DataReportDraftCatalogChanged', 'catalog');
        const request = fixRequest({
            candidate: built,
            binding: this.binding(execution),
            arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: {
                candidateHash: contentHash(asJson(built)),
                encodedArgumentsHash: contentHash(args),
                schemaHash: dataReportSaveToolHash,
                policy: definition.operation === 'Create'
                    ? 'ProductStrict'
                    : 'ProductChangeScopedCompatibility',
                checkedPaths: execution.changedPaths
            }
        });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async draftHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeDataReportDraftInput(request.candidate.input), 'DataReportDraftContractRequired', 'input');
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async draftDispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
        requireValue(isNativeDataReportDraftInput(request.candidate.input), 'DataReportDraftContractRequired', 'input');
        const claim = await store.claimNativeDispatch(this.identity, revision, fixed.action, signal);
        signal?.throwIfAborted();
        return {
            ...claim,
            call: {
                registeredToolName: registeredTool('appbuilder_component_save'),
                arguments: claim.request.arguments
            }
        };
    }
    async acceptDraftResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(isNativeDataReportDraftInput(request.candidate.input), 'DataReportDraftContractRequired', 'input');
        return store.acceptReceipt(this.identity, revision, {
            action: fixed.action,
            outcome: dataReportDraftSaveResponse(request.candidate.input, request.requestHash, asJson(fixed.response))
        });
    }
    async confirmedDraft(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeDataReportDraftInput(request.candidate.input), 'DataReportDraftContractRequired', 'input');
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    async prepareParent(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get, release = structuredClone(catalog.lock);
        const context = await this.report.prepareParentContext(catalog, fixed.input, fixed.scopes, signal);
        const execution = { objectKind: 'DataReport', operation: context.candidate.operation,
            target: { kind: 'DataReport', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context.candidate.target },
            parentApp: fixed.parentApp, definition: context.candidate, preparation: context.candidate.domain, publication: this.publication,
            resourceRelease: context.release, nativeFactsHash: dataReportNativeFactsHash, allowedScopes: [...fixed.scopes], resources: context.candidate.domain.resources,
            references: [], changedPaths: context.candidate.domain.diff.map(d => d.path) };
        const built = candidate(execution), args = dataReportExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, release) && same(release, context.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, 'DataReportCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(execution), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: dataReportSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory;
        const context = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
        const target = { kind: 'DataReport', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context.candidate.target };
        const execution = { objectKind: 'DataReport', operation: 'Update', target, parentApp: fixed.parentApp, definition: context.candidate,
            preparation: context.preparation.candidate, publication: this.publication, resourceRelease: context.preparation.release, nativeFactsHash: dataReportNativeFactsHash,
            allowedScopes: [...fixed.scopes], resources: context.preparation.candidate.resources, references: [], changedPaths: context.preparation.candidate.diff.map(d => d.path) };
        const built = candidate(execution), args = dataReportExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'DataReportCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: dataReportSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        const fixedScopes = dataReportScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(input.objectKind === 'DataReport' && same(request.binding, this.binding(input)) && same(input.publication, this.publication)
            && same(input.allowedScopes, fixedScopes) && same(request.arguments, dataReportExecutionArguments(input)), 'DataReportStoreRequestMismatch', 'request');
        if (isNativeDataReportDraftInput(input) && input.definition.construction.kind === 'DataReportDraftRename') {
            const p = input.definition.construction.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
            requireValue(own && same(own.identity, this.identity), 'DataReportDraftOwnCreateRequired', 'identity');
            validateDataReportDraftParent(input, own);
        }
        signal?.throwIfAborted();
        return request;
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
        signal?.throwIfAborted();
        return { ...handoff, mode: 'DataReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        const claimed = await store.claimDataReportSimulation(this.identity, revision, fixed, signal);
        signal?.throwIfAborted();
        return { ...claimed, mode: 'DataReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    /** Explicit local fixture observation; a late response does not become native acceptance. */
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: dataReportSimulationResponse(asJson(parseMcpBody(fixed.response))) });
        return { ...result, mode: 'DataReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        requireValue(false, 'DataReportSaveUnconfirmed', 'safeParentCarrier/formalDataReportReceipt');
    }
}
