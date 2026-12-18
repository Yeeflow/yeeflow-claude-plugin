// Complete topology helpers owned by WorkflowNodeLayoutTool.cs, preserving physical JSON object identities.
import { NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil } from './native-workflow-node-graph-mutations.js';
import { readNativeWorkflowTaskOutcomeCondition } from './native-workflow-task-outcome-routing.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const id = (value) => n(n(value).get('id')).getValue(nativeJsonDomTypes.string);
/** Source AliasOf reads the whole current Context.State.Elements only after the node's id. */
export function nativeWorkflowLayoutAliasOf(context, node) {
    const identity = id(node);
    for (const [alias, reference] of nativeListEnumerable(n(n(context).State).Elements))
        if (n(reference).Id === identity)
            return alias ?? identity;
    return identity;
}
export class NativeWorkflowNodeLayoutFlowTopology {
    Primitives;
    Outcomes;
    constructor(Primitives, Outcomes) {
        this.Primitives = Primitives;
        this.Outcomes = Outcomes;
    }
    IsRejectEndFlow(flow, nodes) {
        if (readNativeWorkflowNodeStencil(flow) !== 'SequenceFlow')
            return false;
        const sourceId = text(flow.get('source')?.get('id') ?? null), targetId = text(flow.get('target')?.get('id') ?? null);
        if (sourceId === null || targetId === null)
            return false;
        const source = n(nodes).TryGetValue(sourceId);
        if (!source.found)
            return false;
        const target = nodes.TryGetValue(targetId);
        if (!target.found || readNativeWorkflowNodeStencil(target.value) !== 'EndRejectEvent')
            return false;
        const incoming = target.value.get('incoming');
        if (incoming instanceof Arr && incoming.count > 1)
            return true;
        if (!['CandidateTask', 'MultiAssignmentTask'].includes(readNativeWorkflowNodeStencil(source.value)) || text(source.value.get('properties')?.get('tasktype') ?? null) !== 'approve')
            return false;
        const value = flow.get('properties')?.get('conditioninfo'), conditions = value instanceof Arr ? value : new Arr(undefined, undefined, flow.hashContext);
        return readNativeWorkflowTaskOutcomeCondition(conditions, this.Outcomes) === 'Rejected';
    }
    HasOnlyRejectOutgoingFlow(source, flows, nodes) {
        const sourceId = id(source), outgoing = [...where(flows, flow => text(n(flow).get('source')?.get('id') ?? null) === sourceId)];
        return outgoing.length === 1 && this.IsRejectEndFlow(outgoing[0], nodes);
    }
    IsLoopFeedbackFlow(flow, nodes) {
        const sourceId = text(n(flow).get('source')?.get('id') ?? null), targetId = text(flow.get('target')?.get('id') ?? null);
        if (sourceId === null || targetId === null)
            return false;
        const source = n(nodes).TryGetValue(sourceId);
        if (!source.found || readNativeWorkflowNodeStencil(source.value) !== 'Loop')
            return false;
        return text(source.value.get('bodyRef')) !== targetId;
    }
    FindFeedbackFlows(nodes, flows, byId, context) {
        const p = this.Primitives, feedback = p.CreateObjectSet();
        const groups = p.GroupByString(where(flows, flow => !feedback.Contains(flow)), flow => n(n(flow.get('source')).get('id')).getValue(nativeJsonDomTypes.string), 'default');
        const outgoing = p.ToOrdinalDictionary(groups, group => group.Key, group => [...p.OrderBy(group, flow => nativeWorkflowLayoutAliasOf(context, byId.Get(n(n(flow.get('target')).get('id')).getValue(nativeJsonDomTypes.string))), 'ordinal-string')], p.Types.NodeArray);
        const state = p.CreateOrdinalDictionary(p.Types.Int32);
        const ordered = p.ThenBy(p.OrderBy(nodes, node => readNativeWorkflowNodeStencil(node) === 'StartNoneEvent' ? 0 : 1, 'int32'), node => nativeWorkflowLayoutAliasOf(context, node), 'ordinal-string');
        for (const node of ordered)
            visit(id(node));
        return [...feedback];
        function visit(identity) {
            if (state.ContainsKey(identity))
                return;
            state.Set(identity, 1);
            for (const flow of outgoing.GetValueOrDefault(identity) ?? []) {
                const target = n(n(flow.get('target')).get('id')).getValue(nativeJsonDomTypes.string);
                if (state.GetValueOrDefault(target) === 1)
                    feedback.Add(flow);
                else
                    visit(target);
            }
            state.Set(identity, 2);
        }
    }
    GetOrderedComponents(nodes, flows, context) {
        const p = this.Primitives, byId = p.ToOrdinalDictionary(nodes, id, node => node, p.Types.Node), neighbors = p.ToOrdinalDictionary(byId.Keys, value => value, () => [], p.Types.StringList);
        for (const flow of nativeListEnumerable(flows)) {
            const source = text(n(flow).get('source')?.get('id') ?? null), target = text(flow.get('target')?.get('id') ?? null);
            if (source === null || target === null || !neighbors.ContainsKey(source) || !neighbors.ContainsKey(target))
                continue;
            neighbors.Get(source).push(target);
            neighbors.Get(target).push(source);
        }
        const remaining = p.CreateOrdinalStringSet(byId.Keys), components = [];
        while (remaining.Count > 0) {
            const root = p.First(p.OrderBy(remaining, value => nativeWorkflowLayoutAliasOf(context, byId.Get(value)), 'ordinal-string'));
            const pending = p.CreateStringQueue([root]), componentIds = [];
            for (;;) {
                const item = pending.TryDequeue();
                if (!item.found)
                    break;
                const identity = item.value;
                if (!remaining.Remove(identity))
                    continue;
                componentIds.push(identity);
                for (const neighbor of neighbors.Get(identity))
                    pending.Enqueue(neighbor);
            }
            components.push([...select(componentIds, value => byId.Get(value))]);
        }
        return [...p.ThenBy(p.OrderBy(components, component => component.some(node => readNativeWorkflowNodeStencil(node) === 'SignalEvent'), 'boolean'), component => p.MinOrdinalString(select(component, node => nativeWorkflowLayoutAliasOf(context, node))), 'ordinal-string')];
    }
}
