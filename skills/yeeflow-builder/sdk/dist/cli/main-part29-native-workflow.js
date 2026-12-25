import "./main-part28-standalone-workflow-layout.js";
import { deepFreeze, requireValue, normalizedScopes, WORKFLOW_RESOURCE_PATHS, scopeAllows, WORKFLOW_VARIABLE_SCHEMA, initializeWorkflowDefinition, requireFixedResource, WorkflowFormulaValidator, evaluateWorkflowFormulaSubmission, isNativeHost, matchesMcpEndpoint, exact, assertJson, object, sha256, prepareApprovalWorkflowDefinition, prepareApprovalWorkflow, prepareApprovalWorkflowUpdate, validateResourceContents } from "./main-part0.js";
import { native_workflow_generated_default, openCurrentResourceAuthority, hasOwnedWorkflowNodeRunValidation, prepareNativeApprovalCreate, workflowNodeRunValidation, readNativeApprovalBaseline, editApprovalVariables, finalizeStandaloneWorkflowNodes, captureWorkflowNodeContext, workflowNodeContextSnapshot, encodeApprovalDraftEdit, validateNativeApprovalDefinition, workflowNodeFinalizedContext, prepareNativeApprovalRename, workflowNativeFactsHash, assertWorkflowNodeContextDefinition, assertWorkflowNodeContextResourceSource, restoreWorkflowNodeContext } from "./main-part3.js";
import { readWorkflowFormulaResources, readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources } from "./main-part8.js";
import { checkConnection, same26 } from "./main-part6.js";
import { captureAppPluginPublication, workflowPrincipalFromCurrentUser, workflowPrincipalFromReads, validateStandaloneWorkflowListMappings } from "./main-part4.js";
import { parseMcpBody } from "./main-part1.js";
import { normalizeApprovalDraft } from "./main-part15-workflow-draft-normalization.js";
import { layoutStandaloneApprovalWorkflow } from "./main-part28-standalone-workflow-layout.js";
import { contentHash } from "./main-part2.js";


