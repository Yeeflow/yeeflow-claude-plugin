import "./main-part10-form-resources.js";
import { checkIdentity, asJson3, requireListTarget, same26, currentAttempt, fixRequest, connectionOf, interruptedSubmission } from "./main-part6.js";
import { requireValue, isNativeHost, deepFreeze, sha256, exact, object, isFieldWriteAcknowledgement, text, prepareCompleteForm, prepareForm, matchesMcpEndpoint, prepareStandardListDefaultForm, prepareCompleteFormUpdate, prepareFormFieldInsertion, prepareFormDisplay, registeredTool, int64 } from "./main-part0.js";
import { isAtomicNativeConnection, restoreResourceSnapshot } from "./main-part4.js";
import { basicListPlanHash, requireListOperation, ListCoordinator, NativeFieldsAdapter, formValidationFields, resolveStandardListDefaultFields, planStandardListDefaults, assertStandardListDefaultForm, readUnboundListFormDisplay } from "./main-part8.js";
import { native_form_generated_default, parseMcpBody, decodeUatLayoutMetadataRead, decodeFormUpdateLayout, encodeFormUpdate, encodeForm, encodeFormDisplay, validateFormWire, decodeUatMetadataReadV2 } from "./main-part1.js";
import { LocalStepStore } from "./main-part7.js";
import { completeFormResources } from "./main-part10-form-resources.js";
import { resourceDigest, contentHash, decodeNumericReceipt, validateReceipt, validateResult } from "./main-part2.js";
import { addSubmitConfirmation } from "./main-part9-form-submit-confirmation.js";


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
      requireValue(!index.Items.some(function(v) {
        const item = object(v, "item");
        return item.ObjectID === target2.objectId;
      }), "DedicatedFormAlreadyExists", "ObjectIndex");
    let layout;
    if (this.operation === "form-update") {
      requireValue(index.Items.filter(function(v) {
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
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    });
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
    requireValue(new Set(fields.map(function(f) {
      return f.field.FieldID;
    })).size === fields.length, "AmbiguousConfirmedFields", "fields");
    return fields;
  }
  verifyFields(fields, decoded) {
    for (const confirmed2 of fields) {
      const matches = decoded.definitions.filter(function(value) {
        return value.Definition.FieldID === confirmed2.field.FieldID;
      });
      requireValue(matches.length === 1, "ConfirmedFieldMetadataMismatch", "Fields");
      const observed = object(matches[0].Definition, "field"), expected = confirmed2.field;
      for (const key of ["FieldName", "InternalName", "Type", "FieldType", "DisplayName", "ListID", "IsSystem", "IsUnique", "Status"])
        requireValue(observed[key] === expected[key], "ConfirmedFieldMetadataMismatch", key);
      requireValue(typeof observed.Rules === "string" && same26(JSON.parse(observed.Rules), expected.Rules), "ConfirmedFieldMetadataMismatch", "Rules");
    }
  }
  async prepareContext(store, revision2, stepKey, attempt, reads, sources) {
    reads = deepFreeze(structuredClone(reads));
    sources = deepFreeze(structuredClone(sources));
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), action = step && currentAttempt(step).readAction;
    requireValue(same26(run.identity, this.identity) && run.revision === revision2 && step && action && currentAttempt(step).attempt === attempt && same26(action.snapshots, sources.map(function(s) {
      return s.ref;
    })) && sources.length === 1, "ReadPreparationBindingMismatch", "reads");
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
      requireValue(!index.Items.some(function(raw2) {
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
    requireValue(!index.Items.some(function(raw2) {
      const item = object(raw2, "item");
      return item.Kind === "Form" && String(item.Title).trim().toLowerCase() === title.toLowerCase();
    }), "DedicatedFormAlreadyExists", "title");
    const byId = new Map(formValidationFields(decoded).map(function(field) {
      return [String(field.FieldID), field];
    }));
    const walk = function(raw2) {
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
    const initializing = child3 && ctx.run.steps.find(function(s) {
      return s.definition.stepKey === "default-form";
    })?.definition.operation === "Create";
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
    const run = await store.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === stepKey;
    }), current = step && currentAttempt(step), request = current?.prepared?.request;
    requireValue(same26(run.identity, this.identity) && step && current?.attempt === attempt && request && same26(request.binding, this.binding), "MissingFixedRequest", "request");
    const contexts = request.candidate.input.resources.filter(function(r) {
      return r.relativePath === contextPath;
    });
    requireValue(contexts.length === 1, "ReadPreparationBindingMismatch", "context");
    const context2 = object(JSON.parse(contexts[0].content), "context");
    const resources = request.candidate.input.resources.filter(function(r) {
      return r.relativePath !== contextPath;
    });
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
        if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === kind && receipt.ObjectIds.every(function(id2) {
          return ids.includes(id2);
        }))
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
      requireValue(["add", "edit", "view"].every(function(key) {
        return observed2[key] === expected2[key];
      }), "FormDisplayReadbackMismatch", "LayoutView");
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
export { NativeFormAdapter };
