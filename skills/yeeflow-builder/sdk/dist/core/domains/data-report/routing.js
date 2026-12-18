import { DataReportValidationError } from './errors.js';
const length = (s) => Math.abs(s.start.x - s.end.x) + Math.abs(s.start.y - s.end.y);
const vertical = (s) => s.start.x === s.end.x;
const same = (a, b) => a.x === b.x && a.y === b.y;
const between = (p, a, b) => (a.x === p.x && p.x === b.x || a.y === p.y && p.y === b.y)
    && p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x) && p.y >= Math.min(a.y, b.y) && p.y <= Math.max(a.y, b.y);
function normalize(points) {
    const result = [];
    for (const point of points) {
        if (result.length && same(result.at(-1), point))
            continue;
        while (result.length >= 2 && between(result.at(-1), result.at(-2), point))
            result.pop();
        result.push(point);
    }
    return result;
}
const intersects = (s, b) => vertical(s)
    ? s.start.x > b.x && s.start.x < b.right && Math.max(s.start.y, s.end.y) > b.y && Math.min(s.start.y, s.end.y) < b.bottom
    : s.start.y > b.y && s.start.y < b.bottom && Math.max(s.start.x, s.end.x) > b.x && Math.min(s.start.x, s.end.x) < b.right;
const anchor = (b, next) => next.x === b.center.x
    ? { x: next.x, y: next.y < b.center.y ? b.y : b.bottom } : { x: next.x < b.center.x ? b.x : b.right, y: b.center.y };
