import "./main-part9.js";
import { deepFreeze, requireValue, normalizedScopes, scopeAllows, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, validateScheduledWorkflowResources, validateScheduledWorkflowConstructionResources, isNativeHost, matchesMcpEndpoint, ProtocolError, assertJson, prepareScheduledWorkflow, prepareScheduledWorkflowUpdate, exact, sha256, object, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateScheduledWorkflowDraftResources, LIST_WORKFLOW_RESOURCE_PATHS, requireFixedResources, prepareListWorkflowBundle, prepareListWorkflowBundleUpdate, rebuildListWorkflowBundleCreate, registeredTool, isFieldWriteAcknowledgement, text, prepareCompletePublicForm, preparePublicForm, prepareCompletePublicFormUpdate, requirePublicFormTitlesWithoutReadback, int64, candidate, prepareBasicList, dataListLookupSourceIssue, collectFieldLookupBindings, allocateStandardListDefaultFormControls, NativeJsonElement, nativeJsonNodeDeepEquals, NativeServicePortalDefinitionValidator, NativeServicePortalResourceConstants, canonicalJson, product, verifyPortalBasicPatch, preparePortalSettings, APP_SCHEMA_PATHS, prepareAppCreate, prepareAppSettings, prepareAppResources, PORTAL_SETTINGS_RESOURCE_PATHS, assertResourceReleaseIdentity, topologicalOrder, validateAppWorkspace, validateAppIdentity } from "./main-part0.js";
import { native_scheduled_workflow_generated_default, openCurrentResourceAuthority, captureCatalogLock, validateScheduledCreateReads, prepareNativeScheduledRename, scheduledNativeContractHash, prepareNativeScheduledCreate, prepareNativeScheduledCarrierRename, prepareScheduledDraftEdit, scheduledConstructionFactsHash, native_basic_list_generated_default, basic_list_execution_generated_default } from "./main-part3.js";
import { checkConnection, same26, checkIdentity, currentAttempt, requireListTarget, asJson3, native_public_form_generated_default, fixRequest, connectionOf, interruptedSubmission, parseEnvelope, basicListCreateReadbackCalls, basicListCreateReadbackResult, LIST_FIELDS_ABSENT, listFieldsReadbackCalls, listDefaultStep, listDefaultReadbackCalls, listDefaultReadbackResult, checkDefinition, targetKey, confirmedSubmission } from "./main-part6.js";
import { captureAppPluginPublication, native_bundle_generated_default, bindListWorkflowTriggerFields, prepareNativeListWorkflowCreate, projectNativeListWorkflowBaseline, prepareNativeListWorkflowTitleUpdate, listWorkflowNativeFactsHash, validateListWorkflowCreateReads, restoreResourceSnapshot, currentCliResourceCatalog, isAtomicNativeConnection, currentCliResourceSnapshot, validateAppAppearanceGuidSource } from "./main-part4.js";
import { contentHash, resourceDigest, decodeNumericReceipt, validateReceipt, validateResult, nativeComponentPermissionTools, componentPermissionToolHash, COMPONENT_PERMISSION_BINDING, validateNativeComponentPermissionTools, prepareNativeComponentPermissions, componentPermissionExecutionArguments, isComponentPermissionInput, componentPermissionResponse, componentPermissionReadbackCall, compareNativeComponentPermissionReadback } from "./main-part2.js";
import { parseMcpBody, decodePublicForm, decodeUatMetadataReadV2, encodePublicForm, validateFormWire, encodeBasicList, isMcpPermissionDenied, native_app_generated_default, encodeApp, encodeAppResources } from "./main-part1.js";
import { privateDirectory, LocalWriter, readPrivate, errorCode, atomicReplace, LocalStepStore } from "./main-part7.js";
import { requireListOperation, NativeFieldsAdapter, formValidationFields, basicListPlanHash, checkListFieldDesign, checkListFieldResources, planStandardListDefaults, listOperationMismatches, ListCoordinator, listCurrentResources, STANDARD_LIST_DEFAULT_VIEW_URL, resolveStandardListDefaultFields, NativeViewAdapter, buildStandardListDefaultViewColumns, verifyStandardListDefaultsReadback } from "./main-part8.js";
import { completeFormResources, NativeFormAdapter } from "./main-part9.js";


// dist/runtime/native-scheduled-workflow.js
import { performance as performance8 } from "node:perf_hooks";
import { randomUUID as randomUUID8 } from "node:crypto";
deepFreeze(native_scheduled_workflow_generated_default);
function checkedScopes(allowedScopes, requirements2, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes), "ScheduledAllowedScopesRequired", "allowedScopes");
  requireValue(allowedScopes.every(function(scope2) {
    return typeof scope2 === "string";
  }), "ScheduledAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const [path] of requirements2)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
function scheduledWorkflowScopes(scopes, signal) {
  return checkedScopes(scopes, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, signal);
}
function scheduledWorkflowConstructionScopes(scopes, signal) {
  return checkedScopes(scopes, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, signal);
}
var validateFixedScheduledResources = validateScheduledWorkflowResources;
async function fixedResources(resourceCatalog, allowedScopes, requirements2, signal) {
  const scopes = checkedScopes(allowedScopes, requirements2, signal), authority = await openCurrentResourceAuthority(resourceCatalog, signal);
  const result = [];
  const paths = new Map(requirements2);
  for (const { path } of authority.manifest.files)
    if (/^schemas\/workflow\/node\/[^/]+\/schema\.json$/.test(path))
      paths.set(path, "Schema");
    else if (path.startsWith("schemas/control/") && path.endsWith(".json") && scopeAllows(path, scopes))
      paths.set(path, "Schema");
  for (const [path, kind] of paths) {
    const { relativePath, content, contentHash: contentHash2, kind: actualKind } = await authority.read(path, scopes, signal);
    requireValue(actualKind === kind, "ScheduledResourceMetadataMismatch", path);
    result.push({ relativePath, content, contentHash: contentHash2, kind });
  }
  return deepFreeze(result);
}
async function scheduledWorkflowResources(catalog, scopes, signal) {
  const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, signal);
  validateFixedScheduledResources(resources);
  return resources;
}
async function scheduledWorkflowConstructionResources(catalog, scopes, signal) {
  const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, signal);
  validateScheduledWorkflowConstructionResources(resources);
  return resources;
}
var NativeScheduledWorkflowAdapter = class {
  logger;
  connection;
  publication;
  constructor(connection3, logger, pluginRelease) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "ScheduledAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    if (pluginRelease) {
      const publication2 = captureAppPluginPublication(pluginRelease);
      requireValue(publication2.environment === connection3.environment && publication2.host === connection3.host && publication2.endpoint === connection3.endpoint, "ScheduledPublicationMismatch", "connection/publication");
      this.publication = publication2;
    }
    Object.freeze(this);
  }
  capabilities() {
    return deepFreeze({
      object: "workflow.scheduled",
      workflowType: 3,
      offlineCreate: true,
      offlineRenameUpdate: true,
      settingsCodec: true,
      nativeCarrierRenameCodec: true,
      nativeCreateCodec: false,
      productDefinitionCodec: true,
      nativeRootMapping: "Unconfirmed",
      constructionSnapshots: true,
      preparationSnapshots: true,
      restoreOriginalRelease: true,
      nativeSubmit: false,
      nativeBaselineRead: false,
      formalIdentityConfirmed: false,
      publicationContract: true,
      publication: false,
      enablement: false,
      runtimeProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_scheduled_workflow_generated_default.saveSemantics
    });
  }
  async observe(operation4, work) {
    const started = performance8.now(), requestId = randomUUID8(), context2 = { requestId, traceId: requestId, objectKind: "ScheduledWorkflow", operation: operation4 };
    this.logger?.log({ level: "INFO", event: "stage.started", component: "HostMcpAdapter", phase: "prepare", context: context2 });
    try {
      const result = await work();
      this.logger?.log({
        level: "INFO",
        event: "stage.finished",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        status: "OfflineCandidate",
        durationMs: performance8.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 },
        details: { automaticReadback: false, automaticReplay: false }
      });
      return result;
    } catch (error2) {
      this.logger?.log({
        level: "ERROR",
        event: "runtime.error",
        component: "HostMcpAdapter",
        phase: "prepare",
        context: context2,
        durationMs: performance8.now() - started,
        counters: { mcpCalls: 0, modelCalls: 0 },
        errorCode: error2 instanceof ProtocolError ? error2.code : "ScheduledPreparationFailed"
      });
      throw error2;
    }
  }
  async prepareCreate(resourceCatalog, reads, input2, allowedScopes, signal) {
    return (await this.prepareCreateSnapshot(resourceCatalog, reads, input2, allowedScopes, signal)).candidate;
  }
  async prepareCreateSnapshot(resourceCatalog, reads, input2, allowedScopes, signal) {
    var _this = this;
    const scopes = scheduledWorkflowScopes(allowedScopes, signal);
    assertJson(input2);
    assertJson(reads);
    const fixed = deepFreeze(structuredClone(input2)), fixedReads = deepFreeze(structuredClone(reads));
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    return this.observe("Create", async function() {
      validateScheduledCreateReads(fixedReads, fixed.target, fixed.name);
      const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareScheduledWorkflow({ ...fixed, resources });
      binding.check();
      signal?.throwIfAborted();
      return _this.snapshot(candidate3, binding.release);
    });
  }
  async prepareOfflineUpdate(resourceCatalog, target2, baseline, allowedScopes, signal) {
    return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, target2, baseline, allowedScopes, signal)).candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, target2, baseline, allowedScopes, signal) {
    var _this = this;
    const scopes = scheduledWorkflowScopes(allowedScopes, signal);
    assertJson(target2);
    assertJson(baseline);
    const fixed = deepFreeze(structuredClone({ target: target2, baseline }));
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    return this.observe("Update", async function() {
      const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal);
      const candidate3 = prepareScheduledWorkflowUpdate(fixed.target, fixed.baseline, { resources });
      binding.check();
      signal?.throwIfAborted();
      return _this.snapshot(candidate3, binding.release);
    });
  }
  snapshot(candidate3, release) {
    const material2 = { kind: "ScheduledWorkflowPreparationSnapshot", formatVersion: "1.0", connection: this.connection, release, candidate: candidate3 };
    return deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
  }
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = scheduledWorkflowScopes(allowedScopes, signal);
    assertJson(snapshot);
    const fixed = deepFreeze(structuredClone(snapshot));
    exact(fixed, ["kind", "formatVersion", "connection", "release", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    requireValue(fixed.kind === "ScheduledWorkflowPreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, resourceCatalog.lock) && sha256(snapshotHash) === contentHash(material2), "ScheduledSnapshotMismatch", "snapshot");
    this.validateCandidate(fixed.candidate);
    requireValue(same26(fixed.candidate.resources, await scheduledWorkflowResources(resourceCatalog, scopes, signal)), "ScheduledSnapshotMismatch", "resources");
    signal?.throwIfAborted();
    return fixed;
  }
  async prepareNativeRenameContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = scheduledWorkflowScopes(allowedScopes, signal);
    assertJson(input2);
    const fixed = deepFreeze(structuredClone(input2));
    exact(fixed, ["target", "baseline", "name"], [], "input");
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    requireValue(this.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    const resources = await scheduledWorkflowResources(resourceCatalog, scopes, signal), source3 = { ...fixed, resources };
    const candidate3 = prepareNativeScheduledRename(fixed.baseline, fixed.name, fixed.target, this.publication, resources, signal);
    const material2 = {
      kind: "ScheduledWorkflowNativePreparationContext",
      formatVersion: "1.0",
      connection: this.connection,
      publication: this.publication,
      release: binding.release,
      contractHash: scheduledNativeContractHash,
      source: source3,
      candidate: candidate3
    };
    binding.check();
    signal?.throwIfAborted();
    return deepFreeze({ ...material2, contextHash: contentHash(material2) });
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = scheduledWorkflowScopes(allowedScopes, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "connection", "publication", "release", "contractHash", "source", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(this.publication && fixed.kind === "ScheduledWorkflowNativePreparationContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.publication, this.publication) && same26(fixed.release, resourceCatalog.lock) && fixed.contractHash === scheduledNativeContractHash && sha256(contextHash) === contentHash(material2), "ScheduledNativeContextMismatch", "context");
    exact(fixed.source, ["target", "baseline", "name", "resources"], [], "source");
    validateFixedScheduledResources(fixed.source.resources);
    const candidate3 = prepareNativeScheduledRename(fixed.source.baseline, fixed.source.name, fixed.source.target, this.publication, fixed.source.resources, signal);
    requireValue(same26(candidate3, fixed.candidate), "ScheduledNativeCandidateMismatch", "candidate");
    requireValue(same26(fixed.source.resources, await scheduledWorkflowResources(resourceCatalog, scopes, signal)), "ScheduledNativeContextMismatch", "resources");
    signal?.throwIfAborted();
    return fixed;
  }
  async prepareNativeCreateContext(resourceCatalog, input2, reads, allowedScopes, signal) {
    const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
    assertJson({ input: input2, reads });
    const fixed = deepFreeze(structuredClone({ input: input2, reads }));
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    exact(fixed.input, ["input", "controls"], [], "input");
    exact(fixed.input.input, ["target", "settings"], ["nodeIds", "name", "description", "definitionJson"], "source");
    requireValue(this.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    validateScheduledCreateReads(fixed.reads, fixed.input.input.target, fixed.input.input.name);
    const resources = await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal);
    const candidate3 = prepareNativeScheduledCreate(fixed.input, this.publication, resources, signal);
    binding.check();
    return this.constructionContext({ kind: "ScheduledCreate", ...fixed, resources }, candidate3, binding.release);
  }
  async prepareNativeCarrierRenameContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
    assertJson(input2);
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(this.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    const resources = await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal);
    const candidate3 = prepareNativeScheduledCarrierRename(fixed, this.publication, resources, signal);
    binding.check();
    return this.constructionContext({ kind: "ScheduledCarrierRename", input: fixed, resources }, candidate3, binding.release);
  }
  async prepareDraftDefinitionEdit(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
    assertJson(input2);
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(this.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    const binding = captureCatalogLock(resourceCatalog, "ScheduledReleaseNotFixed", signal);
    const resources = await scheduledWorkflowDraftResources(resourceCatalog, scopes, signal);
    const candidate3 = prepareScheduledDraftEdit(fixed, this.publication, resources, signal);
    binding.check();
    return deepFreeze({ ...candidate3, resourceRelease: binding.release });
  }
  constructionContext(source3, candidate3, release) {
    requireValue(this.publication, "ScheduledPublicationRequired", "verifiedPluginRelease");
    const material2 = {
      kind: "ScheduledWorkflowConstructionContext",
      formatVersion: "1.0",
      connection: this.connection,
      publication: this.publication,
      release,
      contractHash: scheduledConstructionFactsHash,
      source: source3,
      candidate: candidate3
    };
    return deepFreeze({ ...material2, contextHash: contentHash(material2) });
  }
  async restoreConstructionContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = scheduledWorkflowConstructionScopes(allowedScopes, signal);
    assertJson(context2);
    const fixed = deepFreeze(structuredClone(context2));
    exact(fixed, ["kind", "formatVersion", "connection", "publication", "release", "contractHash", "source", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(this.publication && fixed.kind === "ScheduledWorkflowConstructionContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.publication, this.publication) && same26(fixed.release, resourceCatalog.lock) && fixed.contractHash === scheduledConstructionFactsHash && sha256(contextHash) === contentHash(material2), "ScheduledNativeContextMismatch", "context");
    object(fixed.source, "source");
    const created = fixed.source.kind === "ScheduledCreate";
    exact(fixed.source, ["kind", "input", "resources", ...created ? ["reads"] : []], [], "source");
    requireValue(created || fixed.source.kind === "ScheduledCarrierRename", "ScheduledPreparationMismatch", "kind");
    if (fixed.source.kind === "ScheduledCreate")
      validateScheduledCreateReads(fixed.source.reads, fixed.source.input.input.target, fixed.source.input.input.name);
    const candidate3 = fixed.source.kind === "ScheduledCreate" ? prepareNativeScheduledCreate(fixed.source.input, this.publication, fixed.source.resources, signal) : prepareNativeScheduledCarrierRename(fixed.source.input, this.publication, fixed.source.resources, signal);
    requireValue(same26(candidate3, fixed.candidate), "ScheduledNativeCandidateMismatch", "candidate");
    requireValue(same26(fixed.source.resources, await scheduledWorkflowConstructionResources(resourceCatalog, scopes, signal)), "ScheduledNativeContextMismatch", "resources");
    signal?.throwIfAborted();
    return fixed;
  }
  /** Restart/review validation. No unchanged candidate is automatically revalidated by an execution loop. */
  validateCandidate(prepared2) {
    assertJson(prepared2);
    exact(prepared2, ["kind", "operation", "target", "definition", "resources", "diff"], ["baseline", "createInput"], "prepared");
    requireValue(prepared2.kind === "ScheduledWorkflowCandidate" && ["Create", "Update"].includes(prepared2.operation) && (prepared2.operation === "Create" ? prepared2.baseline === void 0 : prepared2.baseline !== void 0), "ScheduledCandidateInvalid", "prepared");
    validateFixedScheduledResources(prepared2.resources);
    const created = prepared2.definition;
    object(created, "definition");
    if (prepared2.operation === "Create") {
      const body = object(created.definitionJson, "definitionJson");
      requireValue(Array.isArray(body.childshapes), "ScheduledCandidateInvalid", "childshapes");
      for (const node of body.childshapes)
        object(node, "node");
    }
    const expected = prepared2.operation === "Create" ? prepareScheduledWorkflow({ ...prepared2.createInput ?? {
      target: prepared2.target,
      settings: created.Settings,
      nodeIds: created.definitionJson.childshapes.map(function(n) {
        return n.id;
      })
    }, resources: prepared2.resources }) : prepareScheduledWorkflowUpdate(prepared2.target, prepared2.baseline, prepared2);
    requireValue(same26(prepared2, expected), "ScheduledCandidateDiffMismatch", "prepared");
  }
  /** Fail before exposing a transport action. No second executor, fabricated Run or edit to an old Run. */
  submitHandoff() {
    requireValue(false, "ScheduledSaveContractUnconfirmed", "Type3Draft/compressedMapping/formalIdentityReceipt");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "ScheduledNativeBaselineUnconfirmed", "formalCreateIdentity/completeDefinition");
  }
  enableHandoff() {
    requireValue(false, "ScheduledEnablementUnconfirmed", "businessAuthorization/confirmedIdentity/publication/scheduleEnablementContract");
  }
};
async function scheduledWorkflowDraftResources(catalog, scopes, signal) {
  const resources = await fixedResources(catalog, scopes, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, signal);
  validateScheduledWorkflowDraftResources(resources);
  return resources;
}

// dist/runtime/native-workflow-bundle.js
import { performance as performance9 } from "node:perf_hooks";
deepFreeze(native_bundle_generated_default);
function permittedScopes2(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes), "BundleAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const path of LIST_WORKFLOW_RESOURCE_PATHS)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
var requirements = LIST_WORKFLOW_RESOURCE_PATHS.map(function(path) {
  return [path, path.startsWith("schemas/") ? "Schema" : "Sample"];
});
function validateResources(resources) {
  requireFixedResources(resources, requirements);
}
async function listWorkflowBundleResources(resourceCatalog, allowedScopes, signal) {
  return (await readBundleResources(resourceCatalog, allowedScopes, signal)).resources;
}
async function readBundleResources(resourceCatalog, allowedScopes, signal) {
  const scopes = permittedScopes2(allowedScopes, signal), authority = await openCurrentResourceAuthority(resourceCatalog, signal);
  const result = [];
  const normalized = normalizedScopes(scopes);
  const schemas = authority.manifest.files.map(function(file) {
    return file.path;
  }).filter(function(path) {
    return (path === "schemas/workflow/form/schema.json" || path.startsWith("schemas/control/") && path.endsWith(".json")) && scopeAllows(path, normalized) || /^schemas\/workflow\/node\/[^/]+\/schema\.json$/.test(path);
  });
  for (const path of /* @__PURE__ */ new Set([...LIST_WORKFLOW_RESOURCE_PATHS, ...schemas])) {
    const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, scopes, signal);
    result.push({ relativePath, content, contentHash: contentHash2, kind });
  }
  validateResources(result);
  signal?.throwIfAborted();
  return deepFreeze({ release: authority.release, resources: result });
}
var NativeWorkflowBundleAdapter = class {
  logger;
  connection;
  publication;
  constructor(connection3, logger, pluginRelease) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "BundleAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    if (pluginRelease?.appEnvironment) {
      this.publication = captureAppPluginPublication(pluginRelease);
      requireValue(this.publication.environment === connection3.environment && this.publication.endpoint === connection3.endpoint && this.publication.host === connection3.host, "BundlePublicationMismatch", "publication/connection");
    }
    Object.defineProperty(this, "connection", { writable: false, configurable: false });
    Object.defineProperty(this, "publication", { value: this.publication, enumerable: true, writable: false, configurable: false });
  }
  capabilities() {
    return deepFreeze({
      object: "list.workflow-bundle",
      workflowType: 1,
      offlinePrepare: true,
      offlineTriggerTitleUpdate: true,
      nativeCarrierValidation: true,
      nativeSubmit: false,
      independentTriggerSubmit: false,
      nativeBaselineRead: false,
      atomicSaveContract: true,
      completeTriggerReplacement: true,
      publication: false,
      runtimeProven: false,
      automaticReadback: false,
      automaticReplay: false,
      saveSemantics: native_bundle_generated_default.saveSemantics,
      nativeCodec: "FiniteType1SaveOnly",
      nativePreparation: this.publication !== void 0,
      nativeBlockers: ["OriginalBundleSaveUnknown", "BundleIdentityReceiptUnconfirmed", "BundleStoreDispatchNotImplemented", "NativeIndependentUpdateUnproven"]
    });
  }
  requirePublication() {
    requireValue(this.publication, "BundlePublicationRequired", "verifiedPluginRelease/appEnvironment");
    return this.publication;
  }
  async prepareNativeCreateContext(resourceCatalog, reads, input2, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), publication2 = this.requirePublication();
    exact(input2, ["workflow", "nativeInput"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const workflow = bindListWorkflowTriggerFields(fixed.workflow, fixed.nativeInput.hostReads, publication2);
    const snapshot = await this.prepareCreateSnapshot(resourceCatalog, reads, workflow, scopes, signal);
    const candidate3 = prepareNativeListWorkflowCreate(snapshot.candidate, fixed.nativeInput, publication2, signal);
    signal?.throwIfAborted();
    return this.nativeContext({ operation: "Create", snapshot, nativeInput: fixed.nativeInput }, candidate3);
  }
  async prepareNativeTitleUpdateContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), publication2 = this.requirePublication();
    exact(input2, ["target", "fields", "baseline", "hostReads", "triggerId", "title"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const baseline = projectNativeListWorkflowBaseline(fixed.baseline, fixed.target, fixed.fields, fixed.hostReads, publication2);
    const snapshot = await this.prepareOfflineUpdateSnapshot(resourceCatalog, { target: fixed.target, fields: fixed.fields, baseline, triggerId: fixed.triggerId, title: fixed.title }, scopes, signal);
    const nativeInput = { baseline: fixed.baseline, hostReads: fixed.hostReads };
    const candidate3 = prepareNativeListWorkflowTitleUpdate(snapshot.candidate, nativeInput, publication2, signal);
    signal?.throwIfAborted();
    return this.nativeContext({ operation: "TriggerTitleUpdate", snapshot, nativeInput }, candidate3);
  }
  nativeContext(source3, candidate3) {
    const material2 = {
      kind: "ListWorkflowNativePreparationContext",
      formatVersion: "1.0",
      connection: this.connection,
      publication: this.requirePublication(),
      factsHash: listWorkflowNativeFactsHash,
      source: source3,
      candidate: candidate3
    };
    return deepFreeze(structuredClone({ ...material2, contextHash: contentHash(material2) }));
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), publication2 = this.requirePublication(), fixed = deepFreeze(structuredClone(context2));
    assertJson(fixed);
    exact(fixed, ["kind", "formatVersion", "connection", "publication", "factsHash", "source", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "ListWorkflowNativePreparationContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.publication, publication2) && fixed.factsHash === listWorkflowNativeFactsHash && sha256(contextHash) === contentHash(material2), "BundleNativeContextMismatch", "context");
    const source3 = fixed.source;
    exact(source3, ["operation", "snapshot", "nativeInput"], [], "source");
    requireValue(source3.operation === "Create" || source3.operation === "TriggerTitleUpdate", "BundleNativeContextMismatch", "source.operation");
    requireValue(source3.snapshot.candidate.operation === (source3.operation === "Create" ? "Create" : "Update"), "BundleNativeContextMismatch", "snapshot.operation");
    await this.restorePreparation(resourceCatalog, source3.snapshot, scopes, signal);
    const candidate3 = source3.operation === "Create" ? prepareNativeListWorkflowCreate(source3.snapshot.candidate, source3.nativeInput, publication2, signal) : prepareNativeListWorkflowTitleUpdate(source3.snapshot.candidate, source3.nativeInput, publication2, signal);
    requireValue(same26(candidate3, fixed.candidate), "BundleNativeCandidateMismatch", "candidate");
    signal?.throwIfAborted();
    return fixed;
  }
  async prepareCreate(resourceCatalog, reads, input2, allowedScopes, signal) {
    return (await this.prepareCreateSnapshot(resourceCatalog, reads, input2, allowedScopes, signal)).candidate;
  }
  async prepareCreateSnapshot(resourceCatalog, reads, input2, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), preparation = deepFreeze(structuredClone({ operation: "Create", input: input2, reads }));
    validateListWorkflowCreateReads(preparation.reads, preparation.input);
    const started = performance9.now();
    this.logger?.log({
      level: "INFO",
      event: "stage.started",
      component: "HostMcpAdapter",
      phase: "prepare",
      details: { fieldCount: preparation.input.fields.length, triggerCount: preparation.input.triggers.length }
    });
    const { resources, release } = await readBundleResources(resourceCatalog, scopes, signal);
    const candidate3 = prepareListWorkflowBundle({ ...preparation.input, resources });
    signal?.throwIfAborted();
    this.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "HostMcpAdapter",
      phase: "prepare",
      status: "OfflineCandidate",
      durationMs: performance9.now() - started,
      details: { fieldCount: candidate3.fields.length, triggerCount: candidate3.definition.Triggers.length, automaticReadback: false, automaticReplay: false }
    });
    return this.snapshot(candidate3, preparation, release);
  }
  async prepareOfflineUpdate(resourceCatalog, input2, allowedScopes, signal) {
    return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal)).candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), preparation = deepFreeze(structuredClone({ operation: "Update", input: input2 }));
    exact(preparation.input, ["target", "baseline", "fields", "triggerId", "title"], [], "input");
    const { resources, release } = await readBundleResources(resourceCatalog, scopes, signal), fixed = preparation.input;
    const candidate3 = prepareListWorkflowBundleUpdate(fixed.target, fixed.baseline, fixed.fields, resources, fixed.triggerId, fixed.title);
    signal?.throwIfAborted();
    return this.snapshot(candidate3, preparation, release);
  }
  snapshot(candidate3, preparation, release) {
    const material2 = {
      kind: "WorkflowBundlePreparationSnapshot",
      formatVersion: "1.0",
      connection: this.connection,
      release,
      preparation,
      candidate: candidate3
    };
    return deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
  }
  /** Explicit review validates the original release and captured intent; it never reads a native baseline. */
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = permittedScopes2(allowedScopes, signal), fixed = deepFreeze(structuredClone(snapshot));
    assertJson(fixed);
    exact(fixed, ["kind", "formatVersion", "connection", "release", "preparation", "candidate", "snapshotHash"], [], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    requireValue(fixed.kind === "WorkflowBundlePreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && sha256(snapshotHash) === contentHash(material2), "BundleSnapshotMismatch", "snapshot");
    const p = fixed.preparation;
    requireValue(p.operation === fixed.candidate.operation, "BundleSnapshotMismatch", "operation");
    exact(p, p.operation === "Create" ? ["operation", "input", "reads"] : ["operation", "input"], [], "preparation");
    requireValue(same26(fixed.release, resourceCatalog.lock), "BundleSnapshotMismatch", "resources/release");
    if (p.operation === "Create")
      validateListWorkflowCreateReads(p.reads, p.input);
    const current = await readBundleResources(resourceCatalog, scopes, signal);
    requireValue(same26(fixed.release, current.release) && same26(fixed.candidate.resources, current.resources), "BundleSnapshotMismatch", "resources/release");
    this.validateCandidate(fixed.candidate, scopes, signal);
    let expected;
    if (p.operation === "Create") {
      expected = prepareListWorkflowBundle({ ...p.input, resources: fixed.candidate.resources }, "restore");
    } else {
      exact(p.input, ["target", "baseline", "fields", "triggerId", "title"], [], "input");
      expected = prepareListWorkflowBundleUpdate(p.input.target, p.input.baseline, p.input.fields, fixed.candidate.resources, p.input.triggerId, p.input.title);
    }
    requireValue(same26(expected, fixed.candidate), "BundleSnapshotMismatch", "capturedIntent/candidate");
    signal?.throwIfAborted();
    return fixed;
  }
  /** A candidate is rebuilt independently; an arbitrary definition paired with its own diff is insufficient. */
  validateCandidate(prepared2, allowedScopes, signal) {
    permittedScopes2(allowedScopes, signal);
    assertJson(prepared2);
    exact(prepared2, ["kind", "operation", "target", "definition", "fields", "resources", "diff"], ["baseline", "creation"], "prepared");
    requireValue(prepared2.kind === "ListWorkflowBundleCandidate" && ["Create", "Update"].includes(prepared2.operation) && (prepared2.operation === "Create" ? prepared2.baseline === void 0 : prepared2.baseline !== void 0), "BundleCandidateInvalid", "prepared");
    validateResources(prepared2.resources);
    let expected;
    if (prepared2.operation === "Create")
      expected = rebuildListWorkflowBundleCreate(prepared2);
    else {
      requireValue(prepared2.diff.length === 1 && /^\/Triggers\/(?:0|[1-9]\d*)\/Title$/.test(prepared2.diff[0].path), "BundleUpdateOutsideScope", "diff");
      const i = Number(prepared2.diff[0].path.split("/")[2]), trigger = prepared2.baseline.Triggers[i];
      requireValue(Number.isSafeInteger(i) && trigger && typeof prepared2.diff[0].after === "string", "BundleUpdateOutsideScope", "Triggers/Title");
      expected = prepareListWorkflowBundleUpdate(prepared2.target, prepared2.baseline, prepared2.fields, prepared2.resources, trigger.ID, prepared2.diff[0].after);
    }
    requireValue(same26(prepared2, expected), "BundleCandidateDiffMismatch", "prepared");
    signal?.throwIfAborted();
  }
  submitHandoff() {
    requireValue(false, "WorkflowBundleSaveContractUnconfirmed", "OriginalBundleSaveUnknown/BundleIdentityReceipt/StoreDispatch/NativeIndependentUpdate");
  }
  triggerSubmitHandoff() {
    requireValue(false, "WorkflowTriggerEnablementUnconfirmed", "enabledTrigger/draftWorkflow");
  }
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "WorkflowBundleNativeBaselineUnconfirmed", "formalCreateIdentity/completeNativeDefinition");
  }
};

