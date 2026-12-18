import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChatAgentRequirements, NativeChatAgentState, nativeChatAgentRequirementsType, nativeChatAgentStateType } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
import { nativeChildArgument } from './native-child-errors.js';
/** Entire original Chat/ChatAgentContext; unrelated durable conversation state stays in its original shared runtime. */
export class NativeChatAgentContext extends NativeAgentContextRuntime {
    Bindings;
    agentType;
    constructor(agentType, execution, requirements, state, Bindings) {
        // Source's derived field initializer validates before its generic base constructor and preserves the original string.
        const originalAgentType = agentType === null || isBuilderWhitespace(agentType) ? nativeChildArgument('Agent type is required.', 'agentType') : agentType;
        super(execution, requirements, state, nativeChatAgentRequirementsType, nativeChatAgentStateType, Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.Bindings = Bindings;
        this.agentType = originalAgentType;
    }
    get AgentType() { return this.agentType; }
    static CreateRegistration(agentType, bindings) {
        return NativeAgentContextRegistrationRuntime.Create(agentType, (execution, requirements, state) => new NativeChatAgentContext(agentType, execution, requirements, state, bindings), NativeChatAgentState, {
            requirementsType: nativeChatAgentRequirementsType, stateType: nativeChatAgentStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            rootRequirementsFactory: _task => new NativeChatAgentRequirements(), stateContextIs: context => context instanceof NativeChatAgentContext,
            artifactSource: NativeAgentArtifactSource.ModelResponse,
        });
    }
}
