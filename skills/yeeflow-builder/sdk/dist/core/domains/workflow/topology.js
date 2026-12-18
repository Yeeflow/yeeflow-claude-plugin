import { matchesTaskOutcome } from './task-outcome-expression.js';
import { assertJson } from '../../../contracts/values.js';
const stencil = (node) => node?.stencil?.id ?? '';
const str = (value) => typeof value === 'string' ? value : undefined;
const array = (value) => Array.isArray(value) ? value : [];
export function workflowGraphElements(nodes) {
    return nodes.flatMap(node => [node, ...workflowGraphElements(array(node.children))]);
}
function reachable(roots, flows) {
    const targets = new Map();
    for (const flow of flows)
        if (flow.source?.id && flow.target?.id)
            targets.set(flow.source.id, [...targets.get(flow.source.id) ?? [], flow.target.id]);
    const found = new Set(), pending = [...roots];
    for (let i = 0; i < pending.length; i++) {
        const id = pending[i];
        if (found.has(id))
            continue;
        found.add(id);
        pending.push(...targets.get(id) ?? []);
    }
    return found;
}
function taskOutcome(conditions) {
    for (const value of conditions) {
        const row = value, left = str(row.left), right = str(row.right);
        if (row.op !== 's.=' || row.group !== 'string' || !left || !right
            || !left.includes('&quot;type&quot;:&quot;task&quot;') || !left.includes('&quot;prop&quot;:&quot;Outcome&quot;'))
            continue;
        const decoded = right.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
        for (const outcome of ['Approved', 'Rejected', 'Completed'])
            if (decoded.includes(`data="${outcome}"`))
                return outcome;
    }
    return undefined;
}
/** The deterministic topology stages of WorkflowNodesValidateTool. No acyclic or single-start subset is imposed. */
export function evaluateWorkflowTopology(elements, aliasesById = {}, requiredNodeTypes = []) {
    assertJson(elements);
    const errors = [], descendants = workflowGraphElements(elements), ids = descendants.map(n => n.id ?? '');
    const alias = (id) => aliasesById[id] ?? id;
    if (ids.some(id => !id.trim()))
        errors.push('Every graph element must have a non-empty id.');
    if (new Set(ids).size !== ids.length)
        errors.push('Graph element ids must be unique.');
    for (const element of descendants) {
        if (!element.resourceid?.trim())
            errors.push(`Graph element '${element.id}' must have a non-empty resourceid.`);
        else if (element.id !== element.resourceid)
            errors.push(`Graph element '${element.id}' must use the same id and resourceid.`);
    }
    if (errors.length)
        return { valid: false, errors };
    const nodes = elements.filter(n => stencil(n) !== 'SequenceFlow'), flows = elements.filter(n => stencil(n) === 'SequenceFlow');
    const nodesById = new Map(nodes.map(n => [n.id, n])), flowsById = new Map(flows.map(n => [n.id, n]));
    if (!nodes.length)
        errors.push('The graph must contain at least one workflow node.');
    for (const start of nodes.filter(n => stencil(n) === 'StartNoneEvent'))
        if (flows.some(f => f.target?.id === start.id))
            errors.push(`StartNoneEvent '${alias(start.id)}' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent.`);
    for (const flow of flows) {
        const source = flow.source?.id, target = flow.target?.id;
        if (!source || !nodesById.has(source))
            errors.push(`SequenceFlow '${flow.id}' has an invalid source.`);
        else if (!nodesById.get(source).outgoing?.some(r => r.id === flow.id))
            errors.push(`SequenceFlow '${flow.id}' is missing from its source outgoing references.`);
        if (!target || !nodesById.has(target))
            errors.push(`SequenceFlow '${flow.id}' has an invalid target.`);
        else if (!nodesById.get(target).incoming?.some(r => r.id === flow.id))
            errors.push(`SequenceFlow '${flow.id}' is missing from its target incoming references.`);
        const conditions = array(flow.properties.conditioninfo), keys = conditions.filter(c => c && typeof c === 'object').map(c => str(c.key));
        if (keys.some(k => !k?.trim()) || new Set(keys).size !== keys.length)
            errors.push(`SequenceFlow '${flow.id}' condition keys must be nonempty and unique.`);
        conditions.forEach((condition, i) => {
            for (const operand of ['left', 'right'])
                if (typeof condition[operand] === 'string' && !condition[operand].trim())
                    errors.push(`SequenceFlow '${flow.id}' conditioninfo[${i}].${operand} must be populated through workflow_nodes_delegate_expression.`);
        });
    }
    const pairs = new Map();
    for (const flow of flows)
        if (flow.source?.id && flow.target?.id) {
            const key = JSON.stringify([flow.source.id, flow.target.id]);
            pairs.set(key, [...pairs.get(key) ?? [], flow]);
        }
    for (const pair of pairs.values())
        if (pair.length > 1)
            errors.push(`SequenceFlows '${pair.map(n => alias(n.id)).sort().join("', '")}' connect the same source and target. Two workflow nodes may have at most one directed SequenceFlow between them.`);
    for (const node of nodes) {
        for (const reference of node.incoming ?? [])
            if (!flowsById.has(reference.id) || flowsById.get(reference.id).target?.id !== node.id)
                errors.push(`Node '${node.id}' has an invalid incoming reference '${reference.id}'.`);
        for (const reference of node.outgoing ?? []) {
            const root = flowsById.get(reference.id), child = array(node.children).find(n => stencil(n) === 'SequenceFlow' && n.id === reference.id && n.source?.id === node.id && n.source?.port === 'start');
            if (!(root?.source?.id === node.id || stencil(node) === 'LoopBody' && child))
                errors.push(`Node '${node.id}' has an invalid outgoing reference '${reference.id}'.`);
        }
    }
    const positions = new Map();
    for (const node of nodes) {
        if (!node.position || node.position.x === undefined || node.position.y === undefined) {
            errors.push(`Node '${alias(node.id)}' has no position.`);
            continue;
        }
        const key = JSON.stringify([node.position.x, node.position.y]);
        positions.set(key, [...positions.get(key) ?? [], node]);
    }
    for (const group of [...positions.values()].filter(g => g.length > 1).sort((a, b) => a[0].position.x - b[0].position.x || a[0].position.y - b[0].position.y))
        errors.push(`Workflow nodes '${group.map(n => alias(n.id)).sort().join("', '")}' share position (${group[0].position.x}, ${group[0].position.y}).`);
    for (const task of nodes.filter(n => ['CandidateTask', 'MultiAssignmentTask'].includes(stencil(n)))) {
        const type = task.properties.tasktype ?? task.properties['tasktype '];
        if (!['approve', 'complete'].includes(String(type)))
            continue;
        const outgoing = flows.filter(f => f.source?.id === task.id);
        for (const flow of outgoing) {
            const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
            if (type === 'approve' && outgoing.length === 1 && outcome === undefined && !conditions.length)
                continue;
            const compatible = type === 'approve' ? ['Approved', 'Rejected'].includes(outcome ?? '') : outcome === 'Completed';
            const matching = conditions.some(c => c.op === 's.=' && c.group === 'string' && typeof c.left === 'string' && typeof c.right === 'string'
                && matchesTaskOutcome(c.left, c.right, task.id, outcome ?? ''));
            if (!compatible || !matching)
                errors.push(`Outgoing SequenceFlow '${alias(flow.id)}' from ${stencil(task)} '${alias(task.id)}' with tasktype '${type}' must contain an s.=/string condition comparing that task's Outcome with the explicit business taskOutcome ${type === 'approve' ? 'Approved or Rejected.' : 'Completed.'}`);
        }
    }
    for (const flow of flows) {
        const source = nodesById.get(flow.source?.id ?? ''), target = nodesById.get(flow.target?.id ?? '');
        if (source && target && ['CandidateTask', 'MultiAssignmentTask'].includes(stencil(source)) && stencil(target) === 'EndRejectEvent'
            && (source.properties.tasktype ?? source.properties['tasktype ']) === 'approve' && taskOutcome(array(flow.properties.conditioninfo)) !== 'Rejected')
            errors.push(`SequenceFlow '${alias(flow.id)}' targets EndRejectEvent directly from task '${alias(source.id)}', so an approval task route must use taskOutcome Rejected.`);
    }
    for (const task of nodes.filter(n => ['CandidateTask', 'MultiAssignmentTask'].includes(stencil(n)))) {
        const groups = new Map();
        for (const flow of flows.filter(f => f.source?.id === task.id)) {
            const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
            if (conditions.length === 1 && outcome)
                groups.set(outcome, [...groups.get(outcome) ?? [], flow]);
        }
        for (const [outcome, group] of groups)
            if (group.length > 1)
                errors.push(`Task '${alias(task.id)}' has multiple SequenceFlows '${group.map(n => alias(n.id)).sort().join("', '")}' gated only by the same taskOutcome ${outcome}. Add distinct business conditions or keep only one route. If one route represents rejection, create the source with tasktype 'approve' and use taskOutcome Rejected.`);
    }
    const ordinary = reachable(nodes.filter(n => stencil(n) === 'StartNoneEvent').map(n => n.id), flows);
    for (const signal of nodes.filter(n => stencil(n) === 'SignalEvent')) {
        const branch = reachable([signal.id], flows), shared = [...branch].filter(id => ordinary.has(id)).map(alias).sort();
        if (shared.length)
            errors.push(`SignalEvent branch '${alias(signal.id)}' shares node(s) '${shared.join("', '")}' with an ordinary StartNoneEvent branch. SignalEvent branches must be independent and may not merge into ordinary branches.`);
        const ends = [...branch].filter(id => id !== signal.id && ['EndNoneEvent', 'EndRejectEvent'].includes(stencil(nodesById.get(id)))).map(alias).sort();
        if (ends.length)
            errors.push(`SignalEvent branch '${alias(signal.id)}' reaches end event(s) '${ends.join("', '")}'. SignalEvent branches must terminate naturally at their final business node without EndNoneEvent or EndRejectEvent.`);
    }
    const ends = new Map();
    for (const node of nodes.filter(n => stencil(n) === 'EndNoneEvent')) {
        const behavior = Object.fromEntries(Object.entries(node.properties).filter(([name]) => name !== 'documentation').sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
        const key = JSON.stringify(behavior);
        ends.set(key, [...ends.get(key) ?? [], node]);
    }
    for (const group of ends.values())
        if (group.length > 1)
            errors.push(`Equivalent normal end nodes '${group.map(n => alias(n.id)).sort().join("', '")}' are redundant. Route their incoming SequenceFlows to one shared EndNoneEvent and remove the other end nodes.`);
    const loops = nodes.filter(n => stencil(n) === 'Loop'), bodies = nodes.filter(n => stencil(n) === 'LoopBody'), paired = new Map();
    const connectors = (business, connections) => {
        const selected = business.filter(n => stencil(n) === 'Connector').sort((a, b) => alias(a.id) < alias(b.id) ? -1 : alias(a.id) > alias(b.id) ? 1 : 0);
        for (const node of selected)
            if (connections.filter(f => f.target?.id === node.id).length < 2)
                errors.push(`Connector '${alias(node.id)}' must merge at least two incoming SequenceFlows.`);
        for (const node of selected)
            if (!connections.some(f => f.source?.id === node.id))
                errors.push(`Connector '${alias(node.id)}' must have at least one outgoing SequenceFlow; it cannot be a terminal or no-op placeholder.`);
    };
    for (const loop of loops) {
        const ref = str(loop.bodyRef);
        if (!ref?.trim() || !bodies.some(n => n.id === ref)) {
            errors.push(`Loop '${alias(loop.id)}' bodyRef must reference a top-level LoopBody node.`);
            continue;
        }
        if (paired.has(ref))
            errors.push(`LoopBody '${alias(ref)}' is referenced by both Loop '${paired.get(ref)}' and Loop '${alias(loop.id)}'. Each LoopBody may be paired with exactly one Loop.`);
        else
            paired.set(ref, alias(loop.id));
    }
    for (const body of bodies) {
        if (!paired.has(body.id))
            errors.push(`LoopBody '${alias(body.id)}' must be referenced by exactly one Loop.bodyRef.`);
        const children = array(body.children), business = children.filter(n => stencil(n) !== 'SequenceFlow'), connections = children.filter(n => stencil(n) === 'SequenceFlow');
        if (!business.length)
            errors.push(`LoopBody '${alias(body.id)}' must contain at least one child business node.`);
        for (const child of workflowGraphElements(children)) {
            if (['EndNoneEvent', 'EndRejectEvent'].includes(stencil(child)))
                errors.push(`LoopBody '${alias(body.id)}' children must not contain End Events.`);
            if (stencil(child) === 'StartNoneEvent')
                errors.push(`LoopBody '${alias(body.id)}' children must not contain StartNoneEvent; the LoopBody is the entry node.`);
            if (['Loop', 'LoopBody'].includes(stencil(child)))
                errors.push(`LoopBody '${alias(body.id)}' children must not contain nested ${stencil(child)} nodes.`);
        }
        if (business.length && !connections.some(f => f.source?.id === body.id && business.some(n => n.id === f.target?.id)))
            errors.push(`LoopBody '${alias(body.id)}' must start its child workflow with a SequenceFlow from the LoopBody to a child business node.`);
        const childIds = new Set(business.map(child => child.id));
        for (const flow of connections) {
            if (!(flow.source?.id === body.id || childIds.has(flow.source?.id ?? '')) || !childIds.has(flow.target?.id ?? ''))
                errors.push(`LoopBody '${alias(body.id)}' SequenceFlow '${alias(flow.id)}' must stay inside its loop body.`);
        }
        const reachableChildren = reachable([body.id], connections);
        for (const child of business)
            if (!reachableChildren.has(child.id))
                errors.push(`LoopBody '${alias(body.id)}' child '${alias(child.id)}' must be reachable from the loop body entry.`);
        connectors(business, connections);
        for (const flow of connections.filter(f => f.source?.id === body.id && f.source?.port !== 'start'))
            errors.push(`LoopBody '${alias(body.id)}' outgoing SequenceFlow '${alias(flow.id)}' source.port must be 'start'.`);
    }
    for (const node of nodes.filter(n => stencil(n) === 'LoopBreak'))
        errors.push(`LoopBreak '${alias(node.id)}' is valid only inside LoopBody.children.`);
    for (const loop of loops) {
        const body = bodies.find(n => n.resourceid === loop.bodyRef);
        if (body && !flows.some(f => f.source?.id === loop.id && f.target?.id === body.id))
            errors.push(`Loop '${alias(loop.id)}' must connect to its paired LoopBody '${alias(body.id)}' with a top-level SequenceFlow.`);
    }
    const signals = reachable(nodes.filter(n => stencil(n) === 'SignalEvent').map(n => n.id), flows);
    if (nodes.some(n => stencil(n) === 'StartNoneEvent'))
        for (const node of nodes.filter(n => stencil(n) !== 'SignalEvent'))
            if (!ordinary.has(node.id) && !signals.has(node.id))
                errors.push(`Ordinary workflow node '${alias(node.id)}' (${stencil(node)}) is not reachable from any StartNoneEvent.`);
    for (const gateway of nodes.filter(n => stencil(n) === 'InclusiveGateway')) {
        if (!flows.some(f => f.target?.id === gateway.id))
            errors.push(`InclusiveGateway '${alias(gateway.id)}' must have at least one incoming SequenceFlow.`);
        if (!flows.some(f => f.source?.id === gateway.id))
            errors.push(`InclusiveGateway '${alias(gateway.id)}' must have at least one outgoing SequenceFlow.`);
    }
    connectors(nodes, flows);
    for (const type of new Set(requiredNodeTypes))
        if (!nodes.some(n => stencil(n) === type))
            errors.push(`The user explicitly required a ${type} node, but the final graph does not contain one.`);
    return { valid: errors.length === 0, errors };
}
