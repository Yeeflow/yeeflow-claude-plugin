import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
class Point {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
}
class Box {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
    get Right() { return this.X + NativeDataReportGraphRouting.NodeWidth; }
    get Bottom() { return this.Y + NativeDataReportGraphRouting.NodeHeight; }
    get Center() { return new Point(this.X + NativeDataReportGraphRouting.NodeWidth / 2, this.Y + NativeDataReportGraphRouting.NodeHeight / 2); }
}
class Segment {
    Start;
    End;
    constructor(Start, End) {
        this.Start = Start;
        this.End = End;
    }
    get Vertical() { return this.Start.X === this.End.X; }
    get Length() { return Math.abs(this.Start.X - this.End.X) + Math.abs(this.Start.Y - this.End.Y); }
}
class Route {
    Vertices;
    Segments;
    constructor(Vertices, Segments) {
        this.Vertices = Vertices;
        this.Segments = Segments;
    }
}
const clearance = 36;
/** Entire Source routing algorithm; full actual Native DOM stays authoritative and all connector geometry is executed here. */
export class NativeDataReportGraphRouting {
    Primitives;
    static NodeWidth = 230;
    static NodeHeight = 66;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Apply(resource, existingResource) {
        const p = this.Primitives, d = p.Dictionary, shapes = [...this.OfObjects(n(n(resource).get('childshapes')).asArray())];
        const nodes = d.ToOrdinal(where(shapes, shape => n(n(shape.get('stencil')).get('id')).getValue('System.String') !== 'SequenceFlow'), shape => this.Text(shape, 'id'), shape => new Box(n(n(shape.get('position')).get('x')).getValue(Types.double), n(n(shape.get('position')).get('y')).getValue(Types.double)));
        const flows = [...where(shapes, shape => n(n(shape.get('stencil')).get('id')).getValue('System.String') === 'SequenceFlow')];
        const fanOut = d.ToOrdinal(p.GroupByOrdinal(flows, flow => this.Text(flow, 'source', 'id')), group => group.Key, group => p.Count(group));
        const fanIn = d.ToOrdinal(p.GroupByOrdinal(flows, flow => this.Text(flow, 'target', 'id')), group => group.Key, group => p.Count(group));
        const oldShapes = existingResource === null ? null : existingResource.get('childshapes');
        const existing = oldShapes === null ? null : d.ToOrdinal(where(this.OfObjects(oldShapes.asArray()), shape => {
            const stencil = shape.get('stencil'), id = stencil === null ? null : stencil.get('id');
            return (id === null ? null : id.getValue('System.String')) === 'SequenceFlow';
        }), shape => this.Text(shape, 'id'), shape => shape);
        const occupied = [], pending = [];
        for (const flow of flows) {
            const sourceId = this.Text(flow, 'source', 'id'), targetId = this.Text(flow, 'target', 'id');
            const old = existing === null ? null : d.TryGet(existing, this.Text(flow, 'id'));
            if (old?.Found && this.Text(n(old.Value), 'source', 'id') === sourceId && this.Text(n(old.Value), 'target', 'id') === targetId) {
                const vertices = this.TryReadVertices(n(old.Value));
                if (vertices !== null && vertices.length > 0) {
                    const segments = this.SafeSegments(d.Get(nodes, sourceId), d.Get(nodes, targetId), vertices, d.Values(nodes));
                    if (segments !== null) {
                        flow.set('vertices', n(n(old.Value).get('vertices')).deepClone());
                        occupied.push(...segments);
                        continue;
                    }
                }
            }
            pending.push(flow);
        }
        for (const flow of [...pending]) {
            const sourceId = this.Text(flow, 'source', 'id'), targetId = this.Text(flow, 'target', 'id');
            const segments = this.NativeSegments(d.Get(nodes, sourceId), d.Get(nodes, targetId), d.Get(fanOut, sourceId), d.Get(fanIn, targetId), d.Values(nodes));
            if (segments === null)
                continue;
            flow.set('vertices', new Arr([], undefined, p.HashContext));
            occupied.push(...segments);
            pending.splice(pending.indexOf(flow), 1);
        }
        function* rows(boxes) { for (const box of boxes)
            yield* [box.Y - clearance, box.Bottom + clearance]; }
        function* columns(boxes) { for (const box of boxes)
            yield* [box.X - clearance, box.Right + clearance]; }
        const rowValues = [...p.OrderDouble(p.DistinctDouble(rows(d.Values(nodes))))], columnValues = [...p.OrderDouble(p.DistinctDouble(columns(d.Values(nodes))))];
        for (const flow of p.OrderByDouble(pending, flow => Math.abs(d.Get(nodes, this.Text(flow, 'target', 'id')).X - d.Get(nodes, this.Text(flow, 'source', 'id')).X))) {
            const sourceId = this.Text(flow, 'source', 'id'), targetId = this.Text(flow, 'target', 'id'), source = d.Get(nodes, sourceId), target = d.Get(nodes, targetId);
            const verticalFirst = d.Get(fanOut, sourceId) > 1 && source.Center.Y !== target.Center.Y, horizontalFirst = !verticalFirst && d.Get(fanIn, targetId) > 1 && source.Center.Y !== target.Center.Y;
            let selected = null, bestDirection = 2147483647, bestCost = Infinity;
            for (const candidate of this.Candidates(source, target, rowValues, columnValues)) {
                const vertices = this.Normalize(candidate), segments = this.SafeSegments(source, target, vertices, d.Values(nodes));
                if (segments === null)
                    continue;
                const direction = verticalFirst && !segments[0].Vertical || horizontalFirst && segments[0].Vertical ? 1 : 0;
                const cost = this.Sum(segments, segment => segment.Length) + vertices.length * 20 + this.Sum(segments, segment => this.Sum(occupied, other => this.Conflict(segment, other))) * 10000;
                if (direction > bestDirection || direction === bestDirection && p.CompareDouble(cost, bestCost) >= 0)
                    continue;
                bestDirection = direction;
                bestCost = cost;
                selected = new Route(vertices, segments);
            }
            if (selected === null)
                throw new NativeChildRuntimeError('ArgumentException', `Sequence Flow '${this.Text(flow, 'id') ?? ''}' cannot be routed without crossing a component. Check component positions.`);
            flow.set('vertices', new Arr(selected.Vertices.map(point => {
                const value = new Obj([], undefined, p.HashContext);
                value.set('x', Value.create(point.X, Types.double));
                value.set('y', Value.create(point.Y, Types.double));
                return value;
            }), undefined, p.HashContext));
            occupied.push(...selected.Segments);
        }
    }
    NativeSegments(source, target, fanOut, fanIn, boxes) {
        if (source.Center.X === target.Center.X || source.Center.Y === target.Center.Y)
            return this.SafeSegments(source, target, [], boxes);
        if (target.X <= source.Right)
            return null;
        const verticalFirst = [new Point(source.Center.X, target.Center.Y)], horizontalFirst = [new Point(target.Center.X, source.Center.Y)];
        if (fanOut > 1 && fanIn === 1)
            return this.SafeSegments(source, target, verticalFirst, boxes);
        if (fanIn > 1 && fanOut === 1)
            return this.SafeSegments(source, target, horizontalFirst, boxes);
        const vertical = this.SafeSegments(source, target, verticalFirst, boxes), horizontal = this.SafeSegments(source, target, horizontalFirst, boxes);
        return vertical !== null && horizontal !== null ? [...vertical, ...horizontal] : null;
    }
    *Candidates(source, target, rows, columns) {
        const start = source.Center, end = target.Center;
        if (start.X === end.X || start.Y === end.Y)
            yield [];
        yield [new Point(start.X, end.Y)];
        yield [new Point(end.X, start.Y)];
        for (const y of rows) {
            yield [new Point(start.X, y), new Point(end.X, y)];
            const sourceX = source.Right + clearance, targetX = target.X - clearance;
            yield [new Point(sourceX, start.Y), new Point(sourceX, y), new Point(targetX, y), new Point(targetX, end.Y)];
            yield [new Point(start.X, y), new Point(targetX, y), new Point(targetX, end.Y)];
            yield [new Point(sourceX, start.Y), new Point(sourceX, y), new Point(end.X, y)];
        }
        for (const x of columns)
            yield [new Point(x, start.Y), new Point(x, end.Y)];
    }
    Normalize(vertices) {
        const result = [];
        for (const point of vertices) {
            const last = result.at(-1);
            if (last !== undefined && this.Primitives.EqualsDouble(last.X, point.X) && this.Primitives.EqualsDouble(last.Y, point.Y))
                continue;
            while (result.length >= 2 && this.Between(result.at(-1), result.at(-2), point))
                result.pop();
            result.push(point);
        }
        return result;
    }
    Between(point, start, end) {
        return (start.X === point.X && point.X === end.X || start.Y === point.Y && point.Y === end.Y)
            && point.X >= Math.min(start.X, end.X) && point.X <= Math.max(start.X, end.X) && point.Y >= Math.min(start.Y, end.Y) && point.Y <= Math.max(start.Y, end.Y);
    }
    SafeSegments(source, target, vertices, boxes) {
        if (any(vertices, point => any(boxes, box => point.X > box.X && point.X < box.Right && point.Y > box.Y && point.Y < box.Bottom)))
            return null;
        const start = source.Center, end = target.Center, path = [start, ...vertices, end], segments = [];
        for (let index = 0; index < path.length - 1; index++) {
            const segment = new Segment(path[index], path[index + 1]);
            if (segment.Length > 0)
                segments.push(segment);
        }
        if (segments.length === 0 || any(segments, segment => segment.Start.X !== segment.End.X && segment.Start.Y !== segment.End.Y))
            return null;
        segments[0] = this.Primitives.WithRecord(segments[0], () => ({ Start: this.Anchor(source, segments[0].End) }));
        segments[segments.length - 1] = this.Primitives.WithRecord(segments.at(-1), () => ({ End: this.Anchor(target, segments.at(-1).Start) }));
        return any(segments, segment => any(boxes, box => this.Intersects(segment, box))) ? null : segments;
    }
    Anchor(box, next) { return next.X === box.Center.X ? new Point(next.X, next.Y < box.Center.Y ? box.Y : box.Bottom) : new Point(next.X < box.Center.X ? box.X : box.Right, box.Center.Y); }
    Intersects(segment, box) {
        return segment.Start.X === segment.End.X
            ? segment.Start.X > box.X && segment.Start.X < box.Right && Math.max(segment.Start.Y, segment.End.Y) > box.Y && Math.min(segment.Start.Y, segment.End.Y) < box.Bottom
            : segment.Start.Y > box.Y && segment.Start.Y < box.Bottom && Math.max(segment.Start.X, segment.End.X) > box.X && Math.min(segment.Start.X, segment.End.X) < box.Right;
    }
    Conflict(first, second) {
        const firstVertical = first.Vertical, secondVertical = second.Vertical;
        if (firstVertical !== secondVertical) {
            const vertical = firstVertical ? first : second, horizontal = firstVertical ? second : first;
            return vertical.Start.X > Math.min(horizontal.Start.X, horizontal.End.X)
                && vertical.Start.X < Math.max(horizontal.Start.X, horizontal.End.X) && horizontal.Start.Y > Math.min(vertical.Start.Y, vertical.End.Y) && horizontal.Start.Y < Math.max(vertical.Start.Y, vertical.End.Y) ? 1 : 0;
        }
        if (firstVertical ? first.Start.X !== second.Start.X : first.Start.Y !== second.Start.Y)
            return 0;
        return firstVertical ? Math.max(0, Math.min(Math.max(first.Start.Y, first.End.Y), Math.max(second.Start.Y, second.End.Y)) - Math.max(Math.min(first.Start.Y, first.End.Y), Math.min(second.Start.Y, second.End.Y)))
            : Math.max(0, Math.min(Math.max(first.Start.X, first.End.X), Math.max(second.Start.X, second.End.X)) - Math.max(Math.min(first.Start.X, first.End.X), Math.min(second.Start.X, second.End.X)));
    }
    TryReadVertices(flow) {
        const array = n(flow).get('vertices');
        if (!(array instanceof Arr))
            return null;
        const points = [];
        for (const item of array) {
            if (!(item instanceof Obj) || item.count !== 2)
                return null;
            const x = item.get('x');
            if (!(x instanceof Value))
                return null;
            const y = item.get('y');
            if (!(y instanceof Value))
                return null;
            const px = x.tryGetValue(Types.double);
            if (!px.success)
                return null;
            const py = y.tryGetValue(Types.double);
            if (!py.success || !Number.isFinite(px.value) || !Number.isFinite(py.value))
                return null;
            points.push(new Point(px.value, py.value));
        }
        return points;
    }
    Text(shape, ...path) { let value = shape; for (const part of path)
        value = n(value).get(part); return n(value).getValue('System.String'); }
    *OfObjects(values) { for (const value of values)
        if (value instanceof Obj)
            yield value; }
    Sum(values, selector) { let result = 0; for (const value of values)
        result += selector(value); return result; }
}
