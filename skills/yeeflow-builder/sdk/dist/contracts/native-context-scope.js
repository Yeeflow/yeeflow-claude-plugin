/** Sole original AIContextScopeChain.Empty value, shared by Core and Runtime consumers. */
export const emptyNativeContextScope = Object.freeze({ Frames: Object.freeze([]) });
export var NativeAgentArtifactSource;
(function (NativeAgentArtifactSource) {
    NativeAgentArtifactSource[NativeAgentArtifactSource["ModelResponse"] = 0] = "ModelResponse";
    NativeAgentArtifactSource[NativeAgentArtifactSource["ContextStateDefinition"] = 1] = "ContextStateDefinition";
})(NativeAgentArtifactSource || (NativeAgentArtifactSource = {}));
export const nativeEmptyAgentRequirements = () => ({});
