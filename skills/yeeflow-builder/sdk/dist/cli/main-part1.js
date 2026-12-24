import "./main-part0.js";
import { exact, requireValue, int64, canonicalJson, parseMcpBody, object, assertJson, assertAkAgentSecretFree, text, validateReflectionCarrierShape, deepFreeze, decodeDataReportCarrier, NativeFileHostAdapter, product, toolPrefix, parseViewReadJson, sha256, checkComponentPermissionExecutionTarget, native_permission_tools_generated_default, permissionToolNames, scanNativeJson, deserializePermissionJson, serializePermissionJson, validatePermissionPreparationContext, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, prepareComponentPermissionChanges, isMcpPermissionDenied, normalizePermissionConfiguration, permissionPrincipalKey, checkedComponentPermissionExecutionInput, matchesMcpEndpoint, isBuilderWhitespace, ordinalIgnoreCaseKey, parseProviderJson, contentDigest, serializeProviderJsonNode, scopeAllows, trimBuilderWhitespace, validateAkAgentResources, validateAkAgentReferences, validateOfflineAkAgentCandidate, pinnedTool, checkedAkAgentExecutionInput, assertResourceReleaseIdentity, isNativeHost, normalizedScopes, AKAGENT_RESOURCE_REQUIREMENTS, isAkAgentKind, prepareAkAgentNativeDomain, checkedAkAgentNativeSaveInput, prepareDashboardNativeDomain, encodeDashboardCandidate, decodeDashboardCarrier, requireDashboardCarrierSourceExtension, controlTreeEntries, validateDashboardWriteCarrier, encodeDashboardCarrier, dashboardSaveContractHash, checkedDashboardNativeSaveInput, inactiveReportSchedule, resourcePath, ProtocolError, buildBuilderInstructions } from "./main-part0.js";


// dist/contracts/scoped-business-components.js
function checkBusinessComponentScope(scope2) {
  exact(scope2, ["applicationId", "appId", "listSetId"], [], "scope");
  requireValue(int64(scope2.applicationId) === int64(scope2.listSetId) && Number.isSafeInteger(scope2.appId) && scope2.appId >= 0 && scope2.appId <= 2147483647, "BusinessComponentScopeMismatch", "scope");
}

// dist/adapters/uat-business-components.js
var nativeTypes = { Knowledge: "AppKnowledgeInfo", CustomService: "AppCustomServiceInfo", AIAgent: "AppAgentInfo", Copilot: "AppAgentInfo" };
var knownProperties = {
  Knowledge: ["ID", "Name", "Description", "IconUrl", "Attr", "Status", "Datas"],
  CustomService: ["ID", "Name", "Description", "ImplType", "Status", "DraftCode", "DraftConfig", "ExtData", "IsPublished", "Publisher", "PublishDate"]
};
var equals = (before, after) => canonicalJson(before) === canonicalJson(after);
function decodeBusinessIdAllocation(response3, count) {
  const unwrap = (body) => Array.isArray(body) ? body : exact(body, ["result"], [], "allocation").result;
  const { structuredContent, content, ...transport } = response3;
  const hasText = content?.some((block) => block.type === "text");
  const structured = structuredContent === void 0 ? void 0 : unwrap(parseMcpBody({ ...transport, structuredContent }));
  const values = hasText || structuredContent === void 0 ? unwrap(parseMcpBody({ ...transport, ...content ? { content } : {} })) : structured;
  requireValue(Array.isArray(values) && values.length === count, "BusinessComponentAllocationMismatch", "allocationResponse");
  if (hasText && structuredContent !== void 0) {
    requireValue(Array.isArray(structured) && equals(values, structured), "ConflictingMcpContent", "allocationResponse");
  }
  const ids = values.map((value, index) => int64(value, "allocationResponse[".concat(index, "]")));
  requireValue(new Set(ids).size === ids.length, "BusinessComponentAllocationMismatch", "allocationResponse");
  return ids;
}
function readBody(response3, path) {
  requireValue(response3.isError !== true, "McpIsError", "isError");
  try {
    return object(parseMcpBody(response3), path);
  } catch {
    requireValue(false, "BusinessComponentReadMalformed", path);
  }
}
function readBusinessComponentContract(response3, kind) {
  const contract3 = readBody(response3, "contract");
  requireValue(contract3.Type === kind && contract3.PayloadType === nativeTypes[kind] && contract3.PayloadProperty === "detail", "BusinessComponentContractMismatch", "contract");
  const schema = object(contract3.Schema, "contract.Schema");
  requireValue(schema.Type === "object", "BusinessComponentContractMismatch", "contract.Schema");
  assertJson(schema);
  return schema;
}
function readBusinessComponentDetail(scope2, kind, resourceId, read3) {
  checkBusinessComponentScope(scope2);
  int64(resourceId);
  const args = object(read3.arguments, "get arguments");
  requireValue(args.applicationId === scope2.applicationId && args.componentType === kind && args.componentId === resourceId, "BusinessComponentBaselineScopeMismatch", "baseline");
  const result = readBody(read3.response, "baseline");
  const detail = object(result.Data, "component.Data");
  requireValue(result.Status === 0 && detail.ID === resourceId && (detail.AppID === void 0 || detail.AppID === scope2.appId) && (detail.ListSetID === void 0 || detail.ListSetID === scope2.listSetId) && (detail.AppId === void 0 || detail.AppId === scope2.appId) && (detail.ListSetId === void 0 || detail.ListSetId === scope2.listSetId), "BusinessComponentBaselineIdentityMismatch", "baseline");
  if (kind === "AIAgent" || kind === "Copilot") {
    const types2 = kind === "AIAgent" ? ["Agent", 0, "0"] : ["Copilot", 1, "1"];
    requireValue(types2.includes(detail.Type), "BusinessComponentBaselineKindMismatch", "baseline");
  }
  assertJson(detail);
  assertAkAgentSecretFree(detail);
  return structuredClone(detail);
}
function readBusinessComponentSummaries(scope2, response3) {
  const result = readBody(response3, "components");
  requireValue(result.Status === 0 && Array.isArray(result.Data), "BusinessComponentListMalformed", "components");
  const items2 = result.Data.map((value) => {
    const item = object(value, "component");
    requireValue((item.AppID === void 0 || item.AppID === scope2.appId) && (item.ListSetID === void 0 || item.ListSetID === scope2.listSetId), "BusinessComponentScopeMismatch", "component");
    const summary2 = { id: int64(item.ID), name: text(item.Name ?? item.Title, "component.Name") };
    assertAkAgentSecretFree(summary2);
    return summary2;
  });
  requireValue(new Set(items2.map((item) => item.id)).size === items2.length, "BusinessComponentListMalformed", "components");
  return items2;
}
function readBusinessCopilotDeployments(scope2, response3, sourceCopilotId) {
  const result = readBody(response3, "deployments");
  requireValue(typeof result.IsComplete === "boolean" && Array.isArray(result.Items), "BusinessDeploymentListMalformed", "deployments");
  const items2 = result.Items.map((value) => {
    const item = object(value, "deployment");
    const source3 = int64(item.SourceCopilotId);
    requireValue((sourceCopilotId === void 0 || source3 === sourceCopilotId) && item.TargetApplicationId === scope2.applicationId && (item.Status === "Disabled" || item.Status === "Enabled"), "BusinessDeploymentListIdentityMismatch", "deployment");
    return { id: int64(item.Id), sourceCopilotId: source3, targetApplicationId: scope2.applicationId, status: item.Status };
  });
  requireValue(new Set(items2.map((item) => item.id)).size === items2.length, "BusinessDeploymentListMalformed", "deployments");
  return { items: items2, isComplete: result.IsComplete };
}
function validateDetail(detail, schema, kind) {
  assertAkAgentSecretFree(detail);
  requireValue(Object.keys(detail).every((key2) => knownProperties[kind].includes(key2)), "BusinessComponentBaselineExtensionNotExpressible", "detail");
  const projection2 = Object.fromEntries(Object.entries(detail).filter(([key2, value]) => value !== null && !(key2 === "Publisher" && value === "0")));
  if (kind === "Knowledge") {
    requireValue(Array.isArray(detail.Datas), "KnowledgeSourcesMissing", "detail.Datas");
    requireValue(["Disabled", "Enabled", 0, 1, "0", "1"].includes(detail.Status), "KnowledgeStatusInvalid", "detail.Status");
    projection2.Status = ["Disabled", 0, "0"].includes(detail.Status) ? "Disabled" : "Enabled";
  }
  validateReflectionCarrierShape(projection2, schema, "", kind);
}
function parseJsonString(value, path) {
  requireValue(typeof value === "string", "BusinessComponentJsonCarrierInvalid", path);
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    requireValue(false, "BusinessComponentJsonCarrierInvalid", path);
  }
  assertJson(parsed);
  return parsed;
}
function decodeKnowledgeDetail(detail, schema) {
  if (Array.isArray(detail.Datas))
    detail = { ...detail, Datas: detail.Datas.map((raw2) => {
      const source3 = object(raw2, "Datas");
      return typeof source3.Type === "string" && /^(1|8|16|32)$/.test(source3.Type) ? { ...source3, Type: Number(source3.Type) } : source3;
    }) };
  validateDetail(detail, schema, "Knowledge");
  const sources = detail.Datas.map((raw2) => {
    const source3 = object(raw2, "Datas");
    const settings = parseJsonString(source3.Settings, "Datas.Settings");
    const fields = object(settings, "Datas.Settings");
    requireValue(Object.keys(fields).length === 5 && typeof fields.AppID === "number" && Number.isSafeInteger(fields.AppID) && Array.isArray(fields.Fields) && fields.Fields.every((field) => typeof field === "string") && Array.isArray(fields.Conditions) && typeof source3.Name === "string" && typeof source3.Type === "number" && Number.isInteger(source3.Type) && typeof source3.IsAuto === "boolean", "KnowledgeSourceSettingsNotExpressible", "Datas.Settings");
    return {
      ID: int64(source3.ID),
      Name: source3.Name,
      Type: source3.Type,
      IsAuto: source3.IsAuto,
      Source: int64(source3.Source),
      Settings: {
        AppID: fields.AppID,
        ListSetID: int64(fields.ListSetID),
        ListID: int64(fields.ListID),
        Fields: fields.Fields,
        Conditions: fields.Conditions
      }
    };
  });
  requireValue(typeof detail.Name === "string", "KnowledgeNameRequired", "Name");
  const { Attr: attr, Description: description2, IconUrl: icon, Status: status } = detail;
  requireValue((description2 === void 0 || description2 === null || typeof description2 === "string") && (icon === void 0 || icon === null || typeof icon === "string"), "KnowledgeMetadataInvalid", "detail");
  return {
    ID: int64(detail.ID),
    Name: detail.Name,
    Status: ["Disabled", 0, "0"].includes(status) ? 0 : 1,
    Datas: sources,
    ...description2 === void 0 ? {} : { Description: description2 },
    ...icon === void 0 ? {} : { IconUrl: icon },
    ...attr === void 0 ? {} : { Attr: attr === null || attr === "" ? attr : parseJsonString(attr, "Attr") }
  };
}
function encodeKnowledgeDetail(definition, schema, baseline) {
  const original = baseline && decodeKnowledgeDetail(baseline, schema);
  const { Attr: attr, Datas: sources, Status: status, ...metadata2 } = definition;
  assertJson(metadata2);
  const detail = {
    ...metadata2,
    Status: baseline ? baseline.Status : status === 0 ? "Disabled" : "Enabled",
    Datas: sources.map((source3) => {
      const index = original?.Datas.findIndex((item) => item.ID === source3.ID) ?? -1;
      const unchangedSettings = index >= 0 && equals(original.Datas[index].Settings, source3.Settings);
      const prior = unchangedSettings && object(baseline.Datas[index], "Datas");
      return { ...source3, Settings: prior ? prior.Settings : JSON.stringify(source3.Settings) };
    }),
    ...attr === void 0 ? {} : { Attr: baseline ? baseline.Attr : JSON.stringify(attr) }
  };
  validateDetail(detail, schema, "Knowledge");
  const decoded = decodeKnowledgeDetail(detail, schema);
  assertJson(decoded);
  assertJson(definition);
  requireValue(equals(decoded, definition), "KnowledgeCarrierMappingLoss", "detail");
  return detail;
}
function decodeCustomServiceDetail(detail, schema) {
  validateDetail(detail, schema, "CustomService");
  requireValue(typeof detail.Name === "string" && [0, 1, 2].includes(detail.Status) && detail.ImplType === 0 && typeof detail.DraftCode === "string", "CustomServiceBaselineIncomplete", "detail");
  const description2 = detail.Description;
  requireValue(description2 == null || typeof description2 === "string", "CustomServiceBaselineIncomplete", "Description");
  const config = parseJsonString(detail.DraftConfig, "DraftConfig");
  object(config, "DraftConfig");
  return {
    ID: int64(detail.ID),
    Name: detail.Name,
    ...typeof description2 === "string" ? { Description: description2 } : {},
    ImplType: detail.ImplType,
    Status: detail.Status,
    DraftCode: detail.DraftCode,
    DraftConfig: config,
    ...detail.ExtData == null || detail.ExtData === "" ? {} : { ExtData: parseJsonString(detail.ExtData, "ExtData") }
  };
}
function encodeCustomServiceDetail(definition, schema, baseline) {
  const original = baseline && decodeCustomServiceDetail(baseline, schema);
  const { DraftConfig: config, ExtData: extension, ...metadata2 } = definition;
  assertJson(metadata2);
  const detail = {
    ...baseline,
    ...metadata2,
    DraftConfig: original && equals(original.DraftConfig, config) ? baseline.DraftConfig : JSON.stringify(config),
    ...extension !== void 0 && !baseline ? { ExtData: JSON.stringify(extension) } : {},
    ...!baseline ? { IsPublished: false } : {}
  };
  const decoded = decodeCustomServiceDetail(detail, schema);
  assertJson(decoded);
  assertJson(definition);
  requireValue(equals(decoded, definition), "CustomServiceCarrierMappingLoss", "detail");
  return detail;
}

// dist/adapters/uat-agent-copilot.js
var subtypes = ["Default", "RunAgent", "StartWorkflow", "QueryItems", "AddItem", "EditItem", "DeleteItem", "CallAPI", "CallRestAPI", "InvokeService", "AccessAppResources", "GenerateDocument"];
function enumValue(value, names, first = 0) {
  const index = typeof value === "string" ? names.indexOf(value) : -1;
  const numeric = index >= 0 ? index + first : Number(value);
  requireValue((typeof value === "string" || typeof value === "number") && Number.isInteger(numeric) && names[numeric - first] !== void 0 && (index >= 0 || String(numeric) === String(value)), "AkAgentCarrierEnumInvalid", "enum");
  return numeric;
}
function jsonObject(value, path) {
  requireValue(typeof value === "string", "AkAgentCarrierJsonInvalid", path);
  try {
    return object(JSON.parse(value), path);
  } catch {
    requireValue(false, "AkAgentCarrierJsonInvalid", path);
  }
}
function validateAkAgentCarrier(carrier2, kind, schema) {
  assertAkAgentSecretFree(carrier2);
  int64(carrier2.ID);
  requireValue(["AIAgent", "Copilot"].includes(kind) && enumValue(carrier2.Type, ["Agent", "Copilot"]) === (kind === "AIAgent" ? 0 : 1) && Array.isArray(carrier2.Components) && typeof carrier2.IsPublished === "boolean", "AkAgentCarrierKindInvalid", "carrier");
  enumValue(carrier2.Status, ["Disabled", "Enabled"]);
  for (const key2 of ["IconUrl", "Settings", "Draft"])
    jsonObject(carrier2[key2], key2);
  const ignored = [];
  const project = (raw2, spec, path) => {
    const s = object(spec, "schema");
    if (s.Type === "array")
      return raw2.map((v, i) => project(v, s.Items, path + "/" + i));
    if (s.Type !== "object")
      return raw2;
    const props = object(s.Properties, "Properties"), result = {};
    for (const [key2, v] of Object.entries(object(raw2, path))) {
      if (path === "" && key2 === "Publisher" && v === "0")
        continue;
      if (!Object.hasOwn(props, key2) || v === null) {
        ignored.push(path + "/" + key2);
        continue;
      }
      const property = object(props[key2], "property");
      if (Array.isArray(property.Enum)) {
        const first = key2 === "Type" && path !== "" || key2 === "NameDescType" ? 1 : 0;
        result[key2] = String(property.Enum[enumValue(v, property.Enum, first) - first]);
      } else
        result[key2] = project(v, property, path + "/" + key2);
    }
    return result;
  };
  validateReflectionCarrierShape(project(carrier2, schema, ""), schema, "", "AkAgent");
  const ids = /* @__PURE__ */ new Set();
  for (const c of carrier2.Components) {
    int64(c.ID);
    requireValue(c.ID !== carrier2.ID && !ids.has(c.ID) && (c.AgentID === void 0 || c.AgentID === carrier2.ID), "AkAgentComponentIdentityInvalid", "Components");
    ids.add(c.ID);
    jsonObject(c.Settings, "Components/Settings");
    if (c.IconUrl != null)
      jsonObject(c.IconUrl, "Components/IconUrl");
  }
  return ignored;
}
function decodeAkAgentCarrier(value, kind, schema) {
  const carrier2 = object(value, "carrier");
  validateAkAgentCarrier(carrier2, kind, schema);
  return deepFreeze(structuredClone(carrier2));
}
function akAgentDefinitionFromCarrier(carrier2, kind, schema) {
  validateAkAgentCarrier(carrier2, kind, schema);
  return deepFreeze({
    ...structuredClone(carrier2),
    Type: enumValue(carrier2.Type, ["Agent", "Copilot"]),
    Status: enumValue(carrier2.Status, ["Disabled", "Enabled"]),
    IconUrl: jsonObject(carrier2.IconUrl, "IconUrl"),
    Settings: jsonObject(carrier2.Settings, "Settings"),
    Draft: jsonObject(carrier2.Draft, "Draft"),
    ...carrier2.Attr == null ? {} : { Attr: jsonObject(carrier2.Attr, "Attr") },
    Components: carrier2.Components.map((c) => ({
      ...structuredClone(c),
      Type: enumValue(c.Type, ["Knowledge", "Tool"], 1),
      SubType: enumValue(c.SubType, subtypes),
      NameDescType: enumValue(c.NameDescType, ["Custom", "UseSourceSync"], 1),
      Status: enumValue(c.Status, ["Disabled", "Enabled"]),
      Settings: jsonObject(c.Settings, "Settings"),
      ...c.IconUrl == null ? {} : { IconUrl: jsonObject(c.IconUrl, "IconUrl") },
      ...c.Attr == null ? {} : { Attr: jsonObject(c.Attr, "Attr") }
    }))
  });
}
function encodeComponent(c) {
  return {
    ID: c.ID,
    Type: c.Type === 1 ? "Knowledge" : "Tool",
    SubType: subtypes[c.SubType],
    NameDescType: c.NameDescType === 1 ? "Custom" : "UseSourceSync",
    Name: c.Name,
    Description: c.Description,
    Status: c.Status === 0 ? "Disabled" : "Enabled",
    Settings: JSON.stringify(c.Settings),
    ...c.Source === void 0 ? {} : { Source: c.Source },
    ...c.IconUrl === void 0 ? {} : { IconUrl: JSON.stringify(c.IconUrl) }
  };
}
function encodeAkAgentCandidate(candidate3, schema) {
  assertAkAgentSecretFree(candidate3);
  const d = candidate3.definition;
  let carrier2;
  if (candidate3.operation === "Create") {
    carrier2 = {
      ID: d.ID,
      Type: candidate3.agentKind === "AIAgent" ? "Agent" : "Copilot",
      Name: d.Name,
      Description: d.Description,
      IconUrl: JSON.stringify(d.IconUrl),
      Settings: JSON.stringify(d.Settings),
      Draft: JSON.stringify(d.Draft),
      Status: "Disabled",
      IsPublished: false,
      Components: d.Components.map(encodeComponent)
    };
  } else {
    const input2 = candidate3.input;
    requireValue("baseline" in input2, "AkAgentBaselineInvalid", "input");
    const original = akAgentDefinitionFromCarrier(input2.baseline.carrier, candidate3.agentKind, schema);
    assertJson(original);
    assertJson(input2.baseline.definition);
    requireValue(canonicalJson(original) === canonicalJson(input2.baseline.definition), "AkAgentBaselineProjectionMismatch", "baseline");
    carrier2 = structuredClone(input2.baseline.carrier);
    for (const key2 of ["Name", "Description"])
      if (d[key2] !== original[key2])
        carrier2[key2] = d[key2];
    assertJson(d.Draft);
    assertJson(original.Draft);
    if (canonicalJson(d.Draft) !== canonicalJson(original.Draft))
      carrier2.Draft = JSON.stringify(d.Draft);
    carrier2.Components = d.Components.map((component, index) => {
      const before = original.Components[index], retained3 = carrier2.Components[index];
      if (!before || !retained3)
        return encodeComponent(component);
      requireValue(before.ID === component.ID, "AkAgentCarrierMappingLoss", "components");
      const result = { ...retained3 };
      for (const key2 of ["Name", "Description"])
        if (component[key2] !== before[key2])
          result[key2] = component[key2];
      if (component.Status !== before.Status)
        result.Status = component.Status === 1 ? "Enabled" : "Disabled";
      if (canonicalJson(component.Settings) !== canonicalJson(before.Settings))
        result.Settings = JSON.stringify(component.Settings);
      return result;
    });
  }
  const decoded = akAgentDefinitionFromCarrier(carrier2, candidate3.agentKind, schema);
  assertJson(decoded);
  assertJson(d);
  requireValue(canonicalJson(decoded) === canonicalJson(d), "AkAgentCarrierMappingLoss", "definition");
  return deepFreeze(carrier2);
}

// dist/adapters/form-report-draft-carrier.js
function formReportDraftWireProjection(value, schema, operation4) {
  assertJson(value);
  object(value, "parent");
  const detail = structuredClone(value), omissions = [];
  for (const [kind, key2] of [["Fields", "IsFilter"], ["Layouts", "Read"]]) {
    requireValue(Array.isArray(detail[kind]), "ReportDraftChildrenRequired", kind);
    detail[kind].forEach((child3, index) => {
      object(child3, kind);
      if (Object.hasOwn(child3, key2)) {
        omissions.push({ path: "/" + kind + "/" + index + "/" + key2, original: structuredClone(child3[key2]) });
        delete child3[key2];
      }
    });
  }
  if (operation4 === "Create")
    validateReflectionCarrierShape(detail, schema, "detail");
  else
    checkHistoricalShape(detail, schema, "detail");
  return deepFreeze({ detail, omissions });
}
function checkHistoricalShape(value, schema, path) {
  const s = object(schema, "schema"), type3 = String(s.Type).toLowerCase();
  if (value === null)
    return;
  if (type3 === "array") {
    requireValue(Array.isArray(value), "ReportCarrierType", path);
    value.forEach((v, i) => checkHistoricalShape(v, s.Items, path + "/" + i));
  } else if (type3 === "object") {
    const props = s.Properties ? object(s.Properties, "properties") : {};
    for (const key2 of s.Required ?? [])
      requireValue(Object.hasOwn(object(value, path), key2), "ReportCarrierRequired", path + "/" + key2);
    for (const [key2, child3] of Object.entries(object(value, path))) {
      const childSchema = props[key2] ?? s.AdditionalProperties;
      requireValue(childSchema !== void 0, "ReportCarrierExtensionNotExpressible", path + "/" + key2);
      checkHistoricalShape(child3, childSchema, path + "/" + key2);
    }
  } else if (s.Format === "Int32" && typeof value === "string" && /^-?\d+$/.test(value)) {
    requireValue(Number.isInteger(Number(value)) && Number(value) >= -2147483648 && Number(value) <= 2147483647, "ReportCarrierType", path);
  } else
    validateReflectionCarrierShape(value, schema, path);
}

