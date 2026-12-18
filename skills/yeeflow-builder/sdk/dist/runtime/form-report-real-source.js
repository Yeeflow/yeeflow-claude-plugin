import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, requireValue, sha256, text } from '../contracts/values.js';
import pins from '../contracts/native-form-report.generated.js';
import { checkedFormReportExecutionInput, prepareRealSourceFormReport, formReportSourceAppId, realSourceFormReportSchema, REAL_SOURCE_FORM_REPORT_REQUIREMENTS } from '../core/index.js';
import { encodeFormReportCarrier } from '../adapters/index.js';
import { encodeRealSourceFormReportUpdate, formReportExecutionArguments, formReportNativeFactsHash, projectFormReportBackingField } from './form-report-execution.js';
import { contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { checkedResourceReleaseLock } from './catalog-binding.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export const REAL_SOURCE_FORM_REPORT_BINDING = 'codex-local-form-report-t22-real-source-v1';
export const realSourceFormReportFactsHash = formReportNativeFactsHash;
/** Explicit product-sample projection. C# IsFilter/Read stay in the domain sidecar, never renamed to wire permissions. */
export function prepareNativeRealSourceFormReport(preparation, resources) {
    const domain = prepareRealSourceFormReport(preparation, resources), schema = realSourceFormReportSchema(resources), d = domain.definition;
    let detail;
    if (preparation.kind === 'RealSourceUpdate')
        detail = encodeRealSourceFormReportUpdate(preparation, resources);
    else
        detail = encodeFormReportCarrier({ Model: structuredClone(d.formreport),
            List: { ...structuredClone(d.listInfo), LayoutView: canonicalJson(d.listInfo.LayoutView) },
            Fields: d.fields.map(field => projectFormReportBackingField(d.listInfo.ListID, field)),
            Layouts: d.views.map(v => ({ ListID: d.listInfo.ListID, LayoutID: v.LayoutID, Type: v.Type, Title: v.Title,
                LayoutView: canonicalJson(v.LayoutView), Ext1: canonicalJson(v.Ext1), IsDefault: v.IsDefault, IsItemPerm: v.IsItemPerm })) }, schema);
    const request = { applicationId: domain.target.applicationId, componentType: 'FormNewReport', deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeRealSourceFormReportCandidate', operation: domain.operation, target: structuredClone(domain.target), source: domain.source, domain,
        request, requestHash: contentHash(request), saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false,
        baselineAuthority: preparation.kind === 'RealSourceUpdate' ? 'LocalPreparedParent' : 'None', nativeBaselineRead: false,
        unmappedDomainProperties: ['fields.IsFilter', 'views.Read'] });
}
export function anyFormReportExecutionArguments(value) {
    if (value.definition.kind === 'NativeFormReportUpdateCandidate')
        return formReportExecutionArguments(value);
    const input = checkedFormReportExecutionInput(value);
    checkedResourceReleaseLock(input.resourceRelease);
    requireValue(input.definition.kind === 'NativeRealSourceFormReportCandidate' && input.preparation.kind !== 'FormReportCandidate', 'ReportRealExecutionMismatch', 'input');
    const pub = input.publication;
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0' && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999
        && input.nativeFactsHash === realSourceFormReportFactsHash, 'ReportRealPublicationMismatch', 'publication/release/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const [path] of REAL_SOURCE_FORM_REPORT_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    const createInput = input.preparation.kind === 'RealSourceCreate' ? input.preparation.input : input.preparation.input.createInput;
    requireValue(pub.parameters.appId === formReportSourceAppId(input.resources, createInput.sourceMetadata), 'ReportRealPublicationMismatch', 'source/AppId');
    const rebuilt = prepareNativeRealSourceFormReport(input.preparation, input.resources);
    requireValue(same(rebuilt, input.definition), 'ReportRealCandidateMismatch', 'definition');
    return rebuilt.request;
}
