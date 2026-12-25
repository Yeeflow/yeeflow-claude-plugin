import "./main-part6.js";
import { resolve3, dirname, lstat4, mkdir, open2, constants2, join3, randomUUID, rename, unlink, link, asJson3, hostname, same26, readdir2, checkIdentity, join4, randomUUID2, VIEW_RULES_HASH, UAT_VIEW_REVISION_20261106, VIEW_CREATE_REVISION_20261106_RULES_HASH, currentAttempt, targetKey, checkedRun, confirmedSubmission, checkedWorkflowLifecycleInput, workflowLifecycleSource, nextWorkflowLifecyclePhase, workflowLifecycleCallData, decodeWorkflowLifecycleResponse, transitionStep, workflowLifecycleSummary, dependsOn, requireInstructionSource, createPreparationRevision, checkBinding, validateWorkflowPreparedBinding, parseEnvelope, interruptedSubmission, validateNoWrite, businessReceipt, connectionOf, native_notification_generated_default, native_public_form_generated_default, validateListWriteReadback, listDefaultStep } from "./main-part6.js";
import { requireValue, canonicalJson, exact, object, int64, assertJson, matchesMcpEndpoint, sha256, text, compileJsonSchema, readJsonPointer, deepFreeze, readNativeFilterCheckpointMetadata, isBuilderWhitespace, nativeFilterEffectiveType, nativeFilterAllowedOperators, NativeFilterClarificationError, requireNativeFilterMetadataValue, requireNativeFilterMetadataSequence, NativeFilterHostException, nativeFilterExceptionType, nativeFilterExceptionMessage, routeNativeFilterTarget, collectNativeFilterFormulaExpressions, collectNativeFilterFormulaFunctions, NativeJsonValueError, serializeNativeJson, nativeDataListMetadataJsonTypes, NativeFilterNullReferenceError, NativeJsonElement, normalizeNativeFilterCurrentElement, nativeFilterSourceFields, nativeFilterScopeFields, readNativeFilterTrustedControlFields, ordinalIgnoreCaseKey, containsNativeFilterFormulaRequirement, nativeFilterFieldContractJsonType, nativeChildAgentRequest, nativeFilterJsonOptions, normalizeNativeFilterPlanRequirement, deserializeNativeJson, nativeFilterInputJsonType, nativeFilterPlanJsonType, readNativeFilterConfigureState, readNativeFilterPlanArtifact, normalizeNativeLookupFilterFields, applyNativeFilterRawSchema, resolveNativeFilterMetadata, validateNativeFilterOutputRawSchema, nativeLayoutResources, prepareViewLayoutUpdate, checkViewPrepareInput, compileViewFilterSchema, buildViewFilter, encodeNativeViewFilterDateRights, withNativeFilterDateSource, validateViewFilter, finishViewFilter, resolveJsonProperty, ProtocolError, checkViewCreateInput, buildViewCreate, finishViewCreate, registeredTool, objectPlanId, isViewCreateInput, isAkAgentKind, DOCUMENT_MCP_CONTRACT_HASHES } from "./main-part0.js";
import { parseMcpBody, view_create_source_generated_default, native_document_library_generated_default, native_form_generated_default } from "./main-part1.js";
import { contentHash, resourceDigest, ExecutionObservation, COMPONENT_PERMISSION_BINDING, readReleaseText, DASHBOARD_SAVE_BINDING, isAkAgentSaveBinding, isAkAgentBinding, validateResult, AKAGENT_EXECUTION_BINDINGS, AKAGENT_SAVE_BINDINGS, isNativeAkAgentSaveInput, validateAkAgentSaveParent, isNativeDashboardSaveInput, validateDashboardSaveDispatch, validateDashboardSaveParent, isComponentPermissionInput, componentPermissionReadbackCall, componentPermissionToolHash, validatePermissionReadbackAction, validateComponentPermissionResponse, validateAkAgentSaveResponse, validateAkAgentResult, validateAkAgentSimulationResponse, validateDashboardSaveResponse, validateReceipt } from "./main-part2.js";
import { openCurrentResourceAuthority, readWorkflowResource, permitsFormReportStatusRepairSnapshots, SCHEDULED_WORKFLOW_DRAFT_BINDING, SCHEDULED_WORKFLOW_EXECUTION_BINDING, SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, isFormReportNativeBinding, FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING, DATA_REPORT_EXECUTION_BINDING, DASHBOARD_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, basic_list_execution_generated_default, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, DATA_REPORT_DRAFT_BINDING, isNativeDataReportDraftInput, validateDataReportDraftParent, isNativeFormReportDraftInput, validateFormReportDraftParent, isNativeScheduledDraftInput, validateScheduledDraftParent, validateDashboardResult, validateDashboardSimulationResponse, validateDataReportDraftResponse, validateDataReportResult, validateDataReportSimulationResponse, validateFormReportDraftResponse, validateFormReportResult, validateFormReportSimulationResponse, validateScheduledDraftSaveResponse } from "./main-part3.js";
import { restoreCatalogSnapshot, restoreResourceSnapshot, isProductionAtomicSnapshotBound, assertWorkflowExecutionAuthority, WORKFLOW_NATIVE_SAVE_BINDING, native_fields_generated_default, native_view_generated_default, isLocalWorkflowBinding, APP_EXECUTION_BINDING, LIST_WORKFLOW_EXECUTION_BINDING, isNativeWorkflowExecutionInput, validateWorkflowSaveResponse, validateWorkflowResult, validateWorkflowSimulationObservation, validateListWorkflowResult, validateListWorkflowSaveResponse, validateAppResult } from "./main-part4.js";


// dist/runtime/local-path.js
import { realpathSync } from "node:fs";
import { realpath as realpath2 } from "node:fs/promises";
async function canonicalLocalPath(path) {
  try {
    return await realpath2(path);
  } catch (error2) {
    if (process.platform !== "win32" || error2?.code !== "EPERM")
      throw error2;
    return realpathSync(path);
  }
}