// dist/runtime/public-form-baseline-read.js
import { join as join9 } from "node:path";
import { randomUUID as randomUUID9 } from "node:crypto";
function decodePublicFormRead(response3, target2) {
  const body = object(parseMcpBody(response3), "response");
  requireValue(body.Status === 0, "PublicFormBaselineUnavailable", "Status");
  const data3 = exact(body.Data, ["PublicForm"], ["Layout", "WorkflowBundle", "Notification"], "Data");
  requireValue(["Layout", "WorkflowBundle", "Notification"].every(function(key) {
    return data3[key] === void 0 || data3[key] === null;
  }), "UnexpectedBaselineObject", "Data");
  return decodePublicForm(data3.PublicForm, target2);
}
var PublicFormBaselineReader = class {
  directory;
  identity;
  parentStore;
  writeFault;
  constructor(directory, identity2, parentStore, writeFault) {
    this.directory = directory;
    this.identity = identity2;
    this.parentStore = parentStore;
    this.writeFault = writeFault;
    checkIdentity(identity2);
  }
  async guard(create, acceptLate = false) {
    const run = await this.parentStore.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === create.stepKey;
    }), current = step && currentAttempt(step), r = current?.result;
    requireValue(same26(run.identity, this.identity) && step?.definition.objectKind === "PublicForm" && step.definition.operation === "Create" && current?.attempt === create.attempt && current.state === "Succeeded" && r?.status === "Succeeded" && r.actualStatus === 0 && r.receipt?.kind === "McpList" && r.receipt.Kind === "PublicForm" && r.receipt.ListId === create.listId && same26(r.receipt.ObjectIds, [create.publicFormId]) && current.fileAction?.actionRef === create.actionRef && current.prepared?.request?.requestHash === create.requestHash, "PublicFormNotReceiptConfirmed", "create");
    requireValue(acceptLate || !run.cancelled, "RunCancelled", "identity");
    return requireListTarget(step.definition.target);
  }
  async locked(work) {
    const root = await privateDirectory(this.directory), writer = new LocalWriter(root);
    return writer.withWriter(function() {
      return work(join9(root, "baseline-read.json"));
    });
  }
  async prepare(create, target2, source3) {
    var _this = this;
    const parentTarget = await this.guard(create);
    requireValue(same26(target2, parentTarget), "PublicFormBaselineIdentityMismatch", "target");
    requireValue(create.proof === "WriteAcknowledged" && create.listId === target2.listId && create.publicFormId === target2.objectId && target2.listType === 1, "PublicFormNotReceiptConfirmed", "create");
    await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    return this.locked(async function(path) {
      try {
        await readPrivate(path);
        requireValue(false, "BaselineReadAlreadyExists", "read");
      } catch (e) {
        if (errorCode(e) !== "ENOENT")
          throw e;
      }
      const action = {
        kind: "Read",
        stepKey: "read-t16-public-form-baseline",
        actionRef: randomUUID9(),
        identity: _this.identity,
        target: target2,
        create,
        source: source3,
        arguments: { applicationId: target2.applicationId, listId: target2.listId, kind: "PublicForm", objectId: create.publicFormId }
      };
      const state2 = { action, phase: "Prepared", dispatched: false, actionHash: contentHash(asJson3(action)) };
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return state2;
    });
  }
  validate(state2, create, target2) {
    requireValue(same26(state2.action.identity, this.identity) && same26(state2.action.create, create) && state2.action.stepKey === "read-t16-public-form-baseline" && state2.action.kind === "Read" && state2.actionHash === contentHash(asJson3(state2.action)) && state2.action.arguments.kind === "PublicForm" && state2.action.arguments.objectId === create.publicFormId && requireListTarget(state2.action.target).objectId === create.publicFormId, "PublicFormBaselineActionMismatch", "action");
    requireValue(same26(requireListTarget(state2.action.target), target2) && same26(state2.action.arguments, { applicationId: target2.applicationId, listId: target2.listId, kind: "PublicForm", objectId: target2.objectId }), "PublicFormBaselineIdentityMismatch", "target");
  }
  async dispatch(create) {
    var _this = this;
    const target2 = await this.guard(create);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      requireValue(state2.phase === "Prepared" && !state2.dispatched, "BaselineReadReplayForbidden", "phase");
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      state2.phase = "Submitting";
      state2.dispatched = true;
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return { action: state2.action, registeredToolName: registeredTool("appbuilder_list_object_get"), arguments: state2.action.arguments };
    });
  }
  async accept(create, action, response3) {
    var _this = this;
    const target2 = await this.guard(create, true);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      requireValue(same26(action, state2.action) && state2.dispatched && ["Submitting", "Unknown"].includes(state2.phase), "PublicFormBaselineActionMismatch", "action");
      try {
        state2.baseline = { ...decodePublicFormRead(response3, requireListTarget(state2.action.target)), responseHash: contentHash(asJson3(response3)) };
        state2.phase = "Succeeded";
      } catch {
        state2.phase = "Unknown";
      }
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return state2;
    });
  }
  async confirmed(create) {
    var _this = this;
    const target2 = await this.guard(create, true);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      requireValue(state2.phase === "Succeeded" && state2.dispatched && state2.baseline && same26(decodePublicForm(state2.baseline.wire, requireListTarget(state2.action.target)).definition, state2.baseline.definition), "IncompletePublicFormBaseline", "baseline");
      return { ...state2.baseline, action: state2.action, proof: "McpReadCompleteBaseline" };
    });
  }
};

// dist/runtime/native-public-form.js
var contextPath3 = "defaults/datalist/publicform/fixed-read.json";
var NativePublicFormAdapter = class _NativePublicFormAdapter {
  operation;
  logger;
  identity;
  binding;
  constructor(identity2, operation4, logger) {
    this.operation = operation4;
    this.logger = logger;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && matchesMcpEndpoint(identity2) && ["create", "update"].includes(operation4), "AdapterBindingMismatch", "identity");
    this.identity = deepFreeze(structuredClone(identity2));
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: "list.public-form",
      operation: operation4,
      toolName: "appbuilder_list_object_write",
      contractHash: sha256(native_public_form_generated_default.tools.appbuilder_list_object_write.declarationHash),
      adapterBinding: native_public_form_generated_default.adapterBinding
    });
  }
  capabilities() {
    return {
      nativeHostHandoff: true,
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      savedStatus: "ExplicitStatusOrPreserve",
      controls: ["container", "heading", "input", "input_number", "submit-button"],
      customActions: false,
      completeDefinitionInput: true,
      fullDefinitionEquivalence: false,
      publishedStateProven: false,
      recordSubmissionProven: false
    };
  }
  verifyReads(reads, target2) {
    exact(reads, ["contract", "metadata"], this.operation === "update" ? ["existing"] : [], "reads");
    requireListOperation(parseMcpBody(reads.contract), "PublicForm", this.operation === "create" ? "Create" : "Update");
    const body = object(parseMcpBody(reads.metadata), "metadata"), data3 = object(body.Data, "Data");
    requireValue(body.Status === 0 && data3.ListId === target2.listId && data3.ListSetId === target2.applicationId && data3.Type === 1 && data3.ReadOnly === false && target2.applicationId !== target2.listId && target2.listType === 1, "PublicFormOwnerMismatch", "metadata");
    const index = object(data3.ObjectIndex, "ObjectIndex");
    requireValue(Array.isArray(index.Items), "IncompleteObjectIndex", "Items");
    if (this.operation === "create")
      requireValue(!index.Items.some(function(v) {
        const n = object(v, "item");
        return n.ObjectID === target2.objectId;
      }), "DedicatedPublicFormAlreadyExists", "ObjectIndex");
    return data3;
  }
  async bindReads(store, revision2, stepKey, attempt, reads, sources) {
    asJson3({ reads, sources });
    reads = deepFreeze(structuredClone(reads));
    sources = deepFreeze(structuredClone(sources));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(step && step.definition.operation.toLowerCase() === this.operation, "UnknownStep", stepKey);
    const target2 = requireListTarget(step.definition.target);
    this.verifyReads(reads, target2);
    if (reads.existing !== void 0)
      decodePublicFormRead(reads.existing, target2);
    return store.bindPublicFormReads(this.identity, revision2, stepKey, attempt, this.binding, sources);
  }
  async fields(source3) {
    exact(source3, ["directory", "identity", "stepKey", "attempt", "references"], [], "fieldSource");
    requireValue(source3.identity.connectionIdentity === this.identity.connectionIdentity && source3.identity.endpoint === this.identity.endpoint && source3.identity.environment === this.identity.environment && Array.isArray(source3.references), "FieldSourceMismatch", "fieldSource");
    const store = await LocalStepStore.open({ directory: source3.directory }), adapter = new NativeFieldsAdapter(source3.identity), fields = [];
    for (const ref of source3.references) {
      const f = await adapter.confirmedField(store, source3.stepKey, source3.attempt, ref);
      requireValue(f.runId === source3.identity.runId && f.actionRef.length > 0 && isFieldWriteAcknowledgement(f.proof) && f.definitionProof === "HardValidatedFixedRequest" && f.isFilterMapping === "unavailable", "FieldSourceMismatch", "proof");
      fields.push(f);
    }
    return fields;
  }
  verifyFields(fields, data3, target2) {
    requireValue(Array.isArray(data3.Fields), "IncompleteFieldMetadata", "Fields");
    for (const confirmed2 of fields) {
      const field = confirmed2.field;
      requireValue(field.ListID === target2.listId, "FieldSourceMismatch", "ListID");
      const matches = data3.Fields.map(function(value) {
        return object(object(value, "field").Definition, "Definition");
      }).filter(function(value) {
        return value.FieldID === field.FieldID;
      });
      requireValue(matches.length === 1, "ConfirmedFieldMetadataMismatch", "Fields");
      for (const key of ["FieldName", "InternalName", "ListID", "Type", "FieldType", "DisplayName", "Status", "IsSystem", "IsUnique"])
        requireValue(matches[0][key] === field[key], "ConfirmedFieldMetadataMismatch", key);
      requireValue(typeof matches[0].Rules === "string" && same26(JSON.parse(matches[0].Rules), field.Rules), "ConfirmedFieldMetadataMismatch", "Rules");
    }
  }
  async context(store, revision2, stepKey, attempt, reads, sources, includeGrid = false) {
    reads = deepFreeze(structuredClone(reads));
    sources = deepFreeze(structuredClone(sources));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), action = step && currentAttempt(step).readAction;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && step && action && currentAttempt(step).attempt === attempt && sources.length === 1 && same26(action.snapshots, sources.map(function(s) {
      return s.ref;
    })), "ReadPreparationBindingMismatch", "reads");
    const data3 = this.verifyReads(reads, requireListTarget(step.definition.target)), source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const resources = await completeFormResources(source3, snapshot, true, 1, includeGrid);
    const trustedValidationFields = formValidationFields(decodeUatMetadataReadV2(data3, requireListTarget(step.definition.target)));
    return { run, step, data: data3, reads, sources, resources, trustedValidationFields };
  }
  async save(store, revision2, stepKey, attempt, sources, domain, context2, baseline) {
    this.requireSaveCandidate(domain);
    const content = JSON.stringify(context2), resources = [...domain.input.resources, { relativePath: contextPath3, content, contentHash: resourceDigest(content), kind: "Default" }];
    domain = { ...domain, input: { ...domain.input, resources } };
    if (domain.input.baseline)
      domain = { ...domain, baselineEvidence: { source: "McpRead", contentHash: contentHash(asJson3(domain.input.baseline)), complete: true } };
    const args = encodePublicForm(domain.input.definition, requireListTarget(domain.input.target), this.operation === "create" ? "Create" : "Update", baseline);
    const schema = native_public_form_generated_default.createOperation.InputSchema;
    validateFormWire(args, schema);
    const request = fixRequest({
      candidate: domain,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map(function(s) {
        return s.ref.snapshotHash;
      }))),
      validation: {
        candidateHash: contentHash(asJson3(domain)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: contentHash(asJson3(schema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: domain.input.changedPaths
      }
    });
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
    this.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "prepare",
      status: "HardValidated",
      context: { requestId: stepKey, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: "PublicForm" },
      details: { automaticReadback: false, changedPathCount: domain.input.changedPaths.length }
    });
    return { run, candidate: domain, fixedRequest: request };
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, input2) {
    input2 = deepFreeze(structuredClone(input2));
    requireValue(this.operation === "create", "AdapterBindingMismatch", "operation");
    const complete = "definition" in input2;
    exact(input2, complete ? ["definition", "fieldSource"] : ["name", "description", "controlIds", "fieldSource"], complete ? [] : ["fieldControlIds", "sectionLayout", "status"], "input");
    const name = "definition" in input2 ? input2.definition.Name : input2.name;
    text(name, "name");
    if (!("definition" in input2))
      requireValue(typeof input2.description === "string", "InvalidPublicFormDescription", "description");
    const includeGrid = !("definition" in input2) && input2.sectionLayout === "section-1-column-w-grid";
    const ctx = await this.context(store, revision2, stepKey, attempt, reads, sources, includeGrid), fields = await this.fields(input2.fieldSource);
    const index = object(ctx.data.ObjectIndex, "ObjectIndex");
    requireValue(!index.Items.some(function(raw2) {
      const item = object(raw2, "item");
      return item.Kind === "PublicForm" && String(item.Title).trim().toLowerCase() === name.trim().toLowerCase();
    }), "DedicatedPublicFormAlreadyExists", "name");
    this.verifyFields(fields, ctx.data, requireListTarget(ctx.step.definition.target));
    const prepared2 = "definition" in input2 ? (function() {
      const candidate3 = prepareCompletePublicForm(requireListTarget(ctx.step.definition.target), input2.definition, fields, ctx.resources, ctx.trustedValidationFields);
      return { candidate: candidate3, definition: candidate3.input.definition };
    })() : preparePublicForm({
      target: requireListTarget(ctx.step.definition.target),
      name: input2.name,
      description: input2.description,
      controlIds: input2.controlIds,
      ...input2.status === void 0 ? {} : { status: input2.status },
      ...input2.fieldControlIds ? { fieldControlIds: input2.fieldControlIds } : {},
      ...input2.sectionLayout === void 0 ? {} : { sectionLayout: input2.sectionLayout },
      fields,
      resources: ctx.resources,
      trustedValidationFields: ctx.trustedValidationFields
    });
    return { ...await this.save(store, revision2, stepKey, attempt, ctx.sources, prepared2.candidate, { input: input2, fields, reads: ctx.reads }), prepared: prepared2 };
  }
  async prepareUpdate(store, revision2, stepKey, attempt, reads, sources, createStepKey, createAttempt, baselineDirectory, input2) {
    requireValue(this.operation === "update", "AdapterBindingMismatch", "operation");
    requireValue(input2, "PublicFormUpdateInputRequired", "input");
    exact(input2, ["definition", "changedPaths"], ["fieldSource"], "input");
    requireValue(Array.isArray(input2.changedPaths) && input2.changedPaths.every(function(path) {
      return typeof path === "string";
    }), "InvalidPublicFormChangedPaths", "changedPaths");
    const approvedInput = deepFreeze(structuredClone(input2));
    const ctx = await this.context(store, revision2, stepKey, attempt, reads, sources);
    const target2 = requireListTarget(ctx.step.definition.target);
    let fieldSource = approvedInput.fieldSource;
    let baseline;
    let parent = {};
    if (ctx.reads.existing !== void 0) {
      requireValue(createStepKey === void 0 && createAttempt === void 0 && baselineDirectory === void 0, "UnexpectedPublicFormCreateDependency", "reads.existing");
      baseline = decodePublicFormRead(ctx.reads.existing, target2);
    } else {
      requireValue(createStepKey && createAttempt && baselineDirectory && ctx.step.definition.dependencyStepKeys.includes(createStepKey), "MissingPublicFormDependency", "step");
      const create = await new _NativePublicFormAdapter(this.identity, "create").confirmedPublicForm(store, createStepKey, createAttempt);
      const confirmed2 = await new PublicFormBaselineReader(baselineDirectory, this.identity, store).confirmed(create);
      requireValue(same26(confirmed2.action.source, ctx.sources[0]), "PublicFormBaselineSourceMismatch", "source");
      const createStep = ctx.run.steps.find(function(step) {
        return step.definition.stepKey === createStepKey;
      });
      const context2 = currentAttempt(createStep).prepared.request.candidate.input.resources.find(function(resource) {
        return resource.relativePath === contextPath3;
      });
      const original = object(JSON.parse(context2.content), "context");
      fieldSource ??= original.input.fieldSource;
      baseline = confirmed2;
      parent = { createStepKey, createAttempt, baselineDirectory, baseline: confirmed2 };
    }
    const fields = fieldSource ? await this.fields(fieldSource) : [];
    this.verifyFields(fields, ctx.data, target2);
    const built = prepareCompletePublicFormUpdate(target2, baseline.definition, approvedInput.definition, fields, approvedInput.changedPaths, ctx.resources, ctx.trustedValidationFields);
    return this.save(store, revision2, stepKey, attempt, ctx.sources, built, {
      input: approvedInput,
      ...fieldSource ? { fieldSource } : {},
      ...parent,
      fields,
      reads: ctx.reads
    }, baseline);
  }
  async fixed(store, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && step && current?.attempt === attempt && request && same26(request.binding, this.binding) && request.candidate.input.objectKind === "PublicForm", "MissingFixedRequest", "request");
    const contexts = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === contextPath3;
    });
    requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
    const context2 = object(JSON.parse(contexts[0].content), "context"), resources = request.candidate.input.resources.filter(function(r) {
      return r.relativePath !== contextPath3;
    });
    requireValue(context2.reads && context2.input, "ReadPreparationBindingMismatch", "context");
    const reads = context2.reads, target2 = requireListTarget(step.definition.target);
    const trustedValidationFields = formValidationFields(decodeUatMetadataReadV2(this.verifyReads(reads, target2), target2));
    let domain, baseline;
    if (this.operation === "create") {
      const input2 = context2.input, fields = await this.fields(input2.fieldSource);
      requireValue(same26(fields, context2.fields), "FieldSourceMismatch", "fields");
      if ("definition" in input2) {
        domain = prepareCompletePublicForm(target2, input2.definition, fields, resources, trustedValidationFields);
      } else
        domain = preparePublicForm({
          target: target2,
          name: input2.name,
          description: input2.description,
          controlIds: input2.controlIds,
          ...input2.status === void 0 ? {} : { status: input2.status },
          ...input2.fieldControlIds ? { fieldControlIds: input2.fieldControlIds } : {},
          ...input2.sectionLayout === void 0 ? {} : { sectionLayout: input2.sectionLayout },
          fields,
          resources,
          trustedValidationFields
        }).candidate;
    } else {
      if (reads.existing !== void 0) {
        baseline = decodePublicFormRead(reads.existing, target2);
      } else {
        requireValue(step.definition.dependencyStepKeys.includes(String(context2.createStepKey)), "MissingPublicFormDependency", "step");
        const create = await new _NativePublicFormAdapter(this.identity, "create").confirmedPublicForm(store, String(context2.createStepKey), Number(context2.createAttempt));
        const retained3 = await new PublicFormBaselineReader(String(context2.baselineDirectory), this.identity, store).confirmed(create);
        requireValue(same26(retained3, context2.baseline), "PublicFormBaselineMismatch", "baseline");
        baseline = decodePublicForm(retained3.wire, target2);
        requireValue(context2.fieldSource, "ReadPreparationBindingMismatch", "fieldSource");
      }
      const input2 = context2.input;
      exact(input2, ["definition", "changedPaths"], ["fieldSource"], "input");
      const fields = context2.fieldSource ? await this.fields(context2.fieldSource) : [];
      requireValue(same26(fields, context2.fields), "FieldSourceMismatch", "fields");
      domain = prepareCompletePublicFormUpdate(target2, baseline.definition, input2.definition, fields, input2.changedPaths, resources, trustedValidationFields);
    }
    const args = encodePublicForm(domain.input.definition, target2, this.operation === "create" ? "Create" : "Update", baseline);
    requireValue(same26(domain.input.definition, request.candidate.input.definition) && same26(domain.input.baseline ?? null, request.candidate.input.baseline ?? null) && same26(domain.input.changedPaths, request.candidate.input.changedPaths) && same26(args, request.arguments), "CodecCandidateMismatch", "arguments");
    validateFormWire(args, native_public_form_generated_default.createOperation.InputSchema);
    return { run, step, current, request };
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    requireValue(fixed.run.revision === revision2, "RevisionConflict", "revision");
    return store.restoreFixedRequest(this.identity, revision2, stepKey, attempt);
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    this.requireSaveCandidate(fixed.request.candidate);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    const fixed = await this.fixed(store, action.stepKey, action.attempt);
    this.requireSaveCandidate(fixed.request.candidate);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: { action, registeredToolName: registeredTool("appbuilder_list_object_write"), arguments: claim.request.arguments }, dispatch: "native-host-once" };
  }
  requireSaveCandidate(candidate3) {
    requireValue(candidate3.input.objectKind === "PublicForm", "PublicFormOwnerMismatch", "candidate");
    requirePublicFormTitlesWithoutReadback(candidate3.input.definition, candidate3.input.baseline);
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    let result, body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      result = decodeNumericReceipt(body, "List", { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: "PublicForm", ObjectIds: [requireListTarget(action.target).objectId] }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (result.status !== "Succeeded")
      try {
        const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(raw2);
        const receipt = raw2;
        if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === "PublicForm" && same26(receipt.ObjectIds, [requireListTarget(action.target).objectId]))
          result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
      } catch {
      }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    return store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
  }
  async confirmedPublicForm(store, stepKey, attempt) {
    requireValue(this.operation === "create", "AdapterBindingMismatch", "operation");
    const { step, current, request } = await this.fixed(store, stepKey, attempt), result = current.result;
    requireValue(current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "PublicForm" && result.receipt.ListId === requireListTarget(step.definition.target).listId && same26(result.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), "PublicFormNotReceiptConfirmed", "result");
    return deepFreeze({ publicFormId: int64(result.receipt.ObjectIds[0]), listId: result.receipt.ListId, actionRef: current.fileAction.actionRef, stepKey, attempt, requestHash: request.requestHash, proof: "WriteAcknowledged" });
  }
};

