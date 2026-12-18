import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeAgentContextRegistrationRuntime, NativeAgentContextRuntime } from './native-context-scope.js';
class StyleRequirements {
}
class StyleState {
    get Definition() { return null; }
    WithDefinition() {
        throw new NativeChildRuntimeError('InvalidOperationException', 'The Style Agent only proposes control changes.');
    }
}
const requirementsType = {
    name: 'EmptyAIAgentRequirements',
    is: (value) => value instanceof StyleRequirements,
    serialize: () => '{}',
    deserialize: json => JSON.parse(json) === null ? null : new StyleRequirements(),
};
const stateType = {
    name: 'ControlStyleAgentState',
    is: (value) => value instanceof StyleState,
    serialize: () => '{}',
    deserialize: json => JSON.parse(json) === null ? null : new StyleState(),
};
export class NativeControlStyleAgentContext extends NativeAgentContextRuntime {
    AgentType = 'ControlStyleAgent';
    constructor(execution, requirements, state, hashContext) {
        super(execution, requirements, state, requirementsType, stateType, hashContext);
    }
    static CreateRegistration(hashContext, getRuntimeTypeName) {
        return NativeAgentContextRegistrationRuntime.Create('ControlStyleAgent', (execution, requirements, state) => new NativeControlStyleAgentContext(execution, requirements, state, hashContext), StyleState, { requirementsType, stateType, getRuntimeTypeName,
            childRequirementsFactory: () => new StyleRequirements(),
            stateContextIs: context => context instanceof NativeControlStyleAgentContext });
    }
}
