// WorkflowNodeLayoutTool.cs complete loop/signal/retry/terminal overlays and position conflict repair.
import { NativeJsonDomArray as Arr, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, allNativeListSequence as all, anyNativeListSequence as any, concatNativeListSequence as concat } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeWidth as width, nativeWorkflowNodeHeight as height, nativeWorkflowNodeLeft as left, nativeWorkflowNodeRight as right, nativeWorkflowNodeTop as top, nativeWorkflowNodeBottom as bottom, nativeWorkflowNodeCenterX as centerX, nativeWorkflowNodeCenterY as centerY, nativeWorkflowDefaultNodeWidth, nativeWorkflowDefaultNodeHeight } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { NativeWorkflowNodeLayoutFlowTopology, nativeWorkflowLayoutAliasOf as aliasOf } from './native-workflow-node-layout-flow-topology.js';
import { NativeWorkflowNodeLayoutGateways, setNativeWorkflowNodeLayoutCoordinate as coordinate } from './native-workflow-node-layout-gateways.js';
import { NativeWorkflowNodeLayoutObstacleRouting } from './native-workflow-node-layout-routing-obstacles.js';
import { NativeWorkflowNodeLayoutRejection } from './native-workflow-node-layout-rejection.js';
import { NativeWorkflowNodePositionAdjustment as Adjustment, NativeWorkflowTerminalRoute as Terminal } from './native-workflow-node-layout-models.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (node) => n(n(node).get('id')).getValue(nativeJsonDomTypes.string);
const sourceId = (node) => n(n(n(node).get('source')).get('id')).getValue(nativeJsonDomTypes.string);
const targetId = (node) => n(n(n(node).get('target')).get('id')).getValue(nativeJsonDomTypes.string);
function* objects(nodes) { for (const node of nodes)
    if (node instanceof Obj)
        yield node; }
