import "./main-part37.js";
import { exact, sha256, int64, requireValue, text, assertAkAgentSecretFree, deepFreeze, assertJson, canonicalJson, object, updateListMetadata, normalizeDataListFieldDefault, isNativeGuid, requireFixedResource, datePickerMode, configureDataListFields, validateSpecifiedDatePickerDefault, ProtocolError, hasCalculatedFieldFormula, ListFieldFormulaError, validateDataListFieldRules, ordinalIgnoreCaseKey, validateCalculatedFieldFormulas, compileJsonSchema, evaluateListNotificationMetadata, validateNotificationDelivery, validateNotificationRules, prepareCompletePublicFormUpdate, NativeChildRuntimeError, NativeChildAgentStartMode, trimBuilderWhitespace, isBuilderWhitespace, nativeTaskStep, NativeTaskStatus, NativeSuspendReason, NativeChildAgentSequence, nativeDataListMetadataJsonTypes, __template, nativeControlFormulaArtifactJsonType, nativeContextScopeChainJsonType, emptyNativeContextScope, NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, NativeAgentArtifactSource, NativeJsonElement, resolveNativeWorkflowDelegatedIntent, tryCreateNativeWorkflowFormContextFrame, writeNativeWorkflowFormContextFrame, readNativeWorkflowFormContextFrame, NativeJsonParseError, readNativeContextFrame, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, NativeJsonDomArray, nativeControlExpressionArtifactJsonType, nativeListObject, nativeListAgentFrameFromDefinition, frame, readNativeFormDefinition, NativeJsonDomNode, validateNativeFormControlTypeName, canonicalFormControlType, nativeFormSchemaTypesContain, buildNativeControlToolContract, buildNativeTogglePanelControlToolContract, applyNativeFormControlRunContextDefaults, publishNativeFormControlNode, nativeFormTraverse, nativeFormDomView, nativeFormDomNode, NativeFormTreeVisitAction, nativeControlSortingProducerContextJsonType, isNativeFormAnalyticsControlType, prepareNativeFormControlReplacement, nativeWorkflowControlSchemaContextJsonType, nativeControlStyleParentFrameKind, nativeControlStyleParentContextJsonType, projectNativeFormControlDetails, nativeChildAgentRequest, parseNativeFormControlBuildContract, buildNativeFormCodeInitialDefinition, buildNativeFormFormulaInitialDefinition, parseNativeFormControlRequest, resolveNativeFormControlAgentType, isNativeFormAgentProperty, setNativeFormControlOneRow, applyNativeFormControlOverrides, applyNativeFormControlPresentationDefaults, readNativeFormRequiredString, NativeFormJsonPointer, NativeDirectFormulaBuildError, nativeDataListInfoDefinitionJsonType, nativeDataListFieldDefinitionJsonType, nativeListFlowMappingInfoJsonType, nativeDataListPublicFormInfoJsonType, nativeDataListLayoutDefinitionJsonType, nativeListReminderMetadataJsonType, nativeListTriggerBindingJsonType, findNativeFormControlLocation, findNativeFormRequiredControl, readNativeFormParentId, resolveNativeJsonSerializerPolicy, NativeFormPropertySchemaCore, validateNativeWorkflowFormPropertyIssues, prepareNativeLegacyFormControlForEdit, nativeLookupControlAttrs, resolveNativeLookupControlSourceFields, validateNativeLookupListBindings, NativeLookupControlFieldError, applyNativeControlToolOverrides, resolveNativeFormRoot, evaluateEmbeddedSchema, formPointerSet } from "./main-part0.js";
import { checkScopedBusinessAction, currentCopilotDeploymentTool, observeScopedBusinessComponentResponse } from "./main-part37.js";
import { contentHash, decodeNumericReceipt, validateResult } from "./main-part2.js";
import { privateDirectory, readPrivate, errorCode, LocalWriter, atomicReplace } from "./main-part7.js";
import { parseMcpBody, readBusinessCopilotDeployments, decodeUatLayoutMetadataRead, validateFormWire, decodeNotification, encodeNotification, decodePublicForm, decodeUatMetadataReadV2, encodePublicForm } from "./main-part1.js";
import { asJson3, same26, native_notification_generated_default, native_public_form_generated_default, interruptedSubmission, checkIdentity } from "./main-part6.js";
import { requireListOperation, listCurrentResources, readListFieldFormulaResources, formValidationFields } from "./main-part8.js";
import { restoreResourceSnapshot } from "./main-part4.js";
import { notificationDelivery } from "./main-part13-notification-delivery.js";
import { completeFormResources } from "./main-part10-form-resources.js";
import { nativeChildConfigurationError, nativeChildNotNull, nativeChildArgument, nativeChildRequired, nativeExecutionStateError } from "./main-part17-native-child-errors.js";
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames, createNativeContextFrame, replaceOrAppendNativeContextFrame, appendNativeContextFrame } from "./main-part18-native-context-scope.js";
import { NativeToolExecutionResult } from "./main-part23-native-tool-execution-result.js";


// dist/runtime/native-business-component-store.js
import { join as join15 } from "node:path";
function decodeOutcome(value, call) {
  const result = exact(value, ["status", "requestHash"], [
    "responseHash",
    "resourceId",
    "definitionHash",
    "identityConfirmed",
    "deploymentId",
    "deploymentStatus",
    "pendingDeploymentId",
    "originalResponseHash"
  ], "outcome");
  checkScopedBusinessAction(call, call.run, sha256(result.requestHash));
  const { action } = call;
  const save = action.operation === "Create" || action.operation === "Update";
  switch (result.status) {
    case "Unknown":
      exact(result, ["status", "requestHash"], ["originalResponseHash", "pendingDeploymentId"], "outcome");
      if (result.pendingDeploymentId !== void 0) {
        const id2 = int64(result.pendingDeploymentId);
        requireValue(action.operation === "Deploy" && (!action.arguments.deploymentId || action.arguments.deploymentId === id2), "BusinessComponentOutcomeMismatch", "outcome");
      }
      break;
    case "PermissionDenied":
      exact(result, ["status", "requestHash", "responseHash"], ["originalResponseHash"], "outcome");
      break;
    case "Acknowledged":
      exact(result, ["status", "requestHash", "responseHash", "identityConfirmed"], ["originalResponseHash"], "outcome");
      requireValue(save && typeof result.identityConfirmed === "boolean", "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "ReadVerified": {
      exact(result, ["status", "requestHash", "responseHash", "resourceId", "definitionHash"], ["originalResponseHash"], "outcome");
      requireValue(save && result.resourceId === action.resourceId && result.definitionHash === contentHash(action.arguments.detail), "BusinessComponentOutcomeMismatch", "outcome");
      break;
    }
    case "Published":
    case "Applied":
    case "Failed":
      exact(result, ["status", "requestHash", "responseHash"], ["originalResponseHash"], "outcome");
      requireValue(action.operation === "Publish" && result.status !== "Applied" || action.operation === "ConfigureDeploymentAccess" && result.status !== "Published", "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "Deployed":
      exact(result, ["status", "requestHash", "responseHash", "deploymentId", "deploymentStatus"], ["originalResponseHash"], "outcome");
      int64(result.deploymentId);
      requireValue(action.operation === "Deploy" && result.deploymentStatus === action.arguments.status && (action.arguments.deploymentId === void 0 || action.arguments.deploymentId === result.deploymentId), "BusinessComponentOutcomeMismatch", "outcome");
      break;
    case "AccessReadVerified":
      exact(result, ["status", "requestHash", "responseHash", "deploymentId"], ["originalResponseHash"], "outcome");
      requireValue(action.operation === "ConfigureDeploymentAccess" && result.deploymentId === action.arguments.componentId, "BusinessComponentOutcomeMismatch", "outcome");
      break;
    default:
      requireValue(false, "BusinessComponentOutcomeMismatch", "outcome");
  }
  if (result.status !== "Unknown")
    sha256(result.responseHash);
  if (result.originalResponseHash !== void 0)
    sha256(result.originalResponseHash);
  return result;
}
var NativeBusinessComponentStore = class {
  directory;
  constructor(directory) {
    this.directory = directory;
  }
  actionDirectory(call) {
    return join15(this.directory, contentHash([call.run.runId, call.actionKey]));
  }
  async restoreClaimed(run, actionKey, requestHash) {
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let stored;
    try {
      stored = JSON.parse(await readPrivate(join15(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
    assertAkAgentSecretFree(stored);
    const call = exact(stored, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "request");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    return await this.lookup(call) ? deepFreeze(call) : null;
  }
  async lookup(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    try {
      const stored = JSON.parse(await readPrivate(join15(directory, "outcome.json")));
      return decodeOutcome(stored, call);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  /** Persist a prepared, fully bound action before the host dispatches its MCP call. */
  async prepare(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    checkScopedBusinessAction(call, call.run, call.requestHash);
    assertAkAgentSecretFree(call);
    assertJson(call);
    return new LocalWriter(directory).withWriter(async function() {
      let existing;
      try {
        existing = JSON.parse(await readPrivate(join15(directory, "prepared.json")));
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      requireValue(existing === void 0, "BusinessComponentAlreadyPrepared", "action");
      await atomicReplace(join15(directory, "prepared.json"), canonicalJson(call));
      return deepFreeze(structuredClone(call));
    });
  }
  /** Claim exactly once and return the MCP request. Unknown claims are never made available for replay. */
  async claim(run, actionKey, requestHash, validatePrepared) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join15(directory, "prepared.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "BusinessComponentPreparationMissing", "action");
      throw error2;
    }
    assertAkAgentSecretFree(raw2);
    const call = exact(raw2, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "prepared");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    const unknown2 = decodeOutcome({ status: "Unknown", requestHash: call.requestHash }, call);
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "BusinessComponentAlreadyClaimed", "action");
      requireValue(call.action.operation !== "Deploy" || call.toolName === currentCopilotDeploymentTool, "BusinessComponentToolRevisionChanged", "toolName");
      await validatePrepared?.(call);
      assertJson(call);
      await atomicReplace(join15(directory, "request.json"), canonicalJson(call));
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(unknown2));
      return deepFreeze(structuredClone(call));
    });
  }
  /** Accepts only the original response for an existing claim, with no implicit retry or verification read. */
  async acceptResponse(run, actionKey, requestHash, response3) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join15(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "BusinessComponentClaimMissing", "action");
      throw error2;
    }
    assertAkAgentSecretFree(raw2);
    const call = exact(raw2, ["run", "actionKey", "attempt", "scope", "action", "toolName", "requestHash"], [], "request");
    checkScopedBusinessAction(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "BusinessComponentClaimMismatch", "actionKey");
    const originalResponse = structuredClone(response3);
    assertJson(originalResponse);
    const originalResponseHash = contentHash(originalResponse);
    const observed = decodeOutcome(observeScopedBusinessComponentResponse(call, run, requestHash, response3), call);
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown") {
        requireValue(current.requestHash === observed.requestHash && ("originalResponseHash" in current ? current.originalResponseHash : void 0) === originalResponseHash, "BusinessComponentOriginalResponseMismatch", "response");
        return current;
      }
      if ("originalResponseHash" in current) {
        requireValue(current.originalResponseHash === originalResponseHash, "BusinessComponentOriginalResponseMismatch", "response");
        return current;
      }
      const accepted = observed.status === "Unknown" ? { status: "Unknown", requestHash: observed.requestHash, originalResponseHash } : { ...observed, originalResponseHash };
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async dispatch(call, invoke) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    const unknown2 = decodeOutcome({ status: "Unknown", requestHash: call.requestHash }, call);
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "BusinessComponentAlreadyClaimed", "action");
      assertAkAgentSecretFree(call);
      assertJson(call);
      await atomicReplace(join15(directory, "request.json"), canonicalJson(call));
      assertJson(unknown2);
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(unknown2));
      try {
        const observed = decodeOutcome(await invoke(), call);
        if (observed.status !== "Unknown" || "pendingDeploymentId" in observed) {
          assertJson(observed);
          await atomicReplace(join15(directory, "outcome.json"), canonicalJson(observed));
        }
        return observed;
      } catch {
        return await _this.lookup(call) ?? unknown2;
      }
    });
  }
  async recoverClaimWriter(call, expectedToken) {
    requireValue(await this.lookup(call), "BusinessComponentClaimMissing", "action");
    await new LocalWriter(await privateDirectory(this.actionDirectory(call))).recover(expectedToken);
  }
  /** Rebuild the verified receipt in memory. Never persist permission principals or return them to the CLI. */
  deploymentReceipt(call, evidence, outcome) {
    const { action } = call;
    requireValue(action.operation === "Deploy", "BusinessComponentReadbackUnsupported", "action");
    const reads = exact(evidence, ["deploymentsResponse", "permissionsResponse"], ["originalResponse"], "deploymentReadback");
    const expected = action.arguments;
    let id2;
    if ("originalResponseHash" in outcome) {
      requireValue(reads.originalResponse && outcome.originalResponseHash === contentHash(reads.originalResponse), "BusinessComponentOriginalResponseMismatch", "originalResponse");
      const original = object(parseMcpBody(reads.originalResponse), "originalResponse");
      id2 = int64(original.DeploymentId);
      requireValue(original.Status === "Unknown" && (!expected.deploymentId || expected.deploymentId === id2), "CopilotDeploymentReceiptMismatch", "DeploymentId");
    } else {
      requireValue("pendingDeploymentId" in outcome, "BusinessComponentOriginalResponseMismatch", "originalResponse");
      id2 = int64(outcome.pendingDeploymentId);
    }
    const list = reads.deploymentsResponse;
    const scope2 = { applicationId: expected.targetApplicationId, listSetId: expected.targetApplicationId, appId: action.targetAppId };
    const deployments = readBusinessCopilotDeployments(scope2, list, expected.sourceCopilotId);
    const index = deployments.items.findIndex(function(item) {
      return item.id === id2 && item.status === expected.status;
    });
    requireValue(index >= 0, "CopilotDeploymentReceiptMismatch", "deployments");
    const items2 = object(parseMcpBody(list), "deployments").Items;
    return { structuredContent: {
      Status: "Deployed",
      DeploymentId: id2,
      Deployment: items2[index],
      Permissions: parseMcpBody(reads.permissionsResponse)
    } };
  }
  async reconcileDeployment(call, evidence) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown")
        return current;
      const receipt = _this.deploymentReceipt(call, evidence, current);
      const verified = observeScopedBusinessComponentResponse(call, call.run, call.requestHash, receipt);
      requireValue(verified.status === "Deployed", "CopilotDeploymentReceiptMismatch", "deploymentReadback");
      const accepted = "originalResponseHash" in current ? { ...verified, originalResponseHash: current.originalResponseHash } : verified;
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async recordReadback(call, next) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory(call));
    const outcome = decodeOutcome(next, call);
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "BusinessComponentClaimMissing", "action");
      if (current.status !== "Unknown" && !(current.status === "Applied" && outcome.status === "AccessReadVerified"))
        return current;
      const accepted = "originalResponseHash" in current ? { ...outcome, originalResponseHash: current.originalResponseHash } : outcome;
      assertJson(accepted);
      await atomicReplace(join15(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
};

// dist/runtime/native-agent-run-store.js
import { join as join16 } from "node:path";
function check(call, run, requestHash) {
  const { requestHash: storedHash, ...request } = call;
  requireValue(call.run.runId === run.runId && call.run.planRef === run.planRef && call.run.planHash === run.planHash && call.run.host === run.host && call.run.environment === run.environment && call.run.endpoint === run.endpoint && call.run.connectionIdentity === run.connectionIdentity && storedHash === sha256(requestHash) && storedHash === contentHash(request), "AgentRunClaimMismatch", "request");
  int64(call.agentID, "agentID");
  int64(call.scope.applicationId, "scope.applicationId");
  int64(call.scope.listSetId, "scope.listSetId");
  requireValue(call.scope.applicationId === call.scope.listSetId && Number.isSafeInteger(call.scope.appId) && (call.scope.appId === 30 || call.scope.appId === 41), "AgentRunScopeMismatch", "scope");
  requireValue(call.actionKey.length > 0 && Number.isSafeInteger(call.attempt) && call.attempt > 0, "AgentRunAttemptInvalid", "actionKey/attempt");
  sha256(call.membershipHash);
  sha256(call.inputContractHash);
  assertJson(call.request);
  assertAkAgentSecretFree(call.request);
}
function decodeOutcome2(value, call) {
  const record3 = exact(value, ["status", "requestHash"], ["responseHash", "productStatus"], "outcome");
  requireValue(record3.requestHash === call.requestHash, "AgentRunOutcomeMismatch", "outcome.requestHash");
  if (record3.status === "Unknown") {
    exact(record3, ["status", "requestHash"], [], "outcome");
    return record3;
  }
  requireValue(record3.status === "Accepted", "AgentRunOutcomeMismatch", "outcome.status");
  exact(record3, ["status", "requestHash", "responseHash"], ["productStatus"], "outcome");
  sha256(record3.responseHash);
  requireValue(record3.productStatus === void 0 || Number.isSafeInteger(record3.productStatus), "AgentRunOutcomeMismatch", "outcome.productStatus");
  return record3;
}
var NativeAgentRunStore = class {
  directory;
  constructor(directory) {
    this.directory = directory;
  }
  actionDirectory(call) {
    return join16(this.directory, contentHash([call.run.runId, call.actionKey]));
  }
  async prepare(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    check(call, call.run, call.requestHash);
    assertJson(call);
    return new LocalWriter(directory).withWriter(async function() {
      let existing;
      try {
        existing = JSON.parse(await readPrivate(join16(directory, "prepared.json")));
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      requireValue(existing === void 0, "AgentRunAlreadyPrepared", "action");
      await atomicReplace(join16(directory, "prepared.json"), canonicalJson(call));
      return deepFreeze(structuredClone(call));
    });
  }
  async claim(run, actionKey, requestHash) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "prepared.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "AgentRunPreparationMissing", "action");
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "prepared");
    check(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "AgentRunClaimMismatch", "actionKey");
    const unknown2 = { status: "Unknown", requestHash: call.requestHash };
    return new LocalWriter(directory).withWriter(async function() {
      requireValue(!await _this.lookup(call), "AgentRunAlreadyClaimed", "action");
      await atomicReplace(join16(directory, "request.json"), canonicalJson(call));
      await atomicReplace(join16(directory, "outcome.json"), canonicalJson(unknown2));
      return deepFreeze(structuredClone(call));
    });
  }
  async acceptResponse(run, actionKey, requestHash, response3) {
    var _this = this;
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        requireValue(false, "AgentRunClaimMissing", "action");
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "request");
    check(call, run, requestHash);
    requireValue(call.actionKey === actionKey, "AgentRunClaimMismatch", "actionKey");
    const original = structuredClone(response3);
    assertJson(original);
    const responseHash = contentHash(original);
    let productStatus;
    const body = original.structuredContent;
    if (body && typeof body === "object" && !Array.isArray(body) && Number.isSafeInteger(body.Status))
      productStatus = body.Status;
    const accepted = {
      status: "Accepted",
      requestHash: call.requestHash,
      responseHash,
      ...productStatus === void 0 ? {} : { productStatus }
    };
    return new LocalWriter(directory).withWriter(async function() {
      const current = await _this.lookup(call);
      requireValue(current, "AgentRunClaimMissing", "action");
      if (current.status === "Accepted") {
        requireValue(current.responseHash === responseHash, "AgentRunOriginalResponseMismatch", "response");
        return current;
      }
      await atomicReplace(join16(directory, "outcome.json"), canonicalJson(accepted));
      return accepted;
    });
  }
  async lookup(call) {
    const directory = await privateDirectory(this.actionDirectory(call));
    try {
      return decodeOutcome2(JSON.parse(await readPrivate(join16(directory, "outcome.json"))), call);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async restoreClaimed(run, actionKey, requestHash) {
    const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, "actionKey") }));
    let raw2;
    try {
      raw2 = JSON.parse(await readPrivate(join16(directory, "request.json")));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
    const call = exact(raw2, ["run", "scope", "actionKey", "attempt", "agentID", "request", "membershipHash", "inputContractHash", "requestHash"], [], "request");
    check(call, run, requestHash);
    return await this.lookup(call) ? deepFreeze(call) : null;
  }
};

// dist/adapters/list-maintenance/index.js
function decodeSuccessfulListRead(response3, path) {
  const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], path);
  requireValue(body.Status === 0, "ListReadUnavailable", path);
  return body.Data;
}
function decodeMaintenanceOwner(response3, target2) {
  const listType = target2.listType;
  requireValue(listType === 1 || listType === 16, "UnsupportedListType", "target");
  return decodeUatLayoutMetadataRead(decodeSuccessfulListRead(response3, "metadata"), { ...target2, listType });
}
function decodeListMaintenanceRoot(response3, owner) {
  const root = object(decodeSuccessfulListRead(response3, "list"), "list.Data");
  assertJson(root);
  requireValue(root.ListID === owner.owner.listId && root.AppID === owner.metadataAppId && root.Type === owner.owner.listType && typeof root.Title === "string" && Number.isInteger(root.Status), "ListMaintenanceOwnerMismatch", "list.Data");
  const metadata2 = object(owner.wire, "metadata.Data");
  for (const key of ["Title", "LayoutView", "IsVerRecord", "HasComment"]) {
    if (Object.hasOwn(metadata2, key))
      requireValue(Object.hasOwn(root, key) && canonicalJson(metadata2[key]) === canonicalJson(root[key]), "ListMaintenanceBaselineMismatch", key);
  }
  return root;
}
function decodeListMaintenanceFields(response3, owner) {
  const fields = decodeSuccessfulListRead(response3, "fields");
  const native = owner.definitions.map(function(field) {
    return { definition: field.Definition, readOnly: field.ReadOnly };
  });
  assertJson(fields);
  requireValue(Array.isArray(fields) && canonicalJson(fields) === canonicalJson(native.map(function(field) {
    return field.definition;
  })), "ListMaintenanceBaselineMismatch", "Fields");
  return native;
}
function decodeMaintenanceFormIds(owner) {
  const index = object(object(owner.wire, "metadata.Data").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "CompleteFormIndexRequired", "ObjectIndex");
  const ids = /* @__PURE__ */ new Set();
  for (const raw2 of index.Items) {
    const item = object(raw2, "ObjectIndex.Item");
    if (item.Kind !== "Form")
      continue;
    const id2 = int64(item.ObjectID, "ObjectID");
    requireValue(item.Type === 1 && !ids.has(id2), "InvalidFormIndex", id2);
    ids.add(id2);
  }
  return [...ids];
}