// dist/runtime/component-permission-store.js
var ComponentPermissionStoreAdapter = class {
  identity;
  publication;
  constructor(identity2, release) {
    checkIdentity(identity2);
    this.identity = deepFreeze(structuredClone(identity2));
    this.publication = captureAppPluginPublication(release);
    requireValue(this.publication.environment === identity2.environment && this.publication.host === identity2.host && this.publication.endpoint === identity2.endpoint, "PermissionStorePublicationMismatch", "identity");
    Object.freeze(this);
  }
  binding() {
    return { environment: this.identity.environment, host: this.identity.host, objectId: "component.permissions", operation: "update", toolName: nativeComponentPermissionTools.apply.name, contractHash: componentPermissionToolHash, adapterBinding: COMPONENT_PERMISSION_BINDING };
  }
  capabilities() {
    return deepFreeze({ storeIntegration: "OriginalLocalStepStore", components: ["ApprovalForm", "DataList", "DocumentLibrary", "DataReport", "FormReport", "Dashboard", "View", "CopilotDeployment", "Application"], completeConfiguration: true, nativeInvocation: false, onceDispatchClaim: true, unknownAutomaticReplay: false, readback: "ExplicitReadOnlyHandoff", retry: "OriginalStoreKnownNoWriteOnly" });
  }
  async prepare(store, revision2, stepKey, attempt, value, declarations, signal) {
    signal?.throwIfAborted();
    validateNativeComponentPermissionTools(declarations);
    const p = prepareNativeComponentPermissions(value, true), t = p.target;
    const input2 = { objectKind: "ComponentPermissions", operation: "Update", target: { applicationId: t.ListSetID, appId: t.AppID, component: t.Component, componentId: t.ID, ...t.ParentListID == null ? {} : { parentListId: t.ParentListID } }, definition: p, baseline: p.baseline, changedPaths: ["/Configuration"], references: [], resources: [], declarations: structuredClone(declarations), publication: this.publication };
    const built = { ...candidate(input2), baselineEvidence: { source: "McpRead", complete: true, contentHash: contentHash(asJson3(p.baseline)) } }, args = componentPermissionExecutionArguments(input2);
    const request = fixRequest({ candidate: built, binding: this.binding(), arguments: args, resourceSnapshotHash: contentHash(asJson3([])), validation: { candidateHash: contentHash(asJson3(built)), encodedArgumentsHash: contentHash(args), schemaHash: componentPermissionToolHash, policy: "ProductChangeScopedCompatibility", checkedPaths: ["/Configuration"] } });
    return store.prepareRequest(this.identity, revision2, stepKey, attempt, request, [], signal);
  }
  async restore(store, revision2, stepKey, attempt, signal) {
    const request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(isComponentPermissionInput(input2) && same26(input2.publication, this.publication) && same26(request.binding, this.binding()) && same26(request.arguments, componentPermissionExecutionArguments(input2)), "PermissionStoreRequestMismatch", "request");
    return request;
  }
  async handoff(store, revision2, stepKey, attempt, signal) {
    const request = await this.restore(store, revision2, stepKey, attempt, signal);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", request.binding, connectionOf(this.identity), signal);
  }
  async dispatchGate(store, revision2, action, signal) {
    const fixed = deepFreeze(structuredClone(action));
    await this.restore(store, revision2, fixed.stepKey, fixed.attempt, signal);
    const claimed = await store.claimNativeDispatch(this.identity, revision2, fixed, signal);
    return { ...claimed, call: { toolName: claimed.request.binding.toolName, arguments: claimed.request.arguments }, nativeInvocation: false, automaticReplay: false };
  }
  async acceptResponse(store, revision2, action, response3) {
    const fixed = deepFreeze(structuredClone({ action, response: response3 })), request = await this.restore(store, revision2, fixed.action.stepKey, fixed.action.attempt), input2 = request.candidate.input;
    requireValue(isComponentPermissionInput(input2), "PermissionStoreRequestMismatch", "input");
    const outcome = componentPermissionResponse(input2, request.requestHash, asJson3(fixed.response));
    return store.acceptReceipt(this.identity, revision2, { action: fixed.action, outcome });
  }
  async newAttempt(store, revision2, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
    requireValue(step?.definition.objectKind === "ComponentPermissions" && same26(run.identity, this.identity), "PermissionStepMismatch", "step");
    return store.newAttempt(this.identity, revision2, stepKey, attempt);
  }
  async readback(store, revision2, stepKey, attempt, signal) {
    await this.restore(store, revision2, stepKey, attempt, signal);
    return store.permissionReadbackHandoff(this.identity, revision2, stepKey, attempt, signal);
  }
  async acceptReadback(store, revision2, readAction, response3) {
    const fixed = deepFreeze(structuredClone({ readAction, response: response3 })), request = await this.restore(store, revision2, fixed.readAction.stepKey, fixed.readAction.attempt), input2 = request.candidate.input;
    requireValue(isComponentPermissionInput(input2), "PermissionStoreRequestMismatch", "input");
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === fixed.readAction.stepKey;
    });
    requireValue(step, "UnknownStep", "step");
    const attempt = currentAttempt(step);
    requireValue(attempt.attempt === fixed.readAction.attempt && same26(attempt.permissionReadbackAction, fixed.readAction) && attempt.fileAction, "PermissionReadbackActionMismatch", "action");
    const outcome = componentPermissionResponse(input2, request.requestHash, asJson3(fixed.response), "Readback", contentHash(asJson3(fixed.readAction)));
    return store.acceptReceipt(this.identity, revision2, { action: attempt.fileAction, outcome });
  }
  async verifyApplied(store, revision2, stepKey, attempt, response3, signal) {
    const request = await this.restore(store, revision2, stepKey, attempt, signal), input2 = request.candidate.input;
    requireValue(isComponentPermissionInput(input2), "PermissionStoreRequestMismatch", "input");
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(item) {
      return item.definition.stepKey === stepKey;
    });
    const current = step && currentAttempt(step), receipt = current?.result?.receipt;
    requireValue(run.revision === revision2 && current?.attempt === attempt && current.state === "Succeeded" && receipt?.kind === "ComponentPermissionAcknowledgement" && receipt.requestHash === request.requestHash, "PermissionVerificationNotAvailable", "step");
    if (response3 === void 0)
      return { status: "NeedsReads", call: componentPermissionReadbackCall(input2), remoteWrite: false };
    const observed = compareNativeComponentPermissionReadback(input2.definition, response3, true);
    return {
      status: observed.matched ? "ReadVerified" : "Failed",
      verification: observed.matched ? "CompleteConfiguration" : "ReadbackMismatch",
      ...observed,
      requestHash: request.requestHash,
      remoteWrite: false
    };
  }
};

// dist/runtime/list-create-continuation.js
import { randomUUID as randomUUID10 } from "node:crypto";

// dist/runtime/list-create-preflight.js
var defaultOperations = {
  create: ["create"],
  discover: ["create", "update"]
};
function checks(plan2, defaults) {
  requireValue(!plan2.notificationId, "ListCreatePreflightOutsideScope", "notification");
  requireValue(defaults === "create" || defaults === "discover", "InvalidListDefaultOperations", "defaults");
  const operations2 = [
    { target: "List", operation: "create" },
    { target: "List", operation: "update" }
  ];
  if (plan2.fields.length)
    operations2.push({ target: "Fields", operation: "create" });
  for (const operation4 of defaultOperations[defaults]) {
    operations2.push({ target: "Form", operation: operation4 }, { target: "View", operation: operation4 });
  }
  return operations2.map(function(check2) {
    const mode = check2.operation === "create" ? "Create" : "Update";
    return { ...check2, id: "".concat(check2.target, "/").concat(mode), arguments: { target: check2.target, mode } };
  });
}
function listCreatePreflight(plan2, defaults, responses) {
  const planHash = basicListPlanHash(plan2);
  const error2 = checkListFieldDesign(plan2.fields);
  if (error2)
    return { status: "Failed", planHash, error: error2, remoteWrite: false };
  return checkPreflightContracts(plan2, defaults, planHash, responses);
}
async function publishedListCreatePreflight(release, plan2, defaults, responses, signal) {
  const result = listCreatePreflight(plan2, defaults, responses);
  if (!release || !plan2.fields.length || result.status === "Failed")
    return result;
  const error2 = await preflightListFields(release, plan2.fields, signal);
  return error2 ? { status: "Failed", planHash: result.planHash, error: error2, remoteWrite: false } : result;
}
async function preflightListFields(release, fields, signal) {
  const catalog = currentCliResourceCatalog(release);
  const [authority, instruction] = await Promise.all([
    openCurrentResourceAuthority(catalog, signal),
    catalog.resolveInstruction("ListAgent", signal)
  ]);
  return checkListFieldResources(fields, {
    manifest: authority.manifest,
    get: function(path) {
      return authority.read(path, instruction.allowedScopes, signal);
    }
  });
}
function checkPreflightContracts(plan2, defaults, planHash, responses) {
  const { form: formFields, view: viewFields } = planStandardListDefaults(plan2);
  const defaultFields = { form: formFields, view: viewFields };
  const operations2 = checks(plan2, defaults);
  if (responses === void 0) {
    return { status: "NeedsReads", planHash, defaultFields, calls: operations2.map(function(check2) {
      return {
        id: check2.id,
        toolName: "appbuilder_list_contract",
        arguments: check2.arguments
      };
    }) };
  }
  exact(responses, operations2.map(function(check2) {
    return check2.id;
  }), [], "listPreflightContracts");
  const contracts2 = operations2.map(function(check2) {
    const mismatchedFields = listOperationMismatches(parseMcpBody(responses[check2.id]), check2.target, check2.arguments.mode);
    return { id: check2.id, compatible: mismatchedFields.length === 0, mismatchedFields };
  });
  const mismatches = contracts2.filter(function(contract3) {
    return !contract3.compatible;
  });
  return mismatches.length ? { status: "Failed", planHash, error: { code: "OperationContractMismatch", operations: mismatches }, remoteWrite: false } : { status: "Ready", planHash, defaultFields, contracts: contracts2, remoteWrite: false };
}
function requireListCreatePreflight(plan2, evidence) {
  requireValue(evidence, "ListCreatePreflightRequired", "listCreateReads.preflight");
  exact(evidence, ["defaults", "contracts"], [], "listCreateReads.preflight");
  const result = checkPreflightContracts(plan2, evidence.defaults, basicListPlanHash(plan2), evidence.contracts);
  requireValue(result.status === "Ready", "OperationContractMismatch", result.status === "Failed" ? result.error.operations.map(function(operation4) {
    return operation4.id;
  }).join(", ") : "listCreateReads.preflight");
  return evidence.defaults;
}

