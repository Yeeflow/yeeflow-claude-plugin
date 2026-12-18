import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeJsonDomArray, NativeJsonDomObject, nativeJsonDomTypes, parseNativeWorkflowNodeGraph, readNativeWorkflowNodeStencil, removeNativeWorkflowGraphConnection, removeNativeWorkflowGraphElement, synchronizeNativeWorkflowTaskOutcomeConditions, } from '../core/index.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { saveNativeWorkflowNodeGraphDefinition } from './native-workflow-node-graph-defaults.js';
import { layoutNativeWorkflowNodes } from './native-workflow-node-layout.js';
import { validateNativeWorkflowNodesFromAccessor } from './native-workflow-node-validation.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
function graphText(element, property) {
    return element.get(property)?.getValue(nativeJsonDomTypes.string) ?? null;
}
export async function finalizeNativeWorkflowNodes(catalog, accessor, layoutServices, validationServices, signal) {
    signal?.throwIfAborted();
    const current = getInitializedNativeWorkflowNodeContext(accessor, layoutServices.ContextType);
    if (current.Requirements.IsDesignerDraft)
        return NativeToolExecutionResult.Reject('workflow_node_not_finalized', 'Use Designer draft validation for a Designer draft.');
    const graph = parseNativeWorkflowNodeGraph(current.State.Definition, current.Bindings.JsonDomHashContext);
    const root = graph.get('nodes');
    if (!(root instanceof NativeJsonDomArray))
        return NativeToolExecutionResult.Reject('workflow_node_not_finalized', 'Workflow graph must contain a node array.');
    const elements = [...root].filter((element) => element instanceof NativeJsonDomObject);
    const bodyIds = new Set(elements.filter(element => readNativeWorkflowNodeStencil(element) === 'LoopBody')
        .map(element => graphText(element, 'resourceid') ?? ''));
    const orphanLoops = new Set();
    const incidentFlows = new Set();
    if (!current.Requirements.RequiredNodeTypes?.includes('Loop')) {
        for (const element of elements) {
            if (readNativeWorkflowNodeStencil(element) !== 'Loop' || bodyIds.has(graphText(element, 'bodyRef') ?? ''))
                continue;
            const id = graphText(element, 'id');
            if (!id)
                continue;
            orphanLoops.add(id);
            for (const flow of elements) {
                if (!(flow instanceof NativeJsonDomObject) || readNativeWorkflowNodeStencil(flow) !== 'SequenceFlow')
                    continue;
                const from = flow.get('source')?.asObject(), to = flow.get('target')?.asObject();
                if ((!from || graphText(from, 'id') !== id) && (!to || graphText(to, 'id') !== id))
                    continue;
                const flowId = graphText(flow, 'id');
                if (flowId)
                    incidentFlows.add(flowId);
            }
        }
    }
    for (const id of incidentFlows)
        removeNativeWorkflowGraphConnection(root, id);
    for (const id of orphanLoops)
        removeNativeWorkflowGraphElement(root, id);
    synchronizeNativeWorkflowTaskOutcomeConditions(root, layoutServices.Outcomes);
    const retained = new Map([...(current.State.Elements ?? [])].filter(([, value]) => !value?.Id
        || (!orphanLoops.has(value.Id) && !incidentFlows.has(value.Id))));
    await saveNativeWorkflowNodeGraphDefinition(accessor, layoutServices.ContextType, graph, layoutServices, signal, retained);
    const layout = await layoutNativeWorkflowNodes(layoutServices, catalog, accessor, signal);
    if (layout.Status !== NativeToolExecutionStatus.Completed)
        return layout;
    const validation = await validateNativeWorkflowNodesFromAccessor(catalog, accessor, layoutServices.ContextType, validationServices, signal);
    if (validation.Status !== NativeToolExecutionStatus.Completed)
        return validation;
    return NativeToolExecutionResult.CompleteAgent('Workflow node graph layout and validation completed.', validation.Content, validation.StructData);
}
export class NativeWorkflowNodesFinalizeTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_finalize';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesFinalizeTool.ToolName; }
    get EventDisplayName() { return 'Finalize Workflow Nodes'; }
    get Description() { return 'Apply workflow layout and validate the resulting graph. Run after graph edits and required node delegations.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindHandler(signal => finalizeNativeWorkflowNodes(this.bindings.GetResourceCatalog(context), this.bindings.GetAgentContext(context), this.bindings.GetLayoutServices(context), this.bindings.GetServices(context), signal), [{ Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false }]);
    }
}
