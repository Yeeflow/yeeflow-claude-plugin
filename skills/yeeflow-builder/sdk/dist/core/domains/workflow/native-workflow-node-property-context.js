// Complete WorkflowNodePropertyAgentContext record metadata and private request/identity readers.
import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { nativeContextScopeChainJsonType } from '../../native-context-json.js';
import { nativeWorkflowVariablesJsonType } from './formula-native-context.js';
import { nativeWorkflowNodeReferenceJsonType } from './native-workflow-node-context.js';
const string = { kind: 'string' };
export const nativeWorkflowNodePropertyRequirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowNodePropertyAgentRequirements', constructorParameters: true, members: [
        { name: 'Request', type: string }, { name: 'TargetNodeId', type: string },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
    ] };
export const nativeWorkflowNodePropertyStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowNodePropertyAgentState', members: [
        { name: 'Definition', type: { kind: 'json-element', nullable: true } },
        ...['PendingExpressions', 'AppliedExpressions'].map(name => ({ name, type: { kind: 'dictionary', value: string, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' }, defaultValue: new NativeJsonDictionary(string) })),
    ] };
export const nativeWorkflowNodePropertyTrustedInputsJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'TargetNodeId', type: string }, { name: 'InitialNode', type: { kind: 'json-element' } },
        { name: 'WorkflowVariables', type: nativeWorkflowVariablesJsonType },
        { name: 'ContextNodes', type: { kind: 'array', element: nativeWorkflowNodeReferenceJsonType, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'AppliedExpressionPaths', type: { kind: 'array', element: string, collection: 'System.Collections.Generic.IEnumerable`1' } },
    ] };
export function readNativeWorkflowPropertyNodeId(node) {
    for (const name of ['resourceid', 'resourceId', 'id']) {
        const id = node.tryGetProperty(name);
        if (id?.valueKind === 'String')
            return id.getString();
    }
    return null;
}
export function readNativeWorkflowPropertyNodeName(node) {
    const properties = node.tryGetProperty('properties'), name = properties?.valueKind === 'Object' ? properties.tryGetProperty('name') : undefined;
    return name?.valueKind === 'String' ? name.getString() : null;
}
export function resolveNativeWorkflowNodePropertyRequest(taskInput) {
    if (isBuilderWhitespace(taskInput ?? ''))
        throw new NativeChildRuntimeError('ArgumentException', "Workflow node property request is required. (Parameter 'taskInput')", null, 'taskInput');
    try {
        const document = new NativeJsonDocument(taskInput);
        try {
            const node = document.rootElement, request = node.valueKind === 'Object' ? node.tryGetProperty('request') : undefined;
            if (request?.valueKind === 'String' && !isBuilderWhitespace(request.getString() ?? ''))
                return trimBuilderWhitespace(request.getString());
        }
        finally {
            document.dispose();
        }
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
    }
    return trimBuilderWhitespace(taskInput);
}
