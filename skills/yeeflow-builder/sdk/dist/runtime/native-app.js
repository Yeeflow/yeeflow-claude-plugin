import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { checkConnection, same } from './step-record.js';
import { captureAppPluginPublication } from './cli-release.js';
import { contentHash } from './protocol.js';
import { assertJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { APP_SCHEMA_PATHS, prepareAppCreate, prepareAppResources, prepareAppSettings } from '../core/index.js';
import { encodeApp, encodeAppResources, parseMcpBody } from '../adapters/index.js';
import { validateAppAppearanceGuidSource } from './app-execution.js';
import pins from '../contracts/native-app.generated.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { captureCatalogLock } from './catalog-binding.js';
import { preparePortalInfoUpdate } from './uat-service-portal.js';
import { PORTAL_SETTINGS_RESOURCE_PATHS, preparePortalSettings } from '../core/index.js';
deepFreeze(pins);
const json = (value) => { assertJson(value); return value; };
function permittedScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes) && allowedScopes.every(scope => typeof scope === 'string'), 'AppAllowedScopesRequired', 'allowedScopes');
    const scopes = deepFreeze([...allowedScopes]);
    normalizedScopes(scopes);
    return scopes;
}
export async function appResources(resourceCatalog, category, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), source = await openCurrentResourceAuthority(resourceCatalog, signal);
    if (category === 'Css')
        return [];
    requireValue(Object.hasOwn(APP_SCHEMA_PATHS, category), 'AppResourcesNotFrozen', 'category');
    const { relativePath, content, contentHash, kind } = await source.read(APP_SCHEMA_PATHS[category], scopes, signal);
    requireValue(kind === 'Schema', 'AppSchemaSourceMismatch', relativePath);
    return deepFreeze([{ relativePath, content, contentHash, kind }]);
}
export function appWorkspace(reads, referenceApplicationId, workspaceId, title) {
    const withReference = referenceApplicationId !== undefined;
    exact(reads, ['workspaces', 'applications', ...(withReference ? ['application'] : [])], [], 'reads');
    text(workspaceId, 'workspaceId');
    const workspaces = object(parseMcpBody(reads.workspaces), 'workspaces'), applications = object(parseMcpBody(reads.applications), 'applications');
    requireValue(workspaces.Status === 0 && Array.isArray(workspaces.Data) && applications.Status === 0 && Array.isArray(applications.Data), 'WrongAppWorkspace', 'reads');
    if (withReference) {
        int64(referenceApplicationId);
        const app = object(parseMcpBody(reads.application), 'application'), data = object(app.Data, 'Data');
        requireValue(app.Status === 0 && data.ID === referenceApplicationId && data.WorkspaceID === workspaceId, 'WrongAppWorkspace', 'reads.application');
    }
    const matches = workspaces.Data.map(v => object(v, 'workspace')).filter(v => v.ID === workspaceId);
    requireValue(matches.length === 1, 'AppWorkspacePermissionUnconfirmed', 'workspace');
    const permission = matches[0].Perm;
    requireValue(!Object.hasOwn(matches[0], 'Perm') || permission === 2 || permission === 4, 'AppWorkspacePermissionUnconfirmed', 'workspace.Perm');
    requireValue(!applications.Data.some(v => { const item = object(v, 'application'); return String(item.Title).trim().toLowerCase() === title.trim().toLowerCase(); }), 'DedicatedAppAlreadyExists', 'applications');
    const evidence = {
        workspaceId, ...(permission === 2 || permission === 4 ? { permission } : {}), readHash: contentHash(json(reads))
    };
    return deepFreeze(withReference ? { ...evidence, referenceApplicationId, source: 'McpWorkspaceAndApplicationRead' }
        : { ...evidence, source: 'McpWorkspaceRead' });
}
/** Legacy unbound observation lacks the original workspace/action and verified publication. It cannot confirm identity. */
export function analyzeAppSaveResponse(response, operation, expectedApplicationId) {
    requireValue(['Create', 'Update'].includes(operation), 'AppOperationOutsideScope', 'operation');
    let body;
    try {
        body = object(parseMcpBody({ ...response, isError: false }), 'response');
    }
    catch {
        return deepFreeze({ status: 'Unknown', formalIdentity: null, applicationIdObservation: null, automaticReadback: false, automaticReplay: false, error: 'InvalidAppMcpContent' });
    }
    const candidate = typeof body.Data === 'string' && /^[1-9][0-9]*$/.test(body.Data) ? body.Data : null;
    if (candidate) {
        try {
            int64(candidate);
        }
        catch {
            return deepFreeze({ status: 'Unknown', formalIdentity: null, applicationIdObservation: null, automaticReadback: false, automaticReplay: false, error: 'InvalidAppIdObservation' });
        }
    }
    const acknowledged = response.isError !== true && body.Status === 0 && candidate !== null && (operation === 'Create' || candidate === expectedApplicationId);
    return deepFreeze({ status: 'Unknown', formalIdentity: null, applicationIdObservation: acknowledged ? candidate : null,
        actualStatus: typeof body.Status === 'number' || typeof body.Status === 'string' ? body.Status : null,
        automaticReadback: false, automaticReplay: false, error: acknowledged ? 'AppCreateResponseContextRequired' : 'AppSaveNotConfirmed' });
}
/** Local preparation/bound response analysis. Basic App defaults are confirmed; the native App root execution uses NativeAppStoreAdapter. */
export class NativeAppAdapter {
    logger;
    connection;
    publication;
    constructor(connection, logger, pluginRelease) {
        this.logger = logger;
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && isAtomicNativeConnection(connection), 'AppAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        if (pluginRelease?.appEnvironment) {
            const publication = captureAppPluginPublication(pluginRelease);
            requireValue(publication.environment === connection.environment && publication.endpoint === connection.endpoint
                && publication.host === connection.host, 'AppPublicationBindingMismatch', 'connection/publication');
            this.publication = publication;
        }
        Object.defineProperty(this, 'connection', { writable: false, configurable: false });
        Object.defineProperty(this, 'publication', { value: this.publication, enumerable: true, writable: false, configurable: false });
    }
    capabilities() {
        return deepFreeze({ object: 'app', prepareCreate: true, prepareSettings: ['Info', 'Appearance/header-navigation', 'Appearance/custom-colors-fonts', 'Appearance/global-colors-fonts', 'Menus/numeric-components-classes', 'Menus/icons-display-names', 'Menus/process-items', 'Menus/remove-items', 'Menus/remove-empty-groups', 'Css', 'Theme/master', 'Group', 'Metadata', 'Tag'],
            nativeCreate: false, nativeUpdate: false, identityRules: 'UserConfirmedPluginPublication',
            formalIdentity: this.publication ? 'BoundResponseAnalysis' : 'PublicationAndActionContextRequired',
            nativeBlockers: ['LocalFacadeRequiresOriginalAppStoreAdapter'], issueId: pins.safety.issueId,
            groupMembers: false, permissions: false, connection: false, credential: false, controlThemeCreate: false,
            appearanceCollectionAssembly: true, publication: false, automaticReadback: false, automaticReplay: false, rollback: false,
            storeIntegration: 'OriginalLocalStepStoreViaNativeAppStoreAdapter', fullAppScheduling: 'T27' });
    }
    async observe(category, build, check) {
        const start = performance.now();
        this.logger?.log({ level: 'INFO', event: 'stage.started', component: 'Runtime', phase: 'prepare', details: { category } });
        try {
            check();
            const prepared = await build();
            check();
            this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'OfflineHardValidated', details: {
                    category, durationMs: performance.now() - start, modelCalls: 0, toolCalls: 0, nativeSubmit: false
                } });
            return prepared;
        }
        catch (error) {
            this.logger?.log({ level: 'ERROR', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'Failed', details: {
                    category, durationMs: performance.now() - start, modelCalls: 0, toolCalls: 0, errorCode: error instanceof ProtocolError ? error.code : 'AppPreparationFailed'
                } });
            throw error;
        }
    }
    async prepareCreate(resourceCatalog, reads, input, allowedScopes, signal) {
        const { check } = captureCatalogLock(resourceCatalog, 'AppResourcesNotFrozen', signal), fixed = deepFreeze(structuredClone({ reads, input }));
        exact(fixed.input, ['info'], ['referenceApplicationId'], 'input');
        return this.observe('Create', async () => {
            const workspace = appWorkspace(fixed.reads, fixed.input.referenceApplicationId, fixed.input.info.WorkspaceID, fixed.input.info.Title);
            const resources = await appResources(resourceCatalog, 'Info', allowedScopes, signal);
            check();
            const prepared = prepareAppCreate({ workspace, info: fixed.input.info, resources });
            encodeApp(prepared);
            return prepared;
        }, check);
    }
    async prepareSettings(resourceCatalog, input, allowedScopes, signal) {
        const { check } = captureCatalogLock(resourceCatalog, 'AppResourcesNotFrozen', signal), fixed = deepFreeze(structuredClone(input));
        return this.observe(fixed.category, async () => {
            validateAppAppearanceGuidSource(fixed);
            const resources = await appResources(resourceCatalog, fixed.category, allowedScopes, signal);
            check();
            const prepared = prepareAppSettings({ ...fixed, resources });
            encodeApp(prepared, fixed.baseline);
            return prepared;
        }, check);
    }
    async prepareResources(resourceCatalog, input, baseline, allowedScopes, signal, writeMode = 'FullBatch') {
        const { check } = captureCatalogLock(resourceCatalog, 'AppResourcesNotFrozen', signal), fixed = deepFreeze(structuredClone({ input, baseline }));
        return this.observe(fixed.input.category, async () => {
            const resources = await appResources(resourceCatalog, fixed.input.category, allowedScopes, signal);
            check();
            const prepared = prepareAppResources({ ...fixed.input, resources });
            encodeAppResources(prepared, fixed.baseline, writeMode);
            return prepared;
        }, check);
    }
    async preparePortalSettings(resourceCatalog, input, allowedScopes, signal) {
        const fixed = deepFreeze(structuredClone(input)), scopes = permittedScopes(allowedScopes, signal);
        const binding = captureCatalogLock(resourceCatalog, 'PortalCatalogEntryChanged', signal);
        return this.observe('PortalSettings', async () => {
            const resources = await this.readPortalSchemas(resourceCatalog, scopes, signal);
            return preparePortalSettings(fixed.approved, fixed.latest, fixed.patch, resources);
        }, binding.check);
    }
    async preparePortalInfo(resourceCatalog, input, allowedScopes, signal) {
        const fixed = deepFreeze(structuredClone(input)), scopes = permittedScopes(allowedScopes, signal);
        const binding = captureCatalogLock(resourceCatalog, 'PortalCatalogEntryChanged', signal);
        return this.observe('PortalInfo', async () => {
            const resources = Object.hasOwn(fixed.patch, 'Settings') ? await this.readPortalSchemas(resourceCatalog, scopes, signal) : [];
            binding.check();
            return preparePortalInfoUpdate(this.connection, fixed, resources);
        }, binding.check);
    }
    async readPortalSchemas(resourceCatalog, scopes, signal) {
        const source = await openCurrentResourceAuthority(resourceCatalog, signal);
        const resources = [];
        for (const path of PORTAL_SETTINGS_RESOURCE_PATHS) {
            const document = await source.read(path, scopes, signal);
            requireValue(document.kind === 'Schema', 'PortalSchemaSourceMismatch', path);
            resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind: 'Schema' });
        }
        return resources;
    }
    requirePublication() {
        requireValue(this.publication, 'AppPublicationRequired', 'pluginRelease');
        return this.publication;
    }
    async prepareCreateContext(resourceCatalog, reads, input, allowedScopes, signal) {
        const publication = this.requirePublication(), scopes = permittedScopes(allowedScopes, signal);
        const { check, release: resourceRelease } = captureCatalogLock(resourceCatalog, 'AppResourcesNotFrozen', signal);
        const preparation = deepFreeze(structuredClone({ reads, input }));
        const candidate = await this.prepareCreate(resourceCatalog, preparation.reads, preparation.input, scopes, signal);
        check();
        const request = encodeApp(candidate), requestHash = contentHash(request);
        const material = { kind: 'AppCreatePreparationContext', formatVersion: '1.0', connection: this.connection,
            publication, resourceRelease, preparation, candidate, request, requestHash };
        return deepFreeze(structuredClone({ ...material, contextHash: contentHash(json(material)) }));
    }
    validateCreateContext(context, allowedScopes, signal) {
        const publication = this.requirePublication(), scopes = permittedScopes(allowedScopes, signal);
        assertJson(context);
        requireValue(scopeAllows(APP_SCHEMA_PATHS.Info, normalizedScopes(scopes)), 'ResourceScopeDenied', APP_SCHEMA_PATHS.Info);
        exact(context, ['kind', 'formatVersion', 'connection', 'publication', 'resourceRelease', 'preparation', 'candidate', 'request', 'requestHash', 'contextHash'], [], 'context');
        assertResourceReleaseIdentity(context.resourceRelease);
        const { contextHash, ...material } = context;
        requireValue(context.kind === 'AppCreatePreparationContext' && context.formatVersion === '1.0' && same(context.connection, this.connection)
            && same(context.publication, publication)
            && sha256(contextHash) === contentHash(json(material)), 'AppCreateContextMismatch', 'publication/connection/hash');
        exact(context.preparation, ['reads', 'input'], [], 'preparation');
        const input = context.preparation.input;
        exact(input, ['info'], ['referenceApplicationId'], 'input');
        requireValue(context.candidate.resources.length === 1, 'AppCreateContextMismatch', 'resources');
        exact(context.candidate.resources[0], ['relativePath', 'kind', 'contentHash', 'content'], [], 'resource');
        const workspace = appWorkspace(context.preparation.reads, input.referenceApplicationId, input.info.WorkspaceID, input.info.Title);
        const candidate = prepareAppCreate({ workspace, info: input.info, resources: context.candidate.resources }), request = encodeApp(candidate);
        requireValue(same(context.candidate, candidate) && same(context.request, request) && sha256(context.requestHash) === contentHash(request), 'AppCreateContextMismatch', 'candidate/request');
        signal?.throwIfAborted();
    }
    /** Explicit pre-submit restart against the original publication and resource release; never a business readback. */
    async restoreCreateContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(context));
        this.validateCreateContext(fixed, scopes, signal);
        const { check } = captureCatalogLock(resourceCatalog, 'AppResourcesNotFrozen', signal);
        requireValue(same(resourceCatalog.lock, fixed.resourceRelease), 'AppCreateContextMismatch', 'resourceRelease');
        const resources = await appResources(resourceCatalog, 'Info', scopes, signal);
        check();
        requireValue(same(resources, fixed.candidate.resources), 'AppCreateContextMismatch', 'resources');
        return fixed;
    }
    validateCreateAction(action, context) {
        exact(action, ['actionRef', 'requestHash', 'connection'], [], 'action');
        text(action.actionRef, 'actionRef');
        checkConnection(action.connection);
        requireValue(sha256(action.requestHash) === context.requestHash && same(action.connection, context.connection), 'AppCreateActionMismatch', 'action');
    }
    bindCreateResponseContext(context, action, allowedScopes, signal) {
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ context, action }));
        this.validateCreateContext(fixed.context, allowedScopes, signal);
        this.validateCreateAction(fixed.action, fixed.context);
        const material = { kind: 'AppCreateResponseContext', formatVersion: '1.0', preparation: fixed.context, action: fixed.action };
        return deepFreeze({ ...material, contextHash: contentHash(json(material)) });
    }
    /** Analyze only the supplied response, with the original action provided independently. Does not update a Store. */
    analyzeCreateResponse(context, originalAction, response, allowedScopes, signal) {
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ context, originalAction, response }));
        assertJson(fixed.context);
        exact(fixed.context, ['kind', 'formatVersion', 'preparation', 'action', 'contextHash'], [], 'responseContext');
        const { contextHash, ...material } = fixed.context;
        requireValue(fixed.context.kind === 'AppCreateResponseContext' && fixed.context.formatVersion === '1.0'
            && sha256(contextHash) === contentHash(json(material)), 'AppCreateContextMismatch', 'responseContext');
        this.validateCreateContext(fixed.context.preparation, allowedScopes, signal);
        this.validateCreateAction(fixed.originalAction, fixed.context.preparation);
        requireValue(same(fixed.context.action, fixed.originalAction), 'AppCreateActionMismatch', 'originalAction');
        requireValue(fixed.response.isError === undefined || typeof fixed.response.isError === 'boolean', 'InvalidAppMcpContent', 'isError');
        const observation = analyzeAppSaveResponse(fixed.response, 'Create');
        const applicationId = observation.applicationIdObservation;
        let identity = null;
        if (applicationId)
            identity = { applicationId, listSetId: applicationId, appId: this.requirePublication().parameters.appId,
                workspaceId: fixed.context.preparation.candidate.workspaceId, actionRef: fixed.originalAction.actionRef,
                requestHash: fixed.originalAction.requestHash, proof: 'AppReceiptConfirmed' };
        signal?.throwIfAborted();
        const analysis = { status: identity ? 'Succeeded' : 'Unknown', formalIdentity: identity,
            responseHash: contentHash(json(fixed.response)), publication: this.requirePublication(), action: fixed.originalAction,
            actualStatus: 'actualStatus' in observation ? observation.actualStatus : null, error: identity ? null : observation.error,
            proof: 'BoundResponseAnalysis', nativeSubmit: false, automaticReadback: false, automaticReplay: false };
        return deepFreeze(analysis);
    }
    submitHandoff() { requireValue(false, 'AppNativeCreateUnavailable', 'AppRootStore/nativeSaveEvidence'); }
}
