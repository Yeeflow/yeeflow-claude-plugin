import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { assertJson, deepFreeze, exact, requireValue } from '../contracts/values.js';
import { assertCliRelease, currentAttempt, currentCliResourceCatalog, NativeWorkflowDraftEditStoreAdapter, ScheduledWorkflowPublicationStore, SCHEDULED_PUBLICATION_COMMANDS, WORKFLOW_LIFECYCLE_HOST_COMMAND, WORKFLOW_PUBLICATION_STATUS_COMMAND, WORKFLOW_PUBLISH_COMMAND, WORKFLOW_SAVE_HOST_COMMAND, WorkflowHostExecutor, WorkflowPublicationStore, workflowDraftMcpAccess } from '../runtime/index.js';
/** Only advertise host dispatch paths present in this installed release. */
export function approvalStoreRoutes(release) {
    function route(id, enabled) {
        const action = release?.hostActions?.find(item => item.id === id);
        if (!enabled || !action || !release?.appEnvironment)
            return null;
        const { prepare, handoff, claim, accept } = action.path;
        if (![...prepare, ...(handoff ? [handoff] : []), claim, accept].every(command => release.commands.includes(command)))
            return null;
        return action;
    }
    return {
        create: route('ApprovalWorkflow/Create', release?.capabilities.workflowStandaloneCreate === true),
        publish: route('ApprovalWorkflow/Publish', release?.capabilities.workflowMinimalLifecycle?.available === true),
    };
}
const prepare = 'workflow store-prepare-host-draft-edit';
const restore = 'workflow host-restore-draft-edit';
const submit = 'workflow host-submit-draft-edit';
const reconcile = 'workflow host-reconcile-draft-edit';
export const WORKFLOW_MCP_DRAFT_PREPARE = 'workflow mcp-prepare-draft-edit';
const mcpClaim = 'workflow mcp-claim-draft-edit';
const mcpAccept = 'workflow mcp-accept-draft-edit';
const base = ['identity', 'revision'];
const source = [...base, 'stepKey', 'attempt'];
const scoped = [...source, 'workflowAllowedScopes'];
const mcpAcceptRequired = [...scoped, 'actionRef', 'response'];
const scheduledTarget = ['identity', 'scheduledPublicationTarget'];
const scheduled = SCHEDULED_PUBLICATION_COMMANDS;
const listPublication = { prepare: 'bundle publication-prepare', claim: 'bundle publication-claim',
    accept: 'bundle publication-accept', status: 'bundle publication-status' };
