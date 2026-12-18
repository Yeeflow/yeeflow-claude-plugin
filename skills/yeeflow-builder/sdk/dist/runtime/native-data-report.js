import { dataReportResources, dataReportScopes } from './data-report-resources.js';
import { captureCatalogLock } from './catalog-binding.js';
import { isNativeHost } from '../contracts/native-host.js';
import { prepareDataReportParent, validateDataReportParent } from './data-report-parent.js';
import { assertJson, deepFreeze, exact, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { dashboardStorageType, isDashboardSystemField, dataReportCalculatedSourceType, dataReportGraphStorageType, isActiveDataReportSourceField, validateDashboardTableSource, validateDataReportResources, validateOfflineDataReportCandidate, prepareDataReport, prepareDataReportUpdate, validateDataReportSource, validateDataReportGraphSource } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { prepareNativeDataReportUpdate } from './data-report-execution.js';
import pins from '../contracts/native-data-report.generated.js';
import { contentHash } from './protocol.js';
import { checkConnection, same } from './step-record.js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
deepFreeze(pins);
export { dataReportResources, dataReportScopes } from './data-report-resources.js';
export function validateFixedDataReportResources(resources) {
    validateDataReportResources(resources);
}
function captureCatalog(resourceCatalog, signal) {
    const binding = captureCatalogLock(resourceCatalog, 'DataReportCatalogEntryChanged', signal);
    const catalog = resourceCatalog;
    const releaseDirectory = catalog.releaseDirectory;
    const check = () => {
        binding.check();
        requireValue(catalog.releaseDirectory === releaseDirectory, 'DataReportCatalogEntryChanged', 'catalog.releaseDirectory');
    };
    return { release: binding.release, releaseDirectory, check };
}
const sourceHash = (source) => contentHash(source);
const material = (source) => {
    const { kind, proof, schemaHash, ...values } = source;
    return values;
};
/** Selected fields from the current metadata response. Metadata observation does not grant report-save authority. */
export function projectDataReportSource(response, fieldIds) {
    const source = projectSource(response, definitions => fieldIds ?? definitions.filter(f => f.IsSystem !== true).map(f => String(f.FieldID)));
    validateDataReportSource(source, { applicationId: source.applicationId, listSetId: source.listSetId });
    return deepFreeze(source);
}
/** Project the selected table columns, including the system Title field when selected. */
export function projectDashboardTableSource(response, fieldIds) {
    const source = projectSource(response, definitions => fieldIds ?? definitions.flatMap(field => {
        if (isDashboardSystemField(field))
            return [String(field.FieldID)];
        if (field.IsSystem === true && field.FieldName !== 'Title')
            return [];
        if (!isActiveDataReportSourceField(field))
            return [];
        const type = dashboardStorageType(field);
        return type && field.FieldType === type ? [String(field.FieldID)] : [];
    }));
    validateDashboardTableSource(source, { applicationId: source.applicationId, listSetId: source.listSetId });
    return deepFreeze(source);
}
export function projectDataReportGraphSource(response, includeConditionFields = false) {
    const source = projectSource(response, definitions => definitions.filter(field => graphSourceRejection(field) === undefined).map(f => String(f.FieldID)), includeConditionFields);
    validateDataReportGraphSource(source, { applicationId: source.applicationId, listSetId: source.listSetId });
    return deepFreeze(source);
}
function graphSourceRejection(field) {
    if (field.IsSystem === true && field.FieldName === 'ListDataID')
        return;
    if (!isActiveDataReportSourceField(field))
        return 'Inactive';
    if (field.IsSystem === true && field.FieldName !== 'Title')
        return 'SystemField';
    const storageType = dataReportGraphStorageType(field.Type) ?? dataReportCalculatedSourceType(field)?.storageType;
    if (!storageType)
        return 'UnsupportedControlType';
    if (field.FieldType !== storageType)
        return 'StorageTypeMismatch';
}
export function inspectDataReportGraphSource(response) {
    const data = graphSourceMetadata(response);
    return { listId: data.listId, applicationId: data.applicationId, fields: data.definitions.map(field => ({
            fieldId: field.FieldID, fieldName: field.FieldName, displayName: field.DisplayName,
            controlType: dataReportCalculatedSourceType(field)?.controlType ?? field.Type,
            storageType: field.FieldType, unsupportedReason: graphSourceRejection(field) ?? null,
        })) };
}
function graphSourceMetadata(response) {
    const b = object(parseMcpBody(response), 'metadata');
    requireValue(b.Status === 0, 'DataReportMetadataFailed', 'metadata/Status');
    const d = object(b.Data, 'metadata/Data');
    requireValue(typeof d.ListSetId === 'string' && typeof d.ListId === 'string' && Number.isInteger(d.Type) && Number(d.Type) >= -2147483648 && Number(d.Type) <= 2147483647 && Number.isSafeInteger(d.AppId)
        && Array.isArray(d.Fields), 'DataReportMetadataMismatch', 'metadata/Data');
    return { applicationId: d.ListSetId, listId: d.ListId, appId: Number(d.AppId), listType: Number(d.Type),
        definitions: d.Fields.map(f => object(object(f, 'Fields').Definition, 'Definition')) };
}
function projectSource(response, select, includeConditionFields = false) {
    const { applicationId, listId, appId, listType, definitions } = graphSourceMetadata(response);
    const selectedIds = select(definitions);
    requireValue(new Set(selectedIds).size === selectedIds.length, 'DataReportMetadataFieldDuplicate', 'Fields');
    const fields = selectedIds.map(id => {
        const found = definitions.filter(f => f.FieldID === id);
        requireValue(found.length === 1, 'DataReportMetadataFieldMissing', 'Fields');
        const f = object(found[0], 'Definition');
        const selected = Object.fromEntries(['FieldID', 'ListID', 'FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'DisplayName', 'Type', 'Rules', 'Status'].map(k => [k, f[k]]));
        if (selected.Rules === null)
            selected.Rules = '{}';
        assertJson(selected);
        return selected;
    });
    const names = includeConditionFields ? [...new Set(definitions.map(field => field.FieldName).filter((name) => typeof name === 'string' && name.length > 0))] : [];
    const extraNames = names.some(name => !fields.some(field => field.FieldName === name));
    const values = { applicationId, listSetId: applicationId, appId, listId, listType, fields, ...(extraNames ? { conditionFieldNames: names } : {}) };
    return { kind: 'DataReportSource', proof: 'McpListMetadata', ...values, schemaHash: sourceHash(values) };
}
/** Explicit synthetic metadata, always confined to offline preparation. */
export function offlineDataReportSource(values) {
    assertJson(values);
    return deepFreeze({ ...structuredClone(values), kind: 'DataReportSource', proof: 'OfflineFixture', schemaHash: sourceHash(values) });
}
/** Do not promote Boolean, Task, preallocated IDs or another domain's Receipt into this report's identity. */
export function analyzeDataReportSaveResponse(response) {
    const rawResponse = parseMcpBody(response), b = object(rawResponse, 'response');
    assertJson(rawResponse);
    return deepFreeze({ actualStatus: typeof b.Status === 'number' ? b.Status : null, acknowledged: b.Status === 0 && b.Data === true,
        formalIdentityConfirmed: false, disposition: b.Status === 0 && b.Data === true ? 'IdentityUnconfirmed' : typeof b.Status === 'number' && b.Status !== 0 ? 'Failed' : 'Unknown',
        receipt: b.Receipt ?? null, rawResponse });
}
export class NativeDataReportAdapter {
    logger;
    connection;
    constructor(connection, logger) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'DataReportAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'report.data', offlineCreate: true, offlineNarrowUpdate: true, sourceProjection: true, carrierCodec: true,
            parentConstruction: { create: true, independentNameOnlyUpdate: true, display: 'Type0OutputColumns', wireMapping: 'SupportedPropertiesWithDomainSidecar' },
            refresh: false, pipelineProven: false, layoutContent: false, preparationSnapshots: true, restoreOriginalRelease: true, nativeNarrowUpdateCodec: true, nativeCreateCodec: false,
            nativeSubmit: false, nativeBaselineRead: false, formalIdentityConfirmed: false, ordinaryListChildWrites: false,
            publication: false, runtimeProven: false, automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics });
    }
    async prepareParentContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = dataReportScopes(allowedScopes, signal);
        assertJson(input);
        const fixed = deepFreeze(structuredClone(input));
        const entry = captureCatalog(resourceCatalog, signal), releaseDirectory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const context = await this.observe(fixed.kind === 'DataReportParentCreate' ? 'Create' : 'Update', async () => {
            const resources = await dataReportResources(resourceCatalog, scopes, signal), candidate = prepareDataReportParent(fixed, resources);
            const material = { kind: 'DataReportParentContext', formatVersion: '1.0', connection: this.connection,
                release: entry.release, releaseDirectory, allowedScopes: scopes, candidate };
            entry.check();
            return deepFreeze({ ...material, contextHash: contentHash(material) });
        });
        entry.check();
        return context;
    }
    async restoreParentContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = dataReportScopes(allowedScopes, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        const entry = captureCatalog(resourceCatalog, signal);
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'DataReportParentContext' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, entry.release) && fixed.releaseDirectory === entry.releaseDirectory && same(fixed.allowedScopes, scopes)
            && sha256(contextHash) === contentHash(material), 'DataReportParentContextMismatch', 'context');
        validateDataReportParent(fixed.candidate);
        requireValue(same(await dataReportResources(resourceCatalog, scopes, signal), fixed.candidate.domain.resources), 'DataReportSnapshotResourcesMismatch', 'resources');
        entry.check();
        return fixed;
    }
    async observe(operation, work) {
        const started = performance.now(), requestId = randomUUID(), context = { requestId, traceId: requestId, objectKind: 'DataReport', operation };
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
                errorCode: error instanceof ProtocolError ? error.code : 'DataReportPreparationFailed' });
            throw error;
        }
    }
    async prepareOfflineCreate(resourceCatalog, input, scopes, signal) {
        const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input, scopes, signal);
        signal?.throwIfAborted();
        return snapshot.candidate;
    }
    async prepareCreateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = dataReportScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        object(fixed.source, 'source');
        object(fixed.target, 'target');
        const entry = captureCatalog(resourceCatalog, signal), directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const snapshot = await this.observe('Create', async () => {
            requireValue(fixed.target.applicationId === fixed.target.listSetId, 'DataReportOfflineBindingMismatch', 'input');
            requireValue(fixed.source.schemaHash === sourceHash(material(fixed.source)), 'DataReportSourceHashMismatch', 'source');
            const resources = await dataReportResources(resourceCatalog, scopes, signal);
            const candidate = prepareDataReport({ ...fixed, resources });
            entry.check();
            return this.snapshot(candidate, entry.release, directory, scopes);
        });
        entry.check();
        return snapshot;
    }
    async prepareOfflineUpdate(resourceCatalog, input, scopes, signal) {
        const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, input, scopes, signal);
        signal?.throwIfAborted();
        return snapshot.candidate;
    }
    async prepareOfflineUpdateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = dataReportScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        object(fixed.source, 'source');
        object(fixed.target, 'target');
        object(fixed.baseline, 'baseline');
        const entry = captureCatalog(resourceCatalog, signal), directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const snapshot = await this.observe('Update', async () => {
            requireValue(fixed.baseline.proof === 'OfflineFixture' && fixed.target.applicationId === fixed.target.listSetId, 'DataReportOfflineBindingMismatch', 'input');
            requireValue(fixed.source.schemaHash === sourceHash(material(fixed.source)), 'DataReportSourceHashMismatch', 'source');
            const resources = await dataReportResources(resourceCatalog, scopes, signal);
            const candidate = prepareDataReportUpdate({ ...fixed, resources });
            entry.check();
            return this.snapshot(candidate, entry.release, directory, scopes);
        });
        entry.check();
        return snapshot;
    }
    snapshot(candidate, release, releaseDirectory, allowedScopes) {
        this.validateCandidate(candidate);
        const material = { kind: 'DataReportPreparationSnapshot', formatVersion: '1.0', connection: this.connection,
            release, releaseDirectory, allowedScopes, candidate };
        assertJson(material);
        return deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
    }
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = dataReportScopes(allowedScopes, signal), entry = captureCatalog(resourceCatalog, signal);
        assertJson(snapshot);
        const fixed = deepFreeze(structuredClone(snapshot));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        assertJson(material);
        requireValue(fixed.kind === 'DataReportPreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, 'catalog.releaseDirectory') && same(fixed.allowedScopes, scopes)
            && sha256(snapshotHash) === contentHash(material), 'DataReportSnapshotMismatch', 'snapshot');
        this.validateCandidate(fixed.candidate);
        const reread = await dataReportResources(resourceCatalog, scopes, signal);
        requireValue(same(reread, fixed.candidate.resources), 'DataReportSnapshotResourcesMismatch', 'resources');
        entry.check();
        return fixed;
    }
    async prepareNativeUpdateContext(resourceCatalog, input, allowedScopes, signal) {
        const entry = captureCatalog(resourceCatalog, signal);
        assertJson(input);
        exact(input, ['preparation', 'baseline'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        const material = { kind: 'DataReportNativePreparationContext', formatVersion: '1.0', preparation,
            candidate: prepareNativeDataReportUpdate(preparation.candidate, fixed.baseline) };
        entry.check();
        return deepFreeze({ ...material, contextHash: contentHash(material) });
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        const entry = captureCatalog(resourceCatalog, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'preparation', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'DataReportNativePreparationContext' && fixed.formatVersion === '1.0'
            && sha256(contextHash) === contentHash(material), 'DataReportNativeContextMismatch', 'context');
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        object(fixed.candidate, 'candidate');
        requireValue(same(fixed.candidate, prepareNativeDataReportUpdate(preparation.candidate, fixed.candidate.baseline)), 'DataReportNativeCandidateMismatch', 'candidate');
        entry.check();
        return fixed;
    }
    validateCandidate(p) { validateOfflineDataReportCandidate(p); }
    submitHandoff() { requireValue(false, 'DataReportSaveUnconfirmed', 'safeParentCarrier/formalDataReportReceipt'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'DataReportNativeBaselineUnconfirmed', 'formalDataReportIdentity/independentCompleteRead'); }
}
