import "./main-part7.js";
import { object, requireValue, exact, isNativeHost, deepFreeze, sha256, parseMcpBody, decodeFieldsReads, decodeFieldLookupSources, selectFieldAdditions, DOCUMENT_SAMPLE_PATH, canonicalJson, prepareFields, encodeFields, registeredTool, text, getFormActions, applyFormActionArtifact, native_form_generated_default, decodeUatLayoutMetadataRead, decodeFormUpdateLayout, isFieldWriteAcknowledgement, encodeFormUpdate, encodeForm, encodeFormDisplay, validateFormWire, prepareCompleteForm, prepareForm, matchesMcpEndpoint, decodeUatMetadataReadV2, prepareStandardListDefaultForm, prepareCompleteFormUpdate, prepareFormFieldInsertion, prepareFormDisplay, int64, decodeNotification, matchesNotificationSender, notificationSamplePath, notificationDateFields, encodeNotification, prepareNotification, prepareNotificationUpdate, WorkflowNodeContracts, normalizeWorkflowAgentInputs, workflowGraphElements, serializeWorkflowExpression, NativeChildRuntimeError, isBuilderWhitespace, trimBuilderWhitespace, NativeJsonElement, serializeNativeJson, NativeAgentArtifactSource, resolveNativeJsonSerializerPolicy, NativeJsonDomNode, NativeJsonDomObject, nativeContextFramesJsonType, nativeContextScopeChainJsonType, nativePlanRefJsonType, ordinalIgnoreCaseKey, deserializeNativeJson, NativeTodoStatus, serializeNativeJsonString, nativeTaskRuntimeState, NativePlanConfirmationStatus, nativePlanRefEquals, nativeAIJsonStorageOptions, NativeToolExecutionStatus, NativeToolRecoveryWait, NativeToolExecutionErrorValue, NativeChildAgentSequence, NativeToolChildAgentWaitItem, NativeToolChildAgentWait, nativeJsonDomTypes, nativeListObject, filterSequence, mapNativeListSequence, readNativeWorkflowNodeStencil, findNativeWorkflowDirectTaskOutcomeRoutingErrors, NativeWorkflowNodeLayoutFlowTopology, NativeWorkflowNodeLayoutGateways, NativeWorkflowNodeLayoutWrapping, NativeWorkflowNodeLayoutRejection, NativeWorkflowNodeLayoutOverlays, NativeWorkflowNodeLayoutGatewayRouting, NativeWorkflowNodeLayoutObstacleRouting, NativeWorkflowNodeLayoutReverseRouting, anyNativeListSequence, nativeWorkflowLayoutAliasOf, nativeWorkflowDefaultNodeHeight, nativeWorkflowNodeHeight, NativeJsonDomValue, setNativeWorkflowNodeLayoutCoordinate, concatNativeListSequence, NativeWorkflowStructuredGatewayMergeRegion, nativeWorkflowNodeCenterX, nativeWorkflowNodeCenterY, nativeWorkflowNodeWidth, NativeJsonDomArray, nativeListEnumerable, nativeWorkflowNodeTop, materializeNativeWorkflowGuidFields, NativeWorkflowWrappedLevelSlot, NativeWorkflowAlignedRouteOrientation, assertJson, NativeJsonDomHashContext, workflowExpressionHtmlEncode, requireFixedResource, readNativeWorkflowNodeBuildContract, tryReadNativeJsonDecimal, normalizedScopes, WORKFLOW_RESOURCE_PATHS, scopeAllows, WORKFLOW_VARIABLE_SCHEMA, initializeWorkflowDefinition, WorkflowFormulaValidator, evaluateWorkflowFormulaSubmission, prepareApprovalWorkflowDefinition, prepareApprovalWorkflow, prepareApprovalWorkflowUpdate, validateResourceContents } from "./main-part0.js";
import { checkIdentity, asJson3, requireListTarget, currentAttempt, same26, fixRequest, parseEnvelope, connectionOf, interruptedSubmission, listFieldsReadbackCalls, listFieldsReadbackResult, LIST_FIELDS_ABSENT, privateDirectory, LocalWriter, readPrivate, errorCode, atomicReplace, checkConnection } from "./main-part6.js";
import { isAtomicNativeConnection, native_fields_generated_default, restoreResourceSnapshot, currentCliResourceSource, captureAppPluginPublication, workflowPrincipalFromCurrentUser, workflowPrincipalFromReads, validateStandaloneWorkflowListMappings } from "./main-part3.js";
import { requireListOperation, listCurrentResources, fieldResourcePaths, readListFieldFormulaResources, captureListFieldDatePreparation, basicListPlanHash, ListCoordinator, LocalStepStore, formValidationFields, resolveStandardListDefaultFields, planStandardListDefaults, assertStandardListDefaultForm, readUnboundListFormDisplay, readWorkflowFormulaResources, readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources } from "./main-part7.js";
import { contentHash, resourceDigest, decodeNumericReceipt, validateReceipt, validateResult, LocalResourceCatalog, decodeStatusReceipt } from "./main-part1.js";
import { native_notification_generated_default } from "./main-part5.js";
import { openCurrentResourceAuthority, parseStandaloneWorkflowFlowHtml, decodeStandaloneWorkflowHtml, native_workflow_generated_default, hasOwnedWorkflowNodeRunValidation, prepareNativeApprovalCreate, workflowNodeRunValidation, readNativeApprovalBaseline, editApprovalVariables, finalizeStandaloneWorkflowNodes, captureWorkflowNodeContext, workflowNodeContextSnapshot, encodeApprovalDraftEdit, validateNativeApprovalDefinition, workflowNodeFinalizedContext, prepareNativeApprovalRename, workflowNativeFactsHash, assertWorkflowNodeContextDefinition, assertWorkflowNodeContextResourceSource, restoreWorkflowNodeContext } from "./main-part2.js";


// dist/runtime/native-fields.js
function checkSchema(value, schemaValue, path = "arguments") {
  const schema = object(schemaValue, "schema");
  if (schema.enum)
    requireValue(Array.isArray(schema.enum) && schema.enum.includes(value), "FieldsCodecSchemaMismatch", path);
  if (schema.type === "object") {
    const record3 = object(value, path), properties2 = object(schema.properties, "properties");
    const required3 = Array.isArray(schema.required) ? schema.required : [];
    exact(record3, required3, Object.keys(properties2).filter((k) => !required3.includes(k)), path);
    for (const [key2, v] of Object.entries(record3))
      checkSchema(v, properties2[key2], path + "." + key2);
  } else if (schema.type === "array") {
    requireValue(Array.isArray(value), "FieldsCodecSchemaMismatch", path);
    for (const v of value)
      checkSchema(v, schema.items, path);
  } else if (schema.type === "integer")
    requireValue(Number.isSafeInteger(value), "FieldsCodecSchemaMismatch", path);
  else if (Array.isArray(schema.type))
    requireValue(schema.type.includes(value === null ? "null" : typeof value), "FieldsCodecSchemaMismatch", path);
  else if (schema.type)
    requireValue(typeof value === schema.type || value === null && schema.nullable === true, "FieldsCodecSchemaMismatch", path);
}
var NativeFieldsAdapter = class {
  logger;
  dateContext;
  identity;
  binding;
  constructor(identity2, logger, dateContext) {
    this.logger = logger;
    this.dateContext = dateContext;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2), "AdapterBindingMismatch", "identity");
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: "list.fields",
      operation: "create",
      toolName: "appbuilder_list_fields_write",
      contractHash: sha256(native_fields_generated_default.tools.appbuilder_list_fields_write.declarationHash),
      adapterBinding: native_fields_generated_default.adapterBinding
    });
    this.identity = deepFreeze(structuredClone(identity2));
  }
  capabilities() {
    return {
      execution: "native-host-handoff",
      authentication: "host-managed",
      authorization: "human-instruction-at-host",
      object: "ordinary List Fields",
      operation: "Create Upserts only",
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      isFilterMapping: "unavailable",
      fullDefinitionEquivalence: false,
      serverConflict: false,
      serverNoWrite: false
    };
  }
  verifyReads(reads, target2) {
    exact(reads, ["contract", "metadata", "fields"], ["lookupSources"], "reads");
    requireListOperation(parseMcpBody(reads.contract), "Fields", "Create");
    const baseline = decodeFieldsReads(reads.metadata, reads.fields, target2);
    const lookupSources = decodeFieldLookupSources(reads.lookupSources ?? []);
    return { baseline, lookupSources };
  }
  async bindReads(store, revision2, stepKey, attempt, reads, sources) {
    asJson3({ reads, sources });
    const fixed = deepFreeze(structuredClone({ reads, sources }));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(step, "UnknownStep", stepKey);
    this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
    return store.bindFieldsReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, additions, approved) {
    asJson3({ reads, sources, additions, approved });
    const fixed = deepFreeze(structuredClone({ reads, sources, additions, approved }));
    ({ reads, sources, additions, approved } = fixed);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), fieldAttempt = step && currentAttempt(step);
    requireValue(run.revision === revision2, "RevisionConflict", "revision");
    requireValue(same26(run.identity, this.identity) && step?.definition.objectKind === "Fields" && step.definition.operation === "Create" && fieldAttempt?.attempt === attempt && fieldAttempt.state === "Pending", "StepNotPreparable", stepKey);
    const { baseline: decoded, lookupSources } = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
    requireValue(sources.length === 1 && sources[0]?.ref.agentType === "ListAgent", "SnapshotBindingMismatch", "sources");
    const source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const baseline = { ...decoded, contentHash: contentHash(asJson3(decoded.definitions)) };
    const selected2 = selectFieldAdditions(decoded.definitions, additions);
    requireValue(selected2.additions.length > 0, "NoNewFieldsRequired", "additions");
    const current = await listCurrentResources(source3, snapshot);
    const paths = [...new Set(selected2.additions.map((field) => field.type))].flatMap(fieldResourcePaths);
    if (requireListTarget(step.definition.target).listType === 16)
      paths.push(DOCUMENT_SAMPLE_PATH);
    resources.push(...await Promise.all(paths.map((path) => current.get(path))));
    if (selected2.additions.some((field) => field.type === "calculated-column"))
      resources.push(...await readListFieldFormulaResources(source3));
    const dateDefaults = captureListFieldDatePreparation(selected2.additions, this.dateContext);
    if (dateDefaults.timeZone !== void 0)
      resources.push(await current.fieldTimeZones());
    const context2 = canonicalJson(asJson3({ baseline, approved, ...dateDefaults, ...lookupSources.length ? { lookupSources } : {} }));
    resources.push({ relativePath: "defaults/datalist/field/fixed-read.json", content: context2, contentHash: resourceDigest(context2), kind: "Default" });
    const prepared2 = prepareFields({ target: requireListTarget(step.definition.target), baseline, resources, additions: selected2.additions, approved, ...dateDefaults }, lookupSources);
    const args = encodeFields(prepared2.added, requireListTarget(step.definition.target));
    checkSchema(args, native_fields_generated_default.operation.InputSchema);
    const request = fixRequest({
      candidate: prepared2.candidate,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map((s) => s.ref.snapshotHash))),
      validation: {
        candidateHash: contentHash(asJson3(prepared2.candidate)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: contentHash(asJson3(native_fields_generated_default.operation.InputSchema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: ["/Upserts"]
      }
    });
    const saved = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
    this.logger?.log({
      level: "INFO",
      event: "stage.finished",
      component: "Runtime",
      phase: "prepare",
      status: "HardValidated",
      context: { requestId: fieldAttempt.operationId, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: "Fields", operation: "Create" },
      details: { existingFieldCount: prepared2.existing.length, addedFieldCount: prepared2.added.length, isFilterMapping: "unavailable" }
    });
    return { run: saved, preparedFields: prepared2, fixedRequest: request, skippedFields: selected2.skipped };
  }
  async fixed(store, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && current?.attempt === attempt && request && request.candidate.input.objectKind === "Fields", "MissingFixedRequest", "request");
    parseEnvelope({ protocolVersion: "1.0", sdkVersion: "0.1.0", context: { requestId: "fields", traceId: "fields" }, message: "FixedRequest", payload: request });
    requireValue(same26(request.binding, this.binding) && same26(request.candidate.input.target, requireListTarget(step.definition.target)), "AdapterBindingMismatch", "request");
    requireValue(same26(request.arguments, encodeFields(request.candidate.input.definition.Upserts, requireListTarget(step.definition.target))), "CodecCandidateMismatch", "request");
    const contexts = request.candidate.input.resources.filter((r) => r.relativePath === "defaults/datalist/field/fixed-read.json");
    requireValue(contexts.length === 1, "MissingFieldsPreparationContext", "context");
    return { run, step, request, ids: request.candidate.input.definition.Upserts.map((f) => f.FieldID) };
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    requireValue(fixed.run.revision === revision2, "RevisionConflict", "revision");
    return deepFreeze(structuredClone(fixed.request));
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.fixed(store, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: {
      action,
      toolName: this.binding.toolName,
      registeredToolName: registeredTool("appbuilder_list_fields_write"),
      declarationHash: this.binding.contractHash,
      arguments: claim.request.arguments
    }, dispatch: "native-host-once", authorization: "required-at-host" };
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    const { request, ids } = await this.fixed(store, action.stepKey, action.attempt);
    let result;
    let body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      result = decodeNumericReceipt(body, "List", { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: "Fields", ObjectIds: ids }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (result.status !== "Succeeded") {
      try {
        const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(raw2);
        const r = raw2;
        if (r.ListId === requireListTarget(action.target).listId && r.Kind === "Fields" && r.ObjectIds.every((id2) => ids.includes(id2)))
          result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, r] });
      } catch {
      }
    }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    const accepted = await store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
    const fields = result.status === "Succeeded" ? request.candidate.input.objectKind === "Fields" ? request.candidate.input.definition.Upserts : [] : [];
    return { ...accepted, confirmedFields: fields.map((f) => ({ ...f, proof: "WriteAcknowledged", isFilterProof: "BuilderOnlyNoMcpMapping" })) };
  }
  async reconcileUnknown(store, revision2, stepKey, attempt, reads) {
    const { run, step, request } = await this.fixed(store, stepKey, attempt);
    const current = currentAttempt(step), action = current.fileAction;
    requireValue(action?.kind === "Submit", "ListFieldsReadbackUnavailable", stepKey);
    if (reads === void 0) {
      requireValue(run.revision === revision2, "RevisionConflict", "revision");
      requireValue(current.state === "WaitingManual" && current.result?.status === "Unknown" && !current.result.partialReceipts.length, "ListFieldsReadbackUnavailable", stepKey);
      const { applicationId, listId } = requireListTarget(step.definition.target);
      return {
        status: "NeedsReads",
        revision: revision2,
        actionRef: action.actionRef,
        calls: listFieldsReadbackCalls(applicationId, listId),
        automaticReplay: false
      };
    }
    const captured = structuredClone(reads), result = listFieldsReadbackResult(request, captured);
    const noWrite = result.error?.code === LIST_FIELDS_ABSENT ? { source: "VerifiedReadback", operationId: current.operationId, code: LIST_FIELDS_ABSENT } : void 0;
    return store.acceptReceipt(this.identity, revision2, { action, outcome: {
      result,
      listFieldsReadback: captured,
      ...noWrite ? { noWrite } : {}
    } });
  }
  /** Downstream consumes the fixed request only after this action's exact stored server receipt. */
  async confirmedField(store, stepKey, attempt, reference2) {
    exact(reference2, [], ["fieldId", "fieldName", "internalName"], "reference");
    requireValue(Object.values(reference2).some((v) => typeof v === "string" && v.length > 0), "MissingFieldReference", "reference");
    const { run, step, request, ids } = await this.fixed(store, stepKey, attempt), current = currentAttempt(step), result = current.result;
    requireValue(current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "Fields" && result.receipt.ListId === requireListTarget(step.definition.target).listId && same26(result.receipt.ObjectIds, ids), "FieldsNotReceiptConfirmed", "result");
    requireValue(request.candidate.input.objectKind === "Fields", "MissingFixedRequest", "request");
    const matches = request.candidate.input.definition.Upserts.filter((f) => (reference2.fieldId === void 0 || reference2.fieldId === f.FieldID) && (reference2.fieldName === void 0 || reference2.fieldName === f.FieldName) && (reference2.internalName === void 0 || reference2.internalName === f.InternalName));
    requireValue(matches.length === 1, "MissingOrAmbiguousConfirmedField", "reference");
    return deepFreeze({
      field: structuredClone(matches[0]),
      proof: "WriteAcknowledged",
      definitionProof: "HardValidatedFixedRequest",
      isFilterMapping: "unavailable",
      actionRef: current.fileAction.actionRef,
      runId: run.identity.runId
    });
  }
};

// dist/runtime/form-submit-confirmation.js
function addSubmitConfirmation(baseline, input2) {
  exact(input2, ["actionId", "question"], [], "submitConfirmation");
  const actionId = text(input2.actionId, "actionId"), question2 = text(input2.question, "question");
  requireValue(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(actionId) && question2.trim().length > 0, "InvalidSubmitConfirmation", "submitConfirmation");
  const form = baseline.LayoutView;
  requireValue(form && typeof form === "object" && !Array.isArray(form) && Array.isArray(form.children) && form.formDef === void 0 && form.formdef === void 0, "UnsupportedSubmitConfirmation", "LayoutView");
  const events = object(form.formAction ?? {}, "formAction");
  requireValue(events.onSubmit == null || events.onSubmit === "", "SubmitActionAlreadyBound", "formAction.onSubmit");
  requireValue(form.actions == null || Array.isArray(form.actions), "InvalidFormActions", "actions");
  const actions3 = getFormActions(form);
  requireValue(!actions3.some((action2) => text(object(action2, "action").id, "id").toLowerCase() === actionId.toLowerCase()), "FormActionIdConflict", "actionId");
  const variables = form.tempVars ?? [];
  requireValue(Array.isArray(variables), "InvalidTemporaryVariables", "tempVars");
  const names = new Set(variables.map((variable) => text(object(variable, "tempVar").id, "id").toLowerCase()));
  let name = "confirmSubmit";
  for (let i = 2; names.has(name.toLowerCase()); i++)
    name = "confirmSubmit" + i;
  const result = { type: "expr", exprType: "variable", valueType: "string", id: "__temp_" + name, name };
  const action = { id: actionId, name: "确认提交", steps: [
    { type: "confirm", condition: [], continue: false, attrs: { confirm_qs: [{ type: "str", value: question2 }], confirm_rs: result } },
    {
      type: "submit",
      condition: [result, { type: "op", op: "==" }, { type: "bool", value: true }],
      continue: false,
      attrs: { submitType: "1" }
    }
  ] };
  const applied = applyFormActionArtifact({ ...form, formAction: form.formAction ?? {}, tempVars: [...variables, { id: name }] }, action, [{ type: "form", attrPath: "/formAction/onSubmit" }]);
  return {
    definition: { ...baseline, LayoutView: applied.definition },
    changedPaths: ["/LayoutView/tempVars", "/LayoutView/actions", "/LayoutView/formAction"]
  };
}

// dist/runtime/form-resources.js
async function completeFormResources(source3, snapshot, publicForm, listType = 1, includePublicFormGrid = false) {
  requireValue(snapshot.ref.agentType === (publicForm ? "PublicFormFormAgent" : "ListFormAgent"), "SnapshotAgentMismatch", "form");
  const current = await listCurrentResources(source3, snapshot);
  const domain = publicForm ? "datalist/publicform" : "datalist/form";
  const prefixes = ["schemas/control/", "samples/control/", `schemas/${domain}/`, `samples/${domain}/`];
  const paths = current.manifest.files.filter((file) => file.path.endsWith(".json") && prefixes.some((prefix2) => file.path.startsWith(prefix2))).map((file) => file.path);
  if (!publicForm && listType === 16)
    paths.push(DOCUMENT_SAMPLE_PATH);
  return Promise.all([
    ...paths.map((path) => current.get(path)),
    current.sectionSample(),
    ...includePublicFormGrid ? [current.publicFormGridSectionSample()] : []
  ]);
}

