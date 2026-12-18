import { NativeJsonDictionary } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAgentContextRuntime, emptyNativeContextScope, appendNativeContextFrames } from './native-context-scope.js';
import { NativeDesignerChatScopeSupport, nativeDesignerDefaultMaxInputBytes } from './native-designer-chat-scope.js';
import { nativeChildArgument } from './native-child-errors.js';
import { NativeWorkflowDesignerScope } from './native-designer-workflow-scope.js';
/** Complete generic requirements: defaults preserve the one shared Empty scope and distinct original dictionaries. */
export class NativeDesignerChatRequirements {
    Scope;
    Context;
    ChatContext;
    ContextScope;
    constructor(Scope, Context = new NativeJsonDictionary({ kind: 'json-element' }), ChatContext = new NativeJsonDictionary({ kind: 'json-element' }), ContextScope = emptyNativeContextScope) {
        this.Scope = Scope;
        this.Context = Context;
        this.ChatContext = ChatContext;
        this.ContextScope = ContextScope;
    }
}
export class NativeDesignerChatState {
    CommittedSummary;
    constructor(CommittedSummary = null) {
        this.CommittedSummary = CommittedSummary;
    }
    get Definition() { return null; }
    WithDefinition(_definition) { throw new NativeChildRuntimeError('InvalidOperationException', 'A Designer root cannot accept a business definition as a committed draft.'); }
}
/** Complete original WorkflowDesignerChatRequirements DTO, shared when its separate Workflow scope reader is migrated. */
export class NativeWorkflowDesignerChatRequirements {
    Context;
    ChatContext;
    ContextScope;
    constructor(Context = new NativeJsonDictionary({ kind: 'json-element' }), ChatContext = new NativeJsonDictionary({ kind: 'json-element' }), ContextScope = emptyNativeContextScope) {
        this.Context = Context;
        this.ChatContext = ChatContext;
        this.ContextScope = ContextScope;
    }
}
/** Original nominal Context constructor and both transport views; AgentType stays abstract for the domain override. */
export class NativeDomainDesignerChatContext extends NativeAgentContextRuntime {
    constructor(execution, requirements, state, bindings) {
        super(execution, requirements, state, bindings.RequirementsType, bindings.StateType, bindings.JsonDomHashContext, bindings.InstructionSerializer);
    }
    get RunContext() { return this.Requirements.Context; }
    get ChatContext() { return this.Requirements.ChatContext; }
}
/** Complete original generic Create; domain Scope types keep their actual CLR construction/Validate implementation. */
export function createNativeDesignerChatRequirements(context, chatContext, scopeType, primitives, maxInputBytes = nativeDesignerDefaultMaxInputBytes) {
    const scope = NativeDesignerChatScopeSupport.Read(context, scopeType, primitives, maxInputBytes);
    return new NativeDesignerChatRequirements(scope, context, chatContext, appendNativeContextFrames(emptyNativeContextScope, scope.Frames));
}
/** Complete original five-way dispatch; the Workflow branch executes its separate full scope/catalog implementation. */
export function createNativeDesignerChatRequirementsForAgent(agentType, context, chatContext, types, primitives, maxInputBytes = nativeDesignerDefaultMaxInputBytes) {
    switch (agentType) {
        case 'WorkflowDesignerChatAgent': return new NativeWorkflowDesignerChatRequirements(context, chatContext, NativeWorkflowDesignerScope.FromContext(context, primitives, maxInputBytes).ToContextScope());
        case 'ListFormDesignerChatAgent': return createNativeDesignerChatRequirements(context, chatContext, types.ListForm, primitives, maxInputBytes);
        case 'PublicFormDesignerChatAgent': return createNativeDesignerChatRequirements(context, chatContext, types.PublicForm, primitives, maxInputBytes);
        case 'DashboardDesignerChatAgent': return createNativeDesignerChatRequirements(context, chatContext, types.Dashboard, primitives, maxInputBytes);
        case 'DataReportDesignerChatAgent': return createNativeDesignerChatRequirements(context, chatContext, types.DataReport, primitives, maxInputBytes);
        default: return nativeChildArgument('Unsupported Designer Agent.', 'agentType');
    }
}
