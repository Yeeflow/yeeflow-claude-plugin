import "./main-part3.js";
import { exact, object, requireValue, int64, text, workflowGraphElements, assertJson, canonicalJson, WORKFLOW_SAVE_CONTRACT, isScheduledWorkflowExecutionInput, sha256, pinnedTool, checkedWorkflowExecutionInput, matchesMcpEndpoint, isNativeHost, normalizedScopes, WORKFLOW_RESOURCE_PATHS, scopeAllows, rebuildPreservedFinalizedWorkflow, prepareApprovalWorkflow, deepFreeze, listWorkflowInitialLayout, validateListWorkflowBundle, replaceListWorkflowConditions, editListWorkflowTrigger, prepareListWorkflowTrigger, rebuildListWorkflowBundleCreate, prepareListWorkflowBundleUpdate, listWorkflowCaseLabel, LIST_WORKFLOW_NAME, checkedListWorkflowExecutionInput, listWorkflowLogicalTarget, prepareListWorkflowBundle, dashboardStepTypes, dashboardControlTypes, dashboardCollectionStepTypes, ProtocolError, canonicalFormControlType, isNativeGuid, resourcePath, SDK_VERSION, PROTOCOL_VERSION, product, logicalTool, checkedAppExecutionInput, prepareAppCreate, prepareAppSettings, prepareAppResources, submittedAppIds } from "./main-part0.js";
import { parseMcpBody, decodeNotificationRules, validateWorkflowBundleCarrier, encodeWorkflowTriggerCandidate, native_app_generated_default, native_form_generated_default, encodeAppResources, encodeApp } from "./main-part1.js";
import { contentHash, bytesHash, native_agent_copilot_generated_default, resourceDigest, canonicalReleaseJson, LocalResourceCatalog, catalogKind, readReleaseText, productionListObjectWriteHash, productionViewToolHashes } from "./main-part2.js";
import { SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, isNativeScheduledDraftInput, native_workflow_generated_default, scheduledDraftExecutionArguments, scheduledWorkflowExecutionArguments, scheduledConstructionExecutionArguments, rebuildPreservedFinalizedApprovalCreate, encodeApprovalDraftEdit, prepareNativeApprovalRename, workflowNativeFactsHash, workflowNodeContextSnapshot, assertWorkflowNodeContextResourceSource, assertWorkflowNodeContextDefinition, workflowNodeFinalizedContext, workflowNodeRunValidation, prepareNativeApprovalCreate, readNativeApprovalBaseline, WORKFLOW_RESOURCE_MARKER, compressMarkedWorkflowResource, readWorkflowResource, openCurrentResourceAuthority, native_basic_list_generated_default } from "./main-part3.js";


// dist/runtime/workflow-native-reads.js
function workflowPrincipalFromReads(reads, target2) {
  exact(reads, ["contract", "components", "principal", "keyCheck"], ["listMetadata"], "reads");
  object(parseMcpBody(reads.contract), "contract");
  const components = object(parseMcpBody(reads.components), "components");
  requireValue(components.Status === 0 && Array.isArray(components.Data), "WorkflowComponentsUnavailable", "components");
  requireValue(components.TotalCount === void 0 || components.TotalCount === null || components.TotalCount === components.Data.length, "WorkflowComponentsUnavailable", "TotalCount");
  const seen = /* @__PURE__ */ new Set();
  for (const item of components.Data) {
    const value = object(item, "component"), id2 = int64(value.ID, "component/ID");
    requireValue(typeof value.Name === "string" && !seen.has(id2), "WorkflowComponentsUnavailable", "components");
    seen.add(id2);
    requireValue(id2 !== target2.workflowId, "WorkflowIdentityAlreadyExists", "components");
  }
  const check2 = exact(parseMcpBody(reads.keyCheck), ["Exists", "Key"], [], "keyCheck");
  requireValue(check2.Key === target2.key && check2.Exists === false, "WorkflowKeyUnavailable", "keyCheck");
  return workflowPrincipalFromCurrentUser(reads.principal);
}
function workflowPrincipalFromCurrentUser(response3) {
  const current = object(parseMcpBody(response3), "principal"), user = object(current.Data, "user");
  requireValue(response3.isError !== true && current.Status === 0 && user.Status === "Enabled" && user.Deleted !== true, "UntrustedWorkflowPrincipal", "principal");
  return { id: int64(user.AccountID), name: text(user.Name, "Name"), source: "McpCurrentUser", sourceHash: contentHash(current) };
}
function validateStandaloneWorkflowListMappings(body, reads) {
  requireValue(Array.isArray(reads), "WorkflowListMetadataRequired", "listMetadata");
  const lists = /* @__PURE__ */ new Map();
  for (const read3 of reads) {
    exact(read3, ["toolName", "arguments", "response"], [], "listMetadata");
    exact(read3.arguments, ["applicationId", "listId"], [], "listMetadata.arguments");
    const app = int64(read3.arguments.applicationId), id2 = int64(read3.arguments.listId);
    const result = object(parseMcpBody(read3.response), "listMetadata.response");
    const data3 = object(result.Data, "listMetadata.response.Data");
    const key = app + "/" + id2;
    requireValue(read3.toolName === "appbuilder_list_metadata_get" && read3.response.isError !== true && result.Status === 0 && data3.ListId === id2 && data3.ListSetId === app && typeof data3.AppId === "number" && Number.isInteger(data3.AppId) && Array.isArray(data3.Fields) && !lists.has(key), "WorkflowListMetadataMismatch", key);
    const columns = /* @__PURE__ */ new Map();
    for (const field of data3.Fields) {
      const { Definition } = object(field, "listMetadata.Fields");
      const definition = object(Definition, "listMetadata.Fields.Definition"), name = text(definition.FieldName, "FieldName");
      requireValue(!columns.has(name), "WorkflowListMetadataMismatch", key + "/" + name);
      columns.set(name, definition.FieldType);
    }
    lists.set(key, { appId: data3.AppId, columns });
  }
  for (const node of workflowGraphElements(body.childshapes)) {
    if (node.stencil.id !== "ContentList")
      continue;
    requireValue(node.properties.listtype === "select", "WorkflowTargetListRequired", node.id);
    const { appid, listsetid, listid, listdatas, type: type3 } = node.properties;
    const key = int64(listsetid) + "/" + int64(listid);
    const destination = lists.get(key);
    requireValue(destination && destination.appId === appid, "WorkflowListMetadataRequired", key);
    if (!Array.isArray(listdatas))
      continue;
    const assigned = /* @__PURE__ */ new Set();
    for (const entry of listdatas) {
      const { Columns, Per } = object(entry, "ContentList.listdatas"), name = text(Columns, "Columns");
      requireValue(destination.columns.has(name) && !assigned.has(name), "WorkflowListMappingFieldInvalid", key + "/" + name);
      assigned.add(name);
      const fieldType = String(destination.columns.get(name)).toLowerCase();
      requireValue(Per === "0" || type3 === "edit" && ["bigint", "int", "integer", "number", "decimal", "double", "float"].includes(fieldType), "WorkflowListMappingOperatorInvalid", key + "/" + name);
    }
  }
}

// dist/runtime/workflow-draft-edit-authority.js
var authorities = /* @__PURE__ */ new WeakMap();
async function withWorkflowDraftEditAuthority(input2, use) {
  assertJson(input2);
  const authority = Object.freeze({});
  authorities.set(authority, contentHash(input2));
  try {
    return await use(authority);
  } finally {
    authorities.delete(authority);
  }
}
function assertWorkflowDraftEditAuthority(input2, authority) {
  assertJson(input2);
  requireValue(authority && authorities.get(authority) === contentHash(input2), "WorkflowExecutionAuthorityRequired", "draftEdit");
}

// dist/runtime/workflow-execution.js
var json13 = function(value) {
  assertJson(value);
  return value;
};
var same22 = function(a, b) {
  return canonicalJson(json13(a)) === canonicalJson(json13(b));
};
var WORKFLOW_EXECUTION_BINDING = "codex-local-workflow-t20-v1";
var WORKFLOW_NATIVE_SAVE_BINDING = "codex-native-workflow-t20-preserved-save-v1";
var workflowSaveContractHash = contentHash(json13(WORKFLOW_SAVE_CONTRACT));
function isLocalWorkflowBinding(binding) {
  return binding === WORKFLOW_EXECUTION_BINDING || binding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || binding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING;
}
function isWorkflowStoreBinding(binding) {
  return isLocalWorkflowBinding(binding) || binding === WORKFLOW_NATIVE_SAVE_BINDING || binding === SCHEDULED_WORKFLOW_DRAFT_BINDING;
}
function isNativeWorkflowExecutionInput(input2) {
  return input2?.objectKind === "Workflow" && "nativeSaveContractHash" in input2 && input2.nativeSaveContractHash === workflowSaveContractHash;
}
function workflowExecutionBinding(input2) {
  if (isNativeScheduledDraftInput(input2))
    return SCHEDULED_WORKFLOW_DRAFT_BINDING;
  if (isScheduledWorkflowExecutionInput(input2))
    return input2.preparation.kind === "ScheduledRename" ? SCHEDULED_WORKFLOW_EXECUTION_BINDING : SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING;
  return input2.nativeSaveContractHash !== void 0 ? WORKFLOW_NATIVE_SAVE_BINDING : WORKFLOW_EXECUTION_BINDING;
}
var workflowSaveToolHash = sha256(native_workflow_generated_default.tools[pinnedTool("appbuilder_component_save")].declarationHash);
function rebuildPreservedWorkflowExecutionArguments(value) {
  if (isNativeScheduledDraftInput(value))
    return scheduledDraftExecutionArguments(value);
  if (isScheduledWorkflowExecutionInput(value))
    return value.preparation.kind === "ScheduledRename" ? scheduledWorkflowExecutionArguments(value) : scheduledConstructionExecutionArguments(value);
  const input2 = checkedWorkflowExecutionInput(value), pub = input2.publication;
  if (input2.nativeSaveContractHash !== void 0)
    requireValue(input2.nativeSaveContractHash === workflowSaveContractHash, "WorkflowSaveContractMismatch", "nativeSaveContractHash");
  exact(pub, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "publication.parameters");
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && matchesMcpEndpoint(pub) && isNativeHost(pub.host) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0", "WorkflowPublicationMismatch", "publication");
  text(pub.pluginVersion, "pluginVersion");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const path of WORKFLOW_RESOURCE_PATHS)
    requireValue(scopeAllows(path, scopes), "ResourceScopeDenied", path);
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target2 } = input2.target;
  const preparation = input2.preparation;
  let rebuilt;
  if (input2.operation === "Create") {
    exact(preparation, ["kind", "input", "nativeIds", "reads"], [], "preparation");
    requireValue(preparation.kind === "Create", "WorkflowPreparationMismatch", "preparation");
    const reads = preparation.reads;
    const principal = workflowPrincipalFromReads(reads, target2);
    requireValue(same22(principal, preparation.input.principal) && same22(preparation.input.target, target2), "WorkflowPreparationMismatch", "source");
    const snapshot = input2.nodeContextSnapshot;
    requireValue(same22(snapshot.material.identity.target, target2) && snapshot.material.identity.principalId === principal.id && same22(snapshot.material.context, preparation.input.finalizedContext) && same22(snapshot.material.graph.nodes, preparation.input.definitionJson?.childshapes), "WorkflowNodeContextDefinitionMismatch", "preservedSource");
    const prepared2 = rebuildPreservedFinalizedWorkflow({ ...preparation.input, resources: input2.resources });
    if (snapshot.kind === "StandaloneWorkflowNodeSnapshot")
      validateStandaloneWorkflowListMappings(prepared2.definition.definitionJson, reads.listMetadata ?? []);
    rebuilt = rebuildPreservedFinalizedApprovalCreate(prepared2, pub, preparation.nativeIds);
  } else if (preparation.kind === "ApprovalDraftEdit") {
    exact(preparation, ["kind", "baseline", "principal", "actionPermissionsHash"], ["confirmedCreate", "forms", "listFieldAdditions", "variables"], "preparation");
    sha256(preparation.actionPermissionsHash);
    const snapshot = input2.nodeContextSnapshot;
    requireValue(same22(snapshot.material.identity.target, target2) && snapshot.material.identity.principalId === preparation.principal.id, "WorkflowNodeContextDefinitionMismatch", "preservedSource");
    const edit = encodeApprovalDraftEdit(preparation.baseline, target2, pub, snapshot.material.graph.nodes, preparation.forms, void 0, preparation.listFieldAdditions, preparation.variables);
    requireValue(same22(edit.candidate.definition.variables, snapshot.material.context.workflow.variables), "WorkflowParentFrameMismatch", "variables");
    requireValue(same22(edit.changedPaths, input2.changedPaths), "WorkflowCandidateMismatch", "changedPaths");
    rebuilt = edit.candidate;
  } else {
    exact(preparation, ["kind", "baseline", "name", "principal"], [], "preparation");
    requireValue(preparation.kind === "Rename", "WorkflowPreparationMismatch", "preparation");
    rebuilt = prepareNativeApprovalRename(preparation.baseline, preparation.name, target2, pub);
  }
  requireValue(same22(rebuilt, input2.definition), "WorkflowNativeCandidateMismatch", "definition");
  requireValue(input2.nativeFactsHash === workflowNativeFactsHash, "WorkflowNativeFactsMismatch", "facts");
  return json13(rebuilt.request);
}
var workflowExecutionArguments = rebuildPreservedWorkflowExecutionArguments;
var executionAuthorities = /* @__PURE__ */ new WeakMap();
function isWorkflowDraftEdit(input2) {
  if (input2.objectKind !== "Workflow" || !input2.preparation || typeof input2.preparation !== "object" || !("kind" in input2.preparation))
    return false;
  return input2.preparation.kind === "ApprovalDraftEdit" || input2.preparation.kind === "ScheduledDraftEdit";
}
function requiresWorkflowExecutionAuthority(input2) {
  return isWorkflowDraftEdit(input2) || input2.objectKind === "Workflow" && input2.operation === "Create" && input2.builderBindings !== void 0;
}
function issueWorkflowExecutionAuthority(value, capability2, services) {
  const input2 = checkedWorkflowExecutionInput(value);
  requireValue(requiresWorkflowExecutionAuthority(input2) && input2.preparation.kind === "Create", "WorkflowAuthorityOutsideCompleteCreate", "input");
  const snapshot = workflowNodeContextSnapshot(capability2), binding = input2.builderBindings.find(function(item) {
    return item.agentType === "WorkflowNodeAgent";
  });
  requireValue(same22(input2.nodeContextSnapshot, snapshot), "WorkflowNodeContextDefinitionMismatch", "snapshot");
  requireValue(snapshot.material.identity.environment === input2.publication.environment && snapshot.material.identity.host === input2.publication.host && snapshot.material.identity.endpoint === input2.publication.endpoint, "WorkflowNodeContextIdentityMismatch", "publication");
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...target2 } = input2.target;
  assertWorkflowNodeContextResourceSource(capability2, input2.resourceRelease, binding);
  assertWorkflowNodeContextDefinition(capability2, target2, json13(input2.preparation.input.definitionJson.childshapes));
  requireValue(same22(input2.preparation.input.finalizedContext, workflowNodeFinalizedContext(capability2)), "WorkflowNodeContextDefinitionMismatch", "finalizedContext");
  const validation = workflowNodeRunValidation(capability2, services);
  const rebuilt = prepareNativeApprovalCreate(prepareApprovalWorkflow({ ...input2.preparation.input, resources: input2.resources }, validation), input2.preparation.input.principal, input2.publication, input2.preparation.nativeIds, void 0, validation);
  requireValue(same22(rebuilt, input2.definition), "WorkflowNativeCandidateMismatch", "definition");
  rebuildPreservedWorkflowExecutionArguments(input2);
  const authority = Object.freeze({});
  executionAuthorities.set(authority, contentHash(json13(input2)));
  return authority;
}
function assertWorkflowExecutionAuthority(input2, authority) {
  if (isWorkflowDraftEdit(input2))
    return assertWorkflowDraftEditAuthority(input2, authority);
  if (!requiresWorkflowExecutionAuthority(input2))
    return;
  requireValue(authority && executionAuthorities.get(authority) === contentHash(json13(input2)), "WorkflowExecutionAuthorityRequired", "completeCreate");
}
function validateWorkflowResult(result) {
  requireValue(result.status !== "Succeeded" && result.receipt === void 0, "WorkflowIdentityReceiptUnconfirmed", "result");
  for (const receipt of result.partialReceipts) {
    requireValue(receipt.kind === "McpBoolean" || receipt.kind === "HostAcknowledged", "WorkflowIdentityReceiptUnconfirmed", "partialReceipts");
    exact(receipt, receipt.kind === "McpBoolean" ? ["kind", "acknowledged"] : ["kind"], [], "acknowledgement");
    requireValue(receipt.kind !== "McpBoolean" || receipt.acknowledged === true, "InvalidWorkflowAcknowledgement", "acknowledgement");
  }
}
function workflowSimulationResponse(response3) {
  assertJson(response3);
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "WorkflowIdentityReceiptUnconfirmed", paths: [], source: "Transport", disposition: "manual" }
  };
  const raw2 = response3;
  try {
    const body = parseMcpBody(raw2);
    if (typeof body.Status === "number" || typeof body.Status === "string")
      result.actualStatus = body.Status;
    const observations = [...Array.isArray(body.PartialReceipts) ? body.PartialReceipts : [], ...body.Receipt ? [body.Receipt] : []];
    if (body.Status === 0 && body.Data === true)
      observations.unshift({ kind: "McpBoolean", acknowledged: true });
    for (const value of observations) {
      try {
        const r = value;
        validateWorkflowResult({ ...result, partialReceipts: [r] });
        if (!result.partialReceipts.some(function(prior) {
          return same22(prior, r);
        }))
          result.partialReceipts.push(structuredClone(r));
      } catch {
      }
    }
  } catch {
  }
  if (typeof raw2.serverRequestId === "string" && raw2.serverRequestId.trim().length > 0)
    result.serverRequestId = raw2.serverRequestId;
  return { result, observation: { kind: "WorkflowSimulationResponse", rawResponse: response3, responseHash: contentHash(response3) } };
}
function validateWorkflowSimulationObservation(result, observation) {
  requireValue(observation, "WorkflowSimulationObservationRequired", "observation");
  exact(observation, ["kind", "rawResponse", "responseHash"], [], "observation");
  const rebuilt = workflowSimulationResponse(observation.rawResponse);
  requireValue(same22(rebuilt.observation, observation) && same22(rebuilt.result, result), "WorkflowSimulationObservationMismatch", "observation");
}
function validateApprovalDraftEditReadback(input2, response3) {
  requireValue(input2.preparation.kind === "ApprovalDraftEdit", "WorkflowDraftReadbackOutsideEdit", "preparation");
  const raw2 = response3;
  const body = object(parseMcpBody(raw2), "readback");
  assertJson(body);
  requireValue(raw2.isError !== true && body.Status === 0, "WorkflowDraftReadbackUnconfirmed", "Status");
  const data3 = object(body.Data, "readback.Data");
  const current = readNativeApprovalBaseline(data3, input2.target, input2.publication);
  const args = object(workflowExecutionArguments(input2), "arguments"), submitted = object(args.detail, "detail");
  requireValue(same22({ ...current.normalized, Deployed: false }, submitted) && same22(current.definition, input2.definition.definition), "WorkflowDraftReadbackMismatch", "definition");
  return contentHash(response3);
}
function workflowNativeSaveResponse(input2, requestHash, rawResponse) {
  return buildWorkflowSaveOutcome(input2, requestHash, rawResponse);
}
function buildWorkflowSaveOutcome(input2, requestHash, rawResponse, readbackResponse) {
  requireValue(input2.target.workflowType === 2 && input2.nativeSaveContractHash === workflowSaveContractHash, "WorkflowSaveContractMismatch", "input");
  const args = workflowExecutionArguments(input2);
  const detail = args.detail;
  const result = {
    status: "Unknown",
    partialReceipts: [],
    error: { code: "WorkflowSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" }
  };
  try {
    const raw2 = rawResponse, body = parseMcpBody(raw2);
    if (typeof body.Status === "number" || typeof body.Status === "string")
      result.actualStatus = body.Status;
    if (raw2.isError !== true && body.Status === 0 && (body.Data === void 0 || body.Data === true) && (input2.preparation.kind !== "ApprovalDraftEdit" || Object.keys(body).every(function(key) {
      return ["Status", "Data", "Message", "PartialReceipts", "TotalCount"].includes(key);
    }) && (body.TotalCount == null || body.TotalCount === 0)) && body.Receipt === void 0 && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)) {
      const readbackHash = input2.preparation.kind === "ApprovalDraftEdit" && readbackResponse !== void 0 ? validateApprovalDraftEditReadback(input2, readbackResponse) : void 0;
      result.status = "Succeeded";
      delete result.error;
      const t = input2.target;
      result.receipt = {
        kind: "WorkflowSaveAcknowledgement",
        source: "CompletedSaveAndPreservedRequest",
        applicationId: t.applicationId,
        appId: t.appId,
        workspaceId: t.workspaceId,
        workflowId: t.workflowId,
        key: t.key,
        workflowType: 2,
        definitionResourceId: String(detail.DefResourceID),
        requestHash: sha256(requestHash),
        responseHash: contentHash(rawResponse),
        saveContractHash: sha256(workflowSaveContractHash),
        ...readbackHash ? { readbackHash: sha256(readbackHash) } : {}
      };
    }
    if (typeof raw2.serverRequestId === "string" && (raw2.serverRequestId.length > 0 || input2.preparation.kind !== "ApprovalDraftEdit"))
      result.serverRequestId = raw2.serverRequestId;
  } catch {
  }
  const workflowSaveResponse = {
    kind: "WorkflowSaveResponse",
    rawResponse: structuredClone(rawResponse),
    responseHash: contentHash(rawResponse),
    ...readbackResponse === void 0 ? {} : { readbackResponse: structuredClone(readbackResponse) }
  };
  return { result, workflowSaveResponse };
}
function validateNativeWorkflowResult(input2, requestHash, result) {
  requireValue(input2.nativeSaveContractHash === workflowSaveContractHash && input2.target.workflowType === 2, "WorkflowSaveContractMismatch", "input");
  requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === "WorkflowSaveAcknowledgement"), "WorkflowSaveReceiptMismatch", "receipt");
  if (result.receipt?.kind === "WorkflowSaveAcknowledgement") {
    const r = result.receipt, t = input2.target, args = workflowExecutionArguments(input2);
    requireValue(r.source === "CompletedSaveAndPreservedRequest" && r.applicationId === t.applicationId && r.appId === t.appId && r.workspaceId === t.workspaceId && r.workflowId === t.workflowId && r.key === t.key && r.workflowType === 2 && r.definitionResourceId === args.detail.DefResourceID && r.requestHash === requestHash && r.saveContractHash === workflowSaveContractHash, "WorkflowSaveReceiptMismatch", "receipt");
    if (input2.preparation.kind !== "ApprovalDraftEdit")
      requireValue(r.readbackHash === void 0, "WorkflowSaveReadbackOutsideEdit", "receipt.readbackHash");
  }
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && result.receipt?.kind === "WorkflowSaveAcknowledgement", "WorkflowSaveReceiptRequired", "result");
}
function validateWorkflowSaveResponse(input2, requestHash, result, response3) {
  requireValue(response3, "WorkflowSaveResponseRequired", "response");
  exact(response3, ["kind", "rawResponse", "responseHash"], ["readbackResponse"], "response");
  const rebuilt = buildWorkflowSaveOutcome(input2, requestHash, response3.rawResponse, response3.readbackResponse);
  requireValue(same22(result, rebuilt.result) && same22(response3, rebuilt.workflowSaveResponse), "WorkflowSaveResponseMismatch", "response/result");
  validateNativeWorkflowResult(input2, requestHash, result);
}

