import "./main-part40.js";


// dist/runtime/native-workflow-node-formula-tools.js
var string11 = { kind: "string" };
var continuationType3 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateFormulaTool+FormulaContinuationState",
  constructorParameters: true,
  members: ["Alias", "Path", "TargetKey", "ExpectedArtifactType", "ChildRunId", "ExpectedValueType", "CacheKey"].map(function(name) {
    return { name, type: string11 };
  })
};
var delegateParameters2 = [
  ...["alias", "path"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: false };
  }),
  ...["formulaIntent", "task", "formulaDirectSource", "cacheKey", "title", "taskOutcomeConstant"].map(function(Name) {
    return { Name, ClrType: Name === "formulaIntent" || Name === "formulaDirectSource" ? "System.Nullable<System.Text.Json.JsonElement>" : "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];
var applyParameters2 = [...["alias", "path", "formulaArtifactRunId"].map(function(Name) {
  return { Name, ClrType: "System.String", Description: null, Optional: false };
}), { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }];
