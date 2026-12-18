// WorkflowNodeLayoutTool.cs gateway placement: complete Source methods and local helpers.
import { NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, allNativeListSequence as all, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeWidth as width, nativeWorkflowNodeHeight as height, nativeWorkflowNodeLeft as left, nativeWorkflowNodeRight as right, nativeWorkflowNodeTop as top, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY, nativeWorkflowDefaultNodeWidth } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { nativeWorkflowLayoutAliasOf as aliasOf } from './native-workflow-node-layout-flow-topology.js';
import { NativeWorkflowStructuredGatewayBranch as Branch, NativeWorkflowStructuredGatewayRegion as Region, NativeWorkflowStructuredGatewayMergeRegion as MergeRegion } from './native-workflow-node-layout-models.js';
const text = (v) => v?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (v) => n(n(v).get('id')).getValue(nativeJsonDomTypes.string);
const sourceId = (v) => n(n(n(v).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (v) => n(n(n(v).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
export const setNativeWorkflowNodeLayoutCoordinate = (node, coordinate, value) => { const position = n(node).get('position'); const stored = Value.create(value(), nativeJsonDomTypes.double, undefined, node.hashContext); n(position).set(coordinate, stored); };
export class NativeWorkflowNodeLayoutGateways {
    Primitives;
    Geometry;
    constructor(Primitives) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
    }
    ApplyFanOutLaneAnchors(flows, feedbackFlows, nodesById, levels, retryTargets, context, laneSpacing) {
        const p = this.Primitives, forwardFlows = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const incomingCount = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, () => 0, p.Types.Int32), outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, () => [], p.Types.NodeList);
        for (const flow of forwardFlows) {
            const source = sourceId(flow), target = targetId(flow);
            if (!outgoing.ContainsKey(source) || !incomingCount.ContainsKey(target))
                continue;
            outgoing.Get(source).push(flow);
            incomingCount.Set(target, incomingCount.Get(target) + 1);
        }
        const sources = where(n(nodesById).Values, node => [...p.DistinctOrdinalString(select(outgoing.Get(id(node)), targetId))].length >= 2);
        for (const source of p.ThenBy(p.OrderBy(sources, node => n(levels).Get(id(node)), 'int32'), node => aliasOf(context, node), 'ordinal-string')) {
            const identity = id(source), routes = [...p.ThenBy(p.OrderBy(p.DistinctByOrdinalString(outgoing.Get(identity), targetId), flow => centerY(n(nodesById).Get(targetId(flow)), p), 'double'), flow => aliasOf(context, flow), 'ordinal-string')];
            const sourceCenterY = centerY(source, p), symmetric = stencil(source) === 'InclusiveGateway';
            const primary = routes.length === 2 && !symmetric ? p.First(p.ThenBy(p.OrderBy(p.Range(0, routes.length), index => Math.abs(centerY(n(nodesById).Get(targetId(routes[index])), p) - sourceCenterY), 'double'), index => aliasOf(context, routes[index]), 'ordinal-string')) : -1;
            for (let index = 0; index < routes.length; index++) {
                const target = targetId(routes[index]);
                let desired;
                if (routes.length === 2 && !symmetric) {
                    if (index === primary)
                        desired = sourceCenterY;
                    else {
                        const targetCenterY = centerY(n(nodesById).Get(target), p), direction = targetCenterY < sourceCenterY ? -1 : targetCenterY > sourceCenterY ? 1 : index < primary ? -1 : 1;
                        desired = sourceCenterY + direction * laneSpacing;
                    }
                }
                else
                    desired = sourceCenterY + (index - (routes.length - 1) / 2) * laneSpacing;
                moveRoutePrefix(target, desired);
            }
        }
        function moveRoutePrefix(firstTargetId, laneCenterY) {
            let current = firstTargetId;
            const visited = p.CreateOrdinalStringSet();
            while (visited.Add(current)) {
                const read = n(nodesById).TryGetValue(current);
                if (!read.found)
                    break;
                const node = read.value;
                setNativeWorkflowNodeLayoutCoordinate(node, 'y', () => laneCenterY - height(node, p) / 2);
                const next = [...outgoing.Get(current)];
                if (next.length !== 1)
                    break;
                const nextId = targetId(next[0]);
                if (incomingCount.GetValueOrDefault(nextId) > 1)
                    break;
                current = nextId;
            }
        }
    }
    GetStructuredGatewayRegions(flows, feedbackFlows, nodesById, levels, retryTargets, context) {
        const p = this.Primitives, forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...p.DistinctOrdinalString(select(where(forward, flow => sourceId(flow) === identity), targetId))], p.Types.StringArray);
        const regions = [];
        for (const gateway of p.ThenBy(p.OrderBy(where(n(nodesById).Values, node => stencil(node) === 'InclusiveGateway'), node => n(levels).Get(id(node)), 'int32'), node => aliasOf(context, node), 'ordinal-string')) {
            const gatewayId = id(gateway), starts = outgoing.Get(gatewayId);
            if (starts.length < 2)
                continue;
            const distances = [...select(starts, reachableDistances)];
            const candidates = where(distances[0].Keys, candidate => candidate !== gatewayId && n(levels).GetValueOrDefault(candidate) > n(levels).Get(gatewayId) && outgoing.GetValueOrDefault(candidate, []).length > 0 && all(p.Skip(distances, 1), reachable => reachable.ContainsKey(candidate)));
            const joins = p.ThenBy(p.ThenBy(p.OrderBy(candidates, candidate => n(levels).Get(candidate), 'int32'), candidate => p.MaxInt32(distances, reachable => reachable.Get(candidate)), 'int32'), candidate => aliasOf(context, n(nodesById).Get(candidate)), 'ordinal-string');
            const join = p.FirstOrDefault(joins, null);
            if (join === null)
                continue;
            const branches = [], claimed = p.CreateOrdinalStringSet();
            let valid = true;
            for (const start of starts) {
                const path = [];
                let current = start;
                const visited = p.CreateOrdinalStringSet();
                while (current !== join && visited.Add(current)) {
                    path.push(current);
                    const next = [...where(outgoing.Get(current), candidate => candidate === join || reachableDistances(candidate).ContainsKey(join))];
                    if (next.length !== 1) {
                        valid = false;
                        break;
                    }
                    current = next[0];
                }
                if (!valid || current !== join || any(path, nodeId => !claimed.Add(nodeId))) {
                    valid = false;
                    break;
                }
                branches.push(new Branch(start, [...path]));
            }
            if (valid)
                regions.push(new Region(gatewayId, join, [...branches]));
        }
        return [...regions];
        function reachableDistances(start) {
            const result = p.CreateOrdinalDictionary(p.Types.Int32);
            result.Set(start, 0);
            const pending = p.CreateStringQueue([start]);
            for (;;) {
                const read = pending.TryDequeue();
                if (!read.found)
                    break;
                const source = read.value;
                for (const target of outgoing.GetValueOrDefault(source, [])) {
                    const distance = result.Get(source) + 1, previous = result.TryGetValue(target);
                    if (previous.found && previous.value <= distance)
                        continue;
                    result.Set(target, distance);
                    pending.Enqueue(target);
                }
            }
            return result;
        }
    }
    IsStructuredGatewayRegionEligibleAfterWrapping(region, levels, slots) {
        const p = this.Primitives, rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row;
        const gatewayRow = rowOf(n(region).GatewayId), joinRow = rowOf(region.JoinId), participating = [];
        for (const branch of nativeListEnumerable(region.Branches))
            for (const nodeId of nativeListEnumerable(n(branch).Path))
                participating.push(rowOf(nodeId));
        participating.push(rowOf(region.JoinId));
        if (all(participating, row => row === gatewayRow))
            return true;
        if (any(region.Branches, branch => n(n(branch).Path).length === 0))
            return false;
        const rowShapes = [...select(region.Branches, branch => [...select(n(branch).Path, rowOf)])], levelShapes = [...select(region.Branches, branch => [...select(n(branch).Path, nodeId => n(levels).Get(nodeId) - n(levels).Get(region.GatewayId))])];
        if (rowShapes.length < 2 || any(rowShapes, shape => !p.SequenceEqualInt32(shape, rowShapes[0])) || any(levelShapes, shape => !p.SequenceEqualInt32(shape, levelShapes[0])))
            return false;
        const firstRow = Math.min(gatewayRow, joinRow), lastRow = Math.max(gatewayRow, joinRow);
        return all(selectManyRows(), row => row >= firstRow && row <= lastRow);
        function* selectManyRows() { for (const shape of rowShapes)
            yield* shape; }
    }
    GetStructuredGatewayMergeRegions(flows, feedbackFlows, nodesById, levels, slots, retryTargets, structured) {
        const p = this.Primitives, rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row;
        const forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...p.DistinctOrdinalString(where(select(where(forward, flow => sourceId(flow) === identity), targetId), target => n(nodesById).ContainsKey(target)))], p.Types.StringArray);
        const incoming = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...p.DistinctOrdinalString(where(select(where(forward, flow => targetId(flow) === identity), sourceId), source => n(nodesById).ContainsKey(source)))], p.Types.StringArray);
        const existingJoins = p.CreateOrdinalStringSet(select(structured, region => n(region).JoinId)), reachability = p.CreateStringPairDictionary(p.Types.Boolean), regions = [];
        for (const gateway of p.ThenBy(p.OrderBy(where(n(nodesById).Values, node => ['InclusiveGateway', 'Connector'].includes(stencil(node))), node => n(levels).Get(id(node)), 'int32'), id, 'ordinal-string')) {
            const gatewayId = id(gateway), sources = incoming.Get(gatewayId);
            if (sources.length < 2 || outgoing.Get(gatewayId).length !== 1 || existingJoins.Contains(gatewayId))
                continue;
            const gatewayRow = rowOf(gatewayId);
            if (any(sources, source => rowOf(source) !== gatewayRow))
                continue;
            const ancestors = [...select(sources, ancestorsOf)];
            const candidates = where(ancestors[0], candidate => all(sources, source => candidate !== source) && all(p.Skip(ancestors, 1), values => values.Contains(candidate)) && n(levels).Get(candidate) < p.MinInt32(sources, source => n(levels).Get(source)) && rowOf(candidate) === gatewayRow && formsDistinctBranches(candidate, sources));
            const split = p.FirstOrDefault(p.ThenBy(p.OrderBy(candidates, candidate => n(levels).Get(candidate), 'int32', true), candidate => candidate, 'ordinal-string'), null);
            if (split !== null)
                regions.push(new MergeRegion(split, gatewayId, sources));
        }
        return [...regions];
        function ancestorsOf(identity) {
            const ancestors = p.CreateOrdinalStringSet(), pending = p.CreateStringQueue(incoming.Get(identity));
            for (;;) {
                const read = pending.TryDequeue();
                if (!read.found)
                    break;
                const candidate = read.value;
                if (!ancestors.Add(candidate))
                    continue;
                for (const parent of incoming.Get(candidate))
                    pending.Enqueue(parent);
            }
            return ancestors;
        }
        function formsDistinctBranches(split, sources) {
            const starts = outgoing.Get(split);
            if (starts.length !== sources.length)
                return false;
            const claimed = p.CreateOrdinalStringSet();
            for (const source of sources) {
                const matches = [...where(starts, branch => branch === source || canReach(branch, source))];
                if (matches.length !== 1 || !claimed.Add(matches[0]))
                    return false;
            }
            return claimed.Count === starts.length;
        }
        function canReach(start, target) {
            const cached = reachability.TryGetValue([start, target]);
            if (cached.found)
                return cached.value;
            const visited = p.CreateOrdinalStringSet(), pending = p.CreateStringQueue([start]);
            for (;;) {
                const read = pending.TryDequeue();
                if (!read.found)
                    break;
                const current = read.value;
                if (!visited.Add(current))
                    continue;
                if (current === target) {
                    reachability.Set([start, target], true);
                    return true;
                }
                for (const next of outgoing.Get(current))
                    pending.Enqueue(next);
            }
            reachability.Set([start, target], false);
            return false;
        }
    }
    ApplyStructuredGatewayMergeAnchors(regions, flows, feedbackFlows, nodesById, levels, slots, retryTargets) {
        const p = this.Primitives, rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row;
        const forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...where(forward, flow => sourceId(flow) === identity)], p.Types.NodeArray), incoming = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => p.Count(forward, flow => targetId(flow) === identity), p.Types.Int32);
        for (const region of nativeListEnumerable(regions)) {
            const mergeCenterY = (p.MinDouble(n(region).SourceIds, source => centerY(n(nodesById).Get(source), p)) + p.MaxDouble(region.SourceIds, source => centerY(n(nodesById).Get(source), p))) / 2;
            let current = region.GatewayId;
            const mergeRow = rowOf(current), visited = p.CreateOrdinalStringSet();
            while (visited.Add(current)) {
                const node = n(nodesById).Get(current);
                setNativeWorkflowNodeLayoutCoordinate(node, 'y', () => mergeCenterY - height(node, p) / 2);
                const next = outgoing.Get(current);
                if (next.length !== 1)
                    break;
                const nextId = targetId(next[0]);
                if (incoming.Get(nextId) !== 1 || rowOf(nextId) !== mergeRow)
                    break;
                current = nextId;
            }
        }
    }
    CompactStructuredGatewayMergeContinuations(regions, nodes, flows, feedbackFlows, nodesById, levels, slots, retryTargets) {
        const p = this.Primitives, ordinaryGap = 280 - nativeWorkflowDefaultNodeWidth, rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row;
        const forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...where(forward, flow => sourceId(flow) === identity)], p.Types.NodeArray), incoming = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => p.Count(forward, flow => targetId(flow) === identity), p.Types.Int32);
        for (const region of nativeListEnumerable(regions)) {
            let current = n(region).GatewayId;
            const mergeRow = rowOf(current), visited = p.CreateOrdinalStringSet();
            while (visited.Add(current)) {
                const next = outgoing.Get(current);
                if (next.length !== 1)
                    break;
                const flow = next[0], nextId = targetId(flow);
                if (incoming.Get(nextId) !== 1 || rowOf(nextId) !== mergeRow)
                    break;
                const source = n(nodesById).Get(current), target = n(nodesById).Get(nextId), isRight = centerX(target, p) > centerX(source, p), gap = isRight ? left(target) - right(source, p) : left(source) - right(target, p);
                const documentation = text(flow.get('properties')?.get('documentation') ?? null);
                let label = documentation === null ? '' : trimBuilderWhitespace(documentation);
                if (label.length === 0) {
                    const name = text(flow.get('properties')?.get('name') ?? null);
                    label = name === null ? '' : trimBuilderWhitespace(name);
                }
                const labelGap = Math.min(266, this.Geometry.EstimateFlowLabelWidth(label) + 24), required = Math.max(ordinaryGap, labelGap);
                if (gap > required + 1) {
                    const candidateLeft = isRight ? right(source, p) + required : left(source) - required - width(target, p);
                    if (this.Geometry.IsNodePositionAvailable(target, candidateLeft, top(target), nodes, 20))
                        setNativeWorkflowNodeLayoutCoordinate(target, 'x', () => candidateLeft);
                }
                current = nextId;
            }
        }
    }
    AlignCrossRowGatewayMainPaths(flows, feedbackFlows, nodesById, levels, slots, retryTargets) {
        const p = this.Primitives, rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row, forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        for (const gateway of where(n(nodesById).Values, node => stencil(node) === 'InclusiveGateway')) {
            const gatewayId = id(gateway), targets = [...p.DistinctOrdinalString(where(select(where(forward, flow => sourceId(flow) === gatewayId), targetId), target => n(nodesById).ContainsKey(target)))];
            if (targets.length < 2)
                continue;
            const gatewayRow = rowOf(gatewayId), sameRow = [...where(targets, target => rowOf(target) === gatewayRow)];
            if (sameRow.length !== 1 || all(targets, target => rowOf(target) === gatewayRow))
                continue;
            const target = n(nodesById).Get(sameRow[0]);
            setNativeWorkflowNodeLayoutCoordinate(target, 'y', () => centerY(gateway, p) - height(target, p) / 2);
        }
    }
    ApplyStructuredGatewayLaneAnchors(regions, flows, feedbackFlows, nodesById, levels, slots, retryTargets, minimumLaneSpacing, context) {
        const p = this.Primitives, forward = [...where(flows, flow => !p.ContainsNode(feedbackFlows, flow) && !n(retryTargets).ContainsKey(targetId(flow)))];
        const outgoing = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => [...where(forward, flow => sourceId(flow) === identity)], p.Types.NodeArray), incoming = p.ToOrdinalDictionary(n(nodesById).Keys, identity => identity, identity => p.Count(forward, flow => targetId(flow) === identity), p.Types.Int32);
        const wrappedRow = (identity) => n(slots).Get(n(levels).Get(identity)).Row;
        for (const region of nativeListEnumerable(regions)) {
            const gateway = n(nodesById).Get(n(region).GatewayId), center = centerY(gateway, p), gatewayRow = wrappedRow(region.GatewayId), directJoin = any(region.Branches, branch => n(n(branch).Path).length === 0);
            const orderedBranches = [...p.ThenBy(p.OrderBy(select(region.Branches, branch => ({ StartId: n(branch).StartId, LayoutPath: n(branch.Path).length === 0 ? [branch.StartId] : branch.Path })), branch => centerY(n(nodesById).Get(branch.StartId), p), 'double'), branch => aliasOf(context, n(nodesById).Get(branch.StartId)), 'ordinal-string')];
            const paths = [...select(orderedBranches, branch => branch.LayoutPath)], heights = [...select(paths, path => p.MaxDouble(path, nodeId => height(n(nodesById).Get(nodeId), p)))], laneCenters = new Array(paths.length).fill(0);
            if (paths.length > 0) {
                const relative = new Array(paths.length).fill(0);
                for (let index = 1; index < relative.length; index++) {
                    const spacing = heights[index - 1] / 2 + heights[index] / 2 + 60;
                    relative[index] = relative[index - 1] + Math.max(minimumLaneSpacing, spacing);
                }
                const middle = (relative[0] + relative[relative.length - 1]) / 2;
                for (let index = 0; index < paths.length; index++)
                    laneCenters[index] = center + relative[index] - middle;
            }
            for (let index = 0; index < paths.length; index++) {
                const laneCenterY = laneCenters[index];
                for (const segment of p.GroupByInt32(paths[index], wrappedRow)) {
                    const containsStart = p.ContainsOrdinalString(segment, orderedBranches[index].StartId), segmentCenter = segment.Key === gatewayRow || containsStart ? laneCenterY : centerY(n(nodesById).Get(p.First(segment)), p);
                    for (const nodeId of segment) {
                        const node = n(nodesById).Get(nodeId);
                        setNativeWorkflowNodeLayoutCoordinate(node, 'y', () => segmentCenter - height(node, p) / 2);
                    }
                }
            }
            if (directJoin) {
                const starts = [...p.DistinctByOrdinalString(select(where(region.Branches, branch => n(n(branch).Path).length > 0), branch => n(nodesById).Get(n(branch).StartId)), id)];
                if (starts.length > 0) {
                    const column = p.AverageDouble(starts, node => centerX(node, p));
                    for (const branch of where(region.Branches, branch => n(n(branch).Path).length === 0)) {
                        const join = n(nodesById).Get(n(branch).StartId);
                        setNativeWorkflowNodeLayoutCoordinate(join, 'x', () => column - width(join, p) / 2);
                    }
                }
            }
            if (directJoin)
                continue;
            const continuation = [];
            let current = region.JoinId;
            const visited = p.CreateOrdinalStringSet();
            while (visited.Add(current)) {
                continuation.push(current);
                const next = outgoing.Get(current);
                if (next.length !== 1)
                    break;
                const nextId = targetId(next[0]);
                if (incoming.Get(nextId) !== 1)
                    break;
                current = nextId;
            }
            for (const segment of p.GroupByInt32(continuation, wrappedRow)) {
                const wrappedCenter = centerY(n(nodesById).Get(p.First(segment)), p);
                for (const nodeId of segment) {
                    const node = n(nodesById).Get(nodeId), nodeCenter = segment.Key === gatewayRow ? center : wrappedCenter;
                    setNativeWorkflowNodeLayoutCoordinate(node, 'y', () => nodeCenter - height(node, p) / 2);
                }
            }
        }
    }
}
