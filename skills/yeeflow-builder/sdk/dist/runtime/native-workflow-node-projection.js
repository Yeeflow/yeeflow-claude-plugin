import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildNotNull } from './native-child-errors.js';
const add = 'workflow_nodes_add_nodes', connect = 'workflow_nodes_connect', guide = 'workflow_nodes_get_build_guide', find = 'workflow_nodes_find_types', samples = 'workflow_nodes_get_samples', finalize = 'workflow_nodes_finalize';
const ordinal = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1;
function dictionary(pairs) {
    const result = new Map();
    for (const [key, value] of pairs) {
        nativeChildNotNull(key, 'key');
        if (result.has(key))
            throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${key}`);
        result.set(key, value);
    }
    return result;
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function serialize(value, operations) {
    try {
        return operations.SerializeDefaultToElement(value);
    }
    catch (error) {
        if (operations.IsNotSupportedException(error))
            return null;
        throw error;
    }
}
export function projectNativeWorkflowNodeMessages(messages, state, operations) {
    nativeChildNotNull(messages, 'source');
    const calls = messages.flatMap(message => [...operations.Contents(message)].filter(content => operations.IsCall(content)));
    const names = dictionary(calls.map(call => [operations.CallId(call), operations.CallName(call)]));
    const guideTypes = dictionary(calls.filter(call => operations.CallName(call) === guide).map(call => {
        const argument = operations.TryGetArgument(call, 'types');
        let types = [];
        if (argument.Found && argument.Value != null) {
            const value = serialize(argument.Value, operations);
            if (value?.valueKind === 'Array')
                types = [...new Set([...value.enumerateArray()].filter(item => item.valueKind === 'String')
                        .map(item => item.getString()).filter((item) => item !== null && !isBuilderWhitespace(item)).map(trimBuilderWhitespace))];
        }
        return [operations.CallId(call), types];
    }));
    const results = messages.flatMap(message => [...operations.Contents(message)].filter(content => operations.IsResult(content)));
    const successful = (name) => results.some(result => {
        if (names.get(operations.ResultCallId(result)) !== name)
            return false;
        const value = serialize(operations.ResultValue(result), operations), added = value?.valueKind === 'Object' ? value.tryGetProperty('added') : undefined;
        return added?.valueKind === 'True' || added?.valueKind === 'Array' && added.getArrayLength() > 0;
    });
    const nodesAdded = successful(add), nodesConnected = successful(connect), compact = new Map();
    for (const [callId, types] of guideTypes)
        if (state !== null && types.length > 0 && (nodesAdded || nodesConnected)
            && types.filter(type => type !== 'SequenceFlow').every(type => [...(state.Elements ?? nullReference()).values()]
                .some(element => (element ?? nullReference()).StencilId === null ? nullReference() : element.StencilId === type)))
            compact.set(callId, types);
    if (!nodesAdded && compact.size === 0)
        return messages;
    const targets = [];
    if (compact.size > 0) {
        const formula = new Set(state?.PendingFormulaTargets?.values() ?? []), flow = new Set(), email = new Set();
        for (const result of results) {
            if (![add, connect].includes(names.get(operations.ResultCallId(result)) ?? ''))
                continue;
            const value = serialize(operations.ResultValue(result), operations), added = value?.valueKind === 'Object' ? value.tryGetProperty('added') : undefined;
            if (added?.valueKind !== 'Array')
                continue;
            for (const element of added.enumerateArray()) {
                const alias = element.tryGetProperty('alias');
                if (alias?.valueKind !== 'String' || isBuilderWhitespace(alias.getString()))
                    continue;
                for (const [property, selected] of [['formulaPathsRequiringDelegation', formula], ['flowExpressionPathsRequiringDelegation', flow], ['emailExpressionPathsRequiringDelegation', email]]) {
                    const paths = element.tryGetProperty(property);
                    if (paths?.valueKind !== 'Array')
                        continue;
                    for (const path of paths.enumerateArray())
                        if (path.valueKind === 'String' && !isBuilderWhitespace(path.getString()))
                            selected.add(`${alias.getString()}:${path.getString()}`);
                }
            }
        }
        if (state !== null) {
            for (const key of (state.AppliedFormulaBindings ?? nullReference()).keys())
                formula.delete(key);
            if (state.RequiredExpressionTargets === null)
                throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
            const required = new Set(state.RequiredExpressionTargets);
            for (const key of flow)
                if (!required.has(key))
                    flow.delete(key);
            for (const key of email)
                if (!required.has(key))
                    email.delete(key);
            for (const key of required)
                if (!email.has(key))
                    flow.add(key);
        }
        for (const [kind, selected] of [['formula', formula], ['flowExpression', flow], ['emailExpression', email]])
            for (const target of [...selected].sort(ordinal))
                targets.push({ kind, target });
    }
    return messages.map(message => {
        if (!operations.IsToolMessage(message))
            return message;
        let changed = false;
        const projected = operations.Contents(message).map(content => {
            if (!operations.IsResult(content))
                return content;
            const callId = operations.ResultCallId(content), name = names.get(callId);
            if (name === undefined)
                return content;
            const discovery = nodesAdded && [find, samples].includes(name), types = name === guide ? compact.get(callId) : undefined;
            if (!discovery && types === undefined)
                return content;
            changed = true;
            return operations.CreateFunctionResult(callId, types !== undefined ? { selectedTypes: types, pendingDelegationTargets: targets }
                : { consumed: true, tool: name, instruction: 'The discovery result has been consumed by graph construction. Use trusted compact graph State and graph read tools for current details.' });
        });
        return changed ? operations.CreateToolMessage(projected) : message;
    });
}
const discovery = [find, guide, samples], creation = [add, connect, 'workflow_nodes_bind_loop_body'], enrichment = ['data_filter_configure', 'workflow_nodes_delegate_formula', 'workflow_nodes_delegate_expression'], repair = ['workflow_nodes_find', 'workflow_nodes_get_neighborhood', 'workflow_nodes_update_node', 'workflow_nodes_update_connection', 'workflow_nodes_remove_connection', 'workflow_nodes_remove_node', 'workflow_nodes_recover_layout'];
export function selectNativeWorkflowNodeToolNames(state, messages, operations) {
    nativeChildNotNull(state, 'state');
    nativeChildNotNull(messages, 'messages');
    const elements = state.Elements ?? nullReference();
    if (elements.size === 0 && (state.SelectedNodeTypes ?? nullReference()).length === 0)
        return new Set([...discovery, ...creation, ...enrichment, finalize]);
    if (elements.size > 0)
        return new Set([...discovery, ...repair, ...creation, ...enrichment, finalize]);
    const calls = messages.flatMap(message => [...operations.Contents(message)].filter(content => operations.IsCall(content))), names = dictionary(calls.map(call => [operations.CallId(call), operations.CallName(call)]));
    let rejected = false;
    for (const result of messages.flatMap(message => [...operations.Contents(message)].filter(content => operations.IsResult(content))))
        if (names.has(operations.ResultCallId(result))) {
            const raw = operations.ResultValue(result), value = raw === null ? null : serialize(raw, operations);
            rejected = value?.valueKind === 'Object' && value.tryGetProperty('success')?.valueKind === 'False';
        }
    return new Set([...(rejected ? repair : []), ...creation, ...enrichment, finalize]);
}
export function validateNativeWorkflowNodeNoToolCompletion(state, exposed) {
    nativeChildNotNull(state, 'state');
    nativeChildNotNull(exposed, 'exposedToolNames');
    return (state.Elements ?? nullReference()).size !== 0 || !exposed.has(add) ? null
        : 'Workflow node types are selected, the graph is still empty, and workflow_nodes_add_nodes is available. The Agent must construct the graph with the exposed creation Tools before returning a final outcome.';
}
export function validateNativeWorkflowNodeToolBatch(state, calls, callName) {
    nativeChildNotNull(state, 'state');
    nativeChildNotNull(calls, 'calls');
    const findIndex = (name) => calls.findIndex(call => callName(call) === name);
    const finalizeIndex = findIndex(finalize);
    if (finalizeIndex < 0)
        return null;
    const elements = state.Elements ?? nullReference();
    const hasNodes = [...elements.values()].some(element => (element ?? nullReference()).StencilId !== 'SequenceFlow');
    const hasConnections = [...elements.values()].some(element => (element ?? nullReference()).StencilId === 'SequenceFlow');
    const addIndex = findIndex(add), nodeCount = [...elements.values()].filter(element => (element ?? nullReference()).StencilId !== 'SequenceFlow').length;
    const selected = state.SelectedNodeTypes;
    if (selected === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    const addRequired = !hasNodes, connectRequired = (selected.includes('SequenceFlow') || nodeCount > 1 || !hasNodes) && !hasConnections;
    const connectIndex = findIndex(connect);
    if ((!addRequired || addIndex >= 0 && addIndex < finalizeIndex) && (!connectRequired || connectIndex > (addRequired ? addIndex : -1) && connectIndex < finalizeIndex))
        return null;
    const requiredOrder = [addRequired ? add : null, connectRequired ? connect : null, finalize].filter(value => value !== null).join(' -> ');
    return NativeToolExecutionResult.Reject('workflow_node_batch_order_invalid', `The workflow graph is not ready to finalize. Submit the Tool calls in this order: ${requiredOrder}.`, { graphElementCount: elements.size, hasNodes, hasConnections, requiredOrder, receivedOrder: calls.map(callName) });
}
