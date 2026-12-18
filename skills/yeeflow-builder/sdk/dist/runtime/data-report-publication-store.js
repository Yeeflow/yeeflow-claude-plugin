import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseMcpBody } from '../adapters/index.js';
import pins from '../contracts/native-data-report.generated.js';
import { isNativeHost } from '../contracts/native-host.js';
import { WORKFLOW_LIFECYCLE_TOOLS } from '../contracts/workflow-lifecycle-tools.js';
import { deepFreeze, exact, int64, object, requireValue, sha256 } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { atomicReplace, errorCode, LocalWriter, readPrivate } from './step-file.js';
import { asJson, checkIdentity, connectionOf, same } from './step-record.js';
export const DATA_REPORT_PUBLICATION_TOOL = registeredTool('appbuilder_component_publish');
const readPin = pins.tools.appbuilder_component_get;
export const DATA_REPORT_PUBLICATION_CONTRACTS = deepFreeze({
    componentGet: sha256(readPin.declarationHash),
    componentPublish: sha256(WORKFLOW_LIFECYCLE_TOOLS[pinnedTool('appbuilder_component_publish')].declarationHash),
});
function checkTarget(target) {
    exact(target, ['applicationId', 'reportId'], [], 'target');
    int64(target.applicationId);
    int64(target.reportId);
    requireValue(target.applicationId !== target.reportId, 'DataReportPublicationTargetInvalid', 'target');
}
function publicationCall(identity, target, baselineHash) {
    const call = { formatVersion: 'DataReportPublication-1.0', identity, registeredToolName: DATA_REPORT_PUBLICATION_TOOL,
        arguments: { applicationId: target.applicationId, kind: 'DataReport', resourceId: target.reportId }, baselineHash: sha256(baselineHash),
        contractHash: DATA_REPORT_PUBLICATION_CONTRACTS.componentPublish, policy: 'PublishCurrentSavedDefinitionWithPossibleInitialLoad' };
    return deepFreeze({ ...call, requestHash: contentHash(asJson(call)) });
}
function publicationBaseline(response, target) {
    const body = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], 'read');
    requireValue(body.Status === 0, 'DataReportPublicationReadFailed', 'read');
    const detail = object(body.Data, 'detail');
    const model = object(detail.Model, 'Model'), list = object(detail.List, 'List');
    requireValue(model.ID === target.reportId && list.ListID === target.reportId && (list.Type === 64 || list.Type === '64')
        && Array.isArray(detail.Fields) && detail.Fields.length > 0 && Array.isArray(detail.Layouts)
        && [...detail.Fields, ...detail.Layouts].every(child => object(child, 'detail item').ListID === target.reportId), 'DataReportPublicationBaselineMismatch', 'detail');
    const draft = typeof model.ResourceDraft === 'string' ? model.ResourceDraft.trim() : '';
    let resource;
    try {
        resource = draft ? JSON.parse(draft) : null;
    }
    catch {
        resource = null;
    }
    requireValue(resource !== null && typeof resource === 'object' && !Array.isArray(resource), 'DataReportResourceDraftRequired', 'detail.Model.ResourceDraft');
    return deepFreeze(structuredClone(detail));
}
function observe(target, response) {
    try {
        const body = exact(parseMcpBody(response), ['Status', 'ResourceId'], ['Code', 'Message'], 'publish');
        if (body.ResourceId === target.reportId && (body.Status === 'Published' || body.Status === 'Failed')
            && [body.Code, body.Message].every(value => value === undefined || value === null || typeof value === 'string'))
            return { status: body.Status, resourceId: target.reportId, responseHash: contentHash(asJson(response)) };
    }
    catch {
        return { status: 'Unknown', reason: 'NoExactResponse' };
    }
    return { status: 'Unknown', reason: 'NoExactResponse' };
}
export class DataReportPublicationStore {
    store;
    host;
    writer;
    constructor(store, host) {
        this.store = store;
        this.host = host;
        this.writer = new LocalWriter(store.directory);
    }
    path(identity, target) {
        const { environment, endpoint } = identity;
        return join(this.store.directory, `data-report-publication-${contentHash(asJson({ environment, endpoint, target }))}.json`);
    }
    async load(identity, target) {
        const path = this.path(identity, target);
        let raw;
        try {
            raw = await readPrivate(path);
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return [];
            throw error;
        }
        const envelope = exact(JSON.parse(raw), ['history', 'historyHash'], [], 'publication history');
        requireValue(Array.isArray(envelope.history) && contentHash(asJson(envelope.history)) === envelope.historyHash, 'DataReportPublicationRecordMismatch', 'history');
        const history = envelope.history;
        for (const record of history) {
            exact(record, ['actionRef', 'call'], ['observation'], 'publication record');
            const owner = record.call.identity;
            checkIdentity(owner);
            requireValue(this.path(owner, target) === path && same(record.call, publicationCall(owner, target, record.call.baselineHash)), 'DataReportPublicationRecordMismatch', 'call');
            const observation = record.observation;
            if (observation?.status === 'Unknown') {
                exact(observation, ['status', 'reason'], [], 'observation');
                requireValue(['NoExactResponse', 'TransportInterrupted'].includes(observation.reason), 'DataReportPublicationRecordMismatch', 'observation');
            }
            else if (observation) {
                exact(observation, ['status', 'resourceId', 'responseHash'], [], 'observation');
                requireValue(observation.resourceId === target.reportId && ['Published', 'Failed'].includes(observation.status), 'DataReportPublicationRecordMismatch', 'observation');
                sha256(observation.responseHash);
            }
        }
        return history;
    }
    async put(identity, target, history) {
        await atomicReplace(this.path(identity, target), JSON.stringify({ history, historyHash: contentHash(asJson(history)) }));
    }
    async requireRun(identity, target, revision) {
        const run = await this.store.loadRun(identity.runId);
        requireValue(same(run.identity, identity) && (revision === undefined || (run.revision === revision && !run.cancelled)), 'DataReportPublicationRunMismatch', 'run');
        if (revision !== undefined) {
            const unfinished = run.steps.some(({ definition, attempts }) => definition.objectKind === 'DataReport'
                && 'kind' in definition.target && definition.target.kind === 'DataReport' && definition.target.applicationId === target.applicationId
                && definition.target.reportId === target.reportId && attempts.at(-1)?.state !== 'Succeeded');
            requireValue(!unfinished, 'DataReportPublicationSaveUnconfirmed', 'run');
        }
        return run;
    }
    async available(identity, target) {
        const history = await this.load(identity, target);
        requireValue(!history.some(record => record.call.identity.runId === identity.runId), 'DataReportPublicationAlreadyClaimed', 'run');
        requireValue(history.every(record => record.observation && record.observation.status !== 'Unknown'), 'DataReportPublicationUnresolved', 'target');
        return history;
    }
    async status(identity, target) {
        checkIdentity(identity);
        checkTarget(target);
        const fixed = deepFreeze(structuredClone({ identity, target }));
        await this.requireRun(fixed.identity, fixed.target);
        const record = (await this.load(fixed.identity, fixed.target)).find(record => same(record.call.identity, fixed.identity));
        return record ? deepFreeze({ actionRef: record.actionRef, call: record.call,
            result: record.observation ?? { status: 'Unknown', reason: 'ClaimedWithoutReceipt' } }) : null;
    }
    async prepare(identity, revision, target, read) {
        checkIdentity(identity);
        checkTarget(target);
        requireValue(identity.environment === 'uat' && isNativeHost(identity.host) && identity.endpoint === pins.endpoint, 'DataReportPublicationHostMismatch', 'host');
        const fixed = deepFreeze(structuredClone({ identity, target, read }));
        exact(fixed.read, ['toolName', 'contractHash', 'arguments', 'response'], [], 'read');
        requireValue(fixed.read.toolName === 'appbuilder_component_get'
            && same(fixed.read.arguments, { applicationId: fixed.target.applicationId, componentType: 'DataReport', componentId: fixed.target.reportId }), 'DataReportPublicationReadMismatch', 'read');
        const run = await this.requireRun(fixed.identity, fixed.target, revision);
        requireValue(run.steps.some(step => 'applicationId' in step.definition.target
            && step.definition.target.applicationId === fixed.target.applicationId), 'DataReportPublicationRunMismatch', 'applicationId');
        await this.available(fixed.identity, fixed.target);
        const baseline = publicationBaseline(fixed.read.response, fixed.target);
        return publicationCall(fixed.identity, fixed.target, contentHash(asJson(baseline)));
    }
    async claim(identity, revision, target, read, approvedRequestHash, signal) {
        const call = await this.prepare(identity, revision, target, read);
        requireValue(approvedRequestHash === call.requestHash, 'DataReportPublicationApprovalRequired', 'approval');
        return this.claimCall(call, revision, signal);
    }
    async claimCall(call, revision, signal, checkHost) {
        const target = { applicationId: call.arguments.applicationId, reportId: call.arguments.resourceId };
        return this.writer.withWriter(async () => {
            await this.requireRun(call.identity, target, revision);
            const history = await this.available(call.identity, target);
            checkHost?.();
            signal?.throwIfAborted();
            const record = { actionRef: randomUUID(), call };
            await this.put(call.identity, target, [...history, record]);
            return deepFreeze(record);
        });
    }
    async accept(identity, target, actionRef, requestHash, response) {
        checkIdentity(identity);
        checkTarget(target);
        sha256(requestHash);
        const fixed = deepFreeze(structuredClone({ identity, target, response }));
        await this.requireRun(fixed.identity, fixed.target);
        return this.writer.withWriter(async () => {
            const history = await this.load(fixed.identity, fixed.target), record = history.at(-1);
            requireValue(record && record.actionRef === actionRef && record.call.requestHash === requestHash
                && same(record.call.identity, fixed.identity) && !record.observation, 'DataReportPublicationClaimMismatch', 'publication record');
            const observation = observe(fixed.target, fixed.response);
            await this.put(fixed.identity, fixed.target, [...history.slice(0, -1), { ...record, observation }]);
            return deepFreeze({ ...record, result: observation });
        });
    }
    async publish(identity, revision, target, signal) {
        const host = this.host;
        requireValue(host, 'DataReportPublicationHostMismatch', 'host');
        checkIdentity(identity);
        checkTarget(target);
        const fixed = deepFreeze(structuredClone({ identity, target }));
        const checkHost = () => requireValue(fixed.identity.environment === 'uat' && isNativeHost(fixed.identity.host) && fixed.identity.endpoint === pins.endpoint
            && same(host.connection, connectionOf(fixed.identity)) && host.declarations.componentGet && host.declarations.componentPublish, 'DataReportPublicationHostMismatch', 'host');
        checkHost();
        signal?.throwIfAborted();
        await this.requireRun(fixed.identity, fixed.target, revision);
        await this.available(fixed.identity, fixed.target);
        const response = await host.readComponent({ applicationId: fixed.target.applicationId, componentType: 'DataReport', componentId: fixed.target.reportId }, signal);
        const baseline = publicationBaseline(response, fixed.target);
        const call = publicationCall(fixed.identity, fixed.target, contentHash(asJson(baseline)));
        checkHost();
        signal?.throwIfAborted();
        const approval = await host.authorizePublish(call, baseline, signal);
        requireValue(approval?.requestHash === call.requestHash, 'DataReportPublicationApprovalRequired', 'approval');
        const record = await this.claimCall(call, revision, signal, checkHost);
        let observation;
        try {
            await this.requireRun(fixed.identity, fixed.target, revision);
            checkHost();
            signal?.throwIfAborted();
            observation = observe(fixed.target, await host.publish(call, signal));
        }
        catch {
            observation = { status: 'Unknown', reason: 'TransportInterrupted' };
        }
        await this.writer.withWriter(async () => {
            const history = await this.load(fixed.identity, fixed.target);
            requireValue(history.length > 0 && same(history.at(-1), record), 'DataReportPublicationClaimMismatch', 'publication record');
            await this.put(fixed.identity, fixed.target, [...history.slice(0, -1), { ...record, observation }]);
        });
        return deepFreeze({ ...record, result: observation });
    }
}