// dist/runtime/step-file.js
function errorCode(error2) {
  return error2?.code;
}
async function privateDirectory(path) {
  const directory = resolve3(path), parent = dirname(directory);
  if (directory !== parent)
    await privateDirectory(parent);
  const info = await lstat4(directory).catch(async function(error2) {
    if (directory === parent || errorCode(error2) !== "ENOENT")
      throw error2;
    try {
      await mkdir(directory, { mode: 448 });
    } catch (error3) {
      if (errorCode(error3) !== "EEXIST")
        throw error3;
    }
    return lstat4(directory);
  });
  requireValue(info.isDirectory() && await canonicalLocalPath(directory) === directory, "StorePathEscape", "directory");
  return directory;
}
async function readPrivate(path) {
  const file = await open2(path, constants2.O_RDONLY | constants2.O_NOFOLLOW);
  try {
    requireValue((await file.stat()).isFile(), "InvalidStoreFile", "file");
    return await file.readFile("utf8");
  } finally {
    await file.close();
  }
}
async function syncDirectory(path) {
  if (process.platform === "win32")
    return;
  const file = await open2(path, constants2.O_RDONLY);
  try {
    await file.sync();
  } finally {
    await file.close();
  }
}
async function atomicReplace(path, content, fault, revision2) {
  const temporary = join3(dirname(path), "." + randomUUID() + ".tmp");
  const point = function(point2) {
    return fault?.({ point: point2, path, ...revision2 === void 0 ? {} : { revision: revision2 } });
  };
  try {
    await point("beforeWrite");
    const file = await open2(temporary, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await point("afterFileSync");
    await point("beforeRename");
    try {
      requireValue((await lstat4(path)).isFile(), "InvalidStoreFile", "file");
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
    await rename(temporary, path);
    await point("afterRename");
    await syncDirectory(dirname(path));
    await point("afterDirectorySync");
  } finally {
    try {
      await unlink(temporary);
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
  }
}
async function retainFile(path, content) {
  await privateDirectory(dirname(path));
  let file;
  try {
    file = await open2(path, "wx", 384);
  } catch (error2) {
    if (errorCode(error2) !== "EEXIST")
      throw error2;
    requireValue(await readPrivate(path) === content, "RetainedFileMismatch", "file");
    return;
  }
  try {
    await file.writeFile(content, "utf8");
    await file.sync();
  } finally {
    await file.close();
  }
  await syncDirectory(dirname(path));
}
async function linkPrivateFile(path, content) {
  const temporary = join3(dirname(path), "." + randomUUID() + ".tmp"), file = await open2(temporary, "wx", 384);
  try {
    try {
      await file.writeFile(content);
      await file.sync();
    } finally {
      await file.close();
    }
    await link(temporary, path);
  } finally {
    await unlink(temporary);
  }
}
async function createPrivateFile(path, content) {
  await linkPrivateFile(path, content);
  await syncDirectory(dirname(path));
}
async function claimWriter(path, owner) {
  await linkPrivateFile(path, canonicalJson(asJson3(owner)));
}
var LocalWriter = class {
  directory;
  lock;
  recovery;
  constructor(directory) {
    this.directory = directory;
    this.lock = join3(directory, "writer.json");
    this.recovery = join3(directory, "recovery.json");
  }
  async owner() {
    try {
      return JSON.parse(await readPrivate(this.lock));
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return void 0;
      throw error2;
    }
  }
  async recovering() {
    try {
      await lstat4(this.recovery);
      return true;
    } catch (error2) {
      if (errorCode(error2) === "ENOENT")
        return false;
      throw error2;
    }
  }
  async withWriter(action) {
    requireValue(!await this.recovering(), "WriterRecoveryActive", "writer");
    const owner = { token: randomUUID(), pid: process.pid, machine: hostname() };
    try {
      await claimWriter(this.lock, owner);
    } catch (error2) {
      if (errorCode(error2) === "EEXIST")
        throw new Error("LocalWriterConflict");
      throw error2;
    }
    try {
      await syncDirectory(this.directory);
      requireValue(!await this.recovering(), "WriterRecoveryActive", "writer");
      return await action();
    } finally {
      const retained3 = await this.owner();
      if (retained3 && same26(retained3, owner))
        await unlink(this.lock);
    }
  }
  /** Explicit local crash recovery. No timeout, stale lease guessing or automatic lock stealing. */
  async recover(expectedToken) {
    try {
      await claimWriter(this.recovery, { token: randomUUID(), pid: process.pid, machine: hostname() });
    } catch (error2) {
      if (errorCode(error2) === "EEXIST")
        throw new Error("WriterRecoveryActive");
      throw error2;
    }
    try {
      const owner = await this.owner();
      requireValue(owner && owner.token === expectedToken && owner.machine === hostname() && Number.isSafeInteger(owner.pid) && owner.pid > 0, "WriterRecoveryIdentityMismatch", "writer");
      let dead = false;
      try {
        process.kill(owner.pid, 0);
      } catch (error2) {
        dead = errorCode(error2) === "ESRCH";
      }
      requireValue(dead, "WriterStillAliveOrUnverifiable", "writer");
      requireValue(same26(await this.owner(), owner), "WriterRecoveryIdentityMismatch", "writer");
      await unlink(this.lock);
      await syncDirectory(this.directory);
    } finally {
      await unlink(this.recovery);
    }
  }
};
async function runFiles(directory) {
  return (await readdir2(directory)).filter(function(name) {
    return /^[a-f0-9]{64}\.json$/.test(name);
  }).sort();
}

// dist/runtime/managed-update.js
var management = "appbuilder_workflow_manage";
var resourceSave = "appbuilder_resource_save";
var base = ["identity", "target", "change"];
var acceptFields = [...base, "actionRef", "response"];
var managedUpdateInputs = {
  "scheduled management-prepare": [...base, "reads"],
  "scheduled management-claim": [...base, "reads", "approvedRequestHash"],
  "scheduled management-accept": [...acceptFields, "readback"],
  "connection update-prepare": [...base, "reads"],
  "connection update-claim": [...base, "reads", "approvedRequestHash"],
  "connection update-accept": [...acceptFields, "readback"]
};
function read(raw2, toolName, args) {
  const observation = exact(raw2, ["toolName", "arguments", "response"], [], "read");
  const response3 = object(observation.response, "response");
  requireValue(observation.toolName === toolName && same26(observation.arguments, args) && response3.isError !== true, "ManagedReadMismatch", "read");
  return object(parseMcpBody(response3), "response");
}
function connectionInventory(raw2, applicationId) {
  const body = read(raw2, "appbuilder_resource_list", { applicationId, resourceType: "Connection" });
  requireValue(body.Status === 0 && Array.isArray(body.Data) && (body.TotalCount == null || body.TotalCount === body.Data.length), "ConnectionInventoryIncomplete", "Data");
  return body.Data.map(function(item) {
    return object(item, "Connection");
  });
}
function connection(raw2, applicationId, id2) {
  const inventory = connectionInventory(raw2, applicationId);
  const matches = inventory.filter(function(item) {
    return item.ID === id2;
  });
  requireValue(matches.length === 1, "ConnectionTargetMismatch", "ID");
  const selected2 = exact(matches[0], ["ID", "Name", "Type", "Status", "Config"], ["Description", "UserConnectionID"], "Connection");
  requireValue([1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].includes(selected2.Type) && [0, 1, 2, 4, 5].includes(selected2.Status) && typeof selected2.Name === "string" && (selected2.Description == null || typeof selected2.Description === "string") && (selected2.UserConnectionID == null || typeof selected2.UserConnectionID === "string"), "ConnectionSchemaMismatch", "Connection");
  const config = object(selected2.Config, "Config");
  requireValue(Object.keys(config).every(function(key) {
    return ["Environment", "Timeout", "AuthenticationMethod", "AllowedMethods", "AllowedDomains", "BaseUrl"].includes(key);
  }) && (config.AuthenticationMethod === void 0 || config.AuthenticationMethod === "None") && (config.BaseUrl === void 0 || typeof config.BaseUrl === "string" && /^https:\/\/[a-z0-9.-]+\/?$/i.test(config.BaseUrl)) && (config.Environment === void 0 || ["Test", "Prod"].includes(config.Environment)) && (config.Timeout === void 0 || typeof config.Timeout === "number" || typeof config.Timeout === "string" && /^\d+$/.test(config.Timeout)) && (config.AllowedMethods === void 0 || Array.isArray(config.AllowedMethods) && config.AllowedMethods.every(function(v) {
    return ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(v);
  })) && (config.AllowedDomains === void 0 || Array.isArray(config.AllowedDomains) && config.AllowedDomains.every(function(v) {
    return typeof v === "string" && /^[a-z0-9.-]+$/i.test(v);
  })), "ConnectionRequiresPrivateConfigurationHost", "Config");
  return { selected: selected2, rows: inventory.map(function({ ID, Name }) {
    return { ID, Name };
  }) };
}
function schedule(raw2, applicationId, workflowId) {
  const state2 = read(raw2, management, { applicationId, workflowId, action: "GetStatus" });
  requireValue(state2.Status === "Read" && state2.WorkflowId === workflowId && [0, 1, 2].includes(state2.DefinitionStatus), "SchedulePublishedStatusRequired", "DefinitionStatus");
  const definitionId = int64(state2.DefinitionId, "DefinitionId");
  const snapshot = state2.Schedule == null ? void 0 : object(state2.Schedule, "Schedule");
  const entries = snapshot?.Entries;
  const complete = snapshot?.HasMore === false && Array.isArray(entries) && snapshot.TotalCount === entries.length;
  const nextRunTime = state2.DefinitionStatus === 1 && complete && typeof snapshot.NextRunTime === "string" && entries.some(function(entry) {
    return entry?.IsRun === true && entry.ExecuteTime === snapshot.NextRunTime;
  }) ? snapshot.NextRunTime : null;
  return {
    definitionId,
    state: state2.DefinitionStatus,
    complete,
    nextRunTime,
    timeBasis: snapshot?.TimeBasis ?? null,
    timeZone: snapshot?.TimeZone ?? null
  };
}
async function managedUpdate(command, input2, store, catalog) {
  assertJson(input2);
  if (command.endsWith("-accept"))
    exact(input2, acceptFields, ["directory", "readback"], "input");
  else if (command.endsWith("-claim"))
    exact(input2, [...base, "approvedRequestHash"], ["directory", "reads"], "input");
  else
    exact(input2, managedUpdateInputs[command], ["directory"], "input");
  const identity2 = input2.identity;
  checkIdentity(identity2);
  const isSchedule = command.startsWith("scheduled ");
  const target2 = exact(input2.target, ["applicationId", isSchedule ? "workflowId" : "connectionId"], [], "target");
  const applicationId = int64(target2.applicationId), id2 = int64(isSchedule ? target2.workflowId : target2.connectionId);
  const run = await store.loadRun(identity2.runId);
  const accept = command.endsWith("-accept");
  requireValue(matchesMcpEndpoint(identity2) && same26(identity2, run.identity) && (accept || !run.cancelled) && run.steps.some(function(step) {
    return step.definition.target.applicationId === applicationId;
  }), "ManagedRunMismatch", "identity");
  const change = isSchedule ? exact(input2.change, ["action"], [], "change") : exact(input2.change, [], ["Name", "Description"], "change");
  if (isSchedule)
    requireValue(change.action === "Enable" || change.action === "Disable", "InvalidScheduleAction", "action");
  if (!isSchedule)
    requireValue(Object.keys(change).length > 0 && Object.values(change).every(function(value) {
      return typeof value === "string";
    }), "InvalidConnectionChange", "change");
  const desired = change.action === "Enable" ? 1 : 2;
  const intentHash = contentHash(asJson3({ identity: identity2, target: target2, change }));
  const path = join4(store.directory, "managed-" + contentHash(asJson3({ target: target2, endpoint: identity2.endpoint })) + ".json");
  return new LocalWriter(store.directory).withWriter(async function() {
    let history = [];
    try {
      const record3 = JSON.parse(await readPrivate(path));
      requireValue(Array.isArray(record3.history) && contentHash(record3.history) === record3.hash, "ManagedRecordMismatch", "record");
      history = record3.history;
    } catch (error2) {
      if (errorCode(error2) !== "ENOENT")
        throw error2;
    }
    const save = function() {
      return atomicReplace(path, JSON.stringify({ history, hash: contentHash(asJson3(history)) }));
    };
    const prior = history.find(function(row) {
      return row.intentHash === intentHash;
    });
    if (accept) {
      requireValue(prior?.actionRef && prior.actionRef === input2.actionRef && !prior.finished, "ManagedClaimRequired", "actionRef");
      const raw2 = input2.response;
      try {
        const body = object(parseMcpBody(raw2), "response");
        if (isSchedule && prior.expected && raw2.isError !== true && body.WorkflowId === id2 && body.DefinitionId === prior.expected && (body.Status === "Failed" || body.Status === "Succeeded" && body.DefinitionStatus === desired)) {
          prior.finished = true;
          await save();
          if (body.Status === "Failed")
            return { status: "Failed", automaticReplay: false };
          return { status: "Succeeded", proof: "WriteAcknowledged", definitionId: prior.expected, requestedStatus: desired };
        }
        if (!isSchedule && raw2.isError !== true && body.Status === 0 && body.Data === true) {
          prior.finished = true;
          await save();
          return { status: "Succeeded", proof: "WriteAcknowledged" };
        }
      } catch {
      }
      return { status: "Unknown", automaticReplay: false };
    }
    requireValue(!history.some(function(row) {
      return row.actionRef && !row.finished;
    }) && !prior?.actionRef, "ManagedAlreadyClaimed", "target");
    const claim = async function(record3, nativeInvocation2) {
      requireValue(sha256(input2.approvedRequestHash) === record3.requestHash, "ManagedApprovalMismatch", "approvedRequestHash");
      record3.actionRef = randomUUID2();
      delete record3.nativeInvocation;
      await save();
      return { status: "Ready", requestHash: record3.requestHash, actionRef: record3.actionRef, nativeInvocation: nativeInvocation2 };
    };
    if (command.endsWith("-claim") && prior?.nativeInvocation) {
      requireValue(contentHash(asJson3({ nativeInvocation: prior.nativeInvocation, intentHash })) === prior.requestHash, "ManagedRecordMismatch", "request");
      return claim(prior, prior.nativeInvocation);
    }
    let nativeInvocation, expected, legacyBaseline;
    if (isSchedule) {
      const reads = exact(input2.reads, ["metadata", "status"], [], "reads");
      const metadata2 = object(reads.metadata, "metadata");
      const key = text(object(metadata2.arguments, "arguments").key, "key");
      const workflow = read(metadata2, "appbuilder_workflow_metadata_get", { applicationId, key });
      requireValue(workflow.WorkflowType === 3 && workflow.ListSetId === applicationId && workflow.ProcessModelId === id2 && workflow.Key === key && workflow.Published === true, "ScheduledPublicationTargetMismatch", "metadata");
      const state2 = schedule(reads.status, applicationId, id2);
      if (state2.state === desired)
        return { status: "AlreadyInRequestedState", schedule: state2 };
      legacyBaseline = [state2.definitionId, state2.state];
      expected = state2.definitionId;
      nativeInvocation = { toolName: management, arguments: { applicationId, workflowId: id2, action: change.action } };
    } else {
      const { selected: selected2, rows: rows3 } = connection(input2.reads, applicationId, id2);
      const updated = { ...selected2, ...change };
      const name = text(updated.Name, "Name").trim();
      requireValue(name && name === updated.Name && !rows3.some(function(row) {
        return row.ID !== id2 && String(row.Name).trim().toLowerCase() === name.toLowerCase();
      }) && !same26(updated, selected2) && (change.Description === void 0 || (selected2.Type === 6 ? typeof change.Description === "string" && change.Description.trim() : change.Description === "")), "InvalidConnectionChange", "change");
      requireValue(catalog, "ConnectionCatalogRequired", "catalog");
      const { allowedScopes } = await catalog.resolveInstruction("AppAgent");
      const schema = await (await openCurrentResourceAuthority(catalog)).read("schemas/app/connection/schema.json", allowedScopes);
      compileJsonSchema(JSON.parse(schema.content)).validate(asJson3(updated), asJson3(selected2));
      legacyBaseline = selected2;
      nativeInvocation = { toolName: resourceSave, arguments: { applicationId, resourceType: "Connection", deleteMissing: false, items: [updated] } };
    }
    if (command.endsWith("-prepare")) {
      const requestHash = contentHash(asJson3({ nativeInvocation, intentHash }));
      const prepared2 = { intentHash, requestHash, nativeInvocation, ...expected ? { expected } : {} };
      if (prior)
        Object.assign(prior, prepared2);
      else
        history.push(prepared2);
      await save();
      return { status: "Prepared", requestHash };
    }
    const baseline = contentHash(asJson3(legacyBaseline));
    requireValue(prior && prior.requestHash === contentHash(asJson3({ nativeInvocation, intentHash, baseline })), "ManagedApprovalMismatch", "approvedRequestHash");
    return claim(prior, nativeInvocation);
  });
}

// dist/runtime/plan-definition-checks.js
function readDefinitionChecks(raw2) {
  if (!Array.isArray(raw2))
    return [{ issue: "Expected an array of definition checks." }];
  return raw2.map(function(item) {
    if (!isRecord(item) || !Object.hasOwn(item, "expected"))
      return { issue: "Missing expected value." };
    const { path, expected, stepKey, binding, pageId } = item;
    if (typeof path !== "string" || !path.startsWith("/") || /~(?![01])/.test(path))
      return { issue: "Invalid definition path." };
    if (stepKey !== void 0 && (typeof stepKey !== "string" || !stepKey.trim()))
      return { issue: "Invalid step key." };
    if (binding !== void 0 && (typeof binding !== "string" || !binding.trim()))
      return { issue: "Invalid field binding." };
    if (pageId !== void 0 && (!binding || typeof pageId !== "string" || !pageId.trim()))
      return { issue: "Expected a page ID and field binding." };
    if (Object.keys(item).some(function(key) {
      return !["path", "expected", "stepKey", "binding", "pageId"].includes(key);
    }))
      return { issue: "Unknown definition check property." };
    return { path, expected, ...pageId === void 0 ? {} : { pageId }, ...binding === void 0 ? {} : { binding }, ...stepKey === void 0 ? {} : { stepKey } };
  });
}
function isRecord(value) {
  return value != null && typeof value === "object" && !Array.isArray(value);
}
function boundControl(definition, binding, pageId) {
  const matches = [];
  function visit2(node) {
    if (!isRecord(node))
      return;
    if (node.binding === binding)
      matches.push(node);
    if (Array.isArray(node.children))
      node.children.forEach(visit2);
  }
  if (!isRecord(definition))
    return;
  const graph = isRecord(definition.definition) ? definition.definition : definition;
  if (isRecord(graph) && Array.isArray(graph.pageurls)) {
    for (const page of graph.pageurls) {
      if (isRecord(page) && (pageId === void 0 || page.id === pageId) && page.formdef)
        visit2(page.formdef);
    }
    if (matches.length > 1)
      return null;
  } else if (pageId === void 0 && definition.LayoutView !== void 0)
    visit2(definition.LayoutView);
  return matches.length === 1 ? matches[0] : void 0;
}
function completeNewFormRequiredFlags(definition, requirements2, stepKey) {
  let result = definition;
  for (const requirement of requirements2) {
    for (const check2 of requirement.definitionChecks ?? []) {
      if ("issue" in check2 || check2.pageId || !check2.binding || check2.path !== "/attrs/required" || check2.expected !== true || (check2.stepKey ?? stepKey) !== stepKey)
        continue;
      const control = boundControl(result, check2.binding);
      if (!control || !["input", "textarea", "lookup", "datepicker"].includes(String(control.type)) || control.readonly === true || !isRecord(control.attrs) || control.attrs.readonly === true || Object.hasOwn(control.attrs, "required"))
        continue;
      if (result === definition)
        result = structuredClone(definition);
      const target2 = boundControl(result, check2.binding);
      target2.attrs.required = true;
    }
  }
  return result;
}
function planDefinitionEvidence(requirements2, rootStep, definitionFor) {
  const evidence = requirements2.flatMap(function({ sourceText, design, definitionChecks }) {
    return (definitionChecks ?? []).map(function(check2) {
      if ("issue" in check2)
        return { sourceText, design, stepKey: rootStep, status: "CannotCheck", detail: check2.issue };
      const stepKey = check2.stepKey ?? rootStep;
      const definition = definitionFor(stepKey);
      const root = definition !== void 0 && check2.binding ? boundControl(definition, check2.binding, check2.pageId) : definition;
      const scope2 = {
        sourceText,
        design,
        stepKey,
        ...check2.binding ? { binding: check2.binding } : {},
        ...check2.pageId ? { pageId: check2.pageId } : {},
        path: check2.path
      };
      if (check2.binding && root === null)
        return {
          ...scope2,
          status: "CannotCheck",
          detail: check2.pageId ? "Multiple controls share this binding on the page." : "Multiple controls share this binding. Specify pageId."
        };
      const actual = root === void 0 ? void 0 : readJsonPointer(root, check2.path);
      let status = "AwaitingDefinition";
      if (definition !== void 0)
        status = actual !== void 0 && same26(actual, check2.expected) ? "Matched" : "MissingOrDifferent";
      return { ...scope2, status };
    });
  });
  return evidence.length ? { definitionEvidence: evidence } : {};
}
function plannedDefinition(input2) {
  const definition = input2.definition;
  if (input2.objectKind === "ListWorkflowBundle" && isRecord(definition) && isRecord(definition.logical))
    return definition.logical.definition;
  if (input2.objectKind === "Workflow" && isRecord(definition) && isRecord(definition.request) && isRecord(definition.request.detail) && definition.request.componentType === "ScheduleForm") {
    const detail = definition.request.detail;
    if (typeof detail.Settings === "string" && typeof detail.DefResource === "string")
      return { ...detail, Settings: JSON.parse(detail.Settings), definitionJson: JSON.parse(readWorkflowResource(detail.DefResource).text) };
  }
  return definition;
}
function checkPlannedUpdate(plan2, definition, code = "ObjectDefinitionPlanMismatch") {
  if (!plan2?.workflowRequirements?.length)
    return;
  const key = plan2.step.stepKey;
  const evidence = planDefinitionEvidence(plan2.workflowRequirements, key, function(id2) {
    return id2 === key ? definition : void 0;
  });
  const failed = evidence.definitionEvidence?.find(function(item) {
    return item.status !== "Matched";
  });
  requireValue(!failed, code, failed && "path" in failed ? failed.path : key);
}

// dist/runtime/logger.js
import { createHash as createHash5 } from "node:crypto";
import { performance as performance5 } from "node:perf_hooks";

// dist/runtime/log-policy.generated.js
var log_policy_generated_default = { "sourceHash": "dba7d55dd9e15e86ac233ff843f3e7653b41bac81a2488137cec8664789dbffb", "policy": { "version": "1.0", "spec": "Plugin-debugging-and-logging.md", "implementationStatus": "T02-runtime-implemented; host/CLI integration and release validation pending", "format": "jsonl", "stdoutReservedForProtocol": true, "redaction": "event-field-allowlist + recursive sensitive filtering + free-text sanitization; opaque payloads omitted", "maxEventBytes": 16384, "rotationFileBytes": 10485760, "maxEnvironmentBytes": 104857600, "diagnosticMaxDurationSeconds": 1800, "automaticUpload": false, "runtimeLevelOption": "--log-level", "runtimeDiagnosticDurationOption": "--diagnostic-seconds", "logSchemaVersion": "1.0" }, "environments": { "production": { "defaultLevel": "INFO", "allowedRuntimeLevels": ["info", "warn", "error", "debug"], "retentionDays": 14, "temporaryLevels": ["debug"], "filePathPattern": ".ai-builder/logs/shared-builder/production/YYYY-MM-DD/<processInstanceId>.jsonl", "payloadBodyLogging": false }, "uat": { "defaultLevel": "DEBUG", "allowedRuntimeLevels": ["info", "warn", "error", "debug", "trace"], "retentionDays": 7, "temporaryLevels": ["trace"], "filePathPattern": ".ai-builder/logs/shared-builder/uat/YYYY-MM-DD/<processInstanceId>.jsonl", "payloadBodyLogging": false } } };

// dist/runtime/log-file.js
import { access, chmod, mkdir as mkdir2, lstat as lstat5, open as open3, readdir as readdir3, stat, unlink as unlink2 } from "node:fs/promises";
import { constants as constants3 } from "node:fs";
import { join as join5, resolve as resolve4, isAbsolute as isAbsolute2 } from "node:path";
var FileLogSink = class _FileLogSink {
  options;
  environmentRoot;
  path;
  handle;
  active;
  activePath;
  lease;
  bytes = 0;
  rotation = 0;
  currentPath;
  constructor(options, environmentRoot, path) {
    this.options = options;
    this.environmentRoot = environmentRoot;
    this.path = path;
    this.currentPath = path;
  }
  static async create(options) {
    requireValue(isAbsolute2(options.projectRoot) && ["uat", "production"].includes(options.environment) && /^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), "InvalidLogPath", "logging");
    const root = resolve4(options.projectRoot);
    requireValue(await canonicalLocalPath(root) === root && (await stat(root)).isDirectory(), "InvalidProjectRoot", "logging");
    await access(root, constants3.W_OK);
    let directory = root;
    const date = (options.now?.() ?? /* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    for (const segment of [".ai-builder", "logs", "shared-builder", options.environment, date]) {
      directory = join5(directory, segment);
      await mkdir2(directory, { mode: 448 }).catch(function(error2) {
        if (error2.code !== "EEXIST")
          throw error2;
      });
      const info = await lstat5(directory);
      requireValue(info.isDirectory() && !info.isSymbolicLink(), "LogPathEscape", "logging");
      await chmod(directory, 448);
    }
    const sink = new _FileLogSink(options, join5(root, ".ai-builder/logs/shared-builder", options.environment), join5(directory, options.processInstanceId + ".jsonl"));
    try {
      sink.lease = await open3(sink.path + ".lease", "wx", 384);
      sink.active = await open3(sink.path + ".active", "wx", 384);
      sink.activePath = sink.path + ".active";
      sink.handle = await open3(sink.path, "wx", 384);
      await sink.clean();
      return sink;
    } catch (error2) {
      await sink.handle?.close();
      if (sink.active) {
        await sink.active.close();
        await unlink2(sink.activePath).catch(function() {
        });
      }
      if (sink.lease) {
        await sink.lease.close();
        await unlink2(sink.path + ".lease").catch(function() {
        });
      }
      throw error2;
    }
  }
  async write(line) {
    requireValue(this.handle, "LogSinkClosed", "logging");
    const size = Buffer.byteLength(line);
    if (this.bytes + size > log_policy_generated_default.policy.rotationFileBytes) {
      await this.handle.close();
      this.handle = void 0;
      await this.active?.close();
      this.active = void 0;
      if (this.activePath)
        await unlink2(this.activePath);
      this.activePath = void 0;
      this.currentPath = this.path.replace(/\.jsonl$/, ".".concat(++this.rotation, ".jsonl"));
      this.active = await open3(this.currentPath + ".active", "wx", 384);
      this.activePath = this.currentPath + ".active";
      this.handle = await open3(this.currentPath, "wx", 384);
      this.bytes = 0;
      await this.clean();
    }
    await this.handle.writeFile(line, "utf8");
    this.bytes += size;
  }
  async close() {
    await this.handle?.close();
    this.handle = void 0;
    await this.active?.close();
    this.active = void 0;
    if (this.activePath)
      await unlink2(this.activePath).catch(function(error2) {
        if (error2.code !== "ENOENT")
          throw error2;
      });
    this.activePath = void 0;
    await this.lease?.close();
    this.lease = void 0;
    await unlink2(this.path + ".lease").catch(function(error2) {
      if (error2.code !== "ENOENT")
        throw error2;
    });
  }
  async clean() {
    const cutoff = (this.options.now?.() ?? /* @__PURE__ */ new Date()).getTime() - log_policy_generated_default.environments[this.options.environment].retentionDays * 864e5;
    const files = [];
    for (const day of await readdir3(this.environmentRoot, { withFileTypes: true })) {
      if (!day.isDirectory() || !/^\d{4}-\d{2}-\d{2}$/.test(day.name))
        continue;
      for (const file of await readdir3(join5(this.environmentRoot, day.name), { withFileTypes: true })) {
        if (!file.isFile() || !/^[A-Za-z0-9_-]+(?:\.\d+)?\.jsonl$/.test(file.name))
          continue;
        const path = join5(this.environmentRoot, day.name, file.name);
        const info = await stat(path).catch(function() {
          return null;
        });
        if (!info)
          continue;
        const active = await lstat5(path + ".active").then(function() {
          return true;
        }, function() {
          return false;
        });
        files.push({ path, size: info.size, modified: info.mtimeMs, active });
      }
    }
    let total = files.reduce(function(sum2, file) {
      return sum2 + file.size;
    }, 0);
    for (const file of files.sort(function(a, b) {
      return a.modified - b.modified;
    })) {
      if (file.active || file.modified >= cutoff && total <= log_policy_generated_default.policy.maxEnvironmentBytes)
        continue;
      if (await lstat5(file.path + ".active").then(function() {
        return true;
      }, function() {
        return false;
      }))
        continue;
      await unlink2(file.path).catch(function(error2) {
        if (error2.code !== "ENOENT")
          throw error2;
      });
      total -= file.size;
    }
  }
};

// dist/runtime/logger.js
var weights = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4 };
var digest = function(value) {
  return createHash5("sha256").update(value).digest("hex");
};
var opaque = function(value) {
  const type3 = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  return typeof value === "string" ? { type: type3, length: Buffer.byteLength(value), hash: digest(value) } : { type: type3 };
};
var sensitive = /token|secret|password|credential|authorization|headers?|cookie|config|prompt|message|cause|stack|definition|payload|attachment|records?|codeBody|expression|content|draft|resourceBody/i;
var detailKeys = /* @__PURE__ */ new Set([
  "invalidPaths",
  "parameterKeys",
  "relativePaths",
  "expectedType",
  "actualType",
  "dataType",
  "statusType",
  "idSource",
  "fieldCount",
  "triggerCount",
  "preservedCount",
  "isError",
  "automaticReadback",
  "automaticReplay",
  "cacheSource",
  "refreshReason",
  "queueWaitMs",
  "bytes",
  "exitCode",
  "timeoutSource",
  "cancellationSource",
  "loggingDegraded",
  "loggingErrorCode",
  "opaque",
  "nested",
  "revision",
  "expectedRevision",
  "evidenceLevel",
  "pausedBy",
  "recoveryDiscovery",
  "actualStatus",
  "systemErrorCode",
  "systemOperation",
  "inputStage",
  "line",
  "column",
  "expectedConst",
  "actualConst"
]);
var contextKeys = /* @__PURE__ */ new Set([
  "requestId",
  "traceId",
  "parentRequestId",
  "runId",
  "planRef",
  "stepKey",
  "attempt",
  "actionRef",
  "objectKind",
  "operation",
  "targetRef",
  "adapterBinding",
  "toolName",
  "contractHash",
  "resourceSnapshotHash",
  "artifactHash",
  "requestHash"
]);
var identities = /* @__PURE__ */ new Set(["runId", "planRef", "targetRef", "actionRef", "serverRequestId"]);
function sanitizeText(value) {
  return value.replace(/https?:\/\/\S+|Bearer\s+\S+|\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/gi, "[redacted]").replace(/(?:token|secret|password|api[_-]?key|authorization)\s*[:=]\s*[^\s,;]+/gi, "[redacted]").replace(/(?:[A-Z]:\\|\/Users\/|\/home\/|\/private\/|\/tmp\/)[^\s]*/g, "[path]");
}
function label(value) {
  if (typeof value !== "string")
    return "unavailable";
  const cleaned = sanitizeText(value);
  return /^[A-Za-z0-9_.:/~[\]-]{1,256}$/.test(cleaned) ? cleaned : "[redacted:".concat(digest(value).slice(0, 16), "]");
}
function isDashboardFieldPath(path) {
  return path.length <= 190 && /^(?:\/?LayoutView|actions|step|tempVars|filterVars|formAction|setvar_var|setvar_val|edit|page|control|attrs)(?:[/.](?:[a-zA-Z_][a-zA-Z0-9_-]{0,38}|\d{1,6}))*$/.test(path) && !/secret|token|password|authorization|cookie|api[_-]?key|bearer/i.test(path);
}
function redactDetails(value, depth = 0, seen = /* @__PURE__ */ new Set()) {
  if (depth > 8)
    return opaque(value);
  if (typeof value === "string") {
    if (value.startsWith("{") || value.startsWith("[") || value.length >= 24 && /^[A-Za-z0-9+/=_-]+$/.test(value))
      return opaque(value);
    return label(value);
  }
  if (value === null || typeof value === "boolean")
    return value;
  if (typeof value === "number")
    return Number.isFinite(value) ? value : "unavailable";
  if (typeof value !== "object" || seen.has(value))
    return opaque(value);
  seen.add(value);
  let result;
  if (Array.isArray(value))
    result = value.slice(0, 100).map(function(item) {
      return redactDetails(item, depth + 1, seen);
    });
  else {
    const safe = /* @__PURE__ */ Object.create(null);
    for (const [key, item] of Object.entries(value).slice(0, 100)) {
      if (sensitive.test(key))
        continue;
      if (key === "invalidPaths" && Array.isArray(item) && item.length === 1 && typeof item[0] === "string" && isDashboardFieldPath(item[0])) {
        safe[key] = [item[0]];
        continue;
      }
      if (key === "schemaPath" && typeof item === "string" && /^(?:\/[A-Za-z0-9_$-]+)*\/const$/.test(item)) {
        safe[key] = item;
        continue;
      }
      if (detailKeys.has(key))
        safe[key] = key === "opaque" ? opaque(item) : redactDetails(item, depth + 1, seen);
    }
    result = safe;
  }
  seen.delete(value);
  return result;
}
function numbers(value) {
  if (!value || typeof value !== "object")
    return {};
  const allowed = /* @__PURE__ */ new Set([
    "fields",
    "controls",
    "nodes",
    "records",
    "inputBytes",
    "artifactBytes",
    "temperature",
    "startup",
    "read",
    "model",
    "build",
    "compile",
    "validate",
    "diff",
    "prepare",
    "handoff",
    "save",
    "publish",
    "receipt",
    "recovery",
    "userWait",
    "queueWait",
    "modelCalls",
    "mcpCalls",
    "fileReads",
    "fileWrites",
    "cacheHits",
    "cacheMisses",
    "cacheRefreshes",
    "initializations",
    "reuses",
    "retries",
    "repairs",
    "inputTokens",
    "outputTokens"
  ]);
  return Object.fromEntries(Object.entries(value).filter(function([key, val]) {
    return allowed.has(key) && (typeof val === "number" && Number.isFinite(val) && val >= 0 || key === "temperature" && ["cold", "warm"].includes(String(val)));
  }));
}
var RuntimeLogger = class {
  options;
  sequence = 0;
  queue = [];
  pumping;
  closed = false;
  fallbackCount = 0;
  droppedCount = 0;
  traceCount = 0;
  degraded = false;
  utc;
  monotonic;
  started;
  capacity;
  baseLevel;
  requested;
  diagnosticMs;
  levelSource;
  constructor(options) {
    this.options = options;
    requireValue(["uat", "production"].includes(options.environment), "InvalidEnvironment", "logging");
    requireValue(/^[a-zA-Z0-9_-]{1,80}$/.test(options.processInstanceId), "InvalidProcessId", "logging");
    this.utc = options.utcNow ?? function() {
      return /* @__PURE__ */ new Date();
    };
    this.monotonic = options.monotonicNow ?? function() {
      return performance5.now();
    };
    this.started = this.monotonic();
    this.capacity = options.queueCapacity ?? 256;
    requireValue(Number.isSafeInteger(this.capacity) && this.capacity > 0, "InvalidQueueCapacity", "logging");
    requireValue(Number.isSafeInteger(options.traceEvery ?? 1) && (options.traceEvery ?? 1) > 0, "InvalidTraceSampling", "logging");
    const policy2 = log_policy_generated_default.environments[options.environment];
    this.baseLevel = policy2.defaultLevel;
    const value = options.logLevel ?? options.env?.YEEFLOW_BUILDER_LOG_LEVEL;
    this.levelSource = options.logLevel !== void 0 ? "explicit" : value !== void 0 ? "environment" : "package-default";
    requireValue(value === void 0 || policy2.allowedRuntimeLevels.includes(value.toLowerCase()), "InvalidLogLevel", "YEEFLOW_BUILDER_LOG_LEVEL");
    this.requested = value?.toUpperCase() ?? this.baseLevel;
    if (policy2.temporaryLevels.includes(this.requested.toLowerCase())) {
      const duration = options.diagnosticSeconds ?? options.env?.YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS;
      requireValue(duration && /^\d+$/.test(duration) && Number(duration) >= 1 && Number(duration) <= log_policy_generated_default.policy.diagnosticMaxDurationSeconds, "InvalidDiagnosticDuration", "YEEFLOW_BUILDER_DIAGNOSTIC_SECONDS");
      this.diagnosticMs = Number(duration) * 1e3;
    }
  }
  effectiveConfiguration() {
    const active = this.diagnosticMs !== void 0 && this.monotonic() - this.started < this.diagnosticMs;
    const level = this.diagnosticMs === void 0 || active ? this.requested : this.baseLevel;
    return {
      environment: this.options.environment,
      level,
      source: active ? "temporary" : this.diagnosticMs !== void 0 ? "package-default-after-expiry" : this.levelSource,
      ...active ? { expiresInMs: Math.max(0, this.diagnosticMs - (this.monotonic() - this.started)), expiresAt: new Date(this.utc().getTime() + Math.max(0, this.diagnosticMs - (this.monotonic() - this.started))).toISOString() } : {},
      policyVersion: log_policy_generated_default.policy.version,
      policyHash: log_policy_generated_default.sourceHash,
      path: this.options.sink.path ?? "stderr-or-custom-sink",
      loggingDegraded: this.degraded,
      droppedCount: this.droppedCount,
      queueLength: this.queue.length
    };
  }
  log(input2) {
    try {
      if (this.closed) {
        this.fail("LoggerClosed");
        return;
      }
      requireValue(Object.hasOwn(weights, input2.level) && ["runtime.started", "stage.started", "stage.finished", "step.transitioned", "run.statistics", "runtime.error", "logging.degraded"].includes(input2.event) && ["Runtime", "CLI", "Worker", "Bridge", "HostMcpAdapter", "Catalog", "Store"].includes(input2.component), "InvalidLogRecord", "logging");
      const urgent = input2.level === "WARN" || input2.level === "ERROR" || input2.status === "Unknown";
      if (!urgent && weights[input2.level] < weights[this.effectiveConfiguration().level])
        return;
      if (!urgent && input2.level === "TRACE" && this.traceCount++ % (this.options.traceEvery ?? 1) !== 0) {
        this.droppedCount++;
        return;
      }
      const record3 = {
        logSchemaVersion: log_policy_generated_default.policy.logSchemaVersion,
        timestamp: this.utc().toISOString(),
        level: input2.level,
        event: input2.event,
        component: input2.component,
        environment: this.options.environment,
        host: this.options.host,
        pluginVersion: label(this.options.pluginVersion),
        sdkVersion: label(this.options.sdkVersion),
        processInstanceId: this.options.processInstanceId,
        eventSequence: ++this.sequence,
        droppedCount: this.droppedCount
      };
      if (input2.context)
        for (const [key, value] of Object.entries(input2.context)) {
          if (!contextKeys.has(key))
            continue;
          record3[key] = identities.has(key) ? "id:".concat(digest(String(value)).slice(0, 24)) : key === "attempt" ? Number.isSafeInteger(value) ? value : "unavailable" : label(value);
        }
      for (const key of ["status", "phase", "errorCode", "retryDisposition", "observationSource", "modelName", "modelVersion"])
        if (input2[key] !== void 0)
          record3[key] = label(input2[key]);
      if (input2.serverRequestId)
        record3.serverRequestId = "id:".concat(digest(input2.serverRequestId).slice(0, 24));
      if (typeof input2.durationMs === "number" && Number.isFinite(input2.durationMs) && input2.durationMs >= 0)
        record3.durationMs = input2.durationMs;
      if (input2.complete !== void 0)
        record3.complete = input2.complete === true && !this.degraded && this.droppedCount === 0;
      for (const key of ["workload", "timings", "counters"])
        if (input2[key])
          record3[key] = numbers(input2[key]);
      if (input2.details)
        record3.details = redactDetails(input2.details);
      let line = JSON.stringify(record3);
      if (Buffer.byteLength(line) + 1 > log_policy_generated_default.policy.maxEventBytes) {
        delete record3.details;
        delete record3.workload;
        delete record3.timings;
        delete record3.counters;
        record3.truncated = true;
        line = JSON.stringify(record3);
      }
      if (this.queue.length >= this.capacity) {
        this.droppedCount++;
        this.fail("QueueFull");
        if (urgent)
          this.fallback(line + "\n");
        return;
      }
      this.queue.push(line + "\n");
      this.pump();
    } catch {
      this.fail("SerializationFailed");
    }
  }
  pump() {
    var _this = this;
    if (this.pumping)
      return;
    this.pumping = (async function() {
      while (_this.queue.length) {
        const line = _this.queue.shift();
        try {
          await _this.options.sink.write(line);
        } catch {
          _this.fail("SinkWriteFailed");
          _this.fallback(line);
        }
      }
    })().finally(function() {
      _this.pumping = void 0;
      if (_this.queue.length)
        _this.pump();
    });
  }
  fail(code) {
    this.degraded = true;
    this.fallback(JSON.stringify({
      logSchemaVersion: log_policy_generated_default.policy.logSchemaVersion,
      timestamp: this.utc().toISOString(),
      level: "WARN",
      event: "logging.degraded",
      component: "Runtime",
      environment: this.options.environment,
      host: this.options.host,
      pluginVersion: label(this.options.pluginVersion),
      sdkVersion: label(this.options.sdkVersion),
      processInstanceId: this.options.processInstanceId,
      eventSequence: ++this.sequence,
      loggingDegraded: true,
      errorCode: code,
      droppedCount: this.droppedCount
    }) + "\n");
  }
  fallback(line) {
    if (this.fallbackCount++ >= 32)
      return;
    try {
      (this.options.stderr ?? function(line2) {
        process.stderr.write(line2);
      })(line);
    } catch {
    }
  }
  async flush() {
    while (this.pumping || this.queue.length) {
      this.pump();
      await this.pumping;
    }
  }
  async close() {
    if (this.closed)
      return;
    this.closed = true;
    await this.flush();
    try {
      await this.options.sink.close();
    } catch {
      this.fail("SinkCloseFailed");
    }
  }
  markUnavailable() {
    this.fail("FileLoggingUnavailable");
  }
};
async function createRuntimeLogger(options) {
  let sink;
  let unavailable = false;
  try {
    sink = await FileLogSink.create({ projectRoot: options.projectRoot, environment: options.environment, processInstanceId: options.processInstanceId });
  } catch {
    unavailable = true;
    sink = { async write() {
      throw new Error("FileLoggingUnavailable");
    }, async close() {
    } };
  }
  let logger;
  try {
    logger = new RuntimeLogger({ ...options, sink });
  } catch (error2) {
    await sink.close();
    throw error2;
  }
  if (unavailable)
    logger.markUnavailable();
  return logger;
}

// dist/runtime/prepare-view.js
import { performance as performance6 } from "node:perf_hooks";

// dist/runtime/native-date-context.js
import { createHash as createHash6 } from "node:crypto";
var retainedContexts = /* @__PURE__ */ new WeakMap();
var maxDateTimeTicks = 3155378975999999999n;
var json18 = function(value) {
  assertJson(value);
  return value;
};
var same27 = function(a, b) {
  return canonicalJson(json18(a)) === canonicalJson(json18(b));
};
function dateTimeTicks(value, path) {
  requireValue(typeof value === "string" && /^(0|[1-9]\d*)$/.test(value) && value.length <= 19 && BigInt(value) <= maxDateTimeTicks, "InvalidNativeDateTicks", path);
}
function offsetTicks(value) {
  requireValue(typeof value === "string" && /^(0|-?[1-9]\d*)$/.test(value) && value.length <= 20 && BigInt(value) >= -9223372036854775808n && BigInt(value) <= 9223372036854775807n, "InvalidNativeDateOffsetTicks", "offsetTicks");
}
function checkedIdentity2(value) {
  const identity2 = exact(value, ["environment", "host", "endpoint", "connectionIdentity", "runId", "planRef", "planHash"], [], "identity");
  requireValue(["uat", "production"].includes(String(identity2.environment)) && ["codex", "claude", "workbuddy", "product"].includes(String(identity2.host)), "NativeDateIdentityMismatch", "identity");
  for (const key of ["endpoint", "connectionIdentity", "runId", "planRef"])
    text(identity2[key], "identity.".concat(key));
  if (identity2.planHash !== identity2.runId)
    sha256(identity2.planHash, "identity.planHash");
  return deepFreeze(structuredClone(value));
}
function checkedSourceIdentity(value) {
  const identity2 = exact(value, ["hostId", "runtimeIdentity", "sourceIdentity"], [], "sourceHostIdentity");
  for (const key of Object.keys(identity2))
    text(identity2[key], "sourceHostIdentity.".concat(key));
  return deepFreeze(structuredClone(value));
}
function checkedRawContent(value, path) {
  const raw2 = exact(value, ["format", "encoding", "content", "contentHash"], [], path);
  text(raw2.format, "".concat(path, ".format"));
  text(raw2.content, "".concat(path, ".content"));
  requireValue(raw2.encoding === "base64" && typeof raw2.content === "string", "NativeDateRawContentMismatch", path);
  const bytes = Buffer.from(raw2.content, "base64");
  requireValue(bytes.toString("base64") === raw2.content, "NativeDateRawContentMismatch", path);
  requireValue(createHash6("sha256").update(bytes).digest("hex") === sha256(raw2.contentHash, "".concat(path, ".contentHash")), "NativeDateRawHashMismatch", path);
}
function checkedMaterial(value, identity2, sourceHostIdentity) {
  assertJson(value);
  exact(value, ["identity", "sourceHostIdentity", "context", "timeZoneRules", "hostProof"], [], "material");
  checkedIdentity2(value.identity);
  checkedSourceIdentity(value.sourceHostIdentity);
  requireValue(same27(value.identity, identity2) && same27(value.sourceHostIdentity, sourceHostIdentity), "NativeDateIdentityMismatch", "material");
  const context2 = exact(value.context, ["hostNowLocalTicks", "calendarTwoDigitYearMax", "localTimeZoneEvidence"], [], "context");
  dateTimeTicks(context2.hostNowLocalTicks, "context.hostNowLocalTicks");
  requireValue(Number.isSafeInteger(context2.calendarTwoDigitYearMax), "InvalidNativeDateCalendar", "calendarTwoDigitYearMax");
  const evidence = exact(context2.localTimeZoneEvidence, ["hostId", "timeZoneId", "rulesHash"], [], "localTimeZoneEvidence");
  text(evidence.timeZoneId, "timeZoneId");
  sha256(evidence.rulesHash, "rulesHash");
  checkedRawContent(value.timeZoneRules, "timeZoneRules");
  checkedRawContent(value.hostProof, "hostProof");
  requireValue(evidence.hostId === sourceHostIdentity.hostId && evidence.rulesHash === value.timeZoneRules.contentHash, "NativeDateRulesMismatch", "localTimeZoneEvidence");
  return deepFreeze(structuredClone(value));
}
function hostService(service2) {
  requireValue(service2, "NativeDateHostUnavailable", "trustedHostService");
  const capture = service2.capture, restore2 = service2.restore, sourceIdentityReference = service2.sourceHostIdentity;
  requireValue(typeof capture === "function" && typeof restore2 === "function", "NativeDateHostUnavailable", "trustedHostService");
  return Object.freeze({
    service: service2,
    capture,
    restore: restore2,
    sourceIdentityReference,
    sourceHostIdentity: checkedSourceIdentity(sourceIdentityReference)
  });
}
function checkHostUnchanged(host) {
  requireValue(host.service.capture === host.capture && host.service.restore === host.restore && host.service.sourceHostIdentity === host.sourceIdentityReference && same27(checkedSourceIdentity(host.service.sourceHostIdentity), host.sourceHostIdentity), "NativeDateHostChanged", "trustedHostService");
}
function issue2(binding, identity2, sourceHostIdentity, original) {
  const record3 = exact(binding, ["material", "resolveOffset"], ["compareInvariantWord", "lowerInvariantCharacter"], "hostBinding");
  const resolverMethod = record3.resolveOffset;
  requireValue(typeof resolverMethod === "function", "NativeDateHostUnavailable", "resolveOffset");
  const comparerMethod = record3.compareInvariantWord;
  requireValue(comparerMethod === void 0 || typeof comparerMethod === "function", "NativeDateHostUnavailable", "compareInvariantWord");
  const lowererMethod = record3.lowerInvariantCharacter;
  requireValue(lowererMethod === void 0 || typeof lowererMethod === "function", "NativeDateHostUnavailable", "lowerInvariantCharacter");
  const material2 = checkedMaterial(record3.material, identity2, sourceHostIdentity);
  const body = { kind: "NativeDateContextSnapshot", formatVersion: "1.0", material: material2 };
  const snapshot = deepFreeze({ ...body, snapshotHash: contentHash(json18(body)) });
  if (original)
    requireValue(same27(snapshot, original), "NativeDateRestorationMismatch", "snapshot");
  const receiver = Object.freeze({
    material: material2,
    resolveOffset: resolverMethod,
    ...comparerMethod === void 0 ? {} : { compareInvariantWord: comparerMethod },
    ...lowererMethod === void 0 ? {} : { lowerInvariantCharacter: lowererMethod }
  });
  const hostResolver = resolverMethod.bind(receiver);
  const hostComparer = comparerMethod?.bind(receiver);
  const hostLowerer = lowererMethod?.bind(receiver);
  const resolveOffset = function(query) {
    const fixed = structuredClone(query);
    exact(fixed, ["kind", "ticks", "source"], [], "offsetQuery");
    requireValue(fixed.kind === "utc" || fixed.kind === "local", "InvalidNativeDateOffsetQuery", "kind");
    requireValue(fixed.source === "hostNow" || fixed.source === "parsed", "InvalidNativeDateOffsetQuery", "source");
    dateTimeTicks(fixed.ticks, "offsetQuery.ticks");
    const result = hostResolver(deepFreeze(fixed));
    exact(result, ["offsetTicks"], ["ambiguousLocalDst"], "offsetResult");
    offsetTicks(result.offsetTicks);
    requireValue(result.ambiguousLocalDst === void 0 || typeof result.ambiguousLocalDst === "boolean", "InvalidNativeDateOffsetResult", "ambiguousLocalDst");
    return deepFreeze(structuredClone(result));
  };
  const compareInvariantWord = function(query) {
    requireValue(hostComparer, "DependencyIncomplete", "nativeDateHost.compareInvariantWord");
    const fixed = structuredClone(query);
    exact(fixed, ["candidate", "token"], [], "wordQuery");
    requireValue(typeof fixed.candidate === "string" && typeof fixed.token === "string", "InvalidNativeInvariantDateWordQuery", "wordQuery");
    const result = hostComparer(deepFreeze(fixed));
    requireValue(typeof result === "boolean", "InvalidNativeInvariantDateWordResult", "compareInvariantWord");
    return result;
  };
  const capability2 = Object.freeze({});
  const lowerInvariantCharacter = function(query) {
    requireValue(hostLowerer, "DependencyIncomplete", "nativeDateHost.lowerInvariantCharacter");
    const fixed = structuredClone(query);
    exact(fixed, ["value"], [], "characterQuery");
    requireValue(typeof fixed.value === "string" && fixed.value.length === 1, "InvalidNativeInvariantDateCharacterQuery", "value");
    const result = hostLowerer(deepFreeze(fixed));
    requireValue(typeof result === "string" && result.length === 1, "InvalidNativeInvariantDateCharacterResult", "lowerInvariantCharacter");
    return result;
  };
  retainedContexts.set(capability2, { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
  return capability2;
}
async function captureNativeDateContext(service2, identity2, signal) {
  signal?.throwIfAborted();
  const host = hostService(service2), fixedIdentity = checkedIdentity2(identity2);
  const binding = await host.capture.call(host.service, fixedIdentity, signal);
  signal?.throwIfAborted();
  checkHostUnchanged(host);
  return issue2(binding, fixedIdentity, host.sourceHostIdentity);
}
async function restoreNativeDateContext(service2, identity2, snapshot, signal) {
  signal?.throwIfAborted();
  const host = hostService(service2), fixedIdentity = checkedIdentity2(identity2);
  const original = deepFreeze(structuredClone(snapshot));
  const body = exact(original, ["kind", "formatVersion", "material", "snapshotHash"], [], "snapshot");
  requireValue(body.kind === "NativeDateContextSnapshot" && body.formatVersion === "1.0", "NativeDateSnapshotMismatch", "snapshot");
  checkedMaterial(original.material, fixedIdentity, host.sourceHostIdentity);
  requireValue(contentHash(json18({ kind: original.kind, formatVersion: original.formatVersion, material: original.material })) === sha256(original.snapshotHash), "NativeDateSnapshotHashMismatch", "snapshotHash");
  const binding = await host.restore.call(host.service, original, signal);
  signal?.throwIfAborted();
  checkHostUnchanged(host);
  return issue2(binding, fixedIdentity, host.sourceHostIdentity, original);
}
function retained2(value, identity2) {
  const context2 = retainedContexts.get(value);
  requireValue(context2, "TrustedNativeDateContextRequired", "dateContext");
  requireValue(same27(context2.snapshot.material.identity, checkedIdentity2(identity2)), "NativeDateIdentityMismatch", "dateContext.identity");
  return context2;
}
function nativeDateContextSnapshot(value, identity2) {
  return retained2(value, identity2).snapshot;
}
function nativeDateParseEnvironment(value, identity2) {
  const { snapshot, resolveOffset, compareInvariantWord, lowerInvariantCharacter } = retained2(value, identity2);
  return Object.freeze({ context: snapshot.material.context, resolveOffset, compareInvariantWord, lowerInvariantCharacter });
}

// dist/runtime/view-date-context.js
var viewNativeDateContextPath = "defaults/datalist/view/fixed-native-date-context.json";
var viewRawFilterBaselinePath = "defaults/datalist/view/fixed-filter-baseline.json";
var viewRawFilterOutputPath = "defaults/datalist/view/fixed-filter-output.json";
function retainViewNativeDateContext(options, resources) {
  const { nativeDateContext: context2, nativeDateContextIdentity: identity2 } = options;
  if (context2 === void 0 && identity2 === void 0)
    return void 0;
  requireValue(context2 && identity2, "DependencyIncomplete", "nativeDateContext");
  const snapshot = nativeDateContextSnapshot(context2, identity2), content = JSON.stringify(snapshot);
  resources.push({ relativePath: viewNativeDateContextPath, content, contentHash: resourceDigest(content), kind: "Default" });
  return nativeDateParseEnvironment(context2, identity2);
}
async function restoreViewNativeDateContext(service2, identity2, resources, signal) {
  const records = resources.filter(function(resource) {
    return resource.relativePath === viewNativeDateContextPath;
  });
  if (records.length === 0)
    return void 0;
  requireValue(records.length === 1 && records[0].kind === "Default" && resourceDigest(records[0].content) === records[0].contentHash, "NativeDateSnapshotHashMismatch", "dateContext");
  const snapshot = JSON.parse(records[0].content);
  const context2 = await restoreNativeDateContext(service2, identity2, snapshot, signal);
  return nativeDateParseEnvironment(context2, identity2);
}

// dist/runtime/native-filter-metadata-context.js
async function readNativeFilterMetadataContext(host, listId, source3, categoryId, listSetId, signal) {
  const store = host.executionStore;
  if (store === void 0)
    return null;
  const identity2 = host.task, tasks = await store.getTasksByPlanAsync(identity2.TenantId, identity2.PlanId, signal), selected2 = tasks.filter(function(task) {
    return task.TenantId === identity2.TenantId && task.PlanId === identity2.PlanId && task.ChatId === identity2.ChatId;
  }).sort(function(left, right) {
    return left.RunId === right.RunId ? 0 : left.RunId > right.RunId ? -1 : 1;
  });
  for (const task of selected2) {
    const checkpoint = await store.getCheckpointAsync(identity2.TenantId, task.RunId, signal);
    if (checkpoint === null)
      continue;
    const result = readNativeFilterCheckpointMetadata(checkpoint, listId, source3, categoryId, listSetId);
    if (result !== null)
      return result;
  }
  return null;
}

// dist/runtime/native-filter-metadata.js
function readRule(rules, key) {
  const value = rules.valueKind === "Object" ? rules.tryGetProperty(key) : void 0, text6 = value?.valueKind === "String" ? value.getString() : null;
  return text6 === null || isBuilderWhitespace(text6) ? null : text6;
}
async function loadNativeFilterMetadata(host, listId, fields, sourceScope, signal) {
  const result = [], queried = /* @__PURE__ */ new Map();
  let appCategories = null;
  for (const original of fields ?? []) {
    const field = original;
    let type3, operators;
    try {
      type3 = nativeFilterEffectiveType(field, host.dateEnvironment);
      operators = nativeFilterAllowedOperators(field, field?.FieldName === "ListDataID" ? "input_number" : type3);
    } catch (error2) {
      if (error2 instanceof NativeFilterClarificationError)
        continue;
      throw error2;
    }
    const selected2 = requireNativeFilterMetadataValue(original);
    if (type3 !== "metadata" && type3 !== "mutiple-metadata") {
      result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: null, MetadataQueryError: null });
      continue;
    }
    const source3 = readRule(selected2.Rules, "source"), category2 = readRule(selected2.Rules, "categoryId");
    if (source3 === null || category2 === null || listId === null) {
      result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: null, MetadataQueryError: "Metadata binding is incomplete in the trusted list definition." });
      continue;
    }
    let cache = queried.get(source3);
    if (cache === void 0) {
      cache = /* @__PURE__ */ new Map();
      queried.set(source3, cache);
    }
    let lookup = cache.get(category2);
    if (lookup === void 0) {
      try {
        let catalog = await readNativeFilterMetadataContext(host, listId, source3, category2, sourceScope?.ListSetId ?? null, signal);
        if (catalog === null && source3 === "app" && sourceScope !== null && host.appResources !== void 0) {
          const scope2 = host.getRequiredApplicationScope();
          if (sourceScope.AppId === scope2.AppId && sourceScope.ListSetId === scope2.ListSetId) {
            appCategories ??= await host.appResources.getAppMetadatasAsync(signal);
            const matches = requireNativeFilterMetadataSequence(appCategories).filter(function(item) {
              return requireNativeFilterMetadataValue(item).CategoryID.toString() === category2;
            });
            if (matches.length !== 1)
              throw new NativeFilterHostException("InvalidDataException", "The bound metadata category is missing or ambiguous in the source application.");
            const matched = requireNativeFilterMetadataValue(matches[0]), items2 = requireNativeFilterMetadataSequence(matched.Metadatas).filter(function(item) {
              return requireNativeFilterMetadataValue(item).Status === 1;
            }).map(function(item) {
              return { Id: requireNativeFilterMetadataValue(item).ID.toString(), Name: requireNativeFilterMetadataValue(item).Name, Code: requireNativeFilterMetadataValue(item).Code };
            });
            catalog = { ListId: listId, Source: source3, CategoryId: category2, Items: items2, Name: matched.Name };
          }
        }
        if (catalog === null)
          throw new NativeFilterHostException("NotSupportedException", "No complete metadata options are available for this bound category in the execution context.");
        if (catalog.ListId !== listId || catalog.Source !== source3 || catalog.CategoryId !== category2 || catalog.Items === null || catalog.Items.some(function(item) {
          return requireNativeFilterMetadataValue(item).Id === null || isBuilderWhitespace(requireNativeFilterMetadataValue(item).Id) || requireNativeFilterMetadataValue(item).Name === null || isBuilderWhitespace(requireNativeFilterMetadataValue(item).Name);
        }) || new Set(catalog.Items.map(function(item) {
          return requireNativeFilterMetadataValue(item).Id;
        })).size !== catalog.Items.length)
          throw new NativeFilterHostException("InvalidDataException", "The metadata query returned an invalid identity, duplicate IDs or another source/category.");
        lookup = { Value: catalog, Error: null };
      } catch (error2) {
        if (!["NotSupportedException", "IO.InvalidDataException", "InvalidDataException", "UnauthorizedAccessException", "Akmii.AIBuilder.Engine.Errors.AIBuilderValidationException"].includes(nativeFilterExceptionType(error2) ?? ""))
          throw error2;
        lookup = { Value: null, Error: nativeFilterExceptionMessage(error2) };
      }
      cache.set(category2, lookup);
    }
    result.push({ FieldName: selected2.FieldName, Operators: operators, Metadata: lookup.Value, MetadataQueryError: lookup.Error });
  }
  return result;
}

