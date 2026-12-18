import { registeredTool } from '../contracts/tool-names.js';
import { requireListTarget } from './step-record.js';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { exact, object, requireValue } from '../contracts/values.js';
import { decodeNotification, parseMcpBody } from '../adapters/index.js';
import { asJson, checkIdentity, currentAttempt, same } from './step-record.js';
import { contentHash } from './protocol.js';
import { atomicReplace, errorCode, LocalWriter, privateDirectory, readPrivate } from './step-file.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
/** Independent, explicit baseline Read step. It is never dispatched by a save/receipt method. */
export class NotificationBaselineReader {
    directory;
    identity;
    parentStore;
    writeFault;
    constructor(directory, identity, parentStore, writeFault) {
        this.directory = directory;
        this.identity = identity;
        this.parentStore = parentStore;
        this.writeFault = writeFault;
        checkIdentity(identity);
    }
    async guard(create, acceptLate = false) {
        const run = await this.parentStore.loadRun(this.identity.runId), step = run.steps.find(s => s.definition.stepKey === create.stepKey), current = step && currentAttempt(step), r = current?.result;
        requireValue(same(run.identity, this.identity) && step?.definition.objectKind === 'Notification' && step.definition.operation === 'Create'
            && current?.attempt === create.attempt && current.state === 'Succeeded' && r?.status === 'Succeeded' && r.actualStatus === 0
            && r.receipt?.kind === 'McpList' && r.receipt.Kind === 'Notification' && r.receipt.ListId === create.listId
            && same(r.receipt.ObjectIds, [create.notificationId]) && current.fileAction?.actionRef === create.actionRef
            && current.prepared?.request?.requestHash === create.requestHash, 'NotificationNotReceiptConfirmed', 'create');
        requireValue(acceptLate || !run.cancelled, 'RunCancelled', 'identity');
        return requireListTarget(step.definition.target);
    }
    async locked(work) {
        const root = await privateDirectory(this.directory), writer = new LocalWriter(root);
        return writer.withWriter(() => work(join(root, 'baseline-read.json')));
    }
    async prepare(create, target, source) {
        const parentTarget = await this.guard(create);
        requireValue(same(target, parentTarget), 'NotificationBaselineIdentityMismatch', 'target');
        requireValue(create.proof === 'WriteAcknowledged' && create.listId === target.listId
            && create.notificationId === target.objectId && target.listType === 1, 'NotificationNotReceiptConfirmed', 'create');
        await restoreResourceSnapshot(source.ref, { releaseDirectory: source.releaseDirectory }, source.profileRoot);
        return this.locked(async (path) => {
            try {
                await readPrivate(path);
                requireValue(false, 'BaselineReadAlreadyExists', 'read');
            }
            catch (e) {
                if (errorCode(e) !== 'ENOENT')
                    throw e;
            }
            const action = { kind: 'Read', stepKey: 'read-t14-notification-baseline', actionRef: randomUUID(), identity: this.identity,
                target, create, source, arguments: { applicationId: target.applicationId, listId: target.listId, kind: 'Notification', objectId: create.notificationId } };
            const state = { action, phase: 'Prepared', dispatched: false, actionHash: contentHash(asJson(action)) };
            await atomicReplace(path, JSON.stringify(state), this.writeFault);
            return state;
        });
    }
    validate(state, create, target) {
        requireValue(same(state.action.identity, this.identity) && same(state.action.create, create)
            && state.action.stepKey === 'read-t14-notification-baseline' && state.action.kind === 'Read'
            && state.actionHash === contentHash(asJson(state.action)) && state.action.arguments.kind === 'Notification'
            && state.action.arguments.objectId === create.notificationId && requireListTarget(state.action.target).objectId === create.notificationId, 'NotificationBaselineActionMismatch', 'action');
        requireValue(same(requireListTarget(state.action.target), target) && same(state.action.arguments, { applicationId: target.applicationId, listId: target.listId, kind: 'Notification', objectId: target.objectId }), 'NotificationBaselineIdentityMismatch', 'target');
    }
    async dispatch(create) {
        const target = await this.guard(create);
        return this.locked(async (path) => {
            const state = JSON.parse(await readPrivate(path));
            this.validate(state, create, target);
            requireValue(state.phase === 'Prepared' && !state.dispatched, 'BaselineReadReplayForbidden', 'phase');
            await restoreResourceSnapshot(state.action.source.ref, { releaseDirectory: state.action.source.releaseDirectory }, state.action.source.profileRoot);
            // One atomic state transition holds Submitting, the exact action and its one-time dispatch marker.
            state.phase = 'Submitting';
            state.dispatched = true;
            await atomicReplace(path, JSON.stringify(state), this.writeFault);
            return { action: state.action, registeredToolName: registeredTool('appbuilder_list_object_get'), arguments: state.action.arguments };
        });
    }
    async accept(create, action, response) {
        const target = await this.guard(create, true);
        return this.locked(async (path) => {
            const state = JSON.parse(await readPrivate(path));
            this.validate(state, create, target);
            requireValue(same(action, state.action) && state.dispatched && ['Submitting', 'Unknown'].includes(state.phase), 'NotificationBaselineActionMismatch', 'action');
            try {
                const body = object(parseMcpBody(response), 'response');
                requireValue(body.Status === 0, 'NotificationBaselineUnavailable', 'Status');
                const data = exact(body.Data, ['Notification'], ['Layout', 'WorkflowBundle', 'PublicForm'], 'Data');
                requireValue(['Layout', 'WorkflowBundle', 'PublicForm'].every(k => data[k] === undefined || data[k] === null), 'UnexpectedBaselineObject', 'Data');
                const wire = object(data.Notification, 'Notification'), definition = decodeNotification(wire, requireListTarget(state.action.target));
                state.baseline = { wire, definition, responseHash: contentHash(asJson(response)) };
                state.phase = 'Succeeded';
            }
            catch {
                state.phase = 'Unknown';
            }
            await atomicReplace(path, JSON.stringify(state), this.writeFault);
            return state;
        });
    }
    async confirmed(create) {
        const target = await this.guard(create, true);
        return this.locked(async (path) => {
            const state = JSON.parse(await readPrivate(path));
            this.validate(state, create, target);
            await restoreResourceSnapshot(state.action.source.ref, { releaseDirectory: state.action.source.releaseDirectory }, state.action.source.profileRoot);
            requireValue(state.phase === 'Succeeded' && state.dispatched && state.baseline
                && same(decodeNotification(state.baseline.wire, requireListTarget(state.action.target)), state.baseline.definition), 'IncompleteNotificationBaseline', 'baseline');
            return { ...state.baseline, action: state.action, proof: 'McpReadCompleteBaseline' };
        });
    }
}
