import { matchesTaskOutcome } from './task-outcome-expression.js';
// Complete task-outcome and equivalent-normal-end validation methods from WorkflowNodeValidationTools.cs.
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil } from './native-workflow-node-graph-mutations.js';
import { readNativeWorkflowTaskOutcomeCondition } from './native-workflow-task-outcome-routing.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
export function isNativeWorkflowTaskOutcomeValidationCondition(condition, taskId, expected) {
    if (text(n(condition).get('op')) !== 's.=' || text(condition.get('group')) !== 'string')
        return false;
    const leftValue = condition.get('left');
    if (!(leftValue instanceof Value))
        return false;
    const left = leftValue.tryGetValue(nativeJsonDomTypes.string);
    if (!left.success)
        return false;
    const rightValue = condition.get('right');
    if (!(rightValue instanceof Value))
        return false;
    const right = rightValue.tryGetValue(nativeJsonDomTypes.string);
    if (!right.success)
        return false;
    return matchesTaskOutcome(left.value, right.value, taskId, expected);
}
export function validateNativeWorkflowTaskOutcomeFlows(nodes, flows, aliases, errors, primitives) {
    for (const task of where(nodes, node => ['CandidateTask', 'MultiAssignmentTask'].includes(stencil(n(node))))) {
        const taskId = n(n(task).get('id')).getValue(nativeJsonDomTypes.string), taskType = text(n(task).get('properties')?.get('tasktype') ?? null) ?? text(n(task).get('properties')?.get('tasktype ') ?? null);
        if (taskType !== 'approve' && taskType !== 'complete')
            continue;
        const outgoing = [...where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === taskId)];
        for (const flow of outgoing) {
            const flowId = n(n(flow).get('id')).getValue(nativeJsonDomTypes.string), value = n(flow).get('properties')?.get('conditioninfo'), conditions = value instanceof Arr ? value : new Arr([], undefined, n(flow).hashContext), declared = readNativeWorkflowTaskOutcomeCondition(conditions, primitives);
            if (taskType === 'approve' && outgoing.length === 1 && declared === null && conditions.count === 0)
                continue;
            const compatible = taskType === 'approve' ? declared === 'Approved' || declared === 'Rejected' : declared === 'Completed';
            if (compatible && any(where(conditions, condition => condition instanceof Obj), condition => isNativeWorkflowTaskOutcomeValidationCondition(condition, taskId, declared)))
                continue;
            const taskAlias = primitives.GetValueOrDefault(aliases, taskId, taskId), flowAlias = primitives.GetValueOrDefault(aliases, flowId, flowId);
            n(errors).push(`Outgoing SequenceFlow '${flowAlias}' from ${stencil(n(task))} '${taskAlias}' with tasktype '${taskType}' must contain an s.=/string condition comparing that task's Outcome with the explicit business taskOutcome ` + (taskType === 'approve' ? 'Approved or Rejected.' : 'Completed.'));
        }
    }
}
export function nativeWorkflowNormalEndBehaviorKey(node) {
    const value = n(node).get('properties'), properties = value instanceof Obj ? value : new Obj([], undefined, node.hashContext), behavior = new Obj([], undefined, node.hashContext);
    const ordered = [...properties].filter(([name]) => name !== 'documentation').sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
    for (const [name, child] of ordered)
        behavior.set(name, child?.deepClone() ?? null);
    return behavior.toJsonString();
}
export function validateNativeWorkflowEquivalentNormalEndNodes(nodes, aliases, errors, primitives) {
    const groups = new Map();
    for (const node of where(nodes, node => stencil(n(node)) === 'EndNoneEvent')) {
        const key = nativeWorkflowNormalEndBehaviorKey(n(node)), group = groups.get(key);
        if (group === undefined)
            groups.set(key, [node]);
        else
            group.push(node);
    }
    for (const group of groups.values()) {
        if (group.length <= 1)
            continue;
        const aliasesInGroup = [...select(select(group, node => text(n(node).get('id')) ?? ''), nodeId => primitives.GetValueOrDefault(aliases, nodeId, nodeId))]
            .sort((left, right) => left < right ? -1 : left > right ? 1 : 0);
        n(errors).push(`Equivalent normal end nodes '${aliasesInGroup.join("', '")}' are redundant. Route their incoming SequenceFlows to one shared EndNoneEvent and remove the other end nodes.`);
    }
}
