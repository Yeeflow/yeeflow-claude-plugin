import "./chunk-5XZBM7YQ-part7.js";
import { deserializeNativeJson, NativeJsonSerializerError, resolveDataListFormField, dataListWorkflowFieldControl, dataListFieldControl, validateConfirmedFields } from "./chunk-5XZBM7YQ-part6.js";
import { ProtocolError, NativeJsonElement, readNativeValue, isBuilderWhitespace, parseNativeJson, NativeJsonParseError, materializeProviderJson, ordinalIgnoreCaseKey, serializeProviderJsonNode, assertJson, nativeRecord, validateResourceContents, requireValue, deepFreeze, object, requireFixedResource, ListFieldFormulaError, exact, DOCUMENT_SAMPLE_PATH, requireFixedResources, DOCUMENT_BUILTIN_NAMES, text, int64, canonicalJson, isFieldWriteAcknowledgement, sha256, APP_SCHEMA_PATHS, contentDigest, trimBuilderWhitespace, nativeLayoutTypes } from "./chunk-5XZBM7YQ-part2.js";
import { resolveFormulaScopeValues, formulaWorkflowVariables, workflowStorageJsonString, calculationMatchesCatalogReference, requiredFormulaWorkflowVariables, resolveFormulaScope, validateCalculationTokenOrder, resolveFormulaContextKind, validateCalculationFunctionSignatures, isFormulaReferenceValid, DATA_LIST_FIELD_METADATA, configureDataListFields, candidate, notificationDateFields, evaluateListNotificationMetadata, validateScheduledSettings, validateDateSettings, decodeNotificationConditions, compileNotificationConditions, notificationSamplePath, normalizeListNotificationCreationRules, prepareListViewColumns, layoutResources, checkViewPrepareInput, buildViewFilter, validateViewFilter, finishViewFilter, defaultViewColumns, configureLayout, LAYOUT_CONTRACTS, layoutSettingError, validateAllLayouts } from "./chunk-5XZBM7YQ-part7.js";
import { compileNativeJsonSchema, compileNativeJsonSchemaRaw, compileJsonSchema } from "./chunk-5XZBM7YQ-part3.js";
import { normalizeNewFormDefinition, validateFormControlStructure, requireFormMutation, hasNativeFormText, trimNativeFormText, formRoot, findFormControl, FormMutationError, workflowIdentifier, validateWorkflowVariables } from "./chunk-5XZBM7YQ-part5.js";
import { controlTreeNodes, diffViewPaths, compileViewFilterSchema, mutateFilter, resolveFilterMetadata, validateFilterDomain, normalizeFormReportFilterKeys, reportStorageType, formReportBackingRules, createCompleteFormReportFields } from "./chunk-5XZBM7YQ-part4.js";


// dist/core/domains/workflow/formula-native-context.js
var NativeFormulaContextError = class extends Error {
  exceptionType;
  nativeMessage;
  constructor(exceptionType, message) {
    super(message);
    this.exceptionType = exceptionType;
    this.nativeMessage = message;
  }
};
function formulaNullReference() {
  throw new NativeFormulaContextError("NullReferenceException", "Object reference not set to an instance of an object.");
}
var ns = "Akmii.AIBuilder.Engine.Context.";
var string3 = { kind: "string" };
var int = { kind: "int32" };
var raw = { kind: "json-element", nullable: true };
var strings2 = (names3) => names3.map((name) => ({ name, type: string3 }));
var variable2 = { kind: "object", name: ns + "AIWorkflowVariableContext", constructorParameters: true, extensionData: "ExtensionData", members: [...["Id", "Name", "Type"].map((name) => ({ name, jsonName: name.toLowerCase(), type: string3 })), { name: "Value", jsonName: "value", type: raw }] };
var list2 = { kind: "object", name: ns + "AIWorkflowListReferenceContext", constructorParameters: true, extensionData: "ExtensionData", members: [
  { name: "Id", jsonName: "id", type: string3 },
  { name: "Name", jsonName: "name", type: string3 },
  { name: "Fields", jsonName: "fields", type: { kind: "array", element: variable2 } }
] };
var id = { kind: "object", name: ns + "AIWorkflowIdReferenceContext", constructorParameters: true, extensionData: "ExtensionData", members: [{ name: "Id", jsonName: "id", type: string3 }] };
var variables4 = { kind: "object", name: ns + "AIWorkflowVariablesContext", constructorParameters: true, extensionData: "ExtensionData", members: [
  { name: "Basic", jsonName: "basic", type: { kind: "array", element: variable2 } },
  { name: "ListReferences", jsonName: "listref", type: { kind: "array", element: list2 } },
  { name: "Filters", jsonName: "filter", type: { kind: "array", element: id } },
  { name: "TemporaryVariables", jsonName: "tempVars", type: { kind: "array", element: id } }
] };
var nativeWorkflowVariablesJsonType = variables4;
var page = { kind: "object", name: ns + "AIWorkflowPageContext", constructorParameters: true, members: [...strings2(["Id", "Name", "Title"]), { name: "Type", type: int }, { name: "PageType", type: int }] };
var node = { kind: "object", name: ns + "AIWorkflowNodeContext", constructorParameters: true, members: [...strings2(["Id", "Type", "Name"]), ...strings2(["SourceNodeId", "TargetNodeId"]).map((member8) => ({ ...member8, constructorParameter: false }))] };
var workflow = { kind: "object", name: ns + "AIWorkflowContextFrame", constructorParameters: true, members: [
  ...strings2(["Key", "Name", "Description"]),
  { name: "WorkflowType", type: int },
  { name: "Variables", type: variables4 },
  { name: "Id", type: string3 },
  { name: "Pages", type: { kind: "array", element: page }, defaultValue: [], constructorParameter: false },
  { name: "Nodes", type: { kind: "array", element: node }, defaultValue: [], constructorParameter: false }
] };
var nativeFormulaWorkflowFrameJsonType = workflow;
var invocation = { kind: "object", name: ns + "AIWorkflowFormulaInvocationContextFrame", constructorParameters: true, members: [
  { name: "NodeType", jsonName: "nodeType", type: string3 },
  { name: "Path", jsonName: "path", type: string3 },
  { name: "FormulaSurface", jsonName: "formulaSurface", type: string3 }
] };
var nativeDataReportFormulaFieldContextJsonType = { kind: "object", name: ns + "AIDataReportFormulaFieldContext", constructorParameters: true, members: ["Id", "Name", "ValueType"].map((name) => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 })) };
var report = { kind: "object", name: ns + "AIDataReportFormulaContextFrame", members: [
  { name: "Fields", jsonName: "fields", type: { kind: "array", element: nativeDataReportFormulaFieldContextJsonType }, defaultValue: [] }
] };
var referenceId = (name) => ({
  kind: "object",
  name: ns + name,
  constructorParameters: true,
  members: [{ name: "Id", jsonName: "id", type: string3 }]
});
var action = (name) => ({
  kind: "object",
  name: ns + name,
  constructorParameters: true,
  members: ["Id", "Name"].map((name2) => ({ name: name2, jsonName: name2.toLowerCase(), type: string3 }))
});
var formVariables = (name, idType) => ({
  kind: "object",
  name: ns + name,
  constructorParameters: true,
  members: [
    { name: "TempVars", jsonName: "tempVars", type: { kind: "array", element: idType } },
    { name: "Filter", jsonName: "filter", type: { kind: "array", element: idType } }
  ]
});
var listForm = { kind: "object", name: ns + "AIListFormContextFrame", constructorParameters: true, members: [
  { name: "Variables", type: formVariables("AIListFormVariablesContext", referenceId("AIListFormIdReferenceContext")) },
  { name: "Actions", type: { kind: "array", element: action("AIListFormActionContext") } }
] };
var filterSource = {
  kind: "object",
  name: ns + "AIDashboardFilterSourceContext",
  constructorParameters: true,
  members: ["AppId", "ListId", "ListSetId"].map((name) => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 }))
};
var filterBinding = { kind: "object", name: ns + "AIDashboardFilterBindingContext", constructorParameters: true, members: [
  ...["FilterVariableId", "FieldName", "Operator"].map((name) => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 })),
  { name: "Source", jsonName: "source", type: filterSource }
] };
var sortingOption = {
  kind: "object",
  name: ns + "AIDashboardSortingOptionContext",
  constructorParameters: true,
  members: ["Value", "FieldName", "Order"].map((name) => ({ name, jsonName: name[0].toLowerCase() + name.slice(1), type: string3 }))
};
var sortingBinding = { kind: "object", name: ns + "AIDashboardSortingBindingContext", constructorParameters: true, members: [
  { name: "FilterVariableId", jsonName: "filterVariableId", type: string3 },
  { name: "Source", jsonName: "source", type: filterSource },
  { name: "Options", jsonName: "options", type: { kind: "array", element: sortingOption } }
] };
var dashboard = { kind: "object", name: ns + "AIDashboardContextFrame", constructorParameters: true, members: [
  { name: "Variables", type: formVariables("AIDashboardVariablesContext", referenceId("AIDashboardIdReferenceContext")) },
  { name: "Actions", type: { kind: "array", element: action("AIDashboardActionContext") } },
  { name: "FilterBindings", type: { kind: "array", element: filterBinding } },
  { name: "SortingBindings", type: { kind: "array", element: sortingBinding } }
] };
var sourceData = /* @__PURE__ */ new WeakMap();
var sourceFrames = /* @__PURE__ */ new WeakMap();
function nativeFormulaFrameData(frame2) {
  if (sourceFrames.has(frame2)) {
    const source2 = sourceFrames.get(frame2);
    return source2 === null ? formulaNullReference() : source2.Data;
  }
  return sourceData.get(frame2) ?? null;
}
var readNativeFormulaWorkflowFrame = (frame2) => frame2.Data === null ? null : deserializeNativeJson(frame2.Data.getRawText(), workflow, "context");
var nativeFormulaWorkflowFrameValue = (value) => ({ value, type: workflow });
function nativeFormulaListFieldContextFrameJsonType(fieldType2) {
  return { kind: "object", name: ns + "AIListFieldContextFrame", members: [
    { name: "Intent", jsonName: "intent", type: { kind: "json-element" }, required: true },
    { name: "TargetField", jsonName: "targetField", type: fieldType2 }
  ] };
}
function readNativeListFieldTargetField(data2, codec) {
  if (data2?.valueKind !== "Object")
    return null;
  if (!codec)
    throw new ProtocolError("WorkflowDependencyIncomplete", "Formula.NativeDataListFieldDefinitionCodec");
  if (data2.tryGetProperty("targetField") !== void 0) {
    const frameType2 = nativeFormulaListFieldContextFrameJsonType(codec.jsonType);
    const result2 = deserializeNativeJson(data2.getRawText(), frameType2, "context");
    return codec.normalize(result2?.TargetField);
  }
  try {
    return codec.normalize(deserializeNativeJson(data2.getRawText(), codec.jsonType, "context"));
  } catch (error2) {
    if (!(error2 instanceof NativeJsonSerializerError) || error2.exceptionType !== "JsonException")
      throw error2;
    return null;
  }
}
function nativeFormulaTargetField(frame2, codec) {
  return readNativeListFieldTargetField(frame2 === void 0 ? null : nativeFormulaFrameData(frame2), codec);
}
function model(value, type2) {
  if (value instanceof NativeJsonElement)
    return readNativeValue(value.getRawText());
  if (value === null || typeof value !== "object")
    return value;
  if (type2.kind === "array")
    return value.map((item3) => model(item3, type2.element));
  if (type2.kind !== "object")
    throw new TypeError("Invalid native Formula DTO model.");
  const record46 = value;
  const entries2 = type2.members.map((member8) => [member8.jsonName ?? member8.name, model(record46[member8.name], member8.type)]);
  if (type2.extensionData && record46[type2.extensionData] instanceof Map)
    for (const [key2, item3] of record46[type2.extensionData])
      entries2.push([key2, model(item3, raw)]);
  return Object.fromEntries(entries2);
}
function nativeFormulaWorkflowName(value) {
  if (value === null)
    throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'contextName')");
  if (isBuilderWhitespace(value))
    throw new NativeFormulaContextError("ArgumentException", "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'contextName')");
  return value.startsWith("Workflow Variables:") ? value : "Workflow Variables:" + value;
}
function prepareNativeFormulaFrames(source2) {
  if (source2 === null || source2.some((frame2) => frame2 === null))
    formulaNullReference();
  const lastWorkflow = [...source2].reverse().find((frame2) => frame2.Kind === "workflow");
  let lastData;
  if (lastWorkflow?.Data !== null && lastWorkflow?.Data !== void 0) {
    const parsed = deserializeNativeJson(lastWorkflow.Data.getRawText(), workflow, "context");
    lastData = model(parsed, workflow);
    if (lastData !== null) {
      const vars = lastData.Variables;
      if (vars === null)
        formulaNullReference();
      if (vars.basic === null)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
      const basic = vars.basic, counts = /* @__PURE__ */ new Map();
      for (const item3 of basic) {
        if (item3 === null)
          formulaNullReference();
        counts.set(item3.id, (counts.get(item3.id) ?? 0) + 1);
      }
      if (counts.get(null) === 1)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
      if (vars.listref === null)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
      if (vars.listref.some((item3) => item3 === null))
        formulaNullReference();
    }
  }
  const frames = source2.map((frame2) => {
    let data2 = frame2.Data === null ? void 0 : readNativeValue(frame2.Data.getRawText());
    if (frame2 === lastWorkflow)
      data2 = lastData;
    const entry = { kind: frame2.Kind, objectKey: frame2.ObjectKey };
    sourceData.set(entry, frame2.Data);
    if (data2 !== void 0)
      entry.data = data2;
    if (frame2.Kind === "workflow.formula.invocation" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: () => model(deserializeNativeJson(frame2.Data.getRawText(), invocation, "context"), invocation) });
    if (frame2.Kind === "datareport.component-output" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: () => model(deserializeNativeJson(frame2.Data.getRawText(), report, "context"), report) });
    if (frame2.Kind === "workflow" && frame2 !== lastWorkflow && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: () => model(deserializeNativeJson(frame2.Data.getRawText(), workflow, "context"), workflow) });
    if (frame2.Kind === "dashboard" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: () => model(deserializeNativeJson(frame2.Data.getRawText(), dashboard, "context"), dashboard) });
    if (frame2.Kind === "datalist.form" && frame2.Data !== null)
      Object.defineProperty(entry, "data", { enumerable: true, get: () => model(deserializeNativeJson(frame2.Data.getRawText(), listForm, "context"), listForm) });
    return entry;
  });
  return frames;
}
function resolveNativeFormulaScope(frames, source2) {
  if (frames.some((frame2) => frame2.kind === null))
    formulaNullReference();
  const data2 = [...source2].reverse().find((frame2) => frame2.Kind === "workflow")?.Data;
  let workflowType = null;
  if (data2?.valueKind === "Object") {
    const type2 = data2.tryGetProperty("WorkflowType") ?? data2.tryGetProperty("workflowType");
    if (type2?.valueKind === "Number") {
      try {
        workflowType = deserializeNativeJson(type2.getRawText(), int, "context");
      } catch (error2) {
        if (!(error2 instanceof NativeJsonSerializerError))
          throw error2;
      }
    }
  }
  return resolveFormulaScopeValues(frames, workflowType);
}
function requiredWorkflowVariables(frames) {
  const value = frames.find((frame2) => frame2.kind === "workflow")?.data;
  if (value === void 0 || value === null)
    throw new NativeFormulaContextError("AIExecutionStateException", "Workflow Context Scope must contain a typed workflow Frame.");
  const vars = value.Variables;
  if (vars === null)
    formulaNullReference();
  return vars;
}
function sequence(value) {
  if (value === null)
    throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
  return value;
}
var any = (value, predicate) => sequence(value).some(predicate);
var member = (value, key2) => value === null ? formulaNullReference() : value[key2];
var exact4 = (reference, key2, expected) => typeof reference[key2] === "string" && reference[key2] === expected;
function nativeFormulaFormVariableReference(frames, reference, kind3) {
  const data2 = [...frames].reverse().find((frame2) => frame2.kind === kind3)?.data;
  if (data2 === null || data2 === void 0)
    return false;
  const vars = member(data2, "Variables");
  const match = (prefix4, id10) => exact4(reference, "type", "expr") && exact4(reference, "exprType", "variable") && exact4(reference, "valueType", "string") && exact4(reference, "id", prefix4 + (id10 ?? "")) && exact4(reference, "name", id10) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  return any(member(vars, "tempVars"), (variable5) => match("__temp_", member(variable5, "id"))) || any(member(vars, "filter"), (variable5) => match("__filter_", member(variable5, "id")));
}
function nativeWorkflowVariableReference(frames, reference) {
  const vars = requiredWorkflowVariables(frames), noPlacement = () => !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx");
  return any(vars.basic, (variable5) => exact4(reference, "valueType", member(variable5, "type")) && exact4(reference, "id", member(variable5, "id")) && exact4(reference, "name", nativeFormulaWorkflowName(member(variable5, "name"))) && noPlacement()) || any(vars.listref, (variable5) => !any(vars.basic, (binding3) => member(binding3, "type") === "list" && typeof member(binding3, "value") === "string" && member(binding3, "value") === member(variable5, "id")) && exact4(reference, "valueType", "list") && exact4(reference, "id", member(variable5, "id")) && exact4(reference, "name", nativeFormulaWorkflowName(member(variable5, "name"))) && noPlacement()) || any(vars.tempVars, (variable5) => exact4(reference, "valueType", "string") && exact4(reference, "id", "__temp_" + (member(variable5, "id") ?? "")) && exact4(reference, "name", member(variable5, "id")) && noPlacement());
}
function nativeWorkflowFilterReference(frames, reference) {
  let vars;
  try {
    vars = requiredWorkflowVariables(frames);
  } catch (error2) {
    if (error2 instanceof NativeJsonSerializerError || error2 instanceof NativeFormulaContextError && error2.exceptionType === "AIExecutionStateException")
      return false;
    throw error2;
  }
  return any(vars.filter, (variable5) => exact4(reference, "valueType", "string") && exact4(reference, "id", "__filter_" + (member(variable5, "id") ?? "")) && exact4(reference, "name", member(variable5, "id")) && !Object.hasOwn(reference, "key") && !Object.hasOwn(reference, "ctx"));
}
function nativeWorkflowVariableIssue(frames, id10) {
  const vars = requiredWorkflowVariables(frames);
  const variable5 = sequence(vars.basic).find((variable6) => member(variable6, "id") === id10);
  const display = (value) => value === null ? "" : String(value);
  if (variable5) {
    return "Workflow variable '".concat(id10, "' exists. Reference it exactly as type=expr, exprType=variable, valueType=").concat(display(variable5.type), ", id=").concat(display(variable5.id), ", name=").concat(nativeFormulaWorkflowName(variable5.name), "; do not use the ID as its display name.");
  }
  const binding3 = sequence(vars.basic).find((variable6) => member(variable6, "type") === "list" && typeof member(variable6, "value") === "string" && member(variable6, "value") === id10);
  if (!binding3)
    return void 0;
  return "Listref '".concat(id10, "' is bound to Workflow list variable '").concat(display(binding3.id), "'. Reference the list value exactly as type=expr, exprType=variable, valueType=list, id=").concat(display(binding3.id), ", name=").concat(nativeFormulaWorkflowName(binding3.name), "; use the listref only to resolve its field IDs and types.");
}
function nativeDataReportFieldReference(frames, reference) {
  const value = [...frames].reverse().find((frame2) => frame2.kind === "datareport.component-output")?.data;
  if (value === void 0 || value === null)
    return false;
  const allowed2 = ["id", "exprType", "type", "name"];
  if (Object.keys(reference).length !== allowed2.length || Object.keys(reference).some((key2) => !allowed2.includes(key2)))
    return false;
  return any(value.fields, (field3) => {
    const id10 = member(field3, "id"), name = member(field3, "name"), type2 = member(field3, "valueType");
    return typeof id10 === "string" && !isBuilderWhitespace(id10) && typeof name === "string" && !isBuilderWhitespace(name) && typeof type2 === "string" && !isBuilderWhitespace(type2) && exact4(reference, "id", id10) && exact4(reference, "exprType", "list_field") && exact4(reference, "type", "expr") && exact4(reference, "name", name);
  });
}

// dist/core/domains/workflow/formula-normalization.js
function validateWorkflowFormulaUniqueProperties(node2, path = "$") {
  const issues = [];
  const visit = (node3, path2) => {
    if (Array.isArray(node3))
      node3.forEach((child2, index2) => visit(child2, path2 + "/" + index2));
    else if (node3 !== null && typeof node3 === "object" && "properties" in node3) {
      const names3 = /* @__PURE__ */ new Set();
      for (const [name, child2] of node3.properties) {
        if (names3.has(name))
          issues.push({
            code: "DUPLICATE_JSON_PROPERTY",
            path: path2 + "/" + name,
            message: "Every JSON object property must appear exactly once."
          });
        names3.add(name);
        visit(child2, path2 + "/" + name);
      }
    }
  };
  visit(node2, path);
  return issues;
}
var readString2 = (node2, key2) => {
  const value = node2.get(key2);
  return typeof value === "string" ? value : void 0;
};
function stringLiteral(value) {
  return Array.isArray(value) && value.length === 1 && value[0] instanceof Map && readString2(value[0], "type") === "str" && typeof value[0].get("value") === "string" ? value[0] : void 0;
}
function scalarArray(text36) {
  let node2;
  try {
    node2 = parseNativeJson(text36);
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    return void 0;
  }
  if (!Array.isArray(node2) || node2.length !== 1)
    return void 0;
  const value = node2[0];
  if (typeof value === "string")
    return /* @__PURE__ */ new Map([["type", "str"], ["value", materializeProviderJson(value)]]);
  if (typeof value === "boolean")
    return /* @__PURE__ */ new Map([["type", "bool"], ["value", value]]);
  if (value !== null && typeof value === "object" && !Array.isArray(value) && "number" in value)
    return /* @__PURE__ */ new Map([["type", "num"], ["value", value.number]]);
  return void 0;
}
function normalizeSingletons(node2) {
  if (Array.isArray(node2))
    return node2.map(normalizeSingletons);
  if (!(node2 instanceof Map))
    return node2;
  for (const [key2, child2] of node2)
    node2.set(key2, normalizeSingletons(child2));
  if (readString2(node2, "type") !== "func" || !Array.isArray(node2.get("params")))
    return node2;
  const parameters = node2.get("params"), name = ordinalIgnoreCaseKey(readString2(node2, "func") ?? "");
  if (name === ordinalIgnoreCaseKey("split") && parameters.length === 2) {
    const source2 = stringLiteral(parameters[0]), delimiter = stringLiteral(parameters[1]);
    const separator = delimiter && readString2(delimiter, "value");
    if (source2 && separator && !readString2(source2, "value").includes(separator))
      return structuredClone(source2);
  }
  if (name === ordinalIgnoreCaseKey("JSONParse") && parameters.length === 1) {
    const source2 = stringLiteral(parameters[0]);
    if (source2)
      return scalarArray(readString2(source2, "value")) ?? node2;
  }
  return node2;
}
function normalizeBasicVariables(node2, frames, native2 = false) {
  const variables6 = formulaWorkflowVariables(frames), basic = Array.isArray(variables6.basic) ? variables6.basic : [];
  const rows5 = basic.filter((value) => value !== null && typeof value === "object" && !Array.isArray(value));
  const unique3 = /* @__PURE__ */ new Map(), duplicates = /* @__PURE__ */ new Set();
  for (const row of rows5)
    if (typeof row.id === "string") {
      if (unique3.has(row.id))
        duplicates.add(row.id);
      else
        unique3.set(row.id, row);
    }
  for (const id10 of duplicates)
    unique3.delete(id10);
  const listIds = new Set((Array.isArray(variables6.listref) ? variables6.listref : []).flatMap((value) => value !== null && typeof value === "object" && !Array.isArray(value) && typeof value.id === "string" ? [value.id] : []));
  const visit = (node3) => {
    if (Array.isArray(node3)) {
      node3.forEach(visit);
      return;
    }
    if (!(node3 instanceof Map))
      return;
    const id10 = readString2(node3, "id"), variable5 = id10 === void 0 ? void 0 : unique3.get(id10);
    if (readString2(node3, "type") === "expr" && readString2(node3, "exprType") === "variable" && variable5 && !listIds.has(id10)) {
      node3.set("valueType", variable5.type);
      const name = variable5.name;
      node3.set("name", native2 ? nativeFormulaWorkflowName(name) : name.startsWith("Workflow Variables:") ? name : "Workflow Variables:" + name);
    }
    const parameters = node3.get("params");
    if (Array.isArray(parameters))
      visit(parameters);
  };
  visit(node2);
}
var WorkflowFormulaSubmissionError = class extends Error {
  exceptionType = "InvalidDataException";
  nativeMessage;
  constructor(message) {
    super(message);
    this.nativeMessage = message;
  }
};
function storageJson(node2) {
  if (node2 instanceof Map)
    return "{" + [...node2].map(([key2, value]) => workflowStorageJsonString(key2) + ":" + storageJson(value)).join(",") + "}";
  if (Array.isArray(node2))
    return "[" + node2.map(storageJson).join(",") + "]";
  if (typeof node2 === "string")
    return workflowStorageJsonString(node2);
  return node2 !== null && typeof node2 === "object" ? node2.number : String(node2);
}
function normalizeNativeWorkflowFormula(expression, frames) {
  const parsed = parseNativeJson(expression.getRawText()), duplicates = validateWorkflowFormulaUniqueProperties(parsed);
  if (duplicates.length)
    return { accepted: false, issues: duplicates };
  const root = materializeProviderJson(parsed);
  if (root === null)
    throw new WorkflowFormulaSubmissionError("Formula expression cannot be null.");
  const normalized2 = normalizeSingletons(root);
  normalizeBasicVariables(normalized2, frames, true);
  return { accepted: true, definition: new NativeJsonElement(serializeProviderJsonNode(normalized2)) };
}
function normalizeTypedWorkflowFormula(expressionJson, frames) {
  const parsed = parseNativeJson(expressionJson), duplicates = validateWorkflowFormulaUniqueProperties(parsed);
  if (duplicates.length)
    return { accepted: false, issues: duplicates };
  const root = materializeProviderJson(parsed);
  if (root === null)
    throw new WorkflowFormulaSubmissionError("Formula expression cannot be null.");
  const normalized2 = normalizeSingletons(root);
  normalizeBasicVariables(normalized2, frames);
  const definitionJson = storageJson(normalized2), definition = JSON.parse(serializeProviderJsonNode(normalized2));
  assertJson(definition);
  return { accepted: true, definition, definitionJson };
}

