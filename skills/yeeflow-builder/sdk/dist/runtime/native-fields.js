import { registeredTool } from '../contracts/tool-names.js';
import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { isNativeHost } from '../contracts/native-host.js';
import { requireListTarget } from './step-record.js';
import { canonicalJson, deepFreeze, exact, object, requireValue, sha256 } from '../contracts/values.js';
import pins from '../contracts/native-fields.generated.js';
import { prepareFields, selectFieldAdditions } from '../core/index.js';
import { decodeFieldLookupSources, decodeFieldsReads, encodeFields, parseMcpBody } from '../adapters/index.js';
import { contentHash, fixRequest, interruptedSubmission, parseEnvelope, validateReceipt, validateResult } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { resourceDigest } from './resource-release.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { listCurrentResources, readListFieldFormulaResources } from './list-current-resources.js';
import { requireListOperation } from './list-operation-contract.js';
import { DOCUMENT_SAMPLE_PATH } from '../contracts/document-library.js';
import { LIST_FIELDS_ABSENT, listFieldsReadbackCalls, listFieldsReadbackResult } from './basic-list-create-readback.js';
import { asJson, checkIdentity, currentAttempt, same, connectionOf } from './step-record.js';
import { captureListFieldDatePreparation } from './field-date-preparation.js';
/** Validate the actual finite MCP schema; no inferred aliases, optional fields or Deletes. */
function checkSchema(value, schemaValue, path = 'arguments') {
    const schema = object(schemaValue, 'schema');
    if (schema.enum)
        requireValue(Array.isArray(schema.enum) && schema.enum.includes(value), 'FieldsCodecSchemaMismatch', path);
    if (schema.type === 'object') {
        const record = object(value, path), properties = object(schema.properties, 'properties');
        const required = Array.isArray(schema.required) ? schema.required : [];
        exact(record, required, Object.keys(properties).filter(k => !required.includes(k)), path);
        for (const [key, v] of Object.entries(record))
            checkSchema(v, properties[key], path + '.' + key);
    }
    else if (schema.type === 'array') {
        requireValue(Array.isArray(value), 'FieldsCodecSchemaMismatch', path);
        for (const v of value)
            checkSchema(v, schema.items, path);
    }
    else if (schema.type === 'integer')
        requireValue(Number.isSafeInteger(value), 'FieldsCodecSchemaMismatch', path);
    else if (Array.isArray(schema.type))
        requireValue(schema.type.includes(value === null ? 'null' : typeof value), 'FieldsCodecSchemaMismatch', path);
    else if (schema.type)
        requireValue(typeof value === schema.type || value === null && schema.nullable === true, 'FieldsCodecSchemaMismatch', path);
}
export class NativeFieldsAdapter {
    logger;
    dateContext;
    identity;
    binding;
    constructor(identity, logger, dateContext) {
        this.logger = logger;
        this.dateContext = dateContext;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && isAtomicNativeConnection(identity), 'AdapterBindingMismatch', 'identity');
        this.binding = deepFreeze({ host: identity.host, environment: identity.environment, objectId: 'list.fields', operation: 'create',
            toolName: 'appbuilder_list_fields_write', contractHash: sha256(pins.tools.appbuilder_list_fields_write.declarationHash), adapterBinding: pins.adapterBinding });
        this.identity = deepFreeze(structuredClone(identity));
    }
    capabilities() {
        return { execution: 'native-host-handoff', authentication: 'host-managed', authorization: 'human-instruction-at-host',
            object: 'ordinary List Fields', operation: 'Create Upserts only', automaticReadback: false, automaticReplay: false, rollback: false,
            isFilterMapping: 'unavailable', fullDefinitionEquivalence: false, serverConflict: false, serverNoWrite: false };
    }
    verifyReads(reads, target) {
        exact(reads, ['contract', 'metadata', 'fields'], ['lookupSources'], 'reads');
        requireListOperation(parseMcpBody(reads.contract), 'Fields', 'Create');
        const baseline = decodeFieldsReads(reads.metadata, reads.fields, target);
        const lookupSources = decodeFieldLookupSources(reads.lookupSources ?? []);
        return { baseline, lookupSources };
    }
    async bindReads(store, revision, stepKey, attempt, reads, sources) {
        asJson({ reads, sources });
        const fixed = deepFreeze(structuredClone({ reads, sources }));
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
        return store.bindFieldsReads(this.identity, revision, stepKey, attempt, this.binding, fixed.sources);
    }
    async prepare(store, revision, stepKey, attempt, reads, sources, additions, approved) {
        asJson({ reads, sources, additions, approved });
        const fixed = deepFreeze(structuredClone({ reads, sources, additions, approved }));
        ({ reads, sources, additions, approved } = fixed);
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), fieldAttempt = step && currentAttempt(step);
        requireValue(run.revision === revision, 'RevisionConflict', 'revision');
        requireValue(same(run.identity, this.identity) && step?.definition.objectKind === 'Fields'
            && step.definition.operation === 'Create' && fieldAttempt?.attempt === attempt && fieldAttempt.state === 'Pending', 'StepNotPreparable', stepKey);
        const { baseline: decoded, lookupSources } = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
        requireValue(sources.length === 1 && sources[0]?.ref.agentType === 'ListAgent', 'SnapshotBindingMismatch', 'sources');
        const source = sources[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const baseline = { ...decoded, contentHash: contentHash(asJson(decoded.definitions)) };
        const selected = selectFieldAdditions(decoded.definitions, additions);
        requireValue(selected.additions.length > 0, 'NoNewFieldsRequired', 'additions');
        const current = await listCurrentResources(source, snapshot);
        const paths = [...new Set(selected.additions.map(field => field.type))].flatMap(type => [
            `samples/datalist/field/${type}/default.json`, `schemas/datalist/field/${type}/schema.json`,
        ]);
        if (requireListTarget(step.definition.target).listType === 16)
            paths.push(DOCUMENT_SAMPLE_PATH);
        resources.push(...await Promise.all(paths.map(path => current.get(path))));
        if (selected.additions.some(field => field.type === 'calculated-column'))
            resources.push(...await readListFieldFormulaResources(source));
        const dateDefaults = captureListFieldDatePreparation(selected.additions, this.dateContext);
        if (dateDefaults.timeZone !== undefined)
            resources.push(await current.fieldTimeZones());
        const context = canonicalJson(asJson({ baseline, approved, ...dateDefaults, ...(lookupSources.length ? { lookupSources } : {}) }));
        resources.push({ relativePath: 'defaults/datalist/field/fixed-read.json', content: context, contentHash: resourceDigest(context), kind: 'Default' });
        const prepared = prepareFields({ target: requireListTarget(step.definition.target), baseline, resources, additions: selected.additions, approved, ...dateDefaults }, lookupSources);
        const args = encodeFields(prepared.added, requireListTarget(step.definition.target));
        checkSchema(args, pins.operation.InputSchema);
        const request = fixRequest({ candidate: prepared.candidate, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(prepared.candidate)), encodedArgumentsHash: contentHash(args), schemaHash: contentHash(asJson(pins.operation.InputSchema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: ['/Upserts'] } });
        const saved = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
        this.logger?.log({ level: 'INFO', event: 'stage.finished', component: 'Runtime', phase: 'prepare', status: 'HardValidated',
            context: { requestId: fieldAttempt.operationId, traceId: this.identity.runId, runId: this.identity.runId, planRef: this.identity.planRef, stepKey, attempt, objectKind: 'Fields', operation: 'Create' },
            details: { existingFieldCount: prepared.existing.length, addedFieldCount: prepared.added.length, isFilterMapping: 'unavailable' } });
        return { run: saved, preparedFields: prepared, fixedRequest: request, skippedFields: selected.skipped };
    }
    async fixed(store, stepKey, attempt) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
        requireValue(same(run.identity, this.identity) && current?.attempt === attempt && request && request.candidate.input.objectKind === 'Fields', 'MissingFixedRequest', 'request');
        parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'fields', traceId: 'fields' }, message: 'FixedRequest', payload: request });
        requireValue(same(request.binding, this.binding) && same(request.candidate.input.target, requireListTarget(step.definition.target)), 'AdapterBindingMismatch', 'request');
        requireValue(same(request.arguments, encodeFields(request.candidate.input.definition.Upserts, requireListTarget(step.definition.target))), 'CodecCandidateMismatch', 'request');
        const contexts = request.candidate.input.resources.filter(r => r.relativePath === 'defaults/datalist/field/fixed-read.json');
        requireValue(contexts.length === 1, 'MissingFieldsPreparationContext', 'context');
        return { run, step: step, request, ids: request.candidate.input.definition.Upserts.map(f => f.FieldID) };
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
        return { ...claim, call: { action, toolName: this.binding.toolName, registeredToolName: registeredTool('appbuilder_list_fields_write'),
                declarationHash: this.binding.contractHash, arguments: claim.request.arguments }, dispatch: 'native-host-once', authorization: 'required-at-host' };
    }
    async acceptResponse(store, revision, action, response) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        const { request, ids } = await this.fixed(store, action.stepKey, action.attempt);
        let result;
        let body;
        try {
            body = parseMcpBody({ ...response, isError: false });
            result = decodeNumericReceipt(body, 'List', { success: 0, failed: [] }, { ListId: requireListTarget(action.target).listId, Kind: 'Fields', ObjectIds: ids }, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        if (result.status !== 'Succeeded') {
            try {
                const raw = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
                validateReceipt(raw);
                const r = raw;
                if (r.ListId === requireListTarget(action.target).listId && r.Kind === 'Fields' && r.ObjectIds.every(id => ids.includes(id)))
                    result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, r] });
            }
            catch { /* Invalid or unrelated receipt observations are not server evidence. */ }
        }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        const accepted = await store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
        const fields = result.status === 'Succeeded' ? request.candidate.input.objectKind === 'Fields' ? request.candidate.input.definition.Upserts : [] : [];
        return { ...accepted, confirmedFields: fields.map((f) => ({ ...f, proof: 'WriteAcknowledged', isFilterProof: 'BuilderOnlyNoMcpMapping' })) };
    }
    async reconcileUnknown(store, revision, stepKey, attempt, reads) {
        const { run, step, request } = await this.fixed(store, stepKey, attempt);
        const current = currentAttempt(step), action = current.fileAction;
        requireValue(action?.kind === 'Submit', 'ListFieldsReadbackUnavailable', stepKey);
        if (reads === undefined) {
            requireValue(run.revision === revision, 'RevisionConflict', 'revision');
            requireValue(current.state === 'WaitingManual' && current.result?.status === 'Unknown' && !current.result.partialReceipts.length, 'ListFieldsReadbackUnavailable', stepKey);
            const { applicationId, listId } = requireListTarget(step.definition.target);
            return { status: 'NeedsReads', revision, actionRef: action.actionRef,
                calls: listFieldsReadbackCalls(applicationId, listId), automaticReplay: false };
        }
        const captured = structuredClone(reads), result = listFieldsReadbackResult(request, captured);
        const noWrite = result.error?.code === LIST_FIELDS_ABSENT
            ? { source: 'VerifiedReadback', operationId: current.operationId, code: LIST_FIELDS_ABSENT } : undefined;
        return store.acceptReceipt(this.identity, revision, { action, outcome: { result, listFieldsReadback: captured,
                ...(noWrite ? { noWrite } : {}) } });
    }
    /** Downstream consumes the fixed request only after this action's exact stored server receipt. */
    async confirmedField(store, stepKey, attempt, reference) {
        exact(reference, [], ['fieldId', 'fieldName', 'internalName'], 'reference');
        requireValue(Object.values(reference).some(v => typeof v === 'string' && v.length > 0), 'MissingFieldReference', 'reference');
        const { run, step, request, ids } = await this.fixed(store, stepKey, attempt), current = currentAttempt(step), result = current.result;
        requireValue(current.state === 'Succeeded' && result?.status === 'Succeeded' && result.actualStatus === 0 && result.receipt?.kind === 'McpList'
            && result.receipt.Kind === 'Fields' && result.receipt.ListId === requireListTarget(step.definition.target).listId && same(result.receipt.ObjectIds, ids), 'FieldsNotReceiptConfirmed', 'result');
        requireValue(request.candidate.input.objectKind === 'Fields', 'MissingFixedRequest', 'request');
        const matches = request.candidate.input.definition.Upserts.filter(f => (reference.fieldId === undefined || reference.fieldId === f.FieldID)
            && (reference.fieldName === undefined || reference.fieldName === f.FieldName) && (reference.internalName === undefined || reference.internalName === f.InternalName));
        requireValue(matches.length === 1, 'MissingOrAmbiguousConfirmedField', 'reference');
        return deepFreeze({ field: structuredClone(matches[0]), proof: 'WriteAcknowledged', definitionProof: 'HardValidatedFixedRequest',
            isFilterMapping: 'unavailable', actionRef: current.fileAction.actionRef, runId: run.identity.runId });
    }
}
