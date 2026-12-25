import "./chunk-2EXJRL3T-part29.js";
import { isBuilderWhitespace, NativeJsonValueError, nativeJsonRethrowableExceptionSource, serializeNativeJsonString, nativeJsonRawStringsEqual, requireValue, object, deepFreeze, assertJson, canonicalJson, exact, int64, text, assertAkAgentSecretFree, serializeProviderJsonNode, ProtocolError, APP_SCHEMA_PATHS, appResourceWriteItems, isAkAgentKind, sha256, parseNativeGuid, dashboardControlTypes, dashboardActionSteps, dashboardStepTypes, dashboardCollectionStepTypes, hasDashboardSourceExtension } from "./chunk-2EXJRL3T-part27.js";
import { validateCompleteAkAgentDefinition, sameAkAgentValue, validateAkAgentComponentValues, akAgentSettingsContractIssues, akAgentToolSettingsIssues, validateDataReportSource, diffViewPaths, compileJsonSchema, validateDashboardTableSource, validateDashboardChartSource, compileViewFilterSchema } from "./chunk-2EXJRL3T-part29.js";
import { requireFixedResource, NativeJsonElement, NativeJsonDocument, requireFixedResources, contentDigest } from "./chunk-2EXJRL3T-part28.js";


// dist/core/domains/agent-copilot/artifact-validation.js
var object7 = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var nonempty4 = function(v) {
  return typeof v === "string" && !isBuilderWhitespace(v);
};
function changedVariables(before, after) {
  const changed3 = /* @__PURE__ */ new Set();
  for (const direction of ["InputVariables", "OutputVariables"]) {
    const a = new Map((before?.[direction] ?? []).filter(function(v) {
      return v != null && v.id;
    }).map(function(v) {
      return [v.id, v.type];
    }));
    const b = new Map((after?.[direction] ?? []).filter(function(v) {
      return v != null && v.id;
    }).map(function(v) {
      return [v.id, v.type];
    }));
    for (const id10 of /* @__PURE__ */ new Set([...a.keys(), ...b.keys()]))
      if (a.has(id10) !== b.has(id10) || a.get(id10) !== b.get(id10))
        changed3.add(id10);
  }
  return changed3;
}
function references(value, changed3) {
  return Array.isArray(value) ? value.some(function(v) {
    return references(v, changed3);
  }) : object7(value) && (typeof value.id === "string" && changed3.has(value.id) || Object.values(value).some(function(v) {
    return references(v, changed3);
  }));
}
function bindingSettings(settings3, inputs, outputs, changed3) {
  const selected = {};
  for (const key2 of ["Inputs", "Outputs"])
    if (Object.hasOwn(settings3, key2)) {
      const value = settings3[key2];
      if (key2 === "Inputs" ? inputs : outputs)
        selected[key2] = value;
      else if (Array.isArray(value) && changed3.size)
        selected[key2] = value.filter(function(item3) {
          return references(item3, changed3);
        });
    }
  return selected;
}
function validateCompleteAkAgentArtifact(value, copilot, resources3, baseline) {
  validateCompleteAkAgentDefinition(value, copilot, baseline);
  const changedVars = changedVariables(baseline?.Draft, value.Draft), varsChanged = baseline != null && changedVars.size > 0;
  for (const component3 of (value.Components ?? []).filter(function(c) {
    return c.Type === 2;
  })) {
    const original = baseline?.Components?.find(function(c) {
      return BigInt(c.ID) === BigInt(component3.ID);
    }), settings3 = component3.Settings, old = original?.Settings;
    if (original && sameAkAgentValue(old, settings3) && !varsChanged)
      continue;
    if (!object7(settings3))
      continue;
    const changed3 = function(...keys) {
      return !original || keys.some(function(k) {
        return Object.hasOwn(old, k) !== Object.hasOwn(settings3, k) || !sameAkAgentValue(old[k], settings3[k]);
      });
    };
    if (copilot && changed3("resType", "messageToDisplay") && (changed3("resType") && !(typeof settings3.resType === "string" && ["1", "2", "3"].includes(settings3.resType)) || settings3.resType === "3" && !nonempty4(settings3.messageToDisplay)))
      return { code: "agent_component_settings_invalid", message: "Copilot Tool responses require resType 1, 2 or 3; mode 3 requires messageToDisplay.", componentId: component3.ID };
    const path = "schemas/akagent/components/subtype-".concat(component3.SubType, ".schema.json");
    if (!resources3.some(function(r) {
      return r.relativePath === path;
    }))
      return { code: "agent_component_schema_unavailable", message: "Settings schema for Tool SubType ".concat(component3.SubType, " is unavailable."), subType: component3.SubType };
    const schemaDocument = requireFixedResource(resources3, path, "Schema");
    const valuePath = "schemas/akagent/components/variable-value.schema.json";
    if (!resources3.some(function(r) {
      return r.relativePath === valuePath;
    }))
      return { code: "agent_component_schema_unavailable", message: "The shared Tool input/output Value schema is unavailable." };
    const valueSchema = JSON.parse(requireFixedResource(resources3, valuePath, "Schema").content);
    const validateBindings = function(selected, editor = function(direction, id10) {
      return component3.SubType === 3 && direction === "Inputs" && ["Filters", "Fields", "Sorts"].includes(id10);
    }) {
      return validateAkAgentComponentValues(valueSchema, selected, value.Draft.InputVariables ?? [], value.Draft.OutputVariables ?? [], editor, [4, 5].includes(component3.SubType));
    };
    const issues = validateBindings(bindingSettings(settings3, changed3("Inputs"), changed3("Outputs"), changedVars));
    if (component3.SubType === 11 && Object.hasOwn(settings3, "generateFileName") && (changed3("generateFileName") || varsChanged && references(settings3.generateFileName, changedVars)))
      issues.push(...validateBindings({ Inputs: [{ Id: "generateFileName", Type: "text", FillType: "2", Value: settings3.generateFileName }] }, function() {
        return false;
      }));
    if (component3.SubType === 11 && Array.isArray(settings3.templateFiles) && (changed3("templateFiles") || varsChanged && references(settings3.templateFiles, changedVars))) {
      for (const template of settings3.templateFiles)
        if (object7(template) && Object.hasOwn(template, "fields"))
          issues.push(...validateBindings(bindingSettings({ Inputs: template.fields }, changed3("templateFiles"), false, changedVars), function() {
            return false;
          }));
    }
    if (issues.length)
      return { code: "agent_component_settings_invalid", message: issues[0], componentId: component3.ID, issues };
    const configurations = JSON.parse(schemaDocument.content).configurations;
    if (!object7(configurations))
      throw new Error("Component schema '".concat(path, "' must define configurations."));
    const schemaIssues = akAgentSettingsContractIssues(settings3, { valueType: "object", properties: configurations }, "Settings", old, original != null);
    if (schemaIssues.length)
      return { code: "agent_component_settings_invalid", message: "Tool component SubType ".concat(component3.SubType, " settings do not match its subtype schema."), componentId: component3.ID, issues: schemaIssues };
    const contractIssues = akAgentToolSettingsIssues(component3.SubType, settings3, old);
    if (contractIssues.length)
      return { code: "agent_component_settings_invalid", message: "Tool component SubType ".concat(component3.SubType, " settings do not match its subtype contract."), componentId: component3.ID, issues: contractIssues };
  }
  return null;
}