function safe(source, target, vertices, boxes) {
    if (vertices.some(p => boxes.some(b => p.x > b.x && p.x < b.right && p.y > b.y && p.y < b.bottom)))
        return undefined;
    const path = [source.center, ...vertices, target.center], segments = path.slice(1).map((end, i) => ({ start: path[i], end })).filter(s => length(s) > 0);
    if (!segments.length || segments.some(s => s.start.x !== s.end.x && s.start.y !== s.end.y))
        return undefined;
    segments[0] = { ...segments[0], start: anchor(source, segments[0].end) };
    segments[segments.length - 1] = { ...segments.at(-1), end: anchor(target, segments.at(-1).start) };
    return segments.some(s => boxes.some(b => intersects(s, b))) ? undefined : segments;
}
function native(source, target, fanOut, fanIn, boxes) {
    if (source.center.x === target.center.x || source.center.y === target.center.y)
        return safe(source, target, [], boxes);
    if (target.x <= source.right)
        return undefined;
    const v = [{ x: source.center.x, y: target.center.y }], h = [{ x: target.center.x, y: source.center.y }];
    if (fanOut > 1 && fanIn === 1)
        return safe(source, target, v, boxes);
    if (fanIn > 1 && fanOut === 1)
        return safe(source, target, h, boxes);
    const vs = safe(source, target, v, boxes), hs = safe(source, target, h, boxes);
    return vs && hs ? [...vs, ...hs] : undefined;
}
function* candidates(source, target, rows, columns) {
    const start = source.center, end = target.center;
    if (start.x === end.x || start.y === end.y)
        yield [];
    yield [{ x: start.x, y: end.y }];
    yield [{ x: end.x, y: start.y }];
    for (const y of rows) {
        yield [{ x: start.x, y }, { x: end.x, y }];
        const sourceX = source.right + 36, targetX = target.x - 36;
        yield [{ x: sourceX, y: start.y }, { x: sourceX, y }, { x: targetX, y }, { x: targetX, y: end.y }];
        yield [{ x: start.x, y }, { x: targetX, y }, { x: targetX, y: end.y }];
        yield [{ x: sourceX, y: start.y }, { x: sourceX, y }, { x: end.x, y }];
    }
    for (const x of columns)
        yield [{ x, y: start.y }, { x, y: end.y }];
}
function conflict(first, second) {
    const fv = vertical(first), sv = vertical(second);
    if (fv !== sv) {
        const v = fv ? first : second, h = fv ? second : first;
        return v.start.x > Math.min(h.start.x, h.end.x) && v.start.x < Math.max(h.start.x, h.end.x)
            && h.start.y > Math.min(v.start.y, v.end.y) && h.start.y < Math.max(v.start.y, v.end.y) ? 1 : 0;
    }
    if (fv ? first.start.x !== second.start.x : first.start.y !== second.start.y)
        return 0;
    const coordinate = fv ? 'y' : 'x';
    return Math.max(0, Math.min(Math.max(first.start[coordinate], first.end[coordinate]), Math.max(second.start[coordinate], second.end[coordinate]))
        - Math.max(Math.min(first.start[coordinate], first.end[coordinate]), Math.min(second.start[coordinate], second.end[coordinate])));
}
function readVertices(flow) {
    if (!Array.isArray(flow.vertices) || flow.vertices.some(p => !p || Object.keys(p).length !== 2 || !Number.isFinite(p.x) || !Number.isFinite(p.y)))
        return undefined;
    return flow.vertices;
}
/** Called on an owned clone by layout. Loaded manual routes are checked before preserving them. */
export function routeCompleteDataReportGraph(resource, existingResource) {
    const nodes = new Map();
    for (const node of resource.childshapes.filter(s => s.stencil.id !== 'SequenceFlow')) {
        const { x, y } = node.position;
        nodes.set(node.id, { x, y, right: x + 230, bottom: y + 66, center: { x: x + 115, y: y + 33 } });
    }
    const boxes = [...nodes.values()], flows = resource.childshapes.filter(s => s.stencil.id === 'SequenceFlow');
    const outgoing = new Map(), incoming = new Map();
    for (const flow of flows) {
        outgoing.set(flow.source.id, (outgoing.get(flow.source.id) ?? 0) + 1);
        incoming.set(flow.target.id, (incoming.get(flow.target.id) ?? 0) + 1);
    }
    const fanOut = (id) => outgoing.get(id), fanIn = (id) => incoming.get(id);
    const existing = new Map(existingResource?.childshapes.filter(s => s.stencil.id === 'SequenceFlow').map(s => [s.id, s]) ?? []);
    const occupied = [], pending = [];
    for (const flow of flows) {
        const old = existing.get(flow.id), source = nodes.get(flow.source.id), target = nodes.get(flow.target.id);
        const vertices = old && old.source.id === flow.source.id && old.target.id === flow.target.id ? readVertices(old) : undefined;
        const segments = vertices?.length ? safe(source, target, vertices, boxes) : undefined;
        if (segments) {
            flow.vertices = structuredClone(vertices);
            occupied.push(...segments);
        }
        else
            pending.push(flow);
    }
    for (const flow of [...pending]) {
        const segments = native(nodes.get(flow.source.id), nodes.get(flow.target.id), fanOut(flow.source.id), fanIn(flow.target.id), boxes);
        if (segments) {
            flow.vertices = [];
            occupied.push(...segments);
            pending.splice(pending.indexOf(flow), 1);
        }
    }
    const rows = [...new Set(boxes.flatMap(b => [b.y - 36, b.bottom + 36]))].sort((a, b) => a - b), columns = [...new Set(boxes.flatMap(b => [b.x - 36, b.right + 36]))].sort((a, b) => a - b);
    for (const flow of pending.sort((a, b) => Math.abs(nodes.get(a.target.id).x - nodes.get(a.source.id).x) - Math.abs(nodes.get(b.target.id).x - nodes.get(b.source.id).x))) {
        const source = nodes.get(flow.source.id), target = nodes.get(flow.target.id);
        const verticalFirst = fanOut(flow.source.id) > 1 && source.center.y !== target.center.y, horizontalFirst = !verticalFirst && fanIn(flow.target.id) > 1 && source.center.y !== target.center.y;
        let selected, bestDirection = Infinity, bestCost = Infinity;
        for (const points of candidates(source, target, rows, columns)) {
            const vertices = normalize(points), segments = safe(source, target, vertices, boxes);
            if (!segments)
                continue;
            const direction = verticalFirst && !vertical(segments[0]) || horizontalFirst && vertical(segments[0]) ? 1 : 0;
            const cost = segments.reduce((n, s) => n + length(s), 0) + vertices.length * 20 + segments.reduce((n, s) => n + occupied.reduce((n, o) => n + conflict(s, o), 0), 0) * 10000;
            if (direction > bestDirection || direction === bestDirection && cost >= bestCost)
                continue;
            bestDirection = direction;
            bestCost = cost;
            selected = { vertices, segments };
        }
        if (!selected)
            throw new DataReportValidationError(`Sequence Flow '${flow.id}' cannot be routed without crossing a component. Check component positions.`);
        flow.vertices = selected.vertices;
        occupied.push(...selected.segments);
    }
}