// dist/core/native-uri-parser-host.js
var marker = Symbol("NativeUriHost");

// dist/core/domains/workflow/formula-native-references.js
var record21 = (value) => value !== void 0 && nativeRecord(value);
var text6 = (value) => typeof value === "string" && !isBuilderWhitespace(value) ? value : void 0;
var exact5 = (value, name, expected) => typeof value[name] === "string" && value[name] === expected;
var noProperty = (value, ...names3) => names3.every((name) => !Object.hasOwn(value, name));
var firstProperty2 = (value, first, second) => Object.hasOwn(value, first) ? value[first] : value[second];
var last2 = (frames, kind3) => [...frames].reverse().find((frame2) => frame2.kind === kind3);
var objectData = (frames, kind3) => {
  const value = last2(frames, kind3)?.data;
  return record21(value) ? value : void 0;
};
var rawFields = (frames) => {
  const value = objectData(frames, "datalist")?.fields;
  return Array.isArray(value) ? value.filter(record21) : [];
};
function typedMember(value, name) {
  if (value === null)
    formulaNullReference();
  return value[name];
}
function typedSequence(value) {
  if (value === null)
    formulaNullReference();
  return value;
}
function uniqueListReferences(value) {
  if (value === null)
    throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
  const groups = /* @__PURE__ */ new Map();
  for (const item3 of typedSequence(value)) {
    const id10 = typedMember(item3, "id"), previous = groups.get(id10);
    if (previous)
      previous.count++;
    else
      groups.set(id10, { count: 1, value: item3 });
  }
  const unique3 = /* @__PURE__ */ new Map();
  for (const [id10, group2] of groups)
    if (group2.count === 1) {
      if (id10 === null)
        throw new NativeFormulaContextError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
      unique3.set(id10, group2.value);
    }
  return unique3;
}
function rulesObject(field3) {
  const rules2 = firstProperty2(field3, "Rules", "rules");
  if (record21(rules2))
    return rules2;
  if (typeof rules2 !== "string" || isBuilderWhitespace(rules2))
    return void 0;
  try {
    const element14 = new NativeJsonElement(rules2);
    return element14.valueKind === "Object" ? readNativeValue(element14.getRawText()) : void 0;
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    return void 0;
  }
}
function nativeFormulaNodeReference(frames, token) {
  const allowed2 = {
    event: ["SignalEvent"],
    loop: ["Loop"],
    loop_ctx: ["Loop"],
    datalist: ["ContentList"],
    task: ["CandidateTask", "MultiAssignmentTask"]
  };
  const types2 = typeof token.exprType === "string" && Object.hasOwn(allowed2, token.exprType) ? allowed2[token.exprType] : void 0;
  if (!types2)
    return true;
  const frame2 = last2(frames, "workflow.node.references");
  if (!frame2)
    return true;
  const data2 = frame2.data, id10 = text6(token.id), requireName = token.exprType !== "loop_ctx";
  if (!record21(data2) || !id10 || requireName && !text6(token.name))
    return false;
  const nodes2 = firstProperty2(data2, "Nodes", "nodes");
  if (!Array.isArray(nodes2))
    return false;
  return nodes2.some((node2) => {
    if (!record21(node2))
      return false;
    const nodeId = text6(node2.Id) ?? text6(node2.id), name = text6(node2.Name) ?? text6(node2.name), type2 = text6(node2.Type) ?? text6(node2.type);
    return !!(nodeId && name && type2 && types2.includes(type2) && id10 === nodeId && (!requireName || token.name.startsWith(name + ":")));
  });
}
function currentListField(frames, reference, codec) {
  const frame2 = last2(frames, "datalist.field"), target6 = nativeFormulaTargetField(frame2, codec);
  if (target6)
    return exact5(reference, "prop", target6.FieldName) || exact5(reference, "id", target6.InternalName) || exact5(reference, "id", target6.FieldId);
  const data2 = frame2?.data;
  if (!record21(data2))
    return false;
  return exact5(reference, "prop", text6(firstProperty2(data2, "fieldName", "FieldName"))) || exact5(reference, "id", text6(firstProperty2(data2, "internalName", "InternalName"))) || exact5(reference, "id", text6(firstProperty2(data2, "fieldId", "FieldID")));
}
function nativeFormulaListFieldReference(frames, token, codec) {
  if (currentListField(frames, token, codec))
    return false;
  return rawFields(frames).some((field3) => text6(field3.Type) && text6(field3.FieldName) && text6(field3.InternalName) && text6(field3.DisplayName) && exact5(token, "type", "expr") && exact5(token, "exprType", "list_field") && exact5(token, "valueType", field3.Type) && exact5(token, "prop", field3.FieldName) && exact5(token, "id", field3.InternalName) && exact5(token, "name", "List Fields:" + field3.DisplayName) && noProperty(token, "key", "ctx"));
}
function buildNativeFormulaContextReferences(frames, scope, contextKind = "general", codec) {
  const references2 = [];
  const addSublist = (ctx, id10, name, valueType2) => references2.push({
    source: "sublistField",
    token: { type: "expr", exprType: "variable_ctx", valueType: valueType2, id: id10, ctx, name: "Current object:" + (name ?? "") }
  });
  if (scope === "datareport") {
    const data2 = last2(frames, "datareport.component-output")?.data;
    if (data2 === null || data2 === void 0)
      return references2;
    for (const field3 of typedSequence(data2.fields)) {
      const id10 = typedMember(field3, "id"), name = typedMember(field3, "name"), valueType2 = typedMember(field3, "valueType");
      if (!text6(id10) || !text6(name) || !text6(valueType2))
        continue;
      const token = { id: id10, exprType: "list_field", type: "expr", name };
      if (nativeDataReportFieldReference(frames, token))
        references2.push({ source: "dataReportField", valueType: valueType2, token });
    }
    return references2;
  }
  if (scope === "akagent") {
    const data2 = objectData(frames, "akagent");
    if (!data2)
      return references2;
    const declared = firstProperty2(data2, "Draft", "draft"), draft2 = record21(declared) ? declared : data2;
    const variables6 = firstProperty2(draft2, "InputVariables", "inputVariables");
    if (!Array.isArray(variables6))
      return references2;
    for (const variable5 of variables6)
      if (record21(variable5)) {
        const id10 = text6(variable5.id), valueType2 = text6(variable5.type);
        if (id10 && valueType2 && ["text", "number", "boolean", "date", "file", "img", "richtext"].includes(valueType2))
          references2.push({ source: "akAgentInputVariable", token: {
            exprType: "agent_ctx",
            valueType: valueType2,
            id: id10,
            ctx: "agent_input",
            type: "expr",
            name: "Input variables:" + id10
          } });
      }
    return references2;
  }
  if (contextKind === "sublist") {
    if (scope === "list.form") {
      for (const field3 of rawFields(frames))
        if (field3.Type === "list" && text6(field3.FieldName)) {
          const variables6 = rulesObject(field3)?.["list-variables"];
          if (!Array.isArray(variables6))
            continue;
          for (const variable5 of variables6)
            if (record21(variable5) && text6(variable5.id) && text6(variable5.name) && text6(variable5.type))
              addSublist(field3.FieldName, variable5.id, variable5.name, variable5.type);
        }
    } else if (scope === "workflow.form" || scope === "list.workflow.form") {
      const data2 = last2(frames, "workflow")?.data;
      if (data2 !== null && data2 !== void 0) {
        const vars = typedMember(data2, "Variables");
        const lists = uniqueListReferences(typedMember(vars, "listref"));
        for (const variable5 of typedSequence(typedMember(vars, "basic"))) {
          if (typedMember(variable5, "type") !== "list")
            continue;
          const value = typedMember(variable5, "value"), list5 = typeof value === "string" && text6(value) ? lists.get(value) : void 0;
          if (!list5)
            continue;
          for (const field3 of typedSequence(list5.fields))
            addSublist(typedMember(variable5, "id"), typedMember(field3, "id"), typedMember(field3, "name"), typedMember(field3, "type"));
        }
      }
    }
  }
  if (!["list.field", "list.form", "list.workflow", "list.workflow.form"].includes(scope))
    return references2;
  for (const field3 of rawFields(frames))
    if (text6(field3.Type) && text6(field3.FieldName) && text6(field3.InternalName) && text6(field3.DisplayName)) {
      const token = {
        type: "expr",
        exprType: "list_field",
        valueType: field3.Type,
        prop: field3.FieldName,
        id: field3.InternalName,
        name: "List Fields:" + field3.DisplayName
      };
      if (nativeFormulaListFieldReference(frames, token, codec))
        references2.push({ source: "listField", token });
    }
  return references2;
}
function isNativeFormulaReferenceValid(frames, catalog, token, scope, contextKind, codec) {
  if (typeof token.exprType !== "string" || !nativeFormulaNodeReference(frames, token))
    return false;
  const catalogMatch = () => calculationMatchesCatalogReference(catalog, token, scope, contextKind), id10 = text6(token.id);
  if (token.exprType === "variable") {
    if (scope === "dashboard")
      return nativeFormulaFormVariableReference(frames, token, "dashboard") && catalogMatch();
    if (scope === "list.form" && (id10?.startsWith("__temp_") || id10?.startsWith("__filter_")))
      return nativeFormulaFormVariableReference(frames, token, "datalist.form") && catalogMatch();
    if (scope === "workflow.form" && id10?.startsWith("__filter_"))
      return nativeWorkflowFilterReference(frames, token) && catalogMatch();
    if ((scope === "list.form" || scope === "list.workflow.form") && (id10?.startsWith("__temp_") || id10?.startsWith("__filter_")))
      return catalogMatch();
    return nativeWorkflowVariableReference(frames, token);
  }
  if (token.exprType === "agent_ctx") {
    const names3 = ["exprType", "valueType", "id", "ctx", "type", "name"];
    return scope === "akagent" && Object.keys(token).length === names3.length && noUnexpectedProperties(token, names3) && buildNativeFormulaContextReferences(frames, "akagent").some((item3) => item3.source === "akAgentInputVariable" && names3.every((name) => text6(item3.token[name]) !== void 0 && exact5(token, name, item3.token[name]))) && catalogMatch();
  }
  if (token.exprType === "list_field")
    return (scope === "datareport" ? nativeDataReportFieldReference(frames, token) : nativeFormulaListFieldReference(frames, token, codec)) && catalogMatch();
  if (token.exprType === "variable_ctx" && contextKind === "sublist")
    return buildNativeFormulaContextReferences(frames, scope, "sublist", codec).some((item3) => item3.source === "sublistField" && ["valueType", "id", "ctx", "name"].every((name) => text6(item3.token[name]) !== void 0) && ["type", "exprType", "valueType", "id", "ctx", "name"].every((name) => exact5(token, name, item3.token[name])) && noProperty(token, "key", "prop")) && catalogMatch();
  return catalogMatch();
}
var noUnexpectedProperties = (value, names3) => Object.keys(value).every((name) => names3.includes(name));

// dist/core/domains/workflow/formula-validation.js
var record22 = (value) => nativeRecord(value);
var text7 = (value) => typeof value === "string" ? value : void 0;
var rows2 = (value) => Array.isArray(value) ? value.filter(record22) : [];
var blank3 = (value) => value === void 0 || isBuilderWhitespace(value);
var typed2 = (value, name) => value[name];
var variableName2 = (name) => name.startsWith("Workflow Variables:") ? name : "Workflow Variables:" + name;
function walk(expression, visit) {
  for (const token of rows2(expression)) {
    visit(token);
    if (token.type === "func" && Array.isArray(token.params))
      token.params.forEach((parameter) => walk(parameter, visit));
  }
}
var collectionField = (token) => token.type === "expr" && token.exprType === "variable_ctx" && token.ctx === "__ctx_coll" && token.id !== "ListDataID" && typeof token.name === "string" && token.name.startsWith("Collection item:");
function collectionAuthorized(token, state) {
  const id10 = text7(token.id), valueType2 = text7(token.valueType), name = text7(token.name);
  if (blank3(id10) || blank3(valueType2) || blank3(name))
    return false;
  if (state.intent.includes(id10) && state.intent.includes(valueType2) && state.intent.includes(name.slice("Collection item:".length)))
    return true;
  let found = false;
  if (state.existingFormula)
    walk(state.existingFormula, (candidate2) => {
      if (collectionField(candidate2) && ["id", "valueType", "name"].every((field3) => candidate2[field3] === token[field3]))
        found = true;
    });
  return found;
}
function variableIssue(frames, scope, id10, native2 = false) {
  if (blank3(id10) || ["dashboard", "list.form"].includes(scope))
    return void 0;
  if (native2)
    return nativeWorkflowVariableIssue(frames, id10);
  const vars = requiredFormulaWorkflowVariables(frames), basic = rows2(typed2(vars, "basic")), variable5 = basic.find((variable6) => typed2(variable6, "id") === id10);
  if (variable5)
    return "Workflow variable '".concat(id10, "' exists. Reference it exactly as type=expr, exprType=variable, valueType=").concat(typed2(variable5, "type"), ", id=").concat(typed2(variable5, "id"), ", name=").concat(variableName2(String(typed2(variable5, "name"))), "; do not use the ID as its display name.");
  const binding3 = basic.find((variable6) => typed2(variable6, "type") === "list" && typed2(variable6, "value") === id10);
  return binding3 ? "Listref '".concat(id10, "' is bound to Workflow list variable '").concat(typed2(binding3, "id"), "'. Reference the list value exactly as type=expr, exprType=variable, valueType=list, id=").concat(typed2(binding3, "id"), ", name=").concat(variableName2(String(typed2(binding3, "name"))), "; use the listref only to resolve its field IDs and types.") : void 0;
}
function listFieldIssue(frames, scope, token) {
  if (!["list.field", "list.form", "list.workflow", "list.workflow.form"].includes(scope))
    return void 0;
  let frame2;
  for (const candidate2 of frames)
    if (candidate2.kind === "datalist")
      frame2 = candidate2;
  const fields2 = rows2(record22(frame2?.data) ? frame2.data.fields : void 0).filter((field4) => ["Type", "FieldName", "InternalName", "DisplayName"].every((name) => !blank3(text7(field4[name]))));
  const matches6 = fields2.filter((field4) => ["id", "prop"].some((name) => !blank3(text7(token[name])) && ["FieldID", "FieldName", "InternalName"].some((fieldName4) => token[name] === field4[fieldName4])) || !blank3(text7(token.name)) && [field4.DisplayName, "List Fields:" + field4.DisplayName].includes(token.name));
  if (matches6.length !== 1)
    return void 0;
  const field3 = matches6[0];
  return "List field '".concat(field3.DisplayName, "' exists (FieldID=").concat(text7(field3.FieldID) ?? "", "). Reference it exactly as type=expr, exprType=list_field, valueType=").concat(field3.Type, ", prop=").concat(field3.FieldName, ", id=").concat(field3.InternalName, ", name=List Fields:").concat(field3.DisplayName, "; use FieldName as prop and InternalName as id, and never use FieldID as the Formula id.");
}
function validateWorkflowFormulaFunctionSemantics(expression, path = "$") {
  if (!Array.isArray(expression))
    return [];
  for (let i = 0; i < expression.length; i++) {
    const token = expression[i];
    if (!record22(token) || token.type !== "func" || !Array.isArray(token.params))
      continue;
    const source2 = token.params[0], reference = Array.isArray(source2) && source2.length === 1 ? source2[0] : void 0;
    if (token.func === "getAttr" && record22(reference) && reference.type === "expr" && reference.exprType === "variable" && reference.valueType === "lookup")
      return [{ code: "LOOKUP_FIELD_REQUIRES_LIST_LOOKUP", path: "".concat(path, "[").concat(i, "].params[0]"), message: "A Workflow lookup variable identifies a selected Data List record; it is not a generic object. Use listLookup with the trusted lookup list identity, selected-record filter, exact source field metadata, and required default value. Do not use getAttr to read a field from a lookup variable." }];
    for (let j = 0; j < token.params.length; j++) {
      const issues = validateWorkflowFormulaFunctionSemantics(token.params[j], "".concat(path, "[").concat(i, "].params[").concat(j, "]"));
      if (issues.length)
        return issues;
    }
  }
  return [];
}
var WorkflowFormulaValidator = class {
  targetFieldCodec;
  schema;
  rawSchema;
  catalog;
  functions;
  operators;
  functionSchemas;
  constructor(snapshot, targetFieldCodec) {
    this.targetFieldCodec = targetFieldCodec;
    validateResourceContents([snapshot.resultSchema, snapshot.catalog, snapshot.functionIndex, ...snapshot.functionSchemas]);
    requireValue(snapshot.resultSchema.relativePath === "agents/workflow-agent/formula-agent/schemas/result.schema.json" && snapshot.catalog.relativePath === "schemas/workflow/formula/schema.json" && snapshot.functionIndex.relativePath === "schemas/workflow/function/index.json" && [snapshot.resultSchema, snapshot.catalog, snapshot.functionIndex, ...snapshot.functionSchemas].every((resource8) => resource8.kind === "Schema"), "FormulaSnapshotBindingMismatch", "snapshot");
    this.schema = compileNativeJsonSchema(JSON.parse(snapshot.resultSchema.content));
    this.rawSchema = compileNativeJsonSchemaRaw(snapshot.resultSchema.content);
    this.catalog = deepFreeze(JSON.parse(snapshot.catalog.content));
    const index2 = deepFreeze(object(JSON.parse(snapshot.functionIndex.content), "functionIndex"));
    const functions = /* @__PURE__ */ new Map();
    for (const group2 of Object.values(object(index2.functionGroups, "functionGroups"))) {
      for (const definition of rows2(record22(group2) ? group2.functions : void 0)) {
        const name = text7(definition.name);
        if (name && !functions.has(name))
          functions.set(name, definition);
      }
    }
    this.functions = functions;
    this.operators = new Set(rows2(record22(this.catalog) ? objOperators(this.catalog) : void 0).map((item3) => String(item3.op)));
    this.functionSchemas = deepFreeze(Object.fromEntries(snapshot.functionSchemas.map((resource8) => {
      const path = /^schemas\/workflow\/function\/([^/]+)\/schema.json$/.exec(resource8.relativePath);
      requireValue(path, "FormulaFunctionSchemaBindingMismatch", resource8.relativePath);
      return [path[1], JSON.parse(resource8.content)];
    })));
  }
  validate(expression, frames, state) {
    assertJson(expression);
    assertJson(frames);
    assertJson(state);
    const schema3 = this.schema.evaluateList(expression);
    if (!schema3.valid)
      return [{ code: "EXPRESSION_SCHEMA_INVALID", path: "$", message: schema3.diagnostics.flatMap((detail) => Object.values(detail.errors)).join("; ") }];
    return this.validateSemantics(expression, frames, state, resolveFormulaScope(frames));
  }
  /** Native Submit stages; target fields consume the shared complete DataListFieldDefinition codec. */
  evaluateNativeSubmission(expression, frames, state) {
    const singletons = normalizeNativeWorkflowFormula(expression, []);
    if (!singletons.accepted)
      return singletons;
    const parsedFrames = prepareNativeFormulaFrames(frames);
    const normalized2 = normalizeNativeWorkflowFormula(singletons.definition, parsedFrames);
    if (!normalized2.accepted)
      return normalized2;
    const shape2 = JSON.parse(this.rawSchema.evaluateListJson(normalized2.definition.getRawText()));
    if (!shape2.valid)
      return { accepted: false, issues: [{
        code: "EXPRESSION_SCHEMA_INVALID",
        path: "$",
        message: shape2.diagnostics.flatMap((detail) => Object.values(detail.errors)).join("; ")
      }] };
    const expressionValues = readNativeValue(normalized2.definition.getRawText());
    const order = validateCalculationTokenOrder(expressionValues);
    if (order.length)
      return { accepted: false, issues: order };
    const scope = resolveNativeFormulaScope(parsedFrames, frames);
    const semanticState = { ...state, existingFormula: state.existingFormula === null ? void 0 : readNativeValue(state.existingFormula.getRawText()) };
    const issues = this.validateSemantics(expressionValues, parsedFrames, semanticState, scope, true);
    return issues.length ? { accepted: false, issues } : normalized2;
  }
  validateSemantics(expression, frames, state, scope, native2 = false) {
    if (!native2) {
      const order = validateCalculationTokenOrder(expression);
      if (order.length)
        return order;
    }
    const contextKind = resolveFormulaContextKind(frames), issues = [];
    const vars = rows2(typed2(formulaWorkflowVariables(frames), "basic"));
    const basic = /* @__PURE__ */ new Map();
    const duplicates = /* @__PURE__ */ new Set();
    for (const variable5 of vars) {
      const id10 = typed2(variable5, "id");
      if (basic.has(id10))
        duplicates.add(id10);
      else
        basic.set(id10, variable5);
    }
    for (const id10 of duplicates)
      basic.delete(id10);
    const add = (code, message) => issues.push({ code, path: "$", message });
    const display = (value) => native2 ? value ?? "" : value;
    walk(expression, (token) => {
      const id10 = text7(token.id), exprType = text7(token.exprType), variable5 = basic.get(id10);
      if (token.type === "expr" && exprType !== "variable" && variable5)
        add("WORKFLOW_VARIABLE_KIND_MISMATCH", "Workflow variable '".concat(id10, "' exists and must be referenced as type=expr, exprType=variable, valueType=").concat(display(typed2(variable5, "type")), ", id=").concat(display(typed2(variable5, "id")), ", name=").concat(native2 ? nativeFormulaWorkflowName(variable5.name) : variableName2(String(typed2(variable5, "name"))), "; do not reinterpret its valueType '").concat(display(typed2(variable5, "type")), "' as exprType '").concat(exprType ?? "", "'."));
      else if (collectionField(token) && !collectionAuthorized(token, state))
        add("COLLECTION_ITEM_FIELD_NOT_AUTHORIZED", "Collection item field references must be backed by exact field metadata from the current Formula intent or preserved unchanged from ExistingFormula. No matching evidence was found for id='".concat(id10 ?? "", "', name='").concat(text7(token.name) ?? "", "', valueType='").concat(text7(token.valueType) ?? "", "'. The caller must provide the exact id, name, and valueType; do not invent field identifiers or infer missing metadata."));
      else if (token.type === "expr" && !this.referenceValid(frames, token, scope, contextKind, native2)) {
        const variableMessage = exprType === "variable" ? variableIssue(frames, scope, id10, native2) : void 0;
        const fieldMessage = exprType === "list_field" ? listFieldIssue(frames, scope, token) : void 0;
        add(variableMessage ? "VARIABLE_NOT_AVAILABLE" : fieldMessage ? "LIST_FIELD_REFERENCE_MISMATCH" : exprType === "variable" ? "VARIABLE_NOT_AVAILABLE" : "REFERENCE_SCHEMA_NOT_MATCHED", variableMessage ?? fieldMessage ?? (exprType === "variable" ? "Workflow variable '".concat(id10 ?? "", "' is not available in the inherited Workflow Context.") : "Reference '".concat(id10 ?? "", "' does not match an element template available for Formula scope '").concat(scope, "' and context '").concat(contextKind, "'.")));
      } else if (token.type === "op" && !this.operators.has(String(token.op)))
        add("OPERATOR_NOT_AVAILABLE", "Operator '".concat(token.op, "' is not available in the Formula Catalog."));
      else if (token.type === "func") {
        const name = String(token.func), functionDefinition = this.functions.get(name);
        if (!functionDefinition)
          add("FUNCTION_NOT_INDEXED", "Function '".concat(name, "' is not present in the authoritative index."));
        else if (!Array.isArray(functionDefinition.scope) || !functionDefinition.scope.includes(scope))
          add("FUNCTION_SCOPE_NOT_SUPPORTED", "Function '".concat(name, "' does not support scope '").concat(scope, "'."));
        if (state.loadedFunctions === null)
          formulaNullReference();
        if (!state.loadedFunctions.includes(name))
          add("FUNCTION_RESOURCE_NOT_LOADED", "Call formula_get_resources for function '".concat(name, "' before submitting it."));
      }
    });
    if (issues.length)
      return issues;
    const semantics = validateWorkflowFormulaFunctionSemantics(expression);
    return semantics.length ? semantics : validateCalculationFunctionSignatures(expression, this.functionSchemas);
  }
  referenceValid(frames, token, scope, contextKind, native2) {
    if (native2)
      return isNativeFormulaReferenceValid(frames, this.catalog, token, scope, contextKind, this.targetFieldCodec);
    return isFormulaReferenceValid(frames, this.catalog, token, scope, contextKind);
  }
};
function objOperators(catalog) {
  const literals = catalog.literalsAndOperators;
  return record22(literals) && record22(literals.properties) && record22(literals.properties.operators) ? literals.properties.operators.enum : void 0;
}

