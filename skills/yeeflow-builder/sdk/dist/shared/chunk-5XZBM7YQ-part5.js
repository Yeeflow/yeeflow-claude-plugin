import "./chunk-5XZBM7YQ-part4.js";
import { assertJson, object, requireFixedResource, deepFreeze, dashboardControlTypes, dashboardActionSteps, requireFixedResources, requireValue, canonicalJson, exact, int64, dashboardStepTypes, dashboardCollectionStepTypes, text, hasDashboardSourceExtension, contentDigest, sha256, validateResourceContents, trimBuilderWhitespace, parseNativeGuidExact, ProtocolError, serializeProviderJsonNode, materializeProviderJson, parseNativeJson, NativeJsonValueError, NativeJsonParseError, NativeSchemaBuildError, isBuilderWhitespace, nativeUnicodeRanges, serializeNativeJsonString, ordinalIgnoreCaseKey, NativeJsonDateTimeOffsetValue, getNativeJsonString, nativeJsonRethrowableExceptionSource } from "./chunk-5XZBM7YQ-part2.js";
import { controlTreeEntries, validateDashboardTableSource, validateDashboardChartSource, validateDataReportSource, validateControlIds, compileViewFilterSchema, validateFilterDomain, diffViewPaths, checkAppExecutionTarget, dashboardSaveContractHash, prepareDataReportUpdate, validateOfflineDataReportCandidate, prepareDataReport, validateDataReport, validateDataReportResources } from "./chunk-5XZBM7YQ-part4.js";
import { compileJsonSchema, compileNativeJsonSchema, getNativeSchemaLeafIssues } from "./chunk-5XZBM7YQ-part3.js";


