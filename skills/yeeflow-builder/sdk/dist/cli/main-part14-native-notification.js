import "./main-part13-notification-delivery.js";
import { currentCliResourceSource, restoreResourceSnapshot } from "./main-part4.js";
import { checkIdentity, native_notification_generated_default, asJson3, requireListTarget, currentAttempt, same26, fixRequest, connectionOf, interruptedSubmission } from "./main-part6.js";
import { requireValue, isNativeHost, matchesMcpEndpoint, deepFreeze, exact, text, sha256, object, int64, notificationSamplePath, notificationDateFields, prepareNotification, prepareNotificationUpdate, registeredTool } from "./main-part0.js";
import { basicListPlanHash, requireListOperation, ListCoordinator, NativeFieldsAdapter, formValidationFields } from "./main-part8.js";
import { parseMcpBody, decodeUatMetadataReadV2, encodeNotification, validateFormWire } from "./main-part1.js";
import { LocalStepStore } from "./main-part7.js";
import { LocalResourceCatalog, resourceDigest, contentHash, decodeStatusReceipt, validateReceipt, validateResult } from "./main-part2.js";
import { openCurrentResourceAuthority } from "./main-part3.js";
import { notificationDelivery } from "./main-part13-notification-delivery.js";
import { NotificationBaselineReader } from "./main-part12-notification-baseline-read.js";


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
      requireValue(!index.Items.some(function(v) {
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
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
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
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), action = step && currentAttempt(step).readAction;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && step && action && currentAttempt(step).attempt === attempt && sources.length === 1 && same26(action.snapshots, sources.map(function(s) {
      return s.ref;
    })), "ReadPreparationBindingMismatch", "reads");
    const verified = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
    const source3 = sources[0], snapshot = await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    const catalog = new LocalResourceCatalog({ releaseDirectory: source3.releaseDirectory, lock: snapshot.ref.release });
    const authority = await openCurrentResourceAuthority(catalog), { allowedScopes } = await snapshot.resolveInstruction();
    for (const path of ["schemas/datalist/notification/schema.json", notificationSamplePath(triggerType)]) {
      const { relativePath, content, contentHash: contentHash2, kind } = await authority.read(path, allowedScopes);
      resources.push({ relativePath, content, contentHash: contentHash2, kind });
    }
    return { step, resources, ...verified, dateFields: notificationDateFields(verified.decoded.definitions.map(function({ Definition }) {
      return { InternalName: Definition.InternalName, Type: Definition.Type };
    })) };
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
    return { run, prepared: prepared2, fixedRequest: request, proof: "HardValidatedFixedRequest" };
  }
  async prepare(store, revision2, stepKey, attempt, reads, sources, input2) {
    requireValue(this.operation === "create" && !this.listPlan, "AdapterBindingMismatch", "operation");
    exact(input2, ["conditionIds"], ["fieldSource", ...creationOptions], "input");
    const ctx = await this.context(store, revision2, stepKey, attempt, reads, sources, input2.triggerType), fields = await this.fields(input2.fieldSource);
    for (const f of fields) {
      const matches = ctx.decoded.definitions.filter(function(w) {
        return w.Definition.FieldID === f.field.FieldID;
      });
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
    requireValue(!index.Items.some(function(raw2) {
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
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && step && current?.attempt === attempt && request && same26(request.binding, this.binding) && request.candidate.input.objectKind === "Notification", "MissingFixedRequest", "request");
    const contexts = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === contextPath2;
    });
    requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
    const context2 = object(JSON.parse(contexts[0].content), "context");
    if (this.listPlan) {
      requireValue(context2.listPlanHash === basicListPlanHash(this.listPlan), "ListPlanBindingMismatch", "context");
      const coordinator = new ListCoordinator(store, this.identity, this.listPlan), child3 = await coordinator.childContext(run.revision, stepKey, attempt, "Restore");
      const input2 = context2.input, originalScope = await coordinator.notificationScope(), scope2 = { ...originalScope, title: input2.title ?? originalScope.title };
      requireValue(same26(child3.fields.fields, context2.fields) && same26(scope2, context2.scope), "FieldSourceMismatch", "fields");
      const resources = request.candidate.input.resources.filter(function(r) {
        return r.relativePath !== contextPath2;
      });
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
export { notificationAuthorityFromPublication, NativeNotificationAdapter };
