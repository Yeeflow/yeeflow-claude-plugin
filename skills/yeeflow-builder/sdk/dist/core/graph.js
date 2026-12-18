import { requireValue } from '../contracts/values.js';
/** Public shared algorithm. Error names are supplied by each domain to preserve its public behavior. */
export function validateDirectedAcyclicGraph(graph, errors) {
    const ids = new Set(graph.nodes), adjacency = new Map(graph.nodes.map(id => [id, []]));
    requireValue(ids.size === graph.nodes.length && graph.roots.length > 0, errors.unreachable, errors.path);
    for (const { source, target } of graph.edges) {
        requireValue(ids.has(source) && ids.has(target), errors.unreachable, errors.path);
        adjacency.get(source).push(target);
    }
    const visited = new Set(), active = new Set();
    const visit = (id) => {
        requireValue(ids.has(id), errors.unreachable, errors.path);
        requireValue(!active.has(id), errors.cycle, id);
        if (visited.has(id))
            return;
        active.add(id);
        for (const target of adjacency.get(id))
            visit(target);
        active.delete(id);
        visited.add(id);
    };
    for (const id of graph.roots)
        visit(id);
    requireValue(visited.size === ids.size, errors.unreachable, errors.path);
}
/** Stable dependency-first order, including disconnected nodes. No placeholder/cycle execution. */
export function topologicalOrder(nodes, dependencies) {
    const keys = new Set(nodes), incoming = new Map(nodes.map(key => [key, []]));
    requireValue(keys.size === nodes.length, 'DuplicateGraphNode', 'nodes');
    for (const { node, dependency } of dependencies) {
        requireValue(keys.has(node) && keys.has(dependency), 'UnknownGraphDependency', node);
        requireValue(!incoming.get(node).includes(dependency), 'DuplicateGraphDependency', node);
        incoming.get(node).push(dependency);
    }
    const ordered = [], active = new Set(), done = new Set();
    const visit = (key) => {
        requireValue(!active.has(key), 'DependencyCycle', key);
        if (done.has(key))
            return;
        active.add(key);
        for (const dependency of incoming.get(key))
            visit(dependency);
        active.delete(key);
        done.add(key);
        ordered.push(key);
    };
    for (const key of nodes)
        visit(key);
    return ordered;
}