// dist/core/native-json-node.js
function nativeNodeObject(node2) {
  if (node2 instanceof Map)
    return node2;
  if (!(node2 instanceof NativeJsonElement) || node2.valueKind !== "Object")
    return void 0;
  const object24 = /* @__PURE__ */ new Map();
  for (const property2 of node2.enumerateObject()) {
    const name = property2.name;
    if (object24.has(name))
      throw new NativeJsonValueError("ArgumentException", "An item with the same key has already been added. Key: ".concat(name, " (Parameter 'key')"), void 0, "key");
    object24.set(name, property2.value);
  }
  return object24;
}
function nodeArray(node2) {
  return Array.isArray(node2) ? node2 : node2 instanceof NativeJsonElement && node2.valueKind === "Array" ? [...node2.enumerateArray()] : void 0;
}
function kind2(node2) {
  return node2 === null ? "Null" : node2 instanceof Map ? "Object" : Array.isArray(node2) ? "Array" : node2.valueKind;
}
function cloneNativeJsonNode(node2) {
  return node2 instanceof NativeJsonElement ? node2.clone() : node2 instanceof Map ? new Map([...node2].map(function([key2, value]) {
    return [key2, cloneNativeJsonNode(value)];
  })) : Array.isArray(node2) ? node2.map(cloneNativeJsonNode) : null;
}
function writeNativeJsonNode(node2, encoder = "basic-latin", maxDepth = 1e3) {
  function encode3(node3, depth) {
    if (node3 instanceof NativeJsonElement)
      return node3.write(encoder, { maxDepth, initialDepth: depth });
    if ((node3 instanceof Map || Array.isArray(node3)) && depth >= maxDepth)
      throw new NativeJsonValueError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of ").concat(maxDepth, ". Cannot write the next JSON object or array."), nativeJsonRethrowableExceptionSource);
    if (node3 instanceof Map)
      return "{" + [...node3].map(function([key2, value]) {
        return serializeNativeJsonString(key2, encoder) + ":" + encode3(value, depth + 1);
      }).join(",") + "}";
    if (Array.isArray(node3))
      return "[" + node3.map(function(value) {
        return encode3(value, depth + 1);
      }).join(",") + "]";
    return "null";
  }
  return encode3(node2, 0);
}
function normalNumber(text36) {
  const match = /^(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(text36);
  const rawExponent = BigInt(match[4] ?? "0");
  if (rawExponent < -2147483648n || rawExponent > 2147483647n)
    throw new NativeJsonValueError("ArgumentOutOfRangeException", "The exponent value in the specified JSON number is too large. (Parameter 'exponent')", void 0, "exponent");
  const significant = match[2] + (match[3] ?? ""), digits2 = significant.replace(/^0+|0+$/g, "");
  if (!digits2)
    return { negative: false, digits: "", exponent: 0 };
  const trailing = significant.length - significant.replace(/0+$/, "").length;
  return { negative: match[1] === "-", digits: digits2, exponent: Number(rawExponent) - (match[3]?.length ?? 0) + trailing | 0 };
}
function nativeJsonNodeDeepEquals(left, right) {
  const type2 = kind2(left);
  if (type2 !== kind2(right))
    return false;
  if (["Null", "True", "False"].includes(type2))
    return true;
  if (type2 === "String")
    return nativeJsonRawStringsEqual(left.getRawText(), right.getRawText());
  if (type2 === "Number") {
    const a2 = normalNumber(left.getRawText()), b2 = normalNumber(right.getRawText());
    return a2.negative === b2.negative && a2.digits === b2.digits && a2.exponent === b2.exponent;
  }
  if (type2 === "Array") {
    const a2 = nodeArray(left), b2 = nodeArray(right);
    return a2.length === b2.length && a2.every(function(value, index2) {
      return nativeJsonNodeDeepEquals(value, b2[index2]);
    });
  }
  const a = nativeNodeObject(left), b = nativeNodeObject(right);
  return a.size === b.size && [...a].every(function([key2, value]) {
    return b.has(key2) && nativeJsonNodeDeepEquals(value, b.get(key2));
  });
}
function identity(node2) {
  const object24 = nativeNodeObject(node2);
  if (!object24)
    return void 0;
  const id10 = ["ID", "Id", "id"].map(function(key2) {
    return object24.get(key2);
  }).find(function(value) {
    return value !== void 0 && kind2(value) !== "Null";
  });
  if (id10 === void 0)
    return void 0;
  return nativeJsonNodeToString(id10) ?? void 0;
}
function nativeJsonNodeToString(node2) {
  if (node2 === void 0 || node2 === null || kind2(node2) === "Null")
    return null;
  return kind2(node2) === "String" ? node2.getString() : writeIndented(node2, 0);
}
function writeIndented(node2, depth) {
  const type2 = kind2(node2), padding = "  ".repeat(depth), inner = padding + "  ";
  if ((type2 === "Object" || type2 === "Array") && depth >= 1e3)
    throw new NativeJsonValueError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of 1000. Cannot write the next JSON object or array."), nativeJsonRethrowableExceptionSource);
  if (type2 === "Object") {
    const entries2 = node2 instanceof Map ? [...node2] : [...node2.enumerateObject()].map(function(property2) {
      return [property2.name, property2.value];
    });
    return entries2.length ? "{\n" + entries2.map(function([name, value]) {
      return inner + serializeNativeJsonString(name) + ": " + writeIndented(value, depth + 1);
    }).join(",\n") + "\n" + padding + "}" : "{}";
  }
  const array11 = nodeArray(node2);
  if (array11)
    return array11.length ? "[\n" + array11.map(function(value) {
      return inner + writeIndented(value, depth + 1);
    }).join(",\n") + "\n" + padding + "]" : "[]";
  return writeNativeJsonNode(node2);
}
function applyNativeJsonNode(raw3, before, after) {
  if (nativeJsonNodeDeepEquals(before, after))
    return cloneNativeJsonNode(raw3);
  const oldObject = nativeNodeObject(before), newObject = nativeNodeObject(after);
  if (oldObject && newObject) {
    const result2 = nativeNodeObject(cloneNativeJsonNode(raw3)) ?? /* @__PURE__ */ new Map();
    for (const key2 of /* @__PURE__ */ new Set([...oldObject.keys(), ...newObject.keys()])) {
      if (oldObject.has(key2) === newObject.has(key2) && nativeJsonNodeDeepEquals(oldObject.get(key2) ?? null, newObject.get(key2) ?? null))
        continue;
      if (!newObject.has(key2))
        result2.delete(key2);
      else
        result2.set(key2, applyNativeJsonNode(result2.get(key2) ?? null, oldObject.get(key2) ?? null, newObject.get(key2)));
    }
    return result2;
  }
  const oldArray = nodeArray(before), newArray = nodeArray(after), rawArray = nodeArray(raw3);
  if (oldArray && newArray && rawArray)
    return newArray.map(function(item3) {
      const id10 = identity(item3), index2 = id10 === void 0 ? -1 : oldArray.findIndex(function(original) {
        return identity(original) === id10;
      });
      return index2 >= 0 && index2 < rawArray.length ? applyNativeJsonNode(rawArray[index2], oldArray[index2], item3) : cloneNativeJsonNode(item3);
    });
  return cloneNativeJsonNode(after);
}

// dist/core/domains/agent-copilot/initialization.js
var AkAgentInitializationError = class extends Error {
  code;
  component;
  /** Handler naming diagnostics use a native Int64 JSON number, unlike artifact diagnostics' string IDs. */
  constructor(code, message, component3) {
    super(message);
    this.code = code;
    this.component = component3;
  }
};

// dist/core/domains/agent-copilot/component-defaults.js
function input(name, id10, type2) {
  return /* @__PURE__ */ new Map([["Name", name], ["Label", name], ["Desc", name], ["Id", id10], ["Type", type2], ["FillType", "1"]]);
}
function output(name, id10, type2, description) {
  return /* @__PURE__ */ new Map([["Name", name], ["Label", name], ["Id", id10], ["Type", type2], ["FillType", "1"], ["Desc", description]]);
}
function completeAkAgentDefaultInputs(subType) {
  if (subType === 3)
    return [
      input("数据过滤", "Filters", "text"),
      input("字段", "Fields", "text"),
      input("排序", "Sorts", "text"),
      input("页码", "PageNumber", "number"),
      input("每页记录数", "PageSize", "number")
    ];
  if (subType === 5 || subType === 6)
    return [input("记录标识", "ListDataID", "input")];
  return subType === 11 ? [input("内容", "Content", "richtext")] : [];
}
function completeAkAgentDefaultOutputs(subType) {
  if (subType === 3)
    return [
      output("数据", "Data", "list", "Query retrieved items"),
      output("消息", "Message", "text", "消息"),
      output("状态码", "Status", "number", "状态码"),
      output("总数", "TotalCount", "number", "总数")
    ];
  if ([4, 5, 6].includes(subType))
    return [
      output("Data", "Data", "text", "Affected record data"),
      output("Message", "Message", "text", "Result message"),
      output("Status", "Status", "number", "Status code")
    ];
  if ([7, 8, 10].includes(subType))
    return [output("Data", "Data", "text", "Result data"), output("Status", "Status", "number", "Status code")];
  return subType === 11 ? [output("File", "FileObject", "file", "Generated document")] : null;
}

// dist/core/native-data-filter-operators.js
var nativeDataFilterOperatorDefinitions = Object.freeze([
  { label: "equals", code: "0", requiresRightOperand: true },
  { label: "lessThanOrEqual", code: "1", requiresRightOperand: true },
  { label: "greaterThanOrEqual", code: "2", requiresRightOperand: true },
  { label: "greaterThan", code: "3", requiresRightOperand: true },
  { label: "lessThan", code: "4", requiresRightOperand: true },
  { label: "notEqual", code: "5", requiresRightOperand: true },
  { label: "empty", code: "6", requiresRightOperand: false },
  { label: "notEmpty", code: "7", requiresRightOperand: false },
  { label: "startsWith", code: "8", requiresRightOperand: true },
  { label: "in", code: "9", requiresRightOperand: true },
  { label: "contains", code: "10", requiresRightOperand: true },
  { label: "isCurrentUser", code: "11", requiresRightOperand: false },
  { label: "containsCurrentUser", code: "12", requiresRightOperand: false },
  { label: "endsWith", code: "14", requiresRightOperand: true },
  { label: "between", code: "16", requiresRightOperand: true },
  { label: "notIn", code: "17", requiresRightOperand: true },
  { label: "notContains", code: "18", requiresRightOperand: true }
].map(function(definition) {
  return Object.freeze(definition);
}));
var operators = new Map(nativeDataFilterOperatorDefinitions.map(function(definition) {
  return [definition.code, definition.requiresRightOperand];
}));
function isNativeDataFilterOperator(value) {
  return value !== null && operators.has(value);
}
function nativeDataFilterRequiresRightOperand(value) {
  return value === null || operators.get(value) !== false;
}

// dist/core/domains/agent-copilot/query-items-filters.js
function invalid(message) {
  throw new AkAgentInitializationError("agent_component_source_binding_invalid", message);
}
var nativeNodes = {
  object: function(value) {
    return nativeNodeObject(value ?? null);
  },
  array: function(value) {
    return Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === "Array" ? [...value.enumerateArray()] : void 0;
  },
  scalar: function(value) {
    return value instanceof NativeJsonElement && ["String", "Number", "True", "False"].includes(value.valueKind);
  },
  nil: function(value) {
    return value == null || value instanceof NativeJsonElement && value.valueKind === "Null";
  },
  string: function(value) {
    return value instanceof NativeJsonElement && value.valueKind === "String" ? value.getString() : void 0;
  },
  boolean: function(value) {
    return value instanceof NativeJsonElement && (value.valueKind === "True" || value.valueKind === "False") ? value.valueKind === "True" : void 0;
  }
};
function isEncodedArray(text36) {
  const document = new NativeJsonDocument(text36);
  try {
    return document.rootElement.valueKind === "Array";
  } finally {
    document.dispose();
  }
}
function validateCompleteNativeAkAgentQueryItemsFilters(filters, fieldNames) {
  validateFilters(filters, fieldNames, nativeNodes);
}
function validateFilters(filters, fieldNames, access) {
  const keys = /* @__PURE__ */ new Set();
  const required3 = function(node2, name) {
    const value = access.string(node2.get(name));
    if (value === void 0 || isBuilderWhitespace(value))
      invalid("Filter ".concat(name, " must be a non-empty string."));
    return value;
  };
  const visit = function(nodes2, depth) {
    if (nodes2.length > 50)
      invalid("A filter level supports at most 50 conditions.");
    for (const node2 of nodes2) {
      const filter2 = access.object(node2);
      if (!filter2)
        invalid("Filter entries must be objects.");
      const key2 = required3(filter2, "key");
      if (keys.has(key2))
        invalid("Filter keys must be unique.");
      keys.add(key2);
      if (!["and", "or"].includes(required3(filter2, "pre")))
        invalid("Filter pre must be 'and' or 'or'.");
      const children3 = access.array(filter2.get("conditions"));
      if (children3?.length) {
        if (depth > 0)
          invalid("Filter groups support only one nesting level.");
        if (filter2.has("left") || filter2.has("op"))
          invalid("A filter group cannot also be a leaf condition.");
        visit(children3, depth + 1);
        continue;
      }
      const field3 = required3(filter2, "left");
      if (!fieldNames.has(field3))
        invalid("Filter field '".concat(field3, "' is not a FieldName in the selected list."));
      const op = required3(filter2, "op");
      if (!isNativeDataFilterOperator(op))
        invalid("Unsupported filter operator '".concat(op, "'."));
      const right = filter2.get("right");
      if (!nativeDataFilterRequiresRightOperand(op)) {
        if (!access.nil(right))
          invalid("Operator '".concat(op, "' does not accept a right operand."));
        continue;
      }
      const mode = filter2.get("showCus");
      if (!access.scalar(mode))
        invalid("A filter right operand requires showCus.");
      if (access.string(mode) === "2") {
        const ai = access.object(right);
        if (!ai)
          invalid("AI filter values require right.Label and right.Desc.");
        required3(ai, "Label");
        required3(ai, "Desc");
      } else if (access.boolean(mode) !== void 0) {
        if (access.boolean(mode)) {
          if (!access.scalar(right))
            invalid("Static filter right operands must be serialized scalar values.");
          if (op === "9" || op === "17") {
            const encoded = access.string(right);
            if (encoded === void 0 || !isEncodedArray(encoded))
              invalid("IN/NOT IN require a JSON-encoded array string.");
          }
          if (op === "16") {
            const bounds = access.string(right)?.split("~") ?? [];
            if (bounds.length !== 2 || bounds.some(function(value) {
              return isBuilderWhitespace(value);
            }))
              invalid("BETWEEN requires a serialized start~end value.");
          }
        } else {
          const expression = access.array(right);
          if (op === "16" || !expression?.length || expression.some(function(token) {
            return !access.scalar(access.object(token)?.get("type"));
          }))
            invalid("Dynamic filter values require non-empty WorkflowFormulaAgent tokens; BETWEEN does not support expressions.");
        }
      } else
        invalid("Filter showCus must be true, false, or '2'.");
    }
  };
  visit(filters, 0);
}

// dist/contracts/akagent-model-options.js
function validateHostModelOptions(model4, contract3) {
  requireValue(typeof model4.Id === "string" && model4.Id.length > 0 && typeof model4.Type === "string" && typeof model4.ConnectionId === "string", "AkAgentModelSelectionUnavailable", "Model");
  const options = object(object(contract3, "contract").ModelOptions, "ModelOptions");
  const identity2 = function(value) {
    const v = object(value, "Selection");
    return v.Id === model4.Id && v.Type === model4.Type && v.ConnectionId === model4.ConnectionId;
  };
  const matches6 = Array.isArray(options.Models) ? options.Models.filter(function(value) {
    const entry = object(value, "ModelOptions.Models");
    return entry.Selection != null && identity2(entry.Selection);
  }) : [];
  const isDefault = options.DefaultSelection != null && identity2(options.DefaultSelection);
  requireValue(matches6.length === 1 || isDefault && matches6.length === 0, "AkAgentModelSelectionUnavailable", "Model");
  if (model4.Temperature != null) {
    requireValue(matches6.length === 1 && object(matches6[0], "model").AllowTemperature === true && typeof model4.Temperature === "number" && Number.isFinite(model4.Temperature) && model4.Temperature >= 0 && model4.Temperature <= 2, "AkAgentModelTemperatureUnsupported", "Model.Temperature");
  }
}

// dist/core/domains/agent-copilot/agent-copilot.js
var AKAGENT_RESOURCE_REQUIREMENTS = deepFreeze([
  ["schemas/akagent/schema.json", "Schema"],
  ["schemas/akagent/components/subtype-3.schema.json", "Schema"],
  ["schemas/akagent/components/variable-value.schema.json", "Schema"],
  ["samples/akagent/components/subtype-3.json", "Sample"]
]);
var AKAGENT_RESOURCE_PATHS = deepFreeze(AKAGENT_RESOURCE_REQUIREMENTS.map(function([path]) {
  return path;
}));
var equal2 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function validateAkAgentResources(resources3) {
  const selected = requireFixedResources(resources3, AKAGENT_RESOURCE_REQUIREMENTS);
  requireValue(resources3.length === AKAGENT_RESOURCE_REQUIREMENTS.length, "AkAgentResourceUnavailable", "resources");
  return selected;
}
function declarations(resources3) {
  const selected = validateAkAgentResources(resources3);
  return AKAGENT_RESOURCE_PATHS.map(function(path) {
    return object(JSON.parse(selected.get(path).content), path);
  });
}
function targetBinding(target6) {
  exact(target6, ["applicationId", "listSetId", "appId", "agentId"], [], "target");
  int64(target6.applicationId);
  int64(target6.listSetId);
  int64(target6.agentId);
  requireValue(target6.applicationId === target6.listSetId && target6.agentId !== target6.applicationId && Number.isSafeInteger(target6.appId) && target6.appId > 0 && target6.appId <= 999, "AkAgentTargetInvalid", "target");
}
function validateAkAgentReferences(refs2, target6) {
  exact(refs2, ["lists", "knowledge"], [], "references");
  requireValue(Array.isArray(refs2.lists) && Array.isArray(refs2.knowledge), "AkAgentReferenceInvalid", "references");
  const ids = /* @__PURE__ */ new Set();
  for (const list5 of refs2.lists) {
    if (list5.kind === "DataReportSource") {
      validateDataReportSource(list5, { applicationId: target6.applicationId, listSetId: target6.listSetId });
    } else {
      exact(list5, ["kind", "proof", "applicationId", "listSetId", "appId", "listId", "listType", "fields"], [], "list");
      int64(list5.listId);
      requireValue(list5.kind === "AkAgentListSource" && list5.proof === "McpListMetadata" && list5.listType === 1 && list5.applicationId === target6.applicationId && list5.listSetId === target6.listSetId && Array.isArray(list5.fields) && list5.fields.length > 0, "AkAgentReferenceInvalid", "list");
      const fields2 = /* @__PURE__ */ new Set();
      for (const field3 of list5.fields) {
        exact(field3, ["FieldName", "DisplayName", "Type"], [], "list.field");
        text(field3.FieldName, "FieldName");
        text(field3.DisplayName, "DisplayName");
        text(field3.Type, "Type");
        requireValue(!fields2.has(field3.FieldName), "AkAgentReferenceInvalid", "FieldName");
        fields2.add(field3.FieldName);
      }
    }
    requireValue(list5.appId === target6.appId && list5.listId !== target6.agentId && !ids.has(list5.listId), "AkAgentReferenceInvalid", "list");
    ids.add(list5.listId);
  }
  for (const k of refs2.knowledge) {
    exact(k, ["kind", "proof", "id", "applicationId", "listSetId", "appId", "name", "description", "icon", "status"], [], "knowledge");
    int64(k.id);
    requireValue(k.kind === "Knowledge" && ["OfflineFixture", "McpKnowledgeMetadata"].includes(k.proof) && k.applicationId === target6.applicationId && k.listSetId === target6.listSetId && k.appId === target6.appId && k.id !== target6.agentId && [0, 1].includes(k.status) && !ids.has(k.id), "AkAgentKnowledgeInvalid", "knowledge");
    text(k.name, "knowledge/name");
    requireValue(typeof k.description === "string", "AkAgentKnowledgeInvalid", "description");
    object(k.icon, "icon");
    ids.add(k.id);
  }
}
function variables2(vars, path, historical = false) {
  requireValue(Array.isArray(vars), "AkAgentVariablesInvalid", path);
  const ids = /* @__PURE__ */ new Set();
  for (const v of vars) {
    object(v, path);
    requireValue(typeof v.id === "string" && (historical || v.id.trim().length > 0) && typeof v.type === "string" && (historical || ["text", "number", "boolean", "date", "img", "file", "richtext"].includes(v.type)) && typeof v.description === "string" && (historical || !ids.has(v.id)), "AkAgentVariablesInvalid", path);
    ids.add(v.id);
  }
}
function validateAkAgentBaselineDefinition(d, kind3) {
  assertAkAgentSecretFree(d);
  object(d, "definition");
  requireValue(["AIAgent", "Copilot"].includes(kind3), "AkAgentKindInvalid", "kind");
  int64(d.ID, "definition/ID");
  text(d.Name, "definition/Name");
  requireValue(typeof d.Description === "string" && d.Type === (kind3 === "AIAgent" ? 0 : 1) && [0, 1].includes(d.Status) && typeof d.IsPublished === "boolean", "AkAgentBaselineInvalid", "definition");
  object(d.IconUrl, "definition/IconUrl");
  object(d.Settings, "definition/Settings");
  object(d.Draft, "definition/Draft");
  const draft2 = d.Draft;
  variables2(draft2.InputVariables, "Draft/InputVariables", true);
  variables2(draft2.OutputVariables, "Draft/OutputVariables", true);
  requireValue((draft2.EnableWebSearch === void 0 || typeof draft2.EnableWebSearch === "boolean") && (draft2.Skills === void 0 || Array.isArray(draft2.Skills) && draft2.Skills.every(function(s) {
    return typeof s === "string";
  })), "AkAgentBaselineInvalid", "Draft");
  object(draft2.Model, "Draft/Model");
  requireValue(["Id", "Type", "ConnectionId"].every(function(k) {
    return typeof draft2.Model[k] === "string";
  }) && (draft2.Model.Reasoning === void 0 || typeof draft2.Model.Reasoning === "string"), "AkAgentBaselineInvalid", "Draft/Model");
  requireValue(kind3 === "AIAgent" ? typeof draft2.Prompt === "string" : draft2.Prompt === null && typeof draft2.Instructions === "string" && Array.isArray(draft2.Suggestions) && draft2.Suggestions.every(function(s) {
    return typeof s === "string";
  }), "AkAgentBaselineInvalid", "Draft/instructions");
  requireValue(Array.isArray(d.Components), "AkAgentComponentsInvalid", "Components");
  for (const c of d.Components) {
    object(c, "component");
    int64(c.ID, "component/ID");
    object(c.Settings, "component/Settings");
    requireValue([1, 2].includes(c.Type) && Number.isSafeInteger(c.SubType) && c.SubType >= 0 && [1, 2].includes(c.NameDescType) && [0, 1].includes(c.Status) && typeof c.Name === "string" && typeof c.Description === "string" && (c.Source === void 0 || c.Source === null || typeof c.Source === "string"), "AkAgentBaselineInvalid", "Components");
    if (c.IconUrl !== void 0 && c.IconUrl !== null)
      object(c.IconUrl, "component/IconUrl");
  }
}
function validateAkAgentBaselineCarrierShape(carrier) {
  object(carrier, "baseline/carrier");
  int64(carrier.ID, "carrier/ID");
  for (const key2 of ["Name", "Description", "Settings", "IconUrl", "Draft"])
    requireValue(typeof carrier[key2] === "string", "AkAgentBaselineInvalid", "carrier/" + key2);
  requireValue(["string", "number"].includes(typeof carrier.Type) && ["string", "number"].includes(typeof carrier.Status) && typeof carrier.IsPublished === "boolean" && Array.isArray(carrier.Components), "AkAgentBaselineInvalid", "carrier");
  if (carrier.Attr !== void 0 && carrier.Attr !== null)
    requireValue(typeof carrier.Attr === "string", "AkAgentBaselineInvalid", "carrier/Attr");
  for (const component3 of carrier.Components) {
    object(component3, "carrier/component");
    int64(component3.ID, "carrier/component/ID");
    for (const key2 of ["Name", "Description", "Settings"])
      requireValue(typeof component3[key2] === "string", "AkAgentBaselineInvalid", "carrier/component/" + key2);
    for (const key2 of ["Type", "SubType", "NameDescType", "Status"])
      requireValue(["string", "number"].includes(typeof component3[key2]), "AkAgentBaselineInvalid", "carrier/component/" + key2);
    for (const key2 of ["Source", "IconUrl", "Attr"])
      if (component3[key2] !== void 0 && component3[key2] !== null)
        requireValue(typeof component3[key2] === "string", "AkAgentBaselineInvalid", "carrier/component/" + key2);
  }
}
function draftCheck(d, kind3, modelContract) {
  object(d, "Draft");
  variables2(d.InputVariables, "InputVariables");
  variables2(d.OutputVariables, "OutputVariables");
  if (kind3 === "Copilot")
    requireValue(d.Prompt === null && typeof d.Instructions === "string" && d.Instructions.trim().length > 0 && Array.isArray(d.Suggestions) && d.Suggestions.every(function(s) {
      return typeof s === "string";
    }) && d.InputVariables.length === 0 && d.OutputVariables.length === 0, "CopilotDraftInvalid", "Draft");
  else
    text(d.Prompt, "Draft/Prompt");
  requireValue(typeof d.EnableWebSearch === "boolean" && Array.isArray(d.Skills) && new Set(d.Skills).size === d.Skills.length && d.Skills.every(function(s) {
    return s === "image" || kind3 === "Copilot" && s === "canvas";
  }), "AkAgentSkillsInvalid", "Draft");
  if (modelContract !== void 0)
    validateHostModelOptions(d.Model, modelContract);
  else
    requireValue(d.Model?.Id === "default" && d.Model.Type === "" && d.Model.ConnectionId === "" && d.Model.Reasoning === "medium" && d.Model.Temperature === void 0, "AkAgentModelRequiresHostFacts", "Draft/Model");
}
function querySettings(source2, fieldNames, values3 = {}, countOutput) {
  requireValue(fieldNames.length > 0 && new Set(fieldNames).size === fieldNames.length, "AkAgentFieldsInvalid", "fieldNames");
  const fields2 = fieldNames.map(function(name) {
    const f = source2.fields.find(function(f2) {
      return f2.FieldName === name;
    });
    requireValue(f, "AkAgentFieldUnresolved", name);
    return { Id: f.FieldName, Name: f.DisplayName, Label: f.DisplayName };
  });
  const inputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultInputs(3)));
  const outputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultOutputs(3) ?? []));
  if (countOutput !== void 0) {
    const output2 = outputs.find(function(output3) {
      return output3.Id === "TotalCount";
    });
    output2.FillType = "2";
    output2.Value = { type: 1, value: { exprType: "agent_ctx", valueType: "number", id: countOutput, ctx: "agent_input", type: "expr" } };
  }
  for (const input2 of inputs)
    if (["Filters", "Fields", "Sorts"].includes(String(input2.Id))) {
      input2.FillType = "2";
      input2.Value = input2.Id === "Fields" ? fields2 : [];
    }
  for (const input2 of inputs) {
    const value = values3[input2.Id];
    if (value !== void 0) {
      input2.FillType = "2";
      input2.Value = value;
    }
  }
  return { Data: { Value: source2.listId, AppID: source2.appId, ListSetID: source2.listSetId }, runType: "1", userType: "1", resType: "1", Inputs: inputs, Outputs: outputs };
}
function buildQueryItems(binding3, refs2, draft2) {
  exact(binding3, ["kind", "componentId", "sourceListId", "fieldNames"], ["name", "description", "equalsInput", "sorts", "pageSize", "countOutput", "enabled"], "binding");
  const source2 = refs2.lists.find(function(list5) {
    return list5.listId === binding3.sourceListId;
  });
  requireValue(source2, "AkAgentToolSourceUnresolved", "binding");
  requireValue(Array.isArray(binding3.fieldNames) && (binding3.enabled === void 0 || typeof binding3.enabled === "boolean") && (binding3.description === void 0 || typeof binding3.description === "string"), "AkAgentBindingInvalid", "binding");
  const values3 = {};
  if (binding3.equalsInput !== void 0) {
    exact(binding3.equalsInput, ["fieldName", "variableId"], [], "binding.equalsInput");
    const { fieldName: fieldName4, variableId } = binding3.equalsInput;
    requireValue(source2.fields.some(function(field3) {
      return field3.FieldName === fieldName4 && field3.Type === "input";
    }), "AkAgentQueryTextFieldUnresolved", "binding.equalsInput");
    requireValue(draft2.InputVariables.filter(function(variable5) {
      return variable5.id === variableId && variable5.type === "text";
    }).length === 1, "AkAgentQueryInputVariableUnresolved", "binding.equalsInput");
    const filter2 = {
      key: binding3.componentId,
      pre: "and",
      left: fieldName4,
      op: "0",
      showCus: false,
      right: [{ exprType: "agent_ctx", valueType: "text", id: variableId, ctx: "agent_input", type: "expr", name: "Input variables:" + variableId }]
    };
    validateCompleteNativeAkAgentQueryItemsFilters([new NativeJsonElement(JSON.stringify(filter2))], new Set(source2.fields.map(function(field3) {
      return field3.FieldName;
    })));
    values3.Filters = [filter2];
  }
  if (binding3.sorts !== void 0) {
    requireValue(Array.isArray(binding3.sorts) && binding3.sorts.length <= 2 && new Set(binding3.sorts.map(function(sort) {
      return sort.fieldName;
    })).size === binding3.sorts.length, "AkAgentQuerySortInvalid", "binding.sorts");
    values3.Sorts = binding3.sorts.map(function(sort) {
      exact(sort, ["fieldName", "descending"], [], "binding.sorts");
      requireValue(typeof sort.descending === "boolean" && source2.fields.some(function(field3) {
        return field3.FieldName === sort.fieldName;
      }), "AkAgentQuerySortInvalid", "binding.sorts");
      return { SortName: sort.fieldName, SortByDesc: sort.descending };
    });
  }
  if (binding3.pageSize !== void 0) {
    requireValue(Number.isSafeInteger(binding3.pageSize) && binding3.pageSize > 0, "AkAgentQueryPageSizeInvalid", "binding.pageSize");
    const numeric = function(value) {
      return { type: 2, value: [{ type: "num", value: String(value) }] };
    };
    values3.PageNumber = numeric(1);
    values3.PageSize = numeric(binding3.pageSize);
  }
  if (binding3.countOutput !== void 0)
    requireValue(draft2.OutputVariables.filter(function(variable5) {
      return variable5.id === binding3.countOutput && variable5.type === "number";
    }).length === 1, "AkAgentQueryOutputVariableUnresolved", "binding.countOutput");
  const name = binding3.name === void 0 ? "Query Items" : text(binding3.name, "binding.name");
  requireValue(name.trim(), "AkAgentBindingInvalid", "binding.name");
  return {
    ID: int64(binding3.componentId),
    Status: binding3.enabled ? 1 : 0,
    Type: 2,
    SubType: 3,
    NameDescType: 1,
    Name: name,
    Description: binding3.description ?? "Selected ordinary List fields",
    Settings: querySettings(source2, binding3.fieldNames, values3, binding3.countOutput)
  };
}
function buildComponents(bindings, refs2, draft2) {
  requireValue(Array.isArray(bindings), "AkAgentBindingInvalid", "bindings");
  return bindings.map(function(b) {
    object(b, "binding");
    int64(b.componentId);
    const base = { ID: b.componentId, Status: 0 };
    if (b.kind === "QueryItems")
      return buildQueryItems(b, refs2, draft2);
    requireValue(b.kind === "Knowledge", "AkAgentToolNotMigrated", "binding");
    exact(b, ["kind", "componentId", "sourceId"], [], "binding");
    const source2 = refs2.knowledge.find(function(k) {
      return k.id === b.sourceId;
    });
    requireValue(source2, "AkAgentKnowledgeUnresolved", "binding");
    return {
      ...base,
      Type: 1,
      SubType: 0,
      NameDescType: 2,
      Source: source2.id,
      Name: source2.name,
      Description: source2.description,
      IconUrl: structuredClone(source2.icon),
      Settings: { Category: String(source2.appId) + "_" + source2.listSetId }
    };
  });
}
function componentsCheck(d, refs2, bindings) {
  requireValue(Array.isArray(d.Components), "AkAgentComponentsInvalid", "Components");
  const ids = /* @__PURE__ */ new Set(), knowledge = /* @__PURE__ */ new Set();
  for (const c of d.Components) {
    object(c, "component");
    int64(c.ID);
    requireValue(c.ID !== d.ID && !ids.has(c.ID) && (c.Status === 0 || c.Type === 2 && bindings !== void 0 && c.Status === 1) && !refs2.lists.some(function(l) {
      return l.listId === c.ID;
    }) && !refs2.knowledge.some(function(k) {
      return k.id === c.ID;
    }), "AkAgentComponentIdentityInvalid", "Components");
    ids.add(c.ID);
    if (c.Type === 1) {
      const k = refs2.knowledge.find(function(k2) {
        return k2.id === c.Source;
      });
      requireValue(k && c.SubType === 0 && c.NameDescType === 2 && !knowledge.has(k.id), "AkAgentKnowledgeUnresolved", "Components");
      requireValue(equal2(c.Settings, { Category: String(k.appId) + "_" + k.listSetId }) && c.Name === k.name && c.Description === k.description && equal2(c.IconUrl, k.icon), "AkAgentKnowledgeScopeInvalid", "Components");
      knowledge.add(k.id);
    } else {
      requireValue(c.Type === 2 && c.SubType === 3 && c.NameDescType === 1 && c.Source === void 0, "AkAgentToolNotMigrated", "Components");
      const data2 = object(c.Settings.Data, "Data"), source2 = refs2.lists.find(function(l) {
        return l.listId === data2.Value;
      });
      requireValue(source2, "AkAgentToolSourceUnresolved", "Components");
      const inputs = c.Settings.Inputs;
      requireValue(Array.isArray(inputs) && inputs.length === 5, "AkAgentToolSettingsInvalid", "Inputs");
      const fields2 = object(inputs[1], "Fields").Value;
      requireValue(Array.isArray(fields2), "AkAgentFieldsInvalid", "Fields");
      const approved = bindings?.find(function(binding3) {
        return binding3.kind === "QueryItems" && binding3.componentId === c.ID;
      });
      requireValue(approved?.kind === "QueryItems" ? equal2(c, buildQueryItems(approved, refs2, d.Draft)) : equal2(c.Settings, querySettings(source2, fields2.map(function(f) {
        return String(object(f, "field").Id);
      }))), "AkAgentToolSettingsInvalid", "Settings");
    }
  }
}
function validateAkAgentDefinition(d, kind3, target6, refs2, resources3, bindings, modelContract) {
  assertAkAgentSecretFree(d);
  object(d, "definition");
  targetBinding(target6);
  validateAkAgentReferences(refs2, target6);
  const [root, tool] = declarations(resources3), props = object(root.configurations, "configurations");
  requireValue(Object.hasOwn(object(object(props.Type, "Type").enum, "enum"), String(d.Type)) && Object.hasOwn(object(tool.configurations, "configurations"), "Inputs"), "AkAgentResourceContractInvalid", "resources");
  requireValue(["AIAgent", "Copilot"].includes(kind3) && d.ID === target6.agentId && d.Type === (kind3 === "AIAgent" ? 0 : 1) && d.Status === 0 && d.IsPublished === false, "AkAgentKindOrDraftInvalid", "definition");
  text(d.Name, "Name");
  requireValue(typeof d.Description === "string", "AkAgentMetadataInvalid", "Description");
  object(d.Settings, "Settings");
  for (const key2 of ["i", "b", "c"])
    requireValue(typeof d.IconUrl?.[key2] === "string", "AkAgentIconInvalid", "IconUrl");
  if (modelContract !== void 0)
    requireValue(kind3 === "Copilot" && Array.isArray(d.Components) && d.Components.length === 0, "AkAgentNativeBindingOutsideScope", "Components");
  draftCheck(d.Draft, kind3, modelContract);
  componentsCheck(d, refs2, bindings);
  validateArtifact(d, kind3, resources3);
}
function validateArtifact(definition, kind3, resources3, baseline) {
  const failure = validateCompleteAkAgentArtifact(definition, kind3 === "Copilot", resources3, baseline);
  if (failure)
    throw Object.assign(new ProtocolError(failure.code, failure.componentId ?? "Components"), { details: failure });
}
function missing(d, required3, historical = false) {
  exact(required3, ["tools", "knowledge"], [], "requiredBindings");
  requireValue(typeof required3.tools === "boolean" && typeof required3.knowledge === "boolean", "AkAgentRequirementsInvalid", "requiredBindings");
  return [
    ...required3.tools && !d.Components.some(function(c) {
      return c.Type === 2;
    }) ? ["ToolBindingRequired"] : [],
    ...required3.knowledge && !d.Components.some(function(c) {
      return c.Type === 1;
    }) ? ["KnowledgeBindingRequired"] : [],
    ...historical ? ["HistoricalBindingsNotRevalidated"] : []
  ];
}
function prepareAkAgentCreate(input2) {
  assertAkAgentSecretFree(input2);
  object(input2, "input");
  exact(input2, [
    "kind",
    "target",
    "name",
    "description",
    "bindings",
    "references",
    "requiredBindings",
    "resources",
    ...input2.kind === "AIAgent" ? ["prompt", "inputVariables", "outputVariables"] : ["instructions", "suggestions"]
  ], input2.kind === "Copilot" ? ["modelSelection"] : [], "input");
  targetBinding(input2.target);
  validateAkAgentReferences(input2.references, input2.target);
  if (input2.kind === "Copilot" && input2.modelSelection) {
    exact(input2.modelSelection, ["model", "contract"], [], "modelSelection");
    requireValue(input2.bindings.length === 0, "AkAgentNativeBindingOutsideScope", "bindings");
  }
  const Draft = {
    Prompt: input2.kind === "AIAgent" ? input2.prompt : null,
    ...input2.kind === "Copilot" ? { Instructions: input2.instructions, Suggestions: structuredClone(input2.suggestions) } : {},
    InputVariables: input2.kind === "AIAgent" ? structuredClone(input2.inputVariables) : [],
    OutputVariables: input2.kind === "AIAgent" ? structuredClone(input2.outputVariables) : [],
    EnableWebSearch: false,
    Model: input2.kind === "Copilot" && input2.modelSelection ? structuredClone(input2.modelSelection.model) : { Id: "default", Type: "", ConnectionId: "", Reasoning: "medium" },
    Skills: []
  };
  const definition = {
    ID: input2.target.agentId,
    Type: input2.kind === "AIAgent" ? 0 : 1,
    Name: input2.name,
    Description: input2.description,
    IconUrl: { i: "fa-regular fa-vacuum-robot", b: "#666666", c: "#ffffff" },
    Settings: {},
    Draft,
    Status: 0,
    IsPublished: false,
    Components: buildComponents(input2.bindings, input2.references, Draft)
  };
  validateAkAgentDefinition(definition, input2.kind, input2.target, input2.references, input2.resources, input2.bindings, input2.kind === "Copilot" ? input2.modelSelection?.contract : void 0);
  return deepFreeze({
    kind: "AkAgentCandidate",
    agentKind: input2.kind,
    operation: "Create",
    input: structuredClone(input2),
    definition,
    diff: [],
    unresolvedDependencies: missing(definition, input2.requiredBindings),
    payloadRemoved: []
  });
}
function prepareAkAgentUpdate(input2) {
  assertAkAgentSecretFree(input2);
  exact(input2, ["kind", "target", "baseline", "references", "requiredBindings", "edits", "resources"], [], "input");
  targetBinding(input2.target);
  validateAkAgentReferences(input2.references, input2.target);
  declarations(input2.resources);
  exact(input2.baseline, ["definition", "carrier", "proof", "complete"], [], "baseline");
  const original = input2.baseline.definition;
  validateAkAgentBaselineDefinition(original, input2.kind);
  validateAkAgentBaselineCarrierShape(input2.baseline.carrier);
  requireValue(["OfflineFixture", "McpOwnBaseline"].includes(input2.baseline.proof) && input2.baseline.complete === true && original.ID === input2.target.agentId && ["AIAgent", "Copilot"].includes(input2.kind) && original.Type === (input2.kind === "AIAgent" ? 0 : 1), "AkAgentBaselineInvalid", "baseline");
  requireValue((original.AppID === void 0 || String(original.AppID) === String(input2.target.appId)) && (original.ListSetID === void 0 || original.ListSetID === input2.target.listSetId), "AkAgentBaselineOwnershipInvalid", "baseline");
  requireValue(Array.isArray(input2.edits) && input2.edits.length > 0 && Array.isArray(original.Components), "AkAgentEditsInvalid", "edits");
  const definition = structuredClone(original), paths2 = /* @__PURE__ */ new Set();
  const queryEdits = input2.edits.filter(function(edit) {
    return edit?.kind === "AddQueryItems" || edit?.kind === "ConfigureQueryItems";
  });
  for (const edit of input2.edits) {
    object(edit, "edit");
    let path;
    if (edit.kind === "AddQueryItems" || edit.kind === "ConfigureQueryItems")
      continue;
    if (edit.kind === "Capabilities") {
      exact(edit, ["kind", "enableWebSearch", "enableImage"], [], "edit");
      requireValue(input2.kind === "AIAgent" && !original.IsPublished && typeof edit.enableWebSearch === "boolean" && typeof edit.enableImage === "boolean" && !paths2.has("/Draft/EnableWebSearch"), "AkAgentEditValueInvalid", "edit.Capabilities");
      definition.Draft.EnableWebSearch = edit.enableWebSearch;
      const skills3 = definition.Draft.Skills ?? [];
      definition.Draft.Skills = edit.enableImage ? skills3.includes("image") ? skills3 : [...skills3, "image"] : skills3.filter(function(skill) {
        return skill !== "image";
      });
      paths2.add("/Draft/EnableWebSearch");
      paths2.add("/Draft/Skills");
      continue;
    }
    if (edit.kind === "VariableDescription") {
      exact(edit, ["kind", "direction", "variableId", "value"], [], "edit");
      requireValue(input2.kind === "AIAgent" && ["InputVariables", "OutputVariables"].includes(edit.direction), "AkAgentEditKindInvalid", "edit");
      const vars = definition.Draft[edit.direction];
      requireValue(Array.isArray(vars), "AkAgentVariablesInvalid", "edit");
      const matches6 = vars.filter(function(v) {
        return v.id === edit.variableId;
      });
      requireValue(matches6.length === 1 && typeof edit.value === "string", "AkAgentVariableReferenceInvalid", "edit");
      const index2 = vars.indexOf(matches6[0]);
      path = "/Draft/" + edit.direction + "/" + index2 + "/description";
      matches6[0].description = edit.value;
    } else if (edit.kind === "AddVariable") {
      exact(edit, ["kind", "direction", "value"], [], "edit");
      requireValue(input2.kind === "AIAgent" && ["InputVariables", "OutputVariables"].includes(edit.direction), "AkAgentEditKindInvalid", "edit");
      exact(edit.value, ["id", "type", "description"], [], "edit.value");
      variables2([edit.value], "edit.value");
      const values3 = definition.Draft[edit.direction];
      requireValue(!values3.some(function(value) {
        return value.id === edit.value.id;
      }), "AkAgentDuplicateVariable", "edit.value.id");
      path = "/Draft/".concat(edit.direction, "/").concat(values3.length);
      values3.push(structuredClone(edit.value));
    } else if (edit.kind === "Suggestions") {
      exact(edit, ["kind", "value"], [], "edit");
      requireValue(input2.kind === "Copilot" && Array.isArray(edit.value) && edit.value.every(function(suggestion) {
        return typeof suggestion === "string";
      }), "AkAgentEditValueInvalid", "edit.Suggestions");
      path = "/Draft/Suggestions";
      definition.Draft.Suggestions = [...edit.value];
    } else {
      exact(edit, ["kind", "value"], [], "edit");
      requireValue(["Name", "Description", input2.kind === "AIAgent" ? "Prompt" : "Instructions"].includes(edit.kind), "AkAgentEditKindInvalid", "edit");
      requireValue(typeof edit.value === "string" && (edit.kind === "Description" || edit.value.trim().length > 0), "AkAgentEditValueInvalid", "edit");
      path = (["Prompt", "Instructions"].includes(edit.kind) ? "/Draft/" : "/") + edit.kind;
      if (edit.kind === "Prompt" || edit.kind === "Instructions")
        definition.Draft[edit.kind] = edit.value;
      else
        definition[edit.kind] = edit.value;
    }
    requireValue(!paths2.has(path), "AkAgentDuplicateEdit", path);
    paths2.add(path);
  }
  for (const edit of queryEdits) {
    exact(edit, ["kind", "binding"], [], "edit");
    requireValue(!original.IsPublished && edit.binding.kind === "QueryItems", "AkAgentQueryEditOutsideDraft", "edit");
    const query = buildQueryItems(edit.binding, input2.references, definition.Draft);
    requireValue(query.ID !== original.ID && !input2.references.lists.some(function(list5) {
      return list5.listId === query.ID;
    }) && !input2.references.knowledge.some(function(item3) {
      return item3.id === query.ID;
    }), "AkAgentComponentIdentityInvalid", "binding.componentId");
    const index2 = definition.Components.findIndex(function(component3) {
      return component3.ID === query.ID;
    });
    const current = definition.Components[index2];
    const path = "/Components/" + (current ? index2 : definition.Components.length);
    requireValue(!paths2.has(path), "AkAgentDuplicateEdit", path);
    paths2.add(path);
    if (edit.kind === "AddQueryItems") {
      requireValue(!current, "AkAgentComponentIdentityInvalid", "binding.componentId");
      definition.Components.push(query);
    } else {
      requireValue(current?.Type === 2 && current.SubType === 3 && current.NameDescType === 1 && object(current.Settings.Data, "Settings.Data").Value === edit.binding.sourceListId, "AkAgentQueryEditOutsideDraft", "binding.componentId");
      const currentInputs = current.Settings.Inputs, desiredInputs = query.Settings.Inputs;
      requireValue(Array.isArray(currentInputs) && Array.isArray(desiredInputs) && currentInputs.length === desiredInputs.length, "AkAgentToolSettingsInvalid", "Inputs");
      const changedInputs = /* @__PURE__ */ new Set([
        "Fields",
        ...edit.binding.equalsInput ? ["Filters"] : [],
        ...edit.binding.sorts ? ["Sorts"] : [],
        ...edit.binding.pageSize ? ["PageNumber", "PageSize"] : []
      ]);
      const settings3 = { ...current.Settings, Inputs: desiredInputs.map(function(item3, position) {
        const id10 = object(item3, "input").Id, previous = currentInputs[position];
        requireValue(previous !== void 0 && object(previous, "input").Id === id10, "AkAgentToolSettingsInvalid", "Inputs");
        return changedInputs.has(String(id10)) ? item3 : previous;
      }) };
      if (edit.binding.countOutput !== void 0) {
        const existingOutputs = current.Settings.Outputs, desiredOutputs = query.Settings.Outputs;
        requireValue(Array.isArray(existingOutputs) && Array.isArray(desiredOutputs), "AkAgentToolSettingsInvalid", "Outputs");
        requireValue(existingOutputs.filter(function(output2) {
          return object(output2, "output").Id === "TotalCount";
        }).length === 1, "AkAgentToolSettingsInvalid", "Outputs.TotalCount");
        settings3.Outputs = existingOutputs.map(function(output2) {
          return object(output2, "output").Id === "TotalCount" ? desiredOutputs.find(function(candidate2) {
            return object(candidate2, "output").Id === "TotalCount";
          }) : output2;
        });
      }
      definition.Components[index2] = {
        ...current,
        Settings: settings3,
        Name: edit.binding.name ?? current.Name,
        Description: edit.binding.description ?? current.Description,
        Status: edit.binding.enabled === void 0 ? current.Status : query.Status
      };
    }
  }
  validateArtifact(definition, input2.kind, input2.resources, original);
  const changed3 = diffViewPaths(original, definition);
  const summary = [...new Set(changed3.map(function(path) {
    return path.startsWith("/Draft/Suggestions/") ? "/Draft/Suggestions" : path.startsWith("/Draft/Skills/") ? "/Draft/Skills" : path.match(/^\/Components\/\d+/)?.[0] ?? path;
  }))];
  requireValue(summary.every(function(path) {
    return paths2.has(path);
  }), "AkAgentUpdateScopeInvalid", "diff");
  const at6 = function(value, path) {
    return path.slice(1).split("/").reduce(function(v, k) {
      return v[k.replace(/~1/g, "/").replace(/~0/g, "~")];
    }, value);
  };
  const diff = summary.map(function(path) {
    const before = at6(original, path);
    return { path, ...before === void 0 ? {} : { before }, after: at6(definition, path) };
  });
  return deepFreeze({
    kind: "AkAgentCandidate",
    agentKind: input2.kind,
    operation: "Update",
    input: structuredClone(input2),
    definition,
    diff,
    unresolvedDependencies: missing(definition, input2.requiredBindings, original.Components.length > 0),
    payloadRemoved: []
  });
}
function validateOfflineAkAgentCandidate(candidate2) {
  assertAkAgentSecretFree(candidate2);
  exact(candidate2, ["kind", "agentKind", "operation", "input", "definition", "diff", "unresolvedDependencies", "payloadRemoved"], [], "candidate");
  const expected = candidate2.operation === "Create" ? prepareAkAgentCreate(candidate2.input) : candidate2.operation === "Update" ? prepareAkAgentUpdate(candidate2.input) : null;
  requireValue(expected !== null && equal2(candidate2, expected), "AkAgentCandidateDiffMismatch", "candidate");
}

