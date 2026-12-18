import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, readNativeAppAgentRequirements, writeNativeAppAgentRequirements, readNativeAppAgentState, writeNativeAppAgentState } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
export class NativeAppAgentState {
    AppliedChildArtifacts;
    constructor(values = {}) {
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary({ kind: 'string' }) : values.AppliedChildArtifacts;
    }
    get Definition() { return null; }
    WithDefinition(_definition) { throw new NativeChildRuntimeError('InvalidOperationException', 'AppAgent is an orchestrator and does not own a definition.'); }
}
export class NativeAppAgentRequirements {
    PlanRef;
    TreeHash;
    Context;
    constructor(values = {}) {
        this.PlanRef = values.PlanRef === undefined ? null : values.PlanRef;
        this.TreeHash = values.TreeHash === undefined ? null : values.TreeHash;
        this.Context = values.Context === undefined ? new NativeJsonDictionary({ kind: 'json-element' }) : values.Context;
    }
}
export function createNativeAppAgentRequirementsType(types) {
    return { name: 'AppAgentRequirements', is: (value) => value instanceof NativeAppAgentRequirements,
        serialize: value => writeNativeAppAgentRequirements(value, types), deserialize: json => { const value = readNativeAppAgentRequirements(json, types); return value === null ? null : new NativeAppAgentRequirements(value); } };
}
export function createNativeAppAgentStateType(types) {
    return { name: 'AppAgentState', is: (value) => value instanceof NativeAppAgentState,
        serialize: value => writeNativeAppAgentState(value, types), deserialize: json => { const value = readNativeAppAgentState(json, types); return value === null ? null : new NativeAppAgentState(value); } };
}
/** Entire original AppAgentContext, over the single complete SDK; it owns no business definition/store. */
export class NativeAppAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'AppAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, createNativeAppAgentRequirementsType(Bindings.JsonTypes), createNativeAppAgentStateType(Bindings.JsonTypes), Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('AppAgent', (execution, requirements, state) => new NativeAppAgentContext(execution, requirements, state, bindings), NativeAppAgentState, { requirementsType: createNativeAppAgentRequirementsType(bindings.JsonTypes), stateType: createNativeAppAgentStateType(bindings.JsonTypes),
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: context => bindings.IsAppAgentStateContext(context),
            rootRequirementsFactory: () => new NativeAppAgentRequirements(), childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings.JsonTypes), artifactSource: NativeAgentArtifactSource.ModelResponse });
    }
    static CreateChildRequirements(creation, types) {
        const value = readNativeAppAgentRequirements(creation.Task.TaskInput, types);
        if (value === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Application execution input is missing.');
        return new NativeAppAgentRequirements(value);
    }
}