// dist/core/domains/list/maintenance.js
var actions = ["add", "edit", "view"];
var presentation = ["placeholder", "displayLabel", "showtime", "dateformat", "displayThousandths", "rounded-to"];
var fieldKeys = ["ListID", "FieldID", "FieldName", "FieldType", "FieldIndex", "DisplayName", "InternalName", "Type", "Status", "Category", "IsSort", "IsSystem", "IsUnique"];
var nullableFieldKeys = ["DefaultValue", "Rules", "Ext1", "Ext2", "Ext3"];
function sameListValue(left, right) {
  return left === void 0 || right === void 0 ? left === right : canonicalJson(left) === canonicalJson(right);
}
function patchListMetadata(before, patch, formIds) {
  assertJson(before);
  assertJson(patch);
  exact(patch, [], ["Title", "Description", "IsVerRecord", "HasComment", "LayoutView"], "patch");
  const { Title, Description, IsVerRecord, HasComment, LayoutView } = patch;
  requireValue((Title === void 0 || typeof Title === "string") && (Description === void 0 || typeof Description === "string") && (IsVerRecord === void 0 || typeof IsVerRecord === "boolean") && (HasComment === void 0 || typeof HasComment === "boolean"), "InvalidMetadataPatch", "patch");
  if (LayoutView !== void 0) {
    exact(LayoutView, [], [...actions, "opentype", "modalsize"], "LayoutView");
    if (LayoutView.opentype !== void 0)
      for (const value of Object.values(exact(LayoutView.opentype, [], actions, "opentype")))
        requireValue(typeof value === "string" && ["current", "modal", "slide", "new"].includes(value), "InvalidFormOpenType", "opentype");
    if (LayoutView.modalsize !== void 0)
      for (const value of Object.values(exact(LayoutView.modalsize, [], actions, "modalsize")))
        requireValue(typeof value === "number" && [-1, 0, 1, 2, 3].includes(value), "InvalidFormModalSize", "modalsize");
  }
  const prior = before.LayoutView;
  requireValue((prior === void 0 || prior === null || typeof prior === "string") && (before.Type === 1 || before.Type === 16) && typeof before.Status === "number" && typeof before.Title === "string", "InvalidMetadataBaseline", "ListInfo");
  const current = { ...before, ListID: int64(before.ListID), Type: before.Type, Status: before.Status, Title: before.Title };
  if (typeof prior === "string" && prior !== "")
    current.LayoutView = JSON.parse(prior);
  else
    delete current.LayoutView;
  const updated = updateListMetadata(current, {
    ...Title === void 0 ? {} : { title: Title },
    ...Description === void 0 ? {} : { description: Description },
    ...IsVerRecord === void 0 ? {} : { isVerRecord: IsVerRecord },
    ...HasComment === void 0 ? {} : { hasComment: HasComment },
    ...LayoutView === void 0 ? {} : { layoutView: LayoutView }
  });
  const changes = {};
  for (const key of ["Title", "Description", "IsVerRecord", "HasComment"]) {
    if (patch[key] !== void 0 && updated[key] !== before[key])
      changes[key] = updated[key];
  }
  if (LayoutView !== void 0 && !sameListValue(updated.LayoutView, current.LayoutView)) {
    const next = object(updated.LayoutView, "LayoutView");
    const original = current.LayoutView === void 0 ? {} : object(current.LayoutView, "baseline.LayoutView");
    if (actions.some(function(action) {
      return original[action] !== next[action];
    })) {
      requireValue(formIds !== void 0, "CompleteFormIndexRequired", "LayoutView");
      for (const action of actions)
        requireValue(next[action] === "default" && original[action] === "default" || formIds.includes(int64(next[action], action)), "UnknownFormBinding", action);
    }
    changes.LayoutView = canonicalJson(updated.LayoutView);
  }
  requireValue(Object.keys(changes).length > 0, "EmptyListMaintenanceChange", "patch");
  return changes;
}
function patchExistingListFields(fields, patches, resources) {
  assertJson(patches);
  requireValue(Array.isArray(patches) && patches.length > 0, "EmptyListMaintenanceChange", "fields");
  const writes = /* @__PURE__ */ new Map();
  const formulas = [];
  for (const patch of patches) {
    exact(patch, ["fieldId"], ["displayName", "presentation", "formula", "dateDefault", "rules", "defaultValue", "isUnique", "generatedIds"], "fieldPatch");
    const id2 = int64(patch.fieldId);
    const source3 = fields.find(function(field) {
      return field.definition.FieldID === id2;
    });
    requireValue(!writes.has(id2) && source3 && !source3.readOnly && (source3.definition.IsSystem === false || source3.definition.IsSystem === true && source3.definition.FieldName === "Title"), "ExistingFieldNotWritable", id2);
    const original = exact(source3.definition, fieldKeys, [...nullableFieldKeys, "IsIndex", "Created", "Modified", "CreatedBy", "ModifiedBy"], "field");
    for (const key of ["FieldName", "FieldType", "DisplayName", "InternalName", "Type"])
      requireValue(typeof original[key] === "string" && original[key].trim().length > 0, "IncompleteFieldCarrier", key);
    for (const key of ["Category", "FieldIndex", "Status"])
      requireValue(Number.isSafeInteger(original[key]), "IncompleteFieldCarrier", key);
    const renameOnly = patch.displayName !== void 0 && Object.keys(patch).every(function(key) {
      return key === "fieldId" || key === "displayName";
    });
    requireValue((original.IsIndex === void 0 || original.IsIndex === false || original.IsIndex === true && renameOnly) && typeof original.IsSort === "boolean" && typeof original.IsUnique === "boolean", "UnmappedFieldCarrier", "field");
    for (const key of nullableFieldKeys)
      requireValue(original[key] == null || typeof original[key] === "string", "IncompleteFieldCarrier", key);
    const definition = Object.fromEntries([...fieldKeys, ...nullableFieldKeys].filter(function(key) {
      return Object.hasOwn(original, key);
    }).map(function(key) {
      return [key, source3.definition[key]];
    }));
    if (patch.displayName !== void 0) {
      requireValue(typeof patch.displayName === "string" && patch.displayName.trim().length > 0, "InvalidFieldDisplayName", id2);
      definition.DisplayName = patch.displayName.trim();
    }
    if (patch.isUnique !== void 0) {
      requireValue(!original.IsSystem && typeof patch.isUnique === "boolean", "InvalidFieldUniqueness", id2);
      definition.IsUnique = patch.isUnique;
    }
    if (patch.defaultValue !== void 0) {
      requireValue(original.Type !== "datepicker", "UseDateDefault", id2);
      const value = patch.defaultValue === null ? null : normalizeDataListFieldDefault(String(original.Type), patch.defaultValue);
      definition.DefaultValue = value == null || typeof value === "string" ? value : canonicalJson(value);
    }
    const ids = patch.generatedIds ?? [];
    requireValue(Array.isArray(ids) && ids.every(function(id3) {
      return typeof id3 === "string" && isNativeGuid(id3);
    }) && new Set(ids.map(function(id3) {
      return id3.toLowerCase();
    })).size === ids.length, "InvalidFieldAllocation", "generatedIds");
    if (patch.rules !== void 0 || patch.presentation !== void 0 || patch.formula !== void 0 || patch.dateDefault !== void 0) {
      const requested = patch.presentation === void 0 ? {} : exact(patch.presentation, [], presentation, "presentation");
      const control = String(original.Type);
      requireValue(/^[a-z][a-z0-9_-]*$/.test(control), "InvalidFieldType", control);
      requireValue(patch.formula === void 0 || control === "calculated-column", "ExistingFieldFormulaUnsupported", id2);
      const schema = object(JSON.parse(requireFixedResource(resources, "schemas/datalist/field/".concat(control, "/schema.json"), "Schema").content), "schema");
      const properties2 = object(object(object(schema.configurations, "configurations").Rules, "Rules").properties, "properties");
      for (const key of Object.keys(requested))
        requireValue(Object.hasOwn(properties2, key), "UnsupportedFieldPresentation", key);
      const rules = typeof original.Rules === "string" ? object(JSON.parse(original.Rules), "Rules") : {};
      const updates = patch.rules === void 0 ? {} : object(patch.rules, "rules");
      for (const key of Object.keys(updates)) {
        requireValue(Object.hasOwn(properties2, key) && !Object.hasOwn(requested, key) && key !== "calculated" && !(control === "datepicker" && key === datePickerMode), "InvalidFieldRulePatch", key);
      }
      const configured = patch.rules === void 0 ? rules : configureDataListFields({
        fields: [{ ...source3.definition, Rules: rules }],
        changes: [{ fieldName: String(original.FieldName), type: control, rules: patch.rules }],
        allocations: [{ uuids: ids }],
        resources
      }).configured[0].Rules;
      const merged = { ...object(configured, "Rules"), ...requested, ...patch.formula === void 0 ? {} : { calculated: patch.formula } };
      if (patch.dateDefault !== void 0) {
        requireValue(control === "datepicker", "ExistingFieldDateDefaultUnsupported", id2);
        const { mode, value } = exact(patch.dateDefault, ["mode"], ["value"], "dateDefault");
        requireValue(mode === "0" || mode === "1", "InvalidDateDefaultMode", "dateDefault.mode");
        merged[datePickerMode] = mode;
        if (mode === "1") {
          definition.DefaultValue = validateSpecifiedDatePickerDefault(value, function(path) {
            throw new ProtocolError("InvalidDateDefaultValue", path);
          });
        } else {
          requireValue(!Object.hasOwn(patch.dateDefault, "value"), "UnexpectedDateDefaultValue", "dateDefault.value");
          if (original.DefaultValue != null)
            definition.DefaultValue = null;
        }
      }
      if (patch.formula !== void 0) {
        const internalName = text(original.InternalName, "InternalName");
        if (!hasCalculatedFieldFormula({ rules: merged }))
          throw new ListFieldFormulaError("ListFieldFormulaDefinitionRequired", internalName, "FORMULA_OR_RESULT_TYPE_MISSING");
        if (!sameListValue(rules.calculated, patch.formula))
          formulas.push({ fieldId: id2, internalName, expression: patch.formula });
      }
      validateDataListFieldRules(control, merged, resources, { baselineRules: rules, allowFormulaValues: patch.formula !== void 0 });
      if (!sameListValue(merged, rules))
        definition.Rules = canonicalJson(merged);
    }
    requireValue(Object.entries(definition).some(function([key, value]) {
      return !sameListValue(value, source3.definition[key]);
    }), "EmptyListMaintenanceChange", id2);
    writes.set(id2, definition);
  }
  for (const key of ["FieldID", "FieldName", "InternalName"]) {
    const values = fields.map(function(field) {
      return ordinalIgnoreCaseKey(text(field.definition[key], key));
    });
    requireValue(new Set(values).size === values.length, "DuplicateFieldStorageIdentity", key);
  }
  const names = /* @__PURE__ */ new Map();
  for (const field of fields) {
    const name = writes.get(String(field.definition.FieldID))?.DisplayName ?? field.definition.DisplayName;
    if (typeof name === "string") {
      const key = ordinalIgnoreCaseKey(name);
      names.set(key, (names.get(key) ?? 0) + 1);
    }
  }
  for (const field of writes.values())
    requireValue(names.get(ordinalIgnoreCaseKey(String(field.DisplayName))) === 1, "DuplicateFieldDisplayName", String(field.FieldID));
  if (formulas.length)
    validateCalculatedFieldFormulas(formulas, fields.map(function(field) {
      return writes.get(String(field.definition.FieldID)) ?? field.definition;
    }), resources);
  return [...writes.values()];
}