// dist/core/domains/app/execution.js
var same3 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkAppExecutionTarget(target6, operation, objectKind) {
  requireValue(operation === "Create" || operation === "Update", "AppOperationOutsideScope", "operation");
  exact(target6, ["kind", "workspaceId", "appId", "category"], operation === "Create" ? ["title"] : ["applicationId"], "target");
  text(target6.workspaceId, "workspaceId");
  requireValue(target6.kind === "App" && Number.isInteger(target6.appId) && target6.appId > 0 && target6.appId <= 999, "InvalidAppTarget", "target");
  if (operation === "Create") {
    requireValue(objectKind === "AppRoot" && target6.category === "Info", "AppCreateShellOnly", "target");
    text(target6.title, "title");
  } else {
    int64(target6.applicationId);
    requireValue(objectKind === "AppRoot" ? ["Info", "Appearance", "Menus", "Css"].includes(target6.category) : ["Group", "Metadata", "Tag", "Theme"].includes(target6.category), "AppCategoryOutsideScope", "target");
  }
}
function checkedAppExecutionInput(input2) {
  assertJson(input2);
  exact(input2, ["objectKind", "operation", "target", "definition", "changedPaths", "references", "resources", "preparation", "publication"], [], "appInput");
  requireValue(["AppRoot", "AppResource"].includes(input2.objectKind) && ["Create", "Update"].includes(input2.operation), "AppOperationOutsideScope", "input");
  checkAppExecutionTarget(input2.target, input2.operation, input2.objectKind);
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && Array.isArray(input2.resources) && same3(input2.resources, input2.definition.resources), "AppCandidateMismatch", "resources/references");
  const path = APP_SCHEMA_PATHS[input2.target.category];
  requireValue(input2.target.category === "Css" ? input2.resources.length === 0 : input2.resources.length === 1 && input2.resources[0].relativePath === path && input2.resources[0].kind === "Schema" && contentDigest(input2.resources[0].content) === input2.resources[0].contentHash, "AppSchemaSourceMismatch", "resources");
  const prepared = input2.definition;
  requireValue(prepared.workspaceId === input2.target.workspaceId && prepared.category === input2.target.category && same3(prepared.changedPaths, input2.changedPaths), "AppCandidateMismatch", "definition/target");
  if (input2.operation === "Create")
    requireValue(!Array.isArray(prepared.definition) && prepared.definition.Title === input2.target.title, "AppCreateTitleMismatch", "definition/Title");
  if (prepared.identity)
    requireValue(prepared.identity.applicationId === input2.target.applicationId && prepared.identity.appId === input2.target.appId, "AppIdentityMismatch", "identity");
  return deepFreeze(structuredClone(input2));
}
function submittedAppIds(input2) {
  if (!Array.isArray(input2.definition.definition))
    return [];
  return appResourceWriteItems(input2.definition).flatMap(function(item3) {
    const record46 = item3;
    const primary = input2.target.category === "Metadata" ? record46.CategoryID : record46.ID;
    const nested2 = input2.target.category === "Metadata" ? record46.Metadatas : input2.target.category === "Tag" ? record46.Tags : [];
    return [String(primary), ...Array.isArray(nested2) ? nested2.map(function(child2) {
      return String(child2[input2.target.category === "Metadata" ? "ID" : "TagID"]);
    }) : []];
  });
}

// dist/core/domains/agent-copilot/execution.js
var same4 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkAkAgentExecutionTarget(target6, operation, allowCreate = false) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "agentId"], [], "target");
  text(target6.workspaceId, "workspaceId");
  const { kind: kind3, workspaceId: _workspace, ...domainTarget } = target6;
  requireValue(isAkAgentKind(kind3) && (operation === "Update" || allowCreate && operation === "Create"), "AkAgentExecutionTargetMismatch", "target");
  for (const id10 of [domainTarget.applicationId, domainTarget.listSetId, domainTarget.agentId])
    int64(id10);
  requireValue(domainTarget.agentId !== domainTarget.applicationId, "AkAgentExecutionTargetMismatch", "target");
  requireValue(target6.applicationId === target6.listSetId && typeof target6.appId === "number" && Number.isInteger(target6.appId) && target6.appId >= 1 && target6.appId <= 999, "AkAgentExecutionTargetMismatch", "target");
}
function checkedAkAgentExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], [], "input");
  checkAkAgentExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  validateOfflineAkAgentCandidate(input2.preparation);
  const { kind: kind3, workspaceId: _workspace, ...target6 } = input2.target;
  requireValue(input2.objectKind === kind3 && input2.operation === "Update" && input2.preparation.operation === "Update" && input2.preparation.agentKind === kind3 && input2.definition.kind === "NativeAkAgentUpdateCandidate" && input2.definition.agentKind === kind3 && same4(input2.preparation.input.target, target6) && same4(input2.definition.target, target6) && same4(input2.resources, input2.preparation.input.resources) && input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "AkAgentExecutionBindingMismatch", "input");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same4(input2.changedPaths, input2.preparation.diff.map(function(d) {
    return d.path;
  })) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "AkAgentExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/domains/agent-copilot/native-save.js
var same5 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function prepareAkAgentNativeDomain(p, resources3) {
  assertJson(p);
  object(p, "construction");
  requireValue(p.kind === "AkAgentSaveCreate" || p.kind === "AkAgentSaveUpdate", "AkAgentSaveConstructionInvalid", "kind");
  if (p.kind === "AkAgentSaveCreate")
    exact(p, ["kind", "create", "allocation", "components", "contract"], [], "construction");
  else
    exact(p, ["kind", "update", "baselineRead", "confirmedCreate"], ["baselineParent", "activateQueryItems"], "construction");
  const base = p.kind === "AkAgentSaveCreate" ? prepareAkAgentCreate({ ...p.create, resources: resources3 }) : prepareAkAgentUpdate({ ...p.update, resources: resources3 });
  requireValue(base.unresolvedDependencies.every(function(d) {
    return d === "HistoricalBindingsNotRevalidated";
  }) && base.payloadRemoved.length === 0, "AkAgentSaveReferencesUnresolved", "dependencies");
  const definition = structuredClone(base.definition);
  if (p.kind === "AkAgentSaveUpdate" && p.activateQueryItems !== void 0) {
    requireValue(p.activateQueryItems === true && definition.Status === 0 && definition.IsPublished === false && definition.Components.length === 1 && definition.Components[0].Type === 2 && definition.Components[0].SubType === 3, "AkAgentActivationOutsideScope", "activation");
    definition.Status = 1;
    definition.Components[0].Status = 1;
  }
  validateAkAgentBaselineDefinition(definition, base.agentKind);
  const changedPaths = base.operation === "Create" ? [] : diffViewPaths(base.input.baseline.definition, definition);
  return deepFreeze({ base, definition, changedPaths });
}
function checkedAkAgentNativeSaveInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], [], "input");
  checkAkAgentExecutionTarget(input2.target, input2.operation, true);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.definition, "definition");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  const d = input2.definition, rebuilt = prepareAkAgentNativeDomain(d.construction, input2.resources);
  const { kind: kind3, workspaceId: _workspace, ...target6 } = input2.target;
  requireValue(d.kind === "NativeAkAgentSaveCandidate" && d.agentKind === kind3 && input2.objectKind === kind3 && input2.operation === d.operation && rebuilt.base.operation === input2.operation && rebuilt.base.agentKind === kind3 && same5(rebuilt, d.domain) && same5(rebuilt, input2.preparation) && same5(target6, rebuilt.base.input.target) && same5(target6, d.target), "AkAgentNativeExecutionMismatch", "candidate");
  requireValue(input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.appId === target6.appId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.publication.parameters.appId === target6.appId, "AkAgentNativeParentMismatch", "parentApp");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same5(input2.changedPaths, rebuilt.changedPaths) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "AkAgentNativeScopeMismatch", "scopes/paths");
  return deepFreeze(structuredClone(input2));
}

// dist/contracts/dashboard-save.generated.js
var dashboardSaveContractHash = sha256("3412b992599a2c16a644b5bc17c0e9ca4613116b44382f0e56d44345e3cf6137");

// dist/core/controls.js
function controlTreeEntries(value, path = "") {
  if (Array.isArray(value))
    return value.flatMap(function(v, i) {
      return controlTreeEntries(v, path + "/" + i);
    });
  const node2 = object(value, path);
  requireValue(node2.type === void 0 || typeof node2.type === "string" && typeof node2.id === "string", "InvalidControlIdentity", path);
  const own3 = typeof node2.type === "string" ? [{ control: node2, path }] : [];
  requireValue(node2.children === void 0 || Array.isArray(node2.children), "InvalidControlChildren", path + "/children");
  return [...own3, ...Array.isArray(node2.children) ? controlTreeEntries(node2.children, path + "/children") : []];
}
function controlTreeNodes(value) {
  return controlTreeEntries(value).map(function(e) {
    return e.control;
  });
}
function validateControlIds(value) {
  const ids = controlTreeEntries(value).map(function(e) {
    return e.control.id;
  });
  requireValue(new Set(ids).size === ids.length && ids.every(function(id10) {
    return typeof id10 === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id10);
  }), "InvalidControlIds", "controls");
}

// dist/core/domains/list/native-filter-scalars.js
function nativeFilterFiniteNumber(text36) {
  const scalar4 = text36.replace(/\0+$/, "").replace(/^[\u0009-\u000d ]+|[\u0009-\u000d ]+$/g, "");
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(scalar4) && Number.isFinite(Number(scalar4));
}
function nativeFilterBoolean(text36) {
  let start = 0, end = text36.length;
  const trim2 = function(character) {
    return character === "\0" || isBuilderWhitespace(character);
  };
  while (start < end && trim2(text36[start]))
    start++;
  while (end > start && trim2(text36[end - 1]))
    end--;
  return /^(true|false)$/i.test(text36.slice(start, end));
}

// dist/core/domains/list/filter-field-capabilities.js
var filterNumericTypes = Object.freeze(["number", "decimal", "integer", "input_number", "currency", "percent", "rate"]);
var filterDateTypes = Object.freeze(["datetime", "date", "datepicker", "time"]);
var filterScalarTextTypes = Object.freeze(["string", "text", "input", "autonumber", "radio", "select", "metadata", "hyperlink"]);
var filterReferenceTypes = Object.freeze(["mutiple-metadata", "lookup", "identity-picker", "cost-center-picker", "organization-picker", "location-picker", "tag", "checkbox"]);
var capabilities = /* @__PURE__ */ new Map();
function assign(types2, operators3) {
  for (const type2 of types2)
    capabilities.set(type2, Object.freeze([...operators3]));
}
assign(["string", "text", "input", "autonumber"], ["0", "5", "6", "7", "8", "9", "17"]);
assign(["hyperlink"], ["0", "5", "6", "7", "8"]);
assign(["radio", "select", "metadata"], ["0", "5", "6", "7", "9", "17"]);
assign(["checkbox"], ["6", "7", "9", "17"]);
assign(filterNumericTypes.filter(function(type2) {
  return type2 !== "rate";
}), ["0", "1", "2", "3", "4", "5", "6", "7", "9", "17"]);
assign(filterDateTypes, ["0", "1", "2", "3", "4", "5", "6", "7", "16"]);
assign(["boolean", "bool", "switch"], ["0"]);
assign(["mutiple-metadata"], ["10", "18", "6", "7"]);
assign(["location-picker"], ["0", "6", "7", "9", "17"]);
assign(["tag"], ["9", "10"]);
assign(["textarea", "richtext", "file-upload", "icon-upload", "signer", "list", "rate", "vacation", "lookup-list"], ["0", "1", "2", "3", "4", "5", "6", "7"]);
function filterFieldOperatorCapabilities(fieldName4, type2, multiple, encrypted) {
  if (fieldName4 === "_Path")
    return ["0"];
  if (encrypted)
    return ["0", "5", "6", "7"];
  if (type2 === "lookup")
    return multiple ? ["10", "18", "6", "7", "9", "17"] : ["0", "5", "6", "7", "9", "17"];
  if (type2 === "identity-picker")
    return multiple ? ["10", "18", "12", "6", "7", "9", "17"] : ["0", "5", "11", "6", "7", "9", "17"];
  if (type2 === "cost-center-picker" || type2 === "organization-picker")
    return multiple ? ["10", "18", "6", "7", "9", "17"] : ["0", "6", "7", "9", "17"];
  return capabilities.get(type2);
}
function filterStaticValueCategory(type2) {
  if (filterNumericTypes.includes(type2))
    return "number";
  if (filterDateTypes.includes(type2))
    return "datetime";
  if (["boolean", "bool", "switch"].includes(type2))
    return "boolean";
  if ([...filterScalarTextTypes, ...filterReferenceTypes, "textarea", "richtext", "file-upload", "icon-upload", "signer"].includes(type2))
    return "string";
  return void 0;
}

// dist/core/domains/list/filter-source-error.js
var FilterSourceError = class extends ProtocolError {
  sourceMessage;
  exceptionType;
  constructor(code, path, sourceMessage, exceptionType = "System.ArgumentException") {
    super(code, path);
    this.sourceMessage = sourceMessage;
    this.exceptionType = exceptionType;
  }
};
var NativeFilterNullReferenceError = class extends Error {
  exceptionType = "System.NullReferenceException";
  constructor() {
    super("Object reference not set to an instance of an object.");
    this.name = "NullReferenceException";
  }
};

// dist/core/domains/list/native-date-letter.js
var letterRanges = [
  [65, 90],
  [97, 122],
  [170, 170],
  [181, 181],
  [186, 186],
  [192, 214],
  [216, 246],
  [248, 705],
  [710, 721],
  [736, 740],
  [748, 748],
  [750, 750],
  [880, 884],
  [886, 887],
  [890, 893],
  [895, 895],
  [902, 902],
  [904, 906],
  [908, 908],
  [910, 929],
  [931, 1013],
  [1015, 1153],
  [1162, 1327],
  [1329, 1366],
  [1369, 1369],
  [1376, 1416],
  [1488, 1514],
  [1519, 1522],
  [1568, 1610],
  [1646, 1647],
  [1649, 1747],
  [1749, 1749],
  [1765, 1766],
  [1774, 1775],
  [1786, 1788],
  [1791, 1791],
  [1808, 1808],
  [1810, 1839],
  [1869, 1957],
  [1969, 1969],
  [1994, 2026],
  [2036, 2037],
  [2042, 2042],
  [2048, 2069],
  [2074, 2074],
  [2084, 2084],
  [2088, 2088],
  [2112, 2136],
  [2144, 2154],
  [2160, 2183],
  [2185, 2190],
  [2208, 2249],
  [2308, 2361],
  [2365, 2365],
  [2384, 2384],
  [2392, 2401],
  [2417, 2432],
  [2437, 2444],
  [2447, 2448],
  [2451, 2472],
  [2474, 2480],
  [2482, 2482],
  [2486, 2489],
  [2493, 2493],
  [2510, 2510],
  [2524, 2525],
  [2527, 2529],
  [2544, 2545],
  [2556, 2556],
  [2565, 2570],
  [2575, 2576],
  [2579, 2600],
  [2602, 2608],
  [2610, 2611],
  [2613, 2614],
  [2616, 2617],
  [2649, 2652],
  [2654, 2654],
  [2674, 2676],
  [2693, 2701],
  [2703, 2705],
  [2707, 2728],
  [2730, 2736],
  [2738, 2739],
  [2741, 2745],
  [2749, 2749],
  [2768, 2768],
  [2784, 2785],
  [2809, 2809],
  [2821, 2828],
  [2831, 2832],
  [2835, 2856],
  [2858, 2864],
  [2866, 2867],
  [2869, 2873],
  [2877, 2877],
  [2908, 2909],
  [2911, 2913],
  [2929, 2929],
  [2947, 2947],
  [2949, 2954],
  [2958, 2960],
  [2962, 2965],
  [2969, 2970],
  [2972, 2972],
  [2974, 2975],
  [2979, 2980],
  [2984, 2986],
  [2990, 3001],
  [3024, 3024],
  [3077, 3084],
  [3086, 3088],
  [3090, 3112],
  [3114, 3129],
  [3133, 3133],
  [3160, 3162],
  [3165, 3165],
  [3168, 3169],
  [3200, 3200],
  [3205, 3212],
  [3214, 3216],
  [3218, 3240],
  [3242, 3251],
  [3253, 3257],
  [3261, 3261],
  [3293, 3294],
  [3296, 3297],
  [3313, 3314],
  [3332, 3340],
  [3342, 3344],
  [3346, 3386],
  [3389, 3389],
  [3406, 3406],
  [3412, 3414],
  [3423, 3425],
  [3450, 3455],
  [3461, 3478],
  [3482, 3505],
  [3507, 3515],
  [3517, 3517],
  [3520, 3526],
  [3585, 3632],
  [3634, 3635],
  [3648, 3654],
  [3713, 3714],
  [3716, 3716],
  [3718, 3722],
  [3724, 3747],
  [3749, 3749],
  [3751, 3760],
  [3762, 3763],
  [3773, 3773],
  [3776, 3780],
  [3782, 3782],
  [3804, 3807],
  [3840, 3840],
  [3904, 3911],
  [3913, 3948],
  [3976, 3980],
  [4096, 4138],
  [4159, 4159],
  [4176, 4181],
  [4186, 4189],
  [4193, 4193],
  [4197, 4198],
  [4206, 4208],
  [4213, 4225],
  [4238, 4238],
  [4256, 4293],
  [4295, 4295],
  [4301, 4301],
  [4304, 4346],
  [4348, 4680],
  [4682, 4685],
  [4688, 4694],
  [4696, 4696],
  [4698, 4701],
  [4704, 4744],
  [4746, 4749],
  [4752, 4784],
  [4786, 4789],
  [4792, 4798],
  [4800, 4800],
  [4802, 4805],
  [4808, 4822],
  [4824, 4880],
  [4882, 4885],
  [4888, 4954],
  [4992, 5007],
  [5024, 5109],
  [5112, 5117],
  [5121, 5740],
  [5743, 5759],
  [5761, 5786],
  [5792, 5866],
  [5873, 5880],
  [5888, 5905],
  [5919, 5937],
  [5952, 5969],
  [5984, 5996],
  [5998, 6e3],
  [6016, 6067],
  [6103, 6103],
  [6108, 6108],
  [6176, 6264],
  [6272, 6276],
  [6279, 6312],
  [6314, 6314],
  [6320, 6389],
  [6400, 6430],
  [6480, 6509],
  [6512, 6516],
  [6528, 6571],
  [6576, 6601],
  [6656, 6678],
  [6688, 6740],
  [6823, 6823],
  [6917, 6963],
  [6981, 6988],
  [7043, 7072],
  [7086, 7087],
  [7098, 7141],
  [7168, 7203],
  [7245, 7247],
  [7258, 7293],
  [7296, 7304],
  [7312, 7354],
  [7357, 7359],
  [7401, 7404],
  [7406, 7411],
  [7413, 7414],
  [7418, 7418],
  [7424, 7615],
  [7680, 7957],
  [7960, 7965],
  [7968, 8005],
  [8008, 8013],
  [8016, 8023],
  [8025, 8025],
  [8027, 8027],
  [8029, 8029],
  [8031, 8061],
  [8064, 8116],
  [8118, 8124],
  [8126, 8126],
  [8130, 8132],
  [8134, 8140],
  [8144, 8147],
  [8150, 8155],
  [8160, 8172],
  [8178, 8180],
  [8182, 8188],
  [8305, 8305],
  [8319, 8319],
  [8336, 8348],
  [8450, 8450],
  [8455, 8455],
  [8458, 8467],
  [8469, 8469],
  [8473, 8477],
  [8484, 8484],
  [8486, 8486],
  [8488, 8488],
  [8490, 8493],
  [8495, 8505],
  [8508, 8511],
  [8517, 8521],
  [8526, 8526],
  [8579, 8580],
  [11264, 11492],
  [11499, 11502],
  [11506, 11507],
  [11520, 11557],
  [11559, 11559],
  [11565, 11565],
  [11568, 11623],
  [11631, 11631],
  [11648, 11670],
  [11680, 11686],
  [11688, 11694],
  [11696, 11702],
  [11704, 11710],
  [11712, 11718],
  [11720, 11726],
  [11728, 11734],
  [11736, 11742],
  [11823, 11823],
  [12293, 12294],
  [12337, 12341],
  [12347, 12348],
  [12353, 12438],
  [12445, 12447],
  [12449, 12538],
  [12540, 12543],
  [12549, 12591],
  [12593, 12686],
  [12704, 12735],
  [12784, 12799],
  [13312, 19903],
  [19968, 42124],
  [42192, 42237],
  [42240, 42508],
  [42512, 42527],
  [42538, 42539],
  [42560, 42606],
  [42623, 42653],
  [42656, 42725],
  [42775, 42783],
  [42786, 42888],
  [42891, 42954],
  [42960, 42961],
  [42963, 42963],
  [42965, 42969],
  [42994, 43009],
  [43011, 43013],
  [43015, 43018],
  [43020, 43042],
  [43072, 43123],
  [43138, 43187],
  [43250, 43255],
  [43259, 43259],
  [43261, 43262],
  [43274, 43301],
  [43312, 43334],
  [43360, 43388],
  [43396, 43442],
  [43471, 43471],
  [43488, 43492],
  [43494, 43503],
  [43514, 43518],
  [43520, 43560],
  [43584, 43586],
  [43588, 43595],
  [43616, 43638],
  [43642, 43642],
  [43646, 43695],
  [43697, 43697],
  [43701, 43702],
  [43705, 43709],
  [43712, 43712],
  [43714, 43714],
  [43739, 43741],
  [43744, 43754],
  [43762, 43764],
  [43777, 43782],
  [43785, 43790],
  [43793, 43798],
  [43808, 43814],
  [43816, 43822],
  [43824, 43866],
  [43868, 43881],
  [43888, 44002],
  [44032, 55203],
  [55216, 55238],
  [55243, 55291],
  [63744, 64109],
  [64112, 64217],
  [64256, 64262],
  [64275, 64279],
  [64285, 64285],
  [64287, 64296],
  [64298, 64310],
  [64312, 64316],
  [64318, 64318],
  [64320, 64321],
  [64323, 64324],
  [64326, 64433],
  [64467, 64829],
  [64848, 64911],
  [64914, 64967],
  [65008, 65019],
  [65136, 65140],
  [65142, 65276],
  [65313, 65338],
  [65345, 65370],
  [65382, 65470],
  [65474, 65479],
  [65482, 65487],
  [65490, 65495],
  [65498, 65500]
];
function isNativeDateLetter(value) {
  if (value === void 0)
    return false;
  const unit = value.charCodeAt(0);
  let lower = 0, upper = letterRanges.length;
  while (lower < upper) {
    const middle = lower + upper >>> 1, range = letterRanges[middle];
    if (unit < range[0])
      upper = middle;
    else if (unit > range[1])
      lower = middle + 1;
    else
      return true;
  }
  return false;
}

