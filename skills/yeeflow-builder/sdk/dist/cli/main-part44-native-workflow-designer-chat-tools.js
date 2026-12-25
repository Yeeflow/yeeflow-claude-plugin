import "./main-part43-native-workflow-designer-context.js";
import { isBuilderWhitespace, readNativeFormulaWorkflowFrame, NativeJsonElement, serializeNativeJson, NativeToolExecutionStatus } from "./main-part0.js";
import { NativeToolExecutionResult, NativeDesignerClientToolInvocation } from "./main-part23-native-tool-execution-result.js";


// dist/runtime/native-workflow-designer-chat-tools.js
var text5 = { kind: "string" };
var strings2 = { kind: "array", element: text5, clrArray: true };
var searchType = { kind: "object", name: "System.Object", members: [
  ...["kinds", "formIDs", "variableGroups"].map(function(name) {
    return { name, type: strings2 };
  }),
  { name: "keyword", type: text5 },
  { name: "fields", type: strings2 },
  ...["match", "sourceID", "targetID"].map(function(name) {
    return { name, type: text5 };
  }),
  { name: "limit", type: { kind: "int32" } },
  { name: "cursor", type: text5 }
] };
function listFieldSearch(context2, keyword, formIDs) {
  if (keyword === null || isBuilderWhitespace(keyword))
    return NativeToolExecutionResult.Reject("invalid_designer_search", "Supply one exact Data List FieldName in keyword.");
  if (!context2)
    return NativeToolExecutionResult.Reject("invalid_designer_search", "Data List field lookup is available for List Forms, Public Forms and List Workflow forms.");
  const { owner, scope: scope2 } = context2;
  if (owner.kind === "form") {
    if (formIDs !== null && (formIDs.length !== 1 || formIDs[0] !== owner.formId))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Use the current form ID for Data List field lookup.");
    formIDs = [owner.formId];
  } else {
    const frame2 = scope2.Frames.find(function(item) {
      return item.Kind === "workflow";
    });
    const workflow = frame2 && readNativeFormulaWorkflowFrame(frame2);
    if (workflow?.WorkflowType !== 1 || !formIDs?.length || formIDs.some(function(id2) {
      return !workflow.Pages.some(function(page) {
        return page.Id === id2;
      });
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Use formIDs from the current List Workflow's pages.");
  }
  const frames = scope2.Frames.filter(function(frame2) {
    return frame2.Kind === "datalist";
  });
  const data3 = frames.length === 1 ? frames[0]?.Data : null;
  const fields = data3?.valueKind === "Object" ? data3.tryGetProperty("fields") : void 0;
  const matches = fields?.valueKind === "Array" ? [...fields.enumerateArray()].filter(function(field) {
    const name = field.valueKind === "Object" ? field.tryGetProperty("FieldName") : void 0;
    return name?.valueKind === "String" && name.getString() === keyword;
  }) : [];
  if (matches.length !== 1)
    return NativeToolExecutionResult.Reject("designer_list_field_mapping_missing", "The current datalist frame must contain a unique mapping for FieldName '".concat(keyword, "'."));
  if (owner.kind === "form")
    return { formIDs, keyword };
  const internalName = matches[0].tryGetProperty("InternalName");
  const binding = internalName?.valueKind === "String" ? internalName.getString() : null;
  if (binding === null || isBuilderWhitespace(binding))
    return NativeToolExecutionResult.Reject("designer_list_field_mapping_missing", "The current datalist frame is missing InternalName for FieldName '".concat(keyword, "'."));
  return { formIDs, keyword: "____customListFields_" + binding };
}
var searchNativeDesignerObjects = createNativeDesignerSearchHandler(false);
function createNativeDesignerSearchHandler(includeControlCapabilities, getFieldContext) {
  return function search(kinds2 = null, formIDs = null, variableGroups2 = null, keyword = null, fields = null, match = "contains", sourceID = null, targetID = null, limit = 50, cursor = null, resolveListFieldBinding = false) {
    if (fields?.some(function(field) {
      return !["id", "label", "nv_label", "type", "name", "binding", "title", "variableGroup"].includes(field);
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "fields must contain searchable object property names such as binding. Supply one search value in keyword.");
    if (!["contains", "exact"].includes(match) || limit < 1 || limit > 100 || kinds2?.some(function(kind) {
      return !["dataReport", "form", "control", "flow", "node", "sequenceFlow", "variable"].includes(kind);
    }) || variableGroups2?.some(function(group) {
      return !["basic", "listref", "tempVars", "filter"].includes(group);
    }))
      return NativeToolExecutionResult.Reject("invalid_designer_search", "Search filters or pagination are invalid.");
    let value = { kinds: kinds2, formIDs, variableGroups: variableGroups2, keyword, fields, match, sourceID, targetID, limit, cursor };
    if (resolveListFieldBinding) {
      const resolved = listFieldSearch(getFieldContext?.(), keyword, formIDs);
      if (resolved instanceof NativeToolExecutionResult)
        return resolved;
      value = {
        ...resolved,
        kinds: ["control"],
        fields: ["binding"],
        match: "exact",
        limit,
        cursor,
        variableGroups: null,
        sourceID: null,
        targetID: null
      };
    }
    const args = new NativeJsonElement(serializeNativeJson(value, searchType, "wire"));
    const state2 = includeControlCapabilities && (!value.kinds?.length || value.kinds.includes("control")) ? new NativeJsonElement("{}") : null;
    return new NativeToolExecutionResult(null, new NativeDesignerClientToolInvocation("searchDesignerObjects", args, state2), NativeToolExecutionStatus.AwaitingExternalJob);
  };
}
