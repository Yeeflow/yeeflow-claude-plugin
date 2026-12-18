import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { isNativeDataReportDraftInput, dataReportDraftExecutionArguments, DATA_REPORT_DRAFT_BINDING } from './data-report-draft.js';
import { bindDataReportNativeBaseline } from './data-report-codec.js';
import { DATA_REPORT_PARENT_BINDING, validateDataReportParent } from './data-report-parent.js';
import contract from '../contracts/data-report-native-schema.generated.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkedDataReportExecutionInput, validateOfflineDataReportCandidate } from '../core/index.js';
import { encodeDataReportCarrier } from '../adapters/index.js';
import pins from '../contracts/native-data-report.generated.js';
import { contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { DATA_REPORT_RESOURCE_REQUIREMENTS } from '../core/index.js';
deepFreeze(contract);
deepFreeze(pins);
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export const DATA_REPORT_EXECUTION_BINDING = 'codex-local-data-report-t23-v1';
export const dataReportSaveToolHash = sha256(pins.tools.appbuilder_component_save.declarationHash);
export const dataReportNativeFactsHash = pins.nativeContractHash;
/** Complete candidate validation precedes narrow conversion onto an original Type64 parent.
 * Domain-only IsFilter/Read attributes remain unchanged; native siblings and opaque strings are preserved. */
export function encodeDataReportUpdate(prepared, baseline, schema) {
    validateOfflineDataReportCandidate(prepared);
    requireValue(prepared.operation === 'Update' && prepared.baseline, 'DataReportUpdateBaselineRequired', 'prepared');
    const d = bindDataReportNativeBaseline(prepared.baseline.definition, baseline, schema);
    let graphChanged = false;
    for (const diff of prepared.diff) {
        const modelPath = /^\/datareport\/(Name|Description)$/.exec(diff.path), listPath = /^\/listInfo\/(Title|Description|IsItemPerm)$/.exec(diff.path);
        const nodePath = /^\/datareport\/Resource\/childshapes\/(\d+)\/properties\/desc$/.exec(diff.path);
        if (nodePath) {
            graphChanged = true;
            continue;
        }
        const carrier = modelPath ? d.Model : listPath ? d.List : null, key = (modelPath ?? listPath)?.[1];
        requireValue(carrier && key && same(carrier[key], diff.before), 'DataReportNativeEditNotExpressible', diff.path);
        carrier[key] = diff.after;
    }
    if (graphChanged)
        d.Model.ResourceDraft = prepared.definition.datareport.Resource;
    return encodeDataReportCarrier(d, schema);
}
export function prepareNativeDataReportUpdate(prepared, baseline) {
    const detail = encodeDataReportUpdate(prepared, baseline, contract.Schema);
    const request = { applicationId: prepared.target.applicationId, componentType: 'DataReport', deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeDataReportUpdateCandidate', operation: 'Update', target: structuredClone(prepared.target), baseline: structuredClone(baseline),
        request, requestHash: contentHash(request), saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function dataReportExecutionArguments(value) {
    if (isNativeDataReportDraftInput(value))
        return dataReportDraftExecutionArguments(value);
    const input = checkedDataReportExecutionInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && input.nativeFactsHash === dataReportNativeFactsHash, 'DataReportExecutionPublicationMismatch', 'publication/release/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const [path] of DATA_REPORT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    if (input.definition.kind === 'DataReportParentCandidate') {
        validateDataReportParent(input.definition);
        requireValue(same(input.definition.domain, input.preparation), 'DataReportParentDomainMismatch', 'preparation');
        return input.definition.request;
    }
    requireValue(input.definition.kind === 'NativeDataReportUpdateCandidate', 'DataReportNativeCandidateMismatch', 'kind');
    const rebuilt = prepareNativeDataReportUpdate(input.preparation, input.definition.baseline);
    requireValue(same(rebuilt, input.definition), 'DataReportNativeCandidateMismatch', 'definition');
    return rebuilt.request;
}
/** Explicit local observation, always Unknown: no Boolean/Task/List response confirms this parent. */
export function dataReportSimulationResponse(rawResponse) {
    assertJson(rawResponse);
    const b = object(rawResponse, 'response');
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'DataReportIdentityReceiptUnconfirmed', paths: [], source: 'Transport', disposition: 'manual' },
        ...(typeof b.Status === 'number' || typeof b.Status === 'string' ? { actualStatus: b.Status } : {}) };
    return deepFreeze({ result, dataReportResponse: { kind: 'DataReportSimulationResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
export function validateDataReportResult(result) {
    requireValue(result.status !== 'Succeeded' && result.receipt === undefined && result.partialReceipts.length === 0, 'DataReportIdentityReceiptUnconfirmed', 'result');
}
export function validateDataReportSimulationResponse(result, response) {
    requireValue(response, 'DataReportSimulationResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = dataReportSimulationResponse(response.rawResponse);
    requireValue(same(rebuilt.result, result) && same(rebuilt.dataReportResponse, response), 'DataReportSimulationResponseMismatch', 'response');
}
export function dataReportExecutionBinding(input) {
    if (isNativeDataReportDraftInput(input))
        return DATA_REPORT_DRAFT_BINDING;
    return input.definition.kind === 'DataReportParentCandidate' ? DATA_REPORT_PARENT_BINDING : DATA_REPORT_EXECUTION_BINDING;
}