// dist/core/domains/list/fields.js
function hasCalculatedFieldFormula(intent3) {
  const rules2 = intent3.rules;
  if (!rules2 || typeof rules2 !== "object" || Array.isArray(rules2))
    return false;
  const result2 = rules2.calculated_result;
  const type2 = result2 && typeof result2 === "object" && !Array.isArray(result2) ? result2.type : result2;
  return Array.isArray(rules2.calculated) && rules2.calculated.length > 0 && ["input", "text", "textarea", "number", "currency", "datetime", "boolean"].some((value) => value === type2);
}
function validateCalculatedFieldFormulas(formulas, all, resources3) {
  if (!formulas.length)
    return;
  const schema3 = (path) => requireFixedResource(resources3, path, "Schema");
  const functionSchemas = resources3.filter((resource8) => /^schemas\/workflow\/function\/[^/]+\/schema\.json$/.test(resource8.relativePath));
  const validator2 = new WorkflowFormulaValidator({
    resultSchema: schema3("agents/workflow-agent/formula-agent/schemas/result.schema.json"),
    catalog: schema3("schemas/workflow/formula/schema.json"),
    functionIndex: schema3("schemas/workflow/function/index.json"),
    functionSchemas
  });
  const loadedFunctions = functionSchemas.map((resource8) => resource8.relativePath.split("/")[3]);
  for (const { fieldId, internalName, expression } of formulas) {
    const fields2 = all.filter((value) => object(value, "field").FieldID !== fieldId);
    const issues = validator2.validate(expression, [{ kind: "datalist", data: { fields: fields2 } }], { loadedFunctions, intent: "" });
    const issue3 = issues[0];
    if (issue3)
      throw new ListFieldFormulaError("ListFieldFormulaInvalid", internalName, issue3.code, issue3.path);
  }
}
function selectFieldAdditions(definitions, intents) {
  const additions = [], skipped = [];
  for (const intent3 of intents) {
    const matches6 = definitions.filter((value) => {
      const f = object(value, "field");
      return f.FieldID === intent3.fieldId || String(f.DisplayName).toLowerCase() === intent3.displayName.toLowerCase() || String(f.InternalName).toLowerCase() === intent3.internalName.toLowerCase();
    });
    requireValue(matches6.length <= 1, "AmbiguousExistingField", "field");
    if (!matches6.length) {
      additions.push(structuredClone(intent3));
      continue;
    }
    const field3 = object(matches6[0], "existing");
    skipped.push({ intent: structuredClone(intent3), existing: structuredClone(matches6[0]), reason: field3.Type === intent3.type && field3.FieldType === DATA_LIST_FIELD_METADATA[intent3.type]?.[0] ? "AlreadyExists" : "ExistingTypeOrIdentityMismatch" });
  }
  return deepFreeze({ additions, skipped });
}
function prepareFields(input2, lookupSources = []) {
  exact(input2, ["target", "baseline", "additions", "approved", "resources"], ["currentTime", "timeZone"], "fields");
  assertJson(input2);
  requireValue(input2.target.listType === 1 || input2.target.listType === 16, "UnsupportedListType", "target");
  exact(input2.baseline, ["definitions", "contentHash"], [], "baseline");
  requireValue(Array.isArray(input2.baseline.definitions) && input2.additions.length > 0, "EmptyFieldsBatch", "additions");
  const required3 = [...new Set(input2.additions.map((a) => a.type))].flatMap((type2) => [
    ["samples/datalist/field/".concat(type2, "/default.json"), "Sample"],
    ["schemas/datalist/field/".concat(type2, "/schema.json"), "Schema"]
  ]);
  if (input2.target.listType === 16)
    required3.push([DOCUMENT_SAMPLE_PATH, "Sample"]);
  requireFixedResources(input2.resources, required3);
  const existing = structuredClone(input2.baseline.definitions), all = [...existing], added = [];
  if (input2.target.listType === 16) {
    requireValue(input2.resources.some((r) => r.relativePath === DOCUMENT_SAMPLE_PATH) && DOCUMENT_BUILTIN_NAMES.every((n) => existing.some((f) => object(f, "field").InternalName === n)), "DocumentNativeFieldContextRequired", "baseline/resources");
  }
  const seen = new Map(["FieldID", "FieldName", "InternalName", "DisplayName"].map((k) => [k, /* @__PURE__ */ new Set()]));
  for (const f of existing) {
    const value = object(f, "baseline.field");
    for (const [key2, set2] of seen) {
      const v = text(value[key2], key2).toLowerCase();
      requireValue(!set2.has(v), "DuplicateExistingField", key2);
      set2.add(v);
    }
  }
  for (const intent3 of input2.additions) {
    exact(intent3, ["fieldId", "displayName", "internalName", "type"], ["defaultValue", "isUnique", "rules", "generatedIds"], "addition");
    int64(intent3.fieldId);
    requireValue(input2.target.listType !== 16 || !DOCUMENT_BUILTIN_NAMES.some((n) => n.toLowerCase() === intent3.internalName.toLowerCase()), "DocumentBuiltinFieldProtected", "InternalName");
    const { fieldId, generatedIds, ...change } = intent3;
    const approval = input2.approved.filter((value) => {
      const approvedChange = { ...value };
      delete approvedChange.fieldId;
      delete approvedChange.generatedIds;
      return canonicalJson(approvedChange) === canonicalJson(change);
    });
    requireValue(approval.length === 1, "FieldOutsideApprovedScope", "addition");
    const calculated = change.type === "calculated-column";
    if (calculated && !hasCalculatedFieldFormula(change))
      throw new ListFieldFormulaError("ListFieldFormulaDefinitionRequired", change.internalName, "FORMULA_OR_RESULT_TYPE_MISSING");
    const result2 = configureDataListFields({
      fields: all,
      changes: [change],
      resources: input2.resources,
      allocations: [{ fieldId, ...generatedIds ? { uuids: generatedIds } : {} }],
      createOnly: true,
      allowCalculatedFormula: calculated,
      dateContext: { currentTime: input2.currentTime, timeZone: input2.timeZone },
      lookupSources
    });
    const field3 = { ...result2.configured[0], ListID: input2.target.listId };
    for (const [key2, set2] of seen) {
      const v = text(field3[key2], key2).toLowerCase();
      requireValue(!set2.has(v), "DuplicateFieldIdentity", key2);
      set2.add(v);
    }
    added.push(field3);
    all.push(field3);
  }
  requireValue(canonicalJson(existing) === canonicalJson(input2.baseline.definitions), "ExistingFieldsChanged", "baseline");
  validateCalculatedFieldFormulas(added.filter((field3) => field3.Type === "calculated-column").map((field3) => ({
    fieldId: field3.FieldID,
    internalName: field3.InternalName,
    expression: object(field3.Rules, "Rules").calculated
  })), all, input2.resources);
  const built = candidate({ objectKind: "Fields", operation: "Create", target: input2.target, definition: { Upserts: added }, changedPaths: ["/Upserts"], references: [], resources: input2.resources });
  return deepFreeze({
    kind: "PreparedFields",
    candidate: built,
    baseline: structuredClone(input2.baseline),
    existing,
    added,
    diff: added.map((f, i) => ({ path: "/Upserts/".concat(i), fieldId: f.FieldID, fieldName: f.FieldName }))
  });
}

// dist/core/domains/list/form-validation.js
var record23 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var string4 = (value) => typeof value === "string" ? value : void 0;
var nonblank5 = (value) => !!value?.trim();
function validateDataListFormDefinition(value, fields2, resources3, publicForm3 = false, isNew = false) {
  assertJson(value);
  const definition = normalizeNewFormDefinition(value, isNew);
  if (!Array.isArray(definition.children))
    return { valid: false, errors: ["Form must contain children."], definition };
  requireFixedResource(resources3, publicForm3 ? "schemas/datalist/publicform/form/schema.json" : "schemas/datalist/form/schema.json", "Schema");
  const fieldsByName2 = new Map(fields2.map((field3) => [field3.FieldName, field3.FieldID])), fieldIds = new Set(fields2.map((field3) => field3.FieldID));
  function readSublist(value2) {
    if (typeof value2 === "string") {
      try {
        value2 = JSON.parse(value2);
      } catch (error2) {
        if (!(error2 instanceof SyntaxError))
          throw error2;
        return /* @__PURE__ */ new Set();
      }
    }
    return new Set(record23(value2) && Array.isArray(value2["list-variables"]) ? value2["list-variables"].filter(record23).map((entry) => string4(entry.field) ?? string4(entry.id)).filter(nonblank5) : []);
  }
  const sublists = /* @__PURE__ */ new Map();
  for (const field3 of fields2)
    if (field3.Type === "list" && !sublists.has(field3.FieldName))
      sublists.set(field3.FieldName, readSublist(field3.Rules));
  function variableIds(property2) {
    return new Set(Array.isArray(definition[property2]) ? definition[property2].filter(record23).map((variable5) => string4(variable5.id)).filter(nonblank5) : []);
  }
  const temporary = variableIds("tempVars"), filters = variableIds("filterVars");
  const errors = validateFormControlStructure(definition.children, "$['children']");
  function bindings(controls3, path, current) {
    controls3.forEach((control, index2) => {
      if (!record23(control))
        return;
      const location = "".concat(path, "[").concat(index2, "]"), binding3 = string4(control.binding), fieldId = string4(control.fieldID);
      if (binding3 !== void 0 && !fieldsByName2.has(binding3) && !current?.has(binding3) && !(binding3.startsWith("__temp_") ? temporary.has(binding3.slice(7)) : binding3.startsWith("__filter_") && filters.has(binding3.slice(9))))
        errors.push("".concat(location, " binding '").concat(binding3, "' is not a trusted Data List FieldName."));
      if (fieldId !== void 0 && !fieldIds.has(fieldId))
        errors.push("".concat(location, " fieldID '").concat(fieldId, "' is not a trusted Data List FieldID."));
      if (isNew && !publicForm3 && binding3 !== void 0 && !current?.has(binding3) && fieldsByName2.has(binding3) && fieldId !== fieldsByName2.get(binding3))
        errors.push("".concat(location, " fieldID must match the Data List field bound to '").concat(binding3, "'."));
      if (Array.isArray(control.children))
        bindings(control.children, "".concat(location, "['children']"), control.type === "list" ? binding3 !== void 0 ? sublists.get(binding3) : void 0 : current);
    });
  }
  bindings(definition.children, "$['children']");
  function validateVariables(property2) {
    const values3 = definition[property2];
    if (values3 == null)
      return;
    if (!Array.isArray(values3)) {
      errors.push("$['".concat(property2, "'] must be an array or null."));
      return;
    }
    const seen = /* @__PURE__ */ new Set();
    for (const value2 of values3) {
      const id10 = record23(value2) ? string4(value2.id) : void 0;
      if (!nonblank5(id10) || seen.has(id10))
        errors.push("$['".concat(property2, "'] contains a missing or duplicate id."));
      else
        seen.add(id10);
    }
  }
  validateVariables("tempVars");
  if (publicForm3) {
    if (Array.isArray(definition.filterVars) && !definition.filterVars.length)
      delete definition.filterVars;
    else if (definition.filterVars != null)
      errors.push("Public Forms do not support filterVars.");
  } else
    validateVariables("filterVars");
  const supplied = definition.actions;
  if (supplied != null && !Array.isArray(supplied))
    errors.push("$['actions'] must be an array or null.");
  else {
    let collect2 = function(controls3) {
      for (const control of controls3) {
        if (!record23(control))
          continue;
        const nested2 = record23(control.attrs) ? control.attrs.actions : void 0;
        if (Array.isArray(nested2)) {
          for (const action2 of nested2)
            if (record23(action2) && nonblank5(string4(action2.id)))
              ids.add(String(action2.id));
        }
        if (Array.isArray(control.children))
          collect2(control.children);
      }
    }, references2 = function(controls3, path) {
      controls3.forEach((control, index2) => {
        if (!record23(control))
          return;
        const location = "".concat(path, "[").concat(index2, "]"), action2 = record23(control.attrs) ? string4(control.attrs.control_action) : void 0;
        if (nonblank5(action2) && !ids.has(action2))
          errors.push("".concat(location, ".attrs.control_action must reference an Action in actions."));
        if (Array.isArray(control.children))
          references2(control.children, "".concat(location, "['children']"));
      });
    };
    const actions2 = Array.isArray(supplied) ? supplied : void 0;
    if (actions2) {
      for (const action2 of actions2)
        if (!record23(action2) || action2.id == null || record23(action2.id) || Array.isArray(action2.id))
          errors.push("Each Action must be an object with an id.");
    }
    const ids = new Set(actions2?.filter(record23).map((action2) => string4(action2.id)).filter(nonblank5) ?? []);
    collect2(definition.children);
    references2(definition.children, "$['children']");
    if (record23(definition.formAction)) {
      const formAction = definition.formAction;
      if (publicForm3 && formAction.onReject != null)
        errors.push("Public Forms do not support formAction.onReject.");
      for (const trigger of ["onLoad", "onSubmit", "onReject"]) {
        const id10 = string4(formAction[trigger]);
        if (nonblank5(id10) && !actions2?.some((action2) => record23(action2) && action2.id === id10))
          errors.push("formAction.".concat(trigger, " must reference an Action in actions."));
      }
    }
  }
  return { valid: !errors.length, errors, definition };
}
function requireVerifiedWorkflowFormActions(candidate2, baseline) {
  function readTargets(layout2) {
    const targets = /* @__PURE__ */ new Map();
    function collect2(actions2, scope) {
      if (!Array.isArray(actions2))
        return;
      for (const action2 of actions2) {
        if (!record23(action2) || !Array.isArray(action2.steps))
          continue;
        for (const step of action2.steps) {
          if (!record23(step) || step.type !== "wf")
            continue;
          const attrs = record23(step.attrs) ? step.attrs : {};
          const fields2 = record23(attrs.wf_fields) ? attrs.wf_fields : {};
          const rules2 = Array.isArray(fields2.Rules) ? fields2.Rules.map((rule) => {
            if (!record23(rule))
              return canonicalJson(rule);
            const binding3 = { ...rule };
            delete binding3.idx;
            return canonicalJson(binding3);
          }).sort() : [];
          const identity2 = canonicalJson([scope, action2.id ?? null]);
          const signature = canonicalJson([
            attrs.WorkflowType ?? null,
            attrs.wf_key ?? null,
            attrs.procKey ?? null,
            fields2.defKey ?? null,
            rules2
          ]);
          const entries2 = targets.get(identity2) ?? [];
          entries2.push(signature);
          targets.set(identity2, entries2);
        }
      }
    }
    if (record23(layout2)) {
      collect2(layout2.actions, "form");
      for (const control of controlTreeNodes(layout2)) {
        if (record23(control.attrs))
          collect2(control.attrs.actions, canonicalJson(["control", control.id ?? null]));
      }
    }
    return targets;
  }
  const previous = readTargets(baseline);
  for (const [action2, signatures] of readTargets(candidate2)) {
    const existing = previous.get(action2) ?? [];
    for (const signature of signatures) {
      const index2 = existing.indexOf(signature);
      requireValue(index2 >= 0, "PublishedWorkflowActionDependencyUnavailable", "LayoutView");
      existing.splice(index2, 1);
    }
  }
}

// dist/core/domains/form/identities.js
var record24 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function formIdAllocator(ids) {
  let index2 = 0;
  return () => {
    requireValue(index2 < ids.length, "FormIdAllocationRequired", "ids[".concat(index2, "]"));
    return text(ids[index2++], "allocatedFormId");
  };
}
function regenerateFormSampleIds(value, nextId) {
  if (Array.isArray(value))
    value.forEach((child2) => regenerateFormSampleIds(child2, nextId));
  else if (record24(value)) {
    if (Object.hasOwn(value, "id") && !Object.hasOwn(value, "exprType"))
      value.id = nextId();
    Object.values(value).forEach((child2) => regenerateFormSampleIds(child2, nextId));
  }
}
function regenerateInsertedControlIds(value, nextId) {
  if (Array.isArray(value))
    value.forEach((child2) => regenerateInsertedControlIds(child2, nextId));
  else if (record24(value)) {
    value.id = nextId();
    if (Array.isArray(value.children))
      regenerateInsertedControlIds(value.children, nextId);
  }
}

// dist/core/domains/list/form-state.js
var LIST_FORM_SECTION_SAMPLE = "samples/dashboard/layout/section-template-1-column-w-grid.json";
var PUBLIC_FORM_SECTION_SAMPLE = "samples/dashboard/layout/section-template-1-column.json";
var record25 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var optionalString2 = (value) => typeof value === "string" ? value : null;
function summarize(value) {
  if (Array.isArray(value))
    return value.map(summarize);
  if (!record25(value) || !Object.hasOwn(value, "type"))
    return {};
  return {
    id: optionalString2(value.id),
    type: optionalString2(value.type),
    label: value.label ?? null,
    nv_label: optionalString2(value.nv_label),
    binding: optionalString2(value.binding),
    fieldID: optionalString2(value.fieldID),
    isSystem: typeof value.isSystem === "boolean" ? value.isSystem : null,
    children: Array.isArray(value.children) ? value.children.map(summarize) : []
  };
}
function initializeDataListForm(title, description, publicForm3, resources3, ids) {
  requireFormMutation(hasNativeFormText(title), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'title')");
  const path = publicForm3 ? "samples/datalist/publicform/form/default.json" : "samples/datalist/form/default.json";
  const definition = structuredClone(object(JSON.parse(requireFixedResource(resources3, path, "Sample").content), path));
  regenerateFormSampleIds(definition, typeof ids === "function" ? ids : formIdAllocator(ids));
  definition.title = trimNativeFormText(title);
  if (publicForm3) {
    let visit = function(value) {
      if (Array.isArray(value)) {
        value.forEach(visit);
        return;
      }
      if (!record25(value))
        return;
      const heading = typeof value.nv_label === "string" ? headings.get(value.nv_label) : void 0;
      if (heading !== void 0 && record25(value.attrs ?? null) && record25(value.attrs.headc ?? null)) {
        const head = value.attrs.headc;
        if (record25(head.title ?? null))
          head.title.value = heading;
        else
          head.value = heading;
        headings.delete(String(value.nv_label));
      }
      Object.values(value).forEach(visit);
    };
    const headings = /* @__PURE__ */ new Map([["public_form_title_text", definition.title], ["public_form_description", description == null ? "" : trimNativeFormText(description)]]);
    visit(definition.children ?? null);
  }
  return { definition, content: { initialized: true, title: definition.title, controls: summarize(definition.children ?? null) } };
}
function listFormPlacementHint(parentMissing, ownerId) {
  if (parentMissing)
    return "Read form_get_controls and copy the exact parentControlId from the intended container. Do not retry the missing ID or fall back to the root.";
  if (typeof ownerId === "string" && ownerId.length > 0 && ownerId.length <= 128)
    return "Verify the anchor's direct parent with form_get_controls. If intended, retry with parentControlId '".concat(ownerId, "'.");
  return "Read form_get_controls and use an exact direct-child anchor of the intended parent. Omit parentControlId for a root sibling.";
}
function insertDataListFormControls(value, controls3, ids, insertion2 = {}) {
  requireValue(controls3.length > 0, "EmptyFormControls", "At least one control is required.");
  requireFormMutation(insertion2.beforeControlId == null || insertion2.afterControlId == null, "Provide at most one insertion anchor.");
  const definition = structuredClone(object(value, "form")), root = formRoot(definition), children3 = root.children;
  let target6 = children3;
  if (hasNativeFormText(insertion2.parentControlId)) {
    const parent = findFormControl(children3, trimNativeFormText(insertion2.parentControlId), root)?.control;
    if (!parent)
      throw new FormMutationError("Data List Form parent control '".concat(insertion2.parentControlId, "' was not found."), "tool_operation_invalid", { retryable: true, hint: listFormPlacementHint(true) });
    if (!Array.isArray(parent.children))
      parent.children = [];
    target6 = parent.children;
  }
  let index2 = target6.length;
  const anchor2 = insertion2.beforeControlId ?? insertion2.afterControlId;
  if (hasNativeFormText(anchor2)) {
    index2 = target6.findIndex((child2) => record25(child2) && child2.id === trimNativeFormText(anchor2));
    if (index2 < 0) {
      const owner = findFormControl(children3, trimNativeFormText(anchor2), root)?.parent;
      throw new FormMutationError("Data List Form insertion anchor '".concat(anchor2, "' was not found under the target parent."), "tool_operation_invalid", { retryable: true, hint: listFormPlacementHint(false, owner !== root ? owner?.id : void 0) });
    }
    if (insertion2.beforeControlId == null)
      index2++;
  }
  const nextId = formIdAllocator(ids), added = [];
  for (const value2 of controls3) {
    let collect2 = function(node2) {
      if (hasNativeFormText(node2.id) && Array.isArray((record25(node2.attrs ?? null) ? node2.attrs : {})["list-fields"]))
        owners.push({ control: node2, id: node2.id });
      if (Array.isArray(node2.children)) {
        for (const child2 of node2.children)
          if (record25(child2))
            collect2(child2);
      }
    };
    const control = structuredClone(object(value2, "control"));
    const owners = [];
    collect2(control);
    regenerateInsertedControlIds(control, nextId);
    for (const owner of owners) {
      const attrs = owner.control.attrs;
      for (const field3 of attrs["list-fields"]) {
        if (!record25(field3) || !record25(field3.control ?? null))
          continue;
        const editor = field3.control.attrs;
        if (record25(editor ?? null) && editor.list_control_id === owner.id)
          editor.list_control_id = owner.control.id;
      }
    }
    added.push(String(control.id));
    target6.splice(index2++, 0, control);
  }
  return { definition, content: { added, parentControlId: insertion2.parentControlId ?? null } };
}
function insertDataListFormFields(value, fields2, references2, allocations, insertedIds, insertion2 = {}, workflowForm = false, readonlyOverride, properties2 = []) {
  requireFormMutation(references2.length > 0, "At least one Data List field is required. (Parameter 'fields')");
  requireValue(allocations.length === references2.length, "InvalidFormFieldAllocations", "fields/allocations");
  requireFormMutation(Array.isArray(properties2), "properties must be a JSON array. (Parameter 'properties')");
  const propertyOverrides = [];
  for (const property2 of properties2) {
    requireFormMutation(record25(property2) && typeof property2.path === "string" && Object.hasOwn(property2, "value"), "Each property must contain path and value. (Parameter 'properties')");
    const path = property2.path === "/label" ? "/label_cus" : property2.path;
    requireFormMutation(path === "/readonly" || path === "/label_cus", "Supported property paths are /readonly and /label_cus. (Parameter 'properties')");
    requireFormMutation(path !== "/readonly" || typeof property2.value === "boolean", "/readonly requires a boolean value. (Parameter 'properties')");
    requireFormMutation(path !== "/label_cus" || typeof property2.value === "string", "/label_cus requires a string value. (Parameter 'properties')");
    propertyOverrides.push({ path, value: property2.value });
  }
  const resolved = [];
  const controls3 = references2.map((reference, index2) => {
    const field3 = resolveDataListFormField(fields2, reference), allocation = allocations[index2];
    const control = workflowForm ? dataListWorkflowFieldControl(field3, allocation.controlId) : dataListFieldControl(field3, allocation.controlId, formIdAllocator(allocation.uuids ?? []));
    if (workflowForm) {
      control.nv_label = "field_".concat(field3.FieldName);
      if (["textarea", "richtext", "list", "collection", "comments", "kanban", "gantt", "table-v2"].includes(field3.Type)) {
        const attrs = control.attrs;
        if (!record25(attrs.common ?? null))
          attrs.common = {};
        attrs.common.grid = { position: [null, { type: "2", cStart: 1, cEnd: -1 }] };
      }
    }
    if (readonlyOverride != null)
      control.readonly = readonlyOverride;
    for (const property2 of propertyOverrides)
      control[property2.path.slice(1)] = structuredClone(property2.value);
    if (Object.hasOwn(control, "label_cus")) {
      delete control.label_var;
      if (!hasNativeFormText(optionalString2(control.label_cus)))
        delete control.label_cus;
    }
    resolved.push({ reference, field: field3.InternalName, fieldName: field3.FieldName });
    return control;
  });
  const result2 = insertDataListFormControls(value, controls3, insertedIds, insertion2);
  return { definition: result2.definition, content: { added: result2.content.added, fields: resolved, parentControlId: insertion2.parentControlId ?? null } };
}

