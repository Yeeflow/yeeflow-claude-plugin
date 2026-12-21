import { parseMcpBody, readBusinessCopilotDeployments } from '../adapters/index.js';
import { join } from 'node:path';
import { assertAkAgentSecretFree } from '../contracts/agent-secret-boundary.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { checkScopedBusinessAction } from './scoped-business-components.js';
import { observeScopedBusinessComponentResponse } from './scoped-business-components.js';
import { LocalWriter, atomicReplace, errorCode, privateDirectory, readPrivate } from './step-file.js';
function decodeOutcome(value, call) {
    const result = exact(value, ['status', 'requestHash'], ['responseHash', 'resourceId', 'definitionHash', 'identityConfirmed',
        'deploymentId', 'deploymentStatus', 'pendingDeploymentId', 'originalResponseHash'], 'outcome');
    checkScopedBusinessAction(call, call.run, sha256(result.requestHash));
    const { action } = call;
    const save = action.operation === 'Create' || action.operation === 'Update';
    switch (result.status) {
        case 'Unknown':
            exact(result, ['status', 'requestHash'], ['originalResponseHash', 'pendingDeploymentId'], 'outcome');
            if (result.pendingDeploymentId !== undefined) {
                const id = int64(result.pendingDeploymentId);
                requireValue(action.operation === 'Deploy' && (!action.arguments.deploymentId || action.arguments.deploymentId === id), 'BusinessComponentOutcomeMismatch', 'outcome');
            }
            break;
        case 'PermissionDenied':
            exact(result, ['status', 'requestHash', 'responseHash'], ['originalResponseHash'], 'outcome');
            break;
        case 'Acknowledged':
            exact(result, ['status', 'requestHash', 'responseHash', 'identityConfirmed'], ['originalResponseHash'], 'outcome');
            requireValue(save && typeof result.identityConfirmed === 'boolean', 'BusinessComponentOutcomeMismatch', 'outcome');
            break;
        case 'ReadVerified': {
            exact(result, ['status', 'requestHash', 'responseHash', 'resourceId', 'definitionHash'], ['originalResponseHash'], 'outcome');
            requireValue(save && result.resourceId === action.resourceId && result.definitionHash === contentHash(action.arguments.detail), 'BusinessComponentOutcomeMismatch', 'outcome');
            break;
        }
        case 'Published':
        case 'Applied':
        case 'Failed':
            exact(result, ['status', 'requestHash', 'responseHash'], ['originalResponseHash'], 'outcome');
            requireValue(action.operation === 'Publish' && result.status !== 'Applied'
                || action.operation === 'ConfigureDeploymentAccess' && result.status !== 'Published', 'BusinessComponentOutcomeMismatch', 'outcome');
            break;
        case 'Deployed':
            exact(result, ['status', 'requestHash', 'responseHash', 'deploymentId', 'deploymentStatus'], ['originalResponseHash'], 'outcome');
            int64(result.deploymentId);
            requireValue(action.operation === 'Deploy' && result.deploymentStatus === action.arguments.status
                && (action.arguments.deploymentId === undefined || action.arguments.deploymentId === result.deploymentId), 'BusinessComponentOutcomeMismatch', 'outcome');
            break;
        case 'AccessReadVerified':
            exact(result, ['status', 'requestHash', 'responseHash', 'deploymentId'], ['originalResponseHash'], 'outcome');
            requireValue(action.operation === 'ConfigureDeploymentAccess' && result.deploymentId === action.arguments.componentId, 'BusinessComponentOutcomeMismatch', 'outcome');
            break;
        default: requireValue(false, 'BusinessComponentOutcomeMismatch', 'outcome');
    }
    if (result.status !== 'Unknown')
        sha256(result.responseHash);
    if (result.originalResponseHash !== undefined)
        sha256(result.originalResponseHash);
    return result;
}
export class NativeBusinessComponentStore {
    directory;
    constructor(directory) {
        this.directory = directory;
    }
    actionDirectory(call) {
        return join(this.directory, contentHash([call.run.runId, call.actionKey]));
    }
    async restoreClaimed(run, actionKey, requestHash) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let stored;
        try {
            stored = JSON.parse(await readPrivate(join(directory, 'request.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
        assertAkAgentSecretFree(stored);
        const call = exact(stored, ['run', 'actionKey', 'attempt', 'scope', 'action', 'toolName', 'requestHash'], [], 'request');
        checkScopedBusinessAction(call, run, requestHash);
        requireValue(call.actionKey === actionKey, 'BusinessComponentClaimMismatch', 'actionKey');
        return await this.lookup(call) ? deepFreeze(call) : null;
    }
    async lookup(call) {
        const directory = await privateDirectory(this.actionDirectory(call));
        try {
            const stored = JSON.parse(await readPrivate(join(directory, 'outcome.json')));
            return decodeOutcome(stored, call);
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                return null;
            throw error;
        }
    }
    /** Persist a prepared, fully bound action before the host dispatches its MCP call. */
    async prepare(call) {
        const directory = await privateDirectory(this.actionDirectory(call));
        checkScopedBusinessAction(call, call.run, call.requestHash);
        assertAkAgentSecretFree(call);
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
            requireValue(existing === undefined, 'BusinessComponentAlreadyPrepared', 'action');
            await atomicReplace(join(directory, 'prepared.json'), canonicalJson(call));
            return deepFreeze(structuredClone(call));
        });
    }
    /** Claim exactly once and return the MCP request. Unknown claims are never made available for replay. */
    async claim(run, actionKey, requestHash, validatePrepared) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let raw;
        try {
            raw = JSON.parse(await readPrivate(join(directory, 'prepared.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                requireValue(false, 'BusinessComponentPreparationMissing', 'action');
            throw error;
        }
        assertAkAgentSecretFree(raw);
        const call = exact(raw, ['run', 'actionKey', 'attempt', 'scope', 'action', 'toolName', 'requestHash'], [], 'prepared');
        checkScopedBusinessAction(call, run, requestHash);
        requireValue(call.actionKey === actionKey, 'BusinessComponentClaimMismatch', 'actionKey');
        const unknown = decodeOutcome({ status: 'Unknown', requestHash: call.requestHash }, call);
        return new LocalWriter(directory).withWriter(async () => {
            requireValue(!await this.lookup(call), 'BusinessComponentAlreadyClaimed', 'action');
            requireValue(call.action.operation !== 'Deploy' || call.toolName === 'appbuilder_copilot_deployment_save' || validatePrepared, 'BusinessComponentToolRevisionChanged', 'toolName');
            await validatePrepared?.(call);
            assertJson(call);
            await atomicReplace(join(directory, 'request.json'), canonicalJson(call));
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(unknown));
            return deepFreeze(structuredClone(call));
        });
    }
    /** Accepts only the original response for an existing claim, with no implicit retry or verification read. */
    async acceptResponse(run, actionKey, requestHash, response) {
        const directory = await privateDirectory(this.actionDirectory({ run, actionKey: text(actionKey, 'actionKey') }));
        let raw;
        try {
            raw = JSON.parse(await readPrivate(join(directory, 'request.json')));
        }
        catch (error) {
            if (errorCode(error) === 'ENOENT')
                requireValue(false, 'BusinessComponentClaimMissing', 'action');
            throw error;
        }
        assertAkAgentSecretFree(raw);
        const call = exact(raw, ['run', 'actionKey', 'attempt', 'scope', 'action', 'toolName', 'requestHash'], [], 'request');
        checkScopedBusinessAction(call, run, requestHash);
        requireValue(call.actionKey === actionKey, 'BusinessComponentClaimMismatch', 'actionKey');
        const originalResponse = structuredClone(response);
        assertJson(originalResponse);
        const originalResponseHash = contentHash(originalResponse);
        const observed = decodeOutcome(observeScopedBusinessComponentResponse(call, run, requestHash, response), call);
        return new LocalWriter(directory).withWriter(async () => {
            const current = await this.lookup(call);
            requireValue(current, 'BusinessComponentClaimMissing', 'action');
            if (current.status !== 'Unknown') {
                requireValue(current.requestHash === observed.requestHash && ('originalResponseHash' in current ? current.originalResponseHash : undefined) === originalResponseHash, 'BusinessComponentOriginalResponseMismatch', 'response');
                return current;
            }
            if ('originalResponseHash' in current) {
                requireValue(current.originalResponseHash === originalResponseHash, 'BusinessComponentOriginalResponseMismatch', 'response');
                return current;
            }
            const accepted = observed.status === 'Unknown'
                ? { status: 'Unknown', requestHash: observed.requestHash, originalResponseHash }
                : { ...observed, originalResponseHash };
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(accepted));
            return accepted;
        });
    }
    async dispatch(call, invoke) {
        const directory = await privateDirectory(this.actionDirectory(call));
        const unknown = decodeOutcome({ status: 'Unknown', requestHash: call.requestHash }, call);
        return new LocalWriter(directory).withWriter(async () => {
            requireValue(!await this.lookup(call), 'BusinessComponentAlreadyClaimed', 'action');
            assertAkAgentSecretFree(call);
            assertJson(call);
            await atomicReplace(join(directory, 'request.json'), canonicalJson(call));
            assertJson(unknown);
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(unknown));
            try {
                const observed = decodeOutcome(await invoke(), call);
                if (observed.status !== 'Unknown' || 'pendingDeploymentId' in observed) {
                    assertJson(observed);
                    await atomicReplace(join(directory, 'outcome.json'), canonicalJson(observed));
                }
                return observed;
            }
            catch {
                return await this.lookup(call) ?? unknown;
            }
        });
    }
    async recoverClaimWriter(call, expectedToken) {
        requireValue(await this.lookup(call), 'BusinessComponentClaimMissing', 'action');
        await new LocalWriter(await privateDirectory(this.actionDirectory(call))).recover(expectedToken);
    }
    /** Rebuild the verified receipt in memory. Never persist permission principals or return them to the CLI. */
    deploymentReceipt(call, evidence, outcome) {
        const { action } = call;
        requireValue(action.operation === 'Deploy', 'BusinessComponentReadbackUnsupported', 'action');
        const reads = exact(evidence, ['deploymentsResponse', 'permissionsResponse'], ['originalResponse'], 'deploymentReadback');
        const expected = action.arguments;
        let id;
        if ('originalResponseHash' in outcome) {
            // Existing CLI runs retain only the digest of the exact response envelope.
            requireValue(reads.originalResponse && outcome.originalResponseHash === contentHash(reads.originalResponse), 'BusinessComponentOriginalResponseMismatch', 'originalResponse');
            const original = object(parseMcpBody(reads.originalResponse), 'originalResponse');
            id = int64(original.DeploymentId);
            requireValue(original.Status === 'Unknown' && (!expected.deploymentId || expected.deploymentId === id), 'CopilotDeploymentReceiptMismatch', 'DeploymentId');
        }
        else {
            requireValue('pendingDeploymentId' in outcome, 'BusinessComponentOriginalResponseMismatch', 'originalResponse');
            id = int64(outcome.pendingDeploymentId);
        }
        const list = reads.deploymentsResponse;
        const scope = { applicationId: expected.targetApplicationId, listSetId: expected.targetApplicationId, appId: action.targetAppId };
        const deployments = readBusinessCopilotDeployments(scope, list, expected.sourceCopilotId);
        const index = deployments.items.findIndex(item => item.id === id && item.status === expected.status);
        // An exact positive match is sufficient. A missing item never authorizes a retry.
        requireValue(index >= 0, 'CopilotDeploymentReceiptMismatch', 'deployments');
        const items = object(parseMcpBody(list), 'deployments').Items;
        return { structuredContent: { Status: 'Deployed', DeploymentId: id, Deployment: items[index],
                Permissions: parseMcpBody(reads.permissionsResponse) } };
    }
    async reconcileDeployment(call, evidence) {
        const directory = await privateDirectory(this.actionDirectory(call));
        return new LocalWriter(directory).withWriter(async () => {
            const current = await this.lookup(call);
            requireValue(current, 'BusinessComponentClaimMissing', 'action');
            if (current.status !== 'Unknown')
                return current;
            const receipt = this.deploymentReceipt(call, evidence, current);
            const verified = observeScopedBusinessComponentResponse(call, call.run, call.requestHash, receipt);
            requireValue(verified.status === 'Deployed', 'CopilotDeploymentReceiptMismatch', 'deploymentReadback');
            const accepted = 'originalResponseHash' in current ? { ...verified, originalResponseHash: current.originalResponseHash } : verified;
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(accepted));
            return accepted;
        });
    }
    async recordReadback(call, next) {
        const directory = await privateDirectory(this.actionDirectory(call));
        const outcome = decodeOutcome(next, call);
        return new LocalWriter(directory).withWriter(async () => {
            const current = await this.lookup(call);
            requireValue(current, 'BusinessComponentClaimMissing', 'action');
            if (current.status !== 'Unknown'
                && !(current.status === 'Applied' && outcome.status === 'AccessReadVerified'))
                return current;
            const accepted = 'originalResponseHash' in current ? { ...outcome, originalResponseHash: current.originalResponseHash } : outcome;
            assertJson(accepted);
            await atomicReplace(join(directory, 'outcome.json'), canonicalJson(accepted));
            return accepted;
        });
    }
}