// dist/runtime/native-form.js
var contextPath = "defaults/datalist/form/fixed-read.json";
var NativeFormAdapter = class _NativeFormAdapter {
  operation;
  logger;
  identity;
  binding;
  listPlan;
  constructor(identity2, operation4, logger, listPlan) {
    this.operation = operation4;
    this.logger = logger;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && isAtomicNativeConnection(identity2) && ["form", "display", "form-update"].includes(operation4), "AdapterBindingMismatch", "identity");
    this.identity = deepFreeze(structuredClone(identity2));
    if (listPlan) {
      requireValue(identity2.planHash === basicListPlanHash(listPlan), "ListPlanBindingMismatch", "listPlan");
      this.listPlan = deepFreeze(structuredClone(listPlan));
    }
    const toolName = operation4 === "display" ? "appbuilder_list_write" : "appbuilder_list_object_write";
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: operation4 === "display" ? "list.form-display" : "list.form",
      operation: operation4 === "form" ? "create" : "update",
      toolName,
      contractHash: sha256(native_form_generated_default.tools[toolName].declarationHash),
      adapterBinding: native_form_generated_default.adapterBinding
    });
  }
  capabilities() {
    return {
      nativeHostHandoff: true,
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      fullDefinitionEquivalence: false,
      recordSubmissionProven: false
    };
  }
  verifyReads(reads, target2) {
    exact(reads, ["contract", "metadata", ...this.operation === "form-update" ? ["layout"] : []], [], "reads");
    requireListOperation(parseMcpBody(reads.contract), this.operation === "display" ? "List" : "Form", this.operation === "form" ? "Create" : "Update");
    const response3 = object(parseMcpBody(reads.metadata), "metadata");
    requireValue(response3.Status === 0, "MetadataUnavailable", "Status");
    requireValue(target2.listType === 1 || target2.listType === 16, "FormOutsideScope", "target/listType");
    const decoded = decodeUatLayoutMetadataRead(response3.Data, { ...target2, listType: target2.listType }), raw2 = object(decoded.wire, "metadata");
    requireValue(!decoded.readOnly, "ReadOnlyDefinition", "metadata");
    const index = object(raw2.ObjectIndex, "ObjectIndex");
    requireValue(Array.isArray(index.Items), "IncompleteObjectIndex", "Items");
    if (this.operation === "form")
      requireValue(!index.Items.some((v) => {
        const item = object(v, "item");
        return item.ObjectID === target2.objectId;
      }), "DedicatedFormAlreadyExists", "ObjectIndex");
    let layout;
    if (this.operation === "form-update") {
      requireValue(index.Items.filter((v) => {
        const item = object(v, "item");
        return item.Kind === "Form" && item.Type === 1 && item.ObjectID === target2.objectId;
      }).length === 1, "DefaultIdentityUnavailable", "ObjectIndex");
      const body = object(parseMcpBody(reads.layout), "layout");
      requireValue(body.Status === 0, "FormReadUnavailable", "Status");
      layout = decodeFormUpdateLayout(object(body.Data, "layout.Data").Layout, target2);
    }
    return { decoded, raw: raw2, layout };
  }
  async bindReads(store, revision2, stepKey, attempt, reads, sources) {
    asJson3({ reads, sources });
    const fixed = deepFreeze(structuredClone({ reads, sources }));
    if (this.listPlan)
      await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision2, stepKey, attempt);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(step, "UnknownStep", stepKey);
    if (this.operation === "form-update")
      requireValue(this.listPlan || !step.definition.identitySource, "ListPlanRequired", stepKey);
    this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
    return store.bindFormReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async fields(source3) {
    exact(source3, ["directory", "identity", "stepKey", "attempt", "references"], [], "fieldSource");
    requireValue(source3.identity.environment === this.identity.environment && source3.identity.endpoint === this.identity.endpoint && source3.identity.connectionIdentity === this.identity.connectionIdentity && Array.isArray(source3.references), "FieldSourceMismatch", "fieldSource");
    const store = await LocalStepStore.open({ directory: source3.directory }), adapter = new NativeFieldsAdapter(source3.identity);
    const fields = [];
    for (const reference2 of source3.references) {
      const confirmed2 = await adapter.confirmedField(store, source3.stepKey, source3.attempt, reference2);
      requireValue(isFieldWriteAcknowledgement(confirmed2.proof) && confirmed2.definitionProof === "HardValidatedFixedRequest" && confirmed2.isFilterMapping === "unavailable" && confirmed2.runId === source3.identity.runId && confirmed2.actionRef.length > 0, "FieldSourceMismatch", "proof");
      fields.push({ ...confirmed2, proof: "WriteAcknowledged", definitionProof: "HardValidatedFixedRequest", isFilterMapping: "unavailable" });
    }
    requireValue(new Set(fields.map((f) => f.field.FieldID)).size === fields.length, "AmbiguousConfirmedFields", "fields");
    return fields;
  }
  verifyFields(fields, decoded) {
    for (const confirmed2 of fields) {
      const matches = decoded.definitions.filter((value) => value.Definition.FieldID === confirmed2.field.FieldID);
      requireValue(matches.length === 1, "ConfirmedFieldMetadataMismatch", "Fields");
      const observed = object(matches[0].Definition, "field"), expected = confirmed2.field;
      for (const key2 of ["FieldName", "InternalName", "Type", "FieldType", "DisplayName", "ListID", "IsSystem", "IsUnique", "Status"])
        requireValue(observed[key2] === expected[key2], "ConfirmedFieldMetadataMismatch", key2);
      requireValue(typeof observed.Rules === "string" && same26(JSON.parse(observed.Rules), expected.Rules), "ConfirmedFieldMetadataMismatch", "Rules");
    }
  }
  async prepareContext(store, revision2, stepKey, attempt, reads, sources) {
    reads = deepFreeze(structuredClone(reads));
    sources = deepFreeze(structuredClone(sources));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && step && action && currentAttempt(step).attempt === attempt && same26(action.snapshots, sources.map((s) => s.ref)) && sources.length === 1, "ReadPreparationBindingMismatch", "reads");
    const verified = this.verifyReads(reads, requireListTarget(step.definition.target)), source3 = sources[0], resources = [];
    const snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const complete = this.operation !== "display";
    if (complete)
      resources.push(...await completeFormResources(source3, snapshot, false, requireListTarget(step.definition.target).listType));
    return { run, step, reads, sources, resources, ...verified };
  }
  async savePrepared(store, revision2, stepKey, attempt, sources, prepared2, context2, baselineWire) {
    const content = JSON.stringify(context2), resources = [
      ...prepared2.candidate.input.resources,
      { relativePath: contextPath, content, contentHash: resourceDigest(content), kind: "Default" }
    ];
    let domain = { ...prepared2.candidate, input: { ...prepared2.candidate.input, resources } };
    if (domain.input.baseline)
      domain = { ...domain, baselineEvidence: { source: "McpRead", contentHash: contentHash(asJson3(domain.input.baseline)), complete: true } };
    const args = domain.input.objectKind === "Form" ? this.operation === "form-update" ? encodeFormUpdate(decodeFormUpdateLayout(baselineWire, requireListTarget(domain.input.target)), domain.input.definition) : encodeForm(domain.input.definition, requireListTarget(domain.input.target)) : encodeFormDisplay(domain.input.definition, requireListTarget(domain.input.target));
    const schema = this.operation === "display" ? native_form_generated_default.listOperation.InputSchema : native_form_generated_default.formOperation.InputSchema;
    validateFormWire(args, schema);
    const request = fixRequest({
      candidate: domain,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map((s) => s.ref.snapshotHash))),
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
      context: { requestId: stepKey, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: domain.input.objectKind },
      details: { changedPathCount: domain.input.changedPaths.length, automaticReadback: false }
    });
    return { run, prepared: prepared2, fixedRequest: request };
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, input2) {
    input2 = deepFreeze(structuredClone(input2));
    requireValue(this.operation === "form", "AdapterBindingMismatch", "operation");
    exact(input2, "definition" in input2 ? ["definition", "fieldSource"] : ["title", "controlIds", "fieldSource"], "definition" in input2 ? [] : ["fieldControlIds"], "input");
    const title = "definition" in input2 ? input2.definition.Title : input2.title;
    text(title, "title");
    const ctx = await this.prepareContext(store, revision2, stepKey, attempt, reads, sources), fields = await this.fields(input2.fieldSource);
    if (ctx.step.definition.operation === "Create") {
      const index = object(object(ctx.decoded.wire, "metadata").ObjectIndex, "ObjectIndex");
      requireValue(!index.Items.some((raw2) => {
        const item = object(raw2, "item");
        return item.Kind === "Form" && String(item.Title).trim().toLowerCase() === title.trim().toLowerCase();
      }), "DedicatedFormAlreadyExists", "title");
    }
    this.verifyFields(fields, ctx.decoded);
    const prepared2 = "definition" in input2 ? prepareCompleteForm(requireListTarget(ctx.step.definition.target), input2.definition, fields, ctx.resources, formValidationFields(ctx.decoded)) : prepareForm({ target: requireListTarget(ctx.step.definition.target), title: input2.title, controlIds: input2.controlIds, ...input2.fieldControlIds ? { fieldControlIds: input2.fieldControlIds } : {}, fields, resources: ctx.resources, trustedValidationFields: formValidationFields(ctx.decoded) });
    return this.savePrepared(store, revision2, stepKey, attempt, ctx.sources, prepared2, { input: input2, fields, reads: ctx.reads });
  }
  async prepareExistingFields(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.operation === "form" && matchesMcpEndpoint(this.identity) && !this.listPlan, "StandaloneFormCreateOutsideScope", stepKey);
    const fixed = deepFreeze(structuredClone(asJson3(input2)));
    const ctx = await this.prepareContext(store, revision2, stepKey, attempt, reads, sources);
    requireValue(!ctx.step.definition.identitySource && ctx.step.definition.operation === "Create", "StandaloneFormCreateOutsideScope", stepKey);
    const prepared2 = this.buildExistingFieldsForm(requireListTarget(ctx.step.definition.target), fixed, ctx.decoded, ctx.resources);
    return this.savePrepared(store, revision2, stepKey, attempt, ctx.sources, prepared2, {
      input: fixed,
      existingFields: true,
      fields: [],
      reads: ctx.reads
    });
  }
  buildExistingFieldsForm(target2, input2, decoded, resources) {
    exact(input2, ["definition"], [], "input");
    const title = text(input2.definition.Title, "title").trim(), index = object(object(decoded.wire, "metadata").ObjectIndex, "ObjectIndex");
    requireValue(title.length > 0 && Array.isArray(index.Items) && (index.TotalCount === void 0 || index.TotalCount === index.Items.length), "StandaloneFormCreateOutsideScope", "title/ObjectIndex");
    requireValue(!index.Items.some((raw2) => {
      const item = object(raw2, "item");
      return item.Kind === "Form" && String(item.Title).trim().toLowerCase() === title.toLowerCase();
    }), "DedicatedFormAlreadyExists", "title");
    const byId = new Map(formValidationFields(decoded).map((field) => [String(field.FieldID), field]));
    const walk = (raw2) => {
      const control = object(raw2, "control");
      if (control.fieldID !== void 0 && control.binding !== void 0) {
        const field = typeof control.fieldID === "string" ? byId.get(control.fieldID) : void 0;
        requireValue(field?.FieldName === control.binding, "StandaloneFormFieldBindingMismatch", "fieldID/binding");
      }
      if (Array.isArray(control.children))
        control.children.forEach(walk);
    };
    walk(input2.definition.LayoutView);
    return prepareCompleteForm(target2, input2.definition, [], resources, [...byId.values()]);
  }
  /** Create only a planned absent Form, using this List's own receipt-confirmed fields. */
  async prepareListCreate(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.operation === "form" && this.listPlan, "AdapterBindingMismatch", "operation");
    asJson3({ reads, sources, input: input2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, input: input2 }));
    exact(fixed.input, "definition" in fixed.input ? ["definition"] : ["title", "controlIds"], "definition" in fixed.input ? [] : ["fieldControlIds", "standardDefaults"], "input");
    const child3 = await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision2, stepKey, attempt);
    requireValue(child3.objectKind === "Form" && child3.operation === "Create", "ListChildOutsideScope", stepKey);
    const ctx = await this.prepareContext(store, revision2, stepKey, attempt, fixed.reads, fixed.sources), fields = child3.fields.fields;
    this.verifyFields(fields, ctx.decoded);
    const prepared2 = this.buildListCreate(child3.target, fixed.input, fields, ctx.resources, ctx.decoded);
    return this.savePrepared(store, revision2, stepKey, attempt, fixed.sources, prepared2, { input: fixed.input, fields, reads: fixed.reads, listPlanHash: basicListPlanHash(this.listPlan) });
  }
  buildListCreate(target2, input2, fields, resources, decoded) {
    const trustedValidationFields = formValidationFields(decoded);
    if ("definition" in input2)
      return prepareCompleteForm(target2, input2.definition, fields, resources, trustedValidationFields);
    const { standardDefaults, ...formInput } = input2;
    if (standardDefaults === void 0)
      return prepareForm({ target: target2, ...formInput, fields: [...fields], resources, trustedValidationFields });
    requireValue(standardDefaults === true && this.listPlan, "ListChildOutsideScope", "standardDefaults");
    const resolved = resolveStandardListDefaultFields(planStandardListDefaults(this.listPlan), decodeUatMetadataReadV2(decoded.wire, target2));
    const prepared2 = prepareStandardListDefaultForm({ target: target2, ...formInput, fields: resolved.form, resources, trustedValidationFields });
    assertStandardListDefaultForm(resolved, prepared2.definition);
    return prepared2;
  }
  async prepareUpdate(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.operation === "form-update", "AdapterBindingMismatch", "operation");
    asJson3({ reads, sources, input: input2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, input: input2 }));
    const child3 = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision2, stepKey, attempt) : void 0;
    const ctx = await this.prepareContext(store, revision2, stepKey, attempt, fixed.reads, fixed.sources);
    requireValue(ctx.step.definition.objectKind === "Form" && ctx.step.definition.operation === "Update" && ctx.layout, "FormUpdateOutsideScope", stepKey);
    requireValue(child3 ? child3.objectKind === "Form" && child3.operation === "Update" : !ctx.step.definition.identitySource, "ListChildOutsideScope", stepKey);
    const fields = child3?.fields?.fields ?? [];
    const prepared2 = this.buildUpdate(ctx.layout, fixed.input, fields, ctx.resources, formValidationFields(ctx.decoded));
    return this.savePrepared(store, revision2, stepKey, attempt, fixed.sources, prepared2, {
      input: fixed.input,
      fields,
      reads: fixed.reads,
      baselineWire: ctx.layout.wire,
      ...this.listPlan ? { listPlanHash: basicListPlanHash(this.listPlan) } : {}
    }, ctx.layout.wire);
  }
  buildUpdate(layout, input2, fields, resources, trustedValidationFields) {
    if ("submitConfirmation" in input2) {
      exact(input2, ["submitConfirmation"], [], "input");
      requireValue(layout.target.listType === 1, "UnsupportedSubmitConfirmation", "listType");
      input2 = addSubmitConfirmation(layout.definition, input2.submitConfirmation);
    }
    if ("definition" in input2) {
      exact(input2, ["definition", "changedPaths"], [], "input");
      const { definition, changedPaths } = input2;
      return { candidate: prepareCompleteFormUpdate(layout.target, layout.definition, definition, fields, changedPaths, resources, trustedValidationFields), definition };
    }
    requireValue(this.listPlan, "ListPlanRequired", "fieldInsertion");
    exact(input2, ["contentControlId", "controlIds"], ["fieldControlIds"], "input");
    return prepareFormFieldInsertion({ target: layout.target, baseline: layout.definition, fields, resources, trustedValidationFields, ...input2 });
  }
  async prepareDisplay(store, revision2, stepKey, attempt, reads, sources, formStepKey, formAttempt) {
    requireValue(this.operation === "display", "AdapterBindingMismatch", "operation");
    asJson3({ reads, sources });
    const fixed = deepFreeze(structuredClone({ reads, sources }));
    const child3 = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision2, stepKey, attempt) : void 0;
    const ctx = await this.prepareContext(store, revision2, stepKey, attempt, fixed.reads, fixed.sources);
    requireValue(child3 ? child3.form?.stepKey === formStepKey : ctx.step.definition.dependencyStepKeys.includes(formStepKey), "MissingFormDependency", "step");
    const form = child3?.form ?? await new _NativeFormAdapter(this.identity, "form").confirmedForm(store, formStepKey, formAttempt);
    requireValue(form.stepKey === formStepKey && form.attempt === formAttempt, "FormNotReceiptConfirmed", "form");
    const initializing = child3 && ctx.run.steps.find((s) => s.definition.stepKey === "default-form")?.definition.operation === "Create";
    const target2 = requireListTarget(ctx.step.definition.target);
    requireValue(target2.listType === 1 || target2.listType === 16, "FormOutsideScope", "target/listType");
    const unboundDocument = target2.listType === 16 && ctx.raw.LayoutView === null;
    requireValue(initializing || unboundDocument || typeof ctx.raw.LayoutView === "string", "IncompleteDisplayBaseline", "LayoutView");
    const layoutView = initializing || unboundDocument ? readUnboundListFormDisplay(ctx.raw.LayoutView) : JSON.parse(ctx.raw.LayoutView);
    const baseline = { ListID: target2.listId, Type: target2.listType, LayoutView: layoutView };
    const prepared2 = prepareFormDisplay({ target: requireListTarget(ctx.step.definition.target), baseline, form, resources: ctx.resources });
    return this.savePrepared(store, revision2, stepKey, attempt, fixed.sources, prepared2, {
      formStepKey,
      formAttempt,
      baseline,
      form,
      ...this.listPlan ? { listPlanHash: basicListPlanHash(this.listPlan) } : {}
    });
  }
  async fixed(store, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && step && current?.attempt === attempt && request && same26(request.binding, this.binding), "MissingFixedRequest", "request");
    const contexts = request.candidate.input.resources.filter((r) => r.relativePath === contextPath);
    requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
    const context2 = object(JSON.parse(contexts[0].content), "context");
    const resources = request.candidate.input.resources.filter((r) => r.relativePath !== contextPath);
    const verified = this.operation === "display" || context2.reads === void 0 ? void 0 : this.verifyReads(context2.reads, requireListTarget(step.definition.target));
    const trustedValidationFields = verified && formValidationFields(verified.decoded);
    let expected;
    if (this.listPlan)
      requireValue(context2.listPlanHash === basicListPlanHash(this.listPlan), "ListPlanBindingMismatch", "context");
    if (this.operation === "form-update") {
      requireValue(verified?.layout && trustedValidationFields && request.candidate.input.objectKind === "Form", "AdapterBindingMismatch", "objectKind");
      const child3 = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, "Restore") : void 0;
      const fields = child3?.fields?.fields ?? [];
      requireValue(same26(fields, context2.fields) && (this.listPlan !== void 0 || context2.listPlanHash === void 0 && !step.definition.identitySource), "FieldSourceMismatch", "fields");
      requireValue(same26(verified.layout.wire, context2.baselineWire), "BaselineCodecMismatch", "baseline");
      expected = this.buildUpdate(verified.layout, context2.input, fields, resources, trustedValidationFields);
      requireValue(same26(expected.candidate.input.baseline, request.candidate.input.baseline) && same26(expected.candidate.input.changedPaths, request.candidate.input.changedPaths), "BaselineCodecMismatch", "baseline");
    } else if (this.operation === "form") {
      requireValue(trustedValidationFields && request.candidate.input.objectKind === "Form", "AdapterBindingMismatch", "objectKind");
      const input2 = context2.input;
      const target2 = requireListTarget(step.definition.target);
      if (context2.existingFields === true) {
        requireValue(verified && "definition" in input2 && matchesMcpEndpoint(this.identity) && !this.listPlan && !step.definition.identitySource && same26(context2.fields, []), "StandaloneFormCreateOutsideScope", stepKey);
        expected = this.buildExistingFieldsForm(target2, input2, verified.decoded, resources);
      } else {
        const fields = this.listPlan ? (await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, "Restore")).fields.fields : await this.fields(input2.fieldSource);
        requireValue(same26(fields, context2.fields), "FieldSourceMismatch", "fields");
        expected = this.listPlan && verified ? this.buildListCreate(target2, input2, fields, resources, verified.decoded) : "definition" in input2 ? prepareCompleteForm(target2, input2.definition, fields, resources, trustedValidationFields) : prepareForm({ target: target2, title: input2.title, controlIds: input2.controlIds, ...input2.fieldControlIds ? { fieldControlIds: input2.fieldControlIds } : {}, fields, resources, trustedValidationFields });
      }
    } else {
      requireValue(request.candidate.input.objectKind === "FormDisplay" && (this.listPlan || step.definition.dependencyStepKeys.includes(String(context2.formStepKey))), "MissingFormDependency", "step");
      const form = this.listPlan ? (await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, "Restore")).form : await new _NativeFormAdapter(this.identity, "form").confirmedForm(store, String(context2.formStepKey), Number(context2.formAttempt));
      requireValue(same26(form, context2.form), "FormNotReceiptConfirmed", "form");
      expected = prepareFormDisplay({ target: requireListTarget(step.definition.target), baseline: context2.baseline, form, resources });
    }
    requireValue(same26(request.candidate.input.definition, expected.definition), "CodecCandidateMismatch", "definition");
    const args = this.operation === "form-update" ? encodeFormUpdate(decodeFormUpdateLayout(context2.baselineWire, requireListTarget(step.definition.target)), expected.definition) : this.operation === "form" ? encodeForm(expected.definition, requireListTarget(step.definition.target)) : encodeFormDisplay(expected.definition, requireListTarget(step.definition.target));
    requireValue(same26(request.arguments, args), "CodecCandidateMismatch", "arguments");
    validateFormWire(args, this.operation === "display" ? native_form_generated_default.listOperation.InputSchema : native_form_generated_default.formOperation.InputSchema);
    return { run, step, current, request };
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    requireValue(fixed.run.revision === revision2, "RevisionConflict", "revision");
    return deepFreeze(structuredClone(fixed.request));
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.fixed(store, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: {
      action,
      toolName: this.binding.toolName,
      registeredToolName: registeredTool(this.binding.toolName),
      arguments: claim.request.arguments
    }, dispatch: "native-host-once", authorization: "required-at-host" };
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    const kind = this.operation === "display" ? "List" : "Form", ids = [requireListTarget(action.target).objectId];
    let result, body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      result = decodeNumericReceipt(body, "List", { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: kind, ObjectIds: ids }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (result.status !== "Succeeded")
      try {
        const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(raw2);
        const receipt = raw2;
        if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === kind && receipt.ObjectIds.every((id2) => ids.includes(id2)))
          result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
      } catch {
      }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    return store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
  }
  async confirmedForm(store, stepKey, attempt) {
    requireValue(this.operation !== "display", "AdapterBindingMismatch", "operation");
    const { step, current, request } = await this.fixed(store, stepKey, attempt), result = current.result;
    requireValue(current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "Form" && result.receipt.ListId === requireListTarget(step.definition.target).listId && same26(result.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), "FormNotReceiptConfirmed", "result");
    return deepFreeze({
      formId: int64(result.receipt.ObjectIds[0]),
      listId: result.receipt.ListId,
      actionRef: current.fileAction.actionRef,
      stepKey,
      attempt,
      requestHash: request.requestHash,
      proof: "WriteAcknowledged"
    });
  }
  async verifyReadback(store, revision2, stepKey, attempt, response3) {
    if (this.operation === "display") {
      const fixed = await this.fixed(store, stepKey, attempt), target3 = requireListTarget(fixed.step.definition.target);
      const result = fixed.current.result;
      requireValue(fixed.run.revision === revision2 && fixed.current.state === "Succeeded" && result?.status === "Succeeded" && result.actualStatus === 0 && result.receipt?.kind === "McpList" && result.receipt.Kind === "List" && result.receipt.ListId === target3.listId && same26(result.receipt.ObjectIds, [target3.listId]), "FormDisplayNotReceiptConfirmed", "result");
      const call2 = { toolName: "appbuilder_list_metadata_get", arguments: { applicationId: target3.applicationId, listId: target3.listId } };
      if (response3 === void 0)
        return { status: "NeedsReads", call: call2, remoteWrite: false };
      const body2 = object(parseMcpBody(response3), "formDisplayReadback");
      requireValue(body2.Status === 0 && (target3.listType === 1 || target3.listType === 16), "FormDisplayReadbackUnavailable", "formDisplayReadback");
      const decoded = decodeUatLayoutMetadataRead(body2.Data, { ...target3, listType: target3.listType });
      const raw2 = object(decoded.wire, "metadata");
      requireValue(typeof raw2.LayoutView === "string", "FormDisplayReadbackUnavailable", "LayoutView");
      const observed2 = object(JSON.parse(raw2.LayoutView), "LayoutView");
      const expected2 = object(fixed.request.candidate.input.definition.LayoutView, "LayoutView");
      requireValue(["add", "edit", "view"].every((key2) => observed2[key2] === expected2[key2]), "FormDisplayReadbackMismatch", "LayoutView");
      return { status: "ReadVerified", verification: "FormDisplayBindingsReadback", remoteWrite: false };
    }
    const proof = await this.confirmedForm(store, stepKey, attempt);
    const request = await store.restoreFixedRequest(this.identity, revision2, stepKey, attempt);
    requireValue(request.requestHash === proof.requestHash, "FormReadbackRequestMismatch", "request");
    const target2 = requireListTarget(request.candidate.input.target);
    const call = { toolName: "appbuilder_list_object_get", arguments: {
      applicationId: target2.applicationId,
      listId: target2.listId,
      kind: "Form",
      objectId: target2.objectId
    } };
    if (response3 === void 0)
      return { status: "NeedsReads", call, proof, remoteWrite: false };
    const body = object(parseMcpBody(response3), "formReadback");
    requireValue(body.Status === 0, "FormReadbackUnavailable", "formReadback");
    const observed = decodeFormUpdateLayout(object(body.Data, "formReadback.Data").Layout, target2).definition;
    const expected = request.candidate.input.definition;
    requireValue(observed.Title === expected.Title && same26(observed.LayoutView, expected.LayoutView), "FormReadbackContentMismatch", "Title/Resource");
    return { status: "ReadVerified", verification: "FormTitleAndResourceReadback", proof, remoteWrite: false };
  }
};

