// WorkflowNodeLayoutTool.cs complete aligned/cross-lane obstacle routing and candidate scoring.
import { nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, concatNativeListSequence as concat } from '../list/native-definition-projection.js';
import { nativeWorkflowNodeLeft as left, nativeWorkflowNodeTop as top, nativeWorkflowNodeRight as right, nativeWorkflowNodeBottom as bottom, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { NativeWorkflowRoutePoint as Point, NativeWorkflowAlignedFlowRoute as Aligned, NativeWorkflowOccupiedRoute as Occupied } from './native-workflow-node-layout-models.js';
import { setNativeWorkflowLayoutRouteVertices } from './native-workflow-node-layout-routing-gateways.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (node) => n(n(n(node).get('id'))).getValue(nativeJsonDomTypes.string);
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
export class NativeWorkflowNodeLayoutObstacleRouting {
    Primitives;
    Geometry;
    constructor(Primitives) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
    }
    RouteBlockedCrossLaneFlows(nodes, flows, byId, fixedObstacleFlows = null) {
        const p = this.Primitives, g = this.Geometry;
        if (n(nodes).length === 0)
            return;
        const rows = g.BuildAxisBands(nodes, true), columns = g.BuildAxisBands(nodes, false), rowChannels = g.BuildClearanceChannels(rows, 24), columnChannels = g.BuildClearanceChannels(columns, 24);
        const graphTop = p.ArrayGet(rows, 0).Start, graphBottom = p.ArrayGet(rows, rows.length - 1).End, graphLeft = p.ArrayGet(columns, 0).Start, graphRight = p.ArrayGet(columns, columns.length - 1).End;
        const reroutedIds = p.CreateOrdinalStringSet(select(flows, id));
        const initialRoutes = select(p.DistinctByOrdinalString(concat(flows, fixedObstacleFlows ?? []), id), flow => {
            const flowId = id(flow), source = sourceId(flow), target = targetId(flow), vertices = g.ReadRouteVertices(flow), sourceRead = n(byId).TryGetValue(source);
            if (!sourceRead.found)
                return null;
            const targetRead = byId.TryGetValue(target);
            if (!targetRead.found)
                return null;
            const aligned = Math.abs(centerX(sourceRead.value, p) - centerX(targetRead.value, p)) <= 1 || Math.abs(centerY(sourceRead.value, p) - centerY(targetRead.value, p)) <= 1;
            return vertices.length > 0 || (!reroutedIds.Contains(flowId) && aligned) ? new Occupied(-1, source, target, g.BuildSegments(sourceRead.value, targetRead.value, vertices)) : null;
        });
        const occupied = [...select(where(initialRoutes, route => route !== null), route => route)];
        let exteriorCount = 0;
        for (const flow of p.OrderBy(flows, id, 'ordinal-string')) {
            if (g.ReadRouteVertices(flow).length > 0)
                continue;
            const source = sourceId(flow), target = targetId(flow), sourceRead = n(byId).TryGetValue(source);
            if (!sourceRead.found)
                continue;
            const targetRead = byId.TryGetValue(target);
            if (!targetRead.found)
                continue;
            const sourceNode = sourceRead.value, targetNode = targetRead.value, sourceCenter = g.Center(sourceNode), targetCenter = g.Center(targetNode);
            if (Math.abs(sourceCenter.X - targetCenter.X) <= 1 || Math.abs(sourceCenter.Y - targetCenter.Y) <= 1)
                continue;
            const elbows = [[new Point(sourceCenter.X, targetCenter.Y)], [new Point(targetCenter.X, sourceCenter.Y)]], columnThenRowBlocked = hasNodeCollision(g.BuildSegments(sourceNode, targetNode, p.ArrayGet(elbows, 0)), sourceNode, targetNode), rowThenColumnBlocked = hasNodeCollision(g.BuildSegments(sourceNode, targetNode, p.ArrayGet(elbows, 1)), sourceNode, targetNode);
            if (!columnThenRowBlocked && !rowThenColumnBlocked)
                continue;
            const minY = Math.min(sourceCenter.Y, targetCenter.Y), maxY = Math.max(sourceCenter.Y, targetCenter.Y), minX = Math.min(sourceCenter.X, targetCenter.X), maxX = Math.max(sourceCenter.X, targetCenter.X), applicableRows = [...where(rowChannels, channel => channel > minY && channel < maxY)], applicableColumns = [...where(columnChannels, channel => channel > minX && channel < maxX)];
            const candidates = [];
            for (const channel of applicableRows)
                candidates.push({ Vertices: [new Point(sourceCenter.X, channel), new Point(targetCenter.X, channel)], Exterior: false });
            for (const channel of applicableColumns)
                candidates.push({ Vertices: [new Point(channel, sourceCenter.Y), new Point(channel, targetCenter.Y)], Exterior: false });
            for (const y of applicableRows)
                for (const x of applicableColumns) {
                    candidates.push({ Vertices: [new Point(sourceCenter.X, y), new Point(x, y), new Point(x, targetCenter.Y)], Exterior: false });
                    candidates.push({ Vertices: [new Point(x, sourceCenter.Y), new Point(x, y), new Point(targetCenter.X, y)], Exterior: false });
                }
            const exteriorOffset = (exteriorCount + 1) * 18, exteriorRows = [graphTop - 120 - exteriorOffset, graphBottom + 120 + exteriorOffset], exteriorColumns = [graphLeft - 120 - exteriorOffset, graphRight + 120 + exteriorOffset];
            for (const channel of exteriorRows)
                candidates.push({ Vertices: [new Point(sourceCenter.X, channel), new Point(targetCenter.X, channel)], Exterior: true });
            for (const channel of exteriorColumns)
                candidates.push({ Vertices: [new Point(channel, sourceCenter.Y), new Point(channel, targetCenter.Y)], Exterior: true });
            for (const y of exteriorRows)
                for (const x of exteriorColumns) {
                    candidates.push({ Vertices: [new Point(sourceCenter.X, y), new Point(x, y), new Point(x, targetCenter.Y)], Exterior: true });
                    candidates.push({ Vertices: [new Point(x, sourceCenter.Y), new Point(x, y), new Point(targetCenter.X, y)], Exterior: true });
                }
            let selected = null, selectedSegments = null, selectedExterior = false, scoreSelected = Number.POSITIVE_INFINITY;
            for (const candidate of candidates) {
                const vertices = candidate.Vertices, exterior = candidate.Exterior, segments = g.BuildSegments(sourceNode, targetNode, vertices);
                if (hasNodeCollision(segments, sourceNode, targetNode))
                    continue;
                const overlap = p.SumDouble(occupied, existing => {
                    const shares = source === existing.SourceId || source === existing.TargetId || target === existing.SourceId || target === existing.TargetId, allowed = shares ? 100 : 1;
                    return p.SumDouble(segments, segment => p.SumDouble(existing.Segments, old => Math.max(0, g.OverlapLength(segment, old) - allowed)));
                });
                const crossings = p.SumInt32(occupied, existing => { const shares = source === existing.SourceId || source === existing.TargetId || target === existing.SourceId || target === existing.TargetId; return shares ? 0 : p.SumInt32(segments, segment => p.Count(existing.Segments, old => g.Crosses(segment, old))); });
                const horizontal = vertices.length === 2 && Math.abs(p.ArrayGet(vertices, 0).Y - p.ArrayGet(vertices, 1).Y) <= 1, vertical = vertices.length === 2 && Math.abs(p.ArrayGet(vertices, 0).X - p.ArrayGet(vertices, 1).X) <= 1;
                const orientationPenalty = horizontal && !columnThenRowBlocked ? 10000 : vertical && !rowThenColumnBlocked ? 10000 : 0, score = crossings * 1000000 + overlap * 10000 + (exterior ? 100000000 : 0) + orientationPenalty + segments.length * 100 + p.SumDouble(segments, segment => segment.Length);
                if (score >= scoreSelected)
                    continue;
                selected = vertices;
                selectedSegments = segments;
                selectedExterior = exterior;
                scoreSelected = score;
            }
            if (selected === null || selectedSegments === null)
                continue;
            setNativeWorkflowLayoutRouteVertices(flow, selected, p.HashContext);
            occupied.push(new Occupied(-1, source, target, selectedSegments));
            if (selectedExterior)
                exteriorCount++;
            function hasNodeCollision(segments, routeSource, routeTarget) { return any(segments, segment => any(nodes, node => node !== routeSource && node !== routeTarget && g.IntersectsNode(segment, node))); }
        }
    }
    RouteBlockedAlignedFlows(nodes, flows, byId, fixedObstacleFlows = null) {
        const p = this.Primitives, g = this.Geometry;
        if (n(nodes).length === 0)
            return;
        const graphLeft = p.MinDouble(nodes, left), graphTop = p.MinDouble(nodes, top), graphRight = p.MaxDouble(nodes, node => right(node, p)), graphBottom = p.MaxDouble(nodes, node => bottom(node, p)), alignedRoutes = [];
        for (const flow of nativeListEnumerable(flows)) {
            const source = sourceId(flow), target = targetId(flow), sourceRead = n(byId).TryGetValue(source);
            if (!sourceRead.found)
                continue;
            const targetRead = byId.TryGetValue(target);
            if (!targetRead.found)
                continue;
            const sourceNode = sourceRead.value, targetNode = targetRead.value, sourceCenter = g.Center(sourceNode), targetCenter = g.Center(targetNode), vertical = Math.abs(sourceCenter.X - targetCenter.X) <= 1, horizontal = Math.abs(sourceCenter.Y - targetCenter.Y) <= 1;
            if (vertical === horizontal)
                continue;
            const direct = g.BuildSegments(sourceNode, targetNode, []), blockers = [...where(nodes, node => node !== sourceNode && node !== targetNode && any(direct, segment => g.IntersectsNode(segment, node)))];
            alignedRoutes.push(new Aligned(flow, source, target, sourceNode, targetNode, direct, blockers, vertical));
        }
        const fixedSegments = [...concat(unblockedSegments(), fixedObstacleSegments())], occupied = [];
        for (const route of p.OrderBy(where(alignedRoutes, route => route.Blockers.length > 0), route => id(route.Flow), 'ordinal-string')) {
            const sourceCenter = g.Center(route.Source), targetCenter = g.Center(route.Target), detours = [route.Source, route.Target, ...route.Blockers];
            let candidates;
            if (route.Vertical) {
                const detourLeft = p.MinDouble(detours, left), detourRight = p.MaxDouble(detours, node => right(node, p));
                candidates = select(p.DistinctDouble([detourLeft - 36, detourRight + 36, graphLeft - 120, graphRight + 120]), x => [new Point(x, sourceCenter.Y), new Point(x, targetCenter.Y)]);
            }
            else {
                const detourTop = p.MinDouble(detours, top), detourBottom = p.MaxDouble(detours, node => bottom(node, p));
                candidates = select(p.DistinctDouble([detourTop - 36, detourBottom + 36, graphTop - 120, graphBottom + 120]), y => [new Point(sourceCenter.X, y), new Point(targetCenter.X, y)]);
            }
            let selected = null, selectedSegments = null, scoreSelected = Number.POSITIVE_INFINITY;
            for (const vertices of candidates) {
                const segments = g.BuildSegments(route.Source, route.Target, vertices);
                if (any(segments, segment => any(nodes, node => node !== route.Source && node !== route.Target && g.IntersectsNode(segment, node))))
                    continue;
                let conflicts = p.SumInt32(fixedSegments, fixedSegment => p.Count(segments, segment => g.Crosses(segment, fixedSegment) || g.OverlapLength(segment, fixedSegment) > 1));
                conflicts = p.AddInt32Unchecked(conflicts, p.SumInt32(occupied, existing => p.SumInt32(segments, segment => p.Count(existing.Segments, old => g.Crosses(segment, old) || g.OverlapLength(segment, old) > 1))));
                const score = conflicts * 1000000 + p.SumDouble(segments, segment => segment.Length);
                if (score >= scoreSelected)
                    continue;
                selected = vertices;
                selectedSegments = segments;
                scoreSelected = score;
            }
            if (selected === null || selectedSegments === null)
                continue;
            setNativeWorkflowLayoutRouteVertices(route.Flow, selected, p.HashContext);
            occupied.push(new Occupied(-1, route.SourceId, route.TargetId, selectedSegments));
        }
        function* unblockedSegments() { for (const route of where(alignedRoutes, route => route.Blockers.length === 0))
            yield* route.DirectSegments; }
        function* fixedObstacleSegments() {
            for (const flow of fixedObstacleFlows ?? []) {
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
            }
        }
    }
}
