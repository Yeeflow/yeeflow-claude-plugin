import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, concatNativeListSequence as concat, parseNativeWorkflowNodeGraph, readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeHeight as height, nativeWorkflowNodeWidth as width, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY, nativeWorkflowNodeTop as top, nativeWorkflowDefaultNodeHeight, findNativeWorkflowDirectTaskOutcomeRoutingErrors, materializeNativeWorkflowGuidFields, NativeWorkflowNodeLayoutFlowTopology, NativeWorkflowNodeLayoutGateways, NativeWorkflowNodeLayoutWrapping, NativeWorkflowNodeLayoutRejection, NativeWorkflowNodeLayoutOverlays, NativeWorkflowNodeLayoutGatewayRouting, NativeWorkflowNodeLayoutObstacleRouting, NativeWorkflowNodeLayoutReverseRouting, NativeWorkflowStructuredGatewayMergeRegion as MergeRegion, setNativeWorkflowNodeLayoutCoordinate as coordinate, nativeWorkflowLayoutAliasOf as aliasOf } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { saveNativeWorkflowNodeGraphDefinition } from './native-workflow-node-graph-defaults.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (node) => n(n(node).get('id')).getValue(nativeJsonDomTypes.string);
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
/** Complete original LayoutAsync; original retry recursion goes through this same function. */
export async function layoutNativeWorkflowNodes(services, catalog, accessor, ct) {
    const current = getInitializedNativeWorkflowNodeContext(accessor, services.ContextType);
    const graph = parseNativeWorkflowNodeGraph(n(current.State.Definition), current.Bindings.JsonDomHashContext);
    const result = await arrangeNativeWorkflowGraph(graph, current, services, required => ensureNativeWorkflowRejectEndCapacity(services, catalog, accessor, current, graph, required, ct));
    if (result === null)
        return await layoutNativeWorkflowNodes(services, catalog, accessor, ct);
    if (result.Status !== NativeToolExecutionStatus.Completed)
        return result;
    const updated = services.SerializeDefaultNodeToElement(graph);
    await n(accessor).UpdateStateAsync(services.ContextType, context => context.State.With({ Definition: updated }), ct);
    return result;
}
/** Shared layout pass. A null result requests a restart after adding rejection ends. */
export async function arrangeNativeWorkflowGraph(graph, current, services, ensureRejectCapacity) {
    const p = services.Primitives, all = n(graph.get('nodes')).asArray();
    const nodes = [...where(select(all, item => n(item).asObject()), node => stencil(node) !== 'SequenceFlow')], flows = [...where(select(all, item => n(item).asObject()), node => stencil(node) === 'SequenceFlow')];
    if (nodes.length === 0)
        throw new NativeChildRuntimeError('InvalidOperationException', 'The workflow node graph contains no nodes.');
    const aliases = p.ToOrdinalDictionary(n(current.State).Elements, pair => n(pair[1]).Id, pair => pair[0], p.StringType), errors = findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes, flows, p.AsOrdinalStringReadonlyMap(aliases), services.Outcomes);
    if (errors.length > 0)
        return NativeToolExecutionResult.Reject('workflow_routing_invalid', 'Workflow task outcome routing must be valid before layout.', { errors });
    const topology = new NativeWorkflowNodeLayoutFlowTopology(p, services.Outcomes), gateways = new NativeWorkflowNodeLayoutGateways(p), wrapping = new NativeWorkflowNodeLayoutWrapping(p, services.Outcomes), rejection = new NativeWorkflowNodeLayoutRejection(p, services.Outcomes), overlays = new NativeWorkflowNodeLayoutOverlays(p, services.Outcomes), gatewayRouting = new NativeWorkflowNodeLayoutGatewayRouting(p), obstacles = new NativeWorkflowNodeLayoutObstacleRouting(p), reverse = new NativeWorkflowNodeLayoutReverseRouting(p);
    const roots = [...where(nodes, node => stencil(node) !== 'LoopBody')], byId = p.ToOrdinalDictionary(roots, id, node => node, p.Types.Node), rejectIds = p.CreateOrdinalStringSet(select(where(flows, flow => topology.IsRejectEndFlow(flow, byId)), targetId)), connected = p.CreateOrdinalStringSet(select(where(select(flows, flow => text(flow.get('target')?.get('id') ?? null)), value => value !== null), value => value)), deferred = p.CreateOrdinalStringSet(where(select(where(roots, node => stencil(node) === 'EndRejectEvent'), id), identity => rejectIds.Contains(identity) || !connected.Contains(identity))), layoutNodes = [...where(roots, node => !deferred.Contains(id(node)))], layoutIds = p.CreateOrdinalStringSet(select(layoutNodes, id));
    const layoutFlows = [...where(flows, flow => { const source = text(flow.get('source')?.get('id') ?? null), target = text(flow.get('target')?.get('id') ?? null); return source !== null && target !== null && layoutIds.Contains(source) && layoutIds.Contains(target) && !topology.IsRejectEndFlow(flow, byId); })], feedback = topology.FindFeedbackFlows(layoutNodes, layoutFlows, byId, current);
    const retryGroups = where(p.GroupByString(where(feedback, flow => !topology.IsLoopFeedbackFlow(flow, byId)), sourceId, 'default'), group => !any(flows, flow => sourceId(flow) === group.Key && !p.ContainsNode(feedback, flow)));
    const retry = p.ToOrdinalDictionary(retryGroups, group => group.Key, group => targetId(p.First(p.OrderBy(group, flow => aliasOf(current, byId.Get(targetId(flow))), 'ordinal-string'))), p.StringType), incoming = p.ToOrdinalDictionary(layoutNodes, id, () => 0, p.Types.Int32), outgoing = p.ToOrdinalDictionary(layoutNodes, id, () => [], p.Types.StringList);
    for (const flow of layoutFlows) {
        const source = sourceId(flow), target = targetId(flow);
        if (p.ContainsNode(feedback, flow))
            continue;
        if (byId.ContainsKey(source) && byId.ContainsKey(target)) {
            outgoing.Get(source).push(target);
            incoming.Set(target, p.AddInt32Unchecked(incoming.Get(target), 1));
        }
    }
    const incomingStarts = [...where(layoutNodes, node => stencil(node) === 'StartNoneEvent' && any(layoutFlows, flow => text(flow.get('target')?.get('id') ?? null) === id(node)))];
    if (incomingStarts.length > 0) {
        const labels = [...p.OrderBy(select(incomingStarts, node => aliasOf(current, node)), value => value, 'ordinal-string')].join("', '");
        throw new NativeChildRuntimeError('InvalidOperationException', `StartNoneEvent node(s) '${labels}' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent.`);
    }
    const level = p.ToOrdinalDictionary(layoutNodes, id, () => 0, p.Types.Int32), queue = p.CreateStringQueue(p.OrderBy(select(where(incoming, pair => pair[1] === 0), pair => pair[0]), value => value, 'ordinal-string')), remaining = p.CloneInt32OrdinalDictionary(incoming), visited = p.CreateOrdinalStringSet();
    while (queue.Count > 0) {
        const identity = queue.Dequeue();
        if (!visited.Add(identity))
            continue;
        for (const target of outgoing.Get(identity)) {
            level.Set(target, Math.max(level.Get(target), p.AddInt32Unchecked(level.Get(identity), 1)));
            const left = p.SubtractInt32Unchecked(remaining.Get(target), 1);
            remaining.Set(target, left);
            if (left === 0)
                queue.Enqueue(target);
        }
    }
    if (visited.Count !== layoutNodes.length)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow layout could not resolve cyclic dependencies.');
    let regions = gateways.GetStructuredGatewayRegions(layoutFlows, feedback, byId, level, retry, current);
    const maxLevel = p.MaxInt32(p.DefaultIfEmptyInt32(level.Values), value => value), layerX = p.CreateInt32Dictionary(p.Types.Double);
    layerX.Set(0, 100);
    for (let index = 1; index <= maxLevel; index++) {
        const maxFanIn = p.MaxInt32(p.DefaultIfEmptyInt32(select(where(layoutNodes, node => level.Get(id(node)) === index), node => incoming.Get(id(node)))), value => value), expansion = Math.max(0, p.SubtractInt32Unchecked(maxFanIn, 2)) * 36;
        layerX.Set(index, layerX.Get(index - 1) + 280 + expansion);
    }
    const components = topology.GetOrderedComponents(layoutNodes, layoutFlows, current);
    let componentCenter = 400, previousSpan = 0;
    for (const component of components) {
        const maxNodes = p.MaxInt32(p.DefaultIfEmptyInt32Value(select(p.GroupByInt32(component, node => level.Get(id(node))), group => p.CountAll(group)), 1), value => value), span = p.SubtractInt32Unchecked(maxNodes, 1) * 180 + nativeWorkflowDefaultNodeHeight;
        if (previousSpan > 0)
            componentCenter += previousSpan / 2 + 140 + span / 2;
        for (const layer of p.OrderBy(p.GroupByInt32(component, node => level.Get(id(node))), group => group.Key, 'int32')) {
            const ordered = [...p.ThenBy(p.OrderBy(where(layer, node => !retry.ContainsKey(id(node))), preferredY, 'double'), node => aliasOf(current, node), 'ordinal-string')], preferred = [...select(ordered, preferredY)], positions = [...preferred];
            for (let index = 1; index < positions.length; index++)
                positions[index] = Math.max(p.ArrayGet(positions, index), p.ArrayGet(positions, index - 1) + Math.max(180, height(p.ArrayGet(ordered, index - 1), p) + 60));
            const offset = positions.length === 0 ? 0 : p.AverageDouble(positions, value => value) - p.AverageDouble(preferred, value => value);
            for (let index = 0; index < ordered.length; index++) {
                const node = p.ArrayGet(ordered, index), position = new Obj([], undefined, p.HashContext);
                position.set('x', Value.create(layerX.Get(layer.Key), nativeJsonDomTypes.double, undefined, p.HashContext));
                position.set('y', Value.create(p.ArrayGet(positions, index) - offset, nativeJsonDomTypes.double, undefined, p.HashContext));
                node.set('position', position);
            }
            function preferredY(node) { const identity = id(node), predecessors = [...select(where(layoutFlows, flow => !p.ContainsNode(feedback, flow) && targetId(flow) === identity), flow => overlays.Geometry.PositionY(byId.Get(sourceId(flow))))]; return predecessors.length === 0 ? componentCenter : p.AverageDouble(predecessors, value => value); }
        }
        previousSpan = span;
    }
    gateways.ApplyFanOutLaneAnchors(layoutFlows, feedback, byId, level, retry, current, 180);
    const sequential = wrapping.TryApplySequentialBackbone(layoutNodes, layoutFlows, flows, feedback, byId, current);
    overlays.ApplyFeedbackLoopLanes(layoutNodes, feedback, byId, 180);
    let retryY = p.MinDouble(p.DefaultIfEmptyDouble(select(where(layoutNodes, node => !retry.ContainsKey(id(node))), node => overlays.Geometry.PositionY(node)), 400), value => value) - 180;
    for (const [retryId, target] of p.OrderBy(retry, pair => aliasOf(current, byId.Get(pair[0])), 'ordinal-string')) {
        const node = byId.Get(retryId), position = new Obj([], undefined, p.HashContext);
        position.set('x', Value.create(n(n(byId.Get(target).get('position')).get('x')).getValue(nativeJsonDomTypes.double), nativeJsonDomTypes.double, undefined, p.HashContext));
        position.set('y', Value.create(retryY, nativeJsonDomTypes.double, undefined, p.HashContext));
        node.set('position', position);
        retryY -= 180;
    }
    const corridors = sequential ? [] : p.OrderBy(where(layoutFlows, flow => !p.ContainsNode(feedback, flow) && !retry.ContainsKey(targetId(flow))), corridorAlias, 'ordinal-string');
    for (const flow of corridors) {
        const source = sourceId(flow), target = targetId(flow);
        if (p.SubtractInt32Unchecked(level.Get(target), level.Get(source)) <= 1)
            continue;
        const first = byId.Get(source), second = byId.Get(target), sourceY = overlays.Geometry.PositionY(first);
        if (Math.abs(sourceY - overlays.Geometry.PositionY(second)) > 1)
            continue;
        const blockers = [...p.ThenBy(p.OrderBy(where(layoutNodes, node => { const identity = id(node); return level.Get(identity) > level.Get(source) && level.Get(identity) < level.Get(target) && Math.abs(overlays.Geometry.PositionY(node) - sourceY) <= 1; }), node => level.Get(id(node)), 'int32'), id, 'ordinal-string')];
        if (blockers.length === 0)
            continue;
        const lane = overlays.FindAvailableLaneY(layoutNodes, blockers, sourceY, 180);
        for (const blocker of blockers)
            coordinate(blocker, 'y', () => lane);
    }
    let slots = null, merges = [];
    if (!sequential) {
        slots = wrapping.BuildWrappedLevelSlots(layoutNodes, layoutFlows, level);
        const wrappedSlots = slots;
        const downgraded = [...where(regions, region => !gateways.IsStructuredGatewayRegionEligibleAfterWrapping(region, level, wrappedSlots))];
        regions = [...p.ExceptGatewayRegions(regions, downgraded)];
        merges = gateways.GetStructuredGatewayMergeRegions(layoutFlows, feedback, byId, level, slots, retry, [...concat(regions, downgraded)]);
        const wrappedNodes = [...where(layoutNodes, node => !retry.ContainsKey(id(node)))];
        wrapping.ApplyLayeredWrapping(wrappedNodes, level, slots);
        wrapping.AlignAndSeparateWrappedLanes(wrappedNodes, layoutFlows, feedback, level, slots, retry, 180, regions, p.CreateOrdinalStringSet(select(merges, region => region.GatewayId)), p.CreateOrdinalStringSet(select(downgraded, region => region.JoinId)));
        gateways.AlignCrossRowGatewayMainPaths(layoutFlows, feedback, byId, level, slots, retry);
        gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry);
        overlays.MoveSignalBranchesToFirstRows(nodes, flows, current);
        for (let pass = 0; pass < 2; pass++) {
            wrapping.CompactWrappedRows(wrappedNodes, level, slots, 180);
            gateways.ApplyStructuredGatewayLaneAnchors(regions, layoutFlows, feedback, byId, level, slots, retry, 180, current);
            gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry);
        }
        gateways.CompactStructuredGatewayMergeContinuations(merges, wrappedNodes, layoutFlows, feedback, byId, level, slots, retry);
    }
    overlays.PlaceTerminalRetryNodes(layoutNodes, retry, byId, 180, current);
    const rejectionGroups = rejection.GetRejectEndGroups(flows, byId, current);
    if (await ensureRejectCapacity(rejectionGroups.length))
        return null;
    overlays.ExpandStraightHorizontalFlowSpacingForLabels(layoutNodes, layoutFlows, byId, level);
    overlays.ApplyLoopBodyLayout(nodes, flows, current);
    const ordinaryObstacles = overlays.CollectRoutingObstacles([...concat(layoutNodes, where(nodes, node => stencil(node) === 'LoopBody'))]), routingObstacles = overlays.CollectRoutingObstacles(nodes), visualRows = buildVisualRows(), channelFlows = rejection.ArrangeRejectEnds(nodes, flows, byId, current, rejectionGroups, visualRows), rejectionFlows = [...where(flows, flow => topology.IsRejectEndFlow(flow, byId))], channelEnds = p.CreateOrdinalStringSet(select(where(flows, flow => channelFlows.Contains(id(flow))), targetId)), protectedEnds = p.CreateOrdinalStringSet(channelEnds);
    protectedEnds.UnionWith(select(where(p.GroupByString(rejectionFlows, targetId, 'ordinal'), group => p.CountAll(p.DistinctOrdinalString(select(group, sourceId))) > 1), group => group.Key));
    const routeRegions = [...p.DistinctByOrdinalString(concat(merges, select(regions, region => new MergeRegion(region.GatewayId, region.JoinId, [...p.DistinctOrdinalString(select(region.Branches, branch => p.LastOrDefaultString(n(branch).Path) ?? region.GatewayId))]))), region => region.GatewayId)];
    routeOrdinary();
    for (let pass = 0; pass < 8; pass++) {
        if (!overlays.ResolveTerminalConnectorClearance(nodes, layoutFlows, byId, protectedEnds))
            break;
        routeOrdinary();
    }
    const adjustments = overlays.ResolvePositionConflicts(nodes, current);
    if (adjustments.length > 0)
        routeOrdinary();
    for (const flow of where(rejectionFlows, flow => channelFlows.Contains(id(flow)))) {
        const source = byId.Get(sourceId(flow)), target = byId.Get(targetId(flow)), dx = centerX(target, p) - centerX(source, p), dy = centerY(target, p) - centerY(source, p);
        if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)
            continue;
        const direction = p.SignDouble(dx), channelX = centerX(source, p) + direction * (width(source, p) / 2 + 36);
        const vertices = new Arr(undefined, undefined, p.HashContext), first = new Obj([], undefined, p.HashContext);
        first.set('x', Value.create(channelX, nativeJsonDomTypes.double, undefined, p.HashContext));
        first.set('y', Value.create(centerY(source, p), nativeJsonDomTypes.double, undefined, p.HashContext));
        vertices.add(first);
        const second = new Obj([], undefined, p.HashContext);
        second.set('x', Value.create(channelX, nativeJsonDomTypes.double, undefined, p.HashContext));
        second.set('y', Value.create(centerY(target, p), nativeJsonDomTypes.double, undefined, p.HashContext));
        vertices.add(second);
        flow.set('vertices', vertices);
    }
    obstacles.RouteBlockedAlignedFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
    obstacles.RouteBlockedCrossLaneFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
    return new NativeToolExecutionResult({ direction: 'left-to-right', nodeCount: nodes.length, connectionCount: flows.length, resolvedPositionConflicts: adjustments });
    function corridorAlias(flow) { for (const [alias, reference] of nativeListEnumerable(n(current.State).Elements))
        if (n(reference).Id === id(flow))
            return alias; return null; }
    function routeOrdinary() { for (const flow of flows) {
        if (flow.get('pureEdge')?.getValue(nativeJsonDomTypes.boolean) === true)
            flow.remove('vertices');
        else
            flow.set('vertices', new Arr(undefined, undefined, p.HashContext));
    } gatewayRouting.RouteStructuredGatewayMergeFlows(routeRegions, ordinaryObstacles, layoutFlows, byId); gatewayRouting.RouteGatewayFanOutFlows(ordinaryObstacles, [...p.ExceptNodes(layoutFlows, feedback)], byId); obstacles.RouteBlockedAlignedFlows(ordinaryObstacles, layoutFlows, byId); obstacles.RouteBlockedCrossLaneFlows(ordinaryObstacles, layoutFlows, byId); reverse.RouteAlignedReverseFlows(ordinaryObstacles, layoutFlows, byId, level, retry, current); }
    function buildVisualRows() { if (slots !== null)
        return p.ToOrdinalDictionary(layoutNodes, id, node => n(slots).Get(level.Get(id(node))).Row, p.Types.Int32); const tops = [...p.OrderBy(p.DistinctDouble(select(layoutNodes, top)), value => value, 'double')]; return p.ToOrdinalDictionary(layoutNodes, id, node => p.ArrayFindIndexDouble(tops, value => Math.abs(value - top(node)) <= 1), p.Types.Int32); }
}
/** Full original EnsureRejectEndCapacityAsync, including contract/default GUID materialization and indexed-state save. */
export async function ensureNativeWorkflowRejectEndCapacity(services, catalog, accessor, current, graph, required, ct) {
    const indexed = await expandNativeWorkflowRejectEndCapacity(graph, current, services, required, () => loadNativeWorkflowNodeBuildContract(catalog, 'EndRejectEvent', services.ContractPrimitives, ct));
    if (indexed === null)
        return false;
    await saveNativeWorkflowNodeGraphDefinition(accessor, services.ContextType, graph, services, ct, indexed, current.State.AliasTargets);
    return true;
}
export async function expandNativeWorkflowRejectEndCapacity(graph, current, services, required, loadContract) {
    const p = services.Primitives, elements = n(n(graph).get('nodes')).asArray(), objects = [];
    for (const item of elements)
        if (item instanceof Obj)
            objects.push(item);
    const nodes = [...where(objects, node => stencil(node) !== 'SequenceFlow')], ends = [...p.OrderBy(where(nodes, node => stencil(node) === 'EndRejectEvent'), node => aliasOf(current, node), 'ordinal-string')];
    if (required <= ends.length || ends.length === 0)
        return null;
    const contract = await loadContract(), indexed = p.CloneElementReferencesOrdinal(n(current.State).Elements), template = p.ArrayGet(ends, 0);
    let ordinal = p.AddInt32Unchecked(ends.length, 1);
    const needed = p.SubtractInt32Unchecked(required, ends.length);
    for (let index = 0; index < needed; index++) {
        const clone = template.deepClone().asObject(), identity = services.GuidPrimitives.NewGuidString();
        clone.set('id', Value.create(identity, nativeJsonDomTypes.string, undefined, p.HashContext));
        clone.set('resourceid', Value.create(identity, nativeJsonDomTypes.string, undefined, p.HashContext));
        clone.set('incoming', new Arr(undefined, undefined, p.HashContext));
        clone.set('outgoing', new Arr(undefined, undefined, p.HashContext));
        const position = new Obj([], undefined, p.HashContext);
        position.set('x', Value.create(0, nativeJsonDomTypes.int32, undefined, p.HashContext));
        position.set('y', Value.create(0, nativeJsonDomTypes.int32, undefined, p.HashContext));
        clone.set('position', position);
        const properties = clone.get('properties');
        if (properties instanceof Obj)
            materializeNativeWorkflowGuidFields(properties, contract, true, services.GuidPrimitives);
        let alias;
        do {
            alias = 'auto-reject-end-' + p.FormatInt32CurrentCulture(ordinal);
            ordinal = p.AddInt32Unchecked(ordinal, 1);
        } while (indexed.ContainsKey(alias));
        elements.add(clone);
        indexed.Add(alias, p.CreateWorkflowNodeElementReference(identity, identity, 'EndRejectEvent', null));
    }
    return p.AsContextElementReferences(indexed);
}
export const nativeWorkflowNodeLayoutHandlerParameters = [{ Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false }];
export class NativeWorkflowNodesLayoutTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_layout';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesLayoutTool.ToolName; }
    get EventDisplayName() { return 'Layout Workflow Nodes'; }
    get Description() { return 'Apply a deterministic left-to-right layout that keeps a sequential main path on one row and separates lanes only when the business flow branches. Approval rejection routes share one Reject End per same-row group of up to three approval nodes. SequenceFlow routing is left to the frontend renderer.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['direction', 'spacing']); }
    CreateHandler(context) { return this.bindings.BindHandler(ct => { const catalog = this.bindings.GetResourceCatalog(context), accessor = this.bindings.GetAgentContextAccessor(context); return layoutNativeWorkflowNodes(this.bindings.GetExecutionBindings(context), catalog, accessor, ct); }, nativeWorkflowNodeLayoutHandlerParameters); }
}
