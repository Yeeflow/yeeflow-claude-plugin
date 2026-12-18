// Complete WorkflowUpsertNodeGraphTool and its WorkflowNodeArtifactApplicator.
import { createHash } from 'node:crypto';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { serializeNativeJson, deserializeNativeJson, NativeWorkflowDefinitionValue, NativeWorkflowNodeConsumedVariable, nativeWorkflowNodeConsumedVariableJsonType, nativeWorkflowNodeGraphDefinitionType } from '../core/index.js';
import { NativeWorkflowAgentContext, NativeWorkflowAgentState } from './native-workflow-context.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildRequired, nativeExecutionStateError } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const graphTarget = 'workflow-node-graph', string = { kind: 'string' };
const continuationType = { kind: 'object', name: 'WorkflowUpsertNodeGraphTool.ContinuationState', constructorParameters: true, members: [
        { name: 'ExpectedArtifactType', type: string }, { name: 'RequiredNodeTypes', type: { kind: 'array', element: string } }, { name: 'RequestHash', type: string },
    ] };
const producers = ['requestFormAction', 'taskFormAction', 'inheritedContext', 'queryData', 'workflowGraph'];
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
export class NativeWorkflowNodeArtifactApplicator extends NativeChildArtifactApplicatorBase {
    workflowType;
    constructor(workflowType) {
        super('WorkflowAgent', 'workflow-node-graph-definition', nativeWorkflowNodeGraphDefinitionType);
        this.workflowType = workflowType;
    }
    async ApplyAsync(parent, artifact, expectedTargetKey, signal) {
        this.Parse(artifact); // Complete typed graph DTO validation precedes preservation of the original raw nodes.
        const content = new NativeJsonElement(artifact.Content), rawNodes = content.tryGetProperty('nodes');
        if (rawNodes?.valueKind !== 'Array')
            nativeExecutionStateError(`Child Artifact '${artifact.RunId}' is missing node array 'nodes'.`);
        const nodes = [...rawNodes.enumerateArray()].map(node => node.clone());
        const key = NativeWorkflowNodeArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, graphTarget, 'graph target');
        const context = parent.GetRequired(this.workflowType);
        if (NativeWorkflowNodeArtifactApplicator.IsAlreadyApplied(context.State.AppliedChildArtifacts, artifact))
            return [key, false];
        await parent.UpdateStateAsync(this.workflowType, current => {
            const definition = current.State.WorkflowDefinition ?? nativeExecutionStateError('Workflow definition must be initialized by workflow_initialize before child artifacts are applied.');
            const body = definition.DefinitionJson ?? nullReference();
            return new NativeWorkflowAgentState(current.State.DefinitionCodec, { ...current.State,
                WorkflowDefinition: new NativeWorkflowDefinitionValue({ ...definition.Members, DefinitionJson: { ...body, Nodes: nodes } }),
                AppliedChildArtifacts: NativeWorkflowNodeArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) });
        }, signal);
        return [key, true];
    }
}
export const nativeWorkflowNodeGraphParameters = [
    { Name: 'task', ClrType: 'System.String', Description: 'Complete business requirements for creating or editing the workflow node graph.', Optional: false },
    { Name: 'consumedVariables', ClrType: 'System.Collections.Generic.IReadOnlyList<Akmii.AIBuilder.Engine.Context.WorkflowNodeConsumedVariable>', Description: 'Optional external Workflow basic variables consumed by the graph. Each item must provide the exact id, type, business purpose, and producer: requestFormAction, taskFormAction, inheritedContext, queryData, or workflowGraph. Omit this list when the graph consumes no cross-component handoff variable.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeWorkflowUpsertNodeGraphTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_upsert_node_graph';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowUpsertNodeGraphTool.ToolName; }
    get EventDisplayName() { return 'Upsert Workflow Node Graph'; }
    get Description() { return 'Delegate one complete workflow node graph creation or edit task to WorkflowNodeAgent and wait for its durable result.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeWorkflowNodeGraphHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowNodeGraphParameters);
    }
    CreateContinuationHandler(context) {
        return this.bindings.BindContinuation(createNativeWorkflowNodeGraphContinuation(this.bindings.GetExecutionBindings(context)));
    }
}
export function validateNativeWorkflowConsumedVariables(workflow, consumed) {
    const reject = (code, message, details = null) => ({ invalid: NativeToolExecutionResult.Reject(code, message, details) });
    if (consumed === null || consumed.length === 0)
        return { normalized: [] };
    if (consumed.length > 100)
        return reject('workflow_node_consumed_variables_limit_exceeded', 'A node graph may declare at most 100 consumed Workflow variables.');
    const seen = new Set(), normalized = [];
    for (const item of consumed) {
        if (item === null)
            return reject('workflow_node_consumed_variable_invalid', 'Every consumed variable must be an object with id, type, purpose, and producer values.');
        const id = trimBuilderWhitespace(item.Id ?? ''), type = trimBuilderWhitespace(item.Type ?? ''), purpose = trimBuilderWhitespace(item.Purpose ?? ''), producer = trimBuilderWhitespace(item.Producer ?? '');
        if (id.length === 0 || type.length === 0 || purpose.length === 0 || producer.length === 0)
            return reject('workflow_node_consumed_variable_invalid', 'Every consumed variable must provide non-empty id, type, purpose, and producer values.');
        if (seen.has(id))
            return reject('workflow_node_consumed_variable_duplicate', `Consumed Workflow variable '${id}' is declared more than once.`, { id });
        seen.add(id);
        if (!producers.includes(producer))
            return reject('workflow_node_consumed_variable_producer_invalid', `Consumed Workflow variable '${id}' has unsupported producer '${producer}'.`, { id, producer, supportedProducers: producers });
        if (workflow.WorkflowType !== 2 && producer === 'requestFormAction')
            return reject('workflow_request_form_producer_not_supported', `${workflow.WorkflowType === 3 ? 'Scheduled' : 'Data List'} Workflow variable '${id}' cannot use requestFormAction as its producer.`, { id, producer, workflowType: workflow.WorkflowType });
        const values = workflow.DefinitionJson?.Variables?.Basic ?? nullReference();
        const variable = values.find(candidate => candidate === null ? nullReference() : candidate.Id === id);
        if (variable == null)
            return reject('workflow_node_consumed_variable_not_found', `Consumed Workflow variable '${id}' was not found in variables.basic.`, { id });
        if (variable.Type !== type)
            return reject('workflow_node_consumed_variable_type_mismatch', `Consumed Workflow variable '${id}' has type '${variable.Type ?? ''}', not '${type}'.`, { id, expectedType: variable.Type, requestedType: type });
        normalized.push(new NativeWorkflowNodeConsumedVariable(id, type, purpose, producer));
    }
    return { normalized };
}
export function createNativeWorkflowNodeGraphHandler(context) {
    return async (task, consumed = null, signal) => {
        nativeChildRequired(task, 'task');
        const workflowContext = context.AgentContext.GetRequired(context.WorkflowContextType), workflow = workflowContext.State.WorkflowDefinition;
        if (workflow === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow definition must be initialized before updating its node graph.');
        const checked = validateNativeWorkflowConsumedVariables(workflow, consumed);
        if ('invalid' in checked)
            return checked.invalid;
        const child = context.ChildFactory.AgentRegistry.GetRequired('WorkflowNodeAgent'), body = workflow.DefinitionJson ?? nullReference(), nodes = body.Nodes ?? nullReference();
        const initial = nodes.length === 0 ? null : new NativeJsonElement(serializeNativeJson({ nodes: nodes }, { kind: 'object', name: 'System.Object', members: [{ name: 'nodes', type: { kind: 'array', element: { kind: 'json-element' } } }] }, 'context'));
        const input = serializeNativeJson({ request: trimBuilderWhitespace(task), consumedVariables: [...checked.normalized].sort((a, b) => a.Id < b.Id ? -1 : a.Id === b.Id ? 0 : 1) }, { kind: 'object', name: 'System.Object', members: [{ name: 'request', type: string }, { name: 'consumedVariables', type: { kind: 'array', element: nativeWorkflowNodeConsumedVariableJsonType } }] }, 'context');
        const requestHash = createHash('sha256').update(input, 'utf8').digest('hex').toUpperCase();
        if (workflowContext.State.FailedNodeGraphRequestHash === requestHash)
            return NativeToolExecutionResult.Reject('workflow_node_retry_not_allowed', 'The unchanged node-graph task already failed and will not be delegated again.', { retryable: false });
        const sequence = await createNativeChildAgentSequence(context.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowNodeAgent', UserMessage: input,
                DisplayTitle: initial === null ? 'Create workflow node graph' : 'Update workflow node graph', TargetObjectKey: graphTarget, InitialDefinition: initial })], signal);
        const state = { value: { ExpectedArtifactType: child.OutputArtifactType, RequiredNodeTypes: [], RequestHash: requestHash }, type: continuationType };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, state, context.ResultSerializer);
    };
}
export function findNativeMissingRequiredNodeTypes(artifactContent, required) {
    const content = new NativeJsonElement(artifactContent), nodes = content.tryGetProperty('nodes');
    if (nodes?.valueKind !== 'Array') {
        if (required === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        return [...new Set(required)];
    }
    const present = new Set();
    for (const node of nodes.enumerateArray()) {
        const stencil = node.tryGetProperty('stencil');
        if (stencil === undefined)
            continue;
        const type = stencil.tryGetProperty('id');
        if (type === undefined)
            continue;
        const name = type.getString();
        if (name !== null && !isBuilderWhitespace(name))
            present.add(name);
    }
    if (required === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return [...new Set(required.filter(type => type === null || !present.has(type)))];
}
export function createNativeWorkflowNodeGraphContinuation(context) {
    return async (resume, signal) => {
        const state = deserializeNativeJson(resume.ContinuationState.getRawText(), continuationType, 'context');
        if (state === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Workflow node graph delegation continuation state is invalid.');
        if (resume.ChildResults === null)
            nullReference();
        if (resume.ChildResults.length !== 1)
            throw new NativeChildRuntimeError('InvalidDataException', 'Workflow node graph delegation must receive exactly one child result.');
        const child = resume.ChildResults[0] ?? nullReference();
        if (child.Status !== NativeTaskStatus.Completed || child.Artifact === null) {
            await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => new NativeWorkflowAgentState(current.State.DefinitionCodec, { ...current.State, FailedNodeGraphRequestHash: state.RequestHash }), signal);
            return NativeToolExecutionResult.Reject('workflow_node_agent_failed', child.ErrorMessage ?? 'WorkflowNodeAgent did not produce a completed node graph.', { childRunId: child.Task.RunId, ErrorCode: child.ErrorCode, retryable: false, guidance: 'Do not delegate the unchanged node-graph task again. The child owns layout recovery; revise the task only when new requirements are available.' });
        }
        if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
            return NativeToolExecutionResult.Reject('unexpected_workflow_node_artifact', 'WorkflowNodeAgent returned an unexpected Artifact type.', { childRunId: child.Task.RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
        const missing = findNativeMissingRequiredNodeTypes(child.Artifact.Content, state.RequiredNodeTypes);
        if (missing.length > 0)
            return NativeToolExecutionResult.Reject('workflow_node_requirements_not_met', `WorkflowNodeAgent omitted explicitly required node types: ${missing.map(value => value ?? '').join(', ')}.`, { childRunId: child.Task.RunId, missingRequiredTypes: missing });
        const [targetKey, stateChanged] = await new NativeWorkflowNodeArtifactApplicator(context.WorkflowContextType).ApplyAsync(context.AgentContext, child.Artifact, graphTarget, signal);
        await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => new NativeWorkflowAgentState(current.State.DefinitionCodec, { ...current.State, FailedNodeGraphRequestHash: null }), signal);
        return new NativeToolExecutionResult({ applied: true, targetKey, stateChanged });
    };
}
