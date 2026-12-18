import { NativeJsonElement as Element } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanAgentRequirements, NativeDesignPlanAgentTypes as AgentTypes, NativeDesignPlanBaselineContextCore, NativeAppKnowledgeDefaults, nativeDesignPlanJsonPolicy, nativeListObject as n, anyNativeListSequence as any } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames } from './native-context-scope.js';
import { NativeAkAgentPlanModelProjection } from './native-ak-agent-plan-model-projection.js';
/** Complete original DesignPlanAgentState, preserving actual selection identity and cloned Element state. */
export class NativeDesignPlanAgentState {
    Definition;
    ConnectionSelection;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.ConnectionSelection = values.ConnectionSelection === undefined ? null : values.ConnectionSelection;
    }
    WithDefinition(definition) {
        return new NativeDesignPlanAgentState({ Definition: n(definition).clone(), ConnectionSelection: this.ConnectionSelection });
    }
}
export function createNativeDesignPlanAgentStateJsonType(selectionType) {
    return { kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.DesignPlanAgentState', members: [
            { name: 'Definition', type: { kind: 'json-element', nullable: true } }, { name: 'ConnectionSelection', type: selectionType },
        ] };
}
/** Entire original DesignPlanAgentContext; complete Instructions/registration/model projection over the sole Context base. */
export class NativeDesignPlanAgentContext extends NativeAgentContextRuntime {
    AgentType;
    Bindings;
    constructor(AgentType, execution, requirements, state, Bindings) {
        super(execution, requirements, state, Bindings.RequirementsType, Bindings.StateType, Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.AgentType = AgentType;
        this.Bindings = Bindings;
    }
    ProjectModelMessages(messages) {
        return this.AgentType === AgentTypes.AkAgent ? this.Bindings.Projection.Project(messages, this.Requirements) : messages;
    }
    BuildModelInstructions(snapshot) {
        let inherited = super.BuildModelInstructions(snapshot);
        inherited += '\n\nRequirement provenance: user-stated and answered requirements must reference at least one supplied fixed source ID. '
            + 'Planner recommendations must use status assumption and may use sourceRefs=[]; any source IDs supplied must exist. '
            + 'Use an array, not null. Assigned child requirements remain fixed. Child planners submit requirements: [] so Engine reuses their assigned records.';
        if (any(n(this.Requirements.ContextScope).Frames, frame => n(frame).Kind === NativeDesignPlanBaselineContextCore.FrameKind))
            inherited += '\n\nUse read_resource_baseline for the assigned immutable business baseline. Read the affected objects and dependencies before planning changes. Never infer missing details from truncated results or replace this baseline with live host queries.';
        if (this.Requirements.IsRevision)
            inherited += '\n\nPlan revision protocol: When instructions.previousPlan is present, read its complete nodes, '
                + 'structured requirements and resource contracts before applying instructions.changeRequest. '
                + 'Preserve all existing requirements and design decisions unless the user explicitly changes or removes them. '
                + 'Keep stable business keys for unchanged resources and workflows. Apply only changes relevant to your assigned node; '
                + 'the current assigned requirements and dependency contracts govern this revision. '
                + 'Previous requirements are historical context, not the current child submission contract. '
                + 'Return the complete revised design, including unchanged sections and required child declarations, not a diff or summary. '
                + 'Previous revision/node IDs are read-only references; write only the supplied current revision/node IDs. '
                + 'Check the entire design for omissions and unfinished sections before complete_design_plan.';
        const b = this.Bindings, p = b.Primitives;
        if (this.AgentType === AgentTypes.App) {
            const path = 'schemas/app/app-info/schema.json';
            const source = b.Query.SingleOrDefault(n(snapshot).Resources, resource => n(resource).RelativePath === path)
                ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Application planning resource is unavailable in the execution snapshot: ' + path); })();
            const changes = 'Authoritative application settings update input (execution snapshot):\n'
                + p.Serialize({ section: 'app-info', schema: b.AppSettingsSchema.ChangesSchema('app-info', source.Content) }, p.AppSettingsInstructionType, nativeDesignPlanJsonPolicy);
            return inherited + '\n\n' + changes;
        }
        if (this.AgentType === AgentTypes.Knowledge) {
            const defaults = 'Authoritative knowledge icon fallback (execution snapshot):\n'
                + p.Serialize({ source: NativeAppKnowledgeDefaults.IconSource, fallbackIconUrl: b.KnowledgeDefaults.ReadIconUrl(snapshot) }, p.KnowledgeDefaultsInstructionType, 'context');
            return inherited.length === 0 ? defaults : inherited + '\n\n' + defaults;
        }
        if (this.AgentType !== AgentTypes.ScheduledWorkflow)
            return inherited;
        const requiredResource = (path) => b.Query.SingleOrDefault(n(snapshot).Resources, resource => n(resource).RelativePath === path)
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', `Scheduled planning resource '${path}' is unavailable in the execution snapshot.`); })();
        const scheduleSchema = new Element(requiredResource('schemas/workflow/scheduled-settings/schema.json').Content);
        const timezones = new Element(requiredResource('timezone/timezone.json').Content);
        if (scheduleSchema.valueKind !== 'Object' || timezones.valueKind !== 'Array')
            throw new NativeChildRuntimeError('InvalidDataException', 'Scheduled planning requires a schedule schema object and timezone array.');
        const resources = 'Authoritative Scheduled Workflow planning resources (execution snapshot):\n'
            + p.Serialize({ scheduleSchema, timezones }, p.ScheduledResourcesInstructionType, nativeDesignPlanJsonPolicy);
        return inherited.length === 0 ? resources : inherited + '\n\n' + resources;
    }
    static ReadRequirements(input, bindings) {
        return bindings.Primitives.Deserialize(input ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Plan Agent input is missing.'); })(), bindings.RequirementsType, nativeDesignPlanJsonPolicy)
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Plan Agent input is missing.'); })();
    }
    static CreateRegistration(agentType, bindings) {
        return NativeAgentContextRegistrationRuntime.Create(agentType, (execution, requirements, state) => new NativeDesignPlanAgentContext(agentType, execution, requirements, state, bindings), NativeDesignPlanAgentState, {
            requirementsType: bindings.RequirementsType, stateType: bindings.StateType, getRuntimeTypeName: value => bindings.Primitives.GetRuntimeTypeName(value),
            stateContextIs: context => context instanceof NativeDesignPlanAgentContext,
            rootRequirementsFactory: task => this.ReadRequirements(n(task).TaskInput, bindings),
            childRequirementsFactory: creation => {
                const requirements = this.ReadRequirements(n(n(creation).Task).TaskInput, bindings);
                const scope = appendNativeContextFrames(this.ReadRequirements(n(creation.Task).TaskInput, bindings).ContextScope, creation.AdditionalContextFrames);
                return new NativeDesignPlanAgentRequirements(requirements.RevisionId, requirements.NodeId, requirements.Instructions, requirements.IsRevision, scope);
            },
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
}
