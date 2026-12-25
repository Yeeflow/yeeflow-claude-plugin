import "./chunk-O6GIJIIM-part30.js";
import { assertJson, canonicalJson, object, exact, requireValue, sha256, deepFreeze, text, int64, trimBuilderWhitespace, parseNativeGuidExact, ProtocolError, serializeProviderJsonNode, materializeProviderJson, parseNativeJson, NativeJsonValueError, NativeJsonParseError, isBuilderWhitespace, serializeNativeJsonString, ordinalIgnoreCaseKey, getNativeJsonString, nativeJsonRethrowableExceptionSource, validateNativeJsonText, nativeJsonPosition, scanNativeJson } from "./chunk-O6GIJIIM-part27.js";
import { prepareDashboardPage, prepareDashboardPageUpdate, dashboardAnalyticsEntries, controlTreeEntries, createDashboardSetVariableAction, validateControlIds, validateDashboardActions, checkAppExecutionTarget, dashboardSaveContractHash, validateOfflineDashboardCandidate, normalizeNewFormDefinition, validateFormControlStructure } from "./chunk-O6GIJIIM-part30.js";
import { contentDigest, requireFixedResource, getNativeSchemaLeafIssues, validateResourceContents, NativeSchemaBuildError, nativeUnicodeRanges, NativeJsonDateTimeOffsetValue, NativeJsonDecimalValue, NativeJsonElement, NativeJsonDocument } from "./chunk-O6GIJIIM-part28.js";
import { prepareDataReportUpdate, validateOfflineDataReportCandidate, prepareDataReport, validateDataReport, validateDataReportResources, compileNativeJsonSchema } from "./chunk-O6GIJIIM-part29.js";


