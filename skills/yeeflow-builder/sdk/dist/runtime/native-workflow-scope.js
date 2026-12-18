import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeFormulaWorkflowFrameValue, readNativeFormulaWorkflowFrame } from '../core/index.js';
import { createNativeContextFrame, appendNativeContextFrame, emptyNativeContextScope } from './native-context-scope.js';
import { NativeChildRuntimeError, nativeExecutionStateError } from './native-child-errors.js';
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function sequence(values) {
    if (values === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return values;
}
function nodeName(properties) {
    if (properties.valueKind !== 'Object')
        return null;
    for (const name of ['displayname', 'name']) {
        const value = properties.tryGetProperty(name);
        if (value?.valueKind === 'String') {
            const content = value.getString();
            if (content !== null && !isBuilderWhitespace(content))
                return content;
        }
    }
    return null;
}
function endpoint(shape, name) {
    const value = shape.tryGetProperty(name);
    if (value?.valueKind !== 'Object')
        return null;
    for (const key of ['id', 'resourceid', 'resourceId']) {
        const field = value.tryGetProperty(key);
        if (field?.valueKind === 'String' && !isBuilderWhitespace(field.getString() ?? ''))
            return field.getString();
    }
    return null;
}
/** Original AIWorkflowNodeContext.WithConnectionEndpoints; non-SequenceFlow retains its original record. */
export function withNativeWorkflowConnectionEndpoints(node, shape) {
    if (node === null)
        nullReference();
    return node.Type === 'SequenceFlow' ? { ...node, SourceNodeId: endpoint(shape, 'source'), TargetNodeId: endpoint(shape, 'target') } : node;
}
export function createNativeWorkflowScopeProducer(ports) {
    const fromDefinition = (definition) => {
        if (definition === null || definition.DefinitionJson === null)
            nullReference();
        const body = definition.DefinitionJson, variables = body.Variables;
        const pages = sequence(body.PageUrls).map(value => {
            const page = ports.FormDefinitionType.deserialize(value.getRawText());
            if (page === null)
                throw new NativeChildRuntimeError('JsonException', 'Workflow Form definition is empty.');
            return { Id: page.Id, Type: page.Type, Name: page.Name, Title: page.Title, PageType: page.PageType };
        });
        const nodes = sequence(body.Nodes).map(shape => {
            const node = ports.NodeDefinitionType.deserialize(shape.getRawText());
            if (node === null)
                throw new NativeChildRuntimeError('JsonException', 'Workflow node definition is empty.');
            if (node.Stencil === null)
                nullReference();
            const id = node.Id, type = node.Stencil.Id, name = nodeName(node.Properties);
            return withNativeWorkflowConnectionEndpoints({ Id: id, Type: type, Name: name, SourceNodeId: null, TargetNodeId: null }, shape);
        });
        const value = { Key: definition.Key, Name: definition.Name, Description: definition.Description,
            WorkflowType: definition.WorkflowType, Variables: variables, Id: definition.Id, Pages: pages, Nodes: nodes };
        return createNativeContextFrame('workflow', definition.Key, nativeFormulaWorkflowFrameValue(value));
    };
    const root = (requirements) => {
        if (requirements === null || requirements.Workflow === null)
            nullReference();
        const workflow = requirements.Workflow;
        const value = { Key: workflow.Key, Name: workflow.Name, Description: workflow.Description,
            WorkflowType: workflow.WorkflowType, Variables: requirements.Variables, Id: workflow.Id, Pages: [], Nodes: [] };
        return appendNativeContextFrame(emptyNativeContextScope, createNativeContextFrame('workflow', workflow.Key, nativeFormulaWorkflowFrameValue(value)));
    };
    return {
        CreateWorkflowFrame: fromDefinition,
        CreateRootWorkflowScope: root,
        InheritWorkflowScope(creation) {
            const parent = creation.ParentContext;
            if (ports.DesignerContextType.is(parent))
                return ports.GetDesignerCurrentScope(parent);
            const requirements = ports.ScopedRequirements(parent.RequirementsObject);
            let scope = requirements === null ? emptyNativeContextScope : requirements.ContextScope;
            if (ports.WorkflowContextType.is(parent)) {
                const definition = ports.GetWorkflowDefinition(parent) ?? nativeExecutionStateError('Workflow definition must be initialized by workflow_initialize before a child Agent is delegated.');
                const frame = fromDefinition(definition);
                if (scope === null)
                    nullReference();
                const current = sequence(scope.Frames), index = current.findIndex(item => item === null ? nullReference() : item.Kind === 'workflow');
                if (index < 0)
                    scope = appendNativeContextFrame(scope, frame);
                else {
                    const frames = [...current];
                    frames[index] = frame;
                    scope = { ...scope, Frames: frames };
                }
            }
            else {
                if (scope === null)
                    throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'scope')", null, 'scope');
                const frame = sequence(scope.Frames).find(item => item === null ? nullReference() : item.Kind === 'workflow');
                if (frame === undefined || readNativeFormulaWorkflowFrame(frame) === null)
                    nativeExecutionStateError('Workflow Context Scope must contain a typed workflow Frame.');
            }
            return scope;
        },
    };
}
