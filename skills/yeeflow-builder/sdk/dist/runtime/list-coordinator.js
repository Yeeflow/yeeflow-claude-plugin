import { isAtomicNativeConnection } from './atomic-native-policy.js';
import { isNativeHost } from '../contracts/native-host.js';
import basicListExecution from '../contracts/basic-list-execution.generated.js';
import { requireListTarget } from './step-record.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { prepareBasicList, prepareFields } from '../core/index.js';
import { encodeBasicList, parseMcpBody, validateFormWire } from '../adapters/index.js';
import pins from '../contracts/native-basic-list.generated.js';
import { contentHash } from './protocol.js';
import { asJson, checkIdentity, checkedRun, currentAttempt, same } from './step-record.js';
import { validateStandardListFieldOrder } from './standard-list-defaults.js';
const rootKey = 'create-list';
const childKeys = ['fields', 'default-form', 'default-view', 'display'];
const kinds = ['BasicList', 'Fields', 'Form', 'View', 'FormDisplay', 'Notification'];
const modes = ['Create', 'Create', 'Update', 'Update', 'Update', 'Create'];
const requiredKeys = (plan) => [rootKey, ...childKeys.filter(key => key !== 'fields' || plan.fields.length > 0), ...(plan.notificationId ? ['notification'] : [])];
const guid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
// Older independently prepared Fields requests retain allocations in the built rules only.
function confirmedFieldAddition(intent, saved) {
    if (intent.generatedIds !== undefined || intent.type !== 'radio' || intent.rules?.show_color !== true)
        return intent;
    const rules = object(saved.Rules, 'field.Rules');
    requireValue(Array.isArray(rules.color_choices), 'InvalidConfirmedRadioChoices', intent.internalName);
    const generatedIds = rules.color_choices.map(choice => text(object(choice, 'color_choices').key, 'color_choices.key'));
    requireValue(Array.isArray(intent.rules.choices) && generatedIds.length === intent.rules.choices.length
        && generatedIds.every(id => guid.test(id))
        && new Set(generatedIds.map(id => id.toLowerCase())).size === generatedIds.length, 'InvalidConfirmedRadioChoices', intent.internalName);
    return { ...intent, generatedIds };
}
function checkPlan(plan) {
    exact(plan, ['applicationId', 'listId', 'title', 'description', 'fields'], ['notificationId', 'titleFieldId', 'systemFieldMode', 'titleFieldOptions', 'fieldOrder'], 'plan');
    int64(plan.applicationId);
    int64(plan.listId);
    text(plan.title, 'title');
    requireValue(plan.title.trim().length > 0 && typeof plan.description === 'string' && Array.isArray(plan.fields), 'ListPlanOutsideScope', 'plan');
    if (Object.hasOwn(plan, 'notificationId'))
        int64(plan.notificationId, 'notificationId');
    if (Object.hasOwn(plan, 'systemFieldMode'))
        requireValue(plan.systemFieldMode === 'ServerDefault' && !Object.hasOwn(plan, 'titleFieldId'), 'InvalidSystemFieldMode', 'plan');
    const ids = [plan.listId, ...(plan.notificationId ? [int64(plan.notificationId)] : [])];
    if (Object.hasOwn(plan, 'titleFieldId'))
        ids.push(int64(plan.titleFieldId, 'titleFieldId'));
    if (Object.hasOwn(plan, 'titleFieldOptions')) {
        requireValue(plan.titleFieldId, 'BasicListTitleFieldRequired', 'titleFieldOptions');
        const options = exact(plan.titleFieldOptions, [], ['titleFieldDisplayName', 'titleFieldPlaceholder', 'titleFieldRequired'], 'titleFieldOptions');
        for (const key of ['titleFieldDisplayName', 'titleFieldPlaceholder'])
            if (Object.hasOwn(options, key))
                requireValue(typeof options[key] === 'string', 'InvalidTitleFieldOptions', key);
        if (Object.hasOwn(options, 'titleFieldRequired'))
            requireValue(typeof options.titleFieldRequired === 'boolean', 'InvalidTitleFieldOptions', 'titleFieldRequired');
    }
    const names = new Set(), internal = new Set();
    for (const field of plan.fields) {
        exact(field, ['fieldId', 'displayName', 'internalName', 'type'], ['defaultValue', 'isUnique', 'rules', 'generatedIds'], 'field');
        ids.push(int64(field.fieldId));
        const name = ordinalIgnoreCaseKey(text(field.displayName, 'displayName')), key = ordinalIgnoreCaseKey(text(field.internalName, 'internalName'));
        if (plan.titleFieldId || plan.systemFieldMode)
            requireValue(name !== 'TITLE' && key !== 'TITLE', 'DuplicateTitleField', 'fields');
        text(field.type, 'type');
        requireValue(!names.has(name) && !internal.has(key), 'InvalidListFields', 'fields');
        names.add(name);
        internal.add(key);
    }
    requireValue(new Set(ids).size === ids.length, 'DuplicateListIdentity', 'plan');
    validateStandardListFieldOrder(plan.fieldOrder, ['Title', ...plan.fields.map(field => trimBuilderWhitespace(field.internalName))]);
}
export function basicListPlanHash(plan) { checkPlan(plan); return contentHash(asJson(plan)); }
function target(plan, objectId = plan.listId) {
    return { applicationId: plan.applicationId, listId: plan.listId, objectId, listType: 1 };
}
export function basicListRootStep(plan) {
    return { stepKey: rootKey, target: target(plan), objectKind: 'BasicList', operation: 'Create', dependencyStepKeys: [] };
}
export function readUnboundListFormDisplay(value) {
    if (value === undefined || value === null)
        return {};
    requireValue(typeof value === 'string', 'IncompleteDisplayBaseline', 'LayoutView');
    const display = object(JSON.parse(value), 'LayoutView');
    requireValue(['add', 'edit', 'view'].every(key => !Object.hasOwn(display, key)), 'ListChildrenAlreadyInitialized', 'LayoutView');
    return display;
}
/** Exact identity evidence only; no status-name or client-reserved-ID completion shortcuts. */
function confirmed(step) {
    const a = currentAttempt(step), result = a.result, request = a.prepared?.request, receipt = result?.receipt;
    if (a.state !== 'Succeeded' || result?.status !== 'Succeeded' || result.actualStatus !== 0 || !a.fileAction || !request || receipt?.kind !== 'McpList')
        return [];
    const kind = step.definition.objectKind === 'BasicList' || step.definition.objectKind === 'FormDisplay' ? 'List' : step.definition.objectKind;
    const ids = request.candidate.input.objectKind === 'Fields' ? request.candidate.input.definition.Upserts.map(f => f.FieldID) : [requireListTarget(step.definition.target).objectId];
    return receipt.Kind === kind && receipt.ListId === requireListTarget(step.definition.target).listId && receipt.Deleted === false
        && (!receipt.DeletedIds || receipt.DeletedIds.length === 0) && same(receipt.ObjectIds, ids) ? receipt.ObjectIds : [];
}
/** Thin local sequencing over the existing Store. Handlers own Facade/Codec/Hard Validation and host handoff. */
export class ListCoordinator {
    store;
    advancing = false;
    plan;
    identity;
    constructor(store, identity, plan) {
        this.store = store;
        checkIdentity(identity);
        requireValue(identity.planHash === basicListPlanHash(plan), 'ListPlanBindingMismatch', 'planHash');
        requireValue(isNativeHost(identity.host) && (identity.environment === 'uat' || isAtomicNativeConnection(identity)), 'ListCoordinatorOutsideScope', 'identity');
        requireValue(identity.environment !== 'production' || !plan.notificationId, 'ProductionOperationUnavailable', 'notification');
        this.identity = deepFreeze(structuredClone(identity));
        this.plan = deepFreeze(structuredClone(plan));
    }
    start() { return this.store.createRun(this.identity, [basicListRootStep(this.plan)]); }
    confirmed(step) {
        const ids = confirmed(step), input = currentAttempt(step).prepared?.request?.candidate.input;
        if (!ids.length || !input)
            return [];
        if (input.objectKind === 'BasicList' && !same(input.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition))
            return [];
        if (step.definition.stepKey === 'default-view' && input.objectKind === 'View'
            && (input.definition.IsDefault !== true || input.definition.Type !== 0))
            return [];
        if (input.objectKind === 'Fields') {
            if (!same(input.definition.Upserts.map(f => f.FieldID), this.plan.fields.map(f => f.fieldId))
                || !input.definition.Upserts.every((f, i) => f.ListID === this.plan.listId && f.Type === this.plan.fields[i].type
                    && f.DisplayName === this.plan.fields[i].displayName && f.InternalName === this.plan.fields[i].internalName))
                return [];
            const context = input.resources.filter(resource => resource.relativePath === 'defaults/datalist/field/fixed-read.json');
            // Old retained requests without configurable intent remain observable.
            if (context.length || this.plan.fields.some(field => ['defaultValue', 'rules', 'isUnique'].some(key => Object.hasOwn(field, key)))) {
                if (context.length !== 1)
                    return [];
                const captured = object(JSON.parse(context[0].content), 'fields/context');
                if (!same(captured.approved, this.approvedFields()))
                    return [];
                const rebuilt = prepareFields({ target: requireListTarget(step.definition.target),
                    baseline: captured.baseline,
                    additions: this.plan.fields.map((field, index) => confirmedFieldAddition(field, input.definition.Upserts[index])),
                    approved: this.approvedFields(), resources: input.resources,
                    ...(typeof captured.currentTime === 'string' ? { currentTime: captured.currentTime } : {}),
                    ...(captured.timeZone === undefined ? {} : { timeZone: asJson(captured.timeZone) }) }, captured.lookupSources);
                if (!same(rebuilt.added, input.definition.Upserts))
                    return [];
            }
        }
        return ids;
    }
    async run() {
        const run = await this.store.loadRun(this.identity.runId);
        requireValue(same(run.identity, this.identity), 'ListPlanBindingMismatch', 'identity');
        checkedRun(run);
        const keys = requiredKeys(this.plan);
        requireValue(run.steps.length === 1 || run.steps.length === keys.length, 'IncompleteListSteps', 'steps');
        requireValue(same(run.steps[0].definition, basicListRootStep(this.plan)), 'ListPlanBindingMismatch', 'root');
        const form = run.steps.find(step => step.definition.stepKey === 'default-form');
        for (const [i, step] of run.steps.entries()) {
            const j = [rootKey, ...childKeys, 'notification'].indexOf(step.definition.stepKey);
            requireValue(step.definition.stepKey === keys[i] && requireListTarget(step.definition.target).applicationId === this.plan.applicationId
                && requireListTarget(step.definition.target).listId === this.plan.listId && requireListTarget(step.definition.target).listType === 1, 'ListPlanBindingMismatch', 'steps');
            if (i)
                requireValue(same(step.definition.dependencyStepKeys, [keys[i - 1]]), 'ListStepOrderMismatch', 'dependencies');
            const expected = j === 2 || j === 3 ? form.definition.operation : modes[j];
            const mixedDefaults = j === 3 && this.identity.environment === 'uat' && ['Create', 'Update'].includes(step.definition.operation);
            requireValue(step.definition.objectKind === kinds[j] && (step.definition.operation === expected || mixedDefaults)
                && (!(j === 2 || j === 3) || ['Create', 'Update'].includes(step.definition.operation)), 'ListStepOrderMismatch', 'operation');
            if ([1, 4].includes(j))
                requireValue(requireListTarget(step.definition.target).objectId === this.plan.listId, 'ListPlanBindingMismatch', 'target');
            if (j === 5)
                requireValue(requireListTarget(step.definition.target).objectId === this.plan.notificationId, 'ListPlanBindingMismatch', 'notification');
            if (j === 2 || j === 3)
                requireValue(step.definition.identitySource
                    && same(step.definition.identitySource, form.definition.identitySource), 'DefaultIdentitySourceMissing', 'identitySource');
        }
        return run;
    }
    /** Host supplied necessary identity read. It neither verifies a save nor attests host authentication. */
    async attachDefaults(revision, metadata, missingViewId, missingFormId) {
        const newViewId = missingViewId === undefined ? undefined : int64(missingViewId, 'missingViewId');
        const newFormId = missingFormId === undefined ? undefined : int64(missingFormId, 'missingFormId');
        requireValue(newFormId === undefined || (newViewId === undefined && this.identity.environment === 'uat'), 'DefaultRecoveryOutsideScope', 'identities');
        const captured = structuredClone(asJson(metadata));
        const run = await this.run();
        requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, 'ListNotReceiptConfirmed', rootKey);
        const response = object(parseMcpBody(captured), 'metadata');
        requireValue(response.Status === 0, 'ListIdentityReadUnavailable', 'Status');
        const data = object(response.Data, 'metadata.Data');
        requireValue(data.ListId === this.plan.listId && data.ListSetId === this.plan.applicationId && data.Type === 1 && data.ReadOnly === false, 'ListIdentityReadMismatch', 'metadata');
        const index = object(data.ObjectIndex, 'ObjectIndex');
        requireValue(Array.isArray(index.Items)
            && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'IncompleteObjectIndex', 'Items');
        const items = index.Items.map(v => object(v, 'item'));
        const forms = items.filter(v => v.Kind === 'Form');
        let formId = newFormId;
        if (formId !== undefined) {
            requireValue(Object.hasOwn(data, 'LayoutView'), 'IncompleteDisplayBaseline', 'LayoutView');
            readUnboundListFormDisplay(data.LayoutView);
            requireValue(forms.length === 0 && !items.some(item => item.ObjectID === newFormId), 'DefaultIdentityUnavailable', 'ObjectIndex');
        }
        else {
            requireValue(typeof data.LayoutView === 'string', 'IncompleteDisplayBaseline', 'LayoutView');
            const display = object(JSON.parse(data.LayoutView), 'LayoutView');
            formId = int64(display.add, 'add');
            requireValue(display.edit === formId && display.view === formId, 'AmbiguousDefaultForm', 'LayoutView');
            requireValue(forms.filter(item => item.Type === 1 && item.ObjectID === formId).length === 1, 'DefaultIdentityUnavailable', 'ObjectIndex');
        }
        const layouts = items.filter(v => v.Kind === 'View'), defaults = layouts.filter(v => v.IsDefault === true);
        requireValue(newViewId === undefined ? defaults.length === 1 && defaults[0].Type === 0
            && (newFormId === undefined || layouts.every(item => typeof item.IsDefault === 'boolean'))
            : this.identity.environment === 'uat' && layouts.length === 0 && !items.some(item => item.ObjectID === newViewId), 'DefaultIdentityUnavailable', 'ObjectIndex');
        const viewId = newViewId ?? int64(defaults[0].ObjectID), ids = [this.plan.listId, formId, viewId, ...this.plan.fields.map(f => f.fieldId),
            ...(this.plan.titleFieldId ? [this.plan.titleFieldId] : []), ...(this.plan.notificationId ? [this.plan.notificationId] : [])];
        requireValue(new Set(ids).size === ids.length, 'DuplicateListIdentity', 'defaults');
        return this.appendChildren(run, revision, response, formId, viewId, newFormId === undefined ? 'Update' : 'Create', newViewId === undefined ? 'Update' : 'Create');
    }
    /** Empty observed index permits planned child Create IDs; these IDs are not observed saved defaults. */
    async initializeChildren(revision, metadata, identities) {
        asJson({ metadata, identities });
        const captured = structuredClone({ metadata, identities });
        const selected = object(captured.identities, 'identities');
        exact(selected, ['formId', 'viewId'], [], 'identities');
        const formId = int64(selected.formId, 'formId'), viewId = int64(selected.viewId, 'viewId');
        const run = await this.run();
        requireValue(!run.cancelled && this.confirmed(run.steps[0]).length === 1, 'ListNotReceiptConfirmed', rootKey);
        const response = object(parseMcpBody(captured.metadata), 'metadata');
        requireValue(response.Status === 0, 'ListIdentityReadUnavailable', 'Status');
        const data = object(response.Data, 'Data'), index = object(data.ObjectIndex, 'ObjectIndex');
        requireValue(data.ListId === this.plan.listId && data.ListSetId === this.plan.applicationId && data.Type === 1 && data.ReadOnly === false, 'ListIdentityReadMismatch', 'metadata');
        requireValue(Array.isArray(index.Items) && index.Items.length === 0
            && (index.TotalCount === undefined || index.TotalCount === 0), 'ListChildrenAlreadyInitialized', 'ObjectIndex');
        readUnboundListFormDisplay(data.LayoutView);
        const ids = [this.plan.listId, formId, viewId, ...this.plan.fields.map(f => f.fieldId),
            ...(this.plan.titleFieldId ? [this.plan.titleFieldId] : []), ...(this.plan.notificationId ? [this.plan.notificationId] : [])];
        requireValue(new Set(ids).size === ids.length, 'DuplicateListIdentity', 'identities');
        return this.appendChildren(run, revision, response, formId, viewId, 'Create');
    }
    appendChildren(run, revision, response, formId, viewId, operation, viewOperation = operation) {
        const identitySource = { kind: 'McpNecessaryIdentityRead', responseHash: contentHash(asJson(response)) };
        const definitions = [
            ...(this.plan.fields.length ? [{ stepKey: 'fields', target: target(this.plan), objectKind: 'Fields', operation: 'Create', dependencyStepKeys: [rootKey] }] : []),
            { stepKey: 'default-form', target: target(this.plan, formId), objectKind: 'Form', operation, dependencyStepKeys: [this.plan.fields.length ? 'fields' : rootKey], identitySource },
            { stepKey: 'default-view', target: target(this.plan, viewId), objectKind: 'View', operation: viewOperation, dependencyStepKeys: ['default-form'], identitySource },
            { stepKey: 'display', target: target(this.plan), objectKind: 'FormDisplay', operation: 'Update', dependencyStepKeys: ['default-view'] },
            ...(this.plan.notificationId ? [{ stepKey: 'notification', target: target(this.plan, this.plan.notificationId), objectKind: 'Notification',
                    operation: 'Create', dependencyStepKeys: ['display'] }] : [])
        ];
        requireValue(run.revision === revision, 'RevisionConflict', 'revision');
        if (run.steps.length > 1) {
            requireValue(same(run.steps.slice(1).map(s => s.definition), definitions), 'DefaultIdentityChanged', 'steps');
            return run;
        }
        return this.store.appendSteps(this.identity, revision, definitions);
    }
    receipt(run) {
        const requiredStepKeys = requiredKeys(this.plan), missingStepKeys = requiredStepKeys.filter(k => !run.steps.some(s => s.definition.stepKey === k));
        const steps = run.steps.flatMap(s => s.attempts.map(a => ({
            stepKey: s.definition.stepKey, attempt: a.attempt, operationId: a.operationId, state: a.state,
            ...(a.fileAction ? { actionRef: a.fileAction.actionRef } : {}), ...(a.prepared?.request ? { requestHash: a.prepared.request.requestHash } : {}),
            ...(a.result ? { result: a.result } : {}), confirmedIds: a === currentAttempt(s) ? this.confirmed(s).map(id => int64(id)) : []
        })));
        const unresolved = run.steps.find(s => this.confirmed(s).length === 0), a = unresolved && currentAttempt(unresolved);
        const status = run.cancelled ? 'Cancelled' : !unresolved && missingStepKeys.length === 0 ? 'Succeeded'
            : a?.state === 'WaitingManual' || a?.state === 'Submitting' || a?.state === 'Succeeded' ? 'Unknown'
                : a?.state === 'Failed' ? 'RepairRequired' : !unresolved ? 'WaitingIdentity' : 'Ready';
        return deepFreeze({ runId: run.identity.runId, planRef: run.identity.planRef, planHash: run.identity.planHash, revision: run.revision, status,
            requiredStepKeys, missingStepKeys, steps, cancelled: run.cancelled, proof: status === 'Succeeded' ? 'WriteAcknowledged' : 'Incomplete',
            ...(status === 'Ready' && unresolved ? { nextStepKey: unresolved.definition.stepKey } : {}) });
    }
    async summary() { return this.receipt(await this.run()); }
    async resume(revision) { await this.run(); return this.receipt(await this.store.resume(this.identity, revision)); }
    /** At most one selected step; no automatic retry, polling, compensation or replacement storage pipeline. */
    async advance(handler) {
        requireValue(!this.advancing, 'ListCoordinatorBusy', 'advance');
        this.advancing = true;
        try {
            const run = await this.run(), receipt = this.receipt(run);
            requireValue(receipt.status === 'Ready' && receipt.nextStepKey, 'ListStepPaused', receipt.status);
            const step = run.steps.find(s => s.definition.stepKey === receipt.nextStepKey);
            if (step.definition.objectKind === 'BasicList' && isAtomicNativeConnection(this.identity))
                this.requireNativeCreate(currentAttempt(step).prepared?.request);
            const fields = ['Form', 'View', 'FormDisplay', 'Notification'].includes(step.definition.objectKind) ? this.fieldContext(run) : undefined;
            await handler(deepFreeze(structuredClone(step.definition)), currentAttempt(step).attempt, fields);
            return await this.summary();
        }
        finally {
            this.advancing = false;
        }
    }
    async repair(revision, stepKey, attempt) {
        const run = await this.run(), receipt = this.receipt(run), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(receipt.status === 'RepairRequired' && step && run.steps.find(s => this.confirmed(s).length === 0) === step, 'ListRepairOutsideScope', stepKey);
        return this.receipt(await this.store.newAttempt(this.identity, revision, stepKey, attempt));
    }
    /** Receipt-confirmed fields from this List's retained request; never reload metadata to supplement identity. */
    fieldContext(run) {
        if (this.plan.fields.length === 0)
            return deepFreeze({ listId: this.plan.listId, definitionProof: 'HardValidatedFixedRequest', fields: [] });
        const step = run.steps.find(s => s.definition.stepKey === 'fields'), a = step && currentAttempt(step), input = a?.prepared?.request?.candidate.input;
        requireValue(step && this.confirmed(step).length === this.plan.fields.length && input?.objectKind === 'Fields', 'FieldsNotReceiptConfirmed', 'fields');
        return deepFreeze({ listId: this.plan.listId, definitionProof: 'HardValidatedFixedRequest', fields: input.definition.Upserts.map(field => ({ field,
                proof: 'WriteAcknowledged', definitionProof: 'HardValidatedFixedRequest', isFilterMapping: 'unavailable', actionRef: a.fileAction.actionRef, runId: run.identity.runId })) });
    }
    async fields() { return this.fieldContext(await this.run()); }
    approvedFields() {
        return deepFreeze(this.plan.fields.map(({ fieldId, generatedIds, ...intent }) => structuredClone(intent)));
    }
    formContext(run) {
        const step = run.steps.find(s => s.definition.stepKey === 'default-form');
        requireValue(step && this.confirmed(step).length === 1, 'FormNotReceiptConfirmed', 'default-form');
        const a = currentAttempt(step);
        return deepFreeze({ formId: requireListTarget(step.definition.target).objectId, listId: this.plan.listId, stepKey: 'default-form', attempt: a.attempt,
            actionRef: a.fileAction.actionRef, requestHash: a.prepared.request.requestHash, proof: 'WriteAcknowledged' });
    }
    async form() { return this.formContext(await this.run()); }
    /** Preparation selects only the next unresolved child. Restoration may inspect its original fixed attempt. */
    async childContext(revision, stepKey, attempt, purpose = 'Prepare') {
        const run = await this.run(), step = run.steps.find(s => s.definition.stepKey === stepKey);
        requireValue(run.revision === revision, 'RevisionConflict', 'revision');
        requireValue(step && stepKey !== rootKey && currentAttempt(step).attempt === attempt && ['Prepare', 'Restore'].includes(purpose), 'ListChildOutsideScope', stepKey);
        if (purpose === 'Prepare')
            requireValue(!run.cancelled && this.receipt(run).nextStepKey === stepKey, 'ListStepPaused', stepKey);
        requireValue(this.confirmed(run.steps[0]).length === 1 && step.definition.dependencyStepKeys.every(key => {
            const parent = run.steps.find(s => s.definition.stepKey === key);
            return parent && this.confirmed(parent).length > 0;
        }), 'ListPrefixNotReceiptConfirmed', stepKey);
        return deepFreeze({ runId: run.identity.runId, revision, stepKey, attempt,
            objectKind: step.definition.objectKind, operation: step.definition.operation,
            target: structuredClone(requireListTarget(step.definition.target)),
            ...(stepKey !== 'fields' ? { fields: this.fieldContext(run) } : {}),
            ...(stepKey === 'display' ? { form: this.formContext(run) } : {}),
            ...(step.definition.identitySource ? { identitySource: structuredClone(step.definition.identitySource) } : {}) });
    }
    async notificationScope() {
        requireValue(this.plan.notificationId, 'NotificationOutsidePlan', 'notification');
        const context = await this.fields();
        return deepFreeze({ applicationId: this.plan.applicationId, listId: this.plan.listId, title: this.plan.title + ' Notification',
            fieldIds: context.fields.map(f => f.field.FieldID), fieldActionRef: context.fields[0]?.actionRef ?? currentAttempt((await this.run()).steps[0]).fileAction.actionRef, fieldRunId: this.identity.runId });
    }
    /** Never treat product initialization/local placeholders as a native safe Create contract. */
    requireNativeCreate(request) {
        requireValue(request, 'BasicListSafetyUnconfirmed', pins.safety.issueId);
        requireValue(this.plan.titleFieldId || this.plan.systemFieldMode === 'ServerDefault', 'BasicListTitleFieldRequired', 'plan/titleFieldId');
        requireValue(request && request.binding.adapterBinding === basicListExecution.adapterBinding && request.binding.operation === 'create'
            && request.candidate.input.objectKind === 'BasicList' && same(request.candidate.input.target, target(this.plan))
            && same(request.candidate.input.definition, prepareBasicList(target(this.plan), this.plan.title, this.plan.description, request.candidate.input.resources, this.plan.titleFieldId, this.plan.titleFieldOptions).input.definition)
            && same(request.arguments, encodeBasicList(request.candidate.input.definition, target(this.plan))), 'BasicListSafetyUnconfirmed', pins.safety.issueId);
        validateFormWire(request.arguments, pins.createOperation.InputSchema);
    }
    draft(resources) {
        const candidate = prepareBasicList(target(this.plan), this.plan.title, this.plan.description, resources, this.plan.titleFieldId, this.plan.titleFieldOptions);
        requireValue(candidate.input.objectKind === 'BasicList', 'InvalidBasicList', 'candidate');
        const argumentsValue = encodeBasicList(candidate.input.definition, requireListTarget(candidate.input.target));
        validateFormWire(argumentsValue, pins.createOperation.InputSchema);
        return deepFreeze({ candidate, arguments: argumentsValue, nativeExecution: 'Blocked', issueId: pins.safety.issueId,
            safety: pins.safety, proof: 'HardValidatedLocalDraft', automaticReadback: false, automaticReplay: false });
    }
}
