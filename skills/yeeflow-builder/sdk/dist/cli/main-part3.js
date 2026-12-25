import "./main-part2.js";
import { requireValue, deepFreeze, resourcePath, scopeAllows, normalizedScopes, DATA_REPORT_RESOURCE_REQUIREMENTS, validateDataReportResources, assertJson, exact, object, DATA_REPORT_GRAPH_REQUIREMENTS, prepareCompleteDataReportGraph, DataReportValidationError, dataReportGraphSaveRequirements, prepareDataReportGraphSaveDefinition, canonicalJson, prepareDataReportDraftDomain, registeredTool, int64, checkedDataReportExecutionInput, assertResourceReleaseIdentity, sha256, text, isNativeHost, matchesMcpEndpoint, prepareDataReportParentDomain, validateDataReportParentDomain, native_form_report_generated_default, validateOfflineFormReportCandidate, prepareRealSourceFormReport, realSourceFormReportSchema, prepareFormReportUpdate, buildFormReportListView, prepareFormReportMapping, allocateReportBackingField, reportStorageType, formReportBackingRules, validateCompleteFormReportSettings, checkedFormReportExecutionInput, FORM_REPORT_RESOURCE_REQUIREMENTS, REAL_SOURCE_FORM_REPORT_REQUIREMENTS, formReportSourceAppId, ProtocolError, validateFormReportDraftResources, validateFormReportStatusRepairResources, fixedFormReportSource, FORM_REPORT_STATUS_REPAIR_REQUIREMENTS, FORM_REPORT_DRAFT_REQUIREMENTS, checkScheduledWorkflowTarget, validateScheduledWorkflowResources, checkedWorkflowExecutionInput, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, SCHEDULED_WORKFLOW_NAME, validateScheduledWorkflowConstructionResources, prepareScheduledWorkflow, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, scheduledDraftContractHash, validateScheduledWorkflowDraftResources, configureScheduledWorkflowSettings, parseNativeGuidExact, validateScheduledWorkflow, validateEditedVariableBindings, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, pinnedTool, validateOfflineDashboardCandidate, checkedDashboardExecutionInput, validateOfflineDataReportCandidate, WorkflowExpressionSubmitValidator, serializeWorkflowExpression, requireFixedResource, WorkflowFormulaValidator, workflowGraphElements, WorkflowNodeContracts, WORKFLOW_EXPRESSION_RESOURCES, workflowPathValues, workflowNodeSemanticErrors, workflowDocumentReferenceErrors, buildWorkflowExpressionCatalog, enumerateWorkflowEmailReferences, createWorkflowDefinitionValidationContext, validateFinalizedApprovalDefinition, nativeWorkflowSupportedStencilTypes, nativeWorkflowGatewayWidth, nativeWorkflowDefaultNodeWidth, nativeWorkflowGatewayHeight, nativeWorkflowDefaultNodeHeight, validateApprovalWorkflow, validateFinalizedApprovalDefinitionStages } from "./main-part0.js";
import { LocalResourceCatalog, resourceDigest, canonicalReleaseJson, catalogKind, data_report_native_schema_generated_default, projectDataReportGraphUpdate, projectDataReportParent, contentHash, native_data_report_generated_default, inspectDataReportDraftBaseline, bindDataReportNativeBaseline, dataReportDraftBaselineDefinition, formReportDraftWireProjection, bytesHash, dashboard_native_schema_generated_default, native_dashboard_generated_default, isNativeDashboardSaveInput, dashboardSaveExecutionArguments, DASHBOARD_SAVE_BINDING } from "./main-part2.js";
import { decodeDataReportCarrier, parseMcpBody, decodeFormReportCarrier, encodeFormReportCarrier, renameScheduledComponentCarrier, validateScheduledComponentCarrier, encodeScheduledWorkflowSettings, decodeScheduledWorkflowSettings, encodeDashboardCandidate, encodeDataReportCarrier, workflow_native_codec_generated_default, validateApprovalComponentCarrier, normalizeApprovalComponentRead, prepareApprovalComponentRename } from "./main-part1.js";


// dist/runtime/current-resource-authority.js
async function openCurrentResourceAuthority(catalog, signal) {
  signal?.throwIfAborted();
  requireValue(catalog instanceof LocalResourceCatalog, "VerifiedResourceCatalogRequired", "catalog");
  const release = catalog.lock, releaseDirectory = catalog.releaseDirectory;
  const checkBinding2 = function() {
    return requireValue(catalog.lock === release && catalog.releaseDirectory === releaseDirectory, "MixedResourceRelease", "catalog");
  };
  const manifest = await LocalResourceCatalog.prototype.getReleaseManifest.call(catalog, signal);
  checkBinding2();
  const inventory = manifest.sourceInventory?.resources;
  requireValue(inventory, "CompleteCurrentResourcePublicationRequired", "resources");
  requireValue(manifest.resourceVersion === release.resourceVersion && manifest.source.revision === release.sourceRevision && resourceDigest(canonicalReleaseJson(manifest)) === release.manifestSha256, "MixedResourceRelease", "catalog");
  const sourceByPath = new Map(inventory.map(function(file) {
    return [file.path, file];
  }));
  return deepFreeze({ release, manifest, async read(relativePath, allowedScopes, readSignal = signal) {
    readSignal?.throwIfAborted();
    const path = resourcePath(relativePath), kind = catalogKind(path), scopes = Object.freeze([...allowedScopes]);
    requireValue(kind && scopeAllows(path, normalizedScopes(scopes)), "ResourceScopeDenied", path);
    checkBinding2();
    const source3 = sourceByPath.get(path);
    requireValue(source3, "MissingRequiredResource", path);
    const document = await LocalResourceCatalog.prototype.get.call(catalog, path, scopes, readSignal);
    readSignal?.throwIfAborted();
    checkBinding2();
    requireValue(document.relativePath === path && document.kind === kind && document.length === source3.length && Buffer.byteLength(document.content) === source3.length && document.contentHash === source3.sha256 && resourceDigest(document.content) === source3.sha256, "FixedResourceIdentityMismatch", path);
    return document;
  } });
}

// dist/runtime/data-report-resources.js
function dataReportScopes(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes) && allowedScopes.every(function(scope2) {
    return typeof scope2 === "string";
  }), "DataReportAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const [path] of DATA_REPORT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
async function dataReportResources(resourceCatalog, allowedScopes, signal) {
  const scopes = dataReportScopes(allowedScopes, signal), source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
  const resources = [];
  for (const [path, kind] of DATA_REPORT_RESOURCE_REQUIREMENTS) {
    const document = await source3.read(path, scopes, signal);
    requireValue(document.kind === kind, "DataReportResourceMetadataMismatch", path);
    resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind });
  }
  validateDataReportResources(resources);
  return deepFreeze(resources);
}
async function prepareCurrentDataReportGraph(catalog, input2, allowedScopes, signal) {
  assertJson(input2);
  const fixed = structuredClone(input2);
  exact(fixed, ["graph", "sourceConditionFields"], ["throughNodeId"], "dataReportGraphInput");
  requireValue(Array.isArray(fixed.graph?.childshapes), "InvalidDataReportGraph", "graph.childshapes");
  for (const [index, shape] of fixed.graph.childshapes.entries()) {
    const path = "graph.childshapes/".concat(index), node = object(shape, path);
    requireValue(typeof object(node.stencil, path + "/stencil").id === "string", "InvalidDataReportGraph", path + "/stencil/id");
    object(node.properties, path + "/properties");
  }
  requireValue(Object.values(object(fixed.sourceConditionFields, "sourceConditionFields")).every(function(fields) {
    return Array.isArray(fields) && fields.every(function(field) {
      return typeof field === "string";
    });
  }), "InvalidDataReportGraphSourceFields", "sourceConditionFields");
  if (fixed.throughNodeId !== void 0)
    requireValue(typeof fixed.throughNodeId === "string" && fixed.graph.childshapes.some(function(shape) {
      return shape.id === fixed.throughNodeId && shape.stencil.id !== "SequenceFlow";
    }), "InvalidDataReportGraph", "throughNodeId");
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const resources = await Promise.all(DATA_REPORT_GRAPH_REQUIREMENTS.map(async function(path) {
    const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, allowedScopes, signal);
    return { relativePath, content, contentHash: contentHash2, kind };
  }));
  signal?.throwIfAborted();
  try {
    return { valid: true, ...prepareCompleteDataReportGraph(fixed.graph, resources, fixed.sourceConditionFields, fixed.throughNodeId) };
  } catch (error2) {
    if (!(error2 instanceof DataReportValidationError))
      throw error2;
    return { valid: false, message: error2.message };
  }
}
async function prepareCurrentDataReportGraphSave(catalog, input2, allowedScopes, signal) {
  assertJson(input2);
  const fixed = deepFreeze(structuredClone(input2)), scopes = dataReportScopes(allowedScopes, signal);
  const requirements2 = dataReportGraphSaveRequirements(fixed);
  const normalized = normalizedScopes(scopes);
  for (const [path] of requirements2)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const resources = await Promise.all(requirements2.map(async function([path, expectedKind]) {
    const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, scopes, signal);
    requireValue(kind === expectedKind, "DataReportResourceMetadataMismatch", path);
    return { relativePath, content, contentHash: contentHash2, kind };
  }));
  signal?.throwIfAborted();
  const prepared2 = prepareDataReportGraphSaveDefinition(fixed, resources);
  const schema = data_report_native_schema_generated_default.Schema;
  const proposed = fixed.baseline ? projectDataReportGraphUpdate(prepared2.definition, fixed.baseline.definition, fixed.baseline.carrier, schema, fixed.schedule !== void 0) : projectDataReportParent(prepared2);
  if (!fixed.baseline && fixed.schedule === void 0) {
    delete proposed.Model.Schedules;
    delete proposed.Model.ScheduleTimes;
  }
  const detail = decodeDataReportCarrier(proposed, schema);
  const request = { applicationId: fixed.target.applicationId, componentType: "DataReport", deleteMissing: false, detail };
  return deepFreeze({
    ...prepared2,
    request,
    requestHash: contentHash(request),
    resources,
    saveSemantics: "Unconfirmed",
    nativeSubmit: false,
    formalIdentity: null
  });
}

