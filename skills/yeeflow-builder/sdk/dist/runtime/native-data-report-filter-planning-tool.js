import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { deserializeNativeJson, nativeFilterJsonOptions, nativeFilterPlanArtifactJsonType, validateNativeFilterLiteralPlan, nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, singleNativeListSequence as single, NativeDataReportFilterContinuationState, NativeDataReportFilterPlanningCore, nativeDataReportFilterContinuationStateJsonType } from '../core/index.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Complete original Handler and Continuation; dispatch and integration use the actual shared runtime classes. */
export class NativeDataReportFilterPlanningHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    CreateRequest(requirement, mode, current, literalOnly, fields, operationKey = null) {
        const b = this.Bindings;
        return nativeChildAgentRequest({ AgentType: 'FilterPlanningAgent', OperationKey: operationKey,
            UserMessage: b.SerializeFilterMessage({ requirement, mode, currentFilter: current, controlType: 'datareport', allowFormulaOperands: !literalOnly, fieldMetadata: fields }),
            DisplayTitle: 'Plan Data Report filter', AdditionalContextFrames: literalOnly ? [] : [b.CreateDataReportFormulaFrame({ Fields: [...select(fields, field => ({ Id: n(field).FieldName, Name: field.DisplayName, ValueType: field.Type }))] })] });
    }
    async ExecuteAsync(requirement, fields = null, target = null, nodeId = null, mode = null, cancellationToken) {
        const b = this.Bindings, context = b.Factory, core = b.Core, drafts = b.DraftSupport;
        let metadata, draft = null, operation = null;
        try {
            if (nodeId !== null) {
                if (fields !== null || target !== null)
                    argument('Pass nodeId and requirement only; fields and target are derived by the Tool.');
                draft = drafts.RequiredDraft(context.AgentContext);
                const currentFilter = single(draft.Resource.getProperty('childshapes').enumerateArray(), node => node.getProperty('id').getString() === nodeId).getProperty('properties').getProperty('conditions');
                const mutationMode = mode ?? (currentFilter.getArrayLength() === 0 ? 'create' : 'modify');
                if (mutationMode !== 'create' && mutationMode !== 'modify' && mutationMode !== 'replace' && mutationMode !== 'append' && mutationMode !== 'delete')
                    argument('mode must be modify, replace, append or delete.');
                operation = await drafts.EnsureOperationAsync(context.AgentContext, nodeId, null, 'filter', mutationMode, cancellationToken);
                draft = drafts.RequiredDraft(context.AgentContext);
                drafts.Bindings.Core.ValidateRequirementIdentity(operation, drafts.Bindings.Core.HashRequirement(drafts.Bindings.Core.Primitives.SerializeDefault(requirement, { kind: 'json-element' })));
                if (operation.AppliedContentHash !== null)
                    return NativeToolExecutionResult.Ok({ applied: true, alreadyApplied: true, nodeId });
                if (operation.ChildRunId !== null)
                    argument('This filter has already been delegated; do not create another child for the same target.');
                target = n(single(draft.Nodes, node => n(node).NodeId === nodeId)).Stencil === 'input' ? 'datasource' : 'data-filter';
                metadata = [...source(drafts.Bindings.Core.FilterFields(draft, nodeId))];
            }
            else {
                if (context.AgentContext.GetRequired(b.ContextType).DataReportState.Draft !== null || context.AgentContext.GetRequired(b.ContextType).Requirements.UseDraftWorkflow)
                    argument('Use nodeId for the registered draft; manual field bindings are forbidden.');
                if (target !== 'datasource' && target !== 'data-filter')
                    argument('target must be datasource or data-filter.');
                metadata = [...select(core.ParseFields(fields ?? new NativeJsonElement()), field => field.Metadata)];
            }
        }
        catch (error) {
            if (!core.Primitives.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_filter_fields_invalid', core.Primitives.ExceptionMessage(error));
        }
        const current = nodeId === null ? core.Primitives.SerializeDefaultObjectToElement([]) : single(n(draft).Resource.getProperty('childshapes').enumerateArray(), node => node.getProperty('id').getString() === nodeId).getProperty('properties').getProperty('conditions').clone();
        const sequence = await createNativeChildAgentSequence(context, [this.CreateRequest(requirement, operation?.Mode ?? 'create', current, target === 'data-filter', metadata, operation?.TargetKey ?? null)], cancellationToken);
        if (draft !== null)
            await drafts.BindChildAsync(context.AgentContext, draft.DraftId, n(operation).TargetKey, n(core.Primitives.SingleValue(sequence.Items)).RunId, drafts.Bindings.Core.HashRequirement(drafts.Bindings.Core.Primitives.SerializeDefault(requirement, { kind: 'json-element' })), cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDataReportFilterContinuationState(target, metadata, nodeId), b.StorageSerializer);
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, core = b.Core;
        if (context.ChildResults.length !== 1 || !n(context.ChildResults[0]).IsSuccessful || context.ChildResults[0].Artifact?.ArtifactType !== 'data-filter-plan')
            return NativeToolExecutionResult.Reject('datareport_filter_agent_failed', 'FilterPlanningAgent did not produce a validated Data Report filter plan.');
        const artifact = context.ChildResults[0].Artifact, state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeDataReportFilterContinuationStateJsonType, nativeFilterJsonOptions);
        if (state === null)
            invalidData('Data Report filter continuation state is invalid.');
        if (state.NodeId !== null) {
            try {
                const applied = await b.Integrator.ApplyArtifactAsync(context.AgentContext, artifact, state.NodeId, cancellationToken);
                return NativeToolExecutionResult.Ok({ applied: true, nodeId: state.NodeId, stateChanged: applied.StateChanged });
            }
            catch (error) {
                if (!core.Primitives.ExceptionIs(error, 'ArgumentException') && !core.Primitives.ExceptionIs(error, 'JsonException'))
                    throw error;
                return NativeToolExecutionResult.Reject('datareport_filter_artifact_invalid', core.Primitives.ExceptionMessage(error));
            }
        }
        const planned = deserializeNativeJson(artifact.Content, nativeFilterPlanArtifactJsonType, nativeFilterJsonOptions);
        if (planned === null)
            invalidData('FilterPlanningAgent returned an invalid filter plan.');
        if (state.Target === 'data-filter') {
            try {
                validateNativeFilterLiteralPlan(planned);
            }
            catch (error) {
                if (!core.Primitives.ExceptionIs(error, 'ArgumentException'))
                    throw error;
                return NativeToolExecutionResult.Reject('datareport_filter_formula_disabled', core.Primitives.ExceptionMessage(error));
            }
        }
        const conditions = core.Mutation.Apply(core.Primitives.SerializeDefaultObjectToElement([]), planned.Plan, 'create', 'datareport', planned.Formulas, state.Fields);
        core.Mutation.ValidateOutput(conditions);
        const fields = [...select(state.Fields, field => ({ id: n(field).FieldName, name: field.DisplayName, type: field.Type, rules: field.Rules }))];
        if (state.Target === 'datasource')
            return NativeToolExecutionResult.Ok({ conditions, fields, instruction: 'Copy conditions verbatim. These bindings use authoritative List fieldNames, not component output IDs; never replace them with generated field IDs.' });
        let filters;
        try {
            filters = core.ProjectRuntimeFilters(conditions);
        }
        catch (error) {
            if (!core.Primitives.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_runtime_filter_group_unsupported', core.Primitives.ExceptionMessage(error));
        }
        return NativeToolExecutionResult.Ok({ conditions, filters, fields, instruction: 'Copy conditions and filters verbatim. These fields are the exact upstream bindings used by this result; retain their IDs in the graph. Do not regenerate field IDs or re-delegate merely to rename them.' });
    }
}
export const nativeDataReportFilterPlanningDraftInputSchema = '{"type":"object","additionalProperties":false,"required":["requirement","nodeId"],"properties":{"requirement":{},"nodeId":{"type":"string","minLength":1},"mode":{"type":"string","enum":["modify","replace","append","delete"]}}}';
export const nativeDataReportFilterPlanningInputSchema = '{"type":"object","additionalProperties":false,"required":["requirement"],"anyOf":[{"required":["nodeId"]},{"required":["target","fields"]}],"properties":{"nodeId":{"type":"string","minLength":1},"mode":{"type":"string","enum":["modify","replace","append","delete"]},"target":{"type":"string","enum":["datasource","data-filter"]},"requirement":{"description":"Natural-language or structured semantic filter requirement."},"fields":{"description":"Legacy runs only; omit for a registered draft.","type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["id","name","type"],"properties":{"id":{"type":"string","minLength":1},"name":{"type":"string","minLength":1},"type":{"type":"string","minLength":1},"rules":{"type":"object"}}}}}}';
export const nativeDataReportFilterPlanningParameters = [
    { Name: 'requirement', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete filter semantics.', Optional: false },
    { Name: 'fields', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Legacy runs only; omit for a registered draft.', Optional: true, DefaultValue: null },
    { Name: 'target', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { Name: 'nodeId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
    { Name: 'mode', ClrType: 'System.String', Description: 'Existing filters default to modify and empty/new filters default to create. Use replace/append/delete only when the approved requirement explicitly calls for that operation.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Complete Tool metadata, dynamic schema, event, handler and continuation factories. */
export class NativeDataReportFilterPlanningTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_plan_filter';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportFilterPlanningTool.ToolName; }
    get EventDisplayName() { return 'Plan Data Report Filter'; }
    get Description() { return 'Build and automatically apply conditions for one registered draft component. Data Filter right operands currently support fixed values only; Formula delegation is disabled for them. Pass nodeId and requirement only; the Tool derives the Data Source/List fieldNames or Data Filter/upstream output IDs and types. Never submit fields or copy filter tokens yourself.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportFilterPlanningInputSchema; }
    GetInputSchemaJson(context) {
        const b = this.Operations.GetExecutionBindings(context);
        return !b.Factory.AgentContext.GetRequired(b.ContextType).Requirements.UseDraftWorkflow && b.Factory.AgentContext.GetRequired(b.ContextType).DataReportState.Draft === null ? this.InputSchemaJson : nativeDataReportFilterPlanningDraftInputSchema;
    }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportFilterPlanningHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportFilterPlanningParameters); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateContinuationHandler(context) { return this.Operations.BindContinuation(new NativeDataReportFilterPlanningHandler(this.Operations.GetExecutionBindings(context))); }
}
