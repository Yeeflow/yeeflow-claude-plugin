// Complete leaf geometry methods from WorkflowNodeLayoutTool.cs; Graph geometry and JSON DOM have one existing owner.
import { NativeJsonDomArray as Arr } from '../../native-json-dom.js';
import { NativeJsonDomObject, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, allNativeListSequence } from '../list/native-definition-projection.js';
import { nativeWorkflowNodeLeft, nativeWorkflowNodeTop, nativeWorkflowNodeRight, nativeWorkflowNodeBottom, nativeWorkflowNodeWidth, nativeWorkflowNodeHeight, nativeWorkflowNodeCenterX, nativeWorkflowNodeCenterY } from './native-workflow-node-graph-mutations.js';
import { NativeWorkflowAxisBand as AxisBand, NativeWorkflowLayoutRect as Rect, NativeWorkflowRoutePoint as Point, NativeWorkflowRouteSegment as Segment } from './native-workflow-node-layout-models.js';
export class NativeWorkflowNodeLayoutGeometry {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Bounds(node, left, top) {
        if (arguments.length === 1)
            return new Rect(nativeWorkflowNodeLeft(node), nativeWorkflowNodeTop(node), nativeWorkflowNodeRight(node, this.Primitives), nativeWorkflowNodeBottom(node, this.Primitives));
        return new Rect(left, top, left + nativeWorkflowNodeWidth(node, this.Primitives), top + nativeWorkflowNodeHeight(node, this.Primitives));
    }
    RectanglesOverlap(first, second, clearance) {
        return first.Right + clearance > second.Left && first.Left < second.Right + clearance
            && first.Bottom + clearance > second.Top && first.Top < second.Bottom + clearance;
    }
    IsNearlyHorizontal(segment) { return Math.abs(segment.Start.Y - segment.End.Y) <= 12; }
    IsNearlyVertical(segment) { return Math.abs(segment.Start.X - segment.End.X) <= 12; }
    ConnectorX(segment) { return (segment.Start.X + segment.End.X) / 2; }
    ConnectorY(segment) { return (segment.Start.Y + segment.End.Y) / 2; }
    IsWithinConnectorClearance(segment, bounds, clearance) {
        if (this.IsNearlyHorizontal(segment)) {
            const y = this.ConnectorY(segment);
            return y > bounds.Top - clearance && y < bounds.Bottom + clearance && segment.MaxX > bounds.Left - clearance && segment.MinX < bounds.Right + clearance;
        }
        if (this.IsNearlyVertical(segment)) {
            const x = this.ConnectorX(segment);
            return x > bounds.Left - clearance && x < bounds.Right + clearance && segment.MaxY > bounds.Top - clearance && segment.MinY < bounds.Bottom + clearance;
        }
        return false;
    }
    IsNodePositionAvailable(moving, left, top, nodes, clearance) {
        return allNativeListSequence(nodes, node => node === moving || !this.RectanglesOverlap(this.Bounds(moving, left, top), this.Bounds(node), clearance));
    }
    FindAvailableRightwardPosition(moving, desiredLeft, nodes, clearance) {
        let candidateLeft = desiredLeft;
        const top = nativeWorkflowNodeTop(moving);
        for (let attempt = 0; attempt <= n(nodes).length; attempt++) {
            const collisions = [];
            for (const node of nativeListEnumerable(nodes))
                if (node !== moving && this.RectanglesOverlap(this.Bounds(moving, candidateLeft, top), this.Bounds(node), clearance))
                    collisions.push(node);
            if (collisions.length === 0)
                return candidateLeft;
            candidateLeft = this.Primitives.MaxDouble(collisions, node => nativeWorkflowNodeRight(node, this.Primitives)) + clearance;
        }
        return candidateLeft;
    }
    Center(node) { return new Point(nativeWorkflowNodeCenterX(node, this.Primitives), nativeWorkflowNodeCenterY(node, this.Primitives)); }
    PositionY(node) { return n(n(n(node).get('position')).get('y')).getValue(nativeJsonDomTypes.double); }
    ReadRouteVertices(flow) {
        const value = n(flow).get('vertices'), vertices = value instanceof Arr ? value : [];
        const result = [];
        for (const vertex of vertices)
            if (vertex instanceof NativeJsonDomObject)
                result.push(new Point(n(vertex.get('x')).getValue(nativeJsonDomTypes.double), n(vertex.get('y')).getValue(nativeJsonDomTypes.double)));
        return result;
    }
    BoundaryAnchor(node, toward) {
        const center = this.Center(node), dx = toward.X - center.X, dy = toward.Y - center.Y;
        const halfWidth = nativeWorkflowNodeWidth(node, this.Primitives) / 2, halfHeight = nativeWorkflowNodeHeight(node, this.Primitives) / 2;
        if (Math.abs(dx) * halfHeight >= Math.abs(dy) * halfWidth)
            return new Point(center.X + this.Primitives.SignDouble(dx) * halfWidth, center.Y);
        return new Point(center.X, center.Y + this.Primitives.SignDouble(dy) * halfHeight);
    }
    BuildSegments(source, target, vertices) {
        const sourceCenter = this.Center(source), targetCenter = this.Center(target), first = n(vertices).length > 0 ? vertices[0] : targetCenter;
        const last = n(vertices).length > 0 ? vertices[vertices.length - 1] : sourceCenter;
        const points = [this.BoundaryAnchor(source, first)];
        points.push(...nativeListEnumerable(vertices));
        points.push(this.BoundaryAnchor(target, last));
        const result = [];
        for (const segment of this.Primitives.Zip(points, this.Primitives.Skip(points, 1), (start, end) => new Segment(start, end)))
            if (segment.Length > 1)
                result.push(segment);
        return result;
    }
    IntersectsNode(segment, node) {
        const left = nativeWorkflowNodeLeft(node), top = nativeWorkflowNodeTop(node), right = nativeWorkflowNodeRight(node, this.Primitives), bottom = nativeWorkflowNodeBottom(node, this.Primitives);
        if (segment.IsHorizontal)
            return segment.Start.Y >= top && segment.Start.Y <= bottom && Math.max(segment.MinX, left) <= Math.min(segment.MaxX, right);
        if (segment.IsVertical)
            return segment.Start.X >= left && segment.Start.X <= right && Math.max(segment.MinY, top) <= Math.min(segment.MaxY, bottom);
        return false;
    }
    OverlapLength(left, right) {
        if (left.IsHorizontal && right.IsHorizontal && Math.abs(left.Start.Y - right.Start.Y) <= 1)
            return Math.max(0, Math.min(left.MaxX, right.MaxX) - Math.max(left.MinX, right.MinX));
        if (left.IsVertical && right.IsVertical && Math.abs(left.Start.X - right.Start.X) <= 1)
            return Math.max(0, Math.min(left.MaxY, right.MaxY) - Math.max(left.MinY, right.MinY));
        return 0;
    }
    Crosses(left, right) {
        if (left.IsHorizontal === right.IsHorizontal)
            return false;
        const horizontal = left.IsHorizontal ? left : right, vertical = left.IsVertical ? left : right;
        if (!horizontal.IsHorizontal || !vertical.IsVertical)
            return false;
        const x = vertical.Start.X, y = horizontal.Start.Y;
        if (x < horizontal.MinX || x > horizontal.MaxX || y < vertical.MinY || y > vertical.MaxY)
            return false;
        const intersection = new Point(x, y);
        return !(this.IsEndpoint(horizontal, intersection) && this.IsEndpoint(vertical, intersection));
    }
    RouteSegmentsConflict(left, right, clearance) {
        if (this.Crosses(left, right) || this.OverlapLength(left, right) > 1)
            return true;
        if (left.IsVertical && right.IsVertical)
            return Math.abs(left.Start.X - right.Start.X) < clearance && Math.max(left.MinY, right.MinY) <= Math.min(left.MaxY, right.MaxY);
        if (left.IsHorizontal && right.IsHorizontal)
            return Math.abs(left.Start.Y - right.Start.Y) < clearance && Math.max(left.MinX, right.MinX) <= Math.min(left.MaxX, right.MaxX);
        return false;
    }
    IsEndpoint(segment, point) { return this.SamePoint(segment.Start, point) || this.SamePoint(segment.End, point); }
    SamePoint(left, right) { return Math.abs(left.X - right.X) <= 1 && Math.abs(left.Y - right.Y) <= 1; }
    EstimateFlowLabelWidth(label) {
        let width = 0;
        for (let index = 0; index < n(label).length; index++)
            width += label.charCodeAt(index) <= 0x7f ? 6 : 12;
        return width;
    }
    BuildAxisBands(nodes, rows) {
        const intervals = [];
        for (const node of nativeListEnumerable(nodes))
            intervals.push(rows ? new AxisBand(nativeWorkflowNodeTop(node), nativeWorkflowNodeBottom(node, this.Primitives))
                : new AxisBand(nativeWorkflowNodeLeft(node), nativeWorkflowNodeRight(node, this.Primitives)));
        intervals.sort((left, right) => this.Primitives.CompareDouble(left.Start, right.Start) || this.Primitives.CompareDouble(left.End, right.End));
        const bands = [];
        for (const interval of intervals) {
            if (bands.length === 0 || interval.Start > bands[bands.length - 1].End + 1) {
                bands.push(interval);
                continue;
            }
            const current = bands[bands.length - 1];
            bands[bands.length - 1] = new AxisBand(current.Start, Math.max(current.End, interval.End));
        }
        return bands;
    }
    BuildClearanceChannels(bands, minimumClearance) {
        const gaps = this.Primitives.Zip(bands, this.Primitives.Skip(bands, 1), (first, second) => ({ Clearance: second.Start - first.End, Middle: (first.End + second.Start) / 2 }));
        const result = [];
        for (const gap of gaps)
            if (gap.Clearance >= minimumClearance)
                result.push(gap.Middle);
        return result;
    }
}
