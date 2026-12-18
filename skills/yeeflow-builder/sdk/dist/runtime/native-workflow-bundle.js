import { isNativeHost } from '../contracts/native-host.js';
import { validateListWorkflowCreateReads } from './list-workflow-create-reads.js';
import { assertJson, deepFreeze, exact, requireValue, sha256 } from '../contracts/values.js';
import pins from '../contracts/native-bundle.generated.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { LIST_WORKFLOW_RESOURCE_PATHS, prepareListWorkflowBundle, prepareListWorkflowBundleUpdate, rebuildListWorkflowBundleCreate } from '../core/index.js';
import { contentHash } from './protocol.js';
import { requireFixedResources } from '../contracts/fixed-resources.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { checkConnection, same } from './step-record.js';
import { captureAppPluginPublication } from './cli-release.js';
import { bindListWorkflowTriggerFields, prepareNativeListWorkflowCreate, prepareNativeListWorkflowTitleUpdate, projectNativeListWorkflowBaseline, listWorkflowNativeFactsHash } from './list-workflow-native-codec.js';
import { performance } from 'node:perf_hooks';
deepFreeze(pins);
function permittedScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes), 'BundleAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const path of LIST_WORKFLOW_RESOURCE_PATHS)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
const requirements = LIST_WORKFLOW_RESOURCE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : 'Sample']);
function validateResources(resources) {
    requireFixedResources(resources, requirements);
}
/** Permission and cancellation checks precede every Catalog hit, including cached hits. */
export async function listWorkflowBundleResources(resourceCatalog, allowedScopes, signal) {
    return (await readBundleResources(resourceCatalog, allowedScopes, signal)).resources;
}
async function readBundleResources(resourceCatalog, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), authority = await openCurrentResourceAuthority(resourceCatalog, signal);
    const result = [];
    const normalized = normalizedScopes(scopes);
    const schemas = authority.manifest.files.map(file => file.path).filter(path => ((path === 'schemas/workflow/form/schema.json' || path.startsWith('schemas/control/') && path.endsWith('.json')) && scopeAllows(path, normalized))
        || /^schemas\/workflow\/node\/[^/]+\/schema\.json$/.test(path));
    for (const path of new Set([...LIST_WORKFLOW_RESOURCE_PATHS, ...schemas])) {
        const { relativePath, content, contentHash, kind } = await authority.read(path, scopes, signal);
        result.push({ relativePath, content, contentHash, kind });
    }
    validateResources(result);
    signal?.throwIfAborted();
    return deepFreeze({ release: authority.release, resources: result });
}
/** No Store/Run, action, transport or publication until the Type1-specific mandatory contract gates close. */
export class NativeWorkflowBundleAdapter {
    logger;
    connection;
    publication;
    constructor(connection, logger, pluginRelease) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'BundleAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        if (pluginRelease?.appEnvironment) {
            this.publication = captureAppPluginPublication(pluginRelease);
            requireValue(this.publication.environment === connection.environment && this.publication.endpoint === connection.endpoint
                && this.publication.host === connection.host, 'BundlePublicationMismatch', 'publication/connection');
        }
        Object.defineProperty(this, 'connection', { writable: false, configurable: false });
        Object.defineProperty(this, 'publication', { value: this.publication, enumerable: true, writable: false, configurable: false });
    }
    capabilities() {
        return deepFreeze({ object: 'list.workflow-bundle', workflowType: 1, offlinePrepare: true, offlineTriggerTitleUpdate: true,
            nativeCarrierValidation: true, nativeSubmit: false, independentTriggerSubmit: false, nativeBaselineRead: false,
            atomicSaveContract: true, completeTriggerReplacement: true, publication: false, runtimeProven: false,
            automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics,
            nativeCodec: 'FiniteType1SaveOnly', nativePreparation: this.publication !== undefined,
            nativeBlockers: ['OriginalBundleSaveUnknown', 'BundleIdentityReceiptUnconfirmed', 'BundleStoreDispatchNotImplemented', 'NativeIndependentUpdateUnproven'] });
    }
    requirePublication() {
        requireValue(this.publication, 'BundlePublicationRequired', 'verifiedPluginRelease/appEnvironment');
        return this.publication;
    }
    async prepareNativeCreateContext(resourceCatalog, reads, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication();
        exact(input, ['workflow', 'nativeInput'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const workflow = bindListWorkflowTriggerFields(fixed.workflow, fixed.nativeInput.hostReads, publication);
        const snapshot = await this.prepareCreateSnapshot(resourceCatalog, reads, workflow, scopes, signal);
        const candidate = prepareNativeListWorkflowCreate(snapshot.candidate, fixed.nativeInput, publication, signal);
        signal?.throwIfAborted();
        return this.nativeContext({ operation: 'Create', snapshot, nativeInput: fixed.nativeInput }, candidate);
    }
    async prepareNativeTitleUpdateContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication();
        exact(input, ['target', 'fields', 'baseline', 'hostReads', 'triggerId', 'title'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const baseline = projectNativeListWorkflowBaseline(fixed.baseline, fixed.target, fixed.fields, fixed.hostReads, publication);
        const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, { target: fixed.target, fields: fixed.fields, baseline, triggerId: fixed.triggerId, title: fixed.title }, scopes, signal);
        const nativeInput = { baseline: fixed.baseline, hostReads: fixed.hostReads };
        const candidate = prepareNativeListWorkflowTitleUpdate(snapshot.candidate, nativeInput, publication, signal);
        signal?.throwIfAborted();
        return this.nativeContext({ operation: 'TriggerTitleUpdate', snapshot, nativeInput }, candidate);
    }
    nativeContext(source, candidate) {
        const material = { kind: 'ListWorkflowNativePreparationContext', formatVersion: '1.0', connection: this.connection,
            publication: this.requirePublication(), factsHash: listWorkflowNativeFactsHash, source, candidate };
        return deepFreeze(structuredClone({ ...material, contextHash: contentHash(material) }));
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication(), fixed = deepFreeze(structuredClone(context));
        assertJson(fixed);
        exact(fixed, ['kind', 'formatVersion', 'connection', 'publication', 'factsHash', 'source', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'ListWorkflowNativePreparationContext' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.publication, publication) && fixed.factsHash === listWorkflowNativeFactsHash
            && sha256(contextHash) === contentHash(material), 'BundleNativeContextMismatch', 'context');
        const source = fixed.source;
        exact(source, ['operation', 'snapshot', 'nativeInput'], [], 'source');
        requireValue(source.operation === 'Create' || source.operation === 'TriggerTitleUpdate', 'BundleNativeContextMismatch', 'source.operation');
        requireValue(source.snapshot.candidate.operation === (source.operation === 'Create' ? 'Create' : 'Update'), 'BundleNativeContextMismatch', 'snapshot.operation');
        await this.restorePreparation(resourceCatalog, source.snapshot, scopes, signal);
        const candidate = source.operation === 'Create'
            ? prepareNativeListWorkflowCreate(source.snapshot.candidate, source.nativeInput, publication, signal)
            : prepareNativeListWorkflowTitleUpdate(source.snapshot.candidate, source.nativeInput, publication, signal);
        requireValue(same(candidate, fixed.candidate), 'BundleNativeCandidateMismatch', 'candidate');
        signal?.throwIfAborted();
        return fixed;
    }
    async prepareCreate(resourceCatalog, reads, input, allowedScopes, signal) {
        return (await this.prepareCreateSnapshot(resourceCatalog, reads, input, allowedScopes, signal)).candidate;
    }
    async prepareCreateSnapshot(resourceCatalog, reads, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), preparation = deepFreeze(structuredClone({ operation: 'Create', input, reads }));
        validateListWorkflowCreateReads(preparation.reads, preparation.input);
        const started = performance.now();
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'HostMcpAdapter', phase: 'prepare',
            details: { fieldCount: preparation.input.fields.length, triggerCount: preparation.input.triggers.length } });
        const { resources, release } = await readBundleResources(resourceCatalog, scopes, signal);
        const candidate = prepareListWorkflowBundle({ ...preparation.input, resources });
        signal?.throwIfAborted();
        this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', phase: 'prepare', status: 'OfflineCandidate',
            durationMs: performance.now() - started,
            details: { fieldCount: candidate.fields.length, triggerCount: candidate.definition.Triggers.length, automaticReadback: false, automaticReplay: false } });
        return this.snapshot(candidate, preparation, release);
    }
    async prepareOfflineUpdate(resourceCatalog, input, allowedScopes, signal) {
        return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, input, allowedScopes, signal)).candidate;
    }
    async prepareOfflineUpdateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), preparation = deepFreeze(structuredClone({ operation: 'Update', input }));
        exact(preparation.input, ['target', 'baseline', 'fields', 'triggerId', 'title'], [], 'input');
        const { resources, release } = await readBundleResources(resourceCatalog, scopes, signal), fixed = preparation.input;
        const candidate = prepareListWorkflowBundleUpdate(fixed.target, fixed.baseline, fixed.fields, resources, fixed.triggerId, fixed.title);
        signal?.throwIfAborted();
        return this.snapshot(candidate, preparation, release);
    }
    snapshot(candidate, preparation, release) {
        const material = { kind: 'WorkflowBundlePreparationSnapshot', formatVersion: '1.0',
            connection: this.connection, release, preparation, candidate };
        return deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
    }
    /** Explicit review validates the original release and captured intent; it never reads a native baseline. */
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(snapshot));
        assertJson(fixed);
        exact(fixed, ['kind', 'formatVersion', 'connection', 'release', 'preparation', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        requireValue(fixed.kind === 'WorkflowBundlePreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && sha256(snapshotHash) === contentHash(material), 'BundleSnapshotMismatch', 'snapshot');
        const p = fixed.preparation;
        requireValue(p.operation === fixed.candidate.operation, 'BundleSnapshotMismatch', 'operation');
        exact(p, p.operation === 'Create' ? ['operation', 'input', 'reads'] : ['operation', 'input'], [], 'preparation');
        requireValue(same(fixed.release, resourceCatalog.lock), 'BundleSnapshotMismatch', 'resources/release');
        if (p.operation === 'Create')
            validateListWorkflowCreateReads(p.reads, p.input);
        const current = await readBundleResources(resourceCatalog, scopes, signal);
        requireValue(same(fixed.release, current.release) && same(fixed.candidate.resources, current.resources), 'BundleSnapshotMismatch', 'resources/release');
        this.validateCandidate(fixed.candidate, scopes, signal);
        let expected;
        if (p.operation === 'Create') {
            expected = prepareListWorkflowBundle({ ...p.input, resources: fixed.candidate.resources }, 'restore');
        }
        else {
            exact(p.input, ['target', 'baseline', 'fields', 'triggerId', 'title'], [], 'input');
            expected = prepareListWorkflowBundleUpdate(p.input.target, p.input.baseline, p.input.fields, fixed.candidate.resources, p.input.triggerId, p.input.title);
        }
        requireValue(same(expected, fixed.candidate), 'BundleSnapshotMismatch', 'capturedIntent/candidate');
        signal?.throwIfAborted();
        return fixed;
    }
    /** A candidate is rebuilt independently; an arbitrary definition paired with its own diff is insufficient. */
    validateCandidate(prepared, allowedScopes, signal) {
        permittedScopes(allowedScopes, signal);
        assertJson(prepared);
        exact(prepared, ['kind', 'operation', 'target', 'definition', 'fields', 'resources', 'diff'], ['baseline', 'creation'], 'prepared');
        requireValue(prepared.kind === 'ListWorkflowBundleCandidate' && ['Create', 'Update'].includes(prepared.operation)
            && (prepared.operation === 'Create' ? prepared.baseline === undefined : prepared.baseline !== undefined), 'BundleCandidateInvalid', 'prepared');
        validateResources(prepared.resources);
        let expected;
        if (prepared.operation === 'Create')
            expected = rebuildListWorkflowBundleCreate(prepared);
        else {
            requireValue(prepared.diff.length === 1 && /^\/Triggers\/(?:0|[1-9]\d*)\/Title$/.test(prepared.diff[0].path), 'BundleUpdateOutsideScope', 'diff');
            const i = Number(prepared.diff[0].path.split('/')[2]), trigger = prepared.baseline.Triggers[i];
            requireValue(Number.isSafeInteger(i) && trigger && typeof prepared.diff[0].after === 'string', 'BundleUpdateOutsideScope', 'Triggers/Title');
            expected = prepareListWorkflowBundleUpdate(prepared.target, prepared.baseline, prepared.fields, prepared.resources, trigger.ID, prepared.diff[0].after);
        }
        requireValue(same(prepared, expected), 'BundleCandidateDiffMismatch', 'prepared');
        signal?.throwIfAborted();
    }
    submitHandoff() { requireValue(false, 'WorkflowBundleSaveContractUnconfirmed', 'OriginalBundleSaveUnknown/BundleIdentityReceipt/StoreDispatch/NativeIndependentUpdate'); }
    triggerSubmitHandoff() { requireValue(false, 'WorkflowTriggerEnablementUnconfirmed', 'enabledTrigger/draftWorkflow'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'WorkflowBundleNativeBaselineUnconfirmed', 'formalCreateIdentity/completeNativeDefinition'); }
}