// dist/adapters/uat-data-report-draft-baseline.js
function projection(value, raw2, path) {
  const schema = object(raw2, "schema"), type3 = String(schema.Type).toLowerCase();
  if (type3 === "object") {
    const data3 = object(value, path), props = object(schema.Properties ?? {}, "Properties"), required3 = schema.Required ?? [], out = {};
    for (const key2 of required3)
      requireValue(Object.hasOwn(data3, key2), "DataReportCarrierRequired", path + "/" + key2);
    for (const [key2, child3] of Object.entries(data3)) {
      const next = props[key2] ?? schema.AdditionalProperties;
      requireValue(next !== void 0, "DataReportCarrierExtensionNotExpressible", path + "/" + key2);
      if (child3 === null) {
        requireValue(!required3.includes(key2), "DataReportCarrierRequired", path + "/" + key2);
        continue;
      }
      out[key2] = projection(child3, next, path + "/" + key2);
    }
    return out;
  }
  if (type3 === "array") {
    requireValue(Array.isArray(value), "DataReportCarrierType", path);
    return value.map((v, i) => projection(v, schema.Items, path + "/" + i));
  }
  if (type3 === "number" && schema.Format === "Int32" && typeof value === "string") {
    requireValue(/^-?(0|[1-9]\d*)$/.test(value), "DataReportCarrierType", path);
    const number = Number(value);
    requireValue(Number.isInteger(number) && number >= -2147483648 && number <= 2147483647, "DataReportCarrierType", path);
    return number;
  }
  return value;
}
function inspectDataReportDraftBaseline(value, schema) {
  assertJson(value);
  return decodeDataReportCarrier(projection(value, schema, "detail"), schema);
}

// dist/adapters/claude-code.js
var ClaudeCodeHostAdapter = class extends NativeFileHostAdapter {
  constructor(evidence) {
    super("claude", evidence);
  }
  projectHandoff(result, command, pluginIdentity = product.plugins.claude, host = pluginIdentity === product.plugins.workbuddy ? "workbuddy" : "claude") {
    requireValue(product.plugins[host] === pluginIdentity, "ReleaseConnectionMismatch", "pluginIdentity");
    const call = (value) => {
      const original = object(value, "call");
      const prefix2 = toolPrefix;
      const registeredName = original.registeredToolName;
      requireValue(registeredName === void 0 || typeof registeredName === "string" && registeredName.startsWith(prefix2), "UnregisteredTool", "call.registeredToolName");
      const registeredLogical = typeof registeredName === "string" ? registeredName.slice(prefix2.length) : void 0;
      const logicalName = original.toolName ?? registeredLogical;
      requireValue(typeof logicalName === "string" && /^[a-z][a-z0-9_]+$/.test(logicalName), "UnregisteredTool", "call.toolName");
      requireValue(registeredLogical === void 0 || logicalName === registeredLogical, "UnregisteredTool", "call.toolName");
      return {
        toolName: logicalName,
        arguments: original.arguments,
        toolResolution: { connector: product.connector, pluginIdentity, logicalName, required: "LoadedToolInventory" }
      };
    };
    if (command === "plan execute" && result.status === "NeedsMcpCall") {
      const { calls, ...pending } = result;
      requireValue(Array.isArray(calls), "InvalidMcpContinuation", "calls");
      return { ...pending, nativeInvocations: calls.map((entry) => ({ id: entry.id, ...call(entry) })) };
    }
    const continuation2 = command === "list continuation" && result.continuation ? object(result.continuation, "continuation") : void 0;
    const next = command === "plan next" && result.next ? object(result.next, "next") : void 0;
    const namedCalls = continuation2?.calls ?? next?.calls ?? (["fields reconcile", "list reconcile-create", "list reconcile-fields", "list reconcile-default", "list verify-create"].includes(command ?? "") ? result.calls : void 0);
    const namedInvocations = namedCalls ? Object.fromEntries(Object.entries(object(namedCalls, "calls")).map(([key2, value]) => [key2, Array.isArray(value) ? value.map(call) : call(value)])) : void 0;
    const agentClaim = command === "agent runtime-claim" ? object(result.nativeInvocation, "nativeInvocation") : void 0;
    const wireCall = agentClaim ?? (command === "agent runtime-prepare" ? void 0 : result.call);
    return {
      ...result,
      ...wireCall ? { nativeInvocation: { ...agentClaim, ...call(wireCall) } } : result.registeredToolName ? { nativeInvocation: call(result) } : {},
      ...Array.isArray(result.calls) ? { nativeInvocations: result.calls.map(call) } : {},
      ...namedInvocations ? { nativeInvocations: namedInvocations } : {},
      ...result.execution === "native-host-handoff" || result.execution === "codex-native-host-handoff" ? { execution: host === "claude" ? "claude-code-native-host-handoff" : "workbuddy-native-host-handoff" } : {}
    };
  }
};

// dist/adapters/uat-layout-context.js
function decodeUatLayoutContext(target2, definitions, indexValue, layouts) {
  const index = object(indexValue, "objects.Data");
  requireValue(Array.isArray(index.Items), "IncompleteViewIndex", "Items");
  const entries = index.Items.filter((value) => object(value, "object").Kind === "View").map((value) => object(value, "View"));
  const ids = layouts.map((layout) => layout.definition.LayoutID), expected = entries.map((entry) => text(entry.ObjectID, "ObjectID"));
  requireValue(new Set(ids).size === ids.length && new Set(expected).size === expected.length && canonicalJson([...ids].sort()) === canonicalJson([...expected].sort()), "IncompleteLayoutContext", "views/index");
  for (const layout of layouts) {
    requireValue(layout.target.applicationId === target2.applicationId && layout.target.listId === target2.listId, "ViewOwnerMismatch", "layouts");
    const entry = entries.find((value) => value.ObjectID === layout.definition.LayoutID);
    for (const key2 of ["Type", "Title", "IsDefault"])
      requireValue(entry[key2] === void 0 || entry[key2] === layout.definition[key2], "ViewIndexMismatch", key2);
    requireValue(entry.Url === void 0 || entry.Url === object(layout.definition.Ext1 ?? {}, "Ext1").Url, "ViewIndexMismatch", "Url");
  }
  return { layouts: layouts.map((layout) => structuredClone(layout.definition)), viewIndex: entries.map((entry) => {
    requireValue(entry.Url == null || typeof entry.Url === "string", "IncompleteViewIndex", "Url");
    return { LayoutID: entry.ObjectID, ...entry.Url === void 0 ? {} : { Url: entry.Url } };
  }), fields: definitions.map(({ Definition: field }) => {
    const rules = typeof field.Rules === "string" ? parseViewReadJson(field.Rules) : field.Rules ?? null;
    assertJson(rules);
    return {
      FieldID: text(field.FieldID, "FieldID"),
      FieldName: text(field.FieldName, "FieldName"),
      InternalName: text(field.InternalName, "InternalName"),
      DisplayName: text(field.DisplayName, "DisplayName"),
      Type: text(field.Type, "Type"),
      Rules: rules,
      IsSystem: field.IsSystem === true
    };
  }) };
}

// dist/runtime/content-hash.js
import { createHash } from "node:crypto";
function contentHash(value) {
  return sha256(createHash("sha256").update(canonicalJson(value)).digest("hex"));
}
function bytesHash(value) {
  return sha256(createHash("sha256").update(value).digest("hex"));
}

// dist/runtime/operation-result.js
function validateResult(value) {
  const result = exact(value, ["status", "partialReceipts"], ["receipt", "actualStatus", "error", "serverRequestId"], "result");
  requireValue(["Succeeded", "Failed", "Unknown", "Cancelled"].includes(String(result.status)), "InvalidResultStatus", "result.status");
  requireValue(Array.isArray(result.partialReceipts), "InvalidReceipts", "partialReceipts");
  assertJson(result);
  if (result.actualStatus !== void 0)
    requireValue(typeof result.actualStatus === "string" || typeof result.actualStatus === "number", "InvalidActualStatus", "actualStatus");
  if (result.serverRequestId !== void 0)
    text(result.serverRequestId, "serverRequestId");
  if (result.error !== void 0) {
    const error2 = exact(result.error, ["code", "paths", "source", "disposition"], [], "error");
    text(error2.code, "error.code");
    requireValue(typeof error2.code === "string" && /^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(error2.code), "InvalidErrorCode", "error.code");
    requireValue(Array.isArray(error2.paths) && error2.paths.every((p) => typeof p === "string"), "InvalidPaths", "error.paths");
    requireValue(["Protocol", "Host", "User", "Transport"].includes(String(error2.source)) && ["manual", "none"].includes(String(error2.disposition)), "InvalidError", "error");
  }
  requireValue(result.status !== "Succeeded" || result.receipt !== void 0, "MissingReceipt", "receipt");
  requireValue(result.status === "Succeeded" || result.receipt === void 0, "UnexpectedSuccessReceipt", "receipt");
  requireValue(result.status !== "Unknown" || result.error?.disposition === "manual", "UnknownRequiresManual", "error");
  for (const receipt of [...result.partialReceipts, ...result.receipt ? [result.receipt] : []])
    validateReceipt(receipt);
  return deepFreeze(structuredClone(result));
}
function validateReceipt(value) {
  const record3 = object(value, "receipt");
  const keys2 = {
    ComponentPermissionAcknowledgement: ["kind", "source", "target", "requestHash", "responseHash", "toolHash"],
    AkAgentSaveAcknowledgement: ["kind", "source", "agentKind", "applicationId", "listSetId", "appId", "workspaceId", "agentId", "componentIds", "requestHash", "responseHash", "saveContractHash"],
    DashboardSaveAcknowledgement: ["kind", "source", "applicationId", "listSetId", "appId", "workspaceId", "pageId", "layoutType", "requestHash", "responseHash", "saveContractHash"],
    DataReportSaveAcknowledgement: ["kind", "source", "applicationId", "listSetId", "appId", "workspaceId", "reportId", "listType", "requestHash", "responseHash", "saveContractHash"],
    FormReportSaveAcknowledgement: ["kind", "source", "applicationId", "listSetId", "appId", "workspaceId", "reportId", "listType", "requestHash", "responseHash", "saveContractHash"],
    ScheduledWorkflowSaveAcknowledgement: ["kind", "source", "applicationId", "appId", "workspaceId", "workflowId", "key", "workflowType", "definitionResourceId", "requestHash", "responseHash", "saveContractHash"],
    WorkflowSaveAcknowledgement: ["kind", "source", "applicationId", "appId", "workspaceId", "workflowId", "key", "workflowType", "definitionResourceId", "requestHash", "responseHash", "saveContractHash"],
    AppAcknowledgement: ["kind", "applicationId", "workspaceId", "appId", "category", "requestHash", "responseHash", "submittedIds", "data"],
    HostAcknowledged: ["kind"],
    HostObject: ["kind", "ListId", "ObjectId"],
    HostDefinition: ["kind", "definition"],
    McpList: ["kind", "ListId", "Kind", "ObjectIds", "Deleted"],
    McpBoolean: ["kind", "acknowledged"],
    Published: ["kind", "ResourceId"],
    Applied: ["kind"],
    Deployed: ["kind", "DeploymentId", "deployment", "permissions"],
    Created: ["kind", "PortalId", "value"]
  };
  const required3 = keys2[String(record3.kind)];
  requireValue(Array.isArray(required3), "UnknownReceiptKind", "receipt.kind");
  exact(record3, required3, record3.kind === "McpList" ? ["DeletedIds", "source"] : record3.kind === "WorkflowSaveAcknowledgement" ? ["readbackHash"] : [], "receipt");
  for (const key2 of ["ListId", "ObjectId", "ResourceId", "DeploymentId"])
    if (record3[key2] !== void 0) {
      int64(record3[key2], key2);
    }
  if (record3.kind === "ComponentPermissionAcknowledgement") {
    checkComponentPermissionExecutionTarget(record3.target, "Update");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    sha256(record3.toolHash);
    requireValue(["AppliedResponse", "VerifiedReadback"].includes(String(record3.source)), "InvalidPermissionReceipt", "receipt");
  }
  if (record3.kind === "AppAcknowledgement") {
    int64(record3.applicationId);
    text(record3.workspaceId, "workspaceId");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    requireValue(Number.isInteger(record3.appId) && Number(record3.appId) > 0 && Number(record3.appId) <= 999 && ["Info", "Appearance", "Menus", "Css", "Group", "Metadata", "Tag", "Theme"].includes(String(record3.category)) && (record3.data === true || record3.data === record3.applicationId) && Array.isArray(record3.submittedIds) && record3.submittedIds.every((id2) => typeof id2 === "string" && id2.length > 0) && new Set(record3.submittedIds).size === record3.submittedIds.length, "InvalidAppReceipt", "receipt");
  }
  if (record3.kind === "WorkflowSaveAcknowledgement" || record3.kind === "ScheduledWorkflowSaveAcknowledgement") {
    int64(record3.applicationId);
    int64(record3.workflowId);
    int64(record3.definitionResourceId);
    text(record3.workspaceId, "workspaceId");
    text(record3.key, "key");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    sha256(record3.saveContractHash);
    if (record3.readbackHash !== void 0)
      sha256(record3.readbackHash);
    requireValue((record3.kind === "WorkflowSaveAcknowledgement" ? record3.source === "CompletedSaveAndPreservedRequest" && record3.workflowType === 2 : record3.source === "CompletedScheduledDraftSaveAndPreservedRequest" && record3.workflowType === 3) && Number.isInteger(record3.appId) && Number(record3.appId) > 0 && Number(record3.appId) <= 999, "InvalidWorkflowReceipt", "receipt");
  }
  if (record3.kind === "AkAgentSaveAcknowledgement") {
    int64(record3.applicationId);
    int64(record3.listSetId);
    int64(record3.agentId);
    text(record3.workspaceId, "workspaceId");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    sha256(record3.saveContractHash);
    requireValue(record3.source === "CompletedAkAgentSaveAndPreservedRequest" && ["AIAgent", "Copilot"].includes(String(record3.agentKind)) && Number.isInteger(record3.appId) && Number(record3.appId) > 0 && Number(record3.appId) <= 999 && Array.isArray(record3.componentIds), "InvalidAkAgentReceipt", "receipt");
    for (const id2 of record3.componentIds)
      int64(id2);
    requireValue(new Set(record3.componentIds).size === record3.componentIds.length && !record3.componentIds.includes(record3.agentId), "InvalidAkAgentReceipt", "componentIds");
  }
  if (record3.kind === "DashboardSaveAcknowledgement") {
    int64(record3.applicationId);
    int64(record3.listSetId);
    int64(record3.pageId);
    text(record3.workspaceId, "workspaceId");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    sha256(record3.saveContractHash);
    requireValue(record3.source === "CompletedDashboardSaveAndPreservedRequest" && record3.layoutType === 103 && Number.isInteger(record3.appId) && Number(record3.appId) > 0 && Number(record3.appId) <= 999, "InvalidDashboardReceipt", "receipt");
  }
  if (record3.kind === "FormReportSaveAcknowledgement" || record3.kind === "DataReportSaveAcknowledgement") {
    int64(record3.applicationId);
    int64(record3.listSetId);
    int64(record3.reportId);
    text(record3.workspaceId, "workspaceId");
    sha256(record3.requestHash);
    sha256(record3.responseHash);
    sha256(record3.saveContractHash);
    requireValue((record3.kind === "FormReportSaveAcknowledgement" ? record3.source === "CompletedFormReportSaveAndPreservedRequest" && record3.listType === 32 : record3.source === "CompletedDataReportSaveAndPreservedRequest" && record3.listType === 64) && Number.isInteger(record3.appId) && Number(record3.appId) > 0 && Number(record3.appId) <= 999, "InvalidReportReceipt", "receipt");
  }
  if (record3.kind === "McpList") {
    requireValue(record3.source === void 0 || record3.source === "VerifiedReadback" && ["List", "Fields", "Form", "View"].includes(String(record3.Kind)), "InvalidReceiptSource", "source");
    text(record3.Kind, "Kind");
    requireValue(record3.Deleted === false && Array.isArray(record3.ObjectIds) && record3.ObjectIds.length > 0, "InvalidReceipt", "McpList");
    for (const id2 of record3.ObjectIds)
      int64(id2, "ObjectIds");
    requireValue(new Set(record3.ObjectIds).size === record3.ObjectIds.length, "DuplicateReceiptId", "ObjectIds");
    requireValue(record3.DeletedIds === void 0 || record3.DeletedIds === null || Array.isArray(record3.DeletedIds) && record3.DeletedIds.length === 0, "UnexpectedDeletion", "DeletedIds");
  }
  if (record3.kind === "McpBoolean")
    requireValue(record3.acknowledged === true, "InvalidReceipt", "acknowledged");
  if (record3.kind === "HostDefinition")
    object(record3.definition, "receipt.definition");
  if (record3.kind === "Deployed") {
    const deployment = object(record3.deployment, "receipt.deployment");
    requireValue(deployment.Id === record3.DeploymentId, "IdentityMismatch", "receipt.deployment.Id");
  }
  if (record3.kind === "Created") {
    object(record3.value, "receipt.value");
    requireValue(Number.isInteger(record3.PortalId) && Number(record3.PortalId) > 0 && Number(record3.PortalId) <= 2147483647, "InvalidPortalId", "PortalId");
  }
}

// dist/runtime/receipts.js
function unknown(code, status) {
  return validateResult({
    status: "Unknown",
    partialReceipts: [],
    ...status === void 0 ? {} : { actualStatus: status },
    error: { code, paths: [], source: "Protocol", disposition: "manual" }
  });
}
function success(receipt, status) {
  return validateResult({ status: "Succeeded", receipt, partialReceipts: [], ...status === void 0 ? {} : { actualStatus: status } });
}
function decode(value, parser) {
  let status;
  try {
    const record3 = object(value, "response");
    if (typeof record3.Status === "string" || typeof record3.Status === "number" && Number.isSafeInteger(record3.Status))
      status = record3.Status;
    assertJson(record3);
    for (const key2 of ["Message", "Code"])
      if (record3[key2] !== void 0)
        requireValue(record3[key2] === null || typeof record3[key2] === "string", "InvalidResponseField", key2);
    if (record3.TotalCount !== void 0)
      requireValue(record3.TotalCount === null || Number.isSafeInteger(record3.TotalCount), "InvalidResponseField", "TotalCount");
    return parser(record3);
  } catch {
    return unknown("InvalidReceiptEnvelope", status);
  }
}
function confirmListReceipt(value, expected, status) {
  const receipt = exact(value, ["ListId", "Kind", "ObjectIds", "Deleted"], ["DeletedIds"], "Receipt");
  requireValue(expected && receipt.ListId === expected.ListId && receipt.Kind === expected.Kind, "IdentityMismatch", "Receipt");
  requireValue(Array.isArray(receipt.ObjectIds) && receipt.ObjectIds.length === expected.ObjectIds.length && receipt.ObjectIds.every((id2, i) => id2 === expected.ObjectIds[i]), "IdentityMismatch", "ObjectIds");
  return success({
    kind: "McpList",
    ListId: int64(receipt.ListId),
    Kind: expected.Kind,
    ObjectIds: receipt.ObjectIds.map((id2) => int64(id2)),
    Deleted: receipt.Deleted,
    ...receipt.DeletedIds === void 0 ? {} : { DeletedIds: receipt.DeletedIds }
  }, status);
}
function decodeStatusReceipt(value, expected, isError = false) {
  return decode(value, (record3) => {
    exact(record3, ["Status"], ["Data", "Message", "TotalCount", "Receipt"], "response");
    requireValue(Number.isSafeInteger(record3.Status), "InvalidNumericEnvelope", "Status");
    const status = record3.Status;
    if (isError || status !== 0)
      return unknown(isError ? "McpIsError" : "UncertainNumericResult", status);
    return confirmListReceipt(record3.Receipt, expected, status);
  });
}
function decodeNumericReceipt(value, kind, policy2, expected, isError = false) {
  return decode(value, (record3) => {
    exact(record3, ["Status", "Data"], ["Message", "TotalCount", "Receipt"], "response");
    requireValue(Number.isSafeInteger(record3.Status) && typeof record3.Data === "boolean", "InvalidNumericEnvelope", "Status/Data");
    const status = record3.Status;
    if (isError || !policy2)
      return unknown(isError ? "McpIsError" : "NumericStatusUnverified", status);
    if (policy2.failed.includes(status))
      return validateResult({ status: "Failed", actualStatus: status, partialReceipts: [], error: { code: "RemoteFailed", paths: [], source: "Host", disposition: "none" } });
    if (status !== policy2.success || record3.Data !== true)
      return unknown("UncertainNumericResult", status);
    if (kind === "Boolean")
      return success({ kind: "McpBoolean", acknowledged: true }, status);
    return confirmListReceipt(record3.Receipt, expected, status);
  });
}
function decodePermissionApply(value, isError = false) {
  return decode(value, (record3) => {
    exact(record3, ["Status"], ["Error"], "permissions");
    if (isError)
      return unknown("McpIsError", String(record3.Status));
    if (record3.Status === "Applied")
      return success({ kind: "Applied" }, "Applied");
    if (record3.Status === "Rejected" || record3.Status === "Failed")
      return validateResult({ status: "Failed", actualStatus: record3.Status, partialReceipts: [], error: { code: "PermissionsFailed", paths: [], source: "Host", disposition: "none" } });
    return unknown("PermissionsUncertain", typeof record3.Status === "string" ? record3.Status : void 0);
  });
}

