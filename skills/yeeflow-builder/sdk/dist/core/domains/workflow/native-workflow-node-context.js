import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue } from '../../native-json-dom.js';
import { serializeNativeJson, deserializeNativeJson, NativeJsonDictionary } from '../../native-json-serializer.js';
import { parseNativeWorkflowDelegatedIntent } from './native-delegated-intent.js';
import { nativeWorkflowNodeConsumedVariableJsonType } from './native-workflow-node-boundary.js';
import { lowerNativeUriInvariant } from '../../native-uri-casing.js';
const string = { kind: 'string' }, element = { kind: 'json-element', nullable: true }, boolean = { kind: 'boolean' };
const dto = (name, names) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name,
    constructorParameters: true, members: names.map(name => ({ name, type: string })) });
export const nativeWorkflowNodeElementReferenceJsonType = dto('WorkflowNodeElementReference', ['Id', 'ResourceId', 'StencilId', 'ContainerId']);
export const nativeWorkflowNodeDelegationFailureJsonType = dto('WorkflowNodeDelegationFailure', ['Code', 'Message', 'ChildRunId']);
export const nativeWorkflowNodeFormulaArtifactJsonType = { ...dto('WorkflowNodeFormulaArtifact', ['ContentHash']), members: [
        { name: 'ContentHash', type: string }, { name: 'Expression', type: { kind: 'json-element' } },
    ] };
export const nativeWorkflowNodeFormulaCacheEntryJsonType = { ...dto('WorkflowNodeFormulaCacheEntry', []), members: [
        ...['ArtifactRunId', 'ContentHash', 'ExpectedValueType'].map(name => ({ name, type: string })), { name: 'Expression', type: { kind: 'json-element' } },
    ] };
export const nativeWorkflowNodeFormulaCacheRequestJsonType = dto('WorkflowNodeFormulaCacheRequest', ['CacheKey', 'ExpectedValueType']);
export const nativeWorkflowNodeExpressionArtifactJsonType = dto('WorkflowNodeExpressionArtifact', ['ContentHash', 'Html']);
export const nativeWorkflowNodeExpressionCacheEntryJsonType = dto('WorkflowNodeExpressionCacheEntry', ['ArtifactRunId', 'ContentHash', 'ExpressionMode', 'Html']);
export const nativeWorkflowNodeExpressionCacheRequestJsonType = dto('WorkflowNodeExpressionCacheRequest', ['CacheKey', 'ExpressionMode']);
export const nativeWorkflowNodeReferenceJsonType = dto('AIWorkflowNodeReference', ['Id', 'Name', 'Type']);
export const nativeWorkflowNodeReferencesJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIWorkflowNodeReferencesContext', constructorParameters: true,
    members: [{ name: 'Nodes', type: { kind: 'array', element: nativeWorkflowNodeReferenceJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] };
export const nativeWorkflowNodeExpressionOwnerJsonType = dto('AIWorkflowNodeExpressionOwnerContext', ['Alias', 'Id', 'Type', 'Path']);
const dictionary = (value) => ({ kind: 'dictionary', value });
const mapMember = (name, value) => ({ name, type: dictionary(value), defaultValue: new NativeJsonDictionary(value) });
export const nativeWorkflowNodeStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowNodeAgentState', members: [
        { name: 'Definition', type: element }, { name: 'DesignerBaseline', type: element },
        mapMember('Elements', nativeWorkflowNodeElementReferenceJsonType), mapMember('AliasTargets', string),
        { name: 'CommonTypesCovered', type: boolean }, { name: 'SelectedNodeTypes', type: { kind: 'array', element: string }, defaultValue: [] }, { name: 'Initialized', type: boolean },
        mapMember('AppliedChildArtifacts', string), mapMember('PendingFormulaArtifacts', nativeWorkflowNodeFormulaArtifactJsonType),
        mapMember('PendingFormulaTargets', string), mapMember('AppliedFormulaBindings', string),
        mapMember('FormulaDelegationFailures', nativeWorkflowNodeDelegationFailureJsonType), mapMember('FormulaCache', nativeWorkflowNodeFormulaCacheEntryJsonType),
        mapMember('PendingFormulaCacheRequests', nativeWorkflowNodeFormulaCacheRequestJsonType), mapMember('PendingExpressionArtifacts', nativeWorkflowNodeExpressionArtifactJsonType),
        mapMember('PendingExpressionTargets', string), mapMember('AppliedExpressionBindings', string), mapMember('ExpressionDelegationFailures', nativeWorkflowNodeDelegationFailureJsonType),
        { name: 'RequiredExpressionTargets', type: { kind: 'array', element: string }, defaultValue: [] },
        mapMember('ExpressionCache', nativeWorkflowNodeExpressionCacheEntryJsonType), mapMember('PendingExpressionCacheRequests', nativeWorkflowNodeExpressionCacheRequestJsonType),
    ] };