// dist/core/domains/list/form.js
function sample(resources3, path) {
  return structuredClone(object(JSON.parse(resources3.get(path).content), path));
}
function prepareFormFieldInsertion(input2) {
  exact(input2, ["target", "baseline", "contentControlId", "controlIds", "fields", "resources"], ["fieldControlIds", "trustedValidationFields"], "FormFieldInsertion");
  const { target: target6, baseline, fields: fields2 } = input2;
  requireValue((target6.listType === 1 || target6.listType === 16) && baseline.LayoutID === target6.objectId && Array.isArray(fields2), "FormOutsideScope", "target/fields");
  const required3 = [[LIST_FORM_SECTION_SAMPLE, "Sample"]];
  if (target6.listType === 16)
    required3.push([DOCUMENT_SAMPLE_PATH, "Sample"]);
  const fixed2 = requireFixedResources(input2.resources, required3);
  const definition = structuredClone(baseline), existing = controlTreeNodes(definition.LayoutView), content = existing.filter((c) => c.id === input2.contentControlId);
  requireValue(content.length === 1 && content[0].type === "container" && content[0].nv_label === "content" && Array.isArray(content[0].children) && content[0].children.length === 0, "FormInsertionRequiresEmptyContent", "contentControlId");
  const section = sample(fixed2, LIST_FORM_SECTION_SAMPLE), sectionItems = controlTreeNodes(section);
  const grid = sectionItems.filter((c) => c.nv_label === "section_content_grid"), heading = sectionItems.filter((c) => c.nv_label === "section_title_text");
  requireValue(grid.length === 1 && heading.length === 1, "NativeTemplateMismatch", "section");
  const ids = [...existing.map((c) => String(c.id)), ...input2.controlIds];
  requireValue(input2.controlIds.length === sectionItems.length + fields2.length && new Set(ids).size === ids.length && input2.controlIds.every((id10) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id10)), "InvalidControlIds", "controlIds");
  sectionItems.forEach((c, i) => c.id = input2.controlIds[i]);
  grid[0].children = fields2.map((f, i) => {
    requireValue(f.field.ListID === target6.listId, "FieldOwnerMismatch", "ListID");
    return fieldControl(f, input2.controlIds[sectionItems.length + i], input2.fieldControlIds?.[i]);
  });
  object(object(object(heading[0].attrs, "attrs").headc, "headc").title, "title").value = baseline.Title;
  const locate = (value, path2) => {
    if (!value || typeof value !== "object")
      return;
    if (value === content[0])
      return path2 + "/children";
    for (const [key2, child2] of Object.entries(value)) {
      const found = locate(child2, path2 + "/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"));
      if (found)
        return found;
    }
  };
  const path = locate(definition.LayoutView, "/LayoutView");
  requireValue(typeof path === "string" && path.startsWith("/LayoutView/children/"), "FormOutsideScope", "contentControlId");
  content[0].children = [section];
  checkedFormLayout(definition, fields2, input2.resources, input2.trustedValidationFields, false, baseline.IsItemPerm);
  return deepFreeze({ definition, candidate: candidate({
    objectKind: "Form",
    operation: "Update",
    target: target6,
    baseline,
    definition,
    changedPaths: [path],
    references: fields2.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: target6.listId })),
    resources: input2.resources
  }) });
}
function fieldControl(confirmed, id10, ids = []) {
  const f = confirmed.field;
  requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === "HardValidatedFixedRequest" && confirmed.isFilterMapping === "unavailable" && confirmed.actionRef.length > 0 && confirmed.runId.length > 0, "UnconfirmedFormField", "field");
  int64(f.FieldID);
  requireValue(f.IsSystem === false && (f.Type === "calculated-column" || DATA_LIST_FIELD_METADATA[f.Type]?.[0] === f.FieldType), "InvalidConfirmedFormField", "field");
  return dataListFieldControl(f, id10, formIdAllocator(ids));
}
function checkedFormLayout(definition, fields2, resources3, trustedValidationFields, isNew = false, isItemPerm = false) {
  requireValue(definition.Type === 1 && definition.IsDefault === false && definition.IsItemPerm === isItemPerm, "FormOutsideScope", "Form");
  requireValue(resources3, "MissingFormSchema", "resources");
  const result2 = validateDataListFormDefinition(definition.LayoutView, trustedValidationFields ?? fields2.map((value) => value.field), resources3, false, isNew);
  requireValue(result2.valid, "datalist_form_validation_failed", result2.errors.join("; "));
  return result2.definition;
}
function prepareForm(input2) {
  exact(input2, ["target", "title", "controlIds", "fields", "resources"], ["fieldControlIds", "trustedValidationFields"], "Form");
  requireValue(input2.target.listType === 1 && Array.isArray(input2.fields), "FormOutsideScope", "target/fields");
  return buildForm(input2, input2.fields.map((value) => value.field), (id10, i) => fieldControl(input2.fields[i], id10, input2.fieldControlIds?.[i]));
}
function allocateStandardListDefaultFormControls(title, fields2, resources3, allocate) {
  const controlIds = [];
  const nextId = () => {
    const id10 = allocate();
    controlIds.push(id10);
    return id10;
  };
  initializeDataListForm(title, null, false, resources3, nextId);
  const section = requireFixedResource(resources3, LIST_FORM_SECTION_SAMPLE, "Sample");
  controlTreeNodes(JSON.parse(section.content)).forEach(nextId);
  const fieldControlIds = fields2.map((field3) => {
    const rootId = nextId(), nestedIds = [];
    dataListFieldControl(field3, rootId, () => {
      const id10 = allocate();
      nestedIds.push(id10);
      return id10;
    });
    return nestedIds;
  });
  return { controlIds, fieldControlIds };
}
function prepareStandardListDefaultForm(input2) {
  requireValue(input2.target.listType === 1, "FormOutsideScope", "target");
  return buildForm(input2, input2.fields, (id10, i) => {
    const field3 = input2.fields[i];
    requireValue(field3.IsSystem === false || field3.FieldName === "Title" && field3.InternalName === "Title", "InvalidStandardListFormField", field3.FieldName);
    const control = dataListFieldControl(field3, id10, formIdAllocator(input2.fieldControlIds?.[i] ?? []));
    if (field3.IsFilter === void 0)
      delete control.isFilter;
    return control;
  });
}
function buildForm(input2, fields2, buildControl) {
  const fixed2 = requireFixedResources(input2.resources, [["samples/datalist/form/default.json", "Sample"], [LIST_FORM_SECTION_SAMPLE, "Sample"]]);
  const section = sample(fixed2, LIST_FORM_SECTION_SAMPLE);
  const sectionItems = controlTreeNodes(section), grid = sectionItems.filter((c) => c.nv_label === "section_content_grid");
  requireValue(new Set(input2.controlIds).size === input2.controlIds.length && input2.controlIds.every((id10) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id10)), "InvalidControlIds", "controlIds");
  let allocated = 0;
  const nextId = () => {
    requireValue(allocated < input2.controlIds.length, "InvalidControlIds", "controlIds");
    return input2.controlIds[allocated++];
  };
  const initialized = initializeDataListForm(input2.title, null, false, input2.resources, nextId).definition;
  const content = controlTreeNodes(initialized).filter((control) => control.nv_label === "content");
  requireValue(content.length === 1 && grid.length === 1, "NativeTemplateMismatch", "placement");
  requireValue(input2.controlIds.length === allocated + sectionItems.length + fields2.length, "InvalidControlIds", "controlIds");
  sectionItems.forEach((control) => {
    control.id = nextId();
  });
  const fieldItems = fields2.map((field3, i) => {
    requireValue(field3.ListID === input2.target.listId, "FieldOwnerMismatch", "ListID");
    return buildControl(nextId(), i);
  });
  grid[0].children = fieldItems;
  content[0].children = [section];
  const titleNodes = sectionItems.filter((c) => c.nv_label === "section_title_text");
  requireValue(titleNodes.length === 1, "NativeTemplateMismatch", "title");
  object(object(object(titleNodes[0].attrs, "attrs").headc, "headc").title, "title").value = input2.title;
  const definition = {
    LayoutID: input2.target.objectId,
    Type: 1,
    Title: input2.title,
    LayoutView: initialized,
    Ext2: { src: true },
    IsDefault: false,
    IsItemPerm: false
  };
  definition.LayoutView = checkedFormLayout(definition, [], input2.resources, input2.trustedValidationFields ?? fields2, true);
  const built = candidate({
    objectKind: "Form",
    operation: "Create",
    target: input2.target,
    definition,
    changedPaths: ["/LayoutView"],
    references: fields2.map((field3) => ({ id: field3.FieldID, kind: "Field", ownerId: input2.target.listId })),
    resources: input2.resources
  });
  return deepFreeze({
    candidate: built,
    definition,
    bindings: fieldItems.map((c) => ({ controlId: String(c.id), fieldId: String(c.fieldID), binding: String(c.binding), type: String(c.type) })),
    diff: [{ path: "/LayoutView", after: definition.LayoutView }]
  });
}
function prepareFormUpdate(target6, baseline, definition, fields2, changedPaths, resources3, trustedValidationFields) {
  const updatedControls = new Map(controlTreeNodes(definition.LayoutView).map((control) => [control.id, control]));
  for (const control of controlTreeNodes(baseline.LayoutView)) {
    const updated = updatedControls.get(control.id);
    requireValue(updated, "ControlIdentityChanged", "controls");
    if (control.fieldID !== void 0 || control.binding !== void 0)
      requireValue(canonicalJson({ fieldID: control.fieldID ?? null, binding: control.binding ?? null }) === canonicalJson({ fieldID: updated.fieldID ?? null, binding: updated.binding ?? null }), "FieldBindingChanged", "controls");
  }
  return prepareCompleteFormUpdate(target6, baseline, definition, fields2, changedPaths, resources3, trustedValidationFields ?? fields2.map((value) => value.field));
}
function prepareCompleteForm(target6, definition, fields2, resources3, trustedValidationFields) {
  requireValue((target6.listType === 1 || target6.listType === 16) && definition.LayoutID === target6.objectId && canonicalJson(definition.Ext2 ?? null) === canonicalJson({ src: true }), "FormOutsideScope", "Form");
  if (target6.listType === 16)
    requireFixedResource(resources3, DOCUMENT_SAMPLE_PATH, "Sample");
  text(definition.Title, "Title");
  const normalized2 = { ...definition, LayoutView: checkedFormLayout(definition, fields2, resources3, trustedValidationFields, true) };
  requireVerifiedWorkflowFormActions(normalized2.LayoutView);
  const built = candidate({
    objectKind: "Form",
    operation: "Create",
    target: target6,
    definition: normalized2,
    changedPaths: ["/LayoutView"],
    references: fields2.map((field3) => ({ id: field3.field.FieldID, kind: "Field", ownerId: target6.listId })),
    resources: resources3
  });
  return deepFreeze({ candidate: built, definition: structuredClone(normalized2) });
}
function prepareCompleteFormUpdate(target6, baseline, definition, fields2, changedPaths, resources3, trustedValidationFields) {
  requireValue((target6.listType === 1 || target6.listType === 16) && baseline.LayoutID === target6.objectId && definition.LayoutID === target6.objectId && changedPaths.length > 0 && changedPaths.every((path) => path === "/Title" || path === "/LayoutView" || path.startsWith("/LayoutView/")), "FormOutsideScope", "changedPaths");
  if (target6.listType === 16)
    requireFixedResource(resources3, DOCUMENT_SAMPLE_PATH, "Sample");
  if (baseline.Title !== definition.Title)
    requireValue(typeof definition.Title === "string" && definition.Title.trim().length > 0, "InvalidFormTitle", "Title");
  checkedFormLayout(definition, fields2, resources3, trustedValidationFields, false, baseline.IsItemPerm);
  requireVerifiedWorkflowFormActions(definition.LayoutView, baseline.LayoutView);
  return candidate({
    objectKind: "Form",
    operation: "Update",
    target: target6,
    definition,
    baseline,
    changedPaths,
    references: fields2.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: target6.listId })),
    resources: resources3
  });
}
function prepareFormDisplay(input2) {
  exact(input2, ["target", "baseline", "form", "resources"], [], "FormDisplay");
  const { target: target6, baseline, form: form3 } = input2;
  requireValue((target6.listType === 1 || target6.listType === 16) && target6.objectId === target6.listId && baseline.ListID === target6.listId && baseline.Type === target6.listType && form3.listId === target6.listId && form3.proof === "WriteAcknowledged" && form3.actionRef.length > 0 && form3.requestHash.length === 64, "FormNotReceiptConfirmed", "form");
  int64(form3.formId);
  const display = structuredClone(object(baseline.LayoutView, "LayoutView"));
  const initializing = ["add", "edit", "view"].every((action2) => !Object.hasOwn(display, action2));
  const diff = ["add", "edit", "view"].map((action2) => {
    if (!initializing && !(target6.listType === 16 && display[action2] === "default"))
      int64(display[action2], action2);
    const before = initializing ? null : display[action2];
    display[action2] = form3.formId;
    return { path: "/LayoutView/" + action2, before, after: form3.formId };
  });
  const definition = { ...structuredClone(baseline), LayoutView: display };
  const built = candidate({
    objectKind: "FormDisplay",
    operation: "Update",
    target: target6,
    definition,
    baseline,
    changedPaths: diff.map((d) => d.path),
    references: [{ id: int64(form3.formId), kind: "Form", ownerId: target6.listId }],
    resources: input2.resources
  });
  return deepFreeze({ candidate: built, definition, diff });
}
function prepareLayoutTitle(target6, kind3, baseline, title, resources3) {
  requireValue(kind3 === "Form" ? baseline.Type === 1 : baseline.Type !== 1, "WrongLayoutKind", "Type");
  requireValue(baseline.Title !== title && title.trim().length > 0, "NoLayoutTitleChange", "Title");
  return candidate({
    objectKind: kind3,
    operation: "Update",
    target: target6,
    baseline,
    definition: { ...structuredClone(baseline), Title: title },
    changedPaths: ["/Title"],
    references: [],
    resources: resources3
  });
}

// dist/core/domains/list/notification.js
var equal5 = (a, b) => canonicalJson(a) === canonicalJson(b);
var NOTIFICATION_CREATE_SUBJECT = "[T14 UAT] Saved definition";
var NOTIFICATION_UPDATE_SUBJECT = "[T14 UAT] Updated definition";
var NOTIFICATION_CONTENT = "<p>UAT test notification definition only. This disabled test must not be enabled or sent. No business data is included.</p>";
function confirmedFields(fields2, listId, scope) {
  const confirmed = validateConfirmedFields(fields2, listId);
  if (scope) {
    exact(scope, ["applicationId", "listId", "title", "fieldIds", "fieldActionRef", "fieldRunId"], [], "scope");
    requireValue(scope.listId === listId && equal5(scope.fieldIds, confirmed.map((v) => v.field.FieldID)), "UnconfirmedNotificationField", "scope");
    text(scope.title, "title");
    text(scope.fieldActionRef, "fieldActionRef");
    text(scope.fieldRunId, "fieldRunId");
    requireValue(confirmed.every((f) => f.actionRef === scope.fieldActionRef && f.runId === scope.fieldRunId), "UnconfirmedNotificationField", "scope");
  }
  return confirmed;
}
function validateNotificationDelivery(definition, context3, baseline) {
  requireValue(definition.CategoryID == null || definition.CategoryID === "0", "WorkflowTriggerForbidden", "CategoryID");
  if (definition.From !== baseline?.From)
    requireValue(definition.From === "" || definition.From === "0" || definition.From === context3.sender, "notification_sender_unverified", "From");
  if (baseline && equal5(definition.Receiver, baseline.Receiver))
    return;
  const receiver = object(definition.Receiver, "Receiver");
  requireValue(Array.isArray(receiver.Identities) && Array.isArray(receiver.ListDefs) && (receiver.Identities.length > 0 || receiver.ListDefs.length > 0) && (definition.Type !== 2 || !receiver.ListDefs.length), "InvalidNotificationPrincipal", "Receiver");
  const seen = /* @__PURE__ */ new Set();
  for (const item3 of receiver.Identities) {
    const identity2 = object(item3, "identity");
    text(identity2.Name, "Name");
    requireValue(identity2.Type === 1 || identity2.Type === 2 || identity2.Type === 3, "InvalidNotificationPrincipal", "Type");
    const key2 = String(identity2.Type) + "/" + int64(identity2.Id);
    requireValue(!seen.has(key2) && context3.identities?.some((i) => i.Name === identity2.Name && i.Type === identity2.Type && i.Id === identity2.Id), "InvalidNotificationPrincipal", "Identities");
    seen.add(key2);
  }
  for (const field3 of receiver.ListDefs) {
    const selected = context3.fields?.filter((f) => f.InternalName === field3 && f.Type === "identity-picker");
    requireValue(typeof field3 === "string" && !seen.has(field3) && selected?.length === 1, "InvalidNotificationPrincipal", "ListDefs");
    const rules2 = object(selected[0].Rules ?? {}, "identity-picker.Rules");
    requireValue(rules2.portalUser !== true && rules2.type !== "portalUser", "InvalidNotificationPrincipal", "ListDefs");
    seen.add(field3);
  }
}
function validateNotification(definition, target6, fields2, principal3, scope, dateFields = notificationDateFields(fields2.map((f) => f.field)), context3 = {}) {
  int64(target6.applicationId);
  int64(target6.objectId);
  int64(target6.listId);
  requireValue((!scope || target6.applicationId === scope.applicationId && target6.listId === scope.listId) && (target6.listType === 1 || target6.listType === 16 && scope !== void 0) && definition.ID === target6.objectId && definition.ListID === target6.listId, "NotificationOutsideScope", "target");
  const metadata2 = evaluateListNotificationMetadata([definition]);
  requireValue(metadata2.valid, "NotificationMetadataInvalid", metadata2.errors.join("; "));
  requireValue([1, 2, 3, 4, 5].includes(definition.Type) && typeof definition.Title === "string" && (!scope || definition.Title === scope.title), "NotificationOutsideScope", "metadata");
  text(definition.Title, "Title");
  text(definition.Subject, "Subject");
  requireValue(typeof definition.Content === "string", "InvalidNotificationContent", "Content");
  exact(principal3, ["Name", "Type", "Id"], [], "principal");
  text(principal3.Name, "Name");
  int64(principal3.Id);
  requireValue(principal3.Type === 1, "InvalidNotificationPrincipal", "Type");
  const refs2 = context3.fields ?? fields2.map((item3) => item3.field);
  confirmedFields(fields2, target6.listId, scope);
  validateNotificationDelivery(definition, { ...context3, fields: refs2, identities: [principal3, ...context3.identities ?? []] });
  validateNotificationRules(definition, refs2, dateFields);
}
function validateNotificationRules(definition, refs2, dateFields = notificationDateFields(refs2)) {
  const rules2 = object(definition.Rules, "Rules"), conditions = object(rules2.Conditions, "Conditions");
  const settings3 = object(rules2.Rules, "Rules.Rules");
  const changedKeys = ["StartTime", "EndTime", "Time", "WeekDay", "MonthDay", "YearMonth", "Duedate", "Day", "IsCheck"];
  requireValue((rules2.RunAsUser === void 0 || rules2.RunAsUser === null) && (conditions.Type === 1 && conditions.Data === "" || conditions.Type === 2 && Array.isArray(conditions.Data) && conditions.Data.length > 0), "InvalidNotificationConditions", "Rules");
  if (definition.Type !== 2 && definition.Type !== 3)
    requireValue((settings3.Period === void 0 || settings3.Period === "Daily") && changedKeys.every((k) => settings3[k] === void 0), "InvalidNotificationTriggerRules", "Rules.Rules");
  if (definition.Type === 2) {
    validateScheduledSettings(settings3);
    requireValue(conditions.Type === 1, "InvalidNotificationConditions", "scheduled reminder");
  } else if (definition.Type === 3) {
    validateDateSettings(settings3, dateFields);
  } else if (definition.Type === 1 || definition.Type === 5) {
    requireValue(settings3.Type === void 0 && settings3.Fields === void 0, "InvalidNotificationTriggerRules", "Rules.Rules");
  } else {
    requireValue(settings3.Type === 1 && settings3.Fields === null || settings3.Type === 2 && Array.isArray(settings3.Fields) && settings3.Fields.length > 0, "InvalidNotificationTriggerRules", "Rules.Rules");
    const selectedFields = Array.isArray(settings3.Fields) ? settings3.Fields : [];
    const internalNames = new Set(refs2.map((field3) => field3.InternalName));
    requireValue(selectedFields.every((value) => typeof value === "string" && internalNames.has(value)) && new Set(selectedFields).size === selectedFields.length, "InvalidNotificationTriggerFields", "Rules.Rules.Fields");
  }
  if (Array.isArray(conditions.Data)) {
    const rows5 = conditions.Data.map((item3) => {
      const { key: key2, pre, left, op, right, conditions: conditions2 } = object(item3, "condition");
      return { key: key2, pre, left, op, right, ...conditions2 === void 0 ? {} : { conditions: conditions2 } };
    });
    const specs = decodeNotificationConditions(rows5, refs2);
    requireValue(equal5(rows5, compileNotificationConditions(specs, refs2)), "InvalidNotificationConditions", "condition");
  }
}
function prepareNotification(input2, dateFields = notificationDateFields(input2.fields.map((f) => f.field)), context3 = {}) {
  exact(input2, ["target", "fields", "principal", "conditionIds", "resources"], ["scope", "title", "subject", "content", "conditions", "receiver", "sendType", "from", "status", "triggerType", "changedFields", "ruleSettings"], "Notification");
  requireValue(Array.isArray(input2.conditionIds), "InvalidConditionIdentity", "conditionIds");
  const triggerType = input2.triggerType ?? 1;
  if (input2.status === 1)
    requireValue(input2.subject?.trim() && input2.content?.trim(), "NotificationContentRequired", "subject/content");
  const samplePath = notificationSamplePath(triggerType);
  requireValue((triggerType === 2 || triggerType === 3) === (input2.ruleSettings !== void 0), "InvalidNotificationTriggerRules", "ruleSettings");
  const fixed2 = requireFixedResources(input2.resources, [[samplePath, "Sample"], ["schemas/datalist/notification/schema.json", "Schema"]]);
  const sample2 = object(JSON.parse(fixed2.get(samplePath).content), "sample");
  const schema3 = object(object(JSON.parse(fixed2.get("schemas/datalist/notification/schema.json").content), "schema").configurations, "configurations");
  requireValue(sample2.Status === 0 && sample2.SendType === 1 && sample2.Type === triggerType && object(object(schema3.Status, "Status").enum, "enum")["0"] === "Disabled" && object(object(schema3.SendType, "SendType").enum, "enum")["1"] === "Email" && Object.hasOwn(object(object(schema3.Type, "Type").enum, "enum"), triggerType), "NotificationSourceMismatch", "sample/schema");
  const fields2 = confirmedFields(input2.fields, input2.target.listId, input2.scope);
  const availableFields = context3.fields ?? fields2.map((f) => f.field);
  const changedFields = input2.changedFields;
  requireValue(triggerType === 4 ? changedFields === void 0 || Array.isArray(changedFields) && changedFields.length > 0 : changedFields === void 0, "InvalidNotificationTriggerFields", "changedFields");
  if (changedFields !== void 0) {
    const available = new Set(availableFields.map((field3) => field3.InternalName));
    requireValue(changedFields.every((name) => typeof name === "string" && available.has(name)) && new Set(changedFields).size === changedFields.length, "InvalidNotificationTriggerFields", "changedFields");
  }
  const specs = input2.conditions ?? (triggerType !== 1 || input2.conditionIds.length === 0 ? [] : fields2.map((f, index2) => ({
    key: input2.conditionIds[index2],
    fieldId: f.field.FieldID,
    operator: f.field.Type === "input" ? "s.=" : "n.>",
    value: f.field.Type === "input" ? "T14-UAT-ONLY-20261106" : "0"
  })));
  requireValue(equal5(input2.conditionIds, specs.map((c) => c.key)), "InvalidConditionIdentity", "conditionIds");
  const rows5 = compileNotificationConditions(specs, availableFields);
  const normalized2 = normalizeListNotificationCreationRules(input2.ruleSettings === void 0 ? sample2.Rules : { Rules: input2.ruleSettings }, false, triggerType);
  requireValue(normalized2.normalized, "NotificationSourceMismatch", "Rules");
  const settings3 = object(normalized2.rules.Rules, "Rules.Rules");
  if (triggerType === 4) {
    settings3.Type = changedFields === void 0 ? 1 : 2;
    settings3.Fields = changedFields === void 0 ? null : changedFields;
  }
  const definition = {
    ID: input2.target.objectId,
    ListID: input2.target.listId,
    Title: input2.title ?? input2.scope?.title ?? (triggerType === 1 ? "T14 UAT Notification" : triggerType === 4 ? "Item Changed Reminder" : String(sample2.Title)),
    SendType: input2.sendType ?? 1,
    Type: triggerType,
    From: input2.from ?? "",
    Status: input2.status ?? 0,
    Subject: input2.subject ?? NOTIFICATION_CREATE_SUBJECT,
    Content: input2.content ?? NOTIFICATION_CONTENT,
    Rules: { ...normalized2.rules, ...rows5.length ? { Conditions: { Type: 2, Data: rows5 } } : {} },
    Receiver: input2.receiver ?? { Identities: [input2.principal], ListDefs: [] }
  };
  validateNotification(definition, input2.target, input2.fields, input2.principal, input2.scope, dateFields, context3);
  const built = candidate({
    objectKind: "Notification",
    operation: "Create",
    target: input2.target,
    definition,
    changedPaths: ["/Notification"],
    references: [
      ...fields2.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: input2.target.listId })),
      { id: int64(input2.principal.Id), kind: "Principal", ownerId: input2.target.applicationId }
    ],
    resources: input2.resources
  });
  return deepFreeze({ candidate: built, definition, diff: [{ path: "/Notification", after: definition }] });
}
function prepareNotificationUpdate(target6, baseline, fields2, principal3, resources3, subject = NOTIFICATION_UPDATE_SUBJECT, dateFields = notificationDateFields(fields2.map((f) => f.field))) {
  requireValue(subject === NOTIFICATION_UPDATE_SUBJECT && baseline.Subject === NOTIFICATION_CREATE_SUBJECT, "UnapprovedNotificationUpdate", "Subject");
  validateNotification(baseline, target6, fields2, principal3, void 0, dateFields);
  const definition = { ...structuredClone(baseline), Subject: subject };
  const built = candidate({
    objectKind: "Notification",
    operation: "Update",
    target: target6,
    definition,
    baseline,
    changedPaths: ["/Subject"],
    references: [{ id: int64(principal3.Id), kind: "Principal", ownerId: target6.applicationId }, ...fields2.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: target6.listId }))],
    resources: resources3
  });
  return deepFreeze({ candidate: built, definition, diff: [{ path: "/Subject", before: baseline.Subject, after: subject }] });
}

