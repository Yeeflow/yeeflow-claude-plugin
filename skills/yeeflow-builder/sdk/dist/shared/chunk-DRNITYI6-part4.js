import "./chunk-DRNITYI6-part3.js";
import { requireFixedResource, int64, deepFreeze, requireFixedResources, requireValue, assertJson, canonicalJson, text, exact, object, sha256, contentDigest, validateDirectedAcyclicGraph, ProtocolError, isBuilderWhitespace, NativeJsonElement, NativeJsonValueError, nativeJsonRethrowableExceptionSource, serializeNativeJsonString, nativeJsonRawStringsEqual, NativeJsonDocument, assertAkAgentSecretFree, serializeProviderJsonNode, APP_SCHEMA_PATHS, appResourceWriteItems, isAkAgentKind, parseNativeGuid } from "./chunk-DRNITYI6-part2.js";
import { compileJsonSchema, nextFieldIndex, dataReportControlType, DataReportValidationError, DATA_REPORT_GRAPH_REQUIREMENTS, validateCompleteDataReportGraph } from "./chunk-DRNITYI6-part3.js";


// dist/core/domains/form-report/errors.js
var FormReportValidationError = class extends Error {
};

// dist/core/domains/form-report/settings.js
var object3 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function normalizeReportRoundedTo(rules2) {
  const value = rules2["rounded-to"];
  if (value == null)
    return;
  const number = typeof value === "number" && Number.isInteger(value) ? value : typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < 0 || number > 10)
    throw new FormReportValidationError("rules.rounded-to must be a string or number from 0 to 10. (Parameter 'rules.rounded-to')");
  rules2["rounded-to"] = String(number);
}
function formReportBackingRules(field3, fieldType2) {
  if (!object3(field3.Rules) || fieldType2 === "textarea" && field3.Type === "list")
    return {};
  const rules2 = structuredClone(field3.Rules);
  if (fieldType2 && ["input_number", "currency", "percent"].includes(fieldType2))
    normalizeReportRoundedTo(rules2);
  if (fieldType2 === "currency" && Object.hasOwn(rules2, "")) {
    delete rules2[""];
    rules2.displayFormat = "symbol";
  }
  if (fieldType2 === "organization-picker" && Object.hasOwn(rules2, "treeselect")) {
    rules2["metadata-treeselect"] = rules2.treeselect;
    delete rules2.treeselect;
  }
  return rules2;
}
function validateCompleteFormReportSettings(settings3, resources3) {
  const schema3 = JSON.parse(requireFixedResource(resources3, "schemas/workflow/formreport/schema.json", "Schema").content);
  const fields2 = JSON.parse(requireFixedResource(resources3, "schemas/workflow/formreport/fields/schema.json", "Schema").content);
  const filters = JSON.parse(requireFixedResource(resources3, "schemas/workflow/formreport/filters/schema.json", "Schema").content);
  const root = { ...schema3, $ref: "#/$defs/formReportSettings" };
  delete root.properties;
  delete root.required;
  delete root.additionalProperties;
  return compileJsonSchema(root, { references: { "fields/schema.json": fields2, "filters/schema.json": filters } }).evaluate(settings3);
}
function guidHex(value) {
  value = value.trim();
  if (/^[a-f0-9]{32}$/i.test(value))
    return value.toLowerCase();
  const dashed2 = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  if (dashed2.test(value))
    return value.replace(/-/g, "").toLowerCase();
  if ((value.startsWith("{") && value.endsWith("}") || value.startsWith("(") && value.endsWith(")")) && dashed2.test(value.slice(1, -1)))
    return value.slice(1, -1).replace(/-/g, "").toLowerCase();
  const parts2 = /^\{0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),\{0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+),0x([a-f0-9]+)\}\}$/i.exec(value.replace(/\s/g, ""));
  if (!parts2)
    return void 0;
  const widths = [8, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2], result2 = [];
  for (const [index2, part2] of parts2.slice(1).entries()) {
    const canonical = BigInt("0x" + part2).toString(16);
    if (canonical.length > widths[index2])
      return void 0;
    result2.push(canonical.padStart(widths[index2], "0"));
  }
  return result2.join("");
}
function normalizeFormReportFilterKeys(settings3, nextGuid) {
  const result2 = structuredClone(settings3), used = /* @__PURE__ */ new Set();
  const visit = (conditions) => {
    for (const condition of conditions)
      if (object3(condition)) {
        if (condition.key == null || typeof condition.key === "string") {
          let id10 = typeof condition.key === "string" ? guidHex(condition.key) : void 0;
          if (!id10 || used.has(id10)) {
            do {
              id10 = guidHex(nextGuid());
              if (!id10)
                throw new Error("The ID allocator must return a valid GUID.");
            } while (used.has(id10));
          }
          used.add(id10);
          condition.key = "".concat(id10.slice(0, 8), "-").concat(id10.slice(8, 12), "-").concat(id10.slice(12, 16), "-").concat(id10.slice(16, 20), "-").concat(id10.slice(20));
        }
        if (Array.isArray(condition.conditions))
          visit(condition.conditions);
      }
  };
  if (Array.isArray(result2.Filters))
    visit(result2.Filters);
  return result2;
}

// dist/core/domains/report/backing-list.js
function createReportListInfo(reportId, name, description, reportType, allowViewDetails = true, existing) {
  return existing ? { ...structuredClone(existing), Title: name.trim(), Description: description.trim(), IsVerRecord: false, HasComment: false, IsItemPerm: true } : {
    ListID: reportId,
    Title: name.trim(),
    Description: description.trim(),
    Status: 1,
    Flags: 1,
    Type: reportType,
    LayoutView: { isViewDetail: allowViewDetails, isExport: true },
    IsVerRecord: false,
    HasComment: false,
    IsItemPerm: true
  };
}
function createReportTitle(nextId, internalName, displayName, rules2) {
  return {
    Type: "input",
    DisplayName: displayName,
    FieldID: int64(nextId()),
    FieldName: "Title",
    FieldType: "Text",
    FieldIndex: 0,
    InternalName: internalName,
    IsFilter: false,
    IsSystem: true,
    IsUnique: false,
    Status: 1,
    Rules: structuredClone(rules2 ?? {})
  };
}
function createReportBackingFields(nextId, title, outputs, existingFields) {
  const created = [structuredClone(title)];
  for (const output2 of outputs) {
    if (output2.internalName === title.InternalName) {
      created[0] = { ...created[0], Type: output2.type, DisplayName: output2.displayName, Rules: structuredClone(output2.rules ?? {}) };
      continue;
    }
    const existing = existingFields?.find((f) => f.InternalName === output2.internalName);
    if (existing) {
      created.push({
        ...structuredClone(existing),
        Type: output2.type,
        DisplayName: output2.displayName,
        FieldType: output2.fieldType,
        IsFilter: false,
        IsSystem: false,
        IsUnique: false,
        Status: 1,
        Rules: structuredClone(output2.rules ?? {})
      });
      continue;
    }
    const allocated = [...created, ...existingFields ?? []].filter((field3, i, all) => all.findIndex((f) => f.FieldID === field3.FieldID) === i);
    created.push(allocateReportBackingField(nextId, output2, allocated));
  }
  return created;
}
function allocateReportBackingField(nextId, output2, allocated) {
  const index2 = nextFieldIndex(allocated, output2.fieldType);
  return {
    Type: output2.type,
    DisplayName: output2.displayName,
    FieldID: int64(nextId()),
    FieldName: output2.fieldType + index2,
    FieldType: output2.fieldType,
    FieldIndex: index2,
    InternalName: output2.internalName,
    IsFilter: false,
    IsSystem: false,
    IsUnique: false,
    Status: 1,
    Rules: structuredClone(output2.rules ?? {})
  };
}
function reportStorageType(type2, dataReport = true) {
  return ["input_number", "currency", "percent"].includes(type2) ? "Decimal" : ["datepicker", "time", ...dataReport ? ["datetime"] : []].includes(type2) ? "Datetime" : ["switch", ...dataReport ? ["boolean"] : []].includes(type2) ? "Bit" : type2 === "metadata" ? "Bigint" : "Text";
}
function createCompleteFormReportFields(nextId, settings3, existingFields) {
  const requestTitle = settings3.Fields.find((f) => f.Key === "RequestTitle"), existingTitle = existingFields?.find((f) => f.FieldName === "Title");
  const title = existingTitle ? {
    ...structuredClone(existingTitle),
    DisplayName: requestTitle?.Label ?? existingTitle.DisplayName,
    Rules: requestTitle ? formReportBackingRules(requestTitle) : existingTitle.Rules
  } : createReportTitle(nextId, "RequestTitle", requestTitle?.Label ?? "Request title", requestTitle ? formReportBackingRules(requestTitle) : {});
  return createReportBackingFields(nextId, title, settings3.Fields.filter((f) => f.Key !== "RequestTitle").map((f) => ({
    internalName: f.Key,
    displayName: f.Label,
    type: f.L_Type,
    fieldType: reportStorageType(f.L_Type, false),
    rules: formReportBackingRules(f, f.L_Type)
  })), existingFields);
}
function dataReportRules(controlType2, rules2) {
  if (!rules2 || typeof rules2 !== "object" || Array.isArray(rules2))
    return {};
  const normalized2 = structuredClone(rules2);
  if (controlType2 === "datepicker" && Object.hasOwn(normalized2, "showTime")) {
    normalized2.showtime = normalized2.showTime;
    delete normalized2.showTime;
  }
  return normalized2;
}
function createCompleteDataReportFields(nextId, outputFields, existingFields) {
  const existingTitle = existingFields?.find((f) => f.FieldName === "Title");
  const titleOutput = existingTitle ? outputFields.find((f) => f.id === existingTitle.InternalName) : outputFields.find((f) => dataReportControlType(f) === "input");
  const title = existingTitle ?? createReportTitle(nextId, titleOutput?.id ?? "RequestTitle", titleOutput?.name ?? "Request title", titleOutput ? dataReportRules("input", titleOutput.rules) : {});
  const created = createReportBackingFields(nextId, title, outputFields.map((output2) => ({
    internalName: output2.id,
    displayName: output2.name,
    type: dataReportControlType(output2),
    fieldType: reportStorageType(dataReportControlType(output2)),
    rules: dataReportRules(dataReportControlType(output2), output2.rules)
  })), existingFields);
  return titleOutput ? outputFields.map((output2) => created.find((f) => f.InternalName === output2.id)) : created;
}
function validateCompleteDataReportBackingFields(fields2, output2, isCreate) {
  const fail7 = (message) => {
    throw new DataReportValidationError(message);
  };
  const titles = fields2.filter((f) => f.FieldName === "Title");
  if (titles.length > 1)
    fail7("Sequence contains more than one matching element");
  const title = titles[0];
  if (!title)
    return fail7("Data Report backing fields must include Title.");
  const expected = [...output2.map((f) => f.id), ...title.InternalName === "RequestTitle" ? ["RequestTitle"] : []].sort(), actual = fields2.map((f) => f.InternalName).sort();
  if (expected.length !== actual.length || expected.some((id10, i) => id10 !== actual[i]))
    fail7("Data Report output fields do not match the backing List fields.");
  if (!title.IsSystem || title.Type !== "input" || title.FieldType !== "Text")
    fail7("Data Report Title must be a system single-line text field.");
  if (isCreate && title.InternalName !== (output2.find((f) => dataReportControlType(f) === "input")?.id ?? "RequestTitle"))
    fail7("Data Report Title must bind to the first single-line output, or remain separate when none exists.");
  const allocated = [{ FieldType: "Text", FieldIndex: 0, IsSystem: true, FieldName: "Title" }];
  for (const column of output2) {
    const field3 = fields2.find((f) => f.InternalName === column.id), storage = reportStorageType(dataReportControlType(column));
    if (field3.Type !== dataReportControlType(column) || field3.FieldType !== storage || field3.DisplayName !== column.name)
      fail7("Data Report backing field '".concat(column.id, "' has a different name or type from its graph output."));
    if (!isCreate || field3.FieldName === "Title")
      continue;
    const index2 = nextFieldIndex(allocated, storage), name = storage + index2;
    if (field3.FieldName !== name || field3.FieldIndex !== index2 || field3.IsSystem)
      fail7("Data Report backing field '".concat(column.id, "' must bind to '").concat(name, "' in graph output order."));
    allocated.push({ FieldType: storage, FieldIndex: index2, IsSystem: false, FieldName: name });
  }
}

