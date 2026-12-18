// Complete Source Property Context; actual CLR enumerable serialization remains an explicit narrow binding.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, nativeListObject as n, nativeListEnumerable, nativeWorkflowNodePropertyRequirementsJsonType, nativeWorkflowNodePropertyStateJsonType, nativeWorkflowNodePropertyTrustedInputsJsonType, readNativeWorkflowPropertyNodeId, readNativeWorkflowPropertyNodeName, resolveNativeWorkflowNodePropertyRequest, nativeWorkflowNodeReferencesJsonType, nativeWorkflowNodeExpressionOwnerJsonType } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrame, appendNativeContextFrames, createNativeContextFrame } from './native-context-scope.js';
import { createNativeWorkflowAgentScopeProducer } from './native-workflow-context.js';
import { NativeWorkflowNodeAgentContext, requireNativeWorkflowNodeReferences } from './native-workflow-node-context.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildArgument } from './native-child-errors.js';
export class NativeWorkflowNodePropertyAgentRequirements {
    Request;
    TargetNodeId;
    ContextScope;
    constructor(Request, TargetNodeId, ContextScope = emptyNativeContextScope) {
        this.Request = Request;
        this.TargetNodeId = TargetNodeId;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowNodePropertyAgentState {
    Definition;
    PendingExpressions;
    AppliedExpressions;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.PendingExpressions = values.PendingExpressions === undefined ? new NativeJsonDictionary({ kind: 'string' }) : values.PendingExpressions;
        this.AppliedExpressions = values.AppliedExpressions === undefined ? new NativeJsonDictionary({ kind: 'string' }) : values.AppliedExpressions;
    }
    With(patch) { return new NativeWorkflowNodePropertyAgentState({ ...this, ...patch }); }
    WithDefinition(definition) { return this.With({ Definition: definition.clone() }); }
}
export const nativeWorkflowNodePropertyRequirementsType = {
    name: 'WorkflowNodePropertyAgentRequirements', is: (value) => value instanceof NativeWorkflowNodePropertyAgentRequirements, scopedRequirements: value => value,
    serialize: value => serializeNativeJson(value, nativeWorkflowNodePropertyRequirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowNodePropertyRequirementsJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodePropertyAgentRequirements(value.Request, value.TargetNodeId, value.ContextScope);
    },
};
export const nativeWorkflowNodePropertyStateType = {
    name: 'WorkflowNodePropertyAgentState', is: (value) => value instanceof NativeWorkflowNodePropertyAgentState,
    serialize: value => serializeNativeJson(value, nativeWorkflowNodePropertyStateJsonType, 'context'),
    deserialize(json) { const value = deserializeNativeJson(json, nativeWorkflowNodePropertyStateJsonType, 'context'); return value === null ? null : new NativeWorkflowNodePropertyAgentState(value); },
};
export class NativeWorkflowNodePropertyAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'WorkflowNodePropertyAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowNodePropertyRequirementsType, nativeWorkflowNodePropertyStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    BuildModelInstructions(snapshot) {
        nativeChildNotNull(snapshot, 'resourceSnapshot');
        const node = this.State.Definition;
        if (node === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'WorkflowNodePropertyAgent requires its initial node definition.');
        const workflow = this.Bindings.Frames.GetRequiredWorkflowFrame(this.Requirements.ContextScope), references = requireNativeWorkflowNodeReferences(this.Requirements.ContextScope);
        const input = { TargetNodeId: this.Requirements.TargetNodeId, InitialNode: node, WorkflowVariables: workflow.Variables,
            ContextNodes: references.Nodes, AppliedExpressionPaths: this.Bindings.GetStringDictionaryKeys(n(this.State.AppliedExpressions)) };
        return 'Workflow node property edit trusted inputs (the user message is the edit request):\n' + this.Bindings.SerializeContextInputs(input, nativeWorkflowNodePropertyTrustedInputsJsonType);
    }
    static CreateChildRequirements(creation, bindings) {
        const node = creation.InitialDefinition;
        if (!(node instanceof NativeJsonElement) || node.valueKind !== 'Object')
            nativeChildArgument('WorkflowNodePropertyAgent requires one complete initial node definition.', 'creation');
        const targetId = creation.TargetObjectKey;
        if (targetId === null)
            nativeChildArgument('WorkflowNodePropertyAgent requires a target node ID.', 'creation');
        const actualId = readNativeWorkflowPropertyNodeId(node);
        if (actualId === null)
            nativeChildArgument('The initial workflow node has no identity.', 'creation');
        if (actualId !== targetId)
            nativeChildArgument('The initial workflow node identity does not match the target node ID.', 'creation');
        let scope = appendNativeContextFrames(createNativeWorkflowAgentScopeProducer(bindings.Workflow).InheritWorkflowScope(creation), creation.AdditionalContextFrames);
        const workflow = bindings.Frames.GetRequiredWorkflowFrame(scope);
        let target;
        for (const item of nativeListEnumerable(workflow.Nodes))
            if (n(item).Id === targetId) {
                target = n(item);
                break;
            }
        const nodeType = node.getProperty('stencil').getProperty('id').getString();
        if (nodeType === null)
            nativeChildArgument('The initial workflow node has no stencil type.', 'creation');
        const nodeName = readNativeWorkflowPropertyNodeName(node) ?? target?.Name ?? targetId;
        const references = { Nodes: Array.from((function* () {
                for (const item of nativeListEnumerable(workflow.Nodes))
                    if (n(item).Id !== targetId)
                        yield { Id: item.Id, Name: item.Name ?? item.Id, Type: item.Type };
            })()) };
        scope = appendNativeContextFrame(scope, createNativeContextFrame(NativeWorkflowNodeAgentContext.ReferencesFrameKind, targetId, { value: references, type: nativeWorkflowNodeReferencesJsonType }));
        scope = appendNativeContextFrame(scope, createNativeContextFrame(NativeWorkflowNodeAgentContext.ExpressionOwnerFrameKind, targetId, { value: { Alias: nodeName, Id: targetId, Type: nodeType, Path: 'properties' }, type: nativeWorkflowNodeExpressionOwnerJsonType }));
        return new NativeWorkflowNodePropertyAgentRequirements(resolveNativeWorkflowNodePropertyRequest(n(creation.Task).TaskInput), targetId, scope);
    }
    static CreateRegistration(bindings) {
        return new NativeAgentContextRegistrationRuntime('WorkflowNodePropertyAgent', (execution, requirements, state) => new NativeWorkflowNodePropertyAgentContext(execution, requirements, state, bindings), () => new NativeWorkflowNodePropertyAgentState(), { requirementsType: nativeWorkflowNodePropertyRequirementsType, stateType: nativeWorkflowNodePropertyStateType,
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: (value) => value instanceof NativeWorkflowNodePropertyAgentContext,
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings) });
    }
}
