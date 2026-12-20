import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { captureCatalogLock } from './catalog-binding.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { dashboardActionSteps, dashboardControlTypes, dashboardStepTypes, dashboardCollectionStepTypes } from '../contracts/dashboard-page.js';
import { assertJson, deepFreeze, exact, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_RESOURCE_REQUIREMENTS, dashboardResourceRequirements, dashboardOptionalControls, controlTreeEntries, validateDashboardResources, validateOfflineDashboardCandidate, prepareDashboardPage, prepareDashboardPageUpdate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { prepareNativeDashboardUpdate } from './dashboard-execution.js';
import pins from '../contracts/native-dashboard.generated.js';
import { contentHash } from './protocol.js';
import { checkConnection, same } from './step-record.js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
deepFreeze(pins);
export class DashboardResourceScopeDenied extends ProtocolError {
    requiredScope;
    constructor(path) {
        super('ResourceScopeDenied', path);
        this.requiredScope = path.split('/').slice(1, -1).join('/');
    }
}
export function dashboardScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes) && allowedScopes.every(s => typeof s === 'string'), 'DashboardAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const [path] of DASHBOARD_RESOURCE_REQUIREMENTS) {
        if (!scopeAllows(path, normalized))
            throw new DashboardResourceScopeDenied(path);
    }
    return fixed;
}
export function validateFixedDashboardResources(resources) {
    validateDashboardResources(resources);
}
export function captureDashboardCatalogEntry(resourceCatalog, signal) {
    const binding = captureCatalogLock(resourceCatalog, 'DashboardCatalogEntryChanged', signal);
    const catalog = resourceCatalog;
    const releaseDirectory = catalog.releaseDirectory;
    const check = () => {
        binding.check();
        requireValue(catalog.releaseDirectory === releaseDirectory, 'DashboardCatalogEntryChanged', 'catalog.releaseDirectory');
    };
    return { release: binding.release, releaseDirectory, check };
}
/** Authorize exactly the optional schemas used by the baseline and incoming subtrees. */
export function dashboardPageResources(catalog, scopes, signal, page, edits) {
    requireValue(edits === undefined || Array.isArray(edits), 'InvalidArray', 'edits');
    const trees = page === undefined ? [] : [page];
    // Saved actions are opaque on a scoped update. Read schemas only for authored steps.
    const authored = edits === undefined && page ? object(page, 'page').actions : [];
    requireValue(authored == null || Array.isArray(authored), 'DashboardActionInvalid', 'actions');
    const actions = [...(authored ?? [])];
    for (const edit of edits ?? []) {
        if (edit?.kind === 'UpsertAction')
            actions.push(edit.action);
        object(edit, 'edit');
        if (edit.kind === 'AppendControl' || edit.kind === 'ReplaceControl')
            trees.push(edit.control);
    }
    const controls = controlTreeEntries(trees);
    const types = new Set(controls.map(({ control }) => String(control.type)));
    const authoredTrees = edits === undefined ? trees : trees.slice(page === undefined ? 0 : 1);
    for (const { control } of controlTreeEntries(authoredTrees)) {
        if (control.type !== 'collection' && control.type !== 'kanban')
            continue;
        const local = object(control.attrs, 'attrs').actions;
        if (Array.isArray(local))
            actions.push(...local);
    }
    return dashboardResources(catalog, scopes, signal, types.has('bar-chart'), types.has('data-list'), types.has('pie-chart'), actions.flatMap(a => Array.isArray(a?.steps) ? a.steps.map(step => step?.type) : []), [...types]);
}
export async function dashboardResources(resourceCatalog, allowedScopes, signal, includeBarChart = false, includeDataList = false, includePieChart = false, stepTypes = [], controls = []) {
    const scopes = dashboardScopes(allowedScopes, signal), source = await openCurrentResourceAuthority(resourceCatalog, signal);
    const resources = [];
    const requirements = dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart, stepTypes, controls), normalized = normalizedScopes(scopes);
    for (const [path, kind] of requirements) {
        if (!scopeAllows(path, normalized))
            throw new DashboardResourceScopeDenied(path);
        const document = await source.read(path, scopes, signal);
        requireValue(document.kind === kind, 'DashboardResourceMetadataMismatch', path);
        resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
    }
    validateFixedDashboardResources(resources);
    return deepFreeze(resources);
}
/** Do not promote Boolean, Task, preallocated IDs or another domain's Receipt into this page's identity. */
export function analyzeDashboardSaveResponse(response) {
    const rawResponse = parseMcpBody(response), b = object(rawResponse, 'response');
    assertJson(rawResponse);
    return deepFreeze({ actualStatus: typeof b.Status === 'number' ? b.Status : null, acknowledged: b.Status === 0 && b.Data === true,
        formalIdentityConfirmed: false, disposition: b.Status === 0 && b.Data === true ? 'IdentityUnconfirmed' : typeof b.Status === 'number' && b.Status !== 0 ? 'Failed' : 'Unknown',
        rawResponse });
}
export class NativeDashboardAdapter {
    logger;
    connection;
    constructor(connection, logger) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && matchesMcpEndpoint(connection), 'DashboardAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'dashboard.page', offlineCreate: true, offlineNarrowUpdate: true, carrierCodec: true,
            controlTypes: dashboardControlTypes, pageStepTypes: dashboardStepTypes, collectionOnlyStepTypes: dashboardCollectionStepTypes,
            controlsPersistedIndependently: false, preparationSnapshots: true, restoreOriginalRelease: true, nativeNarrowUpdateCodec: true, offlineCreateCodec: true,
            nativeSubmit: false, nativeBaselineRead: false, formalIdentityConfirmed: false, publication: false,
            nativeLayoutProven: false, nativeDataFilterProven: false, nativeSummaryProven: false, nativeActionsProven: false,
            restoreRunProven: false, automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics });
    }
    async observe(operation, work) {
        const started = performance.now(), requestId = randomUUID(), context = { requestId, traceId: requestId, objectKind: 'Dashboard', operation };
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
                errorCode: error instanceof ProtocolError ? error.code : 'DashboardPreparationFailed' });
            throw error;
        }
    }
    async prepareOfflineCreate(resourceCatalog, input, scopes, signal) {
        const snapshot = await this.prepareCreateSnapshot(resourceCatalog, input, scopes, signal);
        signal?.throwIfAborted();
        return snapshot.candidate;
    }
    async prepareCreateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = dashboardScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        if (fixed.source !== null)
            object(fixed.source, 'source');
        object(fixed.target, 'target');
        const entry = captureDashboardCatalogEntry(resourceCatalog, signal), directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const snapshot = await this.observe('Create', async () => {
            requireValue(fixed.target.applicationId === fixed.target.listSetId, 'DashboardOfflineBindingMismatch', 'input');
            const resources = await dashboardPageResources(resourceCatalog, scopes, signal, fixed.page);
            const candidate = prepareDashboardPage({ ...fixed, resources });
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
        const scopes = dashboardScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input));
        if (fixed.source !== null)
            object(fixed.source, 'source');
        object(fixed.target, 'target');
        object(fixed.baseline, 'baseline');
        const entry = captureDashboardCatalogEntry(resourceCatalog, signal), directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const snapshot = await this.observe('Update', async () => {
            requireValue(fixed.baseline.proof === 'OfflineFixture' && fixed.target.applicationId === fixed.target.listSetId, 'DashboardOfflineBindingMismatch', 'input');
            const resources = await dashboardPageResources(resourceCatalog, scopes, signal, fixed.baseline.definition.LayoutView, fixed.edits);
            const candidate = prepareDashboardPageUpdate({ ...fixed, resources });
            entry.check();
            return this.snapshot(candidate, entry.release, directory, scopes);
        });
        entry.check();
        return snapshot;
    }
    snapshot(candidate, release, releaseDirectory, allowedScopes) {
        this.validateCandidate(candidate);
        const material = { kind: 'DashboardPreparationSnapshot', formatVersion: '1.0', connection: this.connection,
            release, releaseDirectory, allowedScopes, candidate };
        assertJson(material);
        return deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
    }
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = dashboardScopes(allowedScopes, signal), entry = captureDashboardCatalogEntry(resourceCatalog, signal);
        assertJson(snapshot);
        const fixed = deepFreeze(structuredClone(snapshot));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        assertJson(material);
        requireValue(fixed.kind === 'DashboardPreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, 'catalog.releaseDirectory') && same(fixed.allowedScopes, scopes)
            && sha256(snapshotHash) === contentHash(material), 'DashboardSnapshotMismatch', 'snapshot');
        this.validateCandidate(fixed.candidate);
        const reread = await dashboardResources(resourceCatalog, scopes, signal, fixed.candidate.resources.some(r => r.relativePath === DASHBOARD_BAR_CHART_SCHEMA), fixed.candidate.resources.some(r => r.relativePath === DASHBOARD_DATA_LIST_SCHEMA), fixed.candidate.resources.some(r => r.relativePath === DASHBOARD_PIE_CHART_SCHEMA), dashboardActionSteps.filter(t => fixed.candidate.resources.some(r => r.relativePath === 'schemas/action/step/' + t + '/schema.json')), dashboardOptionalControls(fixed.candidate.resources));
        requireValue(same(reread, fixed.candidate.resources), 'DashboardSnapshotResourcesMismatch', 'resources');
        entry.check();
        return fixed;
    }
    async prepareNativeUpdateContext(resourceCatalog, input, allowedScopes, signal) {
        const entry = captureDashboardCatalogEntry(resourceCatalog, signal);
        assertJson(input);
        exact(input, ['preparation', 'baseline'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        const material = { kind: 'DashboardNativePreparationContext', formatVersion: '1.0', preparation,
            candidate: prepareNativeDashboardUpdate(preparation.candidate, fixed.baseline) };
        entry.check();
        return deepFreeze({ ...material, contextHash: contentHash(material) });
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        const entry = captureDashboardCatalogEntry(resourceCatalog, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'preparation', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'DashboardNativePreparationContext' && fixed.formatVersion === '1.0'
            && sha256(contextHash) === contentHash(material), 'DashboardNativeContextMismatch', 'context');
        const preparation = await this.restorePreparation(resourceCatalog, fixed.preparation, allowedScopes, signal);
        object(fixed.candidate, 'candidate');
        requireValue(same(fixed.candidate, prepareNativeDashboardUpdate(preparation.candidate, fixed.candidate.baseline)), 'DashboardNativeCandidateMismatch', 'candidate');
        entry.check();
        return fixed;
    }
    validateCandidate(p) { validateOfflineDashboardCandidate(p); }
    submitHandoff() { requireValue(false, 'DashboardSaveUnconfirmed', 'safePageCarrier/formalDashboardReceipt'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'DashboardNativeBaselineUnconfirmed', 'formalDashboardIdentity/independentCompleteRead'); }
}
