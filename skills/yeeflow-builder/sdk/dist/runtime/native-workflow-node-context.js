import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { deserializeNativeJson, serializeNativeJson, nativeContextScopeChainJsonType, nativeWorkflowNodeStateJsonType, NativeJsonDictionary, nativeWorkflowNodeConsumedVariableJsonType, nativeWorkflowNodeReferencesJsonType, initializeNativeWorkflowNodeState, buildNativeWorkflowNodeReferences, resolveNativeWorkflowDelegatedIntent, resolveNativeWorkflowNodeRequest, resolveNativeWorkflowNodeConsumedVariables, requireNativeWorkflowNodeRequest, buildNativeWorkflowNodeModelState } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrame, appendNativeContextFrames, createNativeContextFrame, nativeContextFrameData } from './native-context-scope.js';
import { NativeWorkflowAgentContext, createNativeWorkflowAgentScopeProducer, createNativeRootWorkflowScope } from './native-workflow-context.js';
import { projectNativeWorkflowNodeMessages, selectNativeWorkflowNodeToolNames } from './native-workflow-node-projection.js';
import { NativeChildRuntimeError, nativeChildNotNull } from './native-child-errors.js';
const requirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowNodeAgentRequirements', constructorParameters: true, members: [
        { name: 'Request', type: { kind: 'string' } }, { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
        { name: 'IsDesignerDraft', type: { kind: 'boolean' }, constructorParameter: false },
        { name: 'RequiredNodeTypes', type: { kind: 'array', element: { kind: 'string' } }, defaultValue: [], constructorParameter: false },
        { name: 'ConsumedVariables', type: { kind: 'array', element: nativeWorkflowNodeConsumedVariableJsonType }, defaultValue: [], constructorParameter: false },
    ] };
