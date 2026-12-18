import { pinnedTool } from '../contracts/tool-names.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { isNativeDashboardSaveInput, dashboardSaveExecutionArguments, DASHBOARD_SAVE_BINDING } from './dashboard-save.js';
import contract from '../contracts/dashboard-native-schema.generated.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkedDashboardExecutionInput, validateOfflineDashboardCandidate } from '../core/index.js';
import { encodeDashboardCandidate } from '../adapters/index.js';
import pins from '../contracts/native-dashboard.generated.js';
import { contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
deepFreeze(contract);
deepFreeze(pins);
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export const DASHBOARD_EXECUTION_BINDING = 'codex-local-dashboard-t24-v1';
export const dashboardSaveToolHash = sha256(pins.tools[pinnedTool('appbuilder_component_save')].declarationHash);
export const dashboardNativeFactsHash = contentHash(pins.contract);
/** Complete Hard Validator precedes representation conversion. This grants no native saving authority. */
export function encodeValidatedDashboardCreate(prepared, schema = contract.Schema) {
    validateOfflineDashboardCandidate(prepared);
    return encodeDashboardCandidate(prepared, schema);
}
/** Validated stable-ID edits on a complete corresponding page carrier are expressible.
 * Unchanged raw strings, numeric-string Type, nulls, ownership and auxiliary resources remain exact. */
export function encodeDashboardUpdate(prepared, baseline, schema = contract.Schema) {
    validateOfflineDashboardCandidate(prepared);
    requireValue(prepared.operation === 'Update', 'DashboardUpdateBaselineRequired', 'prepared');
    return encodeDashboardCandidate(prepared, schema, baseline);
}
export function prepareNativeDashboardUpdate(prepared, baseline) {
    const detail = encodeDashboardUpdate(prepared, baseline);
    const request = { applicationId: prepared.target.applicationId, componentType: 'Dashboard', deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeDashboardUpdateCandidate', operation: 'Update', target: structuredClone(prepared.target), baseline: structuredClone(baseline),
        request, requestHash: contentHash(json(request)), saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function dashboardExecutionArguments(value) {
    if (isNativeDashboardSaveInput(value))
        return dashboardSaveExecutionArguments(value);
    const input = checkedDashboardExecutionInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && input.nativeFactsHash === dashboardNativeFactsHash, 'DashboardExecutionPublicationMismatch', 'publication/release/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const { relativePath } of input.resources)
        requireValue(scopeAllows(relativePath, scopes), 'ResourceScopeDenied', relativePath);
    const rebuilt = prepareNativeDashboardUpdate(input.preparation, input.definition.baseline);
    requireValue(same(rebuilt, input.definition), 'DashboardNativeCandidateMismatch', 'definition');
    return json(rebuilt.request);
}
/** Explicit local observation, always Unknown: no Boolean/Task/List response confirms this parent. */
export function dashboardSimulationResponse(rawResponse) {
    assertJson(rawResponse);
    const b = object(rawResponse, 'response');
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'DashboardIdentityReceiptUnconfirmed', paths: [], source: 'Transport', disposition: 'manual' },
        ...(typeof b.Status === 'number' || typeof b.Status === 'string' ? { actualStatus: b.Status } : {}) };
    return deepFreeze({ result, dashboardResponse: { kind: 'DashboardSimulationResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
export function validateDashboardResult(result) {
    requireValue(result.status !== 'Succeeded' && result.receipt === undefined && result.partialReceipts.length === 0, 'DashboardIdentityReceiptUnconfirmed', 'result');
}
export function validateDashboardSimulationResponse(result, response) {
    requireValue(response, 'DashboardSimulationResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = dashboardSimulationResponse(response.rawResponse);
    requireValue(same(rebuilt.result, result) && same(rebuilt.dashboardResponse, response), 'DashboardSimulationResponseMismatch', 'response');
}
export function dashboardExecutionBinding(input) { return isNativeDashboardSaveInput(input) ? DASHBOARD_SAVE_BINDING : DASHBOARD_EXECUTION_BINDING; }
