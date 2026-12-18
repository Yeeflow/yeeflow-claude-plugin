import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { decodeDashboardCarrier, decodeFormReportCarrier, inspectDataReportDraftBaseline, parseMcpBody, requireDashboardCarrierSourceExtension } from '../adapters/index.js';
import dashboardSchema from '../contracts/dashboard-native-schema.generated.js';
import dataReportSchema from '../contracts/data-report-native-schema.generated.js';
import dataReportPins from '../contracts/native-data-report.generated.js';
import allocationPins from '../contracts/native-fields.generated.js';
import formReportPins from '../contracts/native-form-report.generated.js';
import workflowPins from '../contracts/native-workflow.generated.js';
import { isNativeHost } from '../contracts/native-host.js';
import { deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { formReportViewSample, formReportListViewSample, prepareDashboardPageUpdate, workflowIdentifier } from '../core/index.js';
import { captureDashboardCatalogEntry, dashboardPageResources, dashboardScopes } from './native-dashboard-page.js';
import { projectDataReportGraphSource, projectDashboardTableSource } from './native-data-report.js';
import { formReportResources, projectFormReportSource } from './native-form-report.js';
import { contentHash } from './content-hash.js';
import { prepareNativeDashboardUpdate } from './dashboard-execution.js';
import { dataReportScopes, prepareCurrentDataReportGraphSave } from './data-report-resources.js';
import { projectDataReportBaselineDefinition } from './data-report-codec.js';
import { prepareScopedFormReportViews, prepareScopedFormReportUpdate, prepareScopedFormReportViewColumns } from './form-report-execution.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { asJson, checkIdentity, connectionOf, currentAttempt, same } from './step-record.js';
const getComponent = registeredTool('appbuilder_component_get');
const getList = registeredTool('appbuilder_list_metadata_get');
const getWorkflow = registeredTool('appbuilder_workflow_metadata_get');
const listComponents = registeredTool('appbuilder_component_list');
const generateIds = registeredTool('utils_generate_ids');
const reportTitleNamespace = ['DataReport', 'DataList', 'Document', 'FormNewReport'];
export const SCOPED_REPORT_READ_CONTRACTS = deepFreeze({
    [getComponent]: dataReportPins.tools.appbuilder_component_get.declarationHash,
    [getList]: dataReportPins.tools.appbuilder_list_metadata_get.declarationHash,
    [getWorkflow]: workflowPins.tools[pinnedTool('appbuilder_workflow_metadata_get')].declarationHash,
    [listComponents]: dataReportPins.tools.appbuilder_component_list.declarationHash,
    [generateIds]: allocationPins.tools.utils_generate_ids.declarationHash,
});
const notExecuted = { writeStatus: 'NotDispatched', renderingStatus: 'NotObserved', dataExecutionStatus: 'NotObserved' };
const freezeCopy = (value) => { asJson(value); return deepFreeze(structuredClone(value)); };
const trustedPreparations = new WeakSet();
function trustedPreparation(value) {
    const prepared = deepFreeze(value);
    trustedPreparations.add(prepared);
    return prepared;
}
export function assertTrustedScopedReportPreparation(value) {
    requireValue(typeof value === 'object' && value !== null && trustedPreparations.has(value), 'ScopedReportPreparationUntrusted', 'preparation');
}
function scope(target, id, idKey) {
    exact(target, ['applicationId', 'listSetId', idKey], [], 'target');
    int64(target.applicationId);
    int64(id);
    requireValue(target.applicationId === target.listSetId && target.applicationId !== id, 'ScopedReportTargetMismatch', 'target');
}
function data(response) {
    const body = object(parseMcpBody(response), 'response');
    requireValue(response.isError !== true && body.Status === 0, 'ScopedReportReadFailed', 'response/Status');
    return object(body.Data, 'response/Data');
}
function graphSourceIds(graph) {
    requireValue(Array.isArray(graph?.childshapes), 'InvalidDataReportGraph', 'graph/childshapes');
    return [...new Set(graph.childshapes.flatMap((shape, index) => {
            const path = 'graph/childshapes/' + index, node = object(shape, path);
            return object(node.stencil, path + '/stencil').id === 'input' ? [int64(object(node.properties, path + '/properties').listId)] : [];
        }))];
}
function needsConditionFields(graph, source) {
    const known = new Set(source.fields.map(field => field.FieldName));
    const missing = (value) => Array.isArray(value) && value.some(raw => {
        const condition = object(raw, 'graph/condition');
        return Array.isArray(condition.conditions) && condition.conditions.length > 0
            ? missing(condition.conditions) : typeof condition.left === 'string' && !known.has(condition.left);
    });
    return graph.childshapes.some(shape => shape.stencil.id === 'input' && shape.properties.listId === source.listId && missing(shape.properties.conditions));
}
/** Reads current carriers and prepares supported edits; there is deliberately no write or render transport here. */
export class ScopedReportPreparation {
    store;
    host;
    constructor(store, host) {
        this.store = store;
        this.host = host;
    }
    async start(identity, revision, target, kind, signal, operation = 'Update') {
        checkIdentity(identity);
        const fixed = freezeCopy(identity);
        const verify = async () => {
            signal?.throwIfAborted();
            requireValue(fixed.environment === 'uat' && isNativeHost(fixed.host) && fixed.endpoint === dataReportPins.endpoint
                && same(connectionOf(fixed), this.host.connection), 'ScopedReportConnectionMismatch', 'host');
            const run = await this.store.loadRun(fixed.runId);
            requireValue(same(run.identity, fixed) && run.revision === revision && !run.cancelled, 'ScopedReportRunMismatch', 'run');
            const planned = run.steps.flatMap(step => {
                const { definition } = step, stepTarget = definition.target;
                return definition.objectKind === kind && definition.operation === operation && 'kind' in stepTarget && stepTarget.kind === kind
                    && Object.entries(target).every(([key, value]) => object(stepTarget, 'step/target')[key] === value) ? [{ step, appId: stepTarget.appId, target: stepTarget }] : [];
            });
            requireValue(planned.length === 1, 'ScopedReportRunTargetMismatch', 'run/steps');
            const { step, appId, target: executionTarget } = planned[0], attempt = currentAttempt(step);
            requireValue(attempt.state === 'Pending', 'ScopedReportStepNotPending', step.definition.stepKey);
            signal?.throwIfAborted();
            const binding = deepFreeze({ runId: fixed.runId, revision, stepKey: step.definition.stepKey, attempt: attempt.attempt });
            return { binding, appId, target: structuredClone(executionTarget) };
        };
        const { appId, binding, target: runTarget } = await verify();
        const read = async (call) => {
            await verify();
            const expectedHash = SCOPED_REPORT_READ_CONTRACTS[call.tool];
            requireValue(this.host.declarations[call.tool] === expectedHash, 'ScopedReportReadContractUnavailable', call.tool);
            const response = await this.host.read(freezeCopy(call), signal);
            await verify();
            requireValue(this.host.declarations[call.tool] === expectedHash, 'ScopedReportReadContractUnavailable', call.tool);
            return response;
        };
        const component = (applicationId, componentId, componentType) => read({ tool: getComponent, args: { applicationId, componentId, componentType } }).then(data);
        const list = async (applicationId, listId) => {
            const response = await read({ tool: getList, args: { applicationId, listId } });
            const metadata = data(response);
            requireValue(metadata.ListId === listId && metadata.ListSetId === applicationId && Number.isInteger(metadata.Type) && metadata.AppId === appId
                && Array.isArray(metadata.Fields), 'ScopedReportListMismatch', 'list');
            return { response, fields: metadata.Fields };
        };
        return { appId, binding, target: runTarget, read, component, list, verify };
    }
    async dashboard(identity, revision, catalog, input, allowedScopes, signal) {
        const fixed = freezeCopy(input), { target } = fixed, scopes = freezeCopy([...allowedScopes]);
        exact(fixed, ['target', 'sourceListId', 'edits'], ['additionalSourceListIds'], 'input');
        scope(target, target.pageId, 'pageId');
        if (fixed.sourceListId !== null) {
            int64(fixed.sourceListId);
            requireValue(fixed.sourceListId !== target.pageId && fixed.sourceListId !== target.applicationId, 'ScopedReportListMismatch', 'sourceListId');
        }
        const session = await this.start(identity, revision, target, 'Dashboard', signal);
        dashboardScopes(scopes, signal);
        const entry = captureDashboardCatalogEntry(catalog, signal);
        const carrier = decodeDashboardCarrier(await session.component(target.applicationId, target.pageId, 'Dashboard'), dashboardSchema.Schema);
        requireValue(carrier.LayoutID === target.pageId && carrier.ListID === target.listSetId, 'ScopedReportBaselineMismatch', 'dashboard');
        requireDashboardCarrierSourceExtension(carrier);
        const page = JSON.parse(carrier.LayoutView ?? carrier.LayoutInResources.find(item => item.ID === target.pageId).Resource);
        const resources = await dashboardPageResources(catalog, scopes, signal, page, fixed.edits);
        const extra = fixed.additionalSourceListIds ?? [];
        requireValue(Array.isArray(extra) && (!extra.length || fixed.sourceListId !== null), 'DashboardSourceInvalid', 'additionalSourceListIds');
        const ids = fixed.sourceListId === null ? [] : [fixed.sourceListId, ...extra];
        requireValue(new Set(ids).size === ids.length, 'DashboardSourceInvalid', 'sourceListId');
        const sources = [];
        for (const id of ids) {
            requireValue(int64(id) !== target.pageId && id !== target.applicationId, 'ScopedReportListMismatch', 'sourceListId');
            const list = await session.list(target.applicationId, id);
            sources.push(projectDashboardTableSource(list.response));
        }
        const [source = null, ...additionalSources] = sources;
        const definition = { ...carrier, Type: 103, LayoutView: page };
        const prepared = prepareDashboardPageUpdate({ target, source, ...(additionalSources.length && { additionalSources }), resources, edits: fixed.edits, baseline: {
                definition, proof: 'OfflineFixture', sourceSchemaHash: source?.schemaHash ?? contentHash(null),
            } });
        const candidate = prepareNativeDashboardUpdate(prepared, carrier);
        await session.verify();
        entry.check();
        return trustedPreparation({ object: 'Dashboard', target: session.target, prepared, candidate, binding: session.binding,
            changedPaths: prepared.diff.map(diff => diff.path), baselineHash: contentHash(asJson(carrier)), baselineStatus: 'ScopedComponentRead', ...notExecuted });
    }
    async dataReport(identity, revision, catalog, input, allowedScopes, signal) {
        const fixed = freezeCopy(input), { target, baselineDefinition, ...edit } = fixed, scopes = dataReportScopes(allowedScopes, signal);
        exact(fixed, ['target'], ['name', 'description', 'graph', 'fieldIds', 'baselineDefinition', 'schedule', 'merchantTimeZone', 'views'], 'input');
        scope(target, target.reportId, 'reportId');
        const session = await this.start(identity, revision, target, 'DataReport', signal);
        const observed = await session.component(target.applicationId, target.reportId, 'DataReport');
        const baseline = observed;
        const carrier = inspectDataReportDraftBaseline(baseline, dataReportSchema.Schema);
        requireValue(carrier.Model.ID === target.reportId && (!baselineDefinition || carrier.Model.ResourceDraft === baselineDefinition.datareport.Resource), 'ScopedReportBaselineMismatch', 'dataReport');
        if (Object.keys(edit).length && !baselineDefinition && Object.keys(edit).every(key => key === 'name' || key === 'description')) {
            const name = edit.name === undefined ? carrier.Model.Name : text(edit.name, 'name').trim();
            requireValue(edit.description === undefined || typeof edit.description === 'string', 'InvalidString', 'description');
            requireValue(name.length > 0, 'InvalidString', 'name');
            if (name !== carrier.Model.Name)
                await this.assertDataReportTitleAvailable(session.read, target, name, true);
            // Validate the native save shape while preserving the original wire representation of unedited values.
            const detail = structuredClone(baseline);
            const changedPaths = [];
            if (edit.name !== undefined) {
                detail.Model.Name = name;
                detail.List.Title = name;
                changedPaths.push('/Model/Name', '/List/Title');
            }
            if (edit.description !== undefined) {
                detail.Model.Description = edit.description;
                detail.List.Description = edit.description;
                changedPaths.push('/Model/Description', '/List/Description');
            }
            const definition = projectDataReportBaselineDefinition(inspectDataReportDraftBaseline(detail, dataReportSchema.Schema));
            const request = { applicationId: target.applicationId, componentType: 'DataReport', deleteMissing: false, detail };
            const candidate = { definition, request, requestHash: contentHash(request), saveSemantics: 'Unconfirmed',
                nativeSubmit: false, formalIdentity: null };
            await session.verify();
            return trustedPreparation({ object: 'DataReport', target: session.target, prepared: candidate, candidate,
                binding: session.binding, changedPaths, baselineHash: contentHash(asJson(observed)),
                baselineStatus: 'ScopedComponentRead', ...notExecuted });
        }
        const definition = baselineDefinition ?? projectDataReportBaselineDefinition(carrier);
        if (edit.name !== undefined && text(edit.name, 'name').trim() !== carrier.Model.Name)
            await this.assertDataReportTitleAvailable(session.read, target, edit.name, true);
        const previousGraph = JSON.parse(carrier.Model.ResourceDraft);
        const graph = edit.graph ?? previousGraph;
        const previousIds = graphSourceIds(previousGraph), nextIds = graphSourceIds(graph);
        const metadata = new Map();
        for (const listId of new Set([...previousIds, ...nextIds])) {
            requireValue(listId !== target.reportId && listId !== target.applicationId, 'ScopedReportListMismatch', 'graph/source');
            const { response } = await session.list(target.applicationId, listId);
            const source = projectDataReportGraphSource(response);
            metadata.set(listId, needsConditionFields(previousGraph, source) || needsConditionFields(graph, source)
                ? projectDataReportGraphSource(response, true) : source);
        }
        const prior = previousIds.map(id => metadata.get(id));
        const candidate = await prepareCurrentDataReportGraphSave(catalog, { ...edit, target, graph, fieldIds: edit.fieldIds ?? [],
            name: edit.name ?? definition.datareport.Name, description: edit.description ?? definition.datareport.Description,
            sources: nextIds.map(id => metadata.get(id)), baseline: {
                target, definition, carrier, proof: 'OfflineFixture', sources: prior,
                sourceSchemaHashes: Object.fromEntries(prior.map(source => [source.listId, source.schemaHash])),
            } }, scopes, signal);
        const added = candidate.definition.views.filter(v => !carrier.Layouts.some(old => old.LayoutID === v.LayoutID));
        if (added.length) {
            const allocation = await session.read({ tool: generateIds, args: { count: added.length } });
            const supplied = object(allocation.structuredContent, 'allocation').result;
            requireValue(allocation.isError !== true && same(supplied, added.map(view => view.LayoutID))
                && same(parseMcpBody({ content: allocation.content ?? [] }), supplied), 'ReportLayoutAllocationMismatch', 'allocation');
        }
        await session.verify();
        return trustedPreparation({ object: 'DataReport', target: session.target, prepared: candidate, candidate,
            binding: session.binding, changedPaths: ['/DataReport'], baselineHash: contentHash(asJson(observed)),
            baselineStatus: 'ScopedComponentReadWithLocalProjection', ...notExecuted });
    }
    async createDataReport(identity, revision, catalog, input, allowedScopes, signal) {
        const fixed = freezeCopy(input), { target } = fixed, scopes = dataReportScopes(allowedScopes, signal);
        exact(fixed, ['target', 'name', 'description', 'graph', 'fieldIds', 'viewId'], ['schedule', 'merchantTimeZone', 'views'], 'input');
        scope(target, target.reportId, 'reportId');
        const session = await this.start(identity, revision, target, 'DataReport', signal, 'Create');
        await this.assertDataReportTitleAvailable(session.read, target, fixed.name);
        const sources = [];
        for (const listId of graphSourceIds(fixed.graph)) {
            requireValue(listId !== target.reportId && listId !== target.applicationId, 'ScopedReportListMismatch', 'graph/source');
            const { response } = await session.list(target.applicationId, listId);
            const source = projectDataReportGraphSource(response);
            sources.push(needsConditionFields(fixed.graph, source) ? projectDataReportGraphSource(response, true) : source);
        }
        const candidate = await prepareCurrentDataReportGraphSave(catalog, { ...fixed, sources }, scopes, signal);
        const ids = new Set([target.reportId, fixed.viewId, ...fixed.fieldIds, ...(fixed.views ?? []).map(v => v.viewId)]);
        const graph = JSON.parse(candidate.definition.datareport.Resource);
        for (const shape of graph.childshapes) {
            ids.add(shape.id.slice(2));
            for (const fields of [shape.properties.fields, shape.properties.groups, shape.properties.metrics, shape.properties.dimensions])
                for (const field of fields ?? [])
                    ids.add(field.id.slice(2));
        }
        requireValue(ids.size <= 1000, 'DataReportAllocationSizeUnsupported', 'graph');
        const allocation = await session.read({ tool: generateIds, args: { count: ids.size } });
        const supplied = object(allocation.structuredContent, 'allocation').result;
        requireValue(allocation.isError !== true && Array.isArray(supplied) && supplied.length === ids.size
            && new Set(supplied).size === ids.size && supplied.every(id => ids.has(int64(id))) && same(parseMcpBody({ content: allocation.content ?? [] }), supplied), 'DataReportAllocationMismatch', 'allocation');
        await session.verify();
        return trustedPreparation({ object: 'DataReport', target: session.target, prepared: candidate, candidate,
            binding: session.binding, changedPaths: ['/DataReport'], baselineHash: contentHash(asJson({ supplied, sources: sources.map(source => source.schemaHash) })),
            baselineStatus: 'NewComponent', ...notExecuted });
    }
    async assertDataReportTitleAvailable(read, target, title, updating = false) {
        const name = text(title, 'name').trim().toLowerCase();
        for (const componentType of reportTitleNamespace) {
            const response = await read({ tool: listComponents, args: { applicationId: target.applicationId, componentType } });
            const body = object(parseMcpBody(response), 'components');
            requireValue(response.isError !== true && body.Status === 0 && Array.isArray(body.Data)
                && (body.TotalCount == null || body.TotalCount === body.Data.length), 'DataReportComponentDiscoveryFailed', componentType);
            for (const entry of body.Data) {
                const found = object(entry, 'component');
                const id = int64(found.ID);
                if (updating && componentType === 'DataReport' && id === target.reportId)
                    continue;
                requireValue(id !== target.reportId && text(found.Name, 'Name').trim().toLowerCase() !== name, 'DataReportAlreadyExists', componentType);
            }
        }
    }
    async formReport(identity, revision, catalog, input, allowedScopes, signal) {
        const fixed = freezeCopy(input), { target } = fixed, scopes = freezeCopy([...allowedScopes]);
        exact(fixed, ['target', 'workflowId'], ['baselineDefinition', 'edits', 'appendListView', 'appendViews', 'updateListView'], 'input');
        const batch = 'appendViews' in fixed ? fixed.appendViews : undefined;
        const views = fixed.appendListView !== undefined ? [fixed.appendListView] : batch;
        const updateListView = 'updateListView' in fixed ? fixed.updateListView : undefined;
        const { baselineDefinition: baseline, edits } = fixed;
        requireValue(Number(fixed.appendListView !== undefined) + Number(batch !== undefined) + Number(updateListView !== undefined)
            + Number(baseline !== undefined && Array.isArray(edits)) === 1
            && (views === undefined || Array.isArray(views) && views.length > 0)
            && (views === undefined && updateListView === undefined || baseline === undefined && edits === undefined), 'ScopedFormReportUpdateIntentInvalid', 'input');
        scope(target, target.reportId, 'reportId');
        int64(fixed.workflowId);
        const session = await this.start(identity, revision, target, 'FormReport', signal);
        const resources = await formReportResources(catalog, scopes, signal);
        const observed = await session.component(target.applicationId, target.reportId, 'FormNewReport');
        const carrier = decodeFormReportCarrier(observed, formReportPins.contract.Schema);
        requireValue(carrier.Model.ID === target.reportId, 'ScopedReportBaselineMismatch', 'formReport');
        if (baseline) {
            requireValue(same(carrier.Model, baseline.formreport)
                && same(JSON.parse(text(carrier.List.LayoutView, 'List/LayoutView')), baseline.listInfo.LayoutView), 'ScopedReportBaselineMismatch', 'formReport');
            for (const view of baseline.views) {
                const stored = carrier.Layouts.find(item => item.LayoutID === view.LayoutID);
                requireValue(stored && same(JSON.parse(text(stored.LayoutView, 'Layouts/LayoutView')), view.LayoutView), 'ScopedReportBaselineMismatch', 'formReport/layout');
            }
        }
        const key = workflowIdentifier(carrier.Model.DefKey, 'DefKey');
        const response = await session.read({ tool: getWorkflow, args: { applicationId: target.applicationId, key } });
        const workflow = object(parseMcpBody(response), 'workflow');
        requireValue(workflow.AppId === session.appId && typeof workflow.Published === 'boolean', 'ScopedReportWorkflowMismatch', 'workflow');
        const source = projectFormReportSource(response, { applicationId: target.applicationId, listSetId: target.listSetId,
            key, workflowId: fixed.workflowId, workflowType: 2 }, resources);
        if (views !== undefined || updateListView !== undefined) {
            const authority = await openCurrentResourceAuthority(catalog, signal);
            const samples = await Promise.all([...new Set(views ? views.map(formReportViewSample) : [formReportListViewSample])].map(async (path) => {
                const sample = await authority.read(path, scopes, signal);
                requireValue(sample.kind === 'Sample', 'ReportResourceMetadataMismatch', path);
                return { relativePath: sample.relativePath, content: sample.content, contentHash: sample.contentHash, kind: sample.kind };
            }));
            const allocate = async (count) => {
                const allocation = await session.read({ tool: generateIds, args: { count } });
                const supplied = object(allocation.structuredContent, 'allocation').result;
                requireValue(allocation.isError !== true && Array.isArray(supplied) && supplied.length === count
                    && same(parseMcpBody({ content: allocation.content ?? [] }), supplied), 'ReportLayoutAllocationMismatch', 'allocation');
                const ids = supplied.map(value => int64(value, 'allocation/ID'));
                requireValue(ids.every(id => id !== source.identity.workflowId && id !== target.applicationId), 'ReportLayoutIdentityMismatch', 'ID');
                return ids;
            };
            if (updateListView !== undefined) {
                const mappings = updateListView.appendMappings;
                requireValue(mappings === undefined || Array.isArray(mappings) && mappings.length > 0, 'ReportMappingsInvalid', 'appendMappings');
                const context = mappings ? { source, resources, fieldIds: await allocate(mappings.length) } : undefined;
                const { prepared, candidate, changedPaths } = prepareScopedFormReportViewColumns(target, carrier, updateListView, samples, context);
                await session.verify();
                return trustedPreparation({ object: 'FormReport', target: session.target, prepared, candidate, binding: session.binding,
                    changedPaths, baselineHash: contentHash(asJson(observed)), baselineStatus: 'ScopedComponentRead', ...notExecuted });
            }
            requireValue(views, 'ScopedFormReportUpdateIntentInvalid', 'input');
            const ids = await allocate(views.length);
            const result = prepareScopedFormReportViews(target, carrier, views, ids, samples);
            await session.verify();
            return trustedPreparation({ object: 'FormReport', target: session.target,
                prepared: batch ? result.prepared : result.prepared[0], candidate: result.candidate, binding: session.binding,
                changedPaths: views.map((_, index) => '/Layouts/' + (carrier.Layouts.length + index)), baselineHash: contentHash(asJson(observed)),
                baselineStatus: 'ScopedComponentRead', ...notExecuted });
        }
        requireValue(baseline && edits, 'ScopedFormReportUpdateIntentInvalid', 'input');
        const { prepared, candidate } = prepareScopedFormReportUpdate({ target, source, resources, edits, baseline: {
                definition: baseline, sourceIdentity: source.identity, sourceSchemaHash: source.schemaHash, proof: 'OfflineFixture',
            } }, carrier);
        await session.verify();
        return trustedPreparation({ object: 'FormReport', target: session.target, prepared, candidate, binding: session.binding,
            changedPaths: prepared.diff.map(diff => diff.path), baselineHash: contentHash(asJson(carrier)), baselineStatus: 'ScopedComponentReadWithLocalProjection',
            unmappedDomainProperties: ['fields.IsFilter', 'views.Read'], ...notExecuted });
    }
}
