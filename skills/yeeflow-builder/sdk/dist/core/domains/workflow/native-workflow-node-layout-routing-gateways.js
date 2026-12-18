// WorkflowNodeLayoutTool.cs complete fan-out/shared merge routing bodies.
import { NativeJsonDomArray as Arr, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil, nativeWorkflowNodeLeft as left, nativeWorkflowNodeRight as right, nativeWorkflowNodeCenterY as centerY } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowNodeLayoutGeometry } from './native-workflow-node-layout-geometry.js';
import { NativeWorkflowRoutePoint as Point } from './native-workflow-node-layout-models.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (node) => n(n(node).get('id')).getValue(nativeJsonDomTypes.string);
/** Sole original JSON-vertices construction, retaining every ordered point and allocating a fresh DOM tree. */
export function setNativeWorkflowLayoutRouteVertices(flow, points, hashContext) {
    const vertices = new Arr(undefined, undefined, hashContext);
    for (const point of nativeListEnumerable(points)) {
        const node = new Obj([], undefined, hashContext);
        node.set('x', Value.create(n(point).X, nativeJsonDomTypes.double, undefined, hashContext));
        node.set('y', Value.create(point.Y, nativeJsonDomTypes.double, undefined, hashContext));
        vertices.add(node);
    }
    n(flow).set('vertices', vertices);
}
export class NativeWorkflowNodeLayoutGatewayRouting {
    Primitives;
    Geometry;
    constructor(Primitives) {
        this.Primitives = Primitives;
        this.Geometry = new NativeWorkflowNodeLayoutGeometry(Primitives);
    }
    RouteGatewayFanOutFlows(nodes, flows, byId) {
        const p = this.Primitives, g = this.Geometry;
        for (const gateway of p.OrderBy(where(nodes, node => stencil(node) === 'InclusiveGateway'), id, 'ordinal-string')) {
            const gatewayId = id(gateway), outgoing = [...where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === gatewayId)];
            if (outgoing.length < 2 || any(outgoing, flow => g.ReadRouteVertices(flow).length > 0))
                continue;
            const targets = [...select(where(select(outgoing, flow => text(n(flow).get('target')?.get('id') ?? null)), identity => identity !== null && n(byId).ContainsKey(identity)), identity => n(byId).Get(identity))];
            if (targets.length !== outgoing.length || [...p.DistinctByOrdinalString(targets, id)].length !== targets.length)
                continue;
            const gatewayRight = right(gateway, p), nearestLeft = p.MinDouble(targets, left);
            if (nearestLeft - gatewayRight < 24 * 2)
                continue;
            const channelX = (gatewayRight + nearestLeft) / 2, gatewayY = centerY(gateway, p), routes = [];
            let safe = true;
            for (let index = 0; index < outgoing.length; index++) {
                const target = p.ArrayGet(targets, index), targetY = centerY(target, p), vertices = Math.abs(targetY - gatewayY) <= 1 ? [] : [new Point(channelX, gatewayY), new Point(channelX, targetY)], segments = g.BuildSegments(gateway, target, vertices);
                if (any(segments, segment => any(nodes, node => node !== gateway && node !== target && g.IntersectsNode(segment, node)))) {
                    safe = false;
                    break;
                }
                routes.push({ Flow: p.ArrayGet(outgoing, index), Vertices: vertices });
            }
            if (!safe)
                continue;
            for (const route of routes)
                setNativeWorkflowLayoutRouteVertices(route.Flow, route.Vertices, p.HashContext);
        }
    }
    RouteStructuredGatewayMergeFlows(regions, nodes, flows, byId) {
        const p = this.Primitives, g = this.Geometry;
        if (n(regions).length === 0 || n(nodes).length === 0)
            return;
        const channels = g.BuildClearanceChannels(g.BuildAxisBands(nodes, true), 24);
        for (const region of nativeListEnumerable(regions)) {
            const gateway = n(byId).Get(n(region).GatewayId), gatewayCenter = g.Center(gateway);
            for (const sourceId of p.OrderBy(region.SourceIds, identity => centerY(n(byId).Get(identity), p), 'double')) {
                const source = n(byId).Get(sourceId), sourceCenter = g.Center(source);
                if (Math.abs(sourceCenter.Y - gatewayCenter.Y) <= 1)
                    continue;
                const flow = p.FirstOrDefault(flows, null, candidate => n(n(n(candidate).get('source')).get('id')).getValue(nativeJsonDomTypes.string) === sourceId && n(n(n(candidate).get('target')).get('id')).getValue(nativeJsonDomTypes.string) === region.GatewayId);
                if (flow === null)
                    continue;
                const minY = Math.min(sourceCenter.Y, gatewayCenter.Y), maxY = Math.max(sourceCenter.Y, gatewayCenter.Y), applicable = [...where(channels, channel => channel > minY && channel < maxY)], channelY = applicable.length === 0 ? (sourceCenter.Y + gatewayCenter.Y) / 2 : sourceCenter.Y < gatewayCenter.Y ? p.MinDouble(applicable, value => value) : p.MaxDouble(applicable, value => value);
                const targetIsRight = gatewayCenter.X > sourceCenter.X, horizontalGap = targetIsRight ? left(gateway) - right(source, p) : left(source) - right(gateway, p);
                if (horizontalGap <= 0)
                    continue;
                const stub = Math.min(36, horizontalGap / 3), sourceStub = targetIsRight ? right(source, p) + stub : left(source) - stub, targetStub = targetIsRight ? left(gateway) - stub : right(gateway, p) + stub;
                let vertices = [new Point(targetStub, sourceCenter.Y), new Point(targetStub, gatewayCenter.Y)], segments = g.BuildSegments(source, gateway, vertices);
                if (any(segments, segment => any(nodes, node => node !== source && node !== gateway && g.IntersectsNode(segment, node)))) {
                    vertices = [new Point(sourceStub, sourceCenter.Y), new Point(sourceStub, channelY), new Point(targetStub, channelY), new Point(targetStub, gatewayCenter.Y)];
                    segments = g.BuildSegments(source, gateway, vertices);
                    if (any(segments, segment => any(nodes, node => node !== source && node !== gateway && g.IntersectsNode(segment, node))))
                        continue;
                }
                setNativeWorkflowLayoutRouteVertices(flow, vertices, p.HashContext);
            }
        }
    }
}
