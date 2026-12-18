import { registeredTool } from '../contracts/tool-names.js';
import { isNativeHost } from '../contracts/native-host.js';
import { checkedResourceReleaseLock } from './catalog-binding.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, sha256, text } from '../contracts/values.js';
import { checkedFormReportExecutionInput, fixedFormReportSource, formReportSourceAppId, prepareFormReportMapping, FORM_REPORT_RESOURCE_REQUIREMENTS, realSourceFormReportSchema, validateFormReportDraftResources, FORM_REPORT_DRAFT_REQUIREMENTS, validateFormReportStatusRepairResources, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS } from '../core/index.js';
import { formReportDraftWireProjection, parseMcpBody } from '../adapters/index.js';
import { prepareNativeRealSourceFormReport, realSourceFormReportFactsHash } from './form-report-real-source.js';
import { contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import sourcePins from '../contracts/native-form-report.generated.js';
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
export class FormReportParentStatusError extends ProtocolError {
    expectedStatus;
    actualStatus;
    constructor(expectedStatus, actual) {
        super('ReportDraftParentMismatch', '/List/Status');
        this.expectedStatus = expectedStatus;
        this.actualStatus = typeof actual === 'number' || (typeof actual === 'string' && /^[0-9]{1,10}$/.test(actual)) ? actual : null;
    }
}
export const FORM_REPORT_DRAFT_BINDING = 'codex-native-form-report-t22-draft-v1';
export const FORM_REPORT_STATUS_REPAIR_BINDING = 'codex-native-form-report-t22-status-repair-v1';
export const formReportStatusRepairContractHash = contentHash({ binding: FORM_REPORT_STATUS_REPAIR_BINDING, schema: realSourceFormReportFactsHash, fromStatus: 0, toStatus: 1 });
export const isFormReportNativeBinding = (binding) => [FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING].includes(binding);
export const formReportNativeBinding = (input) => input.preparation.kind === 'FormReportStatusRepair' ? FORM_REPORT_STATUS_REPAIR_BINDING : FORM_REPORT_DRAFT_BINDING;
export const formReportDraftContractHash = contentHash({ binding: FORM_REPORT_DRAFT_BINDING, schema: realSourceFormReportFactsHash, listStatus: 0, listItemPermissions: true });
export function isNativeFormReportDraftInput(input) {
    return input?.objectKind === 'FormReport' && 'formReportDraftContractHash' in input && (input.formReportDraftContractHash === formReportDraftContractHash || input.formReportDraftContractHash === formReportStatusRepairContractHash);
}
function publication(pub) {
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'value');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && pub.environment === 'uat' && isNativeHost(pub.host)
        && pub.endpoint === sourcePins.endpoint && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0', 'ReportDraftPublicationMismatch', 'publication');
}
export function validateFormReportDraftAllocation(a, ids) {
    exact(a, ['registeredToolName', 'rawResponse', 'responseHash'], [], 'allocation');
    requireValue(a.registeredToolName === registeredTool('utils_generate_ids') && a.responseHash === contentHash(a.rawResponse), 'ReportDraftAllocationMismatch', 'allocation');
    const raw = a.rawResponse, b = object(raw.structuredContent, 'allocation');
    requireValue(raw.isError !== true && same(b.result, ids) && ids.length > 0 && new Set(ids).size === ids.length
        && same(parseMcpBody({ content: raw.content ?? [] }), ids), 'ReportDraftAllocationMismatch', 'ids');
    for (const id of ids) {
        int64(id);
        requireValue(id.length >= 16, 'ReportDraftAllocationMismatch', 'ids');
    }
}
function validateParent(detail, target, source, resources, status = 0) {
    const model = object(detail.Model, 'Model'), list = object(detail.List, 'List');
    for (const [valid, path] of [[model.ID === target.reportId, '/Model/ID'], [list.ListID === target.reportId, '/List/ListID'],
        [list.Type === 32 || list.Type === '32', '/List/Type'], [model.DefKey === source.identity.key, '/Model/DefKey'],
        [model.Name === list.Title, '/Model/Name'], [list.IsItemPerm === true, '/List/IsItemPerm']])
        requireValue(valid, 'ReportDraftParentMismatch', path);
    if (list.Status !== status && list.Status !== String(status))
        throw new FormReportParentStatusError(status, list.Status);
    text(model.Name, 'value');
    const settings = object(JSON.parse(text(model.Settings, 'Settings')), 'Settings');
    requireValue(Array.isArray(settings.Fields) && settings.Fields.length > 0 && typeof settings.SubListID === 'string', 'ReportDraftMappingMismatch', 'Settings');
    const mappings = settings.Fields.map(raw => object(raw, 'mapping'));
    const required = resources.filter(r => FORM_REPORT_RESOURCE_REQUIREMENTS.some(([path]) => path === r.relativePath));
    const keys = new Set();
    for (const m of mappings) {
        const expected = prepareFormReportMapping(m.IsSystem ? { kind: 'System', key: m.Key, label: String(m.Label) }
            : { kind: 'Variable', variableId: String(m.ID), label: String(m.Label), ...(m.PropName ? { childId: String(m.PropName) } : {}) }, source, { resources: required });
        requireValue(!keys.has(String(m.Key)) && Object.entries(expected).every(([key, value]) => same(m[key], value)), 'ReportDraftMappingMismatch', 'Settings/Fields');
        keys.add(String(m.Key));
    }
    requireValue(mappings.some(m => m.Key === 'FormID' && m.ID === 'FormID' && m.IsSystem === true && m.Required === true), 'ReportDraftMappingMismatch', 'Settings/Fields');
    requireValue(Array.isArray(detail.Fields) && detail.Fields.length > 0 && Array.isArray(detail.Layouts) && detail.Layouts.length > 0, 'ReportDraftChildrenRequired', 'children');
    const ids = new Set([target.reportId]), names = new Set();
    for (const f of detail.Fields) {
        object(f, 'field');
        const id = int64(f.FieldID);
        text(f.InternalName, 'value');
        requireValue(f.ListID === target.reportId && !ids.has(id) && !names.has(String(f.InternalName)), 'ReportDraftChildMismatch', 'Fields');
        ids.add(id);
        names.add(String(f.InternalName));
    }
    for (const m of mappings) {
        const matches = detail.Fields.filter(f => f.InternalName === m.Key);
        requireValue(matches.length === 1 && matches[0].DisplayName === m.Label && matches[0].Type === m.L_Type && matches[0].FieldType === { input: 'Text', input_number: 'Decimal', switch: 'Bit', datepicker: 'Datetime', 'identity-picker': 'Text', 'file-upload': 'Text' }[String(m.L_Type)], 'ReportDraftBackingMismatch', 'Fields');
    }
    const title = detail.Fields.filter(f => f.InternalName === 'RequestTitle');
    requireValue(title.length === 1 && title[0].FieldName === 'Title' && title[0].Type === 'input' && title[0].FieldType === 'Text' && title[0].IsSystem === true, 'ReportDraftBackingMismatch', 'Title');
    for (const v of detail.Layouts) {
        object(v, 'layout');
        const id = int64(v.LayoutID);
        requireValue(v.ListID === target.reportId && !ids.has(id) && v.IsItemPerm === false, 'ReportDraftChildMismatch', 'Layouts');
        ids.add(id);
    }
}
export function prepareFormReportDraft(preparation, pub, resources) {
    assertJson(preparation);
    publication(pub);
    const repair = preparation.kind === 'FormReportStatusRepair', original = validateFormReportDraftResources(repair ? validateFormReportStatusRepairResources(resources) : resources), source = fixedFormReportSource(original, preparation.kind === 'FormReportDraftCreate' ? preparation.input.sourceMetadata : preparation.sourceMetadata), schema = realSourceFormReportSchema(original);
    exact(preparation, preparation.kind === 'FormReportDraftCreate' ? ['kind', 'input', 'components', 'allocation'] : repair ? ['kind', 'target', 'baseline', 'baselineRead', 'confirmedSaved'] : ['kind', 'target', 'baseline', 'name', 'baselineRead', 'confirmedCreate'], ['sourceMetadata'], 'preparation');
    requireValue(pub.parameters.appId === formReportSourceAppId(original, preparation.kind === 'FormReportDraftCreate' ? preparation.input.sourceMetadata : preparation.sourceMetadata), 'ReportDraftPublicationMismatch', 'source/AppId');
    let target, parent, domainSidecar;
    if (preparation.kind === 'FormReportDraftCreate') {
        const base = prepareNativeRealSourceFormReport({ kind: 'RealSourceCreate', input: preparation.input }, original);
        target = base.target;
        validateFormReportDraftAllocation(preparation.allocation, [target.reportId, ...preparation.input.fieldIds, ...base.domain.definition.views.map(view => view.LayoutID)]);
        const read = exact(preparation.components, ['applicationId', 'componentType', 'rawResponse'], [], 'components'), raw = read.rawResponse, b = object(parseMcpBody(raw), 'components');
        requireValue(read.applicationId === target.applicationId && read.componentType === 'FormNewReport' && raw.isError !== true && b.Status === 0 && Array.isArray(b.Data), 'ReportDraftComponentsMismatch', 'components');
        for (const entry of b.Data) {
            const c = object(entry, 'component');
            requireValue(c.ID !== target.reportId && String(c.Name).trim().toLowerCase() !== preparation.input.name.trim().toLowerCase(), 'ReportDraftAlreadyExists', 'components');
        }
        parent = structuredClone(base.request.detail);
        parent.List.Status = 0;
        domainSidecar = structuredClone(base.domain);
        domainSidecar.definition.listInfo.Status = 0;
        domainSidecar.diff = [{ path: '/FormReport', after: domainSidecar.definition }];
        parent.Fields.forEach((f, i) => { f.IsFilter = domainSidecar.definition.fields[i].IsFilter; });
        parent.Layouts.forEach((v, i) => { v.Read = domainSidecar.definition.views[i].Read; });
    }
    else {
        requireValue(preparation.kind === 'FormReportDraftRename' || preparation.kind === 'FormReportStatusRepair', 'ReportDraftPreparationMismatch', 'kind');
        target = preparation.target;
        const raw = preparation.baselineRead, b = object(parseMcpBody(raw), 'baselineRead');
        requireValue(raw.isError !== true && b.Status === 0 && same(b.Data, preparation.baseline), 'ReportDraftBaselineReadMismatch', 'baseline');
        exact(target, ['applicationId', 'listSetId', 'reportId'], [], 'target');
        requireValue(target.applicationId === source.identity.applicationId && target.listSetId === source.identity.listSetId, 'ReportDraftSourceMismatch', 'target');
        int64(target.reportId);
        parent = structuredClone(preparation.baseline);
        validateParent(parent, target, source, original);
        if (preparation.kind === 'FormReportStatusRepair') {
            parent.List.Status = typeof preparation.baseline.List.Status === 'string' ? '1' : 1;
            requireValue(same({ ...parent, List: { ...parent.List, Status: preparation.baseline.List.Status } }, preparation.baseline), 'ReportRepairChangeOutsideScope', 'parent');
        }
        else {
            text(preparation.name, 'Name');
            requireValue(preparation.name !== parent.Model.Name, 'ReportDraftRenameUnchanged', 'Name');
            parent.Model.Name = preparation.name;
            parent.List.Title = preparation.name;
            requireValue(same({ ...parent, Model: { ...parent.Model, Name: preparation.baseline.Model.Name }, List: { ...parent.List, Title: preparation.baseline.List.Title } }, preparation.baseline), 'ReportDraftChangeOutsideScope', 'parent');
        }
    }
    const projection = formReportDraftWireProjection(parent, schema, preparation.kind === 'FormReportDraftCreate' ? 'Create' : 'Update');
    validateParent(projection.detail, target, source, original, repair ? 1 : 0);
    const request = { applicationId: target.applicationId, componentType: 'FormNewReport', deleteMissing: false, detail: projection.detail };
    return deepFreeze({ kind: 'NativeFormReportDraftCandidate', operation: preparation.kind === 'FormReportDraftCreate' ? 'Create' : 'Update', target: structuredClone(target), source,
        request, ...(domainSidecar ? { domainSidecar } : {}), wireOmissions: projection.omissions, requestHash: contentHash(request), saveSemantics: 'CompletedFormReportSaveAndPreservedRequest', nativeSubmit: true, saveContractHash: repair ? formReportStatusRepairContractHash : formReportDraftContractHash });
}
export function formReportDraftExecutionArguments(value) {
    const input = checkedFormReportExecutionInput(value), scopes = normalizedScopes(input.allowedScopes);
    const repair = input.preparation.kind === 'FormReportStatusRepair';
    checkedResourceReleaseLock(input.resourceRelease);
    for (const [path] of repair ? FORM_REPORT_STATUS_REPAIR_REQUIREMENTS : FORM_REPORT_DRAFT_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    requireValue(input.nativeFactsHash === realSourceFormReportFactsHash
        && input.formReportDraftContractHash === (repair ? formReportStatusRepairContractHash : formReportDraftContractHash), 'ReportDraftReleaseMismatch', 'release');
    const rebuilt = prepareFormReportDraft(input.preparation, input.publication, input.resources);
    const { kind: _kind, workspaceId: _workspace, appId: _app, ...target } = input.target;
    requireValue(same(rebuilt, input.definition) && same(rebuilt.target, target), 'ReportDraftCandidateMismatch', 'candidate');
    return json(rebuilt.request);
}
export function formReportDraftSaveResponse(input, requestHash, rawResponse) {
    formReportDraftExecutionArguments(input);
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'FormReportDraftSaveNotConfirmed', paths: [], source: 'Transport', disposition: 'manual' } };
    try {
        const raw = rawResponse, b = object(parseMcpBody(raw), 'response');
        if (typeof b.Status === 'number' || typeof b.Status === 'string')
            result.actualStatus = b.Status;
        exact(b, ['Status'], ['Data', 'Message', 'TotalCount', 'Receipt', 'PartialReceipts'], 'response');
        if (raw.isError !== true && b.Status === 0 && (b.Data === undefined || b.Data === true) && b.Receipt === undefined
            && (b.PartialReceipts === undefined || Array.isArray(b.PartialReceipts) && b.PartialReceipts.length === 0)) {
            result.status = 'Succeeded';
            delete result.error;
            const t = input.target;
            result.receipt = { kind: 'FormReportSaveAcknowledgement', source: 'CompletedFormReportSaveAndPreservedRequest', applicationId: t.applicationId, listSetId: t.listSetId,
                appId: t.appId, workspaceId: t.workspaceId, reportId: t.reportId, listType: 32, requestHash: sha256(requestHash), responseHash: contentHash(rawResponse), saveContractHash: input.formReportDraftContractHash };
        }
    }
    catch { /* Malformed or uncertain transport remains Unknown; no replay or inferred NoWrite. */ }
    const formReportDraftResponse = { kind: 'FormReportDraftSaveResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
    return { result, formReportDraftResponse };
}
export function validateFormReportDraftResult(input, requestHash, result) {
    formReportDraftExecutionArguments(input);
    const r = result.receipt, t = input.target;
    requireValue(result.partialReceipts.length === 0 && (!r || r.kind === 'FormReportSaveAcknowledgement'), 'ReportDraftReceiptMismatch', 'receipt');
    if (r?.kind === 'FormReportSaveAcknowledgement')
        requireValue(r.source === 'CompletedFormReportSaveAndPreservedRequest' && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.reportId === t.reportId
            && r.appId === t.appId && r.workspaceId === t.workspaceId && r.listType === 32 && r.requestHash === requestHash && r.saveContractHash === input.formReportDraftContractHash, 'ReportDraftReceiptMismatch', 'receipt');
    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && r?.kind === 'FormReportSaveAcknowledgement', 'ReportDraftReceiptRequired', 'result');
}
export function validateFormReportDraftResponse(input, requestHash, result, response) {
    requireValue(response, 'ReportDraftResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = formReportDraftSaveResponse(input, requestHash, response.rawResponse);
    requireValue(same(result, rebuilt.result) && same(response, rebuilt.formReportDraftResponse), 'ReportDraftResponseMismatch', 'response');
    validateFormReportDraftResult(input, requestHash, result);
}
export function validateFormReportDraftParent(input, own) {
    if (input.operation === 'Create')
        return;
    if (input.preparation.kind === 'FormReportStatusRepair') {
        const p = input.preparation.confirmedSaved;
        exact(p, ['stepKey', 'attempt', 'requestHash'], [], 'parent');
        text(p.stepKey, 'value');
        sha256(p.requestHash);
        requireValue(Number.isInteger(p.attempt) && p.attempt > 0 && own && own.definition.operation === 'Update' && own.definition.objectKind === 'FormReport'
            && own.definition.stepKey === p.stepKey && own.attempt === p.attempt && own.requestHash === p.requestHash && same(own.definition.target, input.target)
            && same(own.confirmedIds, [input.target.reportId]), 'ReportRepairOwnSavedRequired', 'parent');
        const prior = own.sourceSchema;
        requireValue(prior.kind === 'NativeFormReportDraftCandidate' && prior.saveContractHash === formReportDraftContractHash && same(prior.request.detail, input.preparation.baseline), 'ReportRepairOwnBaselineMismatch', 'baseline');
        return;
    }
    requireValue(input.preparation.kind === 'FormReportDraftRename', 'ReportDraftOwnCreateRequired', 'preparation');
    const p = input.preparation.confirmedCreate;
    exact(p, ['stepKey', 'attempt', 'requestHash'], [], 'parent');
    text(p.stepKey, 'value');
    sha256(p.requestHash);
    requireValue(Number.isInteger(p.attempt) && p.attempt > 0, 'ReportDraftOwnCreateRequired', 'attempt');
    requireValue(own && own.definition.operation === 'Create' && own.definition.objectKind === 'FormReport' && own.definition.stepKey === p.stepKey && own.attempt === p.attempt && own.requestHash === p.requestHash
        && same(own.definition.target, input.target) && same(own.confirmedIds, [input.target.reportId]) && object(own.sourceSchema, 'sourceSchema').kind === 'NativeFormReportDraftCandidate', 'ReportDraftOwnCreateRequired', 'parent');
    const prior = own.sourceSchema, b = input.preparation.baseline;
    for (const key of ['ID', 'DefKey', 'Name'])
        requireValue(same(b.Model[key], prior.request.detail.Model[key]), 'ReportDraftOwnBaselineMismatch', 'Model/' + key);
    requireValue(same(b.Fields.map(f => f.FieldID), prior.request.detail.Fields.map(f => f.FieldID)) && same(b.Layouts.map(v => v.LayoutID), prior.request.detail.Layouts.map(v => v.LayoutID)), 'ReportDraftOwnBaselineMismatch', 'children');
    requireValue(same(JSON.parse(text(b.Model.Settings, 'Settings')), JSON.parse(text(prior.request.detail.Model.Settings, 'Settings'))), 'ReportDraftOwnBaselineMismatch', 'Settings');
}
/** The additive Type32 Status-repair resources may accompany their own original draft snapshot. */
export function permitsFormReportStatusRepairSnapshots(left, right, leftRelease, rightRelease) {
    const a = left, b = right;
    if (!isNativeFormReportDraftInput(a) || !isNativeFormReportDraftInput(b))
        return false;
    const repair = a.preparation.kind === 'FormReportStatusRepair' ? a : b.preparation.kind === 'FormReportStatusRepair' ? b : undefined;
    const original = repair === a ? b : a;
    if (!repair || original.preparation.kind === 'FormReportStatusRepair' || !same(a.target, b.target))
        return false;
    formReportDraftExecutionArguments(a);
    formReportDraftExecutionArguments(b);
    return same(leftRelease, a.resourceRelease) && same(rightRelease, b.resourceRelease);
}