// dist/runtime/notification-baseline-read.js
import { join as join8 } from "node:path";
import { randomUUID as randomUUID6 } from "node:crypto";
var NotificationBaselineReader = class {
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
    const run = await this.parentStore.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === create.stepKey), current = step && currentAttempt(step), r = current?.result;
    requireValue(same26(run.identity, this.identity) && step?.definition.objectKind === "Notification" && step.definition.operation === "Create" && current?.attempt === create.attempt && current.state === "Succeeded" && r?.status === "Succeeded" && r.actualStatus === 0 && r.receipt?.kind === "McpList" && r.receipt.Kind === "Notification" && r.receipt.ListId === create.listId && same26(r.receipt.ObjectIds, [create.notificationId]) && current.fileAction?.actionRef === create.actionRef && current.prepared?.request?.requestHash === create.requestHash, "NotificationNotReceiptConfirmed", "create");
    requireValue(acceptLate || !run.cancelled, "RunCancelled", "identity");
    return requireListTarget(step.definition.target);
  }
  async locked(work) {
    const root = await privateDirectory(this.directory), writer = new LocalWriter(root);
    return writer.withWriter(() => work(join8(root, "baseline-read.json")));
  }
  async prepare(create, target2, source3) {
    const parentTarget = await this.guard(create);
    requireValue(same26(target2, parentTarget), "NotificationBaselineIdentityMismatch", "target");
    requireValue(create.proof === "WriteAcknowledged" && create.listId === target2.listId && create.notificationId === target2.objectId && target2.listType === 1, "NotificationNotReceiptConfirmed", "create");
    await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    return this.locked(async (path) => {
      try {
        await readPrivate(path);
        requireValue(false, "BaselineReadAlreadyExists", "read");
      } catch (e) {
        if (errorCode(e) !== "ENOENT")
          throw e;
      }
      const action = {
        kind: "Read",
        stepKey: "read-t14-notification-baseline",
        actionRef: randomUUID6(),
        identity: this.identity,
        target: target2,
        create,
        source: source3,
        arguments: { applicationId: target2.applicationId, listId: target2.listId, kind: "Notification", objectId: create.notificationId }
      };
      const state2 = { action, phase: "Prepared", dispatched: false, actionHash: contentHash(asJson3(action)) };
      await atomicReplace(path, JSON.stringify(state2), this.writeFault);
      return state2;
    });
  }
  validate(state2, create, target2) {
    requireValue(same26(state2.action.identity, this.identity) && same26(state2.action.create, create) && state2.action.stepKey === "read-t14-notification-baseline" && state2.action.kind === "Read" && state2.actionHash === contentHash(asJson3(state2.action)) && state2.action.arguments.kind === "Notification" && state2.action.arguments.objectId === create.notificationId && requireListTarget(state2.action.target).objectId === create.notificationId, "NotificationBaselineActionMismatch", "action");
    requireValue(same26(requireListTarget(state2.action.target), target2) && same26(state2.action.arguments, { applicationId: target2.applicationId, listId: target2.listId, kind: "Notification", objectId: target2.objectId }), "NotificationBaselineIdentityMismatch", "target");
  }
  async dispatch(create) {
    const target2 = await this.guard(create);
    return this.locked(async (path) => {
      const state2 = JSON.parse(await readPrivate(path));
      this.validate(state2, create, target2);
      requireValue(state2.phase === "Prepared" && !state2.dispatched, "BaselineReadReplayForbidden", "phase");
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      state2.phase = "Submitting";
      state2.dispatched = true;
      await atomicReplace(path, JSON.stringify(state2), this.writeFault);
      return { action: state2.action, registeredToolName: registeredTool("appbuilder_list_object_get"), arguments: state2.action.arguments };
    });
  }
  async accept(create, action, response3) {
    const target2 = await this.guard(create, true);
    return this.locked(async (path) => {
      const state2 = JSON.parse(await readPrivate(path));
      this.validate(state2, create, target2);
      requireValue(same26(action, state2.action) && state2.dispatched && ["Submitting", "Unknown"].includes(state2.phase), "NotificationBaselineActionMismatch", "action");
      try {
        const body = object(parseMcpBody(response3), "response");
        requireValue(body.Status === 0, "NotificationBaselineUnavailable", "Status");
        const data3 = exact(body.Data, ["Notification"], ["Layout", "WorkflowBundle", "PublicForm"], "Data");
        requireValue(["Layout", "WorkflowBundle", "PublicForm"].every((k) => data3[k] === void 0 || data3[k] === null), "UnexpectedBaselineObject", "Data");
        const wire = object(data3.Notification, "Notification"), definition = decodeNotification(wire, requireListTarget(state2.action.target));
        state2.baseline = { wire, definition, responseHash: contentHash(asJson3(response3)) };
        state2.phase = "Succeeded";
      } catch {
        state2.phase = "Unknown";
      }
      await atomicReplace(path, JSON.stringify(state2), this.writeFault);
      return state2;
    });
  }
  async confirmed(create) {
    const target2 = await this.guard(create, true);
    return this.locked(async (path) => {
      const state2 = JSON.parse(await readPrivate(path));
      this.validate(state2, create, target2);
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      requireValue(state2.phase === "Succeeded" && state2.dispatched && state2.baseline && same26(decodeNotification(state2.baseline.wire, requireListTarget(state2.action.target)), state2.baseline.definition), "IncompleteNotificationBaseline", "baseline");
      return { ...state2.baseline, action: state2.action, proof: "McpReadCompleteBaseline" };
    });
  }
};

// dist/runtime/notification-delivery.js
function notificationDelivery(reads, from) {
  const identities2 = [];
  for (const response4 of reads.recipients ?? []) {
    const body = object(parseMcpBody(response4), "recipient");
    requireValue(!response4.isError && body.Status === 0, "NotificationRecipientUnavailable", "recipient");
    for (const item of Array.isArray(body.Data) ? body.Data : [body.Data]) {
      const row = object(item, "recipient.Data");
      const type3 = row.Type ?? (row.AccountID ? 1 : void 0);
      requireValue((type3 === 1 || type3 === 2 || type3 === 3) && row.Deleted !== true && row.Status !== "Disabled", "NotificationRecipientUnavailable", "recipient.Data");
      identities2.push({ Id: int64(row.Id ?? row.AccountID), Name: text(row.Name, "Name"), Type: type3 });
    }
  }
  if (!from || from === "0")
    return { identities: identities2 };
  const response3 = reads.mailSetting;
  requireValue(response3 && !response3.isError, "notification_sender_unverified", "From");
  const result = parseMcpBody(response3);
  requireValue(matchesNotificationSender(result, from), "notification_sender_unverified", "From");
  return { identities: identities2, sender: int64(from) };
}

// dist/runtime/native-notification.js
var creationOptions = ["title", "subject", "content", "conditions", "triggerType", "changedFields", "ruleSettings", "receiver", "sendType", "from", "status"];
function notificationAuthorityFromPublication(release) {
  return currentCliResourceSource(release);
}
var contextPath2 = "defaults/datalist/notification/fixed-read.json";
var NativeNotificationAdapter = class _NativeNotificationAdapter {
  operation;
  identity;
  binding;
  listPlan;
  authoritySource;
  constructor(identity2, operation4, listPlan, authoritySource) {
    this.operation = operation4;
    checkIdentity(identity2);
    requireValue(isNativeHost(identity2.host) && matchesMcpEndpoint(identity2) && ["create", "update"].includes(operation4), "AdapterBindingMismatch", "identity");
    this.identity = deepFreeze(structuredClone(identity2));
    if (authoritySource) {
      exact(authoritySource, "ref" in authoritySource ? ["ref", "releaseDirectory", "profileRoot"] : ["lock", "releaseDirectory"], [], "notificationAuthority");
      text(authoritySource.releaseDirectory, "releaseDirectory");
      if ("ref" in authoritySource)
        requireValue(authoritySource.ref.agentType === "ListAgent", "NotificationSaveAuthorityMismatch", "agentType");
      this.authoritySource = deepFreeze(structuredClone(authoritySource));
    }
    if (listPlan) {
      requireValue(operation4 === "create" && identity2.planHash === basicListPlanHash(listPlan), "ListPlanBindingMismatch", "listPlan");
      this.listPlan = deepFreeze(structuredClone(listPlan));
    }
    this.binding = deepFreeze({
      host: identity2.host,
      environment: identity2.environment,
      objectId: "list.notification",
      operation: operation4,
      toolName: "appbuilder_list_object_write",
      contractHash: sha256(native_notification_generated_default.tools.appbuilder_list_object_write.declarationHash),
      adapterBinding: native_notification_generated_default.adapterBinding
    });
  }
  capabilities() {
    return {
      nativeHostHandoff: true,
      automaticReadback: false,
      automaticReplay: false,
      rollback: false,
      statusDomain: "Notification.Status",
      strictSaveReceipt: true,
      enabledProven: false,
      sentProven: false,
      deliveryProven: false,
      actualSaveSemantics: native_notification_generated_default.saveSemantics
    };
  }
  verifyReads(reads, target2) {
    exact(reads, ["contract", "metadata", "principal"], ["recipients", "mailSetting"], "reads");
    requireListOperation(parseMcpBody(reads.contract), "Notification", this.operation === "create" ? "Create" : "Update");
    const metadata2 = object(parseMcpBody(reads.metadata), "metadata");
    requireValue(metadata2.Status === 0, "MetadataUnavailable", "Status");
    const decoded = decodeUatMetadataReadV2(metadata2.Data, target2), raw2 = object(decoded.wire, "metadata");
    requireValue(!decoded.readOnly && target2.listType === 1, "ReadOnlyDefinition", "metadata");
    const index = object(raw2.ObjectIndex, "ObjectIndex");
    requireValue(Array.isArray(index.Items), "IncompleteObjectIndex", "Items");
    if (this.operation === "create")
      requireValue(!index.Items.some((v) => {
        const i = object(v, "item");
        return i.ObjectID === target2.objectId;
      }), "DedicatedNotificationAlreadyExists", "ObjectIndex");
    const response3 = object(parseMcpBody(reads.principal), "currentUser"), user = object(response3.Data, "user");
    requireValue(response3.Status === 0 && user.Status === "Enabled" && user.Deleted !== true, "UntrustedNotificationPrincipal", "principal");
    const principal = { Name: text(user.Name, "Name"), Type: 1, Id: int64(user.AccountID, "AccountID") };
    return { decoded, principal };
  }
  async bindReads(store, revision2, stepKey, attempt, reads, sources) {
    asJson3({ reads, sources });
    const fixed = deepFreeze(structuredClone({ reads, sources }));
    if (this.listPlan)
      await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision2, stepKey, attempt);
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey);
    requireValue(step && step.definition.operation.toLowerCase() === this.operation, "UnknownStep", stepKey);
    this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
    return store.bindNotificationReads(this.identity, revision2, stepKey, attempt, this.binding, fixed.sources);
  }
  async fields(source3) {
    if (source3 === void 0)
      return [];
    exact(source3, ["directory", "identity", "stepKey", "attempt", "references"], [], "fieldSource");
    requireValue(source3.identity.environment === this.identity.environment && source3.identity.endpoint === this.identity.endpoint && source3.identity.connectionIdentity === this.identity.connectionIdentity && Array.isArray(source3.references), "FieldSourceMismatch", "fieldSource");
    const store = await LocalStepStore.open({ directory: source3.directory }), adapter = new NativeFieldsAdapter(source3.identity), fields = [];
    for (const reference2 of source3.references) {
      const f = await adapter.confirmedField(store, source3.stepKey, source3.attempt, reference2);
      requireValue(f.runId === source3.identity.runId && f.actionRef.length > 0, "FieldSourceMismatch", "actionRef");
      fields.push(f);
    }
    return fields;
  }
  async context(store, revision2, stepKey, attempt, reads, sources, triggerType = 1) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && step && action && currentAttempt(step).attempt === attempt && sources.length === 1 && same26(action.snapshots, sources.map((s) => s.ref)), "ReadPreparationBindingMismatch", "reads");
    const verified = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
    const source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const catalog = new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: snapshot.ref.release });
    const authority = await openCurrentResourceAuthority(catalog), { allowedScopes } = await snapshot.resolveInstruction();
    for (const path of ["schemas/datalist/notification/schema.json", notificationSamplePath(triggerType)]) {
      const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, allowedScopes);
      resources.push({ relativePath, content, contentHash: contentHash2, kind });
    }
    return { step, resources, ...verified, dateFields: notificationDateFields(verified.decoded.definitions.map(({ Definition }) => ({ InternalName: Definition.InternalName, Type: Definition.Type }))) };
  }
  async savePrepared(store, revision2, stepKey, attempt, sources, prepared2, context2, baselineWire) {
    const content = JSON.stringify(context2), resources = [
      ...prepared2.candidate.input.resources,
      { relativePath: contextPath2, content, contentHash: resourceDigest(content), kind: "Default" }
    ];
    let domain = { ...prepared2.candidate, input: { ...prepared2.candidate.input, resources } };
    if (domain.input.baseline)
      domain = { ...domain, baselineEvidence: { source: "McpRead", contentHash: contentHash(asJson3(domain.input.baseline)), complete: true } };
    const schema = this.operation === "create" ? native_notification_generated_default.createOperation.InputSchema : native_notification_generated_default.updateOperation.InputSchema;
    const args = encodeNotification(prepared2.definition, requireListTarget(domain.input.target), domain.input.operation, baselineWire);
    validateFormWire(args, schema);
    const request = fixRequest({
      candidate: domain,
      binding: this.binding,
      arguments: args,
      resourceSnapshotHash: contentHash(asJson3(sources.map((s) => s.ref.snapshotHash))),
      validation: {
        candidateHash: contentHash(asJson3(domain)),
        encodedArgumentsHash: contentHash(args),
        schemaHash: contentHash(asJson3(schema)),
        policy: "ProductChangeScopedCompatibility",
        checkedPaths: domain.input.changedPaths
      }
    });
    const run = await store.prepareRequest(this.identity, revision2, stepKey, attempt, request, sources);
    return { run, prepared: prepared2, fixedRequest: request, proof: "HardValidatedFixedRequest" };
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.operation === "create" && !this.listPlan, "AdapterBindingMismatch", "operation");
    exact(input2, ["conditionIds"], ["fieldSource", ...creationOptions], "input");
    const ctx = await this.context(store, revision2, stepKey, attempt, reads, sources, input2.triggerType), fields = await this.fields(input2.fieldSource);
    for (const f of fields) {
      const matches = ctx.decoded.definitions.filter((w) => w.Definition.FieldID === f.field.FieldID);
      requireValue(matches.length === 1, "ConfirmedFieldMetadataMismatch", "Fields");
      const raw2 = object(matches[0].Definition, "field");
      for (const k of ["FieldName", "InternalName", "Type", "FieldType", "DisplayName", "ListID", "IsSystem", "IsUnique", "Status"])
        requireValue(raw2[k] === f.field[k], "ConfirmedFieldMetadataMismatch", k);
      requireValue(typeof raw2.Rules === "string" && same26(JSON.parse(raw2.Rules), f.field.Rules), "ConfirmedFieldMetadataMismatch", "Rules");
    }
    const { fieldSource: _source, ...creation } = input2;
    const domainInput = { ...creation, target: requireListTarget(ctx.step.definition.target), fields, principal: ctx.principal, resources: ctx.resources };
    const delivery = { ...notificationDelivery(reads, input2.from), fields: formValidationFields(ctx.decoded) };
    const prepared2 = prepareNotification(domainInput, ctx.dateFields, delivery);
    this.checkCreateTitle(ctx.decoded.wire, prepared2.definition.Title);
    return this.savePrepared(store, revision2, stepKey, attempt, sources, prepared2, { input: input2, fields, principal: ctx.principal, delivery, dateFields: ctx.dateFields });
  }
  /** Same validated domain, using this List's retained field receipts instead of historical T14 IDs. */
  async prepareList(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.listPlan, "ListPlanRequired", "notification");
    asJson3({ reads, sources, input: input2 });
    const fixed = deepFreeze(structuredClone({ reads, sources, input: input2 }));
    exact(fixed.input, ["conditionIds"], creationOptions, "input");
    const coordinator = new ListCoordinator(store, this.identity, this.listPlan), child3 = await coordinator.childContext(revision2, stepKey, attempt);
    requireValue(child3.objectKind === "Notification" && child3.operation === "Create", "ListChildOutsideScope", stepKey);
    const ctx = await this.context(store, revision2, stepKey, attempt, fixed.reads, fixed.sources, fixed.input.triggerType), scope2 = await coordinator.notificationScope();
    const delivery = { ...notificationDelivery(fixed.reads, fixed.input.from), fields: formValidationFields(ctx.decoded) };
    const prepared2 = prepareNotification({
      ...fixed.input,
      target: child3.target,
      fields: child3.fields.fields,
      principal: ctx.principal,
      resources: ctx.resources,
      scope: { ...scope2, title: fixed.input.title ?? scope2.title }
    }, ctx.dateFields, delivery);
    this.checkCreateTitle(ctx.decoded.wire, prepared2.definition.Title);
    return this.savePrepared(store, revision2, stepKey, attempt, fixed.sources, prepared2, { input: fixed.input, delivery, fields: child3.fields.fields, scope: { ...scope2, title: prepared2.definition.Title }, principal: ctx.principal, dateFields: ctx.dateFields, listPlanHash: basicListPlanHash(this.listPlan) });
  }
  checkCreateTitle(wire, title) {
    const index = object(object(wire, "metadata").ObjectIndex, "ObjectIndex");
    requireValue(!index.Items.some((raw2) => {
      const item = object(raw2, "item");
      return item.Kind === "Notification" && String(item.Title).trim().toLowerCase() === title.trim().toLowerCase();
    }), "DedicatedNotificationAlreadyExists", "title");
  }
  async prepareUpdate(store, revision2, stepKey, attempt, reads, sources, createStepKey, createAttempt, baselineDirectory) {
    requireValue(this.operation === "update", "AdapterBindingMismatch", "operation");
    const ctx = await this.context(store, revision2, stepKey, attempt, reads, sources);
    requireValue(ctx.step.definition.dependencyStepKeys.includes(createStepKey), "MissingNotificationDependency", "step");
    const create = new _NativeNotificationAdapter(this.identity, "create"), confirmed2 = await create.confirmedNotification(store, createStepKey, createAttempt);
    const prior = await create.fixed(store, createStepKey, createAttempt), fields = prior.context.fields;
    requireValue(same26(ctx.principal, prior.context.principal) && confirmed2.notificationId === requireListTarget(ctx.step.definition.target).objectId, "NotificationBaselineIdentityMismatch", "principal/ID");
    const baseline = await new NotificationBaselineReader(baselineDirectory, this.identity, store).confirmed(confirmed2);
    requireValue(same26(baseline.action.source.ref, sources[0].ref), "SnapshotBindingMismatch", "baseline");
    const prepared2 = prepareNotificationUpdate(requireListTarget(ctx.step.definition.target), baseline.definition, fields, ctx.principal, ctx.resources, void 0, ctx.dateFields);
    return this.savePrepared(store, revision2, stepKey, attempt, sources, prepared2, {
      createStepKey,
      createAttempt,
      baselineDirectory,
      baselineWire: baseline.wire,
      fields,
      principal: ctx.principal
    }, baseline.wire);
  }
  async fixed(store, stepKey, attempt) {
    const run = await store.loadRun(this.identity.runId), step = run.steps.find((s) => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && step && current?.attempt === attempt && request && same26(request.binding, this.binding) && request.candidate.input.objectKind === "Notification", "MissingFixedRequest", "request");
    const contexts = request.candidate.input.resources.filter((r) => r.relativePath === contextPath2);
    requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
    const context2 = object(JSON.parse(contexts[0].content), "context");
    if (this.listPlan) {
      requireValue(context2.listPlanHash === basicListPlanHash(this.listPlan), "ListPlanBindingMismatch", "context");
      const coordinator = new ListCoordinator(store, this.identity, this.listPlan), child3 = await coordinator.childContext(run.revision, stepKey, attempt, "Restore");
      const input2 = context2.input, originalScope = await coordinator.notificationScope(), scope2 = { ...originalScope, title: input2.title ?? originalScope.title };
      requireValue(same26(child3.fields.fields, context2.fields) && same26(scope2, context2.scope), "FieldSourceMismatch", "fields");
      const resources = request.candidate.input.resources.filter((r) => r.relativePath !== contextPath2);
      const expected2 = prepareNotification({
        ...input2,
        target: child3.target,
        fields: child3.fields.fields,
        principal: context2.principal,
        resources,
        scope: scope2
      }, context2.dateFields, context2.delivery);
      requireValue(same26(expected2.definition, request.candidate.input.definition), "CodecCandidateMismatch", "definition");
    } else if (this.operation === "create")
      requireValue(same26(await this.fields(context2.input.fieldSource), context2.fields), "FieldSourceMismatch", "fields");
    else {
      requireValue(step.definition.dependencyStepKeys.includes(String(context2.createStepKey)), "MissingNotificationDependency", "step");
      const confirmed2 = await new _NativeNotificationAdapter(this.identity, "create").confirmedNotification(store, String(context2.createStepKey), Number(context2.createAttempt));
      const baseline = await new NotificationBaselineReader(String(context2.baselineDirectory), this.identity, store).confirmed(confirmed2);
      requireValue(same26(baseline.wire, context2.baselineWire) && same26(baseline.definition, request.candidate.input.baseline) && same26(baseline.action.source.ref, current.readAction.snapshots[0]), "UntrustedNotificationBaseline", "baseline");
    }
    const expected = encodeNotification(request.candidate.input.definition, requireListTarget(step.definition.target), request.candidate.input.operation, context2.baselineWire);
    requireValue(same26(expected, request.arguments), "CodecCandidateMismatch", "arguments");
    return { run, step, current, request, context: context2 };
  }
  async restorePrepared(store, revision2, stepKey, attempt) {
    const fixed = await this.fixed(store, stepKey, attempt);
    requireValue(fixed.run.revision === revision2, "RevisionConflict", "revision");
    return deepFreeze(structuredClone(fixed.request));
  }
  async verifyAuthority() {
    const source3 = this.authoritySource;
    if (!source3)
      return;
    const lock = "ref" in source3 ? source3.ref.release : source3.lock;
    await new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock }).verifyRelease();
  }
  async submitHandoff(store, revision2, stepKey, attempt) {
    await this.verifyAuthority();
    await this.fixed(store, stepKey, attempt);
    return store.fileHandoff(this.identity, revision2, stepKey, attempt, "Submit", this.binding, connectionOf(this.identity));
  }
  async dispatchGate(store, revision2, action) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.verifyAuthority();
    await this.fixed(store, action.stepKey, action.attempt);
    const claim = await store.claimNativeDispatch(this.identity, revision2, action);
    return { ...claim, call: { action, toolName: this.binding.toolName, registeredToolName: registeredTool("appbuilder_list_object_write"), arguments: claim.request.arguments } };
  }
  async acceptResponse(store, revision2, action, response3) {
    requireValue(same26(action.identity, this.identity) && same26(action.binding, this.binding) && action.kind === "Submit", "FileActionMismatch", "action");
    await this.fixed(store, action.stepKey, action.attempt);
    let result, body;
    try {
      body = parseMcpBody({ ...response3, isError: false });
      result = decodeStatusReceipt(body, { ListId: requireListTarget(action.target).listId, Kind: "Notification", ObjectIds: [requireListTarget(action.target).objectId] }, response3.isError === true);
    } catch {
      result = interruptedSubmission("Transport", "InvalidMcpContent");
    }
    if (result.status !== "Succeeded")
      try {
        const raw2 = { ...object(object(body, "response").Receipt, "Receipt"), kind: "McpList" };
        validateReceipt(raw2);
        const receipt = raw2;
        if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === "Notification" && same26(receipt.ObjectIds, [requireListTarget(action.target).objectId]))
          result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
      } catch {
      }
    if (response3.serverRequestId)
      result = validateResult({ ...result, serverRequestId: response3.serverRequestId });
    const accepted = await store.acceptReceipt(this.identity, revision2, { action, outcome: { result } });
    return { ...accepted, callSucceeded: result.actualStatus === 0 && response3.isError !== true };
  }
  async confirmedNotification(store, stepKey, attempt) {
    const { step, current, request } = await this.fixed(store, stepKey, attempt), r = current.result;
    requireValue(current.state === "Succeeded" && r?.status === "Succeeded" && r.actualStatus === 0 && r.receipt?.kind === "McpList" && r.receipt.Kind === "Notification" && r.receipt.ListId === requireListTarget(step.definition.target).listId && same26(r.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), "NotificationNotReceiptConfirmed", "result");
    return deepFreeze({
      notificationId: int64(r.receipt.ObjectIds[0]),
      listId: r.receipt.ListId,
      actionRef: current.fileAction.actionRef,
      stepKey,
      attempt,
      requestHash: request.requestHash,
      proof: "WriteAcknowledged"
    });
  }
};

