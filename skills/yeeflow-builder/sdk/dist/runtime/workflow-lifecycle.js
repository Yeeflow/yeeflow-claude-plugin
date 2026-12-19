import { registeredTool, pinnedTool } from '../contracts/tool-names.js';
import { isNativeHost, matchesMcpEndpoint } from '../contracts/native-host.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { WORKFLOW_LIFECYCLE_TOOLS } from '../contracts/workflow-lifecycle-tools.js';
import { contentHash } from './content-hash.js';
import { parseMcpBody } from '../adapters/index.js';
const json = (v) => { assertJson(v); return v; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
const phases = ['Publish', 'Start', 'TasksBefore', 'TaskVariables', 'Handle', 'TasksAfter', 'FormVariables'];
const toolNames = ['appbuilder_component_publish', 'workflow_form_start', 'workflow_tasks_query', 'workflow_task_variables_get', 'workflow_task_handle', 'workflow_tasks_query', 'workflow_form_variables_get'];
const taskPageSize = 100;
export function workflowLifecycleSource(run, lifecycle) {
    const step = run.steps.find(s => s.definition.stepKey === lifecycle.sourceStepKey), state = step?.attempts.at(-1);
    const request = state?.prepared?.request, input = request?.candidate.input;
    requireValue(matchesMcpEndpoint(run.identity) && isNativeHost(run.identity.host) && state?.attempt === lifecycle.sourceAttempt
        && state.state === 'Succeeded' && state.result?.status === 'Succeeded' && state.result.receipt?.kind === 'WorkflowSaveAcknowledgement'
        && request?.requestHash === lifecycle.sourceRequestHash && input?.objectKind === 'Workflow'
        && input.target.workflowType === 2 && 'nativeSaveContractHash' in input, 'WorkflowLifecycleSaveUnconfirmed', 'source');
    requireValue(input.objectKind === 'Workflow' && input.target.workflowType === 2 && 'nativeSaveContractHash' in input, 'WorkflowLifecycleTypeMismatch', 'source');
    if (object(lifecycle.input, 'lifecycle.input').kind !== 'PublishOnly')
        requireValue(run.steps.every(s => s.attempts.at(-1)?.state === 'Succeeded'), 'WorkflowLifecycleSaveIncomplete', 'steps');
    return input;
}
export function checkedWorkflowLifecycleInput(input, source) {
    object(input, 'lifecycle.input');
    if ('kind' in input) {
        exact(input, ['kind'], [], 'lifecycle.input');
        requireValue(input.kind === 'PublishOnly', 'WorkflowLifecycleInputInvalid', 'kind');
        return deepFreeze(structuredClone(input));
    }
    exact(input, ['applicantId', 'variableId', 'startValue', 'handledValue', 'outcome', 'comments'], [], 'lifecycle.input');
    int64(input.applicantId);
    for (const key of ['variableId', 'startValue', 'handledValue', 'comments'])
        text(input[key], key);
    requireValue(input.startValue.length <= 2000 && input.handledValue.length <= 2000 && input.comments.length <= 2000
        && ['Approved', 'Rejected'].includes(input.outcome), 'WorkflowLifecycleInputInvalid', 'input');
    const definition = source.definition.definition, nodes = definition.childshapes;
    requireValue(nodes.length === 5 && nodes.every(n => ['StartNoneEvent', 'MultiAssignmentTask', 'EndNoneEvent', 'SequenceFlow'].includes(n.stencil.id)), 'WorkflowLifecycleGraphOutsideScope', 'definition');
    const task = nodes.find(n => n.stencil.id === 'MultiAssignmentTask'), assignments = task?.properties.usertaskassignment;
    requireValue(Array.isArray(assignments) && assignments.length === 1, 'WorkflowLifecycleAssignmentOutsideScope', 'assignment');
    const assignment = object(assignments[0], 'assignment');
    requireValue(task && task.properties.tasktype === 'approve'
        && assignment.type === 'user' && assignment.method === 'direct' && assignment.value === input.applicantId
        && same(task.properties.notifyrules, []) && nodes.filter(n => n.stencil.id !== 'SequenceFlow').every(n => n.properties.isenabledemail === false), 'WorkflowLifecycleAssignmentOutsideScope', 'task');
    requireValue(definition.variables.basic.length === 1 && definition.variables.basic[0].id === input.variableId
        && definition.variables.basic[0].type === 'text' && definition.variables.listref.length === 0, 'WorkflowLifecycleVariableOutsideScope', 'variables');
    return deepFreeze(structuredClone(input));
}
function response(lifecycle, phase) { return lifecycle.calls.find(c => c.phase === phase && c.result?.status === 'Succeeded')?.result; }
function taskPage(lifecycle) { return lifecycle.calls.at(-1)?.result?.nextPage ?? 1; }
export function nextWorkflowLifecyclePhase(lifecycle) {
    const last = lifecycle.calls.at(-1);
    if (!last)
        return 'Publish';
    if (!last.result || ['Unknown', 'Failed'].includes(last.result.status))
        return null;
    if (last.result.status === 'Pending')
        return lifecycle.calls.filter(c => c.phase === last.phase).length < 5 ? last.phase : null;
    if ('kind' in lifecycle.input)
        return null;
    return phases[phases.indexOf(last.phase) + 1] ?? null;
}
export function workflowLifecycleCallData(run, lifecycle, phase) {
    const source = workflowLifecycleSource(run, lifecycle), input = lifecycle.input;
    const started = response(lifecycle, 'Start')?.instance, taskId = response(lifecycle, 'TasksBefore')?.taskId;
    let args;
    if (phase === 'Publish')
        args = { applicationId: source.target.applicationId, kind: 'Workflow', resourceId: source.target.workflowId };
    else {
        requireValue(!('kind' in input), 'WorkflowLifecyclePhaseOutsideScope', phase);
        if (phase === 'Start')
            args = { key: source.target.key, request: { ApplicantID: input.applicantId, Variables: { [input.variableId]: input.startValue } } };
        else {
            requireValue(started, 'WorkflowLifecycleInstanceUnconfirmed', 'Start');
            if (phase === 'TasksBefore')
                args = { input: { Action: 'List', Status: 'Pending', WorkflowKey: source.target.key, PageIndex: taskPage(lifecycle), PageSize: taskPageSize } };
            else if (phase === 'FormVariables')
                args = { id: started.id, select: input.variableId };
            else {
                requireValue(taskId, 'WorkflowLifecycleTaskUnconfirmed', 'TasksBefore');
                if (phase === 'TasksAfter')
                    args = { input: { Action: 'Get', TaskId: taskId } };
                else
                    args = phase === 'TaskVariables' ? { id: taskId } : { id: taskId, request: { Outcome: input.outcome, Comments: input.comments, Variables: { [input.variableId]: input.handledValue } } };
            }
        }
    }
    const name = toolNames[phases.indexOf(phase)];
    const registeredToolName = registeredTool(name);
    const contractHash = sha256(WORKFLOW_LIFECYCLE_TOOLS[pinnedTool(name)].declarationHash);
    const requestHash = contentHash(json({ identity: run.identity, sourceRequestHash: lifecycle.sourceRequestHash, inputHash: lifecycle.inputHash, phase, registeredToolName, contractHash, arguments: args }));
    return { phase, registeredToolName, contractHash, arguments: args, requestHash };
}
export function decodeWorkflowLifecycleResponse(run, lifecycle, phase, raw) {
    try {
        const body = object(parseMcpBody(raw), 'response');
        const source = workflowLifecycleSource(run, lifecycle), input = lifecycle.input;
        if (phase === 'Publish') {
            requireValue(body.ResourceId === source.target.workflowId, 'WorkflowLifecyclePublicationTargetMismatch', 'ResourceId');
            if (body.Status === 'Failed')
                return { status: 'Failed', errorCode: 'WorkflowPublicationFailed' };
            requireValue(body.Status === 'Published', 'WorkflowLifecyclePublicationUnknown', 'Status');
            return { status: 'Succeeded' };
        }
        requireValue(!('kind' in input), 'WorkflowLifecyclePhaseOutsideScope', phase);
        requireValue(body.Status === 0, 'WorkflowLifecycleResponseUnknown', 'Status');
        if (phase === 'Start') {
            const data = exact(body.Data, ['ApplicationID', 'FlowNo'], ['link'], 'Data');
            requireValue(data.link == null || typeof data.link === 'string', 'WorkflowLifecycleResponseUnknown', 'Data.link');
            int64(data.ApplicationID);
            text(data.FlowNo, 'FlowNo');
            return { status: 'Succeeded', instance: { id: data.ApplicationID, flowNo: data.FlowNo } };
        }
        if (phase === 'Handle') {
            requireValue(body.Data === 'True', 'WorkflowLifecycleHandleUnknown', 'Data');
            return { status: 'Succeeded' };
        }
        if (phase === 'TaskVariables' || phase === 'FormVariables') {
            const data = body.Data;
            requireValue(data && data[input.variableId] === (phase === 'TaskVariables' ? input.startValue : input.handledValue), 'WorkflowLifecycleVariableMismatch', 'Data');
            return { status: 'Succeeded' };
        }
        requireValue(Array.isArray(body.Data), 'WorkflowLifecycleTasksIncomplete', 'Data');
        const instance = response(lifecycle, 'Start').instance;
        if (phase === 'TasksAfter') {
            requireValue(body.Data.length === 1, 'WorkflowLifecycleTasksIncomplete', 'Data');
            const task = object(body.Data[0], 'Data');
            requireValue(task.TaskId === response(lifecycle, 'TasksBefore').taskId && task.ApplicationId === instance.id
                && task.WorkflowKey === source.target.key && task.AssigneeId === input.applicantId, 'WorkflowLifecycleTaskScopeMismatch', 'Data');
            if (task.CompletedAt === null)
                return { status: 'Pending' };
            text(task.CompletedAt, 'CompletedAt');
            return { status: 'Succeeded' };
        }
        const page = taskPage(lifecycle), offset = (page - 1) * taskPageSize, total = body.TotalCount;
        requireValue(typeof total === 'number' && Number.isSafeInteger(total) && total >= 0
            && body.Data.length === Math.min(taskPageSize, Math.max(0, total - offset)), 'WorkflowLifecycleTasksIncomplete', 'Data');
        const tasks = body.Data.map(item => object(item, 'Data')).filter(task => task.ApplicationId === instance.id);
        if (tasks.length === 0)
            return total > offset + taskPageSize ? { status: 'Pending', nextPage: page + 1 } : { status: 'Pending' };
        const task = tasks[0];
        requireValue(tasks.length === 1 && task.WorkflowKey === source.target.key && task.AssigneeId === input.applicantId
            && task.CompletedAt === null, 'WorkflowLifecycleTaskScopeMismatch', 'Data');
        int64(task.TaskId);
        return { status: 'Succeeded', taskId: task.TaskId };
    }
    catch {
        return { status: 'Unknown', errorCode: 'WorkflowLifecycleResponseUnconfirmed' };
    }
}
export function validateWorkflowLifecycle(run) {
    const lifecycle = run.workflowLifecycle;
    if (!lifecycle)
        return;
    exact(lifecycle, ['formatVersion', 'sourceStepKey', 'sourceAttempt', 'sourceRequestHash', 'input', 'inputHash', 'calls'], [], 'lifecycle');
    requireValue(lifecycle.formatVersion === 'T20-MinimalLifecycle-1.0' && Number.isSafeInteger(lifecycle.sourceAttempt) && lifecycle.sourceAttempt > 0 && Array.isArray(lifecycle.calls), 'WorkflowLifecycleInvalid', 'lifecycle');
    sha256(lifecycle.sourceRequestHash);
    sha256(lifecycle.inputHash);
    checkedWorkflowLifecycleInput(lifecycle.input, workflowLifecycleSource(run, lifecycle));
    requireValue(lifecycle.inputHash === contentHash(json(lifecycle.input)), 'WorkflowLifecycleInputHashMismatch', 'input');
    const prior = { ...lifecycle, calls: [] }, refs = new Set();
    for (const call of lifecycle.calls) {
        exact(call, ['actionRef', 'phase', 'registeredToolName', 'contractHash', 'arguments', 'requestHash'], ['response', 'responseHash', 'result'], 'call');
        text(call.actionRef, 'actionRef');
        requireValue(!refs.has(call.actionRef), 'WorkflowLifecycleDuplicateAction', 'actionRef');
        refs.add(call.actionRef);
        requireValue(nextWorkflowLifecyclePhase(prior) === call.phase && same({ phase: call.phase, registeredToolName: call.registeredToolName, contractHash: call.contractHash, arguments: call.arguments, requestHash: call.requestHash }, workflowLifecycleCallData(run, prior, call.phase)), 'WorkflowLifecycleCallMismatch', 'call');
        if (call.response !== undefined) {
            requireValue(call.responseHash === contentHash(call.response) && same(call.result, decodeWorkflowLifecycleResponse(run, prior, call.phase, call.response)), 'WorkflowLifecycleResponseMismatch', 'response');
        }
        else
            requireValue(call.result === undefined && call.responseHash === undefined, 'WorkflowLifecycleResponseRequired', 'result');
        prior.calls.push(call);
    }
}
export function workflowLifecycleSummary(run) {
    validateWorkflowLifecycle(run);
    const lifecycle = run.workflowLifecycle;
    if (!lifecycle)
        return { status: 'NotStarted', next: null };
    const last = lifecycle.calls.at(-1), next = nextWorkflowLifecyclePhase(lifecycle);
    const publishOnly = 'kind' in lifecycle.input;
    const finalPhase = publishOnly ? 'Publish' : 'FormVariables';
    const status = run.cancelled ? 'Cancelled' : next ? 'Ready' : last?.result?.status === 'Succeeded' && last.phase === finalPhase ? 'Complete'
        : last?.result?.status === 'Failed' ? 'Failed' : 'Unknown';
    const proof = status === 'Complete' ? (publishOnly ? 'WorkflowPublicationVerified' : 'MinimalWorkflowLifecycleVerified') : 'Incomplete';
    return deepFreeze({ status, next: run.cancelled ? null : next, proof,
        terminalStateVerified: false, historyVerified: false, automaticReplay: false, calls: structuredClone(lifecycle.calls) });
}