// dist/core/domains/list/public-form.js
var equal6 = (a, b) => canonicalJson(a) === canonicalJson(b);
var uuid = (id10) => typeof id10 === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id10);
function publicFormControls(value) {
  if (Array.isArray(value))
    return value.flatMap(publicFormControls);
  if (!value || typeof value !== "object")
    return [];
  return [...typeof value.type === "string" ? [value] : [], ...Array.isArray(value.children) ? value.children.flatMap(publicFormControls) : []];
}
function resource4(resources3, path) {
  const found = requireFixedResource(resources3, path, path.startsWith("schemas/") ? "Schema" : "Sample");
  return structuredClone(object(JSON.parse(found.content), path));
}
function one(nodes2, label) {
  const found = nodes2.filter((n) => n.nv_label === label);
  requireValue(found.length === 1, "PublicFormTemplateMismatch", label);
  return found[0];
}
function fieldNode(confirmed, id10, listId, ids = []) {
  const f = confirmed.field;
  requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === "HardValidatedFixedRequest" && confirmed.isFilterMapping === "unavailable" && confirmed.actionRef.length > 0 && confirmed.runId.length > 0 && f.ListID === listId, "InvalidPublicFormField", "field");
  int64(f.FieldID);
  requireValue(f.IsSystem === false && (f.Type === "calculated-column" || DATA_LIST_FIELD_METADATA[f.Type]?.[0] === f.FieldType), "InvalidConfirmedFormField", "field");
  return dataListFieldControl(f, id10, formIdAllocator(ids));
}
function assemble(input2) {
  requireValue(input2.sectionLayout === void 0 || input2.sectionLayout === "section-1-column" || input2.sectionLayout === "section-1-column-w-grid", "UnsupportedPublicFormSectionLayout", "sectionLayout");
  const grid = input2.sectionLayout === "section-1-column-w-grid";
  const section = resource4(input2.resources, grid ? LIST_FORM_SECTION_SAMPLE : PUBLIC_FORM_SECTION_SAMPLE);
  const sectionControls = publicFormControls(section);
  requireValue(input2.controlIds.every(uuid) && new Set(input2.controlIds).size === input2.controlIds.length, "InvalidPublicFormControlIds", "controlIds");
  let allocated = 0;
  const nextId = () => {
    requireValue(allocated < input2.controlIds.length, "InvalidPublicFormControlIds", "controlIds");
    return input2.controlIds[allocated++];
  };
  const page2 = initializeDataListForm(input2.name, input2.description, true, input2.resources, nextId).definition;
  requireValue(input2.controlIds.length === allocated + sectionControls.length + input2.fields.length, "InvalidPublicFormControlIds", "controlIds");
  sectionControls.forEach((node2) => {
    node2.id = nextId();
  });
  one(sectionControls, grid ? "section_content_grid" : "section_content_area").children = input2.fields.map((f, i) => fieldNode(f, nextId(), input2.target.listId, input2.fieldControlIds?.[i]));
  one(publicFormControls(page2), "content").children = [section];
  page2.ext = { ...object(page2.ext ?? {}, "ext"), seo: { title: input2.name, desc: input2.description, img: "" } };
  return {
    ID: input2.target.objectId,
    ListID: input2.target.listId,
    Type: 0,
    Name: input2.name,
    Desc: input2.description,
    Status: input2.status === void 0 ? 0 : input2.status,
    RefId: input2.target.listId,
    Ext: structuredClone(page2.ext),
    Resource: page2
  };
}
function validatePublicForm(definition, target6, fields2, resources3, _baseline, trustedValidationFields, isNew = false) {
  int64(target6.applicationId);
  int64(target6.listId);
  int64(target6.objectId);
  requireValue(target6.listType === 1 && definition.ID === target6.objectId && definition.ListID === target6.listId && definition.Type === 0 && [0, 1, 2].includes(definition.Status) && definition.RefId === target6.listId, "PublicFormIdentityOrStatusMismatch", "PublicForm");
  text(definition.Name, "Name");
  requireValue(typeof definition.Desc === "string" && Array.isArray(fields2), "InvalidPublicFormMetadata", "Desc/fields");
  object(definition.Ext, "Ext");
  object(definition.Resource, "Resource");
  const result2 = validateDataListFormDefinition(definition.Resource, trustedValidationFields ?? fields2.map((value) => value.field), resources3, true, isNew);
  requireValue(result2.valid, "datalist_form_validation_failed", result2.errors.join("; "));
  requireValue(equal6(definition.Ext, object(definition.Resource, "Resource").ext ?? {}), "PublicFormExtMismatch", "Ext");
  return result2.definition;
}
function preparePublicForm(input2) {
  exact(input2, ["target", "name", "description", "controlIds", "fields", "resources"], ["fieldControlIds", "trustedValidationFields", "sectionLayout", "status"], "PublicForm");
  const definition = assemble(input2);
  definition.Resource = validatePublicForm(definition, input2.target, input2.fields, input2.resources, void 0, input2.trustedValidationFields, true);
  const built = candidate({
    objectKind: "PublicForm",
    operation: "Create",
    target: input2.target,
    definition,
    changedPaths: ["/Resource", "/Ext", ...definition.Status === 0 ? [] : ["/Status"]],
    references: input2.fields.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: input2.target.listId })),
    resources: input2.resources
  });
  return deepFreeze({ candidate: built, definition, bindings: publicFormControls(definition.Resource).filter((n) => n.fieldID !== void 0).map((n) => ({ controlId: String(n.id), fieldId: String(n.fieldID), binding: String(n.binding), type: String(n.type) })) });
}
function prepareCompletePublicForm(target6, definition, fields2, resources3, trustedValidationFields) {
  const normalized2 = validatePublicForm(definition, target6, fields2, resources3, void 0, trustedValidationFields, true);
  const approved = { ...structuredClone(definition), Resource: normalized2 };
  return candidate({
    objectKind: "PublicForm",
    operation: "Create",
    target: target6,
    definition: approved,
    changedPaths: ["/Resource", "/Ext", ...definition.Status === 0 ? [] : ["/Status"]],
    references: fields2.map((field3) => ({ id: field3.field.FieldID, kind: "Field", ownerId: target6.listId })),
    resources: resources3
  });
}
function prepareCompletePublicFormUpdate(target6, baseline, definition, fields2, changedPaths, resources3, trustedValidationFields) {
  const normalized2 = validatePublicForm(definition, target6, fields2, resources3, baseline, trustedValidationFields);
  return publicFormUpdateCandidate(target6, baseline, { ...structuredClone(definition), Resource: normalized2 }, fields2, changedPaths, resources3);
}
function publicFormUpdateCandidate(target6, baseline, definition, fields2, changedPaths, resources3) {
  requireValue(definition.Status === baseline.Status || changedPaths.includes("/Status"), "PublicFormStatusChangeNotSupported", "Status");
  requireValue(changedPaths.length > 0 && changedPaths.every((path) => ["/Name", "/Desc", "/Status", "/Ext", "/Resource"].includes(path) || path.startsWith("/Resource/") || path.startsWith("/Ext/")), "PublicFormUpdateOutsideScope", "changedPaths");
  return candidate({
    objectKind: "PublicForm",
    operation: "Update",
    target: target6,
    baseline,
    definition,
    changedPaths,
    references: fields2.map((f) => ({ id: f.field.FieldID, kind: "Field", ownerId: target6.listId })),
    resources: resources3
  });
}
function requirePublicFormTitlesWithoutReadback(definition, baseline) {
  const fixedTitle = (control) => {
    const field3 = control.fieldID;
    return (typeof field3 === "string" || typeof field3 === "number") && !isBuilderWhitespace(String(field3)) && String(field3) !== "0" && !(Array.isArray(control.label_var) && control.label_var.length > 0) && typeof control.label_cus === "string" && !isBuilderWhitespace(control.label_cus) ? control.label_cus : void 0;
  };
  const prior = new Map(publicFormControls(baseline?.Resource ?? null).map((control) => [control.id, fixedTitle(control)]));
  for (const control of publicFormControls(definition.Resource)) {
    const title = fixedTitle(control);
    requireValue(title === void 0 || prior.get(control.id) === title, "PublicFormCanvasTitleReadbackUnavailable", String(control.id));
  }
}

// dist/core/domains/app/menus.js
var key = (node2) => text(object(node2, "menu").ListID ?? object(node2, "menu").ID, "menu/identity");
var flatten = (nodes2) => nodes2.flatMap((node2) => [
  node2,
  ...flatten(Array.isArray(object(node2, "menu").list) ? object(node2, "menu").list : [])
]);
var resource5 = (node2) => typeof object(node2, "menu").Type === "number";
var movable = (node2) => resource5(node2) || object(node2, "menu").Type === "process";
var processRoutes = {
  "/p/todo": ["Process_Waiting_Task", "待办任务"],
  "/p/claim": ["Process_Receive_Task", "待领取任务"],
  "/p/completed": ["Process_Finish_Task", "已完成任务"],
  "/p/requests": ["Process_My_Request", "我的申请"]
};
function appMenuValidationBaseline(prior, updated) {
  const originals = flatten(prior);
  const align = (nodes2) => nodes2.map((node2) => {
    const matches6 = originals.filter((old2) => key(old2) === key(node2));
    const old = matches6.find((value) => canonicalJson(value) === canonicalJson(node2)) ?? matches6[0];
    if (old === void 0 && !Array.isArray(object(node2, "menu").list))
      return null;
    const baseline = old === void 0 ? {} : structuredClone(object(old, "menu"));
    if (Array.isArray(object(node2, "menu").list))
      baseline.list = align(object(node2, "menu").list);
    return baseline;
  });
  return align(updated);
}
function mergeAppMenus(prior, patches, identity2, references2, reorder = false, removeEmptyGroupIds = [], removeItemIds = []) {
  const originals = flatten(prior), requested = flatten(patches), requestedIds = new Set(requested.map(key));
  requireValue(requestedIds.size === requested.length, "DuplicateAppMenu", "sort");
  const removals = /* @__PURE__ */ new Set([...removeItemIds, ...removeEmptyGroupIds]);
  requireValue(removals.size === removeItemIds.length + removeEmptyGroupIds.length, "DuplicateAppMenuRemoval", "Menus");
  for (const id10 of removals) {
    requireValue(text(id10, "menu/removal").trim().length > 0 && !requestedIds.has(id10), "AppMenuRemovalConflict", id10);
    const matches6 = originals.filter((node2) => key(node2) === id10);
    requireValue(matches6.length === 1, "AppMenuRemovalNotUnique", id10);
    const saved = object(matches6[0], "menu");
    requireValue((saved.AppID === void 0 || saved.AppID === identity2.appId || saved.AppID === String(identity2.appId)) && (saved.ListSetID === void 0 || saved.ListSetID === identity2.listSetId), "WrongAppMenuOwner", id10);
    if (removeItemIds.includes(id10)) {
      requireValue((saved.Type === "link" ? saved.ID === id10 : movable(matches6[0]) && saved.ListID === id10) && (saved.list == null || Array.isArray(saved.list) && saved.list.length === 0), "AppMenuLeafRequired", id10);
    } else
      requireValue(saved.Type === "classes", "AppMenuGroupMissing", id10);
  }
  const oldResources = originals.filter(movable), resources3 = new Map(oldResources.map((node2) => [key(node2), node2]));
  const duplicates = new Set(oldResources.filter((node2) => oldResources.filter((other) => key(other) === key(node2)).length > 1).map(key));
  requireValue(![...duplicates].some((id10) => requestedIds.has(id10)), "AmbiguousAppMenuResource", "sort");
  const moved = new Set(requested.filter((node2) => movable(node2) || resources3.has(key(node2))).map(key));
  function validate2(node2, old, id10) {
    requireValue(old === void 0 || object(old, "menu").Type === node2.Type, "AppMenuTypeChanged", "Type");
    if (typeof node2.Type === "number") {
      const matches6 = references2.filter((r) => r.componentId === id10 && r.applicationId === identity2.applicationId && r.appId === identity2.appId && r.type === node2.Type);
      requireValue(matches6.length === 1 && matches6[0].proof === "McpComponentOwnerRead", "UnconfirmedAppMenuResource", "ListID");
      sha256(matches6[0].readHash);
      const savedOwner = old === void 0 ? void 0 : object(old, "menu").AppID;
      const legacyOwner = savedOwner === String(identity2.appId);
      requireValue(node2.ListSetID === identity2.listSetId && node2.Title === matches6[0].title && (node2.AppID === identity2.appId || legacyOwner && node2.AppID === savedOwner), "WrongAppMenuOwner", "menu");
      if (legacyOwner)
        node2.AppID = savedOwner;
    } else if (node2.Type === "classes") {
      requireValue(typeof node2.ID === "string" && node2.ListSetID === identity2.listSetId && node2.AppID === identity2.appId && Array.isArray(node2.list), "WrongAppMenuOwner", "menu");
    } else if (node2.Type === "link") {
      requireValue(typeof node2.ID === "string" && (old !== void 0 || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(node2.ID)), "AppLinkMenuIdentity", "ID");
    } else if (node2.Type === "process") {
      const route = Object.hasOwn(processRoutes, id10) ? processRoutes[id10] : void 0;
      requireValue(route && node2.ListID === id10 && node2.Path === id10 && node2.Key === route[0] && (node2.Title === route[1] || old !== void 0 && node2.Title === object(old, "menu").Title), "AppProcessMenuRoute", "menu");
      requireValue(node2.ListSetID === identity2.listSetId && node2.AppID === identity2.appId, "WrongAppMenuOwner", "menu");
    } else
      requireValue(old !== void 0 && canonicalJson(old) === canonicalJson(node2), "AppMenuTypeNotMigrated", "Type");
  }
  function level(existing, changes) {
    let visibilityChanged = false;
    const updates = changes.map((raw3) => {
      const id10 = key(raw3), patch = object(raw3, "menu");
      const old = existing.find((node2) => key(node2) === id10) ?? resources3.get(id10);
      const ref = old === void 0 && patch.ListID === id10 && patch.Type !== "process" ? references2.find((r) => r.componentId === id10 && r.applicationId === identity2.applicationId && r.appId === identity2.appId) : void 0;
      const route = old === void 0 && patch.Type === "process" && Object.hasOwn(processRoutes, id10) ? processRoutes[id10] : void 0;
      const defaults2 = route ? {
        Path: id10,
        Key: route[0],
        Title: route[1],
        AppID: identity2.appId,
        ListSetID: identity2.listSetId
      } : ref ? {
        Type: ref.type,
        Title: ref.title,
        DisplayName: ref.title,
        AppID: identity2.appId,
        ListSetID: identity2.listSetId
      } : {};
      const next = { ...old === void 0 ? defaults2 : structuredClone(object(old, "menu")), ...structuredClone(patch) };
      if (Object.hasOwn(patch, "IsHidden") && patch.IsHidden !== (old === void 0 ? void 0 : object(old, "menu").IsHidden))
        visibilityChanged = true;
      if (patch.Icon === null)
        delete next.Icon;
      else if (Object.hasOwn(patch, "Icon"))
        next.Icon = text(typeof patch.Icon === "string" ? patch.Icon.trim() : patch.Icon, "menu/Icon");
      if (Array.isArray(next.list))
        next.list = level(old && Array.isArray(object(old, "menu").list) ? object(old, "menu").list : [], Object.hasOwn(patch, "list") ? patch.list : []);
      validate2(next, old, id10);
      return next;
    });
    const selected = new Set(changes.map(key)), anchors = new Set(existing.map(key).filter((id10) => selected.has(id10)));
    const result3 = [], queue = [...updates];
    if (!reorder) {
      for (const node2 of existing) {
        const updated = updates.find((update2) => key(update2) === key(node2));
        if (updated) {
          result3.push(updated);
          queue.splice(queue.indexOf(updated), 1);
        } else if (!movable(node2) || !moved.has(key(node2)))
          result3.push(retain(node2));
      }
    } else {
      let remaining = anchors.size;
      for (const node2 of existing) {
        if (anchors.has(key(node2))) {
          let next;
          do {
            next = queue.shift();
            result3.push(next);
          } while (!anchors.has(key(next)));
          if (--remaining === 0)
            result3.push(...queue.splice(0));
        } else if (!movable(node2) || !moved.has(key(node2)))
          result3.push(retain(node2));
      }
    }
    result3.push(...queue);
    if (!reorder && !visibilityChanged)
      return result3;
    return result3.sort((a, b) => Number(object(a, "menu").IsHidden === true) - Number(object(b, "menu").IsHidden === true));
  }
  function retain(raw3) {
    const node2 = structuredClone(object(raw3, "menu"));
    if (Array.isArray(node2.list))
      node2.list = level(node2.list, []);
    return node2;
  }
  const appendEmptyGroups = !reorder && removeEmptyGroupIds.length === 0 && patches.length > 0 && patches.every((raw3) => {
    const node2 = object(raw3, "menu");
    return node2.Type === "classes" && Array.isArray(node2.list) && node2.list.length === 0;
  }) && originals.every((node2) => !requestedIds.has(key(node2)));
  const result2 = appendEmptyGroups ? [...structuredClone(prior), ...level([], patches)] : level(prior, patches);
  function remove2(nodes2, id10) {
    const index2 = nodes2.findIndex((node3) => key(node3) === id10);
    if (index2 < 0)
      return nodes2.some((node3) => {
        const children3 = object(node3, "menu").list;
        return Array.isArray(children3) && remove2(children3, id10);
      });
    const node2 = object(nodes2[index2], "menu");
    if (node2.Type === "classes")
      requireValue(Array.isArray(node2.list) && node2.list.length === 0, "AppMenuGroupNotEmpty", id10);
    nodes2.splice(index2, 1);
    return true;
  }
  for (const id10 of removals)
    requireValue(remove2(result2, id10), "AppMenuRemovalConflict", id10);
  const ids = /* @__PURE__ */ new Set();
  for (const node2 of flatten(result2)) {
    const id10 = key(node2);
    requireValue(!removals.has(id10), "AppMenuRemovalConflict", id10);
    requireValue(!ids.has(id10) || resource5(node2) && duplicates.has(id10), "DuplicateAppMenu", id10);
    ids.add(id10);
  }
  return result2;
}