// dist/runtime/native-component-permissions.js
var nativeComponentPermissionTools = deepFreeze({
  ...native_permission_tools_generated_default,
  get: { ...native_permission_tools_generated_default.get, name: permissionToolNames.get },
  apply: { ...native_permission_tools_generated_default.apply, name: permissionToolNames.apply }
});
var same4 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var json3 = (value) => {
  assertJson(value);
  return value;
};
var toolHash = contentHash(native_permission_tools_generated_default);
function validateNativeComponentPermissionTools(observed) {
  requireValue(observed.get?.name === permissionToolNames.get && observed.apply?.name === permissionToolNames.apply, "PermissionToolDeclarationChanged", "tools");
}
function argumentsFor(target2) {
  return {
    applicationId: target2.ListSetID,
    component: target2.Component,
    componentId: target2.ID,
    ...target2.ParentListID == null ? {} : { parentListId: target2.ParentListID }
  };
}
function permissionResponseJson(response3) {
  requireValue(response3.isError === void 0 || response3.isError === false, "McpIsError", "isError");
  const texts = response3.content?.filter((part) => part.type === "text") ?? [];
  if (response3.structuredContent === void 0) {
    requireValue(texts.length === 1 && typeof texts[0]?.text === "string", "InvalidMcpContent", "content");
    return texts[0].text;
  }
  const body = parseMcpBody(response3);
  return texts[0]?.text ?? JSON.stringify(body);
}
function permissionSnapshotJson(text6) {
  let inConfiguration = false, configurations = 0;
  const members = [];
  scanNativeJson(text6, (token) => {
    if (token.depth === 1 && token.type === "PropertyName") {
      inConfiguration = String(token.value).toLowerCase() === "configuration";
      if (inConfiguration)
        configurations++;
    }
    if (inConfiguration && token.depth === 2)
      members.push(token);
  });
  const tags = members.filter((token) => token.type === "PropertyName" && token.value === "Type");
  if (configurations !== 1 || tags.length !== 1)
    return text6;
  const tag = tags[0], index = members.indexOf(tag), first = members[0];
  const tagValue = members[index + 1];
  if (index === 0 || first.type !== "PropertyName" || tagValue?.type !== "String")
    return text6;
  return text6.slice(0, first.start) + text6.slice(tag.start, tagValue.end) + "," + text6.slice(first.start, members[index - 1].end) + text6.slice(tagValue.end);
}
function permissionDto(value, type3, options) {
  assertJson(value);
  return deserializePermissionJson(JSON.stringify(value), type3, options);
}
function permissionWire(value, type3) {
  return JSON.parse(serializePermissionJson(value, type3, "wire"));
}
function permissionSnapshot(response3) {
  const dto3 = deserializePermissionJson(permissionSnapshotJson(permissionResponseJson(response3)), "ComponentPermissionSnapshot", "web");
  return permissionWire(dto3, "ComponentPermissionSnapshot");
}
function normalizedPermissionInput(value) {
  return {
    ...value,
    scope: permissionWire(permissionDto(value.scope, "ApplicationRef", "default"), "ApplicationRef"),
    target: permissionWire(permissionDto(value.target, "ComponentPermissionToolTarget", "tool"), "ComponentPermissionToolTarget"),
    changes: permissionWire(permissionDto(value.changes, "ComponentPermissionChanges", "tool"), "ComponentPermissionChanges")
  };
}
function nativeComponentPermissionRead(scope2, target2, task, metadata2) {
  assertJson({ scope: scope2, target: target2, task, ...metadata2 ? { metadata: metadata2 } : {} });
  validatePermissionPreparationContext(task, false);
  const resolved = resolveComponentPermissionToolTarget(scope2, target2, metadata2);
  return deepFreeze({ toolName: permissionToolNames.get, arguments: argumentsFor(resolved), target: resolved, toolHash });
}
function prepareNativeComponentPermissions(value, allowApprovedPlan = false) {
  assertJson(value);
  exact(value, ["scope", "target", "changes", "baseline", "context"], ["metadata"], "input");
  const input2 = deepFreeze(normalizedPermissionInput(deepFreeze(structuredClone(value))));
  validatePermissionPreparationContext(input2.context, true);
  requireValue(!("source" in input2.context) || allowApprovedPlan, "PermissionObjectPlanBindingRequired", "context");
  const requested = resolveComponentPermissionToolTarget(input2.scope, input2.target, input2.metadata);
  const baseline = permissionSnapshot(input2.baseline);
  validateComponentPermissionSnapshot(requested, baseline);
  const target2 = structuredClone(baseline.Target), configuration2 = prepareComponentPermissionChanges(baseline, input2.changes);
  const material2 = {
    formatVersion: "native-component-permissions-2.0",
    input: input2,
    target: target2,
    baseline,
    configuration: configuration2,
    arguments: { ...argumentsFor(target2), configuration: configuration2 },
    toolHash
  };
  return deepFreeze({ ...material2, contentHash: contentHash(json3(material2)) });
}
function restoreNativeComponentPermissions(value, allowApprovedPlan = false) {
  assertJson(value);
  exact(value, ["formatVersion", "input", "target", "baseline", "configuration", "arguments", "toolHash", "contentHash"], [], "prepared");
  requireValue(value.formatVersion === "native-component-permissions-2.0", "PermissionPreparedRequestChanged", "formatVersion");
  const expected = prepareNativeComponentPermissions(value.input, allowApprovedPlan);
  requireValue(same4(expected, value), "PermissionPreparedRequestChanged", "prepared");
  return expected;
}
function observeNativeComponentPermissions(prepared2, response3, allowApprovedPlan = false) {
  restoreNativeComponentPermissions(prepared2, allowApprovedPlan);
  json3(response3);
  const rawResponse = deepFreeze(structuredClone(response3));
  let body;
  try {
    const readable = { ...rawResponse, isError: false };
    deserializePermissionJson(permissionResponseJson(readable), "ApplyComponentPermissionsResult", "default");
    body = parseMcpBody(readable);
  } catch {
    body = null;
  }
  const result = isMcpPermissionDenied(rawResponse) ? {
    status: "Failed",
    partialReceipts: [],
    error: { code: "PermissionDenied", paths: [], source: "Host", disposition: "none" }
  } : decodePermissionApply(body, rawResponse.isError === true);
  return deepFreeze({ result, rawResponse, readbackRequired: result.status === "Unknown", automaticReplay: false });
}
function comparablePermissionConfiguration(configuration2) {
  const normalized = normalizePermissionConfiguration(configuration2);
  if (normalized.Type !== "ListRoles" || !normalized.DirectGrants)
    return normalized;
  return { ...normalized, DirectGrants: [...normalized.DirectGrants].sort((a, b) => permissionPrincipalKey(a.Principal).localeCompare(permissionPrincipalKey(b.Principal))) };
}
function compareNativeComponentPermissionReadback(prepared2, response3, allowApprovedPlan = false) {
  const expected = restoreNativeComponentPermissions(prepared2, allowApprovedPlan);
  return comparePermissionSnapshot(expected.target, expected.configuration, response3);
}
function comparePermissionSnapshot(target2, configuration2, response3) {
  const rawResponse = deepFreeze(structuredClone(response3));
  const observed = permissionSnapshot(rawResponse);
  validateComponentPermissionSnapshot(target2, observed, false);
  return deepFreeze({
    matched: same4(comparablePermissionConfiguration(observed.Configuration), comparablePermissionConfiguration(configuration2)),
    target: target2,
    expected: configuration2,
    observed,
    rawResponse,
    automaticReplay: false
  });
}

// dist/runtime/component-permission-execution.js
var COMPONENT_PERMISSION_BINDING = "native-component-permissions-v1";
var componentPermissionToolHash = contentHash(native_permission_tools_generated_default);
var json4 = (v) => {
  assertJson(v);
  return v;
};
var same5 = (a, b) => canonicalJson(json4(a)) === canonicalJson(json4(b));
function isComponentPermissionInput(input2) {
  return input2?.objectKind === "ComponentPermissions";
}
function componentPermissionExecutionArguments(value) {
  const input2 = checkedComponentPermissionExecutionInput(value);
  validateNativeComponentPermissionTools(input2.declarations);
  const p = restoreNativeComponentPermissions(input2.definition, true), pub = input2.publication;
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  text(pub.pluginVersion, "pluginVersion");
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && matchesMcpEndpoint(pub) && ["codex", "claude", "workbuddy", "product"].includes(pub.host) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && pub.parameters.appId === p.input.scope.AppID && p.toolHash === componentPermissionToolHash, "PermissionPublicationMismatch", "publication");
  return json4(p.arguments);
}
function componentPermissionResponse(input2, requestHash, rawResponse, source3 = "Apply", readActionHash) {
  componentPermissionExecutionArguments(input2);
  sha256(requestHash);
  assertJson(rawResponse);
  let result;
  if (source3 === "Apply")
    result = structuredClone(observeNativeComponentPermissions(input2.definition, rawResponse, true).result);
  else {
    sha256(readActionHash, "readActionHash");
    result = { status: "Unknown", partialReceipts: [], error: { code: "PermissionReadbackUnconfirmed", paths: [], source: "Host", disposition: "manual" } };
    try {
      if (compareNativeComponentPermissionReadback(input2.definition, rawResponse, true).matched)
        result = { status: "Succeeded", partialReceipts: [], actualStatus: "Applied", receipt: { kind: "Applied" } };
    } catch {
    }
  }
  const responseHash = contentHash(rawResponse);
  if (result.status === "Succeeded")
    result.receipt = { kind: "ComponentPermissionAcknowledgement", source: source3 === "Apply" ? "AppliedResponse" : "VerifiedReadback", target: structuredClone(input2.target), requestHash, responseHash, toolHash: componentPermissionToolHash };
  const permissionResponse = { kind: "ComponentPermissionResponse", source: source3, rawResponse: structuredClone(rawResponse), responseHash, ...source3 === "Readback" ? { readActionHash } : {} };
  return deepFreeze({ result, permissionResponse });
}
function validateComponentPermissionResult(input2, requestHash, result) {
  componentPermissionExecutionArguments(input2);
  requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === "ComponentPermissionAcknowledgement"), "PermissionReceiptMismatch", "receipt");
  if (result.receipt?.kind === "ComponentPermissionAcknowledgement") {
    const r = result.receipt;
    requireValue(same5(r.target, input2.target) && r.requestHash === requestHash && r.toolHash === componentPermissionToolHash && ["AppliedResponse", "VerifiedReadback"].includes(r.source), "PermissionReceiptMismatch", "receipt");
  }
  requireValue(result.status !== "Succeeded" || result.actualStatus === "Applied" && result.receipt?.kind === "ComponentPermissionAcknowledgement", "PermissionReceiptRequired", "result");
}
function validateComponentPermissionResponse(input2, requestHash, result, response3, readActionHash) {
  requireValue(response3, "PermissionResponseRequired", "response");
  exact(response3, ["kind", "source", "rawResponse", "responseHash"], ["readActionHash"], "response");
  requireValue(response3.kind === "ComponentPermissionResponse" && ["Apply", "Readback"].includes(response3.source), "PermissionResponseMismatch", "response");
  requireValue(response3.source === "Readback" ? response3.readActionHash === readActionHash && readActionHash !== void 0 : response3.readActionHash === void 0, "PermissionReadbackActionMismatch", "response");
  const rebuilt = componentPermissionResponse(input2, requestHash, response3.rawResponse, response3.source, response3.readActionHash);
  requireValue(same5(result, rebuilt.result) && same5(response3, rebuilt.permissionResponse), "PermissionResponseMismatch", "response");
  validateComponentPermissionResult(input2, requestHash, result);
}
function componentPermissionReadbackCall(input2) {
  componentPermissionExecutionArguments(input2);
  const target2 = input2.definition.target;
  return nativeComponentPermissionRead({ AppID: target2.AppID, ListSetID: target2.ListSetID }, { Component: target2.Component, ID: target2.ID, ...target2.ParentListID == null ? {} : { ParentListID: target2.ParentListID } }, input2.definition.input.context);
}
function validatePermissionReadbackAction(input2, requestHash, action) {
  const call = componentPermissionReadbackCall(input2), pub = input2.publication;
  requireValue(action.kind === "Read" && same5(action.target, input2.target) && same5(action.binding, { environment: pub.environment, host: pub.host, objectId: "component.permissions", operation: "read", toolName: call.toolName, contractHash: componentPermissionToolHash, adapterBinding: COMPONENT_PERMISSION_BINDING }) && action.artifactHash === requestHash && action.payloadHash === contentHash(json4(call.arguments)) && action.snapshots.length === 0, "PermissionReadbackActionMismatch", "action");
}

// dist/contracts/production-atomic-create.generated.js
var productionAppCreateHash = sha256("sha256:799f208303f57761048df96245019d31d748bac9e8b5978b480df989ce63a123".slice("sha256:".length));
var productionListObjectWriteHash = sha256("sha256:45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5".slice("sha256:".length));
var productionViewToolHashes = {
  "appbuilder_list_contract": sha256("sha256:8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8".slice("sha256:".length)),
  "appbuilder_list_metadata_get": sha256("sha256:64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe".slice("sha256:".length)),
  "appbuilder_list_object_get": sha256("sha256:0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0".slice("sha256:".length)),
  "appbuilder_list_object_write": sha256("sha256:45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5".slice("sha256:".length)),
  "appbuilder_list_objects_list": sha256("sha256:9e8516d22473d879a40c936c9033c53c20ac13f86ab0c44aa2b0a46a2875920f".slice("sha256:".length))
};

// dist/contracts/akagent-save.generated.js
var akAgentSaveContractHash = sha256("f06abc54b9f9c31d51408d767b029c07f54cf88c1ad792edba35c62ffd88d98c");

// dist/contracts/native-agent-copilot.generated.js
var pins = {
  "task": "T25",
  "endpoint": "disabled:test-endpoint",
  "applicationId": "2115949048789471233",
  "appId": 41,
  "sourceListId": "2115956900214738944",
  "sourceSchemaHash": "b7d78f260a4fccbe23c3e192ee4a33038337ba49f45ff25104cdc23768520c79",
  "metadataEvidence": {
    "path": ".ai-builder/test-runs/shared-builder/t23/20261107-data-report/reads.safe.json",
    "contentHash": "2adc92d0933fb4aa66e1c37a4e43c4a17123363fef506be1af7c93e2b38411fc"
  },
  "release": {
    "formatVersion": "1.0",
    "resourceVersion": "historical-752fc8469785f581f9b73ac13dbc9112a0f1fc6c8aa80a23ed5e0d6f92c84458",
    "packageSha256": "31b3dd3870eed6ea6518e8c2927631de2fe850a658ebabd9d7b2362a00b0b58a",
    "manifestSha256": "ca42f28fca2e82907a3c89d4f718983e86fd4b8f25dc902f468f391fbc8dc0b6",
    "sourceRevision": "7baf5e2006455c2d3e3e568ba9cad6d383d00140",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0"
  },
  "resourceHashes": {
    "samples/akagent/components/subtype-3.json": "a137b004002ff0406da65a2897d5f66492e2082078c3d64dcb87921ddf77c2e9",
    "schemas/akagent/components/subtype-3.schema.json": "7e326ae15db9b20f2f24180693933d21ac4e76c2e4754c47e86bd289e27ab862",
    "schemas/akagent/components/variable-value.schema.json": "dee63650e144881c467b15ce07008aa8e4fc05b7544f2c0b9b1da72a2dea2882",
    "schemas/akagent/schema.json": "87957d279bd4c232d1ad308b2be002282afa85674fc913113d619d300c991df5"
  },
  "evidenceHashes": {
    "reads.json": "36767e94d649fac37b931e9b7e2d0e0931cc573c113e3e49634867eff613bb89",
    "tool-declarations.json": "aa5a6b10bed6ea8baca986f1442560eff719295929bdc42be249c16707889d19",
    "selected-list.json": "def6aa6c1f133c5b2906b9e50f16747259576d1fcc9a5765dfefa0140d500063",
    "policy.json": "8538f43f97cc4387a7698efe88be1357ec1ca443ad32caf83602cd2489d6eea9"
  },
  "tools": {
    "mcp__yeeflow_mcp__appbuilder_component_contract": {
      "declaration": 'Returns the static JSON payload contract required by appbuilder_component_save for a component type. It does not depend on application data, so it is available when the application has no components.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```',
      "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15"
    },
    "mcp__yeeflow_mcp__appbuilder_component_get": {
      "declaration": 'Gets the complete definition of one App Builder component. The response data is a JSON object.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6"
    },
    "mcp__yeeflow_mcp__appbuilder_component_list": {
      "declaration": 'Lists components in an application for one component type.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d"
    },
    "mcp__yeeflow_mcp__appbuilder_component_permissions_apply": {
      "declaration": 'Replaces the complete permission configuration after application-administration and identity checks. Read permissions_get first and preserve unedited settings. configuration.Type selects ApplicationRoles, ListRoles, ReportRoles, LayoutRoles, WorkflowActions or DeploymentAccess, matching component. Supply complete memberships for the selected mode. ListRoles BreakInherit=false discards supplied DirectGrants. Null does not mean preserve; empty memberships can revoke access. Application groups must include GroupScope=Application and matching GroupApplication; global groups use Global. Inspect returned Status Applied/Rejected/Failed/Unknown; Unknown must be reconciled by reading permissions before any retry. ApprovalForm supports approval Workflow only; View requires parentListId.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_apply(args: { applicationId: string; component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; componentId: string; configuration: { DirectGrants: unknown; Type: "ApplicationRoles"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: "ListRoles"; } | { BreakInherit: boolean; DirectGrants: unknown; Export: unknown; Type: "ReportRoles"; } | { DirectGrants: unknown; IsRestricted: boolean; Type: "LayoutRoles"; } | { Submit: unknown; Type: "WorkflowActions"; ViewApplication: unknown; } | { Mode: "Application" | "Custom"; Read: unknown; Type: "DeploymentAccess"; }; parentListId?: string; }): Promise<CallToolResult<{ Error?: { Code: string; Message: string; } | null; Status: "Applied" | "Rejected" | "Failed" | "Unknown"; }>>; };\n```',
      "declarationHash": "36129d11506a49a10d853ead39198e82d7668a39e5b44b42d13bc32c587e88dd"
    },
    "mcp__yeeflow_mcp__appbuilder_component_permissions_get": {
      "declaration": 'Reads complete direct and inherited permissions for a target in the application. Component selects Application, DataList, DocumentLibrary, DataReport, FormReport, Dashboard, View, ApprovalForm (approval Workflow only), or CopilotDeployment. CopilotDeployment resolves the actual authorized application by deployment ID; use the returned Target for application-scoped groups. View requires parentListId; other types forbid it. Application componentId must equal applicationId. AppID and user identity come from the server. Scheduled Workflows have no Submit/ViewApplication action-permission configuration.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_permissions_get(args: { applicationId: string; component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; componentId: string; parentListId?: string; }): Promise<CallToolResult<{ Configuration: { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Type: "ApplicationRoles"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: "ListRoles"; } | { BreakInherit: boolean; DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Export: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Disabled" | "AllViewers" | "Selected"; }; Type: "ReportRoles"; } | { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; IsRestricted: boolean; Type: "LayoutRoles"; } | { Submit: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; Type: "WorkflowActions"; ViewApplication: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; } | { Mode: "Application" | "Custom"; Read: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Type: "DeploymentAccess"; }; InheritedFrom?: { AppID: number; ListSetID: string; } | null; InheritedGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Target: { AppID: number; Component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; ID: string; ListSetID: string; ParentListID?: string | null; }; }>>; };\n```',
      "declarationHash": "2e3dd51c94b6830e0695ee5ac6e7c08b21831c29eab4e9b0e7379b1690801385"
    },
    "mcp__yeeflow_mcp__appbuilder_component_publish": {
      "declaration": 'Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: "Workflow" | "DataReport" | "AIAgent" | "Copilot" | "CustomService"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: "Published" | "Failed" | "Unknown"; }>>; };\n```',
      "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
    },
    "mcp__yeeflow_mcp__appbuilder_component_save": {
      "declaration": 'Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
    },
    "mcp__yeeflow_mcp__appbuilder_component_types": {
      "declaration": "Lists the supported App Builder component types. Call this before managing an unfamiliar component.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```",
      "declarationHash": "5958ad0e1f4c156d071d35bbf79d34f46ad63ed6e44a5f7c69e39c5b16216e8c"
    },
    "mcp__yeeflow_mcp__appbuilder_copilot_deploy": {
      "declaration": 'Requires management of source and target applications and a published source Copilot. Omit deploymentId only for creation, which requires Disabled and never updates an existing deployment. Configure access with component_permissions_get/apply (CopilotDeployment), then enable using the returned deploymentId. Every update requires deploymentId, read exactly and checked against source/target before writing; capped lists are never used to decide existence. Updates retain complete permissions and settings; only status changes. Deployment uses the source published definition, not a pinned release version. Deployed confirms ID/source/target/status and permission read-back; Unknown requires reconciliation before retry. Creation and enabling are separate operations; this is not atomic or idempotent.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_copilot_deploy(args: { deploymentId?: string; sourceApplicationId: string; sourceCopilotId: string; status: "Disabled" | "Enabled"; targetApplicationId: string; }): Promise<CallToolResult<{ Deployment?: { Id: string | null; Name: string | null; SourceCopilotId: string | null; Status: "Disabled" | "Enabled"; TargetApplicationId: string | null; } | null; DeploymentId: string | null; Message?: string | null; Permissions?: { Configuration: { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Type: "ApplicationRoles"; } | { BreakInherit: boolean; DirectGrants?: unknown; Type: "ListRoles"; } | { BreakInherit: boolean; DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Export: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Disabled" | "AllViewers" | "Selected"; }; Type: "ReportRoles"; } | { DirectGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; IsRestricted: boolean; Type: "LayoutRoles"; } | { Submit: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; Type: "WorkflowActions"; ViewApplication: { Members: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Mode: "Unrestricted" | "Selected"; }; } | { Mode: "Application" | "Custom"; Read: Array<{ GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }>; Type: "DeploymentAccess"; }; InheritedFrom?: { AppID: number; ListSetID: string; } | null; InheritedGrants: Array<{ Principal: { GroupApplication?: { AppID: number; ListSetID: string; } | null; GroupScope?: "Application" | "Global" | null; ID?: string | null; Kind: "User" | "Organization" | "Group" | "Everyone"; Name?: string | null; }; Role: "Read" | "Write" | "Manage"; }>; Target: { AppID: number; Component: "ApprovalForm" | "DataList" | "DocumentLibrary" | "DataReport" | "FormReport" | "Dashboard" | "View" | "CopilotDeployment" | "Application"; ID: string; ListSetID: string; ParentListID?: string | null; }; } | null; Status: "Deployed" | "Unknown"; }>>; };\n```',
      "declarationHash": "914aad48ccfa5959fb68dfdc8a73e9e4ef41cd59a0e6a7e97935421d85d56181"
    },
    "mcp__yeeflow_mcp__appbuilder_copilot_deployments_list": {
      "declaration": 'Lists deployments in the authorized target application, optionally filtering sourceCopilotId. Native results are limited without pagination/count; IsComplete=false means absence does not prove no deployment exists. IDs are strings. No Copilot prompt/settings are returned.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_copilot_deployments_list(args: { applicationId: string; sourceCopilotId?: string; }): Promise<CallToolResult<{ IsComplete?: boolean; Items: Array<{ Id: string | null; Name: string | null; SourceCopilotId: string | null; Status: "Disabled" | "Enabled"; TargetApplicationId: string | null; }> | null; }>>; };\n```',
      "declarationHash": "922b8e724946bc71efc6de0d0408f5bd88d8f75cc62a3b1c8376df6031bf4c3c"
    },
    "mcp__yeeflow_mcp__appbuilder_resource_contract": {
      "declaration": 'Returns the static JSON array item contract required by appbuilder_resource_save for a resource type. It does not depend on application data, so it is available when the application has no resources.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_resource_contract(args: { resourceType: "Theme" | "Component" | "Group" | "Credential" | "Tag" | "Metadata" | "Connection"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```',
      "declarationHash": "2d09ee2934123cab6a05e955a0f1c73ba7c58a06d50c8110ce9ef84fa10424f9"
    }
  },
  "nativeSchemas": {
    "AIAgent": {
      "Type": "object",
      "Properties": {
        "ID": {
          "Type": "string",
          "Format": "Int64",
          "Description": "ID generated using the Snowflake algorithm."
        },
        "Name": {
          "Type": "string",
          "Format": "String"
        },
        "Description": {
          "Type": "string",
          "Format": "String"
        },
        "Type": {
          "Type": "string",
          "Enum": [
            "Agent",
            "Copilot"
          ]
        },
        "IconUrl": {
          "Type": "string",
          "Format": "String"
        },
        "Settings": {
          "Type": "string",
          "Format": "String"
        },
        "Draft": {
          "Type": "string",
          "Format": "String"
        },
        "Attr": {
          "Type": "string",
          "Format": "String"
        },
        "Status": {
          "Type": "string",
          "Enum": [
            "Disabled",
            "Enabled"
          ]
        },
        "IsPublished": {
          "Type": "boolean"
        },
        "Publisher": {
          "Type": "string",
          "Format": "Int64"
        },
        "PublishDate": {
          "Type": "string",
          "Format": "DateTime"
        },
        "Components": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "ID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
              },
              "Type": {
                "Type": "string",
                "Enum": [
                  "Knowledge",
                  "Tool"
                ]
              },
              "SubType": {
                "Type": "string",
                "Enum": [
                  "Default",
                  "RunAgent",
                  "StartWorkflow",
                  "QueryItems",
                  "AddItem",
                  "EditItem",
                  "DeleteItem",
                  "CallAPI",
                  "CallRestAPI",
                  "InvokeService",
                  "AccessAppResources",
                  "GenerateDocument"
                ]
              },
              "NameDescType": {
                "Type": "string",
                "Enum": [
                  "Custom",
                  "UseSourceSync"
                ]
              },
              "IconUrl": {
                "Type": "string",
                "Format": "String"
              },
              "Name": {
                "Type": "string",
                "Format": "String"
              },
              "Description": {
                "Type": "string",
                "Format": "String"
              },
              "Status": {
                "Type": "string",
                "Enum": [
                  "Disabled",
                  "Enabled"
                ]
              },
              "Settings": {
                "Type": "string",
                "Format": "String"
              },
              "Source": {
                "Type": "string",
                "Format": "String"
              },
              "Attr": {
                "Type": "string",
                "Format": "String"
              },
              "Errors": {
                "Type": "string",
                "Format": "String"
              }
            }
          }
        }
      }
    },
    "Copilot": {
      "Type": "object",
      "Properties": {
        "ID": {
          "Type": "string",
          "Format": "Int64",
          "Description": "ID generated using the Snowflake algorithm."
        },
        "Name": {
          "Type": "string",
          "Format": "String"
        },
        "Description": {
          "Type": "string",
          "Format": "String"
        },
        "Type": {
          "Type": "string",
          "Enum": [
            "Agent",
            "Copilot"
          ]
        },
        "IconUrl": {
          "Type": "string",
          "Format": "String"
        },
        "Settings": {
          "Type": "string",
          "Format": "String"
        },
        "Draft": {
          "Type": "string",
          "Format": "String"
        },
        "Attr": {
          "Type": "string",
          "Format": "String"
        },
        "Status": {
          "Type": "string",
          "Enum": [
            "Disabled",
            "Enabled"
          ]
        },
        "IsPublished": {
          "Type": "boolean"
        },
        "Publisher": {
          "Type": "string",
          "Format": "Int64"
        },
        "PublishDate": {
          "Type": "string",
          "Format": "DateTime"
        },
        "Components": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "ID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
              },
              "Type": {
                "Type": "string",
                "Enum": [
                  "Knowledge",
                  "Tool"
                ]
              },
              "SubType": {
                "Type": "string",
                "Enum": [
                  "Default",
                  "RunAgent",
                  "StartWorkflow",
                  "QueryItems",
                  "AddItem",
                  "EditItem",
                  "DeleteItem",
                  "CallAPI",
                  "CallRestAPI",
                  "InvokeService",
                  "AccessAppResources",
                  "GenerateDocument"
                ]
              },
              "NameDescType": {
                "Type": "string",
                "Enum": [
                  "Custom",
                  "UseSourceSync"
                ]
              },
              "IconUrl": {
                "Type": "string",
                "Format": "String"
              },
              "Name": {
                "Type": "string",
                "Format": "String"
              },
              "Description": {
                "Type": "string",
                "Format": "String"
              },
              "Status": {
                "Type": "string",
                "Enum": [
                  "Disabled",
                  "Enabled"
                ]
              },
              "Settings": {
                "Type": "string",
                "Format": "String"
              },
              "Source": {
                "Type": "string",
                "Format": "String"
              },
              "Attr": {
                "Type": "string",
                "Format": "String"
              },
              "Errors": {
                "Type": "string",
                "Format": "String"
              }
            }
          }
        }
      }
    }
  },
  "saveSemantics": {
    "nativeSubmit": false,
    "safeDraftProven": false,
    "formalIdentityConfirmed": false,
    "actualReceipt": "Boolean",
    "noReadback": true
  },
  "knowledgeIds": []
};
var native_agent_copilot_generated_default = pins;