const listTarget = ['identity', 'listPublicationTarget'];
const listPublicationInputs = {
    [listPublication.prepare]: [...listTarget, 'listPublicationRead'],
    [listPublication.claim]: [...listTarget, 'approvedRequestHash'],
    [listPublication.accept]: [...listTarget, 'actionRef', 'requestHash', 'response'],
    [listPublication.status]: listTarget
};
const scheduledInputs = {
    [scheduled.prepare]: [...scheduledTarget, 'scheduledPublicationRead'],
    [scheduled.claim]: [...scheduledTarget, 'approvedRequestHash'],
    [scheduled.accept]: [...scheduledTarget, 'actionRef', 'requestHash', 'response'],
    [scheduled.status]: scheduledTarget
};
export const WORKFLOW_HOST_COMMAND_INPUTS = deepFreeze({
    ...scheduledInputs,
    ...listPublicationInputs,
    [WORKFLOW_SAVE_HOST_COMMAND]: [...base, 'action', 'workflowAllowedScopes'],
    [WORKFLOW_LIFECYCLE_HOST_COMMAND]: [...base, 'workflowAllowedScopes'],
    [WORKFLOW_PUBLISH_COMMAND]: source,
    [WORKFLOW_PUBLICATION_STATUS_COMMAND]: source,
    [prepare]: [...scoped, 'workflowParentApp', 'workflowDraftEdit'],
    [restore]: scoped,
    [submit]: scoped,
    [reconcile]: scoped,
    [WORKFLOW_MCP_DRAFT_PREPARE]: [...scoped, 'workflowParentApp', 'workflowDraftEdit', 'workflowDraftReads'],
    [mcpClaim]: [...scoped, 'workflowDraftReads', 'approvedRequestHash'],
    [mcpAccept]: [...mcpAcceptRequired, 'readbackResponse'],
});
export function isWorkflowHostCommand(command) {
    return Object.hasOwn(WORKFLOW_HOST_COMMAND_INPUTS, command);
}
function need(value, field) {
    requireValue(value !== undefined && value !== null, 'MissingInput', field);
    return value;
}
function observedSave(run, stepKey) {
    const step = run.steps.find(item => item.definition.stepKey === stepKey);
    requireValue(step, 'WorkflowHostClaimMismatch', 'step');
    const attempt = currentAttempt(step);
    return { status: attempt.result?.status ?? attempt.state, result: attempt.result ?? null, revision: run.revision };
}
/** Domain routing entry; the caller owns project resolution and verifies current source freshness on new preparation. */
export async function executeWorkflowHostCommand(command, raw, openStore, release, hosts, signal) {
    assertJson(raw);
    const optional = ['directory'];
    if (command === prepare)
        optional.push('workflowDraftConfirmedCreate');
    if (command === mcpAccept)
        optional.push('readbackResponse'); // Compatibility with older host callers.
    const required = command === mcpAccept ? mcpAcceptRequired : WORKFLOW_HOST_COMMAND_INPUTS[command];
    const input = deepFreeze(structuredClone(exact(raw, required, optional, 'input')));
    requireValue(release, 'WorkflowPublicationRequired', 'verifiedPluginRelease');
    assertCliRelease(release, command, { identity: input.identity });
    const listWorkflow = Object.hasOwn(listPublicationInputs, command);
    if (listWorkflow || Object.hasOwn(scheduledInputs, command)) {
        const commands = listWorkflow ? listPublication : scheduled;
        const { directory, identity, [listWorkflow ? 'listPublicationTarget' : 'scheduledPublicationTarget']: target, [listWorkflow ? 'listPublicationRead' : 'scheduledPublicationRead']: read, approvedRequestHash, actionRef, requestHash, response } = input;
        requireValue(matchesMcpEndpoint(release), 'ScheduledPublicationHostMismatch', 'release');
        exact(target, listWorkflow ? ['applicationId', 'workflowId', 'key', 'listId'] : ['applicationId', 'workflowId', 'key'], [], 'target');
        const store = new ScheduledWorkflowPublicationStore(await openStore(directory));
        if (command === commands.prepare)
            return { status: 'Prepared', preparation: await store.prepare(identity, target, read, signal) };
        if (command === commands.accept)
            return store.accept(identity, target, actionRef, requestHash, response);
        if (command === commands.status)
            return store.status(identity, target);
        const claim = await store.claim(identity, target, approvedRequestHash, signal);
        return { status: 'Ready', ...claim, call: { registeredToolName: claim.request.registeredToolName, arguments: claim.request.arguments },
            nativeInvocation: { toolName: 'appbuilder_component_publish', arguments: claim.request.arguments } };
    }
    signal?.throwIfAborted();
    const { identity, revision, workflowAllowedScopes } = input;
    requireValue(Number.isSafeInteger(revision) && revision > 0, 'InvalidInput', 'revision');
    const actions = hosts.workflowActions;
    if (command === WORKFLOW_SAVE_HOST_COMMAND || command === WORKFLOW_LIFECYCLE_HOST_COMMAND) {
        requireValue(actions, 'WorkflowActionHostRequired', 'host');
        const scopes = need(workflowAllowedScopes, 'workflowAllowedScopes');
        const executor = new WorkflowHostExecutor(identity, release, actions, hosts.workflow);
        const store = await openStore(input.directory);
        if (command === WORKFLOW_SAVE_HOST_COMMAND) {
            const action = need(input.action, 'action');
            const result = await executor.submitDraft(store, revision, action, scopes, signal);
            return observedSave(result.run, action.stepKey);
        }
        const result = await executor.lifecycleNext(store, revision, scopes, signal);
        const summary = 'calls' in result.summary ? { ...result.summary, calls: result.summary.calls.map(({ phase, result }) => ({ phase, status: result?.status ?? 'Unknown' })) } : result.summary;
        return { ...summary, revision: result.run.revision };
    }
    const stepKey = need(input.stepKey, 'stepKey'), attempt = need(input.attempt, 'attempt');
    requireValue(typeof stepKey === 'string' && stepKey.length > 0 && Number.isSafeInteger(attempt) && attempt > 0, 'InvalidInput', 'source');
    if (command === WORKFLOW_PUBLISH_COMMAND || command === WORKFLOW_PUBLICATION_STATUS_COMMAND) {
        const host = actions && ('withCurrentWorkflowDraft' in actions || 'readWorkflowDraft' in actions) ? actions : undefined;
        requireValue(command !== WORKFLOW_PUBLISH_COMMAND || host, 'WorkflowPublicationHostRequired', 'host');
        const adapter = new WorkflowPublicationStore(identity, release, host), store = await openStore(input.directory);
        const record = command === WORKFLOW_PUBLISH_COMMAND ? await adapter.publish(store, revision, stepKey, attempt, signal)
            : await adapter.status(store, revision, stepKey, attempt, signal);
        return record ? { status: record.observation.status, actionRef: record.action.actionRef, requestHash: record.action.requestHash,
            baselineHash: record.baselineHash, observation: record.observation } : { status: 'NotClaimed' };
    }
    if (command === WORKFLOW_MCP_DRAFT_PREPARE || command === mcpClaim || command === mcpAccept) {
        const scopes = need(workflowAllowedScopes, 'workflowAllowedScopes'), store = await openStore(input.directory);
        if (command === WORKFLOW_MCP_DRAFT_PREPARE) {
            const edit = need(input.workflowDraftEdit, 'workflowDraftEdit');
            requireValue(edit.kind === 'ScheduledDefinition' || edit.kind === 'Approval' && edit.nodeContextRef === undefined
                && (Array.isArray(edit.nodes) || edit.nodes === undefined && (edit.variables !== undefined || edit.forms !== undefined || edit.listFieldAdditions !== undefined))
                && (edit.forms === undefined || Array.isArray(edit.forms)), 'WorkflowDraftGraphRequired', 'workflowDraftEdit');
            const reads = need(input.workflowDraftReads, 'workflowDraftReads');
            const access = edit.kind === 'ScheduledDefinition' ? { baselineRead: reads.baselineRead } : workflowDraftMcpAccess(reads);
            const adapter = new NativeWorkflowDraftEditStoreAdapter(identity, release, {
                withAuthorizedDraft: (request, use) => {
                    requireValue(request.intent === 'Prepare', 'WorkflowDraftEditBindingRequired', 'intent');
                    return use(access);
                }
            });
            const run = await adapter.prepare(store, revision, stepKey, attempt, currentCliResourceCatalog(release), need(input.workflowParentApp, 'workflowParentApp'), edit, undefined, scopes, signal);
            const request = await store.restoreFixedRequest(identity, run.revision, stepKey, attempt, signal);
            return { status: 'Prepared', revision: run.revision, requestHash: request.requestHash };
        }
        const adapter = new NativeWorkflowDraftEditStoreAdapter(identity, release);
        if (command === mcpClaim)
            return { status: 'Ready', ...await adapter.claimMcpEdit(store, revision, stepKey, attempt, scopes, need(input.approvedRequestHash, 'approvedRequestHash'), need(input.workflowDraftReads, 'workflowDraftReads'), signal) };
        const result = await adapter.acceptMcpEdit(store, revision, stepKey, attempt, scopes, need(input.actionRef, 'actionRef'), need(input.response, 'response'), undefined, signal);
        return observedSave(result.run, stepKey);
    }
    requireValue(hosts.workflowDraftEdits, 'WorkflowDraftEditHostRequired', 'host');
    const adapter = new NativeWorkflowDraftEditStoreAdapter(identity, release, hosts.workflowDraftEdits, hosts.workflow);
    const scopes = need(workflowAllowedScopes, 'workflowAllowedScopes'), store = await openStore(input.directory);
    if (command === prepare) {
        const run = await adapter.prepare(store, revision, stepKey, attempt, currentCliResourceCatalog(release), need(input.workflowParentApp, 'workflowParentApp'), need(input.workflowDraftEdit, 'workflowDraftEdit'), input.workflowDraftConfirmedCreate, scopes, signal);
        return { status: 'Prepared', revision: run.revision };
    }
    if (command === restore) {
        const restored = await adapter.restore(store, revision, stepKey, attempt, scopes, signal);
        return { status: restored.state.state, requestHash: restored.request.requestHash, revision: restored.run.revision };
    }
    if (command === reconcile)
        return adapter.reconcileUnknown(store, revision, stepKey, attempt, scopes, signal);
    const result = await adapter.submitOnce(store, revision, stepKey, attempt, scopes, signal);
    return observedSave(result.run, stepKey);
}
