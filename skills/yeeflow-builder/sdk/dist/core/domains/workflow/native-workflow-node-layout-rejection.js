// WorkflowNodeLayoutTool.cs complete rejection grouping, channel placement and fallback search.
import { NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, allNativeListSequence as all, anyNativeListSequence as any, concatNativeListSequence as concat } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeWidth as width, nativeWorkflowNodeHeight as height, nativeWorkflowNodeLeft as left, nativeWorkflowNodeRight as right, nativeWorkflowNodeTop as top, nativeWorkflowNodeBottom as bottom, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY, nativeWorkflowDefaultNodeWidth, removeNativeWorkflowGraphReference, addNativeWorkflowGraphReference, createNativeWorkflowGraphReference } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { NativeWorkflowNodeLayoutFlowTopology, nativeWorkflowLayoutAliasOf as aliasOf } from './native-workflow-node-layout-flow-topology.js';
import { setNativeWorkflowNodeLayoutCoordinate as coordinate } from './native-workflow-node-layout-gateways.js';
import { NativeWorkflowRoutePoint as Point } from './native-workflow-node-layout-models.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (node) => n(n(node).get('id')).getValue(nativeJsonDomTypes.string);
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
export class NativeWorkflowNodeLayoutRejection {
    Primitives;
    Geometry;
    Topology;
    constructor(Primitives, outcomes) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
        this.Topology = new NativeWorkflowNodeLayoutFlowTopology(Primitives, outcomes);
    }
    GetRejectEndGroups(flows, byId, context) {
        const p = this.Primitives, sources = [...p.ThenBy(p.ThenBy(p.OrderBy(p.DistinctByOrdinalString(select(where(flows, flow => this.Topology.IsRejectEndFlow(flow, byId)), flow => n(byId).Get(sourceId(flow))), id), top, 'double'), left, 'double'), node => aliasOf(context, node), 'ordinal-string')], rows = [];
        for (const source of sources) {
            const sourceTop = top(source);
            let row = p.FirstOrDefault(rows, null, candidate => Math.abs(p.AverageDouble(candidate, top) - sourceTop) <= 60);
            if (row === null) {
                row = [];
                rows.push(row);
            }
            row.push(source);
        }
        const groups = [], layoutNodes = [...p.DistinctByOrdinalString(where(n(byId).Values, node => stencil(node) !== 'EndRejectEvent'), id)];
        for (const row of p.OrderBy(rows, value => p.AverageDouble(value, top), 'double')) {
            const ordered = [...p.ThenBy(p.OrderBy(row, left, 'double'), node => aliasOf(context, node), 'ordinal-string')], current = [];
            for (const source of ordered) {
                const crossesColumns = any(current, old => this.CountInterveningOccupiedColumns(old, source, layoutNodes) >= 2);
                if (current.length === 3 || crossesColumns) {
                    groups.push([...current]);
                    current.length = 0;
                }
                current.push(source);
            }
            if (current.length > 0)
                groups.push([...current]);
        }
        return [...groups];
    }
    CountInterveningOccupiedColumns(first, second, nodes) {
        const p = this.Primitives, tolerance = nativeWorkflowDefaultNodeWidth / 2, firstId = id(first), secondId = id(second), firstCenter = centerX(first, p), secondCenter = centerX(second, p), min = Math.min(firstCenter, secondCenter), max = Math.max(firstCenter, secondCenter);
        const filtered = where(nodes, node => { const identity = id(node); if (identity === firstId || identity === secondId || stencil(node) === 'SequenceFlow')
            return false; const center = centerX(node, p); return center > min && center < max; });
        const centers = [...p.OrderBy(select(filtered, node => centerX(node, p)), value => value, 'double')];
        let count = 0, current = null;
        for (const center of centers) {
            if (current !== null && center - current <= tolerance)
                continue;
            count++;
            current = center;
        }
        return count;
    }
    PreferredSharedRejectEndX(sourceNodes, rejectEnd) {
        const p = this.Primitives;
        if (n(sourceNodes).length === 0)
            throw new NativeChildRuntimeError('ArgumentException', "At least one rejection source is required. (Parameter 'sourceNodes')", null, 'sourceNodes');
        const centers = [...p.OrderBy(select(sourceNodes, node => centerX(node, p)), value => value, 'double')], middle = p.DivideInt32(centers.length, 2), anchor = centers.length % 2 === 1 ? p.ArrayGet(centers, middle) : (p.ArrayGet(centers, middle - 1) + p.ArrayGet(centers, middle)) / 2;
        return anchor - width(rejectEnd, p) / 2;
    }
    FindAvailableRejectEndPosition(rejectEnd, preferredX, preferredY, sideY, groupLeft, groupRight, nodes, placed, sources, preferSide, compareOpenRight, allowBlockedSide, preferredDirection) {
        const p = this.Primitives, g = this.Geometry, occupied = [...concat(where(nodes, node => stencil(node) !== 'EndRejectEvent'), placed)], rejectWidth = width(rejectEnd, p);
        if (!preferSide && compareOpenRight) {
            const sourceCenterX = (groupLeft + groupRight) / 2, sourceCenterY = sideY + height(rejectEnd, p) / 2, candidates = [];
            for (let offset = 0; offset <= occupied.length; offset++) {
                candidates.push({ X: preferredX, Y: preferredY - offset * 180, Priority: 1 });
                if (offset > 0)
                    candidates.push({ X: preferredX, Y: preferredY + offset * 180, Priority: 2 });
            }
            for (let offset = 0; offset <= occupied.length; offset++)
                candidates.push({ X: groupRight + 110 + offset * 350, Y: sideY, Priority: 0 });
            const safe = where(candidates, candidate => available(candidate.X, candidate.Y) && safeDirect(candidate.X, candidate.Y));
            const ordered = p.ThenBy(p.ThenBy(p.ThenBy(p.OrderBy(safe, candidate => Math.abs(candidate.X + rejectWidth / 2 - sourceCenterX) + 2 * Math.abs(candidate.Y + height(rejectEnd, p) / 2 - sourceCenterY), 'double'), candidate => candidate.Priority, 'int32'), candidate => candidate.X, 'double'), candidate => candidate.Y, 'double');
            for (const selected of p.Take(ordered, 1))
                return [selected.X, selected.Y];
        }
        if (!preferSide) {
            let blocked = false;
            for (let offset = 0; offset <= occupied.length; offset++) {
                const upper = preferredY - offset * 180;
                if (available(preferredX, upper)) {
                    if (safeDirect(preferredX, upper))
                        return [preferredX, upper];
                    blocked = true;
                    break;
                }
                if (offset === 0)
                    continue;
                const lower = preferredY + offset * 180;
                if (available(preferredX, lower)) {
                    if (safeDirect(preferredX, lower))
                        return [preferredX, lower];
                    blocked = true;
                    break;
                }
            }
            if (blocked && allowBlockedSide && n(sources).length === 1) {
                for (let offset = 0; offset <= occupied.length; offset++) {
                    const rightX = groupRight + 110 + offset * 350, leftX = groupLeft - 110 - rejectWidth - offset * 350, first = preferredDirection > 0 ? [rightX, sideY] : [leftX, sideY], second = preferredDirection > 0 ? [leftX, sideY] : [rightX, sideY];
                    if (available(first[0], first[1]) && safeDirect(first[0], first[1]))
                        return first;
                    if (available(second[0], second[1]) && safeDirect(second[0], second[1]))
                        return second;
                }
            }
            for (let offset = 0; offset <= occupied.length; offset++) {
                const upper = preferredY - offset * 180;
                if (available(preferredX, upper) && safeDirect(preferredX, upper))
                    return [preferredX, upper];
                if (offset === 0)
                    continue;
                const lower = preferredY + offset * 180;
                if (available(preferredX, lower) && safeDirect(preferredX, lower))
                    return [preferredX, lower];
            }
            const fallback = p.MinDouble(occupied, top) - 20 - height(rejectEnd, p);
            return [preferredX, fallback];
        }
        let firstExtendedOffset = 0;
        const preferredRight = groupRight + 110;
        if (available(preferredRight, sideY) && safeDirect(preferredRight, sideY))
            return [preferredRight, sideY];
        const preferredLeft = groupLeft - 110 - rejectWidth;
        if (available(preferredLeft, sideY) && safeDirect(preferredLeft, sideY))
            return [preferredLeft, sideY];
        if (available(preferredX, preferredY) && safeDirect(preferredX, preferredY))
            return [preferredX, preferredY];
        firstExtendedOffset = 1;
        for (let offset = firstExtendedOffset; offset <= occupied.length; offset++) {
            const rightX = groupRight + 110 + offset * 350;
            if (available(rightX, sideY) && safeDirect(rightX, sideY))
                return [rightX, sideY];
            const leftX = groupLeft - 110 - rejectWidth - offset * 350;
            if (available(leftX, sideY) && safeDirect(leftX, sideY))
                return [leftX, sideY];
        }
        return [groupRight + 110 + (occupied.length + 1) * 350, sideY];
        function available(candidateX, candidateY) {
            const candidateRight = candidateX + rejectWidth, candidateBottom = candidateY + height(rejectEnd, p);
            return all(occupied, node => { const nodeWidth = node.get('size')?.get('width')?.getValue(nativeJsonDomTypes.double) ?? width(node, p), nodeHeight = node.get('size')?.get('height')?.getValue(nativeJsonDomTypes.double) ?? height(node, p), nodeLeft = left(node), nodeTop = top(node); return candidateRight + 20 <= nodeLeft || candidateX >= nodeLeft + nodeWidth + 20 || candidateBottom + 20 <= nodeTop || candidateY >= nodeTop + nodeHeight + 20; });
        }
        function safeDirect(candidateX, candidateY) {
            if (n(sources).length !== 1)
                return true;
            const source = p.SingleNode(sources), candidate = rejectEnd.deepClone().asObject(), position = new Obj([], undefined, p.HashContext);
            position.set('x', Value.create(candidateX, nativeJsonDomTypes.double, undefined, p.HashContext));
            position.set('y', Value.create(candidateY, nativeJsonDomTypes.double, undefined, p.HashContext));
            candidate.set('position', position);
            const segments = g.BuildSegments(source, candidate, []);
            return all(segments, segment => all(occupied, node => node === source || !g.IntersectsNode(segment, node)));
        }
    }
    ArrangeRejectEnds(nodes, flows, byId, context, groups, visualRows) {
        const p = this.Primitives, g = this.Geometry, topology = this.Topology, rejectionFlows = [...where(flows, flow => topology.IsRejectEndFlow(flow, byId))];
        const rawRoutes = select(p.GroupByString(rejectionFlows, sourceId, 'ordinal'), group => ({ Source: n(byId).Get(group.Key), Flows: [...p.OrderBy(group, flow => aliasOf(context, flow), 'ordinal-string')] }));
        const approvals = [...p.ThenBy(p.ThenBy(p.OrderBy(rawRoutes, route => top(route.Source), 'double'), route => left(route.Source), 'double'), route => aliasOf(context, route.Source), 'ordinal-string')];
        if (approvals.length === 0)
            return p.CreateOrdinalStringSet();
        const ends = [...p.OrderBy(where(nodes, node => stencil(node) === 'EndRejectEvent'), node => aliasOf(context, node), 'ordinal-string')], required = p.ReadOnlyListCount(groups);
        if (ends.length < required)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Rejection layout does not have enough EndRejectEvent nodes.');
        const unused = p.CreateOrdinalStringSet(select(ends, id)), placed = [], placedRows = p.CreateNodeDictionary(p.Types.Int32), channelIds = p.CreateOrdinalStringSet(), ordinary = [...where(nodes, node => stencil(node) !== 'EndRejectEvent')], ordinaryRight = p.MaxDouble(ordinary, node => right(node, p));
        for (let groupIndex = 0; groupIndex < required; groupIndex++) {
            const sourceIds = p.CreateOrdinalStringSet(select(p.ReadOnlyListGet(groups, groupIndex), id)), group = [...where(approvals, route => sourceIds.Contains(id(route.Source)))], oldTargets = select(flattenRoutes(group), targetId);
            const firstTarget = p.FirstOrDefault(oldTargets, null, identity => unused.Contains(identity)), endId = firstTarget ?? p.First(select(ends, id), identity => unused.Contains(identity));
            unused.Remove(endId);
            const end = n(byId).Get(endId);
            for (const flow of flattenRoutes(group)) {
                const oldId = targetId(flow);
                if (oldId === endId)
                    continue;
                const flowId = id(flow);
                removeNativeWorkflowGraphReference(n(n(byId).Get(oldId).get('incoming')).asArray(), flowId);
                addNativeWorkflowGraphReference(n(end.get('incoming')).asArray(), flowId, p.HashContext);
                flow.set('target', createNativeWorkflowGraphReference(endId, p.HashContext));
            }
            const groupLeft = p.MinDouble(group, route => left(route.Source)), groupRight = p.MaxDouble(group, route => right(route.Source, p)), rowTop = p.MinDouble(group, route => top(route.Source)), firstRowTop = p.MinDouble(approvals, route => top(route.Source));
            const targets = where(select(outgoingForGroup(group), flow => text(n(flow).get('target')?.get('id') ?? null)), identity => { if (identity === null)
                return false; const read = n(byId).TryGetValue(identity); return read.found && stencil(read.value) !== 'EndRejectEvent'; });
            const offsets = select(select(targets, identity => n(byId).Get(identity)), target => centerY(target, p) - (rowTop + p.AverageDouble(group, route => height(route.Source, p)) / 2)), crossDirection = p.SumDouble(where(offsets, offset => Math.abs(offset) > 60), value => value);
            const above = crossDirection > 0 || (Math.abs(crossDirection) <= 1 && Math.abs(rowTop - firstRowTop) <= 60), preferredX = this.PreferredSharedRejectEndX([...select(group, route => route.Source)], end), preferredY = above ? rowTop - 125 : rowTop + 135, sideY = p.AverageDouble(group, route => centerY(route.Source, p)) - height(end, p) / 2, singleAtBoundary = group.length === 1 && groupRight >= ordinaryRight - 1;
            const converging = group.length === 1 && p.Count(flows, flow => { if (text(n(flow).get('target')?.get('id') ?? null) !== id(p.ArrayGet(group, 0).Source))
                return false; const source = text(flow.get('source')?.get('id') ?? null); if (source === null)
                return false; const read = n(byId).TryGetValue(source); return read.found && stencil(read.value) !== 'EndRejectEvent'; }) >= 2;
            const rightward = group.length === 1 && any(flows, flow => { const source = id(p.ArrayGet(group, 0).Source), target = text(n(flow).get('target')?.get('id') ?? null); if (text(flow.get('source')?.get('id') ?? null) !== source || target === null)
                return false; const read = n(byId).TryGetValue(target); return read.found && stencil(read.value) !== 'EndRejectEvent' && centerX(read.value, p) > centerX(p.ArrayGet(group, 0).Source, p) + 1; });
            const preferSide = group.length === 1 && topology.HasOnlyRejectOutgoingFlow(p.ArrayGet(group, 0).Source, flows, byId), compareOpen = singleAtBoundary && converging && !rightward && Math.abs(crossDirection) > 60;
            const horizontalDirection = group.length === 1 ? p.SumDouble(select(where(select(where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === id(p.ArrayGet(group, 0).Source)), flow => text(n(flow).get('target')?.get('id') ?? null)), identity => { if (identity === null)
                return false; const read = n(byId).TryGetValue(identity); return read.found && stencil(read.value) !== 'EndRejectEvent'; }), identity => centerX(n(byId).Get(identity), p) - centerX(p.ArrayGet(group, 0).Source, p)), value => value) : 0, direction = horizontalDirection < -1 ? 1 : horizontalDirection > 1 ? -1 : 1;
            if (group.length === 1 && converging && Math.abs(crossDirection) <= 60) {
                const channel = tryExpanded(p.ArrayGet(group, 0).Source, end, above);
                if (channel.success) {
                    const position = new Obj([], undefined, p.HashContext);
                    position.set('x', Value.create(channel.X, nativeJsonDomTypes.double, undefined, p.HashContext));
                    position.set('y', Value.create(channel.Y, nativeJsonDomTypes.double, undefined, p.HashContext));
                    end.set('position', position);
                    placed.push(end);
                    placedRows.Set(end, n(visualRows).Get(id(p.ArrayGet(group, 0).Source)));
                    for (const flow of p.ArrayGet(group, 0).Flows)
                        channelIds.Add(id(flow));
                    continue;
                }
            }
            const selected = this.FindAvailableRejectEndPosition(end, preferredX, preferredY, sideY, groupLeft, groupRight, nodes, placed, [...select(group, route => route.Source)], preferSide, compareOpen, converging, direction), position = new Obj([], undefined, p.HashContext);
            position.set('x', Value.create(selected[0], nativeJsonDomTypes.double, undefined, p.HashContext));
            position.set('y', Value.create(selected[1], nativeJsonDomTypes.double, undefined, p.HashContext));
            end.set('position', position);
            placed.push(end);
            if (group.length === 1) {
                const row = n(visualRows).TryGetValue(id(p.ArrayGet(group, 0).Source));
                if (row.found)
                    placedRows.Set(end, row.value);
            }
        }
        return channelIds;
        function* flattenRoutes(routes) { for (const route of routes)
            yield* route.Flows; }
        function* outgoingForGroup(routes) { for (const route of routes)
            yield* where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === id(route.Source)); }
        function tryExpanded(source, rejectEnd, preferAbove) {
            const sourceRead = n(visualRows).TryGetValue(id(source));
            if (!sourceRead.found)
                return { success: false, X: 0, Y: 0 };
            const sourceRow = sourceRead.value;
            const minimumRow = p.MinInt32(p.DefaultIfEmptyInt32(visualRows.Values), value => value), maximumRow = p.MaxInt32(p.DefaultIfEmptyInt32(visualRows.Values), value => value), directions = preferAbove ? [-1, 1] : [1, -1], selectedDirection = p.FirstOrDefault(directions, 0, direction => direction < 0 ? sourceRow > minimumRow && !hasVerticalExit(source, sourceRow, -1) : sourceRow < maximumRow && !hasVerticalExit(source, sourceRow, 1));
            if (selectedDirection === null || selectedDirection === 0)
                return { success: false, X: 0, Y: 0 };
            const direction = selectedDirection;
            let currentRow = localRow(sourceRow), adjacentRow = localRow(p.AddInt32Unchecked(sourceRow, direction));
            if (currentRow.length === 0 || adjacentRow.length === 0)
                return { success: false, X: 0, Y: 0 };
            let currentTop = p.MinDouble(currentRow, top), currentBottom = p.MaxDouble(currentRow, node => bottom(node, p)), adjacentTop = p.MinDouble(adjacentRow, top), adjacentBottom = p.MaxDouble(adjacentRow, node => bottom(node, p));
            const gap = direction < 0 ? currentTop - adjacentBottom : adjacentTop - currentBottom, halfRequirement = height(rejectEnd, p) + 71, requiredGap = halfRequirement * 2, expansion = Math.max(0, requiredGap - gap);
            if (expansion > 0) {
                const firstShifted = direction < 0 ? sourceRow : p.AddInt32Unchecked(sourceRow, 1);
                shiftRows(firstShifted, expansion);
                currentRow = localRow(sourceRow);
                adjacentRow = localRow(p.AddInt32Unchecked(sourceRow, direction));
                currentTop = p.MinDouble(currentRow, top);
                currentBottom = p.MaxDouble(currentRow, node => bottom(node, p));
                adjacentTop = p.MinDouble(adjacentRow, top);
                adjacentBottom = p.MaxDouble(adjacentRow, node => bottom(node, p));
            }
            const candidateY = direction < 0 ? currentTop - 71 - height(rejectEnd, p) : currentBottom + 71, sourceCenter = centerX(source, p), rejectWidth = width(rejectEnd, p), central = sourceCenter - rejectWidth / 2;
            if (candidateSafe(central, candidateY, []))
                return { success: true, X: central, Y: candidateY };
            const rowDirection = sourceRow % 2 === 0 ? 1 : -1;
            for (let offset = 1; offset <= ordinary.length; offset++) {
                const candidateCenter = sourceCenter + rowDirection * 350 * offset, candidateX = candidateCenter - rejectWidth / 2, verticalX = sourceCenter + rowDirection * (width(source, p) / 2 + 36), vertices = [new Point(verticalX, centerY(source, p)), new Point(verticalX, candidateY + height(rejectEnd, p) / 2)];
                if (!candidateSafe(candidateX, candidateY, vertices))
                    continue;
                return { success: true, X: candidateX, Y: candidateY };
            }
            return { success: false, X: 0, Y: 0 };
            function rowNodes(row) { return [...where(ordinary, node => { const read = n(visualRows).TryGetValue(id(node)); return read.found && read.value === row; })]; }
            function localRow(row) { const rowValues = rowNodes(row), local = [...where(rowValues, node => left(node) < right(source, p) && right(node, p) > left(source))]; return local.length > 0 ? local : rowValues; }
            function hasVerticalExit(exitSource, row, direction) { const rowValues = rowNodes(row), x = centerX(exitSource, p), start = direction < 0 ? p.MinDouble(rowValues, top) - 20 : bottom(exitSource, p), end = direction < 0 ? top(exitSource) : p.MaxDouble(rowValues, node => bottom(node, p)) + 20, minY = Math.min(start, end), maxY = Math.max(start, end); return any(rowValues, node => node !== exitSource && x >= left(node) && x <= right(node, p) && maxY >= top(node) && minY <= bottom(node, p)); }
            function shiftRows(first, offset) { for (const node of where(ordinary, node => { const read = n(visualRows).TryGetValue(id(node)); return read.found && read.value >= first; }))
                coordinate(node, 'y', () => top(node) + offset); for (const [end, row] of where(placedRows, pair => pair[1] >= first)) {
                void row;
                coordinate(end, 'y', () => top(end) + offset);
            } }
            function candidateSafe(x, candidateTop, vertices) {
                const candidate = rejectEnd.deepClone().asObject(), position = new Obj([], undefined, p.HashContext);
                position.set('x', Value.create(x, nativeJsonDomTypes.double, undefined, p.HashContext));
                position.set('y', Value.create(candidateTop, nativeJsonDomTypes.double, undefined, p.HashContext));
                candidate.set('position', position);
                const nodeAvailable = all(concat(ordinary, placed), node => right(candidate, p) + 20 <= left(node) || left(candidate) >= right(node, p) + 20 || bottom(candidate, p) + 20 <= top(node) || top(candidate) >= bottom(node, p) + 20);
                if (!nodeAvailable)
                    return false;
                const route = g.BuildSegments(source, candidate, vertices);
                if (any(route, segment => any(concat(ordinary, placed), node => node !== source && g.IntersectsNode(segment, node))))
                    return false;
                const segments = [...ordinarySegments()];
                return !any(segments, segment => g.IntersectsNode(segment, candidate)) && !any(route, candidateSegment => any(segments, old => g.RouteSegmentsConflict(candidateSegment, old, 36)));
                function* ordinarySegments() { for (const flow of where(flows, flow => !topology.IsRejectEndFlow(flow, byId))) {
                    const source = text(n(flow).get('source')?.get('id') ?? null), target = text(flow.get('target')?.get('id') ?? null);
                    if (source === null || target === null)
                        continue;
                    const sourceRead = n(byId).TryGetValue(source);
                    if (!sourceRead.found)
                        continue;
                    const targetRead = byId.TryGetValue(target);
                    if (!targetRead.found)
                        continue;
                    yield* g.BuildSegments(sourceRead.value, targetRead.value, g.ReadRouteVertices(flow));
                } }
            }
        }
    }
}