// dist/runtime/native-list-maintenance.js
var listMaintenanceContracts = deepFreeze({
  List: { tool: "appbuilder_list_write", toolHash: "e8c4a89d54246e1a33d39105423445bed3357dab221a165664a5dccd9915bb39", operationHash: "a79e6308b05e828dbe7eea355689da96556546d467da69e47ca3fa037e613a1e" },
  Fields: { tool: "appbuilder_list_fields_write", toolHash: "06cf00fb4e11ceb9139c92e93edd1186acc1bfb94f5ab9f16a7eef3d1c866a3f", operationHash: "523f77956ce74ef30078d09b9b1a93e1ab5f8b54ea289755bb8779bc0bc10286" }
});
async function prepareNativeListMaintenance(input2, reads, source3, signal) {
  return buildNativeListMaintenance(input2, reads, source3, true, signal);
}
async function buildNativeListMaintenance(input2, reads, source3, current, signal) {
  asJson3({ input: input2, reads, source: source3 });
  const fixed = structuredClone({ input: input2, reads, source: source3 });
  const target2 = fixed.input.target, kind = fixed.input.kind;
  requireValue(kind === "List" || kind === "Fields", "UnsupportedListMaintenanceKind", "kind");
  exact(fixed.input, ["kind", "target", kind === "List" ? "patch" : "patches"], [], "input");
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  requireValue(int64(target2.objectId) === int64(target2.listId), "ListMaintenanceOwnerMismatch", "objectId");
  exact(fixed.reads, ["contract", "metadata", kind === "List" ? "list" : "fields"], [], "reads");
  const operation4 = object(parseMcpBody(fixed.reads.contract), "contract");
  requireListOperation(asJson3(operation4), kind, "Update");
  const operationHash = contentHash(asJson3(operation4));
  const contract3 = { ...listMaintenanceContracts[kind], operationHash };
  const owner = decodeMaintenanceOwner(fixed.reads.metadata, target2);
  requireValue(!owner.readOnly, "ReadOnlyListMaintenance", "metadata");
  requireValue(fixed.source.ref.agentType === (target2.listType === 1 ? "ListAgent" : "DocmentLibraryPlanAgent"), "ListMaintenanceSnapshotAgentMismatch", "source");
  const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
  const catalog = current ? await listCurrentResources(fixed.source, snapshot, signal) : snapshot;
  const resources = [];
  let before, change, ids;
  if (fixed.input.kind === "List") {
    const root = decodeListMaintenanceRoot(fixed.reads.list, owner);
    const patch = fixed.input.patch;
    const actionChange = patch.LayoutView && ["add", "edit", "view"].some(function(key) {
      return Object.hasOwn(patch.LayoutView, key);
    });
    const formIds = actionChange ? decodeMaintenanceFormIds(owner) : void 0;
    change = { Metadata: patchListMetadata(root, patch, formIds) };
    before = root;
    ids = [target2.listId];
  } else {
    const fields = decodeListMaintenanceFields(fixed.reads.fields, owner);
    requireValue(Array.isArray(fixed.input.patches), "InvalidFieldPatches", "patches");
    const fieldTypes = /* @__PURE__ */ new Set();
    let needsFormula = false;
    for (const patch of fixed.input.patches) {
      if (patch.rules === void 0 && patch.presentation === void 0 && patch.formula === void 0 && patch.dateDefault === void 0)
        continue;
      const fieldType = fields.find(function(field) {
        return field.definition.FieldID === patch.fieldId && !field.readOnly;
      })?.definition.Type;
      fieldTypes.add(fieldType);
      if (patch.formula !== void 0 && fieldType === "calculated-column")
        needsFormula = true;
    }
    for (const fieldType of fieldTypes) {
      requireValue(typeof fieldType === "string" && /^[a-z][a-z0-9_-]*$/.test(fieldType), "ExistingFieldNotWritable", "fieldPatch");
      const path = "schemas/datalist/field/".concat(fieldType, "/schema.json");
      const resource = await catalog.get(path, signal);
      requireValue(resource?.kind === "Schema", "MissingFieldSchema", path);
      resources.push({ relativePath: resource.relativePath, content: resource.content, contentHash: resource.contentHash, kind: resource.kind });
    }
    if (needsFormula)
      resources.push(...await readListFieldFormulaResources(fixed.source, signal));
    const upserts = patchExistingListFields(fields, fixed.input.patches, resources);
    change = { Fields: { Upserts: upserts } };
    before = fields.map(function(field) {
      return field.definition;
    });
    ids = upserts.map(function(field) {
      return int64(field.FieldID);
    });
  }
  signal?.throwIfAborted();
  const argumentsValue = { applicationId: target2.applicationId, listId: target2.listId, input: { Mode: "Update", ...change } };
  validateFormWire(argumentsValue, operation4.InputSchema);
  const artifact = {
    kind: "NativeListMaintenance",
    contract: contract3,
    target: target2,
    operation: "Update",
    arguments: argumentsValue,
    baselineHash: contentHash(before),
    readsHash: contentHash(asJson3(fixed.reads)),
    approvalHash: contentHash(asJson3(fixed.input)),
    snapshotHash: fixed.source.ref.snapshotHash,
    resources,
    expectedReceipt: { Kind: kind, ListId: target2.listId, ObjectIds: ids.map(function(id2) {
      return int64(id2);
    }) }
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function decodeNativeListMaintenanceReceipt(artifact, requestHash, response3) {
  const { requestHash: expected, ...prepared2 } = artifact;
  requireValue(sha256(requestHash) === expected && contentHash(asJson3(prepared2)) === expected, "ListMaintenanceArtifactMismatch", "requestHash");
  try {
    const body = object(parseMcpBody(response3), "response");
    if (body.Receipt !== void 0) {
      const receipt = object(body.Receipt, "Receipt");
      requireValue(receipt.Deleted === false && (receipt.DeletedIds == null || same26(receipt.DeletedIds, [])), "UnexpectedListMaintenanceDeletion", "Receipt");
    }
    return decodeNumericReceipt(body, "List", { success: 0, failed: [] }, artifact.expectedReceipt);
  } catch {
    return validateResult({ status: "Unknown", partialReceipts: [], error: { code: "ListMaintenanceUncertain", paths: [], source: "Protocol", disposition: "manual" } });
  }
}

// dist/runtime/list-sample-records.js
var listSampleContract = deepFreeze({
  tool: "appbuilder_list_sample_records_create",
  toolHash: "a30d90b862aeb2c4f651eabb7094feafa15dd58fda4b3b997f0ea75e0ff6e4ce",
  operationHash: "b865cb6be9b4b7171430ad9631a2851d73d0706f3add9267d2b34d69f3e98092",
  readTool: "lists_item_get",
  readToolHash: "a42a1e5ac24dac716c574caabb6a66734f4fc9fd5358d30ea0dc2a9b3360b2d8"
});
function recordCall(listId, recordId, fields) {
  return { tool: "lists_item_get", arguments: {
    listScope: "Flowcraft",
    columnType: "FieldName",
    listID: int64(listId),
    id: int64(recordId),
    fields: ["ListDataID", ...[...new Set(fields)].filter(function(field) {
      return field !== "ListDataID";
    }).sort()].join(",")
  } };
}
function readExactRecord(observation, call) {
  requireValue(same26(observation.call, call), "ListRecordReadCallMismatch", "call");
  const record3 = object(decodeSuccessfulListRead(observation.response, "record"), "record.Data");
  requireValue(record3.ListDataID === call.arguments.id && Object.values(record3).every(function(value) {
    return typeof value === "string";
  }), "ListRecordReadIdentityMismatch", "ListDataID");
  return record3;
}
function scalar2(type3, value, rules) {
  if (typeof value !== "string" || rules.required === true && !value.trim())
    return false;
  if (type3 === "input" || type3 === "textarea")
    return rules.encrypt !== true;
  if (["input_number", "currency", "percent"].includes(type3))
    return /^[+-]?\d+(?:\.\d+)?$/.test(value);
  if (type3 === "switch")
    return value === "true" || value === "false";
  if (type3 === "radio")
    return Array.isArray(rules.choices) && rules.choices.includes(value);
  if (type3 === "time")
    return /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
  if (type3 === "datepicker") {
    const date = value.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(date).toISOString().slice(0, 10) === date && (rules.showtime !== true || value.length > 10);
  }
  return false;
}
function sampleOwner(metadata2, target2) {
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  const owner = decodeMaintenanceOwner(metadata2, target2);
  requireValue(target2.objectId === target2.listId && target2.listType === 1 && (owner.metadataAppId === 30 || owner.metadataAppId === 41), "SampleListScopeUnsupported", "target");
  return owner;
}
function sampleLookupReadCall(target2, metadata2, fieldName, reference2) {
  exact(reference2, ["listId", "recordId"], [], "lookup");
  const destination = sampleOwner(metadata2, target2);
  const field = destination.definitions.find(function(field2) {
    return !field2.ReadOnly && field2.Definition.IsSystem === false && field2.Definition.FieldName === fieldName;
  });
  requireValue(field?.Definition.Type === "lookup" && typeof field.Definition.Rules === "string", "SampleLookupFieldUnsupported", fieldName);
  const rule2 = object(JSON.parse(field.Definition.Rules), "lookup.Rules");
  requireValue(rule2.appid === destination.metadataAppId && rule2.listsetid === target2.applicationId && rule2.listid === int64(reference2.listId) && rule2["max-selection"] === 1 && rule2.readonly !== true && typeof rule2.listfield === "string" && /^[A-Za-z][A-Za-z0-9_]*$/.test(rule2.listfield), "SampleLookupSourceMismatch", fieldName);
  return deepFreeze(recordCall(reference2.listId, reference2.recordId, [rule2.listfield]));
}
function prepareListSampleRecords(target2, records, contract3, metadata2, lookupEvidence = [], codec) {
  assertJson({ target: target2, records, contract: contract3, metadata: metadata2, lookupEvidence });
  const operation4 = object(parseMcpBody(contract3), "contract");
  requireListOperation(asJson3(operation4), "SampleRecords", "Create");
  const owner = sampleOwner(metadata2, target2);
  requireValue(!owner.readOnly && Array.isArray(records) && records.length > 0 && records.length <= 1e3, "InvalidSampleRecords", "records");
  const fields = new Map(owner.definitions.map(function(field) {
    return [field.Definition.FieldName, field];
  }));
  const requiredLookups = owner.definitions.filter(function(field) {
    return !field.ReadOnly && !field.Definition.IsSystem && field.Definition.Type === "lookup" && typeof field.Definition.Rules === "string" && object(JSON.parse(field.Definition.Rules), "lookup.Rules").required === true;
  }).map(function(field) {
    return text(field.Definition.FieldName, "FieldName");
  });
  const ids = /* @__PURE__ */ new Set();
  const lookups = [];
  const evidenceByCall = /* @__PURE__ */ new Map();
  const usedEvidence = /* @__PURE__ */ new Set();
  for (const evidence of lookupEvidence) {
    const key = contentHash(asJson3(evidence.read.call));
    requireValue(!evidenceByCall.has(key), "AmbiguousSampleLookupEvidence", "lookupEvidence");
    evidenceByCall.set(key, evidence);
  }
  const ordered = records.map(function(record3) {
    exact(record3, ["id", "values"], [], "record");
    const Id = int64(record3.id);
    requireValue(!ids.has(Id), "DuplicateSampleRecord", Id);
    ids.add(Id);
    const values = object(record3.values, "values"), supplied = Object.entries(values);
    requireValue(supplied.length > 0, "InvalidSampleRecords", Id);
    for (const fieldName of requiredLookups)
      requireValue(Object.hasOwn(values, fieldName), "RequiredSampleLookupMissing", fieldName);
    const Values = Object.fromEntries(supplied.map(function([fieldName, value]) {
      const field = fields.get(fieldName);
      requireValue(field, "SampleFieldNotWritableUseFieldName", fieldName);
      requireValue(field.Definition.ListID === target2.listId && (fieldName === "Title" && field.Definition.Type === "input" || !field.ReadOnly && field.Definition.IsSystem === false), "SampleFieldNotWritable", fieldName);
      const definition = field.Definition;
      requireValue(definition.Rules == null || typeof definition.Rules === "string", "InvalidSampleFieldRules", fieldName);
      const rules = definition.Rules == null ? {} : object(JSON.parse(definition.Rules), "Rules");
      requireValue(rules.readonly !== true, "SampleFieldNotWritable", fieldName);
      if (definition.Type !== "lookup") {
        requireValue(typeof definition.Type === "string" && scalar2(definition.Type, value, rules), "UnsupportedSampleValue", fieldName);
        return [fieldName, value];
      }
      requireValue(codec && typeof codec.id === "string" && codec.id.trim().length > 0, "SampleLookupCodecUnavailable", fieldName);
      const reference2 = value;
      const call = sampleLookupReadCall(target2, metadata2, fieldName, reference2);
      const key = contentHash(asJson3(call)), matched = evidenceByCall.get(key);
      requireValue(matched && matched.target.applicationId === target2.applicationId && matched.target.listId === reference2.listId, "SampleLookupSourceMismatch", fieldName);
      const source3 = sampleOwner(matched.metadata, matched.target);
      requireValue(source3.metadataAppId === owner.metadataAppId, "SampleLookupSourceMismatch", fieldName);
      requireValue(source3.updateFields.some(function(field2) {
        return field2.fieldName === rules.listfield;
      }), "SampleLookupSourceFieldMissing", fieldName);
      const row = readExactRecord(matched.read, call);
      requireValue(typeof row[String(rules.listfield)] === "string", "SampleLookupSourceFieldMissing", fieldName);
      const wire = codec.encodeSingleRecord(reference2.recordId);
      requireValue(typeof wire === "string" && wire.length > 0 && codec.decodeSingleRecord(wire) === reference2.recordId, "SampleLookupCodecMismatch", fieldName);
      lookups.push({ recordId: Id, fieldName, sourceId: reference2.recordId, sourceListId: reference2.listId, evidenceHash: contentHash(asJson3(matched)) });
      usedEvidence.add(key);
      return [fieldName, wire];
    }));
    return { Id, Values };
  });
  requireValue(usedEvidence.size === lookupEvidence.length, "UnboundSampleLookupEvidence", "lookupEvidence");
  const argumentsValue = { applicationId: target2.applicationId, listId: target2.listId, records: ordered };
  compileJsonSchema(asJson3(operation4.InputSchema)).validate(asJson3(argumentsValue));
  const artifact = {
    kind: "ListSampleRecords",
    target: structuredClone(target2),
    contract: listSampleContract,
    atomic: false,
    automaticReplay: false,
    arguments: argumentsValue,
    readsHash: contentHash(asJson3({ contract: contract3, metadata: metadata2, lookupEvidence })),
    approvalHash: contentHash(asJson3({ target: target2, records })),
    lookupCodecId: lookups.length ? codec.id : null,
    lookups
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function verifyArtifact(artifact, requestHash) {
  const { requestHash: expected, ...prepared2 } = artifact;
  requireValue(expected === requestHash && expected === contentHash(asJson3(prepared2)), "SampleRecordsArtifactMismatch", "requestHash");
}
function decodeSampleRecordsReceipt(artifact, requestHash, response3) {
  verifyArtifact(artifact, requestHash);
  try {
    const body = exact(parseMcpBody(response3), ["Status", "Data"], ["Message", "TotalCount"], "sampleReceipt");
    const data3 = exact(body.Data, ["ListId", "RecordIds", "Atomic"], [], "sampleReceipt.Data");
    if (body.Status === 0 && data3.ListId === artifact.target.listId && data3.Atomic === false && same26(data3.RecordIds, artifact.arguments.records.map(function(record3) {
      return record3.Id;
    }))) {
      return deepFreeze({ status: "IdentitiesConfirmed", recordIds: artifact.arguments.records.map(function(record3) {
        return record3.Id;
      }), valuesVerified: false, automaticReplay: false });
    }
  } catch {
    return { status: "Uncertain", possiblePartialWrite: true, automaticReplay: false };
  }
  return { status: "Uncertain", possiblePartialWrite: true, automaticReplay: false };
}

// dist/runtime/native-list-child-draft.js
async function prepareExistingListChildDraft(input2, reads, source3, signal) {
  asJson3({ input: input2, reads, source: source3 });
  const fixed = structuredClone({ input: input2, reads, source: source3 });
  const { kind, target: target2 } = fixed.input;
  requireValue(kind === "Notification" || kind === "PublicForm", "ListChildDraftKindUnsupported", "kind");
  exact(fixed.input, ["kind", "target", "patch"], [], "input");
  exact(target2, ["applicationId", "listId", "objectId", "listType"], [], "target");
  exact(fixed.reads, ["contract", "metadata", "child"], kind === "Notification" ? ["recipients", "mailSetting"] : [], "reads");
  const childId = int64(target2.objectId, "objectId");
  requireValue(childId !== int64(target2.listId), "ListChildDraftTargetMismatch", "objectId");
  const patch = object(fixed.input.patch, "patch");
  let notificationStatus;
  if (kind === "Notification" && Object.hasOwn(patch, "Status")) {
    const { Status } = exact(patch, ["Status"], [], "patch");
    requireValue(Status === 0 || Status === 1, "InvalidNotificationStatus", "patch.Status");
    notificationStatus = Status;
  } else {
    exact(patch, [], kind === "Notification" ? ["Title", "Subject", "Content", "Receiver", "SendType", "From", "Rules"] : ["Name", "Desc", "Resource", "Status"], "patch");
    requireValue(Object.keys(patch).length > 0 && Object.entries(patch).every(function([key, value]) {
      if (["Resource", "Rules", "Receiver"].includes(key))
        return !!object(value, key);
      if (key === "Status")
        return value === 0 || value === 1 || value === 2;
      if (key === "SendType")
        return typeof value === "number" && [1, 2, 4, 8].includes(value);
      return typeof value === "string" && (key === "Desc" || key === "From" || value.trim().length > 0);
    }), "InvalidListChildDraftPatch", "patch");
  }
  const pins8 = kind === "Notification" ? native_notification_generated_default : native_public_form_generated_default;
  const operation4 = pins8.updateOperation;
  const owner = decodeMaintenanceOwner(fixed.reads.metadata, target2);
  requireValue(!owner.readOnly, "ReadOnlyListChildDraft", "metadata");
  const index = object(object(owner.wire, "metadata").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteObjectIndex", "ObjectIndex");
  const matches = index.Items.map(function(item) {
    return object(item, "item");
  }).filter(function(item) {
    return item.ObjectID === childId;
  });
  requireValue(matches.length === 1 && matches[0].Kind === kind, "ListChildDraftTargetMismatch", "ObjectIndex");
  const otherMembers = ["Layout", "Notification", "WorkflowBundle", "PublicForm"].filter(function(member3) {
    return member3 !== kind;
  });
  const child3 = exact(decodeSuccessfulListRead(fixed.reads.child, "child"), [kind], otherMembers, "child.Data");
  requireValue(otherMembers.every(function(member3) {
    return child3[member3] === void 0 || child3[member3] === null;
  }), "ListChildDraftTargetMismatch", "child.Data");
  const native = object(child3[kind], kind);
  requireValue(target2.listType === 1 || target2.listType === 16 && kind === "Notification", "ListChildDraftListTypeUnsupported", "target");
  const expectedAgent = kind === "PublicForm" ? "PublicFormFormAgent" : "ListAgent";
  requireValue(fixed.source.ref.agentType === expectedAgent, "ListChildDraftSnapshotAgentMismatch", "source");
  const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
  const keys2 = Object.keys(patch).filter(function(key) {
    return patch[key] !== native[key];
  });
  requireValue(keys2.length > 0, "EmptyListChildDraftChange", "patch");
  let args;
  if (fixed.input.kind === "Notification") {
    const current = await listCurrentResources(fixed.source, snapshot, signal);
    await current.get("schemas/datalist/notification/schema.json", signal);
    const baseline = decodeNotification(native, target2);
    requireValue(baseline.Status === 0 || baseline.Status === 1, "InvalidNotificationStatus", "Notification.Status");
    object(baseline.Rules, "Rules");
    object(baseline.Receiver, "Receiver");
    const definition = notificationStatus === void 0 ? { ...baseline, ...fixed.input.patch } : { ...baseline, Status: notificationStatus };
    const metadata2 = evaluateListNotificationMetadata([definition]);
    requireValue(metadata2.valid && (notificationStatus !== void 0 || typeof definition.Subject === "string" && typeof definition.Content === "string"), "NotificationMetadataInvalid", "definition");
    const fields = formValidationFields(owner);
    const delivery = notificationDelivery(fixed.reads, definition.From === baseline.From ? void 0 : definition.From);
    validateNotificationDelivery(definition, { ...delivery, fields }, baseline);
    if (Object.hasOwn(patch, "Rules"))
      validateNotificationRules(definition, fields);
    args = encodeNotification(definition, target2, "Update", native);
  } else {
    const baseline = decodePublicForm(native, target2);
    const resources = await completeFormResources(fixed.source, snapshot, true);
    const fields = formValidationFields(decodeUatMetadataReadV2(owner.wire, target2));
    const definition = { ...baseline.definition, ...fixed.input.patch };
    if (fixed.input.patch.Resource !== void 0) {
      definition.Ext = object(definition.Resource, "Resource").ext;
      keys2.push("Ext");
    }
    const candidate3 = prepareCompletePublicFormUpdate(target2, baseline.definition, definition, [], keys2.map(function(key) {
      return "/" + key;
    }), resources, fields);
    args = encodePublicForm(candidate3.input.definition, target2, "Update", baseline);
  }
  validateFormWire(args, operation4.InputSchema);
  signal?.throwIfAborted();
  const artifact = {
    kind: "ListChildDraft",
    target: target2,
    arguments: args,
    contract: {
      tool: "appbuilder_list_object_write",
      toolHash: pins8.tools.appbuilder_list_object_write.declarationHash
    },
    expectedReceipt: { Kind: kind, ListId: int64(target2.listId), ObjectIds: [childId] },
    readsHash: contentHash(asJson3(fixed.reads)),
    approvalHash: contentHash(asJson3(fixed.input)),
    snapshotHash: fixed.source.ref.snapshotHash,
    ...native.Status !== 0 && !Object.hasOwn(patch, "Status") ? { preserveStatus: true } : {},
    ...kind === "PublicForm" && Object.hasOwn(patch, "Status") ? { publicFormStatus: patch.Status } : {},
    ...notificationStatus === void 0 ? {} : { notificationStatus }
  };
  return deepFreeze({ ...artifact, requestHash: contentHash(asJson3(artifact)) });
}
function decodeListChildDraftReceipt(artifact, response3) {
  try {
    return decodeNumericReceipt(parseMcpBody(response3), "List", { success: 0, failed: [] }, artifact.expectedReceipt);
  } catch {
    return interruptedSubmission("Transport", "ListChildDraftUncertain");
  }
}

// dist/runtime/native-notification-delete.js
function notificationIndex(metadata2, target2) {
  const owner = decodeMaintenanceOwner(metadata2, target2);
  const index = object(object(owner.wire, "metadata.Data").ObjectIndex, "ObjectIndex");
  requireValue(Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "IncompleteNotificationObjectIndex", "ObjectIndex");
  return { owner, items: index.Items.map(function(item) {
    return object(item, "ObjectIndex.Items");
  }) };
}
function prepareNotificationDelete(preparation) {
  const fixed = structuredClone(preparation);
  exact(fixed, ["kind", "target", "reads"], [], "preparation");
  exact(fixed.target, ["applicationId", "listId", "objectId", "listType"], [], "target");
  exact(fixed.reads, ["contract", "metadata"], [], "reads");
  const { target: target2, reads } = fixed;
  const applicationId = int64(target2.applicationId), listId = int64(target2.listId), id2 = int64(target2.objectId);
  requireValue(fixed.kind === "NotificationDelete" && target2.listType === 1 && id2 !== listId, "NotificationDeleteTargetMismatch", "target");
  const { owner, items: items2 } = notificationIndex(reads.metadata, target2);
  const matches = items2.filter(function(item) {
    return item.ObjectID === id2;
  });
  requireValue(!owner.readOnly && matches.length === 1 && matches[0].Kind === "Notification", "NotificationDeleteTargetMismatch", "ObjectIndex");
  const contract3 = object(parseMcpBody(reads.contract), "contract");
  const tool2 = "appbuilder_list_object_write";
  requireValue(contract3.ToolName === tool2 && contract3.Mode === "Delete" && contract3.Target === "Notification" && contract3.DefinitionMember === "Notification", "NotificationDeleteContractMismatch", "contract");
  const args = { applicationId, listId, kind: "Notification", input: { Mode: "Delete", DeleteIds: [id2] } };
  assertJson(contract3.InputSchema);
  validateFormWire(args, contract3.InputSchema);
  assertJson(reads);
  const artifact = {
    kind: "NotificationDelete",
    target: target2,
    arguments: args,
    readsHash: contentHash(reads),
    contract: { tool: tool2, toolHash: native_notification_generated_default.tools.appbuilder_list_object_write.declarationHash }
  };
  const material2 = artifact;
  assertJson(material2);
  return deepFreeze({ ...artifact, requestHash: contentHash(material2) });
}
function decodeNotificationDelete(artifact, response3, _legacyReadback) {
  const pending = { kind: "NotificationDelete", status: "Unknown", automaticReplay: false };
  try {
    const body = object(parseMcpBody(response3 ?? { isError: true }), "response");
    const receipt = object(body.Receipt, "Receipt");
    const { target: target2 } = artifact;
    requireValue(body.Status === 0 && body.Data === true && receipt.Kind === "Notification" && receipt.ListId === target2.listId && (body.PartialReceipts === void 0 || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0) && receipt.Deleted === true && Array.isArray(receipt.DeletedIds) && receipt.DeletedIds.length === 1 && receipt.DeletedIds[0] === target2.objectId, "NotificationDeleteReceiptMismatch", "Receipt");
    requireValue(response3?.isError !== true, "NotificationDeleteReceiptMismatch", "response");
    return { ...pending, status: "Succeeded", deletedId: target2.objectId };
  } catch {
    return pending;
  }
}

// dist/runtime/native-list-write-journal.js
import { randomUUID as randomUUID18 } from "node:crypto";
import { join as join17 } from "node:path";
var NativeListWriteJournal = class _NativeListWriteJournal {
  directory;
  writer;
  constructor(directory) {
    this.directory = directory;
    this.writer = new LocalWriter(directory);
  }
  static async open(directory) {
    return new _NativeListWriteJournal(await privateDirectory(directory));
  }
  path(identity2, stepKey) {
    checkIdentity(identity2);
    return join17(this.directory, "".concat(contentHash(asJson3({ runId: identity2.runId, stepKey: text(stepKey, "stepKey") })), ".json"));
  }
  async read(path) {
    try {
      const entry = JSON.parse(await readPrivate(path));
      requireValue(entry.claim && Object.hasOwn(entry, "outcome") && this.path(entry.claim.binding.identity, entry.claim.binding.stepKey) === path, "InvalidListWriteJournalEntry", "journal");
      return deepFreeze(entry);
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return null;
      throw error2;
    }
  }
  async claim(binding) {
    var _this = this;
    const fixed = deepFreeze(structuredClone(binding));
    const path = this.path(fixed.identity, fixed.stepKey);
    return this.writer.withWriter(async function() {
      if (await _this.read(path))
        return null;
      const claim = deepFreeze({ binding: fixed, actionRef: randomUUID18() });
      await atomicReplace(path, canonicalJson(asJson3({ claim, outcome: null })));
      return claim;
    });
  }
  async finish(claim, response3, result) {
    var _this = this;
    const fixed = deepFreeze(structuredClone({ claim, outcome: { response: response3, result } }));
    const path = this.path(fixed.claim.binding.identity, fixed.claim.binding.stepKey);
    await this.writer.withWriter(async function() {
      const prior = await _this.read(path);
      requireValue(prior && same26(prior.claim, fixed.claim), "ListWriteClaimMismatch", "journal");
      if (prior.outcome) {
        requireValue(same26(prior.outcome, fixed.outcome), "ListWriteJournalOutcomeMismatch", "journal");
        return;
      }
      await atomicReplace(path, canonicalJson(asJson3(fixed)));
    });
  }
  async inspect(claim) {
    const fixed = deepFreeze(structuredClone(claim));
    const entry = await this.inspectStep(fixed.binding.identity, fixed.binding.stepKey);
    requireValue(entry && same26(entry.claim, fixed), "ListWriteClaimMismatch", "journal");
    return entry;
  }
  async inspectStep(identity2, stepKey) {
    const fixed = deepFreeze(structuredClone(identity2));
    const entry = await this.read(this.path(fixed, stepKey));
    requireValue(!entry || same26(entry.claim.binding.identity, fixed), "ListWriteClaimMismatch", "journal");
    return entry;
  }
};

// dist/runtime/native-child-agent-dispatcher.js
function checkedSequence(parent, index) {
  const first = parent + index;
  if (!Number.isInteger(parent) || parent < -2147483648 || parent > 2147483647 || first < -2147483648 || first > 2147483647 || first + 1 > 2147483647)
    throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
  return first + 1;
}
function initialDraft(context2, mode, identity2) {
  switch (mode) {
    case NativeChildAgentStartMode.ResumeFromDraft:
      return context2.RuntimeState.TakeChildAgentRetryDraft(identity2);
    case NativeChildAgentStartMode.ExecuteApprovedPlan:
      return null;
    default:
      throw new NativeChildRuntimeError("ArgumentOutOfRangeException", "Unknown child Agent start mode. (Parameter 'startMode')\nActual value was ".concat(mode, "."), null, "startMode");
  }
}
function serializeResume(context2, value) {
  if (context2.SerializeResumeDataToElement)
    return context2.SerializeResumeDataToElement(value);
  return nativeChildConfigurationError("The original default CLR ResumeData serializer is required for this runtime type.");
}
async function createNativeChildAgentSequence(context2, requests, signal) {
  nativeChildNotNull(context2, "context");
  nativeChildNotNull(requests, "requests");
  if (requests.length === 0)
    nativeChildArgument("At least one child Agent request is required.", "requests");
  const items2 = [];
  let previousRunId = null;
  for (let index = 0; index < requests.length; index++) {
    const request = requests[index];
    if (request == null)
      nativeChildArgument("Child Agent request at index '".concat(index, "' is null."), "requests");
    nativeChildRequired(request.AgentType, "AgentType");
    const agentType = trimBuilderWhitespace(request.AgentType);
    nativeChildRequired(request.UserMessage, "UserMessage");
    const taskInput = trimBuilderWhitespace(request.UserMessage);
    const childDefinition = context2.AgentRegistry.GetRequired(agentType);
    const title = request.DisplayTitle === null || isBuilderWhitespace(request.DisplayTitle) ? childDefinition.Name : trimBuilderWhitespace(request.DisplayTitle);
    const operationKey = request.OperationKey === null ? null : trimBuilderWhitespace(request.OperationKey);
    const retryIdentity = { ParentAgentType: context2.AgentDefinition.AgentType, ChildAgentType: agentType, Title: operationKey ?? title, TargetObjectKey: operationKey ?? (request.TargetObjectKey === null ? null : trimBuilderWhitespace(request.TargetObjectKey)) };
    const initialDefinition = request.InitialDefinition ?? initialDraft(context2, request.StartMode, retryIdentity);
    const childRunId = request.ReservedRunId ?? context2.IdGenerator.NextId();
    if (childRunId <= 0n)
      nativeChildArgument("Child run identity must be positive.");
    const childTask = nativeTaskStep({
      TenantId: context2.Task.TenantId,
      PlanId: context2.Task.PlanId,
      ChatId: context2.Task.ChatId,
      RootMessageId: context2.Task.RootMessageId,
      RunId: childRunId,
      ParentRunId: context2.Task.RunId,
      AgentType: agentType,
      Title: title,
      TaskInput: taskInput,
      Status: previousRunId === null ? NativeTaskStatus.Pending : NativeTaskStatus.AwaitingDependency,
      SuspendReason: previousRunId === null ? NativeSuspendReason.None : NativeSuspendReason.DependencyRequired,
      RunAsUserId: context2.Task.RunAsUserId,
      Sequence: checkedSequence(context2.Task.Sequence, index)
    });
    const childContext = context2.ContextRegistry.CreateChild(childTask, context2.AgentContext.Current, null, null, request.TargetObjectKey, request.AdditionalContextFrames, initialDefinition);
    if (request.Resources !== null) {
      const prepare2 = context2.PrepareChildResourceSnapshotAsync ?? nativeChildConfigurationError("Child resource bindings require snapshot preparation.");
      await prepare2(childTask, { ...childDefinition, Resources: request.Resources }, signal);
    }
    await context2.Scheduler.CreateChildTaskAsync(childTask, context2.AgentContext.Current, previousRunId === null ? [] : [previousRunId], context2.Task.RunId, childContext.RequirementsObject, childContext, signal);
    context2.RuntimeState.TrackChildRuns([childRunId]);
    items2.push({ RunId: childRunId, ResumeData: request.ResumeData === null ? null : serializeResume(context2, request.ResumeData), RetryIdentity: retryIdentity });
    previousRunId = childRunId;
  }
  return new NativeChildAgentSequence(items2);
}

// dist/runtime/workflow-metadata-tools.js
var string2 = { kind: "string" };
var dto2 = function(name, members, constructorParameters = false) {
  return { kind: "object", name, members, constructorParameters };
};
var continuationType = dto2("WorkflowSetRequestTitleTool.ContinuationState", [{ name: "ExpectedArtifactType", type: string2 }], true);
var metadataSchema = JSON.stringify({
  type: "object",
  additionalProperties: false,
  anyOf: [{ required: ["name"] }, { required: ["description"] }],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 200 },
    description: { type: "string", maxLength: 2e3 }
  }
});
var taskDescription = "Request-title generation rule from the approved plan, including the text and data references to combine.";
var requestTitleSchema = JSON.stringify({
  type: "object",
  additionalProperties: false,
  required: ["task"],
  properties: { task: { type: "string", description: taskDescription, minLength: 1, maxLength: 2e3 } }
});

// dist/runtime/native-filter-planning-tools.js
var fieldListType = { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: "System.Collections.Generic.List`1" };

// dist/runtime/native-data-filter-schema.js
var _a;
var knowledgeSchema = String.raw(_a || (_a = __template(['{"type":"object","additionalProperties":false,"required":["path","requirement"],"properties":{\n  "path":{"type":"string","description":"Exact filterTargets.path returned by app_knowledge_prepare."},\n  "mode":{"type":"string","enum":["auto","create","modify","replace","append","delete"]},\n  "requirement":{"description":"Pass the complete approved filter intent in natural language, including OR/AND and expression requirements unchanged. Use [] only to clear.","anyOf":[{"type":"string","minLength":1},{"type":"array","maxItems":0}]}\n}}'])));
var _b;
var baseSchema = String.raw(_b || (_b = __template(['{\n  "type": "object",\n  "additionalProperties": false,\n  "required": ["configuration"],\n  "properties": {\n    "configuration": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["logic", "filters"],\n      "properties": {\n        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between root filters. The first persisted filter is always and." },\n        "filters": { "type": "array", "maxItems": 50, "items": { "$ref": "#/$defs/filter" } }\n      }\n    }\n  },\n  "$defs": {\n    "filter": {\n      "oneOf": [\n        { "$ref": "#/$defs/leaf" },\n        { "$ref": "#/$defs/group" }\n      ]\n    },\n    "leaf": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["field", "operator"],\n      "properties": {\n        "field": { "type": "string", "minLength": 1, "maxLength": 128, "description": "Trusted data-source FieldName." },\n        "operator": { "type": "string", "enum": ["equals", "lessThanOrEqual", "greaterThanOrEqual", "greaterThan", "lessThan", "notEqual", "empty", "notEmpty", "startsWith", "in", "contains", "isCurrentUser", "containsCurrentUser", "endsWith", "between", "notIn", "notContains"], "description": "Semantic comparison operator. Use these names, never persisted numeric op codes. Examples: greaterThanOrEqual means >=, greaterThan means >, in means IN." },\n        "staticValue": { "description": "Semantic fixed right operand. IN and NOT IN require an array; BETWEEN requires { start, end }." },\n        "formulaRequirement": { "type": "string", "minLength": 1, "maxLength": 20000, "description": "Business requirement for a Formula right operand." },\n        "aiLabel": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: label for an AI-generated right operand; pair with aiDescription." },\n        "aiDescription": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: description for an AI-generated right operand; pair with aiLabel." }\n      },\n      "allOf": [\n        {\n          "not": { "required": ["staticValue", "formulaRequirement"] }\n        }\n      ]\n    },\n    "group": {\n      "type": "object",\n      "additionalProperties": false,\n      "required": ["logic", "conditions"],\n      "properties": {\n        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between this group\'s direct leaf conditions." },\n        "conditions": { "type": "array", "minItems": 1, "maxItems": 50, "items": { "$ref": "#/$defs/leaf" } }\n      }\n    }\n  }\n}'])));
var _c;
var sourceSchema = String.raw(_c || (_c = __template(['{"type":"object","additionalProperties":false,"required":["listId","fields"],"description":"Trusted source identity and fields supplied by the user or task. Takes precedence over target bindings and is used without source verification or a host metadata lookup. Preserve exact FieldName and rules. Type is optional: standard TextN, DatetimeN, DecimalN, BigintN, BitN and system FieldNames determine the storage type. Preserve an explicitly supplied control type; do not ask for type when FieldName determines storage type.","properties":{"listId":{"type":"string","minLength":1},"fields":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["fieldName","rules"],"properties":{"fieldName":{"type":"string","minLength":1},"internalName":{"type":"string"},"displayName":{"type":"string"},"type":{"type":"string","minLength":1},"rules":{"type":"object"}}}}}}'])));
var _d;
var anyOfSchema = String.raw(_d || (_d = __template(['[{"required":["configuration"]},{"required":["path","requirement"]},{"required":["alias","requirement"]}]'])));

// dist/runtime/native-form-context.js
var ns2 = "Akmii.AIBuilder.Engine.Context.";
var element2 = { kind: "json-element" };
var optionalElement = { kind: "json-element", nullable: true };
var string3 = { kind: "string" };
var hashDictionary = { kind: "dictionary", value: string3, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
var formulaDictionary = { kind: "dictionary", value: nativeControlFormulaArtifactJsonType, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
var requirementsType = function(name, reserved) {
  return { kind: "object", name: ns2 + name, constructorParameters: true, members: [
    { name: "FormIntent", type: element2 },
    // Preserve nested Scope/Frame deserialization through the unique SDK metadata.
    { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
    ...reserved ? [{ name: "ReservedFormId", type: string3, constructorParameter: false }] : []
  ] };
};
var stateType = function(name, formulas) {
  return { kind: "object", name: ns2 + name, members: [
    { name: "Definition", type: optionalElement },
    { name: "AppliedChildArtifacts", type: hashDictionary, defaultValue: /* @__PURE__ */ new Map() },
    ...formulas ? [{ name: "PendingFormulaArtifacts", type: formulaDictionary, defaultValue: /* @__PURE__ */ new Map() }] : []
  ] };
};
var workflowStateType = stateType("WorkflowFormAgentState", false);
var listStateType = stateType("ListFormAgentState", true);
var NativeWorkflowFormAgentRequirements = class {
  FormIntent;
  ContextScope;
  ReservedFormId;
  constructor(FormIntent, ContextScope = emptyNativeContextScope, ReservedFormId = null) {
    this.FormIntent = FormIntent;
    this.ContextScope = ContextScope;
    this.ReservedFormId = ReservedFormId;
  }
};
var NativeListFormAgentRequirements = class {
  FormIntent;
  ContextScope;
  constructor(FormIntent, ContextScope = emptyNativeContextScope) {
    this.FormIntent = FormIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowFormAgentState = class _NativeWorkflowFormAgentState {
  Definition;
  AppliedChildArtifacts;
  constructor(values = {}) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string3) : values.AppliedChildArtifacts;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowFormAgentState({ ...this, Definition: definition });
  }
};
var NativeListFormAgentState = class _NativeListFormAgentState {
  Definition;
  AppliedChildArtifacts;
  PendingFormulaArtifacts;
  constructor(values = {}) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string3) : values.AppliedChildArtifacts;
    this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === void 0 ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
  }
  WithDefinition(definition) {
    return new _NativeListFormAgentState({ ...this, Definition: definition.clone() });
  }
};
function createNativeWorkflowFormRequirementsType() {
  const type3 = requirementsType("WorkflowFormAgentRequirements", true);
  return {
    name: "WorkflowFormAgentRequirements",
    is: function(value) {
      return value instanceof NativeWorkflowFormAgentRequirements;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope, ReservedFormId: value.ReservedFormId }, type3, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, type3, "context");
      return value === null ? null : new NativeWorkflowFormAgentRequirements(value.FormIntent, value.ContextScope, value.ReservedFormId);
    }
  };
}
function createNativeListFormRequirementsType() {
  const type3 = requirementsType("ListFormAgentRequirements", false);
  return {
    name: "ListFormAgentRequirements",
    is: function(value) {
      return value instanceof NativeListFormAgentRequirements;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope }, type3, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, type3, "context");
      return value === null ? null : new NativeListFormAgentRequirements(value.FormIntent, value.ContextScope);
    }
  };
}
var nativeWorkflowFormStateType = {
  name: "WorkflowFormAgentState",
  is: function(value) {
    return value instanceof NativeWorkflowFormAgentState;
  },
  serialize: function(value) {
    return serializeNativeJson({ Definition: value.Definition, AppliedChildArtifacts: value.AppliedChildArtifacts }, workflowStateType, "context");
  },
  deserialize(json25) {
    const value = deserializeNativeJson(json25, workflowStateType, "context");
    return value === null ? null : new NativeWorkflowFormAgentState(value);
  }
};
var nativeListFormStateType = {
  name: "ListFormAgentState",
  is: function(value) {
    return value instanceof NativeListFormAgentState;
  },
  serialize: function(value) {
    return serializeNativeJson({
      Definition: value.Definition,
      AppliedChildArtifacts: value.AppliedChildArtifacts,
      PendingFormulaArtifacts: value.PendingFormulaArtifacts
    }, listStateType, "context");
  },
  deserialize(json25) {
    const value = deserializeNativeJson(json25, listStateType, "context");
    return value === null ? null : new NativeListFormAgentState(value);
  }
};
var NativeWorkflowFormAgentContext = class _NativeWorkflowFormAgentContext extends NativeAgentContextRuntime {
  Bindings;
  static FrameKind = "workflow.form";
  AgentType = "WorkflowFormAgent";
  constructor(execution, requirements2, state2, Bindings) {
    super(execution, requirements2, state2, createNativeWorkflowFormRequirementsType(), nativeWorkflowFormStateType, Bindings.JsonDomHashContext);
    this.Bindings = Bindings;
  }
  static CreateRegistration(bindings) {
    var _this = this;
    return NativeAgentContextRegistrationRuntime.Create("WorkflowFormAgent", function(execution, requirements2, state2) {
      return new _NativeWorkflowFormAgentContext(execution, requirements2, state2, bindings);
    }, NativeWorkflowFormAgentState, {
      requirementsType: createNativeWorkflowFormRequirementsType(),
      stateType: nativeWorkflowFormStateType,
      getRuntimeTypeName: function(value) {
        return bindings.GetRuntimeTypeName(value);
      },
      childRequirementsFactory: function(creation) {
        return _this.CreateChildRequirements(creation, bindings);
      },
      stateContextIs: function(context2) {
        return context2 instanceof _NativeWorkflowFormAgentContext;
      },
      artifactSource: NativeAgentArtifactSource.ContextStateDefinition
    });
  }
  static CreateChildRequirements(creation, bindings) {
    const designer = bindings.DesignerContextType.is(creation.ParentContext);
    const intent = designer ? new NativeJsonElement(creation.Task.TaskInput) : resolveNativeWorkflowDelegatedIntent(creation);
    let requirements2 = this.CreateRequirements(intent, appendNativeContextFrames(bindings.Workflow.InheritScope(creation), creation.AdditionalContextFrames), creation.TargetObjectKey);
    if (designer && intent.tryGetProperty("operation")?.getString() === "create") {
      const reservedId = creation.TargetObjectKey ?? nativeExecutionStateError("Designer Form creation requires a reserved target identity.");
      if (isBuilderWhitespace(reservedId) || intent.tryGetProperty("id")?.getString() !== reservedId)
        nativeExecutionStateError("Designer Form creation intent must match the reserved target identity.");
      requirements2 = new NativeWorkflowFormAgentRequirements(requirements2.FormIntent, requirements2.ContextScope, reservedId);
    }
    return requirements2;
  }
  static CreateRootRequirements(workflow, intent, bindings) {
    return this.CreateRequirements(intent, bindings.CreateRootWorkflowScope(workflow));
  }
  static CreateRequirements(intent, parentScope, targetObjectKey = null) {
    const value = tryCreateNativeWorkflowFormContextFrame(intent), frame2 = createNativeContextFrame(this.FrameKind, value === null ? targetObjectKey : value.Id);
    return new NativeWorkflowFormAgentRequirements(intent, replaceOrAppendNativeContextFrame(parentScope, value === null ? frame2 : { ...frame2, Data: new NativeJsonElement(writeNativeWorkflowFormContextFrame(value), { maxDepth: 224 }) }));
  }
  static GetRequiredFrame(scope2) {
    nativeChildNotNull(scope2, "scope");
    const frame2 = lastFrame(scope2, this.FrameKind);
    return (frame2?.Data === null || frame2 === void 0 ? null : readNativeWorkflowFormContextFrame(frame2.Data.getRawText())) ?? nativeExecutionStateError("Workflow Form Context Scope must contain a typed form Frame.");
  }
};
function lastFrame(scope2, kind) {
  const frames = scopeFrames(scope2);
  for (let index = frames.length - 1; index >= 0; index--) {
    const frame2 = frames[index];
    if (frameKind(frame2) === kind)
      return frame2;
  }
  return void 0;
}
function scopeFrames(scope2) {
  if (scope2 === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  nativeChildNotNull(scope2.Frames, "source");
  return scope2.Frames;
}
function frameKind(frame2) {
  if (frame2 === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  return frame2.Kind;
}
function listInput(input2) {
  if (isBuilderWhitespace(input2))
    return new NativeJsonElement("{}");
  try {
    return new NativeJsonElement(input2).clone();
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    const wrapped = new NativeChildRuntimeError("ArgumentException", "ListFormAgent task input must be valid JSON.");
    Object.defineProperty(wrapped, "cause", { value: error2 });
    throw wrapped;
  }
}
function optionalString(source3, name) {
  const property = source3.valueKind === "Object" ? source3.tryGetProperty(name) : void 0;
  const text6 = property?.valueKind === "String" ? property.getString() : null;
  return text6 === null || isBuilderWhitespace(text6) ? null : trimBuilderWhitespace(text6);
}
function idReferences(definition, name) {
  const values = definition?.valueKind === "Object" ? definition.tryGetProperty(name) : void 0;
  if (values?.valueKind !== "Array")
    return [];
  const references = [];
  for (const value of values.enumerateArray()) {
    const id2 = value.valueKind === "Object" ? value.tryGetProperty("id") : void 0;
    if (id2?.valueKind === "String" && !isBuilderWhitespace(id2.getString()))
      references.push({ Id: id2.getString() });
  }
  return references;
}
function actions2(definition) {
  const values = definition?.valueKind === "Object" ? definition.tryGetProperty("actions") : void 0;
  if (values?.valueKind !== "Array")
    return [];
  const result = [];
  for (const value of values.enumerateArray()) {
    const id2 = optionalString(value, "id");
    if (id2 === null)
      continue;
    const name = optionalString(value, "name");
    if (name !== null)
      result.push({ Id: id2, Name: name });
  }
  return result;
}
function isNativeListFormUpdate(agentType, intent) {
  const operation4 = intent.valueKind === "Object" ? intent.tryGetProperty("operation") : void 0;
  return agentType === "ListFormAgent" && operation4?.valueKind === "String" && trimBuilderWhitespace(operation4.getString() ?? "") === "update";
}
var NativeListFormAgentContext = class _NativeListFormAgentContext extends NativeAgentContextRuntime {
  Bindings;
  AgentType;
  static FrameKind = "datalist.form";
  constructor(execution, requirements2, state2, Bindings, AgentType = "ListFormAgent") {
    super(execution, requirements2, state2, createNativeListFormRequirementsType(), nativeListFormStateType, Bindings.JsonDomHashContext);
    this.Bindings = Bindings;
    this.AgentType = AgentType;
  }
  get Variables() {
    return { TempVars: idReferences(this.State.Definition, "tempVars"), Filter: idReferences(this.State.Definition, "filterVars") };
  }
  get Actions() {
    return actions2(this.State.Definition);
  }
  BuildModelInstructions(snapshot) {
    const instructions = super.BuildModelInstructions(snapshot);
    if (!isNativeListFormUpdate(this.AgentType, this.Requirements.FormIntent))
      return instructions;
    let root = this.State.Definition;
    if (root?.valueKind === "Object") {
      const wrapped = root.tryGetProperty("formDef");
      const lower = root.tryGetProperty("formdef");
      if (wrapped?.valueKind === "Object")
        root = wrapped;
      else if (lower?.valueKind === "Object")
        root = lower;
    }
    const children = root?.valueKind === "Object" ? root.tryGetProperty("children") : void 0;
    const suffix = children?.valueKind !== "Array" ? "unavailable (no loaded children array). Do not initialize or overwrite the target Form." : [...children.enumerateArray()].length === 0 ? "loaded and empty. The target Form exists and has no controls to move." : "loaded with existing controls.";
    return instructions + "\n\nCurrent Form layout: " + suffix;
  }
  static CreateRegistration(bindings, agentType = "ListFormAgent") {
    var _this = this;
    return NativeAgentContextRegistrationRuntime.Create(agentType, function(execution, requirements2, state2) {
      return new _NativeListFormAgentContext(execution, requirements2, state2, bindings, agentType);
    }, NativeListFormAgentState, {
      requirementsType: createNativeListFormRequirementsType(),
      stateType: nativeListFormStateType,
      getRuntimeTypeName: function(value) {
        return bindings.GetRuntimeTypeName(value);
      },
      rootRequirementsFactory: function(task) {
        return _this.CreateRootRequirements(task);
      },
      childRequirementsFactory: function(creation) {
        return _this.CreateChildRequirements(creation, bindings);
      },
      stateContextIs: function(context2) {
        return context2 instanceof _NativeListFormAgentContext;
      },
      artifactSource: NativeAgentArtifactSource.ContextStateDefinition
    });
  }
  static CreatePublicFormRegistration(bindings) {
    return this.CreateRegistration(bindings, "PublicFormFormAgent");
  }
  static CreateRootRequirements(task) {
    const source3 = listInput(task.TaskInput), supplied = source3.tryGetProperty("intent");
    const intent = supplied?.valueKind === "Object" ? supplied.clone() : source3.clone();
    const frames = source3.tryGetProperty("Frames") ?? source3.tryGetProperty("contextFrames");
    if (frames === void 0)
      return new NativeListFormAgentRequirements(intent);
    if (frames.valueKind !== "Array")
      throw new NativeChildRuntimeError("ArgumentException", "ListFormAgent contextFrames must be an array.");
    const values = [...frames.enumerateArray()].map(function(frame2) {
      return readNativeContextFrame(frame2.getRawText()) ?? (function() {
        throw new NativeChildRuntimeError("ArgumentException", "ListFormAgent context frame is invalid.");
      })();
    });
    return new NativeListFormAgentRequirements(intent, { Frames: values });
  }
  static CreateChildRequirements(creation, bindings) {
    const taskIntent = listInput(creation.Task.TaskInput), operation4 = taskIntent.valueKind === "Object" ? taskIntent.tryGetProperty("operation") : void 0;
    const intent = operation4?.valueKind === "String" ? taskIntent : creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey) ? creation.PlanDetails.clone() : taskIntent;
    const scoped2 = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject);
    let scope2 = scoped2 === null ? emptyNativeContextScope : scoped2.ContextScope;
    if (bindings.List.ContextType.is(creation.ParentContext))
      scope2 = bindings.List.InheritScope(creation);
    else if (bindings.PortalContextType.is(creation.ParentContext)) {
      const user = bindings.GetPortalUser(creation.ParentContext);
      if (user?.List == null)
        nativeExecutionStateError("PortalUser must be initialized before form delegation.");
      scope2 = replaceOrAppendNativeContextFrame(scope2, bindings.CreatePortalUserListFrame({ ListInfo: user.List, Fields: user.Fields, Layouts: user.Layouts, Forms: user.Forms }));
    } else if (creation.ParentContext instanceof _NativeListFormAgentContext)
      scope2 = creation.ParentContext.CreateCurrentFrame(scope2);
    if (scopeFrames(scope2).every(function(frame2) {
      return frameKind(frame2) !== "datalist";
    }))
      nativeExecutionStateError("ListFormAgent must inherit a datalist Context Frame.");
    return new NativeListFormAgentRequirements(intent, appendNativeContextFrames(scope2, creation.AdditionalContextFrames));
  }
  CreateCurrentFrame(scope2) {
    const formId = lastFrame(this.Requirements.ContextScope, _NativeListFormAgentContext.FrameKind)?.ObjectKey ?? optionalString(this.Requirements.FormIntent, "formId");
    const frame2 = createNativeContextFrame(_NativeListFormAgentContext.FrameKind, formId);
    return this.AddOrReplaceCurrentFrame(scope2, { ...frame2, Data: new NativeJsonElement(this.Bindings.ListFormFrameType.serialize({ Variables: this.Variables, Actions: this.Actions }), { maxDepth: 224 }) });
  }
  static CreateFrameForDefinition(formId, definition, bindings) {
    const frame2 = createNativeContextFrame(this.FrameKind, formId);
    return { ...frame2, Data: new NativeJsonElement(bindings.ListFormFrameType.serialize({ Variables: { TempVars: idReferences(definition, "tempVars"), Filter: idReferences(definition, "filterVars") }, Actions: actions2(definition) }), { maxDepth: 224 }) };
  }
  AddOrReplaceCurrentFrame(scope2, frame2) {
    const frames = [...scopeFrames(scope2)];
    const index = frames.findIndex(function(value) {
      return frameKind(value) === _NativeListFormAgentContext.FrameKind;
    });
    if (index < 0)
      return appendNativeContextFrame(scope2, frame2);
    frames[index] = frame2;
    return { ...scope2, Frames: frames };
  }
  static GetRequiredFrame(scope2, bindings) {
    nativeChildNotNull(scope2, "scope");
    const frame2 = lastFrame(scope2, this.FrameKind);
    return (frame2?.Data === null || frame2 === void 0 ? null : bindings.ListFormFrameType.deserialize(frame2.Data.getRawText())) ?? nativeExecutionStateError("Data List Form Context Scope must contain a typed datalist.form Frame.");
  }
  static GetRequiredDataList(scope2, bindings) {
    return bindings.GetRequiredDataList(scope2);
  }
};

