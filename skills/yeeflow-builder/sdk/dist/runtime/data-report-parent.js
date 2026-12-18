import { projectDataReportParent, bindDataReportNativeBaseline } from './data-report-codec.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue } from '../contracts/values.js';
import { prepareDataReportParentDomain, validateDataReportParentDomain } from '../core/index.js';
import { decodeDataReportCarrier } from '../adapters/index.js';
import contract from '../contracts/data-report-native-schema.generated.js';
import { contentHash } from './content-hash.js';
deepFreeze(contract);
export const DATA_REPORT_PARENT_BINDING = 'codex-local-data-report-parent-t23-v1';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
/** Full supported parent projection. Unmapped domain attributes stay in the persisted sidecar and block native save. */
/** Project the paired Name/Title and the required list permission onto the verified parent. */
function renameCarrier(p, domain) {
    const carrier = bindDataReportNativeBaseline(p.baseline.definition, p.baseline.carrier, contract.Schema, true);
    carrier.Model.Name = domain.definition.datareport.Name;
    carrier.List.Title = domain.definition.listInfo.Title;
    carrier.List.IsItemPerm = domain.definition.listInfo.IsItemPerm;
    return carrier;
}
export function prepareDataReportParent(preparation, resources) {
    const domain = prepareDataReportParentDomain(preparation, resources);
    const detail = decodeDataReportCarrier(preparation.kind === 'DataReportParentCreate' ? projectDataReportParent(domain) : renameCarrier(preparation, domain), contract.Schema);
    const request = { applicationId: domain.target.applicationId, componentType: 'DataReport', deleteMissing: false, detail };
    const unmappedDomainPaths = [...domain.definition.fields.flatMap((f, i) => Object.hasOwn(f, 'IsFilter') ? ['/fields/' + i + '/IsFilter'] : []),
        ...domain.definition.views.flatMap((v, i) => Object.hasOwn(v, 'Read') ? ['/views/' + i + '/Read'] : [])];
    return deepFreeze({ kind: 'DataReportParentCandidate', operation: domain.operation, target: domain.target, construction: structuredClone(preparation), domain, request,
        requestHash: contentHash(request), constructionMetadata: { display: 'Type0OutputColumns', wireMapping: 'SupportedPropertiesWithDomainSidecar', unmappedDomainPaths },
        saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function validateDataReportParent(value) {
    assertJson(value);
    exact(value, ['kind', 'operation', 'target', 'construction', 'domain', 'request', 'requestHash', 'constructionMetadata', 'saveSemantics', 'formalIdentity', 'nativeSubmit'], [], 'parent');
    object(value.domain, 'domain');
    validateDataReportParentDomain(value.construction, value.domain);
    requireValue(same(prepareDataReportParent(value.construction, value.domain.resources), value), 'DataReportParentCandidateMismatch', 'parent');
}