export class NativeWorkflowNodeLayoutOverlays {
    Primitives;
    Geometry;
    Topology;
    Gateways;
    Obstacles;
    Rejection;
    constructor(Primitives, outcomes) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
        this.Topology = new NativeWorkflowNodeLayoutFlowTopology(Primitives, outcomes);
        this.Gateways = new NativeWorkflowNodeLayoutGateways(Primitives);
        this.Obstacles = new NativeWorkflowNodeLayoutObstacleRouting(Primitives);
        this.Rejection = new NativeWorkflowNodeLayoutRejection(Primitives, outcomes);
    }
    ResolvePositionConflicts(nodes, context) {
        const p = this.Primitives, g = this.Geometry, occupied = p.CreateDoublePairSet(), adjustments = [], ordered = [...p.OrderBy(where(nodes, node => n(node).get('position') instanceof Obj), node => aliasOf(context, node), 'ordinal-string')];
        for (const node of ordered) {
            const nodeLeft = left(node), nodeTop = top(node);
            if (occupied.Add([nodeLeft, nodeTop]))
                continue;
            let resolved = nodeTop, found = false;
            for (let lane = 1; lane <= p.AddInt32Unchecked(n(nodes).length, 1) && !found; lane++)
                for (const direction of [1, -1]) {
                    const candidate = nodeTop + p.MultiplyInt32Unchecked(direction, lane) * 180;
                    if (!g.IsNodePositionAvailable(node, nodeLeft, candidate, nodes, 20) || occupied.Contains([nodeLeft, candidate]))
                        continue;
                    resolved = candidate;
                    found = true;
                    break;
                }
            if (!found)
                throw new NativeChildRuntimeError('InvalidOperationException', `Workflow layout could not resolve the position conflict for node '${aliasOf(context, node)}'.`);
            const position = new Obj([], undefined, p.HashContext);
            position.set('x', Value.create(nodeLeft, nativeJsonDomTypes.double, undefined, p.HashContext));
            position.set('y', Value.create(resolved, nativeJsonDomTypes.double, undefined, p.HashContext));
            node.set('position', position);
            occupied.Add([nodeLeft, resolved]);
            adjustments.push(new Adjustment(aliasOf(context, node), nodeLeft, nodeTop, nodeLeft, resolved));
        }
        return adjustments;
    }
    FindAvailableLaneY(nodes, moving, center, spacing) {
        const p = this.Primitives, movingIds = p.CreateOrdinalStringSet(select(moving, id));
        for (let lane = 1; lane <= p.AddInt32Unchecked(n(nodes).length, 1); lane++)
            for (const direction of [1, -1]) {
                const candidate = center + p.MultiplyInt32Unchecked(direction, lane) * spacing, occupied = any(nodes, node => !movingIds.Contains(id(node)) && Math.abs(this.Geometry.PositionY(node) - candidate) < spacing * 0.75);
                if (!occupied)
                    return candidate;
            }
        return center + p.AddInt32Unchecked(n(nodes).length, 1) * spacing;
    }
    ApplyFeedbackLoopLanes(nodes, feedback, byId, spacing) {
        const p = this.Primitives, loops = [...p.OrderBy(p.DistinctOrdinalString(select(where(feedback, flow => this.Topology.IsLoopFeedbackFlow(flow, byId)), sourceId)), identity => left(n(byId).Get(identity)), 'double')];
        if (loops.length === 0)
            return;
        let laneY = p.MaxDouble(p.DefaultIfEmptyDouble(select(where(nodes, node => stencil(node) !== 'LoopBody'), node => this.Geometry.PositionY(node)), 400), value => value) + spacing;
        for (const identity of loops) {
            coordinate(n(byId).Get(identity), 'y', () => laneY);
            laneY += spacing;
        }
    }
    CollectRoutingObstacles(roots) {
        return [...concat(roots, children())];
        function* children() { for (const node of where(roots, node => stencil(node) === 'LoopBody')) {
            const value = node.get('children'), items = value instanceof Arr ? value : [];
            yield* where(objects(items), child => stencil(child) !== 'SequenceFlow');
        } }
    }
    PlaceTerminalRetryNodes(nodes, retry, byId, spacing, context) {
        const p = this.Primitives;
        if (n(retry).Count === 0)
            return;
        const retries = p.CreateOrdinalStringSet(retry.Keys), shared = p.CreateOrdinalStringSet(select(where(p.GroupByString(retry.Values, value => value, 'ordinal'), group => p.CountAll(group) > 1), group => group.Key)), occupied = [...where(nodes, node => !retries.Contains(id(node)))];
        for (const [retryId, targetId] of p.OrderBy(retry, pair => aliasOf(context, n(byId).Get(pair[0])), 'ordinal-string')) {
            const node = n(byId).Get(retryId), target = byId.Get(targetId), nodeLeft = left(target), targetTop = top(target), shares = shared.Contains(targetId);
            let selected = null;
            for (let lane = 1; selected === null; lane++) {
                const candidates = shares ? [targetTop - lane * spacing] : [targetTop - lane * spacing, targetTop + lane * spacing];
                for (const candidate of candidates) {
                    if (!this.Geometry.IsNodePositionAvailable(node, nodeLeft, candidate, occupied, 20))
                        continue;
                    selected = candidate;
                    break;
                }
            }
            const position = new Obj([], undefined, p.HashContext);
            position.set('x', Value.create(nodeLeft, nativeJsonDomTypes.double, undefined, p.HashContext));
            position.set('y', Value.create(selected, nativeJsonDomTypes.double, undefined, p.HashContext));
            node.set('position', position);
            occupied.push(node);
        }
    }
    ExpandStraightHorizontalFlowSpacingForLabels(nodes, flows, byId, levels) {
        const p = this.Primitives, g = this.Geometry;
        for (const flow of p.ThenBy(p.ThenBy(p.OrderBy(flows, flow => n(levels).GetValueOrDefault(sourceId(flow)), 'int32'), flow => n(levels).GetValueOrDefault(targetId(flow)), 'int32'), id, 'ordinal-string')) {
            const source = sourceId(flow), target = targetId(flow), first = n(byId).TryGetValue(source);
            if (!first.found)
                continue;
            const second = byId.TryGetValue(target);
            if (!second.found || n(levels).GetValueOrDefault(target) <= levels.GetValueOrDefault(source) || Math.abs(centerY(first.value, p) - centerY(second.value, p)) > 1)
                continue;
            const sourceNode = first.value, targetNode = second.value, doc = text(flow.get('properties')?.get('documentation') ?? null);
            let label = doc === null ? '' : trimBuilderWhitespace(doc);
            if (label.length === 0) {
                const name = text(flow.get('properties')?.get('name') ?? null);
                label = name === null ? '' : trimBuilderWhitespace(name);
            }
            if (label.length === 0)
                continue;
            const segments = g.BuildSegments(sourceNode, targetNode, []);
            if (segments.length !== 1 || !p.ArrayGet(segments, 0).IsHorizontal || any(nodes, node => node !== sourceNode && node !== targetNode && g.IntersectsNode(p.ArrayGet(segments, 0), node)))
                continue;
            const required = Math.min(266, g.EstimateFlowLabelWidth(label) + 24), isRight = centerX(targetNode, p) > centerX(sourceNode, p), available = isRight ? left(targetNode) - right(sourceNode, p) : left(sourceNode) - right(targetNode, p), deficit = required - available;
            if (deficit <= 0)
                continue;
            const boundary = isRight ? centerX(targetNode, p) : centerX(sourceNode, p);
            for (const node of where(nodes, node => centerX(node, p) >= boundary - 1))
                coordinate(node, 'x', () => left(node) + deficit);
        }
    }
    ResolveTerminalConnectorClearance(nodes, flows, byId, reserved = null) {
        const p = this.Primitives, g = this.Geometry, maybeRoutes = select(flows, flow => { const source = sourceId(flow), target = targetId(flow), first = n(byId).TryGetValue(source); if (!first.found)
            return null; const second = byId.TryGetValue(target); return second.found ? new Terminal(source, target, g.BuildSegments(first.value, second.value, g.ReadRouteVertices(flow))) : null; }), routes = [...select(where(maybeRoutes, route => route !== null), route => route)];
        const rejectEnds = [...p.ThenBy(p.ThenBy(p.OrderBy(where(nodes, node => stencil(node) === 'EndRejectEvent'), top, 'double'), left, 'double'), id, 'ordinal-string')];
        let moved = false;
        const movedNormal = p.CreateOrdinalStringSet();
        for (const normal of p.ThenBy(p.ThenBy(p.OrderBy(where(nodes, node => stencil(node) === 'EndNoneEvent'), top, 'double'), left, 'double'), id, 'ordinal-string')) {
            const identity = id(normal), incoming = [...where(routes, route => route.TargetId === identity)];
            if (incoming.length < 2)
                continue;
            const conflicts = [...where(rejectEnds, end => any(incoming, route => any(route.Segments, segment => g.IsWithinConnectorClearance(segment, g.Bounds(end), 36))))];
            if (conflicts.length < 2)
                continue;
            const desired = p.MaxDouble(conflicts, node => right(node, p)) + 36;
            if (left(normal) >= desired - 1)
                continue;
            const available = g.FindAvailableRightwardPosition(normal, desired, nodes, 20);
            coordinate(normal, 'x', () => available);
            movedNormal.Add(identity);
            moved = true;
        }
        const stable = [...where(routes, route => !movedNormal.Contains(route.TargetId))];
        for (const end of rejectEnds) {
            const identity = id(end);
            if (reserved?.Contains(identity) === true)
                continue;
            const bounds = g.Bounds(end), segments = [...where(flattenRoutes(where(stable, route => route.TargetId !== identity)), segment => g.IsWithinConnectorClearance(segment, bounds, 36))];
            if (segments.length === 0)
                continue;
            const endWidth = width(end, p), currentLeft = left(end), endTop = top(end), candidates = [...p.ThenBy(p.OrderBy(p.DistinctDouble(candidateXs()), candidate => Math.abs(candidate - currentLeft), 'double'), value => value, 'double')];
            const selected = p.FirstOrDefault(candidates, Number.NaN, candidate => g.IsNodePositionAvailable(end, candidate, endTop, nodes, 20) && all(where(stable, route => route.TargetId !== identity), route => all(route.Segments, segment => !g.IsWithinConnectorClearance(segment, g.Bounds(end, candidate, endTop), 36))));
            if (selected === null || Number.isNaN(selected) || Math.abs(selected - currentLeft) <= 1)
                continue;
            coordinate(end, 'x', () => selected);
            moved = true;
            function* candidateXs() { for (const segment of segments) {
                if (g.IsNearlyVertical(segment)) {
                    yield g.ConnectorX(segment) - 36 - endWidth;
                    yield g.ConnectorX(segment) + 36;
                }
                else if (g.IsNearlyHorizontal(segment)) {
                    yield segment.MinX - 36 - endWidth;
                    yield segment.MaxX + 36;
                }
            } }
        }
        return moved;
        function* flattenRoutes(values) { for (const route of values)
            yield* route.Segments; }
    }
    MoveSignalBranchesToFirstRows(nodes, flows, context) {
        const p = this.Primitives, byId = p.ToOrdinalDictionary(nodes, id, node => node, p.Types.Node);
        const eligible = where(flows, flow => n(flow).get('source')?.get('id') != null && flow.get('target')?.get('id') != null), targetsBySource = p.ToOrdinalDictionary(p.GroupByString(eligible, sourceId, 'ordinal'), group => group.Key, group => [...p.DistinctOrdinalString(where(select(group, targetId), identity => byId.ContainsKey(identity)))], p.Types.StringArray);
        const ordinaryReachable = p.CreateOrdinalStringSet(), ordinaryPending = p.CreateStringQueue(select(where(nodes, node => stencil(node) === 'StartNoneEvent'), id));
        for (;;) {
            const read = ordinaryPending.TryDequeue();
            if (!read.found)
                break;
            if (!ordinaryReachable.Add(read.value))
                continue;
            const targets = targetsBySource.TryGetValue(read.value);
            if (targets.found)
                for (const target of targets.value)
                    ordinaryPending.Enqueue(target);
        }
        const claimed = p.CreateOrdinalStringSet(), components = [...where(select(p.OrderBy(where(nodes, node => stencil(node) === 'SignalEvent'), node => aliasOf(context, node), 'ordinal-string'), signal => {
                const exclusive = [], pending = p.CreateStringQueue([id(signal)]);
                for (;;) {
                    const read = pending.TryDequeue();
                    if (!read.found)
                        break;
                    const identity = read.value;
                    if (ordinaryReachable.Contains(identity) || !claimed.Add(identity))
                        continue;
                    const node = byId.TryGetValue(identity);
                    if (!node.found)
                        continue;
                    exclusive.push(node.value);
                    const targets = targetsBySource.TryGetValue(identity);
                    if (targets.found)
                        for (const target of targets.value)
                            pending.Enqueue(target);
                }
                return [...exclusive];
            }), component => component.length > 0)];
        if (components.length === 0)
            return;
        const ordinary = [...where(nodes, node => !claimed.Contains(id(node)))], layout = [...where(ordinary, node => stencil(node) !== 'EndRejectEvent')], rejects = this.Rejection.GetRejectEndGroups(flows, byId, context), needsSlot = any(rejects, group => any(group, source => !claimed.Contains(id(source))) && (group.length !== 1 || !this.Topology.HasOnlyRejectOutgoingFlow(p.ArrayGet(group, 0), flows, byId)));
        let nextTop = 100;
        for (const component of components) {
            const currentTop = p.MinDouble(component, top), offset = nextTop - currentTop;
            for (const node of component) {
                const position = n(node.get('position')).asObject();
                position.set('y', Value.create(top(node) + offset, nativeJsonDomTypes.double, undefined, p.HashContext));
            }
            alignPrefix(component);
            nextTop = p.MaxDouble(component, visualBottom) + 140;
        }
        if (needsSlot)
            nextTop = p.MaxDouble(p.ArrayGet(components, components.length - 1), visualBottom) + Math.max(140, 125 + 20);
        if (layout.length > 0) {
            const ordinaryTop = p.MinDouble(layout, top), offset = nextTop - ordinaryTop;
            for (const node of ordinary)
                coordinate(node, 'y', () => top(node) + offset);
        }
        function alignPrefix(component) {
            const ids = p.CreateOrdinalStringSet(select(component, id)), incoming = p.ToOrdinalDictionary(ids, identity => identity, () => 0, p.Types.Int32);
            for (const source of ids) {
                const targets = targetsBySource.TryGetValue(source);
                if (!targets.found)
                    continue;
                for (const target of where(targets.value, identity => ids.Contains(identity)))
                    incoming.Set(target, p.AddInt32Unchecked(incoming.Get(target), 1));
            }
            const signal = p.First(component), anchor = centerY(signal, p);
            let current = id(signal);
            const visited = p.CreateOrdinalStringSet();
            while (visited.Add(current)) {
                const node = byId.Get(current);
                coordinate(node, 'y', () => anchor - height(node, p) / 2);
                const next = [...where(targetsBySource.GetValueOrDefault(current, []), identity => ids.Contains(identity))];
                if (next.length !== 1 || incoming.Get(p.ArrayGet(next, 0)) !== 1)
                    break;
                current = p.ArrayGet(next, 0);
            }
        }
        function visualBottom(node) { return top(node) + (node.get('size')?.get('height')?.getValue(nativeJsonDomTypes.double) ?? height(node, p)); }
    }
    ApplyLoopBodyLayout(roots, flows, context) {
        const p = this.Primitives, g = this.Geometry, bodies = p.ToOrdinalDictionary(where(roots, node => stencil(node) === 'LoopBody'), id, node => node, p.Types.Node), byId = p.ToOrdinalDictionary(roots, id, node => node, p.Types.Node), loops = [...p.OrderBy(where(roots, node => stencil(node) === 'Loop'), left, 'double')];
        const placedBodies = [];
        for (const loop of loops) {
            const bodyId = text(loop.get('bodyRef'));
            if (bodyId === null)
                continue;
            const read = bodies.TryGetValue(bodyId);
            if (!read.found)
                continue;
            const body = read.value, childrenValue = body.get('children'), children = childrenValue instanceof Arr ? childrenValue : new Arr(undefined, undefined, p.HashContext), childNodes = [...where(objects(children), node => stencil(node) !== 'SequenceFlow')], childFlows = [...where(objects(children), node => stencil(node) === 'SequenceFlow')], childById = p.ToOrdinalDictionary(childNodes, id, node => node, p.Types.Node), levels = p.ToOrdinalDictionary(childNodes, id, () => 0, p.Types.Int32);
            let changed;
            do {
                changed = false;
                for (const flow of childFlows) {
                    const source = text(flow.get('source')?.get('id') ?? null), target = text(flow.get('target')?.get('id') ?? null);
                    if (target === null || !childById.ContainsKey(target))
                        continue;
                    let candidate;
                    if (source === bodyId)
                        candidate = 0;
                    else if (source !== null) {
                        const sourceLevel = levels.TryGetValue(source);
                        candidate = sourceLevel.found ? p.AddInt32Unchecked(sourceLevel.value, 1) : 0;
                    }
                    else
                        candidate = 0;
                    if (candidate <= levels.Get(target) || candidate >= childNodes.length)
                        continue;
                    levels.Set(target, candidate);
                    changed = true;
                }
            } while (changed);
            const maxLevel = p.MaxInt32(p.DefaultIfEmptyInt32Value(levels.Values, 0), value => value), maxRows = p.MaxInt32(p.DefaultIfEmptyInt32Value(select(p.GroupByInt32(levels.Values, value => value), group => p.CountAll(group)), 1), value => value), bodyWidth = Math.max(340, 80 * 2 + p.AddInt32Unchecked(maxLevel, 1) * nativeWorkflowDefaultNodeWidth + maxLevel * 70);
            let bodyHeight = Math.max(172, 70 + 2 + maxRows * nativeWorkflowDefaultNodeHeight + p.SubtractInt32Unchecked(maxRows, 1) * 80 + 40);
            const loopY = g.PositionY(loop), bodyX = centerX(loop, p) - bodyWidth / 2, bodyRight = bodyX + bodyWidth, position = new Obj([], undefined, p.HashContext);
            let bodyY = loopY + 140;
            position.set('x', Value.create(bodyX, nativeJsonDomTypes.double, undefined, p.HashContext));
            position.set('y', Value.create(bodyY, nativeJsonDomTypes.double, undefined, p.HashContext));
            body.set('position', position);
            for (const column of p.GroupByInt32(childNodes, node => levels.Get(id(node)))) {
                const ordered = [...p.OrderBy(column, id, 'ordinal-string')];
                for (let row = 0; row < ordered.length; row++) {
                    const node = p.ArrayGet(ordered, row), position = new Obj([], undefined, p.HashContext);
                    position.set('x', Value.create(bodyX + 80 + column.Key * (nativeWorkflowDefaultNodeWidth + 70), nativeJsonDomTypes.double, undefined, p.HashContext));
                    position.set('y', Value.create(bodyY + 70 + 2 + row * (nativeWorkflowDefaultNodeHeight + 80), nativeJsonDomTypes.double, undefined, p.HashContext));
                    node.set('position', position);
                }
            }
            if (childNodes.length > 0) {
                this.Gateways.ApplyFanOutLaneAnchors(childFlows, [], childById, levels, p.CreateOrdinalDictionary(p.StringType), context, nativeWorkflowDefaultNodeHeight + 80);
                const desired = bodyY + 70 + 2, actual = p.MinDouble(childNodes, top);
                if (actual < desired) {
                    const offset = desired - actual;
                    for (const child of childNodes)
                        coordinate(child, 'y', () => top(child) + offset);
                }
                const childrenBottom = p.MaxDouble(childNodes, node => bottom(node, p));
                bodyHeight = Math.max(bodyHeight, childrenBottom - bodyY + 40);
            }
            const size = new Obj([], undefined, p.HashContext);
            size.set('width', Value.create(bodyWidth, nativeJsonDomTypes.double, undefined, p.HashContext));
            size.set('height', Value.create(bodyHeight, nativeJsonDomTypes.double, undefined, p.HashContext));
            body.set('size', size);
            // Reserve the full container after laying out its children, since branching can grow its height.
            for (const other of p.OrderBy(placedBodies, top, 'double')) {
                if (g.RectanglesOverlap(g.Bounds(body, bodyX, bodyY), g.Bounds(other), 20))
                    bodyY = bottom(other, p) + 20;
            }
            const offsetY = bodyY - top(body);
            if (offsetY > 0) {
                coordinate(body, 'y', () => bodyY);
                for (const child of childNodes)
                    coordinate(child, 'y', () => top(child) + offsetY);
            }
            placedBodies.push(body);
            moveTerminalExits();
            const bodyBottom = bodyY + bodyHeight, placed = [];
            for (const blocker of p.OrderBy(where(roots, node => node !== loop && node !== body && stencil(node) !== 'LoopBody' && overlapsBody(node)), node => g.PositionY(node), 'double')) {
                let blockerTop = g.PositionY(blocker);
                const blockerBottom = blockerTop + height(blocker, p);
                if (blockerBottom + 20 <= bodyY)
                    continue;
                let minimum = bodyBottom + 20;
                for (const old of where(placed, overlapsHorizontally))
                    minimum = Math.max(minimum, bottom(old, p) + 20);
                if (blockerTop < minimum) {
                    blockerTop = minimum;
                    coordinate(blocker, 'y', () => blockerTop);
                }
                placed.push(blocker);
                function overlapsHorizontally(old) { const blockerLeft = left(blocker), blockerRight = blockerLeft + (blocker.get('size')?.get('width')?.getValue(nativeJsonDomTypes.double) ?? width(blocker, p)), oldLeft = left(old), oldRight = oldLeft + (old.get('size')?.get('width')?.getValue(nativeJsonDomTypes.double) ?? width(old, p)); return blockerLeft < oldRight + 20 && blockerRight + 20 > oldLeft; }
            }
            for (const flow of childFlows)
                flow.set('vertices', new Arr(undefined, undefined, p.HashContext));
            this.Obstacles.RouteBlockedAlignedFlows(childNodes, childFlows, childById);
            this.Obstacles.RouteBlockedCrossLaneFlows(childNodes, childFlows, childById);
            function overlapsBody(node) { const nodeLeft = left(node), nodeWidth = node.get('size')?.get('width')?.getValue(nativeJsonDomTypes.double) ?? width(node, p); return nodeLeft < bodyRight && nodeLeft + nodeWidth > bodyX; }
            function moveTerminalExits() {
                const loopId = id(loop), ids = where(select(where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === loopId), flow => text(n(flow).get('target')?.get('id') ?? null)), identity => { if (identity === null || identity === bodyId)
                    return false; const read = byId.TryGetValue(identity); return read.found && stencil(read.value) === 'EndNoneEvent'; }), exits = [...where(p.DistinctByOrdinalString(select(ids, identity => byId.Get(identity)), id), exit => top(exit) > loopY && overlapsBody(exit))];
                for (const exit of exits) {
                    const exitWidth = width(exit, p), rightX = bodyRight + 100, leftX = bodyX - 100 - exitWidth, initial = centerX(exit, p) >= centerX(loop, p) ? [rightX, leftX] : [leftX, rightX];
                    let selected = p.FirstOrDefault(initial, Number.NaN, candidate => exitAvailable(exit, candidate, loopY));
                    if (selected === null || Number.isNaN(selected))
                        for (let offset = 1; offset <= n(roots).length; offset++) {
                            const rightCandidate = rightX + offset * 280;
                            if (exitAvailable(exit, rightCandidate, loopY)) {
                                selected = rightCandidate;
                                break;
                            }
                            const leftCandidate = leftX - offset * 280;
                            if (exitAvailable(exit, leftCandidate, loopY)) {
                                selected = leftCandidate;
                                break;
                            }
                        }
                    if (selected === null || Number.isNaN(selected))
                        selected = rightX + p.AddInt32Unchecked(n(roots).length, 1) * 280;
                    coordinate(exit, 'x', () => n(selected));
                    coordinate(exit, 'y', () => loopY);
                }
            }
            function exitAvailable(exit, candidateX, candidateY) { const candidateRight = candidateX + width(exit, p), candidateBottom = candidateY + height(exit, p); return all(roots, node => { if (node === exit || node === body)
                return true; const nodeLeft = left(node), nodeTop = top(node), nodeWidth = node.get('size')?.get('width')?.getValue(nativeJsonDomTypes.double) ?? width(node, p), nodeHeight = node.get('size')?.get('height')?.getValue(nativeJsonDomTypes.double) ?? height(node, p); return candidateRight + 20 <= nodeLeft || candidateX >= nodeLeft + nodeWidth + 20 || candidateBottom + 20 <= nodeTop || candidateY >= nodeTop + nodeHeight + 20; }); }
        }
    }
}