// dist/contracts/list-workflow-store-policies.generated.js
var policies = [
  {
    "relativePath": "defaults/datalist/workflow-bundle/submission.json",
    "sourcePath": "docs/plugins/shared-builder/List-workflow-native-submit.uat.20261109.json",
    "content": '{\n  "formatVersion": "T15-NativeSubmit-1.0",\n  "capturedAt": "2026-11-09",\n  "prohibitedResourceRootKeys": [\n    "listInfo",\n    "listFields"\n  ],\n  "source": {\n    "kind": "DirectUserClarification",\n    "questionRef": "call_hiv7iulgmwLv2iI94FvZYANb",\n    "statement": "listInfo, listFields不应该在提交的请求里."\n  },\n  "readContext": "Validate and retain in local hostReads; omit from native submission definition",\n  "updateProjection": "Preserve original baseline; strip only these read-context keys and recompress when present; otherwise preserve original DefResource bytes",\n  "originalSaveOutcome": "Unknown; clarification alone does not confirm NoWrite"\n}\n',
    "contentHash": "399f7007c7cb0f271f87d872187a4a82b4fcdc45faf837964e97cd113fdfbe83",
    "kind": "Default"
  },
  {
    "relativePath": "defaults/datalist/workflow-bundle/layout.json",
    "sourcePath": "docs/plugins/shared-builder/List-workflow-layout.uat.20261109.json",
    "content": '{\n  "formatVersion": "T15-LayoutRepair-1.0",\n  "capturedAt": "2026-11-09",\n  "source": "Direct user manual-save attachment; retained in start-layout comparison",\n  "knownBroken": {\n    "start": {"x": 0, "y": 0},\n    "end": {"x": 0, "y": 0},\n    "graphposition": {"x": 889.5, "y": 278.5, "width": 473, "height": 61}\n  },\n  "repair": {\n    "start": {"x": 200, "y": 200},\n    "end": {"x": 465, "y": 200},\n    "graphposition": {"x": 200, "y": 200, "width": 475, "height": 60}\n  },\n  "changedDecodedPaths": ["/childshapes/0/position", "/childshapes/1/position", "/graphposition"],\n  "eventDiameter": 60,\n  "command": "SaveOnly",\n  "runtimeProven": false\n}\n',
    "contentHash": "e8034560f920128f886e8caddf44622cfed7813de65226dad86eb66e60125147",
    "kind": "Default"
  },
  {
    "relativePath": "defaults/datalist/workflow-bundle/deployment-sentinel.json",
    "sourcePath": "docs/plugins/shared-builder/List-workflow-deployment-sentinel.uat.20261109.json",
    "content": '{\n  "formatVersion": "T15-RetainedDeploymentSentinel-1.0",\n  "scope": "Local compatibility for an unchanged undeployed read baseline; native write acceptance unproven",\n  "writeSchema": {\n    "tool": "appbuilder_list_contract",\n    "target": "WorkflowBundle",\n    "mode": "Update",\n    "responsePath": ".ai-builder/test-runs/shared-builder/t15/start-layout-20261109/layout-update-contract.response.safe.json",\n    "sha256": "98e5f0c8fd19bd2c61b680c9926b7dbaf469efba07f0cba7f28760eb32789a60",\n    "pointer": "/InputSchema/properties/input/properties/Definition/properties/WorkflowBundle/properties/Workflow/properties/DeployedDefID",\n    "definition": {\n      "type": "string",\n      "format": "int64"\n    },\n    "minimumDeclared": false,\n    "originalSchemaPreserved": true\n  },\n  "actualReadBaseline": {\n    "tool": "appbuilder_list_object_get",\n    "responsePath": ".ai-builder/test-runs/shared-builder/t15/start-layout-20261109/layout-update-baseline.response.safe.json",\n    "sha256": "5fa3c946f2faf21edddd9aab29112ada29120a059895e3d336268073efac05ca",\n    "pointer": "/Data/WorkflowBundle/Workflow",\n    "DeployedDefID": "0",\n    "Deployed": false,\n    "AppID": 41,\n    "ListID": "2115956900214738944",\n    "ProcModelID": "2119610506003079169",\n    "MappingID": "2119610506003079168"\n  },\n  "compatibilityPolicy": {\n    "sourcePath": "docs/plugins/shared-builder/Schema-validation-compatibility.md",\n    "sha256": "e34198463a0911582851625a8a5afccf05e13d861becb593379b093564b9a2e7",\n    "basis": "Preserve trusted unchanged baseline; use the unchanged actual schema, type/enum/required/unknown member checks. No global ID relaxation.",\n    "allowedOnly": "WorkflowBundle Update, request and complete same-target baseline both Deployed=false/DeployedDefID=\\"0\\"",\n    "forbidden": [\n      "Missing baseline",\n      "Positive deployed definition changed to zero",\n      "Published baseline changed to undeployed zero",\n      "Create",\n      "Other zero IDs",\n      "Cross-owner baseline"\n    ]\n  },\n  "productLongSourceRead": false,\n  "nativeWriteWithRetainedZeroPerformed": false,\n  "formalStoreReceiptProven": false\n}\n',
    "contentHash": "0e3cce8ad892d3ac7dedc1609b626ca2ae63f65d86f0fcc899a9168ca22cf632",
    "kind": "Default"
  }
];
var list_workflow_store_policies_generated_default = policies;

// dist/contracts/list-workflow-native-codec.generated.js
var facts = {
  "formatVersion": "T15-NativeCodec-1.0",
  "capturedAt": "2026-11-09",
  "scope": "Finite Type1 local SaveOnly preflight; no native submission or saved identity",
  "marker": "::brotli::",
  "readFormats": [
    "Base64Utf8Json",
    "MarkedBrotli"
  ],
  "writeFormat": "Base64(marker+Brotli UTF-8 JSON)",
  "rootTemplate": {
    "flowPage": [],
    "iconURL": "",
    "lineType": "rounded",
    "graphposition": {
      "x": 889.5,
      "y": 278.5,
      "width": 473,
      "height": 61
    },
    "graphzoom": 1
  },
  "descriptionProjection": "Native Mapping omits the unsupported Description member; domain-derived Description and Workflow.Description remain. Persistence not proven.",
  "publicationRule": {
    "source": "Human clarification in current T15 chat",
    "unpublishedCannotExecute": true,
    "saveOnlyCommand": {
      "Status": 0,
      "Deployed": false
    },
    "commandAcceptedByServer": false
  },
  "humanCompressionSource": {
    "userMessage": "01a1be03-9e79-75a1-80de-c535dd74698c",
    "sourceKind": "HumanMessageWithExternalWindowsReferences",
    "windowsSourcesReadLocally": false,
    "lengthEqualityFallbackBugReproduced": false
  },
  "references": [
    {
      "key": "test2task",
      "responsePath": ".ai-builder/test-runs/shared-builder/t15/service-facts-20261109/reference-test2task.response.local.json",
      "responseSha256": "2679572b4868a1509f6352328f149641888204578165d1c4282cdf0421c5bf27",
      "decodedRootKeys": [
        "childshapes",
        "pageurls",
        "variables",
        "flowPage",
        "ProcModelListID",
        "ProcModelAppID",
        "ProcModelListSetID",
        "AppListSetID",
        "iconURL",
        "listInfo",
        "listFields",
        "lineType",
        "graphposition",
        "graphzoom"
      ],
      "mappingKeys": [
        "ID",
        "ListID",
        "Method",
        "Setting",
        "Title",
        "DefKey",
        "FieldName"
      ],
      "readEncoding": "Base64Utf8Json",
      "nativeType": 1,
      "nodeTypes": [
        "StartNoneEvent",
        "SequenceFlow",
        "MultiAssignmentTask"
      ]
    },
    {
      "key": "tdtc",
      "responsePath": ".ai-builder/test-runs/shared-builder/t15/service-facts-20261109/reference-tdtc.response.local.json",
      "responseSha256": "e23f2297d839bb42ef3d5f6d344ea46c2c2c8e8c60fe71de50757fecfa7dc285",
      "decodedRootKeys": [
        "childshapes",
        "pageurls",
        "variables",
        "flowPage",
        "ProcModelListID",
        "ProcModelAppID",
        "ProcModelListSetID",
        "AppListSetID",
        "iconURL",
        "defkey",
        "listInfo",
        "listFields",
        "listCraft",
        "lineType",
        "graphposition",
        "graphzoom"
      ],
      "mappingKeys": [
        "ID",
        "ListID",
        "Method",
        "Setting",
        "Title",
        "DefKey",
        "FieldName"
      ],
      "readEncoding": "Base64Utf8Json",
      "nativeType": 1,
      "nodeTypes": [
        "StartNoneEvent",
        "SequenceFlow",
        "MultiAssignmentTask"
      ]
    }
  ],
  "originalPinsSha256": "8f51960a576b741eb96d732f85c1a06fafd708d3fc0df21d5467923acc8a36d3",
  "T20Input": {
    "commit": "c905120636c83e7c4609b5006cc24467447b710d",
    "path": "docs/plugins/shared-builder/task-results/T20-follow-up-inputs.native-codec-20261109.md",
    "sha256": "7711b362bdc2b83511506395141b91cf6efa9ef7759fb0def565a07a67a23e33"
  },
  "unknownCase": {
    "status": "Unknown",
    "applicationId": "2115949048789471233",
    "listId": "2115956900214738944",
    "key": "t15-uat-list-workflow-20261106",
    "mappingId": "2119610506003079168",
    "workflowId": "2119610506003079169",
    "definitionResourceId": "2119610506003079170",
    "triggerIds": [
      "2119610506003079171",
      "2119610506003079172"
    ],
    "requestPath": ".ai-builder/test-runs/shared-builder/t15/native-mcp-20261109/create-request.local.json",
    "requestFileSha256": "36d56f8195f0fbd56152082c0f6f3d60c6f87ff51b9db0d6834287fc29c73b67",
    "responseSha256": "9af0be68f6b201bd5c451216be91f60e573e3f73d6ab197a1f715fbc59ed1d43",
    "nativeSaveCalls": 1,
    "updateCalls": 0,
    "formalIdentity": null,
    "automaticReplay": false
  },
  "systemFieldSentinels": [
    {
      "FieldID": "-1",
      "FieldName": "ListDataID",
      "FieldType": "Bigint",
      "FieldIndex": 0,
      "ListID": "0",
      "Status": 2,
      "Category": 0,
      "DisplayName": "Id",
      "InternalName": "ListDataID",
      "Type": "input",
      "Rules": {
        "displayLabel": true,
        "readonly": true
      },
      "IsSort": true,
      "IsIndex": false,
      "IsSystem": true,
      "IsUnique": false,
      "Created": "2026-10-30T00:02:47.0000000+00:00",
      "Modified": "0001-01-01T00:00:00.0000000+00:00"
    },
    {
      "FieldID": "-2",
      "FieldName": "CreatedBy",
      "FieldType": "Bigint",
      "FieldIndex": 0,
      "ListID": "0",
      "Status": 2,
      "Category": 0,
      "DisplayName": "Created By",
      "InternalName": "CreatedBy",
      "Type": "identity-picker",
      "Rules": {
        "displayLabel": true,
        "readonly": true
      },
      "IsSort": true,
      "IsIndex": false,
      "IsSystem": true,
      "IsUnique": false,
      "Created": "2026-10-30T00:02:47.0000000+00:00",
      "Modified": "0001-01-01T00:00:00.0000000+00:00"
    },
    {
      "FieldID": "-3",
      "FieldName": "ModifiedBy",
      "FieldType": "Bigint",
      "FieldIndex": 0,
      "ListID": "0",
      "Status": 2,
      "Category": 0,
      "DisplayName": "Modified By",
      "InternalName": "ModifiedBy",
      "Type": "identity-picker",
      "Rules": {
        "displayLabel": true,
        "readonly": true
      },
      "IsSort": true,
      "IsIndex": false,
      "IsSystem": true,
      "IsUnique": false,
      "Created": "2026-10-30T00:02:47.0000000+00:00",
      "Modified": "0001-01-01T00:00:00.0000000+00:00"
    },
    {
      "FieldID": "-4",
      "FieldName": "Created",
      "FieldType": "Datetime",
      "FieldIndex": 0,
      "ListID": "0",
      "Status": 2,
      "Category": 0,
      "DisplayName": "Created Time",
      "InternalName": "Created",
      "Type": "datepicker",
      "Rules": {
        "displayLabel": true,
        "readonly": true,
        "showtime": true,
        "dateformat": "0"
      },
      "IsSort": true,
      "IsIndex": false,
      "IsSystem": true,
      "IsUnique": false,
      "Created": "2026-10-30T00:02:47.0000000+00:00",
      "Modified": "0001-01-01T00:00:00.0000000+00:00"
    },
    {
      "FieldID": "-5",
      "FieldName": "Modified",
      "FieldType": "Datetime",
      "FieldIndex": 0,
      "ListID": "0",
      "Status": 2,
      "Category": 0,
      "DisplayName": "Modified Time",
      "InternalName": "Modified",
      "Type": "datepicker",
      "Rules": {
        "displayLabel": true,
        "readonly": true,
        "showtime": true,
        "dateformat": "0"
      },
      "IsSort": true,
      "IsIndex": false,
      "IsSystem": true,
      "IsUnique": false,
      "Created": "2026-10-30T00:02:47.0000000+00:00",
      "Modified": "0001-01-01T00:00:00.0000000+00:00"
    }
  ]
};
var list_workflow_native_codec_generated_default = facts;

// dist/contracts/list-workflow-native-submit.generated.js
var policy = {
  "formatVersion": "T15-NativeSubmit-1.0",
  "capturedAt": "2026-11-09",
  "prohibitedResourceRootKeys": [
    "listInfo",
    "listFields"
  ],
  "source": {
    "kind": "DirectUserClarification",
    "questionRef": "call_hiv7iulgmwLv2iI94FvZYANb",
    "statement": "listInfo, listFields不应该在提交的请求里."
  },
  "readContext": "Validate and retain in local hostReads; omit from native submission definition",
  "updateProjection": "Preserve original baseline; strip only these read-context keys and recompress when present; otherwise preserve original DefResource bytes",
  "originalSaveOutcome": "Unknown; clarification alone does not confirm NoWrite"
};
var list_workflow_native_submit_generated_default = policy;

