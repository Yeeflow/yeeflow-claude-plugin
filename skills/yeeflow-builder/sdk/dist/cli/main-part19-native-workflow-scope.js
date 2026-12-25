import "./main-part18-native-context-scope.js";
import { NativeChildRuntimeError, isBuilderWhitespace } from "./main-part0.js";


// dist/runtime/native-workflow-scope.js
function nullReference() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
function endpoint(shape, name) {
  const value = shape.tryGetProperty(name);
  if (value?.valueKind !== "Object")
    return null;
  for (const key of ["id", "resourceid", "resourceId"]) {
    const field = value.tryGetProperty(key);
    if (field?.valueKind === "String" && !isBuilderWhitespace(field.getString() ?? ""))
      return field.getString();
  }
  return null;
}
function withNativeWorkflowConnectionEndpoints(node, shape) {
  if (node === null)
    nullReference();
  return node.Type === "SequenceFlow" ? { ...node, SourceNodeId: endpoint(shape, "source"), TargetNodeId: endpoint(shape, "target") } : node;
}
export { withNativeWorkflowConnectionEndpoints };
