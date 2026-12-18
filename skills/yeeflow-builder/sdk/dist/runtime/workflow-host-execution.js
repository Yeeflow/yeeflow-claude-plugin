import { registeredTool } from '../contracts/tool-names.js';
import { deepFreeze, requireValue } from '../contracts/values.js';
import { assertCliRelease } from './cli-release.js';
import { NativeWorkflowStoreAdapter } from './native-workflow-store.js';
import { NativeScheduledWorkflowStoreAdapter } from './native-scheduled-workflow-store.js';
import { NativeListWorkflowStoreAdapter } from './native-list-workflow-store.js';
import { isNativeScheduledDraftInput } from './scheduled-workflow-draft.js';
import { asJson, checkIdentity, currentAttempt, same } from './step-record.js';
import { contentHash } from './protocol.js';
import { nextWorkflowLifecyclePhase, workflowLifecycleCallData, workflowLifecycleSummary } from './workflow-lifecycle.js';
import { WORKFLOW_NATIVE_SAVE_BINDING } from './workflow-execution.js';
import { withWorkflowHostAction } from './workflow-host-authority.js';
import { ensureNoWorkflowPublicationClaim, recordWorkflowPublication, verifyWorkflowPublicationBaseline } from './workflow-publication-store.js';
export const WORKFLOW_SAVE_HOST_COMMAND = 'workflow host-submit-draft';
export const WORKFLOW_LIFECYCLE_HOST_COMMAND = 'workflow host-lifecycle-next';
export class WorkflowHostExecutor {
    release;
    host;
    dependency;
    #identity;
    #approval;
    constructor(identity, release, host, dependency) {
        this.release = release;
        this.host = host;
        this.dependency = dependency;
        checkIdentity(identity);
        this.#identity = deepFreeze(structuredClone(identity));
    }
    approval() {
        return this.#approval ??= new NativeWorkflowStoreAdapter(this.#identity, this.release, this.dependency);
    }
    async submitDraft(store, revision, action, scopes, signal) {
        assertCliRelease(this.release, WORKFLOW_SAVE_HOST_COMMAND, { identity: this.#identity });
        const fixed = deepFreeze(structuredClone({ action, scopes }));
        const { stepKey, attempt, actionRef } = fixed.action;
        const request = await store.restoreFixedRequest(this.#identity, revision, stepKey, attempt, signal);
        const run = await store.loadRun(this.#identity.runId), step = run.steps.find(step => step.definition.stepKey === stepKey);
        const retained = step && currentAttempt(step).fileAction;
        requireValue(run.revision === revision && !run.cancelled && retained && same(retained, fixed.action), 'WorkflowHostClaimMismatch', 'action');
        const input = request.candidate.input;
        const submit = (dispatch) => {
            if (input.objectKind === 'ListWorkflowBundle')
                return new NativeListWorkflowStoreAdapter(this.#identity, this.release)
                    .submitOnce(store, revision, fixed.action, dispatch, fixed.scopes, signal);
            if (isNativeScheduledDraftInput(input) && input.preparation.kind !== 'ScheduledDraftEdit')
                return new NativeScheduledWorkflowStoreAdapter(this.#identity, this.release)
                    .submitDraftOnce(store, revision, fixed.action, dispatch, fixed.scopes, signal);
            requireValue(input.objectKind === 'Workflow' && input.target.workflowType === 2 && input.preparation.kind !== 'ApprovalDraftEdit'
                && request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING, 'WorkflowHostDraftSaveUnavailable', 'request');
            return this.approval().submitOnce(store, revision, fixed.action, dispatch, fixed.scopes, signal);
        };
        requireValue(input.objectKind === 'ListWorkflowBundle' || (input.objectKind === 'Workflow' && input.preparation.kind !== 'ScheduledDraftEdit'
            && input.preparation.kind !== 'ApprovalDraftEdit' && (isNativeScheduledDraftInput(input) || request.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING)), 'WorkflowHostDraftSaveUnavailable', 'request');
        const expectedTool = input.objectKind === 'ListWorkflowBundle' ? 'appbuilder_list_object_write' : 'appbuilder_component_save';
        requireValue(request.binding.toolName === expectedTool && same(fixed.action.binding, request.binding), 'WorkflowHostToolBindingMismatch', 'action');
        const preparation = input.preparation;
        const baseline = 'baseline' in preparation ? preparation.baseline
            : preparation.kind === 'ScheduledCarrierRename' ? preparation.source.baseline : undefined;
        requireValue(input.operation !== 'Update' || baseline, 'WorkflowHostDraftBaselineRequired', 'request');
        return withWorkflowHostAction(this.host, this.release, { identity: this.#identity, operation: 'SaveDraft',
            registeredToolName: registeredTool(expectedTool), arguments: request.arguments, contractHash: request.binding.contractHash,
            requestHash: request.requestHash, actionRef, source: { stepKey, attempt, requestHash: request.requestHash },
            ...(baseline ? { baselineHash: contentHash(asJson(baseline)) } : {}),
        }, dispatch => submit(async (claimed, transportSignal) => {
            requireValue(same(claimed, request), 'WorkflowHostClaimMismatch', 'request');
            return dispatch(transportSignal);
        }), signal);
    }
    async lifecycleNext(store, revision, scopes, signal) {
        assertCliRelease(this.release, WORKFLOW_LIFECYCLE_HOST_COMMAND, { identity: this.#identity });
        const fixedScopes = deepFreeze([...scopes]), run = await store.loadRun(this.#identity.runId);
        const lifecycle = run.workflowLifecycle;
        requireValue(same(run.identity, this.#identity) && run.revision === revision && lifecycle, 'WorkflowHostLifecycleRunMismatch', 'run');
        const summary = workflowLifecycleSummary(run), phase = nextWorkflowLifecyclePhase(lifecycle);
        if (summary.status !== 'Ready' || !phase)
            return { run, summary };
        const adapter = this.approval();
        const expected = workflowLifecycleCallData(run, lifecycle, phase);
        const execute = (publication) => {
            const action = { identity: this.#identity, operation: phase,
                registeredToolName: expected.registeredToolName, arguments: expected.arguments, contractHash: expected.contractHash,
                requestHash: expected.requestHash, source: { stepKey: lifecycle.sourceStepKey, attempt: lifecycle.sourceAttempt, requestHash: lifecycle.sourceRequestHash },
                ...(publication ? { baselineHash: publication.baselineHash } : {}) };
            return withWorkflowHostAction(this.host, this.release, action, async (dispatch) => {
                const claimed = await adapter.lifecycleNext(store, revision, fixedScopes, signal), { call } = claimed;
                requireValue(call?.requestHash === expected.requestHash, 'WorkflowHostClaimMismatch', 'lifecycle');
                let raw;
                if (publication) {
                    const recorded = await recordWorkflowPublication(store, publication.target, { ...action, actionRef: call.actionRef }, () => dispatch(signal), async () => {
                        const current = await store.loadRun(this.#identity.runId);
                        requireValue(current.revision === claimed.run.revision && !current.cancelled && same(current.workflowLifecycle?.calls.at(-1), call), 'WorkflowHostClaimMismatch', 'lifecycle');
                    }, signal);
                    raw = recorded.record.observation.status === 'Unknown' ? { isError: true } : recorded.response;
                }
                else {
                    try {
                        raw = await dispatch(signal);
                    }
                    catch {
                        raw = { isError: true };
                    }
                }
                let current = await store.loadRun(this.#identity.runId);
                if (signal?.aborted && !current.cancelled)
                    current = await store.cancelRun(this.#identity, current.revision);
                const accepted = await adapter.acceptLifecycleResponse(store, current.revision, call.actionRef, raw, fixedScopes);
                return { run: accepted.run, summary: workflowLifecycleSummary(accepted.run) };
            }, signal);
        };
        if (phase !== 'Publish')
            return execute();
        const restored = await adapter.restorePrepared(store, revision, lifecycle.sourceStepKey, lifecycle.sourceAttempt, fixedScopes, signal);
        return verifyWorkflowPublicationBaseline(this.host, this.release, this.#identity, restored.request, async (baselineHash) => {
            await ensureNoWorkflowPublicationClaim(store, this.#identity, restored.input.target);
            return execute({ target: restored.input.target, baselineHash });
        }, signal);
    }
}