// dist/runtime/native-basic-list.js
var contextPath4 = "defaults/datalist/list/fixed-create.json";
var NativeBasicListAdapter = class {
  identity;
  plan;
  binding;
  constructor(identity2, plan2) {
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2) && identity2.planHash === basicListPlanHash(plan2), "ListPlanBindingMismatch", "identity/plan");
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: "list.info",
      operation: "create",
      toolName: "appbuilder_list_write",
      contractHash: sha256(native_basic_list_generated_default.tools.appbuilder_list_write.declarationHash),
      adapterBinding: basic_list_execution_generated_default.adapterBinding
    });
    this.identity = deepFreeze(structuredClone(identity2));
    this.plan = deepFreeze(structuredClone(plan2));
  }
  reads(reads) {
    var _this = this;
    exact(reads, ["contract", "components"], ["preflight"], "reads");
    if (reads.preflight !== void 0)
      requireListCreatePreflight(this.plan, reads.preflight);
    const body = object(parseMcpBody(reads.components), "components");
    requireValue(body.Status === 0 && Array.isArray(body.Data), "ListScopeUnavailable", "components");
    requireValue(!body.Data.some(function(v) {
      const entry = object(v, "component");
      return entry.ID === _this.plan.listId || String(entry.Name).trim().toLowerCase() === _this.plan.title.trim().toLowerCase();
    }), "DedicatedListAlreadyExists", "components");
  }
  async prepare(store, revision2, reads, sources) {
    requireValue(this.plan.titleFieldId || this.plan.systemFieldMode === "ServerDefault", "BasicListTitleFieldRequired", "plan/titleFieldId");
    asJson3({ reads, sources });
    const captured = deepFreeze(structuredClone({ reads, sources }));
    this.reads(captured.reads);
    const coordinator = new ListCoordinator(store, this.identity, this.plan), summary2 = await coordinator.summary();
    requireValue(summary2.revision === revision2 && summary2.status === "Ready" && summary2.nextStepKey === "create-list", "ListStepPaused", "create-list");
    requireValue(captured.sources.length === 1 && captured.sources[0].ref.agentType === "ListAgent", "SnapshotBindingMismatch", "sources");
    const target2 = { applicationId: this.plan.applicationId, listId: this.plan.listId, objectId: this.plan.listId, listType: 1 };
    const context2 = JSON.stringify({ plan: this.plan, reads: captured.reads });
    const source3 = captured.sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const current = await listCurrentResources(source3, snapshot);
    if (this.plan.fields.length) {
      const error2 = await checkListFieldResources(this.plan.fields, current);
      if (error2)
        requireValue(false, error2.code, error2.operations[0].path);
    }
    const resources = [
      { relativePath: contextPath4, content: context2, contentHash: resourceDigest(context2), kind: "Default" }
    ];
    const candidate3 = prepareBasicList(target2, this.plan.title, this.plan.description, resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
    const args = encodeBasicList(candidate3.input.definition, target2);
    validateFormWire(args, native_basic_list_generated_default.createOperation.InputSchema);
    const request = fixRequest({
      candidate: candidate3,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(captured.sources.map(function(s) {
        return s.ref.snapshotHash;
      }))),
      validation: {
        candidateHash: contentHash(asJson3(candidate3)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: sha256(basic_list_execution_generated_default.schemaHash),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: candidate3.input.changedPaths
      }
    });
    coordinator.requireNativeCreate(request);
    return store.prepareRequest(this.identity, revision2, "create-list", 1, request, captured.sources);
  }
  async fixed(store, revision2, action) {
    const run = await store.loadRun(this.identity.runId), root = run.steps[0], attempt = currentAttempt(root), request = attempt.prepared?.request;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && request && attempt.attempt === 1, "MissingFixedRequest", "create-list");
    if (action)
      requireValue(action.stepKey === "create-list" && action.attempt === 1 && action.kind === "Submit" && same26(action.identity, this.identity) && same26(action.binding, this.binding), "FileActionMismatch", "action");
    parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "list-create", traceId: "list-create" }, message: "FixedRequest", payload: request });
    const context2 = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === contextPath4;
    });
    requireValue(context2.length === 1, "ReadPreparationBindingMismatch", "context");
    const fixed = object(JSON.parse(context2[0].content), "context");
    requireValue(same26(fixed.plan, this.plan), "ListPlanBindingMismatch", "plan");
    const reads = fixed.reads;
    this.reads(reads);
    const target2 = requireListTarget(root.definition.target);
    const expected = prepareBasicList(target2, this.plan.title, this.plan.description, request.candidate.input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
    requireValue(same26(expected, request.candidate), "CodecCandidateMismatch", "candidate");
    requireValue(same26(request.binding, this.binding) && request.candidate.input.objectKind === "BasicList" && same26(request.arguments, encodeBasicList(request.candidate.input.definition, target2)), "CodecCandidateMismatch", "arguments");
    validateFormWire(request.arguments, native_basic_list_generated_default.createOperation.InputSchema);
    return { run, root, attempt, request, preflight: reads.preflight };
  }
  async preflightedDefaultOperations(store, revision2) {
    return requireListCreatePreflight(this.plan, (await this.fixed(store, revision2)).preflight);
  }
  async restorePrepared(store, revision2) {
    return deepFreeze(structuredClone((await this.fixed(store, revision2)).request));
  }
  async submitHandoff(store, revision2) {
    const fixed = await this.fixed(store, revision2);
    new ListCoordinator(store, this.identity, this.plan).requireNativeCreate(fixed.request);
    return store.fileHandoff(this.identity, revision2, "create-list", 1, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    const fixed = await this.fixed(store, revision2, action);
    new ListCoordinator(store, this.identity, this.plan).requireNativeCreate(fixed.request);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: {
      toolName: this.binding.toolName,
      registeredToolName: registeredTool("appbuilder_list_write"),
      arguments: claim.request.arguments
    }, authorization: "human-instruction-at-host", automaticReplay: false };
  }
  async reconcileCreate(store, revision2, reads) {
    const captured = reads === void 0 ? void 0 : structuredClone(reads);
    const { run, attempt, request } = await this.fixed(store, revision2);
    const action = attempt.fileAction;
    requireValue(action?.kind === "Submit" && !run.cancelled, "ListCreateReadbackUnavailable", "create-list");
    if (captured === void 0) {
      requireValue(attempt.state === "WaitingManual" && attempt.result?.status === "Unknown", "ListCreateReadbackUnavailable", "create-list");
      return {
        status: "NeedsReads",
        revision: revision2,
        actionRef: action.actionRef,
        calls: basicListCreateReadbackCalls(this.plan.applicationId, this.plan.listId),
        automaticReplay: false
      };
    }
    const result = basicListCreateReadbackResult(request, captured);
    const saved = await store.acceptReceipt(this.identity, revision2, { action, outcome: { result, basicListCreateReadback: captured } });
    return { ...await new ListCoordinator(store, this.identity, this.plan).summary(), duplicate: saved.duplicate };
  }
  async acceptResponse(store, revision2, action, response3) {
    await this.fixed(store, revision2, action);
    let result;
    try {
      result = decodeNumericReceipt(parseMcpBody({ ...response3, isError: false }), "List", { success: 0, failed: [] }, { ListId: this.plan.listId, Kind: "List", ObjectIds: [this.plan.listId] }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    return store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
  }
};

// dist/runtime/list-create-continuation.js
function route(step) {
  switch (step.objectKind) {
    case "BasicList":
      return { prepare: "list prepare-create", profiles: ["ListAgent"], settings: {} };
    case "Fields":
      return { prepare: "list prepare-child", profiles: ["ListAgent"], settings: {} };
    case "Form":
      return { prepare: "list prepare-child", bindReads: "list bind-child-reads", profiles: ["ListFormAgent"], settings: {
        formOperation: step.operation === "Create" ? "form" : "form-update"
      } };
    case "View":
      return step.operation === "Create" ? {
        prepare: "native prepare-layout-create",
        bindReads: "native read-layout-handoff",
        profiles: ["ListLayoutAgent", "FilterPlanningAgent"],
        settings: { url: STANDARD_LIST_DEFAULT_VIEW_URL, nativeOperation: "create" }
      } : { prepare: "list prepare-child", bindReads: "list bind-child-reads", profiles: ["ListAgent"], settings: { nativeOperation: "update" } };
    case "FormDisplay":
      return { prepare: "list prepare-child", bindReads: "list bind-child-reads", profiles: ["ListAgent"], settings: { formOperation: "display" } };
    default:
      requireValue(false, "ListCreateContinuationOutsideScope", step.stepKey);
  }
}
function selected(coordinator, receipt, revision2) {
  requireValue(!coordinator.plan.notificationId, "ListCreateContinuationOutsideScope", "notification");
  if (revision2 !== void 0)
    requireValue(receipt.revision === revision2, "RevisionConflict", "revision");
  return receipt.nextStepKey;
}
function preparationUpgrade(run, release) {
  const current = release.components.resources.current.release;
  const retained3 = run.steps.flatMap(function(step) {
    return step.attempts.flatMap(function(attempt) {
      return attempt.prepared?.snapshots ?? [];
    });
  }).find(function(snapshot) {
    return !same26(snapshot.ref.release, current);
  });
  if (retained3)
    return {
      code: "RunSnapshotBindingMismatch",
      requiredResourceVersion: retained3.ref.release.resourceVersion,
      installedResourceVersion: current.resourceVersion,
      recovery: "OriginalPublicationOrCompatibleMigrationRequired"
    };
}
async function listRunPreparationUpgrade(coordinator, release, revision2) {
  const receipt = await coordinator.summary();
  const run = await coordinator.store.loadRun(coordinator.identity.runId);
  requireValue(run.revision === revision2 && receipt.revision === revision2, "RevisionConflict", "revision");
  return preparationUpgrade(run, release);
}
function listFieldLookupReads(plan2) {
  const sources = /* @__PURE__ */ new Map();
  for (const field of plan2.fields) {
    const issue3 = field.type === "lookup" ? dataListLookupSourceIssue(field.rules) : void 0;
    requireValue(!issue3, "ListLookupSourceRequired", "fields.".concat(field.internalName, ".").concat(issue3?.path ?? "Rules"));
    if (!field.rules || typeof field.rules !== "object" || Array.isArray(field.rules))
      continue;
    const bindings = collectFieldLookupBindings(field.type, field.rules, null, function(path, message) {
      requireValue(false, "InvalidListLookupSource", "fields.".concat(field.internalName, ".").concat(path, ": ").concat(message));
    });
    for (const binding of bindings) {
      const listId = int64(binding.listId, "Lookup source ListID");
      const applicationId = int64(binding.listSetId ?? plan2.applicationId, "Lookup source ListSetID");
      requireValue(!sources.has(listId) || sources.get(listId)?.applicationId === applicationId, "ConflictingListLookupSource", listId);
      sources.set(listId, { applicationId, listId });
    }
  }
  return [...sources.values()].map(function(arguments_) {
    return { toolName: "appbuilder_list_metadata_get", arguments: arguments_ };
  });
}
async function listCreateContinuation(coordinator, release, signal) {
  const receipt = await coordinator.summary();
  const key = selected(coordinator, receipt);
  const { applicationId, listId } = coordinator.plan;
  const metadata2 = { toolName: "appbuilder_list_metadata_get", arguments: { applicationId, listId } };
  if (receipt.status === "Unknown" && receipt.steps.some(function(step2) {
    return step2.stepKey === "create-list" && step2.state === "WaitingManual" && step2.result?.status === "Unknown";
  })) {
    return { ...receipt, continuation: {
      command: "list reconcile-create",
      input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision }
    } };
  }
  if (["Unknown", "Cancelled"].includes(receipt.status) && receipt.steps.some(function(step2) {
    return step2.stepKey === "fields" && step2.state === "WaitingManual" && step2.result?.status === "Unknown" && !step2.result.partialReceipts.length;
  })) {
    return { ...receipt, continuation: {
      command: "list reconcile-fields",
      input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision }
    } };
  }
  if (receipt.status === "RepairRequired") {
    const field = receipt.steps.filter(function(step2) {
      return step2.stepKey === "fields";
    }).at(-1);
    if (field?.state === "Failed" && field.result?.error?.code === LIST_FIELDS_ABSENT) {
      return { ...receipt, continuation: {
        command: "run new-attempt",
        input: { identity: coordinator.identity, revision: receipt.revision, stepKey: field.stepKey, attempt: field.attempt }
      } };
    }
  }
  if (receipt.status === "Unknown") {
    const run2 = await coordinator.store.loadRun(coordinator.identity.runId);
    requireValue(run2.revision === receipt.revision, "RevisionConflict", "revision");
    const step2 = run2.steps.find(function(entry) {
      if (!["default-form", "default-view", "display"].includes(entry.definition.stepKey))
        return false;
      const attempt2 = currentAttempt(entry);
      return attempt2.prepared?.objectPlanHash && attempt2.state === "WaitingManual" && attempt2.result?.status === "Unknown" && !attempt2.result.partialReceipts.length && entry.definition.operation === (entry.definition.stepKey === "display" ? "Update" : "Create");
    });
    if (step2)
      return { ...receipt, continuation: {
        command: "list reconcile-default",
        input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision, stepKey: step2.definition.stepKey }
      } };
  }
  if (receipt.status === "WaitingIdentity") {
    const upgrade2 = await listRunPreparationUpgrade(coordinator, release, receipt.revision);
    if (upgrade2)
      return { ...receipt, upgrade: upgrade2 };
    return { ...receipt, continuation: { command: "list initialize-children", calls: {
      metadata: metadata2,
      ids: { toolName: "utils_generate_ids", arguments: { count: 2 } }
    } } };
  }
  if (!key)
    return receipt;
  const run = await coordinator.store.loadRun(coordinator.identity.runId);
  requireValue(run.revision === receipt.revision, "RevisionConflict", "revision");
  const step = run.steps.find(function(entry) {
    return entry.definition.stepKey === key;
  });
  const attempt = currentAttempt(step);
  if (attempt.prepared) {
    return { ...receipt, continuation: {
      command: "list claim-next",
      input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision }
    } };
  }
  const upgrade = preparationUpgrade(run, release);
  if (upgrade)
    return { ...receipt, upgrade };
  const next = route(step.definition);
  const snapshots = await listRouteSnapshots(release, next.profiles, signal);
  const contract3 = function(target2, mode) {
    return { toolName: "appbuilder_list_contract", arguments: { target: target2, mode } };
  };
  const lookupSources = key === "fields" ? listFieldLookupReads(coordinator.plan) : [];
  const childReads = {
    "create-list": {
      contract: contract3("List", "Create"),
      components: { toolName: "appbuilder_component_list", arguments: { applicationId, componentType: "DataList" } }
    },
    fields: {
      contract: contract3("Fields", "Create"),
      ...listFieldsReadbackCalls(applicationId, listId),
      ...lookupSources.length ? { lookupSources } : {}
    },
    "default-form": { contract: contract3("Form", step.definition.operation), metadata: metadata2 },
    "default-view": {
      contract: contract3("View", step.definition.operation),
      metadata: metadata2,
      objects: { toolName: "appbuilder_list_objects_list", arguments: { applicationId, listId } }
    },
    display: { contract: contract3("List", "Update"), metadata: metadata2 }
  };
  return { ...receipt, continuation: {
    prepare: next.prepare,
    bindReads: next.bindReads ?? null,
    settings: next.settings,
    target: step.definition.target,
    snapshots,
    attempt: attempt.attempt,
    stepKey: key,
    calls: childReads[key] ?? null
  } };
}
async function listRouteSnapshots(release, agents, signal) {
  return Promise.all(agents.map(function(agentType) {
    return currentCliResourceSnapshot(release, agentType, signal);
  }));
}
function standardListRootSnapshots(release, step, signal) {
  requireValue(step.objectKind === "BasicList" && step.operation === "Create", "ListCreateContinuationOutsideScope", step.stepKey);
  return listRouteSnapshots(release, route(step).profiles, signal);
}
async function prepareStandardListChild(coordinator, release, revision2, titles, reads, logger, signal) {
  const receipt = await coordinator.summary(), key = selected(coordinator, receipt, revision2);
  requireValue(key && key !== "create-list", "ListStepPaused", receipt.status);
  const { store, identity: identity2, plan: plan2 } = coordinator;
  const run = await store.loadRun(identity2.runId);
  requireValue(run.revision === revision2, "RevisionConflict", "revision");
  const step = run.steps.find(function(entry) {
    return entry.definition.stepKey === key;
  });
  const current = currentAttempt(step), attempt = current.attempt;
  if (current.prepared)
    return { ...receipt, readyToClaim: true };
  const target2 = requireListTarget(step.definition.target);
  const { form: formTitle, view: viewTitle } = exact(titles, ["form", "view"], [], "listDefaultTitles");
  const snapshots = await listRouteSnapshots(release, route(step.definition).profiles, signal);
  const saved = async function() {
    return { ...await coordinator.summary(), readyToClaim: true };
  };
  if (step.definition.objectKind === "Fields") {
    const observed2 = exact(reads, ["fields"], [], "listChildReads").fields;
    const adapter2 = new NativeFieldsAdapter(identity2, logger);
    const additions = plan2.fields.map(function(field) {
      const choices = field.rules?.choices;
      return field.generatedIds === void 0 && field.type === "radio" && field.rules?.show_color === true && Array.isArray(choices) ? { ...field, generatedIds: choices.map(function() {
        return randomUUID10();
      }) } : field;
    });
    await adapter2.prepare(store, revision2, key, attempt, observed2, snapshots, additions, coordinator.approvedFields());
    return saved();
  }
  if (step.definition.objectKind === "Form" || step.definition.objectKind === "FormDisplay") {
    const form = step.definition.objectKind === "Form";
    const kind = form ? "form" : "display";
    const observed2 = exact(reads, [kind], [], "listChildReads")[kind];
    const adapter2 = new NativeFormAdapter(identity2, kind, logger, plan2);
    if (form) {
      const metadata3 = object(parseMcpBody(observed2.metadata), "metadata");
      const fields2 = resolveStandardListDefaultFields(planStandardListDefaults(plan2), decodeUatMetadataReadV2(metadata3.Data, target2));
      const source3 = snapshots[0];
      const published = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot, signal);
      const currentResources = await listCurrentResources(source3, published, signal);
      const resources = await Promise.all([currentResources.get("samples/datalist/form/default.json", signal), currentResources.sectionSample(signal)]);
      const title = text(formTitle, "listDefaultTitles.form");
      const ids = allocateStandardListDefaultFormControls(title, fields2.form, resources, randomUUID10);
      if (!current.readAction)
        revision2 = (await adapter2.bindReads(store, revision2, key, attempt, observed2, snapshots)).run.revision;
      await adapter2.prepareListCreate(store, revision2, key, attempt, observed2, snapshots, { title, ...ids, standardDefaults: true });
    } else {
      const confirmed2 = await coordinator.form();
      if (!current.readAction)
        revision2 = (await adapter2.bindReads(store, revision2, key, attempt, observed2, snapshots)).run.revision;
      await adapter2.prepareDisplay(store, revision2, key, attempt, observed2, snapshots, confirmed2.stepKey, confirmed2.attempt);
    }
    return saved();
  }
  requireValue(step.definition.objectKind === "View" && step.definition.operation === "Create", "StandardListCreationOutsideScope", key);
  const observed = exact(exact(reads, ["view"], [], "listChildReads").view, ["contract", "metadata", "objects", "views"], [], "view");
  const adapter = new NativeViewAdapter(identity2, "create", logger);
  const handoff2 = current.readAction ? { action: current.readAction, run } : await adapter.readHandoff(store, revision2, key, attempt, snapshots, true);
  const viewReads = { ...observed, action: handoff2.action };
  const context2 = await adapter.decodeReads(store, handoff2.run.revision, viewReads);
  requireValue(context2.layoutContext && context2.metadata.owner.listType === 1, "IncompleteLayoutContext", "view");
  const metadata2 = object(parseMcpBody(viewReads.metadata), "metadata");
  const fields = resolveStandardListDefaultFields(planStandardListDefaults(plan2), decodeUatMetadataReadV2(metadata2.Data, target2));
  await adapter.prepareLayoutCreate(store, handoff2.run.revision, key, attempt, {
    operation: "Create",
    target: target2,
    owner: context2.owner,
    metadataEvidence: context2.metadataEvidence,
    readActionHash: context2.readActionHash,
    fields: context2.fields,
    title: text(viewTitle, "listDefaultTitles.view"),
    url: STANDARD_LIST_DEFAULT_VIEW_URL,
    isDefault: true,
    isItemPerm: false,
    read: [],
    columns: [],
    sort: [],
    query: [],
    filter: { operation: "create", conditions: [] },
    fixedKeys: [],
    layout: { type: 0, settings: { layout: buildStandardListDefaultViewColumns(fields) }, context: context2.layoutContext }
  }, viewReads, snapshots, plan2);
  return saved();
}
function childAdapter(coordinator, step, logger) {
  const { identity: identity2 } = coordinator;
  switch (step.objectKind) {
    case "Fields":
      return new NativeFieldsAdapter(identity2, logger);
    case "Form":
      return new NativeFormAdapter(identity2, step.operation === "Create" ? "form" : "form-update", logger, coordinator.plan);
    case "View":
      return new NativeViewAdapter(identity2, step.operation === "Create" ? "create" : "update", logger);
    case "FormDisplay":
      return new NativeFormAdapter(identity2, "display", logger, coordinator.plan);
    default:
      requireValue(false, "ListCreateContinuationOutsideScope", step.stepKey);
  }
}
async function uncertainListChild(coordinator, revision2, stepKey, errorCode2) {
  selected(coordinator, await coordinator.summary(), revision2);
  const { store, identity: identity2 } = coordinator;
  const run = await store.loadRun(identity2.runId);
  requireValue(run.revision === revision2, "RevisionConflict", "revision");
  const step = run.steps.find(function(entry) {
    return entry.definition.stepKey === stepKey;
  });
  requireValue(step && !run.cancelled, errorCode2, stepKey);
  const current = currentAttempt(step);
  const action = current.fileAction, request = current.prepared?.request;
  requireValue(action?.kind === "Submit" && request, errorCode2, stepKey);
  return { store, identity: identity2, step, current, action, request };
}
async function reconcileListFields(coordinator, revision2, reads) {
  const receipt = await coordinator.summary();
  selected(coordinator, receipt);
  const step = receipt.steps.filter(function(entry) {
    return entry.stepKey === "fields";
  }).at(-1);
  requireValue(step, "ListFieldsReadbackUnavailable", "fields");
  const { store, identity: identity2 } = coordinator;
  const recovered = await new NativeFieldsAdapter(identity2).reconcileUnknown(store, revision2, "fields", step.attempt, reads);
  return "calls" in recovered ? recovered : { ...await coordinator.summary(), duplicate: recovered.duplicate };
}
async function reconcileListDefault(coordinator, revision2, stepKey, reads) {
  const { store, identity: identity2, step, current, action, request } = await uncertainListChild(coordinator, revision2, stepKey, "ListDefaultReadbackUnavailable");
  const defaultStep = listDefaultStep(request);
  requireValue(current.prepared?.objectPlanHash && defaultStep === stepKey, "ListDefaultReadbackUnavailable", stepKey);
  if (reads === void 0) {
    requireValue(current.state === "WaitingManual" && current.result?.status === "Unknown" && !current.result.partialReceipts.length, "ListDefaultReadbackUnavailable", stepKey);
    return {
      status: "NeedsReads",
      revision: revision2,
      actionRef: action.actionRef,
      calls: listDefaultReadbackCalls(defaultStep, requireListTarget(step.definition.target)),
      automaticReplay: false
    };
  }
  const captured = structuredClone(reads);
  const result = listDefaultReadbackResult(request, captured);
  const saved = await store.acceptReceipt(identity2, revision2, { action, outcome: { result, listDefaultReadback: captured } });
  return { ...await coordinator.summary(), duplicate: saved.duplicate };
}
async function claimNextListWrite(coordinator, revision2, logger) {
  const receipt = await coordinator.summary(), key = selected(coordinator, receipt, revision2);
  requireValue(key, "ListStepPaused", receipt.status);
  const { store, identity: identity2, plan: plan2 } = coordinator;
  const run = await store.loadRun(identity2.runId);
  requireValue(run.revision === revision2, "RevisionConflict", "revision");
  const step = run.steps.find(function(entry) {
    return entry.definition.stepKey === key;
  });
  const current = currentAttempt(step);
  requireValue(current.prepared?.objectPlanHash, "ObjectPlanApprovalRequired", key);
  const root = new NativeBasicListAdapter(identity2, plan2);
  const defaults = await root.preflightedDefaultOperations(store, revision2);
  requireValue(defaults === "discover" || !["Form", "View"].includes(step.definition.objectKind) || step.definition.operation === "Create", "ListDefaultOperationNotPreflighted", key);
  const claim = await (async function() {
    if (step.definition.objectKind === "BasicList") {
      const handoff3 = await root.submitHandoff(store, revision2);
      return root.dispatchGate(store, handoff3.run.revision, handoff3.action);
    }
    const adapter = childAdapter(coordinator, step.definition, logger);
    const handoff2 = await adapter.submitHandoff(store, revision2, key, current.attempt);
    return adapter.dispatchGate(store, handoff2.run.revision, handoff2.action);
  })();
  return {
    status: "Accepted",
    revision: claim.run.revision,
    action: claim.action,
    call: claim.call,
    requestHash: claim.request.requestHash,
    automaticReplay: false
  };
}
async function acceptNextListWrite(coordinator, revision2, action, response3, logger, durationMs) {
  if (durationMs !== void 0)
    requireValue(Number.isFinite(durationMs) && durationMs >= 0, "InvalidHostDuration", "durationMs");
  const { store, identity: identity2, plan: plan2 } = coordinator;
  const receipt = await coordinator.summary();
  selected(coordinator, receipt);
  const run = await store.loadRun(identity2.runId);
  const step = run.steps.find(function(entry) {
    return entry.definition.stepKey === action.stepKey;
  });
  requireValue(step && same26(currentAttempt(step).fileAction, action), "FileActionMismatch", "action");
  const adapter = step.definition.objectKind === "BasicList" ? new NativeBasicListAdapter(identity2, plan2) : childAdapter(coordinator, step.definition, logger);
  const accepted = await adapter.acceptResponse(store, revision2, action, response3);
  const outcome = currentAttempt(accepted.run.steps.find(function(entry) {
    return entry.definition.stepKey === action.stepKey;
  })).result;
  if (!accepted.duplicate)
    logger.log({
      level: "INFO",
      event: "stage.finished",
      component: "HostMcpAdapter",
      phase: "receipt",
      status: outcome?.status ?? "Unknown",
      observationSource: "host-reported",
      context: {
        requestId: action.operationId,
        traceId: identity2.runId,
        runId: identity2.runId,
        planRef: identity2.planRef,
        stepKey: action.stepKey,
        attempt: action.attempt,
        actionRef: action.actionRef,
        requestHash: action.artifactHash,
        toolName: action.binding.toolName
      },
      ...typeof outcome?.actualStatus === "number" ? { details: { actualStatus: outcome.actualStatus } } : {},
      ...durationMs === void 0 ? {} : { durationMs },
      counters: { mcpCalls: 1 }
    });
  return { ...await coordinator.summary(), duplicate: accepted.duplicate };
}
async function verifyListCreate(coordinator, reads) {
  const receipt = await coordinator.summary();
  selected(coordinator, receipt);
  requireValue(receipt.status === "Succeeded", "ListCreateReadbackUnavailable", receipt.status);
  const identity2 = function(key) {
    const ids = receipt.steps.filter(function(step) {
      return step.stepKey === key;
    }).flatMap(function(step) {
      return step.confirmedIds;
    });
    requireValue(ids.length === 1, "ListCreateReadbackUnavailable", key);
    return ids[0];
  };
  const formId = identity2("default-form"), viewId = identity2("default-view");
  const { applicationId, listId } = coordinator.plan;
  const scope2 = { applicationId, listId };
  if (!reads) {
    return { status: "NeedsReads", revision: receipt.revision, calls: {
      metadata: { toolName: "appbuilder_list_metadata_get", arguments: scope2 },
      form: { toolName: "appbuilder_list_object_get", arguments: { ...scope2, kind: "Form", objectId: formId } },
      view: { toolName: "appbuilder_list_object_get", arguments: { ...scope2, kind: "View", objectId: viewId } }
    } };
  }
  exact(reads, ["metadata", "form", "view"], [], "listReadback");
  const run = await coordinator.store.loadRun(coordinator.identity.runId);
  const viewStep = run.steps.find(function(step) {
    return step.definition.stepKey === "default-view";
  });
  const frozenView = viewStep?.definition.operation === "Create" ? currentAttempt(viewStep).prepared?.request?.candidate.input.definition : void 0;
  const expectedViewUrl = frozenView === void 0 ? void 0 : text(object(object(frozenView, "View").Ext1, "View.Ext1").Url, "View.Ext1.Url");
  const fields = await coordinator.fields();
  verifyStandardListDefaultsReadback(planStandardListDefaults(coordinator.plan), { formId, viewId }, reads, expectedViewUrl, fields.fields.map(function(entry) {
    return entry.field;
  }));
  return { ...receipt, verification: "DefaultFormViewAndDisplayReadback", formId, viewId };
}

