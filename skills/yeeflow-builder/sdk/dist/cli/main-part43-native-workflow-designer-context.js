import "./main-part42-native-workflow-node-property-tools.js";
import { NativeJsonDictionary, nativeContextScopeChainJsonType } from "./main-part0.js";


// dist/runtime/native-workflow-designer-context.js
var requirementsType4 = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.WorkflowDesignerChatRequirements", members: [
  ...["Context", "ChatContext"].map(function(name) {
    return { name, type: { kind: "dictionary", value: { kind: "json-element" }, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" }, defaultValue: new NativeJsonDictionary({ kind: "json-element" }) };
  }),
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } }
] };