// dist/runtime/native-filter-target.js
async function resolveNativeFilterTarget(host, path, signal) {
  const knowledge = host.knowledge, definition = knowledge === void 0 ? await host.getOrInitializeDefinitionAsync(signal) : null;
  return routeNativeFilterTarget(path, definition, knowledge, host.hashContext, function(value) {
    return host.tryParseInt32(value);
  });
}

// dist/runtime/native-filter-formula-validation.js
async function validateNativeFilterFormulas(host, value, signal) {
  const expressions = collectNativeFilterFormulaExpressions(value);
  if (expressions.length === 0)
    return;
  const resources = [];
  for (const path of ["schemas/workflow/formula/schema.json", "schemas/workflow/function/index.json", "schemas/workflow/formula/expression/schema.json"]) {
    const document = await host.resourceCatalog.GetAsync(path, ["workflow"], signal);
    if (document === null)
      throw new NativeFilterClarificationError("Formula validation resource '".concat(path, "' is unavailable."));
    resources.push(document);
  }
  const requirements2 = host.createChildRequirementsFromCurrentTaskAndParent();
  for (const expression of expressions) {
    const formula = host.createWorkflowFormulaAgentContext(requirements2, collectNativeFilterFormulaFunctions(expression)), context2 = host.createValidationContext(resources, resources[resources.length - 1].Content, ["workflow"]), issues = await host.validateArtifactAsync(context2, expression, formula, signal);
    if (issues.Count > 0)
      throw new NativeJsonValueError("ArgumentException", "Filter formula failed validation: " + serializeNativeJson(issues.IssuesJson, { kind: "json-element" }));
  }
}