// dist/runtime/native-sample-json-id-regenerator.js
import { randomUUID as randomUUID19 } from "node:crypto";
var NativeSampleJsonIdRegenerator = class {
  static CreateId() {
    return randomUUID19();
  }
  static RegenerateIds(sample) {
    if (sample instanceof NativeJsonDomObject) {
      if (sample.containsKey("id") && !sample.containsKey("exprType"))
        sample.set("id", NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
      for (const [, value] of [...sample])
        this.RegenerateIds(value);
    } else if (sample instanceof NativeJsonDomArray) {
      for (const child3 of sample)
        this.RegenerateIds(child3);
    }
  }
  static RegenerateControlIds(control) {
    if (control instanceof NativeJsonDomArray) {
      for (const child3 of control)
        this.RegenerateControlIds(child3);
      return;
    }
    if (!(control instanceof NativeJsonDomObject))
      return;
    control.set("id", NativeJsonDomValue.create(this.CreateId(), nativeJsonDomTypes.string));
    const children = control.get("children");
    if (children instanceof NativeJsonDomArray)
      for (const child3 of children)
        this.RegenerateControlIds(child3);
  }
};

// dist/runtime/native-formula-context.js
var ns3 = "Akmii.AIBuilder.Engine.Context.";
var string4 = { kind: "string" };
var element3 = { kind: "json-element", nullable: true };
var requirementsReadType = { kind: "object", name: ns3 + "WorkflowFormulaAgentRequirements", constructorParameters: true, members: [
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
  { name: "ExistingFormula", type: element3, constructorParameter: false }
] };
var requirementsWriteType = { ...requirementsReadType, members: [...requirementsReadType.members, { name: "Operation", type: string4 }] };
var stateType2 = { kind: "object", name: ns3 + "WorkflowFormulaAgentState", members: [
  { name: "Definition", type: element3 },
  { name: "IsSubmitted", type: { kind: "boolean" } },
  { name: "LoadedFunctions", type: { kind: "array", element: string4 }, defaultValue: [] },
  { name: "LoadedSamples", type: { kind: "array", element: string4 }, defaultValue: [] }
] };
var invocationType = {
  kind: "object",
  name: ns3 + "AIWorkflowFormulaInvocationContextFrame",
  constructorParameters: true,
  members: ["NodeType", "Path", "FormulaSurface"].map(function(name) {
    return { name, jsonName: name[0].toLowerCase() + name.slice(1), type: string4 };
  })
};
function normalizeNativeWorkflowFormulaScope(scope2) {
  if (scope2 === "form")
    return "workflow.form";
  if (scope2 === "list")
    return "list.field";
  if (["workflow", "workflow.form", "list.field", "list.form", "list.workflow", "akagent", "datareport", "dashboard", "list.workflow.form"].includes(scope2))
    return scope2;
  return nativeChildArgument("Formula scope must be 'workflow', 'workflow.form', 'list.field', 'list.form', 'list.workflow', 'list.workflow.form', 'akagent', 'datareport', or 'dashboard'.", "scope");
}
function parseNativeWorkflowFormulaIntent(source3) {
  const invalid2 = function(message) {
    return nativeChildArgument(message, "source");
  };
  const optional = function(value, name) {
    const property = value.tryGetProperty(name);
    if (property === void 0)
      return null;
    if (property.valueKind !== "String" || isBuilderWhitespace(property.getString() ?? ""))
      invalid2("Formula intent property '" + name + "' must be a non-empty string.");
    return property.getString();
  };
  const required3 = function(value, name) {
    return optional(value, name) ?? invalid2("Formula intent property '" + name + "' must be a non-empty string.");
  };
  if (source3.valueKind !== "Object")
    invalid2("Formula intent must be a JSON object.");
  const scope2 = normalizeNativeWorkflowFormulaScope(required3(source3, "scope")), expected = required3(source3, "expectedValueType");
  const insertion = source3.tryGetProperty("insertionContext");
  if (insertion !== void 0 && insertion.valueKind !== "Object")
    invalid2("Formula intent insertionContext must be an object.");
  const insertionContext = insertion?.clone() ?? null;
  const references = source3.tryGetProperty("references");
  if (references?.valueKind !== "Array")
    invalid2("Formula intent references must be an array.");
  const items2 = [];
  for (const reference2 of references.enumerateArray()) {
    if (reference2.valueKind !== "Object")
      invalid2("Each Formula intent reference must be an object.");
    if (required3(reference2, "type") !== "expr")
      invalid2("Each Formula intent reference type must be 'expr'.");
    const key = optional(reference2, "key"), ctx = optional(reference2, "ctx");
    const unexpected = [...reference2.enumerateObject()].find(function(property) {
      return !["type", "exprType", "valueType", "id", "name", "key", "ctx"].includes(property.name);
    });
    if (unexpected !== void 0)
      invalid2("Formula intent reference property '" + unexpected.name + "' is not supported.");
    items2.push({
      ExprType: required3(reference2, "exprType"),
      ValueType: required3(reference2, "valueType"),
      Id: required3(reference2, "id"),
      Name: required3(reference2, "name"),
      Key: key,
      Ctx: ctx
    });
  }
  return { Scope: scope2, ExpectedValueType: expected, InsertionContext: insertionContext, References: items2 };
}

// dist/runtime/native-direct-formula.js
var nativeDirectFormulaEventPaths = Object.freeze(["source.kind", "source.id", "source.fieldId"]);

// dist/runtime/native-specialized-control-state.js
var ns4 = "Akmii.AIBuilder.Engine.Context.";
var string5 = { kind: "string" };
var element4 = { kind: "json-element", nullable: true };
var dictionary3 = function(value) {
  return { kind: "dictionary", value, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
};
var sceneSlot = {
  kind: "object",
  name: ns4 + "WorkflowCollectionSceneSlot",
  constructorParameters: true,
  members: [{ name: "NvLabel", type: string5 }, { name: "Type", type: string5 }]
};
var nativeWorkflowCollectionSampleSelectionJsonType = {
  kind: "object",
  name: ns4 + "WorkflowCollectionSampleSelection",
  constructorParameters: true,
  members: [
    { name: "SampleId", type: string5 },
    { name: "SampleFile", type: string5 },
    { name: "RootType", type: string5 },
    { name: "PrimaryCollectionNodeId", type: string5 },
    { name: "FallbackUsed", type: { kind: "boolean" } },
    { name: "RequestedCapabilities", type: { kind: "array", element: string5 }, constructorParameter: false, defaultValue: [] },
    { name: "SceneSlots", type: dictionary3(sceneSlot), constructorParameter: false, defaultValue: /* @__PURE__ */ new Map() }
  ]
};
function requirementsType2(name) {
  return { kind: "object", name: ns4 + name, constructorParameters: true, members: [
    { name: "ControlIntent", type: { kind: "json-element" } },
    { name: "ContextScope", type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } }
  ] };
}
function stateType3(name, extra = []) {
  return {
    kind: "object",
    name: ns4 + name,
    members: [
      { name: "Definition", type: element4 },
      ...extra,
      { name: "AppliedChildArtifacts", type: dictionary3(string5), defaultValue: /* @__PURE__ */ new Map() },
      { name: "PendingFormulaArtifacts", type: dictionary3(nativeControlFormulaArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() }
    ]
  };
}
var NativeSpecializedControlStateBase = class {
  Definition;
  AppliedChildArtifacts;
  PendingFormulaArtifacts;
  constructor(values) {
    this.Definition = values.Definition === void 0 ? null : values.Definition;
    this.AppliedChildArtifacts = values.AppliedChildArtifacts === void 0 ? new NativeJsonDictionary(string5) : values.AppliedChildArtifacts;
    this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === void 0 ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
  }
};
function createRequirementsCodec(name, ctor) {
  const descriptor = requirementsType2(name);
  return {
    name,
    is: function(value) {
      return value instanceof ctor;
    },
    scopedRequirements: function(value) {
      return value;
    },
    serialize: function(value) {
      return serializeNativeJson({ ControlIntent: value.ControlIntent, ContextScope: value.ContextScope }, descriptor, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, descriptor, "context");
      return value === null ? null : new ctor(value.ControlIntent, value.ContextScope);
    }
  };
}
function createStateCodec(name, descriptor, ctor) {
  return {
    name,
    is: function(value) {
      return value instanceof ctor;
    },
    serialize: function(value) {
      return serializeNativeJson(value, descriptor, "context");
    },
    deserialize(json25) {
      const value = deserializeNativeJson(json25, descriptor, "context");
      return value === null ? null : new ctor(value);
    }
  };
}
var NativeWorkflowTableControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowTableControlAgentState = class _NativeWorkflowTableControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeWorkflowTableControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowTableControlRequirementsType = createRequirementsCodec("WorkflowTableControlAgentRequirements", NativeWorkflowTableControlAgentRequirements);
var nativeWorkflowTableControlStateType = createStateCodec("WorkflowTableControlAgentState", stateType3("WorkflowTableControlAgentState"), NativeWorkflowTableControlAgentState);
var NativeWorkflowKanbanControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowKanbanControlAgentState = class _NativeWorkflowKanbanControlAgentState extends NativeSpecializedControlStateBase {
  ResolvedDataSource;
  ResolvedFields;
  constructor(values = {}) {
    super(values);
    this.ResolvedDataSource = values.ResolvedDataSource === void 0 ? null : values.ResolvedDataSource;
    this.ResolvedFields = values.ResolvedFields === void 0 ? null : values.ResolvedFields;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowKanbanControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowKanbanControlRequirementsType = createRequirementsCodec("WorkflowKanbanControlAgentRequirements", NativeWorkflowKanbanControlAgentRequirements);
var nativeWorkflowKanbanControlStateType = createStateCodec("WorkflowKanbanControlAgentState", stateType3("WorkflowKanbanControlAgentState", [{ name: "ResolvedDataSource", type: element4 }, { name: "ResolvedFields", type: element4 }]), NativeWorkflowKanbanControlAgentState);
var NativeWorkflowGanttControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowGanttControlAgentState = class _NativeWorkflowGanttControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeWorkflowGanttControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowGanttControlRequirementsType = createRequirementsCodec("WorkflowGanttControlAgentRequirements", NativeWorkflowGanttControlAgentRequirements);
var nativeWorkflowGanttControlStateType = createStateCodec("WorkflowGanttControlAgentState", stateType3("WorkflowGanttControlAgentState"), NativeWorkflowGanttControlAgentState);
var NativeWorkflowCollectionControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowCollectionControlAgentState = class _NativeWorkflowCollectionControlAgentState extends NativeSpecializedControlStateBase {
  SelectedSample;
  CardTemplateBodyReplaced;
  constructor(values = {}) {
    super(values);
    this.SelectedSample = values.SelectedSample === void 0 ? null : values.SelectedSample;
    this.CardTemplateBodyReplaced = values.CardTemplateBodyReplaced ?? false;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowCollectionControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowCollectionControlRequirementsType = createRequirementsCodec("WorkflowCollectionControlAgentRequirements", NativeWorkflowCollectionControlAgentRequirements);
var nativeWorkflowCollectionControlStateType = createStateCodec("WorkflowCollectionControlAgentState", stateType3("WorkflowCollectionControlAgentState", [{ name: "SelectedSample", type: nativeWorkflowCollectionSampleSelectionJsonType }, { name: "CardTemplateBodyReplaced", type: { kind: "boolean" } }]), NativeWorkflowCollectionControlAgentState);
var NativeWorkflowSublistControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeWorkflowSublistControlAgentState = class _NativeWorkflowSublistControlAgentState extends NativeSpecializedControlStateBase {
  OperationColumnIds;
  constructor(values = {}) {
    super(values);
    this.OperationColumnIds = values.OperationColumnIds === void 0 ? [] : values.OperationColumnIds;
  }
  WithDefinition(definition) {
    return new _NativeWorkflowSublistControlAgentState({ ...this, Definition: definition });
  }
};
var nativeWorkflowSublistControlRequirementsType = createRequirementsCodec("WorkflowSublistControlAgentRequirements", NativeWorkflowSublistControlAgentRequirements);
var nativeWorkflowSublistControlStateType = createStateCodec("WorkflowSublistControlAgentState", stateType3("WorkflowSublistControlAgentState", [{ name: "OperationColumnIds", type: { kind: "array", element: string5 }, defaultValue: [] }]), NativeWorkflowSublistControlAgentState);
var NativeDashboardAnalyticsControlAgentRequirements = class {
  ControlIntent;
  ContextScope;
  constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
    this.ControlIntent = ControlIntent;
    this.ContextScope = ContextScope;
  }
};
var NativeDashboardAnalyticsControlAgentState = class _NativeDashboardAnalyticsControlAgentState extends NativeSpecializedControlStateBase {
  constructor(values = {}) {
    super(values);
  }
  WithDefinition(definition) {
    return new _NativeDashboardAnalyticsControlAgentState({ ...this, Definition: definition.clone() });
  }
};
var nativeDashboardAnalyticsControlRequirementsType = createRequirementsCodec("DashboardAnalyticsControlAgentRequirements", NativeDashboardAnalyticsControlAgentRequirements);
var nativeDashboardAnalyticsControlStateType = createStateCodec("DashboardAnalyticsControlAgentState", stateType3("DashboardAnalyticsControlAgentState"), NativeDashboardAnalyticsControlAgentState);

// dist/runtime/native-control-context.js
var ns5 = "Akmii.AIBuilder.Engine.Context.";
var string6 = { kind: "string" };
var requirementsJsonType2 = { kind: "object", name: ns5 + "WorkflowControlAgentRequirements", constructorParameters: true, members: [
  { name: "ControlIntent", type: { kind: "json-element" } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } }
] };
var dictionary4 = function(value) {
  return { kind: "dictionary", value, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" };
};
var stateJsonType = { kind: "object", name: ns5 + "WorkflowControlAgentState", members: [
  { name: "Definition", type: { kind: "json-element", nullable: true } },
  { name: "AppliedChildArtifacts", type: dictionary4(string6), defaultValue: /* @__PURE__ */ new Map() },
  { name: "PendingFormulaArtifacts", type: dictionary4(nativeControlFormulaArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() },
  { name: "PendingExpressionArtifacts", type: dictionary4(nativeControlExpressionArtifactJsonType), defaultValue: /* @__PURE__ */ new Map() }
] };

// dist/runtime/native-list-context.js
function createNativeListFrame(definition) {
  return createNativeContextFrame("datalist", nativeListObject(nativeListObject(definition).ListInfo).ListId, { value: nativeListAgentFrameFromDefinition(definition), type: frame });
}

// dist/runtime/native-form-control-query.js
function readNativeFormContextDefinition(bindings, operation4) {
  const state2 = bindings.StateFromObject(bindings.AgentContext.Current.StateObject);
  if (state2 === null)
    throw new NativeChildRuntimeError("InvalidOperationException", "Agent '".concat(bindings.AgentContext.Current.AgentType, "' does not expose a Form definition state."));
  const definition = state2.Definition;
  if (definition === null)
    throw new NativeChildRuntimeError("InvalidOperationException", "Form definition must be initialized before ".concat(operation4, "."));
  return definition;
}
function readNativeFormDefinitionForContext(bindings, owner, operation4 = "this operation") {
  return readNativeFormDefinition(readNativeFormContextDefinition(bindings, operation4), owner, bindings.JsonDomHashContext);
}

// dist/runtime/native-standard-views.js
var element5 = { kind: "json-element" };
var string7 = { kind: "string" };
var int323 = { kind: "int32" };
var boolean2 = { kind: "boolean" };
var emptyArray = { kind: "array", element: { kind: "object", name: "System.Object", members: [] } };
var member2 = function(name, type3) {
  return { name, type: type3 };
};
var object3 = function(name, members) {
  return { kind: "object", name, members };
};
var grid = object3("ListCreateStandardViews.Grid", [member2("layout", element5), ...["sort", "query", "filter"].map(function(name) {
  return member2(name, emptyArray);
})]);
var news = object3("ListCreateStandardViews.News", [
  member2("Columns", int323),
  member2("Records", int323),
  member2("TitleField", string7),
  member2("SummaryField", string7),
  member2("ImageSetting", object3("ListCreateStandardViews.ImageSetting", [member2("Position", string7), member2("Ratio", { kind: "double" }), member2("width", int323)])),
  member2("SummaryLength", int323),
  member2("OtherField", { kind: "array", element: string7 }),
  member2("OtherFieldSplit", string7),
  ...["Sort", "query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var calendar = object3("ListCreateStandardViews.Calendar", [
  member2("Scope", int323),
  member2("Columns", object3("ListCreateStandardViews.CalendarColumns", ["StartTime", "EndTime", "Title", "Description"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("DefaultColor", object3("ListCreateStandardViews.CalendarColor", ["background", "color"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("Hidden", boolean2),
  ...["ExternalSetting", "query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var timeline = object3("ListCreateStandardViews.Timeline", [
  member2("Scope", int323),
  member2("Columns", object3("ListCreateStandardViews.TimelineColumns", ["DateTime", "Title", "Description"].map(function(name) {
    return member2(name, string7);
  }))),
  member2("DefaultColor", string7),
  ...["query", "Filter"].map(function(name) {
    return member2(name, emptyArray);
  })
]);
var gantt = object3("ListCreateStandardViews.Gantt", [...["Scope", "TaskNameField", "StartDateField", "EndDateField"].map(function(name) {
  return member2(name, string7);
}), ...["Sort", "query", "Filter"].map(function(name) {
  return member2(name, emptyArray);
})]);
var galleryExt = object3("ListCreateStandardViews.GalleryExt1", [
  member2("Url", string7),
  member2("TitleField", object3("ListCreateStandardViews.TitleField", ["DisplayName", "FieldName", "FieldID"].map(function(name) {
    return member2(name, string7);
  })))
]);
var ext = object3("ListCreateStandardViews.Ext1", [member2("Url", string7)]);

// dist/runtime/native-specialized-control-context.js
var ns6 = "Akmii.AIBuilder.Engine.Context.";
var dataSourceContext = {
  kind: "object",
  name: ns6 + "WorkflowSpecializedControlScope+ControlDataSourceContext",
  constructorParameters: true,
  members: [{ name: "DataSource", type: { kind: "json-element", nullable: true } }, { name: "Fields", type: { kind: "json-element", nullable: true } }]
};

// dist/runtime/native-layout-configure.js
var nativeLayoutConfigureParameters = [
  { Name: "operation", ClrType: "System.String", Description: null, Optional: false },
  { Name: "settings", ClrType: "System.Text.Json.JsonElement", Description: null, Optional: false },
  { Name: "type", ClrType: "System.Nullable<System.Int32>", Description: null, Optional: true, DefaultValue: null },
  ...["layoutId", "title"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  ...["isDefault", "isItemPerm"].map(function(Name) {
    return { Name, ClrType: "System.Nullable<System.Boolean>", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "read", ClrType: "System.Nullable<System.Text.Json.JsonElement>", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/native-layout-delegation.js
var intentType = { kind: "object", name: "DataListLayoutDelegationTool.Intent", members: [
  ...["operation", "requirement"].map(function(name) {
    return { name, type: { kind: "string" } };
  }),
  { name: "type", type: { kind: "int32", nullable: true } },
  ...["title", "layoutId"].map(function(name) {
    return { name, type: { kind: "string", nullable: true } };
  }),
  ...["targetDefault", "isDefault", "isItemPerm"].map(function(name) {
    return { name, type: { kind: "boolean", nullable: true } };
  })
] };

// dist/runtime/native-form-control-build-support.js
function invalidData(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function invalidOperation(message) {
  throw new NativeChildRuntimeError("InvalidOperationException", message);
}
function argument2(message) {
  throw new NativeChildRuntimeError("ArgumentException", message);
}
function nullReference2() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
var string8 = function(value) {
  return NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
};
function parseObject(content, message, hash2) {
  return NativeJsonDomNode.parse(content, void 0, {}, hash2)?.asObject() ?? invalidData(message);
}
var NativeFormControlBuildSupport = class _NativeFormControlBuildSupport {
  Bindings;
  static ControlSchemaDirectory = "schemas/control";
  static ControlSampleDirectory = "samples/control";
  static KeyControlsPath = "schemas/control/key-controls.json";
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  Object() {
    return new NativeJsonDomObject(void 0, void 0, this.Bindings.JsonDomHashContext);
  }
  async GetRequiredAsync(path, cancellationToken) {
    return await this.Bindings.ResourceCatalog.GetAsync(path, ["control"], cancellationToken) ?? invalidOperation("Required control resource '".concat(path, "' was not found."));
  }
  /** Original ControlToolSupport.LoadDefaultSampleAsync differs from FormControlBuildSupport's direct sample reader. */
  async LoadDefaultControlSampleAsync(type3, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    if (type3 === "toggle-panel") {
      const toggle = await this.LoadDefaultControlSampleAsync("toggle", cancellationToken), children = toggle.get("children")?.asArray();
      let panel = null;
      if (children !== void 0) {
        for (const child3 of children)
          if (child3 instanceof NativeJsonDomObject && child3.get("type")?.getValue(nativeJsonDomTypes.string) === "toggle-panel") {
            panel = child3;
            break;
          }
      }
      return panel === null ? invalidData("Toggle default sample must contain a toggle-panel template.") : panel.deepClone().asObject();
    }
    const document = await this.GetRequiredAsync("samples/control/".concat(type3, "/default.json"), cancellationToken);
    const sample = parseObject(document.Content, "Default sample '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    if (sample.get("type")?.getValue(nativeJsonDomTypes.string) !== type3)
      invalidData("Default sample '".concat(document.RelativePath, "' does not match control type '").concat(type3, "'."));
    return sample;
  }
  async LoadDefaultSampleAsync(type3, cancellationToken) {
    const path = "samples/control/".concat(type3, "/default.json"), document = await this.GetRequiredAsync(path, cancellationToken);
    return parseObject(document.Content, "Default sample '".concat(document.RelativePath, "' must contain a JSON object."), this.Bindings.JsonDomHashContext);
  }
  async LoadControlSampleAsync(type3, sampleName, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    if (sampleName === null || isBuilderWhitespace(sampleName) || sampleName.includes("/") || sampleName.includes("\\"))
      throw new NativeChildRuntimeError("ArgumentException", "A sample name must be a file name without a path. (Parameter 'sampleName')", null, "sampleName");
    const document = await this.GetRequiredAsync("samples/control/".concat(type3, "/").concat(sampleName, ".json"), cancellationToken);
    const sample = parseObject(document.Content, "Control sample '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    if (sample.get("type")?.getValue(nativeJsonDomTypes.string) !== type3)
      invalidData("Control sample '".concat(document.RelativePath, "' does not match control type '").concat(type3, "'."));
    return sample;
  }
  /** Complete generic original ControlToolSupport configuration readers. */
  async TryLoadControlConfigurationsAsync(type3, cancellationToken) {
    type3 = canonicalFormControlType(type3);
    validateNativeFormControlTypeName(type3);
    const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(type3, "/schema.json"), ["control"], cancellationToken);
    if (document === null)
      return null;
    const schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
    const types2 = schema.get("control_types")?.asArray() ?? invalidData("Control Schema '".concat(document.RelativePath, "' must contain control_types."));
    if (!nativeFormSchemaTypesContain(types2, type3))
      invalidData("Control Schema '".concat(document.RelativePath, "' does not declare '").concat(type3, "'."));
    return schema.get("configurations")?.asObject() ?? invalidData("Control Schema '".concat(document.RelativePath, "' must contain configurations."));
  }
  async LoadControlConfigurationsAsync(type3, cancellationToken) {
    return await this.TryLoadControlConfigurationsAsync(type3, cancellationToken) ?? invalidOperation("Required control resource 'schemas/control/".concat(type3, "/schema.json' was not found."));
  }
  async LoadTogglePanelSchemaAsync(cancellationToken) {
    const configurations = await this.LoadControlConfigurationsAsync("toggle", cancellationToken);
    const description2 = configurations.get("children")?.get("description")?.getValue(nativeJsonDomTypes.string) ?? invalidData("Toggle Schema must declare its inline toggle-panel definition.");
    const properties2 = NativeJsonDomNode.parse(description2, void 0, {}, this.Bindings.JsonDomHashContext)?.get("items")?.get("properties")?.asObject() ?? invalidData("Toggle Schema must declare inline panel properties.");
    const result = this.Object();
    result.set("control_types", new NativeJsonDomArray([string8("toggle-panel")]));
    result.set("configurations", properties2.deepClone());
    return result;
  }
  /** Entire original ControlToolSupport.LoadContractAsync, using its full eight-member contract. */
  async LoadControlToolContractAsync(type3, cancellationToken, includeAllProperties = false) {
    if (type3 === "toggle-panel")
      return await this.LoadTogglePanelControlToolContractAsync(cancellationToken);
    const configurations = await this.LoadControlConfigurationsAsync(type3, cancellationToken);
    return buildNativeControlToolContract(type3, configurations, includeAllProperties);
  }
  /** Entire original LoadTogglePanelContractAsync, reusing the sole inline-panel schema loader. */
  async LoadTogglePanelControlToolContractAsync(cancellationToken) {
    return buildNativeTogglePanelControlToolContract(await this.LoadTogglePanelSchemaAsync(cancellationToken));
  }
  async PrepareInitialControlAsync(controlType, cancellationToken, replacementControlId = null) {
    var _this = this;
    let control;
    if (replacementControlId === null && ["table-v2", "kanban", "gantt"].includes(controlType)) {
      control = this.Object();
      control.set("id", string8(NativeSampleJsonIdRegenerator.CreateId()));
      control.set("type", string8(controlType));
      control.set("label", string8(controlType === "table-v2" ? "Table" : controlType === "kanban" ? "Kanban" : "Gantt"));
      const attrs = this.Object();
      if (controlType === "kanban") {
        attrs.set("data", this.Object());
        attrs.set("actions", new NativeJsonDomArray());
      }
      if (controlType === "gantt") {
        const data3 = this.Object(), gantt2 = this.Object();
        gantt2.set("fields", this.Object());
        gantt2.set("atts", this.Object());
        data3.set("gantt", gantt2);
        attrs.set("data", data3);
      }
      control.set("attrs", attrs);
      if (controlType === "table-v2")
        control.set("children", new NativeJsonDomArray());
      else if (controlType === "kanban") {
        const node = function(type3) {
          const item = _this.Object();
          item.set("id", string8(NativeSampleJsonIdRegenerator.CreateId()));
          item.set("type", string8(type3));
          item.set("attrs", _this.Object());
          item.set("children", new NativeJsonDomArray());
          return item;
        };
        control.set("children", new NativeJsonDomArray([node("kanban-body"), node("kanban-footer")]));
      }
    } else {
      control = await this.LoadDefaultControlSampleAsync(controlType, cancellationToken);
      NativeSampleJsonIdRegenerator.RegenerateIds(control);
      if (control.get("binding")?.getValue(nativeJsonDomTypes.string)?.startsWith("__filter_") === true)
        control.set("binding", string8(""));
      applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
      if (replacementControlId !== null) {
        control.set("id", string8(replacementControlId));
        const extension = control.get("exts");
        if (extension instanceof NativeJsonDomObject)
          extension.set("i", string8(replacementControlId));
      }
    }
    if (controlType === "list") {
      const currentAttrs = control.get("attrs"), attrs = currentAttrs instanceof NativeJsonDomObject ? currentAttrs : this.Object();
      for (const name of ["list-fields", "list-variables", "actions"])
        attrs.set(name, new NativeJsonDomArray());
      control.set("attrs", attrs);
      control.set("binding", string8(""));
      control.set("children", new NativeJsonDomArray());
    }
    return publishNativeFormControlNode(control);
  }
  CreateControlAgentIntent(operation4, controlType, requirement) {
    const intent = this.Object();
    intent.set("operation", string8(operation4));
    intent.set("controlType", string8(controlType));
    intent.set("requirement", string8(requirement));
    return intent;
  }
  WorkflowVariables() {
    const current = this.Bindings.AgentContext.Current;
    return current instanceof NativeWorkflowFormAgentContext ? this.Bindings.ContextOperations.GetRequiredWorkflowFrame(current.Requirements.ContextScope).Variables : null;
  }
  /** Original ControlQueryFormulaSupport.CreateSortingBindingsFrame, retaining its root children lookup. */
  CreateSortingBindingsFrame(form) {
    const ids = [], root = NativeJsonDomNode.parse(form.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext);
    nativeFormTraverse(nativeFormDomView(root?.get("children") ?? null), function(value) {
      const control = nativeFormDomNode(value).asObject();
      if (control.get("type")?.toString() === "sorting-filters") {
        const binding = control.get("binding")?.toString();
        if (binding !== void 0 && binding.startsWith("__filter_")) {
          const list = control.get("attrs")?.get("sort_list");
          if (list instanceof NativeJsonDomArray && list.count > 0)
            ids.push(binding.slice(9));
        }
      }
      return { action: NativeFormTreeVisitAction.Continue };
    });
    return createNativeContextFrame("sorting-filter-bindings", null, { value: { VariableIds: ids }, type: nativeControlSortingProducerContextJsonType });
  }
  async PrepareControlAgentRequestAsync(controlType, intent, initialDefinition, cancellationToken, targetControlId = null, workflowVariables = null, styleParentType = null) {
    let frames = [];
    const analytics = isNativeFormAnalyticsControlType(controlType);
    if (!analytics) {
      validateNativeFormControlTypeName(controlType);
      let schema;
      if (controlType === "toggle-panel")
        schema = await this.LoadTogglePanelSchemaAsync(cancellationToken);
      else {
        const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(controlType, "/schema.json"), ["control"], cancellationToken) ?? invalidOperation("Required control Schema for '".concat(controlType, "' was not found."));
        schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext);
      }
      const types2 = schema.get("control_types");
      if (!(types2 instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types2, controlType))
        invalidData("Control Schema does not declare control type '".concat(controlType, "'."));
      if (intent.get("startsFromSample")?.getValue(nativeJsonDomTypes.boolean) === true) {
        const existing = intent.get("existingControl");
        if (existing instanceof NativeJsonDomObject) {
          const existingType = existing.get("type")?.getValue(nativeJsonDomTypes.string);
          if (typeof existingType === "string" && existingType !== controlType)
            initialDefinition = prepareNativeFormControlReplacement(existing, initialDefinition, schema, workflowVariables ?? this.WorkflowVariables(), this.Bindings.JsonDomHashContext);
        }
      }
      frames = [createNativeContextFrame("workflow.control.schema", controlType, { value: { ControlType: controlType, ControlSchema: this.Bindings.SerializeDefaultNodeToElement(schema) }, type: nativeWorkflowControlSchemaContextJsonType })];
      const id2 = initialDefinition.tryGetProperty("id");
      if (styleParentType !== null && id2?.valueKind === "String")
        frames.push(createNativeContextFrame(nativeControlStyleParentFrameKind, id2.getString(), { value: { ParentType: styleParentType }, type: nativeControlStyleParentContextJsonType }));
    }
    if (this.Bindings.AgentContext.Current instanceof NativeWorkflowFormAgentContext || this.Bindings.AgentContext.Current instanceof NativeListFormAgentContext) {
      const state2 = this.Bindings.StateFromObject(this.Bindings.AgentContext.Current.StateObject);
      if (state2 !== null) {
        const form = state2.Definition;
        if (form !== null)
          frames = [...frames, this.CreateSortingBindingsFrame(form)];
      }
    }
    const initial = NativeJsonDomNode.parse(initialDefinition.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext) ?? nullReference2();
    intent.set("controlSummary", projectNativeFormControlDetails(initial.asObject(), true));
    return nativeChildAgentRequest({
      AgentType: analytics ? "DashboardAnalyticsControlAgent" : "FormControlAgent",
      UserMessage: intent.toJsonString("context"),
      DisplayTitle: "".concat(targetControlId === null ? "Create" : "Update", " ").concat(controlType, " control"),
      TargetObjectKey: targetControlId,
      InitialDefinition: initialDefinition,
      AdditionalContextFrames: frames
    });
  }
  async LoadKeyControlTypesAsync(cancellationToken) {
    const document = await this.GetRequiredAsync(_NativeFormControlBuildSupport.KeyControlsPath, cancellationToken);
    const values = NativeJsonDomNode.parse(document.Content, void 0, {}, this.Bindings.JsonDomHashContext)?.asArray() ?? invalidData("Key control list '".concat(_NativeFormControlBuildSupport.KeyControlsPath, "' must contain a JSON array."));
    const types2 = /* @__PURE__ */ new Set();
    for (const value of values) {
      const type3 = value?.getValue(nativeJsonDomTypes.string) ?? invalidData("Key control list '".concat(_NativeFormControlBuildSupport.KeyControlsPath, "' contains an invalid type."));
      validateNativeFormControlTypeName(type3);
      types2.add(type3);
    }
    return types2;
  }
  async TryLoadContractAsync(type3, cancellationToken) {
    validateNativeFormControlTypeName(type3);
    const path = "schemas/control/".concat(type3, "/schema.json"), document = await this.Bindings.ResourceCatalog.GetAsync(path, ["control"], cancellationToken);
    return document === null ? null : parseNativeFormControlBuildContract(type3, document.Content, document.RelativePath, this.Bindings.JsonDomHashContext);
  }
  Placement(request, target2, controlId, parentId, displayIndex, agentType, kind, path = null, oneRow = false) {
    return {
      Kind: kind,
      Target: target2,
      ControlId: controlId,
      ParentControlId: parentId,
      DisplayIndex: displayIndex,
      Type: request.Type,
      PropertyPath: path,
      AgentType: agentType,
      OneRow: oneRow,
      Placeholder: kind === "control" ? request.Placeholder : null,
      NvLabel: kind === "control" ? request.NvLabel : null
    };
  }
  CreateSpecialPropertyRequest(request, property, rule2, control, id2, index, target2, parentId) {
    const requirement = property.Requirement ?? invalidOperation("Special property '".concat(property.Path, "' requires a requirement."));
    if (rule2.IsCode && rule2.IsFormula)
      invalidData("Control property '".concat(property.Path, "' cannot be marked both isCode and isFormula."));
    if (rule2.IsCode)
      return nativeChildAgentRequest({
        AgentType: "FrontendCustomCodeAgent",
        UserMessage: serializeNativeJson({ codeType: "component", requirement, controlId: id2, propertyPath: property.Path }, {
          kind: "object",
          name: "System.Object",
          members: ["codeType", "requirement", "controlId", "propertyPath"].map(function(name) {
            return { name, type: { kind: "string" } };
          })
        }, "context"),
        DisplayTitle: "Build ".concat(request.Type, " custom code"),
        TargetObjectKey: id2,
        InitialDefinition: buildNativeFormCodeInitialDefinition(control, property.Path, this.Bindings.CurrentCulture),
        AdditionalContextFrames: [createNativeContextFrame("form.control", id2), createNativeContextFrame("custom-code", property.Path)],
        ResumeData: this.Placement(request, target2, id2, parentId, index, "FrontendCustomCodeAgent", "property", property.Path)
      });
    if (!rule2.IsFormula)
      invalidData("Control property '".concat(property.Path, "' is not marked isCode or isFormula."));
    const intent = new NativeJsonElement(serializeNativeJson({ scope: "form", expectedValueType: "array", insertionContext: { targetType: "workflowControlProperty", controlId: id2, targetPath: property.Path, instruction: requirement }, references: [] }, {
      kind: "object",
      name: "System.Object",
      members: [
        { name: "scope", type: { kind: "string" } },
        { name: "expectedValueType", type: { kind: "string" } },
        { name: "insertionContext", type: { kind: "object", name: "System.Object", members: ["targetType", "controlId", "targetPath", "instruction"].map(function(name) {
          return { name, type: { kind: "string" } };
        }) } },
        { name: "references", type: { kind: "array", clrArray: true, element: { kind: "object", name: "System.Object", members: [] } } }
      ]
    }, "default"));
    parseNativeWorkflowFormulaIntent(intent);
    return nativeChildAgentRequest({
      AgentType: "WorkflowFormulaAgent",
      UserMessage: intent.getRawText(),
      DisplayTitle: "Configure ".concat(request.Type, " calculated formula"),
      TargetObjectKey: id2,
      InitialDefinition: buildNativeFormFormulaInitialDefinition(control, property.Path, this.Bindings.CurrentCulture),
      AdditionalContextFrames: [createNativeContextFrame("form.control", id2), createNativeContextFrame("formula", property.Path)],
      ResumeData: this.Placement(request, target2, id2, parentId, index, "WorkflowFormulaAgent", "property", property.Path)
    });
  }
  async BuildAsync(definition, _keyTypes, displayIndex, target2, parentControlId, oneRow, cancellationToken, parentControlType = null) {
    const request = parseNativeFormControlRequest(definition), contract3 = await this.TryLoadContractAsync(request.Type, cancellationToken), agentType = resolveNativeFormControlAgentType(request.Type);
    if (agentType === "FormControlAgent" && request.Requirement === null && contract3 !== null && request.Properties !== null && request.Properties.every(function(property) {
      return contract3.Properties.has(property.Path);
    }) && request.Properties.every(function(property) {
      return property.Requirement === null && property.FormulaDirectSource === null || isNativeFormAgentProperty(contract3.Properties.get(property.Path));
    })) {
      const control = await this.LoadDefaultSampleAsync(request.Type, cancellationToken);
      NativeSampleJsonIdRegenerator.RegenerateIds(control);
      if (control.get("binding")?.getValue(nativeJsonDomTypes.string)?.startsWith("__filter_") === true)
        control.set("binding", string8(""));
      if (oneRow)
        setNativeFormControlOneRow(control);
      applyNativeFormControlOverrides(control, request.Properties, contract3, this.Bindings.JsonDomHashContext);
      applyNativeFormControlPresentationDefaults(control, request.Placeholder, request.NvLabel);
      applyNativeFormControlRunContextDefaults(control, this.Bindings.RunContext);
      const id2 = readNativeFormRequiredString(control, "id", "Default sample for control type '".concat(request.Type, "'")), children = [];
      for (const property of request.Properties)
        if (property.Requirement !== null || property.FormulaDirectSource !== null) {
          const rule2 = contract3.Properties.get(property.Path);
          if (property.FormulaDirectSource !== null) {
            if (!rule2.IsFormula || rule2.IsCode)
              argument2("Control property '".concat(property.Path, "' is not a Formula-only property."));
            try {
              const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(property.FormulaDirectSource, cancellationToken);
              NativeFormJsonPointer.SetElement(control, property.Path, resolution.Expression, this.Bindings.JsonDomHashContext);
            } catch (error2) {
              if (!(error2 instanceof NativeDirectFormulaBuildError))
                throw error2;
              const wrapped = new NativeChildRuntimeError("ArgumentException", "".concat(error2.message, " (Parameter '").concat(property.Path, "')"), null, property.Path);
              Object.defineProperties(wrapped, { cause: { value: error2 }, InnerException: { value: error2 } });
              throw wrapped;
            }
            continue;
          }
          children.push(this.CreateSpecialPropertyRequest(request, property, rule2, control, id2, displayIndex, target2, parentControlId));
        }
      return { DirectControl: control, DirectControlId: id2, ChildRequests: children };
    }
    if (request.Requirement === null || isBuilderWhitespace(request.Requirement))
      argument2("Control type '".concat(request.Type, "' must include requirement when it uses a dedicated control Agent or requests properties outside its control Schema."));
    const intent = this.CreateControlAgentIntent("create", request.Type, request.Requirement);
    intent.set("parentControlId", string8(parentControlId));
    if (request.Type === "kanban" || request.Type === "gantt")
      for (const key of ["dataSource", "fields"]) {
        const value = definition.tryGetProperty(key);
        if (value !== void 0)
          intent.set(key, NativeJsonDomNode.parse(value.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
      }
    let initial = await this.PrepareInitialControlAsync(request.Type, cancellationToken);
    if (oneRow || request.Properties !== null && request.Properties.length > 0) {
      const control = parseObject(initial.getRawText(), "Initial definition for control type '".concat(request.Type, "' must contain an object."), this.Bindings.JsonDomHashContext);
      if (oneRow)
        setNativeFormControlOneRow(control);
      if (request.Properties !== null && request.Properties.length > 0)
        applyNativeFormControlOverrides(control, request.Properties, contract3 ?? invalidOperation("Control type '".concat(request.Type, "' requires a Schema before applying properties.")), this.Bindings.JsonDomHashContext, false);
      initial = publishNativeFormControlNode(control);
    }
    let child3;
    if (agentType === "FormControlAgent")
      child3 = await this.PrepareControlAgentRequestAsync(request.Type, intent, initial, cancellationToken, null, null, parentControlType);
    else {
      const document = await this.Bindings.ResourceCatalog.GetAsync("schemas/control/".concat(request.Type, "/schema.json"), ["control"], cancellationToken) ?? invalidOperation("Required control Schema for '".concat(request.Type, "' was not found."));
      const schema = parseObject(document.Content, "Control Schema '".concat(document.RelativePath, "' must be a JSON object."), this.Bindings.JsonDomHashContext), types2 = schema.get("control_types");
      if (!(types2 instanceof NativeJsonDomArray) || !nativeFormSchemaTypesContain(types2, request.Type))
        invalidData("Control Schema '".concat(document.RelativePath, "' does not declare control type '").concat(request.Type, "'."));
      intent.set("controlSchema", schema);
      child3 = nativeChildAgentRequest({ AgentType: agentType, UserMessage: intent.toJsonString("context"), DisplayTitle: "Create ".concat(request.Type, " control"), InitialDefinition: initial });
    }
    return { DirectControl: null, DirectControlId: null, ChildRequests: [{ ...child3, ResumeData: this.Placement(request, target2, parentControlId, parentControlId, displayIndex, agentType, "control", null, oneRow) }] };
  }
};

// dist/runtime/native-definition-validator.js
var type2 = function(clrType, jsonType) {
  return { clrType, jsonType };
};
var array3 = function(name, item) {
  return type2("System.Collections.Generic.IReadOnlyList<".concat(name, ">"), { kind: "array", element: item });
};
var infoType = type2("Akmii.AIBuilder.Engine.Context.DataListInfoDefinition", nativeDataListInfoDefinitionJsonType);
var fieldsType2 = array3("Akmii.AIBuilder.Engine.Context.DataListFieldDefinition", nativeDataListFieldDefinitionJsonType);
var mappingsType = array3("Akmii.AIBuilder.Engine.Context.ListFlowMappingInfo", nativeListFlowMappingInfoJsonType);
var publicFormsType = array3("Akmii.AIBuilder.Engine.Context.DataListPublicFormInfo", nativeDataListPublicFormInfoJsonType);
var layoutsType = array3("Akmii.AIBuilder.Engine.Context.DataListLayoutDefinition", nativeDataListLayoutDefinitionJsonType);
var reminderMetadataType = array3("DataListDefinitionValidator.ReminderMetadata", nativeListReminderMetadataJsonType);
var triggerBindingsType = array3("DataListDefinitionValidator.TriggerBinding", nativeListTriggerBindingJsonType);

// dist/runtime/native-form-context-support.js
function invalidData2(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var NativeFormContextSupport = class {
  static ReadDefinition = readNativeFormContextDefinition;
  static Read = readNativeFormDefinitionForContext;
  static SaveAsync(bindings, definition, cancellationToken) {
    return bindings.AgentContext.SetDefinitionAsync(bindings.SerializeDefaultNodeToElement(definition), cancellationToken);
  }
  static GetSchemaResource(agentTypeOrAccessor) {
    const agentType = typeof agentTypeOrAccessor === "string" ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
    switch (agentType) {
      case "WorkflowFormAgent":
        return ["schemas/workflow/form/schema.json", ["workflow/form"]];
      case "ListFormAgent":
        return ["schemas/datalist/form/schema.json", ["datalist/form"]];
      case "PublicFormFormAgent":
        return ["schemas/datalist/publicform/form/schema.json", ["datalist/publicform/form", "datalist/form"]];
      case "DashboardAgent":
        return ["schemas/dashboard/form/schema.json", ["dashboard/form"]];
      default:
        throw new NativeChildRuntimeError("InvalidOperationException", "Agent '".concat(agentType, "' is not a supported Form Agent."));
    }
  }
  static async LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
    const agentType = typeof agentTypeOrAccessor === "string" ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
    const [schemaPath, scopes] = this.GetSchemaResource(agentType);
    nativeListObject(logger).LogDebug("Loading Form schema. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}", agentType, schemaPath, scopes.join(","));
    const document = await nativeListObject(resourceCatalog).GetAsync(schemaPath, scopes, cancellationToken);
    if (document === null) {
      nativeListObject(logger).LogWarning("Form schema was not found. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}", agentType, schemaPath, scopes.join(","));
      throw new NativeChildRuntimeError("InvalidOperationException", "Form schema '".concat(schemaPath, "' was not found."));
    }
    nativeListObject(logger).LogDebug("Loaded Form schema. AgentType={AgentType} SchemaPath={SchemaPath} ContentLength={ContentLength}", agentType, schemaPath, nativeListObject(document.Content).length);
    return NativeJsonDomNode.parse(document.Content, void 0, {}, hashContext)?.asObject() ?? invalidData2("Form schema '".concat(schemaPath, "' must contain a JSON object."));
  }
};
var NativeFormControlMutationSupport = class {
  static ReadForm(bindings) {
    return NativeFormContextSupport.Read(bindings, "Form", "mutating controls");
  }
  static Find = findNativeFormControlLocation;
  static FindRequired(roots, formRoot, controlId) {
    return findNativeFormRequiredControl(roots, formRoot, controlId);
  }
  static ParentId = readNativeFormParentId;
  static ReadId(control, description2) {
    const value = nativeListObject(control).get("id");
    if (value instanceof NativeJsonDomValue) {
      const id2 = value.tryGetValue(nativeJsonDomTypes.string);
      if (id2.success && typeof id2.value === "string" && !isBuilderWhitespace(id2.value))
        return id2.value;
    }
    return description2;
  }
  static SaveAsync = NativeFormContextSupport.SaveAsync;
};

// dist/runtime/native-form-upsert-control.js
var nativeFormUpsertControlParameters = [
  { Name: "controlType", ClrType: "System.String", Description: "Workflow UI control type.", Optional: false },
  { Name: "requirement", ClrType: "System.String", Description: "Complete requirement for exactly one control, including the exact requested display label.", Optional: false },
  ...["controlId", "parentControlId", "beforeControlId", "afterControlId"].map(function(Name) {
    return { Name, ClrType: "System.String", Description: null, Optional: true, DefaultValue: null };
  }),
  { Name: "dataContext", ClrType: "System.Nullable<System.Text.Json.JsonElement>", Description: null, Optional: true, DefaultValue: null },
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/native-designer-chat-scope.js
var nativeDesignerDefaultMaxInputBytes = 512 * 1024;

// dist/runtime/native-designer-workflow-scope.js
var wireJson = resolveNativeJsonSerializerPolicy({ ...resolveNativeJsonSerializerPolicy("context"), propertyNamingPolicy: "camel-case", propertyNameCaseInsensitive: true });

// dist/runtime/native-designer-draft-domain.js
var emptyAffectedNodes = Object.freeze([]);
var completedTask = Promise.resolve();

// dist/runtime/native-form-property-schema.js
var NativeFormPropertySchema = class extends NativeFormPropertySchemaCore {
  static async LoadAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
    return await NativeFormContextSupport.LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken);
  }
};

// dist/runtime/native-list-child-merge.js
var contextOptions = { maxDepth: resolveNativeJsonSerializerPolicy("context").maxDepth };

// dist/runtime/native-form-set-properties.js
function invalidData3(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function argument3(message, parameter2) {
  throw new NativeChildRuntimeError("ArgumentException", message + (parameter2 === void 0 ? "" : " (Parameter '".concat(parameter2, "')")), null, parameter2 ?? null);
}
function source(values) {
  if (values === null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
  return values;
}
function defaultElement(value, type3) {
  return new NativeJsonElement(serializeNativeJson(value, type3, "default"));
}
var codeIntentType = { kind: "object", name: "System.Object", members: [
  { name: "codeType", type: { kind: "string" } },
  { name: "requirement", type: { kind: "string" } },
  { name: "propertyPath", type: { kind: "string" } }
] };
var formulaIntentType = { kind: "object", name: "System.Object", members: [
  { name: "scope", type: { kind: "string" } },
  { name: "expectedValueType", type: { kind: "string" } },
  { name: "insertionContext", type: { kind: "object", name: "System.Object", members: [
    { name: "targetType", type: { kind: "string" } },
    { name: "targetPath", type: { kind: "string" } },
    { name: "instruction", type: { kind: "string" } }
  ] } },
  { name: "references", type: { kind: "array", clrArray: true, element: { kind: "object", name: "System.Object", members: [] } } }
] };
var codeInitialType = { kind: "object", name: "System.Object", members: [
  { name: "codeType", type: { kind: "string" } },
  { name: "language", type: { kind: "string" } },
  { name: "code", type: { kind: "string" } },
  { name: "documentVersion", type: { kind: "int32" } }
] };
var NativeFormSetPropertiesHandler = class _NativeFormSetPropertiesHandler {
  Bindings;
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  async SetAsync(properties2, controlId = null, cancellationToken) {
    var _this = this;
    const changes = this.ParseChanges(properties2), normalizedControlId = controlId === null || isBuilderWhitespace(controlId) ? null : trimBuilderWhitespace(controlId);
    if (controlId !== null && normalizedControlId === null)
      argument3("controlId must be a non-empty control ID when provided.", "controlId");
    const definitionElement = NativeFormContextSupport.ReadDefinition(this.Bindings, normalizedControlId === null ? "setting Form properties" : "setting properties on Form control '".concat(normalizedControlId, "'"));
    const definition = NativeJsonDomNode.parse(definitionElement.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? invalidData3("Form definition must contain a JSON object.");
    if (normalizedControlId !== null)
      return await this.SetControlPropertiesAsync(definition, normalizedControlId, changes, cancellationToken);
    const schema = await NativeFormPropertySchema.LoadAsync(this.Bindings.ResourceCatalog, this.Bindings.AgentType, this.Bindings.Logger, this.Bindings.JsonDomHashContext, cancellationToken);
    const paths = /* @__PURE__ */ new Set(), agentChanges = [];
    for (let index = 0; index < changes.length; index++) {
      let change = changes[index];
      if (paths.has(change.Path))
        argument3("Duplicate form property path '".concat(change.Path ?? "", "'."));
      paths.add(change.Path);
      const property = NativeFormPropertySchema.GetPropertyDefinition(schema, change.Path), padding = change.Value;
      if (this.Bindings.AgentType === "ListFormAgent" && ["/formAction/onLoad", "/formAction/onSubmit", "/formAction/onReject"].includes(change.Path ?? "") && padding != null) {
        if (padding.valueKind !== "String")
          return NativeToolExecutionResult.Reject("form_property_invalid", "Use a Form Action ID or an empty string to unbind.");
        const id2 = padding.getString(), actions3 = definition.get("actions");
        if (id2 && !(actions3 instanceof NativeJsonDomArray && [...actions3].some(function(action) {
          return action instanceof NativeJsonDomObject && action.get("id")?.getValue(nativeJsonDomTypes.string) === id2;
        })))
          return NativeToolExecutionResult.Reject("form_property_invalid", "Bind a saved Form-level Action ID from this Form.");
      }
      if (change.Path === "/formdef/attrs/container/padding" && padding?.valueKind === "Array") {
        let invalid2 = padding.getArrayLength() < 2 || padding.enumerateArray().next().value.valueKind !== "Null";
        if (!invalid2) {
          let slot2 = 0;
          for (const item of padding.enumerateArray())
            if (slot2++ > 0 && item.valueKind !== "Null" && item.valueKind !== "Object") {
              invalid2 = true;
              break;
            }
        }
        if (invalid2)
          return NativeToolExecutionResult.Reject("form_padding_invalid", 'Content padding uses device slots, for example [null,{"top":20,"right":20,"bottom":20,"left":20}]. Each slot must be null or an edge object, never a CSS shorthand array.');
      }
      if (property.get("allowDevice")?.getValue(nativeJsonDomTypes.boolean) === true && change.Value !== null && ["String", "Number", "True", "False"].includes(change.Value.valueKind)) {
        const scalar3 = change.Value, previous = NativeFormJsonPointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
        let devices;
        if (previous instanceof NativeJsonDomObject) {
          const map = previous.deepClone().asObject();
          map.set("1", NativeJsonDomNode.parse(scalar3.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
          devices = map;
        } else {
          const array4 = previous instanceof NativeJsonDomArray ? previous.deepClone().asArray() : new NativeJsonDomArray(void 0, void 0, this.Bindings.JsonDomHashContext);
          while (array4.count < 2)
            array4.add(null);
          array4.setAt(1, NativeJsonDomNode.parse(scalar3.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext));
          devices = array4;
        }
        change = { ...change, Value: this.Bindings.SerializeDefaultNodeToElement(devices) };
        changes[index] = change;
      }
      if (change.Value !== null && !change.IsDirectFormula) {
        const issues = validateNativeWorkflowFormPropertyIssues(NativeJsonDomNode.parse(change.Value.getRawText(), void 0, {}, this.Bindings.JsonDomHashContext), property, change.Path, this.Bindings.PropertyValidation);
        if (issues.length > 0)
          return NativeToolExecutionResult.Reject("form_property_invalid", issues.map(function(issue3) {
            return "".concat(issue3.Path, ": ").concat(issue3.Message);
          }).join("; "));
      }
      if (change.FormulaDirectSource !== null) {
        const agentType = NativeFormPropertySchema.GetAgentType({ ...change, Requirement: "direct formula source" }, property);
        if (agentType !== "WorkflowFormulaAgent")
          argument3("Form property '".concat(change.Path ?? "", "' is not a Formula property."));
        try {
          const resolution = await this.Bindings.DirectFormulaResolver.ResolveAsync(change.FormulaDirectSource, cancellationToken);
          changes[index] = { ...change, Value: resolution.Expression, FormulaDirectSource: null, IsDirectFormula: true };
          continue;
        } catch (error2) {
          if (!(error2 instanceof NativeDirectFormulaBuildError))
            throw error2;
          return NativeToolExecutionResult.Reject(error2.Code, error2.message, error2.Details);
        }
      }
      if (change.Requirement !== null)
        agentChanges.push({ ...change, AgentType: NativeFormPropertySchema.GetAgentType(change, property) });
    }
    if (agentChanges.length === 0) {
      const updated = _NativeFormSetPropertiesHandler.ApplyStaticChanges(definition, changes, this.Bindings);
      await NativeFormContextSupport.SaveAsync(this.Bindings, updated, cancellationToken);
      return new NativeToolExecutionResult({
        paths: changes.map(function(change) {
          return change.Path;
        }),
        controlId: null,
        formulasApplied: changes.filter(function(change) {
          return change.IsDirectFormula;
        }).length,
        directFormulasApplied: changes.filter(function(change) {
          return change.IsDirectFormula;
        }).length
      });
    }
    const requests = agentChanges.map(function(change) {
      return nativeChildAgentRequest({
        AgentType: change.AgentType,
        UserMessage: (change.AgentType === "WorkflowFormulaAgent" ? _this.BuildFormulaIntent(change) : _this.BuildCodeIntent(change)).getRawText(),
        DisplayTitle: change.AgentType === "WorkflowFormulaAgent" ? "Configure form property formula" : "Build form property custom code",
        TargetObjectKey: change.Path,
        AdditionalContextFrames: [createNativeContextFrame(change.AgentType === "WorkflowFormulaAgent" ? "formula" : "custom-code", change.Path)],
        InitialDefinition: _this.BuildInitialDefinition(change, definition)
      });
    });
    const sequence = await createNativeChildAgentSequence(this.Bindings.ChildFactory, requests, cancellationToken);
    const state2 = { Changes: changes.map(function(change) {
      return agentChanges.find(function(agent) {
        return agent.Path === change.Path;
      }) ?? change;
    }) };
    return NativeToolExecutionResult.WaitForChildAgents(sequence, state2, this.Bindings.ToolResultSerializer);
  }
  async SetControlPropertiesAsync(definition, controlId, changes, cancellationToken) {
    const location = NativeFormControlMutationSupport.Find(definition, controlId);
    if (location === void 0)
      return NativeToolExecutionResult.Reject("control_not_found", "Form control '".concat(controlId, "' was not found."), { controlId });
    const requirementChanges = changes.filter(function(change) {
      return change.Requirement !== null || change.FormulaDirectSource !== null;
    });
    if (requirementChanges.length > 0)
      return NativeToolExecutionResult.Reject("control_property_requirement_unsupported", "Control properties accept only value. Use the dedicated control formula or code Tool for Agent-backed control behavior.", { controlId, paths: requirementChanges.map(function(change) {
        return change.Path;
      }) });
    const control = nativeFormDomNode(location.control).asObject(), controlType = control.get("type")?.getValue(nativeJsonDomTypes.string) ?? invalidData3("Form control '".concat(controlId, "' must contain a non-empty type."));
    const isTogglePanel = controlType === "toggle-panel";
    if (isTogglePanel && nativeFormDomNode(location.parent)?.get("type")?.getValue(nativeJsonDomTypes.string) !== "toggle")
      return NativeToolExecutionResult.Reject("toggle_panel_parent_invalid", "A toggle-panel must belong to a toggle control.");
    const panelChanges = isTogglePanel ? changes.filter(function(change) {
      return change.Path !== "/attrs/active-default";
    }) : [...changes];
    const parentChanges = isTogglePanel ? changes.filter(function(change) {
      return change.Path === "/attrs/active-default";
    }) : [];
    const support = new NativeFormControlBuildSupport(this.Bindings), contract3 = isTogglePanel ? await support.LoadTogglePanelControlToolContractAsync(cancellationToken) : await support.LoadControlToolContractAsync(controlType, cancellationToken, true);
    const structuralPaths = [...new Set(changes.map(function(change) {
      return change.Path;
    }).filter(function(path) {
      return ["/id", "/type", "/children"].includes(path) || nativeListObject(path).startsWith("/children/");
    }))];
    if (structuralPaths.length > 0)
      return NativeToolExecutionResult.Reject("control_property_structural", "Control identity and children must be changed with the dedicated structural Tools.", { controlId, paths: structuralPaths });
    const updatedDefinition = definition.deepClone().asObject(), found = NativeFormControlMutationSupport.Find(updatedDefinition, controlId);
    const updatedControl = nativeFormDomNode(found?.control)?.asObject() ?? invalidData3("Form control '".concat(controlId, "' was not found after cloning the Form definition."));
    try {
      if (controlType === "table")
        updatedControl.set("attrs", prepareNativeLegacyFormControlForEdit(updatedControl, this.Bindings.Legacy).get("attrs")?.deepClone() ?? null);
      if (panelChanges.length > 0)
        this.ApplyControlChanges(updatedControl, panelChanges, contract3);
      const lookupAttrs = nativeLookupControlAttrs(updatedControl);
      if (lookupAttrs !== null) {
        const changed = /* @__PURE__ */ new Set(), lists = this.Bindings.HostServices?.DataLists ?? null;
        for (const change of panelChanges) {
          const parts = NativeFormJsonPointer.Parse(nativeListObject(change.Path));
          if (parts[0] !== "attrs")
            continue;
          if (parts.length === 1) {
            for (const [key] of lookupAttrs)
              changed.add(key);
            break;
          }
          changed.add(parts[1]);
        }
        await resolveNativeLookupControlSourceFields(lists, lookupAttrs, changed, cancellationToken);
        const current = this.Bindings.AgentContext.Current;
        if (controlType === "lookup-list" && ["addition-list", "addition", "listid"].some(function(key) {
          return changed.has(key);
        }) && current instanceof NativeWorkflowFormAgentContext) {
          const frame2 = [...current.Requirements.ContextScope?.Frames ?? []].reverse().find(function(item) {
            return item?.Kind === "workflow";
          });
          const variables = frame2 ? this.Bindings.ContextOperations.GetWorkflowFrameData(frame2)?.Variables ?? null : null;
          const issues = await validateNativeLookupListBindings([updatedControl], variables, lists, cancellationToken);
          if (issues.length > 0)
            return NativeToolExecutionResult.Reject("control_property_invalid", issues.map(function(issue3) {
              return issue3.Message;
            }).join(" | "), { controlId, issues });
        }
      }
      if (parentChanges.length > 0) {
        const updatedLocation = NativeFormControlMutationSupport.Find(updatedDefinition, controlId) ?? invalidData3("Form control '".concat(controlId, "' was not found after cloning the Form definition."));
        const updatedParent = nativeFormDomNode(updatedLocation.parent)?.asObject() ?? invalidData3("A toggle-panel must belong to a toggle control.");
        const toggleContract = await support.LoadControlToolContractAsync("toggle", cancellationToken, true);
        this.ApplyControlChanges(updatedParent, parentChanges, toggleContract);
      }
    } catch (error2) {
      if (!(error2 instanceof NativeLookupControlFieldError) && !this.Bindings.IsArgumentException(error2) && !this.Bindings.IsInvalidDataException(error2))
        throw error2;
      return NativeToolExecutionResult.Reject("control_property_invalid", error2.message, { controlId, controlType });
    }
    await NativeFormContextSupport.SaveAsync(this.Bindings, updatedDefinition, cancellationToken);
    return new NativeToolExecutionResult({ paths: changes.map(function(change) {
      return change.Path;
    }), controlId, formulasApplied: 0 });
  }
  ApplyControlChanges(control, changes, contract3) {
    const entryType = { kind: "object", name: "System.Object", members: [
      { name: "path", type: { kind: "string" } },
      { name: "value", type: { kind: "json-element" } }
    ] };
    const values = changes.map(function(change) {
      if (change.Value === null)
        throw new NativeChildRuntimeError("InvalidOperationException", "Nullable object must have a value.");
      return { path: change.Path, value: change.Value };
    });
    const overrides = new NativeJsonElement(serializeNativeJson(values, { kind: "array", element: entryType, collection: "System.Collections.Generic.IEnumerable`1" }, "default"));
    applyNativeControlToolOverrides(control, overrides, contract3, false, false, this.Bindings.CurrentCulture, this.Bindings.ControlNormalization, this.Bindings.JsonDomHashContext);
  }
  static ApplyStaticChanges(definition, changes, bindings) {
    const updated = nativeListObject(definition).deepClone().asObject();
    for (const change of source(changes))
      if (nativeListObject(change).Value !== null)
        this.ApplyStaticChange(updated, change, bindings);
    return updated;
  }
  static ApplyStaticChange(definition, change, bindings) {
    const value = change.Value;
    if (value === null)
      throw new NativeChildRuntimeError("InvalidOperationException", "Static Form property '".concat(change.Path ?? "", "' has no value."));
    if (change.Path === "/title") {
      const title = value.getString();
      definition.set("title", NativeJsonDomValue.create(title, nativeJsonDomTypes.string, void 0, bindings.JsonDomHashContext));
      resolveNativeFormRoot(definition).set("title", NativeJsonDomValue.create(title, nativeJsonDomTypes.string, void 0, bindings.JsonDomHashContext));
    } else
      NativeFormJsonPointer.SetElement(definition, change.Path, value, bindings.JsonDomHashContext);
  }
  BuildFormulaIntent(change) {
    const intent = defaultElement({
      scope: "form",
      expectedValueType: "inferred-from-requirement",
      insertionContext: { targetType: "workflowFormProperty", targetPath: change.Path, instruction: change.Requirement },
      references: []
    }, formulaIntentType);
    parseNativeWorkflowFormulaIntent(intent);
    return intent;
  }
  BuildCodeIntent(change) {
    return defaultElement({ codeType: "component", requirement: change.Requirement, propertyPath: change.Path }, codeIntentType);
  }
  BuildInitialDefinition(change, definition) {
    const existing = NativeFormJsonPointer.Get(definition, change.Path, this.Bindings.CurrentCulture);
    if (change.AgentType === "FrontendCustomCodeAgent") {
      const text6 = existing instanceof NativeJsonDomValue ? existing.tryGetValue(nativeJsonDomTypes.string) : null;
      return new NativeJsonElement(serializeNativeJson({ codeType: "component", language: "typescriptreact", code: text6?.success ? text6.value ?? "" : "", documentVersion: 0 }, codeInitialType, "context"), { maxDepth: 224 });
    }
    if (existing === null)
      return null;
    const formula = new NativeJsonElement(existing.toJsonString("context"), { maxDepth: 224 });
    return formula.valueKind === "Array" && formula.getArrayLength() > 0 ? formula : null;
  }
  static SaveAsync = NativeFormContextSupport.SaveAsync;
  ParseChanges(properties2) {
    if (properties2.valueKind !== "Array" || properties2.getArrayLength() === 0)
      argument3("properties must be a non-empty JSON array.", "properties");
    const changes = [];
    for (const item of properties2.enumerateArray()) {
      const path = item.valueKind === "Object" ? item.tryGetProperty("path") : void 0;
      const pathText = path?.valueKind === "String" ? path.getString() : null;
      if (pathText === null || isBuilderWhitespace(pathText))
        argument3("Each form property must specify a non-empty path and either value or requirement.", "properties");
      const value = item.tryGetProperty("value"), hasValue = value !== void 0;
      const requirement = item.tryGetProperty("requirement"), hasRequirement = requirement?.valueKind === "String" && !isBuilderWhitespace(requirement.getString());
      const direct2 = item.tryGetProperty("formulaDirectSource"), hasDirect = direct2?.valueKind === "Object";
      if (Number(hasValue) + Number(hasRequirement) + Number(hasDirect) !== 1)
        argument3("Each form property must specify exactly one of value, a non-empty requirement, or formulaDirectSource.", "properties");
      changes.push({
        Path: path.getString(),
        Value: hasValue ? value.clone() : null,
        Requirement: hasRequirement ? trimBuilderWhitespace(requirement.getString()) : null,
        AgentType: null,
        FormulaDirectSource: hasDirect ? direct2.clone() : null,
        IsDirectFormula: false
      });
    }
    return changes;
  }
};

// dist/runtime/native-form-control-styles.js
function applicationStyleOptions(layout, includeFonts, includeColors) {
  const attrs = isObject(layout) && isObject(layout.attrs) ? layout.attrs : {};
  function read3(section, color) {
    const entries = attrs[section];
    if (entries == null)
      return [];
    if (!Array.isArray(entries))
      throw new Error("".concat(section, " must be an array."));
    const options = [];
    for (const entry of entries) {
      if (entry == null)
        continue;
      if (!isObject(entry) || entry.label != null && typeof entry.label !== "string")
        throw new Error("Invalid ".concat(section, " label."));
      if (typeof entry.label !== "string" || entry.label.trim().length === 0)
        continue;
      const normalized = entry.label.replace(/\s+/g, "_");
      const key = color ? entry.id === "extra-color-1" || entry.id === "extra-color-2" ? "var(--c--".concat(entry.id, ")") : "var(--cus-c--".concat(normalized, ")") : "cus-f--".concat(normalized);
      options.push({ key, label: entry.label });
    }
    const counts = /* @__PURE__ */ new Map();
    for (const option of options)
      counts.set(option.key, (counts.get(option.key) ?? 0) + 1);
    return options.filter(function(option) {
      return counts.get(option.key) === 1;
    });
  }
  return { fonts: includeFonts ? read3("CustomFonts", false) : [], colors: includeColors ? read3("CustomColors", true) : [] };
}
function mergeNativeColorOptions(defaults, custom) {
  return [...new Map([...defaults, ...custom].map(function(option) {
    return [option.key, option];
  })).values()];
}
function colorPaths(schema, path = "") {
  const paths = new Set(schema.$comment === "global-color" ? [path] : []);
  if (isObject(schema.properties)) {
    for (const [name, child3] of Object.entries(schema.properties))
      if (isObject(child3))
        for (const member3 of colorPaths(child3, "".concat(path, "/").concat(name.replaceAll("~", "~0").replaceAll("/", "~1"))))
          paths.add(member3);
  }
  for (const keyword of ["oneOf", "anyOf", "allOf"])
    if (Array.isArray(schema[keyword])) {
      for (const child3 of schema[keyword])
        if (isObject(child3))
          for (const member3 of colorPaths(child3, path))
            paths.add(member3);
    }
  return [...paths];
}
function prepareColorChanges(fields, changes, control, options) {
  const appliedColors = {};
  const custom = /* @__PURE__ */ new Set();
  let allowed;
  for (const { path, value } of changes) {
    const members = fields.get(path)?.colorPaths;
    if (!members?.length)
      continue;
    const previous = readPointer(control, path);
    for (const member3 of members) {
      const color = member3 === "" ? value : readPointer(value, member3);
      const oldColor = member3 === "" ? previous : readPointer(previous ?? null, member3);
      if (typeof color !== "string" || color === oldColor)
        continue;
      appliedColors[path + member3] = color;
      const isCustom = color.startsWith("var(--cus-c--");
      if (!isCustom && !color.startsWith("var(--c--"))
        continue;
      allowed ??= new Set(options.map(function(option) {
        return option.key;
      }));
      if (!allowed.has(color))
        throw new Error("Unknown global color reference. Use an available color option.");
      if (isCustom)
        custom.add(color);
    }
  }
  return { appliedColors, colorReferences: [...custom] };
}
function bindNativeCustomTypographyOptions(fields, options) {
  return fields.map(function(field) {
    return field.path === field.typographyPath ? {
      ...field,
      typographyOptions: options,
      schema: { ...field.schema, enum: [...field.schema.enum, ...options.map(function(option) {
        return option.key;
      })] }
    } : field;
  });
}
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function readPointer(root, path) {
  let current = root;
  for (const part of NativeFormJsonPointer.Parse(path)) {
    if (!isObject(current) || !Object.hasOwn(current, part))
      return void 0;
    current = current[part];
  }
  return current;
}
async function readNativeControlStyleCatalog(catalog, scopes, type3, target2, mode, state2, signal, parentType) {
  async function load(path) {
    const document = await catalog.GetAsync(path, scopes, signal);
    if (document === null)
      throw new Error("Style resource '".concat(path, "' is unavailable."));
    return document.Content;
  }
  async function loadSchema(path) {
    if (!path.startsWith("schemas/control/shared/") || path.includes("..") || path.includes("\\"))
      throw new Error("Invalid shared control schema reference '".concat(path, "'."));
    return JSON.parse(await load(path));
  }
  const directory = JSON.parse(await load("schemas/control/styles/catalog.json"));
  let fontFamilySchema;
  if (directory.version !== 1)
    throw new Error("Unsupported control style catalog version.");
  const seen = /* @__PURE__ */ new Set(), fields = [];
  const unavailable = [];
  const ids = Object.hasOwn(directory.index, type3) ? directory.index[type3] : [];
  for (const id2 of ids) {
    for (const rule2 of directory.groups[id2].configurations) {
      const location = { path: rule2.path, target: rule2.target, mode: rule2.mode ?? null, state: rule2.state ?? null };
      if (seen.has(rule2.path))
        throw new Error("Duplicate style path '".concat(rule2.path, "' for '").concat(type3, "'."));
      seen.add(rule2.path);
      if (target2 != null && target2 !== location.target || mode != null && location.mode != null && mode !== location.mode || state2 != null && state2 !== location.state)
        continue;
      if (rule2.review != null || !matchesParent(rule2.condition, parentType)) {
        unavailable.push({ ...location, availability: "unsupported", reason: rule2.review ?? rule2.condition ?? null });
        continue;
      }
      let schema = rule2.enum === void 0 ? { type: rule2.valueType } : { type: "string", enum: Object.keys(rule2.enum) };
      const schemaRef = rule2.schemaRefByControl?.[type3] ?? rule2.schemaRef;
      if (schemaRef !== void 0) {
        schema = await loadSchema(schemaRef);
      }
      if (schemaRef === "schemas/control/shared/typography.json") {
        const definitions = schema.$defs;
        const referenceSchema = definitions?.globalTypography;
        if (referenceSchema)
          fields.push({
            ...location,
            description: referenceSchema.description,
            device: true,
            schema: structuredClone(referenceSchema),
            condition: rule2.condition ?? null,
            typographyPath: rule2.path
          });
        const properties2 = schema.properties;
        for (const [name, member3] of Object.entries(properties2 ?? {})) {
          if (!member3)
            throw new Error("Missing nested style field '".concat(rule2.path, "/").concat(name, "'."));
          const child3 = name === "fam" && directory.fontFamilySchemaRef !== void 0 ? fontFamilySchema ??= await loadSchema(directory.fontFamilySchemaRef) : member3;
          const alternatives = child3.oneOf;
          const device = alternatives?.some(function(candidate3) {
            return candidate3.type === "array";
          }) ?? false;
          fields.push(withSpacingVariables({
            ...location,
            path: "".concat(rule2.path, "/").concat(name),
            description: child3.description,
            device,
            schema: deviceSchema(child3, device),
            condition: rule2.condition ?? null,
            typographyPath: rule2.path
          }, directory.systemSpacingVariables));
        }
      } else {
        const spacingVariables = rule2.useSystemSpacingVariables ? directory.systemSpacingVariables : rule2.spacingVariables ?? directory.systemSpacingVariables;
        if (rule2.useSystemSpacingVariables && spacingVariables === void 0)
          throw new Error("Missing system spacing variables in the control style catalog.");
        const fieldSchema = deviceSchema(schema, rule2.allowDevice === true);
        const colors = rule2.isColor ? [""] : colorPaths(fieldSchema);
        fields.push(withSpacingVariables({
          ...location,
          description: rule2.description,
          device: rule2.allowDevice === true,
          schema: fieldSchema,
          colorPaths: colors.length > 0 ? colors : null,
          condition: rule2.condition ?? null,
          requiredStringMembers: null,
          ...rule2.enum === void 0 ? {} : { enumLabels: rule2.enum }
        }, spacingVariables));
      }
    }
  }
  let colorOptions = [];
  if (fields.some(function(field) {
    return (field.colorPaths?.length ?? 0) > 0;
  }) && directory.globalColorOptionsRef !== void 0) {
    const schema = await loadSchema(directory.globalColorOptionsRef);
    colorOptions = schema.oneOf.map(function(option) {
      return { key: option.const, label: option.title };
    });
  }
  return { fields, unavailable, colorOptions };
}
function fieldsForLayout(control, fields) {
  if (control.type !== "list")
    return fields;
  const attrs = isObject(control.attrs) ? control.attrs : {};
  const pattern = attrs["list-pattern"], layout = attrs["list-display-preference"];
  const dynamic = pattern === "dynamic" || !pattern && layout === "dynamic";
  const table = layout !== "card", card = layout !== "list";
  const summary2 = Array.isArray(attrs["list-fields-summary"]) && attrs["list-fields-summary"].length > 0;
  return fields.filter(function({ target: target2, path }) {
    switch (target2) {
      case "body":
        return dynamic && table;
      case "items":
        return dynamic && card;
      case "footer":
        return dynamic;
      case "card":
        return !dynamic && card;
      case "add":
      case "delete":
      case "fallback":
        return !dynamic;
      case "header":
        return table && (dynamic || !path.endsWith("/iconColor") && !path.endsWith("/sortingColor"));
      case "table":
        if (!table)
          return false;
        switch (path.split("/")[3]) {
          case "tw":
          case "twu":
          case "ta":
          case "cwt":
            return true;
          case "border":
          case "row":
            return !dynamic;
          case "summary":
          case "title":
          case "value":
            return !dynamic && summary2;
          default:
            return dynamic;
        }
      default:
        return true;
    }
  });
}
function matchesParent(condition, parentType) {
  return condition == null || condition === "parent-grid" && parentType === "flex_grid" || condition === "parent-container" && parentType === "container";
}
function deviceSchema(schema, device) {
  const alternatives = schema.oneOf;
  if (!device || !alternatives?.some(function(candidate3) {
    return candidate3.type === "array";
  }))
    return schema;
  const scalar3 = alternatives.filter(function(candidate3) {
    return candidate3.type !== "array";
  });
  if (scalar3.length !== 1)
    throw new Error("The device style has no unique single-device schema.");
  return scalar3[0];
}
function withSpacingVariables(field, variables) {
  if (!variables?.length)
    return field;
  const keys2 = variables.map(function(variable) {
    return variable.key;
  });
  return allowVariables(field.schema) ? { ...field, spacingVariables: variables } : field;
  function allowVariables(child3) {
    const types2 = Array.isArray(child3.type) ? child3.type : [child3.type];
    if (types2.includes("number") || types2.includes("integer")) {
      if (!types2.includes("string")) {
        const numeric = { ...child3 };
        for (const key of Object.keys(child3))
          delete child3[key];
        child3.anyOf = [numeric, { enum: keys2 }];
      }
      return true;
    }
    const properties2 = isObject(child3.properties) ? Object.values(child3.properties) : [];
    const alternatives = [child3.oneOf, child3.anyOf].flatMap(function(value) {
      return Array.isArray(value) ? value : [];
    });
    let supportsVariables = false;
    for (const member3 of [...properties2, child3.items, ...alternatives]) {
      if (isObject(member3) && allowVariables(member3))
        supportsVariables = true;
    }
    return supportsVariables;
  }
}
function merge3(previous, next, path, schema) {
  if (!Array.isArray(next) && schema !== void 0) {
    const singleDeviceSchema = deviceSchema(schema, true);
    if (singleDeviceSchema !== schema)
      return mergeSlot(previous, 1, next, path, singleDeviceSchema);
  }
  if (!isObject(next))
    return structuredClone(next);
  if (previous != null && !isObject(previous))
    throw new Error("Cannot merge the existing style object at '".concat(path, "'."));
  const result = Object.assign(/* @__PURE__ */ Object.create(null), structuredClone(previous ?? {}));
  const properties2 = schema?.properties;
  for (const [key, value] of Object.entries(next))
    result[key] = value === null ? null : merge3(result[key], value, "".concat(path, "/").concat(key), properties2?.[key]);
  return result;
}
function readDeviceSlots(current, path) {
  let slots;
  if (Array.isArray(current)) {
    if (current.length < 2 || current.length > 4 || current[0] !== null)
      throw new Error("Cannot merge the existing device values at '".concat(path, "'."));
    slots = structuredClone(current);
  } else if (isObject(current) && Object.keys(current).length > 0 && Object.keys(current).every(function(key) {
    return ["1", "2", "3"].includes(key);
  })) {
    slots = [null, current["1"] ?? null, current["2"] ?? null, current["3"] ?? null].map(function(value) {
      return structuredClone(value);
    });
  } else {
    slots = [null, structuredClone(current ?? null), null, null];
  }
  while (slots.length < 4)
    slots.push(null);
  return slots;
}
function mergeSlot(current, slot2, value, path, schema) {
  const slots = readDeviceSlots(current, path);
  slots[slot2] = merge3(slots[slot2], value, path, schema);
  return slots;
}
var typographyDeviceFields = /* @__PURE__ */ new Set(["size", "sizeu", "lh", "lhu", "ls", "lsu"]);
function mergeTypographySlot(current, slot2, value, path) {
  const slots = mergeSlot(current, slot2, value, path);
  if (path.startsWith("/attrs/heads/ty/"))
    while (slots.length > 2 && slots.at(-1) === null)
      slots.pop();
  return slots;
}
function readTypography(previous, editedFields, path) {
  function readLocal(value) {
    if (value == null)
      return {};
    if (isObject(value))
      return structuredClone(value);
    throw new Error("The typography is not a local object.");
  }
  if (typeof previous === "string")
    return {};
  if (isObject(previous) && Object.keys(previous).length > 0 && Object.keys(previous).every(function(key) {
    return ["1", "2", "3"].includes(key);
  }))
    return readTypography(readDeviceSlots(previous, path), editedFields, path);
  if (!Array.isArray(previous))
    return readLocal(previous);
  const slots = readDeviceSlots(previous, path);
  if (slots.some(function(value) {
    return typeof value === "string";
  }))
    return {};
  const desktop = readLocal(slots[1]);
  const local = structuredClone(desktop);
  for (const slot2 of [2, 3]) {
    if (slots[slot2] == null)
      continue;
    const device = readLocal(slots[slot2]);
    for (const field of /* @__PURE__ */ new Set([...Object.keys(desktop), ...Object.keys(device)])) {
      if (!typographyDeviceFields.has(field)) {
        if (!editedFields.has(field) && JSON.stringify(desktop[field]) !== JSON.stringify(device[field]))
          throw new Error("Cannot convert legacy typography with different device values for '".concat(field, "'."));
        continue;
      }
      const values = readDeviceSlots(device[field], "".concat(path, "/").concat(field));
      const value = values[slot2] ?? values[1];
      if (value != null)
        local[field] = mergeTypographySlot(local[field], slot2, value, "".concat(path, "/").concat(field));
      else if (desktop[field] != null)
        throw new Error("Cannot preserve a legacy typography device default for '".concat(field, "'."));
    }
  }
  return local;
}
function mergeTypography(previous, edits, path) {
  const editedFields = new Set(edits.map(function(edit) {
    return edit.field;
  }));
  const local = readTypography(previous, editedFields, path);
  for (const slot2 of [1, 2, 3]) {
    const device = edits.filter(function(edit) {
      return edit.slot === slot2;
    });
    if (device.length === 0)
      continue;
    for (const { field, value } of device.sort(function(first, second) {
      return first.field.localeCompare(second.field);
    })) {
      local[field] = typographyDeviceFields.has(field) ? mergeTypographySlot(local[field], slot2, value, "".concat(path, "/").concat(field)) : structuredClone(value);
    }
    if (device.some(function(edit) {
      return edit.field === "size" || edit.field === "sizeu";
    })) {
      const sizes = readDeviceSlots(local.size, "".concat(path, "/size"));
      const units3 = readDeviceSlots(local.sizeu, "".concat(path, "/sizeu"));
      const size = sizes[slot2] ?? sizes[1], usesCalc = (units3[slot2] ?? units3[1]) === "calc";
      const requiredUnit = typeof size === "number" && usesCalc ? "px" : typeof size === "string" && !usesCalc && size.includes("(") ? "calc" : null;
      if (requiredUnit !== null) {
        if (device.some(function(edit) {
          return edit.field === "sizeu";
        }))
          throw new Error("The font size is incompatible with its CSS unit.");
        local.sizeu = mergeTypographySlot(local.sizeu, slot2, requiredUnit, "".concat(path, "/sizeu"));
      }
    }
  }
  return local;
}
function normalizeNativeControlStyleProposal(fields, changes) {
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > 30)
    throw new Error("Provide between 1 and 30 style changes.");
  const rules = new Map(fields.map(function(field) {
    return [field.path, field];
  }));
  const entries = [];
  for (const change of changes) {
    if (!isObject(change) || Object.keys(change).some(function(key) {
      return !["path", "value", "device"].includes(key);
    }) || typeof change.path !== "string" || change.value == null)
      throw new Error("The proposal contains an unsupported style path or value.");
    if (change.device != null && typeof change.device !== "string")
      throw new Error("Invalid device at '".concat(change.path, "'."));
    const device = typeof change.device === "string" ? change.device : null;
    const direct2 = rules.get(change.path);
    if (direct2 !== void 0) {
      entries.push({ change: { path: change.path, value: structuredClone(change.value), device }, source: change.path, field: direct2, device, alias: false });
      continue;
    }
    const source3 = change.path;
    const parents = fields.filter(function(field) {
      return field.colorPaths?.some(function(member3) {
        return member3.length > 0 && field.path + member3 === source3;
      }) && colorPaths(field.schema).some(function(member3) {
        return member3.length > 0 && field.path + member3 === source3;
      });
    });
    if (parents.length !== 1) {
      const suggestions = fields.filter(function(field) {
        return source3.startsWith(field.path + "/");
      }).map(function(field) {
        return field.path;
      });
      throw new Error("Unsupported style path '".concat(source3, "': expected one declared color member. Authorized parent fields: ").concat(suggestions.join(", "), "."));
    }
    const parent = parents[0];
    if (device !== null || parent.device || typeof change.value !== "string")
      throw new Error("Invalid color member '".concat(source3, "': use a string with no device override. Authorized parent: '").concat(parent.path, "'."));
    let patch = {};
    const value = patch;
    const segments = NativeFormJsonPointer.Parse(source3.slice(parent.path.length));
    for (const segment of segments.slice(0, -1)) {
      const child3 = {};
      Object.defineProperty(patch, segment, { value: child3, enumerable: true, configurable: true, writable: true });
      patch = child3;
    }
    Object.defineProperty(patch, segments.at(-1), { value: change.value, enumerable: true, configurable: true, writable: true });
    entries.push({ change: { path: parent.path, value }, source: source3, field: parent, device: null, alias: true });
  }
  const groups = /* @__PURE__ */ new Map();
  const keyOf = function(entry) {
    return JSON.stringify([entry.field.path, entry.device ?? "desktop"]);
  };
  for (const entry of entries) {
    const key = keyOf(entry), group = groups.get(key) ?? [];
    group.push(entry);
    groups.set(key, group);
  }
  function combine(first, next, path, source3) {
    if (!isObject(first) || !isObject(next)) {
      if (evaluateEquality(first, next))
        return first;
      throw new Error("Conflicting style values at '".concat(path, "' from '").concat(source3, "'."));
    }
    for (const [name, value] of Object.entries(next)) {
      const merged = Object.hasOwn(first, name) ? combine(first[name], value, "".concat(path, "/").concat(name), source3) : structuredClone(value);
      Object.defineProperty(first, name, { value: merged, enumerable: true, configurable: true, writable: true });
    }
    return first;
  }
  function evaluateEquality(first, next) {
    if (Array.isArray(first) && Array.isArray(next))
      return first.length === next.length && first.every(function(value, index) {
        return evaluateEquality(value, next[index]);
      });
    return first === next;
  }
  function constants5(patch, schema) {
    if (!isObject(schema.properties))
      return;
    for (const name of Array.isArray(schema.required) ? schema.required : []) {
      if (typeof name !== "string")
        continue;
      const member3 = schema.properties[name];
      if (!Object.hasOwn(patch, name) && isObject(member3) && Object.hasOwn(member3, "const"))
        Object.defineProperty(patch, name, { value: structuredClone(member3.const), enumerable: true, configurable: true, writable: true });
    }
    for (const [name, value] of Object.entries(patch)) {
      const member3 = schema.properties[name];
      if (isObject(value) && isObject(member3))
        constants5(value, member3);
    }
  }
  const emitted = /* @__PURE__ */ new Set(), result = [];
  for (const entry of entries) {
    const key = keyOf(entry), group = groups.get(key);
    if (!group.some(function(candidate3) {
      return candidate3.alias;
    })) {
      result.push(entry.change);
      continue;
    }
    if (emitted.has(key))
      continue;
    emitted.add(key);
    if (group.some(function(candidate3) {
      return candidate3.device !== null;
    }))
      throw new Error("Invalid device selection at '".concat(entry.field.path, "': colors are shared across devices."));
    if (group.filter(function(candidate3) {
      return !candidate3.alias;
    }).length > 1)
      throw new Error("Duplicate style parent '".concat(entry.field.path, "'."));
    let merged = structuredClone(group[0].change.value);
    for (const candidate3 of group.slice(1))
      merged = combine(merged, candidate3.change.value, entry.field.path, candidate3.source);
    if (isObject(merged))
      constants5(merged, entry.field.schema);
    result.push({ path: entry.field.path, value: merged });
  }
  return result;
}
function prepareNativeControlStyleChanges(control, fields, changes, parentType, colorOptions = []) {
  return prepareStyleProposal(control, fields, changes, parentType, colorOptions).changes;
}
function prepareStyleProposal(control, fields, rawChanges, parentType, colorOptions = []) {
  fields = fieldsForLayout(control, fields);
  const changes = normalizeNativeControlStyleProposal(fields, rawChanges);
  const rules = new Map(fields.map(function(field) {
    return [field.path, field];
  }));
  const seen = /* @__PURE__ */ new Set(), proposed = /* @__PURE__ */ new Map();
  const headingTypography = "/attrs/heads/ty";
  const typographyEdits = /* @__PURE__ */ new Map();
  const referencePaths = /* @__PURE__ */ new Set();
  const fontReferences = /* @__PURE__ */ new Set();
  for (const change of changes) {
    const rule2 = rules.get(change.path);
    if (!matchesParent(rule2.condition, parentType))
      throw new Error("Style '".concat(rule2.path, "' requires '").concat(rule2.condition, "'."));
    const slot2 = change.device == null ? rule2.device ? 1 : 0 : change.device === "desktop" ? 1 : change.device === "tablet" ? 2 : change.device === "mobile" ? 3 : -1;
    const key = "".concat(rule2.path, ":").concat(slot2);
    if (slot2 < 0 || change.device != null && !rule2.device || seen.has(key))
      throw new Error("Invalid or duplicate device selection at '".concat(rule2.path, "'."));
    seen.add(key);
    if (rule2.device && Array.isArray(change.value) || evaluateEmbeddedSchema(JSON.stringify(rule2.schema), change.value).length > 0)
      throw new Error("Invalid style value at '".concat(rule2.path, "'."));
    const typographyPath = rule2.typographyPath ?? (rule2.path.startsWith(headingTypography + "/") ? headingTypography : null);
    if (typographyPath !== null) {
      if (typographyPath === rule2.path) {
        if (typographyEdits.has(rule2.path))
          throw new Error("Choose global or local typography for one region in a batch.");
        referencePaths.add(rule2.path);
        const previous = proposed.get(rule2.path) ?? readPointer(control, rule2.path);
        const slots = isObject(previous) && !["1", "2", "3"].some(function(key2) {
          return Object.hasOwn(previous, key2);
        }) ? [null, null, null, null] : readDeviceSlots(previous, rule2.path);
        if (typeof change.value === "string" && change.value.startsWith("cus-f--") && slots[slot2] !== change.value)
          fontReferences.add(change.value);
        slots[slot2] = structuredClone(change.value);
        while (slots.length > 2 && slots.at(-1) === null)
          slots.pop();
        proposed.set(rule2.path, slots);
        continue;
      }
      if (referencePaths.has(typographyPath))
        throw new Error("Choose global or local typography for one region in a batch.");
      const edits = typographyEdits.get(typographyPath) ?? [];
      edits.push({ field: rule2.path.slice(typographyPath.length + 1), slot: Math.max(1, slot2), value: change.value });
      typographyEdits.set(typographyPath, edits);
      continue;
    }
    let current = proposed.get(rule2.path) ?? readPointer(control, rule2.path);
    if (rule2.path === "/attrs/content/bdr" && Array.isArray(current)) {
      const radiusSlots = readDeviceSlots(current, rule2.path);
      if (radiusSlots[2] === null && radiusSlots[3] === null)
        current = radiusSlots[1];
    }
    const merged = slot2 === 0 ? merge3(current, change.value, rule2.path, rule2.schema) : mergeSlot(current, slot2, change.value, rule2.path, rule2.schema);
    if ((rule2.path === "/attrs/common/background/normal" || rule2.path === "/attrs/common/background/hover") && isObject(merged) && merged.type == null && isObject(change.value)) {
      const classic = isObject(change.value.classic) && Object.keys(change.value.classic).length > 0;
      const gradient = isObject(change.value.gradient) && Object.keys(change.value.gradient).length > 0;
      if (classic !== gradient)
        merged.type = classic ? "classic" : "gradient";
    }
    proposed.set(rule2.path, merged);
  }
  for (const [path, edits] of typographyEdits)
    proposed.set(path, mergeTypography(readPointer(control, path), edits, path));
  const result = [];
  for (const [path, value] of proposed) {
    if (JSON.stringify(readPointer(control, path)) === JSON.stringify(value))
      continue;
    for (const name of rules.get(path)?.requiredStringMembers ?? []) {
      const member3 = isObject(value) ? value[name] : null;
      if (typeof member3 !== "string" || !member3.trim())
        throw new Error("Style '".concat(path, "' requires '").concat(name, "'."));
    }
    result.push({ path, value });
  }
  return { changes: result, fontReferences: [...fontReferences], ...prepareColorChanges(rules, result, control, colorOptions) };
}
function describeStyleFields(control, fields) {
  const readonly = control.readonly === true || readPointer(control, "/attrs/readonly") === true;
  return fields.map(function(field) {
    return {
      ...field,
      currentValue: readPointer(control, field.path) ?? null,
      availability: field.state === "focus" || field.mode === "readonly" && !readonly || field.mode === "editable" && readonly ? "configurable-inactive" : "effective"
    };
  });
}
var parameters = [
  { Name: "controlId", ClrType: "System.String", Description: "The control ID from the current state.", Optional: false },
  ...["requirement", "target", "mode", "state"].map(function(Name) {
    return {
      Name,
      ClrType: "System.String",
      Description: Name === "requirement" ? "Optional style requirement. Omit to inspect coverage only." : null,
      Optional: true,
      DefaultValue: null
    };
  }),
  { Name: "cancellationToken", ClrType: "System.Threading.CancellationToken", Description: null, Optional: true }
];

// dist/runtime/control-styles.js
async function runControlStyles(catalog, raw2, signal) {
  const input2 = exact(raw2, ["control"], ["requirement", "parentType", "target", "mode", "state", "applicationLayout", "proposal"], "controlStyle");
  const control = object(input2.control, "control");
  const controlId = text(control.id, "control.id"), controlType = text(control.type, "control.type");
  const requirement = input2.requirement == null ? null : text(input2.requirement, "requirement");
  const target2 = input2.target == null ? null : text(input2.target, "target");
  const mode = input2.mode == null ? null : text(input2.mode, "mode");
  const state2 = input2.state == null ? null : text(input2.state, "state");
  requireValue(mode == null || mode === "editable" || mode === "readonly", "InvalidStyleMode", "mode");
  const parentType = input2.parentType == null ? null : text(input2.parentType, "parentType");
  const owner = await catalog.resolveInstruction("FormControlAgent", signal);
  const styles = await readNativeControlStyleCatalog({
    async GetAsync(path, scopes, token) {
      return { Content: (await catalog.get(path, scopes, token)).content };
    }
  }, owner.allowedScopes, controlType, target2, mode, state2, signal, parentType);
  styles.fields = fieldsForLayout(control, styles.fields);
  const options = applicationStyleOptions(input2.applicationLayout, styles.fields.some(function(field) {
    return field.typographyPath === field.path;
  }), styles.fields.some(function(field) {
    return field.colorPaths?.length;
  }));
  const fields = bindNativeCustomTypographyOptions(styles.fields, options.fonts);
  const colorOptions = mergeNativeColorOptions(styles.colorOptions, options.colors);
  const task = { controlId, controlType, parentType, requirement, fields: describeStyleFields(control, fields), colorOptions };
  if (requirement === null && input2.proposal === void 0)
    return { status: "Ready", ...task, unavailable: styles.unavailable };
  const snapshot = await catalog.resolveBuilderSnapshot("ControlStyleAgent", signal);
  requireValue(snapshot.resultSchemaJson, "ControlStyleResultSchemaUnavailable", "ControlStyleAgent");
  if (input2.proposal === void 0)
    return {
      status: "AwaitingProposal",
      agentType: snapshot.agentType,
      instructions: snapshot.instructions,
      resultSchema: JSON.parse(snapshot.resultSchemaJson),
      task,
      unavailable: styles.unavailable
    };
  const proposal = object(input2.proposal, "proposal");
  const diagnostics = evaluateEmbeddedSchema(snapshot.resultSchemaJson, proposal);
  if (diagnostics.length)
    return { status: "InvalidProposal", diagnostics };
  requireValue(proposal.controlId === controlId, "ControlStyleTargetMismatch", "proposal.controlId");
  if (proposal.clarification)
    return { status: "Clarification", clarification: proposal.clarification };
  try {
    const changes = prepareNativeControlStyleChanges(control, fields, proposal.changes, parentType, colorOptions);
    const updated = structuredClone(control);
    for (const change of changes)
      formPointerSet(updated, change.path, change.value);
    return { status: "Prepared", control: updated, changedPaths: changes.map(function(change) {
      return change.path;
    }) };
  } catch (error2) {
    if (!(error2 instanceof Error))
      throw error2;
    return { status: "InvalidProposal", reason: error2.message };
  }
}

// dist/runtime/native-expression-context.js
var ns7 = "Akmii.AIBuilder.Engine.Context.";
var string9 = { kind: "string" };
var raw = { kind: "json-element", nullable: true };
var requirementsType3 = { kind: "object", name: ns7 + "WorkflowExpressionAgentRequirements", constructorParameters: true, members: [
  { name: "ExpressionIntent", type: { kind: "json-element" } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
  { name: "InitialDefinition", type: raw, constructorParameter: false }
] };
var requirementsWriteType2 = { ...requirementsType3, members: [...requirementsType3.members, { name: "Operation", type: string9 }, { name: "Scope", type: string9 }] };
var stateType4 = { kind: "object", name: ns7 + "WorkflowExpressionAgentState", members: [
  { name: "Definition", type: raw },
  { name: "IsSubmitted", type: { kind: "boolean" } },
  { name: "LoadedSamples", type: { kind: "array", element: string9 }, defaultValue: [] }
] };

// dist/runtime/native-expression-submit-tool.js
var text4 = { kind: "string" };
var fieldReferenceType = { kind: "object", name: "System.Object", members: ["type", "prop", "label"].map(function(name) {
  return { name, type: text4 };
}) };
export { createNativeListFrame, prepareNotificationDelete, prepareListSampleRecords, prepareNativeListMaintenance, prepareExistingListChildDraft, decodeNotificationDelete, decodeSampleRecordsReceipt, decodeNativeListMaintenanceReceipt, decodeListChildDraftReceipt, NativeListWriteJournal, NativeBusinessComponentStore, NativeAgentRunStore, runControlStyles };
