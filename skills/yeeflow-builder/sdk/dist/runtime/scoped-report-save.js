import { registeredTool } from '../contracts/tool-names.js';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { inspectDataReportDraftBaseline, parseMcpBody, requireDashboardCarrierSourceExtension } from '../adapters/index.js';
import dataReportSchema from '../contracts/data-report-native-schema.generated.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256 } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { LocalWriter, atomicReplace, errorCode, privateDirectory, readPrivate } from './step-file.js';
import { assertTrustedScopedReportPreparation } from './scoped-report-preparation.js';
const tool = registeredTool('appbuilder_component_save');
const trustedSavePreparations = new WeakSet();
const trustedStoreRequests = new WeakSet();
const actionIds = {
    Dashboard: 'Dashboard/UpdateScoped',
    FormReport: 'FormReport/UpdateScoped',
    DataReport: 'DataReport/SaveGraph',
};
const componentTypes = {
    Dashboard: 'Dashboard', FormReport: 'FormNewReport', DataReport: 'DataReport',
};
const detailId = (kind, detail) => kind === 'Dashboard' ? detail.LayoutID : object(detail.Model, 'detail/Model').ID;
const json = (value) => { assertJson(value); return value; };
const same = (left, right) => canonicalJson(json(left)) === canonicalJson(json(right));
function checkedRequest(preparation) {
    assertJson(preparation);
    const { object: kind, target, candidate } = preparation;
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', ...(kind === 'Dashboard' ? ['pageId'] : ['reportId'])], [], 'target');
    const objectId = kind === 'Dashboard' ? target.pageId : target.reportId;
    int64(target.applicationId);
    int64(target.listSetId);
    int64(objectId);
    requireValue(target.kind === kind && target.applicationId === target.listSetId && Number.isInteger(target.appId) && target.appId > 0
        && target.applicationId !== objectId && preparation.binding.revision >= 0 && preparation.binding.attempt > 0
        && preparation.binding.stepKey.length > 0 && preparation.binding.runId.length > 0
        && Array.isArray(preparation.changedPaths) && preparation.changedPaths.length > 0
        && preparation.changedPaths.every(path => typeof path === 'string' && path.startsWith('/')), 'ScopedReportSaveTargetMismatch', 'target/binding/changedPaths');
    const request = object(candidate.request, 'candidate/request');
    exact(request, ['applicationId', 'componentType', 'deleteMissing', 'detail'], [], 'candidate/request');
    const detail = object(request.detail, 'candidate/request/detail');
    requireValue(preparation.writeStatus === 'NotDispatched' && request.applicationId === target.applicationId
        && request.componentType === componentTypes[kind] && request.deleteMissing === false
        && detailId(kind, detail) === objectId, 'ScopedReportSaveRequestMismatch', 'candidate/request');
    if (kind === 'Dashboard')
        requireValue(detail.ListID === target.listSetId, 'ScopedReportSaveOwnerMismatch', 'candidate/request/detail/ListID');
    else
        requireValue(object(detail.List, 'candidate/request/detail/List').ListID === target.reportId, 'ScopedReportSaveOwnerMismatch', 'candidate/request/detail/List');
    requireValue(candidate.requestHash === contentHash(json(candidate.request)) && preparation.baselineHash === sha256(preparation.baselineHash), 'ScopedReportSaveHashMismatch', 'candidate/requestHash');
    return json(request);
}
function makeStoreRequest(preparation) {
    const request = checkedRequest(preparation);
    const create = preparation.baselineStatus === 'NewComponent';
    requireValue(!create || preparation.object === 'DataReport', 'ScopedReportPreparationKindMismatch', 'object');
    return deepFreeze({ actionId: create ? 'DataReport/CreateGraph' : actionIds[preparation.object], object: preparation.object, target: structuredClone(preparation.target),
        binding: structuredClone(preparation.binding), candidate: structuredClone(preparation.candidate), request,
        requestHash: contentHash(request), candidateHash: contentHash(json(preparation.candidate)), registeredToolName: tool,
        baselineHash: preparation.baselineHash, baselineStatus: preparation.baselineStatus,
        checkedPaths: [...preparation.changedPaths], policy: 'ProductChangeScopedCompatibility' });
}
function storeRequest(preparation) {
    requireValue(trustedSavePreparations.has(preparation), 'ScopedReportPreparationUntrusted', 'preparation');
    const request = makeStoreRequest(preparation);
    trustedStoreRequests.add(request);
    return request;
}
function checkRunBinding(identity, revision, binding) {
    const run = object(identity, 'identity');
    requireValue(run.runId === binding.runId && revision === binding.revision, 'ScopedReportSaveRunMismatch', 'identity/revision');
}
function preparationFromStoreRequest(request) {
    return { object: request.object, target: request.target, candidate: request.candidate, binding: request.binding,
        changedPaths: request.checkedPaths, baselineHash: request.baselineHash, baselineStatus: request.baselineStatus, writeStatus: 'NotDispatched' };
}
function responseOutcome(preparation, requestHash, action, rawResponse) {
    const raw = json(rawResponse), result = { status: 'Unknown', partialReceipts: [] };
    let acknowledgement;
    try {
        const body = object(parseMcpBody(rawResponse), 'response');
        if (typeof body.Status === 'number' || typeof body.Status === 'string')
            result.actualStatus = body.Status;
        const exactFields = preparation.object === 'FormReport' ? ['Status'] : ['Status', 'Data'];
        exact(body, exactFields, preparation.object === 'FormReport' ? ['Data', 'Message', 'TotalCount', 'Receipt', 'PartialReceipts'] : ['Message', 'TotalCount'], 'response');
        const accepted = rawResponse.isError !== true && body.Status === 0
            && (preparation.object === 'FormReport' ? body.Data === undefined || body.Data === true : body.Data === true)
            && body.Receipt === undefined && (body.PartialReceipts === undefined || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0);
        if (accepted) {
            const detail = object(object(checkedRequest(preparation), 'request').detail, 'request/detail');
            const objectId = preparation.object === 'Dashboard' ? preparation.target.pageId : preparation.target.reportId;
            acknowledgement = deepFreeze({ kind: 'ScopedReportSaveAcknowledgement', object: preparation.object,
                workspaceId: preparation.target.workspaceId, appId: preparation.target.appId, applicationId: preparation.target.applicationId,
                listSetId: preparation.target.listSetId, objectId: int64(objectId), componentType: componentTypes[preparation.object],
                requestHash: sha256(requestHash), responseHash: contentHash(raw), actionHash: contentHash(action) });
            result.status = 'Succeeded';
            result.receipt = acknowledgement;
            delete result.error;
            // Recheck component identity at the exact payload boundary, after decoding the native carrier.
            requireValue(detailId(preparation.object, detail) === objectId, 'ScopedReportSaveIdentityMismatch', 'request/detail');
        }
    }
    catch {
        acknowledgement = undefined;
        delete result.receipt;
    }
    if (!acknowledgement) {
        result.status = 'Unknown';
        result.error = { code: 'ScopedReportSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' };
    }
    return deepFreeze({ status: acknowledgement ? 'Succeeded' : 'Unknown', result,
        response: { kind: 'ScopedReportSaveResponse', rawResponse: raw, responseHash: contentHash(raw) },
        ...(acknowledgement ? { acknowledgement } : {}) });
}
export function observeScopedReportSaveResponse(request, action, rawResponse) {
    return responseOutcome(preparationFromStoreRequest(request), request.requestHash, action, rawResponse);
}
function recordOutcome(outcome) { return json(outcome); }
/** Durable domain Store for the report CLI module; a claim is written before its MCP call is exposed. */
export class FileScopedReportSaveStore {
    directory;
    constructor(directory) {
        this.directory = directory;
    }
    actionDirectory(binding) {
        return join(this.directory, contentHash([binding.runId, binding.stepKey, binding.attempt]));
    }
    async readJson(path) {
        try {
            return json(JSON.parse(await readPrivate(path)));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
    }
    async prepare(identity, revision, request) {
        checkRunBinding(identity, revision, request.binding);
        requireValue(trustedStoreRequests.has(request), 'ScopedReportStoreRequestUntrusted', 'request');
        const preparation = preparationFromStoreRequest(request), rebuilt = makeStoreRequest(preparation);
        requireValue(same(rebuilt, request), 'ScopedReportStoreRequestMismatch', 'request');
        const directory = await privateDirectory(this.actionDirectory(request.binding));
        return new LocalWriter(directory).withWriter(async () => {
            requireValue(await this.readJson(join(directory, 'prepared.json')) === null, 'ScopedReportSaveAlreadyPrepared', 'action');
            await atomicReplace(join(directory, 'prepared.json'), canonicalJson(json({ identity, revision, request })));
            return { requestHash: request.requestHash };
        });
    }
    /** Compare a newly rebuilt, Hard-Validated preparation with the exact record previously shown for approval. */
    async assertPrepared(identity, revision, request) {
        checkRunBinding(identity, revision, request.binding);
        requireValue(trustedStoreRequests.has(request), 'ScopedReportStoreRequestUntrusted', 'request');
        const rebuilt = makeStoreRequest(preparationFromStoreRequest(request));
        requireValue(same(rebuilt, request), 'ScopedReportStoreRequestMismatch', 'request');
        const directory = await privateDirectory(this.actionDirectory(request.binding));
        return new LocalWriter(directory).withWriter(async () => {
            const prepared = await this.readJson(join(directory, 'prepared.json'));
            requireValue(prepared, 'ScopedReportSavePreparationMissing', 'action');
            const record = object(prepared, 'prepared');
            requireValue(same(record.identity, identity) && record.revision === revision && same(record.request, request), 'ScopedReportSavePreparationChanged', 'prepared');
            return { requestHash: request.requestHash };
        });
    }
    async claimOnce(identity, revision, binding, requestHash) {
        checkRunBinding(identity, revision, binding);
        const directory = await privateDirectory(this.actionDirectory(binding));
        return new LocalWriter(directory).withWriter(async () => {
            const prepared = await this.readJson(join(directory, 'prepared.json'));
            requireValue(prepared, 'ScopedReportSavePreparationMissing', 'action');
            const record = object(prepared, 'prepared');
            requireValue(same(record.identity, identity) && record.revision === revision, 'ScopedReportSaveRunMismatch', 'prepared');
            const request = object(record.request, 'prepared/request');
            const rebuilt = makeStoreRequest(preparationFromStoreRequest(request));
            requireValue(requestHash === request.requestHash && same(rebuilt, request), 'ScopedReportSaveRequestMismatch', 'request');
            if (request.object === 'Dashboard') {
                const payload = object(rebuilt.request, 'request');
                requireDashboardCarrierSourceExtension(object(payload.detail, 'request/detail'));
            }
            requireValue(await this.readJson(join(directory, 'claim.json')) === null, 'ScopedReportSaveAlreadyClaimed', 'action');
            const action = { formatVersion: '1.0', actionRef: randomUUID(), kind: 'Submit', identity: json(identity),
                stepKey: binding.stepKey, attempt: binding.attempt, requestHash: sha256(requestHash), binding: json(binding),
                toolName: tool, argumentsHash: contentHash(request.request) };
            const claim = deepFreeze({ action, requestHash, call: { registeredToolName: tool, arguments: request.request } });
            await atomicReplace(join(directory, 'claim.json'), canonicalJson(json({ identity, revision, requestHash, claim })));
            return claim;
        });
    }
    async accept(identity, revision, binding, requestHash, action, outcome) {
        checkRunBinding(identity, revision, binding);
        const directory = await privateDirectory(this.actionDirectory(binding));
        return new LocalWriter(directory).withWriter(async () => {
            const claimRaw = await this.readJson(join(directory, 'claim.json'));
            requireValue(claimRaw, 'ScopedReportSaveClaimMissing', 'action');
            const claimRecord = object(claimRaw, 'claim');
            const claim = object(claimRecord.claim, 'claim/claim');
            requireValue(same(claimRecord.identity, identity) && claimRecord.revision === revision && claimRecord.requestHash === requestHash
                && same(claim.action, action) && claim.requestHash === requestHash, 'ScopedReportSaveClaimMismatch', 'action');
            const requestRaw = await this.readJson(join(directory, 'prepared.json'));
            requireValue(requestRaw, 'ScopedReportSavePreparationMissing', 'action');
            const request = object(object(requestRaw, 'prepared').request, 'prepared/request');
            requireValue(same(makeStoreRequest(preparationFromStoreRequest(request)), request) && request.requestHash === requestHash
                && same(request.request, claim.call.arguments), 'ScopedReportSaveRequestMismatch', 'request');
            const observed = responseOutcome(preparationFromStoreRequest(request), requestHash, action, object(outcome.response, 'outcome/response').rawResponse);
            requireValue(same(observed, outcome), 'ScopedReportSaveOutcomeMismatch', 'outcome');
            const outcomePath = join(directory, 'outcome.json'), existing = await this.readJson(outcomePath);
            if (existing) {
                const stored = object(existing, 'storedOutcome');
                requireValue(stored.requestHash === requestHash && stored.actionHash === contentHash(action)
                    && same(stored.outcome, recordOutcome(outcome)), 'ScopedReportSaveOriginalResponseMismatch', 'response');
                return outcome;
            }
            await atomicReplace(outcomePath, canonicalJson({ requestHash, actionHash: contentHash(action), outcome: recordOutcome(outcome) }));
            return outcome;
        });
    }
    async status(binding, requestHash) {
        const directory = await privateDirectory(this.actionDirectory(binding)), raw = await this.readJson(join(directory, 'outcome.json'));
        if (raw) {
            const stored = object(raw, 'outcome');
            requireValue(stored.requestHash === requestHash, 'ScopedReportSaveRequestMismatch', 'requestHash');
            return object(stored.outcome, 'outcome/value');
        }
        const claimed = await this.readJson(join(directory, 'claim.json'));
        if (!claimed)
            return null;
        const record = object(claimed, 'claim');
        requireValue(record.requestHash === requestHash, 'ScopedReportSaveRequestMismatch', 'requestHash');
        return { status: 'Unknown', state: 'ClaimedAwaitingOriginalResponse', action: object(record.claim, 'claim/claim').action };
    }
    async verifyDataReport(identity, revision, binding, requestHash, read) {
        checkRunBinding(identity, revision, binding);
        const directory = await privateDirectory(this.actionDirectory(binding));
        const record = object(await this.readJson(join(directory, 'prepared.json')), 'prepared');
        const request = object(record.request, 'prepared/request');
        requireValue(same(record.identity, identity) && record.revision === revision && same(request.binding, binding)
            && request.object === 'DataReport' && request.requestHash === requestHash
            && same(makeStoreRequest(preparationFromStoreRequest(request)), request), 'ScopedReportSaveRequestMismatch', 'request');
        const outcome = await this.status(binding, requestHash);
        requireValue(outcome?.status === 'Succeeded' && outcome.acknowledgement, 'ScopedReportSaveNotConfirmed', 'action');
        const target = request.target;
        const evidence = exact(read, ['call', 'response'], [], 'reportRead');
        requireValue(same(evidence.call, { tool: registeredTool('appbuilder_component_get'),
            args: { applicationId: target.applicationId, componentType: 'DataReport', componentId: target.reportId } }), 'DataReportReadbackTargetMismatch', 'reportRead/call');
        const response = object(evidence.response, 'response');
        const body = object(parseMcpBody(response), 'response');
        requireValue(response.isError !== true && body.Status === 0, 'DataReportReadbackFailed', 'reportRead/response');
        const saved = inspectDataReportDraftBaseline(body.Data, dataReportSchema.Schema);
        const expected = inspectDataReportDraftBaseline(object(request.request, 'request').detail, dataReportSchema.Schema);
        const compareJson = (left, right) => left !== undefined && right !== undefined && same(JSON.parse(left), JSON.parse(right));
        const sameSchedule = (left, right) => left === undefined && right === undefined || compareJson(left, right);
        const metadataOnly = request.checkedPaths.every(path => ['/Model/Name', '/List/Title', '/Model/Description', '/List/Description'].includes(path));
        requireValue(saved.Model.ID === expected.Model.ID && saved.Model.Name === expected.Model.Name && saved.Model.Description === expected.Model.Description
            && (!request.checkedPaths.includes('/List/Description') || saved.List.Description === expected.List.Description)
            && saved.List.Title === expected.List.Title && compareJson(saved.Model.Attr, expected.Model.Attr)
            && compareJson(saved.Model.ResourceDraft, expected.Model.ResourceDraft) && sameSchedule(saved.Model.Schedules, expected.Model.Schedules)
            && sameSchedule(saved.Model.ScheduleTimes, expected.Model.ScheduleTimes)
            && compareJson(saved.List.LayoutView, expected.List.LayoutView)
            && (!metadataOnly || (saved.List.IsItemPerm === expected.List.IsItemPerm && same(saved.List.Perms ?? [], expected.List.Perms ?? [])
                && same(saved.List.AdvancePerms ?? [], expected.List.AdvancePerms ?? [])))
            && saved.Fields.length === expected.Fields.length && expected.Fields.every(f => saved.Fields.some(s => s.FieldID === f.FieldID && s.FieldName === f.FieldName && s.InternalName === f.InternalName
            && s.DisplayName === f.DisplayName && s.Type === f.Type && s.FieldType === f.FieldType))
            && saved.Layouts.length === expected.Layouts.length && expected.Layouts.every(v => saved.Layouts.some(s => s.LayoutID === v.LayoutID && s.Type === v.Type && s.Title === v.Title && s.IsDefault === v.IsDefault && compareJson(s.LayoutView, v.LayoutView)
            && (!metadataOnly || (s.IsItemPerm === v.IsItemPerm && same(s.Perms ?? [], v.Perms ?? []))))), 'DataReportReadbackDefinitionMismatch', 'reportRead/response');
        return { status: 'SavedDefinitionVerified', reportId: target.reportId, operation: request.actionId === 'DataReport/CreateGraph' ? 'Create' : 'Update',
            requestHash, readbackHash: contentHash(json(response)), dataExecutionStatus: 'NotObserved' };
    }
}
/**
 * Domain CLI coordinator. It never retries: the Store must persist preparation and claimOnce
 * before a caller invokes the host callback; the exact raw callback result is then accepted.
 */
export class ScopedReportSaveCoordinator {
    scoped;
    store;
    constructor(scoped, store) {
        this.scoped = scoped;
        this.store = store;
    }
    async savePreparation(identity, revision, source, objectKind, signal) {
        signal?.throwIfAborted();
        assertTrustedScopedReportPreparation(source);
        const trusted = source;
        requireValue(trusted.object === objectKind, 'ScopedReportPreparationKindMismatch', 'object');
        checkRunBinding(identity, revision, trusted.binding);
        trustedSavePreparations.add(trusted);
        const preparation = trusted;
        const request = storeRequest(preparation), stored = await this.store.prepare(identity, revision, request, signal);
        requireValue(stored.requestHash === request.requestHash, 'ScopedReportStoreRequestMismatch', 'requestHash');
        return deepFreeze({ preparation, request, requestHash: request.requestHash });
    }
    async prepareDashboard(identity, revision, catalog, input, allowedScopes, signal) {
        const source = await this.scoped.dashboard(identity, revision, catalog, input, allowedScopes, signal);
        return this.savePreparation(json(identity), revision, source, 'Dashboard', signal);
    }
    async prepareFormReport(identity, revision, catalog, input, allowedScopes, signal) {
        const source = await this.scoped.formReport(identity, revision, catalog, input, allowedScopes, signal);
        return this.savePreparation(json(identity), revision, source, 'FormReport', signal);
    }
    async prepareDataReport(identity, revision, catalog, input, allowedScopes, signal) {
        const source = await this.scoped.dataReport(identity, revision, catalog, input, allowedScopes, signal);
        return this.savePreparation(json(identity), revision, source, 'DataReport', signal);
    }
    async prepareDataReportCreate(identity, revision, catalog, input, allowedScopes, signal) {
        const source = await this.scoped.createDataReport(identity, revision, catalog, input, allowedScopes, signal);
        return this.savePreparation(json(identity), revision, source, 'DataReport', signal);
    }
    async claim(identity, revision, prepared, signal) {
        signal?.throwIfAborted();
        checkRunBinding(identity, revision, prepared.preparation.binding);
        requireValue(prepared.requestHash === prepared.request.requestHash && same(prepared.request, storeRequest(prepared.preparation)), 'ScopedReportStoreRequestMismatch', 'prepared');
        const claim = await this.store.claimOnce(identity, revision, prepared.preparation.binding, prepared.requestHash, signal);
        requireValue(claim.requestHash === prepared.requestHash && claim.call.registeredToolName === tool
            && same(claim.call.arguments, prepared.request.request), 'ScopedReportSaveClaimMismatch', 'claim');
        return deepFreeze(claim);
    }
    async accept(identity, revision, prepared, claim, rawResponse) {
        checkRunBinding(identity, revision, prepared.preparation.binding);
        requireValue(claim.requestHash === prepared.requestHash && claim.call.registeredToolName === tool
            && same(claim.call.arguments, prepared.request.request), 'ScopedReportSaveClaimMismatch', 'requestHash');
        const outcome = responseOutcome(prepared.preparation, prepared.requestHash, claim.action, rawResponse);
        return this.store.accept(identity, revision, prepared.preparation.binding, prepared.requestHash, claim.action, outcome);
    }
    async dispatchOnce(identity, revision, prepared, invoke, signal) {
        const claim = await this.claim(identity, revision, prepared, signal);
        // Once claimed, finish this single host invocation even if the caller cancels; replay is never safe.
        const rawResponse = await invoke(claim.call.registeredToolName, claim.call.arguments);
        return this.accept(identity, revision, prepared, claim, rawResponse);
    }
}
export function scopedReportSaveActionId(object) { return actionIds[object]; }