// dist/runtime/workflow-draft-normalization.js
function paragraphDocument(html) {
  const wrapped = html.startsWith("<p>") && html.endsWith("</p>");
  const paragraphs = wrapped ? html.slice(3, -4).split("</p><p>") : [html];
  const content = [];
  for (const paragraph of paragraphs) {
    const children = [];
    for (const [index, line] of paragraph.split(/<br\s*\/?>/iu).entries()) {
      if (index)
        children.push({ type: "lineBreak" });
      const segments = parseStandaloneWorkflowFlowHtml(line);
      if (!segments)
        return void 0;
      for (const segment of segments) {
        if (!segment || typeof segment !== "object" || Array.isArray(segment))
          return void 0;
        if (segment.type === "text")
          children.push(segment);
        else
          children.push({ type: segment.type ? "reference" : "constant", value: segment });
      }
    }
    content.push({ type: "paragraph", children });
  }
  return { type: "document", content };
}
function normalizeApprovalDraft(nodes, resources, submitted = []) {
  requireValue(Array.isArray(submitted), "WorkflowExpressionArtifactInvalid", "emailExpressions");
  const childshapes = structuredClone(nodes), emailExpressions = [...submitted];
  const contracts2 = new WorkflowNodeContracts(resources);
  normalizeWorkflowAgentInputs(childshapes, resources);
  for (const node of workflowGraphElements(childshapes)) {
    let normalizeBody = function(owner, key2, path) {
      const html = owner[key2];
      if (typeof html !== "string" || !html.trim() || submitted.some((item) => item?.nodeId === node.id && item.path === path))
        return;
      const segments = paragraphDocument(html);
      if (!segments)
        return;
      owner[key2] = serializeWorkflowExpression(segments, "email");
      emailExpressions.push({ nodeId: node.id, path, segments });
    };
    const properties2 = node.properties, contract3 = contracts2.get(node.stencil.id).properties;
    if (contract3.from && contract3.html?.emailExpressionPaths.length) {
      const sender = properties2.from;
      if (sender === 0 || sender === "0")
        properties2.from = "";
      else if (typeof sender === "number" && Number.isSafeInteger(sender) && sender > 0)
        properties2.from = String(sender);
    }
    if (contract3.html?.emailExpressionPaths.includes("html"))
      normalizeBody(properties2, "html", "html");
    if (contract3.notifyrules?.emailExpressionPaths.includes("notifyrules[].content") && Array.isArray(properties2.notifyrules)) {
      for (const [index, rule2] of properties2.notifyrules.entries()) {
        if (rule2 && typeof rule2 === "object" && !Array.isArray(rule2) && rule2.actiontype === "1")
          normalizeBody(rule2, "content", `notifyrules[${index}].content`);
      }
    }
  }
  return { childshapes, emailExpressions };
}

// dist/runtime/standalone-workflow-layout.js
import { randomBytes, randomUUID as randomUUID7 } from "node:crypto";

// dist/runtime/native-child-errors.js
var nativeExecutionStateError = (message) => {
  throw new NativeChildRuntimeError("AIExecutionStateException", message, "AI_EXECUTION_INVALID_STATE");
};
var nativeChildConfigurationError = (message) => {
  throw new NativeChildRuntimeError("AIBuilderConfigurationException", message, "AI_CONFIGURATION_INVALID");
};
var nativeChildValidationError = (message) => {
  throw new NativeChildRuntimeError("AIBuilderValidationException", message, "AI_INVALID_REQUEST");
};
function nativeChildNotNull(value, name) {
  if (value == null)
    throw new NativeChildRuntimeError("ArgumentNullException", `Value cannot be null. (Parameter '${name}')`, null, name);
}
function nativeChildRequired(value, name) {
  if (value == null)
    throw new NativeChildRuntimeError("ArgumentNullException", `Value cannot be null. (Parameter '${name}')`, null, name);
  if (isBuilderWhitespace(value))
    throw new NativeChildRuntimeError("ArgumentException", `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${name}')`, null, name);
}
function nativeChildArgument(message, name) {
  throw new NativeChildRuntimeError("ArgumentException", message + (name === void 0 ? "" : ` (Parameter '${name}')`), null, name ?? null);
}

// dist/runtime/native-context-scope.js
function createNativeContextFrame(kind, objectKey, data3) {
  if (kind == null || isBuilderWhitespace(kind))
    nativeChildArgument("Context Frame kind is required.", "kind");
  return { Kind: trimBuilderWhitespace(kind), ObjectKey: objectKey == null || isBuilderWhitespace(objectKey) ? null : trimBuilderWhitespace(objectKey), Data: data3 === void 0 ? null : new NativeJsonElement(serializeNativeJson(data3.value, data3.type, "context"), { maxDepth: 224 }) };
}
function appendNativeContextFrame(scope2, frame2) {
  nativeChildNotNull(frame2, "frame");
  return { ...scope2, Frames: [...scope2.Frames, frame2] };
}
function appendNativeContextFrames(scope2, frames) {
  nativeChildNotNull(frames, "frames");
  for (const frame2 of frames) {
    nativeChildNotNull(frame2, "frame");
    scope2 = appendNativeContextFrame(scope2, { ...frame2, Data: frame2.Data?.clone() ?? null });
  }
  return scope2;
}
function replaceOrAppendNativeContextFrame(scope2, frame2) {
  nativeChildNotNull(frame2, "frame");
  const clone = { ...frame2, Data: frame2.Data?.clone() ?? null };
  return { ...scope2, Frames: [...scope2.Frames.filter((existing) => existing.Kind !== clone.Kind), clone] };
}
var NativeChildContextRegistrationRuntime = class {
  contextFactory;
  stateFactory;
  stateType;
  childRequirementsFactory;
  restoredChildRequirementsFactory;
  AgentType;
  constructor(agentType, contextFactory, stateFactory, stateType5, childRequirementsFactory = null, restoredChildRequirementsFactory = null) {
    this.contextFactory = contextFactory;
    this.stateFactory = stateFactory;
    this.stateType = stateType5;
    this.childRequirementsFactory = childRequirementsFactory;
    this.restoredChildRequirementsFactory = restoredChildRequirementsFactory;
    if (agentType == null || isBuilderWhitespace(agentType))
      nativeChildArgument("AgentType is required.", "agentType");
    this.AgentType = agentType;
  }
  CreateChild(creation, execution) {
    if (this.childRequirementsFactory === null)
      nativeExecutionStateError(`Agent '${this.AgentType}' cannot be created as a child Agent.`);
    let state2 = this.stateFactory();
    if (creation.InitialDefinition !== null) {
      const definition = creation.InitialDefinition.clone(), updated = state2.WithInitialDefinition ? state2.WithInitialDefinition(definition) : state2.WithDefinition(definition);
      if (!this.stateType.is(updated))
        nativeChildConfigurationError(`Agent State '${this.stateType.name}' returned an incompatible State type from WithDefinition.`);
      state2 = updated;
    }
    const requirements2 = this.restoredChildRequirementsFactory === null ? this.childRequirementsFactory(creation) : this.restoredChildRequirementsFactory(creation, state2);
    return this.contextFactory(execution, requirements2, state2);
  }
};
var NativeAgentContextRegistrationRuntime = class _NativeAgentContextRegistrationRuntime extends NativeChildContextRegistrationRuntime {
  options;
  /** Original nongeneric Create<TRequirements,TState>, with the actual new() constructor supplied in code. */
  static Create(agentType, contextFactory, stateConstructor, options) {
    return new _NativeAgentContextRegistrationRuntime(agentType, contextFactory, () => new stateConstructor(), options);
  }
  ArtifactSource;
  constructor(agentType, contextFactory, stateFactory, options) {
    super(agentType, contextFactory, stateFactory, options.stateType, options.childRequirementsFactory ?? null, options.restoredChildRequirementsFactory ?? null);
    this.options = options;
    this.ArtifactSource = options.artifactSource ?? NativeAgentArtifactSource.ModelResponse;
  }
  CreateRoot(task, execution) {
    const factory = this.options.rootRequirementsFactory ?? nativeExecutionStateError(`Agent '${this.AgentType}' requires explicit Context requirements.`);
    const requirements2 = factory(task);
    return this.contextFactory(execution, requirements2, this.stateFactory());
  }
  Create(_task, execution, requirements2, initialDefinition = null) {
    if (!this.options.requirementsType.is(requirements2)) {
      if (requirements2 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      nativeExecutionStateError(`Agent '${this.AgentType}' requires Context requirements '${this.options.requirementsType.name}', but received '${this.options.getRuntimeTypeName(requirements2)}'.`);
    }
    let state2 = this.stateFactory();
    if (initialDefinition !== null) {
      const definition = initialDefinition.clone(), updated = state2.WithInitialDefinition ? state2.WithInitialDefinition(definition) : state2.WithDefinition(definition);
      if (!this.stateType.is(updated))
        nativeChildConfigurationError(`Agent State '${this.stateType.name}' returned an incompatible State type from WithDefinition.`);
      state2 = updated;
    }
    return this.contextFactory(execution, requirements2, state2);
  }
  Deserialize(_task, execution, requirementsData, stateData) {
    const requirements2 = this.options.requirementsType.deserialize(requirementsData) ?? nativeExecutionStateError(`Agent Context data for '${this.options.requirementsType.name}' is invalid.`);
    const state2 = this.options.stateType.deserialize(stateData) ?? nativeExecutionStateError(`Agent Context data for '${this.options.stateType.name}' is invalid.`);
    return this.contextFactory(execution, requirements2, state2);
  }
  ProjectPlanState(context2, plan2) {
    if (!this.options.stateContextIs(context2))
      nativeExecutionStateError(`Agent Context '${this.AgentType}' does not expose StateModel '${this.options.stateType.name}'.`);
    const state2 = context2.StateObject;
    return this.options.planStateProjector == null ? state2 : this.options.planStateProjector(state2, plan2);
  }
};
var NativeAgentContextBaseRuntime = class {
  InstructionSerializer;
  SerializerHashContext;
  get SchemaVersion() {
    return "1.0";
  }
  Plan = null;
  Version = 0n;
  Execution;
  get ModelStateObject() {
    return this.StateObject;
  }
  constructor(execution, InstructionSerializer, SerializerHashContext) {
    this.InstructionSerializer = InstructionSerializer;
    this.SerializerHashContext = SerializerHashContext;
    nativeChildNotNull(execution, "execution");
    this.Execution = execution;
  }
  BuildModelInstructions(resourceSnapshot) {
    return this.BuildModelInstructionsFor(resourceSnapshot, this.RequirementsObject);
  }
  /** Original protected object-requirements overload, separated because TypeScript overload visibility must be uniform. */
  BuildModelInstructionsFor(resourceSnapshot, requirementsObject) {
    nativeChildNotNull(resourceSnapshot, "resourceSnapshot");
    nativeChildNotNull(requirementsObject, "requirementsObject");
    const serializer = this.InstructionSerializer ?? nativeChildConfigurationError("The original CLR runtime-type Context serializer is required for these requirements.");
    const options = resolveNativeJsonSerializerPolicy("context");
    const requirementsNode = NativeJsonDomNode.fromElement(serializer.serializeRuntimeObject(requirementsObject), { propertyNameCaseInsensitive: options.propertyNameCaseInsensitive }, this.SerializerHashContext);
    if (requirementsNode instanceof NativeJsonDomObject) {
      const scoped2 = serializer.scopedRequirements(requirementsObject);
      if (scoped2 !== null) {
        requirementsNode.remove("ContextScope");
        if (scoped2.ContextScope.Frames.length > 0)
          return "Inherited Agent context scope (immutable trusted data):\n" + serializeNativeJson(scoped2.ContextScope.Frames, nativeContextFramesJsonType, "context");
      }
    }
    return "";
  }
};
var NativeAgentContextRuntime = class extends NativeAgentContextBaseRuntime {
  RequirementsType;
  StateType;
  Requirements;
  State;
  constructor(execution, requirements2, state2, RequirementsType, StateType, hashContext, instructionSerializer) {
    super(execution, instructionSerializer ?? {
      serializeRuntimeObject(value) {
        if (!RequirementsType.is(value))
          return nativeChildConfigurationError("The original CLR runtime-type Context serializer is required for these requirements.");
        return new NativeJsonElement(RequirementsType.serialize(value), { maxDepth: 224 });
      },
      scopedRequirements(value) {
        if (!RequirementsType.is(value))
          return nativeChildConfigurationError("The original CLR Context requirements interface metadata is required for this value.");
        return RequirementsType.scopedRequirements?.(value) ?? null;
      }
    }, hashContext);
    this.RequirementsType = RequirementsType;
    this.StateType = StateType;
    nativeChildNotNull(requirements2, "requirements");
    this.Requirements = requirements2;
    nativeChildNotNull(state2, "state");
    this.State = state2;
  }
  get RequirementsObject() {
    return this.Requirements;
  }
  get StateObject() {
    return this.State;
  }
};

// dist/runtime/native-workflow-scope.js
function nullReference() {
  throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
}
function endpoint(shape, name) {
  const value = shape.tryGetProperty(name);
  if (value?.valueKind !== "Object")
    return null;
  for (const key2 of ["id", "resourceid", "resourceId"]) {
    const field = value.tryGetProperty(key2);
    if (field?.valueKind === "String" && !isBuilderWhitespace(field.getString() ?? ""))
      return field.getString();
  }
  return null;
}
function withNativeWorkflowConnectionEndpoints(node, shape) {
  if (node === null)
    nullReference();
  return node.Type === "SequenceFlow" ? { ...node, SourceNodeId: endpoint(shape, "source"), TargetNodeId: endpoint(shape, "target") } : node;
}

// dist/runtime/native-workflow-context.js
var ns = "Akmii.AIBuilder.Engine.Context.";
var requirementsJsonType = { kind: "object", name: ns + "WorkflowAgentRequirements", members: [
  { name: "IsDesignerDraft", type: { kind: "boolean" } },
  { name: "WorkflowIntent", type: { kind: "json-element", nullable: true } },
  { name: "ContextScope", type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } }
] };