// dist/runtime/portal-resource-routing.js
var json20 = function(value) {
  return new NativeJsonElement(JSON.stringify(value));
};
function properties(value) {
  requireValue(value.valueKind === "Object", "PortalResourceContentUnconfirmed", "Resources");
  const fields = [...value.enumerateObject()];
  requireValue(new Set(fields.map(function(field) {
    return field.name;
  })).size === fields.length, "PortalResourceContentAmbiguous", "Resources");
  return fields;
}
function replaceFields(value, replacements) {
  const fields = properties(value).filter(function(field) {
    return !replacements.has(field.name);
  }).map(function(field) {
    return field.getRawName() + ":" + field.value.getRawText();
  });
  for (const [name, raw2] of replacements)
    fields.push(JSON.stringify(name) + ":" + raw2);
  return "{" + fields.join(",") + "}";
}
function changeResource(before, after, Category, Type, Title, key, change) {
  const find = function(rows3) {
    const matches = rows3.filter(function(row) {
      return row.Category === Category && row.Type === Type;
    });
    requireValue(matches.length <= 1, "PortalSectionIdentityUnconfirmed", Type);
    requireValue(!matches.length || matches[0].Content !== null, "PortalResourceContentUnconfirmed", Type);
    return matches[0];
  };
  const approved = find(before), latest = find(after);
  const content = new NativeJsonElement(latest?.Content ?? "{}");
  const prior = new NativeJsonElement(approved?.Content ?? "{}");
  properties(prior);
  properties(content);
  const original = prior.tryGetProperty(key), current = content.tryGetProperty(key);
  requireValue(!!approved === !!latest && (original && current ? nativeJsonNodeDeepEquals(original, current) : original === current), "PortalSectionBaselineConflict", Type);
  const next = change(current);
  requireValue(!current || !nativeJsonNodeDeepEquals(current, new NativeJsonElement(next)), "PortalSectionNoChange", Type);
  return {
    ...latest ?? { Category, Type, Title, Ext: null, Version: 1 },
    Content: replaceFields(content, /* @__PURE__ */ new Map([[key, next]]))
  };
}
function routeMenus(before, after, sources, menus) {
  const remaining = new Map(sources.map(function(source3) {
    properties(source3);
    return [source3.tryGetProperty("id")?.getString(), source3];
  }));
  const existing = /* @__PURE__ */ new Map();
  function index(items2) {
    requireValue(items2.valueKind === "Array", "InvalidPortalMenus", "menus");
    for (const item of items2.enumerateArray()) {
      properties(item);
      const id2 = item.tryGetProperty("id")?.getString();
      requireValue(id2 && !existing.has(id2), "PortalResourceContentAmbiguous", "menus");
      existing.set(id2, item);
      const children = item.tryGetProperty("childs");
      if (children)
        index(children);
    }
  }
  function visit2(entries) {
    requireValue(Array.isArray(entries), "InvalidPortalMenus", "menus");
    return entries.map(function(entry) {
      object(entry, "menu");
      const old = existing.get(entry.id);
      requireValue(!old || old.tryGetProperty("type")?.getRawText() === JSON.stringify(entry.type), "PortalMenuResourceMismatch", "type");
      const retained3 = {};
      for (const key of ["isHidden", "displayname", "icon"]) {
        const field = old?.tryGetProperty(key);
        if (field)
          retained3[key] = JSON.parse(field.getRawText());
      }
      if (entry.type === "classes") {
        exact(entry, ["id", "type", "title", "childs"], ["icon"], "classes");
        return { ...retained3, ...entry, childs: visit2(entry.childs) };
      }
      if (entry.type === "link") {
        exact(entry, ["id", "type", "displayname", "url"], ["icon"], "link");
        requireValue(typeof entry.url === "string" && /^https?:\/\//i.test(entry.url) && URL.canParse(entry.url), "InvalidPortalMenuUrl", "url");
        return { ...retained3, ...entry };
      }
      exact(entry, ["id", "type"], ["title", "displayname", "icon", "isHidden"], "menu");
      const source3 = remaining.get(entry.id);
      requireValue(source3 && typeof entry.type === "number" && Number(source3.tryGetProperty("type")?.getRawText()) === entry.type, "PortalMenuResourceMismatch", "menus");
      remaining.delete(entry.id);
      const title = source3.tryGetProperty("title")?.getString() ?? "";
      requireValue(entry.title === void 0 || entry.title === title, "PortalMenuResourceMismatch", "title");
      return { title, isHidden: source3.tryGetProperty("isHidden")?.valueKind === "True", ...retained3, ...entry };
    });
  }
  return changeResource(before, after, "portal", "menus", "portal menus", "menus", function(current) {
    if (current)
      index(current);
    const tree = visit2(menus);
    requireValue(!remaining.size, "PortalMenuResourceMissing", "menus");
    NativeServicePortalDefinitionValidator.ValidateMenus(json20(tree), { TryGetInt32(element6) {
      const Value = Number(element6.getRawText());
      return { Success: Number.isInteger(Value), Value };
    } });
    return JSON.stringify(tree);
  });
}
function routeForms(before, after, listId, forms, metadata2) {
  const appId2 = metadata2.AppId;
  requireValue(typeof appId2 === "number" && Number.isInteger(appId2) && appId2 > 0 && appId2 <= 2147483647, "AppPortalListScopeMismatch", "AppId");
  requireValue(Array.isArray(forms) && forms.length > 0, "InvalidPortalForms", "forms");
  return changeResource(before, after, appId2 + "_" + int64(listId), "listforms", "", "forms", function(current) {
    requireValue(!current || current.valueKind === "Array", "InvalidPortalForms", "forms");
    const entries = /* @__PURE__ */ new Map(), changed = /* @__PURE__ */ new Set();
    for (const item of current?.enumerateArray() ?? []) {
      properties(item);
      const action = item.tryGetProperty("type")?.getString();
      requireValue(action && !entries.has(action), "InvalidPortalFormAction", "forms");
      entries.set(action, item.getRawText());
    }
    for (const patch of forms) {
      exact(patch, ["type"], ["id", "opentype"], "forms");
      const { type: type3, id: id2, opentype } = patch;
      requireValue(["add", "edit", "view"].includes(type3) && !changed.has(type3) && (id2 !== void 0 || opentype !== void 0), "InvalidPortalFormAction", "forms");
      changed.add(type3);
      const original = new NativeJsonElement(entries.get(type3) ?? JSON.stringify({ type: type3, id: "default", opentype: { open: "current", size: -1 } }));
      const fields = /* @__PURE__ */ new Map();
      if (id2 !== void 0) {
        if (id2 !== "default") {
          const items2 = object(metadata2.ObjectIndex, "ObjectIndex").Items;
          requireValue(typeof id2 === "string" && id2.trim() && Array.isArray(items2) && items2.filter(function(item) {
            return item?.Kind === "Form" && item.ObjectID === id2;
          }).length === 1, "PortalFormNotInList", "id");
        }
        fields.set("id", JSON.stringify(id2));
      }
      if (opentype !== void 0) {
        exact(opentype, [], ["open", "size"], "opentype");
        requireValue(Object.keys(opentype).length && (opentype.open === void 0 || ["modal", "slide", "new"].includes(opentype.open)) && (opentype.size === void 0 || [-1, 0, 1, 2, 3].includes(opentype.size)), "InvalidPortalFormOpenType", "opentype");
        const old = original.tryGetProperty("opentype");
        const options = old?.valueKind === "Object" ? old : json20({ open: old?.getString() ?? "current", size: -1 });
        fields.set("opentype", replaceFields(options, new Map(Object.entries(opentype).map(function([k, v]) {
          return [k, JSON.stringify(v)];
        }))));
      }
      entries.set(type3, replaceFields(original, fields));
    }
    for (const type3 of ["add", "edit", "view"]) {
      const item = new NativeJsonElement(entries.get(type3) ?? JSON.stringify({ type: type3, id: "default" }));
      const options = item.tryGetProperty("opentype");
      if (options?.valueKind === "String") {
        const mode2 = { open: options.getString() || "current", size: -1 };
        entries.set(type3, replaceFields(item, /* @__PURE__ */ new Map([["opentype", JSON.stringify(mode2)]])));
        continue;
      }
      const mode = !options || options.valueKind === "Null" ? json20({}) : options;
      const open5 = mode.tryGetProperty("open");
      if (!open5 || open5.valueKind === "Null" || open5.getString() === "") {
        const defaults = /* @__PURE__ */ new Map([["open", '"current"']]);
        if (!mode.tryGetProperty("size"))
          defaults.set("size", "-1");
        entries.set(type3, replaceFields(item, /* @__PURE__ */ new Map([["opentype", replaceFields(mode, defaults)]])));
      }
    }
    return "[" + [...entries.values()].join(",") + "]";
  });
}

// dist/runtime/portal-section-rules.js
var { CustomPages, PortalSource } = NativeServicePortalResourceConstants;
function portalResourceTarget(patch) {
  if (patch.section !== "Resources")
    return;
  if (patch.type === "listforms")
    return { id: int64(patch.listId, "Resources.listId"), type: 1 };
  if (patch.category !== PortalSource.Category || patch.type !== PortalSource.Type)
    return;
  for (const [key, type3] of [["addListId", 1], ["addDocumentLibraryId", 16], ["addDashboardId", 103]]) {
    if (!Object.hasOwn(patch.changes, key))
      continue;
    const changes = exact(patch.changes, [key], [], "Resources");
    return { id: int64(changes[key], "Resources." + key), type: type3 };
  }
}
var isPortalSource = function(row) {
  return row.Category === PortalSource.Category && row.Type === PortalSource.Type;
};
function readPortalSelection(value, resourceId) {
  const matching = rows2("Resources", value).filter(isPortalSource);
  requireValue(matching.length <= 1, "PortalSectionIdentityUnconfirmed", "Resources");
  const row = matching[0];
  requireValue(!row || row.Content !== null, "PortalResourceContentUnconfirmed", "Resources");
  const content = new NativeJsonElement(row?.Content ?? "{}");
  requireValue(content.valueKind === "Object", "PortalResourceContentUnconfirmed", "Resources");
  const fields = [...content.enumerateObject()];
  requireValue(new Set(fields.map(function(field) {
    return field.name;
  })).size === fields.length, "PortalResourceContentAmbiguous", "Resources");
  const items2 = function(key) {
    const value2 = content.tryGetProperty(key);
    if (!value2 || value2.valueKind === "Null")
      return [];
    requireValue(value2.valueKind === "Array", "IncompletePortalSection", "Resources/" + key);
    return [...value2.enumerateArray()];
  };
  const lists = items2("lists"), dashboards = items2("dashboards");
  const ids = [...lists, ...dashboards].map(function(item) {
    requireValue(item.valueKind === "Object", "PortalResourceContentUnconfirmed", "Resources");
    const id2 = item.tryGetProperty("id");
    requireValue(id2?.valueKind === "String", "PortalResourceContentUnconfirmed", "Resources/id");
    return id2.getString();
  });
  requireValue(new Set(ids).size === ids.length, "PortalResourceContentAmbiguous", "Resources/id");
  return { row, fields, lists, dashboards, contains: ids.includes(resourceId) };
}
function prepareSelection(approvedValue, latestValue, { id: id2, type: type3 }, title) {
  const approved = readPortalSelection(approvedValue, id2);
  const latest = readPortalSelection(latestValue, id2);
  requireValue(approved.contains === latest.contains, "PortalSectionBaselineConflict", "Resources");
  requireValue(!latest.contains, "PortalSectionNoChange", "Resources");
  const key = type3 === 103 ? "dashboards" : "lists";
  const other = type3 === 103 ? "lists" : "dashboards";
  const entries = latest.fields.filter(function(field) {
    return field.name !== key;
  }).map(function(field) {
    return field.getRawName() + ":" + field.value.getRawText();
  });
  if (!latest.fields.some(function(field) {
    return field.name === other;
  }))
    entries.push(JSON.stringify(other) + ":[]");
  const items2 = latest[key].map(function(item) {
    return item.getRawText();
  });
  items2.push(JSON.stringify({ id: id2, type: type3, title, isHidden: false }));
  entries.push(JSON.stringify(key) + ":[" + items2.join(",") + "]");
  return {
    ...latest.row ?? { ...PortalSource, Title: "portal source", Ext: null, Version: 0 },
    Content: "{" + entries.join(",") + "}"
  };
}
function isLoginPageConfig(resource) {
  return resource.Category === CustomPages.Category && resource.Type === CustomPages.Config;
}
var portalListOperationBits = 249;
var nullableText2 = function(value) {
  return value === null || typeof value === "string";
};
var int32 = function(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
};
var nonblank = function(value) {
  return typeof value === "string" && value.trim().length > 0;
};
var validMask = function(value) {
  return int32(value) && value >= 0;
};
var same28 = function(left, right) {
  assertJson(left);
  assertJson(right);
  return canonicalJson(left) === canonicalJson(right);
};
var decoders = {
  Groups(value) {
    const { ID, Code, Name, Description } = exact(value, ["ID", "Code", "Name", "Description"], [], "Groups");
    requireValue(nullableText2(Code) && nullableText2(Name) && nullableText2(Description), "InvalidPortalSectionRow", "Groups");
    return { ID: int64(ID, "Groups.ID"), Code, Name, Description };
  },
  Resources(value) {
    const { Category, Type, Title, Content, Ext, Version } = exact(value, ["Category", "Type", "Title", "Content", "Ext", "Version"], [], "Resources");
    requireValue(nullableText2(Category) && nullableText2(Type) && nullableText2(Title) && nullableText2(Content) && nullableText2(Ext) && int32(Version), "InvalidPortalSectionRow", "Resources");
    return { Category, Type, Title, Content, Ext, Version };
  },
  Permissions(value) {
    const { ID, ItemType, ItemID, PermType, PermObjID, Perm, Ext } = exact(value, ["ID", "ItemType", "ItemID", "PermType", "PermObjID", "Perm", "Ext"], [], "Permissions");
    requireValue(int32(ItemType) && nullableText2(ItemID) && int32(PermType) && nullableText2(PermObjID) && int32(Perm) && nullableText2(Ext), "InvalidPortalSectionRow", "Permissions");
    return { ID: int64(ID, "Permissions.ID"), ItemType, ItemID, PermType, PermObjID, Perm, Ext };
  },
  LoginAuths(value) {
    const { ID, Type, Name, DisplayName, Description, Status, IsVisible, SortOrder, Config } = exact(value, ["ID", "Type", "Name", "DisplayName", "Description", "Status", "IsVisible", "SortOrder", "Config"], [], "LoginAuths");
    requireValue(Config === null, "PortalLoginConfigNotRedacted", "LoginAuths.Config");
    requireValue(nonblank(Type) && nullableText2(Name) && nullableText2(DisplayName) && nullableText2(Description) && int32(Status) && typeof IsVisible === "boolean" && int32(SortOrder), "InvalidPortalSectionRow", "LoginAuths");
    return { ID: int64(ID, "LoginAuths.ID"), Type, Name, DisplayName, Description, Status, IsVisible, SortOrder };
  }
};
function rows2(section, value) {
  requireValue(Array.isArray(value), "IncompletePortalSection", section);
  return value.map(decoders[section]);
}
function uniqueRow(values, match, section) {
  const selected2 = values.filter(match);
  requireValue(selected2.length === 1, "PortalSectionIdentityUnconfirmed", section);
  return selected2[0];
}
function merge2(approved, latest, changes, section) {
  const keys2 = Object.keys(changes);
  requireValue(keys2.length > 0 && keys2.every(function(key) {
    return same28(approved[key], latest[key]) || same28(latest[key], changes[key]);
  }), "PortalSectionBaselineConflict", section);
  const next = { ...latest, ...changes };
  requireValue(!same28(latest, next), "PortalSectionNoChange", section);
  return next;
}
function loginPageConfigProperties(content) {
  requireValue(content !== null, "PortalResourceContentUnconfirmed", "Resources.custompage.Config");
  const config = new NativeJsonElement(content);
  requireValue(config.valueKind === "Object", "PortalResourceContentUnconfirmed", "Resources.custompage.Config");
  const properties2 = [...config.enumerateObject()];
  requireValue(new Set(properties2.map(function(property) {
    return property.name;
  })).size === properties2.length, "PortalResourceContentAmbiguous", "Resources.custompage.Config");
  return properties2;
}
function prepareWelcomeText(approvedValue, latestValue, changes) {
  const { WelcomeText } = exact(changes, ["WelcomeText"], [], "Resources.custompage.Config");
  requireValue(typeof WelcomeText === "string", "InvalidPortalWelcomeText", "Resources.custompage.Config.WelcomeText");
  const approved = rows2("Resources", approvedValue).filter(isLoginPageConfig);
  const latest = rows2("Resources", latestValue).filter(isLoginPageConfig);
  requireValue(approved.length <= 1 && latest.length <= 1, "PortalSectionIdentityUnconfirmed", "Resources.custompage.Config");
  requireValue(approved.length === latest.length, "PortalSectionBaselineConflict", "Resources.custompage.Config");
  const original = approved[0];
  const current = latest[0];
  const fields = current ? loginPageConfigProperties(current.Content) : [];
  const welcomeText = function(properties2) {
    return properties2.find(function(property) {
      return property.name === "WelcomeText";
    })?.value.getString();
  };
  const currentText = welcomeText(fields);
  requireValue(currentText !== WelcomeText, "PortalSectionNoChange", "Resources.custompage.Config.WelcomeText");
  requireValue(!original || welcomeText(loginPageConfigProperties(original.Content)) === currentText, "PortalSectionBaselineConflict", "Resources.custompage.Config.WelcomeText");
  const entries = fields.filter(function(property) {
    return property.name !== "WelcomeText";
  }).map(function(property) {
    return property.getRawName() + ":" + property.value.getRawText();
  });
  entries.push('"WelcomeText":' + JSON.stringify(WelcomeText));
  return {
    ...current ?? { Category: CustomPages.Category, Type: CustomPages.Config, Title: CustomPages.Config, Ext: null, Version: 0 },
    Content: "{" + entries.join(",") + "}"
  };
}
function isCustomGroup(group) {
  return group.ID !== "999999" && group.Code?.trim().toLowerCase() !== "portal_all_users" && group.Name?.trim().toLowerCase() !== "all users";
}
function validateDefaultGroup(value, id2) {
  const group = uniqueRow(rows2("Groups", value), function(row) {
    return row.ID === int64(id2, "DefaultGroupId");
  }, "Groups");
  requireValue(isCustomGroup(group), "PortalVirtualGroupReadOnly", "Groups");
}
function sameResourceGroup(row, itemType, itemId, groupId) {
  return row.ItemType === itemType && row.PermType === 3 && row.ItemID === itemId && row.PermObjID === groupId;
}
function portalMenuWarnings(content, groups, permissions) {
  const visible = /* @__PURE__ */ new Map();
  function visit2(entries) {
    for (const item of entries) {
      if (item.isHidden)
        continue;
      if (item.type === "classes")
        visit2(item.childs);
      else if (typeof item.type === "number")
        visible.set(String(item.id), item.type === 103 ? 2 : 1);
    }
  }
  visit2(JSON.parse(content).menus);
  const grants = rows2("Permissions", permissions);
  return rows2("Groups", groups).filter(isCustomGroup).filter(function(group) {
    return !grants.some(function(grant) {
      return grant.ItemID && visible.get(grant.ItemID) === grant.ItemType && grant.PermType === 3 && (grant.PermObjID === group.ID || grant.PermObjID === "999999") && (grant.Perm & 1) !== 0;
    });
  }).map(function(group) {
    return { code: "PortalGroupNoVisibleGrantedItem", groupId: group.ID };
  });
}
var grantTypes = {
  CreateListGroupGrant: 1,
  UpdateListGroupGrant: 1,
  RevokeListGroupGrant: 1,
  CreateDocumentLibraryGroupGrant: 16,
  UpdateDocumentLibraryGroupGrant: 16,
  RevokeDocumentLibraryGroupGrant: 16,
  CreateDashboardGroupGrant: 103,
  UpdateDashboardGroupGrant: 103,
  RevokeDashboardGroupGrant: 103
};
function validateNativePortalGrantMutation(grant) {
  requireValue(typeof grant?.operation === "string" && Object.hasOwn(grantTypes, grant.operation), "AppPortalDirectGrantOperationUnavailable", "operation");
  const type3 = grantTypes[grant.operation], dashboard = type3 === 103;
  const action = grant.operation.startsWith("Create") ? "create" : grant.operation.startsWith("Update") ? "update" : "revoke";
  const key = dashboard ? "dashboardId" : "listId";
  const record3 = exact(grant, ["operation", "portalId", "grantId", key, "groupId"], action === "revoke" ? [] : dashboard ? ["operationBits"] : ["operationBits", "allowedViewIds"], "grant");
  const id2 = int64(record3[key], key);
  int64(grant.grantId, "grantId");
  int64(grant.groupId, "groupId");
  requireValue(Number.isInteger(grant.portalId) && grant.portalId > 0 && grant.portalId <= 2147483647, "InvalidPortalId", "portalId");
  const operationBits = "operationBits" in grant ? grant.operationBits : void 0;
  const allowedViewIds = "allowedViewIds" in grant ? grant.allowedViewIds : void 0;
  if (action === "create" || operationBits !== void 0)
    requireValue(validMask(operationBits) && (operationBits & 1) === 1 && (dashboard ? operationBits === 1 : (operationBits & ~portalListOperationBits) === 0), "InvalidAppPortalGrantOperationBits", "operationBits");
  requireValue(action === "revoke" || operationBits !== void 0 || allowedViewIds !== void 0, "PortalGrantChangeRequired", "grant");
  if (allowedViewIds !== void 0) {
    requireValue(Array.isArray(allowedViewIds) && new Set(allowedViewIds).size === allowedViewIds.length, "InvalidPortalViewIds", "allowedViewIds");
    for (const id3 of allowedViewIds)
      int64(id3, "allowedViewIds");
  }
  return { id: id2, type: type3, action, operationBits, allowedViewIds };
}
function permissionExtension(current, ids, index) {
  if (ids === void 0)
    return current;
  if (ids.length) {
    const items2 = object(index, "ObjectIndex").Items;
    requireValue(Array.isArray(items2), "PortalViewIndexRequired", "ObjectIndex.Items");
    const views2 = /* @__PURE__ */ new Map();
    for (const item of items2) {
      if (item?.Kind === "View")
        views2.set(item.ObjectID, (views2.get(item.ObjectID) ?? 0) + 1);
    }
    requireValue(ids.every(function(id2) {
      return views2.get(id2) === 1;
    }), "PortalViewNotInList", "allowedViewIds");
  }
  const extension = new NativeJsonElement(current || "{}");
  requireValue(extension.valueKind === "Object", "InvalidPortalPermissionExtension", "Ext");
  const fields = [...extension.enumerateObject()];
  requireValue(new Set(fields.map(function(field) {
    return field.name;
  })).size === fields.length, "InvalidPortalPermissionExtension", "Ext");
  const views = new NativeJsonElement(JSON.stringify(ids));
  const previous = extension.tryGetProperty("views");
  if (previous && nativeJsonNodeDeepEquals(previous, views))
    return current;
  const retained3 = fields.filter(function(field) {
    return field.name !== "views";
  }).map(function(field) {
    return field.getRawName() + ":" + field.value.getRawText();
  });
  retained3.push('"views":' + views.getRawText());
  return "{" + retained3.join(",") + "}";
}
function prepareNativePortalGrantArguments(applicationId, grant, sources) {
  const { id: id2, type: type3, action, operationBits, allowedViewIds } = validateNativePortalGrantMutation(grant);
  const { portalId, grantId, groupId } = grant;
  const group = uniqueRow(rows2("Groups", sources.groups), function(row) {
    return row.ID === groupId;
  }, "Groups");
  requireValue(isCustomGroup(group), "PortalVirtualGroupReadOnly", "Groups");
  const { lists, dashboards } = readPortalSelection(sources.resources, id2);
  const selected2 = (type3 === 103 ? dashboards : lists).find(function(item) {
    return item.getProperty("id").getString() === id2;
  });
  const nativeType = selected2?.tryGetProperty("type")?.getRawText();
  requireValue(nativeType === String(type3) || nativeType === JSON.stringify(String(type3)), type3 === 103 ? "AppPortalDashboardNotAssociated" : "AppPortalListNotAssociated", type3 === 103 ? "Resources/dashboards" : "Resources/lists");
  const itemType = type3 === 103 ? 2 : 1;
  const associated = function(row) {
    return row.ID === grantId || sameResourceGroup(row, itemType, id2, groupId);
  };
  const approved = rows2("Permissions", sources.approved).filter(associated);
  const latest = rows2("Permissions", sources.latest).filter(associated);
  const target2 = { applicationId, portalId, section: "Permissions" };
  if (action === "create") {
    requireValue(approved.length === 0 && latest.length === 0, "AppPortalGrantAlreadyExists", "Permissions");
    return { ...target2, input: { Permissions: { Upserts: [{
      ID: grantId,
      ItemType: itemType,
      ItemID: id2,
      PermType: 3,
      PermObjID: groupId,
      Perm: operationBits,
      Ext: permissionExtension("", allowedViewIds, sources.objectIndex)
    }] } } };
  }
  requireValue(approved.length === 1 && latest.length === 1 && latest[0].ID === grantId && sameResourceGroup(latest[0], itemType, id2, groupId) && same28(approved[0], latest[0]), "PortalPermissionScopeChanged", "Permissions");
  if (action === "update") {
    const current = latest[0];
    const Perm = operationBits ?? current.Perm;
    const Ext = permissionExtension(current.Ext, allowedViewIds, sources.objectIndex);
    requireValue(current.Perm !== Perm || current.Ext !== Ext, "PortalSectionNoChange", "Permissions");
    return { ...target2, input: { Permissions: { Upserts: [{ ...current, Perm, Ext }] } } };
  }
  return { ...target2, input: { Permissions: { Deletes: [grantId] } } };
}
function preparePortalSectionArguments(applicationId, portalId, patch, approvedValue, latestValue, metadata2) {
  const { section, changes } = patch;
  assertJson(patch);
  const target2 = { applicationId, portalId };
  const scopedRows = function(name, match) {
    return [
      uniqueRow(rows2(name, approvedValue), match, name),
      uniqueRow(rows2(name, latestValue), match, name)
    ];
  };
  switch (section) {
    case "Groups": {
      exact(patch, ["section", "id", "changes"], [], section);
      exact(changes, [], ["Name", "Description"], section);
      requireValue((!Object.hasOwn(changes, "Name") || nonblank(changes.Name) && changes.Name.trim().toLowerCase() !== "all users") && (changes.Description === void 0 || changes.Description === null || typeof changes.Description === "string" && changes.Description.length <= 200), "InvalidPortalGroupChange", section);
      const id2 = int64(patch.id);
      const [approved, latest] = scopedRows(section, function(row) {
        return row.ID === id2;
      });
      requireValue(isCustomGroup(approved) && isCustomGroup(latest), "PortalVirtualGroupReadOnly", section);
      requireValue(approved.Code === latest.Code, "PortalSectionIdentityChanged", section);
      return { ...target2, section, input: { Groups: { Upserts: [merge2(approved, latest, changes, section)] } } };
    }
    case "Resources": {
      if (patch.type === "listforms") {
        exact(patch, ["section", "type", "listId", "changes"], [], section);
        exact(patch.changes, ["forms"], [], section);
        const { lists } = readPortalSelection(latestValue, patch.listId);
        requireValue(metadata2 && lists.some(function(item) {
          return item.getProperty("id").getString() === patch.listId && item.tryGetProperty("type")?.getRawText() === "1";
        }), "AppPortalListNotAssociated", section);
        const row = routeForms(rows2(section, approvedValue), rows2(section, latestValue), patch.listId, patch.changes.forms, metadata2);
        return { ...target2, section, input: { Resources: [row] } };
      }
      exact(patch, ["section", "category", "type", "changes"], [], section);
      if (patch.category === "portal" && patch.type === "menus" && "menus" in patch.changes) {
        exact(patch.changes, ["menus"], [], section);
        const { row, lists, dashboards } = readPortalSelection(latestValue, "");
        requireValue(row, "PortalResourceContentUnconfirmed", section);
        const menu = routeMenus(rows2(section, approvedValue), rows2(section, latestValue), [...lists, ...dashboards], patch.changes.menus);
        return { ...target2, section, input: { Resources: [menu] } };
      }
      if (patch.category === CustomPages.Category && patch.type === CustomPages.Config) {
        return { ...target2, section, input: { Resources: [prepareWelcomeText(approvedValue, latestValue, changes)] } };
      }
      const selection = portalResourceTarget(patch);
      if (selection) {
        requireValue(metadata2 && nullableText2(metadata2.Title), "PortalListMetadataRequired", "Resources");
        return { ...target2, section, input: { Resources: [prepareSelection(approvedValue, latestValue, selection, metadata2.Title)] } };
      }
      const { Title } = exact(changes, ["Title"], [], section);
      requireValue(patch.category === "portal" && ["resource", "menus"].includes(patch.type) && nullableText2(Title), "InvalidPortalResourceChange", section);
      const [approved, latest] = scopedRows(section, function(row) {
        return row.Category === patch.category && row.Type === patch.type;
      });
      requireValue(latest.Content !== null && new NativeJsonElement(latest.Content).valueKind === "Object", "PortalResourceContentUnconfirmed", section);
      return { ...target2, section, input: { Resources: [merge2(approved, latest, { Title }, section)] } };
    }
    case "Permissions": {
      exact(patch, ["section", "id", "listId", "groupId", "changes"], [], section);
      exact(changes, ["Perm"], [], section);
      const id2 = int64(patch.id), listId = int64(patch.listId), groupId = int64(patch.groupId);
      const [approved, latest] = scopedRows(section, function(row) {
        return row.ID === id2;
      });
      requireValue(latest.ItemType === 1 && latest.PermType === 3 && latest.ItemID === listId && latest.PermObjID === groupId && same28(approved, latest), "PortalPermissionScopeChanged", section);
      requireValue(validMask(latest.Perm) && validMask(changes.Perm) && changes.Perm > 0 && (changes.Perm & ~latest.Perm) === 0, "PortalPermissionReductionOnly", section);
      return { ...target2, section, input: { Permissions: { Upserts: [merge2(approved, latest, changes, section)] } } };
    }
    case "LoginAuths": {
      exact(patch, ["section", "id", "type", "changes"], [], section);
      exact(changes, [], ["DisplayName", "Description", "IsVisible", "SortOrder"], section);
      requireValue((!Object.hasOwn(changes, "DisplayName") || nullableText2(changes.DisplayName)) && (!Object.hasOwn(changes, "Description") || nullableText2(changes.Description)) && (!Object.hasOwn(changes, "IsVisible") || typeof changes.IsVisible === "boolean") && (!Object.hasOwn(changes, "SortOrder") || int32(changes.SortOrder)), "InvalidPortalLoginMethodChange", section);
      const id2 = int64(patch.id);
      const [approved, latest] = scopedRows(section, function(row) {
        return row.ID === id2;
      });
      requireValue(approved.Type === patch.type && latest.Type === patch.type && approved.Name === latest.Name, "PortalSectionIdentityChanged", section);
      return { ...target2, section, input: { LoginAuths: { Upserts: [merge2(approved, latest, changes, section)] } } };
    }
    default:
      throw new Error("UnsupportedPortalSection");
  }
}
function comparePortalSectionRows(request, value) {
  const match = function(section, expected, identity2) {
    const observed = rows2(section, value).filter(identity2);
    return observed.length === 1 && same28(observed[0], expected);
  };
  switch (request.section) {
    case "Groups": {
      const expected = request.input.Groups.Upserts[0];
      return match(request.section, expected, function(row) {
        return row.ID === expected.ID;
      });
    }
    case "Resources": {
      const expected = request.input.Resources[0];
      if (isLoginPageConfig(expected)) {
        const observed = rows2(request.section, value).filter(isLoginPageConfig);
        if (observed.length !== 1 || observed[0].Content === null)
          return false;
        const properties2 = loginPageConfigProperties(observed[0].Content);
        const actual = properties2.find(function(property) {
          return property.name === "WelcomeText";
        })?.value;
        const intended = loginPageConfigProperties(expected.Content).find(function(property) {
          return property.name === "WelcomeText";
        })?.value;
        return actual?.valueKind === "String" && actual.getString() === intended?.getString();
      }
      if ((isPortalSource(expected) || expected.Type === "menus" || expected.Type === "listforms") && expected.Content !== null) {
        const [observed, ...duplicates] = rows2(request.section, value).filter(function(row) {
          return row.Category === expected.Category && row.Type === expected.Type;
        });
        return !!observed && duplicates.length === 0 && observed.Content !== null && observed.Title === expected.Title && observed.Ext === expected.Ext && nativeJsonNodeDeepEquals(new NativeJsonElement(observed.Content), new NativeJsonElement(expected.Content));
      }
      return match(request.section, expected, function(row) {
        return row.Category === expected.Category && row.Type === expected.Type;
      });
    }
    case "Permissions": {
      const change = request.input.Permissions;
      if ("Deletes" in change) {
        const [id2] = change.Deletes;
        requireValue(change.Deletes.length === 1, "InvalidPortalPermissionDelete", "Permissions");
        int64(id2, "Permissions.Deletes");
        return rows2("Permissions", value).every(function(row) {
          return row.ID !== id2;
        });
      }
      const expected = change.Upserts[0];
      const observed = rows2(request.section, value).filter(function(row) {
        return row.ID === expected.ID || expected.PermType === 3 && sameResourceGroup(row, expected.ItemType, expected.ItemID, expected.PermObjID);
      });
      if (observed.length !== 1)
        return false;
      const actual = observed[0];
      if (!same28({ ...actual, Ext: expected.Ext }, expected))
        return false;
      return actual.Ext === expected.Ext || !!actual.Ext && !!expected.Ext && nativeJsonNodeDeepEquals(new NativeJsonElement(actual.Ext), new NativeJsonElement(expected.Ext));
    }
    case "LoginAuths": {
      const expected = request.input.LoginAuths.Upserts[0];
      return match(request.section, expected, function(row) {
        return row.ID === expected.ID;
      });
    }
  }
}

// dist/runtime/uat-service-portal.js
var infoFields = ["Name", "Domain", "Description", "Type", "IconUrl", "LogoUrl", "Settings", "Flag", "Status", "DefaultGroupId"];
var sameDomain = function(left, right) {
  return left.toLowerCase() === right.toLowerCase();
};
var matchesCreatedDomain = function(savedDomain, requestedPrefix) {
  return sameDomain(savedDomain, requestedPrefix) || sameDomain(savedDomain, "".concat(requestedPrefix, ".eportal.").concat(product.id, ".cn"));
};
var json21 = function(value) {
  assertJson(value);
  return value;
};
var nonblank2 = function(value) {
  return typeof value === "string" && value.trim().length > 0;
};
var nullableText3 = function(value) {
  return value === null || typeof value === "string";
};
var int322 = function(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
};
function portalIdentity(value) {
  requireValue(typeof value === "number" && Number.isSafeInteger(value) && value > 0, "InvalidPortalId", "portalId");
}
function portalSummaryRead(applicationId) {
  return deepFreeze({ tool: "appbuilder_portal_summary_get", arguments: { applicationId: int64(applicationId) } });
}
function portalInfoRead(applicationId) {
  return deepFreeze({ tool: "appbuilder_portal_section_get", arguments: { applicationId: int64(applicationId), section: "Info" } });
}
function portalSectionRead(applicationId, section) {
  requireValue(["Groups", "Resources", "Permissions", "LoginAuths"].includes(section), "UnsupportedPortalSection", "section");
  return deepFreeze({ tool: "appbuilder_portal_section_get", arguments: { applicationId: int64(applicationId), section } });
}
function portalDashboardRead(applicationId, componentId) {
  return deepFreeze({ tool: "appbuilder_component_get", arguments: { applicationId: int64(applicationId), componentType: "Dashboard", componentId: int64(componentId) } });
}
function portalGrantListRead(applicationId, listId) {
  return deepFreeze({ tool: "appbuilder_list_metadata_get", arguments: { applicationId: int64(applicationId), listId: int64(listId) } });
}
function portalDomainCheck(applicationId, domain, portalId) {
  if (portalId !== 0)
    portalIdentity(portalId);
  requireValue(typeof domain === "string" && /^[A-Za-z0-9][A-Za-z0-9-]{2,10}[A-Za-z0-9](?![\s\S])/.test(domain), "InvalidPortalPlatformDomain", "domain");
  return deepFreeze({ tool: "appbuilder_portal_domain_check", arguments: { applicationId: int64(applicationId), domain, portalId } });
}
function portalRequestHash(request) {
  return contentHash(json21(request));
}
function portalConnectionHash(connection3) {
  checkConnection(connection3);
  return contentHash(json21(connection3));
}
function parsePortalBody(response3) {
  const body = parseMcpBody(response3);
  const raw2 = response3.content?.find(function(part) {
    return part.type === "text";
  })?.text;
  if (raw2 !== void 0) {
    requireValue(nativeJsonNodeDeepEquals(new NativeJsonElement(raw2), new NativeJsonElement(JSON.stringify(body))), "PortalMcpContentPrecisionLoss", "content");
  }
  return object(body, "response");
}
function read2(connectionHash, request, observation) {
  requireValue(observation.connectionHash === connectionHash && observation.requestHash === portalRequestHash(request), "PortalReadBindingMismatch", request.tool);
  requireValue(!isMcpPermissionDenied(observation.response), "PermissionDenied", request.tool);
  return parsePortalBody(observation.response);
}
function requireDomainCheck(connectionHash, applicationId, domain, portalId, observation) {
  const result = read2(connectionHash, portalDomainCheck(applicationId, domain, portalId), observation);
  requireValue(result.Valid === true && result.ValidForCreation === (portalId === 0) && result.PortalId === portalId && typeof result.Domain === "string" && sameDomain(result.Domain, domain), "PortalDomainCheckNotConfirmed", "domain");
}
function decodeSummary(value) {
  const result = exact(value, ["ID", "Name", "Domain", "Url", "Type", "Status"], [], "Portal");
  const { ID, Name, Domain, Url, Type, Status } = result;
  portalIdentity(ID);
  requireValue(nonblank2(Name) && nonblank2(Domain) && nullableText3(Url) && int322(Type) && int322(Status), "InvalidPortalSummary", "Portal");
  return { ID, Name, Domain, Url, Type, Status };
}
function observePortalSummary(connection3, applicationId, observation) {
  return deepFreeze(decodeSummary(read2(portalConnectionHash(connection3), portalSummaryRead(applicationId), observation)));
}
function decodeInfo(connectionHash, applicationId, portalId, reads) {
  const summary2 = decodeSummary(read2(connectionHash, portalSummaryRead(applicationId), reads.summary));
  const result = read2(connectionHash, portalInfoRead(applicationId), reads.info);
  const sections = ["Groups", "Resources", "Permissions", "LoginAuths"];
  exact(result, ["Info"], sections, "section");
  requireValue(sections.every(function(section) {
    return result[section] == null;
  }), "UnexpectedPortalSection", "section");
  const info = exact(result.Info, infoFields, [], "Info");
  const { Name, Domain, Type, Status } = summary2;
  requireValue(summary2.ID === portalId && Name === info.Name && Domain === info.Domain && Type === info.Type && Status === info.Status, "PortalInfoTargetChanged", "Info");
  const { Description, IconUrl, LogoUrl, Flag } = info;
  requireValue(nullableText3(Description) && nullableText3(IconUrl) && nullableText3(LogoUrl) && nullableText3(info.Settings) && int322(Flag), "InvalidPortalInfo", "Info");
  const DefaultGroupId = info.DefaultGroupId === "0" ? "0" : int64(info.DefaultGroupId, "Info.DefaultGroupId");
  const Settings = info.Settings ?? "{}";
  requireValue(new NativeJsonElement(Settings).valueKind === "Object", "PortalSettingsObjectRequired", "Info.Settings");
  return { Name, Domain, Description, Type, IconUrl, LogoUrl, Settings, Flag, Status, DefaultGroupId };
}
function prepared(connectionHash, request) {
  return deepFreeze({ status: "OfflineHardValidated", connectionHash, request, requestHash: portalRequestHash(request) });
}
function validatePortalInitialize(input2) {
  exact(input2, ["applicationId", "name", "domain", "type"], ["description"], "initialize");
  requireValue(nonblank2(input2.name) && (!Object.hasOwn(input2, "description") || typeof input2.description === "string"), "InvalidPortalInitialize", "initialize");
  requireValue(input2.type === "1" || input2.type === "2" || input2.type === "3", "InvalidPortalType", "initialize.type");
  return int64(input2.applicationId);
}
function preparePortalInitialize(connection3, input2, domainCheck) {
  const connectionHash = portalConnectionHash(connection3);
  const applicationId = validatePortalInitialize(input2);
  requireDomainCheck(connectionHash, applicationId, input2.domain, 0, domainCheck);
  return prepared(connectionHash, { tool: "appbuilder_portal_create", arguments: structuredClone(input2) });
}
function parseEditableSettings(raw2) {
  const parsed = json21(JSON.parse(raw2));
  requireValue(nativeJsonNodeDeepEquals(new NativeJsonElement(raw2), new NativeJsonElement(JSON.stringify(parsed))), "PortalSettingsPrecisionLoss", "Info.Settings");
  return object(parsed, "Info.Settings");
}
function preparePortalInfoUpdate(connection3, input2, resources) {
  const connectionHash = portalConnectionHash(connection3);
  exact(input2, ["applicationId", "portalId", "approved", "latest", "patch"], ["domainCheck", "groups"], "update");
  portalIdentity(input2.portalId);
  const approved = decodeInfo(connectionHash, input2.applicationId, input2.portalId, input2.approved);
  const latest = decodeInfo(connectionHash, input2.applicationId, input2.portalId, input2.latest);
  const patch = structuredClone(input2.patch);
  exact(patch, [], ["Name", "Domain", "Description", "Settings", "Status", "DefaultGroupId"], "patch");
  if (Object.hasOwn(patch, "DefaultGroupId")) {
    const id2 = int64(patch.DefaultGroupId, "DefaultGroupId");
    requireValue(input2.groups, "PortalGroupReadRequired", "Groups");
    validateDefaultGroup(readSection(connectionHash, input2.applicationId, input2.portalId, "Groups", { summary: input2.latest.summary, section: input2.groups }), id2);
  }
  requireValue(!Object.hasOwn(patch, "Status") || patch.Status === 0 || patch.Status === 1, "InvalidPortalStatus", "patch.Status");
  json21(patch);
  const { Settings, ...basic } = patch;
  requireValue(Object.keys(patch).length > 0 && (!Object.hasOwn(basic, "Name") || nonblank2(basic.Name)) && (!Object.hasOwn(basic, "Domain") || nonblank2(basic.Domain)) && (!Object.hasOwn(basic, "Description") || nullableText3(basic.Description)), "InvalidPortalInfoPatch", "patch");
  verifyPortalBasicPatch({ ...approved, Settings: {} }, { ...latest, Settings: {} }, basic);
  if (basic.Domain !== void 0 && basic.Domain !== latest.Domain) {
    requireValue(input2.domainCheck !== void 0, "PortalDomainCheckRequired", "patch.Domain");
    requireDomainCheck(connectionHash, input2.applicationId, basic.Domain, input2.portalId, input2.domainCheck);
  }
  const info = { ...latest, ...basic };
  if (Settings !== void 0) {
    const next = preparePortalSettings({ ...approved, Settings: parseEditableSettings(approved.Settings) }, { ...latest, Settings: parseEditableSettings(latest.Settings) }, Settings, resources);
    const serialized = JSON.stringify(next.Settings);
    if (!nativeJsonNodeDeepEquals(new NativeJsonElement(latest.Settings), new NativeJsonElement(serialized)))
      info.Settings = serialized;
  }
  return prepared(connectionHash, { tool: "appbuilder_portal_section_write", arguments: { applicationId: input2.applicationId, portalId: input2.portalId, section: "Info", input: { Info: info } } });
}
function readSection(connectionHash, applicationId, portalId, section, sources) {
  const summary2 = decodeSummary(read2(connectionHash, portalSummaryRead(applicationId), sources.summary));
  requireValue(summary2.ID === portalId, "PortalSectionTargetChanged", section);
  const result = read2(connectionHash, portalSectionRead(applicationId, section), sources.section);
  requireValue(["Info", "Groups", "Resources", "Permissions", "LoginAuths"].every(function(name) {
    return name === section || result[name] == null;
  }), "UnexpectedPortalSectionRead", section);
  return result[section];
}
function previewPortalMenuAccess(connection3, preparation, observe3) {
  const args = preparation.request.arguments;
  if (!("section" in args) || args.section !== "Resources")
    return;
  const menu = args.input.Resources.find(function(row) {
    return row.Type === "menus" && row.Category === "portal";
  });
  if (!menu?.Content)
    return;
  const section = function(name) {
    return readSection(portalConnectionHash(connection3), args.applicationId, args.portalId, name, {
      summary: observe3(portalSummaryRead(args.applicationId)),
      section: observe3(portalSectionRead(args.applicationId, name))
    });
  };
  try {
    return portalMenuWarnings(menu.Content, section("Groups"), section("Permissions"));
  } catch {
    return [{ code: "PortalMenuAccessUnverified" }];
  }
}
function readDashboardMetadata(connectionHash, applicationId, id2, observation) {
  requireValue(observation, "PortalDashboardMetadataRequired", "Resources");
  const envelope = read2(connectionHash, portalDashboardRead(applicationId, id2), observation);
  requireValue(envelope.Status === 0, "AppPortalDashboardReadFailed", "dashboard");
  const metadata2 = object(envelope.Data, "dashboard/Data");
  requireValue(metadata2.ListID === applicationId && metadata2.LayoutID === id2 && (metadata2.Type === 103 || metadata2.Type === "103") && nonblank2(metadata2.Title), "AppPortalDashboardScopeMismatch", "dashboard");
  return metadata2;
}
function preparePortalSectionUpdate(connection3, input2) {
  const connectionHash = portalConnectionHash(connection3);
  exact(input2, ["applicationId", "portalId", "approved", "latest", "patch"], ["list", "dashboard"], "update");
  portalIdentity(input2.portalId);
  const { applicationId, portalId, patch, approved, latest } = input2;
  const target2 = portalResourceTarget(patch);
  let metadata2;
  if (target2?.type === 103) {
    metadata2 = readDashboardMetadata(connectionHash, applicationId, target2.id, input2.dashboard);
  } else if (target2) {
    const listId = target2.id;
    requireValue(input2.list, "PortalListMetadataRequired", "Resources");
    const envelope = read2(connectionHash, portalGrantListRead(applicationId, listId), input2.list);
    requireValue(envelope.Status === 0, "AppPortalListReadFailed", "list");
    metadata2 = object(envelope.Data, "list/Data");
    requireValue(metadata2.ListSetId === applicationId && metadata2.ListId === listId && metadata2.Type === target2.type && nullableText3(metadata2.Title), "AppPortalListScopeMismatch", "list");
  }
  const readBoundSection = function(sources) {
    return readSection(connectionHash, applicationId, portalId, patch.section, sources);
  };
  return prepared(connectionHash, {
    tool: "appbuilder_portal_section_write",
    arguments: preparePortalSectionArguments(applicationId, portalId, patch, readBoundSection(approved), readBoundSection(latest), metadata2)
  });
}
function prepareNativePortalGrantMutation(connection3, target2, grant, approved, latest) {
  const connectionHash = portalConnectionHash(connection3), { applicationId, appId: appId2 } = target2, { portalId } = grant;
  const { id: id2, type: type3 } = validateNativePortalGrantMutation(grant);
  let objectIndex;
  if (type3 === 103) {
    readDashboardMetadata(connectionHash, applicationId, id2, latest.dashboard);
  } else {
    requireValue(latest.list, "PortalListMetadataRequired", "Resources");
    const envelope = read2(connectionHash, portalGrantListRead(applicationId, id2), latest.list);
    requireValue(envelope.Status === 0, "AppPortalListReadFailed", "list");
    const metadata2 = object(envelope.Data, "list/Data");
    requireValue(metadata2.ListSetId === applicationId && metadata2.AppId === appId2 && metadata2.ListId === id2 && metadata2.Type === type3, "AppPortalListScopeMismatch", "list");
    objectIndex = metadata2.ObjectIndex;
  }
  const readBound = function(section, sources) {
    return readSection(connectionHash, applicationId, portalId, section, sources);
  };
  const args = prepareNativePortalGrantArguments(applicationId, grant, {
    objectIndex,
    groups: readBound("Groups", { summary: latest.summary, section: latest.groups }),
    resources: readBound("Resources", { summary: latest.summary, section: latest.resources }),
    approved: readBound("Permissions", approved),
    latest: readBound("Permissions", latest)
  });
  return prepared(connectionHash, { tool: "appbuilder_portal_section_write", arguments: args });
}
function actionScope(preparation, action) {
  const { request, requestHash, connectionHash } = preparation;
  sha256(connectionHash, "connectionHash");
  const actionRef = text(action.actionRef, "actionRef");
  requireValue(requestHash === portalRequestHash(request) && requestHash === action.requestHash && connectionHash === action.connectionHash, "PortalWriteBindingMismatch", "action");
  return { applicationId: request.arguments.applicationId, actionRef, connectionHash, requestHash, automaticReadback: false, automaticReplay: false };
}
function observeUnknownPortalWrite(preparation, action) {
  return deepFreeze({ ...actionScope(preparation, action), status: "Unknown" });
}
function observePortalWrite(preparation, action, observation) {
  const { request } = preparation;
  const scope2 = actionScope(preparation, action);
  requireValue(scope2.requestHash === observation.requestHash && scope2.connectionHash === observation.connectionHash && scope2.actionRef === observation.actionRef, "PortalWriteBindingMismatch", "observation");
  if (isMcpPermissionDenied(observation.response))
    return deepFreeze({ ...scope2, status: "PermissionDenied" });
  const unknown2 = function() {
    return observeUnknownPortalWrite(preparation, action);
  };
  try {
    const body = parsePortalBody(observation.response);
    if (request.tool === "appbuilder_portal_section_write" && body.Status === "Saved" && body.Section === request.arguments.section && body.PortalId === request.arguments.portalId)
      return deepFreeze({ ...scope2, status: "Saved", portalId: request.arguments.portalId, section: request.arguments.section });
    if (request.tool === "appbuilder_portal_create" && body.Status === "Created") {
      const portal = decodeSummary(body.Portal);
      if (portal.Name === request.arguments.name && matchesCreatedDomain(portal.Domain, request.arguments.domain) && portal.Type === Number(request.arguments.type))
        return deepFreeze({ ...scope2, status: "Created", portal, portalUserListId: null });
    }
  } catch {
    return unknown2();
  }
  return unknown2();
}
function comparePortalWriteReadback(preparation, outcome, reads) {
  const scope2 = actionScope(preparation, outcome);
  const { request } = preparation;
  requireValue(outcome.applicationId === scope2.applicationId && (outcome.status === "Unknown" || outcome.status === "Saved" && request.tool === "appbuilder_portal_section_write" && outcome.portalId === request.arguments.portalId && outcome.section === request.arguments.section), "PortalUnknownReadbackMismatch", "action");
  if (request.tool === "appbuilder_portal_create") {
    const portal = decodeSummary(read2(scope2.connectionHash, portalSummaryRead(scope2.applicationId), reads.summary));
    return deepFreeze({ ...scope2, status: "ObservedOnly", portal, matchingNameAndDomain: portal.Name === request.arguments.name && matchesCreatedDomain(portal.Domain, request.arguments.domain), matchingType: portal.Type === Number(request.arguments.type), portalUserListId: null });
  }
  const target2 = request.arguments;
  requireValue(reads.section, "PortalReadbackSectionRequired", target2.section);
  let matched;
  if (target2.section === "Info") {
    const expected = target2.input.Info;
    const actual = decodeInfo(scope2.connectionHash, scope2.applicationId, target2.portalId, { summary: reads.summary, info: reads.section });
    matched = infoFields.every(function(name) {
      return name === "Domain" ? sameDomain(actual.Domain, expected.Domain) : name === "Settings" ? nativeJsonNodeDeepEquals(new NativeJsonElement(actual.Settings), new NativeJsonElement(expected.Settings)) : actual[name] === expected[name];
    });
  } else {
    matched = comparePortalSectionRows(target2, readSection(scope2.connectionHash, scope2.applicationId, target2.portalId, target2.section, { summary: reads.summary, section: reads.section }));
  }
  return deepFreeze({
    ...scope2,
    status: matched ? "MatchesVisibleProjection" : "Mismatch",
    portalId: target2.portalId,
    section: target2.section
  });
}

// dist/runtime/native-app.js
deepFreeze(native_app_generated_default);
var json22 = function(value) {
  assertJson(value);
  return value;
};
function permittedScopes3(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes) && allowedScopes.every(function(scope2) {
    return typeof scope2 === "string";
  }), "AppAllowedScopesRequired", "allowedScopes");
  const scopes = deepFreeze([...allowedScopes]);
  normalizedScopes(scopes);
  return scopes;
}
async function appResources(resourceCatalog, category2, allowedScopes, signal) {
  const scopes = permittedScopes3(allowedScopes, signal), source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
  if (category2 === "Css")
    return [];
  requireValue(Object.hasOwn(APP_SCHEMA_PATHS, category2), "AppResourcesNotFrozen", "category");
  const { relativePath, content, contentHash: contentHash2, kind } = await source3.read(APP_SCHEMA_PATHS[category2], scopes, signal);
  requireValue(kind === "Schema", "AppSchemaSourceMismatch", relativePath);
  return deepFreeze([{ relativePath, content, contentHash: contentHash2, kind }]);
}
function appWorkspace(reads, referenceApplicationId, workspaceId, title) {
  const withReference = referenceApplicationId !== void 0;
  exact(reads, ["workspaces", "applications", ...withReference ? ["application"] : []], [], "reads");
  text(workspaceId, "workspaceId");
  const workspaces = object(parseMcpBody(reads.workspaces), "workspaces"), applications = object(parseMcpBody(reads.applications), "applications");
  requireValue(workspaces.Status === 0 && Array.isArray(workspaces.Data) && applications.Status === 0 && Array.isArray(applications.Data), "WrongAppWorkspace", "reads");
  if (withReference) {
    int64(referenceApplicationId);
    const app = object(parseMcpBody(reads.application), "application"), data3 = object(app.Data, "Data");
    requireValue(app.Status === 0 && data3.ID === referenceApplicationId && data3.WorkspaceID === workspaceId, "WrongAppWorkspace", "reads.application");
  }
  const matches = workspaces.Data.map(function(v) {
    return object(v, "workspace");
  }).filter(function(v) {
    return v.ID === workspaceId;
  });
  requireValue(matches.length === 1, "AppWorkspacePermissionUnconfirmed", "workspace");
  const permission = matches[0].Perm;
  requireValue(!Object.hasOwn(matches[0], "Perm") || permission === 2 || permission === 4, "AppWorkspacePermissionUnconfirmed", "workspace.Perm");
  requireValue(!applications.Data.some(function(v) {
    const item = object(v, "application");
    return String(item.Title).trim().toLowerCase() === title.trim().toLowerCase();
  }), "DedicatedAppAlreadyExists", "applications");
  const evidence = {
    workspaceId,
    ...permission === 2 || permission === 4 ? { permission } : {},
    readHash: contentHash(json22(reads))
  };
  return deepFreeze(withReference ? { ...evidence, referenceApplicationId, source: "McpWorkspaceAndApplicationRead" } : { ...evidence, source: "McpWorkspaceRead" });
}
function analyzeAppSaveResponse(response3, operation4, expectedApplicationId) {
  requireValue(["Create", "Update"].includes(operation4), "AppOperationOutsideScope", "operation");
  let body;
  try {
    body = object(parseMcpBody({ ...response3, isError: false }), "response");
  } catch {
    return deepFreeze({ status: "Unknown", formalIdentity: null, applicationIdObservation: null, automaticReadback: false, automaticReplay: false, error: "InvalidAppMcpContent" });
  }
  const candidate3 = typeof body.Data === "string" && /^[1-9][0-9]*$/.test(body.Data) ? body.Data : null;
  if (candidate3) {
    try {
      int64(candidate3);
    } catch {
      return deepFreeze({ status: "Unknown", formalIdentity: null, applicationIdObservation: null, automaticReadback: false, automaticReplay: false, error: "InvalidAppIdObservation" });
    }
  }
  const acknowledged = response3.isError !== true && body.Status === 0 && candidate3 !== null && (operation4 === "Create" || candidate3 === expectedApplicationId);
  return deepFreeze({
    status: "Unknown",
    formalIdentity: null,
    applicationIdObservation: acknowledged ? candidate3 : null,
    actualStatus: typeof body.Status === "number" || typeof body.Status === "string" ? body.Status : null,
    automaticReadback: false,
    automaticReplay: false,
    error: acknowledged ? "AppCreateResponseContextRequired" : "AppSaveNotConfirmed"
  });
}
var NativeAppAdapter = class {
  logger;
  connection;
  publication;
  constructor(connection3, logger, pluginRelease) {
    this.logger = logger;
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && isAtomicNativeConnection(connection3), "AppAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    if (pluginRelease?.appEnvironment) {
      const publication2 = captureAppPluginPublication(pluginRelease);
      requireValue(publication2.environment === connection3.environment && publication2.endpoint === connection3.endpoint && publication2.host === connection3.host, "AppPublicationBindingMismatch", "connection/publication");
      this.publication = publication2;
    }
    Object.defineProperty(this, "connection", { writable: false, configurable: false });
    Object.defineProperty(this, "publication", { value: this.publication, enumerable: true, writable: false, configurable: false });
  }
  capabilities() {
    return deepFreeze({
      object: "app",
      prepareCreate: true,
      prepareSettings: ["Info", "Appearance/header-navigation", "Appearance/custom-colors-fonts", "Appearance/global-colors-fonts", "Menus/numeric-components-classes", "Menus/icons-display-names", "Menus/process-items", "Menus/remove-items", "Menus/remove-empty-groups", "Css", "Theme/master", "Group", "Metadata", "Tag"],
      nativeCreate: false,
      nativeUpdate: false,
      identityRules: "UserConfirmedPluginPublication",
      formalIdentity: this.publication ? "BoundResponseAnalysis" : "PublicationAndActionContextRequired",
      nativeBlockers: ["LocalFacadeRequiresOriginalAppStoreAdapter"],
      issueId: native_app_generated_default.safety.issueId,
      groupMembers: false,
      permissions: false,
      connection: false,
      credential: false,
      controlThemeCreate: false,
      appearanceCollectionAssembly: true,
      publication: false,
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      storeIntegration: "OriginalLocalStepStoreViaNativeAppStoreAdapter",
      fullAppScheduling: "T27"
    });
  }
  async observe(category2, build, check2) {
    const start = performance.now();
    this.logger?.log({ level: "INFO", event: "stage.started", component: "Runtime", phase: "prepare", details: { category: category2 } });
    try {
      check2();
      const prepared2 = await build();
      check2();
      this.logger?.log({ level: "INFO", event: "stage.finished", component: "Runtime", phase: "prepare", status: "OfflineHardValidated", details: {
        category: category2,
        durationMs: performance.now() - start,
        modelCalls: 0,
        toolCalls: 0,
        nativeSubmit: false
      } });
      return prepared2;
    } catch (error2) {
      this.logger?.log({ level: "ERROR", event: "stage.finished", component: "Runtime", phase: "prepare", status: "Failed", details: {
        category: category2,
        durationMs: performance.now() - start,
        modelCalls: 0,
        toolCalls: 0,
        errorCode: error2 instanceof ProtocolError ? error2.code : "AppPreparationFailed"
      } });
      throw error2;
    }
  }
  async prepareCreate(resourceCatalog, reads, input2, allowedScopes, signal) {
    const { check: check2 } = captureCatalogLock(resourceCatalog, "AppResourcesNotFrozen", signal), fixed = deepFreeze(structuredClone({ reads, input: input2 }));
    exact(fixed.input, ["info"], ["referenceApplicationId"], "input");
    return this.observe("Create", async function() {
      const workspace = appWorkspace(fixed.reads, fixed.input.referenceApplicationId, fixed.input.info.WorkspaceID, fixed.input.info.Title);
      const resources = await appResources(resourceCatalog, "Info", allowedScopes, signal);
      check2();
      const prepared2 = prepareAppCreate({ workspace, info: fixed.input.info, resources });
      encodeApp(prepared2);
      return prepared2;
    }, check2);
  }
  async prepareSettings(resourceCatalog, input2, allowedScopes, signal) {
    const { check: check2 } = captureCatalogLock(resourceCatalog, "AppResourcesNotFrozen", signal), fixed = deepFreeze(structuredClone(input2));
    return this.observe(fixed.category, async function() {
      validateAppAppearanceGuidSource(fixed);
      const resources = await appResources(resourceCatalog, fixed.category, allowedScopes, signal);
      check2();
      const prepared2 = prepareAppSettings({ ...fixed, resources });
      encodeApp(prepared2, fixed.baseline);
      return prepared2;
    }, check2);
  }
  async prepareResources(resourceCatalog, input2, baseline, allowedScopes, signal, writeMode = "FullBatch") {
    const { check: check2 } = captureCatalogLock(resourceCatalog, "AppResourcesNotFrozen", signal), fixed = deepFreeze(structuredClone({ input: input2, baseline }));
    return this.observe(fixed.input.category, async function() {
      const resources = await appResources(resourceCatalog, fixed.input.category, allowedScopes, signal);
      check2();
      const prepared2 = prepareAppResources({ ...fixed.input, resources });
      encodeAppResources(prepared2, fixed.baseline, writeMode);
      return prepared2;
    }, check2);
  }
  async preparePortalSettings(resourceCatalog, input2, allowedScopes, signal) {
    var _this = this;
    const fixed = deepFreeze(structuredClone(input2)), scopes = permittedScopes3(allowedScopes, signal);
    const binding = captureCatalogLock(resourceCatalog, "PortalCatalogEntryChanged", signal);
    return this.observe("PortalSettings", async function() {
      const resources = await _this.readPortalSchemas(resourceCatalog, scopes, signal);
      return preparePortalSettings(fixed.approved, fixed.latest, fixed.patch, resources);
    }, binding.check);
  }
  async preparePortalInfo(resourceCatalog, input2, allowedScopes, signal) {
    var _this = this;
    const fixed = deepFreeze(structuredClone(input2)), scopes = permittedScopes3(allowedScopes, signal);
    const binding = captureCatalogLock(resourceCatalog, "PortalCatalogEntryChanged", signal);
    return this.observe("PortalInfo", async function() {
      const resources = Object.hasOwn(fixed.patch, "Settings") ? await _this.readPortalSchemas(resourceCatalog, scopes, signal) : [];
      binding.check();
      return preparePortalInfoUpdate(_this.connection, fixed, resources);
    }, binding.check);
  }
  async readPortalSchemas(resourceCatalog, scopes, signal) {
    const source3 = await openCurrentResourceAuthority(resourceCatalog, signal);
    const resources = [];
    for (const path of PORTAL_SETTINGS_RESOURCE_PATHS) {
      const document = await source3.read(path, scopes, signal);
      requireValue(document.kind === "Schema", "PortalSchemaSourceMismatch", path);
      resources.push({ relativePath: path, content: document.content, contentHash: document.contentHash, kind: "Schema" });
    }
    return resources;
  }
  requirePublication() {
    requireValue(this.publication, "AppPublicationRequired", "pluginRelease");
    return this.publication;
  }
  async prepareCreateContext(resourceCatalog, reads, input2, allowedScopes, signal) {
    const publication2 = this.requirePublication(), scopes = permittedScopes3(allowedScopes, signal);
    const { check: check2, release: resourceRelease } = captureCatalogLock(resourceCatalog, "AppResourcesNotFrozen", signal);
    const preparation = deepFreeze(structuredClone({ reads, input: input2 }));
    const candidate3 = await this.prepareCreate(resourceCatalog, preparation.reads, preparation.input, scopes, signal);
    check2();
    const request = encodeApp(candidate3), requestHash = contentHash(request);
    const material2 = {
      kind: "AppCreatePreparationContext",
      formatVersion: "1.0",
      connection: this.connection,
      publication: publication2,
      resourceRelease,
      preparation,
      candidate: candidate3,
      request,
      requestHash
    };
    return deepFreeze(structuredClone({ ...material2, contextHash: contentHash(json22(material2)) }));
  }
  validateCreateContext(context2, allowedScopes, signal) {
    const publication2 = this.requirePublication(), scopes = permittedScopes3(allowedScopes, signal);
    assertJson(context2);
    requireValue(scopeAllows(APP_SCHEMA_PATHS.Info, normalizedScopes(scopes)), "ResourceScopeDenied", APP_SCHEMA_PATHS.Info);
    exact(context2, ["kind", "formatVersion", "connection", "publication", "resourceRelease", "preparation", "candidate", "request", "requestHash", "contextHash"], [], "context");
    assertResourceReleaseIdentity(context2.resourceRelease);
    const { contextHash, ...material2 } = context2;
    requireValue(context2.kind === "AppCreatePreparationContext" && context2.formatVersion === "1.0" && same26(context2.connection, this.connection) && same26(context2.publication, publication2) && sha256(contextHash) === contentHash(json22(material2)), "AppCreateContextMismatch", "publication/connection/hash");
    exact(context2.preparation, ["reads", "input"], [], "preparation");
    const input2 = context2.preparation.input;
    exact(input2, ["info"], ["referenceApplicationId"], "input");
    requireValue(context2.candidate.resources.length === 1, "AppCreateContextMismatch", "resources");
    exact(context2.candidate.resources[0], ["relativePath", "kind", "contentHash", "content"], [], "resource");
    const workspace = appWorkspace(context2.preparation.reads, input2.referenceApplicationId, input2.info.WorkspaceID, input2.info.Title);
    const candidate3 = prepareAppCreate({ workspace, info: input2.info, resources: context2.candidate.resources }), request = encodeApp(candidate3);
    requireValue(same26(context2.candidate, candidate3) && same26(context2.request, request) && sha256(context2.requestHash) === contentHash(request), "AppCreateContextMismatch", "candidate/request");
    signal?.throwIfAborted();
  }
  /** Explicit pre-submit restart against the original publication and resource release; never a business readback. */
  async restoreCreateContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = permittedScopes3(allowedScopes, signal), fixed = deepFreeze(structuredClone(context2));
    this.validateCreateContext(fixed, scopes, signal);
    const { check: check2 } = captureCatalogLock(resourceCatalog, "AppResourcesNotFrozen", signal);
    requireValue(same26(resourceCatalog.lock, fixed.resourceRelease), "AppCreateContextMismatch", "resourceRelease");
    const resources = await appResources(resourceCatalog, "Info", scopes, signal);
    check2();
    requireValue(same26(resources, fixed.candidate.resources), "AppCreateContextMismatch", "resources");
    return fixed;
  }
  validateCreateAction(action, context2) {
    exact(action, ["actionRef", "requestHash", "connection"], [], "action");
    text(action.actionRef, "actionRef");
    checkConnection(action.connection);
    requireValue(sha256(action.requestHash) === context2.requestHash && same26(action.connection, context2.connection), "AppCreateActionMismatch", "action");
  }
  bindCreateResponseContext(context2, action, allowedScopes, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ context: context2, action }));
    this.validateCreateContext(fixed.context, allowedScopes, signal);
    this.validateCreateAction(fixed.action, fixed.context);
    const material2 = { kind: "AppCreateResponseContext", formatVersion: "1.0", preparation: fixed.context, action: fixed.action };
    return deepFreeze({ ...material2, contextHash: contentHash(json22(material2)) });
  }
  /** Analyze only the supplied response, with the original action provided independently. Does not update a Store. */
  analyzeCreateResponse(context2, originalAction, response3, allowedScopes, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ context: context2, originalAction, response: response3 }));
    assertJson(fixed.context);
    exact(fixed.context, ["kind", "formatVersion", "preparation", "action", "contextHash"], [], "responseContext");
    const { contextHash, ...material2 } = fixed.context;
    requireValue(fixed.context.kind === "AppCreateResponseContext" && fixed.context.formatVersion === "1.0" && sha256(contextHash) === contentHash(json22(material2)), "AppCreateContextMismatch", "responseContext");
    this.validateCreateContext(fixed.context.preparation, allowedScopes, signal);
    this.validateCreateAction(fixed.originalAction, fixed.context.preparation);
    requireValue(same26(fixed.context.action, fixed.originalAction), "AppCreateActionMismatch", "originalAction");
    requireValue(fixed.response.isError === void 0 || typeof fixed.response.isError === "boolean", "InvalidAppMcpContent", "isError");
    const observation = analyzeAppSaveResponse(fixed.response, "Create");
    const applicationId = observation.applicationIdObservation;
    let identity2 = null;
    if (applicationId)
      identity2 = {
        applicationId,
        listSetId: applicationId,
        appId: this.requirePublication().parameters.appId,
        workspaceId: fixed.context.preparation.candidate.workspaceId,
        actionRef: fixed.originalAction.actionRef,
        requestHash: fixed.originalAction.requestHash,
        proof: "AppReceiptConfirmed"
      };
    signal?.throwIfAborted();
    const analysis = {
      status: identity2 ? "Succeeded" : "Unknown",
      formalIdentity: identity2,
      responseHash: contentHash(json22(fixed.response)),
      publication: this.requirePublication(),
      action: fixed.originalAction,
      actualStatus: "actualStatus" in observation ? observation.actualStatus : null,
      error: identity2 ? null : observation.error,
      proof: "BoundResponseAnalysis",
      nativeSubmit: false,
      automaticReadback: false,
      automaticReplay: false
    };
    return deepFreeze(analysis);
  }
  submitHandoff() {
    requireValue(false, "AppNativeCreateUnavailable", "AppRootStore/nativeSaveEvidence");
  }
};

