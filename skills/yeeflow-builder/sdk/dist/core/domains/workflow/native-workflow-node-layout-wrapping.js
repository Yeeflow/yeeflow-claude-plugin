// WorkflowNodeLayoutTool.cs: complete wrapped/linear path layout bodies, without a reduced layout algorithm.
import { NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, concatNativeListSequence as concat } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeWidth as width, nativeWorkflowNodeHeight as height, nativeWorkflowNodeLeft as left, nativeWorkflowNodeRight as right, nativeWorkflowNodeTop as top, nativeWorkflowNodeBottom as bottom, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY, nativeWorkflowDefaultNodeWidth, nativeWorkflowDefaultNodeHeight } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowWrappedLevelSlot as Slot } from './native-workflow-node-layout-models.js';
import { NativeWorkflowNodeLayoutFlowTopology, nativeWorkflowLayoutAliasOf as aliasOf } from './native-workflow-node-layout-flow-topology.js';
import { setNativeWorkflowNodeLayoutCoordinate as coordinate } from './native-workflow-node-layout-gateways.js';
const id = (node) => n(n(node).get('id')).getValue(nativeJsonDomTypes.string);
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
export class NativeWorkflowNodeLayoutWrapping {
    Primitives;
    Topology;
    constructor(Primitives, outcomes) {
        this.Primitives = Primitives;
        this.Topology = new NativeWorkflowNodeLayoutFlowTopology(Primitives, outcomes);
    }
    BuildWrappedLevelSlots(nodes, flows, levels) {
        const p = this.Primitives, maxLevel = p.MaxInt32(p.DefaultIfEmptyInt32(n(levels).Values), value => value), nodesById = p.ToOrdinalDictionary(nodes, id, node => node, p.Types.Node);
        const edges = select(flows, flow => ({ SourceId: sourceId(flow), TargetId: targetId(flow) }));
        const gatewayLevels = p.CreateInt32Set(select(where(edges, edge => { const source = nodesById.TryGetValue(edge.SourceId); return source.found && nodesById.ContainsKey(edge.TargetId) && stencil(source.value) === 'InclusiveGateway' && n(levels).Get(edge.TargetId) === levels.Get(edge.SourceId) + 1; }), edge => n(levels).Get(edge.SourceId)));
        const result = p.CreateInt32Dictionary(p.Types.WrappedLevelSlot);
        let row = 0, rowStart = 0;
        while (rowStart <= maxLevel) {
            let rowEnd = Math.min(rowStart + 5 - 1, maxLevel);
            const hardEnd = Math.min(rowStart + 7 - 1, maxLevel);
            while (rowEnd < hardEnd && gatewayLevels.Contains(rowEnd))
                rowEnd++;
            const rowLength = rowEnd - rowStart + 1;
            for (let level = rowStart; level <= rowEnd; level++)
                result.Set(level, new Slot(row, level - rowStart, rowLength));
            rowStart = rowEnd + 1;
            row++;
        }
        return result;
    }
    ApplyLayeredWrapping(nodes, levels, slots) {
        const p = this.Primitives, wrapped = [...nativeListEnumerable(nodes)];
        if (wrapped.length === 0 || [...p.DistinctInt32(select(n(slots).Values, slot => n(slot).Row))].length <= 1)
            return;
        const rowOf = (node) => n(slots).Get(n(levels).Get(id(node))).Row;
        let previousBottom = null, firstCenter = 100 + nativeWorkflowDefaultNodeWidth / 2;
        for (const row of p.OrderBy(p.GroupByInt32(wrapped, rowOf), group => group.Key, 'int32')) {
            const rowNodes = [...row], minimumTop = p.MinDouble(rowNodes, top), offset = previousBottom === null ? 0 : previousBottom + 180 - minimumTop, leftToRight = row.Key % 2 === 0, rowLength = n(slots).Get(n(levels).Get(id(p.ArrayGet(rowNodes, 0)))).RowLength;
            for (const node of rowNodes) {
                const level = n(levels).Get(id(node)), column = n(slots).Get(level).Column, slotCenter = firstCenter + (leftToRight ? column : -column) * 350;
                const position = new Obj([], undefined, node.hashContext);
                position.set('x', Value.create(slotCenter - width(node, p) / 2, nativeJsonDomTypes.double, undefined, node.hashContext));
                position.set('y', Value.create(top(node) + offset, nativeJsonDomTypes.double, undefined, node.hashContext));
                node.set('position', position);
            }
            previousBottom = p.MaxDouble(rowNodes, node => bottom(node, p));
            firstCenter += (leftToRight ? 1 : -1) * (rowLength - 1) * 350;
        }
    }
    AlignAndSeparateWrappedLanes(nodes, flows, feedback, levels, slots, retry, rowSpacing, regions, structuredMergeIds, downgradedJoinIds) {
        const p = this.Primitives, clearance = Math.max(60, rowSpacing - nativeWorkflowDefaultNodeHeight), gap = rowSpacing, byId = p.ToOrdinalDictionary(nodes, id, node => node, p.Types.Node);
        const forward = [...where(flows, flow => !p.ContainsNode(feedback, flow) && !n(retry).ContainsKey(targetId(flow)))], incoming = p.ToOrdinalDictionary(byId.Keys, identity => identity, () => 0, p.Types.Int32), outgoing = p.ToOrdinalDictionary(byId.Keys, identity => identity, () => [], p.Types.NodeList);
        for (const flow of forward) {
            const source = sourceId(flow), target = targetId(flow);
            if (!outgoing.ContainsKey(source) || !incoming.ContainsKey(target))
                continue;
            outgoing.Get(source).push(flow);
            incoming.Set(target, incoming.Get(target) + 1);
        }
        const rowOf = (identity) => n(slots).Get(n(levels).Get(identity)).Row, parent = p.ToOrdinalDictionary(byId.Keys, identity => identity, identity => identity, p.StringType);
        function find(identity) { let root = identity; while (parent.Get(root) !== root)
            root = parent.Get(root); while (parent.Get(identity) !== identity) {
            const next = parent.Get(identity);
            parent.Set(identity, root);
            identity = next;
        } return root; }
        function union(first, second) { const firstRoot = find(first), secondRoot = find(second); if (firstRoot !== secondRoot)
            parent.Set(secondRoot, firstRoot); }
        const fanOutPairs = where(outgoing, pair => [...p.DistinctOrdinalString(select(pair[1], targetId))].length >= 2);
        const fanOutTargets = p.CreateOrdinalStringSet(select(flattenPairs(fanOutPairs), targetId)), structuredJoins = p.CreateOrdinalStringSet(concat(select(regions, region => n(region).JoinId), structuredMergeIds));
        const twoWayPairs = where(outgoing, pair => [...p.DistinctOrdinalString(select(pair[1], targetId))].length === 2 && stencil(byId.Get(pair[0])) !== 'InclusiveGateway');
        const primaryTwoWay = p.CreateObjectSet(select(twoWayPairs, pair => p.First(p.ThenBy(p.OrderBy(p.DistinctByOrdinalString(pair[1], targetId), flow => Math.abs(centerY(byId.Get(targetId(flow)), p) - centerY(byId.Get(pair[0]), p)), 'double'), id, 'ordinal-string'))));
        const incomingFlows = p.ToOrdinalDictionary(p.GroupByString(forward, targetId, 'ordinal'), group => group.Key, group => [...group], p.Types.NodeArray), primaryMerge = p.CreateObjectSet();
        for (const [target, candidates] of where(incomingFlows, pair => pair[1].length > 1 && (!fanOutTargets.Contains(pair[0]) || n(downgradedJoinIds).Contains(pair[0])) && !structuredJoins.Contains(pair[0]))) {
            const possible = where(candidates, flow => { const source = sourceId(flow); return byId.ContainsKey(source) && rowOf(source) === rowOf(target) && outgoing.Get(source).length === 1; });
            const primary = p.FirstOrDefault(p.ThenBy(p.OrderBy(possible, flow => Math.abs(centerY(byId.Get(sourceId(flow)), p) - centerY(byId.Get(target), p)), 'double'), flow => left(byId.Get(sourceId(flow))), 'double'), null);
            if (primary !== null)
                primaryMerge.Add(primary);
        }
        for (const flow of forward) {
            const source = sourceId(flow), target = targetId(flow);
            if (!byId.ContainsKey(source) || !byId.ContainsKey(target))
                continue;
            const linear = outgoing.Get(source).length === 1 && (incoming.Get(target) === 1 || primaryMerge.Contains(flow)), primary = primaryTwoWay.Contains(flow) && incoming.Get(target) === 1;
            if (rowOf(source) !== rowOf(target) || (!linear && !primary))
                continue;
            union(source, target);
        }
        const laneGroups = [...select(p.GroupByString(where(nodes, node => stencil(node) !== 'EndRejectEvent'), node => find(id(node)), 'ordinal'), group => [...group])];
        for (const group of where(laneGroups, value => value.length > 1)) {
            const anchor = p.First(p.ThenBy(p.ThenBy(p.OrderBy(group, node => fanOutTargets.Contains(id(node)), 'boolean', true), node => n(levels).Get(id(node)), 'int32'), left, 'double')), laneCenter = centerY(anchor, p);
            for (const node of group)
                coordinate(node, 'y', () => laneCenter - height(node, p) / 2);
        }
        for (const row of p.OrderBy(p.GroupByInt32(laneGroups, group => rowOf(id(p.ArrayGet(group, 0)))), group => group.Key, 'int32')) {
            const placed = [];
            for (const group of p.ThenBy(p.ThenBy(p.OrderBy(row, value => any(value, node => fanOutTargets.Contains(id(node))), 'boolean', true), value => p.MinDouble(value, top), 'double'), value => p.MinDouble(value, left), 'double')) {
                for (;;) {
                    let shift = 0;
                    for (const node of group)
                        for (const occupied of flattenGroups(placed)) {
                            const horizontal = left(node) < right(occupied, p) && right(node, p) > left(occupied), vertical = top(node) < bottom(occupied, p) + clearance && bottom(node, p) + clearance > top(occupied);
                            if (horizontal && vertical)
                                shift = Math.max(shift, bottom(occupied, p) + clearance - top(node));
                        }
                    if (shift <= 0)
                        break;
                    for (const node of group)
                        coordinate(node, 'y', () => top(node) + shift);
                }
                placed.push(group);
            }
        }
        let previousBottom = null;
        for (const row of p.OrderBy(p.GroupByInt32(nodes, node => rowOf(id(node))), group => group.Key, 'int32')) {
            const rowNodes = [...row], rowTop = p.MinDouble(rowNodes, top), shift = previousBottom === null ? 0 : Math.max(0, previousBottom + gap - rowTop);
            if (shift > 0)
                for (const node of rowNodes)
                    coordinate(node, 'y', () => top(node) + shift);
            previousBottom = p.MaxDouble(rowNodes, node => bottom(node, p));
        }
        function* flattenPairs(values) { for (const pair of values)
            yield* pair[1]; }
        function* flattenGroups(values) { for (const group of values)
            yield* group; }
    }
    CompactWrappedRows(nodes, levels, slots, rowGap) {
        const p = this.Primitives, rowOf = (node) => n(slots).Get(n(levels).Get(id(node))).Row;
        let previousBottom = null;
        for (const row of p.OrderBy(p.GroupByInt32(nodes, rowOf), group => group.Key, 'int32')) {
            const rowNodes = [...row], rowTop = p.MinDouble(rowNodes, top);
            if (previousBottom !== null) {
                const offset = previousBottom + rowGap - rowTop;
                for (const node of rowNodes)
                    coordinate(node, 'y', () => top(node) + offset);
            }
            previousBottom = p.MaxDouble(rowNodes, node => bottom(node, p));
        }
    }
    TryApplySequentialBackbone(nodes, layoutFlows, allFlows, feedback, byId, context) {
        const p = this.Primitives, starts = [...p.OrderBy(where(nodes, node => stencil(node) === 'StartNoneEvent'), node => aliasOf(context, node), 'ordinal-string')];
        if (starts.length !== 1)
            return false;
        const outgoing = p.ToOrdinalDictionary(p.GroupByString(where(layoutFlows, flow => !p.ContainsNode(feedback, flow)), sourceId, 'ordinal'), group => group.Key, group => [...p.OrderBy(group, flow => aliasOf(context, flow), 'ordinal-string')], p.Types.NodeArray);
        const start = p.ArrayGet(starts, 0), path = [start], visited = p.CreateOrdinalStringSet();
        visited.Add(id(start));
        let current = start;
        while (stencil(current) !== 'EndNoneEvent') {
            const currentId = id(current), candidates = outgoing.TryGetValue(currentId);
            if (!candidates.found || candidates.value.length !== 1)
                return false;
            const target = targetId(p.ArrayGet(candidates.value, 0)), read = n(byId).TryGetValue(target);
            if (!read.found || !visited.Add(target))
                return false;
            path.push(read.value);
            current = read.value;
        }
        const pathIds = p.CreateOrdinalStringSet(select(path, id));
        if (any(nodes, node => stencil(node) !== 'EndRejectEvent' && !pathIds.Contains(id(node))))
            return false;
        const execution = [...p.SkipLast(p.Skip(path, 1), 1)], rejectGroups = this.GetSequentialRejectEndGroups(execution, allFlows, byId), rows = this.PackSequentialRows(path, rejectGroups, 5, 2);
        let previousEndCenter = 100 + nativeWorkflowDefaultNodeWidth / 2;
        for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
            const row = p.ArrayGet(rows, rowIndex), leftToRight = rowIndex % 2 === 0, direction = leftToRight ? 1 : -1, firstCenter = rowIndex === 0 ? 100 + nativeWorkflowDefaultNodeWidth / 2 : previousEndCenter, rowY = 400 + rowIndex * 215;
            for (let column = 0; column < row.length; column++) {
                const node = p.ArrayGet(row, column), slotCenter = firstCenter + direction * column * 350, recipient = p.ArrayGet(row, column), position = new Obj([], undefined, node.hashContext);
                position.set('x', Value.create(slotCenter - width(node, p) / 2, nativeJsonDomTypes.double, undefined, node.hashContext));
                position.set('y', Value.create(rowY, nativeJsonDomTypes.double, undefined, node.hashContext));
                recipient.set('position', position);
            }
            previousEndCenter = centerX(p.ArrayGet(row, row.length - 1), p);
        }
        const positioned = [...path], minimumX = p.MinDouble(positioned, left);
        if (minimumX < 100) {
            const offsetX = 100 - minimumX;
            for (const node of positioned)
                coordinate(node, 'x', () => left(node) + offsetX);
        }
        return true;
    }
    GetSequentialRejectEndGroups(executionNodes, flows, byId) {
        const p = this.Primitives, sourceIds = p.CreateOrdinalStringSet(select(where(flows, flow => this.Topology.IsRejectEndFlow(flow, byId)), sourceId)), groups = [], current = [];
        let startIndex = -1;
        for (let index = 0; index < p.ReadOnlyListCount(executionNodes); index++) {
            const node = p.ReadOnlyListGet(executionNodes, index);
            if (!sourceIds.Contains(id(node)))
                continue;
            const exceeds = current.length > 0 && index - startIndex + 1 > 3;
            if (current.length === 3 || exceeds) {
                groups.push([...current]);
                current.length = 0;
            }
            if (current.length === 0)
                startIndex = index;
            current.push(node);
        }
        if (current.length > 0)
            groups.push([...current]);
        return [...groups];
    }
    PackSequentialRows(path, rejectGroups, baseNodesPerRow, maximumExtension) {
        const p = this.Primitives;
        if (p.ReadOnlyListCount(path) === 0)
            return [];
        const indexes = p.ToOrdinalDictionary(p.SelectIndexed(path, (node, index) => ({ Id: id(node), Index: index })), item => item.Id, item => item.Index, p.Types.Int32);
        const groupIndexes = select(rejectGroups, group => [...p.OrderBy(select(group, node => indexes.Get(id(node))), value => value, 'int32')]), spans = [...select(groupIndexes, values => [p.ArrayGet(values, 0), p.ArrayGet(values, values.length - 1)])], rows = [];
        let rowStart = 0;
        while (rowStart < p.ReadOnlyListCount(path)) {
            const nominal = Math.min(rowStart + baseNodesPerRow - 1, p.ReadOnlyListCount(path) - 1);
            let extended = nominal;
            const limit = Math.min(nominal + maximumExtension, p.ReadOnlyListCount(path) - 1);
            for (const [first, last] of spans)
                if (first <= nominal && last > nominal)
                    extended = Math.max(extended, Math.min(last, limit));
            while (extended < limit && stencil(p.ReadOnlyListGet(path, extended)) === 'InclusiveGateway')
                extended++;
            const count = extended - rowStart + 1;
            rows.push([...p.Take(p.Skip(path, rowStart), count)]);
            rowStart = extended + 1;
        }
        return [...rows];
    }
}
