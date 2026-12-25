import "./main-part17-native-child-errors.js";
import { isBuilderWhitespace, trimBuilderWhitespace, NativeJsonElement, serializeNativeJson, NativeAgentArtifactSource, NativeChildRuntimeError, resolveNativeJsonSerializerPolicy, NativeJsonDomNode, NativeJsonDomObject, nativeContextFramesJsonType } from "./main-part0.js";
import { nativeChildArgument, nativeChildNotNull, nativeExecutionStateError, nativeChildConfigurationError } from "./main-part17-native-child-errors.js";


// dist/runtime/native-context-scope.js
function createNativeContextFrame(kind, objectKey, data3) {
  if (kind == null || isBuilderWhitespace(kind))
    nativeChildArgument("Context Frame kind is required.", "kind");
  return { Kind: trimBuilderWhitespace(kind), ObjectKey: objectKey == null || isBuilderWhitespace(objectKey) ? null : trimBuilderWhitespace(objectKey), Data: data3 === void 0 ? null : new NativeJsonElement(serializeNativeJson(data3.value, data3.type, "context"), { maxDepth: 224 }) };
}
function appendNativeContextFrame(scope2, frame2) {
  nativeChildNotNull(frame2, "frame");
  return { ...scope2, Frames: [...scope2.Frames, frame2] };
}
function appendNativeContextFrames(scope2, frames) {
  nativeChildNotNull(frames, "frames");
  for (const frame2 of frames) {
    nativeChildNotNull(frame2, "frame");
    scope2 = appendNativeContextFrame(scope2, { ...frame2, Data: frame2.Data?.clone() ?? null });
  }
  return scope2;
}
function replaceOrAppendNativeContextFrame(scope2, frame2) {
  nativeChildNotNull(frame2, "frame");
  const clone = { ...frame2, Data: frame2.Data?.clone() ?? null };
  return { ...scope2, Frames: [...scope2.Frames.filter(function(existing) {
    return existing.Kind !== clone.Kind;
  }), clone] };
}
var NativeChildContextRegistrationRuntime = class {
  contextFactory;
  stateFactory;
  stateType;
  childRequirementsFactory;
  restoredChildRequirementsFactory;
  AgentType;
  constructor(agentType, contextFactory, stateFactory, stateType5, childRequirementsFactory = null, restoredChildRequirementsFactory = null) {
    this.contextFactory = contextFactory;
    this.stateFactory = stateFactory;
    this.stateType = stateType5;
    this.childRequirementsFactory = childRequirementsFactory;
    this.restoredChildRequirementsFactory = restoredChildRequirementsFactory;
    if (agentType == null || isBuilderWhitespace(agentType))
      nativeChildArgument("AgentType is required.", "agentType");
    this.AgentType = agentType;
  }
  CreateChild(creation, execution) {
    if (this.childRequirementsFactory === null)
      nativeExecutionStateError("Agent '".concat(this.AgentType, "' cannot be created as a child Agent."));
    let state2 = this.stateFactory();
    if (creation.InitialDefinition !== null) {
      const definition = creation.InitialDefinition.clone(), updated = state2.WithInitialDefinition ? state2.WithInitialDefinition(definition) : state2.WithDefinition(definition);
      if (!this.stateType.is(updated))
        nativeChildConfigurationError("Agent State '".concat(this.stateType.name, "' returned an incompatible State type from WithDefinition."));
      state2 = updated;
    }
    const requirements2 = this.restoredChildRequirementsFactory === null ? this.childRequirementsFactory(creation) : this.restoredChildRequirementsFactory(creation, state2);
    return this.contextFactory(execution, requirements2, state2);
  }
};
var NativeAgentContextRegistrationRuntime = class _NativeAgentContextRegistrationRuntime extends NativeChildContextRegistrationRuntime {
  options;
  /** Original nongeneric Create<TRequirements,TState>, with the actual new() constructor supplied in code. */
  static Create(agentType, contextFactory, stateConstructor, options) {
    return new _NativeAgentContextRegistrationRuntime(agentType, contextFactory, function() {
      return new stateConstructor();
    }, options);
  }
  ArtifactSource;
  constructor(agentType, contextFactory, stateFactory, options) {
    super(agentType, contextFactory, stateFactory, options.stateType, options.childRequirementsFactory ?? null, options.restoredChildRequirementsFactory ?? null);
    this.options = options;
    this.ArtifactSource = options.artifactSource ?? NativeAgentArtifactSource.ModelResponse;
  }
  CreateRoot(task, execution) {
    const factory = this.options.rootRequirementsFactory ?? nativeExecutionStateError("Agent '".concat(this.AgentType, "' requires explicit Context requirements."));
    const requirements2 = factory(task);
    return this.contextFactory(execution, requirements2, this.stateFactory());
  }
  Create(_task, execution, requirements2, initialDefinition = null) {
    if (!this.options.requirementsType.is(requirements2)) {
      if (requirements2 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      nativeExecutionStateError("Agent '".concat(this.AgentType, "' requires Context requirements '").concat(this.options.requirementsType.name, "', but received '").concat(this.options.getRuntimeTypeName(requirements2), "'."));
    }
    let state2 = this.stateFactory();
    if (initialDefinition !== null) {
      const definition = initialDefinition.clone(), updated = state2.WithInitialDefinition ? state2.WithInitialDefinition(definition) : state2.WithDefinition(definition);
      if (!this.stateType.is(updated))
        nativeChildConfigurationError("Agent State '".concat(this.stateType.name, "' returned an incompatible State type from WithDefinition."));
      state2 = updated;
    }
    return this.contextFactory(execution, requirements2, state2);
  }
  Deserialize(_task, execution, requirementsData, stateData) {
    const requirements2 = this.options.requirementsType.deserialize(requirementsData) ?? nativeExecutionStateError("Agent Context data for '".concat(this.options.requirementsType.name, "' is invalid."));
    const state2 = this.options.stateType.deserialize(stateData) ?? nativeExecutionStateError("Agent Context data for '".concat(this.options.stateType.name, "' is invalid."));
    return this.contextFactory(execution, requirements2, state2);
  }
  ProjectPlanState(context2, plan2) {
    if (!this.options.stateContextIs(context2))
      nativeExecutionStateError("Agent Context '".concat(this.AgentType, "' does not expose StateModel '").concat(this.options.stateType.name, "'."));
    const state2 = context2.StateObject;
    return this.options.planStateProjector == null ? state2 : this.options.planStateProjector(state2, plan2);
  }
};
var NativeAgentContextBaseRuntime = class {
  InstructionSerializer;
  SerializerHashContext;
  get SchemaVersion() {
    return "1.0";
  }
  Plan = null;
  Version = 0n;
  Execution;
  get ModelStateObject() {
    return this.StateObject;
  }
  constructor(execution, InstructionSerializer, SerializerHashContext) {
    this.InstructionSerializer = InstructionSerializer;
    this.SerializerHashContext = SerializerHashContext;
    nativeChildNotNull(execution, "execution");
    this.Execution = execution;
  }
  BuildModelInstructions(resourceSnapshot) {
    return this.BuildModelInstructionsFor(resourceSnapshot, this.RequirementsObject);
  }
  /** Original protected object-requirements overload, separated because TypeScript overload visibility must be uniform. */
  BuildModelInstructionsFor(resourceSnapshot, requirementsObject) {
    nativeChildNotNull(resourceSnapshot, "resourceSnapshot");
    nativeChildNotNull(requirementsObject, "requirementsObject");
    const serializer = this.InstructionSerializer ?? nativeChildConfigurationError("The original CLR runtime-type Context serializer is required for these requirements.");
    const options = resolveNativeJsonSerializerPolicy("context");
    const requirementsNode = NativeJsonDomNode.fromElement(serializer.serializeRuntimeObject(requirementsObject), { propertyNameCaseInsensitive: options.propertyNameCaseInsensitive }, this.SerializerHashContext);
    if (requirementsNode instanceof NativeJsonDomObject) {
      const scoped2 = serializer.scopedRequirements(requirementsObject);
      if (scoped2 !== null) {
        requirementsNode.remove("ContextScope");
        if (scoped2.ContextScope.Frames.length > 0)
          return "Inherited Agent context scope (immutable trusted data):\n" + serializeNativeJson(scoped2.ContextScope.Frames, nativeContextFramesJsonType, "context");
      }
    }
    return "";
  }
};
var NativeAgentContextRuntime = class extends NativeAgentContextBaseRuntime {
  RequirementsType;
  StateType;
  Requirements;
  State;
  constructor(execution, requirements2, state2, RequirementsType, StateType, hashContext, instructionSerializer) {
    super(execution, instructionSerializer ?? {
      serializeRuntimeObject(value) {
        if (!RequirementsType.is(value))
          return nativeChildConfigurationError("The original CLR runtime-type Context serializer is required for these requirements.");
        return new NativeJsonElement(RequirementsType.serialize(value), { maxDepth: 224 });
      },
      scopedRequirements(value) {
        if (!RequirementsType.is(value))
          return nativeChildConfigurationError("The original CLR Context requirements interface metadata is required for this value.");
        return RequirementsType.scopedRequirements?.(value) ?? null;
      }
    }, hashContext);
    this.RequirementsType = RequirementsType;
    this.StateType = StateType;
    nativeChildNotNull(requirements2, "requirements");
    this.Requirements = requirements2;
    nativeChildNotNull(state2, "state");
    this.State = state2;
  }
  get RequirementsObject() {
    return this.Requirements;
  }
  get StateObject() {
    return this.State;
  }
};
export { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames, createNativeContextFrame, replaceOrAppendNativeContextFrame, appendNativeContextFrame };
