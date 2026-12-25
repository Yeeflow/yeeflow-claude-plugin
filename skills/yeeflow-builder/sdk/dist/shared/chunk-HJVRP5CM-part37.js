import "./chunk-HJVRP5CM-part36.js";
import { nativeDataListMetadataJsonTypes, normalizeNativeDataListFieldRules, nativeListObject, nativeDataListFieldDefinitionJsonType, nativeListEnumerable, mapNativeListSequence, concatNativeListSequence, anyNativeListSequence, filterSequence, nativeDataListInfoDefinitionJsonType } from "./chunk-HJVRP5CM-part35.js";
import { nativeFilterPlanJsonType, nativeFilterJsonOptions, LAYOUT_CONTRACTS, nativeWorkflowVariablesJsonType, nativeFormulaListFieldContextFrameJsonType } from "./chunk-HJVRP5CM-part33.js";
import { nativeFilterFieldContractJsonType, resolveNativeLookupFieldName, NativeFilterClarificationError, nativeFilterOperator, tryParseNativeCurrentCultureInt32, nativeAIJsonStorageOptions, evaluateNativeEmbeddedSchema, nativePermissionJsonTypes, withNativeAkAgentDefinition, nativeDataListLayoutDefinitionJsonType } from "./chunk-HJVRP5CM-part36.js";
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError, resolveNativeJsonSerializerPolicy, canonicalFormControlType, NativeJsonDictionary } from "./chunk-HJVRP5CM-part31.js";
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes, nativeFormFindById, nativeFormDomView, serializeNativeFormDefinition } from "./chunk-HJVRP5CM-part32.js";
import { NativeJsonElement, NativeChildRuntimeError } from "./chunk-HJVRP5CM-part28.js";
import { NativeFilterNullReferenceError } from "./chunk-HJVRP5CM-part30.js";
import { isBuilderWhitespace, NativeJsonValueError, ordinalIgnoreCaseKey, trimBuilderWhitespace, nativeJsonRethrowableExceptionSource, nativeJsonAssemblyExceptionSource } from "./chunk-HJVRP5CM-part27.js";
import { __template } from "./chunk-HJVRP5CM-part0.js";
import { isAkAgentComponentKind } from "./chunk-HJVRP5CM-part29.js";


// dist/core/domains/list/native-filter-configure.js
var nullableText = { kind: "string", nullable: true };
var fieldsType = { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata };
var nativeFilterPlanArtifactJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterPlanArtifact",
  constructorParameters: true,
  members: [{ name: "Plan", type: nativeFilterPlanJsonType }, { name: "Formulas", type: { kind: "dictionary", value: { kind: "json-element" }, collection: "System.Collections.Generic.IReadOnlyDictionary`2" } }]
};
var stateType2 = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterConfigureState",
  constructorParameters: true,
  members: [
    ...["Kind", "Path", "Mode", "ControlType"].map(function(name) {
      return { name, type: nullableText };
    }),
    { name: "CurrentFilter", type: { kind: "json-element" } },
    { name: "Fields", type: fieldsType },
    { name: "Legacy", type: { kind: "boolean" }, defaultValue: false },
    { name: "FieldContracts", type: { kind: "array", element: nativeFilterFieldContractJsonType } },
    { name: "BoundListId", type: nullableText, defaultValue: null }
  ]
};
function readNativeFilterPlanArtifact(json6) {
  return deserializeNativeJson(json6, nativeFilterPlanArtifactJsonType, nativeFilterJsonOptions);
}
function readNativeFilterConfigureState(element14) {
  const state = deserializeNativeJson(element14.getRawText(), stateType2, nativeFilterJsonOptions);
  for (const field3 of state?.Fields ?? [])
    if (field3 !== null)
      field3.Rules = normalizeNativeDataListFieldRules(field3.Rules);
  return state;
}
function normalizeNativeLookupFilterFields(input2, fields2, hashContext, strict = false, listId = null) {
  const root = NativeJsonDomNode.parse(input2.getRawText(), void 0, {}, hashContext).asArray();
  const visit = function(array11) {
    for (const node2 of array11) {
      if (!(node2 instanceof NativeJsonDomObject))
        continue;
      const children3 = node2.get("conditions");
      if (children3 instanceof NativeJsonDomArray && children3.count > 0) {
        visit(children3);
        continue;
      }
      const left = node2.get("left"), text36 = left instanceof NativeJsonDomValue ? left.tryGetValue("System.String") : null;
      if (!text36?.success)
        continue;
      const reference = text36.value, resolved = resolveNativeLookupFieldName(fields2, reference);
      if (resolved === null && strict)
        throw new NativeFilterClarificationError("Field '".concat(reference, "' is missing or ambiguous in the bound list '").concat(listId ?? "", "'."));
      if (resolved !== null)
        node2.set("left", NativeJsonDomValue.create(resolved, nativeJsonDomTypes.string, void 0, hashContext));
    }
  };
  visit(root);
  return new NativeJsonElement(root.toJsonString());
}
var nonnull = function(value) {
  if (value === null)
    throw new NativeFilterNullReferenceError();
  return value;
};
var readString3 = function(node2, key2) {
  const value = node2.tryGetProperty(key2);
  return value?.valueKind === "String" ? value.getString() : null;
};
function fieldMetadata(fieldId, name, internal, type2, label, isUnique, isSystem, rules2) {
  return {
    FieldID: fieldId,
    FieldName: name,
    InternalName: internal,
    Type: type2,
    DisplayName: label,
    IsUnique: isUnique,
    IsSystem: isSystem,
    ReadOnly: false,
    Rules: normalizeNativeDataListFieldRules(rules2),
    DefaultValue: null
  };
}
function resolveSourceType(field3) {
  if (field3.Type !== null && !isBuilderWhitespace(field3.Type))
    return field3.Type;
  const name = field3.FieldName, known = name === "Title" || name === "_Path" ? "input" : name === "ListDataID" ? "input_number" : name === "Created" || name === "Modified" ? "datepicker" : name === "CreatedBy" || name === "ModifiedBy" ? "identity-picker" : null;
  if (known !== null)
    return known;
  if (name === null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'input')", void 0, "input");
  const match = /^(Text|Datetime|Decimal|Bigint|Bit)[1-9][0-9]*$/.exec(name);
  if (match !== null && match[0].length === name.length)
    return match[1] === "Text" ? "input" : match[1] === "Datetime" ? "datepicker" : match[1] === "Bit" ? "switch" : "input_number";
  throw new NativeFilterClarificationError("Cannot infer the storage type of field '".concat(name, "'; supply its type for this non-standard FieldName."));
}
function nativeFilterSourceFields(source2) {
  if (source2.Fields == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", void 0, "source");
  return source2.Fields.map(function(value) {
    const field3 = nonnull(value);
    return fieldMetadata("", field3.FieldName, field3.InternalName ?? field3.FieldName, resolveSourceType(field3), field3.DisplayName ?? field3.FieldName, false, false, field3.Rules.clone());
  });
}
var nativeFilterScopeFields = function(fields2) {
  if (fields2 == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", void 0, "source");
  return fields2.map(function(value) {
    const field3 = nonnull(value);
    return fieldMetadata(field3.FieldId, field3.FieldName, field3.InternalName, field3.Type, field3.DisplayName, field3.IsUnique, field3.IsSystem, field3.Rules);
  });
};
function readNativeFilterTrustedControlFields(intent3) {
  const source2 = intent3.tryGetProperty("fields");
  if (source2?.valueKind !== "Array")
    return null;
  const fields2 = [];
  for (const field3 of source2.enumerateArray()) {
    if (field3.valueKind !== "Object")
      return null;
    const name = readString3(field3, "id") ?? readString3(field3, "fieldName") ?? readString3(field3, "FieldName"), type2 = readString3(field3, "type") ?? readString3(field3, "Type");
    if (name === null || isBuilderWhitespace(name) || type2 === null || isBuilderWhitespace(type2))
      return null;
    const label = readString3(field3, "label") ?? readString3(field3, "name") ?? readString3(field3, "displayName") ?? name, value = field3.tryGetProperty("rules"), rules2 = value?.valueKind === "Object" ? value.clone() : new NativeJsonElement("{}");
    fields2.push(fieldMetadata("", name, name, type2, label, false, false, rules2));
  }
  return fields2;
}
function containsNativeFilterFormulaRequirement(element14) {
  if (element14.valueKind === "Object")
    return [...element14.enumerateObject()].some(function(property2) {
      return property2.name === "formulaRequirement" || property2.name === "formulaRef" || containsNativeFilterFormulaRequirement(property2.value);
    });
  return element14.valueKind === "Array" && [...element14.enumerateArray()].some(containsNativeFilterFormulaRequirement);
}
function normalizeNativeFilterPlanRequirement(requirement, { hashContext }) {
  if (requirement.valueKind !== "Object")
    return requirement;
  const root = nonnull(NativeJsonDomNode.parse(requirement.getRawText(), void 0, {}, hashContext)).asObject(), operation = root.get("operation");
  let changed3 = false;
  const name = operation instanceof NativeJsonDomValue ? operation.tryGetValue("System.String") : null;
  if (name?.success && ordinalIgnoreCaseKey(name.value) === "MODIFY") {
    root.set("operation", NativeJsonDomValue.create("update", nativeJsonDomTypes.string, void 0, hashContext));
    changed3 = true;
  }
  const rawMatch = root.get("match");
  if (root.containsKey("changes") || !(rawMatch instanceof NativeJsonDomObject))
    return changed3 ? new NativeJsonElement(root.toJsonString()) : requirement;
  const match = rawMatch.deepClone().asObject(), field3 = match.get("fieldName");
  if (field3 !== null) {
    match.set("left", field3.deepClone());
    match.remove("fieldName");
  }
  const comparison = match.get("operator"), comparisonName = comparison instanceof NativeJsonDomValue ? comparison.tryGetValue("System.String") : null;
  if (comparisonName?.success) {
    match.set("op", NativeJsonDomValue.create(nativeFilterOperator(comparisonName.value), nativeJsonDomTypes.string, void 0, hashContext));
    match.remove("operator");
  }
  const value = match.get("value");
  if (value !== null) {
    match.set("right", value.deepClone());
    match.remove("value");
  }
  const change = new NativeJsonDomObject(void 0, void 0, hashContext);
  change.set("match", match);
  for (const key2 of ["set", "all", "index", "groupKey"]) {
    const node2 = root.get(key2);
    if (node2 !== null)
      change.set(key2, node2.deepClone());
  }
  for (const key2 of ["match", "set", "all", "index", "groupKey"])
    root.remove(key2);
  root.set("changes", new NativeJsonDomArray([change], void 0, hashContext));
  return new NativeJsonElement(root.toJsonString());
}

// dist/core/domains/list/native-filter-formula-validation.js
function collectNativeFilterFormulaExpressions(value) {
  const expressions = [];
  function collect2(nodes2) {
    for (const node2 of nodes2.enumerateArray()) {
      const children3 = node2.tryGetProperty("conditions");
      if (children3 !== void 0 && children3.getArrayLength() > 0)
        collect2(children3);
      else if (node2.tryGetProperty("showCus")?.valueKind === "False") {
        const right = node2.tryGetProperty("right");
        if (right?.valueKind === "Array")
          expressions.push(right);
      }
    }
  }
  collect2(value);
  return expressions;
}
function collectNativeFilterFormulaFunctions(expression) {
  const functions = /* @__PURE__ */ new Set();
  function walk3(element14) {
    if (element14.valueKind === "Object") {
      const functionName = element14.tryGetProperty("func");
      if (functionName !== void 0)
        functions.add(functionName.getString());
      for (const property2 of element14.enumerateObject())
        walk3(property2.value);
    } else if (element14.valueKind === "Array")
      for (const child2 of element14.enumerateArray())
        walk3(child2);
  }
  walk3(expression);
  return [...functions];
}

// dist/core/domains/list/native-filter-target.js
var argument2 = function(message, parameter) {
  throw new NativeJsonValueError("ArgumentException", message, void 0, parameter);
};
var nonnull2 = function(value) {
  if (value === null)
    throw new NativeFilterNullReferenceError();
  return value;
};
var at5 = function(node2, keys) {
  for (const key2 of keys)
    node2 = node2?.get(key2) ?? null;
  return node2;
};
var string12 = function(node2) {
  return node2?.getValue("System.String") ?? null;
};
function pointerParts2(pointer2) {
  if (pointer2 == null || isBuilderWhitespace(pointer2) || !pointer2.startsWith("/"))
    argument2("'".concat(pointer2 ?? "", "' is not a valid non-root JSON Pointer. (Parameter 'pointer')"), "pointer");
  const parts2 = pointer2.split("/").slice(1);
  if (parts2.length === 0 || parts2.some(function(value) {
    return value.length === 0;
  }))
    argument2("'".concat(pointer2, "' is not a valid non-root JSON Pointer. (Parameter 'pointer')"), "pointer");
  return parts2.map(function(value) {
    return value.replaceAll("~1", "/").replaceAll("~0", "~");
  });
}
var NativeFilterTarget = class {
  Root;
  Parent;
  Property;
  Owner;
  Type;
  hashContext;
  constructor(Root, Parent, Property, Owner, Type, hashContext) {
    this.Root = Root;
    this.Parent = Parent;
    this.Property = Property;
    this.Owner = Owner;
    this.Type = Type;
    this.hashContext = hashContext;
  }
  get Current() {
    return new NativeJsonElement((this.Parent.get(this.Property) ?? new NativeJsonDomArray(void 0, void 0, this.hashContext)).toJsonString());
  }
  get IsLookupControlFilter() {
    return this.Property === "listfilter" && (this.Type === "lookup" || this.Type === "lookup-list");
  }
  set(value) {
    this.Parent.set(this.Property, NativeJsonDomNode.parse(value.getRawText(), void 0, {}, this.hashContext));
    if (this.Type === "knowledge-source")
      this.Parent.set("FilterConfigured", NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean, void 0, this.hashContext));
  }
  get ListId() {
    return string12(this.Parent.get("ListID")) ?? string12(at5(this.Owner, ["attrs", "data", "list", "ListID"])) ?? string12(at5(this.Owner, ["attrs", "listid"])) ?? string12(at5(this.Owner, ["attrs", "querydata_list", "ListID"])) ?? string12(at5(this.Owner, ["attrs", "list", "ListID"])) ?? string12(at5(this.Owner, ["properties", "listid"])) ?? string12(at5(this.Owner, ["exts", "attr", "ListID"])) ?? string12(at5(this.Owner, ["exts", "ListID"])) ?? string12(at5(this.Owner, ["Rules", "listid"]));
  }
};
function parseNativeFilterTargetDocument(definition, hashContext) {
  return nonnull2(NativeJsonDomNode.parse(definition.getRawText(), void 0, {}, hashContext));
}
function routeNativeFilterTarget(path, definition, knowledge, hashContext, tryParseInt32) {
  if (knowledge !== void 0) {
    const state = knowledge;
    if (state.Draft === null || state.Completed)
      argument2("Prepare knowledge source settings before filtering; completed knowledge is immutable.");
    const parts3 = pointerParts2(path), index2 = parts3.length === 3 ? tryParseInt32(parts3[1]) : null;
    if (parts3.length !== 3 || parts3[0] !== "sources" || parts3[2] !== "Conditions" || index2 === null || index2 < 0 || index2 >= state.SourceCount || parts3[1] !== String(index2))
      argument2("Knowledge filter path must be /sources/{index}/Conditions from app_knowledge_prepare.");
    const root2 = nonnull2(state.Draft), source2 = nonnull2(nonnull2(root2.get("sources")).get(index2)).asObject();
    return new NativeFilterTarget(root2, source2, "Conditions", source2, "knowledge-source", hashContext);
  }
  const root = parseNativeFilterTargetDocument(nonnull2(definition), hashContext), parts2 = pointerParts2(path);
  if (/~(?![01])/.test(path))
    argument2("Invalid JSON Pointer escape.");
  const candidates2 = [];
  let current = root;
  for (let index2 = 0; index2 < parts2.length; index2++) {
    if (current instanceof NativeJsonDomObject)
      candidates2.push(current);
    if (index2 === parts2.length - 1)
      break;
    if (current instanceof NativeJsonDomObject) {
      const previous = current.get(parts2[index2]);
      if (previous === null) {
        const created = new NativeJsonDomObject(void 0, void 0, hashContext);
        current.set(parts2[index2], created);
        current = created;
      } else
        current = previous;
    } else if (current instanceof NativeJsonDomArray) {
      const position = tryParseInt32(parts2[index2]);
      current = position !== null && position >= 0 && position < current.count ? current.getAt(position) : null;
    } else
      current = null;
    if (current === null)
      argument2("The Filter parent path does not exist.");
  }
  if (!(current instanceof NativeJsonDomObject))
    argument2("A Filter must be an object property.");
  const parent = current, reversed = [...candidates2].reverse(), owner = reversed.find(function(value) {
    return ["attrs", "properties", "exts", "Rules"].some(function(key2) {
      return value.get(key2) instanceof NativeJsonDomObject;
    }) || value.containsKey("LayoutView");
  }) ?? reversed.find(function(value) {
    return value.get("type") instanceof NativeJsonDomValue || value.get("Type") instanceof NativeJsonDomValue || value.get("stencil") instanceof NativeJsonDomObject || value.containsKey("LayoutView");
  }) ?? (root instanceof NativeJsonDomObject ? root : parent), typeNode = owner.get("type"), typeResult = typeNode instanceof NativeJsonDomValue ? typeNode.tryGetValue("System.String") : null, fieldTypeNode = owner.get("Type"), fieldType2 = fieldTypeNode instanceof NativeJsonDomValue ? fieldTypeNode.tryGetValue("System.String") : null, type2 = string12(at5(owner, ["stencil", "id"])) ?? (typeResult?.success ? typeResult.value : null) ?? (fieldType2?.success && fieldType2.value === "lookup" && owner.get("Rules") === parent ? "lookup" : null) ?? (owner.containsKey("LayoutView") ? "list-layout" : "filter");
  return new NativeFilterTarget(root, parent, parts2[parts2.length - 1], owner, type2, hashContext);
}

// dist/core/domains/form/native-control-query-formula-support.js
var nativeControlSortingProducerContextJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlQueryFormulaSupport+SortingProducerContext",
  constructorParameters: true,
  members: [{ name: "VariableIds", type: { kind: "array", element: { kind: "string" }, collection: "System.Collections.Generic.IReadOnlyList`1" } }]
};

// dist/core/domains/form/native-child-request.js
var string13 = { kind: "string" };
var int326 = { kind: "int32" };
var boolean5 = { kind: "boolean" };
var ns3 = "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.";
var target5 = { kind: "object", name: ns3 + "FormControlAddTarget", constructorParameters: true, members: [
  { name: "Kind", type: string13 },
  { name: "Id", type: string13 },
  { name: "Description", type: string13, constructorParameter: false }
] };
var placement2 = { kind: "object", name: ns3 + "FormControlAgentPlacement", constructorParameters: true, members: [
  { name: "Kind", type: string13 },
  { name: "Target", type: target5 },
  { name: "ControlId", type: string13 },
  { name: "ParentControlId", type: string13 },
  { name: "DisplayIndex", type: int326 },
  { name: "Type", type: string13 },
  { name: "PropertyPath", type: string13 },
  { name: "AgentType", type: string13 },
  { name: "OneRow", type: boolean5 },
  { name: "Placeholder", type: string13 },
  { name: "NvLabel", type: string13 }
] };

// dist/core/domains/agent-copilot/native-component-batch.js
var _a2;
var completeNativeAkAgentComponentBatchInputSchema = String.raw(_a2 || (_a2 = __template(['{\n  "type":"object","additionalProperties":false,"required":["components"],\n  "properties":{"components":{"type":"array","items":{\n    "type":"object","additionalProperties":false,"required":["Type","SubType"],\n    "properties":{\n      "ID":{"type":"string","pattern":"^[1-9][0-9]*$","description":"Existing component ID only when updating a component."},\n      "insertBeforeId":{"type":"string","pattern":"^[1-9][0-9]*$","description":"For new components only: insert before this existing ID. Reuse the failed entry\'s retry payload to preserve batch order."},\n      "Type":{"type":"integer","enum":[1,2]},\n      "SubType":{"type":"integer","enum":[0,1,2,3,4,5,6,7,8,9,10,11]},\n      "Name":{"type":"string"},"Description":{"type":"string"},\n      "Source":{"type":"string","description":"Selected Knowledge ID. The tool copies its icon and inherits its name/description unless explicitly overridden. Omit for Tool components."},\n      "SourceScope":{"type":"object","additionalProperties":false,"required":["appID","listSetID"],"description":"Knowledge source application\'s scope from the host resource query. The tool builds Settings.Category from these values; SourceScope is not persisted.","properties":{"appID":{"type":"integer","minimum":0},"listSetID":{"type":"string","minLength":1}}},\n      "Settings":{"type":"object","description":"Subtype-specific business configuration and selected source references. Omit editor defaults and generated fields."},\n      "ConnectionDetails":{"description":"Copy non-secret get_connections results. Call API uses one object; Invoke Service uses an array containing every selected connection. Reused for updates and validation; never persisted in Agent Settings.","oneOf":[{"$ref":"#/$defs/connection"},{"type":"array","items":{"$ref":"#/$defs/connection"}}]},\n      "Attr":{"type":"object","additionalProperties":true}\n    }\n  }},"removeIds":{"type":"array","uniqueItems":true,"items":{"type":"string","pattern":"^[1-9][0-9]*$"},"description":"Existing component IDs to remove. Pass components:[] for a deletion-only batch."}},\n  "$defs":{"connection":{"type":"object","additionalProperties":false,"required":["Id","Type","Status"],"properties":{\n    "Id":{"type":"string","pattern":"^[1-9][0-9]*$"},\n    "Type":{"type":"string","enum":["HTTPAPI","OAuth","OAUTH","OAuth2_0_API"]},\n    "Scope":{"type":["string","null"]},"Status":{"type":"string"},\n    "UserConnectionID":{"type":["string","null"]},\n    "Config":{"type":["object","null"],"additionalProperties":false,"required":["AllowedMethods"],"properties":{\n      "AuthorizationMode":{"type":["string","null"]},\n      "AllowedMethods":{"type":"array","minItems":1,"items":{"type":"string","minLength":1}}\n    }}\n  }}}\n}'])));

