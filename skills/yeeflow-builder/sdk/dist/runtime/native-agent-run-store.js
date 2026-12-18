import { join } from 'node:path';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, requireValue, sha256, text } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { LocalWriter, atomicReplace, errorCode, privateDirectory, readPrivate } from './step-file.js';
function check(call, run, requestHash) {
    const { requestHash: storedHash, ...request } = call;
    requireValue(call.run.runId === run.runId && call.run.planRef === run.planRef && call.run.planHash === run.planHash
        && call.run.host === run.host && call.run.environment === run.environment && call.run.endpoint === run.endpoint
        && call.run.connectionIdentity === run.connectionIdentity && storedHash === sha256(requestHash)
        && storedHash === contentHash(request), 'AgentRunClaimMismatch', 'request');
    int64(call.agentID, 'agentID');
    int64(call.scope.applicationId, 'scope.applicationId');
    int64(call.scope.listSetId, 'scope.listSetId');
    requireValue(call.scope.applicationId === call.scope.listSetId && Number.isSafeInteger(call.scope.appId)
        && (call.scope.appId === 30 || call.scope.appId === 41), 'AgentRunScopeMismatch', 'scope');
    requireValue(call.actionKey.length > 0 && Number.isSafeInteger(call.attempt) && call.attempt > 0, 'AgentRunAttemptInvalid', 'actionKey/attempt');
    sha256(call.membershipHash);
    sha256(call.inputContractHash);
    assertJson(call.request);
    assertAkAgentSecretFree(call.request);
}
function decodeOutcome(value, call) {
    const record = exact(value, ['status', 'requestHash'], ['responseHash', 'productStatus'], 'outcome');
    requireValue(record.requestHash === call.requestHash, 'AgentRunOutcomeMismatch', 'outcome.requestHash');
    if (record.status === 'Unknown') {
        exact(record, ['status', 'requestHash'], [], 'outcome');
        return record;
    }
    requireValue(record.status === 'Accepted', 'AgentRunOutcomeMismatch', 'outcome.status');
    exact(record, ['status', 'requestHash', 'responseHash'], ['productStatus'], 'outcome');
    sha256(record.responseHash);
    requireValue(record.productStatus === undefined || Number.isSafeInteger(record.productStatus), 'AgentRunOutcomeMismatch', 'outcome.productStatus');
    return record;
}
/** One-shot durable lifecycle for agents_run. Results are fingerprinted, never persisted as raw business data. */
export class NativeAgentRunStore {
    directory;
    constructor(directory) {
        this.directory = directory;
    }
    actionDirectory(call) {
        return join(this.directory, contentHash([call.run.runId, call.actionKey]));
    }
    async prepare(call) {
        const directory = await privateDirectory(this.actionDirectory(call));
        check(call, call.run, call.requestHash);
        assertJson(call);
        return new LocalWriter(directory).withWriter(async () => {
            let existing;
            try {
                existing = JSON.parse(await readPrivate(join(directory, 'prepared.json')));
            }
            catch (error) {
                if (errorCode(error) !== 'ENOENT')
                    throw error;
            }
            requireValue(existing === undefined, 'AgentRunAlreadyPrepared', 'action');
            await atomicReplace(join(directory, 'prepared.json'), canonicalJson(call));
            return deepFreeze(structuredClone(call));
        });
    }
    async claim(run, actionKey, requestHash) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let raw;
        try {
            raw = JSON.parse(await readPrivate(join(directory, 'prepared.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                requireValue(false, 'AgentRunPreparationMissing', 'action');
            throw error;
        }
        const call = exact(raw, ['run', 'scope', 'actionKey', 'attempt', 'agentID', 'request', 'membershipHash', 'inputContractHash', 'requestHash'], [], 'prepared');
        check(call, run, requestHash);
        requireValue(call.actionKey === actionKey, 'AgentRunClaimMismatch', 'actionKey');
        const unknown = { status: 'Unknown', requestHash: call.requestHash };
        return new LocalWriter(directory).withWriter(async () => {
            requireValue(!await this.lookup(call), 'AgentRunAlreadyClaimed', 'action');
            await atomicReplace(join(directory, 'request.json'), canonicalJson(call));
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(unknown));
            return deepFreeze(structuredClone(call));
        });
    }
    async acceptResponse(run, actionKey, requestHash, response) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let raw;
        try {
            raw = JSON.parse(await readPrivate(join(directory, 'request.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                requireValue(false, 'AgentRunClaimMissing', 'action');
            throw error;
        }
        const call = exact(raw, ['run', 'scope', 'actionKey', 'attempt', 'agentID', 'request', 'membershipHash', 'inputContractHash', 'requestHash'], [], 'request');
        check(call, run, requestHash);
        requireValue(call.actionKey === actionKey, 'AgentRunClaimMismatch', 'actionKey');
        const original = structuredClone(response);
        assertJson(original);
        const responseHash = contentHash(original);
        let productStatus;
        const body = original.structuredContent;
        if (body && typeof body === 'object' && !Array.isArray(body) && Number.isSafeInteger(body.Status))
            productStatus = body.Status;
        const accepted = { status: 'Accepted', requestHash: call.requestHash, responseHash,
            ...(productStatus === undefined ? {} : { productStatus }) };
        return new LocalWriter(directory).withWriter(async () => {
            const current = await this.lookup(call);
            requireValue(current, 'AgentRunClaimMissing', 'action');
            if (current.status === 'Accepted') {
                requireValue(current.responseHash === responseHash, 'AgentRunOriginalResponseMismatch', 'response');
                return current;
            }
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(accepted));
            return accepted;
        });
    }
    async lookup(call) {
        const directory = await privateDirectory(this.actionDirectory(call));
        try {
            return decodeOutcome(JSON.parse(await readPrivate(join(directory, 'outcome.json'))), call);
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
    }
    async restoreClaimed(run, actionKey, requestHash) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let raw;
        try {
            raw = JSON.parse(await readPrivate(join(directory, 'request.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
        const call = exact(raw, ['run', 'scope', 'actionKey', 'attempt', 'agentID', 'request', 'membershipHash', 'inputContractHash', 'requestHash'], [], 'request');
        check(call, run, requestHash);
        return await this.lookup(call) ? deepFreeze(call) : null;
    }
}
