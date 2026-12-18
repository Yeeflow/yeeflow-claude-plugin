import { registeredTool } from '../contracts/tool-names.js';
import { FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportStatusRepairContractHash, formReportDraftContractHash, isNativeFormReportDraftInput, formReportDraftExecutionArguments, prepareFormReportDraft, validateFormReportDraftParent, formReportDraftSaveResponse } from './form-report-draft.js';
import { formReportDraftResources, formReportStatusRepairResources } from './real-source-form-report.js';
import { RealSourceFormReportAdapter, realSourceFormReportScopes } from './real-source-form-report.js';
import { REAL_SOURCE_FORM_REPORT_BINDING, anyFormReportExecutionArguments, realSourceFormReportFactsHash } from './form-report-real-source.js';
import { assertJson, deepFreeze, requireValue } from '../contracts/values.js';
import { candidate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { NativeFormReportAdapter, formReportScopes } from './native-form-report.js';
import { FORM_REPORT_EXECUTION_BINDING, formReportExecutionArguments, formReportNativeFactsHash, formReportSaveToolHash, formReportSimulationResponse } from './form-report-execution.js';
import { createCatalogSnapshot } from './resource-snapshot.js';
import { captureAppPluginPublication } from './cli-release.js';
import { asJson, checkIdentity, connectionOf, same } from './step-record.js';
import { contentHash, fixRequest } from './protocol.js';
import { captureCatalogLock } from './catalog-binding.js';
/** Original Type32 Store with a separate human-confirmed native draft binding. */
export class NativeFormReportStoreAdapter {
    identity;
    publication;
    report;
    realReport;
    constructor(identity, release) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.publication = captureAppPluginPublication(release);
        this.report = new NativeFormReportAdapter(connectionOf(identity));
        this.realReport = new RealSourceFormReportAdapter(connectionOf(identity));
        requireValue(this.publication.host === identity.host && this.publication.environment === identity.environment && this.publication.endpoint === identity.endpoint, 'ReportStorePublicationMismatch', 'identity/publication');
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'report.form', storeIntegration: 'OriginalLocalStepStore', preparation: ['FiniteUpdate', 'RealSourceParentCreate', 'IndependentLocalParentUpdate'],
            restoreOriginals: true, localSimulationOnce: true, nativeCreate: false, nativeSubmit: false, formalIdentity: null,
            nativeDraft: { binding: FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportStatusRepairContractHash, nativeCreate: true, nativeSubmit: true, formalIdentity: 'OwnCompletedFormReportSave', status: 0, statusStability: 'TemporaryUserApproved', listItemPermissions: true, refresh: false, pageProof: false, dataProof: false },
            nativeStatusRepair: { binding: FORM_REPORT_STATUS_REPAIR_BINDING, nativeSubmit: true, changedPaths: ['/List/Status'], fromStatus: 0, toStatus: 1, requiresOwnConfirmedSavedParent: true, refresh: false, publication: false },
            automaticReadback: false, automaticReplay: false, nativeBlockers: ['AUTO-013', 'AUTO-014'] });
    }
    binding(operation = 'update', real = false, draft = false, repair = false) {
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host, objectId: 'report.form', operation,
            toolName: 'appbuilder_component_save', contractHash: formReportSaveToolHash, adapterBinding: repair ? FORM_REPORT_STATUS_REPAIR_BINDING : draft ? FORM_REPORT_DRAFT_BINDING : real ? REAL_SOURCE_FORM_REPORT_BINDING : FORM_REPORT_EXECUTION_BINDING });
    }
    async prepareUpdate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory;
        const context = await this.report.prepareNativeUpdateContext(catalog, fixed.input, fixed.scopes, signal);
        const target = { kind: 'FormReport', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...context.candidate.target };
        const execution = { objectKind: 'FormReport', operation: 'Update', target, parentApp: fixed.parentApp, definition: context.candidate,
            preparation: context.preparation.candidate, publication: this.publication, resourceRelease: context.preparation.release, nativeFactsHash: formReportNativeFactsHash,
            allowedScopes: [...fixed.scopes], resources: context.preparation.candidate.resources, references: [], changedPaths: context.preparation.candidate.diff.map(d => d.path) };
        const built = candidate(execution), args = formReportExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), fixed.scopes, signal);
        requireValue(same(snapshot.release, execution.resourceRelease) && catalog.releaseDirectory === releaseDirectory, 'ReportCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: formReportSaveToolHash,
                policy: 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async prepareRealCreate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const context = await this.realReport.prepareCreateContext(catalog, fixed.input, fixed.scopes, signal);
        return this.prepareReal(store, revision, stepKey, attempt, catalog, fixed.parentApp, context, releaseDirectory, get, signal);
    }
    async prepareRealUpdate(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const fixed = deepFreeze(structuredClone({ parentApp, input, scopes })), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const context = await this.realReport.prepareUpdateContext(catalog, fixed.input, fixed.scopes, signal);
        return this.prepareReal(store, revision, stepKey, attempt, catalog, fixed.parentApp, context, releaseDirectory, get, signal);
    }
    async prepareReal(store, revision, stepKey, attempt, catalog, parentApp, context, releaseDirectory, get, signal) {
        const target = { kind: 'FormReport', workspaceId: parentApp.workspaceId, appId: parentApp.appId, ...context.candidate.target };
        const execution = { objectKind: 'FormReport', operation: context.candidate.operation, target, parentApp,
            definition: context.candidate, preparation: context.preparation, publication: this.publication, resourceRelease: context.release,
            nativeFactsHash: realSourceFormReportFactsHash, allowedScopes: [...context.allowedScopes], resources: context.resources, references: [],
            changedPaths: context.candidate.domain.diff.map(d => d.path) };
        const built = candidate(execution), args = anyFormReportExecutionArguments(execution);
        const snapshot = await createCatalogSnapshot(catalog, execution.resources.map(r => r.relativePath), context.allowedScopes, signal);
        requireValue(same(snapshot.release, context.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, 'ReportCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(execution.operation === 'Create' ? 'create' : 'update', true), arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])), validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args),
                schemaHash: formReportSaveToolHash, policy: execution.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async restorePrepared(store, revision, stepKey, attempt, scopes, signal) {
        const capturedScopes = formReportScopes(scopes, signal);
        const request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt, signal), input = request.candidate.input;
        requireValue(input.objectKind === 'FormReport', 'ReportStoreRequestMismatch', 'kind');
        const draft = isNativeFormReportDraftInput(input), real = input.definition.kind === 'NativeRealSourceFormReportCandidate', fixedScopes = real ? realSourceFormReportScopes(capturedScopes, signal) : formReportScopes(capturedScopes, signal);
        requireValue(input.objectKind === 'FormReport' && same(request.binding, this.binding(input.operation === 'Create' ? 'create' : 'update', real, draft, draft && input.preparation.kind === 'FormReportStatusRepair')) && same(input.publication, this.publication)
            && same(input.allowedScopes, fixedScopes) && same(request.arguments, isNativeFormReportDraftInput(input) ? formReportDraftExecutionArguments(input) : anyFormReportExecutionArguments(input)), 'ReportStoreRequestMismatch', 'request');
        signal?.throwIfAborted();
        return request;
    }
    async prepareDraftCreate(store, revision, stepKey, attempt, catalog, parentApp, input, components, allocation, scopes, signal) {
        return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: 'FormReportDraftCreate', input, components, allocation }, scopes, signal);
    }
    async prepareDraftRename(store, revision, stepKey, attempt, catalog, parentApp, target, baseline, name, confirmedCreate, baselineRead, scopes, signal) {
        return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: 'FormReportDraftRename', target, baseline, name, confirmedCreate, baselineRead: asJson(baselineRead) }, scopes, signal);
    }
    async prepareStatusRepair(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        return this.prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, { kind: 'FormReportStatusRepair', ...input }, scopes, signal);
    }
    async prepareDraft(store, revision, stepKey, attempt, catalog, parentApp, input, scopes, signal) {
        signal?.throwIfAborted();
        assertJson({ parentApp, input, scopes });
        const captured = structuredClone({ parentApp, input, scopes });
        let parentSubmission = null;
        if (captured.input.kind !== 'FormReportDraftCreate') {
            const parent = captured.input.kind === 'FormReportStatusRepair' ? captured.input.confirmedSaved : captured.input.confirmedCreate;
            const own = parentSubmission = await store.confirmedSubmission(this.identity.runId, parent.stepKey, parent.attempt);
            requireValue(own && same(own.identity, this.identity) && own.requestHash === parent.requestHash, 'ReportDraftOwnCreateRequired', 'identity');
            const prior = await this.restorePrepared(store, revision, parent.stepKey, parent.attempt, scopes, signal);
            requireValue(isNativeFormReportDraftInput(prior.candidate.input), 'ReportDraftContractRequired', 'parent');
            const preparation = prior.candidate.input.preparation;
            const sourceMetadata = preparation.kind === 'FormReportDraftCreate' ? preparation.input.sourceMetadata : preparation.sourceMetadata;
            requireValue(captured.input.sourceMetadata === undefined || sourceMetadata !== undefined && same(captured.input.sourceMetadata, sourceMetadata), 'ReportDraftSourceMismatch', 'sourceMetadata');
            if (sourceMetadata !== undefined)
                captured.input.sourceMetadata = structuredClone(sourceMetadata);
        }
        const fixed = deepFreeze(captured), releaseDirectory = catalog.releaseDirectory, get = catalog.get;
        const binding = captureCatalogLock(catalog, 'ReportCatalogEntryChanged', signal);
        const repair = fixed.input.kind === 'FormReportStatusRepair';
        const resources = await (repair ? formReportStatusRepairResources : formReportDraftResources)(catalog, fixed.scopes, signal), definition = prepareFormReportDraft(fixed.input, this.publication, resources);
        const execution = { objectKind: 'FormReport', operation: definition.operation,
            target: { kind: 'FormReport', workspaceId: fixed.parentApp.workspaceId, appId: fixed.parentApp.appId, ...definition.target }, parentApp: fixed.parentApp,
            definition, preparation: fixed.input, publication: this.publication, resourceRelease: binding.release, nativeFactsHash: realSourceFormReportFactsHash,
            formReportDraftContractHash: repair ? formReportStatusRepairContractHash : formReportDraftContractHash, allowedScopes: [...fixed.scopes], resources, references: [], changedPaths: definition.operation === 'Create' ? ['/FormReport'] : repair ? ['/List/Status'] : ['/Model/Name', '/List/Title'] };
        if (execution.preparation.kind !== 'FormReportDraftCreate') {
            validateFormReportDraftParent(execution, parentSubmission);
        }
        signal?.throwIfAborted();
        const built = candidate(execution), args = formReportDraftExecutionArguments(execution), snapshot = await createCatalogSnapshot(catalog, resources.map(r => r.relativePath), fixed.scopes, signal);
        binding.check();
        requireValue(same(snapshot.release, binding.release) && catalog.releaseDirectory === releaseDirectory && catalog.get === get, 'ReportCatalogEntryChanged', 'catalog');
        const request = fixRequest({ candidate: built, binding: this.binding(definition.operation === 'Create' ? 'create' : 'update', false, true, repair), arguments: args,
            resourceSnapshotHash: contentHash(asJson([snapshot.snapshotHash])), validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args), schemaHash: formReportSaveToolHash,
                policy: definition.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: execution.changedPaths } });
        signal?.throwIfAborted();
        return store.prepareRequest(this.identity, revision, stepKey, attempt, request, [{ ref: snapshot, releaseDirectory }], signal);
    }
    async draftHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        requireValue(isNativeFormReportDraftInput(request.candidate.input), 'ReportDraftContractRequired', 'input');
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
    }
    async draftDispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes, signal);
        requireValue(isNativeFormReportDraftInput(request.candidate.input), 'ReportDraftContractRequired', 'input');
        const claim = await store.claimNativeDispatch(this.identity, revision, fixed.action, signal);
        signal?.throwIfAborted();
        return { ...claim, call: { registeredToolName: registeredTool('appbuilder_component_save'), arguments: claim.request.arguments } };
    }
    async acceptDraftResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes })), request = await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        requireValue(isNativeFormReportDraftInput(request.candidate.input), 'ReportDraftContractRequired', 'input');
        return store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: formReportDraftSaveResponse(request.candidate.input, request.requestHash, asJson(fixed.response)) });
    }
    async submitDraftOnce(store, revision, action, call, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ action, scopes })), callback = call, claim = await this.draftDispatchGate(store, revision, fixed.action, fixed.scopes, signal);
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
        if (!isNativeFormReportDraftInput(request.candidate.input))
            return null;
        return store.confirmedSubmission(this.identity.runId, stepKey, attempt);
    }
    async simulationHandoff(store, revision, stepKey, attempt, scopes, signal) {
        const request = await this.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
        const handoff = await store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', request.binding, connectionOf(this.identity), signal);
        signal?.throwIfAborted();
        return { ...handoff, mode: 'FormReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async claimSimulation(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        const claimed = await store.claimFormReportSimulation(this.identity, revision, fixed, signal);
        signal?.throwIfAborted();
        return { ...claimed, mode: 'FormReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    /** Explicit local fixture observation; a late response does not become native acceptance. */
    async acceptSimulatedResponse(store, revision, action, response, scopes) {
        const fixed = deepFreeze(structuredClone({ action, response, scopes }));
        await this.restorePrepared(store, revision, fixed.action.stepKey, fixed.action.attempt, fixed.scopes);
        const result = await store.acceptReceipt(this.identity, revision, { action: fixed.action, outcome: formReportSimulationResponse(asJson(parseMcpBody(fixed.response))) });
        return { ...result, mode: 'FormReportSimulation', nativeSubmit: false, formalIdentity: null };
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const fixed = deepFreeze(structuredClone(action));
        await this.restorePrepared(store, revision, fixed.stepKey, fixed.attempt, scopes, signal);
        requireValue(false, 'FormReportSaveUnconfirmed', 'authorizedApprovalSource/safeParentCarrier/formalFormReportReceipt');
    }
}
