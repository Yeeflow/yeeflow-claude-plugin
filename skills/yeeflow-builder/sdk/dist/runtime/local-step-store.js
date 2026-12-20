import { registeredTool } from '../contracts/tool-names.js';
import { checkPlannedUpdate, planDefinitionEvidence, plannedDefinition } from './plan-definition-checks.js';
import { COMPONENT_PERMISSION_BINDING, isComponentPermissionInput, componentPermissionReadbackCall, componentPermissionToolHash, validateComponentPermissionResponse, validatePermissionReadbackAction } from './component-permission-execution.js';
import { isProductionAtomicSnapshotBound } from './atomic-native-policy.js';
import { AKAGENT_SAVE_BINDINGS, isAkAgentSaveBinding, isNativeAkAgentSaveInput, validateAkAgentSaveResponse, validateAkAgentSaveParent } from './akagent-save.js';
import { DASHBOARD_SAVE_BINDING, isNativeDashboardSaveInput, validateDashboardSaveResponse, validateDashboardSaveParent, validateDashboardSaveDispatch } from './dashboard-save.js';
import { DATA_REPORT_DRAFT_BINDING, isNativeDataReportDraftInput, validateDataReportDraftResponse, validateDataReportDraftParent } from './data-report-draft.js';
import { DATA_REPORT_PARENT_BINDING } from './data-report-parent.js';
import { FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, isFormReportNativeBinding, permitsFormReportStatusRepairSnapshots, isNativeFormReportDraftInput, validateFormReportDraftResponse, validateFormReportDraftParent } from './form-report-draft.js';
import { SCHEDULED_WORKFLOW_DRAFT_BINDING, isNativeScheduledDraftInput, validateScheduledDraftSaveResponse, validateScheduledDraftParent } from './scheduled-workflow-draft.js';
import { listDefaultStep, validateListWriteReadback } from './basic-list-create-readback.js';
import basicListExecution from '../contracts/basic-list-execution.generated.js';
import { isAkAgentKind } from '../contracts/agent-copilot.js';
import { AKAGENT_EXECUTION_BINDINGS, isAkAgentBinding, validateAkAgentResult, validateAkAgentSimulationResponse } from './akagent-execution.js';
import { DASHBOARD_EXECUTION_BINDING, validateDashboardResult, validateDashboardSimulationResponse } from './dashboard-execution.js';
import { DATA_REPORT_EXECUTION_BINDING, validateDataReportResult, validateDataReportSimulationResponse } from './data-report-execution.js';
import { REAL_SOURCE_FORM_REPORT_BINDING } from './form-report-real-source.js';
import { FORM_REPORT_EXECUTION_BINDING, validateFormReportResult, validateFormReportSimulationResponse } from './form-report-execution.js';
import { SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING } from './scheduled-workflow-construction.js';
import { SCHEDULED_WORKFLOW_EXECUTION_BINDING } from './scheduled-workflow-native-codec.js';
import { LIST_WORKFLOW_EXECUTION_BINDING, validateListWorkflowResult, validateListWorkflowSaveResponse } from './list-workflow-execution.js';
import { validateWorkflowPreparedBinding } from './step-record.js';
import { checkedWorkflowLifecycleInput, workflowLifecycleSource, workflowLifecycleCallData, nextWorkflowLifecyclePhase, decodeWorkflowLifecycleResponse, workflowLifecycleSummary } from './workflow-lifecycle.js';
import { isLocalWorkflowBinding, validateWorkflowResult, validateWorkflowSimulationObservation, WORKFLOW_NATIVE_SAVE_BINDING, validateWorkflowSaveResponse, isNativeWorkflowExecutionInput, assertWorkflowExecutionAuthority } from './workflow-execution.js';
import { APP_EXECUTION_BINDING, validateAppResult } from './app-execution.js';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';
import { isViewCreateInput } from '../contracts/view.js';
import { deepFreeze, exact, object, ProtocolError, requireValue, objectPlanId, sha256, text } from '../contracts/values.js';
import { ExecutionObservation } from './observation.js';
import { contentHash, interruptedSubmission, parseEnvelope, transitionStep, validateReceipt, validateResult } from './protocol.js';
import { ViewPreparer } from './prepare-view.js';
import { ViewCreatePreparer } from './prepare-view-create.js';
import { createPreparationRevision } from './uat-view-revision.js';
import { restoreCatalogSnapshot, restoreResourceSnapshot } from './resource-snapshot.js';
import { LocalWriter, atomicReplace, errorCode, privateDirectory, readPrivate, retainFile, runFiles } from './step-file.js';
import { asJson, businessReceipt, checkedRun, checkIdentity, confirmedSubmission, connectionOf, currentAttempt, dependsOn, same, requireInstructionSource, targetKey, validateNoWrite } from './step-record.js';
import { checkBinding } from './registry.js';
import native from '../contracts/native-view.generated.js';
import fieldsNative from '../contracts/native-fields.generated.js';
import formNative from '../contracts/native-form.generated.js';
import notificationNative from '../contracts/native-notification.generated.js';
import publicFormNative from '../contracts/native-public-form.generated.js';
import documentNative from '../contracts/native-document-library.generated.js';
import { DOCUMENT_MCP_CONTRACT_HASHES } from '../contracts/document-library.js';
import { validateDocumentCreateSubmission } from './document-create-execution.js';
// The Read envelope fingerprints the operation identity, target and binding.
function observedReadAction(run, step, binding, snapshots) {
    const current = currentAttempt(step);
    const observation = { operationId: current.operationId, target: step.definition.target, binding };
    const hash = contentHash(asJson(observation));
    return { formatVersion: '1.0', actionRef: randomUUID(), kind: 'Read', identity: run.identity,
        stepKey: step.definition.stepKey, attempt: current.attempt, ...observation,
        artifactHash: hash, payloadHash: hash, snapshots: snapshots.map(snapshot => snapshot.ref) };
}
export class LocalStepStore {
    options;
    directory;
    writer;
    // checkedRun returns a deeply frozen record. Always reread the private file, even on a hit.
    #lastRun;
    validated = new Map();
    cancelledRuns = new Set();
    constructor(options, directory) {
        this.options = options;
        this.directory = directory;
        this.writer = new LocalWriter(directory);
    }
    static async open(options) {
        const directory = await privateDirectory(options.directory);
        await privateDirectory(join(directory, 'runs'));
        await privateDirectory(join(directory, 'snapshots'));
        return new LocalStepStore(options, directory);
    }
    writerOwner() { return this.writer.owner(); }
    async recoverWriter(expectedToken) {
        await this.writer.recover(expectedToken);
        this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', phase: 'recovery', status: 'WriterRecovered' });
    }
    log(record) { try {
        this.options.logger?.log(record);
    }
    catch { /* Diagnostic failure cannot change submission facts. */ } }
    path(runId) { return join(this.directory, 'runs', contentHash(runId) + '.json'); }
    context(run, step) {
        const attempt = step && currentAttempt(step), prepared = attempt?.prepared, action = attempt?.fileAction ?? attempt?.readAction;
        return { requestId: attempt?.operationId ?? run.identity.runId, traceId: run.identity.runId, runId: run.identity.runId, planRef: run.identity.planRef,
            ...(step ? { stepKey: step.definition.stepKey, attempt: attempt.attempt, objectKind: step.definition.objectKind, operation: step.definition.operation,
                targetRef: targetKey(run, step), ...(action ? { actionRef: action.actionRef } : {}) } : {}), ...(prepared ? { adapterBinding: prepared.binding.adapterBinding, toolName: prepared.binding.toolName,
                contractHash: prepared.binding.contractHash, ...(prepared.kind === 'PreparedView' ? { artifactHash: prepared.view.artifactHash } : {}), requestHash: prepared.payloadHash }
                : action ? { adapterBinding: action.binding.adapterBinding, toolName: action.binding.toolName, contractHash: action.binding.contractHash, artifactHash: action.artifactHash, requestHash: action.payloadHash } : {}) };
    }
    bindObjectPlan(run, step, prepared) {
        const plan = this.options.objectPlan;
        if (!plan)
            return;
        const toolMatches = plan.toolName === prepared.binding.toolName || (prepared.binding.adapterBinding === COMPONENT_PERMISSION_BINDING
            && prepared.binding.toolName === registeredTool(plan.toolName));
        requireValue(same(plan.identity, run.identity) && same(plan.step, step.definition)
            && prepared.request && toolMatches, 'ObjectPlanPreparationMismatch', 'step');
        const candidate = prepared.request.candidate.input;
        if (plan.workflowRequirements?.some(r => r.definitionChecks?.length)) {
            checkPlannedUpdate(plan, plannedDefinition(candidate), candidate.objectKind === 'ListWorkflowBundle' ? 'ListWorkflowPlanMismatch' : 'ObjectDefinitionPlanMismatch');
        }
        prepared.objectPlanHash = objectPlanId(plan.planHash);
    }
    async readRun(path) {
        const text = await readPrivate(path);
        if (this.#lastRun?.path === path && this.#lastRun.text === text)
            return this.#lastRun.record;
        const envelope = exact(JSON.parse(text), ['record', 'recordHash'], [], 'store');
        requireValue(envelope.recordHash === contentHash(asJson(envelope.record)), 'StoreIntegrityMismatch', 'recordHash');
        const record = checkedRun(envelope.record);
        this.#lastRun = { path, text, record };
        return record;
    }
    async loadRun(runId) {
        const run = await this.readRun(this.path(runId));
        requireValue(run.identity.runId === runId, 'RunIdentityMismatch', 'runId');
        return run;
    }
    /** Read-only recovery of an exact request and its retained original resource/profile bytes. */
    async restoreFixedRequest(identity, revision, stepKey, attempt, signal) {
        signal?.throwIfAborted();
        const fixed = structuredClone(identity), run = await this.loadRun(fixed.runId);
        signal?.throwIfAborted();
        requireValue(same(run.identity, fixed) && run.revision === revision, 'FixedRequestRecoveryBindingMismatch', 'run');
        const step = this.step(run, stepKey, attempt), prepared = currentAttempt(step).prepared;
        requireValue(prepared?.request, 'MissingFixedRequest', 'prepared');
        this.checkPrepared(run, step, prepared);
        for (const snapshot of prepared.snapshots) {
            signal?.throwIfAborted();
            await this.restore(snapshot);
            signal?.throwIfAborted();
        }
        return deepFreeze(structuredClone(prepared.request));
    }
    async confirmedSubmission(runId, stepKey, attempt) {
        const run = await this.loadRun(runId), submission = confirmedSubmission(run, stepKey, attempt);
        if (submission)
            for (const snapshot of currentAttempt(run.steps.find(s => s.definition.stepKey === stepKey)).prepared.snapshots)
                await this.restore(snapshot);
        return submission;
    }
    async initializeWorkflowLifecycle(identity, revision, stepKey, attempt, input, signal) {
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone({ identity, input }));
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), source = confirmedSubmission(run, stepKey, attempt);
            requireValue(source && !run.cancelled && !run.workflowLifecycle, 'WorkflowLifecycleInitializationRejected', 'run');
            const lifecycle = { formatVersion: 'T20-MinimalLifecycle-1.0', sourceStepKey: stepKey, sourceAttempt: attempt,
                sourceRequestHash: source.requestHash, input: fixed.input, inputHash: contentHash(asJson(fixed.input)), calls: [] };
            checkedWorkflowLifecycleInput(fixed.input, workflowLifecycleSource(run, lifecycle));
            for (const snapshot of currentAttempt(this.step(run, stepKey, attempt)).prepared.snapshots)
                await this.restore(snapshot);
            run.workflowLifecycle = lifecycle;
            return this.save(run, revision, signal);
        });
    }
    /** Commit one pending runtime call before the host can transmit it. A pending write is never re-exposed. */
    async claimWorkflowLifecycle(identity, revision, signal) {
        signal?.throwIfAborted();
        const fixed = deepFreeze(structuredClone(identity));
        return this.locked(async () => {
            const run = await this.edit(fixed, revision), lifecycle = run.workflowLifecycle;
            requireValue(lifecycle && !run.cancelled, 'WorkflowLifecycleUnavailable', 'run');
            const phase = nextWorkflowLifecyclePhase(lifecycle);
            requireValue(phase, 'WorkflowLifecyclePaused', 'phase');
            for (const snapshot of currentAttempt(this.step(run, lifecycle.sourceStepKey, lifecycle.sourceAttempt)).prepared.snapshots)
                await this.restore(snapshot);
            const call = { actionRef: randomUUID(), ...workflowLifecycleCallData(run, lifecycle, phase) };
            lifecycle.calls.push(call);
            const saved = await this.save(run, revision, signal);
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: { ...this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
                phase: 'handoff', status: 'WorkflowLifecycleClaimed', details: { phase: call.phase, automaticReplay: false } });
            return { run: saved, call: deepFreeze(structuredClone(call)) };
        });
    }
    async acceptWorkflowLifecycleResponse(identity, revision, actionRef, response) {
        const fixed = deepFreeze(structuredClone({ identity, actionRef, response }));
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), lifecycle = run.workflowLifecycle;
            requireValue(lifecycle, 'WorkflowLifecycleUnavailable', 'run');
            const index = lifecycle.calls.findIndex(c => c.actionRef === fixed.actionRef), call = lifecycle.calls[index];
            requireValue(call, 'WorkflowLifecycleActionMismatch', 'actionRef');
            const responseHash = contentHash(fixed.response);
            if (call.response !== undefined) {
                requireValue(call.responseHash === responseHash && same(call.response, fixed.response), 'WorkflowLifecycleDuplicateResponseConflict', 'response');
                return { run: checkedRun(run), duplicate: true };
            }
            requireValue(index === lifecycle.calls.length - 1, 'WorkflowLifecycleActionMismatch', 'actionRef');
            const prior = { ...lifecycle, calls: lifecycle.calls.slice(0, index) };
            call.response = fixed.response;
            call.responseHash = responseHash;
            call.result = decodeWorkflowLifecycleResponse(run, prior, call.phase, fixed.response);
            const saved = await this.save(run, revision);
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: { ...this.context(saved), requestId: call.actionRef, requestHash: call.requestHash, toolName: call.registeredToolName },
                phase: 'handoff', status: 'WorkflowLifecycle' + call.result.status, details: { phase: call.phase, responseHash, automaticReplay: false } });
            return { run: saved, duplicate: false };
        });
    }
    /** Read-only fixed-resource check; no latest release selection and no product reads. */
    async loadRetainedRun(runId) {
        const run = await this.loadRun(runId);
        for (const step of run.steps) {
            const attempt = currentAttempt(step);
            if (attempt.prepared)
                for (const snapshot of attempt.prepared.snapshots)
                    await this.restore(snapshot);
            else if (attempt.readAction)
                for (const ref of attempt.readAction.snapshots)
                    await this.restore({ ref, directory: 'snapshots/' + ref.snapshotHash });
        }
        return run;
    }
    async allRuns() {
        const result = [];
        for (const file of await runFiles(join(this.directory, 'runs'))) {
            const run = await this.readRun(join(this.directory, 'runs', file));
            requireValue(file === contentHash(run.identity.runId) + '.json', 'RunIdentityMismatch', 'file');
            result.push(run);
        }
        return result;
    }
    async save(run, expected, signal) {
        signal?.throwIfAborted();
        let previous;
        if (expected === 0) {
            try {
                await readPrivate(this.path(run.identity.runId));
                throw new ProtocolError('RunAlreadyExists', 'runId');
            }
            catch (error) {
                if (errorCode(error) !== 'ENOENT')
                    throw error;
            }
        }
        else {
            previous = await this.loadRun(run.identity.runId);
            requireValue(previous.revision === expected, 'RevisionConflict', 'revision');
        }
        signal?.throwIfAborted();
        const record = checkedRun({ ...run, revision: expected + 1 });
        const changed = record.steps.filter(step => {
            const before = previous?.steps.find(other => other.definition.stepKey === step.definition.stepKey);
            return !before || !same(currentAttempt(before), currentAttempt(step));
        });
        const context = this.context(record, changed[0]);
        const observation = new ExecutionObservation(), finish = observation.stage('save');
        try {
            const path = this.path(run.identity.runId), text = JSON.stringify({ record, recordHash: contentHash(asJson(record)) });
            await atomicReplace(path, text, this.abortableWriteFault(signal), record.revision);
            this.#lastRun = { path, text, record };
            finish('Succeeded', { fileWrites: 1 });
            for (const step of changed)
                this.log({ level: 'INFO', event: 'step.transitioned', component: 'Store', context: this.context(record, step), status: currentAttempt(step).state,
                    details: { revision: record.revision, expectedRevision: expected, evidenceLevel: currentAttempt(step).evidenceLevel, pausedBy: currentAttempt(step).pausedBy ?? 'none' } });
            const statistics = observation.summary('Succeeded');
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context, phase: 'save', status: 'AtomicWrite', durationMs: statistics.durationMs,
                counters: { fileWrites: 1 }, details: { revision: record.revision, expectedRevision: expected, bytes: Buffer.byteLength(JSON.stringify(record)) } });
            this.log({ level: 'INFO', event: 'run.statistics', component: 'Store', context, ...statistics });
            return record;
        }
        catch (error) {
            if (signal?.aborted) {
                finish('Cancelled');
                this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context, phase: 'save', status: 'Cancelled',
                    details: { revision: record.revision, expectedRevision: expected } });
                throw error;
            }
            finish('Failed');
            this.log({ level: 'ERROR', event: 'runtime.error', component: 'Store', context, phase: 'save', status: 'Failed', errorCode: 'StorePersistenceFailed', retryDisposition: 'none', details: { revision: record.revision, expectedRevision: expected } });
            throw error;
        }
    }
    /** Abort before rename; retain any already committed local record or native claim. */
    abortableWriteFault(signal) {
        if (!signal)
            return this.options.writeFault;
        return async (context) => {
            const committed = context.point === 'afterRename' || context.point === 'afterDirectorySync';
            if (!committed)
                signal.throwIfAborted();
            await this.options.writeFault?.(context);
            if (!committed)
                signal.throwIfAborted();
        };
    }
    async locked(action) {
        try {
            return await this.writer.withWriter(action);
        }
        catch (error) {
            this.log({ level: 'ERROR', event: 'runtime.error', component: 'Store', status: 'Failed', errorCode: error instanceof ProtocolError ? error.code : error instanceof Error && error.message === 'LocalWriterConflict' ? 'LocalWriterConflict' : 'StoreOperationFailed', retryDisposition: 'none' });
            throw error;
        }
    }
    async edit(identity, revision) {
        checkIdentity(identity);
        const run = await this.loadRun(identity.runId);
        requireValue(same(run.identity, identity), 'RunBindingMismatch', 'identity');
        requireValue(run.revision === revision, 'RevisionConflict', 'revision');
        return structuredClone(run);
    }
    step(run, stepKey, attempt) {
        const step = run.steps.find(step => step.definition.stepKey === stepKey);
        requireValue(step, 'UnknownStep', stepKey);
        requireValue(currentAttempt(step).attempt === attempt, 'AttemptConflict', stepKey);
        return step;
    }
    move(step, to) {
        const attempt = currentAttempt(step);
        attempt.state = transitionStep(attempt.state, to);
    }
    dependencyPaused(attempt, source = attempt.pausedBy) {
        return Boolean(source && attempt.pausedBy === source && attempt.state === 'WaitingManual'
            && !attempt.result && !attempt.fileAction && attempt.uncertainty?.error?.code === 'DependencyPaused');
    }
    async targetAvailable(run, step, request = currentAttempt(step).prepared?.request) {
        const key = targetKey(run, step);
        for (const existing of await this.allRuns())
            for (const other of existing.steps) {
                if (existing.identity.runId === run.identity.runId && other.definition.stepKey === step.definition.stepKey)
                    continue;
                if (targetKey(existing, other) !== key)
                    continue;
                if (existing.identity.runId !== run.identity.runId && existing.workflowLifecycle?.sourceStepKey === other.definition.stepKey) {
                    const status = workflowLifecycleSummary(existing).status, last = existing.workflowLifecycle.calls.at(-1);
                    requireValue(!['Ready', 'Unknown'].includes(status) && !(status === 'Cancelled' && last && (!last.result || last.result.status === 'Unknown')), 'WorkflowLifecycleTargetOwned', 'target');
                }
                const previous = currentAttempt(other);
                if (existing.cancelled && this.dependencyPaused(previous))
                    continue;
                if (existing.identity.runId === run.identity.runId) {
                    if (dependsOn(run, step, other.definition.stepKey) && previous.state === 'Succeeded' && step.definition.objectKind !== 'Fields')
                        continue;
                    if (dependsOn(run, other, step.definition.stepKey) && ['Pending', 'Prepared'].includes(previous.state))
                        continue;
                }
                // Fields targets the list for mutual exclusion. Only the submitted field IDs are created.
                if (previous.state === 'Succeeded' && step.definition.objectKind === 'Fields' && step.definition.operation === 'Create') {
                    const input = request?.candidate.input;
                    if (input?.objectKind === 'Fields') {
                        const prior = previous.prepared?.request?.candidate.input;
                        requireValue(prior?.objectKind === 'Fields', 'AlreadySucceededTarget', step.definition.stepKey);
                        const created = new Set(prior.definition.Upserts.map(field => field.FieldID));
                        requireValue(input.definition.Upserts.every(field => !created.has(field.FieldID)), 'AlreadySucceededTarget', step.definition.stepKey);
                    }
                    continue;
                }
                requireValue(previous.state === 'Succeeded' ? step.definition.operation !== 'Create' : previous.state === 'Failed' && previous.noWrite, previous.state === 'Succeeded' ? 'AlreadySucceededTarget' : 'SharedTargetPausedOrOwned', step.definition.stepKey);
            }
    }
    async createRun(identity, steps) {
        const input = structuredClone({ identity, steps });
        return this.locked(async () => {
            const run = { formatVersion: '1.0', sdkVersion: '0.1.0', protocolVersion: '1.0', revision: 1, identity: input.identity, cancelled: false,
                steps: input.steps.map(definition => ({ definition, attempts: [{ attempt: 1, operationId: randomUUID(), state: 'Pending', evidenceLevel: 'None' }] })) };
            checkedRun(run);
            // Reserved targets in other Runs also block a new Run before any prepare/call.
            for (const step of run.steps)
                await this.targetAvailable(run, step);
            return this.save(run, 0);
        });
    }
    async retain(source) {
        if ('kind' in source.ref) {
            const snapshot = await restoreCatalogSnapshot(source.ref, { releaseDirectory: source.releaseDirectory });
            const retained = { ref: snapshot.ref, directory: 'snapshots/' + snapshot.ref.snapshotHash }, root = join(this.directory, retained.directory);
            for (const name of ['package.json', 'manifest.json', 'lock.json'])
                await retainFile(join(root, 'release', name), await readPrivate(join(resolve(source.releaseDirectory), name)));
            await this.restore(retained);
            return retained;
        }
        const instruction = requireInstructionSource(source);
        const snapshot = await restoreResourceSnapshot(instruction.ref, { releaseDirectory: instruction.releaseDirectory }, instruction.profileRoot);
        const retained = { ref: snapshot.ref, directory: 'snapshots/' + snapshot.ref.snapshotHash }, root = join(this.directory, retained.directory);
        for (const name of ['package.json', 'manifest.json', 'lock.json'])
            await retainFile(join(root, 'release', name), await readPrivate(join(resolve(source.releaseDirectory), name)));
        await retainFile(join(root, 'profiles', snapshot.ref.profile.relativePath), snapshot.profileContent);
        await this.restore(retained);
        return retained;
    }
    restore(snapshot) {
        requireValue(snapshot.directory === 'snapshots/' + snapshot.ref.snapshotHash, 'SnapshotPathMismatch', 'snapshot');
        const root = join(this.directory, snapshot.directory);
        if ('kind' in snapshot.ref)
            return restoreCatalogSnapshot(snapshot.ref, { releaseDirectory: join(root, 'release') }).then(() => undefined);
        return restoreResourceSnapshot(snapshot.ref, { releaseDirectory: join(root, 'release') }, join(root, 'profiles'));
    }
    async preparer(run, definition, prepared, create = false) {
        const libraryViewCreate = create && definition.objectKind === 'View' && definition.operation === 'Create'
            && definition.target.listType === 16 && prepared.binding.objectId === 'list.view' && prepared.binding.operation === 'create'
            && createPreparationRevision(prepared.binding) !== undefined;
        requireValue(prepared.snapshots.length === (libraryViewCreate ? 3 : 2), 'SnapshotBindingMismatch', 'snapshots');
        const viewSnapshot = await this.restore(prepared.snapshots[0]), filterSnapshot = await this.restore(prepared.snapshots[1]);
        requireValue(viewSnapshot && filterSnapshot, 'InstructionSnapshotRequired', 'snapshot');
        requireValue(viewSnapshot.ref.release.sourceRevision === filterSnapshot.ref.release.sourceRevision, 'SnapshotBindingMismatch', 'snapshots');
        const listSnapshot = libraryViewCreate ? await this.restore(prepared.snapshots[2]) : undefined;
        requireValue(!libraryViewCreate || listSnapshot, 'InstructionSnapshotRequired', 'listSnapshot');
        const options = { viewSnapshot, filterSnapshot, ...(listSnapshot ? { listSnapshot } : {}), context: this.context(run), ...(this.options.logger ? { logger: this.options.logger } : {}) };
        return create ? new ViewCreatePreparer(options, createPreparationRevision(prepared.binding)) : new ViewPreparer(options);
    }
    checkPrepared(run, step, prepared, newPreparation = false) {
        exact(prepared.binding, ['environment', 'host', 'objectId', 'operation', 'toolName', 'contractHash', 'adapterBinding'], [], 'binding');
        for (const key of ['objectId', 'operation', 'toolName', 'adapterBinding'])
            text(prepared.binding[key], key);
        sha256(prepared.binding.contractHash);
        checkBinding(prepared.binding);
        const readAction = currentAttempt(step).readAction;
        if (readAction)
            requireValue(same(readAction.snapshots, prepared.snapshots.map(s => s.ref))
                && readAction.binding.adapterBinding === prepared.binding.adapterBinding, 'ReadPreparationBindingMismatch', 'prepared');
        requireValue(prepared.binding.environment === run.identity.environment && prepared.binding.host === run.identity.host
            && prepared.binding.operation === step.definition.operation.toLowerCase(), 'AdapterBindingMismatch', 'binding');
        requireValue(prepared.snapshots.every(snapshot => snapshot.ref.release.sdkVersion === run.sdkVersion && snapshot.ref.release.protocolVersion === run.protocolVersion), 'SnapshotVersionMismatch', 'snapshots');
        requireValue(prepared.snapshots.every(snapshot => {
            if (run.identity.environment !== 'production')
                return snapshot.ref.release.resourceVersion.startsWith(run.identity.environment + '-');
            if (newPreparation)
                return isProductionAtomicSnapshotBound(prepared.binding, snapshot.ref.release, this.options.publication);
            return snapshot.ref.release.resourceVersion.startsWith('production-');
        }), 'SnapshotEnvironmentMismatch', 'snapshots');
        for (const previousStep of run.steps)
            for (const previousAttempt of previousStep.attempts)
                if (previousAttempt.prepared) {
                    const previous = previousAttempt.prepared;
                    if (previousStep.definition.stepKey === step.definition.stepKey)
                        requireValue(same(previous.binding, prepared.binding), 'RunAdapterBindingMismatch', 'binding');
                    for (const snapshot of prepared.snapshots)
                        for (const prior of previous.snapshots) {
                            requireValue(same(snapshot.ref.release, prior.ref.release) || 'kind' in snapshot.ref && 'kind' in prior.ref
                                && permitsFormReportStatusRepairSnapshots(prepared.request?.candidate.input, previous.request?.candidate.input, snapshot.ref.release, prior.ref.release), 'RunSnapshotBindingMismatch', 'release');
                            if (!('kind' in snapshot.ref) && !('kind' in prior.ref) && snapshot.ref.agentType === prior.ref.agentType)
                                requireValue(same(snapshot.ref, prior.ref), 'RunSnapshotBindingMismatch', 'profile');
                        }
                }
        if (prepared.kind === 'PreparedView')
            requireValue(same(prepared.input.target, step.definition.target) && step.definition.objectKind === 'View'
                && step.definition.operation === (isViewCreateInput(prepared.input) ? prepared.input.operation : 'Update')
                && prepared.view.candidate.input.operation === step.definition.operation
                && same(prepared.view.candidate.input.target, step.definition.target) && prepared.binding.objectId === 'list.view', 'StepTargetMismatch', 'prepared');
        if (prepared.kind === 'PreparedView' && isViewCreateInput(prepared.input))
            requireValue(readAction && readAction.binding.operation === 'create'
                && readAction.binding.toolName === 'appbuilder_list_contract' && prepared.input.readActionHash === contentHash(asJson(readAction)), 'ReadPreparationBindingMismatch', 'Create.readAction');
        validateWorkflowPreparedBinding(run.identity, step.definition, prepared);
        if (prepared.request) {
            parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'store', traceId: 'store' }, message: 'FixedRequest', payload: prepared.request });
            requireValue(same(prepared.request.candidate.input.target, step.definition.target) && prepared.request.candidate.input.objectKind === step.definition.objectKind
                && prepared.request.candidate.input.operation === step.definition.operation && same(prepared.request.binding, prepared.binding)
                && prepared.request.resourceSnapshotHash === contentHash(asJson(prepared.snapshots.map(snapshot => snapshot.ref.snapshotHash)))
                && (prepared.kind !== 'PreparedView' || same(prepared.request.candidate, prepared.view.candidate)), 'FixedRequestBindingMismatch', 'request');
        }
    }
    async prepareView(identity, revision, stepKey, attempt, value) {
        requireValue(!isViewCreateInput(value.input), 'ViewModeUnsupported', 'prepareView');
        return this.prepareStoredView(identity, revision, stepKey, attempt, value);
    }
    async prepareCreate(identity, revision, stepKey, attempt, value) {
        requireValue(isViewCreateInput(value.input) && value.input.operation === 'Create', 'ViewModeUnsupported', 'prepareCreate');
        return this.prepareStoredView(identity, revision, stepKey, attempt, value);
    }
    async prepareStoredView(identity, revision, stepKey, attempt, value) {
        // Clone all data before awaiting; the encoder is only invoked before freezing Prepared.
        const { encode, ...data } = value, input = structuredClone(data), fixedIdentity = structuredClone(identity);
        return this.locked(async () => {
            const run = await this.edit(fixedIdentity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending', 'StepNotPreparable', stepKey);
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of input.snapshots)
                snapshots.push(await this.retain(source));
            const preparer = await this.preparer(run, step.definition, { snapshots, binding: input.binding }, isViewCreateInput(input.input));
            const { prepared: view } = await this.prepareArtifact(preparer, input.input, input.fixed);
            const request = encode?.(view);
            const prepared = structuredClone({ kind: 'PreparedView', input: input.input, view, binding: input.binding, snapshots,
                ...(request ? { request } : {}), payloadHash: contentHash(asJson(request ?? view)) });
            this.bindObjectPlan(run, step, prepared);
            this.checkPrepared(run, step, prepared, true);
            current.prepared = prepared;
            this.move(step, 'Prepared');
            const saved = await this.save(run, revision);
            this.validated.set(current.operationId, preparer);
            return saved;
        });
    }
    prepareArtifact(preparer, input, fixed) {
        if (isViewCreateInput(input)) {
            requireValue(preparer instanceof ViewCreatePreparer, 'ViewModeUnsupported', 'preparer');
            return preparer.prepareCreate(input, fixed);
        }
        requireValue(preparer instanceof ViewPreparer, 'ViewModeUnsupported', 'preparer');
        return preparer.prepareView(input, fixed);
    }
    /** T02 fixed transport artifact, already domain/codec validated by its producer; no new codec or domain builder here. */
    async prepareRequest(identity, revision, stepKey, attempt, request, sources, signal, workflowAuthority) {
        signal?.throwIfAborted();
        const fixed = structuredClone({ identity, request, sources });
        assertWorkflowExecutionAuthority(fixed.request.candidate.input, workflowAuthority);
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending', 'StepNotPreparable', stepKey);
            await this.targetAvailable(run, step, fixed.request);
            signal?.throwIfAborted();
            const snapshots = [];
            for (const source of fixed.sources) {
                signal?.throwIfAborted();
                snapshots.push(await this.retain(source));
            }
            signal?.throwIfAborted();
            const prepared = { kind: 'FixedRequest', request: fixed.request, binding: fixed.request.binding, snapshots, payloadHash: contentHash(asJson(fixed.request)) };
            this.bindObjectPlan(run, step, prepared);
            this.checkPrepared(run, step, prepared, true);
            current.prepared = prepared;
            this.move(step, 'Prepared');
            const signalBound = fixed.request.binding.adapterBinding === COMPONENT_PERMISSION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || fixed.request.binding.adapterBinding === documentNative.adapterBinding || fixed.request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || fixed.request.binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || isFormReportNativeBinding(fixed.request.binding.adapterBinding) || fixed.request.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || fixed.request.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || fixed.request.binding.adapterBinding === DATA_REPORT_EXECUTION_BINDING || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(fixed.request.binding.adapterBinding) || isAkAgentSaveBinding(fixed.request.binding.adapterBinding) || isAkAgentBinding(fixed.request.binding.adapterBinding);
            const saved = await this.save(run, revision, signalBound ? signal : undefined);
            if (signal?.aborted && signalBound)
                signal.throwIfAborted();
            if (signal?.aborted) {
                const cancelled = structuredClone(saved);
                this.cancel(cancelled);
                await this.save(cancelled, saved.revision);
                signal.throwIfAborted();
            }
            return saved;
        });
    }
    /** Add newly resolved child targets without rewriting the approved identity or any prior attempt. */
    async appendSteps(identity, revision, steps) {
        const fixed = structuredClone({ identity, steps });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && fixed.steps.length > 0
                && run.steps.every(step => currentAttempt(step).state === 'Succeeded'), 'StepsNotAppendable', 'steps');
            for (const definition of fixed.steps)
                run.steps.push({ definition, attempts: [{ attempt: 1, operationId: randomUUID(), state: 'Pending', evidenceLevel: 'None' }] });
            checkedRun(run);
            return this.save(run, revision);
        });
    }
    pause(run, source) {
        const blocked = new Set([source.definition.stepKey]);
        let changed = true;
        while (changed) {
            changed = false;
            for (const step of run.steps)
                if (!blocked.has(step.definition.stepKey) && (targetKey(run, step) === targetKey(run, source)
                    || step.definition.dependencyStepKeys.some(key => blocked.has(key)))) {
                    blocked.add(step.definition.stepKey);
                    changed = true;
                }
        }
        for (const step of run.steps)
            if (blocked.has(step.definition.stepKey) && step !== source && ['Pending', 'Prepared'].includes(currentAttempt(step).state)) {
                const attempt = currentAttempt(step);
                attempt.pausedBy = source.definition.stepKey;
                attempt.uncertainty = interruptedSubmission('Transport', 'DependencyPaused');
                attempt.evidenceLevel = 'Unknown';
                this.move(step, 'WaitingManual');
            }
    }
    outcome(run, step, value, lateReceipt = false) {
        const attempt = currentAttempt(step);
        requireValue(attempt.state === 'Submitting' || lateReceipt && attempt.fileAction && attempt.state === 'WaitingManual' && !attempt.pausedBy, 'StepNotSubmitting', step.definition.stepKey);
        // Correlated late receipts resolve only the recorded action, without dispatch.
        const finish = (state) => { if (lateReceipt && attempt.state === 'WaitingManual')
            attempt.state = state;
        else
            this.move(step, state); };
        delete attempt.uncertainty;
        this.validated.delete(attempt.operationId);
        const result = validateResult(value.result);
        attempt.result = result;
        if (value.noWrite) {
            validateNoWrite(value.noWrite, attempt, result);
            attempt.noWrite = structuredClone(value.noWrite);
        }
        if (businessReceipt(result)) {
            attempt.evidenceLevel = 'BusinessReceipt';
            finish('Succeeded');
        }
        else if (result.status === 'Unknown' || result.receipt?.kind === 'HostAcknowledged') {
            attempt.evidenceLevel = result.receipt ? 'CallObserved' : result.partialReceipts.length ? 'PartialReceipt' : 'Unknown';
            if (result.receipt?.kind === 'HostAcknowledged')
                attempt.uncertainty = interruptedSubmission('Transport', 'HostAcknowledgementOnly');
            finish('WaitingManual');
            this.pause(run, step);
        }
        else {
            attempt.evidenceLevel = attempt.noWrite ? 'KnownNoWrite' : result.partialReceipts.length ? 'PartialReceipt' : 'None';
            finish('Failed');
        }
    }
    cancel(run) {
        run.cancelled = true;
        this.cancelledRuns.add(run.identity.runId);
        for (const step of run.steps) {
            const attempt = currentAttempt(step);
            if (!['Pending', 'Prepared'].includes(attempt.state) && !this.dependencyPaused(attempt))
                continue;
            attempt.result = validateResult({ status: 'Cancelled', partialReceipts: [] });
            this.validated.delete(attempt.operationId);
            attempt.noWrite = { source: 'LocalPreDispatch', operationId: attempt.operationId, code: 'CancelledBeforeDispatch' };
            attempt.evidenceLevel = 'KnownNoWrite';
            attempt.state = 'Failed';
            delete attempt.pausedBy;
            delete attempt.uncertainty;
        }
    }
    async cancelRun(identity, revision) {
        const fixed = structuredClone(identity);
        return this.locked(async () => { const run = await this.edit(fixed, revision); this.cancel(run); return this.save(run, revision); });
    }
    /** Record a host-observed preparation error while no prepared request or submit action exists. */
    async rejectPreparation(identity, revision, stepKey, attempt, error) {
        asJson(error);
        const fixed = structuredClone({ identity, error });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending' && !current.prepared && !current.fileAction, 'PreparationAlreadyExposed', stepKey);
            const result = validateResult({ status: 'Failed', partialReceipts: [], error: { ...fixed.error, source: 'Protocol', disposition: 'none' } });
            const noWrite = { source: 'LocalPreDispatch', operationId: current.operationId, code: fixed.error.code };
            validateNoWrite(noWrite, current, result);
            current.result = result;
            current.noWrite = noWrite;
            current.evidenceLevel = 'KnownNoWrite';
            this.move(step, 'Failed');
            return this.save(run, revision);
        });
    }
    async newAttempt(identity, revision, stepKey, attempt) {
        const fixed = structuredClone(identity);
        return this.locked(async () => {
            const run = await this.edit(fixed, revision), step = this.step(run, stepKey, attempt), previous = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && previous.state === 'Failed' && previous.noWrite, 'AttemptNotRetryable', stepKey);
            if (previous.noWrite.source === 'VerifiedReadback')
                await this.targetAvailable(run, step);
            step.attempts.push({ attempt: attempt + 1, operationId: randomUUID(), state: 'Pending', evidenceLevel: 'None' });
            return this.save(run, revision);
        });
    }
    /** Explicit recovery is local-only; a missing final receipt can never cause a call. */
    async resume(identity, revision) {
        const fixed = structuredClone(identity);
        return this.locked(async () => {
            const run = await this.edit(fixed, revision);
            let changed = false;
            for (const step of run.steps)
                if (currentAttempt(step).state === 'Submitting') {
                    this.outcome(run, step, { result: interruptedSubmission('Transport', 'SubmissionReceiptMissing') });
                    changed = true;
                }
            const saved = changed ? await this.save(run, revision) : checkedRun(run);
            // Persist uncertainty before attempting to restore resources; even missing originals cannot remove the fence.
            for (const step of saved.steps) {
                const attempt = currentAttempt(step);
                if (attempt.readAction)
                    for (const ref of attempt.readAction.snapshots)
                        await this.restore({ ref, directory: 'snapshots/' + ref.snapshotHash });
                if (attempt.prepared) {
                    if (attempt.state === 'Prepared')
                        await this.restorePrepared(saved, step);
                    else
                        for (const snapshot of attempt.prepared.snapshots)
                            await this.restore(snapshot);
                }
            }
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: this.context(saved), phase: 'recovery', status: changed ? 'Unknown' : 'Restored',
                details: { recoveryDiscovery: changed ? 'SubmittingWithoutReceipt' : 'FixedRun', automaticReadback: false, automaticReplay: false } });
            return saved;
        });
    }
    async restorePrepared(run, step) {
        const attempt = currentAttempt(step), prepared = attempt.prepared;
        this.checkPrepared(run, step, prepared);
        if (prepared.kind === 'FixedRequest') {
            for (const snapshot of prepared.snapshots)
                await this.restore(snapshot);
            return;
        }
        // Always check retained originals; a cached artifact is not permission to use missing files.
        const restored = await this.preparer(run, step.definition, prepared, isViewCreateInput(prepared.input)), preparer = this.validated.get(attempt.operationId) ?? restored;
        await this.prepareArtifact(preparer, prepared.input, prepared.view);
        this.validated.set(attempt.operationId, preparer);
    }
    async submissionPreflight(run, step, binding, connection, requiresRequest, workflowAuthority) {
        const current = currentAttempt(step);
        if (step.definition.objectKind === 'DocumentLibrary' && step.definition.operation === 'Create')
            validateDocumentCreateSubmission(current.prepared?.request);
        requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Prepared' && !current.fileAction, 'StepNotSubmittable', step.definition.stepKey);
        requireValue(same(connectionOf(run.identity), connection), 'AdapterConnectionMismatch', 'connection');
        requireValue(same(current.prepared.binding, binding), 'AdapterBindingMismatch', 'binding');
        requireValue(!requiresRequest || current.prepared.request, 'MissingFixedRequest', 'prepared');
        if (requiresRequest && current.prepared.request)
            assertWorkflowExecutionAuthority(current.prepared.request.candidate.input, workflowAuthority);
        requireValue(step.definition.dependencyStepKeys.every(key => currentAttempt(run.steps.find(s => s.definition.stepKey === key)).state === 'Succeeded'), 'DependencyNotSucceeded', step.definition.stepKey);
        await this.targetAvailable(run, step);
    }
    /** Necessary pre-prepare read. T10 owns decoding returned wire data into a trusted typed baseline. */
    async readHandoff(identity, revision, stepKey, attempt, binding, connection, sources) {
        return this.readViewHandoff(identity, revision, stepKey, attempt, binding, connection, sources, false);
    }
    /** Create reads owner/Fields only. The not-yet-created target is never queried as an existing View. */
    async readCreateHandoff(identity, revision, stepKey, attempt, binding, connection, sources) {
        return this.readViewHandoff(identity, revision, stepKey, attempt, binding, connection, sources, true);
    }
    /** Complete layout readers keep the original action barrier and bind Type16 defaults to their ListAgent snapshot. */
    async readCompleteViewHandoff(identity, revision, stepKey, attempt, binding, connection, sources) {
        requireValue(binding.operation === 'create' || binding.operation === 'read', 'AdapterBindingMismatch', 'binding.operation');
        return this.readViewHandoff(identity, revision, stepKey, attempt, binding, connection, sources, binding.operation === 'create', true);
    }
    /** Record an observed Document read before storing the validated write. */
    async bindDocumentReads(identity, revision, stepKey, attempt, binding, sources, signalOrLegacyEvidence, legacySignal) {
        const signal = typeof signalOrLegacyEvidence === 'string' ? legacySignal : signalOrLegacyEvidence;
        signal?.throwIfAborted();
        const fixed = structuredClone({ identity, binding, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            signal?.throwIfAborted();
            requireValue(!run.cancelled && current.state === 'Pending' && !current.readAction && step.definition.target.listType === 16
                && fixed.binding.adapterBinding === 'codex-native-document-library-v1', 'ReadNotAvailable', stepKey);
            checkBinding(fixed.binding);
            await this.targetAvailable(run, step);
            signal?.throwIfAborted();
            const snapshots = [];
            for (const source of fixed.sources) {
                signal?.throwIfAborted();
                snapshots.push(await this.retain(source));
                signal?.throwIfAborted();
            }
            requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === 'DocmentLibraryPlanAgent', 'SnapshotBindingMismatch', 'snapshots');
            current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
            const saved = await this.save(run, revision, signal);
            signal?.throwIfAborted();
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction };
        });
    }
    /** Record an observed Fields read for legacy callers. Preparation can consume refreshed responses. */
    async bindFieldsReads(identity, revision, stepKey, attempt, binding, sources, _legacyEvidence) {
        const fixed = structuredClone({ identity, binding, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && current.state === 'Pending' && !current.readAction && step.definition.objectKind === 'Fields'
                && step.definition.operation === 'Create' && step.definition.target.listType === 1 && fixed.binding.adapterBinding === fieldsNative.adapterBinding, 'ReadNotAvailable', stepKey);
            checkBinding(fixed.binding);
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of fixed.sources)
                snapshots.push(await this.retain(source));
            requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === 'ListAgent', 'SnapshotBindingMismatch', 'snapshots');
            current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
            const saved = await this.save(run, revision);
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction };
        });
    }
    /** Bind only the finite Notification inputs. A baseline Read has its own durable action/step outside the two write steps. */
    async bindNotificationReads(identity, revision, stepKey, attempt, binding, sources, _legacyEvidence) {
        const fixed = structuredClone({ identity, binding, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending' && !current.readAction
                && step.definition.objectKind === 'Notification' && step.definition.target.listType === 1
                && fixed.binding.adapterBinding === notificationNative.adapterBinding, 'ReadNotAvailable', stepKey);
            checkBinding(fixed.binding);
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of fixed.sources)
                snapshots.push(await this.retain(source));
            requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === 'ListAgent', 'SnapshotBindingMismatch', 'snapshots');
            current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
            const saved = await this.save(run, revision);
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction };
        });
    }
    /** Bind only the finite PublicForm inputs. A baseline Read has its own durable action/step outside the two write steps. */
    async bindPublicFormReads(identity, revision, stepKey, attempt, binding, sources, _legacyEvidence) {
        const fixed = structuredClone({ identity, binding, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending' && !current.readAction
                && step.definition.objectKind === 'PublicForm' && step.definition.target.listType === 1
                && fixed.binding.adapterBinding === publicFormNative.adapterBinding, 'ReadNotAvailable', stepKey);
            checkBinding(fixed.binding);
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of fixed.sources)
                snapshots.push(await this.retain(source));
            requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === 'PublicFormFormAgent', 'SnapshotBindingMismatch', 'snapshots');
            current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
            const saved = await this.save(run, revision);
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction };
        });
    }
    /** Bind the necessary host-observed Form/ListInfo reads without another MCP dispatch. */
    async bindFormReads(identity, revision, stepKey, attempt, binding, sources, _legacyEvidence) {
        return this.bindLayoutReads(identity, revision, stepKey, attempt, binding, sources, false);
    }
    async bindDefaultViewReads(identity, revision, stepKey, attempt, binding, sources, _legacyEvidence) {
        return this.bindLayoutReads(identity, revision, stepKey, attempt, binding, sources, true);
    }
    async bindLayoutReads(identity, revision, stepKey, attempt, binding, sources, defaultView) {
        const fixed = structuredClone({ identity, binding, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            const defaultForm = step.definition.stepKey === 'default-form' && step.definition.identitySource?.kind === 'McpNecessaryIdentityRead';
            const standaloneForm = !step.definition.identitySource && run.identity.environment === fixed.binding.environment
                && fixed.binding.host === run.identity.host && fixed.binding.objectId === 'list.form' && fixed.binding.operation === 'update'
                && fixed.binding.toolName === 'appbuilder_list_object_write' && fixed.binding.contractHash === formNative.tools.appbuilder_list_object_write.declarationHash;
            const form = step.definition.objectKind === 'Form' && (step.definition.operation === 'Create'
                || step.definition.operation === 'Update' && (defaultForm || standaloneForm));
            const display = step.definition.objectKind === 'FormDisplay' && step.definition.operation === 'Update';
            const view = defaultView && step.definition.objectKind === 'View' && step.definition.operation === 'Update'
                && step.definition.stepKey === 'default-view' && step.definition.identitySource?.kind === 'McpNecessaryIdentityRead';
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending' && !current.readAction
                && (defaultView ? view : form || display)
                && (step.definition.target.listType === 1 || !defaultView && step.definition.target.listType === 16)
                && fixed.binding.adapterBinding === (defaultView ? native.adapterBinding : formNative.adapterBinding), 'ReadNotAvailable', stepKey);
            checkBinding(fixed.binding);
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of fixed.sources)
                snapshots.push(await this.retain(source));
            requireValue(snapshots.length === 1 && snapshots[0].ref.agentType === (form ? 'ListFormAgent' : 'ListAgent'), 'SnapshotBindingMismatch', 'snapshots');
            current.readAction = observedReadAction(run, step, fixed.binding, snapshots);
            const saved = await this.save(run, revision);
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction };
        });
    }
    async readViewHandoff(identity, revision, stepKey, attempt, binding, connection, sources, create, complete = false) {
        const fixed = structuredClone({ identity, binding, connection, sources });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(!run.cancelled && !this.cancelledRuns.has(run.identity.runId) && current.state === 'Pending' && !current.readAction, 'ReadNotAvailable', stepKey);
            requireValue(same(connectionOf(run.identity), fixed.connection), 'AdapterConnectionMismatch', 'connection');
            checkBinding(fixed.binding);
            requireValue(fixed.binding.host === run.identity.host && fixed.binding.environment === run.identity.environment
                && fixed.binding.objectId === 'list.view' && fixed.binding.operation === (create ? 'create' : 'read')
                && (!create || fixed.binding.toolName === 'appbuilder_list_contract')
                && step.definition.operation === (create ? 'Create' : 'Update') && step.definition.objectKind === 'View'
                && (step.definition.target.listType === 1 || complete && step.definition.target.listType === 16), 'AdapterBindingMismatch', 'binding');
            await this.targetAvailable(run, step);
            const snapshots = [];
            for (const source of fixed.sources)
                snapshots.push(await this.retain(source));
            const libraryDefaults = complete && create && step.definition.target.listType === 16;
            requireValue(snapshots.length === (libraryDefaults ? 3 : 2) && snapshots[0].ref.agentType === 'ListLayoutAgent' && snapshots[1].ref.agentType === 'FilterPlanningAgent'
                && (!libraryDefaults || snapshots[2].ref.agentType === 'ListAgent')
                && snapshots.every(s => same(snapshots[0].ref.release, s.ref.release)) && snapshots.every(s => run.identity.environment === 'production'
                ? isProductionAtomicSnapshotBound(fixed.binding, s.ref.release, this.options.publication)
                : s.ref.release.resourceVersion.startsWith(run.identity.environment + '-')), 'SnapshotBindingMismatch', 'snapshots');
            const payload = create ? { target: 'View', mode: 'Create' }
                : { applicationId: step.definition.target.applicationId, listId: step.definition.target.listId, kind: 'View', objectId: step.definition.target.objectId };
            const hash = contentHash(payload);
            current.readAction = { formatVersion: '1.0', actionRef: randomUUID(), kind: 'Read', identity: run.identity, stepKey, attempt,
                operationId: current.operationId, target: step.definition.target, binding: fixed.binding, artifactHash: hash, payloadHash: hash, snapshots: snapshots.map(s => s.ref) };
            const saved = await this.save(run, revision);
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).readAction, payload };
        });
    }
    /** Fix action association in the Submitting barrier, then expose it once. No host callback or network call. */
    async claimNativeDispatch(identity, revision, action, signal, workflowAuthority) {
        return this.claimDispatch(identity, revision, action, false, signal, workflowAuthority);
    }
    /** Explicit local simulation only. It grants no native transport authority. */
    async claimWorkflowSimulation(identity, revision, action, signal, workflowAuthority) {
        return this.claimDispatch(identity, revision, action, 'Workflow', signal, workflowAuthority);
    }
    async claimFormReportSimulation(identity, revision, action, signal) {
        return this.claimDispatch(identity, revision, action, 'FormReport', signal);
    }
    async claimDataReportSimulation(identity, revision, action, signal) {
        return this.claimDispatch(identity, revision, action, 'DataReport', signal);
    }
    async claimDashboardSimulation(identity, revision, action, signal) {
        return this.claimDispatch(identity, revision, action, 'Dashboard', signal);
    }
    async claimAkAgentSimulation(identity, revision, action, kind, signal) {
        requireValue(isAkAgentKind(kind), 'AkAgentKindInvalid', 'kind');
        return this.claimDispatch(identity, revision, action, kind, signal);
    }
    async claimDispatch(identity, revision, action, simulation, signal, workflowAuthority) {
        signal?.throwIfAborted();
        const fixed = structuredClone({ identity, action });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, fixed.action.stepKey, fixed.action.attempt), current = currentAttempt(step);
            signal?.throwIfAborted();
            if (!simulation && this.options.requirePlanForNativeClaim)
                requireValue(current.prepared?.objectPlanHash, 'ObjectPlanApprovalRequired', 'prepared');
            requireValue(!run.cancelled && !this.cancelledRuns.has(identity.runId) && current.state === 'Submitting'
                && fixed.action.kind === 'Submit' && same(current.fileAction, fixed.action)
                && (simulation ? step.definition.objectKind === simulation && (isAkAgentKind(simulation) ? fixed.action.binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS[simulation] : simulation === 'Workflow' ? isLocalWorkflowBinding(fixed.action.binding.adapterBinding) : (simulation === 'FormReport' ? [FORM_REPORT_EXECUTION_BINDING, REAL_SOURCE_FORM_REPORT_BINDING].includes(fixed.action.binding.adapterBinding) : (simulation === 'Dashboard' ? fixed.action.binding.adapterBinding === DASHBOARD_EXECUTION_BINDING : [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING].includes(fixed.action.binding.adapterBinding))))
                    : (step.definition.objectKind !== 'Workflow' || [WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(fixed.action.binding.adapterBinding))
                        && new Set([COMPONENT_PERMISSION_BINDING, basicListExecution.adapterBinding, native.adapterBinding, fieldsNative.adapterBinding, formNative.adapterBinding, notificationNative.adapterBinding, publicFormNative.adapterBinding, documentNative.adapterBinding, APP_EXECUTION_BINDING, LIST_WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING, FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING, DATA_REPORT_DRAFT_BINDING, DASHBOARD_SAVE_BINDING, ...Object.values(AKAGENT_SAVE_BINDINGS)]).has(fixed.action.binding.adapterBinding)) && current.prepared?.request, 'HostDispatchGateClosed', 'action');
            await this.restorePrepared(run, step);
            signal?.throwIfAborted();
            const input = current.prepared?.request?.candidate.input;
            assertWorkflowExecutionAuthority(input, workflowAuthority);
            if (!simulation && isNativeAkAgentSaveInput(input) && input.operation === 'Update') {
                const p = input.definition.construction;
                requireValue(p.kind === 'AkAgentSaveUpdate', 'AkAgentSaveOwnCreateRequired', 'parent');
                validateAkAgentSaveParent(input, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : undefined);
            }
            if (!simulation && isNativeDashboardSaveInput(input))
                validateDashboardSaveDispatch(input);
            if (!simulation && isNativeDashboardSaveInput(input) && input.operation === 'Update') {
                const p = input.definition.construction;
                requireValue(p.kind === 'DashboardSaveUpdate', 'DashboardSaveOwnCreateRequired', 'parent');
                validateDashboardSaveParent(input, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt), p.baselineParent ? confirmedSubmission(run, p.baselineParent.stepKey, p.baselineParent.attempt) : undefined);
            }
            if (!simulation && isNativeDataReportDraftInput(input) && input.operation === 'Update') {
                const p = input.definition.construction;
                requireValue(p.kind === 'DataReportDraftRename', 'DataReportDraftOwnCreateRequired', 'parent');
                validateDataReportDraftParent(input, confirmedSubmission(run, p.confirmedCreate.stepKey, p.confirmedCreate.attempt));
            }
            if (!simulation && isNativeFormReportDraftInput(input) && input.preparation.kind !== 'FormReportDraftCreate') {
                const parent = input.preparation.kind === 'FormReportStatusRepair' ? input.preparation.confirmedSaved : input.preparation.confirmedCreate;
                validateFormReportDraftParent(input, confirmedSubmission(run, parent.stepKey, parent.attempt));
            }
            if (!simulation && isNativeScheduledDraftInput(input) && input.operation === 'Update'
                && !(input.preparation.kind === 'ScheduledDraftEdit' && 'changes' in input.preparation)) {
                const parent = input.confirmedCreate;
                requireValue(parent, 'ScheduledOwnCreateRequired', 'parent');
                validateScheduledDraftParent(input, confirmedSubmission(run, parent.stepKey, parent.attempt));
            }
            if (!simulation)
                this.requireBasicListFields(run, step);
            const reportSimulation = simulation && (isAkAgentKind(simulation) || ['FormReport', 'DataReport', 'Dashboard'].includes(step.definition.objectKind));
            const reportPrefix = isAkAgentKind(simulation) ? 'akagent-' + simulation.toLowerCase() : simulation === 'Dashboard' ? 'dashboard' : simulation === 'DataReport' ? 'data-report' : 'form-report';
            const reportMode = isAkAgentKind(simulation) ? simulation + 'Simulation' : simulation === 'Dashboard' ? 'DashboardSimulation' : simulation === 'DataReport' ? 'DataReportSimulation' : 'FormReportSimulation';
            const path = join(this.directory, (reportSimulation ? reportPrefix + '-simulation-' : simulation ? 'workflow-simulation-' : 'native-dispatch-') + contentHash(asJson(fixed.action)) + '.json');
            let exists = false;
            try {
                await readPrivate(path);
                exists = true;
            }
            catch (error) {
                if (errorCode(error) !== 'ENOENT')
                    throw error;
            }
            signal?.throwIfAborted();
            requireValue(!exists, reportSimulation ? 'ReportSimulationAlreadyClaimed' : simulation ? 'WorkflowSimulationAlreadyClaimed' : 'NativeDispatchAlreadyClaimed', 'action');
            const claim = { formatVersion: '1.0', ...(simulation ? { mode: reportSimulation ? reportMode : 'WorkflowSimulation' } : {}), actionHash: contentHash(asJson(fixed.action)), requestHash: current.prepared.request.requestHash };
            try {
                await atomicReplace(path, JSON.stringify(claim), this.abortableWriteFault(signal), run.revision);
            }
            catch (error) {
                if (signal?.aborted)
                    signal.throwIfAborted();
                // This method has not exposed the dispatch call. Preserve only this local pre-dispatch NoWrite fact.
                this.outcome(run, step, { result: validateResult({ status: 'Failed', partialReceipts: [], error: { code: 'NativeDispatchPersistenceFailed', paths: [], source: 'Host', disposition: 'none' } }),
                    noWrite: { source: 'Adapter', operationId: fixed.action.operationId, code: 'NativeDispatchPersistenceFailed' } });
                await this.save(run, revision);
                throw error;
            }
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: this.context(run, step), phase: 'handoff', status: simulation ? 'WorkflowSimulationClaimed' : 'NativeDispatchClaimed',
                details: { automaticReadback: false, automaticReplay: false } });
            return { run: checkedRun(run), action: deepFreeze(fixed.action), request: current.prepared.request };
        });
    }
    requireBasicListFields(run, step) {
        const request = currentAttempt(step).prepared?.request;
        if (request?.binding.adapterBinding !== basicListExecution.adapterBinding)
            return;
        requireValue(request.candidate.input.objectKind === 'BasicList', 'BasicListTitleFieldRequired', 'Fields');
        if (request.candidate.input.definition.Fields?.length === 1)
            return;
        const contexts = request.candidate.input.resources.filter(r => r.relativePath === 'defaults/datalist/list/fixed-create.json');
        requireValue(contexts.length === 1, 'BasicListTitleFieldRequired', 'Fields');
        const context = object(JSON.parse(contexts[0].content), 'context'), plan = object(context.plan, 'plan');
        requireValue(plan.systemFieldMode === 'ServerDefault' && !Object.hasOwn(plan, 'titleFieldId')
            && contentHash(asJson(plan)) === run.identity.planHash && !Object.hasOwn(request.candidate.input.definition, 'Fields')
            && !Object.hasOwn(object(object(request.arguments, 'arguments').input, 'input'), 'Fields'), 'BasicListTitleFieldRequired', 'Fields');
    }
    async fileHandoff(identity, revision, stepKey, attempt, kind, binding, connection, signal, workflowAuthority) {
        signal?.throwIfAborted();
        const fixed = structuredClone({ identity, binding, connection });
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step), prepared = current.prepared;
            signal?.throwIfAborted();
            if (kind === 'Submit' && this.options.requirePlanForHandoff)
                requireValue(prepared?.objectPlanHash, 'ObjectPlanApprovalRequired', 'prepared');
            await this.submissionPreflight(run, step, fixed.binding, fixed.connection, kind === 'Submit', workflowAuthority);
            signal?.throwIfAborted();
            requireValue(prepared && (kind === 'PreparedView' ? prepared.kind === 'PreparedView' : kind === 'Submit'), 'MissingFixedRequest', 'prepared');
            await this.restorePrepared(run, step);
            signal?.throwIfAborted();
            if (kind === 'Submit')
                this.requireBasicListFields(run, step);
            const action = { formatVersion: '1.0', actionRef: randomUUID(), kind, identity: run.identity, stepKey, attempt,
                operationId: current.operationId, target: step.definition.target, binding: prepared.binding,
                artifactHash: prepared.kind === 'PreparedView' ? prepared.view.artifactHash : prepared.request.requestHash,
                payloadHash: prepared.payloadHash, snapshots: prepared.snapshots.map(s => s.ref) };
            current.fileAction = action;
            this.move(step, 'Submitting');
            const saved = await this.save(run, revision, signal);
            signal?.throwIfAborted();
            return { run: saved, action: currentAttempt(saved.steps.find(s => s.definition.stepKey === stepKey)).fileAction,
                payload: deepFreeze(structuredClone(kind === 'Submit' ? prepared.request : prepared)) };
        });
    }
    /** Freeze the read-only verification of the already uncertain permission Submit action. */
    async permissionReadbackHandoff(identity, revision, stepKey, attempt, signal) {
        signal?.throwIfAborted();
        const fixed = structuredClone(identity);
        return this.locked(async () => {
            const run = await this.edit(fixed, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step), request = current.prepared?.request;
            requireValue(!run.cancelled && current.state === 'WaitingManual' && !current.pausedBy && current.fileAction && request && isComponentPermissionInput(request.candidate.input), 'PermissionReadbackNotAvailable', 'step');
            await this.restorePrepared(run, step);
            signal?.throwIfAborted();
            const call = componentPermissionReadbackCall(request.candidate.input), binding = { ...request.binding, operation: 'read', toolName: call.toolName, contractHash: componentPermissionToolHash };
            if (current.permissionReadbackAction)
                return { run, action: current.permissionReadbackAction, call };
            const action = { formatVersion: '1.0', actionRef: randomUUID(), kind: 'Read', identity: run.identity, stepKey, attempt, operationId: current.operationId, target: step.definition.target, binding, artifactHash: request.requestHash, payloadHash: contentHash(asJson(call.arguments)), snapshots: [] };
            current.permissionReadbackAction = action;
            const saved = await this.save(run, revision, signal);
            signal?.throwIfAborted();
            return { run: saved, action, call };
        });
    }
    /** Receipt for the durable action and original artifact only. No Unknown manual unlock or replay. */
    async acceptReceipt(identity, revision, receipt) {
        const fixed = structuredClone({ identity, receipt });
        return this.locked(async () => {
            checkIdentity(fixed.identity);
            exact(fixed.receipt, ['action', 'outcome'], [], 'receipt');
            const loaded = await this.loadRun(fixed.identity.runId);
            requireValue(same(loaded.identity, fixed.identity), 'RunBindingMismatch', 'identity');
            const run = structuredClone(loaded), step = this.step(run, fixed.receipt.action.stepKey, fixed.receipt.action.attempt), current = currentAttempt(step);
            requireValue(current.fileAction && same(current.fileAction, fixed.receipt.action), 'FileActionMismatch', 'action');
            exact(fixed.receipt.outcome, ['result'], ['basicListCreateReadback', 'listFieldsReadback', 'listDefaultReadback', 'permissionResponse', 'noWrite', 'observation', 'workflowSaveResponse', 'scheduledSaveResponse', 'formReportDraftResponse', 'dataReportDraftResponse', 'dashboardSaveResponse', 'bundleResponse', 'formReportResponse', 'dataReportResponse', 'dashboardResponse', 'akAgentResponse', 'akAgentSaveResponse'], 'outcome');
            const result = validateResult(fixed.receipt.outcome.result);
            if (fixed.receipt.outcome.noWrite) {
                requireValue(['Adapter', 'VerifiedReadback'].includes(fixed.receipt.outcome.noWrite.source), 'InvalidNoWriteEvidence', 'noWrite');
                validateNoWrite(fixed.receipt.outcome.noWrite, current, result);
            }
            requireValue(step.definition.objectKind === 'Workflow' || !fixed.receipt.outcome.observation, 'UnexpectedWorkflowObservation', 'outcome');
            const documentRequest = current.prepared?.request, appInput = documentRequest?.candidate.input;
            validateListWriteReadback(documentRequest, result, fixed.receipt.outcome.basicListCreateReadback, fixed.receipt.outcome.listFieldsReadback, fixed.receipt.outcome.listDefaultReadback, fixed.receipt.outcome.noWrite);
            if (fixed.receipt.outcome.listDefaultReadback)
                requireValue(documentRequest && current.prepared?.objectPlanHash
                    && (step.definition.stepKey === 'display' || step.definition.identitySource) && step.definition.stepKey === listDefaultStep(documentRequest), 'ListDefaultReadbackOutsideScope', step.definition.stepKey);
            const listWriteReadback = fixed.receipt.outcome.basicListCreateReadback || fixed.receipt.outcome.listFieldsReadback
                || fixed.receipt.outcome.listDefaultReadback;
            if (listWriteReadback) {
                const actionHash = contentHash(asJson(fixed.receipt.action));
                const bytes = await readPrivate(join(this.directory, 'native-dispatch-' + actionHash + '.json')).catch(error => {
                    if (errorCode(error) !== 'ENOENT')
                        throw error;
                    throw new ProtocolError('ListCreateDispatchClaimRequired', 'claim');
                });
                const claim = exact(JSON.parse(bytes), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === actionHash && claim.requestHash === documentRequest?.requestHash, 'ListCreateDispatchClaimMismatch', 'claim');
            }
            if (documentRequest?.binding.adapterBinding === documentNative.adapterBinding
                && documentRequest.binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[documentRequest.binding.toolName]) {
                const actionHash = contentHash(asJson(fixed.receipt.action));
                const bytes = await readPrivate(join(this.directory, 'native-dispatch-' + actionHash + '.json')).catch(error => {
                    if (errorCode(error) !== 'ENOENT')
                        throw error;
                    throw new ProtocolError('DocumentDispatchClaimRequired', 'claim');
                });
                const claim = exact(JSON.parse(bytes), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === actionHash && claim.requestHash === documentRequest.requestHash, 'DocumentDispatchClaimMismatch', 'claim');
            }
            requireValue(isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !fixed.receipt.outcome.scheduledSaveResponse, 'UnexpectedScheduledSaveResponse', 'outcome');
            requireValue(step.definition.objectKind === 'Workflow' && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !fixed.receipt.outcome.workflowSaveResponse, 'UnexpectedWorkflowSaveResponse', 'outcome');
            requireValue(appInput?.objectKind === 'ListWorkflowBundle' || !fixed.receipt.outcome.bundleResponse, 'UnexpectedBundleResponse', 'outcome');
            requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? '') || !fixed.receipt.outcome.formReportDraftResponse, 'UnexpectedReportDraftResponse', 'outcome');
            requireValue(!isNativeFormReportDraftInput(appInput) || !fixed.receipt.outcome.formReportResponse, 'UnexpectedReportSimulationResponse', 'outcome');
            requireValue(step.definition.objectKind === 'FormReport' || !fixed.receipt.outcome.formReportResponse, 'UnexpectedReportSimulationResponse', 'outcome');
            requireValue(isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !fixed.receipt.outcome.dataReportDraftResponse, 'UnexpectedDataReportDraftResponse', 'outcome');
            requireValue(!isNativeDataReportDraftInput(appInput) || !fixed.receipt.outcome.dataReportResponse, 'UnexpectedDataReportSimulationResponse', 'outcome');
            requireValue(step.definition.objectKind === 'DataReport' || !fixed.receipt.outcome.dataReportResponse, 'UnexpectedDataReportSimulationResponse', 'outcome');
            requireValue(isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !fixed.receipt.outcome.dashboardSaveResponse, 'UnexpectedDashboardSaveResponse', 'outcome');
            requireValue(step.definition.objectKind === 'Dashboard' || !fixed.receipt.outcome.dashboardResponse, 'UnexpectedDashboardSimulationResponse', 'outcome');
            requireValue(isAkAgentKind(step.definition.objectKind) || !fixed.receipt.outcome.akAgentResponse, 'UnexpectedAkAgentSimulationResponse', 'outcome');
            requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? '') || !fixed.receipt.outcome.akAgentSaveResponse, 'UnexpectedAkAgentSaveResponse', 'outcome');
            requireValue(isComponentPermissionInput(appInput) || !fixed.receipt.outcome.permissionResponse, 'UnexpectedPermissionResponse', 'outcome');
            if (isComponentPermissionInput(appInput)) {
                exact(fixed.receipt.outcome, ['result', 'permissionResponse'], [], 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'PermissionDispatchClaimMismatch', 'claim');
                if (current.permissionReadbackAction)
                    validatePermissionReadbackAction(appInput, current.prepared.request.requestHash, current.permissionReadbackAction);
                validateComponentPermissionResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.permissionResponse, current.permissionReadbackAction ? contentHash(asJson(current.permissionReadbackAction)) : undefined);
            }
            else if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(current.prepared?.binding.adapterBinding ?? '')) {
                requireValue(!fixed.receipt.outcome.akAgentResponse && !fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedAkAgentSaveObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'AkAgentSaveClaimMismatch', 'claim');
                validateAkAgentSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.akAgentSaveResponse);
            }
            else if (isAkAgentKind(step.definition.objectKind)) {
                const kind = step.definition.objectKind;
                validateAkAgentResult(result);
                validateAkAgentSimulationResponse(result, fixed.receipt.outcome.akAgentResponse, kind);
                requireValue(!fixed.receipt.outcome.noWrite, 'AkAgentSimulationNoWriteUnsupported', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'akagent-' + kind.toLowerCase() + '-simulation-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'mode', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.mode === kind + 'Simulation' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'AkAgentSimulationClaimMismatch', 'claim');
            }
            else if (isNativeDashboardSaveInput(appInput) && current.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
                requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedDashboardSaveObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'DashboardSaveClaimMismatch', 'claim');
                validateDashboardSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dashboardSaveResponse);
            }
            else if (step.definition.objectKind === 'Dashboard') {
                validateDashboardResult(result);
                validateDashboardSimulationResponse(result, fixed.receipt.outcome.dashboardResponse);
                requireValue(!fixed.receipt.outcome.noWrite, 'DashboardSimulationNoWriteUnsupported', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'dashboard-simulation-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'mode', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.mode === 'DashboardSimulation' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'DashboardSimulationClaimMismatch', 'claim');
            }
            else if (isNativeDataReportDraftInput(appInput) && current.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
                requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedDataReportDraftObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'DataReportDraftClaimMismatch', 'claim');
                validateDataReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.dataReportDraftResponse);
            }
            else if (step.definition.objectKind === 'DataReport') {
                validateDataReportResult(result);
                validateDataReportSimulationResponse(result, fixed.receipt.outcome.dataReportResponse);
                requireValue(!fixed.receipt.outcome.noWrite, 'DataReportSimulationNoWriteUnsupported', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'data-report-simulation-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'mode', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.mode === 'DataReportSimulation' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'DataReportSimulationClaimMismatch', 'claim');
            }
            else if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(current.prepared?.binding.adapterBinding ?? '')) {
                requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedReportDraftObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'ReportDraftClaimMismatch', 'claim');
                validateFormReportDraftResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.formReportDraftResponse);
            }
            else if (step.definition.objectKind === 'FormReport') {
                validateFormReportResult(result);
                validateFormReportSimulationResponse(result, fixed.receipt.outcome.formReportResponse);
                requireValue(!fixed.receipt.outcome.noWrite, 'ReportSimulationNoWriteUnsupported', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'form-report-simulation-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'mode', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.mode === 'FormReportSimulation' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'ReportSimulationClaimMismatch', 'claim');
            }
            else if (isNativeScheduledDraftInput(appInput) && current.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
                requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedScheduledDraftObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'ScheduledDraftClaimMismatch', 'claim');
                validateScheduledDraftSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.scheduledSaveResponse);
            }
            else if (step.definition.objectKind === 'Workflow' && isNativeWorkflowExecutionInput(appInput) && current.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
                requireValue(!fixed.receipt.outcome.observation && !fixed.receipt.outcome.noWrite, 'UnexpectedWorkflowObservation', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'WorkflowNativeClaimMismatch', 'claim');
                validateWorkflowSaveResponse(appInput, current.prepared.request.requestHash, result, fixed.receipt.outcome.workflowSaveResponse);
            }
            else if (step.definition.objectKind === 'Workflow') {
                validateWorkflowResult(result);
                validateWorkflowSimulationObservation(result, fixed.receipt.outcome.observation);
                requireValue(!fixed.receipt.outcome.noWrite, 'WorkflowSimulationNoWriteUnsupported', 'outcome');
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'workflow-simulation-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'mode', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.mode === 'WorkflowSimulation'
                    && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'WorkflowSimulationClaimMismatch', 'claim');
            }
            else if (appInput?.objectKind === 'ListWorkflowBundle') {
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action)) && claim.requestHash === current.prepared.request.requestHash, 'BundleStoreDispatchClaimMismatch', 'claim');
                requireValue(!fixed.receipt.outcome.noWrite, 'BundleStoreNoWriteUnsupported', 'outcome');
                validateListWorkflowResult(appInput, result);
                validateListWorkflowSaveResponse(appInput, result, fixed.receipt.outcome.bundleResponse);
            }
            else if (appInput?.objectKind === 'AppRoot' || appInput?.objectKind === 'AppResource') {
                const claim = exact(JSON.parse(await readPrivate(join(this.directory, 'native-dispatch-' + contentHash(asJson(fixed.receipt.action)) + '.json'))), ['formatVersion', 'actionHash', 'requestHash'], [], 'claim');
                requireValue(claim.formatVersion === '1.0' && claim.actionHash === contentHash(asJson(fixed.receipt.action))
                    && claim.requestHash === current.prepared.request.requestHash, 'AppDispatchClaimMismatch', 'claim');
                validateAppResult(appInput, current.prepared.request.requestHash, result);
            }
            else {
                const ids = step.definition.objectKind === 'Fields' && current.prepared?.request?.candidate.input.objectKind === 'Fields'
                    ? current.prepared.request.candidate.input.definition.Upserts.map(f => f.FieldID) : [step.definition.target.objectId];
                if (new Set([formNative.adapterBinding, notificationNative.adapterBinding, publicFormNative.adapterBinding, documentNative.adapterBinding]).has(current.prepared?.binding.adapterBinding ?? '')) {
                    requireValue(!result.receipt || result.receipt.kind === 'McpList', 'ReceiptKindMismatch', 'receipt');
                    requireValue(result.status !== 'Succeeded' || result.actualStatus === 0 && result.receipt?.kind === 'McpList'
                        && same(result.receipt.ObjectIds, ids), 'ReceiptTargetMismatch', 'receipt');
                }
                for (const observed of [...result.partialReceipts, ...(result.receipt ? [result.receipt] : [])]) {
                    if (observed.kind === 'HostObject')
                        requireValue(observed.ListId === step.definition.target.listId && observed.ObjectId === step.definition.target.objectId, 'ReceiptTargetMismatch', 'receipt');
                    if (observed.kind === 'McpList') {
                        const kind = ['DocumentLibrary', 'BasicList', 'FormDisplay'].includes(step.definition.objectKind) ? 'List' : step.definition.objectKind;
                        requireValue(observed.ListId === step.definition.target.listId && observed.Kind === kind
                            && (step.definition.objectKind === 'Fields' ? result.status === 'Unknown'
                                ? observed.ObjectIds.every(id => ids.includes(id)) : same(observed.ObjectIds, ids)
                                : observed.ObjectIds.includes(step.definition.target.objectId)), 'ReceiptTargetMismatch', 'receipt');
                    }
                    if (step.definition.objectKind === 'View')
                        requireValue(['HostObject', 'HostDefinition', 'McpList', 'McpBoolean', 'HostAcknowledged'].includes(observed.kind), 'ReceiptKindMismatch', 'receipt');
                }
            }
            // Duplicate receipt acceptance also requires the retained originals; missing files never select latest.
            this.checkPrepared(run, step, current.prepared);
            for (const snapshot of current.prepared.snapshots)
                await this.restore(snapshot);
            const receiptHash = contentHash(asJson(fixed.receipt));
            if (current.fileReceipts?.some(r => r.receiptHash === receiptHash))
                return { run: loaded, duplicate: true };
            requireValue(run.revision === revision, 'RevisionConflict', 'revision');
            requireValue(current.state === 'Submitting' || current.state === 'WaitingManual' && !current.pausedBy, 'ReceiptConflict', 'receipt');
            if (listWriteReadback)
                requireValue((!run.cancelled || fixed.receipt.outcome.listFieldsReadback) && current.state === 'WaitingManual'
                    && current.result?.status === 'Unknown' && current.result.partialReceipts.length === 0, 'ListCreateReadbackUnavailable', step.definition.stepKey);
            const outcome = structuredClone(fixed.receipt.outcome);
            for (const prior of current.result?.partialReceipts ?? [])
                if (!outcome.result.partialReceipts.some(r => same(r, prior)))
                    outcome.result.partialReceipts.push(prior);
            if (outcome.noWrite)
                validateNoWrite(outcome.noWrite, current, outcome.result);
            this.outcome(run, step, outcome, true);
            if (run.cancelled && fixed.receipt.outcome.listFieldsReadback)
                this.cancel(run);
            if ((businessReceipt(outcome.result) || outcome.noWrite?.source === 'VerifiedReadback') && !run.cancelled)
                for (const dependent of run.steps) {
                    const paused = currentAttempt(dependent);
                    // These pauses were created only from Pending/Prepared by this exact source; no independent Unknown is unlocked.
                    if (this.dependencyPaused(paused, step.definition.stepKey)) {
                        paused.state = paused.prepared ? 'Prepared' : 'Pending';
                        paused.evidenceLevel = 'None';
                        delete paused.pausedBy;
                        delete paused.uncertainty;
                    }
                }
            (current.fileReceipts ??= []).push({ receiptHash, outcome: fixed.receipt.outcome });
            this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: this.context(run, step), phase: 'receipt', status: result.status,
                ...(result.serverRequestId ? { serverRequestId: result.serverRequestId } : {}) });
            return { run: await this.save(run, revision), duplicate: false };
        });
    }
    /** Host callback receives the exact frozen local artifact. It is not encoded transport authority. */
    handoff(identity, revision, stepKey, attempt, adapter, signal) {
        return this.dispatch(identity, revision, stepKey, attempt, adapter, false, signal);
    }
    async dispatch(identity, revision, stepKey, attempt, adapter, requiresRequest, signal) {
        const fixed = structuredClone({ identity, binding: adapter.binding, connection: adapter.connection }), call = adapter.dispatch.bind(adapter);
        return this.locked(async () => {
            const run = await this.edit(fixed.identity, revision), step = this.step(run, stepKey, attempt), current = currentAttempt(step);
            requireValue(step.definition.objectKind !== 'FormReport', 'FormReportIdentityReceiptUnconfirmed', 'transport');
            requireValue(!isAkAgentKind(step.definition.objectKind), 'AkAgentIdentityReceiptUnconfirmed', 'transport');
            requireValue(step.definition.objectKind !== 'Dashboard', 'DashboardIdentityReceiptUnconfirmed', 'transport');
            requireValue(step.definition.objectKind !== 'DataReport', 'DataReportIdentityReceiptUnconfirmed', 'transport');
            requireValue(step.definition.objectKind !== 'ComponentPermissions', 'PermissionDispatchClaimRequired', 'transport');
            requireValue(step.definition.objectKind !== 'Workflow', 'WorkflowIdentityReceiptUnconfirmed', 'transport');
            requireValue(step.definition.objectKind !== 'ListWorkflowBundle', 'BundleStoreNativeClaimRequired', 'transport');
            await this.submissionPreflight(run, step, fixed.binding, fixed.connection, requiresRequest);
            const onAbort = () => { this.cancelledRuns.add(run.identity.runId); };
            signal?.addEventListener('abort', onAbort, { once: true });
            try {
                if (signal?.aborted) {
                    this.cancel(run);
                    return this.save(run, revision);
                }
                await this.restorePrepared(run, step);
                if (signal?.aborted) {
                    this.cancel(run);
                    return this.save(run, revision);
                }
                this.move(step, 'Submitting');
                const submitting = await this.save(run, revision);
                const mutable = structuredClone(submitting), submittedStep = this.step(mutable, stepKey, attempt);
                if (signal?.aborted) {
                    this.outcome(mutable, submittedStep, { result: validateResult({ status: 'Cancelled', partialReceipts: [] }),
                        noWrite: { source: 'LocalPreDispatch', operationId: current.operationId, code: 'CancelledBeforeDispatch' } });
                    this.cancel(mutable);
                    return this.save(mutable, submitting.revision);
                }
                const observation = new ExecutionObservation(), finish = observation.stage('handoff', 'host-reported');
                this.log({ level: 'INFO', event: 'stage.started', component: 'Store', context: this.context(mutable, submittedStep), phase: 'handoff' });
                let outcome;
                let returned;
                try {
                    const value = await call(deepFreeze(structuredClone(current.prepared)), current.operationId, signal);
                    returned = value;
                    exact(value, ['result'], ['noWrite'], 'outcome');
                    validateResult(value.result);
                    if (value.noWrite) {
                        requireValue(value.noWrite.source === 'Adapter', 'InvalidNoWriteEvidence', 'noWrite.source');
                        validateNoWrite(value.noWrite, current, value.result);
                    }
                    outcome = structuredClone(value);
                }
                catch {
                    const unknown = structuredClone(interruptedSubmission(signal?.aborted ? 'User' : 'Transport', signal?.aborted ? 'CancelledInFlight' : 'MissingOrInvalidReceipt'));
                    // Preserve independently valid receipt observations even when the overall post-submit envelope is incomplete.
                    const result = returned?.result;
                    for (const receipt of [...(Array.isArray(result?.partialReceipts) ? result.partialReceipts : []), ...(result?.receipt ? [result.receipt] : [])]) {
                        try {
                            validateReceipt(receipt);
                            unknown.partialReceipts.push(structuredClone(receipt));
                        }
                        catch { /* Invalid receipt is not evidence. */ }
                    }
                    if (typeof result?.actualStatus === 'string' || typeof result?.actualStatus === 'number' && Number.isSafeInteger(result.actualStatus))
                        unknown.actualStatus = result.actualStatus;
                    outcome = { result: validateResult(unknown) };
                }
                this.outcome(mutable, submittedStep, outcome);
                if (signal?.aborted)
                    this.cancel(mutable);
                finish(outcome.result.status);
                const statistics = observation.summary(outcome.result.status);
                this.log({ level: 'INFO', event: 'stage.finished', component: 'Store', context: this.context(mutable, submittedStep), phase: 'handoff', status: outcome.result.status, durationMs: statistics.durationMs,
                    ...(outcome.result.serverRequestId ? { serverRequestId: outcome.result.serverRequestId } : {}) });
                this.log({ level: 'INFO', event: 'run.statistics', component: 'Store', context: this.context(mutable, submittedStep), ...statistics });
                const saved = await this.save(mutable, submitting.revision);
                // Cancellation can arrive during the final fsync; preserve the real receipt and durably cancel remaining work.
                if (signal?.aborted && !saved.cancelled) {
                    const cancelled = structuredClone(saved);
                    this.cancel(cancelled);
                    return this.save(cancelled, saved.revision);
                }
                return saved;
            }
            finally {
                signal?.removeEventListener('abort', onAbort);
            }
        });
    }
    submit(identity, revision, stepKey, attempt, adapter, signal) {
        // Snapshot the submitted binding and method together. The Adapter owns truthful, fixed transport identity.
        const binding = structuredClone(adapter.binding), connection = structuredClone(adapter.connection), submit = adapter.submit.bind(adapter);
        return this.dispatch(identity, revision, stepKey, attempt, { binding, connection, async dispatch(prepared, _operationId, signal) {
                return { result: await submit(prepared.request, signal) };
            } }, true, signal);
    }
}
