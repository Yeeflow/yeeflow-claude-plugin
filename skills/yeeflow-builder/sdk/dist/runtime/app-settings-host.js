import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { APPROVED_APP_SETTINGS_INPUT_REQUIREMENTS, completeAppSettingsInputFailure } from '../core/index.js';
import { normalizedScopes } from '../resources/index.js';
import { fixedAppEngineScope } from './app-navigation-host.js';
import { contentHash } from './content-hash.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
function hashJson(value) { assertJson(value); return contentHash(value); }
function checkedSection(section) {
    requireValue(['app-info', 'layout', 'styles', 'user-groups', 'metadata', 'tags'].includes(section), 'AppSettingsSectionUnsupported', 'section');
    return section;
}
function fixedIntent(intent) {
    assertJson(intent);
    const fixed = deepFreeze(structuredClone(intent));
    exact(fixed, ['section', 'data', 'planRef'], [], 'intent');
    checkedSection(fixed.section);
    exact(fixed.planRef, ['revisionId', 'nodeId'], [], 'planRef');
    text(fixed.planRef.revisionId, 'revisionId');
    text(fixed.planRef.nodeId, 'nodeId');
    object(fixed.data, 'data');
    return fixed;
}
function standaloneIntent(intent) {
    assertJson(intent);
    const fixed = deepFreeze(structuredClone(intent));
    exact(fixed, ['section', 'data'], [], 'intent');
    requireValue(fixed.section === 'app-info' || fixed.section === 'layout', 'StandaloneAppSettingsSectionUnsupported', 'section');
    object(fixed.data, 'data');
    return fixed;
}
export function appSettingsIntentHash(intent) {
    return hashJson('planRef' in intent ? fixedIntent(intent) : standaloneIntent(intent));
}
function scopedResult(value, scope, section) {
    const data = object(value, 'appSettingsResult'), actual = object(data.scope, 'scope');
    requireValue(data.section === section && actual.appId === scope.appId && actual.listSetId === scope.applicationId
        && actual.appCategory === `${scope.appId}_${scope.applicationId}`, 'AppSettingsReceiptScopeMismatch', 'scope');
    return data;
}
export async function readAppSettings(host, input, section, signal) {
    const scope = fixedAppEngineScope(input), request = deepFreeze({ tool: 'get_app_settings', arguments: { section: checkedSection(section) } });
    const contractHash = sha256(host.verifiedContractHash), bindingHash = hashJson({ scope, request, contractHash });
    signal?.throwIfAborted();
    const response = await host.readAuthorizedSettings(scope, request, bindingHash, signal);
    signal?.throwIfAborted();
    requireValue(response.bindingHash === bindingHash, 'AppSettingsReadBindingMismatch', 'response');
    if (response.result.status === 'Rejected' && response.result.error?.code === 'access_denied')
        throw new Error('PermissionDenied');
    requireValue(response.result.status === 'Completed', 'AppSettingsReadUnconfirmed', 'response');
    const result = structuredClone(response.result.content);
    assertJson(result);
    const data = scopedResult(result, scope, section);
    requireValue(Object.hasOwn(data, 'data'), 'AppSettingsReadUnconfirmed', 'data');
    return deepFreeze(result);
}
export function executeApprovedAppSettings(host, input, signal) {
    return executeAppSettings(host, input, deepFreeze({ tool: 'save_app_settings', arguments: fixedIntent(input.intent) }), signal);
}
export function executeApprovedStandaloneAppSettings(host, input, signal) {
    return executeAppSettings(host, input, deepFreeze({ tool: 'update_app_settings', arguments: standaloneIntent(input.intent) }), signal);
}
async function prepareAppSettings(host, input, request, signal) {
    const scope = fixedAppEngineScope(input.scope), intent = request.arguments, approvalRef = text(input.approvalRef, 'approvalRef');
    const resourceScopes = normalizedScopes(input.allowedScopes), catalog = input.catalog, contractHash = sha256(host.verifiedContractHash);
    requireValue(matchesMcpEndpoint(scope.identity), 'AppSettingsHostEnvironmentUnsupported', 'identity');
    const authority = await openCurrentResourceAuthority(catalog, signal), resources = [];
    for (const path of APPROVED_APP_SETTINGS_INPUT_REQUIREMENTS) {
        const schema = await authority.read(path, resourceScopes, signal);
        requireValue(schema.kind === 'Schema', 'AppSettingsSchemaSourceMismatch', path);
        resources.push({ relativePath: path, content: schema.content, contentHash: schema.contentHash, kind: 'Schema' });
    }
    const failure = completeAppSettingsInputFailure(intent.section, intent.data, resources, false);
    requireValue(failure === null, 'AppSettingsInputInvalid', 'data');
    const approval = deepFreeze({ ...scope, approvalRef, resourceScopes, contractHash, intentHash: hashJson(intent), publicationHash: sha256(authority.release.manifestSha256) });
    const bindingHash = hashJson({ approval, request });
    const preparation = deepFreeze({ status: 'OfflineHardValidated', approval, request, bindingHash });
    const checkAuthority = () => requireValue(catalog.lock === authority.release, 'AppSettingsAuthorityChanged', 'approval');
    return { preparation, checkAuthority };
}
function settingId(scope, section) {
    return `${scope.appId}_${scope.applicationId}:${section}`;
}
async function executeAppSettings(host, input, request, signal) {
    const { preparation, checkAuthority } = await prepareAppSettings(host, input, request, signal);
    const { approval: scope, bindingHash } = preparation, { section } = request.arguments;
    signal?.throwIfAborted();
    checkAuthority();
    await host.authorizeAppSettings(preparation, signal);
    signal?.throwIfAborted();
    checkAuthority();
    const claim = deepFreeze(structuredClone(await host.claimApprovedSettings(preparation, signal)));
    requireValue(claim.bindingHash === bindingHash, 'AppSettingsClaimMismatch', 'claim');
    const action = { actionRef: text(claim.actionRef, 'actionRef'), bindingHash, automaticReplay: false, automaticReadback: false };
    const unknown = () => deepFreeze({ ...action, status: 'Unknown' });
    try {
        signal?.throwIfAborted();
        checkAuthority();
        const receipt = await host.invokeClaimedSettings(preparation, claim, signal);
        checkAuthority();
        if (receipt.bindingHash !== bindingHash || receipt.actionRef !== action.actionRef)
            return unknown();
        const { result } = receipt;
        if (result.status === 'Rejected') {
            if (result.error?.code === 'access_denied')
                return deepFreeze({ ...action, status: 'PermissionDenied' });
            const details = object(result.error?.details, 'error.details');
            if (details.section === section && details.writeStatus === 'not_written')
                return deepFreeze({ ...action, status: 'RejectedNoWrite', code: text(result.error?.code, 'error.code') });
        }
        if (result.status === 'Completed') {
            const content = scopedResult(result.content, scope, section), ref = object(content.resourceRef, 'resourceRef');
            const verification = content.verification;
            if (content.saved === true && content.status === 'completed' && ref.kind === 'application-setting'
                && ref.id === settingId(scope, section) && typeof content.replayed === 'boolean'
                && (content.replayed ? request.tool === 'save_app_settings' && verification === undefined : verification === 'ReadBackVerified' || verification === 'HostAcknowledged'))
                return deepFreeze({ ...action, status: 'Saved', replayed: content.replayed, verification: verification ?? 'PriorProductPlanReceipt' });
        }
    }
    catch {
        return unknown();
    }
    return unknown();
}
export async function readBackUnknownAppSettings(host, input, prior, signal) {
    requireValue(typeof host.inspectUnknownApprovedSettings === 'function', 'AppSettingsReadbackUnavailable', 'host');
    const request = deepFreeze({ tool: 'save_app_settings', arguments: fixedIntent(input.intent) });
    const { preparation, checkAuthority } = await prepareAppSettings(host, input, request, signal);
    requireValue(prior.status === 'Unknown' && prior.bindingHash === preparation.bindingHash, 'AppSettingsReadbackMismatch', 'bindingHash');
    const claim = deepFreeze({ actionRef: text(prior.actionRef, 'actionRef'), bindingHash: preparation.bindingHash });
    signal?.throwIfAborted();
    checkAuthority();
    const evidence = await host.inspectUnknownApprovedSettings(preparation, claim, signal);
    signal?.throwIfAborted();
    checkAuthority();
    requireValue(evidence.actionRef === claim.actionRef && evidence.bindingHash === claim.bindingHash, 'AppSettingsReadbackMismatch', 'actionRef');
    if (evidence.savedObject === null)
        return deepFreeze({ ...claim, status: 'Inconclusive', automaticReplay: false });
    requireValue(evidence.savedObject.kind === 'application-setting' && evidence.savedObject.id === settingId(preparation.approval, request.arguments.section), 'AppSettingsReadbackMismatch', 'savedObject');
    return deepFreeze({ ...claim, status: 'PlanSaved', automaticReplay: false });
}