// dist/resources/provider-model.js
function visit(node, action) {
  if (node instanceof Map) {
    if (action(node) === false)
      return;
    for (const child3 of [...node.values()])
      visit(child3, action);
  } else if (Array.isArray(node))
    for (const child3 of node)
      visit(child3, action);
}
function object2(node, path) {
  if (node === null)
    throw new Error("Schema '".concat(path, "' is empty."));
  if (!(node instanceof Map))
    throw new Error("The node must be of type 'JsonObject'.");
  return node;
}
function pathFrom(source3, reference2) {
  if (/^[a-z][a-z\d+.-]*:/i.test(reference2) || reference2.startsWith("/") || reference2.startsWith("\\\\"))
    throw new Error("Schema '".concat(source3, "' references unsupported absolute URI '").concat(reference2, "'."));
  const parts = source3.split("/").slice(0, -1);
  for (const part of reference2.split("/")) {
    if (part === "..") {
      if (!parts.length || parts.at(-1) === "..")
        parts.push("..");
      else
        parts.pop();
    } else if (part !== "." && part !== "")
      parts.push(part);
  }
  const path = parts.join("/").replace(/\\/g, "/");
  if (path.split("/").some((part) => part === ".." || part === "." || part === ""))
    throw new Error("Resource path '".concat(path, "' is invalid."));
  return path;
}
function projectProviderSchema(sourcePath, documents) {
  const requestedPath = sourcePath;
  if (isBuilderWhitespace(sourcePath))
    throw new Error("The value cannot be an empty string or composed entirely of whitespace. (Parameter 'path')");
  sourcePath = sourcePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (sourcePath.split("/").some((part) => part === "" || part === "." || part === ".."))
    throw new Error("Resource path '".concat(requestedPath, "' is invalid."));
  const sources = new Map(documents.map((document) => [ordinalIgnoreCaseKey(document.relativePath), document.content]));
  const paths = /* @__PURE__ */ new Map();
  const read3 = (path) => {
    const content = sources.get(ordinalIgnoreCaseKey(path));
    if (content === void 0)
      throw new Error("AI Builder resource '".concat(path, "' was not found."));
    paths.set(ordinalIgnoreCaseKey(path), path);
    return object2(parseProviderJson(content), path);
  };
  const root = read3(sourcePath), bundled = /* @__PURE__ */ new Map();
  const expand = (node, source3) => {
    if (node instanceof Map)
      for (const [key2, value] of [...node]) {
        if (key2 === "$ref" && typeof value === "string" && !isBuilderWhitespace(value) && !value.startsWith("#")) {
          const index = value.indexOf("#"), path = index < 0 ? value : value.slice(0, index), fragment = index < 0 ? "" : value.slice(index);
          if (isBuilderWhitespace(path) || fragment !== "" && fragment !== "#" && !fragment.startsWith("#/"))
            throw new Error("Schema reference '".concat(value, "' is not supported."));
          const resolved = pathFrom(source3, path), identity2 = ordinalIgnoreCaseKey(resolved);
          let bundleKey = bundled.get(identity2);
          if (!bundleKey) {
            bundleKey = "external_" + contentDigest(resolved).slice(0, 12);
            bundled.set(identity2, bundleKey);
            const external = read3(resolved);
            external.delete("$schema");
            external.delete("$id");
            visit(external, (obj2) => {
              const ref = obj2.get("$ref");
              if (typeof ref !== "string" || isBuilderWhitespace(ref) || !ref.startsWith("#"))
                return;
              if (ref !== "#" && !ref.startsWith("#/"))
                throw new Error("Schema reference '".concat(ref, "' uses an unsupported local anchor."));
              obj2.set("$ref", "#/$defs/" + bundleKey + (ref === "#" ? "" : ref.slice(1)));
            });
            expand(external, resolved);
            let definitions = root.get("$defs");
            if (!(definitions instanceof Map)) {
              definitions = /* @__PURE__ */ new Map();
              root.set("$defs", definitions);
            }
            definitions.set(bundleKey, external);
          }
          node.set(key2, "#/$defs/" + bundleKey + (fragment.length > 1 ? fragment.slice(1) : ""));
        } else
          expand(value, source3);
      }
    else if (Array.isArray(node))
      for (const child3 of node)
        expand(child3, source3);
  };
  expand(root, sourcePath);
  root.delete("$schema");
  root.delete("$id");
  visit(root, (obj2) => {
    if (!obj2.has("$ref"))
      return;
    for (const keyword of ["$schema", "$id", "$comment", "title", "description", "default", "examples", "deprecated", "readOnly", "writeOnly"])
      obj2.delete(keyword);
    const siblings = [...obj2.keys()].filter((key2) => key2 !== "$ref");
    if (siblings.length)
      throw new Error("A response-format $ref cannot have validation siblings: " + siblings.join(", "));
    return false;
  });
  return { schemaJson: serializeProviderJsonNode(root), resourcePaths: [...paths.values()] };
}

// dist/resources/catalog.js
function catalogKind(path) {
  if (ordinalIgnoreCaseKey(path) === "PROMPTS/ACTION/HOST-CAPABILITIES.JSON")
    return "Prompt";
  const kinds2 = {
    schemas: "Schema",
    samples: "Sample",
    skills: "Skill",
    "best-practices": "BestPractice",
    "custom-code-compiler": "Sdk",
    defaults: "Default",
    timezone: "Timezone",
    sdk: "Sdk"
  };
  return kinds2[path.split("/")[0].toLowerCase()];
}
function builderResourcePath(path) {
  requireValue(typeof path === "string" && !!path.trim(), "InvalidResourcePath", "resource");
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "");
  requireValue(normalized.split("/").every((part) => part && part !== "." && part !== ".."), "InvalidResourcePath", path);
  return normalized;
}
function builderScopeAllows(path, scopes) {
  if (path.split("/").length < 2)
    return false;
  return scopeAllows(path, scopes.map((scope2) => scope2.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "")));
}

// dist/resources/search.js
var wellFormed = (value) => value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "�");
function rankBuilderResourceDocuments(query, documents) {
  requireValue(typeof query === "string" && !isBuilderWhitespace(query), "InvalidQuery", "catalog");
  const fullQuery = ordinalIgnoreCaseKey(query), tokens = query.split(/[ \t\r\n/\-_]+/).map(trimBuilderWhitespace).filter(Boolean).map(ordinalIgnoreCaseKey);
  const result = [];
  for (const document of documents) {
    const searchable = ordinalIgnoreCaseKey(document.relativePath + "\n" + document.content);
    const matches = tokens.filter((token) => searchable.includes(token)).length;
    if (matches === 0 && !searchable.includes(fullQuery))
      continue;
    result.push({
      relativePath: document.relativePath,
      kind: document.kind,
      snippet: wellFormed(document.content.slice(0, 1e3)),
      score: matches + (ordinalIgnoreCaseKey(document.relativePath).includes(fullQuery) ? 2 : 0)
    });
  }
  return result.sort((a, b) => b.score - a.score || (a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0));
}

// dist/runtime/akagent-execution.js
deepFreeze(native_agent_copilot_generated_default);
var same6 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var json5 = (v) => {
  assertJson(v);
  return v;
};
function validateFixedAkAgentResources(resources) {
  validateAkAgentResources(resources);
}
function validateFixedAkAgentInput(input2, kind) {
  object(input2, "input");
  object(input2.target, "target");
  validateAkAgentReferences(input2.references, input2.target);
  requireValue(input2.references.knowledge.every((k) => k.proof === "OfflineFixture"), "AkAgentKnowledgeProofUnconfirmed", "references/knowledge");
  requireValue(input2.kind === kind && input2.target.applicationId === input2.target.listSetId, "AkAgentAdapterTargetMismatch", "input");
}
function encodeValidatedAkAgentCandidate(candidate3, agentKind) {
  validateOfflineAkAgentCandidate(candidate3);
  const kind = agentKind ?? candidate3.agentKind;
  validateFixedAkAgentInput(candidate3.input, kind);
  validateFixedAkAgentResources(candidate3.input.resources);
  const schema = native_agent_copilot_generated_default.nativeSchemas[kind], carrier2 = encodeAkAgentCandidate(candidate3, schema);
  return deepFreeze({ prepared: candidate3, carrier: carrier2, projectionIgnored: validateAkAgentCarrier(carrier2, kind, schema), status: "OfflineHardValidatedCandidateAndCodec" });
}
var AKAGENT_EXECUTION_BINDINGS = deepFreeze({ AIAgent: "codex-local-agent-t25-v1", Copilot: "codex-local-copilot-t25-v1" });
function isAkAgentBinding(binding) {
  return Object.values(AKAGENT_EXECUTION_BINDINGS).some((b) => b === binding);
}
var akAgentObjectId = (kind) => kind === "AIAgent" ? "agent.definition" : "copilot.definition";
var akAgentSaveToolHash = sha256(native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_component_save")].declarationHash);
var akAgentNativeFactsHash = contentHash(json5(native_agent_copilot_generated_default.nativeSchemas));
function prepareNativeAkAgentUpdate(prepared2) {
  const encoded = encodeValidatedAkAgentCandidate(prepared2);
  requireValue(prepared2.operation === "Update" && "baseline" in prepared2.input, "AkAgentUpdateBaselineRequired", "prepared");
  const request = { applicationId: prepared2.input.target.applicationId, componentType: prepared2.agentKind, deleteMissing: false, detail: encoded.carrier };
  return deepFreeze({
    kind: "NativeAkAgentUpdateCandidate",
    agentKind: prepared2.agentKind,
    operation: "Update",
    target: structuredClone(prepared2.input.target),
    baseline: structuredClone(prepared2.input.baseline.carrier),
    request,
    requestHash: contentHash(json5(request)),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function akAgentExecutionArguments(value) {
  const input2 = checkedAkAgentExecutionInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && input2.nativeFactsHash === akAgentNativeFactsHash, "AkAgentExecutionPublicationMismatch", "publication/release/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const [path] of AKAGENT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  const rebuilt = prepareNativeAkAgentUpdate(input2.preparation);
  requireValue(same6(rebuilt, input2.definition), "AkAgentNativeCandidateMismatch", "definition");
  return json5(rebuilt.request);
}
function akAgentSimulationResponse(rawResponse, kind) {
  requireValue(isAkAgentKind(kind), "AkAgentKindInvalid", "kind");
  assertAkAgentSecretFree(rawResponse);
  const b = object(rawResponse, "response");
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "AkAgentIdentityReceiptUnconfirmed", paths: [], source: "Transport", disposition: "manual" },
    ...typeof b.Status === "number" || typeof b.Status === "string" ? { actualStatus: b.Status } : {}
  };
  return deepFreeze({ result, akAgentResponse: { kind: "AkAgentSimulationResponse", agentKind: kind, rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
function validateAkAgentResult(result) {
  requireValue(result.status !== "Succeeded" && result.receipt === void 0 && result.partialReceipts.length === 0, "AkAgentIdentityReceiptUnconfirmed", "result");
}
function validateAkAgentSimulationResponse(result, response3, kind) {
  requireValue(response3, "AkAgentSimulationResponseRequired", "response");
  exact(response3, ["kind", "agentKind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = akAgentSimulationResponse(response3.rawResponse, kind);
  requireValue(same6(rebuilt.result, result) && same6(rebuilt.akAgentResponse, response3), "AkAgentSimulationResponseMismatch", "response");
}

// dist/runtime/akagent-save.js
deepFreeze(native_agent_copilot_generated_default);
var json6 = (v) => {
  assertJson(v);
  return v;
};
var same7 = (a, b) => canonicalJson(json6(a)) === canonicalJson(json6(b));
var AKAGENT_SAVE_BINDINGS = deepFreeze({ AIAgent: "codex-native-agent-t25-save-v1", Copilot: "codex-native-copilot-t25-save-v1" });
var isAkAgentSaveBinding = (binding) => Object.values(AKAGENT_SAVE_BINDINGS).some((b) => b === binding);
var akAgentExecutionBinding = (input2) => isNativeAkAgentSaveInput(input2) ? AKAGENT_SAVE_BINDINGS[input2.objectKind] : AKAGENT_EXECUTION_BINDINGS[input2.objectKind];
var anyAkAgentExecutionArguments = (input2) => isNativeAkAgentSaveInput(input2) ? akAgentSaveExecutionArguments(input2) : akAgentExecutionArguments(input2);
function isNativeAkAgentSaveInput(v) {
  return !!v && ["AIAgent", "Copilot"].includes(v.objectKind) && "definition" in v && v.definition?.kind === "NativeAkAgentSaveCandidate";
}
function prepareAkAgentSave(p, resources) {
  requireValue(!(p.kind === "AkAgentSaveCreate" && p.create.kind === "Copilot" && p.create.modelSelection), "AkAgentModelUseScopedDefinition", "modelSelection");
  const domain = prepareAkAgentNativeDomain(p, resources), base3 = domain.base, t = base3.input.target, kind = base3.agentKind;
  validateFixedAkAgentInput(base3.input, kind);
  validateFixedAkAgentResources(resources);
  requireValue(base3.input.references.knowledge.length === 0 && base3.input.references.lists.every((list) => list.proof === "McpListMetadata"), "AkAgentNativeBindingOutsideScope", "references");
  if (p.kind === "AkAgentSaveCreate")
    requireValue(p.create.bindings.every((binding) => binding.kind === "QueryItems") && domain.definition.Components.every((component) => component.Type === 2 && component.SubType === 3), "AkAgentNativeBindingOutsideScope", "bindings");
  else {
    requireValue(p.update.edits.every((edit) => !["AddVariable", "Suggestions", "Capabilities", "AddQueryItems", "ConfigureQueryItems"].includes(edit.kind)), "AkAgentNativeBindingOutsideScope", "edits");
    requireValue(same7(base3.definition.Components, p.update.baseline.definition.Components), "AkAgentNativeComponentInitializationRequired", "components");
  }
  const schema = native_agent_copilot_generated_default.nativeSchemas[kind];
  let detail = structuredClone(encodeAkAgentCandidate(base3, schema));
  if (p.kind === "AkAgentSaveCreate") {
    const alloc = p.allocation, list = p.components, contract3 = p.contract;
    const ids = [t.agentId, ...domain.definition.Components.map((c) => c.ID)], returned = parseMcpBody({ content: alloc.content ?? [] });
    requireValue(ids.every((id2) => id2.length >= 16) && new Set(ids).size === ids.length && alloc.isError !== true && same7(returned, ids) && same7(alloc.structuredContent, { result: ids }), "AkAgentSaveAllocationMismatch", "allocation");
    const b = object(parseMcpBody(list), "components"), shape = object(parseMcpBody(contract3), "contract");
    requireValue(list.isError !== true && b.Status === 0 && Array.isArray(b.Data) && typeof b.TotalCount === "number" && b.TotalCount === b.Data.length && !b.Data.some((e) => object(e, "entry").ID === t.agentId || String(object(e, "entry").Name).trim().toLowerCase() === base3.definition.Name.trim().toLowerCase()), "AkAgentSaveAlreadyExists", "components");
    requireValue(contract3.isError !== true && shape.Type === kind && shape.PayloadProperty === "detail" && shape.PayloadType === "AppAgentInfo", "AkAgentSaveContractMismatch", "contract");
  } else {
    requireValue(p.update.baseline.proof === "McpOwnBaseline", "AkAgentSaveNativeBaselineRequired", "baseline");
    const raw2 = p.baselineRead, b = object(parseMcpBody(raw2), "baselineRead");
    requireValue(raw2.isError !== true && b.Status === 0 && same7(decodeAkAgentCarrier(b.Data, kind, schema), p.update.baseline.carrier), "AkAgentSaveBaselineReadMismatch", "baselineRead");
    requireValue(base3.diff.length > 0, "AkAgentSaveUpdateUnchanged", "edits");
    if (p.activateQueryItems) {
      detail.Status = "Enabled";
      detail.Components[0].Status = "Enabled";
    }
  }
  validateAkAgentCarrier(detail, kind, schema);
  requireValue(same7(akAgentDefinitionFromCarrier(detail, kind, schema), domain.definition), "AkAgentSaveMappingLoss", "carrier");
  const request = { applicationId: t.applicationId, componentType: kind, deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeAkAgentSaveCandidate",
    agentKind: kind,
    operation: base3.operation,
    target: structuredClone(t),
    construction: structuredClone(p),
    domain,
    request,
    requestHash: contentHash(json6(request)),
    saveContractHash: akAgentSaveContractHash,
    nativeSubmit: true
  });
}
function akAgentSaveExecutionArguments(value) {
  const input2 = checkedAkAgentNativeSaveInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && input2.nativeFactsHash === akAgentNativeFactsHash, "AkAgentSavePublicationMismatch", "publication/release");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const r of input2.resources)
    requireValue(scopeAllows(r.relativePath, scopes), "ResourceScopeDenied", r.relativePath);
  const rebuilt = prepareAkAgentSave(input2.definition.construction, input2.resources);
  requireValue(same7(rebuilt, input2.definition), "AkAgentSaveCandidateMismatch", "candidate");
  return json6(rebuilt.request);
}
function akAgentSaveResponse(input2, requestHash, rawResponse) {
  akAgentSaveExecutionArguments(input2);
  const result = { status: "Unknown", partialReceipts: [], error: { code: "AkAgentSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" } };
  try {
    const raw2 = rawResponse, b = object(parseMcpBody(raw2), "response");
    if (typeof b.Status === "number" || typeof b.Status === "string")
      result.actualStatus = b.Status;
    exact(b, ["Status", "Data"], ["Message", "TotalCount"], "response");
    if (raw2.isError !== true && b.Status === 0 && b.Data === true) {
      result.status = "Succeeded";
      delete result.error;
      const t = input2.target;
      result.receipt = {
        kind: "AkAgentSaveAcknowledgement",
        source: "CompletedAkAgentSaveAndPreservedRequest",
        agentKind: t.kind,
        applicationId: int64(t.applicationId),
        listSetId: int64(t.listSetId),
        appId: t.appId,
        workspaceId: t.workspaceId,
        agentId: int64(t.agentId),
        componentIds: input2.definition.request.detail.Components.map((c) => int64(c.ID)),
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: akAgentSaveContractHash
      };
    }
  } catch {
  }
  return deepFreeze({ result, akAgentSaveResponse: {
    kind: "AkAgentSaveResponse",
    agentKind: input2.objectKind,
    rawResponse: structuredClone(rawResponse),
    responseHash: contentHash(rawResponse)
  } });
}
function validateAkAgentSaveResult(input2, requestHash, result) {
  akAgentSaveExecutionArguments(input2);
  const r = result.receipt, t = input2.target;
  requireValue(result.partialReceipts.length === 0 && (!r || r.kind === "AkAgentSaveAcknowledgement"), "AkAgentSaveReceiptMismatch", "receipt");
  if (r?.kind === "AkAgentSaveAcknowledgement")
    requireValue(r.source === "CompletedAkAgentSaveAndPreservedRequest" && r.agentKind === input2.objectKind && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.agentId === t.agentId && same7(r.componentIds, input2.definition.request.detail.Components.map((c) => c.ID)) && r.requestHash === requestHash && r.saveContractHash === akAgentSaveContractHash, "AkAgentSaveReceiptMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && r?.kind === "AkAgentSaveAcknowledgement", "AkAgentSaveReceiptRequired", "result");
}
function validateAkAgentSaveResponse(input2, requestHash, result, response3) {
  requireValue(response3, "AkAgentSaveResponseRequired", "response");
  exact(response3, ["kind", "agentKind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = akAgentSaveResponse(input2, requestHash, response3.rawResponse);
  requireValue(same7(rebuilt.result, result) && same7(rebuilt.akAgentSaveResponse, response3), "AkAgentSaveResponseMismatch", "response");
  validateAkAgentSaveResult(input2, requestHash, result);
}
function preserved(actual, expected, path = "") {
  if (same7(actual, expected))
    return;
  requireValue(actual !== null && expected !== null && typeof actual === "object" && typeof expected === "object" && Array.isArray(actual) === Array.isArray(expected), "AkAgentSavedBaselineChanged", path);
  if (Array.isArray(expected))
    requireValue(actual.length === expected.length, "AkAgentSavedBaselineChanged", path);
  for (const [key2, v] of Object.entries(expected)) {
    requireValue(Object.hasOwn(actual, key2), "AkAgentSavedBaselineChanged", path + "/" + key2);
    preserved(actual[key2], v, path + "/" + key2);
  }
}
function validateAkAgentSaveParent(input2, own, baseline) {
  if (input2.operation === "Create")
    return;
  const p = input2.definition.construction;
  requireValue(p.kind === "AkAgentSaveUpdate", "AkAgentSaveOwnCreateRequired", "construction");
  const check2 = (saved, ref, operation4) => {
    exact(ref, ["stepKey", "attempt", "requestHash"], [], "savedStep");
    requireValue(saved && saved.definition.operation === operation4 && saved.definition.objectKind === input2.objectKind && saved.definition.stepKey === ref.stepKey && saved.attempt === ref.attempt && saved.requestHash === ref.requestHash && same7(saved.definition.target, input2.target) && same7(saved.confirmedIds, [input2.target.agentId, ...input2.definition.request.detail.Components.map((c) => c.ID)]), "AkAgentSaveOwnParentMismatch", "parent");
  };
  check2(own, p.confirmedCreate, "Create");
  if (p.baselineParent)
    check2(baseline, p.baselineParent, "Update");
  const prior = (p.baselineParent ? baseline : own).sourceSchema;
  requireValue(prior.kind === "NativeAkAgentSaveCandidate" && prior.saveContractHash === akAgentSaveContractHash, "AkAgentSaveOwnParentMismatch", "prior");
  const expected = akAgentDefinitionFromCarrier(prior.request.detail, input2.objectKind, native_agent_copilot_generated_default.nativeSchemas[input2.objectKind]);
  preserved(p.update.baseline.definition, expected);
}

// dist/contracts/native-dashboard.generated.js
var pins2 = {
  "task": "T24",
  "endpoint": "disabled:test-endpoint",
  "applicationId": "2115949048789471233",
  "sourceListId": "2115956900214738944",
  "sourceFieldIds": [
    "2118594465856741376",
    "2118594465856741377"
  ],
  "sourceSchemaHash": "b7d78f260a4fccbe23c3e192ee4a33038337ba49f45ff25104cdc23768520c79",
  "metadataEvidence": {
    "path": ".ai-builder/test-runs/shared-builder/t23/20261107-data-report/reads.safe.json",
    "contentHash": "2adc92d0933fb4aa66e1c37a4e43c4a17123363fef506be1af7c93e2b38411fc"
  },
  "release": {
    "formatVersion": "1.0",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0",
    "resourceVersion": "historical-a1bdd2e886cf3b2fd64ec7e3920e966fd1d92b5468ce6f0358ef77ba70f8c2bc",
    "sourceRevision": "ee7fa56e6fd6268abc13cd59dee96c00c80a63a2",
    "packageSha256": "b98dca340072457d9f3b63c98a0cad802ce389e3f84d59594457dab2362733ff",
    "manifestSha256": "90e8818c702bbdb4eb9db7c29afee6e9965caac11e0c45721f499bb0b5c596f8"
  },
  "resourceHashes": {
    "schemas/dashboard/form/schema.json": "f0dbc32826d1870b9d59f992b89b458b26d25fcf98d316847f3de97ed3f4345e",
    "schemas/data-filter/schema.json": "9129392d238b0e87fe47b2cafdb409e927b694ec4584d07584dfca7538517d50",
    "schemas/control/collection/schema.json": "857f57a2fc238e25ff7ad36e536fc544308978d9cb2c69d04805c57cbe82f79b",
    "schemas/control/dynamic-field/schema.json": "a826bd736063bcefadfae5bc98d2c6b449a14fd09ca008a8c79e9bdd15a4d331",
    "schemas/control/summary/schema.json": "4841e1db73d7abba11dceee6e11385abac72b318d9222cf363a9b7f819a6cf54",
    "schemas/control/dashboard-chart/schema.json": "6a47a4cc748ab90c834daf329abe905ca8ad6c93dd7a4aae7e1e302e494e0791",
    "schemas/control/container/schema.json": "e86e6de030308a5a449f6c91884a11a23974c0e07e8867bc3ee429d5846fb3d3",
    "schemas/control/heading/schema.json": "83c848efdc23f96aea7c0318f7297f35aa95642085556d21ffe14ff6b2dc51e5",
    "schemas/action/step/setvar/schema.json": "80acbfa3fae470fb972982b9e591d16ed8d7ad0a4e7156f7d8d669e311668394",
    "samples/dashboard/layout/section-template-1-column.json": "6129f5645d5d3657690483f508010c2dd6a291dbc263af98f1b193b08cd53589",
    "samples/control/collection/default.json": "2f7ced2edb0de6b03adc6db604de1f35ed149b1a1bbee3590013677fa8af98a5",
    "samples/control/summary/default.json": "19ae503587f224cb3291be53415d0d1edc46d2b93b79d71f85df06103b6dffd9",
    "samples/control/dashboard-chart/default.json": "e5755b36cb17bbfe638ce948d6b584cb9da111ebfda790721cbf4e4ff3dd6ec4",
    "schemas/control/shared/preconditions-4ae9c342.json": "d69bb1e4bb0559abf1e7cda1ef45f6fe33566de5c11d75480ccad1a8b6cbbbed"
  },
  "schema": {
    "Type": "object",
    "Properties": {
      "ListID": {
        "Type": "string",
        "Format": "Int64"
      },
      "LayoutID": {
        "Type": "string",
        "Format": "Int64",
        "Description": "ID generated using the Snowflake algorithm."
      },
      "Type": {
        "Type": "number",
        "Format": "Int32"
      },
      "Title": {
        "Type": "string",
        "Format": "String"
      },
      "LayoutView": {
        "Type": "string",
        "Format": "String"
      },
      "Ext1": {
        "Type": "string",
        "Format": "String"
      },
      "Ext2": {
        "Type": "string",
        "Format": "String"
      },
      "Ext3": {
        "Type": "string",
        "Format": "String"
      },
      "IsDefault": {
        "Type": "boolean"
      },
      "IsItemPerm": {
        "Type": "boolean"
      },
      "Perms": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "Perm": {
              "Type": "number",
              "Format": "Int32",
              "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
            },
            "PermType": {
              "Type": "number",
              "Format": "Int32",
              "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
            },
            "PermObjID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID of the permission subject identified by PermType."
            }
          }
        }
      },
      "LayoutInResources": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "ID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "RefId": {
              "Type": "string",
              "Format": "Int64"
            },
            "Resource": {
              "Type": "string",
              "Format": "String"
            }
          }
        }
      }
    }
  },
  "contract": {
    "Type": "Dashboard",
    "PayloadProperty": "detail",
    "PayloadType": "ListLayoutInfo",
    "Schema": {
      "Type": "object",
      "Properties": {
        "ListID": {
          "Type": "string",
          "Format": "Int64"
        },
        "LayoutID": {
          "Type": "string",
          "Format": "Int64",
          "Description": "ID generated using the Snowflake algorithm."
        },
        "Type": {
          "Type": "number",
          "Format": "Int32"
        },
        "Title": {
          "Type": "string",
          "Format": "String"
        },
        "LayoutView": {
          "Type": "string",
          "Format": "String"
        },
        "Ext1": {
          "Type": "string",
          "Format": "String"
        },
        "Ext2": {
          "Type": "string",
          "Format": "String"
        },
        "Ext3": {
          "Type": "string",
          "Format": "String"
        },
        "IsDefault": {
          "Type": "boolean"
        },
        "IsItemPerm": {
          "Type": "boolean"
        },
        "Perms": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "Perm": {
                "Type": "number",
                "Format": "Int32",
                "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
              },
              "PermType": {
                "Type": "number",
                "Format": "Int32",
                "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
              },
              "PermObjID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID of the permission subject identified by PermType."
              }
            }
          }
        },
        "LayoutInResources": {
          "Type": "array",
          "Items": {
            "Type": "object",
            "Properties": {
              "ID": {
                "Type": "string",
                "Format": "Int64",
                "Description": "ID generated using the Snowflake algorithm."
              },
              "RefId": {
                "Type": "string",
                "Format": "Int64"
              },
              "Resource": {
                "Type": "string",
                "Format": "String"
              }
            }
          }
        }
      }
    }
  },
  "tools": {
    "mcp__yeeflow_mcp__appbuilder_component_contract": {
      "declaration": 'Returns the static JSON payload contract required by appbuilder_component_save for a component type. It does not depend on application data, so it is available when the application has no components.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```',
      "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15"
    },
    "mcp__yeeflow_mcp__appbuilder_component_get": {
      "declaration": 'Gets the complete definition of one App Builder component. The response data is a JSON object.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6"
    },
    "mcp__yeeflow_mcp__appbuilder_component_list": {
      "declaration": 'Lists components in an application for one component type.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d"
    },
    "mcp__yeeflow_mcp__appbuilder_component_save": {
      "declaration": 'Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
    },
    "mcp__yeeflow_mcp__appbuilder_component_types": {
      "declaration": "Lists the supported App Builder component types. Call this before managing an unfamiliar component.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```",
      "declarationHash": "5958ad0e1f4c156d071d35bbf79d34f46ad63ed6e44a5f7c69e39c5b16216e8c"
    }
  },
  "saveSemantics": {
    "payload": "ListLayoutInfo",
    "granularity": "complete Dashboard page",
    "deleteMissing": false,
    "identity": "unconfirmed Boolean response",
    "draft": "unconfirmed",
    "version": "not declared",
    "publish": "no Dashboard selector",
    "automaticReadback": false
  },
  "evidenceHashes": {
    "contracts.json": "a39e99e82b9639764b3d6d3a6ea6ee3e5a00a28601363ff3cd896202780f6a67",
    "reads.json": "7f3a42814ebf66df3af643db2c67f18fd043bd7331c6ed2b1176d574731a7ec0",
    "selected-source.json": "def6aa6c1f133c5b2906b9e50f16747259576d1fcc9a5765dfefa0140d500063",
    "source.json": "40ff623bc7a5d7fbdadef9c0466dc7fd7a297e23da70d5d7ce87b627f349a7d5",
    "policy.json": "3047a591d1aeed957d69fa1f2a295f3f6fc5b4127ef90c23867afc5370635765"
  }
};
var native_dashboard_generated_default = pins2;

