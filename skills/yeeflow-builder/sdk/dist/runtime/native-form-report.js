import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { captureCatalogLock } from './catalog-binding.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { FORM_REPORT_RESOURCE_REQUIREMENTS, validateFormReportResources, validateOfflineFormReportCandidate, prepareFormReport, prepareFormReportUpdate, validateFormReportSource, projectReportVariables } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { prepareNativeFormReportUpdate } from './form-report-execution.js';
import pins from '../contracts/native-form-report.generated.js';
import { contentHash } from './protocol.js';
import { checkConnection, same } from './step-record.js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
deepFreeze(pins);
export function formReportScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes) && allowedScopes.every(s => typeof s === 'string'), 'ReportAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const [path] of FORM_REPORT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
export function validateFixedFormReportResources(resources) {
    validateFormReportResources(resources);
}
export async function formReportResources(resourceCatalog, allowedScopes, signal) {
    const scopes = formReportScopes(allowedScopes, signal), source = await openCurrentResourceAuthority(resourceCatalog, signal);
    const resources = [];
    for (const [path, kind] of FORM_REPORT_RESOURCE_REQUIREMENTS) {
        const document = await source.read(path, scopes, signal);
        requireValue(document.kind === kind, 'ReportResourceMetadataMismatch', path);
        resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
    }
    validateFixedFormReportResources(resources);
    return deepFreeze(resources);
}
function schemaHash(variables, forms) { assertJson(variables); assertJson(forms); return contentHash({ variables, forms }); }
/** Explicit synthetic fixtures never gain saved-source authority. */
export function offlineFormReportSource(identity, variables, forms) {
    return deepFreeze({ kind: 'ApprovalReportSource', identity: structuredClone(identity), variables: structuredClone(variables), forms: structuredClone(forms),
        proof: 'OfflineFixture', schemaHash: schemaHash(variables, forms) });
}
/** Caller must supply the specifically authorized saved identity; ownership/type/key/form gaps fail closed. */
export function projectFormReportSource(response, approved, resources) {
    const b = object(parseMcpBody(response), 'metadata');
    requireValue(b.WorkflowType === 2 && typeof b.Published === 'boolean' && b.ProcessModelId === approved.workflowId && b.Key === approved.key && b.ListSetId === approved.listSetId
        && Array.isArray(b.Forms), 'ApprovalReportMetadataMismatch', 'metadata');
    requireValue(b.Published, 'FormReportSourceUnpublished', 'metadata.Published');
    const forms = b.Forms.map(raw => { const f = object(raw, 'metadata/Forms'); return { id: f.Id, name: f.Name, type: f.Type }; });
    const variables = projectReportVariables(b.Variables);
    const source = { kind: 'ApprovalReportSource', identity: structuredClone(approved), variables: structuredClone(variables),
        forms, proof: 'McpSavedApprovalMetadata', schemaHash: schemaHash(variables, forms) };
    validateFormReportSource(source, { applicationId: approved.applicationId, listSetId: approved.listSetId }, resources);
    return deepFreeze(source);
}
/** Boolean/Task/old List Receipt do not identify this parent FormNewReport. Preserve the observed response. */
export function analyzeFormReportSaveResponse(response) {
    const rawResponse = parseMcpBody(response), b = object(rawResponse, 'response');
    assertJson(rawResponse);
    return deepFreeze({ actualStatus: typeof b.Status === 'number' ? b.Status : null, acknowledged: b.Status === 0 && b.Data === true,
        formalIdentityConfirmed: false, evidenceLevel: 'IdentityUnconfirmed', receipt: b.Receipt ?? null, partialReceipts: b.PartialReceipts ?? [], rawResponse });
}
export class NativeFormReportAdapter {
    logger;
    connection;
    constructor(connection, logger) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'ReportAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'report.form', offlineCreate: true, offlineNarrowUpdate: true, sourceProjection: true, carrierCodec: true,
            preparationSnapshots: true, restoreOriginalRelease: true, nativeNarrowUpdateCodec: true, nativeCreateCodec: false,
            nativeSubmit: false, nativeBaselineRead: false, formalIdentityConfirmed: false, ordinaryListChildWrites: false,
            publication: false, runtimeProven: false, automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics });
    }
    async observe(operation, work) {
        const started = performance.now(), requestId = randomUUID(), context = { requestId, traceId: requestId, objectKind: 'FormReport', operation };
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'HostMcpAdapter', phase: 'prepare', context });
        try {
            const result = await work();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', phase: 'prepare', context, status: 'OfflineCandidate',
                durationMs: performance.now() - started, counters: { mcpCalls: 0, modelCalls: 0 } });
            return result;
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', phase: 'prepare', context,
                durationMs: performance.now() - started, counters: { mcpCalls: 0, modelCalls: 0 },
                errorCode: error instanceof ProtocolError ? error.code : 'ReportPreparationFailed' });
            throw error;
        }
    }
    async prepareOfflineCreate(resourceCatalog, input, scopes, signal) {
        const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input, scopes, signal);
        signal?.throwIfAborted();
        return snapshot.candidate;
    }
    async prepareCreateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = formReportScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        object(fixed.source, 'source');
        object(fixed.target, 'target');
        const binding = captureCatalogLock(resourceCatalog, 'ReportCatalogEntryChanged', signal), directory = this.directory(resourceCatalog);
        const snapshot = await this.observe('Create', async () => {
            requireValue(fixed.source.proof === 'OfflineFixture' && fixed.target.applicationId === fixed.target.listSetId, 'ReportOfflineBindingMismatch', 'input');
            requireValue(fixed.source.schemaHash === schemaHash(fixed.source.variables, fixed.source.forms), 'ReportSourceHashMismatch', 'source');
            const resources = await formReportResources(resourceCatalog, scopes, signal);
            const candidate = prepareFormReport({ ...fixed, resources });
            signal?.throwIfAborted();
            requireValue(this.directory(resourceCatalog) === directory, 'ReportCatalogEntryChanged', 'releaseDirectory');
            binding.check();
            return this.snapshot(candidate, binding.release, directory, scopes);
        });
        signal?.throwIfAborted();
        return snapshot;
    }
    async prepareOfflineUpdate(resourceCatalog, input, scopes, signal) {
        const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, input, scopes, signal);
        signal?.throwIfAborted();
        return snapshot.candidate;
    }
    async prepareOfflineUpdateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = formReportScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        object(fixed.source, 'source');
        object(fixed.target, 'target');
        object(fixed.baseline, 'baseline');
        const binding = captureCatalogLock(resourceCatalog, 'ReportCatalogEntryChanged', signal), directory = this.directory(resourceCatalog);
        const snapshot = await this.observe('Update', async () => {
            requireValue(fixed.baseline.proof === 'OfflineFixture' && fixed.source.proof === 'OfflineFixture' && fixed.target.applicationId === fixed.target.listSetId, 'ReportOfflineBindingMismatch', 'input');
            requireValue(fixed.source.schemaHash === schemaHash(fixed.source.variables, fixed.source.forms), 'ReportSourceHashMismatch', 'source');
            const resources = await formReportResources(resourceCatalog, scopes, signal);
            const candidate = prepareFormReportUpdate({ ...fixed, resources });
            signal?.throwIfAborted();
            requireValue(this.directory(resourceCatalog) === directory, 'ReportCatalogEntryChanged', 'releaseDirectory');
            binding.check();
            return this.snapshot(candidate, binding.release, directory, scopes);
        });
        signal?.throwIfAborted();
        return snapshot;
    }
    directory(catalog) {
        requireValue(catalog !== null && typeof catalog === 'object', 'InvalidCatalog', 'catalog');
        return text(catalog.releaseDirectory, 'catalog.releaseDirectory');
    }
    snapshot(candidate, release, releaseDirectory, allowedScopes) {
        const material = { kind: 'FormReportPreparationSnapshot', formatVersion: '1.0', connection: this.connection,
            release, releaseDirectory, allowedScopes, candidate };
        assertJson(material);
        return deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
    }
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = formReportScopes(allowedScopes, signal), binding = captureCatalogLock(resourceCatalog, 'ReportCatalogEntryChanged', signal);
        assertJson(snapshot);
        const fixed = deepFreeze(structuredClone(snapshot));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        assertJson(material);
        requireValue(fixed.kind === 'FormReportPreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, binding.release) && fixed.releaseDirectory === this.directory(resourceCatalog) && same(fixed.allowedScopes, scopes)
            && sha256(snapshotHash) === contentHash(material), 'ReportSnapshotMismatch', 'snapshot');
        this.validateCandidate(fixed.candidate);
        const reread = await formReportResources(resourceCatalog, scopes, signal);
        requireValue(same(reread, fixed.candidate.resources), 'ReportSnapshotResourcesMismatch', 'resources');
        binding.check();
        return fixed;
    }
    async prepareNativeUpdateContext(resourceCatalog, input, allowedScopes, signal) {
        signal?.throwIfAborted();
        assertJson(input);
        exact(input, ['preparation', 'baseline'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        const material = { kind: 'FormReportNativePreparationContext', formatVersion: '1.0', preparation,
            candidate: prepareNativeFormReportUpdate(preparation.candidate, fixed.baseline) };
        signal?.throwIfAborted();
        return deepFreeze({ ...material, contextHash: contentHash(material) });
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        signal?.throwIfAborted();
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'preparation', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'FormReportNativePreparationContext' && fixed.formatVersion === '1.0'
            && sha256(contextHash) === contentHash(material), 'ReportNativeContextMismatch', 'context');
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        object(fixed.candidate, 'candidate');
        requireValue(same(fixed.candidate, prepareNativeFormReportUpdate(preparation.candidate, fixed.candidate.baseline)), 'ReportNativeCandidateMismatch', 'candidate');
        signal?.throwIfAborted();
        return fixed;
    }
    validateCandidate(p) { validateOfflineFormReportCandidate(p); }
    submitHandoff() { requireValue(false, 'FormReportSaveUnconfirmed', 'authorizedApprovalSource/safeParentCarrier/formalFormReportReceipt'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'FormReportNativeBaselineUnconfirmed', 'formalParentIdentity/independentCompleteRead'); }
}