// dist/core/domains/form/native-json-pointer.js
function invalidPointer(pointer2, read2) {
  throw new NativeChildRuntimeError("ArgumentException", "'".concat(pointer2 ?? "", "' is not a valid ").concat(read2 ? "" : "non-root ", "JSON Pointer. (Parameter 'pointer')"), null, "pointer");
}
var decode = function(segment) {
  return segment.replace(/~1/g, "/").replace(/~0/g, "~");
};
function invalidData(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function nullReference() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
var NativeFormJsonPointer = class {
  static Parse(pointer2) {
    if (pointer2 === null || isBuilderWhitespace(pointer2) || !pointer2.startsWith("/"))
      invalidPointer(pointer2, false);
    const segments = pointer2.split("/").slice(1);
    if (segments.length === 0 || segments.some(function(segment) {
      return segment.length === 0;
    }))
      invalidPointer(pointer2, false);
    return segments.map(decode);
  }
  static ParseRead(pointer2) {
    if (pointer2 === "#" || pointer2 === "$")
      return [];
    if (pointer2.startsWith("#"))
      pointer2 = pointer2.slice(1);
    if (pointer2 === "" || pointer2 === "/")
      return [];
    if (!pointer2.startsWith("/"))
      invalidPointer(pointer2, true);
    return pointer2.split("/").filter(function(segment) {
      return segment.length > 0;
    }).map(decode);
  }
  static Get(target6, pointer2, currentCulture) {
    if (pointer2 === null || pointer2.length === 0)
      return target6;
    let current = target6;
    for (const segment of this.ParseRead(pointer2)) {
      if (current instanceof NativeJsonDomObject)
        current = current.get(segment);
      else if (current instanceof NativeJsonDomArray) {
        const index2 = tryParseNativeCurrentCultureInt32(segment, currentCulture);
        current = index2 !== null && index2 >= 0 && index2 < current.count ? current.getAt(index2) : null;
      } else
        current = null;
      if (current === null)
        return null;
    }
    return current;
  }
  static SetElement(target6, pointer2, value, hashContext) {
    const node2 = NativeJsonDomNode.parse(value.getRawText(), void 0, {}, hashContext);
    if (node2 === null)
      throw new NativeChildRuntimeError("InvalidDataException", "JSON Pointer value must be valid JSON.");
    this.Set(target6, pointer2, node2);
  }
  static Set(target6, pointer2, value) {
    const segments = this.Parse(pointer2);
    let current = target6;
    for (const segment of segments.slice(0, -1)) {
      if (current === null)
        nullReference();
      if (current.get(segment) === null)
        current.set(segment, new NativeJsonDomObject(void 0, void 0, current.hashContext));
      current = current.get(segment)?.asObject() ?? invalidData("JSON definition does not contain object path '".concat(pointer2, "'."));
    }
    const cloned = value === null ? nullReference() : value.deepClone();
    if (current === null)
      nullReference();
    current.set(segments.at(-1), cloned);
  }
  static Remove(target6, pointer2) {
    const segments = this.Parse(pointer2);
    let current = target6;
    for (const segment of segments.slice(0, -1)) {
      current = current instanceof NativeJsonDomObject ? current.get(segment) : null;
      if (current === null)
        return;
    }
    if (current instanceof NativeJsonDomObject)
      current.remove(segments.at(-1));
  }
  static Combine(parent, child2) {
    if (child2 === null)
      throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
    return "".concat(parent ?? "", "/").concat(child2.replace(/~/g, "~0").replace(/\//g, "~1"));
  }
};

// dist/core/domains/form/native-workflow-form-validator.js
function nativeWorkflowFormJsonPath(path, property2) {
  return "".concat(path ?? "", "['").concat(nativeListObject(property2).replace(/'/g, "\\'"), "']");
}
function parseNativeWorkflowFormLocationSegments(location) {
  if (location === "" || location === "#" || location === "$")
    return [];
  if (nativeListObject(location).startsWith("#"))
    location = location.slice(1);
  if (location.startsWith("/"))
    return location.split("/").filter(function(segment) {
      return segment.length > 0;
    }).map(function(segment) {
      return segment.replace(/~1/g, "/").replace(/~0/g, "~");
    });
  const segments = [];
  let index2 = location.startsWith("$") ? 1 : 0;
  while (index2 < location.length) {
    if (location[index2] === ".") {
      const start = ++index2;
      while (index2 < location.length && location[index2] !== "." && location[index2] !== "[")
        index2++;
      if (index2 > start)
        segments.push(location.slice(start, index2));
      continue;
    }
    if (location[index2] === "[") {
      const end = location.indexOf("]", index2 + 1);
      if (end < 0)
        break;
      let segment = trimBuilderWhitespace(location.slice(index2 + 1, end));
      if (segment.length >= 2 && segment[0] === "'" && segment.at(-1) === "'")
        segment = segment.slice(1, -1).replace(/\\'/g, "'");
      segments.push(segment);
      index2 = end + 1;
      continue;
    }
    index2++;
  }
  return segments;
}
function appendNativeWorkflowFormJsonPointer(path, pointer2, currentCulture) {
  if (pointer2 === null || pointer2.length === 0)
    return path;
  return (path ?? "") + parseNativeWorkflowFormLocationSegments(pointer2).map(function(segment) {
    return tryParseNativeCurrentCultureInt32(segment, currentCulture) !== null ? "[".concat(segment, "]") : nativeWorkflowFormJsonPath("", segment);
  }).join("");
}
var NativeWorkflowFormPropertyValidator = class {
  Operations;
  constructor(Operations) {
    this.Operations = Operations;
  }
  Error(code, path, message, fragment = null, schemaPath = null, suggestedFix = null) {
    return { Code: code, Path: path, Message: message, Fragment: fragment === null ? null : this.Operations.SerializeDefinitionNodeToElement(fragment, nativeAIJsonStorageOptions), SchemaPath: schemaPath, SuggestedFix: suggestedFix };
  }
  ValidateDocumentProperties(value, definitions, path, issues) {
    for (const [propertyName2, propertyValue] of nativeListObject(value)) {
      const definition = nativeListObject(definitions).get(propertyName2);
      if (!(definition instanceof NativeJsonDomObject) || propertyValue === null)
        continue;
      this.ValidateDefinition(propertyValue, definition, nativeWorkflowFormJsonPath(path, propertyName2), issues);
    }
  }
  ValidateProperty(value, definition, path) {
    const issues = [];
    if (value !== null)
      this.ValidateDefinition(value, definition, path, issues);
    return issues;
  }
  TryValidateEmbeddedSchema(schemaText, value) {
    return evaluateNativeEmbeddedSchema(schemaText, value, { hashContext: this.Operations.JsonDomHashContext });
  }
  AppendEmbeddedDiagnostic(issues, diagnostic2, path, value) {
    issues.push(this.Error(diagnostic2.code, appendNativeWorkflowFormJsonPointer(path, diagnostic2.instancePointer, this.Operations.CurrentCulture), diagnostic2.message, NativeFormJsonPointer.Get(value, diagnostic2.instancePointer, this.Operations.CurrentCulture) ?? value, diagnostic2.schemaPointer, diagnostic2.suggestedFix));
  }
  ValidateDefinition(value, definition, path, issues) {
    if (nativeListObject(definition).get("validateDeviceSlots")?.getValue(nativeJsonDomTypes.boolean) === true) {
      let slots;
      if (value instanceof NativeJsonDomArray && value.count >= 2 && value.count <= 4 && value.getAt(0) === null) {
        slots = (function* () {
          let index2 = 0;
          for (const item3 of value) {
            if (index2++ === 0)
              continue;
            yield ["[".concat(index2 - 1, "]"), item3];
          }
        })();
      } else if (value instanceof NativeJsonDomObject && value.count > 0 && [...value].every(function([key2]) {
        return key2 === "1" || key2 === "2" || key2 === "3";
      })) {
        slots = (function* () {
          for (const [key2, item3] of value)
            yield ["['".concat(key2, "']"), item3];
        })();
      } else {
        issues.push(this.Error("DEVICE_VALUE_INVALID", path, "Expected [null, desktopValue, tabletValue, mobileValue] or a device map keyed by 1, 2, 3.", value));
        return;
      }
      for (const [slot, item3] of slots) {
        if (item3 === null)
          continue;
        const slotPath = (path ?? "") + slot, slotSchema = definition.get("responsiveValueSchema");
        if (slotSchema instanceof NativeJsonDomObject)
          for (const diagnostic2 of this.TryValidateEmbeddedSchema(slotSchema.toJsonString(), item3))
            this.AppendEmbeddedDiagnostic(issues, diagnostic2, slotPath, item3);
        else
          this.ValidateScalar(item3, nativeListObject(definition.get("valueType")).getValue(nativeJsonDomTypes.string), definition, slotPath, issues);
      }
      return;
    }
    const properties2 = definition.get("properties");
    if (properties2 instanceof NativeJsonDomObject) {
      if (!(value instanceof NativeJsonDomObject)) {
        issues.push(this.Error("VALUE_TYPE_INVALID", path, "Expected an object.", value));
        return;
      }
      const required3 = definition.get("required");
      if (required3 instanceof NativeJsonDomArray)
        for (const name of required3) {
          const key2 = name instanceof NativeJsonDomValue ? name.tryGetValue(nativeJsonDomTypes.string) : null;
          if (key2?.success && key2.value !== null && value.get(key2.value) === null)
            issues.push(this.Error("PROPERTY_REQUIRED", nativeWorkflowFormJsonPath(path, key2.value), "Required setting is missing.", value));
        }
      this.ValidateDocumentProperties(value, properties2, path, issues);
      return;
    }
    const valueType2 = definition.get("valueType")?.getValue(nativeJsonDomTypes.string);
    if (valueType2 == null || isBuilderWhitespace(valueType2)) {
      issues.push(this.Error("SCHEMA_PROPERTY_INVALID", path, "A property definition must specify properties or valueType.", value));
      return;
    }
    if (definition.get("allowDevice")?.getValue(nativeJsonDomTypes.boolean) === true && value instanceof NativeJsonDomArray) {
      if (ordinalIgnoreCaseKey(valueType2) === "ARRAY")
        return;
      for (let index2 = 0; index2 < value.count; index2++) {
        const item3 = value.getAt(index2);
        if (item3 !== null)
          this.ValidateScalar(item3, valueType2, definition, "".concat(path, "[").concat(index2, "]"), issues);
      }
      return;
    }
    this.ValidateScalar(value, valueType2, definition, path, issues);
    if (definition.get("validateItems")?.getValue(nativeJsonDomTypes.boolean) === true) {
      const itemDefinition = definition.get("items");
      if (itemDefinition instanceof NativeJsonDomObject && value instanceof NativeJsonDomArray)
        for (let index2 = 0; index2 < value.count; index2++) {
          const item3 = value.getAt(index2);
          if (item3 !== null)
            this.ValidateDefinition(item3, itemDefinition, "".concat(path, "[").concat(index2, "]"), issues);
          else
            issues.push(this.Error("VALUE_TYPE_INVALID", "".concat(path, "[").concat(index2, "]"), "Expected a setting object."));
        }
    }
  }
  ValidateScalar(value, valueType2, definition, path, issues) {
    if (definition.get("isFormulaVars")?.getValue(nativeJsonDomTypes.boolean) === true && value instanceof NativeJsonDomObject) {
      let validReference = true;
      for (const key2 of ["exprType", "valueType", "id", "type", "name"]) {
        const node2 = value.get(key2), text36 = node2 instanceof NativeJsonDomValue ? node2.tryGetValue(nativeJsonDomTypes.string) : null;
        if (!text36?.success || text36.value === null || isBuilderWhitespace(text36.value)) {
          validReference = false;
          break;
        }
      }
      validReference = validReference && nativeListObject(value.get("type")).getValue(nativeJsonDomTypes.string) === "expr" && ["variable", "list_field", "application", "simple"].includes(nativeListObject(value.get("exprType")).getValue(nativeJsonDomTypes.string));
      if (!validReference) {
        issues.push(this.Error("FORMULA_VARIABLE_INVALID", path, "Expected a complete variable, List field, context, instance, or static reference object.", value));
        return;
      }
      if (valueType2 === "string")
        return;
    }
    const alternatives2 = definition.get("acceptedValueTypes");
    let matches6;
    if (alternatives2 instanceof NativeJsonDomArray) {
      matches6 = false;
      for (const type2 of alternatives2) {
        const name = type2 instanceof NativeJsonDomValue ? type2.tryGetValue(nativeJsonDomTypes.string) : null;
        if (name?.success && name.value !== null && (name.value === "string" ? value.getValueKind() === "String" : this.MatchesValueType(value, name.value))) {
          matches6 = true;
          break;
        }
      }
    } else
      matches6 = this.MatchesValueType(value, valueType2);
    if (!matches6) {
      issues.push(this.Error("VALUE_TYPE_INVALID", path, "Expected '".concat(valueType2 ?? "", "' but found '").concat(value.getValueKind().toLowerCase(), "'."), value));
      return;
    }
    if (ordinalIgnoreCaseKey(nativeListObject(valueType2)) === "ENUM") {
      const enumValues = definition.get("enum");
      if (enumValues instanceof NativeJsonDomObject) {
        const text36 = value.toJsonString();
        let start = 0, end = text36.length;
        while (start < end && text36[start] === '"')
          start++;
        while (end > start && text36[end - 1] === '"')
          end--;
        const actual = text36.slice(start, end);
        if (!this.MatchesEnumValue(enumValues, actual))
          issues.push(this.Error("ENUM_VALUE_INVALID", path, "Value '".concat(actual, "' is not one of the documented enum values."), value));
      }
    }
    const schemaText = definition.get("validationSchema")?.toJsonString() ?? definition.get("description")?.getValue(nativeJsonDomTypes.string);
    if (schemaText !== null && schemaText !== void 0 && trimBuilderWhitespace(schemaText).startsWith("{")) {
      const embeddedIssues = this.TryValidateEmbeddedSchema(schemaText, value);
      if (embeddedIssues.length > 0)
        for (const diagnostic2 of embeddedIssues) {
          const fragment = NativeFormJsonPointer.Get(value, diagnostic2.instancePointer, this.Operations.CurrentCulture);
          issues.push(this.Error(diagnostic2.code, appendNativeWorkflowFormJsonPointer(path, diagnostic2.instancePointer, this.Operations.CurrentCulture), diagnostic2.message, fragment ?? value, diagnostic2.schemaPointer, diagnostic2.suggestedFix));
        }
    }
  }
  MatchesEnumValue(enumValues, actual) {
    return enumValues.containsKey(actual) || enumValues.containsKey("{LayoutID}") && actual.length > 0 && !/[^0-9]/.test(actual);
  }
  MatchesValueType(value, valueType2) {
    switch (this.Operations.ToLowerInvariant(nativeListObject(valueType2))) {
      case "string":
        return value instanceof NativeJsonDomValue && ["String", "Number"].includes(value.getValueKind());
      case "number":
        return value instanceof NativeJsonDomValue && value.getValueKind() === "Number";
      case "boolean":
        return value instanceof NativeJsonDomValue && ["True", "False"].includes(value.getValueKind());
      case "array":
        return value instanceof NativeJsonDomArray;
      case "object":
        return value instanceof NativeJsonDomObject;
      case "enum":
        return value instanceof NativeJsonDomValue && ["String", "Number"].includes(value.getValueKind());
      default:
        return false;
    }
  }
};
function validateNativeWorkflowFormPropertyIssues(value, definition, path, operations) {
  return new NativeWorkflowFormPropertyValidator(operations).ValidateProperty(value, definition, path);
}

// dist/core/domains/form/native-workflow-form-frame.js
var frameEnum = {
  kind: "clr-enum",
  name: "Akmii.AIBuilder.Engine.Context.AIWorkflowFormContextFrameType",
  enumName: "AIWorkflowFormContextFrameType",
  underlying: "int32",
  flags: false,
  fields: [
    { name: "Request", value: 1n },
    { name: "Approve", value: 2n },
    { name: "PublicForm", value: 3n },
    { name: "Print", value: 4n },
    { name: "PrintV2", value: 5n }
  ],
  converter: { allowStrings: false, allowNumbers: true, namingPolicy: "none" }
};
var frameType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AIWorkflowFormContextFrame", constructorParameters: true, members: [
  { name: "Id", jsonName: "id", type: { kind: "string" } },
  { name: "Title", jsonName: "title", type: { kind: "string" } },
  { name: "Type", jsonName: "type", type: frameEnum }
] };
function readNativeWorkflowFormContextFrame(text36) {
  const value = deserializeNativeJson(text36, frameType, "context");
  return value === null ? null : {
    Id: value.Id,
    Title: value.Title,
    Type: Number(value.Type)
  };
}
function writeNativeWorkflowFormContextFrame(value) {
  return serializeNativeJson({ Id: value.Id, Title: value.Title, Type: BigInt(value.Type) }, frameType, "context");
}
function getInt32(value) {
  const raw3 = value.getRawText();
  if (value.valueKind !== "Number")
    throw new NativeJsonValueError("InvalidOperationException", "The requested operation requires an element of type 'Number', but the target element has type '".concat(value.valueKind, "'."), nativeJsonRethrowableExceptionSource);
  try {
    return deserializeNativeJson(raw3, { kind: "int32" });
  } catch (error2) {
    if (!(error2 instanceof NativeJsonSerializerError) || error2.exceptionType !== "JsonException")
      throw error2;
    throw new NativeJsonValueError("FormatException", "One of the identified items was in an invalid format.", nativeJsonAssemblyExceptionSource);
  }
}
function tryCreateNativeWorkflowFormContextFrame(definition) {
  const id10 = definition.valueKind === "Object" ? definition.tryGetProperty("id") : void 0;
  if (id10 === void 0)
    return null;
  const idText = id10.getString();
  if (idText === null)
    throw new NativeChildRuntimeError("AIExecutionStateException", "Workflow Form Context Frame definition id must be a non-empty string.", "AI_EXECUTION_INVALID_STATE");
  const title = definition.getProperty("title").getString();
  if (title === null)
    throw new NativeChildRuntimeError("AIExecutionStateException", "Workflow Form Context Frame definition title must be a non-empty string.", "AI_EXECUTION_INVALID_STATE");
  const type2 = getInt32(definition.getProperty("type"));
  if (!frameEnum.fields.some(function(field3) {
    return field3.value === BigInt(type2);
  }))
    throw new NativeChildRuntimeError("AIExecutionStateException", "Workflow Form Context Frame type '".concat(type2, "' is not supported."), "AI_EXECUTION_INVALID_STATE");
  return { Id: trimBuilderWhitespace(idText), Title: trimBuilderWhitespace(title), Type: type2 };
}

// dist/core/domains/list/native-layout-contract.js
var setting2 = function(Type, values3 = {}) {
  return { Type, Properties: null, RequiredProperties: null, AllowedIntegerValues: null, AllowedStringValues: null, DefaultValue: null, ...values3 };
};
var set = function(...values3) {
  return new Set(values3);
};
var nativeDataListNewsOtherFieldNames = set("CreatedBy", "Created", "Modified", "ModifiedBy");
var settings2 = /* @__PURE__ */ new Map([
  [100, /* @__PURE__ */ new Map([["Columns", setting2("object", { Properties: set("StartTime", "EndTime", "Title", "Description"), RequiredProperties: set("StartTime", "EndTime", "Title") })], ["Scope", setting2("integer", { AllowedIntegerValues: /* @__PURE__ */ new Set([2, 4, 8]) })]])],
  [102, /* @__PURE__ */ new Map([["Columns", setting2("object", { Properties: set("DateTime", "SubTitle", "Title", "Description"), RequiredProperties: set("DateTime", "Title") })], ["Scope", setting2("integer", { AllowedIntegerValues: /* @__PURE__ */ new Set([1, 2]) })]])],
  [998, /* @__PURE__ */ new Map([["Columns", setting2("integer", { DefaultValue: 2 })]])],
  [105, /* @__PURE__ */ new Map([["Scope", setting2("string", { AllowedStringValues: set("weeks", "month", "quarter", "year"), DefaultValue: "month" })]])]
]);
var viewProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(function([type2, value]) {
  return [Number(type2), new Set(value.view)];
}));
var extProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(function([type2, value]) {
  return [Number(type2), new Set(value.ext)];
}));
var requiredViewProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(function([type2, value]) {
  return [Number(type2), new Set(value.requiredView)];
}));
var requiredExtProperties = new Map(Object.entries(LAYOUT_CONTRACTS).map(function([type2, value]) {
  return [Number(type2), new Set(value.requiredExt)];
}));
var resources2 = new Map(Object.entries(LAYOUT_CONTRACTS).map(function([type2, value]) {
  return [Number(type2), value];
}));

// dist/core/domains/form/native-init-support.js
function invalidData2(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function readNativeFormRequiredString(control, name, description = "Form object") {
  if (control === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  const node2 = control.get(name);
  const result2 = node2 instanceof NativeJsonDomValue ? node2.tryGetValue(nativeJsonDomTypes.string) : null;
  return result2?.success && typeof result2.value === "string" && !isBuilderWhitespace(result2.value) ? result2.value : invalidData2("".concat(description, " must contain a non-empty ").concat(name, "."));
}
function projectNativeFormControlSummary(control) {
  const result2 = new NativeJsonDomObject(void 0, void 0, control.hashContext);
  result2.set("id", NativeJsonDomValue.create(readNativeFormRequiredString(control, "id"), nativeJsonDomTypes.string));
  result2.set("type", NativeJsonDomValue.create(readNativeFormRequiredString(control, "type"), nativeJsonDomTypes.string));
  for (const name of ["label", "nv_label", "binding"])
    result2.set(name, control.get(name)?.deepClone() ?? null);
  return result2;
}
function projectNativeFormControlSummaryTree(control) {
  const result2 = projectNativeFormControlSummary(control), source2 = control.get("children");
  if (source2 instanceof NativeJsonDomArray) {
    const children3 = new NativeJsonDomArray();
    for (const child2 of source2) {
      if (!(child2 instanceof NativeJsonDomObject))
        invalidData2("Control '".concat(readNativeFormRequiredString(control, "id"), "' contains a non-object child."));
      children3.add(projectNativeFormControlSummaryTree(child2));
    }
    result2.set("children", children3);
  }
  return result2;
}
function projectNativeFormControlDetails(control, recursiveChildren = false) {
  const result2 = new NativeJsonDomObject(void 0, void 0, control.hashContext);
  for (const [name, value] of control)
    if (name !== "children")
      result2.set(name, value?.deepClone() ?? null);
  const children3 = new NativeJsonDomArray(), source2 = control.get("children");
  if (source2 instanceof NativeJsonDomArray) {
    for (const child2 of source2) {
      if (!(child2 instanceof NativeJsonDomObject))
        invalidData2("Control '".concat(readNativeFormRequiredString(control, "id"), "' contains a non-object child."));
      children3.add(recursiveChildren ? projectNativeFormControlSummaryTree(child2) : projectNativeFormControlSummary(child2));
    }
  }
  result2.set("children", children3);
  return result2;
}
function readNativeDataListFormOptionalString(control, name) {
  if (control === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  const node2 = control.get(name);
  const value = node2 instanceof NativeJsonDomValue ? node2.tryGetValue(nativeJsonDomTypes.string) : null;
  return value?.success ? value.value : null;
}

// dist/core/domains/workflow/native-workflow-definitions.js
var ns4 = "Akmii.AIBuilder.Engine.Context.";
var string14 = { kind: "string" };
var int2 = { kind: "int32" };
var element3 = { kind: "json-element" };
var elements = { kind: "array", element: element3 };
var nativeScheduledWorkflowSettingsJsonType = { kind: "object", name: ns4 + "ScheduledWorkflowSettings", members: [
  { name: "TimeZone", jsonName: "TimeZone", type: string14, required: true },
  { name: "Times", jsonName: "Times", type: { kind: "array", element: string14 }, required: true },
  ...["StartDate", "EndDate", "Frequency"].map(function(name) {
    return { name, jsonName: name, type: string14, required: true };
  }),
  { name: "Interval", jsonName: "Interval", type: int2 },
  { name: "Values", jsonName: "Values", type: { kind: "array", element: string14 }, ignore: "null" },
  { name: "IsWorkday", jsonName: "IsWorkday", type: { kind: "boolean" } }
] };
var nativeWorkflowNoRuleInfoJsonType = { kind: "object", name: ns4 + "FormNoRuleInfo", members: [
  { name: "Prefix", jsonName: "Prefix", type: string14, required: true },
  ...["StartIndex", "CustomLength", "AutoIncrement"].map(function(name) {
    return { name, jsonName: name, type: int2 };
  })
] };
var nativeWorkflowFormDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowFormDefinition", members: [
  { name: "Id", jsonName: "id", type: string14, required: true },
  { name: "Type", jsonName: "type", type: int2 },
  { name: "Name", jsonName: "name", type: string14 },
  { name: "Title", jsonName: "title", type: string14, required: true },
  { name: "PageType", jsonName: "pagetype", type: int2 }
] };
var nativeWorkflowNodeStencilDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowNodeStencilDefinition", extensionData: "ExtensionData", members: [
  { name: "Id", jsonName: "id", type: string14, required: true }
] };
var nativeWorkflowNodePositionDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowNodePositionDefinition", constructorParameters: true, members: [
  { name: "X", jsonName: "x", type: { kind: "decimal" } },
  { name: "Y", jsonName: "y", type: { kind: "decimal" } }
] };
var nativeWorkflowNodeReferenceDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowNodeReferenceDefinition", constructorParameters: true, members: [
  { name: "Id", jsonName: "id", type: string14 },
  { name: "ResourceId", jsonName: "resourceid", type: string14 }
] };
var nativeWorkflowNodeDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowNodeDefinition", extensionData: "ExtensionData", members: [
  { name: "Id", jsonName: "id", type: string14, required: true },
  { name: "ResourceId", jsonName: "resourceid", type: string14, required: true },
  { name: "Stencil", jsonName: "stencil", type: nativeWorkflowNodeStencilDefinitionJsonType, required: true },
  { name: "Properties", jsonName: "properties", type: element3 },
  { name: "Position", jsonName: "position", type: nativeWorkflowNodePositionDefinitionJsonType },
  ...["Incoming", "Outgoing"].map(function(name) {
    return { name, jsonName: name.toLowerCase(), type: { kind: "array", element: nativeWorkflowNodeReferenceDefinitionJsonType } };
  }),
  { name: "Source", jsonName: "source", type: nativeWorkflowNodeReferenceDefinitionJsonType },
  { name: "Target", jsonName: "target", type: nativeWorkflowNodeReferenceDefinitionJsonType }
] };
var nativeWorkflowNodeGraphDefinitionJsonType = { kind: "object", name: ns4 + "WorkflowNodeGraphDefinition", members: [
  { name: "Nodes", jsonName: "nodes", type: { kind: "array", element: nativeWorkflowNodeDefinitionJsonType }, required: true }
] };
var bodyWriteType = { kind: "object", name: ns4 + "WorkflowDefinitionJson", extensionData: "ExtensionData", members: [
  { name: "Variables", jsonName: "variables", type: nativeWorkflowVariablesJsonType },
  { name: "PageUrls", jsonName: "pageurls", type: elements },
  { name: "Nodes", jsonName: "childshapes", type: elements },
  { name: "WorkflowType", jsonName: "workflowType", type: int2, ignore: "never", numberHandling: 0 },
  { name: "Graphver", jsonName: "graphver", type: int2, ignore: "never", numberHandling: 0 }
] };

// dist/core/domains/workflow/native-workflow-initialization.js
var infoType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AIWorkflowInfoContext", constructorParameters: true, members: [
  ...["Id", "Key", "Name", "Description"].map(function(name) {
    return { name, type: { kind: "string" } };
  }),
  { name: "WorkflowType", type: { kind: "int32" } }
] };

// dist/core/native-design-plan-json.js
var nativeDesignPlanJsonPolicy = resolveNativeJsonSerializerPolicy({
  ...resolveNativeJsonSerializerPolicy("web"),
  unmappedMemberHandling: "disallow",
  encoder: "storage",
  maxDepth: 224
});
var nativeDesignPlanHashPolicy = resolveNativeJsonSerializerPolicy({
  ...nativeDesignPlanJsonPolicy,
  encoder: "basic-latin"
});

// dist/core/domains/list/native-definition.js
var string15 = { kind: "string" };
var int327 = { kind: "int32" };
var long = { kind: "int64", longString: true };
var element4 = { kind: "json-element" };
var object22 = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    constructorParameters: false,
    extensionData: "AdditionalProperties",
    members: members2
  };
};
var nativeListRemindRuleInfoJsonType = object22("ListRemindRuleInfo", [
  { name: "ID", jsonName: "ID", type: long },
  { name: "CategoryID", jsonName: "CategoryID", type: { ...long, nullable: true }, ignore: "null" },
  { name: "Title", jsonName: "Title", type: string15, defaultValue: "" },
  { name: "SendType", jsonName: "SendType", type: int327, defaultValue: 1 },
  { name: "Type", jsonName: "Type", type: int327, defaultValue: 1 },
  ...["From", "Subject", "Content"].map(function(name) {
    return { name, jsonName: name, type: string15, defaultValue: "" };
  }),
  { name: "Rules", jsonName: "Rules", type: element4 },
  { name: "Receiver", jsonName: "Receiver", type: element4, ignore: "default" },
  { name: "Status", jsonName: "Status", type: int327 }
]);
var nativeListFlowMappingInfoJsonType = object22("ListFlowMappingInfo", [
  { name: "ID", jsonName: "ID", type: long },
  ...["Setting", "Title", "Description", "DefKey", "Ext1", "Ext2", "Ext3"].map(function(name) {
    return { name, jsonName: name, type: string15, defaultValue: "" };
  })
]);
var nativeDataListPublicFormInfoJsonType = object22("DataListPublicFormInfo", [
  { name: "ID", jsonName: "ID", type: long },
  { name: "Type", jsonName: "Type", type: int327 },
  ...["Name", "Desc"].map(function(name) {
    return { name, jsonName: name, type: string15, defaultValue: "" };
  }),
  { name: "Ext", jsonName: "Ext", type: element4, defaultValue: new NativeJsonElement("{}") },
  { name: "Status", jsonName: "Status", type: int327 },
  { name: "Resource", jsonName: "Resource", type: element4, defaultValue: new NativeJsonElement("{}") }
]);
var NativeDataListObjectWriteMode;
(function(NativeDataListObjectWriteMode2) {
  NativeDataListObjectWriteMode2[NativeDataListObjectWriteMode2["Create"] = 0] = "Create";
  NativeDataListObjectWriteMode2[NativeDataListObjectWriteMode2["Update"] = 1] = "Update";
  NativeDataListObjectWriteMode2[NativeDataListObjectWriteMode2["Delete"] = 2] = "Delete";
})(NativeDataListObjectWriteMode || (NativeDataListObjectWriteMode = {}));
var NativeDataListObjectKind;
(function(NativeDataListObjectKind2) {
  NativeDataListObjectKind2[NativeDataListObjectKind2["ListInfo"] = 0] = "ListInfo";
  NativeDataListObjectKind2[NativeDataListObjectKind2["Fields"] = 1] = "Fields";
  NativeDataListObjectKind2[NativeDataListObjectKind2["View"] = 2] = "View";
  NativeDataListObjectKind2[NativeDataListObjectKind2["Form"] = 3] = "Form";
  NativeDataListObjectKind2[NativeDataListObjectKind2["Notification"] = 4] = "Notification";
  NativeDataListObjectKind2[NativeDataListObjectKind2["WorkflowBundle"] = 5] = "WorkflowBundle";
  NativeDataListObjectKind2[NativeDataListObjectKind2["PublicForm"] = 6] = "PublicForm";
  NativeDataListObjectKind2[NativeDataListObjectKind2["SampleRecords"] = 7] = "SampleRecords";
})(NativeDataListObjectKind || (NativeDataListObjectKind = {}));

// dist/core/domains/form-report/native-field-samples.js
var recordName = "Akmii.AIBuilder.Engine.Tools.BuiltIn.FormReport.FormReportGetFieldSamplesTool";
var nativeFormReportFieldSampleMappingJsonType = {
  kind: "object",
  name: "".concat(recordName, "+Mapping"),
  constructorParameters: true,
  members: [{ name: "Type", type: { kind: "string" } }, { name: "LType", type: { kind: "string" } }]
};
var nativeFormReportFieldSampleEntryJsonType = {
  kind: "object",
  name: "".concat(recordName, "+Entry"),
  constructorParameters: true,
  members: [...nativeFormReportFieldSampleMappingJsonType.members, { name: "File", type: { kind: "string" } }, { name: "Description", type: { kind: "string" } }]
};
var nativeFormReportFieldSampleIndexJsonType = {
  kind: "object",
  name: "".concat(recordName, "+Index"),
  constructorParameters: true,
  members: [{ name: "Mappings", type: { kind: "array", element: nativeFormReportFieldSampleEntryJsonType } }]
};

