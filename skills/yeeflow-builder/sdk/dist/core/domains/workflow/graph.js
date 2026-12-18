import { assertJson, exact, requireValue } from '../../../contracts/values.js';
import { workflowIdentifier } from './variables.js';
import { validateWorkflowCondition } from './expressions.js';
import { validateDirectedAcyclicGraph } from '../../graph.js';
export const APPROVAL_GRAPH_TYPES = ['StartNoneEvent', 'MultiAssignmentTask', 'EndNoneEvent', 'SequenceFlow'];
/** Shared deterministic terminal graph. Templates must come from the caller's fixed Catalog resources. */
export function prepareWorkflowTerminalGraph(nodeIds, templates) {
    requireValue(Array.isArray(nodeIds) && nodeIds.length === 3 && new Set(nodeIds).size === 3, 'DuplicateWorkflowNode', 'nodeIds');
    const nodes = ['StartNoneEvent', 'EndNoneEvent', 'SequenceFlow'].map((type, i) => {
        workflowIdentifier(nodeIds[i], 'nodeIds');
        const node = structuredClone(templates[type]);
        requireValue(node.stencil.id === type, 'WorkflowTemplateTypeMismatch', type);
        node.id = nodeIds[i];
        node.resourceid = node.id;
        delete node.incoming;
        delete node.outgoing;
        delete node.source;
        delete node.target;
        return node;
    });
    const [start, end, route] = nodes;
    start.position ??= { x: 200, y: 200 };
    if (!end.position || end.position.x === start.position.x && end.position.y === start.position.y)
        end.position = { x: start.position.x + 350, y: start.position.y };
    const ref = (node) => ({ id: node.id, resourceid: node.resourceid });
    start.outgoing = [ref(route)];
    end.incoming = [ref(route)];
    route.source = ref(start);
    route.target = ref(end);
    return nodes;
}
/** Original complete Source topology stages. Property/context/Artifact stages are composed by the finalized validator. */
export { evaluateWorkflowTopology as evaluateFinalizedWorkflowGraph } from './topology.js';
/** Historical approval-template topology only. Complete definitions use evaluateWorkflowNodeFinalStages,
 * whose topology is the complete Source evaluator above; this old public API remains for immutable old Runs. */
export function validateWorkflowGraph(nodes, variables) {
    assertJson(nodes);
    requireValue(Array.isArray(nodes) && nodes.length > 0, 'EmptyWorkflowGraph', 'childshapes');
    const ids = new Map(), resources = new Set();
    for (const node of nodes) {
        workflowIdentifier(node.id, 'node/id');
        workflowIdentifier(node.resourceid, 'node/resourceid');
        requireValue(!ids.has(node.id) && !resources.has(node.resourceid), 'DuplicateWorkflowNode', node.id);
        requireValue(APPROVAL_GRAPH_TYPES.includes(node.stencil?.id), 'UnmigratedWorkflowNode', node.id);
        exact(node.stencil, ['id'], [], 'stencil');
        ids.set(node.id, node);
        resources.add(node.resourceid);
    }
    const ref = (value, routeOnly) => {
        exact(value, ['id', 'resourceid'], [], 'reference');
        const node = ids.get(value.id);
        requireValue(node && node.resourceid === value.resourceid && (node.stencil.id === 'SequenceFlow') === routeOnly, 'DanglingWorkflowReference', 'reference');
        return node;
    };
    const routes = nodes.filter(n => n.stencil.id === 'SequenceFlow'), business = nodes.filter(n => n.stencil.id !== 'SequenceFlow');
    const starts = business.filter(n => n.stencil.id === 'StartNoneEvent');
    requireValue(starts.length === 1 && business.some(n => n.stencil.id === 'EndNoneEvent'), 'InvalidWorkflowTerminals', 'childshapes');
    const pairs = new Set();
    for (const route of routes) {
        const source = ref(route.source, false), target = ref(route.target, false), pair = JSON.stringify([source.id, target.id]);
        requireValue(source.id !== target.id && source.stencil.id !== 'EndNoneEvent' && target.stencil.id !== 'StartNoneEvent' && !pairs.has(pair), 'IllegalWorkflowRoute', route.id);
        pairs.add(pair);
        requireValue(!route.incoming?.length && !route.outgoing?.length, 'IllegalWorkflowRoute', route.id);
        requireValue(Array.isArray(route.properties.conditioninfo), 'InvalidWorkflowCondition', route.id);
        const keys = new Set();
        for (const condition of route.properties.conditioninfo) {
            validateWorkflowCondition(condition, variables);
            const key = condition.key;
            requireValue(!keys.has(key), 'DuplicateWorkflowCondition', route.id);
            keys.add(key);
        }
    }
    for (const node of business) {
        requireValue(node.source === undefined && node.target === undefined, 'IllegalWorkflowRoute', node.id);
        for (const direction of ['incoming', 'outgoing']) {
            const refs = node[direction] ?? [];
            requireValue(Array.isArray(refs), 'InvalidWorkflowReferences', node.id);
            const actual = refs.map(r => ref(r, true).id), expected = routes.filter(r => (direction === 'incoming' ? r.target : r.source).id === node.id).map(r => r.id);
            requireValue(new Set(actual).size === actual.length && actual.length === expected.length && expected.every(id => actual.includes(id)), 'NonReciprocalWorkflowRoute', node.id);
        }
        const incoming = routes.filter(r => r.target.id === node.id), outgoing = routes.filter(r => r.source.id === node.id);
        requireValue(node.stencil.id === 'StartNoneEvent' ? !incoming.length && outgoing.length > 0
            : node.stencil.id === 'EndNoneEvent' ? incoming.length > 0 && !outgoing.length : incoming.length > 0 && outgoing.length > 0, 'DisconnectedWorkflowNode', node.id);
        // A branch needs explicit conditions on every route; no ambiguous unconditional fan-out.
        if (outgoing.length > 1)
            requireValue(outgoing.every(r => r.properties.conditioninfo.length > 0), 'AmbiguousWorkflowBranch', node.id);
    }
    validateDirectedAcyclicGraph({ nodes: business.map(n => n.id), roots: [starts[0].id],
        edges: routes.map(r => ({ source: r.source.id, target: r.target.id })) }, { cycle: 'UnsupportedWorkflowCycle', unreachable: 'UnreachableWorkflowNode', path: 'childshapes' });
}