// dist/runtime/native-filter-configure.js
var nullableText = { kind: "string", nullable: true };
var fieldsType = { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata };
var argument = function(message) {
  throw new NativeJsonValueError("ArgumentException", message);
};
var nonnull = function(value) {
  if (value === null)
    throw new NativeFilterNullReferenceError();
  return value;
};
function inputError(error2) {
  return error2 instanceof NativeFilterClarificationError || [
    "ArgumentException",
    "ArgumentNullException",
    "ArgumentOutOfRangeException",
    "JsonException",
    "JsonReaderException",
    "Text.Json.JsonException",
    "Text.Json.JsonReaderException",
    "IO.InvalidDataException",
    "InvalidDataException",
    "InvalidOperationException",
    "Json.Schema.JsonSchemaException"
  ].includes(nativeFilterExceptionType(error2) ?? "");
}
var NativeFilterConfigureExecution = class {
  host;
  constructor(host) {
    this.host = host;
  }
  failure(path, error2) {
    const message = nativeFilterExceptionMessage(error2), clarification = error2 instanceof NativeFilterClarificationError;
    return this.host.contextKind === "AppKnowledge" ? { Kind: "Rejected", Code: clarification ? "knowledge_filter_needs_clarification" : "knowledge_filter_invalid", Message: message } : clarification ? { Kind: "NeedsClarification", Path: path, Question: message, Candidates: error2.candidates } : { Kind: "ValidationFailed", Path: path, Errors: [message] };
  }
  async execute(path, mode, requirement, signal, source3 = null) {
    try {
      if (path === null || isBuilderWhitespace(path))
        argument("path is required.");
      if (requirement === null || requirement.valueKind === "Null" || requirement.valueKind === "Undefined")
        argument("requirement is required; use [] with mode auto or replace to clear filters. Null is not accepted.");
      mode ??= "auto";
      if (!["auto", "create", "modify", "replace", "append", "delete"].includes(mode))
        argument("Invalid filter mode.");
      const target2 = await resolveNativeFilterTarget(this.host, path, signal), type3 = target2.Type, originalCurrent = target2.Current, current = mode === "replace" && !["Array", "Null"].includes(originalCurrent.valueKind) ? new NativeJsonElement("[]") : new NativeJsonElement(normalizeNativeFilterCurrentElement(originalCurrent, this.host.allocateFilterKeys()).json);
      let listId = source3?.ListId ?? target2.ListId, sourceScope = null;
      const currentList = this.host.contextKind === "List" && this.host.listDefinition !== null ? this.host.createListFrameFromCurrentDefinition(this.host.listDefinition) : this.host.scopedListFrame, usesCurrentList = listId === null && (type3 === "list-layout" || target2.Owner.get("attrs")?.get("listtype")?.getValue("System.String") === "current");
      if (usesCurrentList && currentList !== null)
        listId = currentList.ListInfo.ListId;
      if (source3 === null && this.host.contextKind === "AppKnowledge") {
        const selected2 = this.host.resolveKnowledgeSource(listId);
        source3 = { ListId: selected2.ListID, Fields: selected2.Fields };
        sourceScope = { AppId: selected2.AppID, ListSetId: selected2.ListSetID };
      }
      let fields = source3 === null ? null : nativeFilterSourceFields(source3);
      if (fields === null && usesCurrentList && currentList !== null)
        fields = nativeFilterScopeFields(currentList.Fields);
      if (fields === null && listId !== null && this.host.dataLists !== void 0) {
        try {
          const metadata2 = await this.host.dataLists.getDataListMetadataAsync(listId, signal);
          if (metadata2 !== null && metadata2.ListId === listId) {
            fields = metadata2.Fields;
            sourceScope = { AppId: metadata2.AppId, ListSetId: metadata2.ListSetId };
          }
        } catch (error2) {
          if (nativeFilterExceptionType(error2) !== "NotSupportedException")
            throw error2;
        }
      }
      if (source3 === null && this.host.contextKind === "Collection") {
        const intentFields = readNativeFilterTrustedControlFields(nonnull(this.host.collectionControlIntent));
        if (fields === null)
          fields = intentFields;
        else if (intentFields !== null && intentFields.length > 0) {
          const existing = fields;
          fields = [...fields, ...intentFields.filter(function(candidate3) {
            return existing.every(function(field) {
              return ordinalIgnoreCaseKey(nonnull(field).FieldName ?? "") !== ordinalIgnoreCaseKey(nonnull(candidate3).FieldName ?? "");
            });
          })];
        }
      }
      const layout = this.host.layoutRequirements;
      if (source3 === null && this.host.contextKind === "ListLayout" && layout !== null && (listId === null || listId === layout.ListInfo.ListId))
        fields = nativeFilterScopeFields(layout.Fields);
      const value = nonnull(requirement), contracts2 = value.valueKind === "Array" && value.getArrayLength() === 0 ? null : await loadNativeFilterMetadata(this.host, listId, fields, sourceScope, signal), state2 = { Kind: "filter-plan", Path: path, Mode: mode, ControlType: type3, CurrentFilter: current, Fields: fields, Legacy: false, FieldContracts: contracts2, BoundListId: target2.IsLookupControlFilter ? listId : null };
      if (value.valueKind === "String" || containsNativeFilterFormulaRequirement(value)) {
        const payload = { requirement: value, mode, currentFilter: current, controlType: type3, listId, fieldMetadata: fields, fieldContracts: contracts2, approvedDesign: this.approvedDesign() }, payloadType = { kind: "object", name: "FilterPlanningInput", members: [
          { name: "requirement", type: { kind: "json-element" } },
          { name: "mode", type: nullableText },
          { name: "currentFilter", type: { kind: "json-element" } },
          { name: "controlType", type: nullableText },
          { name: "listId", type: nullableText },
          { name: "fieldMetadata", type: fieldsType },
          { name: "fieldContracts", type: { kind: "array", element: nativeFilterFieldContractJsonType } },
          { name: "approvedDesign", type: nullableText }
        ] }, request = nativeChildAgentRequest({ AgentType: "FilterPlanningAgent", UserMessage: serializeNativeJson(payload, payloadType, nativeFilterJsonOptions), DisplayTitle: "Plan filter changes" }), sequence = await this.host.createChildAgentSequenceAsync([request], signal);
        return { Kind: "WaitForChildAgents", Sequence: sequence, ContinuationState: state2 };
      }
      let plan2;
      if (value.valueKind === "Array" && value.getArrayLength() === 0)
        plan2 = { Operation: mode === "create" || mode === "append" ? mode : "clear", Conditions: [], Changes: [], Unresolved: [] };
      else {
        const structured = normalizeNativeFilterPlanRequirement(value, this.host), array4 = structured.valueKind === "Array";
        plan2 = array4 ? { Operation: "replace", Conditions: deserializeNativeJson(structured.getRawText(), { kind: "array", element: nativeFilterInputJsonType, collection: "System.Collections.Generic.List`1" }, nativeFilterJsonOptions), Changes: [], Unresolved: [] } : deserializeNativeJson(structured.getRawText(), nativeFilterPlanJsonType, nativeFilterJsonOptions);
        if (plan2 === null)
          argument("A structured filter requirement must be an object or condition array.");
        if (array4 || structured.tryGetProperty("operation") === void 0) {
          if (mode === "auto" && current.getArrayLength() !== 0)
            throw new NativeFilterClarificationError("Specify append, modify or replace for an existing filter.");
          plan2.Operation = mode === "modify" ? "update" : mode === "auto" ? "create" : mode;
        }
      }
      return await this.apply(state2, plan2, null, signal);
    } catch (error2) {
      if (inputError(error2))
        return this.failure(path, error2);
      throw error2;
    }
  }
  async resume(continuationState, childResults, signal) {
    const state2 = readNativeFilterConfigureState(continuationState);
    try {
      const target2 = await resolveNativeFilterTarget(this.host, nonnull(state2).Path, signal);
      if (state2?.BoundListId == null && target2.IsLookupControlFilter)
        return { Kind: "Rejected", Code: "lookup_filter_requires_reconfiguration", Message: "This pending lookup filter has no recorded source list. Configure the filter again for the current bound list." };
      if (childResults.length !== 1 || !childResults[0].IsSuccessful || childResults[0].Artifact?.ArtifactType !== "data-filter-plan")
        argument("FilterPlanningAgent did not submit a validated plan.");
      const planned = readNativeFilterPlanArtifact(childResults[0].Artifact.Content);
      if (planned === null)
        argument("Missing filter plan.");
      return await this.apply(nonnull(state2), planned.Plan, planned.Formulas, signal, target2);
    } catch (error2) {
      if (inputError(error2))
        return this.failure(nonnull(state2).Path, error2);
      throw error2;
    }
  }
  approvedDesign() {
    if (this.host.contextKind !== "AppKnowledge" || this.host.task.TaskInput == null)
      return null;
    try {
      return this.host.readKnowledgeExecutionInput(this.host.task.TaskInput)?.ApprovedDesign ?? null;
    } catch (error2) {
      if (["JsonException", "JsonReaderException", "Text.Json.JsonException", "Text.Json.JsonReaderException"].includes(nativeFilterExceptionType(error2) ?? ""))
        return null;
      throw error2;
    }
  }
  async apply(state2, plan2, formulas, signal, resolvedTarget) {
    const target2 = resolvedTarget ?? await resolveNativeFilterTarget(this.host, state2.Path, signal), bound = state2.BoundListId ?? null;
    if (bound !== null && (!target2.IsLookupControlFilter || target2.ListId !== bound || target2.Type !== state2.ControlType))
      throw new NativeFilterClarificationError("The lookup must be bound to the planned source list '".concat(bound, "' before applying its filter."));
    const current = bound !== null && state2.Fields !== null && state2.CurrentFilter.valueKind === "Array" && state2.CurrentFilter.getArrayLength() > 0 && !["clear", "replace", "create"].includes(plan2?.Operation ?? "") ? normalizeNativeLookupFilterFields(state2.CurrentFilter, state2.Fields, this.host.hashContext) : state2.CurrentFilter;
    const result = applyNativeFilterRawSchema(current, plan2, {
      mode: state2.Mode,
      controlType: state2.ControlType,
      formulas,
      resolveLookupFields: bound !== null,
      fields: state2.Fields,
      fixedKeys: this.host.allocateFilterKeys(),
      outputSchema: this.host.outputSchema,
      ...this.host.dateEnvironment === void 0 ? {} : { dateEnvironment: this.host.dateEnvironment }
    });
    let value = new NativeJsonElement(result.json);
    if (!state2.Legacy && state2.Fields === null && value.getArrayLength() > 0)
      throw new NativeFilterClarificationError("Field metadata for the bound data source is unavailable; supply source.listId and source.fields from the user-provided field definitions before changing filters.");
    value = new NativeJsonElement(resolveNativeFilterMetadata(value, state2.FieldContracts, current, this.host.hashContext));
    validateNativeFilterOutputRawSchema(value, this.host.outputSchema, null, this.host.dateEnvironment);
    if (!state2.Legacy)
      await validateNativeFilterFormulas(this.host, value, signal);
    target2.set(value);
    const definition = new NativeJsonElement(target2.Root.toJsonString());
    await this.host.setDefinitionAsync(definition, signal);
    return { Kind: "Success", Path: state2.Path, Value: value, Operation: plan2.Operation, Definition: definition, AllocatedKeys: result.allocatedKeys };
  }
};

// dist/runtime/prepare-view.js
async function viewResource(options, snapshot, path, kind, filter, signal) {
  const current = options.currentResources?.get(snapshot.ref.snapshotHash);
  if (current)
    return filter ? current.filterSchema(signal) : current.get(path, signal);
  const bound = filter ? await snapshot.resolveSchema({ usage: "filter-output", agentType: "FilterPlanningAgent" }, signal) : void 0;
  const document = bound?.document ?? await snapshot.get(path, signal);
  requireValue((!bound || bound.usage === "filter-output" && bound.sourcePath === path && bound.sourceHash === document.contentHash) && document.relativePath === path && document.kind === kind && resourceDigest(document.content) === document.contentHash, "ViewSourceMismatch", path);
  return { relativePath: path, kind, content: document.content, contentHash: document.contentHash };
}
var ViewPreparer = class {
  options;
  compiler;
  previous;
  constructor(options) {
    this.options = options;
  }
  /** Original requirement bytes enter the complete Source execution before provider JSON projection. */
  async prepareNativeFilterRequirement(path, mode, requirement, source3 = null, signal) {
    requireValue(this.options.nativeFilterHost, "DependencyIncomplete", "nativeFilterExecutionHost");
    signal?.throwIfAborted();
    return new NativeFilterConfigureExecution(this.options.nativeFilterHost).execute(path, mode, requirement, signal, source3);
  }
  /** Actual retained child result/continuation data uses the same Source Apply path. */
  async resumeNativeFilterRequirement(state2, children, signal) {
    requireValue(this.options.nativeFilterHost, "DependencyIncomplete", "nativeFilterExecutionHost");
    signal?.throwIfAborted();
    return new NativeFilterConfigureExecution(this.options.nativeFilterHost).resume(state2, children, signal);
  }
  async prepareLayoutUpdate(inputValue2, signal) {
    const input2 = deepFreeze(structuredClone(inputValue2)), snapshot = this.options.viewSnapshot;
    requireValue(snapshot.ref.agentType === "ListLayoutAgent", "SnapshotBindingMismatch", "viewSnapshot");
    signal?.throwIfAborted();
    const path = nativeLayoutResources(input2.baseline.Type).schema;
    const resources = [await viewResource(this.options, snapshot, path, "Schema", false, signal)];
    const candidate3 = { ...prepareViewLayoutUpdate(input2, resources), baselineEvidence: input2.baselineEvidence };
    signal?.throwIfAborted();
    this.options.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "prepare",
      status: "HardValidated",
      context: { ...this.options.context, objectKind: "View", operation: "Update" },
      details: { layoutType: input2.baseline.Type, changeKind: input2.change.kind }
    });
    return deepFreeze({ candidate: candidate3, resources, resourceSnapshotHashes: [snapshot.ref.snapshotHash] });
  }
  /** One public call reads fixed inputs, builds, validates once, checks diff and freezes the artifact. */
  async prepareView(inputValue2, fixed, signal) {
    return this.prepare(inputValue2, fixed, signal);
  }
  /** Explicit complete Update resolves current metadata and retains the observed native JSON carrier. */
  async prepareFilterUpdate(inputValue2, baselineLayoutView, fixed, signal) {
    return this.prepare(inputValue2, fixed, signal, baselineLayoutView);
  }
  async prepare(inputValue2, fixed, signal, baselineLayoutView) {
    var _this = this;
    const observation = new ExecutionObservation(this.options.now), total = observation.stage("prepare");
    const context2 = { ...this.options.context, objectKind: "View", operation: "Update" };
    let initialized = false;
    const stage = async function(phase, action) {
      const finish3 = observation.stage(phase), start = performance6.now();
      _this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase });
      try {
        const value = await action();
        finish3("Succeeded");
        _this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase, status: "Succeeded", durationMs: performance6.now() - start });
        return value;
      } catch (error2) {
        finish3("Failed");
        _this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase, status: "Failed", durationMs: performance6.now() - start });
        throw error2;
      }
    };
    this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase: "prepare" });
    try {
      checkViewPrepareInput(inputValue2);
      const input2 = structuredClone(inputValue2);
      if (baselineLayoutView !== void 0)
        requireValue(canonicalJson(JSON.parse(baselineLayoutView)) === canonicalJson(input2.baseline.LayoutView), "BaselineCodecMismatch", "baselineLayoutView");
      requireValue(resourceDigest(canonicalJson(input2.baseline)) === sha256(input2.baselineEvidence.contentHash), "BaselineHashMismatch", "baselineEvidence");
      const inputHash = resourceDigest(canonicalJson(baselineLayoutView === void 0 ? input2 : { input: input2, baselineLayoutView }));
      const { viewSnapshot, filterSnapshot } = this.options;
      requireValue(filterSnapshot, "SnapshotBindingMismatch", "filterSnapshot");
      requireValue(viewSnapshot.ref.agentType === "ListLayoutAgent" && filterSnapshot.ref.agentType === "FilterPlanningAgent" && canonicalJson(viewSnapshot.ref.release) === canonicalJson(filterSnapshot.ref.release), "SnapshotBindingMismatch", "snapshots");
      const schemas = await stage("read", async function() {
        const filter = await viewResource(_this.options, filterSnapshot, "schemas/data-filter/schema.json", "Schema", true, signal);
        const layoutPath = nativeLayoutResources(input2.baseline.Type).schema;
        const layout = await viewResource(_this.options, viewSnapshot, layoutPath, "Schema", false, signal);
        return { filter, layout };
      });
      const resourceSnapshotHashes = [sha256(viewSnapshot.ref.snapshotHash), sha256(filterSnapshot.ref.snapshotHash)];
      const resources = [schemas.filter, schemas.layout];
      const nativeDateEnvironment = retainViewNativeDateContext(this.options, resources);
      if (baselineLayoutView !== void 0)
        resources.push({
          relativePath: viewRawFilterBaselinePath,
          content: baselineLayoutView,
          contentHash: resourceDigest(baselineLayoutView),
          kind: "Default"
        });
      const validator = await stage("compile", function() {
        const reused = _this.compiler?.hash === schemas.filter.contentHash;
        const finish3 = observation.stage("startup");
        if (!reused) {
          initialized = true;
          _this.compiler = { hash: schemas.filter.contentHash, validator: compileViewFilterSchema(JSON.parse(schemas.filter.content)) };
        }
        finish3("Succeeded", { initializations: reused ? 0 : 1, reuses: reused ? 1 : 0 });
        return _this.compiler.validator;
      });
      const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : void 0);
      const rightReplacements = /* @__PURE__ */ new Set();
      if (reusable && baselineLayoutView !== void 0) {
        const rebuilt = buildViewFilter(input2, rightReplacements, baselineLayoutView);
        requireValue(canonicalJson(rebuilt.definition) === canonicalJson(reusable.candidate.input.definition) && canonicalJson(rebuilt.allocatedKeys) === canonicalJson(reusable.allocatedKeys), "FixedArtifactMismatch", "filterDefinition");
        const rawOutput = encodeNativeViewFilterDateRights(baselineLayoutView, rebuilt.definition.LayoutView, input2.approvedPaths[0].slice("/LayoutView".length), rightReplacements, rebuilt.normalizedCurrentJson);
        resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput, contentHash: resourceDigest(rawOutput), kind: "Default" });
      }
      if (reusable) {
        exact(reusable, [
          "kind",
          "policy",
          "inputHash",
          "candidateHash",
          "artifactHash",
          "resourceSnapshotHashes",
          "schemas",
          "rulesHash",
          "validationPasses",
          "candidate",
          "diffPaths",
          "allocatedKeys",
          "projectionIgnored",
          "payloadRemoved"
        ], [], "prepared");
        const { artifactHash, ...material2 } = reusable;
        requireValue(reusable.kind === "PreparedView" && reusable.inputHash === inputHash && reusable.rulesHash === VIEW_RULES_HASH && resourceDigest(canonicalJson(material2)) === artifactHash && resourceDigest(canonicalJson(reusable.candidate.input.definition)) === reusable.candidateHash && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes) && canonicalJson(reusable.schemas) === canonicalJson(resources), "FixedArtifactMismatch", "prepared");
      }
      let prepared2;
      const reusedValidation = reusable !== void 0 && reusable === this.previous;
      if (reusedValidation)
        prepared2 = reusable;
      else {
        const built = await stage("build", function() {
          return reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] } : buildViewFilter(input2, rightReplacements, baselineLayoutView);
        });
        if (!reusable && baselineLayoutView !== void 0) {
          const rawOutput2 = encodeNativeViewFilterDateRights(baselineLayoutView, built.definition.LayoutView, input2.approvedPaths[0].slice("/LayoutView".length), rightReplacements, built.normalizedCurrentJson);
          resources.push({ relativePath: viewRawFilterOutputPath, content: rawOutput2, contentHash: resourceDigest(rawOutput2), kind: "Default" });
        }
        const rawOutput = resources.find(function(resource) {
          return resource.relativePath === viewRawFilterOutputPath;
        })?.content;
        const dateEnvironment = rawOutput === void 0 ? nativeDateEnvironment : withNativeFilterDateSource(nativeDateEnvironment, rawOutput, input2.approvedPaths[0].slice("/LayoutView".length));
        const projectionIgnored = await stage("validate", function() {
          return validateViewFilter(input2, built.definition, validator, dateEnvironment);
        });
        const result = await stage("diff", function() {
          return finishViewFilter(input2, built, resources, projectionIgnored);
        });
        const material2 = {
          ...result,
          kind: "PreparedView",
          policy: "ProductChangeScopedCompatibility",
          inputHash,
          candidateHash: resourceDigest(canonicalJson(built.definition)),
          resourceSnapshotHashes,
          schemas: resources,
          rulesHash: sha256(VIEW_RULES_HASH),
          validationPasses: 1
        };
        prepared2 = { ...material2, artifactHash: resourceDigest(canonicalJson(material2)) };
        if (reusable)
          requireValue(prepared2.artifactHash === reusable.artifactHash, "FixedArtifactMismatch", "prepared");
        prepared2 = deepFreeze(prepared2);
        this.previous = prepared2;
      }
      signal?.throwIfAborted();
      total("Prepared", { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
      requireValue(prepared2.candidate.input.objectKind === "View", "FixedArtifactMismatch", "objectKind");
      const definition = prepared2.candidate.input.definition;
      const statistics = observation.summary("Prepared", {
        fields: input2.fields.values.length,
        nodes: resolveJsonProperty(definition, input2.approvedPaths[0]).current.reduce(function(count, node) {
          return count + 1 + (node.conditions?.length ?? 0);
        }, 0),
        inputBytes: Buffer.byteLength(canonicalJson(input2)),
        artifactBytes: Buffer.byteLength(canonicalJson(prepared2)),
        temperature: initialized ? "cold" : "warm"
      });
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: { ...context2, artifactHash: prepared2.artifactHash }, phase: "prepare", status: "Prepared", durationMs: statistics.durationMs });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      return { prepared: prepared2, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared2.allocatedKeys.length };
    } catch (error2) {
      total("Failed");
      this.options.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "Runtime",
        context: context2,
        phase: "prepare",
        status: "Failed",
        errorCode: error2 instanceof ProtocolError ? error2.code : "ViewPrepareFailed",
        retryDisposition: "none",
        details: { invalidPaths: error2 instanceof ProtocolError ? [error2.path] : [] }
      });
      const statistics = observation.summary("Failed");
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: context2, phase: "prepare", status: "Failed", durationMs: statistics.durationMs });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      throw error2;
    }
  }
};