// dist/core/domains/form/native-control-query.js
function invalidData3(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function invalidOperation(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
function readNativeFormDefinition(stateDefinition, owner, hashContext) {
  const definition = NativeJsonDomNode.parse(stateDefinition.getRawText(), void 0, {}, hashContext)?.asObject() ?? invalidData3("".concat(owner, " definition must contain a JSON object."));
  const formRoot2 = resolveNativeFormRoot(definition, owner);
  const controls3 = formRoot2.get("children")?.asArray() ?? invalidData3("".concat(owner, " definition must contain a children array."));
  return { Definition: definition, FormRoot: formRoot2, Controls: controls3 };
}
function resolveNativeFormRoot(definition, owner = "Form") {
  if (definition === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  const formDef = definition.get("formDef");
  if (formDef instanceof NativeJsonDomObject)
    return formDef;
  const formdef = definition.get("formdef");
  if (formdef instanceof NativeJsonDomObject)
    return formdef;
  if (definition.get("children") instanceof NativeJsonDomArray)
    return definition;
  return invalidData3("".concat(owner, " definition must contain a formDef/formdef object or a root children array."));
}
function findNativeFormControlLocation(definition, controlId) {
  const formRoot2 = resolveNativeFormRoot(definition);
  const controls3 = formRoot2.get("children")?.asArray() ?? invalidData3("Form definition must contain a children array.");
  return nativeFormFindById(nativeFormDomView(controls3), controlId, nativeFormDomView(formRoot2));
}
function findNativeFormControlIn(root, controlId, rootParent = null) {
  return nativeFormFindById(nativeFormDomView(root), controlId, rootParent === null ? void 0 : nativeFormDomView(rootParent));
}
function findNativeFormRequiredControl(controls3, formRoot2, controlId) {
  return findNativeFormControlIn(controls3, controlId, formRoot2) ?? invalidOperation("Form control '".concat(controlId, "' was not found."));
}
function readNativeFormParentId(parent, formRoot2) {
  const parentId = parent === null ? null : readNativeDataListFormOptionalString(parent, "id");
  if (parentId !== null && !isBuilderWhitespace(parentId))
    return parentId;
  const formId = readNativeDataListFormOptionalString(formRoot2, "id");
  return formId !== null && !isBuilderWhitespace(formId) ? formId : "formdef";
}

// dist/core/domains/list/native-default-view-fields.js
var columnType = { kind: "object", name: "DataListDefaultViewFields.Column", members: [
  ...["DisplayName", "FieldName", "FieldID"].map(function(name) {
    return { name, type: nativeJsonDomTypes.string.jsonType };
  }),
  { name: "Show", type: { kind: "boolean" } },
  { name: "Order", type: { kind: "int32" } },
  { name: "Type", type: { kind: "string" } },
  { name: "Mobile", type: { kind: "int32" } }
] };

// dist/core/domains/report/native-view-plan-json.js
var string16 = { kind: "string" };
var boolean6 = { kind: "boolean" };
var int328 = { kind: "int32" };
var element5 = { kind: "json-element", nullable: true };
var record36 = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.DesignPlans." + name,
    constructorParameters: true,
    members: members2
  };
};
var list3 = function(type2) {
  return { kind: "array", element: type2 };
};
var nativeReportViewSortJsonType = record36("ReportViewSort", [{ name: "FieldKey", type: string16 }, { name: "Descending", type: boolean6 }]);
var nativeReportViewReaderJsonType = record36("ReportViewReader", [
  { name: "Id", type: string16 },
  { name: "Name", type: string16 },
  { name: "Type", type: int328 },
  { name: "CurrentApplicationGroup", type: boolean6 }
]);
var nativeReportViewSettingJsonType = record36("ReportViewSetting", [{ name: "Path", type: string16 }, { name: "Value", type: element5 }, { name: "FieldKey", type: string16 }]);
var nativeReportViewFilterConditionJsonType = record36("ReportViewFilterCondition", [
  { name: "FieldKey", type: string16 },
  { name: "Operator", type: string16 },
  { name: "Value", type: element5 },
  { name: "Expression", type: string16 },
  { name: "Pre", type: string16, defaultValue: "and" }
]);
var nativeReportViewFilterGroupJsonType = record36("ReportViewFilterGroup", [{ name: "Pre", type: string16 }, { name: "Conditions", type: list3(nativeReportViewFilterConditionJsonType) }]);
var nativeReportViewFilterTermJsonType = record36("ReportViewFilterTerm", [{ name: "Condition", type: nativeReportViewFilterConditionJsonType }, { name: "Group", type: nativeReportViewFilterGroupJsonType }]);
var nativeReportViewPlanJsonType = record36("ReportViewPlan", [
  { name: "Type", type: int328 },
  { name: "Title", type: string16 },
  { name: "IsDefault", type: boolean6 },
  { name: "Requirement", type: string16 },
  { name: "LayoutId", type: string16, constructorParameter: false },
  { name: "Fields", type: list3(string16), constructorParameter: false },
  { name: "Sort", type: list3(nativeReportViewSortJsonType), constructorParameter: false },
  { name: "IsItemPerm", type: { kind: "boolean", nullable: true }, constructorParameter: false },
  { name: "Read", type: list3(nativeReportViewReaderJsonType), constructorParameter: false },
  { name: "Filter", type: list3(nativeReportViewFilterTermJsonType), constructorParameter: false },
  { name: "Settings", type: list3(nativeReportViewSettingJsonType), constructorParameter: false }
]);
var nativeReportViewPlansJsonType = list3(nativeReportViewPlanJsonType);

// dist/core/domains/form/native-control-presentation.js
function requiredControl(control) {
  if (control === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  return control;
}
function commonAttributes(control) {
  control = requiredControl(control);
  const currentAttrs = control.get("attrs");
  const attrs = currentAttrs instanceof NativeJsonDomObject ? currentAttrs : new NativeJsonDomObject(void 0, void 0, control.hashContext);
  control.set("attrs", attrs);
  const currentCommon = attrs.get("common");
  const common = currentCommon instanceof NativeJsonDomObject ? currentCommon : new NativeJsonDomObject(void 0, void 0, attrs.hashContext);
  attrs.set("common", common);
  return { Attrs: attrs, Common: common };
}
function applyNativeFormControlPresentationDefaults(control, placeholder = null, nvLabel = null) {
  const { Attrs: attrs, Common: common } = commonAttributes(control);
  if (common.get("margin") === null)
    common.set("margin", new NativeJsonDomArray([null, new NativeJsonDomObject(["top", "right", "bottom", "left"].map(function(name) {
      return [name, NativeJsonDomValue.create(0, nativeJsonDomTypes.int32)];
    }), void 0, common.hashContext)]));
  if (placeholder !== null)
    attrs.set("placeholder", NativeJsonDomValue.create(placeholder, nativeJsonDomTypes.string));
  if (nvLabel !== null)
    control.set("nv_label", NativeJsonDomValue.create(nvLabel, nativeJsonDomTypes.string));
}
function setNativeFormControlOneRow(control, preserveDesktopPosition = false) {
  const { Common: common } = commonAttributes(control);
  const currentGrid = common.get("grid");
  const grid = currentGrid instanceof NativeJsonDomObject ? currentGrid : new NativeJsonDomObject(void 0, void 0, common.hashContext);
  common.set("grid", grid);
  const currentPosition = grid.get("position");
  const position = currentPosition instanceof NativeJsonDomArray ? currentPosition : new NativeJsonDomArray();
  while (position.count < 2)
    position.add(null);
  if (!preserveDesktopPosition || position.getAt(1) == null)
    position.setAt(1, new NativeJsonDomObject([
      ["type", NativeJsonDomValue.create("2", nativeJsonDomTypes.string)],
      ["cStart", NativeJsonDomValue.create(1, nativeJsonDomTypes.int32)],
      ["cEnd", NativeJsonDomValue.create(-1, nativeJsonDomTypes.int32)]
    ], void 0, grid.hashContext));
  grid.set("position", position);
}

// dist/core/domains/list/native-field-rules.js
var fileExtensionCategories = new Map([
  ["doc", "word"],
  ["docx", "word"],
  ["xls", "excel"],
  ["xlsx", "excel"],
  ["ppt", "ppt"],
  ["pptx", "ppt"],
  ["pdf", "pdf"],
  ["jpg", "img"],
  ["jpeg", "img"],
  ["png", "img"],
  ["gif", "img"],
  ["webp", "img"],
  ["mp4", "video"],
  ["mov", "video"],
  ["avi", "video"],
  ["mkv", "video"],
  ["mp3", "audio"],
  ["wav", "audio"],
  ["aac", "audio"],
  ["flac", "audio"]
].map(function([extension3, category4]) {
  return [ordinalIgnoreCaseKey(extension3), category4];
}));
var fieldRuleMembers = [];
var fieldRuleContractType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListFieldRuleContract", constructorParameters: true, members: fieldRuleMembers };
fieldRuleMembers.push({ name: "Name", jsonName: "name", type: { kind: "string" } }, { name: "ValueType", jsonName: "valueType", type: { kind: "string" } }, { name: "Description", jsonName: "description", type: { kind: "string" } }, { name: "EnumValues", jsonName: "enumValues", type: { kind: "array", element: { kind: "string" } } }, { name: "Properties", jsonName: "properties", type: { kind: "array", element: fieldRuleContractType } });

// dist/core/domains/list/native-form-definition-validator.js
function invalidState(message) {
  throw new NativeChildRuntimeError("AIExecutionStateException", message, "AI_EXECUTION_INVALID_STATE");
}
function argumentNull(parameter) {
  throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter '".concat(parameter, "')"), null, parameter);
}
function requireFormValue(value, property2) {
  if (value === null || isBuilderWhitespace(value))
    invalidState("".concat(property2, " is required."));
}
function validateAllNativeDataListForms(forms, savedForms) {
  if (forms === null)
    argumentNull("forms");
  const ids = /* @__PURE__ */ new Set();
  for (const form3 of forms) {
    requireFormValue(nativeListObject(form3).LayoutId, "forms[].LayoutID");
    if (ids.has(nativeListObject(form3).LayoutId))
      invalidState("Duplicate form LayoutID '".concat(nativeListObject(form3).LayoutId ?? "", "'."));
    ids.add(nativeListObject(form3).LayoutId);
    if (nativeListObject(form3).Type !== 1)
      invalidState("forms[].Type must be 1.");
    if (nativeListObject(form3).LayoutView.valueKind !== "Object")
      invalidState("forms[].LayoutView must be a JSON object.");
    const saved = savedForms?.find(function(value) {
      return value?.LayoutId === nativeListObject(form3).LayoutId;
    });
    if (!saved && (nativeListObject(form3).IsDefault || nativeListObject(form3).IsItemPerm))
      invalidState("Form '".concat(nativeListObject(form3).LayoutId, "' must have IsDefault and IsItemPerm set to false."));
    if (saved && (nativeListObject(form3).IsDefault !== saved.IsDefault || nativeListObject(form3).IsItemPerm !== saved.IsItemPerm))
      invalidState("Form '".concat(nativeListObject(form3).LayoutId, "' must preserve its saved IsDefault and IsItemPerm values."));
  }
}

// dist/core/domains/form/native-control-build.js
function argument3(message) {
  throw new NativeChildRuntimeError("ArgumentException", message);
}
function invalidData4(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function invalidOperation2(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
function nullReference2() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
function validateNativeFormControlTypeName(type2) {
  if (type2 === null || isBuilderWhitespace(type2) || type2.includes("/") || type2.includes("\\") || type2 === "." || type2 === "..")
    argument3("'".concat(type2 ?? "", "' is not a valid control type."));
}
function isNativeFormAnalyticsControlType(type2) {
  return ["pie-chart", "line-chart", "bar-chart", "dashboard-chart", "funnel-chart", "colorblock-chart", "summary", "pivot-table"].includes(type2);
}
function resolveNativeFormControlAgentType(type2) {
  if (isNativeFormAnalyticsControlType(type2))
    invalidOperation2("Workflow Forms do not support analytics/chart controls. Use a Dashboard or List Form instead.");
  return type2 === "list" ? "WorkflowSublistControlAgent" : type2 === "gantt" ? "WorkflowGanttControlAgent" : "FormControlAgent";
}
function nativeFormSchemaTypesContain(types2, type2) {
  for (const node2 of types2)
    if (node2?.getValue(nativeJsonDomTypes.string) === type2)
      return true;
  return false;
}
function optionalElementString(value, name) {
  const property2 = value.tryGetProperty(name);
  if (property2?.valueKind !== "String")
    return null;
  const text36 = trimBuilderWhitespace(property2.getString());
  return text36.length > 0 ? text36 : null;
}
function parseNativeFormControlRequest(definition) {
  const typeElement = definition.valueKind === "Object" ? definition.tryGetProperty("type") : void 0;
  if (typeElement?.valueKind !== "String" || isBuilderWhitespace(typeElement.getString()))
    argument3("Each control must specify a non-empty type.");
  let properties2 = null;
  const propertyElements = definition.tryGetProperty("properties");
  if (propertyElements !== void 0) {
    if (propertyElements.valueKind !== "Array")
      argument3("Control properties must be an array.");
    properties2 = [];
    for (const property2 of propertyElements.enumerateArray()) {
      const path = property2.valueKind === "Object" ? property2.tryGetProperty("path") : void 0;
      if (path?.valueKind !== "String" || isBuilderWhitespace(path.getString()))
        argument3("Each control property must specify a non-empty path and exactly one of value or requirement.");
      const value = property2.tryGetProperty("value"), requirement2 = property2.tryGetProperty("requirement"), direct2 = property2.tryGetProperty("formulaDirectSource");
      const hasValue = value !== void 0, hasRequirement = requirement2?.valueKind === "String" && !isBuilderWhitespace(requirement2.getString()), hasDirect = direct2?.valueKind === "Object";
      if (Number(hasValue) + Number(hasRequirement) + Number(hasDirect) !== 1)
        argument3("Each control property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.");
      properties2.push({ Path: path.getString(), Value: hasValue ? value.clone() : null, Requirement: hasRequirement ? trimBuilderWhitespace(requirement2.getString()) : null, FormulaDirectSource: hasDirect ? direct2.clone() : null });
    }
  }
  const requirement = definition.tryGetProperty("requirement");
  const type2 = canonicalFormControlType(trimBuilderWhitespace(typeElement.getString()));
  validateNativeFormControlTypeName(type2);
  return {
    Type: type2,
    Properties: properties2,
    Requirement: requirement?.valueKind === "String" ? trimBuilderWhitespace(requirement.getString()) : null,
    Placeholder: optionalElementString(definition, "placeholder"),
    NvLabel: optionalElementString(definition, "nv_label")
  };
}
var propertyContractType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.FormControlPropertyContract", constructorParameters: true, members: [
  { name: "ValueType", type: { kind: "string" } },
  { name: "Required", type: { kind: "boolean" } },
  { name: "AllowDevice", type: { kind: "boolean" } },
  { name: "IsFormula", type: { kind: "boolean" } },
  { name: "IsCode", type: { kind: "boolean" } },
  { name: "AcceptedValueTypes", type: { kind: "array", element: { kind: "string" } } }
] };
var encode = function(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
};
var getBoolean = function(property2, name) {
  return property2.get(name)?.getValue(nativeJsonDomTypes.boolean) === true;
};
function addPropertyContracts(properties2, path, definition) {
  if (!(definition instanceof NativeJsonDomObject))
    return;
  if (definition.get("valueType") !== null || getBoolean(definition, "isKeyAttribute") || getBoolean(definition, "requiredForBuild") || getBoolean(definition, "isFormula") || getBoolean(definition, "isCode")) {
    const valueType2 = definition.get("valueType"), value = valueType2 instanceof NativeJsonDomValue ? valueType2.tryGetValue(nativeJsonDomTypes.string) : null;
    const required3 = getBoolean(definition, "requiredForBuild"), allowDevice = getBoolean(definition, "allowDevice"), isFormula = getBoolean(definition, "isFormula"), isCode = getBoolean(definition, "isCode");
    const accepted = definition.get("acceptedValueTypes")?.asArray();
    const acceptedValueTypes = accepted === void 0 ? null : [...accepted].map(function(item3) {
      return item3 === null ? nullReference2() : item3.getValue(nativeJsonDomTypes.string);
    });
    properties2.add(path, { ValueType: value?.success ? value.value : null, Required: required3, AllowDevice: allowDevice, IsFormula: isFormula, IsCode: isCode, AcceptedValueTypes: acceptedValueTypes });
  }
  const nested2 = definition.get("properties");
  if (nested2 instanceof NativeJsonDomObject)
    for (const [name, node2] of nested2)
      addPropertyContracts(properties2, "".concat(path, "/").concat(encode(name)), node2);
}
function parseNativeFormControlBuildContract(type2, content, path, hashContext) {
  const schema3 = NativeJsonDomNode.parse(content, void 0, {}, hashContext)?.asObject() ?? invalidData4("Control Schema '".concat(path, "' must contain a JSON object."));
  const types2 = schema3.get("control_types") ?? nullReference2();
  if (!nativeFormSchemaTypesContain(types2.asArray(), type2))
    invalidData4("Control Schema '".concat(path, "' does not declare control type '").concat(type2, "'."));
  const configurations = schema3.get("configurations")?.asObject() ?? invalidData4("Control Schema '".concat(path, "' must contain a configurations object."));
  const properties2 = new NativeJsonDictionary(propertyContractType);
  for (const [name, node2] of configurations) {
    if (name === "attrs") {
      const nested2 = node2?.get("properties")?.asObject();
      if (nested2 !== void 0)
        for (const [key2, value] of nested2)
          addPropertyContracts(properties2, "/attrs/".concat(encode(key2)), value);
    } else
      addPropertyContracts(properties2, "/".concat(encode(name)), node2);
  }
  return { Type: type2, Properties: properties2 };
}
var isNativeFormAgentProperty = function(rule) {
  return rule.IsCode || rule.IsFormula;
};
function matchesValueType(value, valueType2) {
  switch (valueType2) {
    case "string":
      return value.valueKind === "String";
    case "boolean":
      return value.valueKind === "True" || value.valueKind === "False";
    case "number":
      return value.valueKind === "Number";
    case "array":
      return value.valueKind === "Array";
    default:
      return true;
  }
}
function validateValueType(value, path, rule, controlType2) {
  if (rule.AllowDevice) {
    if (value.valueKind !== "Array")
      argument3("Control type '".concat(controlType2, "' property '").concat(path, "' must be a device-specific array value."));
    for (const device of value.enumerateArray())
      if (device.valueKind !== "Null" && !matchesValueType(device, rule.ValueType))
        argument3("Control type '".concat(controlType2, "' property '").concat(path, "' contains a device value that must be a ").concat(rule.ValueType ?? "", " value."));
    return;
  }
  if (!matchesValueType(value, rule.ValueType) && rule.AcceptedValueTypes?.some(function(type2) {
    return matchesValueType(value, type2);
  }) !== true)
    argument3("Control type '".concat(controlType2, "' property '").concat(path, "' must be a ").concat(rule.ValueType ?? "", " value."));
}
function applyNativeFormControlOverrides(control, overrides2, contract3, hashContext, requireAllRequiredProperties = true) {
  const provided = /* @__PURE__ */ new Set();
  for (const property2 of overrides2) {
    if (["/id", "/type", "/children"].includes(property2.Path) || property2.Path.startsWith("/children/"))
      argument3("Control identity and children must be changed with the dedicated structural Tools.");
    const rule = contract3.Properties.get(property2.Path) ?? { ValueType: null, Required: false, AllowDevice: false, IsFormula: false, IsCode: false, AcceptedValueTypes: null };
    if (isNativeFormAgentProperty(rule) && property2.Requirement === null && property2.FormulaDirectSource === null)
      argument3("Control property '".concat(property2.Path, "' must use requirement or a supported direct Formula source so its specialist value can be generated."));
    if (provided.has(property2.Path))
      argument3("Control type '".concat(contract3.Type, "' has duplicate property path '").concat(property2.Path, "'."));
    provided.add(property2.Path);
    if (property2.Requirement === null && property2.FormulaDirectSource === null) {
      const value = property2.Value ?? invalidOperation2("Control property '".concat(property2.Path, "' has no fixed value."));
      validateValueType(value, property2.Path, rule, contract3.Type);
      NativeFormJsonPointer.SetElement(control, property2.Path, value, hashContext);
    }
  }
  if (!requireAllRequiredProperties)
    return;
  const missing2 = [...contract3.Properties].filter(function([path, rule]) {
    return rule.Required && !provided.has(path);
  }).map(function([path]) {
    return path;
  });
  if (missing2.length > 0)
    argument3("Control type '".concat(contract3.Type, "' requires properties: ").concat(missing2.join(", "), "."));
}
function publishNativeFormControlNode(node2) {
  return new NativeJsonElement(serializeNativeFormDefinition(nativeFormDomView(node2)), { maxDepth: 224 });
}
function buildNativeFormCodeInitialDefinition(control, propertyPath2, culture) {
  const existing = NativeFormJsonPointer.Get(control, propertyPath2, culture), value = existing instanceof NativeJsonDomValue ? existing.tryGetValue(nativeJsonDomTypes.string) : null;
  return new NativeJsonElement(serializeNativeJson({ codeType: "component", language: "typescriptreact", code: value?.success ? value.value ?? "" : "", documentVersion: 0 }, {
    kind: "object",
    name: "System.Object",
    members: [
      { name: "codeType", type: { kind: "string" } },
      { name: "language", type: { kind: "string" } },
      { name: "code", type: { kind: "string" } },
      { name: "documentVersion", type: { kind: "int32" } }
    ]
  }, "context"), { maxDepth: 224 });
}
function buildNativeFormFormulaInitialDefinition(control, propertyPath2, culture) {
  const existing = NativeFormJsonPointer.Get(control, propertyPath2, culture);
  if (existing === null)
    return null;
  const value = publishNativeFormControlNode(existing);
  return value.valueKind === "Array" && value.getArrayLength() > 0 ? value : null;
}

// dist/core/domains/form/native-control-replacement.js
function nullReference3() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
function requiredSource(source2) {
  if (source2 === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
  return source2;
}
function applyNativeFormControlRunContextDefaults(control, runContext) {
  if (control === null)
    nullReference3();
  if (control.get("type")?.getValue(nativeJsonDomTypes.string) !== "currency")
    return;
  const attrs = control.get("attrs");
  if (!(attrs instanceof NativeJsonDomObject))
    return;
  const existing = readNativeDataListFormOptionalString(attrs, "currencyCode");
  if (existing !== null && !isBuilderWhitespace(existing))
    return;
  const currency = runContext.get("currency");
  if (currency?.valueKind !== "String" || isBuilderWhitespace(currency.getString()))
    return;
  attrs.set("currencyCode", NativeJsonDomValue.create(trimBuilderWhitespace(currency.getString()), nativeJsonDomTypes.string));
}
function requiredNativeFormControlVariableType(type2) {
  switch (type2) {
    case "input":
    case "textarea":
    case "richtext":
    case "checkbox":
    case "radio":
    case "hyperlink":
    case "tag":
      return "text";
    case "input_number":
    case "currency":
    case "percent":
    case "rate":
      return "number";
    case "switch":
      return "boolean";
    case "datepicker":
    case "daterange":
    case "time":
      return "date";
    case "calculated":
      return "any";
    case "location-picker":
      return "location";
    case "signer":
      return "signature";
    case "file-upload":
      return "file";
    case "icon-upload":
      return "img";
    case "identity-picker":
      return "user";
    case "organization-picker":
      return "groupselect";
    case "cost-center-picker":
      return "costcenter";
    case "metadata":
    case "mutiple-metadata":
    case "list":
      return type2;
    case "lookup":
    case "lookup-list":
      return "lookup";
    case "search-filter":
    case "select-filter":
    case "check-filter":
    case "radio-filter":
    case "range-filter":
    case "check-range":
    case "date-filter":
    case "relative-period":
    case "hierarchy-filter":
    case "sorting-filters":
      return "filter";
    default:
      return null;
  }
}
function validateNativeFormControlWorkflowBinding(variables6, owner, property2, requiredType) {
  if (variables6 === null || requiredType === null)
    return null;
  const binding3 = readNativeDataListFormOptionalString(owner, property2);
  if (binding3 === null || isBuilderWhitespace(binding3))
    return { Code: "control_binding_required", Message: "'".concat(property2, "' requires a compatible '").concat(requiredType, "' variable.") };
  if (requiredType === "filter") {
    const id10 = binding3.startsWith("__filter_") ? binding3.slice(9) : binding3;
    return requiredSource(variables6.Filters).some(function(value) {
      return value === null ? nullReference3() : value.Id === id10;
    }) ? null : { Code: "control_binding_invalid", Message: "Filter variable '".concat(binding3, "' is unavailable.") };
  }
  if (binding3.startsWith("__temp_"))
    return requiredSource(variables6.TemporaryVariables).some(function(value) {
      return value === null ? nullReference3() : value.Id === binding3.slice(7);
    }) ? null : { Code: "control_binding_invalid", Message: "Temporary variable '".concat(binding3, "' is unavailable.") };
  let variable5 = null;
  for (const value of requiredSource(variables6.Basic)) {
    if (value === null)
      nullReference3();
    if (value.Id === binding3) {
      variable5 = value;
      break;
    }
  }
  if (variable5 === null)
    return { Code: "control_binding_invalid", Message: "Binding '".concat(binding3, "' requires a trusted '").concat(requiredType, "' variable.") };
  return requiredType === "any" || variable5.Type === requiredType ? null : { Code: "control_binding_type_mismatch", Message: "Variable '".concat(binding3, "' has type '").concat(variable5.Type ?? "", "'; the replacement requires '").concat(requiredType, "'. Supply another compatible variable.") };
}
function prepareNativeFormControlReplacement(existing, initial, schema3, variables6, hashContext) {
  const replacement = NativeJsonDomNode.parse(initial.getRawText(), void 0, {}, hashContext) ?? nullReference3();
  const object24 = replacement.asObject(), typeNode = object24.get("type") ?? nullReference3();
  const type2 = typeNode.getValue(nativeJsonDomTypes.string);
  const configurations = schema3.get("configurations"), properties2 = configurations instanceof NativeJsonDomObject ? configurations : new NativeJsonDomObject(void 0, void 0, hashContext);
  object24.remove("binding");
  if (type2 === "daterange")
    (object24.get("attrs") ?? nullReference3()).asObject().remove("binding-date-range");
  const binding3 = properties2.containsKey("binding") ? existing.get("binding") : null;
  if (binding3 instanceof NativeJsonDomValue) {
    object24.set("binding", binding3.deepClone());
    if (validateNativeFormControlWorkflowBinding(variables6, object24, "binding", requiredNativeFormControlVariableType(type2)) !== null)
      object24.remove("binding");
  }
  for (const property2 of ["label", "nv_label", "displayLabel", "readonly"])
    if (property2 === "nv_label" || properties2.containsKey(property2)) {
      const value = existing.get(property2);
      if (value !== null)
        object24.set(property2, value.deepClone());
    }
  const parentCol = existing.get("parentCol");
  if (parentCol !== null)
    object24.set("parentCol", parentCol.deepClone());
  const common = existing.get("attrs")?.get("common");
  if (common != null)
    (object24.get("attrs") ?? nullReference3()).set("common", common.deepClone());
  return publishNativeFormControlNode(object24);
}

// dist/core/domains/list/native-definition-validation.js
var nativeListDefinitionComparisonOptions = Object.freeze({ ...resolveNativeJsonSerializerPolicy("context"), defaultIgnoreCondition: "when-writing-default" });
var long2 = { kind: "int64" };
var int3 = { kind: "int32" };
var text12 = { kind: "string" };
var triggerMembers = [{ name: "Id", type: long2 }, { name: "CategoryId", type: { ...long2, nullable: true } }, ...["Type", "SendType", "Status"].map(function(name) {
  return { name, type: int3 };
})];
var nativeListTriggerBindingJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListDefinitionValidator+TriggerBinding", constructorParameters: true, members: triggerMembers };
var nativeListReminderMetadataJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListDefinitionValidator+ReminderMetadata", constructorParameters: true, members: [
  triggerMembers[0],
  { name: "Title", type: text12 },
  ...triggerMembers.slice(1, 4),
  ...["From", "Subject", "Content"].map(function(name) {
    return { name, type: text12 };
  }),
  triggerMembers[4]
] };