// dist/runtime/native-workflow.js
deepFreeze(native_workflow_generated_default);
function graphLayoutInputs(nodes) {
  return nodes.map(function({ id: id2, stencil, source: source3, target: target2, children, bodyRef, position, vertices, size }) {
    return [
      id2,
      stencil.id,
      source3 ?? null,
      target2 ?? null,
      bodyRef ?? null,
      position ?? null,
      vertices ?? null,
      size ?? null,
      graphLayoutInputs(children ?? [])
    ];
  });
}
function permittedScopes(allowedScopes, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(allowedScopes), "WorkflowAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
  for (const path of WORKFLOW_RESOURCE_PATHS)
    requireValue(scopeAllows(path, normalized), "ResourceScopeDenied", path);
  return fixed;
}
async function initializeCurrentWorkflowDefinition(catalog, allowedScopes, input2, signal) {
  requireValue(Array.isArray(allowedScopes), "WorkflowAllowedScopesRequired", "allowedScopes");
  const fixed = deepFreeze(structuredClone(input2)), scopes = [...allowedScopes];
  const authority = await openCurrentResourceAuthority(catalog, signal);
  const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(WORKFLOW_VARIABLE_SCHEMA, scopes, signal);
  return initializeWorkflowDefinition(fixed, [{ relativePath, content, contentHash: contentHash2, kind }]);
}
async function evaluateCurrentWorkflowFormula(catalog, allowedScopes, expressionJson, frames, state2, signal) {
  const { resources } = await readWorkflowFormulaResources(catalog, allowedScopes, signal);
  const schema = function(path) {
    return requireFixedResource(resources, path, "Schema");
  };
  const validator = new WorkflowFormulaValidator({
    resultSchema: schema("agents/workflow-agent/formula-agent/schemas/result.schema.json"),
    catalog: schema("schemas/workflow/formula/schema.json"),
    functionIndex: schema("schemas/workflow/function/index.json"),
    functionSchemas: resources.filter(function(resource) {
      return /^schemas\/workflow\/function\/[^/]+\/schema\.json$/.test(resource.relativePath);
    })
  });
  signal?.throwIfAborted();
  return evaluateWorkflowFormulaSubmission(expressionJson, validator, frames, state2);
}
async function workflowResourceSource(resourceCatalog, allowedScopes, signal) {
  return readCompleteWorkflowResources(resourceCatalog, permittedScopes(allowedScopes, signal), signal);
}
var NativeWorkflowAdapter = class {
  connection;
  publication;
  dependencies;
  standaloneCreate;
  snapshotContexts = /* @__PURE__ */ new WeakMap();
  preparationContexts = /* @__PURE__ */ new WeakMap();
  constructor(connection3, pluginRelease, dependencies = {}) {
    checkConnection(connection3);
    requireValue(isNativeHost(connection3.host) && matchesMcpEndpoint(connection3), "WorkflowAdapterBindingMismatch", "connection");
    this.connection = deepFreeze(structuredClone(connection3));
    this.dependencies = Object.freeze({ ...dependencies });
    if (pluginRelease?.appEnvironment) {
      this.publication = captureAppPluginPublication(pluginRelease);
      requireValue(this.publication.environment === connection3.environment && this.publication.endpoint === connection3.endpoint && this.publication.host === connection3.host, "WorkflowPublicationBindingMismatch", "publication/connection");
    }
    this.standaloneCreate = Boolean(this.publication && pluginRelease?.capabilities.workflowStandaloneCreate === true);
    Object.defineProperty(this, "connection", { writable: false, configurable: false });
    Object.defineProperty(this, "publication", { value: this.publication, enumerable: true, writable: false, configurable: false });
  }
  capabilities() {
    const nodeContextHostInstalled = !!this.dependencies.nodeContexts && typeof this.dependencies.nodeContexts.capture === "function" && typeof this.dependencies.nodeContexts.restore === "function";
    const nodeArtifactValidatorInstalled = hasOwnedWorkflowNodeRunValidation(this.dependencies.nodeContexts) || typeof this.dependencies.finalizedValidation?.validateNodeArtifacts === "function";
    const completeCreate = {
      nodeContextHostInstalled,
      nodeArtifactValidatorInstalled,
      dependenciesInstalled: this.standaloneCreate || nodeContextHostInstalled && nodeArtifactValidatorInstalled,
      bundledNodeRunProducer: false,
      requiresOriginalOwnedNodeRun: !this.standaloneCreate,
      ...this.standaloneCreate ? { standaloneNodeValidation: true } : {},
      blockers: this.standaloneCreate ? [] : [
        ...nodeContextHostInstalled ? [] : ["WorkflowNodeContextHostUnavailable"],
        ...nodeArtifactValidatorInstalled ? [] : ["NodeArtifacts.FormulaExpressionAndNestedProperties"]
      ]
    };
    return deepFreeze({
      object: "workflow.approval",
      workflowType: 2,
      prepareCreate: true,
      offlineRenameUpdate: true,
      completeCreate,
      nativeSubmit: false,
      nativeBaselineRead: false,
      strictIdentityConfirmed: false,
      automaticReadback: false,
      automaticReplay: false,
      publication: false,
      runtimeProven: false,
      saveSemantics: native_workflow_generated_default.saveSemantics,
      nativeCodec: "Type2OriginalPagesSaveOnly",
      nativePreparation: this.publication !== void 0,
      capabilityScope: "PreparationOnly",
      directSubmitBlockers: ["WorkflowIdentityReceiptUnconfirmed"],
      nativeBlockers: completeCreate.blockers
    });
  }
  requirePublication() {
    requireValue(this.publication, "WorkflowPublicationRequired", "verifiedPluginRelease/appEnvironment");
    return this.publication;
  }
  async prepareNativeCreateContext(resourceCatalog, reads, input2, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), publication2 = this.requirePublication();
    exact(input2, ["workflow", "nativeIds"], ["nodeContextRef", "nodeSource", "emailExpressions"], "input");
    const fixed = deepFreeze(structuredClone(input2));
    requireValue(fixed.nodeSource === void 0 && fixed.emailExpressions === void 0 || fixed.nodeSource === "Standalone" && fixed.nodeContextRef === void 0, "WorkflowNodeSourceInvalid", "nodeSource/nodeContextRef/emailExpressions");
    const snapshot = await this.prepareCreateSnapshot(resourceCatalog, reads, fixed.workflow, scopes, signal, fixed.nodeContextRef, fixed.nodeSource === "Standalone" ? fixed.emailExpressions === void 0 ? {} : { emailExpressions: fixed.emailExpressions } : void 0);
    const capability2 = this.snapshotContexts.get(snapshot);
    const candidate3 = prepareNativeApprovalCreate(snapshot.candidate, snapshot.principal, publication2, fixed.nativeIds, signal, workflowNodeRunValidation(capability2, this.dependencies.finalizedValidation));
    return this.nativeContext({ operation: "Create", snapshot, nativeIds: fixed.nativeIds }, candidate3, capability2);
  }
  async prepareDraftDefinitionEdit(resourceCatalog, input2, allowedScopes, signal) {
    const { candidate: candidate3, changedPaths, source: source3, snapshot, baselineReadHash } = await this.prepareDraftEditContext(resourceCatalog, input2, allowedScopes, signal);
    return deepFreeze({
      kind: "ApprovalDraftDefinitionEdit",
      operation: "Update",
      target: candidate3.target,
      changedPaths,
      definition: candidate3.definition,
      request: candidate3.request,
      requestHash: candidate3.requestHash,
      baselineReadHash,
      resourceRelease: source3.release,
      originalNodeSnapshotHash: snapshot.snapshotHash,
      nativeSubmit: false
    });
  }
  async prepareDraftEditContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), publication2 = this.requirePublication();
    assertJson(input2);
    exact(input2, ["target", "baselineRead", "principalRead"], ["forms", "nodeContextRef", "nodes", "listFieldAdditions", "variables", "emailExpressions"], "input");
    const fixed = deepFreeze(structuredClone(input2)), result = object(parseMcpBody(fixed.baselineRead), "baselineRead");
    requireValue(fixed.baselineRead.isError !== true && result.Status === 0, "WorkflowNativeBaselineUnconfirmed", "baselineRead");
    const baseline = object(result.Data, "baseline");
    assertJson(baseline);
    const principal = workflowPrincipalFromCurrentUser(fixed.principalRead);
    requireValue(fixed.emailExpressions === void 0 || !fixed.nodeContextRef, "WorkflowNodeSourceInvalid", "nodeContextRef/emailExpressions");
    const reuseGraph = fixed.nodes === void 0 && fixed.nodeContextRef === void 0 && (fixed.variables !== void 0 || fixed.forms !== void 0 || fixed.listFieldAdditions !== void 0);
    requireValue(reuseGraph || fixed.nodes !== void 0 !== (fixed.nodeContextRef !== void 0), "WorkflowDraftGraphRequired", "nodes/nodeContextRef");
    if (fixed.nodes !== void 0)
      requireValue(Array.isArray(fixed.nodes), "InvalidWorkflowNodes", "nodes");
    const source3 = await (fixed.nodes || reuseGraph ? readStandaloneApprovalWorkflowResources : workflowResourceSource)(resourceCatalog, scopes, signal);
    const original = fixed.nodes || reuseGraph ? readNativeApprovalBaseline(baseline, fixed.target, publication2, signal).definition : void 0;
    let definition, emailExpressions;
    if (original) {
      const normalized = normalizeApprovalDraft(fixed.nodes ?? original.childshapes, source3.resources, fixed.emailExpressions);
      const { childshapes: childshapes2 } = normalized;
      emailExpressions = normalized.emailExpressions;
      definition = {
        ...original,
        variables: editApprovalVariables(original.variables, fixed.variables, fixed.listFieldAdditions),
        childshapes: childshapes2,
        pageurls: fixed.forms ?? original.pageurls
      };
      if (!reuseGraph && !same26(graphLayoutInputs(original.childshapes), graphLayoutInputs(childshapes2)))
        definition = await layoutStandaloneApprovalWorkflow(definition, source3.resources, signal);
    }
    const capability2 = definition ? finalizeStandaloneWorkflowNodes(this.standaloneIdentity(fixed.target, principal), definition, source3, emailExpressions, void 0, original) : await captureWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity(fixed.nodeContextRef, fixed.target, principal), signal);
    const snapshot = workflowNodeContextSnapshot(capability2);
    const childshapes = snapshot.material.graph.nodes;
    this.bindNodeContext(capability2, fixed.target, childshapes, source3);
    const encoded = encodeApprovalDraftEdit(baseline, fixed.target, publication2, childshapes, fixed.forms, signal, fixed.listFieldAdditions, fixed.variables);
    validateNativeApprovalDefinition(encoded.candidate.definition, fixed.target, principal, {
      resources: source3.resources,
      finalizedContext: workflowNodeFinalizedContext(capability2)
    }, publication2, signal, workflowNodeRunValidation(capability2, this.dependencies.finalizedValidation));
    return deepFreeze({ ...encoded, principal, source: source3, snapshot, baselineReadHash: contentHash(fixed.baselineRead) });
  }
  async prepareNativeRenameContext(resourceCatalog, input2, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), publication2 = this.requirePublication();
    exact(input2, ["target", "baseline", "name", "principal"], [], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const source3 = await workflowResourceSource(resourceCatalog, scopes, signal);
    const candidate3 = prepareNativeApprovalRename(fixed.baseline, fixed.name, fixed.target, publication2, signal);
    return this.nativeContext({ operation: "Rename", ...fixed, ...source3 }, candidate3);
  }
  nativeContext(source3, candidate3, capability2) {
    const material2 = {
      kind: "WorkflowNativePreparationContext",
      formatVersion: "1.0",
      connection: this.connection,
      publication: this.requirePublication(),
      factsHash: workflowNativeFactsHash,
      source: source3,
      candidate: candidate3
    };
    const context2 = deepFreeze(structuredClone({ ...material2, contextHash: contentHash(material2) }));
    if (capability2)
      this.preparationContexts.set(context2, capability2);
    return context2;
  }
  nodeContextForPreparation(context2) {
    const capability2 = this.preparationContexts.get(context2);
    requireValue(context2.source.operation !== "Create" || !context2.source.snapshot.nodeContextSnapshot || capability2, "WorkflowNodeContextCapabilityRequired", "preparation");
    return capability2;
  }
  async restoreNativeContext(resourceCatalog, context2, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), publication2 = this.requirePublication(), fixed = deepFreeze(structuredClone(context2));
    assertJson(fixed);
    exact(fixed, ["kind", "formatVersion", "connection", "publication", "factsHash", "source", "candidate", "contextHash"], [], "context");
    const { contextHash, ...material2 } = fixed;
    requireValue(fixed.kind === "WorkflowNativePreparationContext" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.publication, publication2) && fixed.factsHash === workflowNativeFactsHash && sha256(contextHash) === contentHash(material2), "WorkflowNativeContextMismatch", "context");
    const source3 = fixed.source;
    let candidate3;
    let capability2;
    if (source3.operation === "Create") {
      exact(source3, ["operation", "snapshot", "nativeIds"], [], "source");
      const restored = await this.restorePreparation(resourceCatalog, source3.snapshot, scopes, signal);
      capability2 = this.snapshotContexts.get(restored);
      candidate3 = prepareNativeApprovalCreate(restored.candidate, restored.principal, publication2, source3.nativeIds, signal, workflowNodeRunValidation(capability2, this.dependencies.finalizedValidation));
    } else {
      requireValue(source3.operation === "Rename", "WorkflowNativeContextMismatch", "source/operation");
      exact(source3, ["operation", "target", "baseline", "name", "principal", "resources", "release", "builderBindings"], [], "source");
      const current = await workflowResourceSource(resourceCatalog, scopes, signal);
      requireValue(same26(source3.release, current.release) && same26(source3.resources, current.resources) && same26(source3.builderBindings, current.builderBindings), "WorkflowSnapshotMismatch", "resources/builderBindings");
      candidate3 = prepareNativeApprovalRename(source3.baseline, source3.name, source3.target, publication2, signal);
    }
    requireValue(same26(candidate3, fixed.candidate), "WorkflowNativeCandidateMismatch", "candidate");
    signal?.throwIfAborted();
    if (capability2)
      this.preparationContexts.set(fixed, capability2);
    return fixed;
  }
  /** Definition-only preparation. No artifact authorization, native envelope, or save capability. */
  async prepareCreate(resourceCatalog, reads, input2, allowedScopes, signal) {
    exact(input2, ["target", "name", "definitionJson"], ["description"], "input");
    const fixed = deepFreeze(structuredClone(input2));
    const principal = workflowPrincipalFromReads(deepFreeze(structuredClone(reads)), fixed.target);
    const { resources } = await workflowResourceSource(resourceCatalog, allowedScopes, signal);
    return prepareApprovalWorkflowDefinition({ ...fixed, principal, resources });
  }
  async prepareCreateSnapshot(resourceCatalog, reads, input2, allowedScopes, signal, nodeContextRef, standalone) {
    var _this = this;
    const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(input2));
    const fixedReads = deepFreeze(structuredClone(reads)), actor = workflowPrincipalFromReads(fixedReads, fixed.target);
    requireValue(fixed.finalizedContext === void 0, "WorkflowNodeContextCapabilityRequired", "generated.finalizedContext");
    requireValue(fixed.definitionJson, "WorkflowDefinitionRequired", "definitionJson");
    if (standalone)
      requireValue(this.standaloneCreate && !nodeContextRef, "WorkflowStandaloneCreateUnavailable", "release/nodeSource");
    else
      requireValue(nodeContextRef, "WorkflowDependencyIncomplete", "WorkflowNodeAgent.originalRun");
    const source3 = await this.preparationStage("read", async function() {
      const deadline = AbortSignal.timeout(6e4);
      const readSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
      try {
        return await (standalone ? readStandaloneApprovalWorkflowResources : workflowResourceSource)(resourceCatalog, scopes, readSignal);
      } catch (error2) {
        signal?.throwIfAborted();
        requireValue(!deadline.aborted, "WorkflowResourceReadTimedOut", "resources");
        throw error2;
      }
    });
    const definitionJson = standalone ? await this.preparationStage("build", function() {
      return layoutStandaloneApprovalWorkflow(fixed.definitionJson, source3.resources, signal);
    }) : fixed.definitionJson;
    return this.preparationStage("validate", async function() {
      const capability2 = standalone ? finalizeStandaloneWorkflowNodes(_this.standaloneIdentity(fixed.target, actor), definitionJson, source3, standalone.emailExpressions) : await captureWorkflowNodeContext(_this.dependencies.nodeContexts, _this.nodeIdentity(nodeContextRef, fixed.target, actor), signal);
      if (standalone)
        validateStandaloneWorkflowListMappings(definitionJson, fixedReads.listMetadata ?? []);
      _this.bindNodeContext(capability2, fixed.target, definitionJson.childshapes, source3);
      const candidate3 = prepareApprovalWorkflow({
        ...fixed,
        definitionJson,
        principal: actor,
        resources: source3.resources,
        finalizedContext: workflowNodeFinalizedContext(capability2)
      }, workflowNodeRunValidation(capability2, _this.dependencies.finalizedValidation));
      signal?.throwIfAborted();
      return _this.snapshot(candidate3, actor, source3, capability2);
    });
  }
  async preparationStage(phase, work) {
    const observe3 = this.dependencies.observePreparation;
    await observe3?.(phase, "Started");
    const started = performance.now();
    let status = "Failed";
    try {
      const result = await work();
      status = "Finished";
      return result;
    } finally {
      await observe3?.(phase, status, performance.now() - started);
    }
  }
  async prepareOfflineUpdate(resourceCatalog, target2, baseline, actor, allowedScopes, signal) {
    return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, target2, baseline, actor, allowedScopes, signal)).candidate;
  }
  async prepareOfflineUpdateSnapshot(resourceCatalog, target2, baseline, actor, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone({ target: target2, baseline, actor }));
    const source3 = await workflowResourceSource(resourceCatalog, scopes, signal);
    const candidate3 = prepareApprovalWorkflowUpdate(fixed.target, fixed.baseline, fixed.actor, source3);
    signal?.throwIfAborted();
    return this.snapshot(candidate3, fixed.actor, source3);
  }
  snapshot(candidate3, principal, source3, capability2) {
    const material2 = {
      kind: "WorkflowPreparationSnapshot",
      formatVersion: "1.0",
      connection: this.connection,
      principal,
      release: source3.release,
      candidate: candidate3,
      builderBindings: source3.builderBindings,
      ...capability2 ? { nodeContextSnapshot: workflowNodeContextSnapshot(capability2) } : {}
    };
    const snapshot = deepFreeze(structuredClone({ ...material2, snapshotHash: contentHash(material2) }));
    if (capability2)
      this.snapshotContexts.set(snapshot, capability2);
    return snapshot;
  }
  /** Explicit restart/review: verify the original release without replacing captured content with new disk data. */
  async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
    const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(snapshot));
    assertJson(fixed);
    exact(fixed, ["kind", "formatVersion", "connection", "principal", "release", "candidate", "snapshotHash", "builderBindings"], ["nodeContextSnapshot"], "snapshot");
    const { snapshotHash, ...material2 } = fixed;
    requireValue(fixed.kind === "WorkflowPreparationSnapshot" && fixed.formatVersion === "1.0" && same26(fixed.connection, this.connection) && same26(fixed.release, resourceCatalog.lock) && sha256(snapshotHash) === contentHash(material2), "WorkflowSnapshotMismatch", "snapshot");
    const readSource = fixed.nodeContextSnapshot?.kind === "StandaloneWorkflowNodeSnapshot" ? readStandaloneApprovalWorkflowResources : workflowResourceSource;
    const current = await readSource(resourceCatalog, scopes, signal);
    requireValue(same26(fixed.candidate.resources, current.resources) && same26(fixed.builderBindings ?? null, current.builderBindings ?? null), "WorkflowSnapshotMismatch", "resources/builderBindings");
    let capability2;
    if (fixed.candidate.operation === "Create") {
      requireValue(fixed.nodeContextSnapshot, "WorkflowNodeContextCapabilityRequired", "snapshot.nodeContextSnapshot");
      capability2 = await this.restoreNodeContext(fixed.nodeContextSnapshot, fixed.principal, fixed.candidate.target, current, signal, fixed.candidate.definition.definitionJson);
    } else
      requireValue(fixed.nodeContextSnapshot === void 0, "WorkflowNodeContextOutsideCompleteCreate", "snapshot.nodeContextSnapshot");
    this.validateCandidate(fixed.candidate, fixed.principal, scopes, signal, capability2);
    if (capability2)
      this.snapshotContexts.set(fixed, capability2);
    signal?.throwIfAborted();
    return fixed;
  }
  validateCandidate(prepared2, actor, allowedScopes, signal, capability2) {
    permittedScopes(allowedScopes, signal);
    assertJson(prepared2);
    exact(prepared2, ["kind", "operation", "target", "definition", "diff", "resources"], ["baseline", "createName", "createDefinition", "createDescription", "constructionMode", "finalizedContext"], "prepared");
    requireValue(["Create", "Update"].includes(prepared2.operation) && (prepared2.operation === "Update" ? prepared2.baseline !== void 0 : prepared2.baseline === void 0), "InvalidWorkflowCandidate", "operation/baseline");
    requireValue(prepared2.kind === "WorkflowCandidate", "InvalidWorkflowCandidate", "kind");
    requireValue(prepared2.operation === "Create" || prepared2.createName === void 0, "InvalidWorkflowCandidate", "createName");
    validateResourceContents(prepared2.resources);
    const complete = prepared2.operation === "Create";
    requireValue(complete ? prepared2.constructionMode === "CompleteFinalized" : prepared2.constructionMode === void 0, "InvalidWorkflowCandidate", "constructionMode");
    if (complete) {
      requireValue(capability2, "WorkflowNodeContextCapabilityRequired", "candidate");
      const nodes = prepared2.definition.definitionJson.childshapes;
      assertJson(nodes);
      assertWorkflowNodeContextDefinition(capability2, prepared2.target, nodes);
      requireValue(same26(prepared2.finalizedContext, workflowNodeFinalizedContext(capability2)), "WorkflowNodeContextDefinitionMismatch", "finalizedContext");
    } else
      requireValue(prepared2.finalizedContext === void 0, "WorkflowNodeContextOutsideCompleteCreate", "candidate");
    const expected = prepared2.operation === "Update" ? prepareApprovalWorkflowUpdate(prepared2.target, prepared2.baseline, actor, prepared2) : prepareApprovalWorkflow({
      target: prepared2.target,
      ...prepared2.createName === void 0 ? {} : { name: prepared2.createName },
      principal: actor,
      resources: prepared2.resources,
      ...prepared2.finalizedContext === void 0 ? {} : { finalizedContext: prepared2.finalizedContext },
      ...prepared2.createDescription === void 0 ? {} : { description: prepared2.createDescription },
      ...prepared2.createDefinition ? { definitionJson: prepared2.createDefinition } : {}
    }, workflowNodeRunValidation(capability2, this.dependencies.finalizedValidation));
    requireValue(same26(prepared2.definition, expected.definition) && same26(prepared2.diff, expected.diff), "WorkflowCandidateDiffMismatch", "diff");
    signal?.throwIfAborted();
  }
  nodeIdentity(ref, target2, principal) {
    exact(ref, ["tenantId", "planId", "nodeRunId"], [], "nodeContextRef");
    requireValue(isNativeHost(this.connection.host), "WorkflowNodeContextIdentityMismatch", "host");
    return { ...this.connection, ...ref, principalId: principal.id, target: target2 };
  }
  bindNodeContext(capability2, target2, nodes, source3) {
    assertJson(nodes);
    requireValue(Array.isArray(nodes), "InvalidWorkflowNodes", "nodes");
    const binding = source3.builderBindings?.find(function(value) {
      return value.agentType === "WorkflowNodeAgent";
    });
    requireValue(binding, "WorkflowBuilderSnapshotRequired", "WorkflowNodeAgent");
    assertWorkflowNodeContextDefinition(capability2, target2, nodes);
    assertWorkflowNodeContextResourceSource(capability2, source3.release, binding);
  }
  standaloneIdentity(target2, principal) {
    const { host } = this.connection;
    requireValue(this.standaloneCreate && isNativeHost(host), "WorkflowStandaloneCreateUnavailable", "release");
    return { ...this.connection, host, principalId: principal.id, target: target2 };
  }
  async restoreNodeContext(snapshot, principal, target2, source3, signal, body, editBaseline) {
    if (snapshot.kind === "StandaloneWorkflowNodeSnapshot") {
      signal?.throwIfAborted();
      requireValue(body, "WorkflowDefinitionRequired", "definitionJson");
      return finalizeStandaloneWorkflowNodes(this.standaloneIdentity(target2, principal), body, source3, snapshot.material.emailExpressions, snapshot, editBaseline && readNativeApprovalBaseline(editBaseline, target2, this.requirePublication(), signal).definition);
    }
    const { tenantId, planId, nodeRunId } = snapshot.material.identity;
    const capability2 = await restoreWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity({ tenantId, planId, nodeRunId }, target2, principal), snapshot, signal);
    this.bindNodeContext(capability2, target2, snapshot.material.graph.nodes, source3);
    return capability2;
  }
  /** Fail before exposing any action or transport arguments. No local Run is unlocked or fabricated. */
  submitHandoff() {
    requireValue(false, "WorkflowSaveContractUnconfirmed", "formalIdentityReceipt/WorkflowStoreDispatch");
  }
  /** Local native read fixtures do not satisfy the original Create identity/Store dependency. */
  prepareUpdateFromNativeBaseline() {
    requireValue(false, "WorkflowNativeBaselineUnconfirmed", "CreateIdentity/WorkflowStoreReceipt");
  }
};
var workflowContractHash = sha256(native_workflow_generated_default.contractHash);
export { NativeWorkflowAdapter, initializeCurrentWorkflowDefinition, evaluateCurrentWorkflowFormula };
