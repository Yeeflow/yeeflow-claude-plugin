import { captureCatalogLock } from './catalog-binding.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, object, ProtocolError, requireValue, sha256 } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { prepareScheduledWorkflow, prepareScheduledWorkflowUpdate, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, validateScheduledWorkflowResources, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, validateScheduledWorkflowConstructionResources } from '../core/index.js';
import pins from '../contracts/native-scheduled-workflow.generated.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateScheduledWorkflowDraftResources } from '../core/index.js';
import { prepareNativeScheduledCreate, prepareNativeScheduledCarrierRename, scheduledConstructionFactsHash, validateScheduledCreateReads } from './scheduled-workflow-construction.js';
import { contentHash } from './protocol.js';
import { checkConnection, same } from './step-record.js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
import { analyzeWorkflowSaveResponse } from './native-workflow.js';
import { captureAppPluginPublication } from './cli-release.js';
import { prepareNativeScheduledRename, scheduledNativeContractHash } from './scheduled-workflow-native-codec.js';
import { prepareScheduledDraftEdit } from './scheduled-workflow-draft.js';
deepFreeze(pins);
function checkedScopes(allowedScopes, requirements, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes), 'ScheduledAllowedScopesRequired', 'allowedScopes');
    requireValue(allowedScopes.every(scope => typeof scope === 'string'), 'ScheduledAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const [path] of requirements)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
export function scheduledWorkflowScopes(scopes, signal) {
    return checkedScopes(scopes, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, signal);
}
export function scheduledWorkflowConstructionScopes(scopes, signal) {
    return checkedScopes(scopes, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, signal);
}
export const validateFixedScheduledResources = validateScheduledWorkflowResources;
/** Permissions are checked before each Catalog hit; callers supply their real allowed scopes. */
async function fixedResources(resourceCatalog, allowedScopes, requirements, signal) {
    const scopes = checkedScopes(allowedScopes, requirements, signal), authority = await openCurrentResourceAuthority(resourceCatalog, signal);
    const result = [];
    const paths = new Map(requirements);
    for (const { path } of authority.manifest.files)
        if (/^schemas\/workflow\/node\/[^/]+\/schema\.json$/.test(path))
            paths.set(path, 'Schema');
        else if (path.startsWith('schemas/control/') && path.endsWith('.json') && scopeAllows(path, scopes))
            paths.set(path, 'Schema');
    for (const [path, kind] of paths) {
        const { relativePath, content, contentHash, kind: actualKind } = await authority.read(path, scopes, signal);
        requireValue(actualKind === kind, 'ScheduledResourceMetadataMismatch', path);
        result.push({ relativePath, content, contentHash, kind });
    }
    return deepFreeze(result);
}
export async function scheduledWorkflowResources(catalog, scopes, signal) {
    const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, signal);
    validateFixedScheduledResources(resources);
    return resources;
}
export async function scheduledWorkflowConstructionResources(catalog, scopes, signal) {
    const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, signal);
    validateScheduledWorkflowConstructionResources(resources);
    return resources;
}
/** The actually registered Type3 save response cannot confirm formal identity, even if it acknowledges the call. */
export const analyzeScheduledWorkflowSaveResponse = analyzeWorkflowSaveResponse;
export class NativeScheduledWorkflowAdapter {
    logger;
    connection;
    publication;
    constructor(connection, logger, pluginRelease) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'ScheduledAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        if (pluginRelease) {
            const publication = captureAppPluginPublication(pluginRelease);
            requireValue(publication.environment === connection.environment && publication.host === connection.host && publication.endpoint === connection.endpoint, 'ScheduledPublicationMismatch', 'connection/publication');
            this.publication = publication;
        }
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'workflow.scheduled', workflowType: 3, offlineCreate: true, offlineRenameUpdate: true,
            settingsCodec: true, nativeCarrierRenameCodec: true, nativeCreateCodec: false, productDefinitionCodec: true, nativeRootMapping: 'Unconfirmed', constructionSnapshots: true, preparationSnapshots: true, restoreOriginalRelease: true, nativeSubmit: false, nativeBaselineRead: false, formalIdentityConfirmed: false, publicationContract: true,
            publication: false, enablement: false, runtimeProven: false, automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics });
    }
    async observe(operation, work) {
        const started = performance.now(), requestId = randomUUID(), context = { requestId, traceId: requestId, objectKind: 'ScheduledWorkflow', operation };
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'HostMcpAdapter', phase: 'prepare', context });
        try {
            const result = await work();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', phase: 'prepare', context, status: 'OfflineCandidate',
                durationMs: performance.now() - started, counters: { mcpCalls: 0, modelCalls: 0 }, details: { automaticReadback: false, automaticReplay: false } });
            return result;
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', phase: 'prepare', context,
                durationMs: performance.now() - started, counters: { mcpCalls: 0, modelCalls: 0 },
                errorCode: error instanceof ProtocolError ? error.code : 'ScheduledPreparationFailed' });
            throw error;
        }
    }
    async prepareCreate(resourceCatalog, reads, input, allowedScopes, signal) {
        return (await this.prepareCreateSnapshot(resourceCatalog, reads, input, allowedScopes, signal)).candidate;
    }
    async prepareCreateSnapshot(resourceCatalog, reads, input, allowedScopes, signal) {
        const scopes = scheduledWorkflowScopes(allowedScopes, signal);
        assertJson(input);
        assertJson(reads);
        const fixed = deepFreeze(structuredClone(input)), fixedReads = deepFreeze(structuredClone(reads));
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        return this.observe('Create', async () => {
            validateScheduledCreateReads(fixedReads, fixed.target, fixed.name);
            const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal);
            const candidate = prepareScheduledWorkflow({ ...fixed, resources });
            binding.check();
            signal?.throwIfAborted();
            return this.snapshot(candidate, binding.release);
        });
    }
    async prepareOfflineUpdate(resourceCatalog, target, baseline, allowedScopes, signal) {
        return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, target, baseline, allowedScopes, signal)).candidate;
    }
    async prepareOfflineUpdateSnapshot(resourceCatalog, target, baseline, allowedScopes, signal) {
        const scopes = scheduledWorkflowScopes(allowedScopes, signal);
        assertJson(target);
        assertJson(baseline);
        const fixed = deepFreeze(structuredClone({ target, baseline }));
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        return this.observe('Update', async () => {
            const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal);
            const candidate = prepareScheduledWorkflowUpdate(fixed.target, fixed.baseline, { resources });
            binding.check();
            signal?.throwIfAborted();
            return this.snapshot(candidate, binding.release);
        });
    }
    snapshot(candidate, release) {
        const material = { kind: 'ScheduledWorkflowPreparationSnapshot', formatVersion: '1.0', connection: this.connection, release, candidate };
        return deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
    }
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = scheduledWorkflowScopes(allowedScopes, signal);
        assertJson(snapshot);
        const fixed = deepFreeze(structuredClone(snapshot));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        requireValue(fixed.kind === 'ScheduledWorkflowPreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, resourceCatalog.lock) && sha256(snapshotHash) === contentHash(material), 'ScheduledSnapshotMismatch', 'snapshot');
        this.validateCandidate(fixed.candidate);
        requireValue(same(fixed.candidate.resources, await scheduledWorkflowResources(resourceCatalog, scopes, signal)), 'ScheduledSnapshotMismatch', 'resources');
        signal?.throwIfAborted();
        return fixed;
    }
    async prepareNativeRenameContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = scheduledWorkflowScopes(allowedScopes, signal);
        assertJson(input);
        const fixed = deepFreeze(structuredClone(input));
        exact(fixed, ['target', 'baseline', 'name'], [], 'input');
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        requireValue(this.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal), source = { ...fixed, resources };
        const candidate = prepareNativeScheduledRename(fixed.baseline, fixed.name, fixed.target, this.publication, resources, signal);
        const material = { kind: 'ScheduledWorkflowNativePreparationContext', formatVersion: '1.0', connection: this.connection,
            publication: this.publication, release: binding.release, contractHash: scheduledNativeContractHash, source, candidate };
        binding.check();
        signal?.throwIfAborted();
        return deepFreeze({ ...material, contextHash: contentHash(material) });
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = scheduledWorkflowScopes(allowedScopes, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'publication', 'release', 'contractHash', 'source', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(this.publication && fixed.kind === 'ScheduledWorkflowNativePreparationContext' && fixed.formatVersion === '1.0'
            && same(fixed.connection, this.connection) && same(fixed.publication, this.publication) && same(fixed.release, resourceCatalog.lock)
            && fixed.contractHash === scheduledNativeContractHash && sha256(contextHash) === contentHash(material), 'ScheduledNativeContextMismatch', 'context');
        exact(fixed.source, ['target', 'baseline', 'name', 'resources'], [], 'source');
        validateFixedScheduledResources(fixed.source.resources);
        const candidate = prepareNativeScheduledRename(fixed.source.baseline, fixed.source.name, fixed.source.target, this.publication, fixed.source.resources, signal);
        requireValue(same(candidate, fixed.candidate), 'ScheduledNativeCandidateMismatch', 'candidate');
        requireValue(same(fixed.source.resources, await scheduledWorkflowResources(resourceCatalog, scopes, signal)), 'ScheduledNativeContextMismatch', 'resources');
        signal?.throwIfAborted();
        return fixed;
    }
    async prepareNativeCreateContext(resourceCatalog, input, reads, allowedScopes, signal) {
        const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
        assertJson({ input, reads });
        const fixed = deepFreeze(structuredClone({ input, reads }));
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        exact(fixed.input, ['input', 'controls'], [], 'input');
        exact(fixed.input.input, ['target', 'settings'], ['nodeIds', 'name', 'description', 'definitionJson'], 'source');
        requireValue(this.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        validateScheduledCreateReads(fixed.reads, fixed.input.input.target, fixed.input.input.name);
        const resources = await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal);
        const candidate = prepareNativeScheduledCreate(fixed.input, this.publication, resources, signal);
        binding.check();
        return this.constructionContext({ kind: 'ScheduledCreate', ...fixed, resources }, candidate, binding.release);
    }
    async prepareNativeCarrierRenameContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
        assertJson(input);
        const fixed = deepFreeze(structuredClone(input));
        requireValue(this.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        const resources = await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal);
        const candidate = prepareNativeScheduledCarrierRename(fixed, this.publication, resources, signal);
        binding.check();
        return this.constructionContext({ kind: 'ScheduledCarrierRename', input: fixed, resources }, candidate, binding.release);
    }
    async prepareDraftDefinitionEdit(resourceCatalog, input, allowedScopes, signal) {
        const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
        assertJson(input);
        const fixed = deepFreeze(structuredClone(input));
        requireValue(this.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        const binding = captureCatalogLock(resourceCatalog, 'ScheduledReleaseNotFixed', signal);
        const resources = await scheduledWorkflowDraftResources(resourceCatalog, scopes, signal);
        const candidate = prepareScheduledDraftEdit(fixed, this.publication, resources, signal);
        binding.check();
        return deepFreeze({ ...candidate, resourceRelease: binding.release });
    }
    constructionContext(source, candidate, release) {
        requireValue(this.publication, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
        const material = { kind: 'ScheduledWorkflowConstructionContext', formatVersion: '1.0', connection: this.connection,
            publication: this.publication, release, contractHash: scheduledConstructionFactsHash, source, candidate };
        return deepFreeze({ ...material, contextHash: contentHash(material) });
    }
    async restoreConstructionContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
        assertJson(context);
        const fixed = deepFreeze(structuredClone(context));
        exact(fixed, ['kind', 'formatVersion', 'connection', 'publication', 'release', 'contractHash', 'source', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(this.publication && fixed.kind === 'ScheduledWorkflowConstructionContext' && fixed.formatVersion === '1.0'
            && same(fixed.connection, this.connection) && same(fixed.publication, this.publication) && same(fixed.release, resourceCatalog.lock)
            && fixed.contractHash === scheduledConstructionFactsHash && sha256(contextHash) === contentHash(material), 'ScheduledNativeContextMismatch', 'context');
        object(fixed.source, 'source');
        const created = fixed.source.kind === 'ScheduledCreate';
        exact(fixed.source, ['kind', 'input', 'resources', ...(created ? ['reads'] : [])], [], 'source');
        requireValue(created || fixed.source.kind === 'ScheduledCarrierRename', 'ScheduledPreparationMismatch', 'kind');
        if (fixed.source.kind === 'ScheduledCreate')
            validateScheduledCreateReads(fixed.source.reads, fixed.source.input.input.target, fixed.source.input.input.name);
        const candidate = fixed.source.kind === 'ScheduledCreate'
            ? prepareNativeScheduledCreate(fixed.source.input, this.publication, fixed.source.resources, signal)
            : prepareNativeScheduledCarrierRename(fixed.source.input, this.publication, fixed.source.resources, signal);
        requireValue(same(candidate, fixed.candidate), 'ScheduledNativeCandidateMismatch', 'candidate');
        requireValue(same(fixed.source.resources, await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal)), 'ScheduledNativeContextMismatch', 'resources');
        signal?.throwIfAborted();
        return fixed;
    }
    /** Restart/review validation. No unchanged candidate is automatically revalidated by an execution loop. */
    validateCandidate(prepared) {
        assertJson(prepared);
        exact(prepared, ['kind', 'operation', 'target', 'definition', 'resources', 'diff'], ['baseline', 'createInput'], 'prepared');
        requireValue(prepared.kind === 'ScheduledWorkflowCandidate' && ['Create', 'Update'].includes(prepared.operation)
            && (prepared.operation === 'Create' ? prepared.baseline === undefined : prepared.baseline !== undefined), 'ScheduledCandidateInvalid', 'prepared');
        validateFixedScheduledResources(prepared.resources);
        const created = prepared.definition;
        object(created, 'definition');
        if (prepared.operation === 'Create') {
            const body = object(created.definitionJson, 'definitionJson');
            requireValue(Array.isArray(body.childshapes), 'ScheduledCandidateInvalid', 'childshapes');
            for (const node of body.childshapes)
                object(node, 'node');
        }
        const expected = prepared.operation === 'Create' ? prepareScheduledWorkflow({ ...(prepared.createInput ?? { target: prepared.target, settings: created.Settings,
                nodeIds: created.definitionJson.childshapes.map(n => n.id) }), resources: prepared.resources })
            : prepareScheduledWorkflowUpdate(prepared.target, prepared.baseline, prepared);
        requireValue(same(prepared, expected), 'ScheduledCandidateDiffMismatch', 'prepared');
    }
    /** Fail before exposing a transport action. No second executor, fabricated Run or edit to an old Run. */
    submitHandoff() { requireValue(false, 'ScheduledSaveContractUnconfirmed', 'Type3Draft/compressedMapping/formalIdentityReceipt'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'ScheduledNativeBaselineUnconfirmed', 'formalCreateIdentity/completeDefinition'); }
    enableHandoff() { requireValue(false, 'ScheduledEnablementUnconfirmed', 'businessAuthorization/confirmedIdentity/publication/scheduleEnablementContract'); }
}
export async function scheduledWorkflowDraftResources(catalog, scopes, signal) {
    const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, signal);
    validateScheduledWorkflowDraftResources(resources);
    return resources;
}
