import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as types } from '../core/index.js';
import { serializeNativeJson } from '../core/index.js';
import { NativeFilterNullReferenceError } from '../core/index.js';
import { nativeFilterExceptionType, nativeFilterExceptionMessage, NativeFilterHostException } from '../core/index.js';
import { nativeFilterJsonOptions, normalizeNativeFilterCurrentElement } from '../core/index.js';
import { NativeFilterClarificationError, validateNativeFilterOutputRawSchema } from '../core/index.js';
import { resolveNativeFilterMetadata, nativeFilterFieldContractJsonType } from '../core/index.js';
import { loadNativeFilterMetadata, loadNativeFilterMetadataForList } from './native-filter-metadata.js';
import { resolveNativeFilterTarget, resolveDefaultNativeFilterTarget } from './native-filter-target.js';
import { nativeFilterSourceFields, resolveNativeLookupFieldName, normalizeNativeLookupFilterFields, nativeDataListMetadataJsonTypes } from '../core/index.js';
import { parseNativeDataFilterConfiguration, buildNativeDataFilterConfiguration, getNativeDataFilterRequestedFields, nativeDataFilterPlanningInput, getNativeDataFilterTargetPath, findNativeDataFilterLeafByKey, readNativeDataFilterControlString, ensureNativeDataFilterDataSource, applyNativeDataFilterControl } from '../core/index.js';
const invalidData = (message) => { throw new NativeFilterHostException('System.IO.InvalidDataException', message); };
const argument = (message) => { throw new NativeJsonValueError('ArgumentException', message); };
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
const matches = (error, types) => types.includes(nativeFilterExceptionType(error) ?? '');
const jsonExceptions = ['JsonException', 'JsonReaderException', 'Text.Json.JsonException', 'Text.Json.JsonReaderException'];
function sourceFieldNames(source) {
    if (source.Fields == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return new Set(source.Fields.map(field => nonnull(field).FieldName));
}
/** Source alias target resolution retains actual graph reference validation before searching raw nodes. */
export function resolveNativeWorkflowNodeFilterPath(host, alias) {
    if (host.toolContextKind !== 'WorkflowNode')
        argument('alias is supported only for WorkflowNode filters.');
    alias = trimBuilderWhitespace(alias);
    if (alias.length === 0)
        argument('Workflow node alias cannot be empty.');
    const reference = host.RequiredWorkflowNodeReference(alias), property = reference.StencilId === 'ContentList' ? 'wheres' : reference.StencilId === 'QueryData' ? 'filters'
        : argument(`Workflow node alias '${alias}' has type '${reference.StencilId}', which has no supported Data Filter target.`), definition = host.GetWorkflowNodeDefinition();
    if (definition === null)
        throw new NativeJsonValueError('InvalidOperationException', 'Workflow node graph is not initialized.');
    const root = Node.parse(definition.getRawText(), undefined, {}, host.hashContext) ?? invalidData('Workflow node graph definition is invalid.'), nodes = root instanceof Obj && root.get('nodes') instanceof Arr ? root.get('nodes') : root instanceof Arr ? root : null, prefix = root instanceof Arr ? '' : '/nodes';
    if (nodes === null)
        invalidData('Workflow node graph must be an object with nodes or an array.');
    const path = findNodePath(nodes, prefix, reference.Id);
    if (path === null)
        throw new NativeJsonValueError('InvalidOperationException', `Workflow node alias '${alias}' does not resolve to an element in the current graph.`);
    return path + '/properties/' + property;
}
function findNodePath(nodes, prefix, id) {
    for (let index = 0; index < nodes.count; index++) {
        const node = nodes.getAt(index);
        if (!(node instanceof Obj))
            continue;
        const path = prefix + '/' + index;
        if (node.get('id')?.getValue('System.String') === id)
            return path;
        const children = node.get('children');
        if (children instanceof Arr) {
            const nested = findNodePath(children, path + '/children', id);
            if (nested !== null)
                return nested;
        }
    }
    return null;
}
/** Source Handler and RoutedContinuation use the complete native execution; compatibility configuration stays raw. */
export class NativeDataFilterConfigureTool {
    host;
    constructor(host) {
        this.host = host;
    }
    async execute(configuration = null, path = null, alias = null, mode = null, requirement = null, source = null, signal) {
        const host = this.host, results = host.ToolResults, hasTargetArguments = path !== null || alias !== null || requirement !== null || mode !== null;
        if (configuration !== null && (alias !== null || requirement !== null))
            return results.Reject('filter_input_conflict', 'Use configuration with optional path and mode, or path-or-alias/requirement; never combine configuration with alias or requirement.');
        if (path !== null && alias !== null)
            return results.Reject('filter_input_conflict', 'Use path or alias, never both.');
        if (alias !== null) {
            try {
                path = resolveNativeWorkflowNodeFilterPath(host, alias);
            }
            catch (error) {
                if (matches(error, ['ArgumentException', 'IO.InvalidDataException', 'InvalidDataException', 'InvalidOperationException']))
                    return results.Reject('filter_target_invalid', nativeFilterExceptionMessage(error));
                throw error;
            }
        }
        if (configuration === null && (hasTargetArguments || source !== null))
            return host.ExecuteFilterRequirementAsync(path, mode, requirement, source, signal);
        if (host.toolContextKind === 'AppKnowledge')
            return results.Reject('knowledge_filter_path_required', 'Use path/requirement from app_knowledge_prepare; legacy control configuration is not a knowledge filter.');
        if (source !== null && host.toolContextKind !== 'AkAgent')
            return results.Reject('filter_input_conflict', 'Use configuration with optional path and mode, or path-or-alias/mode/requirement/source; never combine configuration with requirement or source.');
        mode ??= 'replace';
        if (!['auto', 'create', 'replace', 'append'].includes(mode))
            return results.Reject('filter_configuration_mode_invalid', 'configuration supports auto, create, replace and append; use requirement with changes for modify or delete.');
        let request = parseNativeDataFilterConfiguration(configuration);
        if (host.toolContextKind === 'AkAgent')
            return this.executeComponent(request, source, signal);
        let target;
        try {
            target = path === null ? await resolveDefaultNativeFilterTarget(host, signal) : await resolveNativeFilterTarget(host, path, signal);
        }
        catch (error) {
            if (matches(error, ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException']))
                return results.Reject('filter_target_invalid', nativeFilterExceptionMessage(error));
            throw error;
        }
        if (path === null && (target.ListId === null || isBuilderWhitespace(target.ListId)) && target.Owner.get('attrs')?.get('listtype')?.getValue('System.String') !== 'current' && target.Type !== 'list-layout')
            return results.Reject('filter_source_missing', 'Bind a data-source ListID before configuring Data Filters.');
        const controlType = target.Type, filterPath = path ?? getNativeDataFilterTargetPath(target);
        let current;
        try {
            current = mode === 'replace' ? new NativeJsonElement('[]') : new NativeJsonElement(normalizeNativeFilterCurrentElement(target.Current, host.allocateFilterKeys()).json);
        }
        catch (error) {
            if (matches(error, ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', ...jsonExceptions, 'InvalidOperationException']))
                return results.Reject('filter_current_invalid', nativeFilterExceptionMessage(error));
            throw error;
        }
        if (mode === 'auto')
            mode = current.getArrayLength() === 0 ? 'create' : 'replace';
        if (mode === 'create' && current.getArrayLength() > 0)
            return results.Reject('filter_already_exists', 'Filter already exists; specify replace to overwrite it.');
        let fields = null, fieldContracts = null;
        if (target.IsLookupControlFilter && (request.Filters.length > 0 || current.getArrayLength() > 0)) {
            let metadata = null;
            if (target.ListId !== null && host.dataLists !== undefined) {
                try {
                    metadata = await host.dataLists.getDataListMetadataAsync(target.ListId, signal);
                }
                catch (error) {
                    if (nativeFilterExceptionType(error) !== 'NotSupportedException')
                        throw error;
                }
            }
            if (metadata === null || metadata.ListId !== target.ListId)
                return results.Reject('filter_field_metadata_required', `Cannot verify fields for the bound list '${target.ListId ?? ''}'.`);
            fields = metadata.Fields;
            try {
                const resolve = (leaf) => {
                    const name = resolveNativeLookupFieldName(fields, leaf.Field);
                    if (name === null)
                        throw new NativeFilterClarificationError(`Field '${leaf.Field}' is missing or ambiguous in the bound list '${metadata.ListId ?? ''}'.`);
                    return { ...leaf, Field: name };
                };
                request = { ...request, Filters: request.Filters.map(node => node.Kind === 'Group' ? { ...node, Conditions: node.Conditions.map(resolve) } : resolve(node)) };
                if (mode === 'append' && current.getArrayLength() > 0)
                    current = normalizeNativeLookupFilterFields(current, fields, host.hashContext, true, metadata.ListId);
            }
            catch (error) {
                if (error instanceof NativeFilterClarificationError)
                    return results.Reject('filter_metadata_needs_clarification', nativeFilterExceptionMessage(error));
                throw error;
            }
            fieldContracts = await loadNativeFilterMetadata(host, metadata.ListId, fields, { AppId: metadata.AppId, ListSetId: metadata.ListSetId }, signal);
        }
        else if (!target.IsLookupControlFilter)
            fieldContracts = await loadNativeFilterMetadataForList(host, target.ListId, signal);
        const formulas = [];
        let filters = buildNativeDataFilterConfiguration(request.Filters, request.Logic, controlType, 0, formulas, host.hashContext, () => host.NewGuid());
        if (formulas.length === 0) {
            if (mode === 'append') {
                const combined = nonnull(Node.parse(current.getRawText(), undefined, {}, host.hashContext)).asArray();
                for (const filter of filters)
                    combined.add(nonnull(filter).deepClone());
                filters = combined;
            }
            let resolved;
            try {
                resolved = new NativeJsonElement(resolveNativeFilterMetadata(new NativeJsonElement(filters.toJsonString()), fieldContracts, current, host.hashContext));
                validateNativeFilterOutputRawSchema(resolved, host.outputSchema, fields, host.dateEnvironment);
            }
            catch (error) {
                if (error instanceof NativeFilterClarificationError)
                    return results.Reject('filter_metadata_needs_clarification', nativeFilterExceptionMessage(error));
                if (matches(error, ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException']))
                    return results.Reject('filter_configuration_invalid', nativeFilterExceptionMessage(error));
                throw error;
            }
            target.set(resolved);
            await host.setDefinitionAsync(new NativeJsonElement(target.Root.toJsonString('context')), signal);
            return results.Ok({ configured: true, controlType, filterCount: filters.count, formulasApplied: 0 });
        }
        const conditions = new Arr(request.Filters.map((node, index) => nativeDataFilterPlanningInput(node, index === 0 ? 'and' : request.Logic, host.hashContext)), undefined, host.hashContext), payloadType = { kind: 'object', name: 'FilterConfigurationPlanningInput', members: [{ name: 'mode', type: { kind: 'string' } }, { name: 'currentFilter', type: { kind: 'json-element' } },
                { name: 'controlType', type: { kind: 'string' } }, { name: 'requirement', type: { kind: 'object', name: 'FilterConfigurationPlanningRequirement', members: [{ name: 'operation', type: { kind: 'string' } }, { name: 'conditions', type: { kind: 'json-element' } }] } },
                { name: 'legacy', type: { kind: 'boolean' } }, { name: 'fieldMetadata', type: { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata } }, { name: 'fieldContracts', type: { kind: 'array', element: nativeFilterFieldContractJsonType } }] }, payload = { mode, currentFilter: current, controlType, requirement: { operation: mode, conditions: new NativeJsonElement(conditions.toJsonString(nativeFilterJsonOptions)) }, legacy: !target.IsLookupControlFilter, fieldMetadata: fields, fieldContracts }, sequence = await host.createChildAgentSequenceAsync([nativeChildAgentRequest({ AgentType: 'FilterPlanningAgent', UserMessage: serializeNativeJson(payload, payloadType, nativeFilterJsonOptions), DisplayTitle: 'Plan data filter formulas' })], signal), state = { Kind: 'filter-plan', Path: filterPath, Mode: mode, ControlType: controlType, CurrentFilter: current, Fields: fields === null ? null : [...fields], Legacy: !target.IsLookupControlFilter, FieldContracts: fieldContracts, BoundListId: target.IsLookupControlFilter ? target.ListId : null };
        return results.WaitForChildAgents(sequence, state);
    }
    async executeComponent(request, source, signal) {
        const host = this.host, results = host.ToolResults;
        if (source === null)
            return results.Reject('agent_component_filter_source_required', 'Query Items filter generation requires source metadata for the exact selected list.');
        const fields = sourceFieldNames(source), unknownFields = [...new Set([...getNativeDataFilterRequestedFields(request.Filters)].filter(field => !fields.has(field)))];
        if (unknownFields.length > 0)
            return results.Reject('agent_component_filter_field_unknown', 'Query Items filters must use FieldName values from the selected list metadata.', { ListId: source.ListId, unknownFields });
        const formulas = [];
        let filters = buildNativeDataFilterConfiguration(request.Filters, request.Logic, 'data-list', 0, formulas, host.hashContext, () => host.NewGuid(), true);
        const contracts = await loadNativeFilterMetadata(host, source.ListId, nativeFilterSourceFields(source), null, signal);
        if (formulas.length > 0) {
            const inputs = host.GetAgentInputVariables(), children = await host.createChildAgentSequenceAsync(formulas.map(formula => nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent', UserMessage: formula.Requirement,
                DisplayTitle: 'Build Query Items filter value', TargetObjectKey: formula.Key, AdditionalContextFrames: [host.CreateAgentFilterFormulaFrame(source, inputs, formula.Field, formula.Operator)] })), signal), state = { ControlType: 'data-list', Filters: filters, Formulas: formulas, ComponentSource: source, ComponentRunIds: children.ChildRunIds, FieldContracts: contracts };
            return results.WaitForChildAgents(children, state);
        }
        try {
            filters = nonnull(Node.parse(resolveNativeFilterMetadata(new NativeJsonElement(filters.toJsonString()), contracts, undefined, host.hashContext), undefined, {}, host.hashContext)).asArray();
        }
        catch (error) {
            if (error instanceof NativeFilterClarificationError)
                return results.Reject('filter_metadata_needs_clarification', nativeFilterExceptionMessage(error));
            throw error;
        }
        host.ValidateAgentQueryItemsFilter(filters, fields);
        return results.Ok({ listId: source.ListId, filters });
    }
    async resume(continuationState, children, signal) {
        const host = this.host, results = host.ToolResults;
        if (continuationState.tryGetProperty('kind') !== undefined || continuationState.tryGetProperty('Kind') !== undefined)
            return host.ResumeFilterRequirementAsync(continuationState, children, signal);
        const state = host.ReadLegacyContinuation(continuationState) ?? invalidData('Data filter continuation state is invalid.');
        const formulas = nonnull(state.Formulas);
        if (children.length !== formulas.length)
            return results.Reject('data_filter_formula_result_count_invalid', 'Data filter formula configuration did not return every expected Formula result.');
        let filters = nonnull(state.Filters).deepClone().asArray();
        for (let index = 0; index < formulas.length; index++) {
            const formula = formulas[index], child = children[index];
            // Source does not dereference formula until the first result branch needs its Key.
            if (!child.IsSuccessful || child.Artifact === null)
                return results.Reject('data_filter_formula_agent_failed', child.ErrorMessage ?? 'WorkflowFormulaAgent did not produce a Data Filter formula.', { key: nonnull(formula).Key, childRunId: child.Task.RunId, ErrorCode: child.ErrorCode });
            const artifact = child.Artifact;
            if (artifact.ArtifactType !== 'workflow-formula-expression')
                return results.Reject('data_filter_formula_artifact_invalid', 'Data Filter formula must be a workflow-formula-expression Artifact.', { key: nonnull(formula).Key });
            if (state.ComponentSource !== null && (state.ComponentRunIds === null || state.ComponentRunIds.length !== formulas.length || child.Task.RunId !== state.ComponentRunIds[index] || artifact.RunId !== child.Task.RunId || artifact.SchemaVersion !== '1.0'))
                return results.Reject('data_filter_formula_artifact_invalid', 'Formula result does not match its filter target or execution identity.');
            let expression;
            try {
                expression = Node.parse(artifact.Content, undefined, {}, host.hashContext);
            }
            catch (error) {
                if (matches(error, jsonExceptions))
                    return results.Reject('data_filter_formula_artifact_invalid', 'Formula Artifact must contain a token array.');
                throw error;
            }
            if (!(expression instanceof Arr) || expression.count === 0)
                return results.Reject('data_filter_formula_artifact_invalid', 'Formula Artifact must contain a non-empty token array.');
            const key = nonnull(formula).Key, leaf = findNativeDataFilterLeafByKey(filters, key) ?? invalidData(`Data Filter leaf '${key}' no longer exists.`);
            leaf.set('right', expression);
            leaf.set('showCus', Value.create(false, types.boolean, undefined, host.hashContext));
        }
        if (state.ComponentSource !== null) {
            try {
                filters = nonnull(Node.parse(resolveNativeFilterMetadata(new NativeJsonElement(filters.toJsonString()), state.FieldContracts, undefined, host.hashContext), undefined, {}, host.hashContext)).asArray();
                host.ValidateAgentQueryItemsFilter(filters, new Set(nativeFilterSourceFields(state.ComponentSource).map(field => field.FieldName)));
            }
            catch (error) {
                if (error instanceof NativeFilterClarificationError || matches(error, ['InvalidOperationException']))
                    return results.Reject('agent_component_filter_invalid', nativeFilterExceptionMessage(error));
                throw error;
            }
            return results.Ok({ listId: state.ComponentSource.ListId, filters });
        }
        const control = host.GetCurrentControlDefinition(), actualControlType = readNativeDataFilterControlString(control, 'type');
        if (actualControlType !== state.ControlType)
            invalidData('The Data Filter control type changed before Formula results were applied.');
        ensureNativeDataFilterDataSource(control, actualControlType);
        validateNativeFilterOutputRawSchema(new NativeJsonElement(filters.toJsonString()), host.outputSchema, null, host.dateEnvironment);
        applyNativeDataFilterControl(control, actualControlType, filters);
        await host.setDefinitionAsync(new NativeJsonElement(control.toJsonString('context')), signal);
        return results.Ok({ configured: true, controlType: actualControlType, filterCount: filters.count, formulasApplied: formulas.length });
    }
}
