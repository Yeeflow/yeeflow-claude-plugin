import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, mapNativeListSequence as select, singleNativeListSequence as single, deserializeNativeJson, nativeDataReportFormulaFieldContextJsonType } from '../core/index.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
export class NativeDataReportFormulaContinuationState {
    Fields;
    NodeId;
    FieldId;
    constructor(Fields = null, NodeId = null, FieldId = null) {
        this.Fields = Fields;
        this.NodeId = NodeId;
        this.FieldId = FieldId;
    }
}
export function nativeDataReportFormulaContinuationStateJsonType() {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportFormulaTool+FormulaContinuationState', constructorParameters: true, members: [
            { name: 'Fields', type: { kind: 'array', element: nativeDataReportFormulaFieldContextJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' }, defaultValue: null },
            { name: 'NodeId', type: { kind: 'string' }, defaultValue: null }, { name: 'FieldId', type: { kind: 'string' }, defaultValue: null },
        ] };
}
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Entire original Formula Handler, Continuation, ParseFields and RequiredString. */
export class NativeDataReportFormulaHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ExecuteAsync(requirement, fields = null, nodeId = null, fieldId = null, cancellationToken) {
        const b = this.Bindings, context = b.Factory, drafts = b.DraftSupport, core = drafts.Bindings.Core;
        let available, draft = null, operation = null, initialDefinition = null;
        try {
            if (nodeId !== null) {
                if (fields !== null)
                    argument('Do not pass fields with nodeId; the Tool derives them.');
                draft = drafts.RequiredDraft(context.AgentContext);
                const formula = single(single(draft.Resource.getProperty('childshapes').enumerateArray(), node => node.getProperty('id').getString() === nodeId).getProperty('properties').getProperty('fields').enumerateArray(), field => field.getProperty('id').getString() === fieldId).getProperty('rules').getProperty('calculated');
                const mode = formula.getArrayLength() === 0 ? 'create' : 'modify';
                operation = await drafts.EnsureOperationAsync(context.AgentContext, nodeId, fieldId, 'formula', mode, cancellationToken);
                draft = drafts.RequiredDraft(context.AgentContext);
                initialDefinition = formula.getArrayLength() === 0 ? null : formula.clone();
                core.ValidateRequirementIdentity(operation, core.HashRequirement(requirement));
                if (operation.AppliedContentHash !== null)
                    return NativeToolExecutionResult.Ok({ applied: true, alreadyApplied: true, nodeId, fieldId });
                if (operation.ChildRunId !== null)
                    argument('This formula has already been delegated; do not create another child for the same target.');
                available = [...select(core.UpstreamFields(draft, nodeId), field => ({ Id: n(field).Id, Name: field.Name, ValueType: field.Type }))];
            }
            else {
                if (context.AgentContext.GetRequired(b.ContextType).DataReportState.Draft !== null || context.AgentContext.GetRequired(b.ContextType).Requirements.UseDraftWorkflow)
                    argument('Use nodeId and fieldId for the registered draft; manual field bindings are forbidden.');
                available = this.ParseFields(fields ?? new NativeJsonElement());
            }
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_formula_fields_invalid', b.ExceptionMessage(error));
        }
        const sequence = await createNativeChildAgentSequence(context, [nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent', OperationKey: operation?.TargetKey ?? null,
                UserMessage: trimBuilderWhitespace(n(requirement)) + ' Return one non-empty Formula expression token array.', DisplayTitle: 'Build Data Report calculated formula', InitialDefinition: initialDefinition,
                AdditionalContextFrames: [b.CreateDataReportFormulaFrame({ Fields: available })] })], cancellationToken);
        if (draft !== null)
            await drafts.BindChildAsync(context.AgentContext, draft.DraftId, n(operation).TargetKey, n(b.SingleValue(sequence.Items)).RunId, core.HashRequirement(requirement), cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDataReportFormulaContinuationState(available, nodeId, fieldId), b.StorageSerializer);
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings;
        if (context.ChildResults.length !== 1)
            return NativeToolExecutionResult.Reject('datareport_formula_result_count_invalid', 'Data Report formula delegation expected exactly one Formula Agent result.');
        const child = context.ChildResults[0];
        if (!n(child).IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('datareport_formula_agent_failed', child.ErrorMessage ?? 'Formula Agent did not produce a Data Report expression.');
        if (child.Artifact.ArtifactType !== 'workflow-formula-expression')
            return NativeToolExecutionResult.Reject('datareport_formula_artifact_invalid', 'Formula Agent returned an unexpected Artifact type.');
        const state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeDataReportFormulaContinuationStateJsonType(), 'default');
        if (state === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Data Report formula continuation state is invalid.');
        if (state.NodeId !== null) {
            try {
                const applied = await b.Integrator.ApplyArtifactAsync(context.AgentContext, child.Artifact, `${state.NodeId}/${state.FieldId ?? ''}`, cancellationToken);
                return NativeToolExecutionResult.Ok({ applied: true, nodeId: state.NodeId, fieldId: state.FieldId, stateChanged: applied.StateChanged });
            }
            catch (error) {
                if (!b.ExceptionIs(error, 'ArgumentException') && !b.ExceptionIs(error, 'JsonException'))
                    throw error;
                return NativeToolExecutionResult.Reject('datareport_formula_artifact_invalid', b.ExceptionMessage(error));
            }
        }
        let formula;
        try {
            const document = new NativeJsonDocument(child.Artifact.Content);
            try {
                formula = document.rootElement.clone();
                if (formula.valueKind !== 'Array' || formula.getArrayLength() === 0)
                    argument('Formula Agent must return a non-empty expression token array.');
                if (state.Fields !== null)
                    b.DraftSupport.Bindings.Graph.Core.ValidateFormulaFields(formula, new Set(select(state.Fields, field => n(field).Id)));
            }
            finally {
                document.dispose();
            }
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'ArgumentException') && !b.ExceptionIs(error, 'JsonException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_formula_artifact_invalid', b.ExceptionMessage(error));
        }
        return NativeToolExecutionResult.Ok({ formula, fields: state.Fields ?? [], instruction: 'Copy formula verbatim. These fields are the exact upstream bindings used by this result; retain their IDs in the graph. Do not regenerate field IDs or re-delegate merely to rename them.' });
    }
    ParseFields(fields) {
        if (fields.valueKind !== 'Array' || fields.getArrayLength() === 0)
            argument('At least one immediate-upstream field is required.');
        const ids = new Set();
        return [...select(fields.enumerateArray(), field => { const id = this.RequiredString(field, 'id'); if (ids.has(id))
                argument(`Duplicate upstream field ID '${id}'.`); ids.add(id); return { Id: id, Name: this.RequiredString(field, 'name'), ValueType: this.RequiredString(field, 'valueType') }; })];
    }
    RequiredString(value, property) {
        const item = value.valueKind === 'Object' ? value.tryGetProperty(property) : undefined;
        return item !== undefined && item.valueKind === 'String' && !isBuilderWhitespace(item.getString()) ? item.getString() : argument(`Each formula field requires non-empty '${property}'.`);
    }
}
export const nativeDataReportFormulaDraftInputSchema = '{"type":"object","additionalProperties":false,"required":["requirement","nodeId","fieldId"],"properties":{"requirement":{"type":"string","minLength":1},"nodeId":{"type":"string","minLength":1},"fieldId":{"type":"string","minLength":1}}}';
export const nativeDataReportFormulaInputSchema = '{"type":"object","additionalProperties":false,"required":["requirement"],"anyOf":[{"required":["nodeId","fieldId"]},{"required":["fields"]}],"properties":{"requirement":{"type":"string","minLength":1,"maxLength":20000},"nodeId":{"type":"string","minLength":1},"fieldId":{"type":"string","minLength":1},"fields":{"description":"Legacy runs only; omit when using the graph draft.","type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["id","name","valueType"],"properties":{"id":{"type":"string","minLength":1},"name":{"type":"string","minLength":1},"valueType":{"type":"string","minLength":1}}}}}}';
export const nativeDataReportFormulaParameters = [{ Name: 'requirement', ClrType: 'System.String', Description: 'Complete calculation semantics and expected result; do not prescribe token syntax.', Optional: false },
    { Name: 'fields', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Legacy runs only; omit for a registered graph draft.', Optional: true, DefaultValue: null },
    { Name: 'nodeId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { Name: 'fieldId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeDataReportFormulaTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_build_formula';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportFormulaTool.ToolName; }
    get EventDisplayName() { return 'Build Data Report Formula'; }
    get Description() { return 'Build and automatically apply one Field Settings formula in the registered draft. Pass requirement, nodeId and fieldId; the Tool derives upstream fields. Never submit fields or copy Formula tokens yourself.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportFormulaInputSchema; }
    GetInputSchemaJson(context) { const b = this.Operations.GetExecutionBindings(context); return !b.Factory.AgentContext.GetRequired(b.ContextType).Requirements.UseDraftWorkflow && b.Factory.AgentContext.GetRequired(b.ContextType).DataReportState.Draft === null ? this.InputSchemaJson : nativeDataReportFormulaDraftInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportFormulaHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportFormulaParameters); }
    CreateContinuationHandler(context) { return this.Operations.BindContinuation(new NativeDataReportFormulaHandler(this.Operations.GetExecutionBindings(context))); }
}