// dist/core/domains/dashboard-page/native-save.js
var same6 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var variable = function(name, valueType2) {
  return { exprType: "variable", valueType: valueType2, id: "__temp_" + name, type: "expr", name };
};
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
    requireValue(Array.isArray(p.edits) && p.edits.length > 0 && p.edits.every(function(edit) {
      return object(edit, "edit").kind !== "Title";
    }), "DashboardSavePageEditsRequired", "edits");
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
    if (analytics2.some(function({ control }) {
      return !["summary", "dashboard-chart"].includes(String(control.type));
    })) {
      requireValue(base.source?.proof === "McpListMetadata", "DashboardSaveRealSourceRequired", "source");
      page3.exts = analytics2.map(function({ control }) {
        assertJson(control.exts);
        return control.exts;
      });
      page3.ReportIds = analytics2.map(function({ control }) {
        return control.id;
      });
    }
    return deepFreeze({ base, page: page3, changedPaths: p.kind === "DashboardSaveCreate" ? ["/"] : ["/Title"] });
  }
  requireValue(base.source.proof === "McpListMetadata", "DashboardSaveRealSourceRequired", "source");
  requireValue(typeof i.actionId === "string", "DashboardSaveIntentInvalid", "actionId");
  const page2 = structuredClone(base.definition.LayoutView);
  page2.attrs = { container: { cw: "2", padding: [null, { top: "--sp--s0", right: "--sp--s0", bottom: "--sp--s0", left: "--sp--s0" }] } };
  const nodes2 = controlTreeEntries(page2).map(function(e) {
    return { ...e, control: e.control };
  }), section = nodes2.find(function(e) {
    return e.control.nv_label === "1_columns_section";
  })?.control ?? page2.children[0];
  const title = nodes2.find(function(e) {
    return e.control.nv_label === "section_title_text";
  }).control;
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
  const coll = nodes2.find(function(e) {
    return e.control.type === "collection";
  }).control;
  if (i.filterPositive)
    object(coll.attrs.data, "data").filter = [{ key: String(coll.id), pre: "and", left: base.source.fields.find(function(f) {
      return f.Type === "input_number";
    })?.FieldName ?? "", op: "3", right: "0", showCus: true }];
  if (i.filterPositive)
    prepareDashboardPageUpdate({ target: base.target, source: base.source, resources: resources3, baseline: { definition: base.definition, sourceSchemaHash: base.source.schemaHash, proof: "OfflineFixture" }, edits: [{ kind: "CollectionFilter", controlId: coll.id, value: object(coll.attrs.data, "data").filter }] });
  const reports = nodes2.filter(function(e) {
    return e.control.type === "summary" || e.control.type === "dashboard-chart";
  });
  page2.exts = reports.map(function({ control: c }) {
    const ex = structuredClone(object(c.exts, "exts")), a = object(ex.attr, "attr"), settings3 = object(a.settings, "settings");
    const f = base.source.fields.find(function(f2) {
      return f2.Type === "input_number";
    });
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
  page2.ReportIds = reports.map(function(e) {
    return e.control.id;
  });
  validateControlIds(page2);
  validateControlIds({ children: [{ id: i.actionId, type: "action" }] });
  requireValue(!nodes2.some(function(e) {
    return e.control.id === i.actionId;
  }), "DashboardSaveActionIdCollision", "id");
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
var same7 = function(a, b) {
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
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same7(input2.changedPaths, input2.preparation.diff.map(function(d) {
    return d.path;
  })) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "DashboardExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}

// dist/core/domains/data-report/parent.js
function dataReportOutputLayout(fields2) {
  return { layout: fields2.map(function(field3, index2) {
    return {
      DisplayName: field3.DisplayName,
      FieldName: field3.FieldName,
      FieldID: field3.FieldID,
      Show: true,
      Order: index2 + 1,
      Type: field3.Type,
      Mobile: 0,
      Rules: field3.Rules
    };
  }), sort: [], query: [], filter: [] };
}
function validateOutputColumns(definition, readNumberDefaults, readDefaultsByField) {
  const defaults2 = definition.views.filter(function(v) {
    return v.IsDefault;
  });
  requireValue(defaults2.length === 1 && defaults2[0].Type === 0, "DataReportParentDisplayInvalid", "views");
  const columns = object(defaults2[0].LayoutView, "LayoutView").layout;
  requireValue(Array.isArray(columns) && columns.length === definition.fields.length, "DataReportParentDisplayInvalid", "layout");
  definition.fields.forEach(function(f, i) {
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
  const readDefaults = input2.kind === "DataReportParentRename" ? Object.fromEntries(p.matrix.map(function(row) {
    const field3 = p.source.fields.find(function(field4) {
      return field4.FieldID === row.sourceFieldId;
    });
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
  requireValue(p.definition.listInfo.IsItemPerm === true && p.definition.views.every(function(v) {
    return v.IsItemPerm === false && canonicalJson(v.Read) === "[]";
  }), "DataReportDraftPermissionMismatch", "permissions");
  validateDataReport(p.definition, p.target, p.source, original, p.definition);
  return deepFreeze(p);
}

// dist/core/domains/data-report/execution.js
var same8 = function(a, b) {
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
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same8(input2.changedPaths, input2.preparation.diff.map(function(d) {
    return d.path;
  })) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every(function(s) {
    return typeof s === "string" && s.trim().length > 0;
  }), "DataReportExecutionScopeMismatch", "references/paths/scopes");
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
var record2 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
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
  const lists = new Set(value.listref.map(function(list5) {
    return list5.id;
  }));
  for (const variable5 of value.basic)
    if (["dict", "list"].includes(variable5.type))
      requireValue(lists.has(String(variable5.value)), "DanglingListReference", variable5.id);
  for (const list5 of value.listref) {
    requireValue(value.basic.some(function(variable5) {
      return ["dict", "list"].includes(variable5.type) && variable5.value === list5.id;
    }), "UnreferencedListDefinition", list5.id);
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
var stencil = function(node2) {
  return node2?.stencil?.id ?? "";
};
var str = function(value) {
  return typeof value === "string" ? value : void 0;
};
var array = function(value) {
  return Array.isArray(value) ? value : [];
};
function workflowGraphElements(nodes2) {
  return nodes2.flatMap(function(node2) {
    return [node2, ...workflowGraphElements(array(node2.children))];
  });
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
  const errors = [], descendants = workflowGraphElements(elements2), ids = descendants.map(function(n) {
    return n.id ?? "";
  });
  const alias2 = function(id10) {
    return aliasesById[id10] ?? id10;
  };
  if (ids.some(function(id10) {
    return !id10.trim();
  }))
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
  const nodes2 = elements2.filter(function(n) {
    return stencil(n) !== "SequenceFlow";
  }), flows = elements2.filter(function(n) {
    return stencil(n) === "SequenceFlow";
  });
  const nodesById = new Map(nodes2.map(function(n) {
    return [n.id, n];
  })), flowsById = new Map(flows.map(function(n) {
    return [n.id, n];
  }));
  if (!nodes2.length)
    errors.push("The graph must contain at least one workflow node.");
  for (const start of nodes2.filter(function(n) {
    return stencil(n) === "StartNoneEvent";
  }))
    if (flows.some(function(f) {
      return f.target?.id === start.id;
    }))
      errors.push("StartNoneEvent '".concat(alias2(start.id), "' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent."));
  for (const flow of flows) {
    const source2 = flow.source?.id, target6 = flow.target?.id;
    if (!source2 || !nodesById.has(source2))
      errors.push("SequenceFlow '".concat(flow.id, "' has an invalid source."));
    else if (!nodesById.get(source2).outgoing?.some(function(r) {
      return r.id === flow.id;
    }))
      errors.push("SequenceFlow '".concat(flow.id, "' is missing from its source outgoing references."));
    if (!target6 || !nodesById.has(target6))
      errors.push("SequenceFlow '".concat(flow.id, "' has an invalid target."));
    else if (!nodesById.get(target6).incoming?.some(function(r) {
      return r.id === flow.id;
    }))
      errors.push("SequenceFlow '".concat(flow.id, "' is missing from its target incoming references."));
    const conditions = array(flow.properties.conditioninfo), keys = conditions.filter(function(c) {
      return c && typeof c === "object";
    }).map(function(c) {
      return str(c.key);
    });
    if (keys.some(function(k) {
      return !k?.trim();
    }) || new Set(keys).size !== keys.length)
      errors.push("SequenceFlow '".concat(flow.id, "' condition keys must be nonempty and unique."));
    conditions.forEach(function(condition, i) {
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
      errors.push("SequenceFlows '".concat(pair.map(function(n) {
        return alias2(n.id);
      }).sort().join("', '"), "' connect the same source and target. Two workflow nodes may have at most one directed SequenceFlow between them."));
  for (const node2 of nodes2) {
    for (const reference of node2.incoming ?? [])
      if (!flowsById.has(reference.id) || flowsById.get(reference.id).target?.id !== node2.id)
        errors.push("Node '".concat(node2.id, "' has an invalid incoming reference '").concat(reference.id, "'."));
    for (const reference of node2.outgoing ?? []) {
      const root = flowsById.get(reference.id), child2 = array(node2.children).find(function(n) {
        return stencil(n) === "SequenceFlow" && n.id === reference.id && n.source?.id === node2.id && n.source?.port === "start";
      });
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
  for (const group2 of [...positions.values()].filter(function(g) {
    return g.length > 1;
  }).sort(function(a, b) {
    return a[0].position.x - b[0].position.x || a[0].position.y - b[0].position.y;
  }))
    errors.push("Workflow nodes '".concat(group2.map(function(n) {
      return alias2(n.id);
    }).sort().join("', '"), "' share position (").concat(group2[0].position.x, ", ").concat(group2[0].position.y, ")."));
  for (const task2 of nodes2.filter(function(n) {
    return ["CandidateTask", "MultiAssignmentTask"].includes(stencil(n));
  })) {
    const type2 = task2.properties.tasktype ?? task2.properties["tasktype "];
    if (!["approve", "complete"].includes(String(type2)))
      continue;
    const outgoing = flows.filter(function(f) {
      return f.source?.id === task2.id;
    });
    for (const flow of outgoing) {
      const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
      if (type2 === "approve" && outgoing.length === 1 && outcome === void 0 && !conditions.length)
        continue;
      const compatible = type2 === "approve" ? ["Approved", "Rejected"].includes(outcome ?? "") : outcome === "Completed";
      const matching = conditions.some(function(c) {
        return c.op === "s.=" && c.group === "string" && typeof c.left === "string" && typeof c.right === "string" && matchesTaskOutcome(c.left, c.right, task2.id, outcome ?? "");
      });
      if (!compatible || !matching)
        errors.push("Outgoing SequenceFlow '".concat(alias2(flow.id), "' from ").concat(stencil(task2), " '").concat(alias2(task2.id), "' with tasktype '").concat(type2, "' must contain an s.=/string condition comparing that task's Outcome with the explicit business taskOutcome ").concat(type2 === "approve" ? "Approved or Rejected." : "Completed."));
    }
  }
  for (const flow of flows) {
    const source2 = nodesById.get(flow.source?.id ?? ""), target6 = nodesById.get(flow.target?.id ?? "");
    if (source2 && target6 && ["CandidateTask", "MultiAssignmentTask"].includes(stencil(source2)) && stencil(target6) === "EndRejectEvent" && (source2.properties.tasktype ?? source2.properties["tasktype "]) === "approve" && taskOutcome(array(flow.properties.conditioninfo)) !== "Rejected")
      errors.push("SequenceFlow '".concat(alias2(flow.id), "' targets EndRejectEvent directly from task '").concat(alias2(source2.id), "', so an approval task route must use taskOutcome Rejected."));
  }
  for (const task2 of nodes2.filter(function(n) {
    return ["CandidateTask", "MultiAssignmentTask"].includes(stencil(n));
  })) {
    const groups = /* @__PURE__ */ new Map();
    for (const flow of flows.filter(function(f) {
      return f.source?.id === task2.id;
    })) {
      const conditions = array(flow.properties.conditioninfo), outcome = taskOutcome(conditions);
      if (conditions.length === 1 && outcome)
        groups.set(outcome, [...groups.get(outcome) ?? [], flow]);
    }
    for (const [outcome, group2] of groups)
      if (group2.length > 1)
        errors.push("Task '".concat(alias2(task2.id), "' has multiple SequenceFlows '").concat(group2.map(function(n) {
          return alias2(n.id);
        }).sort().join("', '"), "' gated only by the same taskOutcome ").concat(outcome, ". Add distinct business conditions or keep only one route. If one route represents rejection, create the source with tasktype 'approve' and use taskOutcome Rejected."));
  }
  const ordinary = reachable(nodes2.filter(function(n) {
    return stencil(n) === "StartNoneEvent";
  }).map(function(n) {
    return n.id;
  }), flows);
  for (const signal of nodes2.filter(function(n) {
    return stencil(n) === "SignalEvent";
  })) {
    const branch = reachable([signal.id], flows), shared = [...branch].filter(function(id10) {
      return ordinary.has(id10);
    }).map(alias2).sort();
    if (shared.length)
      errors.push("SignalEvent branch '".concat(alias2(signal.id), "' shares node(s) '").concat(shared.join("', '"), "' with an ordinary StartNoneEvent branch. SignalEvent branches must be independent and may not merge into ordinary branches."));
    const ends2 = [...branch].filter(function(id10) {
      return id10 !== signal.id && ["EndNoneEvent", "EndRejectEvent"].includes(stencil(nodesById.get(id10)));
    }).map(alias2).sort();
    if (ends2.length)
      errors.push("SignalEvent branch '".concat(alias2(signal.id), "' reaches end event(s) '").concat(ends2.join("', '"), "'. SignalEvent branches must terminate naturally at their final business node without EndNoneEvent or EndRejectEvent."));
  }
  const ends = /* @__PURE__ */ new Map();
  for (const node2 of nodes2.filter(function(n) {
    return stencil(n) === "EndNoneEvent";
  })) {
    const behavior = Object.fromEntries(Object.entries(node2.properties).filter(function([name]) {
      return name !== "documentation";
    }).sort(function([a], [b]) {
      return a < b ? -1 : a > b ? 1 : 0;
    }));
    const key2 = JSON.stringify(behavior);
    ends.set(key2, [...ends.get(key2) ?? [], node2]);
  }
  for (const group2 of ends.values())
    if (group2.length > 1)
      errors.push("Equivalent normal end nodes '".concat(group2.map(function(n) {
        return alias2(n.id);
      }).sort().join("', '"), "' are redundant. Route their incoming SequenceFlows to one shared EndNoneEvent and remove the other end nodes."));
  const loops = nodes2.filter(function(n) {
    return stencil(n) === "Loop";
  }), bodies = nodes2.filter(function(n) {
    return stencil(n) === "LoopBody";
  }), paired = /* @__PURE__ */ new Map();
  const connectors = function(business, connections) {
    const selected = business.filter(function(n) {
      return stencil(n) === "Connector";
    }).sort(function(a, b) {
      return alias2(a.id) < alias2(b.id) ? -1 : alias2(a.id) > alias2(b.id) ? 1 : 0;
    });
    for (const node2 of selected)
      if (connections.filter(function(f) {
        return f.target?.id === node2.id;
      }).length < 2)
        errors.push("Connector '".concat(alias2(node2.id), "' must merge at least two incoming SequenceFlows."));
    for (const node2 of selected)
      if (!connections.some(function(f) {
        return f.source?.id === node2.id;
      }))
        errors.push("Connector '".concat(alias2(node2.id), "' must have at least one outgoing SequenceFlow; it cannot be a terminal or no-op placeholder."));
  };
  for (const loop of loops) {
    const ref = str(loop.bodyRef);
    if (!ref?.trim() || !bodies.some(function(n) {
      return n.id === ref;
    })) {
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
    const children3 = array(body.children), business = children3.filter(function(n) {
      return stencil(n) !== "SequenceFlow";
    }), connections = children3.filter(function(n) {
      return stencil(n) === "SequenceFlow";
    });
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
    if (business.length && !connections.some(function(f) {
      return f.source?.id === body.id && business.some(function(n) {
        return n.id === f.target?.id;
      });
    }))
      errors.push("LoopBody '".concat(alias2(body.id), "' must start its child workflow with a SequenceFlow from the LoopBody to a child business node."));
    const childIds = new Set(business.map(function(child2) {
      return child2.id;
    }));
    for (const flow of connections) {
      if (!(flow.source?.id === body.id || childIds.has(flow.source?.id ?? "")) || !childIds.has(flow.target?.id ?? ""))
        errors.push("LoopBody '".concat(alias2(body.id), "' SequenceFlow '").concat(alias2(flow.id), "' must stay inside its loop body."));
    }
    const reachableChildren = reachable([body.id], connections);
    for (const child2 of business)
      if (!reachableChildren.has(child2.id))
        errors.push("LoopBody '".concat(alias2(body.id), "' child '").concat(alias2(child2.id), "' must be reachable from the loop body entry."));
    connectors(business, connections);
    for (const flow of connections.filter(function(f) {
      return f.source?.id === body.id && f.source?.port !== "start";
    }))
      errors.push("LoopBody '".concat(alias2(body.id), "' outgoing SequenceFlow '").concat(alias2(flow.id), "' source.port must be 'start'."));
  }
  for (const node2 of nodes2.filter(function(n) {
    return stencil(n) === "LoopBreak";
  }))
    errors.push("LoopBreak '".concat(alias2(node2.id), "' is valid only inside LoopBody.children."));
  for (const loop of loops) {
    const body = bodies.find(function(n) {
      return n.resourceid === loop.bodyRef;
    });
    if (body && !flows.some(function(f) {
      return f.source?.id === loop.id && f.target?.id === body.id;
    }))
      errors.push("Loop '".concat(alias2(loop.id), "' must connect to its paired LoopBody '").concat(alias2(body.id), "' with a top-level SequenceFlow."));
  }
  const signals = reachable(nodes2.filter(function(n) {
    return stencil(n) === "SignalEvent";
  }).map(function(n) {
    return n.id;
  }), flows);
  if (nodes2.some(function(n) {
    return stencil(n) === "StartNoneEvent";
  })) {
    for (const node2 of nodes2.filter(function(n) {
      return stencil(n) !== "SignalEvent";
    }))
      if (!ordinary.has(node2.id) && !signals.has(node2.id))
        errors.push("Ordinary workflow node '".concat(alias2(node2.id), "' (").concat(stencil(node2), ") is not reachable from any StartNoneEvent."));
  }
  for (const gateway of nodes2.filter(function(n) {
    return stencil(n) === "InclusiveGateway";
  })) {
    if (!flows.some(function(f) {
      return f.target?.id === gateway.id;
    }))
      errors.push("InclusiveGateway '".concat(alias2(gateway.id), "' must have at least one incoming SequenceFlow."));
    if (!flows.some(function(f) {
      return f.source?.id === gateway.id;
    }))
      errors.push("InclusiveGateway '".concat(alias2(gateway.id), "' must have at least one outgoing SequenceFlow."));
  }
  connectors(nodes2, flows);
  for (const type2 of new Set(requiredNodeTypes))
    if (!nodes2.some(function(n) {
      return stencil(n) === type2;
    }))
      errors.push("The user explicitly required a ".concat(type2, " node, but the final graph does not contain one."));
  return { valid: errors.length === 0, errors };
}

// dist/core/domains/workflow/graph.js
function prepareWorkflowTerminalGraph(nodeIds, templates) {
  requireValue(Array.isArray(nodeIds) && nodeIds.length === 3 && new Set(nodeIds).size === 3, "DuplicateWorkflowNode", "nodeIds");
  const nodes2 = ["StartNoneEvent", "EndNoneEvent", "SequenceFlow"].map(function(type2, i) {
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
  const ref = function(node2) {
    return { id: node2.id, resourceid: node2.resourceid };
  };
  start.outgoing = [ref(route)];
  end.incoming = [ref(route)];
  route.source = ref(start);
  route.target = ref(end);
  return nodes2;
}

// dist/core/domains/workflow/node-contract.js
var record3 = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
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
    node2.enum = Object.keys(node2.enum).map(function(code) {
      return typedCode(code, type2);
    });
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
        item3.forEach(function(child2, i) {
          return visit(child2, segments.slice(1), "".concat(location, "[").concat(i, "]"));
        });
    } else if (segments.length === 1)
      result2.push({ path: location, value: item3 });
    else
      visit(item3, segments.slice(1), location);
  }
  visit(value, path.split(".").map(function(s) {
    return s.trim();
  }).filter(Boolean), "");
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
  const path = "schemas/workflow/node/".concat(type2, "/schema.json"), matches6 = resources3.filter(function(r) {
    return r.relativePath.toLowerCase() === path.toLowerCase();
  });
  requireValue(matches6.length === 1 && matches6[0].kind === "Schema", "MissingWorkflowResource", path);
  const schema3 = object(JSON.parse(matches6[0].content), path);
  requireValue(Array.isArray(schema3.control_types) && schema3.control_types.includes(type2), "WorkflowTemplateTypeMismatch", type2);
  const configuration2 = object(object(schema3.configurations, "configurations").properties, "properties"), definitions = object(configuration2.properties, "properties");
  const required3 = Array.isArray(configuration2.required) ? [...new Set(configuration2.required.filter(function(v) {
    return typeof v === "string" && !!v.trim();
  }).map(function(v) {
    return v.trim();
  }))] : [];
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
  requireValue(required3.every(function(name) {
    return Object.hasOwn(properties2, name);
  }), "InvalidWorkflowNodeContract", path);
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
  const add = function(message, propertyPointer = "") {
    errors.push(message);
    options.onIssue?.(message, propertyPointer);
  };
  const pointer2 = function(property2) {
    return "/" + property2.replaceAll("~", "~0").replaceAll("/", "~1");
  };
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
      add("Workflow node '".concat(type2, "' property '").concat(name, "' is invalid: ").concat([...new Set(result2.diagnostics.flatMap(function(detail) {
        return Object.values(detail.errors);
      }))].join("; ") || "value does not match its nested Schema."), pointer2(name));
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
  const paths2 = [...new Set(Object.values(contract3.properties).flatMap(function(p) {
    return p.formulaPaths;
  }))];
  for (const path of paths2.filter(function(p) {
    return p === "variablesetting[].value";
  }))
    if (workflowPathValues(values3, path).some(function(v) {
      return !Array.isArray(v.value);
    }))
      add("Workflow node '".concat(type2, "' formula path '").concat(path, "' must be a Formula token array. Use [] as the temporary placeholder; do not wrap it in {type:2,value:[...]}."));
  const emptyFormulaPaths = [...new Set(paths2.flatMap(function(p) {
    return workflowPathValues(values3, p);
  }).filter(function(v) {
    return Array.isArray(v.value) && !v.value.length;
  }).map(function(v) {
    return v.path;
  }))].sort();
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
var record4 = function(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
};
var str2 = function(v) {
  return typeof v === "string" ? v : void 0;
};
var blank2 = function(v) {
  return typeof v !== "string" || !v.trim();
};
var digits = function(v) {
  return typeof v === "string" && /^[0-9]+$/.test(v);
};
var zeroGuid = "00000000-0000-0000-0000-000000000000";
function taskAssignments(alias2, path, assignments, errors) {
  assignments.forEach(function(row, i) {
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
  const form3 = context3.pages.find(function(page2) {
    return parseNativeGuidExact(page2.id, "D") === parsed;
  });
  if (!form3)
    return ["".concat(prefix4, " must reference an existing Form GUID from the workflow Context Frame; '").concat(value, "' was not found.")];
  const role2 = type2 === "StartNoneEvent" ? 1 : 2;
  return form3.type === role2 ? [] : ["".concat(prefix4, " must reference a ").concat(role2 === 1 ? "request" : "task", " Form (type = ").concat(role2, "); '").concat(value, "' has type=").concat(form3.type, ".")];
}
function workflowNodeSemanticErrors(node2, contract3, alias2 = node2.id, context3, requiredExpressionTargets = context3?.requiredExpressionTargets ?? []) {
  const type2 = node2.stencil.id, properties2 = node2.properties, errors = workflowTaskFormReferenceErrors(type2, properties2, context3).map(function(e) {
    return "Element '".concat(alias2, "': ").concat(e);
  });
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
  for (const path of new Set(Object.values(contract3.properties).flatMap(function(p) {
    return p.guidPaths;
  })))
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
    properties2.notifyrules.forEach(function(rule, i) {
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
var record5 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
function workflowLoopVariableReferenceErrors(type2, properties2, variables6) {
  const source2 = properties2.loopValue;
  if (type2 !== "Loop" || properties2.loopType !== "list" || !record5(source2) || typeof source2.value !== "string" || !source2.value.trim() || !variables6)
    return [];
  const id10 = source2.value, variable5 = variables6.basic.find(function(item3) {
    return item3.id === id10;
  });
  if (variable5?.type === "list")
    return [];
  const reference = variables6.listref.find(function(item3) {
    return item3.id === id10;
  });
  if (reference) {
    const owners = variables6.basic.filter(function(item3) {
      return item3.type === "list" && item3.value === reference.id;
    }).map(function(item3) {
      return item3.id;
    });
    const hint = owners.length ? "Use its owning basic Workflow list variable ID '".concat(owners.join("' or '"), "'.") : "Use the owning basic Workflow list variable ID.";
    return ["Loop.loopValue.value '".concat(id10, "' is a listref schema ID, not a runtime Workflow list variable. ").concat(hint)];
  }
  return ["Loop.loopValue.value '".concat(id10, "' does not identify a basic Workflow variable of type 'list'.")];
}
function workflowDocumentReferenceErrors(type2, properties2, approvedRequest) {
  if (type2 !== "GenerateDocument" || !Array.isArray(properties2.templateFiles))
    return [];
  const ids = function(labels) {
    return new Set([...approvedRequest.matchAll(new RegExp("(?:".concat(labels.join("|"), ")[^0-9]{0,40}([1-9][0-9]{5,})"), "gi"))].map(function(match) {
      return match[1];
    }));
  };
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
    if (variables6.listref.some(function(item3) {
      return item3.id === id10;
    }))
      return ["SequenceFlow conditioninfo[".concat(i, "].left uses listref ID '").concat(id10, "' as a direct list field. A listref is a schema identity, not a runtime variable or field identity. ").concat(insideLoopBody ? "Use a type 2 Formula placeholder and delegate the current Loop item field 'LoopItem.".concat(prop, "' through FormulaAgent.") : "Use the exact context-confirmed field identity or a Formula expression.")];
    const owner = variables6.listref.find(function(item3) {
      return item3.fields.some(function(field3) {
        return field3.id === id10 || field3.id === prop;
      });
    });
    if (insideLoopBody && owner) {
      const field3 = owner.fields.find(function(field4) {
        return field4.id === id10 || field4.id === prop;
      });
      return ["SequenceFlow conditioninfo[".concat(i, "].left references Workflow list field '").concat(field3.id, "' inside a LoopBody. Current Loop item fields must use a type 2 Formula placeholder and FormulaAgent with 'LoopItem.").concat(field3.id, "', not a type 1 list_field reference.")];
    }
    if (workflowType === 1) {
      if (!owningListFields)
        return ["SequenceFlow conditioninfo[".concat(i, "].left requires fields from the owning Data List context.")];
      if (!owningListFields.some(function(field3) {
        return field3.InternalName === id10 && field3.FieldName === prop;
      }))
        return ["SequenceFlow conditioninfo[".concat(i, "].left references an unknown Data List field (id '").concat(id10, "', prop '").concat(prop, "'). Copy id from InternalName and prop from FieldName of the same field.")];
    }
  }
  return [];
}
function workflowScopedSequenceFlows(nodes2, insideLoopBody = false) {
  return nodes2.flatMap(function(node2) {
    return [
      ...node2.stencil.id === "SequenceFlow" ? [{ node: node2, insideLoopBody }] : [],
      ...workflowScopedSequenceFlows(node2.children ?? [], insideLoopBody || node2.stencil.id === "LoopBody")
    ];
  });
}

// dist/core/domains/workflow/node-validation.js
var ordinal = function(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
};
function workflowPositionConflicts(nodes2, aliases2 = {}) {
  const positions = /* @__PURE__ */ new Map();
  for (const node2 of nodes2)
    if (node2.stencil.id !== "SequenceFlow" && node2.position?.x !== void 0 && node2.position.y !== void 0) {
      const { x, y } = node2.position, key2 = JSON.stringify([x, y]);
      if (!positions.has(key2))
        positions.set(key2, { x, y, nodes: [] });
      positions.get(key2).nodes.push({ alias: aliases2[node2.id] ?? node2.id, id: node2.id, type: node2.stencil.id });
    }
  return [...positions.values()].filter(function(item3) {
    return item3.nodes.length > 1;
  }).sort(function(a, b) {
    return a.x - b.x || a.y - b.y;
  }).map(function(item3) {
    return { ...item3, nodes: item3.nodes.sort(function(a, b) {
      return ordinal(a.alias, b.alias);
    }) };
  });
}
function evaluateWorkflowNodeFinalStages(elements2, resources3, context3, state = {}, onNodeIssue) {
  const aliases2 = state.aliasesById ?? {}, formulaFailures = state.formulaFailures ?? {}, expressionFailures = state.expressionFailures ?? {};
  const warnings = [...Object.entries(formulaFailures), ...Object.entries(expressionFailures)].sort(function([a], [b]) {
    return ordinal(a, b);
  }).map(function([target6, failure]) {
    return "Delegation for '".concat(target6, "' failed with ").concat(failure.code, ": ").concat(failure.message);
  });
  const topology = evaluateWorkflowTopology(elements2, aliases2, state.requiredNodeTypes), descendants = workflowGraphElements(elements2);
  if (descendants.some(function(node2) {
    return !node2.id?.trim() || !node2.resourceid?.trim() || node2.id !== node2.resourceid;
  }) || new Set(descendants.map(function(node2) {
    return node2.id;
  })).size !== descendants.length)
    return { valid: false, errors: topology.errors, warnings, positionConflicts: [] };
  const nodes2 = elements2.filter(function(node2) {
    return node2.stencil.id !== "SequenceFlow";
  }), flows = elements2.filter(function(node2) {
    return node2.stencil.id === "SequenceFlow";
  });
  const contracts = new WorkflowNodeContracts(resources3);
  const errors = nodes2.flatMap(function(node2) {
    return workflowLoopVariableReferenceErrors(node2.stencil.id, node2.properties, context3?.variables);
  });
  for (const flow of workflowScopedSequenceFlows(elements2))
    errors.push(...workflowDirectFlowReferenceErrors(flow.node.properties.conditioninfo ?? [], context3?.variables, flow.insideLoopBody, context3?.workflowType, context3?.owningListFields));
  for (const node2 of nodes2.filter(function(node3) {
    return node3.stencil.id === "ContentList" && ["edit", "remove"].includes(String(node3.properties.type));
  }))
    if (!Array.isArray(node2.properties.wheres) || !node2.properties.wheres.length)
      errors.push("ContentList '".concat(aliases2[node2.id] ?? node2.id, "' with operation '").concat(node2.properties.type, "' requires at least one wheres condition configured through data_filter_configure."));
  errors.push(...topology.errors);
  for (const [nodeIndex, node2] of elements2.entries()) {
    const addNodeError = function(hint, path = "") {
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
    const properties2 = Object.fromEntries(Object.entries(node2.properties).filter(function([name]) {
      return Object.hasOwn(contract3.properties, name);
    }));
    const result2 = contracts.evaluate(node2.stencil.id, properties2, {
      allowFormulaPlaceholders: Object.keys(formulaFailures).some(function(target6) {
        return target6.startsWith(alias2 + ":");
      }),
      onIssue: function(hint, path) {
        return addNodeError("Element '".concat(alias2, "': ").concat(hint), "/properties" + path);
      }
    });
    for (const path of result2.emptyFormulaPaths)
      if (!Object.hasOwn(formulaFailures, "".concat(alias2, ":").concat(path)))
        addNodeError("Element '".concat(alias2, "': formula path '").concat(path.replace(/\[\d+\]/g, "[]"), "' must be populated through workflow_nodes_delegate_formula."), "/properties" + path.replace(/\[(\d+)\]/g, ".$1").split(".").map(function(segment) {
          return "/" + segment;
        }).join(""));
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
var record6 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var truthy = function(value) {
  return value !== void 0 && value !== null && value !== false && value !== "" && value !== 0;
};
var nativeText = function(value) {
  return typeof value === "string" ? value : JSON.stringify(value);
};
var fallback = function(value, defaultValue2) {
  return structuredClone(truthy(value) ? value : defaultValue2);
};
var aliases = { select: "radio", file: "file-upload", "file-upload-merge": "file-upload", organization: "organization-picker", number_int: "input_number", table: "table-v2" };
var canonicalFormControlType = function(type2) {
  return Object.hasOwn(aliases, type2) ? aliases[type2] : type2;
};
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
  attrs.columns = { "1": { list: Array.from({ length: columns }, function(_, i) {
    const value = widths === void 0 ? Math.trunc(100 / columns) : widths[i];
    return truthy(value) ? { value: structuredClone(value), unit: "%" } : null;
  }) } };
  attrs.rows = { "1": { list: Array.from({ length: rows5 }, function(_, i) {
    return { value: fallback(heights?.[i], 30), unit: "px" };
  }) } };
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
    control.attrs.choices = control.attrs.choices.map(function(choice) {
      return record6(choice) && typeof choice.value === "string" ? choice.value : choice;
    });
  if (control.type === "checkbox" && record6(configurations) && record6(configurations.value) && configurations.value.valueType === "array") {
    if (control.value === false)
      delete control.value;
    else if (typeof control.value === "string" || typeof control.value === "number")
      control.value = [String(control.value)];
  }
  return control;
}

// dist/core/domains/form/compact.js
var record7 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var nonblank2 = function(value) {
  return typeof value === "string" && !!value.trim();
};
var jsonPath = function(path, key2) {
  return "".concat(path, "['").concat(key2.replace(/'/g, "\\'"), "']");
};
var error = function(code, path, message, fragment = void 0, schemaPath = null, suggestedFix = null) {
  return { code, path, message, fragment: fragment === void 0 ? null : structuredClone(fragment), schemaPath, suggestedFix };
};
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
  for (const key2 of pointer2.split("/").slice(1).map(function(part2) {
    return part2.replace(/~1/g, "/").replace(/~0/g, "~");
  })) {
    if (!record7(current) && !Array.isArray(current))
      return void 0;
    current = Array.isArray(current) ? current[Number(key2)] : current[key2];
  }
  return current;
}
function appendPointer(path, pointer2) {
  const segments = pointer2.replace(/^#/, "").split("/").slice(1).filter(Boolean).map(function(part2) {
    return part2.replace(/~1/g, "/").replace(/~0/g, "~");
  });
  return path + segments.map(function(key2) {
    return /^[+-]?\d+$/.test(key2.trim()) && Number(key2) >= -2147483648 && Number(key2) <= 2147483647 ? "[".concat(key2, "]") : jsonPath("", key2);
  }).join("");
}
function embedded(schemaText, value, path) {
  return evaluateEmbeddedSchema(schemaText, value).map(function(issue3) {
    return error(issue3.code, appendPointer(path, issue3.instancePointer), issue3.message, at2(value, issue3.instancePointer) ?? value, issue3.schemaPointer, issue3.suggestedFix);
  });
}
function scalar(value, type2, definition, path, issues) {
  if (flag(definition.isFormulaVars) && record7(value)) {
    const valid2 = ["exprType", "valueType", "id", "type", "name"].every(function(key2) {
      return nonblank2(value[key2]);
    }) && value.type === "expr" && ["variable", "list_field", "application", "simple"].includes(String(value.exprType));
    if (!valid2) {
      issues.push(error("FORMULA_VARIABLE_INVALID", path, "Expected a complete variable, List field, context, instance, or static reference object.", value));
      return;
    }
    if (type2 === "string")
      return;
  }
  const alternatives2 = definition.acceptedValueTypes;
  const valid = Array.isArray(alternatives2) ? alternatives2.some(function(name) {
    return typeof name === "string" && (name === "string" ? typeof value === "string" : matches2(value, name));
  }) : matches2(value, type2);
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
      slots = value.slice(1).map(function(item3, index2) {
        return ["[".concat(index2 + 1, "]"), item3];
      });
    else if (record7(value) && Object.keys(value).length > 0 && Object.keys(value).every(function(key2) {
      return ["1", "2", "3"].includes(key2);
    }))
      slots = Object.entries(value).map(function([key2, item3]) {
        return ["['".concat(key2, "']"), item3];
      });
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
      value.forEach(function(item3, index2) {
        if (item3 !== null)
          scalar(item3, type2, definition, "".concat(path, "[").concat(index2, "]"), issues);
      });
    return;
  }
  scalar(value, type2, definition, path, issues);
  if (flag(definition.validateItems) && record7(definition.items) && Array.isArray(value)) {
    const itemDefinition = definition.items;
    value.forEach(function(item3, index2) {
      return item3 !== null ? validateDefinition(item3, itemDefinition, "".concat(path, "[").concat(index2, "]"), issues) : issues.push(error("VALUE_TYPE_INVALID", "".concat(path, "[").concat(index2, "]"), "Expected a setting object."));
    });
  }
}
function schemaReader(source2) {
  const resources3 = structuredClone(source2.resources);
  validateResourceContents(resources3);
  const index2 = new Map(resources3.map(function(resource8) {
    return [resource8.relativePath.toLowerCase(), resource8];
  }));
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
  nodes2.forEach(function(node2, index2) {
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
          if (Array.isArray(schema3.control_types) && !schema3.control_types.some(function(item3) {
            return stringValue(item3)?.toLowerCase() === canonical.toLowerCase();
          }))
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
  const issues = validateFormControlStructure([value], "$", true).map(function(message) {
    return error("CONTROL_STRUCTURE_INVALID", "$", message);
  });
  controls([structuredClone(value)], "$", issues, schemaReader(source2), signal);
  return { valid: issues.length === 0, issues };
}

// dist/core/domains/form/native-text.js
var trimNativeFormText = trimBuilderWhitespace;
var hasNativeFormText = function(value) {
  return typeof value === "string" && !isBuilderWhitespace(value);
};

// dist/core/domains/form/mutation-primitives.js
var record8 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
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
  requireFormMutation(hasNativeFormText(pointer2) && pointer2.startsWith("/") && !pointer2.split("/").slice(1).some(function(key2) {
    return !key2;
  }), "'".concat(pointer2, "' is not a valid non-root JSON Pointer. (Parameter 'pointer')"));
  return pointer2.slice(1).split("/").map(function(key2) {
    return key2.replace(/~1/g, "/").replace(/~0/g, "~");
  });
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
var record9 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var requireAction = function(condition, message) {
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
  const visit = function(node2) {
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
      requireAction(["onLoad", "onSubmit", "onReject"].some(function(event) {
        return usage.attrPath === "".concat(prefix4, "/formAction/").concat(event);
      }), "Form Action usage path '".concat(usage.attrPath, "' is not supported."));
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
  return usages.map(function(item3) {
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
  const actions2 = root.actions, index2 = actions2.findIndex(function(existing) {
    return record9(existing) && nodeString(existing.id) === id10;
  });
  if (index2 < 0)
    actions2.push(replacement);
  else
    actions2[index2] = replacement;
  for (const usage of usages)
    formPointerSet(usage.type === "form" ? definition : findControl(root, usage.objectId), usage.attrPath, id10);
  if (replacement.steps != null && !Array.isArray(replacement.steps))
    throw new FormMutationError("The node must be of type 'JsonArray'.");
  const stepTypes = (replacement.steps ?? []).map(function(step) {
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
  return applyCompletedFormAction(value, action2, parseUsages(usages.map(function(usage) {
    return { ...usage };
  })), expectedId ?? null);
}
function getFormActions(value) {
  const { root } = readForm(value);
  if (!Array.isArray(root.actions))
    return [];
  return root.actions.map(function(action2) {
    requireAction(record9(action2), "Each form action must be a JSON object.");
    const item3 = action2;
    requireAction(hasNativeFormText(item3.id) && hasNativeFormText(item3.name) && Array.isArray(item3.steps), "Each form action must contain non-empty id and name strings and a steps array.");
    return { id: item3.id, name: item3.name, stepTypes: item3.steps.map(function(step) {
      requireAction(record9(step) && hasNativeFormText(step.type), "Each form action step must contain a non-empty type string.");
      return step.type;
    }) };
  });
}

// dist/core/domains/form/mutations.js
var record10 = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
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
  for (const part2 of normalized2.split("/").filter(Boolean).map(function(key2) {
    return key2.replace(/~1/g, "/").replace(/~0/g, "~");
  })) {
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
  return nativeUnicodeRanges.Lu.some(function([first, last4]) {
    return code >= first && code <= last4;
  });
}
function nativeCamelCaseName(name) {
  if (!name.length || !isUpper(name.charCodeAt(0)))
    return name;
  const chars = name.split("");
  const lower = function(index2) {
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
    var _this = this;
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
    const fields2 = type2.fields.map(function(field3) {
      if (typeof field3.value !== "bigint" || !_this.#inRange(field3.value))
        throw new TypeError("Actual CLR enum underlying values are required.");
      const attribute = Object.prototype.hasOwnProperty.call(field3, "attributeName");
      const kind3 = attribute ? "attribute" : _this.#namingPolicy === "none" ? "default" : "policy";
      const originalName = attribute ? field3.attributeName : field3.name;
      const jsonName = _this.#resolveName(originalName, _this.#namingPolicy, kind3);
      return { key: BigInt.asUintN(64, field3.value), kind: kind3, originalName, jsonName };
    });
    if (type2.flags)
      fields2.sort(function(left, right) {
        return populationCount(right.key) - populationCount(left.key);
      });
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
    const conflicts = function(current) {
      return current.kind === "default" || field3.kind !== "default" && current.jsonName === field3.jsonName;
    };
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
        const match = first && (first.kind === "default" || first.jsonName === next ? first : first.conflicts?.find(function(field3) {
          return field3.kind === "default" || field3.jsonName === next;
        }));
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
      return this.#fields.some(function(field3) {
        return field3.key === key2;
      });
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
      const field3 = this.#fields.find(function(field4) {
        return field4.key === key2;
      });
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
    return this.#flags ? { type: "string" } : { enum: this.#fields.map(function(field3) {
      return field3.jsonName;
    }) };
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
    readName: function(name) {
      return reads.get(name);
    },
    writeName: function(value) {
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
var leap = function(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
};
var daysBeforeYear2 = function(year) {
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
  const pad = function(n, width = 2) {
    return n.toString().padStart(width, "0");
  };
  let fraction = (value.ticks % ticksPerSecond2).toString().padStart(7, "0");
  while (fraction.endsWith("0"))
    fraction = fraction.slice(0, -1);
  const offsetMinutes = Number((value.offsetTicks < 0n ? -value.offsetTicks : value.offsetTicks) / ticksPerMinute2);
  return '"' + pad(low2, 4) + "-" + pad(month) + "-" + pad(day) + "T" + pad(Math.floor(seconds / 3600)) + ":" + pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60) + (fraction ? "." + fraction : "") + (value.offsetTicks < 0n ? "-" : "+") + pad(Math.floor(offsetMinutes / 60)) + ":" + pad(offsetMinutes % 60) + '"';
}

// dist/core/native-json-decimal.js
var utf82 = new TextEncoder();
var max64 = (1n << 64n) - 1n;
var max96 = (1n << 96n) - 1n;
var highLimit = 429496729n;
var lowLimit = 0x9999999999999999n;
var digit2 = function(b) {
  return b !== void 0 && b >= 48 && b <= 57;
};
function parseNumber(source2, allowExponent) {
  if (source2.length === 0)
    return void 0;
  const number = { digits: new Uint8Array(31), scale: 0, negative: false, hasNonZeroTail: false };
  let at6 = 0, out = 0, count2 = 0, tail = 0;
  if (source2[at6] === 45 || source2[at6] === 43) {
    number.negative = source2[at6] === 45;
    if (++at6 >= source2.length)
      return void 0;
  }
  const beforeStart = at6;
  while (source2[at6] === 48)
    at6++;
  if (at6 === source2.length)
    return { number, bytesConsumed: at6, usedExponent: false };
  const significantStart = at6;
  while (digit2(source2[at6])) {
    const b = source2[at6++];
    count2++;
    if (count2 >= 30)
      tail |= b - 48;
  }
  number.hasNonZeroTail = tail !== 0;
  const beforeCount = at6 - beforeStart, significantCount = at6 - significantStart;
  out = Math.min(significantCount, 30);
  number.digits.set(source2.subarray(significantStart, significantStart + out));
  number.scale = significantCount;
  if (at6 === source2.length)
    return { number, bytesConsumed: at6, usedExponent: false };
  let afterCount = 0;
  if (source2[at6] === 46) {
    const afterStart = ++at6;
    while (digit2(source2[at6])) {
      const b = source2[at6++];
      count2++;
      if (count2 >= 30)
        tail |= b - 48;
    }
    number.hasNonZeroTail = tail !== 0;
    afterCount = at6 - afterStart;
    let copyStart = afterStart;
    if (out === 0)
      while (copyStart < at6 && source2[copyStart] === 48) {
        number.scale--;
        copyStart++;
      }
    const copied = Math.min(at6 - copyStart, 30 - out);
    number.digits.set(source2.subarray(copyStart, copyStart + copied), out);
    out += copied;
    if (at6 === source2.length)
      return beforeCount === 0 && afterCount === 0 ? void 0 : { number, bytesConsumed: at6, usedExponent: false };
  }
  if (beforeCount === 0 && afterCount === 0)
    return void 0;
  if ((source2[at6] & ~32) !== 69)
    return { number, bytesConsumed: at6, usedExponent: false };
  if (!allowExponent || ++at6 === source2.length)
    return void 0;
  let negativeExponent = false;
  if (source2[at6] === 45 || source2[at6] === 43) {
    negativeExponent = source2[at6] === 45;
    if (++at6 === source2.length)
      return void 0;
  }
  if (!digit2(source2[at6]))
    return void 0;
  let exponent2 = 0;
  while (digit2(source2[at6])) {
    exponent2 = Math.min(4294967295, exponent2 * 10 + source2[at6++] - 48);
  }
  number.scale = negativeExponent ? Math.max(-2147483648, number.scale - exponent2) : Math.min(2147483647, number.scale + exponent2);
  return { number, bytesConsumed: at6, usedExponent: true };
}
function numberToDecimal(number) {
  const { digits: digits2, negative } = number;
  let at6 = 0, c = digits2[at6], e = number.scale;
  if (c === 0) {
    const negated = Number(BigInt.asIntN(32, -BigInt(e)));
    return new NativeJsonDecimalValue(0n, Math.min(28, Math.max(0, negated)), negative);
  }
  if (e > 29)
    return void 0;
  let low2 = 0n, high2 = 0n;
  while (e > -28) {
    e--;
    low2 = BigInt.asUintN(64, low2 * 10n + BigInt(c - 48));
    c = digits2[++at6];
    if (low2 >= max64 / 10n)
      break;
    if (c === 0) {
      while (e > 0) {
        e--;
        low2 = BigInt.asUintN(64, low2 * 10n);
        if (low2 >= max64 / 10n)
          break;
      }
      break;
    }
  }
  while ((e > 0 || c !== 0 && e > -28) && (high2 < highLimit || high2 === highLimit && (low2 < lowLimit || low2 === lowLimit && c <= 53))) {
    let coefficient = (high2 << 64n | low2) * 10n;
    if (c !== 0) {
      coefficient += BigInt(c - 48);
      c = digits2[++at6];
    }
    low2 = BigInt.asUintN(64, coefficient);
    high2 = BigInt.asUintN(32, coefficient >> 64n);
    e--;
  }
  if (c >= 53) {
    let round = true;
    if (c === 53 && (low2 & 1n) === 0n) {
      c = digits2[++at6];
      let zeroTail = !number.hasNonZeroTail;
      while (c !== 0 && zeroTail) {
        zeroTail = c === 48;
        c = digits2[++at6];
      }
      if (zeroTail)
        round = false;
    }
    if (round) {
      low2 = BigInt.asUintN(64, low2 + 1n);
      if (low2 === 0n) {
        high2 = BigInt.asUintN(32, high2 + 1n);
        if (high2 === 0n) {
          low2 = 0x999999999999999an;
          high2 = highLimit;
          e++;
        }
      }
    }
  }
  if (e > 0)
    return void 0;
  return e <= -29 ? new NativeJsonDecimalValue(0n, 28, negative) : new NativeJsonDecimalValue(high2 << 64n | low2, -e, negative);
}
function tryParseNativeJsonDecimalUtf8(source2, standardFormat = "") {
  if (!["", "\0", "G", "g", "E", "e", "F", "f"].includes(standardFormat))
    throw new NativeJsonValueError("FormatException", "Format specifier was invalid.");
  const parsed = parseNumber(source2, standardFormat !== "F" && standardFormat !== "f");
  if (!parsed || (standardFormat === "E" || standardFormat === "e") && !parsed.usedExponent)
    return void 0;
  const value = numberToDecimal(parsed.number);
  return value ? { value, bytesConsumed: parsed.bytesConsumed } : void 0;
}
function tryReadNativeJsonDecimal(text36) {
  const bytes = utf82.encode(text36), parsed = tryParseNativeJsonDecimalUtf8(bytes);
  return parsed?.bytesConsumed === bytes.length ? parsed.value : void 0;
}
function tryGetNativeJsonElementDecimal(element14) {
  const raw3 = element14.getRawText(), kind3 = element14.valueKind;
  if (kind3 !== "Number")
    throw new NativeJsonValueError("InvalidOperationException", "The requested operation requires an element of type 'Number', but the target element has type '".concat(kind3, "'."), nativeJsonRethrowableExceptionSource);
  const value = tryReadNativeJsonDecimal(raw3);
  return { success: value !== void 0, value: value ?? new NativeJsonDecimalValue(0n) };
}
function formatNativeJsonDecimal(value) {
  if (!(value instanceof NativeJsonDecimalValue))
    throw new TypeError("A code-side actual CLR Decimal value is required.");
  const digits2 = value.coefficient.toString().padStart(value.scale + 1, "0");
  return (value.negative && value.coefficient !== 0n ? "-" : "") + (value.scale === 0 ? digits2 : digits2.slice(0, -value.scale) + "." + digits2.slice(-value.scale));
}
function writeNativeJsonDecimal(value, numberHandling = 0) {
  const text36 = formatNativeJsonDecimal(value);
  return numberHandling & 2 ? '"' + text36 + '"' : text36;
}
function compareNativeJsonDecimal(left, right) {
  if (right.coefficient === 0n)
    return left.coefficient === 0n ? 0 : left.negative ? -1 : 1;
  if (left.coefficient === 0n)
    return right.negative ? 1 : -1;
  if (left.negative !== right.negative)
    return left.negative ? -1 : 1;
  let a = left.coefficient, b = right.coefficient, scale = right.scale - left.scale, sign = right.negative ? -1 : 1;
  if (scale < 0) {
    [a, b] = [b, a];
    scale = -scale;
    sign = sign === 1 ? -1 : 1;
  }
  while (scale > 0) {
    a *= 10n ** BigInt(Math.min(9, scale));
    if (a > max96)
      return sign;
    scale -= 9;
  }
  return a === b ? 0 : a > b ? sign : sign === 1 ? -1 : 1;
}

// dist/core/native-json-serializer.js
var profilePolicies = Object.freeze(Object.fromEntries(["default", "web", "tool", "wire", "context"].map(function(profile) {
  return [profile, Object.freeze({
    propertyNamingPolicy: profile === "web" || profile === "tool" ? "camel-case" : "none",
    propertyNameCaseInsensitive: profile === "web" || profile === "tool",
    numberHandling: profile === "web" || profile === "tool" ? 1 : 0,
    defaultIgnoreCondition: ["tool", "wire", "context"].includes(profile) ? "when-writing-null" : "never",
    encoder: profile === "context" ? "storage" : "basic-latin",
    maxDepth: profile === "context" ? 224 : 64,
    unmappedMemberHandling: profile === "tool" ? "disallow" : "skip"
  })];
})));
function resolveNativeJsonSerializerPolicy(options = "default") {
  if (typeof options === "string") {
    const policy2 = Object.hasOwn(profilePolicies, options) ? profilePolicies[options] : void 0;
    if (!policy2)
      throw new TypeError("Unsupported native JSON serializer profile: ".concat(options, "."));
    return policy2;
  }
  if (!options || typeof options !== "object")
    throw new TypeError("Native JSON serializer policy is required.");
  const fields2 = ["propertyNamingPolicy", "propertyNameCaseInsensitive", "numberHandling", "defaultIgnoreCondition", "encoder", "maxDepth", "unmappedMemberHandling", "dictionaryKeyPolicy"];
  if (Reflect.ownKeys(options).some(function(key2) {
    return typeof key2 !== "string" || !fields2.includes(key2);
  }))
    throw new TypeError("Unsupported native JSON serializer policy option.");
  const policy = { ...options };
  if (!["none", "camel-case"].includes(policy.propertyNamingPolicy) || typeof policy.propertyNameCaseInsensitive !== "boolean" || !Number.isInteger(policy.numberHandling) || policy.numberHandling < 0 || policy.numberHandling > 7 || !["never", "when-writing-null", "when-writing-default"].includes(policy.defaultIgnoreCondition) || !["basic-latin", "storage", "unsafe-relaxed"].includes(policy.encoder) || !Number.isInteger(policy.maxDepth) || policy.maxDepth < 0 || policy.maxDepth > 2147483647 || !["skip", "disallow"].includes(policy.unmappedMemberHandling) || policy.dictionaryKeyPolicy !== void 0 && !["none", "camel-case"].includes(policy.dictionaryKeyPolicy))
    throw new TypeError("Invalid native JSON serializer policy.");
  return Object.freeze({ ...policy, maxDepth: policy.maxDepth || 64 });
}
var NativeJsonSerializerError = class extends Error {
  exceptionType;
  path;
  lineNumber;
  bytePositionInLine;
  nativeMessage;
  constructor(exceptionType, message, path, lineNumber, bytePositionInLine) {
    super(message);
    this.exceptionType = exceptionType;
    this.path = path;
    this.lineNumber = lineNumber;
    this.bytePositionInLine = bytePositionInLine;
    this.nativeMessage = message;
  }
};
var dictionaryPrimes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function dictionaryPrime(min) {
  for (const prime2 of dictionaryPrimes)
    if (prime2 >= min)
      return prime2;
  for (let candidate2 = min | 1; candidate2 < 2147483647; candidate2 += 2) {
    let prime2 = true;
    for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate2)); divisor <= limit; divisor += 2)
      if (candidate2 % divisor === 0) {
        prime2 = false;
        break;
      }
    if (prime2 && (candidate2 - 1) % 101 !== 0)
      return candidate2;
  }
  return min;
}
function checkDictionaryType(type2) {
  if (type2.keyType !== void 0 && type2.keyType !== "string")
    throw new TypeError("Only CLR String dictionary keys are supported.");
  if (type2.comparer !== void 0 && type2.comparer !== "ordinal")
    throw new TypeError("A custom dictionary comparer requires its original Source implementation.");
  if (type2.collection !== void 0 && type2.collection !== "System.Collections.Generic.Dictionary`2" && type2.collection !== "System.Collections.Generic.IReadOnlyDictionary`2")
    throw new TypeError("The declared dictionary collection requires its original Source converter.");
}
function dictionaryFailure(type2, message) {
  throw new NativeJsonSerializerError(type2, message, null, null, null);
}
function dictionaryKey(key2) {
  if (key2 === null)
    dictionaryFailure("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
  if (typeof key2 !== "string")
    throw new TypeError("Native Dictionary requires a CLR String key.");
}
function dictionaryCapacity(capacity, minimum = 0) {
  if (!Number.isInteger(capacity) || capacity > 2147483647)
    throw new TypeError("Native Dictionary capacity requires a CLR Int32.");
  if (capacity < minimum)
    dictionaryFailure("ArgumentOutOfRangeException", "Specified argument was out of the range of valid values. (Parameter 'capacity')");
}
var NativeJsonDictionary = class extends Map {
  valueType;
  #slots = [];
  #indices = /* @__PURE__ */ new Map();
  #free = [];
  #version = 0;
  #capacity = 0;
  #default;
  constructor(valueType2, entries2 = [], capacity = 0) {
    super();
    if (arguments.length > 3)
      throw new TypeError("Unsupported native Dictionary constructor option.");
    if (!valueType2 || typeof valueType2 !== "object" || !valueType2.kind)
      throw new TypeError("The original CLR TValue descriptor is required.");
    if (valueType2.kind === "enum" && !valueType2.nullable && valueType2.zeroValue === void 0)
      throw new TypeError("The original CLR enum zero-value metadata is required for Dictionary TValue.");
    this.valueType = valueType2;
    this.#default = defaultValue(valueType2);
    dictionaryCapacity(capacity);
    if (capacity > 0)
      this.#capacity = dictionaryPrime(capacity);
    for (const [key2, value] of entries2)
      this.add(key2, value);
  }
  get size() {
    return this.#indices.size;
  }
  has(key2) {
    dictionaryKey(key2);
    return this.#indices.has(key2);
  }
  get(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    return index2 === void 0 ? void 0 : this.#slots[index2].value;
  }
  getItem(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    if (index2 === void 0)
      dictionaryFailure("KeyNotFoundException", "The given key '".concat(key2, "' was not present in the dictionary."));
    return this.#slots[index2].value;
  }
  tryGetValue(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    return { found: index2 !== void 0, value: index2 === void 0 ? cloneDefault(this.#default) : this.#slots[index2].value };
  }
  #insert(key2, value, behavior) {
    dictionaryKey(key2);
    const old = this.#indices.get(key2);
    if (old !== void 0) {
      if (behavior === "overwrite") {
        this.#slots[old].value = value;
        return true;
      }
      if (behavior === "throw")
        dictionaryFailure("ArgumentException", "An item with the same key has already been added. Key: ".concat(key2));
      return false;
    }
    if (this.#capacity === 0)
      this.#capacity = dictionaryPrime(0);
    const free = this.#free.pop();
    const index2 = free ?? this.#slots.length;
    if (index2 === this.#capacity) {
      const twice = this.#capacity * 2;
      this.#capacity = twice > 2147483587 && this.#capacity < 2147483587 ? 2147483587 : dictionaryPrime(twice | 0);
    }
    this.#slots[index2] = { key: key2, value };
    this.#indices.set(key2, index2);
    this.#version++;
    return true;
  }
  set(key2, value) {
    this.#insert(key2, value, "overwrite");
    return this;
  }
  add(key2, value) {
    this.#insert(key2, value, "throw");
  }
  tryAdd(key2, value) {
    return this.#insert(key2, value, "skip");
  }
  delete(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    if (index2 === void 0)
      return false;
    this.#slots[index2] = void 0;
    this.#indices.delete(key2);
    this.#free.push(index2);
    return true;
  }
  remove(key2) {
    const found = this.tryGetValue(key2);
    if (found.found)
      this.delete(key2);
    return { removed: found.found, value: found.value };
  }
  clear() {
    this.#slots = [];
    this.#indices.clear();
    this.#free = [];
  }
  ensureCapacity(capacity) {
    dictionaryCapacity(capacity);
    if (this.#capacity >= capacity)
      return this.#capacity;
    this.#capacity = dictionaryPrime(capacity);
    this.#version++;
    return this.#capacity;
  }
  trimExcess(capacity = this.size) {
    var _this = this;
    dictionaryCapacity(capacity, this.size);
    const size = dictionaryPrime(capacity);
    if (size >= this.#capacity)
      return;
    this.#slots = this.#slots.filter(function(entry) {
      return entry !== void 0;
    });
    this.#indices.clear();
    this.#slots.forEach(function(entry, index2) {
      return _this.#indices.set(entry.key, index2);
    });
    this.#free = [];
    this.#capacity = size;
    this.#version++;
  }
  getEnumerator() {
    const dictionary2 = this, version = this.#version;
    let index2 = 0, current = Object.freeze([null, cloneDefault(this.#default)]);
    const checkVersion = function() {
      if (version !== dictionary2.#version)
        dictionaryFailure("InvalidOperationException", "Collection was modified; enumeration operation may not execute.");
    };
    return {
      moveNext() {
        checkVersion();
        while (index2 < dictionary2.#slots.length) {
          const entry = dictionary2.#slots[index2++];
          if (entry) {
            current = Object.freeze([entry.key, entry.value]);
            return true;
          }
        }
        index2 = dictionary2.#slots.length + 1;
        current = Object.freeze([null, cloneDefault(dictionary2.#default)]);
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        if (index2 === 0 || index2 === dictionary2.#slots.length + 1)
          dictionaryFailure("InvalidOperationException", "Enumeration has either not started or has already finished.");
        return current;
      },
      reset() {
        checkVersion();
        index2 = 0;
        current = Object.freeze([null, cloneDefault(dictionary2.#default)]);
      },
      dispose() {
      }
    };
  }
  entries() {
    const enumerator = this.getEnumerator();
    return (function* () {
      while (enumerator.moveNext())
        yield [...enumerator.current];
      return void 0;
    })();
  }
  keys() {
    const iterator = this.entries();
    return (function* () {
      for (const [key2] of iterator)
        yield key2;
      return void 0;
    })();
  }
  values() {
    const iterator = this.entries();
    return (function* () {
      for (const [, value] of iterator)
        yield value;
      return void 0;
    })();
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  forEach(callback, thisArg) {
    for (const [key2, value] of this)
      callback.call(thisArg, value, key2, this);
  }
};
function memberName(member8, options) {
  return member8.jsonName ?? (options.propertyNamingPolicy === "camel-case" ? nativeCamelCaseName(member8.name) : member8.name);
}
function clrType(type2) {
  if (type2.kind === "object" || type2.kind === "parse-value-converter")
    return type2.name;
  if (type2.kind === "dictionary")
    return "".concat(type2.collection ?? "System.Collections.Generic.Dictionary`2", "[System.String,").concat(clrType(type2.value), "]");
  if (type2.kind === "array")
    return type2.clrArray ? "".concat(clrType(type2.element), "[]") : "".concat(type2.collection ?? "System.Collections.Generic.IReadOnlyList`1", "[").concat(clrType(type2.element), "]");
  const name = type2.kind === "enum" || type2.kind === "clr-enum" || type2.kind === "strict-enum" ? type2.name : "System.".concat({ string: "String", boolean: "Boolean", int32: "Int32", int64: "Int64", double: "Double", decimal: "Decimal", "json-element": "Text.Json.JsonElement", "date-time-offset": "DateTimeOffset" }[type2.kind]);
  return type2.nullable && type2.kind !== "string" ? "System.Nullable`1[".concat(name, "]") : name;
}
function missingPropertyNames(members2, options) {
  let names3 = "";
  for (const member8 of members2) {
    names3 += (names3 ? ", " : "") + "'".concat(memberName(member8, options), "'");
    if (names3.length >= 60)
      break;
  }
  return names3;
}
function defaultValue(type2) {
  if (type2.kind === "object" || type2.kind === "array" || type2.kind === "dictionary" || type2.kind === "string" || type2.kind === "parse-value-converter" || type2.nullable)
    return null;
  if (type2.kind === "enum")
    return type2.zeroValue ?? type2.values[0];
  if (type2.kind === "clr-enum" || type2.kind === "strict-enum")
    return 0n;
  if (type2.kind === "date-time-offset")
    return new NativeJsonDateTimeOffsetValue(0n);
  if (type2.kind === "decimal")
    return new NativeJsonDecimalValue(0n);
  if (type2.kind === "json-element")
    return new NativeJsonElement();
  return type2.kind === "boolean" ? false : type2.kind === "int64" ? 0n : 0;
}
function cloneDefault(value) {
  if (value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue)
    return value;
  if (value instanceof NativeJsonElement)
    return value.clone();
  if (value instanceof NativeJsonDictionary)
    return new NativeJsonDictionary(value.valueType, [...value].map(function([name, item3]) {
      return [name, cloneDefault(item3)];
    }));
  if (value instanceof Map)
    return new Map([...value].map(function([name, item3]) {
      return [name, cloneDefault(item3)];
    }));
  if (Array.isArray(value))
    return value.map(cloneDefault);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(function([key2, item3]) {
      return [key2, cloneDefault(item3)];
    }));
  return value;
}
function objectDefaults(type2) {
  const value = {};
  for (const member8 of type2.members) {
    if (member8.ignore === "always")
      continue;
    const initial = member8.defaultValue ?? defaultValue(member8.type);
    value[member8.name] = cloneDefault(initial);
  }
  if (type2.extensionData)
    value[type2.extensionData] = cloneDefault(type2.extensionDataDefault ?? null);
  if (type2.tag)
    value.Type = type2.tag;
  return value;
}
var pathSpecialCharacters = /* @__PURE__ */ new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function propertyPath(path, name) {
  for (let i = 0; i < name.length; i++)
    if (pathSpecialCharacters.has(name.charCodeAt(i)))
      return "".concat(path, "['").concat(name, "']");
  return "".concat(path, ".").concat(name);
}
function integer(text36, bits, quoted, longString3) {
  if (quoted && longString3)
    text36 = text36.replace(/\0+$/, "").replace(/^[\t\n\v\f\r ]+|[\t\n\v\f\r ]+$/g, "");
  if (!(quoted ? /^[+-]?\d+$/ : /^-?\d+$/).test(text36))
    return void 0;
  const n = BigInt(text36), limit = 1n << BigInt(bits - 1);
  return n >= -limit && n < limit ? n : void 0;
}
function prepareConverters(type2, encoder) {
  const enums = /* @__PURE__ */ new Map(), strictEnums = /* @__PURE__ */ new Map(), visited = /* @__PURE__ */ new Set();
  function visit(type3) {
    if (visited.has(type3))
      return;
    visited.add(type3);
    if (type3.kind === "clr-enum")
      enums.set(type3, prepareNativeJsonEnumConverter(type3, encoder));
    else if (type3.kind === "strict-enum")
      strictEnums.set(type3, createNativeStrictEnumConverter(type3));
    else if (type3.kind === "parse-value-converter") {
      if (type3.valueType !== "reference" || type3.handleNull !== false || typeof type3.name !== "string" || !type3.name || typeof type3.converter?.Read !== "function" || typeof type3.converter?.Write !== "function" || !Array.isArray(type3.writerOperations?.serializeMembers) || !Array.isArray(type3.writerOperations?.directMembers) || [...type3.writerOperations.serializeMembers, ...type3.writerOperations.directMembers].some(function(name) {
        return typeof name !== "string";
      }))
        throw new TypeError("The original reference-type ParseValue custom converter implementation is required.");
    } else if (type3.kind === "array") {
      if (type3.clrArray !== void 0 && type3.clrArray !== true)
        throw new TypeError("A CLR SZArray descriptor requires actual Type.IsSZArray metadata.");
      if (type3.clrArray && type3.collection !== void 0)
        throw new TypeError("A CLR SZArray descriptor cannot also declare a generic collection.");
      visit(type3.element);
    } else if (type3.kind === "dictionary")
      visit(type3.value);
    else if (type3.kind === "object") {
      for (const member8 of type3.members)
        if (member8.ignore !== "always")
          visit(member8.type);
    }
  }
  visit(type2);
  return { enums, strictEnums };
}
function deserializeNativeJson(text36, type2, options = "default") {
  const policy = resolveNativeJsonSerializerPolicy(options);
  const { enums, strictEnums } = prepareConverters(type2, policy.encoder);
  validateNativeJsonText(text36);
  const stack = [];
  let result2 = null, skipDepth, errorPath = "$";
  let capture;
  function error2(message, path, token, append2 = false, unsupported = false) {
    const position = nativeJsonPosition(text36, token.end);
    if (append2)
      message += " Path: ".concat(path, " | LineNumber: ").concat(position.lineNumber, " | BytePositionInLine: ").concat(position.bytePositionInLine, ".");
    throw new NativeJsonSerializerError(unsupported ? "NotSupportedException" : "JsonException", message, unsupported ? null : path, unsupported ? null : position.lineNumber, unsupported ? null : position.bytePositionInLine);
  }
  function conversion(type3, path, token) {
    const frame2 = stack.at(-1);
    const errorType = frame2?.type.kind === "object" && frame2.type.constructorParameters && type3.kind !== "object" && type3.kind !== "array" && type3.kind !== "dictionary" ? frame2.type : type3;
    return error2("The JSON value could not be converted to ".concat(clrType(errorType), "."), path, token, true);
  }
  function readString4(token, target6, path) {
    try {
      return materializeProviderJson(token.value);
    } catch {
      return conversion(target6, path, token);
    }
  }
  function missingDiscriminator(frame2, token) {
    return error2("The JSON payload for polymorphic interface or abstract type '".concat(clrType(frame2.type), "' must specify a type discriminator."), frame2.path, token, true, true);
  }
  function finishMetadata(frame2, token) {
    if (frame2.metadataPending === void 0)
      return;
    const base = frame2.type;
    if (base.kind !== "object" || !base.discriminator)
      return;
    const derived2 = base.discriminator.types[String(frame2.metadataPending)];
    if (!derived2)
      error2("Read unrecognized type discriminator id '".concat(frame2.metadataPending, "'."), frame2.path, token, true);
    frame2.type = derived2;
    frame2.value = objectDefaults(derived2);
    delete frame2.metadataPending;
  }
  function consume(token) {
    if (capture) {
      if ((token.type === "EndObject" || token.type === "EndArray") && token.depth === capture.depth) {
        capture.complete(text36.slice(capture.start, token.end), token);
        capture = void 0;
      }
      return;
    }
    if (skipDepth !== void 0) {
      if ((token.type === "EndObject" || token.type === "EndArray") && token.depth === skipDepth) {
        skipDepth = void 0;
        errorPath = stack.at(-1)?.path ?? "$";
      }
      return;
    }
    const frame2 = stack.at(-1);
    if (token.type === "PropertyName") {
      if (!frame2 || frame2.type.kind !== "object" && frame2.type.kind !== "dictionary")
        throw new Error("JSON property without an object frame.");
      finishMetadata(frame2, token);
      const keyPath = frame2.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2.path;
      const name = readString4(token, frame2.type.kind === "dictionary" ? { kind: "string" } : frame2.type, keyPath), path2 = propertyPath(frame2.path, name);
      errorPath = path2;
      if (frame2.type.kind === "dictionary") {
        frame2.dictionaryPath = path2;
        frame2.pending = { type: frame2.type.value, dictionaryKey: name, path: path2 };
        return;
      }
      const discriminator = frame2.type.discriminator;
      if (frame2.metadataName && (name === "$id" || name === "$ref" || name === frame2.metadataName && frame2.ordinaryMemberSeen))
        error2("The metadata property is either not supported by the type or is not the first property in the deserialized JSON object.", path2, token, true);
      if (name === frame2.metadataName) {
        if (frame2.metadataSeen)
          error2("Deserialized object contains a duplicate '".concat(name, "' metadata property."), path2, token, true);
        frame2.metadataSeen = true;
        frame2.pending = { path: path2, metadata: true };
        return;
      }
      if (discriminator)
        missingDiscriminator(frame2, token);
      frame2.ordinaryMemberSeen = true;
      const normalized2 = policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(name) : name;
      const member8 = frame2.type.members.find(function(member9) {
        const candidate2 = memberName(member9, policy);
        return (policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(candidate2) : candidate2) === normalized2;
      });
      if (!member8 && !frame2.type.extensionData && (frame2.type.disallow ?? policy.unmappedMemberHandling === "disallow"))
        error2("The JSON property '".concat(name, "' could not be mapped to any .NET member contained in type '").concat(frame2.type.name, "'."), path2, token);
      frame2.pending = member8 && member8.ignore !== "always" && member8.readOnly !== true ? { type: member8.type, member: member8, path: path2 } : !member8 && frame2.type.extensionData ? { type: { kind: "json-element" }, extensionKey: name, path: path2 } : { path: path2 };
      return;
    }
    if (token.type === "EndObject" || token.type === "EndArray") {
      if (!frame2)
        throw new Error("JSON end without a frame.");
      errorPath = frame2.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2.path;
      const completedPath = errorPath;
      finishMetadata(frame2, token);
      if (frame2.type.kind === "object") {
        if (frame2.type.discriminator)
          missingDiscriminator(frame2, token);
        const missing2 = frame2.type.members.filter(function(member8) {
          return member8.required && !frame2.seen.has(member8.name);
        });
        if (missing2.length)
          error2("JSON deserialization for type '".concat(frame2.type.name, "' was missing required properties including: ").concat(missingPropertyNames(missing2, policy), "."), frame2.path, token);
        for (const property2 of frame2.buffered) {
          try {
            frame2.value[property2.member.name] = deserializeNativeJson(property2.value.getRawText(), property2.member.type, { ...policy, numberHandling: property2.member.numberHandling ?? frame2.numberHandling });
          } catch (failure) {
            if (!(failure instanceof NativeJsonSerializerError) || failure.path === null)
              throw failure;
            const path2 = property2.path + failure.path.slice(1);
            const position = nativeJsonPosition(text36, token.end);
            const message = failure.nativeMessage.replace(/ Path: .*? \| LineNumber: \d+ \| BytePositionInLine: \d+\.$/s, " Path: ".concat(path2, " | LineNumber: ").concat(position.lineNumber, " | BytePositionInLine: ").concat(position.bytePositionInLine, "."));
            throw new NativeJsonSerializerError(failure.exceptionType, message, path2, position.lineNumber, position.bytePositionInLine);
          }
        }
      }
      stack.pop();
      frame2.assign(frame2.value);
      if (!stack.length && frame2.type.kind === "dictionary")
        errorPath = completedPath;
      return;
    }
    if (frame2?.pending?.metadata) {
      const { path: path2 } = frame2.pending;
      delete frame2.pending;
      if (token.type !== "String" && token.type !== "Number")
        error2("The '$id', '$ref' or '$type' metadata properties must be JSON strings. Current token type is '".concat(token.type, "'."), path2, token, true);
      if (token.type === "String")
        frame2.metadataPending = readString4(token, frame2.type, path2);
      else {
        const value = integer(token.value.number, 32, false, false);
        if (value === void 0)
          conversion(frame2.type, path2, token);
        frame2.metadataPending = Number(value);
      }
      errorPath = frame2.path;
      return;
    }
    let numberHandling = policy.numberHandling;
    let target6 = type2, path = "$", assign2 = function(value) {
      result2 = value;
    };
    if (frame2) {
      if (frame2.type.kind === "array") {
        target6 = frame2.type.element;
        numberHandling = frame2.numberHandling;
        const values3 = frame2.value;
        path = "".concat(frame2.path, "[").concat(values3.length, "]");
        assign2 = function(value) {
          values3.push(value);
        };
      } else {
        const pending = frame2.pending;
        delete frame2.pending;
        if (!pending?.type) {
          if (token.type === "StartObject" || token.type === "StartArray")
            skipDepth = token.depth;
          else
            errorPath = frame2.path;
          return;
        }
        target6 = pending.type;
        numberHandling = frame2.type.kind === "dictionary" ? frame2.numberHandling : pending.member?.numberHandling ?? (frame2.type.kind === "object" ? frame2.type.numberHandling : void 0) ?? policy.numberHandling;
        path = pending.path;
        if (frame2.type.kind === "object" && frame2.type.constructorParameters && pending.member?.constructorParameter === false) {
          target6 = { kind: "json-element" };
          assign2 = function(value) {
            frame2.buffered.push({ member: pending.member, path, value });
            frame2.seen.add(pending.member.name);
          };
        } else {
          assign2 = function(value) {
            if (pending.dictionaryKey !== void 0) {
              frame2.value.set(pending.dictionaryKey, value);
              return;
            }
            const record46 = frame2.value;
            if (pending.extensionKey !== void 0 && frame2.type.kind === "object") {
              const extras = record46[frame2.type.extensionData] ??= /* @__PURE__ */ new Map();
              extras.set(pending.extensionKey, value);
            } else {
              record46[pending.member.name] = value;
              frame2.seen.add(pending.member.name);
            }
          };
        }
      }
    }
    const completed = assign2;
    assign2 = function(value) {
      completed(value);
      errorPath = frame2?.type.kind === "array" ? "".concat(frame2.path, "[").concat(frame2.value.length, "]") : frame2?.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2?.path ?? "$";
    };
    errorPath = path;
    if (target6.kind === "dictionary")
      checkDictionaryType(target6);
    if (token.type === "Null" && (target6.kind === "object" || target6.kind === "array" || target6.kind === "dictionary" || target6.kind === "string" || target6.kind === "parse-value-converter" || target6.nullable)) {
      assign2(null);
      return;
    }
    if (target6.kind === "json-element") {
      if (token.type === "StartObject" || token.type === "StartArray")
        capture = { depth: token.depth, start: token.start, complete: function(raw3) {
          return assign2(new NativeJsonElement(raw3, { maxDepth: policy.maxDepth }));
        } };
      else
        assign2(new NativeJsonElement(text36.slice(token.start, token.end), { maxDepth: policy.maxDepth }));
      return;
    }
    if (target6.kind === "parse-value-converter") {
      const converterType = target6;
      const read2 = function(raw3, endToken) {
        const document = new NativeJsonDocument(raw3, { maxDepth: policy.maxDepth });
        try {
          assign2(converterType.converter.Read(document.rootElement, policy));
        } catch (failure) {
          if (failure instanceof NativeJsonSerializerError && failure.exceptionType === "JsonException") {
            const position = nativeJsonPosition(text36, endToken.end);
            if (failure.path === null)
              Object.defineProperty(failure, "path", { value: path });
            if (failure.lineNumber === null)
              Object.defineProperty(failure, "lineNumber", { value: position.lineNumber });
            if (failure.bytePositionInLine === null)
              Object.defineProperty(failure, "bytePositionInLine", { value: position.bytePositionInLine });
          }
          if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource && (failure.exceptionType === "InvalidOperationException" || failure.exceptionType === "FormatException"))
            conversion(converterType, path, endToken);
          throw failure;
        } finally {
          document.dispose();
        }
      };
      if (token.type === "StartObject" || token.type === "StartArray")
        capture = { depth: token.depth, start: token.start, complete: read2 };
      else
        read2(text36.slice(token.start, token.end), token);
      return;
    }
    if (target6.kind === "object" || target6.kind === "array" || target6.kind === "dictionary") {
      if (token.type !== (target6.kind === "array" ? "StartArray" : "StartObject"))
        conversion(target6, path, token);
      stack.push({ type: target6, path, value: target6.kind === "object" ? objectDefaults(target6) : target6.kind === "dictionary" ? new NativeJsonDictionary(target6.value) : [], seen: /* @__PURE__ */ new Set(), numberHandling: target6.kind === "object" ? target6.numberHandling ?? policy.numberHandling : numberHandling, buffered: [], metadataSeen: false, ordinaryMemberSeen: false, ...target6.kind === "object" && target6.discriminator ? { metadataName: target6.discriminator.name } : {}, assign: assign2 });
      if (target6.kind === "array")
        errorPath = "".concat(path, "[0]");
      return;
    }
    if (target6.kind === "clr-enum") {
      const converter = enums.get(target6);
      if (!converter.supported)
        error2("The type '".concat(target6.name, "' is not supported."), path, token, true, true);
      const value = token.type === "String" ? converter.readString(readString4(token, target6, path)) : token.type === "Number" ? converter.readNumber(token.value.number) : void 0;
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "strict-enum") {
      if (token.type !== "String")
        error2("Expected a supported ".concat(target6.enumName, " name."), path, token);
      let name;
      try {
        name = getNativeJsonString(text36.slice(token.start, token.stringEnd ?? token.end));
      } catch (failure) {
        if (failure instanceof NativeJsonValueError && failure.exceptionType === "InvalidOperationException" && failure.source === nativeJsonRethrowableExceptionSource)
          conversion(target6, path, token);
        throw failure;
      }
      const value = strictEnums.get(target6).readName(name);
      if (value === void 0)
        error2("Expected a supported ".concat(target6.enumName, " name."), path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "date-time-offset") {
      if (token.type !== "String")
        conversion(target6, path, token);
      let value;
      try {
        value = readNativeJsonDateTimeOffsetToken(text36.slice(token.start, token.stringEnd ?? token.end), target6.resolveLocalOffset);
      } catch (failure) {
        if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource)
          conversion(target6, path, token);
        throw failure;
      }
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "enum") {
      if (token.type !== "String")
        error2("Expected a supported ".concat(target6.name.split(".").at(-1), " name."), path, token);
      const value = readString4(token, target6, path);
      if (!target6.values.includes(value))
        error2("Expected a supported ".concat(target6.name.split(".").at(-1), " name."), path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "string") {
      if (token.type !== "String")
        conversion(target6, path, token);
      assign2(readString4(token, target6, path));
      return;
    }
    if (target6.kind === "boolean") {
      if (token.type !== "True" && token.type !== "False")
        conversion(target6, path, token);
      assign2(token.type === "True");
      return;
    }
    if (target6.kind === "decimal") {
      if (token.type !== "Number" && !(token.type === "String" && numberHandling & 1))
        conversion(target6, path, token);
      const literal2 = token.type === "String" ? readString4(token, target6, path) : token.value.number;
      const value = tryReadNativeJsonDecimal(literal2);
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "double") {
      const quoted2 = token.type === "String";
      if (token.type !== "Number" && !(quoted2 && numberHandling & 5))
        conversion(target6, path, token);
      const literal2 = quoted2 ? readString4(token, target6, path) : token.value.number;
      const number2 = quoted2 && !(numberHandling & 1) && !["NaN", "Infinity", "-Infinity"].includes(literal2) ? void 0 : readNativeDouble(literal2, quoted2);
      if (number2 === void 0)
        conversion(target6, path, token);
      assign2(number2);
      return;
    }
    const quoted = token.type === "String", bits = target6.kind === "int64" ? 64 : 32;
    const numberText = quoted ? readString4(token, target6, path) : token.type === "Number" ? token.value.number : "";
    if (token.type !== "Number" && !(quoted && (numberHandling & 1 || target6.longString))) {
      if (target6.longString)
        error2("Expected an Int64 number or string.", path, token);
      conversion(target6, path, token);
    }
    const number = integer(numberText, bits, quoted, target6.longString ?? false);
    if (number === void 0) {
      if (quoted && target6.longString)
        error2("Expected an Int64 number or string.", path, token);
      conversion(target6, path, token);
    }
    assign2(target6.kind === "int64" ? number : Number(number));
  }
  try {
    scanNativeJson(text36, consume, { maxDepth: policy.maxDepth });
  } catch (error3) {
    if (!(error3 instanceof NativeJsonParseError))
      throw error3;
    const message = error3.message.replace(" LineNumber:", " Path: ".concat(errorPath, " | LineNumber:"));
    throw new NativeJsonSerializerError("JsonException", message, errorPath, error3.lineNumber, error3.bytePositionInLine);
  }
  return result2;
}
function directCollectionWrite(type2, numberHandling) {
  if (type2.kind === "json-element" || type2.kind === "string" || type2.kind === "boolean" || type2.kind === "clr-enum" || type2.kind === "date-time-offset")
    return true;
  return (type2.kind === "int32" || type2.kind === "int64" || type2.kind === "double" || type2.kind === "decimal") && !type2.longString && numberHandling === 0;
}
var parseValueConverterWriterContexts = [];
function serializeNativeJson(value, type2, options = "default") {
  const policy = resolveNativeJsonSerializerPolicy(options);
  const { enums, strictEnums } = prepareConverters(type2, policy.encoder);
  const encoder = policy.encoder;
  const quote2 = function(text36) {
    return serializeNativeJsonString(text36, encoder);
  };
  function encode3(value2, type3, path, depth = 0, numberHandling = policy.numberHandling, throughConverter = true) {
    if (type3.kind === "dictionary")
      checkDictionaryType(type3);
    if (throughConverter && depth >= policy.maxDepth)
      throw new NativeJsonSerializerError("JsonException", "A possible object cycle was detected. This can either be due to a cycle or if the object depth is larger than the maximum allowed depth of ".concat(policy.maxDepth, ". Consider using ReferenceHandler.Preserve on JsonSerializerOptions to support cycles. Path: ").concat(path, "."), path, null, null);
    if (value2 === null)
      return "null";
    if (type3.kind === "parse-value-converter") {
      parseValueConverterWriterContexts.push({ path, depth, operations: type3.writerOperations });
      try {
        return type3.converter.Write(value2, policy);
      } finally {
        parseValueConverterWriterContexts.pop();
      }
    }
    if (type3.kind === "date-time-offset")
      return writeNativeJsonDateTimeOffset(value2);
    if (type3.kind === "decimal")
      return writeNativeJsonDecimal(value2, numberHandling);
    if (type3.kind === "clr-enum") {
      const converter = enums.get(type3);
      if (!converter.supported)
        throw new NativeJsonSerializerError("NotSupportedException", "The type '".concat(type3.name, "' is not supported. Path: ").concat(path, "."), path, null, null);
      const encoded = converter.writeValue(value2);
      if (encoded === void 0)
        throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: ".concat(path, "."), path, null, null);
      return encoded;
    }
    if (type3.kind === "strict-enum") {
      const name = strictEnums.get(type3).writeName(value2);
      if (name === void 0)
        throw new NativeJsonSerializerError("JsonException", "Unsupported ".concat(type3.enumName, " value."), path, null, null);
      return quote2(name);
    }
    if (type3.kind === "json-element") {
      try {
        return value2.write(encoder, { maxDepth: policy.maxDepth, initialDepth: depth });
      } catch (failure) {
        if (!(failure instanceof NativeJsonValueError) || failure.exceptionType !== "InvalidOperationException" || failure.source !== nativeJsonRethrowableExceptionSource)
          throw failure;
        throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: ".concat(path, "."), path, null, null);
      }
    }
    if (type3.kind === "dictionary") {
      const fields2 = [];
      for (const [key2, item3] of value2) {
        dictionaryKey(key2);
        const name = policy.dictionaryKeyPolicy === "camel-case" ? nativeCamelCaseName(key2) : key2;
        const directWrite = type3.collection !== "System.Collections.Generic.IReadOnlyDictionary`2" && directCollectionWrite(type3.value, numberHandling);
        fields2.push(quote2(name) + ":" + encode3(item3, type3.value, path, depth + 1, numberHandling, !directWrite));
      }
      return "{" + fields2.join(",") + "}";
    }
    if (type3.kind === "object") {
      const record46 = value2;
      let concrete = type3;
      const fields2 = [];
      if (type3.discriminator) {
        const derived2 = type3.discriminator.types[String(record46.Type)];
        if (!derived2)
          throw new TypeError("Unknown DTO discriminator.");
        concrete = derived2;
        fields2.push(quote2(type3.discriminator.name) + ":" + quote2(String(record46.Type)));
      }
      numberHandling = concrete.numberHandling ?? policy.numberHandling;
      for (const member8 of concrete.members) {
        if (member8.ignore === "always")
          continue;
        const item3 = record46[member8.name] === void 0 ? member8.defaultValue ?? defaultValue(member8.type) : record46[member8.name];
        const ignore = member8.ignore ?? (policy.defaultIgnoreCondition === "when-writing-null" ? "null" : policy.defaultIgnoreCondition === "when-writing-default" ? "default" : "never");
        if (item3 === null && (ignore === "null" || ignore === "default"))
          continue;
        if (ignore === "default" && member8.type.kind === "enum" && !member8.type.nullable && member8.type.zeroValue === void 0)
          throw new TypeError("Native enum CLR zero-value metadata is required for ignoring defaults.");
        if (ignore === "default" && (item3 === defaultValue(member8.type) || member8.type.kind === "json-element" && !member8.type.nullable && item3 instanceof NativeJsonElement && item3.isDefaultValue() || member8.type.kind === "date-time-offset" && !member8.type.nullable && item3 instanceof NativeJsonDateTimeOffsetValue && item3.isDefaultValue() || member8.type.kind === "decimal" && !member8.type.nullable && item3 instanceof NativeJsonDecimalValue && item3.isDefaultValue()))
          continue;
        const writer2 = parseValueConverterWriterContexts.at(-1), operations = writer2?.depth === depth ? writer2.operations : void 0;
        const serializeMember = operations?.serializeMembers.includes(member8.name) ?? false;
        const directMember = operations?.directMembers.includes(member8.name) ?? false;
        const text36 = item3 === null && !serializeMember ? "null" : encode3(item3, member8.type, propertyPath(path, member8.name), depth + 1, member8.numberHandling ?? numberHandling, !directMember);
        fields2.push(quote2(memberName(member8, policy)) + ":" + text36);
      }
      if (concrete.extensionData && record46[concrete.extensionData] != null)
        for (const [name, item3] of record46[concrete.extensionData])
          fields2.push(quote2(name) + ":" + encode3(item3, { kind: "json-element" }, propertyPath(path, concrete.extensionData), depth + 1, policy.numberHandling, false));
      return "{" + fields2.join(",") + "}";
    }
    if (type3.kind === "array")
      return "[" + value2.map(function(item3) {
        return encode3(item3, type3.element, path, depth + 1, numberHandling, !directCollectionWrite(type3.element, numberHandling));
      }).join(",") + "]";
    if (type3.kind === "int32" || type3.kind === "int64")
      return type3.longString ? quote2(String(value2)) : numberHandling & 2 ? '"' + String(value2) + '"' : String(value2);
    if (type3.kind === "double") {
      const number = value2;
      if (!Number.isFinite(number) && numberHandling & 6)
        return '"' + (Number.isNaN(number) ? "NaN" : number < 0 ? "-Infinity" : "Infinity") + '"';
      const text36 = writeNativeDouble(number);
      return numberHandling & 2 ? '"' + text36 + '"' : text36;
    }
    if (type3.kind === "enum" && !type3.values.includes(value2))
      throw new NativeJsonSerializerError("JsonException", "Unsupported ".concat(type3.name.split(".").at(-1), " value."), path, null, null);
    return typeof value2 === "string" ? quote2(value2) : String(value2);
  }
  const writer = parseValueConverterWriterContexts.at(-1);
  return encode3(value, type2, writer?.path ?? "$", writer?.depth ?? 0);
}
function readNativeDouble(text36, quoted) {
  if (quoted && ["NaN", "Infinity", "-Infinity"].includes(text36))
    return text36 === "NaN" ? NaN : text36 === "Infinity" ? Infinity : -Infinity;
  if (!/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(text36))
    return void 0;
  const value = Number(text36);
  return quoted && !Number.isFinite(value) ? void 0 : value;
}
function writeNativeDouble(value) {
  if (!Number.isFinite(value))
    throw new NativeJsonSerializerError("ArgumentException", ".NET number values such as positive and negative infinity cannot be written as valid JSON. To make it work when using 'JsonSerializer', consider specifying 'JsonNumberHandling.AllowNamedFloatingPointLiterals' (see https://learn.microsoft.com/dotnet/api/system.text.json.serialization.jsonnumberhandling).", null, null, null);
  if (Object.is(value, -0))
    return "-0";
  const sign = value < 0 ? "-" : "", parts2 = Math.abs(value).toString().split(/[eE]/), mantissa = parts2[0];
  const point = mantissa.indexOf("."), raw3 = mantissa.replace(".", ""), first = raw3.search(/[1-9]/);
  if (first < 0)
    return "0";
  const exponent2 = (point < 0 ? raw3.length : point) - first - 1 + Number(parts2[1] ?? 0), digits2 = raw3.slice(first).replace(/0+$/, "");
  if (exponent2 < -4 || exponent2 >= 17)
    return sign + digits2[0] + (digits2.length > 1 ? "." + digits2.slice(1) : "") + "E" + (exponent2 < 0 ? "-" : "+") + Math.abs(exponent2).toString().padStart(2, "0");
  const decimal3 = exponent2 + 1;
  return sign + (decimal3 <= 0 ? "0." + "0".repeat(-decimal3) + digits2 : decimal3 >= digits2.length ? digits2 + "0".repeat(decimal3 - digits2.length) : digits2.slice(0, decimal3) + "." + digits2.slice(decimal3));
}
export { resolveNativeJsonSerializerPolicy, serializeNativeJson, NativeJsonSerializerError, compareNativeJsonDecimal, tryGetNativeJsonElementDecimal, tryGetNativeJsonElementDateTimeOffset, deserializeNativeJson, hasNativeFormText, trimNativeFormText, FormMutationError, requireFormMutation, canonicalFormControlType, validateCompactWorkflowForm, validateWorkflowVariables, evaluateWorkflowNodeFinalStages, prepareWorkflowTerminalGraph, workflowIdentifier, checkedDashboardExecutionInput, checkedDataReportExecutionInput, readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset, formRoot, findFormControl, dataReportOutputLayout, WORKFLOW_VARIABLE_SCHEMA, validateWorkflowVariableRegistryIdentities, formPointerSet, formPointerGet, formPointerSetNode, validateCompactControlSubtree, normalizeWorkflowAgentInputs, NativeJsonDictionary, taskOutcomeConstant, taskOutcomeSourceId, prepareDashboardNativeDomain, checkedDashboardNativeSaveInput, checkDashboardExecutionTarget, prepareDataReportParentDomain, validateDataReportParentDomain, prepareDataReportDraftDomain, checkDataReportParentExecutionTarget, workflowGraphElements, workflowPathValues, WorkflowNodeContracts, workflowNodeSemanticErrors, workflowDocumentReferenceErrors, evaluateEmbeddedSchema, applyFormActionArtifact, getFormActions, tryReadNativeJsonDecimal };