function fail(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const text = (node) => node?.getValue('System.String') ?? null;
export function resolveNativeWorkflowNodeRequest(source) {
    const intent = parseNativeWorkflowDelegatedIntent(source);
    if (intent.valueKind === 'String')
        return requireNativeWorkflowNodeRequest(intent.getString());
    if (intent.valueKind === 'Object')
        for (const name of ['request', 'Instructions', 'instructions', 'purpose']) {
            const value = intent.tryGetProperty(name);
            if (value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
                return trimBuilderWhitespace(value.getString());
        }
    throw new NativeChildRuntimeError('ArgumentException', "WorkflowNodeAgent requires a non-empty business request. (Parameter 'source')", null, 'source');
}
export function requireNativeWorkflowNodeRequest(request) {
    if (request !== null && !isBuilderWhitespace(request))
        return trimBuilderWhitespace(request);
    throw new NativeChildRuntimeError('ArgumentException', "WorkflowNodeAgent requires a non-empty business request. (Parameter 'request')", null, 'request');
}
export function resolveNativeWorkflowNodeConsumedVariables(source) {
    const intent = parseNativeWorkflowDelegatedIntent(source), values = intent.valueKind === 'Object' ? intent.tryGetProperty('consumedVariables') : undefined;
    if (values === undefined || values.valueKind === 'Null' || values.valueKind === 'Undefined')
        return [];
    if (values.valueKind !== 'Array')
        throw new NativeChildRuntimeError('ArgumentException', "WorkflowNodeAgent consumedVariables must be an array. (Parameter 'source')", null, 'source');
    return deserializeNativeJson(values.getRawText(), { kind: 'array', element: nativeWorkflowNodeConsumedVariableJsonType }, 'context') ?? [];
}
export function buildNativeWorkflowNodeElementIndex(elements, casingContext) {
    const result = new NativeJsonDictionary(nativeWorkflowNodeElementReferenceJsonType), counts = new Map();
    const add = (source, containerId) => {
        for (const element of source)
            if (element instanceof NativeJsonDomObject) {
                const type = text(element.get('stencil')?.get('id') ?? null) ?? fail('Workflow graph element must contain a stencil id.');
                const prefix = lowerNativeUriInvariant(type.replace(/[A-Z]/g, (letter, index) => index === 0 ? letter : '-' + letter), casingContext);
                const index = (counts.get(prefix) ?? 0) + 1;
                counts.set(prefix, index);
                const id = text(element.get('id')) ?? fail('Workflow graph element must contain id.'), resourceId = text(element.get('resourceid')) ?? id;
                result.add(`${prefix}-${index}`, { Id: id, ResourceId: resourceId, StencilId: type, ContainerId: containerId });
                const children = element.get('children');
                if (type === 'LoopBody' && children instanceof NativeJsonDomArray)
                    add(children, id);
            }
    };
    add(elements, null);
    return result;
}
export function initializeNativeWorkflowNodeState(state, hashContext, casingContext, withState) {
    if (state === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'state')", null, 'state');
    if (state.Initialized && state.Definition !== null)
        return state;
    if (state.Definition === null)
        return withState({ Definition: new NativeJsonElement('{"nodes":[]}'), Elements: new NativeJsonDictionary(nativeWorkflowNodeElementReferenceJsonType),
            AliasTargets: new NativeJsonDictionary(string), CommonTypesCovered: false, SelectedNodeTypes: [], Initialized: true });
    const graph = NativeJsonDomNode.parse(state.Definition.getRawText(), undefined, {}, hashContext)?.asObject() ?? fail('Workflow node graph definition must be an object.');
    const nodes = graph.get('nodes')?.asArray() ?? fail('Workflow node graph definition must contain a nodes array.');
    return withState({ Elements: (state.Elements ?? nullReference()).size > 0 ? state.Elements : buildNativeWorkflowNodeElementIndex(nodes, casingContext),
        DesignerBaseline: state.DesignerBaseline ?? state.Definition.clone(), Initialized: true });
}
export function buildNativeWorkflowNodeReferences(state, hashContext) {
    if (state === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'state')", null, 'state');
    const root = state.Definition === null ? null : NativeJsonDomNode.parse(state.Definition.getRawText(), undefined, {}, hashContext), nodes = root?.get('nodes');
    const references = [], types = new Set(['SignalEvent', 'Loop', 'ContentList', 'CandidateTask', 'MultiAssignmentTask']);
    if (nodes instanceof NativeJsonDomArray)
        for (const node of nodes)
            if (node instanceof NativeJsonDomObject) {
                const type = text(node.get('stencil')?.get('id') ?? null);
                if (type === null || !types.has(type))
                    continue;
                const id = text(node.get('id')) ?? fail('Referenceable workflow node must contain an id.');
                const properties = node.get('properties');
                let name = null;
                if (properties instanceof NativeJsonDomObject)
                    for (const key of ['name', 'displayname']) {
                        const node = properties.get(key), value = node instanceof NativeJsonDomValue ? node.tryGetValue('System.String') : undefined;
                        if (value?.success && value.value !== null && !isBuilderWhitespace(value.value)) {
                            name = trimBuilderWhitespace(value.value);
                            break;
                        }
                    }
                if (name === null)
                    fail(`Referenceable workflow node '${node.get('id')?.toString() ?? ''}' must contain a name.`);
                references.push({ Id: id, Name: name, Type: type });
            }
    return { Nodes: references };
}
export function serializeNativeWorkflowNodeReferences(value) {
    return new NativeJsonElement(serializeNativeJson(value, nativeWorkflowNodeReferencesJsonType, 'context'));
}
/** Complete Source ModelStateObject, over the current physical graph and actual state dictionaries. */
export function buildNativeWorkflowNodeModelState(state, required, version, hashContext) {
    const root = state.Definition === null ? null : NativeJsonDomNode.parse(state.Definition.getRawText(), undefined, {}, hashContext);
    const raw = root?.get('nodes'), elements = raw instanceof NativeJsonDomArray ? raw : new NativeJsonDomArray([], undefined, hashContext);
    const sorted = (values) => {
        if (values === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        return [...values].sort(([a], [b]) => a === b ? 0 : a < b ? -1 : 1);
    };
    const aliases = sorted(state.Elements).map(([alias, value]) => {
        const reference = value ?? nullReference();
        const element = [...elements].map(item => item instanceof NativeJsonDomObject ? item : null)
            .find(item => text(item?.get('id') ?? null) === reference.Id);
        return { alias, type: reference.StencilId, name: text(element?.get('properties')?.get('name') ?? null) };
    });
    const pendingFormula = state.PendingFormulaArtifacts ?? nullReference(), pendingExpression = state.PendingExpressionArtifacts ?? nullReference(), requiredExpressions = state.RequiredExpressionTargets ?? nullReference();
    const strings = { kind: 'array', element: string }, countType = { kind: 'int32' };
    const type = { kind: 'object', name: 'System.Object', members: [
            { name: 'Initialized', type: boolean }, { name: 'GraphRevision', type: { kind: 'int64' } },
            { name: 'Summary', type: { kind: 'object', name: 'System.Object', members: ['ElementCount', 'NodeCount', 'ConnectionCount', 'PendingFormulaCount', 'PendingExpressionCount', 'RequiredExpressionCount'].map(name => ({ name, type: countType })) } },
            { name: 'Elements', type: { kind: 'array', element: { kind: 'object', name: 'System.Object', members: ['alias', 'type', 'name'].map(name => ({ name, type: string })) } } },
            { name: 'SharedAliases', type: { kind: 'array', element: { kind: 'object', name: 'System.Object', members: ['alias', 'target'].map(name => ({ name, type: string })) } } },
            { name: 'CommonTypesCovered', type: boolean },
            ...['SelectedNodeTypes', 'RequiredNodeTypes', 'PendingFormulaArtifactRunIds', 'PendingExpressionArtifactRunIds', 'RequiredExpressionTargets'].map(name => ({ name, type: strings })),
        ] };
    return new NativeJsonElement(serializeNativeJson({ Initialized: state.Initialized, GraphRevision: version,
        Summary: { ElementCount: elements.count, NodeCount: aliases.filter(item => item.type !== 'SequenceFlow').length,
            ConnectionCount: aliases.filter(item => item.type === 'SequenceFlow').length, PendingFormulaCount: pendingFormula.size,
            PendingExpressionCount: pendingExpression.size, RequiredExpressionCount: requiredExpressions.length }, Elements: aliases,
        SharedAliases: sorted(state.AliasTargets).map(([alias, target]) => ({ alias, target })), CommonTypesCovered: state.CommonTypesCovered,
        SelectedNodeTypes: state.SelectedNodeTypes, RequiredNodeTypes: required,
        PendingFormulaArtifactRunIds: [...pendingFormula.keys()].sort(), PendingExpressionArtifactRunIds: [...pendingExpression.keys()].sort(),
        RequiredExpressionTargets: [...requiredExpressions].sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1) }, type, 'context'));
}
