import { isFieldWriteAcknowledgement } from '../contracts/form.js';
import { addSubmitConfirmation } from './form-submit-confirmation.js';
import { registeredTool } from '../contracts/tool-names.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import pins from '../contracts/native-form.generated.js';
import { requireListOperation } from './list-operation-contract.js';
import { prepareForm, prepareStandardListDefaultForm, prepareCompleteForm, prepareCompleteFormUpdate, prepareFormFieldInsertion, prepareFormDisplay } from '../core/index.js';
import { decodeFormUpdateLayout, encodeFormUpdate, decodeUatLayoutMetadataRead, decodeUatMetadataReadV2, encodeForm, encodeFormDisplay, validateFormWire, parseMcpBody } from '../adapters/index.js';
import { contentHash, fixRequest, interruptedSubmission, validateReceipt, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { resourceDigest } from './resource-release.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { asJson, checkIdentity, currentAttempt, same, connectionOf } from './step-record.js';
import { LocalStepStore } from './local-step-store.js';
import { NativeFieldsAdapter } from './native-fields.js';
import { basicListPlanHash, ListCoordinator, readUnboundListFormDisplay } from './list-coordinator.js';
import { formValidationFields } from './form-validation-metadata.js';
import { completeFormResources } from './form-resources.js';
import { assertStandardListDefaultForm, planStandardListDefaults, resolveStandardListDefaultFields } from './standard-list-defaults.js';
const contextPath = 'defaults/datalist/form/fixed-read.json';
/** Finite native Form/Create and ListInfo display Update; no authentication or networking here. */
export class NativeFormAdapter {
    operation;
    logger;
    identity;
    binding;
    listPlan;
    constructor(identity, operation, logger, listPlan) {
        this.operation = operation;
        this.logger = logger;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && isAtomicNativeConnection(identity)
            && ['form', 'display', 'form-update'].includes(operation), 'AdapterBindingMismatch', 'identity');
        this.identity = deepFreeze(structuredClone(identity));
        if (listPlan) {
            requireValue(identity.planHash === basicListPlanHash(listPlan), 'ListPlanBindingMismatch', 'listPlan');
            this.listPlan = deepFreeze(structuredClone(listPlan));
        }
        const toolName = operation === 'display' ? 'appbuilder_list_write' : 'appbuilder_list_object_write';
        this.binding = deepFreeze({ host: identity.host, environment: identity.environment, objectId: operation === 'display' ? 'list.form-display' : 'list.form',
            operation: operation === 'form' ? 'create' : 'update', toolName, contractHash: sha256(pins.tools[toolName].declarationHash), adapterBinding: pins.adapterBinding });
    }
    capabilities() {
        return { nativeHostHandoff: true, automaticReadback: false, automaticReplay: false, rollback: false,
            fullDefinitionEquivalence: false, recordSubmissionProven: false };
    }
    verifyReads(reads, target) {
        exact(reads, ['contract', 'metadata', ...(this.operation === 'form-update' ? ['layout'] : [])], [], 'reads');
        requireListOperation(parseMcpBody(reads.contract), this.operation === 'display' ? 'List' : 'Form', this.operation === 'form' ? 'Create' : 'Update');
        const response = object(parseMcpBody(reads.metadata), 'metadata');
        requireValue(response.Status === 0, 'MetadataUnavailable', 'Status');
        requireValue(target.listType === 1 || target.listType === 16, 'FormOutsideScope', 'target/listType');
        const decoded = decodeUatLayoutMetadataRead(response.Data, { ...target, listType: target.listType }), raw = object(decoded.wire, 'metadata');
        requireValue(!decoded.readOnly, 'ReadOnlyDefinition', 'metadata');
        const index = object(raw.ObjectIndex, 'ObjectIndex');
        requireValue(Array.isArray(index.Items), 'IncompleteObjectIndex', 'Items');
        if (this.operation === 'form')
            requireValue(!index.Items.some(v => {
                const item = object(v, 'item');
                return item.ObjectID === target.objectId;
            }), 'DedicatedFormAlreadyExists', 'ObjectIndex');
        let layout;
        if (this.operation === 'form-update') {
            requireValue(index.Items.filter(v => { const item = object(v, 'item'); return item.Kind === 'Form' && item.Type === 1 && item.ObjectID === target.objectId; }).length === 1, 'DefaultIdentityUnavailable', 'ObjectIndex');
            const body = object(parseMcpBody(reads.layout), 'layout');
            requireValue(body.Status === 0, 'FormReadUnavailable', 'Status');
            layout = decodeFormUpdateLayout(object(body.Data, 'layout.Data').Layout, target);
        }
        return { decoded, raw, layout };
    }
    async bindReads(store, revision, stepKey, attempt, reads, sources) {
        asJson({ reads, sources });
        const fixed = deepFreeze(structuredClone({ reads, sources }));
        if (this.listPlan)
            await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision, stepKey, attempt);
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        if (this.operation === 'form-update')
            requireValue(this.listPlan || !step.definition.identitySource, 'ListPlanRequired', stepKey);
        this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
        return store.bindFormReads(this.identity, revision, stepKey, attempt, this.binding, fixed.sources);
    }
    async fields(source) {
        exact(source, ['directory', 'identity', 'stepKey', 'attempt', 'references'], [], 'fieldSource');
        requireValue(source.identity.environment === this.identity.environment && source.identity.endpoint === this.identity.endpoint
            && source.identity.connectionIdentity === this.identity.connectionIdentity && Array.isArray(source.references), 'FieldSourceMismatch', 'fieldSource');
        const store = await LocalStepStore.open({ directory: source.directory }), adapter = new NativeFieldsAdapter(source.identity);
        const fields = [];
        for (const reference of source.references) {
            const confirmed = await adapter.confirmedField(store, source.stepKey, source.attempt, reference);
            requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === 'HardValidatedFixedRequest'
                && confirmed.isFilterMapping === 'unavailable' && confirmed.runId === source.identity.runId && confirmed.actionRef.length > 0, 'FieldSourceMismatch', 'proof');
            fields.push({ ...confirmed, proof: 'WriteAcknowledged', definitionProof: 'HardValidatedFixedRequest', isFilterMapping: 'unavailable' });
        }
        requireValue(new Set(fields.map(f => f.field.FieldID)).size === fields.length, 'AmbiguousConfirmedFields', 'fields');
        return fields;
    }
    verifyFields(fields, decoded) {
        for (const confirmed of fields) {
            const matches = decoded.definitions.filter(value => value.Definition.FieldID === confirmed.field.FieldID);
            requireValue(matches.length === 1, 'ConfirmedFieldMetadataMismatch', 'Fields');
            const observed = object(matches[0].Definition, 'field'), expected = confirmed.field;
            for (const key of ['FieldName', 'InternalName', 'Type', 'FieldType', 'DisplayName', 'ListID', 'IsSystem', 'IsUnique', 'Status'])
                requireValue(observed[key] === expected[key], 'ConfirmedFieldMetadataMismatch', key);
            requireValue(typeof observed.Rules === 'string' && same(JSON.parse(observed.Rules), expected.Rules), 'ConfirmedFieldMetadataMismatch', 'Rules');
        }
    }
    async prepareContext(store, revision, stepKey, attempt, reads, sources) {
        reads = deepFreeze(structuredClone(reads));
        sources = deepFreeze(structuredClone(sources));
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
        requireValue(same(run.identity, this.identity) && run.revision === revision && step && action && currentAttempt(step).attempt === attempt
            && same(action.snapshots, sources.map(s => s.ref)) && sources.length === 1, 'ReadPreparationBindingMismatch', 'reads');
        const verified = this.verifyReads(reads, requireListTarget(step.definition.target)), source = sources[0], resources = [];
        const snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const complete = this.operation !== 'display';
        if (complete)
            resources.push(...await completeFormResources(source, snapshot, false, requireListTarget(step.definition.target).listType));
        return { run, step, reads, sources, resources, ...verified };
    }
    async savePrepared(store, revision, stepKey, attempt, sources, prepared, context, baselineWire) {
        const content = JSON.stringify(context), resources = [...prepared.candidate.input.resources,
            { relativePath: contextPath, content, contentHash: resourceDigest(content), kind: 'Default' }];
        let domain = { ...prepared.candidate, input: { ...prepared.candidate.input, resources } };
        if (domain.input.baseline)
            domain = { ...domain, baselineEvidence: { source: 'McpRead', contentHash: contentHash(asJson(domain.input.baseline)), complete: true } };
        const args = domain.input.objectKind === 'Form' ? this.operation === 'form-update'
            ? encodeFormUpdate(decodeFormUpdateLayout(baselineWire, requireListTarget(domain.input.target)), domain.input.definition)
            : encodeForm(domain.input.definition, requireListTarget(domain.input.target))
            : encodeFormDisplay(domain.input.definition, requireListTarget(domain.input.target));
        const schema = this.operation === 'display' ? pins.listOperation.InputSchema : pins.formOperation.InputSchema;
        validateFormWire(args, schema);
        const request = fixRequest({ candidate: domain, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(domain)), encodedArgumentsHash: contentHash(args), schemaHash: contentHash(asJson(schema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: domain.input.changedPaths } });
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
        this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'HardValidated',
            context: { requestId: stepKey, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: domain.input.objectKind },
            details: { changedPathCount: domain.input.changedPaths.length, automaticReadback: false } });
        return { run, prepared, fixedRequest: request };
    }
    async prepare(store, revision, stepKey, attempt, reads, sources, input) {
        input = deepFreeze(structuredClone(input));
        requireValue(this.operation === 'form', 'AdapterBindingMismatch', 'operation');
        exact(input, 'definition' in input ? ['definition', 'fieldSource'] : ['title', 'controlIds', 'fieldSource'], 'definition' in input ? [] : ['fieldControlIds'], 'input');
        const title = 'definition' in input ? input.definition.Title : input.title;
        text(title, 'title');
        const ctx = await this.prepareContext(store, revision, stepKey, attempt, reads, sources), fields = await this.fields(input.fieldSource);
        if (ctx.step.definition.operation === 'Create') {
            const index = object(object(ctx.decoded.wire, 'metadata').ObjectIndex, 'ObjectIndex');
            requireValue(!index.Items.some(raw => { const item = object(raw, 'item'); return item.Kind === 'Form' && String(item.Title).trim().toLowerCase() === title.trim().toLowerCase(); }), 'DedicatedFormAlreadyExists', 'title');
        }
        this.verifyFields(fields, ctx.decoded);
        const prepared = 'definition' in input
            ? prepareCompleteForm(requireListTarget(ctx.step.definition.target), input.definition, fields, ctx.resources, formValidationFields(ctx.decoded))
            : prepareForm({ target: requireListTarget(ctx.step.definition.target), title: input.title, controlIds: input.controlIds, ...(input.fieldControlIds ? { fieldControlIds: input.fieldControlIds } : {}), fields, resources: ctx.resources, trustedValidationFields: formValidationFields(ctx.decoded) });
        return this.savePrepared(store, revision, stepKey, attempt, ctx.sources, prepared, { input, fields, reads: ctx.reads });
    }
    async prepareExistingFields(store, revision, stepKey, attempt, reads, sources, input) {
        requireValue(this.operation === 'form' && matchesMcpEndpoint(this.identity) && !this.listPlan, 'StandaloneFormCreateOutsideScope', stepKey);
        const fixed = deepFreeze(structuredClone(asJson(input)));
        const ctx = await this.prepareContext(store, revision, stepKey, attempt, reads, sources);
        requireValue(!ctx.step.definition.identitySource && ctx.step.definition.operation === 'Create', 'StandaloneFormCreateOutsideScope', stepKey);
        const prepared = this.buildExistingFieldsForm(requireListTarget(ctx.step.definition.target), fixed, ctx.decoded, ctx.resources);
        return this.savePrepared(store, revision, stepKey, attempt, ctx.sources, prepared, {
            input: fixed, existingFields: true, fields: [], reads: ctx.reads
        });
    }
    buildExistingFieldsForm(target, input, decoded, resources) {
        exact(input, ['definition'], [], 'input');
        const title = text(input.definition.Title, 'title').trim(), index = object(object(decoded.wire, 'metadata').ObjectIndex, 'ObjectIndex');
        requireValue(title.length > 0 && Array.isArray(index.Items) && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'StandaloneFormCreateOutsideScope', 'title/ObjectIndex');
        requireValue(!index.Items.some(raw => { const item = object(raw, 'item'); return item.Kind === 'Form' && String(item.Title).trim().toLowerCase() === title.toLowerCase(); }), 'DedicatedFormAlreadyExists', 'title');
        const byId = new Map(formValidationFields(decoded).map(field => [String(field.FieldID), field]));
        const walk = (raw) => {
            const control = object(raw, 'control');
            if (control.fieldID !== undefined && control.binding !== undefined) {
                const field = typeof control.fieldID === 'string' ? byId.get(control.fieldID) : undefined;
                requireValue(field?.FieldName === control.binding, 'StandaloneFormFieldBindingMismatch', 'fieldID/binding');
            }
            if (Array.isArray(control.children))
                control.children.forEach(walk);
        };
        walk(input.definition.LayoutView);
        return prepareCompleteForm(target, input.definition, [], resources, [...byId.values()]);
    }
    /** Create only a planned absent Form, using this List's own receipt-confirmed fields. */
    async prepareListCreate(store, revision, stepKey, attempt, reads, sources, input) {
        requireValue(this.operation === 'form' && this.listPlan, 'AdapterBindingMismatch', 'operation');
        asJson({ reads, sources, input });
        const fixed = deepFreeze(structuredClone({ reads, sources, input }));
        exact(fixed.input, 'definition' in fixed.input ? ['definition'] : ['title', 'controlIds'], 'definition' in fixed.input ? [] : ['fieldControlIds', 'standardDefaults'], 'input');
        const child = await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision, stepKey, attempt);
        requireValue(child.objectKind === 'Form' && child.operation === 'Create', 'ListChildOutsideScope', stepKey);
        const ctx = await this.prepareContext(store, revision, stepKey, attempt, fixed.reads, fixed.sources), fields = child.fields.fields;
        this.verifyFields(fields, ctx.decoded);
        const prepared = this.buildListCreate(child.target, fixed.input, fields, ctx.resources, ctx.decoded);
        return this.savePrepared(store, revision, stepKey, attempt, fixed.sources, prepared, { input: fixed.input, fields, reads: fixed.reads, listPlanHash: basicListPlanHash(this.listPlan) });
    }
    buildListCreate(target, input, fields, resources, decoded) {
        const trustedValidationFields = formValidationFields(decoded);
        if ('definition' in input)
            return prepareCompleteForm(target, input.definition, fields, resources, trustedValidationFields);
        const { standardDefaults, ...formInput } = input;
        if (standardDefaults === undefined)
            return prepareForm({ target, ...formInput, fields: [...fields], resources, trustedValidationFields });
        requireValue(standardDefaults === true && this.listPlan, 'ListChildOutsideScope', 'standardDefaults');
        const resolved = resolveStandardListDefaultFields(planStandardListDefaults(this.listPlan), decodeUatMetadataReadV2(decoded.wire, target));
        const prepared = prepareStandardListDefaultForm({ target, ...formInput, fields: resolved.form, resources, trustedValidationFields });
        assertStandardListDefaultForm(resolved, prepared.definition);
        return prepared;
    }
    async prepareUpdate(store, revision, stepKey, attempt, reads, sources, input) {
        requireValue(this.operation === 'form-update', 'AdapterBindingMismatch', 'operation');
        asJson({ reads, sources, input });
        const fixed = deepFreeze(structuredClone({ reads, sources, input }));
        const child = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision, stepKey, attempt) : undefined;
        const ctx = await this.prepareContext(store, revision, stepKey, attempt, fixed.reads, fixed.sources);
        requireValue(ctx.step.definition.objectKind === 'Form' && ctx.step.definition.operation === 'Update' && ctx.layout, 'FormUpdateOutsideScope', stepKey);
        requireValue(child ? child.objectKind === 'Form' && child.operation === 'Update' : !ctx.step.definition.identitySource, 'ListChildOutsideScope', stepKey);
        const fields = child?.fields?.fields ?? [];
        const prepared = this.buildUpdate(ctx.layout, fixed.input, fields, ctx.resources, formValidationFields(ctx.decoded));
        return this.savePrepared(store, revision, stepKey, attempt, fixed.sources, prepared, { input: fixed.input, fields, reads: fixed.reads, baselineWire: ctx.layout.wire,
            ...(this.listPlan ? { listPlanHash: basicListPlanHash(this.listPlan) } : {}) }, ctx.layout.wire);
    }
    buildUpdate(layout, input, fields, resources, trustedValidationFields) {
        if ('submitConfirmation' in input) {
            exact(input, ['submitConfirmation'], [], 'input');
            requireValue(layout.target.listType === 1, 'UnsupportedSubmitConfirmation', 'listType');
            input = addSubmitConfirmation(layout.definition, input.submitConfirmation);
        }
        if ('definition' in input) {
            exact(input, ['definition', 'changedPaths'], [], 'input');
            const { definition, changedPaths } = input;
            return { candidate: prepareCompleteFormUpdate(layout.target, layout.definition, definition, fields, changedPaths, resources, trustedValidationFields), definition };
        }
        requireValue(this.listPlan, 'ListPlanRequired', 'fieldInsertion');
        exact(input, ['contentControlId', 'controlIds'], ['fieldControlIds'], 'input');
        return prepareFormFieldInsertion({ target: layout.target, baseline: layout.definition, fields, resources, trustedValidationFields, ...input });
    }
    async prepareDisplay(store, revision, stepKey, attempt, reads, sources, formStepKey, formAttempt) {
        requireValue(this.operation === 'display', 'AdapterBindingMismatch', 'operation');
        asJson({ reads, sources });
        const fixed = deepFreeze(structuredClone({ reads, sources }));
        const child = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision, stepKey, attempt) : undefined;
        const ctx = await this.prepareContext(store, revision, stepKey, attempt, fixed.reads, fixed.sources);
        requireValue(child ? child.form?.stepKey === formStepKey : ctx.step.definition.dependencyStepKeys.includes(formStepKey), 'MissingFormDependency', 'step');
        const form = child?.form ?? await new NativeFormAdapter(this.identity, 'form').confirmedForm(store, formStepKey, formAttempt);
        requireValue(form.stepKey === formStepKey && form.attempt === formAttempt, 'FormNotReceiptConfirmed', 'form');
        const initializing = child && ctx.run.steps.find(s => s.definition.stepKey === 'default-form')?.definition.operation === 'Create';
        const target = requireListTarget(ctx.step.definition.target);
        requireValue(target.listType === 1 || target.listType === 16, 'FormOutsideScope', 'target/listType');
        const unboundDocument = target.listType === 16 && ctx.raw.LayoutView === null;
        requireValue(initializing || unboundDocument || typeof ctx.raw.LayoutView === 'string', 'IncompleteDisplayBaseline', 'LayoutView');
        const layoutView = initializing || unboundDocument ? readUnboundListFormDisplay(ctx.raw.LayoutView) : JSON.parse(ctx.raw.LayoutView);
        const baseline = { ListID: target.listId, Type: target.listType, LayoutView: layoutView };
        const prepared = prepareFormDisplay({ target: requireListTarget(ctx.step.definition.target), baseline, form, resources: ctx.resources });
        return this.savePrepared(store, revision, stepKey, attempt, fixed.sources, prepared, { formStepKey, formAttempt, baseline, form,
            ...(this.listPlan ? { listPlanHash: basicListPlanHash(this.listPlan) } : {}) });
    }
    async fixed(store, stepKey, attempt) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
        requireValue(same(run.identity, this.identity) && step && current?.attempt === attempt && request && same(request.binding, this.binding), 'MissingFixedRequest', 'request');
        const contexts = request.candidate.input.resources.filter(r => r.relativePath === contextPath);
        requireValue(contexts.length === 1, 'ReadPreparationBindingMismatch', 'context');
        const context = object(JSON.parse(contexts[0].content), 'context');
        const resources = request.candidate.input.resources.filter(r => r.relativePath !== contextPath);
        const verified = this.operation === 'display' || context.reads === undefined ? undefined
            : this.verifyReads(context.reads, requireListTarget(step.definition.target));
        const trustedValidationFields = verified && formValidationFields(verified.decoded);
        let expected;
        if (this.listPlan)
            requireValue(context.listPlanHash === basicListPlanHash(this.listPlan), 'ListPlanBindingMismatch', 'context');
        if (this.operation === 'form-update') {
            requireValue(verified?.layout && trustedValidationFields && request.candidate.input.objectKind === 'Form', 'AdapterBindingMismatch', 'objectKind');
            const child = this.listPlan ? await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, 'Restore') : undefined;
            const fields = child?.fields?.fields ?? [];
            requireValue(same(fields, context.fields) && (this.listPlan !== undefined || context.listPlanHash === undefined && !step.definition.identitySource), 'FieldSourceMismatch', 'fields');
            requireValue(same(verified.layout.wire, context.baselineWire), 'BaselineCodecMismatch', 'baseline');
            expected = this.buildUpdate(verified.layout, context.input, fields, resources, trustedValidationFields);
            requireValue(same(expected.candidate.input.baseline, request.candidate.input.baseline)
                && same(expected.candidate.input.changedPaths, request.candidate.input.changedPaths), 'BaselineCodecMismatch', 'baseline');
        }
        else if (this.operation === 'form') {
            requireValue(trustedValidationFields && request.candidate.input.objectKind === 'Form', 'AdapterBindingMismatch', 'objectKind');
            const input = context.input;
            const target = requireListTarget(step.definition.target);
            if (context.existingFields === true) {
                requireValue(verified && 'definition' in input && matchesMcpEndpoint(this.identity) && !this.listPlan && !step.definition.identitySource
                    && same(context.fields, []), 'StandaloneFormCreateOutsideScope', stepKey);
                expected = this.buildExistingFieldsForm(target, input, verified.decoded, resources);
            }
            else {
                const fields = this.listPlan ? (await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, 'Restore')).fields.fields
                    : await this.fields(input.fieldSource);
                requireValue(same(fields, context.fields), 'FieldSourceMismatch', 'fields');
                expected = this.listPlan && verified ? this.buildListCreate(target, input, fields, resources, verified.decoded)
                    : 'definition' in input ? prepareCompleteForm(target, input.definition, fields, resources, trustedValidationFields)
                        : prepareForm({ target, title: input.title, controlIds: input.controlIds, ...(input.fieldControlIds ? { fieldControlIds: input.fieldControlIds } : {}), fields, resources, trustedValidationFields });
            }
        }
        else {
            requireValue(request.candidate.input.objectKind === 'FormDisplay' && (this.listPlan || step.definition.dependencyStepKeys.includes(String(context.formStepKey))), 'MissingFormDependency', 'step');
            const form = this.listPlan ? (await new ListCoordinator(store, this.identity, this.listPlan).childContext(run.revision, stepKey, attempt, 'Restore')).form
                : await new NativeFormAdapter(this.identity, 'form').confirmedForm(store, String(context.formStepKey), Number(context.formAttempt));
            requireValue(same(form, context.form), 'FormNotReceiptConfirmed', 'form');
            expected = prepareFormDisplay({ target: requireListTarget(step.definition.target), baseline: context.baseline, form, resources });
        }
        requireValue(same(request.candidate.input.definition, expected.definition), 'CodecCandidateMismatch', 'definition');
        const args = this.operation === 'form-update' ? encodeFormUpdate(decodeFormUpdateLayout(context.baselineWire, requireListTarget(step.definition.target)), expected.definition)
            : this.operation === 'form' ? encodeForm(expected.definition, requireListTarget(step.definition.target))
                : encodeFormDisplay(expected.definition, requireListTarget(step.definition.target));
        requireValue(same(request.arguments, args), 'CodecCandidateMismatch', 'arguments');
        validateFormWire(args, this.operation === 'display' ? pins.listOperation.InputSchema : pins.formOperation.InputSchema);
        return { run, step, current, request };
    }
    async restorePrepared(store, revision, stepKey, attempt) {
        const fixed = await this.fixed(store, stepKey, attempt);
        requireValue(fixed.run.revision === revision, 'RevisionConflict', 'revision');
        return deepFreeze(structuredClone(fixed.request));
    }
    async submitHandoff(store, revision, stepKey, attempt) {
        await this.fixed(store, stepKey, attempt);
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', this.binding, connectionOf(this.identity));
    }
    async dispatchGate(store, revision, action) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        await this.fixed(store, action.stepKey, action.attempt);
        const claim = await store.claimNativeDispatch(this.identity, revision, action);
        return { ...claim, call: { action, toolName: this.binding.toolName, registeredToolName: registeredTool(this.binding.toolName),
                arguments: claim.request.arguments }, dispatch: 'native-host-once', authorization: 'required-at-host' };
    }
    async acceptResponse(store, revision, action, response) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        await this.fixed(store, action.stepKey, action.attempt);
        const kind = this.operation === 'display' ? 'List' : 'Form', ids = [requireListTarget(action.target).objectId];
        let result, body;
        try {
            body = parseMcpBody({ ...response, isError: false });
            result = decodeNumericReceipt(body, 'List', { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: kind, ObjectIds: ids }, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        if (result.status !== 'Succeeded')
            try {
                const raw = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
                validateReceipt(raw);
                const receipt = raw;
                if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === kind && receipt.ObjectIds.every(id => ids.includes(id)))
                    result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
            }
            catch { /* Unrelated or malformed observations are not identity evidence. */ }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
    }
    async confirmedForm(store, stepKey, attempt) {
        requireValue(this.operation !== 'display', 'AdapterBindingMismatch', 'operation');
        const { step, current, request } = await this.fixed(store, stepKey, attempt), result = current.result;
        requireValue(current.state === 'Succeeded' && result?.status === 'Succeeded' && result.actualStatus === 0
            && result.receipt?.kind === 'McpList' && result.receipt.Kind === 'Form' && result.receipt.ListId === requireListTarget(step.definition.target).listId
            && same(result.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), 'FormNotReceiptConfirmed', 'result');
        return deepFreeze({ formId: int64(result.receipt.ObjectIds[0]), listId: result.receipt.ListId, actionRef: current.fileAction.actionRef,
            stepKey, attempt, requestHash: request.requestHash, proof: 'WriteAcknowledged' });
    }
    async verifyReadback(store, revision, stepKey, attempt, response) {
        if (this.operation === 'display') {
            const fixed = await this.fixed(store, stepKey, attempt), target = requireListTarget(fixed.step.definition.target);
            const result = fixed.current.result;
            requireValue(fixed.run.revision === revision && fixed.current.state === 'Succeeded' && result?.status === 'Succeeded'
                && result.actualStatus === 0 && result.receipt?.kind === 'McpList' && result.receipt.Kind === 'List'
                && result.receipt.ListId === target.listId && same(result.receipt.ObjectIds, [target.listId]), 'FormDisplayNotReceiptConfirmed', 'result');
            const call = { toolName: 'appbuilder_list_metadata_get', arguments: { applicationId: target.applicationId, listId: target.listId } };
            if (response === undefined)
                return { status: 'NeedsReads', call, remoteWrite: false };
            const body = object(parseMcpBody(response), 'formDisplayReadback');
            requireValue(body.Status === 0 && (target.listType === 1 || target.listType === 16), 'FormDisplayReadbackUnavailable', 'formDisplayReadback');
            const decoded = decodeUatLayoutMetadataRead(body.Data, { ...target, listType: target.listType });
            const raw = object(decoded.wire, 'metadata');
            requireValue(typeof raw.LayoutView === 'string', 'FormDisplayReadbackUnavailable', 'LayoutView');
            const observed = object(JSON.parse(raw.LayoutView), 'LayoutView');
            const expected = object(fixed.request.candidate.input.definition.LayoutView, 'LayoutView');
            requireValue(['add', 'edit', 'view'].every(key => observed[key] === expected[key]), 'FormDisplayReadbackMismatch', 'LayoutView');
            return { status: 'ReadVerified', verification: 'FormDisplayBindingsReadback', remoteWrite: false };
        }
        const proof = await this.confirmedForm(store, stepKey, attempt);
        const request = await store.restoreFixedRequest(this.identity, revision, stepKey, attempt);
        requireValue(request.requestHash === proof.requestHash, 'FormReadbackRequestMismatch', 'request');
        const target = requireListTarget(request.candidate.input.target);
        const call = { toolName: 'appbuilder_list_object_get', arguments: { applicationId: target.applicationId,
                listId: target.listId, kind: 'Form', objectId: target.objectId } };
        if (response === undefined)
            return { status: 'NeedsReads', call, proof, remoteWrite: false };
        const body = object(parseMcpBody(response), 'formReadback');
        requireValue(body.Status === 0, 'FormReadbackUnavailable', 'formReadback');
        const observed = decodeFormUpdateLayout(object(body.Data, 'formReadback.Data').Layout, target).definition;
        const expected = request.candidate.input.definition;
        requireValue(observed.Title === expected.Title && same(observed.LayoutView, expected.LayoutView), 'FormReadbackContentMismatch', 'Title/Resource');
        return { status: 'ReadVerified', verification: 'FormTitleAndResourceReadback', proof, remoteWrite: false };
    }
}
