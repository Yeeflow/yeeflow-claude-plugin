import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { serializeNativeJson, deserializeNativeJson, NativeJsonDomNode, NativeJsonDomObject, resolveNativeJsonSerializerPolicy, nativeContextFramesJsonType } from '../core/index.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildArgument, nativeChildConfigurationError, nativeExecutionStateError } from './native-child-errors.js';
export { emptyNativeContextScope } from '../contracts/native-context-scope.js';
export function createNativeContextFrame(kind, objectKey, data) {
    if (kind == null || isBuilderWhitespace(kind))
        nativeChildArgument('Context Frame kind is required.', 'kind');
    return { Kind: trimBuilderWhitespace(kind), ObjectKey: objectKey == null || isBuilderWhitespace(objectKey) ? null : trimBuilderWhitespace(objectKey), Data: data === undefined ? null : new NativeJsonElement(serializeNativeJson(data.value, data.type, 'context'), { maxDepth: 224 }) };
}
export const nativeContextFrameData = (frame, type) => frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), type, 'context');
export function appendNativeContextFrame(scope, frame) { nativeChildNotNull(frame, 'frame'); return { ...scope, Frames: [...scope.Frames, frame] }; }
export function appendNativeContextFrames(scope, frames) {
    nativeChildNotNull(frames, 'frames');
    for (const frame of frames) {
        nativeChildNotNull(frame, 'frame');
        scope = appendNativeContextFrame(scope, { ...frame, Data: frame.Data?.clone() ?? null });
    }
    return scope;
}
export function replaceOrAppendNativeContextFrame(scope, frame) {
    nativeChildNotNull(frame, 'frame');
    const clone = { ...frame, Data: frame.Data?.clone() ?? null };
    return { ...scope, Frames: [...scope.Frames.filter(existing => existing.Kind !== clone.Kind), clone] };
}
export const nativeContextExecution = (task) => ({ TenantId: task.TenantId, PlanId: task.PlanId, RunId: task.RunId, ParentRunId: task.ParentRunId, RunAsUserId: task.RunAsUserId });
/** Source AIAgentContextRegistry.CreateChild: identity check, lookup, Clone, argument envelope, then registered factory. */
export class NativeChildContextRegistryRuntime {
    #registrations = new Map();
    constructor(registrations) {
        nativeChildNotNull(registrations, 'registrations');
        for (const registration of registrations) {
            nativeChildNotNull(registration, 'registration');
            if (this.#registrations.has(registration.AgentType))
                nativeChildConfigurationError(`Agent Context registration '${registration.AgentType}' is duplicated.`);
            this.#registrations.set(registration.AgentType, registration);
        }
    }
    CreateChild(task, parentContext, planDetails = null, taskKey = null, targetKey = null, additionalContextFrames = null, initialDefinition = null) {
        nativeChildNotNull(task, 'task');
        nativeChildNotNull(parentContext, 'parentContext');
        if (task.ParentRunId !== parentContext.Execution.RunId)
            nativeExecutionStateError(`Child task '${task.RunId}' does not reference parent Context run '${parentContext.Execution.RunId}'.`);
        const registration = this.GetRegistration(task.AgentType);
        return registration.CreateChild({ Task: task, ParentContext: parentContext, PlanDetails: planDetails, TaskKey: taskKey, TargetObjectKey: targetKey, InitialDefinition: initialDefinition?.clone() ?? null, AdditionalContextFrames: additionalContextFrames === null ? [] : [...additionalContextFrames] }, nativeContextExecution(task));
    }
    GetRegistration(agentType) {
        nativeChildNotNull(agentType, 'key');
        return this.#registrations.get(agentType) ?? nativeChildConfigurationError(`AI Agent '${agentType}' does not have a registered Context type.`);
    }
}
/** Source generic registration's complete CreateChild branch. Factories retain their actual domain CLR type checks. */
export class NativeChildContextRegistrationRuntime {
    contextFactory;
    stateFactory;
    stateType;
    childRequirementsFactory;
    restoredChildRequirementsFactory;
    AgentType;
    constructor(agentType, contextFactory, stateFactory, stateType, childRequirementsFactory = null, restoredChildRequirementsFactory = null) {
        this.contextFactory = contextFactory;
        this.stateFactory = stateFactory;
        this.stateType = stateType;
        this.childRequirementsFactory = childRequirementsFactory;
        this.restoredChildRequirementsFactory = restoredChildRequirementsFactory;
        if (agentType == null || isBuilderWhitespace(agentType))
            nativeChildArgument('AgentType is required.', 'agentType');
        this.AgentType = agentType;
    }
    CreateChild(creation, execution) {
        if (this.childRequirementsFactory === null)
            nativeExecutionStateError(`Agent '${this.AgentType}' cannot be created as a child Agent.`);
        let state = this.stateFactory();
        if (creation.InitialDefinition !== null) {
            const definition = creation.InitialDefinition.clone(), updated = state.WithInitialDefinition ? state.WithInitialDefinition(definition) : state.WithDefinition(definition);
            if (!this.stateType.is(updated))
                nativeChildConfigurationError(`Agent State '${this.stateType.name}' returned an incompatible State type from WithDefinition.`);
            state = updated;
        }
        const requirements = this.restoredChildRequirementsFactory === null ? this.childRequirementsFactory(creation) : this.restoredChildRequirementsFactory(creation, state);
        return this.contextFactory(execution, requirements, state);
    }
}
/** Complete original Registry entry points. Built-in domain registrations are supplied independently; this is not a substitute for them. */
export class NativeAgentContextRegistryRuntime extends NativeChildContextRegistryRuntime {
    static CreateWithBuiltIns(additionalRegistrations, createBuiltIns) {
        nativeChildNotNull(additionalRegistrations, 'additionalRegistrations');
        const builtIns = createBuiltIns();
        // Enumerable.Concat enumerates built-ins before it starts the additional sequence.
        return new NativeAgentContextRegistryRuntime((function* () { yield* builtIns; yield* additionalRegistrations; })());
    }
    GetArtifactSource(agentType) { return this.GetRegistration(agentType).ArtifactSource; }
    Create(task, requirements, initialDefinition = null) {
        nativeChildNotNull(task, 'task');
        if (arguments.length === 1) {
            if (task.ParentRunId !== null)
                nativeExecutionStateError(`Child Agent Context for run '${task.RunId}' must be created with CreateChild and explicit requirements.`);
            return this.GetRegistration(task.AgentType).CreateRoot(task, nativeContextExecution(task));
        }
        nativeChildNotNull(requirements, 'requirements');
        return this.GetRegistration(task.AgentType).Create(task, nativeContextExecution(task), requirements, initialDefinition?.clone() ?? null);
    }
    Deserialize(task, record) {
        nativeChildNotNull(task, 'task');
        nativeChildNotNull(record, 'record');
        if (task.TenantId !== record.TenantId || task.RunId !== record.RunId || task.AgentType !== record.AgentType)
            nativeExecutionStateError(`Agent Context for run '${task.RunId}' does not match its task identity.`);
        const context = this.GetRegistration(task.AgentType).Deserialize(task, nativeContextExecution(task), record.RequirementsData, record.StateData);
        if (record.SchemaVersion !== context.SchemaVersion)
            nativeExecutionStateError(`Agent Context schema version '${record.SchemaVersion}' for run '${task.RunId}' is not supported.`);
        if (!(context instanceof NativeAgentContextBaseRuntime))
            nativeChildConfigurationError(`Agent Context registration '${task.AgentType}' returned an unsupported Context implementation.`);
        const mutable = context;
        mutable.Plan = record.PlanData === null || isBuilderWhitespace(record.PlanData) ? null : new NativeJsonElement(record.PlanData, { maxDepth: 64 }).clone();
        mutable.Version = record.Version;
        return mutable;
    }
    ProjectPlanState(context, plan) {
        nativeChildNotNull(context, 'context');
        return this.GetRegistration(context.AgentType).ProjectPlanState(context, plan);
    }
    static Serialize(context, serializer) {
        nativeChildNotNull(context, 'context');
        return { TenantId: context.Execution.TenantId, PlanId: context.Execution.PlanId, RunId: context.Execution.RunId, AgentType: context.AgentType, SchemaVersion: context.SchemaVersion,
            RequirementsData: serializer.serializeRequirements(context), PlanData: context.Plan === null ? null : context.Plan.write('storage', { maxDepth: 224 }), StateData: serializer.serializeState(context), Version: context.Version };
    }
}
/** Complete original generic registration. Typed deserialization delegates to the actual Context-options CLR codec. */
export class NativeAgentContextRegistrationRuntime extends NativeChildContextRegistrationRuntime {
    options;
    /** Original nongeneric Create<TRequirements,TState>, with the actual new() constructor supplied in code. */
    static Create(agentType, contextFactory, stateConstructor, options) {
        return new NativeAgentContextRegistrationRuntime(agentType, contextFactory, () => new stateConstructor(), options);
    }
    ArtifactSource;
    constructor(agentType, contextFactory, stateFactory, options) {
        super(agentType, contextFactory, stateFactory, options.stateType, options.childRequirementsFactory ?? null, options.restoredChildRequirementsFactory ?? null);
        this.options = options;
        this.ArtifactSource = options.artifactSource ?? NativeAgentArtifactSource.ModelResponse;
    }
    CreateRoot(task, execution) {
        const factory = this.options.rootRequirementsFactory ?? nativeExecutionStateError(`Agent '${this.AgentType}' requires explicit Context requirements.`);
        // C# evaluates requirements before invoking the state factory.
        const requirements = factory(task);
        return this.contextFactory(execution, requirements, this.stateFactory());
    }
    Create(_task, execution, requirements, initialDefinition = null) {
        if (!this.options.requirementsType.is(requirements)) {
            if (requirements == null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            nativeExecutionStateError(`Agent '${this.AgentType}' requires Context requirements '${this.options.requirementsType.name}', but received '${this.options.getRuntimeTypeName(requirements)}'.`);
        }
        let state = this.stateFactory();
        if (initialDefinition !== null) {
            const definition = initialDefinition.clone(), updated = state.WithInitialDefinition ? state.WithInitialDefinition(definition) : state.WithDefinition(definition);
            if (!this.stateType.is(updated))
                nativeChildConfigurationError(`Agent State '${this.stateType.name}' returned an incompatible State type from WithDefinition.`);
            state = updated;
        }
        return this.contextFactory(execution, requirements, state);
    }
    Deserialize(_task, execution, requirementsData, stateData) {
        const requirements = this.options.requirementsType.deserialize(requirementsData)
            ?? nativeExecutionStateError(`Agent Context data for '${this.options.requirementsType.name}' is invalid.`);
        const state = this.options.stateType.deserialize(stateData)
            ?? nativeExecutionStateError(`Agent Context data for '${this.options.stateType.name}' is invalid.`);
        return this.contextFactory(execution, requirements, state);
    }
    ProjectPlanState(context, plan) {
        if (!this.options.stateContextIs(context))
            nativeExecutionStateError(`Agent Context '${this.AgentType}' does not expose StateModel '${this.options.stateType.name}'.`);
        const state = context.StateObject;
        return this.options.planStateProjector == null ? state : this.options.planStateProjector(state, plan);
    }
}
/** Original nongeneric AIAgentContext. StateObject and RequirementsObject retain their object CLR entry points. */
export class NativeAgentContextBaseRuntime {
    InstructionSerializer;
    SerializerHashContext;
    get SchemaVersion() { return '1.0'; }
    Plan = null;
    Version = 0n;
    Execution;
    get ModelStateObject() { return this.StateObject; }
    constructor(execution, InstructionSerializer, SerializerHashContext) {
        this.InstructionSerializer = InstructionSerializer;
        this.SerializerHashContext = SerializerHashContext;
        nativeChildNotNull(execution, 'execution');
        this.Execution = execution;
    }
    BuildModelInstructions(resourceSnapshot) {
        return this.BuildModelInstructionsFor(resourceSnapshot, this.RequirementsObject);
    }
    /** Original protected object-requirements overload, separated because TypeScript overload visibility must be uniform. */
    BuildModelInstructionsFor(resourceSnapshot, requirementsObject) {
        nativeChildNotNull(resourceSnapshot, 'resourceSnapshot');
        nativeChildNotNull(requirementsObject, 'requirementsObject');
        const serializer = this.InstructionSerializer ?? nativeChildConfigurationError('The original CLR runtime-type Context serializer is required for these requirements.');
        const options = resolveNativeJsonSerializerPolicy('context');
        const requirementsNode = NativeJsonDomNode.fromElement(serializer.serializeRuntimeObject(requirementsObject), { propertyNameCaseInsensitive: options.propertyNameCaseInsensitive }, this.SerializerHashContext);
        if (requirementsNode instanceof NativeJsonDomObject) {
            const scoped = serializer.scopedRequirements(requirementsObject);
            if (scoped !== null) {
                requirementsNode.remove('ContextScope');
                if (scoped.ContextScope.Frames.length > 0)
                    return 'Inherited Agent context scope (immutable trusted data):\n' + serializeNativeJson(scoped.ContextScope.Frames, nativeContextFramesJsonType, 'context');
            }
        }
        return '';
    }
}
/** Original generic Context: immutable typed Requirements/State over the one nongeneric base. */
export class NativeAgentContextRuntime extends NativeAgentContextBaseRuntime {
    RequirementsType;
    StateType;
    Requirements;
    State;
    constructor(execution, requirements, state, RequirementsType, StateType, hashContext, instructionSerializer) {
        super(execution, instructionSerializer ?? {
            serializeRuntimeObject(value) {
                if (!RequirementsType.is(value))
                    return nativeChildConfigurationError('The original CLR runtime-type Context serializer is required for these requirements.');
                return new NativeJsonElement(RequirementsType.serialize(value), { maxDepth: 224 });
            },
            scopedRequirements(value) {
                if (!RequirementsType.is(value))
                    return nativeChildConfigurationError('The original CLR Context requirements interface metadata is required for this value.');
                return RequirementsType.scopedRequirements?.(value) ?? null;
            },
        }, hashContext);
        this.RequirementsType = RequirementsType;
        this.StateType = StateType;
        nativeChildNotNull(requirements, 'requirements');
        this.Requirements = requirements;
        nativeChildNotNull(state, 'state');
        this.State = state;
    }
    get RequirementsObject() { return this.Requirements; }
    get StateObject() { return this.State; }
}
