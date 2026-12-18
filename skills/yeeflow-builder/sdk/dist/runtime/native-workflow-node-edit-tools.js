import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes, NativeJsonDictionary, nativeWorkflowNodeElementReferenceJsonType, nativeListObject as n, nativeListEnumerable, parseNativeWorkflowNodeGraph, findNativeWorkflowNodeGraphElement as find, requireNativeWorkflowNodeReference, requireNativeWorkflowNodeOnlyReference, readNativeWorkflowNodeStencil as stencil, removeNativeWorkflowGraphConnection, removeNativeWorkflowGraphElement, NativeWorkflowNodeBoundContent, NativeWorkflowConnectionRemovedContent, NativeWorkflowNodeAliasDetails, NativeWorkflowRequiredNodeDetails, NativeWorkflowNodeHasConnectionsContent, NativeWorkflowNodeRemovedContent } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { saveNativeWorkflowNodeGraphDefinition } from './native-workflow-node-graph-defaults.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildNotNull } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function graphOf(current, services) {
    const definition = current.State.Definition;
    if (definition === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.');
    return parseNativeWorkflowNodeGraph(definition, services.JsonDomHashContext);
}
function copyElements(current) {
    nativeChildNotNull(current.State.Elements, 'dictionary');
    return new NativeJsonDictionary(nativeWorkflowNodeElementReferenceJsonType, current.State.Elements);
}
export async function bindNativeWorkflowLoopBody(services, loopAlias, bodyAlias, ct) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    const loop = requireNativeWorkflowNodeOnlyReference(current.State, loopAlias), body = requireNativeWorkflowNodeOnlyReference(current.State, bodyAlias);
    if (loop.StencilId !== 'Loop' || loop.ContainerId !== null)
        argument('loopAlias must refer to a top-level Loop node.');
    if (body.StencilId !== 'LoopBody' || body.ContainerId !== null)
        argument('bodyAlias must refer to a top-level LoopBody node.');
    const graph = graphOf(current, services), root = n(graph.get('nodes')).asArray();
    for (const node of root)
        if (node instanceof Obj && stencil(node) === 'Loop' && text(node.get('id')) !== loop.Id && text(node.get('bodyRef')) === body.ResourceId)
            argument(`LoopBody '${bodyAlias}' is already bound to another Loop.`);
    find(root, loop.Id).set('bodyRef', Value.create(body.ResourceId, nativeJsonDomTypes.string, undefined, services.JsonDomHashContext));
    await saveNativeWorkflowNodeGraphDefinition(services.AgentContext, services.ContextType, graph, services, ct);
    return new NativeToolExecutionResult(new NativeWorkflowNodeBoundContent(true, loopAlias, bodyAlias, body.ResourceId));
}
export async function removeNativeWorkflowConnection(services, alias, ct) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    const reference = n(requireNativeWorkflowNodeReference(current.State, alias));
    if (reference.StencilId !== 'SequenceFlow')
        argument(`Element '${alias}' is not a SequenceFlow.`);
    const graph = graphOf(current, services), all = n(graph.get('nodes')).asArray();
    removeNativeWorkflowGraphConnection(all, reference.Id);
    const elements = copyElements(current);
    elements.delete(alias);
    const requiredExpressionTargets = [...nativeListEnumerable(current.State.RequiredExpressionTargets)].filter(target => !n(target).startsWith(`${alias}:`));
    await saveNativeWorkflowNodeGraphDefinition(services.AgentContext, services.ContextType, graph, services, ct, elements, null, requiredExpressionTargets);
    return new NativeToolExecutionResult(new NativeWorkflowConnectionRemovedContent(true, alias, services.AgentContext.Current.Version));
}
export async function removeNativeWorkflowNode(services, alias, cascade, ct) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    const reference = n(requireNativeWorkflowNodeReference(current.State, alias));
    if (reference.StencilId === 'SequenceFlow')
        argument('Use workflow_nodes_remove_connection for SequenceFlow elements.');
    if (reference.StencilId === 'LoopBody')
        return NativeToolExecutionResult.Reject('loop_body_requires_loop_removal', `LoopBody '${alias}' cannot be removed independently. Remove its paired Loop instead.`, new NativeWorkflowNodeAliasDetails(alias));
    const graph = graphOf(current, services), all = n(graph.get('nodes')).asArray();
    let required = false;
    for (const type of nativeListEnumerable(current.Requirements.RequiredNodeTypes))
        if (type === reference.StencilId) {
            required = true;
            break;
        }
    if (required) {
        let count = 0;
        for (const node of all)
            if (node instanceof Obj && stencil(node) === reference.StencilId)
                count++;
        if (count <= 1)
            return NativeToolExecutionResult.Reject('required_workflow_node', `Cannot remove the last ${reference.StencilId ?? ''} node because the user explicitly required that node type.`, new NativeWorkflowRequiredNodeDetails(alias, reference.StencilId));
    }
    let pairedBody = null;
    if (reference.StencilId === 'Loop') {
        const bodyRef = text(find(all, reference.Id).get('bodyRef'));
        for (const node of all)
            if (node instanceof Obj && stencil(node) === 'LoopBody' && text(node.get('resourceid')) === bodyRef) {
                pairedBody = node;
                break;
            }
    }
    const pairedBodyId = text(pairedBody?.get('id') ?? null), removedNodeIds = pairedBodyId === null ? new Set([reference.Id]) : new Set([reference.Id, pairedBodyId]);
    const connectionAliases = [];
    for (const [key, value] of nativeListEnumerable(current.State.Elements))
        if (n(value).StencilId === 'SequenceFlow') {
            const flow = find(all, n(value).Id);
            if (removedNodeIds.has(text(flow.get('source')?.get('id') ?? null) ?? '') || removedNodeIds.has(text(flow.get('target')?.get('id') ?? null) ?? '')
                || pairedBodyId !== null && n(value).ContainerId === pairedBodyId)
                connectionAliases.push(key);
        }
    if (connectionAliases.length > 0 && !cascade)
        return new NativeToolExecutionResult(new NativeWorkflowNodeHasConnectionsContent(false, 'node_has_connections', connectionAliases));
    const elements = copyElements(current);
    for (const connectionAlias of connectionAliases) {
        removeNativeWorkflowGraphConnection(all, n(elements.getItem(connectionAlias)).Id);
        elements.delete(connectionAlias);
    }
    const canonicalAliases = [];
    for (const [key, value] of elements)
        if (removedNodeIds.has(n(value).Id) || pairedBodyId !== null && n(value).ContainerId === pairedBodyId)
            canonicalAliases.push(key);
    if (pairedBodyId !== null)
        removeNativeWorkflowGraphElement(all, pairedBodyId);
    removeNativeWorkflowGraphElement(all, reference.Id);
    const canonicalAliasSet = new Set(canonicalAliases), redirectedAliases = [];
    for (const [key, value] of nativeListEnumerable(current.State.AliasTargets))
        if (canonicalAliasSet.has(value))
            redirectedAliases.push(key);
    const removedAliases = [...new Set([...canonicalAliases, ...redirectedAliases])];
    for (const removedAlias of canonicalAliases)
        elements.delete(removedAlias);
    nativeChildNotNull(current.State.AliasTargets, 'dictionary');
    const aliasTargets = new NativeJsonDictionary({ kind: 'string' }, current.State.AliasTargets);
    for (const removedAlias of redirectedAliases)
        aliasTargets.delete(removedAlias);
    const remainingAliases = new Set([...elements.keys(), ...aliasTargets.keys()]);
    const requiredExpressionTargets = [...nativeListEnumerable(current.State.RequiredExpressionTargets)]
        .filter(target => remainingAliases.has(services.SplitString(n(target), ':', 2)[0]));
    await saveNativeWorkflowNodeGraphDefinition(services.AgentContext, services.ContextType, graph, services, ct, elements, aliasTargets, requiredExpressionTargets);
    return new NativeToolExecutionResult(new NativeWorkflowNodeRemovedContent(true, alias, removedAliases, connectionAliases, services.AgentContext.Current.Version));
}
const cancellationParameter = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false };
export class NativeWorkflowNodesBindLoopBodyTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_bind_loop_body';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesBindLoopBodyTool.ToolName; }
    get EventDisplayName() { return 'Bind Loop Body'; }
    get Description() { return 'Bind one top-level Loop to one top-level LoopBody by setting Loop.bodyRef to LoopBody.resourceid. Each LoopBody may be bound to only one Loop.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["loopAlias","bodyAlias"],"properties":{"loopAlias":{"type":"string"},"bodyAlias":{"type":"string"}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((loop, body, ct) => bindNativeWorkflowLoopBody(services, loop, body, ct), [
            { Name: 'loopAlias', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'bodyAlias', ClrType: 'System.String', Description: null, Optional: false }, cancellationParameter,
        ]);
    }
}
export class NativeWorkflowNodesRemoveConnectionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_remove_connection';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesRemoveConnectionTool.ToolName; }
    get EventDisplayName() { return 'Remove Workflow Connection'; }
    get Description() { return 'Remove a SequenceFlow and clean both endpoint references atomically.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["alias"],"properties":{"alias":{"type":"string"}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['connectionId']); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((alias, token) => removeNativeWorkflowConnection(services, alias, token), [
            { Name: 'alias', ClrType: 'System.String', Description: null, Optional: false }, { ...cancellationParameter, Name: 'token' },
        ]);
    }
}
export class NativeWorkflowNodesRemoveNodeTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_remove_node';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesRemoveNodeTool.ToolName; }
    get EventDisplayName() { return 'Remove Workflow Node'; }
    get Description() { return 'Remove a workflow node, optionally cascading through its connected SequenceFlows. A Loop and its paired LoopBody are removed together when the Loop is removed; a LoopBody cannot be removed independently.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["alias","cascade"],"properties":{"alias":{"type":"string"},"cascade":{"type":"boolean"}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['nodeId']); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((alias, cascade, token) => removeNativeWorkflowNode(services, alias, cascade, token), [
            { Name: 'alias', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'cascade', ClrType: 'System.Boolean', Description: null, Optional: false }, { ...cancellationParameter, Name: 'token' },
        ]);
    }
}