// dist/runtime/app-plan.js
var categories = ["Permissions", "Samples", "Publication", "Deployment", "Connection", "Runtime"];
function appExecutionPlanHash(input2, plan2) {
  return contentHash(asJson3({ input: input2, mode: plan2.mode, components: plan2.components }));
}
function validateAppExecutionPlan(input2, plan2) {
  exact(plan2, ["mode", "approval", "components"], [], "execution");
  exact(plan2.approval, ["reference", "planHash"], [], "approval");
  text(plan2.approval.reference, "approval.reference");
  sha256(plan2.approval.planHash);
  requireValue(plan2.mode === "LocalIntegration" && Array.isArray(plan2.components) && plan2.components.length > 0, "AppExecutionOutsideScope", "execution");
  requireValue(same26(plan2.components.map(function(c) {
    return c.stepKey;
  }), input2.components.map(function(c) {
    return c.stepKey;
  })), "AppComponentPlanMismatch", "components");
  const runIds = /* @__PURE__ */ new Set();
  for (const c of plan2.components) {
    exact(c, ["stepKey", "dependencyStepKeys", "references", "manual"], ["child"], "component");
    text(c.stepKey, "stepKey");
    requireValue(Array.isArray(c.dependencyStepKeys) && Array.isArray(c.references) && Array.isArray(c.manual), "InvalidAppDependencies", c.stepKey);
    for (const key of c.dependencyStepKeys)
      text(key, "dependency");
    const base3 = input2.components.find(function(b) {
      return b.stepKey === c.stepKey;
    });
    if (c.child) {
      exact(c.child, ["identity", "steps", "mode"], [], "child");
      checkIdentity(c.child.identity);
      requireValue(["Execute", "EvidenceOnly"].includes(c.child.mode) && c.child.identity.planRef === base3.childPlanRef && !runIds.has(c.child.identity.runId) && Array.isArray(c.child.steps) && c.child.steps.length > 0, "AppChildPlanMismatch", c.stepKey);
      runIds.add(c.child.identity.runId);
      const keys2 = /* @__PURE__ */ new Set();
      for (const s of c.child.steps) {
        exact(s, ["definition", "submittedSchemaHash"], [], "step");
        checkDefinition(s.definition);
        sha256(s.submittedSchemaHash);
        const target2 = s.definition.target;
        const appCreate = s.definition.objectKind === "AppRoot" && s.definition.operation === "Create";
        requireValue(input2.app && (appCreate || target2.applicationId === input2.app.applicationId) && (!("kind" in target2) || target2.workspaceId === input2.app.workspaceId && (!("appId" in target2) || target2.appId === input2.app.appId)) && !keys2.has(s.definition.stepKey), "AppChildOwnerMismatch", c.stepKey);
        keys2.add(s.definition.stepKey);
      }
      requireValue(c.child.steps.some(function(s) {
        return s.definition.objectKind === base3.objectKind;
      }), "AppChildKindMismatch", c.stepKey);
      topologicalOrder([...keys2], c.child.steps.flatMap(function(s) {
        return s.definition.dependencyStepKeys.map(function(dependency) {
          return { node: s.definition.stepKey, dependency };
        });
      }));
      if (base3.objectKind === "BasicList")
        for (const kind of ["BasicList", "Fields", "Form", "View", "FormDisplay"])
          requireValue(c.child.steps.some(function(s) {
            return s.definition.objectKind === kind;
          }), "AppRequiredListBehaviorMissing", kind);
    }
    const refs = /* @__PURE__ */ new Set();
    for (const ref of c.references) {
      exact(ref, ["componentKey", "stepKey", "sourceSchemaHash", "expectedIds"], [], "reference");
      text(ref.stepKey, "reference.stepKey");
      sha256(ref.sourceSchemaHash);
      const source3 = plan2.components.find(function(s) {
        return s.stepKey === ref.componentKey;
      })?.child?.steps.find(function(s) {
        return s.definition.stepKey === ref.stepKey;
      });
      const key = ref.componentKey + ":" + ref.stepKey;
      requireValue(c.dependencyStepKeys.includes(ref.componentKey) && source3 && source3.submittedSchemaHash === ref.sourceSchemaHash && !refs.has(key) && Array.isArray(ref.expectedIds) && ref.expectedIds.length > 0, "AppReferencePlanMismatch", key);
      for (const id2 of ref.expectedIds)
        int64(id2);
      requireValue(new Set(ref.expectedIds).size === ref.expectedIds.length, "DuplicateAppReferenceId", key);
      refs.add(key);
    }
    const manualKeys = /* @__PURE__ */ new Set();
    for (const m of c.manual) {
      exact(m, ["key", "category"], [], "manual");
      text(m.key, "manual.key");
      requireValue(categories.includes(m.category) && !manualKeys.has(m.key), "InvalidAppManualRequirement", m.key);
      manualKeys.add(m.key);
    }
  }
  requireValue(plan2.approval.planHash === appExecutionPlanHash(input2, plan2), "AppApprovalHashMismatch", "planHash");
  const order = topologicalOrder(plan2.components.map(function(c) {
    return c.stepKey;
  }), plan2.components.flatMap(function(c) {
    return c.dependencyStepKeys.map(function(dependency) {
      return { node: c.stepKey, dependency };
    });
  }));
  const dependsOn2 = function(key, dependency) {
    return plan2.components.find(function(c) {
      return c.stepKey === key;
    }).dependencyStepKeys.some(function(d) {
      return d === dependency || dependsOn2(d, dependency);
    });
  };
  for (const [index, c] of plan2.components.entries())
    for (const other of plan2.components.slice(index + 1)) {
      const left = c.child, right = other.child;
      if (!left || !right)
        continue;
      const shared = left.steps.some(function(s) {
        return right.steps.some(function(o) {
          return targetKey({ identity: left.identity }, s) === targetKey({ identity: right.identity }, o);
        });
      });
      requireValue(!shared || dependsOn2(c.stepKey, other.stepKey) || dependsOn2(other.stepKey, c.stepKey), "AppSharedTargetDependencyRequired", c.stepKey);
    }
  return order;
}
function validateAppManualAcknowledgements(input2, plan2, acknowledgements) {
  requireValue(Array.isArray(acknowledgements), "InvalidAppManualAcknowledgements", "manual");
  const keys2 = /* @__PURE__ */ new Set();
  for (const a of acknowledgements) {
    exact(a, ["componentKey", "key", "category", "planHash", "applicationId", "source", "status", "reference"], [], "acknowledgement");
    text(a.reference, "acknowledgement.reference");
    const requirement = plan2.components.find(function(c) {
      return c.stepKey === a.componentKey;
    })?.manual.find(function(m) {
      return m.key === a.key;
    }), key = a.componentKey + ":" + a.key;
    requireValue(requirement?.category === a.category && a.planHash === plan2.approval.planHash && input2.app?.applicationId === a.applicationId && a.source === "LocalSimulation" && ["Acknowledged", "Unknown", "Failed", "Cancelled"].includes(a.status) && !keys2.has(key), "AppManualBindingMismatch", key);
    keys2.add(key);
  }
}
function captureAppManualAcknowledgements(input2, plan2, acknowledgements) {
  const fixed = structuredClone(acknowledgements);
  validateAppManualAcknowledgements(input2, plan2, fixed);
  return deepFreeze(fixed);
}
function validateAppChildConnection(plan2, connection3) {
  for (const c of plan2.components)
    if (c.child)
      requireValue(same26(connectionOf(c.child.identity), connection3), "AppChildConnectionMismatch", c.stepKey);
}

