export var NativeBuilderResourceKind;
(function (NativeBuilderResourceKind) {
    NativeBuilderResourceKind[NativeBuilderResourceKind["Prompt"] = 1] = "Prompt";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Schema"] = 2] = "Schema";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Sample"] = 3] = "Sample";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Skill"] = 4] = "Skill";
    NativeBuilderResourceKind[NativeBuilderResourceKind["BestPractice"] = 5] = "BestPractice";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Default"] = 6] = "Default";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Timezone"] = 7] = "Timezone";
    NativeBuilderResourceKind[NativeBuilderResourceKind["Sdk"] = 8] = "Sdk";
})(NativeBuilderResourceKind || (NativeBuilderResourceKind = {}));
export const nativeAgentResourceSnapshot = (values) => ({
    StateBackedInstructions: null, PlanSchemaJson: null, OutputSchemaJson: null, ResultSchemaJson: null, Resources: [], ...values,
});