// dist/contracts/dashboard-native-schema.generated.js
var contract = {
  "Schema": {
    "Type": "object",
    "Properties": {
      "ListID": {
        "Type": "string",
        "Format": "Int64"
      },
      "LayoutID": {
        "Type": "string",
        "Format": "Int64",
        "Description": "ID generated using the Snowflake algorithm."
      },
      "Type": {
        "Type": "number",
        "Format": "Int32"
      },
      "Title": {
        "Type": "string",
        "Format": "String"
      },
      "LayoutView": {
        "Type": "string",
        "Format": "String"
      },
      "Ext1": {
        "Type": "string",
        "Format": "String"
      },
      "Ext2": {
        "Type": "string",
        "Format": "String"
      },
      "Ext3": {
        "Type": "string",
        "Format": "String"
      },
      "IsDefault": {
        "Type": "boolean"
      },
      "IsItemPerm": {
        "Type": "boolean"
      },
      "Perms": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "Perm": {
              "Type": "number",
              "Format": "Int32",
              "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
            },
            "PermType": {
              "Type": "number",
              "Format": "Int32",
              "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
            },
            "PermObjID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID of the permission subject identified by PermType."
            }
          }
        }
      },
      "LayoutInResources": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "ID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "RefId": {
              "Type": "string",
              "Format": "Int64"
            },
            "Resource": {
              "Type": "string",
              "Format": "String"
            }
          }
        }
      }
    }
  }
};
var dashboard_native_schema_generated_default = contract;

