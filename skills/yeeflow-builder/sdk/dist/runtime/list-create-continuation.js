import { randomUUID } from 'node:crypto';
import { exact, int64, object, requireValue, text } from '../contracts/values.js';
import { collectFieldLookupBindings, dataListLookupSourceIssue } from '../core/index.js';
import { parseMcpBody, decodeUatMetadataReadV2 } from '../adapters/index.js';
import { currentCliResourceSnapshot } from './cli-release.js';
import { listDefaultReadbackCalls, listDefaultReadbackResult, listDefaultStep, listFieldsReadbackCalls, LIST_FIELDS_ABSENT } from './basic-list-create-readback.js';
import { NativeBasicListAdapter } from './native-basic-list.js';
import { NativeFieldsAdapter } from './native-fields.js';
import { NativeFormAdapter } from './native-form.js';
import { NativeViewAdapter } from './native-view.js';
import { listCurrentResources } from './list-current-resources.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { allocateStandardListDefaultFormControls, buildStandardListDefaultViewColumns, planStandardListDefaults, resolveStandardListDefaultFields, STANDARD_LIST_DEFAULT_VIEW_URL, verifyStandardListDefaultsReadback } from './standard-list-defaults.js';
import { currentAttempt, requireListTarget, same } from './step-record.js';
function route(step) {
    switch (step.objectKind) {
        case 'BasicList':
            return { prepare: 'list prepare-create', profiles: ['ListAgent'], settings: {} };
        case 'Fields':
            return { prepare: 'list prepare-child', profiles: ['ListAgent'], settings: {} };
        case 'Form':
            return { prepare: 'list prepare-child', bindReads: 'list bind-child-reads', profiles: ['ListFormAgent'], settings: {
                    formOperation: step.operation === 'Create' ? 'form' : 'form-update',
                } };
        case 'View':
            return step.operation === 'Create'
                ? { prepare: 'native prepare-layout-create', bindReads: 'native read-layout-handoff', profiles: ['ListLayoutAgent', 'FilterPlanningAgent'],
                    settings: { url: STANDARD_LIST_DEFAULT_VIEW_URL, nativeOperation: 'create' } }
                : { prepare: 'list prepare-child', bindReads: 'list bind-child-reads', profiles: ['ListAgent'], settings: { nativeOperation: 'update' } };
        case 'FormDisplay':
            return { prepare: 'list prepare-child', bindReads: 'list bind-child-reads', profiles: ['ListAgent'], settings: { formOperation: 'display' } };
        default:
            requireValue(false, 'ListCreateContinuationOutsideScope', step.stepKey);
    }
}
function selected(coordinator, receipt, revision) {
    requireValue(!coordinator.plan.notificationId, 'ListCreateContinuationOutsideScope', 'notification');
    if (revision !== undefined)
        requireValue(receipt.revision === revision, 'RevisionConflict', 'revision');
    return receipt.nextStepKey;
}
function preparationUpgrade(run, release) {
    const current = release.components.resources.current.release;
    const retained = run.steps.flatMap(step => step.attempts.flatMap(attempt => attempt.prepared?.snapshots ?? []))
        .find(snapshot => !same(snapshot.ref.release, current));
    if (retained)
        return { code: 'RunSnapshotBindingMismatch', requiredResourceVersion: retained.ref.release.resourceVersion,
            installedResourceVersion: current.resourceVersion, recovery: 'OriginalPublicationOrCompatibleMigrationRequired' };
}
export async function listRunPreparationUpgrade(coordinator, release, revision) {
    const receipt = await coordinator.summary();
    const run = await coordinator.store.loadRun(coordinator.identity.runId);
    requireValue(run.revision === revision && receipt.revision === revision, 'RevisionConflict', 'revision');
    return preparationUpgrade(run, release);
}
export function listFieldLookupReads(plan) {
    const sources = new Map();
    for (const field of plan.fields) {
        const issue = field.type === 'lookup' ? dataListLookupSourceIssue(field.rules) : undefined;
        requireValue(!issue, 'ListLookupSourceRequired', `fields.${field.internalName}.${issue?.path ?? 'Rules'}`);
        if (!field.rules || typeof field.rules !== 'object' || Array.isArray(field.rules))
            continue;
        const bindings = collectFieldLookupBindings(field.type, field.rules, null, (path, message) => {
            requireValue(false, 'InvalidListLookupSource', `fields.${field.internalName}.${path}: ${message}`);
        });
        for (const binding of bindings) {
            const listId = int64(binding.listId, 'Lookup source ListID');
            const applicationId = int64(binding.listSetId ?? plan.applicationId, 'Lookup source ListSetID');
            requireValue(!sources.has(listId) || sources.get(listId)?.applicationId === applicationId, 'ConflictingListLookupSource', listId);
            sources.set(listId, { applicationId, listId });
        }
    }
    return [...sources.values()].map(arguments_ => ({ toolName: 'appbuilder_list_metadata_get', arguments: arguments_ }));
}
export async function listCreateContinuation(coordinator, release, signal) {
    const receipt = await coordinator.summary();
    const key = selected(coordinator, receipt);
    const { applicationId, listId } = coordinator.plan;
    const metadata = { toolName: 'appbuilder_list_metadata_get', arguments: { applicationId, listId } };
    if (receipt.status === 'Unknown' && receipt.steps.some(step => step.stepKey === 'create-list'
        && step.state === 'WaitingManual' && step.result?.status === 'Unknown')) {
        return { ...receipt, continuation: { command: 'list reconcile-create',
                input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision } } };
    }
    if (['Unknown', 'Cancelled'].includes(receipt.status) && receipt.steps.some(step => step.stepKey === 'fields'
        && step.state === 'WaitingManual' && step.result?.status === 'Unknown' && !step.result.partialReceipts.length)) {
        return { ...receipt, continuation: { command: 'list reconcile-fields',
                input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision } } };
    }
    if (receipt.status === 'RepairRequired') {
        const field = receipt.steps.filter(step => step.stepKey === 'fields').at(-1);
        if (field?.state === 'Failed' && field.result?.error?.code === LIST_FIELDS_ABSENT) {
            return { ...receipt, continuation: { command: 'run new-attempt',
                    input: { identity: coordinator.identity, revision: receipt.revision, stepKey: field.stepKey, attempt: field.attempt } } };
        }
    }
    if (receipt.status === 'Unknown') {
        const run = await coordinator.store.loadRun(coordinator.identity.runId);
        requireValue(run.revision === receipt.revision, 'RevisionConflict', 'revision');
        const step = run.steps.find(entry => {
            if (!['default-form', 'default-view', 'display'].includes(entry.definition.stepKey))
                return false;
            const attempt = currentAttempt(entry);
            return attempt.prepared?.objectPlanHash && attempt.state === 'WaitingManual' && attempt.result?.status === 'Unknown'
                && !attempt.result.partialReceipts.length && entry.definition.operation === (entry.definition.stepKey === 'display' ? 'Update' : 'Create');
        });
        if (step)
            return { ...receipt, continuation: { command: 'list reconcile-default',
                    input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision, stepKey: step.definition.stepKey } } };
    }
    if (receipt.status === 'WaitingIdentity') {
        const upgrade = await listRunPreparationUpgrade(coordinator, release, receipt.revision);
        if (upgrade)
            return { ...receipt, upgrade };
        return { ...receipt, continuation: { command: 'list initialize-children', calls: { metadata,
                    ids: { toolName: 'utils_generate_ids', arguments: { count: 2 } } } } };
    }
    if (!key)
        return receipt;
    const run = await coordinator.store.loadRun(coordinator.identity.runId);
    requireValue(run.revision === receipt.revision, 'RevisionConflict', 'revision');
    const step = run.steps.find(entry => entry.definition.stepKey === key);
    const attempt = currentAttempt(step);
    if (attempt.prepared) {
        return { ...receipt, continuation: { command: 'list claim-next',
                input: { identity: coordinator.identity, listPlan: coordinator.plan, revision: receipt.revision } } };
    }
    const upgrade = preparationUpgrade(run, release);
    if (upgrade)
        return { ...receipt, upgrade };
    const next = route(step.definition);
    const snapshots = await listRouteSnapshots(release, next.profiles, signal);
    const contract = (target, mode) => ({ toolName: 'appbuilder_list_contract', arguments: { target, mode } });
    const lookupSources = key === 'fields' ? listFieldLookupReads(coordinator.plan) : [];
    const childReads = {
        'create-list': { contract: contract('List', 'Create'),
            components: { toolName: 'appbuilder_component_list', arguments: { applicationId, componentType: 'DataList' } } },
        fields: { contract: contract('Fields', 'Create'), ...listFieldsReadbackCalls(applicationId, listId),
            ...(lookupSources.length ? { lookupSources } : {}) },
        'default-form': { contract: contract('Form', step.definition.operation), metadata },
        'default-view': { contract: contract('View', step.definition.operation), metadata,
            objects: { toolName: 'appbuilder_list_objects_list', arguments: { applicationId, listId } } },
        display: { contract: contract('List', 'Update'), metadata },
    };
    return { ...receipt, continuation: {
            prepare: next.prepare, bindReads: next.bindReads ?? null, settings: next.settings,
            target: step.definition.target, snapshots, attempt: attempt.attempt, stepKey: key,
            calls: childReads[key] ?? null,
        } };
}
async function listRouteSnapshots(release, agents, signal) {
    return Promise.all(agents.map(agentType => currentCliResourceSnapshot(release, agentType, signal)));
}
export function standardListRootSnapshots(release, step, signal) {
    requireValue(step.objectKind === 'BasicList' && step.operation === 'Create', 'ListCreateContinuationOutsideScope', step.stepKey);
    return listRouteSnapshots(release, route(step).profiles, signal);
}
/** All child business inputs derive from the approved parent and verified same-list reads. */
export async function prepareStandardListChild(coordinator, release, revision, titles, reads, logger, signal) {
    const receipt = await coordinator.summary(), key = selected(coordinator, receipt, revision);
    requireValue(key && key !== 'create-list', 'ListStepPaused', receipt.status);
    const { store, identity, plan } = coordinator;
    const run = await store.loadRun(identity.runId);
    requireValue(run.revision === revision, 'RevisionConflict', 'revision');
    const step = run.steps.find(entry => entry.definition.stepKey === key);
    const current = currentAttempt(step), attempt = current.attempt;
    if (current.prepared)
        return { ...receipt, readyToClaim: true };
    const target = requireListTarget(step.definition.target);
    const { form: formTitle, view: viewTitle } = exact(titles, ['form', 'view'], [], 'listDefaultTitles');
    const snapshots = await listRouteSnapshots(release, route(step.definition).profiles, signal);
    const saved = async () => ({ ...await coordinator.summary(), readyToClaim: true });
    if (step.definition.objectKind === 'Fields') {
        const observed = exact(reads, ['fields'], [], 'listChildReads').fields;
        const adapter = new NativeFieldsAdapter(identity, logger);
        const additions = plan.fields.map(field => {
            const choices = field.rules?.choices;
            return field.generatedIds === undefined && field.type === 'radio' && field.rules?.show_color === true && Array.isArray(choices)
                ? { ...field, generatedIds: choices.map(() => randomUUID()) } : field;
        });
        await adapter.prepare(store, revision, key, attempt, observed, snapshots, additions, coordinator.approvedFields());
        return saved();
    }
    if (step.definition.objectKind === 'Form' || step.definition.objectKind === 'FormDisplay') {
        const form = step.definition.objectKind === 'Form';
        const kind = form ? 'form' : 'display';
        const observed = exact(reads, [kind], [], 'listChildReads')[kind];
        const adapter = new NativeFormAdapter(identity, kind, logger, plan);
        if (form) {
            const metadata = object(parseMcpBody(observed.metadata), 'metadata');
            const fields = resolveStandardListDefaultFields(planStandardListDefaults(plan), decodeUatMetadataReadV2(metadata.Data, target));
            const source = snapshots[0];
            const published = await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot, signal);
            const currentResources = await listCurrentResources(source, published, signal);
            const resources = await Promise.all([currentResources.get('samples/datalist/form/default.json', signal), currentResources.sectionSample(signal)]);
            const title = text(formTitle, 'listDefaultTitles.form');
            const ids = allocateStandardListDefaultFormControls(title, fields.form, resources, randomUUID);
            if (!current.readAction)
                revision = (await adapter.bindReads(store, revision, key, attempt, observed, snapshots)).run.revision;
            await adapter.prepareListCreate(store, revision, key, attempt, observed, snapshots, { title, ...ids, standardDefaults: true });
        }
        else {
            const confirmed = await coordinator.form();
            if (!current.readAction)
                revision = (await adapter.bindReads(store, revision, key, attempt, observed, snapshots)).run.revision;
            await adapter.prepareDisplay(store, revision, key, attempt, observed, snapshots, confirmed.stepKey, confirmed.attempt);
        }
        return saved();
    }
    requireValue(step.definition.objectKind === 'View' && step.definition.operation === 'Create', 'StandardListCreationOutsideScope', key);
    const observed = exact(exact(reads, ['view'], [], 'listChildReads').view, ['contract', 'metadata', 'objects', 'views'], [], 'view');
    const adapter = new NativeViewAdapter(identity, 'create', logger);
    const handoff = current.readAction ? { action: current.readAction, run } : await adapter.readHandoff(store, revision, key, attempt, snapshots, true);
    const viewReads = { ...observed, action: handoff.action };
    const context = await adapter.decodeReads(store, handoff.run.revision, viewReads);
    requireValue(context.layoutContext && context.metadata.owner.listType === 1, 'IncompleteLayoutContext', 'view');
    const metadata = object(parseMcpBody(viewReads.metadata), 'metadata');
    const fields = resolveStandardListDefaultFields(planStandardListDefaults(plan), decodeUatMetadataReadV2(metadata.Data, target));
    await adapter.prepareLayoutCreate(store, handoff.run.revision, key, attempt, {
        operation: 'Create', target, owner: context.owner, metadataEvidence: context.metadataEvidence, readActionHash: context.readActionHash,
        fields: context.fields, title: text(viewTitle, 'listDefaultTitles.view'), url: STANDARD_LIST_DEFAULT_VIEW_URL, isDefault: true,
        isItemPerm: false, read: [], columns: [], sort: [], query: [], filter: { operation: 'create', conditions: [] }, fixedKeys: [],
        layout: { type: 0, settings: { layout: buildStandardListDefaultViewColumns(fields) }, context: context.layoutContext },
    }, viewReads, snapshots, plan);
    return saved();
}
function childAdapter(coordinator, step, logger) {
    const { identity } = coordinator;
    switch (step.objectKind) {
        case 'Fields': return new NativeFieldsAdapter(identity, logger);
        case 'Form': return new NativeFormAdapter(identity, step.operation === 'Create' ? 'form' : 'form-update', logger, coordinator.plan);
        case 'View': return new NativeViewAdapter(identity, step.operation === 'Create' ? 'create' : 'update', logger);
        case 'FormDisplay': return new NativeFormAdapter(identity, 'display', logger, coordinator.plan);
        default: requireValue(false, 'ListCreateContinuationOutsideScope', step.stepKey);
    }
}
async function uncertainListChild(coordinator, revision, stepKey, errorCode) {
    selected(coordinator, await coordinator.summary(), revision);
    const { store, identity } = coordinator;
    const run = await store.loadRun(identity.runId);
    requireValue(run.revision === revision, 'RevisionConflict', 'revision');
    const step = run.steps.find(entry => entry.definition.stepKey === stepKey);
    requireValue(step && !run.cancelled, errorCode, stepKey);
    const current = currentAttempt(step);
    const action = current.fileAction, request = current.prepared?.request;
    requireValue(action?.kind === 'Submit' && request, errorCode, stepKey);
    return { store, identity, step, current, action, request };
}
export async function reconcileListFields(coordinator, revision, reads) {
    const receipt = await coordinator.summary();
    selected(coordinator, receipt);
    const step = receipt.steps.filter(entry => entry.stepKey === 'fields').at(-1);
    requireValue(step, 'ListFieldsReadbackUnavailable', 'fields');
    const { store, identity } = coordinator;
    const recovered = await new NativeFieldsAdapter(identity).reconcileUnknown(store, revision, 'fields', step.attempt, reads);
    return 'calls' in recovered ? recovered : { ...await coordinator.summary(), duplicate: recovered.duplicate };
}
export async function reconcileListDefault(coordinator, revision, stepKey, reads) {
    const { store, identity, step, current, action, request } = await uncertainListChild(coordinator, revision, stepKey, 'ListDefaultReadbackUnavailable');
    const defaultStep = listDefaultStep(request);
    requireValue(current.prepared?.objectPlanHash && defaultStep === stepKey, 'ListDefaultReadbackUnavailable', stepKey);
    if (reads === undefined) {
        requireValue(current.state === 'WaitingManual' && current.result?.status === 'Unknown' && !current.result.partialReceipts.length, 'ListDefaultReadbackUnavailable', stepKey);
        return { status: 'NeedsReads', revision, actionRef: action.actionRef,
            calls: listDefaultReadbackCalls(defaultStep, requireListTarget(step.definition.target)), automaticReplay: false };
    }
    const captured = structuredClone(reads);
    const result = listDefaultReadbackResult(request, captured);
    const saved = await store.acceptReceipt(identity, revision, { action, outcome: { result, listDefaultReadback: captured } });
    return { ...await coordinator.summary(), duplicate: saved.duplicate };
}
/** Durable handoff and the existing once-only claim, in one local call. */
export async function claimNextListWrite(coordinator, revision, logger) {
    const receipt = await coordinator.summary(), key = selected(coordinator, receipt, revision);
    requireValue(key, 'ListStepPaused', receipt.status);
    const { store, identity, plan } = coordinator;
    const run = await store.loadRun(identity.runId);
    requireValue(run.revision === revision, 'RevisionConflict', 'revision');
    const step = run.steps.find(entry => entry.definition.stepKey === key);
    const current = currentAttempt(step);
    requireValue(current.prepared?.objectPlanHash, 'ObjectPlanApprovalRequired', key);
    const root = new NativeBasicListAdapter(identity, plan);
    const defaults = await root.preflightedDefaultOperations(store, revision);
    requireValue(defaults === 'discover' || !['Form', 'View'].includes(step.definition.objectKind) || step.definition.operation === 'Create', 'ListDefaultOperationNotPreflighted', key);
    const claim = await (async () => {
        if (step.definition.objectKind === 'BasicList') {
            const handoff = await root.submitHandoff(store, revision);
            return root.dispatchGate(store, handoff.run.revision, handoff.action);
        }
        const adapter = childAdapter(coordinator, step.definition, logger);
        const handoff = await adapter.submitHandoff(store, revision, key, current.attempt);
        return adapter.dispatchGate(store, handoff.run.revision, handoff.action);
    })();
    return { status: 'Accepted', revision: claim.run.revision, action: claim.action, call: claim.call,
        requestHash: claim.request.requestHash, automaticReplay: false };
}
export async function acceptNextListWrite(coordinator, revision, action, response, logger, durationMs) {
    if (durationMs !== undefined)
        requireValue(Number.isFinite(durationMs) && durationMs >= 0, 'InvalidHostDuration', 'durationMs');
    const { store, identity, plan } = coordinator;
    const receipt = await coordinator.summary();
    selected(coordinator, receipt);
    const run = await store.loadRun(identity.runId);
    const step = run.steps.find(entry => entry.definition.stepKey === action.stepKey);
    requireValue(step && same(currentAttempt(step).fileAction, action), 'FileActionMismatch', 'action');
    const adapter = step.definition.objectKind === 'BasicList' ? new NativeBasicListAdapter(identity, plan)
        : childAdapter(coordinator, step.definition, logger);
    const accepted = await adapter.acceptResponse(store, revision, action, response);
    const outcome = currentAttempt(accepted.run.steps.find(entry => entry.definition.stepKey === action.stepKey)).result;
    if (!accepted.duplicate)
        logger.log({ level: 'INFO', event: 'stage.finished', component: 'HostMcpAdapter',
            phase: 'receipt', status: outcome?.status ?? 'Unknown', observationSource: 'host-reported',
            context: { requestId: action.operationId, traceId: identity.runId, runId: identity.runId, planRef: identity.planRef,
                stepKey: action.stepKey, attempt: action.attempt, actionRef: action.actionRef, requestHash: action.artifactHash,
                toolName: action.binding.toolName },
            ...(typeof outcome?.actualStatus === 'number' ? { details: { actualStatus: outcome.actualStatus } } : {}),
            ...(durationMs === undefined ? {} : { durationMs }), counters: { mcpCalls: 1 },
        });
    return { ...await coordinator.summary(), duplicate: accepted.duplicate };
}
export async function verifyListCreate(coordinator, reads) {
    const receipt = await coordinator.summary();
    selected(coordinator, receipt);
    requireValue(receipt.status === 'Succeeded', 'ListCreateReadbackUnavailable', receipt.status);
    const identity = (key) => {
        const ids = receipt.steps.filter(step => step.stepKey === key).flatMap(step => step.confirmedIds);
        requireValue(ids.length === 1, 'ListCreateReadbackUnavailable', key);
        return ids[0];
    };
    const formId = identity('default-form'), viewId = identity('default-view');
    const { applicationId, listId } = coordinator.plan;
    const scope = { applicationId, listId };
    if (!reads) {
        return { status: 'NeedsReads', revision: receipt.revision, calls: {
                metadata: { toolName: 'appbuilder_list_metadata_get', arguments: scope },
                form: { toolName: 'appbuilder_list_object_get', arguments: { ...scope, kind: 'Form', objectId: formId } },
                view: { toolName: 'appbuilder_list_object_get', arguments: { ...scope, kind: 'View', objectId: viewId } },
            } };
    }
    exact(reads, ['metadata', 'form', 'view'], [], 'listReadback');
    const run = await coordinator.store.loadRun(coordinator.identity.runId);
    const viewStep = run.steps.find(step => step.definition.stepKey === 'default-view');
    const frozenView = viewStep?.definition.operation === 'Create'
        ? currentAttempt(viewStep).prepared?.request?.candidate.input.definition
        : undefined;
    const expectedViewUrl = frozenView === undefined ? undefined
        : text(object(object(frozenView, 'View').Ext1, 'View.Ext1').Url, 'View.Ext1.Url');
    const fields = await coordinator.fields();
    verifyStandardListDefaultsReadback(planStandardListDefaults(coordinator.plan), { formId, viewId }, reads, expectedViewUrl, fields.fields.map(entry => entry.field));
    return { ...receipt, verification: 'DefaultFormViewAndDisplayReadback', formId, viewId };
}
