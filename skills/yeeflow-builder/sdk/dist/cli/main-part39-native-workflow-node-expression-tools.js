import "./main-part38.js";


// dist/runtime/native-workflow-node-expression-tools.js
var string10 = { kind: "string" };
var continuationType2 = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateExpressionTool+ContinuationState", constructorParameters: true, members: [
  ...["Alias", "Path", "TargetKey", "ExpectedArtifactType", "ChildRunId", "ExpressionMode", "CacheKey"].map(function(name) {
    return { name, type: string10 };
  }),
  { name: "ReplaceExisting", type: { kind: "boolean" } }
] };
var delegateParameters = [
  ...["alias", "path", "task"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: false };
  }),
  { Name: "cacheKey", ClrType: "System.String", Description: null, Optional: true, DefaultValue: null },
  { Name: "replaceExisting", ClrType: "System.Boolean", Description: null, Optional: true, DefaultValue: false },
  { Name: "title", ClrType: "System.String", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];
var applyParameters = [...["alias", "path", "expressionArtifactRunId"].map(function(Name) {
  return { Name, ClrType: "System.String", Description: null, Optional: false };
}), { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }];