// dist/runtime/native-task-runtime-codec.js
var string = { kind: "string" };
var integer = { kind: "int32" };
var long = { kind: "int64" };
var boolean = { kind: "boolean" };
var element = { kind: "json-element" };
var nullable = (type3) => ({ ...type3, nullable: true });
var array2 = (type3) => ({ kind: "array", element: type3 });
var dictionary = (value) => ({ kind: "dictionary", value, comparer: "ordinal" });
var member = (name, type3, defaultValue2, extra = {}) => ({ name, type: type3, ...defaultValue2 === void 0 ? {} : { defaultValue: defaultValue2 }, ...extra });
var dto = (name, members, constructorParameters = false) => ({ kind: "object", name, members, ...constructorParameters ? { constructorParameters: true } : {} });
var enumeration = (name, values) => ({ kind: "clr-enum", name: "Akmii.AIBuilder.Engine." + (name === "PermissionApplyStatus" ? "HostServices." : "Execution.State.") + name, enumName: name, underlying: "int32", flags: false, fields: values.map((name2, index) => ({ name: name2, value: BigInt(index) })), converter: { allowStrings: true, allowNumbers: false, namingPolicy: "camel-case" } });
var retry = dto("AIChildAgentRetryIdentity", [member("ParentAgentType", string), member("ChildAgentType", string), member("Title", string), member("TargetObjectKey", nullable(string))], true);
var child2 = dto("AIToolChildAgentContinuationItem", [member("RunId", long), member("ResumeData", nullable(element)), member("RetryIdentity", nullable(retry))], true);
var continuation = dto("AIToolContinuationState", [member("CallId", string, void 0, { required: true }), member("ToolName", string, void 0, { required: true }), member("ChildRunIds", array2(long), []), member("ChildAgents", array2(child2), []), member("State", element), member("ExternalToolCallId", nullable(string)), member("ExternalResult", nullable(element)), member("RecoveryState", nullable(string))]);
var todoItem = dto("AITodoItem", [member("Key", string, void 0, { required: true }), member("Title", string, void 0, { required: true }), member("Description", nullable(string)), member("Status", enumeration("AITodoStatus", ["Pending", "InProgress", "Completed", "Cancelled"]), 0n), member("ResolutionReason", nullable(string)), member("ChildRunId", nullable(long)), member("ExpectedArtifactType", nullable(string)), member("TargetKey", nullable(string)), member("CreatedRevision", long), member("UpdatedRevision", long)]);
var todo = dto("AITodoState", [member("Revision", long), member("Items", array2(todoItem), [])]);
var question = dto("AIAgentQuestionReference", [member("QuestionId", string), member("OwnerRootRunId", long), member("SourceRunId", long), member("MessageId", long), member("SourceCheckpointSequence", long)], true);
var answer = dto("AIAgentAnswerReceipt", [member("Question", question), member("MessageId", long), member("Input", string), member("UserId", long)], true);
var handoff = dto("AIPlannerInputHandoff", [member("SourceRunId", long), member("Question", element), member("AnswerId", nullable(string)), member("Answer", nullable(string)), member("Reference", nullable(question)), member("AnswerMessageId", nullable(long)), member("AnswerUserId", nullable(long)), member("SavedConnectionId", nullable(long))], true);
var plan = dto("AIPlanConfirmationState", [member("DesignRevisionId", nullable(string)), member("DesignTreeHash", nullable(string)), member("RootPlanRef", nullable(nativePlanRefJsonType)), member("CardMessageId", long, void 0, { required: true }), member("Title", string, void 0, { required: true }), member("Markdown", string, void 0, { required: true }), member("Language", string, "en"), member("PlanHash", string, void 0, { required: true }), member("Revision", integer, void 0, { required: true }), member("Status", enumeration("AIPlanConfirmationStatus", ["AwaitingConfirmation", "Approved", "Superseded", "Cancelled"]), 0n), member("ExecutionStatus", enumeration("AIPlanExecutionStatus", ["NotStarted", "Running", "Completed", "Failed", "Cancelled"]), 0n)]);
var decision = dto("AIUserInputDecision", [member("Id", string, void 0, { required: true }), member("Question", string, void 0, { required: true }), member("Options", array2(string), []), member("AllowSkip", boolean)]);
var configuration = dto("ConnectionConfiguration", [member("Type", nullable(integer), void 0, { jsonName: "Type" }), member("Name", nullable(string), void 0, { jsonName: "Name" }), member("Description", nullable(string), void 0, { jsonName: "Description" }), member("Config", nullable(element), void 0, { jsonName: "Config" }), member("ReplaceCredentials", boolean, void 0, { jsonName: "ReplaceCredentials", ignore: "default" }), member("CredentialQuestions", nullable(dictionary(nullable(string))), void 0, { jsonName: "CredentialQuestions", ignore: "null" })]);
var direct = dto("DirectConnectionRequest", [member("Configuration", configuration), member("TargetId", nullable(long)), member("BaselineHash", nullable(string))], true);
var operation = dto("AIConnectionCredentialOperation", [member("PlanRef", nullable(nativePlanRefJsonType)), member("ExpiresAt", { kind: "date-time-offset" }), member("Paths", dictionary(string)), member("Direct", nullable(direct))], true);
var credential = dto("AIConnectionCredentialForm", [member("Name", string, void 0, { jsonName: "name" }), member("AuthType", string, void 0, { jsonName: "authType" }), member("Endpoint", nullable(string), void 0, { jsonName: "endpoint" }), member("Fields", dictionary(string), void 0, { jsonName: "fields" }), member("Operation", nullable(operation), void 0, { constructorParameter: false, ignore: "null" })], true);
var input = dto("AIUserInputRequest", [member("Reason", string, void 0, { required: true }), member("Decisions", array2(decision), void 0, { required: true }), member("CredentialForm", nullable(credential), void 0, { jsonName: "credentialForm", ignore: "null" })]);
var error = dto("ToolExecutionError", [member("Code", string, void 0, { jsonName: "code" }), member("Message", string, void 0, { jsonName: "message" }), member("Details", nullable(element), void 0, { jsonName: "details" })], true);
var completion = dto("AIToolAgentCompletion", [member("Content", element), member("Summary", nullable(string)), member("Error", nullable(error), void 0, { ignore: "null" })], true);
var nativeTaskRuntimeStateType = dto("AITaskRuntimeState", [
  member("SchemaVersion", integer, 1),
  member("Todo", todo, { Revision: 0n, Items: [] }),
  member("ChildTodoBindings", array2(dto("AIChildTodoBinding", [member("RunId", long), member("TodoKey", nullable(string))], true)), []),
  member("PendingToolContinuation", nullable(continuation)),
  member("DesignerReceiptHashes", dictionary(string), /* @__PURE__ */ new Map()),
  member("ToolOwnedChildRunIds", array2(long), []),
  member("UserInputRequest", nullable(input)),
  member("PlannerInputHandoff", nullable(handoff)),
  member("DeliveredPlannerAnswerId", nullable(string)),
  member("AgentAnswers", array2(answer), []),
  member("PlanConfirmation", nullable(plan)),
  member("ToolAgentCompletion", nullable(completion)),
  member("ConfirmedPermissionOutcomes", nullable(array2(dto("AIConfirmedPermissionOutcome", [member("PlanRef", nativePlanRefJsonType), member("Status", enumeration("PermissionApplyStatus", ["Applied", "Rejected", "Failed", "Unknown"]))], true))), void 0, { ignore: "null" }),
  member("ChildAgentRetryDrafts", array2(dto("AIChildAgentRetryDraft", [member("Identity", retry), member("Definition", element)], true)), [])
]);
var runtimePolicy = { propertyNamingPolicy: "camel-case", propertyNameCaseInsensitive: true, numberHandling: 1, defaultIgnoreCondition: "never", encoder: "storage", maxDepth: 224, unmappedMemberHandling: "skip" };
function needsOriginalConverter(value, type3) {
  if (value.valueKind === "Null")
    return false;
  if (type3.kind === "object" && type3.name === operation.name)
    return true;
  if (type3.kind === "array" && value.valueKind === "Array")
    return [...value.enumerateArray()].some((item) => needsOriginalConverter(item, type3.element));
  if (type3.kind === "object" && value.valueKind === "Object") {
    for (const property of value.enumerateObject()) {
      const selected2 = type3.members.find((m) => ordinalIgnoreCaseKey(m.jsonName ?? m.name) === ordinalIgnoreCaseKey(property.name));
      if (selected2 && needsOriginalConverter(property.value, selected2.type))
        return true;
    }
  }
  return false;
}
function deserializeNativeTaskRuntimeState(text6, host) {
  const raw2 = new NativeJsonElement(text6, { maxDepth: 224 });
  if (needsOriginalConverter(raw2, nativeTaskRuntimeStateType))
    return (host ?? nativeChildConfigurationError("The original DateTimeOffset runtime-state serializer is required for this value.")).deserialize(text6);
  return deserializeNativeJson(text6, nativeTaskRuntimeStateType, runtimePolicy);
}
function serializeNativeTaskRuntimeState(state2, host) {
  if (state2.UserInputRequest?.CredentialForm?.Operation != null || state2.ToolAgentCompletion?.Error?.Details != null && !(state2.ToolAgentCompletion.Error.Details instanceof NativeJsonElement))
    return (host ?? nativeChildConfigurationError("The original DateTimeOffset/object runtime-state serializer is required for this value.")).serialize(state2);
  return serializeNativeJson(state2, nativeTaskRuntimeStateType, runtimePolicy);
}

