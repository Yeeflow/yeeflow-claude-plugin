import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { checkBusinessComponentScope } from '../contracts/scoped-business-components.js';
import { assertJson, canonicalJson, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { validateReflectionCarrierShape } from './native-carrier.js';
import { parseMcpBody } from './uat-list-view.js';
const nativeTypes = { Knowledge: 'AppKnowledgeInfo', CustomService: 'AppCustomServiceInfo', AIAgent: 'AppAgentInfo', Copilot: 'AppAgentInfo' };
const knownProperties = {
    Knowledge: ['ID', 'Name', 'Description', 'IconUrl', 'Attr', 'Status', 'Datas'],
    CustomService: ['ID', 'Name', 'Description', 'ImplType', 'Status', 'DraftCode', 'DraftConfig', 'ExtData', 'IsPublished', 'Publisher', 'PublishDate'],
};
const equals = (before, after) => canonicalJson(before) === canonicalJson(after);
/** The ID tool can return a bare text array and a structured result wrapper in one response. */
export function decodeBusinessIdAllocation(response, count) {
    const unwrap = (body) => Array.isArray(body) ? body : exact(body, ['result'], [], 'allocation').result;
    const { structuredContent, content, ...transport } = response;
    const hasText = content?.some(block => block.type === 'text');
    const structured = structuredContent === undefined ? undefined : unwrap(parseMcpBody({ ...transport, structuredContent }));
    const values = hasText || structuredContent === undefined ? unwrap(parseMcpBody({ ...transport, ...(content ? { content } : {}) })) : structured;
    requireValue(Array.isArray(values) && values.length === count, 'BusinessComponentAllocationMismatch', 'allocationResponse');
    if (hasText && structuredContent !== undefined) {
        requireValue(Array.isArray(structured) && equals(values, structured), 'ConflictingMcpContent', 'allocationResponse');
    }
    const ids = values.map((value, index) => int64(value, `allocationResponse[${index}]`));
    requireValue(new Set(ids).size === ids.length, 'BusinessComponentAllocationMismatch', 'allocationResponse');
    return ids;
}
function readBody(response, path) {
    requireValue(response.isError !== true, 'McpIsError', 'isError');
    try {
        return object(parseMcpBody(response), path);
    }
    catch {
        requireValue(false, 'BusinessComponentReadMalformed', path);
    }
}
export function readBusinessComponentContract(response, kind) {
    const contract = readBody(response, 'contract');
    requireValue(contract.Type === kind && contract.PayloadType === nativeTypes[kind] && contract.PayloadProperty === 'detail', 'BusinessComponentContractMismatch', 'contract');
    const schema = object(contract.Schema, 'contract.Schema');
    requireValue(schema.Type === 'object', 'BusinessComponentContractMismatch', 'contract.Schema');
    assertJson(schema);
    return schema;
}
export function readBusinessComponentDetail(scope, kind, resourceId, read) {
    checkBusinessComponentScope(scope);
    int64(resourceId);
    const args = object(read.arguments, 'get arguments');
    requireValue(args.applicationId === scope.applicationId && args.componentType === kind && args.componentId === resourceId, 'BusinessComponentBaselineScopeMismatch', 'baseline');
    const result = readBody(read.response, 'baseline');
    const detail = object(result.Data, 'component.Data');
    requireValue(result.Status === 0 && detail.ID === resourceId
        && (detail.AppID === undefined || detail.AppID === scope.appId) && (detail.ListSetID === undefined || detail.ListSetID === scope.listSetId)
        && (detail.AppId === undefined || detail.AppId === scope.appId) && (detail.ListSetId === undefined || detail.ListSetId === scope.listSetId), 'BusinessComponentBaselineIdentityMismatch', 'baseline');
    if (kind === 'AIAgent' || kind === 'Copilot') {
        const types = kind === 'AIAgent' ? ['Agent', 0, '0'] : ['Copilot', 1, '1'];
        requireValue(types.includes(detail.Type), 'BusinessComponentBaselineKindMismatch', 'baseline');
    }
    assertJson(detail);
    assertAkAgentSecretFree(detail);
    return structuredClone(detail);
}
export function readBusinessComponentSummaries(scope, response) {
    const result = readBody(response, 'components');
    requireValue(result.Status === 0 && Array.isArray(result.Data), 'BusinessComponentListMalformed', 'components');
    const items = result.Data.map(value => {
        const item = object(value, 'component');
        requireValue((item.AppID === undefined || item.AppID === scope.appId) && (item.ListSetID === undefined || item.ListSetID === scope.listSetId), 'BusinessComponentScopeMismatch', 'component');
        const summary = { id: int64(item.ID), name: text(item.Name ?? item.Title, 'component.Name') };
        assertAkAgentSecretFree(summary);
        return summary;
    });
    requireValue(new Set(items.map(item => item.id)).size === items.length, 'BusinessComponentListMalformed', 'components');
    return items;
}
export function readBusinessCopilotDeployments(scope, response, sourceCopilotId) {
    const result = readBody(response, 'deployments');
    requireValue(typeof result.IsComplete === 'boolean' && Array.isArray(result.Items), 'BusinessDeploymentListMalformed', 'deployments');
    const items = result.Items.map(value => {
        const item = object(value, 'deployment');
        const source = int64(item.SourceCopilotId);
        requireValue((sourceCopilotId === undefined || source === sourceCopilotId) && item.TargetApplicationId === scope.applicationId
            && (item.Status === 'Disabled' || item.Status === 'Enabled'), 'BusinessDeploymentListIdentityMismatch', 'deployment');
        return { id: int64(item.Id), sourceCopilotId: source, targetApplicationId: scope.applicationId, status: item.Status };
    });
    requireValue(new Set(items.map(item => item.id)).size === items.length, 'BusinessDeploymentListMalformed', 'deployments');
    return { items, isComplete: result.IsComplete };
}
function validateDetail(detail, schema, kind) {
    assertAkAgentSecretFree(detail);
    requireValue(Object.keys(detail).every(key => knownProperties[kind].includes(key)), 'BusinessComponentBaselineExtensionNotExpressible', 'detail');
    const projection = Object.fromEntries(Object.entries(detail).filter(([key, value]) => value !== null && !(key === 'Publisher' && value === '0')));
    if (kind === 'Knowledge') {
        requireValue(Array.isArray(detail.Datas), 'KnowledgeSourcesMissing', 'detail.Datas');
        requireValue(['Disabled', 'Enabled', 0, 1, '0', '1'].includes(detail.Status), 'KnowledgeStatusInvalid', 'detail.Status');
        projection.Status = ['Disabled', 0, '0'].includes(detail.Status) ? 'Disabled' : 'Enabled';
    }
    validateReflectionCarrierShape(projection, schema, '', kind);
}
function parseJsonString(value, path) {
    requireValue(typeof value === 'string', 'BusinessComponentJsonCarrierInvalid', path);
    let parsed;
    try {
        parsed = JSON.parse(value);
    }
    catch {
        requireValue(false, 'BusinessComponentJsonCarrierInvalid', path);
    }
    assertJson(parsed);
    return parsed;
}
export function decodeKnowledgeDetail(detail, schema) {
    if (Array.isArray(detail.Datas))
        detail = { ...detail, Datas: detail.Datas.map(raw => {
                const source = object(raw, 'Datas');
                return typeof source.Type === 'string' && /^(1|8|16|32)$/.test(source.Type)
                    ? { ...source, Type: Number(source.Type) } : source;
            }) };
    validateDetail(detail, schema, 'Knowledge');
    const sources = detail.Datas.map(raw => {
        const source = object(raw, 'Datas');
        const settings = parseJsonString(source.Settings, 'Datas.Settings');
        const fields = object(settings, 'Datas.Settings');
        requireValue(Object.keys(fields).length === 5
            && typeof fields.AppID === 'number' && Number.isSafeInteger(fields.AppID) && Array.isArray(fields.Fields)
            && fields.Fields.every(field => typeof field === 'string') && Array.isArray(fields.Conditions)
            && typeof source.Name === 'string' && typeof source.Type === 'number' && Number.isInteger(source.Type) && typeof source.IsAuto === 'boolean', 'KnowledgeSourceSettingsNotExpressible', 'Datas.Settings');
        return { ID: int64(source.ID), Name: source.Name, Type: source.Type, IsAuto: source.IsAuto,
            Source: int64(source.Source), Settings: { AppID: fields.AppID, ListSetID: int64(fields.ListSetID), ListID: int64(fields.ListID),
                Fields: fields.Fields, Conditions: fields.Conditions } };
    });
    requireValue(typeof detail.Name === 'string', 'KnowledgeNameRequired', 'Name');
    const { Attr: attr, Description: description, IconUrl: icon, Status: status } = detail;
    requireValue((description === undefined || description === null || typeof description === 'string')
        && (icon === undefined || icon === null || typeof icon === 'string'), 'KnowledgeMetadataInvalid', 'detail');
    return { ID: int64(detail.ID), Name: detail.Name, Status: ['Disabled', 0, '0'].includes(status) ? 0 : 1, Datas: sources,
        ...(description === undefined ? {} : { Description: description }), ...(icon === undefined ? {} : { IconUrl: icon }),
        ...(attr === undefined ? {} : { Attr: attr === null || attr === '' ? attr : parseJsonString(attr, 'Attr') }) };
}
export function encodeKnowledgeDetail(definition, schema, baseline) {
    const original = baseline && decodeKnowledgeDetail(baseline, schema);
    const { Attr: attr, Datas: sources, Status: status, ...metadata } = definition;
    assertJson(metadata);
    const detail = { ...metadata, Status: baseline ? baseline.Status : status === 0 ? 'Disabled' : 'Enabled',
        Datas: sources.map(source => {
            const index = original?.Datas.findIndex(item => item.ID === source.ID) ?? -1;
            const unchangedSettings = index >= 0 && equals(original.Datas[index].Settings, source.Settings);
            const prior = unchangedSettings && object(baseline.Datas[index], 'Datas');
            return { ...source, Settings: prior ? prior.Settings : JSON.stringify(source.Settings) };
        }), ...(attr === undefined ? {} : { Attr: baseline ? baseline.Attr : JSON.stringify(attr) }) };
    validateDetail(detail, schema, 'Knowledge');
    const decoded = decodeKnowledgeDetail(detail, schema);
    assertJson(decoded);
    assertJson(definition);
    requireValue(equals(decoded, definition), 'KnowledgeCarrierMappingLoss', 'detail');
    return detail;
}
export function decodeCustomServiceDetail(detail, schema) {
    validateDetail(detail, schema, 'CustomService');
    requireValue(typeof detail.Name === 'string' && [0, 1, 2].includes(detail.Status)
        && detail.ImplType === 0 && typeof detail.DraftCode === 'string', 'CustomServiceBaselineIncomplete', 'detail');
    const description = detail.Description;
    requireValue(description == null || typeof description === 'string', 'CustomServiceBaselineIncomplete', 'Description');
    const config = parseJsonString(detail.DraftConfig, 'DraftConfig');
    object(config, 'DraftConfig');
    return { ID: int64(detail.ID), Name: detail.Name, ...(typeof description === 'string' ? { Description: description } : {}),
        ImplType: detail.ImplType, Status: detail.Status, DraftCode: detail.DraftCode,
        DraftConfig: config,
        ...(detail.ExtData == null || detail.ExtData === '' ? {} : { ExtData: parseJsonString(detail.ExtData, 'ExtData') }) };
}
export function encodeCustomServiceDetail(definition, schema, baseline) {
    const original = baseline && decodeCustomServiceDetail(baseline, schema);
    const { DraftConfig: config, ExtData: extension, ...metadata } = definition;
    assertJson(metadata);
    const detail = { ...baseline, ...metadata,
        DraftConfig: original && equals(original.DraftConfig, config) ? baseline.DraftConfig : JSON.stringify(config),
        ...(extension !== undefined && !baseline ? { ExtData: JSON.stringify(extension) } : {}),
        ...(!baseline ? { IsPublished: false } : {}) };
    const decoded = decodeCustomServiceDetail(detail, schema);
    assertJson(decoded);
    assertJson(definition);
    requireValue(equals(decoded, definition), 'CustomServiceCarrierMappingLoss', 'detail');
    return detail;
}
