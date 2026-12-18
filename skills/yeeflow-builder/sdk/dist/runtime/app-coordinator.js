import { isNativeHost } from '../contracts/native-host.js';
import { deepFreeze, exact, requireValue, text } from '../contracts/values.js';
import pins from '../contracts/native-app.generated.js';
import { validateAppIdentity, validateAppWorkspace } from '../core/index.js';
import { asJson, checkConnection, confirmedSubmission, connectionOf, currentAttempt, same } from './step-record.js';
import { contentHash } from './protocol.js';
import { captureAppManualAcknowledgements, validateAppExecutionPlan, validateAppChildConnection } from './app-plan.js';
const nativeIssues = { BasicList: 'AUTO-007', DocumentLibrary: 'AUTO-010', WorkflowBundle: 'AUTO-006', ListWorkflowBundle: 'AUTO-006',
    Workflow: 'AUTO-002', ScheduledWorkflow: 'AUTO-011', FormReport: 'AUTO-014', DataReport: 'AUTO-016', DashboardPage: 'AUTO-017',
    Agent: 'AUTO-019', AIAgent: 'AUTO-019', Copilot: 'AUTO-019', Dashboard: 'AUTO-017', Knowledge: 'AUTO-022', CustomService: 'AUTO-022', Portal: 'AUTO-024' };
