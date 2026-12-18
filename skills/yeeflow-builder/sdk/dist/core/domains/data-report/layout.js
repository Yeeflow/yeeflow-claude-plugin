import { routeCompleteDataReportGraph } from './routing.js';
import { DataReportValidationError } from './errors.js';
const fail = (message) => { throw new DataReportValidationError(message); };
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const ordinal = (a, b) => a < b ? -1 : a > b ? 1 : 0;
function text(value, property, owner) {
    if (!object(value) || typeof value[property] !== 'string' || !value[property].trim())
        return fail(`Data Report ${owner} must contain non-empty ${property}.`);
    return value[property];
}
function read(root) {
    if (!Array.isArray(root.childshapes))
        fail('Data Report Resource childshapes must be an array.');
    const nodes = [], flows = [], ids = new Set();
    for (const [index, shape] of root.childshapes.entries()) {
        if (!object(shape))
            fail(`Data Report childshape at index ${index} must be an object.`);
        const id = text(shape, 'id', `childshape at index ${index}`);
        if (ids.has(id))
            fail(`Data Report shape ID '${id}' is duplicated.`);
        ids.add(id);
        if (!object(shape.stencil))
            fail(`Data Report shape '${id}' must contain stencil.`);
        const type = text(shape.stencil, 'id', `shape '${id}' stencil`);
        if (type === 'SequenceFlow') {
            for (const property of ['source', 'target'])
                if (!object(shape[property]))
                    fail(`Sequence Flow '${id}' must contain ${property}.`);
            flows.push({ id, source: text(shape.source, 'id', `Sequence Flow '${id}' source`), target: text(shape.target, 'id', `Sequence Flow '${id}' target`) });
        }
        else
            nodes.push({ id, type, index, shape });
    }
    if (!nodes.length)
        fail('Data Report graph must contain nodes.');
    const byId = new Map(nodes.map(n => [n.id, n]));
    for (const flow of flows) {
        if (!byId.has(flow.source))
            fail(`Sequence Flow '${flow.id}' source '${flow.source}' is not a node.`);
        if (!byId.has(flow.target))
            fail(`Sequence Flow '${flow.id}' target '${flow.target}' is not a node.`);
        if (flow.source === flow.target)
            fail(`Sequence Flow '${flow.id}' cannot connect a node to itself.`);
    }
    const outputs = nodes.filter(n => n.type === 'output');
    if (outputs.length !== 1)
        fail('Data Report graph must contain exactly one output node.');
    return { nodes, flows, byId, output: outputs[0] };
}
function layout(graph) {
    const incoming = new Map(graph.nodes.map(n => [n.id, []])), outgoing = new Map(graph.nodes.map(n => [n.id, []]));
    for (const flow of graph.flows) {
        incoming.get(flow.target).push(flow.source);
        outgoing.get(flow.source).push(flow.target);
    }
    const ancestors = new Set(), pending = [graph.output.id];
    while (pending.length) {
        const id = pending.pop();
        if (ancestors.has(id))
            continue;
        ancestors.add(id);
        pending.push(...incoming.get(id));
    }
    const detached = graph.nodes.filter(n => !ancestors.has(n.id)).map(n => n.id);
    if (detached.length)
        fail('Every Data Report node must contribute to Data output. Disconnected: ' + detached.join(', '));
    const remaining = new Map([...incoming].map(([id, values]) => [id, values.length])), ready = graph.nodes.filter(n => remaining.get(n.id) === 0).map(n => n.id), topological = [];
    const compare = (a, b) => graph.byId.get(a).index - graph.byId.get(b).index || ordinal(a, b);
    while (ready.length) {
        ready.sort(compare);
        const id = ready.shift();
        topological.push(id);
        for (const target of [...outgoing.get(id)].sort(compare)) {
            remaining.set(target, remaining.get(target) - 1);
            if (remaining.get(target) === 0)
                ready.push(target);
        }
    }
    if (topological.length !== graph.nodes.length)
        fail('Data Report graph must be acyclic.');
    const distance = new Map([[graph.output.id, 0]]);
    for (const id of [...topological].reverse()) {
        if (id === graph.output.id)
            continue;
        const values = outgoing.get(id).filter(target => distance.has(target)).map(target => distance.get(target) + 1);
        if (values.length)
            distance.set(id, Math.max(...values));
    }
    const maxDistance = Math.max(...distance.values()), rank = new Map([...distance].map(([id, value]) => [id, maxDistance - value])), layers = new Map();
    for (const node of graph.nodes) {
        const index = rank.get(node.id);
        layers.set(index, [...(layers.get(index) ?? []), node]);
    }
    const reorder = (neighbors, forward) => {
        const indexes = [...layers.keys()].sort((a, b) => forward ? a - b : b - a), order = new Map([...layers.values()].flatMap(layer => layer.map((node, i) => [node.id, i])));
        for (const index of indexes) {
            const score = (node) => { const values = neighbors.get(node.id).filter(id => rank.get(id) !== index).map(id => order.get(id)); return values.length ? values.reduce((a, b) => a + b, 0) / values.length : order.get(node.id); };
            layers.get(index).sort((a, b) => score(a) - score(b) || order.get(a.id) - order.get(b.id) || ordinal(a.id, b.id));
            layers.get(index).forEach((node, i) => order.set(node.id, i));
        }
    };
    for (let sweep = 0; sweep < 2; sweep++) {
        reorder(incoming, true);
        reorder(outgoing, false);
    }
    const maximumSize = Math.max(...[...layers.values()].map(v => v.length)), positions = new Map();
    for (const [index, layer] of [...layers].sort(([a], [b]) => a - b)) {
        const startY = 100 + (maximumSize - layer.length) * 90;
        layer.forEach((node, i) => positions.set(node.id, { x: 100 + index * 350, y: startY + i * 180 }));
        if (layer.length <= 1)
            continue;
        const centerY = 100 + (maximumSize - 1) * 90;
        const rows = layer.map(node => incoming.get(node.id).filter(source => rank.get(source) === index - 1).map(source => positions.get(source).y)
            .sort((a, b) => Math.abs(a - positions.get(node.id).y) - Math.abs(b - positions.get(node.id).y) || Math.abs(a - centerY) - Math.abs(b - centerY) || a - b)[0] ?? positions.get(node.id).y);
        if (rows.some((row, i) => i > 0 && row - rows[i - 1] < 180))
            continue;
        layer.forEach((node, i) => positions.set(node.id, { ...positions.get(node.id), y: rows[i] }));
    }
    return positions;
}
function sameTopology(current, existing) {
    if (current.nodes.length !== existing.nodes.length || current.flows.length !== existing.flows.length || current.nodes.some(n => existing.byId.get(n.id)?.type !== n.type))
        return false;
    const keys = (graph) => graph.flows.map(f => f.source + '\0' + f.target).sort(ordinal);
    const existingKeys = keys(existing);
    return keys(current).every((key, i) => key === existingKeys[i]);
}
/** Owns source lineage, stable positions and native routing without changing business topology. */
export function layoutCompleteDataReportGraph(input, existingResource) {
    if (!object(input))
        fail("Data Report Resource must be an object. (Parameter 'resource')");
    const resource = structuredClone(input);
    resource.lineType ??= 'rounded';
    const graph = read(resource);
    for (const node of graph.nodes.filter(n => n.type === 'input'))
        if (Array.isArray(node.shape.properties?.fields))
            for (const field of node.shape.properties.fields)
                if (object(field) && typeof field.id === 'string' && field.id.trim())
                    field.source = node.id + '#' + field.id;
    let positions, preservedRoot, preserve = false;
    if (existingResource?.trim()) {
        let parsed;
        try {
            parsed = JSON.parse(existingResource);
        }
        catch (error) {
            if (!(error instanceof SyntaxError))
                throw error;
        }
        if (object(parsed)) {
            const existing = read(parsed);
            preserve = sameTopology(graph, existing);
            if (preserve) {
                positions = new Map(existing.nodes.filter(n => n.shape.position && Number.isFinite(n.shape.position.x) && Number.isFinite(n.shape.position.y)).map(n => [n.id, n.shape.position]));
                if (positions.size === graph.nodes.length)
                    preservedRoot = parsed;
            }
        }
    }
    const generated = layout(graph);
    for (const node of graph.nodes)
        node.shape.position = structuredClone(positions?.get(node.id) ?? generated.get(node.id));
    routeCompleteDataReportGraph(resource, preservedRoot);
    return { resource, preservedExistingPositions: preserve && positions?.size === graph.nodes.length };
}
