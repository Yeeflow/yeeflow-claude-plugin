// Complete Loop/Connector/reachability/Signal/diagnostic methods from WorkflowNodeValidationTools.cs.
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { readNativeWorkflowNodeStencil as stencil } from './native-workflow-node-graph-mutations.js';
import { readNativeWorkflowValidationStringValue as stringValue } from './native-workflow-node-task-validation.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
const connectionIdentityNode = (flow, side) => n(flow).get(side)?.get('id') ?? null;
const id = (value) => n(n(value).get('id')).getValue(nativeJsonDomTypes.string);
const type = (value) => stencil(n(value));
export function* descendantsNativeWorkflowValidationElements(elements) {
    for (const element of n(elements)) {
        yield element;
        const children = n(element).get('children');
        if (children instanceof Arr)
            yield* descendantsNativeWorkflowValidationElements(where(children, (value) => value instanceof Obj));
    }
}
export function isNativeWorkflowLoopBodyOutgoingFlow(node, nodeId, flowId) {
    if (type(node) !== 'LoopBody')
        return false;
    const children = node.get('children');
    return children instanceof Arr && any(where(children, value => value instanceof Obj), value => {
        const child = value;
        return type(child) === 'SequenceFlow' && text(child.get('id')) === flowId && text(connectionIdentityNode(child, 'source')) === nodeId && text(child.get('source')?.get('port') ?? null) === 'start';
    });
}
export function validateNativeWorkflowContentListSelections(nodes, aliases, errors, primitives) {
    for (const node of where(nodes, item => type(item) === 'ContentList')) {
        const properties = n(node).get('properties')?.asObject() ?? new Obj([], undefined, n(node).hashContext), operation = text(properties.get('type'));
        if (operation !== 'edit' && operation !== 'remove')
            continue;
        const wheres = properties.get('wheres');
        if (wheres instanceof Arr && wheres.count > 0)
            continue;
        const nodeId = text(n(node).get('id')) ?? '', alias = primitives.GetValueOrDefault(aliases, nodeId, nodeId);
        n(errors).push(`ContentList '${alias}' with operation '${operation}' requires at least one wheres condition configured through data_filter_configure.`);
    }
}
export function validateNativeWorkflowLoopTopology(nodes, aliases, errors, primitives) {
    const loops = [...where(nodes, node => type(node) === 'Loop')], bodies = [...where(nodes, node => type(node) === 'LoopBody')], bodiesById = primitives.ToDictionaryOrdinal(bodies, body => text(n(body).get('id')) ?? ''), referencedBodyIds = new Map();
    for (const loop of loops) {
        const loopId = text(n(loop).get('id')) ?? '', loopAlias = primitives.GetValueOrDefault(aliases, loopId, loopId), bodyRef = stringValue(n(loop).get('bodyRef'));
        if (isBuilderWhitespace(bodyRef ?? '') || !bodiesById.has(bodyRef)) {
            n(errors).push(`Loop '${loopAlias}' bodyRef must reference a top-level LoopBody node.`);
            continue;
        }
        if (referencedBodyIds.has(bodyRef)) {
            const existingLoop = referencedBodyIds.get(bodyRef), bodyAlias = primitives.GetValueOrDefault(aliases, bodyRef, bodyRef);
            n(errors).push(`LoopBody '${bodyAlias}' is referenced by both Loop '${existingLoop}' and Loop '${loopAlias}'. Each LoopBody may be paired with exactly one Loop.`);
        }
        else
            referencedBodyIds.set(bodyRef, loopAlias);
    }
    for (const body of bodies) {
        const bodyId = text(n(body).get('id')) ?? '', bodyAlias = primitives.GetValueOrDefault(aliases, bodyId, bodyId);
        if (!referencedBodyIds.has(bodyId))
            n(errors).push(`LoopBody '${bodyAlias}' must be referenced by exactly one Loop.bodyRef.`);
        const value = n(body).get('children'), children = value instanceof Arr ? value : new Arr([], undefined, n(body).hashContext), childElements = [...where(children, item => item instanceof Obj)], childNodes = childElements.filter(child => type(child) !== 'SequenceFlow'), childFlows = childElements.filter(child => type(child) === 'SequenceFlow');
        if (childNodes.length === 0)
            n(errors).push(`LoopBody '${bodyAlias}' must contain at least one child business node.`);
        for (const child of descendantsNativeWorkflowValidationElements(childElements)) {
            const childType = type(child);
            if (childType === 'StartNoneEvent')
                n(errors).push(`LoopBody '${bodyAlias}' children must not contain StartNoneEvent; the LoopBody is the entry node.`);
            if (childType === 'Loop' || childType === 'LoopBody')
                n(errors).push(`LoopBody '${bodyAlias}' children must not contain nested ${childType} nodes.`);
        }
        if (childNodes.length > 0 && !childFlows.some(flow => text(connectionIdentityNode(flow, 'source')) === bodyId && childNodes.some(node => text(node.get('id')) === text(connectionIdentityNode(flow, 'target')))))
            n(errors).push(`LoopBody '${bodyAlias}' must start its child workflow with a SequenceFlow from the LoopBody to a child business node.`);
        validateNativeWorkflowConnectors(childNodes, childFlows, aliases, errors, primitives);
        for (const flow of where(childFlows, flow => text(connectionIdentityNode(flow, 'source')) === bodyId && text(n(flow).get('source')?.get('port') ?? null) !== 'start')) {
            const flowId = text(n(flow).get('id')) ?? '', flowAlias = primitives.GetValueOrDefault(aliases, flowId, flowId);
            n(errors).push(`LoopBody '${bodyAlias}' outgoing SequenceFlow '${flowAlias}' source.port must be 'start'.`);
        }
    }
    for (const node of where(nodes, node => type(node) === 'LoopBreak')) {
        const nodeId = text(n(node).get('id')) ?? '';
        n(errors).push(`LoopBreak '${primitives.GetValueOrDefault(aliases, nodeId, nodeId)}' is valid only inside LoopBody.children.`);
    }
}
export function validateNativeWorkflowRequiredNodeTypes(nodes, requiredTypes, errors) {
    const seen = new Set();
    for (const requiredType of nativeListEnumerable(requiredTypes)) {
        if (seen.has(requiredType))
            continue;
        seen.add(requiredType);
        if (!any(nodes, node => type(node) === requiredType))
            n(errors).push(`The user explicitly required a ${requiredType ?? ''} node, but the final graph does not contain one.`);
    }
}
export function validateNativeWorkflowLoopBodyConnections(nodes, flows, aliases, errors, primitives) {
    const bodies = where(where(nodes, node => type(node) === 'LoopBody'), node => n(node).get('resourceid') !== null), bodiesByResourceId = primitives.ToDictionaryOrdinal(bodies, node => n(n(node).get('resourceid')).getValue(nativeJsonDomTypes.string));
    for (const loop of where(nodes, node => type(node) === 'Loop')) {
        const loopId = text(n(loop).get('id')) ?? '', bodyRef = stringValue(n(loop).get('bodyRef'));
        if (bodyRef === null || !bodiesByResourceId.has(bodyRef))
            continue;
        const body = bodiesByResourceId.get(bodyRef), bodyId = text(n(body).get('id')) ?? '';
        if (!any(flows, flow => text(connectionIdentityNode(flow, 'source')) === loopId && text(connectionIdentityNode(flow, 'target')) === bodyId)) {
            const loopAlias = primitives.GetValueOrDefault(aliases, loopId, loopId), bodyAlias = primitives.GetValueOrDefault(aliases, bodyId, bodyId);
            n(errors).push(`Loop '${loopAlias}' must connect to its paired LoopBody '${bodyAlias}' with a top-level SequenceFlow.`);
        }
    }
}
function targetsBySource(flows, primitives) {
    const groups = new Map();
    for (const flow of where(flows, flow => connectionIdentityNode(flow, 'source') !== null && connectionIdentityNode(flow, 'target') !== null)) {
        const source = text(connectionIdentityNode(flow, 'source')), group = groups.get(source);
        if (group === undefined)
            groups.set(source, [flow]);
        else
            group.push(flow);
    }
    return primitives.ToDictionaryOrdinalWithValue(groups, group => group[0], group => group[1].map(flow => n(connectionIdentityNode(flow, 'target')).getValue(nativeJsonDomTypes.string)));
}
export function reachableNativeWorkflowValidationNodes(roots, targets, primitives) {
    if (roots === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'collection')", null, 'collection');
    const reachable = new Set(), pending = [...roots];
    let offset = 0;
    while (offset < pending.length) {
        const current = pending[offset++];
        if (reachable.has(current))
            continue;
        reachable.add(current);
        const outgoing = primitives.GetValueOrDefault(targets, current, null);
        if (outgoing === null && !n(targets).has(current))
            continue;
        for (const target of n(outgoing))
            pending.push(target);
    }
    return reachable;
}
export function validateNativeWorkflowOrdinaryReachabilityAndRoutingNodes(nodes, flows, aliases, errors, primitives) {
    const targets = targetsBySource(flows, primitives), startIds = [...select(where(nodes, node => type(node) === 'StartNoneEvent'), id)], ordinary = reachableNativeWorkflowValidationNodes(startIds, targets, primitives), signal = reachableNativeWorkflowValidationNodes((function* () { for (const node of where(nodes, node => type(node) === 'SignalEvent'))
        yield id(node); })(), targets, primitives);
    if (startIds.length > 0)
        for (const node of where(nodes, node => type(node) !== 'SignalEvent')) {
            const nodeId = id(node);
            if (ordinary.has(nodeId) || signal.has(nodeId))
                continue;
            const alias = primitives.GetValueOrDefault(aliases, nodeId, nodeId);
            n(errors).push(`Ordinary workflow node '${alias}' (${type(node)}) is not reachable from any StartNoneEvent.`);
        }
    for (const gateway of where(nodes, node => type(node) === 'InclusiveGateway')) {
        const gatewayId = id(gateway), gatewayAlias = primitives.GetValueOrDefault(aliases, gatewayId, gatewayId);
        if (!any(flows, flow => text(connectionIdentityNode(flow, 'target')) === gatewayId))
            n(errors).push(`InclusiveGateway '${gatewayAlias}' must have at least one incoming SequenceFlow.`);
        if (!any(flows, flow => text(connectionIdentityNode(flow, 'source')) === gatewayId))
            n(errors).push(`InclusiveGateway '${gatewayAlias}' must have at least one outgoing SequenceFlow.`);
    }
    validateNativeWorkflowConnectors(nodes, flows, aliases, errors, primitives);
}
const ordered = (values) => values.sort((left, right) => left < right ? -1 : left > right ? 1 : 0);
export function getNativeWorkflowConnectorTopologyIssues(nodes, flows, aliases, primitives) {
    const connectors = [...where(nodes, node => type(node) === 'Connector')];
    const withAliases = (selected) => ordered([...select(select(selected, id), nodeId => primitives.GetValueOrDefault(aliases, nodeId, nodeId))]);
    const fewer = withAliases(where(connectors, connector => {
        let count = 0;
        for (const flow of nativeListEnumerable(flows))
            if (text(connectionIdentityNode(flow, 'target')) === id(connector))
                count++;
        return count < 2;
    }));
    return [fewer, withAliases(where(connectors, connector => !any(flows, flow => text(connectionIdentityNode(flow, 'source')) === id(connector))))];
}
export function validateNativeWorkflowConnectors(nodes, flows, aliases, errors, primitives) {
    const [fewer, without] = getNativeWorkflowConnectorTopologyIssues(nodes, flows, aliases, primitives);
    for (const alias of fewer)
        n(errors).push(`Connector '${alias}' must merge at least two incoming SequenceFlows.`);
    for (const alias of without)
        n(errors).push(`Connector '${alias}' must have at least one outgoing SequenceFlow; it cannot be a terminal or no-op placeholder.`);
}
export function getNativeWorkflowTopologyDiagnostics(nodes, flows, aliases, hash, primitives) {
    const targets = targetsBySource(flows, primitives), startIds = [...select(where(nodes, node => type(node) === 'StartNoneEvent'), id)], ordinary = reachableNativeWorkflowValidationNodes(startIds, targets, primitives), signal = reachableNativeWorkflowValidationNodes((function* () { for (const node of where(nodes, node => type(node) === 'SignalEvent'))
        yield id(node); })(), targets, primitives);
    const unreachable = startIds.length === 0 ? [] : ordered([...select(where(where(nodes, node => type(node) !== 'SignalEvent'), node => { const nodeId = id(node); return !ordinary.has(nodeId) && !signal.has(nodeId); }), node => primitives.GetValueOrDefault(aliases, id(node), id(node)))]);
    const gateways = [...where(nodes, node => type(node) === 'InclusiveGateway')];
    const incoming = ordered([...select(where(gateways, gateway => !any(flows, flow => text(connectionIdentityNode(flow, 'target')) === id(gateway))), gateway => primitives.GetValueOrDefault(aliases, id(gateway), id(gateway)))]), outgoing = ordered([...select(where(gateways, gateway => !any(flows, flow => text(connectionIdentityNode(flow, 'source')) === id(gateway))), gateway => primitives.GetValueOrDefault(aliases, id(gateway), id(gateway)))]), [fewer, without] = getNativeWorkflowConnectorTopologyIssues(nodes, flows, aliases, primitives);
    const strings = (values) => Node.parse(serializeNativeJson(values, { kind: 'array', element: { kind: 'string' }, clrArray: true }, 'default'), undefined, {}, hash);
    return new Obj([['unreachableOrdinaryNodes', strings(unreachable)], ['gatewaysWithoutIncoming', strings(incoming)], ['gatewaysWithoutOutgoing', strings(outgoing)], ['connectorsWithFewerThanTwoIncoming', strings(fewer)], ['connectorsWithoutOutgoing', strings(without)]], undefined, hash);
}
export function validateNativeWorkflowSignalEventBranches(nodes, flows, aliases, errors, primitives) {
    const nodesById = primitives.ToDictionaryOrdinal(nativeListEnumerable(nodes), id), targets = targetsBySource(flows, primitives), ordinary = reachableNativeWorkflowValidationNodes((function* () {
        for (const node of where(nodes, node => type(node) === 'StartNoneEvent'))
            yield id(node);
    })(), targets, primitives);
    for (const signal of where(nodes, node => type(node) === 'SignalEvent')) {
        const signalId = id(signal), signalAlias = primitives.GetValueOrDefault(aliases, signalId, signalId), reachable = reachableNativeWorkflowValidationNodes([signalId], targets, primitives), shared = ordered([...select(where(reachable, nodeId => ordinary.has(nodeId)), nodeId => primitives.GetValueOrDefault(aliases, nodeId, nodeId))]);
        if (shared.length > 0)
            n(errors).push(`SignalEvent branch '${signalAlias}' shares node(s) '${shared.join("', '")}' with an ordinary StartNoneEvent branch. SignalEvent branches must be independent and may not merge into ordinary branches.`);
        const ends = ordered([...select(where(reachable, nodeId => {
                if (nodeId === signalId || !nodesById.has(nodeId))
                    return false;
                const nodeType = type(n(nodesById.get(nodeId)));
                return nodeType === 'EndNoneEvent' || nodeType === 'EndRejectEvent';
            }), nodeId => primitives.GetValueOrDefault(aliases, nodeId, nodeId))]);
        if (ends.length > 0)
            n(errors).push(`SignalEvent branch '${signalAlias}' reaches end event(s) '${ends.join("', '")}'. SignalEvent branches must terminate naturally at their final business node without EndNoneEvent or EndRejectEvent.`);
    }
}