// dist/contracts/native-bundle.generated.js
var pins7 = {
  "adapterBinding": "codex-native-list-workflow-bundle-v1",
  "capturedAt": "2026-11-06",
  "contractHash": "a0305590189bf052c39fd4ccc0036b76229a6ecc1059bc978bd6eebadd162c12",
  "createOperation": {
    "DefinitionMember": "WorkflowBundle",
    "InputSchema": {
      "properties": {
        "applicationId": {
          "type": "string"
        },
        "input": {
          "properties": {
            "Definition": {
              "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.",
              "properties": {
                "Layout": {
                  "properties": {
                    "Ext1": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext2": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext3": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "IsDefault": {
                      "type": "boolean"
                    },
                    "IsItemPerm": {
                      "type": "boolean"
                    },
                    "LayoutID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "LayoutInResources": {
                      "items": {
                        "properties": {
                          "ID": {
                            "description": "ID generated using the Snowflake algorithm.",
                            "format": "int64",
                            "type": "string"
                          },
                          "RefId": {
                            "format": "int64",
                            "type": "string"
                          },
                          "Resource": {
                            "type": [
                              "string",
                              "null"
                            ]
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "LayoutView": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Perms": {
                      "items": {
                        "properties": {
                          "Perm": {
                            "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                            "type": "integer"
                          },
                          "PermObjID": {
                            "description": "ID of the permission subject identified by PermType.",
                            "format": "int64",
                            "type": "string"
                          },
                          "PermType": {
                            "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                            "type": "integer"
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "Title": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "Notification": {
                  "properties": {
                    "CategoryID": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Content": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "From": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Receiver": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Rules": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "SendType": {
                      "type": "integer"
                    },
                    "Status": {
                      "type": "integer"
                    },
                    "Subject": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Title": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "PublicForm": {
                  "properties": {
                    "Code": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Desc": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Name": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "RefId": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Resource": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Status": {
                      "type": "integer"
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "WorkflowBundle": {
                  "properties": {
                    "Mapping": {
                      "properties": {
                        "DefKey": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext1": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext2": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext3": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "FieldName": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "ID": {
                          "description": "ID generated using the Snowflake algorithm.",
                          "format": "int64",
                          "type": "string"
                        },
                        "ListID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Method": {
                          "type": "integer"
                        },
                        "Setting": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Title": {
                          "type": [
                            "string",
                            "null"
                          ]
                        }
                      },
                      "type": [
                        "object",
                        "null"
                      ]
                    },
                    "Triggers": {
                      "items": {
                        "properties": {
                          "CategoryID": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Content": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "From": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "ID": {
                            "description": "ID generated using the Snowflake algorithm.",
                            "format": "int64",
                            "type": "string"
                          },
                          "ListID": {
                            "format": "int64",
                            "type": "string"
                          },
                          "Receiver": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Rules": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "SendType": {
                            "type": "integer"
                          },
                          "Status": {
                            "type": "integer"
                          },
                          "Subject": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Title": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Type": {
                            "type": "integer"
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "Workflow": {
                      "properties": {
                        "AppID": {
                          "type": "integer"
                        },
                        "Category": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "DefResource": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "DefResourceID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Deployed": {
                          "type": "boolean"
                        },
                        "DeployedDefID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Description": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "IsItemPerm": {
                          "type": "boolean"
                        },
                        "Key": {
                          "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "ListID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Name": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "NoRule": {
                          "properties": {
                            "AutoIncrement": {
                              "type": "integer"
                            },
                            "CustomLength": {
                              "type": "integer"
                            },
                            "Prefix": {
                              "type": [
                                "string",
                                "null"
                              ]
                            },
                            "StartIndex": {
                              "type": "integer"
                            }
                          },
                          "type": [
                            "object",
                            "null"
                          ]
                        },
                        "Perms": {
                          "items": {
                            "properties": {
                              "Perm": {
                                "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                "type": "integer"
                              },
                              "PermObjID": {
                                "description": "ID of the permission subject identified by PermType.",
                                "format": "int64",
                                "type": "string"
                              },
                              "PermType": {
                                "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                "type": "integer"
                              }
                            },
                            "type": "object"
                          },
                          "type": [
                            "array",
                            "null"
                          ]
                        },
                        "ProcModelID": {
                          "description": "ID generated using the Snowflake algorithm.",
                          "format": "int64",
                          "type": "string"
                        },
                        "Settings": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Status": {
                          "type": "integer"
                        },
                        "WorkflowType": {
                          "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
                          "type": "integer"
                        }
                      },
                      "type": [
                        "object",
                        "null"
                      ]
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                }
              },
              "type": [
                "object",
                "null"
              ]
            },
            "DeleteIds": {
              "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.",
              "items": {
                "type": "string"
              },
              "type": [
                "array",
                "null"
              ]
            },
            "Mode": {
              "enum": [
                "Create",
                "Update",
                "Delete"
              ],
              "type": "string"
            },
            "ObjectId": {
              "description": "Required for Create/Update. ID must match the definition. Omit on Delete.",
              "type": [
                "string",
                "null"
              ]
            }
          },
          "required": [
            "Mode"
          ],
          "type": "object"
        },
        "kind": {
          "enum": [
            "View",
            "Form",
            "Notification",
            "WorkflowBundle",
            "PublicForm"
          ],
          "type": "string"
        },
        "listId": {
          "type": "string"
        }
      },
      "required": [
        "applicationId",
        "listId",
        "kind",
        "input"
      ],
      "type": "object"
    },
    "Mode": "Create",
    "Rules": "input.Definition.WorkflowBundle requires matching Workflow and Mapping plus a complete Triggers array ([] clears). ObjectId is Mapping.ID; Workflow.ListID and Mapping.ListID match listId; Workflow.Key equals Mapping.DefKey. Trigger.CategoryID is the mapping ID. Saves atomically; publishing is separate. Delete removes mapping, workflow and triggers. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.",
    "Target": "WorkflowBundle",
    "ToolName": "appbuilder_list_object_write"
  },
  "endpoint": "disabled:test-endpoint",
  "fieldBindingHash": "dcc9f757aa44b42205999d8c685eef06e4ac15434fff05d6158040385a0a6d1a",
  "formatVersion": "1.0",
  "release": {
    "formatVersion": "1.0",
    "manifestSha256": "96a6b212a470d6b7138cd581e8d398e603b8f2b3a561ba0db6fa43ddc23f5701",
    "packageSha256": "1154f38d6db8edd8d372c5a15bf1d5730ea8dca749a29e570a72c071d66476e5",
    "protocolVersion": "1.0",
    "resourceVersion": "historical-562f399d18b4afc33de21c5c06d43d4259a8610d5618a0540bbde5110bc7a43d",
    "sdkVersion": "0.1.0",
    "sourceRevision": "c3c74c42b79ee320ca25d8d7b79059793b23fbb3"
  },
  "resourceHashes": {
    "samples/datalist/listflowmapping/new-item.json": "645be6ddb768c3fdce6402cf417190413f6378042a6e53c0041aa9a4ce35c9d4",
    "samples/datalist/notification/workflow-date-field.json": "3a2ad15249d4f1cdf563ea4f00edf39337639542d6e6072af9bb4f1d2239513e",
    "samples/datalist/notification/workflow-item-added.json": "4e5ad585132449bbf4b05a123869a76862d0f25926385f46d70ed5bef12abf56",
    "samples/datalist/notification/workflow-item-changed.json": "abbc48abccd5575fec184630840755263c747f97ce79ebdd6aa69461fc41c234",
    "samples/workflow/node/EndNoneEvent/without-email.json": "3e2d70df51532e295ff71f06d5ce38310d2bbb7d671f520a8c38f97abcd0d41d",
    "samples/workflow/node/SequenceFlow/default.json": "5e4bae8f4029e92fc00bfdcb13059860101b3bdee09c8ea37c805e9775b4d34d",
    "samples/workflow/node/StartNoneEvent/default.json": "7bb310b5a9f9218f63a99bc08cab8bb5a63a5368c0648df81b87d8af4318a179",
    "schemas/datalist/listflowmapping/schema.json": "e6db73698c1a30ee1b2d8ca1d99658c373ad8d0e08934dee6a320ce1591bffea",
    "schemas/datalist/notification/schema.json": "dd200955e11c0d24b9c6987d7b6c2c62e6eb73456eb58a38e3bd71a049e1c42f",
    "schemas/workflow/node/EndNoneEvent/schema.json": "5de495f60757a1e03b8cfed33f8db9de3626c43ec7ed4c919e6e99fb5a06d16d",
    "schemas/workflow/node/SequenceFlow/schema.json": "410123f6dc11d8ae860200d7b307793881c576b8830ead64c5f12879c97cfeba",
    "schemas/workflow/node/StartNoneEvent/schema.json": "9ac5ff46b9a2377d3c7ad86bd4a6026d9bb3a5d2766a8dd161aba63fe08fa8a7",
    "schemas/workflow/variables/schema.json": "ccea5f4ee60955f693b00b9a543bfc478e9dbc1bc1277ce83e34b0337978cf7e"
  },
  "saveSemantics": {
    "atomicBundle": "confirmed by actual contract",
    "completeTriggers": "replacement; omitted prior triggers removed",
    "compressedDefinitionAndOwnership": "unconfirmed",
    "draftOnlySave": "unconfirmed",
    "mappingDescription": "domain property absent from native input",
    "publishing": "separate",
    "triggerStatus": "product requires 1 enabled",
    "workflowIdentityReceipt": "not explicitly specified in Bundle Receipt"
  },
  "tools": {
    "mcp__yeeflow_mcp__appbuilder_component_publish": {
      "declaration": 'Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: "Workflow" | "DataReport" | "AIAgent" | "Copilot" | "CustomService"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: "Published" | "Failed" | "Unknown"; }>>; };\n```',
      "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
    },
    "mcp__yeeflow_mcp__appbuilder_list_contract": {
      "declaration": 'Returns the actual write-tool input schema and target/mode rules for List, Fields, View, Form, Notification, WorkflowBundle, PublicForm or SampleRecords. Available before objects exist. IDs are positive numeric strings; use utils_generate_ids for new IDs. List supports Create/Update only; SampleRecords supports Create only.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_contract(args: { mode: "Create" | "Update" | "Delete"; target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; }): Promise<CallToolResult<{ DefinitionMember: string | null; InputSchema: unknown; Mode: "Create" | "Update" | "Delete"; Rules: string | null; Target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; ToolName: string | null; }>>; };\n```',
      "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8"
    },
    "mcp__yeeflow_mcp__appbuilder_list_object_get": {
      "declaration": 'Reads one complete child object by kind and ID. WorkflowBundle objectId is its mapping ID and includes Workflow, Mapping and all Triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_get(args: { applicationId: string; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; objectId: string; }): Promise<CallToolResult<{ Data?: { Layout?: {\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  IsDefault?: boolean;\n  IsItemPerm?: boolean;\n  // ID generated using the Snowflake algorithm.\n  LayoutID?: string;\n  LayoutInResources?: Array<{\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  RefId?: string;\n  Resource?: string | null;\n}> | null;\n  LayoutView?: string | null;\n  ListID?: string;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  Title?: string | null;\n  Type?: number;\n} | null; Notification?: {\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n} | null; PublicForm?: {\n  Code?: string | null;\n  Desc?: string | null;\n  Ext?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Name?: string | null;\n  RefId?: string;\n  Resource?: string | null;\n  Status?: number;\n  Type?: number;\n} | null; WorkflowBundle?: { Mapping?: {\n  DefKey?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  FieldName?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Method?: number;\n  Setting?: string | null;\n  Title?: string | null;\n} | null; Triggers?: Array<{\n  CategoryID?: string | null;\n  Content?: string | null;\n  From?: string | null;\n  // ID generated using the Snowflake algorithm.\n  ID?: string;\n  ListID?: string;\n  Receiver?: string | null;\n  Rules?: string | null;\n  SendType?: number;\n  Status?: number;\n  Subject?: string | null;\n  Title?: string | null;\n  Type?: number;\n}> | null; Workflow?: {\n  AppID?: number;\n  Category?: string | null;\n  DefResource?: string | null;\n  DefResourceID?: string;\n  Deployed?: boolean;\n  DeployedDefID?: string;\n  Description?: string | null;\n  Ext?: string | null;\n  IsItemPerm?: boolean;\n  // Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.\n  Key?: string | null;\n  ListID?: string;\n  Name?: string | null;\n  NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null;\n  Perms?: Array<{\n  // Permission flags: 1 = Read, 2 = Write, 4 = Manage.\n  Perm?: number;\n  // ID of the permission subject identified by PermType.\n  PermObjID?: string;\n  // Permission subject type: 1 = User, 2 = Organization, 3 = Group.\n  PermType?: number;\n}> | null;\n  // ID generated using the Snowflake algorithm.\n  ProcModelID?: string;\n  Settings?: string | null;\n  Status?: number;\n  // Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.\n  WorkflowType?: number;\n} | null; } | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "0ae590a69d012f881cddbfca52c9b70974f9015c09256d5471f6cec891779ef0"
    },
    "mcp__yeeflow_mcp__appbuilder_list_object_write": {
      "declaration": 'Creates, updates or explicitly deletes child objects. Data Lists and Document Libraries use their supported kinds; bound Portal user lists support only View/Form. Reports are read-only on this surface. Call appbuilder_list_contract for the target kind/mode first. Update replaces the complete target object: read it first and preserve unedited properties. Other objects remain unchanged except that setting a default View retires the previous default. WorkflowBundle commits Workflow, Mapping and the complete Triggers array atomically; omitted prior triggers are removed. Publishing is separate. DeleteIds explicitly selects objects; deleting a WorkflowBundle also removes its workflow and triggers.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_object_write(args: { applicationId: string; input: { Definition?: { Layout?: { Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; IsDefault?: boolean; IsItemPerm?: boolean; LayoutID?: string; LayoutInResources?: Array<{ ID?: string; RefId?: string; Resource?: string | null; }> | null; LayoutView?: string | null; ListID?: string; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; Title?: string | null; Type?: number; } | null; Notification?: { CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; } | null; PublicForm?: { Code?: string | null; Desc?: string | null; Ext?: string | null; ID?: string; ListID?: string; Name?: string | null; RefId?: string; Resource?: string | null; Status?: number; Type?: number; } | null; WorkflowBundle?: { Mapping?: { DefKey?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldName?: string | null; ID?: string; ListID?: string; Method?: number; Setting?: string | null; Title?: string | null; } | null; Triggers?: Array<{ CategoryID?: string | null; Content?: string | null; From?: string | null; ID?: string; ListID?: string; Receiver?: string | null; Rules?: string | null; SendType?: number; Status?: number; Subject?: string | null; Title?: string | null; Type?: number; }> | null; Workflow?: { AppID?: number; Category?: string | null; DefResource?: string | null; DefResourceID?: string; Deployed?: boolean; DeployedDefID?: string; Description?: string | null; Ext?: string | null; IsItemPerm?: boolean; Key?: string | null; ListID?: string; Name?: string | null; NoRule?: { AutoIncrement?: number; CustomLength?: number; Prefix?: string | null; StartIndex?: number; } | null; Perms?: Array<{ Perm?: number; PermObjID?: string; PermType?: number; }> | null; ProcModelID?: string; Settings?: string | null; Status?: number; WorkflowType?: number; } | null; } | null; } | null; DeleteIds?: Array<string> | null; Mode: "Create" | "Update" | "Delete"; ObjectId?: string | null; }; kind: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```',
      "declarationHash": "45bc5969754df0a3d9c4fedac111d3a69e0d8db0ff8878757c7c3d622ec2bbf5"
    },
    "mcp__yeeflow_mcp__appbuilder_list_objects_list": {
      "declaration": 'Returns child View, Form, Notification, WorkflowBundle and PublicForm summaries without definition bodies. Use appbuilder_list_object_get to read a target before editing.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_objects_list(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
      "declarationHash": "9e8516d22473d879a40c936c9033c53c20ac13f86ab0c44aa2b0a46a2875920f"
    },
    "mcp__yeeflow_mcp__appbuilder_workflow_key_check": {
      "declaration": "Checks tenant-wide Workflow key existence after authorizing the requested application. Exists=true means the key is already used, including another application; foreign object details are not returned. Lookup errors never imply availability. This check does not reserve the key or eliminate concurrent save conflicts.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_workflow_key_check(args: { applicationId: string; key: string; }): Promise<CallToolResult<{\n  // Tenant-level conflict check; no foreign application details are returned. A lookup failure never means available.\n  Exists: boolean;\n  Key: string | null;\n}>>; };\n```",
      "declarationHash": "4e5b55c98b1c474a30a4e43e44661593966c389976a7ece25dd38ec832c5e4b6"
    }
  },
  "updateOperation": {
    "DefinitionMember": "WorkflowBundle",
    "InputSchema": {
      "properties": {
        "applicationId": {
          "type": "string"
        },
        "input": {
          "properties": {
            "Definition": {
              "description": "Complete target object. Supply exactly one matching member: Layout, Notification, WorkflowBundle or PublicForm. Omit on Delete. WorkflowBundle requires the complete Triggers array, including [] to clear triggers. Publishing is separate.",
              "properties": {
                "Layout": {
                  "properties": {
                    "Ext1": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext2": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext3": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "IsDefault": {
                      "type": "boolean"
                    },
                    "IsItemPerm": {
                      "type": "boolean"
                    },
                    "LayoutID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "LayoutInResources": {
                      "items": {
                        "properties": {
                          "ID": {
                            "description": "ID generated using the Snowflake algorithm.",
                            "format": "int64",
                            "type": "string"
                          },
                          "RefId": {
                            "format": "int64",
                            "type": "string"
                          },
                          "Resource": {
                            "type": [
                              "string",
                              "null"
                            ]
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "LayoutView": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Perms": {
                      "items": {
                        "properties": {
                          "Perm": {
                            "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                            "type": "integer"
                          },
                          "PermObjID": {
                            "description": "ID of the permission subject identified by PermType.",
                            "format": "int64",
                            "type": "string"
                          },
                          "PermType": {
                            "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                            "type": "integer"
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "Title": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "Notification": {
                  "properties": {
                    "CategoryID": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Content": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "From": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Receiver": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Rules": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "SendType": {
                      "type": "integer"
                    },
                    "Status": {
                      "type": "integer"
                    },
                    "Subject": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Title": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "PublicForm": {
                  "properties": {
                    "Code": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Desc": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Ext": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "ID": {
                      "description": "ID generated using the Snowflake algorithm.",
                      "format": "int64",
                      "type": "string"
                    },
                    "ListID": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Name": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "RefId": {
                      "format": "int64",
                      "type": "string"
                    },
                    "Resource": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "Status": {
                      "type": "integer"
                    },
                    "Type": {
                      "type": "integer"
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                },
                "WorkflowBundle": {
                  "properties": {
                    "Mapping": {
                      "properties": {
                        "DefKey": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext1": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext2": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext3": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "FieldName": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "ID": {
                          "description": "ID generated using the Snowflake algorithm.",
                          "format": "int64",
                          "type": "string"
                        },
                        "ListID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Method": {
                          "type": "integer"
                        },
                        "Setting": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Title": {
                          "type": [
                            "string",
                            "null"
                          ]
                        }
                      },
                      "type": [
                        "object",
                        "null"
                      ]
                    },
                    "Triggers": {
                      "items": {
                        "properties": {
                          "CategoryID": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Content": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "From": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "ID": {
                            "description": "ID generated using the Snowflake algorithm.",
                            "format": "int64",
                            "type": "string"
                          },
                          "ListID": {
                            "format": "int64",
                            "type": "string"
                          },
                          "Receiver": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Rules": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "SendType": {
                            "type": "integer"
                          },
                          "Status": {
                            "type": "integer"
                          },
                          "Subject": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Title": {
                            "type": [
                              "string",
                              "null"
                            ]
                          },
                          "Type": {
                            "type": "integer"
                          }
                        },
                        "type": "object"
                      },
                      "type": [
                        "array",
                        "null"
                      ]
                    },
                    "Workflow": {
                      "properties": {
                        "AppID": {
                          "type": "integer"
                        },
                        "Category": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "DefResource": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "DefResourceID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Deployed": {
                          "type": "boolean"
                        },
                        "DeployedDefID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Description": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Ext": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "IsItemPerm": {
                          "type": "boolean"
                        },
                        "Key": {
                          "description": "Process form key containing 1–200 letters, digits, underscores, or hyphens; pattern: [a-zA-Z0-9_-]{1,200}.",
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "ListID": {
                          "format": "int64",
                          "type": "string"
                        },
                        "Name": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "NoRule": {
                          "properties": {
                            "AutoIncrement": {
                              "type": "integer"
                            },
                            "CustomLength": {
                              "type": "integer"
                            },
                            "Prefix": {
                              "type": [
                                "string",
                                "null"
                              ]
                            },
                            "StartIndex": {
                              "type": "integer"
                            }
                          },
                          "type": [
                            "object",
                            "null"
                          ]
                        },
                        "Perms": {
                          "items": {
                            "properties": {
                              "Perm": {
                                "description": "Permission flags: 1 = Read, 2 = Write, 4 = Manage.",
                                "type": "integer"
                              },
                              "PermObjID": {
                                "description": "ID of the permission subject identified by PermType.",
                                "format": "int64",
                                "type": "string"
                              },
                              "PermType": {
                                "description": "Permission subject type: 1 = User, 2 = Organization, 3 = Group.",
                                "type": "integer"
                              }
                            },
                            "type": "object"
                          },
                          "type": [
                            "array",
                            "null"
                          ]
                        },
                        "ProcModelID": {
                          "description": "ID generated using the Snowflake algorithm.",
                          "format": "int64",
                          "type": "string"
                        },
                        "Settings": {
                          "type": [
                            "string",
                            "null"
                          ]
                        },
                        "Status": {
                          "type": "integer"
                        },
                        "WorkflowType": {
                          "description": "Workflow type: 0 = manual adjustment, 1 = list workflow, 2 = approval workflow, 3 = scheduled workflow.",
                          "type": "integer"
                        }
                      },
                      "type": [
                        "object",
                        "null"
                      ]
                    }
                  },
                  "type": [
                    "object",
                    "null"
                  ]
                }
              },
              "type": [
                "object",
                "null"
              ]
            },
            "DeleteIds": {
              "description": "Delete only: explicit nonempty array of unique numeric-string IDs. Unmentioned objects are retained.",
              "items": {
                "type": "string"
              },
              "type": [
                "array",
                "null"
              ]
            },
            "Mode": {
              "enum": [
                "Create",
                "Update",
                "Delete"
              ],
              "type": "string"
            },
            "ObjectId": {
              "description": "Required for Create/Update. ID must match the definition. Omit on Delete.",
              "type": [
                "string",
                "null"
              ]
            }
          },
          "required": [
            "Mode"
          ],
          "type": "object"
        },
        "kind": {
          "enum": [
            "View",
            "Form",
            "Notification",
            "WorkflowBundle",
            "PublicForm"
          ],
          "type": "string"
        },
        "listId": {
          "type": "string"
        }
      },
      "required": [
        "applicationId",
        "listId",
        "kind",
        "input"
      ],
      "type": "object"
    },
    "Mode": "Update",
    "Rules": "input.Definition.WorkflowBundle requires matching Workflow and Mapping plus a complete Triggers array ([] clears). ObjectId is Mapping.ID; Workflow.ListID and Mapping.ListID match listId; Workflow.Key equals Mapping.DefKey. Trigger.CategoryID is the mapping ID. Saves atomically; publishing is separate. Delete removes mapping, workflow and triggers. Mode=Update; target must exist. Read before editing and preserve all unedited target properties. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract.",
    "Target": "WorkflowBundle",
    "ToolName": "appbuilder_list_object_write"
  }
};
var native_bundle_generated_default = pins7;

// dist/runtime/list-workflow-native-codec.js
deepFreeze(list_workflow_native_codec_generated_default);
deepFreeze(native_bundle_generated_default);
deepFreeze(list_workflow_native_submit_generated_default);
requireValue(list_workflow_native_codec_generated_default.marker === WORKFLOW_RESOURCE_MARKER, "WorkflowNativeMarker", "facts.marker");
var listWorkflowNativeFactsHash = contentHash({ codec: list_workflow_native_codec_generated_default, submission: list_workflow_native_submit_generated_default, layout: listWorkflowInitialLayout });
var json14 = function(value) {
  assertJson(value);
  return value;
};
var same23 = function(a, b) {
  return canonicalJson(json14(a)) === canonicalJson(json14(b));
};
var nullableSystemFieldProperties = /* @__PURE__ */ new Set(["CreatedBy", "ModifiedBy", "DefaultValue", "Ext1", "Ext2", "Ext3"]);
function appId(publication2) {
  exact(publication2, [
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
  text(publication2.pluginVersion, "pluginVersion");
  sha256(publication2.manifestHash);
  sha256(publication2.configurationHash);
  exact(publication2.parameters, ["appId"], [], "parameters");
  requireValue(publication2.kind === "AppPluginPublication" && publication2.formatVersion === "1.0" && matchesMcpEndpoint(publication2) && isNativeHost(publication2.host) && publication2.sdkVersion === "0.1.0" && publication2.protocolVersion === "1.0" && Number.isInteger(publication2.parameters.appId) && publication2.parameters.appId > 0 && publication2.parameters.appId <= 999, "BundlePublicationMismatch", "publication");
  return publication2.parameters.appId;
}
function unknownGuard(target2, bundle, definitionResourceId) {
  const blocked = [list_workflow_native_codec_generated_default.unknownCase.mappingId, list_workflow_native_codec_generated_default.unknownCase.workflowId, list_workflow_native_codec_generated_default.unknownCase.definitionResourceId, ...list_workflow_native_codec_generated_default.unknownCase.triggerIds];
  const ids = [target2.objectId, target2.workflowId, definitionResourceId, ...bundle.Triggers.map(function(t) {
    return t.ID;
  })];
  requireValue(!ids.some(function(id2) {
    return id2 !== void 0 && blocked.includes(id2);
  }), "BundleUnknownActionLocked", "originalUnknownIdentifiers");
}
function hostContext(reads, target2, fields, publication2) {
  exact(reads, ["metadata", "listInfo"], [], "hostReads");
  const metadata2 = object(parseMcpBody(reads.metadata), "metadata"), info = object(metadata2.Data, "metadata.Data");
  const list = object(parseMcpBody(reads.listInfo), "listInfo"), definition = object(list.Data, "listInfo.Data");
  const configured = appId(publication2);
  requireValue(metadata2.Status === 0 && list.Status === 0 && info.AppId === configured && definition.AppID === configured && info.ListSetId === target2.applicationId && info.ListId === target2.listId && definition.ListID === target2.listId && [1, 16].includes(target2.listType) && info.Type === target2.listType && definition.Type === target2.listType && Array.isArray(info.Fields), "BundleHostContextMismatch", "metadata/listInfo");
  const seen = /* @__PURE__ */ new Set();
  const nativeFields = info.Fields.map(function(value) {
    const field = structuredClone(object(object(value, "field").Definition, "field.Definition"));
    if (typeof field.Rules === "string")
      field.Rules = JSON.parse(field.Rules);
    if (field.Rules === null)
      field.Rules = {};
    object(field.Rules, "Rules");
    assertJson(field);
    const system = list_workflow_native_codec_generated_default.systemFieldSentinels.find(function(value2) {
      return value2.FieldID === field.FieldID;
    });
    const id2 = system ? system.FieldID : int64(field.FieldID, "FieldID");
    requireValue(!seen.has(id2), "BundleHostFieldMismatch", "FieldID=".concat(id2, ", duplicate FieldID"));
    if (system) {
      const sentinel = system;
      const differences = [.../* @__PURE__ */ new Set([...Object.keys(field), ...Object.keys(sentinel)])].sort().filter(function(key) {
        if (key === "Created" || nullableSystemFieldProperties.has(key) && field[key] === null && !Object.hasOwn(sentinel, key))
          return false;
        return !Object.hasOwn(field, key) || !Object.hasOwn(sentinel, key) || !same23(field[key], sentinel[key]);
      });
      requireValue(differences.length === 0, "BundleHostFieldMismatch", "FieldID=".concat(id2, ", properties=").concat(differences.join(",")));
    } else {
      requireValue(field.ListID === target2.listId, "BundleHostFieldMismatch", "FieldID=".concat(id2, ", properties=ListID"));
    }
    seen.add(id2);
    return field;
  });
  for (const bound of fields) {
    const matches = nativeFields.filter(function(field) {
      return field.FieldID === bound.field.FieldID;
    });
    requireValue(matches.length === 1, "BundleHostFieldMismatch", bound.field.FieldID);
    if (bound.proof === "ListMetadata") {
      requireValue(same23(matches[0], bound.field) && nativeFields.filter(function(f) {
        return f.InternalName === bound.field.InternalName;
      }).length === 1, "BundleHostFieldMismatch", bound.field.FieldID);
      continue;
    }
    for (const key of ["ListID", "FieldName", "FieldType", "FieldIndex", "InternalName", "DisplayName", "Type", "Rules", "IsSystem", "IsUnique", "Status"])
      requireValue(same23(matches[0][key], bound.field[key]), "BundleHostFieldMismatch", key);
    if (Object.hasOwn(matches[0], "IsFilter"))
      requireValue(typeof matches[0].IsFilter === "boolean" && matches[0].IsFilter === bound.field.IsFilter, "BundleHostFieldMismatch", "IsFilter");
    if (Object.hasOwn(matches[0], "DefaultValue"))
      requireValue(same23(matches[0].DefaultValue, bound.field.DefaultValue), "BundleHostFieldMismatch", "DefaultValue");
  }
  return { listInfo: json14(definition), listFields: nativeFields, appId: configured };
}
function bindListWorkflowTriggerFields(input2, reads, publication2) {
  const ids = /* @__PURE__ */ new Set();
  function collect(conditions) {
    for (const condition of conditions) {
      if (condition.fieldId)
        ids.add(condition.fieldId);
      if (condition.rightFieldId)
        ids.add(condition.rightFieldId);
      if (condition.conditions)
        collect(condition.conditions);
    }
  }
  for (const trigger of input2.triggers) {
    for (const id2 of trigger.fieldIds ?? [])
      ids.add(id2);
    if (trigger.date)
      ids.add(trigger.date.fieldId);
    collect(trigger.conditions);
  }
  for (const { field } of input2.fields)
    ids.delete(field.FieldID);
  const withForms = input2.definitionJson?.pageurls?.length;
  const initiators = new Set(input2.triggers.map(function(t) {
    return t.runAsUser;
  }).filter(function(name) {
    return name && !["CreatedBy", "ModifiedBy"].includes(name);
  }));
  if (!ids.size && !withForms && !initiators.size)
    return input2;
  const context2 = hostContext(reads, input2.target, input2.fields, publication2);
  const fields = [...input2.fields];
  if (withForms || initiators.size) {
    for (const field of context2.listFields)
      if ((withForms || initiators.has(field.InternalName)) && field.ListID === input2.target.listId && !fields.some(function(item) {
        return item.field.FieldID === field.FieldID;
      }))
        ids.add(field.FieldID);
  }
  for (const id2 of ids) {
    const field = context2.listFields.find(function(f) {
      return f.FieldID === id2;
    });
    requireValue(field, "BundleTriggerFieldUnresolved", id2);
    fields.push({ proof: "ListMetadata", field });
  }
  return { ...input2, fields };
}
function compressListWorkflowDefinition(definition, signal) {
  signal?.throwIfAborted();
  assertJson(definition);
  requireSubmitRoot(definition);
  requireValue(definition.workflowType === 1 && definition.graphver === 2, "BundleNativeType", "definition");
  return compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + "\n", signal);
}
function decodeListWorkflowDefinition(encoded, signal) {
  const decoded = readWorkflowResource(encoded, signal), definition = object(JSON.parse(decoded.text), "definition");
  assertJson(definition);
  signal?.throwIfAborted();
  return deepFreeze({ encoding: decoded.encoding, definition });
}
function logicalGraph(definition) {
  requireValue((definition.workflowType === void 0 || definition.workflowType === 1) && (definition.graphver === void 0 || definition.graphver === 2), "BundleNativeType", "workflowType/graphver");
  const variables = object(definition.variables, "variables");
  exact(variables, ["basic", "listref"], ["filter", "tempVars"], "variables");
  return {
    childshapes: structuredClone(definition.childshapes),
    pageurls: structuredClone(definition.pageurls),
    variables: { ...structuredClone(variables), filter: variables.filter ?? [], tempVars: variables.tempVars ?? [] },
    workflowType: 1,
    graphver: 2
  };
}
function projectCarrier(baseline) {
  const w = baseline.Workflow, m = baseline.Mapping;
  const decoded = decodeListWorkflowDefinition(w.DefResource).definition;
  return {
    Workflow: {
      id: w.ProcModelID,
      key: w.Key,
      Name: w.Name,
      Description: w.Description ?? "",
      workflowType: 1,
      definitionJson: logicalGraph(decoded)
    },
    Mapping: { ...structuredClone(m), Description: w.Description ?? "" },
    Triggers: baseline.Triggers.map(function(value) {
      const trigger = structuredClone(value);
      if (trigger.Receiver != null)
        requireValue(typeof trigger.Receiver === "string" && same23(JSON.parse(trigger.Receiver), { Identities: [], ListDefs: [] }), "BundleNativeReceiverUnsupported", "Receiver");
      delete trigger.Receiver;
      trigger.From ??= "";
      trigger.Rules = decodeNotificationRules(value.Rules);
      return trigger;
    })
  };
}
function projectNativeListWorkflowBaseline(baseline, target2, fields, hostReads, publication2) {
  assertJson(baseline);
  exact(baseline, ["Workflow", "Mapping", "Triggers"], [], "baseline");
  unknownGuard(target2, baseline, baseline.Workflow.DefResourceID);
  const logical = projectCarrier(baseline), context2 = hostContext(hostReads, target2, fields, publication2);
  requireValue(baseline.Workflow.AppID === context2.appId && baseline.Workflow.WorkflowType === 1 && baseline.Workflow.ListID === target2.listId && baseline.Workflow.ProcModelID === target2.workflowId && baseline.Workflow.Key === target2.key && baseline.Mapping.ID === target2.objectId && baseline.Mapping.ListID === target2.listId && baseline.Mapping.DefKey === target2.key && baseline.Workflow.Deployed === false && [0, 1].includes(baseline.Workflow.Status), "BundleNativeBaselineScope", "Workflow");
  validateNativeEnvelope(decodeListWorkflowDefinition(baseline.Workflow.DefResource).definition, logical, target2, fields, hostReads, publication2);
  return logical;
}
function validateNativeEnvelope(definition, logical, target2, fields, hostReads, publication2) {
  assertJson(definition);
  const context2 = hostContext(hostReads, target2, fields, publication2);
  exact(definition, ["childshapes", "pageurls", "variables", "ProcModelAppID", "ProcModelListID", "ProcModelListSetID", "AppListSetID"], ["listInfo", "listFields", "workflowType", "graphver", "defkey", "flowPage", "iconURL", "lineType", "graphposition", "graphzoom", "ext"], "definition");
  if (definition.ext !== void 0)
    object(definition.ext, "definition.ext");
  requireValue(definition.ProcModelAppID === context2.appId && definition.ProcModelListID === target2.listId && definition.ProcModelListSetID === target2.applicationId && definition.AppListSetID === target2.applicationId && (definition.defkey === void 0 || definition.defkey === target2.key), "BundleNativeIdentity", "root");
  for (const key of list_workflow_native_submit_generated_default.prohibitedResourceRootKeys)
    if (Object.hasOwn(definition, key))
      requireValue(same23(definition[key], context2[key]), "BundleNativeHostContextMismatch", key);
  requireValue(same23(logicalGraph(definition), logical.Workflow.definitionJson), "BundleNativeGraphMismatch", "graph");
  for (const key of ["flowPage", "iconURL", "lineType", "graphzoom"])
    if (definition[key] !== void 0)
      requireValue(same23(definition[key], list_workflow_native_codec_generated_default.rootTemplate[key]), "BundleNativeEnvelopeUnsupported", key);
  if (definition.graphposition !== void 0) {
    const position = exact(definition.graphposition, ["x", "y", "width", "height"], [], "graphposition");
    requireValue(Object.values(position).every(function(value) {
      return typeof value === "number" && Number.isFinite(value);
    }), "BundleNativeEnvelopeUnsupported", "graphposition");
    const { x, y, width, height } = position;
    requireValue(width > 0 && height > 0, "BundleNativeViewportInvalid", "graphposition");
    for (const node of logical.Workflow.definitionJson.childshapes)
      if (node.stencil.id !== "SequenceFlow")
        requireValue(node.position && node.position.x >= x && node.position.y >= y && node.position.x + listWorkflowInitialLayout.eventDiameter <= x + width && node.position.y + listWorkflowInitialLayout.eventDiameter <= y + height, "BundleNativeEventOutsideViewport", node.id);
  }
}
function requireSubmitRoot(definition) {
  for (const key of list_workflow_native_submit_generated_default.prohibitedResourceRootKeys)
    requireValue(!Object.hasOwn(definition, key), "BundleNativeReadContextInRequest", key);
}
function validateNativeListWorkflowDefinition(definition, logical, target2, fields, hostReads, publication2, resources) {
  requireSubmitRoot(definition);
  validateListWorkflowBundle(logical, target2, fields, resources);
  validateNativeEnvelope(definition, logical, target2, fields, hostReads, publication2);
}
function nativeCandidate(operation4, logical, definition, bundle, baseline, parent) {
  const Mode = operation4 === "Create" ? "Create" : "Update";
  const request = {
    applicationId: logical.target.applicationId,
    listId: logical.target.listId,
    kind: "WorkflowBundle",
    input: { Mode, ObjectId: logical.target.objectId, Definition: { WorkflowBundle: bundle } }
  };
  const schema = Mode === "Create" ? native_bundle_generated_default.createOperation.InputSchema : native_bundle_generated_default.updateOperation.InputSchema;
  const projected = structuredClone(request), b = projected.input.Definition.WorkflowBundle;
  for (const t of b.Triggers) {
    if (t.From == null)
      t.From = "";
    delete t.Receiver;
  }
  validateWorkflowBundleCarrier(projected, logical.target, Mode, schema, baseline ?? void 0);
  requireValue(bundle.Workflow.Deployed === false, "BundleSaveOnlyRequired", "Deployed");
  int64(bundle.Workflow.DefResourceID, "DefResourceID");
  requireValue(![
    logical.target.applicationId,
    logical.target.listId,
    logical.target.objectId,
    logical.target.workflowId,
    ...bundle.Triggers.map(function(t) {
      return t.ID;
    })
  ].includes(bundle.Workflow.DefResourceID), "BundleNativeIdentity", "DefResourceID");
  if (parent)
    checkListWorkflowSavedParent(parent, logical.target, baseline);
  else
    unknownGuard(logical.target, bundle, bundle.Workflow.DefResourceID);
  return deepFreeze(structuredClone({
    kind: "NativeListWorkflowCandidate",
    operation: operation4,
    logical,
    definition,
    resourceEncoding: decodeListWorkflowDefinition(bundle.Workflow.DefResource).encoding,
    request,
    baseline,
    requestHash: contentHash(json14(request)),
    definitionHash: contentHash(json14(definition)),
    publicationCommand: "SaveOnly",
    formalIdentity: null,
    nativeSubmit: false
  }));
}
function fitListGraph(definition, graph) {
  const positions = graph.childshapes.filter(function(n) {
    return n.stencil.id !== "SequenceFlow" && n.position;
  }).map(function(n) {
    return n.position;
  });
  if (!positions.length)
    return;
  const viewport = object(definition.graphposition ?? listWorkflowInitialLayout.graphposition, "graphposition");
  const x = Math.min(Number(viewport.x), ...positions.map(function(p) {
    return p.x;
  }));
  const y = Math.min(Number(viewport.y), ...positions.map(function(p) {
    return p.y;
  }));
  const edge = listWorkflowInitialLayout.eventDiameter;
  definition.graphposition = {
    x,
    y,
    width: Math.max(Number(viewport.x) + Number(viewport.width), ...positions.map(function(p) {
      return p.x + edge;
    })) - x,
    height: Math.max(Number(viewport.y) + Number(viewport.height), ...positions.map(function(p) {
      return p.y + edge;
    })) - y
  };
}
function prepareListWorkflowDefinitionEdit(target2, edit, resources, reads, publication2, published) {
  const { baseline } = edit;
  const context2 = hostContext(reads, target2, edit.fields, publication2);
  const fields = [...edit.fields];
  const known = new Set(fields.map(function(item) {
    return item.field.FieldID;
  }));
  for (const field of context2.listFields) {
    if (!known.has(field.FieldID) && field.ListID === target2.listId)
      fields.push({ proof: "ListMetadata", field });
  }
  exact(baseline, ["Workflow", "Mapping", "Triggers"], [], "baseline");
  const w = baseline.Workflow;
  if (published)
    int64(w.DeployedDefID, "DeployedDefID");
  requireValue(w.AppID === context2.appId && w.WorkflowType === 1 && w.ListID === target2.listId && w.ProcModelID === target2.workflowId && w.Key === target2.key && typeof w.Deployed === "boolean" && (published ? w.Status === 1 : w.Deployed === false && w.Status === 0 && w.DeployedDefID === "0"), "BundleNativeBaselineScope", "Workflow");
  const bundle = structuredClone(baseline);
  const original = projectCarrier(baseline);
  const next = structuredClone(original);
  const graph = next.Workflow.definitionJson;
  const definition = structuredClone(decodeListWorkflowDefinition(w.DefResource).definition);
  const enriched = list_workflow_native_submit_generated_default.prohibitedResourceRootKeys.some(function(key) {
    return Object.hasOwn(definition, key);
  });
  if (definition.listInfo != null)
    requireValue(object(definition.listInfo, "listInfo").ListID === target2.listId, "BundleNativeHostContextMismatch", "listInfo");
  for (const key of list_workflow_native_submit_generated_default.prohibitedResourceRootKeys)
    delete definition[key];
  requireSubmitRoot(definition);
  const diff = [];
  function record3(path, before, after) {
    requireValue(!same23(before, after), "BundleEditUnchanged", path);
    diff.push({ path, before: json14(before), after: json14(after) });
  }
  if (edit.nodes !== void 0) {
    record3("/childshapes", graph.childshapes, edit.nodes);
    graph.childshapes = structuredClone(edit.nodes);
    definition.childshapes = json14(graph.childshapes);
    fitListGraph(definition, graph);
  }
  if (edit.variables !== void 0) {
    record3("/variables", graph.variables, edit.variables);
    graph.variables = structuredClone(edit.variables);
    definition.variables = json14(graph.variables);
  }
  if (edit.pageurls !== void 0) {
    record3("/pageurls", graph.pageurls, edit.pageurls);
    graph.pageurls = structuredClone(edit.pageurls);
    definition.pageurls = json14(graph.pageurls);
  }
  if (edit.name !== void 0) {
    const name = text(edit.name, "name").trim();
    record3("/Workflow/Name", next.Workflow.Name, name);
    next.Workflow.Name = bundle.Workflow.Name = name;
    if (next.Mapping.Title !== name)
      record3("/Mapping/Title", next.Mapping.Title, name);
    next.Mapping.Title = bundle.Mapping.Title = name;
  }
  if (edit.description !== void 0) {
    requireValue(typeof edit.description === "string", "InvalidDescription", "description");
    record3("/Workflow/Description", next.Workflow.Description, edit.description);
    next.Workflow.Description = next.Mapping.Description = bundle.Workflow.Description = edit.description;
  }
  const seen = /* @__PURE__ */ new Set();
  requireValue(edit.triggerConditions === void 0 || Array.isArray(edit.triggerConditions), "InvalidBundleConditions", "triggerConditions");
  for (const update of edit.triggerConditions ?? []) {
    exact(update, ["triggerId", "conditions"], [], "triggerConditions");
    const index = next.Triggers.findIndex(function(t) {
      return t.ID === update.triggerId;
    });
    requireValue(index >= 0 && !seen.has(update.triggerId), "BundleTriggerUpdateUnresolved", "triggerId");
    seen.add(update.triggerId);
    const trigger = next.Triggers[index];
    const conditions = replaceListWorkflowConditions(trigger, target2, fields, update.conditions);
    record3("/Triggers/" + index + "/Rules/Conditions", trigger.Rules.Conditions, conditions);
    trigger.Rules.Conditions = conditions;
    bundle.Triggers[index].Rules = JSON.stringify(trigger.Rules);
  }
  requireValue(edit.triggerEdits === void 0 || Array.isArray(edit.triggerEdits), "InvalidBundleTriggers", "triggerEdits");
  for (const update of edit.triggerEdits ?? []) {
    const { triggerId, ...patch } = update;
    const index = next.Triggers.findIndex(function(t) {
      return t.ID === triggerId;
    });
    requireValue(index >= 0 && !seen.has(triggerId), "BundleTriggerUpdateUnresolved", "triggerId");
    seen.add(triggerId);
    const prior = next.Triggers[index];
    const revised = editListWorkflowTrigger(prior, fields, patch);
    record3("/Triggers/" + index, prior, revised);
    next.Triggers[index] = revised;
    const native = bundle.Triggers[index];
    native.Title = revised.Title;
    native.Status = revised.Status;
    if (!same23(prior.Rules, revised.Rules)) {
      const raw2 = object(JSON.parse(native.Rules), "Rules");
      for (const key of ["Conditions", "RunAsUser", "Rules"])
        if (!same23(prior.Rules[key] ?? null, revised.Rules[key] ?? null))
          raw2[key] = revised.Rules[key];
      native.Rules = JSON.stringify(raw2);
    }
  }
  requireValue(edit.addTriggers === void 0 || Array.isArray(edit.addTriggers), "InvalidBundleTriggers", "addTriggers");
  for (const spec of edit.addTriggers ?? []) {
    const added = prepareListWorkflowTrigger(spec, target2, fields);
    diff.push({ path: "/Triggers/" + next.Triggers.length, after: json14(added) });
    next.Triggers.push(added);
    bundle.Triggers.push(encodeWorkflowTriggerCandidate(added));
  }
  requireValue(diff.length, "BundleEditUnchanged", "definition");
  validateListWorkflowBundle(next, target2, fields, resources, original);
  validateNativeEnvelope(definition, next, target2, fields, reads, publication2);
  bundle.Workflow.Deployed = false;
  if (enriched || edit.nodes || edit.variables || edit.pageurls)
    bundle.Workflow.DefResource = compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + "\n");
  const logical = {
    kind: "ListWorkflowBundleCandidate",
    operation: "Update",
    target: target2,
    baseline: original,
    definition: next,
    fields,
    resources,
    diff
  };
  return nativeCandidate("DefinitionEdit", logical, definition, bundle, baseline);
}
function prepareNativeListWorkflowCreate(logical, input2, publication2, signal) {
  signal?.throwIfAborted();
  exact(input2, ["definitionResourceId", "hostReads"], [], "nativeInput");
  int64(input2.definitionResourceId);
  requireValue(logical.operation === "Create" && same23(logical, rebuildListWorkflowBundleCreate(logical)), "BundleNativeCandidateMismatch", "logical");
  unknownGuard(logical.target, logical.definition, input2.definitionResourceId);
  const context2 = hostContext(input2.hostReads, logical.target, logical.fields, publication2);
  const definition = {
    ...structuredClone(list_workflow_native_codec_generated_default.rootTemplate),
    ...structuredClone(logical.definition.Workflow.definitionJson),
    graphposition: { ...listWorkflowInitialLayout.graphposition },
    ProcModelAppID: context2.appId,
    ProcModelListID: logical.target.listId,
    ProcModelListSetID: logical.target.applicationId,
    AppListSetID: logical.target.applicationId,
    defkey: logical.target.key
  };
  if (logical.creation?.definitionJson)
    fitListGraph(definition, logical.definition.Workflow.definitionJson);
  validateNativeListWorkflowDefinition(definition, logical.definition, logical.target, logical.fields, input2.hostReads, publication2, logical.resources);
  const { Description, ...mapping } = logical.definition.Mapping;
  requireValue(Description === logical.definition.Workflow.Description, "BundleDescriptionProjectionMismatch", "Description");
  const bundle = {
    Workflow: {
      AppID: context2.appId,
      ListID: logical.target.listId,
      ProcModelID: logical.target.workflowId,
      Key: logical.target.key,
      Name: logical.definition.Workflow.Name,
      Description,
      WorkflowType: 1,
      DefResourceID: input2.definitionResourceId,
      Status: list_workflow_native_codec_generated_default.publicationRule.saveOnlyCommand.Status,
      Deployed: false,
      DefResource: compressListWorkflowDefinition(definition, signal)
    },
    Mapping: { ...mapping, Method: 0 },
    Triggers: logical.definition.Triggers.map(function(t) {
      return encodeWorkflowTriggerCandidate(t);
    })
  };
  const candidate3 = nativeCandidate("Create", logical, definition, bundle, null);
  signal?.throwIfAborted();
  return candidate3;
}
function prepareNativeListWorkflowTitleUpdate(logical, input2, publication2, signal) {
  signal?.throwIfAborted();
  exact(input2, ["baseline", "hostReads"], [], "nativeInput");
  const projected = projectNativeListWorkflowBaseline(input2.baseline, logical.target, logical.fields, input2.hostReads, publication2);
  requireValue(logical.operation === "Update" && same23(logical.baseline, projected) && logical.diff.length === 1 && /^\/Triggers\/(?:0|[1-9]\d*)\/Title$/.test(logical.diff[0].path), "BundleNativeUpdateOutsideScope", "baseline/diff");
  const index = Number(logical.diff[0].path.split("/")[2]), original = input2.baseline.Triggers[index];
  requireValue(original && Number.isSafeInteger(index) && typeof logical.diff[0].after === "string", "BundleNativeUpdateOutsideScope", "index/Title");
  requireValue(same23(logical, prepareListWorkflowBundleUpdate(logical.target, projected, logical.fields, logical.resources, original.ID, logical.diff[0].after)), "BundleNativeCandidateMismatch", "logical");
  const readDefinition = decodeListWorkflowDefinition(input2.baseline.Workflow.DefResource).definition;
  const definition = structuredClone(readDefinition);
  for (const key of list_workflow_native_submit_generated_default.prohibitedResourceRootKeys)
    delete definition[key];
  validateNativeListWorkflowDefinition(definition, projected, logical.target, logical.fields, input2.hostReads, publication2, logical.resources);
  const bundle = structuredClone(input2.baseline);
  if (list_workflow_native_submit_generated_default.prohibitedResourceRootKeys.some(function(key) {
    return Object.hasOwn(readDefinition, key);
  }))
    bundle.Workflow.DefResource = compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + "\n", signal);
  bundle.Triggers[index].Title = logical.diff[0].after;
  const candidate3 = nativeCandidate("TriggerTitleUpdate", logical, definition, bundle, input2.baseline);
  signal?.throwIfAborted();
  return candidate3;
}
function checkListWorkflowSavedParent(parent, target2, baseline) {
  exact(parent, ["kind", "request", "response"], parent.kind === "StoreParent" ? ["runId", "stepKey", "attempt", "requestHash", "sourceSchemaHash", "actionRef", "operationId"] : [], "savedParent");
  requireValue(["ExternalManualParent", "StoreParent"].includes(parent.kind), "BundleSavedParentRequired", "parent");
  if (parent.kind === "ExternalManualParent")
    requireValue(contentHash(json14(parent.request)) === "176e99d952eeb044a48f406c4b20ad0f514766c5d8f9db04d7a2314be402ad2b" && contentHash(parent.response) === "b4781946e14b9e0e8070fdcb637d866a62203326ff3b36ab4b2ef008c67d2eac", "BundleManualParentMismatch", "parent");
  else {
    text(parent.runId, "runId");
    text(parent.stepKey, "stepKey");
    text(parent.actionRef, "actionRef");
    text(parent.operationId, "operationId");
    sha256(parent.requestHash);
    sha256(parent.sourceSchemaHash);
    requireValue(Number.isSafeInteger(parent.attempt) && parent.attempt > 0, "BundleSavedParentRequired", "attempt");
  }
  const response3 = object(parent.response, "parent.response"), body = object(parseMcpBody(response3), "body"), receipt = object(body.Receipt, "Receipt");
  requireValue(response3.isError !== true && body.Status === 0 && body.Data === true && receipt.ListId === target2.listId && receipt.Kind === "WorkflowBundle" && same23(receipt.ObjectIds, [target2.objectId]) && receipt.Deleted === false && same23(receipt.DeletedIds, []), "BundleSavedParentReceiptMismatch", "Receipt");
  const request = parent.request;
  requireValue(request.applicationId === target2.applicationId && request.listId === target2.listId && request.kind === "WorkflowBundle" && request.input.ObjectId === target2.objectId && ["Create", "Update"].includes(request.input.Mode), "BundleSavedParentMismatch", "request");
  const submitted = request.input.Definition.WorkflowBundle, observed = structuredClone(baseline);
  for (const [key, value] of [["IsItemPerm", false], ["DeployedDefID", "0"], ["Perms", []]]) {
    if (!Object.hasOwn(submitted.Workflow, key) && Object.hasOwn(observed.Workflow, key)) {
      requireValue(same23(observed.Workflow[key], value), "BundleSavedParentBaselineMismatch", key);
      delete observed.Workflow[key];
    }
  }
  requireValue(same23(observed, submitted), "BundleSavedParentBaselineMismatch", "completeBundle");
}
function prepareSavedNativeListWorkflowUpdate(target2, baseline, fields, resources, reads, publication2, parent, change, signal) {
  signal?.throwIfAborted();
  const fixed = deepFreeze(structuredClone({ target: target2, baseline, fields, resources, reads, publication: publication2, parent, change }));
  checkListWorkflowSavedParent(fixed.parent, fixed.target, fixed.baseline);
  const context2 = hostContext(fixed.reads, fixed.target, fixed.fields, fixed.publication), w = fixed.baseline.Workflow;
  requireValue(w.AppID === context2.appId && w.WorkflowType === 1 && w.Deployed === false && w.Status === 0 && w.DeployedDefID === "0" && w.ProcModelID === fixed.target.workflowId && w.ListID === fixed.target.listId && w.Key === fixed.target.key, "BundleNativeBaselineScope", "Workflow");
  const readDefinition = decodeListWorkflowDefinition(w.DefResource).definition;
  requireSubmitRoot(readDefinition);
  const bundle = structuredClone(fixed.baseline), definition = structuredClone(readDefinition);
  const original = projectCarrier(fixed.baseline);
  let logical;
  if (fixed.change.kind === "LayoutRepair") {
    const policy2 = object(JSON.parse(list_workflow_store_policies_generated_default.find(function(p) {
      return p.relativePath.endsWith("/layout.json");
    }).content), "layoutPolicy"), broken = object(policy2.knownBroken, "knownBroken"), repair = object(policy2.repair, "repair");
    const nodes = definition.childshapes;
    requireValue(Array.isArray(nodes) && nodes.length === 3 && nodes[0].stencil.id === "StartNoneEvent" && nodes[1].stencil.id === "EndNoneEvent" && same23(nodes[0].position, broken.start) && same23(nodes[1].position, broken.end) && same23(definition.graphposition, broken.graphposition), "BundleLayoutRepairBaselineMismatch", "knownBroken");
    nodes[0].position = structuredClone(repair.start);
    nodes[1].position = structuredClone(repair.end);
    definition.graphposition = json14(structuredClone(repair.graphposition));
    bundle.Workflow.DefResource = compressListWorkflowDefinition(definition, signal);
    const projected = projectCarrier(bundle);
    validateNativeListWorkflowDefinition(definition, projected, fixed.target, fixed.fields, fixed.reads, fixed.publication, fixed.resources);
    logical = {
      kind: "ListWorkflowBundleCandidate",
      operation: "Update",
      target: fixed.target,
      definition: projected,
      baseline: original,
      fields: fixed.fields,
      resources: fixed.resources,
      diff: [
        { path: "/childshapes/0/position", before: json14(broken.start), after: json14(repair.start) },
        { path: "/childshapes/1/position", before: json14(broken.end), after: json14(repair.end) },
        { path: "/graphposition", before: json14(broken.graphposition), after: json14(repair.graphposition) }
      ]
    };
  } else {
    exact(fixed.change, ["kind", "triggerId", "title"], [], "change");
    logical = prepareListWorkflowBundleUpdate(fixed.target, original, fixed.fields, fixed.resources, fixed.change.triggerId, fixed.change.title);
    const triggerId = fixed.change.triggerId;
    const index = fixed.baseline.Triggers.findIndex(function(t) {
      return t.ID === triggerId;
    });
    bundle.Triggers[index].Title = fixed.change.title;
    validateNativeListWorkflowDefinition(definition, original, fixed.target, fixed.fields, fixed.reads, fixed.publication, fixed.resources);
  }
  const prepared2 = nativeCandidate(fixed.change.kind, logical, definition, bundle, fixed.baseline, fixed.parent);
  signal?.throwIfAborted();
  return prepared2;
}

// dist/runtime/list-workflow-create-reads.js
function validateListWorkflowCreateReads(reads, input2, definitionResourceId) {
  exact(reads, ["createContract", "updateContract", "index", "keyCheck"], [], "reads");
  parseMcpBody(reads.createContract);
  parseMcpBody(reads.updateContract);
  const index = object(parseMcpBody(reads.index), "index"), items2 = object(index.Data, "Data").Items;
  requireValue(index.Status === 0 && Array.isArray(items2), "BundleIndexUnavailable", "index");
  requireValue(index.TotalCount === void 0 || index.TotalCount === null || index.TotalCount === 0 || index.TotalCount === items2.length, "BundleIndexUnavailable", "TotalCount");
  const proposed = /* @__PURE__ */ new Set([input2.target.objectId, input2.target.workflowId, ...input2.triggers.map(function(t) {
    return t.id;
  }), ...definitionResourceId ? [int64(definitionResourceId)] : []]);
  const seen = /* @__PURE__ */ new Set(), keys2 = /* @__PURE__ */ new Set(), mappings = /* @__PURE__ */ new Set(), linkedMappings = [];
  const expectedName = listWorkflowCaseLabel(input2.target.key)?.name ?? LIST_WORKFLOW_NAME;
  for (const item of items2) {
    const value = object(item, "item"), id2 = int64(value.ObjectID, "ObjectID");
    requireValue(text(value.Kind, "Kind").trim().length > 0 && text(value.Title, "Title").trim().length > 0, "BundleIndexAmbiguous", "Kind/Title");
    requireValue(!seen.has(id2), "BundleIndexAmbiguous", "ObjectID");
    seen.add(id2);
    requireValue(!proposed.has(id2), "BundleIdentityAlreadyExists", "ObjectID");
    if (value.MappingID != null) {
      const mapping = int64(value.MappingID, "MappingID");
      requireValue(value.Kind === "WorkflowBundle" && mapping === id2 || value.Kind === "Notification", "BundleIndexAmbiguous", "MappingID");
      if (value.Kind === "Notification")
        linkedMappings.push(mapping);
    }
    if (value.Kind === "WorkflowBundle") {
      mappings.add(id2);
      const workflowId = int64(value.WorkflowID, "WorkflowID"), key2 = text(value.WorkflowKey, "WorkflowKey");
      requireValue(key2.trim() === key2 && !seen.has(workflowId) && !keys2.has(key2), "BundleIndexAmbiguous", "WorkflowID/WorkflowKey");
      seen.add(workflowId);
      keys2.add(key2);
      requireValue(!proposed.has(workflowId), "BundleIdentityAlreadyExists", "WorkflowID");
      requireValue(value.Title.trim().toLowerCase() !== expectedName.toLowerCase() && key2 !== input2.target.key, "DedicatedBundleAlreadyExists", "index");
    } else
      requireValue(value.WorkflowID == null && value.WorkflowKey == null, "BundleIndexAmbiguous", "WorkflowID/WorkflowKey");
  }
  requireValue(linkedMappings.every(function(id2) {
    return mappings.has(id2) && !proposed.has(id2);
  }), "BundleIndexAmbiguous", "Notification.MappingID");
  const key = exact(parseMcpBody(reads.keyCheck), ["Key", "Exists"], [], "keyCheck");
  requireValue(key.Key === input2.target.key && key.Exists === false, "BundleKeyUnavailable", "keyCheck");
}

// dist/runtime/list-workflow-execution.js
var json15 = function(v) {
  assertJson(v);
  return v;
};
var same24 = function(a, b) {
  return canonicalJson(json15(a)) === canonicalJson(json15(b));
};
var LIST_WORKFLOW_EXECUTION_BINDING = "codex-local-list-workflow-t15-v1";
var listWorkflowSaveToolHash = sha256(native_bundle_generated_default.tools[pinnedTool("appbuilder_list_object_write")].declarationHash);
var listWorkflowExecutionFactsHash = contentHash(json15({ original: listWorkflowNativeFactsHash, policies: list_workflow_store_policies_generated_default.map(function(p) {
  return { path: p.relativePath, hash: p.contentHash };
}) }));
function rebuildListWorkflowExecution(value) {
  const input2 = checkedListWorkflowExecutionInput(value), prep = input2.preparation;
  requireValue(input2.nativeFactsHash === listWorkflowExecutionFactsHash && matchesMcpEndpoint(input2.publication) && isNativeHost(input2.publication.host), "BundleStorePublicationMismatch", "publication/facts");
  const scopes = normalizedScopes(input2.allowedScopes);
  requireValue(input2.resources.every(function(r) {
    return scopeAllows(r.relativePath, scopes);
  }), "BundleStoreScopeMismatch", "resources");
  const resources = input2.resources.filter(function(r) {
    return r.kind !== "Default";
  });
  if (prep.kind === "Create") {
    exact(prep, ["kind", "workflow", "nativeInput", "reads"], [], "preparation");
    exact(prep.nativeInput, ["definitionResourceId", "hostReads"], [], "nativeInput");
    requireValue(input2.operation === "Create" && same24(prep.workflow.target, listWorkflowLogicalTarget(input2.target)) && object(object(parseMcpBody(prep.nativeInput.hostReads.listInfo), "listInfo").Data, "listInfo.Data").WorkspaceID === input2.target.workspaceId, "BundleStoreNecessaryReadMismatch", "target/listInfo");
    validateListWorkflowCreateReads(prep.reads, prep.workflow, prep.nativeInput.definitionResourceId);
    const hostReads = { metadata: prep.nativeInput.hostReads.metadata, listInfo: prep.nativeInput.hostReads.listInfo };
    const workflow = bindListWorkflowTriggerFields(prep.workflow, hostReads, input2.publication);
    const logical = prepareListWorkflowBundle({ ...workflow, resources });
    const built2 = prepareNativeListWorkflowCreate(logical, {
      definitionResourceId: prep.nativeInput.definitionResourceId,
      hostReads
    }, input2.publication);
    requireValue(same24(input2.changedPaths, logical.diff.map(function(d) {
      return d.path;
    })), "BundleStoreChangedPathsMismatch", "changedPaths");
    return built2;
  }
  if (prep.kind === "DefinitionEdit")
    exact(prep, ["kind", "baseline", "reads", "fields"], ["nodes", "variables", "pageurls", "name", "description", "triggerConditions", "triggerEdits", "addTriggers"], "preparation");
  else
    exact(prep, ["kind", "baseline", "reads", "parent", "fields"], prep.kind === "TriggerTitleUpdate" ? ["triggerId", "title"] : [], "preparation");
  exact(prep.reads, ["bundle", "metadata", "listInfo", "workflowMetadata"], [], "reads");
  const baselineRead = object(parseMcpBody(prep.reads.bundle), "bundle"), metadata2 = object(parseMcpBody(prep.reads.workflowMetadata), "workflowMetadata");
  const listInfo = object(parseMcpBody(prep.reads.listInfo), "listInfo");
  requireValue(baselineRead.Status === 0 && same24(object(baselineRead.Data, "bundle.Data").WorkflowBundle, prep.baseline) && object(listInfo.Data, "listInfo.Data").WorkspaceID === input2.target.workspaceId && metadata2.AppId === input2.target.appId && metadata2.ListSetId === input2.target.applicationId && metadata2.ListId === input2.target.listId && metadata2.ProcessModelId === input2.target.workflowId && metadata2.Key === input2.target.key && metadata2.WorkflowType === 1 && (prep.kind === "DefinitionEdit" ? typeof metadata2.Published === "boolean" : metadata2.Published === false), "BundleStoreNecessaryReadMismatch", "reads");
  if (prep.kind === "DefinitionEdit") {
    const built2 = prepareListWorkflowDefinitionEdit(listWorkflowLogicalTarget(input2.target), prep, resources, { metadata: prep.reads.metadata, listInfo: prep.reads.listInfo }, input2.publication, metadata2.Published === true);
    requireValue(same24(input2.changedPaths, built2.logical.diff.map(function(d) {
      return d.path;
    })), "BundleStoreChangedPathsMismatch", "changedPaths");
    return built2;
  }
  const change = prep.kind === "LayoutRepair" ? { kind: prep.kind } : { kind: prep.kind, triggerId: prep.triggerId, title: prep.title };
  const built = prepareSavedNativeListWorkflowUpdate(listWorkflowLogicalTarget(input2.target), prep.baseline, prep.fields, resources, { metadata: prep.reads.metadata, listInfo: prep.reads.listInfo }, input2.publication, prep.parent, change);
  requireValue(same24(input2.changedPaths, built.logical.diff.map(function(d) {
    return d.path;
  })), "BundleStoreChangedPathsMismatch", "changedPaths");
  return built;
}
function listWorkflowExecutionArguments(input2) {
  const built = rebuildListWorkflowExecution(input2);
  requireValue(same24(input2.definition, built), "BundleStoreCandidateMismatch", "definition");
  return json15(built.request);
}
function validateListWorkflowResult(input2, result) {
  requireValue(!result.receipt || result.receipt.kind === "McpList", "BundleStoreReceiptKindMismatch", "receipt");
  if (result.receipt)
    requireValue(result.receipt.ListId === input2.target.listId && result.receipt.Kind === "WorkflowBundle" && same24(result.receipt.ObjectIds, [input2.target.objectId]) && result.receipt.Deleted === false && same24(result.receipt.DeletedIds, []), "BundleStoreReceiptTargetMismatch", "receipt");
  requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && result.receipt?.kind === "McpList" && !result.partialReceipts.length, "BundleStoreReceiptRequired", "result");
}
function listWorkflowSaveResponse(input2, rawResponse) {
  const result = { status: "Unknown", partialReceipts: [], error: { code: "BundleSaveNotConfirmed", paths: [], source: "Transport", disposition: "manual" } };
  try {
    const raw2 = object(rawResponse, "response"), body = object(parseMcpBody(raw2), "body"), r = body.Receipt;
    if (typeof body.Status === "number" || typeof body.Status === "string")
      result.actualStatus = body.Status;
    if (raw2.isError !== true && body.Status === 0 && body.Data === true && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0) && r && typeof r === "object" && !Array.isArray(r)) {
      const receipt = r;
      if (receipt.ListId === input2.target.listId && receipt.Kind === "WorkflowBundle" && same24(receipt.ObjectIds, [input2.target.objectId]) && receipt.Deleted === false && same24(receipt.DeletedIds, [])) {
        result.status = "Succeeded";
        delete result.error;
        result.receipt = { kind: "McpList", ListId: input2.target.listId, Kind: "WorkflowBundle", ObjectIds: [input2.target.objectId], Deleted: false, DeletedIds: [] };
      }
    }
    if (typeof raw2.serverRequestId === "string")
      result.serverRequestId = raw2.serverRequestId;
  } catch {
  }
  const bundleResponse = { kind: "ListWorkflowSaveResponse", rawResponse: structuredClone(rawResponse), responseHash: contentHash(rawResponse) };
  return { result, bundleResponse };
}
function validateListWorkflowSaveResponse(input2, result, response3) {
  requireValue(response3, "BundleStoreResponseRequired", "bundleResponse");
  exact(response3, ["kind", "rawResponse", "responseHash"], [], "bundleResponse");
  const rebuilt = listWorkflowSaveResponse(input2, response3.rawResponse);
  requireValue(same24(rebuilt.result, result) && same24(rebuilt.bundleResponse, response3), "BundleStoreResponseMismatch", "bundleResponse/result");
}

// dist/contracts/native-fields.generated.js
var native_fields_generated_default = { "version": "codex-native-fields-v1", "endpoint": "disabled:test-endpoint", "adapterBinding": "codex-native-fields-v1", "descriptorProvenance": "actual registered declaration; not raw tools/list", "operation": { "ToolName": "appbuilder_list_fields_write", "Target": "Fields", "Mode": "Create", "DefinitionMember": "Fields", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update", "Delete"] }, "Fields": { "description": "Explicit Upserts and Deletes. Create only adds; Update allows mixed changes; Delete accepts only Deletes. Upserts contain complete field definitions.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Fields must contain changes. Upserts are complete fields with matching ListID, FieldID, FieldName, FieldType, FieldIndex, InternalName, DisplayName and Type. Read existing fields first. Unmentioned fields are retained. System fields cannot be edited. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "operationHash": "b98401e5cfe4308f0313e59756ffc9a39b076e7c36216b965e9cbb09f7734cf1", "tools": { "appbuilder_list_fields_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_fields_write", "declarationHash": "1920893fd389bcd48fe13947a3c3662520f975e23ed22554d4b9386cc82b164b", "description": 'Applies explicit field Upserts/Deletes to a Data List, Document Library or application-bound Portal user list. Read lists_fields_get and appbuilder_list_contract (Fields) first. Each Upsert is the complete target field definition; omitted fields remain unchanged. Create only adds, Update permits mixed changes, Delete only removes explicit IDs. System fields, including Portal account fields, cannot be changed.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_fields_write(args: { applicationId: string; input: {\n  // Explicit Upserts and Deletes. Create only adds; Update allows mixed changes; Delete accepts only Deletes. Upserts contain complete field definitions.\n  Fields?: { Deletes?: Array<string> | null; Upserts?: Array<{\n  Category?: number;\n  DefaultValue?: string | null;\n  // Unique user-facing field name within the list.\n  DisplayName?: string | null;\n  Ext1?: string | null;\n  Ext2?: string | null;\n  Ext3?: string | null;\n  // ID generated using the Snowflake algorithm.\n  FieldID?: string;\n  // Storage-type-specific index used with FieldType to form FieldName, such as Text1.\n  FieldIndex?: number;\n  // Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.\n  FieldName?: string | null;\n  // Storage type: Bigint, Text, Bit, Decimal, or Datetime.\n  FieldType?: string | null;\n  // Unique field identifier within the list, used by APIs, queries, and mappings.\n  InternalName?: string | null;\n  IsSort?: boolean;\n  IsSystem?: boolean;\n  IsUnique?: boolean;\n  ListID?: string;\n  Rules?: string | null;\n  Status?: number;\n  // Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.\n  Type?: string | null;\n}> | null; } | null;\n  Mode: "Create" | "Update" | "Delete";\n}; listId: string; }): Promise<CallToolResult<{\n  Data?: boolean;\n  Message?: string | null;\n  // Only populated after a successful save and identity/existence read-back. Does not assert full definition equivalence.\n  Receipt?: { Deleted: boolean; DeletedIds?: Array<string> | null; Kind: string | null; ListId: string | null; ObjectIds: Array<string> | null; } | null;\n  Status?: number;\n  TotalCount?: number | null;\n}>>; };\n```' }, "appbuilder_list_metadata_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get", "declarationHash": "64ba24483ea1bdf63998bc36218d319ec7f1c6db5d4e4b4c3543ccab847ffcbe", "description": 'Reads Builder metadata, complete field definitions and child object summaries; verifies the list belongs to applicationId. ReadOnly describes definition mutability, not the user\'s effective permission. Does not load child definition bodies.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_metadata_get(args: { applicationId: string; listId: string; }): Promise<CallToolResult<{ Data?: {\n  AppId?: number;\n  Fields?: Array<{ Definition?: { Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; } | null; ReadOnly?: boolean; }> | null;\n  IsVerRecord?: boolean;\n  LayoutView?: string | null;\n  ListId?: string | null;\n  ListSetId?: string | null;\n  ObjectIndex?: { Items?: Array<{ IsDefault?: boolean; Kind?: "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm"; MappingID?: string | null; ObjectID?: string; Title?: string | null; Type?: number; Url?: string | null; WorkflowID?: string | null; WorkflowKey?: string | null; }> | null; } | null;\n  // Definition mutability, matching Builder HostService; not a substitute for user permission checks.\n  ReadOnly?: boolean;\n  Title?: string | null;\n  Type?: number;\n  TypeName?: string | null;\n} | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```' }, "appbuilder_list_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_contract", "declarationHash": "8c7f56f19919d8d68b1bb26c1dbb07e4e5ef2e6395ab9a8eb098f593337a81f8", "description": 'Returns the actual write-tool input schema and target/mode rules for List, Fields, View, Form, Notification, WorkflowBundle, PublicForm or SampleRecords. Available before objects exist. IDs are positive numeric strings; use utils_generate_ids for new IDs. List supports Create/Update only; SampleRecords supports Create only.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_list_contract(args: { mode: "Create" | "Update" | "Delete"; target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; }): Promise<CallToolResult<{ DefinitionMember: string | null; InputSchema: unknown; Mode: "Create" | "Update" | "Delete"; Rules: string | null; Target: "List" | "Fields" | "View" | "Form" | "Notification" | "WorkflowBundle" | "PublicForm" | "SampleRecords"; ToolName: string | null; }>>; };\n```' }, "lists_fields_get": { "registeredName": "mcp__yeeflow_mcp__lists_fields_get", "declarationHash": "f0a9f257ad3a132cd7ed5df0827da3e7f66384171f7966d11e4c536b2dd652f7", "description": 'Gets field definitions for a list.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__lists_fields_get(args: {\n  // 64-bit list ID encoded as a string.\n  listID: string;\n  // List hosting scope: settings=30, flowcraft=41.\n  listScope: "Settings" | "Flowcraft";\n}): Promise<CallToolResult<{ Data?: Array<{ Category?: number; Created?: string; CreatedBy?: string | null; DefaultValue?: string | null; DisplayName?: string | null; Ext1?: string | null; Ext2?: string | null; Ext3?: string | null; FieldID?: string; FieldIndex?: number; FieldName?: string | null; FieldType?: string | null; InternalName?: string | null; IsIndex?: boolean; IsSort?: boolean; IsSystem?: boolean; IsUnique?: boolean; ListID?: string; Modified?: string; ModifiedBy?: string | null; Rules?: string | null; Status?: number; Type?: string | null; }> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```' }, "utils_generate_ids": { "registeredName": "mcp__yeeflow_mcp__utils_generate_ids", "declarationHash": "48acedf10dae5193018556ed85f0408335f36a3f94e3cbcb7d48e061c94d3c5f", "description": "Generates 1–1000 unique numeric-string IDs using the Snowflake algorithm.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__utils_generate_ids(args: { count?: number; }): Promise<CallToolResult<{ result: Array<string>; }>>; };\n```" } }, "sources": { "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListFieldIdentity.cs": "06c529351e1555545258d45b2d3b4b95082608bcc59dcac2d27942f06f87b7c4", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListFieldConfigureTool.cs": "26e264b743a9c129d331f5c815fc958d4ca413b60655e133d1a3ec157017a144", "src/Akmii.AIBuilder.Engine/Tools/BuiltIn/DataList/DataListFieldRulesValidator.cs": "56ba2da14f892978b8eaa5c7b930f39ea05249dc4d34f272988f6c2ef1aa0303", "resources/samples/datalist/field/input/default.json": "e7e6e75dff5082c2fb3f91e584755af3440079e8ab202c056874f4f0a03b8066", "resources/samples/datalist/field/input_number/default.json": "867cc975e48489d22c3ed7d27aea358c7b7592a690ab01548bcb75afb0e51fa7", "resources/schemas/datalist/field/input/schema.json": "b9790b2a97c2ef94b0d7c5ffd3342fc6d906333416fe1e82af99369eea62192e", "resources/schemas/datalist/field/input_number/schema.json": "c523250842f66cc7f5b6676831c8877f9dd131e3732afcbdd743b1e2d5b23aac" } };

// dist/contracts/native-view.generated.js
var native_view_generated_default = { "version": "codex-native-view-v1", "endpoint": "disabled:test-endpoint", "operationSnapshotHash": "90e0a0e2ac0123ec21dc119ad4beccc8dab05609b6c5847d2a7c3bae0da87fc6", "snapshotHash": "2727c2faeb09fe2338dcf65a764315f42bf4a49dc3172b283f3c01da3f014a6e", "adapterBinding": "codex-native-view:2727c2faeb09fe2338dcf65a764315f42bf4a49dc3172b283f3c01da3f014a6e", "descriptorProvenance": "actual Codex registered tool declarations; not raw MCP tools/list JSON", "tools": { "appbuilder_list_contract": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_contract", "declarationHash": "b4da2e0d0a2ba47626dc8a06a8fabee82eeb2fd31f6afd68460c774d9694c1d3" }, "appbuilder_list_metadata_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_metadata_get", "declarationHash": "0a56a50e532f9da2a61220cbee26ee90ba60b522fb9982acd038ed10827cb514" }, "appbuilder_list_object_get": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_get", "declarationHash": "918d6849e5bc28fee3fd31873a297647a72196bbfd16f9cb7d5abc85304f2933" }, "appbuilder_list_object_write": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_object_write", "declarationHash": "82872762bddb4b8e660387c6a138249595ecf2f4a2f9bb67ef51cc97a4237455" } }, "status": { "success": 0, "failed": [], "source": "direct human clarification: Status 0 represents success; other codes not classified" }, "cancellation": { "scope": "stop current task", "rollback": false, "remoteCancelMethodRequired": false } };
var nativeViewReadTools = { "appbuilder_list_objects_list": { "registeredName": "mcp__yeeflow_mcp__appbuilder_list_objects_list", "declarationHash": "c28705a9cf68cf003fcf08320eb82c2c245e2366d7b2b23b72d8bd9d301bc4e5" } };

// dist/runtime/mcp-tool-revisions.js
var applicationSaveContract = "appbuilder_application_save({workspaceId,application}): omit application.ID to create, supply it to update; LayoutView is serialized JSON; Status=0 returns Data as the application ID";
var applicationSaveToolHash = bytesHash(applicationSaveContract);
var copilotDeployment = native_agent_copilot_generated_default.tools[pinnedTool("appbuilder_copilot_deploy")];
var copilotDeploymentSaveToolHash = bytesHash(copilotDeployment.declaration.replaceAll(pinnedTool("appbuilder_copilot_deploy"), pinnedTool("appbuilder_copilot_deployment_save")));
var appResourceListToolHash = bytesHash(native_app_generated_default.tools.find(function(tool2) {
  return tool2.name === pinnedTool("appbuilder_resource_get");
}).description.replaceAll("appbuilder_resource_get", "appbuilder_resource_list"));

// dist/runtime/form-compose.js
var profiles = {
  "workflow.form": { agent: "WorkflowFormAgent", key: "formdef" },
  "datalist.form": { agent: "ListFormAgent", key: "LayoutView" },
  publicform: { agent: "PublicFormFormAgent", key: "Resource" }
};
var normal = [...dashboardStepTypes, "submit"];
var publicSteps = ["setvar", "script", "confirm", "redirect", "submit", "otheraction", "barcode", "nfc"];
var listSteps = ["list_new", "list_update", "list_del", "list_dup", "list_move", "list_import"];
var formAuthoring = {
  command: "builder form-compose",
  input: "formDesign",
  requiresBuilderFormContext: false,
  controlTypes: dashboardControlTypes,
  normalSteps: { "workflow.form": normal, "datalist.form": normal, publicform: publicSteps },
  listSteps,
  collectionSteps: dashboardCollectionStepTypes,
  edits: ["AppendControl", "PatchControl", "UpsertAction", "BindAction"]
};
var record2 = function(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
};
function child(node, key) {
  node[key] ??= {};
  return object(node[key], key);
}
function array(node, key) {
  node[key] ??= [];
  const items2 = node[key];
  requireValue(Array.isArray(items2), "InvalidFormArray", key);
  return items2;
}
function merge(node, patch) {
  for (const [key, value] of Object.entries(patch)) {
    const prior = node[key];
    if (record2(prior) && record2(value))
      merge(prior, value);
    else
      node[key] = value;
  }
}
var category = function(control) {
  return control?.type === "list" ? "list" : control?.type === "collection" || control?.type === "kanban" ? "coll" : void 0;
};
async function composeForm(design, catalog, signal) {
  assertJson(design);
  exact(design, ["host", "definition", "edits"], [], "formDesign");
  const { host, definition, edits } = structuredClone(design);
  requireValue(Object.hasOwn(profiles, host) && Array.isArray(edits) && edits.length, "InvalidFormDesign", "host/edits");
  const { key, agent } = profiles[host];
  const root = object(object(definition, "definition")[key], key);
  const controls = /* @__PURE__ */ new Map(), parents = /* @__PURE__ */ new Map();
  const schemas = /* @__PURE__ */ new Set(), stepChanges = /* @__PURE__ */ new Map();
  const events = [];
  const changedBindings = /* @__PURE__ */ new Set(), changedRootActions = /* @__PURE__ */ new Set();
  const ambiguous = /* @__PURE__ */ new Set();
  const register = function(node, parent, added) {
    const id2 = added ? text(node.id, "control.id") : node.id;
    if (typeof id2 === "string" && id2) {
      if (controls.has(id2)) {
        requireValue(!added, "DuplicateControlId", id2);
        ambiguous.add(id2);
      }
      controls.set(id2, node);
    }
    parents.set(node, parent);
    if (added) {
      changedBindings.add(node);
      const type3 = text(node.type, "control.type");
      requireValue(dashboardControlTypes.includes(type3), "UnsupportedFormControl", type3);
      schemas.add(type3);
      if (record2(node.attrs) && node.attrs.actions != null) {
        requireValue(Array.isArray(node.attrs.actions) && !node.attrs.actions.length, "UseUpsertAction", String(id2));
      }
    }
    if (added && node.children != null)
      requireValue(Array.isArray(node.children), "InvalidFormArray", "children");
    if (Array.isArray(node.children))
      for (const item of node.children) {
        if (added || record2(item))
          register(object(item, "control"), node, added);
      }
  };
  for (const item of array(root, "children"))
    if (record2(item))
      register(item, root, false);
  function find(id2) {
    const control = controls.get(text(id2, "controlId"));
    requireValue(!ambiguous.has(String(id2)), "DuplicateControlId", String(id2));
    requireValue(control, "UnknownFormControl", String(id2));
    return control;
  }
  function lookup(owner, id2) {
    const actions3 = owner === root ? root.actions : record2(owner.attrs) ? owner.attrs.actions : null;
    if (!Array.isArray(actions3))
      return;
    const matches = actions3.filter(record2).filter(function(a) {
      return a.id === id2;
    });
    requireValue(matches.length <= 1, "DuplicateFormAction", id2);
    return matches[0];
  }
  function resolve10(owner, id2) {
    for (let node = owner; node; node = parents.get(node)) {
      const action = lookup(node, id2);
      if (action)
        return action;
    }
    throw new ProtocolError("UnknownFormAction", id2);
  }
  const references = [];
  function checkSubmit(action, event) {
    if (event !== "onLoad")
      requireValue(Array.isArray(action.steps) && action.steps.some(function(step) {
        return record2(step) && step.type === "submit" && record2(step.attrs) && step.attrs.submitType === (event === "onSubmit" ? "1" : "2");
      }), "MissingSubmitStep", event);
  }
  for (const edit of edits) {
    signal?.throwIfAborted();
    if (edit.kind === "AppendControl") {
      exact(edit, ["kind", "control"], ["parentId"], "edit");
      const parent = edit.parentId === void 0 ? root : find(edit.parentId);
      register(edit.control, parent, true);
      array(parent, "children").push(edit.control);
    } else if (edit.kind === "PatchControl") {
      exact(edit, ["kind", "controlId", "patch"], [], "edit");
      const control = find(edit.controlId), patch = edit.patch;
      object(patch, "patch");
      requireValue(!["id", "type", "children"].some(function(k) {
        return Object.hasOwn(patch, k);
      }) && (patch.attrs === void 0 || record2(patch.attrs) && !Object.hasOwn(patch.attrs, "actions")), "FormControlIdentityOrScopeChanged", edit.controlId);
      const type3 = canonicalFormControlType(text(control.type, "control.type"));
      requireValue(dashboardControlTypes.includes(type3), "UnsupportedFormControl", type3);
      schemas.add(type3);
      if (record2(patch.attrs) && ["control_action", "control_event_rule", "input_change_action"].some(function(k) {
        return Object.hasOwn(patch.attrs, k);
      }))
        changedBindings.add(control);
      merge(control, patch);
    } else if (edit.kind === "UpsertAction") {
      exact(edit, ["kind", "action"], ["ownerControlId"], "edit");
      const owner = edit.ownerControlId === void 0 ? root : find(edit.ownerControlId);
      const kind = owner === root ? void 0 : category(owner);
      requireValue(owner === root || kind, "InvalidActionOwner", "ownerControlId");
      if (owner === root && host === "workflow.form")
        requireValue([1, 2, 3].includes(Number(definition.type)), "InvalidFormActionHost", "type");
      const action = edit.action;
      exact(action, ["id"], ["type", "name", "steps"], "action");
      const id2 = text(action.id, "action.id"), previous = lookup(owner, id2);
      requireValue(previous || isNativeGuid(id2), "InvalidActionId", id2);
      requireValue(action.type === void 0 || action.type === kind, "InvalidActionCategory", id2);
      if (owner === root && action.steps !== void 0)
        changedRootActions.add(id2);
      const next = { ...previous, ...action };
      if (kind)
        next.type = kind;
      else
        delete next.type;
      text(next.name, "action.name");
      requireValue(Array.isArray(next.steps) && next.steps.length, "MissingActionSteps", id2);
      for (const step of next.steps) {
        const s = exact(step, ["type"], ["attrs", "condition", "continue", "name"], "step");
        const type3 = text(s.type, "step.type");
        requireValue(formAuthoring.normalSteps[host].includes(type3) || kind === "list" && listSteps.includes(type3) || kind === "coll" && dashboardCollectionStepTypes.some(function(t) {
          return t === type3;
        }), "UnsupportedFormStep", type3);
        requireValue((s.condition === void 0 || Array.isArray(s.condition)) && (s.continue === void 0 || typeof s.continue === "boolean"), "InvalidFormStep", type3);
        if (s.name !== void 0)
          text(s.name, "step.name");
        if (s.attrs !== void 0)
          object(s.attrs, "step.attrs");
        if (type3 === "otheraction")
          references.push({ owner, id: text(object(s.attrs, "attrs").control_action, "control_action") });
        if (action.steps !== void 0) {
          const changes = stepChanges.get(type3) ?? [];
          changes.push(s);
          stepChanges.set(type3, changes);
        }
      }
      const actions3 = array(owner === root ? root : child(owner, "attrs"), "actions");
      if (previous)
        actions3[actions3.indexOf(previous)] = next;
      else
        actions3.push(next);
    } else
      requireValue(edit.kind === "BindAction", "UnknownFormEdit", "kind");
  }
  for (const { owner, id: id2 } of references)
    resolve10(owner, id2);
  for (const edit of edits)
    if (edit.kind === "BindAction") {
      exact(edit, ["kind", "actionId", "event"], ["controlId"], "edit");
      const { event, controlId } = edit, id2 = text(edit.actionId, "actionId");
      if (controlId !== void 0) {
        const control = find(controlId);
        resolve10(control, id2);
        const type3 = canonicalFormControlType(text(control.type, "control.type"));
        requireValue(dashboardControlTypes.includes(type3), "UnsupportedFormControl", type3);
        schemas.add(type3);
        events.push({ type: type3, event });
        const attrs = child(control, "attrs");
        requireValue(["control_action", "input_change_action", "control_event_rule"].includes(event), "InvalidControlEvent", event);
        if (control.type === "timer" && event === "control_action")
          Object.assign(child(attrs, "gen"), { afterexp: "4", control_action: id2 });
        else {
          attrs[event] = id2;
          if (event === "control_action" && ["action_button", "container"].includes(String(control.type)))
            attrs["action-type"] = "1";
        }
      } else {
        const action = resolve10(root, id2);
        requireValue(["onLoad", "onSubmit", "onReject"].includes(event) && (host !== "workflow.form" || [1, 2, 3].includes(Number(definition.type))) && (event !== "onReject" || host === "datalist.form" || host === "workflow.form" && definition.type === 2), "InvalidFormEvent", event);
        checkSubmit(action, event);
        child(root, "formAction")[event] = id2;
      }
    }
  if (record2(root.formAction))
    for (const event of ["onSubmit", "onReject"]) {
      const id2 = root.formAction[event];
      if (typeof id2 === "string" && changedRootActions.has(id2))
        checkSubmit(resolve10(root, id2), event);
    }
  for (const control of changedBindings) {
    if (!record2(control.attrs))
      continue;
    for (const key2 of ["control_action", "control_event_rule", "input_change_action"]) {
      const value = control.attrs[key2];
      if (typeof value === "string" && value.trim())
        resolve10(control, value);
    }
  }
  if (catalog) {
    async function load(profile, prefix2, types2) {
      const names = [...types2];
      const result = /* @__PURE__ */ new Map();
      if (!names.length)
        return result;
      const { allowedScopes } = await catalog.resolveInstruction(profile, signal);
      await Promise.all(names.map(async function(type3) {
        const path = prefix2 + type3 + "/schema.json";
        const resource = await catalog.get(path, allowedScopes, signal);
        const attrs = JSON.parse(resource.content).configurations?.attrs?.properties;
        result.set(type3, attrs ?? {});
      }));
      return result;
    }
    const controls2 = await load(agent, "schemas/control/", schemas);
    for (const { type: type3, event } of events) {
      requireValue(type3 === "timer" && event === "control_action" || Object.hasOwn(controls2.get(type3), event), "InvalidControlEvent", type3 + "/" + event);
    }
    const actions3 = await load("ActionAgent", "schemas/action/step/", stepChanges.keys());
    for (const [type3, changes] of stepChanges)
      for (const step of changes) {
        if (record2(step.attrs))
          for (const name of Object.keys(step.attrs))
            requireValue(Object.hasOwn(actions3.get(type3), name), "InvalidFormStepProperty", type3 + "/" + name);
      }
  }
  return { status: "Draft", remoteWrite: false, definition, changedPaths: ["/" + key] };
}

// dist/runtime/public-mcp-catalog.generated.js
var public_mcp_catalog_generated_default = { "tools": ["agents_get", "agents_list", "agents_run", "ai_runs_get", "app_install", "app_package_export", "app_package_manage", "app_template_import", "app_upgrade", "appbuilder_application_delete", "appbuilder_application_get", "appbuilder_application_move_workspace", "appbuilder_application_save", "appbuilder_component_contract", "appbuilder_component_delete", "appbuilder_component_get", "appbuilder_component_list", "appbuilder_component_permissions_apply", "appbuilder_component_permissions_get", "appbuilder_component_publish", "appbuilder_component_save", "appbuilder_component_types", "appbuilder_copilot_deployment_save", "appbuilder_copilot_deployments_list", "appbuilder_group_members_manage", "appbuilder_list_contract", "appbuilder_list_fields_write", "appbuilder_list_metadata_get", "appbuilder_list_object_get", "appbuilder_list_object_write", "appbuilder_list_objects_list", "appbuilder_list_sample_records_create", "appbuilder_list_write", "appbuilder_portal_create", "appbuilder_portal_definition_save", "appbuilder_portal_delete", "appbuilder_portal_domain_check", "appbuilder_portal_get", "appbuilder_portal_section_get", "appbuilder_portal_section_write", "appbuilder_portal_summary_get", "appbuilder_resource_contract", "appbuilder_resource_delete", "appbuilder_resource_list", "appbuilder_resource_save", "appbuilder_resource_types", "appbuilder_workflow_key_check", "appbuilder_workflow_manage", "appbuilder_workflow_metadata_get", "appbuilder_workspace_application_list", "copilots_get_sharing", "copilots_list_shared", "copilots_run", "copilots_set_sharing", "current_user_get", "data_export", "data_fields_get", "data_import", "departments_create", "departments_delete", "departments_list", "departments_update", "files_content_get", "files_upload", "get_profile", "lists_advanced_permissions_change", "lists_advanced_permissions_get", "lists_get", "lists_item_create", "lists_item_delete", "lists_item_file_add", "lists_item_get", "lists_item_update", "lists_item_versions_query", "lists_items_batch_create", "lists_items_batch_delete", "lists_items_batch_update", "lists_items_query", "lists_library_file_add", "lists_library_file_content_get", "lists_library_file_copy", "locations_create", "locations_delete", "locations_get", "locations_list", "locations_update", "metadata_manage", "organization_object_get", "positions_create", "positions_delete", "positions_list", "positions_update", "positions_users_add", "positions_users_list", "positions_users_remove", "public_form_manage", "scheduled_work_manage", "scheduled_work_query", "service_portal_group_create", "service_portal_group_delete", "service_portal_group_update", "service_portal_group_users_add", "service_portal_group_users_list", "service_portal_group_users_remove", "service_portal_groups_list", "service_portal_user_groups_list", "service_portal_users_manage", "service_portal_users_search", "service_portals_search", "tags_manage", "tenant_groups_create", "tenant_groups_delete", "tenant_groups_list", "tenant_groups_update", "tenant_groups_users_add", "tenant_groups_users_list", "tenant_groups_users_remove", "tenant_users_account_key_get", "tenant_users_create", "tenant_users_delete", "tenant_users_disable", "tenant_users_enable", "tenant_users_get", "tenant_users_manage", "tenant_users_search", "tenant_users_update", "utils_apppackage_set_sign", "utils_apppackage_verify_sign", "utils_compress_resource", "utils_decompress_resource", "utils_generate_guid", "utils_generate_ids", "webhooks_create", "webhooks_delete", "webhooks_get", "workflow_application_get", "workflow_applications_list", "workflow_delegations_manage", "workflow_delegations_query", "workflow_drafts_manage", "workflow_drafts_query", "workflow_form_start", "workflow_form_variables_get", "workflow_form_variables_update", "workflow_instance_tasks_list", "workflow_list_instances_list", "workflow_my_requests_list", "workflow_my_requests_manage", "workflow_runtime_manage", "workflow_runtime_query", "workflow_task_handle", "workflow_task_variables_get", "workflow_tasks_manage", "workflow_tasks_query", "workspace_create", "workspace_list"], "renamedTools": { "appbuilder_copilot_deploy": "appbuilder_copilot_deployment_save", "appbuilder_resource_get": "appbuilder_resource_list", "appbuilder_portal_save": "appbuilder_portal_definition_save", "app_import": "app_template_import", "groups_list": "tenant_groups_list", "groups_create": "tenant_groups_create", "groups_update": "tenant_groups_update", "groups_delete": "tenant_groups_delete", "groups_users_add": "tenant_groups_users_add", "groups_users_remove": "tenant_groups_users_remove", "groups_users_list": "tenant_groups_users_list", "users_account_key_get": "tenant_users_account_key_get", "users_search": "tenant_users_search", "users_get": "tenant_users_get", "users_create": "tenant_users_create", "users_update": "tenant_users_update", "users_enable": "tenant_users_enable", "users_disable": "tenant_users_disable", "users_delete": "tenant_users_delete", "workflow_instance_get": "workflow_application_get", "appbuilder_workspace_application_create": "appbuilder_application_save" }, "replacedTools": { "lists_fields_get": "data_fields_get", "service_portal_group_users_count": "service_portal_group_users_list", "service_portal_user_id_delete": "service_portal_users_manage", "workflow_tasks_todo": "workflow_tasks_query", "workflow_delegate_update": "workflow_delegations_manage", "workflow_delegate_enable": "workflow_delegations_manage", "workflow_delegate_disable": "workflow_delegations_manage", "workflow_delegate_get": "workflow_delegations_query", "workflow_delegate_create": "workflow_delegations_manage", "workflow_delegate_delete": "workflow_delegations_manage", "workflow_delegates_list": "workflow_delegations_query" }, "sourceHash": "42ffcb03c3b55ecc0ec8616dde09e0a7f94d7127f136ed419109bf3166505217" };

// dist/runtime/cli-release.js
import { readFile as readFile2, lstat as lstat3 } from "node:fs/promises";
import { join as join2, resolve as resolve2 } from "node:path";

// dist/runtime/compact-profiles.js
var prefix = "<!-- builder-catalog-profile-v1 ";
function profileReference(agentType, resourceVersion, profile) {
  return "".concat(prefix).concat(agentType, " ").concat(resourceVersion, " ").concat(profile.contentHash, " ").concat(profile.length, " -->\nRead this profile via `builder profile` with builderAgentType `").concat(agentType, "`.\n");
}
async function readProfile(catalog, agentType, root, relativePath, signal, expected) {
  const file = await catalog.fileCache.read({
    root,
    relativePath,
    namespace: expected ? "profile:" + expected.contentHash : "profile-new-run",
    authorize: function() {
      return resourcePath(relativePath);
    },
    ...signal ? { signal } : {}
  });
  let document = { content: file.content, contentHash: file.contentHash, length: file.length };
  if (file.content.startsWith(prefix)) {
    const host = relativePath.split("/")[1];
    requireValue(isNativeHost(host) && relativePath === "host-profiles/".concat(host, "/current/").concat(agentType, ".md"), "CurrentResourceProfileMismatch", relativePath);
    const { instructions: content } = await catalog.resolveBuilderInstructions(agentType, signal);
    document = { content, contentHash: resourceDigest(content), length: Buffer.byteLength(content) };
    requireValue(file.content === profileReference(agentType, catalog.lock.resourceVersion, document), "CurrentResourceProfileMismatch", relativePath);
  }
  if (expected) {
    requireValue(document.contentHash === expected.contentHash, "FileHashMismatch", relativePath);
    requireValue(document.length === expected.length, "FileLengthMismatch", relativePath);
  }
  return document;
}

// dist/runtime/resource-snapshot.js
async function bindingRefs(catalog, agentType, signal) {
  const instruction = await catalog.resolveInstruction(agentType, signal);
  const paths = new Map(instruction.preloads.map(function(entry) {
    return [entry.relativePath, entry];
  }));
  for (const fragment of instruction.fragments)
    paths.set(fragment.document.relativePath, fragment.document);
  const resources = [...paths.values()].sort(function(a, b) {
    return a.relativePath < b.relativePath ? -1 : 1;
  }).map(function(entry) {
    return { relativePath: entry.relativePath, contentHash: entry.contentHash, length: entry.length };
  });
  return { resources, scopes: instruction.allowedScopes };
}
function fixedReader(catalog, ref, profileContent, scopes) {
  return Object.freeze({
    ref,
    profileContent,
    get: function(path, signal) {
      return catalog.get(path, scopes, signal);
    },
    resolveSchema: function(request, signal) {
      requireValue(request.usage === "original" || request.agentType === ref.agentType, "SnapshotAgentMismatch", "schema");
      return catalog.resolveSchema(request, scopes, signal);
    },
    resolveInstruction: function(signal) {
      return catalog.resolveInstruction(ref.agentType, signal);
    }
  });
}
async function createResourceSnapshot(catalog, agentType, profile, signal) {
  const source3 = { root: profile.root, relativePath: resourcePath(profile.relativePath) };
  const binding = await bindingRefs(catalog, agentType, signal);
  const document = await readProfile(catalog, agentType, source3.root, source3.relativePath, signal);
  requireValue(document.content.trim(), "EmptyProfile", source3.relativePath);
  const material2 = {
    formatVersion: "1.0",
    sdkVersion: "0.1.0",
    protocolVersion: "1.0",
    release: catalog.lock,
    agentType,
    profile: { relativePath: source3.relativePath, contentHash: document.contentHash, length: document.length },
    resources: binding.resources
  };
  const ref = deepFreeze({ ...material2, snapshotHash: resourceDigest(canonicalReleaseJson(material2)) });
  return fixedReader(catalog, ref, document.content, binding.scopes);
}
function validateRef(ref) {
  exact(ref, ["formatVersion", "sdkVersion", "protocolVersion", "release", "agentType", "profile", "resources", "snapshotHash"], [], "snapshot");
  exact(ref.profile, ["relativePath", "contentHash", "length"], [], "snapshot.profile");
  requireValue(ref.formatVersion === "1.0" && ref.sdkVersion === "0.1.0" && ref.protocolVersion === "1.0", "SnapshotVersionMismatch", "snapshot");
  resourcePath(ref.profile.relativePath);
  sha256(ref.profile.contentHash);
  requireValue(Number.isSafeInteger(ref.profile.length) && ref.profile.length > 0, "InvalidProfileLength", "snapshot");
  for (const resource of ref.resources) {
    exact(resource, ["relativePath", "contentHash", "length"], [], "snapshot.resources");
    resourcePath(resource.relativePath);
    sha256(resource.contentHash);
  }
  const { snapshotHash, ...material2 } = ref;
  requireValue(sha256(snapshotHash) === resourceDigest(canonicalReleaseJson(material2)), "SnapshotHashMismatch", "snapshot");
  return snapshotHash;
}
async function restoreResourceSnapshot(ref, options, profileRoot, signal) {
  validateRef(ref);
  const fixed = deepFreeze(structuredClone(ref)), catalog = new LocalResourceCatalog({ ...options, lock: fixed.release });
  const binding = await bindingRefs(catalog, fixed.agentType, signal);
  requireValue(canonicalReleaseJson(binding.resources) === canonicalReleaseJson(fixed.resources), "SnapshotResourceMismatch", "snapshot");
  const profile = await readProfile(catalog, fixed.agentType, profileRoot, fixed.profile.relativePath, signal, fixed.profile);
  return fixedReader(catalog, fixed, profile.content, binding.scopes);
}
async function createCatalogSnapshot(catalog, paths, allowedScopes, signal) {
  signal?.throwIfAborted();
  const scopes = deepFreeze([...allowedScopes]), fixedPaths = deepFreeze([...paths]), normalized = normalizedScopes(scopes);
  const lock = catalog.lock, get = catalog.get, verify = catalog.verifyRelease, releaseDirectory = catalog.releaseDirectory;
  exact(lock, ["formatVersion", "resourceVersion", "packageSha256", "manifestSha256", "sourceRevision", "sdkVersion", "protocolVersion"], [], "catalog.lock");
  const lockBytes = canonicalReleaseJson(lock), release = deepFreeze(structuredClone(lock));
  const check2 = function() {
    signal?.throwIfAborted();
    requireValue(catalog.lock === lock && catalog.get === get && catalog.verifyRelease === verify && catalog.releaseDirectory === releaseDirectory && canonicalReleaseJson(lock) === lockBytes, "CatalogSourceChanged", "catalog");
  };
  requireValue(typeof get === "function" && typeof verify === "function" && new Set(fixedPaths).size === fixedPaths.length, "InvalidCatalogSnapshotSource", "catalog/paths");
  check2();
  await verify.call(catalog, signal);
  check2();
  const resources = [];
  for (const path of fixedPaths) {
    resourcePath(path);
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
    check2();
    const document = await get.call(catalog, path, scopes, signal);
    check2();
    requireValue(document.relativePath === path && document.kind === catalogKind(path) && typeof document.content === "string" && document.contentHash === resourceDigest(document.content) && document.length === Buffer.byteLength(document.content), "CatalogDocumentMismatch", path);
    resources.push({ relativePath: path, contentHash: document.contentHash, length: document.length });
  }
  check2();
  const material2 = {
    kind: "Catalog",
    formatVersion: "1.0",
    sdkVersion: "0.1.0",
    protocolVersion: "1.0",
    release,
    allowedScopes: scopes,
    resources
  };
  check2();
  return deepFreeze({ ...material2, snapshotHash: resourceDigest(canonicalReleaseJson(material2)) });
}
async function restoreCatalogSnapshot(ref, options, signal) {
  exact(ref, ["kind", "formatVersion", "sdkVersion", "protocolVersion", "release", "allowedScopes", "resources", "snapshotHash"], [], "snapshot");
  const { snapshotHash, ...material2 } = ref;
  requireValue(ref.kind === "Catalog" && ref.formatVersion === "1.0" && ref.sdkVersion === "0.1.0" && ref.protocolVersion === "1.0" && sha256(snapshotHash) === resourceDigest(canonicalReleaseJson(material2)), "CatalogSnapshotMismatch", "snapshot");
  const fixed = deepFreeze(structuredClone(ref)), catalog = new LocalResourceCatalog({ ...options, lock: fixed.release });
  const actual = await createCatalogSnapshot(catalog, fixed.resources.map(function(r) {
    return r.relativePath;
  }), fixed.allowedScopes, signal);
  requireValue(canonicalReleaseJson(actual) === canonicalReleaseJson(fixed), "CatalogSnapshotMismatch", "resources");
  return { ref: fixed, catalog };
}

// dist/runtime/builder-design-plan-host.js
var settingsPlanPath = "/_api/ver(3.0)/ai/agents/builder/chats/{chatId}/plans/{revisionId}";
function builderDesignPlanCapabilities(transport) {
  return {
    formalPlanning: {
      available: false,
      owner: "BuilderCSharp",
      reason: "TrustedBuilderChatTransportUnavailable"
    },
    planQuery: {
      sdk: true,
      transportBound: typeof transport?.get === "function",
      method: "GET",
      pathTemplate: settingsPlanPath,
      permission: "SettingsEndpoint"
    }
  };
}

// dist/runtime/object-routes-release.js
import { lstat as lstat2, readFile } from "node:fs/promises";
import { join } from "node:path";
var OBJECT_ROUTES_PATH = "object-routes.json";
async function verifyPublishedObjectRoutes(sdkRoot, component, environment, resourceVersion) {
  if (component === void 0)
    return;
  const { path, length, sha256: sha2562 } = exact(component, ["path", "length", "sha256"], [], "objectRoutes");
  requireValue(path === OBJECT_ROUTES_PATH, "ObjectRoutesPublicationMismatch", "path");
  const file = join(sdkRoot, path);
  requireValue((await lstat2(file)).isFile(), "ObjectRoutesPublicationMismatch", path);
  const bytes = await readFile(file);
  requireValue(bytes.length === length && resourceDigest(bytes) === sha2562, "ObjectRoutesPublicationMismatch", path);
  const index = JSON.parse(bytes.toString("utf8"));
  requireValue(index.formatVersion === "builder-object-routes-1.0" && index.environment === environment && index.resourceVersion === resourceVersion, "ObjectRoutesPublicationMismatch", path);
  return index;
}

// dist/runtime/cli-release.js
var verifiedReleases = /* @__PURE__ */ new WeakMap();
var verifiedPackageRoots = /* @__PURE__ */ new WeakMap();
var currentCatalogs = /* @__PURE__ */ new WeakMap();
var publishedObjectRoutes = /* @__PURE__ */ new WeakMap();
function cliObjectPlanPublication(release) {
  if (!release?.commands.includes("plan create"))
    return;
  const routes2 = publishedObjectRoutes.get(release), manifestHash = verifiedReleases.get(release);
  requireValue(routes2 && manifestHash, "ObjectPlanPublicationRequired", "objectRoutes");
  return { routes: routes2, manifestHash };
}
function cliReleaseRoot(release) {
  const root = verifiedPackageRoots.get(release);
  requireValue(root, "VerifiedPluginPublicationRequired", "release");
  return root;
}
function selectAppEnvironment(configuration2, environment) {
  requireValue(["uat", "production"].includes(environment), "AppPublicationConfigurationMismatch", "environment");
  const root = exact(configuration2, ["formatVersion", "environments"], [], "appEnvironment");
  requireValue(root.formatVersion === "T18-AppEnvironment-1.0", "AppPublicationConfigurationMismatch", "formatVersion");
  const environments = exact(root.environments, [], ["uat", "production"], "environments");
  for (const value of Object.values(environments)) {
    const parameters2 = exact(value, ["appId"], [], "parameters");
    requireValue(typeof parameters2.appId === "number" && Number.isInteger(parameters2.appId) && parameters2.appId > 0 && parameters2.appId <= 999, "AppPublicationConfigurationMismatch", "appId");
  }
  return environments[environment] === void 0 ? void 0 : deepFreeze(structuredClone(environments[environment]));
}
function captureAppPluginPublication(release) {
  const manifestHash = verifiedReleases.get(release);
  requireValue(manifestHash && release.appEnvironment, "AppPublicationRequired", "verifiedPluginRelease/appEnvironment");
  text(release.pluginVersion, "pluginVersion");
  return deepFreeze({
    kind: "AppPluginPublication",
    formatVersion: "1.0",
    environment: release.environment,
    endpoint: release.endpoint,
    host: release.host,
    pluginVersion: release.pluginVersion,
    sdkVersion: release.sdkVersion,
    protocolVersion: release.protocolVersion,
    manifestHash,
    configurationHash: release.appEnvironment.sourceHash,
    parameters: structuredClone(release.appEnvironment.parameters)
  });
}
async function loadCliRelease(packageRoot) {
  const metadata2 = JSON.parse(await readFile2(join2(packageRoot, "package.json"), "utf8"));
  if (metadata2.sharedBuilderRelease !== true)
    return void 0;
  const bytes = await readReleaseText(join2(packageRoot, "release.manifest.json"), async function(path) {
    requireValue((await lstat3(path)).isFile(), "InvalidReleaseFile", "release");
    return readFile2(path, "utf8");
  });
  const lock = JSON.parse(await readFile2(join2(packageRoot, "release.lock.json"), "utf8"));
  requireValue(lock.formatVersion === "plugin-release-1.0" && resourceDigest(bytes) === lock.manifestSha256, "ReleaseManifestMismatch", "release");
  const manifest = JSON.parse(bytes);
  requireValue(manifest.formatVersion === "plugin-release-1.0" && manifest.sdkVersion === SDK_VERSION && manifest.protocolVersion === PROTOCOL_VERSION && isNativeHost(manifest.host) && (manifest.product === void 0 ? "yeeflow" : manifest.product) === product.id && manifest.connector === product.connector, "ReleaseVersionMismatch", "release");
  requireValue(["production", "uat"].includes(manifest.environment) && manifest.endpoint === product.endpoints[manifest.environment], "ReleaseEnvironmentMismatch", "release");
  requireValue(Array.isArray(manifest.commands) && Array.isArray(manifest.contractHashes), "InvalidReleasePolicy", "release");
  requireValue(metadata2.version === manifest.sdkVersion && canonicalReleaseJson(manifest) === bytes, "ReleaseVersionMismatch", "release");
  if (manifest.appEnvironment !== void 0) {
    const declaration = exact(manifest.appEnvironment, ["sourcePath", "sourceHash", "parameters"], [], "appEnvironment");
    requireValue(declaration.sourcePath === "config/app-environment.json", "AppPublicationConfigurationMismatch", "sourcePath");
    const configuration2 = await readFile2(join2(packageRoot, declaration.sourcePath), "utf8");
    const parameters2 = selectAppEnvironment(JSON.parse(configuration2), manifest.environment);
    requireValue(resourceDigest(configuration2) === declaration.sourceHash && parameters2 && canonicalReleaseJson(parameters2) === canonicalReleaseJson(declaration.parameters), "AppPublicationConfigurationMismatch", "parameters/sourceHash");
  }
  const release = deepFreeze(manifest);
  const resources = release.components?.resources;
  requireValue(resources && !Object.hasOwn(resources, "catalogBundles") && Array.isArray(resources.bundles), "CurrentResourcePublicationRequired", "resources");
  const catalog = new LocalResourceCatalog(currentResourceSource(release, resolve2(packageRoot)));
  const authority = await openCurrentResourceAuthority(catalog);
  const inventory = authority.manifest.sourceInventory;
  const current = resources.current;
  requireValue(inventory.files === current.files && inventory.agents === current.agents && authority.manifest.source.selectedContentSha256 === current.selectedContentSha256, "CurrentResourcePublicationMismatch", "resources");
  const agentTypes = new Set(authority.manifest.agents.map(function(agent) {
    return agent.agentType;
  }));
  const currentLock = canonicalReleaseJson(authority.release);
  for (const bundle of resources.bundles) {
    requireValue(agentTypes.delete(bundle.agentType) && /^[A-Za-z][A-Za-z0-9_-]*$/.test(bundle.agentType) && canonicalReleaseJson(bundle.release) === currentLock && bundle.profile.relativePath === "host-profiles/".concat(release.host, "/current/").concat(bundle.agentType, ".md") && Number.isSafeInteger(bundle.profile.length) && bundle.profile.length > 0, "CurrentResourceProfileMismatch", "resources");
    sha256(bundle.profile.contentHash, bundle.profile.relativePath);
  }
  requireValue(agentTypes.size === 0, "CurrentResourceProfileMismatch", "resources");
  const routes2 = await verifyPublishedObjectRoutes(packageRoot, release.components.objectRoutes, release.environment, current.release.resourceVersion);
  if (routes2)
    publishedObjectRoutes.set(release, deepFreeze(routes2));
  currentCatalogs.set(release, catalog);
  verifiedReleases.set(release, resourceDigest(bytes));
  verifiedPackageRoots.set(release, resolve2(packageRoot));
  return release;
}
function currentResourceSource(release, root) {
  const current = release.components?.resources?.current;
  requireValue(current?.source === "resources", "CurrentResourcePublicationRequired", "resources");
  requireValue(/^(?:uat|production)-[a-f0-9]{64}$/.test(current.release?.resourceVersion), "ReleaseVersionMismatch", "resources");
  requireValue(current.release.resourceVersion.startsWith(release.environment + "-") && (release.environment !== "production" || release.components.resources.productionBinding === true), "ReleaseEnvironmentMismatch", "resources");
  return { releaseDirectory: join2(root, "resources", current.release.resourceVersion), lock: current.release };
}
function currentCliResourceSource(release) {
  return currentResourceSource(release, cliReleaseRoot(release));
}
function currentCliResourceCatalog(release) {
  const catalog = currentCatalogs.get(release);
  requireValue(catalog, "VerifiedPluginPublicationRequired", "release");
  return catalog;
}
async function currentCliResourceSnapshot(release, agentType, signal) {
  const catalog = currentCliResourceCatalog(release), profileRoot = cliReleaseRoot(release);
  const { releaseDirectory } = currentCliResourceSource(release);
  const bundle = release.components.resources.bundles.find(function(entry) {
    return entry.agentType === agentType;
  });
  requireValue(bundle, "CurrentResourceProfileMismatch", agentType);
  const { ref } = await createResourceSnapshot(catalog, agentType, { root: profileRoot, relativePath: bundle.profile.relativePath }, signal);
  requireValue(canonicalReleaseJson(ref.profile) === canonicalReleaseJson(bundle.profile), "CurrentResourceProfileMismatch", agentType);
  return { ref, releaseDirectory, profileRoot };
}
function isNewResourcePreparation(command) {
  if (["resources", "resources snapshot-create", "list write prepare", "list write claim", "service-portal host-prepare", "service-portal host-claim"].includes(command))
    return true;
  const [domain, action] = command.split(" ");
  if (domain === "builder")
    return action === "profile" || action === "validate-custom-code" || action === "control-styles";
  if (/^(?:store-)?prepare(?:-|$)/.test(action ?? "") || action === "bind-reads" || action === "baseline-prepare")
    return true;
  return [
    "run init",
    "list init",
    "list attach-defaults",
    "list initialize-children",
    "list fields",
    "list form",
    "workflow store-lifecycle-initialize",
    "workflow initialize-definition",
    "workflow validate-formula",
    "workflow compile-expression"
  ].includes(command);
}
function resourceSources(input2) {
  const found = [];
  for (const [name, value] of Object.entries(input2))
    if (name.endsWith("Source") && value && typeof value === "object") {
      const source3 = value;
      if (source3.releaseDirectory !== void 0 && source3.lock !== void 0)
        found.push({ releaseDirectory: source3.releaseDirectory, lock: source3.lock });
    }
  const snapshots = input2.snapshots ?? (input2.snapshot ? [input2.snapshot] : []);
  if (Array.isArray(snapshots))
    for (const value of snapshots) {
      const source3 = value;
      if (source3?.ref?.release)
        found.push({ ...source3.releaseDirectory ? { releaseDirectory: source3.releaseDirectory } : {}, lock: source3.ref.release });
    }
  return found;
}
async function verifyCliPreparationResources(release, command, input2, projectRoot, signal) {
  if (!isNewResourcePreparation(command))
    return;
  const sources = resourceSources(input2);
  let catalog;
  if (release) {
    catalog = currentCliResourceCatalog(release);
    const current = release.components.resources.current;
    for (const source3 of sources)
      requireValue(canonicalReleaseJson(source3.lock) === canonicalReleaseJson(current.release), "ResourcePublicationOutOfDate", "new preparation");
    await openCurrentResourceAuthority(catalog, signal);
  }
  const resourceRoot = join2(projectRoot, "resources");
  try {
    requireValue((await lstat3(resourceRoot)).isDirectory(), "InvalidResourceSourceRoot", "resources");
  } catch (error2) {
    if (error2.code === "ENOENT")
      return;
    throw error2;
  }
  if (catalog)
    await catalog.verifyCurrentSource(resourceRoot, signal);
  else
    for (const source3 of sources) {
      requireValue(source3.releaseDirectory, "ResourceReleaseDirectoryRequired", "resources");
      await new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: source3.lock }).verifyCurrentSource(resourceRoot, signal);
    }
}
function assertCliRelease(release, command, input2) {
  if (release.product !== void 0) {
    requireValue(release.product === product.id && release.connector === product.connector && release.endpoint === product.endpoints[release.environment], "ReleaseConnectionMismatch", "product");
  }
  requireValue(release.commands.includes(command), "ReleaseCapabilityUnavailable", "command");
  const connections = [input2.identity, ...Object.entries(input2).filter(function([key]) {
    return key.endsWith("Connection");
  }).map(function([, value]) {
    return value;
  })];
  const host = input2.host === void 0 ? void 0 : object(input2.host, "host");
  if (host) {
    requireValue(host.connector === release.connector && host.pluginIdentity === product.plugins[release.host], "ReleaseConnectionMismatch", "host");
    connections.push(host.connection);
  }
  requireValue(input2.environment === void 0 || input2.environment === release.environment, "ReleaseEnvironmentMismatch", "input");
  for (const value of connections)
    if (value !== void 0) {
      const connection3 = object(value, "connection");
      requireValue(connection3.environment === release.environment && connection3.endpoint === release.endpoint && connection3.host === release.host && typeof connection3.connectionIdentity === "string" && connection3.connectionIdentity.length > 0, "ReleaseConnectionMismatch", "connection");
    }
  for (const value of [host?.binding, input2.fixedRequest === void 0 ? void 0 : object(input2.fixedRequest, "fixedRequest").binding])
    if (value !== void 0) {
      const binding = object(value, "binding");
      requireValue(binding.environment === release.environment && binding.host === release.host && release.contractHashes.includes(String(binding.contractHash)), "ReleaseContractMismatch", "binding");
    }
  for (const key of ["snapshot", "snapshots"])
    if (input2[key] !== void 0) {
      const values = key === "snapshots" ? input2[key] : [input2[key]];
      requireValue(Array.isArray(values), "InvalidReleaseSnapshot", key);
      for (const value of values) {
        const ref = object(object(value, key).ref, "ref");
        const resource = object(ref.release, "release");
        const publication2 = release.components.resources;
        requireValue((release.environment === "uat" || publication2.productionBinding === true) && String(resource.resourceVersion).startsWith(release.environment + "-"), "ReleaseEnvironmentMismatch", key);
        requireValue(canonicalReleaseJson(publication2.current.release) === canonicalReleaseJson(resource) && publication2.bundles.some(function(bundle) {
          return bundle.agentType === ref.agentType && canonicalReleaseJson(bundle.profile) === canonicalReleaseJson(ref.profile);
        }), "ReleaseSnapshotMismatch", key);
      }
    }
}
function cliReleaseStatus(release, designPlanTransport, availableHostTools) {
  if (!release)
    return {
      status: "Unsupported",
      error: { code: "UnboundDevelopmentPackage" },
      builderPlanning: builderDesignPlanCapabilities(designPlanTransport)
    };
  const customServiceRoute = publishedObjectRoutes.get(release)?.routes.find(function(route2) {
    return route2.object === "Custom Service";
  });
  const permissionRoute = publishedObjectRoutes.get(release)?.routes.find(function(route2) {
    return route2.object === "Component permissions";
  })?.operations.update;
  const available = availableHostTools && new Set(availableHostTools.map(logicalTool));
  const catalog = new Set(public_mcp_catalog_generated_default.tools);
  const missingCatalogTools = available ? public_mcp_catalog_generated_default.tools.filter(function(name) {
    return !available.has(name);
  }) : [];
  const obsoleteTools = available ? Object.entries(public_mcp_catalog_generated_default.renamedTools).filter(function([previous]) {
    return available.has(previous);
  }).map(function([previous, current]) {
    return { previous, current, currentAvailable: available.has(current) };
  }) : [];
  const replacedTools = available ? Object.entries(public_mcp_catalog_generated_default.replacedTools).filter(function([previous]) {
    return available.has(previous);
  }).map(function([previous, current]) {
    return { previous, current, currentAvailable: available.has(current), requiresNewArguments: true };
  }) : [];
  const unrecognizedTools = available ? [...available].filter(function(name) {
    return !catalog.has(name) && !name.startsWith("mcp__") && !Object.hasOwn(public_mcp_catalog_generated_default.renamedTools, name) && !Object.hasOwn(public_mcp_catalog_generated_default.replacedTools, name);
  }).sort() : [];
  const missingHostActions = available ? (release.hostActions ?? []).filter(function(action) {
    return !available.has(action.toolName);
  }).map(function(action) {
    return { actionId: action.id, toolName: action.toolName };
  }) : [];
  const planning = cliObjectPlanPublication(release);
  const permissionTools = permissionRoute?.requiredHostTools;
  const designerTools = ["form_get_actions", "form_upsert_action"];
  const formDefinitionSave = release.hostActions?.find(function(action) {
    return action.id === "Form/Update";
  });
  const canCompose = release.commands.includes(formAuthoring.command);
  const formActionAuthoring = {
    compose: canCompose ? formAuthoring : null,
    designerProfile: "ListFormAgent",
    requiresBuilderFormContext: !canCompose,
    designerTools,
    submitConfirmation: formDefinitionSave?.path.prepare.includes("form prepare-update") && release.commands.includes("form prepare-update") ? {
      command: "form prepare-update",
      input: "formUpdateInput.submitConfirmation",
      fields: ["actionId", "question"],
      listType: 1,
      requiresBuilderFormContext: false,
      requiresUnboundOnSubmit: true
    } : null,
    registeredSdkCommands: [...designerTools, formAuthoring.command].filter(function(name) {
      return release.commands.includes(name);
    }),
    hostToolInventory: available ? "Reported" : "NotProvided",
    ...available ? { missingHostTools: designerTools.filter(function(name) {
      return !available.has(name);
    }) } : {},
    definitionSave: formDefinitionSave ? {
      actionId: formDefinitionSave.id,
      toolName: formDefinitionSave.toolName,
      prepareCommands: formDefinitionSave.path.prepare
    } : null,
    recordSubmissionVerified: false
  };
  const directMcpOperations = Object.fromEntries([
    ["publicFormShareLink", "public_form_manage", ["Get", "CreateLink"]],
    ["applicationGroupMemberImport", "data_import", ["Template", "Preview", "Submit"]],
    ["applicationGroupMembers", "appbuilder_group_members_manage", ["Query", "Add", "Remove", "Update"]],
    ["servicePortalUsers", "service_portal_users_manage", ["Create", "Update", "Invite", "SendInvitation", "DeleteBatch"]],
    ["scheduledWorkflowManagement", "appbuilder_workflow_manage", ["GetStatus", "Enable", "Disable"]],
    ["approvalWorkflowManagement", "appbuilder_workflow_manage", ["ExportTemplate", "GetStatus", "Enable", "Disable"]],
    ["workflowApplications", "workflow_applications_list", ["List"]],
    ["workflowDelegationQuery", "workflow_delegations_query", ["List", "Get"]],
    ["workflowDelegationManagement", "workflow_delegations_manage", ["Create", "Update", "Delete", "Enable", "Disable"]],
    ["workflowTaskQuery", "workflow_tasks_query", ["List", "Get", "Claimable", "Active"]],
    ["workflowTaskManagement", "workflow_tasks_manage", ["Claim", "CancelClaim", "Recall", "Transfer", "AdminTransfer", "Endorse", "Remind"]],
    ["workflowMyRequests", "workflow_my_requests_list", ["List"]],
    ["workflowMyRequestManagement", "workflow_my_requests_manage", ["Withdraw", "Cancel"]],
    ["workflowDraftQuery", "workflow_drafts_query", ["List", "Get", "Fields"]],
    ["workflowDraftManagement", "workflow_drafts_manage", ["Create", "Update", "Delete", "Submit"]]
  ].map(function([operation4, toolName, actions3]) {
    return [operation4, {
      toolName,
      actions: actions3,
      ...operation4 === "applicationGroupMemberImport" ? { targetType: "ApplicationGroupMembers" } : {},
      ...available ? { toolAvailable: available.has(toolName) } : {}
    }];
  }));
  const customServiceOperations = {};
  for (const [operation4, { requiredHostTools, hostDependency }] of Object.entries(customServiceRoute?.operations ?? {})) {
    if (requiredHostTools)
      customServiceOperations[operation4] = {
        requiredHostTools,
        ...available ? { missingHostTools: requiredHostTools.filter(function(name) {
          return !available.has(name);
        }) } : {}
      };
    else if (hostDependency)
      customServiceOperations[operation4] = { hostDependency };
  }
  return {
    status: "Ready",
    release,
    ...available ? { mcpToolInventory: {
      expectedToolCount: catalog.size,
      status: obsoleteTools.length || replacedTools.length || missingCatalogTools.length || unrecognizedTools.length || missingHostActions.length ? "Mismatch" : "NamesMatch",
      missingCatalogTools,
      obsoleteTools,
      replacedTools,
      unrecognizedTools,
      missingHostActions,
      evidence: "ReportedToolNamesOnly"
    } } : {},
    ...release.formatVersion === "plugin-release-1.0" ? { formActionAuthoring, directMcpOperations } : {},
    ...Object.keys(customServiceOperations).length ? { customService: { operations: customServiceOperations } } : {},
    ...permissionTools && planning ? { componentPermissions: {
      authorizationSource: "ApprovedObjectPlan",
      requiredHostTools: permissionTools,
      ...available ? { missingHostTools: permissionTools.filter(function(name) {
        return !available.has(name);
      }) } : {}
    } } : permissionRoute ? { componentPermissions: { hostDependency: permissionRoute.hostDependency ?? "Approved object-plan publication" } } : {},
    ...planning ? { objectPlanning: {
      approval: ["reviewed", "direct"],
      commands: ["plan execute", "plan create", "plan show", "plan approve", "plan start", "plan next", "plan prepare", "plan prepare-list-next"].filter(function(command) {
        return release.commands.includes(command);
      })
    } } : {},
    ...verifiedReleases.has(release) ? { builderPlanning: builderDesignPlanCapabilities(designPlanTransport) } : {}
  };
}

// dist/runtime/atomic-native-policy.js
function isAtomicNativeConnection(connection3) {
  return matchesMcpEndpoint(connection3);
}
var productionAtomicContractHashes = Object.freeze([.../* @__PURE__ */ new Set([
  applicationSaveToolHash,
  productionListObjectWriteHash,
  ...Object.values(productionViewToolHashes),
  ...Object.values(native_basic_list_generated_default.tools).map(function(t) {
    return t.declarationHash;
  }),
  ...Object.values(native_fields_generated_default.tools).map(function(t) {
    return t.declarationHash;
  }),
  ...Object.values(native_form_generated_default.tools).map(function(t) {
    return t.declarationHash;
  }),
  ...Object.values(native_view_generated_default.tools).map(function(t) {
    return t.declarationHash;
  })
])].sort());
function isProductionAtomicSnapshotBound(binding, release, publication2) {
  requireValue(binding.environment === "production" && isNativeHost(binding.host), "ContractMismatch", "binding");
  return publication2?.environment === "production" && publication2.host === binding.host && publication2.components.resources.productionBinding === true && canonicalReleaseJson(release) === canonicalReleaseJson(currentCliResourceSource(publication2).lock);
}

// dist/runtime/app-execution.js
import { createHash as createHash4 } from "node:crypto";
var APP_EXECUTION_BINDING = native_app_generated_default.adapterBinding;
function validateMenuUpdate(before, after, settings) {
  const reorder = settings.reorderMenus === true;
  const removed = /* @__PURE__ */ new Set([...settings.removeMenuItemIds ?? [], ...settings.removeEmptyMenuGroupIds ?? []]);
  function entries(nodes, parent = "") {
    return nodes.flatMap(function(raw2) {
      const node = object(raw2, "menu");
      const id2 = text(node.ListID ?? node.ID, "menu/identity");
      const fixed = { ...node };
      delete fixed.Icon;
      if (node.Type !== "link")
        delete fixed.IsHidden;
      if (node.Type === "classes") {
        delete fixed.Title;
        delete fixed.list;
      } else
        delete fixed.DisplayName;
      return [
        { id: id2, type: node.Type, fixed: canonicalJson([reorder ? "" : parent, fixed]) },
        ...entries(Array.isArray(node.list) ? node.list : [], id2)
      ];
    });
  }
  const remaining = entries(after);
  for (const old of entries(before)) {
    if (removed.has(old.id)) {
      requireValue(!remaining.some(function(item) {
        return item.id === old.id;
      }), "AppMenuRemovalConflict", old.id);
      continue;
    }
    const index = remaining.findIndex(function(item) {
      return item.fixed === old.fixed;
    });
    requireValue(index >= 0, "AppMenuProtectedFields", old.id);
    remaining.splice(index, 1);
  }
  requireValue(remaining.every(function(item) {
    return item.type === "classes" || item.type === "process" || typeof item.type === "number";
  }), "AppMenuUnsupportedAddition", "sort");
  requireValue(canonicalJson(before) !== canonicalJson(after), "AppMenuUnchanged", "sort");
}
function validateAppAppearanceGuidSource(input2) {
  const allocation = input2.appearanceAssembly?.guidAllocation;
  if (allocation)
    requireValue(allocation.toolName === "utils_generate_guid", "AppAppearanceGuidSource", "guidAllocation/toolName");
}
function appToolHash(toolName, environment = "uat") {
  requireValue(["production", "uat"].includes(environment), "InvalidEnvironment", "environment");
  requireValue(!Object.hasOwn(public_mcp_catalog_generated_default.renamedTools, toolName), "AppToolOutsideScope", "toolName");
  if (toolName === "appbuilder_application_save")
    return applicationSaveToolHash;
  if (toolName === "appbuilder_resource_list")
    return sha256(appResourceListToolHash);
  const tool2 = native_app_generated_default.tools.find(function(t) {
    return t.name === pinnedTool(toolName);
  });
  requireValue(tool2, "AppToolOutsideScope", "toolName");
  return sha256(createHash4("sha256").update(tool2.description).digest("hex"));
}
function appExecutionArguments(input2) {
  const fixed = checkedAppExecutionInput(input2);
  const pub = exact(input2.publication, ["kind", "formatVersion", "environment", "endpoint", "host", "pluginVersion", "sdkVersion", "protocolVersion", "manifestHash", "configurationHash", "parameters"], [], "publication");
  exact(pub.parameters, ["appId"], [], "parameters");
  sha256(pub.manifestHash);
  sha256(pub.configurationHash);
  text(pub.pluginVersion, "pluginVersion");
  requireValue(pub.kind === "AppPluginPublication" && pub.formatVersion === "1.0" && isAtomicNativeConnection(input2.publication) && isNativeHost(pub.host) && pub.sdkVersion === "0.1.0" && pub.protocolVersion === "1.0" && input2.publication.parameters.appId === input2.target.appId, "AppPublicationBindingMismatch", "publication");
  let prepared2;
  if (input2.preparation.kind === "Create") {
    exact(input2.preparation, ["kind", "input"], [], "preparation");
    requireValue(input2.operation === "Create" && input2.objectKind === "AppRoot", "AppOperationMismatch", "preparation");
    prepared2 = prepareAppCreate({ ...input2.preparation.input, resources: input2.resources });
    requireValue(input2.preparation.input.info.Title === input2.target.title, "AppTargetMismatch", "title");
  } else if (input2.preparation.kind === "Settings") {
    exact(input2.preparation, ["kind", "input"], [], "preparation");
    requireValue(input2.operation === "Update" && input2.objectKind === "AppRoot", "AppOperationMismatch", "preparation");
    validateAppAppearanceGuidSource(input2.preparation.input);
    const settings = input2.preparation.input;
    prepared2 = prepareAppSettings({ ...settings, resources: input2.resources });
    if (settings.category === "Menus") {
      const patch = exact(settings.patch, [], ["sort"], "patch");
      const before = object(settings.baseline.definition.LayoutView ?? {}, "LayoutView").sort ?? [];
      const after = object(object(prepared2.definition, "application").LayoutView, "LayoutView").sort;
      requireValue((!!settings.removeMenuItemIds?.length || !!settings.removeEmptyMenuGroupIds?.length || Array.isArray(patch.sort) && patch.sort.length > 0) && Array.isArray(before) && Array.isArray(after), "AppMenuPatchInvalid", "sort");
      validateMenuUpdate(before, after, settings);
    }
  } else {
    exact(input2.preparation, ["kind", "input", "baseline"], [], "preparation");
    requireValue(input2.preparation.kind === "Resources" && input2.objectKind === "AppResource" && input2.operation === "Update", "AppOperationMismatch", "preparation");
    prepared2 = prepareAppResources({ ...input2.preparation.input, resources: input2.resources });
  }
  assertJson(prepared2);
  assertJson(input2.definition);
  requireValue(canonicalJson(prepared2) === canonicalJson(input2.definition), "AppCandidateMismatch", "definition");
  return fixed.preparation.kind === "Resources" ? encodeAppResources(fixed.definition, fixed.preparation.baseline, "ChangedOnly") : encodeApp(fixed.definition, fixed.preparation.kind === "Settings" ? fixed.preparation.input.baseline : void 0);
}
function validateAppResult(input2, requestHash, result) {
  requireValue(result.partialReceipts.length === 0 && (!result.receipt || result.receipt.kind === "AppAcknowledgement"), "ReceiptKindMismatch", "app.receipt");
  if (result.status !== "Succeeded")
    return;
  const r = result.receipt;
  requireValue(r?.kind === "AppAcknowledgement" && result.actualStatus === 0 && r.workspaceId === input2.target.workspaceId && r.appId === input2.target.appId && r.category === input2.target.category && r.requestHash === requestHash && JSON.stringify(r.submittedIds) === JSON.stringify(submittedAppIds(input2)) && (input2.operation === "Create" ? r.data === r.applicationId : r.applicationId === input2.target.applicationId && (input2.objectKind === "AppRoot" ? r.data === r.applicationId : r.data === true)), "ReceiptTargetMismatch", "app.receipt");
}
export { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash, WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveToolHash, APP_EXECUTION_BINDING, appToolHash, native_fields_generated_default, native_view_generated_default, listWorkflowExecutionArguments, workflowExecutionBinding, workflowExecutionArguments, appExecutionArguments, isNativeWorkflowExecutionInput, validateNativeWorkflowResult, validateWorkflowSaveResponse, validateAppResult, validateWorkflowResult, validateListWorkflowResult, isWorkflowStoreBinding, validateWorkflowSimulationObservation, validateListWorkflowSaveResponse, restoreCatalogSnapshot, restoreResourceSnapshot, isProductionAtomicSnapshotBound, assertWorkflowExecutionAuthority, isLocalWorkflowBinding, isAtomicNativeConnection, nativeViewReadTools, currentCliResourceSource, captureAppPluginPublication, workflowPrincipalFromCurrentUser, workflowPrincipalFromReads, validateStandaloneWorkflowListMappings, native_bundle_generated_default, bindListWorkflowTriggerFields, prepareNativeListWorkflowCreate, projectNativeListWorkflowBaseline, prepareNativeListWorkflowTitleUpdate, listWorkflowNativeFactsHash, validateListWorkflowCreateReads, currentCliResourceCatalog, currentCliResourceSnapshot, validateAppAppearanceGuidSource, cliReleaseRoot, createResourceSnapshot, createCatalogSnapshot, decodeListWorkflowDefinition, assertCliRelease, cliObjectPlanPublication, verifyCliPreparationResources, workflowSaveContractHash, issueWorkflowExecutionAuthority, workflowNativeSaveResponse, workflowSimulationResponse, listWorkflowExecutionFactsHash, rebuildListWorkflowExecution, listWorkflowSaveResponse, withWorkflowDraftEditAuthority, copilotDeploymentSaveToolHash, cliReleaseStatus, isNewResourcePreparation, composeForm, loadCliRelease };