// dist/runtime/app-coordinator.js
var nativeIssues = {
  BasicList: "AUTO-007",
  DocumentLibrary: "AUTO-010",
  WorkflowBundle: "AUTO-006",
  ListWorkflowBundle: "AUTO-006",
  Workflow: "AUTO-002",
  ScheduledWorkflow: "AUTO-011",
  FormReport: "AUTO-014",
  DataReport: "AUTO-016",
  DashboardPage: "AUTO-017",
  Agent: "AUTO-019",
  AIAgent: "AUTO-019",
  Copilot: "AUTO-019",
  Dashboard: "AUTO-017",
  Knowledge: "AUTO-022",
  CustomService: "AUTO-022",
  Portal: "AUTO-024"
};
var executableKinds = ["Fields", "View", "Form", "FormDisplay", "ListInfo", "Notification", "PublicForm"];
function executableStep(step) {
  if (executableKinds.includes(step.definition.objectKind))
    return true;
  const { objectKind, operation: operation4, target: target2 } = step.definition, request = currentAttempt(step).prepared?.request;
  if (!request || !same26(request.candidate.input.target, target2) || request.candidate.input.objectKind !== objectKind || request.candidate.input.operation !== operation4)
    return false;
  if (objectKind === "ListWorkflowBundle")
    return operation4 === "Update" || operation4 === "Create";
  if (operation4 !== "Update")
    return false;
  return ["AppRoot", "AppResource", "DocumentLibrary", "FormReport", "DataReport", "Dashboard", "AIAgent", "Copilot"].includes(objectKind) || objectKind === "Workflow" && "workflowType" in target2 && [2, 3].includes(target2.workflowType);
}
var AppCoordinator = class {
  store;
  connection;
  input;
  execution;
  advancing = false;
  order;
  constructor(store, connection3, input2, execution) {
    this.store = store;
    this.connection = connection3;
    checkConnection(connection3);
    exact(input2, ["planRef", "workspace", "components"], ["app"], "appPlan");
    text(input2.planRef, "planRef");
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "AppAdapterBindingMismatch", "connection");
    validateAppWorkspace(input2.workspace);
    requireValue(Array.isArray(input2.components), "InvalidAppComponents", "components");
    const keys2 = /* @__PURE__ */ new Set();
    for (const component of input2.components) {
      exact(component, ["stepKey", "objectKind", "childPlanRef"], [], "component");
      text(component.stepKey, "stepKey");
      text(component.objectKind, "objectKind");
      text(component.childPlanRef, "childPlanRef");
      requireValue(!keys2.has(component.stepKey), "DuplicateAppComponentStep", "stepKey");
      keys2.add(component.stepKey);
    }
    if (input2.app) {
      validateAppIdentity(input2.app);
      requireValue(input2.app.workspaceId === input2.workspace.workspaceId, "WrongAppWorkspace", "app");
    }
    this.input = deepFreeze(structuredClone(input2));
    this.connection = deepFreeze(structuredClone(connection3));
    this.order = execution ? validateAppExecutionPlan(this.input, execution) : [];
    if (execution) {
      validateAppChildConnection(execution, this.connection);
      this.execution = deepFreeze(structuredClone(execution));
    }
  }
  summary() {
    return {
      status: this.input.app ? "Ready" : "WaitingIdentity",
      app: this.input.app ?? null,
      components: this.input.components,
      nativeAppCreate: false,
      fullAppScheduling: false,
      blockedIssue: this.input.app ? null : "AUTO-008"
    };
  }
  async componentResult(stepKey, runId2, childStepKey, attempt) {
    requireValue(this.input.app, "AppIdentityUnconfirmed", "app");
    const component = this.input.components.find(function(c) {
      return c.stepKey === stepKey;
    });
    requireValue(component, "UnknownAppComponentStep", "stepKey");
    const child3 = this.execution?.components.find(function(c) {
      return c.stepKey === stepKey;
    })?.child;
    if (this.execution)
      requireValue(child3 && child3.identity.runId === runId2, "AppChildRunDrift", stepKey);
    const run = child3 ? await this.store.loadRetainedRun(runId2) : await this.store.loadRun(runId2);
    if (child3)
      this.checkChild(stepKey, child3, run);
    const step = run.steps.find(function(s) {
      return s.definition.stepKey === childStepKey;
    }), state2 = step && currentAttempt(step);
    const submission = confirmedSubmission(run, childStepKey, attempt);
    requireValue(same26(connectionOf(run.identity), this.connection) && run.identity.planRef === component.childPlanRef && step && state2?.attempt === attempt && (step.definition.target.applicationId === this.input.app.applicationId || step.definition.objectKind === "AppRoot" && step.definition.operation === "Create" && same26(submission?.confirmedIds ?? [], [this.input.app.applicationId])) && (!("kind" in step.definition.target) || step.definition.target.workspaceId === this.input.app.workspaceId && (!("appId" in step.definition.target) || step.definition.target.appId === this.input.app.appId)) && step.definition.objectKind === component.objectKind, "AppComponentOwnerMismatch", "child");
    const componentId = step.definition.objectKind === "AppRoot" ? this.input.app.applicationId : "objectId" in step.definition.target ? step.definition.target.objectId : void 0;
    requireValue(submission && componentId && submission.confirmedIds.includes(componentId), "AppComponentReceiptUnconfirmed", "receipt");
    return deepFreeze({
      applicationId: this.input.app.applicationId,
      componentId,
      objectKind: component.objectKind,
      runId: runId2,
      planRef: run.identity.planRef,
      stepKey: childStepKey,
      attempt,
      actionRef: submission.actionRef,
      requestHash: submission.requestHash,
      proof: "OwnComponentReceiptConfirmed"
    });
  }
  plan() {
    requireValue(this.execution, "AppExecutionPlanMissing", "execution");
    return this.execution;
  }
  checkChild(key, child3, run) {
    requireValue(same26(run.identity, child3.identity) && same26(run.steps.map(function(s) {
      return s.definition;
    }), child3.steps.map(function(s) {
      return s.definition;
    })), "AppChildRunDrift", key);
    for (const s of child3.steps) {
      const request = currentAttempt(run.steps.find(function(step) {
        return step.definition.stepKey === s.definition.stepKey;
      })).prepared?.request;
      if (request)
        requireValue(contentHash(asJson3(request.candidate.input.definition)) === s.submittedSchemaHash, "AppSubmittedSchemaDrift", s.definition.stepKey);
      if (s.definition.objectKind === "AppRoot") {
        const submission = confirmedSubmission(run, s.definition.stepKey);
        if (submission)
          requireValue(same26(submission.confirmedIds, [this.input.app.applicationId]), "AppChildOwnerMismatch", key);
      }
    }
  }
  async runs(verifyRetained = true) {
    const runs = /* @__PURE__ */ new Map();
    for (const c of this.plan().components)
      if (c.child) {
        const run = verifyRetained ? await this.store.loadRetainedRun(c.child.identity.runId) : await this.store.loadRun(c.child.identity.runId);
        this.checkChild(c.stepKey, c.child, run);
        runs.set(c.stepKey, run);
      }
    return runs;
  }
  aggregate(runs, acknowledgements) {
    const plan2 = this.plan();
    const components = [];
    let next = null;
    for (const key of this.order) {
      const c = plan2.components.find(function(c2) {
        return c2.stepKey === key;
      }), run = runs.get(key), kind = this.input.components.find(function(c2) {
        return c2.stepKey === key;
      }).objectKind;
      const submissions = new Map(run?.steps.map(function(s) {
        return [s.definition.stepKey, confirmedSubmission(run, s.definition.stepKey)];
      }) ?? []);
      const steps = run?.steps.map(function(s) {
        const submission = submissions.get(s.definition.stepKey);
        let reference2 = null;
        if (submission) {
          const { sourceSchema: _schema, ...ref } = submission;
          reference2 = ref;
        }
        const attempts = s.attempts.map(function(a) {
          return {
            attempt: a.attempt,
            operationId: a.operationId,
            state: a.state,
            evidenceLevel: a.evidenceLevel,
            ...a.fileAction ? { actionRef: a.fileAction.actionRef } : {},
            ...a.prepared?.request ? { requestHash: a.prepared.request.requestHash } : {},
            ...a.result ? { result: a.result } : {},
            ...a.uncertainty ? { uncertainty: a.uncertainty } : {},
            ...a.noWrite ? { noWrite: a.noWrite } : {},
            ...a.pausedBy ? { pausedBy: a.pausedBy } : {}
          };
        });
        return { stepKey: s.definition.stepKey, attempts, submission: reference2 };
      }) ?? [];
      const manual = c.manual.map(function(m) {
        const a = acknowledgements.find(function(a2) {
          return a2.componentKey === key && a2.key === m.key;
        });
        return { ...m, status: a?.status ?? "WaitingManual", ...a ? { reference: a.reference } : {} };
      });
      const unresolved2 = run?.steps.filter(function(s) {
        return !submissions.get(s.definition.stepKey);
      }) ?? [];
      const runnable = unresolved2.find(function(s) {
        const state2 = currentAttempt(s).state;
        return (state2 === "Pending" || state2 === "Prepared") && executableStep(s) && s.definition.dependencyStepKeys.every(function(dep) {
          return submissions.get(dep);
        });
      });
      const states = unresolved2.map(function(s) {
        return currentAttempt(s);
      });
      const save = !this.input.app || !run ? "Blocked" : run.cancelled ? "Cancelled" : c.child?.mode === "Execute" && runnable ? "Ready" : states.some(function(a) {
        return ["WaitingManual", "Submitting", "Succeeded"].includes(a.state);
      }) ? "Unknown" : states.some(function(a) {
        return a.result?.status === "Cancelled";
      }) ? "Cancelled" : states.some(function(a) {
        return a.state === "Failed";
      }) ? "Failed" : unresolved2.length === 0 ? "Saved" : "Blocked";
      const blockedBy = c.dependencyStepKeys.filter(function(dep) {
        return components.find(function(s) {
          return s.stepKey === dep;
        })?.status !== "Saved";
      });
      const dependencyStates = blockedBy.map(function(dep) {
        return components.find(function(s) {
          return s.stepKey === dep;
        }).status;
      });
      for (const ref of c.references) {
        const source3 = components.find(function(s) {
          return s.stepKey === ref.componentKey;
        })?.steps.find(function(s) {
          return s.stepKey === ref.stepKey;
        })?.submission;
        if (source3)
          requireValue(source3.sourceSchemaHash === ref.sourceSchemaHash && same26(source3.confirmedIds, ref.expectedIds), "AppReferenceDrift", ref.stepKey);
      }
      const status2 = save === "Unknown" || dependencyStates.includes("Unknown") || manual.some(function(m) {
        return m.status === "Unknown";
      }) ? "Unknown" : save === "Cancelled" || manual.some(function(m) {
        return m.status === "Cancelled";
      }) ? "Cancelled" : save === "Failed" || manual.some(function(m) {
        return m.status === "Failed";
      }) ? "Failed" : save === "Blocked" ? "Blocked" : blockedBy.length ? dependencyStates.includes("WaitingManual") ? "WaitingManual" : "Blocked" : save === "Saved" && manual.some(function(m) {
        return m.status !== "Acknowledged";
      }) ? "WaitingManual" : save;
      const issueId = !this.input.app ? "AUTO-008" : save === "Blocked" ? kind === "Workflow" && unresolved2.some(function(s) {
        return "workflowType" in s.definition.target && s.definition.target.workflowType === 3;
      }) ? "AUTO-011" : nativeIssues[kind] ?? "AUTO-025" : null;
      components.push({ stepKey: key, status: status2, save, steps, manual, blockedBy, issueId });
      if (status2 === "Ready" && !next && run && runnable) {
        next = { componentKey: key, stepKey: runnable.definition.stepKey, attempt: currentAttempt(runnable).attempt, revision: run.revision };
      }
    }
    const statuses = components.map(function(c) {
      return c.status;
    });
    const status = next ? "Ready" : statuses.includes("Unknown") ? "Unknown" : statuses.includes("Cancelled") ? "Cancelled" : statuses.includes("Failed") ? "Failed" : components.some(function(c) {
      return c.save === "Blocked";
    }) ? "Blocked" : statuses.includes("WaitingManual") ? "WaitingManual" : statuses.includes("Blocked") ? "Blocked" : statuses.every(function(s) {
      return s === "Saved";
    }) ? "LocallyComplete" : "Ready";
    return deepFreeze({
      planRef: this.input.planRef,
      planHash: plan2.approval.planHash,
      status,
      components,
      next,
      proof: "LocalIntegrationOnly",
      nativeAppStatus: "Incomplete",
      automaticReadback: false,
      automaticReplay: false
    });
  }
  async capturedSummary(acknowledgements) {
    return this.aggregate(await this.runs(), acknowledgements);
  }
  async executionSummary(acknowledgements = []) {
    const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
    return this.capturedSummary(fixed);
  }
  /** One unfinished child step, using the very same domain handler as an independent operation. */
  async advance(handler, acknowledgements = []) {
    requireValue(!this.advancing, "AppCoordinatorBusy", "advance");
    this.advancing = true;
    try {
      const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
      const runs = await this.runs(), receipt = this.aggregate(runs, fixed), next = receipt.next;
      requireValue(next, "AppExecutionPaused", receipt.status);
      const run = runs.get(next.componentKey), step = run.steps.find(function(s) {
        return s.definition.stepKey === next.stepKey;
      });
      const component = this.plan().components.find(function(c) {
        return c.stepKey === next.componentKey;
      });
      const references = component.references.map(function(ref) {
        return confirmedSubmission(runs.get(ref.componentKey), ref.stepKey);
      });
      const submittedSchemaHash = component.child.steps.find(function(s) {
        return s.definition.stepKey === next.stepKey;
      }).submittedSchemaHash;
      await handler(deepFreeze({
        componentKey: next.componentKey,
        identity: run.identity,
        revision: run.revision,
        step: step.definition,
        attempt: next.attempt,
        references,
        submittedSchemaHash,
        mode: "LocalIntegration"
      }));
      return await this.capturedSummary(fixed);
    } finally {
      this.advancing = false;
    }
  }
  /** Original retained packages/actions and original Store recovery; never creates or resends a child. */
  async resume(acknowledgements = []) {
    requireValue(!this.advancing, "AppCoordinatorBusy", "resume");
    this.advancing = true;
    try {
      const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
      const runs = await this.runs(false);
      const failures = [];
      for (const run of runs.values())
        try {
          await this.store.resume(run.identity, run.revision);
        } catch (error2) {
          failures.push(error2);
        }
      if (failures.length)
        throw failures[0];
      return await this.capturedSummary(fixed);
    } finally {
      this.advancing = false;
    }
  }
};
export { publishedListCreatePreflight, listFieldLookupReads, listCreateContinuation, standardListRootSnapshots, NativeAppAdapter, appWorkspace, listWorkflowBundleResources, NativeScheduledWorkflowAdapter, scheduledWorkflowScopes, scheduledWorkflowDraftResources, validateNativePortalGrantMutation, validatePortalInitialize, portalSectionRead, portalConnectionHash, portalRequestHash, preparePortalInitialize, portalDomainCheck, portalSummaryRead, observePortalSummary, portalInfoRead, preparePortalInfoUpdate, portalDashboardRead, portalGrantListRead, prepareNativePortalGrantMutation, portalResourceTarget, preparePortalSectionUpdate, observeUnknownPortalWrite, observePortalWrite, comparePortalWriteReadback, portalListOperationBits, previewPortalMenuAccess, ComponentPermissionStoreAdapter, NativeWorkflowBundleAdapter, preflightListFields, AppCoordinator, verifyListCreate, prepareStandardListChild, NativeBasicListAdapter, reconcileListDefault, reconcileListFields, claimNextListWrite, acceptNextListWrite, listRunPreparationUpgrade, NativePublicFormAdapter, PublicFormBaselineReader };
