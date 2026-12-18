import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { findNativeWorkflowNodeGraphElement, requireNativeWorkflowNodeReference } from './native-workflow-node-graph-support.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
export const nativeWorkflowDefaultNodeWidth = 210;
export const nativeWorkflowDefaultNodeHeight = 60;
export const nativeWorkflowGatewayWidth = 60;
export const nativeWorkflowGatewayHeight = 60;
export const nativeWorkflowMaximumDelayDays = 1000;
export const nativeWorkflowSupportedStencilTypes = ['AcrobatSign', 'AddWatermark', 'AI', 'AzureOpenAI', 'CandidateTask', 'Connector', 'ContentList', 'ConvertToPdf', 'Delay', 'DocumentRecognition', 'DocuSign', 'EndNoneEvent', 'EndRejectEvent', 'GenerateDocument', 'HttpRequest', 'InclusiveGateway', 'InvokeCode', 'Loop', 'LoopBody', 'LoopBreak', 'MailTask', 'MultiAssignmentTask', 'PandaDoc', 'QueryData', 'ResponseTo', 'SequenceFlow', 'SetVariableTask', 'SignalEvent', 'StartNoneEvent', 'StartWorkflowTask'];
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export function readNativeWorkflowNodeStencil(element) {
    const stencil = text(n(element).get('stencil')?.get('id') ?? null);
    if (stencil === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow graph element must contain stencil.id.');
    return stencil;
}
export function normalizeNativeWorkflowNodeFormType(type, properties) {
    if (type !== 'SetVariableTask' || text(n(properties).get('formtype')) !== 'current')
        return;
    properties.remove('data');
    properties.remove('formids');
}
export function normalizeNativeWorkflowNodeAzureOpenAI(type, properties) {
    if (type !== 'AzureOpenAI')
        return;
    const mode = n(properties).get('type');
    if (!(mode instanceof Value))
        return;
    const read = mode.tryGetValue(nativeJsonDomTypes.string);
    if (!read.success)
        return;
    const scalar = (value) => Value.create(value, nativeJsonDomTypes.boolean, undefined, properties.hashContext);
    switch (read.value) {
        case 'img':
            properties.set('showImage', scalar(true));
            properties.set('showFile', scalar(false));
            break;
        case 'chat':
            properties.set('showImage', scalar(false));
            break;
    }
}
export function getNativeWorkflowNodeAzureOpenAIModeErrors(type, properties) {
    if (type !== 'AzureOpenAI')
        return [];
    const read = (name, descriptor) => {
        const value = n(properties).get(name);
        if (!(value instanceof Value))
            return null;
        const result = value.tryGetValue(descriptor);
        return result.success ? result.value : null;
    };
    const mode = read('type', nativeJsonDomTypes.string), image = read('showImage', nativeJsonDomTypes.boolean), file = read('showFile', nativeJsonDomTypes.boolean), errors = [];
    if (mode === 'img') {
        if (!(properties.get('image') instanceof Obj))
            errors.push("Workflow node 'AzureOpenAI' image mode requires property 'image'.");
        if (image !== true)
            errors.push("Workflow node 'AzureOpenAI' image mode requires property 'showImage' to be true.");
        if (file !== false)
            errors.push("Workflow node 'AzureOpenAI' image mode requires property 'showFile' to be false.");
    }
    else if (mode === 'chat' && image === true)
        errors.push("Workflow node 'AzureOpenAI' chat mode requires property 'showImage' to be false.");
    return errors;
}
export function normalizeNativeWorkflowNodeHttpRequest(type, properties, synchronizeUserConnectionId = false) {
    if (type !== 'HttpRequest')
        return;
    const request = text(n(properties).get('requesttype'));
    if (request === 'connection') {
        properties.remove('httpauth');
        if (!properties.containsKey('userConnectionId') || synchronizeUserConnectionId) {
            const connection = text(properties.get('connectionId'));
            if (connection !== null && connection.length > 0)
                properties.set('userConnectionId', Value.create(connection, nativeJsonDomTypes.string, undefined, properties.hashContext));
        }
        return;
    }
    const auth = properties.get('httpauth');
    if (auth instanceof Obj && text(auth.get('type')) === 'none')
        auth.set('type', Value.create('', nativeJsonDomTypes.string, undefined, properties.hashContext));
}
function readSize(node, propertyName, primitives) {
    const value = n(node).get('size')?.get(propertyName);
    if (!(value instanceof Value))
        return null;
    const double = value.tryGetValue(nativeJsonDomTypes.double);
    if (double.success)
        return double.value;
    const integer = value.tryGetValue(nativeJsonDomTypes.int32);
    if (integer.success)
        return integer.value;
    const long = value.tryGetValue(nativeJsonDomTypes.int64);
    if (long.success)
        return primitives.Int64ToDouble(long.value);
    const decimal = value.tryGetValue(nativeJsonDomTypes.decimal);
    if (decimal.success)
        return primitives.DecimalToDouble(decimal.value);
    throw new NativeChildRuntimeError('InvalidDataException', `Workflow node size.${propertyName} must be numeric.`);
}
export const nativeWorkflowNodeWidth = (node, primitives) => readSize(node, 'width', primitives) ?? (['InclusiveGateway', 'Connector'].includes(readNativeWorkflowNodeStencil(node)) ? nativeWorkflowGatewayWidth : nativeWorkflowDefaultNodeWidth);
export function nativeWorkflowNodeHeight(node, primitives) {
    return readSize(node, 'height', primitives) ?? (['InclusiveGateway', 'Connector'].includes(readNativeWorkflowNodeStencil(node)) ? nativeWorkflowGatewayHeight : nativeWorkflowDefaultNodeHeight);
}
export const nativeWorkflowNodeLeft = (node) => n(n(n(node).get('position')).get('x')).getValue(nativeJsonDomTypes.double);
export const nativeWorkflowNodeTop = (node) => n(n(n(node).get('position')).get('y')).getValue(nativeJsonDomTypes.double);
export const nativeWorkflowNodeRight = (node, primitives) => nativeWorkflowNodeLeft(node) + nativeWorkflowNodeWidth(node, primitives);
export const nativeWorkflowNodeBottom = (node, primitives) => nativeWorkflowNodeTop(node) + nativeWorkflowNodeHeight(node, primitives);
export const nativeWorkflowNodeCenterX = (node, primitives) => nativeWorkflowNodeLeft(node) + nativeWorkflowNodeWidth(node, primitives) / 2;
export const nativeWorkflowNodeCenterY = (node, primitives) => nativeWorkflowNodeTop(node) + nativeWorkflowNodeHeight(node, primitives) / 2;
export function validateNativeWorkflowElementAlias(alias, primitives) {
    if (alias === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'input')", null, 'input');
    if (!new NativeRegexMatcher('^[a-z][a-z0-9-]*$', { ...primitives.RegexServices, cultureName: '' }, primitives.RegexTimeoutMilliseconds).test(alias))
        throw new NativeChildRuntimeError('ArgumentException', `'${alias}' is not a valid element alias.`);
}
export function createNativeWorkflowGraphReference(id, hashContext) {
    return new Obj([['id', Value.create(id, nativeJsonDomTypes.string, undefined, hashContext)], ['resourceid', Value.create(id, nativeJsonDomTypes.string, undefined, hashContext)]], undefined, hashContext);
}
export function createNativeWorkflowGraphElementReference(reference, hashContext, port = null) {
    const result = createNativeWorkflowGraphReference(n(reference).Id, hashContext);
    if (port !== null && !isBuilderWhitespace(port))
        result.set('port', Value.create(port, nativeJsonDomTypes.string, undefined, hashContext));
    return result;
}
export function requireNativeWorkflowNodeOnlyReference(state, alias) {
    const reference = n(requireNativeWorkflowNodeReference(state, alias));
    if (reference.StencilId === 'SequenceFlow')
        throw new NativeChildRuntimeError('ArgumentException', `Element alias '${alias}' must refer to a workflow node.`);
    return reference;
}
export function ensureNativeWorkflowUniqueFlowEndpoints(elements, sourceId, targetId, requestedAlias, references, excludedFlowId = null) {
    let existing = null;
    for (const element of nativeListEnumerable(elements)) {
        const item = n(element).asObject();
        if (readNativeWorkflowNodeStencil(item) === 'SequenceFlow' && text(item.get('id')) !== excludedFlowId
            && text(item.get('source')?.get('id') ?? null) === sourceId && text(item.get('target')?.get('id') ?? null) === targetId) {
            existing = item;
            break;
        }
    }
    if (existing === null)
        return;
    const existingId = n(existing.get('id')).getValue(nativeJsonDomTypes.string);
    let alias = null;
    for (const [key, value] of nativeListEnumerable(references))
        if (n(value).Id === existingId) {
            alias = key;
            break;
        }
    throw new NativeChildRuntimeError('ArgumentException', `SequenceFlow '${requestedAlias}' duplicates '${alias ?? existingId ?? ''}'. Two workflow nodes may have at most one directed SequenceFlow between them.`);
}
export function compactNativeWorkflowElement(all, elements, alias, reference, selectedProperties) {
    const element = findNativeWorkflowNodeGraphElement(all, n(reference).Id), source = element.get('source'), target = element.get('target');
    const aliasFor = (graphEndpoint) => {
        const id = text(graphEndpoint?.get('id') ?? null);
        if (id === null)
            return null;
        for (const [key, value] of nativeListEnumerable(elements))
            if (n(value).Id === id)
                return key;
        return null;
    };
    const properties = new Obj([], undefined, all.hashContext), values = element.get('properties');
    if (values instanceof Obj)
        for (const property of n(selectedProperties)) {
            if (property === 'position')
                continue;
            const value = values.get(property);
            if (value !== null)
                properties.set(property, value.deepClone());
        }
    const position = [...nativeListEnumerable(selectedProperties)].includes('position') ? element.get('position')?.deepClone().asObject() ?? null : null;
    return { Alias: alias, Type: reference.StencilId, Name: text(element.get('properties')?.get('name') ?? null), Source: aliasFor(source instanceof Obj ? source : null),
        Target: aliasFor(target instanceof Obj ? target : null), Properties: properties, Position: position };
}
export function addNativeWorkflowGraphReference(references, id, hashContext) {
    for (const item of nativeListEnumerable(references))
        if (text(item?.get('id') ?? null) === id)
            return;
    references.add(createNativeWorkflowGraphReference(id, hashContext));
}
export function hasNativeWorkflowGraphReference(references, id) {
    if (references === null)
        return false;
    for (const item of nativeListEnumerable(references))
        if (text(item?.get('id') ?? null) === id)
            return true;
    return false;
}
export function removeNativeWorkflowGraphReference(references, id) { for (let index = n(references).count - 1; index >= 0; index--)
    if (text(references.get(index)?.get('id') ?? null) === id)
        references.removeAt(index); }
export function removeNativeWorkflowGraphElement(elements, id) {
    for (let index = n(elements).count - 1; index >= 0; index--) {
        const element = elements.get(index);
        if (text(element?.get('id') ?? null) === id) {
            elements.removeAt(index);
            continue;
        }
        const children = element?.get('children');
        if (children instanceof Arr)
            removeNativeWorkflowGraphElement(children, id);
    }
}
export function removeNativeWorkflowGraphConnection(all, flowId) {
    const flow = findNativeWorkflowNodeGraphElement(all, flowId), source = n(n(flow.get('source')).get('id')).getValue(nativeJsonDomTypes.string), target = n(n(flow.get('target')).get('id')).getValue(nativeJsonDomTypes.string);
    removeNativeWorkflowGraphReference(n(findNativeWorkflowNodeGraphElement(all, source).get('outgoing')).asArray(), flowId);
    removeNativeWorkflowGraphReference(n(findNativeWorkflowNodeGraphElement(all, target).get('incoming')).asArray(), flowId);
    removeNativeWorkflowGraphElement(all, flowId);
}