// dist/core/domains/list/native-date.js
var ticksPerSecond = 10000000n;
var ticksPerDay = 864000000000n;
var maxTicks2 = 3155378975999999999n;
var daysBeforeYear = function(year) {
  const y = year - 1;
  return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
};
var monthDays = function(year) {
  return [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
};
function validDate(year, month, day) {
  return year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= monthDays(year)[month - 1];
}
function dateTicks(year, month, day, hour, minute, second, fraction = 0) {
  if (!validDate(year, month, day) || hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59)
    return null;
  const days = daysBeforeYear(year) + monthDays(year).slice(0, month - 1).reduce(function(sum, value) {
    return sum + value;
  }, 0) + day - 1;
  const ticks = BigInt(days) * ticksPerDay + BigInt(hour * 3600 + minute * 60 + second) * ticksPerSecond + BigInt(fraction);
  return ticks < 0n || ticks > maxTicks2 ? null : ticks;
}
function dateFromTicks(ticks) {
  const totalDays = Number(ticks / ticksPerDay);
  let lower = 1, upper = 1e4;
  while (lower + 1 < upper) {
    const middle = Math.floor((lower + upper) / 2);
    if (daysBeforeYear(middle) <= totalDays)
      lower = middle;
    else
      upper = middle;
  }
  let days = totalDays - daysBeforeYear(lower), month = 1;
  const lengths = monthDays(lower);
  while (days >= lengths[month - 1]) {
    days -= lengths[month - 1];
    month++;
  }
  return [lower, month, days + 1];
}
var isDigit2 = function(value) {
  return value !== void 0 && value >= "0" && value <= "9";
};
var isLetter = isNativeDateLetter;
var roundEven = function(value) {
  const floor = Math.floor(value), fraction = value - floor;
  return fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
};
var DS;
(function(DS2) {
  DS2[DS2["BEGIN"] = 0] = "BEGIN";
  DS2[DS2["N"] = 1] = "N";
  DS2[DS2["NN"] = 2] = "NN";
  DS2[DS2["D_Nd"] = 3] = "D_Nd";
  DS2[DS2["D_NN"] = 4] = "D_NN";
  DS2[DS2["D_NNd"] = 5] = "D_NNd";
  DS2[DS2["D_M"] = 6] = "D_M";
  DS2[DS2["D_MN"] = 7] = "D_MN";
  DS2[DS2["D_NM"] = 8] = "D_NM";
  DS2[DS2["D_MNd"] = 9] = "D_MNd";
  DS2[DS2["D_NDS"] = 10] = "D_NDS";
  DS2[DS2["D_Y"] = 11] = "D_Y";
  DS2[DS2["D_YN"] = 12] = "D_YN";
  DS2[DS2["D_YNd"] = 13] = "D_YNd";
  DS2[DS2["D_YM"] = 14] = "D_YM";
  DS2[DS2["D_YMd"] = 15] = "D_YMd";
  DS2[DS2["D_S"] = 16] = "D_S";
  DS2[DS2["T_S"] = 17] = "T_S";
  DS2[DS2["T_Nt"] = 18] = "T_Nt";
  DS2[DS2["T_NNt"] = 19] = "T_NNt";
  DS2[DS2["ERROR"] = 20] = "ERROR";
  DS2[DS2["DX_NN"] = 21] = "DX_NN";
  DS2[DS2["DX_NNN"] = 22] = "DX_NNN";
  DS2[DS2["DX_MN"] = 23] = "DX_MN";
  DS2[DS2["DX_NM"] = 24] = "DX_NM";
  DS2[DS2["DX_MNN"] = 25] = "DX_MNN";
  DS2[DS2["DX_DS"] = 26] = "DX_DS";
  DS2[DS2["DX_DSN"] = 27] = "DX_DSN";
  DS2[DS2["DX_NDS"] = 28] = "DX_NDS";
  DS2[DS2["DX_NNDS"] = 29] = "DX_NNDS";
  DS2[DS2["DX_YNN"] = 30] = "DX_YNN";
  DS2[DS2["DX_YMN"] = 31] = "DX_YMN";
  DS2[DS2["DX_YN"] = 32] = "DX_YN";
  DS2[DS2["DX_YM"] = 33] = "DX_YM";
  DS2[DS2["TX_N"] = 34] = "TX_N";
  DS2[DS2["TX_NN"] = 35] = "TX_NN";
  DS2[DS2["TX_NNN"] = 36] = "TX_NNN";
  DS2[DS2["TX_TS"] = 37] = "TX_TS";
  DS2[DS2["DX_NNY"] = 38] = "DX_NNY";
})(DS || (DS = {}));
var states = [
  [DS.BEGIN, DS.ERROR, DS.TX_N, DS.N, DS.D_Nd, DS.T_Nt, DS.ERROR, DS.D_M, DS.D_M, DS.D_S, DS.T_S, DS.BEGIN, DS.D_Y, DS.D_Y, DS.ERROR, DS.BEGIN, DS.BEGIN, DS.ERROR],
  [DS.ERROR, DS.DX_NN, DS.TX_NN, DS.NN, DS.D_NNd, DS.ERROR, DS.DX_NM, DS.D_NM, DS.D_MNd, DS.D_NDS, DS.ERROR, DS.N, DS.D_YN, DS.D_YNd, DS.DX_YN, DS.N, DS.N, DS.ERROR],
  [DS.DX_NN, DS.DX_NNN, DS.TX_NNN, DS.DX_NNN, DS.ERROR, DS.T_Nt, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.ERROR, DS.T_S, DS.NN, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.NN, DS.NN, DS.ERROR],
  [DS.ERROR, DS.DX_NN, DS.ERROR, DS.D_NN, DS.D_NNd, DS.ERROR, DS.DX_NM, DS.D_MN, DS.D_MNd, DS.ERROR, DS.ERROR, DS.D_Nd, DS.D_YN, DS.D_YNd, DS.DX_YN, DS.ERROR, DS.D_Nd, DS.ERROR],
  [DS.DX_NN, DS.DX_NNN, DS.TX_N, DS.DX_NNN, DS.ERROR, DS.T_Nt, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_NN, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.ERROR, DS.D_NN, DS.ERROR],
  [DS.ERROR, DS.DX_NNN, DS.DX_NNN, DS.DX_NNN, DS.ERROR, DS.ERROR, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.DX_DS, DS.ERROR, DS.D_NNd, DS.DX_NNY, DS.ERROR, DS.DX_NNY, DS.ERROR, DS.D_NNd, DS.ERROR],
  [DS.ERROR, DS.DX_MN, DS.ERROR, DS.D_MN, DS.D_MNd, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_M, DS.D_YM, DS.D_YMd, DS.DX_YM, DS.ERROR, DS.D_M, DS.ERROR],
  [DS.DX_MN, DS.DX_MNN, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_MN, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_MN, DS.ERROR],
  [DS.DX_NM, DS.DX_MNN, DS.DX_MNN, DS.DX_MNN, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.DX_DS, DS.T_S, DS.D_NM, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_NM, DS.ERROR],
  [DS.ERROR, DS.DX_MNN, DS.ERROR, DS.DX_MNN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_MNd, DS.DX_YMN, DS.ERROR, DS.DX_YMN, DS.ERROR, DS.D_MNd, DS.ERROR],
  [DS.DX_NDS, DS.DX_NNDS, DS.DX_NNDS, DS.DX_NNDS, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_NDS, DS.T_S, DS.D_NDS, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_NDS, DS.ERROR],
  [DS.ERROR, DS.DX_YN, DS.ERROR, DS.D_YN, DS.D_YNd, DS.ERROR, DS.DX_YM, DS.D_YM, DS.D_YMd, DS.D_YM, DS.ERROR, DS.D_Y, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_Y, DS.ERROR],
  [DS.DX_YN, DS.DX_YNN, DS.DX_YNN, DS.DX_YNN, DS.ERROR, DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR],
  [DS.ERROR, DS.DX_YNN, DS.DX_YNN, DS.DX_YNN, DS.ERROR, DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YN, DS.ERROR],
  [DS.DX_YM, DS.DX_YMN, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR],
  [DS.ERROR, DS.DX_YMN, DS.DX_YMN, DS.DX_YMN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_YM, DS.ERROR],
  [DS.DX_DS, DS.DX_DSN, DS.TX_N, DS.T_Nt, DS.ERROR, DS.T_Nt, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.T_S, DS.D_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.ERROR],
  [DS.TX_TS, DS.TX_TS, DS.TX_TS, DS.T_Nt, DS.D_Nd, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.D_S, DS.T_S, DS.T_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_S, DS.T_S, DS.ERROR],
  [DS.ERROR, DS.TX_NN, DS.TX_NN, DS.TX_NN, DS.ERROR, DS.T_NNt, DS.DX_NM, DS.D_NM, DS.ERROR, DS.ERROR, DS.T_S, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_Nt, DS.T_Nt, DS.TX_NN],
  [DS.ERROR, DS.TX_NNN, DS.TX_NNN, DS.TX_NNN, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_S, DS.T_NNt, DS.ERROR, DS.ERROR, DS.ERROR, DS.T_NNt, DS.T_NNt, DS.TX_NNN]
];
var DTT;
(function(DTT2) {
  DTT2[DTT2["End"] = 0] = "End";
  DTT2[DTT2["NumEnd"] = 1] = "NumEnd";
  DTT2[DTT2["NumAmpm"] = 2] = "NumAmpm";
  DTT2[DTT2["NumSpace"] = 3] = "NumSpace";
  DTT2[DTT2["NumDatesep"] = 4] = "NumDatesep";
  DTT2[DTT2["NumTimesep"] = 5] = "NumTimesep";
  DTT2[DTT2["MonthEnd"] = 6] = "MonthEnd";
  DTT2[DTT2["MonthSpace"] = 7] = "MonthSpace";
  DTT2[DTT2["MonthDatesep"] = 8] = "MonthDatesep";
  DTT2[DTT2["NumDatesuff"] = 9] = "NumDatesuff";
  DTT2[DTT2["NumTimesuff"] = 10] = "NumTimesuff";
  DTT2[DTT2["DayOfWeek"] = 11] = "DayOfWeek";
  DTT2[DTT2["YearSpace"] = 12] = "YearSpace";
  DTT2[DTT2["YearDateSep"] = 13] = "YearDateSep";
  DTT2[DTT2["YearEnd"] = 14] = "YearEnd";
  DTT2[DTT2["TimeZone"] = 15] = "TimeZone";
  DTT2[DTT2["Era"] = 16] = "Era";
  DTT2[DTT2["NumUTCTimeMark"] = 17] = "NumUTCTimeMark";
  DTT2[DTT2["Unk"] = 18] = "Unk";
  DTT2[DTT2["NumLocalTimeMark"] = 19] = "NumLocalTimeMark";
})(DTT || (DTT = {}));
var Sep;
(function(Sep2) {
  Sep2[Sep2["End"] = 0] = "End";
  Sep2[Sep2["Space"] = 1] = "Space";
  Sep2[Sep2["Am"] = 4] = "Am";
  Sep2[Sep2["Pm"] = 5] = "Pm";
  Sep2[Sep2["Date"] = 6] = "Date";
  Sep2[Sep2["Time"] = 7] = "Time";
  Sep2[Sep2["Year"] = 8] = "Year";
  Sep2[Sep2["Month"] = 9] = "Month";
  Sep2[Sep2["Day"] = 10] = "Day";
  Sep2[Sep2["Hour"] = 11] = "Hour";
  Sep2[Sep2["Minute"] = 12] = "Minute";
  Sep2[Sep2["Second"] = 13] = "Second";
  Sep2[Sep2["Local"] = 14] = "Local";
  Sep2[Sep2["DateOrOffset"] = 15] = "DateOrOffset";
})(Sep || (Sep = {}));
var words = [];
var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
months.forEach(function(word, index2) {
  words.push({ word, type: 5, value: index2 + 1 });
  if (word.length > 3)
    words.push({ word: word.slice(0, 3), type: 5, value: index2 + 1 });
});
weekdays.forEach(function(word, index2) {
  return words.push({ word, type: 7, value: index2 }, { word: word.slice(0, 3), type: 7, value: index2 });
});
words.push({ word: "AM", type: 1027, value: 0 }, { word: "PM", type: 1284, value: 1 }, { word: "GMT", type: 8, value: 0 }, { word: "Z", type: 8, value: 0 }, { word: "AD", type: 9, value: 1 }, { word: "A.D.", type: 9, value: 1 }, { word: ",", type: 15, value: 0 }, { word: ".", type: 15, value: 0 }, { word: "-", type: 3840, value: 0 }, { word: "/", type: 1536, value: 0 }, { word: ":", type: 1792, value: 0 }, { word: "T", type: 3584, value: 0 });
for (const [word, sep] of [
  ["年", Sep.Year],
  ["년", Sep.Year],
  ["月", Sep.Month],
  ["월", Sep.Month],
  ["日", Sep.Day],
  ["일", Sep.Day],
  ["时", Sep.Hour],
  ["時", Sep.Hour],
  ["分", Sep.Minute],
  ["秒", Sep.Second]
])
  words.push({ word, type: sep * 256, value: 0 });
var tokenTable = Array.from({ length: 199 });
function insertToken(token) {
  const ch = token.word[0].toLowerCase(), code = ch.charCodeAt(0), probe = 1 + code % 197;
  let slot = code % 199;
  for (let i = 0; i < 199; i++, slot = (slot + probe) % 199) {
    const previous = tokenTable[slot];
    if (!previous) {
      tokenTable[slot] = token;
      return;
    }
    if (token.word.length >= previous.word.length && token.word.slice(0, previous.word.length).toLowerCase() === previous.word.toLowerCase()) {
      if (token.word.length === previous.word.length) {
        if ((previous.type & 255) === 0 && (token.type & 255) !== 0 || (previous.type & 65280) === 0 && (token.type & 65280) !== 0)
          tokenTable[slot] = { ...previous, type: previous.type | token.type, ...token.value === 0 ? {} : { value: token.value } };
        return;
      }
      tokenTable[slot] = token;
      let displaced = previous;
      while (++i < 199) {
        slot = (slot + probe) % 199;
        const entry = tokenTable[slot];
        if (entry && entry.word[0].toLowerCase() !== ch)
          continue;
        tokenTable[slot] = displaced;
        if (!entry)
          return;
        displaced = entry;
      }
      return;
    }
  }
}
var tokenOrder = [
  ",",
  ".",
  ":",
  "AM",
  "PM",
  "年",
  "년",
  "月",
  "월",
  "日",
  "일",
  "时",
  "時",
  "分",
  "秒",
  "-",
  "/",
  ...months,
  ...months.map(function(word) {
    return word.slice(0, 3);
  }),
  ...weekdays.flatMap(function(word) {
    return [word, word.slice(0, 3)];
  }),
  "AD",
  "A.D.",
  "T",
  "GMT",
  "Z"
];
for (const word of tokenOrder) {
  const token = words.find(function(token2) {
    return token2.word === word;
  });
  if (token)
    insertToken(token);
}
var hebrewValues = [[4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [5, 6], [5, 7], [4, 8], [7, 9], [3, 10], [-1, -1], [3, 20], [3, 30], [-1, -1], [3, 40], [-1, -1], [3, 50], [3, 60], [3, 70], [-1, -1], [3, 80], [-1, -1], [3, 90], [2, 100], [1, 200], [1, 300], [0, 400]];
var hebrewStates = [1, 10, 10, 9, 8, 8, 8, 14, -1, -1, 2, 3, 3, 4, -1, -1, -1, 15, 100, 11, -1, -1, 13, 4, -1, -1, -1, 15, -1, 12, -1, -1, -1, 6, -1, -1, -1, 15, -1, 5, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, 100, 100, 100, 100, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, 100, 100, 100, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 100, -1, -1, -1, -1, -1, -1, -1, -1, -1, 100, 7, -1, -1, -1, 4, -1, -1, -1, 15, 100, 5, 100, 100, 100, 100, 100, 100, 100, 100, -1, -1, -1, -1, 100, 100, 100, 100, 100, 100, -1, -1, -1, -1, -1, 6, -1, -1, -1, 15, -1, 5, -1, -1, -1, -1, -1, -1, -1, -1, 100, 16, -1, -1, -1, -1, -1, -1, -1, -1, -1, 16, -1, -1, -1, -1, -1, 100, 100, -1, -1, -1];
function readHebrew(value, start) {
  let state = 0, number = 0, cursor = start;
  while (cursor < value.length) {
    const char = value[cursor++];
    let token;
    if (char === "'")
      token = 8;
    else if (char === '"')
      token = 9;
    else {
      const digit4 = hebrewValues[char.charCodeAt(0) - 1488];
      if (!digit4 || digit4[0] < 0)
        return void 0;
      token = digit4[0];
      number += digit4[1];
    }
    state = hebrewStates[state * 10 + token];
    if (state < 0)
      return void 0;
    if (state === 100)
      return { number, length: cursor - start };
  }
  return void 0;
}
var Parser2 = class {
  value;
  environment;
  cursor = 0;
  numbers = [];
  rawYear = -1;
  rawMonth = -1;
  dayOfWeek = -1;
  timeMark = -1;
  fraction = -1;
  year = -1;
  month = -1;
  day = -1;
  hour = 0;
  minute = 0;
  second = 0;
  haveDate = false;
  haveTime = false;
  suffixes = /* @__PURE__ */ new Set();
  zoneUsed = false;
  zoneOffset = 0n;
  constructor(value, environment) {
    this.value = value;
    this.environment = environment;
  }
  nowDate() {
    if (!this.environment.context)
      throw new ProtocolError("NativeDateContextRequired", "dateContext");
    return dateFromTicks(BigInt(this.environment.context.hostNowLocalTicks));
  }
  adjustYear(year) {
    if (year >= 100)
      return year;
    if (!this.environment.context)
      throw new ProtocolError("NativeDateContextRequired", "calendarTwoDigitYearMax");
    const maximum = this.environment.context.calendarTwoDigitYearMax;
    return (Math.floor(maximum / 100) - (year > maximum % 100 ? 1 : 0)) * 100 + year;
  }
  setDate(year, month, day) {
    if (!validDate(year, month, day))
      return false;
    this.year = year;
    this.month = month;
    this.day = day;
    return true;
  }
  token(mask) {
    const first = this.value[this.cursor];
    if (first === void 0)
      return void 0;
    let lower = first;
    if (isLetter(first)) {
      if (first.charCodeAt(0) < 128)
        lower = first.toLowerCase();
      else {
        if (!this.environment.lowerInvariantCharacter)
          throw new ProtocolError("DependencyIncomplete", "lowerInvariantCharacter");
        lower = this.environment.lowerInvariantCharacter({ value: first });
      }
    }
    const code = lower.charCodeAt(0), probe = 1 + code % 197;
    let slot = code % 199;
    for (let i = 0; i < 199; i++, slot = (slot + probe) % 199) {
      const token = tokenTable[slot];
      if (!token)
        break;
      if ((token.type & mask) === 0)
        continue;
      const candidate2 = this.value.slice(this.cursor, this.cursor + token.word.length);
      if (candidate2.length !== token.word.length || isLetter(first) && isLetter(this.value[this.cursor + token.word.length]))
        continue;
      let matches6;
      if (/^[\x00-\x7f]*$/.test(candidate2))
        matches6 = candidate2.toLowerCase() === token.word.toLowerCase();
      else if (candidate2 === token.word)
        matches6 = true;
      else {
        if (!this.environment.compareInvariantWord)
          throw new ProtocolError("DependencyIncomplete", "compareInvariantWord");
        matches6 = this.environment.compareInvariantWord({ candidate: candidate2, token: token.word });
      }
      if (matches6) {
        this.cursor += token.word.length;
        return token;
      }
    }
    return void 0;
  }
  skipWhite(rtl2 = false) {
    while (this.cursor < this.value.length && (isBuilderWhitespace(this.value[this.cursor]) || rtl2 && this.value[this.cursor] === "‏"))
      this.cursor++;
  }
  separator() {
    const original = this.cursor;
    this.skipWhite(true);
    if (this.cursor === this.value.length)
      return { kind: Sep.End, original };
    const token = isDigit2(this.value[this.cursor]) ? void 0 : this.token(65280);
    return { kind: token ? token.type >> 8 : Sep.Space, original };
  }
  readNumber() {
    const start = this.cursor;
    while (isDigit2(this.value[this.cursor]))
      this.cursor++;
    const length2 = this.cursor - start;
    return { number: length2 > 8 ? -1 : Number(this.value.slice(start, this.cursor)), length: length2 };
  }
  readFraction() {
    this.cursor++;
    let decimalBase = 0.1, fraction = 0, count2 = 0;
    while (isDigit2(this.value[this.cursor])) {
      fraction += Number(this.value[this.cursor]) * decimalBase;
      decimalBase *= 0.1;
      this.cursor++;
      count2++;
    }
    this.fraction = fraction;
    return count2 > 0;
  }
  readZone() {
    const sign = this.value[this.cursor++] === "-" ? -1 : 1, first = this.readNumber();
    let hour = 0, minute = 0;
    if (first.length === 1 || first.length === 2) {
      hour = first.number;
      if (this.value[this.cursor] === ":") {
        this.cursor++;
        const next = this.readNumber();
        if (next.length < 1 || next.length > 2)
          return false;
        minute = next.number;
      }
    } else if (first.length === 3 || first.length === 4) {
      hour = Math.floor(first.number / 100);
      minute = first.number % 100;
    } else
      return false;
    if (minute >= 60)
      return false;
    this.zoneUsed = true;
    this.zoneOffset = BigInt(sign * (hour * 3600 + minute * 60)) * ticksPerSecond;
    return true;
  }
  handleZone() {
    let index2 = this.cursor;
    while (index2 < this.value.length - 1 && isBuilderWhitespace(this.value[index2]))
      index2++;
    if (index2 < this.value.length - 1 && (this.value[index2] === "+" || this.value[index2] === "-")) {
      if (this.zoneUsed)
        return false;
      this.cursor = index2;
      return this.readZone();
    }
    return true;
  }
  punctuation() {
    if (this.value[this.cursor] === "\0") {
      if (!/^\0*$/.test(this.value.slice(this.cursor)))
        return false;
      this.cursor = this.value.length;
      return true;
    }
    if (this.value[this.cursor] !== "#")
      return false;
    const first = this.value.indexOf("#"), last4 = this.value.lastIndexOf("#");
    if (first === last4 || this.value.indexOf("#", first + 1) !== last4)
      return false;
    for (const char of this.value.slice(0, first) + this.value.slice(last4 + 1))
      if (!isBuilderWhitespace(char) && char !== "\0")
        return false;
    this.cursor++;
    return true;
  }
  suffix(kind3, num) {
    if (this.suffixes.has(kind3))
      return false;
    this.suffixes.add(kind3);
    switch (kind3) {
      case Sep.Year:
        this.rawYear = this.year = num;
        break;
      case Sep.Month:
        this.rawMonth = this.month = num;
        break;
      case Sep.Day:
        this.day = num;
        break;
      case Sep.Hour:
        this.hour = num;
        break;
      case Sep.Minute:
        this.minute = num;
        break;
      case Sep.Second:
        this.second = num;
        break;
    }
    return true;
  }
  lex(state) {
    this.skipWhite();
    if (this.cursor >= this.value.length)
      return DTT.End;
    if (this.value.charCodeAt(this.cursor) >= 1424 && this.value.charCodeAt(this.cursor) <= 1535) {
      const numeral = readHebrew(this.value, this.cursor);
      if (numeral) {
        this.cursor += numeral.length;
        const sep = this.separator();
        if (numeral.number >= 100) {
          if (this.rawYear !== -1)
            return null;
          this.rawYear = numeral.number;
          if (sep.kind === Sep.End)
            return DTT.YearEnd;
          if (sep.kind === Sep.Space)
            return DTT.YearSpace;
          if (sep.kind === Sep.DateOrOffset && states[state][DTT.YearSpace] > DS.ERROR) {
            this.cursor = sep.original;
            return DTT.YearSpace;
          }
          return null;
        }
        this.numbers.push(numeral.number);
        if (sep.kind === Sep.End)
          return DTT.NumEnd;
        if (sep.kind === Sep.Space || sep.kind === Sep.Date)
          return DTT.NumDatesep;
        if (sep.kind === Sep.DateOrOffset) {
          if (states[state][DTT.NumDatesep] === DS.ERROR && states[state][DTT.NumSpace] > DS.ERROR) {
            this.cursor = sep.original;
            return DTT.NumSpace;
          }
          return DTT.NumDatesep;
        }
        return null;
      }
    }
    if (isDigit2(this.value[this.cursor])) {
      const value = this.readNumber(), year = value.length >= 3;
      let number = value.number;
      if (this.numbers.length === 3 || number === -1)
        return null;
      if (state === DS.T_NNt && this.cursor < this.value.length - 1 && (this.value[this.cursor] === "." || this.value[this.cursor] === ","))
        this.readFraction();
      if ((state === DS.T_Nt || state === DS.T_NNt) && !this.handleZone())
        return null;
      const sep = this.separator();
      if (year) {
        if (this.rawYear !== -1)
          return null;
        this.rawYear = number;
      }
      if (sep.kind >= Sep.Year && sep.kind <= Sep.Second) {
        if (sep.kind === Sep.Year && !year)
          number = this.adjustYear(number);
        if (!this.suffix(sep.kind, number))
          return null;
        return sep.kind <= Sep.Day ? DTT.NumDatesuff : DTT.NumTimesuff;
      }
      let kind3;
      switch (sep.kind) {
        case Sep.End:
          kind3 = year ? DTT.YearEnd : DTT.NumEnd;
          break;
        case Sep.Am:
        case Sep.Pm:
          if (this.timeMark !== -1)
            return DTT.Unk;
          this.timeMark = sep.kind === Sep.Am ? 0 : 1;
          if (!year && state === DS.D_NN && !this.terminal(DS.DX_NN))
            return null;
          kind3 = year ? DTT.YearSpace : DTT.NumAmpm;
          if (!year && (state === DS.T_Nt || state === DS.T_NNt) && !this.handleZone())
            return null;
          break;
        case Sep.Space:
          kind3 = year ? DTT.YearSpace : DTT.NumSpace;
          break;
        case Sep.Date:
          kind3 = year ? DTT.YearDateSep : DTT.NumDatesep;
          break;
        case Sep.DateOrOffset: {
          const date3 = year ? DTT.YearDateSep : DTT.NumDatesep, space = year ? DTT.YearSpace : DTT.NumSpace;
          if (states[state][date3] === DS.ERROR && states[state][space] > DS.ERROR) {
            this.cursor = sep.original;
            kind3 = space;
          } else
            kind3 = date3;
          break;
        }
        case Sep.Time:
          if (year)
            return null;
          kind3 = DTT.NumTimesep;
          break;
        case Sep.Local:
          if (year)
            return null;
          kind3 = DTT.NumLocalTimeMark;
          break;
        default:
          return null;
      }
      if (!year)
        this.numbers.push(number);
      return kind3;
    }
    const token = this.token(255);
    if (token) {
      switch (token.type & 255) {
        case 5: {
          if (this.rawMonth !== -1)
            return null;
          this.rawMonth = token.value;
          const sep = this.separator();
          if (sep.kind === Sep.End)
            return DTT.MonthEnd;
          if (sep.kind === Sep.Space)
            return DTT.MonthSpace;
          if (sep.kind === Sep.Date)
            return DTT.MonthDatesep;
          if (sep.kind === Sep.DateOrOffset) {
            if (states[state][DTT.MonthDatesep] === DS.ERROR && states[state][DTT.MonthSpace] > DS.ERROR) {
              this.cursor = sep.original;
              return DTT.MonthSpace;
            }
            return DTT.MonthDatesep;
          }
          return null;
        }
        case 7:
          if (this.dayOfWeek !== -1)
            return null;
          this.dayOfWeek = token.value;
          return DTT.DayOfWeek;
        case 8:
          if (this.zoneUsed)
            return null;
          this.zoneUsed = true;
          this.zoneOffset = 0n;
          return DTT.TimeZone;
        case 9:
          return DTT.Era;
        case 3:
        case 4:
          if (this.timeMark !== -1)
            return null;
          this.timeMark = token.value;
          return DTT.Unk;
        case 15:
          return DTT.Unk;
      }
    }
    if (isLetter(this.value[this.cursor]))
      return null;
    if (!this.zoneUsed && (this.value[this.cursor] === "+" || this.value[this.cursor] === "-")) {
      const original = this.cursor;
      if (this.readZone())
        return DTT.Unk;
      this.cursor = original;
    }
    return this.punctuation() ? DTT.Unk : null;
  }
  terminal(state) {
    var _this = this;
    const [n1 = -1, n2 = -1, n3 = -1] = this.numbers;
    let accepted;
    const set2 = function(year, month, day, have = true) {
      if (_this.haveDate || !_this.setDate(year, month, day))
        return false;
      if (have)
        _this.haveDate = true;
      return true;
    };
    switch (state) {
      case DS.DX_NN:
        accepted = set2(this.nowDate()[0], n1, n2);
        break;
      case DS.DX_NNN:
        accepted = set2(this.adjustYear(n3), n1, n2);
        break;
      case DS.DX_MN:
        accepted = set2(this.nowDate()[0], this.rawMonth, n1, false);
        break;
      case DS.DX_NM:
        accepted = set2(this.adjustYear(n1), this.rawMonth, 1, false);
        break;
      case DS.DX_MNN:
        accepted = set2(this.adjustYear(n2), this.rawMonth, n1) || set2(this.adjustYear(n1), this.rawMonth, n2);
        break;
      case DS.DX_YNN:
      case DS.DX_NNY:
        accepted = set2(this.rawYear, n1, n2);
        break;
      case DS.DX_YMN:
        accepted = set2(this.rawYear, this.rawMonth, n1);
        break;
      case DS.DX_YN:
        accepted = set2(this.rawYear, n1, 1);
        break;
      case DS.DX_YM:
        accepted = set2(this.rawYear, this.rawMonth, 1);
        break;
      case DS.TX_N:
      case DS.TX_NN:
      case DS.TX_NNN:
        accepted = !this.haveTime && (state !== DS.TX_N || this.timeMark !== -1);
        if (accepted) {
          this.hour = n1;
          if (state !== DS.TX_N)
            this.minute = n2;
          if (state === DS.TX_NNN)
            this.second = n3;
          this.haveTime = true;
        }
        break;
      case DS.DX_DS:
      case DS.TX_TS:
        accepted = true;
        break;
      case DS.DX_DSN:
        accepted = this.numbers.length === 1 && this.day === -1;
        if (accepted)
          this.day = n1;
        break;
      case DS.DX_NDS:
        accepted = this.month !== -1 && this.year === -1;
        if (accepted) {
          this.year = this.adjustYear(n1);
          this.day = 1;
        }
        break;
      case DS.DX_NNDS:
        accepted = false;
        if (this.suffixes.has(Sep.Year) && !this.suffixes.has(Sep.Month) && !this.suffixes.has(Sep.Day))
          accepted = this.setDate(this.adjustYear(this.rawYear), n1, n2);
        else if (this.suffixes.has(Sep.Month) && !this.suffixes.has(Sep.Year) && !this.suffixes.has(Sep.Day))
          accepted = this.setDate(this.adjustYear(n2), this.month, n1);
        break;
      default:
        return false;
    }
    if (accepted)
      this.numbers = [];
    return accepted;
  }
  finish(timeOnly = false, iso = false) {
    if (!iso) {
      if (this.timeMark === 0) {
        if (this.hour < 0 || this.hour > 12)
          return null;
        if (this.hour === 12)
          this.hour = 0;
      } else if (this.timeMark === 1) {
        if (this.hour < 0 || this.hour > 23)
          return null;
        if (this.hour < 12)
          this.hour += 12;
      }
      if (this.year === -1 || this.month === -1 || this.day === -1) {
        const now = this.nowDate();
        if (this.year === -1 && this.month === -1 && this.day === -1)
          [this.year, this.month, this.day] = now;
        else {
          if (this.year === -1)
            this.year = now[0];
          if (this.month === -1)
            this.month = 1;
          if (this.day === -1)
            this.day = 1;
        }
      }
    }
    let ticks = dateTicks(this.year, this.month, this.day, this.hour, this.minute, this.second, this.fraction > 0 ? roundEven(this.fraction * 1e7) : 0);
    if (ticks === null)
      return null;
    if (!iso && this.dayOfWeek !== -1 && Number((ticks / ticksPerDay + 1n) % 7n) !== this.dayOfWeek)
      return null;
    if (!this.zoneUsed)
      return { ticks: String(ticks), kind: "Unspecified" };
    if (this.zoneOffset < -504000000000n || this.zoneOffset > 504000000000n)
      return null;
    const resolver = this.environment.resolveOffset;
    if (!resolver)
      throw new ProtocolError("DependencyIncomplete", "resolveOffset");
    const wall = ticks;
    let ambiguousLocalDst = false;
    ticks -= this.zoneOffset;
    if (wall < ticksPerDay) {
      const context3 = this.environment.context;
      if (timeOnly && !context3)
        throw new ProtocolError("NativeDateContextRequired", "hostNowLocalTicks");
      ticks += BigInt(resolver({ kind: "local", ticks: timeOnly ? context3.hostNowLocalTicks : String(wall), source: timeOnly ? "hostNow" : "parsed" }).offsetTicks);
      if (ticks < 0n)
        ticks += ticksPerDay;
    } else if (ticks < 0n || ticks > maxTicks2)
      ticks += BigInt(resolver({ kind: "local", ticks: String(wall), source: "parsed" }).offsetTicks);
    else {
      const offset = resolver({ kind: "utc", ticks: String(ticks), source: "parsed" });
      ticks += BigInt(offset.offsetTicks);
      ambiguousLocalDst = offset.ambiguousLocalDst ?? false;
    }
    return ticks < 0n || ticks > maxTicks2 ? null : { ticks: String(ticks), kind: "Local", ambiguousLocalDst };
  }
  iso() {
    var _this = this;
    const twoDigits = function() {
      _this.skipWhite();
      if (!isDigit2(_this.value[_this.cursor]) || !isDigit2(_this.value[_this.cursor + 1]))
        return null;
      const number = Number(_this.value.slice(_this.cursor, _this.cursor + 2));
      _this.cursor += 2;
      return number;
    };
    const hour = twoDigits();
    if (hour === null)
      return null;
    this.skipWhite();
    if (this.value[this.cursor++] !== ":")
      return null;
    const minute = twoDigits();
    if (minute === null)
      return null;
    this.skipWhite();
    let second = 0;
    if (this.value[this.cursor] === ":") {
      this.cursor++;
      const parsed = twoDigits();
      if (parsed === null)
        return null;
      second = parsed;
      if (this.value[this.cursor] === "." || this.value[this.cursor] === ",") {
        if (!this.readFraction())
          return null;
      }
      this.skipWhite();
    }
    if (this.value[this.cursor] === "+" || this.value[this.cursor] === "-") {
      if (!this.readZone())
        return null;
    } else if (this.value[this.cursor] === "Z" || this.value[this.cursor] === "z") {
      this.cursor++;
      this.zoneUsed = true;
      this.zoneOffset = 0n;
    }
    this.skipWhite();
    if (this.value[this.cursor] === "#") {
      if (!this.punctuation())
        return null;
      this.skipWhite();
    }
    if (this.value[this.cursor] === "\0" && !this.punctuation())
      return null;
    if (this.cursor < this.value.length)
      return null;
    [this.year, this.month, this.day] = [this.rawYear, this.numbers[0], this.numbers[1]];
    this.hour = hour;
    this.minute = minute;
    this.second = second;
    return this.finish(false, true);
  }
  parse() {
    let state = DS.BEGIN, reachedTerminal = false;
    while (true) {
      const token = this.lex(state);
      if (token === null)
        return null;
      if (token === DTT.NumLocalTimeMark)
        return state === DS.D_YN || state === DS.D_YNd ? this.iso() : null;
      if (token !== DTT.Unk) {
        state = states[state][token];
        if (state === DS.ERROR || state === void 0)
          return null;
        if (state > DS.ERROR) {
          if (!this.terminal(state))
            return null;
          state = DS.BEGIN;
          reachedTerminal = true;
        }
      }
      if (token === DTT.End || token === DTT.NumEnd || token === DTT.MonthEnd)
        break;
    }
    return reachedTerminal ? this.finish(this.year === -1 && this.month === -1 && this.day === -1) : null;
  }
};
function parseNativeInvariantDate(value, environment = {}) {
  return value.length === 0 ? null : new Parser2(value, environment).parse();
}

// dist/core/domains/list/relative-date-filter.js
function buildRelativeDateFilterOperand(daysFromToday) {
  requireValue(Number.isSafeInteger(daysFromToday), "InvalidRelativeDateOffset", "relativeDate/daysFromToday");
  const fn = function(func, params = []) {
    return [{ type: "func", func, params }];
  };
  const today = fn("date", ["year", "month", "day"].map(function(part2) {
    return fn(part2, [fn("now")]);
  }));
  return daysFromToday === 0 ? today : fn("dateAdd", [today, "day", [{ type: "num", value: String(daysFromToday) }]]);
}
function isRelativeDateFilterOperand(value) {
  if (!Array.isArray(value) || value.length !== 1)
    return false;
  const [token] = value;
  if (!token || typeof token !== "object" || Array.isArray(token))
    return false;
  let days = 0;
  if (token.func === "dateAdd") {
    const offset = Array.isArray(token.params) ? token.params[2] : void 0;
    const number = Array.isArray(offset) ? offset[0] : void 0;
    if (!number || typeof number !== "object" || Array.isArray(number) || typeof number.value !== "string")
      return false;
    days = Number(number.value);
    if (!Number.isSafeInteger(days))
      return false;
  }
  return canonicalJson(value) === canonicalJson(buildRelativeDateFilterOperand(days));
}

// dist/core/domains/list/filter.js
var operandKeys = ["value", "formulaRef", "relativeDate"];
var leafKeys = ["fieldName", "operator", ...operandKeys];
var names = ["Eq", "Leq", "Geq", "Gt", "Lt", "Neq", "IsNull", "IsNotNull", "StartsWith", "In", "Contains", "Me", "ContainsMe", "", "EndsWith", "", "Between", "NotIn", "NotContains"];
var semantic = new Map(nativeDataFilterOperatorDefinitions.map(function(definition) {
  return [definition.code, definition.label.toLowerCase()];
}));
function filterOperator(value) {
  const name = text(value, "operator").toLowerCase();
  const index2 = names.findIndex(function(v, i) {
    return v && (v.toLowerCase() === name || semantic.get(String(i)) === name || String(i) === name);
  });
  requireValue(index2 >= 0, "UnsupportedOperator", "operator");
  return String(index2);
}
function filterKey(value) {
  requireValue(typeof value === "string", "InvalidFilterKey", "key");
  const normalized2 = parseNativeGuid(value);
  requireValue(normalized2 !== null, "InvalidFilterKey", "key");
  return normalized2.replaceAll("-", "");
}
function sourceFilterKey(value, keys, path, sourceMessage) {
  let identity2;
  try {
    identity2 = filterKey(value);
  } catch (error2) {
    if (error2 instanceof ProtocolError && error2.code === "InvalidFilterKey")
      throw new FilterSourceError(error2.code, error2.path, sourceMessage);
    throw error2;
  }
  if (keys.has(identity2))
    throw new FilterSourceError("DuplicateFilterKey", path, sourceMessage);
  keys.add(identity2);
}
function normalizeType(type2) {
  const v = type2.toLowerCase();
  return v === "user" || v === "identity" ? "identity-picker" : v;
}
function effectiveFilterType(field3) {
  if (field3.fieldName === "ListDataID")
    return "input_number";
  if (field3.type !== "calculated-column")
    return normalizeType(field3.type);
  const rules2 = field3.rules && typeof field3.rules === "object" && !Array.isArray(field3.rules) ? field3.rules : {};
  const calculated = rules2.calculated_result;
  const result2 = calculated && typeof calculated === "object" && !Array.isArray(calculated) ? calculated.type : void 0;
  requireValue(typeof result2 === "string" && result2 && result2 !== "calculated-column", "MissingCalculatedType", "fields/type");
  return normalizeType(result2);
}
function allowedFilterOperators(field3) {
  const type2 = effectiveFilterType(field3), rules2 = field3.rules && typeof field3.rules === "object" && !Array.isArray(field3.rules) ? field3.rules : {};
  const operators3 = filterFieldOperatorCapabilities(field3.fieldName, type2, rules2.multiple === true, rules2.encrypt === true);
  requireValue(operators3, "UnknownFieldType", "fields/type");
  return [...operators3];
}
function dateParts(value, environment, sourceMessage, node2) {
  requireValue(environment?.context, "DependencyIncomplete", "nativeDateContext");
  const raw3 = node2 ? environment.resolveRawRight?.(node2) : void 0;
  requireValue(typeof value !== "number" || raw3 !== void 0, "DependencyIncomplete", "nativeDateRightToken");
  const parsed = parseNativeInvariantDate(typeof value === "string" ? raw3 ?? value : raw3 ?? JSON.stringify(value), environment);
  if (!parsed)
    throw new FilterSourceError("InvalidDate", "right", sourceMessage);
  return parsed;
}
function orderedDates(start, end, environment) {
  const message = "Between requires an ordered date/time interval start~end.";
  const a = dateParts(start, environment, message), b = dateParts(end, environment, message);
  if (BigInt(a.ticks) > BigInt(b.ticks))
    throw new FilterSourceError("ReversedDateInterval", "right", message);
}
function finiteNumericOperand(value) {
  return nativeFilterFiniteNumber(typeof value === "string" ? value : JSON.stringify(value));
}
function booleanOperand(value) {
  if (typeof value === "boolean")
    return true;
  if (typeof value !== "string")
    return false;
  return nativeFilterBoolean(value);
}
function fieldFor(node2, fields2) {
  const matches6 = fields2.filter(function(f) {
    return f.fieldName === node2.left;
  });
  requireValue(matches6.length === 1, matches6.length ? "AmbiguousField" : "FieldNotFound", "left");
  return matches6[0];
}
function category2(field3) {
  const result2 = filterStaticValueCategory(effectiveFilterType(field3));
  requireValue(result2, "StaticTypeNotMigrated", "fields/type");
  return result2;
}
function checkRelativeDateComparison(field3, op) {
  const type2 = effectiveFilterType(field3);
  requireValue(filterDateTypes.includes(type2) && type2 !== "time" && ["0", "1", "2", "3", "4", "5"].includes(op), "RelativeDateComparisonUnsupported", "relativeDate");
}
function setValue(node2, input2, fields2) {
  requireValue(input2.formulaRef === void 0 || input2.formulaRef === null, "FormulaNotMigrated", "formulaRef");
  const relative = Object.hasOwn(input2, "relativeDate");
  if (!nativeDataFilterRequiresRightOperand(node2.op)) {
    requireValue(!Object.hasOwn(input2, "value") && !relative, "OperandForbidden", "value");
    node2.right = null;
    delete node2.showCus;
    return;
  }
  if (relative) {
    requireValue(!Object.hasOwn(input2, "value"), "ConflictingFilterOperands", "relativeDate");
    checkRelativeDateComparison(fieldFor(node2, fields2), node2.op);
    exact(input2.relativeDate, ["daysFromToday"], [], "relativeDate");
    node2.right = buildRelativeDateFilterOperand(input2.relativeDate.daysFromToday);
    node2.showCus = false;
    return;
  }
  requireValue(Object.hasOwn(input2, "value"), "MissingStaticValue", "value");
  const value = input2.value;
  const kind3 = category2(fieldFor(node2, fields2));
  const checkScalar = function(v) {
    return requireValue(kind3 === "number" ? typeof v === "number" && Number.isFinite(v) : kind3 === "boolean" ? typeof v === "boolean" : typeof v === "string", "StaticTypeMismatch", "value");
  };
  if (node2.op === "9" || node2.op === "17") {
    requireValue(Array.isArray(value), "ArrayOperandRequired", "value");
    value.forEach(checkScalar);
    node2.right = JSON.stringify(value);
  } else if (node2.op === "16") {
    const interval = object(value, "value");
    requireValue(typeof interval.start === "string" && typeof interval.end === "string", "InvalidInterval", "value");
    node2.right = interval.start + "~" + interval.end;
  } else {
    checkScalar(value);
    node2.right = typeof value === "boolean" ? String(value) : value;
  }
  node2.showCus = true;
}
function enumerate(nodes2) {
  return nodes2.flatMap(function(node2) {
    object(node2, "filter");
    return [{ node: node2, list: nodes2 }, ...Array.isArray(node2.conditions) ? node2.conditions.map(function(child2) {
      return { node: child2, list: node2.conditions, group: node2.key };
    }) : []];
  });
}
function group(node2) {
  return Array.isArray(node2.conditions) && node2.conditions.length > 0;
}
function matches(node2, owner, index2, match) {
  exact(match, [], ["key", "left", "op", "right", "groupKey", "index", "pre"], "match");
  for (const key2 of ["key", "left", "op", "groupKey", "pre"])
    if (Object.hasOwn(match, key2))
      requireValue(typeof match[key2] === "string", "InvalidMatchType", "match/" + key2);
  if (Object.hasOwn(match, "index"))
    requireValue(Number.isInteger(match.index), "InvalidMatchType", "match/index");
  return Object.keys(match).length > 0 && !(match.key === void 0 && ["left", "op", "right"].some(function(k) {
    return Object.hasOwn(match, k);
  }) && group(node2)) && (match.key === void 0 || node2.key === match.key) && (match.left === void 0 || node2.left === match.left) && (match.op === void 0 || node2.op === filterOperator(match.op)) && (match.groupKey === void 0 || owner === match.groupKey) && (match.index === void 0 || index2 === match.index) && (match.pre === void 0 || node2.pre === match.pre) && (!Object.hasOwn(match, "right") || canonicalJson(node2.right ?? null) === canonicalJson(match.right));
}
function mutateFilter(current, plan, mode, fields2, fixedKeys, rightReplacements, normalizeCurrent, normalizeSourceCurrent) {
  assertJson(plan);
  exact(plan, ["operation"], ["conditions", "changes", "unresolved"], "plan");
  requireValue(Array.isArray(plan.unresolved ?? []) && (plan.unresolved ?? []).length === 0, "UnresolvedPlan", "plan.unresolved");
  requireValue(Array.isArray(plan.conditions ?? []) && Array.isArray(plan.changes ?? []), "InvalidPlanArray", "plan");
  const normalized2 = normalizeSourceCurrent?.(), sourceCurrent = normalized2?.nodes ?? current;
  requireValue(sourceCurrent === void 0 || sourceCurrent === null || Array.isArray(sourceCurrent), "InvalidCurrentFilter", "filter");
  const nodes2 = structuredClone(sourceCurrent ?? []), allocatedKeys = [...normalized2?.allocatedKeys ?? []], identities = /* @__PURE__ */ new Set();
  const nextKey = function() {
    const key2 = fixedKeys[allocatedKeys.length];
    requireValue(key2, "FixedKeysExhausted", "fixedKeys");
    const id10 = filterKey(key2);
    requireValue(!identities.has(id10), "DuplicateFilterKey", "fixedKeys");
    identities.add(id10);
    allocatedKeys.push(key2);
    return key2;
  };
  for (const item3 of enumerate(nodes2)) {
    object(item3.node, "filter");
    if (item3.node.key === void 0 || item3.node.key === null || item3.node.key === "")
      continue;
    sourceFilterKey(item3.node.key, identities, "filter.key", "Existing Filter keys must be unique UUIDs.");
  }
  for (const item3 of enumerate(nodes2))
    if (!item3.node.key)
      item3.node.key = nextKey();
  normalizeCurrent?.();
  const originalGroups = new Set(nodes2.filter(group).map(function(n) {
    return n.key;
  }));
  const operation = plan.operation === "add" ? "append" : plan.operation;
  const expected = mode === "modify" ? "update" : mode === "auto" ? plan.operation : mode;
  requireValue(mode === "auto" || operation === expected || mode === "modify" && ["move", "updateGroup"].includes(operation) || operation === "clear" && ["delete", "replace", "modify"].includes(mode), "ModeConflict", "mode");
  const build = function(inputs, depth) {
    requireValue(inputs.length <= 50, "FilterSizeSchema", "conditions");
    return inputs.map(function(input2) {
      exact(input2, [], [...leafKeys, "pre", "conditions"], "condition");
      const node2 = { key: nextKey(), pre: Object.hasOwn(input2, "pre") ? input2.pre : "and", right: null };
      if (input2.conditions !== void 0 && input2.conditions !== null) {
        requireValue(Array.isArray(input2.conditions) && depth === 0 && input2.conditions.length > 0, "InvalidGroup", "conditions");
        requireValue(!leafKeys.some(function(key2) {
          return Object.hasOwn(input2, key2);
        }), "GroupHasOperands", "conditions");
        node2.conditions = build(input2.conditions, depth + 1);
      } else {
        node2.left = input2.fieldName ?? "";
        node2.op = filterOperator(input2.operator);
        setValue(node2, input2, fields2);
        rightReplacements?.add(node2.key);
      }
      return node2;
    });
  };
  if (operation === "create")
    requireValue(nodes2.length === 0, "FilterExists", "filter");
  if (["create", "replace", "append"].includes(operation)) {
    const added = build(plan.conditions ?? [], 0);
    if (operation !== "append")
      nodes2.length = 0;
    nodes2.push(...added);
  } else if (operation === "clear")
    nodes2.length = 0;
  else {
    requireValue(["update", "delete", "move", "updateGroup"].includes(operation), "UnsupportedPlanOperation", "operation");
    requireValue((plan.changes ?? []).length > 0, "MissingChanges", "changes");
    for (const change of plan.changes) {
      exact(change, ["match"], ["set", "all", "index", "groupKey"], "change");
      if (Object.hasOwn(change, "all"))
        requireValue(typeof change.all === "boolean", "InvalidChangeType", "change/all");
      if (Object.hasOwn(change, "groupKey"))
        requireValue(typeof change.groupKey === "string", "InvalidChangeType", "change/groupKey");
      const found = enumerate(nodes2).filter(function(item3) {
        return matches(item3.node, item3.group, item3.list.indexOf(item3.node), change.match);
      });
      requireValue(found.length > 0, "NoFilterMatch", "match");
      requireValue(found.length === 1 || operation === "delete" && change.all === true, "AmbiguousFilterMatch", "match");
      for (const item3 of found) {
        if (operation === "delete") {
          item3.list.splice(item3.list.indexOf(item3.node), 1);
          continue;
        }
        if (operation === "move") {
          const dest = change.groupKey === void 0 ? nodes2 : nodes2.find(function(n) {
            return n.key === change.groupKey && group(n);
          })?.conditions;
          requireValue(dest && (!group(item3.node) || dest === nodes2), "InvalidDestinationGroup", "groupKey");
          item3.list.splice(item3.list.indexOf(item3.node), 1);
          requireValue(Number.isInteger(change.index) && change.index >= 0 && change.index <= dest.length, "InvalidMoveIndex", "index");
          dest.splice(change.index, 0, item3.node);
          continue;
        }
        const set2 = exact(change.set, [], group(item3.node) ? ["pre"] : [...leafKeys, "pre"], "set");
        requireValue(group(item3.node) === (operation === "updateGroup"), "GroupOperationMismatch", "operation");
        if (Object.hasOwn(set2, "pre"))
          item3.node.pre = text(set2.pre, "pre");
        if (group(item3.node))
          continue;
        if (Object.hasOwn(set2, "fieldName"))
          item3.node.left = text(set2.fieldName, "fieldName");
        if (Object.hasOwn(set2, "operator"))
          item3.node.op = filterOperator(set2.operator);
        if (!nativeDataFilterRequiresRightOperand(item3.node.op) || operandKeys.some(function(key2) {
          return Object.hasOwn(set2, key2);
        })) {
          setValue(item3.node, change.set, fields2);
          rightReplacements?.add(item3.node.key);
        }
      }
      for (let i = nodes2.length - 1; i >= 0; i--)
        if (Array.isArray(nodes2[i].conditions) && nodes2[i].conditions.length === 0 && originalGroups.has(nodes2[i].key))
          nodes2.splice(i, 1);
    }
  }
  return { nodes: nodes2, allocatedKeys };
}
function resolveFilterMetadata(nodes2, current, fields2) {
  const old = Array.isArray(current) ? enumerate(current).filter(function(item3) {
    return !group(item3.node);
  }).map(function(item3) {
    return item3.node;
  }) : [];
  for (const { node: node2 } of enumerate(nodes2)) {
    if (group(node2) || old.some(function(prior) {
      return ["key", "left", "op", "showCus", "right"].every(function(k) {
        return canonicalJson(prior[k] ?? null) === canonicalJson(node2[k] ?? null);
      });
    }))
      continue;
    const field3 = fieldFor(node2, fields2), type2 = effectiveFilterType(field3);
    if (!["metadata", "mutiple-metadata"].includes(type2) || node2.showCus !== true || typeof node2.right !== "string")
      continue;
    const metadata2 = field3.metadata;
    requireValue(metadata2, "MetadataOptionsUnavailable", "fields.metadata");
    const rules2 = object(field3.rules, "rules");
    requireValue(metadata2.source === rules2.source && metadata2.categoryId === rules2.categoryId, "MetadataBindingMismatch", "fields.metadata");
    const resolve2 = function(v) {
      const byId = metadata2.items.find(function(item3) {
        return item3.id === v;
      });
      if (byId)
        return byId.id;
      const found = metadata2.items.filter(function(item3) {
        return item3.name === v || item3.code === v;
      });
      requireValue(found.length === 1, found.length ? "AmbiguousMetadataOption" : "MetadataOptionNotFound", "right");
      return found[0].id;
    };
    node2.right = ["9", "17"].includes(node2.op) ? JSON.stringify(JSON.parse(node2.right).map(resolve2)) : resolve2(node2.right);
  }
}
function validateFilterDomain(nodes2, fields2, dateEnvironment, allowRelativeDate = false) {
  const keys = /* @__PURE__ */ new Set();
  for (const { node: node2, group: owner } of enumerate(nodes2)) {
    sourceFilterKey(node2.key, keys, "key", "Filter keys must be unique UUIDs.");
    if (group(node2)) {
      requireValue(owner === void 0, "NestedGroup", "conditions");
      continue;
    }
    requireValue(typeof node2.left === "string" && node2.left.trim(), "MissingFilterField", "left");
    const op = filterOperator(node2.op);
    const field3 = fieldFor(node2, fields2), type2 = effectiveFilterType(field3);
    requireValue(allowedFilterOperators(field3).includes(node2.op), "OperatorFieldMismatch", "op");
    if (!nativeDataFilterRequiresRightOperand(op)) {
      requireValue(node2.right === void 0 || node2.right === null, "OperandForbidden", "right");
      continue;
    }
    if (node2.showCus === false) {
      requireValue(allowRelativeDate && isRelativeDateFilterOperand(node2.right), "FormulaNotMigrated", "showCus");
      checkRelativeDateComparison(field3, op);
      continue;
    }
    requireValue(node2.showCus === true && Object.hasOwn(node2, "right") && node2.right !== null, "MissingStaticValue", "right");
    if (["8", "10", "14", "18"].includes(op))
      requireValue(typeof node2.right === "string", "StringOperandRequired", "right");
    if (op === "9" || op === "17") {
      requireValue(typeof node2.right === "string", "ArrayStringRequired", "right");
      let values3;
      try {
        values3 = JSON.parse(node2.right);
      } catch {
        requireValue(false, "InvalidArrayString", "right");
      }
      requireValue(Array.isArray(values3), "ArrayStringRequired", "right");
      for (const value of values3)
        requireValue(filterScalarTextTypes.includes(type2) || filterReferenceTypes.includes(type2) ? typeof value === "string" : filterNumericTypes.includes(type2) ? typeof value === "number" && Number.isFinite(value) : true, "CollectionTypeMismatch", "right");
    } else if (op === "16") {
      if (typeof node2.right !== "string" || node2.right.split("~").length !== 2)
        throw new FilterSourceError("InvalidInterval", "right", "Between requires an ordered date/time interval start~end.");
      const parts2 = node2.right.split("~");
      orderedDates(parts2[0], parts2[1], dateEnvironment);
    } else if (filterNumericTypes.includes(type2)) {
      if (!finiteNumericOperand(node2.right))
        throw new FilterSourceError("InvalidNumber", "right", "Invalid operand for field '".concat(field3.fieldName, "' of type '").concat(field3.type, "'."));
    } else if (filterDateTypes.includes(type2))
      dateParts(node2.right, dateEnvironment, "Invalid operand for field '".concat(field3.fieldName, "' of type '").concat(field3.type, "'."), node2);
    else if (["boolean", "bool", "switch"].includes(type2)) {
      if (!booleanOperand(node2.right))
        throw new FilterSourceError("InvalidBoolean", "right", "Invalid operand for field '".concat(field3.fieldName, "' of type '").concat(field3.type, "'."));
    } else if (filterScalarTextTypes.includes(type2) || filterReferenceTypes.includes(type2))
      requireValue(typeof node2.right === "string", "StringOperandRequired", "right");
  }
}

// dist/core/domains/form/structure.js
var record = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var present = function(v) {
  return v !== void 0 && v !== null;
};
var nonblank = function(v) {
  return typeof v === "string" && !!v.trim();
};
function validateFormControlStructure(controls3, path, requireIds = true) {
  const errors = [], ids = /* @__PURE__ */ new Set();
  function visit(nodes2, parentPath) {
    for (let index2 = 0; index2 < nodes2.length; index2++) {
      const node2 = nodes2[index2], location = "".concat(parentPath, "[").concat(index2, "]");
      if (!record(node2)) {
        errors.push("".concat(location, " must be an object."));
        continue;
      }
      if (!nonblank(node2.type))
        errors.push("".concat(location, " must contain a non-empty type."));
      if (requireIds) {
        if (!nonblank(node2.id))
          errors.push("".concat(location, " must contain a non-empty id."));
        else if (ids.has(node2.id))
          errors.push("Duplicate control id '".concat(node2.id, "'."));
        else
          ids.add(node2.id);
      }
      if (Array.isArray(node2.children))
        visit(node2.children, "".concat(location, "['children']"));
      else if (present(node2.children))
        errors.push("".concat(location, "['children'] must be an array."));
    }
  }
  visit(controls3, path);
  return errors;
}
var meaningful = function(v) {
  if (!present(v))
    return false;
  if (typeof v === "string")
    return !!v.trim();
  if (Array.isArray(v))
    return v.some(meaningful);
  if (record(v))
    return Object.values(v).some(meaningful);
  return true;
};
function titleValue(control) {
  const attrs = control.attrs, head = record(attrs) ? attrs.headc : void 0, title = record(head) ? head.title : void 0;
  return record(title) && (meaningful(title.value) || meaningful(title.variable));
}
function findByLabel(root, label) {
  if (record(root)) {
    if (root.nv_label === label)
      return root;
    for (const child2 of Object.values(root)) {
      const found = findByLabel(child2, label);
      if (found)
        return found;
    }
  } else if (Array.isArray(root))
    for (const child2 of root) {
      const found = findByLabel(child2, label);
      if (found)
        return found;
    }
  return void 0;
}
function normalizeChildren(children3) {
  for (let i = children3.length - 1; i >= 0; i--) {
    const control = children3[i];
    if (!record(control))
      continue;
    if (Array.isArray(control.children))
      normalizeChildren(control.children);
    const label = typeof control.nv_label === "string" ? control.nv_label : void 0;
    if (label === "section_title_text" || label === "section_title_description") {
      if (!titleValue(control))
        children3.splice(i, 1);
      continue;
    }
    if (label === "Operations" || label === "section_content_area") {
      if (!Array.isArray(control.children) || control.children.length === 0)
        children3.splice(i, 1);
      continue;
    }
    if (label === "section_title_area") {
      const title = findByLabel(control, "section_title_text"), description = findByLabel(control, "section_title_description"), operations = findByLabel(control, "Operations");
      if (!(title && titleValue(title)) && !(description && titleValue(description)) && !(operations && Array.isArray(operations.children) && operations.children.length > 0))
        children3.splice(i, 1);
    }
  }
}
function normalizeNewFormDefinition(value, isNew) {
  assertJson(value);
  const definition = structuredClone(object(value, "form"));
  if (!isNew)
    return definition;
  const root = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef : Array.isArray(definition.children) ? definition : void 0;
  if (root && Array.isArray(root.children))
    normalizeChildren(root.children);
  return definition;
}

// dist/core/domains/dashboard-page/form-support.js
var object8 = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var nonempty5 = function(v) {
  return typeof v === "string" && v.trim().length > 0;
};
function validateCompleteDashboardForm(input2, resources3, isNew = false) {
  const definition = normalizeNewFormDefinition(input2, isNew);
  if (!Array.isArray(definition.children))
    return { definition, valid: false, code: "dashboard_form_validation_failed", message: "Dashboard form must contain a children array." };
  if (!resources3.some(function(r) {
    return r.relativePath === "schemas/dashboard/form/schema.json";
  }))
    return { definition, valid: false, code: "dashboard_schema_not_found", message: "Dashboard Form schema was not found." };
  requireFixedResource(resources3, "schemas/dashboard/form/schema.json", "Schema");
  const errors = validateFormControlStructure(definition.children, "$['children']");
  for (const property2 of ["tempVars", "filterVars"]) {
    const vars = definition[property2];
    if (vars == null)
      continue;
    if (!Array.isArray(vars)) {
      errors.push("$['".concat(property2, "'] must be an array or null."));
      continue;
    }
    const ids = /* @__PURE__ */ new Set();
    for (const v of vars) {
      const id10 = object8(v) ? v.id : void 0;
      if (!nonempty5(id10) || ids.has(String(id10)))
        errors.push("$['".concat(property2, "'] contains a missing or duplicate id."));
      else
        ids.add(String(id10));
    }
  }
  const actions2 = definition.actions;
  if (actions2 != null && !Array.isArray(actions2))
    errors.push("$['actions'] must be an array or null.");
  else if (Array.isArray(actions2)) {
    for (const action2 of actions2)
      if (!object8(action2) || action2.id == null || typeof action2.id === "object")
        errors.push("Each Action must be an object with an id.");
  }
  const onLoad = object8(definition.formAction) ? definition.formAction.onLoad : void 0;
  if (typeof onLoad === "string" && (!Array.isArray(actions2) || !actions2.some(function(action2) {
    return object8(action2) && action2.id === onLoad;
  })))
    errors.push("formAction.onLoad must reference an Action in actions.");
  return errors.length ? { definition, valid: false, code: "dashboard_form_validation_failed", message: errors.join("; "), errors } : { definition, valid: true };
}
function initializeCompleteDashboardForm(title, description, resources3, nextId) {
  if (!resources3.some(function(r) {
    return r.relativePath === "samples/dashboard/form/default.json";
  }))
    return null;
  const definition = JSON.parse(requireFixedResource(resources3, "samples/dashboard/form/default.json", "Sample").content);
  const visit = function(v) {
    if (Array.isArray(v))
      for (const child2 of v)
        visit(child2);
    else if (object8(v)) {
      if (Object.hasOwn(v, "id") && !Object.hasOwn(v, "exprType"))
        v.id = nextId();
      for (const child2 of Object.values(v))
        visit(child2);
    }
  };
  visit(definition);
  definition.title = title;
  const heading = function(v, label) {
    if (!object8(v))
      return void 0;
    if (v.nv_label === label)
      return v;
    if (Array.isArray(v.children))
      for (const child2 of v.children) {
        const found = heading(child2, label);
        if (found)
          return found;
      }
    return void 0;
  };
  for (const [label, value] of [["page_title_text", title], ["page_title_description", description?.trim() ?? ""]]) {
    const control = heading(definition, label), attrs = control?.attrs, headc = object8(attrs) ? attrs.headc : void 0, headTitle = object8(headc) ? headc.title : void 0;
    if (object8(headTitle) && Object.hasOwn(headTitle, "value"))
      headTitle.value = value;
  }
  return definition;
}

// dist/core/domains/dashboard-page/dashboard-page.js
var DASHBOARD_RESOURCE_PATHS = deepFreeze([
  "schemas/dashboard/form/schema.json",
  "schemas/data-filter/schema.json",
  ...["collection", "dynamic-field", "summary", "dashboard-chart", "container", "heading", "codein"].map(function(n) {
    return "schemas/control/" + n + "/schema.json";
  }),
  "schemas/action/step/setvar/schema.json",
  "schemas/control/shared/preconditions-4ae9c342.json",
  "samples/dashboard/form/default.json",
  "samples/dashboard/layout/section-template-1-column.json",
  "samples/control/collection/default.json",
  "samples/control/summary/default.json",
  "samples/control/dashboard-chart/default.json"
]);
var DASHBOARD_RESOURCE_REQUIREMENTS = deepFreeze(DASHBOARD_RESOURCE_PATHS.map(function(path) {
  return [path, path.startsWith("schemas/") ? "Schema" : "Sample"];
}));
var DASHBOARD_BAR_CHART_SCHEMA = "schemas/control/bar-chart/schema.json";
var DASHBOARD_PIE_CHART_SCHEMA = "schemas/control/pie-chart/schema.json";
var DASHBOARD_DATA_LIST_SCHEMA = "schemas/control/data-list/schema.json";
var dashboardTableColumnSchema = "schemas/control/shared/listarr-f49714c0.json";
var builtInControlSchemas = /* @__PURE__ */ new Set([...DASHBOARD_RESOURCE_PATHS, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA]);
function dashboardOptionalControls(resources3) {
  const paths2 = new Set(resources3.map(function(r) {
    return r.relativePath;
  }));
  return dashboardControlTypes.filter(function(t) {
    return paths2.has("schemas/control/" + t + "/schema.json");
  });
}
function dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart = false, stepTypes = [], controls3 = []) {
  return [
    ...DASHBOARD_RESOURCE_REQUIREMENTS,
    ...dashboardControlTypes.filter(function(t) {
      return controls3.includes(t);
    }).map(function(t) {
      return "schemas/control/" + t + "/schema.json";
    }).filter(function(path) {
      return !builtInControlSchemas.has(path);
    }).map(function(path) {
      return [path, "Schema"];
    }),
    ...dashboardActionSteps.filter(function(t) {
      return t !== "setvar" && stepTypes.includes(t);
    }).map(function(t) {
      return ["schemas/action/step/" + t + "/schema.json", "Schema"];
    }),
    ...includeBarChart ? [[DASHBOARD_BAR_CHART_SCHEMA, "Schema"]] : [],
    ...includeDataList ? [[DASHBOARD_DATA_LIST_SCHEMA, "Schema"], [dashboardTableColumnSchema, "Schema"]] : [],
    ...includePieChart ? [[DASHBOARD_PIE_CHART_SCHEMA, "Schema"]] : []
  ];
}
function validateDashboardResources(resources3) {
  const requirements = dashboardResourceRequirements(resources3.some(function(r) {
    return r.relativePath === DASHBOARD_BAR_CHART_SCHEMA;
  }), resources3.some(function(r) {
    return r.relativePath === DASHBOARD_DATA_LIST_SCHEMA || r.relativePath === dashboardTableColumnSchema;
  }), resources3.some(function(r) {
    return r.relativePath === DASHBOARD_PIE_CHART_SCHEMA;
  }), dashboardActionSteps.filter(function(t) {
    return resources3.some(function(r) {
      return r.relativePath === "schemas/action/step/" + t + "/schema.json";
    });
  }), dashboardOptionalControls(resources3));
  requireFixedResources(resources3, requirements);
  requireValue(resources3.length === requirements.length, "DashboardResourceSetMismatch", "resources");
}
var dimensionCharts = ["bar-chart", "pie-chart", "line-chart", "funnel-chart", "colorblock-chart", "pivot-table"];
var dashboardAnalyticsTypes = ["summary", "dashboard-chart", ...dimensionCharts];
var layoutParents = [
  "section",
  "section-column",
  "container",
  "flex_grid",
  "table-v2",
  "aktabs",
  "ak-tabs-tab",
  "toggle",
  "toggle-panel",
  "dropbar",
  "collection",
  "kanban",
  "kanban-body",
  "kanban-footer",
  "list-columns",
  "list-column"
];
var recordDisplays = ["kanban", "gallery", "gantt", "timeline-h", "timeline-v", "document-library"];
var unsupportedReactHooks = [
  "useState",
  "useEffect",
  "useContext",
  "useReducer",
  "useCallback",
  "useMemo",
  "useRef",
  "useImperativeHandle",
  "useLayoutEffect",
  "useDebugValue",
  "useId",
  "useTransition",
  "useDeferredValue",
  "useSyncExternalStore",
  "useInsertionEffect"
];
function unsupportedHook(script) {
  return unsupportedReactHooks.find(function(hook) {
    return new RegExp("(?:\\.\\s*|\\[\\s*['\"]|\\b)".concat(hook, "(?:['\"]\\s*\\])?\\s*\\)?\\s*\\(")).test(script);
  });
}
function removeDashboardControl(page2, controlId) {
  const update2 = function(children3, prefix4) {
    if (!children3)
      return void 0;
    const index2 = children3.findIndex(function(control) {
      return control.id === controlId;
    });
    if (index2 >= 0) {
      children3.splice(index2, 1);
      return "".concat(prefix4, "/").concat(index2);
    }
    for (let index3 = 0; index3 < children3.length; index3++) {
      const path = update2(children3[index3].children, "".concat(prefix4, "/").concat(index3, "/children"));
      if (path)
        return path;
    }
    return void 0;
  };
  return update2(page2.children, "/LayoutView/children");
}
function dashboardAnalyticsEntries(page2) {
  return controlTreeEntries(page2).filter(function({ control }) {
    return dashboardAnalyticsTypes.includes(String(control.type));
  });
}
function hasDashboardDataList(page2) {
  return page2 !== void 0 && controlTreeEntries(page2).some(function({ control }) {
    return control.type === "data-list";
  });
}
var json2 = function(value) {
  assertJson(value);
  return value;
};
var equal3 = function(a, b) {
  return a !== void 0 && b !== void 0 && canonicalJson(json2(a)) === canonicalJson(json2(b));
};
function resource(resources3, path) {
  const found = resources3.filter(function(r) {
    return r.relativePath === path;
  });
  requireValue(found.length === 1, "DashboardResourceUnavailable", path);
  return object(JSON.parse(found[0].content), path);
}
function metadataProjection(value, declaration, path, resources3) {
  const d = object(declaration, "metadata");
  if (d.properties) {
    const props = object(d.properties, "metadata/properties");
    for (const [k, v] of Object.entries(object(value, path))) {
      requireValue(Object.hasOwn(props, k), "DashboardMetadataPropertyInvalid", path + "/" + k);
      metadataProjection(v, props[k], path + "/" + k, resources3);
    }
    return;
  }
  if (d.isDataFilter === true)
    return;
  if (typeof d.schemaRef === "string") {
    compileJsonSchema(json2(resource(resources3, d.schemaRef))).validate(json2(value));
    return;
  }
  if (typeof d.description === "string" && d.description.startsWith("{")) {
    const schema3 = object(JSON.parse(d.description, function(k, v) {
      return (k === "isFormula" || k === "isFormulaVars") && typeof v === "boolean" ? void 0 : v;
    }), "description");
    if (schema3.type) {
      compileJsonSchema(json2(schema3)).validate(json2(value));
      return;
    }
  }
  const type2 = d.valueType;
  requireValue(type2 === "enum" ? typeof value === "string" && Object.hasOwn(object(d.enum, "enum"), value) : type2 === "array" ? Array.isArray(value) : type2 === "object" ? value !== null && typeof value === "object" && !Array.isArray(value) : typeof value === type2, "DashboardMetadataTypeInvalid", path);
}
function validateControlProperties(attrs, declaration, path, prior) {
  if (!declaration)
    return;
  const properties2 = object(declaration, path).properties;
  if (!properties2)
    return;
  for (const [key2, schema3] of Object.entries(object(properties2, path))) {
    const rule = object(schema3, path), value = attrs[key2], fieldPath = path + "/" + key2;
    if (prior && (value === prior[key2] || equal3(value, prior[key2])))
      continue;
    if (value == null) {
      requireValue(!rule.requiredForBuild, "DashboardControlPropertyRequired", fieldPath);
      continue;
    }
    if (rule.allowDevice && Array.isArray(value))
      continue;
    if (fieldPath.endsWith("/attrs/layout/cwn") && typeof value === "number")
      continue;
    if (rule.properties && typeof value === "object" && !Array.isArray(value)) {
      validateControlProperties(value, rule, fieldPath, prior?.[key2]);
    } else if (rule.valueType && ["number", "string", "boolean", "object", "array", "enum"].includes(String(rule.valueType))) {
      const accepted = Array.isArray(rule.acceptedValueTypes) ? rule.acceptedValueTypes : [];
      const actual = Array.isArray(value) ? "array" : typeof value;
      requireValue(actual === rule.valueType || accepted.includes(actual) || rule.valueType === "enum" && !!rule.enum && Object.hasOwn(object(rule.enum, fieldPath), String(value)), "DashboardControlPropertyInvalid", fieldPath);
    }
  }
}
function binding2(target6, source2, includeAnalytics = false, includeDataList = false, documentLibrary = false) {
  if (source2 !== null)
    object(source2, "source");
  exact(target6, ["applicationId", "listSetId", "pageId"], [], "target");
  Object.values(target6).forEach(function(v) {
    return int64(v);
  });
  requireValue(target6.applicationId === target6.listSetId && target6.pageId !== source2?.listId && target6.pageId !== target6.applicationId, "DashboardTargetInvalid", "target");
  if (source2 !== null) {
    requireValue(source2.listType === (documentLibrary ? 16 : 1), "DashboardSourceInvalid", "source/listType");
    const scope = { applicationId: target6.applicationId, listSetId: target6.listSetId };
    if (includeDataList || source2.proof === "McpListMetadata")
      validateDashboardTableSource(source2, scope);
    else if (includeAnalytics)
      validateDashboardChartSource(source2, scope);
    else
      validateDataReportSource(source2, scope);
  }
}
function field(source2, value, key2 = "FieldName") {
  requireValue(source2 !== null, "DashboardSourceRequired", "source");
  const found = source2.fields.find(function(candidate2) {
    return candidate2[key2] === value;
  });
  requireValue(found, "DashboardFieldInvalid", key2 === "FieldName" ? "fieldName" : "fieldId");
  return found;
}
function collectionFieldControl(id10, selected) {
  return { id: id10, type: "dynamic-field", label: selected.DisplayName, attrs: { source: "3", "obj-f": selected.FieldName } };
}
function navigationKey(type2) {
  return type2 === "data-list" ? "table" : type2 === "collection" ? "data" : void 0;
}
function validateNavigation(link, op, path) {
  requireValue(link === "default" || link === "none", "DashboardNavigationInvalid", path + "/link");
  requireValue(op === void 0 || op === "modal" || op === "slide" || op === "new" || op === "target", "DashboardNavigationInvalid", path + "/op");
}
function refs(value, path = "") {
  if (!value || typeof value !== "object")
    return;
  for (const [key2, v] of Object.entries(value)) {
    requireValue(![
      "binding",
      "fieldID",
      "pagetype",
      "childshapes",
      "save_var",
      "workflowId",
      "exprType",
      "control_display",
      "control_event_rule",
      "link",
      "more-link",
      "queryParams",
      "passvalues",
      "actionId",
      "layoutId"
    ].includes(key2), "DashboardUnmigratedReference", path + "/" + key2);
    refs(v, path + "/" + key2);
  }
}
function createDashboardSetVariableAction(id10, variableId, value) {
  validateControlIds({ children: [{ id: id10, type: "action", attrs: {} }] });
  requireValue(/^[A-Za-z_][A-Za-z0-9_]*$/.test(variableId), "DashboardVariableInvalid", "variableId");
  requireValue(typeof value === "string", "DashboardVariableValueInvalid", "value");
  return deepFreeze({ id: id10, name: "Set temporary variable", steps: [{ type: "setvar", attrs: {
    setvar_var: { exprType: "variable", valueType: "text", id: variableId, type: "expr", name: variableId },
    setvar_val: [{ type: "str", value }]
  } }] });
}
function localVariableId(raw3, type2, page2, path) {
  const v = exact(raw3, ["exprType", "valueType", "id", "type", "name"], [], path);
  requireValue(v.type === "expr" && v.exprType === "variable" && v.valueType === type2 && typeof v.name === "string" && v.id === "__temp_" + v.name && page2.tempVars.some(function(item3) {
    return item3?.id === v.name;
  }), "DashboardActionTargetInvalid", path);
  return v.name;
}
function validateConnections(value, path) {
  for (const [slot, raw3] of Object.entries(object(value, path))) {
    requireValue(slot.trim(), "DashboardConnectionSlotInvalid", path);
    const connection = exact(raw3, ["connectionid"], ["userconnectionid"], path);
    int64(connection.connectionid, path + "/connectionid");
    if (connection.userconnectionid !== void 0 && connection.userconnectionid !== "0")
      int64(connection.userconnectionid, path + "/userconnectionid");
  }
}
function validateStep(step, page2, path, resources3, local, available) {
  exact(step, ["type"], ["attrs", "name", "condition", "continue"], path);
  requireValue(dashboardStepTypes.some(function(t) {
    return t === step.type;
  }) || local && dashboardCollectionStepTypes.some(function(t) {
    return t === step.type;
  }), "DashboardActionInvalid", path + "/type");
  const attrs = object(step.attrs === void 0 && ["closeW", "edititem", "viewitem"].includes(step.type) ? {} : step.attrs, path + "/attrs");
  if (resources3) {
    const schema3 = resource(resources3, "schemas/action/step/" + step.type + "/schema.json");
    const projected = step.type === "closeW" && !Object.keys(attrs).length ? Object.fromEntries(Object.entries(step).filter(function([key2]) {
      return key2 !== "attrs";
    })) : step;
    metadataProjection(projected, { properties: schema3.configurations }, path, resources3);
  } else
    requireValue(step.type === "setvar", "DashboardResourceUnavailable", path);
  const target6 = function(raw3) {
    const v = exact(raw3, ["exprType", "valueType", "id", "type", "name"], [], path + "/variable");
    requireValue(v.exprType === "variable" && v.type === "expr" && typeof v.name === "string" && typeof v.valueType === "string" && (Array.isArray(page2.tempVars) && page2.tempVars.some(function(item3) {
      return item3?.id === v.id || item3?.id === v.name && v.id === "__temp_" + v.name;
    }) || Array.isArray(page2.filterVars) && page2.filterVars.some(function(item3) {
      return item3?.id === v.name && v.id === "__filter_" + v.name;
    })), "DashboardActionTargetInvalid", path + "/variable");
  };
  if (step.type === "setvar") {
    if (attrs.setvar_multi === true) {
      exact(attrs, ["setvar_multi", "setvar_array"], [], path + "/attrs");
      requireValue(Array.isArray(attrs.setvar_array) && attrs.setvar_array.length, "DashboardActionInvalid", path);
      for (const assignment of attrs.setvar_array)
        target6(object(assignment, path).var);
    } else {
      exact(attrs, ["setvar_var", "setvar_val"], ["setvar_multi"], path + "/attrs");
      target6(attrs.setvar_var);
      requireValue(Array.isArray(attrs.setvar_val) && attrs.setvar_val.length, "DashboardExpressionUnmigrated", path);
      for (const token of attrs.setvar_val) {
        const part2 = object(token, path);
        if (part2.type === "expr" && part2.exprType === "variable")
          requireValue(Array.isArray(page2.tempVars) && page2.tempVars.some(function(v) {
            return v?.id === part2.id || "__temp_" + v?.id === part2.id;
          }) || Array.isArray(page2.filterVars) && page2.filterVars.some(function(v) {
            return "__filter_" + v?.id === part2.id;
          }), "DashboardActionTargetInvalid", path);
        else
          requireValue(typeof part2.type === "string" && (part2.type !== "str" || typeof part2.value === "string"), "DashboardExpressionUnmigrated", path);
      }
    }
  } else if (step.type === "http") {
    requireValue(Array.isArray(attrs.http_addr) && attrs.http_addr.length && attrs.http_method, "DashboardHttpRequestInvalid", path);
    requireValue(attrs.requesttype === "connection" || attrs.requesttype === "url", "DashboardHttpRequestInvalid", path + "/attrs/requesttype");
    if (attrs.http_auth != null) {
      const auth = object(attrs.http_auth, path + "/attrs/http_auth");
      requireValue((auth.type === void 0 || auth.type === "" || auth.type === "yeeoffice") && (auth.attrs === void 0 || !Object.keys(object(auth.attrs, path)).length), "ConnectionRequiresPrivateConfigurationHost", path + "/attrs/http_auth");
    }
    if (attrs.requesttype === "connection") {
      int64(attrs.connectionid, path + "/attrs/connectionid");
      requireValue(attrs.credentialstype === "1" || attrs.credentialstype === "2", "DashboardCredentialModeInvalid", path);
      if (attrs.credentialstype === "2")
        requireValue(attrs.userconnectionid == null || attrs.userconnectionid === "0", "DashboardCredentialModeInvalid", path + "/attrs/userconnectionid");
    }
    for (const k of ["http_rs", "http_status"])
      if (attrs[k] !== void 0)
        target6(attrs[k]);
  } else if (step.type === "script") {
    text(attrs["codein-script"], path + "/attrs/codein-script");
    if (attrs["codein-connection"] !== void 0)
      validateConnections(attrs["codein-connection"], path);
  } else if (step.type === "otheraction") {
    requireValue(typeof attrs.control_action === "string" && available.has(attrs.control_action), "DashboardActionReferenceInvalid", path);
  } else if (step.type === "deleteitem") {
    requireValue(typeof attrs.showdlg === "boolean", "DashboardActionInvalid", path + "/attrs/showdlg");
  } else if (step.type === "triggerlistwf") {
    text(attrs.workflow, path + "/attrs/workflow");
  } else if (step.type === "updatefields") {
    requireValue(Array.isArray(attrs.set_fields) && attrs.set_fields.length, "DashboardActionInvalid", path + "/attrs/set_fields");
  } else if (!["closeW", "edititem", "viewitem"].includes(step.type))
    requireValue(Object.keys(attrs).length, "DashboardActionInvalid", path);
}
function validateDashboardActions(page2, resources3, prior) {
  object(page2, "page");
  for (const key2 of ["tempVars", "filterVars"]) {
    const vars = page2[key2];
    if (prior && equal3(vars, prior[key2]))
      continue;
    requireValue(Array.isArray(vars), "DashboardVariablesUnmigrated", key2);
    const seen = /* @__PURE__ */ new Set();
    for (const [index2, v] of vars.entries()) {
      const path = key2 + "/" + index2;
      if (!prior || !equal3(v, prior[key2]?.[index2])) {
        exact(v, ["id"], ["idx"], path);
        requireValue(typeof v.id === "string" && /^[A-Za-z_][A-Za-z0-9_]*$/.test(v.id) && !seen.has(v.id), "DashboardVariableInvalid", path);
        if (v.idx !== void 0)
          text(v.idx, path + "/idx");
      }
      if (v?.id)
        seen.add(v.id);
    }
  }
  const controls3 = new Set(controlTreeEntries(page2).map(function(e) {
    return e.control.id;
  }));
  const previous = new Map(prior ? controlTreeEntries(prior).map(function(e) {
    return [e.control.id, e.control];
  }) : []);
  function validateList(raw3, before, prefix4, local, inherited) {
    if (!Array.isArray(raw3)) {
      requireValue(local && raw3 == null || equal3(raw3, before), "DashboardActionInvalid", prefix4);
      return inherited;
    }
    const actions2 = raw3;
    const available = /* @__PURE__ */ new Set([...inherited, ...actions2.map(function(a) {
      return a?.id;
    }).filter(Boolean)]);
    const seen = /* @__PURE__ */ new Set();
    for (const [index2, a] of actions2.entries()) {
      const path = prefix4 + "/" + index2;
      if (Array.isArray(before) && equal3(a, before[index2])) {
        if (a?.id)
          seen.add(a.id);
        continue;
      }
      exact(a, ["id", "name", "steps"], local ? ["type"] : [], path);
      requireValue(!local || a.type === "coll", "DashboardActionCategoryInvalid", path + "/type");
      validateControlIds({ children: [{ id: a.id, type: "action" }] });
      requireValue(!controls3.has(a.id) && !inherited.has(a.id) && !seen.has(a.id), "DashboardSaveActionIdCollision", path + "/id");
      requireValue(Array.isArray(a.steps) && a.steps.length, "DashboardActionInvalid", path);
      seen.add(a.id);
      text(a.name, path + "/name");
      a.steps.forEach(function(step, i) {
        return validateStep(step, page2, path + "/steps/" + i, resources3, local, available);
      });
    }
    return available;
  }
  const ids = validateList(page2.actions, prior?.actions, "actions", false, /* @__PURE__ */ new Set());
  if (page2.formAction && !equal3(page2.formAction, prior?.formAction)) {
    exact(page2.formAction, [], ["onLoad"], "formAction");
    requireValue(page2.formAction.onLoad === void 0 || ids.has(page2.formAction.onLoad), "DashboardActionReferenceInvalid", "formAction/onLoad");
  }
  function bindings(children3, inherited, prefix4) {
    for (const [index2, c] of children3.entries()) {
      const path = prefix4 + "/" + index2, attrs = object(c.attrs, path + "/attrs"), old = previous.get(c.id);
      const owns = c.type === "collection" || c.type === "kanban";
      const available = owns ? validateList(attrs.actions, old?.attrs?.actions, path + "/attrs/actions", true, ids) : inherited;
      if (!old || old.attrs?.control_action !== attrs.control_action || old.attrs?.["action-type"] !== attrs["action-type"]) {
        const mode = attrs["action-type"];
        if (mode != null || attrs.control_action != null) {
          requireValue(["container", "action_button"].includes(c.type), "DashboardActionReferenceInvalid", path);
          if (mode === "1" || mode == null)
            requireValue(typeof attrs.control_action === "string" && available.has(attrs.control_action), "DashboardActionReferenceInvalid", path + "/attrs/control_action");
          else
            requireValue(["2", "3", "4", "5", "6", "8"].includes(String(mode)) && attrs.control_action == null, "DashboardActionReferenceInvalid", path + "/attrs/action-type");
        }
      }
      if (c.type === "timer" && attrs.gen && !equal3(attrs.gen, old?.attrs?.gen)) {
        const gen = object(attrs.gen, path + "/attrs/gen");
        if (gen.afterexp === "4")
          requireValue(available.has(String(gen.control_action)), "DashboardActionReferenceInvalid", path);
      }
      bindings(c.children ?? [], available, path + "/children");
    }
  }
  bindings(page2.children, ids, "/LayoutView/children");
}
function filter(value, source2, resources3, path, ignored) {
  requireValue(source2 !== null, "DashboardSourceRequired", "source");
  requireValue(Array.isArray(value), "DashboardFilterInvalid", path);
  const projection = structuredClone(value);
  const visit = function(nodes2, prefix4) {
    return nodes2.forEach(function(raw3, i) {
      const n = object(raw3, prefix4), p = prefix4 + "/" + i;
      for (const k of ["showCus", ...Array.isArray(n.conditions) && n.conditions.length ? ["left", "op"] : []])
        if (n[k] === null) {
          delete n[k];
          ignored.push(p + "/" + k);
        }
      if (Array.isArray(n.conditions) && n.conditions.length)
        visit(n.conditions, p + "/conditions");
    });
  };
  visit(projection, path);
  compileViewFilterSchema(json2(resource(resources3, "schemas/data-filter/schema.json"))).validate(json2(projection));
  validateFilterDomain(value, source2.fields.map(function(f) {
    return { fieldName: f.FieldName, type: f.Type, rules: JSON.parse(f.Rules) };
  }), void 0, true);
}
function validateDimensionChart(type2, ex, a, settings3, source2, resources3, path) {
  const rows5 = settings3.rows === void 0 ? [] : settings3.rows;
  const columns = settings3.columns === void 0 ? [] : settings3.columns;
  const values3 = settings3.values;
  const sort = settings3.sort;
  const pie = type2 === "pie-chart" || type2 === "funnel-chart";
  const pivot = type2 === "pivot-table", heat = type2 === "colorblock-chart";
  const schema3 = resource(resources3, "schemas/control/" + type2 + "/schema.json");
  metadataProjection({ exts: { category: ex.category, key: ex.key, i: ex.i, attr: {
    AppID: a.AppID,
    ListID: a.ListID,
    ListSetID: a.ListSetID,
    ...!pivot && { chartType: a.chartType },
    settings: { rows: rows5, values: values3, ...(pivot || heat) && { columns }, ...sort === void 0 ? {} : { sort } }
  } } }, { properties: schema3.configurations }, path, resources3);
  requireValue(Array.isArray(rows5) && Array.isArray(values3) && Array.isArray(columns) && (pivot ? rows5.length && values3.length : heat ? columns.length === 1 && rows5.length === 1 && values3.length === 1 : columns.length === 0 && (pie ? rows5.length >= 1 && rows5.length <= 2 && values3.length === 1 : (rows5.length > 0 || type2 === "bar-chart" && values3.length === 2) && (rows5.length !== 2 || values3.length === 1))), "DashboardBarChartSettingsInvalid", path + "/exts/attr/settings");
  requireValue(typeof sort !== "string" || sort.startsWith("valueField") || rows5.length >= (sort.startsWith("subCategoryField") ? 2 : 1), "DashboardBarChartSortInvalid", path + "/exts/attr/settings/sort");
  const ids = /* @__PURE__ */ new Set();
  return [["rows", rows5], ["columns", columns], ["values", values3]].flatMap(function([kind3, entries2]) {
    return entries2.flatMap(function(entry, index2) {
      if (type2 === "funnel-chart" && kind3 === "rows" && index2 === 1 && entry === null)
        return [];
      const entryPath = path + "/exts/attr/settings/" + kind3 + "/" + index2;
      const item3 = object(entry, entryPath), f = field(source2, item3.fieldName);
      requireValue(!ids.has(item3.id), "DashboardBarChartFieldDuplicate", entryPath + "/id");
      ids.add(item3.id);
      if (kind3 !== "values") {
        requireValue(item3.id === (pivot && item3.func ? f.FieldName + "_" + item3.func : f.FieldName) && (!item3.func || f.FieldType === "Datetime"), "DashboardBarChartDimensionInvalid", entryPath);
      } else {
        requireValue(item3.id === f.FieldName + "_" + item3.func && (String(item3.func).startsWith("COUNT") || f.FieldType === "Decimal" || f.FieldType === "Bigint"), "DashboardAggregationInvalid", entryPath);
      }
      return { field: f, path: entryPath + "/fieldName" };
    });
  });
}
function validateDashboardPage(definition, target6, source2, resources3, baseline, additionalSources = []) {
  assertJson(definition);
  object(definition, "definition");
  validateDashboardResources(resources3);
  text(definition.Title, "Title");
  const page2 = object(definition.LayoutView, "LayoutView");
  requireValue(page2.ver === 2, "DashboardPageInvalid", "/LayoutView/ver");
  requireValue(typeof page2.title === "string", "DashboardPageInvalid", "/LayoutView/title");
  requireValue(Array.isArray(page2.children), "DashboardPageInvalid", "/LayoutView/children");
  requireValue(Array.isArray(page2.exts), "DashboardPageInvalid", "/LayoutView/exts");
  const analytics2 = dashboardAnalyticsEntries(page2);
  const hasDimensionChart = analytics2.some(function({ control }) {
    return dimensionCharts.includes(String(control.type));
  });
  const documents = new Set(controlTreeEntries(page2).filter(function(e) {
    return e.control.type === "document-library";
  }).map(function(e) {
    return e.control.attrs?.data;
  }).map(function(d) {
    return d?.list?.ListID;
  }));
  binding2(target6, source2, hasDimensionChart || analytics2.some(function({ control }) {
    return control.type === "summary";
  }), hasDashboardDataList(page2), !!source2 && documents.has(source2.listId));
  const sources2 = new Map(source2 === null ? [] : [[source2.listId, source2]]);
  for (const additional of additionalSources) {
    object(additional, "additionalSources");
    binding2(target6, additional, true, hasDashboardDataList(page2), documents.has(additional.listId));
    requireValue(additional.proof === "McpListMetadata" && source2 !== null && additional.appId === source2.appId && !sources2.has(additional.listId), "DashboardSourceInvalid", "additionalSources");
    sources2.set(additional.listId, additional);
  }
  const sourceFor = function(listId, path, error2 = "DashboardSourceInvalid") {
    const selected = typeof listId === "string" ? sources2.get(listId) : void 0;
    requireValue(selected, sources2.size ? error2 : "DashboardSourceRequired", path);
    return selected;
  };
  requireValue(definition.Type === 103 && definition.ListID === target6.listSetId && definition.LayoutID === target6.pageId && typeof definition.IsDefault === "boolean" && typeof definition.IsItemPerm === "boolean" && Array.isArray(definition.LayoutInResources), "DashboardRootInvalid", "definition");
  const retainedAnalytics = baseline && equal3(analytics2.map(function(e) {
    return e.control;
  }), dashboardAnalyticsEntries(baseline.LayoutView).map(function(e) {
    return e.control;
  }));
  if (page2.exts.length && !(retainedAnalytics && equal3(page2.exts, baseline.LayoutView.exts))) {
    const extensions2 = new Map(analytics2.map(function({ control }) {
      return [control.id, control.exts];
    }));
    for (const [index2, raw3] of page2.exts.entries()) {
      const { i } = object(raw3, "/LayoutView/exts/" + index2);
      requireValue(equal3(raw3, extensions2.get(i)), "DashboardAnalyticsRegistryInvalid", "/LayoutView/exts/" + index2);
      extensions2.delete(i);
    }
  }
  if ((analytics2.length || baseline) && page2.ReportIds !== void 0 && !(retainedAnalytics && equal3(page2.ReportIds, baseline.LayoutView.ReportIds))) {
    requireValue(equal3(page2.ReportIds, analytics2.map(function({ control }) {
      return control.id;
    })), "DashboardAnalyticsRegistryInvalid", "/LayoutView/ReportIds");
  }
  const structuralPage = baseline ? { ...page2, tempVars: [], filterVars: [], actions: [], formAction: {} } : page2;
  const structural = validateCompleteDashboardForm(structuralPage, resources3);
  requireValue(structural.valid, structural.code ?? "DashboardPageInvalid", structural.message ?? "/LayoutView");
  object(page2.attrs, "page/attrs");
  validateControlIds(page2);
  validateDashboardActions(page2, resources3, baseline?.LayoutView);
  metadataProjection({
    title: page2.title,
    ver: page2.ver,
    ...!baseline && { tempVars: page2.tempVars.map(function({ id: id10 }) {
      return { id: id10 };
    }), filterVars: page2.filterVars.map(function({ id: id10 }) {
      return { id: id10 };
    }) },
    ...page2.formAction && !equal3(page2.formAction, baseline?.LayoutView.formAction) ? { formAction: page2.formAction } : {}
  }, resource(resources3, "schemas/dashboard/form/schema.json"), "/LayoutView", resources3);
  const ignored = [], matrix2 = [];
  const knownRoot = ["ListID", "LayoutID", "Type", "Title", "LayoutView", "Ext2", "IsDefault", "IsItemPerm", "LayoutInResources"];
  for (const key2 of Object.keys(definition).filter(function(k) {
    return !knownRoot.includes(k);
  })) {
    requireValue(baseline && equal3(definition[key2], baseline[key2]), "DashboardUnknownChange", "/" + key2);
    ignored.push("/" + key2);
  }
  if (baseline) {
    requireValue(hasDashboardSourceExtension(baseline.Ext2), "DashboardSourceExtensionRequired", "baseline/Ext2");
    requireValue(equal3(definition.Ext2, baseline.Ext2), "DashboardExtensionInvalid", "Ext2");
  } else {
    requireValue(equal3(definition.Ext2, { src: true }), "DashboardExtensionInvalid", "Ext2");
  }
  if (!baseline)
    requireValue(!definition.IsDefault && !definition.IsItemPerm && definition.LayoutInResources.length === 0, "DashboardCreateScopeInvalid", "defaults/resources");
  const knownPage = ["title", "ver", "attrs", "children", "tempVars", "filterVars", "exts", "actions", "formAction"];
  if (analytics2.length || baseline)
    knownPage.push("ReportIds");
  for (const key2 of Object.keys(page2).filter(function(k) {
    return !knownPage.includes(k);
  })) {
    requireValue(baseline && equal3(page2[key2], baseline.LayoutView[key2]), "DashboardUnknownChange", "/LayoutView/" + key2);
    ignored.push("/LayoutView/" + key2);
  }
  const supported = ["container", "flex_grid", "heading", "icon", "collection", "data-list", "list-columns", "list-column", "dynamic-field", "codein"];
  const saved = new Map(baseline ? controlTreeEntries(baseline.LayoutView).map(function(e) {
    return [e.control.id, e.control];
  }) : []);
  const walk3 = function(children3, prefix4, collectionSource) {
    return children3.forEach(function(c, i) {
      const collection = collectionSource !== void 0;
      const path = prefix4 + "/" + i;
      const prior = saved.get(c.id);
      const declared = dashboardControlTypes.includes(c.type);
      if (prior && !declared && !supported.includes(c.type) && equal3(c, prior)) {
        ignored.push(path);
        return;
      }
      object(c.attrs, path + "/attrs");
      const isAnalytics = dashboardAnalyticsTypes.includes(c.type);
      requireValue(declared || supported.includes(c.type) || layoutParents.includes(c.type), "DashboardControlUnmigrated", path + "/type");
      if (declared && !supported.includes(c.type) && !isAnalytics && !equal3(c, prior)) {
        const schema3 = resource(resources3, "schemas/control/" + c.type + "/schema.json");
        requireValue(Array.isArray(schema3.control_types) && schema3.control_types.includes(c.type), "DashboardControlUnmigrated", path);
        const configs = object(schema3.configurations, path + "/configurations");
        validateControlProperties(c.attrs, configs.attrs, path + "/attrs", prior?.attrs);
        if (c.binding !== void 0 && c.binding !== prior?.binding) {
          requireValue(configs.binding && typeof c.binding === "string", "DashboardFormRootMixed", path + "/binding");
          const filterBinding2 = c.binding.startsWith("__filter_");
          const variables6 = filterBinding2 ? page2.filterVars : page2.tempVars;
          const name = c.binding.replace(/^__(?:temp|filter)_/, "");
          requireValue(Array.isArray(variables6) && variables6.some(function(v) {
            return v?.id === name;
          }), "DashboardVariableInvalid", path + "/binding");
        }
      }
      const attrs = { ...c.attrs };
      delete attrs.control_action;
      delete attrs["action-type"];
      if (baseline && c.type === "summary" && attrs.save_var !== void 0) {
        if (!equal3(attrs.save_var, prior?.attrs?.save_var))
          localVariableId(attrs.save_var, "number", page2, path + "/attrs/save_var");
        delete attrs.save_var;
      }
      if (baseline && c.type === "heading" && attrs.headc) {
        const head = object(attrs.headc, "headc"), title = object(head.title, "headc/title");
        if (Array.isArray(title.variable)) {
          const variable5 = title.variable.filter(function(token) {
            if (token?.exprType !== "variable")
              return true;
            if (!equal3(attrs.headc, prior?.attrs?.headc))
              localVariableId(token, "text", page2, path + "/attrs/headc/title/variable");
            return false;
          });
          attrs.headc = { ...head, title: { ...title, variable: variable5 } };
        }
      }
      const key2 = navigationKey(c.type);
      if (key2 && attrs[key2] !== void 0) {
        const location = path + "/attrs/" + key2;
        const { link, ...rest } = object(attrs[key2], location);
        if (link !== void 0 || rest.op !== void 0)
          validateNavigation(link === void 0 ? "default" : link, rest.op, location);
        attrs[key2] = rest;
      }
      if (c.type === "codein") {
        for (const key3 of ["codein-connection", "codein-script-param"]) {
          const value = attrs[key3];
          if (value !== void 0 && !equal3(value, prior?.type === "codein" ? prior.attrs?.[key3] : void 0)) {
            if (key3 === "codein-connection")
              validateConnections(value, path + "/attrs/" + key3);
            else
              object(value, path + "/attrs/" + key3);
          }
          delete attrs[key3];
        }
      }
      if (prior?.type === c.type) {
        for (const name of Object.keys(attrs))
          if (equal3(attrs[name], prior.attrs?.[name]))
            delete attrs[name];
      }
      if (c.type === "collection" || c.type === "kanban")
        delete attrs.actions;
      if (c.type === "container" && c.attrs["action-type"] !== void 0) {
        for (const key3 of ["link", "queryParams", "passvalues", "setVars", "data", "set_fields", "workflow"])
          delete attrs[key3];
      }
      if (supported.includes(c.type))
        refs(attrs, path + "/attrs");
      if (c.type === "action_button" && c.attrs["action-type"] === "3")
        requireValue(collection, "DashboardCollectionContextInvalid", path);
      requireValue((c.binding === void 0 || declared && !supported.includes(c.type) && !isAnalytics) && c.fieldID === void 0 && c.pagetype === void 0, "DashboardFormRootMixed", path);
      if (c.type === "data-list") {
        requireValue(!collection && !c.children?.length, "DashboardTableContextInvalid", path);
        const attrsPath = path + "/attrs", dataPath = attrsPath + "/data";
        exact(c.attrs, ["data", "listarr"], ["common", "table", "list-display-preference"], attrsPath);
        if (c.attrs.common !== void 0)
          object(c.attrs.common, attrsPath + "/common");
        const data2 = exact(c.attrs.data, ["list"], ["filter"], dataPath);
        const list5 = exact(data2.list, ["AppID", "ListID", "ListSetID"], ["Type", "Title"], dataPath + "/list");
        const schema3 = resource(resources3, DASHBOARD_DATA_LIST_SCHEMA);
        const { AppID, ListID, ListSetID, Type, Title } = list5;
        const source3 = sourceFor(ListID, dataPath + "/list");
        const { listarr, table: table2, "list-display-preference": displayPreference } = c.attrs;
        metadataProjection({ attrs: {
          data: { list: { AppID, ListID, ListSetID } },
          listarr,
          ...table2 === void 0 ? {} : { table: table2 },
          ...displayPreference === void 0 ? {} : { "list-display-preference": displayPreference }
        } }, { properties: schema3.configurations }, path, resources3);
        requireValue(source3.listType === 1 && AppID === source3.appId && ListID === source3.listId && ListSetID === source3.listSetId && (Type === void 0 || Type === source3.listType) && (Title === void 0 || typeof Title === "string"), "DashboardSourceInvalid", dataPath + "/list");
        if (data2.filter !== void 0)
          filter(data2.filter, source3, resources3, dataPath + "/filter", ignored);
        requireValue(Array.isArray(listarr), "DashboardTableColumnsInvalid", attrsPath + "/listarr");
        const seen = /* @__PURE__ */ new Set();
        for (const [index2, column] of listarr.entries()) {
          const columnPath = attrsPath + "/listarr/" + index2 + "/Field";
          const { Field } = object(column, columnPath);
          const selected = source3.fields.find(function(f) {
            return f.FieldName === Field;
          });
          requireValue(selected && !seen.has(selected.FieldName), "DashboardTableColumnInvalid", columnPath);
          seen.add(selected.FieldName);
          matrix2.push({
            controlId: c.id,
            consumer: "TableColumn",
            sourceListId: source3.listId,
            fieldId: selected.FieldID,
            fieldName: selected.FieldName,
            path: columnPath
          });
        }
        return;
      }
      if ((c.type === "collection" || c.type === "kanban") && Array.isArray(c.attrs.actions)) {
        const owner = object(object(c.attrs.data, path).list, path);
        const selected = sourceFor(owner.ListID, path);
        const before = prior?.attrs?.actions;
        for (const [i2, action2] of c.attrs.actions.entries()) {
          if (Array.isArray(before) && equal3(action2, before[i2]))
            continue;
          for (const step of action2.steps) {
            if (step.type === "updatefields" && Array.isArray(step.attrs.set_fields))
              for (const change of step.attrs.set_fields)
                field(selected, object(change, path).Columns);
          }
        }
      }
      if (recordDisplays.includes(c.type)) {
        const data2 = object(c.attrs.data, path + "/attrs/data"), list5 = object(data2.list, path + "/attrs/data/list");
        const source3 = sourceFor(list5.ListID, path);
        requireValue(list5.AppID === source3.appId && list5.ListSetID === source3.listSetId && source3.listType === (c.type === "document-library" ? 16 : 1) && (list5.Type === void 0 || list5.Type === source3.listType), "DashboardSourceInvalid", path);
        if (data2.filter != null)
          filter(data2.filter, source3, resources3, path + "/attrs/data/filter", ignored);
        walk3(c.children ?? [], path + "/children", source3);
        return;
      }
      if (c.type === "collection") {
        requireValue(!collection, "DashboardNestedCollectionUnmigrated", path);
        const data2 = object(c.attrs.data, path + "/data"), l = object(data2.list, path + "/list");
        const source3 = sourceFor(l.ListID, path + "/data/list");
        metadataProjection({ attrs: { data: { list: { AppID: l.AppID, ListID: l.ListID, ListSetID: l.ListSetID } } } }, { properties: resource(resources3, "schemas/control/collection/schema.json").configurations }, path, resources3);
        requireValue(source3.listType === 1 && l.AppID === source3.appId && l.ListID === source3.listId && l.ListSetID === source3.listSetId && (l.Type === void 0 || l.Type === 1), "DashboardSourceInvalid", path + "/data/list");
        for (const k of ["sortingfilter", "refresh", "autoRefresh"])
          requireValue(data2[k] === void 0, "DashboardQueryUnmigrated", path + "/data/" + k);
        requireValue(data2.fulltext === void 0 || Array.isArray(data2.fulltext) && data2.fulltext.length === 0, "DashboardQueryUnmigrated", path + "/data/fulltext");
        if (data2.sort !== void 0) {
          requireValue(Array.isArray(data2.sort), "DashboardSortInvalid", path + "/data/sort");
          const seen = /* @__PURE__ */ new Set();
          for (const [index2, raw3] of data2.sort.entries()) {
            const entry = object(raw3, path + "/data/sort/" + index2), name = entry.SortName;
            requireValue(typeof name === "string" && name.trim().length > 0 && typeof entry.SortByDesc === "boolean" && !seen.has(name) && (name === "ListDataID" || source3.fields.some(function(f) {
              return f.FieldName === name;
            })), "DashboardSortInvalid", path + "/data/sort/" + index2);
            seen.add(name);
          }
        }
        filter(data2.filter ?? [], source3, resources3, path + "/attrs/data/filter", ignored);
        walk3(c.children ?? [], path + "/children", source3);
        return;
      }
      if (c.type === "dynamic-field") {
        metadataProjection({ attrs: { source: c.attrs.source, "obj-f": c.attrs["obj-f"] } }, { properties: resource(resources3, "schemas/control/dynamic-field/schema.json").configurations }, path, resources3);
        requireValue(collectionSource && c.attrs.source === "3", "DashboardCollectionContextInvalid", path);
        const f = field(collectionSource, c.attrs["obj-f"]);
        matrix2.push({ controlId: c.id, consumer: "CollectionField", sourceListId: collectionSource.listId, fieldId: f.FieldID, fieldName: f.FieldName, path: path + "/attrs/obj-f" });
      } else if (isAnalytics) {
        requireValue(!collection, "DashboardAnalyticsContextInvalid", path);
        const ex = object(c.exts, path + "/exts"), a = object(ex.attr, path + "/exts/attr"), settings3 = object(a.settings, path + "/settings");
        const source3 = sourceFor(a.ListID, path, "DashboardAnalyticsSourceInvalid");
        const isDimensionChart = dimensionCharts.includes(c.type);
        refs(ex, path + "/exts");
        requireValue(ex.category === "___Pivot___" && (ex.key === c.type || c.type === "pivot-table" && ex.key === "PivotTable") && ex.i === c.id && a.AppID === String(source3.appId) && a.ListID === source3.listId && a.ListSetID === source3.listSetId && source3.listType === 1 && (settings3.preConditions === null || isDimensionChart && settings3.preConditions === void 0), "DashboardAnalyticsSourceInvalid", path);
        if (isDimensionChart) {
          requireValue((c.children?.length ?? 0) === 0, "DashboardAnalyticsContextInvalid", path + "/children");
          const selections = validateDimensionChart(c.type, ex, a, settings3, source3, resources3, path);
          filter(settings3.Conditions === void 0 ? [] : settings3.Conditions, source3, resources3, path + "/exts/attr/settings/Conditions", ignored);
          for (const selection of selections)
            matrix2.push({
              controlId: c.id,
              consumer: "Analytics",
              sourceListId: source3.listId,
              fieldId: selection.field.FieldID,
              fieldName: selection.field.FieldName,
              path: selection.path
            });
          return;
        }
        metadataProjection({ exts: { category: ex.category, key: ex.key, i: ex.i, attr: {
          AppID: a.AppID,
          ListID: a.ListID,
          ListSetID: a.ListSetID,
          settings: { values: settings3.values, preConditions: settings3.preConditions, Conditions: settings3.Conditions }
        } } }, { properties: resource(resources3, "schemas/control/" + c.type + "/schema.json").configurations }, path, resources3);
        requireValue(Array.isArray(settings3.values) && settings3.values.length === 1, "DashboardSummaryInvalid", path + "/values");
        const v = object(settings3.values[0], "values"), f = field(source3, v.fieldName);
        const supportsNumericAggregation = f.Type === "input_number" || c.type === "summary" && f.Type === "currency" && f.FieldType === "Decimal";
        requireValue(["COUNT", "COUNT_DISTINCT", "SUM", "AVG", "MAX", "MIN"].includes(String(v.func)) && (String(v.func).startsWith("COUNT") || supportsNumericAggregation) && v.id === f.FieldName + (c.type === "summary" ? "" : "_" + v.func), "DashboardAggregationInvalid", path);
        filter(settings3.Conditions, source3, resources3, path + "/exts/attr/settings/Conditions", ignored);
        if (c.type === "dashboard-chart") {
          const range = object(a.scaleRange, "scaleRange");
          requireValue(a.chartType === "9" && typeof range.start === "number" && typeof range.end === "number" && range.start < range.end, "DashboardAnalyticsInvalid", path);
        }
        matrix2.push({ controlId: c.id, consumer: c.type === "summary" ? "Summary" : "Analytics", sourceListId: source3.listId, fieldId: f.FieldID, fieldName: f.FieldName, path: path + "/exts/attr/settings/values/0/fieldName" });
      }
      if (c.type === "heading" && c.attrs.headc)
        metadataProjection({ attrs: { headc: { title: object(c.attrs.headc, "headc").title } } }, { properties: resource(resources3, "schemas/control/heading/schema.json").configurations }, path, resources3);
      if (c.type === "codein") {
        const script = c.attrs["codein-script"];
        if (prior?.type !== "codein" || prior.attrs?.["codein-script"] !== script) {
          requireValue(typeof script === "string" && script.trim().length > 0, "DashboardCustomCodeRequired", path + "/attrs/codein-script");
          const hook = unsupportedHook(script);
          if (hook)
            requireValue(false, "DashboardCustomCodeUnsupportedReactHook", "".concat(path, "/attrs/codein-script (controlId=").concat(c.id, ", React.").concat(hook, ")"));
          metadataProjection({ attrs: { "codein-script": script } }, { properties: resource(resources3, "schemas/control/codein/schema.json").configurations }, path, resources3);
        }
      }
      if (["list-columns", "list-column"].includes(c.type))
        requireValue(collection, "DashboardCollectionContextInvalid", path);
      walk3(c.children ?? [], path + "/children", collectionSource);
    });
  };
  walk3(page2.children, "/LayoutView/children");
  return { matrix: matrix2, projectionIgnored: ignored };
}
function prepareDashboardPage(input2) {
  assertJson(input2);
  exact(input2, ["target", "source", "title", "controlIds", "resources"], ["page", "additionalSources"], "input");
  requireValue(input2.additionalSources === void 0 || input2.page !== void 0 && Array.isArray(input2.additionalSources), "DashboardSourceInvalid", "additionalSources");
  if (input2.page === void 0)
    binding2(input2.target, input2.source);
  validateDashboardResources(input2.resources);
  requireValue(Array.isArray(input2.controlIds), "InvalidArray", "controlIds");
  const finish = function(page3, explicit = false) {
    const definition = {
      ListID: input2.target.listSetId,
      LayoutID: input2.target.pageId,
      Type: 103,
      Title: input2.title,
      LayoutView: page3,
      Ext2: { src: true },
      IsDefault: false,
      IsItemPerm: false,
      LayoutInResources: []
    };
    const checked = validateDashboardPage(definition, input2.target, input2.source, input2.resources, void 0, input2.additionalSources);
    return deepFreeze({
      kind: "DashboardPageCandidate",
      operation: "Create",
      target: structuredClone(input2.target),
      source: structuredClone(input2.source),
      ...explicit ? { createPage: structuredClone(page3) } : {},
      ...input2.additionalSources === void 0 ? {} : { additionalSources: structuredClone(input2.additionalSources) },
      definition,
      resources: structuredClone(input2.resources),
      ...checked,
      diff: [{ path: "/", after: json2(definition) }],
      payloadRemoved: []
    });
  };
  if (input2.page !== void 0) {
    requireValue(equal3(input2.controlIds, controlTreeEntries(input2.page).map(function(e) {
      return e.control.id;
    })), "DashboardControlIdentityInvalid", "controlIds");
    return finish(structuredClone(input2.page), true);
  }
  const source2 = input2.source;
  if (source2 === null) {
    let cursor = 0;
    const form3 = initializeCompleteDashboardForm(input2.title, null, input2.resources, function() {
      const id10 = input2.controlIds[cursor++];
      requireValue(id10, "DashboardControlIdentityInvalid", "controlIds");
      return id10;
    });
    requireValue(form3 && cursor === input2.controlIds.length, "DashboardTemplateInvalid", "placement/ids");
    return finish({ ...form3, actions: form3.actions ?? [] });
  }
  const numeric = source2.fields.find(function(f) {
    return f.Type === "input_number";
  });
  const section = structuredClone(resource(input2.resources, "samples/dashboard/layout/section-template-1-column.json"));
  const nodes2 = controlTreeEntries(section), content = nodes2.filter(function(e) {
    return e.control.nv_label === "section_content_area";
  });
  requireValue(content.length === 1 && input2.controlIds.length === nodes2.length + 1 + source2.fields.length + (numeric ? 2 : 0), "DashboardTemplateInvalid", "placement/ids");
  nodes2.forEach(function(e, i) {
    e.control.id = input2.controlIds[i];
  });
  let next = nodes2.length;
  const coll = structuredClone(resource(input2.resources, "samples/control/collection/default.json"));
  coll.id = input2.controlIds[next++];
  coll.label = "T24 technical field projection";
  delete coll.displayLabel;
  delete coll.attrs.common;
  delete coll.attrs.layout;
  delete coll.attrs.pagination;
  delete coll.attrs.actions;
  coll.attrs.data = { list: { AppID: source2.appId, ListID: source2.listId, ListSetID: source2.listSetId, Type: 1 }, filter: [] };
  coll.attrs["list-display-preference"] = "card";
  coll.children = source2.fields.map(function(selected) {
    return collectionFieldControl(input2.controlIds[next++], selected);
  });
  const analytics2 = (numeric ? ["summary", "dashboard-chart"] : []).map(function(type2) {
    const c = structuredClone(resource(input2.resources, "samples/control/" + type2 + "/default.json"));
    c.id = input2.controlIds[next++];
    c.label = "T24 technical amount SUM";
    const ex = object(c.exts, "exts"), a = object(ex.attr, "attr");
    ex.i = c.id;
    a.AppID = String(source2.appId);
    a.ListID = source2.listId;
    a.ListSetID = source2.listSetId;
    a.settings = { values: [{ fieldName: numeric.FieldName, id: numeric.FieldName + (type2 === "summary" ? "" : "_SUM"), func: "SUM" }], preConditions: null, Conditions: [] };
    if (type2 === "dashboard-chart")
      a.label = c.label;
    return c;
  });
  content[0].control.children = [coll, ...analytics2];
  const heading = nodes2.find(function(e) {
    return e.control.nv_label === "section_title_text";
  });
  requireValue(heading, "DashboardTemplateInvalid", "heading");
  object(object(object(heading.control.attrs, "attrs").headc, "headc").title, "title").value = text(input2.title, "title");
  const page2 = { children: [section], attrs: {}, title: input2.title, ver: 2, filterVars: [], tempVars: [], exts: [], actions: [] };
  return finish(page2);
}
function prepareDashboardPageUpdate(input2) {
  assertJson(input2);
  exact(input2, ["target", "source", "baseline", "edits", "resources"], ["additionalSources"], "input");
  validateDashboardResources(input2.resources);
  if (input2.source !== null)
    object(input2.source, "source");
  requireValue(Array.isArray(input2.edits), "InvalidArray", "edits");
  const b = input2.baseline;
  exact(b, ["definition", "sourceSchemaHash", "proof"], [], "baseline");
  requireValue(b.proof === "OfflineFixture" && b.sourceSchemaHash === (input2.source?.schemaHash ?? contentDigest(canonicalJson(null))) && input2.edits.length > 0, "DashboardBaselineInvalid", "baseline");
  requireValue(input2.additionalSources === void 0 || Array.isArray(input2.additionalSources), "DashboardSourceInvalid", "additionalSources");
  object(b.definition, "baseline/definition");
  object(b.definition.LayoutView, "baseline/LayoutView");
  validateControlIds(b.definition.LayoutView);
  const definition = structuredClone(b.definition), paths2 = /* @__PURE__ */ new Set();
  if (definition.LayoutView.title == null && typeof definition.Title === "string") {
    definition.LayoutView.title = definition.Title;
    paths2.add("/LayoutView/title");
  }
  if (definition.LayoutView.attrs == null) {
    definition.LayoutView.attrs = {};
    paths2.add("/LayoutView/attrs");
  }
  for (const key2 of ["actions", "tempVars", "filterVars", "exts"]) {
    if (definition.LayoutView[key2] == null) {
      definition.LayoutView[key2] = [];
      paths2.add("/LayoutView/" + key2);
    }
  }
  const controlIndex = function() {
    return new Map(controlTreeEntries(definition.LayoutView, "/LayoutView").map(function({ control, path }) {
      return [control.id, { control, path }];
    }));
  };
  let entries2 = controlIndex();
  const controlIds = new Set(entries2.keys());
  const entry = function(id10) {
    const found = entries2.get(id10);
    requireValue(found, "DashboardControlIdentityInvalid", "controlId");
    return found;
  };
  const selectedField = function(control, path, id10) {
    let listId;
    if (control.type === "summary" || control.type === "dashboard-chart")
      listId = object(object(control.exts, "exts").attr, "attr").ListID;
    else {
      const collection = control.type === "collection" ? control : [...entries2.values()].find(function(e) {
        return e.control.type === "collection" && path.startsWith(e.path + "/children/");
      })?.control;
      listId = object(object(collection?.attrs.data, "data").list, "list").ListID;
    }
    const source2 = [input2.source, ...input2.additionalSources ?? []].find(function(s) {
      return s?.listId === listId;
    });
    requireValue(source2, "DashboardSourceInvalid", path);
    return field(source2, id10, "FieldID");
  };
  for (const edit of input2.edits) {
    object(edit, "edit");
    let path;
    if (edit.kind === "Title") {
      exact(edit, ["kind", "value"], [], "edit");
      definition.Title = text(edit.value, "Title");
      path = "/Title";
    } else if (edit.kind === "PageHideHeaderAll") {
      exact(edit, ["kind", "value"], [], "edit");
      path = "/LayoutView/attrs/hideHeaderAll";
      requireValue(typeof edit.value === "boolean", "DashboardHideHeaderAllInvalid", path);
      definition.LayoutView.attrs.hideHeaderAll = edit.value;
    } else if (edit.kind === "PageBackgroundColor") {
      exact(edit, ["kind", "value"], [], "edit");
      path = "/LayoutView/attrs/background/classic/color";
      const color2 = text(edit.value, path);
      requireValue(/^#[0-9a-f]{6}$/i.test(color2), "DashboardBackgroundColorInvalid", path);
      const background = object(definition.LayoutView.attrs.background, "/LayoutView/attrs/background");
      requireValue(background.type === "classic", "DashboardBackgroundTypeUnsupported", "/LayoutView/attrs/background/type");
      object(background.classic, "/LayoutView/attrs/background/classic").color = color2;
    } else if (edit.kind === "ReorderControls") {
      exact(edit, ["kind", "controlIds"], ["parentId"], "edit");
      const parent = edit.parentId === void 0 ? void 0 : entry(edit.parentId);
      const destination = parent?.control ?? definition.LayoutView;
      const children3 = destination.children;
      path = (parent?.path ?? "/LayoutView") + "/children";
      requireValue(input2.edits.length === 1 && (!parent || layoutParents.includes(parent.control.type)) && children3 && Array.isArray(edit.controlIds) && edit.controlIds.length === children3.length && new Set(edit.controlIds).size === children3.length, "DashboardReorderInvalid", path);
      const siblings = new Map(children3.map(function(child2) {
        return [child2.id, child2];
      }));
      destination.children = edit.controlIds.map(function(id10) {
        const child2 = siblings.get(id10);
        requireValue(child2, "DashboardReorderInvalid", path);
        return child2;
      });
    } else if (edit.kind === "AppendControl") {
      exact(edit, ["kind", "control"], ["parentId"], "edit");
      const parent = edit.parentId === void 0 ? void 0 : entry(edit.parentId);
      requireValue(parent === void 0 || layoutParents.includes(parent.control.type), "DashboardEditTypeInvalid", "parentId");
      const destination = parent?.control ?? definition.LayoutView;
      const childrenPath = (parent?.path ?? "/LayoutView") + "/children";
      const children3 = destination.children;
      path = children3 === void 0 ? childrenPath : childrenPath + "/" + children3.length;
      (destination.children ??= []).push(structuredClone(edit.control));
      entries2 = controlIndex();
      if (paths2.has(childrenPath))
        continue;
    } else if (edit.kind === "DeclareVariables") {
      exact(edit, ["kind"], ["tempVars", "filterVars"], "edit");
      requireValue(edit.tempVars !== void 0 || edit.filterVars !== void 0, "DashboardVariableInvalid", "edit");
      for (const key2 of ["tempVars", "filterVars"]) {
        const vars = edit[key2];
        if (vars === void 0)
          continue;
        requireValue(Array.isArray(vars) && vars.length && Array.isArray(definition.LayoutView[key2]), "DashboardVariableInvalid", key2);
        definition.LayoutView[key2].push(...structuredClone(vars));
        paths2.add("/LayoutView/" + key2);
      }
      continue;
    } else if (edit.kind === "UpsertAction") {
      exact(edit, ["kind", "action"], ["ownerControlId"], "edit");
      const owner = edit.ownerControlId === void 0 ? void 0 : entry(edit.ownerControlId);
      requireValue(!owner || ["collection", "kanban"].includes(owner.control.type), "DashboardActionOwnerInvalid", "ownerControlId");
      const newList = owner && owner.control.attrs.actions == null;
      const actions2 = owner ? owner.control.attrs.actions ??= [] : definition.LayoutView.actions;
      const id10 = text(object(edit.action, "action").id, "action/id");
      requireValue(Array.isArray(actions2) && actions2.filter(function(a) {
        return a?.id === id10;
      }).length <= 1, "DashboardActionAmbiguous", "action/id");
      const index2 = actions2.findIndex(function(a) {
        return a?.id === id10;
      });
      const position = index2 < 0 ? actions2.length : index2;
      const listPath = owner ? owner.path + "/attrs/actions" : "/LayoutView/actions";
      path = listPath + "/" + position;
      actions2[position] = structuredClone(edit.action);
      if (newList)
        paths2.add(listPath);
    } else if (edit.kind === "PageLoadAction") {
      exact(edit, ["kind", "actionId"], [], "edit");
      (definition.LayoutView.formAction ??= {}).onLoad = text(edit.actionId, "actionId");
      path = "/LayoutView/formAction";
    } else if (edit.kind === "BindAction") {
      exact(edit, ["kind", "controlId", "actionId"], [], "edit");
      const target6 = entry(edit.controlId);
      const id10 = text(edit.actionId, "actionId");
      if (target6.control.type === "timer") {
        const gen = object(target6.control.attrs.gen ??= {}, "gen");
        Object.assign(gen, { afterexp: "4", control_action: id10 });
        path = target6.path + "/attrs/gen";
      } else {
        requireValue(["action_button", "container"].includes(target6.control.type), "DashboardActionOwnerInvalid", "controlId");
        Object.assign(target6.control.attrs, { "action-type": "1", control_action: id10 });
        paths2.add(target6.path + "/attrs/action-type");
        path = target6.path + "/attrs/control_action";
      }
    } else if (edit.kind === "ReplaceControl") {
      exact(edit, ["kind", "controlId", "control"], [], "edit");
      const { control, path: controlPath } = entry(edit.controlId);
      const replacement = object(edit.control, "edit/control");
      requireValue(control.type === replacement.type && replacement.id === edit.controlId && (dashboardControlTypes.includes(control.type) || layoutParents.includes(control.type)), "DashboardEditTypeInvalid", controlPath);
      object(replacement.attrs, "edit/control/attrs");
      requireValue(replacement.children === void 0 || equal3(replacement.children, control.children), "DashboardEditChildrenSeparately", controlPath);
      const patch = structuredClone(replacement);
      const merge5 = function(before, incoming) {
        return Object.fromEntries(Object.entries({ ...before, ...incoming }).map(function([key2, value]) {
          const old = before[key2];
          return [key2, Object.hasOwn(incoming, key2) && value && old && typeof old === "object" && !Array.isArray(old) && typeof value === "object" && !Array.isArray(value) && key2 !== "codein-connection" && key2 !== "codein-script-param" ? merge5(old, value) : value];
        }));
      };
      patch.attrs = merge5(control.attrs, patch.attrs);
      if (patch.exts && control.exts && typeof patch.exts === "object" && !Array.isArray(patch.exts) && typeof control.exts === "object" && !Array.isArray(control.exts))
        patch.exts = merge5(control.exts, patch.exts);
      Object.assign(control, patch);
      path = controlPath;
    } else if (edit.kind === "RemoveControl") {
      exact(edit, ["kind", "controlId"], [], "edit");
      const { control, path: controlPath } = entry(edit.controlId);
      requireValue(control.type === "codein", "DashboardEditTypeInvalid", controlPath);
      const removedPath = removeDashboardControl(definition.LayoutView, edit.controlId);
      requireValue(removedPath, "DashboardControlIdentityInvalid", edit.controlId);
      entries2 = controlIndex();
      path = removedPath.slice(0, removedPath.lastIndexOf("/"));
      if (paths2.has(path))
        continue;
    } else if (edit.kind === "AppendCollectionField") {
      exact(edit, ["kind", "collectionId", "controlId", "fieldId"], [], "edit");
      const { control, path: parent } = entry(edit.collectionId);
      requireValue(control.type === "collection", "DashboardEditTypeInvalid", parent);
      requireValue(!controlIds.has(edit.controlId), "DashboardControlIdentityInvalid", "controlId");
      const selected = selectedField(control, parent, edit.fieldId), childrenPath = parent + "/children";
      const children3 = control.children;
      path = children3 === void 0 ? childrenPath : childrenPath + "/" + children3.length;
      (control.children ??= []).push(collectionFieldControl(edit.controlId, selected));
      controlIds.add(edit.controlId);
      if (paths2.has(childrenPath))
        continue;
    } else {
      const { control, path: controlPath } = entry(edit.controlId);
      if (edit.kind === "RowNavigation") {
        exact(edit, ["kind", "controlId", "link"], ["op"], "edit");
        const key2 = navigationKey(control.type);
        requireValue(key2, "DashboardEditTypeInvalid", controlPath);
        path = controlPath + "/attrs/" + key2;
        validateNavigation(edit.link, edit.op, path);
        requireValue(edit.link !== "none" || edit.op === void 0, "DashboardNavigationInvalid", path);
        const existing = control.attrs[key2] !== void 0;
        const options = object(control.attrs[key2] ??= {}, path);
        if (existing) {
          if (edit.op !== void 0)
            paths2.add(path + "/op");
          path += "/link";
        }
        options.link = edit.link;
        if (edit.op !== void 0)
          options.op = edit.op;
      } else if (edit.kind === "CollectionFieldBinding") {
        exact(edit, ["kind", "controlId", "fieldId"], [], "edit");
        requireValue(control.type === "dynamic-field", "DashboardEditTypeInvalid", controlPath);
        control.attrs["obj-f"] = selectedField(control, controlPath, edit.fieldId).FieldName;
        path = controlPath + "/attrs/obj-f";
      } else if (edit.kind === "AnalyticsBinding") {
        exact(edit, ["kind", "controlId", "fieldId", "aggregation"], [], "edit");
        requireValue(control.type === "summary" || control.type === "dashboard-chart", "DashboardEditTypeInvalid", controlPath);
        const selected = selectedField(control, controlPath, edit.fieldId);
        const settings3 = object(object(object(control.exts, "exts").attr, "attr").settings, "settings");
        const metric = object(settings3.values[0], "values/0");
        Object.assign(metric, {
          fieldName: selected.FieldName,
          func: edit.aggregation,
          id: control.type === "summary" ? selected.FieldName : selected.FieldName + "_" + edit.aggregation
        });
        for (const [key2, value] of Object.entries({ fieldType: selected.FieldType, type: selected.Type, label: selected.DisplayName })) {
          if (Object.hasOwn(metric, key2))
            metric[key2] = value;
        }
        path = controlPath + "/exts/attr/settings/values/0";
      } else {
        exact(edit, ["kind", "controlId", "value"], [], "edit");
        if (edit.kind === "ControlLabel") {
          control.label = text(edit.value, "label");
          path = controlPath + "/label";
        } else if (edit.kind === "HeadingTitle") {
          requireValue(control.type === "heading", "DashboardEditTypeInvalid", controlPath);
          object(object(control.attrs.headc, "headc").title, "title").value = text(edit.value, "title");
          path = controlPath + "/attrs/headc/title/value";
        } else {
          requireValue(edit.kind === "CollectionFilter" && control.type === "collection", "DashboardEditTypeInvalid", controlPath);
          object(control.attrs.data, "data").filter = structuredClone(edit.value);
          path = controlPath + "/attrs/data/filter";
        }
      }
    }
    requireValue(!paths2.has(path), "DashboardDuplicateEdit", path);
    paths2.add(path);
  }
  const analytics2 = dashboardAnalyticsEntries(definition.LayoutView);
  const beforeAnalytics = dashboardAnalyticsEntries(b.definition.LayoutView);
  const tracksAnalytics = analytics2.length !== beforeAnalytics.length || definition.LayoutView.ReportIds !== void 0 || definition.LayoutView.exts.length || analytics2.some(function(e) {
    return dimensionCharts.includes(String(e.control.type));
  });
  if (analytics2.length && tracksAnalytics && !equal3(analytics2.map(function(e) {
    return e.control;
  }), beforeAnalytics.map(function(e) {
    return e.control;
  }))) {
    definition.LayoutView.exts = analytics2.map(function(e) {
      return structuredClone(json2(e.control.exts));
    });
    definition.LayoutView.ReportIds = analytics2.map(function(e) {
      return text(e.control.id, "id");
    });
    paths2.add("/LayoutView/exts");
    paths2.add("/LayoutView/ReportIds");
  }
  const checked = validateDashboardPage(definition, input2.target, input2.source, input2.resources, b.definition, input2.additionalSources), diffPaths = diffViewPaths(json2(b.definition), json2(definition));
  requireValue(diffPaths.length > 0 && diffPaths.every(function(p) {
    return [...paths2].some(function(a) {
      return p === a || p.startsWith(a + "/");
    });
  }), "DashboardDiffOutsideScope", "diff");
  const at6 = function(root, path) {
    return path.slice(1).split("/").reduce(function(v, key2) {
      return v !== null && typeof v === "object" ? v[key2] : void 0;
    }, root);
  };
  const changed3 = [...paths2].filter(function(path) {
    return !equal3(at6(b.definition, path), at6(definition, path));
  });
  return deepFreeze({
    kind: "DashboardPageCandidate",
    operation: "Update",
    target: structuredClone(input2.target),
    source: structuredClone(input2.source),
    ...input2.additionalSources === void 0 ? {} : { additionalSources: structuredClone(input2.additionalSources) },
    baseline: structuredClone(b),
    edits: structuredClone(input2.edits),
    definition,
    resources: structuredClone(input2.resources),
    ...checked,
    diff: changed3.map(function(path) {
      return { path, ...at6(b.definition, path) === void 0 ? {} : { before: json2(at6(b.definition, path)) }, after: json2(at6(definition, path)) };
    }),
    payloadRemoved: diffPaths.filter(function(path) {
      return at6(b.definition, path) !== void 0 && at6(definition, path) === void 0;
    })
  });
}
function validateOfflineDashboardCandidate(p) {
  assertJson(p);
  exact(p, ["kind", "operation", "target", "source", "definition", "resources", "matrix", "diff", "projectionIgnored", "payloadRemoved"], ["baseline", "edits", "createPage", "additionalSources"], "candidate");
  object(p.target, "target");
  if (p.source !== null)
    object(p.source, "source");
  object(p.definition, "definition");
  requireValue(p.kind === "DashboardPageCandidate" && ["Create", "Update"].includes(p.operation) && p.target.applicationId === p.target.listSetId, "DashboardCandidateInvalid", "candidate");
  validateDashboardResources(p.resources);
  requireValue(p.operation === "Update" ? !!p.baseline && Array.isArray(p.edits) : p.baseline === void 0 && p.edits === void 0, "DashboardCandidateInvalid", "baseline/edits");
  const expected = p.operation === "Create" ? prepareDashboardPage({
    target: p.target,
    source: p.source,
    title: p.definition.Title,
    ...p.createPage === void 0 ? {} : { page: p.createPage },
    ...p.additionalSources === void 0 ? {} : { additionalSources: p.additionalSources },
    controlIds: controlTreeEntries(p.definition.LayoutView).map(function(e) {
      return String(e.control.id);
    }),
    resources: p.resources
  }) : prepareDashboardPageUpdate({ target: p.target, source: p.source, ...p.additionalSources && { additionalSources: p.additionalSources }, baseline: p.baseline, edits: p.edits, resources: p.resources });
  requireValue(equal3(p, expected), "DashboardCandidateDiffMismatch", "candidate");
}
export { prepareDashboardPage, prepareDashboardPageUpdate, dashboardAnalyticsEntries, controlTreeEntries, createDashboardSetVariableAction, validateControlIds, validateDashboardActions, checkAppExecutionTarget, dashboardSaveContractHash, validateOfflineDashboardCandidate, normalizeNewFormDefinition, validateFormControlStructure, nativeJsonNodeDeepEquals, cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode, checkedAkAgentNativeSaveInput, checkedAkAgentExecutionInput, checkedAppExecutionInput, FilterSourceError, filterKey, mutateFilter, resolveFilterMetadata, validateFilterDomain, controlTreeNodes, AkAgentInitializationError, applyNativeJsonNode, nativeJsonNodeToString, validateCompleteNativeAkAgentQueryItemsFilters, completeAkAgentDefaultInputs, nativeDataFilterOperatorDefinitions, nativeFilterFiniteNumber, NativeFilterNullReferenceError, filterStaticValueCategory, filterFieldOperatorCapabilities, filterScalarTextTypes, filterReferenceTypes, filterNumericTypes, filterDateTypes, nativeFilterBoolean, parseNativeInvariantDate, validateHostModelOptions, AKAGENT_RESOURCE_REQUIREMENTS, validateAkAgentResources, validateAkAgentReferences, prepareAkAgentCreate, prepareAkAgentUpdate, validateOfflineAkAgentCandidate, submittedAppIds, checkAkAgentExecutionTarget, prepareAkAgentNativeDomain, initializeCompleteDashboardForm, DASHBOARD_RESOURCE_REQUIREMENTS, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA, dashboardOptionalControls, dashboardResourceRequirements, validateDashboardResources };
