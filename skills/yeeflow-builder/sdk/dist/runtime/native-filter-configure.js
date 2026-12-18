import { NativeJsonElement, nativeChildAgentRequest, NativeJsonValueError, isBuilderWhitespace, ordinalIgnoreCaseKey } from '../contracts/index.js';
import { deserializeNativeJson, serializeNativeJson, nativeDataListMetadataJsonTypes, applyNativeFilterRawSchema, validateNativeFilterOutputRawSchema, NativeFilterClarificationError, NativeFilterNullReferenceError, nativeFilterJsonOptions, nativeFilterPlanJsonType, nativeFilterInputJsonType, normalizeNativeFilterCurrentElement, resolveNativeFilterMetadata, nativeFilterFieldContractJsonType, nativeFilterExceptionType, nativeFilterExceptionMessage, nativeFilterSourceFields, nativeFilterScopeFields, readNativeFilterTrustedControlFields, containsNativeFilterFormulaRequirement, normalizeNativeFilterPlanRequirement, readNativeFilterPlanArtifact, readNativeFilterConfigureState, normalizeNativeLookupFilterFields } from '../core/index.js';
import { loadNativeFilterMetadata } from './native-filter-metadata.js';
import { resolveNativeFilterTarget } from './native-filter-target.js';
import { validateNativeFilterFormulas } from './native-filter-formula-validation.js';
const nullableText = { kind: 'string', nullable: true }, fieldsType = { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata };
const argument = (message) => { throw new NativeJsonValueError('ArgumentException', message); };
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
function inputError(error) {
    return error instanceof NativeFilterClarificationError || ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'JsonException', 'JsonReaderException',
        'Text.Json.JsonException', 'Text.Json.JsonReaderException', 'IO.InvalidDataException', 'InvalidDataException', 'InvalidOperationException', 'Json.Schema.JsonSchemaException'].includes(nativeFilterExceptionType(error) ?? '');
}
/** Full Source Execute/Resume/Apply chain. The Runtime host stages the definition; publication remains a separate existing boundary. */
export class NativeFilterConfigureExecution {
    host;
    constructor(host) {
        this.host = host;
    }
    failure(path, error) {
        const message = nativeFilterExceptionMessage(error), clarification = error instanceof NativeFilterClarificationError;
        return this.host.contextKind === 'AppKnowledge' ? { Kind: 'Rejected', Code: clarification ? 'knowledge_filter_needs_clarification' : 'knowledge_filter_invalid', Message: message }
            : clarification ? { Kind: 'NeedsClarification', Path: path, Question: message, Candidates: error.candidates } : { Kind: 'ValidationFailed', Path: path, Errors: [message] };
    }
    async execute(path, mode, requirement, signal, source = null) {
        try {
            if (path === null || isBuilderWhitespace(path))
                argument('path is required.');
            if (requirement === null || requirement.valueKind === 'Null' || requirement.valueKind === 'Undefined')
                argument('requirement is required; use [] with mode auto or replace to clear filters. Null is not accepted.');
            mode ??= 'auto';
            if (!['auto', 'create', 'modify', 'replace', 'append', 'delete'].includes(mode))
                argument('Invalid filter mode.');
            const target = await resolveNativeFilterTarget(this.host, path, signal), type = target.Type, originalCurrent = target.Current, current = mode === 'replace' && !['Array', 'Null'].includes(originalCurrent.valueKind) ? new NativeJsonElement('[]')
                : new NativeJsonElement(normalizeNativeFilterCurrentElement(originalCurrent, this.host.allocateFilterKeys()).json);
            let listId = source?.ListId ?? target.ListId, sourceScope = null;
            const currentList = this.host.contextKind === 'List' && this.host.listDefinition !== null
                ? this.host.createListFrameFromCurrentDefinition(this.host.listDefinition) : this.host.scopedListFrame, usesCurrentList = listId === null && (type === 'list-layout' || target.Owner.get('attrs')?.get('listtype')?.getValue('System.String') === 'current');
            if (usesCurrentList && currentList !== null)
                listId = currentList.ListInfo.ListId;
            if (source === null && this.host.contextKind === 'AppKnowledge') {
                const selected = this.host.resolveKnowledgeSource(listId);
                source = { ListId: selected.ListID, Fields: selected.Fields };
                sourceScope = { AppId: selected.AppID, ListSetId: selected.ListSetID };
            }
            let fields = source === null ? null : nativeFilterSourceFields(source);
            if (fields === null && usesCurrentList && currentList !== null)
                fields = nativeFilterScopeFields(currentList.Fields);
            if (fields === null && listId !== null && this.host.dataLists !== undefined) {
                try {
                    const metadata = await this.host.dataLists.getDataListMetadataAsync(listId, signal);
                    if (metadata !== null && metadata.ListId === listId) {
                        fields = metadata.Fields;
                        sourceScope = { AppId: metadata.AppId, ListSetId: metadata.ListSetId };
                    }
                }
                catch (error) {
                    if (nativeFilterExceptionType(error) !== 'NotSupportedException')
                        throw error;
                }
            }
            if (source === null && this.host.contextKind === 'Collection') {
                const intentFields = readNativeFilterTrustedControlFields(nonnull(this.host.collectionControlIntent));
                if (fields === null)
                    fields = intentFields;
                else if (intentFields !== null && intentFields.length > 0) {
                    const existing = fields;
                    fields = [...fields, ...intentFields.filter(candidate => existing.every(field => ordinalIgnoreCaseKey(nonnull(field).FieldName ?? '') !== ordinalIgnoreCaseKey(nonnull(candidate).FieldName ?? '')))];
                }
            }
            const layout = this.host.layoutRequirements;
            if (source === null && this.host.contextKind === 'ListLayout' && layout !== null && (listId === null || listId === layout.ListInfo.ListId))
                fields = nativeFilterScopeFields(layout.Fields);
            const value = nonnull(requirement), contracts = value.valueKind === 'Array' && value.getArrayLength() === 0 ? null : await loadNativeFilterMetadata(this.host, listId, fields, sourceScope, signal), state = { Kind: 'filter-plan', Path: path, Mode: mode, ControlType: type, CurrentFilter: current, Fields: fields, Legacy: false, FieldContracts: contracts, BoundListId: target.IsLookupControlFilter ? listId : null };
            if (value.valueKind === 'String' || containsNativeFilterFormulaRequirement(value)) {
                const payload = { requirement: value, mode, currentFilter: current, controlType: type, listId, fieldMetadata: fields, fieldContracts: contracts, approvedDesign: this.approvedDesign() }, payloadType = { kind: 'object', name: 'FilterPlanningInput', members: [{ name: 'requirement', type: { kind: 'json-element' } }, { name: 'mode', type: nullableText },
                        { name: 'currentFilter', type: { kind: 'json-element' } }, { name: 'controlType', type: nullableText }, { name: 'listId', type: nullableText }, { name: 'fieldMetadata', type: fieldsType },
                        { name: 'fieldContracts', type: { kind: 'array', element: nativeFilterFieldContractJsonType } }, { name: 'approvedDesign', type: nullableText }] }, request = nativeChildAgentRequest({ AgentType: 'FilterPlanningAgent', UserMessage: serializeNativeJson(payload, payloadType, nativeFilterJsonOptions), DisplayTitle: 'Plan filter changes' }), sequence = await this.host.createChildAgentSequenceAsync([request], signal);
                return { Kind: 'WaitForChildAgents', Sequence: sequence, ContinuationState: state };
            }
            let plan;
            if (value.valueKind === 'Array' && value.getArrayLength() === 0)
                plan = { Operation: mode === 'create' || mode === 'append' ? mode : 'clear', Conditions: [], Changes: [], Unresolved: [] };
            else {
                const structured = normalizeNativeFilterPlanRequirement(value, this.host), array = structured.valueKind === 'Array';
                plan = array ? { Operation: 'replace', Conditions: deserializeNativeJson(structured.getRawText(), { kind: 'array', element: nativeFilterInputJsonType, collection: 'System.Collections.Generic.List`1' }, nativeFilterJsonOptions), Changes: [], Unresolved: [] }
                    : deserializeNativeJson(structured.getRawText(), nativeFilterPlanJsonType, nativeFilterJsonOptions);
                if (plan === null)
                    argument('A structured filter requirement must be an object or condition array.');
                if (array || structured.tryGetProperty('operation') === undefined) {
                    if (mode === 'auto' && current.getArrayLength() !== 0)
                        throw new NativeFilterClarificationError('Specify append, modify or replace for an existing filter.');
                    plan.Operation = mode === 'modify' ? 'update' : mode === 'auto' ? 'create' : mode;
                }
            }
            return await this.apply(state, plan, null, signal);
        }
        catch (error) {
            if (inputError(error))
                return this.failure(path, error);
            throw error;
        }
    }
    async resume(continuationState, childResults, signal) {
        const state = readNativeFilterConfigureState(continuationState);
        try {
            const target = await resolveNativeFilterTarget(this.host, nonnull(state).Path, signal);
            if (state?.BoundListId == null && target.IsLookupControlFilter)
                return { Kind: 'Rejected', Code: 'lookup_filter_requires_reconfiguration', Message: 'This pending lookup filter has no recorded source list. Configure the filter again for the current bound list.' };
            if (childResults.length !== 1 || !childResults[0].IsSuccessful || childResults[0].Artifact?.ArtifactType !== 'data-filter-plan')
                argument('FilterPlanningAgent did not submit a validated plan.');
            const planned = readNativeFilterPlanArtifact(childResults[0].Artifact.Content);
            if (planned === null)
                argument('Missing filter plan.');
            return await this.apply(nonnull(state), planned.Plan, planned.Formulas, signal, target);
        }
        catch (error) {
            if (inputError(error))
                return this.failure(nonnull(state).Path, error);
            throw error;
        }
    }
    approvedDesign() {
        if (this.host.contextKind !== 'AppKnowledge' || this.host.task.TaskInput == null)
            return null;
        try {
            return this.host.readKnowledgeExecutionInput(this.host.task.TaskInput)?.ApprovedDesign ?? null;
        }
        catch (error) {
            if (['JsonException', 'JsonReaderException', 'Text.Json.JsonException', 'Text.Json.JsonReaderException'].includes(nativeFilterExceptionType(error) ?? ''))
                return null;
            throw error;
        }
    }
    async apply(state, plan, formulas, signal, resolvedTarget) {
        const target = resolvedTarget ?? await resolveNativeFilterTarget(this.host, state.Path, signal), bound = state.BoundListId ?? null;
        if (bound !== null && (!target.IsLookupControlFilter || target.ListId !== bound || target.Type !== state.ControlType))
            throw new NativeFilterClarificationError(`The lookup must be bound to the planned source list '${bound}' before applying its filter.`);
        const current = bound !== null && state.Fields !== null && state.CurrentFilter.valueKind === 'Array' && state.CurrentFilter.getArrayLength() > 0 && !['clear', 'replace', 'create'].includes(plan?.Operation ?? '')
            ? normalizeNativeLookupFilterFields(state.CurrentFilter, state.Fields, this.host.hashContext) : state.CurrentFilter;
        const result = applyNativeFilterRawSchema(current, plan, { mode: state.Mode, controlType: state.ControlType, formulas, resolveLookupFields: bound !== null,
            fields: state.Fields,
            fixedKeys: this.host.allocateFilterKeys(), outputSchema: this.host.outputSchema,
            ...(this.host.dateEnvironment === undefined ? {} : { dateEnvironment: this.host.dateEnvironment }) });
        let value = new NativeJsonElement(result.json);
        if (!state.Legacy && state.Fields === null && value.getArrayLength() > 0)
            throw new NativeFilterClarificationError('Field metadata for the bound data source is unavailable; supply source.listId and source.fields from the user-provided field definitions before changing filters.');
        value = new NativeJsonElement(resolveNativeFilterMetadata(value, state.FieldContracts, current, this.host.hashContext));
        validateNativeFilterOutputRawSchema(value, this.host.outputSchema, null, this.host.dateEnvironment);
        if (!state.Legacy)
            await validateNativeFilterFormulas(this.host, value, signal);
        target.set(value);
        const definition = new NativeJsonElement(target.Root.toJsonString());
        await this.host.setDefinitionAsync(definition, signal);
        return { Kind: 'Success', Path: state.Path, Value: value, Operation: plan.Operation, Definition: definition, AllocatedKeys: result.allocatedKeys };
    }
}
