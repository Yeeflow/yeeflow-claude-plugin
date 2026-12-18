// WorkflowNodeLayoutTool.cs full reverse-flow orientation/lane algorithm and every local helper.
import { nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { nativeWorkflowNodeLeft as left, nativeWorkflowNodeTop as top, nativeWorkflowNodeRight as right, nativeWorkflowNodeBottom as bottom, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { NativeWorkflowAlignedRouteOrientation as Orientation, NativeWorkflowRoutePoint as Point, NativeWorkflowRouteSegment as Segment, NativeWorkflowOccupiedRoute as Occupied } from './native-workflow-node-layout-models.js';
import { nativeWorkflowLayoutAliasOf as aliasOf } from './native-workflow-node-layout-flow-topology.js';
import { setNativeWorkflowLayoutRouteVertices } from './native-workflow-node-layout-routing-gateways.js';
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
export class NativeWorkflowNodeLayoutReverseRouting {
    Primitives;
    Geometry;
    constructor(Primitives) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
    }
    RouteAlignedReverseFlows(nodes, flows, byId, levels, retryTargets, context) {
        const p = this.Primitives, g = this.Geometry;
        for (const orientation of p.GetAlignedRouteOrientations())
            routeOrientation(orientation);
        function routeOrientation(orientation) {
            const horizontal = orientation === Orientation.Horizontal, graphLaneMin = horizontal ? p.MinDouble(nodes, top) : p.MinDouble(nodes, left), graphLaneMax = horizontal ? p.MaxDouble(nodes, node => bottom(node, p)) : p.MaxDouble(nodes, node => right(node, p)), occupied = [];
            const laneCenter = (node) => horizontal ? centerY(node, p) : centerX(node, p), primaryCenter = (node) => horizontal ? centerX(node, p) : centerY(node, p), laneStart = (node) => horizontal ? top(node) : left(node), laneEnd = (node) => horizontal ? bottom(node, p) : right(node, p), primaryStart = (node) => horizontal ? left(node) : top(node), primaryEnd = (node) => horizontal ? right(node, p) : bottom(node, p), laneOf = (node) => p.RoundDoubleToInt32(laneCenter(node) / 1), laneOfId = (identity) => laneOf(n(byId).Get(identity));
            const forward = where(flows, flow => { const source = sourceId(flow), target = targetId(flow); return n(byId).ContainsKey(source) && byId.ContainsKey(target) && laneOfId(source) === laneOfId(target) && n(levels).Get(target) > levels.Get(source) && Math.abs(primaryCenter(byId.Get(target)) - primaryCenter(byId.Get(source))) > 1; });
            const directions = p.ToInt32Dictionary(p.GroupByInt32(forward, flow => laneOfId(sourceId(flow))), group => group.Key, group => p.SignDouble(p.SumDouble(group, flow => primaryCenter(n(byId).Get(targetId(flow))) - primaryCenter(n(byId).Get(sourceId(flow))))), p.Types.Int32);
            function mainDirection(source, target) {
                const lane = laneOfId(source), read = directions.TryGetValue(lane);
                if (read.found && read.value !== 0)
                    return read.value;
                const levelDelta = p.SubtractInt32Unchecked(n(levels).Get(target), levels.Get(source)), primaryDelta = primaryCenter(n(byId).Get(target)) - primaryCenter(byId.Get(source));
                return levelDelta === 0 ? 0 : p.SignDouble(primaryDelta * levelDelta);
            }
            const reverse = where(flows, flow => {
                const source = sourceId(flow), target = targetId(flow), terminalRetry = n(retryTargets).GetValueOrDefault(source) === target, reciprocal = terminalRetry && any(flows, candidate => sourceId(candidate) === target && targetId(candidate) === source);
                if (!n(byId).ContainsKey(source) || !byId.ContainsKey(target) || (terminalRetry && !reciprocal) || laneOfId(source) !== laneOfId(target))
                    return false;
                const sourceNode = byId.Get(source), targetNode = byId.Get(target);
                if (Math.abs(laneCenter(sourceNode) - laneCenter(targetNode)) > 1)
                    return false;
                const direction = primaryCenter(targetNode) - primaryCenter(sourceNode), main = mainDirection(source, target);
                return main !== 0 && direction * main < 0;
            });
            const reverseFlows = [...p.ThenBy(p.ThenBy(p.ThenBy(p.OrderBy(reverse, flow => laneOfId(sourceId(flow)), 'int32'), flow => primaryStart(n(byId).Get(sourceId(flow))), 'double'), flow => primaryStart(n(byId).Get(targetId(flow))), 'double'), flow => aliasOf(context, flow), 'ordinal-string')], reverseSet = p.CreateObjectSet(reverseFlows), reserved = [...reservedSegments()];
            for (const laneFlows of p.GroupByInt32(reverseFlows, flow => laneOfId(sourceId(flow)))) {
                const laneNodes = [...where(nodes, node => laneOf(node) === laneFlows.Key)], laneMin = p.MinDouble(laneNodes, laneStart), laneMax = p.MaxDouble(laneNodes, laneEnd), ordered = [...laneFlows];
                for (let flowIndex = 0; flowIndex < ordered.length; flowIndex++) {
                    const flow = p.ArrayGet(ordered, flowIndex), source = sourceId(flow), target = targetId(flow), sourceNode = n(byId).Get(source), targetNode = byId.Get(target), sourceCenter = g.Center(sourceNode), targetCenter = g.Center(targetNode);
                    let selected = null, selectedSegments = null, selectedClearance = Number.NEGATIVE_INFINITY, selectedLength = Number.POSITIVE_INFINITY;
                    for (let attempt = 0; attempt < p.AddInt32Unchecked(ordered.length, 6); attempt++) {
                        const slot = p.AddInt32Unchecked(flowIndex, p.MultiplyInt32Unchecked(p.DivideInt32(attempt, 2), ordered.length)), positive = attempt % 2 === 0, channel = positive ? laneMax + 36 + slot * 36 : laneMin - 36 - slot * 36, vertices = horizontal ? [new Point(sourceCenter.X, channel), new Point(targetCenter.X, channel)] : [new Point(channel, sourceCenter.Y), new Point(channel, targetCenter.Y)], segments = g.BuildSegments(sourceNode, targetNode, vertices);
                        if (any(segments, segment => any(nodes, node => node !== sourceNode && node !== targetNode && g.IntersectsNode(segment, node))))
                            continue;
                        if (any(occupied, existing => any(segments, segment => any(existing.Segments, old => g.OverlapLength(segment, old) > (source === existing.SourceId || source === existing.TargetId || target === existing.SourceId || target === existing.TargetId ? 100 : 0)))))
                            continue;
                        if (any(segments, segment => any(reserved, old => g.Crosses(segment, old) || g.OverlapLength(segment, old) > 1)))
                            continue;
                        const routeMin = p.MinDouble(segments, segment => horizontal ? segment.MinX : segment.MinY), routeMax = p.MaxDouble(segments, segment => horizontal ? segment.MaxX : segment.MaxY), clearance = availableSideClearance(positive, routeMin, routeMax, laneMin, laneMax), length = p.SumDouble(segments, segment => segment.Length), more = clearance > selectedClearance + 1, shorter = Math.abs(clearance - selectedClearance) <= 1 && length < selectedLength;
                        if (!more && !shorter)
                            continue;
                        selected = vertices;
                        selectedSegments = segments;
                        selectedClearance = clearance;
                        selectedLength = length;
                    }
                    if (selected === null || selectedSegments === null) {
                        const positive = availableSideClearance(true, primaryCenter(sourceNode), primaryCenter(targetNode), laneMin, laneMax) > availableSideClearance(false, primaryCenter(sourceNode), primaryCenter(targetNode), laneMin, laneMax), channel = positive ? graphLaneMax + 180 + flowIndex * 36 : graphLaneMin - 180 - flowIndex * 36;
                        selected = horizontal ? [new Point(sourceCenter.X, channel), new Point(targetCenter.X, channel)] : [new Point(channel, sourceCenter.Y), new Point(channel, targetCenter.Y)];
                        selectedSegments = g.BuildSegments(sourceNode, targetNode, selected);
                    }
                    setNativeWorkflowLayoutRouteVertices(flow, selected, p.HashContext);
                    occupied.push(new Occupied(laneFlows.Key, source, target, selectedSegments));
                }
                function availableSideClearance(positive, first, second, currentMin, currentMax) {
                    const min = Math.min(first, second), max = Math.max(first, second), distances = [...where(mapDistances(), distance => distance >= -1)];
                    return distances.length === 0 ? graphLaneMax - graphLaneMin + 36 : p.MinDouble(distances, value => value);
                    function* mapDistances() { for (const node of where(nodes, node => primaryEnd(node) >= min && primaryStart(node) <= max))
                        yield positive ? laneStart(node) - currentMax : currentMin - laneEnd(node); }
                }
            }
            function* reservedSegments() {
                for (const flow of where(flows, flow => !reverseSet.Contains(flow))) {
                    const source = sourceId(flow), target = targetId(flow), sourceRead = n(byId).TryGetValue(source);
                    if (!sourceRead.found)
                        continue;
                    const targetRead = byId.TryGetValue(target);
                    if (!targetRead.found)
                        continue;
                    const sourceNode = sourceRead.value, targetNode = targetRead.value, vertices = g.ReadRouteVertices(flow);
                    if (vertices.length > 0) {
                        yield* g.BuildSegments(sourceNode, targetNode, vertices);
                        continue;
                    }
                    const sourceCenter = g.Center(sourceNode), targetCenter = g.Center(targetNode), aligned = Math.abs(sourceCenter.X - targetCenter.X) <= 1 || Math.abs(sourceCenter.Y - targetCenter.Y) <= 1;
                    if (!aligned)
                        continue;
                    const segment = new Segment(g.BoundaryAnchor(sourceNode, targetCenter), g.BoundaryAnchor(targetNode, sourceCenter)), blocked = any(nodes, node => node !== sourceNode && node !== targetNode && g.IntersectsNode(segment, node));
                    if (blocked || segment.Length <= 1)
                        continue;
                    yield segment;
                }
            }
        }
    }
}