const executableKinds = ['Fields', 'View', 'Form', 'FormDisplay', 'ListInfo', 'Notification', 'PublicForm'];
/** Newly delivered finite domains must already have their original Store-validated fixed request. */
function executableStep(step) {
    if (executableKinds.includes(step.definition.objectKind))
        return true;
    const { objectKind, operation, target } = step.definition, request = currentAttempt(step).prepared?.request;
    if (!request || !same(request.candidate.input.target, target) || request.candidate.input.objectKind !== objectKind
        || request.candidate.input.operation !== operation)
        return false;
    if (objectKind === 'ListWorkflowBundle')
        return operation === 'Update' || operation === 'Create';
    if (operation !== 'Update')
        return false;
    return ['AppRoot', 'AppResource', 'DocumentLibrary', 'FormReport', 'DataReport', 'Dashboard', 'AIAgent', 'Copilot'].includes(objectKind)
        || objectKind === 'Workflow' && 'workflowType' in target && [2, 3].includes(target.workflowType);
}
/** Serial local DAG integration over original child Runs. No second state store or native App permission. */
export class AppCoordinator {
    store;
    connection;
    input;
    execution;
    advancing = false;
    order;
    constructor(store, connection, input, execution) {
        this.store = store;
        this.connection = connection;
        checkConnection(connection);
        exact(input, ['planRef', 'workspace', 'components'], ['app'], 'appPlan');
        text(input.planRef, 'planRef');
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'AppAdapterBindingMismatch', 'connection');
        validateAppWorkspace(input.workspace);
        requireValue(Array.isArray(input.components), 'InvalidAppComponents', 'components');
        const keys = new Set();
        for (const component of input.components) {
            exact(component, ['stepKey', 'objectKind', 'childPlanRef'], [], 'component');
            text(component.stepKey, 'stepKey');
            text(component.objectKind, 'objectKind');
            text(component.childPlanRef, 'childPlanRef');
            requireValue(!keys.has(component.stepKey), 'DuplicateAppComponentStep', 'stepKey');
            keys.add(component.stepKey);
        }
        if (input.app) {
            validateAppIdentity(input.app);
            requireValue(input.app.workspaceId === input.workspace.workspaceId, 'WrongAppWorkspace', 'app');
        }
        this.input = deepFreeze(structuredClone(input));
        this.connection = deepFreeze(structuredClone(connection));
        this.order = execution ? validateAppExecutionPlan(this.input, execution) : [];
        if (execution) {
            validateAppChildConnection(execution, this.connection);
            this.execution = deepFreeze(structuredClone(execution));
        }
    }
    summary() {
        return { status: this.input.app ? 'Ready' : 'WaitingIdentity', app: this.input.app ?? null,
            components: this.input.components, nativeAppCreate: false, fullAppScheduling: false, blockedIssue: this.input.app ? null : 'AUTO-008' };
    }
    async componentResult(stepKey, runId, childStepKey, attempt) {
        requireValue(this.input.app, 'AppIdentityUnconfirmed', 'app');
        const component = this.input.components.find(c => c.stepKey === stepKey);
        requireValue(component, 'UnknownAppComponentStep', 'stepKey');
        const child = this.execution?.components.find(c => c.stepKey === stepKey)?.child;
        if (this.execution)
            requireValue(child && child.identity.runId === runId, 'AppChildRunDrift', stepKey);
        const run = child ? await this.store.loadRetainedRun(runId) : await this.store.loadRun(runId);
        if (child)
            this.checkChild(stepKey, child, run);
        const step = run.steps.find(s => s.definition.stepKey === childStepKey), state = step && currentAttempt(step);
        const submission = confirmedSubmission(run, childStepKey, attempt);
        requireValue(same(connectionOf(run.identity), this.connection) && run.identity.planRef === component.childPlanRef
            && step && state?.attempt === attempt && (step.definition.target.applicationId === this.input.app.applicationId
            || step.definition.objectKind === 'AppRoot' && step.definition.operation === 'Create' && same(submission?.confirmedIds ?? [], [this.input.app.applicationId]))
            && (!('kind' in step.definition.target) || step.definition.target.workspaceId === this.input.app.workspaceId
                && (!('appId' in step.definition.target) || step.definition.target.appId === this.input.app.appId))
            && step.definition.objectKind === component.objectKind, 'AppComponentOwnerMismatch', 'child');
        const componentId = step.definition.objectKind === 'AppRoot' ? this.input.app.applicationId : 'objectId' in step.definition.target ? step.definition.target.objectId : undefined;
        requireValue(submission && componentId && submission.confirmedIds.includes(componentId), 'AppComponentReceiptUnconfirmed', 'receipt');
        return deepFreeze({ applicationId: this.input.app.applicationId, componentId, objectKind: component.objectKind,
            runId, planRef: run.identity.planRef, stepKey: childStepKey, attempt, actionRef: submission.actionRef,
            requestHash: submission.requestHash, proof: 'OwnComponentReceiptConfirmed' });
    }
    plan() { requireValue(this.execution, 'AppExecutionPlanMissing', 'execution'); return this.execution; }
    checkChild(key, child, run) {
        requireValue(same(run.identity, child.identity) && same(run.steps.map(s => s.definition), child.steps.map(s => s.definition)), 'AppChildRunDrift', key);
        for (const s of child.steps) {
            const request = currentAttempt(run.steps.find(step => step.definition.stepKey === s.definition.stepKey)).prepared?.request;
            if (request)
                requireValue(contentHash(asJson(request.candidate.input.definition)) === s.submittedSchemaHash, 'AppSubmittedSchemaDrift', s.definition.stepKey);
            if (s.definition.objectKind === 'AppRoot') {
                const submission = confirmedSubmission(run, s.definition.stepKey);
                if (submission)
                    requireValue(same(submission.confirmedIds, [this.input.app.applicationId]), 'AppChildOwnerMismatch', key);
            }
        }
    }
    async runs(verifyRetained = true) {
        const runs = new Map();
        for (const c of this.plan().components)
            if (c.child) {
                const run = verifyRetained ? await this.store.loadRetainedRun(c.child.identity.runId) : await this.store.loadRun(c.child.identity.runId);
                this.checkChild(c.stepKey, c.child, run);
                runs.set(c.stepKey, run);
            }
        return runs;
    }
    aggregate(runs, acknowledgements) {
        const plan = this.plan();
        const components = [];
        let next = null;
        for (const key of this.order) {
            const c = plan.components.find(c => c.stepKey === key), run = runs.get(key), kind = this.input.components.find(c => c.stepKey === key).objectKind;
            const submissions = new Map(run?.steps.map(s => [s.definition.stepKey, confirmedSubmission(run, s.definition.stepKey)]) ?? []);
            const steps = run?.steps.map(s => {
                const submission = submissions.get(s.definition.stepKey);
                let reference = null;
                if (submission) {
                    const { sourceSchema: _schema, ...ref } = submission;
                    reference = ref;
                }
                const attempts = s.attempts.map(a => ({ attempt: a.attempt, operationId: a.operationId, state: a.state, evidenceLevel: a.evidenceLevel,
                    ...(a.fileAction ? { actionRef: a.fileAction.actionRef } : {}), ...(a.prepared?.request ? { requestHash: a.prepared.request.requestHash } : {}),
                    ...(a.result ? { result: a.result } : {}), ...(a.uncertainty ? { uncertainty: a.uncertainty } : {}),
                    ...(a.noWrite ? { noWrite: a.noWrite } : {}), ...(a.pausedBy ? { pausedBy: a.pausedBy } : {}) }));
                return { stepKey: s.definition.stepKey, attempts, submission: reference };
            }) ?? [];
            const manual = c.manual.map(m => {
                const a = acknowledgements.find(a => a.componentKey === key && a.key === m.key);
                return { ...m, status: a?.status ?? 'WaitingManual', ...(a ? { reference: a.reference } : {}) };
            });
            const unresolved = run?.steps.filter(s => !submissions.get(s.definition.stepKey)) ?? [];
            const runnable = unresolved.find(s => {
                const state = currentAttempt(s).state;
                return (state === 'Pending' || state === 'Prepared') && executableStep(s)
                    && s.definition.dependencyStepKeys.every(dep => submissions.get(dep));
            });
            const states = unresolved.map(s => currentAttempt(s));
            const save = !this.input.app || !run ? 'Blocked' : run.cancelled ? 'Cancelled'
                : c.child?.mode === 'Execute' && runnable ? 'Ready'
                    : states.some(a => ['WaitingManual', 'Submitting', 'Succeeded'].includes(a.state)) ? 'Unknown'
                        : states.some(a => a.result?.status === 'Cancelled') ? 'Cancelled' : states.some(a => a.state === 'Failed') ? 'Failed'
                            : unresolved.length === 0 ? 'Saved' : 'Blocked';
            const blockedBy = c.dependencyStepKeys.filter(dep => components.find(s => s.stepKey === dep)?.status !== 'Saved');
            const dependencyStates = blockedBy.map(dep => components.find(s => s.stepKey === dep).status);
            // Verify exact returned IDs and pinned submitted definition before any downstream handler is selected.
            for (const ref of c.references) {
                const source = components.find(s => s.stepKey === ref.componentKey)?.steps.find(s => s.stepKey === ref.stepKey)?.submission;
                if (source)
                    requireValue(source.sourceSchemaHash === ref.sourceSchemaHash && same(source.confirmedIds, ref.expectedIds), 'AppReferenceDrift', ref.stepKey);
            }
            const status = save === 'Unknown' || dependencyStates.includes('Unknown') || manual.some(m => m.status === 'Unknown') ? 'Unknown'
                : save === 'Cancelled' || manual.some(m => m.status === 'Cancelled') ? 'Cancelled'
                    : save === 'Failed' || manual.some(m => m.status === 'Failed') ? 'Failed'
                        : save === 'Blocked' ? 'Blocked' : blockedBy.length ? dependencyStates.includes('WaitingManual') ? 'WaitingManual' : 'Blocked'
                            : save === 'Saved' && manual.some(m => m.status !== 'Acknowledged') ? 'WaitingManual' : save;
            const issueId = !this.input.app ? 'AUTO-008' : save === 'Blocked' ? kind === 'Workflow'
                && unresolved.some(s => 'workflowType' in s.definition.target && s.definition.target.workflowType === 3) ? 'AUTO-011' : nativeIssues[kind] ?? 'AUTO-025' : null;
            components.push({ stepKey: key, status, save, steps, manual, blockedBy, issueId });
            if (status === 'Ready' && !next && run && runnable) {
                next = { componentKey: key, stepKey: runnable.definition.stepKey, attempt: currentAttempt(runnable).attempt, revision: run.revision };
            }
        }
        const statuses = components.map(c => c.status);
        const status = next ? 'Ready' : statuses.includes('Unknown') ? 'Unknown' : statuses.includes('Cancelled') ? 'Cancelled'
            : statuses.includes('Failed') ? 'Failed' : components.some(c => c.save === 'Blocked') ? 'Blocked' : statuses.includes('WaitingManual') ? 'WaitingManual'
                : statuses.includes('Blocked') ? 'Blocked'
                    : statuses.every(s => s === 'Saved') ? 'LocallyComplete' : 'Ready';
        return deepFreeze({ planRef: this.input.planRef, planHash: plan.approval.planHash, status, components, next, proof: 'LocalIntegrationOnly',
            nativeAppStatus: 'Incomplete', automaticReadback: false, automaticReplay: false });
    }
    async capturedSummary(acknowledgements) { return this.aggregate(await this.runs(), acknowledgements); }
    async executionSummary(acknowledgements = []) {
        const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
        return this.capturedSummary(fixed);
    }
    /** One unfinished child step, using the very same domain handler as an independent operation. */
    async advance(handler, acknowledgements = []) {
        requireValue(!this.advancing, 'AppCoordinatorBusy', 'advance');
        this.advancing = true;
        try {
            const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
            const runs = await this.runs(), receipt = this.aggregate(runs, fixed), next = receipt.next;
            requireValue(next, 'AppExecutionPaused', receipt.status);
            const run = runs.get(next.componentKey), step = run.steps.find(s => s.definition.stepKey === next.stepKey);
            const component = this.plan().components.find(c => c.stepKey === next.componentKey);
            const references = component.references.map(ref => confirmedSubmission(runs.get(ref.componentKey), ref.stepKey));
            const submittedSchemaHash = component.child.steps.find(s => s.definition.stepKey === next.stepKey).submittedSchemaHash;
            await handler(deepFreeze({ componentKey: next.componentKey, identity: run.identity, revision: run.revision, step: step.definition,
                attempt: next.attempt, references, submittedSchemaHash, mode: 'LocalIntegration' }));
            return await this.capturedSummary(fixed);
        }
        finally {
            this.advancing = false;
        }
    }
    /** Original retained packages/actions and original Store recovery; never creates or resends a child. */
    async resume(acknowledgements = []) {
        requireValue(!this.advancing, 'AppCoordinatorBusy', 'resume');
        this.advancing = true;
        try {
            const fixed = captureAppManualAcknowledgements(this.input, this.plan(), acknowledgements);
            const runs = await this.runs(false);
            const failures = [];
            for (const run of runs.values())
                try {
                    await this.store.resume(run.identity, run.revision);
                }
                catch (error) {
                    failures.push(error);
                }
            // A missing retained package in one child must not prevent another Submitting child from being fenced.
            if (failures.length)
                throw failures[0];
            return await this.capturedSummary(fixed);
        }
        finally {
            this.advancing = false;
        }
    }
}
