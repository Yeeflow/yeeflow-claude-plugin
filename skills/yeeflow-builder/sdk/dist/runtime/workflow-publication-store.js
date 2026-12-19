import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { readWorkflowResource } from './workflow-resource-container.js';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { parseMcpBody } from '../adapters/index.js';
import { deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import approvalPins from '../contracts/native-workflow.generated.js';
import bundlePins from '../contracts/native-bundle.generated.js';
import { WORKFLOW_LIFECYCLE_TOOLS } from '../contracts/workflow-lifecycle-tools.js';
import { assertCliRelease, captureAppPluginPublication } from './cli-release.js';
import { contentHash } from './protocol.js';
import { atomicReplace, errorCode, LocalWriter, readPrivate } from './step-file.js';
import { asJson, checkIdentity, currentAttempt, same } from './step-record.js';
import { checkWorkflowHostContract, withWorkflowHostAction } from './workflow-host-authority.js';
import { decodeListWorkflowDefinition } from './list-workflow-native-codec.js';
import { readNativeApprovalBaseline } from './workflow-native-codec.js';
export const WORKFLOW_PUBLISH_COMMAND = 'workflow host-publish-definition';
export const WORKFLOW_PUBLICATION_STATUS_COMMAND = 'workflow host-publication-status';
export const SCHEDULED_PUBLICATION_COMMANDS = {
    prepare: 'scheduled publication-prepare', claim: 'scheduled publication-claim',
    accept: 'scheduled publication-accept', status: 'scheduled publication-status'
};
const publishTool = registeredTool('appbuilder_component_publish');
const componentRead = registeredTool('appbuilder_component_get');
const bundleRead = registeredTool('appbuilder_list_object_get');
export const WORKFLOW_PUBLICATION_CONTRACTS = deepFreeze({
    [publishTool]: WORKFLOW_LIFECYCLE_TOOLS[pinnedTool('appbuilder_component_publish')].declarationHash,
    [componentRead]: approvalPins.tools[pinnedTool('appbuilder_component_get')].declarationHash,
    [bundleRead]: bundlePins.tools[pinnedTool('appbuilder_list_object_get')].declarationHash,
});
function workflowPublicationSource(request) {
    const input = request.candidate.input;
    requireValue(input.objectKind === 'Workflow' || input.objectKind === 'ListWorkflowBundle', 'WorkflowPublicationSourceRequired', 'request');
    return input;
}
function nonNullFields(value) {
    return Object.fromEntries(Object.entries(object(value, 'carrier')).filter(([, entry]) => entry !== null));
}
function matchesBaseline(request, response, signal) {
    const input = workflowPublicationSource(request), target = input.target, args = object(request.arguments, 'save');
    const body = object(parseMcpBody(response), 'draft response'), data = object(body.Data, 'draft');
    requireValue(body.Status === 0, 'WorkflowPublicationBaselineUnconfirmed', 'draft');
    const bundle = input.objectKind === 'ListWorkflowBundle';
    const native = bundle ? object(data.WorkflowBundle, 'WorkflowBundle') : data;
    const submitted = bundle ? object(object(object(args.input, 'input').Definition, 'definition').WorkflowBundle, 'WorkflowBundle') : object(args.detail, 'detail');
    if (bundle) {
        exact(native, ['Workflow', 'Mapping', 'Triggers'], [], 'WorkflowBundle');
        requireValue(same(nonNullFields(native.Mapping), nonNullFields(submitted.Mapping)) && Array.isArray(native.Triggers)
            && Array.isArray(submitted.Triggers) && same(native.Triggers.map(nonNullFields), submitted.Triggers.map(nonNullFields)), 'WorkflowPublicationBundleChanged', 'mapping/triggers');
    }
    const carrier = bundle ? object(native.Workflow, 'Workflow') : native;
    const saved = bundle ? object(submitted.Workflow, 'saved workflow') : submitted;
    const raw = Object.fromEntries(Object.entries(carrier).map(([name, value]) => [name, asJson(value)]));
    const current = input.objectKind === 'Workflow' && input.target.workflowType === 2
        ? nonNullFields(readNativeApprovalBaseline(raw, input.target, input.publication, signal).normalized) : nonNullFields(raw);
    const workflowType = input.objectKind === 'ListWorkflowBundle' ? 1 : input.target.workflowType;
    const listId = input.objectKind === 'ListWorkflowBundle' ? input.target.listId : '0';
    const draftEdit = input.objectKind === 'Workflow' ? input.preparation.kind === 'ApprovalDraftEdit' || input.preparation.kind === 'ScheduledDraftEdit'
        : input.preparation.kind === 'DefinitionEdit';
    requireValue(String(current.AppID) === String(target.appId) && String(current.WorkflowType) === String(workflowType)
        && current.ProcModelID === target.workflowId && current.Key === target.key && current.ListID === listId
        && (draftEdit || (current.Deployed === false && String(current.Status) === '0' && current.DeployedDefID === '0')), 'WorkflowPublicationBaselineTargetMismatch', 'carrier');
    const expected = { ...nonNullFields(saved), ListID: listId };
    if (workflowType === 3 && draftEdit) {
        requireValue(response.isError !== true && current.Deployed === false && saved.Deployed === false
            && same(JSON.parse(readWorkflowResource(text(current.DefResource, 'DefResource'), signal).text), JSON.parse(readWorkflowResource(text(saved.DefResource, 'DefResource'), signal).text))
            && same(JSON.parse(text(current.Settings, 'Settings')), JSON.parse(text(saved.Settings, 'Settings'))), 'WorkflowPublicationDraftChanged', 'definition');
        current.DefResource = saved.DefResource;
        current.Settings = saved.Settings;
        expected.AppID = target.appId;
        expected.WorkflowType = 3;
    }
    if (bundle && draftEdit && current.DefResource !== saved.DefResource) {
        const decoded = structuredClone(decodeListWorkflowDefinition(text(current.DefResource, 'DefResource'), signal).definition);
        if (decoded.listInfo != null)
            requireValue(object(decoded.listInfo, 'listInfo').ListID === listId, 'WorkflowPublicationDraftChanged', 'listInfo');
        delete decoded.listInfo;
        delete decoded.listFields;
        requireValue(same(decoded, decodeListWorkflowDefinition(text(saved.DefResource, 'DefResource'), signal).definition), 'WorkflowPublicationDraftChanged', 'definition');
        current.DefResource = saved.DefResource;
    }
    const normalized = { ...current, AppID: target.appId, WorkflowType: workflowType, Status: draftEdit ? current.Status : 0, Deployed: false };
    requireValue(same(normalized, expected), 'WorkflowPublicationDraftChanged', 'carrier');
    return contentHash(asJson(data));
}
export async function verifyWorkflowPublicationBaseline(host, release, identity, request, use, signal) {
    const scopedHost = host;
    requireValue(typeof scopedHost.withCurrentWorkflowDraft === 'function' || typeof scopedHost.readWorkflowDraft === 'function', 'WorkflowPublicationDraftReadRequired', 'host');
    const input = workflowPublicationSource(request), target = input.target;
    const key = { applicationId: target.applicationId, workflowId: target.workflowId, key: target.key };
    const registeredToolName = input.objectKind === 'ListWorkflowBundle' ? bundleRead : componentRead;
    const args = input.objectKind === 'ListWorkflowBundle'
        ? { applicationId: key.applicationId, listId: input.target.listId, objectId: input.target.objectId, kind: 'WorkflowBundle' }
        : { applicationId: key.applicationId, componentId: key.workflowId, componentType: input.target.workflowType === 2 ? 'ApprovalForm' : 'ScheduleForm' };
    const read = deepFreeze({ identity, target: key, savedRequestHash: request.requestHash, registeredToolName,
        contractHash: WORKFLOW_PUBLICATION_CONTRACTS[registeredToolName], arguments: asJson(args) });
    const check = () => checkWorkflowHostContract(host, release, identity, registeredToolName, read.contractHash, signal);
    check();
    let consumed = false;
    let operation;
    const useRead = (response) => {
        requireValue(!consumed, 'WorkflowPublicationReadAlreadyUsed', 'draft');
        consumed = true;
        check();
        operation = use(matchesBaseline(request, response, signal));
        return operation;
    };
    if (scopedHost.withCurrentWorkflowDraft)
        await scopedHost.withCurrentWorkflowDraft(read, useRead, signal);
    else
        await useRead(await scopedHost.readWorkflowDraft(read, signal));
    requireValue(operation, 'WorkflowPublicationBaselineUnconfirmed', 'host');
    return operation;
}
function claimPath(store, identity, target, prefix = 'workflow-publication') {
    return join(store.directory, `${prefix}-${contentHash(asJson({ environment: identity.environment, endpoint: identity.endpoint,
        applicationId: target.applicationId, workflowId: target.workflowId }))}.json`);
}
async function loadClaim(path) {
    try {
        const envelope = exact(JSON.parse(await readPrivate(path)), ['record', 'recordHash'], [], 'workflow publication');
        requireValue(envelope.recordHash === contentHash(asJson(envelope.record)), 'WorkflowPublicationRecordMismatch', 'record');
        return envelope.record;
    }
    catch (error) {
        if (errorCode(error) === 'ENOENT')
            return null;
        throw error;
    }
}
export async function ensureNoWorkflowPublicationClaim(store, identity, target) {
    requireValue(!await loadClaim(claimPath(store, identity, target)), 'WorkflowPublicationAlreadyClaimed', 'target');
    requireValue(!(await scheduledPublicationHistory(store, identity, target)).some(scheduledPublicationUnresolved), 'WorkflowPublicationAlreadyClaimed', 'target');
}
function observe(response, resourceId) {
    try {
        requireValue(response.isError !== true, 'WorkflowPublicationResponseError', 'response');
        const body = exact(parseMcpBody(response), ['Status', 'ResourceId'], ['Code', 'Message'], 'receipt');
        if (body.ResourceId === resourceId && (body.Status === 'Published' || body.Status === 'Failed')
            && [body.Code, body.Message].every(value => value === undefined || value === null || typeof value === 'string'))
            return { status: body.Status, resourceId, responseHash: contentHash(asJson(response)) };
    }
    catch {
        return { status: 'Unknown', reason: 'UnconfirmedResponse' };
    }
    return { status: 'Unknown', reason: 'UnconfirmedResponse' };
}
function scheduledPublicationRequest(identity, target) {
    checkIdentity(identity);
    requireValue(matchesMcpEndpoint(identity) && isNativeHost(identity.host), 'ScheduledPublicationHostMismatch', 'identity');
    exact(target, ['applicationId', 'workflowId', 'key'], ['listId'], 'target');
    if (target.listId !== undefined)
        int64(target.listId, 'target.listId');
    const args = { applicationId: int64(target.applicationId), kind: 'Workflow', resourceId: int64(target.workflowId) };
    text(target.key, 'target.key');
    const descriptor = deepFreeze({ identity, target, registeredToolName: publishTool,
        contractHash: WORKFLOW_PUBLICATION_CONTRACTS[publishTool], arguments: args, policy: target.listId === undefined ? 'PublishCurrentSavedSchedule' : 'PublishCurrentSavedListWorkflow' });
    return deepFreeze({ ...descriptor, requestHash: contentHash(asJson(descriptor)) });
}
const scheduledClaimPath = (store, identity, target) => claimPath(store, identity, target, 'scheduled-publication');
function scheduledPublicationUnresolved(record) {
    return !!record.actionRef && (!record.observation || record.observation.status === 'Unknown');
}
async function scheduledPublicationHistory(store, identity, target) {
    const path = scheduledClaimPath(store, identity, target);
    try {
        const envelope = exact(JSON.parse(await readPrivate(path)), ['history', 'historyHash'], [], 'publication history');
        requireValue(Array.isArray(envelope.history) && envelope.historyHash === contentHash(asJson(envelope.history)), 'ScheduledPublicationRecordMismatch', 'history');
        const history = envelope.history;
        for (const { request } of history) {
            requireValue(scheduledClaimPath(store, request.identity, request.target) === path
                && same(request, scheduledPublicationRequest(request.identity, request.target)), 'ScheduledPublicationRecordMismatch', 'request');
        }
        return history;
    }
    catch (error) {
        if (errorCode(error) === 'ENOENT')
            return [];
        throw error;
    }
}
/** The target identity is verified at preparation. Yeeflow publishes the definition current at dispatch. */
export class ScheduledWorkflowPublicationStore {
    store;
    writer;
    constructor(store) {
        this.store = store;
        this.writer = new LocalWriter(store.directory);
    }
    find(history, request) {
        const record = history.find(item => item.request.identity.runId === request.identity.runId);
        requireValue(!record || same(record.request, request), 'ScheduledPublicationRecordMismatch', 'record');
        return record;
    }
    async put(request, history) {
        await atomicReplace(scheduledClaimPath(this.store, request.identity, request.target), JSON.stringify({ history, historyHash: contentHash(asJson(history)) }));
    }
    async checkRun(request, forDispatch) {
        const run = await this.store.loadRun(request.identity.runId);
        requireValue(same(run.identity, request.identity) && (!forDispatch || !run.cancelled)
            && run.steps.some(({ definition }) => 'applicationId' in definition.target
                && definition.target.applicationId === request.target.applicationId), 'ScheduledPublicationRunMismatch', 'run');
    }
    async prepare(identity, target, read, signal) {
        const request = scheduledPublicationRequest(identity, target);
        exact(read, ['toolName', 'arguments', 'response'], target.listId ? ['bundleReadback'] : ['componentReadback'], 'read');
        requireValue(read.toolName === 'appbuilder_workflow_metadata_get'
            && same(read.arguments, { applicationId: target.applicationId, key: target.key }), 'ScheduledPublicationReadMismatch', 'read');
        const data = object(parseMcpBody(read.response), 'workflow metadata');
        if (!target.listId) {
            const run = await this.store.loadRun(identity.runId);
            for (const step of run.steps) {
                const attempt = currentAttempt(step), source = attempt.prepared?.request;
                const input = source?.candidate.input;
                if (!source || input?.objectKind !== 'Workflow' || input.preparation.kind !== 'ScheduledDraftEdit'
                    || input.target.workflowId !== target.workflowId)
                    continue;
                const saved = await this.store.confirmedSubmission(identity.runId, step.definition.stepKey, attempt.attempt);
                requireValue(saved?.requestHash === source.requestHash && input.target.applicationId === target.applicationId
                    && input.target.key === target.key, 'WorkflowPublicationSaveUnconfirmed', 'source');
                requireValue(read.componentReadback, 'WorkflowPublicationDraftReadRequired', 'componentReadback');
                matchesBaseline(source, read.componentReadback, signal);
            }
        }
        if (target.listId) {
            const run = await this.store.loadRun(identity.runId);
            for (const step of run.steps) {
                const source = currentAttempt(step).prepared?.request;
                const input = source?.candidate.input;
                if (!source || input?.objectKind !== 'ListWorkflowBundle' || input.preparation.kind !== 'DefinitionEdit'
                    || input.target.workflowId !== target.workflowId)
                    continue;
                const submission = await this.store.confirmedSubmission(identity.runId, step.definition.stepKey, currentAttempt(step).attempt);
                requireValue(submission?.requestHash === source.requestHash && input.target.listId === target.listId
                    && input.target.applicationId === target.applicationId && input.target.key === target.key, 'WorkflowPublicationSaveUnconfirmed', 'source');
                requireValue(read.bundleReadback, 'WorkflowPublicationDraftReadRequired', 'bundleReadback');
                matchesBaseline(source, read.bundleReadback, signal);
            }
        }
        requireValue(data.ListSetId === target.applicationId && data.Key === target.key
            && read.response.isError !== true && data.ProcessModelId === target.workflowId
            && (target.listId === undefined ? data.WorkflowType === 3 : data.WorkflowType === 1 && data.ListId === target.listId), 'ScheduledPublicationTargetMismatch', 'target');
        await this.writer.withWriter(async () => {
            await this.checkRun(request, true);
            const history = await scheduledPublicationHistory(this.store, identity, target), existing = this.find(history, request);
            requireValue(!existing?.actionRef, 'ScheduledPublicationAlreadyClaimed', 'run');
            signal?.throwIfAborted();
            if (!existing)
                await this.put(request, [...history, { request }]);
        });
        return request;
    }
    async claim(identity, target, approvedRequestHash, signal) {
        const request = scheduledPublicationRequest(identity, target);
        requireValue(sha256(approvedRequestHash) === request.requestHash, 'ScheduledPublicationApprovalRequired', 'approval');
        return this.writer.withWriter(async () => {
            await this.checkRun(request, true);
            const history = await scheduledPublicationHistory(this.store, identity, target), record = this.find(history, request);
            requireValue(record && !record.actionRef, 'ScheduledPublicationNotClaimable', 'run');
            const legacy = await loadClaim(claimPath(this.store, identity, target));
            requireValue(!history.some(scheduledPublicationUnresolved) && legacy?.observation.status !== 'Unknown', 'ScheduledPublicationUnresolved', 'target');
            signal?.throwIfAborted();
            const claim = { request, actionRef: randomUUID() };
            await this.put(request, history.map(item => item === record ? claim : item));
            return deepFreeze(claim);
        });
    }
    async accept(identity, target, actionRef, requestHash, response) {
        const request = scheduledPublicationRequest(identity, target);
        return this.writer.withWriter(async () => {
            await this.checkRun(request, false);
            const history = await scheduledPublicationHistory(this.store, identity, target), record = this.find(history, request);
            requireValue(record && record.actionRef === text(actionRef, 'actionRef') && request.requestHash === sha256(requestHash)
                && !record.observation, 'ScheduledPublicationClaimMismatch', 'claim');
            const observation = observe(response, target.workflowId);
            await this.put(request, history.map(item => item === record ? { ...record, observation } : item));
            return observation;
        });
    }
    async nextForCreatedListWorkflow(identity, target, mappingId) {
        return this.nextForWorkflow(identity, target, mappingId);
    }
    async nextForWorkflow(identity, target, mappingId) {
        const publication = await this.status(identity, target);
        const schedule = target.listId === undefined;
        const input = { identity, directory: this.store.directory, [schedule ? 'scheduledPublicationTarget' : 'listPublicationTarget']: target };
        if (publication.status === 'NotPrepared')
            return { publication, status: 'AwaitingPublicationRead', next: {
                    command: schedule ? 'scheduled publication-prepare' : 'bundle publication-prepare', input, requiredInput: schedule ? 'scheduledPublicationRead' : 'listPublicationRead',
                    calls: [{ toolName: 'appbuilder_workflow_metadata_get', arguments: { applicationId: target.applicationId, key: target.key } },
                        ...(schedule ? [{ toolName: 'appbuilder_component_get', arguments: { applicationId: target.applicationId,
                                    componentId: target.workflowId, componentType: 'ScheduleForm' } }] : []),
                        ...(mappingId ? [{ toolName: 'appbuilder_list_object_get', arguments: { applicationId: target.applicationId,
                                    listId: target.listId, kind: 'WorkflowBundle', objectId: mappingId } }] : [])]
                } };
        if (publication.status === 'Prepared')
            return { publication, status: 'AwaitingPublication', next: {
                    command: schedule ? 'scheduled publication-claim' : 'bundle publication-claim', input: { ...input, approvedRequestHash: scheduledPublicationRequest(identity, target).requestHash }
                } };
        return { publication, status: publication.status === 'Published' ? 'ReceiptsConfirmed' : publication.status, next: null };
    }
    async status(identity, target) {
        const request = scheduledPublicationRequest(identity, target);
        await this.checkRun(request, false);
        const record = this.find(await scheduledPublicationHistory(this.store, identity, target), request);
        return record?.observation ?? { status: record?.actionRef ? 'Unknown' : record ? 'Prepared' : 'NotPrepared' };
    }
}
export async function recordWorkflowPublication(store, target, action, dispatch, requireCurrent, signal) {
    const { identity, baselineHash } = action;
    requireValue(baselineHash && action.actionRef, 'WorkflowPublicationClaimMismatch', 'action');
    const path = claimPath(store, identity, target), writer = new LocalWriter(store.directory);
    const put = (record) => atomicReplace(path, JSON.stringify({ record, recordHash: contentHash(asJson(record)) }));
    const claimed = { action, baselineHash, observation: { status: 'Unknown', reason: 'ClaimedWithoutReceipt' } };
    await writer.withWriter(async () => {
        await requireCurrent();
        await ensureNoWorkflowPublicationClaim(store, identity, target);
        signal?.throwIfAborted();
        await put(claimed);
    });
    let response;
    let observation;
    try {
        await requireCurrent();
        response = await dispatch();
        observation = observe(response, target.workflowId);
    }
    catch {
        response = { isError: true };
        observation = { status: 'Unknown', reason: 'TransportInterrupted' };
    }
    const record = { action, baselineHash, observation };
    await writer.withWriter(async () => {
        requireValue(same(await loadClaim(path), claimed), 'WorkflowPublicationRecordMismatch', 'record');
        await put(record);
    });
    return { record: deepFreeze(record), response };
}
/** One unpublished saved revision; no republish, activation, trigger, fallback, or automatic readback. */
export class WorkflowPublicationStore {
    release;
    host;
    #identity;
    constructor(identity, release, host) {
        this.release = release;
        this.host = host;
        checkIdentity(identity);
        this.#identity = deepFreeze(structuredClone(identity));
    }
    async status(store, revision, stepKey, attempt, signal) {
        assertCliRelease(this.release, WORKFLOW_PUBLICATION_STATUS_COMMAND, { identity: this.#identity });
        const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
        const record = await loadClaim(claimPath(store, this.#identity, workflowPublicationSource(request).target));
        if (!record || !same(record.action.identity, this.#identity)
            || !same(record.action.source, { stepKey, attempt, requestHash: request.requestHash }))
            return null;
        return deepFreeze(record);
    }
    async publish(store, revision, stepKey, attempt, signal) {
        assertCliRelease(this.release, WORKFLOW_PUBLISH_COMMAND, { identity: this.#identity });
        const host = this.host;
        requireValue(host && matchesMcpEndpoint(this.#identity), 'WorkflowPublicationHostRequired', 'host');
        const requireRun = async () => {
            const run = await store.loadRun(this.#identity.runId);
            requireValue(same(run.identity, this.#identity) && run.revision === revision && !run.cancelled && !run.workflowLifecycle, 'WorkflowPublicationRunMismatch', 'run');
        };
        await requireRun();
        const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
        const input = workflowPublicationSource(request);
        requireValue(same(input.publication, captureAppPluginPublication(this.release)), 'WorkflowPublicationReleaseMismatch', 'release');
        const submission = await store.confirmedSubmission(this.#identity.runId, stepKey, attempt);
        const objectId = input.objectKind === 'ListWorkflowBundle' ? input.target.objectId : input.target.workflowId;
        requireValue(submission?.requestHash === request.requestHash && same(submission.identity, this.#identity)
            && same(submission.confirmedIds, [objectId]), 'WorkflowPublicationSaveUnconfirmed', 'source');
        const target = input.target, identity = this.#identity;
        const resourceId = int64(target.workflowId);
        await ensureNoWorkflowPublicationClaim(store, identity, target);
        return verifyWorkflowPublicationBaseline(host, this.release, identity, request, async (baselineHash) => {
            const descriptor = { identity, operation: 'PublishDefinition', registeredToolName: publishTool,
                contractHash: WORKFLOW_PUBLICATION_CONTRACTS[publishTool], arguments: { applicationId: target.applicationId, kind: 'Workflow', resourceId },
                source: { stepKey, attempt, requestHash: request.requestHash }, actionRef: randomUUID(), baselineHash };
            const action = deepFreeze({ ...descriptor, requestHash: contentHash(asJson(descriptor)) });
            return withWorkflowHostAction(host, this.release, action, async (dispatch) => {
                const result = await recordWorkflowPublication(store, target, action, () => dispatch(signal), requireRun, signal);
                return result.record;
            }, signal);
        }, signal);
    }
}