// dist/core/domains/form/native-legacy-control.js
var scalar2 = function(value, hashContext) {
  return NativeJsonDomValue.create(value, typeof value === "string" ? nativeJsonDomTypes.string : typeof value === "boolean" ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32, void 0, hashContext);
};
function invalidData5(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function prepareNativeLegacyFormControlForEdit(source2, operations) {
  const control = nativeListObject(source2).deepClone().asObject(), type2 = control.get("type")?.getValue(nativeJsonDomTypes.string) ?? "", canonical = canonicalFormControlType(type2);
  if (type2 === canonical)
    return control;
  const attrs = control.get("attrs");
  if (!(attrs instanceof NativeJsonDomObject))
    invalidData5("Legacy control '".concat(type2, "' must contain attrs."));
  control.set("type", scalar2(canonical, control.hashContext));
  if (type2 === "select")
    attrs.set("displayStyle", scalar2("dropdown", attrs.hashContext));
  else if (type2 === "file") {
    control.set("displayLabel", scalar2(false, control.hashContext));
    attrs.set("file_multiple", scalar2(true, attrs.hashContext));
    attrs.set("file_upload_type", scalar2("uploadAttachment", attrs.hashContext));
  } else if (type2 === "table")
    upgradeTable2(attrs, operations);
  return control;
}
function truthy2(value, operations) {
  if (value === null)
    return false;
  switch (value.getValueKind()) {
    case "False":
    case "Null":
      return false;
    case "String":
      return nativeListObject(value.getValue(nativeJsonDomTypes.string)).length > 0;
    case "Number":
      return operations.ParseInvariantDouble(value.toJsonString()) !== 0;
    default:
      return true;
  }
}
function fallback2(value, defaultValue2, operations) {
  return truthy2(value, operations) ? nativeListObject(value).deepClone() : defaultValue2;
}
function trackCount2(value, operations) {
  if (!truthy2(value, operations))
    return 3;
  const count2 = value instanceof NativeJsonDomValue ? value.tryGetValue(nativeJsonDomTypes.int32) : null;
  if (count2?.success && count2.value > 0 && count2.value <= 1e3)
    return count2.value;
  return invalidData5("Legacy table row and column counts must be positive integers up to 1000.");
}
function upgradeTable2(attrs, operations) {
  if (truthy2(attrs.get("ver"), operations))
    return;
  const hash = attrs.hashContext, columns = trackCount2(attrs.get("table-col"), operations), rows5 = trackCount2(attrs.get("table-row"), operations);
  const border = nativeListObject(attrs.get("table-borders")?.deepClone() ?? scalar2(63, hash)), noBorder = border.toString() === "0";
  const width = noBorder ? nativeListObject(scalar2(0, hash)) : fallback2(attrs.get("line-width"), nativeListObject(scalar2(1, hash)), operations);
  const style = noBorder ? "none" : fallback2(attrs.get("line-type"), nativeListObject(scalar2("solid", hash)), operations).toString();
  const borderType = style === "solid" ? "1" : style === "double" ? "2" : style === "dotted" ? "3" : style === "dashed" ? "4" : "0";
  const edgeWidths = new NativeJsonDomObject(void 0, void 0, hash);
  for (const edge of ["top", "right", "bottom", "left"])
    edgeWidths.set(edge, width.deepClone());
  const tableStyle = new NativeJsonDomObject(void 0, void 0, hash);
  tableStyle.set("table-text-align", fallback2(attrs.get("table-text-align"), nativeListObject(scalar2("left", hash)), operations));
  tableStyle.set("bgcolor", fallback2(attrs.get("background-color"), nativeListObject(scalar2("inherit", hash)), operations));
  tableStyle.set("border-width", new NativeJsonDomArray([null, edgeWidths], void 0, hash));
  tableStyle.set("border", scalar2(border.toString(), hash));
  tableStyle.set("border-type", scalar2(borderType, hash));
  tableStyle.set("border-color", fallback2(attrs.get("sketchpicker"), nativeListObject(scalar2("#000000", hash)), operations));
  const widthsValue = attrs.get("table-width"), widths = widthsValue instanceof NativeJsonDomArray ? widthsValue : null, heightsValue = attrs.get("table-min-height"), heights = heightsValue instanceof NativeJsonDomArray ? heightsValue : null;
  const columnTracks = new NativeJsonDomArray(void 0, void 0, hash), rowTracks = new NativeJsonDomArray(void 0, void 0, hash);
  for (let index2 = 0; index2 < columns; index2++) {
    const value = widths === null ? scalar2(Math.trunc(100 / columns), hash) : index2 < widths.count ? widths.getAt(index2) : null;
    columnTracks.add(truthy2(value, operations) ? new NativeJsonDomObject([["value", nativeListObject(value).deepClone()], ["unit", scalar2("%", hash)]], void 0, hash) : null);
  }
  for (let index2 = 0; index2 < rows5; index2++) {
    const value = heights !== null && index2 < heights.count ? heights.getAt(index2) : null;
    rowTracks.add(new NativeJsonDomObject([["value", fallback2(value, nativeListObject(scalar2(30, hash)), operations)], ["unit", scalar2("px", hash)]], void 0, hash));
  }
  attrs.set("ver", scalar2(1, hash));
  attrs.set("style", tableStyle);
  attrs.set("table-merges", attrs.get("table-merges")?.deepClone() ?? new NativeJsonDomObject(void 0, void 0, hash));
  attrs.set("columns", new NativeJsonDomObject([["1", new NativeJsonDomObject([["list", columnTracks]], void 0, hash)]], void 0, hash));
  attrs.set("rows", new NativeJsonDomObject([["1", new NativeJsonDomObject([["list", rowTracks]], void 0, hash)]], void 0, hash));
}

// dist/core/domains/form/native-control-schema-references.js
function readNativeControlSchemaMarkers(definition) {
  const markers = new NativeJsonDomObject(void 0, void 0, definition?.hashContext);
  for (const name of ["isControlValidation", "isControlEvent", "eventType", "displayRuleType", "isDataFilter", "schemaRef", "isFormulaVars"]) {
    const value = nativeListObject(definition).get(name);
    if (value !== null)
      markers.set(name, value.deepClone());
  }
  return markers;
}

// dist/core/domains/list/native-initialize.js
var defaultLayoutType = { kind: "object", name: "ListInitializeTool.DefaultLayoutView", members: [
  ...["add", "edit", "view"].map(function(name) {
    return { name, type: { kind: "string" } };
  }),
  { name: "opentype", type: { kind: "object", name: "ListInitializeTool.OpenType", members: [{ name: "view", type: { kind: "string" } }] } },
  { name: "modalsize", type: { kind: "object", name: "ListInitializeTool.ModalSize", members: ["view", "add", "edit"].map(function(name) {
    return { name, type: { kind: "int32" } };
  }) } }
] };

// dist/core/domains/form/native-collection-field-display.js
var nativeCollectionDisplayFieldJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.CollectionDisplayField",
  constructorParameters: true,
  members: ["FieldName", "Label", "Type", "Kind"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};
var nativeCollectionStatusStyleJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.CollectionStatusStyle",
  constructorParameters: true,
  members: ["Value", "Tone"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};

// dist/core/domains/form/native-collection-scene-support.js
var ordinal4 = function(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
};
var textNode = function(value, owner) {
  return NativeJsonDomValue.create(value, nativeJsonDomTypes.string, void 0, owner.hashContext);
};
function invalidData6(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var NativeCollectionSceneToolSupport = class {
  static GetPrimaryCollection(root, primaryCollectionId) {
    if (nativeListObject(root).get("type")?.getValue(nativeJsonDomTypes.string) === "collection")
      return nativeListObject(root);
    const collections = [];
    this.Collect(root, collections);
    if (primaryCollectionId !== null && !isBuilderWhitespace(primaryCollectionId)) {
      let identified = null;
      for (const item3 of collections)
        if ((item3.get("id")?.getValue(nativeJsonDomTypes.string) ?? null) === primaryCollectionId) {
          if (identified !== null)
            throw new NativeChildRuntimeError("InvalidOperationException", "Sequence contains more than one matching element");
          identified = item3;
        }
      if (identified !== null)
        return identified;
      return invalidData6("Collection scene does not contain primary Collection '".concat(primaryCollectionId, "'."));
    }
    return collections.length === 1 ? collections[0] : invalidData6("Collection scene must contain exactly one primary Collection.");
  }
  static FindDynamicFields(root) {
    const fields2 = /* @__PURE__ */ new Set();
    this.Visit(root, function(item3) {
      const value = item3.get("attrs")?.get("obj-f")?.getValue(nativeJsonDomTypes.string);
      if (value !== null && value !== void 0) {
        const field3 = trimBuilderWhitespace(value);
        if (field3.length > 0)
          fields2.add(field3);
      }
    });
    return [...fields2].sort(ordinal4);
  }
  static FindTemplateVariables(root) {
    var _this = this;
    const variables6 = /* @__PURE__ */ new Set();
    this.Visit(root, function(item3) {
      const id10 = _this.ReadString(item3.get("id"));
      if (id10 !== null && id10.length > 0 && id10.startsWith("__"))
        variables6.add(id10);
      const binding3 = _this.ReadString(item3.get("binding"));
      if (binding3 !== null && binding3.length > 0 && binding3.startsWith("__"))
        variables6.add(binding3);
    });
    return [...variables6].sort(ordinal4);
  }
  static ReadString(value) {
    if (!(value instanceof NativeJsonDomValue))
      return null;
    const text36 = value.tryGetValue(nativeJsonDomTypes.string);
    return text36.success && text36.value !== null ? trimBuilderWhitespace(text36.value) : null;
  }
  static ClearSampleActionBindings(root, primaryCollection, removeActionButtons = false) {
    const attrs = nativeListObject(primaryCollection).get("attrs");
    if (!(attrs instanceof NativeJsonDomObject))
      invalidData6("Primary Collection must contain attrs.");
    attrs.set("actions", new NativeJsonDomArray(void 0, void 0, attrs.hashContext));
    for (const item3 of this.SnapshotNodes(root)) {
      const childAttrs = item3.get("attrs");
      if (childAttrs instanceof NativeJsonDomObject) {
        childAttrs.remove("control_action");
        childAttrs.remove("action-type");
      }
    }
    if (removeActionButtons)
      this.RemoveActionButtons(root);
  }
  static RemoveActionButtons(node2) {
    if (node2 instanceof NativeJsonDomObject) {
      const children3 = node2.get("children");
      if (!(children3 instanceof NativeJsonDomArray))
        return;
      for (let index2 = children3.count - 1; index2 >= 0; index2--) {
        const child2 = children3.getAt(index2);
        if (child2 instanceof NativeJsonDomObject && this.ReadString(child2.get("type")) === "action_button") {
          children3.removeAt(index2);
          continue;
        }
        this.RemoveActionButtons(child2);
      }
    } else if (node2 instanceof NativeJsonDomArray)
      for (let index2 = node2.count - 1; index2 >= 0; index2--)
        this.RemoveActionButtons(node2.getAt(index2));
  }
  static ReplaceExactStrings(root, replacements) {
    const count2 = { Value: 0 };
    this.Replace(root, replacements, count2);
    return count2.Value;
  }
  static ReplaceDataListBindings(root, list5) {
    this.Visit(root, function(item3) {
      const attrs = item3.get("attrs");
      if (!(attrs instanceof NativeJsonDomObject))
        return;
      const data2 = attrs.get("data");
      if (data2 instanceof NativeJsonDomObject && data2.get("list") instanceof NativeJsonDomObject)
        data2.set("list", nativeListObject(list5).deepClone());
    });
  }
  static FindRequiredNode(root, nvLabel, type2) {
    const matches6 = this.FindNodes(root, nvLabel, type2);
    return matches6.length === 1 ? matches6[0] : invalidData6("Collection scene must contain exactly one '".concat(type2 ?? "", "' node with nv_label '").concat(nvLabel ?? "", "', but found ").concat(matches6.length, "."));
  }
  static FindNodes(root, nvLabel, type2) {
    const matches6 = [];
    this.Visit(root, function(item3) {
      if ((item3.get("nv_label")?.getValue(nativeJsonDomTypes.string) ?? null) === nvLabel && (item3.get("type")?.getValue(nativeJsonDomTypes.string) ?? null) === type2)
        matches6.push(item3);
    });
    return matches6;
  }
  /** Only the actual Guid.NewGuid().ToString producer is bound; this scene's preserve/rebind algorithm remains here. */
  static RegenerateSceneIds(root, newGuidString) {
    const replacements = new NativeJsonDictionary({ kind: "string" });
    this.Regenerate(root, replacements, newGuidString);
    this.Replace(root, replacements, { Value: 0 }, true);
  }
  static Collect(node2, collections) {
    if (node2 instanceof NativeJsonDomObject) {
      const type2 = node2.get("type"), value = type2 instanceof NativeJsonDomValue ? type2.tryGetValue(nativeJsonDomTypes.string) : null;
      if (value?.success && value.value === "collection")
        collections.push(node2);
      for (const value2 of node2.values)
        this.Collect(value2, collections);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2)
        this.Collect(item3, collections);
  }
  static Visit(node2, visit) {
    if (node2 instanceof NativeJsonDomObject) {
      visit(node2);
      for (const value of [...node2.values])
        this.Visit(value, visit);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2)
        this.Visit(item3, visit);
  }
  static SnapshotNodes(root) {
    const nodes2 = [];
    this.CollectNodes(root, nodes2);
    return nodes2;
  }
  static CollectNodes(node2, nodes2) {
    if (node2 instanceof NativeJsonDomObject) {
      nodes2.push(node2);
      for (const value of [...node2.values])
        this.CollectNodes(value, nodes2);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2.toArray())
        this.CollectNodes(item3, nodes2);
  }
  static Replace(node2, replacements, count2, preserveControlMetadata = false) {
    if (node2 instanceof NativeJsonDomObject) {
      for (const name of [...node2.keys]) {
        const value = node2.get(name);
        if (preserveControlMetadata && ["type", "nv_label", "label", "title"].includes(name) && value instanceof NativeJsonDomValue)
          continue;
        const text36 = value instanceof NativeJsonDomValue ? value.tryGetValue(nativeJsonDomTypes.string) : null;
        const replacement = text36?.success && text36.value !== null ? nativeListObject(replacements).get(text36.value) : void 0;
        if (replacement !== void 0) {
          node2.set(name, textNode(replacement, node2));
          count2.Value = count2.Value + 1 | 0;
        } else
          this.Replace(value, replacements, count2, preserveControlMetadata);
      }
    } else if (node2 instanceof NativeJsonDomArray) {
      for (let index2 = 0; index2 < node2.count; index2++) {
        const value = node2.getAt(index2), text36 = value instanceof NativeJsonDomValue ? value.tryGetValue(nativeJsonDomTypes.string) : null;
        const replacement = text36?.success && text36.value !== null ? nativeListObject(replacements).get(text36.value) : void 0;
        if (replacement !== void 0) {
          node2.setAt(index2, textNode(replacement, node2));
          count2.Value = count2.Value + 1 | 0;
        } else
          this.Replace(value, replacements, count2, preserveControlMetadata);
      }
    }
  }
  static Regenerate(node2, replacements, newGuidString) {
    if (node2 instanceof NativeJsonDomObject) {
      const id10 = this.ReadString(node2.get("id"));
      if (id10 !== null && id10.length > 0 && !node2.containsKey("exprType") && !id10.startsWith("__")) {
        const generated = this.NewGuid(newGuidString);
        replacements.set(id10, generated);
        node2.set("id", textNode(generated, node2));
      }
      const mapkey = this.ReadString(node2.get("mapkey"));
      if (mapkey !== null && mapkey.length > 0)
        node2.set("mapkey", textNode(this.NewGuid(newGuidString), node2));
      for (const value of [...node2.values])
        this.Regenerate(value, replacements, newGuidString);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2)
        this.Regenerate(item3, replacements, newGuidString);
  }
  static NewGuid(producer) {
    if (typeof producer !== "function")
      throw new NativeChildRuntimeError("AIBuilderConfigurationException", "The original Guid.NewGuid().ToString() producer is required.", "AI_CONFIGURATION_INVALID");
    return producer();
  }
};

// dist/core/domains/list/native-deletion-contracts.js
var NativeDataListDeletionKind;
(function(NativeDataListDeletionKind2) {
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["Field"] = 0] = "Field";
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["View"] = 1] = "View";
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["Form"] = 2] = "Form";
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["Notification"] = 3] = "Notification";
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["Workflow"] = 4] = "Workflow";
  NativeDataListDeletionKind2[NativeDataListDeletionKind2["PublicForm"] = 5] = "PublicForm";
})(NativeDataListDeletionKind || (NativeDataListDeletionKind = {}));

// dist/core/domains/dashboard-page/native-definition.js
var sourceExtensionJsonType = { kind: "object", name: "System.Object", members: [{ name: "src", type: { kind: "boolean" } }] };
var sourceExtension = new NativeJsonElement(serializeNativeJson({ src: true }, sourceExtensionJsonType, "default"));
var NativeDashboardDefinition = class _NativeDashboardDefinition {
  static DashboardType = 103;
  Title;
  LayoutId;
  LayoutView;
  Ext2;
  constructor(values3 = {}) {
    this.Title = values3.Title === void 0 ? null : values3.Title;
    this.LayoutId = values3.LayoutId === void 0 ? null : values3.LayoutId;
    this.LayoutView = values3.LayoutView === void 0 ? new NativeJsonElement() : values3.LayoutView;
    this.Ext2 = values3.Ext2 ?? sourceExtension;
  }
  get Type() {
    return _NativeDashboardDefinition.DashboardType;
  }
};
var nativeDashboardDefinitionJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.DashboardDefinition", members: [
  { name: "Title", jsonName: "Title", type: { kind: "string" }, required: true },
  { name: "Type", jsonName: "Type", type: { kind: "int32" }, readOnly: true, defaultValue: NativeDashboardDefinition.DashboardType },
  { name: "LayoutId", jsonName: "LayoutID", type: { kind: "string" }, ignore: "null" },
  { name: "LayoutView", jsonName: "LayoutView", type: { kind: "json-element" }, required: true },
  { name: "Ext2", jsonName: "Ext2", type: { kind: "json-element" }, ignore: "default" }
] };

// dist/core/domains/designer/native-designer-draft-context.js
var text13 = { kind: "string" };
var int4 = { kind: "int32" };
var edgeNodeType = { kind: "object", name: "System.Object", members: [{ name: "id", type: text13 }, { name: "resourceid", type: text13 }] };
var catalogType = { kind: "object", name: "System.Object", members: [
  { name: "workflow", type: { kind: "object", name: "System.Object", members: [
    ...["id", "key", "name", "description"].map(function(name) {
      return { name, type: text13 };
    }),
    { name: "workflowType", type: int4 }
  ] } },
  { name: "variables", type: nativeWorkflowVariablesJsonType },
  { name: "pages", type: { kind: "array", collection: "System.Collections.Generic.IEnumerable`1", element: { kind: "object", name: "System.Object", members: [
    { name: "id", type: text13 },
    { name: "type", type: int4 },
    { name: "name", type: text13 },
    { name: "title", type: text13 },
    { name: "pagetype", type: int4 }
  ] } } },
  { name: "nodes", type: { kind: "array", collection: "System.Collections.Generic.IEnumerable`1", element: { kind: "object", name: "System.Object", members: [
    { name: "id", type: text13 },
    { name: "resourceid", type: text13 },
    { name: "stencil", type: { kind: "object", name: "System.Object", members: [{ name: "id", type: text13 }] } },
    { name: "properties", type: { kind: "object", name: "System.Object", members: [{ name: "name", type: text13 }] } },
    { name: "source", type: edgeNodeType },
    { name: "target", type: edgeNodeType }
  ] } } }
] };

// dist/core/domains/chat/native-chat-context-models.js
var element6 = { kind: "json-element" };
var contextDictionary = { kind: "dictionary", value: element6, comparer: "ordinal", collection: "System.Collections.Generic.IReadOnlyDictionary`2" };
var nativeChatAgentRequirementsJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.ChatAgentRequirements", members: [
  { name: "RetryApprovedPlan", type: { kind: "boolean" }, ignore: "default" },
  { name: "Context", type: contextDictionary, defaultValue: new NativeJsonDictionary(element6) },
  { name: "ChatContext", type: contextDictionary, defaultValue: new NativeJsonDictionary(element6) }
] };

// dist/core/domains/list/native-field-context.js
var nativeListFieldContextFrameJsonType = nativeFormulaListFieldContextFrameJsonType(nativeDataListFieldDefinitionJsonType);

// dist/core/domains/design-plan/native-models.js
var plans2 = "Akmii.AIBuilder.Engine.DesignPlans.";
var NativeDesignPlanStatus = { Draft: 0n, ReadyForReview: 1n, AwaitingApproval: 2n, Approved: 3n, Superseded: 4n, Cancelled: 5n, Failed: 6n };
var NativeDesignPlanNodeStatus = { Declared: 0n, Generating: 1n, Finalized: 2n, Failed: 3n };
function enumType(name, values3) {
  return {
    kind: "clr-enum",
    name: plans2 + name,
    enumName: name,
    underlying: "int32",
    flags: false,
    fields: Object.entries(values3).map(function([name2, value]) {
      return { name: name2, value };
    }),
    converter: { allowStrings: true, allowNumbers: true, namingPolicy: "none" }
  };
}
var nativeDesignPlanStatusJsonType = enumType("DesignPlanStatus", NativeDesignPlanStatus);
var nativeDesignPlanNodeStatusJsonType = enumType("DesignPlanNodeStatus", NativeDesignPlanNodeStatus);
var nativeDesignObjectRefJsonType = {
  kind: "object",
  name: plans2 + "DesignObjectRef",
  constructorParameters: true,
  members: [{ name: "Kind", type: { kind: "string" } }, { name: "Id", type: { kind: "string" } }]
};
var NativeAppPublishKind = { Workflow: 0n, DataReport: 1n, AIAgent: 2n, Copilot: 3n, CustomService: 4n, CopilotDeployment: 5n };
var NativeAppPublishStatus = { Published: 0n, Failed: 1n, Unknown: 2n };

// dist/core/domains/design-plan/native-model-json.js
var plans3 = "Akmii.AIBuilder.Engine.DesignPlans.";
var string17 = { kind: "string" };
var integer5 = { kind: "int32" };
var long3 = { kind: "int64" };
var boolean7 = { kind: "boolean" };
var list4 = function(element14) {
  return { kind: "array", element: element14 };
};
var member6 = function(name, type2, extra = {}) {
  return { name, type: type2, ...extra };
};
var nullMember = function(name, type2) {
  return member6(name, type2, { ignore: "null" });
};
var model3 = function(name, members2, constructorParameters = false) {
  return { kind: "object", name: plans3 + name, members: members2, ...constructorParameters ? { constructorParameters: true } : {} };
};
var nativeRequirementSourceJsonType = model3("RequirementSource", [member6("Id", string17), member6("Kind", string17), member6("Text", string17)], true);
var nativeDesignRequirementJsonType = model3("DesignRequirement", [
  member6("Id", string17),
  member6("SourceRefs", list4(string17)),
  member6("SourceText", string17),
  member6("NormalizedMeaning", string17),
  member6("Status", string17)
], true);
var nativeWorkflowReportFieldJsonType = model3("WorkflowReportField", [member6("Key", string17), member6("Name", string17), member6("Type", string17), member6("SetBy", string17)], true);
var nativeWorkflowReportSourceJsonType = model3("WorkflowReportSource", [member6("WorkflowKey", string17), member6("Fields", list4(nativeWorkflowReportFieldJsonType))], true);
var nativeFormReportViewRequirementJsonType = model3("FormReportViewRequirement", [member6("Type", integer5), member6("Title", string17), member6("ImageFieldKey", string17)], true);
var nativeDesignPlanSaveResultJsonType = model3("DesignPlanSaveResult", [
  member6("RunId", long3),
  member6("ObjectRef", nativeDesignObjectRefJsonType),
  nullMember("Summary", string17)
], true);
var nativeDataReportPlanFieldJsonType = model3("DataReportPlanField", [member6("Key", string17), member6("Name", string17)], true);
var nativeDataReportPlanJoinKeyJsonType = model3("DataReportPlanJoinKey", [member6("Left", string17), member6("Right", string17)], true);
var nativeDataReportPlanJoinJsonType = model3("DataReportPlanJoin", [member6("Kind", string17), member6("MergeFields", boolean7), member6("Keys", list4(nativeDataReportPlanJoinKeyJsonType))], true);
var nativeDataReportPlanComponentJsonType = model3("DataReportPlanComponent", [
  member6("Key", string17),
  member6("Name", string17),
  member6("Type", string17),
  member6("Inputs", list4(string17)),
  member6("Fields", list4(nativeDataReportPlanFieldJsonType)),
  member6("SourceListId", string17),
  member6("Join", nativeDataReportPlanJoinJsonType),
  member6("DistinctKeys", list4(string17)),
  nullMember("GroupKeys", list4(string17))
], true);
var nativeDataReportPlanFlowJsonType = model3("DataReportPlanFlow", [member6("Components", list4(nativeDataReportPlanComponentJsonType))], true);
var permissionApplyStatus = nativePermissionJsonTypes.ApplyComponentPermissionsResult.members[0].type;
var nativeWorkflowPermissionSaveJsonType = model3("WorkflowPermissionSave", [
  member6("Target", nativePermissionJsonTypes.ComponentPermissionTarget),
  member6("Configuration", nativePermissionJsonTypes.WorkflowActionPermissionConfiguration),
  member6("Status", permissionApplyStatus)
], true);
var nativeDataListPermissionSaveJsonType = model3("DataListPermissionSave", [
  member6("Target", nativePermissionJsonTypes.ComponentPermissionTarget),
  member6("Configuration", nativePermissionJsonTypes.ListRolePermissionConfiguration),
  member6("Status", permissionApplyStatus)
], true);
var nativeResourcePermissionSaveJsonType = model3("ResourcePermissionSave", [
  member6("Target", nativePermissionJsonTypes.ComponentPermissionTarget),
  member6("Configuration", nativePermissionJsonTypes.PermissionConfiguration),
  member6("Status", permissionApplyStatus)
], true);
var hostServicesNamespace2 = "Akmii.AIBuilder.Engine.HostServices.";
function numericEnum(name, values3) {
  return {
    kind: "clr-enum",
    name: hostServicesNamespace2 + name,
    enumName: name,
    underlying: "int32",
    flags: false,
    fields: Object.entries(values3).map(function([name2, value]) {
      return { name: name2, value };
    }),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: "none" }
  };
}
var nativeAppPublishKindJsonType = numericEnum("AppPublishKind", NativeAppPublishKind);
var nativeAppPublishStatusJsonType = numericEnum("AppPublishStatus", NativeAppPublishStatus);
var nativeAppPublishRequestJsonType = {
  kind: "object",
  name: hostServicesNamespace2 + "AppPublishRequest",
  constructorParameters: true,
  members: [member6("ResourceType", nativeAppPublishKindJsonType), member6("ResourceId", string17), member6("DeploymentCategory", string17, { ignore: "null", constructorParameter: false })]
};
var nativeAppPublishErrorJsonType = {
  kind: "object",
  name: hostServicesNamespace2 + "AppPublishError",
  constructorParameters: true,
  members: [member6("Code", string17), member6("Message", string17), member6("Retryable", boolean7)]
};
var nativeAppPublishResultJsonType = {
  kind: "object",
  name: hostServicesNamespace2 + "AppPublishResult",
  constructorParameters: true,
  members: [member6("Status", nativeAppPublishStatusJsonType), member6("Error", nativeAppPublishErrorJsonType)]
};
var nativeAppPublicationJsonType = {
  kind: "object",
  name: hostServicesNamespace2 + "AppPublication",
  constructorParameters: true,
  members: [
    member6("Request", nativeAppPublishRequestJsonType),
    member6("Result", nativeAppPublishResultJsonType),
    member6("DeploymentResult", nativePermissionJsonTypes.DeployCopilotResult, { ignore: "null", constructorParameter: false })
  ]
};
var nativeAkAgentApplicationResourceJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.HostServices.AkAgentApplicationResource",
  constructorParameters: true,
  members: [member6("Category", string17), member6("Id", string17), member6("Name", string17), member6("Key", string17)]
};
var nativeAkAgentApplicationSourceJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.HostServices.AkAgentApplicationSource",
  constructorParameters: true,
  members: [member6("WorkspaceId", string17), member6("AppId", integer5), member6("ListSetId", string17), member6("Resources", list4(nativeAkAgentApplicationResourceJsonType))]
};