// dist/core/domains/app/app.js
var json5 = (value) => {
  assertJson(value);
  return value;
};
var same13 = (a, b) => a === b || a !== void 0 && b !== void 0 && canonicalJson(json5(a)) === canonicalJson(json5(b));
function appSchema(resources3, category4) {
  const resource8 = requireFixedResource(resources3, APP_SCHEMA_PATHS[category4], "Schema");
  return json5(JSON.parse(resource8.content));
}
function validator(resources3, category4) {
  return compileJsonSchema(appSchema(resources3, category4));
}
function validateAppIdentity(identity2) {
  const owner = ["applicationId", "listSetId", "appId", "workspaceId", "proof"];
  if (identity2.proof === "McpApplicationRead") {
    exact(identity2, [...owner, "responseHash", "bindingHash"], [], "identity");
    sha256(identity2.responseHash);
    sha256(identity2.bindingHash);
  } else {
    requireValue(identity2.proof === "AppReceiptConfirmed", "AppIdentityUnconfirmed", "identity");
    exact(identity2, [...owner, "actionRef", "requestHash"], [], "identity");
    text(identity2.actionRef, "actionRef");
    sha256(identity2.requestHash);
  }
  int64(identity2.applicationId);
  int64(identity2.listSetId);
  text(identity2.workspaceId, "workspaceId");
  requireValue(identity2.applicationId === identity2.listSetId && Number.isInteger(identity2.appId) && identity2.appId > 0 && identity2.appId <= 2147483647, "AppIdentityUnconfirmed", "identity");
}
function merge2(prior, patch) {
  if (patch === null || typeof patch !== "object" || Array.isArray(patch))
    return structuredClone(patch);
  const result2 = prior && typeof prior === "object" && !Array.isArray(prior) ? structuredClone(prior) : {};
  for (const [key2, value] of Object.entries(patch))
    result2[key2] = merge2(result2[key2], value);
  return result2;
}
function mergeItems(prior, patches, key2, nested2) {
  const result2 = structuredClone(prior), seen = /* @__PURE__ */ new Set();
  for (const raw3 of patches) {
    const patch = object(raw3, "upsert"), id10 = text(patch[key2], key2);
    requireValue(!seen.has(id10), "DuplicateAppResourceIdentity", key2);
    seen.add(id10);
    const index2 = result2.findIndex((v) => object(v, "item")[key2] === id10), old = index2 < 0 ? void 0 : result2[index2];
    const next = object(merge2(old, raw3), "item");
    if (nested2 && Object.hasOwn(patch, nested2.field)) {
      requireValue(Array.isArray(patch[nested2.field]), "AppResourceCollectionType", nested2.field);
      const before = old ? object(old, "item")[nested2.field] : [];
      requireValue(Array.isArray(before), "IncompleteAppResourceBaseline", nested2.field);
      next[nested2.field] = mergeItems(before, patch[nested2.field], nested2.key);
    }
    if (index2 < 0)
      result2.push(json5(next));
    else
      result2[index2] = json5(next);
  }
  return result2;
}
function validateAppWorkspace(workspace) {
  const withReference = workspace.source === "McpWorkspaceAndApplicationRead";
  exact(workspace, ["workspaceId", "source", "readHash", ...withReference ? ["referenceApplicationId"] : []], ["permission"], "workspace");
  requireValue((withReference || workspace.source === "McpWorkspaceRead") && (!Object.hasOwn(workspace, "permission") || workspace.permission === 2 || workspace.permission === 4), "AppWorkspacePermissionUnconfirmed", "workspace");
  if (withReference)
    int64(workspace.referenceApplicationId);
  text(workspace.workspaceId, "workspaceId");
  sha256(workspace.readHash);
}
function prepareAppCreate(input2) {
  exact(input2, ["workspace", "info", "resources"], [], "input");
  validateAppWorkspace(input2.workspace);
  requireValue(input2.info.WorkspaceID === input2.workspace.workspaceId, "WrongAppWorkspace", "WorkspaceID");
  validator(input2.resources, "Info").validate(json5(input2.info));
  return deepFreeze({
    kind: "AppCandidate",
    operation: "Create",
    category: "Info",
    workspaceId: input2.workspace.workspaceId,
    definition: structuredClone(input2.info),
    changedPaths: Object.keys(input2.info).map((k) => "/" + k),
    resources: structuredClone(input2.resources)
  });
}
function validateAppBaseline(baseline) {
  exact(baseline, ["identity", "definition", "wire", "source", "responseHash", "complete"], [], "baseline");
  validateAppIdentity(baseline.identity);
  sha256(baseline.responseHash);
  if (baseline.identity.proof === "McpApplicationRead") {
    requireValue(baseline.responseHash === baseline.identity.responseHash && contentDigest(canonicalJson(baseline.wire)) === baseline.responseHash, "AppReadMismatch", "baseline");
  }
  requireValue(baseline.complete === true && baseline.source === "IndependentMcpRead" && baseline.definition.ID === baseline.identity.applicationId && baseline.definition.WorkspaceID === baseline.identity.workspaceId && typeof baseline.definition.Title === "string" && baseline.wire.ID === baseline.definition.ID && baseline.wire.WorkspaceID === baseline.definition.WorkspaceID, "IncompleteAppBaseline", "baseline");
  const decoded = { ...structuredClone(baseline.wire) };
  if (typeof decoded.LayoutView === "string")
    decoded.LayoutView = json5(object(JSON.parse(decoded.LayoutView), "LayoutView"));
  requireValue(same13(decoded, baseline.definition), "AppBaselineDefinitionMismatch", "baseline");
}
var appearanceCollections = ["CustomColors", "CustomFonts"];
var normalizedLabel = (label) => label.replace(/\s+/g, "_");
var guidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function appearancePlan(patch, prior, labels) {
  exact(labels, ["color1", "color2", "font1", "font2"], [], "translatedLabels");
  for (const [key2, value] of Object.entries(labels))
    requireValue(typeof value === "string" && value.trim().length > 0, "AppAppearanceTranslationRequired", key2);
  exact(patch, [], ["appearance", "navigator-menu", "GlobalColors", "GlobalFonts", ...appearanceCollections], "patch");
  requireValue(Object.keys(patch).length > 0, "EmptyAppSettingsPatch", "patch");
  const attrs = object(merge2(json5(prior), json5(patch)), "attrs"), slots = [], seen = /* @__PURE__ */ new Set();
  for (const key2 of appearanceCollections) {
    const previous = prior[key2] ?? [];
    requireValue(Array.isArray(previous), "IncompleteAppAppearanceBaseline", key2);
    if (!Object.hasOwn(patch, key2) && previous.length > 0)
      continue;
    const supplied = Object.hasOwn(patch, key2) ? patch[key2] : [];
    requireValue(Array.isArray(supplied), "AppAppearanceCollectionType", key2);
    const records = previous.map((value) => structuredClone(object(value, key2)));
    for (const raw3 of supplied) {
      const item3 = object(raw3, key2), id10 = item3.id;
      const index2 = id10 === void 0 ? -1 : records.findIndex((value) => value.id === id10);
      requireValue(id10 === void 0 || typeof id10 === "string" && index2 >= 0 && !seen.has(id10), "AppAppearanceExistingIdRequired", key2 + "/id");
      if (id10 !== void 0)
        seen.add(String(id10));
      const record46 = object(merge2(index2 < 0 ? void 0 : json5(records[index2]), raw3), key2);
      if (index2 < 0) {
        records.push(record46);
        slots.push(record46);
      } else
        records[index2] = record46;
    }
    if (records.length === 0 || previous.length === 0) {
      if (key2 === "CustomColors") {
        for (const [id10, label, value] of [["extra-color-2", labels.color2, "#F61515"], ["extra-color-1", labels.color1, "#F9C434"]])
          if (!records.some((record46) => record46.id === id10))
            records.unshift({ id: id10, label, value });
      } else {
        for (const label of [labels.font2, labels.font1])
          if (!records.some((record46) => record46.label === label)) {
            const record46 = { label };
            records.unshift(record46);
            slots.push(record46);
          }
      }
    }
    attrs[key2] = records;
  }
  return { attrs, slots };
}
function appearanceGuidIds(allocation, count2) {
  exact(allocation, ["toolName", "count", "responseHash", "response"], [], "guidAllocation");
  requireValue(Number.isInteger(allocation.count) && allocation.count === count2 && count2 >= 1 && count2 <= 1e3, "AppAppearanceGuidCount", "guidAllocation/count");
  requireValue(sha256(allocation.responseHash) === contentDigest(canonicalJson(json5(allocation.response))), "AppAppearanceGuidResponseHash", "responseHash");
  const response2 = exact(allocation.response, [], ["isError", "structuredContent", "content"], "guidAllocation/response");
  requireValue(response2.isError === void 0 || response2.isError === false, "AppAppearanceGuidResponseError", "isError");
  const idsFrom = (value) => {
    if (!Array.isArray(value))
      value = exact(value, ["result"], [], "guidAllocation/result").result;
    requireValue(Array.isArray(value), "AppAppearanceGuidResponse", "result");
    return json5(value);
  };
  let ids = response2.structuredContent === void 0 ? void 0 : idsFrom(response2.structuredContent);
  if (response2.content !== void 0) {
    requireValue(Array.isArray(response2.content), "AppAppearanceGuidResponse", "content");
    const texts2 = response2.content.map((value) => object(value, "content")).filter((value) => value.type === "text");
    requireValue(texts2.length === 1 && typeof texts2[0].text === "string", "AppAppearanceGuidResponse", "content");
    const fromText = idsFrom(JSON.parse(texts2[0].text));
    requireValue(ids === void 0 || same13(ids, fromText), "AppAppearanceGuidResponseConflict", "content");
    ids = fromText;
  }
  requireValue(Array.isArray(ids) && ids.length === count2 && ids.every((id10) => typeof id10 === "string" && guidPattern.test(id10)) && new Set(ids.map((id10) => String(id10).toLowerCase())).size === count2, "AppAppearanceGuidResponse", "result");
  return ids;
}
function assembleAppearance(patch, prior, context3) {
  exact(context3, ["translatedLabels"], ["guidAllocation"], "appearanceAssembly");
  const { attrs, slots } = appearancePlan(patch, prior, context3.translatedLabels);
  if (slots.length > 0) {
    requireValue(context3.guidAllocation, "AppAppearanceGuidAllocationRequired", "appearanceAssembly");
    const ids = appearanceGuidIds(context3.guidAllocation, slots.length);
    const oldIds = appearanceCollections.flatMap((key2) => (prior[key2] ?? []).map((value) => String(object(value, key2).id).toLowerCase()));
    requireValue(ids.every((id10) => !oldIds.includes(id10.toLowerCase())), "AppAppearanceGuidAlreadyUsed", "result");
    slots.forEach((record46, index2) => {
      record46.id = ids[index2];
    });
  } else
    requireValue(context3.guidAllocation === void 0, "AppAppearanceUnusedGuidAllocation", "appearanceAssembly");
  const validationBaseline = structuredClone(prior);
  for (const key2 of appearanceCollections) {
    if (same13(attrs[key2], prior[key2]))
      continue;
    const records = attrs[key2], ids = /* @__PURE__ */ new Set(), labels = /* @__PURE__ */ new Set();
    for (const record46 of records) {
      const id10 = text(record46.id, key2 + "/id"), label = text(record46.label, key2 + "/label"), normalized2 = normalizedLabel(label);
      requireValue(!ids.has(id10) && /^[\p{L}\p{Mn}\p{Nd}\p{Pc}\s\u4e00-\u9fa5]+$/u.test(label) && !labels.has(normalized2), "AppAppearanceDuplicateOrInvalidLabel", key2);
      ids.add(id10);
      labels.add(normalized2);
    }
    const previous = prior[key2] ?? [];
    validationBaseline[key2] = records.map((record46) => previous.find((value) => object(value, key2).id === record46.id) ?? null);
  }
  const referenceLabels = (source2, key2) => new Set((source2[key2] ?? []).map((value) => object(value, key2)).filter((value) => key2 !== "CustomColors" || !["extra-color-1", "extra-color-2"].includes(String(value.id))).map((value) => normalizedLabel(text(value.label, key2 + "/label"))));
  const colors = referenceLabels(attrs, "CustomColors"), fonts = referenceLabels(attrs, "CustomFonts");
  const priorColors = referenceLabels(prior, "CustomColors"), priorFonts = referenceLabels(prior, "CustomFonts");
  const removedLabel = [...priorColors].some((label) => !colors.has(label)) || [...priorFonts].some((label) => !fonts.has(label));
  const references2 = (value, previous) => {
    const unchanged = same13(value, previous);
    if (unchanged && !removedLabel)
      return;
    if (typeof value === "string") {
      for (const match of value.matchAll(/var\(--cus-c--([^)]+)\)/g))
        requireValue(colors.has(match[1]) || unchanged && !priorColors.has(match[1]), "AppAppearanceUnknownColorReference", match[1]);
      if (value.startsWith("cus-f--"))
        requireValue(fonts.has(value.slice(7)) || unchanged && !priorFonts.has(value.slice(7)), "AppAppearanceUnknownFontReference", value);
    } else if (Array.isArray(value))
      value.forEach((child2, index2) => references2(child2, Array.isArray(previous) ? previous[index2] : void 0));
    else if (value !== null && typeof value === "object")
      for (const [key2, child2] of Object.entries(value))
        references2(child2, previous !== null && previous !== void 0 && !Array.isArray(previous) && typeof previous === "object" ? previous[key2] : void 0);
  };
  references2(json5(attrs), json5(validationBaseline));
  return { attrs: json5(attrs), validationBaseline: json5(validationBaseline) };
}
function prepareAppSettings(input2) {
  exact(input2, ["baseline", "category", "patch", "references", "resources"], ["appearanceAssembly", "reorderMenus", "removeEmptyMenuGroupIds", "removeMenuItemIds"], "input");
  validateAppBaseline(input2.baseline);
  requireValue(input2.appearanceAssembly === void 0 || input2.category === "Appearance", "AppAppearanceContextCategory", "appearanceAssembly");
  requireValue(input2.reorderMenus === void 0 || input2.category === "Menus" && typeof input2.reorderMenus === "boolean", "AppMenuContextCategory", "reorderMenus");
  requireValue(input2.removeEmptyMenuGroupIds === void 0 || input2.category === "Menus" && Array.isArray(input2.removeEmptyMenuGroupIds) && input2.removeEmptyMenuGroupIds.length > 0, "AppMenuContextCategory", "removeEmptyMenuGroupIds");
  requireValue(input2.removeMenuItemIds === void 0 || input2.category === "Menus" && Array.isArray(input2.removeMenuItemIds) && input2.removeMenuItemIds.length > 0, "AppMenuContextCategory", "removeMenuItemIds");
  const baseline = input2.baseline.definition, definition = structuredClone(baseline), patch = structuredClone(object(input2.patch, "patch"));
  requireValue((Object.keys(patch).length > 0 || !!input2.removeEmptyMenuGroupIds?.length || !!input2.removeMenuItemIds?.length) && Array.isArray(input2.references), "EmptyAppSettingsPatch", "patch");
  if (input2.category === "Info") {
    exact(patch, [], ["Title", "Description", "IconUrl"], "patch");
    for (const [key2, value] of Object.entries(patch)) {
      requireValue(typeof value === "string", "AppInfoType", key2);
      definition[key2] = value;
    }
    const info = Object.fromEntries(["Title", "WorkspaceID", "Description", "IconUrl"].filter((k) => typeof definition[k] === "string").map((k) => [k, definition[k]]));
    validator(input2.resources, "Info").validate(json5(info));
  } else {
    requireValue(["Appearance", "Menus", "Css"].includes(input2.category), "UnsupportedAppCategory", "category");
    const layout2 = definition.LayoutView === void 0 || definition.LayoutView === null ? {} : object(definition.LayoutView, "LayoutView");
    if (input2.category === "Css") {
      exact(patch, ["customcss"], [], "patch");
      requireValue(typeof patch.customcss === "string", "AppCssType", "customcss");
      layout2.customcss = patch.customcss;
    }
    if (input2.category === "Appearance") {
      const prior = layout2.attrs === void 0 ? {} : object(layout2.attrs, "attrs");
      if (input2.appearanceAssembly !== void 0) {
        const assembled = assembleAppearance(patch, prior, input2.appearanceAssembly);
        validator(input2.resources, "Appearance").validate(assembled.attrs, assembled.validationBaseline);
        layout2.attrs = assembled.attrs;
      } else {
        exact(patch, [], ["appearance", "navigator-menu", "GlobalColors", "GlobalFonts"], "patch");
        const attrs = merge2(json5(prior), json5(patch));
        validator(input2.resources, "Appearance").validate(attrs, json5(prior));
        layout2.attrs = attrs;
      }
    }
    if (input2.category === "Menus") {
      exact(patch, [], ["sort", "sortVer", "closeautoadd"], "patch");
      if (Object.hasOwn(patch, "sort") || input2.removeEmptyMenuGroupIds !== void 0 || input2.removeMenuItemIds !== void 0) {
        if (!Object.hasOwn(patch, "sort"))
          patch.sort = [];
        requireValue(Array.isArray(patch.sort) && (layout2.sort === void 0 || Array.isArray(layout2.sort)), "AppMenuCollectionType", "sort");
        layout2.sort = mergeAppMenus(layout2.sort ?? [], patch.sort, input2.baseline.identity, input2.references, input2.reorderMenus, input2.removeEmptyMenuGroupIds, input2.removeMenuItemIds);
        if (layout2.sortVer === void 0)
          layout2.sortVer = 1;
        if (layout2.closeautoadd === void 0)
          layout2.closeautoadd = false;
      }
      for (const key2 of ["sortVer", "closeautoadd"])
        if (Object.hasOwn(patch, key2))
          layout2[key2] = patch[key2];
      const menus = Object.fromEntries(["sort", "sortVer", "closeautoadd"].filter((k) => Object.hasOwn(layout2, k)).map((k) => [k, layout2[k]]));
      const priorMenus = Object.fromEntries(["sort", "sortVer", "closeautoadd"].filter((k) => baseline.LayoutView && Object.hasOwn(object(baseline.LayoutView, "LayoutView"), k)).map((k) => [k, object(baseline.LayoutView, "LayoutView")[k]]));
      if (Array.isArray(menus.sort))
        priorMenus.sort = appMenuValidationBaseline(priorMenus.sort ?? [], menus.sort);
      validator(input2.resources, "Menus").validate(json5(menus), json5(priorMenus));
    }
    definition.LayoutView = json5(layout2);
  }
  const changedPaths = diffViewPaths(json5(baseline), json5(definition));
  requireValue(changedPaths.length > 0, "NoAppSettingsDifference", "patch");
  return deepFreeze({
    kind: "AppCandidate",
    operation: "Update",
    category: input2.category,
    workspaceId: input2.baseline.identity.workspaceId,
    identity: structuredClone(input2.baseline.identity),
    baseline: structuredClone(baseline),
    definition,
    changedPaths,
    resources: structuredClone(input2.resources)
  });
}
function resourceIds(items, key2) {
  const ids = /* @__PURE__ */ new Set();
  for (const item3 of items) {
    const id10 = int64(item3[key2], key2);
    requireValue(!ids.has(id10), "DuplicateAppResourceIdentity", key2);
    ids.add(id10);
  }
  return ids;
}
function validateResources(category4, items, baseline, resources3, identity2) {
  const names3 = { Group: "Groups", Metadata: "Metadata", Tag: "Tags" };
  const sourceSchema = appSchema(resources3, category4), schema3 = compileJsonSchema(sourceSchema);
  if (category4 !== "Theme")
    schema3.validate(json5({ [names3[category4]]: items }), json5({ [names3[category4]]: baseline }));
  const allRecords = items.map((v) => object(v, "resource")), key2 = category4 === "Metadata" ? "CategoryID" : "ID";
  const records = allRecords.filter((record46, index2) => !same13(record46, baseline[index2]));
  for (const record46 of records)
    requireValue(allRecords.filter((other) => other[key2] === record46[key2]).length === 1, "DuplicateAppResourceIdentity", key2);
  if (category4 === "Theme") {
    const ids = /* @__PURE__ */ new Set();
    for (const record46 of records) {
      requireValue(record46.Type === 0 || record46.Type === 1, "AppThemeType", "Type");
      const id10 = text(record46.ID, "ID");
      requireValue(!ids.has(id10), "DuplicateAppResourceIdentity", "ID");
      ids.add(id10);
      text(record46.Name, "Name");
      requireValue(record46.Type === 0 ? id10 === "".concat(identity2.appId, "_").concat(identity2.applicationId) : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id10), "AppThemeIdentity", "ID");
      if (record46.Type === 0) {
        const config3 = object(record46.Config, "Config"), ext = record46.Ext == null ? {} : object(record46.Ext, "Ext");
        const prior = baseline.find((v) => v.ID === id10), priorRecord = prior ? object(prior, "prior") : void 0;
        const priorConfig = priorRecord?.Config === void 0 ? void 0 : object(priorRecord.Config, "prior/Config");
        const oldExt = priorRecord?.Ext == null ? {} : object(priorRecord.Ext, "prior/Ext");
        const project2 = (config4, extension3) => json5({
          ...config4,
          ...Object.hasOwn(extension3, "controlDefaultId") ? { controlDefaultId: extension3.controlDefaultId } : {}
        });
        schema3.validate(project2(config3, ext), priorConfig === void 0 ? void 0 : project2(priorConfig, oldExt));
        if (Object.hasOwn(ext, "controlDefaultId") && ext.controlDefaultId !== oldExt.controlDefaultId) {
          const allowed2 = object(object(object(sourceSchema, "styles").$defs, "styles/$defs").systemControlStyleId, "systemControlStyleId").enum;
          requireValue(Array.isArray(allowed2) && allowed2.includes(ext.controlDefaultId), "AppControlStyleNotMigrated", "Ext/controlDefaultId");
        }
      } else
        requireValue(baseline.some((v) => v.ID === id10 && same13(v, record46)), "AppControlThemeNotMigrated", "Theme");
    }
  } else
    resourceIds(records, key2);
  if (category4 === "Metadata")
    for (const record46 of records) {
      const children3 = record46.Metadatas.map((v) => object(v, "metadata")), ids = resourceIds(children3, "ID"), parents = /* @__PURE__ */ new Map();
      for (const child2 of children3) {
        const parent = int64(child2.ParentID);
        requireValue(parent === record46.CategoryID || ids.has(parent), "AppMetadataParentMissing", "ParentID");
        parents.set(String(child2.ID), parent);
      }
      const previous = baseline.find((v) => v.CategoryID === record46.CategoryID);
      if (previous)
        for (const child2 of children3) {
          const old = object(previous, "prior").Metadatas.map((v) => object(v, "metadata")).find((v) => v.ID === child2.ID);
          requireValue(!old || child2.ParentID === old.ParentID, "AppMetadataParentChanged", "ParentID");
        }
      for (const id10 of ids) {
        const seen = /* @__PURE__ */ new Set();
        let current = id10;
        while (parents.has(current)) {
          requireValue(!seen.has(current), "AppMetadataCycle", "ParentID");
          seen.add(current);
          current = parents.get(current);
        }
      }
    }
  if (category4 === "Metadata") {
    const identities = (values3) => values3.flatMap((r) => [{ ID: r.CategoryID }, ...r.Metadatas.map((v) => ({ ID: object(v, "metadata").ID }))]);
    const changedIds = resourceIds(identities(records), "ID"), contextIds = identities(allRecords);
    for (const id10 of changedIds)
      requireValue(contextIds.filter((other) => other.ID === id10).length === 1, "DuplicateAppResourceIdentity", "ID");
  }
  if (category4 === "Tag") {
    const tags = (values3) => values3.flatMap((r) => r.Tags.map((v) => object(v, "tag")));
    const changedTags = tags(records), contextTags = tags(allRecords), ids = resourceIds(changedTags, "TagID");
    for (const id10 of ids)
      requireValue(contextTags.filter((other) => other.TagID === id10).length === 1, "DuplicateAppResourceIdentity", "TagID");
    for (const tag of changedTags)
      for (const id10 of tag.TargetTagIDs)
        requireValue(contextTags.some((other) => other.TagID === int64(id10)), "AppTagTargetMissing", "TargetTagIDs");
  }
}
function prepareAppResources(input2) {
  exact(input2, ["identity", "category", "baseline", "upserts", "baselineEvidence", "resources"], [], "input");
  validateAppIdentity(input2.identity);
  requireValue(["Theme", "Group", "Metadata", "Tag"].includes(input2.category), "UnsupportedAppResourceCategory", "category");
  exact(input2.baselineEvidence, ["source", "responseHash", "complete"], [], "baselineEvidence");
  sha256(input2.baselineEvidence.responseHash);
  requireValue(input2.baselineEvidence.source === "IndependentMcpRead" && input2.baselineEvidence.complete === true && Array.isArray(input2.baseline) && Array.isArray(input2.upserts) && input2.upserts.length > 0, "IncompleteAppResourceBaseline", "baseline");
  if (input2.category === "Metadata")
    requireValue(input2.upserts.every((record46) => !Object.hasOwn(object(record46, "metadata"), "Ext")), "AppMetadataCategoryExtensionReadOnly", "upserts/Ext");
  const nested2 = input2.category === "Metadata" ? { field: "Metadatas", key: "ID" } : input2.category === "Tag" ? { field: "Tags", key: "TagID" } : void 0;
  const definition = mergeItems(json5(input2.baseline), json5(input2.upserts), input2.category === "Metadata" ? "CategoryID" : "ID", nested2);
  if (input2.category === "Metadata") {
    const previous = new Map(input2.baseline.map((record46) => [record46.CategoryID, object(record46, "metadata")]));
    for (const record46 of definition) {
      const category4 = object(record46, "metadata"), prior = previous.get(record46.CategoryID);
      if (!prior) {
        if (!Object.hasOwn(category4, "Status"))
          category4.Status = 1;
        if (!Object.hasOwn(category4, "Metadatas"))
          category4.Metadatas = [];
      }
      if (!Array.isArray(category4.Metadatas))
        continue;
      const existingIds = new Set(prior?.Metadatas?.map((child2) => object(child2, "metadata").ID));
      for (const child2 of category4.Metadatas) {
        const item3 = object(child2, "metadata");
        if (existingIds.has(item3.ID))
          continue;
        requireValue(item3.ParentID != null && item3.ParentID !== "0" && item3.ParentID !== 0, "AppMetadataParentRequired", "Metadatas[].ParentID");
        if (!Object.hasOwn(item3, "Order"))
          item3.Order = 0;
        if (!Object.hasOwn(item3, "Status"))
          item3.Status = 1;
      }
    }
  }
  if (input2.category === "Tag")
    requireValue(input2.upserts.every((v) => v.ID !== "0"), "DefaultAppTagCategoryReadOnly", "ID");
  validateResources(input2.category, definition, input2.baseline, input2.resources, input2.identity);
  const changedPaths = diffViewPaths(json5(input2.baseline), json5(definition));
  requireValue(changedPaths.length > 0, "NoAppResourceDifference", "upserts");
  return deepFreeze({
    kind: "AppCandidate",
    operation: "Update",
    category: input2.category,
    workspaceId: input2.identity.workspaceId,
    identity: structuredClone(input2.identity),
    definition,
    baseline: structuredClone(input2.baseline),
    changedPaths,
    resources: structuredClone(input2.resources)
  });
}

// dist/core/domains/list/list-metadata.js
var actions = ["add", "edit", "view"];
var isObject4 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var fail4 = (message) => {
  throw new ProtocolError("InvalidListMetadata", message);
};
function isUnconfiguredListLayout(value) {
  return value === void 0 || value === "" || isObject4(value) && Object.keys(value).length === 0;
}
function isSupportedListInfoType(type2) {
  return [1, 8, 16, 32, 64, 103, 105].includes(type2);
}
function validateListInfo(value, baseline) {
  if (isBuilderWhitespace(value.ListID ?? ""))
    fail4("listInfo.ListID is required.");
  if (isBuilderWhitespace(value.Title ?? ""))
    fail4("listInfo.Title is required.");
  if (![0, 1, 2].includes(value.Status))
    fail4("listInfo.Status must be 0, 1, or 2.");
  if (!isSupportedListInfoType(value.Type))
    fail4("listInfo.Type is not a supported Data List type.");
  const layout2 = value.LayoutView;
  if (isUnconfiguredListLayout(layout2) && (layout2 !== void 0 || baseline?.ListID === value.ListID && baseline.LayoutView === void 0))
    return;
  if (!isObject4(layout2))
    return fail4("listInfo.LayoutView must be a JSON object.");
  for (const action2 of actions) {
    if (Object.hasOwn(layout2, action2) && (typeof layout2[action2] !== "string" || isBuilderWhitespace(layout2[action2])))
      fail4("listInfo.LayoutView.".concat(action2, " must be a non-empty string."));
  }
}
function merge3(target6, patch) {
  for (const [key2, value] of Object.entries(patch)) {
    const previous = target6[key2];
    if (isObject4(previous) && isObject4(value))
      merge3(previous, value);
    else
      Object.defineProperty(target6, key2, { value: structuredClone(value), enumerable: true, writable: true, configurable: true });
  }
}
function updateListMetadata(current, patch, formIds = []) {
  assertJson(patch);
  if (patch.title == null && patch.description == null && patch.isVerRecord == null && patch.hasComment == null && patch.layoutView === void 0)
    fail4("At least one editable listInfo property is required.");
  if (patch.title != null && isBuilderWhitespace(patch.title))
    fail4("title cannot be empty. (Parameter 'title')");
  if (patch.layoutView !== void 0 && !isObject4(patch.layoutView))
    fail4("layoutView must be a JSON object. (Parameter 'layoutView')");
  const updated = structuredClone(current);
  if (patch.title != null)
    updated.Title = trimBuilderWhitespace(patch.title);
  if (patch.description != null)
    updated.Description = patch.description;
  if (patch.isVerRecord != null)
    updated.IsVerRecord = patch.isVerRecord;
  if (patch.hasComment != null)
    updated.HasComment = patch.hasComment;
  updated.IsItemPerm = true;
  if (patch.layoutView !== void 0) {
    const previous = current.LayoutView;
    if (!isUnconfiguredListLayout(previous) && !isObject4(previous))
      fail4("Existing LayoutView must be an object.");
    const layout2 = isObject4(previous) ? structuredClone(previous) : {};
    merge3(layout2, patch.layoutView);
    updated.LayoutView = layout2;
  }
  validateListInfo(updated, current);
  const binding3 = (value, action2) => isObject4(value.LayoutView) ? value.LayoutView[action2] : void 0;
  const same17 = (left, right) => left === void 0 || right === void 0 ? left === right : canonicalJson(left) === canonicalJson(right);
  if (formIds.length && actions.some((action2) => !same17(binding3(updated, action2), binding3(current, action2)))) {
    for (const action2 of actions) {
      const id10 = binding3(updated, action2);
      if (id10 !== void 0 && id10 !== "default" && !formIds.includes(id10))
        fail4("listInfo.LayoutView.".concat(action2, " must reference an existing form LayoutID."));
    }
  }
  return updated;
}

