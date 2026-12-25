import "./main-part29-native-workflow.js";
import { deepFreeze, requireValue, normalizedScopes, scopeAllows, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, validateScheduledWorkflowResources, validateScheduledWorkflowConstructionResources, isNativeHost, matchesMcpEndpoint, ProtocolError, assertJson, prepareScheduledWorkflow, prepareScheduledWorkflowUpdate, exact, sha256, object, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateScheduledWorkflowDraftResources } from "./main-part0.js";
import { native_scheduled_workflow_generated_default, openCurrentResourceAuthority, captureCatalogLock, validateScheduledCreateReads, prepareNativeScheduledRename, scheduledNativeContractHash, prepareNativeScheduledCreate, prepareNativeScheduledCarrierRename, prepareScheduledDraftEdit, scheduledConstructionFactsHash } from "./main-part3.js";
import { checkConnection, same26 } from "./main-part6.js";
import { captureAppPluginPublication } from "./main-part4.js";
import { contentHash } from "./main-part2.js";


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
export { NativeScheduledWorkflowAdapter, scheduledWorkflowScopes, scheduledWorkflowDraftResources };
