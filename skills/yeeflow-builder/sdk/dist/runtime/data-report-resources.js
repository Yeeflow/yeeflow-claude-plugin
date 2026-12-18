import { assertJson, deepFreeze, exact, object, requireValue } from '../contracts/values.js';
import { DATA_REPORT_GRAPH_REQUIREMENTS, DATA_REPORT_RESOURCE_REQUIREMENTS, DataReportValidationError, dataReportGraphSaveRequirements, prepareCompleteDataReportGraph, prepareDataReportGraphSaveDefinition, validateDataReportResources } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { decodeDataReportCarrier } from '../adapters/index.js';
import dataReportNativeContract from '../contracts/data-report-native-schema.generated.js';
import { projectDataReportGraphUpdate, projectDataReportParent } from './data-report-codec.js';
import { contentHash } from './content-hash.js';
export function dataReportScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes) && allowedScopes.every(scope => typeof scope === 'string'), 'DataReportAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const [path] of DATA_REPORT_RESOURCE_REQUIREMENTS)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
export async function dataReportResources(resourceCatalog, allowedScopes, signal) {
    const scopes = dataReportScopes(allowedScopes, signal), source = await openCurrentResourceAuthority(resourceCatalog, signal);
    const resources = [];
    for (const [path, kind] of DATA_REPORT_RESOURCE_REQUIREMENTS) {
        const document = await source.read(path, scopes, signal);
        requireValue(document.kind === kind, 'DataReportResourceMetadataMismatch', path);
        resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
    }
    validateDataReportResources(resources);
    return deepFreeze(resources);
}
export async function prepareCurrentDataReportGraph(catalog, input, allowedScopes, signal) {
    assertJson(input);
    const fixed = structuredClone(input);
    exact(fixed, ['graph', 'sourceConditionFields'], ['throughNodeId'], 'dataReportGraphInput');
    requireValue(Array.isArray(fixed.graph?.childshapes), 'InvalidDataReportGraph', 'graph.childshapes');
    for (const [index, shape] of fixed.graph.childshapes.entries()) {
        const path = `graph.childshapes/${index}`, node = object(shape, path);
        requireValue(typeof object(node.stencil, path + '/stencil').id === 'string', 'InvalidDataReportGraph', path + '/stencil/id');
        object(node.properties, path + '/properties');
    }
    requireValue(Object.values(object(fixed.sourceConditionFields, 'sourceConditionFields')).every(fields => Array.isArray(fields) && fields.every(field => typeof field === 'string')), 'InvalidDataReportGraphSourceFields', 'sourceConditionFields');
    if (fixed.throughNodeId !== undefined)
        requireValue(typeof fixed.throughNodeId === 'string'
            && fixed.graph.childshapes.some(shape => shape.id === fixed.throughNodeId && shape.stencil.id !== 'SequenceFlow'), 'InvalidDataReportGraph', 'throughNodeId');
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const resources = await Promise.all(DATA_REPORT_GRAPH_REQUIREMENTS.map(async (path) => {
        const { relativePath, content, contentHash, kind } = await authority.read(path, allowedScopes, signal);
        return { relativePath, content, contentHash, kind };
    }));
    signal?.throwIfAborted();
    try {
        return { valid: true, ...prepareCompleteDataReportGraph(fixed.graph, resources, fixed.sourceConditionFields, fixed.throughNodeId) };
    }
    catch (error) {
        if (!(error instanceof DataReportValidationError))
            throw error;
        return { valid: false, message: error.message };
    }
}
export async function prepareCurrentDataReportGraphSave(catalog, input, allowedScopes, signal) {
    assertJson(input);
    const fixed = deepFreeze(structuredClone(input)), scopes = dataReportScopes(allowedScopes, signal);
    const requirements = dataReportGraphSaveRequirements(fixed);
    const normalized = normalizedScopes(scopes);
    for (const [path] of requirements)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const resources = await Promise.all(requirements.map(async ([path, expectedKind]) => {
        const { relativePath, content, contentHash, kind } = await authority.read(path, scopes, signal);
        requireValue(kind === expectedKind, 'DataReportResourceMetadataMismatch', path);
        return { relativePath, content, contentHash, kind };
    }));
    signal?.throwIfAborted();
    const prepared = prepareDataReportGraphSaveDefinition(fixed, resources);
    const schema = dataReportNativeContract.Schema;
    const proposed = fixed.baseline ? projectDataReportGraphUpdate(prepared.definition, fixed.baseline.definition, fixed.baseline.carrier, schema, fixed.schedule !== undefined)
        : projectDataReportParent(prepared);
    if (!fixed.baseline && fixed.schedule === undefined) {
        delete proposed.Model.Schedules;
        delete proposed.Model.ScheduleTimes;
    }
    const detail = decodeDataReportCarrier(proposed, schema);
    const request = { applicationId: fixed.target.applicationId, componentType: 'DataReport', deleteMissing: false, detail };
    return deepFreeze({ ...prepared, request, requestHash: contentHash(request), resources,
        saveSemantics: 'Unconfirmed', nativeSubmit: false, formalIdentity: null });
}