// dist/runtime/prepare-view-create.js
import { performance as performance7 } from "node:perf_hooks";
var json19 = function(value) {
  return value;
};
var VIEW_CREATE_RULES_HASH = contentHash({ create: view_create_source_generated_default.rulesHash, filter: VIEW_RULES_HASH, contract: view_create_source_generated_default.operationHash });
var viewCreateMetadataHash = function(input2) {
  return contentHash(json19({
    owner: input2.owner,
    fields: input2.fields,
    ...input2.layout === void 0 ? {} : { layoutContext: input2.layout.context }
  }));
};
var ViewCreatePreparer = class {
  options;
  validator;
  previous;
  rulesHash;
  constructor(options, revision2) {
    this.options = options;
    requireValue(revision2 === void 0 || revision2 === UAT_VIEW_REVISION_20261106.snapshotHash, "OperationContractMismatch", "create.revision");
    this.rulesHash = revision2 === void 0 ? VIEW_CREATE_RULES_HASH : VIEW_CREATE_REVISION_20261106_RULES_HASH;
  }
  async prepareCreate(inputValue2, fixed, signal) {
    const observation = new ExecutionObservation(this.options.now), total = observation.stage("prepare"), start = performance7.now();
    const context2 = { ...this.options.context, objectKind: "View", operation: "Create" };
    this.options.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", context: context2, phase: "prepare" });
    try {
      signal?.throwIfAborted();
      checkViewCreateInput(inputValue2);
      const input2 = structuredClone(inputValue2), inputHash = contentHash(json19(input2));
      requireValue(viewCreateMetadataHash(input2) === input2.metadataEvidence.contentHash, "MetadataHashMismatch", "metadataEvidence");
      const { viewSnapshot, filterSnapshot } = this.options;
      requireValue(filterSnapshot, "SnapshotBindingMismatch", "filterSnapshot");
      requireValue(viewSnapshot.ref.agentType === "ListLayoutAgent" && filterSnapshot.ref.agentType === "FilterPlanningAgent" && canonicalJson(json19(viewSnapshot.ref.release)) === canonicalJson(json19(filterSnapshot.ref.release)), "SnapshotBindingMismatch", "snapshots");
      const filter = await viewResource(this.options, filterSnapshot, "schemas/data-filter/schema.json", "Schema", true, signal);
      const paths = nativeLayoutResources(input2.layout?.type ?? 0);
      const layout = await viewResource(this.options, viewSnapshot, paths.schema, "Schema", false, signal);
      const resources = [filter, layout];
      if (input2.layout) {
        resources.push(await viewResource(this.options, viewSnapshot, paths.sample, "Sample", false, signal));
      }
      const resourceSnapshotHashes = [viewSnapshot.ref.snapshotHash, filterSnapshot.ref.snapshotHash];
      if (input2.target.listType === 16) {
        const listSnapshot = this.options.listSnapshot;
        requireValue(listSnapshot && listSnapshot.ref.agentType === "ListAgent" && canonicalJson(json19(listSnapshot.ref.release)) === canonicalJson(json19(viewSnapshot.ref.release)), "SnapshotBindingMismatch", "listSnapshot");
        resources.push(await viewResource(this.options, listSnapshot, "samples/datalist/listinfo/library-list-system-fields.json", "Sample", false, signal));
        resourceSnapshotHashes.push(listSnapshot.ref.snapshotHash);
      }
      const dateEnvironment = retainViewNativeDateContext(this.options, resources);
      const cold = !this.validator;
      this.validator ??= compileViewFilterSchema(JSON.parse(filter.content));
      const reusable = fixed ?? (this.previous?.inputHash === inputHash ? this.previous : void 0);
      if (reusable) {
        exact(reusable, [
          "kind",
          "policy",
          "inputHash",
          "candidateHash",
          "artifactHash",
          "resourceSnapshotHashes",
          "schemas",
          "rulesHash",
          "validationPasses",
          "candidate",
          "diffPaths",
          "allocatedKeys",
          "projectionIgnored",
          "payloadRemoved"
        ], [], "prepared");
        const { artifactHash, ...material2 } = reusable;
        requireValue(reusable.kind === "PreparedView" && reusable.policy === "ProductStrict" && reusable.inputHash === inputHash && reusable.validationPasses === 1 && reusable.rulesHash === this.rulesHash && contentHash(json19(material2)) === artifactHash && contentHash(json19(reusable.candidate.input.definition)) === reusable.candidateHash && canonicalJson(reusable.resourceSnapshotHashes) === canonicalJson(resourceSnapshotHashes) && canonicalJson(json19(reusable.schemas)) === canonicalJson(json19(resources)), "FixedArtifactMismatch", "prepared");
      }
      let prepared2;
      const reusedValidation = reusable !== void 0 && reusable === this.previous;
      if (reusedValidation)
        prepared2 = reusable;
      else {
        const built = reusable ? { definition: structuredClone(reusable.candidate.input.definition), allocatedKeys: [...reusable.allocatedKeys] } : buildViewCreate(input2, resources);
        const result = finishViewCreate(input2, built, resources, this.validator, dateEnvironment);
        const material2 = {
          ...result,
          kind: "PreparedView",
          policy: "ProductStrict",
          inputHash,
          candidateHash: contentHash(json19(built.definition)),
          resourceSnapshotHashes,
          schemas: resources,
          rulesHash: this.rulesHash,
          validationPasses: 1
        };
        prepared2 = deepFreeze({ ...material2, artifactHash: contentHash(json19(material2)) });
        if (reusable)
          requireValue(prepared2.artifactHash === reusable.artifactHash, "FixedArtifactMismatch", "prepared");
        this.previous = prepared2;
      }
      signal?.throwIfAborted();
      total("Prepared", { modelCalls: 0, mcpCalls: 0, fileWrites: 0 });
      const statistics = observation.summary("Prepared", {
        fields: input2.fields.values.length,
        inputBytes: Buffer.byteLength(canonicalJson(json19(input2))),
        artifactBytes: Buffer.byteLength(canonicalJson(json19(prepared2))),
        temperature: cold ? "cold" : "warm"
      });
      this.options.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", context: { ...context2, artifactHash: prepared2.artifactHash }, phase: "prepare", status: "Prepared", durationMs: performance7.now() - start });
      this.options.logger?.log({ level: "INFO", event: "run.statistics", component: "Runtime", context: context2, ...statistics });
      return { prepared: prepared2, statistics, validationCalls: reusedValidation ? 0 : 1, allocatedKeyCount: reusable ? 0 : prepared2.allocatedKeys.length };
    } catch (error2) {
      total("Failed");
      this.options.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "Runtime",
        context: context2,
        phase: "prepare",
        status: "Failed",
        errorCode: error2 instanceof ProtocolError ? error2.code : "ViewCreatePrepareFailed",
        retryDisposition: "none",
        details: { invalidPaths: error2 instanceof ProtocolError ? [error2.path] : [] }
      });
      throw error2;
    }
  }
};

// dist/runtime/local-step-store.js
import { randomUUID as randomUUID3 } from "node:crypto";
import { join as join6, resolve as resolve5 } from "node:path";

// dist/contracts/document-library-create.generated.js
var document_library_create_generated_default = { "date": "2026-11-10", "adapterBinding": "codex-native-document-library-v1", "scope": "Type16 root Create with explicit server system-field initialization; Fields omitted", "confirmation": { "source": "Human user in T19 chat, 2026-11-10", "instruction": "接口做了调整，修复了没有传fields的问题，目前不传fields，系统默认字段会自动创建，请重试创建接口调用。" }, "createOperation": { "ToolName": "appbuilder_list_write", "Target": "List", "Mode": "Create", "DefinitionMember": "Metadata", "InputSchema": { "type": "object", "properties": { "applicationId": { "type": "string" }, "listId": { "type": "string" }, "input": { "type": "object", "properties": { "Mode": { "type": "string", "enum": ["Create", "Update"] }, "Metadata": { "description": "Metadata patch. Null properties preserve existing values. Status, flags, extensions and permissions are retained on Update.", "type": ["object", "null"], "properties": { "Title": { "description": "Required on Create. Omit or null on Update to retain the current title.", "type": ["string", "null"] }, "Description": { "description": "Omit or null to retain; empty string clears the description.", "type": ["string", "null"] }, "Type": { "description": "Create only: 1 = Data List, 16 = Document Library. Default 1; immutable on Update.", "type": ["integer", "null"] }, "IsVerRecord": { "type": ["boolean", "null"] }, "HasComment": { "type": ["boolean", "null"] }, "IsItemPerm": { "type": ["boolean", "null"] }, "LayoutView": { "description": "Complete LayoutView JSON string. Omit or null to retain. This property is replaced, not deep merged.", "type": ["string", "null"] }, "IconUrl": { "type": ["string", "null"] } }, "additionalProperties": false }, "Fields": { "description": "Optional field changes committed atomically with metadata. Create permits additions only. Upserts are complete field definitions; omitted fields are retained.", "type": ["object", "null"], "properties": { "Upserts": { "type": ["array", "null"], "items": { "type": "object", "properties": { "ListID": { "type": "string", "format": "int64" }, "FieldID": { "description": "ID generated using the Snowflake algorithm.", "type": "string", "format": "int64" }, "FieldName": { "description": "Unique physical column name within the list, typically in {FieldType}{FieldIndex} format, such as Text1.", "type": ["string", "null"] }, "FieldType": { "description": "Storage type: Bigint, Text, Bit, Decimal, or Datetime.", "type": ["string", "null"] }, "FieldIndex": { "description": "Storage-type-specific index used with FieldType to form FieldName, such as Text1.", "type": "integer" }, "DisplayName": { "description": "Unique user-facing field name within the list.", "type": ["string", "null"] }, "InternalName": { "description": "Unique field identifier within the list, used by APIs, queries, and mappings.", "type": ["string", "null"] }, "Type": { "description": "Field control type using a DefinitionTypeConstants value, such as input, identity-picker, calculated-column, or input_number.", "type": ["string", "null"] }, "Status": { "type": "integer" }, "Category": { "type": "integer" }, "DefaultValue": { "type": ["string", "null"] }, "Rules": { "type": ["string", "null"] }, "IsSort": { "type": "boolean" }, "IsSystem": { "type": "boolean" }, "IsUnique": { "type": "boolean" }, "Ext1": { "type": ["string", "null"] }, "Ext2": { "type": ["string", "null"] }, "Ext3": { "type": ["string", "null"] } } } }, "Deletes": { "type": ["array", "null"], "items": { "type": "string" } } } } }, "required": ["Mode"] } }, "required": ["applicationId", "listId", "input"] }, "Rules": "input.Metadata is required. Create requires Title; Type defaults to 1 (16 for Document Library). Update: null/omitted properties retain current values; empty Description/IconUrl clears. LayoutView is a complete JSON object string, replaced as a unit. Type is immutable. Status, flags, extensions and permissions are preserved. Optional Fields commit atomically; Create only adds. Mode=Create; target must not exist. Generate IDs before calling. Deletes are forbidden. Successful saves return Data=true plus an identity/existence read-back Receipt; Receipt does not prove full definition equivalence. If read-back fails the outcome is uncertain; do not automatically retry. Builder Adapter must run domain Hard Validation before submitting definitions. Portal user lists must match the application's bound Portal. Only non-system field changes, View/Form objects and existing root LayoutView bindings are supported; other root properties and account system fields are read-only. Report View/Form reads are supported, but report writes use their parent component contract." }, "automaticReplay": false };

// dist/runtime/document-create-execution.js
var DOCUMENT_CREATE_CONFIRMATION_HASH = contentHash(asJson3(document_library_create_generated_default));
function validateDocumentCreateSubmission(request) {
  const contexts = request?.candidate.input.resources.filter(function(r) {
    return r.relativePath === "defaults/datalist/document/fixed-read.json";
  }) ?? [];
  requireValue(request && contexts.length === 1, "DocumentSafeCreateUnconfirmed", "AUTO-010");
  const context2 = object(JSON.parse(contexts[0].content), "context"), input2 = object(context2.input, "input");
  const target2 = request.candidate.input.target;
  requireValue(input2.initializeSystemFields === true && context2.createConfirmationHash === DOCUMENT_CREATE_CONFIRMATION_HASH && request.candidate.input.objectKind === "DocumentLibrary" && request.candidate.input.operation === "Create" && target2.listType === 16 && target2.listId === target2.objectId && request.binding.adapterBinding === document_library_create_generated_default.adapterBinding && request.binding.objectId === "document.info" && request.binding.operation === "create" && request.binding.toolName === "appbuilder_list_write" && request.validation.schemaHash === contentHash(asJson3(document_library_create_generated_default.createOperation.InputSchema)) && canonicalJson(request.arguments) === canonicalJson(asJson3({
    applicationId: target2.applicationId,
    listId: target2.listId,
    input: { Mode: "Create", Metadata: { Type: 16, Title: input2.title, Description: input2.description } }
  })), "DocumentSafeCreateUnconfirmed", "AUTO-010");
}