// dist/core/domains/document-library/document-library.js
function validateDocumentTarget(target6, root = false) {
  exact(target6, ["applicationId", "listId", "objectId", "listType"], [], "target");
  int64(target6.applicationId);
  int64(target6.listId);
  int64(target6.objectId);
  requireValue(target6.listType === 16 && (!root || target6.objectId === target6.listId), "DocumentIdentityMismatch", "target");
}
function documentBuiltinShapes(resources3) {
  const resource8 = requireFixedResource(resources3, DOCUMENT_SAMPLE_PATH, "Sample");
  const value = JSON.parse(resource8.content);
  requireValue(Array.isArray(value), "InvalidDocumentSample", DOCUMENT_SAMPLE_PATH);
  const fields2 = value.map((f) => object(f, "sample.field"));
  requireValue(fields2.length === DOCUMENT_BUILTIN_NAMES.length && DOCUMENT_BUILTIN_NAMES.every((n) => fields2.filter((f) => f.InternalName === n).length === 1), "InvalidDocumentSample", "InternalName");
  return fields2;
}
function validateDocumentMetadata(value, target6, resources3) {
  validateDocumentTarget(target6);
  assertJson(value);
  const shapes = documentBuiltinShapes(resources3);
  const m = object(value, "metadata");
  requireValue(m.Type === 16 && m.ListId === target6.listId && m.ListSetId === target6.applicationId && Number.isSafeInteger(m.AppId) && Number(m.AppId) > 0 && typeof m.ReadOnly === "boolean" && (m.LayoutView == null || typeof m.LayoutView === "string") && Array.isArray(m.Fields), "DocumentMetadataIncompleteOrWrongOwner", "metadata");
  const fields2 = m.Fields.map((v, i) => {
    const carrier = object(v, "Fields/" + i), f = object(carrier.Definition, "Definition");
    requireValue(typeof carrier.ReadOnly === "boolean" && typeof f.IsSystem === "boolean" && typeof f.InternalName === "string" && typeof f.FieldName === "string" && typeof f.FieldID === "string", "DocumentFieldIncomplete", "Fields/" + i);
    const contextual = /^-[1-5]$/.test(f.FieldID);
    if (contextual)
      requireValue(f.ListID === "0" && f.IsSystem && carrier.ReadOnly && f.InternalName === shapes.find((shape2) => shape2.FieldID === f.FieldID)?.InternalName, "DocumentContextualFieldMismatch", "FieldID");
    else
      requireValue(int64(f.FieldID) && f.ListID === target6.listId, "DocumentFieldOwnerMismatch", "ListID");
    requireValue(!f.IsSystem || carrier.ReadOnly || f.InternalName === "Title", "DocumentSystemFieldMustBeReadOnly", "ReadOnly");
    return f;
  });
  for (const key2 of ["FieldID", "FieldName", "InternalName"])
    requireValue(new Set(fields2.map((f) => f[key2])).size === fields2.length, "DuplicateDocumentField", key2);
  for (const shape2 of shapes) {
    const found = fields2.filter((f) => f.InternalName === shape2.InternalName);
    requireValue(found.length === 1 && ["FieldName", "FieldType", "Type", "IsSystem"].every((k) => found[0][k] === shape2[k]), "MissingOrReplacedDocumentBuiltin", String(shape2.InternalName));
  }
  return deepFreeze(structuredClone(value));
}
function validateDocumentFieldPreservation(before, after) {
  for (const raw3 of before) {
    const f = object(raw3, "baseline.field");
    if (f.IsSystem !== true && !DOCUMENT_BUILTIN_NAMES.includes(f.InternalName))
      continue;
    const matches6 = after.filter((v) => object(v, "field").FieldID === f.FieldID);
    requireValue(matches6.length === 1 && canonicalJson(matches6[0]) === canonicalJson(raw3), "DocumentBuiltinFieldProtected", String(f.InternalName));
  }
}
function prepareDocumentCreate(input2) {
  exact(input2, ["target", "title", "description", "resources"], [], "DocumentCreate");
  validateDocumentTarget(input2.target, true);
  documentBuiltinShapes(input2.resources);
  return candidate({
    objectKind: "DocumentLibrary",
    operation: "Create",
    target: input2.target,
    definition: { ListID: input2.target.listId, Type: 16, Title: input2.title, Description: input2.description },
    resources: input2.resources,
    references: [],
    changedPaths: ["/Title", "/Description"]
  });
}
function prepareDocumentUpdate(input2) {
  exact(input2, ["target", "baseline", "patch", "resources"], ["formIds"], "DocumentUpdate");
  validateDocumentTarget(input2.target, true);
  documentBuiltinShapes(input2.resources);
  requireValue(input2.baseline.ListID === input2.target.listId && input2.baseline.Type === 16, "DocumentIdentityMismatch", "baseline");
  exact(input2.patch, [], ["Title", "Description", "IsVerRecord", "HasComment", "LayoutView"], "patch");
  requireValue(Object.keys(input2.patch).length > 0, "EmptyDocumentPatch", "patch");
  const { Title, Description, IsVerRecord, HasComment, LayoutView } = input2.patch;
  requireValue((Title == null || typeof Title === "string") && (Description == null || typeof Description === "string") && (IsVerRecord == null || typeof IsVerRecord === "boolean") && (HasComment == null || typeof HasComment === "boolean"), "DocumentPatchMustBeExpressible", "patch");
  const native2 = input2.baseline.LayoutView;
  const decoded = typeof native2 === "string" && native2 !== "" ? JSON.parse(native2) : native2;
  const baseline = { ...structuredClone(input2.baseline), LayoutView: decoded };
  if (native2 === void 0)
    delete baseline.LayoutView;
  const updated = updateListMetadata(baseline, {
    ...Title === void 0 ? {} : { title: Title },
    ...Description === void 0 ? {} : { description: Description },
    ...IsVerRecord === void 0 ? {} : { isVerRecord: IsVerRecord },
    ...HasComment === void 0 ? {} : { hasComment: HasComment },
    ...LayoutView === void 0 ? {} : { layoutView: LayoutView }
  }, input2.formIds);
  const definition = { ...updated };
  if (LayoutView === void 0) {
    if (native2 === void 0)
      delete definition.LayoutView;
    else
      definition.LayoutView = native2;
  } else if (typeof native2 === "string")
    definition.LayoutView = canonicalJson(updated.LayoutView);
  const changedPaths = Object.keys(definition).filter((key2) => input2.baseline[key2] === void 0 || canonicalJson(definition[key2]) !== canonicalJson(input2.baseline[key2])).map((key2) => "/" + key2);
  return candidate({
    objectKind: "DocumentLibrary",
    operation: "Update",
    target: input2.target,
    baseline: input2.baseline,
    definition,
    changedPaths,
    resources: input2.resources,
    references: []
  });
}
var DocumentLibraryFacade = class {
  create = prepareDocumentCreate;
  update = prepareDocumentUpdate;
  fields(input2, metadata2, lookupSources) {
    validateDocumentMetadata(metadata2, input2.target, input2.resources);
    requireValue(!metadata2.ReadOnly && canonicalJson(input2.baseline.definitions) === canonicalJson(metadata2.Fields.map((c) => c.Definition)), "DocumentFieldBaselineMismatch", "fields");
    const prepared = prepareFields(input2, lookupSources);
    validateDocumentFieldPreservation(prepared.existing, [...prepared.existing, ...prepared.added]);
    return prepared;
  }
  layoutTitle(target6, kind3, baseline, title, metadata2, resources3) {
    validateDocumentMetadata(metadata2, target6, resources3);
    requireValue(!metadata2.ReadOnly, "DocumentReadOnly", "metadata");
    return prepareLayoutTitle(target6, kind3, baseline, title, resources3);
  }
  /** Only own receipt-confirmed additions are editable; native/system metadata remains an observation. */
  ownFields(target6, fields2, metadata2, resources3) {
    validateDocumentMetadata(metadata2, target6, resources3);
    requireValue(!metadata2.ReadOnly && Array.isArray(fields2), "DocumentReadOnlyOrMissingFields", "metadata/fields");
    for (const confirmed of fields2) {
      const matches6 = metadata2.Fields.filter((c) => c.Definition.FieldID === confirmed.field.FieldID);
      requireValue(matches6.length === 1 && !matches6[0].ReadOnly && !matches6[0].Definition.IsSystem, "DocumentFieldNotEditable", "Fields");
      const observed = matches6[0].Definition;
      for (const [key2, value] of Object.entries(confirmed.field)) {
        const actual = key2 === "Rules" && typeof observed.Rules === "string" ? JSON.parse(observed.Rules) : observed[key2];
        requireValue(actual !== void 0 && canonicalJson(actual) === canonicalJson(value), "DocumentConfirmedFieldMetadataMismatch", key2);
      }
    }
  }
  formInsertion(input2, metadata2) {
    this.ownFields(input2.target, input2.fields, metadata2, input2.resources);
    return prepareFormFieldInsertion({ ...input2, trustedValidationFields: this.validationFields(metadata2) });
  }
  validationFields(metadata2) {
    return metadata2.Fields.map(({ Definition: field3 }) => ({
      ...structuredClone(field3),
      Rules: typeof field3.Rules === "string" ? JSON.parse(field3.Rules) : field3.Rules
    }));
  }
  formUpdate(target6, baseline, definition, fields2, changedPaths, metadata2, resources3) {
    this.ownFields(target6, fields2, metadata2, resources3);
    return prepareFormUpdate(target6, baseline, definition, fields2, changedPaths, resources3, this.validationFields(metadata2));
  }
  viewColumns(target6, baseline, fields2, input2, metadata2, resources3) {
    this.ownFields(target6, fields2.fields, metadata2, resources3);
    return prepareListViewColumns(target6, baseline, fields2, input2, resources3);
  }
  /** Native FieldName/Type/Rules come from this library's necessary metadata, including contextual fields. */
  viewFilter(target6, baseline, fields2, filter2, metadata2, resources3) {
    requireValue(fields2.listId === target6.listId && fields2.definitionProof === "HardValidatedFixedRequest" && Array.isArray(fields2.fields) && fields2.fields.every((f) => isFieldWriteAcknowledgement(f.proof) && f.definitionProof === "HardValidatedFixedRequest" && f.runId.length > 0 && f.actionRef.length > 0 && f.runId === fields2.fields[0].runId), "DocumentFilterFieldContextMismatch", "fields");
    validateDocumentMetadata(metadata2, target6, resources3);
    exact(filter2, ["plan", "mode", "fixedKeys"], ["path"], "filter");
    const layoutPath = layoutResources(baseline.Type).schema;
    const fixed2 = requireFixedResources(resources3, [["schemas/data-filter/schema.json", "Schema"], [layoutPath, "Schema"]]);
    const layout2 = object(JSON.parse(fixed2.get(layoutPath).content), "layoutMetadata");
    requireValue(layout2.type === baseline.Type, "DocumentFilterLayoutIncomplete", "layout");
    const values3 = metadata2.Fields.map(({ Definition: f }) => {
      return { fieldName: f.FieldName, type: f.Type, rules: typeof f.Rules === "string" ? JSON.parse(f.Rules) : f.Rules };
    });
    const input2 = {
      target: target6,
      baseline,
      fields: { listId: target6.listId, values: values3 },
      plan: filter2.plan,
      mode: filter2.mode,
      fixedKeys: filter2.fixedKeys,
      baselineEvidence: { source: "McpRead", complete: true, contentHash: sha256(contentDigest(canonicalJson(baseline))) },
      approvedPaths: [filter2.path ?? "/LayoutView/filter"]
    };
    checkViewPrepareInput(input2);
    const validator2 = compileViewFilterSchema(JSON.parse(fixed2.get("schemas/data-filter/schema.json").content));
    const built = buildViewFilter(input2), ignored = validateViewFilter(input2, built.definition, validator2);
    return deepFreeze(finishViewFilter(input2, built, resources3, ignored));
  }
  notification(input2, metadata2) {
    validateDocumentMetadata(metadata2, input2.target, input2.resources);
    requireValue(!metadata2.ReadOnly && input2.scope !== void 0 && input2.fields.every((f) => metadata2.Fields.some((c) => c.Definition.FieldID === f.field.FieldID && c.Definition.ListID === input2.target.listId)), "DocumentNotificationFieldMismatch", "fields/scope");
    return prepareNotification(input2, notificationDateFields(metadata2.Fields.map((f) => f.Definition)));
  }
};

// dist/core/domains/form-report/list-view.js
var formReportListViewSample = layoutResources(0).sample;
function formReportViewSample(input2) {
  exact(input2, ["title", "columnFieldIds"], ["type"], "appendListView");
  const type2 = input2.type === void 0 ? 0 : input2.type;
  requireValue(nativeLayoutTypes(32).includes(type2), "ReportViewTypeInvalid", "type");
  return layoutResources(type2).sample;
}
function reportViewSettings(type2, fields2) {
  if (type2 === 0 || type2 === 999) {
    const layout2 = defaultViewColumns(fields2);
    if (type2 === 999)
      layout2.forEach((column) => column.Mobile = 0);
    return { layout: layout2, sort: [], query: [] };
  }
  const title = fields2.find((field3) => field3.Type === "input");
  requireValue(title, "ReportViewTitleFieldRequired", "columnFieldIds");
  if (type2 === 998)
    return { TitleField: title.FieldName };
  const dates = fields2.filter((field3) => field3.Type === "datepicker" && (type2 !== 105 || !field3.IsSystem));
  const start = dates[0];
  requireValue(start, "ReportViewDateFieldRequired", "columnFieldIds");
  if (type2 === 102)
    return { Columns: { Title: title.FieldName, DateTime: start.FieldName } };
  const end = dates[1] ?? start;
  if (type2 === 100)
    return { Columns: { Title: title.FieldName, StartTime: start.FieldName, EndTime: end.FieldName } };
  return { TaskNameField: title.FieldName, StartDateField: start.FieldName, EndDateField: end.FieldName };
}
function buildFormReportListView(report2, input2, layoutId, resources3) {
  formReportViewSample(input2);
  const type2 = input2.type ?? 0;
  const title = text(input2.title, "appendListView/title").trim();
  requireValue(title.length > 0, "InvalidString", "appendListView/title");
  const views2 = report2.Layouts.filter((layout2) => Number(layout2.Type) !== 1);
  const defaults2 = views2.filter((view3) => view3.IsDefault === true);
  requireValue(defaults2.length === 1 && defaults2[0].IsItemPerm !== true, "ReportDefaultViewInvalid", "Layouts");
  requireValue(!views2.some((view3) => text(view3.Title, "Layouts/Title").trim().toLowerCase() === title.toLowerCase()), "ReportViewTitleAlreadyExists", "appendListView/title");
  int64(layoutId, "LayoutID");
  requireValue(layoutId !== report2.Model.ID && !report2.Fields.some((field3) => field3.FieldID === layoutId) && !report2.Layouts.some((layout2) => layout2.LayoutID === layoutId), "ReportLayoutIdentityMismatch", "LayoutID");
  const ids = input2.columnFieldIds;
  requireValue(Array.isArray(ids) && ids.length > 0 && new Set(ids).size === ids.length, "ReportViewColumnsInvalid", "appendListView/columnFieldIds");
  const fields2 = ids.map((id10) => {
    const stored = report2.Fields.find((field3) => field3.FieldID === int64(id10, "columnFieldIds"));
    requireValue(stored, "ReportViewFieldMissing", id10);
    return {
      FieldID: id10,
      FieldName: text(stored.FieldName, "Fields/FieldName"),
      InternalName: text(stored.InternalName, "Fields/InternalName"),
      DisplayName: text(stored.DisplayName, "Fields/DisplayName"),
      Type: text(stored.Type, "Fields/Type"),
      Rules: stored.Rules == null || stored.Rules === "" ? {} : object(JSON.parse(text(stored.Rules, "Fields/Rules")), "Fields/Rules"),
      IsSystem: stored.IsSystem === true
    };
  });
  const viewIndex = views2.map((view3) => {
    const ext = view3.Ext1 == null || view3.Ext1 === "" ? {} : object(JSON.parse(text(view3.Ext1, "Layouts/Ext1")), "Layouts/Ext1");
    return { LayoutID: int64(view3.LayoutID), Url: typeof ext.Url === "string" ? ext.Url : null };
  });
  return configureLayout({
    operation: "create",
    type: type2,
    title,
    isDefault: false,
    isItemPerm: false,
    settings: reportViewSettings(type2, fields2)
  }, { listType: 32, fields: fields2, layouts: [], viewIndex, generatedId: layoutId, resources: resources3 }).definition;
}

// dist/core/domains/report/view-edits.js
function configureReportViews(views2, fields2, edits, type2) {
  requireValue(Array.isArray(edits) && edits.length > 0, "ReportViewEditRequired", "views");
  const touched = /* @__PURE__ */ new Set();
  const resolve2 = (id10) => {
    const field3 = fields2.find((f) => f.FieldID === int64(id10));
    requireValue(field3, "ReportViewFieldMissing", id10);
    return field3;
  };
  for (const edit of edits) {
    exact(edit, ["viewId"], ["type", "title", "columnFieldIds", "sort", "filter"], "view");
    const id10 = int64(edit.viewId);
    requireValue(!touched.has(id10) && !fields2.some((f) => f.FieldID === id10), "ReportLayoutIdentityMismatch", id10);
    touched.add(id10);
    let view3 = views2.find((v) => v.LayoutID === id10);
    if (!view3) {
      requireValue(edit.columnFieldIds !== void 0, "ReportViewColumnsInvalid", id10);
      const kind3 = edit.type ?? 0;
      requireValue([0, 999, 998, 100, 102, 105].includes(kind3), "ReportViewTypeInvalid", id10);
      view3 = {
        LayoutID: id10,
        Type: kind3,
        Title: text(edit.title, "title"),
        IsDefault: false,
        IsItemPerm: false,
        LayoutView: kind3 === 0 || kind3 === 999 ? { sort: [], query: [], filter: [] } : { query: [], Filter: [], ...kind3 === 998 ? { Columns: 2, Records: 10, Sort: [] } : kind3 === 105 ? { Scope: "month", Sort: [] } : { Scope: kind3 === 100 ? 8 : 1 } },
        Ext1: { Url: "view-" + id10 },
        Read: []
      };
      views2.push(view3);
    }
    requireValue(Object.keys(edit).some((k) => !["viewId", "type"].includes(k)) && (edit.type === void 0 || view3.Type === edit.type), "ReportViewTypeInvalid", id10);
    if (edit.title !== void 0)
      view3.Title = text(edit.title, "title");
    const layout2 = object(view3.LayoutView, "LayoutView");
    if (edit.filter !== void 0) {
      exact(edit.filter, ["plan", "fixedKeys"], [], "filter");
      const { plan, fixedKeys } = edit.filter;
      requireValue(Array.isArray(fixedKeys), "ReportFilterKeysInvalid", id10);
      const key2 = LAYOUT_CONTRACTS[view3.Type]?.view.includes("Filter") ? "Filter" : "filter";
      const available = fields2.map((f) => ({ fieldName: f.FieldName, type: f.Type, rules: f.Rules }));
      const { nodes: nodes2, allocatedKeys } = mutateFilter(layout2[key2], plan, "auto", available, fixedKeys);
      requireValue(allocatedKeys.length === fixedKeys.length, "ReportFilterKeysInvalid", id10);
      const check = (items) => {
        requireValue(items.length <= 50, "FilterSizeSchema", id10);
        for (const item3 of items) {
          requireValue(item3.pre === "and" || item3.pre === "or", "ReportFilterConnectorInvalid", id10);
          if (Array.isArray(item3.conditions))
            check(item3.conditions);
        }
      };
      check(nodes2);
      resolveFilterMetadata(nodes2, layout2[key2], available);
      validateFilterDomain(nodes2, available, void 0, true);
      layout2[key2] = nodes2;
    }
    if (edit.columnFieldIds !== void 0) {
      const ids = edit.columnFieldIds;
      requireValue(Array.isArray(ids) && ids.length && new Set(ids).size === ids.length, "ReportViewColumnsInvalid", id10);
      const selected = ids.map(resolve2);
      if (view3.Type !== 0 && view3.Type !== 999) {
        Object.assign(layout2, reportViewSettings(view3.Type, selected));
      } else {
        const retained = new Map((Array.isArray(layout2.layout) ? layout2.layout : []).map((item3) => {
          const column = object(item3, "column");
          return [column.FieldID, column];
        }));
        layout2.layout = defaultViewColumns(selected).map((column, index2) => {
          const prior = retained.get(column.FieldID);
          return { ...column, ...prior, FieldName: selected[index2].FieldName, Order: index2 + 1, Show: true, ...view3.Type === 999 && { Mobile: 0 } };
        });
      }
    }
    if (edit.sort !== void 0) {
      requireValue(Array.isArray(edit.sort) && edit.sort.length <= 2, "ReportViewSortInvalid", id10);
      const sorted = /* @__PURE__ */ new Set();
      const key2 = [0, 999].includes(view3.Type) ? "sort" : "Sort";
      requireValue(LAYOUT_CONTRACTS[view3.Type]?.view.includes(key2), "ReportViewSortInvalid", id10);
      layout2[key2] = edit.sort.map((s) => {
        exact(s, ["fieldId", "descending"], [], "sort");
        requireValue(!sorted.has(s.fieldId) && typeof s.descending === "boolean", "ReportViewSortInvalid", s.fieldId);
        sorted.add(s.fieldId);
        return { SortName: resolve2(s.fieldId).FieldName, SortByDesc: s.descending };
      });
    }
    const error2 = layoutSettingError(view3.Type, layout2);
    requireValue(!error2, "ReportViewSettingsInvalid", error2 ?? id10);
    requireValue(!views2.some((other) => other !== view3 && other.Title.trim().toLowerCase() === view3.Title.trim().toLowerCase()), "ReportViewTitleAlreadyExists", view3.Title);
  }
  validateAllLayouts(views2, type2);
}