// dist/runtime/native-task-runtime-state.js
import { createHash as createHash8 } from "node:crypto";
var blank = (value) => value == null || isBuilderWhitespace(value);
var unresolved = (status) => status === NativeTodoStatus.Pending || status === NativeTodoStatus.InProgress;
var sameIdentity = (a, b) => a.ParentAgentType === b.ParentAgentType && a.ChildAgentType === b.ChildAgentType && a.Title === b.Title && a.TargetObjectKey === b.TargetObjectKey;
function nextRevision(revision2) {
  if (revision2 === 9223372036854775807n)
    throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
  return revision2 + 1n;
}
var mutation = (affectedKeys, todo2) => ({ Success: true, Revision: todo2.Revision, AffectedKeys: [...affectedKeys], RemainingCount: todo2.Items.filter((i) => unresolved(i.Status)).length });
var todoStatusText = (status) => ["Pending", "InProgress", "Completed", "Cancelled"][Number(status)] ?? String(status);
var confirmationStatusText = (status) => ["AwaitingConfirmation", "Approved", "Superseded", "Cancelled"][Number(status)] ?? String(status);
var sameQuestion = (a, b) => a === b || a !== null && b !== null && a.QuestionId === b.QuestionId && a.OwnerRootRunId === b.OwnerRootRunId && a.SourceRunId === b.SourceRunId && a.MessageId === b.MessageId && a.SourceCheckpointSequence === b.SourceCheckpointSequence;
function requiredText(value, name, max) {
  if (blank(value))
    nativeChildValidationError(`${name} is required.`);
  const normalized = trimBuilderWhitespace(value);
  if (normalized.length > max)
    nativeChildValidationError(`${name} cannot exceed ${max} characters.`);
  return normalized;
}
function optionalText(value, name, max) {
  if (value === null)
    return null;
  const normalized = trimBuilderWhitespace(value);
  if (!normalized.length)
    return null;
  if (normalized.length > max)
    nativeChildValidationError(`${name} cannot exceed ${max} characters.`);
  return normalized;
}
function key(value) {
  if (blank(value))
    nativeChildValidationError("Todo key is required.");
  const normalized = trimBuilderWhitespace(value);
  if (!/^[a-z][a-z0-9_-]{0,63}$/.test(normalized))
    nativeChildValidationError(`Todo key '${normalized}' must match ^[a-z][a-z0-9_-]{0,63}$.`);
  return normalized;
}
function uniqueKeys(values) {
  const seen = /* @__PURE__ */ new Set();
  for (const value of values) {
    const normalized = key(value);
    if (seen.has(normalized))
      nativeChildValidationError(`Todo key '${normalized}' appears more than once in the same operation.`);
    seen.add(normalized);
  }
}
function validQuestion(reference2) {
  return reference2 !== null && !blank(reference2.QuestionId) && reference2.QuestionId.length <= 128 && reference2.OwnerRootRunId > 0n && reference2.SourceRunId > 0n && reference2.MessageId > 0n && reference2.SourceCheckpointSequence > 0n;
}
function validateNativeChildRetryDraft(draft) {
  if (draft == null || draft.Identity == null || blank(draft.Identity.ParentAgentType) || blank(draft.Identity.ChildAgentType) || blank(draft.Identity.Title) || ["Undefined", "Null"].includes(draft.Definition.valueKind))
    nativeExecutionStateError("The task runtime state contains an invalid child Agent retry draft.");
}
function validatePlan(confirmation) {
  if (confirmation.CardMessageId <= 0n)
    nativeExecutionStateError("The plan Card Message ID must be positive.");
  if (confirmation.Revision <= 0)
    nativeExecutionStateError("The plan revision must be positive.");
  if (blank(confirmation.Title) || blank(confirmation.Markdown))
    nativeExecutionStateError("The persisted plan confirmation is incomplete.");
}
function validateNativeToolContinuation(continuation2) {
  if (blank(continuation2.CallId) || continuation2.CallId !== trimBuilderWhitespace(continuation2.CallId))
    nativeExecutionStateError("The pending Tool continuation contains an invalid call ID.");
  if (blank(continuation2.ToolName) || continuation2.ToolName !== trimBuilderWhitespace(continuation2.ToolName))
    nativeExecutionStateError("The pending Tool continuation contains an invalid Tool name.");
  const ids = continuation2.ChildRunIds;
  if (ids == null || ids.length === 0 && blank(continuation2.ExternalToolCallId) && continuation2.RecoveryState === null || ids.some((id2) => id2 <= 0n) || new Set(ids).size !== ids.length)
    nativeExecutionStateError("The pending Tool continuation contains invalid child Run IDs.");
  const children = continuation2.ChildAgents;
  if (children == null || children.length > 0 && (children.length !== ids.length || children.some((item, index) => item.RunId !== ids[index])) || children.some((item) => item.ResumeData?.valueKind === "Undefined"))
    nativeExecutionStateError("The pending Tool continuation contains invalid child Agent resume data.");
  if (continuation2.ExternalToolCallId !== null && (blank(continuation2.ExternalToolCallId) || continuation2.ExternalToolCallId !== trimBuilderWhitespace(continuation2.ExternalToolCallId) || ids.length > 0) || continuation2.ExternalResult !== null && (continuation2.ExternalToolCallId === null || continuation2.ExternalResult.valueKind === "Undefined"))
    nativeExecutionStateError("The pending Tool continuation contains invalid external receipt data.");
  if (continuation2.RecoveryState !== null && (!["blocked", "requested"].includes(continuation2.RecoveryState) || continuation2.ExternalToolCallId !== null || ids.length > 0))
    nativeExecutionStateError("The pending Tool continuation contains invalid recovery data.");
  if (children.some((item) => item.RetryIdentity !== null && (blank(item.RetryIdentity.ParentAgentType) || blank(item.RetryIdentity.ChildAgentType) || blank(item.RetryIdentity.Title))))
    nativeExecutionStateError("The pending Tool continuation contains an invalid child Agent retry identity.");
  if (continuation2.State.valueKind === "Undefined")
    nativeExecutionStateError("The pending Tool continuation contains undefined state.");
}
function designerReceiptHash(value) {
  const encode = (value2, depth) => {
    if (value2.valueKind === "Object" || value2.valueKind === "Array") {
      if (depth >= 1e3)
        throw new NativeChildRuntimeError("InvalidOperationException", `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of 1000. Cannot write the next JSON object or array.`);
      if (value2.valueKind === "Array")
        return "[" + [...value2.enumerateArray()].map((item) => encode(item, depth + 1)).join(",") + "]";
      return "{" + [...value2.enumerateObject()].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0).map((property) => serializeNativeJsonString(property.name, "basic-latin") + ":" + encode(property.value, depth + 1)).join(",") + "}";
    }
    return value2.write("basic-latin", { maxDepth: 1e3, initialDepth: depth });
  };
  return createHash8("sha256").update(encode(value, 0)).digest("hex").toUpperCase();
}
function validateInput(input2) {
  requiredText(input2.Reason, "Reason", 2e3);
  if (input2.Decisions == null || input2.Decisions.length === 0)
    nativeChildValidationError("At least one user decision is required.");
  for (const decision2 of input2.Decisions) {
    if (decision2 == null)
      nativeChildValidationError("A user decision cannot be null.");
    requiredText(decision2.Question, "Question", 2e3);
    for (const option of decision2.Options ?? [])
      requiredText(option, "Options", 2e3);
  }
  if (input2.CredentialForm === null)
    uniqueKeys(input2.Decisions.map((d) => d.Id));
  else {
    const decisions = input2.Decisions.map((d) => ({ Id: requiredText(d.Id, "Id", 64), Question: requiredText(d.Question, "Question", 2e3), Options: (d.Options ?? []).map((o) => requiredText(o, "Options", 2e3)) }));
    const form = input2.CredentialForm;
    if (blank(form.Name) || blank(form.AuthType) || form.Fields.size !== decisions.length || new Set(decisions.map((d) => d.Id)).size !== decisions.length || decisions.some((d) => d.Options.length !== 0 || !["text", "password"].includes(form.Fields.get(d.Id))))
      nativeChildValidationError("The connection credential fields do not match the question.");
  }
}
function validateNativeTaskRuntimeState(state2) {
  if (state2.SchemaVersion !== 1)
    nativeExecutionStateError(`Unsupported task runtime state schema version '${state2.SchemaVersion}'.`);
  if (state2.AgentAnswers == null || new Set(state2.AgentAnswers.map((a) => a?.MessageId)).size !== state2.AgentAnswers.length)
    nativeExecutionStateError("The persisted Agent answers contain null or duplicate message identities.");
  for (const answer2 of state2.AgentAnswers)
    if (answer2 == null || answer2.MessageId <= 0n || answer2.UserId <= 0n || blank(answer2.Input) || !validQuestion(answer2.Question) || answer2.MessageId === answer2.Question.MessageId)
      nativeExecutionStateError("The persisted Agent answer binding is invalid.");
  if (state2.PlannerInputHandoff?.Reference != null && (!validQuestion(state2.PlannerInputHandoff.Reference) || state2.PlannerInputHandoff.Reference.SourceRunId !== state2.PlannerInputHandoff.SourceRunId))
    nativeExecutionStateError("The persisted Agent question binding is invalid.");
  if (state2.Todo == null || state2.Todo.Items == null || state2.Todo.Revision < 0n)
    nativeExecutionStateError("The task todo state is invalid.");
  if (state2.Todo.Items.length > 50)
    nativeExecutionStateError("The task todo state exceeds the 50-item limit.");
  if (state2.ChildTodoBindings == null || state2.ChildTodoBindings.some((binding) => binding == null || binding.RunId <= 0n || binding.TodoKey !== null && !state2.Todo.Items.some((item) => item?.Key === binding.TodoKey)) || new Set(state2.ChildTodoBindings.map((b) => b.RunId)).size !== state2.ChildTodoBindings.length)
    nativeExecutionStateError("The persisted child Todo bindings are invalid.");
  const seen = /* @__PURE__ */ new Set();
  for (const item of state2.Todo.Items) {
    if (item == null)
      nativeExecutionStateError("The persisted task todo state contains a null item.");
    let normalized, artifact, target2;
    try {
      normalized = key(item.Key);
      requiredText(item.Title, "Title", 200);
      optionalText(item.Description, "Description", 2e3);
      optionalText(item.ResolutionReason, "ResolutionReason", 1e3);
      artifact = optionalText(item.ExpectedArtifactType, "ExpectedArtifactType", 200);
      target2 = optionalText(item.TargetKey, "TargetKey", 200);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError && error2.exceptionType === "AIBuilderValidationException")
        nativeExecutionStateError(`The persisted task todo state is invalid: ${error2.message}`);
      throw error2;
    }
    if (seen.has(normalized))
      nativeExecutionStateError(`The persisted task todo state contains duplicate key '${normalized}'.`);
    seen.add(normalized);
    if (item.Key !== normalized || item.ExpectedArtifactType !== artifact || item.TargetKey !== target2)
      nativeExecutionStateError(`Todo '${normalized}' contains non-canonical persisted values.`);
    if (item.CreatedRevision < 1n || item.UpdatedRevision < item.CreatedRevision || item.UpdatedRevision > state2.Todo.Revision)
      nativeExecutionStateError(`Todo '${normalized}' contains invalid revision metadata.`);
    const resolved = item.Status === NativeTodoStatus.Completed || item.Status === NativeTodoStatus.Cancelled;
    if (resolved !== !blank(item.ResolutionReason))
      nativeExecutionStateError(`Todo '${normalized}' contains inconsistent resolution data.`);
    if (item.ChildRunId !== null && (item.ChildRunId <= 0n || blank(item.ExpectedArtifactType)))
      nativeExecutionStateError(`Todo '${normalized}' contains invalid child Agent assignment data.`);
    if (item.ChildRunId === null && item.ExpectedArtifactType !== null)
      nativeExecutionStateError(`Todo '${normalized}' contains an Artifact type without a child Run ID.`);
    if (item.ChildRunId === null && item.TargetKey !== null)
      nativeExecutionStateError(`Todo '${normalized}' contains a target key without a child Run ID.`);
  }
  if (state2.PendingToolContinuation !== null)
    validateNativeToolContinuation(state2.PendingToolContinuation);
  if (state2.UserInputRequest !== null) {
    try {
      validateInput(state2.UserInputRequest);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError && error2.exceptionType === "AIBuilderValidationException")
        nativeExecutionStateError(`The persisted user input request is invalid: ${error2.message}`);
      throw error2;
    }
  }
  if (state2.ToolOwnedChildRunIds == null || state2.ToolOwnedChildRunIds.some((id2) => id2 <= 0n) || new Set(state2.ToolOwnedChildRunIds).size !== state2.ToolOwnedChildRunIds.length)
    nativeExecutionStateError("The task runtime state contains invalid Tool-owned child Run IDs.");
  if (state2.ChildAgentRetryDrafts == null)
    nativeExecutionStateError("The task runtime state contains invalid child Agent retry drafts.");
  for (const draft of state2.ChildAgentRetryDrafts)
    validateNativeChildRetryDraft(draft);
  for (let index = 0; index < state2.ChildAgentRetryDrafts.length; index++)
    if (state2.ChildAgentRetryDrafts.slice(0, index).some((d) => sameIdentity(d.Identity, state2.ChildAgentRetryDrafts[index].Identity)))
      nativeExecutionStateError("The task runtime state contains duplicate child Agent retry drafts.");
  if (state2.PlanConfirmation !== null)
    validatePlan(state2.PlanConfirmation);
  return state2;
}
var NativeTaskRuntimeStateAccessor = class _NativeTaskRuntimeStateAccessor {
  serializerHost;
  #state;
  constructor(state2, serializerHost) {
    this.serializerHost = serializerHost;
    this.#state = validateNativeTaskRuntimeState(state2);
  }
  static fromState(state2, serializerHost) {
    return new _NativeTaskRuntimeStateAccessor(state2, serializerHost);
  }
  static Create(stateData = null, serializerHost) {
    if (blank(stateData))
      return new _NativeTaskRuntimeStateAccessor(nativeTaskRuntimeState(), serializerHost);
    try {
      const state2 = deserializeNativeTaskRuntimeState(stateData, serializerHost) ?? nativeExecutionStateError("The task runtime state payload is empty.");
      return new _NativeTaskRuntimeStateAccessor(state2, serializerHost);
    } catch (error2) {
      if (error2 instanceof NativeChildRuntimeError)
        throw error2;
      if (error2 instanceof Error && "exceptionType" in error2 && ["JsonException", "JsonReaderException"].includes(String(error2.exceptionType)))
        nativeExecutionStateError(`The task runtime state payload is invalid: ${error2.message}`);
      throw error2;
    }
  }
  Serialize() {
    return serializeNativeTaskRuntimeState(this.#state, this.serializerHost);
  }
  GetPendingToolContinuation() {
    return this.#state.PendingToolContinuation;
  }
  GetToolOwnedChildRunIds() {
    return new Set(this.#state.ToolOwnedChildRunIds);
  }
  GetChildTodoBindings() {
    return [...this.#state.ChildTodoBindings];
  }
  /** Original CLR RunId overload: Select is evaluated before the child-item overload validates text. */
  SetPendingToolContinuationFromRunIds(callId, toolName, childRunIds, state2) {
    nativeChildNotNull(childRunIds, "source");
    const items2 = childRunIds.map((RunId) => ({ RunId, ResumeData: null, RetryIdentity: null }));
    this.SetPendingToolContinuation(callId, toolName, items2, state2);
  }
  SetPendingToolContinuation(callId, toolName, children, state2) {
    if (children !== null && children !== void 0 && children.length > 0 && typeof children[0] === "bigint") {
      this.SetPendingToolContinuationFromRunIds(callId, toolName, children, state2);
      return;
    }
    nativeChildRequired(callId, "callId");
    nativeChildRequired(toolName, "toolName");
    nativeChildNotNull(children, "childAgents");
    const items2 = children.map((child3) => typeof child3 === "bigint" ? { RunId: child3, ResumeData: null, RetryIdentity: null } : { ...child3, ResumeData: child3.ResumeData?.clone() ?? null });
    const continuation2 = { CallId: trimBuilderWhitespace(callId), ToolName: trimBuilderWhitespace(toolName), ChildRunIds: items2.map((i) => i.RunId), ChildAgents: items2, State: state2.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: null };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null)
      nativeExecutionStateError("A Tool continuation is already pending.");
    this.#state = { ...this.#state, PendingToolContinuation: continuation2 };
  }
  ClearPendingToolContinuation(callId) {
    nativeChildRequired(callId, "callId");
    const continuation2 = this.#state.PendingToolContinuation ?? nativeExecutionStateError("No Tool continuation is pending.");
    if (continuation2.CallId !== trimBuilderWhitespace(callId))
      nativeExecutionStateError(`Pending Tool continuation '${continuation2.CallId}' does not match call '${trimBuilderWhitespace(callId)}'.`);
    this.#state = { ...this.#state, PendingToolContinuation: null, ToolOwnedChildRunIds: [.../* @__PURE__ */ new Set([...this.#state.ToolOwnedChildRunIds, ...continuation2.ChildRunIds])] };
  }
  SetPendingDesignerContinuation(callId, toolName, state2, externalToolCallId, result = null) {
    const continuation2 = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state2.clone(), ExternalToolCallId: externalToolCallId, ExternalResult: result?.clone() ?? null, RecoveryState: null };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
      nativeExecutionStateError("A different Tool continuation is already pending.");
    nativeChildNotNull(this.#state.DesignerReceiptHashes, "dictionary");
    const receipts = new Map(this.#state.DesignerReceiptHashes);
    if (result !== null)
      receipts.set(externalToolCallId, designerReceiptHash(result));
    this.#state = { ...this.#state, PendingToolContinuation: continuation2, DesignerReceiptHashes: receipts };
  }
  HasDesignerReceipt(toolCallId, resultHash) {
    if (resultHash === null)
      return false;
    if (this.#state.DesignerReceiptHashes === null)
      throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
    nativeChildNotNull(toolCallId, "key");
    return this.#state.DesignerReceiptHashes.has(toolCallId) && this.#state.DesignerReceiptHashes.get(toolCallId) === resultHash;
  }
  SetPendingRecoveryContinuation(callId, toolName, state2, requested = false) {
    const continuation2 = { CallId: callId, ToolName: toolName, ChildRunIds: [], ChildAgents: [], State: state2.clone(), ExternalToolCallId: null, ExternalResult: null, RecoveryState: requested ? "requested" : "blocked" };
    validateNativeToolContinuation(continuation2);
    if (this.#state.PendingToolContinuation !== null && this.#state.PendingToolContinuation.CallId !== callId)
      nativeExecutionStateError("A different Tool continuation is already pending.");
    this.#state = { ...this.#state, PendingToolContinuation: continuation2 };
  }
  SaveChildAgentRetryDraft(draft) {
    nativeChildNotNull(draft, "draft");
    validateNativeChildRetryDraft(draft);
    const normalized = { ...draft, Definition: draft.Definition.clone() };
    this.#state = { ...this.#state, ChildAgentRetryDrafts: [...this.#state.ChildAgentRetryDrafts.filter((d) => !sameIdentity(d.Identity, normalized.Identity)), normalized] };
  }
  TakeChildAgentRetryDraft(identity2) {
    nativeChildNotNull(identity2, "identity");
    const index = this.#state.ChildAgentRetryDrafts.findIndex((d) => sameIdentity(d.Identity, identity2));
    if (index < 0)
      return null;
    const draft = this.#state.ChildAgentRetryDrafts[index];
    this.#state = { ...this.#state, ChildAgentRetryDrafts: this.#state.ChildAgentRetryDrafts.filter((_, i) => i !== index) };
    return draft.Definition.clone();
  }
  TrackChildRuns(runIds) {
    nativeChildNotNull(runIds, "runIds");
    const todoKey = this.#state.Todo.Items.find((item) => unresolved(item.Status))?.Key ?? null, bindings = [...this.#state.ChildTodoBindings];
    for (const runId2 of new Set(runIds)) {
      if (runId2 <= 0n)
        nativeChildValidationError("Child Run ID must be positive.");
      if (!bindings.some((b) => b.RunId === runId2))
        bindings.push({ RunId: runId2, TodoKey: todoKey });
    }
    this.#state = { ...this.#state, ChildTodoBindings: bindings };
  }
  GetAgentAnswer(messageId) {
    return this.#state.AgentAnswers.find((a) => a.MessageId === messageId) ?? null;
  }
  GetAgentAnswers() {
    return [...this.#state.AgentAnswers];
  }
  RecordAgentAnswer(answer2) {
    const existing = this.#state.AgentAnswers.find((a) => a.MessageId === answer2.MessageId);
    if (existing !== void 0 && !(existing.MessageId === answer2.MessageId && existing.UserId === answer2.UserId && existing.Input === answer2.Input && sameQuestion(existing.Question, answer2.Question)))
      throw new NativeChildRuntimeError("AIExecutionConflictException", "The Agent answer message is already bound to different content or another question.", "AI_EXECUTION_CONFLICT", null, true);
    if (existing === void 0)
      this.#state = { ...this.#state, AgentAnswers: [...this.#state.AgentAnswers, answer2] };
  }
  GetPlannerInputHandoff() {
    return this.#state.PlannerInputHandoff;
  }
  SetPlannerInputHandoff(handoff2) {
    this.#state = { ...this.#state, PlannerInputHandoff: handoff2 };
  }
  HasDeliveredPlannerAnswer(answerId) {
    return this.#state.DeliveredPlannerAnswerId === answerId;
  }
  RecordDeliveredPlannerAnswer(answerId) {
    nativeChildRequired(answerId, "answerId");
    this.#state = { ...this.#state, DeliveredPlannerAnswerId: answerId, UserInputRequest: null };
  }
  GetToolAgentCompletion() {
    return this.#state.ToolAgentCompletion;
  }
  SetToolAgentCompletion(content, summary2, error2 = null) {
    const previous = this.#state;
    let serialized;
    if (content === null)
      serialized = new NativeJsonElement("null");
    else {
      const host = this.serializerHost ?? nativeChildConfigurationError("The original runtime-state CLR Content serializer is required for this value.");
      const serialize = host.serializeToolContentToElement ?? nativeChildConfigurationError("The original runtime-state CLR Content serializer is required for this value.");
      serialized = serialize.call(host, content);
    }
    this.#state = { ...previous, ToolAgentCompletion: { Content: serialized, Summary: summary2, Error: error2 } };
  }
  GetTodoSnapshot(includeResolved = true) {
    return { ...this.#state.Todo, Items: this.#state.Todo.Items.filter((item) => includeResolved || unresolved(item.Status)).map((item) => ({ ...item })) };
  }
  get HasUnresolvedTodos() {
    return this.#state.Todo.Items.some((item) => unresolved(item.Status));
  }
  GetTodoByChildRunId(childRunId) {
    const item = this.#state.Todo.Items.find((item2) => item2.ChildRunId === childRunId);
    return item ? { ...item } : null;
  }
  Add(inputs2) {
    nativeChildNotNull(inputs2, "inputs");
    if (inputs2.length === 0)
      nativeChildValidationError("At least one todo item is required.");
    uniqueKeys(inputs2.map((i) => i.Key));
    const current = new Map(this.#state.Todo.Items.map((i) => [i.Key, i])), additions = [];
    for (const input2 of inputs2) {
      const normalized = { Key: key(input2.Key), Title: requiredText(input2.Title, "Title", 200), Description: optionalText(input2.Description, "Description", 2e3) }, existing = current.get(normalized.Key);
      if (existing) {
        if (existing.Title !== normalized.Title || existing.Description !== normalized.Description)
          nativeChildValidationError(`Todo key '${normalized.Key}' already exists with different content.`);
        continue;
      }
      additions.push(normalized);
    }
    if (current.size + additions.length > 50)
      nativeChildValidationError("A task may contain at most 50 todo items.");
    if (!additions.length)
      return mutation([], this.#state.Todo);
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: [...this.#state.Todo.Items, ...additions.map((input2) => ({ ...input2, Status: NativeTodoStatus.Pending, ResolutionReason: null, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, CreatedRevision: revision2, UpdatedRevision: revision2 }))] };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation(additions.map((i) => i.Key), todo2);
  }
  Complete(inputs2) {
    return this.#resolve(inputs2, NativeTodoStatus.Completed);
  }
  Cancel(inputs2) {
    return this.#resolve(inputs2, NativeTodoStatus.Cancelled);
  }
  #resolve(inputs2, targetStatus) {
    nativeChildNotNull(inputs2, "inputs");
    if (inputs2.length === 0)
      nativeChildValidationError("At least one todo item is required.");
    uniqueKeys(inputs2.map((i) => i.Key));
    const resolutions = new Map(inputs2.map((input2) => [key(input2.Key), requiredText(input2.Reason, "Reason", 1e3)]));
    for (const selected2 of resolutions.keys())
      if (!this.#state.Todo.Items.some((i) => i.Key === selected2))
        nativeChildValidationError(`Todo '${selected2}' was not found.`);
    const revision2 = nextRevision(this.#state.Todo.Revision), affected = [], items2 = this.#state.Todo.Items.map((item) => {
      const reason = resolutions.get(item.Key);
      if (reason === void 0 || item.Status === targetStatus)
        return item;
      if (!unresolved(item.Status))
        nativeChildValidationError(`Todo '${item.Key}' is already resolved as '${todoStatusText(item.Status)}'.`);
      affected.push(item.Key);
      return { ...item, Status: targetStatus, ResolutionReason: reason, UpdatedRevision: revision2 };
    });
    if (!affected.length)
      return mutation([], this.#state.Todo);
    const todo2 = { Revision: revision2, Items: items2 };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation(affected, todo2);
  }
  StartCurrentTodo() {
    const first = this.#state.Todo.Items.find((i) => unresolved(i.Status));
    if (first?.Status !== NativeTodoStatus.Pending)
      return;
    const revision2 = nextRevision(this.#state.Todo.Revision);
    this.#state = { ...this.#state, Todo: { Revision: revision2, Items: this.#state.Todo.Items.map((item) => item.Key === first.Key ? { ...item, Status: NativeTodoStatus.InProgress, UpdatedRevision: revision2 } : item) } };
  }
  AssignChild(keyValue, childRunId, expectedArtifactType, targetKey2 = null) {
    const selected2 = key(keyValue);
    if (childRunId <= 0n)
      nativeChildValidationError("Child Run ID must be positive.");
    const artifact = requiredText(expectedArtifactType, "expectedArtifactType", 200), target2 = optionalText(targetKey2, "targetKey", 200), item = this.#state.Todo.Items.find((i) => i.Key === selected2) ?? nativeChildValidationError(`Todo '${selected2}' was not found.`);
    if (!unresolved(item.Status))
      nativeChildValidationError(`Resolved todo '${selected2}' cannot be assigned to a child Agent.`);
    if (item.ChildRunId !== null) {
      if (item.ChildRunId === childRunId && item.ExpectedArtifactType === artifact && item.TargetKey === target2)
        return mutation([], this.#state.Todo);
      nativeChildValidationError(`Todo '${selected2}' is already assigned to child run '${item.ChildRunId}'.`);
    }
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: this.#state.Todo.Items.map((i) => i.Key !== selected2 ? i : { ...i, Status: NativeTodoStatus.InProgress, ChildRunId: childRunId, ExpectedArtifactType: artifact, TargetKey: target2, UpdatedRevision: revision2 }) };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation([selected2], todo2);
  }
  CompleteChild(childRunId, reason) {
    const selected2 = this.#state.Todo.Items.find((i) => i.ChildRunId === childRunId)?.Key;
    return selected2 === void 0 ? mutation([], this.GetTodoSnapshot()) : this.Complete([{ Key: selected2, Reason: reason }]);
  }
  ReleaseChildForClarification(childRunId) {
    if (childRunId <= 0n)
      nativeChildValidationError("Child Run ID must be positive.");
    const assigned = this.#state.Todo.Items.find((i) => i.ChildRunId === childRunId);
    if (!assigned)
      return mutation([], this.#state.Todo);
    if (!unresolved(assigned.Status))
      nativeChildValidationError(`Resolved todo '${assigned.Key}' cannot release child Agent '${childRunId}'.`);
    const revision2 = nextRevision(this.#state.Todo.Revision), todo2 = { Revision: revision2, Items: this.#state.Todo.Items.map((i) => i.ChildRunId !== childRunId ? i : { ...i, Status: NativeTodoStatus.Pending, ChildRunId: null, ExpectedArtifactType: null, TargetKey: null, UpdatedRevision: revision2 }) };
    this.#state = { ...this.#state, Todo: todo2 };
    return mutation([assigned.Key], todo2);
  }
  get HasUserInputRequest() {
    return this.#state.UserInputRequest !== null;
  }
  GetUserInputRequest() {
    const input2 = this.#state.UserInputRequest;
    return input2 === null ? null : { ...input2, Decisions: input2.Decisions.map((d) => ({ ...d, Options: [...d.Options] })) };
  }
  ClearUserInputRequest() {
    this.#state = { ...this.#state, UserInputRequest: null };
  }
  RequestUserInput(reason, decisions) {
    return this.#requestUserInput(reason, decisions, null);
  }
  RequestConnectionCredentials(reason, decisions, form) {
    nativeChildNotNull(form, "form");
    return this.#requestUserInput(reason, decisions, form);
  }
  #requestUserInput(reason, decisions, form) {
    nativeChildNotNull(decisions, "decisions");
    const normalizedReason = requiredText(reason, "reason", 2e3);
    if (!decisions.length)
      nativeChildValidationError("At least one user decision is required.");
    const normalized = decisions.map((d) => {
      if (d == null)
        nativeChildValidationError("A user decision cannot be null.");
      return { Id: form === null ? key(d.Id) : requiredText(d.Id, "Id", 64), Question: requiredText(d.Question, "Question", 2e3), Options: (d.Options ?? []).map((o) => requiredText(o, "Options", 2e3)), AllowSkip: d.AllowSkip };
    });
    if (form === null)
      uniqueKeys(normalized.map((d) => d.Id));
    else {
      if (blank(form.Name) || blank(form.AuthType) || form.Fields.size !== normalized.length || new Set(normalized.map((d) => d.Id)).size !== normalized.length || normalized.some((d) => d.Options.length !== 0 || !["text", "password"].includes(form.Fields.get(d.Id))))
        nativeChildValidationError("The connection credential fields do not match the question.");
      form = { ...form, Fields: new Map(form.Fields) };
    }
    const request = { Reason: normalizedReason, Decisions: normalized, CredentialForm: form };
    if (this.#state.UserInputRequest !== null)
      nativeChildValidationError("A user input request is already pending for this run.");
    this.#state = { ...this.#state, UserInputRequest: request };
    return request;
  }
  GetPlanConfirmation() {
    return this.#state.PlanConfirmation === null ? null : { ...this.#state.PlanConfirmation };
  }
  get HasApprovedPlan() {
    return this.#state.PlanConfirmation?.Status === NativePlanConfirmationStatus.Approved;
  }
  GetNextPlanRevision() {
    const revision2 = this.#state.PlanConfirmation?.Revision ?? 0;
    if (revision2 === 2147483647)
      throw new NativeChildRuntimeError("OverflowException", "Arithmetic operation resulted in an overflow.");
    return revision2 + 1;
  }
  SetPlanConfirmation(confirmation) {
    nativeChildNotNull(confirmation, "confirmation");
    validatePlan(confirmation);
    this.#state = { ...this.#state, PlanConfirmation: { ...confirmation } };
  }
  TransitionPlan(status, executionStatus) {
    const current = this.#state.PlanConfirmation ?? nativeChildValidationError("No plan is awaiting a decision.");
    if (current.Status !== NativePlanConfirmationStatus.AwaitingConfirmation)
      nativeChildValidationError(`Plan revision '${current.Revision}' is already '${confirmationStatusText(current.Status)}'.`);
    const updated = { ...current, Status: status, ExecutionStatus: executionStatus };
    validatePlan(updated);
    this.#state = { ...this.#state, PlanConfirmation: updated };
    return { ...updated };
  }
  GetConfirmedPermissionStatus(reference2) {
    const matches = this.#state.ConfirmedPermissionOutcomes?.filter((result) => nativePlanRefEquals(result.PlanRef, reference2)) ?? [];
    if (matches.length > 1)
      throw new NativeChildRuntimeError("InvalidOperationException", "Sequence contains more than one matching element");
    return matches[0]?.Status ?? null;
  }
  RecordConfirmedPermissionStatus(reference2, status) {
    if (![0n, 1n, 2n].includes(status))
      throw new NativeChildRuntimeError("ArgumentException", "Only a confirmed permission outcome may be recorded.");
    const outcomes = this.#state.ConfirmedPermissionOutcomes ?? [];
    if (outcomes.some((result) => nativePlanRefEquals(result.PlanRef, reference2) && result.Status === 0n))
      return;
    this.#state = { ...this.#state, ConfirmedPermissionOutcomes: [...outcomes.filter((result) => !nativePlanRefEquals(result.PlanRef, reference2)), { PlanRef: reference2, Status: status }] };
  }
  ResetConfirmedPermissionStatus(reference2) {
    this.#state = { ...this.#state, ConfirmedPermissionOutcomes: this.#state.ConfirmedPermissionOutcomes?.filter((result) => !nativePlanRefEquals(result.PlanRef, reference2)) ?? null };
  }
};

// dist/runtime/native-tool-execution-result.js
var storagePolicy = nativeAIJsonStorageOptions;
var emptyContinuationType = { kind: "object", name: "System.Object", members: [] };
function serializeStorage(value, host) {
  if (value === void 0)
    throw new TypeError("An actual CLR continuation value cannot be undefined.");
  if (value === null)
    return new NativeJsonElement(serializeNativeJson(null, { kind: "json-element", nullable: true }, storagePolicy), { maxDepth: 224 });
  const serializer = host ?? nativeChildConfigurationError("The original AIJsonSerializer Storage-options CLR continuation serializer is required for this runtime type.");
  return serializer.SerializeStorageToElement(value);
}
var NativeDesignerClientToolInvocation = class {
  ToolName;
  Arguments;
  ContinuationState;
  InternalCallKey;
  RequiredFollowupCalls;
  constructor(ToolName, Arguments, ContinuationState = null, InternalCallKey = null, RequiredFollowupCalls = 0) {
    this.ToolName = ToolName;
    this.Arguments = Arguments;
    this.ContinuationState = ContinuationState;
    this.InternalCallKey = InternalCallKey;
    this.RequiredFollowupCalls = RequiredFollowupCalls;
  }
  ResolveCallId(outerCallId) {
    if (this.ContinuationState === null)
      return outerCallId;
    const type3 = { kind: "object", name: "System.Object", members: [
      { name: "key", type: { kind: "string", nullable: true } },
      { name: "ToolName", type: { kind: "string" } },
      { name: "Arguments", type: { kind: "json-element" } },
      { name: "state", type: { kind: "json-element", nullable: true } }
    ] };
    const identity2 = { key: this.InternalCallKey, ToolName: this.ToolName, Arguments: this.Arguments, state: this.ContinuationState };
    const element6 = new NativeJsonElement(serializeNativeJson(identity2, type3, "default"));
    return (outerCallId ?? "") + ":designer:" + designerReceiptHash(element6);
  }
};
var NativeToolExecutionResult = class _NativeToolExecutionResult {
  Content;
  StructData;
  Status;
  Confirmation;
  Error;
  CompletesAgent;
  Summary;
  constructor(Content, StructData = null, Status = NativeToolExecutionStatus.Completed, Confirmation = null, Error2 = null, CompletesAgent = false, Summary = null) {
    this.Content = Content;
    this.StructData = StructData;
    this.Status = Status;
    this.Confirmation = Confirmation;
    this.Error = Error2;
    this.CompletesAgent = CompletesAgent;
    this.Summary = Summary;
  }
  static WaitForDesignerClient(toolName, args, continuationState, internalCallKey = null, requiredFollowupCalls = 0, host) {
    const argumentsClone = args.clone();
    const invocation = arguments.length === 2 ? new NativeDesignerClientToolInvocation(toolName, argumentsClone) : new NativeDesignerClientToolInvocation(toolName, argumentsClone, serializeStorage(continuationState, host), internalCallKey, requiredFollowupCalls);
    return new _NativeToolExecutionResult(null, invocation, NativeToolExecutionStatus.AwaitingExternalJob);
  }
  static Ok(content = null, structData = null) {
    return new _NativeToolExecutionResult(content, structData);
  }
  static WaitForUserInput(request) {
    return new _NativeToolExecutionResult(null, request, NativeToolExecutionStatus.AwaitingUserInput);
  }
  static WaitForRecovery(continuationState, host) {
    const wait2 = new NativeToolRecoveryWait(serializeStorage(continuationState, host));
    return new _NativeToolExecutionResult(null, wait2, NativeToolExecutionStatus.AwaitingRecovery);
  }
  static CompleteAgent(summary2, content = null, structData = null) {
    nativeChildRequired(summary2, "summary");
    return new _NativeToolExecutionResult(content, structData, NativeToolExecutionStatus.Completed, null, null, true, summary2);
  }
  static Reject(code, message, details = null) {
    nativeChildRequired(code, "code");
    nativeChildRequired(message, "message");
    const error2 = new NativeToolExecutionErrorValue(code, message, details);
    return new _NativeToolExecutionResult({ success: false, error: error2 }, null, NativeToolExecutionStatus.Rejected, null, error2);
  }
  static FailAgent(code, message, details = null) {
    nativeChildRequired(code, "code");
    nativeChildRequired(message, "message");
    const error2 = new NativeToolExecutionErrorValue(code, message, details);
    return new _NativeToolExecutionResult({ outcome: "error", summary: message, data: error2 }, null, NativeToolExecutionStatus.Failed, null, error2, false, message);
  }
  /** Explicit code-side selection of the original IReadOnlyList<long> overload, including null's LINQ guard. */
  static WaitForChildRunIds(childRunIds, continuationState = null, host) {
    return _NativeToolExecutionResult.WaitForChildAgents(NativeChildAgentSequence.fromRunIds(childRunIds), continuationState, host);
  }
  static WaitForChildAgents(sequence, continuationState = null, host) {
    nativeChildNotNull(sequence, "sequence");
    nativeChildNotNull(sequence.Items, "source");
    const items2 = [...sequence.Items];
    const runIds = items2.map((item) => {
      if (item == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item.RunId;
    });
    if (runIds.length === 0 || runIds.some((runId2) => runId2 <= 0n) || new Set(runIds).size !== runIds.length)
      nativeChildArgument("At least one unique positive child Run ID is required.", "sequence");
    const waitItems = items2.map((item) => new NativeToolChildAgentWaitItem(item.RunId, item.ResumeData?.clone() ?? null, item.RetryIdentity));
    const continuation2 = continuationState === null ? new NativeJsonElement(serializeNativeJson({}, emptyContinuationType, storagePolicy), { maxDepth: 224 }) : serializeStorage(continuationState, host);
    return new _NativeToolExecutionResult(null, new NativeToolChildAgentWait(waitItems, continuation2), NativeToolExecutionStatus.AwaitingChildAgents);
  }
};

// dist/runtime/native-builder-tool-platform.js
var NativeAIToolExecutionPolicy = class {
  RequiresUserApproval;
  IsIdempotent;
  CanRunInline;
  Timeout;
  constructor(RequiresUserApproval = false, IsIdempotent = true, CanRunInline = true, Timeout = null) {
    this.RequiresUserApproval = RequiresUserApproval;
    this.IsIdempotent = IsIdempotent;
    this.CanRunInline = CanRunInline;
    this.Timeout = Timeout;
  }
};

// dist/runtime/native-builder-tool.js
var NativeAIBuilderTool = class {
  Platform;
  defaultPolicy;
  constructor(Platform) {
    this.Platform = Platform;
    this.defaultPolicy = Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy());
  }
  get Policy() {
    return this.defaultPolicy;
  }
  get AgentContextType() {
    return null;
  }
  get SerializerOptions() {
    return null;
  }
  get InputSchemaJson() {
    return null;
  }
  get StrictFunctionCalling() {
    return false;
  }
  get ValidateTopLevelArguments() {
    return false;
  }
  GetInputSchemaJson(_context) {
    return this.InputSchemaJson;
  }
  CreateContinuationHandler(_context) {
    return null;
  }
  DescribeEvent(call, argumentPaths) {
    return describeNativeBuilderToolEvent(this.Platform, call, argumentPaths);
  }
  CreateRegistration() {
    const name = this.Name, eventDisplayName = this.EventDisplayName, description2 = this.Description, policy2 = this.Policy, serializerOptions = this.SerializerOptions, strictFunctionCalling = this.StrictFunctionCalling, validateTopLevelArguments = this.ValidateTopLevelArguments;
    nativeChildRequired(name, "name");
    nativeChildRequired(eventDisplayName, "eventDisplayName");
    nativeChildRequired(description2, "description");
    nativeChildNotNull(policy2, "policy");
    return this.Platform.MaterializeRegistration({
      OnDemand: false,
      Name: name,
      EventDisplayName: eventDisplayName,
      AgentContextType: this.AgentContextType,
      Policy: policy2,
      ContinuationFactory: (context2) => this.CreateContinuationHandler(context2),
      EventDescriptionFactory: (call) => this.CreateEventDescription(call),
      Factory: (context2) => {
        nativeChildNotNull(context2, "context");
        const handler = this.CreateHandler(context2);
        if (handler == null)
          throw new NativeChildRuntimeError("InvalidOperationException", `AI Builder Tool '${name}' returned a null handler.`);
        return this.Platform.CreateFunction(handler, name, description2, serializerOptions, this.GetInputSchemaJson(context2), strictFunctionCalling, validateTopLevelArguments);
      },
      ConnectionCredentialContinuation: null
    });
  }
};
function describeNativeBuilderToolEvent(platform, call, argumentPaths) {
  if (argumentPaths == null || argumentPaths.length === 0)
    return null;
  nativeChildNotNull(call, "call");
  const details = [];
  for (const path of argumentPaths) {
    const part = tryFormatNativeBuilderToolEventArgument(platform, call, path);
    if (part !== null) {
      details.push(part);
      if (details.length === 3)
        break;
    }
  }
  return details.length === 0 ? null : details.join(", ");
}
function tryFormatNativeBuilderToolEventArgument(platform, call, path) {
  if (platform.GetCallArguments(call) === null || path == null || isBuilderWhitespace(path))
    return null;
  const segments = path.split(".").filter((segment) => segment.length !== 0);
  if (segments.length === 0)
    return null;
  const arguments_ = platform.GetCallArguments(call);
  if (arguments_ === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  const found = platform.TryGetCallArgument(arguments_, segments[0]);
  if (!found.Found || found.Value == null)
    return null;
  let element6;
  try {
    element6 = found.Value instanceof NativeJsonElement ? found.Value : platform.SerializeDefaultToElement(found.Value);
  } catch (error2) {
    if (platform.IsJsonException(error2) || platform.IsNotSupportedException(error2))
      return null;
    throw error2;
  }
  for (let at = 1; at < segments.length; at++) {
    if (element6.valueKind !== "Object")
      return null;
    const child3 = element6.tryGetProperty(segments[at]);
    if (child3 === void 0)
      return null;
    element6 = child3;
  }
  let text6;
  switch (element6.valueKind) {
    case "String":
      text6 = element6.getString();
      break;
    case "Number":
    case "True":
    case "False":
      text6 = element6.getRawText();
      break;
    case "Array":
      text6 = `${element6.getArrayLength()} items`;
      break;
    case "Object": {
      let count = 0;
      for (const _property of element6.enumerateObject())
        count++;
      text6 = `${count} fields`;
      break;
    }
    default:
      text6 = null;
  }
  if (text6 === null || isBuilderWhitespace(text6))
    return null;
  let normalized = trimBuilderWhitespace(text6.replace(/\r\n|[\r\n\f\u0085\u2028\u2029]/g, " "));
  if (normalized.length > 80)
    normalized = normalized.slice(0, 79) + "…";
  return `${segments.at(-1)}=${normalized}`;
}

// dist/runtime/native-workflow-node-layout.js
var text2 = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
var id = (node) => nativeListObject(nativeListObject(node).get("id")).getValue(nativeJsonDomTypes.string);
var sourceId = (node) => nativeListObject(nativeListObject(nativeListObject(node).get("source")).get("id")).getValue(nativeJsonDomTypes.string);
var targetId = (node) => nativeListObject(nativeListObject(nativeListObject(node).get("target")).get("id")).getValue(nativeJsonDomTypes.string);
async function arrangeNativeWorkflowGraph(graph, current, services, ensureRejectCapacity) {
  const p = services.Primitives, all = nativeListObject(graph.get("nodes")).asArray();
  const nodes = [...filterSequence(mapNativeListSequence(all, (item) => nativeListObject(item).asObject()), (node) => readNativeWorkflowNodeStencil(node) !== "SequenceFlow")], flows = [...filterSequence(mapNativeListSequence(all, (item) => nativeListObject(item).asObject()), (node) => readNativeWorkflowNodeStencil(node) === "SequenceFlow")];
  if (nodes.length === 0)
    throw new NativeChildRuntimeError("InvalidOperationException", "The workflow node graph contains no nodes.");
  const aliases = p.ToOrdinalDictionary(nativeListObject(current.State).Elements, (pair) => nativeListObject(pair[1]).Id, (pair) => pair[0], p.StringType), errors = findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes, flows, p.AsOrdinalStringReadonlyMap(aliases), services.Outcomes);
  if (errors.length > 0)
    return NativeToolExecutionResult.Reject("workflow_routing_invalid", "Workflow task outcome routing must be valid before layout.", { errors });
  const topology = new NativeWorkflowNodeLayoutFlowTopology(p, services.Outcomes), gateways = new NativeWorkflowNodeLayoutGateways(p), wrapping = new NativeWorkflowNodeLayoutWrapping(p, services.Outcomes), rejection = new NativeWorkflowNodeLayoutRejection(p, services.Outcomes), overlays = new NativeWorkflowNodeLayoutOverlays(p, services.Outcomes), gatewayRouting = new NativeWorkflowNodeLayoutGatewayRouting(p), obstacles = new NativeWorkflowNodeLayoutObstacleRouting(p), reverse = new NativeWorkflowNodeLayoutReverseRouting(p);
  const roots = [...filterSequence(nodes, (node) => readNativeWorkflowNodeStencil(node) !== "LoopBody")], byId = p.ToOrdinalDictionary(roots, id, (node) => node, p.Types.Node), rejectIds = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(flows, (flow) => topology.IsRejectEndFlow(flow, byId)), targetId)), connected = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(mapNativeListSequence(flows, (flow) => text2(flow.get("target")?.get("id") ?? null)), (value) => value !== null), (value) => value)), deferred = p.CreateOrdinalStringSet(filterSequence(mapNativeListSequence(filterSequence(roots, (node) => readNativeWorkflowNodeStencil(node) === "EndRejectEvent"), id), (identity2) => rejectIds.Contains(identity2) || !connected.Contains(identity2))), layoutNodes = [...filterSequence(roots, (node) => !deferred.Contains(id(node)))], layoutIds = p.CreateOrdinalStringSet(mapNativeListSequence(layoutNodes, id));
  const layoutFlows = [...filterSequence(flows, (flow) => {
    const source3 = text2(flow.get("source")?.get("id") ?? null), target2 = text2(flow.get("target")?.get("id") ?? null);
    return source3 !== null && target2 !== null && layoutIds.Contains(source3) && layoutIds.Contains(target2) && !topology.IsRejectEndFlow(flow, byId);
  })], feedback = topology.FindFeedbackFlows(layoutNodes, layoutFlows, byId, current);
  const retryGroups = filterSequence(p.GroupByString(filterSequence(feedback, (flow) => !topology.IsLoopFeedbackFlow(flow, byId)), sourceId, "default"), (group) => !anyNativeListSequence(flows, (flow) => sourceId(flow) === group.Key && !p.ContainsNode(feedback, flow)));
  const retry2 = p.ToOrdinalDictionary(retryGroups, (group) => group.Key, (group) => targetId(p.First(p.OrderBy(group, (flow) => nativeWorkflowLayoutAliasOf(current, byId.Get(targetId(flow))), "ordinal-string"))), p.StringType), incoming = p.ToOrdinalDictionary(layoutNodes, id, () => 0, p.Types.Int32), outgoing = p.ToOrdinalDictionary(layoutNodes, id, () => [], p.Types.StringList);
  for (const flow of layoutFlows) {
    const source3 = sourceId(flow), target2 = targetId(flow);
    if (p.ContainsNode(feedback, flow))
      continue;
    if (byId.ContainsKey(source3) && byId.ContainsKey(target2)) {
      outgoing.Get(source3).push(target2);
      incoming.Set(target2, p.AddInt32Unchecked(incoming.Get(target2), 1));
    }
  }
  const incomingStarts = [...filterSequence(layoutNodes, (node) => readNativeWorkflowNodeStencil(node) === "StartNoneEvent" && anyNativeListSequence(layoutFlows, (flow) => text2(flow.get("target")?.get("id") ?? null) === id(node)))];
  if (incomingStarts.length > 0) {
    const labels = [...p.OrderBy(mapNativeListSequence(incomingStarts, (node) => nativeWorkflowLayoutAliasOf(current, node)), (value) => value, "ordinal-string")].join("', '");
    throw new NativeChildRuntimeError("InvalidOperationException", `StartNoneEvent node(s) '${labels}' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent.`);
  }
  const level = p.ToOrdinalDictionary(layoutNodes, id, () => 0, p.Types.Int32), queue = p.CreateStringQueue(p.OrderBy(mapNativeListSequence(filterSequence(incoming, (pair) => pair[1] === 0), (pair) => pair[0]), (value) => value, "ordinal-string")), remaining = p.CloneInt32OrdinalDictionary(incoming), visited = p.CreateOrdinalStringSet();
  while (queue.Count > 0) {
    const identity2 = queue.Dequeue();
    if (!visited.Add(identity2))
      continue;
    for (const target2 of outgoing.Get(identity2)) {
      level.Set(target2, Math.max(level.Get(target2), p.AddInt32Unchecked(level.Get(identity2), 1)));
      const left = p.SubtractInt32Unchecked(remaining.Get(target2), 1);
      remaining.Set(target2, left);
      if (left === 0)
        queue.Enqueue(target2);
    }
  }
  if (visited.Count !== layoutNodes.length)
    throw new NativeChildRuntimeError("InvalidOperationException", "Workflow layout could not resolve cyclic dependencies.");
  let regions = gateways.GetStructuredGatewayRegions(layoutFlows, feedback, byId, level, retry2, current);
  const maxLevel = p.MaxInt32(p.DefaultIfEmptyInt32(level.Values), (value) => value), layerX = p.CreateInt32Dictionary(p.Types.Double);
  layerX.Set(0, 100);
  for (let index = 1; index <= maxLevel; index++) {
    const maxFanIn = p.MaxInt32(p.DefaultIfEmptyInt32(mapNativeListSequence(filterSequence(layoutNodes, (node) => level.Get(id(node)) === index), (node) => incoming.Get(id(node)))), (value) => value), expansion = Math.max(0, p.SubtractInt32Unchecked(maxFanIn, 2)) * 36;
    layerX.Set(index, layerX.Get(index - 1) + 280 + expansion);
  }
  const components = topology.GetOrderedComponents(layoutNodes, layoutFlows, current);
  let componentCenter = 400, previousSpan = 0;
  for (const component of components) {
    const maxNodes = p.MaxInt32(p.DefaultIfEmptyInt32Value(mapNativeListSequence(p.GroupByInt32(component, (node) => level.Get(id(node))), (group) => p.CountAll(group)), 1), (value) => value), span = p.SubtractInt32Unchecked(maxNodes, 1) * 180 + nativeWorkflowDefaultNodeHeight;
    if (previousSpan > 0)
      componentCenter += previousSpan / 2 + 140 + span / 2;
    for (const layer of p.OrderBy(p.GroupByInt32(component, (node) => level.Get(id(node))), (group) => group.Key, "int32")) {
      let preferredY = function(node) {
        const identity2 = id(node), predecessors = [...mapNativeListSequence(filterSequence(layoutFlows, (flow) => !p.ContainsNode(feedback, flow) && targetId(flow) === identity2), (flow) => overlays.Geometry.PositionY(byId.Get(sourceId(flow))))];
        return predecessors.length === 0 ? componentCenter : p.AverageDouble(predecessors, (value) => value);
      };
      const ordered = [...p.ThenBy(p.OrderBy(filterSequence(layer, (node) => !retry2.ContainsKey(id(node))), preferredY, "double"), (node) => nativeWorkflowLayoutAliasOf(current, node), "ordinal-string")], preferred = [...mapNativeListSequence(ordered, preferredY)], positions = [...preferred];
      for (let index = 1; index < positions.length; index++)
        positions[index] = Math.max(p.ArrayGet(positions, index), p.ArrayGet(positions, index - 1) + Math.max(180, nativeWorkflowNodeHeight(p.ArrayGet(ordered, index - 1), p) + 60));
      const offset = positions.length === 0 ? 0 : p.AverageDouble(positions, (value) => value) - p.AverageDouble(preferred, (value) => value);
      for (let index = 0; index < ordered.length; index++) {
        const node = p.ArrayGet(ordered, index), position = new NativeJsonDomObject([], void 0, p.HashContext);
        position.set("x", NativeJsonDomValue.create(layerX.Get(layer.Key), nativeJsonDomTypes.double, void 0, p.HashContext));
        position.set("y", NativeJsonDomValue.create(p.ArrayGet(positions, index) - offset, nativeJsonDomTypes.double, void 0, p.HashContext));
        node.set("position", position);
      }
    }
    previousSpan = span;
  }
  gateways.ApplyFanOutLaneAnchors(layoutFlows, feedback, byId, level, retry2, current, 180);
  const sequential = wrapping.TryApplySequentialBackbone(layoutNodes, layoutFlows, flows, feedback, byId, current);
  overlays.ApplyFeedbackLoopLanes(layoutNodes, feedback, byId, 180);
  let retryY = p.MinDouble(p.DefaultIfEmptyDouble(mapNativeListSequence(filterSequence(layoutNodes, (node) => !retry2.ContainsKey(id(node))), (node) => overlays.Geometry.PositionY(node)), 400), (value) => value) - 180;
  for (const [retryId, target2] of p.OrderBy(retry2, (pair) => nativeWorkflowLayoutAliasOf(current, byId.Get(pair[0])), "ordinal-string")) {
    const node = byId.Get(retryId), position = new NativeJsonDomObject([], void 0, p.HashContext);
    position.set("x", NativeJsonDomValue.create(nativeListObject(nativeListObject(byId.Get(target2).get("position")).get("x")).getValue(nativeJsonDomTypes.double), nativeJsonDomTypes.double, void 0, p.HashContext));
    position.set("y", NativeJsonDomValue.create(retryY, nativeJsonDomTypes.double, void 0, p.HashContext));
    node.set("position", position);
    retryY -= 180;
  }
  const corridors = sequential ? [] : p.OrderBy(filterSequence(layoutFlows, (flow) => !p.ContainsNode(feedback, flow) && !retry2.ContainsKey(targetId(flow))), corridorAlias, "ordinal-string");
  for (const flow of corridors) {
    const source3 = sourceId(flow), target2 = targetId(flow);
    if (p.SubtractInt32Unchecked(level.Get(target2), level.Get(source3)) <= 1)
      continue;
    const first = byId.Get(source3), second = byId.Get(target2), sourceY = overlays.Geometry.PositionY(first);
    if (Math.abs(sourceY - overlays.Geometry.PositionY(second)) > 1)
      continue;
    const blockers = [...p.ThenBy(p.OrderBy(filterSequence(layoutNodes, (node) => {
      const identity2 = id(node);
      return level.Get(identity2) > level.Get(source3) && level.Get(identity2) < level.Get(target2) && Math.abs(overlays.Geometry.PositionY(node) - sourceY) <= 1;
    }), (node) => level.Get(id(node)), "int32"), id, "ordinal-string")];
    if (blockers.length === 0)
      continue;
    const lane = overlays.FindAvailableLaneY(layoutNodes, blockers, sourceY, 180);
    for (const blocker of blockers)
      setNativeWorkflowNodeLayoutCoordinate(blocker, "y", () => lane);
  }
  let slots = null, merges = [];
  if (!sequential) {
    slots = wrapping.BuildWrappedLevelSlots(layoutNodes, layoutFlows, level);
    const wrappedSlots = slots;
    const downgraded = [...filterSequence(regions, (region) => !gateways.IsStructuredGatewayRegionEligibleAfterWrapping(region, level, wrappedSlots))];
    regions = [...p.ExceptGatewayRegions(regions, downgraded)];
    merges = gateways.GetStructuredGatewayMergeRegions(layoutFlows, feedback, byId, level, slots, retry2, [...concatNativeListSequence(regions, downgraded)]);
    const wrappedNodes = [...filterSequence(layoutNodes, (node) => !retry2.ContainsKey(id(node)))];
    wrapping.ApplyLayeredWrapping(wrappedNodes, level, slots);
    wrapping.AlignAndSeparateWrappedLanes(wrappedNodes, layoutFlows, feedback, level, slots, retry2, 180, regions, p.CreateOrdinalStringSet(mapNativeListSequence(merges, (region) => region.GatewayId)), p.CreateOrdinalStringSet(mapNativeListSequence(downgraded, (region) => region.JoinId)));
    gateways.AlignCrossRowGatewayMainPaths(layoutFlows, feedback, byId, level, slots, retry2);
    gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry2);
    overlays.MoveSignalBranchesToFirstRows(nodes, flows, current);
    for (let pass = 0; pass < 2; pass++) {
      wrapping.CompactWrappedRows(wrappedNodes, level, slots, 180);
      gateways.ApplyStructuredGatewayLaneAnchors(regions, layoutFlows, feedback, byId, level, slots, retry2, 180, current);
      gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry2);
    }
    gateways.CompactStructuredGatewayMergeContinuations(merges, wrappedNodes, layoutFlows, feedback, byId, level, slots, retry2);
  }
  overlays.PlaceTerminalRetryNodes(layoutNodes, retry2, byId, 180, current);
  const rejectionGroups = rejection.GetRejectEndGroups(flows, byId, current);
  if (await ensureRejectCapacity(rejectionGroups.length))
    return null;
  overlays.ExpandStraightHorizontalFlowSpacingForLabels(layoutNodes, layoutFlows, byId, level);
  overlays.ApplyLoopBodyLayout(nodes, flows, current);
  const ordinaryObstacles = overlays.CollectRoutingObstacles([...concatNativeListSequence(layoutNodes, filterSequence(nodes, (node) => readNativeWorkflowNodeStencil(node) === "LoopBody"))]), routingObstacles = overlays.CollectRoutingObstacles(nodes), visualRows = buildVisualRows(), channelFlows = rejection.ArrangeRejectEnds(nodes, flows, byId, current, rejectionGroups, visualRows), rejectionFlows = [...filterSequence(flows, (flow) => topology.IsRejectEndFlow(flow, byId))], channelEnds = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(flows, (flow) => channelFlows.Contains(id(flow))), targetId)), protectedEnds = p.CreateOrdinalStringSet(channelEnds);
  protectedEnds.UnionWith(mapNativeListSequence(filterSequence(p.GroupByString(rejectionFlows, targetId, "ordinal"), (group) => p.CountAll(p.DistinctOrdinalString(mapNativeListSequence(group, sourceId))) > 1), (group) => group.Key));
  const routeRegions = [...p.DistinctByOrdinalString(concatNativeListSequence(merges, mapNativeListSequence(regions, (region) => new NativeWorkflowStructuredGatewayMergeRegion(region.GatewayId, region.JoinId, [...p.DistinctOrdinalString(mapNativeListSequence(region.Branches, (branch) => p.LastOrDefaultString(nativeListObject(branch).Path) ?? region.GatewayId))]))), (region) => region.GatewayId)];
  routeOrdinary();
  for (let pass = 0; pass < 8; pass++) {
    if (!overlays.ResolveTerminalConnectorClearance(nodes, layoutFlows, byId, protectedEnds))
      break;
    routeOrdinary();
  }
  const adjustments = overlays.ResolvePositionConflicts(nodes, current);
  if (adjustments.length > 0)
    routeOrdinary();
  for (const flow of filterSequence(rejectionFlows, (flow2) => channelFlows.Contains(id(flow2)))) {
    const source3 = byId.Get(sourceId(flow)), target2 = byId.Get(targetId(flow)), dx = nativeWorkflowNodeCenterX(target2, p) - nativeWorkflowNodeCenterX(source3, p), dy = nativeWorkflowNodeCenterY(target2, p) - nativeWorkflowNodeCenterY(source3, p);
    if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)
      continue;
    const direction = p.SignDouble(dx), channelX = nativeWorkflowNodeCenterX(source3, p) + direction * (nativeWorkflowNodeWidth(source3, p) / 2 + 36);
    const vertices = new NativeJsonDomArray(void 0, void 0, p.HashContext), first = new NativeJsonDomObject([], void 0, p.HashContext);
    first.set("x", NativeJsonDomValue.create(channelX, nativeJsonDomTypes.double, void 0, p.HashContext));
    first.set("y", NativeJsonDomValue.create(nativeWorkflowNodeCenterY(source3, p), nativeJsonDomTypes.double, void 0, p.HashContext));
    vertices.add(first);
    const second = new NativeJsonDomObject([], void 0, p.HashContext);
    second.set("x", NativeJsonDomValue.create(channelX, nativeJsonDomTypes.double, void 0, p.HashContext));
    second.set("y", NativeJsonDomValue.create(nativeWorkflowNodeCenterY(target2, p), nativeJsonDomTypes.double, void 0, p.HashContext));
    vertices.add(second);
    flow.set("vertices", vertices);
  }
  obstacles.RouteBlockedAlignedFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
  obstacles.RouteBlockedCrossLaneFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
  return new NativeToolExecutionResult({ direction: "left-to-right", nodeCount: nodes.length, connectionCount: flows.length, resolvedPositionConflicts: adjustments });
  function corridorAlias(flow) {
    for (const [alias, reference2] of nativeListEnumerable(nativeListObject(current.State).Elements))
      if (nativeListObject(reference2).Id === id(flow))
        return alias;
    return null;
  }
  function routeOrdinary() {
    for (const flow of flows) {
      if (flow.get("pureEdge")?.getValue(nativeJsonDomTypes.boolean) === true)
        flow.remove("vertices");
      else
        flow.set("vertices", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    }
    gatewayRouting.RouteStructuredGatewayMergeFlows(routeRegions, ordinaryObstacles, layoutFlows, byId);
    gatewayRouting.RouteGatewayFanOutFlows(ordinaryObstacles, [...p.ExceptNodes(layoutFlows, feedback)], byId);
    obstacles.RouteBlockedAlignedFlows(ordinaryObstacles, layoutFlows, byId);
    obstacles.RouteBlockedCrossLaneFlows(ordinaryObstacles, layoutFlows, byId);
    reverse.RouteAlignedReverseFlows(ordinaryObstacles, layoutFlows, byId, level, retry2, current);
  }
  function buildVisualRows() {
    if (slots !== null)
      return p.ToOrdinalDictionary(layoutNodes, id, (node) => nativeListObject(slots).Get(level.Get(id(node))).Row, p.Types.Int32);
    const tops = [...p.OrderBy(p.DistinctDouble(mapNativeListSequence(layoutNodes, nativeWorkflowNodeTop)), (value) => value, "double")];
    return p.ToOrdinalDictionary(layoutNodes, id, (node) => p.ArrayFindIndexDouble(tops, (value) => Math.abs(value - nativeWorkflowNodeTop(node)) <= 1), p.Types.Int32);
  }
}
async function expandNativeWorkflowRejectEndCapacity(graph, current, services, required3, loadContract) {
  const p = services.Primitives, elements = nativeListObject(nativeListObject(graph).get("nodes")).asArray(), objects = [];
  for (const item of elements)
    if (item instanceof NativeJsonDomObject)
      objects.push(item);
  const nodes = [...filterSequence(objects, (node) => readNativeWorkflowNodeStencil(node) !== "SequenceFlow")], ends = [...p.OrderBy(filterSequence(nodes, (node) => readNativeWorkflowNodeStencil(node) === "EndRejectEvent"), (node) => nativeWorkflowLayoutAliasOf(current, node), "ordinal-string")];
  if (required3 <= ends.length || ends.length === 0)
    return null;
  const contract3 = await loadContract(), indexed = p.CloneElementReferencesOrdinal(nativeListObject(current.State).Elements), template = p.ArrayGet(ends, 0);
  let ordinal = p.AddInt32Unchecked(ends.length, 1);
  const needed = p.SubtractInt32Unchecked(required3, ends.length);
  for (let index = 0; index < needed; index++) {
    const clone = template.deepClone().asObject(), identity2 = services.GuidPrimitives.NewGuidString();
    clone.set("id", NativeJsonDomValue.create(identity2, nativeJsonDomTypes.string, void 0, p.HashContext));
    clone.set("resourceid", NativeJsonDomValue.create(identity2, nativeJsonDomTypes.string, void 0, p.HashContext));
    clone.set("incoming", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    clone.set("outgoing", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    const position = new NativeJsonDomObject([], void 0, p.HashContext);
    position.set("x", NativeJsonDomValue.create(0, nativeJsonDomTypes.int32, void 0, p.HashContext));
    position.set("y", NativeJsonDomValue.create(0, nativeJsonDomTypes.int32, void 0, p.HashContext));
    clone.set("position", position);
    const properties2 = clone.get("properties");
    if (properties2 instanceof NativeJsonDomObject)
      materializeNativeWorkflowGuidFields(properties2, contract3, true, services.GuidPrimitives);
    let alias;
    do {
      alias = "auto-reject-end-" + p.FormatInt32CurrentCulture(ordinal);
      ordinal = p.AddInt32Unchecked(ordinal, 1);
    } while (indexed.ContainsKey(alias));
    elements.add(clone);
    indexed.Add(alias, p.CreateWorkflowNodeElementReference(identity2, identity2, "EndRejectEvent", null));
  }
  return p.AsContextElementReferences(indexed);
}

// dist/runtime/standalone-workflow-layout-primitives.js
var items = (source3) => [...nativeListEnumerable(source3)];
var identity = (value) => value;
function compare(left, right) {
  if (left === right || Number.isNaN(left) && Number.isNaN(right))
    return 0;
  if (left === null || Number.isNaN(left))
    return -1;
  if (right === null || Number.isNaN(right))
    return 1;
  return left < right ? -1 : 1;
}
var Ordered = class {
  source;
  rules;
  NativeOrderedEnumerable = true;
  constructor(source3, rules) {
    this.source = source3;
    this.rules = rules;
  }
  *[Symbol.iterator]() {
    const keyed = items(this.source).map((value) => ({ value, keys: this.rules.map((rule2) => rule2.key(value)) }));
    keyed.sort((left, right) => {
      for (const [index, rule2] of this.rules.entries()) {
        const order = compare(left.keys[index], right.keys[index]);
        if (order)
          return rule2.descending ? -order : order;
      }
      return 0;
    });
    for (const entry of keyed)
      yield entry.value;
  }
};
function dictionary2(fallback, entries = [], keyOf = identity) {
  const values = /* @__PURE__ */ new Map();
  const result = {
    get Count() {
      return values.size;
    },
    get Keys() {
      return [...values.values()].map(([key2]) => key2);
    },
    get Values() {
      return [...values.values()].map(([, value]) => value);
    },
    [Symbol.iterator]: () => values.values(),
    Get(key2) {
      const entry = values.get(keyOf(key2));
      requireValue(entry, "WorkflowLayoutKeyMissing", "layout dictionary");
      return entry[1];
    },
    Set: (key2, value) => {
      values.set(keyOf(key2), [key2, value]);
    },
    Add(key2, value) {
      requireValue(!result.ContainsKey(key2), "WorkflowLayoutDuplicateKey", "layout dictionary");
      result.Set(key2, value);
    },
    ContainsKey: (key2) => values.has(keyOf(key2)),
    Remove: (key2) => values.delete(keyOf(key2)),
    TryGetValue(key2) {
      const entry = values.get(keyOf(key2));
      return { found: entry !== void 0, value: entry ? entry[1] : fallback };
    },
    GetValueOrDefault(key2, defaultValue2 = fallback) {
      const entry = values.get(keyOf(key2));
      return entry ? entry[1] : defaultValue2;
    }
  };
  for (const [key2, value] of entries)
    result.Add(key2, value);
  return result;
}
function set(source3, keyOf = identity) {
  const values = new Map([...source3 ?? []].map((value) => [keyOf(value), value]));
  return {
    get Count() {
      return values.size;
    },
    [Symbol.iterator]: () => values.values(),
    Contains: (value) => values.has(keyOf(value)),
    Add(value) {
      const key2 = keyOf(value);
      if (values.has(key2))
        return false;
      values.set(key2, value);
      return true;
    },
    Remove: (value) => values.delete(keyOf(value)),
    UnionWith(source4) {
      for (const value of nativeListEnumerable(source4))
        this.Add(value);
    }
  };
}
function type(name, is) {
  return {
    name,
    is: (value) => is(value),
    serialize: (value) => JSON.stringify(value),
    deserialize: (json25) => {
      const value = JSON.parse(json25);
      return is(value) ? value : null;
    }
  };
}
var numberType = type("Double", (value) => typeof value === "number");
var types = {
  Int32: type("Int32", Number.isInteger),
  Double: numberType,
  Boolean: type("Boolean", (value) => typeof value === "boolean"),
  Node: type("JsonObject", (value) => value instanceof NativeJsonDomObject),
  NodeArray: type("JsonObject[]", Array.isArray),
  NodeList: type("List<JsonObject>", Array.isArray),
  StringArray: type("String[]", Array.isArray),
  StringList: type("List<String>", Array.isArray),
  WrappedLevelSlot: type("WrappedLevelSlot", (value) => value instanceof NativeWorkflowWrappedLevelSlot)
};
function defaultValue(descriptor) {
  const value = descriptor.name === "Double" || descriptor.name === "Int32" ? 0 : descriptor.name === "Boolean" ? false : null;
  return value;
}
function toDictionary(source3, key2, value, descriptor) {
  return dictionary2(defaultValue(descriptor), items(source3).map((item) => [key2(item), value(item)]));
}
function groupBy(source3, key2) {
  const groups = /* @__PURE__ */ new Map();
  for (const value of nativeListEnumerable(source3)) {
    const Key = key2(value), group = groups.get(Key);
    if (group)
      group.push(value);
    else
      groups.set(Key, Object.assign([value], { Key }));
  }
  return [...groups.values()];
}
var distinct = (source3) => new Set(nativeListEnumerable(source3));
var defaultIfEmpty = (source3, fallback = 0) => {
  const values = items(source3);
  return values.length ? values : [fallback];
};
var sum = (source3, select) => items(source3).reduce((total, value) => total + select(value), 0);
var except = (source3, excluded) => {
  const seen = distinct(excluded);
  return [...distinct(source3)].filter((value) => !seen.has(value));
};
function extremum(source3, select, combine) {
  return items(source3).map(select).reduce((left, right) => combine(left, right));
}
function standaloneWorkflowLayoutPrimitives(hashContext) {
  return {
    HashContext: hashContext,
    Types: types,
    StringType: type("String", (value) => typeof value === "string"),
    ToOrdinalDictionary: toDictionary,
    ToInt32Dictionary: toDictionary,
    CreateOrdinalDictionary: (descriptor, entries) => dictionary2(defaultValue(descriptor), entries ?? []),
    CreateInt32Dictionary: (descriptor, entries) => dictionary2(defaultValue(descriptor), entries ?? []),
    CreateNodeDictionary: (descriptor) => dictionary2(defaultValue(descriptor)),
    CreateStringPairDictionary: (descriptor) => dictionary2(defaultValue(descriptor), [], JSON.stringify),
    CloneInt32OrdinalDictionary: (values) => dictionary2(0, values),
    CloneElementReferencesOrdinal: (values) => dictionary2(null, [...values ?? []].map(([key2, value]) => {
      requireValue(value, "WorkflowLayoutReferenceMissing", key2);
      return [key2, value];
    })),
    AsContextElementReferences: (values) => new Map([...values].map(([key2, value]) => [key2, value])),
    AsOrdinalStringReadonlyMap: (values) => new Map([...values].map(([key2, value]) => [key2, value])),
    CreateWorkflowNodeElementReference: (Id, ResourceId, StencilId, ContainerId) => ({ Id, ResourceId, StencilId, ContainerId }),
    CreateOrdinalStringSet: set,
    CreateObjectSet: set,
    CreateInt32Set: set,
    CreateDoublePairSet: () => set(void 0, JSON.stringify),
    CreateStringQueue(source3) {
      const values = [...source3 ?? []];
      let head = 0;
      return {
        get Count() {
          return values.length - head;
        },
        Enqueue: (value) => {
          values.push(value);
        },
        Dequeue() {
          requireValue(head < values.length, "WorkflowLayoutQueueEmpty", "layout queue");
          return values[head++];
        },
        TryDequeue: () => head < values.length ? { found: true, value: values[head++] } : { found: false, value: null }
      };
    },
    OrderBy: (source3, key2, _, descending) => new Ordered(source3, [{ key: key2, descending }]),
    ThenBy(source3, key2, _, descending) {
      requireValue(source3 instanceof Ordered, "WorkflowLayoutOrderMissing", "layout ordering");
      return new Ordered(source3.source, [...source3.rules, { key: key2, descending }]);
    },
    GroupByInt32: groupBy,
    GroupByString: groupBy,
    First(source3, predicate = () => true) {
      for (const value of nativeListEnumerable(source3))
        if (predicate(value))
          return value;
      throw new Error("Workflow layout expected an element.");
    },
    FirstOrDefault(source3, fallback, predicate = () => true) {
      for (const value of nativeListEnumerable(source3))
        if (predicate(value))
          return value;
      return fallback;
    },
    Count: (source3, predicate) => items(source3).filter(predicate).length,
    CountAll: (source3) => items(source3).length,
    DistinctByOrdinalString: (source3, key2) => groupBy(source3, key2).map((group) => group[0]),
    DistinctOrdinalString: (source3) => [...distinct(source3)].map((value) => value),
    DistinctInt32: distinct,
    DistinctDouble: distinct,
    ContainsNode: (source3, value) => items(source3).includes(value),
    ContainsOrdinalString: (source3, value) => items(source3).includes(value),
    DefaultIfEmptyInt32: defaultIfEmpty,
    DefaultIfEmptyInt32Value: defaultIfEmpty,
    DefaultIfEmptyDouble: defaultIfEmpty,
    ExceptNodes: except,
    ExceptGatewayRegions: except,
    MaxInt32: (source3, select) => extremum(source3, select, Math.max),
    MaxDouble: (source3, select) => extremum(source3, select, Math.max),
    MinDouble: (source3, select) => extremum(source3, select, Math.min),
    MinInt32: (source3, select) => extremum(source3, select, Math.min),
    MinOrdinalString: (values) => items(values).filter((value) => value !== null).sort(compare)[0] ?? null,
    SumDouble: sum,
    SumInt32: sum,
    AverageDouble(source3, select) {
      const values = items(source3);
      return sum(values, select) / values.length;
    },
    AddInt32Unchecked: (left, right) => left + right | 0,
    SubtractInt32Unchecked: (left, right) => left - right | 0,
    MultiplyInt32Unchecked: Math.imul,
    DivideInt32: (left, right) => Math.trunc(left / right),
    RoundDoubleToInt32: (value) => value - Math.floor(value) === 0.5 ? Math.round(value / 2) * 2 : Math.round(value),
    CompareDouble: compare,
    SignDouble: Math.sign,
    FormatInt32CurrentCulture: String,
    GetAlignedRouteOrientations: () => [NativeWorkflowAlignedRouteOrientation.Horizontal, NativeWorkflowAlignedRouteOrientation.Vertical],
    Int64ToDouble: Number,
    DecimalToDouble: (value) => Number(value.coefficient) * 10 ** -value.scale * (value.negative ? -1 : 1),
    Skip: (values, count) => items(values).slice(Math.max(count, 0)),
    Take: (values, count) => items(values).slice(0, Math.max(count, 0)),
    SkipLast: (values, count) => count > 0 ? items(values).slice(0, -count) : items(values),
    LastOrDefaultString: (values) => items(values).at(-1) ?? null,
    ArrayFindIndexDouble: (values, predicate) => values.findIndex(predicate),
    ArrayGet: (values, index) => values[index],
    ReadOnlyListGet: (values, index) => values[index],
    ReadOnlyListCount: (values) => values.length,
    SelectIndexed: (values, select) => items(values).map(select),
    SequenceEqualInt32(left, right) {
      const first = items(left), second = items(right);
      return first.length === second.length && first.every((value, index) => value === second[index]);
    },
    SingleNode(values) {
      const nodes = items(values);
      requireValue(nodes.length === 1, "WorkflowLayoutNodeCount", "layout nodes");
      return nodes[0];
    },
    Range: (start, count) => Array.from({ length: count }, (_, index) => start + index),
    Zip(first, second, select) {
      const right = items(second);
      return items(first).slice(0, right.length).map((value, index) => select(value, right[index]));
    }
  };
}

// dist/runtime/standalone-workflow-layout.js
async function layoutStandaloneApprovalWorkflow(body, resources, signal) {
  signal?.throwIfAborted();
  requireValue(Array.isArray(body.childshapes), "WorkflowNodeResultSchemaInvalid", "childshapes");
  assertJson(body.childshapes);
  const hashContext = new NativeJsonDomHashContext(randomBytes(8).readBigUInt64LE());
  const Primitives = standaloneWorkflowLayoutPrimitives(hashContext);
  const Outcomes = {
    RegexServices: { cultureName: "", clock: { tickCount64: () => BigInt(Math.floor(performance.now())) } },
    RegexTimeoutMilliseconds: 5e3,
    NewGuidString: randomUUID7,
    Expression: {
      HashContext: hashContext,
      InvariantTextContext: null,
      HtmlEncode: (value) => value === null ? null : workflowExpressionHtmlEncode(value),
      HtmlDecode: (value) => value === null ? null : decodeStandaloneWorkflowHtml(value),
      Substring: (value, start, length) => value.slice(start, start + length),
      ConvertToInt32FromBase: (value, base3) => Number.parseInt(value, base3),
      FormatCurrentCultureInt64: String
    },
    ToDictionaryOrdinal: (source3, select) => new Map([...source3].map((node) => [select(node), node])),
    GetValueOrDefault: (source3, key2, fallback) => key2 === null ? fallback : source3?.get(key2) ?? fallback
  };
  const graph = NativeJsonDomNode.parse(JSON.stringify({ nodes: body.childshapes }), void 0, {}, hashContext).asObject();
  let elements = new Map(workflowGraphElements(body.childshapes).map((node) => [node.id, { Id: node.id, ResourceId: node.resourceid, StencilId: node.stencil.id, ContainerId: null }]));
  for (; ; ) {
    signal?.throwIfAborted();
    const current = { State: { Elements: elements } };
    const result = await arrangeNativeWorkflowGraph(graph, current, { Primitives, Outcomes }, async (required3) => {
      const expanded = await expandNativeWorkflowRejectEndCapacity(graph, current, { Primitives, GuidPrimitives: Outcomes }, required3, async () => {
        const schema = requireFixedResource(resources, "schemas/workflow/node/EndRejectEvent/schema.json", "Schema");
        return readNativeWorkflowNodeBuildContract(schema.content, "EndRejectEvent", {
          HashContext: hashContext,
          TrimStart: (value) => value.trimStart(),
          TryParseInvariantDecimalNumber: (value) => tryReadNativeJsonDecimal(trimBuilderWhitespace(value)) ?? null,
          TryParseInvariantInt32Integer: (value) => {
            const text6 = trimBuilderWhitespace(value), number = Number(text6);
            return /^[+-]?\d+$/u.test(text6) && number >= -2147483648 && number <= 2147483647 ? number : null;
          },
          TryParseBoolean: (value) => {
            const text6 = trimBuilderWhitespace(value).toLowerCase();
            return text6 === "true" ? true : text6 === "false" ? false : null;
          }
        });
      });
      if (expanded === null)
        return false;
      elements = expanded;
      return true;
    });
    if (result === null)
      continue;
    requireValue(result.Status === NativeToolExecutionStatus.Completed, "WorkflowNodeValidationFailed", JSON.stringify(result.Content));
    signal?.throwIfAborted();
    const { nodes } = JSON.parse(graph.toJsonString());
    normalizeWorkflowAgentInputs(nodes, resources);
    return { ...body, childshapes: nodes };
  }
}

// dist/runtime/native-workflow.js
deepFreeze(native_workflow_generated_default);
function graphLayoutInputs(nodes) {
  return nodes.map(({ id: id2, stencil, source: source3, target: target2, children, bodyRef, position, vertices, size }) => [
    id2,
    stencil.id,
    source3 ?? null,
    target2 ?? null,
    bodyRef ?? null,
    position ?? null,
    vertices ?? null,
    size ?? null,
    graphLayoutInputs(children ?? [])
  ]);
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
  const schema = (path) => requireFixedResource(resources, path, "Schema");
  const validator = new WorkflowFormulaValidator({
    resultSchema: schema("agents/workflow-agent/formula-agent/schemas/result.schema.json"),
    catalog: schema("schemas/workflow/formula/schema.json"),
    functionIndex: schema("schemas/workflow/function/index.json"),
    functionSchemas: resources.filter((resource) => /^schemas\/workflow\/function\/[^/]+\/schema\.json$/.test(resource.relativePath))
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
    const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(input2));
    const fixedReads = deepFreeze(structuredClone(reads)), actor = workflowPrincipalFromReads(fixedReads, fixed.target);
    requireValue(fixed.finalizedContext === void 0, "WorkflowNodeContextCapabilityRequired", "generated.finalizedContext");
    requireValue(fixed.definitionJson, "WorkflowDefinitionRequired", "definitionJson");
    if (standalone)
      requireValue(this.standaloneCreate && !nodeContextRef, "WorkflowStandaloneCreateUnavailable", "release/nodeSource");
    else
      requireValue(nodeContextRef, "WorkflowDependencyIncomplete", "WorkflowNodeAgent.originalRun");
    const source3 = await this.preparationStage("read", async () => {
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
    const definitionJson = standalone ? await this.preparationStage("build", () => layoutStandaloneApprovalWorkflow(fixed.definitionJson, source3.resources, signal)) : fixed.definitionJson;
    return this.preparationStage("validate", async () => {
      const capability2 = standalone ? finalizeStandaloneWorkflowNodes(this.standaloneIdentity(fixed.target, actor), definitionJson, source3, standalone.emailExpressions) : await captureWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity(nodeContextRef, fixed.target, actor), signal);
      if (standalone)
        validateStandaloneWorkflowListMappings(definitionJson, fixedReads.listMetadata ?? []);
      this.bindNodeContext(capability2, fixed.target, definitionJson.childshapes, source3);
      const candidate3 = prepareApprovalWorkflow({
        ...fixed,
        definitionJson,
        principal: actor,
        resources: source3.resources,
        finalizedContext: workflowNodeFinalizedContext(capability2)
      }, workflowNodeRunValidation(capability2, this.dependencies.finalizedValidation));
      signal?.throwIfAborted();
      return this.snapshot(candidate3, actor, source3, capability2);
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
    const binding = source3.builderBindings?.find((value) => value.agentType === "WorkflowNodeAgent");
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
export { NativeFieldsAdapter, completeFormResources, NativeFormAdapter, NativeWorkflowAdapter, notificationDelivery, nativeChildConfigurationError, nativeChildNotNull, nativeChildArgument, nativeChildRequired, NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, appendNativeContextFrames, nativeExecutionStateError, createNativeContextFrame, replaceOrAppendNativeContextFrame, appendNativeContextFrame, NativeToolExecutionResult, withNativeWorkflowConnectionEndpoints, NativeDesignerClientToolInvocation, designerReceiptHash, NativeTaskRuntimeStateAccessor, NativeAIBuilderTool, notificationAuthorityFromPublication, initializeCurrentWorkflowDefinition, evaluateCurrentWorkflowFormula, NativeNotificationAdapter, NotificationBaselineReader };
