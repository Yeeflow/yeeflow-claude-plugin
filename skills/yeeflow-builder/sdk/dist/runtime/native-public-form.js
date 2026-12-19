import { isFieldWriteAcknowledgement } from '../contracts/form.js';
import { registeredTool } from '../contracts/tool-names.js';
import { requireListOperation } from './list-operation-contract.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import pins from '../contracts/native-public-form.generated.js';
import { preparePublicForm, prepareCompletePublicForm, prepareCompletePublicFormUpdate, requirePublicFormTitlesWithoutReadback } from '../core/index.js';
import { decodePublicForm, decodeUatMetadataReadV2, encodePublicForm, parseMcpBody, validateFormWire } from '../adapters/index.js';
import { contentHash, fixRequest, interruptedSubmission, validateReceipt, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { resourceDigest } from './resource-release.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { asJson, checkIdentity, currentAttempt, same, connectionOf } from './step-record.js';
import { NativeFieldsAdapter } from './native-fields.js';
import { LocalStepStore } from './local-step-store.js';
import { decodePublicFormRead, PublicFormBaselineReader } from './public-form-baseline-read.js';
import { formValidationFields } from './form-validation-metadata.js';
import { completeFormResources } from './form-resources.js';
const contextPath = 'defaults/datalist/publicform/fixed-read.json';
/** UAT complete PublicForm save. No publish, page navigation, records or network in this adapter. */
export class NativePublicFormAdapter {
    operation;
    logger;
    identity;
    binding;
    constructor(identity, operation, logger) {
        this.operation = operation;
        this.logger = logger;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && matchesMcpEndpoint(identity)
            && ['create', 'update'].includes(operation), 'AdapterBindingMismatch', 'identity');
        this.identity = deepFreeze(structuredClone(identity));
        this.binding = deepFreeze({ host: identity.host, environment: identity.environment, objectId: 'list.public-form', operation,
            toolName: 'appbuilder_list_object_write', contractHash: sha256(pins.tools.appbuilder_list_object_write.declarationHash), adapterBinding: pins.adapterBinding });
    }
    capabilities() {
        return { nativeHostHandoff: true, automaticReadback: false, automaticReplay: false, rollback: false,
            savedStatus: 'ExplicitStatusOrPreserve',
            controls: ['container', 'heading', 'input', 'input_number', 'submit-button'], customActions: false,
            completeDefinitionInput: true,
            fullDefinitionEquivalence: false, publishedStateProven: false, recordSubmissionProven: false };
    }
    verifyReads(reads, target) {
        exact(reads, ['contract', 'metadata'], this.operation === 'update' ? ['existing'] : [], 'reads');
        requireListOperation(parseMcpBody(reads.contract), 'PublicForm', this.operation === 'create' ? 'Create' : 'Update');
        const body = object(parseMcpBody(reads.metadata), 'metadata'), data = object(body.Data, 'Data');
        requireValue(body.Status === 0 && data.ListId === target.listId && data.ListSetId === target.applicationId && data.Type === 1 && data.ReadOnly === false
            && target.applicationId !== target.listId && target.listType === 1, 'PublicFormOwnerMismatch', 'metadata');
        const index = object(data.ObjectIndex, 'ObjectIndex');
        requireValue(Array.isArray(index.Items), 'IncompleteObjectIndex', 'Items');
        if (this.operation === 'create')
            requireValue(!index.Items.some(v => {
                const n = object(v, 'item');
                return n.ObjectID === target.objectId;
            }), 'DedicatedPublicFormAlreadyExists', 'ObjectIndex');
        return data;
    }
    async bindReads(store, revision, stepKey, attempt, reads, sources) {
        asJson({ reads, sources });
        reads = deepFreeze(structuredClone(reads));
        sources = deepFreeze(structuredClone(sources));
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step && step.definition.operation.toLowerCase() === this.operation, 'UnknownStep', stepKey);
        const target = requireListTarget(step.definition.target);
        this.verifyReads(reads, target);
        if (reads.existing !== undefined)
            decodePublicFormRead(reads.existing, target);
        return store.bindPublicFormReads(this.identity, revision, stepKey, attempt, this.binding, sources);
    }
    async fields(source) {
        exact(source, ['directory', 'identity', 'stepKey', 'attempt', 'references'], [], 'fieldSource');
        requireValue(source.identity.connectionIdentity === this.identity.connectionIdentity && source.identity.endpoint === this.identity.endpoint
            && source.identity.environment === this.identity.environment && Array.isArray(source.references), 'FieldSourceMismatch', 'fieldSource');
        const store = await LocalStepStore.open({ directory: source.directory }), adapter = new NativeFieldsAdapter(source.identity), fields = [];
        for (const ref of source.references) {
            const f = await adapter.confirmedField(store, source.stepKey, source.attempt, ref);
            requireValue(f.runId === source.identity.runId && f.actionRef.length > 0 && isFieldWriteAcknowledgement(f.proof) && f.definitionProof === 'HardValidatedFixedRequest'
                && f.isFilterMapping === 'unavailable', 'FieldSourceMismatch', 'proof');
            fields.push(f);
        }
        return fields;
    }
    verifyFields(fields, data, target) {
        requireValue(Array.isArray(data.Fields), 'IncompleteFieldMetadata', 'Fields');
        for (const confirmed of fields) {
            const field = confirmed.field;
            requireValue(field.ListID === target.listId, 'FieldSourceMismatch', 'ListID');
            const matches = data.Fields.map(value => object(object(value, 'field').Definition, 'Definition')).filter(value => value.FieldID === field.FieldID);
            requireValue(matches.length === 1, 'ConfirmedFieldMetadataMismatch', 'Fields');
            for (const key of ['FieldName', 'InternalName', 'ListID', 'Type', 'FieldType', 'DisplayName', 'Status', 'IsSystem', 'IsUnique'])
                requireValue(matches[0][key] === field[key], 'ConfirmedFieldMetadataMismatch', key);
            requireValue(typeof matches[0].Rules === 'string' && same(JSON.parse(matches[0].Rules), field.Rules), 'ConfirmedFieldMetadataMismatch', 'Rules');
        }
    }
    async context(store, revision, stepKey, attempt, reads, sources, includeGrid = false) {
        reads = deepFreeze(structuredClone(reads));
        sources = deepFreeze(structuredClone(sources));
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
        requireValue(same(run.identity, this.identity) && run.revision === revision && step && action && currentAttempt(step).attempt === attempt
            && sources.length === 1 && same(action.snapshots, sources.map(s => s.ref)), 'ReadPreparationBindingMismatch', 'reads');
        const data = this.verifyReads(reads, requireListTarget(step.definition.target)), source = sources[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const resources = await completeFormResources(source, snapshot, true, 1, includeGrid);
        const trustedValidationFields = formValidationFields(decodeUatMetadataReadV2(data, requireListTarget(step.definition.target)));
        return { run, step, data, reads, sources, resources, trustedValidationFields };
    }
    async save(store, revision, stepKey, attempt, sources, domain, context, baseline) {
        this.requireSaveCandidate(domain);
        const content = JSON.stringify(context), resources = [...domain.input.resources, { relativePath: contextPath, content, contentHash: resourceDigest(content), kind: 'Default' }];
        domain = { ...domain, input: { ...domain.input, resources } };
        if (domain.input.baseline)
            domain = { ...domain, baselineEvidence: { source: 'McpRead', contentHash: contentHash(asJson(domain.input.baseline)), complete: true } };
        const args = encodePublicForm(domain.input.definition, requireListTarget(domain.input.target), this.operation === 'create' ? 'Create' : 'Update', baseline);
        const schema = pins.createOperation.InputSchema;
        validateFormWire(args, schema);
        const request = fixRequest({ candidate: domain, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(domain)), encodedArgumentsHash: contentHash(args), schemaHash: contentHash(asJson(schema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: domain.input.changedPaths } });
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
        this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'HardValidated',
            context: { requestId: stepKey, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: 'PublicForm' }, details: { automaticReadback: false, changedPathCount: domain.input.changedPaths.length } });
        return { run, candidate: domain, fixedRequest: request };
    }
    async prepare(store, revision, stepKey, attempt, reads, sources, input) {
        input = deepFreeze(structuredClone(input));
        requireValue(this.operation === 'create', 'AdapterBindingMismatch', 'operation');
        const complete = 'definition' in input;
        exact(input, complete ? ['definition', 'fieldSource'] : ['name', 'description', 'controlIds', 'fieldSource'], complete ? [] : ['fieldControlIds', 'sectionLayout', 'status'], 'input');
        const name = 'definition' in input ? input.definition.Name : input.name;
        text(name, 'name');
        if (!('definition' in input))
            requireValue(typeof input.description === 'string', 'InvalidPublicFormDescription', 'description');
        const includeGrid = !('definition' in input) && input.sectionLayout === 'section-1-column-w-grid';
        const ctx = await this.context(store, revision, stepKey, attempt, reads, sources, includeGrid), fields = await this.fields(input.fieldSource);
        const index = object(ctx.data.ObjectIndex, 'ObjectIndex');
        requireValue(!index.Items.some(raw => { const item = object(raw, 'item'); return item.Kind === 'PublicForm' && String(item.Title).trim().toLowerCase() === name.trim().toLowerCase(); }), 'DedicatedPublicFormAlreadyExists', 'name');
        this.verifyFields(fields, ctx.data, requireListTarget(ctx.step.definition.target));
        const prepared = 'definition' in input ? (() => {
            const candidate = prepareCompletePublicForm(requireListTarget(ctx.step.definition.target), input.definition, fields, ctx.resources, ctx.trustedValidationFields);
            return { candidate, definition: candidate.input.definition };
        })()
            : preparePublicForm({ target: requireListTarget(ctx.step.definition.target), name: input.name, description: input.description, controlIds: input.controlIds,
                ...(input.status === undefined ? {} : { status: input.status }),
                ...(input.fieldControlIds ? { fieldControlIds: input.fieldControlIds } : {}), ...(input.sectionLayout === undefined ? {} : { sectionLayout: input.sectionLayout }),
                fields, resources: ctx.resources, trustedValidationFields: ctx.trustedValidationFields });
        return { ...await this.save(store, revision, stepKey, attempt, ctx.sources, prepared.candidate, { input, fields, reads: ctx.reads }), prepared };
    }
    async prepareUpdate(store, revision, stepKey, attempt, reads, sources, createStepKey, createAttempt, baselineDirectory, input) {
        requireValue(this.operation === 'update', 'AdapterBindingMismatch', 'operation');
        requireValue(input, 'PublicFormUpdateInputRequired', 'input');
        exact(input, ['definition', 'changedPaths'], ['fieldSource'], 'input');
        requireValue(Array.isArray(input.changedPaths) && input.changedPaths.every(path => typeof path === 'string'), 'InvalidPublicFormChangedPaths', 'changedPaths');
        const approvedInput = deepFreeze(structuredClone(input));
        const ctx = await this.context(store, revision, stepKey, attempt, reads, sources);
        const target = requireListTarget(ctx.step.definition.target);
        let fieldSource = approvedInput.fieldSource;
        let baseline;
        let parent = {};
        if (ctx.reads.existing !== undefined) {
            requireValue(createStepKey === undefined && createAttempt === undefined && baselineDirectory === undefined, 'UnexpectedPublicFormCreateDependency', 'reads.existing');
            baseline = decodePublicFormRead(ctx.reads.existing, target);
        }
        else {
            requireValue(createStepKey && createAttempt && baselineDirectory && ctx.step.definition.dependencyStepKeys.includes(createStepKey), 'MissingPublicFormDependency', 'step');
            const create = await new NativePublicFormAdapter(this.identity, 'create').confirmedPublicForm(store, createStepKey, createAttempt);
            const confirmed = await new PublicFormBaselineReader(baselineDirectory, this.identity, store).confirmed(create);
            requireValue(same(confirmed.action.source, ctx.sources[0]), 'PublicFormBaselineSourceMismatch', 'source');
            const createStep = ctx.run.steps.find(step => step.definition.stepKey === createStepKey);
            const context = currentAttempt(createStep).prepared.request.candidate.input.resources.find(resource => resource.relativePath === contextPath);
            const original = object(JSON.parse(context.content), 'context');
            fieldSource ??= original.input.fieldSource;
            baseline = confirmed;
            parent = { createStepKey, createAttempt, baselineDirectory, baseline: confirmed };
        }
        const fields = fieldSource ? await this.fields(fieldSource) : [];
        this.verifyFields(fields, ctx.data, target);
        const built = prepareCompletePublicFormUpdate(target, baseline.definition, approvedInput.definition, fields, approvedInput.changedPaths, ctx.resources, ctx.trustedValidationFields);
        return this.save(store, revision, stepKey, attempt, ctx.sources, built, {
            input: approvedInput, ...(fieldSource ? { fieldSource } : {}), ...parent, fields, reads: ctx.reads,
        }, baseline);
    }
    async fixed(store, stepKey, attempt) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
        requireValue(same(run.identity, this.identity) && step && current?.attempt === attempt && request && same(request.binding, this.binding)
            && request.candidate.input.objectKind === 'PublicForm', 'MissingFixedRequest', 'request');
        const contexts = request.candidate.input.resources.filter(r => r.relativePath === contextPath);
        requireValue(contexts.length === 1, 'ReadPreparationBindingMismatch', 'context');
        const context = object(JSON.parse(contexts[0].content), 'context'), resources = request.candidate.input.resources.filter(r => r.relativePath !== contextPath);
        requireValue(context.reads && context.input, 'ReadPreparationBindingMismatch', 'context');
        const reads = context.reads, target = requireListTarget(step.definition.target);
        const trustedValidationFields = formValidationFields(decodeUatMetadataReadV2(this.verifyReads(reads, target), target));
        let domain, baseline;
        if (this.operation === 'create') {
            const input = context.input, fields = await this.fields(input.fieldSource);
            requireValue(same(fields, context.fields), 'FieldSourceMismatch', 'fields');
            if ('definition' in input) {
                domain = prepareCompletePublicForm(target, input.definition, fields, resources, trustedValidationFields);
            }
            else
                domain = preparePublicForm({ target, name: input.name, description: input.description, controlIds: input.controlIds,
                    ...(input.status === undefined ? {} : { status: input.status }),
                    ...(input.fieldControlIds ? { fieldControlIds: input.fieldControlIds } : {}), ...(input.sectionLayout === undefined ? {} : { sectionLayout: input.sectionLayout }),
                    fields, resources, trustedValidationFields }).candidate;
        }
        else {
            if (reads.existing !== undefined) {
                baseline = decodePublicFormRead(reads.existing, target);
            }
            else {
                requireValue(step.definition.dependencyStepKeys.includes(String(context.createStepKey)), 'MissingPublicFormDependency', 'step');
                const create = await new NativePublicFormAdapter(this.identity, 'create').confirmedPublicForm(store, String(context.createStepKey), Number(context.createAttempt));
                const retained = await new PublicFormBaselineReader(String(context.baselineDirectory), this.identity, store).confirmed(create);
                requireValue(same(retained, context.baseline), 'PublicFormBaselineMismatch', 'baseline');
                baseline = decodePublicForm(retained.wire, target);
                requireValue(context.fieldSource, 'ReadPreparationBindingMismatch', 'fieldSource');
            }
            const input = context.input;
            exact(input, ['definition', 'changedPaths'], ['fieldSource'], 'input');
            const fields = context.fieldSource ? await this.fields(context.fieldSource) : [];
            requireValue(same(fields, context.fields), 'FieldSourceMismatch', 'fields');
            domain = prepareCompletePublicFormUpdate(target, baseline.definition, input.definition, fields, input.changedPaths, resources, trustedValidationFields);
        }
        const args = encodePublicForm(domain.input.definition, target, this.operation === 'create' ? 'Create' : 'Update', baseline);
        requireValue(same(domain.input.definition, request.candidate.input.definition) && same(domain.input.baseline ?? null, request.candidate.input.baseline ?? null)
            && same(domain.input.changedPaths, request.candidate.input.changedPaths) && same(args, request.arguments), 'CodecCandidateMismatch', 'arguments');
        validateFormWire(args, pins.createOperation.InputSchema);
        return { run, step, current, request };
    }
    async restorePrepared(store, revision, stepKey, attempt) {
        const fixed = await this.fixed(store, stepKey, attempt);
        requireValue(fixed.run.revision === revision, 'RevisionConflict', 'revision');
        return store.restoreFixedRequest(this.identity, revision, stepKey, attempt);
    }
    async submitHandoff(store, revision, stepKey, attempt) {
        const fixed = await this.fixed(store, stepKey, attempt);
        this.requireSaveCandidate(fixed.request.candidate);
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', this.binding, connectionOf(this.identity));
    }
    async dispatchGate(store, revision, action) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        const fixed = await this.fixed(store, action.stepKey, action.attempt);
        this.requireSaveCandidate(fixed.request.candidate);
        const claim = await store.claimNativeDispatch(this.identity, revision, action);
        return { ...claim, call: { action, registeredToolName: registeredTool('appbuilder_list_object_write'), arguments: claim.request.arguments }, dispatch: 'native-host-once' };
    }
    requireSaveCandidate(candidate) {
        requireValue(candidate.input.objectKind === 'PublicForm', 'PublicFormOwnerMismatch', 'candidate');
        requirePublicFormTitlesWithoutReadback(candidate.input.definition, candidate.input.baseline);
    }
    async acceptResponse(store, revision, action, response) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        await this.fixed(store, action.stepKey, action.attempt);
        let result, body;
        try {
            body = parseMcpBody({ ...response, isError: false });
            result = decodeNumericReceipt(body, 'List', { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: 'PublicForm', ObjectIds: [requireListTarget(action.target).objectId] }, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        if (result.status !== 'Succeeded')
            try {
                const raw = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
                validateReceipt(raw);
                const receipt = raw;
                if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === 'PublicForm' && same(receipt.ObjectIds, [requireListTarget(action.target).objectId]))
                    result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
            }
            catch { /* Unrelated observations cannot confirm identity. */ }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
    }
    async confirmedPublicForm(store, stepKey, attempt) {
        requireValue(this.operation === 'create', 'AdapterBindingMismatch', 'operation');
        const { step, current, request } = await this.fixed(store, stepKey, attempt), result = current.result;
        requireValue(current.state === 'Succeeded' && result?.status === 'Succeeded' && result.actualStatus === 0 && result.receipt?.kind === 'McpList'
            && result.receipt.Kind === 'PublicForm' && result.receipt.ListId === requireListTarget(step.definition.target).listId && same(result.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), 'PublicFormNotReceiptConfirmed', 'result');
        return deepFreeze({ publicFormId: int64(result.receipt.ObjectIds[0]), listId: result.receipt.ListId, actionRef: current.fileAction.actionRef, stepKey, attempt, requestHash: request.requestHash, proof: 'WriteAcknowledged' });
    }
}
