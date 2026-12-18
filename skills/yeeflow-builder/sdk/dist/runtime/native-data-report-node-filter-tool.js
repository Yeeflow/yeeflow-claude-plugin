import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, deserializeNativeJson, nativeDataListMetadataJsonTypes } from '../core/index.js';
import { NativeDataReportNodePropertyAgentContext, bindNativeDataReportNodePropertyStateInterface } from './native-data-report-node-property-context.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
export class NativeDataReportNodeFilterState {
    Current;
    Mode;
    LiteralOnly;
    Fields;
    constructor(Current, Mode, LiteralOnly, Fields) {
        this.Current = Current;
        this.Mode = Mode;
        this.LiteralOnly = LiteralOnly;
        this.Fields = Fields;
    }
}
export const nativeDataReportNodeFilterStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportNodeFilterTool+FilterState', constructorParameters: true, members: [
        { name: 'Current', type: { kind: 'json-element' } }, { name: 'Mode', type: { kind: 'string' } }, { name: 'LiteralOnly', type: { kind: 'boolean' } },
        { name: 'Fields', type: { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
/** Entire original node filter ExecuteAsync/Continuation, using the actual complete FilterPlanning handler/core. */
export class NativeDataReportNodeFilterHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ExecuteAsync(requirement, mode = null, ct) {
        const b = this.Bindings, context = b.Factory, agent = context.AgentContext.GetRequired(b.ContextType), node = agent.NodePropertyState.Definition;
        if (requirement === null || isBuilderWhitespace(requirement) || node === null || node.getProperty('id').getString() !== agent.Requirements.TargetNodeId)
            return NativeToolExecutionResult.Reject('INVALID_ARGUMENT', 'A filter requirement and a trusted target node are required.');
        const stencil = node.getProperty('stencil').getProperty('id').getString();
        if (stencil !== 'filter' && stencil !== 'input')
            return NativeToolExecutionResult.Reject('INVALID_ARGUMENT', 'The current node does not support filter conditions.');
        const current = node.getProperty('properties').getProperty('conditions');
        mode ??= current.getArrayLength() === 0 ? 'create' : 'modify';
        if (mode !== 'create' && mode !== 'modify' && mode !== 'replace' && mode !== 'append' && mode !== 'delete')
            return NativeToolExecutionResult.Reject('INVALID_ARGUMENT', 'Unsupported filter edit mode.');
        const fields = agent.Requirements.FilterFields;
        if (n(fields).length === 0)
            return NativeToolExecutionResult.Reject('datareport_filter_fields_invalid', 'No trusted filter fields are available for this node.');
        const literalOnly = stencil === 'filter', sequence = await createNativeChildAgentSequence(context, [b.FilterPlanning.CreateRequest(b.SerializeDefaultStringToElement(requirement), mode, current, literalOnly, fields)], ct);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDataReportNodeFilterState(current, mode, literalOnly, fields), b.StorageSerializer);
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings;
        let artifact;
        if (context.ChildResults.length !== 1 || !n(context.ChildResults[0]).IsSuccessful || n(context.ChildResults[0].Task).AgentType !== 'FilterPlanningAgent'
            || (artifact = context.ChildResults[0].Artifact) === null || artifact.ArtifactType !== 'data-filter-plan')
            return NativeToolExecutionResult.Reject('datareport_filter_agent_failed', context.ChildResults[0]?.ErrorMessage ?? 'FilterPlanningAgent did not return a filter plan.');
        const state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeDataReportNodeFilterStateJsonType, 'default');
        try {
            const [conditions, filters] = b.FilterPlanning.Bindings.Core.Compile(artifact.Content, n(state).Current, state.Mode, state.LiteralOnly, state.Fields);
            await context.AgentContext.UpdateStateAsync(b.ContextType, agent => bindNativeDataReportNodePropertyStateInterface(agent.Bindings.State.WithRecord(agent.State, () => ({ CompiledConditions: conditions, CompiledFilters: filters })), agent.Bindings.State), cancellationToken);
            return filters === null ? NativeToolExecutionResult.Ok({ conditions }) : NativeToolExecutionResult.Ok({ conditions, filters });
        }
        catch (error) {
            if (!['ArgumentException', 'JsonException', 'FilterClarificationException'].some(family => b.ExceptionIs(error, family)))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_filter_artifact_invalid', b.ExceptionMessage(error));
        }
    }
}
export const nativeDataReportNodeFilterParameters = [{ Name: 'requirement', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'mode', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeDataReportNodeFilterTool extends NativeAIBuilderTool {
    Operations;
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return 'datareport_edit_node_filter'; }
    get EventDisplayName() { return 'Edit Data Report Node Filter'; }
    get Description() { return 'Plan and compile filter conditions for the current node. Pass the confirmed filter requirement and optional mode (modify, replace, append, delete). Use the returned properties verbatim for conditions and filters.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportNodeFilterHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportNodeFilterParameters); }
    CreateContinuationHandler(context) { return this.Operations.BindContinuation(new NativeDataReportNodeFilterHandler(this.Operations.GetExecutionBindings(context))); }
}