// dist/core/native-resource-baseline.js
var nativeResourceBaselineMaxDefinitionBytes = 4 * 1024 * 1024;
var nativeResourceBaselineMaxPlanDefinitionBytes = 16 * 1024 * 1024;
var NativeAppSettingsDomain = class {
  Section;
  constructor(Section) {
    this.Section = Section;
  }
};
var NativeAppSettingsPlanCatalog = class {
  static All = ["app-info", "layout", "styles", "user-groups", "metadata", "tags"].map(function(section) {
    return new NativeAppSettingsDomain(section);
  });
  static FindNode(node2, query) {
    return query.SingleOrDefault(this.All, function(domain) {
      return nativeListObject(node2).Kind === "app-".concat(nativeListObject(domain).Section ?? "", "-plan") && node2.PlannerAgentType === "AppPlanAgent";
    });
  }
  static ConfigurationSection(node2, query) {
    return this.FindNode(node2, query)?.Section ?? null;
  }
};

// dist/core/domains/form/native-property-schema.js
var nativeFormPropertySchemaDiscoveryInputSchemaJson = '{\n  "type": "object",\n  "additionalProperties": false,\n  "properties": {\n    "paths": {\n      "type": "array",\n      "maxItems": 5,\n      "items": { "type": "string", "minLength": 1 },\n      "description": "Optional JSON Pointer paths returned by a previous call. Omit to enumerate every root property in the selected schema."\n    },\n    "depth": {\n      "type": "integer",\n      "minimum": 1,\n      "maximum": 3,\n      "default": 2,\n      "description": "How many nested group levels to include below each returned property."\n    }\n  }\n}';
function argument4(message, parameter) {
  throw new NativeChildRuntimeError("ArgumentException", message + (parameter === void 0 ? "" : " (Parameter '".concat(parameter, "')")), null, parameter ?? null);
}
function readOptionalString(node2) {
  if (!(node2 instanceof NativeJsonDomValue))
    return null;
  const value = node2.tryGetValue(nativeJsonDomTypes.string);
  return value.success ? value.value : null;
}
var NativeFormPropertySchemaCore = class {
  static SchemaDiscoveryInputSchema = nativeFormPropertySchemaDiscoveryInputSchemaJson;
  static BuildOverview(schema3, depth = 2) {
    const root = this.GetRootDefinitions(schema3), result2 = new NativeJsonDomArray(void 0, void 0, schema3.hashContext);
    for (const [name, definition] of root)
      if (definition instanceof NativeJsonDomObject)
        result2.add(this.ToGuideEntry(NativeFormJsonPointer.Combine("", name), definition, depth));
    return result2;
  }
  static BuildChildren(schema3, paths2, depth = 1) {
    const result2 = new NativeJsonDomArray(void 0, void 0, schema3?.hashContext);
    for (const path of nativeListObject(paths2)) {
      const group2 = this.ResolveDefinition(schema3, path), children3 = group2.get("properties");
      if (!(children3 instanceof NativeJsonDomObject)) {
        result2.add(this.ToGuideEntry(path, group2, depth));
        continue;
      }
      for (const [name, child2] of children3)
        if (child2 instanceof NativeJsonDomObject)
          result2.add(this.ToGuideEntry(NativeFormJsonPointer.Combine(path, name), child2, Math.max(0, depth - 1 | 0)));
    }
    return result2;
  }
  static GetPropertyDefinition(schema3, path) {
    return this.ResolveDefinition(schema3, path);
  }
  static ReadCurrentValues(schema3, definition, paths2, currentCulture) {
    const result2 = new NativeJsonDomArray(void 0, void 0, definition?.hashContext), seen = /* @__PURE__ */ new Set();
    for (const path of nativeListObject(paths2)) {
      if (path === null || isBuilderWhitespace(path))
        argument4("Form property paths must be non-empty.", "paths");
      if (seen.has(path))
        argument4("Duplicate form property path '".concat(path, "'."), "paths");
      seen.add(path);
      const property2 = this.ResolveDefinition(schema3, path);
      if (property2.get("properties") instanceof NativeJsonDomObject)
        argument4("Form property path '".concat(path, "' is a group. Use a leaf path returned by form_get_schema."), "paths");
      const value = NativeFormJsonPointer.Get(definition, path, currentCulture), entry = new NativeJsonDomObject(void 0, void 0, result2.hashContext);
      entry.set("path", NativeJsonDomValue.create(path, nativeJsonDomTypes.string, void 0, entry.hashContext));
      entry.set("exists", NativeJsonDomValue.create(value !== null, nativeJsonDomTypes.boolean, void 0, entry.hashContext));
      entry.set("value", value?.deepClone() ?? null);
      result2.add(entry);
    }
    return result2;
  }
  static GetAgentType(change, definition) {
    const isFormula = nativeListObject(definition).get("isFormula")?.getValue(nativeJsonDomTypes.boolean) === true;
    const isCode = definition.get("isCode")?.getValue(nativeJsonDomTypes.boolean) === true;
    if (isFormula === isCode)
      argument4("Form property '".concat(nativeListObject(change).Path ?? "", "' must declare exactly one of isFormula or isCode."));
    const requirement = nativeListObject(change).Requirement;
    if (requirement === null || isBuilderWhitespace(requirement))
      argument4("Form property '".concat(change.Path ?? "", "' requires a non-empty Agent requirement."));
    return isCode ? "FrontendCustomCodeAgent" : "WorkflowFormulaAgent";
  }
  static ToGuideEntry(path, definition, nestedDepth = 0) {
    const entry = new NativeJsonDomObject(void 0, void 0, definition?.hashContext);
    entry.set("path", NativeJsonDomValue.create(path, nativeJsonDomTypes.string, void 0, entry.hashContext));
    const children3 = nativeListObject(definition).get("properties");
    if (children3 instanceof NativeJsonDomObject) {
      entry.set("kind", NativeJsonDomValue.create("group", nativeJsonDomTypes.string, void 0, entry.hashContext));
      const childPaths = new NativeJsonDomArray(void 0, void 0, entry.hashContext);
      for (const [key2] of children3)
        childPaths.add(NativeJsonDomValue.create(NativeFormJsonPointer.Combine(path, key2), nativeJsonDomTypes.string, void 0, entry.hashContext));
      entry.set("childPaths", childPaths);
      if (nestedDepth > 0) {
        const childEntries = new NativeJsonDomArray(void 0, void 0, entry.hashContext);
        for (const [name, child2] of children3)
          if (child2 instanceof NativeJsonDomObject)
            childEntries.add(this.ToGuideEntry(NativeFormJsonPointer.Combine(path, name), child2, nestedDepth - 1));
        entry.set("children", childEntries);
      }
      return entry;
    }
    entry.set("kind", NativeJsonDomValue.create("property", nativeJsonDomTypes.string, void 0, entry.hashContext));
    const optionalString3 = function(name) {
      return readOptionalString(definition.get(name));
    };
    if (!isBuilderWhitespace(optionalString3("valueType") ?? ""))
      entry.set("type", NativeJsonDomValue.create(optionalString3("valueType"), nativeJsonDomTypes.string, void 0, entry.hashContext));
    if (definition.get("isFormula")?.getValue(nativeJsonDomTypes.boolean) === true)
      entry.set("isFormula", NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean, void 0, entry.hashContext));
    if (definition.get("isCode")?.getValue(nativeJsonDomTypes.boolean) === true)
      entry.set("isCode", NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean, void 0, entry.hashContext));
    for (const [key2, marker2] of readNativeControlSchemaMarkers(definition))
      entry.set(key2, marker2?.deepClone() ?? null);
    if (!isBuilderWhitespace(optionalString3("description") ?? ""))
      entry.set("description", NativeJsonDomValue.create(optionalString3("description"), nativeJsonDomTypes.string, void 0, entry.hashContext));
    if (definition.get("allowDevice")?.getValue(nativeJsonDomTypes.boolean) === true)
      entry.set("allowDevice", NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean, void 0, entry.hashContext));
    const values3 = definition.get("enum");
    if (values3 !== null)
      entry.set("allowedValues", values3.deepClone());
    for (const contract3 of ["validateDeviceSlots", "responsiveValueSchema", "validationSchema", "acceptedValueTypes", "items", "validateItems"]) {
      const value = definition.get(contract3);
      if (value !== null)
        entry.set(contract3, value.deepClone());
    }
    return entry;
  }
  static ResolveDefinition(schema3, pointer2) {
    const segments = NativeFormJsonPointer.Parse(pointer2);
    let current = this.GetRootDefinitions(schema3);
    for (const segment of segments) {
      const properties2 = current.get("properties")?.asObject(), next = current.get(segment) ?? properties2?.get(segment);
      current = next?.asObject() ?? argument4("Unknown form property path '".concat(pointer2 ?? "", "'."), "pointer");
    }
    return current;
  }
  static GetRootDefinitions(schema3) {
    const root = nativeListObject(schema3).get("configurations")?.asObject() ?? schema3.get("properties")?.asObject();
    if (root === void 0)
      throw new NativeChildRuntimeError("InvalidDataException", "Form schema must contain configurations or properties.");
    return root;
  }
};

// dist/core/domains/workflow/native-expression-reference-html.js
var dataOptions = { ...resolveNativeJsonSerializerPolicy("default"), encoder: "unsafe-relaxed" };

// dist/core/domains/permissions/native-component-permission-rules.js
var argument5 = function(message) {
  throw new NativeChildRuntimeError("ArgumentException", message);
};
function required2(value, name) {
  if (value === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter '".concat(name, "')"), null, name);
  return value;
}
var nativePermissionMemberType = function(owner, name) {
  return nativePermissionJsonTypes[owner].members.find(function(member8) {
    return member8.name === name;
  }).type;
};
var NativeComponentPermissionRules = class _NativeComponentPermissionRules {
  Primitives;
  static MaxPrincipals = 1e3;
  static AllIdentityId = "9999999999";
  AllIdentityNumericId;
  constructor(Primitives) {
    this.Primitives = Primitives;
    this.AllIdentityNumericId = Primitives.ParseInt64Invariant(_NativeComponentPermissionRules.AllIdentityId);
  }
  PositiveID(value) {
    const parsed = this.Primitives.TryParseInt64InvariantNone(value);
    if (!parsed.Success || parsed.Value <= 0n || value !== this.Primitives.FormatInt64Invariant(parsed.Value))
      argument5("A canonical positive numeric identity is required.");
    return parsed.Value;
  }
  ValidateApplication(application4) {
    const value = required2(application4, "application");
    if (value.AppID !== 30 && value.AppID !== 41)
      argument5("Unsupported application type.");
    this.PositiveID(value.ListSetID);
  }
  ValidateTarget(target6) {
    const value = required2(target6, "target");
    if (!this.Primitives.EnumIsDefined(value.Component, nativePermissionMemberType("ComponentPermissionTarget", "Component")))
      argument5("Unsupported component type.");
    this.ValidateApplication({ AppID: value.AppID, ListSetID: value.ListSetID });
    this.PositiveID(value.ID);
    if (value.Component === "Application" && value.ID !== value.ListSetID)
      argument5("Application permission identity must equal ListSetID.");
    if (value.Component === "View")
      this.PositiveID(value.ParentListID);
    else if (value.ParentListID !== null)
      argument5("ParentListID is only valid for a View.");
  }
  ConfigurationFor(component3) {
    let type2;
    switch (component3) {
      case "Application":
        type2 = "ApplicationRoles";
        break;
      case "DataList":
      case "DocumentLibrary":
        type2 = "ListRoles";
        break;
      case "DataReport":
      case "FormReport":
        type2 = "ReportRoles";
        break;
      case "Dashboard":
      case "View":
        type2 = "LayoutRoles";
        break;
      case "ApprovalForm":
        type2 = "WorkflowActions";
        break;
      case "CopilotDeployment":
        type2 = "DeploymentAccess";
        break;
      default:
        return argument5("Unsupported component type.");
    }
    return [type2, type2 === "ListRoles" || type2 === "ApplicationRoles" ? ["Read", "Write", "Manage"] : type2 === "ReportRoles" ? ["Read", "Manage"] : type2 === "LayoutRoles" ? ["Read"] : []];
  }
  Normalize(configuration2) {
    const value = required2(configuration2, "configuration");
    return this.Primitives.IsConfiguration(value, "ListRolePermissionConfiguration") && !value.BreakInherit ? this.Primitives.WithRecord(value, function() {
      return { DirectGrants: [] };
    }) : value;
  }
  ValidateConfiguration(target6, configuration2) {
    var _this = this;
    this.ValidateTarget(target6);
    const value = this.Normalize(configuration2), [type2, roles] = this.ConfigurationFor(nativeListObject(target6).Component);
    const grants = function(values3, active) {
      if (values3 === null || values3.length > _NativeComponentPermissionRules.MaxPrincipals || !active && values3.length !== 0)
        argument5("Provide the complete valid role membership for the selected mode.");
      const keys = _this.Primitives.NewOrdinalStringSet();
      for (const grant2 of nativeListObject(values3)) {
        if (grant2 === null || !roles.includes(grant2.Role))
          argument5("Unsupported permission role.");
        _this.ValidatePrincipal(target6, nativeListObject(grant2).Principal);
        if (!_this.Primitives.Add(keys, _this.PrincipalKey(nativeListObject(grant2).Principal)))
          argument5("An identity can have only one role.");
        if (nativeListObject(nativeListObject(grant2).Principal).Kind === "Everyone" && nativeListObject(grant2).Role === "Manage")
          argument5("Everyone cannot receive the Manage role.");
      }
    };
    if (this.Primitives.IsConfiguration(value, "ApplicationRolePermissionConfiguration") && type2 === "ApplicationRoles")
      grants(value.DirectGrants, true);
    else if (this.Primitives.IsConfiguration(value, "ListRolePermissionConfiguration") && type2 === "ListRoles")
      grants(value.DirectGrants, value.BreakInherit);
    else if (this.Primitives.IsConfiguration(value, "ReportRolePermissionConfiguration") && type2 === "ReportRoles") {
      grants(value.DirectGrants, value.BreakInherit);
      if (value.Export === null || !this.Primitives.EnumIsDefined(value.Export.Mode, nativePermissionMemberType("ReportExportPermission", "Mode")))
        argument5("Export configuration is required.");
      this.Members(target6, nativeListObject(value.Export).Members, nativeListObject(value.Export).Mode === "Selected");
      for (const principal3 of nativeListEnumerable(nativeListObject(value.Export).Members))
        if (nativeListObject(principal3).Kind === "Everyone")
          argument5("Use AllViewers to allow all report viewers to export.");
    } else if (this.Primitives.IsConfiguration(value, "LayoutRolePermissionConfiguration") && type2 === "LayoutRoles")
      grants(value.DirectGrants, value.IsRestricted);
    else if (this.Primitives.IsConfiguration(value, "WorkflowActionPermissionConfiguration") && type2 === "WorkflowActions") {
      this.Audience(target6, value.Submit);
      this.Audience(target6, value.ViewApplication);
    } else if (this.Primitives.IsConfiguration(value, "DeploymentAccessPermissionConfiguration") && type2 === "DeploymentAccess") {
      if (!this.Primitives.EnumIsDefined(value.Mode, nativePermissionMemberType("DeploymentAccessPermissionConfiguration", "Mode")))
        argument5("Unsupported deployment access mode.");
      this.Members(target6, value.Read, value.Mode === "Custom");
    } else
      argument5("Permission configuration does not match the component type.");
  }
  Audience(target6, audience2) {
    if (audience2 === null || !this.Primitives.EnumIsDefined(audience2.Mode, nativePermissionMemberType("PermissionAudience", "Mode")))
      argument5("An explicit audience is required.");
    this.Members(target6, nativeListObject(audience2).Members, nativeListObject(audience2).Mode === "Selected", nativeListObject(audience2).Mode === "Selected");
  }
  Members(target6, members2, active, requireMembers = false) {
    if (members2 === null || members2.length > _NativeComponentPermissionRules.MaxPrincipals || !active && members2.length !== 0 || requireMembers && members2.length === 0)
      argument5("Invalid permission audience.");
    const keys = this.Primitives.NewOrdinalStringSet();
    for (const member8 of nativeListObject(members2)) {
      this.ValidatePrincipal(target6, member8);
      if (!this.Primitives.Add(keys, this.PrincipalKey(member8)))
        argument5("Duplicate permission identity.");
    }
  }
  ValidatePrincipal(target6, principal3) {
    if (principal3 === null || !this.Primitives.EnumIsDefined(principal3.Kind, nativePermissionMemberType("PermissionPrincipal", "Kind")))
      argument5("Unsupported permission identity.");
    const value = nativeListObject(principal3);
    if (value.Ref !== null)
      argument5("Resolve permission group references before calling the host.");
    if (value.Kind === "Everyone") {
      if (value.ID !== null || value.GroupScope !== null || value.GroupApplication !== null)
        argument5("Everyone has no physical identity fields.");
      return;
    }
    this.PositiveID(value.ID);
    if (value.Kind !== "Group") {
      if (value.GroupScope !== null || value.GroupApplication !== null)
        argument5("Group metadata is only valid for groups.");
      return;
    }
    const scope = value.GroupScope;
    if (scope === null || !this.Primitives.EnumIsDefined(scope, nativePermissionMemberType("PermissionPrincipal", "GroupScope")))
      argument5("Group scope is required.");
    if (scope === "Application") {
      const app = value.GroupApplication;
      if (app === null || app.AppID !== nativeListObject(target6).AppID || app.ListSetID !== nativeListObject(target6).ListSetID)
        argument5("Application group belongs to another application.");
    } else if (value.GroupApplication !== null)
      argument5("Global groups have no application scope.");
  }
  PrincipalKey(principal3) {
    const kind3 = this.Primitives.EnumToString(nativeListObject(principal3).Kind, nativePermissionMemberType("PermissionPrincipal", "Kind")), id10 = nativeListObject(principal3).ID ?? "", scope = nativeListObject(principal3).GroupScope;
    const scopeText = scope === null ? "" : this.Primitives.EnumToString(scope, nativePermissionMemberType("PermissionPrincipal", "GroupScope"));
    const app = nativeListObject(principal3).GroupApplication, appId = app === null ? "" : this.Primitives.FormatInt32CurrentCulture(app.AppID), listSetId = nativeListObject(principal3).GroupApplication?.ListSetID ?? "";
    return "".concat(kind3, ":").concat(id10, ":").concat(scopeText, ":").concat(appId, ":").concat(listSetId);
  }
  Principals(configuration2) {
    const p = this.Primitives;
    if (p.IsConfiguration(configuration2, "ApplicationRolePermissionConfiguration"))
      return mapNativeListSequence(configuration2.DirectGrants, function(grant2) {
        return nativeListObject(grant2).Principal;
      });
    if (p.IsConfiguration(configuration2, "ListRolePermissionConfiguration"))
      return !configuration2.BreakInherit ? [] : mapNativeListSequence(configuration2.DirectGrants, function(grant2) {
        return nativeListObject(grant2).Principal;
      });
    if (p.IsConfiguration(configuration2, "ReportRolePermissionConfiguration")) {
      const first = mapNativeListSequence(configuration2.DirectGrants, function(grant2) {
        return nativeListObject(grant2).Principal;
      }), second = nativeListObject(configuration2.Export).Members;
      return concatNativeListSequence(first, second);
    }
    if (p.IsConfiguration(configuration2, "LayoutRolePermissionConfiguration"))
      return mapNativeListSequence(configuration2.DirectGrants, function(grant2) {
        return nativeListObject(grant2).Principal;
      });
    if (p.IsConfiguration(configuration2, "WorkflowActionPermissionConfiguration")) {
      const first = nativeListObject(configuration2.Submit).Members, second = nativeListObject(configuration2.ViewApplication).Members;
      return concatNativeListSequence(first, second);
    }
    if (p.IsConfiguration(configuration2, "DeploymentAccessPermissionConfiguration"))
      return configuration2.Read;
    return argument5("Unsupported permission configuration.");
  }
};

// dist/core/domains/design-plan/native-ak-agent-update-plan.js
var NativeAkAgentAddedComponent = class {
  Type;
  SubType;
  Name;
  constructor(Type, SubType, Name) {
    this.Type = Type;
    this.SubType = SubType;
    this.Name = Name;
  }
};
function nativeAkAgentAddedComponentEquals(left, right) {
  return left === right || left !== null && right !== null && left.Type === right.Type && left.SubType === right.SubType && left.Name === right.Name;
}
function invalid8(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function compareNativeAkAgentDefinitionChanges(before, after, primitives) {
  const changes = [];
  compare(primitives.SerializeContextToNode(before, "AkAgentDefinition"), primitives.SerializeContextToNode(after, "AkAgentDefinition"), "");
  return changes;
  function compare(original, updated, path) {
    if (NativeJsonDomNode.deepEquals(original, updated))
      return;
    if (original instanceof NativeJsonDomObject && updated instanceof NativeJsonDomObject) {
      const seen = /* @__PURE__ */ new Set();
      for (const object24 of [original, updated])
        for (const [key2] of object24) {
          if (seen.has(key2))
            continue;
          seen.add(key2);
          const childPath = path + "/" + key2.replaceAll("~", "~0").replaceAll("/", "~1");
          if (!updated.containsKey(key2))
            changes.push({ Path: childPath, Value: null, Removed: true });
          else if (!original.containsKey(key2))
            changes.push({ Path: childPath, Value: primitives.SerializeContextNodeToElement(updated.get(key2)), Removed: false });
          else
            compare(original.get(key2), updated.get(key2), childPath);
        }
    } else
      changes.push({ Path: path, Value: primitives.SerializeContextNodeToElement(updated), Removed: false });
  }
}
var NativeAkAgentUpdatePlan = class {
  Primitives;
  UpdatedPaths;
  RemovedComponentIds;
  EditedComponentIds;
  AddedComponents;
  constructor(Primitives, values3 = {}) {
    this.Primitives = Primitives;
    const initialized = { UpdatedPaths: [], RemovedComponentIds: [], EditedComponentIds: [], AddedComponents: [], ...values3 };
    this.UpdatedPaths = initialized.UpdatedPaths;
    this.RemovedComponentIds = initialized.RemovedComponentIds;
    this.EditedComponentIds = initialized.EditedComponentIds;
    this.AddedComponents = initialized.AddedComponents;
  }
  Validate(baseline) {
    if (this.UpdatedPaths === null || this.RemovedComponentIds === null || this.EditedComponentIds === null || this.AddedComponents === null)
      invalid8("Agent update scope collections must not be null.");
    const roots = ["Name", "Description", "IconUrl", "Status", "Draft", "Settings", "Attr"];
    if (new Set(this.UpdatedPaths).size !== this.UpdatedPaths.length || anyNativeListSequence(this.UpdatedPaths, function(path) {
      return path === null || isBuilderWhitespace(path) || !path.startsWith("/") || path.endsWith("/") || !roots.includes(path.split("/")[1]) || path === "/Draft";
    }))
      invalid8("Agent updatedPaths must be unique metadata JSON Pointers, such as /Draft/Prompt; identity and Components are not editable paths.");
    const targets = /* @__PURE__ */ new Set();
    for (const id10 of this.Primitives.Query.Concat(this.RemovedComponentIds, this.EditedComponentIds)) {
      const value = this.Primitives.TryParseInvariantInt64NumberStylesNone(id10);
      if (value === null || value <= 0n || id10 !== this.Primitives.FormatInvariantInt64(value) || targets.has(value))
        invalid8("Agent component edits/removals must name unique existing baseline IDs, without overlap.");
      targets.add(value);
      if (!anyNativeListSequence(nativeListObject(baseline).Components, function(component3) {
        return nativeListObject(component3).ID === value;
      }))
        invalid8("Agent component edits/removals must name unique existing baseline IDs, without overlap.");
    }
    if (anyNativeListSequence(this.AddedComponents, function(component3) {
      return component3 === null || component3.Name === null || isBuilderWhitespace(component3.Name) || !isAkAgentComponentKind(component3.Type, component3.SubType);
    }))
      invalid8("Agent addedComponents require the approved Name, Type and SubType.");
  }
  ValidateResult(baseline, candidate2) {
    var _this = this;
    this.Validate(baseline);
    const original = this.Primitives.Query.ToDictionaryInt64(nativeListObject(baseline).Components ?? [], function(component3) {
      return nativeListObject(component3).ID;
    });
    const actual = this.Primitives.Query.ToDictionaryInt64(nativeListObject(candidate2).Components ?? [], function(component3) {
      return nativeListObject(component3).ID;
    });
    const removed = new Set(mapNativeListSequence(this.RemovedComponentIds, function(id10) {
      return _this.Primitives.ParseInvariantInt64(id10);
    }));
    const edited = new Set(mapNativeListSequence(this.EditedComponentIds, function(id10) {
      return _this.Primitives.ParseInvariantInt64(id10);
    }));
    if (anyNativeListSequence(removed, function(id10) {
      return actual.ContainsKey(id10);
    }) || (function() {
      const excluded = new Set(actual.Keys);
      return anyNativeListSequence(filterSequence(original.Keys, function(id10) {
        if (excluded.has(id10))
          return false;
        excluded.add(id10);
        return true;
      }), function(id10) {
        return !removed.has(id10);
      });
    })())
      invalid8("Agent component removals differ from the approved update scope.");
    for (const component3 of filterSequence(nativeListObject(candidate2).Components ?? [], function(component4) {
      return original.ContainsKey(nativeListObject(component4).ID);
    }))
      if (!edited.has(nativeListObject(component3).ID) && !NativeJsonDomNode.deepEquals(this.Primitives.SerializeContextToNode(original.Get(nativeListObject(component3).ID), "AkAgentComponentDefinition"), this.Primitives.SerializeContextToNode(component3, "AkAgentComponentDefinition")))
        invalid8("An Agent component outside the approved edit scope changed.");
    const retainedOrder = [...mapNativeListSequence(filterSequence(nativeListObject(baseline).Components ?? [], function(component3) {
      return !removed.has(nativeListObject(component3).ID);
    }), function(component3) {
      return nativeListObject(component3).ID;
    })];
    if (!this.Primitives.Query.SequenceEqual(retainedOrder, mapNativeListSequence(filterSequence(nativeListObject(candidate2).Components ?? [], function(component3) {
      return original.ContainsKey(nativeListObject(component3).ID);
    }), function(component3) {
      return nativeListObject(component3).ID;
    })))
      invalid8("Preserve the order of retained Agent components.");
    const additions = [...nativeListObject(this.AddedComponents)];
    for (const component3 of filterSequence(nativeListObject(candidate2).Components ?? [], function(component4) {
      return !original.ContainsKey(nativeListObject(component4).ID);
    })) {
      const added = new NativeAkAgentAddedComponent(nativeListObject(component3).Type, nativeListObject(component3).SubType, nativeListObject(component3).Name);
      const index2 = additions.findIndex(function(approved) {
        return nativeAkAgentAddedComponentEquals(approved, added);
      });
      if (index2 < 0)
        invalid8("An Agent component addition differs from the approved update scope.");
      additions.splice(index2, 1);
    }
    if (additions.length !== 0)
      invalid8("An approved Agent component addition is missing.");
    const before = withNativeAkAgentDefinition(nativeListObject(baseline), { AppId: null, ListSetId: null, Components: [] });
    const after = withNativeAkAgentDefinition(nativeListObject(candidate2), { AppId: null, ListSetId: null, Components: [] });
    for (const change of compareNativeAkAgentDefinitionChanges(before, after, this.Primitives))
      if (!anyNativeListSequence(this.UpdatedPaths, function(path) {
        return change.Path === path || change.Path.startsWith((path ?? "") + "/");
      }))
        invalid8("Agent change '".concat(change.Path, "' is outside the approved update scope."));
  }
};

// dist/core/service-portal-json.js
var element7 = { kind: "json-element" };
var nullableElement3 = { kind: "json-element", nullable: true };
var string18 = { kind: "string" };
var integer6 = { kind: "int32" };
var boolean8 = { kind: "boolean" };
var longString = { kind: "int64", longString: true };
var array10 = function(element14) {
  return { kind: "array", collection: "System.Collections.Generic.List`1", element: element14 };
};
var extensions = function() {
  return new NativeJsonDictionary(element7);
};
var type = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    constructorParameters: false,
    extensionData: "AdditionalProperties",
    extensionDataDefault: extensions(),
    members: members2
  };
};
var NativeExternalUserType = { Email: 0n, Google: 1n, Facebook: 2n, EmailCode: 5n, Microsoft: 6n, OIDC: 7n, SAML: 8n };
var NativeServicePortalPermissionBits = {
  Empty: 0n,
  Read: 1n,
  Write: 2n,
  Manage: 4n,
  Create: 8n,
  Edit: 16n,
  Remove: 32n,
  Export: 64n,
  Import: 128n,
  PortalAll: 1n | 8n | 16n | 32n | 128n | 64n
};
function enumeration2(name, flags, fields2) {
  return {
    kind: "clr-enum",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    enumName: name,
    underlying: "int32",
    flags,
    fields: Object.entries(fields2).map(function([name2, value]) {
      return { name: name2, value };
    }),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: "none" }
  };
}
var nativeExternalUserTypeJsonType = enumeration2("ExternalUserType", false, NativeExternalUserType);
var nativeServicePortalPermissionBitsJsonType = enumeration2("ServicePortalPermissionBits", true, NativeServicePortalPermissionBits);
var nativeListBasePackageInfoJsonType = type("ListBasePackageInfo", [
  { name: "List", type: nativeDataListInfoDefinitionJsonType, ignore: "never" },
  { name: "Fields", type: array10(nativeDataListFieldDefinitionJsonType), defaultValue: [] },
  { name: "Layouts", type: array10(nativeDataListLayoutDefinitionJsonType), defaultValue: [] },
  { name: "Forms", type: array10(nativeDataListLayoutDefinitionJsonType), defaultValue: [] }
]);
var nativeAppPortalResourceInfoJsonType = type("AppPortalResourceInfo", [
  { name: "Category", type: string18, defaultValue: "" },
  { name: "Type", type: string18, defaultValue: "" },
  { name: "Title", type: string18, defaultValue: "" },
  { name: "Content", type: element7 },
  { name: "Ext", type: string18, ignore: "null" },
  { name: "Version", type: integer6 }
]);
var nativeAppPortalLoginAuthInfoJsonType = type("AppPortalLoginAuthInfo", [
  { name: "ID", type: longString },
  { name: "Type", type: nativeExternalUserTypeJsonType },
  { name: "Name", type: string18, defaultValue: "" },
  { name: "DisplayName", type: string18, defaultValue: "" },
  { name: "Description", type: string18, defaultValue: "" },
  { name: "Status", type: integer6 },
  { name: "IsVisible", type: boolean8 },
  { name: "SortOrder", type: integer6 },
  { name: "Config", type: nullableElement3, ignore: "null" }
]);
var nativeListGroupInfoJsonType = type("ListGroupInfo", [
  { name: "ID", type: longString },
  { name: "Name", type: string18, defaultValue: "" },
  { name: "Code", type: string18, defaultValue: "" },
  { name: "Description", type: string18, ignore: "null" }
]);
var nativeAppPortalPermInfoJsonType = type("AppPortalPermInfo", [
  { name: "ID", type: longString, ignore: "default" },
  { name: "ItemType", type: integer6 },
  { name: "ItemID", type: string18, defaultValue: "" },
  { name: "PermType", type: integer6 },
  { name: "PermObjID", type: string18, defaultValue: "" },
  { name: "Perm", type: integer6 },
  { name: "Ext", type: nullableElement3 }
]);
var nativeAppPortalInfoJsonType = type("AppPortalInfo", [
  { name: "ID", type: string18, ignore: "null" },
  { name: "Type", type: integer6 },
  { name: "Name", type: string18, defaultValue: "" },
  { name: "IconUrl", type: string18, defaultValue: "" },
  { name: "LogoUrl", type: string18, defaultValue: "" },
  { name: "Settings", type: element7 },
  { name: "Flag", type: integer6 },
  { name: "Status", type: integer6 },
  { name: "DefaultGroupId", type: longString },
  { name: "Domain", type: string18, defaultValue: "" },
  { name: "Groups", type: array10(nativeListGroupInfoJsonType), defaultValue: [] },
  { name: "Resources", type: array10(nativeAppPortalResourceInfoJsonType), defaultValue: [] },
  { name: "Perms", type: array10(nativeAppPortalPermInfoJsonType), defaultValue: [] },
  { name: "LoginAuths", type: array10(nativeAppPortalLoginAuthInfoJsonType), defaultValue: [] }
]);
var nativeAppBuilderPortalInfoJsonType = type("AppBuilderPortalInfo", [
  { name: "Portal", jsonName: "Portal", type: nativeAppPortalInfoJsonType },
  { name: "PortalUser", jsonName: "PortalUser", type: nativeListBasePackageInfoJsonType }
]);