// dist/runtime/dashboard-save.js
deepFreeze(native_dashboard_generated_default);
deepFreeze(dashboard_native_schema_generated_default);
var asJson2 = (value) => {
  assertJson(value);
  return value;
};
var same8 = (a, b) => canonicalJson(asJson2(a)) === canonicalJson(asJson2(b));
var dashboardNativeFactsHash = contentHash(native_dashboard_generated_default.contract);
var DASHBOARD_SAVE_BINDING = "codex-native-dashboard-t24-save-v1";
function isNativeDashboardSaveInput(v) {
  return v?.objectKind === "Dashboard" && "definition" in v && v.definition?.kind === "NativeDashboardSaveCandidate";
}
function prepareDashboardSave(p, resources) {
  const domain = prepareDashboardNativeDomain(p, resources), t = domain.base.target;
  requireValue(t.applicationId === t.listSetId, "DashboardSaveSourceMismatch", "source");
  int64(t.pageId);
  requireValue(t.pageId.length >= 16 && t.pageId !== t.applicationId && t.pageId !== domain.base.source?.listId, "DashboardSaveIdentityInvalid", "pageId");
  let detail;
  if (p.kind === "DashboardSaveCreate") {
    const alloc = p.allocation, listed = p.components, c = p.contract;
    let ids;
    try {
      ids = decodeBusinessIdAllocation(alloc, 1);
    } catch {
      requireValue(false, "DashboardSaveAllocationMismatch", "allocation");
    }
    requireValue(ids[0] === t.pageId, "DashboardSaveAllocationMismatch", "allocation");
    const b = object(parseMcpBody(listed), "components");
    requireValue(listed.isError !== true && b.Status === 0 && Array.isArray(b.Data) && !b.Data.some((e) => object(e, "entry").ID === t.pageId || String(object(e, "entry").Name).trim().toLowerCase() === p.intent.create.title.trim().toLowerCase()), "DashboardSaveAlreadyExists", "components");
    const shape = object(parseMcpBody(c), "contract");
    requireValue(c.isError !== true && shape.Type === "Dashboard" && shape.PayloadProperty === "detail" && shape.PayloadType === "ListLayoutInfo", "DashboardSaveContractMismatch", "contract");
    detail = structuredClone(encodeDashboardCandidate(domain.base, dashboard_native_schema_generated_default.Schema));
    detail.LayoutInResources.find((item) => item.ID === t.pageId).Resource = JSON.stringify(domain.page);
  } else {
    const raw2 = p.baselineRead, b = object(parseMcpBody(raw2), "baselineRead");
    requireValue(raw2.isError !== true && b.Status === 0, "DashboardSaveBaselineReadInvalid", "read");
    detail = structuredClone(decodeDashboardCarrier(b.Data, dashboard_native_schema_generated_default.Schema));
    requireValue(detail.ListID === t.listSetId && detail.LayoutID === t.pageId, "DashboardSaveBaselineOwnerMismatch", "baseline");
    requireDashboardCarrierSourceExtension(detail);
    text(p.title, "title");
    requireValue(p.edits !== void 0 || p.title !== detail.Title, "DashboardSaveUpdateUnchanged", "title");
    if (p.edits !== void 0) {
      const primary = detail.LayoutInResources.find((item) => item.ID === t.pageId);
      const before = domain.base.definition;
      requireValue(primary && detail.Title === before.Title && same8(JSON.parse(primary.Resource), before.LayoutView), "DashboardSaveEditBaselineMismatch", "baseline");
      primary.Resource = JSON.stringify(domain.page);
    }
    detail.Title = p.title;
    if (p.intent.filterPositive || p.intent.nativeActionStep || p.intent.stateExpression) {
      const primary = detail.LayoutInResources.find((e) => e.ID === t.pageId);
      requireValue(primary, "DashboardSavePrimaryMissing", "baseline");
      const page = JSON.parse(primary.Resource), coll = controlTreeEntries(page).find((e) => e.control.type === "collection")?.control;
      requireValue(coll, "DashboardSaveCollectionMissing", "baseline");
      if (p.intent.filterPositive) {
        const wanted = controlTreeEntries(domain.page).find((e) => e.control.type === "collection").control;
        object(object(coll.attrs, "attrs").data, "data").filter = structuredClone(object(object(wanted.attrs, "attrs").data, "data").filter);
      }
      if (p.intent.nativeActionStep)
        page.actions = structuredClone(domain.page.actions);
      if (p.intent.stateExpression) {
        const wanted = controlTreeEntries(domain.page).find((e) => e.control.nv_label === "section_title_text").control;
        const current = controlTreeEntries(page).find((e) => e.control.id === wanted.id).control;
        object(object(object(current.attrs, "attrs").headc, "headc").title, "title").variable = structuredClone(object(object(object(wanted.attrs, "attrs").headc, "headc").title, "title").variable);
      }
      primary.Resource = JSON.stringify(page);
    }
    detail.LayoutView = null;
  }
  validateDashboardWriteCarrier(detail, dashboard_native_schema_generated_default.Schema);
  detail = encodeDashboardCarrier(detail, dashboard_native_schema_generated_default.Schema);
  const request = { applicationId: t.applicationId, componentType: "Dashboard", deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeDashboardSaveCandidate",
    operation: p.kind === "DashboardSaveCreate" ? "Create" : "Update",
    target: structuredClone(t),
    construction: structuredClone(p),
    domain,
    request,
    requestHash: contentHash(asJson2(request)),
    saveContractHash: dashboardSaveContractHash,
    nativeSubmit: p.kind === "DashboardSaveCreate" || p.edits === void 0
  });
}
function dashboardSaveExecutionArguments(value) {
  const input2 = checkedDashboardNativeSaveInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && input2.nativeFactsHash === dashboardNativeFactsHash, "DashboardSavePublicationMismatch", "publication");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const r of input2.resources)
    requireValue(scopeAllows(r.relativePath, scopes), "ResourceScopeDenied", r.relativePath);
  const rebuilt = prepareDashboardSave(input2.definition.construction, input2.resources);
  requireValue(same8(rebuilt, input2.definition), "DashboardSaveCandidateMismatch", "candidate");
  return asJson2(rebuilt.request);
}
function dashboardSaveResponse(input2, requestHash, rawResponse) {
  dashboardSaveExecutionArguments(input2);
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: {
      code: "DashboardSaveSaveNotConfirmed",
      paths: [],
      source: "Transport",
      disposition: "manual"
    }
  };
  try {
    const raw2 = rawResponse, b = object(parseMcpBody(raw2), "response");
    if (typeof b.Status === "number" || typeof b.Status === "string")
      result.actualStatus = b.Status;
    exact(b, ["Status", "Data"], ["Message", "TotalCount"], "response");
    if (input2.definition.nativeSubmit && raw2.isError !== true && b.Status === 0 && b.Data === true) {
      const t = input2.target;
      result.status = "Succeeded";
      delete result.error;
      result.receipt = {
        kind: "DashboardSaveAcknowledgement",
        source: "CompletedDashboardSaveAndPreservedRequest",
        applicationId: int64(t.applicationId),
        listSetId: int64(t.listSetId),
        appId: t.appId,
        workspaceId: t.workspaceId,
        pageId: int64(t.pageId),
        layoutType: 103,
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: dashboardSaveContractHash
      };
    }
  } catch {
  }
  return deepFreeze({
    result,
    dashboardSaveResponse: {
      kind: "DashboardSaveResponse",
      rawResponse: structuredClone(rawResponse),
      responseHash: contentHash(rawResponse)
    }
  });
}
function validateDashboardSaveResult(input2, requestHash, result) {
  dashboardSaveExecutionArguments(input2);
  const r = result.receipt, t = input2.target;
  requireValue(result.partialReceipts.length === 0 && (!r || r.kind === "DashboardSaveAcknowledgement"), "DashboardSaveReceiptMismatch", "receipt");
  if (r?.kind === "DashboardSaveAcknowledgement")
    requireValue(r.source === "CompletedDashboardSaveAndPreservedRequest" && r.layoutType === 103 && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.pageId === t.pageId && r.requestHash === requestHash && r.saveContractHash === dashboardSaveContractHash, "DashboardSaveReceiptMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && r?.kind === "DashboardSaveAcknowledgement", "DashboardSaveReceiptRequired", "result");
}
function validateDashboardSaveResponse(input2, requestHash, result, response3) {
  requireValue(response3, "DashboardSaveResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = dashboardSaveResponse(input2, requestHash, response3.rawResponse);
  requireValue(same8(result, rebuilt.result) && same8(response3, rebuilt.dashboardSaveResponse), "DashboardSaveResponseMismatch", "response");
  validateDashboardSaveResult(input2, requestHash, result);
}
function validateDashboardSaveParent(input2, own, baseline) {
  if (input2.operation === "Create")
    return;
  const p = input2.definition.construction;
  requireValue(p.kind === "DashboardSaveUpdate", "DashboardSaveOwnCreateRequired", "construction");
  exact(p.confirmedCreate, ["stepKey", "attempt", "requestHash"], [], "confirmedCreate");
  const c = p.confirmedCreate;
  requireValue(own && own.definition.operation === "Create" && own.definition.objectKind === "Dashboard" && own.definition.stepKey === c.stepKey && own.attempt === c.attempt && own.requestHash === c.requestHash && same8(own.definition.target, input2.target) && same8(own.confirmedIds, [input2.target.pageId]), "DashboardSaveOwnCreateRequired", "parent");
  if (p.baselineParent) {
    const b2 = p.baselineParent;
    exact(b2, ["stepKey", "attempt", "requestHash"], [], "baselineParent");
    requireValue(baseline && baseline.definition.operation === "Update" && baseline.definition.objectKind === "Dashboard" && baseline.definition.stepKey === b2.stepKey && baseline.attempt === b2.attempt && baseline.requestHash === b2.requestHash && same8(baseline.definition.target, input2.target) && same8(baseline.confirmedIds, [input2.target.pageId]), "DashboardSaveOwnBaselineMismatch", "saved baseline");
  }
  const prior = (p.baselineParent ? baseline : own).sourceSchema;
  requireValue(prior.kind === "NativeDashboardSaveCandidate" && prior.saveContractHash === dashboardSaveContractHash, "DashboardSaveOwnBaselineMismatch", "prior");
  const b = object(parseMcpBody(p.baselineRead), "baseline"), carrier2 = decodeDashboardCarrier(b.Data, dashboard_native_schema_generated_default.Schema);
  const projected = structuredClone(carrier2), expected = structuredClone(prior.request.detail);
  projected.Type = 103;
  expected.Type = 103;
  projected.LayoutView ??= null;
  for (const k of ["Ext1", "Ext3", "Perms"])
    if (projected[k] === null && expected[k] === void 0)
      delete projected[k];
  requireValue(same8(projected, expected), "DashboardSaveOwnBaselineMismatch", "complete baseline");
}
function validateDashboardSaveDispatch(input2) {
  dashboardSaveExecutionArguments(input2);
  requireValue(input2.definition.nativeSubmit, "DashboardStructuralSaveReceiptUnsupported", "native receipt");
  const intent = input2.definition.construction.intent;
  if (intent.create.source !== null && intent.create.page === void 0)
    requireValue(intent.nativeActionStep === true && intent.stateExpression === "SingleVariable", "DashboardSaveRuntimeShapeUnproven", "intent");
}

// dist/runtime/data-report-codec.js
var same9 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function scheduleProjection(model) {
  const projected = inactiveReportSchedule();
  for (const key2 of ["Schedules", "ScheduleTimes"])
    if (model[key2] !== void 0)
      projected[key2] = JSON.parse(model[key2]);
  return projected;
}
function projectDataReportBaselineDefinition(carrier2) {
  const { Model: m, List: l } = carrier2;
  const parse = (value, path) => JSON.parse(text(value, path));
  return {
    datareport: {
      ID: m.ID,
      Name: m.Name,
      Description: m.Description,
      Status: m.Status,
      Resource: m.ResourceDraft,
      Attr: parse(m.Attr, "Model/Attr"),
      ...scheduleProjection(m)
    },
    listInfo: {
      ListID: l.ListID,
      Title: l.Title,
      Description: l.Description,
      Status: l.Status,
      Flags: l.Flags,
      Type: l.Type,
      IsVerRecord: l.IsVerRecord,
      HasComment: l.HasComment,
      IsItemPerm: l.IsItemPerm,
      LayoutView: parse(l.LayoutView, "List/LayoutView")
    },
    fields: carrier2.Fields.map((f) => ({
      Type: f.Type,
      DisplayName: f.DisplayName,
      FieldID: f.FieldID,
      FieldName: f.FieldName,
      FieldType: f.FieldType,
      FieldIndex: f.FieldIndex,
      InternalName: f.InternalName,
      IsFilter: f.IsFilter ?? false,
      IsSystem: f.IsSystem,
      IsUnique: f.IsUnique,
      Status: f.Status,
      Rules: parse(f.Rules, "Fields/Rules")
    })),
    views: carrier2.Layouts.map((v) => ({
      LayoutID: v.LayoutID,
      Type: v.Type,
      Title: v.Title,
      LayoutView: parse(v.LayoutView, "Layouts/LayoutView"),
      Ext1: parse(v.Ext1, "Layouts/Ext1"),
      IsDefault: v.IsDefault,
      IsItemPerm: v.IsItemPerm
    }))
  };
}
function bindDataReportNativeBaseline(prior, baseline, schema, checkLayoutExtensions = false, optionalSchedule = false) {
  const d = decodeDataReportCarrier(baseline, schema);
  const model = { ...d.Model, Resource: d.Model.ResourceDraft };
  for (const key2 of ["Attr", "Schedules", "ScheduleTimes"])
    if (d.Model[key2] !== void 0)
      model[key2] = JSON.parse(text(d.Model[key2], "Model/" + key2));
  if (optionalSchedule)
    Object.assign(model, scheduleProjection(d.Model));
  for (const [key2, value] of Object.entries(prior.datareport))
    requireValue(Object.hasOwn(model, key2) && same9(model[key2], value), "DataReportNativeBaselineMismatch", "Model/" + key2);
  for (const [key2, value] of Object.entries(prior.listInfo)) {
    const nativeValue = key2 === "LayoutView" && typeof d.List[key2] === "string" ? JSON.parse(d.List[key2]) : d.List[key2];
    requireValue(nativeValue !== void 0 && same9(nativeValue, value), "DataReportNativeBaselineMismatch", "List/" + key2);
  }
  requireValue(d.Fields.length === prior.fields.length, "DataReportNativeChildMismatch", "Fields");
  for (const original of prior.fields) {
    const matches = d.Fields.filter((f) => f.FieldID === original.FieldID);
    requireValue(matches.length === 1, "DataReportNativeChildMismatch", "Fields/FieldID");
    const field = matches[0];
    for (const key2 of ["FieldName", "FieldType", "FieldIndex", "InternalName", "Type", "DisplayName", "Status", "IsSystem", "IsUnique"])
      requireValue(field[key2] === original[key2], "DataReportNativeBaselineMismatch", "Fields/" + original.FieldID + "/" + key2);
    requireValue(same9(JSON.parse(text(field.Rules, "Fields/Rules")), original.Rules), "DataReportNativeBaselineMismatch", "Fields/Rules");
  }
  for (const original of prior.views) {
    const matches = d.Layouts.filter((v) => v.LayoutID === original.LayoutID);
    requireValue(matches.length === 1, "DataReportNativeChildMismatch", "Layouts/ID");
    const layout = matches[0];
    for (const key2 of ["Type", "Title", "IsDefault", "IsItemPerm"])
      requireValue(layout[key2] === original[key2], "DataReportNativeBaselineMismatch", "Layouts/" + original.LayoutID + "/" + key2);
    requireValue(same9(JSON.parse(text(layout.LayoutView, "Layouts/LayoutView")), original.LayoutView), "DataReportNativeBaselineMismatch", "Layouts/LayoutView");
    if (checkLayoutExtensions) {
      for (const key2 of ["Ext1", "Ext2", "Ext3"])
        if (original[key2] !== void 0)
          requireValue(same9(JSON.parse(text(layout[key2], key2)), original[key2]), "DataReportNativeBaselineMismatch", "Layouts/" + key2);
    }
  }
  return d;
}
function projectDataReportParent(domain) {
  const { datareport: model, listInfo: list, fields, views } = domain.definition;
  return {
    Model: {
      ID: model.ID,
      Name: model.Name,
      Description: model.Description,
      Status: model.Status,
      ResourceDraft: model.Resource,
      Attr: canonicalJson(model.Attr),
      Schedules: canonicalJson(model.Schedules),
      ScheduleTimes: canonicalJson(model.ScheduleTimes),
      Settings: "{}",
      Ver: 1
    },
    List: { ...list, LayoutView: canonicalJson(list.LayoutView) },
    Fields: fields.map((f) => ({
      ListID: list.ListID,
      FieldID: f.FieldID,
      FieldName: f.FieldName,
      FieldType: f.FieldType,
      FieldIndex: f.FieldIndex,
      InternalName: f.InternalName,
      DisplayName: f.DisplayName,
      Type: f.Type,
      Status: f.Status,
      IsSystem: f.IsSystem,
      IsUnique: f.IsUnique,
      Rules: canonicalJson(f.Rules)
    })),
    Layouts: views.map((v) => ({
      ListID: list.ListID,
      LayoutID: v.LayoutID,
      Type: v.Type,
      Title: v.Title,
      IsDefault: v.IsDefault,
      IsItemPerm: v.IsItemPerm,
      LayoutView: canonicalJson(v.LayoutView),
      Ext1: canonicalJson(v.Ext1)
    }))
  };
}
function projectDataReportGraphUpdate(definition, prior, baseline, schema, scheduleEdited = false) {
  const detail = bindDataReportNativeBaseline(prior, baseline, schema, true, true);
  requireValue(detail.Layouts.length === prior.views.length, "DataReportNativeChildMismatch", "Layouts");
  const next = projectDataReportParent({ definition });
  for (const key2 of ["Name", "Description"])
    detail.Model[key2] = next.Model[key2];
  detail.List.Title = next.List.Title;
  detail.List.Description = definition.listInfo.Description;
  detail.List.IsItemPerm = definition.listInfo.IsItemPerm;
  if (!same9(JSON.parse(prior.datareport.Resource), JSON.parse(definition.datareport.Resource)))
    detail.Model.ResourceDraft = next.Model.ResourceDraft;
  for (const key2 of ["Schedules", "ScheduleTimes"]) {
    if (scheduleEdited && (baseline.Model[key2] === void 0 || !same9(prior.datareport[key2], definition.datareport[key2])))
      detail.Model[key2] = next.Model[key2];
  }
  for (const view of next.Layouts) {
    const retained3 = detail.Layouts.find((layout) => layout.LayoutID === view.LayoutID);
    if (!retained3)
      detail.Layouts.push(view);
    else {
      retained3.Title = view.Title;
      if (!same9(JSON.parse(text(retained3.LayoutView, "LayoutView")), JSON.parse(text(view.LayoutView, "LayoutView"))))
        retained3.LayoutView = view.LayoutView;
    }
  }
  const remaining = new Map(next.Fields.map((field) => [field.FieldID, field]));
  for (const field of detail.Fields) {
    const replacement = remaining.get(field.FieldID);
    requireValue(replacement, "DataReportGraphBackingFieldChangeUnsupported", field.FieldID);
    field.DisplayName = replacement.DisplayName;
    if (!same9(JSON.parse(field.Rules), JSON.parse(replacement.Rules)))
      field.Rules = replacement.Rules;
    remaining.delete(field.FieldID);
  }
  detail.Fields.push(...remaining.values());
  return detail;
}
function dataReportDraftBaselineDefinition(priorCandidate, baseline, schema) {
  const prior = priorCandidate.definition;
  const normalized = inspectDataReportDraftBaseline(baseline, schema), original = object(prior.listInfo.LayoutView, "prior/List/LayoutView"), current = object(JSON.parse(text(normalized.List.LayoutView, "List/LayoutView")), "List/LayoutView");
  for (const [key2, value] of Object.entries(original))
    requireValue(Object.hasOwn(current, key2) && same9(value, current[key2]), "DataReportNativeBaselineMismatch", "List/LayoutView/" + key2);
  for (const [key2, value] of Object.entries(current))
    if (!Object.hasOwn(original, key2))
      requireValue(key2 === "IsPublish" && value === true, "DataReportNativeBaselineExtensionUnconfirmed", "List/LayoutView/" + key2);
  const definition = structuredClone(prior);
  assertJson(current);
  definition.listInfo.LayoutView = current;
  for (const field of definition.fields) {
    const native = normalized.Fields.find((f) => f.FieldID === field.FieldID);
    requireValue(native, "DataReportNativeChildMismatch", "Fields");
    const rules = JSON.parse(text(native.Rules, "Fields/Rules"));
    if (!same9(rules, field.Rules)) {
      const row = priorCandidate.matrix.find((m) => m.targetFieldId === field.FieldID), source3 = priorCandidate.source.fields.find((f) => f.FieldID === row?.sourceFieldId);
      requireValue(field.FieldType === "Decimal" && same9(field.Rules, {}) && source3?.FieldType === "Decimal" && same9(rules, JSON.parse(source3.Rules)) && same9(rules, { displayThousandths: "0", "rounded-to": "0" }), "DataReportNativeBaselineExtensionUnconfirmed", "Fields/Rules");
      field.Rules = rules;
    }
  }
  bindDataReportNativeBaseline(definition, normalized, schema, true);
  return definition;
}

// dist/contracts/native-data-report.generated.js
var pins3 = {
  "applicationId": "2115949048789471233",
  "sourceListId": "2115956900214738944",
  "sourceFieldIds": [
    "2118594465856741376",
    "2118594465856741377"
  ],
  "endpoint": "disabled:test-endpoint",
  "release": {
    "formatVersion": "1.0",
    "resourceVersion": "historical-905a892d1a71634a87a69e68bb715c5aca8d165346134973932dcc6597e55f93",
    "packageSha256": "59c290593dc7aec795b57fe7815aaacacf931c470f4b9bcfd5e4b0fc48e496ea",
    "manifestSha256": "ab979e1afd6160dc1148098bab61e411daefde3854497ab7f20be60a718d61ea",
    "sourceRevision": "fe19c4071f1b1bd3623106b7cc61370fb746c2f3",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0"
  },
  "resourceHashes": {
    "schemas/datareport/schema.json": "b25f5dffcfed5b1cedad516cd6c44516d2b1c245008fe4a03620389db85c1e6f",
    "schemas/datareport/resource.schema.json": "60cf5979bbe1e70f75d931bb7ca54653148aa95855f5cfae9e46e2f7b0ad8bab",
    "schemas/datareport/components/datasource.schema.json": "eca56982997a95080bded522ce24c7326538318d04b2822d10c0042a25d8aa6a",
    "schemas/datareport/components/field-settings.schema.json": "18d68efffd3eef61b79a2ee9e959118c7585adb4714f98a9341e241dff56fe4f",
    "schemas/datareport/components/data-output.schema.json": "88eceff9ecd79add94d0804aab25fc93bb25ceadb2959c043d763ff1dbc257c2",
    "schemas/datareport/components/sequence-flow.schema.json": "da2ba52bab4d523da8ff6f66780ffd5f78b7bead476502a8d6f407a424550a12",
    "schemas/data-filter/schema.json": "9129392d238b0e87fe47b2cafdb409e927b694ec4584d07584dfca7538517d50",
    "samples/datareport/components/field-settings/select-and-calculate.json": "20a95922130cd8da30cd4f8abe29dee92c9468f4cbbb632a1bbd25f23471507e"
  },
  "tools": {
    "appbuilder_component_contract": {
      "name": "mcp__yeeflow_mcp__appbuilder_component_contract",
      "declaration": 'Returns the static JSON payload contract required by appbuilder_component_save for a component type. It does not depend on application data, so it is available when the application has no components.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };\n```',
      "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15"
    },
    "appbuilder_component_list": {
      "name": "mcp__yeeflow_mcp__appbuilder_component_list",
      "declaration": 'Lists components in an application for one component type.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d"
    },
    "appbuilder_list_metadata_get": {
      "name": "mcp__yeeflow_mcp__appbuilder_list_metadata_get",
      "declaration": 'Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user\'s effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe"
    },
    "appbuilder_component_get": {
      "name": "mcp__yeeflow_mcp__appbuilder_component_get",
      "declaration": 'Gets the complete definition of one App Builder component. The response data is a JSON object.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "cfa5fb3a3c5e6239ca8188d6f7b050082e9a4ff7d6c02c8e84dc9f99fd2e61e6"
    },
    "appbuilder_component_save": {
      "name": "mcp__yeeflow_mcp__appbuilder_component_save",
      "declaration": 'Creates or saves an App Builder component. detail must be a JSON object. For creation, first call appbuilder_component_contract to obtain the type contract; it is available even when no component exists. For updates, first call appbuilder_component_get and preserve fields not being changed. When deleteMissing is true, existing data missing from the submitted component is deleted; the default is false.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "59c84c2f73195266bc71b9a458ec762050b3d7a85571ebd980c217fe04f3dc1a"
    }
  },
  "nativeContractHash": "18be143cf252de2dc70190fb67881349f4ebb835755c5c28fd0d02d36e0853b8",
  "saveSemantics": {
    "safeUnpublishedParent": false,
    "formalIdentityReceipt": false,
    "refreshObserved": false,
    "domainToNativeMapping": false,
    "layoutContent": false
  }
};
var native_data_report_generated_default = pins3;

// dist/contracts/data-report-native-schema.generated.js
var contract2 = {
  "Type": "DataReport",
  "PayloadProperty": "detail",
  "PayloadType": "DataReportPackageInfo",
  "Schema": {
    "Type": "object",
    "Properties": {
      "Model": {
        "Type": "object",
        "Properties": {
          "ID": {
            "Type": "string",
            "Format": "Int64",
            "Description": "ID generated using the Snowflake algorithm."
          },
          "Name": {
            "Type": "string",
            "Format": "String"
          },
          "Description": {
            "Type": "string",
            "Format": "String"
          },
          "Status": {
            "Type": "number",
            "Format": "Int32"
          },
          "Attr": {
            "Type": "string",
            "Format": "String"
          },
          "Ver": {
            "Type": "number",
            "Format": "Int32"
          },
          "Settings": {
            "Type": "string",
            "Format": "String"
          },
          "Schedules": {
            "Type": "string",
            "Format": "String"
          },
          "ScheduleTimes": {
            "Type": "string",
            "Format": "String"
          },
          "ResourceDraft": {
            "Type": "string",
            "Format": "String"
          }
        },
        "Description": "Data report definition and settings."
      },
      "List": {
        "Type": "object",
        "Properties": {
          "ListID": {
            "Type": "string",
            "Format": "Int64",
            "Description": "ID generated using the Snowflake algorithm."
          },
          "Title": {
            "Type": "string",
            "Format": "String"
          },
          "Description": {
            "Type": "string",
            "Format": "String"
          },
          "Status": {
            "Type": "number",
            "Format": "Int32"
          },
          "IsItemPerm": {
            "Type": "boolean"
          },
          "IsVerRecord": {
            "Type": "boolean"
          },
          "HasComment": {
            "Type": "boolean"
          },
          "IconUrl": {
            "Type": "string",
            "Format": "String"
          },
          "TableCode": {
            "Type": "string",
            "Format": "String"
          },
          "Ext1": {
            "Type": "string",
            "Format": "String"
          },
          "Ext2": {
            "Type": "string",
            "Format": "String"
          },
          "Ext3": {
            "Type": "string",
            "Format": "String"
          },
          "Type": {
            "Type": "number",
            "Format": "Int32"
          },
          "Flags": {
            "Type": "number",
            "Format": "Int32"
          },
          "LayoutView": {
            "Type": "string",
            "Format": "String"
          },
          "Perms": {
            "Type": "array",
            "Items": {
              "Type": "object",
              "Properties": {
                "Perm": {
                  "Type": "number",
                  "Format": "Int32",
                  "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
                },
                "PermType": {
                  "Type": "number",
                  "Format": "Int32",
                  "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
                },
                "PermObjID": {
                  "Type": "string",
                  "Format": "Int64",
                  "Description": "ID of the permission subject identified by PermType."
                }
              }
            }
          },
          "AdvancePerms": {
            "Type": "array",
            "Items": {
              "Type": "object",
              "Properties": {
                "Perm": {
                  "Type": "number",
                  "Format": "Int32",
                  "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage, 8 = Create, 16 = Edit, 32 = Delete, 64 = Export, 128 = Import."
                },
                "PermType": {
                  "Type": "number",
                  "Format": "Int32",
                  "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group, 999 = Custom field."
                },
                "PermObjID": {
                  "Type": "string",
                  "Format": "String",
                  "Description": "ID of the permission subject; use the custom field identifier when PermType is 999."
                }
              }
            }
          },
          "Items": {
            "Type": "object",
            "AdditionalProperties": {
              "Type": "object",
              "AdditionalProperties": {
                "Type": "string",
                "Format": "String"
              }
            },
            "Description": 'Initial list data in the format { "itemId": { "fieldName": "fieldValue" } }; complex field values may be JSON strings.'
          }
        },
        "Description": "List definition and settings."
      },
      "Fields": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "ListID": {
              "Type": "string",
              "Format": "Int64"
            },
            "FieldID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "FieldName": {
              "Type": "string",
              "Format": "String",
              "Description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1."
            },
            "FieldType": {
              "Type": "string",
              "Format": "String",
              "Description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime."
            },
            "FieldIndex": {
              "Type": "number",
              "Format": "Int32",
              "Description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1."
            },
            "DisplayName": {
              "Type": "string",
              "Format": "String",
              "Description": "Unique user-facing field name within the list."
            },
            "InternalName": {
              "Type": "string",
              "Format": "String",
              "Description": "Unique field identifier within the list, used by APIs, queries, and mappings."
            },
            "Type": {
              "Type": "string",
              "Format": "String",
              "Description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number."
            },
            "Status": {
              "Type": "number",
              "Format": "Int32"
            },
            "Category": {
              "Type": "number",
              "Format": "Int32"
            },
            "DefaultValue": {
              "Type": "string",
              "Format": "String"
            },
            "Rules": {
              "Type": "string",
              "Format": "String"
            },
            "IsSort": {
              "Type": "boolean"
            },
            "IsSystem": {
              "Type": "boolean"
            },
            "IsUnique": {
              "Type": "boolean"
            },
            "Ext1": {
              "Type": "string",
              "Format": "String"
            },
            "Ext2": {
              "Type": "string",
              "Format": "String"
            },
            "Ext3": {
              "Type": "string",
              "Format": "String"
            }
          }
        },
        "Description": "Field definitions belonging to the list."
      },
      "Layouts": {
        "Type": "array",
        "Items": {
          "Type": "object",
          "Properties": {
            "ListID": {
              "Type": "string",
              "Format": "Int64"
            },
            "LayoutID": {
              "Type": "string",
              "Format": "Int64",
              "Description": "ID generated using the Snowflake algorithm."
            },
            "Type": {
              "Type": "number",
              "Format": "Int32"
            },
            "Title": {
              "Type": "string",
              "Format": "String"
            },
            "LayoutView": {
              "Type": "string",
              "Format": "String"
            },
            "Ext1": {
              "Type": "string",
              "Format": "String"
            },
            "Ext2": {
              "Type": "string",
              "Format": "String"
            },
            "Ext3": {
              "Type": "string",
              "Format": "String"
            },
            "IsDefault": {
              "Type": "boolean"
            },
            "IsItemPerm": {
              "Type": "boolean"
            },
            "Perms": {
              "Type": "array",
              "Items": {
                "Type": "object",
                "Properties": {
                  "Perm": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage."
                  },
                  "PermType": {
                    "Type": "number",
                    "Format": "Int32",
                    "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group."
                  },
                  "PermObjID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID of the permission subject identified by PermType."
                  }
                }
              }
            },
            "LayoutInResources": {
              "Type": "array",
              "Items": {
                "Type": "object",
                "Properties": {
                  "ID": {
                    "Type": "string",
                    "Format": "Int64",
                    "Description": "ID generated using the Snowflake algorithm."
                  },
                  "RefId": {
                    "Type": "string",
                    "Format": "Int64"
                  },
                  "Resource": {
                    "Type": "string",
                    "Format": "String"
                  }
                }
              }
            }
          }
        },
        "Description": "Layout definitions belonging to the list."
      }
    },
    "Required": [
      "Fields"
    ]
  }
};
var data_report_native_schema_generated_default = contract2;

