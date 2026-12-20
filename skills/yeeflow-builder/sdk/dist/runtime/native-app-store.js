import { registeredTool } from '../contracts/tool-names.js';
import { NativeAppAdapter, appWorkspace } from './native-app.js';
import { LocalStepStore } from './local-step-store.js';
import { APP_EXECUTION_BINDING, appExecutionArguments, appToolHash } from './app-execution.js';
import { createCatalogSnapshot, restoreCatalogSnapshot } from './resource-snapshot.js';
import { contentHash, fixRequest, interruptedSubmission, validateResult } from './protocol.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
import { decodeAppBaseline, isMcpPermissionDenied, parseMcpBody } from '../adapters/index.js';
import { validateAppBaseline, checkedAppExecutionInput, submittedAppIds } from '../core/index.js';
import { candidate } from '../core/index.js';
import { deepFreeze, object, requireValue, int64 } from '../contracts/values.js';
/** Domain adapter over the original LocalStepStore, never an alternate executor. */
export class NativeAppStoreAdapter {
    identity;
    publication;
    app;
    constructor(identity, pluginRelease, logger) {
        checkIdentity(identity);
        this.identity = deepFreeze(structuredClone(identity));
        this.app = new NativeAppAdapter(connectionOf(identity), logger, pluginRelease);
        requireValue(this.app.publication, 'AppPublicationRequired', 'pluginRelease');
        this.publication = this.app.publication;
        Object.freeze(this);
    }
    capabilities() {
        return deepFreeze({ object: 'App', storeIntegration: 'OriginalLocalStepStore', nativeCreate: true,
            nativeUpdate: ['Info', 'Appearance/header-navigation', 'Appearance/custom-colors-fonts', 'Css', 'Menus/append-empty-top-level-group', 'Menus/move-existing-items', 'Menus/icons-display-names', 'Menus/process-items', 'Menus/remove-items', 'Menus/remove-empty-groups', 'Menus/verified-components', 'Group', 'Metadata', 'Tag', 'Theme/master'],
            navigation: 'GroupsMoveIconsDisplayNamesAndVerifiedComponents',
            runtimeProofRequired: true, clientResourceIds: true, controlThemeCreate: false, permissions: false, groupMembers: false,
            publication: false, automaticReplay: false, automaticReadback: false });
    }
    async readIdentity(store, revision, stepKey, responseHash) {
        const run = await store.loadRun(this.identity.runId);
        requireValue(!run.cancelled && run.revision === revision && same(run.identity, this.identity), 'AppRunBindingMismatch', 'run');
        const step = run.steps.find(s => s.definition.stepKey === stepKey), definition = step?.definition;
        requireValue(step && definition?.operation === 'Update' && (definition.objectKind === 'AppRoot' || definition.objectKind === 'AppResource')
            && 'kind' in definition.target && definition.target.kind === 'App', 'AppUpdateRequired', 'step');
        const { workspaceId, appId } = definition.target, applicationId = int64(definition.target.applicationId);
        requireValue(appId === this.publication.parameters.appId, 'AppPublicationBindingMismatch', 'target.appId');
        const bindingHash = contentHash(asJson({ tool: 'appbuilder_application_get', run: run.identity, publication: this.publication,
            revision, definition, operationId: currentAttempt(step).operationId, responseHash }));
        return { proof: 'McpApplicationRead', applicationId, listSetId: applicationId, workspaceId, appId, responseHash, bindingHash };
    }
    async resolveIdentity(store, revision, stepKey, response) {
        const body = object(parseMcpBody(structuredClone(response)), 'application');
        requireValue(body.Status === 0, 'AppReadFailed', 'application.Status');
        const wire = object(body.Data, 'application.Data'), responseHash = contentHash(asJson(wire));
        const formalIdentity = await this.readIdentity(store, revision, stepKey, responseHash);
        const { workspaceId, appId, applicationId } = formalIdentity;
        requireValue(wire.ID === applicationId && wire.WorkspaceID === workspaceId
            && (wire.AppID === undefined || wire.AppID === appId || wire.AppID === String(appId))
            && (wire.ListSetID === undefined || wire.ListSetID === applicationId), 'AppBaselineOwnerMismatch', 'application.Data');
        const baseline = decodeAppBaseline(wire, formalIdentity, responseHash);
        validateAppBaseline(baseline);
        return deepFreeze({ formalIdentity, baseline });
    }
    binding(input) {
        const toolName = input.objectKind === 'AppRoot' ? 'appbuilder_application_save' : 'appbuilder_resource_save';
        return deepFreeze({ environment: this.identity.environment, host: this.identity.host,
            objectId: input.objectKind === 'AppRoot' ? 'app.info' : 'app.' + input.target.category.toLowerCase(), operation: input.operation.toLowerCase(),
            toolName, adapterBinding: APP_EXECUTION_BINDING, contractHash: appToolHash(toolName, this.identity.environment) });
    }
    async save(store, revision, stepKey, catalog, preparation, prepared, scopes, signal) {
        signal?.throwIfAborted();
        const releaseDirectory = catalog.releaseDirectory, fixedScopes = deepFreeze([...scopes]), fixedPreparation = deepFreeze(structuredClone(preparation));
        const owner = prepared.identity;
        if (owner?.proof === 'McpApplicationRead')
            requireValue(same(owner, await this.readIdentity(store, revision, stepKey, owner.responseHash)), 'AppReadBindingMismatch', 'identity');
        const input = { objectKind: preparation.kind === 'Resources' ? 'AppResource' : 'AppRoot', operation: prepared.operation,
            target: { kind: 'App', workspaceId: prepared.workspaceId, appId: this.publication.parameters.appId, category: prepared.category,
                ...(prepared.identity ? { applicationId: prepared.identity.applicationId } : { title: fixedPreparation.kind === 'Create' ? fixedPreparation.input.info.Title : '' }) },
            definition: prepared, changedPaths: prepared.changedPaths, references: [], resources: prepared.resources,
            preparation: fixedPreparation, publication: this.publication };
        const built = candidate(input), args = appExecutionArguments(input), binding = this.binding(input);
        const ref = await createCatalogSnapshot(catalog, prepared.resources.map(r => r.relativePath), fixedScopes, signal);
        signal?.throwIfAborted();
        requireValue(catalog.releaseDirectory === releaseDirectory && prepared.resources.every(resource => ref.resources.some(entry => entry.relativePath === resource.relativePath && entry.contentHash === resource.contentHash)), 'CatalogSourceChanged', 'catalog');
        const request = fixRequest({ candidate: built, arguments: args, binding, resourceSnapshotHash: contentHash(asJson([ref.snapshotHash])),
            validation: { candidateHash: contentHash(asJson(built)), encodedArgumentsHash: contentHash(args),
                schemaHash: prepared.resources[0]?.contentHash ?? contentHash(asJson({ category: 'Css', checkedPaths: prepared.changedPaths })),
                policy: prepared.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility', checkedPaths: prepared.changedPaths } });
        return store.prepareRequest(this.identity, revision, stepKey, 1, request, [{ ref, releaseDirectory }], signal);
    }
    async prepareCreate(store, revision, stepKey, catalog, reads, input, scopes, signal) {
        const info = { IconUrl: JSON.stringify({ b: '#2d7ff9', i: '*text*', c: '#fff' }), ...input.info };
        const fixed = deepFreeze(structuredClone({ reads, input: { ...input, info }, scopes }));
        const context = await this.app.prepareCreateContext(catalog, fixed.reads, fixed.input, fixed.scopes, signal);
        const preparation = { kind: 'Create', input: {
                workspace: appWorkspace(fixed.reads, fixed.input.referenceApplicationId, fixed.input.info.WorkspaceID, fixed.input.info.Title), info: fixed.input.info
            } };
        return this.save(store, revision, stepKey, catalog, preparation, context.candidate, fixed.scopes, signal);
    }
    async prepareSettings(store, revision, stepKey, catalog, input, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ input, scopes }));
        const prepared = await this.app.prepareSettings(catalog, fixed.input, fixed.scopes, signal);
        return this.save(store, revision, stepKey, catalog, { kind: 'Settings', input: fixed.input }, prepared, fixed.scopes, signal);
    }
    async prepareResources(store, revision, stepKey, catalog, input, baseline, scopes, signal) {
        const fixed = deepFreeze(structuredClone({ input, baseline, scopes }));
        const prepared = await this.app.prepareResources(catalog, fixed.input, fixed.baseline, fixed.scopes, signal, 'ChangedOnly');
        return this.save(store, revision, stepKey, catalog, { kind: 'Resources', input: fixed.input, baseline: fixed.baseline }, prepared, fixed.scopes, signal);
    }
    /** Reconstruct against retained originals; caller cannot substitute today's release or publication. */
    async fixed(store, revision, stepKey, attempt, scopes, signal, identityRecovery = false) {
        signal?.throwIfAborted();
        const fixedScopes = deepFreeze([...scopes]);
        const run = await store.loadRun(this.identity.runId);
        requireValue(run.revision === revision && same(run.identity, this.identity), 'AppRunBindingMismatch', 'run');
        const step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        const state = currentAttempt(step), request = state.prepared?.request;
        requireValue(state.attempt === attempt && request && (request.candidate.input.objectKind === 'AppRoot' || request.candidate.input.objectKind === 'AppResource'), 'MissingAppFixedRequest', 'request');
        const input = checkedAppExecutionInput(request.candidate.input);
        const originalPublication = input.publication, current = this.publication, expectedBinding = this.binding(input);
        const publicationMatches = identityRecovery
            ? originalPublication.environment === current.environment && originalPublication.endpoint === current.endpoint && originalPublication.host === current.host && same(originalPublication.parameters, current.parameters)
            : same(originalPublication, current);
        const bindingMatches = identityRecovery
            ? request.binding.environment === expectedBinding.environment && request.binding.host === expectedBinding.host
                && request.binding.objectId === expectedBinding.objectId && request.binding.operation === expectedBinding.operation
                && request.binding.toolName === expectedBinding.toolName && request.binding.adapterBinding === expectedBinding.adapterBinding
            : same(request.binding, expectedBinding);
        requireValue(publicationMatches && bindingMatches
            && same(input.target, step.definition.target) && same(request.arguments, appExecutionArguments(input)), 'AppFixedRequestMismatch', 'request');
        const snapshots = state.prepared.snapshots;
        requireValue(snapshots.length === 1 && 'kind' in snapshots[0].ref, 'CatalogSnapshotRequired', 'snapshots');
        const ref = snapshots[0].ref;
        requireValue('kind' in ref && same(ref.allowedScopes, fixedScopes), 'AppScopeBindingMismatch', 'scopes');
        const original = await restoreCatalogSnapshot(ref, { releaseDirectory: store.directory + '/' + snapshots[0].directory + '/release' }, signal);
        for (const resource of input.resources) {
            const document = await original.catalog.get(resource.relativePath, fixedScopes, signal);
            requireValue(document.content === resource.content && document.contentHash === resource.contentHash, 'AppSchemaSourceMismatch', resource.relativePath);
        }
        signal?.throwIfAborted();
        return { run, step, state, request, input };
    }
    async submitHandoff(store, revision, stepKey, attempt, scopes, signal, freshRead) {
        const observed = structuredClone(freshRead);
        const fixed = await this.fixed(store, revision, stepKey, attempt, scopes, signal);
        const preparation = fixed.input.preparation;
        if (observed && preparation.kind === 'Settings') {
            const { baseline } = await this.resolveIdentity(store, revision, stepKey, observed);
            requireValue(same(baseline.wire, preparation.input.baseline.wire), 'AppSettingsBaselineChanged', 'response');
        }
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', fixed.request.binding, connectionOf(this.identity));
    }
    async dispatchGate(store, revision, action, scopes, signal) {
        const frozen = deepFreeze(structuredClone(action));
        const fixed = await this.fixed(store, revision, frozen.stepKey, frozen.attempt, scopes, signal);
        requireValue(same(frozen, fixed.state.fileAction) && same(frozen.identity, this.identity), 'FileActionMismatch', 'action');
        const claim = await store.claimNativeDispatch(this.identity, revision, frozen);
        signal?.throwIfAborted();
        return { ...claim, call: { toolName: claim.request.binding.toolName, registeredToolName: registeredTool(claim.request.binding.toolName), arguments: claim.request.arguments } };
    }
    async acceptResponse(store, revision, action, response, scopes) {
        const frozen = deepFreeze(structuredClone({ action, response }));
        const fixed = await this.fixed(store, revision, action.stepKey, action.attempt, scopes);
        requireValue(same(frozen.action, fixed.state.fileAction), 'FileActionMismatch', 'action');
        let result = isMcpPermissionDenied(frozen.response)
            ? validateResult({ status: 'Failed', partialReceipts: [], error: { code: 'PermissionDenied', paths: [], source: 'Host', disposition: 'none' } })
            : interruptedSubmission('Transport', 'AppSaveNotConfirmed');
        try {
            const body = object(parseMcpBody(frozen.response), 'response');
            const appId = fixed.input.operation === 'Create' ? int64(body.Data) : fixed.input.target.applicationId;
            const confirmed = body.Status === 0 && (fixed.input.objectKind === 'AppRoot' ? body.Data === appId : body.Data === true);
            if (confirmed)
                result = validateResult({ status: 'Succeeded', actualStatus: 0, partialReceipts: [], receipt: {
                        kind: 'AppAcknowledgement', applicationId: appId, workspaceId: fixed.input.target.workspaceId, appId: fixed.input.target.appId,
                        category: fixed.input.target.category, requestHash: fixed.request.requestHash, responseHash: contentHash(asJson(frozen.response)),
                        submittedIds: submittedAppIds(fixed.input), data: fixed.input.objectKind === 'AppRoot' ? appId : true
                    } });
            else if (typeof body.Status === 'number' || typeof body.Status === 'string')
                result = validateResult({ ...result, actualStatus: body.Status });
        }
        catch { /* Transport/protocol errors preserve Unknown; they are never a NoWrite fact. */ }
        if (frozen.response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: frozen.response.serverRequestId });
        return store.acceptReceipt(this.identity, revision, { action: frozen.action, outcome: { result } });
    }
    async confirmedApp(store, stepKey) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        if (!step)
            return null;
        const state = currentAttempt(step), receipt = state.result?.receipt, input = state.prepared?.request?.candidate.input;
        if (state.state !== 'Succeeded' || receipt?.kind !== 'AppAcknowledgement' || input?.objectKind !== 'AppRoot' || input.operation !== 'Create' || !state.fileAction)
            return null;
        await this.fixed(store, run.revision, stepKey, state.attempt, state.prepared.snapshots[0].ref.allowedScopes, undefined, true);
        return deepFreeze({ applicationId: receipt.applicationId, listSetId: receipt.applicationId, workspaceId: receipt.workspaceId, appId: receipt.appId,
            actionRef: state.fileAction.actionRef, requestHash: receipt.requestHash, proof: 'AppReceiptConfirmed' });
    }
}
export function appStoreTarget(publication, preparation) {
    const isCreate = preparation.kind === 'Create', parent = isCreate ? undefined : preparation.kind === 'Settings' ? preparation.input.baseline.identity : preparation.input.identity;
    return { kind: 'App', appId: publication.parameters.appId, workspaceId: parent?.workspaceId ?? preparation.input.info.WorkspaceID,
        category: isCreate ? 'Info' : preparation.input.category,
        ...(parent ? { applicationId: parent.applicationId } : { title: preparation.input.info.Title }) };
}
