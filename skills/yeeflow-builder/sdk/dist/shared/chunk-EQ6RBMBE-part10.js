import "./chunk-EQ6RBMBE-part9.js";
import { NativeJsonDictionary, deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError, resolveNativeJsonSerializerPolicy, NativeJsonDomNode, NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from "./chunk-EQ6RBMBE-part6.js";
import { AkAgentInitializationError, cloneNativeJsonNode, writeNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals, akAgentListFieldValueType, normalizeAkAgentValueType, applyNativeJsonNode, isAkAgentToolSubtype, isAkAgentComponentKind, nativeJsonNodeToString, validateCompleteNativeAkAgentQueryItemsFilters, completeAkAgentDefaultInputs, FilterSourceError, nativeDataFilterOperatorDefinitions, nativeFilterFiniteNumber, NativeFilterNullReferenceError, filterStaticValueCategory, filterFieldOperatorCapabilities, filterScalarTextTypes, filterReferenceTypes, filterNumericTypes, filterDateTypes, nativeFilterBoolean, parseNativeInvariantDate } from "./chunk-EQ6RBMBE-part4.js";
import { NativeJsonElement, isBuilderWhitespace, serializeProviderJsonNode, NativeJsonValueError, NativeJsonParseError, nativeJsonRethrowableExceptionSource, validateNativeJsonText, parseNativeJson, scanNativeJsonValue, nativeJsonPosition, ordinalIgnoreCaseKey, NativeJsonDocument, materializeProviderJson, trimBuilderWhitespace, deepFreeze, requireFixedResources, object, requireValue, assertJson, ProtocolError, contentDigest, requireFixedResource, sameComponentPermissionTarget, PermissionDataError, validatePermissionConfiguration, exact, int64, canonicalJson, nativeLayoutResources, parseNativeGuid, NativeSchemaBuildError, NativeChildRuntimeError } from "./chunk-EQ6RBMBE-part2.js";
import { normalizeTypedWorkflowFormula } from "./chunk-EQ6RBMBE-part8.js";
import { workflowExpressionReferenceKey, workflowExpressionHtmlEncode, serializeWorkflowExpressionReference, configureLayout, candidate, normalizeNativeFilterCurrentElement, readNativeFilterNodesJson, writeNativeFilterNodesJson, nativeFilterJsonOptions } from "./chunk-EQ6RBMBE-part7.js";
import { compileNativeJsonSchema, compileJsonSchema, JsonSchemaValidationError, nativeRegex, compileNativeJsonSchemaRaw, getNativeSchemaListDetails } from "./chunk-EQ6RBMBE-part3.js";
import { configureRowColors, anyNativeListSequence, filterSequence } from "./chunk-EQ6RBMBE-part9.js";


// dist/core/domains/agent-copilot/access-resources-json.js
var prefix2 = "Akmii.AIBuilder.Engine.Tools.BuiltIn.AkAgent.AkAgentAccessAppResourcesSettings+";
var extension = { extensionData: "AdditionalProperties", extensionDataDefault: new NativeJsonDictionary({ kind: "json-element" }) };
var application2 = { kind: "object", name: prefix2 + "AccessApplication", members: [
  { name: "WorkspaceID", type: { kind: "string" }, required: true },
  { name: "AppID", type: { kind: "int32" }, required: true, numberHandling: 1 },
  { name: "ListSetID", type: { kind: "string" }, required: true },
  { name: "Value", type: { kind: "string" } }
] };
var permissions = { kind: "object", name: prefix2 + "AccessResourcePermissions", ...extension, members: [
  { name: "Permissions", jsonName: "permissions", type: { kind: "int32" }, required: true }
] };
var item = { kind: "object", name: prefix2 + "AccessResourceItem", ...extension, members: [
  { name: "Id", jsonName: "id", type: { kind: "string" }, required: true },
  { name: "Permissions", jsonName: "permissions", type: { kind: "int32" }, required: true }
] };
var config = { kind: "object", name: prefix2 + "AccessResourceConfig", ...extension, members: [
  { name: "All", jsonName: "all", type: permissions, ignore: "null" },
  { name: "Items", jsonName: "items", type: { kind: "array", element: item }, ignore: "null" }
] };
var resources = { kind: "dictionary", value: config };
var nativeAccessResourcesJsonTypes = {
  AccessApplication: application2,
  AccessResourceConfig: config,
  AccessResourcePermissions: permissions,
  AccessResourceItem: item,
  Resources: resources
};
function deserializeNativeAccessResourcesJson(text36, type2, options = "default") {
  return deserializeNativeJson(text36, nativeAccessResourcesJsonTypes[type2], options);
}
function serializeNativeAccessResourcesJson(value, type2, options = "default") {
  return serializeNativeJson(value, nativeAccessResourcesJsonTypes[type2], options);
}

// dist/core/domains/agent-copilot/native-access-resources.js
function invalid2(message) {
  throw new AkAgentInitializationError("agent_definition_invalid", message);
}
var masks2 = [["approvalForms", 57], ["dataLists", 15], ["documentLibraries", 15], ["formReports", 8], ["dataReports", 8], ["aiAgents", 1]];
var nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === "Null";
function initializeCompleteNativeAkAgentAccessAppResources(input2) {
  const settings3 = new Map([...input2].map(([key2, value]) => [key2, cloneNativeJsonNode(value)]));
  const node2 = settings3.get("Data"), data2 = nil(node2) ? null : deserializeNativeAccessResourcesJson(writeNativeJsonNode(node2, "basic-latin", 64), "AccessApplication");
  if (data2 === null)
    invalid2("Access App Resources requires Settings.Data for the selected application.");
  if (data2.WorkspaceID === null || isBuilderWhitespace(data2.WorkspaceID) || data2.AppID < 0 || data2.ListSetID === null || isBuilderWhitespace(data2.ListSetID))
    invalid2("Access App Resources requires non-empty Data.WorkspaceID/ListSetID and a non-negative AppID.");
  if (data2.Value !== null && data2.Value !== data2.ListSetID)
    invalid2("Access App Resources Data.Value must equal the selected application's ListSetID.");
  const mutable = nativeNodeObject(node2);
  mutable.set("Value", new NativeJsonElement(serializeProviderJsonNode(data2.ListSetID)));
  settings3.set("Data", mutable);
  const inputs = settings3.get("Inputs");
  if (!nil(inputs) && !(Array.isArray(inputs) && !inputs.length || inputs instanceof NativeJsonElement && inputs.valueKind === "Array" && ![...inputs.enumerateArray()].length))
    invalid2("Access App Resources has no input parameters; use Inputs: [].");
  const resources3 = settings3.has("resources") ? nil(settings3.get("resources")) ? null : deserializeNativeAccessResourcesJson(writeNativeJsonNode(settings3.get("resources"), "basic-latin", 64), "Resources") : new NativeJsonDictionary(nativeAccessResourcesJsonTypes.AccessResourceConfig);
  if (resources3 === null)
    invalid2("Access App Resources resources must be an object.");
  if ([...resources3.keys()].some((key2) => !masks2.some(([name]) => name === key2)))
    invalid2("Access App Resources contains an unsupported resource category.");
  for (const [key2, mask] of masks2)
    resources3.set(key2, normalize3(key2, resources3.get(key2) ?? null, mask));
  settings3.set("resources", new NativeJsonElement(serializeNativeAccessResourcesJson(resources3, "Resources")));
  return settings3;
}
function normalize3(key2, config3, mask) {
  if (config3 === null)
    return null;
  if (config3.AdditionalProperties.has("permissions"))
    invalid2(`Access App Resources ${key2}.permissions must be inside all or items.`);
  const validateMask = (permissions2) => {
    if (permissions2 < 0 || (permissions2 & ~mask) !== 0)
      invalid2(`Access App Resources ${key2} has unsupported permissions ${permissions2}; allowed mask is ${mask}.`);
  };
  if (config3.All !== null)
    validateMask(config3.All.Permissions);
  const ids = /* @__PURE__ */ new Set();
  for (const item3 of config3.Items ?? []) {
    if (item3 === null || item3.Id === null || isBuilderWhitespace(item3.Id) || ids.has(item3.Id))
      invalid2(`Access App Resources ${key2}.items requires non-empty, unique resource IDs.`);
    ids.add(item3.Id);
    validateMask(item3.Permissions);
  }
  if (config3.All !== null && config3.All.Permissions > 0) {
    if (config3.Items?.length)
      invalid2(`Access App Resources ${key2} must select either all or items, not both.`);
    return { ...config3, Items: null };
  }
  const preserveAll = (config3.All?.AdditionalProperties.size ?? 0) > 0;
  if (config3.Items?.length)
    return preserveAll ? config3 : { ...config3, All: null };
  return config3.AdditionalProperties.size > 0 || preserveAll ? config3 : null;
}
function validateCompleteNativeAkAgentAccessAppResources(settings3) {
  try {
    const parsed = new NativeJsonElement(settings3.getRawText());
    if (parsed.valueKind === "Null")
      throw Object.assign(new Error("Object reference not set to an instance of an object."), { exceptionType: "NullReferenceException" });
    const object24 = nativeNodeObject(parsed);
    if (!object24)
      throw new NativeJsonValueError("InvalidOperationException", "The node must be of type 'JsonObject'.");
    initializeCompleteNativeAkAgentAccessAppResources(object24);
    return [];
  } catch (error2) {
    if (error2 instanceof AkAgentInitializationError || error2 instanceof NativeJsonParseError || error2 instanceof NativeJsonValueError && ["InvalidOperationException", "ObjectDisposedException"].includes(error2.exceptionType) || error2 instanceof NativeJsonSerializerError && ["JsonException", "JsonReaderException", "InvalidOperationException"].includes(error2.exceptionType))
      return [error2.message];
    throw error2;
  }
}

// dist/core/domains/agent-copilot/native-component-settings.js
function serializeCompleteNativeAkAgentNodeValue(node2, options = "context") {
  const { maxDepth: depth, encoder } = resolveNativeJsonSerializerPolicy(options);
  try {
    return new NativeJsonElement(writeNativeJsonNode(node2, encoder, depth), { maxDepth: depth });
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException")
      throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: $.", "$", null, null);
    throw error2;
  }
}

// dist/core/domains/agent-copilot/document-settings.js
function invalid3(message) {
  throw new AkAgentInitializationError("agent_definition_invalid", message);
}
function readLong(text36) {
  try {
    return deserializeNativeJson(text36, { kind: "int64" });
  } catch (error2) {
    if (error2 instanceof NativeJsonSerializerError)
      return void 0;
    throw error2;
  }
}
function initializeDocument(settings3, nextTemplateId, nodes2) {
  const required3 = (value, name, location = name) => {
    const result2 = nodes2.scalar(value?.get(name));
    if (result2 === void 0 || isBuilderWhitespace(result2))
      invalid3(`Missing '${location}' in tool source settings.`);
    return result2;
  };
  const readObject = (parent, key2) => {
    const value = nodes2.object(parent?.get(key2));
    if (value)
      parent.set(key2, nodes2.fromObject(value));
    return value;
  };
  const readArray = (parent, key2) => {
    const value = nodes2.array(parent.get(key2));
    if (value)
      parent.set(key2, nodes2.fromArray(value));
    return value;
  };
  const objectAt = (array11, index2) => {
    const value = nodes2.object(array11[index2]);
    if (value)
      array11[index2] = nodes2.fromObject(value);
    return value;
  };
  settings3.set("Data", nodes2.null);
  if (nodes2.missing(settings3.get("generateMode")))
    settings3.set("generateMode", nodes2.string("generate"));
  if (nodes2.missing(settings3.get("generateType")))
    settings3.set("generateType", nodes2.string("word"));
  const fileName = nodes2.array(settings3.get("generateFileName"));
  if (fileName)
    settings3.set("generateFileName", nodes2.fromObject(/* @__PURE__ */ new Map([
      ["type", nodes2.number("2")],
      ["value", nodes2.fromArray(fileName.map((value) => nodes2.clone(value)))]
    ])));
  if (!nodes2.nameValue(settings3.get("generateFileName")))
    invalid3("Generate Document requires generateFileName as a variable binding (type 1) or formula Value (type 2 with non-empty token array).");
  const mode = required3(settings3, "generateMode");
  if (mode !== "generate" && mode !== "template")
    invalid3("Document generateMode must be generate or template.");
  if (!["word", "pdf"].includes(required3(settings3, "generateType")))
    invalid3("Document generateType must be word or pdf.");
  const outputs = readArray(settings3, "Outputs");
  let firstOutput;
  if (nodes2.nodeText(settings3.get("runType")) !== "2" && (!outputs || outputs.length !== 1 || !(firstOutput = objectAt(outputs, 0)) || required3(firstOutput, "Id") !== "FileObject" || required3(firstOutput, "Type") !== "file"))
    invalid3("Generate Document returns FileObject/file.");
  if (mode === "generate") {
    const inputs = readArray(settings3, "Inputs");
    let firstInput;
    if (!inputs || inputs.length !== 1 || !(firstInput = objectAt(inputs, 0)) || required3(firstInput, "Id") !== "Content" || required3(firstInput, "Type") !== "richtext")
      invalid3("Generate mode requires the Content/richtext input.");
    return settings3;
  }
  settings3.set("Inputs", nodes2.fromArray([]));
  const templates = readArray(settings3, "templateFiles");
  if (!templates || !templates.length)
    invalid3("Template mode requires selected templateFiles.");
  const ids = /* @__PURE__ */ new Set();
  for (let index2 = 0; index2 < templates.length; index2++) {
    const node2 = objectAt(templates, index2);
    if (!node2)
      invalid3("Template entries must be objects.");
    if (nodes2.missing(node2.get("id")))
      node2.set("id", nodes2.string(nextTemplateId()));
    const id10 = required3(node2, "id");
    if (ids.has(id10))
      invalid3("Template card IDs must be unique.");
    ids.add(id10);
    const list5 = readObject(node2, "list");
    required3(list5, "ListID", "templateFiles[].list.ListID");
    required3(list5, "ListSetID", "templateFiles[].list.ListSetID");
    if (nodes2.missing(list5?.get("AppID")))
      invalid3("Template list requires AppID.");
    const path = readObject(node2, "path");
    const selected = required3(path, "selected", "templateFiles[].path.selected (document item ListDataID)");
    required3(path, "currentParentID", "templateFiles[].path.currentParentID");
    const file2 = readObject(node2, "fileInfo"), fileId = required3(file2, "id");
    if (selected === id10 || selected === fileId)
      invalid3("Template path.selected must be the document item's ListDataID, not the template card ID or file ID.");
    const pathFile = readObject(path, "file");
    if (fileId !== required3(pathFile, "id") || required3(file2, "name") !== required3(pathFile, "name"))
      invalid3("Template fileInfo must match path.file.");
    const bytes = nodes2.long(file2?.get("fileSize"));
    if (bytes === void 0 || bytes < 0n || nodes2.long(pathFile?.get("fileSize")) !== bytes)
      invalid3("Template fileInfo must match path.file.");
    const fields2 = readArray(node2, "fields");
    if (!fields2)
      invalid3("Template fields must contain the selected Word controls.");
    const names3 = /* @__PURE__ */ new Set();
    for (let fieldIndex = 0; fieldIndex < fields2.length; fieldIndex++) {
      const field3 = objectAt(fields2, fieldIndex);
      if (!field3)
        invalid3("Template fields must be objects.");
      const name = required3(field3, "Id");
      if (names3.has(name) || required3(field3, "Name") !== name)
        invalid3("Template fields require unique matching Id and Name.");
      names3.add(name);
      if (["name", "type", "value"].some((key2) => field3.has(key2)))
        invalid3("Agent template mappings use Id/Name/Type/FillType/Value, not node mappings.");
      if (!["text", "richtext", "img", "boolean"].includes(required3(field3, "Type")))
        invalid3("Unsupported Word control mapping type.");
      if (nodes2.missing(field3.get("FillType")))
        field3.set("FillType", nodes2.string("1"));
      if (nodes2.missing(field3.get("SubFields")))
        field3.set("SubFields", nodes2.fromArray([]));
    }
  }
  return settings3;
}
function isCompleteNativeAkAgentDocumentNameValue(value) {
  if (value == null || value instanceof NativeJsonElement && value.valueKind === "Null")
    return false;
  const element14 = serializeCompleteNativeAkAgentNodeValue(value, "default");
  if (element14.valueKind !== "Object")
    return false;
  const type2 = element14.tryGetProperty("type"), content = element14.tryGetProperty("value");
  if (type2?.valueKind !== "Number" || !content)
    return false;
  const mode = type2.getRawText();
  return mode === "1" && content.valueKind === "Object" || mode === "2" && content.valueKind === "Array" && content.getArrayLength() > 0 && [...content.enumerateArray()].every((token) => token.valueKind === "Object");
}
var nativeNodes2 = {
  object: (value) => nativeNodeObject(value ?? null),
  array: (value) => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === "Array" ? [...value.enumerateArray()] : void 0,
  fromObject: (value) => value,
  fromArray: (value) => value,
  string: (value) => new NativeJsonElement(serializeProviderJsonNode(value)),
  number: (value) => new NativeJsonElement(value),
  null: null,
  missing: (value) => value == null || value instanceof NativeJsonElement && value.valueKind === "Null",
  scalar: (value) => value instanceof NativeJsonElement ? value.valueKind === "String" ? value.getString() : ["Number", "True", "False"].includes(value.valueKind) ? value.getRawText() : void 0 : void 0,
  nodeText: (value) => {
    if (value == null)
      return void 0;
    if (value instanceof NativeJsonElement && value.valueKind === "String")
      return value.getString();
    return writeNativeJsonNode(value);
  },
  long: (value) => value instanceof NativeJsonElement && value.valueKind === "Number" ? readLong(value.getRawText()) : void 0,
  clone: cloneNativeJsonNode,
  nameValue: isCompleteNativeAkAgentDocumentNameValue
};
function initializeCompleteNativeAkAgentDocumentSettings(input2, nextTemplateId) {
  return initializeDocument(new Map([...input2].map(([key2, value]) => [key2, cloneNativeJsonNode(value)])), nextTemplateId, nativeNodes2);
}

// dist/core/domains/agent-copilot/native-validation-json.js
var NativeAkAgentValidationValueError = class extends Error {
  exceptionType;
  constructor(exceptionType, message) {
    super(message);
    this.exceptionType = exceptionType;
  }
};
function nativeAkAgentElementText(value) {
  if (value === void 0 || ["Null", "Undefined"].includes(value.valueKind))
    return "";
  if (value.valueKind === "String")
    return value.getString();
  if (value.valueKind === "True")
    return "True";
  if (value.valueKind === "False")
    return "False";
  return value.getRawText();
}
function sameCompleteNativeAkAgentElements(before, after) {
  if (before instanceof NativeJsonElement && after instanceof NativeJsonElement && (before.valueKind === "Undefined" || after.valueKind === "Undefined"))
    return before.valueKind === after.valueKind;
  const node2 = (value) => new NativeJsonElement(serializeNativeJson(value, { kind: "json-element", nullable: true }, "context"), { maxDepth: resolveNativeJsonSerializerPolicy("context").maxDepth });
  return nativeJsonNodeDeepEquals(node2(before), node2(after));
}
function sameCompleteNativeAkAgentProperty(before, after, key2) {
  const a = before.valueKind === "Object" ? before.tryGetProperty(key2) : void 0;
  const b = after.valueKind === "Object" ? after.tryGetProperty(key2) : void 0;
  return a !== void 0 === (b !== void 0) && (a === void 0 || sameCompleteNativeAkAgentElements(a, b));
}
function nativeAkAgentElementInt32(value) {
  if (value.valueKind === "Undefined")
    value.getRawText();
  if (value.valueKind !== "Number")
    throw new NativeJsonValueError("InvalidOperationException", `The requested operation requires an element of type 'Number', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
  try {
    return deserializeNativeJson(value.getRawText(), { kind: "int32" });
  } catch (error2) {
    if (error2 instanceof NativeJsonSerializerError && error2.exceptionType === "JsonException")
      throw new NativeAkAgentValidationValueError("FormatException", "One of the identified items was in an invalid format.");
    throw error2;
  }
}
function nativeAkAgentNullReference() {
  throw new NativeAkAgentValidationValueError("NullReferenceException", "Object reference not set to an instance of an object.");
}
function isCompleteNativeAkAgentDocumentNameElement(value) {
  if (value.valueKind !== "Object")
    return false;
  const type2 = value.tryGetProperty("type");
  if (type2?.valueKind !== "Number")
    return false;
  let mode;
  try {
    mode = nativeAkAgentElementInt32(type2);
  } catch (error2) {
    if (error2 instanceof NativeAkAgentValidationValueError && error2.exceptionType === "FormatException")
      return false;
    throw error2;
  }
  const content = value.tryGetProperty("value");
  if (!content)
    return false;
  return mode === 1 && content.valueKind === "Object" || mode === 2 && content.valueKind === "Array" && content.getArrayLength() > 0 && [...content.enumerateArray()].every((token) => token.valueKind === "Object");
}

// dist/core/domains/agent-copilot/native-settings-contract.js
var nil2 = (node2) => node2 == null || node2 instanceof NativeJsonElement && node2.valueKind === "Null";
var isObject5 = (node2) => node2 instanceof Map || node2 instanceof NativeJsonElement && node2.valueKind === "Object";
var object17 = (node2) => nativeNodeObject(node2 ?? null);
var array5 = (node2) => Array.isArray(node2) ? node2 : node2 instanceof NativeJsonElement && node2.valueKind === "Array" ? [...node2.enumerateArray()] : void 0;
function strictString(node2) {
  if (nil2(node2))
    return null;
  if (node2 instanceof NativeJsonElement && node2.valueKind === "String")
    return node2.getString();
  throw new NativeJsonValueError("InvalidOperationException", node2 instanceof NativeJsonElement && !["Object", "Array"].includes(node2.valueKind) ? `An element of type '${node2.valueKind}' cannot be converted to a 'System.String'.` : "The node must be of type 'JsonValue'.");
}
function matches4(node2, type2) {
  if (type2 === "any")
    return true;
  if (type2 === "object")
    return node2 instanceof Map || node2 instanceof NativeJsonElement && node2.valueKind === "Object";
  if (type2 === "array")
    return Array.isArray(node2) || node2 instanceof NativeJsonElement && node2.valueKind === "Array";
  if (!(node2 instanceof NativeJsonElement) || !["String", "Number", "True", "False"].includes(node2.valueKind))
    return false;
  if (type2 === "enum")
    return true;
  if (type2 === "string") {
    if (node2.valueKind !== "String")
      return false;
    node2.getString();
    return true;
  }
  if (type2 === "boolean")
    return ["True", "False"].includes(node2.valueKind);
  if (type2 === "number" && node2.valueKind === "Number") {
    try {
      deserializeNativeJson(node2.getRawText(), { kind: "double" });
      return true;
    } catch (error2) {
      if (error2 instanceof NativeJsonSerializerError && error2.exceptionType === "JsonException")
        return false;
      throw error2;
    }
  }
  return false;
}
function validateCompleteNativeAkAgentSettingsContract(value, definition, path, original = null, updating = false) {
  if (updating && nativeJsonNodeDeepEquals(value, original))
    return [];
  const contract3 = object17(definition);
  if (nil2(value))
    return updating && !nil2(contract3.get("enum")) ? [`${path} must not be null.`] : [];
  const type2 = strictString(contract3.get("valueType"));
  if (type2 !== null && !matches4(value, type2))
    return [`${path} must be ${type2}.`];
  const issues = [], allowedNode = contract3.get("enum");
  if (isObject5(allowedNode)) {
    let actual = writeNativeJsonNode(value), start = 0, end = actual.length;
    while (actual[start] === '"')
      start++;
    while (end > start && actual[end - 1] === '"')
      end--;
    actual = actual.slice(start, end);
    const allowed2 = object17(allowedNode);
    if (!allowed2.has(actual))
      issues.push(`${path} must be one of: ${[...allowed2.keys()].join(", ")}.`);
  }
  const propertiesNode = isObject5(value) ? contract3.get("properties") : void 0;
  if (isObject5(value) && isObject5(propertiesNode))
    for (const [name, raw3] of object17(propertiesNode)) {
      if (isObject5(raw3)) {
        const fields2 = object17(value);
        if (fields2.has(name))
          issues.push(...validateCompleteNativeAkAgentSettingsContract(fields2.get(name), raw3, `${path}.${name}`, object17(original)?.get(name) ?? null, updating));
      }
    }
  const values3 = array5(value), items = values3 ? contract3.get("items") : void 0;
  if (values3 && isObject5(items)) {
    for (let index2 = 0; index2 < values3.length; index2++)
      if (!nil2(values3[index2]))
        issues.push(...validateCompleteNativeAkAgentSettingsContract(values3[index2], items, `${path}[${index2}]`));
  }
  return issues;
}
function nonempty8(value, key2) {
  if (value.valueKind !== "Object")
    return false;
  const property2 = value.tryGetProperty(key2);
  return property2?.valueKind === "String" && !isBuilderWhitespace(property2.getString());
}
function shape(variables6, direction, issues) {
  let index2 = 0;
  for (const variable5 of variables6.enumerateArray()) {
    if (variable5.valueKind !== "Object" || !nonempty8(variable5, "Id") || !nonempty8(variable5, "Name") || !nonempty8(variable5, "Type") || variable5.tryGetProperty("FillType") === void 0 || !["1", "2"].includes(nativeAkAgentElementText(variable5.getProperty("FillType"))))
      issues.push(`Settings.${direction}[${index2}] must include Id, Name, Type, and FillType ('1' or '2').`);
    index2++;
  }
}
function fixed(variables6, ids, direction, issues) {
  if (variables6?.valueKind !== "Array" || variables6.getArrayLength() !== ids.length) {
    issues.push(`Settings.${direction} must contain exactly these fixed IDs: ${ids.join(", ")}.`);
    return;
  }
  const actual = [...variables6.enumerateArray()].map((item3) => item3.valueKind === "Object" ? item3.tryGetProperty("Id")?.getString() ?? "" : "");
  if (actual.some((id10, index2) => id10 !== ids[index2]))
    issues.push(`Settings.${direction} IDs and order must be: ${ids.join(", ")}.`);
}
function editInputs(variables6, issues) {
  if (variables6?.valueKind !== "Array" || !variables6.getArrayLength()) {
    issues.push("Edit Item Inputs must include the fixed ListDataID input.");
    return;
  }
  const entries2 = [...variables6.enumerateArray()], id10 = entries2[0].tryGetProperty("Id");
  if (id10 === void 0 || id10.getString() !== "ListDataID")
    issues.push("Edit Item Inputs must start with the fixed ListDataID input.");
  if (entries2.slice(1).some((input2) => input2.tryGetProperty("Id")?.getString() === "ListDataID"))
    issues.push("Edit Item may contain the fixed ListDataID input only once.");
}
function validateCompleteNativeAkAgentToolSettings(subType, settings3, baseline = null) {
  if (settings3.valueKind !== "Object")
    return ["Settings must be an object."];
  if (subType < 1 || subType > 11)
    return [`Unsupported Tool SubType ${subType}.`];
  const issues = [], changed3 = (...keys) => baseline === null || keys.some((key2) => !sameCompleteNativeAkAgentProperty(baseline, settings3, key2));
  const run = settings3.tryGetProperty("runType"), user = settings3.tryGetProperty("userType"), runType = nativeAkAgentElementText(run), userType = nativeAkAgentElementText(user);
  if (baseline !== null && changed3("runType") && (run?.valueKind !== "String" || !["1", "2"].includes(runType)))
    issues.push("Settings.runType must be '1' or '2'.");
  if (baseline !== null && changed3("userType") && (user?.valueKind !== "String" || !["1", "2"].includes(userType)))
    issues.push("Settings.userType must be '1' or '2'.");
  const data2 = settings3.tryGetProperty("Data"), selected = data2?.valueKind === "Object" ? data2.tryGetProperty("Value") : void 0;
  const hasData = selected !== void 0 && !["Null", "Undefined"].includes(selected.valueKind) && !isBuilderWhitespace(nativeAkAgentElementText(selected));
  if (subType !== 11 && changed3("Data") && !hasData)
    issues.push("Settings.Data.Value must identify the selected source for this Tool.");
  if (subType >= 1 && subType <= 6 && changed3("userType", "runAsUserID") && userType === "2" && isBuilderWhitespace(nativeAkAgentElementText(settings3.tryGetProperty("runAsUserID"))))
    issues.push("Settings.runAsUserID is required when userType is '2'.");
  if ([3, 4, 5, 6].includes(subType) && changed3("Data") && (data2?.valueKind !== "Object" || data2.tryGetProperty("AppID") === void 0 || data2.tryGetProperty("ListSetID") === void 0))
    issues.push("Data list Tools require Settings.Data.AppID and Settings.Data.ListSetID from the selected list.");
  if (subType === 4 && changed3("Inputs")) {
    const addInputs = settings3.tryGetProperty("Inputs");
    if (addInputs?.valueKind === "Array" && addInputs.getArrayLength() === 0)
      issues.push("Add Item requires at least one input mapped to a field in the selected data list.");
  }
  if (subType === 7) {
    if (changed3("method") && !nonempty8(settings3, "method"))
      issues.push("Call API requires Settings.method.");
    if (changed3("address") && !nonempty8(settings3, "address"))
      issues.push("Call API requires Settings.address.");
  }
  if (subType === 8 && changed3("baseurl", "schema") && !nonempty8(settings3, "baseurl"))
    issues.push("Call REST API requires Settings.baseurl; ask the customer to supply it when absent from schema.");
  if (subType === 10 && changed3("Data", "resources") && (data2?.valueKind !== "Object" || data2.tryGetProperty("WorkspaceID") === void 0 || data2.tryGetProperty("AppID") === void 0 || data2.tryGetProperty("ListSetID") === void 0 || settings3.tryGetProperty("resources")?.valueKind !== "Object"))
    issues.push("Access App Resources requires Data.WorkspaceID, Data.AppID, Data.ListSetID, and a resources object.");
  if (subType === 10 && changed3("Data", "resources"))
    issues.push(...validateCompleteNativeAkAgentAccessAppResources(settings3));
  if (subType === 11 && changed3("generateFileName") && (settings3.tryGetProperty("generateFileName") === void 0 || !isCompleteNativeAkAgentDocumentNameElement(settings3.getProperty("generateFileName"))))
    issues.push("Generate Document requires generateFileName as a variable binding or formula Value wrapper.");
  if (subType === 11 && changed3("generateMode", "templateFiles")) {
    const generateMode = settings3.tryGetProperty("generateMode");
    if (generateMode?.valueKind === "String" && generateMode.getString() === "template" && (settings3.tryGetProperty("templateFiles")?.valueKind !== "Array" || !settings3.getProperty("templateFiles").getArrayLength()))
      issues.push("Generate Document template mode requires at least one templateFiles entry with source field bindings.");
  }
  const inputs = settings3.tryGetProperty("Inputs");
  if (changed3("Inputs")) {
    if (inputs?.valueKind !== "Array")
      issues.push("Settings.Inputs must be an array.");
    else
      shape(inputs, "Inputs", issues);
  }
  if (subType === 7 && changed3("Inputs") && inputs?.valueKind === "Array")
    for (const input2 of inputs.enumerateArray()) {
      const type2 = input2.tryGetProperty("Type"), supported = ["text", "number", "boolean", "date", "img", "file", "richtext"];
      if (type2 !== void 0 && !supported.includes(nativeAkAgentElementText(type2)))
        issues.push(`Call API input Type '${nativeAkAgentElementText(type2)}' is unsupported. Use one of: ${supported.join(", ")}.`);
    }
  const outputs = settings3.tryGetProperty("Outputs");
  if (changed3("runType", "Outputs") && runType === "1") {
    if (outputs?.valueKind !== "Array")
      issues.push("Settings.Outputs must be an array when runType is '1'.");
    else
      shape(outputs, "Outputs", issues);
  } else if (changed3("runType", "Outputs") && runType === "2" && outputs !== void 0)
    issues.push("Settings.Outputs must be omitted when runType is '2'.");
  else if (changed3("Outputs") && outputs !== void 0) {
    if (outputs.valueKind !== "Array")
      issues.push("Settings.Outputs must be an array.");
    else
      shape(outputs, "Outputs", issues);
  }
  const inputIds = subType === 3 ? ["Filters", "Fields", "Sorts", "PageNumber", "PageSize"] : [5, 6].includes(subType) ? ["ListDataID"] : subType === 11 && (settings3.tryGetProperty("generateMode") === void 0 || settings3.getProperty("generateMode").getString() !== "template") ? ["Content"] : [];
  if (inputIds.length && changed3("Inputs", "generateMode")) {
    if (subType === 5)
      editInputs(inputs, issues);
    else
      fixed(inputs, inputIds, "Inputs", issues);
  }
  const outputIds = subType === 3 ? ["Data", "Message", "Status", "TotalCount"] : [4, 5, 6].includes(subType) ? ["Data", "Message", "Status"] : [7, 8, 10].includes(subType) ? ["Data", "Status"] : subType === 11 ? ["FileObject"] : [];
  if (runType === "1" && outputIds.length && changed3("runType", "Outputs"))
    fixed(outputs, outputIds, "Outputs", issues);
  return issues;
}

// dist/core/domains/agent-copilot/native-component-values.js
function* validateCompleteNativeAkAgentComponentValues(settings3, inputVariables, outputVariables, isEditorValue, useListFieldTypes = false) {
  const issues = [];
  function formula(value, path) {
    if (value.valueKind === "Array")
      for (const item3 of value.enumerateArray())
        formula(item3, path);
    else if (value.valueKind === "Object") {
      const type2 = value.tryGetProperty("type");
      let expressionType;
      if (type2?.valueKind === "String" && type2.getString() === "expr" && (expressionType = value.tryGetProperty("exprType"))?.valueKind === "String" && expressionType.getString() === "agent_ctx") {
        const id10 = value.tryGetProperty("id");
        let valueType2, context3;
        const valid = id10?.valueKind === "String" && (valueType2 = value.tryGetProperty("valueType"))?.valueKind === "String" && (context3 = value.tryGetProperty("ctx"))?.valueKind === "String" && context3.getString() === "agent_input" && inputVariables.some((variable5) => {
          if (variable5 === null)
            nativeAkAgentNullReference();
          return variable5.Id === id10.getString() && variable5.Type === valueType2.getString();
        });
        if (!valid)
          issues.push(`${path} formula must reference an existing current Agent input variable with matching valueType.`);
        return;
      }
      for (const property2 of value.enumerateObject())
        formula(property2.value, path);
    }
  }
  for (const [direction, agentVariables] of [["Inputs", inputVariables], ["Outputs", outputVariables]]) {
    const variables6 = settings3.tryGetProperty(direction);
    if (variables6?.valueKind !== "Array")
      continue;
    const byId = /* @__PURE__ */ new Map(), ids = /* @__PURE__ */ new Set();
    for (const variable5 of agentVariables) {
      if (variable5 === null)
        nativeAkAgentNullReference();
      if (variable5.Id === null)
        throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
      if (byId.has(variable5.Id))
        throw new NativeJsonValueError("ArgumentException", `An item with the same key has already been added. Key: ${variable5.Id}`);
      byId.set(variable5.Id, variable5);
    }
    for (const variable5 of variables6.enumerateArray()) {
      if (variable5.valueKind !== "Object")
        continue;
      const id10 = nativeAkAgentElementText(variable5.tryGetProperty("Id")), path = `Settings.${direction}.${id10}.Value`;
      if (ids.has(id10))
        issues.push(`Settings.${direction} contains duplicate variable ID '${id10}'.`);
      ids.add(id10);
      const fillType = variable5.tryGetProperty("FillType");
      if (fillType === void 0 || nativeAkAgentElementText(fillType) !== "2")
        continue;
      const value = variable5.tryGetProperty("Value");
      if (value === void 0) {
        issues.push(`${path} is required when FillType is '2'.`);
        continue;
      }
      if (isEditorValue(direction, id10)) {
        formula(value, path);
        continue;
      }
      if (!(yield { kind: "EvaluateVariableValue", value })) {
        issues.push(`${path} must be a variable binding (numeric type 1) or non-empty WorkflowFormulaAgent token array (numeric type 2).`);
        continue;
      }
      if (nativeAkAgentElementInt32(value.getProperty("type")) === 2) {
        formula(value.getProperty("value"), path);
        continue;
      }
      const binding3 = value.getProperty("value"), targetId7 = binding3.getProperty("id").getString();
      let sourceType = variable5.tryGetProperty("Type")?.getString() ?? null;
      sourceType = useListFieldTypes && direction === "Inputs" ? akAgentListFieldValueType(sourceType) : normalizeAkAgentValueType(sourceType);
      if (targetId7 === null)
        throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
      const target6 = byId.get(targetId7);
      if (!target6 || binding3.getProperty("valueType").getString() !== target6.Type || sourceType !== target6.Type)
        issues.push(`${path} must reference an existing current Agent ${direction} variable with matching Type and valueType.`);
    }
  }
  return issues;
}

// dist/core/agent-json.js
var sourceNamespace = "Akmii.AIBuilder.Engine.Context.";
var string8 = { kind: "string" };
var int323 = { kind: "int32" };
var boolean2 = { kind: "boolean" };
var element2 = { kind: "json-element" };
var nullableElement2 = { kind: "json-element", nullable: true };
var member3 = (name, type2, jsonName = name, extra = {}) => ({ name, type: type2, jsonName, ...extra });
var object18 = (name, members2) => ({ kind: "object", name: sourceNamespace + name, members: members2, extensionData: "AdditionalProperties" });
var array6 = (element14) => ({ kind: "array", element: element14 });
var icon = object18("AkAgentIconDefinition", [member3("Icon", string8, "i"), member3("Background", string8, "b"), member3("Color", string8, "c")]);
var model2 = object18("AkAgentModelDefinition", [member3("Id", string8, "Id", { defaultValue: "default" }), member3("Type", string8, "Type", { defaultValue: "" }), member3("ConnectionId", string8, "ConnectionId", { defaultValue: "" }), member3("Reasoning", string8, "Reasoning", { ignore: "null" }), member3("Temperature", { kind: "double", nullable: true }, "Temperature", { ignore: "null" })]);
var variable3 = object18("AkAgentDraftVariable", [member3("Id", string8, "id"), member3("Type", string8, "type"), member3("Description", string8, "description")]);
var draft = object18("AkAgentDraftDefinition", [
  member3("Prompt", string8, "Prompt", { ignore: "never" }),
  member3("Instructions", string8, "Instructions", { ignore: "null" }),
  member3("Suggestions", array6(string8), "Suggestions", { ignore: "null" }),
  member3("InputVariables", array6(variable3), "InputVariables", { defaultValue: [] }),
  member3("OutputVariables", array6(variable3), "OutputVariables", { defaultValue: [] }),
  member3("EnableWebSearch", boolean2),
  member3("Model", model2, "Model", { defaultValue: { AdditionalProperties: null, Id: "default", Type: "", ConnectionId: "", Reasoning: "medium", Temperature: null } }),
  member3("Skills", array6(string8), "Skills", { defaultValue: [] })
]);
var component = object18("AkAgentComponentDefinition", [
  member3("ID", { kind: "int64", longString: true }),
  member3("Type", int323),
  member3("SubType", int323),
  member3("NameDescType", int323),
  member3("Published", boolean2),
  member3("IconUrl", element2, "IconUrl", { ignore: "default" }),
  member3("Name", string8),
  member3("Description", string8),
  member3("Status", int323),
  member3("Settings", element2, "Settings", { ignore: "default" }),
  member3("Source", string8, "Source", { ignore: "null" }),
  member3("Attr", nullableElement2, "Attr", { ignore: "null" })
]);
var nativeAgentJsonTypes = { AkAgentIconDefinition: icon, AkAgentModelDefinition: model2, AkAgentDraftVariable: variable3, AkAgentDraftDefinition: draft, AkAgentComponentDefinition: component };
var nativeAgentDefinitionFields = object18("AkAgentDefinition", [
  member3("ID", { kind: "int64", longString: true }),
  member3("AppId", { kind: "int32", nullable: true }, "AppID", { ignore: "null" }),
  member3("ListSetId", string8, "ListSetID", { ignore: "null" }),
  member3("Name", string8),
  member3("Description", string8),
  member3("Type", int323),
  member3("IconUrl", icon, "IconUrl", { defaultValue: { AdditionalProperties: null, Icon: "fa-regular fa-vacuum-robot", Background: "#666666", Color: "#ffffff" } }),
  member3("Settings", element2, "Settings", { defaultValue: new NativeJsonElement("{}") }),
  member3("Draft", draft),
  member3("Attr", nullableElement2, "Attr", { ignore: "null" }),
  member3("Status", int323, "Status", { defaultValue: 1 }),
  member3("IsPublished", boolean2),
  member3("Components", array6(component), "Components", { defaultValue: [] })
]);
var originalDefinitions = /* @__PURE__ */ new WeakMap();
function values(definition, options) {
  const policy = resolveNativeJsonSerializerPolicy(options);
  const result2 = /* @__PURE__ */ new Map();
  const record46 = definition;
  for (const field3 of nativeAgentDefinitionFields.members) {
    const item3 = record46[field3.name];
    const ignore = field3.ignore ?? policy.defaultIgnoreCondition;
    if (item3 === null && ["null", "default", "when-writing-null", "when-writing-default"].includes(ignore))
      continue;
    const text36 = field3.name === "ID" ? serializeProviderJsonNode(String(definition.ID)) : serializeNativeJson(item3, field3.type, options);
    result2.set(field3.jsonName, new NativeJsonElement(text36, { maxDepth: policy.maxDepth }));
  }
  for (const [name, item3] of definition.AdditionalProperties ?? [])
    if (!result2.has(name))
      result2.set(name, new NativeJsonElement(item3.getRawText()));
  return result2;
}
function readNativeAkAgentDefinition(text36, options = "context") {
  validateNativeJsonText(text36);
  let raw3, start = 0, end = 0;
  const policy = resolveNativeJsonSerializerPolicy(options), maxDepth = policy.maxDepth;
  function parseError2(error2) {
    if (error2 instanceof NativeJsonParseError)
      throw new NativeJsonSerializerError("JsonException", error2.message.replace(" LineNumber:", " Path: $ | LineNumber:"), "$", error2.lineNumber, error2.bytePositionInLine);
    throw error2;
  }
  function checkTrailing() {
    try {
      parseNativeJson(text36, { maxDepth });
    } catch (error2) {
      parseError2(error2);
    }
  }
  try {
    scanNativeJsonValue(text36, (token) => {
      if (token.depth !== 0)
        return;
      if (token.type === "StartObject" || token.type === "StartArray")
        start = token.start;
      else {
        end = token.end;
        if (token.type !== "EndObject" && token.type !== "EndArray")
          start = token.start;
      }
    }, { maxDepth });
    raw3 = new NativeJsonElement(text36.slice(start, end), { maxDepth });
  } catch (error2) {
    parseError2(error2);
  }
  if (raw3.valueKind === "Null") {
    checkTrailing();
    return null;
  }
  const position = nativeJsonPosition(text36, end);
  if (raw3.valueKind !== "Object")
    throw new NativeJsonSerializerError("JsonException", "AgentInfo must be an object.", "$", position.lineNumber, position.bytePositionInLine);
  try {
    const object24 = nativeNodeObject(raw3);
    const definition = deserializeNativeJson("{}", nativeAgentDefinitionFields, options);
    const extra = /* @__PURE__ */ new Map();
    const normalize4 = (name) => policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(name) : name;
    for (const [name, node2] of object24) {
      const normalized2 = normalize4(name), field3 = nativeAgentDefinitionFields.members.find((field4) => normalize4(field4.jsonName) === normalized2);
      if (!field3) {
        const encoded = serializeNativeJson(node2, { kind: "json-element" });
        extra.set(name, new NativeJsonElement(encoded));
      } else {
        const encoded = writeNativeJsonNode(node2, field3.name === "ID" ? "basic-latin" : policy.encoder, field3.name === "ID" ? 1e3 : maxDepth);
        definition[field3.name] = deserializeNativeJson(encoded, field3.type, field3.name === "ID" ? "default" : options);
      }
    }
    definition.AdditionalProperties = extra.size ? extra : null;
    originalDefinitions.set(definition, { raw: raw3, values: values(definition, "context") });
    checkTrailing();
    return definition;
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException" && error2.source === nativeJsonRethrowableExceptionSource)
      throw new NativeJsonSerializerError("JsonException", `The JSON value could not be converted to Akmii.AIBuilder.Engine.Context.AkAgentDefinition. Path: $ | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`, "$", position.lineNumber, position.bytePositionInLine);
    throw error2;
  }
}
function withNativeAkAgentDefinition(definition, changes, options = {}) {
  const updated = { ...definition, ...changes }, original = originalDefinitions.get(definition);
  if (original && !options.clearOriginal)
    originalDefinitions.set(updated, original);
  return updated;
}
function writeNativeAkAgentDefinition(definition, options = "context") {
  const policy = resolveNativeJsonSerializerPolicy(options);
  if (definition === null)
    return "null";
  try {
    const original = originalDefinitions.get(definition), current = values(definition, original ? "context" : options);
    const result2 = original ? applyNativeJsonNode(original.raw, original.values, current) : current;
    return writeNativeJsonNode(result2, policy.encoder, policy.maxDepth);
  } catch (error2) {
    if (error2 instanceof NativeJsonParseError)
      throw new NativeJsonSerializerError("JsonReaderException", error2.message, "$", error2.lineNumber, error2.bytePositionInLine);
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException" && error2.source === nativeJsonRethrowableExceptionSource)
      throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: $.", "$", null, null);
    throw error2;
  }
}
function agentDtoType(type2) {
  return type2 === "AkAgentDefinition" ? nativeAgentDefinitionFields : nativeAgentJsonTypes[type2];
}
function serializeNativeAgentJson(value, type2, options = "context") {
  return type2 === "AkAgentDefinition" ? writeNativeAkAgentDefinition(value, options) : serializeNativeJson(value, agentDtoType(type2), options);
}

// dist/core/domains/agent-copilot/native-definition-validation.js
var NativeAkAgentDefinitionError = class extends Error {
  path;
  detail;
  exceptionType = "InvalidDataException";
  constructor(path, detail) {
    super(`${path}: ${detail}`);
    this.path = path;
    this.detail = detail;
  }
};
function requireValue2(valid, path, message) {
  if (!valid)
    throw new NativeAkAgentDefinitionError(path, message);
}
var nonempty9 = (value) => value !== null && !isBuilderWhitespace(value);
var variableTypes = ["text", "number", "boolean", "date", "img", "file", "richtext"];
var textType = { kind: "string" };
var intType = { kind: "int32" };
var strings3 = { kind: "array", element: textType };
var variablesType = { kind: "array", element: nativeAgentJsonTypes.AkAgentDraftVariable };
function sameCompleteNativeAkAgentTypedValue(before, after, type2) {
  const node2 = (value) => new NativeJsonElement(serializeNativeJson(value, type2, "context"), { maxDepth: resolveNativeJsonSerializerPolicy("context").maxDepth });
  return nativeJsonNodeDeepEquals(node2(before), node2(after));
}
var changed2 = (before, after, type2) => !sameCompleteNativeAkAgentTypedValue(before, after, type2);
var textChanged = (before, after) => changed2(before, after, textType);
var elementsChanged = (before, after) => !sameCompleteNativeAkAgentElements(before, after);
var attributes3 = (attr, path) => requireValue2(attr === null || attr.valueKind === "Object", path, "must be an object when supplied.");
function variables5(values3, path) {
  requireValue2(values3 !== null, path, "must be an array.");
  const ids = /* @__PURE__ */ new Set();
  for (const value of values3) {
    requireValue2(value !== null, path, "must contain variable objects.");
    requireValue2(nonempty9(value.Id) && !ids.has(value.Id), path + "/id", "must be non-empty and unique.");
    ids.add(value.Id);
    requireValue2(variableTypes.includes(value.Type), path + "/type", "is unsupported.");
    requireValue2(value.Description !== null, path + "/description", "must be a string.");
  }
}
function variableUpdates(baseline, values3, path) {
  requireValue2(values3 !== null, path, "must be an array.");
  for (const value of values3) {
    requireValue2(value !== null, path, "must contain variable objects.");
    const original = baseline?.find((item3) => item3 !== null && item3.Id === value.Id);
    requireValue2(values3.filter((item3) => (item3?.Id ?? null) === value.Id).length <= Math.max(1, baseline?.filter((item3) => (item3?.Id ?? null) === value.Id).length ?? 0), path + "/id", "must not introduce duplicate identities.");
    if (!original) {
      variables5([value], path);
      continue;
    }
    if (textChanged(original.Type, value.Type))
      requireValue2(variableTypes.includes(value.Type), path + "/type", "is unsupported.");
    if (textChanged(original.Description, value.Description))
      requireValue2(value.Description !== null, path + "/description", "must be a string.");
  }
}
function skills2(draft2, copilot) {
  requireValue2(draft2.Skills !== null && draft2.Skills.every((skill) => skill === "image" || copilot && skill === "canvas") && new Set(draft2.Skills).size === draft2.Skills.length, "/Draft/Skills", "must contain unique supported skills.");
}
function validateCompleteNativeAkAgentModel(model4) {
  requireValue2(model4 !== null, "/Draft/Model", "is required.");
  requireValue2(nonempty9(model4.Id) && model4.Type !== null && model4.ConnectionId !== null, "/Draft/Model", "must contain string settings.");
  if (model4.Type === "connection") {
    requireValue2(nonempty9(model4.ConnectionId), "/Draft/Model/ConnectionId", "is required for a connection model.");
    requireValue2(model4.Reasoning === null, "/Draft/Model/Reasoning", "must be omitted for a connection model.");
  } else {
    requireValue2(model4.ConnectionId === "", "/Draft/Model/ConnectionId", "must be empty for a platform or default model.");
    requireValue2(model4.Type !== "" || model4.Id === "default", "/Draft/Model/Id", "must be default when Type is empty.");
  }
}
function validateCompleteNativeAkAgentDefinition(value, copilot, baseline = null) {
  if (value === null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'value')");
  if (baseline !== null) {
    validateUpdate2(value, baseline, copilot);
    return;
  }
  requireValue2(value.ID > 0n, "/ID", "must be positive.");
  requireValue2(nonempty9(value.Name), "/Name", "is required.");
  requireValue2(value.Description !== null, "/Description", "must be a string.");
  requireValue2([0, 1].includes(value.Type) && (!copilot || value.Type === 1), "/Type", "does not match the Agent/Copilot entry.");
  requireValue2([0, 1].includes(value.Status), "/Status", "must be 0 or 1.");
  requireValue2(value.Settings.valueKind === "Object", "/Settings", "must be an object.");
  attributes3(value.Attr, "/Attr");
  requireValue2(value.IconUrl !== null, "/IconUrl", "is required.");
  requireValue2(nonempty9(value.IconUrl.Icon) && value.IconUrl.Background !== null && value.IconUrl.Color !== null, "/IconUrl", "must include i, b and c strings.");
  requireValue2(value.Draft !== null, "/Draft", "is required.");
  const draft2 = value.Draft;
  variables5(draft2.InputVariables, "/Draft/InputVariables");
  variables5(draft2.OutputVariables, "/Draft/OutputVariables");
  if (copilot) {
    requireValue2(nonempty9(draft2.Instructions), "/Draft/Instructions", "is required.");
    requireValue2(draft2.Prompt === null && draft2.InputVariables.length === 0 && draft2.OutputVariables.length === 0, "/Draft", "Copilot requires a null Prompt and empty InputVariables/OutputVariables.");
    requireValue2(draft2.Suggestions !== null && draft2.Suggestions.every((item3) => item3 !== null), "/Draft/Suggestions", "must be an array of strings.");
  } else
    requireValue2(nonempty9(draft2.Prompt), "/Draft/Prompt", "is required.");
  validateCompleteNativeAkAgentModel(draft2.Model);
  skills2(draft2, copilot);
  requireValue2(value.Components !== null, "/Components", "must be an array.");
  const ids = /* @__PURE__ */ new Set(), sources2 = /* @__PURE__ */ new Set();
  for (const component3 of value.Components) {
    requireValue2(component3 !== null, "/Components", "must contain component objects.");
    requireValue2(component3.ID > 0n && !ids.has(component3.ID), "/Components/ID", "must be positive and unique.");
    ids.add(component3.ID);
    requireValue2([1, 2].includes(component3.Type), "/Components/Type", "must be 1 or 2.");
    requireValue2([1, 2].includes(component3.NameDescType), "/Components/NameDescType", "must be 1 or 2.");
    if (component3.Type === 1) {
      requireValue2(component3.SubType === 0, "/Components/SubType", "Knowledge requires SubType 0.");
      requireValue2(component3.Source !== null, "/Components/Source", "Knowledge requires a source string.");
      requireValue2(!sources2.has(component3.Source), "/Components/Source", "Knowledge sources must be unique.");
      sources2.add(component3.Source);
    } else {
      requireValue2(isAkAgentToolSubtype(component3.SubType), "/Components/SubType", "Tool requires SubType 1 through 11.");
      requireValue2(component3.NameDescType === 1, "/Components/NameDescType", "Tool requires NameDescType 1.");
    }
    requireValue2(nonempty9(component3.Name) && component3.Description !== null, "/Components/Name", "must include Name and Description strings.");
    requireValue2([0, 1].includes(component3.Status), "/Components/Status", "must be 0 or 1.");
    attributes3(component3.Attr, "/Components/Attr");
    requireValue2(component3.Settings.valueKind === "Object", "/Components/Settings", "must be an object.");
  }
}
function validateUpdate2(value, baseline, copilot) {
  requireValue2(value.ID > 0n && value.ID === baseline.ID && value.Type === baseline.Type && value.IsPublished === baseline.IsPublished && (!copilot || value.Type === 1), "/ID", "preserve the existing identity, type and publication state.");
  if (textChanged(baseline.Name, value.Name))
    requireValue2(nonempty9(value.Name), "/Name", "must be non-empty.");
  if (textChanged(baseline.Description, value.Description))
    requireValue2(value.Description !== null, "/Description", "must be a string.");
  if (changed2(baseline.Status, value.Status, intType))
    requireValue2([0, 1].includes(value.Status), "/Status", "must be 0 or 1.");
  if (elementsChanged(baseline.Settings, value.Settings))
    requireValue2(value.Settings.valueKind === "Object", "/Settings", "must be an object.");
  if (elementsChanged(baseline.Attr, value.Attr))
    attributes3(value.Attr, "/Attr");
  if (changed2(baseline.IconUrl, value.IconUrl, nativeAgentJsonTypes.AkAgentIconDefinition)) {
    requireValue2(value.IconUrl !== null, "/IconUrl", "must be an object.");
    if (textChanged(baseline.IconUrl?.Icon ?? null, value.IconUrl.Icon))
      requireValue2(nonempty9(value.IconUrl.Icon), "/IconUrl/i", "must be non-empty.");
    if (textChanged(baseline.IconUrl?.Background ?? null, value.IconUrl.Background))
      requireValue2(value.IconUrl.Background !== null, "/IconUrl/b", "must be a string.");
    if (textChanged(baseline.IconUrl?.Color ?? null, value.IconUrl.Color))
      requireValue2(value.IconUrl.Color !== null, "/IconUrl/c", "must be a string.");
  }
  if (changed2(baseline.Draft, value.Draft, nativeAgentJsonTypes.AkAgentDraftDefinition)) {
    requireValue2(value.Draft !== null, "/Draft", "must be an object.");
    const draft2 = value.Draft, old = baseline.Draft;
    if (textChanged(old?.Prompt ?? null, draft2.Prompt))
      requireValue2(copilot ? draft2.Prompt === null : nonempty9(draft2.Prompt), "/Draft/Prompt", "does not match the Agent kind.");
    if (copilot && textChanged(old?.Instructions ?? null, draft2.Instructions))
      requireValue2(nonempty9(draft2.Instructions), "/Draft/Instructions", "must be non-empty.");
    if (changed2(old?.Suggestions ?? null, draft2.Suggestions, strings3))
      requireValue2(draft2.Suggestions !== null && draft2.Suggestions.every((item3) => item3 !== null), "/Draft/Suggestions", "must be an array of strings.");
    for (const direction of ["InputVariables", "OutputVariables"])
      if (changed2(old?.[direction] ?? null, draft2[direction], variablesType)) {
        variableUpdates(old?.[direction] ?? null, draft2[direction], "/Draft/" + direction);
        requireValue2(!copilot || draft2[direction].length === 0, "/Draft/" + direction, "Copilot has no variables.");
      }
    if (changed2(old?.Model ?? null, draft2.Model, nativeAgentJsonTypes.AkAgentModelDefinition)) {
      requireValue2(draft2.Model !== null, "/Draft/Model", "must be an object.");
      const original = old?.Model;
      if (!original || textChanged(original.Id, draft2.Model.Id) || textChanged(original.Type, draft2.Model.Type) || textChanged(original.ConnectionId, draft2.Model.ConnectionId))
        validateCompleteNativeAkAgentModel(draft2.Model);
      if (draft2.Model.Temperature !== null && changed2(original?.Temperature ?? null, draft2.Model.Temperature, { kind: "double", nullable: true }))
        requireValue2(Number.isFinite(draft2.Model.Temperature) && draft2.Model.Temperature >= 0 && draft2.Model.Temperature <= 2, "/Draft/Model/Temperature", "must be between 0 and 2.");
    }
    if (changed2(old?.Skills ?? null, draft2.Skills, strings3))
      skills2(draft2, copilot);
  }
  if (value.Components === null) {
    requireValue2(baseline.Components === null, "/Components", "must be an array when changed.");
    return;
  }
  const ids = /* @__PURE__ */ new Set();
  for (const component3 of value.Components) {
    requireValue2(component3 !== null && component3.ID > 0n && !ids.has(component3.ID), "/Components/ID", "must be positive and unique.");
    ids.add(component3.ID);
    const original = baseline.Components?.find((item3) => {
      if (item3 === null)
        nativeAkAgentNullReference();
      return item3.ID === component3.ID;
    });
    if (!original) {
      requireValue2(isAkAgentComponentKind(component3.Type, component3.SubType), "/Components/Type", "invalid component kind.");
      requireValue2([1, 2].includes(component3.NameDescType) && (component3.Type !== 2 || component3.NameDescType === 1), "/Components/NameDescType", "invalid component naming mode.");
    } else
      requireValue2(component3.Type === original.Type && component3.SubType === original.SubType && component3.Source === original.Source && component3.Published === original.Published, "/Components/ID", "preserve the existing component identity and publication state.");
    if (original && changed2(original.NameDescType, component3.NameDescType, intType))
      requireValue2([1, 2].includes(component3.NameDescType) && (component3.Type !== 2 || component3.NameDescType === 1), "/Components/NameDescType", "invalid component naming mode.");
    if (!original || textChanged(original.Name, component3.Name))
      requireValue2(nonempty9(component3.Name), "/Components/Name", "must be non-empty.");
    if (!original || textChanged(original.Description, component3.Description))
      requireValue2(component3.Description !== null, "/Components/Description", "must be a string.");
    if (!original || changed2(original.Status, component3.Status, intType))
      requireValue2([0, 1].includes(component3.Status), "/Components/Status", "must be 0 or 1.");
    if (!original || elementsChanged(original.Settings, component3.Settings))
      requireValue2(component3.Settings.valueKind === "Object", "/Components/Settings", "must be an object.");
    if (!original || elementsChanged(original.Attr, component3.Attr))
      attributes3(component3.Attr, "/Components/Attr");
    if (component3.Type === 1 && !original)
      requireValue2(nonempty9(component3.Source) && value.Components.filter((item3) => {
        if (item3 === null)
          nativeAkAgentNullReference();
        return item3.Type === 1 && item3.Source === component3.Source;
      }).length === 1, "/Components/Source", "Knowledge requires a unique source.");
  }
}

// dist/core/domains/agent-copilot/native-artifact-validation.js
var NativeAkAgentArtifactSchemaError = class extends Error {
  exceptionType = "InvalidDataException";
};
function changedVariables2(before, after) {
  const changed3 = /* @__PURE__ */ new Set();
  for (const direction of ["InputVariables", "OutputVariables"]) {
    const collect2 = (draft2) => {
      const types2 = /* @__PURE__ */ new Map();
      for (const variable5 of draft2?.[direction] ?? [])
        if (variable5 !== null && variable5.Id !== null && variable5.Id !== "")
          types2.set(variable5.Id, variable5.Type);
      return types2;
    };
    const a = collect2(before), b = collect2(after);
    for (const id10 of /* @__PURE__ */ new Set([...a.keys(), ...b.keys()]))
      if (a.has(id10) !== b.has(id10) || a.get(id10) !== b.get(id10))
        changed3.add(id10);
  }
  return changed3;
}
function referencesChanged(value, changed3) {
  if (value.valueKind === "Array")
    return [...value.enumerateArray()].some((item3) => referencesChanged(item3, changed3));
  if (value.valueKind !== "Object")
    return false;
  const id10 = value.tryGetProperty("id");
  return id10?.valueKind === "String" && changed3.has(id10.getString()) || [...value.enumerateObject()].some((property2) => referencesChanged(property2.value, changed3));
}
function bindingSettings2(settings3, inputs, outputs, changed3) {
  const selected = /* @__PURE__ */ new Map();
  for (const key2 of ["Inputs", "Outputs"]) {
    const value = settings3.tryGetProperty(key2);
    if (!value)
      continue;
    if (key2 === "Inputs" ? inputs : outputs)
      selected.set(key2, new NativeJsonElement(value.getRawText()));
    else if (value.valueKind === "Array" && changed3.size > 0)
      selected.set(key2, new NativeJsonElement(serializeNativeJson([...value.enumerateArray()].filter((item3) => referencesChanged(item3, changed3)), { kind: "array", element: { kind: "json-element" } }, "default")));
  }
  return serializeCompleteNativeAkAgentNodeValue(selected, "default");
}
function* values2(...args) {
  const iterator = validateCompleteNativeAkAgentComponentValues(...args);
  let step = iterator.next();
  while (!step.done) {
    let valid;
    try {
      valid = yield step.value;
    } catch (error2) {
      step = iterator.throw(error2);
      continue;
    }
    step = iterator.next(valid);
  }
  return step.value;
}
var nonempty10 = (value, key2) => {
  const item3 = value.tryGetProperty(key2);
  return item3?.valueKind === "String" && !isBuilderWhitespace(item3.getString());
};
var objectRequired = () => {
  throw new NativeJsonValueError("InvalidOperationException", "The node must be of type 'JsonObject'.");
};
function* validateCompleteNativeAkAgentArtifact(value, copilot, baseline = null) {
  yield { kind: "CheckCancellation" };
  validateCompleteNativeAkAgentDefinition(value, copilot, baseline);
  const changed3 = changedVariables2(baseline?.Draft ?? null, value.Draft), variablesChanged = baseline !== null && changed3.size > 0;
  let compiled = false;
  for (const component3 of value.Components ?? []) {
    if (component3 === null)
      nativeAkAgentNullReference();
    if (component3.Type !== 2)
      continue;
    const original = baseline?.Components?.find((item3) => {
      if (item3 === null)
        nativeAkAgentNullReference();
      return item3.ID === component3.ID;
    });
    const settingsChanged = !original || !sameCompleteNativeAkAgentElements(original.Settings, component3.Settings);
    if (!settingsChanged && !variablesChanged || component3.Settings.valueKind !== "Object")
      continue;
    const propertyChanged = (...keys) => !original || keys.some((key2) => !sameCompleteNativeAkAgentProperty(original.Settings, component3.Settings, key2));
    const reject2 = (message, issues) => ({ code: "agent_component_settings_invalid", message, componentId: String(component3.ID), ...issues ? { issues } : {} });
    if (copilot && propertyChanged("resType", "messageToDisplay")) {
      const response2 = component3.Settings.tryGetProperty("resType");
      if (propertyChanged("resType") && (!response2 || response2.valueKind !== "String" || !["1", "2", "3"].includes(response2.getString())) || response2?.valueKind === "String" && response2.getString() === "3" && !nonempty10(component3.Settings, "messageToDisplay"))
        return reject2("Copilot Tool responses require resType 1, 2 or 3; mode 3 requires messageToDisplay.");
    }
    const document = yield { kind: "ReadSchema", relativePath: `schemas/akagent/components/subtype-${component3.SubType}.schema.json` };
    if (document === null)
      return { code: "agent_component_schema_unavailable", message: `Settings schema for Tool SubType ${component3.SubType} is unavailable.`, subType: component3.SubType };
    if (!compiled) {
      const valueDocument = yield { kind: "ReadSchema", relativePath: "schemas/akagent/components/variable-value.schema.json" };
      if (valueDocument === null)
        return { code: "agent_component_schema_unavailable", message: "The shared Tool input/output Value schema is unavailable." };
      yield { kind: "CompileVariableValueSchema", document: valueDocument };
      compiled = true;
    }
    const inputs = value.Draft?.InputVariables ?? [], outputs = value.Draft?.OutputVariables ?? [];
    const bindingIssues = yield* values2(bindingSettings2(component3.Settings, propertyChanged("Inputs"), propertyChanged("Outputs"), changed3), inputs, outputs, (direction, id10) => component3.SubType === 3 && direction === "Inputs" && ["Filters", "Fields", "Sorts"].includes(id10), [4, 5].includes(component3.SubType));
    const name = component3.SubType === 11 ? component3.Settings.tryGetProperty("generateFileName") : void 0;
    if (name && (propertyChanged("generateFileName") || variablesChanged && referencesChanged(name, changed3))) {
      const variable5 = /* @__PURE__ */ new Map([["Id", new NativeJsonElement('"generateFileName"')], ["Type", new NativeJsonElement('"text"')], ["FillType", new NativeJsonElement('"2"')], ["Value", name]]);
      bindingIssues.push(...yield* values2(serializeCompleteNativeAkAgentNodeValue(/* @__PURE__ */ new Map([["Inputs", [variable5]]]), "default"), inputs, outputs, () => false));
    }
    const templates = component3.SubType === 11 ? component3.Settings.tryGetProperty("templateFiles") : void 0;
    if (templates && (propertyChanged("templateFiles") || variablesChanged && referencesChanged(templates, changed3)) && templates.valueKind === "Array") {
      for (const template of templates.enumerateArray()) {
        const fields2 = template.tryGetProperty("fields");
        if (fields2)
          bindingIssues.push(...yield* values2(bindingSettings2(serializeCompleteNativeAkAgentNodeValue(/* @__PURE__ */ new Map([["Inputs", fields2]]), "default"), propertyChanged("templateFiles"), false, changed3), inputs, outputs, () => false));
      }
    }
    if (bindingIssues.length > 0)
      return reject2(bindingIssues[0], bindingIssues);
    const schema3 = new NativeJsonElement(document.content);
    if (schema3.valueKind === "Null")
      throw new NativeAkAgentArtifactSchemaError(`Component schema '${document.relativePath}' must be a JSON object.`);
    if (schema3.valueKind !== "Object")
      objectRequired();
    const configurations = nativeNodeObject(schema3).get("configurations");
    if (configurations === void 0 || configurations === null || configurations instanceof NativeJsonElement && configurations.valueKind === "Null")
      throw new NativeAkAgentArtifactSchemaError(`Component schema '${document.relativePath}' must define configurations.`);
    if (!(configurations instanceof Map) && !(configurations instanceof NativeJsonElement && configurations.valueKind === "Object"))
      objectRequired();
    const settingsNode = new NativeJsonElement(serializeNativeJson(component3.Settings, { kind: "json-element" }, "context"));
    const contract3 = /* @__PURE__ */ new Map([["valueType", new NativeJsonElement('"object"')], ["properties", cloneNativeJsonNode(configurations)]]);
    const previous = original ? new NativeJsonElement(original.Settings.getRawText()) : null;
    const schemaIssues = validateCompleteNativeAkAgentSettingsContract(settingsNode, contract3, "Settings", previous, original !== void 0);
    if (schemaIssues.length > 0)
      return reject2(`Tool component SubType ${component3.SubType} settings do not match its subtype schema.`, schemaIssues);
    const componentIssues = validateCompleteNativeAkAgentToolSettings(component3.SubType, component3.Settings, original?.Settings ?? null);
    if (componentIssues.length > 0)
      return reject2(`Tool component SubType ${component3.SubType} settings do not match its subtype contract.`, componentIssues);
  }
  return null;
}

// dist/core/domains/agent-copilot/component-sources.js
var nonempty11 = (value) => typeof value === "string" && !isBuilderWhitespace(value);
function invalid4(message) {
  throw new AkAgentInitializationError("agent_definition_invalid", message);
}
function agentVariableRows(settings3, draft2, property2, reader) {
  let variables6 = reader.first(settings3, property2);
  if (variables6 === void 0) {
    variables6 = reader.first(draft2(), property2);
    if (variables6 === void 0)
      invalid4(`Selected Agent Draft.${property2} must be an array.`);
  }
  const entries2 = reader.array(variables6);
  if (!entries2)
    invalid4(`Selected Agent Settings.${property2} must be an array.`);
  return entries2.map((variable5, index2) => {
    const failure = `Selected Agent Settings.${property2}[${index2}] must include non-empty string id and type values.`;
    if (!reader.isObject(variable5))
      invalid4(failure);
    const id10 = reader.string(reader.first(variable5, "id"));
    if (!nonempty11(id10))
      invalid4(failure);
    const type2 = reader.string(reader.first(variable5, "type"));
    if (!nonempty11(type2))
      invalid4(failure);
    return { id: id10, type: type2, description: reader.string(reader.first(variable5, "description")) };
  });
}
var elementReader = {
  isObject: (value) => value.valueKind === "Object",
  array: (value) => value.valueKind === "Array" ? [...value.enumerateArray()] : void 0,
  first(value, name) {
    if (value.valueKind !== "Object")
      return void 0;
    const target6 = ordinalIgnoreCaseKey(name);
    for (const property2 of value.enumerateObject())
      if (ordinalIgnoreCaseKey(property2.name) === target6)
        return property2.value;
    return void 0;
  },
  last: (value, name) => value.tryGetProperty(name),
  string: (value) => value?.valueKind === "String" ? value.getString() : null
};
function readCompleteNativeSelectedAkAgentVariables(source2, property2) {
  let document;
  try {
    let settings3 = source2.Settings;
    if (settings3.valueKind === "String") {
      document = new NativeJsonDocument(settings3.getString() ?? "{}");
      settings3 = document.rootElement;
    } else if (settings3.valueKind !== "Object")
      invalid4("Selected Agent Settings must be a JSON object or a JSON-encoded object string.");
    return agentVariableRows(settings3, () => new NativeJsonElement(serializeNativeAgentJson(source2.Draft, "AkAgentDraftDefinition", "default")), property2, elementReader);
  } catch (error2) {
    if (error2 instanceof NativeJsonParseError || error2 instanceof NativeJsonSerializerError && error2.exceptionType === "JsonException")
      invalid4("Selected Agent Settings contains invalid JSON.");
    throw error2;
  } finally {
    document?.dispose();
  }
}
var nativeBindings = {
  object: nativeNodeObject,
  nil: (value) => value == null || value instanceof NativeJsonElement && value.valueKind === "Null",
  string: (value) => value instanceof NativeJsonElement && value.valueKind === "String" ? value.getString() : null,
  text: (value) => writeNativeJsonNode(value).replace(/^"+|"+$/g, ""),
  clone: cloneNativeJsonNode,
  makeObject: (value) => value,
  makeString: (value) => new NativeJsonElement(serializeProviderJsonNode(value)),
  duplicateSource(id10) {
    throw new NativeJsonValueError("ArgumentException", `An item with the same key has already been added. Key: ${id10}`);
  }
};
function buildCompleteNativeRunAgentInputs(requested, variables6) {
  return buildSourceInputs(requested, variables6, nativeBindings);
}
function buildSourceInputs(requested, variables6, nodes2) {
  const byId = /* @__PURE__ */ new Map();
  for (const item3 of requested) {
    const entry = nodes2.object(item3), id10 = nodes2.string(entry?.get("Id"));
    if (!entry || !nonempty11(id10))
      invalid4("Run Agent Inputs must include an Id from the selected Agent.");
    if (byId.has(id10))
      invalid4(`Run Agent Inputs contains duplicate Id '${id10}'.`);
    byId.set(id10, entry);
  }
  const sourceIds = new Set(variables6.map((variable5) => variable5.id)), unknown2 = [...byId.keys()].filter((id10) => !sourceIds.has(id10));
  if (unknown2.length)
    invalid4(`Run Agent Inputs contains IDs not defined by the selected Agent: ${unknown2.join(", ")}.`);
  const optionalString3 = (value, name) => {
    const text36 = nodes2.string(value?.get(name));
    return nonempty11(text36) ? text36 : null;
  };
  return variables6.map((source2) => {
    const selected = byId.get(source2.id), name = optionalString3(selected, "Name") ?? optionalString3(selected, "Label") ?? source2.id;
    const description = optionalString3(selected, "Desc") ?? (nonempty11(source2.description) ? source2.description : source2.id);
    const fillType = optionalString3(selected, "FillType") ?? "1";
    const fields2 = [["Name", name], ["Label", name], ["Desc", description], ["Id", source2.id], ["Type", source2.type], ["FillType", fillType]];
    const input2 = new Map(fields2.map(([key2, value]) => [key2, nodes2.makeString(value)]));
    if (fillType === "2" && selected?.has("Value"))
      input2.set("Value", nodes2.clone(selected.get("Value")));
    return nodes2.makeObject(input2);
  });
}
function validateCompleteNativeAkAgentSourceVariables(selected, variables6, path) {
  return validateSourceBindings(selected, variables6, path, nativeBindings);
}
function validateSourceBindings(selected, variables6, path, nodes2) {
  const byId = /* @__PURE__ */ new Map();
  for (const source2 of variables6) {
    if (byId.has(source2.id))
      nodes2.duplicateSource(source2.id);
    byId.set(source2.id, source2);
  }
  const used = /* @__PURE__ */ new Set(), result2 = [];
  for (const selectedItem of selected) {
    const item3 = nodes2.object(nodes2.clone(selectedItem));
    if (!item3 || nodes2.nil(item3.get("Id")))
      invalid4(`${path} entries must include an Id from the selected source.`);
    const id10 = nodes2.text(item3.get("Id"));
    if (used.has(id10))
      invalid4(`${path} contains duplicate variable ID '${id10}'.`);
    used.add(id10);
    const source2 = byId.get(id10);
    if (!source2)
      invalid4(`${path} contains '${id10}', which is not defined by the selected source.`);
    const selectedType = nodes2.nil(item3.get("Type")) ? null : nodes2.text(item3.get("Type"));
    if (selectedType != null && selectedType !== source2.type)
      invalid4(`${path} variable '${id10}' has Type '${selectedType}', but its source Type is '${source2.type}'.`);
    for (const [key2, value] of [["Name", source2.id], ["Label", source2.id], ["Desc", nonempty11(source2.description) ? source2.description : source2.id]])
      if (nodes2.nil(item3.get(key2)))
        item3.set(key2, nodes2.makeString(value));
    item3.set("Type", nodes2.makeString(source2.type));
    if (nodes2.nil(item3.get("FillType")))
      item3.set("FillType", nodes2.makeString("1"));
    result2.push(nodes2.makeObject(item3));
  }
  return result2;
}
function requiredCompleteNativeAkAgentSourceId(data2, component3) {
  return requiredSourceId(data2, component3, nativeBindings);
}
function requiredSourceId(data2, component3, nodes2) {
  const value = data2.get("Value"), id10 = nodes2.nil(value) ? "" : nodes2.text(value);
  if (isBuilderWhitespace(id10))
    invalid4(`${component3} requires Settings.Data.Value from the selected source.`);
  return id10;
}
function validateCompleteNativeAkAgentSourceIdentity(data2, source2, component3) {
  validateSourceIdentity(data2, source2, component3, nativeBindings);
}
function validateSourceIdentity(data2, source2, component3, nodes2) {
  const appId = data2.get("AppID"), listSetId = data2.get("ListSetID");
  if (source2.appId != null && !nodes2.nil(appId) && nodes2.text(appId) !== String(source2.appId))
    invalid4(`${component3} Settings.Data.AppID does not match the selected source.`);
  if (source2.listSetId != null && !nodes2.nil(listSetId) && nodes2.text(listSetId) !== source2.listSetId)
    invalid4(`${component3} Settings.Data.ListSetID does not match the selected source.`);
}

// dist/core/native-current-culture-int32.js
var white = (code) => code === 32 || code >= 9 && code <= 13;
var digit3 = (code) => code >= 48 && code <= 57;
function tryParseNativeCurrentCultureInt32(value, culture) {
  if (value === null || value.length === 0)
    return null;
  let at6 = 0;
  while (white(value.charCodeAt(at6)))
    at6++;
  let negative = false;
  if (culture.hasInvariantNumberSigns) {
    if (value[at6] === "-" || value[at6] === "+")
      negative = value[at6++] === "-";
  } else if (culture.allowHyphenDuringParsing && value[at6] === "-") {
    negative = true;
    at6++;
  } else if (culture.positiveSign.length && value.startsWith(culture.positiveSign, at6)) {
    at6 += culture.positiveSign.length;
  } else if (culture.negativeSign.length && value.startsWith(culture.negativeSign, at6)) {
    negative = true;
    at6 += culture.negativeSign.length;
  }
  if (!digit3(value.charCodeAt(at6)))
    return null;
  const limit = negative ? 2147483648 : 2147483647;
  let result2 = 0;
  do {
    result2 = result2 * 10 + value.charCodeAt(at6++) - 48;
    if (result2 > limit)
      return null;
  } while (digit3(value.charCodeAt(at6)));
  while (white(value.charCodeAt(at6)))
    at6++;
  while (at6 < value.length)
    if (value.charCodeAt(at6++) !== 0)
      return null;
  return result2 === 0 ? 0 : negative ? -result2 : result2;
}

// dist/core/native-application-scope.js
var appIdContextKey = "appID";
var listSetIdContextKey = "listSetID";
var NativeApplicationScopeValidationError = class extends Error {
  name = "AIBuilderValidationException";
  exceptionType = "AIBuilderValidationException";
  code = "AI_INVALID_REQUEST";
  isTransient = false;
};
var NativeApplicationScopeArgumentNullError = class extends Error {
  paramName;
  name = "ArgumentNullException";
  exceptionType = "ArgumentNullException";
  constructor(paramName) {
    super(`Value cannot be null. (Parameter '${paramName}')`);
    this.paramName = paramName;
  }
};
var decodedString = (value) => materializeProviderJson(value);
function nonNegativeInvariantInt32(value) {
  let index2 = 0, result2 = 0;
  while (index2 < value.length && value.charCodeAt(index2) >= 48 && value.charCodeAt(index2) <= 57) {
    result2 = result2 * 10 + value.charCodeAt(index2++) - 48;
    if (result2 > 2147483647)
      return void 0;
  }
  if (index2 === 0)
    return void 0;
  while (index2 < value.length)
    if (value.charCodeAt(index2++) !== 0)
      return void 0;
  return result2;
}
function readNumberInt32(token) {
  if (token === "-0")
    return 0;
  if (!/^(0|[1-9][0-9]*)$/.test(token))
    return void 0;
  return nonNegativeInvariantInt32(token);
}
function readNonNegativeInt32(value) {
  if (value instanceof NativeJsonElement) {
    const kind3 = value.valueKind;
    if (kind3 === "Number")
      return readNumberInt32(value.getRawText());
    return kind3 === "String" ? nonNegativeInvariantInt32(value.getString() ?? "") : void 0;
  }
  if (typeof value === "string")
    return nonNegativeInvariantInt32(decodedString(value));
  return value !== null && typeof value === "object" && !Array.isArray(value) && "number" in value ? readNumberInt32(value.number) : void 0;
}
function readIdentifier(value) {
  let result2 = "";
  if (value instanceof NativeJsonElement) {
    const kind3 = value.valueKind;
    if (kind3 === "String")
      result2 = trimBuilderWhitespace(value.getString() ?? "");
    else if (kind3 === "Number")
      result2 = value.getRawText();
  } else if (typeof value === "string")
    result2 = trimBuilderWhitespace(decodedString(value));
  else if (value !== null && typeof value === "object" && !Array.isArray(value) && "number" in value)
    result2 = value.number;
  return isBuilderWhitespace(result2) ? void 0 : result2;
}
function canonicalOrLegacy(context3, canonical, legacy) {
  return context3.has(canonical) ? context3.get(canonical) : context3.get(legacy);
}
function getRequiredApplicationScope(runContext) {
  if (runContext == null)
    throw new NativeApplicationScopeArgumentNullError("runContext");
  const AppId = readNonNegativeInt32(canonicalOrLegacy(runContext, appIdContextKey, "appId"));
  if (AppId === void 0)
    throw new NativeApplicationScopeValidationError("Run Context.appID must be a non-negative integer.");
  const ListSetId = readIdentifier(canonicalOrLegacy(runContext, listSetIdContextKey, "listSetId"));
  if (ListSetId === void 0)
    throw new NativeApplicationScopeValidationError("Run Context.listSetID must be a non-empty string or integer.");
  return Object.freeze({ AppId, ListSetId, AppCategory: `${AppId}_${ListSetId}` });
}

// dist/core/domains/agent-copilot/native-selected-source.js
function invalid5(message) {
  throw new AkAgentInitializationError("agent_definition_invalid", message);
}
var text9 = (value) => new NativeJsonElement(serializeProviderJsonNode(value));
var array7 = (value) => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === "Array" ? [...value.enumerateArray()] : [];
function prepareCompleteNativeAkAgentSelectedSource(input2) {
  const settings3 = new Map([...input2].map(([key2, value]) => [key2, cloneNativeJsonNode(value)]));
  const data2 = nativeNodeObject(settings3.get("Data") ?? null);
  if (!data2)
    invalid5("Run Agent requires Settings.Data from the selected Agent.");
  settings3.set("Data", data2);
  return { settings: settings3, data: data2, id: requiredCompleteNativeAkAgentSourceId(data2, "Run Agent") };
}
function completeNativeAkAgentSelectedSourceBindings(prepared, source2, requested, runContext) {
  const { settings: settings3, data: data2, id: id10 } = prepared;
  if (source2 === null || source2.ID.toString() !== id10)
    invalid5(`Selected Agent '${id10}' was not found or is not accessible.`);
  let current;
  try {
    current = getRequiredApplicationScope(runContext);
  } catch (error2) {
    if (error2 instanceof NativeApplicationScopeValidationError)
      current = null;
    else
      throw error2;
  }
  const appId = source2.AppId ?? requested.appId ?? current?.AppId, listSetId = source2.ListSetId ?? requested.listSetId ?? current?.ListSetId;
  if (appId != null)
    data2.set("AppID", new NativeJsonElement(String(appId)));
  if (listSetId != null)
    data2.set("ListSetID", text9(listSetId));
  validateCompleteNativeAkAgentSourceIdentity(data2, { appId: source2.AppId, listSetId: source2.ListSetId }, "Run Agent");
  let inputs = readCompleteNativeSelectedAkAgentVariables(source2, "InputVariables");
  const outputs = readCompleteNativeSelectedAkAgentVariables(source2, "OutputVariables"), requestedInputs = array7(settings3.get("Inputs"));
  if (!inputs.length) {
    inputs = [{ id: "usermessage", type: "text", description: "User message" }];
    if (!requestedInputs.length)
      requestedInputs.push(/* @__PURE__ */ new Map([["Id", text9("usermessage")], ["Name", text9("User message")]]));
  }
  settings3.set("Inputs", buildCompleteNativeRunAgentInputs(requestedInputs, inputs));
  settings3.set("Outputs", validateCompleteNativeAkAgentSourceVariables(array7(settings3.get("Outputs")), outputs, "Run Agent Outputs"));
  return settings3;
}

// dist/core/domains/agent-copilot/list-source-bindings.js
function invalid6(message) {
  throw new AkAgentInitializationError("agent_component_source_binding_invalid", message);
}
var nativeNodes3 = {
  clone: cloneNativeJsonNode,
  object: (value) => nativeNodeObject(value ?? null),
  array: (value) => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === "Array" ? [...value.enumerateArray()] : void 0,
  objectValue: (value) => value,
  arrayValue: (value) => value,
  fromProvider: (value) => value === null ? null : new NativeJsonElement(serializeProviderJsonNode(value)),
  nil: (value) => value == null || value instanceof NativeJsonElement && value.valueKind === "Null",
  string: (value) => value instanceof NativeJsonElement && value.valueKind === "String" ? value.getString() : void 0,
  text: (value) => nativeJsonNodeToString(value) ?? void 0,
  boolean: (value) => value instanceof NativeJsonElement && (value.valueKind === "True" || value.valueKind === "False"),
  validateFilters: validateCompleteNativeAkAgentQueryItemsFilters
};
var AkAgentListNullReferenceError = class extends Error {
  exceptionType = "NullReferenceException";
  constructor() {
    super("Object reference not set to an instance of an object.");
  }
};
function fieldsByName(metadata2) {
  if (metadata2.Fields == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'source')");
  const fields2 = /* @__PURE__ */ new Map();
  for (const field3 of metadata2.Fields) {
    if (field3 == null)
      throw new AkAgentListNullReferenceError();
    if (field3.FieldName == null)
      throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
    if (fields2.has(field3.FieldName))
      throw new NativeJsonValueError("ArgumentException", `An item with the same key has already been added. Key: ${field3.FieldName}`);
    fields2.set(field3.FieldName, field3);
  }
  return fields2;
}
function initializeCompleteNativeAkAgentListBindings(input2, metadata2, subType) {
  return initializeListBindings(input2, metadata2, subType, nativeNodes3);
}
function initializeListBindings(input2, metadata2, subType, nodes2) {
  const settings3 = new Map([...input2].map(([key2, value]) => [key2, nodes2.clone(value)])), fields2 = fieldsByName(metadata2);
  const inputs = nodes2.array(settings3.get("Inputs"));
  if (!inputs)
    invalid6("Settings.Inputs must be an array.");
  settings3.set("Inputs", nodes2.arrayValue(inputs));
  const optional4 = (node2, key2) => {
    const value = nodes2.string(node2.get(key2));
    return value !== void 0 && !isBuilderWhitespace(value) ? value : void 0;
  };
  const defaultObjects = () => completeAkAgentDefaultInputs(3).map((value) => nodes2.object(nodes2.fromProvider(value)));
  if (subType === 3) {
    const defaults2 = defaultObjects(), selected = /* @__PURE__ */ new Map();
    for (const item3 of inputs) {
      const node2 = nodes2.object(item3), id10 = node2 ? optional4(node2, "Id") : void 0;
      if (!node2 || id10 === void 0 || !defaults2.some((entry) => nodes2.string(entry.get("Id")) === id10) || selected.has(id10))
        invalid6("Query Items Inputs must use unique fixed IDs: Filters, Fields, Sorts, PageNumber, PageSize.");
      selected.set(id10, node2);
    }
    for (const entry of defaults2)
      for (const [key2, value] of selected.get(nodes2.string(entry.get("Id"))) ?? [])
        entry.set(key2, nodes2.clone(value));
    settings3.set("Inputs", nodes2.arrayValue(defaults2.map((entry) => nodes2.objectValue(entry))));
    for (const entry of defaults2) {
      if (nodes2.text(entry.get("FillType")) !== "2")
        continue;
      const id10 = nodes2.string(entry.get("Id"));
      if (!["Filters", "Fields", "Sorts"].includes(id10))
        continue;
      const values3 = nodes2.array(entry.get("Value"));
      if (!values3)
        invalid6(`Settings.Inputs.${id10}.Value must be an editor array.`);
      if (id10 === "Filters") {
        nodes2.validateFilters(values3, new Set(fields2.keys()));
        continue;
      }
      entry.set("Value", nodes2.arrayValue(values3));
      if (id10 === "Sorts" && values3.length > 2)
        invalid6("Query Items supports at most two Sorts: primary, then secondary.");
      const used = /* @__PURE__ */ new Set();
      for (let index2 = 0; index2 < values3.length; index2++) {
        const value = nodes2.object(values3[index2]);
        if (!value)
          invalid6(`Settings.Inputs.${id10}.Value entries must be objects.`);
        values3[index2] = nodes2.objectValue(value);
        const name = optional4(value, id10 === "Fields" ? "Id" : "SortName");
        if (name === void 0)
          invalid6(`Settings.Inputs.${id10} entries must identify a FieldName.`);
        const field3 = fields2.get(name);
        if (!field3)
          invalid6(`'${name}' is not a FieldName in the selected list.`);
        if (used.has(name))
          invalid6(`Settings.Inputs.${id10} contains duplicate field '${name}'.`);
        used.add(name);
        if (id10 === "Fields") {
          value.set("Name", nodes2.fromProvider(field3.DisplayName));
          if (nodes2.nil(value.get("Label")))
            value.set("Label", nodes2.fromProvider(field3.DisplayName));
          if (optional4(value, "Label") === void 0)
            invalid6("Query Items field Label must be a non-empty string.");
        } else {
          if (nodes2.nil(value.get("SortByDesc")))
            value.set("SortByDesc", nodes2.fromProvider(false));
          if (!nodes2.boolean(value.get("SortByDesc")))
            invalid6("SortByDesc must be a boolean.");
        }
      }
    }
    return settings3;
  }
  const ids = /* @__PURE__ */ new Set();
  for (let index2 = 0; index2 < inputs.length; index2++) {
    const node2 = nodes2.object(inputs[index2]);
    if (!node2)
      invalid6("List tool Inputs entries must be objects.");
    inputs[index2] = nodes2.objectValue(node2);
    const id10 = optional4(node2, "Id");
    if (id10 === void 0)
      invalid6("List tool Inputs entries must include an Id.");
    if (ids.has(id10))
      invalid6(`List tool Inputs contains duplicate Id '${id10}'.`);
    ids.add(id10);
    if ((subType === 5 || subType === 6) && id10 === "ListDataID") {
      if (nodes2.nil(node2.get("Name")))
        node2.set("Name", nodes2.fromProvider("Record ID"));
      if (nodes2.nil(node2.get("Label")))
        node2.set("Label", nodes2.fromProvider("Record ID"));
      node2.set("Type", nodes2.fromProvider("input"));
    } else {
      const field3 = fields2.get(id10);
      if (subType === 6 || !field3)
        invalid6(`'${id10}' is not a writable FieldName in the selected list.`);
      if (field3.ReadOnly)
        invalid6(`Selected field '${id10}' is read-only.`);
      const type2 = node2.get("Type");
      if (!nodes2.nil(type2) && akAgentListFieldValueType(nodes2.text(type2) ?? "") !== akAgentListFieldValueType(field3.Type))
        invalid6(`Settings.Inputs field '${id10}' Type does not match the selected list field.`);
      if (nodes2.nil(type2))
        node2.set("Type", nodes2.fromProvider(field3.Type));
      for (const key2 of ["Name", "Label", "Desc"])
        if (nodes2.nil(node2.get(key2)))
          node2.set(key2, nodes2.fromProvider(field3.DisplayName));
    }
    if (nodes2.nil(node2.get("FillType")))
      node2.set("FillType", nodes2.fromProvider("1"));
  }
  if (subType === 5 || subType === 6) {
    if (!ids.has("ListDataID"))
      inputs.unshift(nodes2.fromProvider(/* @__PURE__ */ new Map([["Id", "ListDataID"], ["Name", "Record ID"], ["Label", "Record ID"], ["Type", "input"], ["FillType", "1"]])));
    else if (nodes2.text(nodes2.object(inputs[0])?.get("Id")) !== "ListDataID")
      invalid6("ListDataID must be the first input.");
  }
  if (subType === 5 && inputs.length < 2)
    invalid6("Edit Item requires at least one selected field in addition to ListDataID.");
  return settings3;
}

// dist/core/domains/workflow/formula-submit.js
function evaluateWorkflowFormulaSubmission(expressionJson, validator2, frames, state) {
  const normalized2 = normalizeTypedWorkflowFormula(expressionJson, frames);
  if (!normalized2.accepted)
    return normalized2;
  const issues = validator2.validate(normalized2.definition, frames, state);
  return issues.length ? { accepted: false, issues } : normalized2;
}

// dist/core/native-uri-syntax.js
var NativeUriSyntaxFlags = {
  None: 0,
  MustHaveAuthority: 1,
  OptionalAuthority: 2,
  MayHaveUserInfo: 4,
  MayHavePort: 8,
  MayHavePath: 16,
  MayHaveQuery: 32,
  MayHaveFragment: 64,
  AllowEmptyHost: 128,
  AllowUncHost: 256,
  AllowDnsHost: 512,
  AllowIPv4Host: 1024,
  AllowIPv6Host: 2048,
  AllowAnInternetHost: 3584,
  AllowAnyOtherHost: 4096,
  FileLikeUri: 8192,
  MailToLikeUri: 16384,
  V1UnknownUri: 65536,
  SimpleUserSyntax: 131072,
  BuiltInSyntax: 262144,
  ParserSchemeOnly: 524288,
  AllowDOSPath: 1048576,
  PathIsRooted: 2097152,
  ConvertPathSlashes: 4194304,
  CompressPath: 8388608,
  CanonicalizeAsFilePath: 16777216,
  UnEscapeDotsAndSlashes: 33554432,
  AllowIdn: 67108864,
  AllowIriParsing: 268435456
};
var F = NativeUriSyntaxFlags;
var parts = F.MayHaveUserInfo | F.MayHavePort | F.MayHavePath | F.MayHaveQuery | F.MayHaveFragment;
var internet = F.AllowUncHost | F.AllowAnInternetHost;
var iri = F.AllowIdn | F.AllowIriParsing;
var compressed = F.ConvertPathSlashes | F.CompressPath | F.CanonicalizeAsFilePath;
var http = F.MustHaveAuthority | parts | internet | F.PathIsRooted | compressed | iri;
var ftp = http & ~F.MayHaveQuery;
var file = F.MustHaveAuthority | F.AllowEmptyHost | internet | F.MayHavePath | F.MayHaveFragment | F.MayHaveQuery | F.FileLikeUri | F.PathIsRooted | F.AllowDOSPath | compressed | F.UnEscapeDotsAndSlashes | iri;
var gopher = F.MustHaveAuthority | parts & ~F.MayHaveQuery | internet | F.PathIsRooted | iri;
var news = F.MayHavePath | F.MayHaveFragment | F.AllowIriParsing;
var ldap = F.MustHaveAuthority | parts | F.AllowEmptyHost | internet | F.PathIsRooted | iri;
var mailto = parts | F.AllowEmptyHost | internet | F.MailToLikeUri | iri;
var netPipe = F.MustHaveAuthority | F.MayHavePath | F.MayHaveQuery | F.MayHaveFragment | F.AllowAnInternetHost | F.PathIsRooted | compressed | F.UnEscapeDotsAndSlashes | iri;
var vsmacros = F.MustHaveAuthority | F.AllowEmptyHost | internet | F.MayHavePath | F.MayHaveFragment | F.FileLikeUri | F.AllowDOSPath | compressed | F.UnEscapeDotsAndSlashes | iri;
var unknown = F.V1UnknownUri | F.OptionalAuthority | parts | F.AllowEmptyHost | internet | F.PathIsRooted | F.AllowDOSPath | F.ConvertPathSlashes | F.CompressPath | iri;
var builtin = (scheme, defaultPort, flags) => Object.freeze({ scheme, defaultPort, flags: flags | F.SimpleUserSyntax | F.BuiltInSyntax });
var nativeUriBuiltinSyntax = Object.freeze({
  http: builtin("http", 80, http),
  https: builtin("https", 443, http),
  ws: builtin("ws", 80, http),
  wss: builtin("wss", 443, http),
  ftp: builtin("ftp", 21, ftp),
  file: builtin("file", -1, file),
  unixFile: builtin("file", -1, file & ~F.ConvertPathSlashes),
  gopher: builtin("gopher", 70, gopher),
  nntp: builtin("nntp", 119, gopher),
  news: builtin("news", -1, news),
  uuid: builtin("uuid", -1, news),
  mailto: builtin("mailto", 25, mailto),
  telnet: builtin("telnet", 23, gopher),
  ldap: builtin("ldap", 389, ldap),
  netTcp: builtin("net.tcp", 808, netPipe | F.MayHavePort),
  netPipe: builtin("net.pipe", -1, netPipe),
  vsmacros: builtin("vsmacros", -1, vsmacros)
});
var permanent = new Map(Object.values(nativeUriBuiltinSyntax).filter((value) => value !== nativeUriBuiltinSyntax.unixFile).map((value) => [value.scheme, value]));

// dist/core/permission-json.js
var hostServicesNamespace = "Akmii.AIBuilder.Engine.HostServices.";
var context = "Akmii.AIBuilder.Engine.Context.";
var plans = "Akmii.AIBuilder.Engine.DesignPlans.";
var tools = "Akmii.AIBuilder.Engine.Tools.BuiltIn.App.";
var string9 = { kind: "string" };
var boolean3 = { kind: "boolean" };
var int324 = { kind: "int32" };
var nullableBoolean = { kind: "boolean", nullable: true };
function enumeration(name, values3, nullable = false) {
  return { kind: "enum", name: hostServicesNamespace + name, values: values3, nullable };
}
function array8(element14) {
  return { kind: "array", element: element14 };
}
function member4(name, type2, required3 = false, extra = {}) {
  return { name, type: type2, required: required3, ...extra };
}
function object19(name, members2, disallow = false, tag) {
  return { kind: "object", name, members: members2, ...disallow ? { disallow: true } : {}, ...tag === void 0 ? {} : { tag } };
}
var component2 = enumeration("ComponentPermissionKind", ["ApprovalForm", "DataList", "DocumentLibrary", "DataReport", "FormReport", "Dashboard", "View", "CopilotDeployment", "Application"]);
var principalKind = enumeration("PrincipalKind", ["User", "Organization", "Group", "Everyone"]);
var role = enumeration("PermissionRole", ["Read", "Write", "Manage"]);
var audienceMode = enumeration("PermissionAudienceMode", ["Unrestricted", "Selected"]);
var exportMode = enumeration("ReportExportMode", ["Disabled", "AllViewers", "Selected"]);
var accessMode = enumeration("DeploymentAccessMode", ["Application", "Custom"]);
var application3 = object19(hostServicesNamespace + "ApplicationRef", [member4("AppID", int324, true), member4("ListSetID", string9, true)]);
var target3 = object19(hostServicesNamespace + "ComponentPermissionTarget", [member4("Component", component2, true), member4("AppID", int324, true), member4("ListSetID", string9, true), member4("ID", string9, true), member4("ParentListID", string9)]);
var principal2 = object19(hostServicesNamespace + "PermissionPrincipal", [member4("Kind", principalKind, true), member4("ID", string9), member4("Ref", string9, false, { ignore: "null" }), member4("GroupScope", enumeration("GroupScopeKind", ["Application", "Global"], true)), member4("GroupApplication", application3), member4("Name", string9)]);
var grant = object19(hostServicesNamespace + "PermissionGrant", [member4("Role", role, true), member4("Principal", principal2, true)]);
var audience = object19(hostServicesNamespace + "PermissionAudience", [member4("Mode", audienceMode, true), member4("Members", array8(principal2), true)]);
var reportExport = object19(hostServicesNamespace + "ReportExportPermission", [member4("Mode", exportMode, true), member4("Members", array8(principal2), true)]);
var listRoles = object19(hostServicesNamespace + "ListRolePermissionConfiguration", [member4("BreakInherit", boolean3, true), member4("DirectGrants", array8(grant))], true, "ListRoles");
var reportRoles = object19(hostServicesNamespace + "ReportRolePermissionConfiguration", [member4("BreakInherit", boolean3, true), member4("DirectGrants", array8(grant), true), member4("Export", reportExport, true)], true, "ReportRoles");
var layoutRoles = object19(hostServicesNamespace + "LayoutRolePermissionConfiguration", [member4("IsRestricted", boolean3, true), member4("DirectGrants", array8(grant), true)], true, "LayoutRoles");
var workflowActions = object19(hostServicesNamespace + "WorkflowActionPermissionConfiguration", [member4("Submit", audience, true), member4("ViewApplication", audience, true)], true, "WorkflowActions");
var deploymentAccess = object19(hostServicesNamespace + "DeploymentAccessPermissionConfiguration", [member4("Mode", accessMode, true), member4("Read", array8(principal2), true)], true, "DeploymentAccess");
var applicationRoles = object19(hostServicesNamespace + "ApplicationRolePermissionConfiguration", [member4("DirectGrants", array8(grant), true)], true, "ApplicationRoles");
var configuration = { kind: "object", name: hostServicesNamespace + "PermissionConfiguration", members: [], disallow: true, discriminator: { name: "Type", types: { ListRoles: listRoles, ReportRoles: reportRoles, LayoutRoles: layoutRoles, WorkflowActions: workflowActions, DeploymentAccess: deploymentAccess, ApplicationRoles: applicationRoles } } };
var operationError = { kind: "object", name: hostServicesNamespace + "OperationError", members: [member4("Code", string9), member4("Message", string9)], constructorParameters: true };
var workflowChanges = [member4("Submit", audience), member4("ViewApplication", audience)];
var groupRefs = member4("GroupRefs", array8(string9), false, { ignore: "always" });
var dataIdentity = object19(context + "DataListPermissionIdentity", [member4("ID", string9, true, { jsonName: "ID" }), member4("Name", string9, true, { jsonName: "Name" }), member4("Type", int324, true, { jsonName: "Type" }), member4("CurrentApplicationGroup", boolean3, false, { jsonName: "currentApplicationGroup", ignore: "default" })], true);
var dataRole = (name, initialArray = false) => member4(name, array8(dataIdentity), false, { jsonName: name, ...initialArray ? { defaultValue: [] } : {} });
var appIdentity = object19(context + "AppPermissionIdentity", [member4("ID", string9, false, { jsonName: "ID", defaultValue: "" }), member4("Name", string9, false, { jsonName: "Name", ignore: "null" }), member4("Type", int324, false, { jsonName: "Type" })]);
var appRole = (name) => member4(name, array8(appIdentity), false, { jsonName: name, ignore: "null" });
var nativePermissionJsonTypes = {
  ApplicationRef: application3,
  ComponentPermissionTarget: target3,
  PermissionPrincipal: principal2,
  PermissionGrant: grant,
  PermissionAudience: audience,
  ReportExportPermission: reportExport,
  PermissionConfiguration: configuration,
  ListRolePermissionConfiguration: listRoles,
  ReportRolePermissionConfiguration: reportRoles,
  LayoutRolePermissionConfiguration: layoutRoles,
  WorkflowActionPermissionConfiguration: workflowActions,
  DeploymentAccessPermissionConfiguration: deploymentAccess,
  ApplicationRolePermissionConfiguration: applicationRoles,
  GetComponentPermissionsRequest: object19(hostServicesNamespace + "GetComponentPermissionsRequest", [member4("Target", target3, true)]),
  ComponentPermissionSnapshot: object19(hostServicesNamespace + "ComponentPermissionSnapshot", [member4("Target", target3, true), member4("Configuration", configuration, true), member4("InheritedFrom", application3), member4("InheritedGrants", array8(grant), true)]),
  ApplyComponentPermissionsRequest: object19(hostServicesNamespace + "ApplyComponentPermissionsRequest", [member4("Target", target3, true), member4("Configuration", configuration, true)]),
  OperationError: operationError,
  ApplyComponentPermissionsResult: { kind: "object", name: hostServicesNamespace + "ApplyComponentPermissionsResult", members: [member4("Status", enumeration("PermissionApplyStatus", ["Applied", "Rejected", "Failed", "Unknown"])), member4("Error", operationError)], constructorParameters: true },
  ComponentPermissionToolTarget: object19(tools + "ComponentPermissionToolTarget", [member4("Component", component2, true), member4("ID", string9), member4("WorkflowKey", string9), member4("ParentListID", string9)], true),
  ComponentPermissionChanges: object19(tools + "ComponentPermissionChanges", [member4("BreakInherit", nullableBoolean), member4("DirectGrants", array8(grant)), member4("IsRestricted", nullableBoolean), member4("Export", reportExport), ...workflowChanges, member4("Mode", enumeration("DeploymentAccessMode", ["Application", "Custom"], true)), member4("Read", array8(principal2))], true),
  ResourcePermissionChanges: object19(plans + "ResourcePermissionChanges", [member4("BreakInherit", nullableBoolean), member4("IsRestricted", nullableBoolean), member4("DirectGrants", array8(grant)), member4("Export", reportExport), groupRefs]),
  WorkflowPermissionChanges: object19(plans + "WorkflowPermissionChanges", [...workflowChanges, groupRefs]),
  DataListPermissionIdentity: dataIdentity,
  DataListPermissionsDefinition: object19(context + "DataListPermissionsDefinition", ["Manage", "Read", "Write"].map((name) => dataRole(name, true)), true),
  DataListPermissionChanges: object19(plans + "DataListPermissionChanges", ["Manage", "Read", "Write"].map((name) => dataRole(name))),
  AppPermissionIdentity: appIdentity,
  AppPermissionsDefinition: object19(context + "AppPermissionsDefinition", [member4("AppID", int324, false, { jsonName: "AppID" }), member4("ListID", string9, false, { jsonName: "ListID", defaultValue: "" }), ...["Manage", "Write", "Read"].map(appRole)]),
  AppPermissionDefinition: object19(hostServicesNamespace + "AppPermissionDefinition", [member4("Perm", int324), member4("PermType", int324), member4("PermObjID", { kind: "int64", longString: true })]),
  CopilotDeploymentOptions: object19(hostServicesNamespace + "CopilotDeploymentOptions", [member4("Category", string9, true, { jsonName: "Category" }), member4("IsItemPerm", boolean3, false, { jsonName: "IsItemPerm" }), appRole("Read")]),
  DeployCopilotRequest: object19(hostServicesNamespace + "DeployCopilotRequest", [member4("SourceAgentID", string9, true), member4("TargetApplication", application3, true), member4("Status", enumeration("CopilotDeploymentStatus", ["Enabled", "Disabled"]), true), member4("Access", deploymentAccess, true)]),
  GetCopilotDeploymentsRequest: object19(hostServicesNamespace + "GetCopilotDeploymentsRequest", [member4("SourceAgentID", string9), member4("TargetApplication", application3)]),
  CopilotDeploymentInfo: object19(hostServicesNamespace + "CopilotDeploymentInfo", [member4("ID", string9, true), member4("SourceAgentID", string9, true), member4("SourceApplication", application3, true), member4("TargetApplication", application3, true), member4("Name", string9, true), member4("Status", enumeration("CopilotDeploymentStatus", ["Enabled", "Disabled"]), true), member4("IconUrl", string9), member4("Description", string9)]),
  DeployCopilotResult: { kind: "object", name: hostServicesNamespace + "DeployCopilotResult", constructorParameters: true, members: [member4("Status", enumeration("CopilotDeployStatus", ["Deployed", "Rejected", "Failed", "Unknown"])), member4("DeploymentID", string9), member4("Error", operationError)] }
};
function deserializePermissionJson(text36, type2, options = "default") {
  return deserializeNativeJson(text36, nativePermissionJsonTypes[type2], options);
}
function serializePermissionJson(value, type2, options = "default") {
  return serializeNativeJson(value, nativePermissionJsonTypes[type2], options);
}

// dist/core/domains/app/settings-input.js
var APP_SETTINGS_INPUT_REQUIREMENTS = ["settings-batch/shared-changes.schema.json", ...["app-info", "styles", "layout", "menus", "appearance"].map((p) => p + "/schema.json")].map((p) => "schemas/app/" + p);
var APPROVED_APP_SETTINGS_INPUT_REQUIREMENTS = Object.freeze(APP_SETTINGS_INPUT_REQUIREMENTS.filter((path) => path !== "schemas/app/menus/schema.json"));

// dist/core/domains/app/groups.js
var PORTAL_ALL_USERS_GROUP = deepFreeze({ ID: "999999", Code: "portal_all_users", Name: "All Users" });

// dist/core/domains/app/group-consumer.js
var APP_GROUP_PREPARATION_RESOURCE_PATHS = deepFreeze([...APP_SETTINGS_INPUT_REQUIREMENTS, "schemas/app/user-groups/schema.json"]);

// dist/core/domains/workflow/expression-catalog.js
var record32 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var WORKFLOW_EXPRESSION_RESOURCES = [
  ["schemas/workflow/expression/schema.json", "Schema"],
  ["schemas/workflow/expression/email.schema.json", "Schema"],
  ["samples/workflow/expression/index.json", "Sample"],
  ["samples/workflow/expression/default.json", "Sample"],
  ["samples/workflow/expression/email-rich-text.json", "Sample"]
];
var CURRENT_TASK_EXPRESSION_LABELS = deepFreeze({
  AssigneeID: "Current Task Context:Assignee",
  DueDate: "Current Task Context:Due Date",
  TaskID: "Current Task Context:ID",
  Name: "Current Task Context:Name",
  TaskURL: "Current Task Context:URL"
});
function supports(value, property2, expected) {
  return !Array.isArray(value[property2]) || expected !== void 0 && value[property2].includes(expected);
}
function compact(value, property2) {
  if (Array.isArray(value))
    return value.map((item3) => compact(item3, property2));
  if (!record32(value))
    return value;
  if (Object.hasOwn(value, "$rootRef"))
    return "{{rootReference}}";
  if (Object.keys(value).length === 1 && Object.hasOwn(value, "$ref"))
    return "{{" + (["id", "defid", "categoryId"].includes(property2) ? property2 : "value") + "}}";
  return Object.fromEntries(Object.entries(value).filter(([name]) => !["$ref", "properties", "scope", "nodeTypes"].includes(name)).map(([name, child2]) => [name, compact(child2, name)]));
}
function collect(container, parent, scope, owner, destination) {
  if (!supports(container, "nodeTypes", owner))
    return;
  for (const [name, value] of Object.entries(container)) {
    if (!record32(value) || !supports(value, "scope", scope) || !supports(value, "nodeTypes", owner))
      continue;
    const path = parent ? parent + "." + name : name;
    if (Object.hasOwn(value, "label") && (Object.hasOwn(value, "type") || Object.hasOwn(value, "value"))) {
      const template = compact(value, ""), entry = { path, template };
      if (typeof template.type === "string" && ["application", "variable", "user", "org", "loc", "listitem", "task"].includes(template.type)) {
        const nested2 = structuredClone(template);
        delete nested2.label;
        entry.nestedReferenceTemplate = nested2;
      }
      if (typeof value.$ref === "string")
        entry.derivedPropertySchema = value.$ref.split("/").filter(Boolean).at(-1);
      destination.push(entry);
      if (record32(value.properties))
        collect(value.properties, path, scope, owner, destination);
    } else
      collect(value, path, scope, owner, destination);
  }
}
function buildWorkflowExpressionCatalog(resources3, scope = "workflow", ownerNodeType) {
  const fixed2 = requireFixedResources(resources3, [WORKFLOW_EXPRESSION_RESOURCES[0]]), schema3 = object(JSON.parse(fixed2.get(WORKFLOW_EXPRESSION_RESOURCES[0][0]).content), "expressionSchema");
  const definitions = object(schema3.$defs, "$defs"), reference = object(definitions.referenceSegment, "referenceSegment");
  const properties2 = object(reference.properties, "properties"), type2 = object(properties2.type, "type");
  requireValue(Array.isArray(type2.enum), "ExpressionCatalogInvalid", "referenceTypes");
  const templates = object(schema3.referenceTemplates, "referenceTemplates");
  const sources2 = [], userDerivedProperties = [], derivedPropertySchemas = {};
  collect(object(schema3.variableSources, "variableSources"), "", scope, ownerNodeType, sources2);
  const user = object(templates.UserSchema, "UserSchema");
  if (supports(user, "scope", scope))
    collect(object(user.properties, "properties"), "", scope, ownerNodeType, userDerivedProperties);
  for (const name of ["UserSchema", "OrganizationSchema", "LocationSchema", "MetadataSchema", "CostCenterSchema"]) {
    const derived2 = object(templates[name], name);
    if (!supports(derived2, "scope", scope))
      continue;
    const entries2 = [];
    collect(object(derived2.properties, "properties"), "", scope, ownerNodeType, entries2);
    derivedPropertySchemas[name] = entries2;
  }
  const rules2 = {
    array: "Return one non-empty array. Each item is exactly one segment.",
    text: { required: ["type", "value"], fixedType: "text" },
    reference: {
      allowedTypes: type2.enum,
      required: ["type", "label"],
      idParamTypes: ["variable", "user", "org", "loc", "costcenter", "usergroup", "position"],
      activityTypes: ["event", "loop", "datalist"],
      activityRequired: ["param.defid", "prop"],
      namedTaskRequired: ["param.defid", "prop"],
      currentTask: {
        ownerNodeTypes: ["MultiAssignmentTask", "CandidateTask"],
        required: ["type", "prop", "label"],
        omitted: ["param", "param.defid"],
        properties: CURRENT_TASK_EXPRESSION_LABELS,
        assigneeDerivedPropertySchema: "UserSchema"
      },
      metadataRequired: ["param.id", "param.categoryId"],
      nestedIdTypes: ["application", "variable", "user", "org", "loc", "listitem", "task"],
      listFieldDerivedSchemas: { "identity-picker": "UserSchema", "location-picker": "LocationSchema", metadata: "MetadataSchema", "organization-picker": "OrganizationSchema", "cost-center-picker": "CostCenterSchema" }
    },
    placeholders: {
      rootReference: "Insert the selected source or property nestedReferenceTemplate. Nested references omit label and all catalog metadata; never emit the placeholder string.",
      other: "Replace every {{...}} value with exact Context or task data; never emit placeholders."
    }
  };
  return deepFreeze({ scope, rules: rules2, sources: sources2, userDerivedProperties, derivedPropertySchemas });
}

// dist/core/domains/workflow/expression-context.js
var record33 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var obj3 = (value) => record33(value) ? value : {};
var rows4 = (value) => Array.isArray(value) ? value.filter(record33) : [];
var alias = (value, primary, secondary) => Object.hasOwn(value, primary) ? value[primary] : value[secondary];
var fieldString = (value, primary, secondary) => {
  const result2 = alias(value, primary, secondary);
  return typeof result2 === "string" && trimBuilderWhitespace(result2) ? result2 : void 0;
};
var last3 = (frames, kind3) => {
  for (let i = frames.length - 1; i >= 0; i--)
    if (frames[i].kind === kind3)
      return obj3(frames[i].data);
  return {};
};
function normalizeWorkflowExpressionMode(value) {
  const mode = value === void 0 || value === null ? "" : trimBuilderWhitespace(value).toLowerCase();
  requireValue(["", "flow", "email"].includes(mode), "ExpressionModeInvalid", "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')");
  return mode === "email" ? "email" : "flow";
}
function resolveWorkflowExpressionScope(frames) {
  assertJson(frames);
  const nearest = [...frames].reverse().find((frame2) => frame2.kind !== "workflow.expression");
  if (nearest?.kind === "copilot")
    return "copilot";
  if (nearest?.kind === "datalist")
    return "list.notification";
  const workflow4 = last3(frames, "workflow"), type2 = alias(workflow4, "WorkflowType", "workflowType");
  return typeof type2 === "number" && Number.isInteger(type2) && type2 >= -2147483648 && type2 <= 2147483647 && type2 === 1 ? "list.workflow" : "workflow";
}
var entity = { "identity-picker": "user", "location-picker": "loc", metadata: "metadata", "organization-picker": "org", "cost-center-picker": "costcenter" };
var derived = {
  user: { OrganizationID: ["org", "Department"], Email: [null, "Email"], JobGrade: [null, "Job grade"], LineManager: ["user", "Line Manager"], LocationID: ["loc", "Location"], Name: [null, "Name"] },
  org: { Manager: ["user", "Manager"], Name: [null, "Name"], Parent: ["org", "The superior department"] },
  loc: { Addresses: [null, "Address"], LocationManger: ["user", "Location Management"], LocationNum: [null, "Location Number"], Location: [null, "Name"], PhoneNumber: [null, "Phone"] },
  metadata: { Code: [null, "Code"], Ext: [null, "Extension"], "": [null, "Id"], Name: [null, "Name"] },
  costcenter: { OrgID: [null, "Department"], Managers: [null, "Manager"], Name: [null, "Name"], Code: [null, "Number"], Status: [null, "Status"] }
};
function resolveField(reference, fields2) {
  if (typeof reference.type !== "string")
    return "Nested List field reference is missing its type.";
  if (reference.type === "listitem") {
    if (typeof reference.prop !== "string")
      return "Nested List field reference is missing its InternalName prop.";
    const field3 = fields2.find((field4) => field4.internalName === reference.prop);
    return field3 ? { type: Object.hasOwn(entity, field3.type) ? entity[field3.type] : null, label: "List field:" + field3.displayName, field: field3 } : `List field InternalName '${reference.prop}' is not available in the inherited Data List Context.`;
  }
  const param = obj3(reference.param), source2 = record33(param.id) ? resolveField(param.id, fields2) : void 0;
  if (typeof source2 === "string")
    return source2;
  if (!source2)
    return `List field derived reference '${reference.type}' is missing a valid nested param.id.`;
  if (source2.type !== reference.type)
    return source2.type === null ? `List field path '${source2.label}' is a terminal value and cannot be expanded.` : `List field path '${source2.label}' exposes '${source2.type}' properties, not '${reference.type}'.`;
  const prop = typeof reference.prop === "string" ? reference.prop : "", properties2 = Object.hasOwn(derived, reference.type) ? derived[reference.type] : void 0;
  const property2 = properties2 && Object.hasOwn(properties2, prop) ? properties2[prop] : void 0;
  if (!property2)
    return `Property '${prop}' is not available for List field derived type '${reference.type}'.`;
  if (reference.type === "metadata" && (!source2.field.categoryId || !trimBuilderWhitespace(source2.field.categoryId) || param.categoryId !== source2.field.categoryId))
    return `Metadata List field '${source2.field.internalName}' must use its Context Rules.categoryId '${source2.field.categoryId ?? ""}'.`;
  return { type: property2[0], label: source2.label + ":" + property2[1], field: source2.field };
}
var nested = (value) => record33(obj3(value.param).id) ? obj3(value.param).id : void 0;
var hasList = (value) => value.type === "listitem" || !!nested(value) && hasList(nested(value));
function enumerateWorkflowEmailReferences(value) {
  const result2 = [];
  const visit = (value2) => {
    if (Array.isArray(value2)) {
      value2.forEach(visit);
      return;
    }
    if (!record33(value2))
      return;
    if (["reference", "constant"].includes(String(value2.type)) && record33(value2.value))
      result2.push(value2.value);
    else if (value2.type === "link" && record33(value2.href))
      result2.push(value2.href);
    Object.values(value2).forEach(visit);
  };
  visit(value);
  return result2;
}
function validateWorkflowExpressionReferences(segments, mode, resources3, frames) {
  assertJson(segments);
  assertJson(frames);
  const scope = resolveWorkflowExpressionScope(frames), owner = last3(frames, "workflow.node.expression-owner");
  const catalog = buildWorkflowExpressionCatalog(resources3, scope, typeof owner.Type === "string" ? owner.Type : void 0);
  const templates = [...catalog.sources, ...catalog.userDerivedProperties, ...Object.values(catalog.derivedPropertySchemas).flat()].map((entry) => entry.template);
  const allowedTypes = new Set(templates.filter((value) => Object.hasOwn(value, "type")).map((value) => value.type));
  const fixed2 = new Set(catalog.sources.map((entry) => entry.template).filter((value) => typeof value.type === "string" && typeof value.label === "string" && !JSON.stringify(value).includes("{{")).map(workflowExpressionReferenceKey));
  const constants2 = new Set(catalog.sources.map((entry) => entry.template).filter((value) => typeof value.value === "string" && typeof value.label === "string" && !JSON.stringify(value).includes("{{")).map((value) => value.value + "" + value.label));
  const basic = rows4(obj3(last3(frames, "workflow").Variables).basic);
  const variables6 = new Set(basic.map((value) => workflowExpressionReferenceKey({
    type: "variable",
    param: { id: value.id ?? null },
    label: typeof value.name === "string" && value.name.startsWith("Workflow Variables:") ? value.name : "Workflow Variables:" + (value.name ?? "")
  })));
  const users = new Set(basic.filter((value) => value.type === "user").map((value) => value.id));
  const fields2 = [], fieldKeys = /* @__PURE__ */ new Set();
  for (const frame2 of frames.filter((frame3) => frame3.kind === "datalist"))
    for (const field3 of rows4(alias(obj3(frame2.data), "fields", "Fields"))) {
      const internalName = fieldString(field3, "InternalName", "internalName"), displayName = fieldString(field3, "DisplayName", "displayName"), type2 = fieldString(field3, "Type", "type");
      if (!internalName || !displayName)
        continue;
      fieldKeys.add(workflowExpressionReferenceKey({ type: "listitem", prop: internalName, label: "List field:" + displayName }));
      if (type2) {
        const category4 = alias(obj3(alias(field3, "Rules", "rules")), "categoryId", "CategoryId");
        fields2.push({ internalName, displayName, type: type2, ...typeof category4 === "string" ? { categoryId: category4 } : {} });
      }
    }
  const issues = [], issue3 = (code, message) => issues.push({ code, path: "$", message });
  const checkUsers = (value) => {
    const id10 = nested(value);
    if (!id10)
      return;
    if (id10.type === "variable") {
      const variableId = obj3(id10.param).id;
      if (typeof variableId !== "string" || !users.has(variableId))
        issue3("REFERENCE_NOT_AVAILABLE", `Nested user Workflow Variable '${typeof variableId === "string" ? variableId : ""}' is not available as a user-type variable in the inherited Workflow Context.`);
    }
    checkUsers(id10);
  };
  const checkTask = (value, isNested) => {
    if (value.type === "task" && typeof obj3(value.param).defid !== "string") {
      if (!["MultiAssignmentTask", "CandidateTask"].includes(String(owner.Type)))
        issue3("CURRENT_TASK_CONTEXT_NOT_AVAILABLE", "Current Task Context is available only for expressions owned by a MultiAssignmentTask or CandidateTask node.");
      else if (record33(value.param))
        issue3("CURRENT_TASK_CONTEXT_PARAM_NOT_ALLOWED", "Current Task Context must omit param and defid; use type 'task' with one supported prop.");
      else {
        const prop = typeof value.prop === "string" ? value.prop : "", expected = Object.hasOwn(CURRENT_TASK_EXPRESSION_LABELS, prop) ? CURRENT_TASK_EXPRESSION_LABELS[prop] : void 0;
        if (!expected)
          issue3("CURRENT_TASK_CONTEXT_PROPERTY_NOT_AVAILABLE", `Current Task Context property '${prop}' is not supported. Allowed properties are AssigneeID, DueDate, TaskID, Name, and TaskURL.`);
        else if (isNested && prop !== "AssigneeID")
          issue3("CURRENT_TASK_CONTEXT_NESTED_PROPERTY_NOT_AVAILABLE", "Only Current Task Context AssigneeID is a User reference that may be nested under another expression property.");
        else if (!isNested && value.label !== expected)
          issue3("CURRENT_TASK_CONTEXT_LABEL_INVALID", `Current Task Context property '${prop}' must use label '${expected}'.`);
      }
    }
    const id10 = nested(value);
    if (id10)
      checkTask(id10, true);
  };
  const references2 = mode === "email" ? enumerateWorkflowEmailReferences(segments) : rows4(segments);
  for (const segment of references2) {
    if (!Object.hasOwn(segment, "type")) {
      if (Object.hasOwn(segment, "value") && Object.hasOwn(segment, "label") && !constants2.has(segment.value + "" + segment.label))
        issue3("REFERENCE_NOT_AVAILABLE", `Expression constant '${segment.label ?? ""}' is not available for scope '${scope}'.`);
      continue;
    }
    if (segment.type === null || segment.type === "text")
      continue;
    checkUsers(segment);
    if (hasList(segment)) {
      const resolved = resolveField(segment, fields2);
      if (typeof resolved === "string")
        issue3("LIST_FIELD_REFERENCE_INVALID", resolved);
      else if (segment.label !== resolved.label)
        issue3("LIST_FIELD_REFERENCE_INVALID", `List field reference label must be '${resolved.label}', but was '${typeof segment.label === "string" ? segment.label : ""}'.`);
    }
    checkTask(segment, false);
    const key2 = workflowExpressionReferenceKey(segment);
    const available = allowedTypes.has(segment.type) && (segment.type === "variable" ? variables6.has(key2) : ["application", "instance", "list"].includes(String(segment.type)) ? fixed2.has(key2) : segment.type === "listitem" ? fieldKeys.has(key2) : true);
    if (!available)
      issue3("REFERENCE_NOT_AVAILABLE", `Expression reference '${segment.label ?? ""}' does not match the current Workflow Variables or a fixed Expression Context element.`);
  }
  return issues;
}

// dist/core/domains/workflow/expression-rich-text.js
var obj4 = (value) => object(value, "richText");
var string10 = (value) => {
  requireValue(value === null || typeof value === "string", "ExpressionStringRequired", "richText");
  return value ?? "";
};
var array9 = (value) => {
  requireValue(Array.isArray(value), "ExpressionArrayRequired", "richText");
  return value;
};
function decodeReferenceOutput(value) {
  return value.replace(/&(quot|amp|lt|gt);|&#([0-9]+);/g, (entity2, name, number) => {
    if (number !== void 0)
      return String.fromCodePoint(Number(number));
    return { quot: '"', amp: "&", lt: "<", gt: ">" }[name] ?? entity2;
  });
}
function color(value) {
  if (!value.startsWith("#"))
    return value;
  const parts2 = [value.slice(1, 3), value.slice(3, 5), value.slice(5, 7)];
  requireValue(parts2.every((part2) => part2.length === 2 && /^[a-f0-9]{2}$/i.test(part2)), "ExpressionColorInvalid", "color");
  return "rgb(" + parts2.map((part2) => parseInt(part2, 16)).join(", ") + ")";
}
function markStart(mark) {
  switch (mark.type) {
    case "bold":
      return "<strong>";
    case "italic":
      return "<em>";
    case "underline":
      return "<u>";
    case "strike":
      return "<s>";
    case "inlineCode":
      return '<code class="akrt-inline-code">';
    case "textColor":
      return '<span style="color: ' + workflowExpressionHtmlEncode(color(string10(mark.color))) + ';">';
    case "highlight":
      return '<mark data-color="' + workflowExpressionHtmlEncode(string10(mark.color)) + '" style="background-color: ' + workflowExpressionHtmlEncode(color(string10(mark.color))) + '; color: inherit;">';
    case "link": {
      const target6 = mark.href !== null && typeof mark.href === "object" && !Array.isArray(mark.href) ? decodeReferenceOutput(serializeWorkflowExpressionReference(mark.href)) : string10(mark.href);
      return '<a target="_blank" rel="noopener noreferrer" href="' + workflowExpressionHtmlEncode(target6) + '">';
    }
    default:
      return "";
  }
}
function markEnd(mark) {
  const tags = { bold: "strong", italic: "em", underline: "u", strike: "s", inlineCode: "code", textColor: "span", highlight: "mark", link: "a" };
  return typeof mark.type === "string" && Object.hasOwn(tags, mark.type) ? "</" + tags[mark.type] + ">" : "";
}
function inlines(children3) {
  return children3.map((value) => {
    const child2 = obj4(value);
    if (child2.type === "lineBreak")
      return "<br>";
    const marks = Object.hasOwn(child2, "marks") ? array9(child2.marks).map(obj4) : [];
    const starts = marks.map(markStart).join(""), ends = [...marks].reverse().map(markEnd).join("");
    requireValue(["text", "reference", "constant"].includes(string10(child2.type)), "ExpressionInlineInvalid", "children");
    return starts + (child2.type === "text" ? workflowExpressionHtmlEncode(string10(child2.value)) : serializeWorkflowExpressionReference(child2.value)) + ends;
  }).join("");
}
function paragraph2(value) {
  let style = Object.hasOwn(value, "align") ? "text-align: " + string10(value.align) + ";" : "";
  if (Object.hasOwn(value, "indent")) {
    requireValue(typeof value.indent === "number" && Number.isInteger(value.indent) && value.indent >= -2147483648 && value.indent <= 2147483647, "ExpressionIndentInvalid", "indent");
    if (value.indent > 0)
      style += (style ? " " : "") + "text-indent: " + Math.imul(value.indent, 32) + "px;";
  }
  return "<p" + (style ? ' style="' + style + '"' : "") + ">" + inlines(array9(value.children)) + "</p>";
}
function table(value) {
  const columns = array9(value.columns).map(obj4);
  let html = '<table style="width: 100%; border-collapse: collapse; margin: 8px 0px;"><colgroup>';
  for (const column of columns)
    html += '<col style="' + (Object.hasOwn(column, "width") ? "width: " + workflowExpressionHtmlEncode(string10(column.width)) + ";" : "min-width: 25px;") + '">';
  html += "</colgroup><tbody>";
  for (const rowValue of array9(value.rows)) {
    const row = obj4(rowValue), cells = array9(row.cells).map(obj4);
    requireValue(cells.length === columns.length, "ExpressionTableColumnsInvalid", "Every email table row must have exactly one cell per column.");
    if (Object.hasOwn(row, "header"))
      requireValue(typeof row.header === "boolean", "ExpressionHeaderInvalid", "header");
    const header = row.header === true, tag = header ? "th" : "td";
    html += "<tr>";
    for (const [index2, cell] of cells.entries()) {
      const column = columns[index2], width = Object.hasOwn(column, "width") ? string10(column.width) : void 0;
      html += "<" + tag + ' colspan="1" rowspan="1"' + (width?.endsWith("px") ? ' colwidth="' + width.slice(0, -2) + '"' : "") + ' style="border: 1px solid rgb(221, 221, 221); padding: 8px; text-align: ' + (Object.hasOwn(cell, "align") ? string10(cell.align) : "left") + ";" + (header ? " background-color: rgb(245, 245, 245); font-weight: bold;" : "") + '">' + inlines(array9(cell.children)) + "</" + tag + ">";
    }
    html += "</tr>";
  }
  return html + "</tbody></table>";
}
function serializeWorkflowExpression(value, expressionMode) {
  assertJson(value);
  const mode = normalizeWorkflowExpressionMode(expressionMode);
  if (mode === "email" && value !== null && typeof value === "object" && !Array.isArray(value))
    return array9(value.content).map((value2) => {
      const block = obj4(value2);
      if (block.type === "paragraph")
        return paragraph2(block);
      if (block.type === "table")
        return table(block);
      requireValue(["orderedList", "unorderedList"].includes(string10(block.type)), "ExpressionBlockInvalid", "block");
      const tag = block.type === "orderedList" ? "ol" : "ul";
      return "<" + tag + ">" + array9(block.items).map((item3) => "<li>" + array9(obj4(item3).children).map((value3) => paragraph2(obj4(value3))).join("") + "</li>").join("") + "</" + tag + ">";
    }).join("");
  const html = array9(value).map((value2) => {
    const segment = obj4(value2);
    if (segment.type !== "text")
      return serializeWorkflowExpressionReference(segment);
    const text36 = workflowExpressionHtmlEncode(string10(segment.value));
    return mode === "email" ? text36.replace(/\r\n|\r|\n/g, "<br>") : text36;
  }).join("");
  return mode === "email" ? "<p>" + html + "</p>" : html;
}

// dist/core/domains/workflow/expression-validation.js
var record34 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function evaluateWorkflowExpressionMode(expressionMode, intent3) {
  assertJson(intent3);
  let mode;
  try {
    mode = normalizeWorkflowExpressionMode(expressionMode);
  } catch (error2) {
    if (!(error2 instanceof ProtocolError) || error2.code !== "ExpressionModeInvalid")
      throw error2;
    return { issues: [{ code: "EXPRESSION_MODE_INVALID", path: "$.expressionMode", message: "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')" }] };
  }
  let authoritative;
  if (record34(intent3) && typeof intent3.expressionMode === "string") {
    try {
      authoritative = normalizeWorkflowExpressionMode(intent3.expressionMode);
    } catch (error2) {
      if (!(error2 instanceof ProtocolError) || error2.code !== "ExpressionModeInvalid")
        throw error2;
      return { issues: [{ code: "EXPRESSION_INTENT_MODE_INVALID", path: "$.intent.expressionMode", message: "ExpressionMode must be empty, 'flow', or 'email'. (Parameter 'source')" }] };
    }
  }
  return authoritative !== void 0 && authoritative !== mode ? { issues: [{ code: "EXPRESSION_MODE_MISMATCH", path: "$.expressionMode", message: `Submitted expressionMode '${mode}' does not match the authoritative intent mode '${authoritative}'.` }] } : { mode, issues: [] };
}
function evaluateWorkflowExpressionMetadata(value) {
  assertJson(value);
  const issues = [];
  const visit = (value2, path, nested2, param) => {
    if (Array.isArray(value2)) {
      value2.forEach((value3, index2) => visit(value3, path + "[" + index2 + "]", false, false));
      return;
    }
    if (!record34(value2))
      return;
    if (nested2 && Object.hasOwn(value2, "label"))
      issues.push({
        code: "NESTED_REFERENCE_LABEL_NOT_ALLOWED",
        path: path + ".label",
        message: "Nested reference values under param.id must omit label. Keep label only on the outer expression segment and use the catalog nestedReferenceTemplate for the nested value."
      });
    for (const [name, child2] of Object.entries(value2)) {
      const childPath = path + "." + name;
      if (["derivedProperties", "derivedPropertySchema", "nestedReferenceTemplate", "segmentTemplate"].includes(name))
        issues.push({ code: "CATALOG_METADATA_NOT_ALLOWED", path: childPath, message: `'${name}' is Expression Catalog metadata and must not be submitted as part of an expression segment.` });
      visit(child2, childPath, param && name === "id" && record34(child2), name === "param" && record34(child2));
    }
  };
  visit(value, "$", false, false);
  return issues;
}
function evaluateWorkflowEmailTableStructure(document) {
  assertJson(document);
  const issues = [];
  requireValue(record34(document) && Array.isArray(document.content), "ExpressionStructureRequiresValidSchema", "document");
  for (const block of document.content) {
    requireValue(record34(block), "ExpressionStructureRequiresValidSchema", "content");
    if (block.type !== "table")
      continue;
    requireValue(Array.isArray(block.columns) && Array.isArray(block.rows), "ExpressionStructureRequiresValidSchema", "table");
    for (const [index2, row] of block.rows.entries()) {
      requireValue(record34(row) && Array.isArray(row.cells), "ExpressionStructureRequiresValidSchema", "rows");
      if (row.cells.length !== block.columns.length)
        issues.push({
          code: "EMAIL_TABLE_COLUMN_MISMATCH",
          path: `$.content.table.rows[${index2}].cells`,
          message: `Email table row ${index2} has ${row.cells.length} cells but the table defines ${block.columns.length} columns.`
        });
    }
  }
  return issues;
}

// dist/core/domains/workflow/expression-submit.js
var WorkflowExpressionSubmitValidator = class {
  resources;
  schemas;
  constructor(resources3) {
    const fixed2 = requireFixedResources(resources3, WORKFLOW_EXPRESSION_RESOURCES);
    this.resources = deepFreeze(structuredClone(resources3));
    this.schemas = {
      flow: compileNativeJsonSchema(JSON.parse(fixed2.get(WORKFLOW_EXPRESSION_RESOURCES[0][0]).content)),
      email: compileNativeJsonSchema(JSON.parse(fixed2.get(WORKFLOW_EXPRESSION_RESOURCES[1][0]).content))
    };
  }
  evaluate(segments, expressionMode, intent3, frames) {
    assertJson(segments);
    assertJson(frames);
    const selected = evaluateWorkflowExpressionMode(expressionMode, intent3);
    if (!("mode" in selected))
      return { accepted: false, issues: selected.issues };
    const mode = selected.mode;
    let issues = evaluateWorkflowExpressionMetadata(segments);
    if (!issues.length) {
      const result2 = this.schemas[mode].evaluateList(segments);
      if (!result2.valid)
        issues = [{
          code: "EXPRESSION_SCHEMA_INVALID",
          path: "$",
          message: result2.diagnostics.flatMap((detail) => Object.values(detail.errors)).join("; ")
        }];
    }
    if (!issues.length && mode === "email")
      issues = evaluateWorkflowEmailTableStructure(segments);
    if (!issues.length)
      issues = validateWorkflowExpressionReferences(segments, mode, this.resources, frames);
    return issues.length ? { accepted: false, issues } : { accepted: true, html: serializeWorkflowExpression(segments, mode) };
  }
};

// dist/core/domains/list/notification-sender.js
var record35 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function webProperty(value, name) {
  let result2;
  for (const key2 of Object.keys(value))
    if (key2.toLowerCase() === name.toLowerCase())
      result2 = value[key2];
  return result2;
}
function setting(value) {
  if (value === void 0 || value === null)
    return null;
  if (!record35(value))
    return void 0;
  const id10 = webProperty(value, "Id") ?? null, name = webProperty(value, "Name") ?? null;
  return (id10 === null || typeof id10 === "string") && (name === null || typeof name === "string") ? { id: id10, name } : void 0;
}
function matchesNotificationSender(value, sender) {
  return matchesMailSetting(value, sender, { id: sender });
}
function matchesMailSetting(value, sender, args) {
  if (!record35(value))
    return false;
  const response2 = value, success = webProperty(response2, "Success"), truncated = webProperty(response2, "Truncated");
  const item3 = setting(webProperty(response2, "Item")), rawItems = webProperty(response2, "Items");
  if (success !== void 0 && typeof success !== "boolean" || truncated != null && typeof truncated !== "boolean" || item3 === void 0 || rawItems != null && !Array.isArray(rawItems))
    return false;
  const items = Array.isArray(rawItems) ? rawItems.map(setting) : null;
  if (items?.some((item4) => item4 === void 0))
    return false;
  if (success !== true || truncated === true)
    return false;
  if (typeof args.id === "string")
    return item3 !== null && item3.id === sender && item3.name !== null && !isBuilderWhitespace(item3.name);
  if (!items || items.some((item4) => item4 === null))
    return false;
  const limit = args.limit;
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < -2147483648 || limit > 2147483647 || items.length >= limit && truncated !== false)
    return false;
  const matches6 = items.filter((item4) => !!item4 && item4.id === sender);
  const match = matches6.length === 1 ? matches6[0] : void 0;
  return !!match && match.name !== null && !isBuilderWhitespace(match.name) && items.filter((item4) => item4?.name === match.name).length === 1;
}

// dist/core/domains/app/custom-service.js
var CustomServiceValidationError = class extends Error {
};
var object20 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function validateCustomServiceVariables(config3) {
  for (const group2 of [config3.params, config3.connections, config3.outputs])
    if (new Set(group2.map((variable5) => ordinalIgnoreCaseKey(variable5.id))).size !== group2.length)
      throw new CustomServiceValidationError("Variable IDs must be unique ignoring case within each group.");
}
function findKey(value, name) {
  return Object.keys(value).find((key2) => ordinalIgnoreCaseKey(key2) === ordinalIgnoreCaseKey(name)) ?? name;
}
function findHostKey(value, name) {
  return Object.keys(value).reverse().find((key2) => ordinalIgnoreCaseKey(key2) === ordinalIgnoreCaseKey(name)) ?? name;
}
function variablesFromHost(value) {
  if (!object20(value))
    throw new CustomServiceValidationError("Missing service variable configuration.");
  const group2 = (name) => {
    const items = value[findHostKey(value, name)];
    if (items === void 0)
      return [];
    if (!Array.isArray(items))
      throw new CustomServiceValidationError("Invalid service variable configuration.");
    return items.map((item3) => {
      if (!object20(item3))
        throw new CustomServiceValidationError("Invalid service variable configuration.");
      const id10 = item3[findHostKey(item3, "id")], type2 = item3[findHostKey(item3, "type")], desc = item3[findHostKey(item3, "desc")];
      if (typeof id10 !== "string" || typeof type2 !== "string" || desc != null && typeof desc !== "string")
        throw new CustomServiceValidationError("Invalid service variable configuration.");
      return { id: id10, type: type2, ...typeof desc === "string" ? { desc } : {} };
    });
  };
  return { params: group2("params"), connections: group2("connections"), outputs: group2("outputs") };
}
function customServiceFromHost(value, category4) {
  return {
    ID: value.ID,
    Category: category4,
    Name: value.Name,
    ...value.Description !== void 0 ? { Description: value.Description } : {},
    ImplType: String(value.ImplType),
    DraftCode: value.DraftCode,
    DraftConfig: variablesFromHost(value.DraftConfig)
  };
}
function customServiceToHost(value, existing) {
  if (!value.ID || !/^[+-]?\d+$/.test(value.ID.trim()) || BigInt(value.ID) < -9223372036854775808n || BigInt(value.ID) > 9223372036854775807n)
    throw new CustomServiceValidationError("Invalid service Int64 ID.");
  if (!/^[+-]?\d+$/.test(value.ImplType.trim()) || BigInt(value.ImplType) < -2147483648n || BigInt(value.ImplType) > 2147483647n)
    throw new CustomServiceValidationError("Invalid service implementation type.");
  const root = object20(existing?.DraftConfig) ? structuredClone(existing.DraftConfig) : {};
  for (const name of ["params", "connections", "outputs"]) {
    const key2 = findKey(root, name), previous = root[key2];
    root[key2] = value.DraftConfig[name].map((variable5) => {
      const matches6 = Array.isArray(previous) ? previous.filter((item4) => object20(item4) && typeof item4[findKey(item4, "id")] === "string" && ordinalIgnoreCaseKey(item4[findKey(item4, "id")]) === ordinalIgnoreCaseKey(variable5.id)) : [];
      if (matches6.length > 1)
        throw new Error("Sequence contains more than one matching element");
      const item3 = matches6[0] && object20(matches6[0]) ? structuredClone(matches6[0]) : {};
      item3[findKey(item3, "id")] = variable5.id;
      item3[findKey(item3, "type")] = variable5.type;
      if (variable5.desc !== void 0)
        item3[findKey(item3, "desc")] = variable5.desc;
      return item3;
    });
  }
  return {
    ID: String(BigInt(value.ID)),
    Name: value.Name,
    ...value.Description !== void 0 ? { Description: value.Description } : {},
    ImplType: Number(value.ImplType),
    DraftCode: value.DraftCode,
    DraftConfig: root,
    Status: existing?.Status ?? 0,
    ...existing?.ExtData !== void 0 ? { ExtData: structuredClone(existing.ExtData) } : {}
  };
}
function prepareCompleteCustomServiceSave(artifact, context3) {
  if (contentDigest(artifact.content) !== artifact.contentHash || artifact.artifactType !== context3.executor.outputArtifactType || artifact.schemaVersion !== context3.executor.outputSchemaVersion)
    throw new CustomServiceValidationError("Prepared setting artifact identity or hash changed.");
  return prepareCustomServiceDefinitionSave(JSON.parse(artifact.content), context3);
}
function prepareCustomServiceDefinitionSave(value, context3) {
  compileJsonSchema(context3.resultSchema).validate(value);
  const service = structuredClone(value);
  if (!context3.baseline && service.ID === void 0 && context3.allocatedCreateId !== void 0)
    service.ID = context3.allocatedCreateId;
  const id10 = service.ID;
  if (context3.targetServiceIds.length > 1 || context3.targetServiceIds.length === 1 && context3.targetServiceIds[0] !== id10 || service.Category !== context3.applicationCategory || !id10 || !/^[+-]?\d+$/.test(id10.trim()) || BigInt(id10) <= 0 || BigInt(id10) > 9223372036854775807n)
    throw new CustomServiceValidationError("Custom service identity or application scope differs from the approved plan.");
  if (context3.baseline && context3.baseline.ID !== id10)
    throw new CustomServiceValidationError("Custom service baseline identity differs from the approved plan.");
  if (service.Description === void 0 && context3.baseline?.Description !== void 0)
    service.Description = context3.baseline.Description;
  validateCustomServiceVariables(service.DraftConfig);
  return deepFreeze(customServiceToHost(service, context3.baseline));
}

// dist/core/domains/app/custom-service-json.js
var variable4 = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.CustomServiceVariable", members: [
  { name: "Id", jsonName: "id", type: { kind: "string" }, required: true },
  { name: "Type", jsonName: "type", type: { kind: "string" }, required: true },
  { name: "Description", jsonName: "desc", type: { kind: "string" } }
] };
var config2 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.CustomServiceDraftConfig",
  members: ["Params", "Connections", "Outputs"].map((name) => ({ name, jsonName: name.toLowerCase(), type: { kind: "array", element: variable4 }, defaultValue: [] }))
};
var hostOptions = Object.freeze({ ...resolveNativeJsonSerializerPolicy("context"), propertyNameCaseInsensitive: true });

// dist/core/domains/app/portal-settings.js
var PORTAL_SETTINGS_RESOURCE_PATHS = ["schemas/app/service-portal/settings.schema.json", "schemas/app/appearance/schema.json"];
var PortalBasicConflictError = class extends Error {
};
var object21 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var same16 = (a, b) => a === b || a == null && b == null || Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => same16(v, b[i])) || object21(a) && object21(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((key2) => Object.hasOwn(b, key2) && same16(a[key2], b[key2]));
function portalSettingsChanges(next, before) {
  const result2 = {};
  for (const [key2, value] of Object.entries(next))
    if (!before || !Object.hasOwn(before, key2) || !same16(value, before[key2]))
      result2[key2] = object21(value) ? portalSettingsChanges(value, object21(before?.[key2]) ? before[key2] : void 0) : structuredClone(value);
  return result2;
}
function buildCompletePortalSettingsSchema(resources3, referenceRoot = "#") {
  const read2 = (path) => {
    const value = JSON.parse(requireFixedResource(resources3, path, "Schema").content);
    if (!object21(value))
      throw new Error("Required Service Portal settings schema must be an object: " + path);
    return value;
  };
  const settings3 = read2(PORTAL_SETTINGS_RESOURCE_PATHS[0]);
  if (referenceRoot !== "#")
    delete settings3.$schema;
  const appearance = read2(PORTAL_SETTINGS_RESOURCE_PATHS[1]);
  if (!object21(appearance.$defs))
    throw new Error("The shared appearance schema must define $defs.");
  const definitions = {};
  settings3.$defs = definitions;
  const resolve2 = (node2) => {
    if (object21(node2)) {
      const path = node2.$ref, prefix4 = "../appearance/schema.json#/$defs/";
      if (typeof path === "string" && (path.startsWith(prefix4) || path.startsWith("#/$defs/"))) {
        const key2 = path.slice(path.startsWith(prefix4) ? prefix4.length : "#/$defs/".length);
        node2.$ref = referenceRoot + "/$defs/" + key2;
        if (!Object.hasOwn(definitions, key2)) {
          const definition = appearance.$defs[key2];
          if (definition === void 0 || definition === null)
            throw new Error("Unknown shared appearance definition: " + key2);
          definitions[key2] = structuredClone(definition);
          resolve2(definitions[key2]);
        }
      }
      for (const child2 of Object.values(node2))
        resolve2(child2);
    } else if (Array.isArray(node2))
      for (const child2 of node2)
        resolve2(child2);
  };
  resolve2(settings3);
  return settings3;
}
function merge4(target6, patch) {
  for (const [key2, value] of Object.entries(patch)) {
    const previous = target6[key2];
    if (object21(value) && object21(previous))
      merge4(previous, value);
    else
      target6[key2] = structuredClone(value);
  }
}
function skipUnchangedArrays(schema3, input2, baseline, root) {
  const reference = schema3.$ref;
  if (typeof reference === "string" && reference.startsWith("#/$defs/")) {
    const definition = root.$defs[reference.slice("#/$defs/".length)];
    if (!object21(definition))
      throw new Error("The Portal settings array reference must resolve to an object.");
    delete schema3.$ref;
    Object.assign(schema3, structuredClone(definition));
  }
  for (const keyword of ["anyOf", "oneOf", "allOf"])
    if (Array.isArray(schema3[keyword])) {
      for (const alternative of schema3[keyword])
        if (object21(alternative))
          skipUnchangedArrays(alternative, input2, baseline, root);
    }
  if (object21(input2) && object21(schema3.properties))
    for (const [key2, value] of Object.entries(input2)) {
      const child2 = schema3.properties[key2];
      if (object21(child2))
        skipUnchangedArrays(child2, value, object21(baseline) ? baseline[key2] : void 0, root);
    }
  if (!Array.isArray(input2) || !Array.isArray(baseline) || schema3.type !== "array")
    return;
  const prefix4 = Array.isArray(schema3.prefixItems) ? schema3.prefixItems : [];
  schema3.prefixItems = prefix4;
  for (let index2 = 0; index2 < input2.length; index2++) {
    while (prefix4.length <= index2)
      prefix4.push(schema3.items === void 0 ? true : structuredClone(schema3.items));
    if (index2 >= baseline.length)
      continue;
    if (same16(input2[index2], baseline[index2]))
      prefix4[index2] = true;
    else {
      const item3 = input2[index2], old = baseline[index2];
      if (!object21(item3) || !object21(old))
        continue;
      input2[index2] = portalSettingsChanges(item3, old);
      const child2 = prefix4[index2];
      if (object21(child2))
        skipUnchangedArrays(child2, input2[index2], old, root);
    }
  }
}
function validateCompletePortalSettings(patch, resources3, existing) {
  const input2 = portalSettingsChanges(patch, existing);
  if (Object.keys(input2).length === 0)
    return { valid: true, issues: [] };
  const oldMenu = existing?.["navigator-menu"];
  if (object21(input2["navigator-menu"]) && !Object.hasOwn(input2["navigator-menu"], "position") && object21(oldMenu) && oldMenu.position === "onheader")
    input2["navigator-menu"].position = oldMenu.position;
  const menu = input2["navigator-menu"];
  if (object21(menu) && menu.position === "onheader" && object21(oldMenu) && oldMenu.position !== "onheader" && object21(oldMenu.border)) {
    const border = structuredClone(oldMenu.border);
    if (object21(menu.border))
      merge4(border, menu.border);
    menu.border = border;
  }
  const schema3 = buildCompletePortalSettingsSchema(resources3);
  skipUnchangedArrays(schema3, input2, existing, schema3);
  return compileJsonSchema(schema3).evaluate(input2);
}
function mergeCompletePortalSettings(existing, patch) {
  const result2 = structuredClone(existing);
  merge4(result2, patch);
  return result2;
}
function verifyPortalBasicPatch(approvedBaseline, latest, patch) {
  const verify = (before, current, desired, path) => {
    for (const [name, value] of Object.entries(desired)) {
      const original = before?.[name], actual = current?.[name];
      if (same16(actual, original) || same16(actual, value))
        continue;
      const field3 = path + "." + name;
      if (object21(value) && (object21(original) || original == null) && (object21(actual) || actual == null))
        verify(object21(original) ? original : void 0, object21(actual) ? actual : void 0, value, field3);
      else
        throw new PortalBasicConflictError(field3 + " changed after approval. Review the current value in a new plan.");
    }
  };
  verify(approvedBaseline, latest, patch, "Portal");
}
function preparePortalSettings(approved, latest, patch, resources3) {
  assertJson({ approved, latest, patch });
  requireValue(object21(approved.Settings) && object21(latest.Settings) && object21(patch), "PortalSettingsObjectRequired", "Settings");
  verifyPortalBasicPatch(approved, latest, { Settings: patch });
  const validation2 = validateCompletePortalSettings(patch, resources3, latest.Settings);
  if (!validation2.valid)
    throw new JsonSchemaValidationError(validation2.issues);
  return deepFreeze({ ...structuredClone(latest), Settings: mergeCompletePortalSettings(latest.Settings, patch) });
}

// dist/core/domains/permissions/workflow-changes.js
function validateWorkflowPermissionSnapshot(target6, snapshot) {
  if (!sameComponentPermissionTarget(snapshot.Target, target6) || snapshot.Configuration.Type !== "WorkflowActions")
    throw new PermissionDataError("The permission response does not match the approval Workflow target.");
  validatePermissionConfiguration(target6, snapshot.Configuration);
  return snapshot.Configuration;
}

// dist/core/domains/form/control-properties.js
var bareIcon = nativeRegex("^[\\p{L}\\p{Nd}-]+$");

// dist/core/domains/list/view-layout-update.js
function prepareViewLayoutUpdate(input2, resources3) {
  assertJson(input2);
  exact(input2, ["target", "baseline", "baselineEvidence", "context", "change"], [], "layoutUpdate");
  const { target: target6, baseline, context: context3, change } = input2;
  exact(target6, ["applicationId", "listId", "objectId", "listType"], [], "target");
  int64(target6.applicationId);
  int64(target6.listId);
  int64(target6.objectId);
  requireValue(baseline.LayoutID === target6.objectId && (baseline.ListID === void 0 || baseline.ListID === target6.listId), "ViewOwnerMismatch", "baseline");
  exact(input2.baselineEvidence, ["source", "complete", "contentHash"], [], "baselineEvidence");
  requireValue(["HostRead", "McpRead"].includes(input2.baselineEvidence.source) && input2.baselineEvidence.complete === true && input2.baselineEvidence.contentHash === contentDigest(canonicalJson(baseline)), "BaselineHashMismatch", "baselineEvidence");
  exact(context3, ["fields", "layouts", "viewIndex"], ["appCategory"], "context");
  requireValue(Array.isArray(context3.fields) && Array.isArray(context3.layouts) && Array.isArray(context3.viewIndex) && context3.layouts.filter((layout2) => layout2.LayoutID === target6.objectId).length === 1 && canonicalJson(context3.layouts.find((layout2) => layout2.LayoutID === target6.objectId)) === canonicalJson(baseline), "IncompleteLayoutContext", "context");
  const schemaPath = nativeLayoutResources(baseline.Type).schema;
  const schema3 = object(JSON.parse(requireFixedResource(resources3, schemaPath, "Schema").content), "layoutMetadata");
  requireValue(schema3.type === baseline.Type, "LayoutMetadataMismatch", schemaPath);
  let definition;
  if (change.kind === "Settings") {
    exact(change, ["kind", "settings"], ["title", "isDefault"], "change");
    if (Object.hasOwn(change, "title"))
      requireValue(typeof change.title === "string", "InvalidLayoutTitle", "title");
    if (Object.hasOwn(change, "isDefault"))
      requireValue(typeof change.isDefault === "boolean", "InvalidDefaultView", "isDefault");
    const result2 = configureLayout({
      operation: "update",
      settings: change.settings,
      ...change.title === void 0 ? {} : { title: change.title },
      ...change.isDefault === void 0 ? {} : { isDefault: change.isDefault }
    }, { ...context3, listType: target6.listType, existing: baseline, resources: resources3 });
    requireValue(result2.formulas.length === 0, "LayoutFormulaPending", "change.settings");
    definition = result2.definition;
  } else {
    requireValue(change.kind === "RowColors", "InvalidLayoutChange", "kind");
    exact(change, ["kind", "rowColors", "generatedIds"], [], "change");
    definition = configureRowColors(baseline, change.rowColors, context3.fields, target6.listType, context3.layouts, change.generatedIds);
  }
  for (const key2 of ["Read", "Ext2", "Ext3"])
    if (Object.hasOwn(baseline, key2) && !Object.hasOwn(definition, key2))
      definition[key2] = structuredClone(baseline[key2]);
  const paths2 = Object.keys(definition).filter((key2) => baseline[key2] === void 0 || canonicalJson(definition[key2]) !== canonicalJson(baseline[key2])).map((key2) => "/" + key2);
  const names3 = /* @__PURE__ */ new Set();
  if (change.kind === "RowColors")
    for (const row of change.rowColors)
      for (const condition of row.conditions)
        names3.add(condition.fieldName.trim());
  const add = (value) => {
    if (typeof value === "string")
      names3.add(value);
    else if (value && !Array.isArray(value) && typeof value === "object" && typeof value.FieldName === "string")
      names3.add(value.FieldName);
  };
  const view3 = object(definition.LayoutView, "LayoutView"), ext = object(definition.Ext1 ?? {}, "Ext1");
  for (const key2 of ["layout", "query", "OtherField"])
    if (Array.isArray(view3[key2]))
      for (const value of view3[key2])
        add(value);
  for (const key2 of ["sort", "Sort"])
    if (Array.isArray(view3[key2]))
      for (const value of view3[key2])
        add(object(value, key2).SortName);
  for (const key2 of ["ColorClass", "TitleField", "ImageField", "SummaryField", "TaskNameField", "StartDateField", "EndDateField", "GroupByField"])
    add(view3[key2]);
  if ([100, 102].includes(definition.Type))
    for (const value of Object.values(object(view3.Columns, "Columns")))
      add(value);
  for (const key2 of ["TitleField", "CoverField", "CategoryField"])
    add(ext[key2]);
  return candidate({
    objectKind: "View",
    operation: "Update",
    target: target6,
    baseline,
    definition,
    changedPaths: paths2,
    references: context3.fields.filter((field3) => names3.has(field3.FieldName) && /^[1-9][0-9]*$/.test(field3.FieldID)).map((field3) => ({ id: int64(field3.FieldID), kind: "Field", ownerId: target6.listId })),
    resources: resources3
  });
}

// dist/core/domains/list/native-filter-schema.js
var validators = /* @__PURE__ */ new WeakMap();
function compiledNativeFilterValidation(value) {
  return validators.get(value);
}
function compileNativeFilterOutputSchema(schemaText) {
  const compiler = compileNativeJsonSchemaRaw(schemaText, { assertFormats: false });
  const validateJson = (valueText) => {
    const document = new NativeJsonDocument(compiler.evaluateListJson(valueText));
    try {
      const valid = document.rootElement.getProperty("valid").valueKind;
      requireValue(valid === "True" || valid === "False", "InvalidSchemaEvaluation", "valid");
      if (valid === "False")
        throw new ProtocolError("FilterSchemaInvalid", "/filter");
    } finally {
      document.dispose();
    }
  };
  const validator2 = { validateJson };
  validators.set(validator2, validateJson);
  return validator2;
}

// dist/core/domains/list/native-filter-mutation.js
var fieldName3 = (field3) => "FieldName" in field3 ? field3.FieldName : field3.fieldName;
var fieldType = (field3) => "Type" in field3 ? field3.Type : field3.type;
var fieldRules = (field3) => "Rules" in field3 ? field3.Rules : field3.rules;
var NativeFilterClarificationError = class extends FilterSourceError {
  candidates;
  constructor(message, candidates2 = null) {
    super("NativeFilterClarification", "filter", message, "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterClarificationException");
    this.candidates = candidates2;
  }
  get Candidates() {
    return this.candidates;
  }
};
var names2 = ["Eq", "Leq", "Geq", "Gt", "Lt", "Neq", "IsNull", "IsNotNull", "StartsWith", "In", "Contains", "Me", "ContainsMe", "", "EndsWith", "", "Between", "NotIn", "NotContains"];
var semanticCodes = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [label, code]));
var codes2 = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [ordinalIgnoreCaseKey(label), code]));
for (let i = 0; i < names2.length; i++)
  if (names2[i]) {
    codes2.set(ordinalIgnoreCaseKey(names2[i]), String(i));
    codes2.set(String(i), String(i));
  }
function argument(message) {
  throw new FilterSourceError("NativeFilterArgument", "filter", message);
}
function clarification(message, candidates2) {
  throw new NativeFilterClarificationError(message, candidates2);
}
function notNull(value, parameter) {
  if (value === null)
    throw new NativeJsonValueError("ArgumentNullException", `Value cannot be null. (Parameter '${parameter}')`);
}
function detached(text36) {
  const document = new NativeJsonDocument(text36);
  try {
    return document.rootElement.clone();
  } finally {
    document.dispose();
  }
}
function serializeRight(value) {
  return detached(serializeNativeJson(value, { kind: typeof value === "string" ? "string" : "json-element", nullable: true }));
}
function nativeFilterOperator(name) {
  return codes2.get(ordinalIgnoreCaseKey(name)) ?? argument(`Unsupported filter operator '${name}'.`);
}
function operator(name, options) {
  const p = options.sourcePrimitives;
  if (p === void 0)
    return nativeFilterOperator(name);
  const semantic2 = p.TryGetOrdinalIgnoreCase(semanticCodes, name);
  if (semantic2.Found)
    return semantic2.Value;
  const index2 = names2.findIndex((value) => value.length > 0 && p.EqualsOrdinalIgnoreCase(value, name));
  if (index2 >= 0)
    return p.FormatInt32Invariant(index2);
  const parsed = p.TryParseInt32CurrentCulture(name);
  if (parsed.Success && parsed.Value >= 0 && parsed.Value < names2.length && names2[parsed.Value].length > 0 && name === p.FormatInt32Invariant(parsed.Value))
    return name;
  return argument(`Unsupported filter operator '${name ?? ""}'.`);
}
function finiteElement(value, options) {
  const parsed = options.sourcePrimitives?.TryGetDouble(value);
  return parsed === void 0 ? Number.isFinite(Number(value.getRawText())) : parsed.Success && Number.isFinite(parsed.Value);
}
function finiteString(value, options) {
  const parsed = options.sourcePrimitives?.TryParseDouble(value, "Float", "InvariantCulture");
  return parsed === void 0 ? nativeFilterFiniteNumber(value) : parsed.Success && Number.isFinite(parsed.Value);
}
function indexOf(list5, node2, options) {
  return options.sourcePrimitives?.IndexOfNode(list5, node2) ?? list5.indexOf(node2);
}
function remove(list5, node2, options) {
  if (options.sourcePrimitives !== void 0)
    options.sourcePrimitives.RemoveNode(list5, node2);
  else {
    const index2 = list5.indexOf(node2);
    if (index2 >= 0)
      list5.splice(index2, 1);
  }
}
var isGroup = (node2) => (node2.Conditions?.length ?? 0) > 0;
function* enumerate2(nodes2) {
  for (const node2 of nodes2) {
    if (node2 === null)
      argument("A filter node cannot be null.");
    yield { node: node2, list: nodes2, group: null };
    for (const child2 of node2.Conditions ?? []) {
      if (child2 === null)
        argument("A filter node cannot be null.");
      yield { node: child2, list: node2.Conditions, group: node2.Key };
    }
  }
}
function hasText(value) {
  return value !== null && !isBuilderWhitespace(value);
}
function normalizeFieldType(type2, environment, primitives) {
  if (type2 === null)
    throw new NativeFilterNullReferenceError();
  const lower = primitives !== void 0 ? primitives.LowerInvariant(type2) : type2.split("").map((character) => {
    const code = character.charCodeAt(0);
    if (code < 128)
      return code >= 65 && code <= 90 ? String.fromCharCode(code + 32) : character;
    requireValue(environment?.lowerInvariantCharacter, "DependencyIncomplete", "lowerInvariantCharacter");
    return environment.lowerInvariantCharacter({ value: character });
  }).join("");
  return lower === "user" || lower === "identity" ? "identity-picker" : lower;
}
function effectiveType(field3, environment, primitives) {
  if (fieldType(field3) !== "calculated-column")
    return normalizeFieldType(fieldType(field3), environment, primitives);
  if (fieldRules(field3).valueKind === "Object") {
    const result2 = fieldRules(field3).tryGetProperty("calculated_result");
    if (result2?.valueKind === "Object") {
      const value = result2.tryGetProperty("type");
      if (value?.valueKind === "String") {
        const name = value.getString();
        if (name !== null && name.length > 0 && name !== "calculated-column")
          return normalizeFieldType(name, environment, primitives);
      }
    }
  }
  return clarification(`Calculated field '${fieldName3(field3) ?? ""}' is missing Rules.calculated_result.type.`);
}
function fieldFor2(left, fields2) {
  let found = null;
  for (const field3 of fields2) {
    if (field3 === null)
      throw new NativeFilterNullReferenceError();
    if (fieldName3(field3) !== left)
      continue;
    if (found !== null)
      throw new NativeJsonValueError("InvalidOperationException", "Sequence contains more than one matching element");
    found = field3;
  }
  return found ?? clarification(`Field '${left ?? ""}' is not present in the bound data source.`);
}
function resolveNativeLookupFieldName(fields2, reference) {
  const matches6 = /* @__PURE__ */ new Set();
  for (const field3 of fields2) {
    if (field3 === null)
      throw new NativeFilterNullReferenceError();
    if (fieldName3(field3) === reference || "InternalName" in field3 && field3.InternalName === reference)
      matches6.add(fieldName3(field3));
  }
  return matches6.size === 1 ? [...matches6][0] ?? null : null;
}
function resolveLookup(reference, options) {
  if (reference === null || !options.resolveLookupFields || options.fields == null)
    return reference;
  return resolveNativeLookupFieldName(options.fields, reference) ?? clarification(`Field '${reference}' is missing or ambiguous in the bound data source.`);
}
function category3(field3, environment, primitives) {
  const type2 = fieldName3(field3) === "ListDataID" ? "input_number" : effectiveType(field3, environment, primitives);
  const special = ["mutiple-metadata", "lookup", "identity-picker", "cost-center-picker", "organization-picker", "location-picker", "tag", "checkbox", "file-upload", "icon-upload", "signer"];
  return special.includes(type2) ? "string" : filterStaticValueCategory(primitives?.LowerInvariant(type2) ?? type2) ?? clarification(`Static filter field type '${type2}' has no confirmed scalar mapping.`);
}
function allowedOperators(field3, type2) {
  if (fieldName3(field3) === "_Path")
    return [...filterFieldOperatorCapabilities(fieldName3(field3), type2, false, false)];
  const multiple = fieldRules(field3).valueKind === "Object" && fieldRules(field3).tryGetProperty("multiple")?.valueKind === "True", encrypted = fieldRules(field3).valueKind === "Object" && fieldRules(field3).tryGetProperty("encrypt")?.valueKind === "True";
  const result2 = filterFieldOperatorCapabilities(fieldName3(field3), type2, multiple, encrypted);
  return result2 ? [...result2] : clarification(`Field type '${fieldType(field3) ?? ""}' requires an explicit operator capability mapping.`);
}
function nativeFilterEffectiveType(field3, environment) {
  if (field3 === null)
    throw new NativeFilterNullReferenceError();
  return effectiveType(field3, environment);
}
function nativeFilterAllowedOperators(field3, type2) {
  if (field3 === null)
    throw new NativeFilterNullReferenceError();
  return allowedOperators(field3, type2);
}
function setValue2(node2, value, formulaRef, options) {
  if (["6", "7", "11", "12"].includes(node2.Op ?? "")) {
    if (value !== null || formulaRef !== null)
      argument("This operator does not accept a right operand.");
    return;
  }
  if (formulaRef !== null) {
    if (value !== null || options.formulas === null || options.formulas === void 0)
      argument("A formula requires a validated FormulaAgent reference, never inline tokens.");
    const expression = options.formulas.get(formulaRef);
    if (expression === void 0)
      argument("A formula requires a validated FormulaAgent reference, never inline tokens.");
    if (node2.Op === "16")
      argument("Between does not support formulas.");
    node2.Right = expression.clone();
    node2.ShowCus = false;
    return;
  }
  if (value === null)
    argument("A static value is required.");
  if (options.fields !== null && options.fields !== void 0) {
    const field3 = fieldFor2(node2.Left, options.fields), kind3 = category3(field3, options.dateEnvironment, options.sourcePrimitives);
    const check = (scalar4) => {
      if (kind3 === "number" && (scalar4.valueKind !== "Number" || !finiteElement(scalar4, options)) || kind3 === "boolean" && !["True", "False"].includes(scalar4.valueKind) || ["string", "datetime"].includes(kind3) && scalar4.valueKind !== "String")
        argument(`Static input for '${fieldName3(field3) ?? ""}' must be ${kind3}; supply a typed value before storage serialization.`);
    };
    if (["9", "17"].includes(node2.Op ?? "") && value.valueKind === "Array")
      for (const item3 of value.enumerateArray())
        check(item3);
    else if (node2.Op !== "16")
      check(value);
  }
  let persisted;
  if (["9", "17"].includes(node2.Op ?? "")) {
    if (value.valueKind !== "Array")
      argument("In/NotIn require an array.");
    persisted = value.getRawText();
  } else if (node2.Op === "16") {
    const start = value.valueKind === "Object" ? value.tryGetProperty("start") : void 0, end = start !== void 0 ? value.tryGetProperty("end") : void 0;
    if (start?.valueKind !== "String" || end?.valueKind !== "String")
      argument("Between requires static {start,end}.");
    persisted = start.getString() + "~" + end.getString();
  } else {
    if (["Array", "Object", "Null"].includes(value.valueKind))
      argument("A static scalar is required.");
    persisted = value.valueKind === "True" ? "true" : value.valueKind === "False" ? "false" : options.controlType === "data-list" && value.valueKind !== "String" ? value.getRawText() : value;
  }
  node2.Right = options.sourcePrimitives?.SerializeDefaultRight(persisted) ?? serializeRight(persisted);
  node2.ShowCus = true;
}
function update(node2, set2, options) {
  const allowed2 = ["fieldName", "operator", "value", "formulaRef", "pre"];
  if (anyNativeListSequence(set2.enumerateObject(), (property2) => !allowed2.includes(property2.name)))
    argument("set contains unsupported fields; use semantic fieldName/operator/value/formulaRef/pre.");
  const field3 = set2.tryGetProperty("fieldName");
  if (field3)
    node2.Left = resolveLookup(field3.getString(), options);
  const op = set2.tryGetProperty("operator");
  if (op)
    node2.Op = operator(op.getString() ?? "", options);
  const pre = set2.tryGetProperty("pre");
  if (pre)
    node2.Pre = pre.getString();
  const value = set2.tryGetProperty("value"), reference = set2.tryGetProperty("formulaRef");
  if (reference && (reference.valueKind !== "String" || !hasText(reference.getString())))
    argument("formulaRef must be a non-empty validated reference.");
  if (["6", "7", "11", "12"].includes(node2.Op ?? "")) {
    if (value || reference)
      argument("This operator does not accept a right operand.");
    node2.Right = null;
    node2.ShowCus = null;
  } else if (value || reference)
    setValue2(node2, value ?? null, reference?.getString() ?? null, options);
}
function matches5(node2, group2, index2, match, options) {
  return (match.Key !== null || match.Left !== null || match.Op !== null || match.Right.valueKind !== "Undefined" || match.GroupKey !== null || match.Pre !== null || match.Index !== null) && !(match.Key === null && (match.Left !== null || match.Op !== null || match.Right.valueKind !== "Undefined") && isGroup(node2)) && (match.Key === null || node2.Key === match.Key) && (match.Left === null || node2.Left === match.Left) && (match.Op === null || node2.Op === operator(match.Op, options)) && (match.GroupKey === null || group2 === match.GroupKey) && (match.Index === null || index2 === match.Index) && (match.Pre === null || node2.Pre === match.Pre) && (match.Right.valueKind === "Undefined" || (options.sourcePrimitives === void 0 ? nativeJsonNodeDeepEquals(serializeRight(node2.Right), serializeRight(match.Right)) : NativeJsonDomNode.deepEquals(options.sourcePrimitives.SerializeNullableElementToNode(node2.Right), options.sourcePrimitives.SerializeElementToNode(match.Right))));
}
function validateField(node2, field3, options) {
  const type2 = fieldName3(field3) === "ListDataID" ? "input_number" : effectiveType(field3, options.dateEnvironment, options.sourcePrimitives), hasRight = !["6", "7", "11", "12"].includes(node2.Op ?? ""), isText = filterScalarTextTypes.includes(type2), isReference = filterReferenceTypes.includes(type2);
  if (!allowedOperators(field3, type2).includes(node2.Op))
    argument(`Operator '${node2.Op ?? ""}' is incompatible with field '${fieldName3(field3) ?? ""}' of type '${fieldType(field3) ?? ""}'.`);
  if (hasRight && node2.ShowCus === true && (isText || isReference) && node2.Right !== null && node2.Right.valueKind !== "String")
    argument(`Field '${fieldName3(field3) ?? ""}' requires a string or ID operand.`);
  if (node2.ShowCus === true && ["9", "17"].includes(node2.Op ?? "")) {
    const values3 = new NativeJsonDocument(node2.Right.getString());
    try {
      for (const item3 of values3.rootElement.enumerateArray())
        if ((isText || isReference) && item3.valueKind !== "String" || filterNumericTypes.includes(type2) && (item3.valueKind !== "Number" || !finiteElement(item3, options)))
          argument(`Collection operands must match field type '${fieldType(field3) ?? ""}'.`);
    } finally {
      values3.dispose();
    }
  }
  if ((filterNumericTypes.includes(type2) || filterDateTypes.includes(type2) || ["boolean", "bool", "switch"].includes(type2)) && hasRight && node2.ShowCus === true && node2.Right !== null && !["9", "17", "16"].includes(node2.Op ?? "")) {
    const scalar4 = node2.Right.valueKind === "String" ? node2.Right.getString() : node2.Right.getRawText();
    if (filterNumericTypes.includes(type2) && !finiteString(scalar4, options) || ["boolean", "bool", "switch"].includes(type2) && !(options.sourcePrimitives?.TryParseBoolean(scalar4) ?? nativeFilterBoolean(scalar4)) || filterDateTypes.includes(type2) && !parseDate(scalar4, options))
      argument(`Invalid operand for field '${fieldName3(field3) ?? ""}' of type '${fieldType(field3) ?? ""}'.`);
  }
}
function parseDate(text36, options) {
  if (options.sourcePrimitives !== void 0) {
    const result2 = options.sourcePrimitives.TryParseDateTime(text36, "InvariantCulture", "None");
    return result2.Success ? { Kind: "Source", Value: result2.Value } : null;
  }
  requireValue(options.dateEnvironment?.context, "DependencyIncomplete", "nativeDateContext");
  const value = parseNativeInvariantDate(text36, options.dateEnvironment);
  return value === null ? null : { Kind: "Legacy", Value: value };
}
function greaterDate(left, right, options) {
  if (left.Kind === "Source" && right.Kind === "Source")
    return options.sourcePrimitives.DateTimeGreaterThan(left.Value, right.Value);
  if (left.Kind === "Legacy" && right.Kind === "Legacy")
    return BigInt(left.Value.ticks) > BigInt(right.Value.ticks);
  throw new NativeFilterNullReferenceError();
}
function validate(nodes2, fields2, options) {
  const keys = /* @__PURE__ */ new Set();
  if (nodes2.length > 50)
    argument("At most 50 root conditions are supported.");
  for (const { node: node2, group: group2 } of enumerate2(nodes2)) {
    const key2 = options.sourcePrimitives === void 0 ? node2.Key === null ? null : parseNativeGuid(node2.Key) : options.sourcePrimitives.TryParseGuidCanonical(node2.Key);
    if (key2 === null || keys.has(key2))
      argument("Filter keys must be unique UUIDs.");
    keys.add(key2);
    if (node2.Pre !== "and" && node2.Pre !== "or")
      argument("pre must be and/or.");
    if (isGroup(node2)) {
      if (group2 !== null || node2.Conditions.length > 50)
        argument("Only one level of groups is supported.");
      continue;
    }
    if (!hasText(node2.Left))
      argument("A leaf requires a field name.");
    const op = operator(node2.Op ?? "", options);
    if (node2.ShowCus === false && op === "16")
      argument("Between does not support formulas.");
    if (["6", "7", "11", "12"].includes(op)) {
      if (node2.Right !== null && node2.Right.valueKind !== "Null")
        argument("Operator does not accept a right operand.");
    } else if (node2.ShowCus === false) {
      if (node2.Right?.valueKind !== "Array" || node2.Right.getArrayLength() === 0)
        argument("A formula must contain tokens.");
    } else {
      if (node2.ShowCus !== true || node2.Right === null)
        argument("Static right operands require showCus=true and a value.");
      const right = node2.Right;
      if (["8", "10", "14", "18"].includes(op) && right.valueKind !== "String")
        argument("String operators require string operands.");
      if (["9", "17"].includes(op) && (right.valueKind !== "String" || (options.sourcePrimitives === void 0 ? detached(right.getString()).valueKind !== "Array" : !(options.sourcePrimitives.ParseJsonNode(right.getString()) instanceof NativeJsonDomArray))))
        argument("In/NotIn must persist a JSON array string.");
      if (op === "16") {
        const parts2 = right.valueKind === "String" ? right.getString().split("~") : [], start = parts2.length === 2 ? parseDate(parts2[0], options) : null, end = start ? parseDate(parts2[1], options) : null;
        if (!start || !end || greaterDate(start, end, options))
          argument("Between requires an ordered date/time interval start~end.");
      }
    }
    if (fields2 !== null && fields2 !== void 0)
      validateField(node2, fieldFor2(node2.Left, fields2), options);
  }
}
function applyNativeFilterCore(current, plan, options, outputValidation) {
  notNull(plan, "plan");
  notNull(plan.Unresolved, "plan.Unresolved");
  notNull(plan.Conditions, "plan.Conditions");
  notNull(plan.Changes, "plan.Changes");
  if (plan.Unresolved.length)
    clarification(plan.Unresolved.map((value) => value ?? "").join("; "));
  const normalized2 = current === null || current.valueKind === "Null" ? { nodes: [], json: null, allocatedKeys: [] } : normalizeNativeFilterCurrentElement(current, options.fixedKeys, options.sourcePrimitives?.NewGuidString.bind(options.sourcePrimitives), options.nodeCodec, options.sourcePrimitives?.TryParseGuidCanonical.bind(options.sourcePrimitives));
  let nodes2 = normalized2.json === null ? [] : (options.nodeCodec === void 0 ? readNativeFilterNodesJson(normalized2.json) : options.nodeCodec.ReadNodes(normalized2.json)) ?? argument("Existing filter must be an array or null.");
  const allocatedKeys = [...normalized2.allocatedKeys], originalGroups = new Set(nodes2.filter((node2) => node2 !== null && isGroup(node2)).map((node2) => node2.Key));
  const nextKey = () => {
    const key2 = options.sourcePrimitives?.NewGuidString() ?? options.fixedKeys[allocatedKeys.length];
    requireValue(typeof key2 === "string", "FixedKeysExhausted", "fixedKeys");
    allocatedKeys.push(key2);
    return key2;
  };
  const build = (inputs, depth) => {
    if (inputs.length > 50)
      argument("At most 50 conditions per level are supported.");
    return inputs.map((input2) => {
      if (input2 === null)
        argument("A semantic condition cannot be null.");
      const node2 = { Key: nextKey(), Pre: input2.Pre, Left: null, Op: null, Right: null, ShowCus: null, Conditions: null, Extra: null };
      if (input2.Conditions !== null) {
        if (depth > 0 || input2.Conditions.length === 0)
          argument("Groups must contain leaves and cannot be nested.");
        if (input2.FieldName !== null || input2.Operator !== null || input2.Value !== null || input2.FormulaRef !== null)
          argument("Semantic groups cannot also contain leaf operands.");
        node2.Conditions = build(input2.Conditions, depth + 1);
      } else {
        node2.Left = resolveLookup(input2.FieldName, options);
        node2.Op = operator(input2.Operator ?? "", options);
        setValue2(node2, input2.Value, input2.FormulaRef, options);
      }
      return node2;
    });
  };
  let operation = plan.Operation, expected = options.mode === "modify" ? "update" : options.mode === "auto" ? operation : options.mode;
  if (operation === "add")
    operation = "append";
  if (expected === "modify")
    expected = "update";
  if (options.mode !== "auto" && operation !== expected && !(options.mode === "modify" && (operation === "move" || operation === "updateGroup")) && !(operation === "clear" && (options.mode === "delete" || options.mode === "replace" || options.mode === "modify")))
    argument("mode conflicts with the requested plan operation.");
  switch (operation) {
    case "create":
      if (nodes2.length)
        clarification("Filter already exists; specify replace to overwrite it.");
      nodes2 = build(plan.Conditions, 0);
      break;
    case "replace":
      nodes2 = build(plan.Conditions, 0);
      break;
    case "append":
      nodes2.push(...build(plan.Conditions, 0));
      break;
    case "clear":
      nodes2.length = 0;
      break;
    case "update":
    case "delete":
    case "move":
    case "updateGroup":
      if (!plan.Changes.length)
        argument("A mutation requires changes.");
      for (const change of plan.Changes) {
        if (change === null || change.Match === null)
          argument("Each change requires a match object.");
        const match = { ...change.Match, Left: resolveLookup(change.Match.Left, options) };
        const found = [...filterSequence(enumerate2(nodes2), (item3) => matches5(item3.node, item3.group, indexOf(item3.list, item3.node, options), match, options))];
        if (!found.length)
          clarification("No matching filter condition was found.");
        if (found.length > 1 && !(operation === "delete" && change.All))
          clarification("Multiple filter conditions match; specify a key.", found.map((item3) => item3.node));
        for (const item3 of found) {
          if (operation === "delete") {
            remove(item3.list, item3.node, options);
            continue;
          }
          if (operation === "move") {
            let target6 = nodes2;
            if (change.GroupKey !== null) {
              const groups = [...filterSequence(nodes2, (node2) => {
                if (node2 === null)
                  throw new NativeFilterNullReferenceError();
                return node2.Key === change.GroupKey && isGroup(node2);
              })];
              if (groups.length > 1)
                throw new NativeJsonValueError("InvalidOperationException", "Sequence contains more than one matching element");
              target6 = groups[0]?.Conditions ?? argument("Destination group does not exist.");
            }
            if (isGroup(item3.node) && target6 !== nodes2)
              argument("Groups cannot be nested.");
            remove(item3.list, item3.node, options);
            const index2 = change.Index ?? argument("move requires index.");
            if (index2 < 0 || index2 > target6.length)
              argument("Move index is outside the target list.");
            target6.splice(index2, 0, item3.node);
            continue;
          }
          const set2 = change.Set;
          if (set2 === null || set2.valueKind !== "Object")
            argument("update requires a set object.");
          if (isGroup(item3.node)) {
            if (operation !== "updateGroup")
              argument("Use updateGroup for a condition group.");
            for (const property2 of set2.enumerateObject())
              if (property2.name !== "pre")
                argument("updateGroup changes pre; edit children by their keys.");
            const pre = set2.tryGetProperty("pre");
            if (pre)
              item3.node.Pre = pre.getString();
            continue;
          }
          if (operation === "updateGroup")
            argument("updateGroup requires a group target.");
          update(item3.node, set2, options);
        }
        for (let i = 0; i < nodes2.length; ) {
          const node2 = nodes2[i];
          if (node2 === null)
            throw new NativeFilterNullReferenceError();
          if (node2?.Conditions?.length === 0 && originalGroups.has(node2.Key))
            nodes2.splice(i, 1);
          else
            i++;
        }
      }
      break;
    default:
      argument(`Unsupported plan operation '${operation ?? ""}'.`);
  }
  validate(nodes2, options.fields, options);
  const json6 = options.nodeCodec?.WriteNodes(nodes2) ?? writeNativeFilterNodesJson(nodes2);
  const validateOutput = outputValidation();
  try {
    validateOutput(json6);
  } catch (error2) {
    if (error2 instanceof ProtocolError)
      argument("Data Filter output failed structural Schema validation.");
    throw error2;
  }
  validate(options.nodeCodec === void 0 ? readNativeFilterNodesJson(json6) : options.nodeCodec.ReadNodes(json6), null, options);
  return { nodes: nodes2, json: json6, allocatedKeys };
}
function applyNativeFilterRawSchema(current, plan, options) {
  return applyNativeFilterCore(current, plan, options, () => {
    const validateSchema = compiledNativeFilterValidation(options.outputSchema);
    requireValue(validateSchema, "DependencyIncomplete", "filterOutputSchema");
    return validateSchema;
  });
}
function validateNativeFilterOutputRawSchema(value, outputSchema, fields2 = null, dateEnvironment) {
  const validateSchema = compiledNativeFilterValidation(outputSchema);
  requireValue(validateSchema, "DependencyIncomplete", "filterOutputSchema");
  try {
    validateSchema(value.getRawText());
  } catch (error2) {
    if (error2 instanceof ProtocolError)
      argument("Data Filter output failed structural Schema validation.");
    throw error2;
  }
  validate(readNativeFilterNodesJson(value.getRawText()), fields2, { mode: "auto", controlType: "filter", fixedKeys: [], ...dateEnvironment === void 0 ? {} : { dateEnvironment } });
}

// dist/core/domains/list/native-layout-definition.js
var nativeDataListLayoutDefinitionJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.DataListLayoutDefinition",
  extensionData: "AdditionalProperties",
  members: [
    { name: "LayoutId", jsonName: "LayoutID", type: { kind: "string" }, required: true },
    { name: "Type", type: { kind: "int32" } },
    { name: "Title", type: { kind: "string" }, defaultValue: "", ignore: "never" },
    { name: "LayoutView", type: { kind: "json-element" } },
    { name: "IsDefault", type: { kind: "boolean" } },
    { name: "IsItemPerm", type: { kind: "boolean" } },
    { name: "Read", type: { kind: "json-element", nullable: true }, ignore: "null" },
    { name: "Ext1", type: { kind: "json-element", nullable: true } },
    { name: "Ext2", type: { kind: "json-element", nullable: true } },
    { name: "Ext3", type: { kind: "json-element", nullable: true } }
  ]
};

// dist/core/domains/list/native-filter-metadata-context.js
var NativeFilterHostException = class extends Error {
  exceptionType;
  constructor(exceptionType, message, options) {
    super(message, options);
    this.exceptionType = exceptionType;
  }
};
function nativeFilterExceptionType(error2) {
  if (error2 instanceof NativeFilterHostException || error2 instanceof NativeJsonValueError)
    return error2.exceptionType.replace(/^System\./, "");
  if (error2 instanceof Error && "exceptionType" in error2 && typeof error2.exceptionType === "string")
    return error2.exceptionType.replace(/^System\./, "");
  return null;
}
function nativeFilterExceptionMessage(error2) {
  if (error2 instanceof Error && "sourceMessage" in error2 && typeof error2.sourceMessage === "string")
    return error2.sourceMessage;
  return error2 instanceof Error ? error2.message : String(error2);
}
var text10 = { kind: "string" };
var item2 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterMetadataContext+QueryItem",
  constructorParameters: true,
  members: ["Id", "CategoryId", "Name", "Code"].map((name) => ({ name, type: text10 }))
};
var response = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterMetadataContext+QueryResult",
  constructorParameters: true,
  members: [
    { name: "Success", type: { kind: "boolean" } },
    { name: "Truncated", type: { kind: "boolean", nullable: true } },
    { name: "TotalCount", type: { kind: "int32", nullable: true } },
    { name: "Items", type: { kind: "array", element: item2 } }
  ]
};
var readText = (node2, key2) => {
  const value = node2.tryGetProperty(key2);
  return value?.valueKind === "String" ? value.getString() : null;
};
function readNativeFilterCheckpointMetadata(checkpoint, listId, source2, categoryId, listSetId) {
  const contents = checkpoint.Messages.flatMap((message) => message.Contents), calls = /* @__PURE__ */ new Map();
  for (const content of contents)
    if (content.Kind === "FunctionCall" && content.Name === "execute_tool" && content.Arguments !== null)
      calls.set(content.CallId, content);
  for (const result2 of [...contents].reverse()) {
    if (result2.Kind !== "FunctionResult")
      continue;
    const call = calls.get(result2.CallId);
    if (call === void 0)
      continue;
    const argumentsValue = call.Arguments, input2 = new NativeJsonElement(serializeNativeJson(argumentsValue.value, argumentsValue.type, "context"), { maxDepth: 224 }), name = input2.tryGetProperty("toolName");
    let args = input2.tryGetProperty("arguments");
    if (name === void 0 || args?.valueKind !== "Object")
      continue;
    let query;
    if (name.getString() === "query_metadata") {
      const request = args.tryGetProperty("request");
      if (request !== void 0) {
        const parameters = request.valueKind === "Object" ? request.tryGetProperty("parameters") : void 0;
        if (request.valueKind !== "Object" || readText(request, "action") !== "queryItems" || parameters?.valueKind !== "Object")
          continue;
        query = parameters;
        args = query;
      } else {
        const value = args.tryGetProperty("query");
        if (value?.valueKind !== "Object")
          continue;
        query = value;
      }
      if (readText(query, "mode") !== "id")
        continue;
    } else if (name.getString() === "query_metadata_by_category_id")
      query = args;
    else
      continue;
    if (readText(query, "categoryid") !== categoryId || readText(query, "parentid") !== "-1")
      continue;
    const scope = readText(args, "listsetid");
    if (source2 === "0" ? scope !== null : scope === null || isBuilderWhitespace(scope) || scope !== (source2 === "app" ? listSetId : source2))
      continue;
    let parsed;
    const data2 = serializeNativeJson(result2.Result.value, result2.Result.type, "context");
    try {
      parsed = deserializeNativeJson(data2, response, "web");
    } catch (error2) {
      if (["Text.Json.JsonException", "JsonException", "Text.Json.JsonReaderException", "JsonReaderException"].includes(nativeFilterExceptionType(error2) ?? ""))
        continue;
      throw error2;
    }
    const items = parsed?.Items;
    if (parsed?.Success !== true || parsed.Truncated !== false || items == null || parsed.TotalCount !== items.length || items.some((value) => value === null || value.CategoryId !== categoryId))
      continue;
    return { ListId: listId, Source: source2, CategoryId: categoryId, Items: items.map((value) => ({ Id: value.Id, Name: value.Name, Code: value.Code })), Name: null };
  }
  return null;
}

// dist/core/domains/list/native-data-filter-configuration.js
var codes3 = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [label, code]));

// dist/core/domains/workflow/native-direct-formula.js
var nativeDirectFormulaResourceScopes = Object.freeze(["workflow"]);
var referenceType = { kind: "object", name: "System.Object", members: ["type", "exprType", "valueType", "prop", "id", "name"].map((name) => ({ name, type: { kind: "string", nullable: true } })) };

// dist/core/native-delegated-intent.js
function findNativeDelegatedPlanIntent(value, taskKey) {
  if (value.valueKind === "Object") {
    for (const property2 of value.enumerateObject()) {
      if (property2.value.valueKind === "Object") {
        const nested2 = findNativeDelegatedPlanIntent(property2.value, taskKey);
        if (nested2 !== void 0)
          return nested2;
      }
      if (property2.value.valueKind !== "Array")
        continue;
      for (const item3 of property2.value.enumerateArray()) {
        if (item3.valueKind !== "Object")
          continue;
        const key2 = item3.tryGetProperty("key");
        if (key2 !== void 0 && key2.getString() === taskKey)
          return item3.clone();
      }
    }
  }
  return void 0;
}
var fallbackType = {
  kind: "object",
  name: "System.Object",
  members: [
    { name: "Title", type: { kind: "string" } },
    { name: "Instructions", type: { kind: "string" } }
  ]
};
function nativeDelegatedTaskInstructions(creation) {
  return new NativeJsonElement(serializeNativeJson({ Title: creation.Task.Title, Instructions: creation.Task.TaskInput }, fallbackType, "default"));
}

// dist/core/domains/workflow/native-delegated-intent.js
function hasNativeNonEmptyControlType(intent3) {
  if (intent3.valueKind !== "Object")
    return false;
  const controlType2 = intent3.tryGetProperty("controlType");
  return controlType2?.valueKind === "String" && !isBuilderWhitespace(controlType2.getString());
}
function tryParseNativeStructuredControlIntent(taskInput) {
  if (taskInput === null || isBuilderWhitespace(taskInput))
    return void 0;
  try {
    const root = new NativeJsonElement(taskInput);
    return hasNativeNonEmptyControlType(root) ? root.clone() : void 0;
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    return void 0;
  }
}
function resolveNativeWorkflowDelegatedIntent(creation) {
  if (creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey)) {
    const intent3 = findNativeDelegatedPlanIntent(creation.PlanDetails, creation.TaskKey);
    if (intent3 !== void 0) {
      if (hasNativeNonEmptyControlType(intent3))
        return intent3;
      return tryParseNativeStructuredControlIntent(creation.Task.TaskInput) ?? intent3;
    }
  }
  return tryParseNativeStructuredControlIntent(creation.Task.TaskInput) ?? nativeDelegatedTaskInstructions(creation);
}

// dist/core/native-context-json.js
var nativeContextFrameJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.AIContextFrame",
  members: [
    { name: "Kind", type: { kind: "string" }, required: true },
    { name: "ObjectKey", type: { kind: "string" } },
    { name: "Data", type: { kind: "json-element", nullable: true } }
  ]
};
var nativeContextFramesJsonType = { kind: "array", element: nativeContextFrameJsonType };
var nativeContextScopeChainJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.AIContextScopeChain",
  members: [
    { name: "Frames", type: nativeContextFramesJsonType, defaultValue: [] }
  ]
};
function readNativeContextFrame(text36) {
  return deserializeNativeJson(text36, nativeContextFrameJsonType, "context");
}

// dist/core/domains/form/section-continuation.js
var sourceNamespace2 = "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.";
var string11 = { kind: "string" };
var boolean4 = { kind: "boolean" };
var int325 = { kind: "int32" };
var member5 = (name, type2, defaultValue2) => ({ name, type: type2, ...defaultValue2 === void 0 ? {} : { defaultValue: defaultValue2 } });
var target4 = {
  kind: "object",
  name: sourceNamespace2 + "FormControlAddTarget",
  constructorParameters: true,
  members: [member5("Kind", string11), member5("Id", string11)]
};
var direct = {
  kind: "object",
  name: sourceNamespace2 + "FormAddSectionTool+SectionDirectPlacement",
  constructorParameters: true,
  members: [member5("ParentControlId", string11), member5("DisplayIndex", int325), member5("Id", string11)]
};
var stateType = {
  kind: "object",
  name: sourceNamespace2 + "FormAddSectionTool+SectionContinuationState",
  constructorParameters: true,
  members: [
    member5("SectionId", string11),
    member5("Reused", boolean4),
    member5("ContentAreaIds", { kind: "array", element: string11 }),
    member5("Direct", { kind: "array", element: direct }),
    member5("ExistingControlIds", { kind: "array", element: string11 }),
    member5("DelegatedControlCount", int325)
  ]
};
var placementType = {
  kind: "object",
  name: sourceNamespace2 + "FormControlAgentPlacement",
  constructorParameters: true,
  members: [
    member5("Kind", string11),
    member5("Target", target4),
    member5("ControlId", string11),
    member5("ParentControlId", string11),
    member5("DisplayIndex", int325),
    member5("Type", string11),
    member5("PropertyPath", string11),
    member5("AgentType", string11),
    member5("OneRow", boolean4),
    member5("Placeholder", string11),
    member5("NvLabel", string11)
  ]
};

// dist/core/native-ai-json-options.js
var NATIVE_AI_JSON_DEFAULT_MAX_DEPTH = 224;
function createNativeAIJsonOptions(source2) {
  const original = source2 ?? { ...resolveNativeJsonSerializerPolicy("default"), maxDepth: 0 };
  return resolveNativeJsonSerializerPolicy({
    ...original,
    encoder: "storage",
    maxDepth: original.maxDepth === 0 ? NATIVE_AI_JSON_DEFAULT_MAX_DEPTH : original.maxDepth
  });
}
var nativeAIJsonStorageOptions = createNativeAIJsonOptions();

// dist/core/native-object-schema-dom.js
function allowNativeObjectSchemaAdditionalProperties(schema3) {
  if (!(schema3 instanceof NativeJsonDomObject))
    return;
  schema3.remove("displayRuleType");
  for (const keyword of ["additionalProperties", "unevaluatedProperties"])
    if (schema3.containsKey(keyword))
      schema3.set(keyword, NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
  for (const keyword of ["properties", "patternProperties", "$defs", "definitions", "dependentSchemas", "dependencies"]) {
    const map = schema3.get(keyword);
    if (map instanceof NativeJsonDomObject)
      for (const child2 of map.values)
        allowNativeObjectSchemaAdditionalProperties(child2);
  }
  for (const keyword of ["items", "additionalItems", "contains", "not", "if", "then", "else", "propertyNames", "contentSchema"]) {
    const child2 = schema3.get(keyword);
    if (child2 instanceof NativeJsonDomArray)
      for (const item3 of child2)
        allowNativeObjectSchemaAdditionalProperties(item3);
    else
      allowNativeObjectSchemaAdditionalProperties(child2);
  }
  for (const keyword of ["allOf", "anyOf", "oneOf", "prefixItems"]) {
    const children3 = schema3.get(keyword);
    if (children3 instanceof NativeJsonDomArray)
      for (const child2 of children3)
        allowNativeObjectSchemaAdditionalProperties(child2);
  }
}

// dist/core/embedded-schema-native.js
var schemaFix2 = "The validator resource schema must be corrected; this is not necessarily caused by the generated form value.";
var invalid7 = (message) => [{
  code: "EMBEDDED_SCHEMA_INVALID",
  instancePointer: "",
  message,
  schemaPointer: null,
  suggestedFix: schemaFix2
}];
function evaluateNativeEmbeddedSchema(schemaText, value, options) {
  try {
    const schema3 = NativeJsonDomNode.parse(schemaText, void 0, {}, options.hashContext);
    if (schema3 === null)
      return invalid7("The embedded JSON Schema is invalid JSON: Embedded JSON Schema must be a JSON object.");
    allowNativeObjectSchemaAdditionalProperties(schema3);
    const text36 = schema3.toJsonString();
    const legacy = text36.includes("#/definitions/") || schema3 instanceof NativeJsonDomObject && schema3.containsKey("definitions");
    const element14 = new NativeJsonElement(value.toJsonString(nativeAIJsonStorageOptions), { maxDepth: NATIVE_AI_JSON_DEFAULT_MAX_DEPTH });
    const result2 = compileNativeJsonSchemaRaw(text36, {
      ...options.baseUri === void 0 ? {} : { baseUri: options.baseUri },
      ...legacy ? { defaultDialect: "http://json-schema.org/draft-07/schema#" } : {}
    }).evaluateHierarchyText(element14.getRawText());
    if (result2.valid)
      return [];
    const seen = /* @__PURE__ */ new Set(), diagnostics = [];
    for (const detail of getNativeSchemaListDetails(result2)) {
      if (detail.valid || !Object.keys(detail.errors).length)
        continue;
      const message = [...new Set(Object.values(detail.errors))].join("; ");
      if (!trimBuilderWhitespace(message))
        continue;
      const diagnostic2 = {
        code: "EMBEDDED_SCHEMA_VALUE_INVALID",
        instancePointer: detail.path,
        message,
        schemaPointer: detail.schemaPath,
        suggestedFix: "Update the value at this path so it conforms to the embedded JSON Schema."
      };
      const key2 = JSON.stringify(diagnostic2);
      if (seen.has(key2))
        continue;
      seen.add(key2);
      diagnostics.push(diagnostic2);
      if (diagnostics.length === 20)
        break;
    }
    return diagnostics.length ? diagnostics : [{
      code: "EMBEDDED_SCHEMA_VALUE_INVALID",
      instancePointer: "",
      message: "Value does not match its embedded JSON Schema.",
      schemaPointer: null,
      suggestedFix: "Update this value so it conforms to the embedded JSON Schema."
    }];
  } catch (error2) {
    if (error2 instanceof NativeSchemaBuildError && ["JsonSchemaException", "RefResolutionException"].includes(error2.exceptionType))
      return invalid7("The embedded JSON Schema is invalid: " + error2.nativeMessage);
    if (error2 instanceof NativeSchemaBuildError && error2.exceptionType === "JsonException")
      return invalid7("The embedded JSON Schema is invalid JSON: " + error2.nativeMessage);
    if (error2 instanceof NativeJsonParseError)
      return invalid7("The embedded JSON Schema is invalid JSON: " + error2.message);
    if ((error2 instanceof NativeJsonSerializerError || error2 instanceof NativeChildRuntimeError) && ["JsonException", "JsonReaderException"].includes(error2.exceptionType))
      return invalid7("The embedded JSON Schema is invalid JSON: " + error2.message);
    if ((error2 instanceof NativeJsonValueError || error2 instanceof NativeJsonSerializerError || error2 instanceof NativeChildRuntimeError) && ["InvalidOperationException", "ObjectDisposedException"].includes(error2.exceptionType))
      return invalid7("The embedded JSON Schema could not be evaluated: " + error2.nativeMessage);
    throw error2;
  }
}

// dist/core/domains/agent-copilot/native-tool-schema.js
var originalSchema = String.raw`{
  "type": "object",
  "additionalProperties": false,
  "required": ["definition"],
  "properties": {
    "definition": {
      "type": "object",
      "additionalProperties": false,
      "required": [],
      "properties": {
        "Name": { "type": "string", "minLength": 1 },
        "Description": { "type": "string" },
        "IconUrl": {
          "type": "object", "additionalProperties": true,
          "description": "Icon presentation. Patch only changed i (icon), b (background) or c (foreground) on an existing Agent/Copilot; provide all three on creation or omit for defaults.",
          "properties": { "i": { "type": "string", "minLength": 1 }, "b": { "type": "string" }, "c": { "type": "string" } }
        },
        "Settings": { "type": "object", "additionalProperties": true },
        "Attr": { "type": "object", "additionalProperties": true },
        "Status": { "type": "integer", "enum": [0, 1], "description": "0 disabled; 1 enabled. On creation, defaults to 0 for Copilot and 1 for AI Agent. On update, omit to preserve the current status." },
        "Draft": {
          "type": "object",
          "additionalProperties": true,
          "required": [],
          "properties": {
            "Prompt": { "type": "string" },
            "InputVariables": { "$ref": "#/$defs/variables" },
            "OutputVariables": { "$ref": "#/$defs/variables" },
            "EnableWebSearch": { "type": "boolean", "default": false },
            "Model": {
              "type": "object",
              "additionalProperties": true,
              "description": "Use the approved model query results. Default: Id default, Type empty. Platform: Type is the outer provider dictionary key and Id is the inner model dictionary key from list_ai_agent_models, never the nested metadata Id; use supported Reasoning. Connection: Type connection, actual ConnectionId and selected DefaultModel or Models Id; omit Reasoning. Supply Id when changing provider or connection. Change Temperature only to the approved value when that selected model's AllowTemperature is true; omit to preserve the current value.",
              "properties": {
                "Id": { "type": "string", "default": "default" },
                "Type": { "type": "string", "default": "" },
                "ConnectionId": { "type": "string", "default": "" },
                "Temperature": { "type": "number", "minimum": 0, "maximum": 2, "description": "Requested temperature, only when the approved selected-model metadata has AllowTemperature=true." },
                "Reasoning": { "type": ["string", "null"], "description": "Only a queried supported effort. Omit for connection or unsupported models; use null to clear an existing effort. The default model uses medium unless explicitly overridden." }
              }
            },
            "Skills": {
              "type": "array",
              "default": [],
              "uniqueItems": true,
              "items": { "type": "string", "enum": ["image"] }
            }
          }
        }
      }
    }
  },
  "$defs": {
    "variables": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": true,
        "required": ["id", "type", "description"],
        "properties": {
          "id": { "type": "string", "minLength": 1 },
          "type": { "type": "string", "enum": ["text", "number", "boolean", "date", "img", "file", "richtext"] },
          "description": { "type": "string" }
        }
      }
    }
  }
}`;

// dist/core/domains/list/native-filter-metadata.js
var text11 = { kind: "string", nullable: true };
var stringList = { kind: "array", element: text11 };
var strings4 = { kind: "array", element: text11, clrArray: true };
var optionType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.HostServices.FilterMetadataOption",
  constructorParameters: true,
  members: ["Id", "Name", "Code"].map((name) => ({ name, type: text11 }))
};
var categoryType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.HostServices.FilterMetadataCategory",
  constructorParameters: true,
  members: [
    ...["ListId", "Source", "CategoryId"].map((name) => ({ name, type: text11 })),
    { name: "Items", type: { kind: "array", element: optionType } },
    { name: "Name", type: text11 }
  ]
};
var contractType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterFieldContract",
  constructorParameters: true,
  members: [{ name: "FieldName", type: text11 }, { name: "Operators", type: stringList }, { name: "Metadata", type: categoryType }, { name: "MetadataQueryError", type: text11 }]
};
var nativeFilterFieldContractJsonType = contractType;
function requireNativeFilterMetadataValue(value) {
  if (value === null || value === void 0)
    throw new NativeFilterNullReferenceError();
  return value;
}
function requireNativeFilterMetadataSequence(values3) {
  if (values3 === null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", void 0, "source");
  return values3;
}
var notNull2 = requireNativeFilterMetadataValue;
var sourceSequence = requireNativeFilterMetadataSequence;
function single3(values3, predicate) {
  let found = null, hasValue = false;
  for (const value of values3)
    if (predicate(value)) {
      if (hasValue)
        throw new NativeJsonValueError("InvalidOperationException", "Sequence contains more than one matching element");
      found = value;
      hasValue = true;
    }
  return found;
}
function rootArray(json6, hashContext) {
  return notNull2(NativeJsonDomNode.parse(json6, void 0, {}, hashContext)).asArray();
}
function* leaves(nodes2) {
  for (const node2 of nodes2) {
    if (!(node2 instanceof NativeJsonDomObject))
      continue;
    const children3 = node2.get("conditions");
    if (children3 instanceof NativeJsonDomArray && children3.count > 0)
      yield* leaves(children3);
    else
      yield node2;
  }
}
function resolveNativeFilterMetadataOption(category4, value) {
  const items = sourceSequence(notNull2(category4).Items);
  const exact6 = single3(items, (item3) => notNull2(item3).Id === value);
  if (exact6 !== null)
    return exact6;
  const matches6 = items.filter((item3) => notNull2(item3).Name === value || notNull2(item3).Code === value);
  if (matches6.length === 1)
    return notNull2(matches6[0]);
  throw new NativeFilterClarificationError(`Metadata option '${value ?? ""}' is missing or ambiguous in category '${category4.CategoryId ?? ""}'.`);
}
function resolveNativeFilterMetadata(filter2, contracts, currentFilter = null, hashContext) {
  if (contracts === null)
    return filter2.getRawText();
  const nodes2 = rootArray(filter2.getRawText(), hashContext), existing = currentFilter?.valueKind === "Array" ? [...leaves(rootArray(currentFilter.getRawText(), hashContext))] : [];
  for (const node2 of leaves(nodes2)) {
    if (existing.some((previous) => ["key", "left", "op", "showCus", "right"].every((key2) => NativeJsonDomNode.deepEquals(previous.get(key2), node2.get(key2)))))
      continue;
    const contract3 = single3(contracts, (item3) => notNull2(item3).FieldName === (node2.get("left")?.getValue("System.String") ?? null));
    if (contract3 === null)
      continue;
    const marker2 = node2.get("showCus");
    if (!(marker2 instanceof NativeJsonDomValue))
      continue;
    const isStatic = marker2.tryGetValue("System.Boolean");
    if (!isStatic.success || isStatic.value !== true)
      continue;
    const right = node2.get("right");
    if (!(right instanceof NativeJsonDomValue))
      continue;
    const raw3 = right.tryGetValue("System.String");
    if (!raw3.success)
      continue;
    if (contract3.Metadata === null && contract3.MetadataQueryError === null)
      continue;
    const metadata2 = contract3.Metadata;
    if (metadata2 === null)
      throw new NativeFilterClarificationError(contract3.MetadataQueryError);
    const op = node2.get("op")?.getValue("System.String"), multiple = op === "9" || op === "17", values3 = multiple ? notNull2(deserializeNativeJson(raw3.value, strings4)) : [raw3.value];
    for (let index2 = 0; index2 < values3.length; index2++)
      values3[index2] = resolveNativeFilterMetadataOption(metadata2, values3[index2]).Id;
    const value = multiple ? serializeNativeJson(values3, strings4) : values3[0];
    node2.set("right", NativeJsonDomValue.create(value, nativeJsonDomTypes.string, void 0, hashContext));
  }
  return nodes2.toJsonString(nativeFilterJsonOptions);
}
export { nativeFilterFieldContractJsonType, resolveNativeLookupFieldName, NativeFilterClarificationError, nativeFilterOperator, tryParseNativeCurrentCultureInt32, nativeAIJsonStorageOptions, evaluateNativeEmbeddedSchema, nativePermissionJsonTypes, withNativeAkAgentDefinition, nativeDataListLayoutDefinitionJsonType, validateNativeFilterOutputRawSchema, NATIVE_AI_JSON_DEFAULT_MAX_DEPTH, initializeCompleteNativeAkAgentDocumentSettings, readNativeAkAgentDefinition, validateCompleteNativeAkAgentArtifact, prepareCompleteNativeAkAgentSelectedSource, completeNativeAkAgentSelectedSourceBindings, initializeCompleteNativeAkAgentListBindings, evaluateWorkflowFormulaSubmission, deserializePermissionJson, serializePermissionJson, WORKFLOW_EXPRESSION_RESOURCES, buildWorkflowExpressionCatalog, enumerateWorkflowEmailReferences, serializeWorkflowExpression, WorkflowExpressionSubmitValidator, matchesNotificationSender, customServiceFromHost, prepareCompleteCustomServiceSave, prepareCustomServiceDefinitionSave, PORTAL_SETTINGS_RESOURCE_PATHS, verifyPortalBasicPatch, preparePortalSettings, validateWorkflowPermissionSnapshot, prepareViewLayoutUpdate, compileNativeFilterOutputSchema, nativeFilterEffectiveType, nativeFilterAllowedOperators, applyNativeFilterRawSchema, NativeFilterHostException, nativeFilterExceptionType, nativeFilterExceptionMessage, readNativeFilterCheckpointMetadata, resolveNativeWorkflowDelegatedIntent, nativeContextFramesJsonType, nativeContextScopeChainJsonType, readNativeContextFrame, requireNativeFilterMetadataValue, requireNativeFilterMetadataSequence, resolveNativeFilterMetadata };