export class NativeWorkflowNodeAgentRequirements {
    Request;
    ContextScope;
    IsDesignerDraft;
    RequiredNodeTypes;
    ConsumedVariables;
    constructor(Request, ContextScope = emptyNativeContextScope, IsDesignerDraft = false, RequiredNodeTypes = [], ConsumedVariables = []) {
        this.Request = Request;
        this.ContextScope = ContextScope;
        this.IsDesignerDraft = IsDesignerDraft;
        this.RequiredNodeTypes = RequiredNodeTypes;
        this.ConsumedVariables = ConsumedVariables;
    }
}
export const nativeWorkflowNodeAgentRequirementsType = {
    name: 'WorkflowNodeAgentRequirements', is: (value) => value instanceof NativeWorkflowNodeAgentRequirements,
    scopedRequirements: value => value,
    serialize: value => serializeNativeJson(value, requirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, requirementsJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodeAgentRequirements(value.Request, value.ContextScope, value.IsDesignerDraft, value.RequiredNodeTypes, value.ConsumedVariables);
    },
};
/** The full 21-member owning record. WithDefinition retains the original JsonElement rather than cloning it. */
export class NativeWorkflowNodeAgentState {
    constructor(values = {}) {
        const fields = values, target = this;
        for (const member of nativeWorkflowNodeStateJsonType.members) {
            const kind = member.type;
            target[member.name] = fields[member.name] !== undefined ? fields[member.name]
                : kind.kind === 'dictionary' ? new NativeJsonDictionary(kind.value) : kind.kind === 'array' ? [] : kind.kind === 'boolean' ? false : null;
        }
    }
    With(patch) { return new NativeWorkflowNodeAgentState({ ...this, ...patch }); }
    WithDefinition(definition) { return this.With({ Definition: definition }); }
}
export const nativeWorkflowNodeAgentStateType = {
    name: 'WorkflowNodeAgentState', is: (value) => value instanceof NativeWorkflowNodeAgentState,
    serialize: value => serializeNativeJson(value, nativeWorkflowNodeStateJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowNodeStateJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodeAgentState(value);
    },
};
export class NativeWorkflowNodeAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.node';
    static ReferencesFrameKind = 'workflow.node.references';
    static ExpressionOwnerFrameKind = 'workflow.node.expression-owner';
    AgentType = 'WorkflowNodeAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, initializeNativeWorkflowNodeState(state, Bindings.JsonDomHashContext, Bindings.InvariantTextContext, patch => state.With(patch)), nativeWorkflowNodeAgentRequirementsType, nativeWorkflowNodeAgentStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    get ModelStateObject() {
        return buildNativeWorkflowNodeModelState(this.State, this.Requirements.RequiredNodeTypes, this.Version, this.Bindings.JsonDomHashContext);
    }
    BuildModelInstructions(snapshot) {
        let inherited = super.BuildModelInstructions(snapshot);
        if (this.Requirements.IsDesignerDraft)
            inherited += '\nDesigner draft: preserve unrequested configuration. Missing business configuration may remain incomplete; do not fill it merely to make the workflow executable. Draft validation success does not imply execution readiness.';
        const graph = 'Workflow node graph model state (compact trusted index; use graph read tools for details):\n'
            + this.ModelStateObject.getRawText();
        return isBuilderWhitespace(inherited) ? graph : inherited + '\n\n' + graph;
    }
    ProjectModelMessages(messages, operations) {
        return projectNativeWorkflowNodeMessages(messages, this.State, operations);
    }
    ProjectModelTools(messages, tools, operations) {
        const selected = selectNativeWorkflowNodeToolNames(this.State, messages, operations);
        nativeChildNotNull(tools, 'source');
        return tools.filter(tool => selected.has(operations.ToolName(tool)));
    }
    static CreateReferencesFrame(state, bindings) {
        return createNativeContextFrame(this.ReferencesFrameKind, null, { value: buildNativeWorkflowNodeReferences(state, bindings.JsonDomHashContext), type: nativeWorkflowNodeReferencesJsonType });
    }
    static CreateChildRequirements(creation, bindings) {
        const intent = resolveNativeWorkflowDelegatedIntent(creation), request = resolveNativeWorkflowNodeRequest(intent);
        const scope = createNativeWorkflowAgentScopeProducer(bindings.Workflow).InheritWorkflowScope(creation);
        const scoped = appendNativeContextFrames(scope, creation.AdditionalContextFrames);
        const consumed = resolveNativeWorkflowNodeConsumedVariables(intent);
        const parent = creation.ParentContext;
        return new NativeWorkflowNodeAgentRequirements(request, appendNativeContextFrame(scoped, createNativeContextFrame(this.FrameKind, creation.TargetObjectKey)), bindings.Workflow.DesignerContextType.is(parent) || parent instanceof NativeWorkflowAgentContext && parent.Requirements.IsDesignerDraft, [], consumed);
    }
    static CreateRootRequirements(workflow, request, bindings) {
        const text = request instanceof NativeJsonElement ? resolveNativeWorkflowNodeRequest(request) : requireNativeWorkflowNodeRequest(request);
        const scope = createNativeRootWorkflowScope(workflow, bindings.Workflow);
        const consumed = request instanceof NativeJsonElement ? resolveNativeWorkflowNodeConsumedVariables(request) : [];
        return new NativeWorkflowNodeAgentRequirements(text, appendNativeContextFrame(scope, createNativeContextFrame(this.FrameKind, null)), false, [], consumed);
    }
    static CreateRegistration(bindings) {
        return new NativeAgentContextRegistrationRuntime('WorkflowNodeAgent', (execution, requirements, state) => new NativeWorkflowNodeAgentContext(execution, requirements, state, bindings), () => new NativeWorkflowNodeAgentState(), { requirementsType: nativeWorkflowNodeAgentRequirementsType, stateType: nativeWorkflowNodeAgentStateType,
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            stateContextIs: (value) => value instanceof NativeWorkflowNodeAgentContext,
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), artifactSource: NativeAgentArtifactSource.ContextStateDefinition });
    }
}
/** Full AIWorkflowNodeReferencesContext.GetRequired, using the unique Context Frame data codec. */
export function requireNativeWorkflowNodeReferences(scope) {
    nativeChildNotNull(scope, 'scope');
    nativeChildNotNull(scope.Frames, 'source');
    let frame;
    for (let index = scope.Frames.length - 1; index >= 0; index--) {
        const item = scope.Frames[index];
        if (item === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (item.Kind === NativeWorkflowNodeAgentContext.ReferencesFrameKind) {
            frame = item;
            break;
        }
    }
    const value = frame === undefined ? null : nativeContextFrameData(frame, nativeWorkflowNodeReferencesJsonType);
    if (value === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow node references Context Frame is required.');
    return value;
}
