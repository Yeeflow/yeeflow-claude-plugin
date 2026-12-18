import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { NativeJsonDomNode as Node, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, NativeSublistDynamicRequest, NativeSublistDynamicContinuationState, nativeSublistDynamicContinuationJsonType, requireNativeSublistObject as requireObject, throwNativeSublistInvalidData as invalid, deserializeNativeJson } from '../core/index.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeDirectFormulaResolver } from './native-direct-formula.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { getNativeSublistDefinition } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
/** Complete original static ApplyFormulaAsync; takes the whole current definition, never a projected child. */
export async function applyNativeSublistDynamicFormulaAsync(agentContext, childId, type, placement, formula, direct, bindings, ct) {
    const sublist = getNativeSublistDefinition(agentContext.Current, bindings.Support), child = bindings.Dynamic.FindObject(sublist, childId) ?? invalid(`Dynamic child '${childId ?? ''}' no longer exists.`);
    if ((child.get('type')?.getValue(nativeJsonDomTypes.string) ?? null) !== type)
        invalid(`Dynamic child '${childId ?? ''}' changed type before its formula was applied.`);
    const attrs = requireObject(child, 'attrs');
    if (attrs.get('source')?.getValue(nativeJsonDomTypes.string) !== '7')
        invalid(`Dynamic child '${childId ?? ''}' must retain source '7'.`);
    bindings.Dynamic.ApplyFormula(attrs, type, formula);
    await agentContext.SetDefinitionAsync(bindings.SerializeDefaultNodeToElement(sublist), ct);
    return new Result({ configured: true, id: childId, type, source: '7', valueMode: 'formula', placement, direct });
}
export class NativeSublistAddDynamicChildHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ExecuteAsync(configuration = null, ct) {
        const request = NativeSublistDynamicRequest.Parse(configuration), b = this.Context, sublist = getNativeSublistDefinition(b.AgentContext.Current, b.Support), attrs = requireObject(sublist, 'attrs');
        if (attrs.get('list-pattern')?.getValue(nativeJsonDomTypes.string) !== 'dynamic')
            return Result.Reject('sublist_dynamic_layout_required', 'Call sublist_configure_layout before adding a dynamic child so the dynamic Sublist field layout is preserved.');
        const child = await b.Support.LoadDefaultControlSampleAsync(n(request.Type), ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(child);
        if (request.Label !== null)
            child.set('label', Val.create(request.Label, nativeJsonDomTypes.string));
        const childAttrs = requireObject(child, 'attrs');
        childAttrs.set('source', Val.create('7', nativeJsonDomTypes.string));
        childAttrs.remove('obj-f');
        if (request.ValueMode === 'fixed') {
            b.Dynamic.ConfigureFixedValue(childAttrs, request);
            const id = b.Dynamic.AddToLayout(sublist, child, request.Placement, request.ColumnField, request.ParentId);
            await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
            return new Result({ configured: true, id, type: request.Type, source: '7', valueMode: 'fixed', placement: request.Placement });
        }
        const childId = b.Dynamic.AddToLayout(sublist, child, request.Placement, request.ColumnField, request.ParentId);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        if (request.FormulaDirectSource !== null) {
            try {
                const resolution = await b.DirectFormulaResolver.ResolveAsync(request.FormulaDirectSource, ct), formula = Node.parse(resolution.Expression.getRawText(), undefined, {}, b.HashContext)?.asArray() ?? invalid('Direct Formula returned an invalid expression token array.');
                return await applyNativeSublistDynamicFormulaAsync(b.AgentContext, childId, request.Type, request.Placement, formula, true, b, ct);
            }
            catch (error) {
                if (!(error instanceof NativeDirectFormulaBuildError))
                    throw error;
                return Result.Reject(error.Code, error.message, error.Details);
            }
        }
        const formulaTask = (request.FormulaTask ?? '') + ' Return the dynamic control value as a list expression.', sequence = await b.CreateChildAgentSequenceAsync([nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent', UserMessage: formulaTask, DisplayTitle: 'Configure Sublist dynamic control formula', TargetObjectKey: childId })], ct);
        return Result.WaitForChildAgents(sequence, new NativeSublistDynamicContinuationState(childId, request.Type, request.Placement), b.ResultSerializer);
    }
}
export class NativeSublistDynamicChildContinuation {
    AgentContext;
    Bindings;
    constructor(AgentContext, Bindings) {
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
    }
    async ResumeAsync(context, ct) {
        if (n(n(context).ChildResults).length !== 1)
            return Result.Reject('sublist_dynamic_formula_child_result_invalid', 'Dynamic child formula expected exactly one WorkflowFormulaAgent result.');
        const result = n(context.ChildResults[0]);
        if (!result.IsSuccessful || result.Artifact === null)
            return Result.Reject('sublist_dynamic_formula_agent_failed', result.ErrorMessage ?? 'WorkflowFormulaAgent did not produce a formula.');
        if (n(result.Artifact).ArtifactType !== 'workflow-formula-expression')
            return Result.Reject('sublist_dynamic_formula_artifact_invalid', 'Dynamic child formula must be a workflow-formula-expression Artifact.');
        const state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeSublistDynamicContinuationJsonType, 'context');
        if (state === null)
            invalid('Sublist dynamic child formula continuation state is invalid.');
        const formula = Node.parse(n(result.Artifact).Content, undefined, {}, this.Bindings.HashContext)?.asArray() ?? invalid('WorkflowFormulaAgent returned an invalid formula expression.');
        if (formula.count === 0)
            invalid('WorkflowFormulaAgent returned an empty formula expression.');
        return await applyNativeSublistDynamicFormulaAsync(this.AgentContext, state.ChildId, state.Type, state.Placement, formula, false, this.Bindings, ct);
    }
}
export const nativeSublistAddDynamicChildInputSchemaJson = "{\n  \"type\":\"object\", \"additionalProperties\":false, \"required\":[\"configuration\"],\n  \"properties\":{\"configuration\":{\n    \"type\":\"object\", \"additionalProperties\":false,\n    \"required\":[\"type\",\"placement\",\"valueMode\"],\n    \"properties\":{\n      \"type\":{\"type\":\"string\",\"enum\":[\"dynamic-image\",\"dynamic-file\",\"dynamic-user\"]},\n      \"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n      \"placement\":{\"type\":\"string\",\"enum\":[\"item\",\"footer\",\"column\"]},\n      \"columnField\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128,\"description\":\"Required only when placement is column; identifies the column by its primary field.\"},\n      \"parentId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Optional existing container or flex_grid ID inside the selected layout placement.\"},\n      \"valueMode\":{\"type\":\"string\",\"enum\":[\"fixed\",\"formula\"]},\n      \"fixedValues\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":100,\"items\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":4000}},\n      \"formulaTask\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":20000},\n      \"formulaDirectSource\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\"description\":\"Use only when the entire formula is one literal, Workflow variable, Workflow list variable, temporary variable, filter variable, or List field.\",\"properties\":{\"kind\":{\"type\":\"string\",\"enum\":[\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"]},\"value\":{},\"id\":{\"type\":\"string\",\"minLength\":1},\"fieldId\":{\"type\":\"string\",\"minLength\":1}}}\n    },\n    \"allOf\":[\n      {\"if\":{\"properties\":{\"placement\":{\"const\":\"column\"}}},\"then\":{\"required\":[\"columnField\"]}}\n    ]\n  }}\n}";
export const nativeSublistAddDynamicChildParameters = [{ Name: 'configuration', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: null, Optional: true, DefaultValue: null }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeSublistAddDynamicChildTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'sublist_add_dynamic_child';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistAddDynamicChildTool.ToolName; }
    get EventDisplayName() { return 'Add Dynamic Sublist Child'; }
    get Description() { return "Add one source=7 dynamic-image, dynamic-file, or dynamic-user child to an existing dynamic Sublist card, footer, or table column. Use parentId to place the child inside an existing container or flex_grid created for cell/card/footer layout. "; }
    get InputSchemaJson() { return nativeSublistAddDynamicChildInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['configuration.field', 'configuration.type']); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) { const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistAddDynamicChildHandler(execution); const execute = (...args) => handler.ExecuteAsync(...args); return this.bindings.BindHandler(execute, nativeSublistAddDynamicChildParameters); }
    CreateContinuationHandler(context) { const execution = this.bindings.GetExecutionBindings(context); return this.bindings.MaterializeContinuation(new NativeSublistDynamicChildContinuation(execution.AgentContext, execution)); }
}