// dist/runtime/local-step-store.js
function observedReadAction(run, step, binding, snapshots) {
  const current = currentAttempt(step);
  const observation = { operationId: current.operationId, target: step.definition.target, binding };
  const hash2 = contentHash(asJson3(observation));
  return {
    formatVersion: "1.0",
    actionRef: randomUUID3(),
    kind: "Read",
    identity: run.identity,
    stepKey: step.definition.stepKey,
    attempt: current.attempt,
    ...observation,
    artifactHash: hash2,
    payloadHash: hash2,
    snapshots: snapshots.map(function(snapshot) {
      return snapshot.ref;
    })
  };
}
var LocalStepStore = class _LocalStepStore {
  options;
  directory;
  writer;
  // checkedRun returns a deeply frozen record. Always reread the private file, even on a hit.
  #lastRun;
  validated = /* @__PURE__ */ new Map();
  cancelledRuns = /* @__PURE__ */ new Set();
  constructor(options, directory) {
    this.options = options;
    this.directory = directory;
    this.writer = new LocalWriter(directory);
  }
  static async open(options) {
    const directory = await privateDirectory(options.directory);
    await privateDirectory(join6(directory, "runs"));
    await privateDirectory(join6(directory, "snapshots"));
    return new _LocalStepStore(options, directory);
  }
  writerOwner() {
    return this.writer.owner();
  }
  async recoverWriter(expectedToken) {
    await this.writer.recover(expectedToken);
    this.log({ level: "INFO", event: "stage.finished", component: "Store", phase: "recovery", status: "WriterRecovered" });
  }
  log(record3) {
    try {
      this.options.logger?.log(record3);
    } catch {
    }
  }
  path(runId2) {
    return join6(this.directory, "runs", contentHash(runId2) + ".json");
  }
  context(run, step) {
    const attempt = step && currentAttempt(step), prepared2 = attempt?.prepared, action = attempt?.fileAction ?? attempt?.readAction;
    return {
      requestId: attempt?.operationId ?? run.identity.runId,
      traceId: run.identity.runId,
      runId: run.identity.runId,
      planRef: run.identity.planRef,
      ...step ? {
        stepKey: step.definition.stepKey,
        attempt: attempt.attempt,
        objectKind: step.definition.objectKind,
        operation: step.definition.operation,
        targetRef: targetKey(run, step),
        ...action ? { actionRef: action.actionRef } : {}
      } : {},
      ...prepared2 ? {
        adapterBinding: prepared2.binding.adapterBinding,
        toolName: prepared2.binding.toolName,
        contractHash: prepared2.binding.contractHash,
        ...prepared2.kind === "PreparedView" ? { artifactHash: prepared2.view.artifactHash } : {},
        requestHash: prepared2.payloadHash
      } : action ? { adapterBinding: action.binding.adapterBinding, toolName: action.binding.toolName, contractHash: action.binding.contractHash, artifactHash: action.artifactHash, requestHash: action.payloadHash } : {}
    };
  }
  bindObjectPlan(run, step, prepared2) {
    const plan2 = this.options.objectPlan;
    if (!plan2)
      return;
    const toolMatches = plan2.toolName === prepared2.binding.toolName || prepared2.binding.adapterBinding === COMPONENT_PERMISSION_BINDING && prepared2.binding.toolName === registeredTool(plan2.toolName);
    requireValue(same26(plan2.identity, run.identity) && same26(plan2.step, step.definition) && prepared2.request && toolMatches, "ObjectPlanPreparationMismatch", "step");
    const candidate3 = prepared2.request.candidate.input;
    if (plan2.workflowRequirements?.some(function(r) {
      return r.definitionChecks?.length;
    })) {
      checkPlannedUpdate(plan2, plannedDefinition(candidate3), candidate3.objectKind === "ListWorkflowBundle" ? "ListWorkflowPlanMismatch" : "ObjectDefinitionPlanMismatch");
    }
    prepared2.objectPlanHash = objectPlanId(plan2.planHash);
  }
  async readRun(path) {
    const text6 = await readPrivate(path);
    if (this.#lastRun?.path === path && this.#lastRun.text === text6)
      return this.#lastRun.record;
    const envelope = exact(JSON.parse(text6), ["record", "recordHash"], [], "store");
    requireValue(envelope.recordHash === contentHash(asJson3(envelope.record)), "StoreIntegrityMismatch", "recordHash");
    const record3 = checkedRun(envelope.record);
    this.#lastRun = { path, text: text6, record: record3 };
    return record3;
  }
  async loadRun(runId2) {
    const run = await this.readRun(this.path(runId2));
    requireValue(run.identity.runId === runId2, "RunIdentityMismatch", "runId");
    return run;
  }
  /** Read-only recovery of an exact request and its retained original resource/profile bytes. */
  async restoreFixedRequest(identity2, revision2, stepKey, attempt, signal) {
    signal?.throwIfAborted();
    const fixed = structuredClone(identity2), run = await this.loadRun(fixed.runId);
    signal?.throwIfAborted();
    requireValue(same26(run.identity, fixed) && run.revision === revision2, "FixedRequestRecoveryBindingMismatch", "run");
    const step = this.step(run, stepKey, attempt), prepared2 = currentAttempt(step).prepared;
    requireValue(prepared2?.request, "MissingFixedRequest", "prepared");
    this.checkPrepared(run, step, prepared2);
    for (const snapshot of prepared2.snapshots) {
      signal?.throwIfAborted();
      await this.restore(snapshot);
      signal?.throwIfAborted();
    }
    return deepFreeze(structuredClone(prepared2.request));
  }
  async confirmedSubmission(runId2, stepKey, attempt) {
    const run = await this.loadRun(runId2), submission = confirmedSubmission(run, stepKey, attempt);
    if (submission)
      for (const snapshot of currentAttempt(run.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).prepared.snapshots)
        await this.restore(snapshot);
    return submission;
  }
  async initializeWorkflowLifecycle(identity2, revision2, stepKey, attempt, input2, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ identity: identity2, input: input2 }));
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), source3 = confirmedSubmission(run, stepKey, attempt);
      requireValue(source3 && !run.cancelled && !run.workflowLifecycle, "WorkflowLifecycleInitializationRejected", "run");
      const lifecycle = {
        formatVersion: "T20-MinimalLifecycle-1.0",
        sourceStepKey: stepKey,
        sourceAttempt: attempt,
        sourceRequestHash: source3.requestHash,
        input: fixed.input,
        inputHash: contentHash(asJson3(fixed.input)),
        calls: []
      };
      checkedWorkflowLifecycleInput(fixed.input, workflowLifecycleSource(run, lifecycle));
      for (const snapshot of currentAttempt(_this.step(run, stepKey, attempt)).prepared.snapshots)
        await _this.restore(snapshot);
      run.workflowLifecycle = lifecycle;
      return _this.save(run, revision2, signal);
    });
  }
  /** Commit one pending runtime call before the host can transmit it. A pending write is never re-exposed. */
  async claimWorkflowLifecycle(identity2, revision2, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone(identity2));
    return this.locked(async function() {
      const run = await _this.edit(fixed, revision2), lifecycle = run.workflowLifecycle;
      requireValue(lifecycle && !run.cancelled, "WorkflowLifecycleUnavailable", "run");
      const phase = nextWorkflowLifecyclePhase(lifecycle);
      requireValue(phase, "WorkflowLifecyclePaused", "phase");
      for (const snapshot of currentAttempt(_this.step(run, lifecycle.sourceStepKey, lifecycle.sourceAttempt)).prepared.snapshots)
        await _this.restore(snapshot);
      const call = { actionRef: randomUUID3(), ...workflowLifecycleCallData(run, lifecycle, phase) };
      lifecycle.calls.push(call);
      const saved = await _this.save(run, revision2, signal);
      _this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: { ..._this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
        phase: "handoff",
        status: "WorkflowLifecycleClaimed",
        details: { phase: call.phase, automaticReplay: false }
      });
      return { run: saved, call: deepFreeze(structuredClone(call)) };
    });
  }
  async acceptWorkflowLifecycleResponse(identity2, revision2, actionRef, response3) {
    var _this = this;
    const fixed = deepFreeze(structuredClone({ identity: identity2, actionRef, response: response3 }));
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), lifecycle = run.workflowLifecycle;
      requireValue(lifecycle, "WorkflowLifecycleUnavailable", "run");
      const index = lifecycle.calls.findIndex(function(c) {
        return c.actionRef === fixed.actionRef;
      }), call = lifecycle.calls[index];
      requireValue(call, "WorkflowLifecycleActionMismatch", "actionRef");
      const responseHash = contentHash(fixed.response);
      if (call.response !== void 0) {
        requireValue(call.responseHash === responseHash && same26(call.response, fixed.response), "WorkflowLifecycleDuplicateResponseConflict", "response");
        return { run: checkedRun(run), duplicate: true };
      }
      requireValue(index === lifecycle.calls.length - 1, "WorkflowLifecycleActionMismatch", "actionRef");
      const prior = { ...lifecycle, calls: lifecycle.calls.slice(0, index) };
      call.response = fixed.response;
      call.responseHash = responseHash;
      call.result = decodeWorkflowLifecycleResponse(run, prior, call.phase, fixed.response);
      const saved = await _this.save(run, revision2);
      _this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: { ..._this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
        phase: "handoff",
        status: "WorkflowLifecycle" + call.result.status,
        details: { phase: call.phase, responseHash, automaticReplay: false }
      });
      return { run: saved, duplicate: false };
    });
  }
  /** Read-only fixed-resource check; no latest release selection and no product reads. */
  async loadRetainedRun(runId2) {
    const run = await this.loadRun(runId2);
    for (const step of run.steps) {
      const attempt = currentAttempt(step);
      if (attempt.prepared)
        for (const snapshot of attempt.prepared.snapshots)
          await this.restore(snapshot);
      else if (attempt.readAction)
        for (const ref of attempt.readAction.snapshots)
          await this.restore({ ref, directory: "snapshots/" + ref.snapshotHash });
    }
    return run;
  }
  async allRuns() {
    const result = [];
    for (const file of await runFiles(join6(this.directory, "runs"))) {
      const run = await this.readRun(join6(this.directory, "runs", file));
      requireValue(file === contentHash(run.identity.runId) + ".json", "RunIdentityMismatch", "file");
      result.push(run);
    }
    return result;
  }
  async save(run, expected, signal) {
    signal?.throwIfAborted();
    let previous;
    if (expected === 0) {
      try {
        await readPrivate(this.path(run.identity.runId));
        throw new ProtocolError("RunAlreadyExists", "runId");
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
    } else {
      previous = await this.loadRun(run.identity.runId);
      requireValue(previous.revision === expected, "RevisionConflict", "revision");
    }
    signal?.throwIfAborted();
    const record3 = checkedRun({ ...run, revision: expected + 1 });
    const changed = record3.steps.filter(function(step) {
      const before = previous?.steps.find(function(other) {
        return other.definition.stepKey === step.definition.stepKey;
      });
      return !before || !same26(currentAttempt(before), currentAttempt(step));
    });
    const context2 = this.context(record3, changed[0]);
    const observation = new ExecutionObservation(), finish3 = observation.stage("save");
    try {
      const path = this.path(run.identity.runId), text6 = JSON.stringify({ record: record3, recordHash: contentHash(asJson3(record3)) });
      await atomicReplace(path, text6, this.abortableWriteFault(signal), record3.revision);
      this.#lastRun = { path, text: text6, record: record3 };
      finish3("Succeeded", { fileWrites: 1 });
      for (const step of changed)
        this.log({
          level: "INFO",
          event: "step.transitioned",
          component: "Store",
          context: this.context(record3, step),
          status: currentAttempt(step).state,
          details: { revision: record3.revision, expectedRevision: expected, evidenceLevel: currentAttempt(step).evidenceLevel, pausedBy: currentAttempt(step).pausedBy ?? "none" }
        });
      const statistics = observation.summary("Succeeded");
      this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: context2,
        phase: "save",
        status: "AtomicWrite",
        durationMs: statistics.durationMs,
        counters: { fileWrites: 1 },
        details: { revision: record3.revision, expectedRevision: expected, bytes: Buffer.byteLength(JSON.stringify(record3)) }
      });
      this.log({ level: "INFO", event: "run.statistics", component: "Store", context: context2, ...statistics });
      return record3;
    } catch (error2) {
      if (signal?.aborted) {
        finish3("Cancelled");
        this.log({
          level: "INFO",
          event: "stage.finished",
          component: "Store",
          context: context2,
          phase: "save",
          status: "Cancelled",
          details: { revision: record3.revision, expectedRevision: expected }
        });
        throw error2;
      }
      finish3("Failed");
      this.log({ level: "ERROR", event: "runtime.error", component: "Store", context: context2, phase: "save", status: "Failed", errorCode: "StorePersistenceFailed", retryDisposition: "none", details: { revision: record3.revision, expectedRevision: expected } });
      throw error2;
    }
  }
  /** Abort before rename; retain any already committed local record or native claim. */
  abortableWriteFault(signal) {
    var _this = this;
    if (!signal)
      return this.options.writeFault;
    return async function(context2) {
      const committed = context2.point === "afterRename" || context2.point === "afterDirectorySync";
      if (!committed)
        signal.throwIfAborted();
      await _this.options.writeFault?.(context2);
      if (!committed)
        signal.throwIfAborted();
    };
  }
  async locked(action) {
    try {
      return await this.writer.withWriter(action);
    } catch (error2) {
      this.log({ level: "ERROR", event: "runtime.error", component: "Store", status: "Failed", errorCode: error2 instanceof ProtocolError ? error2.code : error2 instanceof Error && error2.message === "LocalWriterConflict" ? "LocalWriterConflict" : "StoreOperationFailed", retryDisposition: "none" });
      throw error2;
    }
  }
  async edit(identity2, revision2) {
    checkIdentity(identity2);
    const run = await this.loadRun(identity2.runId);
    requireValue(same26(run.identity, identity2), "RunBindingMismatch", "identity");
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    return structuredClone(run);
  }
  step(run, stepKey, attempt) {
    const step = run.steps.find(function(step2) {
      return step2.definition.stepKey === stepKey;
    });
    requireValue(step, "UnknownStep", stepKey);
    requireValue(currentAttempt(step).attempt === attempt, "AttemptConflict", stepKey);
    return step;
  }
  move(step, to) {
    const attempt = currentAttempt(step);
    attempt.state = transitionStep(attempt.state, to);
  }
  dependencyPaused(attempt, source3 = attempt.pausedBy) {
    return Boolean(source3 && attempt.pausedBy === source3 && attempt.state === "WaitingManual" && !attempt.result && !attempt.fileAction && attempt.uncertainty?.error?.code === "DependencyPaused");
  }
  async targetAvailable(run, step, request = currentAttempt(step).prepared?.request) {
    const key = targetKey(run, step);
    for (const existing of await this.allRuns())
      for (const other of existing.steps) {
        if (existing.identity.runId === run.identity.runId && other.definition.stepKey === step.definition.stepKey)
          continue;
        if (targetKey(existing, other) !== key)
          continue;
        if (existing.identity.runId !== run.identity.runId && existing.workflowLifecycle?.sourceStepKey === other.definition.stepKey) {
          const status = workflowLifecycleSummary(existing).status, last = existing.workflowLifecycle.calls.at(-1);
          requireValue(!["Ready", "Unknown"].includes(status) && !(status === "Cancelled" && last && (!last.result || last.result.status === "Unknown")), "WorkflowLifecycleTargetOwned", "target");
        }
        const previous = currentAttempt(other);
        if (existing.cancelled && this.dependencyPaused(previous))
          continue;
        if (existing.identity.runId === run.identity.runId) {
          if (dependsOn(run, step, other.definition.stepKey) && previous.state === "Succeeded" && step.definition.objectKind !== "Fields")
            continue;
          if (dependsOn(run, other, step.definition.stepKey) && ["Pending", "Prepared"].includes(previous.state))
            continue;
        }
        if (previous.state === "Succeeded" && step.definition.objectKind === "Fields" && step.definition.operation === "Create") {
          const input2 = request?.candidate.input;
          if (input2?.objectKind === "Fields") {
            const prior = previous.prepared?.request?.candidate.input;
            requireValue(prior?.objectKind === "Fields", "AlreadySucceededTarget", step.definition.stepKey);
            const created = new Set(prior.definition.Upserts.map(function(field) {
              return field.FieldID;
            }));
            requireValue(input2.definition.Upserts.every(function(field) {
              return !created.has(field.FieldID);
            }), "AlreadySucceededTarget", step.definition.stepKey);
          }
          continue;
        }
        requireValue(previous.state === "Succeeded" ? step.definition.operation !== "Create" : previous.state === "Failed" && previous.noWrite, previous.state === "Succeeded" ? "AlreadySucceededTarget" : "SharedTargetPausedOrOwned", step.definition.stepKey);
      }
  }
  async createRun(identity2, steps) {
    var _this = this;
    const input2 = structuredClone({ identity: identity2, steps });
    return this.locked(async function() {
      const run = {
        formatVersion: "1.0",
        sdkVersion: "0.1.0",
        protocolVersion: "1.0",
        revision: 1,
        identity: input2.identity,
        cancelled: false,
        steps: input2.steps.map(function(definition) {
          return { definition, attempts: [{ attempt: 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" }] };
        })
      };
      checkedRun(run);
      for (const step of run.steps)
        await _this.targetAvailable(run, step);
      return _this.save(run, 0);
    });
  }
  async retain(source3) {
    if ("kind" in source3.ref) {
      const snapshot2 = await restoreCatalogSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory });
      const retained4 = { ref: snapshot2.ref, directory: "snapshots/" + snapshot2.ref.snapshotHash }, root2 = join6(this.directory, retained4.directory);
      for (const name of ["package.json", "manifest.json", "lock.json"])
        await retainFile(join6(root2, "release", name), await readReleaseText(join6(resolve5(source3.releaseDirectory), name), readPrivate));
      await this.restore(retained4);
      return retained4;
    }
    const instruction = requireInstructionSource(source3);
    const snapshot = await restoreResourceSnapshot(instruction.ref, { releaseDirectory: instruction.releaseDirectory }, instruction.profileRoot);
    const retained3 = { ref: snapshot.ref, directory: "snapshots/" + snapshot.ref.snapshotHash }, root = join6(this.directory, retained3.directory);
    for (const name of ["package.json", "manifest.json", "lock.json"])
      await retainFile(join6(root, "release", name), await readReleaseText(join6(resolve5(source3.releaseDirectory), name), readPrivate));
    await retainFile(join6(root, "profiles", snapshot.ref.profile.relativePath), snapshot.profileContent);
    await this.restore(retained3);
    return retained3;
  }
  restore(snapshot) {
    requireValue(snapshot.directory === "snapshots/" + snapshot.ref.snapshotHash, "SnapshotPathMismatch", "snapshot");
    const root = join6(this.directory, snapshot.directory);
    if ("kind" in snapshot.ref)
      return restoreCatalogSnapshot(snapshot.ref, { releaseDirectory: join6(root, "release") }).then(function() {
        return void 0;
      });
    return restoreResourceSnapshot(snapshot.ref, { releaseDirectory: join6(root, "release") }, join6(root, "profiles"));
  }
  async preparer(run, definition, prepared2, create = false) {
    const libraryViewCreate = create && definition.objectKind === "View" && definition.operation === "Create" && definition.target.listType === 16 && prepared2.binding.objectId === "list.view" && prepared2.binding.operation === "create" && createPreparationRevision(prepared2.binding) !== void 0;
    requireValue(prepared2.snapshots.length === (libraryViewCreate ? 3 : 2), "SnapshotBindingMismatch", "snapshots");
    const viewSnapshot = await this.restore(prepared2.snapshots[0]), filterSnapshot = await this.restore(prepared2.snapshots[1]);
    requireValue(viewSnapshot && filterSnapshot, "InstructionSnapshotRequired", "snapshot");
    requireValue(viewSnapshot.ref.release.sourceRevision === filterSnapshot.ref.release.sourceRevision, "SnapshotBindingMismatch", "snapshots");
    const listSnapshot = libraryViewCreate ? await this.restore(prepared2.snapshots[2]) : void 0;
    requireValue(!libraryViewCreate || listSnapshot, "InstructionSnapshotRequired", "listSnapshot");
    const options = { viewSnapshot, filterSnapshot, ...listSnapshot ? { listSnapshot } : {}, context: this.context(run), ...this.options.logger ? { logger: this.options.logger } : {} };
    return create ? new ViewCreatePreparer(options, createPreparationRevision(prepared2.binding)) : new ViewPreparer(options);
  }
  checkPrepared(run, step, prepared2, newPreparation = false) {
    var _this = this;
    exact(prepared2.binding, ["environment", "host", "objectId", "operation", "toolName", "contractHash", "adapterBinding"], [], "binding");
    for (const key of ["objectId", "operation", "toolName", "adapterBinding"])
      text(prepared2.binding[key], key);
    sha256(prepared2.binding.contractHash);
    checkBinding(prepared2.binding);
    const readAction = currentAttempt(step).readAction;
    if (readAction)
      requireValue(same26(readAction.snapshots, prepared2.snapshots.map(function(s) {
        return s.ref;
      })) && readAction.binding.adapterBinding === prepared2.binding.adapterBinding, "ReadPreparationBindingMismatch", "prepared");
    requireValue(prepared2.binding.environment === run.identity.environment && prepared2.binding.host === run.identity.host && prepared2.binding.operation === step.definition.operation.toLowerCase(), "AdapterBindingMismatch", "binding");
    requireValue(prepared2.snapshots.every(function(snapshot) {
      return snapshot.ref.release.sdkVersion === run.sdkVersion && snapshot.ref.release.protocolVersion === run.protocolVersion;
    }), "SnapshotVersionMismatch", "snapshots");
    requireValue(prepared2.snapshots.every(function(snapshot) {
      if (run.identity.environment !== "production")
        return snapshot.ref.release.resourceVersion.startsWith(run.identity.environment + "-");
      if (newPreparation)
        return isProductionAtomicSnapshotBound(prepared2.binding, snapshot.ref.release, _this.options.publication);
      return snapshot.ref.release.resourceVersion.startsWith("production-");
    }), "SnapshotEnvironmentMismatch", "snapshots");
    for (const previousStep of run.steps)
      for (const previousAttempt of previousStep.attempts)
        if (previousAttempt.prepared) {
          const previous = previousAttempt.prepared;
          if (previousStep.definition.stepKey === step.definition.stepKey)
            requireValue(same26(previous.binding, prepared2.binding), "RunAdapterBindingMismatch", "binding");
          for (const snapshot of prepared2.snapshots)
            for (const prior of previous.snapshots) {
              requireValue(same26(snapshot.ref.release, prior.ref.release) || "kind" in snapshot.ref && "kind" in prior.ref && permitsFormReportStatusRepairSnapshots(prepared2.request?.candidate.input, previous.request?.candidate.input, snapshot.ref.release, prior.ref.release), "RunSnapshotBindingMismatch", "release");
              if (!("kind" in snapshot.ref) && !("kind" in prior.ref) && snapshot.ref.agentType === prior.ref.agentType)
                requireValue(same26(snapshot.ref, prior.ref), "RunSnapshotBindingMismatch", "profile");
            }
        }
    if (prepared2.kind === "PreparedView")
      requireValue(same26(prepared2.input.target, step.definition.target) && step.definition.objectKind === "View" && step.definition.operation === (isViewCreateInput(prepared2.input) ? prepared2.input.operation : "Update") && prepared2.view.candidate.input.operation === step.definition.operation && same26(prepared2.view.candidate.input.target, step.definition.target) && prepared2.binding.objectId === "list.view", "StepTargetMismatch", "prepared");
    if (prepared2.kind === "PreparedView" && isViewCreateInput(prepared2.input))
      requireValue(readAction && readAction.binding.operation === "create" && readAction.binding.toolName === "appbuilder_list_contract" && prepared2.input.readActionHash === contentHash(asJson3(readAction)), "ReadPreparationBindingMismatch", "Create.readAction");
    validateWorkflowPreparedBinding(run.identity, step.definition, prepared2);
    if (prepared2.request) {
      parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "store", traceId: "store" }, message: "FixedRequest", payload: prepared2.request });
      requireValue(same26(prepared2.request.candidate.input.target, step.definition.target) && prepared2.request.candidate.input.objectKind === step.definition.objectKind && prepared2.request.candidate.input.operation === step.definition.operation && same26(prepared2.request.binding, prepared2.binding) && prepared2.request.resourceSnapshotHash === contentHash(asJson3(prepared2.snapshots.map(function(snapshot) {
        return snapshot.ref.snapshotHash;
      }))) && (prepared2.kind !== "PreparedView" || same26(prepared2.request.candidate, prepared2.view.candidate)), "FixedRequestBindingMismatch", "request");
    }
  }
  async prepareView(identity2, revision2, stepKey, attempt, value) {
    requireValue(!isViewCreateInput(value.input), "ViewModeUnsupported", "prepareView");
    return this.prepareStoredView(identity2, revision2, stepKey, attempt, value);
  }
  async prepareCreate(identity2, revision2, stepKey, attempt, value) {
    requireValue(isViewCreateInput(value.input) && value.input.operation === "Create", "ViewModeUnsupported", "prepareCreate");
    return this.prepareStoredView(identity2, revision2, stepKey, attempt, value);
  }
  async prepareStoredView(identity2, revision2, stepKey, attempt, value) {
    var _this = this;
    const { encode, ...data3 } = value, input2 = structuredClone(data3), fixedIdentity = structuredClone(identity2);
    return this.locked(async function() {
      const run = await _this.edit(fixedIdentity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending", "StepNotPreparable", stepKey);
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of input2.snapshots)
        snapshots.push(await _this.retain(source3));
      const preparer = await _this.preparer(run, step.definition, { snapshots, binding: input2.binding }, isViewCreateInput(input2.input));
      const { prepared: view } = await _this.prepareArtifact(preparer, input2.input, input2.fixed);
      const request = encode?.(view);
      const prepared2 = structuredClone({
        kind: "PreparedView",
        input: input2.input,
        view,
        binding: input2.binding,
        snapshots,
        ...request ? { request } : {},
        payloadHash: contentHash(asJson3(request ?? view))
      });
      _this.bindObjectPlan(run, step, prepared2);
      _this.checkPrepared(run, step, prepared2, true);
      current.prepared = prepared2;
      _this.move(step, "Prepared");
      const saved = await _this.save(run, revision2);
      _this.validated.set(current.operationId, preparer);
      return saved;
    });
  }
  prepareArtifact(preparer, input2, fixed) {
    if (isViewCreateInput(input2)) {
      requireValue(preparer instanceof ViewCreatePreparer, "ViewModeUnsupported", "preparer");
      return preparer.prepareCreate(input2, fixed);
    }
    requireValue(preparer instanceof ViewPreparer, "ViewModeUnsupported", "preparer");
    return preparer.prepareView(input2, fixed);
  }
  /** T02 fixed transport artifact, already domain/codec validated by its producer; no new codec or domain builder here. */
  async prepareRequest(identity2, revision2, stepKey, attempt, request, sources, signal, workflowAuthority) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, request, sources });
    assertWorkflowExecutionAuthority(fixed.request.candidate.input, workflowAuthority);
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending", "StepNotPreparable", stepKey);
      await _this.targetAvailable(run, step, fixed.request);
      signal?.throwIfAborted();
      const snapshots = [];
      for (const source3 of fixed.sources) {
        signal?.throwIfAborted();
        snapshots.push(await _this.retain(source3));
      }
      signal?.throwIfAborted();
      const prepared2 = { kind: "FixedRequest", request: fixed.request, binding: fixed.request.binding, snapshots, payloadHash: contentHash(asJson3(fixed.request)) };
      _this.bindObjectPlan(run, step, prepared2);
      _this.checkPrepared(run, step, prepared2, true);
      current.prepared = prepared2;
      _this.move(step, "Prepared");
      const signalBound = fixed.request.binding.adapterBinding === COMPONENT_PERMISSION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || fixed.request.binding.adapterBinding === native_document_library_generated_default.adapterBinding || fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || isFormReportNativeBinding(fixed.request.binding.adapterBinding) || fixed.request.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || fixed.request.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || fixed.request.binding.adapterBinding === DATA_REPORT_EXECUTION_BINDING || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(fixed.request.binding.adapterBinding) || isAkAgentSaveBinding(fixed.request.binding.adapterBinding) || isAkAgentBinding(fixed.request.binding.adapterBinding);
      const saved = await _this.save(run, revision2, signalBound ? signal : void 0);
      if (signal?.aborted && signalBound)
        signal.throwIfAborted();
      if (signal?.aborted) {
        const cancelled = structuredClone(saved);
        _this.cancel(cancelled);
        await _this.save(cancelled, saved.revision);
        signal.throwIfAborted();
      }
      return saved;
    });
  }
  /** Add newly resolved child targets without rewriting the approved identity or any prior attempt. */
  async appendSteps(identity2, revision2, steps) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, steps });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && fixed.steps.length > 0 && run.steps.every(function(step) {
        return currentAttempt(step).state === "Succeeded";
      }), "StepsNotAppendable", "steps");
      for (const definition of fixed.steps)
        run.steps.push({ definition, attempts: [{ attempt: 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" }] });
      checkedRun(run);
      return _this.save(run, revision2);
    });
  }
  pause(run, source3) {
    const blocked = /* @__PURE__ */ new Set([source3.definition.stepKey]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const step of run.steps)
        if (!blocked.has(step.definition.stepKey) && (targetKey(run, step) === targetKey(run, source3) || step.definition.dependencyStepKeys.some(function(key) {
          return blocked.has(key);
        }))) {
          blocked.add(step.definition.stepKey);
          changed = true;
        }
    }
    for (const step of run.steps)
      if (blocked.has(step.definition.stepKey) && step !== source3 && ["Pending", "Prepared"].includes(currentAttempt(step).state)) {
        const attempt = currentAttempt(step);
        attempt.pausedBy = source3.definition.stepKey;
        attempt.uncertainty = interruptedSubmission("Transport", "DependencyPaused");
        attempt.evidenceLevel = "Unknown";
        this.move(step, "WaitingManual");
      }
  }
  outcome(run, step, value, lateReceipt = false) {
    var _this = this;
    const attempt = currentAttempt(step);
    requireValue(attempt.state === "Submitting" || lateReceipt && attempt.fileAction && attempt.state === "WaitingManual" && !attempt.pausedBy, "StepNotSubmitting", step.definition.stepKey);
    const finish3 = function(state2) {
      if (lateReceipt && attempt.state === "WaitingManual")
        attempt.state = state2;
      else
        _this.move(step, state2);
    };
    delete attempt.uncertainty;
    this.validated.delete(attempt.operationId);
    const result = validateResult(value.result);
    attempt.result = result;
    if (value.noWrite) {
      validateNoWrite(value.noWrite, attempt, result);
      attempt.noWrite = structuredClone(value.noWrite);
    }
    if (businessReceipt(result)) {
      attempt.evidenceLevel = "BusinessReceipt";
      finish3("Succeeded");
    } else if (result.status === "Unknown" || result.receipt?.kind === "HostAcknowledged") {
      attempt.evidenceLevel = result.receipt ? "CallObserved" : result.partialReceipts.length ? "PartialReceipt" : "Unknown";
      if (result.receipt?.kind === "HostAcknowledged")
        attempt.uncertainty = interruptedSubmission("Transport", "HostAcknowledgementOnly");
      finish3("WaitingManual");
      this.pause(run, step);
    } else {
      attempt.evidenceLevel = attempt.noWrite ? "KnownNoWrite" : result.partialReceipts.length ? "PartialReceipt" : "None";
      finish3("Failed");
    }
  }
  cancel(run) {
    run.cancelled = true;
    this.cancelledRuns.add(run.identity.runId);
    for (const step of run.steps) {
      const attempt = currentAttempt(step);
      if (!["Pending", "Prepared"].includes(attempt.state) && !this.dependencyPaused(attempt))
        continue;
      attempt.result = validateResult({ status: "Cancelled", partialReceipts: [] });
      this.validated.delete(attempt.operationId);
      attempt.noWrite = { source: "LocalPreDispatch", operationId: attempt.operationId, code: "CancelledBeforeDispatch" };
      attempt.evidenceLevel = "KnownNoWrite";
      attempt.state = "Failed";
      delete attempt.pausedBy;
      delete attempt.uncertainty;
    }
  }
  async cancelRun(identity2, revision2) {
    var _this = this;
    const fixed = structuredClone(identity2);
    return this.locked(async function() {
      const run = await _this.edit(fixed, revision2);
      _this.cancel(run);
      return _this.save(run, revision2);
    });
  }
  /** Record a host-observed preparation error while no prepared request or submit action exists. */
  async rejectPreparation(identity2, revision2, stepKey, attempt, error2) {
    var _this = this;
    asJson3(error2);
    const fixed = structuredClone({ identity: identity2, error: error2 });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.prepared && !current.fileAction, "PreparationAlreadyExposed", stepKey);
      const result = validateResult({ status: "Failed", partialReceipts: [], error: { ...fixed.error, source: "Protocol", disposition: "none" } });
      const noWrite = { source: "LocalPreDispatch", operationId: current.operationId, code: fixed.error.code };
      validateNoWrite(noWrite, current, result);
      current.result = result;
      current.noWrite = noWrite;
      current.evidenceLevel = "KnownNoWrite";
      _this.move(step, "Failed");
      return _this.save(run, revision2);
    });
  }
  async newAttempt(identity2, revision2, stepKey, attempt) {
    var _this = this;
    const fixed = structuredClone(identity2);
    return this.locked(async function() {
      const run = await _this.edit(fixed, revision2), step = _this.step(run, stepKey, attempt), previous = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && previous.state === "Failed" && previous.noWrite, "AttemptNotRetryable", stepKey);
      if (previous.noWrite.source === "VerifiedReadback")
        await _this.targetAvailable(run, step);
      step.attempts.push({ attempt: attempt + 1, operationId: randomUUID3(), state: "Pending", evidenceLevel: "None" });
      return _this.save(run, revision2);
    });
  }
  /** Explicit recovery is local-only; a missing final receipt can never cause a call. */
  async resume(identity2, revision2) {
    var _this = this;
    const fixed = structuredClone(identity2);
    return this.locked(async function() {
      const run = await _this.edit(fixed, revision2);
      let changed = false;
      for (const step of run.steps)
        if (currentAttempt(step).state === "Submitting") {
          _this.outcome(run, step, { result: interruptedSubmission("Transport", "SubmissionReceiptMissing") });
          changed = true;
        }
      const saved = changed ? await _this.save(run, revision2) : checkedRun(run);
      for (const step of saved.steps) {
        const attempt = currentAttempt(step);
        if (attempt.readAction)
          for (const ref of attempt.readAction.snapshots)
            await _this.restore({ ref, directory: "snapshots/" + ref.snapshotHash });
        if (attempt.prepared) {
          if (attempt.state === "Prepared")
            await _this.restorePrepared(saved, step);
          else
            for (const snapshot of attempt.prepared.snapshots)
              await _this.restore(snapshot);
        }
      }
      _this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: _this.context(saved),
        phase: "recovery",
        status: changed ? "Unknown" : "Restored",
        details: { recoveryDiscovery: changed ? "SubmittingWithoutReceipt" : "FixedRun", automaticReadback: false, automaticReplay: false }
      });
      return saved;
    });
  }
  async restorePrepared(run, step) {
    const attempt = currentAttempt(step), prepared2 = attempt.prepared;
    this.checkPrepared(run, step, prepared2);
    if (prepared2.kind === "FixedRequest") {
      for (const snapshot of prepared2.snapshots)
        await this.restore(snapshot);
      return;
    }
    const restored = await this.preparer(run, step.definition, prepared2, isViewCreateInput(prepared2.input)), preparer = this.validated.get(attempt.operationId) ?? restored;
    await this.prepareArtifact(preparer, prepared2.input, prepared2.view);
    this.validated.set(attempt.operationId, preparer);
  }
  async submissionPreflight(run, step, binding, connection3, requiresRequest, workflowAuthority) {
    const current = currentAttempt(step);
    if (step.definition.objectKind === "DocumentLibrary" && step.definition.operation === "Create")
      validateDocumentCreateSubmission(current.prepared?.request);
    requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === "Prepared" && !current.fileAction, "StepNotSubmittable", step.definition.stepKey);
    requireValue(same26(connectionOf(run.identity), connection3), "AdapterConnectionMismatch", "connection");
    requireValue(same26(current.prepared.binding, binding), "AdapterBindingMismatch", "binding");
    requireValue(!requiresRequest || current.prepared.request, "MissingFixedRequest", "prepared");
    if (requiresRequest && current.prepared.request)
      assertWorkflowExecutionAuthority(current.prepared.request.candidate.input, workflowAuthority);
    requireValue(step.definition.dependencyStepKeys.every(function(key) {
      return currentAttempt(run.steps.find(function(s) {
        return s.definition.stepKey === key;
      })).state === "Succeeded";
    }), "DependencyNotSucceeded", step.definition.stepKey);
    await this.targetAvailable(run, step);
  }
  /** Necessary pre-prepare read. T10 owns decoding returned wire data into a trusted typed baseline. */
  async readHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, false);
  }
  /** Create reads owner/Fields only. The not-yet-created target is never queried as an existing View. */
  async readCreateHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, true);
  }
  /** Complete layout readers keep the original action barrier and bind Type16 defaults to their ListAgent snapshot. */
  async readCompleteViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources) {
    requireValue(binding.operation === "create" || binding.operation === "read", "AdapterBindingMismatch", "binding.operation");
    return this.readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, binding.operation === "create", true);
  }
  /** Record an observed Document read before storing the validated write. */
  async bindDocumentReads(identity2, revision2, stepKey, attempt, binding, sources, signalOrLegacyEvidence, legacySignal) {
    var _this = this;
    const signal = typeof signalOrLegacyEvidence === "string" ? legacySignal : signalOrLegacyEvidence;
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      signal?.throwIfAborted();
      requireValue(!run.cancelled && current.state === "Pending" && !current.readAction && step.definition.target.listType === 16 && fixed.binding.adapterBinding === "codex-native-document-library-v1", "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await _this.targetAvailable(run, step);
      signal?.throwIfAborted();
      const snapshots = [];
      for (const source3 of fixed.sources) {
        signal?.throwIfAborted();
        snapshots.push(await _this.retain(source3));
        signal?.throwIfAborted();
      }
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "DocmentLibraryPlanAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await _this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction };
    });
  }
  /** Record an observed Fields read for legacy callers. Preparation can consume refreshed responses. */
  async bindFieldsReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && current.state === "Pending" && !current.readAction && step.definition.objectKind === "Fields" && step.definition.operation === "Create" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_fields_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await _this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "ListAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await _this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction };
    });
  }
  /** Bind only the finite Notification inputs. A baseline Read has its own durable action/step outside the two write steps. */
  async bindNotificationReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && step.definition.objectKind === "Notification" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_notification_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await _this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "ListAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await _this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction };
    });
  }
  /** Bind only the finite PublicForm inputs. A baseline Read has its own durable action/step outside the two write steps. */
  async bindPublicFormReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && step.definition.objectKind === "PublicForm" && step.definition.target.listType === 1 && fixed.binding.adapterBinding === native_public_form_generated_default.adapterBinding, "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await _this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === "PublicFormFormAgent", "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await _this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction };
    });
  }
  /** Bind the necessary host-observed Form/ListInfo reads without another MCP dispatch. */
  async bindFormReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    return this.bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, false);
  }
  async bindDefaultViewReads(identity2, revision2, stepKey, attempt, binding, sources, _legacyEvidence) {
    return this.bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, true);
  }
  async bindLayoutReads(identity2, revision2, stepKey, attempt, binding, sources, defaultView) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      const defaultForm = step.definition.stepKey === "default-form" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead";
      const standaloneForm = !step.definition.identitySource && run.identity.environment === fixed.binding.environment && fixed.binding.host === run.identity.host && fixed.binding.objectId === "list.form" && fixed.binding.operation === "update" && fixed.binding.toolName === "appbuilder_list_object_write" && fixed.binding.contractHash === native_form_generated_default.tools.appbuilder_list_object_write.declarationHash;
      const form = step.definition.objectKind === "Form" && (step.definition.operation === "Create" || step.definition.operation === "Update" && (defaultForm || standaloneForm));
      const display = step.definition.objectKind === "FormDisplay" && step.definition.operation === "Update";
      const view = defaultView && step.definition.objectKind === "View" && step.definition.operation === "Update" && step.definition.stepKey === "default-view" && step.definition.identitySource?.kind === "McpNecessaryIdentityRead";
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction && (defaultView ? view : form || display) && (step.definition.target.listType === 1 || !defaultView && step.definition.target.listType === 16) && fixed.binding.adapterBinding === (defaultView ? native_view_generated_default.adapterBinding : native_form_generated_default.adapterBinding), "ReadNotAvailable", stepKey);
      checkBinding(fixed.binding);
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await _this.retain(source3));
      requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === (form ? "ListFormAgent" : "ListAgent"), "SnapshotBindingMismatch", "snapshots");
      current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
      const saved = await _this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction };
    });
  }
  async readViewHandoff(identity2, revision2, stepKey, attempt, binding, connection3, sources, create, complete = false) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding, connection: connection3, sources });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(!run.cancelled && !_this.cancelledRuns.has(run.identity.runId) && current.state === "Pending" && !current.readAction, "ReadNotAvailable", stepKey);
      requireValue(same26(connectionOf(run.identity), fixed.connection), "AdapterConnectionMismatch", "connection");
      checkBinding(fixed.binding);
      requireValue(fixed.binding.host === run.identity.host && fixed.binding.environment === run.identity.environment && fixed.binding.objectId === "list.view" && fixed.binding.operation === (create ? "create" : "read") && (!create || fixed.binding.toolName === "appbuilder_list_contract") && step.definition.operation === (create ? "Create" : "Update") && step.definition.objectKind === "View" && (step.definition.target.listType === 1 || complete && step.definition.target.listType === 16), "AdapterBindingMismatch", "binding");
      await _this.targetAvailable(run, step);
      const snapshots = [];
      for (const source3 of fixed.sources)
        snapshots.push(await _this.retain(source3));
      const libraryDefaults = complete && create && step.definition.target.listType === 16;
      requireValue(snapshots.length === (libraryDefaults ? 3 : 2) && snapshots[0].ref.agentType === "ListLayoutAgent" && snapshots[1].ref.agentType === "FilterPlanningAgent" && (!libraryDefaults || snapshots[2].ref.agentType === "ListAgent") && snapshots.every(function(s) {
        return same26(snapshots[0].ref.release, s.ref.release);
      }) && snapshots.every(function(s) {
        return run.identity.environment === "production" ? isProductionAtomicSnapshotBound(fixed.binding, s.ref.release, _this.options.publication) : s.ref.release.resourceVersion.startsWith(run.identity.environment + "-");
      }), "SnapshotBindingMismatch", "snapshots");
      const payload = create ? { target: "View", mode: "Create" } : { applicationId: step.definition.target.applicationId, listId: step.definition.target.listId, kind: "View", objectId: step.definition.target.objectId };
      const hash2 = contentHash(payload);
      current.readAction = {
        formatVersion: "1.0",
        actionRef: randomUUID3(),
        kind: "Read",
        identity: run.identity,
        stepKey,
        attempt,
        operationId: current.operationId,
        target: step.definition.target,
        binding: fixed.binding,
        artifactHash: hash2,
        payloadHash: hash2,
        snapshots: snapshots.map(function(s) {
          return s.ref;
        })
      };
      const saved = await _this.save(run, revision2);
      return { run: saved, action: currentAttempt(saved.steps.find(function(s) {
        return s.definition.stepKey === stepKey;
      })).readAction, payload };
    });
  }
  /** Fix action association in the Submitting barrier, then expose it once. No host callback or network call. */
  async claimNativeDispatch(identity2, revision2, action, signal, workflowAuthority) {
    return this.claimDispatch(identity2, revision2, action, false, signal, workflowAuthority);
  }
  /** Explicit local simulation only. It grants no native transport authority. */
  async claimWorkflowSimulation(identity2, revision2, action, signal, workflowAuthority) {
    return this.claimDispatch(identity2, revision2, action, "Workflow", signal, workflowAuthority);
  }
  async claimFormReportSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "FormReport", signal);
  }
  async claimDataReportSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "DataReport", signal);
  }
  async claimDashboardSimulation(identity2, revision2, action, signal) {
    return this.claimDispatch(identity2, revision2, action, "Dashboard", signal);
  }
  async claimAkAgentSimulation(identity2, revision2, action, kind, signal) {
    requireValue(isAkAgentKind(kind), "AkAgentKindInvalid", "kind");
    return this.claimDispatch(identity2, revision2, action, kind, signal);
  }
  async claimDispatch(identity2, revision2, action, simulation, signal, workflowAuthority) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, action });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, fixed.action.stepKey, fixed.action.attempt), current = currentAttempt(step);
      signal?.throwIfAborted();
      if (!simulation && _this.options.requirePlanForNativeClaim)
        requireValue(current.prepared?.objectPlanHash, "ObjectPlanApprovalRequired", "prepared");
      requireValue(!run.cancelled && !_this.cancelledRuns.has(identity2.runId) && current.state === "Submitting" && fixed.action.kind === "Submit" && same26(current.fileAction, fixed.action) && (simulation ? step.definition.objectKind === simulation && (isAkAgentKind(simulation) ? fixed.action.binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS[simulation] : simulation === "Workflow" ? isLocalWorkflowBinding(fixed.action.binding.adapterBinding) : simulation === "FormReport" ? [FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING].includes(fixed.action.binding.adapterBinding) : simulation === "Dashboard" ? fixed.action.binding.adapterBinding === DASHBOARD_EXECUTION_BINDING : [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING].includes(fixed.action.binding.adapterBinding)) : (step.definition.objectKind !== "Workflow" || [WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(fixed.action.binding.adapterBinding)) && (/* @__PURE__ */ new Set([COMPONENT_PERMISSION_BINDING, basic_list_execution_generated_default.adapterBinding, native_view_generated_default.adapterBinding, native_fields_generated_default.adapterBinding, native_form_generated_default.adapterBinding, native_notification_generated_default.adapterBinding, native_public_form_generated_default.adapterBinding, native_document_library_generated_default.adapterBinding, APP_EXECUTION_BINDING, LIST_WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, DATA_REPORT_DRAFT_BINDING, DASHBOARD_SAVE_BINDING, ...Object.values(AKAGENT_SAVE_BINDINGS)])).has(fixed.action.binding.adapterBinding)) && current.prepared?.request, "HostDispatchGateClosed", "action");
      await _this.restorePrepared(run, step);
      signal?.throwIfAborted();
      const input2 = current.prepared?.request?.candidate.input;
      assertWorkflowExecutionAuthority(input2, workflowAuthority);
      if (!simulation && isNativeAkAgentSaveInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "AkAgentSaveUpdate", "AkAgentSaveOwnCreateRequired", "parent");
        validateAkAgentSaveParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : void 0);
      }
      if (!simulation && isNativeDashboardSaveInput(input2))
        validateDashboardSaveDispatch(input2);
      if (!simulation && isNativeDashboardSaveInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "DashboardSaveUpdate", "DashboardSaveOwnCreateRequired", "parent");
        validateDashboardSaveParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : void 0);
      }
      if (!simulation && isNativeDataReportDraftInput(input2) && input2.operation === "Update") {
        const p = input2.definition.construction;
        requireValue(p.kind === "DataReportDraftRename", "DataReportDraftOwnCreateRequired", "parent");
        validateDataReportDraftParent(input2, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt));
      }
      if (!simulation && isNativeFormReportDraftInput(input2) && input2.preparation.kind !== "FormReportDraftCreate") {
        const parent = input2.preparation.kind === "FormReportStatusRepair" ? input2.preparation.confirmedSaved : input2.preparation.confirmedCreate;
        validateFormReportDraftParent(input2, confirmedSubmission(run, parent.stepKey, parent.attempt));
      }
      if (!simulation && isNativeScheduledDraftInput(input2) && input2.operation === "Update" && !(input2.preparation.kind === "ScheduledDraftEdit" && "changes" in input2.preparation)) {
        const parent = input2.confirmedCreate;
        requireValue(parent, "ScheduledOwnCreateRequired", "parent");
        validateScheduledDraftParent(input2, confirmedSubmission(run, parent.stepKey, parent.attempt));
      }
      if (!simulation)
        _this.requireBasicListFields(run, step);
      const reportSimulation = simulation && (isAkAgentKind(simulation) || ["FormReport", "DataReport", "Dashboard"].includes(step.definition.objectKind));
      const reportPrefix = isAkAgentKind(simulation) ? "akagent-" + simulation.toLowerCase() : simulation === "Dashboard" ? "dashboard" : simulation === "DataReport" ? "data-report" : "form-report";
      const reportMode = isAkAgentKind(simulation) ? simulation + "Simulation" : simulation === "Dashboard" ? "DashboardSimulation" : simulation === "DataReport" ? "DataReportSimulation" : "FormReportSimulation";
      const path = join6(_this.directory, (reportSimulation ? reportPrefix + "-simulation-" : simulation ? "workflow-simulation-" : "native-dispatch-") + contentHash(asJson3(fixed.action)) + ".json");
      let exists = false;
      try {
        await readPrivate(path);
        exists = true;
      } catch (error2) {
        if (errorCode(error2) !== "ENOENT")
          throw error2;
      }
      signal?.throwIfAborted();
      requireValue(!exists, reportSimulation ? "ReportSimulationAlreadyClaimed" : simulation ? "WorkflowSimulationAlreadyClaimed" : "NativeDispatchAlreadyClaimed", "action");
      const claim = { formatVersion: "1.0", ...simulation ? { mode: reportSimulation ? reportMode : "WorkflowSimulation" } : {}, actionHash: contentHash(asJson3(fixed.action)), requestHash: current.prepared.request.requestHash };
      try {
        await atomicReplace(path, JSON.stringify(claim), _this.abortableWriteFault(signal), run.revision);
      } catch (error2) {
        if (signal?.aborted)
          signal.throwIfAborted();
        _this.outcome(run, step, {
          result: validateResult({ status: "Failed", partialReceipts: [], error: { code: "NativeDispatchPersistenceFailed", paths: [], source: "Host", disposition: "none" } }),
          noWrite: { source: "Adapter", operationId: fixed.action.operationId, code: "NativeDispatchPersistenceFailed" }
        });
        await _this.save(run, revision2);
        throw error2;
      }
      _this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: _this.context(run, step),
        phase: "handoff",
        status: simulation ? "WorkflowSimulationClaimed" : "NativeDispatchClaimed",
        details: { automaticReadback: false, automaticReplay: false }
      });
      return { run: checkedRun(run), action: deepFreeze(fixed.action), request: current.prepared.request };
    });
  }
  requireBasicListFields(run, step) {
    const request = currentAttempt(step).prepared?.request;
    if (request?.binding.adapterBinding !== basic_list_execution_generated_default.adapterBinding)
      return;
    requireValue(request.candidate.input.objectKind === "BasicList", "BasicListTitleFieldRequired", "Fields");
    if (request.candidate.input.definition.Fields?.length === 1)
      return;
    const contexts = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === "defaults/datalist/list/fixed-create.json";
    });
    requireValue(contexts.length === 1, "BasicListTitleFieldRequired", "Fields");
    const context2 = object(JSON.parse(contexts[0].content), "context"), plan2 = object(context2.plan, "plan");
    requireValue(plan2.systemFieldMode === "ServerDefault" && !Object.hasOwn(plan2, "titleFieldId") && contentHash(asJson3(plan2)) === run.identity.planHash && !Object.hasOwn(request.candidate.input.definition, "Fields") && !Object.hasOwn(object(object(request.arguments, "arguments").input, "input"), "Fields"), "BasicListTitleFieldRequired", "Fields");
  }
  async fileHandoff(identity2, revision2, stepKey, attempt, kind, binding, connection3, signal, workflowAuthority) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = structuredClone({ identity: identity2, binding, connection: connection3 });
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step), prepared2 = current.prepared;
      signal?.throwIfAborted();
      if (kind === "Submit" && _this.options.requirePlanForHandoff)
        requireValue(prepared2?.objectPlanHash, "ObjectPlanApprovalRequired", "prepared");
      await _this.submissionPreflight(run, step, fixed.binding, fixed.connection, kind === "Submit", workflowAuthority);
      signal?.throwIfAborted();
      requireValue(prepared2 && (kind === "PreparedView" ? prepared2.kind === "PreparedView" : kind === "Submit"), "MissingFixedRequest", "prepared");
      await _this.restorePrepared(run, step);
      signal?.throwIfAborted();
      if (kind === "Submit")
        _this.requireBasicListFields(run, step);
      const action = {
        formatVersion: "1.0",
        actionRef: randomUUID3(),
        kind,
        identity: run.identity,
        stepKey,
        attempt,
        operationId: current.operationId,
        target: step.definition.target,
        binding: prepared2.binding,
        artifactHash: prepared2.kind === "PreparedView" ? prepared2.view.artifactHash : prepared2.request.requestHash,
        payloadHash: prepared2.payloadHash,
        snapshots: prepared2.snapshots.map(function(s) {
          return s.ref;
        })
      };
      current.fileAction = action;
      _this.move(step, "Submitting");
      const saved = await _this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return {
        run: saved,
        action: currentAttempt(saved.steps.find(function(s) {
          return s.definition.stepKey === stepKey;
        })).fileAction,
        payload: deepFreeze(structuredClone(kind === "Submit" ? prepared2.request : prepared2))
      };
    });
  }
  /** Freeze the read-only verification of the already uncertain permission Submit action. */
  async permissionReadbackHandoff(identity2, revision2, stepKey, attempt, signal) {
    var _this = this;
    signal?.throwIfAborted();
    const fixed = structuredClone(identity2);
    return this.locked(async function() {
      const run = await _this.edit(fixed, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step), request = current.prepared?.request;
      requireValue(!run.cancelled && current.state === "WaitingManual" && !current.pausedBy && current.fileAction && request && isComponentPermissionInput(request.candidate.input), "PermissionReadbackNotAvailable", "step");
      await _this.restorePrepared(run, step);
      signal?.throwIfAborted();
      const call = componentPermissionReadbackCall(request.candidate.input), binding = { ...request.binding, operation: "read", toolName: call.toolName, contractHash: componentPermissionToolHash };
      if (current.permissionReadbackAction)
        return { run, action: current.permissionReadbackAction, call };
      const action = { formatVersion: "1.0", actionRef: randomUUID3(), kind: "Read", identity: run.identity, stepKey, attempt, operationId: current.operationId, target: step.definition.target, binding, artifactHash: request.requestHash, payloadHash: contentHash(asJson3(call.arguments)), snapshots: [] };
      current.permissionReadbackAction = action;
      const saved = await _this.save(run, revision2, signal);
      signal?.throwIfAborted();
      return { run: saved, action, call };
    });
  }
  /** Receipt for the durable action and original artifact only. No Unknown manual unlock or replay. */
  async acceptReceipt(identity2, revision2, receipt) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, receipt });
    return this.locked(async function() {
      checkIdentity(fixed.identity);
      exact(fixed.receipt, ["action", "outcome"], [], "receipt");
      const loaded = await _this.loadRun(fixed.identity.runId);
      requireValue(same26(loaded.identity, fixed.identity), "RunBindingMismatch", "identity");
      const run = structuredClone(loaded), step = _this.step(run, fixed.receipt.action.stepKey, fixed.receipt.action.attempt), current = currentAttempt(step);
      requireValue(current.fileAction && same26(current.fileAction, fixed.receipt.action), "FileActionMismatch", "action");
      exact(fixed.receipt.outcome, ["result"], ["basicListCreateReadback", "listFieldsReadback", "listDefaultReadback", "permissionResponse", "noWrite", "observation", "workflowSaveResponse", "scheduledSaveResponse", "formReportDraftResponse", "dataReportDraftResponse", "dashboardSaveResponse", "bundleResponse", "formReportResponse", "dataReportResponse", "dashboardResponse", "akAgentResponse", "akAgentSaveResponse"], "outcome");
      const result = validateResult(fixed.receipt.outcome.result);
      if (fixed.receipt.outcome.noWrite) {
        requireValue(["Adapter", "VerifiedReadback"].includes(fixed.receipt.outcome.noWrite.source), "InvalidNoWriteEvidence", "noWrite");
        validateNoWrite(fixed.receipt.outcome.noWrite, current, result);
      }
      requireValue(step.definition.objectKind === "Workflow" || !fixed.receipt.outcome.observation, "UnexpectedWorkflowObservation", "outcome");
      const documentRequest = current.prepared?.request, appInput = documentRequest?.candidate.input;
      validateListWriteReadback(documentRequest, result, fixed.receipt.outcome.basicListCreateReadback, fixed.receipt.outcome.listFieldsReadback, fixed.receipt.outcome.listDefaultReadback, fixed.receipt.outcome.noWrite);
      if (fixed.receipt.outcome.listDefaultReadback)
        requireValue(documentRequest && current.prepared?.objectPlanHash && (step.definition.stepKey === "display" || step.definition.identitySource) && step.definition.stepKey === listDefaultStep(documentRequest), "ListDefaultReadbackOutsideScope", step.definition.stepKey);
      const listWriteReadback = fixed.receipt.outcome.basicListCreateReadback || fixed.receipt.outcome.listFieldsReadback || fixed.receipt.outcome.listDefaultReadback;
      if (listWriteReadback) {
        const actionHash = contentHash(asJson3(fixed.receipt.action));
        const bytes = await readPrivate(join6(_this.directory, "native-dispatch-" + actionHash + ".json")).catch(function(error2) {
          if (errorCode(error2) !== "ENOENT")
            throw error2;
          throw new ProtocolError("ListCreateDispatchClaimRequired", "claim");
        });
        const claim = exact(JSON.parse(bytes), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === actionHash && claim.requestHash === documentRequest?.requestHash, "ListCreateDispatchClaimMismatch", "claim");
      }
      if (documentRequest?.binding.adapterBinding === native_document_library_generated_default.adapterBinding && documentRequest.binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[documentRequest.binding.toolName]) {
        const actionHash = contentHash(asJson3(fixed.receipt.action));
        const bytes = await readPrivate(join6(_this.directory, "native-dispatch-" + actionHash + ".json")).catch(function(error2) {
          if (errorCode(error2) !== "ENOENT")
            throw error2;
          throw new ProtocolError("DocumentDispatchClaimRequired", "claim");
        });
        const claim = exact(JSON.parse(bytes), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === actionHash && claim.requestHash === documentRequest.requestHash, "DocumentDispatchClaimMismatch", "claim");
      }
      requireValue(isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !fixed.receipt.outcome.scheduledSaveResponse, "UnexpectedScheduledSaveResponse", "outcome");
      requireValue(step.definition.objectKind === "Workflow" && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !fixed.receipt.outcome.workflowSaveResponse, "UnexpectedWorkflowSaveResponse", "outcome");
      requireValue(appInput?.objectKind === "ListWorkflowBundle" || !fixed.receipt.outcome.bundleResponse, "UnexpectedBundleResponse", "outcome");
      requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? "") || !fixed.receipt.outcome.formReportDraftResponse, "UnexpectedReportDraftResponse", "outcome");
      requireValue(!isNativeFormReportDraftInput(appInput) || !fixed.receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
      requireValue(step.definition.objectKind === "FormReport" || !fixed.receipt.outcome.formReportResponse, "UnexpectedReportSimulationResponse", "outcome");
      requireValue(isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !fixed.receipt.outcome.dataReportDraftResponse, "UnexpectedDataReportDraftResponse", "outcome");
      requireValue(!isNativeDataReportDraftInput(appInput) || !fixed.receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
      requireValue(step.definition.objectKind === "DataReport" || !fixed.receipt.outcome.dataReportResponse, "UnexpectedDataReportSimulationResponse", "outcome");
      requireValue(isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !fixed.receipt.outcome.dashboardSaveResponse, "UnexpectedDashboardSaveResponse", "outcome");
      requireValue(step.definition.objectKind === "Dashboard" || !fixed.receipt.outcome.dashboardResponse, "UnexpectedDashboardSimulationResponse", "outcome");
      requireValue(isAkAgentKind(step.definition.objectKind) || !fixed.receipt.outcome.akAgentResponse, "UnexpectedAkAgentSimulationResponse", "outcome");
      requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? "") || !fixed.receipt.outcome.akAgentSaveResponse, "UnexpectedAkAgentSaveResponse", "outcome");
      requireValue(isComponentPermissionInput(appInput) || !fixed.receipt.outcome.permissionResponse, "UnexpectedPermissionResponse", "outcome");
      if (isComponentPermissionInput(appInput)) {
        exact(fixed.receipt.outcome, ["result", "permissionResponse"], [], "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "PermissionDispatchClaimMismatch", "claim");
        if (current.permissionReadbackAction)
          validatePermissionReadbackAction(appInput, current.prepared.request.requestHash, current.permissionReadbackAction);
        validateComponentPermissionResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.permissionResponse, current.permissionReadbackAction ? contentHash(asJson3(current.permissionReadbackAction)) : void 0);
      } else if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? "")) {
        requireValue(!fixed.receipt.outcome.akAgentResponse && !fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedAkAgentSaveObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AkAgentSaveClaimMismatch", "claim");
        validateAkAgentSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.akAgentSaveResponse);
      } else if (isAkAgentKind(step.definition.objectKind)) {
        const kind = step.definition.objectKind;
        validateAkAgentResult(result);
        validateAkAgentSimulationResponse(result, fixed.receipt.outcome.akAgentResponse, kind);
        requireValue(!fixed.receipt.outcome.noWrite, "AkAgentSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "akagent-" + kind.toLowerCase() + "-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === kind + "Simulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AkAgentSimulationClaimMismatch", "claim");
      } else if (isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedDashboardSaveObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DashboardSaveClaimMismatch", "claim");
        validateDashboardSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dashboardSaveResponse);
      } else if (step.definition.objectKind === "Dashboard") {
        validateDashboardResult(result);
        validateDashboardSimulationResponse(result, fixed.receipt.outcome.dashboardResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "DashboardSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "dashboard-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "DashboardSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DashboardSimulationClaimMismatch", "claim");
      } else if (isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedDataReportDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DataReportDraftClaimMismatch", "claim");
        validateDataReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dataReportDraftResponse);
      } else if (step.definition.objectKind === "DataReport") {
        validateDataReportResult(result);
        validateDataReportSimulationResponse(result, fixed.receipt.outcome.dataReportResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "DataReportSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "data-report-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "DataReportSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "DataReportSimulationClaimMismatch", "claim");
      } else if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? "")) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedReportDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ReportDraftClaimMismatch", "claim");
        validateFormReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.formReportDraftResponse);
      } else if (step.definition.objectKind === "FormReport") {
        validateFormReportResult(result);
        validateFormReportSimulationResponse(result, fixed.receipt.outcome.formReportResponse);
        requireValue(!fixed.receipt.outcome.noWrite, "ReportSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "form-report-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "FormReportSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ReportSimulationClaimMismatch", "claim");
      } else if (isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedScheduledDraftObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "ScheduledDraftClaimMismatch", "claim");
        validateScheduledDraftSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.scheduledSaveResponse);
      } else if (step.definition.objectKind === "Workflow" && isNativeWorkflowExecutionInput(appInput) && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
        requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, "UnexpectedWorkflowObservation", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "WorkflowNativeClaimMismatch", "claim");
        validateWorkflowSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.workflowSaveResponse);
      } else if (step.definition.objectKind === "Workflow") {
        validateWorkflowResult(result);
        validateWorkflowSimulationObservation(result, fixed.receipt.outcome.observation);
        requireValue(!fixed.receipt.outcome.noWrite, "WorkflowSimulationNoWriteUnsupported", "outcome");
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "workflow-simulation-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "mode", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.mode === "WorkflowSimulation" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "WorkflowSimulationClaimMismatch", "claim");
      } else if (appInput?.objectKind === "ListWorkflowBundle") {
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "BundleStoreDispatchClaimMismatch", "claim");
        requireValue(!fixed.receipt.outcome.noWrite, "BundleStoreNoWriteUnsupported", "outcome");
        validateListWorkflowResult(appInput, result);
        validateListWorkflowSaveResponse(appInput, result, fixed.receipt.outcome.bundleResponse);
      } else if (appInput?.objectKind === "AppRoot" || appInput?.objectKind === "AppResource") {
        const claim = exact(JSON.parse(await readPrivate(join6(_this.directory, "native-dispatch-" + contentHash(asJson3(fixed.receipt.action)) + ".json"))), ["formatVersion", "actionHash", "requestHash"], [], "claim");
        requireValue(claim.formatVersion === "1.0" && claim.actionHash === contentHash(asJson3(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, "AppDispatchClaimMismatch", "claim");
        validateAppResult(appInput, current.prepared.request.requestHash, result);
      } else {
        const ids = step.definition.objectKind === "Fields" && current.prepared?.request?.candidate.input.objectKind === "Fields" ? current.prepared.request.candidate.input.definition.Upserts.map(function(f) {
          return f.FieldID;
        }) : [step.definition.target.objectId];
        if ((/* @__PURE__ */ new Set([native_form_generated_default.adapterBinding, native_notification_generated_default.adapterBinding, native_public_form_generated_default.adapterBinding, native_document_library_generated_default.adapterBinding])).has(current.prepared?.binding.adapterBinding ?? "")) {
          requireValue(!result.receipt || result.receipt.kind === "McpList", "ReceiptKindMismatch", "receipt");
          requireValue(result.status !== "Succeeded" || result.actualStatus === 0 && result.receipt?.kind === "McpList" && same26(result.receipt.ObjectIds, ids), "ReceiptTargetMismatch", "receipt");
        }
        for (const observed of [...result.partialReceipts, ...result.receipt ? [result.receipt] : []]) {
          if (observed.kind === "HostObject")
            requireValue(observed.ListId === step.definition.target.listId && observed.ObjectId === step.definition.target.objectId, "ReceiptTargetMismatch", "receipt");
          if (observed.kind === "McpList") {
            const kind = ["DocumentLibrary", "BasicList", "FormDisplay"].includes(step.definition.objectKind) ? "List" : step.definition.objectKind;
            requireValue(observed.ListId === step.definition.target.listId && observed.Kind === kind && (step.definition.objectKind === "Fields" ? result.status === "Unknown" ? observed.ObjectIds.every(function(id2) {
              return ids.includes(id2);
            }) : same26(observed.ObjectIds, ids) : observed.ObjectIds.includes(step.definition.target.objectId)), "ReceiptTargetMismatch", "receipt");
          }
          if (step.definition.objectKind === "View")
            requireValue(["HostObject", "HostDefinition", "McpList", "McpBoolean", "HostAcknowledged"].includes(observed.kind), "ReceiptKindMismatch", "receipt");
        }
      }
      _this.checkPrepared(run, step, current.prepared);
      for (const snapshot of current.prepared.snapshots)
        await _this.restore(snapshot);
      const receiptHash = contentHash(asJson3(fixed.receipt));
      if (current.fileReceipts?.some(function(r) {
        return r.receiptHash === receiptHash;
      }))
        return { run: loaded, duplicate: true };
      requireValue(run.revision === revision2, "RevisionConflict", "revision");
      requireValue(current.state === "Submitting" || current.state === "WaitingManual" && !current.pausedBy, "ReceiptConflict", "receipt");
      if (listWriteReadback)
        requireValue((!run.cancelled || fixed.receipt.outcome.listFieldsReadback) && current.state === "WaitingManual" && current.result?.status === "Unknown" && current.result.partialReceipts.length === 0, "ListCreateReadbackUnavailable", step.definition.stepKey);
      const outcome = structuredClone(fixed.receipt.outcome);
      for (const prior of current.result?.partialReceipts ?? [])
        if (!outcome.result.partialReceipts.some(function(r) {
          return same26(r, prior);
        }))
          outcome.result.partialReceipts.push(prior);
      if (outcome.noWrite)
        validateNoWrite(outcome.noWrite, current, outcome.result);
      _this.outcome(run, step, outcome, true);
      if (run.cancelled && fixed.receipt.outcome.listFieldsReadback)
        _this.cancel(run);
      if ((businessReceipt(outcome.result) || outcome.noWrite?.source === "VerifiedReadback") && !run.cancelled)
        for (const dependent of run.steps) {
          const paused = currentAttempt(dependent);
          if (_this.dependencyPaused(paused, step.definition.stepKey)) {
            paused.state = paused.prepared ? "Prepared" : "Pending";
            paused.evidenceLevel = "None";
            delete paused.pausedBy;
            delete paused.uncertainty;
          }
        }
      (current.fileReceipts ??= []).push({ receiptHash, outcome: fixed.receipt.outcome });
      _this.log({
        level: "INFO",
        event: "stage.finished",
        component: "Store",
        context: _this.context(run, step),
        phase: "receipt",
        status: result.status,
        ...result.serverRequestId ? { serverRequestId: result.serverRequestId } : {}
      });
      return { run: await _this.save(run, revision2), duplicate: false };
    });
  }
  /** Host callback receives the exact frozen local artifact. It is not encoded transport authority. */
  handoff(identity2, revision2, stepKey, attempt, adapter, signal) {
    return this.dispatch(identity2, revision2, stepKey, attempt, adapter, false, signal);
  }
  async dispatch(identity2, revision2, stepKey, attempt, adapter, requiresRequest, signal) {
    var _this = this;
    const fixed = structuredClone({ identity: identity2, binding: adapter.binding, connection: adapter.connection }), call = adapter.dispatch.bind(adapter);
    return this.locked(async function() {
      const run = await _this.edit(fixed.identity, revision2), step = _this.step(run, stepKey, attempt), current = currentAttempt(step);
      requireValue(step.definition.objectKind !== "FormReport", "FormReportIdentityReceiptUnconfirmed", "transport");
      requireValue(!isAkAgentKind(step.definition.objectKind), "AkAgentIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "Dashboard", "DashboardIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "DataReport", "DataReportIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "ComponentPermissions", "PermissionDispatchClaimRequired", "transport");
      requireValue(step.definition.objectKind !== "Workflow", "WorkflowIdentityReceiptUnconfirmed", "transport");
      requireValue(step.definition.objectKind !== "ListWorkflowBundle", "BundleStoreNativeClaimRequired", "transport");
      await _this.submissionPreflight(run, step, fixed.binding, fixed.connection, requiresRequest);
      const onAbort = function() {
        _this.cancelledRuns.add(run.identity.runId);
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      try {
        if (signal?.aborted) {
          _this.cancel(run);
          return _this.save(run, revision2);
        }
        await _this.restorePrepared(run, step);
        if (signal?.aborted) {
          _this.cancel(run);
          return _this.save(run, revision2);
        }
        _this.move(step, "Submitting");
        const submitting = await _this.save(run, revision2);
        const mutable = structuredClone(submitting), submittedStep = _this.step(mutable, stepKey, attempt);
        if (signal?.aborted) {
          _this.outcome(mutable, submittedStep, {
            result: validateResult({ status: "Cancelled", partialReceipts: [] }),
            noWrite: { source: "LocalPreDispatch", operationId: current.operationId, code: "CancelledBeforeDispatch" }
          });
          _this.cancel(mutable);
          return _this.save(mutable, submitting.revision);
        }
        const observation = new ExecutionObservation(), finish3 = observation.stage("handoff", "host-reported");
        _this.log({ level: "INFO", event: "stage.started", component: "Store", context: _this.context(mutable, submittedStep), phase: "handoff" });
        let outcome;
        let returned;
        try {
          const value = await call(deepFreeze(structuredClone(current.prepared)), current.operationId, signal);
          returned = value;
          exact(value, ["result"], ["noWrite"], "outcome");
          validateResult(value.result);
          if (value.noWrite) {
            requireValue(value.noWrite.source === "Adapter", "InvalidNoWriteEvidence", "noWrite.source");
            validateNoWrite(value.noWrite, current, value.result);
          }
          outcome = structuredClone(value);
        } catch {
          const unknown2 = structuredClone(interruptedSubmission(signal?.aborted ? "User" : "Transport", signal?.aborted ? "CancelledInFlight" : "MissingOrInvalidReceipt"));
          const result = returned?.result;
          for (const receipt of [...Array.isArray(result?.partialReceipts) ? result.partialReceipts : [], ...result?.receipt ? [result.receipt] : []]) {
            try {
              validateReceipt(receipt);
              unknown2.partialReceipts.push(structuredClone(receipt));
            } catch {
            }
          }
          if (typeof result?.actualStatus === "string" || typeof result?.actualStatus === "number" && Number.isSafeInteger(result.actualStatus))
            unknown2.actualStatus = result.actualStatus;
          outcome = { result: validateResult(unknown2) };
        }
        _this.outcome(mutable, submittedStep, outcome);
        if (signal?.aborted)
          _this.cancel(mutable);
        finish3(outcome.result.status);
        const statistics = observation.summary(outcome.result.status);
        _this.log({
          level: "INFO",
          event: "stage.finished",
          component: "Store",
          context: _this.context(mutable, submittedStep),
          phase: "handoff",
          status: outcome.result.status,
          durationMs: statistics.durationMs,
          ...outcome.result.serverRequestId ? { serverRequestId: outcome.result.serverRequestId } : {}
        });
        _this.log({ level: "INFO", event: "run.statistics", component: "Store", context: _this.context(mutable, submittedStep), ...statistics });
        const saved = await _this.save(mutable, submitting.revision);
        if (signal?.aborted && !saved.cancelled) {
          const cancelled = structuredClone(saved);
          _this.cancel(cancelled);
          return _this.save(cancelled, saved.revision);
        }
        return saved;
      } finally {
        signal?.removeEventListener("abort", onAbort);
      }
    });
  }
  submit(identity2, revision2, stepKey, attempt, adapter, signal) {
    const binding = structuredClone(adapter.binding), connection3 = structuredClone(adapter.connection), submit2 = adapter.submit.bind(adapter);
    return this.dispatch(identity2, revision2, stepKey, attempt, { binding, connection: connection3, async dispatch(prepared2, _operationId, signal2) {
      return { result: await submit2(prepared2.request, signal2) };
    } }, true, signal);
  }
};
export { errorCode, privateDirectory, atomicReplace, viewRawFilterOutputPath, viewCreateMetadataHash, ViewCreatePreparer, captureNativeDateContext, ViewPreparer, restoreViewNativeDateContext, viewRawFilterBaselinePath, LocalStepStore, LocalWriter, readPrivate, document_library_create_generated_default, DOCUMENT_CREATE_CONFIRMATION_HASH, validateDocumentCreateSubmission, readDefinitionChecks, completeNewFormRequiredFlags, createPrivateFile, planDefinitionEvidence, plannedDefinition, validateNativeFilterFormulas, checkPlannedUpdate, managedUpdateInputs, managedUpdate, isDashboardFieldPath, canonicalLocalPath, createRuntimeLogger };
