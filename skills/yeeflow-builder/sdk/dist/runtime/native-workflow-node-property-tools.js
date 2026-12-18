// Complete four Source Property tools, including durable child creation and the entire private continuation.
import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, NativeJsonDictionary, NativeJsonSerializerError, deserializeNativeJson, serializeNativeJson, normalizeNativeWorkflowNodeExpressionSchemaPath, getNativeWorkflowNodeExpressionKind, NativeWorkflowNodeExpressionKind, nativeWorkflowNodeExpressionKindMode, resolveNativeWorkflowNodeExpressionOwner, nativeWorkflowNodeExpressionOwnerJsonType } from '../core/index.js';
import { NativeWorkflowNodePropertyAgentContext } from './native-workflow-node-property-context.js';
import { getNativeWorkflowNodeSampleEntries, getNativeWorkflowNodeSampleIndex } from './native-workflow-node-samples.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { validateNativeWorkflowNodeDelegationText } from './native-workflow-node-delegation-text.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
function definitionNode(current) {
    const definition = current.State.Definition;
    if (definition === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.');
    return n(Node.parse(definition.getRawText(), undefined, {}, current.Bindings.JsonDomHashContext)).asObject();
}
function copy(dictionary) { nativeChildNotNull(dictionary, 'dictionary'); return new NativeJsonDictionary({ kind: 'string' }, dictionary); }
function sourceJsonException(error, services) {
    return error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && ['JsonException', 'JsonReaderException'].includes(error.exceptionType) || services.ExceptionIs(error, 'JsonException');
}
export async function getNativeWorkflowNodePropertySchema(services, ct) {
    const node = services.AgentContext.GetRequired(services.ContextType).State.Definition;
    if (node === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'The target node definition is missing.');
    const type = node.getProperty('stencil').getProperty('id').getString();
    if (type === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The target node type is missing.');
    await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, type, services.ContractPrimitives, ct);
    const document = await services.ResourceCatalog.GetAsync(`schemas/workflow/node/${type}/schema.json`, ['workflow/node'], ct);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidDataException', `Schema for workflow node '${type}' was not found.`);
    const schema = Node.parse(document.Content, undefined, {}, services.JsonDomHashContext);
    if (schema === null)
        throw new NativeChildRuntimeError('InvalidDataException', `Schema for workflow node '${type}' is invalid.`);
    const properties = schema.get('configurations')?.get('properties') ?? null, teachingSamples = await getNativeWorkflowNodeSampleIndex(services, type, ct);
    return new NativeToolExecutionResult({ type, properties, teachingSamples });
}
export async function getNativeWorkflowNodePropertySample(services, sampleId, ct) {
    const node = services.AgentContext.GetRequired(services.ContextType).State.Definition;
    if (node === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'The target node definition is missing.');
    const type = node.getProperty('stencil').getProperty('id').getString();
    if (type === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The target node type is missing.');
    const entries = await getNativeWorkflowNodeSampleEntries(services, type, ct);
    let selected;
    for (const entry of entries)
        if (entry.Id === sampleId) {
            if (selected !== undefined)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            selected = entry;
        }
    if (selected === undefined)
        nativeChildArgument('Sample ID is not indexed for the target node.', 'sampleId');
    const document = await services.ResourceCatalog.GetAsync(`samples/workflow/node/${type}/${selected.File}`, ['workflow/node'], ct);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The indexed sample was not found.');
    return new NativeToolExecutionResult({ sampleId, type, sample: new NativeJsonDocument(document.Content).rootElement });
}
export async function appendNativeWorkflowNodePropertyAssignee(services, ct) {
    let path = null;
    await services.AgentContext.UpdateStateAsync(services.ContextType, agent => {
        const node = definitionNode(agent), type = text(node.get('stencil')?.get('id') ?? null);
        if (type !== 'CandidateTask' && type !== 'MultiAssignmentTask')
            throw new NativeChildRuntimeError('InvalidOperationException', 'The target is not an assignable workflow task.');
        const assignments = node.get('properties')?.get('usertaskassignment')?.asArray();
        if (assignments == null)
            throw new NativeChildRuntimeError('InvalidDataException', 'The target has no assignment array.');
        if (n(agent.State.PendingExpressions).size > 0)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Finish the pending expression before adding another assignee.');
        const index = assignments.count;
        assignments.add(new Obj(['type', 'method', 'title', 'value'].map((name, i) => [name, Value.create(['user', 'expression', '', ''][i], nativeJsonDomTypes.string, undefined, node.hashContext)]), undefined, node.hashContext));
        path = `usertaskassignment[${services.FormatInt32CurrentCulture(index)}].value`;
        return agent.State.With({ Definition: services.SerializeDefaultNodeToElement(node) });
    }, ct);
    return new NativeToolExecutionResult({ path, instruction: 'Delegate the new assignee expression to this exact path before completing the edit.' });
}
const string = { kind: 'string' };
const continuationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodePropertyDelegateExpressionTool+ContinuationState', constructorParameters: true,
    members: ['RunId', 'Path', 'Target', 'ArtifactType'].map(name => ({ name, type: string })) };
export async function delegateNativeWorkflowNodePropertyExpression(services, path, task, title = null, ct) {
    path = trimBuilderWhitespace(n(path));
    task = trimBuilderWhitespace(n(task));
    if (path.length === 0 || task.length === 0 || path.startsWith('properties.'))
        return NativeToolExecutionResult.Reject('invalid_expression_path', 'Supply a nonempty path relative to properties and one expression requirement.');
    const invalid = validateNativeWorkflowNodeDelegationText(task, title, services);
    if (invalid !== null)
        return invalid;
    const current = services.AgentContext.GetRequired(services.ContextType), node = definitionNode(current), stencil = text(node.get('stencil')?.get('id') ?? null);
    if (stencil === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The target node has no stencil ID.');
    const contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, stencil, services.ContractPrimitives, ct), schemaPath = normalizeNativeWorkflowNodeExpressionSchemaPath(path), kind = getNativeWorkflowNodeExpressionKind(contract, schemaPath);
    if (kind === NativeWorkflowNodeExpressionKind.None)
        return NativeToolExecutionResult.Reject('expression_path_not_allowed', `Path '${path}' is not an expression property of '${stencil}'.`);
    const properties = node.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The target node has no properties object.');
    let owner, propertyName;
    try {
        [owner, propertyName] = resolveNativeWorkflowNodeExpressionOwner(properties, path);
    }
    catch (error) {
        if (!(error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType)) && !(error instanceof NativeJsonValueError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType)) && !services.ExceptionIs(error, 'ArgumentException'))
            throw error;
        return NativeToolExecutionResult.Reject('expression_target_unresolved', error.message);
    }
    const value = owner.get(propertyName), read = value instanceof Value ? value.tryGetValue(nativeJsonDomTypes.string) : null, existing = read?.success && !isBuilderWhitespace(read.value ?? '') ? read.value : null, target = (current.Requirements.TargetNodeId ?? '') + ':' + path;
    for (const value of n(current.State.PendingExpressions).values())
        if (value === path)
            return NativeToolExecutionResult.Reject('expression_target_pending', `Path '${path}' already has a pending expression.`);
    const mode = nativeWorkflowNodeExpressionKindMode(kind), child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowExpressionAgent'), nodeName = text(node.get('properties')?.get('name') ?? null) ?? current.Requirements.TargetNodeId;
    const inputType = { kind: 'object', name: 'System.Object', members: ['expressionMode', 'requirement'].map(name => ({ name, type: string })) };
    const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: child.AgentType,
            UserMessage: serializeNativeJson({ expressionMode: mode, requirement: task }, inputType, 'default'), DisplayTitle: isBuilderWhitespace(title ?? '') ? child.Name : trimBuilderWhitespace(title), TargetObjectKey: target,
            InitialDefinition: existing === null ? null : new NativeJsonElement(serializeNativeJson(existing, string, 'default')),
            AdditionalContextFrames: [createNativeContextFrame('workflow.node.expression-owner', current.Requirements.TargetNodeId, { value: { Alias: nodeName, Id: current.Requirements.TargetNodeId, Type: stencil, Path: path }, type: nativeWorkflowNodeExpressionOwnerJsonType })], })], ct);
    const ids = n(sequence.ChildRunIds);
    if (ids.length !== 1)
        throw new NativeChildRuntimeError('InvalidOperationException', ids.length === 0 ? 'Sequence contains no elements' : 'Sequence contains more than one element');
    const runId = services.FormatInt64Invariant(ids[0]);
    await services.AgentContext.UpdateStateAsync(services.ContextType, agent => { const pending = copy(agent.State.PendingExpressions); pending.set(runId, path); return agent.State.With({ PendingExpressions: pending }); }, ct);
    const state = { RunId: runId, Path: path, Target: target, ArtifactType: child.OutputArtifactType };
    return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: state, type: continuationType }, services.ResultSerializer);
}
async function rejectAndClear(services, state, code, message, ct) {
    await services.AgentContext.UpdateStateAsync(services.ContextType, agent => { const pending = copy(agent.State.PendingExpressions); pending.delete(state.RunId); return agent.State.With({ PendingExpressions: pending }); }, ct);
    return NativeToolExecutionResult.Reject(code, message);
}
export async function resumeNativeWorkflowNodePropertyExpression(services, context, ct) {
    const state = deserializeNativeJson(context.ContinuationState.getRawText(), continuationType, 'default');
    if (state === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Node expression continuation state is invalid.');
    const children = n(context.ChildResults);
    if (children.length !== 1)
        throw new NativeChildRuntimeError('InvalidDataException', 'Exactly one expression result is required.');
    const child = n(children[0]);
    if (!child.IsSuccessful || child.Artifact === null)
        return rejectAndClear(services, state, 'delegated_agent_failed', child.ErrorMessage ?? 'Expression generation failed.', ct);
    if (services.FormatInt64Invariant(n(child.Task).RunId) !== state.RunId || child.Artifact.ArtifactType !== state.ArtifactType)
        return rejectAndClear(services, state, 'expression_artifact_mismatch', 'The expression Artifact does not match its delegated task.', ct);
    let html;
    try {
        html = deserializeNativeJson(child.Artifact.Content, string, 'default');
    }
    catch (error) {
        if (!sourceJsonException(error, services))
            throw error;
        return rejectAndClear(services, state, 'expression_artifact_invalid', 'Expression Artifact is not an HTML string.', ct);
    }
    if (isBuilderWhitespace(html ?? ''))
        return rejectAndClear(services, state, 'expression_artifact_invalid', 'Expression Artifact contains no HTML.', ct);
    const current = services.AgentContext.GetRequired(services.ContextType);
    if ((current.Requirements.TargetNodeId ?? '') + ':' + (state.Path ?? '') !== state.Target)
        return NativeToolExecutionResult.Reject('expression_target_mismatch', 'The pending expression target has changed.');
    const pending = n(current.State.PendingExpressions);
    if (!pending.has(state.RunId)) {
        const applied = n(current.State.AppliedExpressions);
        if (applied.has(state.Path) && applied.get(state.Path) === child.Artifact.ContentHash)
            return new NativeToolExecutionResult({ delegated: true, applied: false, alreadyApplied: true, path: state.Path, artifactRunId: state.RunId });
        return NativeToolExecutionResult.Reject('expression_target_mismatch', 'The pending expression target has changed.');
    }
    if (pending.get(state.RunId) !== state.Path)
        return NativeToolExecutionResult.Reject('expression_target_mismatch', 'The pending expression target has changed.');
    await services.AgentContext.UpdateStateAsync(services.ContextType, agent => {
        const node = definitionNode(agent), [owner, propertyName] = resolveNativeWorkflowNodeExpressionOwner(n(node.get('properties')).asObject(), state.Path);
        owner.set(propertyName, Value.create(html, nativeJsonDomTypes.string, undefined, node.hashContext));
        if (n(state.Path).startsWith('usertaskassignment[') && propertyName === 'value' && text(owner.get('title')) === '')
            owner.set('title', Value.create('User: ' + html, nativeJsonDomTypes.string, undefined, node.hashContext));
        const pending = copy(agent.State.PendingExpressions);
        pending.delete(state.RunId);
        const definition = services.SerializeDefaultNodeToElement(node), applied = copy(agent.State.AppliedExpressions);
        applied.set(state.Path, child.Artifact.ContentHash);
        return agent.State.With({ Definition: definition, PendingExpressions: pending, AppliedExpressions: applied });
    }, ct);
    return new NativeToolExecutionResult({ delegated: true, applied: true, path: state.Path, artifactRunId: state.RunId, contentHash: child.Artifact.ContentHash });
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: false };
export class NativeWorkflowNodePropertyGetSchemaTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return 'workflow_node_property_get_schema'; }
    get EventDisplayName() { return 'Get Workflow Node Property Schema'; }
    get Description() { return 'Read the authoritative property Schema and teaching sample index for the current target node.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"properties":{}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler(ct => getNativeWorkflowNodePropertySchema(services, ct), [cancellation]); }
}
export class NativeWorkflowNodePropertyGetSampleTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return 'workflow_node_property_get_sample'; }
    get EventDisplayName() { return 'Get Workflow Node Property Sample'; }
    get Description() { return 'Read one indexed teaching sample for the current target node.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["sampleId"],"properties":{"sampleId":{"type":"string","minLength":1}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler((...args) => getNativeWorkflowNodePropertySample(services, ...args), [{ Name: 'sampleId', ClrType: 'System.String', Description: null, Optional: false }, cancellation]); }
}
export class NativeWorkflowNodePropertyAppendAssigneeTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_node_property_append_assignee';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodePropertyAppendAssigneeTool.ToolName; }
    get EventDisplayName() { return 'Append Workflow Task Assignee'; }
    get Description() { return 'Append one independent expression assignee to the current CandidateTask or MultiAssignmentTask and return its exact value path.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"properties":{}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler(ct => appendNativeWorkflowNodePropertyAssignee(services, ct), [cancellation]); }
}
export class NativeWorkflowNodePropertyDelegateExpressionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_node_property_delegate_expression';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodePropertyDelegateExpressionTool.ToolName; }
    get EventDisplayName() { return 'Delegate Node Property Expression'; }
    get Description() { return "Generate and apply one workflow expression to an exact path within the target node's properties. The path must be an isFlowExpr or isEmailExpr property in the node build contract. The validated child Artifact is applied by the Engine, not copied from the child summary."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["path","task"],"properties":{"path":{"type":"string","minLength":1},"task":{"type":"string","minLength":1},"title":{"type":"string","minLength":1,"maxLength":200}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) {
        const services = this.bindings.GetExecutionBindings(context);
        return this.bindings.BindHandler((...args) => delegateNativeWorkflowNodePropertyExpression(services, ...args), [
            { Name: 'path', ClrType: 'System.String', Description: 'Exact path below properties, such as usertaskassignment[0].value.', Optional: false },
            { Name: 'task', ClrType: 'System.String', Description: 'One precise expression requirement.', Optional: false },
            { Name: 'title', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { ...cancellation, Optional: true },
        ]);
    }
    CreateContinuationHandler(context) { const services = this.bindings.GetContinuationBindings(context); return this.bindings.BindContinuation((resume, ct) => resumeNativeWorkflowNodePropertyExpression(services, resume, ct)); }
}