// dist/runtime/data-report-draft.js
var json7 = function(v) {
  assertJson(v);
  return v;
};
var same10 = function(a, b) {
  return canonicalJson(json7(a)) === canonicalJson(json7(b));
};
var DATA_REPORT_DRAFT_BINDING = "codex-native-data-report-t23-draft-v1";
var dataReportDraftContractHash = contentHash({ binding: DATA_REPORT_DRAFT_BINDING, schema: native_data_report_generated_default.nativeContractHash, listStatus: 1, refresh: false });
function isNativeDataReportDraftInput(value) {
  return value?.objectKind === "DataReport" && "definition" in value && value.definition?.kind === "NativeDataReportDraftCandidate";
}
async function dataReportDraftResources(catalog, allowedScopes, signal) {
  return dataReportResources(catalog, allowedScopes, signal);
}
function prepareDataReportDraft(construction, resources) {
  assertJson(construction);
  exact(construction, construction.kind === "DataReportDraftCreate" ? ["kind", "input", "allocation", "components"] : ["kind", "input", "baselineRead", "confirmedCreate"], [], "construction");
  requireValue(construction.kind === "DataReportDraftCreate" || construction.kind === "DataReportDraftRename", "DataReportDraftConstructionInvalid", "kind");
  requireValue(construction.input.kind === (construction.kind === "DataReportDraftCreate" ? "DataReportParentCreate" : "DataReportParentRename"), "DataReportDraftConstructionInvalid", "input");
  const domain = prepareDataReportDraftDomain(construction, resources);
  requireValue(domain.source.proof === "McpListMetadata", "DataReportDraftRealSourceRequired", "source");
  let detail;
  if (construction.kind === "DataReportDraftCreate") {
    const p = construction.input.input, a = construction.allocation;
    exact(a, ["registeredToolName", "rawResponse", "responseHash"], [], "allocation");
    const raw2 = a.rawResponse, b = object(raw2.structuredContent, "allocation");
    const ids = [
      p.target.reportId,
      ...p.fieldIds,
      p.viewId,
      ...p.nodeIds.map(function(id2) {
        return id2.replace(/^s_/, "");
      }),
      ...p.flowIds.map(function(id2) {
        return id2.replace(/^s_/, "");
      }),
      ...p.selections.map(function(s) {
        return s.componentFieldId.replace(/^f_/, "");
      }),
      ...p.selections.filter(function(s) {
        return s.kind === "IdentityExpression";
      }).map(function(s) {
        return s.outputFieldId.replace(/^f_/, "");
      })
    ];
    requireValue(a.registeredToolName === registeredTool("utils_generate_ids") && raw2.isError !== true && a.responseHash === contentHash(a.rawResponse) && same10(b.result, ids) && same10(parseMcpBody({ content: raw2.content ?? [] }), ids) && new Set(ids).size === ids.length, "DataReportDraftAllocationMismatch", "allocation");
    for (const id2 of ids) {
      int64(id2);
      requireValue(id2.length >= 16 && id2 !== domain.target.applicationId && id2 !== domain.source.listId, "DataReportDraftAllocationMismatch", "ids");
    }
    const c = construction.components;
    exact(c, ["applicationId", "componentType", "rawResponse"], [], "components");
    const body = object(parseMcpBody(c.rawResponse), "components");
    requireValue(c.applicationId === p.target.applicationId && c.componentType === "DataReport" && c.rawResponse.isError !== true && body.Status === 0 && Array.isArray(body.Data), "DataReportDraftComponentsMismatch", "components");
    for (const raw3 of body.Data) {
      const entry = object(raw3, "entry");
      requireValue(entry.ID !== p.target.reportId && String(entry.Name).trim().toLowerCase() !== p.name.trim().toLowerCase(), "DataReportDraftAlreadyExists", "components");
    }
    detail = projectDataReportParent(domain);
  } else {
    const raw2 = construction.baselineRead, b = object(parseMcpBody(raw2), "baselineRead");
    requireValue(raw2.isError !== true && b.Status === 0 && same10(b.Data, construction.input.baseline.carrier), "DataReportDraftBaselineReadMismatch", "baseline");
    const normalized = inspectDataReportDraftBaseline(construction.input.baseline.carrier, data_report_native_schema_generated_default.Schema);
    bindDataReportNativeBaseline(construction.input.baseline.definition, normalized, data_report_native_schema_generated_default.Schema, true);
    detail = structuredClone(construction.input.baseline.carrier);
    detail.Model.Name = construction.input.name;
    detail.List.Title = construction.input.name;
    requireValue(!same10(detail, construction.input.baseline.carrier), "DataReportDraftRenameUnchanged", "Name");
    detail.List.IsItemPerm = domain.definition.listInfo.IsItemPerm;
  }
  const validated = construction.kind === "DataReportDraftCreate" ? decodeDataReportCarrier(detail, data_report_native_schema_generated_default.Schema) : inspectDataReportDraftBaseline(detail, data_report_native_schema_generated_default.Schema);
  requireValue(validated.Model.Status === 1 && validated.List.Status === 1 && validated.Model.Ver === 1 && (construction.kind !== "DataReportDraftCreate" || validated.Model.Settings === "{}") && detail.List.IsItemPerm === true, "DataReportDraftDefaultsMismatch", "parent");
  const request = {
    applicationId: domain.target.applicationId,
    componentType: "DataReport",
    deleteMissing: false,
    detail
  };
  return deepFreeze({
    kind: "NativeDataReportDraftCandidate",
    operation: domain.operation,
    target: domain.target,
    construction: structuredClone(construction),
    domain,
    request,
    requestHash: contentHash(request),
    wireOmissions: [
      ...domain.definition.fields.map(function(_, i) {
        return "/fields/" + i + "/IsFilter";
      }),
      ...domain.definition.views.map(function(_, i) {
        return "/views/" + i + "/Read";
      })
    ],
    saveContractHash: dataReportDraftContractHash,
    saveSemantics: "CompletedDataReportSaveAndPreservedRequest",
    formalIdentity: null,
    nativeSubmit: true
  });
}
function dataReportDraftExecutionArguments(value) {
  const input2 = checkedDataReportExecutionInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, [
    "kind",
    "formatVersion",
    "environment",
    "endpoint",
    "host",
    "pluginVersion",
    "sdkVersion",
    "protocolVersion",
    "manifestHash",
    "configurationHash",
    "parameters"
  ], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  text(pub.pluginVersion, "pluginVersion");
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && input2.target.applicationId === input2.target.listSetId && input2.target.appId === pub.parameters.appId && input2.nativeFactsHash === native_data_report_generated_default.nativeContractHash, "DataReportDraftPublicationMismatch", "publication/release");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const r of input2.resources)
    requireValue(scopeAllows(r.relativePath, scopes), "ResourceScopeDenied", r.relativePath);
  const rebuilt = prepareDataReportDraft(input2.definition.construction, input2.resources);
  requireValue(same10(rebuilt, input2.definition), "DataReportDraftCandidateMismatch", "candidate");
  return json7(rebuilt.request);
}
function dataReportDraftSaveResponse(input2, requestHash, rawResponse) {
  dataReportDraftExecutionArguments(input2);
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: {
      code: "DataReportDraftSaveNotConfirmed",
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
    if (raw2.isError !== true && b.Status === 0 && b.Data === true) {
      const t = input2.target;
      result.status = "Succeeded";
      delete result.error;
      result.receipt = {
        kind: "DataReportSaveAcknowledgement",
        source: "CompletedDataReportSaveAndPreservedRequest",
        applicationId: int64(t.applicationId),
        listSetId: int64(t.listSetId),
        appId: t.appId,
        workspaceId: t.workspaceId,
        reportId: int64(t.reportId),
        listType: 64,
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: dataReportDraftContractHash
      };
    }
  } catch {
  }
  return deepFreeze({
    result,
    dataReportDraftResponse: {
      kind: "DataReportDraftSaveResponse",
      rawResponse: structuredClone(rawResponse),
      responseHash: contentHash(rawResponse)
    }
  });
}
function validateDataReportDraftResult(input2, requestHash, result) {
  dataReportDraftExecutionArguments(input2);
  const r = result.receipt, t = input2.target;
  requireValue(result.partialReceipts.length === 0 && (!r || r.kind === "DataReportSaveAcknowledgement"), "DataReportDraftReceiptMismatch", "receipt");
  if (r?.kind === "DataReportSaveAcknowledgement")
    requireValue(r.source === "CompletedDataReportSaveAndPreservedRequest" && r.listType === 64 && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.reportId === t.reportId && r.requestHash === requestHash && r.saveContractHash === dataReportDraftContractHash, "DataReportDraftReceiptMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && r?.kind === "DataReportSaveAcknowledgement", "DataReportDraftReceiptRequired", "result");
}
function validateDataReportDraftResponse(input2, requestHash, result, response3) {
  requireValue(response3, "DataReportDraftResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = dataReportDraftSaveResponse(input2, requestHash, response3.rawResponse);
  requireValue(same10(result, rebuilt.result) && same10(response3, rebuilt.dataReportDraftResponse), "DataReportDraftResponseMismatch", "response");
  validateDataReportDraftResult(input2, requestHash, result);
}
function validateDataReportDraftParent(input2, own) {
  if (input2.operation === "Create")
    return;
  const c = input2.definition.construction;
  requireValue(c.kind === "DataReportDraftRename", "DataReportDraftOwnCreateRequired", "construction");
  const p = c.confirmedCreate;
  exact(p, ["stepKey", "attempt", "requestHash"], [], "confirmedCreate");
  text(p.stepKey, "stepKey");
  sha256(p.requestHash);
  requireValue(own && own.definition.operation === "Create" && own.definition.objectKind === "DataReport" && own.definition.stepKey === p.stepKey && own.attempt === p.attempt && own.requestHash === p.requestHash && same10(own.definition.target, input2.target) && same10(own.confirmedIds, [input2.target.reportId]), "DataReportDraftOwnCreateRequired", "parent");
  const prior = own.sourceSchema;
  requireValue(prior.kind === "NativeDataReportDraftCandidate" && prior.saveContractHash === dataReportDraftContractHash, "DataReportDraftOwnBaselineMismatch", "prior");
  requireValue(same10(c.input.baseline.definition, dataReportDraftBaselineDefinition(prior.domain, c.input.baseline.carrier, data_report_native_schema_generated_default.Schema)), "DataReportDraftOwnBaselineMismatch", "domain");
}

// dist/runtime/data-report-parent.js
deepFreeze(data_report_native_schema_generated_default);
var DATA_REPORT_PARENT_BINDING = "codex-local-data-report-parent-t23-v1";
var same11 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function renameCarrier(p, domain) {
  const carrier2 = bindDataReportNativeBaseline(p.baseline.definition, p.baseline.carrier, data_report_native_schema_generated_default.Schema, true);
  carrier2.Model.Name = domain.definition.datareport.Name;
  carrier2.List.Title = domain.definition.listInfo.Title;
  carrier2.List.IsItemPerm = domain.definition.listInfo.IsItemPerm;
  return carrier2;
}
function prepareDataReportParent(preparation, resources) {
  const domain = prepareDataReportParentDomain(preparation, resources);
  const detail = decodeDataReportCarrier(preparation.kind === "DataReportParentCreate" ? projectDataReportParent(domain) : renameCarrier(preparation, domain), data_report_native_schema_generated_default.Schema);
  const request = { applicationId: domain.target.applicationId, componentType: "DataReport", deleteMissing: false, detail };
  const unmappedDomainPaths = [
    ...domain.definition.fields.flatMap(function(f, i) {
      return Object.hasOwn(f, "IsFilter") ? ["/fields/" + i + "/IsFilter"] : [];
    }),
    ...domain.definition.views.flatMap(function(v, i) {
      return Object.hasOwn(v, "Read") ? ["/views/" + i + "/Read"] : [];
    })
  ];
  return deepFreeze({
    kind: "DataReportParentCandidate",
    operation: domain.operation,
    target: domain.target,
    construction: structuredClone(preparation),
    domain,
    request,
    requestHash: contentHash(request),
    constructionMetadata: { display: "Type0OutputColumns", wireMapping: "SupportedPropertiesWithDomainSidecar", unmappedDomainPaths },
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function validateDataReportParent(value) {
  assertJson(value);
  exact(value, ["kind", "operation", "target", "construction", "domain", "request", "requestHash", "constructionMetadata", "saveSemantics", "formalIdentity", "nativeSubmit"], [], "parent");
  object(value.domain, "domain");
  validateDataReportParentDomain(value.construction, value.domain);
  requireValue(same11(prepareDataReportParent(value.construction, value.domain.resources), value), "DataReportParentCandidateMismatch", "parent");
}

// dist/runtime/catalog-binding.js
function checkedResourceReleaseLock(value) {
  assertResourceReleaseIdentity(value);
  return deepFreeze(structuredClone(value));
}
function captureCatalogLock(resourceCatalog, changedCode, signal) {
  const original = resourceCatalog.lock, release = checkedResourceReleaseLock(original);
  const bytes = canonicalJson(release);
  const check2 = function() {
    signal?.throwIfAborted();
    requireValue(resourceCatalog.lock === original && canonicalJson(resourceCatalog.lock) === bytes, changedCode, "catalog.lock");
  };
  check2();
  return { release, check: check2 };
}

// dist/runtime/form-report-execution.js
var same12 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var FORM_REPORT_EXECUTION_BINDING = "codex-local-form-report-t22-v1";
var formReportSaveToolHash = sha256(native_form_report_generated_default.tools.appbuilder_component_save.declarationHash);
var formReportNativeFactsHash = contentHash(native_form_report_generated_default.contract);
function encodeFormReportUpdate(prepared2, baseline, schema) {
  validateOfflineFormReportCandidate(prepared2);
  return encodeValidatedUpdate(prepared2, baseline, schema);
}
function encodeRealSourceFormReportUpdate(preparation, resources) {
  requireValue(preparation.kind === "RealSourceUpdate", "ReportRealUpdateRequired", "preparation");
  return encodeValidatedUpdate(prepareRealSourceFormReport(preparation, resources), preparation.input.baseline, realSourceFormReportSchema(resources));
}
function projectFormReportBackingField(listId, field) {
  return {
    ListID: listId,
    FieldID: field.FieldID,
    FieldName: field.FieldName,
    FieldType: field.FieldType,
    FieldIndex: field.FieldIndex,
    DisplayName: field.DisplayName,
    InternalName: field.InternalName,
    Type: field.Type,
    Status: field.Status,
    IsSystem: field.IsSystem,
    IsUnique: field.IsUnique,
    Rules: canonicalJson(field.Rules)
  };
}
function encodeValidatedUpdate(prepared2, baseline, schema) {
  requireValue(prepared2.operation === "Update" && prepared2.baseline, "ReportUpdateBaselineRequired", "prepared");
  const d = decodeFormReportCarrier(baseline, schema), prior = prepared2.baseline.definition;
  object(prior, "baseline/definition");
  object(prior.formreport, "baseline/formreport");
  object(prior.listInfo, "baseline/listInfo");
  requireValue(Array.isArray(prepared2.diff) && Array.isArray(prior.fields) && Array.isArray(prior.views), "ReportUpdateBaselineRequired", "baseline/diff/children");
  requireValue(canonicalJson(d.Model) === canonicalJson(prior.formreport) && d.List.ListID === prior.listInfo.ListID && d.List.Title === prior.listInfo.Title && d.List.Description === prior.listInfo.Description, "ReportNativeBaselineMismatch", "Model/List");
  requireValue(d.Fields.length === prior.fields.length, "ReportNativeChildMismatch", "Fields");
  const appendsFields = prepared2.definition.fields.length > prior.fields.length;
  for (const original of prior.fields) {
    const matches = d.Fields.filter(function(f) {
      return f.FieldID === original.FieldID;
    });
    requireValue(matches.length === 1, "ReportNativeChildMismatch", "Fields/FieldID");
    const field = matches[0];
    for (const key of ["FieldName", "FieldType", "InternalName", "Type", "DisplayName"])
      requireValue(field[key] === original[key], "ReportNativeBaselineMismatch", "Fields/" + original.FieldID + "/" + key);
    if (appendsFields)
      requireValue(field.FieldIndex === original.FieldIndex, "ReportNativeBaselineMismatch", "Fields/" + original.FieldID + "/FieldIndex");
    requireValue(canonicalJson(JSON.parse(text(field.Rules, "Fields/Rules"))) === canonicalJson(original.Rules), "ReportNativeBaselineMismatch", "Fields/Rules");
  }
  for (const original of prior.views) {
    const matches = d.Layouts.filter(function(v) {
      return v.LayoutID === original.LayoutID;
    });
    requireValue(matches.length === 1 && matches[0].Type === original.Type && matches[0].Title === original.Title, "ReportNativeBaselineMismatch", "Layouts/" + original.LayoutID);
  }
  let settingsChanged = false;
  for (const diff of prepared2.diff) {
    object(diff, "diff");
    text(diff.path, "diff/path");
    if (diff.path === "/formreport/Settings") {
      settingsChanged = true;
      continue;
    }
    const property = /^\/fields\/(\d+)\/(Rules|Type)$/.exec(diff.path);
    if (property) {
      const original = prior.fields[Number(property[1])], field2 = d.Fields.find(function(f) {
        return f.FieldID === original.FieldID;
      });
      requireValue(field2, "ReportNativeChildMismatch", diff.path);
      if (property[2] === "Rules")
        field2.Rules = canonicalJson(diff.after);
      else
        field2.Type = text(diff.after, diff.path);
      continue;
    }
    if (/^\/formreport\/Settings\/Fields\/\d+$/.test(diff.path)) {
      settingsChanged = true;
      continue;
    }
    const appendedField = /^\/fields\/(\d+)$/.exec(diff.path);
    if (appendedField) {
      const index = Number(appendedField[1]), field2 = prepared2.definition.fields[index];
      requireValue(field2 && index === d.Fields.length && !d.Layouts.some(function(layout) {
        return layout.LayoutID === field2.FieldID;
      }), "ReportNativeChildMismatch", diff.path);
      d.Fields.push(projectFormReportBackingField(prior.listInfo.ListID, field2));
      continue;
    }
    const model = /^\/formreport\/(Name|Description)$/.exec(diff.path), list = /^\/listInfo\/(Title|Description)$/.exec(diff.path);
    const field = /^\/fields\/(\d+)\/DisplayName$/.exec(diff.path), view = /^\/views\/(\d+)\/Title$/.exec(diff.path);
    const label2 = /^\/formreport\/Settings\/Fields\/(\d+)\/Label$/.exec(diff.path);
    if (model?.[1] === "Description" || list?.[1] === "Description")
      requireValue(typeof diff.after === "string", "InvalidString", "diff/after");
    else
      text(diff.after, "diff/after");
    let carrier2, key;
    if (label2) {
      settingsChanged = true;
      continue;
    }
    if (model) {
      carrier2 = d.Model;
      key = model[1];
    } else if (list) {
      carrier2 = d.List;
      key = list[1];
    } else if (field || view) {
      const index = Number((field ?? view)[1]), originals = field ? prior.fields : prior.views;
      const original = object(originals[index], "baseline/child");
      const idKey = field ? "FieldID" : "LayoutID", entries = field ? d.Fields : d.Layouts;
      const matches = entries.filter(function(v) {
        return v[idKey] === original[idKey];
      });
      requireValue(matches.length === 1, "ReportNativeChildMismatch", diff.path);
      carrier2 = matches[0];
      key = field ? "DisplayName" : "Title";
    } else {
      requireValue(false, "ReportNativeEditNotExpressible", diff.path);
    }
    requireValue(canonicalJson(carrier2[key]) === canonicalJson(diff.before), "ReportNativeBaselineMismatch", diff.path);
    carrier2[key] = diff.after;
  }
  if (settingsChanged)
    d.Model.Settings = prepared2.definition.formreport.Settings;
  return encodeFormReportCarrier(d, schema);
}
function prepareNativeFormReportUpdate(prepared2, baseline) {
  return packageFormReportUpdate(prepared2.target, baseline, encodeFormReportUpdate(prepared2, baseline, native_form_report_generated_default.contract.Schema));
}
function prepareScopedFormReportUpdate(input2, baseline) {
  requireValue(input2.source.proof === "McpSavedApprovalMetadata", "ReportRealSourceBindingMismatch", "source");
  const prepared2 = prepareFormReportUpdate(input2);
  const detail = encodeValidatedUpdate(prepared2, baseline, native_form_report_generated_default.contract.Schema);
  return { prepared: prepared2, candidate: packageFormReportUpdate(prepared2.target, baseline, detail) };
}
function prepareScopedFormReportViews(target2, baseline, inputs2, layoutIds, resources) {
  requireValue(inputs2.length > 0 && inputs2.length === layoutIds.length, "ReportLayoutAllocationMismatch", "layouts");
  const report = { ...baseline, Layouts: [...baseline.Layouts] };
  const prepared2 = inputs2.map(function(input2, index) {
    const view = buildFormReportListView(report, input2, layoutIds[index], resources);
    report.Layouts.push({
      ListID: target2.reportId,
      LayoutID: view.LayoutID,
      Type: view.Type,
      Title: view.Title,
      LayoutView: JSON.stringify(view.LayoutView),
      Ext1: JSON.stringify(view.Ext1),
      IsDefault: false,
      IsItemPerm: false
    });
    return view;
  });
  const detail = encodeFormReportCarrier(report, native_form_report_generated_default.contract.Schema);
  return { prepared: prepared2, candidate: packageFormReportUpdate(target2, baseline, detail) };
}
function appendColumnMappings(report, selections, context2) {
  const { source: source3, resources, fieldIds } = context2;
  requireValue(source3.proof === "McpSavedApprovalMetadata" && source3.identity.key === report.Model.DefKey && selections.length === fieldIds.length, "ReportRealSourceBindingMismatch", "appendMappings");
  const settings = JSON.parse(report.Model.Settings);
  const paths = [];
  if (settings.Filters === null) {
    delete settings.Filters;
    paths.push("/Model/Settings/Filters");
  }
  for (const [index, field] of settings.Fields.entries()) {
    const path = "/Model/Settings/Fields/" + index;
    requireValue(field && typeof field === "object" && !Array.isArray(field), "ReportSettingsInvalid", path);
    if (field.Attr === null) {
      delete field.Attr;
      paths.push(path + "/Attr");
    }
    if (!Object.hasOwn(field, "Error")) {
      field.Error = {};
      paths.push(path + "/Error");
    }
    requireValue(typeof field.Label === "string", "ReportSettingsInvalid", path + "/Label");
  }
  for (const [i, selection] of selections.entries()) {
    const entry = prepareFormReportMapping(selection, source3, { resources });
    requireValue(entry.Key !== "RequestTitle" && (!entry.PropName || settings.SubListID === "vlist_" + entry.ID), "ReportMappingOutsideScope", "appendMappings");
    requireValue(!settings.Fields.some(function(old) {
      return old.Key === entry.Key || old.Label.toLowerCase() === entry.Label.toLowerCase();
    }) && !report.Fields.some(function(old) {
      return old.InternalName === entry.Key || text(old.DisplayName, "DisplayName").toLowerCase() === entry.Label.toLowerCase();
    }), "DuplicateReportMapping", "appendMappings");
    const field = allocateReportBackingField(function() {
      return fieldIds[i];
    }, {
      internalName: entry.Key,
      displayName: entry.Label,
      type: entry.L_Type,
      fieldType: reportStorageType(entry.L_Type, false),
      rules: formReportBackingRules(entry, entry.L_Type)
    }, report.Fields);
    paths.push("/Model/Settings/Fields/" + settings.Fields.length, "/Fields/" + report.Fields.length);
    settings.Fields.push(entry);
    report.Fields.push(projectFormReportBackingField(report.Model.ID, field));
  }
  const validation = validateCompleteFormReportSettings(settings, resources);
  requireValue(validation.valid, "ReportSettingsInvalid", "/Model/Settings" + (validation.issues[0]?.path ?? ""));
  report.Model.Settings = JSON.stringify(settings);
  return paths;
}
function prepareScopedFormReportViewColumns(target2, baseline, input2, resources, context2) {
  exact(input2, ["viewId", "columnFieldIds"], ["title", "appendMappings", "restoreImplicit"], "updateListView");
  requireValue(Array.isArray(input2.columnFieldIds), "ReportViewColumnsInvalid", "columnFieldIds");
  const index = baseline.Layouts.findIndex(function(view2) {
    return view2.LayoutID === input2.viewId;
  });
  requireValue(index >= 0 && baseline.Layouts.filter(function(view2) {
    return view2.LayoutID === input2.viewId;
  }).length === 1, "ReportViewMissing", "viewId");
  const view = baseline.Layouts[index];
  requireValue(Number(view.Type) === 0, "ReportViewTypeInvalid", "viewId");
  const original = view.LayoutView == null || view.LayoutView === "" ? {} : object(JSON.parse(text(view.LayoutView, "Layouts/LayoutView")), "Layouts/LayoutView");
  const report = structuredClone(baseline);
  const changedPaths = ["/Layouts/" + index + "/LayoutView/layout"];
  const columnFieldIds = [...input2.columnFieldIds];
  if (input2.restoreImplicit !== void 0) {
    requireValue(input2.restoreImplicit === true && !columnFieldIds.length && input2.appendMappings === void 0 && input2.title === void 0 && Array.isArray(original.layout), "ReportImplicitRestoreInvalid", "restoreImplicit");
    delete original.layout;
  } else {
    if (input2.appendMappings !== void 0) {
      requireValue(context2 && Array.isArray(input2.appendMappings) && input2.appendMappings.length > 0, "ReportMappingsInvalid", "appendMappings");
      changedPaths.push(...appendColumnMappings(report, input2.appendMappings, context2));
      columnFieldIds.push(...context2.fieldIds);
    }
    const built = buildFormReportListView(report, { title: "__column_validation__", columnFieldIds }, "9223372036854775807", resources);
    const existing = Array.isArray(original.layout) ? original.layout.map(function(c) {
      return object(c, "column");
    }) : [];
    const layout = object(built.LayoutView, "LayoutView");
    original.layout = layout.layout.map(function(column, i) {
      const fresh = object(column, "column");
      const prior = existing.find(function(c) {
        return c.FieldID === fresh.FieldID;
      });
      return prior ? { ...prior, Order: i + 1, Show: true } : fresh;
    });
  }
  const layouts = report.Layouts;
  const title = input2.title === void 0 ? void 0 : text(input2.title, "title").trim();
  if (title !== void 0)
    requireValue(title && !layouts.some(function(other, i) {
      return i !== index && String(other.Title ?? "").trim().toLowerCase() === title.toLowerCase();
    }), "ReportViewTitleInvalid", "title");
  layouts[index] = { ...view, ...title !== void 0 ? { Title: title } : {}, LayoutView: JSON.stringify(original) };
  if (title !== void 0)
    changedPaths.push("/Layouts/" + index + "/Title");
  const detail = encodeFormReportCarrier(report, native_form_report_generated_default.contract.Schema);
  return { changedPaths, prepared: { viewId: input2.viewId, columnFieldIds }, candidate: packageFormReportUpdate(target2, baseline, detail) };
}
function packageFormReportUpdate(target2, baseline, detail) {
  const request = { applicationId: target2.applicationId, componentType: "FormNewReport", deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeFormReportUpdateCandidate",
    operation: "Update",
    target: structuredClone(target2),
    baseline: structuredClone(baseline),
    request,
    requestHash: contentHash(request),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function formReportExecutionArguments(value) {
  const input2 = checkedFormReportExecutionInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && input2.nativeFactsHash === formReportNativeFactsHash, "ReportExecutionPublicationMismatch", "publication/release/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const [path] of FORM_REPORT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  const rebuilt = prepareNativeFormReportUpdate(input2.preparation, input2.definition.baseline);
  requireValue(same12(rebuilt, input2.definition), "ReportNativeCandidateMismatch", "definition");
  return rebuilt.request;
}
function formReportSimulationResponse(rawResponse) {
  assertJson(rawResponse);
  const b = object(rawResponse, "response");
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "FormReportIdentityReceiptUnconfirmed", paths: [], source: "Transport", disposition: "manual" },
    ...typeof b.Status === "number" || typeof b.Status === "string" ? { actualStatus: b.Status } : {}
  };
  return deepFreeze({ result, formReportResponse: { kind: "FormReportSimulationResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
function validateFormReportResult(result) {
  requireValue(result.status !== "Succeeded" && result.receipt === void 0 && result.partialReceipts.length === 0, "FormReportIdentityReceiptUnconfirmed", "result");
}
function validateFormReportSimulationResponse(result, response3) {
  requireValue(response3, "ReportSimulationResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = formReportSimulationResponse(response3.rawResponse);
  requireValue(same12(rebuilt.result, result) && same12(rebuilt.formReportResponse, response3), "ReportSimulationResponseMismatch", "response");
}

// dist/runtime/form-report-real-source.js
var same13 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var REAL_SOURCE_FORM_REPORT_BINDING = "codex-local-form-report-t22-real-source-v1";
var realSourceFormReportFactsHash = formReportNativeFactsHash;
function prepareNativeRealSourceFormReport(preparation, resources) {
  const domain = prepareRealSourceFormReport(preparation, resources), schema = realSourceFormReportSchema(resources), d = domain.definition;
  let detail;
  if (preparation.kind === "RealSourceUpdate")
    detail = encodeRealSourceFormReportUpdate(preparation, resources);
  else
    detail = encodeFormReportCarrier({
      Model: structuredClone(d.formreport),
      List: { ...structuredClone(d.listInfo), LayoutView: canonicalJson(d.listInfo.LayoutView) },
      Fields: d.fields.map(function(field) {
        return projectFormReportBackingField(d.listInfo.ListID, field);
      }),
      Layouts: d.views.map(function(v) {
        return {
          ListID: d.listInfo.ListID,
          LayoutID: v.LayoutID,
          Type: v.Type,
          Title: v.Title,
          LayoutView: canonicalJson(v.LayoutView),
          Ext1: canonicalJson(v.Ext1),
          IsDefault: v.IsDefault,
          IsItemPerm: v.IsItemPerm
        };
      })
    }, schema);
  const request = { applicationId: domain.target.applicationId, componentType: "FormNewReport", deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeRealSourceFormReportCandidate",
    operation: domain.operation,
    target: structuredClone(domain.target),
    source: domain.source,
    domain,
    request,
    requestHash: contentHash(request),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false,
    baselineAuthority: preparation.kind === "RealSourceUpdate" ? "LocalPreparedParent" : "None",
    nativeBaselineRead: false,
    unmappedDomainProperties: ["fields.IsFilter", "views.Read"]
  });
}
function anyFormReportExecutionArguments(value) {
  if (value.definition.kind === "NativeFormReportUpdateCandidate")
    return formReportExecutionArguments(value);
  const input2 = checkedFormReportExecutionInput(value);
  checkedResourceReleaseLock(input2.resourceRelease);
  requireValue(input2.definition.kind === "NativeRealSourceFormReportCandidate" && input2.preparation.kind !== "FormReportCandidate", "ReportRealExecutionMismatch", "input");
  const pub = input2.publication;
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && input2.nativeFactsHash === realSourceFormReportFactsHash, "ReportRealPublicationMismatch", "publication/release/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const [path] of REAL_SOURCE_FORM_REPORT_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  const createInput = input2.preparation.kind === "RealSourceCreate" ? input2.preparation.input : input2.preparation.input.createInput;
  requireValue(pub.parameters.appId === formReportSourceAppId(input2.resources, createInput.sourceMetadata), "ReportRealPublicationMismatch", "source/AppId");
  const rebuilt = prepareNativeRealSourceFormReport(input2.preparation, input2.resources);
  requireValue(same13(rebuilt, input2.definition), "ReportRealCandidateMismatch", "definition");
  return rebuilt.request;
}

// dist/runtime/form-report-draft.js
var json8 = function(value) {
  assertJson(value);
  return value;
};
var same14 = function(a, b) {
  return canonicalJson(json8(a)) === canonicalJson(json8(b));
};
var FormReportParentStatusError = class extends ProtocolError {
  expectedStatus;
  actualStatus;
  constructor(expectedStatus, actual) {
    super("ReportDraftParentMismatch", "/List/Status");
    this.expectedStatus = expectedStatus;
    this.actualStatus = typeof actual === "number" || typeof actual === "string" && /^[0-9]{1,10}$/.test(actual) ? actual : null;
  }
};
var FORM_REPORT_DRAFT_BINDING = "codex-native-form-report-t22-draft-v1";
var FORM_REPORT_STATUS_REPAIR_BINDING = "codex-native-form-report-t22-status-repair-v1";
var formReportStatusRepairContractHash = contentHash({ binding: FORM_REPORT_STATUS_REPAIR_BINDING, schema: realSourceFormReportFactsHash, fromStatus: 0, toStatus: 1 });
var isFormReportNativeBinding = function(binding) {
  return [FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING].includes(binding);
};
var formReportNativeBinding = function(input2) {
  return input2.preparation.kind === "FormReportStatusRepair" ? FORM_REPORT_STATUS_REPAIR_BINDING : FORM_REPORT_DRAFT_BINDING;
};
var formReportDraftContractHash = contentHash({ binding: FORM_REPORT_DRAFT_BINDING, schema: realSourceFormReportFactsHash, listStatus: 0, listItemPermissions: true });
function isNativeFormReportDraftInput(input2) {
  return input2?.objectKind === "FormReport" && "formReportDraftContractHash" in input2 && (input2.formReportDraftContractHash === formReportDraftContractHash || input2.formReportDraftContractHash === formReportStatusRepairContractHash);
}
function publication(pub) {
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "value");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && matchesMcpEndpoint(pub) && isNativeHost(pub.host) && Number.isInteger(pub.parameters.appId) && pub.parameters.appId > 0 && pub.parameters.appId <= 999 && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0", "ReportDraftPublicationMismatch", "publication");
}
function validateFormReportDraftAllocation(a, ids) {
  exact(a, ["registeredToolName", "rawResponse", "responseHash"], [], "allocation");
  requireValue(a.registeredToolName === registeredTool("utils_generate_ids") && a.responseHash === contentHash(a.rawResponse), "ReportDraftAllocationMismatch", "allocation");
  const raw2 = a.rawResponse, b = object(raw2.structuredContent, "allocation");
  requireValue(raw2.isError !== true && same14(b.result, ids) && ids.length > 0 && new Set(ids).size === ids.length && same14(parseMcpBody({ content: raw2.content ?? [] }), ids), "ReportDraftAllocationMismatch", "ids");
  for (const id2 of ids) {
    int64(id2);
    requireValue(id2.length >= 16, "ReportDraftAllocationMismatch", "ids");
  }
}
function validateParent(detail, target2, source3, resources, status = 0) {
  const model = object(detail.Model, "Model"), list = object(detail.List, "List");
  for (const [valid, path] of [
    [model.ID === target2.reportId, "/Model/ID"],
    [list.ListID === target2.reportId, "/List/ListID"],
    [list.Type === 32 || list.Type === "32", "/List/Type"],
    [model.DefKey === source3.identity.key, "/Model/DefKey"],
    [model.Name === list.Title, "/Model/Name"],
    [list.IsItemPerm === true, "/List/IsItemPerm"]
  ])
    requireValue(valid, "ReportDraftParentMismatch", path);
  if (list.Status !== status && list.Status !== String(status))
    throw new FormReportParentStatusError(status, list.Status);
  text(model.Name, "value");
  const settings = object(JSON.parse(text(model.Settings, "Settings")), "Settings");
  requireValue(Array.isArray(settings.Fields) && settings.Fields.length > 0 && typeof settings.SubListID === "string", "ReportDraftMappingMismatch", "Settings");
  const mappings = settings.Fields.map(function(raw2) {
    return object(raw2, "mapping");
  });
  const required3 = resources.filter(function(r) {
    return FORM_REPORT_RESOURCE_REQUIREMENTS.some(function([path]) {
      return path === r.relativePath;
    });
  });
  const keys2 = /* @__PURE__ */ new Set();
  for (const m of mappings) {
    const expected = prepareFormReportMapping(m.IsSystem ? { kind: "System", key: m.Key, label: String(m.Label) } : { kind: "Variable", variableId: String(m.ID), label: String(m.Label), ...m.PropName ? { childId: String(m.PropName) } : {} }, source3, { resources: required3 });
    requireValue(!keys2.has(String(m.Key)) && Object.entries(expected).every(function([key, value]) {
      return same14(m[key], value);
    }), "ReportDraftMappingMismatch", "Settings/Fields");
    keys2.add(String(m.Key));
  }
  requireValue(mappings.some(function(m) {
    return m.Key === "FormID" && m.ID === "FormID" && m.IsSystem === true && m.Required === true;
  }), "ReportDraftMappingMismatch", "Settings/Fields");
  requireValue(Array.isArray(detail.Fields) && detail.Fields.length > 0 && Array.isArray(detail.Layouts) && detail.Layouts.length > 0, "ReportDraftChildrenRequired", "children");
  const ids = /* @__PURE__ */ new Set([target2.reportId]), names = /* @__PURE__ */ new Set();
  for (const f of detail.Fields) {
    object(f, "field");
    const id2 = int64(f.FieldID);
    text(f.InternalName, "value");
    requireValue(f.ListID === target2.reportId && !ids.has(id2) && !names.has(String(f.InternalName)), "ReportDraftChildMismatch", "Fields");
    ids.add(id2);
    names.add(String(f.InternalName));
  }
  for (const m of mappings) {
    const matches = detail.Fields.filter(function(f) {
      return f.InternalName === m.Key;
    });
    requireValue(matches.length === 1 && matches[0].DisplayName === m.Label && matches[0].Type === m.L_Type && matches[0].FieldType === reportStorageType(String(m.L_Type), false), "ReportDraftBackingMismatch", "Fields");
  }
  const title = detail.Fields.filter(function(f) {
    return f.InternalName === "RequestTitle";
  });
  requireValue(title.length === 1 && title[0].FieldName === "Title" && title[0].Type === "input" && title[0].FieldType === "Text" && title[0].IsSystem === true, "ReportDraftBackingMismatch", "Title");
  for (const v of detail.Layouts) {
    object(v, "layout");
    const id2 = int64(v.LayoutID);
    requireValue(v.ListID === target2.reportId && !ids.has(id2) && v.IsItemPerm === false, "ReportDraftChildMismatch", "Layouts");
    ids.add(id2);
  }
}
function prepareFormReportDraft(preparation, pub, resources) {
  assertJson(preparation);
  publication(pub);
  const repair = preparation.kind === "FormReportStatusRepair", original = validateFormReportDraftResources(repair ? validateFormReportStatusRepairResources(resources) : resources), source3 = fixedFormReportSource(original, preparation.kind === "FormReportDraftCreate" ? preparation.input.sourceMetadata : preparation.sourceMetadata), schema = realSourceFormReportSchema(original);
  exact(preparation, preparation.kind === "FormReportDraftCreate" ? ["kind", "input", "components", "allocation"] : repair ? ["kind", "target", "baseline", "baselineRead", "confirmedSaved"] : ["kind", "target", "baseline", "name", "baselineRead", "confirmedCreate"], ["sourceMetadata"], "preparation");
  requireValue(pub.parameters.appId === formReportSourceAppId(original, preparation.kind === "FormReportDraftCreate" ? preparation.input.sourceMetadata : preparation.sourceMetadata), "ReportDraftPublicationMismatch", "source/AppId");
  let target2, parent, domainSidecar;
  if (preparation.kind === "FormReportDraftCreate") {
    const base3 = prepareNativeRealSourceFormReport({ kind: "RealSourceCreate", input: preparation.input }, original);
    target2 = base3.target;
    validateFormReportDraftAllocation(preparation.allocation, [target2.reportId, ...preparation.input.fieldIds, ...base3.domain.definition.views.map(function(view) {
      return view.LayoutID;
    })]);
    const read3 = exact(preparation.components, ["applicationId", "componentType", "rawResponse"], [], "components"), raw2 = read3.rawResponse, b = object(parseMcpBody(raw2), "components");
    requireValue(read3.applicationId === target2.applicationId && read3.componentType === "FormNewReport" && raw2.isError !== true && b.Status === 0 && Array.isArray(b.Data), "ReportDraftComponentsMismatch", "components");
    for (const entry of b.Data) {
      const c = object(entry, "component");
      requireValue(c.ID !== target2.reportId && String(c.Name).trim().toLowerCase() !== preparation.input.name.trim().toLowerCase(), "ReportDraftAlreadyExists", "components");
    }
    parent = structuredClone(base3.request.detail);
    parent.List.Status = 0;
    domainSidecar = structuredClone(base3.domain);
    domainSidecar.definition.listInfo.Status = 0;
    domainSidecar.diff = [{ path: "/FormReport", after: domainSidecar.definition }];
    parent.Fields.forEach(function(f, i) {
      f.IsFilter = domainSidecar.definition.fields[i].IsFilter;
    });
    parent.Layouts.forEach(function(v, i) {
      v.Read = domainSidecar.definition.views[i].Read;
    });
  } else {
    requireValue(preparation.kind === "FormReportDraftRename" || preparation.kind === "FormReportStatusRepair", "ReportDraftPreparationMismatch", "kind");
    target2 = preparation.target;
    const raw2 = preparation.baselineRead, b = object(parseMcpBody(raw2), "baselineRead");
    requireValue(raw2.isError !== true && b.Status === 0 && same14(b.Data, preparation.baseline), "ReportDraftBaselineReadMismatch", "baseline");
    exact(target2, ["applicationId", "listSetId", "reportId"], [], "target");
    requireValue(target2.applicationId === source3.identity.applicationId && target2.listSetId === source3.identity.listSetId, "ReportDraftSourceMismatch", "target");
    int64(target2.reportId);
    parent = structuredClone(preparation.baseline);
    validateParent(parent, target2, source3, original);
    if (preparation.kind === "FormReportStatusRepair") {
      parent.List.Status = typeof preparation.baseline.List.Status === "string" ? "1" : 1;
      requireValue(same14({ ...parent, List: { ...parent.List, Status: preparation.baseline.List.Status } }, preparation.baseline), "ReportRepairChangeOutsideScope", "parent");
    } else {
      text(preparation.name, "Name");
      requireValue(preparation.name !== parent.Model.Name, "ReportDraftRenameUnchanged", "Name");
      parent.Model.Name = preparation.name;
      parent.List.Title = preparation.name;
      requireValue(same14({ ...parent, Model: { ...parent.Model, Name: preparation.baseline.Model.Name }, List: { ...parent.List, Title: preparation.baseline.List.Title } }, preparation.baseline), "ReportDraftChangeOutsideScope", "parent");
    }
  }
  const projection2 = formReportDraftWireProjection(parent, schema, preparation.kind === "FormReportDraftCreate" ? "Create" : "Update");
  validateParent(projection2.detail, target2, source3, original, repair ? 1 : 0);
  const request = { applicationId: target2.applicationId, componentType: "FormNewReport", deleteMissing: false, detail: projection2.detail };
  return deepFreeze({
    kind: "NativeFormReportDraftCandidate",
    operation: preparation.kind === "FormReportDraftCreate" ? "Create" : "Update",
    target: structuredClone(target2),
    source: source3,
    request,
    ...domainSidecar ? { domainSidecar } : {},
    wireOmissions: projection2.omissions,
    requestHash: contentHash(request),
    saveSemantics: "CompletedFormReportSaveAndPreservedRequest",
    nativeSubmit: true,
    saveContractHash: repair ? formReportStatusRepairContractHash : formReportDraftContractHash
  });
}
function formReportDraftExecutionArguments(value) {
  const input2 = checkedFormReportExecutionInput(value), scopes = normalizedScopes(input2.allowedScopes);
  const repair = input2.preparation.kind === "FormReportStatusRepair";
  checkedResourceReleaseLock(input2.resourceRelease);
  for (const [path] of repair ? FORM_REPORT_STATUS_REPAIR_REQUIREMENTS : FORM_REPORT_DRAFT_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  requireValue(input2.nativeFactsHash === realSourceFormReportFactsHash && input2.formReportDraftContractHash === (repair ? formReportStatusRepairContractHash : formReportDraftContractHash), "ReportDraftReleaseMismatch", "release");
  const rebuilt = prepareFormReportDraft(input2.preparation, input2.publication, input2.resources);
  const { kind: _kind, workspaceId: _workspace, appId: _app, ...target2 } = input2.target;
  requireValue(same14(rebuilt, input2.definition) && same14(rebuilt.target, target2), "ReportDraftCandidateMismatch", "candidate");
  return json8(rebuilt.request);
}
function formReportDraftSaveResponse(input2, requestHash, rawResponse) {
  formReportDraftExecutionArguments(input2);
  const result = { status: "Unknown", partialReceipts: [], error: { code: "FormReportDraftSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" } };
  try {
    const raw2 = rawResponse, b = object(parseMcpBody(raw2), "response");
    if (typeof b.Status === "number" || typeof b.Status === "string")
      result.actualStatus = b.Status;
    exact(b, ["Status"], ["Data", "Message", "TotalCount", "Receipt", "PartialReceipts"], "response");
    if (raw2.isError !== true && b.Status === 0 && (b.Data === void 0 || b.Data === true) && b.Receipt === void 0 && (b.PartialReceipts === void 0 || Array.isArray(b.PartialReceipts) && b.PartialReceipts.length === 0)) {
      result.status = "Succeeded";
      delete result.error;
      const t = input2.target;
      result.receipt = {
        kind: "FormReportSaveAcknowledgement",
        source: "CompletedFormReportSaveAndPreservedRequest",
        applicationId: t.applicationId,
        listSetId: t.listSetId,
        appId: t.appId,
        workspaceId: t.workspaceId,
        reportId: t.reportId,
        listType: 32,
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: input2.formReportDraftContractHash
      };
    }
  } catch {
  }
  const formReportDraftResponse = { kind: "FormReportDraftSaveResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
  return { result, formReportDraftResponse };
}
function validateFormReportDraftResult(input2, requestHash, result) {
  formReportDraftExecutionArguments(input2);
  const r = result.receipt, t = input2.target;
  requireValue(result.partialReceipts.length === 0 && (!r || r.kind === "FormReportSaveAcknowledgement"), "ReportDraftReceiptMismatch", "receipt");
  if (r?.kind === "FormReportSaveAcknowledgement")
    requireValue(r.source === "CompletedFormReportSaveAndPreservedRequest" && r.applicationId === t.applicationId && r.listSetId === t.listSetId && r.reportId === t.reportId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.listType === 32 && r.requestHash === requestHash && r.saveContractHash === input2.formReportDraftContractHash, "ReportDraftReceiptMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && r?.kind === "FormReportSaveAcknowledgement", "ReportDraftReceiptRequired", "result");
}
function validateFormReportDraftResponse(input2, requestHash, result, response3) {
  requireValue(response3, "ReportDraftResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = formReportDraftSaveResponse(input2, requestHash, response3.rawResponse);
  requireValue(same14(result, rebuilt.result) && same14(response3, rebuilt.formReportDraftResponse), "ReportDraftResponseMismatch", "response");
  validateFormReportDraftResult(input2, requestHash, result);
}
function validateFormReportDraftParent(input2, own) {
  if (input2.operation === "Create")
    return;
  if (input2.preparation.kind === "FormReportStatusRepair") {
    const p2 = input2.preparation.confirmedSaved;
    exact(p2, ["stepKey", "attempt", "requestHash"], [], "parent");
    text(p2.stepKey, "value");
    sha256(p2.requestHash);
    requireValue(Number.isInteger(p2.attempt) && p2.attempt > 0 && own && own.definition.operation === "Update" && own.definition.objectKind === "FormReport" && own.definition.stepKey === p2.stepKey && own.attempt === p2.attempt && own.requestHash === p2.requestHash && same14(own.definition.target, input2.target) && same14(own.confirmedIds, [input2.target.reportId]), "ReportRepairOwnSavedRequired", "parent");
    const prior2 = own.sourceSchema;
    requireValue(prior2.kind === "NativeFormReportDraftCandidate" && prior2.saveContractHash === formReportDraftContractHash && same14(prior2.request.detail, input2.preparation.baseline), "ReportRepairOwnBaselineMismatch", "baseline");
    return;
  }
  requireValue(input2.preparation.kind === "FormReportDraftRename", "ReportDraftOwnCreateRequired", "preparation");
  const p = input2.preparation.confirmedCreate;
  exact(p, ["stepKey", "attempt", "requestHash"], [], "parent");
  text(p.stepKey, "value");
  sha256(p.requestHash);
  requireValue(Number.isInteger(p.attempt) && p.attempt > 0, "ReportDraftOwnCreateRequired", "attempt");
  requireValue(own && own.definition.operation === "Create" && own.definition.objectKind === "FormReport" && own.definition.stepKey === p.stepKey && own.attempt === p.attempt && own.requestHash === p.requestHash && same14(own.definition.target, input2.target) && same14(own.confirmedIds, [input2.target.reportId]) && object(own.sourceSchema, "sourceSchema").kind === "NativeFormReportDraftCandidate", "ReportDraftOwnCreateRequired", "parent");
  const prior = own.sourceSchema, b = input2.preparation.baseline;
  for (const key of ["ID", "DefKey", "Name"])
    requireValue(same14(b.Model[key], prior.request.detail.Model[key]), "ReportDraftOwnBaselineMismatch", "Model/" + key);
  requireValue(same14(b.Fields.map(function(f) {
    return f.FieldID;
  }), prior.request.detail.Fields.map(function(f) {
    return f.FieldID;
  })) && same14(b.Layouts.map(function(v) {
    return v.LayoutID;
  }), prior.request.detail.Layouts.map(function(v) {
    return v.LayoutID;
  })), "ReportDraftOwnBaselineMismatch", "children");
  requireValue(same14(JSON.parse(text(b.Model.Settings, "Settings")), JSON.parse(text(prior.request.detail.Model.Settings, "Settings"))), "ReportDraftOwnBaselineMismatch", "Settings");
}
function permitsFormReportStatusRepairSnapshots(left, right, leftRelease, rightRelease) {
  const a = left, b = right;
  if (!isNativeFormReportDraftInput(a) || !isNativeFormReportDraftInput(b))
    return false;
  const repair = a.preparation.kind === "FormReportStatusRepair" ? a : b.preparation.kind === "FormReportStatusRepair" ? b : void 0;
  const original = repair === a ? b : a;
  if (!repair || original.preparation.kind === "FormReportStatusRepair" || !same14(a.target, b.target))
    return false;
  formReportDraftExecutionArguments(a);
  formReportDraftExecutionArguments(b);
  return same14(leftRelease, a.resourceRelease) && same14(rightRelease, b.resourceRelease);
}

// dist/contracts/native-scheduled-workflow.generated.js
var pins4 = {
  "task": "T21",
  "date": "2026-11-07",
  "endpoint": "disabled:test-endpoint",
  "connector": "yeeflow_mcp",
  "applicationId": "2115949048789471233",
  "contract": {
    "Type": "ScheduleForm",
    "PayloadProperty": "detail",
    "PayloadType": "ProcessFormInfo",
    "Schema": {
      "Type": "object",
      "Properties": {
        "Category": {
          "Type": "string",
          "Format": "String"
        },
        "Name": {
          "Type": "string",
          "Format": "String"
        },
        "Key": {
          "Type": "string",
          "Format": "String",
          "Description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}."
        },
        "IsItemPerm": {
          "Type": "boolean"
        },
        "AppID": {
          "Type": "number",
          "Format": "Int32"
        },
        "ListID": {
          "Type": "string",
          "Format": "Int64"
        },
        "ProcModelID": {
          "Type": "string",
          "Format": "Int64",
          "Description": "ID generated using the Snowflake algorithm."
        },
        "Description": {
          "Type": "string",
          "Format": "String"
        },
        "Ext": {
          "Type": "string",
          "Format": "String"
        },
        "DefResourceID": {
          "Type": "string",
          "Format": "Int64"
        },
        "DefResource": {
          "Type": "string",
          "Format": "byte",
          "ContentEncoding": "base64",
          "ContentMediaType": "application/octet-stream",
          "Description": "Base64-encoded Brotli definition. Use 'utils_compress_resource' to create it and 'utils_decompress_resource' to read it."
        },
        "Status": {
          "Type": "number",
          "Format": "Int32"
        },
        "DeployedDefID": {
          "Type": "string",
          "Format": "Int64"
        },
        "WorkflowType": {
          "Type": "number",
          "Format": "Int32",
          "Description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow."
        },
        "Settings": {
          "Type": "string",
          "Format": "String"
        },
        "Deployed": {
          "Type": "boolean"
        },
        "NoRule": {
          "Type": "object",
          "Properties": {
            "Prefix": {
              "Type": "string",
              "Format": "String"
            },
            "StartIndex": {
              "Type": "number",
              "Format": "Int32"
            },
            "CustomLength": {
              "Type": "number",
              "Format": "Int32"
            },
            "AutoIncrement": {
              "Type": "number",
              "Format": "Int32"
            }
          }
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
        }
      }
    }
  },
  "contractHash": "d35c455ec1abb18fa709c15c14b72d8d98df8825d9f2ef71a612e1b25706cbe7",
  "tools": {
    "appbuilder_component_contract": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_contract(args: { componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ PayloadProperty: string | null; PayloadType: string | null; Schema: unknown; Type: string | null; }>>; };',
      "declarationHash": "b1e480d9c33e9f97f0f56c34715c841e8c60a811c63f709db163da2f09d185d5"
    },
    "appbuilder_component_list": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_list(args: { applicationId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: Array<{\n  // Component ID.\n  ID?: string;\n  // Component name.\n  Name?: string | null;\n}> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "d6aa221bb72ee8de59d7be4daeb554ce22eb8313f3c023d12a09e3abfebadee5"
    },
    "appbuilder_component_publish": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: "Workflow" | "DataReport" | "AIAgent" | "Copilot" | "CustomService"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: "Published" | "Failed" | "Unknown"; }>>; };',
      "declarationHash": "28d28325b58805819935d506ae3d679be4f96443432cfe4bf2ab5c0df637f40b"
    },
    "appbuilder_component_save": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_save(args: {\n  applicationId: string;\n  componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService";\n  deleteMissing?: boolean;\n  // Component definition. Fields must be a non-empty array for DataList, Document, FormNewReport, and DataReport.\n  detail: { [key: string]: unknown; };\n}): Promise<CallToolResult<{ Data?: boolean; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "83efc9d1e81cd459b1dc33c742a6860802cf24e774111dd093c757cad8e0c276"
    },
    "appbuilder_component_types": {
      "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_component_types(args: { [key: string]: unknown; }): Promise<CallToolResult<{ result: Array<string>; }>>; };",
      "declarationHash": "c9acc432ee7acea7e156f65d9b12ed40cc5f8a996112de99ae841caddb732989"
    },
    "appbuilder_workflow_key_check": {
      "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };",
      "declarationHash": "d16a8c2dd46febe49581da47e1817cf66bf2b3f9da4a5131699d1d536d034907"
    },
    "appbuilder_workflow_metadata_get": {
      "declaration": "declare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };",
      "declarationHash": "96d3b7f310cfe36e35349d1840bf2188f6bbb70b505c7e7a4a2f1bad2442a17a"
    },
    "appbuilder_component_get": {
      "declaration": 'declare const tools: { mcp__yeeflow_mcp__appbuilder_component_get(args: { applicationId: string; componentId: string; componentType: "ApprovalForm" | "ScheduleForm" | "Dashboard" | "DataList" | "Document" | "DataReport" | "FormNewReport" | "Knowledge" | "AIAgent" | "Copilot" | "CustomService"; }): Promise<CallToolResult<{ Data?: unknown; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };',
      "declarationHash": "eb3aaefa77542e5e4c6cd86ccfa60b908e674542cb882e2e284afa9e14213d9e"
    }
  },
  "release": {
    "formatVersion": "1.0",
    "resourceVersion": "historical-03d6b3f46d3053055451191ac7375dd98083643a96653a9d64e1e17e053ebc66",
    "packageSha256": "1809462c765493d8ca988556e1c9bf0ef208ea37e254840b8a8197058a44a38e",
    "manifestSha256": "75980dee82061c463c5788b45c81b2afe51d31ffac681aeb5f9aa74d7cb77c36",
    "sourceRevision": "4c840cdd42359875095ee1ed535ebe3546c47047",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0"
  },
  "resourceHashes": {
    "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
    "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
    "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
    "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
    "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
    "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
    "schemas/workflow/scheduled-settings/schema.json": "a9eaf441ddf8a973e2f47c83f0f6ad0a10ea44189aa82e9be6b99d182da3698a",
    "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e",
    "timezone/timezone.json": "0d2a7f903d3d7f26deb6f398e2f4a46bc41724ec109f231d9428fd89a02fbcae"
  },
  "saveSemantics": {
    "scheduledDraftOnly": "unconfirmed",
    "compressedDefinitionMapping": "unconfirmed",
    "formalIdentityReceipt": "unconfirmed",
    "scheduleEnablement": "unconfirmed",
    "definitionPublication": "separate component_publish; not authorized in T21"
  }
};
var native_scheduled_workflow_generated_default = pins4;

// dist/contracts/scheduled-workflow-construction.generated.js
var pins5 = {
  "task": "T21",
  "date": "2026-11-10",
  "endpoint": "disabled:test-endpoint",
  "contractHash": "d35c455ec1abb18fa709c15c14b72d8d98df8825d9f2ef71a612e1b25706cbe7",
  "factPath": "sdk/workflow/scheduled-construction-facts.json",
  "factDoc": "docs/plugins/shared-builder/Scheduled-workflow-construction-facts.20261110.json",
  "release": {
    "formatVersion": "1.0",
    "resourceVersion": "historical-d7ef1b68d1e530605f6ba57927cf28045101b64de2f707d45a1d08dd27745c49",
    "packageSha256": "f2a331b7ad6684f5e802197bf074410c37bc2a7cfcb9859c45dd715311079c72",
    "manifestSha256": "b5d38e1adc3d2e55691edf28b606785b6c1c98fae74620d062aee210e131a335",
    "sourceRevision": "2d9aed04e3cc14135a754f36c7737a964494d14a",
    "sdkVersion": "0.1.0",
    "protocolVersion": "1.0"
  },
  "resourceHashes": {
    "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
    "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
    "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
    "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
    "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
    "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
    "schemas/workflow/scheduled-settings/schema.json": "a9eaf441ddf8a973e2f47c83f0f6ad0a10ea44189aa82e9be6b99d182da3698a",
    "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e",
    "sdk/workflow/scheduled-construction-facts.json": "6184de43444f8e5730d1ea1fc2c5288908cb641c09c22903816a41b6bc80f728",
    "timezone/timezone.json": "0d2a7f903d3d7f26deb6f398e2f4a46bc41724ec109f231d9428fd89a02fbcae"
  }
};
var scheduled_workflow_construction_generated_default = pins5;

// dist/runtime/workflow-resource-container.js
import { brotliCompressSync, brotliDecompressSync } from "node:zlib";
var WORKFLOW_RESOURCE_MARKER = "::brotli::";
var maximum = 2e6;
function workflowResourceBytes(encoded, signal) {
  signal?.throwIfAborted();
  requireValue(typeof encoded === "string" && encoded.length > 0 && encoded.length <= 3e6 && encoded.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded), "WorkflowNativeEncoding", "DefResource");
  const bytes = Buffer.from(encoded, "base64");
  requireValue(bytes.toString("base64") === encoded, "WorkflowNativeEncoding", "DefResource");
  return bytes;
}
function compressMarkedWorkflowResource(text6, signal) {
  signal?.throwIfAborted();
  const bytes = Buffer.from(text6, "utf8");
  requireValue(bytes.length <= maximum, "WorkflowNativeResourceTooLarge", "DefResource");
  const encoded = Buffer.concat([Buffer.from(WORKFLOW_RESOURCE_MARKER, "ascii"), brotliCompressSync(bytes)]).toString("base64");
  signal?.throwIfAborted();
  return encoded;
}
function decompressMarkedWorkflowResource(encoded, signal) {
  const bytes = workflowResourceBytes(encoded, signal), marker = Buffer.from(WORKFLOW_RESOURCE_MARKER, "ascii");
  requireValue(bytes.subarray(0, marker.length).equals(marker), "WorkflowNativeMarker", "DefResource");
  const compressed = bytes.subarray(marker.length);
  const options = { info: true, maxOutputLength: maximum };
  let decoded;
  try {
    decoded = brotliDecompressSync(compressed, options);
  } catch (error2) {
    const tooLarge = error2.code === "ERR_BUFFER_TOO_LARGE";
    throw new ProtocolError(tooLarge ? "WorkflowNativeResourceTooLarge" : "WorkflowNativeBrotli", "DefResource");
  }
  requireValue(decoded.engine.bytesWritten === compressed.length, "WorkflowNativeTrailingBytes", "DefResource");
  let text6;
  try {
    text6 = new TextDecoder("utf-8", { fatal: true }).decode(decoded.buffer);
  } catch {
    throw new ProtocolError("WorkflowNativeUtf8", "DefResource");
  }
  signal?.throwIfAborted();
  return text6;
}
function readWorkflowResource(encoded, signal) {
  const bytes = workflowResourceBytes(encoded, signal);
  if (bytes.subarray(0, WORKFLOW_RESOURCE_MARKER.length).toString("ascii") === WORKFLOW_RESOURCE_MARKER)
    return { encoding: "MarkedBrotli", text: decompressMarkedWorkflowResource(encoded, signal) };
  requireValue(bytes.length <= maximum, "WorkflowNativeResourceTooLarge", "DefResource");
  let text6;
  try {
    text6 = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ProtocolError("WorkflowNativeUtf8", "DefResource");
  }
  signal?.throwIfAborted();
  return { encoding: "Base64Utf8Json", text: text6 };
}

// dist/runtime/scheduled-workflow-native-codec.js
var same15 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
deepFreeze(native_scheduled_workflow_generated_default);
var scheduledNativeContractHash = sha256(native_scheduled_workflow_generated_default.contractHash);
function validateScheduledWorkflowPublication(publication2) {
  exact(publication2, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(publication2.parameters, ["appId"], [], "parameters");
  requireValue(publication2.kind === "AppPluginPublication" && publication2.formatVersion === "1.0" && isNativeHost(publication2.host) && matchesMcpEndpoint(publication2) && publication2.sdkVersion === "0.1.0" && publication2.protocolVersion === "1.0" && Number.isInteger(publication2.parameters.appId) && publication2.parameters.appId >= 1 && publication2.parameters.appId <= 999, "ScheduledPublicationMismatch", "publication");
  text(publication2.pluginVersion, "pluginVersion");
  sha256(publication2.manifestHash);
  sha256(publication2.configurationHash);
}
function prepareNativeScheduledRename(baseline, name, target2, publication2, resources, signal) {
  signal?.throwIfAborted();
  assertJson(baseline);
  object(baseline, "baseline");
  checkScheduledWorkflowTarget(target2);
  validateScheduledWorkflowResources(resources);
  validateScheduledWorkflowPublication(publication2);
  for (const key of ["AppID", "ListID", "ProcModelID", "Name", "Key", "WorkflowType", "Settings", "DefResource", "Deployed"])
    requireValue(Object.hasOwn(baseline, key), "IncompleteScheduledCarrier", key);
  int64(baseline.ListID, "ListID");
  requireValue(baseline.AppID === publication2.parameters.appId && baseline.ProcModelID === target2.workflowId && baseline.Key === target2.key && baseline.WorkflowType === 3, "ScheduledNativeBindingMismatch", "AppID/ProcModelID/Key/WorkflowType");
  const detail = renameScheduledComponentCarrier(baseline, name, native_scheduled_workflow_generated_default.contract.Schema);
  text(detail.DefResource, "DefResource");
  requireValue(same15({ ...detail, Name: baseline.Name }, baseline), "ScheduledNativeRenameOutsideScope", "detail");
  const request = { applicationId: target2.applicationId, componentType: "ScheduleForm", deleteMissing: false, detail };
  signal?.throwIfAborted();
  return deepFreeze({
    kind: "NativeScheduledRenameCandidate",
    operation: "Rename",
    target: structuredClone(target2),
    baseline: structuredClone(baseline),
    request,
    requestHash: contentHash(request),
    opaqueDefinitionHash: bytesHash(detail.DefResource),
    settingsHash: bytesHash(detail.Settings),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
var SCHEDULED_WORKFLOW_EXECUTION_BINDING = "codex-local-scheduled-workflow-t21-v1";
var scheduledWorkflowSaveToolHash = sha256(native_scheduled_workflow_generated_default.tools.appbuilder_component_save.declarationHash);
function scheduledWorkflowExecutionArguments(input2) {
  const fixed = checkedWorkflowExecutionInput(input2), scopes = normalizedScopes(fixed.allowedScopes);
  for (const [path] of SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target2 } = fixed.target;
  const rebuilt = prepareNativeScheduledRename(fixed.preparation.baseline, fixed.preparation.name, target2, fixed.publication, fixed.resources);
  requireValue(same15(rebuilt, fixed.definition) && fixed.nativeFactsHash === scheduledNativeContractHash, "ScheduledNativeCandidateMismatch", "definition/facts");
  return rebuilt.request;
}

// dist/runtime/scheduled-workflow-construction.js
var same16 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function validateScheduledCreateReads(reads, target2, name = SCHEDULED_WORKFLOW_NAME) {
  exact(reads, ["contract", "components", "keyCheck"], [], "reads");
  checkScheduledWorkflowTarget(target2);
  const contract3 = object(parseMcpBody(reads.contract), "contract");
  requireValue(reads.contract.isError !== true && contract3.Type === "ScheduleForm", "ScheduledCreateContractMismatch", "contract.Type");
  const components = object(parseMcpBody(reads.components), "components");
  requireValue(components.Status === 0 && Array.isArray(components.Data), "ScheduledComponentsUnavailable", "components");
  for (const item of components.Data) {
    const value = object(item, "component");
    int64(value.ID, "component/ID");
    requireValue(value.ID !== target2.workflowId && String(value.Name).trim().toLowerCase() !== name.trim().toLowerCase(), "DedicatedScheduledWorkflowAlreadyExists", "components");
  }
  const check2 = exact(parseMcpBody(reads.keyCheck), ["Exists", "Key"], [], "keyCheck");
  requireValue(check2.Key === target2.key && check2.Exists === false, "ScheduledKeyUnavailable", "keyCheck");
}
deepFreeze(scheduled_workflow_construction_generated_default);
var SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING = "codex-local-scheduled-workflow-t21-construction-v1";
var scheduledConstructionFactsHash = scheduled_workflow_construction_generated_default.contractHash;
function decodeScheduledDefinition(encoded, resources, signal) {
  validateScheduledWorkflowConstructionResources(resources);
  const decoded = object(JSON.parse(readWorkflowResource(encoded, signal).text), "definitionJson");
  assertJson(decoded);
  requireValue(decoded.workflowType === 3 && decoded.graphver === 2 && Array.isArray(decoded.pageurls) && Array.isArray(decoded.childshapes), "ScheduledDefinitionRootMismatch", "definitionJson");
  object(decoded.variables, "variables");
  for (const node of decoded.childshapes)
    object(node, "node");
  signal?.throwIfAborted();
  return deepFreeze(structuredClone(decoded));
}
function finish(operation4, target2, detail, signal) {
  validateScheduledComponentCarrier(detail, native_scheduled_workflow_generated_default.contract.Schema);
  const encoded = text(detail.DefResource, "DefResource"), settings = text(detail.Settings, "Settings");
  text(detail.Name, "Name");
  const request = { applicationId: target2.applicationId, componentType: "ScheduleForm", deleteMissing: false, detail };
  signal?.throwIfAborted();
  return deepFreeze({
    kind: "NativeScheduledConstructionCandidate",
    operation: operation4,
    target: structuredClone(target2),
    request,
    requestHash: contentHash(request),
    definitionHash: bytesHash(encoded),
    settingsHash: bytesHash(settings),
    definitionAuthority: "ProductSchemaOnly",
    nativeRootMapping: "Unconfirmed",
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function prepareNativeScheduledCreate(source3, pub, resources, signal) {
  signal?.throwIfAborted();
  assertJson(source3);
  exact(source3, ["input", "controls"], [], "source");
  exact(source3.input, ["target", "settings"], ["nodeIds", "name", "description", "definitionJson"], "input");
  checkScheduledWorkflowTarget(source3.input.target);
  validateScheduledWorkflowPublication(pub);
  exact(source3.controls, ["DefResourceID", "Status", "Deployed", "DeployedDefID"], ["ListID"], "controls");
  int64(source3.controls.DefResourceID, "DefResourceID");
  requireValue(source3.controls.DefResourceID !== source3.input.target.workflowId, "ScheduledDefinitionIdentityMismatch", "DefResourceID");
  const prepared2 = prepareScheduledWorkflow({ ...source3.input, resources: validateScheduledWorkflowConstructionResources(resources) });
  const definition = prepared2.definition;
  const encoded = compressMarkedWorkflowResource(JSON.stringify(definition.definitionJson, null, 2) + "\n", signal);
  requireValue(same16(decodeScheduledDefinition(encoded, resources, signal), definition.definitionJson), "ScheduledDefinitionRoundtripMismatch", "definitionJson");
  const detail = {
    ...structuredClone(source3.controls),
    AppID: pub.parameters.appId,
    ProcModelID: source3.input.target.workflowId,
    Name: definition.Name,
    Description: definition.Description,
    Key: source3.input.target.key,
    WorkflowType: 3,
    Settings: encodeScheduledWorkflowSettings(definition.Settings),
    DefResource: encoded
  };
  return finish("Create", source3.input.target, detail, signal);
}
function prepareNativeScheduledCarrierRename(source3, pub, resources, signal) {
  signal?.throwIfAborted();
  assertJson(source3);
  exact(source3, ["target", "baseline", "name"], [], "source");
  validateScheduledWorkflowConstructionResources(resources);
  validateScheduledWorkflowPublication(pub);
  checkScheduledWorkflowTarget(source3.target);
  object(source3.baseline, "baseline");
  text(source3.name, "Name");
  for (const k of ["AppID", "ProcModelID", "Name", "Key", "WorkflowType", "Settings", "DefResource", "Deployed"])
    requireValue(Object.hasOwn(source3.baseline, k), "IncompleteScheduledCarrier", k);
  const baseline = source3.baseline;
  requireValue(baseline.AppID === pub.parameters.appId && baseline.ProcModelID === source3.target.workflowId && baseline.Key === source3.target.key && baseline.WorkflowType === 3, "ScheduledNativeBindingMismatch", "baseline");
  validateScheduledComponentCarrier(baseline, native_scheduled_workflow_generated_default.contract.Schema);
  return finish("Rename", source3.target, { ...structuredClone(baseline), Name: source3.name }, signal);
}
function scheduledConstructionExecutionArguments(input2) {
  const fixed = checkedWorkflowExecutionInput(input2), scopes = normalizedScopes(fixed.allowedScopes);
  for (const [path] of SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  if (fixed.preparation.kind === "ScheduledCreate")
    validateScheduledCreateReads(fixed.preparation.reads, fixed.preparation.source.input.target, fixed.preparation.source.input.name);
  const rebuilt = fixed.preparation.kind === "ScheduledCreate" ? prepareNativeScheduledCreate(fixed.preparation.source, fixed.publication, fixed.resources) : prepareNativeScheduledCarrierRename(fixed.preparation.source, fixed.publication, fixed.resources);
  requireValue(same16(rebuilt.target, { applicationId: fixed.target.applicationId, workflowId: fixed.target.workflowId, key: fixed.target.key, workflowType: 3 }) && same16(rebuilt, fixed.definition) && fixed.nativeFactsHash === scheduledConstructionFactsHash, "ScheduledNativeCandidateMismatch", "definition/facts/target");
  return rebuilt.request;
}

// dist/runtime/scheduled-workflow-draft.js
var json9 = function(value) {
  assertJson(value);
  return value;
};
var same17 = function(a, b) {
  return canonicalJson(json9(a)) === canonicalJson(json9(b));
};
var SCHEDULED_WORKFLOW_DRAFT_BINDING = "codex-native-scheduled-workflow-t21-disabled-draft-v1";
function isNativeScheduledDraftInput(input2) {
  return input2?.objectKind === "Workflow" && "scheduledDraftContractHash" in input2 && input2.scheduledDraftContractHash === scheduledDraftContractHash;
}
function validateScheduledDraftAllocation(allocation, workflowId, definitionId) {
  exact(allocation, ["registeredToolName", "rawResponse", "responseHash"], [], "allocation");
  requireValue(allocation.registeredToolName === registeredTool("utils_generate_ids") && allocation.responseHash === contentHash(allocation.rawResponse), "ScheduledAllocationMismatch", "allocation");
  const raw2 = allocation.rawResponse;
  const structured = raw2.structuredContent;
  const ids = Array.isArray(structured) ? structured : object(structured, "allocation.structuredContent").result;
  requireValue(raw2.isError !== true && Array.isArray(ids) && ids.length === 2 && ids[0] === workflowId && ids[1] === definitionId && workflowId !== definitionId && workflowId !== "900000000021", "ScheduledAllocationMismatch", "ids");
  int64(workflowId, "workflowId");
  int64(definitionId, "definitionId");
  if (raw2.content !== void 0 && raw2.content.length !== 0) {
    requireValue(same17(parseMcpBody({ content: raw2.content }), ids), "ScheduledAllocationResponseMismatch", "content");
  }
}
function finish2(base3) {
  return deepFreeze({
    ...base3,
    kind: "NativeScheduledDraftCandidate",
    saveSemantics: "CompletedScheduledDraftSaveAndPreservedRequest",
    nativeSubmit: true,
    draftContractHash: scheduledDraftContractHash
  });
}
function prepareScheduledDraftCreate(source3, allocation, pub, resources, signal) {
  signal?.throwIfAborted();
  assertJson(source3);
  const construction = validateScheduledWorkflowDraftResources(resources);
  requireValue(source3.controls.Deployed === false && source3.controls.Status === 0 && source3.controls.DeployedDefID === "0", "ScheduledDisabledDraftRequired", "controls");
  validateScheduledDraftAllocation(allocation, source3.input.target.workflowId, source3.controls.DefResourceID);
  const candidate3 = prepareNativeScheduledCreate(source3, pub, construction, signal);
  return finish2(candidate3);
}
function readScheduledDraftBaseline(read3, target2, pub, existing = false) {
  validateScheduledWorkflowPublication(pub);
  checkScheduledWorkflowTarget(target2);
  const body = object(parseMcpBody(read3), "baselineRead");
  requireValue(read3.isError !== true && body.Status === 0, "ScheduledBaselineReadMismatch", "baseline");
  const b = object(body.Data, "baseline");
  assertJson(b);
  for (const k of ["AppID", "ProcModelID", "Name", "Key", "WorkflowType", "Settings", "DefResource", "DefResourceID", "Deployed"])
    requireValue(Object.hasOwn(b, k), "IncompleteScheduledCarrier", k);
  requireValue(String(b.AppID) === String(pub.parameters.appId) && b.ProcModelID === target2.workflowId && b.Key === target2.key && String(b.WorkflowType) === "3" && (existing ? typeof b.Deployed === "boolean" : b.Deployed === false), "ScheduledNativeBindingMismatch", "baseline");
  int64(b.DefResourceID, "DefResourceID");
  const schema = object(native_scheduled_workflow_generated_default.contract.Schema, "Schema"), properties2 = object(schema.Properties, "properties");
  requireValue(Object.keys(b).every(function(k) {
    return Object.hasOwn(properties2, k);
  }), "ScheduledUnknownCarrierField", "baseline");
  return { baseline: b, Name: text(b.Name, "baseline.Name"), Settings: text(b.Settings, "Settings"), DefResource: text(b.DefResource, "DefResource") };
}
function prepareScheduledDraftRename(source3, baselineRead, pub, resources, signal) {
  signal?.throwIfAborted();
  assertJson(source3);
  exact(source3, ["target", "baseline", "name"], [], "source");
  validateScheduledWorkflowDraftResources(resources);
  const { baseline: b, Name, Settings, DefResource } = readScheduledDraftBaseline(baselineRead, source3.target, pub);
  requireValue(same17(b, source3.baseline), "ScheduledBaselineReadMismatch", "baseline");
  text(source3.name, "Name");
  requireValue(source3.name !== Name, "ScheduledRenameUnchanged", "Name");
  const detail = { ...structuredClone(source3.baseline), Name: source3.name };
  requireValue(same17({ ...detail, Name }, b), "ScheduledRenameOutsideScope", "detail");
  const request = { applicationId: source3.target.applicationId, componentType: "ScheduleForm", deleteMissing: false, detail };
  signal?.throwIfAborted();
  return finish2({
    operation: "Rename",
    target: structuredClone(source3.target),
    request,
    requestHash: contentHash(request),
    definitionHash: bytesHash(DefResource),
    settingsHash: bytesHash(Settings),
    definitionAuthority: "ProductSchemaOnly",
    nativeRootMapping: "Unconfirmed",
    formalIdentity: null
  });
}
function prepareScheduledDraftEdit(input2, pub, resources, signal, existing = false) {
  signal?.throwIfAborted();
  assertJson(input2);
  exact(input2, ["target", "baselineRead"], ["name", "description", "settings", "nodes", "variables", "pageurls"], "input");
  const { target: target2, baselineRead, settings, nodes, variables, pageurls } = structuredClone(input2);
  const sources = { resources: validateScheduledWorkflowDraftResources(resources) };
  const { baseline, Name, Settings, DefResource } = readScheduledDraftBaseline(baselineRead, target2, pub, existing);
  if (existing)
    requireValue(baseline.DefResourceID !== target2.workflowId && baseline.DefResourceID !== target2.applicationId, "ScheduledDefinitionIdentityMismatch", "DefResourceID");
  if (existing && baseline.DeployedDefID !== "0") {
    int64(baseline.DeployedDefID, "DeployedDefID");
    requireValue([0, 1, 2, "0", "1", "2"].includes(baseline.Status), "ScheduledPublishedStateMismatch", "Status");
  } else
    requireValue(baseline.Deployed === false && baseline.DeployedDefID === "0" && String(baseline.Status) === "0", "ScheduledDisabledDraftRequired", "baseline");
  const name = input2.name === void 0 ? Name : text(input2.name, "Name");
  requireValue(input2.description === void 0 || typeof input2.description === "string", "InvalidDescription", "Description");
  requireValue((nodes === void 0 || Array.isArray(nodes)) && variables !== null, "InvalidScheduledGraph", "definitionJson");
  const original = decodeScheduledDefinition(DefResource, resources, signal);
  const originalSettings = decodeScheduledWorkflowSettings(Settings);
  const configured = settings === void 0 ? void 0 : configureScheduledWorkflowSettings(json9(settings), resources);
  if (configured)
    requireValue(configured.configured, configured.configured ? "" : configured.code, configured.configured ? "Settings" : configured.message);
  const newSettings = configured?.settings ?? originalSettings;
  if (configured)
    requireValue(Object.keys(originalSettings).every(function(key) {
      return ["TimeZone", "Times", "StartDate", "EndDate", "Frequency", "Interval", "Values", "IsWorkday"].includes(key);
    }), "ScheduledTriggerExtensionsUnconfirmed", "Settings");
  if (pageurls !== void 0) {
    requireValue(Array.isArray(pageurls), "InvalidWorkflowForms", "pageurls");
    requireValue(Array.isArray(original.pageurls), "InvalidWorkflowForms", "baseline.pageurls");
    const prior = new Map(original.pageurls.map(function(value) {
      const page = object(value, "baseline.pageurls");
      return [text(page.id, "baseline.pageurls.id"), page.type];
    }));
    const ids = /* @__PURE__ */ new Set();
    for (const page of pageurls) {
      const id2 = parseNativeGuidExact(text(page?.id, "pageurls.id"), "D");
      requireValue(id2 && id2 !== "00000000-0000-0000-0000-000000000000", "InvalidWorkflowFormId", page.id);
      requireValue(!ids.has(id2), "DuplicateWorkflowForm", page.id);
      ids.add(id2);
      requireValue((!prior.has(page.id) || prior.get(page.id) === page.type) && page.formdef?.pagetype === page.type, "InvalidWorkflowFormType", page.id);
      prior.delete(page.id);
    }
    requireValue(!prior.size, "WorkflowFormRemovalUnsupported", "pageurls");
  }
  const definitionJson = { ...original, pageurls: pageurls ?? original.pageurls, childshapes: nodes ?? original.childshapes, variables: variables ?? original.variables };
  validateScheduledWorkflow({
    id: target2.workflowId,
    key: target2.key,
    Name: name,
    Description: input2.description ?? String(baseline.Description ?? ""),
    workflowType: 3,
    Settings: newSettings,
    definitionJson
  }, target2, sources);
  if (variables !== void 0)
    validateEditedVariableBindings(definitionJson.pageurls, original.variables, variables);
  const detail = {
    ...baseline,
    Name: name,
    Deployed: false,
    ...input2.description === void 0 ? {} : { Description: input2.description },
    Settings: configured ? encodeScheduledWorkflowSettings(newSettings, Settings) : Settings,
    DefResource: same17(definitionJson, original) ? DefResource : compressMarkedWorkflowResource(JSON.stringify(definitionJson, null, 2) + "\n", signal)
  };
  const changedPaths = ["Name", "Description", "Settings", "DefResource"].filter(function(k) {
    return detail[k] !== baseline[k];
  }).map(function(k) {
    return "/".concat(k);
  });
  requireValue(changedPaths.length > 0, "ScheduledEditUnchanged", "definition");
  const request = { applicationId: target2.applicationId, componentType: "ScheduleForm", deleteMissing: false, detail };
  signal?.throwIfAborted();
  return deepFreeze({
    kind: "ScheduledDraftDefinitionEdit",
    operation: "Update",
    target: target2,
    changedPaths,
    request,
    requestHash: contentHash(request),
    baselineReadHash: contentHash(json9(baselineRead)),
    nativeSubmit: false
  });
}
function encodeScheduledDraftSettingsEdit(input2, pub, resources, signal) {
  const prepared2 = prepareScheduledDraftEdit(input2, pub, resources, signal);
  requireValue(same17(prepared2.changedPaths, ["/Settings"]), "ScheduledGraphWriteContractUnconfirmed", "changedPaths");
  return encodeEdit(prepared2, pub);
}
function encodeExistingSchedule(input2, pub, resources, signal) {
  const prepared2 = prepareScheduledDraftEdit(input2, pub, resources, signal, true);
  return { definition: encodeEdit(prepared2, pub), changedPaths: prepared2.changedPaths };
}
function encodeEdit(prepared2, pub) {
  const { ListID, ...detail } = prepared2.request.detail;
  requireValue(ListID === "0", "ScheduledDisabledDraftRequired", "ListID");
  const projection2 = { ...detail, AppID: pub.parameters.appId, WorkflowType: 3, Status: Number(detail.Status) };
  for (const name of ["Category", "Description", "Ext", "NoRule", "Perms"])
    if (projection2[name] === null)
      delete projection2[name];
  validateScheduledComponentCarrier(projection2, native_scheduled_workflow_generated_default.contract.Schema);
  return finish2({
    operation: "DraftEdit",
    target: prepared2.target,
    request: prepared2.request,
    requestHash: prepared2.requestHash,
    definitionHash: bytesHash(text(prepared2.request.detail.DefResource, "DefResource")),
    settingsHash: bytesHash(text(prepared2.request.detail.Settings, "Settings")),
    definitionAuthority: "ProductSchemaOnly",
    nativeRootMapping: "Unconfirmed",
    formalIdentity: null
  });
}
function scheduledDraftExecutionArguments(value) {
  const input2 = checkedWorkflowExecutionInput(value), scopes = normalizedScopes(input2.allowedScopes);
  for (const [path] of SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  let rebuilt;
  if (input2.preparation.kind === "ScheduledCreate") {
    requireValue(input2.allocation, "ScheduledAllocationRequired", "allocation");
    validateScheduledCreateReads(input2.preparation.reads, input2.preparation.source.input.target, input2.preparation.source.input.name);
    rebuilt = prepareScheduledDraftCreate(input2.preparation.source, input2.allocation, input2.publication, input2.resources);
  } else if (input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation) {
    exact(input2.preparation.changes, [], ["name", "description", "settings", "nodes", "variables", "pageurls"], "changes");
    const result = encodeExistingSchedule({
      ...input2.preparation.changes,
      target: input2.definition.target,
      baselineRead: input2.baselineRead
    }, input2.publication, input2.resources);
    requireValue(same17(result.changedPaths, input2.changedPaths), "ScheduledCandidateMismatch", "changedPaths");
    rebuilt = result.definition;
  } else {
    requireValue(input2.confirmedCreate && input2.baselineRead !== void 0, "ScheduledOwnCreateRequired", "confirmedCreate");
    exact(input2.confirmedCreate, ["stepKey", "attempt", "requestHash"], [], "confirmedCreate");
    text(input2.confirmedCreate.stepKey, "stepKey");
    sha256(input2.confirmedCreate.requestHash);
    requireValue(Number.isInteger(input2.confirmedCreate.attempt) && input2.confirmedCreate.attempt > 0, "ScheduledOwnCreateRequired", "attempt");
    rebuilt = input2.preparation.kind === "ScheduledDraftEdit" ? encodeScheduledDraftSettingsEdit({
      target: input2.definition.target,
      baselineRead: input2.baselineRead,
      settings: input2.preparation.settings
    }, input2.publication, input2.resources) : prepareScheduledDraftRename(input2.preparation.source, input2.baselineRead, input2.publication, input2.resources);
  }
  requireValue(same17(rebuilt, input2.definition) && same17(rebuilt.target, {
    applicationId: input2.target.applicationId,
    workflowId: input2.target.workflowId,
    key: input2.target.key,
    workflowType: 3
  }) && input2.nativeFactsHash === scheduledConstructionFactsHash, "ScheduledNativeCandidateMismatch", "definition/facts/target");
  return json9(rebuilt.request);
}
function scheduledDraftSaveResponse(input2, requestHash, rawResponse) {
  const args = scheduledDraftExecutionArguments(input2), detail = object(args.detail, "detail");
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "ScheduledDraftSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" }
  };
  try {
    const raw2 = rawResponse, body = object(parseMcpBody(raw2), "response");
    if (typeof body.Status === "number" || typeof body.Status === "string")
      result.actualStatus = body.Status;
    if (raw2.isError !== true && body.Status === 0 && (body.Data === void 0 || body.Data === true) && (input2.preparation.kind !== "ScheduledDraftEdit" || Object.keys(body).every(function(key) {
      return ["Status", "Data", "Message", "PartialReceipts", "TotalCount"].includes(key);
    })) && body.Receipt === void 0 && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)) {
      result.status = "Succeeded";
      delete result.error;
      const t = input2.target;
      result.receipt = {
        kind: "ScheduledWorkflowSaveAcknowledgement",
        source: "CompletedScheduledDraftSaveAndPreservedRequest",
        applicationId: t.applicationId,
        appId: t.appId,
        workspaceId: t.workspaceId,
        workflowId: t.workflowId,
        key: t.key,
        workflowType: 3,
        definitionResourceId: String(detail.DefResourceID),
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: scheduledDraftContractHash
      };
    }
    if (typeof raw2.serverRequestId === "string" && (raw2.serverRequestId.length > 0 || input2.preparation.kind !== "ScheduledDraftEdit"))
      result.serverRequestId = raw2.serverRequestId;
  } catch {
  }
  const scheduledSaveResponse = { kind: "ScheduledDraftSaveResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
  return { result, scheduledSaveResponse };
}
function validateScheduledDraftResult(input2, requestHash, result) {
  const args = scheduledDraftExecutionArguments(input2), t = input2.target, r = result.receipt;
  requireValue(result.partialReceipts.length === 0 && (!r || r.kind === "ScheduledWorkflowSaveAcknowledgement"), "ScheduledDraftReceiptMismatch", "receipt");
  if (r?.kind === "ScheduledWorkflowSaveAcknowledgement")
    requireValue(r.source === "CompletedScheduledDraftSaveAndPreservedRequest" && r.applicationId === t.applicationId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.workflowId === t.workflowId && r.key === t.key && r.workflowType === 3 && r.definitionResourceId === object(args.detail, "detail").DefResourceID && r.requestHash === requestHash && r.saveContractHash === scheduledDraftContractHash, "ScheduledDraftReceiptMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && r?.kind === "ScheduledWorkflowSaveAcknowledgement", "ScheduledDraftReceiptRequired", "result");
}
function validateScheduledDraftSaveResponse(input2, requestHash, result, response3) {
  requireValue(response3, "ScheduledDraftResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = scheduledDraftSaveResponse(input2, requestHash, response3.rawResponse);
  requireValue(same17(result, rebuilt.result) && same17(response3, rebuilt.scheduledSaveResponse), "ScheduledDraftResponseMismatch", "response/result");
  validateScheduledDraftResult(input2, requestHash, result);
}
function validateScheduledDraftParent(input2, own) {
  if (input2.operation === "Create")
    return;
  const parent = input2.confirmedCreate;
  requireValue(parent && (input2.preparation.kind === "ScheduledCarrierRename" || input2.preparation.kind === "ScheduledDraftEdit") && own && own.definition.operation === "Create" && own.definition.objectKind === "Workflow" && own.requestHash === parent.requestHash && own.attempt === parent.attempt && own.definition.stepKey === parent.stepKey && same17(own.definition.target, input2.target) && same17(own.confirmedIds, [input2.target.workflowId]) && object(own.sourceSchema, "sourceSchema").kind === "NativeScheduledDraftCandidate", "ScheduledOwnCreateRequired", "parent");
  const detail = own.sourceSchema.request.detail;
  if (input2.preparation.kind === "ScheduledDraftEdit") {
    const baseline = readScheduledDraftBaseline(input2.baselineRead, input2.definition.target, input2.publication).baseline;
    requireValue(baseline.ListID === "0", "ScheduledOwnBaselineMismatch", "ListID");
    for (const key of ["ProcModelID", "Key", "DefResourceID", "Deployed", "DeployedDefID"])
      requireValue(same17(baseline[key], detail[key]), "ScheduledOwnBaselineMismatch", key);
    return;
  }
  for (const key of ["ProcModelID", "Key", "DefResourceID", "DefResource", "Settings", "Deployed", "Name"])
    requireValue(same17(input2.preparation.source.baseline[key], detail[key]), "ScheduledOwnBaselineMismatch", key);
}

// dist/contracts/basic-list-execution.generated.js
var basic_list_execution_generated_default = { "adapterBinding": "codex-native-basic-list-v1", "operationHash": "92aaf1e51fae562a8ba443a6a3c159fba8765f76dec54a7f91e352927da1c5f7", "schemaHash": "4ea441c33ea2c855e701d055d9832003249c36c073ea20e5d8a3bcea3da5e662", "source": "Mcp-contract-baseline.uat.json:listOperationContracts.List.Create", "currentRules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.", "scope": "Type1 Create supports explicit native Title or an opt-in server-default system field initialization; business fields are separate steps", "automaticReplay": false, "titleBaseSampleHash": "e7e6e75dff5082c2fb3f91e584755af3440079e8ab202c056874f4f0a03b8066", "confirmedCreateMinimum": { "source": "Human user confirmation in T17 chat, 2026-11-10; backend updated after completed T17 case", "rule": "List Create may omit Fields: the server initializes default system fields including Title. Explicit Title creation remains supported; legacy metadata-only requests are not re-enabled." } };

// dist/contracts/native-basic-list.generated.js
var native_basic_list_generated_default = { "version": "codex-native-basic-list-v1", "endpoint": "disabled:test-endpoint", "createOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Create", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "updateOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Update", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "safety": { "intermediateState": "unconfirmed", "nativeDefaults": "unconfirmed", "identityReceipt": "contract-only", "issueId": "AUTO-007" }, "tools": { "appbuilder_component_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_component_contract", "declarationHash": "5bf64011cb8f07e4979317824ca22098baa3fe00f085aee99e3a0d22be2aae15" }, "appbuilder_component_list": { "registeredName": "mcp__yeeflow_mcp__appbuilder_component_list", "declarationHash": "2404f23a112f14d7fa91acc73d487d9fb1b39feeaede65943c2d5534d1ff657d" }, "appbuilder_list_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_contract", "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8" }, "appbuilder_list_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_write", "declarationHash": "24080fe2b0d532d13f7e5d2f3567de5f93506c3f983868aeea29528d69963ee7" } }, "sources": { "src/Akmii.AIBuilder.Engine/Context/Agents/DataList/Definitions/DataListInfoDefinitionValidator.cs": "3234282700f853bb035327595ee4ba06e5f79158f9b9e3a79a2125660c4ec6a1", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/ListInitializeTool.cs": "7ca7f40a75943a9ee405cf3f05db20fc1a2a58148bfcfd454f2df8f16de47d73" } };

// dist/runtime/dashboard-execution.js
deepFreeze(dashboard_native_schema_generated_default);
deepFreeze(native_dashboard_generated_default);
var json10 = function(value) {
  assertJson(value);
  return value;
};
var same18 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var DASHBOARD_EXECUTION_BINDING = "codex-local-dashboard-t24-v1";
var dashboardSaveToolHash = sha256(native_dashboard_generated_default.tools[pinnedTool("appbuilder_component_save")].declarationHash);
var dashboardNativeFactsHash2 = contentHash(native_dashboard_generated_default.contract);
function encodeDashboardUpdate(prepared2, baseline, schema = dashboard_native_schema_generated_default.Schema) {
  validateOfflineDashboardCandidate(prepared2);
  requireValue(prepared2.operation === "Update", "DashboardUpdateBaselineRequired", "prepared");
  return encodeDashboardCandidate(prepared2, schema, baseline);
}
function prepareNativeDashboardUpdate(prepared2, baseline) {
  const detail = encodeDashboardUpdate(prepared2, baseline);
  const request = { applicationId: prepared2.target.applicationId, componentType: "Dashboard", deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeDashboardUpdateCandidate",
    operation: "Update",
    target: structuredClone(prepared2.target),
    baseline: structuredClone(baseline),
    request,
    requestHash: contentHash(json10(request)),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function dashboardExecutionArguments(value) {
  if (isNativeDashboardSaveInput(value))
    return dashboardSaveExecutionArguments(value);
  const input2 = checkedDashboardExecutionInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && input2.nativeFactsHash === dashboardNativeFactsHash2, "DashboardExecutionPublicationMismatch", "publication/release/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const { relativePath } of input2.resources)
    requireValue(scopeAllows(relativePath, scopes), "ResourceScopeDenied", relativePath);
  const rebuilt = prepareNativeDashboardUpdate(input2.preparation, input2.definition.baseline);
  requireValue(same18(rebuilt, input2.definition), "DashboardNativeCandidateMismatch", "definition");
  return json10(rebuilt.request);
}
function dashboardSimulationResponse(rawResponse) {
  assertJson(rawResponse);
  const b = object(rawResponse, "response");
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "DashboardIdentityReceiptUnconfirmed", paths: [], source: "Transport", disposition: "manual" },
    ...typeof b.Status === "number" || typeof b.Status === "string" ? { actualStatus: b.Status } : {}
  };
  return deepFreeze({ result, dashboardResponse: { kind: "DashboardSimulationResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
function validateDashboardResult(result) {
  requireValue(result.status !== "Succeeded" && result.receipt === void 0 && result.partialReceipts.length === 0, "DashboardIdentityReceiptUnconfirmed", "result");
}
function validateDashboardSimulationResponse(result, response3) {
  requireValue(response3, "DashboardSimulationResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = dashboardSimulationResponse(response3.rawResponse);
  requireValue(same18(rebuilt.result, result) && same18(rebuilt.dashboardResponse, response3), "DashboardSimulationResponseMismatch", "response");
}
function dashboardExecutionBinding(input2) {
  return isNativeDashboardSaveInput(input2) ? DASHBOARD_SAVE_BINDING : DASHBOARD_EXECUTION_BINDING;
}

// dist/runtime/data-report-execution.js
deepFreeze(data_report_native_schema_generated_default);
deepFreeze(native_data_report_generated_default);
var same19 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var DATA_REPORT_EXECUTION_BINDING = "codex-local-data-report-t23-v1";
var dataReportSaveToolHash = sha256(native_data_report_generated_default.tools.appbuilder_component_save.declarationHash);
var dataReportNativeFactsHash = native_data_report_generated_default.nativeContractHash;
function encodeDataReportUpdate(prepared2, baseline, schema) {
  validateOfflineDataReportCandidate(prepared2);
  requireValue(prepared2.operation === "Update" && prepared2.baseline, "DataReportUpdateBaselineRequired", "prepared");
  const d = bindDataReportNativeBaseline(prepared2.baseline.definition, baseline, schema);
  let graphChanged = false;
  for (const diff of prepared2.diff) {
    const modelPath = /^\/datareport\/(Name|Description)$/.exec(diff.path), listPath = /^\/listInfo\/(Title|Description|IsItemPerm)$/.exec(diff.path);
    const nodePath = /^\/datareport\/Resource\/childshapes\/(\d+)\/properties\/desc$/.exec(diff.path);
    if (nodePath) {
      graphChanged = true;
      continue;
    }
    const carrier2 = modelPath ? d.Model : listPath ? d.List : null, key = (modelPath ?? listPath)?.[1];
    requireValue(carrier2 && key && same19(carrier2[key], diff.before), "DataReportNativeEditNotExpressible", diff.path);
    carrier2[key] = diff.after;
  }
  if (graphChanged)
    d.Model.ResourceDraft = prepared2.definition.datareport.Resource;
  return encodeDataReportCarrier(d, schema);
}
function prepareNativeDataReportUpdate(prepared2, baseline) {
  const detail = encodeDataReportUpdate(prepared2, baseline, data_report_native_schema_generated_default.Schema);
  const request = { applicationId: prepared2.target.applicationId, componentType: "DataReport", deleteMissing: false, detail };
  return deepFreeze({
    kind: "NativeDataReportUpdateCandidate",
    operation: "Update",
    target: structuredClone(prepared2.target),
    baseline: structuredClone(baseline),
    request,
    requestHash: contentHash(request),
    saveSemantics: "Unconfirmed",
    formalIdentity: null,
    nativeSubmit: false
  });
}
function dataReportExecutionArguments(value) {
  if (isNativeDataReportDraftInput(value))
    return dataReportDraftExecutionArguments(value);
  const input2 = checkedDataReportExecutionInput(value), pub = input2.publication;
  assertResourceReleaseIdentity(input2.resourceRelease);
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isNativeHost(pub.host) && matchesMcpEndpoint(pub) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && input2.nativeFactsHash === dataReportNativeFactsHash, "DataReportExecutionPublicationMismatch", "publication/release/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const [path] of DATA_REPORT_RESOURCE_REQUIREMENTS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  if (input2.definition.kind === "DataReportParentCandidate") {
    validateDataReportParent(input2.definition);
    requireValue(same19(input2.definition.domain, input2.preparation), "DataReportParentDomainMismatch", "preparation");
    return input2.definition.request;
  }
  requireValue(input2.definition.kind === "NativeDataReportUpdateCandidate", "DataReportNativeCandidateMismatch", "kind");
  const rebuilt = prepareNativeDataReportUpdate(input2.preparation, input2.definition.baseline);
  requireValue(same19(rebuilt, input2.definition), "DataReportNativeCandidateMismatch", "definition");
  return rebuilt.request;
}
function dataReportSimulationResponse(rawResponse) {
  assertJson(rawResponse);
  const b = object(rawResponse, "response");
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "DataReportIdentityReceiptUnconfirmed", paths: [], source: "Transport", disposition: "manual" },
    ...typeof b.Status === "number" || typeof b.Status === "string" ? { actualStatus: b.Status } : {}
  };
  return deepFreeze({ result, dataReportResponse: { kind: "DataReportSimulationResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) } });
}
function validateDataReportResult(result) {
  requireValue(result.status !== "Succeeded" && result.receipt === void 0 && result.partialReceipts.length === 0, "DataReportIdentityReceiptUnconfirmed", "result");
}
function validateDataReportSimulationResponse(result, response3) {
  requireValue(response3, "DataReportSimulationResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "response");
  const rebuilt = dataReportSimulationResponse(response3.rawResponse);
  requireValue(same19(rebuilt.result, result) && same19(rebuilt.dataReportResponse, response3), "DataReportSimulationResponseMismatch", "response");
}
function dataReportExecutionBinding(input2) {
  if (isNativeDataReportDraftInput(input2))
    return DATA_REPORT_DRAFT_BINDING;
  return input2.definition.kind === "DataReportParentCandidate" ? DATA_REPORT_PARENT_BINDING : DATA_REPORT_EXECUTION_BINDING;
}

// dist/runtime/workflow-node-context.js
import { createHash as createHash3 } from "node:crypto";

// dist/runtime/standalone-workflow-artifacts.js
function evaluateStandaloneWorkflowExpression(resources, input2, frames) {
  return new WorkflowExpressionSubmitValidator(resources).evaluate(input2.segments, input2.expressionMode, { expressionMode: input2.expressionMode }, frames);
}
var namedEntities = { amp: "&", quot: '"', lt: "<", gt: ">" };
function decodeStandaloneWorkflowHtml(value) {
  return value.replace(/&(amp|quot|lt|gt|#[0-9]{1,7});/gu, function(_, name) {
    return name.startsWith("#") ? String.fromCodePoint(Number(name.slice(1))) : namedEntities[name];
  });
}
function readReference(data3) {
  const value = JSON.parse(data3.slice(1));
  assertJson(value);
  const reference2 = exact(value, ["type"], ["param", "prop"], "expression/reference");
  if (Object.hasOwn(reference2, "param")) {
    const param = exact(reference2.param, [], ["id", "categoryId", "defid"], "expression/reference/param");
    if (typeof param.id === "string" && param.id.startsWith("${"))
      param.id = readReference(param.id);
  }
  return reference2;
}
function parseStandaloneWorkflowFlowHtml(html) {
  if (typeof html !== "string")
    return void 0;
  const button = /<input type="button" data="([^"<>]*)" expr="__" tabindex="-1" value="([^"<>]*)">/uy;
  const segments = [];
  let offset = 0;
  try {
    while (offset < html.length) {
      const index = html.indexOf("<", offset);
      if (index !== offset) {
        const end = index === -1 ? html.length : index;
        segments.push({ type: "text", value: decodeStandaloneWorkflowHtml(html.slice(offset, end)) });
        offset = end;
        continue;
      }
      button.lastIndex = offset;
      const match = button.exec(html);
      if (!match)
        return void 0;
      const data3 = decodeStandaloneWorkflowHtml(match[1]), label2 = decodeStandaloneWorkflowHtml(match[2]);
      segments.push(data3.startsWith("${") ? { ...readReference(data3), label: label2 } : { value: data3, label: label2 });
      offset = button.lastIndex;
    }
    return serializeWorkflowExpression(segments, "flow") === html ? segments : void 0;
  } catch (error2) {
    if (error2 instanceof SyntaxError || error2 instanceof ProtocolError || error2 instanceof RangeError)
      return void 0;
    throw error2;
  }
}

// dist/runtime/standalone-workflow-node-validation.js
var record = function(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};
var obj = function(value) {
  return record(value) ? value : {};
};
var rows = function(value) {
  return Array.isArray(value) ? value.filter(record) : [];
};
var scalarText = function(value) {
  return typeof value === "string" ? value : "";
};
var actionTypes = {
  task: ["CandidateTask", "MultiAssignmentTask"],
  event: ["SignalEvent"],
  loop: ["Loop"],
  datalist: ["ContentList"]
};
var entitySchemas = {
  user: "UserSchema",
  location: "LocationSchema",
  costcenter: "CostCenterSchema"
};
var fixedDateTime = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/u;
function dateTime(value) {
  const match = fixedDateTime.exec(value);
  if (!match || match[1] === "0000")
    return void 0;
  const [, year, month, day, hour, minute, second = "00"] = match;
  const iso = "".concat(year, "-").concat(month, "-").concat(day, "T").concat(hour, ":").concat(minute, ":").concat(second, ".000Z");
  const time = Date.parse(iso);
  return Number.isFinite(time) && new Date(time).toISOString() === iso ? time : void 0;
}
function delayErrors(node) {
  const until = obj(node.properties.until);
  if (node.stencil.id !== "Delay" || node.properties.type !== "until" || until.subType !== "specific")
    return [];
  const specific = obj(until.specific);
  const target2 = dateTime("".concat(scalarText(specific.date).trim(), " ").concat(scalarText(specific.time).trim()));
  if (target2 === void 0)
    return ["Delay specific target requires a valid yyyy-MM-dd date and HH:mm[:ss] time."];
  return target2 > Date.now() + 1e3 * 24 * 60 * 60 * 1e3 ? ["Delay specific target exceeds the maximum of 1000 days."] : [];
}
function formulaValidator(resources) {
  const schema = function(path) {
    return requireFixedResource(resources, path, "Schema");
  };
  const functionSchemas = resources.filter(function(resource) {
    return /^schemas\/workflow\/function\/[^/]+\/schema\.json$/u.test(resource.relativePath);
  });
  return {
    validator: new WorkflowFormulaValidator({
      resultSchema: schema("agents/workflow-agent/formula-agent/schemas/result.schema.json"),
      catalog: schema("schemas/workflow/formula/schema.json"),
      functionIndex: schema("schemas/workflow/function/index.json"),
      functionSchemas
    }),
    loadedFunctions: functionSchemas.map(function(resource) {
      return resource.relativePath.split("/")[3];
    })
  };
}
function expressionPaths(node) {
  const rules = rows(node.properties.notifyrules);
  return new Map([
    ...rows(node.properties.usertaskassignment).map(function(row, index) {
      return ["usertaskassignment[".concat(index, "]"), row];
    }),
    ...rules.flatMap(function(rule2, index) {
      return rows(rule2.to).map(function(row, recipient) {
        return ["notifyrules[".concat(index, "].to[").concat(recipient, "]"), row];
      });
    })
  ]);
}
function assignmentExpressionErrors(path, value, assignments) {
  const match = /^(.*)\.(value|title)$/u.exec(path);
  const assignment = match && assignments.get(match[1]);
  if (!assignment)
    return void 0;
  const dynamic = ["expression", "positionorgexpr", "positionlocexpr"].includes(String(assignment.method));
  if (!dynamic)
    return /[<>]/u.test(value) ? ["Fixed assignee value and title must be plain text."] : [];
  if (match[2] === "value")
    return void 0;
  const expression = scalarText(assignment.value);
  if (assignment.type === "user")
    return value === "User: ".concat(expression) ? [] : ["User assignment title must match the applied expression."];
  const suffix = " By ".concat(assignment.method === "positionorgexpr" ? "department" : "location", " ").concat(expression);
  const stem = value.slice(0, -suffix.length);
  return value.endsWith(suffix) && /^Job position: [^<>]+$/iu.test(stem) ? [] : ["Position assignment title must match the applied expression and position."];
}
function isAutomaticTaskOutcome(node, path) {
  const match = /^notifyrules\[(\d+)\]\.content$/u.exec(path);
  return !!match && rows(node.properties.notifyrules)[Number(match[1])]?.actiontype === "0";
}
function listActionErrors(node) {
  if (node.stencil.id !== "ContentList")
    return [];
  const { type: type3, listdatas, wheres } = node.properties;
  const errors = [];
  if ((type3 === "add" || type3 === "edit") && !rows(listdatas).length)
    errors.push("ContentList '".concat(type3, "' requires at least one listdatas field assignment."));
  if (type3 === "add" && rows(listdatas).some(function(field) {
    return field.Per !== "0";
  }))
    errors.push("ContentList 'add' must use Per '0' for every field assignment.");
  if ((type3 === "edit" || type3 === "remove") && !rows(wheres).length)
    errors.push("ContentList '".concat(type3, "' requires a nonempty wheres filter."));
  return errors;
}
function sourceOutcomeErrors(node, source3) {
  if (node.stencil.id !== "SequenceFlow")
    return [];
  const errors = [];
  for (const [index, condition] of rows(node.properties.conditioninfo).entries()) {
    if (typeof condition.left !== "string")
      continue;
    const left = parseStandaloneWorkflowFlowHtml(condition.left);
    if (!left || !left.some(function(item) {
      return obj(item).type === "task" && obj(item).prop === "Outcome";
    }))
      continue;
    const taskType = source3?.properties.tasktype ?? source3?.properties["tasktype "];
    const expected = taskType === "approve" ? ["Approved", "Rejected"] : taskType === "complete" ? ["Completed"] : [];
    const sourceName = source3?.properties.name;
    const label2 = typeof sourceName === "string" ? sourceName.trim() : source3?.stencil.id;
    const right = typeof condition.right === "string" ? parseStandaloneWorkflowFlowHtml(condition.right) : void 0;
    const outcome = right?.length === 1 ? scalarText(obj(right[0]).value) : "";
    const sourceKnown = source3 && actionTypes.task.includes(source3.stencil.id);
    if (!sourceKnown || condition.op !== "s.=" || condition.group !== "string" || !expected.includes(outcome) || condition.left !== serializeWorkflowExpression([{ type: "task", param: { defid: source3.id }, prop: "Outcome", label: "".concat(label2, ":Outcome") }]) || condition.right !== serializeWorkflowExpression([{ value: outcome, label: "Task outcome:".concat(outcome) }]))
      errors.push("conditioninfo[".concat(index, "] must compare the source task's Outcome to a compatible task outcome constant."));
  }
  return errors;
}
function directConditionErrors(node, context2) {
  if (node.stencil.id !== "SequenceFlow")
    return [];
  const errors = [];
  for (const [index, condition] of rows(node.properties.conditioninfo).entries()) {
    const left = obj(condition.left), ref = obj(left.value);
    if (left.type === 1 && (ref.exprType !== "variable" || !context2.workflow.variables.basic.some(function(variable) {
      return variable.id === ref.id && variable.type === ref.valueType;
    })))
      errors.push("conditioninfo[".concat(index, "].left must use a confirmed variable id and valueType for a direct Approval Workflow reference."));
  }
  return errors;
}
var referenceMembers = /* @__PURE__ */ new Set(["type", "param", "prop", "label"]);
function unverifiedExpressionReferences(segments, catalog, nodes, context2, isUserAssignee) {
  const possible = [
    ...catalog.sources.map(function(entry) {
      return { entry, schema: void 0 };
    }),
    ...Object.entries(catalog.derivedPropertySchemas).flatMap(function([schema, entries]) {
      return entries.map(function(entry) {
        return { entry, schema };
      });
    })
  ];
  const groupTemplate = isUserAssignee && segments.length === 1 ? catalog.sources.find(function(entry) {
    return entry.path === "UserGroup.AllUsers";
  }) : void 0;
  const groupLabelSuffix = scalarText(groupTemplate?.template.label).match(/^\{\{refName\}\}(.+)$/u)?.[1];
  function prove(reference2, nested = false) {
    const type3 = String(reference2.type), param = obj(reference2.param);
    const source3 = typeof param.defid === "string" ? nodes.get(param.defid) : void 0;
    const sourceName = source3 && Object.hasOwn(actionTypes, type3) && actionTypes[type3].includes(source3.stencil.id) ? scalarText(source3.properties.name).trim() : "";
    const variable = type3 === "variable" && context2.workflow.variables.basic.find(function(item) {
      return item.id === param.id;
    });
    const labelText = scalarText(reference2.label);
    const hasGroupLabelSuffix = !!groupLabelSuffix && labelText.endsWith(groupLabelSuffix);
    const groupName = !nested && type3 === "usergroup" && groupTemplate ? (hasGroupLabelSuffix ? labelText.slice(0, -groupLabelSuffix.length) : labelText).trim() : "";
    const rootEvidence = [];
    const match = function(template, actual) {
      if (template === "{{rootReference}}") {
        const proved = record(actual) && prove(actual, true);
        if (!proved)
          return false;
        rootEvidence.push(proved);
        return true;
      }
      if (template === "{{defid}}")
        return !!sourceName && actual === param.defid;
      if (template === "{{id}}")
        return groupName ? typeof actual === "string" && /^[0-9]*[1-9][0-9]*$/u.test(actual) : !!variable && actual === variable.id;
      if (!record(template))
        return template === actual;
      return record(actual) && Object.keys(template).length === Object.keys(actual).length && Object.entries(template).every(function([key, value]) {
        return match(value, actual[key]);
      });
    };
    for (const { entry, schema } of possible) {
      if (entry.template.type !== reference2.type)
        continue;
      if (groupName && entry !== groupTemplate)
        continue;
      rootEvidence.length = 0;
      const templateWire = Object.fromEntries(Object.entries(entry.template).filter(function([name]) {
        return referenceMembers.has(name) && name !== "label";
      }));
      const referenceWire = Object.fromEntries(Object.entries(reference2).filter(function([name]) {
        return name !== "label";
      }));
      if (!match(templateWire, referenceWire) || schema !== void 0 && (!rootEvidence.length || rootEvidence.some(function(root) {
        return root.derives !== schema;
      })))
        continue;
      const refName = groupName || rootEvidence[0]?.label || sourceName || (variable ? variable.name.replace(/^Workflow Variables:/u, "") : "");
      const label2 = groupName && !hasGroupLabelSuffix ? groupName : scalarText(entry.template.label).replaceAll("{{refName}}", function() {
        return refName;
      });
      if (!label2 || label2.includes("{{") || !nested && reference2.label !== label2)
        continue;
      const derives = entry.derivedPropertySchema ?? (variable && Object.hasOwn(entitySchemas, variable.type) ? entitySchemas[variable.type] : void 0);
      return { label: label2, ...derives ? { derives } : {} };
    }
    return void 0;
  }
  return segments.filter(function(reference2) {
    return Object.hasOwn(reference2, "type") && reference2.type !== "text" && !prove(reference2);
  }).map(function(reference2) {
    return "Expression '".concat(scalarText(reference2.label), "' does not match the Workflow Context or an authorized Expression template.");
  });
}
var same20 = function(a, b) {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function preservesExpressionContext(before, after, nodes) {
  function retained3(old, current, matches = same20) {
    const byId = new Map(current.map(function(item) {
      return [item.id, item];
    }));
    return old.every(function(item) {
      const next = byId.get(item.id);
      return next !== void 0 && matches(item, next);
    });
  }
  const a = before.variables, b = after.variables;
  return retained3(a.basic, b.basic) && retained3(a.filter, b.filter) && retained3(a.tempVars, b.tempVars) && retained3(a.listref, b.listref, function({ fields, ...list }, { fields: next, ...updated }) {
    return same20(list, updated) && retained3(fields, next);
  }) && workflowGraphElements(before.childshapes).every(function(node) {
    const next = nodes.get(node.id);
    return next?.stencil.id === node.stencil.id && next.properties.name === node.properties.name;
  });
}
function createStandaloneWorkflowNodeValidation(expressions = [], baseline) {
  const originals = new Map(workflowGraphElements(baseline?.childshapes ?? []).map(function(node) {
    return [node.id, node];
  }));
  const emailExpressions = structuredClone(expressions);
  return {
    validateNodeArtifacts(body, context2, sources) {
      const nodes = workflowGraphElements(body.childshapes), nodeById = new Map(nodes.map(function(node) {
        return [node.id, node];
      }));
      const reuse = baseline && preservesExpressionContext(baseline, body, nodeById);
      const contracts2 = new WorkflowNodeContracts(sources.resources), errors = [];
      const topLevel = new Set(body.childshapes.map(function(node) {
        return node.id;
      }));
      const variables = body.variables;
      assertJson(variables);
      const frames = [{ kind: "workflow", data: { WorkflowType: body.workflowType, Variables: variables } }, {
        kind: "workflow.node.references",
        data: { Nodes: nodes.map(function(node) {
          return { Id: node.id, Name: scalarText(node.properties.name), Type: node.stencil.id };
        }) }
      }];
      let formula;
      let expressionValidator;
      const expressionResources = sources.resources.filter(function(resource) {
        return WORKFLOW_EXPRESSION_RESOURCES.some(function([path]) {
          return path === resource.relativePath;
        });
      });
      const expressionCatalogs = /* @__PURE__ */ new Map();
      const usedEmailExpressions = /* @__PURE__ */ new Set();
      for (const node of nodes) {
        const original = reuse && originals.get(node.id);
        const unchanged = function(path, value) {
          if (!original || original.properties.isenabledemail !== node.properties.isenabledemail || isAutomaticTaskOutcome(original, value.path))
            return false;
          return workflowPathValues(original.properties, path).some(function(item) {
            return item.path === value.path && item.value === value.value;
          });
        };
        const contract3 = contracts2.get(node.stencil.id), alias = context2.state.aliasesById[node.id] ?? node.id;
        const add = function(issues, path) {
          return errors.push(...issues.map(function(issue3) {
            return "Element '".concat(alias, "'").concat(path ? " ".concat(path) : "", ": ").concat(issue3);
          }));
        };
        if (!topLevel.has(node.id)) {
          const properties3 = contracts2.evaluate(node.stencil.id, node.properties);
          add(properties3.errors);
          add(properties3.emptyFormulaPaths.map(function(path) {
            return "Formula path '".concat(path, "' must be populated.");
          }));
          errors.push(...workflowNodeSemanticErrors(node, contract3, alias, context2.workflow));
          add(delayErrors(node));
        }
        add(workflowDocumentReferenceErrors(node.stencil.id, node.properties, ""));
        add(listActionErrors(node));
        add(sourceOutcomeErrors(node, node.source && nodeById.get(node.source.id)));
        add(directConditionErrors(node, context2));
        const assignments = expressionPaths(node);
        const expressionFrames = [frames[0], { kind: "workflow.node.expression-owner", data: { Type: node.stencil.id } }];
        const properties2 = Object.values(contract3.properties);
        const verifyReferences = function(segments, isUserAssignee = false) {
          let catalog = expressionCatalogs.get(node.stencil.id);
          if (!catalog) {
            catalog = buildWorkflowExpressionCatalog(expressionResources, "workflow", node.stencil.id);
            expressionCatalogs.set(node.stencil.id, catalog);
          }
          return unverifiedExpressionReferences(segments, catalog, nodeById, context2, isUserAssignee);
        };
        for (const path of new Set(properties2.flatMap(function(property) {
          return property.formulaPaths;
        }))) {
          for (const value of workflowPathValues(node.properties, path)) {
            if (!Array.isArray(value.value) || !value.value.length)
              continue;
            formula ??= formulaValidator(sources.resources);
            add(formula.validator.validate(value.value, frames, { loadedFunctions: formula.loadedFunctions, intent: "" }).map(function(issue3) {
              return issue3.message;
            }), value.path);
          }
        }
        for (const path of new Set(properties2.flatMap(function(property) {
          return property.flowExpressionPaths;
        }))) {
          for (const value of workflowPathValues(node.properties, path)) {
            if (typeof value.value !== "string" || !value.value.length)
              continue;
            const assignmentErrors = assignmentExpressionErrors(value.path, value.value, assignments);
            if (assignmentErrors) {
              add(assignmentErrors, value.path);
              continue;
            }
            if (isAutomaticTaskOutcome(node, value.path))
              continue;
            const segments = parseStandaloneWorkflowFlowHtml(value.value);
            if (!segments && ["to", "cc", "subject"].includes(path) && contract3.properties.html?.emailExpressionPaths.length && unchanged(path, value))
              continue;
            if (!segments) {
              add(["Expected a canonical Workflow Expression."], value.path);
              continue;
            }
            expressionValidator ??= new WorkflowExpressionSubmitValidator(expressionResources);
            const evaluated = expressionValidator.evaluate(segments, "flow", { expressionMode: "flow" }, expressionFrames);
            if (!evaluated.accepted)
              add(evaluated.issues.map(function(issue3) {
                return issue3.message;
              }), value.path);
            const assignment = value.path.endsWith(".value") ? assignments.get(value.path.slice(0, -".value".length)) : void 0;
            const isUserAssignee = assignment?.type === "user" && assignment.method === "expression";
            add(verifyReferences(rows(segments), isUserAssignee), value.path);
          }
        }
        for (const path of new Set(properties2.flatMap(function(property) {
          return property.emailExpressionPaths;
        }))) {
          for (const value of workflowPathValues(node.properties, path)) {
            if (typeof value.value !== "string" || !value.value.length || isAutomaticTaskOutcome(node, value.path))
              continue;
            const matches = emailExpressions.filter(function(input3) {
              return input3.nodeId === node.id && input3.path === value.path;
            });
            if (!matches.length && unchanged(path, value))
              continue;
            if (matches.length !== 1) {
              add(["Email Expression requires exactly one submitted structured expression for this target."], value.path);
              continue;
            }
            const input2 = matches[0];
            usedEmailExpressions.add(input2);
            expressionValidator ??= new WorkflowExpressionSubmitValidator(expressionResources);
            const evaluated = expressionValidator.evaluate(input2.segments, "email", { expressionMode: "email" }, expressionFrames);
            if (!evaluated.accepted)
              add(evaluated.issues.map(function(issue3) {
                return issue3.message;
              }), value.path);
            else if (evaluated.html !== value.value)
              add(["Email Expression HTML does not match the validated segments."], value.path);
            add(verifyReferences(Array.isArray(input2.segments) ? rows(input2.segments) : enumerateWorkflowEmailReferences(input2.segments)), value.path);
          }
        }
      }
      for (const expression of emailExpressions.filter(function(input2) {
        return !usedEmailExpressions.has(input2);
      }))
        errors.push("Email Expression target '".concat(expression.nodeId, ":").concat(expression.path, "' was not found."));
      return errors;
    },
    validateDelaySpecificTarget: delayErrors
  };
}
var standaloneWorkflowNodeValidation = createStandaloneWorkflowNodeValidation();

// dist/runtime/workflow-node-run-evidence.js
var ownedWorkflowNodeHosts = /* @__PURE__ */ new WeakSet();
var validatedWorkflowNodeMaterials = /* @__PURE__ */ new WeakMap();

// dist/runtime/workflow-node-context.js
var retained = /* @__PURE__ */ new WeakMap();
var validatedRuns = /* @__PURE__ */ new WeakMap();
var json11 = function(value) {
  assertJson(value);
  return value;
};
var same21 = function(left, right) {
  return canonicalJson(json11(left)) === canonicalJson(json11(right));
};
function hasOwnedWorkflowNodeRunValidation(host) {
  return host !== void 0 && ownedWorkflowNodeHosts.has(host);
}
function workflowNodeRunValidation(capability2, legacy) {
  const resources = capability2 && validatedRuns.get(capability2);
  if (!capability2 || !resources)
    return legacy;
  const { graph, context: context2 } = required(capability2).material;
  return {
    validateNodeArtifacts: function(body, candidateContext, sources) {
      return same21(body.childshapes, graph.nodes) && same21(candidateContext, context2) && same21(sources.resources, resources) ? [] : ["Original node run validation does not match the graph, context or resources."];
    },
    validateDelaySpecificTarget: function(node) {
      return graph.nodes.some(function(original) {
        return same21(original, node);
      }) ? [] : ["Delay node is not part of the validated node run."];
    }
  };
}
function checkedIdentity(identity2) {
  exact(identity2, ["environment", "host", "endpoint", "connectionIdentity", "tenantId", "planId", "nodeRunId", "principalId", "target"], [], "nodeContextIdentity");
  requireValue(["uat", "production"].includes(identity2.environment) && ["codex", "claude", "workbuddy", "product"].includes(identity2.host), "WorkflowNodeContextIdentityMismatch", "host/environment");
  text(identity2.endpoint, "endpoint");
  text(identity2.connectionIdentity, "connectionIdentity");
  int64(identity2.tenantId);
  int64(identity2.planId);
  int64(identity2.nodeRunId);
  int64(identity2.principalId);
  const target2 = exact(identity2.target, ["applicationId", "workflowId", "key", "workflowType"], [], "nodeContextTarget");
  int64(target2.applicationId);
  int64(target2.workflowId);
  text(target2.key, "target.key");
  requireValue(target2.workflowType === 2, "WorkflowNodeContextIdentityMismatch", "workflowType");
}
function checkedSource(source3) {
  const values = exact(source3, ["hostId", "runtimeIdentity", "sourceIdentity"], [], "sourceHostIdentity");
  for (const value of Object.values(values))
    text(value, "sourceHostIdentity");
}
function service(value) {
  requireValue(value && typeof value.capture === "function" && typeof value.restore === "function", "WorkflowNodeContextHostUnavailable", "trustedHostService");
  return value;
}
function issue(material2, identity2, source3, original) {
  assertJson(material2);
  exact(material2, ["identity", "sourceHostIdentity", "resourceRelease", "nodeAgentBinding", "context", "graph", "hostProof"], [], "nodeContextMaterial");
  checkedIdentity(material2.identity);
  checkedSource(material2.sourceHostIdentity);
  assertResourceReleaseIdentity(material2.resourceRelease);
  exact(material2.nodeAgentBinding, ["agentType", "sourcePath", "sourceHash", "snapshotId", "allowedScopes"], [], "nodeAgentBinding");
  requireValue(material2.nodeAgentBinding.agentType === "WorkflowNodeAgent" && material2.nodeAgentBinding.sourcePath === "agents/workflow-agent/node-agent/definition.json", "WorkflowNodeContextResourceMismatch", "nodeAgentBinding");
  sha256(material2.nodeAgentBinding.sourceHash);
  sha256(material2.nodeAgentBinding.snapshotId);
  normalizedScopes(material2.nodeAgentBinding.allowedScopes);
  requireValue(same21(material2.identity, identity2) && same21(material2.sourceHostIdentity, source3), "WorkflowNodeContextIdentityMismatch", "material");
  const proof = exact(material2.hostProof, ["format", "encoding", "content", "contentHash"], [], "hostProof");
  text(proof.format, "hostProof.format");
  text(proof.content, "hostProof.content");
  sha256(proof.contentHash);
  requireValue(proof.encoding === "base64" && typeof proof.content === "string", "WorkflowNodeContextProofInvalid", "hostProof.encoding");
  const bytes = Buffer.from(proof.content, "base64");
  requireValue(bytes.toString("base64") === proof.content, "WorkflowNodeContextProofInvalid", "hostProof.content");
  requireValue(createHash3("sha256").update(bytes).digest("hex") === proof.contentHash, "WorkflowNodeContextProofInvalid", "hostProof.contentHash");
  exact(material2.graph, ["nodes"], [], "nodeContextGraph");
  requireValue(Array.isArray(material2.graph.nodes), "WorkflowNodeContextInvalid", "graph.nodes");
  const body = { kind: "WorkflowNodeContextSnapshot", formatVersion: "1.0", material: structuredClone(material2) };
  const snapshot = deepFreeze({ ...body, snapshotHash: contentHash(json11(body)) });
  if (original)
    requireValue(same21(snapshot, original), "WorkflowNodeContextRestorationMismatch", "snapshot");
  return retain(snapshot, validatedWorkflowNodeMaterials.get(material2));
}
function retain(snapshot, resources) {
  const capability2 = Object.freeze({});
  retained.set(capability2, snapshot);
  if (resources)
    validatedRuns.set(capability2, resources);
  return capability2;
}
function finalizeStandaloneWorkflowNodes(identity2, body, source3, emailExpressions = [], original, baseline) {
  const nodeAgentBinding = source3.builderBindings.find(function(binding) {
    return binding.agentType === "WorkflowNodeAgent";
  });
  requireValue(nodeAgentBinding, "WorkflowBuilderSnapshotRequired", "WorkflowNodeAgent");
  requireValue(Array.isArray(emailExpressions), "WorkflowExpressionArtifactInvalid", "emailExpressions");
  for (const expression of emailExpressions) {
    exact(expression, ["nodeId", "path", "segments"], [], "emailExpression");
    text(expression.nodeId, "nodeId");
    text(expression.path, "path");
    assertJson(expression.segments);
  }
  const context2 = createWorkflowDefinitionValidationContext(body, source3);
  validateFinalizedApprovalDefinition(body, source3, context2, createStandaloneWorkflowNodeValidation(emailExpressions, baseline));
  const snapshot = {
    kind: "StandaloneWorkflowNodeSnapshot",
    formatVersion: "1.0",
    material: {
      identity: identity2,
      resourceRelease: source3.release,
      nodeAgentBinding,
      context: context2,
      graph: { nodes: json11(body.childshapes) },
      ...emailExpressions.length ? { emailExpressions } : {}
    }
  };
  const fixed = deepFreeze(structuredClone({ ...snapshot, snapshotHash: contentHash(json11(snapshot)) }));
  requireValue(!original || same21(original, fixed), "WorkflowNodeContextRestorationMismatch", "standaloneSnapshot");
  return retain(fixed, source3.resources);
}
async function captureWorkflowNodeContext(host, identity2, signal) {
  signal?.throwIfAborted();
  const source3 = service(host), fixed = deepFreeze(structuredClone(identity2));
  checkedIdentity(fixed);
  checkedSource(source3.sourceHostIdentity);
  const hostIdentity = deepFreeze(structuredClone(source3.sourceHostIdentity));
  const material2 = await source3.capture(fixed, signal);
  signal?.throwIfAborted();
  return issue(material2, fixed, hostIdentity);
}
async function restoreWorkflowNodeContext(host, identity2, snapshot, signal) {
  signal?.throwIfAborted();
  const source3 = service(host), fixed = deepFreeze(structuredClone({ identity: identity2, snapshot }));
  checkedIdentity(fixed.identity);
  checkedSource(source3.sourceHostIdentity);
  exact(fixed.snapshot, ["kind", "formatVersion", "material", "snapshotHash"], [], "nodeContextSnapshot");
  requireValue(fixed.snapshot.kind === "WorkflowNodeContextSnapshot" && fixed.snapshot.formatVersion === "1.0", "WorkflowNodeContextInvalid", "snapshot");
  sha256(fixed.snapshot.snapshotHash);
  requireValue(same21(object(fixed.snapshot.material, "snapshot.material").identity, fixed.identity), "WorkflowNodeContextIdentityMismatch", "snapshot.identity");
  const hostIdentity = deepFreeze(structuredClone(source3.sourceHostIdentity));
  const material2 = await source3.restore(fixed.snapshot, signal);
  signal?.throwIfAborted();
  return issue(material2, fixed.identity, hostIdentity, fixed.snapshot);
}
function required(capability2) {
  const value = capability2 && retained.get(capability2);
  requireValue(value, "WorkflowNodeContextCapabilityRequired", "nodeContext");
  return value;
}
function workflowNodeContextSnapshot(capability2) {
  return deepFreeze(structuredClone(required(capability2)));
}
function workflowNodeFinalizedContext(capability2) {
  return deepFreeze(structuredClone(required(capability2).material.context));
}
function assertWorkflowNodeContextDefinition(capability2, target2, nodes) {
  const snapshot = required(capability2);
  requireValue(same21(snapshot.material.identity.target, target2) && same21(snapshot.material.graph.nodes, nodes), "WorkflowNodeContextDefinitionMismatch", "target/graph");
}
function assertWorkflowNodeContextResourceSource(capability2, release, nodeAgentBinding) {
  const material2 = required(capability2).material;
  requireValue(same21(material2.resourceRelease, release) && same21(material2.nodeAgentBinding, nodeAgentBinding), "WorkflowNodeContextResourceMismatch", "release/nodeAgentBinding");
}

// dist/contracts/native-workflow.generated.js
var pins6 = {
  "adapterBinding": "codex-native-workflow-v1",
  "capturedAt": "2026-11-06",
  "contract": {
    "PayloadProperty": "detail",
    "PayloadType": "ProcessFormInfo",
    "Schema": {
      "Properties": {
        "AppID": {
          "Format": "Int32",
          "Type": "number"
        },
        "Category": {
          "Format": "String",
          "Type": "string"
        },
        "DefResource": {
          "ContentEncoding": "base64",
          "ContentMediaType": "application/octet-stream",
          "Description": "Base64-encoded Brotli definition. Use 'utils_compress_resource' to create it and 'utils_decompress_resource' to read it.",
          "Format": "byte",
          "Type": "string"
        },
        "DefResourceID": {
          "Format": "Int64",
          "Type": "string"
        },
        "Deployed": {
          "Type": "boolean"
        },
        "DeployedDefID": {
          "Format": "Int64",
          "Type": "string"
        },
        "Description": {
          "Format": "String",
          "Type": "string"
        },
        "Ext": {
          "Format": "String",
          "Type": "string"
        },
        "IsItemPerm": {
          "Type": "boolean"
        },
        "Key": {
          "Description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
          "Format": "String",
          "Type": "string"
        },
        "ListID": {
          "Format": "Int64",
          "Type": "string"
        },
        "Name": {
          "Format": "String",
          "Type": "string"
        },
        "NoRule": {
          "Properties": {
            "AutoIncrement": {
              "Format": "Int32",
              "Type": "number"
            },
            "CustomLength": {
              "Format": "Int32",
              "Type": "number"
            },
            "Prefix": {
              "Format": "String",
              "Type": "string"
            },
            "StartIndex": {
              "Format": "Int32",
              "Type": "number"
            }
          },
          "Type": "object"
        },
        "Perms": {
          "Items": {
            "Properties": {
              "Perm": {
                "Description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                "Format": "Int32",
                "Type": "number"
              },
              "PermObjID": {
                "Description": "ID of the permission subject identified by PermType.",
                "Format": "Int64",
                "Type": "string"
              },
              "PermType": {
                "Description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                "Format": "Int32",
                "Type": "number"
              }
            },
            "Type": "object"
          },
          "Type": "array"
        },
        "ProcModelID": {
          "Description": "ID generated using the Snowflake algorithm.",
          "Format": "Int64",
          "Type": "string"
        },
        "Settings": {
          "Format": "String",
          "Type": "string"
        },
        "Status": {
          "Format": "Int32",
          "Type": "number"
        },
        "WorkflowType": {
          "Description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
          "Format": "Int32",
          "Type": "number"
        }
      },
      "Type": "object"
    },
    "Type": "ApprovalForm"
  },
  "contractHash": "4cf1a0cb094cc3f3cb595eb0376ca680e43ac1c82a2072429f7da85689ca7ea4",
  "endpoint": "disabled:test-endpoint",
  "formatVersion": "1.0",
  "resourceHashes": {
    "samples/control/input/default.json": "e292308680ccdc0549a90656e9ca2f687435ece22c000051f515eb3843e0a80f",
    "samples/workflow/form/default.json": "03b38277e4d3891d20ed4922f30637db41a21c1c3b1fc8fc8011283fa3be3f84",
    "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
    "samples/workflow/node/MultiAssignmentTask/default.json": "0fef3125c123fee45a5815472f31d7c12e23c4f4a2eae29fb4dfd58aa5ce1d09",
    "samples/workflow/node/MultiAssignmentTask/direct-assignment-approval.json": "97e39fa7f7ddedcab91c52130100a5c2c949e5a12e5215254c8019192ff58b7b",
    "samples/workflow/node/SequenceFlow/conditional.json": "fc34a14e4ccf3e9c8e150fe595b04cca23a1f1b61337bfd391067c9ebe27c75e",
    "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
    "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
    "schemas/control/input/schema.json": "8a9f4cb03bff47d51cb9bf596b780a72b17b75dc740934e5aadd6c3634ba3a4e",
    "schemas/workflow/form/schema.json": "5487850e426e760b5cff0a1c40129ee8534cdd592c6a3168e091e0b6a40d5792",
    "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
    "schemas/workflow/node/MultiAssignmentTask/schema.json": "2f82d79bb4a107d08c8f7b88d5b2afa89a15fab057dc4bafc4b352ce9ef8606f",
    "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
    "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
    "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
  },
  "saveSemantics": {
    "compressedDefinitionMapping": "unconfirmed",
    "draftOnlySave": "unconfirmed",
    "formalIdentity": "unconfirmed",
    "receiptContract": "Boolean declaration only"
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
    "mcp__yeeflow_mcp__appbuilder_workflow_key_check": {
      "declaration": "Checks tenant-wide Workflow key existence after authorizing the requested application. Exists=true means the key is already used, including another application; foreign object details are not returned. Lookup errors never imply availability. This check does not reserve the key or eliminate concurrent save conflicts.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };\n```",
      "declarationHash": "4e5b55c98b1c474a30a4e43e44661593966c389976a7ece25dd38ec832c5e4b6"
    },
    "mcp__yeeflow_mcp__appbuilder_workflow_metadata_get": {
      "declaration": "Reads saved Workflow identity, persisted WorkflowType, variables, page metadata and whether a published definition exists. Requires application access and matching persisted application ownership. Returns null only after a successful lookup finds no Workflow. Lookup/resource errors are errors, not empty metadata. Published does not mean the current draft is published.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_metadata_get(args: { applicationId: string; key: string; }): Promise<CallToolResult<{ AppId: number; Forms: Array<{ Id: string | null; Name: string | null; Type: number; }> | null; Key: string | null; ListId: string | null; ListSetId: string | null; Name: string | null; ProcessModelId: string | null; Published: boolean; Variables: unknown; WorkflowType: number; WorkflowTypeName: string | null; }>>; };\n```",
      "declarationHash": "bd72db6b884597be94eb7301627c5d53a70221e19300a2546376ab7bbb65bd0b"
    },
    "mcp__yeeflow_mcp__current_user_get": {
      "declaration": 'Gets profile information for the authenticated user.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__current_user_get(args: { [key: string]: unknown; }): Promise<CallToolResult<{ Data?: { AccountID?: string; Attrs?: { [key: string]: string; } | null; Created?: string; CreatedBy?: string; Deleted?: boolean; DepartmentID?: string; Email?: string | null; EmployeeNo?: string | null; Extends1?: string | null; Extends2?: string | null; Extends3?: string | null; IsAdmin?: boolean; JobGrade?: number; JobTitle?: string | null; LastLoginTime?: string; LatestHireDate?: string; LineManager?: string; LocationID?: string; Mobile?: string | null; Modified?: string; ModifiedBy?: string; Name?: string | null; OfficeAddress?: string | null; Phone?: string | null; Photo?: string | null; Remark?: string | null; SPAccount?: string | null; ServiceStartDate?: string; Status?: "Enabled" | "Disabled" | "Deleted"; Telephone?: string | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "df4f2768383cbed26d22305ddbb5ac91d1c95bcf1a8745d3c1893d4cbb776c15"
    }
  }
};
var native_workflow_generated_default = pins6;

// dist/runtime/workflow-initial-viewport.js
function approvalWorkflowInitialViewport(nodes) {
  const cards = nodes.filter(function(node) {
    return node.stencil.id !== "SequenceFlow";
  });
  requireValue(cards.length > 0, "WorkflowLayoutEmpty", "childshapes");
  const routePoints = nodes.filter(function(node) {
    return node.stencil.id === "SequenceFlow";
  }).flatMap(function(node) {
    return node.vertices ?? [];
  });
  for (const point of routePoints)
    requireValue(Number.isFinite(point.x) && Number.isFinite(point.y), "InvalidWorkflowRoutePoint", "vertices");
  const boxes = cards.map(function(node) {
    const position = node.position;
    requireValue(position !== void 0 && Number.isFinite(position.x) && Number.isFinite(position.y), "InvalidWorkflowPosition", node.stencil.id);
    const type3 = node.stencil.id;
    requireValue(nativeWorkflowSupportedStencilTypes.includes(type3), "WorkflowLayoutUnsupportedNode", type3);
    const gateway = type3 === "InclusiveGateway" || type3 === "Connector";
    let width = gateway ? nativeWorkflowGatewayWidth : nativeWorkflowDefaultNodeWidth;
    let height = gateway ? nativeWorkflowGatewayHeight : nativeWorkflowDefaultNodeHeight;
    if (type3 === "LoopBody") {
      const size = node.size;
      requireValue(typeof size?.width === "number" && Number.isFinite(size.width) && size.width > 0 && typeof size.height === "number" && Number.isFinite(size.height) && size.height > 0, "InvalidWorkflowNodeSize", type3);
      ({ width, height } = size);
    }
    return { x: position.x, y: position.y, right: position.x + width, bottom: position.y + height };
  });
  const x = Math.min(...boxes.map(function(box) {
    return box.x;
  }), ...routePoints.map(function(point) {
    return point.x;
  }));
  const y = Math.min(...boxes.map(function(box) {
    return box.y;
  }), ...routePoints.map(function(point) {
    return point.y;
  }));
  return {
    x: Math.max(90, x + 90),
    y: Math.max(45, y + 45),
    width: Math.max(470, Math.max(...boxes.map(function(box) {
      return box.right;
    }), ...routePoints.map(function(point) {
      return point.x;
    })) - x),
    height: Math.max(185, Math.max(...boxes.map(function(box) {
      return box.bottom;
    }), ...routePoints.map(function(point) {
      return point.y;
    })) - y)
  };
}

// dist/runtime/workflow-native-codec.js
deepFreeze(workflow_native_codec_generated_default);
requireValue(workflow_native_codec_generated_default.marker === WORKFLOW_RESOURCE_MARKER, "WorkflowNativeMarker", "facts.marker");
var workflowNativeFactsHash = contentHash(workflow_native_codec_generated_default);
var json12 = function(value) {
  assertJson(value);
  return value;
};
var equal2 = function(a, b) {
  return canonicalJson(json12(a)) === canonicalJson(json12(b));
};
function publicationAppId(publication2) {
  requireValue(publication2.kind === "AppPluginPublication" && matchesMcpEndpoint(publication2) && isNativeHost(publication2.host) && Number.isInteger(publication2.parameters.appId) && publication2.parameters.appId > 0 && publication2.parameters.appId <= 999, "WorkflowPublicationMismatch", "publication");
  return publication2.parameters.appId;
}
function compressApprovalWorkflowDefinition(definition, signal) {
  signal?.throwIfAborted();
  assertJson(definition);
  requireValue(definition.workflowType === 2 && definition.graphver === 2, "WorkflowNativeType", "definition");
  return compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + "\n", signal);
}
function decompressApprovalWorkflowDefinition(encoded, signal) {
  const raw2 = decompressMarkedWorkflowResource(encoded, signal);
  let parsed;
  try {
    parsed = JSON.parse(raw2);
  } catch {
    throw new ProtocolError("WorkflowNativeJson", "DefResource");
  }
  const definition = object(parsed, "definition");
  assertJson(definition);
  requireValue(definition.workflowType === 2 && definition.graphver === 2, "WorkflowNativeType", "definition");
  signal?.throwIfAborted();
  return definition;
}
function validateNativeApprovalDefinition(definition, target2, _principal, sources, publication2, signal, services) {
  signal?.throwIfAborted();
  assertJson(definition);
  requireValue(definition.workflowType === 2 && definition.graphver === 2 && definition.ProcModelAppID === publicationAppId(publication2) && definition.AppListSetID === target2.applicationId && definition.defkey === target2.key && definition.ProcModelListID === null && definition.ProcModelListSetID === null, "WorkflowNativeIdentity", "definition");
  for (const key of ["flowPage", "iconURL", "lineType", "graphzoom", "properties"])
    requireValue(equal2(definition[key], workflow_native_codec_generated_default.rootTemplate[key]), "WorkflowNativeEnvelope", key);
  const position = exact(definition.graphposition, ["x", "y", "width", "height"], [], "graphposition");
  requireValue(Object.values(position).every(function(value) {
    return typeof value === "number" && Number.isFinite(value);
  }), "WorkflowNativeEnvelope", "graphposition");
  object(definition.ext, "ext");
  requireValue(sources.finalizedContext, "WorkflowFinalizedContextRequired", "finalizedContext");
  validateFinalizedApprovalDefinition(definition, sources, sources.finalizedContext, services);
  signal?.throwIfAborted();
}
function candidate2(operation4, target2, definition, detail, baseline) {
  validateApprovalComponentCarrier(detail, native_workflow_generated_default.contract.Schema);
  requireValue(detail.Deployed === false, "WorkflowSaveOnlyRequired", "Deployed");
  const request = { applicationId: target2.applicationId, componentType: "ApprovalForm", deleteMissing: false, detail };
  return deepFreeze(structuredClone({
    kind: "NativeApprovalCandidate",
    operation: operation4,
    target: target2,
    definition,
    request,
    baseline,
    requestHash: contentHash(json12(request)),
    definitionHash: contentHash(json12(definition)),
    publicationCommand: "SaveOnly",
    formalIdentity: null,
    nativeSubmit: false
  }));
}
function prepareNativeApprovalCreate(prepared2, principal, publication2, input2, signal, services) {
  validateApprovalWorkflow(prepared2.definition, prepared2.target, principal, prepared2, false, prepared2.createName, services);
  const built = encodeNativeApprovalCreate(prepared2, publication2, input2, signal);
  validateNativeApprovalDefinition(built.definition, prepared2.target, principal, prepared2, publication2, signal, services);
  return built;
}
function rebuildPreservedFinalizedApprovalCreate(prepared2, publication2, input2, signal) {
  requireValue(prepared2.constructionMode === "CompleteFinalized" && prepared2.finalizedContext, "WorkflowFinalizedContextRequired", "preservedCandidate");
  validateFinalizedApprovalDefinitionStages(prepared2.definition.definitionJson, prepared2, prepared2.finalizedContext);
  return encodeNativeApprovalCreate(prepared2, publication2, input2, signal);
}
function encodeNativeApprovalCreate(prepared2, publication2, input2, signal) {
  signal?.throwIfAborted();
  exact(input2, ["definitionResourceId"], [], "nativeIds");
  int64(input2.definitionResourceId);
  requireValue(prepared2.operation === "Create" && input2.definitionResourceId !== prepared2.target.workflowId && input2.definitionResourceId !== prepared2.target.applicationId, "WorkflowNativeIdentity", "definitionResourceId");
  requireValue(prepared2.constructionMode === "CompleteFinalized" && prepared2.finalizedContext, "WorkflowFinalizedContextRequired", "constructionMode");
  const graph = structuredClone(prepared2.definition.definitionJson);
  const appId2 = publicationAppId(publication2);
  const definition = {
    ...structuredClone(workflow_native_codec_generated_default.rootTemplate),
    ...graph,
    ProcModelAppID: appId2,
    AppListSetID: prepared2.target.applicationId,
    defkey: prepared2.target.key,
    graphposition: approvalWorkflowInitialViewport(graph.childshapes)
  };
  const detail = {
    Name: prepared2.definition.Name,
    Key: prepared2.target.key,
    IsItemPerm: false,
    AppID: appId2,
    ProcModelID: prepared2.target.workflowId,
    Description: prepared2.definition.Description,
    DefResourceID: input2.definitionResourceId,
    Status: 0,
    DeployedDefID: "0",
    WorkflowType: 2,
    Deployed: false,
    NoRule: { Prefix: prepared2.target.key + "{date}{index}", StartIndex: 1, CustomLength: 5, AutoIncrement: 1 },
    DefResource: compressApprovalWorkflowDefinition(definition, signal)
  };
  return candidate2("Create", prepared2.target, definition, detail, null);
}
function readNativeApprovalBaseline(baseline, target2, publication2, signal) {
  signal?.throwIfAborted();
  const normalized = normalizeApprovalComponentRead(baseline, native_workflow_generated_default.contract.Schema);
  requireValue(normalized.AppID === publicationAppId(publication2) && normalized.ProcModelID === target2.workflowId && normalized.Key === target2.key && normalized.ListID === "0" && [0, 1].includes(normalized.Status) && normalized.Settings === void 0, "WorkflowNativeBaselineScope", "baseline");
  int64(normalized.DefResourceID, "DefResourceID");
  requireValue(normalized.Deployed ? normalized.Status === 1 && typeof normalized.DeployedDefID === "string" && normalized.DeployedDefID !== "0" : normalized.Status === 0 && normalized.DeployedDefID === "0", "WorkflowNativePublicationState", "baseline");
  if (normalized.Deployed)
    int64(normalized.DeployedDefID, "DeployedDefID");
  requireValue(normalized.DefResourceID !== target2.workflowId && normalized.DefResourceID !== target2.applicationId, "WorkflowNativeIdentity", "DefResourceID");
  const definition = decompressApprovalWorkflowDefinition(normalized.DefResource, signal);
  requireValue(definition.workflowType === 2 && definition.ProcModelAppID === publicationAppId(publication2) && definition.AppListSetID === target2.applicationId && definition.defkey === target2.key && definition.ProcModelListID === null && definition.ProcModelListSetID === null, "WorkflowNativeIdentity", "preservedBaseline");
  return { normalized, definition };
}
function appendWorkflowListFields(variables, additions) {
  if (additions === void 0)
    return variables;
  requireValue(Array.isArray(additions), "InvalidWorkflowListFields", "listFieldAdditions");
  const result = structuredClone(variables);
  for (const addition of additions) {
    exact(addition, ["listrefId", "field"], [], "listFieldAdditions");
    const list = result.listref.find(function(item) {
      return item.id === addition.listrefId;
    });
    requireValue(list && addition.field && typeof addition.field.id === "string" && !list.fields.some(function(item) {
      return item.id === addition.field.id;
    }), "InvalidWorkflowListField", "listrefId/field.id");
    list.fields.push(addition.field);
  }
  return result;
}
var variableGroups = ["basic", "listref", "filter", "tempVars"];
function editApprovalVariables(original, edits, additions) {
  if (edits === void 0)
    return appendWorkflowListFields(original, additions);
  exact(edits, [], [...variableGroups], "variables");
  const result = structuredClone(original);
  for (const key of variableGroups) {
    const entries = edits[key];
    if (entries === void 0)
      continue;
    requireValue(Array.isArray(entries), "InvalidWorkflowVariables", key);
    const seen = /* @__PURE__ */ new Set();
    const group = result[key];
    for (const entry of entries) {
      requireValue(entry && typeof entry.id === "string" && entry.id.trim(), "InvalidWorkflowIdentifier", key);
      requireValue(!seen.has(entry.id), "DuplicateWorkflowVariable", key);
      seen.add(entry.id);
      const index = group.findIndex(function(item) {
        return item.id === entry.id;
      });
      if (index === -1)
        group.push(structuredClone(entry));
      else
        group[index] = structuredClone(entry);
    }
  }
  for (const list of original.listref) {
    const updated = result.listref.find(function(item) {
      return item.id === list.id;
    });
    requireValue(updated && Array.isArray(updated.fields) && list.fields.every(function(field) {
      return updated.fields.some(function(item) {
        return item?.id === field.id;
      });
    }), "WorkflowListFieldRemovalUnsupported", list.id);
  }
  return appendWorkflowListFields(result, additions);
}
function encodeApprovalDraftEdit(baseline, target2, publication2, nodes, forms, signal, listFieldAdditions, variableEdits) {
  const { normalized, definition } = readNativeApprovalBaseline(baseline, target2, publication2, signal);
  const variables = editApprovalVariables(definition.variables, variableEdits, listFieldAdditions);
  const pageurls = forms ?? definition.pageurls;
  if (variableEdits !== void 0)
    validateEditedVariableBindings(pageurls, definition.variables, variables);
  const changedPaths = [
    ...equal2(nodes, definition.childshapes) ? [] : ["/childshapes"],
    ...equal2(pageurls, definition.pageurls) ? [] : ["/pageurls"],
    ...variableGroups.filter(function(key) {
      return !equal2(variables[key], definition.variables[key]);
    }).map(function(key) {
      return "/variables/" + key;
    })
  ];
  requireValue(changedPaths.length > 0, "WorkflowEditUnchanged", "definitionJson");
  const edited = { ...definition, childshapes: nodes, pageurls, variables };
  const detail = { ...normalized, Deployed: false, DefResource: compressApprovalWorkflowDefinition(edited, signal) };
  return { candidate: candidate2("DraftEdit", target2, edited, detail, baseline), changedPaths };
}
function prepareNativeApprovalRename(baseline, name, target2, publication2, signal) {
  const { definition } = readNativeApprovalBaseline(baseline, target2, publication2, signal);
  const renamed = prepareApprovalComponentRename(baseline, name, native_workflow_generated_default.contract.Schema);
  requireValue(renamed.detail.DefResource === baseline.DefResource, "WorkflowBaselinePreservationFailed", "DefResource");
  return candidate2("Rename", target2, definition, renamed.detail, renamed.baseline);
}
export { SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, isNativeScheduledDraftInput, native_workflow_generated_default, scheduledDraftExecutionArguments, scheduledWorkflowExecutionArguments, scheduledConstructionExecutionArguments, rebuildPreservedFinalizedApprovalCreate, encodeApprovalDraftEdit, prepareNativeApprovalRename, workflowNativeFactsHash, workflowNodeContextSnapshot, assertWorkflowNodeContextResourceSource, assertWorkflowNodeContextDefinition, workflowNodeFinalizedContext, workflowNodeRunValidation, prepareNativeApprovalCreate, readNativeApprovalBaseline, WORKFLOW_RESOURCE_MARKER, compressMarkedWorkflowResource, readWorkflowResource, openCurrentResourceAuthority, native_basic_list_generated_default, basic_list_execution_generated_default, DASHBOARD_EXECUTION_BINDING, dashboardSaveToolHash, DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING, dataReportSaveToolHash, FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, formReportSaveToolHash, scheduledWorkflowSaveToolHash, dashboardExecutionBinding, dashboardExecutionArguments, dataReportExecutionBinding, dataReportExecutionArguments, isNativeFormReportDraftInput, formReportNativeBinding, formReportDraftExecutionArguments, anyFormReportExecutionArguments, isNativeDataReportDraftInput, isFormReportNativeBinding, validateDataReportDraftResult, validateDataReportDraftResponse, validateFormReportDraftResult, validateFormReportDraftResponse, validateScheduledDraftResult, validateScheduledDraftSaveResponse, validateFormReportResult, validateDashboardResult, validateDataReportResult, validateFormReportSimulationResponse, validateDataReportSimulationResponse, validateDashboardSimulationResponse, permitsFormReportStatusRepairSnapshots, validateDataReportDraftParent, validateFormReportDraftParent, validateScheduledDraftParent, parseStandaloneWorkflowFlowHtml, decodeStandaloneWorkflowHtml, hasOwnedWorkflowNodeRunValidation, editApprovalVariables, finalizeStandaloneWorkflowNodes, captureWorkflowNodeContext, validateNativeApprovalDefinition, restoreWorkflowNodeContext, native_scheduled_workflow_generated_default, captureCatalogLock, validateScheduledCreateReads, prepareNativeScheduledRename, scheduledNativeContractHash, prepareNativeScheduledCreate, prepareNativeScheduledCarrierRename, prepareScheduledDraftEdit, scheduledConstructionFactsHash, prepareNativeFormReportUpdate, prepareNativeRealSourceFormReport, formReportStatusRepairContractHash, formReportNativeFactsHash, formReportExecutionArguments, realSourceFormReportFactsHash, prepareFormReportDraft, formReportDraftContractHash, formReportDraftSaveResponse, formReportSimulationResponse, dataReportScopes, dataReportResources, prepareDataReportParent, validateDataReportParent, prepareNativeDataReportUpdate, prepareNativeDashboardUpdate, approvalWorkflowInitialViewport, prepareScheduledDraftCreate, prepareScheduledDraftRename, scheduledDraftSaveResponse, dataReportDraftResources, prepareDataReportDraft, dataReportNativeFactsHash, dataReportDraftSaveResponse, dataReportSimulationResponse, dashboardNativeFactsHash2, dashboardSimulationResponse, encodeExistingSchedule, encodeScheduledDraftSettingsEdit, prepareCurrentDataReportGraphSave, prepareScopedFormReportViewColumns, prepareScopedFormReportViews, prepareScopedFormReportUpdate, evaluateStandaloneWorkflowExpression, prepareCurrentDataReportGraph, FormReportParentStatusError };
