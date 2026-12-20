import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { compileJsonSchema } from '../core/index.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { parseMcpBody } from '../adapters/index.js';
import { assertJson, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { atomicReplace, errorCode, LocalWriter, readPrivate } from './step-file.js';
import { asJson, checkIdentity, same } from './step-record.js';
const management = 'appbuilder_workflow_manage', resourceSave = 'appbuilder_resource_save';
const base = ['identity', 'target', 'change'];
const scheduledAccept = [...base, 'actionRef', 'response'];
export const managedUpdateInputs = {
    'scheduled management-prepare': [...base, 'reads'],
    'scheduled management-claim': [...base, 'reads', 'approvedRequestHash'],
    'scheduled management-accept': [...scheduledAccept, 'readback'],
    'connection update-prepare': [...base, 'reads'],
    'connection update-claim': [...base, 'reads', 'approvedRequestHash'],
    'connection update-accept': [...base, 'actionRef', 'response', 'readback']
};
function read(raw, toolName, args) {
    const observation = exact(raw, ['toolName', 'arguments', 'response'], [], 'read');
    const response = object(observation.response, 'response');
    requireValue(observation.toolName === toolName && same(observation.arguments, args) && response.isError !== true, 'ManagedReadMismatch', 'read');
    return object(parseMcpBody(response), 'response');
}
function connectionInventory(raw, applicationId) {
    const body = read(raw, 'appbuilder_resource_list', { applicationId, resourceType: 'Connection' });
    requireValue(body.Status === 0 && Array.isArray(body.Data) && (body.TotalCount == null || body.TotalCount === body.Data.length), 'ConnectionInventoryIncomplete', 'Data');
    return body.Data.map(item => object(item, 'Connection'));
}
/** Host-side discovery projection. Never echo Config, raw credentials or per-user identifiers. */
export function connectionSummaries(raw, applicationId) {
    return connectionInventory(raw, int64(applicationId)).map(row => {
        const { ID, Name, Type, Status, UserConnectionID } = row;
        requireValue(typeof Type === 'number' && typeof Status === 'number', 'ConnectionSchemaMismatch', 'Connection');
        return { ID: int64(ID), Name: text(Name, 'Name'), Type, Status,
            hasUserConnection: typeof UserConnectionID === 'string' && /^[1-9][0-9]*$/.test(UserConnectionID) };
    });
}
function connection(raw, applicationId, id) {
    const inventory = connectionInventory(raw, applicationId);
    const matches = inventory.filter(item => item.ID === id);
    requireValue(matches.length === 1, 'ConnectionTargetMismatch', 'ID');
    const selected = exact(matches[0], ['ID', 'Name', 'Type', 'Status', 'Config'], ['Description', 'UserConnectionID'], 'Connection');
    requireValue([1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].includes(selected.Type)
        && [0, 1, 2, 4, 5].includes(selected.Status) && typeof selected.Name === 'string'
        && (selected.Description == null || typeof selected.Description === 'string')
        && (selected.UserConnectionID == null || typeof selected.UserConnectionID === 'string'), 'ConnectionSchemaMismatch', 'Connection');
    // A generic host handoff must never carry credentials or substitute redacted values.
    const config = object(selected.Config, 'Config');
    requireValue(Object.keys(config).every(key => ['Environment', 'Timeout', 'AuthenticationMethod', 'AllowedMethods', 'AllowedDomains', 'BaseUrl'].includes(key))
        && (config.AuthenticationMethod === undefined || config.AuthenticationMethod === 'None')
        && (config.BaseUrl === undefined || typeof config.BaseUrl === 'string' && /^https:\/\/[a-z0-9.-]+\/?$/i.test(config.BaseUrl))
        && (config.Environment === undefined || ['Test', 'Prod'].includes(config.Environment))
        && (config.Timeout === undefined || typeof config.Timeout === 'number' || typeof config.Timeout === 'string' && /^\d+$/.test(config.Timeout))
        && (config.AllowedMethods === undefined || Array.isArray(config.AllowedMethods) && config.AllowedMethods.every(v => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(v)))
        && (config.AllowedDomains === undefined || Array.isArray(config.AllowedDomains) && config.AllowedDomains.every(v => typeof v === 'string' && /^[a-z0-9.-]+$/i.test(v))), 'ConnectionRequiresPrivateConfigurationHost', 'Config');
    return { selected, rows: inventory.map(({ ID, Name }) => ({ ID, Name })) };
}
function schedule(raw, applicationId, workflowId) {
    const state = read(raw, management, { applicationId, workflowId, action: 'GetStatus' });
    requireValue(state.Status === 'Read' && state.WorkflowId === workflowId && [0, 1, 2].includes(state.DefinitionStatus), 'SchedulePublishedStatusRequired', 'DefinitionStatus');
    const definitionId = int64(state.DefinitionId, 'DefinitionId');
    const snapshot = state.Schedule == null ? undefined : object(state.Schedule, 'Schedule');
    const entries = snapshot?.Entries;
    const complete = snapshot?.HasMore === false && Array.isArray(entries) && snapshot.TotalCount === entries.length;
    const nextRunTime = state.DefinitionStatus === 1 && complete && typeof snapshot.NextRunTime === 'string' && entries.some(entry => entry?.IsRun === true && entry.ExecuteTime === snapshot.NextRunTime) ? snapshot.NextRunTime : null;
    return { definitionId, state: state.DefinitionStatus, complete, nextRunTime, timeBasis: snapshot?.TimeBasis ?? null,
        timeZone: snapshot?.TimeZone ?? null };
}
/** Bind the acknowledgement to the claimed target and the approved published version. */
export async function managedUpdate(command, input, store, catalog) {
    assertJson(input);
    // Older hosts attach a status read. Only the original write response acknowledges the scheduled action.
    if (command === 'scheduled management-accept')
        exact(input, scheduledAccept, ['directory', 'readback'], 'input');
    else
        exact(input, managedUpdateInputs[command], ['directory'], 'input');
    const identity = input.identity;
    checkIdentity(identity);
    const isSchedule = command.startsWith('scheduled ');
    const target = exact(input.target, ['applicationId', isSchedule ? 'workflowId' : 'connectionId'], [], 'target');
    const applicationId = int64(target.applicationId), id = int64(isSchedule ? target.workflowId : target.connectionId);
    const run = await store.loadRun(identity.runId);
    const accept = command.endsWith('-accept');
    requireValue(matchesMcpEndpoint(identity) && same(identity, run.identity) && (accept || !run.cancelled)
        && run.steps.some(step => step.definition.target.applicationId === applicationId), 'ManagedRunMismatch', 'identity');
    const change = isSchedule ? exact(input.change, ['action'], [], 'change') : exact(input.change, [], ['Name', 'Description'], 'change');
    if (isSchedule)
        requireValue(change.action === 'Enable' || change.action === 'Disable', 'InvalidScheduleAction', 'action');
    if (!isSchedule)
        requireValue(Object.keys(change).length > 0 && Object.values(change).every(value => typeof value === 'string'), 'InvalidConnectionChange', 'change');
    const desired = change.action === 'Enable' ? 1 : 2;
    const intentHash = contentHash(asJson({ identity, target, change }));
    const path = join(store.directory, 'managed-' + contentHash(asJson({ target, endpoint: identity.endpoint })) + '.json');
    return new LocalWriter(store.directory).withWriter(async () => {
        let history = [];
        try {
            const record = JSON.parse(await readPrivate(path));
            requireValue(Array.isArray(record.history) && contentHash(record.history) === record.hash, 'ManagedRecordMismatch', 'record');
            history = record.history;
        }
        catch (error) {
            if (errorCode(error) !== 'ENOENT')
                throw error;
        }
        const save = () => atomicReplace(path, JSON.stringify({ history, hash: contentHash(asJson(history)) }));
        // One claimed intent per run. A later change uses another run after reconciliation.
        const prior = history.find(row => row.intentHash === intentHash);
        if (accept) {
            requireValue(prior?.actionRef && prior.actionRef === input.actionRef && !prior.finished, 'ManagedClaimRequired', 'actionRef');
            const raw = input.response;
            try {
                const body = object(parseMcpBody(raw), 'response');
                if (isSchedule && raw.isError !== true && body.WorkflowId === id && body.DefinitionId === prior.expected
                    && (body.Status === 'Failed' || (body.Status === 'Succeeded' && body.DefinitionStatus === desired))) {
                    prior.finished = true;
                    await save();
                    if (body.Status === 'Failed')
                        return { status: 'Failed', automaticReplay: false };
                    return { status: 'Succeeded', proof: 'WriteAcknowledged', definitionId: prior.expected, requestedStatus: desired };
                }
                if (!isSchedule && raw.isError !== true && body.Status === 0 && body.Data === true
                    && contentHash(asJson(connection(input.readback, applicationId, id).selected)) === prior.expected) {
                    prior.finished = true;
                    await save();
                    return { status: 'Succeeded' };
                }
            }
            catch { /* An uncertain write remains claimed. */ }
            return { status: 'Unknown', automaticReplay: false };
        }
        requireValue(!history.some(row => row.actionRef && !row.finished) && !prior?.actionRef, 'ManagedAlreadyClaimed', 'target');
        let nativeInvocation, expected, baseline;
        if (isSchedule) {
            const reads = exact(input.reads, ['metadata', 'status'], [], 'reads');
            const metadata = object(reads.metadata, 'metadata');
            const key = text(object(metadata.arguments, 'arguments').key, 'key');
            const workflow = read(metadata, 'appbuilder_workflow_metadata_get', { applicationId, key });
            requireValue(workflow.WorkflowType === 3 && workflow.ListSetId === applicationId && workflow.ProcessModelId === id
                && workflow.Key === key && workflow.Published === true, 'ScheduledPublicationTargetMismatch', 'metadata');
            const state = schedule(reads.status, applicationId, id);
            if (state.state === desired)
                return { status: 'AlreadyInRequestedState', schedule: state };
            baseline = contentHash(asJson([state.definitionId, state.state]));
            expected = state.definitionId;
            nativeInvocation = { toolName: management, arguments: { applicationId, workflowId: id, action: change.action } };
        }
        else {
            const { selected, rows } = connection(input.reads, applicationId, id);
            const updated = { ...selected, ...change };
            const name = text(updated.Name, 'Name').trim();
            requireValue(name && name === updated.Name && !rows.some(row => row.ID !== id && String(row.Name).trim().toLowerCase() === name.toLowerCase())
                && !same(updated, selected) && (change.Description === undefined || (selected.Type === 6
                ? typeof change.Description === 'string' && change.Description.trim() : change.Description === '')), 'InvalidConnectionChange', 'change');
            requireValue(catalog, 'ConnectionCatalogRequired', 'catalog');
            const { allowedScopes } = await catalog.resolveInstruction('AppAgent');
            const schema = await (await openCurrentResourceAuthority(catalog)).read('schemas/app/connection/schema.json', allowedScopes);
            compileJsonSchema(JSON.parse(schema.content)).validate(asJson(updated), asJson(selected));
            baseline = contentHash(asJson(selected));
            expected = contentHash(asJson(updated));
            nativeInvocation = { toolName: resourceSave, arguments: { applicationId, resourceType: 'Connection', deleteMissing: false, items: [updated] } };
        }
        const requestHash = contentHash(asJson({ nativeInvocation, intentHash, baseline }));
        if (command.endsWith('-prepare')) {
            if (!prior)
                history.push({ intentHash, expected, requestHash });
            else
                requireValue(prior.requestHash === requestHash, 'ManagedBaselineChanged', 'reads');
            await save();
            return { status: 'Prepared', requestHash };
        }
        requireValue(prior && prior.requestHash === requestHash && sha256(input.approvedRequestHash) === requestHash, 'ManagedApprovalMismatch', 'approvedRequestHash');
        prior.actionRef = randomUUID();
        await save();
        return { status: 'Ready', requestHash, actionRef: prior.actionRef, nativeInvocation };
    });
}
