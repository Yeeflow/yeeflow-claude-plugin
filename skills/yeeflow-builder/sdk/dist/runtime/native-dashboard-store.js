import { registeredTool } from '../contracts/tool-names.js';
import { DASHBOARD_SAVE_BINDING, prepareDashboardSave, isNativeDashboardSaveInput, dashboardSaveResponse, validateDashboardSaveParent } from './dashboard-save.js';
import { assertJson, deepFreeze, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { NativeDashboardAdapter, dashboardScopes, captureDashboardCatalogEntry, dashboardPageResources } from './native-dashboard-page.js';
import { DASHBOARD_EXECUTION_BINDING, dashboardExecutionArguments, dashboardNativeFactsHash, dashboardSaveToolHash, dashboardSimulationResponse, dashboardExecutionBinding } from './dashboard-execution.js';
import { createCatalogSnapshot } from './resource-snapshot.js';
import { captureAppPluginPublication } from './cli-release.js';
import { asJson, checkIdentity, connectionOf, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
/** Finite Type103 preparation on the original Store; native dispatch and identity gates remain closed. */
export class NativeDashboardStoreAdapter {
    identity;
    publication;
    report;
    constructor(identity, release) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.publication = captureAppPluginPublication(release);
        this.report = new NativeDashboardAdapter(connectionOf(identity));
        requireValue(this.publication.host === identity.host && this.publication.environment === identity.environment && this.publication.endpoint === identity.endpoint, 'DashboardStorePublicationMismatch', 'identity/publication');
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'dashboard.page', storeIntegration: 'OriginalLocalStepStore', preparation: ['FiniteUpdate'],
            restoreOriginals: true, localSimulationOnce: true, nativeCreate: false, nativeSubmit: false, formalIdentity: null,
            automaticReadback: false, automaticReplay: false, nativeBlockers: ['AUTO-017', 'AUTO-018'], nativeSave: { binding: DASHBOARD_SAVE_BINDING, nativeCreate: true, nativeSubmit: true, structuralUpdate: false, formalIdentity: 'OwnCompletedDashboardSave', publicationRequired: false, queriesOnPageOpen: true } });
    }
    binding(input) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: 'dashboard.page', operation: input?.operation.toLowerCase() ?? 'update',
            toolName: 'appbuilder_component_save', contractHash: dashboardSaveToolHash, adapterBinding: input ? dashboardExecutionBinding(input) : DASHBOARD_EXECUTION_BINDING });
    }
    async prepareSave(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const captured = structuredClone({ parentApp, input, scopes });
        requireValue(captured.input.intent.nativeActionStep === undefined || captured.input.intent.nativeActionStep === true, 'DashboardSaveIntentInvalid', 'nativeActionStep');
        requireValue(captured.input.intent.stateExpression === undefined || captured.input.intent.stateExpression === 'SingleVariable', 'DashboardSaveIntentInvalid', 'stateExpression');
        if (captured.input.intent.create.source !== null && captured.input.intent.create.page === undefined) {
            captured.input.intent.nativeActionStep = true;
            captured.input.intent.stateExpression = 'SingleVariable';
        }
        const fixed = deepFreeze(captured), releaseDirectory = catalog.releaseDirectory, get = catalog.get, entry = captureDashboardCatalogEntry(catalog, signal);
        const resources = await dashboardPageResources(catalog, fixed.scopes, signal, fixed.input.intent.create.page, fixed.input.kind === 'DashboardSaveUpdate' ? fixed.input.edits : undefined), definition = prepareDashboardSave(fixed.input, resources);
        const execution = {
            objectKind: 'Dashboard',
            operation: definition.operation,
            target: {
                kind: 'Dashboard',
                workspaceId: fixed.parentApp.workspaceId,
                appId: fixed.parentApp.appId,
                ...definition.target
            },
            parentApp: fixed.parentApp,
            definition,
            preparation: definition.domain,
            publication: this.publication,
            resourceRelease: catalog.lock,
            nativeFactsHash: dashboardNativeFactsHash,
            allowedScopes: [...fixed.scopes],
            resources,
            references: [],
            changedPaths: definition.domain.changedPaths
        };
        if (fixed.input.kind === 'DashboardSaveUpdate') {
            const p = fixed.input.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
            requireValue(own && same(own.identity, this.identity), 'DashboardSaveOwnCreateRequired', 'identity');
            const b = fixed.input.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : undefined;
            requireValue(!prior || same(prior.identity, this.identity), 'DashboardSaveOwnBaselineMismatch', 'identity');
            validateDashboardSaveParent(execution, own, prior);
        }
        entry.check();
        const built = candidate(execution), args = dashboardExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map((r) => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, execution.resourceRelease) &&
            catalog.releaseDirectory === releaseDirectory &&
            catalog.get === get, 'DashboardSaveCatalogChanged', 'catalog');
        const request = fixRequest({
            candidate: built,
            binding: this.binding(execution),
            arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: {
                candidateHash: contentHash(asJson(built)),
                encodedArgumentsHash: contentHash(args),
                schemaHash: dashboardSaveToolHash,
                policy: definition.operation === 'Create'
                    ? 'ProductStrict'
                    : 'ProductChangeScopedCompatibility',
                checkedPaths: execution.changedPaths
            }
        });
        signal?.throwIfAborted();
        entry.check();
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
        entry.check();
        return run;
    }
    async saveHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeDashboardSaveInput(request.candidate.input), 'DashboardSaveContractRequired', 'input');
        requireValue(request.candidate.input.definition.nativeSubmit, 'DashboardStructuralSaveReceiptUnsupported', 'native receipt');
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async saveDispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
        requireValue(isNativeDashboardSaveInput(request.candidate.input), 'DashboardSaveContractRequired', 'input');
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
    async acceptSaveResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(isNativeDashboardSaveInput(request.candidate.input), 'DashboardSaveContractRequired', 'input');
        return store.acceptReceipt(this.identity, revision, {
            action: fixed.action,
            outcome: dashboardSaveResponse(request.candidate.input, request.requestHash, asJson(fixed.response))
        });
    }
    async confirmedSave(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeDashboardSaveInput(request.candidate.input), 'DashboardSaveContractRequired', 'input');
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), entry = captureDashboardCatalogEntry(catalog, signal), releaseDirectory = catalog.releaseDirectory;
        const context = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
        entry.check();
        const target = { kind: 'Dashboard', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context.candidate.target };
        const execution = { objectKind: 'Dashboard', operation: 'Update', target, parentApp: fixed.parentApp, definition: context.candidate,
            preparation: context.preparation.candidate, publication: this.publication, resourceRelease: context.preparation.release, nativeFactsHash: dashboardNativeFactsHash,
            allowedScopes: [...fixed.scopes], resources: context.preparation.candidate.resources, references: [], changedPaths: context.preparation.candidate.diff.map(d => d.path) };
        const built = candidate(execution), args = dashboardExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), fixed.scopes, signal);
        entry.check();
        requireValue(same(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'DashboardCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: dashboardSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        entry.check();
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
        entry.check();
        return run;
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        const fixedScopes = dashboardScopes(scopes, signal), request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(input.objectKind === 'Dashboard' && same(request.binding, this.binding(input)) && same(input.publication, this.publication)
            && same(input.allowedScopes, fixedScopes) && same(request.arguments, dashboardExecutionArguments(input)), 'DashboardStoreRequestMismatch', 'request');
        if (isNativeDashboardSaveInput(input) && input.definition.construction.kind === 'DashboardSaveUpdate') {
            const p = input.definition.construction.confirmedCreate, own = await store.confirmedSubmission(this.identity.runId, p.stepKey, p.attempt);
            requireValue(own && same(own.identity, this.identity), 'DashboardSaveOwnCreateRequired', 'identity');
            const b = input.definition.construction.baselineParent, prior = b ? await store.confirmedSubmission(this.identity.runId, b.stepKey, b.attempt) : undefined;
            requireValue(!prior || same(prior.identity, this.identity), 'DashboardSaveOwnBaselineMismatch', 'identity');
            validateDashboardSaveParent(input, own, prior);
        }
        signal?.throwIfAborted();
        return request;
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
        signal?.throwIfAborted();
        return { ...handoff, mode: 'DashboardSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        const claimed = await store.claimDashboardSimulation(this.identity, revision, fixed, signal);
        signal?.throwIfAborted();
        return { ...claimed, mode: 'DashboardSimulation', nativeSubmit: false, formalIdentity: null };
    }
    /** Explicit local fixture observation; a late response does not become native acceptance. */
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: dashboardSimulationResponse(asJson(parseMcpBody(fixed.response))) });
        return { ...result, mode: 'DashboardSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        requireValue(false, 'DashboardSaveUnconfirmed', 'safePageCarrier/formalDashboardReceipt');
    }
}
