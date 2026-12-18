import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime } from './native-context-scope.js';
import { NativeFilterPlanningState, createNativeFilterPlanningRequirements, buildNativeFilterPlanningModelInstructions } from './native-filter-planning-tools.js';
/** Original FilterPlanningAgentContext over the one shared generic/non-generic SDK context implementation. */
export class NativeFilterPlanningAgentContext extends NativeAgentContextRuntime {
    static TypeName = 'FilterPlanningAgent';
    AgentType = NativeFilterPlanningAgentContext.TypeName;
    constructor(execution, requirements, state, requirementsType, stateType, hashContext, instructionSerializer) {
        super(execution, requirements, state, requirementsType, stateType, hashContext, instructionSerializer);
    }
    BuildModelInstructions(snapshot) {
        return buildNativeFilterPlanningModelInstructions(this, snapshot, () => super.BuildModelInstructions(snapshot));
    }
}
/** Original typed CreateRegistration: default State constructor, child-only requirements and ContextStateDefinition artifact. */
export function createNativeFilterPlanningContextRegistration(host) {
    return NativeAgentContextRegistrationRuntime.Create(NativeFilterPlanningAgentContext.TypeName, (execution, requirements, state) => new NativeFilterPlanningAgentContext(execution, requirements, state, host.requirementsType, host.stateType, host.hashContext, host.instructionSerializer), NativeFilterPlanningState, {
        requirementsType: host.requirementsType, stateType: host.stateType, getRuntimeTypeName: value => host.GetRuntimeTypeName(value),
        childRequirementsFactory: creation => createNativeFilterPlanningRequirements(creation, host),
        stateContextIs: context => context instanceof NativeFilterPlanningAgentContext,
        artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
    });
}
