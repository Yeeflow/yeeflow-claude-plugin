import { registeredTool } from '../contracts/tool-names.js';
import { requireListOperation } from './list-operation-contract.js';
import { isNativeHost } from '../contracts/native-host.js';
import { currentCliResourceSource } from './cli-release.js';
import { requireListTarget } from './step-record.js';
import { deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import pins from '../contracts/native-notification.generated.js';
import { notificationDateFields, notificationSamplePath, prepareNotification, prepareNotificationUpdate } from '../core/index.js';
import { decodeUatMetadataReadV2, encodeNotification, parseMcpBody, validateFormWire } from '../adapters/index.js';
import { contentHash, fixRequest, interruptedSubmission, validateReceipt, validateResult } from './protocol.js';
import { decodeStatusReceipt } from './receipts.js';
import { resourceDigest } from './resource-release.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { asJson, checkIdentity, currentAttempt, same, connectionOf } from './step-record.js';
import { LocalStepStore } from './local-step-store.js';
import { NativeFieldsAdapter } from './native-fields.js';
import { NotificationBaselineReader } from './notification-baseline-read.js';
import { basicListPlanHash, ListCoordinator } from './list-coordinator.js';
import { notificationDelivery } from './notification-delivery.js';
import { formValidationFields } from './form-validation-metadata.js';
const creationOptions = ['title', 'subject', 'content', 'conditions', 'triggerType', 'changedFields', 'ruleSettings', 'receiver', 'sendType', 'from', 'status'];
/** Select the verified installed publication. */
export function notificationAuthorityFromPublication(release) {
    return currentCliResourceSource(release);
}
const contextPath = 'defaults/datalist/notification/fixed-read.json';
/** @deprecated Save semantics are not a submission prerequisite. */
export function requireNotificationSaveSafety(_safety) { }
export class NativeNotificationAdapter {
    operation;
    identity;
    binding;
    listPlan;
    authoritySource;
    constructor(identity, operation, listPlan, authoritySource) {
        this.operation = operation;
        checkIdentity(identity);
        requireValue(isNativeHost(identity.host) && identity.environment === 'uat' && identity.endpoint === pins.endpoint
            && ['create', 'update'].includes(operation), 'AdapterBindingMismatch', 'identity');
        this.identity = deepFreeze(structuredClone(identity));
        if (authoritySource) {
            exact(authoritySource, 'ref' in authoritySource ? ['ref', 'releaseDirectory', 'profileRoot'] : ['lock', 'releaseDirectory'], [], 'notificationAuthority');
            text(authoritySource.releaseDirectory, 'releaseDirectory');
            if ('ref' in authoritySource)
                requireValue(authoritySource.ref.agentType === 'ListAgent', 'NotificationSaveAuthorityMismatch', 'agentType');
            this.authoritySource = deepFreeze(structuredClone(authoritySource));
        }
        if (listPlan) {
            requireValue(operation === 'create' && identity.planHash === basicListPlanHash(listPlan), 'ListPlanBindingMismatch', 'listPlan');
            this.listPlan = deepFreeze(structuredClone(listPlan));
        }
        this.binding = deepFreeze({ host: identity.host, environment: 'uat', objectId: 'list.notification', operation,
            toolName: 'appbuilder_list_object_write', contractHash: sha256(pins.tools.appbuilder_list_object_write.declarationHash), adapterBinding: pins.adapterBinding });
    }
    capabilities() {
        return { nativeHostHandoff: true, automaticReadback: false, automaticReplay: false, rollback: false,
            statusDomain: 'Notification.Status', strictSaveReceipt: true, enabledProven: false, sentProven: false, deliveryProven: false,
            actualSaveSemantics: pins.saveSemantics };
    }
    verifyReads(reads, target) {
        exact(reads, ['contract', 'metadata', 'principal'], ['recipients', 'mailSetting'], 'reads');
        requireListOperation(parseMcpBody(reads.contract), 'Notification', this.operation === 'create' ? 'Create' : 'Update');
        const metadata = object(parseMcpBody(reads.metadata), 'metadata');
        requireValue(metadata.Status === 0, 'MetadataUnavailable', 'Status');
        const decoded = decodeUatMetadataReadV2(metadata.Data, target), raw = object(decoded.wire, 'metadata');
        requireValue(!decoded.readOnly && target.listType === 1, 'ReadOnlyDefinition', 'metadata');
        const index = object(raw.ObjectIndex, 'ObjectIndex');
        requireValue(Array.isArray(index.Items), 'IncompleteObjectIndex', 'Items');
        if (this.operation === 'create')
            requireValue(!index.Items.some(v => {
                const i = object(v, 'item');
                return i.ObjectID === target.objectId;
            }), 'DedicatedNotificationAlreadyExists', 'ObjectIndex');
        const response = object(parseMcpBody(reads.principal), 'currentUser'), user = object(response.Data, 'user');
        requireValue(response.Status === 0 && user.Status === 'Enabled' && user.Deleted !== true, 'UntrustedNotificationPrincipal', 'principal');
        const principal = { Name: text(user.Name, 'Name'), Type: 1, Id: int64(user.AccountID, 'AccountID') };
        return { decoded, principal };
    }
    async bindReads(store, revision, stepKey, attempt, reads, sources) {
        asJson({ reads, sources });
        const fixed = deepFreeze(structuredClone({ reads, sources }));
        if (this.listPlan)
            await new ListCoordinator(store, this.identity, this.listPlan).childContext(revision, stepKey, attempt);
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(step && step.definition.operation.toLowerCase() === this.operation, 'UnknownStep', stepKey);
        this.verifyReads(fixed.reads, requireListTarget(step.definition.target));
        return store.bindNotificationReads(this.identity, revision, stepKey, attempt, this.binding, fixed.sources);
    }
    async fields(source) {
        if (source === undefined)
            return [];
        exact(source, ['directory', 'identity', 'stepKey', 'attempt', 'references'], [], 'fieldSource');
        requireValue(source.identity.environment === this.identity.environment && source.identity.endpoint === this.identity.endpoint
            && source.identity.connectionIdentity === this.identity.connectionIdentity && Array.isArray(source.references), 'FieldSourceMismatch', 'fieldSource');
        const store = await LocalStepStore.open({ directory: source.directory }), adapter = new NativeFieldsAdapter(source.identity), fields = [];
        for (const reference of source.references) {
            const f = await adapter.confirmedField(store, source.stepKey, source.attempt, reference);
            requireValue(f.runId === source.identity.runId && f.actionRef.length > 0, 'FieldSourceMismatch', 'actionRef');
            fields.push(f);
        }
        return fields;
    }
    async context(store, revision, stepKey, attempt, reads, sources, triggerType = 1) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), action = step && currentAttempt(step).readAction;
        requireValue(same(run.identity, this.identity) && run.revision === revision && step && action && currentAttempt(step).attempt === attempt
            && sources.length === 1 && same(action.snapshots, sources.map(s => s.ref)), 'ReadPreparationBindingMismatch', 'reads');
        const verified = this.verifyReads(reads, requireListTarget(step.definition.target)), resources = [];
        const source = sources[0], snapshot = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        const catalog = new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock: snapshot.ref.release });
        const authority = await openCurrentResourceAuthority(catalog), { allowedScopes } = await snapshot.resolveInstruction();
        for (const path of ['schemas/datalist/notification/schema.json', notificationSamplePath(triggerType)]) {
            const { relativePath, content, contentHash, kind } = await authority.read(path, allowedScopes);
            resources.push({ relativePath, content, contentHash, kind });
        }
        return { step, resources, ...verified, dateFields: notificationDateFields(verified.decoded.definitions.map(({ Definition }) => ({ InternalName: Definition.InternalName, Type: Definition.Type }))) };
    }
    async savePrepared(store, revision, stepKey, attempt, sources, prepared, context, baselineWire) {
        const content = JSON.stringify(context), resources = [...prepared.candidate.input.resources,
            { relativePath: contextPath, content, contentHash: resourceDigest(content), kind: 'Default' }];
        let domain = { ...prepared.candidate, input: { ...prepared.candidate.input, resources } };
        if (domain.input.baseline)
            domain = { ...domain, baselineEvidence: { source: 'McpRead', contentHash: contentHash(asJson(domain.input.baseline)), complete: true } };
        const schema = this.operation === 'create' ? pins.createOperation.InputSchema : pins.updateOperation.InputSchema;
        const args = encodeNotification(prepared.definition, requireListTarget(domain.input.target), domain.input.operation, baselineWire);
        // A wire extension absent from the actual contract stops Update instead of silently dropping it.
        validateFormWire(args, schema);
        const request = fixRequest({ candidate: domain, binding: this.binding, arguments: args, resourceSnapshotHash: contentHash(asJson(sources.map(s => s.ref.snapshotHash))),
            validation: { candidateHash: contentHash(asJson(domain)), encodedArgumentsHash: contentHash(args), schemaHash: contentHash(asJson(schema)),
                policy: 'ProductChangeScopedCompatibility', checkedPaths: domain.input.changedPaths } });
        const run = await store.prepareRequest(this.identity, revision, stepKey, attempt, request, sources);
        return { run, prepared, fixedRequest: request, proof: 'HardValidatedFixedRequest' };
    }
    async prepare(store, revision, stepKey, attempt, reads, sources, input) {
        requireValue(this.operation === 'create' && !this.listPlan, 'AdapterBindingMismatch', 'operation');
        exact(input, ['conditionIds'], ['fieldSource', ...creationOptions], 'input');
        const ctx = await this.context(store, revision, stepKey, attempt, reads, sources, input.triggerType), fields = await this.fields(input.fieldSource);
        for (const f of fields) {
            const matches = ctx.decoded.definitions.filter(w => w.Definition.FieldID === f.field.FieldID);
            requireValue(matches.length === 1, 'ConfirmedFieldMetadataMismatch', 'Fields');
            const raw = object(matches[0].Definition, 'field');
            for (const k of ['FieldName', 'InternalName', 'Type', 'FieldType', 'DisplayName', 'ListID', 'IsSystem', 'IsUnique', 'Status'])
                requireValue(raw[k] === f.field[k], 'ConfirmedFieldMetadataMismatch', k);
            requireValue(typeof raw.Rules === 'string' && same(JSON.parse(raw.Rules), f.field.Rules), 'ConfirmedFieldMetadataMismatch', 'Rules');
        }
        const { fieldSource: _source, ...creation } = input;
        const domainInput = { ...creation, target: requireListTarget(ctx.step.definition.target), fields, principal: ctx.principal, resources: ctx.resources };
        const delivery = { ...notificationDelivery(reads, input.from), fields: formValidationFields(ctx.decoded) };
        const prepared = prepareNotification(domainInput, ctx.dateFields, delivery);
        this.checkCreateTitle(ctx.decoded.wire, prepared.definition.Title);
        return this.savePrepared(store, revision, stepKey, attempt, sources, prepared, { input, fields, principal: ctx.principal, delivery, dateFields: ctx.dateFields });
    }
    /** Same validated domain, using this List's retained field receipts instead of historical T14 IDs. */
    async prepareList(store, revision, stepKey, attempt, reads, sources, input) {
        requireValue(this.listPlan, 'ListPlanRequired', 'notification');
        asJson({ reads, sources, input });
        const fixed = deepFreeze(structuredClone({ reads, sources, input }));
        exact(fixed.input, ['conditionIds'], creationOptions, 'input');
        const coordinator = new ListCoordinator(store, this.identity, this.listPlan), child = await coordinator.childContext(revision, stepKey, attempt);
        requireValue(child.objectKind === 'Notification' && child.operation === 'Create', 'ListChildOutsideScope', stepKey);
        const ctx = await this.context(store, revision, stepKey, attempt, fixed.reads, fixed.sources, fixed.input.triggerType), scope = await coordinator.notificationScope();
        const delivery = { ...notificationDelivery(fixed.reads, fixed.input.from), fields: formValidationFields(ctx.decoded) };
        const prepared = prepareNotification({ ...fixed.input, target: child.target, fields: child.fields.fields, principal: ctx.principal,
            resources: ctx.resources, scope: { ...scope, title: fixed.input.title ?? scope.title } }, ctx.dateFields, delivery);
        this.checkCreateTitle(ctx.decoded.wire, prepared.definition.Title);
        return this.savePrepared(store, revision, stepKey, attempt, fixed.sources, prepared, { input: fixed.input, delivery, fields: child.fields.fields, scope: { ...scope, title: prepared.definition.Title }, principal: ctx.principal, dateFields: ctx.dateFields, listPlanHash: basicListPlanHash(this.listPlan) });
    }
    checkCreateTitle(wire, title) {
        const index = object(object(wire, 'metadata').ObjectIndex, 'ObjectIndex');
        requireValue(!index.Items.some(raw => { const item = object(raw, 'item'); return item.Kind === 'Notification' && String(item.Title).trim().toLowerCase() === title.trim().toLowerCase(); }), 'DedicatedNotificationAlreadyExists', 'title');
    }
    async prepareUpdate(store, revision, stepKey, attempt, reads, sources, createStepKey, createAttempt, baselineDirectory) {
        requireValue(this.operation === 'update', 'AdapterBindingMismatch', 'operation');
        const ctx = await this.context(store, revision, stepKey, attempt, reads, sources);
        requireValue(ctx.step.definition.dependencyStepKeys.includes(createStepKey), 'MissingNotificationDependency', 'step');
        const create = new NativeNotificationAdapter(this.identity, 'create'), confirmed = await create.confirmedNotification(store, createStepKey, createAttempt);
        const prior = await create.fixed(store, createStepKey, createAttempt), fields = prior.context.fields;
        requireValue(same(ctx.principal, prior.context.principal) && confirmed.notificationId === requireListTarget(ctx.step.definition.target).objectId, 'NotificationBaselineIdentityMismatch', 'principal/ID');
        const baseline = await new NotificationBaselineReader(baselineDirectory, this.identity, store).confirmed(confirmed);
        requireValue(same(baseline.action.source.ref, sources[0].ref), 'SnapshotBindingMismatch', 'baseline');
        const prepared = prepareNotificationUpdate(requireListTarget(ctx.step.definition.target), baseline.definition, fields, ctx.principal, ctx.resources, undefined, ctx.dateFields);
        return this.savePrepared(store, revision, stepKey, attempt, sources, prepared, { createStepKey, createAttempt, baselineDirectory, baselineWire: baseline.wire,
            fields, principal: ctx.principal }, baseline.wire);
    }
    async fixed(store, stepKey, attempt) {
        const run = await store.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === stepKey), current = step && currentAttempt(step), request = current?.prepared?.request;
        requireValue(same(run.identity, this.identity) && step && current?.attempt === attempt && request && same(request.binding, this.binding)
            && request.candidate.input.objectKind === 'Notification', 'MissingFixedRequest', 'request');
        const contexts = request.candidate.input.resources.filter(r => r.relativePath === contextPath);
        requireValue(contexts.length === 1, 'ReadPreparationBindingMismatch', 'context');
        const context = object(JSON.parse(contexts[0].content), 'context');
        if (this.listPlan) {
            requireValue(context.listPlanHash === basicListPlanHash(this.listPlan), 'ListPlanBindingMismatch', 'context');
            const coordinator = new ListCoordinator(store, this.identity, this.listPlan), child = await coordinator.childContext(run.revision, stepKey, attempt, 'Restore');
            const input = context.input, originalScope = await coordinator.notificationScope(), scope = { ...originalScope, title: input.title ?? originalScope.title };
            requireValue(same(child.fields.fields, context.fields) && same(scope, context.scope), 'FieldSourceMismatch', 'fields');
            const resources = request.candidate.input.resources.filter(r => r.relativePath !== contextPath);
            const expected = prepareNotification({ ...input, target: child.target, fields: child.fields.fields, principal: context.principal,
                resources, scope }, context.dateFields, context.delivery);
            requireValue(same(expected.definition, request.candidate.input.definition), 'CodecCandidateMismatch', 'definition');
        }
        else if (this.operation === 'create')
            requireValue(same(await this.fields(context.input.fieldSource), context.fields), 'FieldSourceMismatch', 'fields');
        else {
            requireValue(step.definition.dependencyStepKeys.includes(String(context.createStepKey)), 'MissingNotificationDependency', 'step');
            const confirmed = await new NativeNotificationAdapter(this.identity, 'create').confirmedNotification(store, String(context.createStepKey), Number(context.createAttempt));
            const baseline = await new NotificationBaselineReader(String(context.baselineDirectory), this.identity, store).confirmed(confirmed);
            requireValue(same(baseline.wire, context.baselineWire)
                && same(baseline.definition, request.candidate.input.baseline) && same(baseline.action.source.ref, current.readAction.snapshots[0]), 'UntrustedNotificationBaseline', 'baseline');
        }
        const expected = encodeNotification(request.candidate.input.definition, requireListTarget(step.definition.target), request.candidate.input.operation, context.baselineWire);
        requireValue(same(expected, request.arguments), 'CodecCandidateMismatch', 'arguments');
        return { run, step, current, request, context };
    }
    async restorePrepared(store, revision, stepKey, attempt) {
        const fixed = await this.fixed(store, stepKey, attempt);
        requireValue(fixed.run.revision === revision, 'RevisionConflict', 'revision');
        return deepFreeze(structuredClone(fixed.request));
    }
    async verifyAuthority() {
        const source = this.authoritySource;
        if (!source)
            return;
        const lock = 'ref' in source ? source.ref.release : source.lock;
        await new LocalResourceCatalog({ releaseDirectory: source.releaseDirectory, lock }).verifyRelease();
    }
    async submitHandoff(store, revision, stepKey, attempt) {
        await this.verifyAuthority();
        await this.fixed(store, stepKey, attempt);
        return store.fileHandoff(this.identity, revision, stepKey, attempt, 'Submit', this.binding, connectionOf(this.identity));
    }
    async dispatchGate(store, revision, action) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        await this.verifyAuthority();
        await this.fixed(store, action.stepKey, action.attempt);
        const claim = await store.claimNativeDispatch(this.identity, revision, action);
        return { ...claim, call: { action, toolName: this.binding.toolName, registeredToolName: registeredTool('appbuilder_list_object_write'), arguments: claim.request.arguments } };
    }
    async acceptResponse(store, revision, action, response) {
        requireValue(same(action.identity, this.identity) && same(action.binding, this.binding) && action.kind === 'Submit', 'FileActionMismatch', 'action');
        await this.fixed(store, action.stepKey, action.attempt);
        let result, body;
        try {
            body = parseMcpBody({ ...response, isError: false });
            result = decodeStatusReceipt(body, { ListId: requireListTarget(action.target).listId, Kind: 'Notification', ObjectIds: [requireListTarget(action.target).objectId] }, response.isError === true);
        }
        catch {
            result = interruptedSubmission('Transport', 'InvalidMcpContent');
        }
        if (result.status !== 'Succeeded')
            try {
                const raw = { ...object(object(body, 'response').Receipt, 'Receipt'), kind: 'McpList' };
                validateReceipt(raw);
                const receipt = raw;
                if (receipt.ListId === requireListTarget(action.target).listId && receipt.Kind === 'Notification' && same(receipt.ObjectIds, [requireListTarget(action.target).objectId]))
                    result = validateResult({ ...result, partialReceipts: [...result.partialReceipts, receipt] });
            }
            catch { /* Unrelated observations cannot confirm this object. */ }
        if (response.serverRequestId)
            result = validateResult({ ...result, serverRequestId: response.serverRequestId });
        const accepted = await store.acceptReceipt(this.identity, revision, { action, outcome: { result } });
        return { ...accepted, callSucceeded: result.actualStatus === 0 && response.isError !== true };
    }
    async confirmedNotification(store, stepKey, attempt) {
        const { step, current, request } = await this.fixed(store, stepKey, attempt), r = current.result;
        requireValue(current.state === 'Succeeded' && r?.status === 'Succeeded' && r.actualStatus === 0 && r.receipt?.kind === 'McpList'
            && r.receipt.Kind === 'Notification' && r.receipt.ListId === requireListTarget(step.definition.target).listId && same(r.receipt.ObjectIds, [requireListTarget(step.definition.target).objectId]), 'NotificationNotReceiptConfirmed', 'result');
        return deepFreeze({ notificationId: int64(r.receipt.ObjectIds[0]), listId: r.receipt.ListId, actionRef: current.fileAction.actionRef,
            stepKey, attempt, requestHash: request.requestHash, proof: 'WriteAcknowledged' });
    }
}
