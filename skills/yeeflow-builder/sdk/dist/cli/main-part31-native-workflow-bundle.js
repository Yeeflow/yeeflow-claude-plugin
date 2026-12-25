import "./main-part30.js";
import { deepFreeze, requireValue, normalizedScopes, LIST_WORKFLOW_RESOURCE_PATHS, scopeAllows, requireFixedResources, isNativeHost, matchesMcpEndpoint, exact, assertJson, sha256, prepareListWorkflowBundle, prepareListWorkflowBundleUpdate, rebuildListWorkflowBundleCreate } from "./main-part0.js";
import { native_bundle_generated_default, captureAppPluginPublication, bindListWorkflowTriggerFields, prepareNativeListWorkflowCreate, projectNativeListWorkflowBaseline, prepareNativeListWorkflowTitleUpdate, listWorkflowNativeFactsHash, validateListWorkflowCreateReads } from "./main-part4.js";
import { openCurrentResourceAuthority } from "./main-part3.js";
import { checkConnection, same26 } from "./main-part6.js";
import { contentHash } from "./main-part2.js";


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
export { listWorkflowBundleResources, NativeWorkflowBundleAdapter };