// dist/core/domains/data-report/data-report.js
var DATA_REPORT_RESOURCE_PATHS = ["schemas/datareport/schema.json", ...DATA_REPORT_GRAPH_REQUIREMENTS];
deepFreeze(DATA_REPORT_RESOURCE_PATHS);
var DATA_REPORT_RESOURCE_REQUIREMENTS = deepFreeze(DATA_REPORT_RESOURCE_PATHS.map((path) => [path, "Schema"]));
function validateDataReportResources(resources3) {
  requireFixedResources(resources3, DATA_REPORT_RESOURCE_REQUIREMENTS);
  requireValue(resources3.length === DATA_REPORT_RESOURCE_REQUIREMENTS.length, "DataReportResourceSetMismatch", "resources");
}
var equal = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function identifier(id10, prefix4, legacy) {
  const value = text(id10, "graph/id");
  requireValue(value.startsWith(prefix4) && value.length > 2, "DataReportIdentityInvalid", "graph/id");
  if (!legacy)
    int64(value.slice(2), "graph/id");
}
function binding(target6) {
  exact(target6, ["applicationId", "listSetId", "reportId"], [], "target");
  Object.values(target6).forEach((id10) => int64(id10));
}
var graphStorageTypes = /* @__PURE__ */ new Map([
  ["input", "Text"],
  ["input_number", "Decimal"],
  ["lookup", "Text"],
  ["radio", "Text"],
  ["datepicker", "Datetime"]
]);
function dataReportGraphStorageType(type2) {
  return graphStorageTypes.get(type2);
}
function validateDataReportSource(source2, target6) {
  validateSource(source2, target6, "report");
}
function validateDataReportGraphSource(source2, target6) {
  validateSource(source2, target6, "graph");
}
var dashboardChartFieldTypes = /* @__PURE__ */ new Map([
  ["currency", "Decimal"],
  ["percent", "Decimal"],
  ["rate", "Decimal"],
  ["organization-picker", "Text"],
  ["identity-picker", "Text"],
  ["textarea", "Text"],
  ["switch", "Bit"]
]);
var calculatedFieldTypes = /* @__PURE__ */ new Map([
  ["input", { controlType: "input", storageType: "Text" }],
  ["text", { controlType: "input", storageType: "Text" }],
  ["number", { controlType: "input_number", storageType: "Decimal" }],
  ["currency", { controlType: "currency", storageType: "Decimal" }],
  ["datetime", { controlType: "datepicker", storageType: "Datetime" }],
  ["boolean", { controlType: "switch", storageType: "Bit" }]
]);
function dataReportCalculatedSourceType(field3) {
  if (field3.Type !== "calculated-column" || typeof field3.Rules !== "string")
    return void 0;
  try {
    return calculatedFieldTypes.get(JSON.parse(field3.Rules)?.calculated_result?.type);
  } catch {
    return void 0;
  }
}
function isActiveDataReportSourceField(field3) {
  return field3.Status === 1 || field3.Type === "calculated-column" && field3.Status === 3;
}
var dashboardSystemFields = /* @__PURE__ */ new Map([
  ["-1", ["ListDataID", "input", "Bigint"]],
  ["-2", ["CreatedBy", "identity-picker", "Bigint"]],
  ["-3", ["ModifiedBy", "identity-picker", "Bigint"]],
  ["-4", ["Created", "datepicker", "Datetime"]],
  ["-5", ["Modified", "datepicker", "Datetime"]]
]);
function isDashboardSystemField(field3) {
  const spec = typeof field3.FieldID === "string" && dashboardSystemFields.get(field3.FieldID);
  return !!spec && field3.ListID === "0" && field3.FieldIndex === 0 && field3.Status === 2 && field3.FieldName === spec[0] && field3.InternalName === spec[0] && field3.Type === spec[1] && field3.FieldType === spec[2];
}
function dashboardStorageType(field3) {
  return dataReportGraphStorageType(field3.Type) ?? dataReportCalculatedSourceType(field3)?.storageType ?? dashboardChartFieldTypes.get(String(field3.Type));
}
function validateDashboardChartSource(source2, target6) {
  validateSource(source2, target6, "dashboard-chart");
}
function validateDashboardTableSource(source2, target6) {
  validateSource(source2, target6, "dashboard-table");
}
function validateSource(source2, target6, mode) {
  assertJson(source2);
  object(source2, "source");
  exact(target6, ["applicationId", "listSetId"], ["reportId"], "target");
  Object.values(target6).forEach((id10) => int64(id10));
  exact(source2, ["kind", "applicationId", "listSetId", "appId", "listId", "listType", "proof", "schemaHash", "fields"], ["conditionFieldNames"], "source");
  int64(source2.listId);
  sha256(source2.schemaHash);
  requireValue(source2.kind === "DataReportSource" && source2.applicationId === target6.applicationId && source2.listSetId === target6.listSetId && source2.listId !== target6.reportId && Number.isInteger(source2.listType) && source2.listType >= -2147483648 && source2.listType <= 2147483647 && Number.isInteger(source2.appId) && source2.appId > 0 && source2.appId <= 999 && ["OfflineFixture", "McpListMetadata"].includes(source2.proof) && Array.isArray(source2.fields) && source2.fields.length > 0, "DataReportSourceMismatch", "source");
  const schemaHash = source2.schemaHash;
  if (source2.conditionFieldNames !== void 0)
    requireValue(mode === "graph" && Array.isArray(source2.conditionFieldNames) && source2.conditionFieldNames.every((name) => typeof name === "string" && name.length > 0) && new Set(source2.conditionFieldNames).size === source2.conditionFieldNames.length && source2.fields.every((field3) => source2.conditionFieldNames.includes(field3.FieldName)), "DataReportSourceMismatch", "source/conditionFieldNames");
  const material = {
    applicationId: source2.applicationId,
    listSetId: source2.listSetId,
    appId: source2.appId,
    listId: source2.listId,
    listType: source2.listType,
    fields: source2.fields,
    ...source2.conditionFieldNames === void 0 ? {} : { conditionFieldNames: source2.conditionFieldNames }
  };
  requireValue(contentDigest(canonicalJson(material)) === schemaHash, "DataReportSourceHashMismatch", "source/schemaHash");
  const ids = /* @__PURE__ */ new Set(), names3 = /* @__PURE__ */ new Set(), internal = /* @__PURE__ */ new Set();
  for (const f of source2.fields) {
    exact(f, ["FieldID", "ListID", "FieldName", "FieldType", "FieldIndex", "InternalName", "DisplayName", "Type", "Rules", "Status"], [], "source/field");
    text(f.InternalName, "InternalName");
    text(f.DisplayName, "DisplayName");
    object(JSON.parse(f.Rules), "Rules");
    const system = (mode === "dashboard-table" || mode === "dashboard-chart" || mode === "graph" && f.FieldID === "-1") && isDashboardSystemField(f);
    if (!system)
      int64(f.FieldID);
    const fieldType2 = mode === "dashboard-chart" || mode === "dashboard-table" ? dashboardStorageType(f) : mode === "graph" ? dataReportGraphStorageType(f.Type) ?? dataReportCalculatedSourceType(f)?.storageType : f.Type === "input" ? "Text" : f.Type === "input_number" ? "Decimal" : void 0;
    const title = mode !== "report" && f.FieldName === "Title" && f.InternalName === "Title" && f.Type === "input";
    const active = mode === "report" ? f.Status === 1 : isActiveDataReportSourceField(f);
    const physical = f.ListID === source2.listId && active && fieldType2 !== void 0 && f.FieldType === fieldType2 && Number.isInteger(f.FieldIndex) && (f.FieldIndex > 0 || mode === "dashboard-table" && title && f.FieldIndex === 0) && (title || f.FieldName === f.FieldType + f.FieldIndex);
    requireValue((system || physical) && !ids.has(f.FieldID) && !names3.has(f.FieldName) && !internal.has(f.InternalName), "DataReportSourceFieldInvalid", "source/field");
    ids.add(f.FieldID);
    names3.add(f.FieldName);
    internal.add(f.InternalName);
  }
}
function validateDataReportGraph(graph, source2, legacy = false) {
  object(source2, "source");
  validateDataReportSource(source2, { applicationId: source2.applicationId, listSetId: source2.listSetId });
  assertJson(graph);
  object(graph, "graph");
  requireValue(Array.isArray(graph.childshapes) && ["normal", "rounded", "smooth"].includes(graph.lineType), "DataReportGraphInvalid", "graph");
  if (!legacy)
    exact(graph, ["childshapes", "lineType"], [], "graph");
  const ids = /* @__PURE__ */ new Map();
  for (const n of graph.childshapes) {
    object(n, "node");
    object(n.stencil, "stencil");
    object(n.properties, "properties");
    identifier(n.id, "s_", legacy);
    requireValue(!ids.has(n.id), "DuplicateDataReportNode", n.id);
    if (!legacy)
      exact(n.stencil, ["id"], [], "stencil");
    requireValue(["input", "map", "output", "SequenceFlow"].includes(n.stencil.id), "DataReportOperationNotMigrated", n.id);
    ids.set(n.id, n);
    if (!legacy)
      exact(n, n.stencil.id === "SequenceFlow" ? ["id", "stencil", "properties", "source", "target"] : ["id", "stencil", "properties", "position", "incoming", "outgoing"], n.stencil.id === "SequenceFlow" ? ["vertices"] : [], "node");
    text(n.properties.name, "name");
    requireValue(typeof n.properties.desc === "string", "DataReportGraphInvalid", "desc");
  }
  const nodes2 = graph.childshapes.filter((n) => n.stencil.id !== "SequenceFlow");
  const flows = graph.childshapes.filter((n) => n.stencil.id === "SequenceFlow");
  const inputs = nodes2.filter((n) => n.stencil.id === "input");
  requireValue(inputs.length === 1 && nodes2.filter((n) => n.stencil.id === "output").length === 1 && nodes2.some((n) => n.stencil.id === "map"), "DataReportTerminalsInvalid", "graph");
  const nodeReference2 = (ref) => {
    object(ref, "reference");
    if (!legacy)
      exact(ref, ["id"], [], "reference");
    const n = ids.get(ref.id);
    requireValue(n && n.stencil.id !== "SequenceFlow", "DanglingDataReportFlow", "reference");
    return n;
  };
  const pairs = /* @__PURE__ */ new Set();
  for (const f of flows) {
    const from = nodeReference2(f.source), to = nodeReference2(f.target), pair = JSON.stringify([from.id, to.id]);
    requireValue(from.id !== to.id && from.stencil.id !== "output" && to.stencil.id !== "input" && !pairs.has(pair) && !(from.stencil.id === "input" && to.stencil.id === "output") && f.properties.linetype === graph.lineType, "IllegalDataReportFlow", f.id);
    pairs.add(pair);
    if (!legacy)
      exact(f.properties, ["name", "desc", "linetype"], [], "flow/properties");
    for (const v of f.vertices ?? []) {
      exact(v, ["x", "y"], [], "vertex");
      requireValue(typeof v.x === "number" && typeof v.y === "number", "DataReportPositionInvalid", "vertex");
    }
  }
  for (const n of nodes2) {
    requireValue(typeof n.position?.x === "number" && typeof n.position.y === "number", "DataReportPositionInvalid", n.id);
    if (!legacy)
      exact(n.position, ["x", "y"], [], "position");
    for (const direction of ["incoming", "outgoing"]) {
      const refs2 = n[direction];
      requireValue(Array.isArray(refs2), "DataReportReferencesInvalid", n.id);
      refs2.forEach((r) => object(r, "reference"));
      if (!legacy)
        refs2.forEach((r) => exact(r, ["id"], [], "reference"));
      const actual = refs2.map((r) => r.id), expected = flows.filter((f) => (direction === "incoming" ? f.target : f.source).id === n.id).map((f) => f.id);
      requireValue(new Set(actual).size === actual.length && actual.length === expected.length && expected.every((id10) => actual.includes(id10)), "NonReciprocalDataReportFlow", n.id);
    }
    requireValue(n.stencil.id === "input" ? !n.incoming.length && n.outgoing.length > 0 : n.stencil.id === "output" ? n.incoming.length === 1 && !n.outgoing.length : n.incoming.length === 1 && n.outgoing.length > 0, "DataReportDependenciesInvalid", n.id);
  }
  validateDirectedAcyclicGraph({ nodes: nodes2.map((n) => n.id), roots: [inputs[0].id], edges: flows.map((f) => ({ source: f.source.id, target: f.target.id })) }, { cycle: "DataReportCycle", unreachable: "DataReportDisconnected", path: "graph" });
  const resolved = /* @__PURE__ */ new Map(), created = /* @__PURE__ */ new Set();
  const resolve2 = (node2) => {
    if (resolved.has(node2.id))
      return resolved.get(node2.id);
    let fields2;
    if (node2.stencil.id === "input") {
      const p = node2.properties;
      if (!legacy)
        exact(p, ["name", "desc", "appId", "listSetId", "listId", "fields", "conditions"], [], "input/properties");
      requireValue(p.appId === source2.appId && p.listSetId === source2.listSetId && p.listId === source2.listId && Array.isArray(p.conditions) && p.conditions.length === 0 && Array.isArray(p.fields) && p.fields.length > 0, "DataReportSourceBindingInvalid", node2.id);
      fields2 = p.fields.map((f) => {
        object(f, "input/field");
        if (!legacy)
          exact(f, ["id", "fieldName", "name", "type", "source"], [], "input/field");
        identifier(f.id, "f_", legacy);
        const found = source2.fields.filter((s) => s.FieldName === f.fieldName);
        requireValue(found.length === 1 && found[0].Type === f.type && found[0].DisplayName === f.name && f.source === node2.id + "#" + f.id && !created.has(f.id), "DataReportSourceFieldMismatch", f.id);
        created.add(f.id);
        return { id: f.id, name: f.name, controlType: f.type, rules: {}, sourceFieldId: found[0].FieldID };
      });
    } else {
      const upstreamNode = nodeReference2(flows.find((f) => f.target.id === node2.id).source), upstream = resolve2(upstreamNode);
      if (node2.stencil.id === "output") {
        if (!legacy)
          exact(node2.properties, ["name", "desc"], [], "output/properties");
        fields2 = upstream;
      } else {
        const p = node2.properties;
        if (!legacy)
          exact(p, ["name", "desc", "fields"], [], "map/properties");
        requireValue(Array.isArray(p.fields), "DataReportMapRequiresCalculation", node2.id);
        p.fields.forEach((f) => object(f, "map/field"));
        requireValue(Array.isArray(p.fields) && p.fields.length > 0 && (upstreamNode.stencil.id !== "input" || p.fields.some((f) => f.type === "calculated")), "DataReportMapRequiresCalculation", node2.id);
        fields2 = p.fields.map((f) => {
          identifier(f.id, "f_", legacy);
          text(f.name, "field/name");
          if (f.type === "calculated") {
            const c = f;
            object(c.rules, "rules");
            object(c.rules.calculated_result, "result");
            if (!legacy)
              exact(c, ["id", "name", "type", "source", "rules"], [], "calculated");
            if (!legacy) {
              exact(c.rules, ["calculated_result", "calculated"], [], "rules");
              exact(c.rules.calculated_result, ["type", "attrs"], [], "result");
            }
            requireValue(Array.isArray(c.rules.calculated) && c.rules.calculated.length === 1 && equal(c.rules.calculated_result.attrs, {}), "DataReportExpressionNotMigrated", c.id);
            const expr = c.rules.calculated[0];
            object(expr, "expression");
            if (!legacy)
              exact(expr, ["id", "exprType", "type", "name"], [], "expression");
            const origin2 = upstream.find((u) => u.id === expr.id);
            requireValue(origin2 && expr.exprType === "list_field" && expr.type === "expr" && expr.name === origin2.name && c.rules.calculated_result.type === (origin2.controlType === "input" ? "input" : "number") && c.source === node2.id + "#" + c.id && !created.has(c.id), "DataReportExpressionReferenceInvalid", c.id);
            created.add(c.id);
            return { ...origin2, id: c.id, name: c.name, rules: {} };
          }
          if (!legacy)
            exact(f, ["id", "name", "type", "source"], ["fieldName"], "inherited");
          const origin = upstream.find((u) => u.id === f.id), prior = upstreamNode.properties.fields.find((u) => u.id === f.id);
          requireValue(origin && prior && f.type === origin.controlType && f.source === prior.source && (f.fieldName === void 0 || f.fieldName === prior.fieldName), "DataReportInheritedFieldInvalid", f.id);
          return { ...origin, name: f.name };
        });
      }
    }
    requireValue(new Set(fields2.map((f) => f.id)).size === fields2.length && new Set(fields2.map((f) => f.name.toLowerCase())).size === fields2.length, "DuplicateDataReportOutput", node2.id);
    resolved.set(node2.id, fields2);
    return fields2;
  };
  const result2 = resolve2(nodes2.find((n) => n.stencil.id === "output"));
  requireValue(resolved.size === nodes2.length, "DataReportDisconnected", "graph");
  return result2;
}
function matrix(definition, source2, outputs) {
  const graph = JSON.parse(definition.datareport.Resource), input2 = graph.childshapes.find((n) => n.stencil.id === "input");
  return outputs.map((o) => {
    const s = source2.fields.find((f) => f.FieldID === o.sourceFieldId), component3 = input2.properties.fields.find((f) => f.fieldName === s.FieldName), target6 = definition.fields.find((f) => f.InternalName === o.id);
    return {
      sourceListId: source2.listId,
      sourceFieldId: s.FieldID,
      sourceFieldName: s.FieldName,
      componentFieldId: component3.id,
      outputFieldId: o.id,
      targetReportId: definition.datareport.ID,
      targetFieldId: target6.FieldID,
      targetFieldName: target6.FieldName,
      operation: component3.id === o.id ? "Inherited" : "IdentityExpression"
    };
  });
}
function validateDataReport(definition, target6, source2, resources3, baseline) {
  assertJson(definition);
  object(definition, "definition");
  validateDataReportSource(source2, target6);
  validateDataReportResources(resources3);
  const schema3 = JSON.parse(requireFixedResource(resources3, DATA_REPORT_RESOURCE_PATHS[0], "Schema").content);
  const previous = baseline;
  if (previous !== void 0)
    assertJson(previous);
  compileJsonSchema(schema3).validate(definition, previous);
  binding(target6);
  const d = definition.datareport, l = definition.listInfo;
  object(d, "datareport");
  object(l, "listInfo");
  requireValue(Number.isInteger(d.Status) && Number.isInteger(l.Status) && Number.isInteger(l.Flags) && typeof l.IsVerRecord === "boolean" && typeof l.HasComment === "boolean" && l.IsItemPerm === true && Object.hasOwn(l, "LayoutView"), "DataReportIncomplete", "datareport/listInfo");
  object(d.Attr, "Attr");
  requireValue(typeof d.Attr.isExport === "boolean", "DataReportIncomplete", "Attr/isExport");
  const schedule = d.Schedules;
  object(schedule, "Schedules");
  object(schedule.Frequency, "Frequency");
  object(schedule.Notify, "Notify");
  const strings8 = (value) => Array.isArray(value) && value.every((item3) => typeof item3 === "string");
  requireValue(typeof schedule.Refresh === "boolean" && typeof schedule.TimeZone === "string" && strings8(schedule.Times) && [1, 2].includes(schedule.Frequency.Type) && strings8(schedule.Frequency.Value) && typeof schedule.Notify.Admin === "boolean" && typeof schedule.Notify.EnableOther === "boolean" && strings8(schedule.Notify.Others) && (d.ScheduleTimes === void 0 || Array.isArray(d.ScheduleTimes)), "DataReportIncomplete", "Schedules");
  requireValue(d.ID === target6.reportId && l.ListID === target6.reportId && l.Type === 64 && d.Name === l.Title && d.Description === l.Description, "DataReportIdentityMismatch", "definition");
  text(d.Name, "Name");
  requireValue(typeof d.Description === "string", "DataReportIncomplete", "Description");
  if (!baseline) {
    exact(definition, ["listInfo", "fields", "views", "datareport"], [], "definition");
    exact(l, ["ListID", "Type", "Title", "Description", "Status", "Flags", "LayoutView", "IsVerRecord", "HasComment", "IsItemPerm"], [], "listInfo");
    exact(d, ["ID", "Name", "Description", "Status", "Attr", "Schedules", "ScheduleTimes", "Resource"], [], "datareport");
    requireValue(l.Status === 1 && l.Flags === 1 && l.IsVerRecord === false && l.HasComment === false && equal(l.LayoutView, { isViewDetail: true, isExport: true }) && d.Status === 1 && equal(d.Attr, { isExport: true }) && equal(d.Schedules, { Refresh: false, TimeZone: "China Standard Time", Times: ["12:00AM"], Frequency: { Type: 1, Value: [] }, Notify: { Admin: false, EnableOther: false, Others: [] } }) && equal(d.ScheduleTimes, ["00:00:00"]), "DataReportOfflineDefaultsInvalid", "definition");
  }
  const graph = JSON.parse(d.Resource), outputs = validateDataReportGraph(graph, source2, !!baseline);
  if (!baseline || d.Resource !== baseline.datareport.Resource)
    validateCompleteDataReportGraph(graph, resources3);
  requireValue(Array.isArray(definition.fields) && Array.isArray(definition.views), "DataReportIncomplete", "definition");
  const seen = /* @__PURE__ */ new Set(), names3 = /* @__PURE__ */ new Set();
  for (const field3 of definition.fields) {
    object(field3, "field");
    requireValue(Number.isInteger(field3.Status) && Number.isInteger(field3.FieldIndex) && ["IsFilter", "IsSystem", "IsUnique"].every((key2) => typeof field3[key2] === "boolean") && Object.hasOwn(field3, "Rules"), "DataReportIncomplete", "field");
    text(field3.InternalName, "field/InternalName");
    text(field3.DisplayName, "field/DisplayName");
    int64(field3.FieldID);
    requireValue(field3.FieldID !== target6.reportId && field3.FieldID !== source2.listId && !source2.fields.some((s) => s.FieldID === field3.FieldID) && (field3.ListID === void 0 || field3.ListID === target6.reportId) && !seen.has(field3.FieldID) && !names3.has(field3.FieldName), "DataReportBackingIdentityInvalid", "fields");
    seen.add(field3.FieldID);
    names3.add(field3.FieldName);
    if (!baseline) {
      exact(field3, ["FieldID", "Type", "DisplayName", "FieldName", "FieldType", "FieldIndex", "InternalName", "IsFilter", "IsSystem", "IsUnique", "Status", "Rules"], [], "field");
      requireValue(field3.Status === 1 && field3.IsFilter === false && field3.IsUnique === false && Number.isInteger(field3.FieldIndex) && (field3.FieldName === "Title" ? field3.FieldIndex === 0 : field3.FieldIndex > 0 && field3.FieldName === field3.FieldType + field3.FieldIndex && field3.IsSystem === false), "DataReportBackingFieldInvalid", "field");
    }
  }
  const title = definition.fields.filter((f) => f.FieldName === "Title");
  requireValue(title.length === 1 && title[0].Type === "input" && title[0].FieldType === "Text" && title[0].IsSystem && (baseline ? title[0].InternalName === "RequestTitle" || outputs.some((f) => f.id === title[0].InternalName && f.controlType === "input") : title[0].InternalName === (outputs.find((f) => f.controlType === "input")?.id ?? "RequestTitle")), "DataReportTitleBindingInvalid", "fields");
  requireValue(definition.fields.length === outputs.length + (title[0].InternalName === "RequestTitle" ? 1 : 0), "DataReportOutputMappingInvalid", "fields");
  for (const o of outputs) {
    const fs = definition.fields.filter((f2) => f2.InternalName === o.id), f = fs[0];
    requireValue(fs.length === 1 && f && f.DisplayName === o.name && f.Type === o.controlType && f.FieldType === (o.controlType === "input" ? "Text" : "Decimal"), "DataReportOutputMappingInvalid", o.id);
    if (!baseline)
      requireValue(equal(f.Rules, o.rules), "DataReportBackingRulesInvalid", o.id);
  }
  requireValue(definition.views.length > 0, "DataReportViewMissing", "views");
  for (const v of definition.views) {
    object(v, "view");
    requireValue(Number.isInteger(v.Type) && typeof v.Title === "string" && Object.hasOwn(v, "LayoutView") && typeof v.IsDefault === "boolean" && typeof v.IsItemPerm === "boolean", "DataReportIncomplete", "view");
    int64(v.LayoutID);
    requireValue(!seen.has(v.LayoutID) && v.LayoutID !== target6.reportId && v.LayoutID !== source2.listId && !source2.fields.some((f) => f.FieldID === v.LayoutID) && (v.ListID === void 0 || v.ListID === target6.reportId), "DataReportViewIdentityInvalid", "views");
    seen.add(v.LayoutID);
    if (!baseline) {
      exact(v, ["LayoutID", "Type", "Title", "LayoutView", "Ext1", "IsDefault", "IsItemPerm", "Read"], [], "view");
      requireValue(v.Type === 0 && v.Title === "All Items" && equal(v.LayoutView, {}) && equal(v.Ext1, { Url: "all-items" }) && v.IsDefault === true && v.IsItemPerm === false && equal(v.Read, []) && definition.views.length === 1, "DataReportDefaultViewMismatch", "views");
    }
  }
  return outputs;
}
function prepareDataReport(input2) {
  exact(input2, ["target", "source", "name", "description", "nodeIds", "flowIds", "selections", "fieldIds", "viewId", "resources"], [], "input");
  assertJson(input2);
  validateDataReportSource(input2.source, input2.target);
  validateDataReportResources(input2.resources);
  requireValue(input2.nodeIds.length === 3 && input2.flowIds.length === 2 && input2.selections.length > 0, "DataReportInputInvalid", "input");
  const [inputId, mapId, outputId] = input2.nodeIds, [first, second] = input2.flowIds;
  const inherited = [], selected = [];
  for (const s of input2.selections) {
    exact(s, ["sourceFieldId", "componentFieldId", "outputFieldId", "kind"], [], "selection");
    const f = input2.source.fields.find((f2) => f2.FieldID === s.sourceFieldId);
    requireValue(f, "DataReportSourceFieldMissing", "selection");
    const origin = { id: s.componentFieldId, fieldName: f.FieldName, name: f.DisplayName, type: f.Type, source: inputId + "#" + s.componentFieldId };
    inherited.push(origin);
    if (s.kind === "Inherited") {
      requireValue(s.outputFieldId === s.componentFieldId, "DataReportInheritedIdentityChanged", "selection");
      selected.push(structuredClone(origin));
    } else {
      requireValue(s.kind === "IdentityExpression", "DataReportSelectionNotMigrated", "selection");
      selected.push({
        id: s.outputFieldId,
        name: f.DisplayName,
        type: "calculated",
        source: mapId + "#" + s.outputFieldId,
        rules: { calculated_result: { type: f.Type === "input" ? "input" : "number", attrs: {} }, calculated: [{ id: s.componentFieldId, exprType: "list_field", type: "expr", name: f.DisplayName }] }
      });
    }
  }
  const sourceNode = { id: inputId, stencil: { id: "input" }, properties: { name: "Source", desc: "", appId: input2.source.appId, listSetId: input2.source.listSetId, listId: input2.source.listId, fields: inherited, conditions: [] }, position: { x: 100, y: 200 }, incoming: [], outgoing: [{ id: first }] };
  const mapNode = { id: mapId, stencil: { id: "map" }, properties: { name: "Projection", desc: "", fields: selected }, position: { x: 400, y: 200 }, incoming: [{ id: first }], outgoing: [{ id: second }] };
  const outputNode = { id: outputId, stencil: { id: "output" }, properties: { name: "Output", desc: "" }, position: { x: 700, y: 200 }, incoming: [{ id: second }], outgoing: [] };
  const flow = (id10, source2, target6) => ({ id: id10, stencil: { id: "SequenceFlow" }, properties: { name: "Flow", desc: "", linetype: "normal" }, source: { id: source2 }, target: { id: target6 } });
  const graph = { childshapes: [sourceNode, mapNode, outputNode, flow(first, inputId, mapId), flow(second, mapId, outputId)], lineType: "normal" };
  const outputs = input2.selections.map((s, i) => ({
    id: s.outputFieldId,
    name: inherited[i].name,
    controlType: inherited[i].type,
    rules: {},
    sourceFieldId: s.sourceFieldId
  }));
  const count2 = outputs.length + (outputs.some((f) => f.controlType === "input") ? 0 : 1);
  requireValue(input2.fieldIds.length === count2, "DataReportFieldIdsInvalid", "fieldIds");
  let nextId = 0;
  const { outputFields } = validateCompleteDataReportGraph(graph, input2.resources);
  const fields2 = createCompleteDataReportFields(() => int64(input2.fieldIds[nextId++]), outputFields);
  const listInfo = createReportListInfo(input2.target.reportId, text(input2.name, "name"), input2.description, 64);
  const definition = {
    listInfo,
    fields: fields2,
    views: [{ LayoutID: int64(input2.viewId), Type: 0, Title: "All Items", LayoutView: {}, Ext1: { Url: "all-items" }, IsDefault: true, IsItemPerm: false, Read: [] }],
    datareport: {
      ID: input2.target.reportId,
      Name: listInfo.Title,
      Description: listInfo.Description,
      Status: 1,
      Attr: { isExport: true },
      Schedules: { Refresh: false, TimeZone: "China Standard Time", Times: ["12:00AM"], Frequency: { Type: 1, Value: [] }, Notify: { Admin: false, EnableOther: false, Others: [] } },
      ScheduleTimes: ["00:00:00"],
      Resource: canonicalJson(graph)
    }
  };
  validateDataReport(definition, input2.target, input2.source, input2.resources);
  return deepFreeze({
    kind: "DataReportCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    source: structuredClone(input2.source),
    definition,
    matrix: matrix(definition, input2.source, outputs),
    resources: structuredClone(input2.resources),
    diff: [{ path: "/DataReport", after: definition }]
  });
}
function prepareDataReportUpdate(input2) {
  exact(input2, ["target", "source", "baseline", "edits", "resources"], [], "input");
  assertJson(input2);
  exact(input2.baseline, ["definition", "sourceSchemaHash", "proof"], [], "baseline");
  requireValue(input2.baseline.proof === "OfflineFixture" && input2.baseline.sourceSchemaHash === input2.source.schemaHash, "DataReportSourceSchemaChanged", "baseline");
  const d = structuredClone(input2.baseline.definition);
  const diff = [];
  if (d.listInfo?.IsItemPerm === false) {
    d.listInfo.IsItemPerm = true;
    diff.push({ path: "/listInfo/IsItemPerm", before: false, after: true });
  }
  validateDataReport(d, input2.target, input2.source, input2.resources, input2.baseline.definition);
  const paths2 = /* @__PURE__ */ new Set(), graph = JSON.parse(d.datareport.Resource);
  requireValue(Array.isArray(input2.edits) && input2.edits.length > 0, "EmptyDataReportUpdate", "edits");
  const change = (obj5, key2, value, path) => {
    requireValue(typeof value === "string" && !paths2.has(path) && obj5[key2] !== value, "DataReportEditInvalid", path);
    diff.push({ path, before: obj5[key2], after: value });
    paths2.add(path);
    obj5[key2] = value;
  };
  for (const e of input2.edits) {
    exact(e, ["kind", "value"], e.kind === "NodeDescription" ? ["nodeId"] : [], "edit");
    if (e.kind === "Name" || e.kind === "Description") {
      requireValue(typeof e.value === "string", "DataReportEditInvalid", e.kind);
      const normalized2 = e.kind === "Name" ? text(e.value, "Name").trim() : e.value.trim();
      change(d.datareport, e.kind, normalized2, "/datareport/" + e.kind);
      change(d.listInfo, e.kind === "Name" ? "Title" : "Description", normalized2, "/listInfo/" + (e.kind === "Name" ? "Title" : "Description"));
    } else {
      requireValue(e.kind === "NodeDescription", "DataReportEditNotMigrated", "kind");
      const i = graph.childshapes.findIndex((n) => n.id === e.nodeId);
      requireValue(i >= 0, "DataReportEditNodeMissing", "nodeId");
      change(graph.childshapes[i].properties, "desc", e.value, "/datareport/Resource/childshapes/" + i + "/properties/desc");
    }
  }
  if (input2.edits.some((e) => e.kind === "NodeDescription"))
    d.datareport.Resource = JSON.stringify(graph);
  const outputs = validateDataReport(d, input2.target, input2.source, input2.resources, input2.baseline.definition);
  return deepFreeze({
    kind: "DataReportCandidate",
    operation: "Update",
    target: structuredClone(input2.target),
    source: structuredClone(input2.source),
    definition: d,
    matrix: matrix(d, input2.source, outputs),
    resources: structuredClone(input2.resources),
    baseline: structuredClone(input2.baseline),
    diff
  });
}
function validateOfflineDataReportCandidate(p) {
  assertJson(p);
  exact(p, ["kind", "operation", "target", "source", "definition", "matrix", "resources", "diff"], ["baseline"], "candidate");
  object(p.target, "target");
  object(p.source, "source");
  requireValue(p.kind === "DataReportCandidate" && ["Create", "Update"].includes(p.operation) && p.target.applicationId === p.target.listSetId, "DataReportCandidateInvalid", "candidate");
  validateDataReportSource(p.source, p.target);
  object(p.definition, "definition");
  object(p.definition.datareport, "datareport");
  requireValue(Array.isArray(p.matrix) && Array.isArray(p.diff), "DataReportCandidateInvalid", "matrix/diff");
  validateDataReportResources(p.resources);
  let expected;
  if (p.operation === "Create") {
    requireValue(p.baseline === void 0, "DataReportCandidateInvalid", "baseline");
    validateDataReport(p.definition, p.target, p.source, p.resources);
    const graph = object(JSON.parse(p.definition.datareport.Resource), "graph"), nodes2 = graph.childshapes;
    const fieldIds = [p.definition.fields.find((f) => f.FieldName === "Title"), ...p.definition.fields.filter((f) => f.FieldName !== "Title")].map((f) => f.FieldID);
    expected = prepareDataReport({
      target: p.target,
      source: p.source,
      name: p.definition.datareport.Name,
      description: p.definition.datareport.Description,
      nodeIds: ["input", "map", "output"].map((t) => nodes2.find((n) => n.stencil.id === t).id),
      flowIds: nodes2.filter((n) => n.stencil.id === "SequenceFlow").map((n) => n.id),
      selections: p.matrix.map((r) => {
        object(r, "matrix/row");
        return { sourceFieldId: r.sourceFieldId, componentFieldId: r.componentFieldId, outputFieldId: r.outputFieldId, kind: r.operation };
      }),
      fieldIds,
      viewId: p.definition.views[0].LayoutID,
      resources: p.resources
    });
  } else {
    requireValue(p.baseline?.proof === "OfflineFixture", "DataReportCandidateInvalid", "baseline");
    object(p.baseline.definition, "baseline/definition");
    object(p.baseline.definition.datareport, "baseline/datareport");
    const edits = [];
    const graph = object(JSON.parse(p.baseline.definition.datareport.Resource), "baseline/graph");
    for (const d of p.diff) {
      object(d, "diff");
      if (d.path === "/datareport/Name" || d.path === "/datareport/Description")
        edits.push({ kind: d.path.endsWith("Name") ? "Name" : "Description", value: d.after });
      const m = /^\/datareport\/Resource\/childshapes\/(\d+)\/properties\/desc$/.exec(d.path);
      if (m) {
        requireValue(Array.isArray(graph.childshapes) && graph.childshapes[Number(m[1])], "DataReportCandidateInvalid", "diff/node");
        edits.push({ kind: "NodeDescription", nodeId: object(graph.childshapes[Number(m[1])], "baseline/node").id, value: d.after });
      }
    }
    expected = prepareDataReportUpdate({ target: p.target, source: p.source, baseline: p.baseline, edits, resources: p.resources });
  }
  requireValue(equal(expected, p), "DataReportCandidateDiffMismatch", "candidate");
}

