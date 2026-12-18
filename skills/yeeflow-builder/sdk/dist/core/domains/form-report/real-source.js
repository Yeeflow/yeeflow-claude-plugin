import native from '../../../contracts/native-form-report.generated.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256 } from '../../../contracts/values.js';
import { contentDigest } from '../../content-digest.js';
import { FORM_REPORT_RESOURCE_REQUIREMENTS, prepareFormReport, prepareLocalFormReportUpdate, validateFormReportResources, validateFormReportSource } from './form-report.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
deepFreeze(native.contract);
export const REAL_SOURCE_FORM_REPORT_REQUIREMENTS = FORM_REPORT_RESOURCE_REQUIREMENTS;
/** Project legacy MCP metadata to the workflow variable contract without mutating the response. */
export function projectReportVariables(raw) {
    const variables = structuredClone(object(raw, 'Variables'));
    if (!Object.hasOwn(variables, 'tempVars'))
        variables.tempVars = [];
    if (Array.isArray(variables.basic))
        for (const item of variables.basic) {
            const field = object(item, 'Variables/basic');
            if (field.type === 'lookup' && field.value && typeof field.value === 'object' && !Array.isArray(field.value)) {
                const value = object(field.value, 'Variables/basic/value');
                if (typeof value.AppID === 'string' && /^[1-9]\d*$/.test(value.AppID) && Number.isSafeInteger(Number(value.AppID)))
                    value.AppID = Number(value.AppID);
            }
        }
    return variables;
}
export function validateRealSourceFormReportResources(resources) {
    validateFormReportResources(resources);
}
function mcpBody(value, path) {
    const raw = object(value, path);
    const b = object(raw.structuredContent, path + '/structuredContent');
    requireValue(!raw.isError && Array.isArray(raw.content) && raw.content.length === 1, 'ReportMetadataUnavailable', path);
    const block = object(raw.content[0], path + '/content');
    requireValue(block.type === 'text' && typeof block.text === 'string' && same(JSON.parse(block.text), b), 'ReportMetadataRepresentationMismatch', path);
    return b;
}
/** Both MCP representations must agree; derive the namespace from the actual saved source. */
export function formReportSourceAppId(resources, metadata) {
    validateRealSourceFormReportResources(resources);
    const b = mcpBody(metadata, 'sourceMetadata');
    requireValue(Number.isInteger(b.AppId) && Number(b.AppId) > 0 && Number(b.AppId) <= 999, 'ReportRealSourceBindingMismatch', 'AppId');
    return b.AppId;
}
export function fixedFormReportSource(resources, metadata) {
    validateRealSourceFormReportResources(resources);
    const b = mcpBody(metadata, 'sourceMetadata');
    requireValue(Number.isInteger(b.AppId) && Number(b.AppId) > 0 && b.WorkflowType === 2 && typeof b.Published === 'boolean' && Array.isArray(b.Forms), 'ReportRealSourceBindingMismatch', 'metadata');
    requireValue(b.Published, 'FormReportSourceUnpublished', 'metadata.Published');
    const forms = b.Forms.map(raw => { const f = object(raw, 'Forms'); return { id: f.Id, name: f.Name, type: f.Type }; });
    const variables = projectReportVariables(b.Variables);
    const source = { kind: 'ApprovalReportSource', identity: { applicationId: b.ListSetId, listSetId: b.ListSetId, workflowId: b.ProcessModelId, key: b.Key, workflowType: 2 }, proof: 'McpSavedApprovalMetadata',
        schemaHash: sha256(contentDigest(canonicalJson({ variables, forms }))), variables, forms };
    validateFormReportSource(source, { applicationId: source.identity.applicationId, listSetId: source.identity.listSetId }, resources);
    return deepFreeze(source);
}
export function realSourceFormReportSchema(resources) {
    validateRealSourceFormReportResources(resources);
    return native.contract.Schema;
}
/** Reconstruct against the approved MCP source and verified resource snapshot. */
export function prepareRealSourceFormReport(preparation, resources) {
    assertJson(preparation);
    exact(preparation, ['kind', 'input'], [], 'preparation');
    requireValue(['RealSourceCreate', 'RealSourceUpdate'].includes(preparation.kind), 'ReportRealPreparationMismatch', 'preparation');
    object(preparation.input, 'input');
    if (preparation.kind === 'RealSourceUpdate')
        object(preparation.input.createInput, 'createInput');
    const createInput = preparation.kind === 'RealSourceCreate' ? preparation.input : preparation.input.createInput;
    exact(createInput, ['target', 'name', 'description', 'selections', 'subListId', 'fieldIds', 'viewId', 'sourceMetadata'], ['filters', 'views'], 'createInput');
    object(createInput.target, 'target');
    const source = fixedFormReportSource(resources, createInput.sourceMetadata), fixedResources = [...resources];
    requireValue(createInput.target.applicationId === source.identity.applicationId && createInput.target.listSetId === source.identity.listSetId && createInput.target.reportId !== source.identity.applicationId, 'ReportRealSourceBindingMismatch', 'target');
    const { sourceMetadata: _metadata, ...intent } = createInput;
    const created = prepareFormReport({ ...intent, source, resources: fixedResources });
    if (preparation.kind === 'RealSourceCreate') {
        const { baseline: _baseline, ...result } = created;
        return deepFreeze(result);
    }
    exact(preparation.input, ['createInput', 'baseline', 'edits'], [], 'update');
    return prepareLocalFormReportUpdate({ target: createInput.target, source,
        baseline: { definition: created.definition, sourceIdentity: source.identity, sourceSchemaHash: source.schemaHash, proof: 'LocalPreparedParent' },
        edits: preparation.input.edits, resources: fixedResources });
}
