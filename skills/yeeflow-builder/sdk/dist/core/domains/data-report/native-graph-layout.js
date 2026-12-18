import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as JsonNode, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { permissionBlank as isNullOrWhitespace } from '../permissions/text.js';
import { NativeDataReportGraphRouting } from './native-graph-routing.js';
export class NativeDataReportLayoutResult {
    Resource;
    PreservedExistingPositions;
    constructor(Resource, PreservedExistingPositions) {
        this.Resource = Resource;
        this.PreservedExistingPositions = PreservedExistingPositions;
    }
}
export const nativeDataReportLayoutResultJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportLayoutResult', constructorParameters: true, members: [
        { name: 'Resource', type: { kind: 'json-element' } }, { name: 'PreservedExistingPositions', type: { kind: 'boolean' } },
    ] };
class Node {
    Id;
    Type;
    Index;
    Shape;
    constructor(Id, Type, Index, Shape) {
        this.Id = Id;
        this.Type = Type;
        this.Index = Index;
        this.Shape = Shape;
    }
}
class Flow {
    Id;
    SourceId;
    TargetId;
    constructor(Id, SourceId, TargetId) {
        this.Id = Id;
        this.SourceId = SourceId;
        this.TargetId = TargetId;
    }
}
class Position {
    X;
    Y;
    constructor(X, Y) {
        this.X = X;
        this.Y = Y;
    }
}
class Graph {
    Nodes;
    Flows;
    ById;
    Output;
    constructor(Nodes, Flows, ById, Output) {
        this.Nodes = Nodes;
        this.Flows = Flows;
        this.ById = ById;
        this.Output = Output;
    }
}
const MarginX = 100, MarginY = 100, ColumnGap = 350, RowGap = 180;
function argument(message, paramName = null) { throw new NativeChildRuntimeError('ArgumentException', paramName === null ? message : message + ` (Parameter '${paramName}')`, null, paramName); }
/** Entire DataReportGraphLayout.cs; all business graph checks and layout bodies execute against the whole native DOM. */
export class NativeDataReportGraphLayout {
    Primitives;
    Routing;
    constructor(Primitives, Routing) {
        this.Primitives = Primitives;
        this.Routing = Routing;
    }
    Apply(resource, existingResource = null) {
        const p = this.Primitives, d = p.Dictionary, root = this.ParseRoot(resource);
        if (!root.containsKey('lineType'))
            root.set('lineType', Value.create('rounded', Types.string));
        const graph = this.ReadGraph(root);
        this.NormalizeDataSourceLineage(graph);
        let existingPositions = null, preservedRoot = null, preserve = false;
        if (!isNullOrWhitespace(existingResource)) {
            try {
                const existingNode = JsonNode.parse(existingResource, undefined, {}, p.HashContext);
                if (existingNode instanceof Obj) {
                    const existing = this.ReadGraph(existingNode);
                    preserve = this.HasSameTopology(graph, existing);
                    if (preserve) {
                        existingPositions = this.ReadPositions(existing);
                        if (existingPositions.size === graph.Nodes.length)
                            preservedRoot = existingNode;
                    }
                }
            }
            catch (error) {
                if (!(error instanceof NativeJsonSerializerError || error instanceof NativeChildRuntimeError) || error.exceptionType !== 'JsonException')
                    throw error;
                preserve = false;
            }
        }
        const generated = this.Layout(graph);
        for (const node of graph.Nodes) {
            const current = existingPositions === null ? null : d.TryGet(existingPositions, node.Id);
            const position = current?.Found ? current.Value : d.Get(generated, node.Id);
            const value = new Obj([], undefined, p.HashContext);
            value.set('x', Value.create(position.X, Types.double));
            value.set('y', Value.create(position.Y, Types.double));
            node.Shape.set('position', value);
        }
        this.Routing.Apply(root, preservedRoot);
        return new NativeDataReportLayoutResult(p.SerializeDefaultToElement(root), preserve && existingPositions?.size === graph.Nodes.length);
    }
    ParseRoot(resource) {
        if (resource.valueKind !== 'Object')
            argument('Data Report Resource must be an object.', 'resource');
        const value = JsonNode.parse(resource.getRawText(), undefined, {}, this.Primitives.HashContext);
        return value === null ? argument('Data Report Resource must be a JSON object.', 'resource') : value.asObject();
    }
    NormalizeDataSourceLineage(graph) {
        for (const node of where(graph.Nodes, node => node.Type === 'input')) {
            const properties = node.Shape.get('properties');
            if (!(properties instanceof Obj))
                continue;
            const fields = properties.get('fields');
            if (!(fields instanceof Arr))
                continue;
            for (const field of fields)
                if (field instanceof Obj) {
                    const idValue = field.get('id');
                    if (!(idValue instanceof Value))
                        continue;
                    const fieldId = idValue.tryGetValue('System.String');
                    if (fieldId.success && !isNullOrWhitespace(fieldId.value))
                        field.set('source', Value.create(node.Id + '#' + fieldId.value, Types.string));
                }
        }
    }
    ReadGraph(root) {
        const d = this.Primitives.Dictionary, shapes = root.get('childshapes');
        if (!(shapes instanceof Arr))
            argument('Data Report Resource childshapes must be an array.');
        const nodes = [], flows = [], ids = new Set();
        for (let index = 0; index < shapes.count; index++) {
            const value = shapes.getAt(index);
            if (!(value instanceof Obj))
                argument(`Data Report childshape at index ${this.Primitives.FormatInt32CurrentCulture(index)} must be an object.`);
            const id = this.RequiredString(value, 'id', `childshape at index ${this.Primitives.FormatInt32CurrentCulture(index)}`);
            if (ids.has(id))
                argument(`Data Report shape ID '${id}' is duplicated.`);
            ids.add(id);
            const stencil = value.get('stencil');
            if (!(stencil instanceof Obj))
                argument(`Data Report shape '${id}' must contain stencil.`);
            const type = this.RequiredString(stencil, 'id', `shape '${id}' stencil`);
            if (type === 'SequenceFlow') {
                const source = value.get('source');
                if (!(source instanceof Obj))
                    argument(`Sequence Flow '${id}' must contain source.`);
                const target = value.get('target');
                if (!(target instanceof Obj))
                    argument(`Sequence Flow '${id}' must contain target.`);
                flows.push(new Flow(id, this.RequiredString(source, 'id', `Sequence Flow '${id}' source`), this.RequiredString(target, 'id', `Sequence Flow '${id}' target`)));
            }
            else
                nodes.push(new Node(id, type, index, value));
        }
        if (nodes.length === 0)
            argument('Data Report graph must contain nodes.');
        const byId = d.ToOrdinal(nodes, node => node.Id, node => node);
        for (const flow of flows) {
            if (!d.ContainsKey(byId, flow.SourceId))
                argument(`Sequence Flow '${flow.Id}' source '${flow.SourceId}' is not a node.`);
            if (!d.ContainsKey(byId, flow.TargetId))
                argument(`Sequence Flow '${flow.Id}' target '${flow.TargetId}' is not a node.`);
            if (flow.SourceId === flow.TargetId)
                argument(`Sequence Flow '${flow.Id}' cannot connect a node to itself.`);
        }
        const outputs = [...where(nodes, node => node.Type === 'output')];
        if (outputs.length !== 1)
            argument('Data Report graph must contain exactly one output node.');
        return new Graph(nodes, flows, byId, outputs[0]);
    }
    Layout(graph) {
        const p = this.Primitives, d = p.Dictionary;
        const incoming = d.ToOrdinal(graph.Nodes, node => node.Id, () => []), outgoing = d.ToOrdinal(graph.Nodes, node => node.Id, () => []);
        for (const flow of graph.Flows) {
            d.Get(incoming, flow.TargetId).push(flow.SourceId);
            d.Get(outgoing, flow.SourceId).push(flow.TargetId);
        }
        const contributesToOutput = new Set(), ancestors = [];
        ancestors.push(graph.Output.Id);
        while (ancestors.length > 0) {
            const id = ancestors.pop();
            if (contributesToOutput.has(id))
                continue;
            contributesToOutput.add(id);
            for (const source of d.Get(incoming, id))
                ancestors.push(source);
        }
        const detached = [...select(where(graph.Nodes, node => !contributesToOutput.has(node.Id)), node => node.Id)];
        if (detached.length > 0)
            argument('Every Data Report node must contribute to Data output. Disconnected: ' + detached.join(', '));
        const remaining = d.ToOrdinal(incoming, pair => pair[0], pair => pair[1].length), ready = p.NewStringIntStringPriorityQueue();
        for (const node of where(graph.Nodes, node => d.Get(remaining, node.Id) === 0))
            ready.Enqueue(node.Id, [node.Index, node.Id]);
        const topological = [];
        for (let next = ready.TryDequeue(); next.Success; next = ready.TryDequeue()) {
            const id = next.Element;
            topological.push(id);
            const targets = p.ThenBy(p.OrderBy(d.Get(outgoing, id), target => d.Get(graph.ById, target).Index, 'System.Int32.Default'), target => target, 'StringComparer.Ordinal');
            for (const target of targets) {
                const count = d.Get(remaining, target) - 1;
                remaining.set(target, count);
                if (count === 0)
                    ready.Enqueue(target, [d.Get(graph.ById, target).Index, target]);
            }
        }
        if (topological.length !== graph.Nodes.length)
            argument('Data Report graph must be acyclic.');
        const distanceToOutput = d.NewOrdinal();
        distanceToOutput.set(graph.Output.Id, 0);
        for (let index = topological.length - 1; index >= 0; index--) {
            const id = topological[index];
            if (id === graph.Output.Id)
                continue;
            const distances = [...select(where(d.Get(outgoing, id), target => d.ContainsKey(distanceToOutput, target)), target => d.Get(distanceToOutput, target) + 1)];
            if (distances.length > 0)
                distanceToOutput.set(id, p.MaxInt(distances));
        }
        const disconnected = [...select(where(graph.Nodes, node => !d.ContainsKey(distanceToOutput, node.Id)), node => node.Id)];
        if (disconnected.length > 0)
            argument('Every Data Report node must contribute to Data output. Disconnected: ' + disconnected.join(', '));
        const maxDistance = p.MaxInt(d.Values(distanceToOutput)), rank = d.ToOrdinal(distanceToOutput, pair => pair[0], pair => maxDistance - pair[1]);
        const layers = d.ToInt(p.GroupByInt(graph.Nodes, node => d.Get(rank, node.Id)), group => group.Key, group => [...p.ThenBy(p.OrderBy(group, node => node.Index, 'System.Int32.Default'), node => node.Id, 'StringComparer.Ordinal')]);
        for (let sweep = 0; sweep < 2; sweep++) {
            this.ReorderLayers(layers, rank, incoming, true);
            this.ReorderLayers(layers, rank, outgoing, false);
        }
        const maximumLayerSize = p.MaxInt(select(layers.values(), layer => layer.length)), positions = d.NewOrdinal();
        for (const [layerIndex, layer] of p.OrderBy(layers, pair => pair[0], 'System.Int32.Default')) {
            const startY = MarginY + (maximumLayerSize - layer.length) * RowGap / 2;
            for (let index = 0; index < layer.length; index++)
                positions.set(layer[index].Id, new Position(MarginX + layerIndex * ColumnGap, startY + index * RowGap));
            if (layer.length <= 1)
                continue;
            const centerY = MarginY + (maximumLayerSize - 1) * RowGap / 2;
            const alignedRows = [...select(layer, node => {
                    const candidates = select(where(d.Get(incoming, node.Id), source => d.Get(rank, source) === layerIndex - 1), source => d.Get(positions, source).Y);
                    const ordered = p.ThenBy(p.ThenBy(p.OrderBy(candidates, y => Math.abs(y - d.Get(positions, node.Id).Y), 'System.Double.Default'), y => Math.abs(y - centerY), 'System.Double.Default'), y => y, 'System.Double.Default');
                    // DefaultIfEmpty evaluates its default argument before First enumerates the ordered sequence.
                    const fallback = d.Get(positions, node.Id).Y;
                    for (const y of ordered)
                        return y;
                    return fallback;
                })];
            let close = false;
            for (let index = 0; index < alignedRows.length - 1; index++)
                if (alignedRows[index + 1] - alignedRows[index] < RowGap) {
                    close = true;
                    break;
                }
            if (close)
                continue;
            for (let index = 0; index < layer.length; index++) {
                const id = layer[index].Id;
                positions.set(id, p.WithRecord(d.Get(positions, id), () => ({ Y: alignedRows[index] })));
            }
        }
        return positions;
    }
    ReorderLayers(layers, rank, neighbors, forward) {
        const p = this.Primitives, d = p.Dictionary;
        const layerIndexes = [...(forward ? p.OrderBy(layers.keys(), value => value, 'System.Int32.Default') : p.OrderByDescending(layers.keys(), value => value, 'System.Int32.Default'))];
        function* indexed(values) { for (const layer of values)
            for (let index = 0; index < layer.length; index++)
                yield { Id: layer[index].Id, index }; }
        const order = d.ToOrdinal(indexed(layers.values()), pair => pair.Id, pair => pair.index);
        for (const layerIndex of layerIndexes) {
            const items = select(d.GetInt(layers, layerIndex), node => ({ Node: node, Barycenter: this.NeighborOrder(node.Id, layerIndex, rank, neighbors, order), StableOrder: d.Get(order, node.Id) }));
            const sorted = p.ThenBy(p.ThenBy(p.OrderBy(items, item => item.Barycenter ?? item.StableOrder, 'System.Double.Default'), item => item.StableOrder, 'System.Int32.Default'), item => item.Node.Id, 'StringComparer.Ordinal');
            d.SetInt(layers, layerIndex, [...select(sorted, item => item.Node)]);
            for (let index = 0; index < d.GetInt(layers, layerIndex).length; index++)
                order.set(d.GetInt(layers, layerIndex)[index].Id, index);
        }
    }
    NeighborOrder(id, layerIndex, rank, neighbors, order) {
        const d = this.Primitives.Dictionary, values = [...select(where(d.Get(neighbors, id), neighbor => d.Get(rank, neighbor) !== layerIndex), neighbor => d.Get(order, neighbor))];
        return values.length === 0 ? null : this.Primitives.AverageInt(values);
    }
    HasSameTopology(current, existing) {
        if (current.Nodes.length !== existing.Nodes.length || current.Flows.length !== existing.Flows.length)
            return false;
        const p = this.Primitives, d = p.Dictionary, existingNodes = d.ToOrdinal(existing.Nodes, node => node.Id, node => node.Type);
        if (any(current.Nodes, node => { const found = d.TryGet(existingNodes, node.Id); return !found.Found || found.Value !== node.Type; }))
            return false;
        const currentEdges = [...p.OrderBy(select(current.Flows, this.EdgeKey), value => value, 'StringComparer.Ordinal')];
        const existingEdges = [...p.OrderBy(select(existing.Flows, this.EdgeKey), value => value, 'StringComparer.Ordinal')];
        return p.SequenceEqualOrdinal(currentEdges, existingEdges);
    }
    ReadPositions(graph) {
        const positions = this.Primitives.Dictionary.NewOrdinal();
        for (const node of graph.Nodes) {
            const position = node.Shape.get('position');
            if (!(position instanceof Obj))
                continue;
            const x = this.TryNumber(position.get('x'));
            if (!x.Success)
                continue;
            const y = this.TryNumber(position.get('y'));
            if (!y.Success)
                continue;
            positions.set(node.Id, new Position(x.Value, y.Value));
        }
        return positions;
    }
    TryNumber(node) {
        if (node instanceof Value) {
            const value = node.tryGetValue(Types.double);
            if (value.success && !Number.isNaN(value.value) && Math.abs(value.value) !== Infinity)
                return { Success: true, Value: value.value };
        }
        return { Success: false, Value: 0 };
    }
    RequiredString(source, property, owner) {
        const token = source.get(property), value = token === null ? null : token.getValue('System.String');
        if (isNullOrWhitespace(value))
            argument(`Data Report ${owner} must contain non-empty ${property}.`);
        return value;
    }
    EdgeKey(flow) { return flow.SourceId + '\0' + flow.TargetId; }
}