// dist/core/domains/design-plan/native-service-portal-sections.js
var plans4 = "Akmii.AIBuilder.Engine.DesignPlans.";
var string19 = { kind: "string" };
var element8 = { kind: "json-element", nullable: true };
var invalid9 = function(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
};
var nativeServicePortalBasicChangesJsonType = {
  kind: "object",
  name: plans4 + "ServicePortalBasicChanges",
  constructorParameters: true,
  disallow: true,
  members: [{ name: "Name", type: string19 }, { name: "IconUrl", type: string19 }, { name: "LogoUrl", type: string19 }]
};
var nativeServicePortalUserFieldChangeJsonType = {
  kind: "object",
  name: plans4 + "ServicePortalUserFieldChange",
  constructorParameters: true,
  disallow: true,
  members: [
    { name: "Type", jsonName: "type", type: string19 },
    { name: "FieldName", jsonName: "fieldName", type: string19 },
    { name: "DisplayName", jsonName: "displayName", type: string19 },
    { name: "InternalName", jsonName: "internalName", type: string19 },
    { name: "DefaultValue", jsonName: "defaultValue", type: { kind: "json-element" }, ignore: "default" },
    { name: "IsUnique", jsonName: "isUnique", type: { kind: "boolean", nullable: true } },
    { name: "Rules", jsonName: "rules", type: element8 }
  ]
};
var nativeServicePortalUserFormChangeJsonType = {
  kind: "object",
  name: plans4 + "ServicePortalUserFormChange",
  constructorParameters: true,
  disallow: true,
  members: [
    { name: "Key", jsonName: "key", type: string19 },
    { name: "Operation", jsonName: "operation", type: string19 },
    { name: "FormId", jsonName: "formId", type: string19 },
    { name: "Title", jsonName: "title", type: string19 },
    { name: "Requirement", jsonName: "requirement", type: string19 },
    { name: "Bindings", jsonName: "bindings", type: element8 }
  ]
};
function validateNativeServicePortalGroupRemoval(id10, defaultGroupId, permissions2, primitives) {
  if (id10 === 999999n)
    invalid9("The virtual All Users group cannot be deleted.");
  if (id10 === defaultGroupId)
    invalid9("Change the default Portal group before deleting it.");
  if (anyNativeListSequence(permissions2, function(row) {
    return nativeListObject(row).PermType === 3 && nativeListObject(row).PermObjID === primitives.FormatInt64Invariant(id10);
  }))
    invalid9("Remove the group's Portal permission records before deleting it.");
}

// dist/core/native-shared-resource.js
var nativeApplicationScopeJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.Infrastructure.AIApplicationScope",
  constructorParameters: true,
  members: [
    { name: "AppId", type: { kind: "int32" } },
    { name: "ListSetId", type: { kind: "string" } },
    { name: "AppCategory", type: { kind: "string" }, readOnly: true }
  ]
};
var nativeSharedResourceJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.AISharedResource",
  constructorParameters: true,
  members: [
    ...["Ref", "Type", "Id", "Name"].map(function(name) {
      return { name, type: { kind: "string" } };
    }),
    { name: "OperationId", type: { kind: "string" }, defaultValue: null },
    { name: "ProducerRunId", type: { kind: "int64", nullable: true }, numberHandling: 3, defaultValue: null },
    { name: "Scope", type: nativeApplicationScopeJsonType, defaultValue: null }
  ]
};

// dist/core/native-app-definition.js
var string20 = { kind: "string" };
var integer7 = { kind: "int32" };
var longString2 = { kind: "int64", longString: true };
var element9 = { kind: "json-element", nullable: true };
var record37 = function(name, members2) {
  return { kind: "object", name: "Akmii.AIBuilder.Engine.HostServices." + name, members: members2 };
};
var nativeAppPermissionDefinitionJsonType = record37("AppPermissionDefinition", [
  { name: "Perm", type: integer7 },
  { name: "PermType", type: integer7 },
  { name: "PermObjID", type: longString2 }
]);
var nativeAppThemeDefinitionJsonType = record37("AppThemeDefinition", [
  { name: "ID", type: string20, required: true },
  { name: "Type", type: integer7 },
  { name: "Name", type: string20, required: true },
  { name: "Description", type: string20 },
  { name: "Config", type: element9 },
  { name: "Ext", type: element9 }
]);
var nativeAppDefinitionJsonType = record37("AppDefinition", [
  { name: "ID", type: longString2 },
  { name: "Title", type: string20, required: true },
  { name: "Description", type: string20 },
  { name: "IconUrl", type: string20 },
  { name: "WorkspaceID", type: string20 },
  { name: "LayoutView", type: element9 },
  { name: "Perms", type: { kind: "array", element: nativeAppPermissionDefinitionJsonType }, defaultValue: [] },
  { name: "Themes", type: { kind: "array", element: nativeAppThemeDefinitionJsonType }, defaultValue: [] }
]);
var nativeAppConnectionDefinitionJsonType = record37("AppConnectionDefinition", [
  { name: "ID", type: longString2 },
  { name: "Type", type: integer7 },
  { name: "Name", type: string20, defaultValue: "" },
  { name: "Description", type: string20 },
  { name: "Config", type: element9 },
  { name: "Status", type: integer7 },
  { name: "UserConnectionID", type: string20 }
]);

// dist/core/domains/report/native-data-report-definition.js
var string21 = { kind: "string" };
var integer8 = { kind: "int32" };
var boolean9 = { kind: "boolean" };
var strings5 = { kind: "array", element: string21 };
var record38 = function(name, members2) {
  return { kind: "object", name: "Akmii.AIBuilder.Engine.Context." + name, members: members2 };
};
var nativeDataReportScheduleFrequencyDefinitionJsonType = record38("DataReportScheduleFrequencyDefinition", [
  { name: "Type", jsonName: "Type", type: integer8, required: true },
  { name: "Value", jsonName: "Value", type: strings5, required: true }
]);
var nativeDataReportScheduleNotifyDefinitionJsonType = record38("DataReportScheduleNotifyDefinition", [
  { name: "Admin", jsonName: "Admin", type: boolean9, defaultValue: true },
  { name: "EnableOther", jsonName: "EnableOther", type: boolean9 },
  { name: "Others", jsonName: "Others", type: strings5, defaultValue: [] }
]);
var nativeDataReportScheduleDefinitionJsonType = record38("DataReportScheduleDefinition", [
  { name: "Refresh", jsonName: "Refresh", type: boolean9, defaultValue: true },
  { name: "TimeZone", jsonName: "TimeZone", type: string21, required: true },
  { name: "Times", jsonName: "Times", type: strings5, required: true },
  { name: "Frequency", jsonName: "Frequency", type: nativeDataReportScheduleFrequencyDefinitionJsonType, required: true },
  { name: "Notify", jsonName: "Notify", type: nativeDataReportScheduleNotifyDefinitionJsonType, required: true }
]);
var nativeDataReportAttributeDefinitionJsonType = record38("DataReportAttributeDefinition", [{ name: "IsExport", jsonName: "isExport", type: boolean9, defaultValue: true }]);
var nativeDataReportInfoDefinitionJsonType = record38("DataReportInfoDefinition", [
  { name: "Id", jsonName: "ID", type: string21, required: true },
  { name: "Name", jsonName: "Name", type: string21, required: true },
  { name: "Description", jsonName: "Description", type: string21 },
  { name: "Status", jsonName: "Status", type: integer8, defaultValue: 1 },
  { name: "Attr", jsonName: "Attr", type: nativeDataReportAttributeDefinitionJsonType },
  { name: "Schedules", jsonName: "Schedules", type: nativeDataReportScheduleDefinitionJsonType, required: true },
  { name: "ScheduleTimes", jsonName: "ScheduleTimes", type: strings5 },
  { name: "Resource", jsonName: "Resource", type: string21, required: true }
]);
var nativeDataReportDefinitionJsonType = record38("DataReportDefinition", [
  { name: "ListInfo", jsonName: "listInfo", type: nativeDataListInfoDefinitionJsonType, required: true },
  { name: "Fields", jsonName: "fields", type: { kind: "array", element: nativeDataListFieldDefinitionJsonType }, defaultValue: [] },
  { name: "Views", jsonName: "views", type: { kind: "array", element: nativeDataListLayoutDefinitionJsonType }, defaultValue: [] },
  { name: "DataReport", jsonName: "datareport", type: nativeDataReportInfoDefinitionJsonType, required: true }
]);

// dist/core/native-image-attachment.js
var nativeBuilderImageMaxSizeBytes = 10 * 1024 * 1024;
var nativeBuilderImageAttachmentJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Models.AIBuilderImageAttachment",
  constructorParameters: true,
  members: [
    ...["Url", "Id", "Name", "MediaType"].map(function(name) {
      return { name, type: { kind: "string" } };
    }),
    { name: "SizeBytes", type: { kind: "int64", nullable: true } },
    { name: "Width", type: { kind: "int32", nullable: true }, defaultValue: null },
    { name: "Height", type: { kind: "int32", nullable: true }, defaultValue: null },
    { name: "ContentHash", type: { kind: "string" }, ignore: "null", constructorParameter: false }
  ]
};

// dist/core/domains/app/native-service-portal-context-json.js
var ns5 = "Akmii.AIBuilder.Engine.Context.";
var string22 = { kind: "string" };
var nullableElement4 = { kind: "json-element", nullable: true };
var NativePortalUserFormOperation = class {
  Title;
  Bindings;
  IsNew;
  constructor(Title, Bindings = null, IsNew = true) {
    this.Title = Title;
    this.Bindings = Bindings;
    this.IsNew = IsNew;
  }
};
function readNativePortalUserFormOperation(value) {
  if (value.valueKind === "String")
    return new NativePortalUserFormOperation(value.getString());
  const title = value.getProperty("title").getString();
  const bindings = value.tryGetProperty("bindings")?.clone() ?? null;
  const isNew = value.tryGetProperty("isNew");
  return new NativePortalUserFormOperation(title, bindings, isNew === void 0 || isNew.getBoolean());
}
var operationWriteType = { kind: "object", name: ns5 + "PortalUserFormOperation", members: [
  { name: "Title", jsonName: "title", type: string22, ignore: "never" },
  { name: "IsNew", jsonName: "isNew", type: { kind: "boolean" }, ignore: "never" },
  { name: "Bindings", jsonName: "bindings", type: nullableElement4, ignore: "null" }
] };
function writeNativePortalUserFormOperation(value, options) {
  return serializeNativeJson(value, operationWriteType, options);
}
var nativePortalUserFormOperationJsonType = {
  kind: "parse-value-converter",
  name: ns5 + "PortalUserFormOperation",
  valueType: "reference",
  handleNull: false,
  writerOperations: { serializeMembers: [], directMembers: ["Title", "IsNew", "Bindings"] },
  converter: {
    Read: function(value) {
      return readNativePortalUserFormOperation(value);
    },
    Write: function(value, options) {
      return writeNativePortalUserFormOperation(value, options);
    }
  }
};

