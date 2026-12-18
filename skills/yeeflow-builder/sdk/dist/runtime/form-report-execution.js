import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { isNativeHost } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { allocateReportBackingField, formReportBackingRules, prepareFormReportMapping, reportStorageType, validateCompleteFormReportSettings, buildFormReportListView, checkedFormReportExecutionInput, validateOfflineFormReportCandidate, prepareFormReportUpdate, prepareRealSourceFormReport, realSourceFormReportSchema } from '../core/index.js';
import { decodeFormReportCarrier, encodeFormReportCarrier } from '../adapters/index.js';
import pins from '../contracts/native-form-report.generated.js';
import { contentHash } from './content-hash.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { FORM_REPORT_RESOURCE_REQUIREMENTS } from '../core/index.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export const FORM_REPORT_EXECUTION_BINDING = 'codex-local-form-report-t22-v1';
export const formReportSaveToolHash = sha256(pins.tools.appbuilder_component_save.declarationHash);
export const formReportNativeFactsHash = contentHash(pins.contract);
/** Revalidate and encode a narrow domain Update onto the complete original native parent.
 * Unchanged C#-only field attributes remain in the domain snapshot; no full-root conversion or inference of IsFilter/Read occurs. */
export function encodeFormReportUpdate(prepared, baseline, schema) {
    validateOfflineFormReportCandidate(prepared);
    return encodeValidatedUpdate(prepared, baseline, schema);
}
/** Separate real-source API reruns the complete domain preparation before applying finite native edits. */
export function encodeRealSourceFormReportUpdate(preparation, resources) {
    requireValue(preparation.kind === 'RealSourceUpdate', 'ReportRealUpdateRequired', 'preparation');
    return encodeValidatedUpdate(prepareRealSourceFormReport(preparation, resources), preparation.input.baseline, realSourceFormReportSchema(resources));
}
export function projectFormReportBackingField(listId, field) {
    return { ListID: listId, FieldID: field.FieldID, FieldName: field.FieldName, FieldType: field.FieldType, FieldIndex: field.FieldIndex,
        DisplayName: field.DisplayName, InternalName: field.InternalName, Type: field.Type, Status: field.Status, IsSystem: field.IsSystem,
        IsUnique: field.IsUnique, Rules: canonicalJson(field.Rules) };
}
function encodeValidatedUpdate(prepared, baseline, schema) {
    requireValue(prepared.operation === 'Update' && prepared.baseline, 'ReportUpdateBaselineRequired', 'prepared');
    const d = decodeFormReportCarrier(baseline, schema), prior = prepared.baseline.definition;
    object(prior, 'baseline/definition');
    object(prior.formreport, 'baseline/formreport');
    object(prior.listInfo, 'baseline/listInfo');
    requireValue(Array.isArray(prepared.diff) && Array.isArray(prior.fields) && Array.isArray(prior.views), 'ReportUpdateBaselineRequired', 'baseline/diff/children');
    requireValue(canonicalJson(d.Model) === canonicalJson(prior.formreport) && d.List.ListID === prior.listInfo.ListID
        && d.List.Title === prior.listInfo.Title && d.List.Description === prior.listInfo.Description, 'ReportNativeBaselineMismatch', 'Model/List');
    requireValue(d.Fields.length === prior.fields.length, 'ReportNativeChildMismatch', 'Fields');
    const appendsFields = prepared.definition.fields.length > prior.fields.length;
    for (const original of prior.fields) {
        const matches = d.Fields.filter(f => f.FieldID === original.FieldID);
        requireValue(matches.length === 1, 'ReportNativeChildMismatch', 'Fields/FieldID');
        const field = matches[0];
        for (const key of ['FieldName', 'FieldType', 'InternalName', 'Type', 'DisplayName'])
            requireValue(field[key] === original[key], 'ReportNativeBaselineMismatch', 'Fields/' + original.FieldID + '/' + key);
        if (appendsFields)
            requireValue(field.FieldIndex === original.FieldIndex, 'ReportNativeBaselineMismatch', 'Fields/' + original.FieldID + '/FieldIndex');
        requireValue(canonicalJson(JSON.parse(text(field.Rules, 'Fields/Rules'))) === canonicalJson(original.Rules), 'ReportNativeBaselineMismatch', 'Fields/Rules');
    }
    for (const original of prior.views) {
        const matches = d.Layouts.filter(v => v.LayoutID === original.LayoutID);
        requireValue(matches.length === 1 && matches[0].Type === original.Type && matches[0].Title === original.Title, 'ReportNativeBaselineMismatch', 'Layouts/' + original.LayoutID);
    }
    let settingsChanged = false;
    for (const diff of prepared.diff) {
        object(diff, 'diff');
        text(diff.path, 'diff/path');
        if (diff.path === '/formreport/Settings') {
            settingsChanged = true;
            continue;
        }
        const property = /^\/fields\/(\d+)\/(Rules|Type)$/.exec(diff.path);
        if (property) {
            const original = prior.fields[Number(property[1])], field = d.Fields.find(f => f.FieldID === original.FieldID);
            requireValue(field, 'ReportNativeChildMismatch', diff.path);
            if (property[2] === 'Rules')
                field.Rules = canonicalJson(diff.after);
            else
                field.Type = text(diff.after, diff.path);
            continue;
        }
        if (/^\/formreport\/Settings\/Fields\/\d+$/.test(diff.path)) {
            settingsChanged = true;
            continue;
        }
        const appendedField = /^\/fields\/(\d+)$/.exec(diff.path);
        if (appendedField) {
            const index = Number(appendedField[1]), field = prepared.definition.fields[index];
            requireValue(field && index === d.Fields.length && !d.Layouts.some(layout => layout.LayoutID === field.FieldID), 'ReportNativeChildMismatch', diff.path);
            d.Fields.push(projectFormReportBackingField(prior.listInfo.ListID, field));
            continue;
        }
        const model = /^\/formreport\/(Name|Description)$/.exec(diff.path), list = /^\/listInfo\/(Title|Description)$/.exec(diff.path);
        const field = /^\/fields\/(\d+)\/DisplayName$/.exec(diff.path), view = /^\/views\/(\d+)\/Title$/.exec(diff.path);
        const label = /^\/formreport\/Settings\/Fields\/(\d+)\/Label$/.exec(diff.path);
        if (model?.[1] === 'Description' || list?.[1] === 'Description')
            requireValue(typeof diff.after === 'string', 'InvalidString', 'diff/after');
        else
            text(diff.after, 'diff/after');
        let carrier, key;
        if (label) {
            settingsChanged = true;
            continue;
        }
        if (model) {
            carrier = d.Model;
            key = model[1];
        }
        else if (list) {
            carrier = d.List;
            key = list[1];
        }
        else if (field || view) {
            const index = Number((field ?? view)[1]), originals = field ? prior.fields : prior.views;
            const original = object(originals[index], 'baseline/child');
            const idKey = field ? 'FieldID' : 'LayoutID', entries = field ? d.Fields : d.Layouts;
            const matches = entries.filter(v => v[idKey] === original[idKey]);
            requireValue(matches.length === 1, 'ReportNativeChildMismatch', diff.path);
            carrier = matches[0];
            key = field ? 'DisplayName' : 'Title';
        }
        else {
            requireValue(false, 'ReportNativeEditNotExpressible', diff.path);
        }
        requireValue(canonicalJson(carrier[key]) === canonicalJson(diff.before), 'ReportNativeBaselineMismatch', diff.path);
        carrier[key] = diff.after;
    }
    if (settingsChanged)
        d.Model.Settings = prepared.definition.formreport.Settings;
    // Representation is checked again after the finite edits. Unknown native extensions never get dropped to pass.
    return encodeFormReportCarrier(d, schema);
}
export function prepareNativeFormReportUpdate(prepared, baseline) {
    return packageFormReportUpdate(prepared.target, baseline, encodeFormReportUpdate(prepared, baseline, pins.contract.Schema));
}
export function prepareScopedFormReportUpdate(input, baseline) {
    requireValue(input.source.proof === 'McpSavedApprovalMetadata', 'ReportRealSourceBindingMismatch', 'source');
    const prepared = prepareFormReportUpdate(input);
    const detail = encodeValidatedUpdate(prepared, baseline, pins.contract.Schema);
    return { prepared, candidate: packageFormReportUpdate(prepared.target, baseline, detail) };
}
export function prepareScopedFormReportListView(target, baseline, input, layoutId, resources) {
    const batch = prepareScopedFormReportViews(target, baseline, [input], [layoutId], resources);
    return { prepared: batch.prepared[0], candidate: batch.candidate };
}
export function prepareScopedFormReportViews(target, baseline, inputs, layoutIds, resources) {
    requireValue(inputs.length > 0 && inputs.length === layoutIds.length, 'ReportLayoutAllocationMismatch', 'layouts');
    const report = { ...baseline, Layouts: [...baseline.Layouts] };
    const prepared = inputs.map((input, index) => {
        const view = buildFormReportListView(report, input, layoutIds[index], resources);
        report.Layouts.push({ ListID: target.reportId, LayoutID: view.LayoutID, Type: view.Type, Title: view.Title,
            LayoutView: JSON.stringify(view.LayoutView), Ext1: JSON.stringify(view.Ext1), IsDefault: false, IsItemPerm: false });
        return view;
    });
    const detail = encodeFormReportCarrier(report, pins.contract.Schema);
    return { prepared, candidate: packageFormReportUpdate(target, baseline, detail) };
}
function appendColumnMappings(report, selections, context) {
    const { source, resources, fieldIds } = context;
    requireValue(source.proof === 'McpSavedApprovalMetadata' && source.identity.key === report.Model.DefKey
        && selections.length === fieldIds.length, 'ReportRealSourceBindingMismatch', 'appendMappings');
    const settings = JSON.parse(report.Model.Settings);
    const paths = [];
    // Only adapt known MCP readback defaults on the parsed baseline. New mappings
    // and all non-null metadata still go through the complete authoring schema.
    if (settings.Filters === null) {
        delete settings.Filters;
        paths.push('/Model/Settings/Filters');
    }
    for (const [index, field] of settings.Fields.entries()) {
        const path = '/Model/Settings/Fields/' + index;
        requireValue(field && typeof field === 'object' && !Array.isArray(field), 'ReportSettingsInvalid', path);
        if (field.Attr === null) {
            delete field.Attr;
            paths.push(path + '/Attr');
        }
        if (!Object.hasOwn(field, 'Error')) {
            field.Error = {};
            paths.push(path + '/Error');
        }
        requireValue(typeof field.Label === 'string', 'ReportSettingsInvalid', path + '/Label');
    }
    for (const [i, selection] of selections.entries()) {
        const entry = prepareFormReportMapping(selection, source, { resources });
        requireValue(entry.Key !== 'RequestTitle' && (!entry.PropName || settings.SubListID === 'vlist_' + entry.ID), 'ReportMappingOutsideScope', 'appendMappings');
        requireValue(!settings.Fields.some(old => old.Key === entry.Key || old.Label.toLowerCase() === entry.Label.toLowerCase())
            && !report.Fields.some(old => old.InternalName === entry.Key || text(old.DisplayName, 'DisplayName').toLowerCase() === entry.Label.toLowerCase()), 'DuplicateReportMapping', 'appendMappings');
        const field = allocateReportBackingField(() => fieldIds[i], { internalName: entry.Key, displayName: entry.Label,
            type: entry.L_Type, fieldType: reportStorageType(entry.L_Type, false), rules: formReportBackingRules(entry, entry.L_Type) }, report.Fields);
        paths.push('/Model/Settings/Fields/' + settings.Fields.length, '/Fields/' + report.Fields.length);
        settings.Fields.push(entry);
        report.Fields.push(projectFormReportBackingField(report.Model.ID, field));
    }
    const validation = validateCompleteFormReportSettings(settings, resources);
    requireValue(validation.valid, 'ReportSettingsInvalid', '/Model/Settings' + (validation.issues[0]?.path ?? ''));
    report.Model.Settings = JSON.stringify(settings);
    return paths;
}
/** Add approved source mappings and their visible columns in the same parent update. */
export function prepareScopedFormReportViewColumns(target, baseline, input, resources, context) {
    exact(input, ['viewId', 'columnFieldIds'], ['title', 'appendMappings', 'restoreImplicit'], 'updateListView');
    requireValue(Array.isArray(input.columnFieldIds), 'ReportViewColumnsInvalid', 'columnFieldIds');
    const index = baseline.Layouts.findIndex(view => view.LayoutID === input.viewId);
    requireValue(index >= 0 && baseline.Layouts.filter(view => view.LayoutID === input.viewId).length === 1, 'ReportViewMissing', 'viewId');
    const view = baseline.Layouts[index];
    requireValue(Number(view.Type) === 0, 'ReportViewTypeInvalid', 'viewId');
    const original = object(JSON.parse(text(view.LayoutView, 'Layouts/LayoutView')), 'Layouts/LayoutView');
    const report = structuredClone(baseline);
    const changedPaths = ['/Layouts/' + index + '/LayoutView/layout'];
    const columnFieldIds = [...input.columnFieldIds];
    if (input.restoreImplicit !== undefined) {
        requireValue(input.restoreImplicit === true && !columnFieldIds.length && input.appendMappings === undefined
            && input.title === undefined && Array.isArray(original.layout), 'ReportImplicitRestoreInvalid', 'restoreImplicit');
        delete original.layout;
    }
    else {
        if (input.appendMappings !== undefined) {
            requireValue(context && Array.isArray(input.appendMappings) && input.appendMappings.length > 0, 'ReportMappingsInvalid', 'appendMappings');
            changedPaths.push(...appendColumnMappings(report, input.appendMappings, context));
            columnFieldIds.push(...context.fieldIds);
        }
        const built = buildFormReportListView(report, { title: '__column_validation__', columnFieldIds }, '9223372036854775807', resources);
        const existing = Array.isArray(original.layout) ? original.layout.map(c => object(c, 'column')) : [];
        const layout = object(built.LayoutView, 'LayoutView');
        original.layout = layout.layout.map((column, i) => {
            const fresh = object(column, 'column');
            const prior = existing.find(c => c.FieldID === fresh.FieldID);
            return prior ? { ...prior, Order: i + 1 } : fresh;
        });
    }
    const layouts = report.Layouts;
    const title = input.title === undefined ? undefined : text(input.title, 'title').trim();
    if (title !== undefined)
        requireValue(title && !layouts.some((other, i) => i !== index
            && String(other.Title ?? '').trim().toLowerCase() === title.toLowerCase()), 'ReportViewTitleInvalid', 'title');
    layouts[index] = { ...view, ...(title !== undefined ? { Title: title } : {}), LayoutView: JSON.stringify(original) };
    if (title !== undefined)
        changedPaths.push('/Layouts/' + index + '/Title');
    const detail = encodeFormReportCarrier(report, pins.contract.Schema);
    return { changedPaths, prepared: { viewId: input.viewId, columnFieldIds }, candidate: packageFormReportUpdate(target, baseline, detail) };
}
function packageFormReportUpdate(target, baseline, detail) {
    const request = { applicationId: target.applicationId, componentType: 'FormNewReport', deleteMissing: false, detail };
    return deepFreeze({ kind: 'NativeFormReportUpdateCandidate', operation: 'Update', target: structuredClone(target), baseline: structuredClone(baseline),
        request, requestHash: contentHash(request), saveSemantics: 'Unconfirmed', formalIdentity: null, nativeSubmit: false });
}
export function formReportExecutionArguments(value) {
    const input = checkedFormReportExecutionInput(value), pub = input.publication;
    assertResourceReleaseIdentity(input.resourceRelease);
    exact(pub, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion', 'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    exact(pub.parameters, ['appId'], [], 'parameters');
    text(pub.pluginVersion, 'pluginVersion');
    sha256(pub.manifestHash);
    sha256(pub.configurationHash);
    requireValue(pub.kind === 'AppPluginPublication' && pub.formatVersion === '1.0' && isNativeHost(pub.host) && pub.environment === 'uat'
        && pub.endpoint === pins.endpoint && pub.sdkVersion === '0.1.0' && pub.protocolVersion === '1.0'
        && input.nativeFactsHash === formReportNativeFactsHash, 'ReportExecutionPublicationMismatch', 'publication/release/facts');
    const scopes = normalizedScopes(input.allowedScopes);
    for (const [path] of FORM_REPORT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, scopes), 'ResourceScopeDenied', path);
    const rebuilt = prepareNativeFormReportUpdate(input.preparation, input.definition.baseline);
    requireValue(same(rebuilt, input.definition), 'ReportNativeCandidateMismatch', 'definition');
    return rebuilt.request;
}
/** Explicit local observation, always Unknown: no Boolean/Task/List response confirms this parent. */
export function formReportSimulationResponse(rawResponse) {
    assertJson(rawResponse);
    const b = object(rawResponse, 'response');
    const result = { status: 'Unknown', partialReceipts: [], error: { code: 'FormReportIdentityReceiptUnconfirmed', paths: [], source: 'Transport', disposition: 'manual' },
        ...(typeof b.Status === 'number' || typeof b.Status === 'string' ? { actualStatus: b.Status } : {}) };
    return deepFreeze({ result, formReportResponse: { kind: 'FormReportSimulationResponse', rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
export function validateFormReportResult(result) {
    requireValue(result.status !== 'Succeeded' && result.receipt === undefined && result.partialReceipts.length === 0, 'FormReportIdentityReceiptUnconfirmed', 'result');
}
export function validateFormReportSimulationResponse(result, response) {
    requireValue(response, 'ReportSimulationResponseRequired', 'response');
    exact(response, ['kind', 'rawResponse', 'responseHash'], [], 'response');
    const rebuilt = formReportSimulationResponse(response.rawResponse);
    requireValue(same(rebuilt.result, result) && same(rebuilt.formReportResponse, response), 'ReportSimulationResponseMismatch', 'response');
}