// dist/core/domains/form/structure.js
var record = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var present = (v) => v !== void 0 && v !== null;
var nonblank = (v) => typeof v === "string" && !!v.trim();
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
var meaningful = (v) => {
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
var object8 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var nonempty5 = (v) => typeof v === "string" && v.trim().length > 0;
function validateCompleteDashboardForm(input2, resources3, isNew = false) {
  const definition = normalizeNewFormDefinition(input2, isNew);
  if (!Array.isArray(definition.children))
    return { definition, valid: false, code: "dashboard_form_validation_failed", message: "Dashboard form must contain a children array." };
  if (!resources3.some((r) => r.relativePath === "schemas/dashboard/form/schema.json"))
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
  if (typeof onLoad === "string" && (!Array.isArray(actions2) || !actions2.some((action2) => object8(action2) && action2.id === onLoad)))
    errors.push("formAction.onLoad must reference an Action in actions.");
  return errors.length ? { definition, valid: false, code: "dashboard_form_validation_failed", message: errors.join("; "), errors } : { definition, valid: true };
}
function initializeCompleteDashboardForm(title, description, resources3, nextId) {
  if (!resources3.some((r) => r.relativePath === "samples/dashboard/form/default.json"))
    return null;
  const definition = JSON.parse(requireFixedResource(resources3, "samples/dashboard/form/default.json", "Sample").content);
  const visit = (v) => {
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
  const heading = (v, label) => {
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
  ...["collection", "dynamic-field", "summary", "dashboard-chart", "container", "heading", "codein"].map((n) => "schemas/control/" + n + "/schema.json"),
  "schemas/action/step/setvar/schema.json",
  "schemas/control/shared/preconditions-4ae9c342.json",
  "samples/dashboard/form/default.json",
  "samples/dashboard/layout/section-template-1-column.json",
  "samples/control/collection/default.json",
  "samples/control/summary/default.json",
  "samples/control/dashboard-chart/default.json"
]);
var DASHBOARD_RESOURCE_REQUIREMENTS = deepFreeze(DASHBOARD_RESOURCE_PATHS.map((path) => [path, path.startsWith("schemas/") ? "Schema" : "Sample"]));
var DASHBOARD_BAR_CHART_SCHEMA = "schemas/control/bar-chart/schema.json";
var DASHBOARD_PIE_CHART_SCHEMA = "schemas/control/pie-chart/schema.json";
var DASHBOARD_DATA_LIST_SCHEMA = "schemas/control/data-list/schema.json";
var dashboardTableColumnSchema = "schemas/control/shared/listarr-f49714c0.json";
var builtInControlSchemas = /* @__PURE__ */ new Set([...DASHBOARD_RESOURCE_PATHS, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA]);
function dashboardOptionalControls(resources3) {
  const paths2 = new Set(resources3.map((r) => r.relativePath));
  return dashboardControlTypes.filter((t) => paths2.has("schemas/control/" + t + "/schema.json"));
}
function dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart = false, stepTypes = [], controls3 = []) {
  return [
    ...DASHBOARD_RESOURCE_REQUIREMENTS,
    ...dashboardControlTypes.filter((t) => controls3.includes(t)).map((t) => "schemas/control/" + t + "/schema.json").filter((path) => !builtInControlSchemas.has(path)).map((path) => [path, "Schema"]),
    ...dashboardActionSteps.filter((t) => t !== "setvar" && stepTypes.includes(t)).map((t) => ["schemas/action/step/" + t + "/schema.json", "Schema"]),
    ...includeBarChart ? [[DASHBOARD_BAR_CHART_SCHEMA, "Schema"]] : [],
    ...includeDataList ? [[DASHBOARD_DATA_LIST_SCHEMA, "Schema"], [dashboardTableColumnSchema, "Schema"]] : [],
    ...includePieChart ? [[DASHBOARD_PIE_CHART_SCHEMA, "Schema"]] : []
  ];
}
function validateDashboardResources(resources3) {
  const requirements = dashboardResourceRequirements(resources3.some((r) => r.relativePath === DASHBOARD_BAR_CHART_SCHEMA), resources3.some((r) => r.relativePath === DASHBOARD_DATA_LIST_SCHEMA || r.relativePath === dashboardTableColumnSchema), resources3.some((r) => r.relativePath === DASHBOARD_PIE_CHART_SCHEMA), dashboardActionSteps.filter((t) => resources3.some((r) => r.relativePath === "schemas/action/step/" + t + "/schema.json")), dashboardOptionalControls(resources3));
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
  return unsupportedReactHooks.find((hook) => new RegExp("(?:\\.\\s*|\\[\\s*['\"]|\\b)".concat(hook, "(?:['\"]\\s*\\])?\\s*\\)?\\s*\\(")).test(script));
}
function removeDashboardControl(page2, controlId) {
  const update2 = (children3, prefix4) => {
    if (!children3)
      return void 0;
    const index2 = children3.findIndex((control) => control.id === controlId);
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
  return controlTreeEntries(page2).filter(({ control }) => dashboardAnalyticsTypes.includes(String(control.type)));
}
function hasDashboardDataList(page2) {
  return page2 !== void 0 && controlTreeEntries(page2).some(({ control }) => control.type === "data-list");
}
var json2 = (value) => {
  assertJson(value);
  return value;
};
var equal3 = (a, b) => a !== void 0 && b !== void 0 && canonicalJson(json2(a)) === canonicalJson(json2(b));
function resource(resources3, path) {
  const found = resources3.filter((r) => r.relativePath === path);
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
    const schema3 = object(JSON.parse(d.description, (k, v) => (k === "isFormula" || k === "isFormulaVars") && typeof v === "boolean" ? void 0 : v), "description");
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
  Object.values(target6).forEach((v) => int64(v));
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
  const found = source2.fields.find((candidate2) => candidate2[key2] === value);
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
  requireValue(v.type === "expr" && v.exprType === "variable" && v.valueType === type2 && typeof v.name === "string" && v.id === "__temp_" + v.name && page2.tempVars.some((item3) => item3?.id === v.name), "DashboardActionTargetInvalid", path);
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
  requireValue(dashboardStepTypes.some((t) => t === step.type) || local && dashboardCollectionStepTypes.some((t) => t === step.type), "DashboardActionInvalid", path + "/type");
  const attrs = object(step.attrs === void 0 && ["closeW", "edititem", "viewitem"].includes(step.type) ? {} : step.attrs, path + "/attrs");
  if (resources3) {
    const schema3 = resource(resources3, "schemas/action/step/" + step.type + "/schema.json");
    const projected = step.type === "closeW" && !Object.keys(attrs).length ? Object.fromEntries(Object.entries(step).filter(([key2]) => key2 !== "attrs")) : step;
    metadataProjection(projected, { properties: schema3.configurations }, path, resources3);
  } else
    requireValue(step.type === "setvar", "DashboardResourceUnavailable", path);
  const target6 = (raw3) => {
    const v = exact(raw3, ["exprType", "valueType", "id", "type", "name"], [], path + "/variable");
    requireValue(v.exprType === "variable" && v.type === "expr" && typeof v.name === "string" && typeof v.valueType === "string" && (Array.isArray(page2.tempVars) && page2.tempVars.some((item3) => item3?.id === v.id || item3?.id === v.name && v.id === "__temp_" + v.name) || Array.isArray(page2.filterVars) && page2.filterVars.some((item3) => item3?.id === v.name && v.id === "__filter_" + v.name)), "DashboardActionTargetInvalid", path + "/variable");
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
          requireValue(Array.isArray(page2.tempVars) && page2.tempVars.some((v) => v?.id === part2.id || "__temp_" + v?.id === part2.id) || Array.isArray(page2.filterVars) && page2.filterVars.some((v) => "__filter_" + v?.id === part2.id), "DashboardActionTargetInvalid", path);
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
  const controls3 = new Set(controlTreeEntries(page2).map((e) => e.control.id));
  const previous = new Map(prior ? controlTreeEntries(prior).map((e) => [e.control.id, e.control]) : []);
  function validateList(raw3, before, prefix4, local, inherited) {
    if (!Array.isArray(raw3)) {
      requireValue(local && raw3 == null || equal3(raw3, before), "DashboardActionInvalid", prefix4);
      return inherited;
    }
    const actions2 = raw3;
    const available = /* @__PURE__ */ new Set([...inherited, ...actions2.map((a) => a?.id).filter(Boolean)]);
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
      a.steps.forEach((step, i) => validateStep(step, page2, path + "/steps/" + i, resources3, local, available));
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
  const visit = (nodes2, prefix4) => nodes2.forEach((raw3, i) => {
    const n = object(raw3, prefix4), p = prefix4 + "/" + i;
    for (const k of ["showCus", ...Array.isArray(n.conditions) && n.conditions.length ? ["left", "op"] : []])
      if (n[k] === null) {
        delete n[k];
        ignored.push(p + "/" + k);
      }
    if (Array.isArray(n.conditions) && n.conditions.length)
      visit(n.conditions, p + "/conditions");
  });
  visit(projection, path);
  compileViewFilterSchema(json2(resource(resources3, "schemas/data-filter/schema.json"))).validate(json2(projection));
  validateFilterDomain(value, source2.fields.map((f) => ({ fieldName: f.FieldName, type: f.Type, rules: JSON.parse(f.Rules) })), void 0, true);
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
  return [["rows", rows5], ["columns", columns], ["values", values3]].flatMap(([kind3, entries2]) => entries2.flatMap((entry, index2) => {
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
  }));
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
  const hasDimensionChart = analytics2.some(({ control }) => dimensionCharts.includes(String(control.type)));
  const documents = new Set(controlTreeEntries(page2).filter((e) => e.control.type === "document-library").map((e) => e.control.attrs?.data).map((d) => d?.list?.ListID));
  binding2(target6, source2, hasDimensionChart || analytics2.some(({ control }) => control.type === "summary"), hasDashboardDataList(page2), !!source2 && documents.has(source2.listId));
  const sources2 = new Map(source2 === null ? [] : [[source2.listId, source2]]);
  for (const additional of additionalSources) {
    object(additional, "additionalSources");
    binding2(target6, additional, true, hasDashboardDataList(page2), documents.has(additional.listId));
    requireValue(additional.proof === "McpListMetadata" && source2 !== null && additional.appId === source2.appId && !sources2.has(additional.listId), "DashboardSourceInvalid", "additionalSources");
    sources2.set(additional.listId, additional);
  }
  const sourceFor = (listId, path, error2 = "DashboardSourceInvalid") => {
    const selected = typeof listId === "string" ? sources2.get(listId) : void 0;
    requireValue(selected, sources2.size ? error2 : "DashboardSourceRequired", path);
    return selected;
  };
  requireValue(definition.Type === 103 && definition.ListID === target6.listSetId && definition.LayoutID === target6.pageId && typeof definition.IsDefault === "boolean" && typeof definition.IsItemPerm === "boolean" && Array.isArray(definition.LayoutInResources), "DashboardRootInvalid", "definition");
  const retainedAnalytics = baseline && equal3(analytics2.map((e) => e.control), dashboardAnalyticsEntries(baseline.LayoutView).map((e) => e.control));
  if (page2.exts.length && !(retainedAnalytics && equal3(page2.exts, baseline.LayoutView.exts))) {
    const extensions2 = new Map(analytics2.map(({ control }) => [control.id, control.exts]));
    for (const [index2, raw3] of page2.exts.entries()) {
      const { i } = object(raw3, "/LayoutView/exts/" + index2);
      requireValue(equal3(raw3, extensions2.get(i)), "DashboardAnalyticsRegistryInvalid", "/LayoutView/exts/" + index2);
      extensions2.delete(i);
    }
  }
  if ((analytics2.length || baseline) && page2.ReportIds !== void 0 && !(retainedAnalytics && equal3(page2.ReportIds, baseline.LayoutView.ReportIds))) {
    requireValue(equal3(page2.ReportIds, analytics2.map(({ control }) => control.id)), "DashboardAnalyticsRegistryInvalid", "/LayoutView/ReportIds");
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
    ...!baseline && { tempVars: page2.tempVars.map(({ id: id10 }) => ({ id: id10 })), filterVars: page2.filterVars.map(({ id: id10 }) => ({ id: id10 })) },
    ...page2.formAction && !equal3(page2.formAction, baseline?.LayoutView.formAction) ? { formAction: page2.formAction } : {}
  }, resource(resources3, "schemas/dashboard/form/schema.json"), "/LayoutView", resources3);
  const ignored = [], matrix2 = [];
  const knownRoot = ["ListID", "LayoutID", "Type", "Title", "LayoutView", "Ext2", "IsDefault", "IsItemPerm", "LayoutInResources"];
  for (const key2 of Object.keys(definition).filter((k) => !knownRoot.includes(k))) {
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
  for (const key2 of Object.keys(page2).filter((k) => !knownPage.includes(k))) {
    requireValue(baseline && equal3(page2[key2], baseline.LayoutView[key2]), "DashboardUnknownChange", "/LayoutView/" + key2);
    ignored.push("/LayoutView/" + key2);
  }
  const supported = ["container", "flex_grid", "heading", "icon", "collection", "data-list", "list-columns", "list-column", "dynamic-field", "codein"];
  const saved = new Map(baseline ? controlTreeEntries(baseline.LayoutView).map((e) => [e.control.id, e.control]) : []);
  const walk3 = (children3, prefix4, collectionSource) => children3.forEach((c, i) => {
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
        requireValue(Array.isArray(variables6) && variables6.some((v) => v?.id === name), "DashboardVariableInvalid", path + "/binding");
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
        const variable5 = title.variable.filter((token) => {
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
        const selected = source3.fields.find((f) => f.FieldName === Field);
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
          requireValue(typeof name === "string" && name.trim().length > 0 && typeof entry.SortByDesc === "boolean" && !seen.has(name) && (name === "ListDataID" || source3.fields.some((f) => f.FieldName === name)), "DashboardSortInvalid", path + "/data/sort/" + index2);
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
  const finish = (page3, explicit = false) => {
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
    requireValue(equal3(input2.controlIds, controlTreeEntries(input2.page).map((e) => e.control.id)), "DashboardControlIdentityInvalid", "controlIds");
    return finish(structuredClone(input2.page), true);
  }
  const source2 = input2.source;
  if (source2 === null) {
    let cursor = 0;
    const form3 = initializeCompleteDashboardForm(input2.title, null, input2.resources, () => {
      const id10 = input2.controlIds[cursor++];
      requireValue(id10, "DashboardControlIdentityInvalid", "controlIds");
      return id10;
    });
    requireValue(form3 && cursor === input2.controlIds.length, "DashboardTemplateInvalid", "placement/ids");
    return finish({ ...form3, actions: form3.actions ?? [] });
  }
  const numeric = source2.fields.find((f) => f.Type === "input_number");
  const section = structuredClone(resource(input2.resources, "samples/dashboard/layout/section-template-1-column.json"));
  const nodes2 = controlTreeEntries(section), content = nodes2.filter((e) => e.control.nv_label === "section_content_area");
  requireValue(content.length === 1 && input2.controlIds.length === nodes2.length + 1 + source2.fields.length + (numeric ? 2 : 0), "DashboardTemplateInvalid", "placement/ids");
  nodes2.forEach((e, i) => {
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
  coll.children = source2.fields.map((selected) => collectionFieldControl(input2.controlIds[next++], selected));
  const analytics2 = (numeric ? ["summary", "dashboard-chart"] : []).map((type2) => {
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
  const heading = nodes2.find((e) => e.control.nv_label === "section_title_text");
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
  const controlIndex = () => new Map(controlTreeEntries(definition.LayoutView, "/LayoutView").map(({ control, path }) => [control.id, { control, path }]));
  let entries2 = controlIndex();
  const controlIds = new Set(entries2.keys());
  const entry = (id10) => {
    const found = entries2.get(id10);
    requireValue(found, "DashboardControlIdentityInvalid", "controlId");
    return found;
  };
  const selectedField = (control, path, id10) => {
    let listId;
    if (control.type === "summary" || control.type === "dashboard-chart")
      listId = object(object(control.exts, "exts").attr, "attr").ListID;
    else {
      const collection = control.type === "collection" ? control : [...entries2.values()].find((e) => e.control.type === "collection" && path.startsWith(e.path + "/children/"))?.control;
      listId = object(object(collection?.attrs.data, "data").list, "list").ListID;
    }
    const source2 = [input2.source, ...input2.additionalSources ?? []].find((s) => s?.listId === listId);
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
      const siblings = new Map(children3.map((child2) => [child2.id, child2]));
      destination.children = edit.controlIds.map((id10) => {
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
      requireValue(Array.isArray(actions2) && actions2.filter((a) => a?.id === id10).length <= 1, "DashboardActionAmbiguous", "action/id");
      const index2 = actions2.findIndex((a) => a?.id === id10);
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
      const merge5 = (before, incoming) => Object.fromEntries(Object.entries({ ...before, ...incoming }).map(([key2, value]) => {
        const old = before[key2];
        return [key2, Object.hasOwn(incoming, key2) && value && old && typeof old === "object" && !Array.isArray(old) && typeof value === "object" && !Array.isArray(value) && key2 !== "codein-connection" && key2 !== "codein-script-param" ? merge5(old, value) : value];
      }));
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
  const tracksAnalytics = analytics2.length !== beforeAnalytics.length || definition.LayoutView.ReportIds !== void 0 || definition.LayoutView.exts.length || analytics2.some((e) => dimensionCharts.includes(String(e.control.type)));
  if (analytics2.length && tracksAnalytics && !equal3(analytics2.map((e) => e.control), beforeAnalytics.map((e) => e.control))) {
    definition.LayoutView.exts = analytics2.map((e) => structuredClone(json2(e.control.exts)));
    definition.LayoutView.ReportIds = analytics2.map((e) => text(e.control.id, "id"));
    paths2.add("/LayoutView/exts");
    paths2.add("/LayoutView/ReportIds");
  }
  const checked = validateDashboardPage(definition, input2.target, input2.source, input2.resources, b.definition, input2.additionalSources), diffPaths = diffViewPaths(json2(b.definition), json2(definition));
  requireValue(diffPaths.length > 0 && diffPaths.every((p) => [...paths2].some((a) => p === a || p.startsWith(a + "/"))), "DashboardDiffOutsideScope", "diff");
  const at6 = (root, path) => path.slice(1).split("/").reduce((v, key2) => v !== null && typeof v === "object" ? v[key2] : void 0, root);
  const changed3 = [...paths2].filter((path) => !equal3(at6(b.definition, path), at6(definition, path)));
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
    diff: changed3.map((path) => ({ path, ...at6(b.definition, path) === void 0 ? {} : { before: json2(at6(b.definition, path)) }, after: json2(at6(definition, path)) })),
    payloadRemoved: diffPaths.filter((path) => at6(b.definition, path) !== void 0 && at6(definition, path) === void 0)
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
    controlIds: controlTreeEntries(p.definition.LayoutView).map((e) => String(e.control.id)),
    resources: p.resources
  }) : prepareDashboardPageUpdate({ target: p.target, source: p.source, ...p.additionalSources && { additionalSources: p.additionalSources }, baseline: p.baseline, edits: p.edits, resources: p.resources });
  requireValue(equal3(p, expected), "DashboardCandidateDiffMismatch", "candidate");
}

// dist/core/domains/dashboard-page/native-save.js
var same6 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var variable = (name, valueType2) => ({ exprType: "variable", valueType: valueType2, id: "__temp_" + name, type: "expr", name });
function prepareDashboardNativeDomain(p, resources3) {
  assertJson(p);
  object(p, "construction");
  exact(p, p.kind === "DashboardSaveCreate" ? ["kind", "intent", "allocation", "components", "contract"] : ["kind", "intent", "title", "baselineRead", "confirmedCreate"], p.kind === "DashboardSaveUpdate" ? ["baselineParent", "edits"] : [], "construction");
  requireValue(p.kind === "DashboardSaveCreate" || p.kind === "DashboardSaveUpdate", "DashboardSaveConstructionInvalid", "kind");
  const i = p.intent;
  exact(i, ["create"], ["actionId", "filterPositive", "nativeActionStep", "stateExpression"], "intent");
  requireValue(i.filterPositive === void 0 || typeof i.filterPositive === "boolean", "DashboardSaveIntentInvalid", "filter");
  const base = prepareDashboardPage({ ...i.create, resources: resources3 });
  if (p.kind === "DashboardSaveUpdate" && p.edits !== void 0) {
    requireValue(i.create.page !== void 0 && i.actionId === void 0 && i.filterPositive === void 0 && i.nativeActionStep === void 0 && i.stateExpression === void 0, "DashboardSaveEditRequiresExplicitPage", "intent");
    requireValue(base.source === null || base.source.proof === "McpListMetadata", "DashboardSaveRealSourceRequired", "source");
    requireValue(Array.isArray(p.edits) && p.edits.length > 0 && p.edits.every((edit) => object(edit, "edit").kind !== "Title"), "DashboardSavePageEditsRequired", "edits");
    const changed3 = prepareDashboardPageUpdate({
      target: base.target,
      source: base.source,
      resources: resources3,
      ...base.additionalSources && { additionalSources: base.additionalSources },
      baseline: { definition: base.definition, proof: "OfflineFixture", sourceSchemaHash: base.source?.schemaHash ?? sha256(contentDigest(canonicalJson(null))) },
      edits: p.edits
    });
    return deepFreeze({
      base,
      page: changed3.definition.LayoutView,
      changedPaths: [...p.title === base.definition.Title ? [] : ["/Title"], "/LayoutInResources/0/Resource"]
    });
  }
  if (base.source === null || i.create.page !== void 0) {
    requireValue(!i.filterPositive && i.nativeActionStep === void 0 && i.stateExpression === void 0, "DashboardSaveIntentInvalid", "source/actions");
    const page3 = structuredClone(base.definition.LayoutView);
    const analytics2 = dashboardAnalyticsEntries(page3);
    if (analytics2.some(({ control }) => !["summary", "dashboard-chart"].includes(String(control.type)))) {
      requireValue(base.source?.proof === "McpListMetadata", "DashboardSaveRealSourceRequired", "source");
      page3.exts = analytics2.map(({ control }) => {
        assertJson(control.exts);
        return control.exts;
      });
      page3.ReportIds = analytics2.map(({ control }) => control.id);
    }
    return deepFreeze({ base, page: page3, changedPaths: p.kind === "DashboardSaveCreate" ? ["/"] : ["/Title"] });
  }
  requireValue(base.source.proof === "McpListMetadata", "DashboardSaveRealSourceRequired", "source");
  requireValue(typeof i.actionId === "string", "DashboardSaveIntentInvalid", "actionId");
  const page2 = structuredClone(base.definition.LayoutView);
  page2.attrs = { container: { cw: "2", padding: [null, { top: "--sp--s0", right: "--sp--s0", bottom: "--sp--s0", left: "--sp--s0" }] } };
  const nodes2 = controlTreeEntries(page2).map((e) => ({ ...e, control: e.control })), section = nodes2.find((e) => e.control.nv_label === "1_columns_section")?.control ?? page2.children[0];
  const title = nodes2.find((e) => e.control.nv_label === "section_title_text").control;
  const head = object(object(title.attrs.headc, "headc").title, "title");
  head.value = "Click for local state";
  head.variable = [{ type: "str", value: "Local state: " }, variable("t24State", "text")];
  if (i.stateExpression !== void 0) {
    requireValue(i.stateExpression === "SingleVariable", "DashboardSaveIntentInvalid", "stateExpression");
    head.variable = [variable("t24State", "text")];
  }
  page2.tempVars = [{ id: "t24State" }, { id: "t24Sum" }];
  page2.actions = [structuredClone(createDashboardSetVariableAction(i.actionId, "t24State", "clicked"))];
  section.attrs["action-type"] = "1";
  section.attrs.control_action = i.actionId;
  const coll = nodes2.find((e) => e.control.type === "collection").control;
  if (i.filterPositive)
    object(coll.attrs.data, "data").filter = [{ key: String(coll.id), pre: "and", left: base.source.fields.find((f) => f.Type === "input_number")?.FieldName ?? "", op: "3", right: "0", showCus: true }];
  if (i.filterPositive)
    prepareDashboardPageUpdate({ target: base.target, source: base.source, resources: resources3, baseline: { definition: base.definition, sourceSchemaHash: base.source.schemaHash, proof: "OfflineFixture" }, edits: [{ kind: "CollectionFilter", controlId: coll.id, value: object(coll.attrs.data, "data").filter }] });
  const reports = nodes2.filter((e) => e.control.type === "summary" || e.control.type === "dashboard-chart");
  page2.exts = reports.map(({ control: c }) => {
    const ex = structuredClone(object(c.exts, "exts")), a = object(ex.attr, "attr"), settings3 = object(a.settings, "settings");
    const f = base.source.fields.find((f2) => f2.Type === "input_number");
    a.list = { AppID: base.source.appId, ListSetID: base.source.listSetId, ListID: base.source.listId, Type: 1 };
    a.source = "1";
    settings3.values = [{ fieldName: f.FieldName, fieldType: f.FieldType, type: f.Type, label: f.DisplayName, func: "SUM", id: f.FieldName + (c.type === "summary" ? "" : "_SUM"), attr: { displayLabel: true, readonly: true } }];
    if (c.type === "summary") {
      c.attrs.prefix = { value: f.DisplayName + " SUM: " };
      c.attrs.save_var = variable("t24Sum", "number");
    } else
      a.scaleRange = { start: 0, end: 300 };
    assertJson(ex);
    c.exts = ex;
    return ex;
  });
  page2.ReportIds = reports.map((e) => e.control.id);
  validateControlIds(page2);
  validateControlIds({ children: [{ id: i.actionId, type: "action" }] });
  requireValue(!nodes2.some((e) => e.control.id === i.actionId), "DashboardSaveActionIdCollision", "id");
  validateDashboardActions(page2);
  object(page2.actions[0].steps[0].attrs.setvar_var, "setvar_var").id = "__temp_t24State";
  if (i.nativeActionStep !== void 0) {
    requireValue(i.nativeActionStep === true, "DashboardSaveIntentInvalid", "nativeActionStep");
    const step = page2.actions[0].steps[0];
    step.name = "Set local state";
    step.condition = [{ type: "bool", value: true }];
    step.continue = true;
    step.attrs.setvar_multi = false;
  }
  const changedPaths = p.kind === "DashboardSaveCreate" ? ["/"] : ["/Title", ...i.filterPositive || i.nativeActionStep || i.stateExpression ? ["/LayoutInResources/0/Resource"] : []];
  return deepFreeze({ base, page: page2, changedPaths });
}
function checkedDashboardNativeSaveInput(input2) {
  assertJson(input2);
  exact(input2, ["objectKind", "operation", "target", "parentApp", "definition", "preparation", "publication", "resourceRelease", "nativeFactsHash", "allowedScopes", "resources", "changedPaths", "references"], [], "input");
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  const t = input2.target, d = input2.definition;
  exact(t, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "pageId"], [], "target");
  const domain = prepareDashboardNativeDomain(d.construction, input2.resources);
  const { kind: kind3, workspaceId, appId, ...target6 } = t;
  requireValue(input2.objectKind === "Dashboard" && kind3 === "Dashboard" && d.kind === "NativeDashboardSaveCandidate" && same6(target6, d.target) && same6(target6, domain.base.target) && input2.operation === (d.construction.kind === "DashboardSaveCreate" ? "Create" : "Update") && d.operation === input2.operation && input2.parentApp.applicationId === t.applicationId && input2.parentApp.workspaceId === workspaceId && input2.parentApp.appId === appId && (domain.base.source === null || domain.base.source.appId === appId) && input2.publication.parameters.appId === appId && same6(input2.preparation, domain) && same6(d.domain, domain) && same6(input2.changedPaths, domain.changedPaths) && same6(input2.references, []) && d.saveContractHash === dashboardSaveContractHash && d.nativeSubmit === (d.construction.kind === "DashboardSaveCreate" || d.construction.edits === void 0), "DashboardSaveInputMismatch", "input");
  return deepFreeze(structuredClone(input2));
}

// dist/core/domains/dashboard-page/execution.js
var same7 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkDashboardExecutionTarget(target6, operation, nativeSave = false) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "pageId"], [], "target");
  text(target6.workspaceId, "workspaceId");
  for (const id10 of [target6.applicationId, target6.listSetId, target6.pageId])
    int64(id10);
  requireValue(target6.kind === "Dashboard" && (operation === "Update" || nativeSave && operation === "Create") && Number.isInteger(target6.appId) && target6.appId >= 1 && target6.appId <= 999, "DashboardExecutionTargetMismatch", "target");
}
function checkedDashboardExecutionInput(value) {
  assertJson(value);
  object(value, "input");
  object(value.definition, "definition");
  if (value.definition.kind === "NativeDashboardSaveCandidate")
    return checkedDashboardNativeSaveInput(value);
  const input2 = value;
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
  checkDashboardExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  object(input2.preparation, "preparation");
  validateOfflineDashboardCandidate(input2.preparation);
  const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target6 } = input2.target;
  requireValue(input2.objectKind === "Dashboard" && input2.operation === "Update" && input2.preparation.operation === "Update" && input2.definition.kind === "NativeDashboardUpdateCandidate" && same7(input2.preparation.target, target6) && same7(input2.definition.target, target6) && same7(input2.resources, input2.preparation.resources) && input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId && (input2.preparation.source === null || input2.preparation.source.appId === input2.target.appId), "DashboardExecutionBindingMismatch", "input");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same7(input2.changedPaths, input2.preparation.diff.map((d) => d.path)) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "DashboardExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/domains/data-report/parent.js
function dataReportOutputLayout(fields2) {
  return { layout: fields2.map((field3, index2) => ({
    DisplayName: field3.DisplayName,
    FieldName: field3.FieldName,
    FieldID: field3.FieldID,
    Show: true,
    Order: index2 + 1,
    Type: field3.Type,
    Mobile: 0,
    Rules: field3.Rules
  })), sort: [], query: [], filter: [] };
}
function validateOutputColumns(definition, readNumberDefaults, readDefaultsByField) {
  const defaults2 = definition.views.filter((v) => v.IsDefault);
  requireValue(defaults2.length === 1 && defaults2[0].Type === 0, "DataReportParentDisplayInvalid", "views");
  const columns = object(defaults2[0].LayoutView, "LayoutView").layout;
  requireValue(Array.isArray(columns) && columns.length === definition.fields.length, "DataReportParentDisplayInvalid", "layout");
  definition.fields.forEach((f, i) => {
    const c = object(columns[i], "column");
    const defaults3 = readDefaultsByField?.[f.FieldID] ?? readNumberDefaults;
    requireValue(c.FieldID === f.FieldID && c.FieldName === f.FieldName && c.Type === f.Type && c.DisplayName === f.DisplayName && c.Show === true && c.Order === i + 1 && (canonicalJson(c.Rules) === canonicalJson(f.Rules) || defaults3 !== void 0 && f.FieldType === "Decimal" && canonicalJson(c.Rules) === "{}" && canonicalJson(f.Rules) === canonicalJson(defaults3)), "DataReportParentDisplayInvalid", "layout/" + i);
  });
}
function prepareDataReportParentDomain(preparation, resources3) {
  assertJson(preparation);
  object(preparation, "construction");
  if (preparation.kind === "DataReportParentRename") {
    exact(preparation, ["kind", "target", "source", "baseline", "name"], [], "construction");
    exact(preparation.baseline, ["definition", "carrier", "sourceSchemaHash"], [], "baseline");
    const p2 = prepareDataReportUpdate({
      target: preparation.target,
      source: preparation.source,
      baseline: { definition: preparation.baseline.definition, sourceSchemaHash: preparation.baseline.sourceSchemaHash, proof: "OfflineFixture" },
      edits: [{ kind: "Name", value: preparation.name }],
      resources: resources3
    });
    validateOfflineDataReportCandidate(p2);
    validateOutputColumns(p2.definition);
    return p2;
  }
  requireValue(preparation.kind === "DataReportParentCreate", "DataReportParentConstructionInvalid", "kind");
  exact(preparation, ["kind", "input", "display"], [], "construction");
  exact(preparation.display, ["title", "url"], [], "display");
  exact(preparation.input, ["target", "source", "name", "description", "nodeIds", "flowIds", "selections", "fieldIds", "viewId"], [], "input");
  text(preparation.display.title, "display/title");
  requireValue(/^[a-z][a-z0-9-]{0,63}$/.test(text(preparation.display.url, "display/url")), "DataReportDisplayUrlInvalid", "display/url");
  const base = prepareDataReport({ ...preparation.input, resources: resources3 });
  validateOfflineDataReportCandidate(base);
  const p = structuredClone(base), view3 = p.definition.views[0];
  view3.Title = preparation.display.title;
  view3.Ext1 = { Url: preparation.display.url };
  view3.LayoutView = dataReportOutputLayout(p.definition.fields);
  view3.Read = {};
  validateDataReport(p.definition, p.target, p.source, resources3, p.definition);
  validateOutputColumns(p.definition);
  p.diff = [{ path: "/DataReport", after: p.definition }];
  return deepFreeze(p);
}
function validateDataReportParentDomain(preparation, domain) {
  assertJson(domain);
  const rebuilt = prepareDataReportParentDomain(preparation, domain.resources);
  requireValue(canonicalJson(rebuilt) === canonicalJson(domain), "DataReportParentDomainMismatch", "domain");
}

// dist/core/domains/data-report/draft.js
function validateDataReportDraftResources(resources3) {
  validateDataReportResources(resources3);
  return [...resources3];
}
function prepareDataReportDraftDomain(construction, resources3) {
  const original = validateDataReportDraftResources(resources3);
  const input2 = construction.input;
  const base = input2.kind === "DataReportParentCreate" ? prepareDataReportParentDomain(input2, original) : prepareDataReportUpdate({
    target: input2.target,
    source: input2.source,
    baseline: {
      definition: input2.baseline.definition,
      sourceSchemaHash: input2.baseline.sourceSchemaHash,
      proof: "OfflineFixture"
    },
    edits: [{ kind: "Name", value: input2.name }],
    resources: original
  });
  const p = structuredClone(base);
  const readDefaults = input2.kind === "DataReportParentRename" ? Object.fromEntries(p.matrix.map((row) => {
    const field3 = p.source.fields.find((field4) => field4.FieldID === row.sourceFieldId);
    return [row.targetFieldId, JSON.parse(field3.Rules)];
  })) : void 0;
  validateOutputColumns(p.definition, void 0, readDefaults);
  requireValue(construction.kind === "DataReportDraftCreate" && construction.input.kind === "DataReportParentCreate" || construction.kind === "DataReportDraftRename" && construction.input.kind === "DataReportParentRename", "DataReportDraftConstructionInvalid", "construction");
  if (construction.kind === "DataReportDraftCreate") {
    for (const v of p.definition.views) {
      v.IsItemPerm = false;
      v.Read = [];
    }
    p.diff = [{ path: "/DataReport", after: p.definition }];
  }
  requireValue(p.definition.listInfo.IsItemPerm === true && p.definition.views.every((v) => v.IsItemPerm === false && canonicalJson(v.Read) === "[]"), "DataReportDraftPermissionMismatch", "permissions");
  validateDataReport(p.definition, p.target, p.source, original, p.definition);
  return deepFreeze(p);
}

// dist/core/domains/data-report/execution.js
var same8 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkDataReportExecutionTarget(target6, operation) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "reportId"], [], "target");
  text(target6.workspaceId, "workspaceId");
  for (const id10 of [target6.applicationId, target6.listSetId, target6.reportId])
    int64(id10);
  requireValue(target6.kind === "DataReport" && operation === "Update" && Number.isInteger(target6.appId) && target6.appId >= 1 && target6.appId <= 999, "DataReportExecutionTargetMismatch", "target");
}
function checkDataReportParentExecutionTarget(target6, operation) {
  requireValue(["Create", "Update"].includes(operation), "DataReportExecutionTargetMismatch", "operation");
  checkDataReportExecutionTarget(target6, "Update");
}
function checkedDataReportExecutionInput(input2) {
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
  object(input2.definition, "definition");
  if (["DataReportParentCandidate", "NativeDataReportDraftCandidate"].includes(input2.definition.kind))
    checkDataReportParentExecutionTarget(input2.target, input2.operation);
  else
    checkDataReportExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.preparation, "preparation");
  const parent = ["DataReportParentCandidate", "NativeDataReportDraftCandidate"].includes(input2.definition.kind);
  if (input2.definition.kind === "NativeDataReportDraftCandidate") {
    requireValue(same8(prepareDataReportDraftDomain(input2.definition.construction, input2.resources), input2.preparation) && same8(input2.definition.domain, input2.preparation), "DataReportDraftDomainMismatch", "preparation");
  } else if (input2.definition.kind === "DataReportParentCandidate") {
    requireValue(input2.definition.nativeSubmit === false && input2.definition.formalIdentity === null && input2.definition.saveSemantics === "Unconfirmed" && same8(input2.definition.domain, input2.preparation), "DataReportParentCandidateMismatch", "definition");
    validateDataReportParentDomain(input2.definition.construction, input2.preparation);
  } else
    validateOfflineDataReportCandidate(input2.preparation);
  const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target6 } = input2.target;
  requireValue(input2.objectKind === "DataReport" && input2.operation === input2.preparation.operation && input2.operation === input2.definition.operation && (parent || input2.operation === "Update" && input2.definition.kind === "NativeDataReportUpdateCandidate") && same8(input2.preparation.target, target6) && same8(input2.definition.target, target6) && same8(input2.resources, input2.preparation.resources) && input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId && input2.preparation.source.appId === input2.target.appId, "DataReportExecutionBindingMismatch", "input");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same8(input2.changedPaths, input2.preparation.diff.map((d) => d.path)) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "DataReportExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/native-object-schema.js
function nativeObjectSchema(schema3) {
  assertJson(schema3, "schema");
  const copy = structuredClone(schema3);
  function visit(node2) {
    if (node2 === null || typeof node2 !== "object" || Array.isArray(node2))
      return;
    delete node2.displayRuleType;
    for (const keyword of ["additionalProperties", "unevaluatedProperties"])
      if (Object.hasOwn(node2, keyword))
        node2[keyword] = true;
    for (const keyword of ["properties", "patternProperties", "$defs", "definitions", "dependentSchemas", "dependencies"]) {
      const map = node2[keyword];
      if (map !== null && typeof map === "object" && !Array.isArray(map))
        Object.values(map).forEach(visit);
    }
    for (const keyword of ["items", "additionalItems", "contains", "not", "if", "then", "else", "propertyNames", "contentSchema"]) {
      const child2 = node2[keyword];
      if (Array.isArray(child2))
        child2.forEach(visit);
      else
        visit(child2);
    }
    for (const keyword of ["allOf", "anyOf", "oneOf", "prefixItems"])
      if (Array.isArray(node2[keyword]))
        node2[keyword].forEach(visit);
  }
  visit(copy);
  return copy;
}

// dist/core/domains/workflow/variable-schema.js
var WORKFLOW_VARIABLE_SCHEMA = "schemas/workflow/variables/schema.json";
var record2 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function schema(resources3) {
  const document = requireFixedResource(resources3, WORKFLOW_VARIABLE_SCHEMA, "Schema");
  return nativeObjectSchema(JSON.parse(document.content));
}
function normalizeWorkflowLookupValues(variables6) {
  assertJson(variables6);
  const copy = structuredClone(variables6);
  if (!record2(copy) || !Array.isArray(copy.listref))
    return copy;
  for (const list5 of copy.listref) {
    if (!record2(list5) || !Array.isArray(list5.fields))
      continue;
    for (const field3 of list5.fields) {
      if (!record2(field3) || field3.type !== "lookup" || typeof field3.value !== "string")
        continue;
      try {
        const value = JSON.parse(field3.value);
        assertJson(value);
        field3.value = value;
      } catch (error2) {
        if (!(error2 instanceof SyntaxError))
          throw error2;
      }
    }
  }
  return copy;
}
function evaluateNativeWorkflowVariableSchema(variables6, resources3) {
  return compileNativeJsonSchema(schema(resources3)).evaluateHierarchy(normalizeWorkflowLookupValues(variables6));
}

// dist/core/domains/workflow/variables.js
function workflowIdentifier(value, path) {
  const id10 = text(value, path);
  requireValue(id10.length <= 100 && /\S/.test(id10), "InvalidWorkflowIdentifier", path);
  return id10;
}
function unique2(values3, path) {
  const ids = /* @__PURE__ */ new Set();
  for (const value of values3) {
    const id10 = workflowIdentifier(value.id, path);
    requireValue(!ids.has(id10), "DuplicateWorkflowVariable", path);
    ids.add(id10);
  }
}
function validateWorkflowVariableRegistryIdentities(value) {
  unique2(value.basic, "basic");
  unique2(value.listref, "listref");
  unique2(value.filter, "filter");
  unique2(value.tempVars, "tempVars");
  for (const list5 of value.listref)
    unique2(list5.fields, "listref/" + list5.id + "/fields");
}
function validateWorkflowVariables(value, _preserveExtensions = false, resources3) {
  requireValue(resources3, "MissingWorkflowVariableSchema", "resources");
  assertJson(value);
  const result2 = evaluateNativeWorkflowVariableSchema(value, resources3);
  requireValue(result2.valid, "workflow_variable_invalid", [...new Set(getNativeSchemaLeafIssues(result2))].slice(0, 20).join("; "));
  validateWorkflowVariableRegistryIdentities(value);
  const lists = new Set(value.listref.map((list5) => list5.id));
  for (const variable5 of value.basic)
    if (["dict", "list"].includes(variable5.type))
      requireValue(lists.has(String(variable5.value)), "DanglingListReference", variable5.id);
  for (const list5 of value.listref) {
    requireValue(value.basic.some((variable5) => ["dict", "list"].includes(variable5.type) && variable5.value === list5.id), "UnreferencedListDefinition", list5.id);
  }
}

// dist/core/domains/workflow/task-outcome-expression.js
function attributes2(html) {
  const tag = /^<input\s+([^<>]+?)\s*\/?>$/i.exec(html.trim());
  if (!tag)
    return;
  const attrs = /* @__PURE__ */ new Map();
  const token = /([\w-]+)="((?<=data=")\$\{"[^<>]*?\}|[^"]*)"(?:\s+|$)/y;
  while (token.lastIndex < tag[1].length) {
    const match = token.exec(tag[1]);
    if (!match || attrs.has(match[1]))
      return;
    attrs.set(match[1], match[2].replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"));
  }
  return attrs;
}
function taskOutcomeSourceId(html) {
  const data2 = html && attributes2(html)?.get("data");
  if (!data2?.startsWith("$"))
    return null;
  try {
    const ref = JSON.parse(data2.slice(1));
    const id10 = ref?.param?.defid;
    return ref?.type === "task" && ref.prop === "Outcome" && typeof id10 === "string" && id10.trim() ? id10 : null;
  } catch {
    return null;
  }
}
function taskOutcomeConstant(html) {
  const value = html && attributes2(html)?.get("data");
  return value === "Approved" || value === "Rejected" || value === "Completed" ? value : null;
}
function matchesTaskOutcome(left, right, taskId, expected) {
  const constant = attributes2(right);
  return constant?.get("data") === expected && constant.get("value") === "Task outcome:" + expected && taskOutcomeSourceId(left) === taskId;
}

// dist/core/domains/workflow/topology.js
var stencil = (node2) => node2?.stencil?.id ?? "";
var str = (value) => typeof value === "string" ? value : void 0;
var array = (value) => Array.isArray(value) ? value : [];
function workflowGraphElements(nodes2) {
  return nodes2.flatMap((node2) => [node2, ...workflowGraphElements(array(node2.children))]);
}
function reachable(roots, flows) {
  const targets = /* @__PURE__ */ new Map();
  for (const flow of flows)
    if (flow.source?.id && flow.target?.id)
      targets.set(flow.source.id, [...targets.get(flow.source.id) ?? [], flow.target.id]);
  const found = /* @__PURE__ */ new Set(), pending = [...roots];
  for (let i = 0; i < pending.length; i++) {
    const id10 = pending[i];
    if (found.has(id10))
      continue;
    found.add(id10);
    pending.push(...targets.get(id10) ?? []);
  }
  return found;
}
function taskOutcome(conditions) {
  for (const value of conditions) {
    const row = value, left = str(row.left), right = str(row.right);
    if (row.op !== "s.=" || row.group !== "string" || !left || !right || !left.includes("&quot;type&quot;:&quot;task&quot;") || !left.includes("&quot;prop&quot;:&quot;Outcome&quot;"))
      continue;
    const decoded = right.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
    for (const outcome of ["Approved", "Rejected", "Completed"])
      if (decoded.includes('data="'.concat(outcome, '"')))
        return outcome;
  }
  return void 0;
}
function evaluateWorkflowTopology(elements2, aliasesById = {}, requiredNodeTypes = []) {
  assertJson(elements2);
  const errors = [], descendants = workflowGraphElements(elements2), ids = descendants.map((n) => n.id ?? "");
  const alias2 = (id10) => aliasesById[id10] ?? id10;
  if (ids.some((id10) => !id10.trim()))
    errors.push("Every graph element must have a non-empty id.");
  if (new Set(ids).size !== ids.length)
    errors.push("Graph element ids must be unique.");
  for (const element14 of descendants) {
    if (!element14.resourceid?.trim())
      errors.push("Graph element '".concat(element14.id, "' must have a non-empty resourceid."));
    else if (element14.id !== element14.resourceid)
      errors.push("Graph element '".concat(element14.id, "' must use the same id and resourceid."));
  }
  if (errors.length)
    return { valid: false, errors };
  const nodes2 = elements2.filter((n) => stencil(n) !== "SequenceFlow"), flows = elements2.filter((n) => stencil(n) === "SequenceFlow");
  const nodesById = new Map(nodes2.map((n) => [n.id, n])), flowsById = new Map(flows.map((n) => [n.id, n]));
  if (!nodes2.length)
    errors.push("The graph must contain at least one workflow node.");
  for (const start of nodes2.filter((n) => stencil(n) === "StartNoneEvent"))
    if (flows.some((f) => f.target?.id === start.id))
      errors.push("StartNoneEvent '".concat(alias2(start.id), "' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent."));
  for (const flow of flows) {
    const source2 = flow.source?.id, target6 = flow.target?.id;
    if (!source2 || !nodesById.has(source2))
      errors.push("SequenceFlow '".concat(flow.id, "' has an invalid source."));
    else if (!nodesById.get(source2).outgoing?.some((r) => r.id === flow.id))
      errors.push("SequenceFlow '".concat(flow.id, "' is missing from its source outgoing references."));
    if (!target6 || !nodesById.has(target6))
      errors.push("SequenceFlow '".concat(flow.id, "' has an invalid target."));
    else if (!nodesById.get(target6).incoming?.some((r) => r.id === flow.id))
      errors.push("SequenceFlow '".concat(flow.id, "' is missing from its target incoming references."));
    const conditions = array(flow.properties.conditioninfo), keys = conditions.filter((c) => c && typeof c === "object").map((c) => str(c.key));
    if (keys.some((k) => !k?.trim()) || new Set(keys).size !== keys.length)
      errors.push("SequenceFlow '".concat(flow.id, "' condition keys must be nonempty and unique."));
    conditions.forEach((condition, i) => {
      for (const operand2 of ["left", "right"])
        if (typeof condition[operand2] === "string" && !condition[operand2].trim())
          errors.push("SequenceFlow '".concat(flow.id, "' conditioninfo[").concat(i, "].").concat(operand2, " must be populated through workflow_nodes_delegate_expression."));
    });
  }
  const pairs = /* @__PURE__ */ new Map();
  for (const flow of flows)
    if (flow.source?.id && flow.target?.id) {
      const key2 = JSON.stringify([flow.source.id, flow.target.id]);
      pairs.set(key2, [...pairs.get(key2) ?? [], flow]);
    }
  for (const pair of pairs.values())
    if (pair.length > 1)
      errors.push("SequenceFlows '".concat(pair.map((n) => alias2(n.id)).sort().join("', '"), "' connect the same source and target. Two workflow nodes may have at most one directed SequenceFlow between them."));
  for (const node2 of nodes2) {
    for (const reference of node2.incoming ?? [])
      if (!flowsById.has(reference.id) || flowsById.get(reference.id).target?.id !== node2.id)
        errors.push("Node '".concat(node2.id, "' has an invalid incoming reference '").concat(reference.id, "'."));
    for (const reference of node2.outgoing ?? []) {
      const root = flowsById.get(reference.id), child2 = array(node2.children).find((n) => stencil(n) === "SequenceFlow" && n.id === reference.id && n.source?.id === node2.id && n.source?.port === "start");
      if (!(root?.source?.id === node2.id || stencil(node2) === "LoopBody" && child2))
        errors.push("Node '".concat(node2.id, "' has an invalid outgoing reference '").concat(reference.id, "'."));
    }
  }
  const positions = /* @__PURE__ */ new Map();
  for (const node2 of nodes2) {
    if (!node2.position || node2.position.x === void 0 || node2.position.y === void 0) {
      errors.push("Node '".concat(alias2(node2.id), "' has no position."));
      continue;
    }
    const key2 = JSON.stringify([node2.position.x, node2.position.y]);
    positions.set(key2, [...positions.get(key2) ?? [], node2]);
  }
  for (const group2 of [...positions.values()].filter((g) => g.length > 1).sort((a, b) => a[0].position.x - b[0].position.x || a[0].position.y - b[0].position.y))
    errors.push("Workflow nodes '".concat(group2.map((n) => alias2(n.id)).sort().join("', '"), "' share position (").concat(group2[0].position.x, ", ").concat(group2[0].position.y, ")."));
  for (const task2 of nodes2.filter((n) => ["CandidateTask", "MultiAssignmentTask"].includes(stencil(n)))) {
    const type2 = task2.properties.tasktype ?? task2.properties["tasktype "];
    if (!["approve", "complete"].includes(String(type2)))
      continue;
    const outgoing = flows.filter((f) => f.source?.id === task2.id);
    for (const flow of outgoing) {
      const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
      if (type2 === "approve" && outgoing.length === 1 && outcome === void 0 && !conditions.length)
        continue;
      const compatible = type2 === "approve" ? ["Approved", "Rejected"].includes(outcome ?? "") : outcome === "Completed";
      const matching = conditions.some((c) => c.op === "s.=" && c.group === "string" && typeof c.left === "string" && typeof c.right === "string" && matchesTaskOutcome(c.left, c.right, task2.id, outcome ?? ""));
      if (!compatible || !matching)
        errors.push("Outgoing SequenceFlow '".concat(alias2(flow.id), "' from ").concat(stencil(task2), " '").concat(alias2(task2.id), "' with tasktype '").concat(type2, "' must contain an s.=/string condition comparing that task's Outcome with the explicit business taskOutcome ").concat(type2 === "approve" ? "Approved or Rejected." : "Completed."));
    }
  }
  for (const flow of flows) {
    const source2 = nodesById.get(flow.source?.id ?? ""), target6 = nodesById.get(flow.target?.id ?? "");
    if (source2 && target6 && ["CandidateTask", "MultiAssignmentTask"].includes(stencil(source2)) && stencil(target6) === "EndRejectEvent" && (source2.properties.tasktype ?? source2.properties["tasktype "]) === "approve" && taskOutcome(array(flow.properties.conditioninfo)) !== "Rejected")
      errors.push("SequenceFlow '".concat(alias2(flow.id), "' targets EndRejectEvent directly from task '").concat(alias2(source2.id), "', so an approval task route must use taskOutcome Rejected."));
  }
  for (const task2 of nodes2.filter((n) => ["CandidateTask", "MultiAssignmentTask"].includes(stencil(n)))) {
    const groups = /* @__PURE__ */ new Map();
    for (const flow of flows.filter((f) => f.source?.id === task2.id)) {
      const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
      if (conditions.length === 1 && outcome)
        groups.set(outcome, [...groups.get(outcome) ?? [], flow]);
    }
    for (const [outcome, group2] of groups)
      if (group2.length > 1)
        errors.push("Task '".concat(alias2(task2.id), "' has multiple SequenceFlows '").concat(group2.map((n) => alias2(n.id)).sort().join("', '"), "' gated only by the same taskOutcome ").concat(outcome, ". Add distinct business conditions or keep only one route. If one route represents rejection, create the source with tasktype 'approve' and use taskOutcome Rejected."));
  }
  const ordinary = reachable(nodes2.filter((n) => stencil(n) === "StartNoneEvent").map((n) => n.id), flows);
  for (const signal of nodes2.filter((n) => stencil(n) === "SignalEvent")) {
    const branch = reachable([signal.id], flows), shared = [...branch].filter((id10) => ordinary.has(id10)).map(alias2).sort();
    if (shared.length)
      errors.push("SignalEvent branch '".concat(alias2(signal.id), "' shares node(s) '").concat(shared.join("', '"), "' with an ordinary StartNoneEvent branch. SignalEvent branches must be independent and may not merge into ordinary branches."));
    const ends2 = [...branch].filter((id10) => id10 !== signal.id && ["EndNoneEvent", "EndRejectEvent"].includes(stencil(nodesById.get(id10)))).map(alias2).sort();
    if (ends2.length)
      errors.push("SignalEvent branch '".concat(alias2(signal.id), "' reaches end event(s) '").concat(ends2.join("', '"), "'. SignalEvent branches must terminate naturally at their final business node without EndNoneEvent or EndRejectEvent."));
  }
  const ends = /* @__PURE__ */ new Map();
  for (const node2 of nodes2.filter((n) => stencil(n) === "EndNoneEvent")) {
    const behavior = Object.fromEntries(Object.entries(node2.properties).filter(([name]) => name !== "documentation").sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
    const key2 = JSON.stringify(behavior);
    ends.set(key2, [...ends.get(key2) ?? [], node2]);
  }
  for (const group2 of ends.values())
    if (group2.length > 1)
      errors.push("Equivalent normal end nodes '".concat(group2.map((n) => alias2(n.id)).sort().join("', '"), "' are redundant. Route their incoming SequenceFlows to one shared EndNoneEvent and remove the other end nodes."));
  const loops = nodes2.filter((n) => stencil(n) === "Loop"), bodies = nodes2.filter((n) => stencil(n) === "LoopBody"), paired = /* @__PURE__ */ new Map();
  const connectors = (business, connections) => {
    const selected = business.filter((n) => stencil(n) === "Connector").sort((a, b) => alias2(a.id) < alias2(b.id) ? -1 : alias2(a.id) > alias2(b.id) ? 1 : 0);
    for (const node2 of selected)
      if (connections.filter((f) => f.target?.id === node2.id).length < 2)
        errors.push("Connector '".concat(alias2(node2.id), "' must merge at least two incoming SequenceFlows."));
    for (const node2 of selected)
      if (!connections.some((f) => f.source?.id === node2.id))
        errors.push("Connector '".concat(alias2(node2.id), "' must have at least one outgoing SequenceFlow; it cannot be a terminal or no-op placeholder."));
  };
  for (const loop of loops) {
    const ref = str(loop.bodyRef);
    if (!ref?.trim() || !bodies.some((n) => n.id === ref)) {
      errors.push("Loop '".concat(alias2(loop.id), "' bodyRef must reference a top-level LoopBody node."));
      continue;
    }
    if (paired.has(ref))
      errors.push("LoopBody '".concat(alias2(ref), "' is referenced by both Loop '").concat(paired.get(ref), "' and Loop '").concat(alias2(loop.id), "'. Each LoopBody may be paired with exactly one Loop."));
    else
      paired.set(ref, alias2(loop.id));
  }
  for (const body of bodies) {
    if (!paired.has(body.id))
      errors.push("LoopBody '".concat(alias2(body.id), "' must be referenced by exactly one Loop.bodyRef."));
    const children3 = array(body.children), business = children3.filter((n) => stencil(n) !== "SequenceFlow"), connections = children3.filter((n) => stencil(n) === "SequenceFlow");
    if (!business.length)
      errors.push("LoopBody '".concat(alias2(body.id), "' must contain at least one child business node."));
    for (const child2 of workflowGraphElements(children3)) {
      if (["EndNoneEvent", "EndRejectEvent"].includes(stencil(child2)))
        errors.push("LoopBody '".concat(alias2(body.id), "' children must not contain End Events."));
      if (stencil(child2) === "StartNoneEvent")
        errors.push("LoopBody '".concat(alias2(body.id), "' children must not contain StartNoneEvent; the LoopBody is the entry node."));
      if (["Loop", "LoopBody"].includes(stencil(child2)))
        errors.push("LoopBody '".concat(alias2(body.id), "' children must not contain nested ").concat(stencil(child2), " nodes."));
    }
    if (business.length && !connections.some((f) => f.source?.id === body.id && business.some((n) => n.id === f.target?.id)))
      errors.push("LoopBody '".concat(alias2(body.id), "' must start its child workflow with a SequenceFlow from the LoopBody to a child business node."));
    const childIds = new Set(business.map((child2) => child2.id));
    for (const flow of connections) {
      if (!(flow.source?.id === body.id || childIds.has(flow.source?.id ?? "")) || !childIds.has(flow.target?.id ?? ""))
        errors.push("LoopBody '".concat(alias2(body.id), "' SequenceFlow '").concat(alias2(flow.id), "' must stay inside its loop body."));
    }
    const reachableChildren = reachable([body.id], connections);
    for (const child2 of business)
      if (!reachableChildren.has(child2.id))
        errors.push("LoopBody '".concat(alias2(body.id), "' child '").concat(alias2(child2.id), "' must be reachable from the loop body entry."));
    connectors(business, connections);
    for (const flow of connections.filter((f) => f.source?.id === body.id && f.source?.port !== "start"))
      errors.push("LoopBody '".concat(alias2(body.id), "' outgoing SequenceFlow '").concat(alias2(flow.id), "' source.port must be 'start'."));
  }
  for (const node2 of nodes2.filter((n) => stencil(n) === "LoopBreak"))
    errors.push("LoopBreak '".concat(alias2(node2.id), "' is valid only inside LoopBody.children."));
  for (const loop of loops) {
    const body = bodies.find((n) => n.resourceid === loop.bodyRef);
    if (body && !flows.some((f) => f.source?.id === loop.id && f.target?.id === body.id))
      errors.push("Loop '".concat(alias2(loop.id), "' must connect to its paired LoopBody '").concat(alias2(body.id), "' with a top-level SequenceFlow."));
  }
  const signals = reachable(nodes2.filter((n) => stencil(n) === "SignalEvent").map((n) => n.id), flows);
  if (nodes2.some((n) => stencil(n) === "StartNoneEvent")) {
    for (const node2 of nodes2.filter((n) => stencil(n) !== "SignalEvent"))
      if (!ordinary.has(node2.id) && !signals.has(node2.id))
        errors.push("Ordinary workflow node '".concat(alias2(node2.id), "' (").concat(stencil(node2), ") is not reachable from any StartNoneEvent."));
  }
  for (const gateway of nodes2.filter((n) => stencil(n) === "InclusiveGateway")) {
    if (!flows.some((f) => f.target?.id === gateway.id))
      errors.push("InclusiveGateway '".concat(alias2(gateway.id), "' must have at least one incoming SequenceFlow."));
    if (!flows.some((f) => f.source?.id === gateway.id))
      errors.push("InclusiveGateway '".concat(alias2(gateway.id), "' must have at least one outgoing SequenceFlow."));
  }
  connectors(nodes2, flows);
  for (const type2 of new Set(requiredNodeTypes))
    if (!nodes2.some((n) => stencil(n) === type2))
      errors.push("The user explicitly required a ".concat(type2, " node, but the final graph does not contain one."));
  return { valid: errors.length === 0, errors };
}

// dist/core/domains/workflow/graph.js
function prepareWorkflowTerminalGraph(nodeIds, templates) {
  requireValue(Array.isArray(nodeIds) && nodeIds.length === 3 && new Set(nodeIds).size === 3, "DuplicateWorkflowNode", "nodeIds");
  const nodes2 = ["StartNoneEvent", "EndNoneEvent", "SequenceFlow"].map((type2, i) => {
    workflowIdentifier(nodeIds[i], "nodeIds");
    const node2 = structuredClone(templates[type2]);
    requireValue(node2.stencil.id === type2, "WorkflowTemplateTypeMismatch", type2);
    node2.id = nodeIds[i];
    node2.resourceid = node2.id;
    delete node2.incoming;
    delete node2.outgoing;
    delete node2.source;
    delete node2.target;
    return node2;
  });
  const [start, end, route] = nodes2;
  start.position ??= { x: 200, y: 200 };
  if (!end.position || end.position.x === start.position.x && end.position.y === start.position.y)
    end.position = { x: start.position.x + 350, y: start.position.y };
  const ref = (node2) => ({ id: node2.id, resourceid: node2.resourceid });
  start.outgoing = [ref(route)];
  end.incoming = [ref(route)];
  route.source = ref(start);
  route.target = ref(end);
  return nodes2;
}

// dist/core/domains/workflow/node-contract.js
var record3 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var standard = new Set("$schema $id $ref $defs title description type enum const default examples properties patternProperties additionalProperties required dependentRequired dependentSchemas propertyNames items prefixItems contains minContains maxContains minItems maxItems uniqueItems allOf anyOf oneOf not if then else minimum maximum exclusiveMinimum exclusiveMaximum multipleOf minLength maxLength pattern format minProperties maxProperties contentEncoding contentMediaType contentSchema readOnly writeOnly deprecated unevaluatedItems unevaluatedProperties".split(" "));
function children(node2, visit) {
  if (record3(node2.properties))
    Object.values(node2.properties).forEach(visit);
  if (node2.items !== void 0)
    visit(node2.items);
  for (const key2 of ["prefixItems", "allOf", "anyOf", "oneOf"])
    if (Array.isArray(node2[key2]))
      node2[key2].forEach(visit);
  for (const key2 of ["not", "if", "then", "else", "contains"])
    if (node2[key2] !== void 0)
      visit(node2[key2]);
}
function typedCode(code, type2) {
  if (type2 === "number" && code.trim() !== "" && Number.isFinite(Number(code)))
    return Number(code);
  if (type2 === "boolean" && /^(true|false)$/i.test(code))
    return code.toLowerCase() === "true";
  return code;
}
function normalize(node2) {
  if (!record3(node2))
    return;
  if (record3(node2.properties))
    for (const [name, property2] of Object.entries(node2.properties)) {
      if (!record3(property2) || !record3(property2.valueTypeBy))
        continue;
      const discriminator = property2.valueTypeBy.property;
      if (typeof discriminator !== "string" || !record3(node2.properties[discriminator]))
        continue;
      if (!Array.isArray(node2.allOf))
        node2.allOf = [];
      for (const [code, type3] of Object.entries(property2.valueTypeBy))
        if (code !== "property" && typeof type3 === "string" && type3.trim()) {
          node2.allOf.push({
            if: { properties: { [discriminator]: { const: typedCode(code, node2.properties[discriminator].valueType) } }, required: [discriminator] },
            then: { properties: { [name]: { type: type3 === "enum" ? "string" : type3 } } }
          });
        }
    }
  const type2 = node2.valueType;
  if (!record3(node2.valueTypeBy) && type2 === "any")
    delete node2.type;
  else if (!record3(node2.valueTypeBy) && typeof type2 === "string" && type2)
    node2.type = type2 === "enum" ? "string" : type2;
  if (record3(node2.enum))
    node2.enum = Object.keys(node2.enum).map((code) => typedCode(code, type2));
  for (const key2 of ["allowDevice", "valueType", "valueTypeBy", "isGuid"])
    delete node2[key2];
  children(node2, normalize);
}
function workflowMarkedPaths(node2, path, marker2) {
  if (!record3(node2))
    return [];
  const result2 = node2[marker2] === true ? [path] : [];
  if (record3(node2.properties))
    for (const [name, child2] of Object.entries(node2.properties))
      result2.push(...workflowMarkedPaths(child2, "".concat(path, ".").concat(name), marker2));
  if (node2.items !== void 0)
    result2.push(...workflowMarkedPaths(node2.items, "".concat(path, "[]"), marker2));
  if (Array.isArray(node2.oneOf))
    for (const alternative of node2.oneOf)
      result2.push(...workflowMarkedPaths(alternative, path, marker2));
  if (typeof node2.description === "string" && node2.description.trimStart().startsWith("{")) {
    try {
      result2.push(...workflowMarkedPaths(JSON.parse(node2.description), path, marker2));
    } catch (error2) {
      if (!(error2 instanceof SyntaxError))
        throw error2;
    }
  }
  return [...new Set(result2)];
}
function workflowPathValues(value, path) {
  const result2 = [];
  function visit(current, segments, prefix4) {
    if (!segments.length) {
      result2.push({ path: prefix4, value: current });
      return;
    }
    if (!record3(current))
      return;
    const match = /^([A-Za-z_][A-Za-z0-9_-]*)(\[\])?$/.exec(segments[0]);
    if (!match)
      return;
    const item3 = current[match[1]], location = prefix4 ? "".concat(prefix4, ".").concat(match[1]) : match[1];
    if (item3 === void 0)
      return;
    if (match[2]) {
      if (Array.isArray(item3))
        item3.forEach((child2, i) => visit(child2, segments.slice(1), "".concat(location, "[").concat(i, "]")));
    } else if (segments.length === 1)
      result2.push({ path: location, value: item3 });
    else
      visit(item3, segments.slice(1), location);
  }
  visit(value, path.split(".").map((s) => s.trim()).filter(Boolean), "");
  return result2;
}
function normalizeWorkflowAgentInputs(nodes2, resources3) {
  let rule;
  for (const node2 of workflowGraphElements(nodes2)) {
    if (node2?.stencil?.id !== "AI" || node2.properties?.type !== "agent" || !Array.isArray(node2.properties.inputVariables))
      continue;
    rule ??= readContract("AI", resources3).properties.inputVariables;
    if (!rule || rule.formulaPaths.includes("inputVariables[].value.type"))
      return;
    for (const input2 of node2.properties.inputVariables) {
      if (!record3(input2) || !record3(input2.value) || input2.value.type !== 1)
        continue;
      const tokens = input2.value.value;
      if (!Array.isArray(tokens) || tokens.length !== 1)
        continue;
      const token = tokens[0];
      if (!record3(token) || token.type !== "expr" || token.exprType !== "variable" && token.exprType !== "list_field")
        continue;
      const { name: displayName, ...reference } = token;
      input2.value.value = reference;
    }
  }
}
function readContract(type2, resources3) {
  const path = "schemas/workflow/node/".concat(type2, "/schema.json"), matches6 = resources3.filter((r) => r.relativePath.toLowerCase() === path.toLowerCase());
  requireValue(matches6.length === 1 && matches6[0].kind === "Schema", "MissingWorkflowResource", path);
  const schema3 = object(JSON.parse(matches6[0].content), path);
  requireValue(Array.isArray(schema3.control_types) && schema3.control_types.includes(type2), "WorkflowTemplateTypeMismatch", type2);
  const configuration2 = object(object(schema3.configurations, "configurations").properties, "properties"), definitions = object(configuration2.properties, "properties");
  const required3 = Array.isArray(configuration2.required) ? [...new Set(configuration2.required.filter((v) => typeof v === "string" && !!v.trim()).map((v) => v.trim()))] : [];
  const properties2 = {};
  for (const [rawName2, definition] of Object.entries(definitions)) {
    const name = rawName2.trim();
    if (!record3(definition) || Object.hasOwn(properties2, name))
      continue;
    const valueType2 = typeof definition.valueType === "string" ? definition.valueType : record3(definition.properties) ? "object" : "any";
    const enumValues = record3(definition.enum) ? Object.keys(definition.enum) : [];
    let validation2 = structuredClone(definition);
    if (type2 === "AI" && ["inputVariables", "outputVariables", "context"].includes(name) && typeof definition.description === "string" && definition.description.trimStart().startsWith("{")) {
      try {
        const embedded2 = JSON.parse(definition.description);
        if (record3(embedded2))
          validation2 = embedded2;
      } catch (error2) {
        if (!(error2 instanceof SyntaxError))
          throw error2;
      }
    }
    if (record3(validation2)) {
      if (valueType2 === "any")
        delete validation2.type;
      else
        validation2.type = valueType2 === "enum" ? "string" : valueType2;
      if (enumValues.length)
        validation2.enum = enumValues;
      normalize(validation2);
    }
    properties2[name] = {
      valueType: valueType2,
      enumValues,
      schema: validation2,
      formulaPaths: workflowMarkedPaths(definition, name, "isFormula"),
      flowExpressionPaths: workflowMarkedPaths(definition, name, "isFlowExpr"),
      emailExpressionPaths: workflowMarkedPaths(definition, name, "isEmailExpr"),
      guidPaths: workflowMarkedPaths(definition, name, "isGuid")
    };
  }
  requireValue(required3.every((name) => Object.hasOwn(properties2, name)), "InvalidWorkflowNodeContract", path);
  return { type: type2, required: required3, properties: properties2 };
}
function executionSchema(value, placeholders, draft2) {
  const schema3 = nativeObjectSchema(value);
  function visit(node2) {
    if (!record3(node2))
      return;
    if (placeholders && node2.isFormula === true && node2.type === "array")
      node2.minItems = 0;
    for (const key2 of Object.keys(node2))
      if (!standard.has(key2) || draft2 && ["required", "minLength", "minItems", "minProperties"].includes(key2))
        delete node2[key2];
    children(node2, visit);
  }
  visit(schema3);
  return schema3;
}
var WorkflowNodeContracts = class {
  resources;
  contracts = /* @__PURE__ */ new Map();
  constructor(resources3) {
    validateResourceContents(resources3);
    this.resources = deepFreeze(structuredClone(resources3));
  }
  get(type2) {
    let contract3 = this.contracts.get(type2);
    if (!contract3) {
      contract3 = deepFreeze(readContract(type2, this.resources));
      this.contracts.set(type2, contract3);
    }
    return contract3;
  }
  evaluate(type2, values3, options = {}) {
    return evaluatePropertyContract(type2, values3, this.get(type2), options);
  }
};
function evaluatePropertyContract(type2, values3, contract3, options) {
  assertJson(values3);
  const properties2 = object(values3, "properties");
  const errors = [];
  const add = (message, propertyPointer = "") => {
    errors.push(message);
    options.onIssue?.(message, propertyPointer);
  };
  const pointer2 = (property2) => "/" + property2.replaceAll("~", "~0").replaceAll("/", "~1");
  if (!options.draft) {
    for (const name of contract3.required)
      if (!Object.hasOwn(properties2, name))
        add("Workflow node '".concat(type2, "' requires property '").concat(name, "'."), pointer2(name));
  }
  if (type2 === "AI" && Object.hasOwn(properties2, "outputVariables") && Object.hasOwn(properties2, "type") && properties2.type !== "agent")
    add("Workflow node 'AI' property 'outputVariables' is valid only when property 'type' is 'agent'.");
  if (type2 === "AzureOpenAI") {
    if (properties2.type === "img") {
      if (!record3(properties2.image))
        add("Workflow node 'AzureOpenAI' image mode requires property 'image'.");
      if (properties2.showImage !== true)
        add("Workflow node 'AzureOpenAI' image mode requires property 'showImage' to be true.");
      if (properties2.showFile !== false)
        add("Workflow node 'AzureOpenAI' image mode requires property 'showFile' to be false.");
    } else if (properties2.type === "chat" && properties2.showImage === true)
      add("Workflow node 'AzureOpenAI' chat mode requires property 'showImage' to be false.");
  }
  for (const [name, value] of Object.entries(properties2)) {
    const property2 = contract3.properties[name];
    if (!property2)
      continue;
    const result2 = compileNativeJsonSchema(executionSchema(property2.schema, options.allowFormulaPlaceholders === true, options.draft === true)).evaluateList(value);
    if (!result2.valid)
      add("Workflow node '".concat(type2, "' property '").concat(name, "' is invalid: ").concat([...new Set(result2.diagnostics.flatMap((detail) => Object.values(detail.errors)))].join("; ") || "value does not match its nested Schema."), pointer2(name));
  }
  if (type2 === "Loop") {
    const source2 = properties2.loopValue, configured = record3(source2) && (typeof source2.value === "string" ? !!source2.value.trim() : Array.isArray(source2.value) ? !!source2.value.length : source2.value !== null && source2.value !== void 0);
    if (!options.draft || configured) {
      if (properties2.loopType === "list" && !(record3(source2) && source2.prefix === "__variables_" && !Object.hasOwn(source2, "type") && typeof source2.value === "string" && !!source2.value.trim()))
        add("Workflow node 'Loop' with loopType 'list' requires loopValue.prefix '__variables_' and a non-empty Workflow list-variable ID string in loopValue.value; loopValue.type and Formula expressions are not supported.");
      else if (["number", "values"].includes(String(properties2.loopType)) && !(record3(source2) && !Object.hasOwn(source2, "prefix") && source2.type === 2 && Array.isArray(source2.value)))
        add("Workflow node 'Loop' with loopType '".concat(properties2.loopType, "' requires loopValue.type 2 and a Yeeflow Calculation expression array in loopValue.value."));
    }
  }
  const paths2 = [...new Set(Object.values(contract3.properties).flatMap((p) => p.formulaPaths))];
  for (const path of paths2.filter((p) => p === "variablesetting[].value"))
    if (workflowPathValues(values3, path).some((v) => !Array.isArray(v.value)))
      add("Workflow node '".concat(type2, "' formula path '").concat(path, "' must be a Formula token array. Use [] as the temporary placeholder; do not wrap it in {type:2,value:[...]}."));
  const emptyFormulaPaths = [...new Set(paths2.flatMap((p) => workflowPathValues(values3, p)).filter((v) => Array.isArray(v.value) && !v.value.length).map((v) => v.path))].sort();
  return { valid: errors.length === 0, errors, emptyFormulaPaths };
}

// dist/core/domains/workflow/node-values.js
function workflowPositiveDecimal(value) {
  if (typeof value !== "string")
    return false;
  let text36 = value.trim(), negative = false;
  if (/^[+-]/.test(text36)) {
    negative = text36[0] === "-";
    text36 = text36.slice(1);
  } else if (/[+-]$/.test(text36)) {
    negative = text36.endsWith("-");
    text36 = text36.slice(0, -1).trimEnd();
  }
  if (negative || !/^(?:[0-9][0-9,]*(?:\.[0-9]*)?|\.[0-9]+)$/.test(text36))
    return false;
  const [whole, fraction = ""] = text36.replaceAll(",", "").split("."), coefficient = BigInt((whole || "0") + fraction);
  const maximum = 79228162514264337593543950335n;
  for (let scale = Math.min(28, fraction.length); scale >= 0; scale--) {
    const divisor = 10n ** BigInt(fraction.length - scale), quotient = coefficient / divisor, remainder = coefficient % divisor;
    const rounded = quotient + (remainder * 2n > divisor || remainder * 2n === divisor && quotient % 2n === 1n ? 1n : 0n);
    if (rounded <= maximum)
      return rounded > 0n;
  }
  return false;
}

// dist/core/domains/workflow/node-semantics.js
var record4 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var str2 = (v) => typeof v === "string" ? v : void 0;
var blank2 = (v) => typeof v !== "string" || !v.trim();
var digits = (v) => typeof v === "string" && /^[0-9]+$/.test(v);
var zeroGuid = "00000000-0000-0000-0000-000000000000";
function taskAssignments(alias2, path, assignments, errors) {
  assignments.forEach((row, i) => {
    const prefix4 = "Element '".concat(alias2, "': ").concat(path, "[").concat(i, "]");
    if (!record4(row)) {
      errors.push("".concat(prefix4, " must be an object."));
      return;
    }
    const type2 = str2(row.type), method = str2(row.method);
    if (!["user", "position"].includes(type2 ?? "")) {
      errors.push("".concat(prefix4, ".type must be 'user' or 'position'."));
      return;
    }
    const methods = type2 === "user" ? ["direct", "expression"] : ["position", "positionorg", "positionorgexpr", "positionloc", "positionlocexpr"];
    if (!methods.includes(method ?? "")) {
      errors.push("".concat(prefix4, " has invalid type/method combination '").concat(type2, "/").concat(method ?? "<missing>", "'."));
      return;
    }
    if (blank2(row.title))
      errors.push("".concat(prefix4, ".title must be populated."));
    if (type2 === "user" && method === "expression" && blank2(row.value))
      errors.push("Element '".concat(alias2, "': expression assignment path '").concat(path, "[").concat(i, "].value' must be populated through workflow_nodes_delegate_expression."));
    else if (type2 === "user" && method === "direct" && !digits(row.value))
      errors.push("Element '".concat(alias2, "': direct assignment path '").concat(path, "[").concat(i, "].value' must contain a user ID made only of decimal digits."));
    else if (type2 === "position" && !digits(row.position))
      errors.push("Element '".concat(alias2, "': position assignment path '").concat(path, "[").concat(i, "].position' must contain a position ID made only of decimal digits."));
    else if (type2 === "position" && ["positionorg", "positionloc"].includes(method) && !digits(row.value))
      errors.push("Element '".concat(alias2, "': fixed position assignment method '").concat(method, "' requires '").concat(path, "[").concat(i, "].value' to contain a ").concat(method === "positionorg" ? "organization" : "location", " ID made only of decimal digits."));
    else if (type2 === "position" && ["positionorgexpr", "positionlocexpr"].includes(method) && blank2(row.value))
      errors.push("Element '".concat(alias2, "': position assignment method '").concat(method, "' requires '").concat(path, "[").concat(i, "].value'."));
  });
}
function workflowTaskFormReferenceErrors(type2, properties2, context3) {
  if (!["StartNoneEvent", "CandidateTask", "MultiAssignmentTask"].includes(type2))
    return [];
  const prefix4 = "Workflow node '".concat(type2, "' property 'taskurl'");
  if (!context3)
    return ["".concat(prefix4, " cannot be verified because the workflow Context Frame is missing.")];
  if (type2 === "StartNoneEvent" && context3.workflowType !== 2)
    return Object.hasOwn(properties2, "taskurl") && properties2.taskurl !== "" ? ["Workflow node 'StartNoneEvent' must not define 'taskurl' for a Data List or Scheduled workflow; these workflow types start without a request Form."] : [];
  if (!Object.hasOwn(properties2, "taskurl"))
    return ["".concat(prefix4, " is required and must reference an existing Form GUID.")];
  const raw3 = str2(properties2.taskurl), value = raw3 === void 0 ? void 0 : trimBuilderWhitespace(raw3);
  if (!value)
    return ["".concat(prefix4, " must not be empty.")];
  const parsed = parseNativeGuidExact(value, "D");
  if (parsed === null)
    return ["".concat(prefix4, " must be a GUID in D format for an existing Workflow Form; a Data List Form LayoutID is not valid here.")];
  if (parsed === zeroGuid)
    return ["".concat(prefix4, " must not be the all-zero GUID.")];
  const form3 = context3.pages.find((page2) => parseNativeGuidExact(page2.id, "D") === parsed);
  if (!form3)
    return ["".concat(prefix4, " must reference an existing Form GUID from the workflow Context Frame; '").concat(value, "' was not found.")];
  const role2 = type2 === "StartNoneEvent" ? 1 : 2;
  return form3.type === role2 ? [] : ["".concat(prefix4, " must reference a ").concat(role2 === 1 ? "request" : "task", " Form (type = ").concat(role2, "); '").concat(value, "' has type=").concat(form3.type, ".")];
}
function workflowNodeSemanticErrors(node2, contract3, alias2 = node2.id, context3, requiredExpressionTargets = context3?.requiredExpressionTargets ?? []) {
  const type2 = node2.stencil.id, properties2 = node2.properties, errors = workflowTaskFormReferenceErrors(type2, properties2, context3).map((e) => "Element '".concat(alias2, "': ").concat(e));
  if (type2 === "HttpRequest") {
    if (properties2.requesttype === "url" && blank2(properties2.httpaddress) && !requiredExpressionTargets.includes("".concat(alias2, ":httpaddress")))
      errors.push("Element '".concat(alias2, "': HttpRequest with requesttype 'url' requires a non-empty httpaddress."));
    if (properties2.requesttype === "connection") {
      for (const name of ["connectionId", "userConnectionId"])
        if (blank2(properties2[name]))
          errors.push("Element '".concat(alias2, "': HttpRequest with requesttype 'connection' requires a non-empty ").concat(name, "."));
    }
  }
  if (type2 === "MailTask") {
    for (const name of ["to", "subject", "html"])
      if (blank2(properties2[name]))
        errors.push("Element '".concat(alias2, "': MailTask property '").concat(name, "' must be non-empty."));
  }
  if (["CandidateTask", "MultiAssignmentTask"].includes(type2)) {
    const assignments = properties2.usertaskassignment;
    if (type2 === "CandidateTask" && (!Array.isArray(assignments) || !assignments.length))
      errors.push("Element '".concat(alias2, "': CandidateTask requires a non-empty eligible candidate pool in 'usertaskassignment'."));
    else if (Array.isArray(assignments))
      taskAssignments(alias2, "usertaskassignment", assignments, errors);
    if (properties2.duedatetype === "express" && blank2(properties2.duedateexpress))
      errors.push("Element '".concat(alias2, "': duedateexpress must be populated through workflow_nodes_delegate_expression when duedatetype is 'express'."));
  }
  const seen = /* @__PURE__ */ new Set();
  for (const path of new Set(Object.values(contract3.properties).flatMap((p) => p.guidPaths)))
    for (const item3 of workflowPathValues(properties2, path)) {
      const parsed = typeof item3.value === "string" ? parseNativeGuidExact(item3.value, "D") : null;
      if (parsed === null || parsed === zeroGuid)
        errors.push("Element '".concat(alias2, "': GUID path '").concat(path, "' must contain a non-zero GUID."));
      else if (seen.has(parsed))
        errors.push("Element '".concat(alias2, "': GUID values at Schema-marked paths must be unique; duplicate '").concat(parsed, "'."));
      else
        seen.add(parsed);
    }
  if (type2 === "MultiAssignmentTask" && Array.isArray(properties2.notifyrules))
    properties2.notifyrules.forEach((rule, i) => {
      if (!record4(rule))
        return;
      const prefix4 = "Element '".concat(alias2, "': notifyrules[").concat(i, "]"), action2 = str2(rule.actiontype), date3 = rule.actiondate;
      if (!record4(date3) || !["0", "-1", "1"].includes(str2(date3.relative) ?? ""))
        errors.push("".concat(prefix4, ".actiondate.relative must be '0', '-1', or '1'."));
      else if (date3.relative !== "0" && (!workflowPositiveDecimal(date3.value) || !["day", "hour", "minute"].includes(str2(date3.type) ?? "")))
        errors.push("".concat(prefix4, ".actiondate requires a positive value and day/hour/minute type for relative offsets."));
      if (action2 === "1") {
        for (const field3 of ["from", "subject", "content"])
          if (blank2(rule[field3]))
            errors.push("".concat(prefix4, ".").concat(field3, " must be populated for a reminder action."));
        if (!Array.isArray(rule.to) || !rule.to.length)
          errors.push("".concat(prefix4, ".to must contain at least one recipient for a reminder action."));
        else
          taskAssignments(alias2, "notifyrules[".concat(i, "].to"), rule.to, errors);
      } else if (action2 === "0") {
        const allowed2 = properties2.tasktype === "complete" ? ["Completed"] : ["Approved", "Rejected"];
        if (!allowed2.includes(str2(rule.content) ?? ""))
          errors.push("".concat(prefix4, ".content must be one of ").concat(allowed2.join(", "), " for automatic processing."));
      } else
        errors.push("".concat(prefix4, ".actiontype must be '0' or '1'."));
    });
  return errors;
}

// dist/core/domains/workflow/node-references.js
var record5 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function workflowLoopVariableReferenceErrors(type2, properties2, variables6) {
  const source2 = properties2.loopValue;
  if (type2 !== "Loop" || properties2.loopType !== "list" || !record5(source2) || typeof source2.value !== "string" || !source2.value.trim() || !variables6)
    return [];
  const id10 = source2.value, variable5 = variables6.basic.find((item3) => item3.id === id10);
  if (variable5?.type === "list")
    return [];
  const reference = variables6.listref.find((item3) => item3.id === id10);
  if (reference) {
    const owners = variables6.basic.filter((item3) => item3.type === "list" && item3.value === reference.id).map((item3) => item3.id);
    const hint = owners.length ? "Use its owning basic Workflow list variable ID '".concat(owners.join("' or '"), "'.") : "Use the owning basic Workflow list variable ID.";
    return ["Loop.loopValue.value '".concat(id10, "' is a listref schema ID, not a runtime Workflow list variable. ").concat(hint)];
  }
  return ["Loop.loopValue.value '".concat(id10, "' does not identify a basic Workflow variable of type 'list'.")];
}
function workflowDocumentReferenceErrors(type2, properties2, approvedRequest) {
  if (type2 !== "GenerateDocument" || !Array.isArray(properties2.templateFiles))
    return [];
  const ids = (labels) => new Set([...approvedRequest.matchAll(new RegExp("(?:".concat(labels.join("|"), ")[^0-9]{0,40}([1-9][0-9]{5,})"), "gi"))].map((match) => match[1]));
  const listSetIds = ids(["(?<![A-Za-z0-9])ListSet\\s*ID(?![A-Za-z0-9])"]);
  const listIds = ids(["(?<![A-Za-z0-9])List\\s*ID(?![A-Za-z0-9])"]);
  const dataIds = ids(["(?<![A-Za-z0-9])ListData\\s*ID(?![A-Za-z0-9])", "文档项\\s*ID", "path\\.selected", "(?<![A-Za-z0-9])selected(?![A-Za-z0-9])"]);
  if (properties2.templateFiles.length && (!listSetIds.size || !listIds.size || !dataIds.size))
    return ["GenerateDocument template references require authoritative ListSetID, ListID and ListDataID in the approved request. Leave templateFiles empty for an incomplete Designer draft; never copy sample references."];
  for (let i = 0; i < properties2.templateFiles.length; i++) {
    const template = properties2.templateFiles[i];
    if (!record5(template))
      continue;
    const checks = [
      [record5(template.list) ? template.list.ListSetID : void 0, listSetIds, "templateFiles[".concat(i, "].list.ListSetID")],
      [record5(template.list) ? template.list.ListID : void 0, listIds, "templateFiles[".concat(i, "].list.ListID")],
      [record5(template.path) ? template.path.selected : void 0, dataIds, "templateFiles[".concat(i, "].path.selected")]
    ];
    for (const [value, approved, path] of checks)
      if (typeof value !== "string" || !approved.has(value))
        return ["GenerateDocument ".concat(path, " must exactly match an authoritative ID from the approved request. Received '").concat(typeof value === "string" ? value : "", "'; expected one of: ").concat([...approved].sort().join(", "), ". Copy the ID verbatim; do not insert, remove, shorten, or retype digits.")];
  }
  return [];
}
function workflowDirectFlowReferenceErrors(conditions, variables6, insideLoopBody, workflowType, owningListFields) {
  if (!variables6 || !Array.isArray(conditions))
    return [];
  for (let i = 0; i < conditions.length; i++) {
    const condition = conditions[i];
    if (!record5(condition) || !record5(condition.left) || condition.left.type !== 1 || !record5(condition.left.value) || condition.left.value.exprType !== "list_field")
      continue;
    const reference = condition.left.value, id10 = typeof reference.id === "string" ? reference.id : "", prop = typeof reference.prop === "string" ? reference.prop : "";
    if (variables6.listref.some((item3) => item3.id === id10))
      return ["SequenceFlow conditioninfo[".concat(i, "].left uses listref ID '").concat(id10, "' as a direct list field. A listref is a schema identity, not a runtime variable or field identity. ").concat(insideLoopBody ? "Use a type 2 Formula placeholder and delegate the current Loop item field 'LoopItem.".concat(prop, "' through FormulaAgent.") : "Use the exact context-confirmed field identity or a Formula expression.")];
    const owner = variables6.listref.find((item3) => item3.fields.some((field3) => field3.id === id10 || field3.id === prop));
    if (insideLoopBody && owner) {
      const field3 = owner.fields.find((field4) => field4.id === id10 || field4.id === prop);
      return ["SequenceFlow conditioninfo[".concat(i, "].left references Workflow list field '").concat(field3.id, "' inside a LoopBody. Current Loop item fields must use a type 2 Formula placeholder and FormulaAgent with 'LoopItem.").concat(field3.id, "', not a type 1 list_field reference.")];
    }
    if (workflowType === 1) {
      if (!owningListFields)
        return ["SequenceFlow conditioninfo[".concat(i, "].left requires fields from the owning Data List context.")];
      if (!owningListFields.some((field3) => field3.InternalName === id10 && field3.FieldName === prop))
        return ["SequenceFlow conditioninfo[".concat(i, "].left references an unknown Data List field (id '").concat(id10, "', prop '").concat(prop, "'). Copy id from InternalName and prop from FieldName of the same field.")];
    }
  }
  return [];
}
function workflowScopedSequenceFlows(nodes2, insideLoopBody = false) {
  return nodes2.flatMap((node2) => [
    ...node2.stencil.id === "SequenceFlow" ? [{ node: node2, insideLoopBody }] : [],
    ...workflowScopedSequenceFlows(node2.children ?? [], insideLoopBody || node2.stencil.id === "LoopBody")
  ]);
}

// dist/core/domains/workflow/node-validation.js
var ordinal = (a, b) => a < b ? -1 : a > b ? 1 : 0;
function workflowPositionConflicts(nodes2, aliases2 = {}) {
  const positions = /* @__PURE__ */ new Map();
  for (const node2 of nodes2)
    if (node2.stencil.id !== "SequenceFlow" && node2.position?.x !== void 0 && node2.position.y !== void 0) {
      const { x, y } = node2.position, key2 = JSON.stringify([x, y]);
      if (!positions.has(key2))
        positions.set(key2, { x, y, nodes: [] });
      positions.get(key2).nodes.push({ alias: aliases2[node2.id] ?? node2.id, id: node2.id, type: node2.stencil.id });
    }
  return [...positions.values()].filter((item3) => item3.nodes.length > 1).sort((a, b) => a.x - b.x || a.y - b.y).map((item3) => ({ ...item3, nodes: item3.nodes.sort((a, b) => ordinal(a.alias, b.alias)) }));
}
function evaluateWorkflowNodeFinalStages(elements2, resources3, context3, state = {}, onNodeIssue) {
  const aliases2 = state.aliasesById ?? {}, formulaFailures = state.formulaFailures ?? {}, expressionFailures = state.expressionFailures ?? {};
  const warnings = [...Object.entries(formulaFailures), ...Object.entries(expressionFailures)].sort(([a], [b]) => ordinal(a, b)).map(([target6, failure]) => "Delegation for '".concat(target6, "' failed with ").concat(failure.code, ": ").concat(failure.message));
  const topology = evaluateWorkflowTopology(elements2, aliases2, state.requiredNodeTypes), descendants = workflowGraphElements(elements2);
  if (descendants.some((node2) => !node2.id?.trim() || !node2.resourceid?.trim() || node2.id !== node2.resourceid) || new Set(descendants.map((node2) => node2.id)).size !== descendants.length)
    return { valid: false, errors: topology.errors, warnings, positionConflicts: [] };
  const nodes2 = elements2.filter((node2) => node2.stencil.id !== "SequenceFlow"), flows = elements2.filter((node2) => node2.stencil.id === "SequenceFlow");
  const contracts = new WorkflowNodeContracts(resources3);
  const errors = nodes2.flatMap((node2) => workflowLoopVariableReferenceErrors(node2.stencil.id, node2.properties, context3?.variables));
  for (const flow of workflowScopedSequenceFlows(elements2))
    errors.push(...workflowDirectFlowReferenceErrors(flow.node.properties.conditioninfo ?? [], context3?.variables, flow.insideLoopBody, context3?.workflowType, context3?.owningListFields));
  for (const node2 of nodes2.filter((node3) => node3.stencil.id === "ContentList" && ["edit", "remove"].includes(String(node3.properties.type))))
    if (!Array.isArray(node2.properties.wheres) || !node2.properties.wheres.length)
      errors.push("ContentList '".concat(aliases2[node2.id] ?? node2.id, "' with operation '").concat(node2.properties.type, "' requires at least one wheres condition configured through data_filter_configure."));
  errors.push(...topology.errors);
  for (const [nodeIndex, node2] of elements2.entries()) {
    const addNodeError = (hint, path = "") => {
      errors.push(hint);
      onNodeIssue?.({ nodeIndex, nodeId: node2.id, nodeType: node2.stencil.id, path: "/childshapes/".concat(nodeIndex).concat(path), hint }, errors.length - 1);
    };
    const alias2 = aliases2[node2.id] ?? node2.id;
    let contract3;
    try {
      contract3 = contracts.get(node2.stencil.id);
    } catch (error2) {
      if (!(error2 instanceof ProtocolError) || error2.code !== "MissingWorkflowResource")
        throw error2;
      addNodeError("Element '".concat(alias2, "' could not load Schema '").concat(node2.stencil.id, "': Schema for workflow node '").concat(node2.stencil.id, "' was not found."));
      continue;
    }
    const properties2 = Object.fromEntries(Object.entries(node2.properties).filter(([name]) => Object.hasOwn(contract3.properties, name)));
    const result2 = contracts.evaluate(node2.stencil.id, properties2, {
      allowFormulaPlaceholders: Object.keys(formulaFailures).some((target6) => target6.startsWith(alias2 + ":")),
      onIssue: (hint, path) => addNodeError("Element '".concat(alias2, "': ").concat(hint), "/properties" + path)
    });
    for (const path of result2.emptyFormulaPaths)
      if (!Object.hasOwn(formulaFailures, "".concat(alias2, ":").concat(path)))
        addNodeError("Element '".concat(alias2, "': formula path '").concat(path.replace(/\[\d+\]/g, "[]"), "' must be populated through workflow_nodes_delegate_formula."), "/properties" + path.replace(/\[(\d+)\]/g, ".$1").split(".").map((segment) => "/" + segment).join(""));
    for (const hint of workflowNodeSemanticErrors(node2, contract3, alias2, context3, state.requiredExpressionTargets ?? context3?.requiredExpressionTargets ?? []))
      addNodeError(hint);
  }
  for (const run of [...state.pendingFormulaArtifacts ?? []].sort(ordinal))
    errors.push("Formula Artifact '".concat(run, "' is pending and must be applied through workflow_nodes_apply_formula before validation can succeed."));
  for (const run of [...state.pendingExpressionArtifacts ?? []].sort(ordinal))
    errors.push("Expression Artifact '".concat(run, "' for '").concat(state.pendingExpressionTargets?.[run] ?? "its delegated target", "' is pending and must be applied through workflow_nodes_apply_expression before validation can succeed."));
  for (const target6 of [...state.requiredExpressionTargets ?? []].sort(ordinal))
    errors.push("Workflow expression target '".concat(target6, "' is required and must be populated through workflow_nodes_delegate_expression before validation can succeed."));
  return { valid: errors.length === 0, errors, warnings, positionConflicts: workflowPositionConflicts(elements2, aliases2), metrics: { nodeCount: nodes2.length, sequenceFlowCount: flows.length } };
}

// dist/core/embedded-schema.js
var valueFix = "Update the value at this path so it conforms to the embedded JSON Schema.";
var schemaFix = "The validator resource schema must be corrected; this is not necessarily caused by the generated form value.";
function evaluateEmbeddedSchema(schemaText, value, options = {}) {
  let parsed;
  try {
    parsed = JSON.parse(serializeProviderJsonNode(materializeProviderJson(parseNativeJson(schemaText))));
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException")
      return [{
        code: "EMBEDDED_SCHEMA_INVALID",
        instancePointer: "",
        message: "The embedded JSON Schema could not be evaluated: " + error2.nativeMessage,
        schemaPointer: null,
        suggestedFix: schemaFix
      }];
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    return [{
      code: "EMBEDDED_SCHEMA_INVALID",
      instancePointer: "",
      message: "The embedded JSON Schema is invalid JSON: " + error2.message,
      schemaPointer: null,
      suggestedFix: schemaFix
    }];
  }
  if (parsed === null)
    return [{
      code: "EMBEDDED_SCHEMA_INVALID",
      instancePointer: "",
      message: "The embedded JSON Schema is invalid JSON: Embedded JSON Schema must be a JSON object.",
      schemaPointer: null,
      suggestedFix: schemaFix
    }];
  try {
    const schema3 = nativeObjectSchema(parsed);
    const legacy = JSON.stringify(schema3).includes("#/definitions/") || schema3 !== null && typeof schema3 === "object" && !Array.isArray(schema3) && Object.hasOwn(schema3, "definitions");
    const result2 = compileNativeJsonSchema(schema3, {
      ...options,
      ...legacy ? { defaultDialect: "http://json-schema.org/draft-07/schema#" } : {}
    }).evaluateList(value);
    if (result2.valid)
      return [];
    const seen = /* @__PURE__ */ new Set(), diagnostics = [];
    for (const detail of result2.diagnostics) {
      const message = [...new Set(Object.values(detail.errors))].join("; ");
      if (!message.trim())
        continue;
      const diagnostic2 = {
        code: "EMBEDDED_SCHEMA_VALUE_INVALID",
        instancePointer: detail.path,
        message,
        schemaPointer: detail.schemaPath,
        suggestedFix: valueFix
      };
      const identity2 = JSON.stringify(diagnostic2);
      if (seen.has(identity2))
        continue;
      seen.add(identity2);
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
    let message;
    if (error2 instanceof NativeSchemaBuildError && ["JsonSchemaException", "RefResolutionException"].includes(error2.exceptionType))
      message = "The embedded JSON Schema is invalid: " + error2.nativeMessage;
    else
      throw error2;
    return [{ code: "EMBEDDED_SCHEMA_INVALID", instancePointer: "", message, schemaPointer: null, suggestedFix: schemaFix }];
  }
}

// dist/core/domains/form/legacy.js
var record6 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var truthy = (value) => value !== void 0 && value !== null && value !== false && value !== "" && value !== 0;
var nativeText = (value) => typeof value === "string" ? value : JSON.stringify(value);
var fallback = (value, defaultValue2) => structuredClone(truthy(value) ? value : defaultValue2);
var aliases = { select: "radio", file: "file-upload", "file-upload-merge": "file-upload", organization: "organization-picker", number_int: "input_number", table: "table-v2" };
var canonicalFormControlType = (type2) => Object.hasOwn(aliases, type2) ? aliases[type2] : type2;
function trackCount(value) {
  if (!truthy(value))
    return 3;
  requireValue(typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 1e3, "CONTROL_LEGACY_INVALID", "Legacy table row and column counts must be positive integers up to 1000.");
  return value;
}
function upgradeTable(attrs) {
  if (truthy(attrs.ver))
    return;
  const columns = trackCount(attrs["table-col"]), rows5 = trackCount(attrs["table-row"]);
  const border = structuredClone(attrs["table-borders"] ?? 63), noBorder = nativeText(border) === "0";
  const width = noBorder ? 0 : fallback(attrs["line-width"], 1), style = noBorder ? "none" : nativeText(fallback(attrs["line-type"], "solid"));
  const widths = Array.isArray(attrs["table-width"]) ? attrs["table-width"] : void 0, heights = Array.isArray(attrs["table-min-height"]) ? attrs["table-min-height"] : void 0;
  attrs.ver = 1;
  attrs.style = {
    "table-text-align": fallback(attrs["table-text-align"], "left"),
    bgcolor: fallback(attrs["background-color"], "inherit"),
    "border-width": [null, { top: structuredClone(width), right: structuredClone(width), bottom: structuredClone(width), left: structuredClone(width) }],
    border: nativeText(border),
    "border-type": { solid: "1", double: "2", dotted: "3", dashed: "4" }[style] ?? "0",
    "border-color": fallback(attrs.sketchpicker, "#000000")
  };
  attrs["table-merges"] = structuredClone(attrs["table-merges"] ?? {});
  attrs.columns = { "1": { list: Array.from({ length: columns }, (_, i) => {
    const value = widths === void 0 ? Math.trunc(100 / columns) : widths[i];
    return truthy(value) ? { value: structuredClone(value), unit: "%" } : null;
  }) } };
  attrs.rows = { "1": { list: Array.from({ length: rows5 }, (_, i) => ({ value: fallback(heights?.[i], 30), unit: "px" })) } };
}
function prepareLegacyFormControlForEdit(source2) {
  assertJson(source2);
  const control = structuredClone(object(source2, "control"));
  requireValue(control.type === void 0 || control.type === null || typeof control.type === "string", "InvalidControlType", "type");
  const type2 = typeof control.type === "string" ? control.type : "", canonical = canonicalFormControlType(type2);
  if (type2 === canonical)
    return control;
  requireValue(record6(control.attrs), "CONTROL_LEGACY_INVALID", "Legacy control '".concat(type2, "' must contain attrs."));
  const attrs = control.attrs;
  control.type = canonical;
  if (type2 === "select")
    attrs.displayStyle = "dropdown";
  else if (type2 === "file") {
    control.displayLabel = false;
    attrs.file_multiple = true;
    attrs.file_upload_type = "uploadAttachment";
  } else if (type2 === "table")
    upgradeTable(attrs);
  return control;
}
function prepareLegacyFormControlForValidation(source2, configurations) {
  const control = prepareLegacyFormControlForEdit(source2);
  if (control.type === "kanban" && record6(control.attrs) && record6(control.attrs.data) && record6(control.attrs.data.list)) {
    const list5 = control.attrs.data.list, appId = list5.AppID;
    if (typeof appId === "string" && /^\d+$/.test(appId) && BigInt(appId) <= 2147483647n)
      list5.AppID = Number(appId);
  }
  if (control.type === "radio" && record6(control.attrs) && Array.isArray(control.attrs.choices))
    control.attrs.choices = control.attrs.choices.map((choice) => record6(choice) && typeof choice.value === "string" ? choice.value : choice);
  if (control.type === "checkbox" && record6(configurations) && record6(configurations.value) && configurations.value.valueType === "array") {
    if (control.value === false)
      delete control.value;
    else if (typeof control.value === "string" || typeof control.value === "number")
      control.value = [String(control.value)];
  }
  return control;
}

// dist/core/domains/form/compact.js
var record7 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var nonblank2 = (value) => typeof value === "string" && !!value.trim();
var jsonPath = (path, key2) => "".concat(path, "['").concat(key2.replace(/'/g, "\\'"), "']");
var error = (code, path, message, fragment = void 0, schemaPath = null, suggestedFix = null) => ({ code, path, message, fragment: fragment === void 0 ? null : structuredClone(fragment), schemaPath, suggestedFix });
function stringValue(value) {
  requireValue(value === void 0 || value === null || typeof value === "string", "InvalidCompactSchemaString", "schema");
  return typeof value === "string" ? value : void 0;
}
function flag(value) {
  requireValue(value === void 0 || value === null || typeof value === "boolean", "InvalidCompactSchemaBoolean", "schema");
  return value === true;
}
function matches2(value, type2) {
  switch (type2.toLowerCase()) {
    case "string":
      return typeof value === "string" || typeof value === "number";
    case "number":
      return typeof value === "number";
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "object":
      return record7(value);
    case "enum":
      return typeof value === "string" || typeof value === "number";
    default:
      return false;
  }
}
function at2(value, pointer2) {
  let current = value;
  for (const key2 of pointer2.split("/").slice(1).map((part2) => part2.replace(/~1/g, "/").replace(/~0/g, "~"))) {
    if (!record7(current) && !Array.isArray(current))
      return void 0;
    current = Array.isArray(current) ? current[Number(key2)] : current[key2];
  }
  return current;
}
function appendPointer(path, pointer2) {
  const segments = pointer2.replace(/^#/, "").split("/").slice(1).filter(Boolean).map((part2) => part2.replace(/~1/g, "/").replace(/~0/g, "~"));
  return path + segments.map((key2) => /^[+-]?\d+$/.test(key2.trim()) && Number(key2) >= -2147483648 && Number(key2) <= 2147483647 ? "[".concat(key2, "]") : jsonPath("", key2)).join("");
}
function embedded(schemaText, value, path) {
  return evaluateEmbeddedSchema(schemaText, value).map((issue3) => error(issue3.code, appendPointer(path, issue3.instancePointer), issue3.message, at2(value, issue3.instancePointer) ?? value, issue3.schemaPointer, issue3.suggestedFix));
}
function scalar(value, type2, definition, path, issues) {
  if (flag(definition.isFormulaVars) && record7(value)) {
    const valid2 = ["exprType", "valueType", "id", "type", "name"].every((key2) => nonblank2(value[key2])) && value.type === "expr" && ["variable", "list_field", "application", "simple"].includes(String(value.exprType));
    if (!valid2) {
      issues.push(error("FORMULA_VARIABLE_INVALID", path, "Expected a complete variable, List field, context, instance, or static reference object.", value));
      return;
    }
    if (type2 === "string")
      return;
  }
  const alternatives2 = definition.acceptedValueTypes;
  const valid = Array.isArray(alternatives2) ? alternatives2.some((name) => typeof name === "string" && (name === "string" ? typeof value === "string" : matches2(value, name))) : matches2(value, type2);
  if (!valid) {
    const kind3 = Array.isArray(value) ? "array" : record7(value) ? "object" : typeof value === "boolean" ? String(value) : typeof value;
    issues.push(error("VALUE_TYPE_INVALID", path, "Expected '".concat(type2, "' but found '").concat(kind3, "'."), value));
    return;
  }
  if (type2.toLowerCase() === "enum" && record7(definition.enum)) {
    const actual = JSON.stringify(value).replace(/^"+|"+$/g, "");
    if (!Object.hasOwn(definition.enum, actual) && !(Object.hasOwn(definition.enum, "{LayoutID}") && /^[0-9]+$/.test(actual)))
      issues.push(error("ENUM_VALUE_INVALID", path, "Value '".concat(actual, "' is not one of the documented enum values."), value));
  }
  const schemaText = definition.validationSchema !== void 0 && definition.validationSchema !== null ? JSON.stringify(definition.validationSchema) : stringValue(definition.description);
  if (schemaText?.trimStart().startsWith("{"))
    issues.push(...embedded(schemaText, value, path));
}
function documentProperties(value, definitions, path, issues) {
  for (const [key2, item3] of Object.entries(value)) {
    const definition = definitions[key2];
    if (record7(definition) && item3 !== null)
      validateDefinition(item3, definition, jsonPath(path, key2), issues);
  }
}
function validateDefinition(value, definition, path, issues) {
  if (flag(definition.validateDeviceSlots)) {
    let slots;
    if (Array.isArray(value) && value.length >= 2 && value.length <= 4 && value[0] === null)
      slots = value.slice(1).map((item3, index2) => ["[".concat(index2 + 1, "]"), item3]);
    else if (record7(value) && Object.keys(value).length > 0 && Object.keys(value).every((key2) => ["1", "2", "3"].includes(key2)))
      slots = Object.entries(value).map(([key2, item3]) => ["['".concat(key2, "']"), item3]);
    else {
      issues.push(error("DEVICE_VALUE_INVALID", path, "Expected [null, desktopValue, tabletValue, mobileValue] or a device map keyed by 1, 2, 3.", value));
      return;
    }
    for (const [slot, item3] of slots) {
      if (item3 === null)
        continue;
      if (record7(definition.responsiveValueSchema))
        issues.push(...embedded(JSON.stringify(definition.responsiveValueSchema), item3, path + slot));
      else
        scalar(item3, stringValue(definition.valueType), definition, path + slot, issues);
    }
    return;
  }
  if (record7(definition.properties)) {
    if (!record7(value)) {
      issues.push(error("VALUE_TYPE_INVALID", path, "Expected an object.", value));
      return;
    }
    if (Array.isArray(definition.required)) {
      for (const key2 of definition.required)
        if (typeof key2 === "string" && (value[key2] === void 0 || value[key2] === null))
          issues.push(error("PROPERTY_REQUIRED", jsonPath(path, key2), "Required setting is missing.", value));
    }
    documentProperties(value, definition.properties, path, issues);
    return;
  }
  const type2 = stringValue(definition.valueType);
  if (!nonblank2(type2)) {
    issues.push(error("SCHEMA_PROPERTY_INVALID", path, "A property definition must specify properties or valueType.", value));
    return;
  }
  if (flag(definition.allowDevice) && Array.isArray(value)) {
    if (type2.toLowerCase() !== "array")
      value.forEach((item3, index2) => {
        if (item3 !== null)
          scalar(item3, type2, definition, "".concat(path, "[").concat(index2, "]"), issues);
      });
    return;
  }
  scalar(value, type2, definition, path, issues);
  if (flag(definition.validateItems) && record7(definition.items) && Array.isArray(value)) {
    const itemDefinition = definition.items;
    value.forEach((item3, index2) => item3 !== null ? validateDefinition(item3, itemDefinition, "".concat(path, "[").concat(index2, "]"), issues) : issues.push(error("VALUE_TYPE_INVALID", "".concat(path, "[").concat(index2, "]"), "Expected a setting object.")));
  }
}
function schemaReader(source2) {
  const resources3 = structuredClone(source2.resources);
  validateResourceContents(resources3);
  const index2 = new Map(resources3.map((resource8) => [resource8.relativePath.toLowerCase(), resource8]));
  requireValue(index2.size === resources3.length, "AmbiguousControlResourcePath", "resources");
  function read2(path) {
    const resource8 = index2.get(path.toLowerCase());
    if (!resource8)
      return void 0;
    requireValue(resource8.kind === "Schema", "FixedResourceKindMismatch", resource8.relativePath);
    return JSON.parse(resource8.content);
  }
  function resolve2(node2) {
    if (Array.isArray(node2)) {
      node2.forEach(resolve2);
      return;
    }
    if (!record7(node2))
      return;
    if (node2.schemaRef !== void 0 && node2.schemaRef !== null && !record7(node2.schemaRef) && !Array.isArray(node2.schemaRef)) {
      const path = stringValue(node2.schemaRef);
      requireValue(path.startsWith("schemas/control/shared/") && !path.includes("..") && !path.includes("\\"), "InvalidSharedControlSchemaReference", path);
      const schema3 = read2(path);
      requireValue(record7(schema3), "UnavailableSharedControlSchema", path);
      node2.validationSchema = schema3;
    }
    for (const [key2, child2] of Object.entries(node2))
      if (key2 !== "validationSchema" && child2 !== null)
        resolve2(child2);
  }
  return { read: read2, resolve: resolve2 };
}
function controls(nodes2, path, issues, reader, signal) {
  nodes2.forEach((node2, index2) => {
    signal?.throwIfAborted();
    const location = "".concat(path, "[").concat(index2, "]");
    if (!record7(node2)) {
      issues.push(error("CONTROL_MUST_BE_OBJECT", location, "A Form control must be a JSON object.", node2));
      return;
    }
    const type2 = node2.type;
    if (!nonblank2(type2))
      issues.push(error("CONTROL_TYPE_REQUIRED", jsonPath(location, "type"), "A Form control must contain a non-empty type.", node2));
    else {
      const canonical = canonicalFormControlType(type2), schemaPath = "schemas/control/".concat(canonical, "/schema.json");
      let schema3;
      try {
        schema3 = reader.read(schemaPath);
      } catch (exception) {
        if (!(exception instanceof SyntaxError))
          throw exception;
        issues.push(error("CONTROL_SCHEMA_INVALID", location, exception.message, node2));
      }
      if (schema3 !== void 0) {
        if (!record7(schema3))
          issues.push(error("CONTROL_SCHEMA_INVALID", location, "The control schema must be a JSON object.", node2));
        else {
          reader.resolve(schema3);
          if (Array.isArray(schema3.control_types) && !schema3.control_types.some((item3) => stringValue(item3)?.toLowerCase() === canonical.toLowerCase()))
            issues.push(error("CONTROL_TYPE_MISMATCH", jsonPath(location, "type"), "Control type '".concat(type2, "' is not supported by schema '").concat(schemaPath, "'."), type2));
          if (record7(schema3.configurations)) {
            let compatible = true;
            try {
              documentProperties(prepareLegacyFormControlForValidation(node2, schema3.configurations), schema3.configurations, location, issues);
            } catch (exception) {
              if (!(exception instanceof ProtocolError) || exception.code !== "CONTROL_LEGACY_INVALID")
                throw exception;
              issues.push(error("CONTROL_LEGACY_INVALID", location, exception.path, node2));
              compatible = false;
            }
            if (compatible && Array.isArray(node2.children) && node2.children.length > 0 && schema3.configurations.children == null)
              issues.push(error("CONTROL_CHILDREN_UNSUPPORTED", jsonPath(location, "children"), "Control type '".concat(type2, "' does not support children.")));
          }
        }
      }
    }
    if (Array.isArray(node2.children))
      controls(node2.children, jsonPath(location, "children"), issues, reader, signal);
    else if (node2.children !== void 0 && node2.children !== null)
      issues.push(error("CONTROL_CHILDREN_MUST_BE_ARRAY", jsonPath(location, "children"), "A control children property must be an array.", node2.children));
  });
}
function validateCompactWorkflowForm(value, source2, isNew = false, signal) {
  signal?.throwIfAborted();
  assertJson(value);
  const issues = [];
  if (!record7(value))
    return { valid: false, issues: [error("FORM_MUST_BE_OBJECT", "$", "The Form definition must be a JSON object.")] };
  const form3 = normalizeNewFormDefinition(value, isNew), reader = schemaReader(source2);
  let schema3;
  try {
    schema3 = reader.read("schemas/workflow/form/schema.json");
  } catch (exception) {
    if (!(exception instanceof SyntaxError))
      throw exception;
    return { valid: false, issues: [error("FORM_SCHEMA_INVALID", "$", exception.message)] };
  }
  if (schema3 === void 0)
    return { valid: false, issues: [error("FORM_SCHEMA_NOT_FOUND", "$", "Workflow Form schema 'schemas/workflow/form/schema.json' was not found.")] };
  if (!record7(schema3) || !record7(schema3.configurations))
    return { valid: false, issues: [error("FORM_SCHEMA_INVALID", "$", !record7(schema3) ? "The Form schema must be a JSON object." : "The Form schema must contain a configurations object.")] };
  documentProperties(form3, schema3.configurations, "$", issues);
  if (record7(form3.formdef)) {
    if (Array.isArray(form3.formdef.children))
      controls(form3.formdef.children, "$.formdef.children", issues, reader, signal);
    else if (form3.formdef.children !== void 0 && form3.formdef.children !== null)
      issues.push(error("FORM_CHILDREN_MUST_BE_ARRAY", "$.formdef.children", "The Form definition children property must be an array.", form3.formdef.children));
  }
  signal?.throwIfAborted();
  return { valid: issues.length === 0, issues };
}
function validateCompactControlSubtree(value, source2, signal) {
  signal?.throwIfAborted();
  assertJson(value);
  const issues = validateFormControlStructure([value], "$", true).map((message) => error("CONTROL_STRUCTURE_INVALID", "$", message));
  controls([structuredClone(value)], "$", issues, schemaReader(source2), signal);
  return { valid: issues.length === 0, issues };
}

// dist/core/domains/form/native-text.js
var trimNativeFormText = trimBuilderWhitespace;
var hasNativeFormText = (value) => typeof value === "string" && !isBuilderWhitespace(value);

// dist/core/domains/form/mutation-primitives.js
var record8 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var FormMutationError = class extends Error {
  code;
  details;
  constructor(message, code, details, detailsRaw) {
    super(message);
    this.code = code;
    this.details = details;
    if (detailsRaw !== void 0)
      Object.defineProperty(this, "detailsRaw", { value: detailsRaw, enumerable: false });
  }
};
function requireFormMutation(condition, message) {
  if (!condition)
    throw new FormMutationError(message);
}
function formPointerSegments(pointer2) {
  requireFormMutation(hasNativeFormText(pointer2) && pointer2.startsWith("/") && !pointer2.split("/").slice(1).some((key2) => !key2), "'".concat(pointer2, "' is not a valid non-root JSON Pointer. (Parameter 'pointer')"));
  return pointer2.slice(1).split("/").map((key2) => key2.replace(/~1/g, "/").replace(/~0/g, "~"));
}
function formPointerParent(value, parts2) {
  let current = value;
  for (const key2 of parts2.slice(0, -1)) {
    current[key2] ??= {};
    if (!record8(current[key2]))
      throw new Error("The node must be of type 'JsonObject'.");
    current = current[key2];
  }
  return { parent: current, key: parts2.at(-1) };
}
function formPointerSet(value, pointer2, replacement) {
  const parts2 = formPointerSegments(pointer2);
  requireFormMutation(replacement !== null, "JSON Pointer value must be valid JSON.");
  const { parent, key: key2 } = formPointerParent(value, parts2);
  parent[key2] = structuredClone(replacement);
}
function formPointerSetNode(value, pointer2, replacement) {
  const { parent, key: key2 } = formPointerParent(value, formPointerSegments(pointer2));
  requireFormMutation(replacement !== null, "Object reference not set to an instance of an object.");
  parent[key2] = structuredClone(replacement);
}

// dist/core/domains/form/actions.js
var record9 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var requireAction = (condition, message) => {
  if (!condition)
    throw new FormMutationError(message);
};
function readForm(value) {
  assertJson(value);
  requireAction(record9(value), "Form definition must contain a JSON object.");
  const definition = structuredClone(value);
  const root = record9(definition.formDef) ? definition.formDef : record9(definition.formdef) ? definition.formdef : Array.isArray(definition.children) ? definition : void 0;
  requireAction(root, "Form definition must contain a formDef/formdef object or a root children array.");
  return { definition, root };
}
function requiredString(value, property2, description) {
  const text36 = value[property2];
  requireAction(hasNativeFormText(text36), "".concat(description, " must contain a non-empty ").concat(property2, "."));
  return text36;
}
function nodeString(value) {
  if (value == null)
    return null;
  if (typeof value === "string")
    return value;
  if (record9(value) || Array.isArray(value))
    throw new FormMutationError("The node must be of type 'JsonValue'.");
  const kind3 = typeof value === "number" ? "Number" : value ? "True" : "False";
  throw new FormMutationError("An element of type '".concat(kind3, "' cannot be converted to a 'System.String'."));
}
function nodeInt(value) {
  if (value == null)
    return null;
  if (typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647)
    return value;
  if (record9(value) || Array.isArray(value))
    throw new FormMutationError("The node must be of type 'JsonValue'.");
  const kind3 = typeof value === "string" ? "String" : typeof value === "number" ? "Number" : value ? "True" : "False";
  throw new FormMutationError("An element of type '".concat(kind3, "' cannot be converted to a 'System.Int32'."));
}
function findControl(root, id10) {
  if (root.children == null)
    throw new FormMutationError("Form definition must contain a children array.");
  if (!Array.isArray(root.children))
    throw new FormMutationError("The node must be of type 'JsonArray'.");
  const visit = (node2) => {
    if (Array.isArray(node2)) {
      for (const child2 of node2) {
        const found = visit(child2);
        if (found)
          return found;
      }
    } else if (record9(node2)) {
      if (node2.id === id10)
        return node2;
      if (Array.isArray(node2.children))
        return visit(node2.children);
    }
  };
  return visit(root.children);
}
function validateUsages(definition, root, usages) {
  const formType = nodeInt(definition.type), seen = /* @__PURE__ */ new Set();
  for (const usage of usages) {
    const key2 = "".concat(usage.type, ":").concat(usage.objectId, ":").concat(usage.attrPath);
    requireAction(!seen.has(key2), "Duplicate Action usage target.");
    seen.add(key2);
    if (usage.type === "form") {
      requireAction(!(nodeInt(definition.pagetype) === 3 && usage.attrPath.endsWith("/onReject")), "Public Form Action usage path '/formAction/onReject' is not supported.");
      const prefix4 = record9(definition.formdef) || record9(definition.formDef) ? "/formdef" : "";
      requireAction(["onLoad", "onSubmit", "onReject"].some((event) => usage.attrPath === "".concat(prefix4, "/formAction/").concat(event)), "Form Action usage path '".concat(usage.attrPath, "' is not supported."));
      if (record9(definition.formdef)) {
        if (usage.attrPath.endsWith("/onReject"))
          requireAction(formType === 2, "Form onReject Action usage is supported only for Approval forms (type 2).");
        else
          requireAction(formType != null && [1, 2, 3].includes(formType), "Form onLoad and onSubmit Action usages are supported only for request, approval, or public forms.");
      }
    } else {
      requireAction(findControl(root, usage.objectId), "Form control '".concat(usage.objectId, "' was not found."));
      const property2 = usage.attrPath.split("/").filter(Boolean).at(-1);
      requireAction(property2, "Control Action usage attrPath must be a JSON Pointer.");
      requireAction(usage.attrPath.startsWith("/attrs/") && ["control_event_rule", "input_change_action", "control_action"].includes(property2), "Control Action usage path '".concat(usage.attrPath, "' is not a supported Action-reference property."));
    }
  }
}
function parseUsages(value) {
  if (value === void 0)
    return [];
  requireAction(Array.isArray(value), "usages must be an array.");
  const usages = value;
  requireAction(usages.length <= 20, "usages cannot contain more than 20 references.");
  return usages.map((item3) => {
    requireAction(record9(item3) && (item3.type === "form" || item3.type === "control") && hasNativeFormText(item3.attrPath), "Each usage must contain type and attrPath; control usages must also contain objectId.");
    const usage = item3;
    if (usage.type === "control")
      requireAction(hasNativeFormText(usage.objectId), "Control usage must contain a non-empty objectId.");
    return {
      type: usage.type,
      objectId: usage.type === "control" ? trimNativeFormText(usage.objectId) : "",
      attrPath: trimNativeFormText(usage.attrPath)
    };
  });
}
function applyCompletedFormAction(value, action2, usages, expectedId = null) {
  requireAction(record9(action2), "ActionAgent artifact must contain a JSON object.");
  const replacement = structuredClone(action2), id10 = requiredString(replacement, "id", "Action");
  if (expectedId !== null && expectedId !== id10)
    throw new FormMutationError("ActionAgent changed the immutable Action ID during update.", "action_id_changed", { expectedActionId: expectedId, actualActionId: id10 });
  const { definition, root } = readForm(value);
  validateUsages(definition, root, usages);
  root.actions ??= [];
  requireAction(Array.isArray(root.actions), "Form definition property 'actions' must be an array.");
  const actions2 = root.actions, index2 = actions2.findIndex((existing) => record9(existing) && nodeString(existing.id) === id10);
  if (index2 < 0)
    actions2.push(replacement);
  else
    actions2[index2] = replacement;
  for (const usage of usages)
    formPointerSet(usage.type === "form" ? definition : findControl(root, usage.objectId), usage.attrPath, id10);
  if (replacement.steps != null && !Array.isArray(replacement.steps))
    throw new FormMutationError("The node must be of type 'JsonArray'.");
  const stepTypes = (replacement.steps ?? []).map((step) => {
    if (step == null)
      return null;
    if (!record9(step))
      throw new FormMutationError("The node must be of type 'JsonObject'.");
    return nodeString(step.type);
  }).filter(hasNativeFormText);
  const name = requiredString(replacement, "name", "Action");
  return { definition, content: { action: { id: id10, name, stepTypes }, usagesUpdated: usages.length } };
}
function applyFormActionArtifact(value, action2, usages = [], expectedId) {
  return applyCompletedFormAction(value, action2, parseUsages(usages.map((usage) => ({ ...usage }))), expectedId ?? null);
}
function getFormActions(value) {
  const { root } = readForm(value);
  if (!Array.isArray(root.actions))
    return [];
  return root.actions.map((action2) => {
    requireAction(record9(action2), "Each form action must be a JSON object.");
    const item3 = action2;
    requireAction(hasNativeFormText(item3.id) && hasNativeFormText(item3.name) && Array.isArray(item3.steps), "Each form action must contain non-empty id and name strings and a steps array.");
    return { id: item3.id, name: item3.name, stepTypes: item3.steps.map((step) => {
      requireAction(record9(step) && hasNativeFormText(step.type), "Each form action step must contain a non-empty type string.");
      return step.type;
    }) };
  });
}

// dist/core/domains/form/mutations.js
var record10 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function formRoot(definition) {
  const root = record10(definition.formDef) ? definition.formDef : record10(definition.formdef) ? definition.formdef : Array.isArray(definition.children) ? definition : void 0;
  requireValue(root && Array.isArray(root.children), "InvalidFormRoot", "Form definition must contain a formDef/formdef object or a root children array.");
  return root;
}
function findFormControl(children3, id10, parent) {
  const normalized2 = trimNativeFormText(text(id10, "controlId"));
  for (const [index2, value] of children3.entries()) {
    if (!record10(value))
      continue;
    if (value.id === normalized2)
      return { control: value, parent, siblings: children3, index: index2 };
    if (Array.isArray(value.children)) {
      const found = findFormControl(value.children, normalized2, value);
      if (found)
        return found;
    }
  }
}
function formPointerGet(value, pointer2) {
  if (["", "#", "$", "/"].includes(pointer2))
    return value;
  const normalized2 = pointer2.startsWith("#") ? pointer2.slice(1) : pointer2;
  requireValue(normalized2.startsWith("/"), "InvalidFormPointer", pointer2);
  let current = value;
  for (const part2 of normalized2.split("/").filter(Boolean).map((key2) => key2.replace(/~1/g, "/").replace(/~0/g, "~"))) {
    if (record10(current))
      current = current[part2];
    else if (Array.isArray(current) && /^\s*[+-]?\d+\s*$/.test(part2))
      current = current[Number(part2)];
    else
      return void 0;
  }
  return current;
}

// dist/core/native-json-naming.js
function isUpper(code) {
  return nativeUnicodeRanges.Lu.some(([first, last4]) => code >= first && code <= last4);
}
function nativeCamelCaseName(name) {
  if (!name.length || !isUpper(name.charCodeAt(0)))
    return name;
  const chars = name.split("");
  const lower = (index2) => {
    const code = chars[index2].charCodeAt(0);
    if (code > 127)
      throw new TypeError("SourceHost invariant character casing is required for non-ASCII JSON naming.");
    if (code >= 65 && code <= 90)
      chars[index2] = String.fromCharCode(code + 32);
  };
  for (let i = 0; i < chars.length; i++) {
    if (i === 1 && !isUpper(chars[i].charCodeAt(0)))
      break;
    if (i > 0 && i + 1 < chars.length && !isUpper(chars[i + 1].charCodeAt(0))) {
      if (chars[i + 1] === " ")
        lower(i);
      break;
    }
    lower(i);
  }
  return chars.join("");
}

// dist/core/native-json-enum.js
var integerTypes = { sbyte: { bits: 8, signed: true }, byte: { bits: 8, signed: false }, int16: { bits: 16, signed: true }, uint16: { bits: 16, signed: false }, int32: { bits: 32, signed: true }, uint32: { bits: 32, signed: false }, int64: { bits: 64, signed: true }, uint64: { bits: 64, signed: false } };
var converters = /* @__PURE__ */ new WeakMap();
function prepareNativeJsonEnumConverter(type2, encoder) {
  let byEncoder = converters.get(type2);
  if (!byEncoder) {
    byEncoder = /* @__PURE__ */ new Map();
    converters.set(type2, byEncoder);
  }
  let converter = byEncoder.get(encoder);
  if (!converter) {
    converter = new NativeJsonEnumConverter(type2, encoder);
    byEncoder.set(encoder, converter);
  }
  return converter;
}
function populationCount(value) {
  let count2 = 0;
  while (value) {
    value &= value - 1n;
    count2++;
  }
  return count2;
}
function convertedName(name, policy) {
  return policy === "none" ? name : policy === "camel-case" ? nativeCamelCaseName(name) : policy(name);
}
function trimStart(value) {
  let at6 = 0;
  while (at6 < value.length && isBuilderWhitespace(value[at6]))
    at6++;
  return value.slice(at6);
}
function trimEnd(value) {
  let at6 = value.length;
  while (at6 > 0 && isBuilderWhitespace(value[at6 - 1]))
    at6--;
  return value.slice(0, at6);
}
var NativeJsonEnumConverter = class {
  supported;
  #enumName;
  #flags;
  #encoder;
  #range;
  #fields = [];
  #index = /* @__PURE__ */ new Map();
  #writeCache = /* @__PURE__ */ new Map();
  #readCache = /* @__PURE__ */ new Map();
  #allowStrings;
  #allowNumbers;
  #namingPolicy;
  constructor(type2, encoder) {
    this.#enumName = type2.enumName;
    this.#flags = type2.flags;
    this.#encoder = encoder;
    this.#range = typeof type2.underlying === "string" ? integerTypes[type2.underlying] : void 0;
    this.supported = this.#range !== void 0;
    this.#allowStrings = type2.converter.allowStrings;
    this.#allowNumbers = type2.converter.allowNumbers;
    this.#namingPolicy = type2.converter.namingPolicy;
    if (!this.supported)
      return;
    const fields2 = type2.fields.map((field3) => {
      if (typeof field3.value !== "bigint" || !this.#inRange(field3.value))
        throw new TypeError("Actual CLR enum underlying values are required.");
      const attribute = Object.prototype.hasOwnProperty.call(field3, "attributeName");
      const kind3 = attribute ? "attribute" : this.#namingPolicy === "none" ? "default" : "policy";
      const originalName = attribute ? field3.attributeName : field3.name;
      const jsonName = this.#resolveName(originalName, this.#namingPolicy, kind3);
      return { key: BigInt.asUintN(64, field3.value), kind: kind3, originalName, jsonName };
    });
    if (type2.flags)
      fields2.sort((left, right) => populationCount(right.key) - populationCount(left.key));
    this.#fields.push(...fields2);
    for (const field3 of fields2) {
      this.#addField(field3);
      if (!this.#writeCache.has(field3.key))
        this.#writeCache.set(field3.key, serializeNativeJsonString(field3.jsonName, encoder));
      if (!this.#readCache.has(field3.jsonName))
        this.#readCache.set(field3.jsonName, field3.key);
    }
    if (this.#namingPolicy !== "none") {
      for (const field3 of fields2)
        if (field3.kind === "policy")
          this.#addField({ ...field3, kind: "default", jsonName: field3.originalName });
    }
  }
  #resolveName(name, policy, kind3) {
    const jsonName = kind3 === "attribute" ? name : name == null ? name : convertedName(name, policy);
    if (jsonName != null && typeof jsonName !== "string")
      throw new TypeError("A code-side enum naming policy must return a CLR string or null.");
    if (!jsonName || isBuilderWhitespace(jsonName[0]) || isBuilderWhitespace(jsonName.at(-1)) || this.#flags && jsonName.includes(","))
      throw new NativeJsonValueError("InvalidOperationException", "Enum type '".concat(this.#enumName, "' uses unsupported identifier '").concat(jsonName ?? "", "'. It must not be null, empty, or containing leading or trailing whitespace. Flags enums must additionally not contain commas."));
    return jsonName;
  }
  #addField(field3) {
    const key2 = ordinalIgnoreCaseKey(field3.jsonName), first = this.#index.get(key2);
    if (!first) {
      this.#index.set(key2, field3);
      return;
    }
    const conflicts = (current) => current.kind === "default" || field3.kind !== "default" && current.jsonName === field3.jsonName;
    if (conflicts(first) || first.conflicts?.some(conflicts))
      return;
    (first.conflicts ??= []).push(field3);
  }
  #inRange(value) {
    const range = this.#range;
    return range.signed ? value >= -(1n << BigInt(range.bits - 1)) && value < 1n << BigInt(range.bits - 1) : value >= 0n && value < 1n << BigInt(range.bits);
  }
  #value(key2) {
    return this.#range.signed ? BigInt.asIntN(this.#range.bits, key2) : BigInt.asUintN(this.#range.bits, key2);
  }
  readNumber(text36) {
    if (!this.supported || !this.#allowNumbers || !/^(-?[0-9]+)$/.test(text36) || !this.#range.signed && text36.startsWith("-"))
      return void 0;
    const value = BigInt(text36);
    return this.#inRange(value) ? value : void 0;
  }
  readString(text36) {
    return this.#allowStrings ? this.readPropertyName(text36) : void 0;
  }
  /** ReadAsPropertyNameCore ignores DictionaryKeyPolicy and does not require AllowStrings. */
  readPropertyName(text36) {
    if (!this.supported)
      return void 0;
    const source2 = trimBuilderWhitespace(text36), cached = this.#readCache.get(source2);
    if (cached !== void 0)
      return this.#value(cached);
    let value;
    if (/^[+-]?[0-9]+$/.test(source2)) {
      if (this.#allowNumbers) {
        const number = BigInt(source2);
        if (this.#inRange(number))
          value = number;
      }
    } else {
      let rest = source2, key2 = 0n;
      do {
        const comma = rest.indexOf(","), next = comma < 0 ? rest : trimEnd(rest.slice(0, comma));
        rest = comma < 0 ? "" : trimStart(rest.slice(comma + 1));
        const first = this.#index.get(ordinalIgnoreCaseKey(next));
        const match = first && (first.kind === "default" || first.jsonName === next ? first : first.conflicts?.find((field3) => field3.kind === "default" || field3.jsonName === next));
        if (!match)
          return void 0;
        key2 |= match.key;
        if (!rest) {
          value = this.#value(key2);
          break;
        }
      } while (rest);
    }
    if (value !== void 0 && this.#readCache.size < 64)
      this.#readCache.set(source2, BigInt.asUintN(64, value));
    return value;
  }
  #defined(key2) {
    if (!this.#flags)
      return this.#fields.some((field3) => field3.key === key2);
    let remaining = key2;
    for (const field3 of this.#fields)
      if (field3.key === 0n ? key2 === 0n : (remaining & field3.key) === field3.key) {
        remaining &= ~field3.key;
        if (remaining === 0n)
          return true;
      }
    return false;
  }
  #format(key2, policy) {
    if (!this.#flags) {
      const field3 = this.#fields.find((field4) => field4.key === key2);
      return this.#resolveName(field3.originalName, policy, field3.kind);
    }
    let remaining = key2;
    const names3 = [];
    for (const field3 of this.#fields)
      if (field3.key === 0n ? key2 === 0n : (remaining & field3.key) === field3.key) {
        remaining &= ~field3.key;
        names3.push(policy === "none" ? field3.jsonName : this.#resolveName(field3.originalName, policy, field3.kind));
        if (remaining === 0n)
          break;
      }
    return names3.join(", ");
  }
  #checkedValue(value) {
    if (typeof value !== "bigint" || !this.#inRange(value))
      throw new TypeError("A CLR enum value with its declared underlying range is required.");
    return BigInt.asUintN(64, value);
  }
  writeValue(value) {
    if (!this.supported)
      return void 0;
    const key2 = this.#checkedValue(value);
    if (this.#allowStrings) {
      const cached = this.#writeCache.get(key2);
      if (cached !== void 0)
        return cached;
      if (this.#defined(key2)) {
        const encoded = serializeNativeJsonString(this.#format(key2, "none"), this.#encoder);
        if (this.#writeCache.size < 64)
          this.#writeCache.set(key2, encoded);
        return encoded;
      }
    }
    return this.#allowNumbers ? value.toString() : void 0;
  }
  /** Encoded JSON property name, including quotes; undefined enum keys remain numeric property names. */
  writePropertyName(value, dictionaryKeyPolicy = "none") {
    if (!this.supported)
      return void 0;
    const key2 = this.#checkedValue(value), policy = dictionaryKeyPolicy === this.#namingPolicy ? "none" : dictionaryKeyPolicy;
    if (policy === "none") {
      const cached = this.#writeCache.get(key2);
      if (cached !== void 0)
        return cached;
    }
    if (this.#defined(key2)) {
      const encoded = serializeNativeJsonString(this.#format(key2, policy), this.#encoder);
      if (policy === "none" && this.#writeCache.size < 64)
        this.#writeCache.set(key2, encoded);
      return encoded;
    }
    return serializeNativeJsonString(value.toString(), this.#encoder);
  }
  /** BCL GetSchema ignores number handling and the integer component when strings are enabled. */
  getSchema(_numberHandling = 0) {
    if (!this.supported)
      return void 0;
    if (!this.#allowStrings)
      return { type: "integer" };
    return this.#flags ? { type: "string" } : { enum: this.#fields.map((field3) => field3.jsonName) };
  }
};

// dist/core/native-json-strict-enum.js
var limits2 = { sbyte: [-128n, 127n], byte: [0n, 255n], int16: [-32768n, 32767n], uint16: [0n, 65535n], int32: [-2147483648n, 2147483647n], uint32: [0n, 4294967295n], int64: [-9223372036854775808n, 9223372036854775807n], uint64: [0n, 18446744073709551615n] };
function createNativeStrictEnumConverter(type2) {
  const range = limits2[type2.underlying];
  if (!range || !type2.name || !type2.enumName)
    throw new TypeError("Complete actual StrictStringEnumConverter CLR metadata is required.");
  const fieldNames = /* @__PURE__ */ new Map();
  for (const field3 of type2.fields) {
    if (typeof field3.name !== "string" || typeof field3.value !== "bigint" || field3.value < range[0] || field3.value > range[1])
      throw new TypeError("The complete actual Enum.GetNames/GetValues metadata is required.");
    let values3 = fieldNames.get(field3.name);
    if (!values3) {
      values3 = /* @__PURE__ */ new Set();
      fieldNames.set(field3.name, values3);
    }
    values3.add(field3.value);
  }
  const writes = /* @__PURE__ */ new Map(), reads = /* @__PURE__ */ new Map();
  const readable = /* @__PURE__ */ new Map();
  for (const field3 of type2.fields) {
    if (typeof field3.canonicalName !== "string" || typeof field3.canonicalReadable !== "boolean" || !fieldNames.get(field3.canonicalName)?.has(field3.value) || field3.canonicalParsedValue !== null && (typeof field3.canonicalParsedValue !== "bigint" || field3.canonicalParsedValue < range[0] || field3.canonicalParsedValue > range[1]))
      throw new TypeError("Actual Enum.GetName and canonical TryParse metadata is required.");
    if (writes.has(field3.value) && (writes.get(field3.value) !== field3.canonicalName || readable.get(field3.value) !== field3.canonicalReadable))
      throw new TypeError("Aliases must retain the same actual Enum.GetName result.");
    writes.set(field3.value, field3.canonicalName);
    readable.set(field3.value, field3.canonicalReadable);
    if (field3.canonicalReadable) {
      if (field3.canonicalParsedValue === null || reads.has(field3.canonicalName) && reads.get(field3.canonicalName) !== field3.canonicalParsedValue)
        throw new TypeError("Canonical names must retain their same actual TryParse result.");
      reads.set(field3.canonicalName, field3.canonicalParsedValue);
    }
  }
  for (const [name, value] of reads)
    if (writes.get(value) !== name)
      throw new TypeError("An accepted canonical name requires its actual IsDefined and GetName result.");
  return Object.freeze({
    readName: (name) => reads.get(name),
    writeName: (value) => {
      if (typeof value !== "bigint" || value < range[0] || value > range[1])
        throw new TypeError("An actual CLR enum underlying value is required.");
      return writes.get(value);
    }
  });
}

// dist/core/native-json-date-time-offset.js
var ticksPerSecond2 = 10000000n;
var ticksPerMinute2 = 600000000n;
var ticksPerDay2 = 864000000000n;
var maxTicks3 = 3155378975999999999n;
var days365 = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
var days366 = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335, 366];
var leap = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
var daysBeforeYear2 = (year) => {
  const y = year - 1;
  return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
};
var utf8 = new TextEncoder();
function two(source2, at6) {
  const a = source2[at6], b = source2[at6 + 1];
  return a !== void 0 && b !== void 0 && a >= 48 && a <= 57 && b >= 48 && b <= 57 ? (a - 48) * 10 + b - 48 : void 0;
}
function parseOffset(source2, at6, data2) {
  const hours = two(source2, at6);
  if (hours === void 0)
    return false;
  data2.offsetHours = hours;
  if (source2.length - at6 === 2)
    return true;
  if (source2.length - at6 !== 5 || source2[at6 + 2] !== 58)
    return false;
  const minutes = two(source2, at6 + 3);
  if (minutes === void 0)
    return false;
  data2.offsetMinutes = minutes;
  return true;
}
function parseParts(source2) {
  if (source2.length < 10 || source2.length > 42)
    return void 0;
  const data2 = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0, fraction: 0, offsetHours: 0, offsetMinutes: 0, offsetToken: 0 };
  for (let at7 = 0; at7 < 4; at7++) {
    const b = source2[at7];
    if (b < 48 || b > 57)
      return void 0;
    data2.year = data2.year * 10 + b - 48;
  }
  const month = two(source2, 5), day = two(source2, 8);
  if (source2[4] !== 45 || source2[7] !== 45 || month === void 0 || day === void 0)
    return void 0;
  data2.month = month;
  data2.day = day;
  if (source2.length === 10)
    return data2;
  if (source2.length < 16 || source2[10] !== 84 || source2[13] !== 58)
    return void 0;
  const hour = two(source2, 11), minute = two(source2, 14);
  if (hour === void 0 || minute === void 0)
    return void 0;
  data2.hour = hour;
  data2.minute = minute;
  if (source2.length === 16)
    return data2;
  let token = source2[16], at6 = 17;
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  if (token !== 58 || source2.length < 19)
    return void 0;
  const second = two(source2, 17);
  if (second === void 0)
    return void 0;
  data2.second = second;
  if (source2.length === 19)
    return data2;
  token = source2[19];
  at6 = 20;
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  if (token !== 46 || source2.length < 21)
    return void 0;
  let digits2 = 0;
  const fractionEnd = Math.min(at6 + 16, source2.length);
  while (at6 < fractionEnd && source2[at6] >= 48 && source2[at6] <= 57) {
    if (digits2 < 7) {
      data2.fraction = data2.fraction * 10 + source2[at6] - 48;
      digits2++;
    }
    at6++;
  }
  if (data2.fraction !== 0)
    while (digits2 < 7) {
      data2.fraction *= 10;
      digits2++;
    }
  if (at6 === source2.length)
    return data2;
  token = source2[at6++];
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  return void 0;
}
function dateTicks2(data2) {
  if (data2.year === 0 || data2.month < 1 || data2.month > 12 || data2.day < 1 || data2.hour > 23 || data2.minute > 59 || data2.second > 59)
    return void 0;
  const months2 = leap(data2.year) ? days366 : days365;
  if (data2.day > months2[data2.month] - months2[data2.month - 1])
    return void 0;
  return BigInt(daysBeforeYear2(data2.year) + months2[data2.month - 1] + data2.day - 1) * ticksPerDay2 + BigInt(data2.hour * 3600 + data2.minute * 60 + data2.second) * ticksPerSecond2 + BigInt(data2.fraction);
}
function valueWithOffset(ticks, offset) {
  if (ticks - offset < 0n || ticks - offset > maxTicks3)
    return void 0;
  return new NativeJsonDateTimeOffsetValue(ticks, offset);
}
function tryParseNativeJsonDateTimeOffsetBytes(source2, resolveLocalOffset) {
  const data2 = parseParts(source2);
  if (!data2)
    return void 0;
  const ticks = dateTicks2(data2);
  if (ticks === void 0)
    return void 0;
  if (data2.offsetToken !== 0) {
    if (data2.offsetHours > 14 || data2.offsetMinutes > 59 || data2.offsetHours === 14 && data2.offsetMinutes !== 0)
      return void 0;
    let offset = BigInt(data2.offsetHours * 60 + data2.offsetMinutes) * ticksPerMinute2;
    if (data2.offsetToken === 45)
      offset = -offset;
    return valueWithOffset(ticks, offset);
  }
  if (!resolveLocalOffset)
    throw new TypeError("SourceHost local DateTimeOffset offset resolution is required.");
  const resolved = resolveLocalOffset({ kind: "local", ticks: ticks.toString(), source: "parsed" });
  if (typeof resolved.offsetTicks !== "string" || !/^[-]?[0-9]+$/.test(resolved.offsetTicks))
    throw new TypeError("Actual SourceHost TimeZoneInfo offset ticks are required.");
  return valueWithOffset(ticks, BigInt(resolved.offsetTicks));
}
function readNativeJsonDateTimeOffsetToken(rawLiteral, resolveLocalOffset) {
  const bytes = utf8.encode(rawLiteral.slice(1, -1));
  if (bytes.length < 10 || bytes.length > 252)
    return void 0;
  return tryParseNativeJsonDateTimeOffsetBytes(utf8.encode(getNativeJsonString(rawLiteral)), resolveLocalOffset);
}
function tryGetNativeJsonElementDateTimeOffset(element14, resolveLocalOffset) {
  const raw3 = element14.getRawText(), kind3 = element14.valueKind;
  if (kind3 !== "String")
    throw new NativeJsonValueError("InvalidOperationException", "The requested operation requires an element of type 'String', but the target element has type '".concat(kind3, "'."), nativeJsonRethrowableExceptionSource);
  const value = readNativeJsonDateTimeOffsetToken(raw3, resolveLocalOffset);
  return { success: value !== void 0, value: value ?? new NativeJsonDateTimeOffsetValue(0n) };
}
function writeNativeJsonDateTimeOffset(value) {
  if (!(value instanceof NativeJsonDateTimeOffsetValue))
    throw new TypeError("A code-side actual CLR DateTimeOffset value is required.");
  const totalDays = Number(value.ticks / ticksPerDay2);
  let low2 = 1, high2 = 1e4;
  while (low2 + 1 < high2) {
    const mid = Math.floor((low2 + high2) / 2);
    if (daysBeforeYear2(mid) <= totalDays)
      low2 = mid;
    else
      high2 = mid;
  }
  const dayOfYear = totalDays - daysBeforeYear2(low2), months2 = leap(low2) ? days366 : days365;
  let month = 1;
  while (dayOfYear >= months2[month])
    month++;
  const day = dayOfYear - months2[month - 1] + 1, seconds = Number(value.ticks % ticksPerDay2 / ticksPerSecond2);
  const pad = (n, width = 2) => n.toString().padStart(width, "0");
  let fraction = (value.ticks % ticksPerSecond2).toString().padStart(7, "0");
  while (fraction.endsWith("0"))
    fraction = fraction.slice(0, -1);
  const offsetMinutes = Number((value.offsetTicks < 0n ? -value.offsetTicks : value.offsetTicks) / ticksPerMinute2);
  return '"' + pad(low2, 4) + "-" + pad(month) + "-" + pad(day) + "T" + pad(Math.floor(seconds / 3600)) + ":" + pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60) + (fraction ? "." + fraction : "") + (value.offsetTicks < 0n ? "-" : "+") + pad(Math.floor(offsetMinutes / 60)) + ":" + pad(offsetMinutes % 60) + '"';
}
export { nativeCamelCaseName, prepareNativeJsonEnumConverter, createNativeStrictEnumConverter, readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset, tryGetNativeJsonElementDateTimeOffset, hasNativeFormText, trimNativeFormText, FormMutationError, requireFormMutation, canonicalFormControlType, normalizeNewFormDefinition, validateCompactWorkflowForm, validateFormControlStructure, validateWorkflowVariables, evaluateWorkflowNodeFinalStages, prepareWorkflowTerminalGraph, workflowIdentifier, checkedDashboardExecutionInput, checkedDataReportExecutionInput, formRoot, findFormControl, dataReportOutputLayout, WORKFLOW_VARIABLE_SCHEMA, validateWorkflowVariableRegistryIdentities, formPointerSet, formPointerGet, formPointerSetNode, validateCompactControlSubtree, normalizeWorkflowAgentInputs, taskOutcomeConstant, taskOutcomeSourceId, initializeCompleteDashboardForm, DASHBOARD_RESOURCE_REQUIREMENTS, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA, dashboardOptionalControls, dashboardResourceRequirements, validateDashboardResources, prepareDashboardPage, prepareDashboardPageUpdate, validateOfflineDashboardCandidate, prepareDashboardNativeDomain, checkedDashboardNativeSaveInput, checkDashboardExecutionTarget, prepareDataReportParentDomain, validateDataReportParentDomain, prepareDataReportDraftDomain, checkDataReportParentExecutionTarget, workflowGraphElements, workflowPathValues, WorkflowNodeContracts, workflowNodeSemanticErrors, workflowDocumentReferenceErrors, evaluateEmbeddedSchema, applyFormActionArtifact, getFormActions };