// dist/runtime/resource-release.js
import { gunzipSync } from "node:zlib";
import { createHash as createHash2 } from "node:crypto";
var resourceDigest = (bytes) => sha256(createHash2("sha256").update(bytes).digest("hex"));
var canonicalReleaseJson = (value) => canonicalJson(value) + "\n";
function parseReleaseBytes(packageText, manifestText, lockText) {
  const pkg = JSON.parse(packageText), manifest = JSON.parse(manifestText), lock = JSON.parse(lockText);
  requireValue((pkg.formatVersion === "1.0" || pkg.formatVersion === "2.0") && lock.formatVersion === "1.0" && manifest.formatVersion === "1.0", "ReleaseFormatMismatch", "release");
  requireValue(resourceDigest(packageText) === sha256(lock.packageSha256), "PackageHashMismatch", "release");
  requireValue(resourceDigest(manifestText) === sha256(lock.manifestSha256), "ManifestHashMismatch", "release");
  if (pkg.formatVersion === "1.0") {
    requireValue(canonicalReleaseJson(pkg.manifest) === manifestText, "MixedManifest", "release");
  } else {
    requireValue(pkg.manifestSha256 === lock.manifestSha256 && Array.isArray(pkg.blocks) && pkg.blocks.length > 0 && pkg.blocks.length <= 16, "MixedManifest", "release");
    const files = [];
    for (const block of pkg.blocks) {
      requireValue(typeof block === "string", "InvalidResourceBlock", "release");
      const bytes = Buffer.from(block, "base64");
      requireValue(bytes.toString("base64") === block, "NonCanonicalBase64", "release");
      const content = JSON.parse(gunzipSync(bytes, { maxOutputLength: 4 * 1024 * 1024 }).toString("utf8"));
      requireValue(Array.isArray(content) && content.length > 0, "InvalidResourceBlock", "release");
      for (const text6 of content) {
        const file = manifest.files[files.length];
        requireValue(file && typeof text6 === "string", "PackageFileSetMismatch", "release");
        files.push({ path: file.path, base64: Buffer.from(text6).toString("base64") });
      }
    }
    pkg.files = files;
  }
  requireValue((manifest.environment === "uat" || manifest.environment === "production") && manifest.sdkVersion === "0.1.0" && manifest.protocolVersion === "1.0" && lock.sdkVersion === manifest.sdkVersion && lock.protocolVersion === manifest.protocolVersion, "ReleaseVersionMismatch", "release");
  requireValue(pkg.formatVersion === (manifest.environment === "production" ? "2.0" : "1.0"), "ReleaseEnvironmentMismatch", "package");
  requireValue(lock.sourceRevision === manifest.source.revision && /^[a-f0-9]{40}$/.test(lock.sourceRevision), "MixedSourceRevision", "release");
  requireValue(lock.resourceVersion === manifest.resourceVersion, "MixedResourceVersion", "release");
  const { resourceVersion, ...material2 } = manifest;
  requireValue(resourceVersion === manifest.environment + "-" + resourceDigest(canonicalReleaseJson(material2)), "ResourceVersionMismatch", "release");
  const paths = manifest.files.map((file) => resourcePath(file.path));
  requireValue(canonicalReleaseJson(paths) === canonicalReleaseJson([...new Set(paths)].sort()), "UnsortedOrDuplicateFiles", "release");
  requireValue(new Set(paths.map((path) => path.toLowerCase())).size === paths.length, "CaseAlias", "release");
  requireValue(canonicalReleaseJson(pkg.files.map((file) => file.path)) === canonicalReleaseJson(paths), "PackageFileSetMismatch", "release");
  const included = new Set(paths);
  const generatedPaths = /* @__PURE__ */ new Set();
  const agentDeclarations = /* @__PURE__ */ new Map();
  for (let i = 0; i < paths.length; i++) {
    const file = manifest.files[i], encoded = pkg.files[i].base64;
    requireValue(typeof encoded === "string", "InvalidBase64", file.path);
    const bytes = Buffer.from(encoded, "base64");
    requireValue(bytes.toString("base64") === encoded, "NonCanonicalBase64", file.path);
    requireValue(Number.isSafeInteger(file.length) && bytes.length === file.length, "FileLengthMismatch", file.path);
    requireValue(resourceDigest(bytes) === sha256(file.sha256), "FileHashMismatch", file.path);
    for (const ref of file.references)
      requireValue(included.has(resourcePath(ref.path)), "MissingDependency", ref.path);
    if (manifest.sourceInventory && file.path.startsWith("agents/") && file.path.endsWith("/definition.json")) {
      const text6 = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      agentDeclarations.set(file.path, object(JSON.parse(text6), file.path));
    }
  }
  requireValue(manifest.license?.mode === "local-uat-only" && manifest.license.distributionApproved === false, "UnsupportedLicenseMode", "release");
  for (const agent of manifest.agents) {
    requireValue(included.has(resourcePath(agent.path)), "MissingAgent", agent.path);
    for (const schema of agent.modelSchemas) {
      requireValue(included.has(resourcePath(schema.sourcePath)) && included.has(resourcePath(schema.projectionPath)), "MissingModelSchema", agent.path);
      generatedPaths.add(schema.projectionPath);
    }
  }
  if (manifest.sourceInventory) {
    const inventory = manifest.sourceInventory;
    const resources = inventory.resources;
    requireValue(Array.isArray(resources) && inventory.files > 0 && resources.length === inventory.files && inventory.agents === manifest.agents.length, "IncompleteSourceInventory", "release");
    const sourcePaths = resources.map((file) => resourcePath(file.path)), sourceSet = new Set(sourcePaths);
    requireValue(canonicalReleaseJson(sourcePaths) === canonicalReleaseJson([...sourceSet].sort()), "IncompleteSourceInventory", "release");
    const filesByPath = new Map(manifest.files.map((file) => [file.path, file]));
    for (const file of resources) {
      const packed = filesByPath.get(file.path);
      requireValue(packed && packed.length === file.length && packed.sha256 === file.sha256, "SourceInventoryMismatch", file.path);
    }
    requireValue(resourceDigest(canonicalReleaseJson(resources)) === manifest.source.selectedContentSha256, "SourceInventoryHashMismatch", "release");
    requireValue(canonicalReleaseJson(sourcePaths.filter((path) => path.startsWith("agents/") && path.endsWith("/definition.json"))) === canonicalReleaseJson(manifest.agents.map((agent) => agent.path).sort()) && new Set(manifest.agents.map((agent) => agent.agentType)).size === manifest.agents.length, "IncompleteAgentInventory", "release");
    for (const agent of manifest.agents) {
      const declaration = agentDeclarations.get(agent.path);
      const resources2 = object(declaration?.resources, agent.path);
      const scopes = Object.hasOwn(resources2, "allowedResourceScopes") ? resources2.allowedResourceScopes : [];
      requireValue(declaration?.agentType === agent.agentType && canonicalReleaseJson(scopes) === canonicalReleaseJson(agent.allowedResourceScopes), "AgentSourceMismatch", agent.path);
    }
    const summary2 = "prompts/capabilities/control-behavior.generated.md";
    if (manifest.agents.some((agent) => filesByPath.get(agent.path)?.references.some((ref) => ref.path === summary2 && ref.relation === "provider-control-behavior-summary")))
      generatedPaths.add(summary2);
    requireValue(paths.every((path) => sourceSet.has(path) !== generatedPaths.has(path)), "SourceInventoryMismatch", "release files");
  }
  return deepFreeze({ manifest, lock, files: pkg.files });
}

// dist/runtime/compact-resources.js
async function readReleaseText(name, read3, expectedHash) {
  const index = await read3(name);
  if (!index.startsWith('{"resourceParts":')) {
    requireValue(!expectedHash || resourceDigest(index) === expectedHash, "FileHashMismatch", name);
    return index;
  }
  const { resourceParts, sha256: sha2562, ...published } = JSON.parse(index);
  requireValue(Number.isInteger(resourceParts) && resourceParts >= 2 && resourceParts <= 128, "InvalidResourceParts", name);
  const parts = await Promise.all(Array.from({ length: resourceParts }, (_, i) => read3(name + "." + String(i + 1).padStart(3, "0") + ".txt")));
  const text6 = parts.join("");
  requireValue((!expectedHash || expectedHash === sha2562) && resourceDigest(text6) === sha2562, "FileHashMismatch", name);
  if (name.endsWith("release.manifest.json")) {
    const { source: _source, ...expected } = JSON.parse(text6);
    requireValue(JSON.stringify(published) === JSON.stringify(expected), "ReleaseIndexMismatch", name);
  }
  return text6;
}

// dist/runtime/resource-catalog.js
import { performance as performance4 } from "node:perf_hooks";

// dist/runtime/resource-file-cache.js
import { constants } from "node:fs";
import { lstat, open, readdir, realpath } from "node:fs/promises";
import { isAbsolute, resolve, sep } from "node:path";
import { performance as performance3 } from "node:perf_hooks";

// dist/runtime/observation.js
import { performance as performance2 } from "node:perf_hooks";
var ExecutionObservation = class {
  now;
  started;
  stages = [];
  counters = {};
  activeStages = 0;
  constructor(now = () => performance2.now()) {
    this.now = now;
    this.started = now();
  }
  stage(phase, source3 = "runtime-direct") {
    const start = this.now();
    let finished = false;
    this.activeStages++;
    return (status, counters = {}) => {
      requireValue(!finished, "StageAlreadyFinished", phase);
      for (const [key2, value] of Object.entries(counters))
        requireValue(Number.isSafeInteger(value) && value >= 0, "InvalidCounter", key2);
      finished = true;
      this.activeStages--;
      const result = { phase, source: source3, status, counters: { ...counters }, durationMs: this.now() - start };
      this.stages.push(result);
      for (const [key2, value] of Object.entries(counters))
        this.counters[key2] = (this.counters[key2] ?? 0) + value;
      return result;
    };
  }
  summary(status, workload = {}, complete = true) {
    return structuredClone({
      durationMs: this.now() - this.started,
      stages: this.stages,
      counters: this.counters,
      workload,
      complete: complete && this.activeStages === 0,
      observationSource: "runtime-direct",
      status
    });
  }
};

// dist/runtime/resource-file-cache.js
var CatalogTelemetry = class {
  logger;
  context;
  samples = [];
  observation = new ExecutionObservation();
  constructor(logger, context2) {
    this.logger = logger;
    this.context = context2;
  }
  stage(phase) {
    this.logger?.log({ level: "DEBUG", event: "stage.started", component: "Catalog", ...this.context ? { context: this.context } : {}, phase });
    return this.observation.stage(phase);
  }
  record(sample, counters = {}, finish3) {
    (finish3 ?? this.observation.stage(sample.phase))("Succeeded", counters);
    this.samples.push({ ...sample });
    if (this.samples.length > 128)
      this.samples.shift();
    this.logger?.log({
      level: "DEBUG",
      event: "stage.finished",
      component: "Catalog",
      ...this.context ? { context: this.context } : {},
      phase: sample.phase,
      status: "Succeeded",
      durationMs: sample.durationMs,
      counters,
      workload: { records: sample.entries, inputBytes: sample.bytes },
      details: { cacheSource: sample.cache, bytes: sample.bytes }
    });
  }
  failed(phase, finish3, code = "CatalogReadFailed", counters = {}) {
    finish3("Failed", counters);
    this.logger?.log({ level: "ERROR", event: "runtime.error", component: "Catalog", ...this.context ? { context: this.context } : {}, phase, status: "Failed", counters, errorCode: code, retryDisposition: "none" });
  }
  measurements() {
    return structuredClone(this.samples);
  }
};
var fingerprint = (stat2) => [stat2.dev, stat2.ino, stat2.size, stat2.mtimeMs, stat2.ctimeMs, stat2.mode].join(":");
async function checkedPath(root, path) {
  requireValue(isAbsolute(root), "AbsoluteRootRequired", "resource");
  const absolute = resolve(root);
  requireValue(await realpath(absolute) === absolute && !(await lstat(absolute)).isSymbolicLink(), "ReleaseSymlinkEscape", "resource");
  let current = absolute;
  if (path !== void 0) {
    resourcePath(path);
    for (const part of path.split("/")) {
      current = resolve(current, part);
      requireValue(!(await lstat(current)).isSymbolicLink(), "SymlinkRejected", path);
    }
    requireValue((await realpath(current)).startsWith(absolute + sep), "PathEscape", path);
  }
  return current;
}
var ResourceFileCache = class {
  telemetry;
  maxEntries;
  maxBytes;
  entries = /* @__PURE__ */ new Map();
  inFlight = /* @__PURE__ */ new Map();
  bytes = 0;
  // Keep a complete resource publication and its manifest resident during scoped batch reads.
  constructor(telemetry = new CatalogTelemetry(), maxEntries = 128, maxBytes = 32 * 1024 * 1024) {
    this.telemetry = telemetry;
    this.maxEntries = maxEntries;
    this.maxBytes = maxBytes;
    requireValue(Number.isSafeInteger(maxEntries) && maxEntries >= 0 && Number.isSafeInteger(maxBytes) && maxBytes >= 0, "InvalidCacheBounds", "resource");
  }
  evict(key2) {
    const entry = this.entries.get(key2);
    if (entry)
      this.bytes -= entry.length;
    this.entries.delete(key2);
  }
  occupancy() {
    return { entries: this.entries.size, bytes: this.bytes };
  }
  async read(request) {
    const { root, relativePath, namespace, authorize, signal, expectedHash, expectedLength } = request;
    authorize();
    signal?.throwIfAborted();
    resourcePath(relativePath);
    const key2 = JSON.stringify([resolve(root), namespace, relativePath]);
    const started = performance3.now(), finish3 = this.telemetry.stage("read");
    let cache = "miss", physicalReads = 0;
    let ownedFlight;
    try {
      const path = await checkedPath(root, relativePath), before = await lstat(path), signature = fingerprint(before);
      requireValue(before.isFile() && (before.mode & 292) !== 0, "UnreadableResource", relativePath);
      const previous = this.entries.get(key2);
      let value;
      if (previous?.signature === signature) {
        cache = "hit";
        value = previous;
        this.entries.delete(key2);
        this.entries.set(key2, previous);
      } else {
        cache = previous ? "refresh" : "miss";
        this.evict(key2);
        const flightKey = key2 + signature;
        let flight = this.inFlight.get(flightKey);
        if (flight)
          cache = "reuse";
        else {
          flight = (async () => {
            const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
            try {
              requireValue(fingerprint(await handle.stat()) === signature, "FileChangedDuringRead", relativePath);
              physicalReads++;
              const bytes = await handle.readFile();
              requireValue(fingerprint(await handle.stat()) === signature && fingerprint(await lstat(await checkedPath(root, relativePath))) === signature, "FileChangedDuringRead", relativePath);
              const content = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
              return { content, contentHash: resourceDigest(bytes), length: bytes.length, signature };
            } finally {
              await handle.close();
            }
          })();
          this.inFlight.set(flightKey, flight);
          ownedFlight = { key: flightKey, value: flight };
        }
        value = await flight;
      }
      signal?.throwIfAborted();
      requireValue(fingerprint(await lstat(await checkedPath(root, relativePath))) === value.signature, "FileChangedDuringRead", relativePath);
      requireValue(expectedHash === void 0 || value.contentHash === expectedHash, "FileHashMismatch", relativePath);
      requireValue(expectedLength === void 0 || value.length === expectedLength, "FileLengthMismatch", relativePath);
      if (!this.entries.has(key2) && value.length <= this.maxBytes && this.maxEntries > 0) {
        requireValue(fingerprint(await lstat(await checkedPath(root, relativePath))) === value.signature, "FileChangedDuringRead", relativePath);
        if (!this.entries.has(key2)) {
          while (this.entries.size >= this.maxEntries || this.bytes + value.length > this.maxBytes)
            this.evict(this.entries.keys().next().value);
          this.entries.set(key2, value);
          this.bytes += value.length;
        }
      }
      const durationMs = performance3.now() - started;
      this.telemetry.record({ phase: "read", durationMs, entries: 1, bytes: value.length, cache }, {
        fileReads: physicalReads,
        cacheHits: cache === "hit" ? 1 : 0,
        cacheMisses: cache === "miss" || cache === "refresh" ? 1 : 0,
        cacheRefreshes: cache === "refresh" ? 1 : 0,
        reuses: cache === "reuse" ? 1 : 0
      }, finish3);
      return { content: value.content, contentHash: value.contentHash, length: value.length, cache, durationMs };
    } catch (error2) {
      this.evict(key2);
      this.telemetry.failed("read", finish3, "CatalogReadFailed", { fileReads: physicalReads });
      throw error2;
    } finally {
      if (ownedFlight && this.inFlight.get(ownedFlight.key) === ownedFlight.value)
        this.inFlight.delete(ownedFlight.key);
    }
  }
  /** Fresh directory inventory; no cached listing masks additions/deletions. No file contents are read. */
  async list(root, prefix2, authorize, signal) {
    authorize();
    signal?.throwIfAborted();
    if (prefix2)
      resourcePath(prefix2);
    const start = await checkedPath(root, prefix2 || void 0), paths = [];
    const walk = async (directory, path) => {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        signal?.throwIfAborted();
        requireValue(!entry.isSymbolicLink(), "SymlinkRejected", path);
        const child3 = path ? path + "/" + entry.name : entry.name;
        if (entry.isDirectory())
          await walk(await checkedPath(root, child3), child3);
        else {
          requireValue(entry.isFile(), "UnsupportedResourceFile", child3);
          paths.push(resourcePath(child3));
        }
      }
    };
    await walk(start, prefix2);
    return paths.sort();
  }
};