// dist/core/domains/list/view-structure.js
var compiledFilterSchemas = /* @__PURE__ */ new WeakMap();
function compileViewFilterSchema(schema3) {
  const compiled = compileJsonSchema(schema3, { assertFormats: false });
  const validator2 = { validate(value) {
    const result2 = compiled.evaluate(value);
    if (result2.valid)
      return;
    const issue3 = result2.issues.find((i) => i.keyword === "enum") ?? result2.issues.find((i) => i.keyword === "required") ?? result2.issues[0];
    const code = issue3.keyword === "enum" ? "FilterSchemaEnum" : issue3.keyword === "required" ? "FilterSchemaRequired" : issue3.keyword === "type" ? "FilterSchemaType" : "FilterSchemaInvalid";
    throw new ProtocolError(code, "/filter" + issue3.path);
  } };
  compiledFilterSchemas.set(validator2, validator2.validate);
  return validator2;
}
function diffViewPaths(prior, next, path = "") {
  if (canonicalJson(prior) === canonicalJson(next))
    return [];
  if (prior === null || next === null || typeof prior !== "object" || typeof next !== "object" || Array.isArray(prior) !== Array.isArray(next))
    return [path];
  const a = prior, b = next;
  return [.../* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((key2) => {
    const child2 = path + "/" + key2.replace(/~/g, "~0").replace(/\//g, "~1");
    return !Object.hasOwn(a, key2) || !Object.hasOwn(b, key2) ? [child2] : diffViewPaths(a[key2], b[key2], child2);
  });
}

// dist/core/domains/agent-copilot/component-kinds.js
var isAkAgentToolSubtype = (subtype) => Number.isInteger(subtype) && subtype >= 1 && subtype <= 11;
function isAkAgentComponentKind(type2, subtype) {
  return type2 === 1 ? subtype === 0 : type2 === 2 && isAkAgentToolSubtype(subtype);
}

// dist/core/domains/agent-copilot/definition-validation.js
var AkAgentDefinitionError = class extends Error {
  path;
  detail;
  constructor(path, detail) {
    super("".concat(path, ": ").concat(detail));
    this.path = path;
    this.detail = detail;
  }
};
function assertDefinition(valid, path, detail) {
  if (!valid)
    throw new AkAgentDefinitionError(path, detail);
}
var nonempty = (v) => typeof v === "string" && !isBuilderWhitespace(v);
var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var positive = (v) => typeof v === "string" && /^\d+$/.test(v) && BigInt(v) > 0 && BigInt(v) <= 9223372036854775807n;
var sameId = (a, b) => positive(a) && positive(b) && BigInt(a) === BigInt(b);
var sameAkAgentValue = (a, b) => a === b || a !== void 0 && b !== void 0 && canonicalJson(a) === canonicalJson(b);
var changed = (a, b) => !sameAkAgentValue(a, b);
var types = ["text", "number", "boolean", "date", "img", "file", "richtext"];
function attributes(v, path) {
  assertDefinition(v == null || isObject(v), path, "must be an object when supplied.");
}
function validateCompleteAkAgentModel(model4) {
  assertDefinition(model4 != null, "/Draft/Model", "is required.");
  assertDefinition(nonempty(model4.Id) && typeof model4.Type === "string" && typeof model4.ConnectionId === "string", "/Draft/Model", "must contain string settings.");
  if (model4.Type === "connection") {
    assertDefinition(nonempty(model4.ConnectionId), "/Draft/Model/ConnectionId", "is required for a connection model.");
    assertDefinition(model4.Reasoning == null, "/Draft/Model/Reasoning", "must be omitted for a connection model.");
  } else {
    assertDefinition(model4.ConnectionId === "", "/Draft/Model/ConnectionId", "must be empty for a platform or default model.");
    assertDefinition(model4.Type !== "" || model4.Id === "default", "/Draft/Model/Id", "must be default when Type is empty.");
  }
}
function variables(vars, path, before) {
  assertDefinition(Array.isArray(vars), path, "must be an array.");
  const ids = /* @__PURE__ */ new Set();
  for (const v of vars) {
    assertDefinition(v != null, path, "must contain variable objects.");
    const original = before?.find((p) => p != null && p.id === v.id);
    if (before)
      assertDefinition(vars.filter((p) => p?.id === v.id).length <= Math.max(1, before.filter((p) => p?.id === v.id).length), path + "/id", "must not introduce duplicate identities.");
    if (!original) {
      assertDefinition(nonempty(v.id) && !ids.has(v.id), path + "/id", "must be non-empty and unique.");
      ids.add(v.id);
    }
    if (!original || changed(original.type, v.type))
      assertDefinition(types.includes(v.type), path + "/type", "is unsupported.");
    if (!original || changed(original.description, v.description))
      assertDefinition(typeof v.description === "string", path + "/description", "must be a string.");
  }
}
function skills(draft2, copilot) {
  assertDefinition(Array.isArray(draft2.Skills) && draft2.Skills.every((s) => s === "image" || copilot && s === "canvas") && new Set(draft2.Skills).size === draft2.Skills.length, "/Draft/Skills", "must contain unique supported skills.");
}
function validateCompleteAkAgentDefinition(value, copilot, baseline) {
  if (baseline) {
    validateUpdate(value, baseline, copilot);
    return;
  }
  assertDefinition(positive(value.ID), "/ID", "must be positive.");
  assertDefinition(nonempty(value.Name), "/Name", "is required.");
  assertDefinition(typeof value.Description === "string", "/Description", "must be a string.");
  assertDefinition([0, 1].includes(value.Type) && (!copilot || value.Type === 1), "/Type", "does not match the Agent/Copilot entry.");
  assertDefinition([0, 1].includes(value.Status), "/Status", "must be 0 or 1.");
  assertDefinition(isObject(value.Settings), "/Settings", "must be an object.");
  attributes(value.Attr, "/Attr");
  assertDefinition(value.IconUrl != null, "/IconUrl", "is required.");
  assertDefinition(nonempty(value.IconUrl.i) && typeof value.IconUrl.b === "string" && typeof value.IconUrl.c === "string", "/IconUrl", "must include i, b and c strings.");
  assertDefinition(value.Draft != null, "/Draft", "is required.");
  const draft2 = value.Draft;
  variables(draft2.InputVariables, "/Draft/InputVariables");
  variables(draft2.OutputVariables, "/Draft/OutputVariables");
  if (copilot) {
    assertDefinition(nonempty(draft2.Instructions), "/Draft/Instructions", "is required.");
    assertDefinition(draft2.Prompt == null && draft2.InputVariables.length === 0 && draft2.OutputVariables.length === 0, "/Draft", "Copilot requires a null Prompt and empty InputVariables/OutputVariables.");
    assertDefinition(Array.isArray(draft2.Suggestions) && draft2.Suggestions.every((v) => typeof v === "string"), "/Draft/Suggestions", "must be an array of strings.");
  } else
    assertDefinition(nonempty(draft2.Prompt), "/Draft/Prompt", "is required.");
  validateCompleteAkAgentModel(draft2.Model);
  skills(draft2, copilot);
  assertDefinition(Array.isArray(value.Components), "/Components", "must be an array.");
  const ids = /* @__PURE__ */ new Set(), sources2 = /* @__PURE__ */ new Set();
  for (const c of value.Components) {
    assertDefinition(c != null, "/Components", "must contain component objects.");
    assertDefinition(positive(c.ID) && !ids.has(BigInt(c.ID).toString()), "/Components/ID", "must be positive and unique.");
    ids.add(BigInt(c.ID).toString());
    assertDefinition([1, 2].includes(c.Type), "/Components/Type", "must be 1 or 2.");
    assertDefinition([1, 2].includes(c.NameDescType), "/Components/NameDescType", "must be 1 or 2.");
    if (c.Type === 1) {
      assertDefinition(c.SubType === 0, "/Components/SubType", "Knowledge requires SubType 0.");
      assertDefinition(typeof c.Source === "string", "/Components/Source", "Knowledge requires a source string.");
      assertDefinition(!sources2.has(c.Source), "/Components/Source", "Knowledge sources must be unique.");
      sources2.add(c.Source);
    } else {
      assertDefinition(isAkAgentToolSubtype(c.SubType), "/Components/SubType", "Tool requires SubType 1 through 11.");
      assertDefinition(c.NameDescType === 1, "/Components/NameDescType", "Tool requires NameDescType 1.");
    }
    assertDefinition(nonempty(c.Name) && typeof c.Description === "string", "/Components/Name", "must include Name and Description strings.");
    assertDefinition([0, 1].includes(c.Status), "/Components/Status", "must be 0 or 1.");
    attributes(c.Attr, "/Components/Attr");
    assertDefinition(isObject(c.Settings), "/Components/Settings", "must be an object.");
  }
}
function validateUpdate(v, b, copilot) {
  assertDefinition(positive(v.ID) && sameId(v.ID, b.ID) && v.Type === b.Type && v.IsPublished === b.IsPublished && (!copilot || v.Type === 1), "/ID", "preserve the existing identity, type and publication state.");
  if (changed(b.Name, v.Name))
    assertDefinition(nonempty(v.Name), "/Name", "must be non-empty.");
  if (changed(b.Description, v.Description))
    assertDefinition(typeof v.Description === "string", "/Description", "must be a string.");
  if (changed(b.Status, v.Status))
    assertDefinition([0, 1].includes(v.Status), "/Status", "must be 0 or 1.");
  if (changed(b.Settings, v.Settings))
    assertDefinition(isObject(v.Settings), "/Settings", "must be an object.");
  if (changed(b.Attr, v.Attr))
    attributes(v.Attr, "/Attr");
  if (changed(b.IconUrl, v.IconUrl)) {
    assertDefinition(v.IconUrl != null, "/IconUrl", "must be an object.");
    if (changed(b.IconUrl?.i, v.IconUrl.i))
      assertDefinition(nonempty(v.IconUrl.i), "/IconUrl/i", "must be non-empty.");
    for (const key2 of ["b", "c"])
      if (changed(b.IconUrl?.[key2], v.IconUrl[key2]))
        assertDefinition(typeof v.IconUrl[key2] === "string", "/IconUrl/" + key2, "must be a string.");
  }
  if (changed(b.Draft, v.Draft)) {
    assertDefinition(v.Draft != null, "/Draft", "must be an object.");
    const d = v.Draft, old = b.Draft;
    if (changed(old?.Prompt, d.Prompt))
      assertDefinition(copilot ? d.Prompt == null : nonempty(d.Prompt), "/Draft/Prompt", "does not match the Agent kind.");
    if (copilot && changed(old?.Instructions, d.Instructions))
      assertDefinition(nonempty(d.Instructions), "/Draft/Instructions", "must be non-empty.");
    if (changed(old?.Suggestions, d.Suggestions))
      assertDefinition(Array.isArray(d.Suggestions) && d.Suggestions.every((s) => typeof s === "string"), "/Draft/Suggestions", "must be an array of strings.");
    for (const direction of ["InputVariables", "OutputVariables"])
      if (changed(old?.[direction], d[direction])) {
        variables(d[direction], "/Draft/" + direction, old?.[direction]);
        assertDefinition(!copilot || d[direction].length === 0, "/Draft/" + direction, "Copilot has no variables.");
      }
    if (changed(old?.Model, d.Model)) {
      assertDefinition(d.Model != null, "/Draft/Model", "must be an object.");
      const original = old?.Model;
      if (!original || ["Id", "Type", "ConnectionId"].some((k) => changed(original[k], d.Model[k])))
        validateCompleteAkAgentModel(d.Model);
      if (d.Model.Temperature != null && changed(original?.Temperature, d.Model.Temperature))
        assertDefinition(typeof d.Model.Temperature === "number" && Number.isFinite(d.Model.Temperature) && d.Model.Temperature >= 0 && d.Model.Temperature <= 2, "/Draft/Model/Temperature", "must be between 0 and 2.");
    }
    if (changed(old?.Skills, d.Skills))
      skills(d, copilot);
  }
  if (v.Components == null) {
    assertDefinition(b.Components == null, "/Components", "must be an array when changed.");
    return;
  }
  const ids = /* @__PURE__ */ new Set();
  for (const c of v.Components) {
    assertDefinition(c != null && positive(c.ID) && !ids.has(BigInt(c.ID).toString()), "/Components/ID", "must be positive and unique.");
    ids.add(BigInt(c.ID).toString());
    const old = b.Components?.find((p) => sameId(p.ID, c.ID));
    if (!old) {
      assertDefinition(isAkAgentComponentKind(c.Type, c.SubType), "/Components/Type", "invalid component kind.");
      assertDefinition([1, 2].includes(c.NameDescType) && (c.Type !== 2 || c.NameDescType === 1), "/Components/NameDescType", "invalid component naming mode.");
    } else
      assertDefinition(c.Type === old.Type && c.SubType === old.SubType && c.Source === old.Source && c.Published === old.Published, "/Components/ID", "preserve the existing component identity and publication state.");
    if (old && changed(old.NameDescType, c.NameDescType))
      assertDefinition([1, 2].includes(c.NameDescType) && (c.Type !== 2 || c.NameDescType === 1), "/Components/NameDescType", "invalid component naming mode.");
    if (!old || changed(old.Name, c.Name))
      assertDefinition(nonempty(c.Name), "/Components/Name", "must be non-empty.");
    if (!old || changed(old.Description, c.Description))
      assertDefinition(typeof c.Description === "string", "/Components/Description", "must be a string.");
    if (!old || changed(old.Status, c.Status))
      assertDefinition([0, 1].includes(c.Status), "/Components/Status", "must be 0 or 1.");
    if (!old || changed(old.Settings, c.Settings))
      assertDefinition(isObject(c.Settings), "/Components/Settings", "must be an object.");
    if (!old || changed(old.Attr, c.Attr))
      attributes(c.Attr, "/Components/Attr");
    if (c.Type === 1 && !old)
      assertDefinition(nonempty(c.Source) && v.Components.filter((p) => p.Type === 1 && p.Source === c.Source).length === 1, "/Components/Source", "Knowledge requires a unique source.");
  }
}

// dist/core/domains/agent-copilot/component-value-types.js
function akAgentListFieldValueType(type2) {
  if (type2 === null)
    return null;
  if (["input_number", "currency", "percent", "number"].includes(type2))
    return "number";
  if (["switch", "boolean"].includes(type2))
    return "boolean";
  if (["datepicker", "time", "date"].includes(type2))
    return "date";
  for (const [values3, value] of [
    [["identity-picker", "user"], "user"],
    [["cost-center-picker", "costcenter"], "costcenter"],
    [["organization-picker", "groupselect"], "groupselect"],
    [["location-picker", "location"], "location"],
    [["file-upload", "file-upload-merge", "file"], "file"],
    [["icon-upload", "img"], "img"],
    [["signer", "signature"], "signature"]
  ])
    if (values3.includes(type2))
      return value;
  return ["metadata", "mutiple-metadata", "lookup"].includes(type2) ? type2 : "text";
}
function normalizeAkAgentValueType(type2) {
  return type2 === "input" ? "text" : type2 === "input_number" ? "number" : type2 === "datepicker" ? "date" : type2 === "switch" ? "boolean" : type2 === "file-upload" ? "file" : type2;
}

// dist/core/domains/agent-copilot/component-values.js
var object4 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function validateAkAgentComponentValues(schema3, settings3, inputVariables, outputVariables, isEditorValue, useListFieldTypes = false) {
  const issues = [], validator2 = compileJsonSchema(schema3);
  const formula = (value, path) => {
    if (Array.isArray(value))
      for (const item3 of value)
        formula(item3, path);
    else if (object4(value)) {
      if (value.type === "expr" && value.exprType === "agent_ctx") {
        if (!(typeof value.id === "string" && typeof value.valueType === "string" && value.ctx === "agent_input" && inputVariables.some((v) => v.id === value.id && v.type === value.valueType)))
          issues.push("".concat(path, " formula must reference an existing current Agent input variable with matching valueType."));
        return;
      }
      for (const item3 of Object.values(value))
        formula(item3, path);
    }
  };
  for (const [direction, agentVariables] of [["Inputs", inputVariables], ["Outputs", outputVariables]]) {
    const variables6 = settings3[direction];
    if (!Array.isArray(variables6))
      continue;
    const byId = new Map(agentVariables.map((v) => [v.id, v])), ids = /* @__PURE__ */ new Set();
    for (const variable5 of variables6) {
      if (!object4(variable5))
        continue;
      const id10 = variable5.Id == null ? "" : String(variable5.Id), path = "Settings.".concat(direction, ".").concat(id10, ".Value");
      if (ids.has(id10))
        issues.push("Settings.".concat(direction, " contains duplicate variable ID '").concat(id10, "'."));
      ids.add(id10);
      if (String(variable5.FillType) !== "2")
        continue;
      if (!Object.hasOwn(variable5, "Value")) {
        issues.push("".concat(path, " is required when FillType is '2'."));
        continue;
      }
      const value = variable5.Value;
      if (isEditorValue(direction, id10)) {
        formula(value, path);
        continue;
      }
      if (!validator2.evaluate(value).valid) {
        issues.push("".concat(path, " must be a variable binding (numeric type 1) or non-empty WorkflowFormulaAgent token array (numeric type 2)."));
        continue;
      }
      const wrapper = value;
      if (wrapper.type === 2) {
        formula(wrapper.value, path);
        continue;
      }
      const binding3 = wrapper.value, target6 = byId.get(String(binding3.id));
      let sourceType = typeof variable5.Type === "string" ? variable5.Type : null;
      sourceType = useListFieldTypes && direction === "Inputs" ? akAgentListFieldValueType(sourceType) : sourceType === null ? null : { input: "text", input_number: "number", datepicker: "date", switch: "boolean", "file-upload": "file" }[sourceType] ?? sourceType;
      if (!target6 || binding3.valueType !== target6.type || sourceType !== target6.type)
        issues.push("".concat(path, " must reference an existing current Agent ").concat(direction, " variable with matching Type and valueType."));
    }
  }
  return issues;
}

// dist/core/domains/agent-copilot/access-app-resources.js
var masks = { approvalForms: 57, dataLists: 15, documentLibraries: 15, formReports: 8, dataReports: 8, aiAgents: 1 };
var object5 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var nonempty2 = (v) => typeof v === "string" && !isBuilderWhitespace(v);
function assertAccess(v, message) {
  if (!v)
    throw new Error(message);
}
function initializeAkAgentAccessAppResources(input2) {
  const settings3 = structuredClone(input2), data2 = settings3.Data;
  assertAccess(object5(data2), "Access App Resources requires Settings.Data for the selected application.");
  const appId = typeof data2.AppID === "string" && /^-?\d+$/.test(data2.AppID) ? Number(data2.AppID) : data2.AppID;
  assertAccess(nonempty2(data2.WorkspaceID) && typeof appId === "number" && Number.isInteger(appId) && appId >= 0 && appId <= 2147483647 && nonempty2(data2.ListSetID), "Access App Resources requires non-empty Data.WorkspaceID/ListSetID and a non-negative AppID.");
  assertAccess(data2.Value == null || data2.Value === data2.ListSetID, "Access App Resources Data.Value must equal the selected application's ListSetID.");
  data2.Value = data2.ListSetID;
  assertAccess(settings3.Inputs == null || Array.isArray(settings3.Inputs) && settings3.Inputs.length === 0, "Access App Resources has no input parameters; use Inputs: [].");
  const resources3 = Object.hasOwn(settings3, "resources") ? settings3.resources : {};
  assertAccess(object5(resources3), "Access App Resources resources must be an object.");
  assertAccess(Object.keys(resources3).every((key2) => Object.hasOwn(masks, key2)), "Access App Resources contains an unsupported resource category.");
  const checkMask = (key2, value) => {
    assertAccess(object5(value) && typeof value.permissions === "number" && Number.isInteger(value.permissions), "Access App Resources ".concat(key2, " permissions must be an integer."));
    const permissions2 = value.permissions;
    assertAccess(permissions2 >= 0 && permissions2 <= 2147483647 && (permissions2 & ~masks[key2]) === 0, "Access App Resources ".concat(key2, " has unsupported permissions ").concat(permissions2, "; allowed mask is ").concat(masks[key2], "."));
  };
  for (const key2 of Object.keys(masks)) {
    const config3 = resources3[key2];
    if (config3 == null) {
      resources3[key2] = null;
      continue;
    }
    assertAccess(object5(config3), "Access App Resources ".concat(key2, " must be an object."));
    assertAccess(!Object.hasOwn(config3, "permissions"), "Access App Resources ".concat(key2, ".permissions must be inside all or items."));
    if (config3.all != null)
      checkMask(key2, config3.all);
    const items = config3.items;
    assertAccess(items == null || Array.isArray(items), "Access App Resources ".concat(key2, ".items must be an array."));
    const ids = /* @__PURE__ */ new Set();
    for (const item3 of items ?? []) {
      assertAccess(object5(item3) && nonempty2(item3.id) && !ids.has(String(item3.id)), "Access App Resources ".concat(key2, ".items requires non-empty, unique resource IDs."));
      ids.add(String(item3.id));
      checkMask(key2, item3);
    }
    const all = object5(config3.all) ? config3.all : void 0, preserveAll = all && Object.keys(all).some((k) => k !== "permissions");
    if (all && Number(all.permissions) > 0) {
      assertAccess(!Array.isArray(items) || items.length === 0, "Access App Resources ".concat(key2, " must select either all or items, not both."));
      delete config3.items;
    } else if (Array.isArray(items) && items.length > 0) {
      if (!preserveAll)
        delete config3.all;
    } else if (!Object.keys(config3).some((k) => !["all", "items"].includes(k)) && !preserveAll) {
      resources3[key2] = null;
      continue;
    }
    if (config3.all === null)
      delete config3.all;
    if (config3.items === null)
      delete config3.items;
  }
  settings3.resources = resources3;
  return settings3;
}
function akAgentAccessAppResourcesIssues(settings3) {
  try {
    initializeAkAgentAccessAppResources(settings3);
    return [];
  } catch (e) {
    return [e instanceof Error ? e.message : String(e)];
  }
}

// dist/core/domains/agent-copilot/settings-contract.js
var object6 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var nonempty3 = (v) => typeof v === "string" && !isBuilderWhitespace(v);
var elementText = (value) => value == null ? "" : typeof value === "object" ? JSON.stringify(value) : typeof value === "boolean" ? value ? "True" : "False" : String(value);
function akAgentSettingsContractIssues(value, definition, path, original, updating = false) {
  if (updating && sameAkAgentValue(value, original))
    return [];
  if (value == null)
    return updating && definition.enum != null ? ["".concat(path, " must not be null.")] : [];
  const type2 = definition.valueType;
  if (typeof type2 === "string" && !(type2 === "any" || type2 === "string" && typeof value === "string" || type2 === "boolean" && typeof value === "boolean" || type2 === "number" && typeof value === "number" || type2 === "object" && object6(value) || type2 === "array" && Array.isArray(value) || type2 === "enum" && !object6(value) && !Array.isArray(value)))
    return ["".concat(path, " must be ").concat(type2, ".")];
  const issues = [];
  if (object6(definition.enum) && !Object.hasOwn(definition.enum, typeof value === "string" ? value : JSON.stringify(value)))
    issues.push("".concat(path, " must be one of: ").concat(Object.keys(definition.enum).join(", "), "."));
  if (object6(value) && object6(definition.properties)) {
    for (const [key2, contract3] of Object.entries(definition.properties))
      if (object6(contract3) && Object.hasOwn(value, key2))
        issues.push(...akAgentSettingsContractIssues(value[key2], contract3, path + "." + key2, object6(original) ? original[key2] : void 0, updating));
  }
  if (Array.isArray(value) && object6(definition.items))
    value.forEach((item3, index2) => {
      if (item3 != null)
        issues.push(...akAgentSettingsContractIssues(item3, definition.items, "".concat(path, "[").concat(index2, "]")));
    });
  return issues;
}
function akAgentToolSettingsIssues(subType, settings3, baseline, accessAppResourcesIssues = akAgentAccessAppResourcesIssues) {
  const issues = [], changed3 = (...keys) => !baseline || keys.some((k) => Object.hasOwn(baseline, k) !== Object.hasOwn(settings3, k) || !sameAkAgentValue(baseline[k], settings3[k]));
  if (!object6(settings3))
    return ["Settings must be an object."];
  if (subType < 1 || subType > 11)
    return ["Unsupported Tool SubType ".concat(subType, ".")];
  const runType = elementText(settings3.runType), userType = elementText(settings3.userType), data2 = settings3.Data;
  if (baseline && changed3("runType") && !(typeof settings3.runType === "string" && ["1", "2"].includes(runType)))
    issues.push("Settings.runType must be '1' or '2'.");
  if (baseline && changed3("userType") && !(typeof settings3.userType === "string" && ["1", "2"].includes(userType)))
    issues.push("Settings.userType must be '1' or '2'.");
  if (subType !== 11 && changed3("Data") && !(object6(data2) && data2.Value != null && nonempty3(elementText(data2.Value))))
    issues.push("Settings.Data.Value must identify the selected source for this Tool.");
  if (subType >= 1 && subType <= 6 && changed3("userType", "runAsUserID") && userType === "2" && !nonempty3(elementText(settings3.runAsUserID)))
    issues.push("Settings.runAsUserID is required when userType is '2'.");
  if ([3, 4, 5, 6].includes(subType) && changed3("Data") && !(object6(data2) && Object.hasOwn(data2, "AppID") && Object.hasOwn(data2, "ListSetID")))
    issues.push("Data list Tools require Settings.Data.AppID and Settings.Data.ListSetID from the selected list.");
  if (subType === 4 && changed3("Inputs") && Array.isArray(settings3.Inputs) && settings3.Inputs.length === 0)
    issues.push("Add Item requires at least one input mapped to a field in the selected data list.");
  if (subType === 7) {
    for (const key2 of ["method", "address"])
      if (changed3(key2) && !nonempty3(settings3[key2]))
        issues.push("Call API requires Settings.".concat(key2, "."));
  }
  if (subType === 8 && changed3("baseurl", "schema") && !nonempty3(settings3.baseurl))
    issues.push("Call REST API requires Settings.baseurl; ask the customer to supply it when absent from schema.");
  if (subType === 10 && changed3("Data", "resources")) {
    if (!(object6(data2) && ["WorkspaceID", "AppID", "ListSetID"].every((k) => Object.hasOwn(data2, k)) && object6(settings3.resources)))
      issues.push("Access App Resources requires Data.WorkspaceID, Data.AppID, Data.ListSetID, and a resources object.");
    issues.push(...accessAppResourcesIssues(settings3));
  }
  const fileName = settings3.generateFileName;
  const documentName = object6(fileName) && (fileName.type === 1 && object6(fileName.value) || fileName.type === 2 && Array.isArray(fileName.value) && fileName.value.length > 0 && fileName.value.every(object6));
  if (subType === 11 && changed3("generateFileName") && !documentName)
    issues.push("Generate Document requires generateFileName as a variable binding or formula Value wrapper.");
  if (subType === 11 && changed3("generateMode", "templateFiles") && settings3.generateMode === "template" && !(Array.isArray(settings3.templateFiles) && settings3.templateFiles.length > 0))
    issues.push("Generate Document template mode requires at least one templateFiles entry with source field bindings.");
  const shape2 = (vars, name) => vars.forEach((v, i) => {
    if (!(object6(v) && nonempty3(v.Id) && nonempty3(v.Name) && nonempty3(v.Type) && ["1", "2"].includes(elementText(v.FillType))))
      issues.push("Settings.".concat(name, "[").concat(i, "] must include Id, Name, Type, and FillType ('1' or '2')."));
  });
  const inputs = settings3.Inputs, outputs = settings3.Outputs;
  if (changed3("Inputs")) {
    if (!Array.isArray(inputs))
      issues.push("Settings.Inputs must be an array.");
    else
      shape2(inputs, "Inputs");
  }
  if (subType === 7 && changed3("Inputs") && Array.isArray(inputs))
    for (const input2 of inputs) {
      const types2 = ["text", "number", "boolean", "date", "img", "file", "richtext"];
      if (object6(input2) && Object.hasOwn(input2, "Type") && !types2.includes(elementText(input2.Type)))
        issues.push("Call API input Type '".concat(elementText(input2.Type), "' is unsupported. Use one of: ").concat(types2.join(", "), "."));
    }
  if (changed3("runType", "Outputs") && runType === "1") {
    if (!Array.isArray(outputs))
      issues.push("Settings.Outputs must be an array when runType is '1'.");
    else
      shape2(outputs, "Outputs");
  } else if (changed3("runType", "Outputs") && runType === "2" && outputs !== void 0)
    issues.push("Settings.Outputs must be omitted when runType is '2'.");
  else if (changed3("Outputs") && outputs !== void 0) {
    if (!Array.isArray(outputs))
      issues.push("Settings.Outputs must be an array.");
    else
      shape2(outputs, "Outputs");
  }
  const fixed2 = (vars, expected, name) => {
    if (!Array.isArray(vars) || vars.length !== expected.length)
      issues.push("Settings.".concat(name, " must contain exactly these fixed IDs: ").concat(expected.join(", "), "."));
    else if (!expected.every((id10, i) => object6(vars[i]) && vars[i].Id === id10))
      issues.push("Settings.".concat(name, " IDs and order must be: ").concat(expected.join(", "), "."));
  };
  const inputIds = subType === 3 ? ["Filters", "Fields", "Sorts", "PageNumber", "PageSize"] : [5, 6].includes(subType) ? ["ListDataID"] : subType === 11 && settings3.generateMode !== "template" ? ["Content"] : [];
  if (inputIds.length && changed3("Inputs", "generateMode")) {
    if (subType === 5) {
      if (!Array.isArray(inputs) || inputs.length === 0)
        issues.push("Edit Item Inputs must include the fixed ListDataID input.");
      else {
        if (!object6(inputs[0]) || inputs[0].Id !== "ListDataID")
          issues.push("Edit Item Inputs must start with the fixed ListDataID input.");
        if (inputs.slice(1).some((v) => object6(v) && v.Id === "ListDataID"))
          issues.push("Edit Item may contain the fixed ListDataID input only once.");
      }
    } else
      fixed2(inputs, inputIds, "Inputs");
  }
  const outputIds = subType === 3 ? ["Data", "Message", "Status", "TotalCount"] : [4, 5, 6].includes(subType) ? ["Data", "Message", "Status"] : [7, 8, 10].includes(subType) ? ["Data", "Status"] : subType === 11 ? ["FileObject"] : [];
  if (runType === "1" && outputIds.length && changed3("runType", "Outputs"))
    fixed2(outputs, outputIds, "Outputs");
  return issues;
}

// dist/core/domains/agent-copilot/artifact-validation.js
var object7 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var nonempty4 = (v) => typeof v === "string" && !isBuilderWhitespace(v);
function changedVariables(before, after) {
  const changed3 = /* @__PURE__ */ new Set();
  for (const direction of ["InputVariables", "OutputVariables"]) {
    const a = new Map((before?.[direction] ?? []).filter((v) => v != null && v.id).map((v) => [v.id, v.type]));
    const b = new Map((after?.[direction] ?? []).filter((v) => v != null && v.id).map((v) => [v.id, v.type]));
    for (const id10 of /* @__PURE__ */ new Set([...a.keys(), ...b.keys()]))
      if (a.has(id10) !== b.has(id10) || a.get(id10) !== b.get(id10))
        changed3.add(id10);
  }
  return changed3;
}
function references(value, changed3) {
  return Array.isArray(value) ? value.some((v) => references(v, changed3)) : object7(value) && (typeof value.id === "string" && changed3.has(value.id) || Object.values(value).some((v) => references(v, changed3)));
}
function bindingSettings(settings3, inputs, outputs, changed3) {
  const selected = {};
  for (const key2 of ["Inputs", "Outputs"])
    if (Object.hasOwn(settings3, key2)) {
      const value = settings3[key2];
      if (key2 === "Inputs" ? inputs : outputs)
        selected[key2] = value;
      else if (Array.isArray(value) && changed3.size)
        selected[key2] = value.filter((item3) => references(item3, changed3));
    }
  return selected;
}
function validateCompleteAkAgentArtifact(value, copilot, resources3, baseline) {
  validateCompleteAkAgentDefinition(value, copilot, baseline);
  const changedVars = changedVariables(baseline?.Draft, value.Draft), varsChanged = baseline != null && changedVars.size > 0;
  for (const component3 of (value.Components ?? []).filter((c) => c.Type === 2)) {
    const original = baseline?.Components?.find((c) => BigInt(c.ID) === BigInt(component3.ID)), settings3 = component3.Settings, old = original?.Settings;
    if (original && sameAkAgentValue(old, settings3) && !varsChanged)
      continue;
    if (!object7(settings3))
      continue;
    const changed3 = (...keys) => !original || keys.some((k) => Object.hasOwn(old, k) !== Object.hasOwn(settings3, k) || !sameAkAgentValue(old[k], settings3[k]));
    if (copilot && changed3("resType", "messageToDisplay") && (changed3("resType") && !(typeof settings3.resType === "string" && ["1", "2", "3"].includes(settings3.resType)) || settings3.resType === "3" && !nonempty4(settings3.messageToDisplay)))
      return { code: "agent_component_settings_invalid", message: "Copilot Tool responses require resType 1, 2 or 3; mode 3 requires messageToDisplay.", componentId: component3.ID };
    const path = "schemas/akagent/components/subtype-".concat(component3.SubType, ".schema.json");
    if (!resources3.some((r) => r.relativePath === path))
      return { code: "agent_component_schema_unavailable", message: "Settings schema for Tool SubType ".concat(component3.SubType, " is unavailable."), subType: component3.SubType };
    const schemaDocument = requireFixedResource(resources3, path, "Schema");
    const valuePath = "schemas/akagent/components/variable-value.schema.json";
    if (!resources3.some((r) => r.relativePath === valuePath))
      return { code: "agent_component_schema_unavailable", message: "The shared Tool input/output Value schema is unavailable." };
    const valueSchema = JSON.parse(requireFixedResource(resources3, valuePath, "Schema").content);
    const validateBindings = (selected, editor = (direction, id10) => component3.SubType === 3 && direction === "Inputs" && ["Filters", "Fields", "Sorts"].includes(id10)) => validateAkAgentComponentValues(valueSchema, selected, value.Draft.InputVariables ?? [], value.Draft.OutputVariables ?? [], editor, [4, 5].includes(component3.SubType));
    const issues = validateBindings(bindingSettings(settings3, changed3("Inputs"), changed3("Outputs"), changedVars));
    if (component3.SubType === 11 && Object.hasOwn(settings3, "generateFileName") && (changed3("generateFileName") || varsChanged && references(settings3.generateFileName, changedVars)))
      issues.push(...validateBindings({ Inputs: [{ Id: "generateFileName", Type: "text", FillType: "2", Value: settings3.generateFileName }] }, () => false));
    if (component3.SubType === 11 && Array.isArray(settings3.templateFiles) && (changed3("templateFiles") || varsChanged && references(settings3.templateFiles, changedVars))) {
      for (const template of settings3.templateFiles)
        if (object7(template) && Object.hasOwn(template, "fields"))
          issues.push(...validateBindings(bindingSettings({ Inputs: template.fields }, changed3("templateFiles"), false, changedVars), () => false));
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
  return node2 instanceof NativeJsonElement ? node2.clone() : node2 instanceof Map ? new Map([...node2].map(([key2, value]) => [key2, cloneNativeJsonNode(value)])) : Array.isArray(node2) ? node2.map(cloneNativeJsonNode) : null;
}
function writeNativeJsonNode(node2, encoder = "basic-latin", maxDepth = 1e3) {
  function encode3(node3, depth) {
    if (node3 instanceof NativeJsonElement)
      return node3.write(encoder, { maxDepth, initialDepth: depth });
    if ((node3 instanceof Map || Array.isArray(node3)) && depth >= maxDepth)
      throw new NativeJsonValueError("InvalidOperationException", "CurrentDepth (".concat(depth, ") is equal to or larger than the maximum allowed depth of ").concat(maxDepth, ". Cannot write the next JSON object or array."), nativeJsonRethrowableExceptionSource);
    if (node3 instanceof Map)
      return "{" + [...node3].map(([key2, value]) => serializeNativeJsonString(key2, encoder) + ":" + encode3(value, depth + 1)).join(",") + "}";
    if (Array.isArray(node3))
      return "[" + node3.map((value) => encode3(value, depth + 1)).join(",") + "]";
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
    return a2.length === b2.length && a2.every((value, index2) => nativeJsonNodeDeepEquals(value, b2[index2]));
  }
  const a = nativeNodeObject(left), b = nativeNodeObject(right);
  return a.size === b.size && [...a].every(([key2, value]) => b.has(key2) && nativeJsonNodeDeepEquals(value, b.get(key2)));
}
function identity(node2) {
  const object24 = nativeNodeObject(node2);
  if (!object24)
    return void 0;
  const id10 = ["ID", "Id", "id"].map((key2) => object24.get(key2)).find((value) => value !== void 0 && kind2(value) !== "Null");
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
    const entries2 = node2 instanceof Map ? [...node2] : [...node2.enumerateObject()].map((property2) => [property2.name, property2.value]);
    return entries2.length ? "{\n" + entries2.map(([name, value]) => inner + serializeNativeJsonString(name) + ": " + writeIndented(value, depth + 1)).join(",\n") + "\n" + padding + "}" : "{}";
  }
  const array11 = nodeArray(node2);
  if (array11)
    return array11.length ? "[\n" + array11.map((value) => inner + writeIndented(value, depth + 1)).join(",\n") + "\n" + padding + "]" : "[]";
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
    return newArray.map((item3) => {
      const id10 = identity(item3), index2 = id10 === void 0 ? -1 : oldArray.findIndex((original) => identity(original) === id10);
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
].map((definition) => Object.freeze(definition)));
var operators = new Map(nativeDataFilterOperatorDefinitions.map((definition) => [definition.code, definition.requiresRightOperand]));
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
  object: (value) => nativeNodeObject(value ?? null),
  array: (value) => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === "Array" ? [...value.enumerateArray()] : void 0,
  scalar: (value) => value instanceof NativeJsonElement && ["String", "Number", "True", "False"].includes(value.valueKind),
  nil: (value) => value == null || value instanceof NativeJsonElement && value.valueKind === "Null",
  string: (value) => value instanceof NativeJsonElement && value.valueKind === "String" ? value.getString() : void 0,
  boolean: (value) => value instanceof NativeJsonElement && (value.valueKind === "True" || value.valueKind === "False") ? value.valueKind === "True" : void 0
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
  const required3 = (node2, name) => {
    const value = access.string(node2.get(name));
    if (value === void 0 || isBuilderWhitespace(value))
      invalid("Filter ".concat(name, " must be a non-empty string."));
    return value;
  };
  const visit = (nodes2, depth) => {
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
            if (bounds.length !== 2 || bounds.some((value) => isBuilderWhitespace(value)))
              invalid("BETWEEN requires a serialized start~end value.");
          }
        } else {
          const expression = access.array(right);
          if (op === "16" || !expression?.length || expression.some((token) => !access.scalar(access.object(token)?.get("type"))))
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
  const identity2 = (value) => {
    const v = object(value, "Selection");
    return v.Id === model4.Id && v.Type === model4.Type && v.ConnectionId === model4.ConnectionId;
  };
  const matches6 = Array.isArray(options.Models) ? options.Models.filter((value) => {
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
var AKAGENT_RESOURCE_PATHS = deepFreeze(AKAGENT_RESOURCE_REQUIREMENTS.map(([path]) => path));
var equal2 = (a, b) => {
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
  return AKAGENT_RESOURCE_PATHS.map((path) => object(JSON.parse(selected.get(path).content), path));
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
  requireValue((draft2.EnableWebSearch === void 0 || typeof draft2.EnableWebSearch === "boolean") && (draft2.Skills === void 0 || Array.isArray(draft2.Skills) && draft2.Skills.every((s) => typeof s === "string")), "AkAgentBaselineInvalid", "Draft");
  object(draft2.Model, "Draft/Model");
  requireValue(["Id", "Type", "ConnectionId"].every((k) => typeof draft2.Model[k] === "string") && (draft2.Model.Reasoning === void 0 || typeof draft2.Model.Reasoning === "string"), "AkAgentBaselineInvalid", "Draft/Model");
  requireValue(kind3 === "AIAgent" ? typeof draft2.Prompt === "string" : draft2.Prompt === null && typeof draft2.Instructions === "string" && Array.isArray(draft2.Suggestions) && draft2.Suggestions.every((s) => typeof s === "string"), "AkAgentBaselineInvalid", "Draft/instructions");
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
    requireValue(d.Prompt === null && typeof d.Instructions === "string" && d.Instructions.trim().length > 0 && Array.isArray(d.Suggestions) && d.Suggestions.every((s) => typeof s === "string") && d.InputVariables.length === 0 && d.OutputVariables.length === 0, "CopilotDraftInvalid", "Draft");
  else
    text(d.Prompt, "Draft/Prompt");
  requireValue(typeof d.EnableWebSearch === "boolean" && Array.isArray(d.Skills) && new Set(d.Skills).size === d.Skills.length && d.Skills.every((s) => s === "image" || kind3 === "Copilot" && s === "canvas"), "AkAgentSkillsInvalid", "Draft");
  if (modelContract !== void 0)
    validateHostModelOptions(d.Model, modelContract);
  else
    requireValue(d.Model?.Id === "default" && d.Model.Type === "" && d.Model.ConnectionId === "" && d.Model.Reasoning === "medium" && d.Model.Temperature === void 0, "AkAgentModelRequiresHostFacts", "Draft/Model");
}
function querySettings(source2, fieldNames, values3 = {}, countOutput) {
  requireValue(fieldNames.length > 0 && new Set(fieldNames).size === fieldNames.length, "AkAgentFieldsInvalid", "fieldNames");
  const fields2 = fieldNames.map((name) => {
    const f = source2.fields.find((f2) => f2.FieldName === name);
    requireValue(f, "AkAgentFieldUnresolved", name);
    return { Id: f.FieldName, Name: f.DisplayName, Label: f.DisplayName };
  });
  const inputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultInputs(3)));
  const outputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultOutputs(3) ?? []));
  if (countOutput !== void 0) {
    const output2 = outputs.find((output3) => output3.Id === "TotalCount");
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
  const source2 = refs2.lists.find((list5) => list5.listId === binding3.sourceListId);
  requireValue(source2, "AkAgentToolSourceUnresolved", "binding");
  requireValue(Array.isArray(binding3.fieldNames) && (binding3.enabled === void 0 || typeof binding3.enabled === "boolean") && (binding3.description === void 0 || typeof binding3.description === "string"), "AkAgentBindingInvalid", "binding");
  const values3 = {};
  if (binding3.equalsInput !== void 0) {
    exact(binding3.equalsInput, ["fieldName", "variableId"], [], "binding.equalsInput");
    const { fieldName: fieldName4, variableId } = binding3.equalsInput;
    requireValue(source2.fields.some((field3) => field3.FieldName === fieldName4 && field3.Type === "input"), "AkAgentQueryTextFieldUnresolved", "binding.equalsInput");
    requireValue(draft2.InputVariables.filter((variable5) => variable5.id === variableId && variable5.type === "text").length === 1, "AkAgentQueryInputVariableUnresolved", "binding.equalsInput");
    const filter2 = {
      key: binding3.componentId,
      pre: "and",
      left: fieldName4,
      op: "0",
      showCus: false,
      right: [{ exprType: "agent_ctx", valueType: "text", id: variableId, ctx: "agent_input", type: "expr", name: "Input variables:" + variableId }]
    };
    validateCompleteNativeAkAgentQueryItemsFilters([new NativeJsonElement(JSON.stringify(filter2))], new Set(source2.fields.map((field3) => field3.FieldName)));
    values3.Filters = [filter2];
  }
  if (binding3.sorts !== void 0) {
    requireValue(Array.isArray(binding3.sorts) && binding3.sorts.length <= 2 && new Set(binding3.sorts.map((sort) => sort.fieldName)).size === binding3.sorts.length, "AkAgentQuerySortInvalid", "binding.sorts");
    values3.Sorts = binding3.sorts.map((sort) => {
      exact(sort, ["fieldName", "descending"], [], "binding.sorts");
      requireValue(typeof sort.descending === "boolean" && source2.fields.some((field3) => field3.FieldName === sort.fieldName), "AkAgentQuerySortInvalid", "binding.sorts");
      return { SortName: sort.fieldName, SortByDesc: sort.descending };
    });
  }
  if (binding3.pageSize !== void 0) {
    requireValue(Number.isSafeInteger(binding3.pageSize) && binding3.pageSize > 0, "AkAgentQueryPageSizeInvalid", "binding.pageSize");
    const numeric = (value) => ({ type: 2, value: [{ type: "num", value: String(value) }] });
    values3.PageNumber = numeric(1);
    values3.PageSize = numeric(binding3.pageSize);
  }
  if (binding3.countOutput !== void 0)
    requireValue(draft2.OutputVariables.filter((variable5) => variable5.id === binding3.countOutput && variable5.type === "number").length === 1, "AkAgentQueryOutputVariableUnresolved", "binding.countOutput");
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
  return bindings.map((b) => {
    object(b, "binding");
    int64(b.componentId);
    const base = { ID: b.componentId, Status: 0 };
    if (b.kind === "QueryItems")
      return buildQueryItems(b, refs2, draft2);
    requireValue(b.kind === "Knowledge", "AkAgentToolNotMigrated", "binding");
    exact(b, ["kind", "componentId", "sourceId"], [], "binding");
    const source2 = refs2.knowledge.find((k) => k.id === b.sourceId);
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
    requireValue(c.ID !== d.ID && !ids.has(c.ID) && (c.Status === 0 || c.Type === 2 && bindings !== void 0 && c.Status === 1) && !refs2.lists.some((l) => l.listId === c.ID) && !refs2.knowledge.some((k) => k.id === c.ID), "AkAgentComponentIdentityInvalid", "Components");
    ids.add(c.ID);
    if (c.Type === 1) {
      const k = refs2.knowledge.find((k2) => k2.id === c.Source);
      requireValue(k && c.SubType === 0 && c.NameDescType === 2 && !knowledge.has(k.id), "AkAgentKnowledgeUnresolved", "Components");
      requireValue(equal2(c.Settings, { Category: String(k.appId) + "_" + k.listSetId }) && c.Name === k.name && c.Description === k.description && equal2(c.IconUrl, k.icon), "AkAgentKnowledgeScopeInvalid", "Components");
      knowledge.add(k.id);
    } else {
      requireValue(c.Type === 2 && c.SubType === 3 && c.NameDescType === 1 && c.Source === void 0, "AkAgentToolNotMigrated", "Components");
      const data2 = object(c.Settings.Data, "Data"), source2 = refs2.lists.find((l) => l.listId === data2.Value);
      requireValue(source2, "AkAgentToolSourceUnresolved", "Components");
      const inputs = c.Settings.Inputs;
      requireValue(Array.isArray(inputs) && inputs.length === 5, "AkAgentToolSettingsInvalid", "Inputs");
      const fields2 = object(inputs[1], "Fields").Value;
      requireValue(Array.isArray(fields2), "AkAgentFieldsInvalid", "Fields");
      const approved = bindings?.find((binding3) => binding3.kind === "QueryItems" && binding3.componentId === c.ID);
      requireValue(approved?.kind === "QueryItems" ? equal2(c, buildQueryItems(approved, refs2, d.Draft)) : equal2(c.Settings, querySettings(source2, fields2.map((f) => String(object(f, "field").Id)))), "AkAgentToolSettingsInvalid", "Settings");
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
    ...required3.tools && !d.Components.some((c) => c.Type === 2) ? ["ToolBindingRequired"] : [],
    ...required3.knowledge && !d.Components.some((c) => c.Type === 1) ? ["KnowledgeBindingRequired"] : [],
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
  const queryEdits = input2.edits.filter((edit) => edit?.kind === "AddQueryItems" || edit?.kind === "ConfigureQueryItems");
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
      definition.Draft.Skills = edit.enableImage ? skills3.includes("image") ? skills3 : [...skills3, "image"] : skills3.filter((skill) => skill !== "image");
      paths2.add("/Draft/EnableWebSearch");
      paths2.add("/Draft/Skills");
      continue;
    }
    if (edit.kind === "VariableDescription") {
      exact(edit, ["kind", "direction", "variableId", "value"], [], "edit");
      requireValue(input2.kind === "AIAgent" && ["InputVariables", "OutputVariables"].includes(edit.direction), "AkAgentEditKindInvalid", "edit");
      const vars = definition.Draft[edit.direction];
      requireValue(Array.isArray(vars), "AkAgentVariablesInvalid", "edit");
      const matches6 = vars.filter((v) => v.id === edit.variableId);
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
      requireValue(!values3.some((value) => value.id === edit.value.id), "AkAgentDuplicateVariable", "edit.value.id");
      path = "/Draft/".concat(edit.direction, "/").concat(values3.length);
      values3.push(structuredClone(edit.value));
    } else if (edit.kind === "Suggestions") {
      exact(edit, ["kind", "value"], [], "edit");
      requireValue(input2.kind === "Copilot" && Array.isArray(edit.value) && edit.value.every((suggestion) => typeof suggestion === "string"), "AkAgentEditValueInvalid", "edit.Suggestions");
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
    requireValue(query.ID !== original.ID && !input2.references.lists.some((list5) => list5.listId === query.ID) && !input2.references.knowledge.some((item3) => item3.id === query.ID), "AkAgentComponentIdentityInvalid", "binding.componentId");
    const index2 = definition.Components.findIndex((component3) => component3.ID === query.ID);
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
      const settings3 = { ...current.Settings, Inputs: desiredInputs.map((item3, position) => {
        const id10 = object(item3, "input").Id, previous = currentInputs[position];
        requireValue(previous !== void 0 && object(previous, "input").Id === id10, "AkAgentToolSettingsInvalid", "Inputs");
        return changedInputs.has(String(id10)) ? item3 : previous;
      }) };
      if (edit.binding.countOutput !== void 0) {
        const existingOutputs = current.Settings.Outputs, desiredOutputs = query.Settings.Outputs;
        requireValue(Array.isArray(existingOutputs) && Array.isArray(desiredOutputs), "AkAgentToolSettingsInvalid", "Outputs");
        requireValue(existingOutputs.filter((output2) => object(output2, "output").Id === "TotalCount").length === 1, "AkAgentToolSettingsInvalid", "Outputs.TotalCount");
        settings3.Outputs = existingOutputs.map((output2) => object(output2, "output").Id === "TotalCount" ? desiredOutputs.find((candidate2) => object(candidate2, "output").Id === "TotalCount") : output2);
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
  const summary = [...new Set(changed3.map((path) => path.startsWith("/Draft/Suggestions/") ? "/Draft/Suggestions" : path.startsWith("/Draft/Skills/") ? "/Draft/Skills" : path.match(/^\/Components\/\d+/)?.[0] ?? path))];
  requireValue(summary.every((path) => paths2.has(path)), "AkAgentUpdateScopeInvalid", "diff");
  const at6 = (value, path) => path.slice(1).split("/").reduce((v, k) => v[k.replace(/~1/g, "/").replace(/~0/g, "~")], value);
  const diff = summary.map((path) => {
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
var same3 = (a, b) => {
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
  return appResourceWriteItems(input2.definition).flatMap((item3) => {
    const record46 = item3;
    const primary = input2.target.category === "Metadata" ? record46.CategoryID : record46.ID;
    const nested2 = input2.target.category === "Metadata" ? record46.Metadatas : input2.target.category === "Tag" ? record46.Tags : [];
    return [String(primary), ...Array.isArray(nested2) ? nested2.map((child2) => String(child2[input2.target.category === "Metadata" ? "ID" : "TagID"])) : []];
  });
}

// dist/core/domains/agent-copilot/execution.js
var same4 = (a, b) => {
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
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same4(input2.changedPaths, input2.preparation.diff.map((d) => d.path)) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "AkAgentExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/domains/agent-copilot/native-save.js
var same5 = (a, b) => {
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
  requireValue(base.unresolvedDependencies.every((d) => d === "HistoricalBindingsNotRevalidated") && base.payloadRemoved.length === 0, "AkAgentSaveReferencesUnresolved", "dependencies");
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
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same5(input2.changedPaths, rebuilt.changedPaths) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "AkAgentNativeScopeMismatch", "scopes/paths");
  return deepFreeze(structuredClone(input2));
}

// dist/contracts/dashboard-save.generated.js
var dashboardSaveContractHash = sha256("3412b992599a2c16a644b5bc17c0e9ca4613116b44382f0e56d44345e3cf6137");

// dist/core/controls.js
function controlTreeEntries(value, path = "") {
  if (Array.isArray(value))
    return value.flatMap((v, i) => controlTreeEntries(v, path + "/" + i));
  const node2 = object(value, path);
  requireValue(node2.type === void 0 || typeof node2.type === "string" && typeof node2.id === "string", "InvalidControlIdentity", path);
  const own3 = typeof node2.type === "string" ? [{ control: node2, path }] : [];
  requireValue(node2.children === void 0 || Array.isArray(node2.children), "InvalidControlChildren", path + "/children");
  return [...own3, ...Array.isArray(node2.children) ? controlTreeEntries(node2.children, path + "/children") : []];
}
function controlTreeNodes(value) {
  return controlTreeEntries(value).map((e) => e.control);
}
function validateControlIds(value) {
  const ids = controlTreeEntries(value).map((e) => e.control.id);
  requireValue(new Set(ids).size === ids.length && ids.every((id10) => typeof id10 === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id10)), "InvalidControlIds", "controls");
}

// dist/core/domains/list/native-filter-scalars.js
function nativeFilterFiniteNumber(text36) {
  const scalar4 = text36.replace(/\0+$/, "").replace(/^[\u0009-\u000d ]+|[\u0009-\u000d ]+$/g, "");
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(scalar4) && Number.isFinite(Number(scalar4));
}
function nativeFilterBoolean(text36) {
  let start = 0, end = text36.length;
  const trim2 = (character) => character === "\0" || isBuilderWhitespace(character);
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
assign(filterNumericTypes.filter((type2) => type2 !== "rate"), ["0", "1", "2", "3", "4", "5", "6", "7", "9", "17"]);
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
var daysBeforeYear = (year) => {
  const y = year - 1;
  return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
};
var monthDays = (year) => [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function validDate(year, month, day) {
  return year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= monthDays(year)[month - 1];
}
function dateTicks(year, month, day, hour, minute, second, fraction = 0) {
  if (!validDate(year, month, day) || hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59)
    return null;
  const days = daysBeforeYear(year) + monthDays(year).slice(0, month - 1).reduce((sum, value) => sum + value, 0) + day - 1;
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
var isDigit2 = (value) => value !== void 0 && value >= "0" && value <= "9";
var isLetter = isNativeDateLetter;
var roundEven = (value) => {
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
months.forEach((word, index2) => {
  words.push({ word, type: 5, value: index2 + 1 });
  if (word.length > 3)
    words.push({ word: word.slice(0, 3), type: 5, value: index2 + 1 });
});
weekdays.forEach((word, index2) => words.push({ word, type: 7, value: index2 }, { word: word.slice(0, 3), type: 7, value: index2 }));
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
  ...months.map((word) => word.slice(0, 3)),
  ...weekdays.flatMap((word) => [word, word.slice(0, 3)]),
  "AD",
  "A.D.",
  "T",
  "GMT",
  "Z"
];
for (const word of tokenOrder) {
  const token = words.find((token2) => token2.word === word);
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
    const [n1 = -1, n2 = -1, n3 = -1] = this.numbers;
    let accepted;
    const set2 = (year, month, day, have = true) => {
      if (this.haveDate || !this.setDate(year, month, day))
        return false;
      if (have)
        this.haveDate = true;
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
    const twoDigits = () => {
      this.skipWhite();
      if (!isDigit2(this.value[this.cursor]) || !isDigit2(this.value[this.cursor + 1]))
        return null;
      const number = Number(this.value.slice(this.cursor, this.cursor + 2));
      this.cursor += 2;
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
  const fn = (func, params = []) => [{ type: "func", func, params }];
  const today = fn("date", ["year", "month", "day"].map((part2) => fn(part2, [fn("now")])));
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
var semantic = new Map(nativeDataFilterOperatorDefinitions.map((definition) => [definition.code, definition.label.toLowerCase()]));
function filterOperator(value) {
  const name = text(value, "operator").toLowerCase();
  const index2 = names.findIndex((v, i) => v && (v.toLowerCase() === name || semantic.get(String(i)) === name || String(i) === name));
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
  const matches6 = fields2.filter((f) => f.fieldName === node2.left);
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
  const checkScalar = (v) => requireValue(kind3 === "number" ? typeof v === "number" && Number.isFinite(v) : kind3 === "boolean" ? typeof v === "boolean" : typeof v === "string", "StaticTypeMismatch", "value");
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
  return nodes2.flatMap((node2) => {
    object(node2, "filter");
    return [{ node: node2, list: nodes2 }, ...Array.isArray(node2.conditions) ? node2.conditions.map((child2) => ({ node: child2, list: node2.conditions, group: node2.key })) : []];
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
  return Object.keys(match).length > 0 && !(match.key === void 0 && ["left", "op", "right"].some((k) => Object.hasOwn(match, k)) && group(node2)) && (match.key === void 0 || node2.key === match.key) && (match.left === void 0 || node2.left === match.left) && (match.op === void 0 || node2.op === filterOperator(match.op)) && (match.groupKey === void 0 || owner === match.groupKey) && (match.index === void 0 || index2 === match.index) && (match.pre === void 0 || node2.pre === match.pre) && (!Object.hasOwn(match, "right") || canonicalJson(node2.right ?? null) === canonicalJson(match.right));
}
function mutateFilter(current, plan, mode, fields2, fixedKeys, rightReplacements, normalizeCurrent, normalizeSourceCurrent) {
  assertJson(plan);
  exact(plan, ["operation"], ["conditions", "changes", "unresolved"], "plan");
  requireValue(Array.isArray(plan.unresolved ?? []) && (plan.unresolved ?? []).length === 0, "UnresolvedPlan", "plan.unresolved");
  requireValue(Array.isArray(plan.conditions ?? []) && Array.isArray(plan.changes ?? []), "InvalidPlanArray", "plan");
  const normalized2 = normalizeSourceCurrent?.(), sourceCurrent = normalized2?.nodes ?? current;
  requireValue(sourceCurrent === void 0 || sourceCurrent === null || Array.isArray(sourceCurrent), "InvalidCurrentFilter", "filter");
  const nodes2 = structuredClone(sourceCurrent ?? []), allocatedKeys = [...normalized2?.allocatedKeys ?? []], identities = /* @__PURE__ */ new Set();
  const nextKey = () => {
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
  const originalGroups = new Set(nodes2.filter(group).map((n) => n.key));
  const operation = plan.operation === "add" ? "append" : plan.operation;
  const expected = mode === "modify" ? "update" : mode === "auto" ? plan.operation : mode;
  requireValue(mode === "auto" || operation === expected || mode === "modify" && ["move", "updateGroup"].includes(operation) || operation === "clear" && ["delete", "replace", "modify"].includes(mode), "ModeConflict", "mode");
  const build = (inputs, depth) => {
    requireValue(inputs.length <= 50, "FilterSizeSchema", "conditions");
    return inputs.map((input2) => {
      exact(input2, [], [...leafKeys, "pre", "conditions"], "condition");
      const node2 = { key: nextKey(), pre: Object.hasOwn(input2, "pre") ? input2.pre : "and", right: null };
      if (input2.conditions !== void 0 && input2.conditions !== null) {
        requireValue(Array.isArray(input2.conditions) && depth === 0 && input2.conditions.length > 0, "InvalidGroup", "conditions");
        requireValue(!leafKeys.some((key2) => Object.hasOwn(input2, key2)), "GroupHasOperands", "conditions");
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
      const found = enumerate(nodes2).filter((item3) => matches(item3.node, item3.group, item3.list.indexOf(item3.node), change.match));
      requireValue(found.length > 0, "NoFilterMatch", "match");
      requireValue(found.length === 1 || operation === "delete" && change.all === true, "AmbiguousFilterMatch", "match");
      for (const item3 of found) {
        if (operation === "delete") {
          item3.list.splice(item3.list.indexOf(item3.node), 1);
          continue;
        }
        if (operation === "move") {
          const dest = change.groupKey === void 0 ? nodes2 : nodes2.find((n) => n.key === change.groupKey && group(n))?.conditions;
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
        if (!nativeDataFilterRequiresRightOperand(item3.node.op) || operandKeys.some((key2) => Object.hasOwn(set2, key2))) {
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
  const old = Array.isArray(current) ? enumerate(current).filter((item3) => !group(item3.node)).map((item3) => item3.node) : [];
  for (const { node: node2 } of enumerate(nodes2)) {
    if (group(node2) || old.some((prior) => ["key", "left", "op", "showCus", "right"].every((k) => canonicalJson(prior[k] ?? null) === canonicalJson(node2[k] ?? null))))
      continue;
    const field3 = fieldFor(node2, fields2), type2 = effectiveFilterType(field3);
    if (!["metadata", "mutiple-metadata"].includes(type2) || node2.showCus !== true || typeof node2.right !== "string")
      continue;
    const metadata2 = field3.metadata;
    requireValue(metadata2, "MetadataOptionsUnavailable", "fields.metadata");
    const rules2 = object(field3.rules, "rules");
    requireValue(metadata2.source === rules2.source && metadata2.categoryId === rules2.categoryId, "MetadataBindingMismatch", "fields.metadata");
    const resolve2 = (v) => {
      const byId = metadata2.items.find((item3) => item3.id === v);
      if (byId)
        return byId.id;
      const found = metadata2.items.filter((item3) => item3.name === v || item3.code === v);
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
export { controlTreeEntries, validateDashboardTableSource, validateDashboardChartSource, validateDataReportSource, validateControlIds, compileViewFilterSchema, validateFilterDomain, diffViewPaths, checkAppExecutionTarget, dashboardSaveContractHash, prepareDataReportUpdate, validateOfflineDataReportCandidate, prepareDataReport, validateDataReport, validateDataReportResources, nativeJsonNodeDeepEquals, cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode, checkedAkAgentNativeSaveInput, checkedAkAgentExecutionInput, checkedAppExecutionInput, FilterSourceError, filterKey, mutateFilter, resolveFilterMetadata, controlTreeNodes, normalizeFormReportFilterKeys, reportStorageType, formReportBackingRules, createCompleteFormReportFields, DATA_REPORT_RESOURCE_REQUIREMENTS, dataReportCalculatedSourceType, validateDataReportGraphSource, createCompleteDataReportFields, validateCompleteDataReportBackingFields, createReportListInfo, AkAgentInitializationError, akAgentListFieldValueType, normalizeAkAgentValueType, applyNativeJsonNode, isAkAgentToolSubtype, isAkAgentComponentKind, nativeJsonNodeToString, validateCompleteNativeAkAgentQueryItemsFilters, completeAkAgentDefaultInputs, nativeDataFilterOperatorDefinitions, nativeFilterFiniteNumber, NativeFilterNullReferenceError, filterStaticValueCategory, filterFieldOperatorCapabilities, filterScalarTextTypes, filterReferenceTypes, filterNumericTypes, filterDateTypes, nativeFilterBoolean, parseNativeInvariantDate, validateCompleteFormReportSettings, allocateReportBackingField, dataReportGraphStorageType, isActiveDataReportSourceField, isDashboardSystemField, dashboardStorageType, validateHostModelOptions, AKAGENT_RESOURCE_REQUIREMENTS, validateAkAgentResources, validateAkAgentReferences, prepareAkAgentCreate, prepareAkAgentUpdate, validateOfflineAkAgentCandidate, submittedAppIds, checkAkAgentExecutionTarget, prepareAkAgentNativeDomain };
