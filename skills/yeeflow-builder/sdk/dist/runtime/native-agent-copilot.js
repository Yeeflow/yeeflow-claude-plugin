import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { captureCatalogLock } from './catalog-binding.js';
import { isNativeHost } from '../contracts/native-host.js';
import { encodeValidatedAkAgentCandidate, validateFixedAkAgentInput, validateFixedAkAgentResources } from './akagent-execution.js';
import { assertJson, deepFreeze, exact, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { AKAGENT_RESOURCE_REQUIREMENTS, prepareAkAgentCreate, prepareAkAgentUpdate } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import pins from '../contracts/native-agent-copilot.generated.js';
import { contentHash } from './content-hash.js';
import { checkConnection, same } from './step-record.js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
deepFreeze(pins);
export function akAgentScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes) && allowedScopes.every(s => typeof s === 'string'), 'AkAgentAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const [path] of AKAGENT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
export function captureAkAgentCatalogEntry(resourceCatalog, signal) {
    const binding = captureCatalogLock(resourceCatalog, 'AkAgentCatalogEntryChanged', signal);
    const catalog = resourceCatalog;
    const releaseDirectory = catalog.releaseDirectory;
    const check = () => {
        binding.check();
        requireValue(catalog.releaseDirectory === releaseDirectory, 'AkAgentCatalogEntryChanged', 'catalog.releaseDirectory');
    };
    return { release: binding.release, releaseDirectory, check };
}
export async function akAgentResources(resourceCatalog, allowedScopes, signal) {
    const scopes = akAgentScopes(allowedScopes, signal), source = await openCurrentResourceAuthority(resourceCatalog, signal);
    const resources = [];
    for (const [path, kind] of AKAGENT_RESOURCE_REQUIREMENTS) {
        const document = await source.read(path, scopes, signal);
        requireValue(document.kind === kind, 'AkAgentResourceMetadataMismatch', path);
        resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
    }
    validateFixedAkAgentResources(resources);
    return deepFreeze(resources);
}
/** Acknowledgement, formal definition identity, configuration, publication and execution are separate facts. */
export function analyzeAkAgentSaveResponse(response, kind) {
    requireValue(['AIAgent', 'Copilot'].includes(kind), 'AkAgentKindInvalid', 'kind');
    const rawResponse = parseMcpBody(response);
    assertAkAgentSecretFree(rawResponse);
    const b = object(rawResponse, 'response');
    return deepFreeze({ agentKind: kind, actualStatus: typeof b.Status === 'number' ? b.Status : null, acknowledged: b.Status === 0 && b.Data === true,
        formalIdentityConfirmed: false, formalIdentity: null, disposition: b.Status === 0 && b.Data === true ? 'IdentityUnconfirmed'
            : typeof b.Status === 'number' && b.Status !== 0 ? 'Failed' : 'Unknown', rawResponse });
}
class AkAgentAdapter {
    agentKind;
    logger;
    connection;
    constructor(agentKind, connection, logger) {
        this.agentKind = agentKind;
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'AkAgentAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: this.agentKind === 'AIAgent' ? 'agent.definition' : 'copilot.definition', type: this.agentKind === 'AIAgent' ? 0 : 1,
            offlineCreate: true, offlineNarrowUpdate: true, carrierCodec: true, queryItemsBinding: 'OfflineCandidate', knowledgeBinding: 'OfflineFixtureOnly',
            preparationSnapshots: true, restoreOriginalRelease: true, nativeSubmit: false, nativeBaselineRead: false, formalIdentityConfirmed: false, connectionConfiguration: 'HostOnly', publication: false, deployment: false,
            nativeToolsRunProven: false, nativeKnowledgeRunProven: false, restoreRunProven: false, automaticReadback: false, automaticReplay: false, saveSemantics: pins.saveSemantics });
    }
    async observe(operation, work) {
        const start = performance.now(), id = randomUUID(), context = { requestId: id, traceId: id, objectKind: this.agentKind, operation };
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'HostMcpAdapter', phase: 'prepare', context });
        try {
            const result = await work();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter', phase: 'prepare', context,
                durationMs: performance.now() - start, status: 'OfflineCandidate', counters: { mcpCalls: 0, modelCalls: 0 } });
            return result;
        }
        catch (e) {
            this.logger?.log({ level: 'ERROR', event: 'runtime.error', component: 'HostMcpAdapter', phase: 'prepare', context,
                durationMs: performance.now() - start, counters: { mcpCalls: 0, modelCalls: 0 }, errorCode: e instanceof ProtocolError ? e.code : 'AkAgentPreparationFailed' });
            throw e;
        }
    }
    async prepare(resourceCatalog, input, allowedScopes, operation, signal) {
        const scopes = akAgentScopes(allowedScopes, signal);
        assertJson(input);
        object(input, 'input');
        const fixed = deepFreeze(structuredClone(input)), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
        const result = await this.observe(operation, async () => {
            validateFixedAkAgentInput(fixed, this.agentKind);
            const complete = { ...fixed, resources: await akAgentResources(resourceCatalog, scopes, signal) };
            const candidate = operation === 'Create' ? prepareAkAgentCreate(complete) : prepareAkAgentUpdate(complete);
            entry.check();
            return this.validateCandidate(candidate);
        });
        entry.check();
        return result;
    }
    async prepareOfflineCreate(resourceCatalog, input, scopes, signal) {
        return this.prepare(resourceCatalog, input, scopes, 'Create', signal);
    }
    async prepareOfflineUpdate(resourceCatalog, input, scopes, signal) {
        return this.prepare(resourceCatalog, input, scopes, 'Update', signal);
    }
    snapshot(candidate, release, directory, scopes) {
        const material = { kind: 'AkAgentPreparationSnapshot', formatVersion: '1.0', agentKind: this.agentKind,
            connection: this.connection, release, releaseDirectory: directory, allowedScopes: scopes, candidate };
        return deepFreeze({ ...material, snapshotHash: contentHash(material) });
    }
    async prepareCreateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
        const directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const result = await this.prepareOfflineCreate(resourceCatalog, input, scopes, signal);
        entry.check();
        return this.snapshot(result.prepared, entry.release, directory, scopes);
    }
    async prepareUpdateSnapshot(resourceCatalog, input, allowedScopes, signal) {
        const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
        const directory = text(entry.releaseDirectory, 'catalog.releaseDirectory');
        const result = await this.prepareOfflineUpdate(resourceCatalog, input, scopes, signal);
        entry.check();
        return this.snapshot(result.prepared, entry.release, directory, scopes);
    }
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = akAgentScopes(allowedScopes, signal), entry = captureAkAgentCatalogEntry(resourceCatalog, signal);
        assertJson(snapshot);
        const fixed = deepFreeze(structuredClone(snapshot));
        exact(fixed, ['kind', 'formatVersion', 'agentKind', 'connection', 'release', 'releaseDirectory', 'allowedScopes', 'candidate', 'snapshotHash'], [], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        requireValue(fixed.kind === 'AkAgentPreparationSnapshot' && fixed.formatVersion === '1.0' && fixed.agentKind === this.agentKind
            && same(fixed.connection, this.connection) && same(fixed.release, entry.release) && fixed.releaseDirectory === text(entry.releaseDirectory, 'catalog.releaseDirectory')
            && same(fixed.allowedScopes, scopes) && sha256(snapshotHash) === contentHash(material), 'AkAgentSnapshotMismatch', 'snapshot');
        this.validateCandidate(fixed.candidate);
        const reread = await akAgentResources(resourceCatalog, scopes, signal);
        requireValue(same(reread, fixed.candidate.input.resources), 'AkAgentSnapshotResourcesMismatch', 'resources');
        entry.check();
        return fixed;
    }
    validateCandidate(candidate) { return encodeValidatedAkAgentCandidate(candidate, this.agentKind); }
    submitHandoff() { requireValue(false, 'AkAgentSaveUnconfirmed', 'safeDraftPayload/formalOwnIdentity'); }
    prepareUpdateFromNativeBaseline() { requireValue(false, 'AkAgentNativeBaselineUnconfirmed', 'ownIdentity/independentCompleteRead'); }
}
export class NativeAgentAdapter extends AkAgentAdapter {
    constructor(connection, logger) { super('AIAgent', connection, logger); }
}
export class NativeCopilotAdapter extends AkAgentAdapter {
    constructor(connection, logger) { super('Copilot', connection, logger); }
}