// dist/runtime/resource-catalog.js
var parseDocumentJson = (text6) => JSON.parse(text6.charCodeAt(0) === 65279 ? text6.slice(1) : text6);
var BoundedCache = class {
  maxEntries;
  maxBytes;
  values = /* @__PURE__ */ new Map();
  bytes = 0;
  constructor(maxEntries = 32, maxBytes = 4 * 1024 * 1024) {
    this.maxEntries = maxEntries;
    this.maxBytes = maxBytes;
  }
  get(key2) {
    const entry = this.values.get(key2);
    if (!entry)
      return void 0;
    this.values.delete(key2);
    this.values.set(key2, entry);
    return entry.value;
  }
  set(key2, value, bytes) {
    if (bytes > this.maxBytes)
      return;
    const previous = this.values.get(key2);
    if (previous) {
      this.bytes -= previous.bytes;
      this.values.delete(key2);
    }
    while (this.values.size >= this.maxEntries || this.bytes + bytes > this.maxBytes) {
      const first = this.values.keys().next().value, entry = this.values.get(first);
      this.values.delete(first);
      this.bytes -= entry.bytes;
    }
    this.values.set(key2, { value, bytes });
    this.bytes += bytes;
  }
};
var LocalResourceCatalog = class {
  lock;
  fileCache;
  release;
  // Only the two immutable release payloads use this index. Every hit rechecks each
  // file through the authorized cache, without rebuilding multi-MiB JSON strings.
  verifiedParts = /* @__PURE__ */ new Map();
  documents = new BoundedCache(64);
  parsed = new BoundedCache();
  compiled = new BoundedCache();
  compiling = /* @__PURE__ */ new Map();
  compilerIds = /* @__PURE__ */ new WeakMap();
  compilerCount = 0;
  releaseDirectory;
  constructor(options) {
    requireValue(options.lock.formatVersion === "1.0" && options.lock.sdkVersion === "0.1.0" && options.lock.protocolVersion === "1.0" && /^(?:uat|production)-[a-f0-9]{64}$/.test(options.lock.resourceVersion), "ReleaseVersionMismatch", "lock");
    sha256(options.lock.packageSha256);
    sha256(options.lock.manifestSha256);
    this.releaseDirectory = options.releaseDirectory;
    this.lock = deepFreeze(structuredClone(options.lock));
    this.fileCache = options.fileCache ?? new ResourceFileCache();
  }
  /** Integrity check only; returns no scoped resource content. */
  async verifyRelease(signal) {
    await this.#verified(() => {
    }, signal);
    signal?.throwIfAborted();
  }
  /** Fixed publication metadata for trusted service preparation; this does not grant searchable scopes. */
  async getReleaseManifest(signal) {
    const release = await this.#verified(() => {
    }, signal);
    signal?.throwIfAborted();
    return release.manifest;
  }
  /** New preparation against a local Builder root must match all current source bytes.
   * Restore paths deliberately use only the original immutable publication. */
  async verifyCurrentSource(resourceRoot, signal) {
    const manifest = await this.getReleaseManifest(signal), inventory = manifest.sourceInventory?.resources;
    requireValue(inventory, "CompleteCurrentResourcePublicationRequired", "resources");
    const list = async () => (await this.fileCache.list(resourceRoot, "", () => {
    }, signal)).filter((path) => ![".gitkeep", ".ds_store"].includes(path.split("/").at(-1).toLowerCase()));
    const expected = inventory.map((file) => file.path);
    requireValue(canonicalReleaseJson(await list()) === canonicalReleaseJson(expected), "ResourceSourceOutOfDate", "resources inventory");
    for (const file of inventory) {
      const current = await this.fileCache.read({
        root: resourceRoot,
        relativePath: file.path,
        namespace: "current-source",
        authorize: () => {
        },
        ...signal ? { signal } : {}
      });
      requireValue(current.length === file.length && current.contentHash === file.sha256, "ResourceSourceOutOfDate", file.path);
    }
    requireValue(canonicalReleaseJson(await list()) === canonicalReleaseJson(expected), "ResourceSourceChangedDuringCheck", "resources inventory");
  }
  async #verified(authorize, signal) {
    authorize();
    signal?.throwIfAborted();
    const root = this.releaseDirectory, namespace = this.lock.resourceVersion;
    try {
      const lock = await this.fileCache.read({
        root,
        namespace,
        relativePath: "lock.json",
        authorize,
        expectedHash: resourceDigest(canonicalReleaseJson(this.lock)),
        ...signal ? { signal } : {}
      });
      const readFile4 = (relativePath) => this.fileCache.read({ root, namespace, relativePath, authorize, ...signal ? { signal } : {} });
      const readReleaseFile = async (name, hash2) => {
        const file = await readFile4(name);
        if (file.contentHash === hash2)
          return file;
        const previous = this.release && this.verifiedParts.get(name);
        if (previous && previous.indexHash === file.contentHash) {
          await Promise.all([...previous.parts].map(async ([path, digest3]) => {
            requireValue((await readFile4(path)).contentHash === digest3, "FileHashMismatch", path);
          }));
          return void 0;
        }
        const parts = /* @__PURE__ */ new Map();
        const content = await readReleaseText(name, async (path) => {
          if (path === name)
            return file.content;
          const part = await readFile4(path);
          parts.set(path, part.contentHash);
          return part.content;
        }, hash2);
        this.verifiedParts.set(name, { indexHash: file.contentHash, parts });
        return { content, length: Buffer.byteLength(content) };
      };
      const manifest = await readReleaseFile("manifest.json", this.lock.manifestSha256);
      const pkg = await readReleaseFile("package.json", this.lock.packageSha256);
      if (!this.release) {
        const start = performance4.now(), finish3 = this.fileCache.telemetry.stage("build");
        try {
          requireValue(pkg && manifest, "FileChangedDuringRead", "release");
          this.release = parseReleaseBytes(pkg.content, manifest.content, lock.content);
          this.fileCache.telemetry.record({
            phase: "build",
            durationMs: performance4.now() - start,
            entries: this.release.files.length,
            bytes: pkg.length,
            cache: "verified-release-miss"
          }, { initializations: 1 }, finish3);
        } catch (error2) {
          this.fileCache.telemetry.failed("build", finish3, "ReleaseVerificationFailed");
          throw error2;
        }
      }
      return this.release;
    } catch (error2) {
      this.release = void 0;
      throw error2;
    }
  }
  permission(path, scopes) {
    resourcePath(path);
    const normalized = normalizedScopes(scopes);
    return () => requireValue(catalogKind(path) && scopeAllows(path, normalized), "ResourceScopeDenied", path);
  }
  file(release, path) {
    const file = release.manifest.files.find((file2) => file2.path === resourcePath(path));
    requireValue(file, "MissingResource", path);
    return file;
  }
  index(file) {
    return deepFreeze({
      relativePath: file.path,
      kind: catalogKind(file.path) ?? (file.path.startsWith("prompts/") ? "Prompt" : "Schema"),
      contentHash: sha256(file.sha256),
      length: file.length,
      domain: file.domain
    });
  }
  document(release, path) {
    const file = this.file(release, path), key2 = file.path + ":" + file.sha256;
    const start = performance4.now(), finish3 = this.fileCache.telemetry.stage("read");
    const existing = this.documents.get(key2);
    if (existing) {
      this.fileCache.telemetry.record({ phase: "read", durationMs: performance4.now() - start, entries: 1, bytes: existing.length, cache: "document-hit" }, { cacheHits: 1 }, finish3);
      return existing;
    }
    try {
      const encoded = release.files.find((entry) => entry.path === path);
      const bytes = Buffer.from(encoded.base64, "base64");
      requireValue(bytes.length === file.length && resourceDigest(bytes) === file.sha256, "FileHashMismatch", path);
      const content = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
      const decoded = content.charCodeAt(0) === 65279 ? content.slice(1) : content;
      requireValue(!isBuilderWhitespace(decoded), "EmptyResource", path);
      const document = deepFreeze({ ...this.index(file), content });
      this.documents.set(key2, document, bytes.length);
      this.fileCache.telemetry.record({ phase: "read", durationMs: performance4.now() - start, entries: 1, bytes: document.length, cache: "document-miss" }, { cacheMisses: 1 }, finish3);
      return document;
    } catch (error2) {
      this.fileCache.telemetry.failed("read", finish3, "ResourceDecodeFailed");
      throw error2;
    }
  }
  page(entries, page) {
    const offset = page.offset ?? 0, limit = page.limit ?? entries.length;
    requireValue(Number.isSafeInteger(offset) && offset >= 0 && Number.isSafeInteger(limit) && limit >= 0 && (limit > 0 || entries.length === 0), "InvalidIndexPage", "catalog");
    const end = Math.min(entries.length, offset + limit);
    const start = performance4.now(), finish3 = this.fileCache.telemetry.stage("build");
    const result = deepFreeze({ entries: entries.slice(offset, end), total: entries.length, ...end < entries.length ? { nextOffset: end } : {} });
    this.fileCache.telemetry.record({
      phase: "build",
      durationMs: performance4.now() - start,
      entries: result.entries.length,
      bytes: Buffer.byteLength(canonicalReleaseJson(result)),
      cache: "manifest-index"
    }, {}, finish3);
    return result;
  }
  async get(path, scopes, signal) {
    const release = await this.#verified(this.permission(path, scopes), signal);
    return this.document(release, path);
  }
  /** Exact Provider preload binding. Does not grant access to adjacent Catalog paths. */
  async getAgentPreload(agentType, pathInput, signal) {
    const path = resourcePath(pathInput);
    const release = await this.#verified(() => {
    }, signal);
    const agent = this.agent(release, agentType);
    if (!catalogKind(path) || !this.file(release, agent.path).references.some((ref) => ref.relation === "preload" && ref.path === path))
      return void 0;
    return this.document(release, path);
  }
  builderDocument(release, path, validateSchema = true, allowEmpty = false) {
    let document;
    try {
      document = this.document(release, path);
    } catch (error2) {
      if (!(error2 instanceof ProtocolError) || error2.code !== "EmptyResource")
        throw error2;
      if (!allowEmpty)
        throw new Error("AI Builder resource '".concat(path, "' is empty."));
      const file = this.file(release, path), encoded = release.files.find((file2) => file2.path === path);
      document = { ...this.index(file), content: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Buffer.from(encoded.base64, "base64")) };
    }
    const content = document.content.charCodeAt(0) === 65279 ? document.content.slice(1) : document.content;
    if (!allowEmpty && isBuilderWhitespace(content))
      throw new Error("AI Builder resource '".concat(path, "' is empty."));
    if (validateSchema && document.kind === "Schema" && JSON.parse(content) === null)
      throw new Error("Schema '".concat(path, "' is empty."));
    return deepFreeze({
      kind: document.kind,
      relativePath: path,
      mediaType: document.kind === "Schema" ? "application/schema+json" : path.toLowerCase().endsWith(".json") ? "application/json" : "text/markdown",
      content,
      contentHash: resourceDigest(content)
    });
  }
  /** Native nullable content contract, with authorization before cache/package I/O. */
  async getBuilderResource(pathInput, scopesInput, signal) {
    const path = builderResourcePath(pathInput), scopes = [...scopesInput];
    if (!catalogKind(path) || !builderScopeAllows(path, scopes))
      return null;
    const release = await this.#verified(() => requireValue(builderScopeAllows(path, scopes), "ResourceScopeDenied", path), signal);
    const file = release.manifest.files.find((file2) => ordinalIgnoreCaseKey(file2.path) === ordinalIgnoreCaseKey(path));
    if (!file)
      return null;
    const document = this.builderDocument(release, file.path);
    return deepFreeze({ ...document, relativePath: path });
  }
  /** Native list returns authorized document contents below a directory, rather than index paging. */
  async listBuilderResources(prefixInput, scopesInput, signal) {
    const prefix2 = builderResourcePath(prefixInput), scopes = [...scopesInput];
    if (!scopes.length)
      return [];
    const release = await this.#verified(() => {
    }, signal), normalized = ordinalIgnoreCaseKey(prefix2 + "/");
    const documents = release.manifest.files.filter((file) => ordinalIgnoreCaseKey(file.path).startsWith(normalized) && catalogKind(file.path) && builderScopeAllows(file.path, scopes) && (catalogKind(file.path) !== "Schema" || file.path.toLowerCase().endsWith(".json"))).map((file) => {
      signal?.throwIfAborted();
      return this.builderDocument(release, file.path);
    });
    return deepFreeze(documents);
  }
  /** Native search retains Source scoring, decoded text and the 1..10 clamp. */
  async searchBuilderResources(query, scopesInput, maxResults = 5, signal) {
    requireValue(typeof query === "string", "InvalidQuery", "catalog");
    if (isBuilderWhitespace(query))
      throw new Error("The value cannot be an empty string or composed entirely of whitespace. (Parameter 'query')");
    requireValue(Number.isInteger(maxResults) && maxResults >= -2147483648 && maxResults <= 2147483647, "InvalidSearchResultLimit", "maxResults");
    const scopes = [...scopesInput];
    if (!scopes.length)
      return [];
    const release = await this.#verified(() => {
    }, signal);
    const documents = release.manifest.files.filter((file) => catalogKind(file.path) && builderScopeAllows(file.path, scopes)).map((file) => {
      signal?.throwIfAborted();
      return { ...this.builderDocument(release, file.path, false, true), length: file.length, domain: file.domain };
    });
    return deepFreeze(rankBuilderResourceDocuments(query, documents).slice(0, Math.max(1, Math.min(10, maxResults))));
  }
  async list(prefix2, scopes, signal, page = {}) {
    page = { ...page };
    if (prefix2 !== "")
      resourcePath(prefix2);
    const allowed = normalizedScopes(scopes);
    const release = await this.#verified(() => requireValue(allowed.length > 0, "ResourceScopeDenied", prefix2), signal);
    const entries = release.manifest.files.filter((file) => (prefix2 === "" || file.path === prefix2 || file.path.startsWith(prefix2 + "/")) && catalogKind(file.path) && scopeAllows(file.path, allowed) && (catalogKind(file.path) !== "Schema" || file.path.endsWith(".json"))).map((file) => this.index(file));
    return this.page(entries, page);
  }
  /** Search authorized verified content with Builder's ranking; index paging remains available. */
  async search(query, scopes, signal, page = {}) {
    requireValue(typeof query === "string" && query.trim(), "InvalidQuery", "catalog");
    page = { ...page };
    const allowed = normalizedScopes(scopes);
    const release = await this.#verified(() => requireValue(allowed.length > 0, "ResourceScopeDenied", "search"), signal);
    const documents = release.manifest.files.filter((file) => catalogKind(file.path) && scopeAllows(file.path, allowed)).map((file) => {
      signal?.throwIfAborted();
      return this.document(release, file.path);
    });
    const results = rankBuilderResourceDocuments(query, documents).map((result) => ({
      ...this.index(this.file(release, result.relativePath)),
      snippet: result.snippet,
      score: result.score
    }));
    signal?.throwIfAborted();
    return this.page(results, page);
  }
  /** Unicode code-point offsets permit complete reconstruction without splitting a character. */
  async getSegment(path, scopes, offset = 0, characters = 4096, signal) {
    requireValue(Number.isSafeInteger(offset) && offset >= 0 && Number.isSafeInteger(characters) && characters > 0, "InvalidSegment", path);
    const document = await this.get(path, scopes, signal), text6 = Array.from(document.content), end = Math.min(text6.length, offset + characters);
    const index = { relativePath: document.relativePath, contentHash: document.contentHash, length: document.length, kind: document.kind, domain: document.domain };
    return {
      ...index,
      content: text6.slice(offset, end).join(""),
      totalCharacters: text6.length,
      ...end < text6.length ? { nextOffset: end } : {}
    };
  }
  agent(release, agentType) {
    const agent = release.manifest.agents.find((agent2) => agent2.agentType === agentType);
    requireValue(agent, "MissingAgentBinding", agentType);
    return agent;
  }
  async resolveInstruction(agentType, signal) {
    requireValue(typeof agentType === "string" && agentType.length > 0, "MissingAgentBinding", "agent");
    const release = await this.#verified(() => {
      if (this.release)
        this.agent(this.release, agentType);
    }, signal), agent = this.agent(release, agentType);
    const definition = object(parseDocumentJson(this.document(release, agent.path).content), agent.path);
    const binding = object(definition.resources, agent.path + ".resources");
    const refs = this.file(release, agent.path).references;
    const paths = refs.filter((ref) => ref.relation === "provider-common-injection" || ref.relation === "provider-todos");
    paths.push({ path: String(binding.instructionPath), relation: "instruction" });
    for (const path of binding.instructionResourcePaths ?? [])
      paths.push({ path, relation: "instructionResourcePaths" });
    for (const ref of refs.filter((ref2) => ref2.relation === "provider-control-behavior-summary"))
      paths.push({ path: ref.path, relation: ref.relation });
    const seen = /* @__PURE__ */ new Set();
    const fragments = paths.filter((item) => {
      if (seen.has(item.path))
        return false;
      seen.add(item.path);
      return true;
    }).map((item) => {
      requireValue(refs.some((ref) => ref.path === item.path && ref.relation === item.relation), "UnboundInstruction", item.path);
      return { relation: item.relation, document: this.document(release, item.path) };
    });
    const preloads = (binding.preloadedResourcePaths ?? []).map((path) => {
      requireValue(refs.some((ref) => ref.path === path && ref.relation === "preload"), "UnboundPreload", path);
      return this.index(this.file(release, path));
    });
    const exposure = definition.toolExposure;
    let toolExposure;
    if (exposure && exposure.enabled !== false) {
      const path = builderResourcePath(exposure.inputSchemaPath);
      requireValue(refs.some((ref) => ref.path === path && ref.relation === "tool-input-schema"), "UnboundToolInputSchema", path);
      const document = this.document(release, path), inputSchemaJson = document.content.charCodeAt(0) === 65279 ? document.content.slice(1) : document.content;
      const schema = object(parseDocumentJson(inputSchemaJson), path);
      requireValue(schema.type === "object", "AgentToolInputSchemaMustBeObject", path);
      toolExposure = {
        enabled: true,
        name: exposure.name,
        displayName: exposure.displayName,
        description: exposure.description,
        inputSchemaPath: path,
        inputSchemaJson,
        inputSchemaHash: resourceDigest(inputSchemaJson)
      };
    }
    return deepFreeze({
      agentType,
      role: String(binding.role),
      allowedScopes: agent.allowedResourceScopes,
      fragments,
      preloads,
      binding: {
        source: this.index(this.file(release, agent.path)),
        outputMode: String(definition.outputMode),
        artifactType: String(definition.outputArtifactType),
        schemaVersion: String(definition.outputSchemaVersion),
        toolNames: definition.toolNames ?? [],
        ...toolExposure ? { exposedTool: toolExposure.name, toolExposure } : {},
        children: (definition.childAgents ?? []).filter((child3) => child3.enabled !== false).map((child3) => child3.agentType),
        modelRoles: agent.modelSchemas.map((schema) => schema.role)
      }
    });
  }
  /** Native rendering, separate from Host routing/profile adaptation. Schema projection text retains this publication's identity. */
  async resolveBuilderInstructions(agentType, signal) {
    const snapshot = await this.resolveBuilderSnapshot(agentType, signal);
    return { instructions: snapshot.instructions, stateBackedInstructions: snapshot.stateBackedInstructions };
  }
  /** Native Provider snapshot from one fixed publication; independent of Host profile adaptation. */
  async resolveBuilderSnapshot(agentType, signal) {
    const release = await this.#verified(() => {
      if (this.release)
        this.agent(this.release, agentType);
    }, signal);
    const agent = this.agent(release, agentType), declaration = this.document(release, agent.path);
    const definition = object(parseDocumentJson(declaration.content), agent.path), binding = object(definition.resources, "resources");
    requireValue(binding.instructionResourceProjection == null, "UnsupportedInstructionProjection", agent.path);
    const refs = this.file(release, agent.path).references;
    const paths = /* @__PURE__ */ new Map();
    const add = (path, kind) => {
      resourcePath(path);
      paths.set(ordinalIgnoreCaseKey(path), { path, kind });
    };
    for (const ref of refs.filter((ref2) => ["provider-common-injection", "provider-todos"].includes(ref2.relation)))
      add(ref.path, "Prompt");
    add(binding.instructionPath, "Prompt");
    for (const role of ["outcome", "plan", "result"]) {
      const model = agent.modelSchemas.find((schema) => schema.role === role);
      if (model)
        add(model.sourcePath, "Schema");
    }
    for (const path of binding.preloadedResourcePaths ?? []) {
      const kind = catalogKind(path);
      requireValue(kind, "UnsupportedPreload", path);
      add(path, kind);
    }
    const preloads = new Set((binding.preloadedResourcePaths ?? []).map(ordinalIgnoreCaseKey));
    for (const path of binding.instructionResourcePaths ?? [])
      if (!preloads.has(ordinalIgnoreCaseKey(path))) {
        add(path, "Prompt");
        preloads.add(ordinalIgnoreCaseKey(path));
      }
    for (const ref of refs.filter((ref2) => ref2.relation === "provider-control-behavior-summary"))
      add(ref.path, "Prompt");
    const schemaJson = /* @__PURE__ */ new Map();
    for (const role of ["plan", "result", "outcome"]) {
      const model = agent.modelSchemas.find((schema) => schema.role === role);
      if (!model)
        continue;
      const dependencies = /* @__PURE__ */ new Set();
      const collect = (path) => {
        if (dependencies.has(path))
          return;
        dependencies.add(path);
        for (const ref of this.file(release, path).references)
          if (ref.relation === "$ref")
            collect(ref.path);
      };
      collect(model.sourcePath);
      const available = [...dependencies].map((path) => ({ relativePath: path, content: this.document(release, path).content }));
      const projected = projectProviderSchema(model.sourcePath, available);
      for (const path of projected.resourcePaths)
        if (!paths.has(ordinalIgnoreCaseKey(path)))
          add(path, "Schema");
      schemaJson.set(role, projected.schemaJson);
    }
    const documents = [...paths.values()].map(({ path, kind }) => {
      const document = this.document(release, path);
      const content = document.content.charCodeAt(0) === 65279 ? document.content.slice(1) : document.content;
      requireValue(!isBuilderWhitespace(content), "EmptyResource", path);
      return { ...document, kind, content };
    });
    const instructions = buildBuilderInstructions({
      role: binding.role,
      instructionPath: binding.instructionPath,
      instructionResourcePaths: binding.instructionResourcePaths ?? [],
      preloadedResourcePaths: binding.preloadedResourcePaths ?? [],
      toolNames: definition.toolNames ?? [],
      includeSharedExecutionInstructions: binding.includeSharedExecutionInstructions !== false
    }, documents, schemaJson.get("outcome") ?? null);
    const resources = documents.sort((a, b) => a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0).map((document) => ({
      kind: document.kind,
      relativePath: document.relativePath,
      mediaType: document.kind === "Schema" ? "application/schema+json" : document.relativePath.toLowerCase().endsWith(".json") ? "application/json" : "text/markdown",
      content: document.content.charCodeAt(0) === 65279 ? document.content.slice(1) : document.content,
      contentHash: resourceDigest(document.content.charCodeAt(0) === 65279 ? document.content.slice(1) : document.content)
    }));
    signal?.throwIfAborted();
    return deepFreeze({
      snapshotId: resourceDigest(resources.map((document) => document.relativePath + "|" + document.contentHash).join("\n")),
      agentType,
      ...instructions,
      planSchemaJson: schemaJson.get("plan") ?? null,
      outputSchemaJson: schemaJson.get("outcome") ?? null,
      resultSchemaJson: schemaJson.get("result") ?? null,
      resources
    });
  }
  async resolveSchema(requestInput, scopes, signal) {
    const request = { ...requestInput };
    let release, path, sourcePath;
    if (request.usage === "original") {
      path = sourcePath = resourcePath(request.relativePath);
      release = await this.#verified(this.permission(path, scopes), signal);
      requireValue(catalogKind(path) === "Schema", "NotSchema", path);
    } else if (request.usage === "filter-output") {
      requireValue(["ListLayoutAgent", "FilterPlanningAgent"].includes(request.agentType), "UnboundHardValidator", "agentType");
      release = await this.#verified(() => {
      }, signal);
      this.agent(release, request.agentType);
      const binding = release.manifest.filterEmbedding;
      requireValue(binding.sourcePath === "schemas/data-filter/schema.json" && binding.consumerPath === "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/Filter/FilterMutationEngine.cs" && binding.logicalName === "Akmii.AIBuilder.Engine.Resources.DataFilterSchema.json" && release.manifest.schemaUsage.hardValidator.some((entry) => entry.sourcePath === binding.sourcePath && entry.consumerPath === binding.consumerPath), "UnboundHardValidator", "filter-output");
      path = sourcePath = binding.sourcePath;
    } else {
      requireValue(request.usage === "model", "InvalidSchemaUsage", "schema");
      normalizedScopes(scopes);
      release = await this.#verified(() => {
        if (this.release)
          this.agent(this.release, request.agentType);
      }, signal);
      const model = this.agent(release, request.agentType).modelSchemas.find((schema) => schema.role === request.role);
      requireValue(model, "MissingModelSchema", request.agentType);
      path = model.projectionPath;
      sourcePath = model.sourcePath;
    }
    const document = this.document(release, path), key2 = document.contentHash;
    let json25 = this.parsed.get(key2);
    if (json25 === void 0) {
      json25 = deepFreeze(parseDocumentJson(document.content));
      this.parsed.set(key2, json25, document.length);
    }
    const embedded = release.manifest.schemaUsage.hardValidator.find((schema) => schema.sourcePath === sourcePath);
    return deepFreeze({
      usage: request.usage === "original" && path.startsWith("schemas/datalist/layout/") ? "layout-metadata" : request.usage,
      document,
      json: json25,
      sourcePath,
      sourceHash: sha256(this.file(release, sourcePath).sha256),
      ...embedded ? { embeddedSource: { consumerPath: embedded.consumerPath, lifecycle: embedded.lifecycle } } : {}
    });
  }
  async compileSchema(request, scopes, compiler, signal) {
    const schema = await this.resolveSchema(request, scopes, signal);
    requireValue(schema.usage !== "layout-metadata", "LayoutMetadataIsNotJsonSchema", schema.document.relativePath);
    let compilerId = this.compilerIds.get(compiler);
    if (compilerId === void 0) {
      compilerId = ++this.compilerCount;
      this.compilerIds.set(compiler, compilerId);
    }
    const key2 = [this.lock.resourceVersion, schema.document.contentHash, schema.usage, compilerId, compiler.id].join(":");
    const start = performance4.now(), finish3 = this.fileCache.telemetry.stage("compile");
    try {
      const previous = this.compiled.get(key2);
      let value = previous, cache = "compiled-hit";
      if (previous === void 0) {
        let flight = this.compiling.get(key2);
        cache = flight ? "compiled-reuse" : "compiled-miss";
        if (!flight) {
          flight = Promise.resolve().then(() => compiler.compile(schema));
          this.compiling.set(key2, flight);
          void flight.finally(() => this.compiling.delete(key2)).catch(() => {
          });
        }
        value = await flight;
        requireValue(value !== void 0, "CompilerReturnedNoArtifact", compiler.id);
        this.compiled.set(key2, value, schema.document.length);
      }
      signal?.throwIfAborted();
      this.fileCache.telemetry.record({ phase: "compile", durationMs: performance4.now() - start, entries: 1, bytes: schema.document.length, cache }, { initializations: cache === "compiled-miss" ? 1 : 0, reuses: cache === "compiled-miss" ? 0 : 1 }, finish3);
      return value;
    } catch (error2) {
      this.fileCache.telemetry.failed("compile", finish3, "SchemaCompilationFailed");
      throw error2;
    }
  }
};
export { LocalResourceCatalog, resourceDigest, canonicalReleaseJson, catalogKind, data_report_native_schema_generated_default, projectDataReportGraphUpdate, projectDataReportParent, contentHash, native_data_report_generated_default, inspectDataReportDraftBaseline, bindDataReportNativeBaseline, dataReportDraftBaselineDefinition, formReportDraftWireProjection, bytesHash, dashboard_native_schema_generated_default, native_dashboard_generated_default, isNativeDashboardSaveInput, dashboardSaveExecutionArguments, DASHBOARD_SAVE_BINDING, native_agent_copilot_generated_default, readReleaseText, productionListObjectWriteHash, productionViewToolHashes, COMPONENT_PERMISSION_BINDING, componentPermissionToolHash, isAkAgentSaveBinding, AKAGENT_SAVE_BINDINGS, akAgentObjectId, akAgentSaveToolHash, isAkAgentBinding, AKAGENT_EXECUTION_BINDINGS, componentPermissionExecutionArguments, akAgentExecutionBinding, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput, validateResult, validateAkAgentSaveResponse, validateDashboardSaveResponse, isComponentPermissionInput, validateComponentPermissionResult, validateAkAgentSaveResult, validateAkAgentResult, validateDashboardSaveResult, validatePermissionReadbackAction, validateComponentPermissionResponse, validateAkAgentSimulationResponse, ExecutionObservation, validateAkAgentSaveParent, validateDashboardSaveDispatch, validateDashboardSaveParent, componentPermissionReadbackCall, validateReceipt, decodeUatLayoutContext, decodeNumericReceipt, decodeStatusReceipt, nativeComponentPermissionTools, validateNativeComponentPermissionTools, prepareNativeComponentPermissions, componentPermissionResponse, compareNativeComponentPermissionReadback, validateFixedAkAgentResources, validateFixedAkAgentInput, encodeValidatedAkAgentCandidate, decodeBusinessIdAllocation, prepareDashboardSave, dashboardSaveResponse, prepareAkAgentSave, akAgentNativeFactsHash, akAgentSaveResponse, prepareNativeAkAgentUpdate, akAgentExecutionArguments, akAgentSimulationResponse, projectDataReportBaselineDefinition, akAgentDefinitionFromCarrier, decodeAkAgentCarrier, checkBusinessComponentScope, readBusinessComponentDetail, readBusinessComponentContract, decodeKnowledgeDetail, encodeKnowledgeDetail, decodeCustomServiceDetail, encodeCustomServiceDetail, encodeAkAgentCandidate, comparePermissionSnapshot, decodePermissionApply, readBusinessComponentSummaries, readBusinessCopilotDeployments, ClaudeCodeHostAdapter };