// dist/core/domains/form-report/form-report.js
var FORM_REPORT_RESOURCE_PATHS = [
  "schemas/workflow/variables/schema.json",
  "schemas/workflow/formreport/schema.json",
  "schemas/workflow/formreport/fields/schema.json",
  "schemas/workflow/formreport/filters/schema.json",
  "samples/workflow/formreport/canonical.json",
  ...["text-input", "number-input_number", "boolean-switch", "date-datepicker", "file-file-upload"].map((name) => "samples/workflow/formreport/fields/" + name + ".json")
];
var FORM_REPORT_RESOURCE_REQUIREMENTS = deepFreeze(FORM_REPORT_RESOURCE_PATHS.map((path) => [path, path.startsWith("schemas/") ? "Schema" : "Sample"]));
function validateFormReportResources(resources3) {
  requireFixedResources(resources3, FORM_REPORT_RESOURCE_REQUIREMENTS);
  requireValue(resources3.length === FORM_REPORT_RESOURCE_REQUIREMENTS.length, "FormReportResourceSetMismatch", "resources");
}
var variants = { text: "text-input", number: "number-input_number", boolean: "boolean-switch", date: "date-datepicker", file: "file-file-upload" };
var systemDefs = {
  FormID: "formId",
  TrackingNo: "trackingNo",
  RequestTitle: "requestTitle",
  Applicant: "applicant",
  Submitter: "submitter",
  Department: "department",
  Submitted: "submissionDate",
  LastModified: "modifiedTime",
  Status: "flowStatus",
  LineManager: "lineManager",
  EmployeeNo: "employeeNo"
};
function equal7(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
}
function resource6(sources2, path) {
  const found = sources2.resources.filter((r) => r.relativePath === path);
  requireValue(found.length === 1, "FormReportResourceUnavailable", path);
  return JSON.parse(found[0].content);
}
function authority3(sources2) {
  object(sources2, "sources");
  validateFormReportResources(sources2.resources);
}
function target2(value) {
  exact(value, ["applicationId", "listSetId", "reportId"], [], "target");
  for (const id10 of Object.values(value))
    int64(id10, "target");
}
function validateFormReportSource(source2, binding3, resources3) {
  assertJson(source2);
  exact(binding3, ["applicationId", "listSetId"], ["reportId"], "target");
  for (const id10 of Object.values(binding3))
    int64(id10, "target");
  exact(source2, ["kind", "identity", "proof", "schemaHash", "variables", "forms"], [], "source");
  const i = exact(source2.identity, ["applicationId", "listSetId", "workflowId", "key", "workflowType"], [], "source/identity");
  for (const key2 of ["applicationId", "listSetId", "workflowId"])
    int64(i[key2], "source/identity/" + key2);
  workflowIdentifier(i.key, "source/key");
  sha256(source2.schemaHash);
  requireValue(source2.kind === "ApprovalReportSource" && ["OfflineFixture", "McpSavedApprovalMetadata"].includes(source2.proof) && i.workflowType === 2 && i.applicationId === binding3.applicationId && i.listSetId === binding3.listSetId && i.workflowId !== binding3.reportId, "FormReportSourceIdentityMismatch", "source/identity");
  const projection = { variables: source2.variables, forms: source2.forms };
  assertJson(projection);
  requireValue(contentDigest(canonicalJson(projection)) === source2.schemaHash, "ReportSourceHashMismatch", "source/schemaHash");
  validateWorkflowVariables(source2.variables, true, resources3);
  requireValue(Array.isArray(source2.forms) && source2.forms.some((f) => f.type === 1), "ApprovalRequestFormMissing", "source/forms");
  const ids = /* @__PURE__ */ new Set();
  for (const f of source2.forms) {
    exact(f, ["id", "name", "type"], [], "source/form");
    workflowIdentifier(f.id, "source/form/id");
    text(f.name, "source/form/name");
    requireValue([1, 2].includes(f.type) && !ids.has(f.id), "ApprovalFormIdentityInvalid", "source/forms");
    ids.add(f.id);
  }
}
function systemMapping(key2, label, sources2) {
  requireValue(Object.hasOwn(systemDefs, key2), "UnknownReportSystemField", "key");
  const defs = object(object(resource6(sources2, "schemas/workflow/formreport/fields/schema.json"), "schema").$defs, "$defs");
  const props = {};
  const collect2 = (raw3) => {
    const s = object(raw3, "systemSchema");
    if (s.$ref) {
      const ref = text(s.$ref, "$ref");
      requireValue(ref.startsWith("#/$defs/"), "UnsupportedSystemSchemaRef", "$ref");
      collect2(defs[ref.slice(8)]);
    }
    for (const branch of s.allOf ?? [])
      collect2(branch);
    Object.assign(props, s.properties ?? {});
  };
  collect2(defs[systemDefs[key2]]);
  const constants2 = (raw3) => {
    const s = object(raw3, "systemConstant");
    if (Object.hasOwn(s, "const")) {
      assertJson(s.const);
      return structuredClone(s.const);
    }
    if (s.type === "null")
      return null;
    if (s.type === "object")
      return Object.fromEntries(Object.entries(s.properties ?? {}).map(([k, v]) => [k, constants2(v)]));
    requireValue(false, "UnsupportedSystemConstant", "systemSchema");
  };
  const fields2 = Object.fromEntries(Object.entries(props).filter(([k]) => !["Label", "Error"].includes(k)).map(([k, s]) => [k, constants2(s)]));
  return { ...fields2, Label: text(label, "Label"), Error: {} };
}
function sourceVariable(source2, id10, childId) {
  const matches6 = source2.variables.basic.filter((v) => v.id === id10);
  requireValue(matches6.length === 1, "ReportSourceVariableMissing", "ID");
  const parent = matches6[0];
  if (!childId)
    return { variable: parent, key: parent.type === "list" ? "vlist_" + id10 : "v_" + id10 };
  requireValue(parent.type === "list", "ReportChildParentMismatch", "PropName");
  const lists = source2.variables.listref.filter((l) => l.id === parent.value);
  const children3 = lists[0]?.fields.filter((v) => v.id === childId) ?? [];
  requireValue(lists.length === 1 && children3.length === 1, "ReportChildSourceMissing", "PropName");
  return { variable: children3[0], key: "vlist_" + id10 + "_" + childId };
}
function mapping(selection, source2, sources2) {
  object(selection, "selection");
  if (selection.kind === "System") {
    exact(selection, ["kind", "key", "label"], [], "selection");
    return systemMapping(selection.key, selection.label, sources2);
  }
  exact(selection, ["kind", "variableId", "label"], ["childId"], "selection");
  requireValue(selection.kind === "Variable", "InvalidReportSelection", "kind");
  workflowIdentifier(selection.variableId, "variableId");
  if (selection.childId !== void 0)
    workflowIdentifier(selection.childId, "childId");
  const childId = selection.childId ?? "", resolved = sourceVariable(source2, selection.variableId, childId);
  const binding3 = {
    Name: resolved.variable.name,
    Label: text(selection.label, "Label"),
    ID: selection.variableId,
    Key: resolved.key,
    Type: resolved.variable.type,
    PropName: childId
  };
  if (resolved.variable.type === "user") {
    return { ...binding3, IsSystem: false, Required: false, L_Type: "identity-picker", Rules: { multiple: true }, Error: {} };
  }
  requireValue(Object.hasOwn(variants, resolved.variable.type), "ReportMappingTypeNotMigrated", "Type");
  const samples2 = resource6(sources2, "samples/workflow/formreport/fields/" + variants[resolved.variable.type] + ".json");
  requireValue(Array.isArray(samples2) && samples2.length > 0, "ReportMappingSampleInvalid", "sample");
  const sample2 = object(samples2[0], "sample");
  return { ...structuredClone(sample2), ...binding3 };
}
function prepareFormReportMapping(selection, source2, sources2) {
  authority3(sources2);
  object(source2, "source");
  object(source2.identity, "source/identity");
  validateFormReportSource(source2, { applicationId: source2.identity.applicationId, listSetId: source2.identity.listSetId }, sources2.resources);
  return mapping(selection, source2, sources2);
}
function settings(definition) {
  const s = object(JSON.parse(definition.formreport.Settings), "Settings");
  requireValue(Array.isArray(s.Fields) && s.Fields.length > 0 && typeof s.SubListID === "string", "IncompleteReportSettings", "Settings");
  return s;
}
function mappingSelection(mapping2) {
  return mapping2.IsSystem ? { kind: "System", key: mapping2.Key, label: mapping2.Label } : { kind: "Variable", variableId: mapping2.ID, label: mapping2.Label, ...mapping2.PropName ? { childId: mapping2.PropName } : {} };
}
function validateFilters2(rows5, source2) {
  requireValue(Array.isArray(rows5) && rows5.length, "ReportFiltersInvalid", "Filters");
  normalizeFormReportFilterKeys({ Fields: [], SubListID: "", Filters: rows5 }, () => {
    requireValue(false, "ReportFilterIdentityInvalid", "key");
  });
  const types2 = new Map(Object.keys(systemDefs).map((key2) => [
    key2,
    ["Submitted", "LastModified"].includes(key2) ? "date" : key2 === "Status" ? "status" : ["FormID", "RequestTitle", "TrackingNo", "EmployeeNo"].includes(key2) ? "text" : "reference"
  ]));
  for (const variable5 of source2.variables.basic)
    types2.set("v_" + variable5.id, variable5.type);
  const visit = (items) => {
    const pre = object(items[0], "condition").pre;
    for (const raw3 of items) {
      const row = object(raw3, "condition"), left = text(row.left, "left"), op = text(row.op, "op");
      requireValue(row.pre === pre, "ReportFilterConnectorMismatch", left);
      if (Array.isArray(row.conditions)) {
        visit(row.conditions);
        continue;
      }
      const type2 = types2.get(left);
      requireValue(type2 && (["isNull", "isNotNull"].includes(op) || type2 === "status" && op === "in" || type2 === "date" && op.startsWith("dt.") || type2 === "number" && op.startsWith("n.") || type2 === "boolean" && op.startsWith("b.") || type2 === "text" && (op.startsWith("s.") || ["contains", "notContains", "startWith", "endWith"].includes(op))), "ReportFilterSourceMismatch", left);
      if (op === "in") {
        const values3 = JSON.parse(text(row.right, "right"));
        requireValue(new Set(values3).size === values3.length, "ReportFilterStatusDuplicate", left);
      }
    }
  };
  visit(rows5);
}
function validateFormReport(definition, binding3, source2, sources2, baseline) {
  authority3(sources2);
  assertJson(definition);
  object(definition, "definition");
  target2(binding3);
  validateFormReportSource(source2, binding3, sources2.resources);
  const schemaPath = "schemas/workflow/formreport/schema.json";
  const readSchema = (path) => JSON.parse(requireFixedResource(sources2.resources, path, "Schema").content);
  const baseUri = "https://builder.invalid/" + schemaPath;
  const references2 = Object.fromEntries(["fields/schema.json", "filters/schema.json"].map((path) => [
    new URL(path, baseUri).href,
    readSchema("schemas/workflow/formreport/" + path)
  ]));
  const previous = baseline;
  if (previous !== void 0)
    assertJson(previous);
  const schema3 = readSchema(schemaPath), options = { baseUri, references: references2 };
  compileJsonSchema(schema3, options).validate(definition, previous);
  object(definition.formreport, "formreport");
  object(definition.listInfo, "listInfo");
  const model4 = definition.formreport, list5 = definition.listInfo, s = settings(definition);
  const settingsSchema = { $defs: object(schema3, "schema").$defs, $ref: "#/$defs/formReportSettings" };
  assertJson(settingsSchema);
  assertJson(s);
  const previousSettings = baseline ? settings(baseline) : void 0;
  if (previousSettings !== void 0)
    assertJson(previousSettings);
  compileJsonSchema(settingsSchema, options).validate(s, previousSettings);
  requireValue(model4.ID === binding3.reportId && list5.ListID === binding3.reportId && list5.Type === 32 && model4.DefKey === source2.identity.key && model4.Name === list5.Title && model4.Description === list5.Description, "FormReportIdentityMismatch", "formreport/listInfo");
  text(model4.Name, "Name");
  object(JSON.parse(model4.Attr), "Attr");
  requireValue(typeof model4.Description === "string" && Array.isArray(definition.fields) && Array.isArray(definition.views), "FormReportIncomplete", "definition");
  if (!baseline) {
    exact(definition, ["listInfo", "fields", "views", "formreport"], [], "definition");
    exact(model4, ["ID", "DefKey", "Name", "Description", "Attr", "Settings"], [], "formreport");
    exact(list5, ["ListID", "Type", "Title", "Description", "Status", "Flags", "LayoutView", "IsVerRecord", "HasComment", "IsItemPerm"], [], "listInfo");
    const defaults2 = object(object(resource6(sources2, "samples/workflow/formreport/canonical.json"), "sample").listInfo, "sample/listInfo");
    for (const key2 of ["Status", "Flags", "LayoutView", "IsVerRecord", "HasComment", "IsItemPerm"])
      requireValue(equal7(list5[key2], defaults2[key2]), "ReportListDefaultsMismatch", "listInfo/" + key2);
    requireValue(equal7(JSON.parse(model4.Attr), list5.LayoutView), "ReportAttrLayoutMismatch", "Attr");
    exact(s, ["Fields", "SubListID"], ["Filters"], "Settings");
  }
  if (s.Filters !== void 0 && (!baseline || !equal7(s.Filters, settings(baseline).Filters ?? null)))
    validateFilters2(s.Filters, source2);
  for (const f of s.Fields)
    object(f, "Settings/Fields");
  const keys = /* @__PURE__ */ new Set(), labels = /* @__PURE__ */ new Set();
  requireValue(s.Fields.filter((f) => f.Key === "FormID" && f.IsSystem).length === 1, "RequiredFormIdMissing", "Settings/Fields");
  if (s.SubListID)
    requireValue(source2.variables.basic.some((v) => v.type === "list" && "vlist_" + v.id === s.SubListID), "ReportSubListMissing", "SubListID");
  const prior = baseline ? settings(baseline).Fields : [];
  for (const f of s.Fields) {
    object(f, "Settings/Fields");
    const expected = mapping(mappingSelection(f), source2, sources2);
    const old = prior.find((p) => p.Key === f.Key), unchanged = old && equal7({ ...f, Label: old.Label }, old);
    if (old && !f.IsSystem) {
      expected.Rules = f.Rules;
      expected.L_Type = f.L_Type;
    }
    if (!unchanged)
      requireValue(equal7(f, expected), "ReportSourceMappingMismatch", "Settings/Fields");
    else
      for (const k of ["Name", "ID", "Key", "Type", "IsSystem", "Required", "PropName", "L_Type"])
        requireValue(equal7(f[k], expected[k]), "ReportSourceMappingMismatch", "Settings/Fields/" + k);
    requireValue(!f.PropName || s.SubListID === "vlist_" + f.ID, "ReportSubListMismatch", "SubListID/PropName");
    requireValue(!keys.has(f.Key) && !labels.has(f.Label.toLowerCase()), "DuplicateReportMapping", "Settings/Fields");
    keys.add(f.Key);
    labels.add(f.Label.toLowerCase());
  }
  const seen = new Map(["FieldID", "FieldName", "InternalName", "DisplayName"].map((k) => [k, /* @__PURE__ */ new Set()]));
  for (const field3 of definition.fields) {
    int64(field3.FieldID, "FieldID");
    requireValue(field3.FieldID !== binding3.reportId && field3.FieldID !== source2.identity.workflowId, "ReportChildIdentityCollision", "FieldID");
    if (!baseline) {
      exact(field3, ["FieldID", "Type", "DisplayName", "FieldName", "FieldType", "FieldIndex", "InternalName", "IsFilter", "IsUnique", "IsSystem", "Status", "Rules"], [], "field");
      requireValue(field3.IsFilter === false && field3.IsUnique === false && field3.Status === 1 && Number.isInteger(field3.FieldIndex) && field3.FieldIndex >= 0 && (field3.InternalName === "RequestTitle" ? field3.FieldIndex === 0 : field3.FieldName === field3.FieldType + field3.FieldIndex), "ReportFieldDefaultsMismatch", "fields");
    }
    for (const [key2, values3] of seen) {
      const v = text(field3[key2], key2).toLowerCase();
      requireValue(!values3.has(v), "DuplicateReportField", key2);
      values3.add(v);
    }
    if (field3.ListID !== void 0)
      requireValue(field3.ListID === binding3.reportId, "ReportFieldOwnerMismatch", "ListID");
  }
  const titles = definition.fields.filter((f) => f.InternalName === "RequestTitle");
  requireValue(titles.length === 1 && titles[0].FieldName === "Title" && titles[0].IsSystem === true && titles[0].FieldType === "Text" && titles[0].Type === "input", "ReportTitleFieldInvalid", "fields");
  if (!baseline)
    requireValue(definition.fields.length === s.Fields.length + (keys.has("RequestTitle") ? 0 : 1), "ReportUnmappedBackingField", "fields");
  for (const f of s.Fields) {
    const matched = definition.fields.filter((field4) => field4.InternalName === f.Key);
    requireValue(matched.length === 1, "ReportBackingMappingMissing", "fields/InternalName");
    const field3 = matched[0];
    requireValue(field3.DisplayName === f.Label && field3.Type === f.L_Type && field3.FieldType === reportStorageType(f.L_Type, false) && field3.IsSystem === (f.Key === "RequestTitle"), "ReportBackingMappingMismatch", "fields");
    const old = baseline?.fields.find((p) => p.FieldID === field3.FieldID);
    requireValue(old && equal7({ ...field3, DisplayName: old.DisplayName }, old) || equal7(field3.Rules, formReportBackingRules(f, f.Key === "RequestTitle" ? void 0 : f.L_Type)), "ReportBackingRulesMismatch", "fields/Rules");
  }
  const viewIds = /* @__PURE__ */ new Set();
  for (const v of definition.views) {
    int64(v.LayoutID, "LayoutID");
    text(v.Title, "Title");
    requireValue(!viewIds.has(v.LayoutID) && v.LayoutID !== binding3.reportId && !seen.get("FieldID").has(v.LayoutID) && v.LayoutID !== source2.identity.workflowId && (v.ListID === void 0 || v.ListID === binding3.reportId), "ReportLayoutIdentityMismatch", "views");
    viewIds.add(v.LayoutID);
    if (!baseline) {
      exact(v, ["LayoutID", "Type", "Title", "LayoutView", "Ext1", "IsDefault", "IsItemPerm", "Read"], [], "view");
      requireValue(!v.IsItemPerm && equal7(v.Read, []), "ReportLayoutInvalid", "views");
    }
  }
  if (!baseline) {
    const sample2 = object(object(resource6(sources2, "samples/workflow/formreport/canonical.json"), "sample").views[0], "sample/view");
    requireValue(definition.views.length > 0, "ReportLayoutInvalid", "views");
    const rebuilt = [{ ...sample2, LayoutID: definition.views[0].LayoutID }];
    if (sources2.views !== void 0)
      configureReportViews(rebuilt, definition.fields, sources2.views, 32);
    requireValue(equal7(rebuilt, definition.views), "ReportLayoutInvalid", "views");
  }
}
function prepareFormReport(input2) {
  exact(input2, ["target", "source", "name", "description", "selections", "subListId", "fieldIds", "viewId", "resources"], ["filters", "views"], "input");
  authority3(input2);
  assertJson(input2);
  validateFormReportSource(input2.source, input2.target, input2.resources);
  requireValue(Array.isArray(input2.selections) && input2.selections.length > 0, "EmptyReportSelections", "selections");
  const mappings = input2.selections.map((s) => mapping(s, input2.source, input2));
  requireValue(mappings.filter((f) => f.IsSystem && f.Key === "FormID").length === 1, "RequiredFormIdMissing", "Settings/Fields");
  const count2 = mappings.length + (mappings.some((m) => m.Key === "RequestTitle") ? 0 : 1);
  requireValue(Array.isArray(input2.fieldIds) && input2.fieldIds.length === count2 && new Set(input2.fieldIds).size === count2, "ReportFieldIdsInvalid", "fieldIds");
  for (const id10 of [...input2.fieldIds, input2.viewId]) {
    int64(id10);
    requireValue(id10 !== input2.target.reportId && id10 !== input2.source.identity.workflowId, "ReportChildIdentityCollision", "id");
  }
  const canonical = object(resource6(input2, "samples/workflow/formreport/canonical.json"), "sample");
  let nextId = 0;
  const fields2 = createCompleteFormReportFields(() => int64(input2.fieldIds[nextId++]), { Fields: mappings, SubListID: input2.subListId });
  const listInfo = {
    ...structuredClone(object(canonical.listInfo, "sample/listInfo")),
    ListID: input2.target.reportId,
    Title: text(input2.name, "name"),
    Description: input2.description
  };
  const view3 = object(canonical.views[0], "sample/view");
  const definition = {
    listInfo,
    fields: fields2,
    views: [{ ...structuredClone(view3), LayoutID: int64(input2.viewId) }],
    formreport: {
      ID: input2.target.reportId,
      DefKey: input2.source.identity.key,
      Name: input2.name,
      Description: input2.description,
      Attr: JSON.stringify(listInfo.LayoutView),
      Settings: canonicalJson({ Fields: mappings, SubListID: input2.subListId, ...input2.filters !== void 0 && { Filters: input2.filters } })
    }
  };
  if (input2.views !== void 0)
    configureReportViews(definition.views, fields2, input2.views, 32);
  validateFormReport(definition, input2.target, input2.source, input2);
  return deepFreeze({
    kind: "FormReportCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    source: structuredClone(input2.source),
    definition,
    ...input2.views && { views: structuredClone(input2.views) },
    resources: structuredClone(input2.resources),
    diff: [{ path: "/FormReport", after: definition }]
  });
}
function prepareFormReportUpdate(input2) {
  return applyFormReportUpdate(input2, ["OfflineFixture", "ConfirmedReportIndependentRead"]);
}
function prepareLocalFormReportUpdate(input2) {
  return applyFormReportUpdate(input2, ["LocalPreparedParent"]);
}
function applyFormReportUpdate(input2, proofs) {
  exact(input2, ["target", "source", "baseline", "edits", "resources"], [], "input");
  authority3(input2);
  assertJson(input2);
  object(input2.source, "source");
  const b = input2.baseline;
  exact(b, ["definition", "sourceIdentity", "sourceSchemaHash", "proof"], [], "baseline");
  sha256(b.sourceSchemaHash);
  requireValue(proofs.includes(b.proof) && equal7(b.sourceIdentity, input2.source.identity) && b.sourceSchemaHash === input2.source.schemaHash, "ReportSourceSchemaChanged", "baseline/source");
  validateFormReport(b.definition, input2.target, input2.source, input2, b.definition);
  requireValue(Array.isArray(input2.edits) && input2.edits.length > 0, "EmptyReportUpdate", "edits");
  const d = structuredClone(b.definition), s = settings(d), diff = [], paths2 = /* @__PURE__ */ new Set();
  const originalMappingCount = s.Fields.length;
  let settingsChanged = false;
  const change = (obj5, key2, value, path) => {
    if (key2 === "Description")
      requireValue(typeof value === "string", "InvalidString", path);
    else
      text(value, path);
    requireValue(!paths2.has(path) && obj5[key2] !== value, "DuplicateOrEmptyReportEdit", path);
    diff.push({ path, before: obj5[key2], after: value });
    obj5[key2] = value;
    paths2.add(path);
  };
  for (const edit of input2.edits) {
    if (edit.kind === "setFilters" || edit.kind === "reorderFields" || edit.kind === "updateField" || edit.kind === "addFilter" || edit.kind === "removeFilter" || edit.kind === "updateFilter") {
      const prior = structuredClone(s);
      if (edit.kind === "setFilters") {
        exact(edit, ["kind", "filters"], [], "edit");
        if (edit.filters === null)
          delete s.Filters;
        else
          s.Filters = structuredClone(edit.filters);
      } else if (edit.kind === "addFilter" || edit.kind === "removeFilter" || edit.kind === "updateFilter") {
        const rows5 = s.Filters ?? [];
        requireValue(Array.isArray(rows5), "ReportFiltersInvalid", "Filters");
        const index2 = /* @__PURE__ */ new Map();
        const visit = (items) => {
          for (const item3 of items) {
            const row = object(item3, "condition");
            const key2 = text(row.key, "key");
            requireValue(!index2.has(key2), "ReportFilterIdentityInvalid", key2);
            index2.set(key2, { row, items });
            if (Array.isArray(row.conditions))
              visit(row.conditions);
          }
        };
        visit(rows5);
        if (edit.kind === "addFilter") {
          exact(edit, ["kind", "condition"], ["parentKey"], "edit");
          const target6 = edit.parentKey === void 0 ? rows5 : index2.get(edit.parentKey)?.row.conditions;
          requireValue(Array.isArray(target6), "ReportFilterGroupMissing", "parentKey");
          target6.push(structuredClone(edit.condition));
        } else {
          const entry = index2.get(edit.conditionKey);
          requireValue(entry, "ReportFilterMissing", "conditionKey");
          if (edit.kind === "removeFilter") {
            exact(edit, ["kind", "conditionKey"], [], "edit");
            entry.items.splice(entry.items.indexOf(entry.row), 1);
          } else {
            exact(edit, ["kind", "conditionKey", "properties"], [], "edit");
            exact(edit.properties, [], ["pre", "left", "op", "right"], "properties");
            Object.assign(entry.row, structuredClone(edit.properties));
          }
        }
        if (rows5.length)
          s.Filters = rows5;
        else
          delete s.Filters;
      } else if (edit.kind === "reorderFields") {
        exact(edit, ["kind", "keys"], [], "edit");
        const keys = edit.keys, fields2 = new Map(s.Fields.map((f) => [f.Key, f]));
        requireValue(Array.isArray(keys) && keys.length === fields2.size && new Set(keys).size === keys.length && keys.every((k) => fields2.has(k)), "ReportFieldOrderInvalid", "keys");
        s.Fields = keys.map((k) => fields2.get(k));
      } else {
        exact(edit, ["kind", "key", "properties"], [], "edit");
        const m = s.Fields.find((f) => f.Key === edit.key), index2 = d.fields.findIndex((f) => f.InternalName === edit.key);
        requireValue(m && index2 >= 0, "ReportEditMappingMissing", edit.key);
        const field3 = d.fields[index2], props = edit.properties;
        exact(props, [], ["Rules", "L_Type", "Label"], "properties");
        if (props.Label !== void 0) {
          m.Label = text(props.Label, "Label");
          change(field3, "DisplayName", m.Label, "/fields/" + index2 + "/DisplayName");
        }
        if (props.Rules !== void 0 || props.L_Type !== void 0) {
          requireValue(!m.IsSystem, "ReportSystemRulesImmutable", edit.key);
          if (props.L_Type !== void 0)
            m.L_Type = text(props.L_Type, "L_Type");
          requireValue(reportStorageType(m.L_Type, false) === field3.FieldType, "ReportBackingMappingMismatch", edit.key);
          if (props.Rules !== void 0)
            m.Rules = { ...object(m.Rules ?? {}, "Rules"), ...object(props.Rules, "Rules") };
          if (field3.Type !== m.L_Type)
            change(field3, "Type", m.L_Type, "/fields/" + index2 + "/Type");
          const rules2 = formReportBackingRules(m, m.L_Type);
          if (!equal7(field3.Rules, rules2)) {
            diff.push({ path: "/fields/" + index2 + "/Rules", before: field3.Rules, after: rules2 });
            field3.Rules = rules2;
          }
        }
      }
      requireValue(!equal7(prior, s), "DuplicateOrEmptyReportEdit", edit.kind);
      diff.push({ path: "/formreport/Settings", before: prior, after: structuredClone(s) });
      settingsChanged = true;
      continue;
    }
    if (edit.kind === "AppendVariableMapping" || edit.kind === "AppendSystemMapping") {
      exact(edit, ["kind", "selection", "fieldId"], [], "edit");
      requireValue(b.proof === "LocalPreparedParent" && input2.source.proof === "McpSavedApprovalMetadata" && edit.selection?.kind === (edit.kind === "AppendSystemMapping" ? "System" : "Variable"), "ReportRealVariableMappingRequired", "selection");
      const entry = mapping(edit.selection, input2.source, input2), id10 = int64(edit.fieldId);
      requireValue(!s.Fields.some((old) => old.Key === entry.Key) && !d.fields.some((field3) => field3.InternalName === entry.Key || field3.FieldID === id10), "DuplicateReportMapping", "selection/fieldId");
      const addition = createCompleteFormReportFields(() => id10, { Fields: [entry], SubListID: s.SubListID }, d.fields).find((field3) => field3.InternalName === entry.Key);
      requireValue(addition, "ReportBackingMappingMissing", "selection");
      diff.push({ path: "/formreport/Settings/Fields/" + s.Fields.length, after: entry }, { path: "/fields/" + d.fields.length, after: addition });
      s.Fields.push(entry);
      d.fields.push(addition);
      settingsChanged = true;
      continue;
    }
    exact(edit, ["kind", "value"], edit.kind === "MappingLabel" ? ["key"] : edit.kind === "ViewTitle" ? ["viewId"] : [], "edit");
    if (edit.kind === "Name" || edit.kind === "Description") {
      change(d.formreport, edit.kind, edit.value, "/formreport/" + edit.kind);
      change(d.listInfo, edit.kind === "Name" ? "Title" : "Description", edit.value, "/listInfo/" + (edit.kind === "Name" ? "Title" : "Description"));
    } else if (edit.kind === "MappingLabel") {
      const i = s.Fields.findIndex((f) => f.Key === edit.key), fieldIndex = d.fields.findIndex((f) => f.InternalName === edit.key);
      requireValue(i >= 0 && i < originalMappingCount && fieldIndex >= 0, "ReportEditMappingMissing", "key");
      change(s.Fields[i], "Label", edit.value, "/formreport/Settings/Fields/" + i + "/Label");
      change(d.fields[fieldIndex], "DisplayName", edit.value, "/fields/" + fieldIndex + "/DisplayName");
      settingsChanged = true;
    } else {
      requireValue(edit.kind === "ViewTitle", "UnsupportedReportEdit", "kind");
      const i = d.views.findIndex((v) => v.LayoutID === edit.viewId);
      requireValue(i >= 0, "ReportEditLayoutMissing", "viewId");
      change(d.views[i], "Title", edit.value, "/views/" + i + "/Title");
    }
  }
  if (settingsChanged)
    d.formreport.Settings = JSON.stringify(s);
  validateFormReport(d, input2.target, input2.source, input2, b.definition);
  return deepFreeze({
    kind: "FormReportCandidate",
    operation: "Update",
    target: structuredClone(input2.target),
    source: structuredClone(input2.source),
    ...b.proof === "OfflineFixture" && diff.some((d2) => d2.path === "/formreport/Settings") && { edits: structuredClone(input2.edits) },
    definition: d,
    baseline: structuredClone(b),
    diff,
    resources: structuredClone(input2.resources)
  });
}
function validateOfflineFormReportCandidate(p) {
  assertJson(p);
  exact(p, ["kind", "operation", "target", "source", "definition", "resources", "diff"], ["baseline", "views", "edits"], "prepared");
  object(p.source, "source");
  object(p.target, "target");
  object(p.definition, "definition");
  requireValue(p.kind === "FormReportCandidate" && ["Create", "Update"].includes(p.operation) && p.source.proof === "OfflineFixture" && p.target.applicationId === p.target.listSetId, "ReportCandidateInvalid", "prepared");
  validateFormReportResources(p.resources);
  if (p.operation === "Create") {
    requireValue(p.baseline === void 0, "ReportCandidateInvalid", "baseline");
    object(p.definition.formreport, "formreport");
    const s = object(JSON.parse(p.definition.formreport.Settings), "Settings");
    requireValue(Array.isArray(s.Fields) && Array.isArray(p.definition.fields) && Array.isArray(p.definition.views) && p.definition.views.length > 0, "ReportCandidateInvalid", "definition");
    const selections = s.Fields.map((raw3) => {
      const f = object(raw3, "Settings/Fields");
      return f.IsSystem ? { kind: "System", key: f.Key, label: f.Label } : { kind: "Variable", variableId: f.ID, label: f.Label, ...f.PropName ? { childId: f.PropName } : {} };
    });
    const expected = prepareFormReport({
      target: p.target,
      source: p.source,
      name: p.definition.formreport.Name,
      description: p.definition.formreport.Description,
      ...p.views && { views: p.views },
      ...s.Filters !== void 0 && { filters: s.Filters },
      selections,
      subListId: s.SubListID,
      fieldIds: p.definition.fields.map((f) => f.FieldID),
      viewId: p.definition.views[0].LayoutID,
      resources: p.resources
    });
    requireValue(equal7(p, expected), "ReportCandidateDiffMismatch", "definition/diff");
  } else {
    requireValue(p.baseline?.proof === "OfflineFixture", "ReportCandidateInvalid", "baseline");
    object(p.baseline.definition, "baseline/definition");
    object(p.baseline.definition.formreport, "baseline/formreport");
    const edits = [];
    requireValue(Array.isArray(p.diff), "ReportCandidateInvalid", "diff");
    for (const diff of p.diff) {
      object(diff, "diff");
      if (diff.path === "/formreport/Name" || diff.path === "/formreport/Description")
        edits.push({ kind: diff.path.endsWith("Name") ? "Name" : "Description", value: diff.after });
      const mapping2 = /^\/formreport\/Settings\/Fields\/(\d+)\/Label$/.exec(diff.path), view3 = /^\/views\/(\d+)\/Title$/.exec(diff.path);
      if (mapping2) {
        const s = object(JSON.parse(p.baseline.definition.formreport.Settings), "baseline/Settings");
        requireValue(Array.isArray(s.Fields) && s.Fields[Number(mapping2[1])], "ReportCandidateInvalid", "diff/mapping");
        const f = object(s.Fields[Number(mapping2[1])], "baseline/mapping");
        edits.push({ kind: "MappingLabel", key: f.Key, value: diff.after });
      }
      if (view3) {
        requireValue(Array.isArray(p.baseline.definition.views) && p.baseline.definition.views[Number(view3[1])], "ReportCandidateInvalid", "diff/view");
        edits.push({ kind: "ViewTitle", viewId: p.baseline.definition.views[Number(view3[1])].LayoutID, value: diff.after });
      }
    }
    const expected = prepareFormReportUpdate({ target: p.target, source: p.source, baseline: p.baseline, edits: p.edits ?? edits, resources: p.resources });
    requireValue(equal7(p, expected), "ReportCandidateDiffMismatch", "definition/diff");
  }
}
export { FORM_REPORT_RESOURCE_REQUIREMENTS, validateFormReportResources, validateFormReportSource, prepareFormReport, prepareLocalFormReportUpdate, configureReportViews, regenerateFormSampleIds, normalizeTypedWorkflowFormula, nativeWorkflowVariablesJsonType, nativeFormulaListFieldContextFrameJsonType, nativeFormulaWorkflowFrameJsonType, initializeDataListForm, insertDataListFormControls, insertDataListFormFields, validateDataListFormDefinition, readNativeFormulaWorkflowFrame, nativeFormulaWorkflowFrameValue, WorkflowFormulaValidator, hasCalculatedFieldFormula, validateCalculatedFieldFormulas, selectFieldAdditions, prepareFields, regenerateInsertedControlIds, LIST_FORM_SECTION_SAMPLE, PUBLIC_FORM_SECTION_SAMPLE, prepareFormFieldInsertion, prepareForm, allocateStandardListDefaultFormControls, prepareStandardListDefaultForm, prepareCompleteForm, prepareCompleteFormUpdate, prepareFormDisplay, validateNotificationDelivery, validateNotificationRules, prepareNotification, prepareNotificationUpdate, preparePublicForm, prepareCompletePublicForm, prepareCompletePublicFormUpdate, requirePublicFormTitlesWithoutReadback, validateAppIdentity, validateAppWorkspace, prepareAppCreate, validateAppBaseline, prepareAppSettings, prepareAppResources, updateListMetadata, validateDocumentMetadata, DocumentLibraryFacade, formReportListViewSample, formReportViewSample, buildFormReportListView, prepareFormReportMapping, prepareFormReportUpdate, validateOfflineFormReportCandidate };
