// Complete WorkflowDesignerChatAgentContext.cs Context/State/Proposal; shared requirements have one Root owner.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, nativeContextScopeChainJsonType, nativeFormulaWorkflowFrameValue } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, createNativeContextFrame, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { NativeWorkflowDesignerChatRequirements } from './native-designer-chat-context.js';
import { NativeWorkflowAgentContext, NativeWorkflowAgentState } from './native-workflow-context.js';
export class NativeDesignerWorkflowProposal {
    State;
    OriginalFlow;
    DraftVersion;
    constructor(State, OriginalFlow, DraftVersion) {
        this.State = State;
        this.OriginalFlow = OriginalFlow;
        this.DraftVersion = DraftVersion;
    }
    With(patch) { return new NativeDesignerWorkflowProposal(patch.State === undefined ? this.State : patch.State, patch.OriginalFlow === undefined ? this.OriginalFlow : patch.OriginalFlow, patch.DraftVersion === undefined ? this.DraftVersion : patch.DraftVersion); }
}
export class NativeWorkflowDesignerChatState {
    ProposalWorkflow;
    Definition;
    Workflow;
    AppliedChildArtifacts;
    constructor(values = {}) {
        this.ProposalWorkflow = values.ProposalWorkflow === undefined ? null : values.ProposalWorkflow;
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.Workflow = values.Workflow === undefined ? null : values.Workflow;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary({ kind: 'string' }) : values.AppliedChildArtifacts;
    }
    With(patch) { return new NativeWorkflowDesignerChatState({ ...this, ...patch }); }
    WithDefinition(definition) { return this.With({ Definition: definition.clone() }); }
}
const requirementsType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowDesignerChatRequirements', members: [
        ...['Context', 'ChatContext'].map(name => ({ name, type: { kind: 'dictionary', value: { kind: 'json-element' }, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' }, defaultValue: new NativeJsonDictionary({ kind: 'json-element' }) })),
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } },
    ] };
export const nativeWorkflowDesignerChatRequirementsType = {
    name: 'WorkflowDesignerChatRequirements', is: (value) => value instanceof NativeWorkflowDesignerChatRequirements, scopedRequirements: value => value,
    serialize: value => serializeNativeJson(value, requirementsType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, requirementsType, 'context');
        return value === null ? null : new NativeWorkflowDesignerChatRequirements(value.Context, value.ChatContext, value.ContextScope);
    },
};
export function createNativeWorkflowDesignerChatStateType(bindings) {
    return { name: 'WorkflowDesignerChatState', is: (value) => value instanceof NativeWorkflowDesignerChatState,
        serialize: value => bindings.SerializeContextState(value), deserialize: json => bindings.DeserializeContextState(json) };
}
export class NativeWorkflowDesignerChatAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'WorkflowDesignerChatAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowDesignerChatRequirementsType, createNativeWorkflowDesignerChatStateType(Bindings), Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    get RunContext() { return this.Requirements.Context; }
    get ChatContext() { return this.Requirements.ChatContext; }
    get CurrentScope() {
        const workflow = this.State.Workflow;
        return workflow === null ? this.Requirements.ContextScope : replaceOrAppendNativeContextFrame(this.Requirements.ContextScope, createNativeContextFrame(NativeWorkflowAgentContext.FrameKind, workflow.Key, nativeFormulaWorkflowFrameValue(workflow)));
    }
    BuildModelInstructions(snapshot) {
        return this.BuildModelInstructionsFor(snapshot, new NativeWorkflowDesignerChatRequirements(this.Requirements.Context, this.Requirements.ChatContext, this.CurrentScope));
    }
    static CreateRegistration(bindings) {
        return new NativeAgentContextRegistrationRuntime('WorkflowDesignerChatAgent', (execution, requirements, state) => new NativeWorkflowDesignerChatAgentContext(execution, requirements, state, bindings), () => new NativeWorkflowDesignerChatState(), { requirementsType: nativeWorkflowDesignerChatRequirementsType, stateType: createNativeWorkflowDesignerChatStateType(bindings),
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: (value) => value instanceof NativeWorkflowDesignerChatAgentContext,
            rootRequirementsFactory: () => new NativeWorkflowDesignerChatRequirements() });
    }
}
