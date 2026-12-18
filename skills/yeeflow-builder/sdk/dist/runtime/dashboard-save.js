import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { dashboardSaveContractHash } from '../contracts/dashboard-save.generated.js';
import pins from '../contracts/native-dashboard.generated.js';
import contract from '../contracts/dashboard-native-schema.generated.js';
import { prepareDashboardNativeDomain, checkedDashboardNativeSaveInput, controlTreeEntries } from '../core/index.js';
import { decodeBusinessIdAllocation, decodeDashboardCarrier, encodeDashboardCarrier, encodeDashboardCandidate, parseMcpBody, requireDashboardCarrierSourceExtension, validateDashboardWriteCarrier } from '../adapters/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { contentHash } from './content-hash.js';
deepFreeze(pins);
deepFreeze(contract);
const asJson = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(asJson(a)) === canonicalJson(asJson(b));
const dashboardNativeFactsHash = contentHash(pins.contract);
export { dashboardSaveContractHash };
export const DASHBOARD_SAVE_BINDING = 'codex-native-dashboard-t24-save-v1';
export function isNativeDashboardSaveInput(v) {
    return v?.objectKind === 'Dashboard' && 'definition' in v && v.definition?.kind === 'NativeDashboardSaveCandidate';
}
export function prepareDashboardSave(p, resources) {
    const domain = prepareDashboardNativeDomain(p, resources), t = domain.base.target;
    requireValue(t.applicationId === t.listSetId, 'DashboardSaveSourceMismatch', 'source');
    int64(t.pageId);
    requireValue(t.pageId.length >= 16 && t.pageId !== t.applicationId && t.pageId !== domain.base.source?.listId, 'DashboardSaveIdentityInvalid', 'pageId');
    let detail;
    if (p.kind === 'DashboardSaveCreate') {
        const alloc = p.allocation, listed = p.components, c = p.contract;
        let ids;
        try {
            ids = decodeBusinessIdAllocation(alloc, 1);
        }
        catch {
            requireValue(false, 'DashboardSaveAllocationMismatch', 'allocation');
        }
        requireValue(ids[0] === t.pageId, 'DashboardSaveAllocationMismatch', 'allocation');
        const b = object(parseMcpBody(listed), 'components');
        requireValue(listed.isError !== true && b.Status === 0 && Array.isArray(b.Data) && !b.Data.some(e => object(e, 'entry').ID === t.pageId || String(object(e, 'entry').Name).trim().toLowerCase() === p.intent.create.title.trim().toLowerCase()), 'DashboardSaveAlreadyExists', 'components');
        const shape = object(parseMcpBody(c), 'contract');
        requireValue(c.isError !== true && shape.Type === 'Dashboard' && shape.PayloadProperty === 'detail' && shape.PayloadType === 'ListLayoutInfo', 'DashboardSaveContractMismatch', 'contract');
        detail = structuredClone(encodeDashboardCandidate(domain.base, contract.Schema));
        detail.LayoutInResources.find(item => item.ID === t.pageId).Resource = JSON.stringify(domain.page);
    }
    else {
        const raw = p.baselineRead, b = object(parseMcpBody(raw), 'baselineRead');
        requireValue(raw.isError !== true && b.Status === 0, 'DashboardSaveBaselineReadInvalid', 'read');
        detail = structuredClone(decodeDashboardCarrier(b.Data, contract.Schema));
        requireValue(detail.ListID === t.listSetId && detail.LayoutID === t.pageId, 'DashboardSaveBaselineOwnerMismatch', 'baseline');
        requireDashboardCarrierSourceExtension(detail);
        text(p.title, 'title');
        requireValue(p.edits !== undefined || p.title !== detail.Title, 'DashboardSaveUpdateUnchanged', 'title');
        if (p.edits !== undefined) {
            const primary = detail.LayoutInResources.find(item => item.ID === t.pageId);
            const before = domain.base.definition;
            requireValue(primary && detail.Title === before.Title && same(JSON.parse(primary.Resource), before.LayoutView), 'DashboardSaveEditBaselineMismatch', 'baseline');
            primary.Resource = JSON.stringify(domain.page);
        }
        detail.Title = p.title;
        if (p.intent.filterPositive || p.intent.nativeActionStep || p.intent.stateExpression) {
            const primary = detail.LayoutInResources.find(e => e.ID === t.pageId);
            requireValue(primary, 'DashboardSavePrimaryMissing', 'baseline');
            const page = JSON.parse(primary.Resource), coll = controlTreeEntries(page).find(e => e.control.type === 'collection')?.control;
            requireValue(coll, 'DashboardSaveCollectionMissing', 'baseline');
            if (p.intent.filterPositive) {
                const wanted = controlTreeEntries(domain.page).find(e => e.control.type === 'collection').control;
                object(object(coll.attrs, 'attrs').data, 'data').filter = structuredClone(object(object(wanted.attrs, 'attrs').data, 'data').filter);
            }
            if (p.intent.nativeActionStep)
                page.actions = structuredClone(domain.page.actions);
            if (p.intent.stateExpression) {
                const wanted = controlTreeEntries(domain.page).find(e => e.control.nv_label === 'section_title_text').control;
                const current = controlTreeEntries(page).find(e => e.control.id === wanted.id).control;
                object(object(object(current.attrs, 'attrs').headc, 'headc').title, 'title').variable = structuredClone(object(object(object(wanted.attrs, 'attrs').headc, 'headc').title, 'title').variable);
            }
            primary.Resource = JSON.stringify(page);
        }
        detail.LayoutView = null;
    }
    validateDashboardWriteCarrier(detail, contract.Schema);
    detail = encodeDashboardCarrier(detail, contract.Schema);
    const request = { applicationId: t.applicationId, componentType: 'Dashboard', deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeDashboardSaveCandidate', operation: p.kind === 'DashboardSaveCreate' ? 'Create' : 'Update', target: structuredClone(t), construction: structuredClone(p), domain, request, requestHash: contentHash(asJson(request)), saveContractHash: dashboardSaveContractHash,
        nativeSubmit: p.kind === 'DashboardSaveCreate' || p.edits === undefined });
}
export function dashboardSaveExecutionArguments(value) {
    const input = checkedDashboardNativeSaveInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat' && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0' && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && input.nativeFactsHash === dashboardNativeFactsHash, 'DashboardSavePublicationMismatch', 'publication');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const r of input.resources)
        requireValue(scopeAllows(r.relativePath, scopes), 'ResourceScopeDenied', r.relativePath);
    const rebuilt = prepareDashboardSave(input.definition.construction, input.resources);
    requireValue(same(rebuilt, input.definition), 'DashboardSaveCandidateMismatch', 'candidate');
    return asJson(rebuilt.request);
}
export function dashboardSaveResponse(input, requestHash, rawResponse) {
    dashboardSaveExecutionArguments(input);
    const result = {
        status: "Unknown",
        partialReceipts: [],
        error: {
            code: "DashboardSaveSaveNotConfirmed",
            paths: [],
            source: "Transport",
            disposition: "manual",
        },
    };
    try {
        const raw = rawResponse, b = object(parseMcpBody(raw), "response");
        if (typeof b.Status === "number" || typeof b.Status === "string")
            result.actualStatus = b.Status;
        exact(b, ["Status", "Data"], ["Message", "TotalCount"], "response");
        if (input.definition.nativeSubmit && raw.isError !== true && b.Status === 0 && b.Data === true) {
            const t = input.target;
            result.status = "Succeeded";
            delete result.error;
            result.receipt = {
                kind: "DashboardSaveAcknowledgement",
                source: "CompletedDashboardSaveAndPreservedRequest",
                applicationId: int64(t.applicationId),
                listSetId: int64(t.listSetId),
                appId: t.appId,
                workspaceId: t.workspaceId,
                pageId: int64(t.pageId),
                layoutType: 103,
                requestHash: sha256(requestHash),
                responseHash: contentHash(rawResponse),
                saveContractHash: dashboardSaveContractHash,
            };
        }
    }
    catch {
        /* Unknown retains the original attempt; no replay or inferred NoWrite. */
    }
    return deepFreeze({
        result,
        dashboardSaveResponse: {
            kind: "DashboardSaveResponse",
            rawResponse: structuredClone(rawResponse),
            responseHash: contentHash(rawResponse),
        },
    });
}
export function validateDashboardSaveResult(input, requestHash, result) {
    dashboardSaveExecutionArguments(input);
    const r = result.receipt, t = input.target;
    requireValue(result.partialReceipts.length === 0 &&
        (!r || r.kind === "DashboardSaveAcknowledgement"), "DashboardSaveReceiptMismatch", "receipt");
    if (r?.kind === "DashboardSaveAcknowledgement")
        requireValue(r.source === "CompletedDashboardSaveAndPreservedRequest" &&
            r.layoutType === 103 &&
            r.applicationId === t.applicationId &&
            r.listSetId === t.listSetId &&
            r.appId === t.appId &&
            r.workspaceId === t.workspaceId &&
            r.pageId === t.pageId &&
            r.requestHash === requestHash &&
            r.saveContractHash === dashboardSaveContractHash, "DashboardSaveReceiptMismatch", "receipt");
    requireValue(result.status !== "Succeeded" ||
        (result.actualStatus === 0 &&
            r?.kind === "DashboardSaveAcknowledgement"), "DashboardSaveReceiptRequired", "result");
}
export function validateDashboardSaveResponse(input, requestHash, result, response) {
    requireValue(response, "DashboardSaveResponseRequired", "response");
    exact(response, ["kind", "rawResponse", "responseHash"], [], "response");
    const rebuilt = dashboardSaveResponse(input, requestHash, response.rawResponse);
    requireValue(same(result, rebuilt.result) &&
        same(response, rebuilt.dashboardSaveResponse), "DashboardSaveResponseMismatch", "response");
    validateDashboardSaveResult(input, requestHash, result);
}
export function validateDashboardSaveParent(input, own, baseline) {
    if (input.operation === 'Create')
        return;
    const p = input.definition.construction;
    requireValue(p.kind === 'DashboardSaveUpdate', 'DashboardSaveOwnCreateRequired', 'construction');
    exact(p.confirmedCreate, ['stepKey', 'attempt', 'requestHash'], [], 'confirmedCreate');
    const c = p.confirmedCreate;
    requireValue(own && own.definition.operation === 'Create' && own.definition.objectKind === 'Dashboard' && own.definition.stepKey === c.stepKey && own.attempt === c.attempt && own.requestHash === c.requestHash && same(own.definition.target, input.target) && same(own.confirmedIds, [input.target.pageId]), 'DashboardSaveOwnCreateRequired', 'parent');
    if (p.baselineParent) {
        const b = p.baselineParent;
        exact(b, ['stepKey', 'attempt', 'requestHash'], [], 'baselineParent');
        requireValue(baseline && baseline.definition.operation === 'Update' && baseline.definition.objectKind === 'Dashboard' && baseline.definition.stepKey === b.stepKey && baseline.attempt === b.attempt && baseline.requestHash === b.requestHash && same(baseline.definition.target, input.target) && same(baseline.confirmedIds, [input.target.pageId]), 'DashboardSaveOwnBaselineMismatch', 'saved baseline');
    }
    const prior = (p.baselineParent ? baseline : own).sourceSchema;
    requireValue(prior.kind === 'NativeDashboardSaveCandidate' && prior.saveContractHash === dashboardSaveContractHash, 'DashboardSaveOwnBaselineMismatch', 'prior');
    const b = object(parseMcpBody(p.baselineRead), 'baseline'), carrier = decodeDashboardCarrier(b.Data, contract.Schema);
    const projected = structuredClone(carrier), expected = structuredClone(prior.request.detail);
    projected.Type = 103;
    expected.Type = 103;
    projected.LayoutView ??= null;
    for (const k of ['Ext1', 'Ext3', 'Perms'])
        if (projected[k] === null && expected[k] === undefined)
            delete projected[k];
    requireValue(same(projected, expected), 'DashboardSaveOwnBaselineMismatch', 'complete baseline');
}
/** Default technical interactions keep their known shape; static/custom pages use their validated intent. */
export function validateDashboardSaveDispatch(input) {
    dashboardSaveExecutionArguments(input);
    requireValue(input.definition.nativeSubmit, 'DashboardStructuralSaveReceiptUnsupported', 'native receipt');
    const intent = input.definition.construction.intent;
    if (intent.create.source !== null && intent.create.page === undefined)
        requireValue(intent.nativeActionStep === true && intent.stateExpression === 'SingleVariable', 'DashboardSaveRuntimeShapeUnproven', 'intent');
}