// dist/core/native-regex-casing-data.js
var nativeRegexCaseEquivalences = { "65": [65, 97], "66": [66, 98], "67": [67, 99], "68": [68, 100], "69": [69, 101], "70": [70, 102], "71": [71, 103], "72": [72, 104], "73": [73, 105], "74": [74, 106], "75": [75, 107, 8490], "76": [76, 108], "77": [77, 109], "78": [78, 110], "79": [79, 111], "80": [80, 112], "81": [81, 113], "82": [82, 114], "83": [83, 115], "84": [84, 116], "85": [85, 117], "86": [86, 118], "87": [87, 119], "88": [88, 120], "89": [89, 121], "90": [90, 122], "97": [65, 97], "98": [66, 98], "99": [67, 99], "100": [68, 100], "101": [69, 101], "102": [70, 102], "103": [71, 103], "104": [72, 104], "105": [73, 105], "106": [74, 106], "107": [75, 107, 8490], "108": [76, 108], "109": [77, 109], "110": [78, 110], "111": [79, 111], "112": [80, 112], "113": [81, 113], "114": [82, 114], "115": [83, 115], "116": [84, 116], "117": [85, 117], "118": [86, 118], "119": [87, 119], "120": [88, 120], "121": [89, 121], "122": [90, 122], "192": [192, 224], "193": [193, 225], "194": [194, 226], "195": [195, 227], "196": [196, 228], "197": [197, 229, 8491], "198": [198, 230], "199": [199, 231], "200": [200, 232], "201": [201, 233], "202": [202, 234], "203": [203, 235], "204": [204, 236], "205": [205, 237], "206": [206, 238], "207": [207, 239], "208": [208, 240], "209": [209, 241], "210": [210, 242], "211": [211, 243], "212": [212, 244], "213": [213, 245], "214": [214, 246], "216": [216, 248], "217": [217, 249], "218": [218, 250], "219": [219, 251], "220": [220, 252], "221": [221, 253], "222": [222, 254], "223": [223, 7838], "224": [192, 224], "225": [193, 225], "226": [194, 226], "227": [195, 227], "228": [196, 228], "229": [197, 229, 8491], "230": [198, 230], "231": [199, 231], "232": [200, 232], "233": [201, 233], "234": [202, 234], "235": [203, 235], "236": [204, 236], "237": [205, 237], "238": [206, 238], "239": [207, 239], "240": [208, 240], "241": [209, 241], "242": [210, 242], "243": [211, 243], "244": [212, 244], "245": [213, 245], "246": [214, 246], "248": [216, 248], "249": [217, 249], "250": [218, 250], "251": [219, 251], "252": [220, 252], "253": [221, 253], "254": [222, 254], "255": [255, 376], "256": [256, 257], "257": [256, 257], "258": [258, 259], "259": [258, 259], "260": [260, 261], "261": [260, 261], "262": [262, 263], "263": [262, 263], "264": [264, 265], "265": [264, 265], "266": [266, 267], "267": [266, 267], "268": [268, 269], "269": [268, 269], "270": [270, 271], "271": [270, 271], "272": [272, 273], "273": [272, 273], "274": [274, 275], "275": [274, 275], "276": [276, 277], "277": [276, 277], "278": [278, 279], "279": [278, 279], "280": [280, 281], "281": [280, 281], "282": [282, 283], "283": [282, 283], "284": [284, 285], "285": [284, 285], "286": [286, 287], "287": [286, 287], "288": [288, 289], "289": [288, 289], "290": [290, 291], "291": [290, 291], "292": [292, 293], "293": [292, 293], "294": [294, 295], "295": [294, 295], "296": [296, 297], "297": [296, 297], "298": [298, 299], "299": [298, 299], "300": [300, 301], "301": [300, 301], "302": [302, 303], "303": [302, 303], "306": [306, 307], "307": [306, 307], "308": [308, 309], "309": [308, 309], "310": [310, 311], "311": [310, 311], "313": [313, 314], "314": [313, 314], "315": [315, 316], "316": [315, 316], "317": [317, 318], "318": [317, 318], "319": [319, 320], "320": [319, 320], "321": [321, 322], "322": [321, 322], "323": [323, 324], "324": [323, 324], "325": [325, 326], "326": [325, 326], "327": [327, 328], "328": [327, 328], "330": [330, 331], "331": [330, 331], "332": [332, 333], "333": [332, 333], "334": [334, 335], "335": [334, 335], "336": [336, 337], "337": [336, 337], "338": [338, 339], "339": [338, 339], "340": [340, 341], "341": [340, 341], "342": [342, 343], "343": [342, 343], "344": [344, 345], "345": [344, 345], "346": [346, 347], "347": [346, 347], "348": [348, 349], "349": [348, 349], "350": [350, 351], "351": [350, 351], "352": [352, 353], "353": [352, 353], "354": [354, 355], "355": [354, 355], "356": [356, 357], "357": [356, 357], "358": [358, 359], "359": [358, 359], "360": [360, 361], "361": [360, 361], "362": [362, 363], "363": [362, 363], "364": [364, 365], "365": [364, 365], "366": [366, 367], "367": [366, 367], "368": [368, 369], "369": [368, 369], "370": [370, 371], "371": [370, 371], "372": [372, 373], "373": [372, 373], "374": [374, 375], "375": [374, 375], "376": [255, 376], "377": [377, 378], "378": [377, 378], "379": [379, 380], "380": [379, 380], "381": [381, 382], "382": [381, 382], "384": [384, 579], "385": [385, 595], "386": [386, 387], "387": [386, 387], "388": [388, 389], "389": [388, 389], "390": [390, 596], "391": [391, 392], "392": [391, 392], "393": [393, 598], "394": [394, 599], "395": [395, 396], "396": [395, 396], "398": [398, 477], "399": [399, 601], "400": [400, 603], "401": [401, 402], "402": [401, 402], "403": [403, 608], "404": [404, 611], "405": [405, 502], "406": [406, 617], "407": [407, 616], "408": [408, 409], "409": [408, 409], "410": [410, 573], "412": [412, 623], "413": [413, 626], "414": [414, 544], "415": [415, 629], "416": [416, 417], "417": [416, 417], "418": [418, 419], "419": [418, 419], "420": [420, 421], "421": [420, 421], "422": [422, 640], "423": [423, 424], "424": [423, 424], "425": [425, 643], "428": [428, 429], "429": [428, 429], "430": [430, 648], "431": [431, 432], "432": [431, 432], "433": [433, 650], "434": [434, 651], "435": [435, 436], "436": [435, 436], "437": [437, 438], "438": [437, 438], "439": [439, 658], "440": [440, 441], "441": [440, 441], "444": [444, 445], "445": [444, 445], "447": [447, 503], "452": [452, 453, 454], "453": [452, 453, 454], "454": [452, 453, 454], "455": [455, 456, 457], "456": [455, 456, 457], "457": [455, 456, 457], "458": [458, 459, 460], "459": [458, 459, 460], "460": [458, 459, 460], "461": [461, 462], "462": [461, 462], "463": [463, 464], "464": [463, 464], "465": [465, 466], "466": [465, 466], "467": [467, 468], "468": [467, 468], "469": [469, 470], "470": [469, 470], "471": [471, 472], "472": [471, 472], "473": [473, 474], "474": [473, 474], "475": [475, 476], "476": [475, 476], "477": [398, 477], "478": [478, 479], "479": [478, 479], "480": [480, 481], "481": [480, 481], "482": [482, 483], "483": [482, 483], "484": [484, 485], "485": [484, 485], "486": [486, 487], "487": [486, 487], "488": [488, 489], "489": [488, 489], "490": [490, 491], "491": [490, 491], "492": [492, 493], "493": [492, 493], "494": [494, 495], "495": [494, 495], "497": [497, 498, 499], "498": [497, 498, 499], "499": [497, 498, 499], "500": [500, 501], "501": [500, 501], "502": [405, 502], "503": [447, 503], "504": [504, 505], "505": [504, 505], "506": [506, 507], "507": [506, 507], "508": [508, 509], "509": [508, 509], "510": [510, 511], "511": [510, 511], "512": [512, 513], "513": [512, 513], "514": [514, 515], "515": [514, 515], "516": [516, 517], "517": [516, 517], "518": [518, 519], "519": [518, 519], "520": [520, 521], "521": [520, 521], "522": [522, 523], "523": [522, 523], "524": [524, 525], "525": [524, 525], "526": [526, 527], "527": [526, 527], "528": [528, 529], "529": [528, 529], "530": [530, 531], "531": [530, 531], "532": [532, 533], "533": [532, 533], "534": [534, 535], "535": [534, 535], "536": [536, 537], "537": [536, 537], "538": [538, 539], "539": [538, 539], "540": [540, 541], "541": [540, 541], "542": [542, 543], "543": [542, 543], "544": [414, 544], "546": [546, 547], "547": [546, 547], "548": [548, 549], "549": [548, 549], "550": [550, 551], "551": [550, 551], "552": [552, 553], "553": [552, 553], "554": [554, 555], "555": [554, 555], "556": [556, 557], "557": [556, 557], "558": [558, 559], "559": [558, 559], "560": [560, 561], "561": [560, 561], "562": [562, 563], "563": [562, 563], "570": [570, 11365], "571": [571, 572], "572": [571, 572], "573": [410, 573], "574": [574, 11366], "575": [575, 11390], "576": [576, 11391], "577": [577, 578], "578": [577, 578], "579": [384, 579], "580": [580, 649], "581": [581, 652], "582": [582, 583], "583": [582, 583], "584": [584, 585], "585": [584, 585], "586": [586, 587], "587": [586, 587], "588": [588, 589], "589": [588, 589], "590": [590, 591], "591": [590, 591], "592": [592, 11375], "593": [593, 11373], "594": [594, 11376], "595": [385, 595], "596": [390, 596], "598": [393, 598], "599": [394, 599], "601": [399, 601], "603": [400, 603], "604": [604, 42923], "608": [403, 608], "609": [609, 42924], "611": [404, 611], "613": [613, 42893], "614": [614, 42922], "616": [407, 616], "617": [406, 617], "618": [618, 42926], "619": [619, 11362], "620": [620, 42925], "623": [412, 623], "625": [625, 11374], "626": [413, 626], "629": [415, 629], "637": [637, 11364], "640": [422, 640], "642": [642, 42949], "643": [425, 643], "647": [647, 42929], "648": [430, 648], "649": [580, 649], "650": [433, 650], "651": [434, 651], "652": [581, 652], "658": [439, 658], "669": [669, 42930], "670": [670, 42928], "880": [880, 881], "881": [880, 881], "882": [882, 883], "883": [882, 883], "886": [886, 887], "887": [886, 887], "891": [891, 1021], "892": [892, 1022], "893": [893, 1023], "895": [895, 1011], "902": [902, 940], "904": [904, 941], "905": [905, 942], "906": [906, 943], "908": [908, 972], "910": [910, 973], "911": [911, 974], "913": [913, 945], "914": [914, 946], "915": [915, 947], "916": [916, 948], "917": [917, 949], "918": [918, 950], "919": [919, 951], "920": [920, 952, 1012], "921": [921, 953], "922": [922, 954], "923": [923, 955], "924": [924, 956], "925": [925, 957], "926": [926, 958], "927": [927, 959], "928": [928, 960], "929": [929, 961], "931": [931, 963], "932": [932, 964], "933": [933, 965], "934": [934, 966], "935": [935, 967], "936": [936, 968], "937": [937, 969, 8486], "938": [938, 970], "939": [939, 971], "940": [902, 940], "941": [904, 941], "942": [905, 942], "943": [906, 943], "945": [913, 945], "946": [914, 946], "947": [915, 947], "948": [916, 948], "949": [917, 949], "950": [918, 950], "951": [919, 951], "952": [920, 952, 1012], "953": [921, 953], "954": [922, 954], "955": [923, 955], "956": [924, 956], "957": [925, 957], "958": [926, 958], "959": [927, 959], "960": [928, 960], "961": [929, 961], "963": [931, 963], "964": [932, 964], "965": [933, 965], "966": [934, 966], "967": [935, 967], "968": [936, 968], "969": [937, 969, 8486], "970": [938, 970], "971": [939, 971], "972": [908, 972], "973": [910, 973], "974": [911, 974], "975": [975, 983], "983": [975, 983], "984": [984, 985], "985": [984, 985], "986": [986, 987], "987": [986, 987], "988": [988, 989], "989": [988, 989], "990": [990, 991], "991": [990, 991], "992": [992, 993], "993": [992, 993], "994": [994, 995], "995": [994, 995], "996": [996, 997], "997": [996, 997], "998": [998, 999], "999": [998, 999], "1000": [1e3, 1001], "1001": [1e3, 1001], "1002": [1002, 1003], "1003": [1002, 1003], "1004": [1004, 1005], "1005": [1004, 1005], "1006": [1006, 1007], "1007": [1006, 1007], "1010": [1010, 1017], "1011": [895, 1011], "1012": [920, 952, 1012], "1015": [1015, 1016], "1016": [1015, 1016], "1017": [1010, 1017], "1018": [1018, 1019], "1019": [1018, 1019], "1021": [891, 1021], "1022": [892, 1022], "1023": [893, 1023], "1024": [1024, 1104], "1025": [1025, 1105], "1026": [1026, 1106], "1027": [1027, 1107], "1028": [1028, 1108], "1029": [1029, 1109], "1030": [1030, 1110], "1031": [1031, 1111], "1032": [1032, 1112], "1033": [1033, 1113], "1034": [1034, 1114], "1035": [1035, 1115], "1036": [1036, 1116], "1037": [1037, 1117], "1038": [1038, 1118], "1039": [1039, 1119], "1040": [1040, 1072], "1041": [1041, 1073], "1042": [1042, 1074], "1043": [1043, 1075], "1044": [1044, 1076], "1045": [1045, 1077], "1046": [1046, 1078], "1047": [1047, 1079], "1048": [1048, 1080], "1049": [1049, 1081], "1050": [1050, 1082], "1051": [1051, 1083], "1052": [1052, 1084], "1053": [1053, 1085], "1054": [1054, 1086], "1055": [1055, 1087], "1056": [1056, 1088], "1057": [1057, 1089], "1058": [1058, 1090], "1059": [1059, 1091], "1060": [1060, 1092], "1061": [1061, 1093], "1062": [1062, 1094], "1063": [1063, 1095], "1064": [1064, 1096], "1065": [1065, 1097], "1066": [1066, 1098], "1067": [1067, 1099], "1068": [1068, 1100], "1069": [1069, 1101], "1070": [1070, 1102], "1071": [1071, 1103], "1072": [1040, 1072], "1073": [1041, 1073], "1074": [1042, 1074], "1075": [1043, 1075], "1076": [1044, 1076], "1077": [1045, 1077], "1078": [1046, 1078], "1079": [1047, 1079], "1080": [1048, 1080], "1081": [1049, 1081], "1082": [1050, 1082], "1083": [1051, 1083], "1084": [1052, 1084], "1085": [1053, 1085], "1086": [1054, 1086], "1087": [1055, 1087], "1088": [1056, 1088], "1089": [1057, 1089], "1090": [1058, 1090], "1091": [1059, 1091], "1092": [1060, 1092], "1093": [1061, 1093], "1094": [1062, 1094], "1095": [1063, 1095], "1096": [1064, 1096], "1097": [1065, 1097], "1098": [1066, 1098], "1099": [1067, 1099], "1100": [1068, 1100], "1101": [1069, 1101], "1102": [1070, 1102], "1103": [1071, 1103], "1104": [1024, 1104], "1105": [1025, 1105], "1106": [1026, 1106], "1107": [1027, 1107], "1108": [1028, 1108], "1109": [1029, 1109], "1110": [1030, 1110], "1111": [1031, 1111], "1112": [1032, 1112], "1113": [1033, 1113], "1114": [1034, 1114], "1115": [1035, 1115], "1116": [1036, 1116], "1117": [1037, 1117], "1118": [1038, 1118], "1119": [1039, 1119], "1120": [1120, 1121], "1121": [1120, 1121], "1122": [1122, 1123], "1123": [1122, 1123], "1124": [1124, 1125], "1125": [1124, 1125], "1126": [1126, 1127], "1127": [1126, 1127], "1128": [1128, 1129], "1129": [1128, 1129], "1130": [1130, 1131], "1131": [1130, 1131], "1132": [1132, 1133], "1133": [1132, 1133], "1134": [1134, 1135], "1135": [1134, 1135], "1136": [1136, 1137], "1137": [1136, 1137], "1138": [1138, 1139], "1139": [1138, 1139], "1140": [1140, 1141], "1141": [1140, 1141], "1142": [1142, 1143], "1143": [1142, 1143], "1144": [1144, 1145], "1145": [1144, 1145], "1146": [1146, 1147], "1147": [1146, 1147], "1148": [1148, 1149], "1149": [1148, 1149], "1150": [1150, 1151], "1151": [1150, 1151], "1152": [1152, 1153], "1153": [1152, 1153], "1162": [1162, 1163], "1163": [1162, 1163], "1164": [1164, 1165], "1165": [1164, 1165], "1166": [1166, 1167], "1167": [1166, 1167], "1168": [1168, 1169], "1169": [1168, 1169], "1170": [1170, 1171], "1171": [1170, 1171], "1172": [1172, 1173], "1173": [1172, 1173], "1174": [1174, 1175], "1175": [1174, 1175], "1176": [1176, 1177], "1177": [1176, 1177], "1178": [1178, 1179], "1179": [1178, 1179], "1180": [1180, 1181], "1181": [1180, 1181], "1182": [1182, 1183], "1183": [1182, 1183], "1184": [1184, 1185], "1185": [1184, 1185], "1186": [1186, 1187], "1187": [1186, 1187], "1188": [1188, 1189], "1189": [1188, 1189], "1190": [1190, 1191], "1191": [1190, 1191], "1192": [1192, 1193], "1193": [1192, 1193], "1194": [1194, 1195], "1195": [1194, 1195], "1196": [1196, 1197], "1197": [1196, 1197], "1198": [1198, 1199], "1199": [1198, 1199], "1200": [1200, 1201], "1201": [1200, 1201], "1202": [1202, 1203], "1203": [1202, 1203], "1204": [1204, 1205], "1205": [1204, 1205], "1206": [1206, 1207], "1207": [1206, 1207], "1208": [1208, 1209], "1209": [1208, 1209], "1210": [1210, 1211], "1211": [1210, 1211], "1212": [1212, 1213], "1213": [1212, 1213], "1214": [1214, 1215], "1215": [1214, 1215], "1216": [1216, 1231], "1217": [1217, 1218], "1218": [1217, 1218], "1219": [1219, 1220], "1220": [1219, 1220], "1221": [1221, 1222], "1222": [1221, 1222], "1223": [1223, 1224], "1224": [1223, 1224], "1225": [1225, 1226], "1226": [1225, 1226], "1227": [1227, 1228], "1228": [1227, 1228], "1229": [1229, 1230], "1230": [1229, 1230], "1231": [1216, 1231], "1232": [1232, 1233], "1233": [1232, 1233], "1234": [1234, 1235], "1235": [1234, 1235], "1236": [1236, 1237], "1237": [1236, 1237], "1238": [1238, 1239], "1239": [1238, 1239], "1240": [1240, 1241], "1241": [1240, 1241], "1242": [1242, 1243], "1243": [1242, 1243], "1244": [1244, 1245], "1245": [1244, 1245], "1246": [1246, 1247], "1247": [1246, 1247], "1248": [1248, 1249], "1249": [1248, 1249], "1250": [1250, 1251], "1251": [1250, 1251], "1252": [1252, 1253], "1253": [1252, 1253], "1254": [1254, 1255], "1255": [1254, 1255], "1256": [1256, 1257], "1257": [1256, 1257], "1258": [1258, 1259], "1259": [1258, 1259], "1260": [1260, 1261], "1261": [1260, 1261], "1262": [1262, 1263], "1263": [1262, 1263], "1264": [1264, 1265], "1265": [1264, 1265], "1266": [1266, 1267], "1267": [1266, 1267], "1268": [1268, 1269], "1269": [1268, 1269], "1270": [1270, 1271], "1271": [1270, 1271], "1272": [1272, 1273], "1273": [1272, 1273], "1274": [1274, 1275], "1275": [1274, 1275], "1276": [1276, 1277], "1277": [1276, 1277], "1278": [1278, 1279], "1279": [1278, 1279], "1280": [1280, 1281], "1281": [1280, 1281], "1282": [1282, 1283], "1283": [1282, 1283], "1284": [1284, 1285], "1285": [1284, 1285], "1286": [1286, 1287], "1287": [1286, 1287], "1288": [1288, 1289], "1289": [1288, 1289], "1290": [1290, 1291], "1291": [1290, 1291], "1292": [1292, 1293], "1293": [1292, 1293], "1294": [1294, 1295], "1295": [1294, 1295], "1296": [1296, 1297], "1297": [1296, 1297], "1298": [1298, 1299], "1299": [1298, 1299], "1300": [1300, 1301], "1301": [1300, 1301], "1302": [1302, 1303], "1303": [1302, 1303], "1304": [1304, 1305], "1305": [1304, 1305], "1306": [1306, 1307], "1307": [1306, 1307], "1308": [1308, 1309], "1309": [1308, 1309], "1310": [1310, 1311], "1311": [1310, 1311], "1312": [1312, 1313], "1313": [1312, 1313], "1314": [1314, 1315], "1315": [1314, 1315], "1316": [1316, 1317], "1317": [1316, 1317], "1318": [1318, 1319], "1319": [1318, 1319], "1320": [1320, 1321], "1321": [1320, 1321], "1322": [1322, 1323], "1323": [1322, 1323], "1324": [1324, 1325], "1325": [1324, 1325], "1326": [1326, 1327], "1327": [1326, 1327], "1329": [1329, 1377], "1330": [1330, 1378], "1331": [1331, 1379], "1332": [1332, 1380], "1333": [1333, 1381], "1334": [1334, 1382], "1335": [1335, 1383], "1336": [1336, 1384], "1337": [1337, 1385], "1338": [1338, 1386], "1339": [1339, 1387], "1340": [1340, 1388], "1341": [1341, 1389], "1342": [1342, 1390], "1343": [1343, 1391], "1344": [1344, 1392], "1345": [1345, 1393], "1346": [1346, 1394], "1347": [1347, 1395], "1348": [1348, 1396], "1349": [1349, 1397], "1350": [1350, 1398], "1351": [1351, 1399], "1352": [1352, 1400], "1353": [1353, 1401], "1354": [1354, 1402], "1355": [1355, 1403], "1356": [1356, 1404], "1357": [1357, 1405], "1358": [1358, 1406], "1359": [1359, 1407], "1360": [1360, 1408], "1361": [1361, 1409], "1362": [1362, 1410], "1363": [1363, 1411], "1364": [1364, 1412], "1365": [1365, 1413], "1366": [1366, 1414], "1377": [1329, 1377], "1378": [1330, 1378], "1379": [1331, 1379], "1380": [1332, 1380], "1381": [1333, 1381], "1382": [1334, 1382], "1383": [1335, 1383], "1384": [1336, 1384], "1385": [1337, 1385], "1386": [1338, 1386], "1387": [1339, 1387], "1388": [1340, 1388], "1389": [1341, 1389], "1390": [1342, 1390], "1391": [1343, 1391], "1392": [1344, 1392], "1393": [1345, 1393], "1394": [1346, 1394], "1395": [1347, 1395], "1396": [1348, 1396], "1397": [1349, 1397], "1398": [1350, 1398], "1399": [1351, 1399], "1400": [1352, 1400], "1401": [1353, 1401], "1402": [1354, 1402], "1403": [1355, 1403], "1404": [1356, 1404], "1405": [1357, 1405], "1406": [1358, 1406], "1407": [1359, 1407], "1408": [1360, 1408], "1409": [1361, 1409], "1410": [1362, 1410], "1411": [1363, 1411], "1412": [1364, 1412], "1413": [1365, 1413], "1414": [1366, 1414], "4256": [4256, 11520], "4257": [4257, 11521], "4258": [4258, 11522], "4259": [4259, 11523], "4260": [4260, 11524], "4261": [4261, 11525], "4262": [4262, 11526], "4263": [4263, 11527], "4264": [4264, 11528], "4265": [4265, 11529], "4266": [4266, 11530], "4267": [4267, 11531], "4268": [4268, 11532], "4269": [4269, 11533], "4270": [4270, 11534], "4271": [4271, 11535], "4272": [4272, 11536], "4273": [4273, 11537], "4274": [4274, 11538], "4275": [4275, 11539], "4276": [4276, 11540], "4277": [4277, 11541], "4278": [4278, 11542], "4279": [4279, 11543], "4280": [4280, 11544], "4281": [4281, 11545], "4282": [4282, 11546], "4283": [4283, 11547], "4284": [4284, 11548], "4285": [4285, 11549], "4286": [4286, 11550], "4287": [4287, 11551], "4288": [4288, 11552], "4289": [4289, 11553], "4290": [4290, 11554], "4291": [4291, 11555], "4292": [4292, 11556], "4293": [4293, 11557], "4295": [4295, 11559], "4301": [4301, 11565], "4304": [4304, 7312], "4305": [4305, 7313], "4306": [4306, 7314], "4307": [4307, 7315], "4308": [4308, 7316], "4309": [4309, 7317], "4310": [4310, 7318], "4311": [4311, 7319], "4312": [4312, 7320], "4313": [4313, 7321], "4314": [4314, 7322], "4315": [4315, 7323], "4316": [4316, 7324], "4317": [4317, 7325], "4318": [4318, 7326], "4319": [4319, 7327], "4320": [4320, 7328], "4321": [4321, 7329], "4322": [4322, 7330], "4323": [4323, 7331], "4324": [4324, 7332], "4325": [4325, 7333], "4326": [4326, 7334], "4327": [4327, 7335], "4328": [4328, 7336], "4329": [4329, 7337], "4330": [4330, 7338], "4331": [4331, 7339], "4332": [4332, 7340], "4333": [4333, 7341], "4334": [4334, 7342], "4335": [4335, 7343], "4336": [4336, 7344], "4337": [4337, 7345], "4338": [4338, 7346], "4339": [4339, 7347], "4340": [4340, 7348], "4341": [4341, 7349], "4342": [4342, 7350], "4343": [4343, 7351], "4344": [4344, 7352], "4345": [4345, 7353], "4346": [4346, 7354], "4349": [4349, 7357], "4350": [4350, 7358], "4351": [4351, 7359], "5024": [5024, 43888], "5025": [5025, 43889], "5026": [5026, 43890], "5027": [5027, 43891], "5028": [5028, 43892], "5029": [5029, 43893], "5030": [5030, 43894], "5031": [5031, 43895], "5032": [5032, 43896], "5033": [5033, 43897], "5034": [5034, 43898], "5035": [5035, 43899], "5036": [5036, 43900], "5037": [5037, 43901], "5038": [5038, 43902], "5039": [5039, 43903], "5040": [5040, 43904], "5041": [5041, 43905], "5042": [5042, 43906], "5043": [5043, 43907], "5044": [5044, 43908], "5045": [5045, 43909], "5046": [5046, 43910], "5047": [5047, 43911], "5048": [5048, 43912], "5049": [5049, 43913], "5050": [5050, 43914], "5051": [5051, 43915], "5052": [5052, 43916], "5053": [5053, 43917], "5054": [5054, 43918], "5055": [5055, 43919], "5056": [5056, 43920], "5057": [5057, 43921], "5058": [5058, 43922], "5059": [5059, 43923], "5060": [5060, 43924], "5061": [5061, 43925], "5062": [5062, 43926], "5063": [5063, 43927], "5064": [5064, 43928], "5065": [5065, 43929], "5066": [5066, 43930], "5067": [5067, 43931], "5068": [5068, 43932], "5069": [5069, 43933], "5070": [5070, 43934], "5071": [5071, 43935], "5072": [5072, 43936], "5073": [5073, 43937], "5074": [5074, 43938], "5075": [5075, 43939], "5076": [5076, 43940], "5077": [5077, 43941], "5078": [5078, 43942], "5079": [5079, 43943], "5080": [5080, 43944], "5081": [5081, 43945], "5082": [5082, 43946], "5083": [5083, 43947], "5084": [5084, 43948], "5085": [5085, 43949], "5086": [5086, 43950], "5087": [5087, 43951], "5088": [5088, 43952], "5089": [5089, 43953], "5090": [5090, 43954], "5091": [5091, 43955], "5092": [5092, 43956], "5093": [5093, 43957], "5094": [5094, 43958], "5095": [5095, 43959], "5096": [5096, 43960], "5097": [5097, 43961], "5098": [5098, 43962], "5099": [5099, 43963], "5100": [5100, 43964], "5101": [5101, 43965], "5102": [5102, 43966], "5103": [5103, 43967], "5104": [5104, 5112], "5105": [5105, 5113], "5106": [5106, 5114], "5107": [5107, 5115], "5108": [5108, 5116], "5109": [5109, 5117], "5112": [5104, 5112], "5113": [5105, 5113], "5114": [5106, 5114], "5115": [5107, 5115], "5116": [5108, 5116], "5117": [5109, 5117], "7312": [4304, 7312], "7313": [4305, 7313], "7314": [4306, 7314], "7315": [4307, 7315], "7316": [4308, 7316], "7317": [4309, 7317], "7318": [4310, 7318], "7319": [4311, 7319], "7320": [4312, 7320], "7321": [4313, 7321], "7322": [4314, 7322], "7323": [4315, 7323], "7324": [4316, 7324], "7325": [4317, 7325], "7326": [4318, 7326], "7327": [4319, 7327], "7328": [4320, 7328], "7329": [4321, 7329], "7330": [4322, 7330], "7331": [4323, 7331], "7332": [4324, 7332], "7333": [4325, 7333], "7334": [4326, 7334], "7335": [4327, 7335], "7336": [4328, 7336], "7337": [4329, 7337], "7338": [4330, 7338], "7339": [4331, 7339], "7340": [4332, 7340], "7341": [4333, 7341], "7342": [4334, 7342], "7343": [4335, 7343], "7344": [4336, 7344], "7345": [4337, 7345], "7346": [4338, 7346], "7347": [4339, 7347], "7348": [4340, 7348], "7349": [4341, 7349], "7350": [4342, 7350], "7351": [4343, 7351], "7352": [4344, 7352], "7353": [4345, 7353], "7354": [4346, 7354], "7357": [4349, 7357], "7358": [4350, 7358], "7359": [4351, 7359], "7545": [7545, 42877], "7549": [7549, 11363], "7566": [7566, 42950], "7680": [7680, 7681], "7681": [7680, 7681], "7682": [7682, 7683], "7683": [7682, 7683], "7684": [7684, 7685], "7685": [7684, 7685], "7686": [7686, 7687], "7687": [7686, 7687], "7688": [7688, 7689], "7689": [7688, 7689], "7690": [7690, 7691], "7691": [7690, 7691], "7692": [7692, 7693], "7693": [7692, 7693], "7694": [7694, 7695], "7695": [7694, 7695], "7696": [7696, 7697], "7697": [7696, 7697], "7698": [7698, 7699], "7699": [7698, 7699], "7700": [7700, 7701], "7701": [7700, 7701], "7702": [7702, 7703], "7703": [7702, 7703], "7704": [7704, 7705], "7705": [7704, 7705], "7706": [7706, 7707], "7707": [7706, 7707], "7708": [7708, 7709], "7709": [7708, 7709], "7710": [7710, 7711], "7711": [7710, 7711], "7712": [7712, 7713], "7713": [7712, 7713], "7714": [7714, 7715], "7715": [7714, 7715], "7716": [7716, 7717], "7717": [7716, 7717], "7718": [7718, 7719], "7719": [7718, 7719], "7720": [7720, 7721], "7721": [7720, 7721], "7722": [7722, 7723], "7723": [7722, 7723], "7724": [7724, 7725], "7725": [7724, 7725], "7726": [7726, 7727], "7727": [7726, 7727], "7728": [7728, 7729], "7729": [7728, 7729], "7730": [7730, 7731], "7731": [7730, 7731], "7732": [7732, 7733], "7733": [7732, 7733], "7734": [7734, 7735], "7735": [7734, 7735], "7736": [7736, 7737], "7737": [7736, 7737], "7738": [7738, 7739], "7739": [7738, 7739], "7740": [7740, 7741], "7741": [7740, 7741], "7742": [7742, 7743], "7743": [7742, 7743], "7744": [7744, 7745], "7745": [7744, 7745], "7746": [7746, 7747], "7747": [7746, 7747], "7748": [7748, 7749], "7749": [7748, 7749], "7750": [7750, 7751], "7751": [7750, 7751], "7752": [7752, 7753], "7753": [7752, 7753], "7754": [7754, 7755], "7755": [7754, 7755], "7756": [7756, 7757], "7757": [7756, 7757], "7758": [7758, 7759], "7759": [7758, 7759], "7760": [7760, 7761], "7761": [7760, 7761], "7762": [7762, 7763], "7763": [7762, 7763], "7764": [7764, 7765], "7765": [7764, 7765], "7766": [7766, 7767], "7767": [7766, 7767], "7768": [7768, 7769], "7769": [7768, 7769], "7770": [7770, 7771], "7771": [7770, 7771], "7772": [7772, 7773], "7773": [7772, 7773], "7774": [7774, 7775], "7775": [7774, 7775], "7776": [7776, 7777], "7777": [7776, 7777], "7778": [7778, 7779], "7779": [7778, 7779], "7780": [7780, 7781], "7781": [7780, 7781], "7782": [7782, 7783], "7783": [7782, 7783], "7784": [7784, 7785], "7785": [7784, 7785], "7786": [7786, 7787], "7787": [7786, 7787], "7788": [7788, 7789], "7789": [7788, 7789], "7790": [7790, 7791], "7791": [7790, 7791], "7792": [7792, 7793], "7793": [7792, 7793], "7794": [7794, 7795], "7795": [7794, 7795], "7796": [7796, 7797], "7797": [7796, 7797], "7798": [7798, 7799], "7799": [7798, 7799], "7800": [7800, 7801], "7801": [7800, 7801], "7802": [7802, 7803], "7803": [7802, 7803], "7804": [7804, 7805], "7805": [7804, 7805], "7806": [7806, 7807], "7807": [7806, 7807], "7808": [7808, 7809], "7809": [7808, 7809], "7810": [7810, 7811], "7811": [7810, 7811], "7812": [7812, 7813], "7813": [7812, 7813], "7814": [7814, 7815], "7815": [7814, 7815], "7816": [7816, 7817], "7817": [7816, 7817], "7818": [7818, 7819], "7819": [7818, 7819], "7820": [7820, 7821], "7821": [7820, 7821], "7822": [7822, 7823], "7823": [7822, 7823], "7824": [7824, 7825], "7825": [7824, 7825], "7826": [7826, 7827], "7827": [7826, 7827], "7828": [7828, 7829], "7829": [7828, 7829], "7838": [223, 7838], "7840": [7840, 7841], "7841": [7840, 7841], "7842": [7842, 7843], "7843": [7842, 7843], "7844": [7844, 7845], "7845": [7844, 7845], "7846": [7846, 7847], "7847": [7846, 7847], "7848": [7848, 7849], "7849": [7848, 7849], "7850": [7850, 7851], "7851": [7850, 7851], "7852": [7852, 7853], "7853": [7852, 7853], "7854": [7854, 7855], "7855": [7854, 7855], "7856": [7856, 7857], "7857": [7856, 7857], "7858": [7858, 7859], "7859": [7858, 7859], "7860": [7860, 7861], "7861": [7860, 7861], "7862": [7862, 7863], "7863": [7862, 7863], "7864": [7864, 7865], "7865": [7864, 7865], "7866": [7866, 7867], "7867": [7866, 7867], "7868": [7868, 7869], "7869": [7868, 7869], "7870": [7870, 7871], "7871": [7870, 7871], "7872": [7872, 7873], "7873": [7872, 7873], "7874": [7874, 7875], "7875": [7874, 7875], "7876": [7876, 7877], "7877": [7876, 7877], "7878": [7878, 7879], "7879": [7878, 7879], "7880": [7880, 7881], "7881": [7880, 7881], "7882": [7882, 7883], "7883": [7882, 7883], "7884": [7884, 7885], "7885": [7884, 7885], "7886": [7886, 7887], "7887": [7886, 7887], "7888": [7888, 7889], "7889": [7888, 7889], "7890": [7890, 7891], "7891": [7890, 7891], "7892": [7892, 7893], "7893": [7892, 7893], "7894": [7894, 7895], "7895": [7894, 7895], "7896": [7896, 7897], "7897": [7896, 7897], "7898": [7898, 7899], "7899": [7898, 7899], "7900": [7900, 7901], "7901": [7900, 7901], "7902": [7902, 7903], "7903": [7902, 7903], "7904": [7904, 7905], "7905": [7904, 7905], "7906": [7906, 7907], "7907": [7906, 7907], "7908": [7908, 7909], "7909": [7908, 7909], "7910": [7910, 7911], "7911": [7910, 7911], "7912": [7912, 7913], "7913": [7912, 7913], "7914": [7914, 7915], "7915": [7914, 7915], "7916": [7916, 7917], "7917": [7916, 7917], "7918": [7918, 7919], "7919": [7918, 7919], "7920": [7920, 7921], "7921": [7920, 7921], "7922": [7922, 7923], "7923": [7922, 7923], "7924": [7924, 7925], "7925": [7924, 7925], "7926": [7926, 7927], "7927": [7926, 7927], "7928": [7928, 7929], "7929": [7928, 7929], "7930": [7930, 7931], "7931": [7930, 7931], "7932": [7932, 7933], "7933": [7932, 7933], "7934": [7934, 7935], "7935": [7934, 7935], "7936": [7936, 7944], "7937": [7937, 7945], "7938": [7938, 7946], "7939": [7939, 7947], "7940": [7940, 7948], "7941": [7941, 7949], "7942": [7942, 7950], "7943": [7943, 7951], "7944": [7936, 7944], "7945": [7937, 7945], "7946": [7938, 7946], "7947": [7939, 7947], "7948": [7940, 7948], "7949": [7941, 7949], "7950": [7942, 7950], "7951": [7943, 7951], "7952": [7952, 7960], "7953": [7953, 7961], "7954": [7954, 7962], "7955": [7955, 7963], "7956": [7956, 7964], "7957": [7957, 7965], "7960": [7952, 7960], "7961": [7953, 7961], "7962": [7954, 7962], "7963": [7955, 7963], "7964": [7956, 7964], "7965": [7957, 7965], "7968": [7968, 7976], "7969": [7969, 7977], "7970": [7970, 7978], "7971": [7971, 7979], "7972": [7972, 7980], "7973": [7973, 7981], "7974": [7974, 7982], "7975": [7975, 7983], "7976": [7968, 7976], "7977": [7969, 7977], "7978": [7970, 7978], "7979": [7971, 7979], "7980": [7972, 7980], "7981": [7973, 7981], "7982": [7974, 7982], "7983": [7975, 7983], "7984": [7984, 7992], "7985": [7985, 7993], "7986": [7986, 7994], "7987": [7987, 7995], "7988": [7988, 7996], "7989": [7989, 7997], "7990": [7990, 7998], "7991": [7991, 7999], "7992": [7984, 7992], "7993": [7985, 7993], "7994": [7986, 7994], "7995": [7987, 7995], "7996": [7988, 7996], "7997": [7989, 7997], "7998": [7990, 7998], "7999": [7991, 7999], "8000": [8e3, 8008], "8001": [8001, 8009], "8002": [8002, 8010], "8003": [8003, 8011], "8004": [8004, 8012], "8005": [8005, 8013], "8008": [8e3, 8008], "8009": [8001, 8009], "8010": [8002, 8010], "8011": [8003, 8011], "8012": [8004, 8012], "8013": [8005, 8013], "8017": [8017, 8025], "8019": [8019, 8027], "8021": [8021, 8029], "8023": [8023, 8031], "8025": [8017, 8025], "8027": [8019, 8027], "8029": [8021, 8029], "8031": [8023, 8031], "8032": [8032, 8040], "8033": [8033, 8041], "8034": [8034, 8042], "8035": [8035, 8043], "8036": [8036, 8044], "8037": [8037, 8045], "8038": [8038, 8046], "8039": [8039, 8047], "8040": [8032, 8040], "8041": [8033, 8041], "8042": [8034, 8042], "8043": [8035, 8043], "8044": [8036, 8044], "8045": [8037, 8045], "8046": [8038, 8046], "8047": [8039, 8047], "8048": [8048, 8122], "8049": [8049, 8123], "8050": [8050, 8136], "8051": [8051, 8137], "8052": [8052, 8138], "8053": [8053, 8139], "8054": [8054, 8154], "8055": [8055, 8155], "8056": [8056, 8184], "8057": [8057, 8185], "8058": [8058, 8170], "8059": [8059, 8171], "8060": [8060, 8186], "8061": [8061, 8187], "8064": [8064, 8072], "8065": [8065, 8073], "8066": [8066, 8074], "8067": [8067, 8075], "8068": [8068, 8076], "8069": [8069, 8077], "8070": [8070, 8078], "8071": [8071, 8079], "8072": [8064, 8072], "8073": [8065, 8073], "8074": [8066, 8074], "8075": [8067, 8075], "8076": [8068, 8076], "8077": [8069, 8077], "8078": [8070, 8078], "8079": [8071, 8079], "8080": [8080, 8088], "8081": [8081, 8089], "8082": [8082, 8090], "8083": [8083, 8091], "8084": [8084, 8092], "8085": [8085, 8093], "8086": [8086, 8094], "8087": [8087, 8095], "8088": [8080, 8088], "8089": [8081, 8089], "8090": [8082, 8090], "8091": [8083, 8091], "8092": [8084, 8092], "8093": [8085, 8093], "8094": [8086, 8094], "8095": [8087, 8095], "8096": [8096, 8104], "8097": [8097, 8105], "8098": [8098, 8106], "8099": [8099, 8107], "8100": [8100, 8108], "8101": [8101, 8109], "8102": [8102, 8110], "8103": [8103, 8111], "8104": [8096, 8104], "8105": [8097, 8105], "8106": [8098, 8106], "8107": [8099, 8107], "8108": [8100, 8108], "8109": [8101, 8109], "8110": [8102, 8110], "8111": [8103, 8111], "8112": [8112, 8120], "8113": [8113, 8121], "8115": [8115, 8124], "8120": [8112, 8120], "8121": [8113, 8121], "8122": [8048, 8122], "8123": [8049, 8123], "8124": [8115, 8124], "8131": [8131, 8140], "8136": [8050, 8136], "8137": [8051, 8137], "8138": [8052, 8138], "8139": [8053, 8139], "8140": [8131, 8140], "8144": [8144, 8152], "8145": [8145, 8153], "8152": [8144, 8152], "8153": [8145, 8153], "8154": [8054, 8154], "8155": [8055, 8155], "8160": [8160, 8168], "8161": [8161, 8169], "8165": [8165, 8172], "8168": [8160, 8168], "8169": [8161, 8169], "8170": [8058, 8170], "8171": [8059, 8171], "8172": [8165, 8172], "8179": [8179, 8188], "8184": [8056, 8184], "8185": [8057, 8185], "8186": [8060, 8186], "8187": [8061, 8187], "8188": [8179, 8188], "8486": [937, 969, 8486], "8490": [75, 107, 8490], "8491": [197, 229, 8491], "8498": [8498, 8526], "8526": [8498, 8526], "8544": [8544, 8560], "8545": [8545, 8561], "8546": [8546, 8562], "8547": [8547, 8563], "8548": [8548, 8564], "8549": [8549, 8565], "8550": [8550, 8566], "8551": [8551, 8567], "8552": [8552, 8568], "8553": [8553, 8569], "8554": [8554, 8570], "8555": [8555, 8571], "8556": [8556, 8572], "8557": [8557, 8573], "8558": [8558, 8574], "8559": [8559, 8575], "8560": [8544, 8560], "8561": [8545, 8561], "8562": [8546, 8562], "8563": [8547, 8563], "8564": [8548, 8564], "8565": [8549, 8565], "8566": [8550, 8566], "8567": [8551, 8567], "8568": [8552, 8568], "8569": [8553, 8569], "8570": [8554, 8570], "8571": [8555, 8571], "8572": [8556, 8572], "8573": [8557, 8573], "8574": [8558, 8574], "8575": [8559, 8575], "8579": [8579, 8580], "8580": [8579, 8580], "9398": [9398, 9424], "9399": [9399, 9425], "9400": [9400, 9426], "9401": [9401, 9427], "9402": [9402, 9428], "9403": [9403, 9429], "9404": [9404, 9430], "9405": [9405, 9431], "9406": [9406, 9432], "9407": [9407, 9433], "9408": [9408, 9434], "9409": [9409, 9435], "9410": [9410, 9436], "9411": [9411, 9437], "9412": [9412, 9438], "9413": [9413, 9439], "9414": [9414, 9440], "9415": [9415, 9441], "9416": [9416, 9442], "9417": [9417, 9443], "9418": [9418, 9444], "9419": [9419, 9445], "9420": [9420, 9446], "9421": [9421, 9447], "9422": [9422, 9448], "9423": [9423, 9449], "9424": [9398, 9424], "9425": [9399, 9425], "9426": [9400, 9426], "9427": [9401, 9427], "9428": [9402, 9428], "9429": [9403, 9429], "9430": [9404, 9430], "9431": [9405, 9431], "9432": [9406, 9432], "9433": [9407, 9433], "9434": [9408, 9434], "9435": [9409, 9435], "9436": [9410, 9436], "9437": [9411, 9437], "9438": [9412, 9438], "9439": [9413, 9439], "9440": [9414, 9440], "9441": [9415, 9441], "9442": [9416, 9442], "9443": [9417, 9443], "9444": [9418, 9444], "9445": [9419, 9445], "9446": [9420, 9446], "9447": [9421, 9447], "9448": [9422, 9448], "9449": [9423, 9449], "11264": [11264, 11312], "11265": [11265, 11313], "11266": [11266, 11314], "11267": [11267, 11315], "11268": [11268, 11316], "11269": [11269, 11317], "11270": [11270, 11318], "11271": [11271, 11319], "11272": [11272, 11320], "11273": [11273, 11321], "11274": [11274, 11322], "11275": [11275, 11323], "11276": [11276, 11324], "11277": [11277, 11325], "11278": [11278, 11326], "11279": [11279, 11327], "11280": [11280, 11328], "11281": [11281, 11329], "11282": [11282, 11330], "11283": [11283, 11331], "11284": [11284, 11332], "11285": [11285, 11333], "11286": [11286, 11334], "11287": [11287, 11335], "11288": [11288, 11336], "11289": [11289, 11337], "11290": [11290, 11338], "11291": [11291, 11339], "11292": [11292, 11340], "11293": [11293, 11341], "11294": [11294, 11342], "11295": [11295, 11343], "11296": [11296, 11344], "11297": [11297, 11345], "11298": [11298, 11346], "11299": [11299, 11347], "11300": [11300, 11348], "11301": [11301, 11349], "11302": [11302, 11350], "11303": [11303, 11351], "11304": [11304, 11352], "11305": [11305, 11353], "11306": [11306, 11354], "11307": [11307, 11355], "11308": [11308, 11356], "11309": [11309, 11357], "11310": [11310, 11358], "11311": [11311, 11359], "11312": [11264, 11312], "11313": [11265, 11313], "11314": [11266, 11314], "11315": [11267, 11315], "11316": [11268, 11316], "11317": [11269, 11317], "11318": [11270, 11318], "11319": [11271, 11319], "11320": [11272, 11320], "11321": [11273, 11321], "11322": [11274, 11322], "11323": [11275, 11323], "11324": [11276, 11324], "11325": [11277, 11325], "11326": [11278, 11326], "11327": [11279, 11327], "11328": [11280, 11328], "11329": [11281, 11329], "11330": [11282, 11330], "11331": [11283, 11331], "11332": [11284, 11332], "11333": [11285, 11333], "11334": [11286, 11334], "11335": [11287, 11335], "11336": [11288, 11336], "11337": [11289, 11337], "11338": [11290, 11338], "11339": [11291, 11339], "11340": [11292, 11340], "11341": [11293, 11341], "11342": [11294, 11342], "11343": [11295, 11343], "11344": [11296, 11344], "11345": [11297, 11345], "11346": [11298, 11346], "11347": [11299, 11347], "11348": [11300, 11348], "11349": [11301, 11349], "11350": [11302, 11350], "11351": [11303, 11351], "11352": [11304, 11352], "11353": [11305, 11353], "11354": [11306, 11354], "11355": [11307, 11355], "11356": [11308, 11356], "11357": [11309, 11357], "11358": [11310, 11358], "11359": [11311, 11359], "11360": [11360, 11361], "11361": [11360, 11361], "11362": [619, 11362], "11363": [7549, 11363], "11364": [637, 11364], "11365": [570, 11365], "11366": [574, 11366], "11367": [11367, 11368], "11368": [11367, 11368], "11369": [11369, 11370], "11370": [11369, 11370], "11371": [11371, 11372], "11372": [11371, 11372], "11373": [593, 11373], "11374": [625, 11374], "11375": [592, 11375], "11376": [594, 11376], "11378": [11378, 11379], "11379": [11378, 11379], "11381": [11381, 11382], "11382": [11381, 11382], "11390": [575, 11390], "11391": [576, 11391], "11392": [11392, 11393], "11393": [11392, 11393], "11394": [11394, 11395], "11395": [11394, 11395], "11396": [11396, 11397], "11397": [11396, 11397], "11398": [11398, 11399], "11399": [11398, 11399], "11400": [11400, 11401], "11401": [11400, 11401], "11402": [11402, 11403], "11403": [11402, 11403], "11404": [11404, 11405], "11405": [11404, 11405], "11406": [11406, 11407], "11407": [11406, 11407], "11408": [11408, 11409], "11409": [11408, 11409], "11410": [11410, 11411], "11411": [11410, 11411], "11412": [11412, 11413], "11413": [11412, 11413], "11414": [11414, 11415], "11415": [11414, 11415], "11416": [11416, 11417], "11417": [11416, 11417], "11418": [11418, 11419], "11419": [11418, 11419], "11420": [11420, 11421], "11421": [11420, 11421], "11422": [11422, 11423], "11423": [11422, 11423], "11424": [11424, 11425], "11425": [11424, 11425], "11426": [11426, 11427], "11427": [11426, 11427], "11428": [11428, 11429], "11429": [11428, 11429], "11430": [11430, 11431], "11431": [11430, 11431], "11432": [11432, 11433], "11433": [11432, 11433], "11434": [11434, 11435], "11435": [11434, 11435], "11436": [11436, 11437], "11437": [11436, 11437], "11438": [11438, 11439], "11439": [11438, 11439], "11440": [11440, 11441], "11441": [11440, 11441], "11442": [11442, 11443], "11443": [11442, 11443], "11444": [11444, 11445], "11445": [11444, 11445], "11446": [11446, 11447], "11447": [11446, 11447], "11448": [11448, 11449], "11449": [11448, 11449], "11450": [11450, 11451], "11451": [11450, 11451], "11452": [11452, 11453], "11453": [11452, 11453], "11454": [11454, 11455], "11455": [11454, 11455], "11456": [11456, 11457], "11457": [11456, 11457], "11458": [11458, 11459], "11459": [11458, 11459], "11460": [11460, 11461], "11461": [11460, 11461], "11462": [11462, 11463], "11463": [11462, 11463], "11464": [11464, 11465], "11465": [11464, 11465], "11466": [11466, 11467], "11467": [11466, 11467], "11468": [11468, 11469], "11469": [11468, 11469], "11470": [11470, 11471], "11471": [11470, 11471], "11472": [11472, 11473], "11473": [11472, 11473], "11474": [11474, 11475], "11475": [11474, 11475], "11476": [11476, 11477], "11477": [11476, 11477], "11478": [11478, 11479], "11479": [11478, 11479], "11480": [11480, 11481], "11481": [11480, 11481], "11482": [11482, 11483], "11483": [11482, 11483], "11484": [11484, 11485], "11485": [11484, 11485], "11486": [11486, 11487], "11487": [11486, 11487], "11488": [11488, 11489], "11489": [11488, 11489], "11490": [11490, 11491], "11491": [11490, 11491], "11499": [11499, 11500], "11500": [11499, 11500], "11501": [11501, 11502], "11502": [11501, 11502], "11506": [11506, 11507], "11507": [11506, 11507], "11520": [4256, 11520], "11521": [4257, 11521], "11522": [4258, 11522], "11523": [4259, 11523], "11524": [4260, 11524], "11525": [4261, 11525], "11526": [4262, 11526], "11527": [4263, 11527], "11528": [4264, 11528], "11529": [4265, 11529], "11530": [4266, 11530], "11531": [4267, 11531], "11532": [4268, 11532], "11533": [4269, 11533], "11534": [4270, 11534], "11535": [4271, 11535], "11536": [4272, 11536], "11537": [4273, 11537], "11538": [4274, 11538], "11539": [4275, 11539], "11540": [4276, 11540], "11541": [4277, 11541], "11542": [4278, 11542], "11543": [4279, 11543], "11544": [4280, 11544], "11545": [4281, 11545], "11546": [4282, 11546], "11547": [4283, 11547], "11548": [4284, 11548], "11549": [4285, 11549], "11550": [4286, 11550], "11551": [4287, 11551], "11552": [4288, 11552], "11553": [4289, 11553], "11554": [4290, 11554], "11555": [4291, 11555], "11556": [4292, 11556], "11557": [4293, 11557], "11559": [4295, 11559], "11565": [4301, 11565], "42560": [42560, 42561], "42561": [42560, 42561], "42562": [42562, 42563], "42563": [42562, 42563], "42564": [42564, 42565], "42565": [42564, 42565], "42566": [42566, 42567], "42567": [42566, 42567], "42568": [42568, 42569], "42569": [42568, 42569], "42570": [42570, 42571], "42571": [42570, 42571], "42572": [42572, 42573], "42573": [42572, 42573], "42574": [42574, 42575], "42575": [42574, 42575], "42576": [42576, 42577], "42577": [42576, 42577], "42578": [42578, 42579], "42579": [42578, 42579], "42580": [42580, 42581], "42581": [42580, 42581], "42582": [42582, 42583], "42583": [42582, 42583], "42584": [42584, 42585], "42585": [42584, 42585], "42586": [42586, 42587], "42587": [42586, 42587], "42588": [42588, 42589], "42589": [42588, 42589], "42590": [42590, 42591], "42591": [42590, 42591], "42592": [42592, 42593], "42593": [42592, 42593], "42594": [42594, 42595], "42595": [42594, 42595], "42596": [42596, 42597], "42597": [42596, 42597], "42598": [42598, 42599], "42599": [42598, 42599], "42600": [42600, 42601], "42601": [42600, 42601], "42602": [42602, 42603], "42603": [42602, 42603], "42604": [42604, 42605], "42605": [42604, 42605], "42624": [42624, 42625], "42625": [42624, 42625], "42626": [42626, 42627], "42627": [42626, 42627], "42628": [42628, 42629], "42629": [42628, 42629], "42630": [42630, 42631], "42631": [42630, 42631], "42632": [42632, 42633], "42633": [42632, 42633], "42634": [42634, 42635], "42635": [42634, 42635], "42636": [42636, 42637], "42637": [42636, 42637], "42638": [42638, 42639], "42639": [42638, 42639], "42640": [42640, 42641], "42641": [42640, 42641], "42642": [42642, 42643], "42643": [42642, 42643], "42644": [42644, 42645], "42645": [42644, 42645], "42646": [42646, 42647], "42647": [42646, 42647], "42648": [42648, 42649], "42649": [42648, 42649], "42650": [42650, 42651], "42651": [42650, 42651], "42786": [42786, 42787], "42787": [42786, 42787], "42788": [42788, 42789], "42789": [42788, 42789], "42790": [42790, 42791], "42791": [42790, 42791], "42792": [42792, 42793], "42793": [42792, 42793], "42794": [42794, 42795], "42795": [42794, 42795], "42796": [42796, 42797], "42797": [42796, 42797], "42798": [42798, 42799], "42799": [42798, 42799], "42802": [42802, 42803], "42803": [42802, 42803], "42804": [42804, 42805], "42805": [42804, 42805], "42806": [42806, 42807], "42807": [42806, 42807], "42808": [42808, 42809], "42809": [42808, 42809], "42810": [42810, 42811], "42811": [42810, 42811], "42812": [42812, 42813], "42813": [42812, 42813], "42814": [42814, 42815], "42815": [42814, 42815], "42816": [42816, 42817], "42817": [42816, 42817], "42818": [42818, 42819], "42819": [42818, 42819], "42820": [42820, 42821], "42821": [42820, 42821], "42822": [42822, 42823], "42823": [42822, 42823], "42824": [42824, 42825], "42825": [42824, 42825], "42826": [42826, 42827], "42827": [42826, 42827], "42828": [42828, 42829], "42829": [42828, 42829], "42830": [42830, 42831], "42831": [42830, 42831], "42832": [42832, 42833], "42833": [42832, 42833], "42834": [42834, 42835], "42835": [42834, 42835], "42836": [42836, 42837], "42837": [42836, 42837], "42838": [42838, 42839], "42839": [42838, 42839], "42840": [42840, 42841], "42841": [42840, 42841], "42842": [42842, 42843], "42843": [42842, 42843], "42844": [42844, 42845], "42845": [42844, 42845], "42846": [42846, 42847], "42847": [42846, 42847], "42848": [42848, 42849], "42849": [42848, 42849], "42850": [42850, 42851], "42851": [42850, 42851], "42852": [42852, 42853], "42853": [42852, 42853], "42854": [42854, 42855], "42855": [42854, 42855], "42856": [42856, 42857], "42857": [42856, 42857], "42858": [42858, 42859], "42859": [42858, 42859], "42860": [42860, 42861], "42861": [42860, 42861], "42862": [42862, 42863], "42863": [42862, 42863], "42873": [42873, 42874], "42874": [42873, 42874], "42875": [42875, 42876], "42876": [42875, 42876], "42877": [7545, 42877], "42878": [42878, 42879], "42879": [42878, 42879], "42880": [42880, 42881], "42881": [42880, 42881], "42882": [42882, 42883], "42883": [42882, 42883], "42884": [42884, 42885], "42885": [42884, 42885], "42886": [42886, 42887], "42887": [42886, 42887], "42891": [42891, 42892], "42892": [42891, 42892], "42893": [613, 42893], "42896": [42896, 42897], "42897": [42896, 42897], "42898": [42898, 42899], "42899": [42898, 42899], "42900": [42900, 42948], "42902": [42902, 42903], "42903": [42902, 42903], "42904": [42904, 42905], "42905": [42904, 42905], "42906": [42906, 42907], "42907": [42906, 42907], "42908": [42908, 42909], "42909": [42908, 42909], "42910": [42910, 42911], "42911": [42910, 42911], "42912": [42912, 42913], "42913": [42912, 42913], "42914": [42914, 42915], "42915": [42914, 42915], "42916": [42916, 42917], "42917": [42916, 42917], "42918": [42918, 42919], "42919": [42918, 42919], "42920": [42920, 42921], "42921": [42920, 42921], "42922": [614, 42922], "42923": [604, 42923], "42924": [609, 42924], "42925": [620, 42925], "42926": [618, 42926], "42928": [670, 42928], "42929": [647, 42929], "42930": [669, 42930], "42931": [42931, 43859], "42932": [42932, 42933], "42933": [42932, 42933], "42934": [42934, 42935], "42935": [42934, 42935], "42936": [42936, 42937], "42937": [42936, 42937], "42938": [42938, 42939], "42939": [42938, 42939], "42940": [42940, 42941], "42941": [42940, 42941], "42942": [42942, 42943], "42943": [42942, 42943], "42944": [42944, 42945], "42945": [42944, 42945], "42946": [42946, 42947], "42947": [42946, 42947], "42948": [42900, 42948], "42949": [642, 42949], "42950": [7566, 42950], "42951": [42951, 42952], "42952": [42951, 42952], "42953": [42953, 42954], "42954": [42953, 42954], "42960": [42960, 42961], "42961": [42960, 42961], "42966": [42966, 42967], "42967": [42966, 42967], "42968": [42968, 42969], "42969": [42968, 42969], "42997": [42997, 42998], "42998": [42997, 42998], "43859": [42931, 43859], "43888": [5024, 43888], "43889": [5025, 43889], "43890": [5026, 43890], "43891": [5027, 43891], "43892": [5028, 43892], "43893": [5029, 43893], "43894": [5030, 43894], "43895": [5031, 43895], "43896": [5032, 43896], "43897": [5033, 43897], "43898": [5034, 43898], "43899": [5035, 43899], "43900": [5036, 43900], "43901": [5037, 43901], "43902": [5038, 43902], "43903": [5039, 43903], "43904": [5040, 43904], "43905": [5041, 43905], "43906": [5042, 43906], "43907": [5043, 43907], "43908": [5044, 43908], "43909": [5045, 43909], "43910": [5046, 43910], "43911": [5047, 43911], "43912": [5048, 43912], "43913": [5049, 43913], "43914": [5050, 43914], "43915": [5051, 43915], "43916": [5052, 43916], "43917": [5053, 43917], "43918": [5054, 43918], "43919": [5055, 43919], "43920": [5056, 43920], "43921": [5057, 43921], "43922": [5058, 43922], "43923": [5059, 43923], "43924": [5060, 43924], "43925": [5061, 43925], "43926": [5062, 43926], "43927": [5063, 43927], "43928": [5064, 43928], "43929": [5065, 43929], "43930": [5066, 43930], "43931": [5067, 43931], "43932": [5068, 43932], "43933": [5069, 43933], "43934": [5070, 43934], "43935": [5071, 43935], "43936": [5072, 43936], "43937": [5073, 43937], "43938": [5074, 43938], "43939": [5075, 43939], "43940": [5076, 43940], "43941": [5077, 43941], "43942": [5078, 43942], "43943": [5079, 43943], "43944": [5080, 43944], "43945": [5081, 43945], "43946": [5082, 43946], "43947": [5083, 43947], "43948": [5084, 43948], "43949": [5085, 43949], "43950": [5086, 43950], "43951": [5087, 43951], "43952": [5088, 43952], "43953": [5089, 43953], "43954": [5090, 43954], "43955": [5091, 43955], "43956": [5092, 43956], "43957": [5093, 43957], "43958": [5094, 43958], "43959": [5095, 43959], "43960": [5096, 43960], "43961": [5097, 43961], "43962": [5098, 43962], "43963": [5099, 43963], "43964": [5100, 43964], "43965": [5101, 43965], "43966": [5102, 43966], "43967": [5103, 43967], "65313": [65313, 65345], "65314": [65314, 65346], "65315": [65315, 65347], "65316": [65316, 65348], "65317": [65317, 65349], "65318": [65318, 65350], "65319": [65319, 65351], "65320": [65320, 65352], "65321": [65321, 65353], "65322": [65322, 65354], "65323": [65323, 65355], "65324": [65324, 65356], "65325": [65325, 65357], "65326": [65326, 65358], "65327": [65327, 65359], "65328": [65328, 65360], "65329": [65329, 65361], "65330": [65330, 65362], "65331": [65331, 65363], "65332": [65332, 65364], "65333": [65333, 65365], "65334": [65334, 65366], "65335": [65335, 65367], "65336": [65336, 65368], "65337": [65337, 65369], "65338": [65338, 65370], "65345": [65313, 65345], "65346": [65314, 65346], "65347": [65315, 65347], "65348": [65316, 65348], "65349": [65317, 65349], "65350": [65318, 65350], "65351": [65319, 65351], "65352": [65320, 65352], "65353": [65321, 65353], "65354": [65322, 65354], "65355": [65323, 65355], "65356": [65324, 65356], "65357": [65325, 65357], "65358": [65326, 65358], "65359": [65327, 65359], "65360": [65328, 65360], "65361": [65329, 65361], "65362": [65330, 65362], "65363": [65331, 65363], "65364": [65332, 65364], "65365": [65333, 65365], "65366": [65334, 65366], "65367": [65335, 65367], "65368": [65336, 65368], "65369": [65337, 65369], "65370": [65338, 65370] };
export { nativeRegexCaseEquivalences, NativeFormJsonPointer, nativeBuilderImageMaxSizeBytes, validateNativeServicePortalGroupRemoval, validateAllNativeDataListForms, NativeComponentPermissionRules, nativeApplicationScopeJsonType, readNativeFilterPlanArtifact, readNativeFilterConfigureState, normalizeNativeLookupFilterFields, nativeFilterSourceFields, nativeFilterScopeFields, readNativeFilterTrustedControlFields, containsNativeFilterFormulaRequirement, normalizeNativeFilterPlanRequirement, collectNativeFilterFormulaExpressions, collectNativeFilterFormulaFunctions, routeNativeFilterTarget, nativeControlSortingProducerContextJsonType, validateNativeWorkflowFormPropertyIssues, readNativeWorkflowFormContextFrame, writeNativeWorkflowFormContextFrame, tryCreateNativeWorkflowFormContextFrame, readNativeFormRequiredString, projectNativeFormControlDetails, nativeDesignPlanJsonPolicy, nativeListFlowMappingInfoJsonType, nativeDataListPublicFormInfoJsonType, readNativeFormDefinition, resolveNativeFormRoot, findNativeFormControlLocation, findNativeFormRequiredControl, readNativeFormParentId, applyNativeFormControlPresentationDefaults, setNativeFormControlOneRow, validateNativeFormControlTypeName, isNativeFormAnalyticsControlType, resolveNativeFormControlAgentType, nativeFormSchemaTypesContain, parseNativeFormControlRequest, parseNativeFormControlBuildContract, isNativeFormAgentProperty, applyNativeFormControlOverrides, publishNativeFormControlNode, buildNativeFormCodeInitialDefinition, buildNativeFormFormulaInitialDefinition, applyNativeFormControlRunContextDefaults, prepareNativeFormControlReplacement, nativeListTriggerBindingJsonType, nativeListReminderMetadataJsonType, prepareNativeLegacyFormControlForEdit, NativeCollectionSceneToolSupport, NativeFormPropertySchemaCore, NativeAkAgentUpdatePlan };
