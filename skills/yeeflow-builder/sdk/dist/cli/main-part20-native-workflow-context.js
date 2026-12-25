import "./main-part19-native-workflow-scope.js";
import { nativeContextScopeChainJsonType } from "./main-part0.js";


// dist/runtime/native-workflow-context.js
var ns = "Akmii.AIBuilder.Engine.Context.";
var requirementsJsonType = { kind: "object", name: ns + "WorkflowAgentRequirements", members: [
  { name: "IsDesignerDraft", type: { kind: "boolean" } },
  { name: "WorkflowIntent", type: { kind: "json-element", nullable: true } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } }
] };
