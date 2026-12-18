import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, parseNativeWorkflowNodeGraph, findNativeWorkflowNodeGraphElement, requireNativeWorkflowNodeReference, resolveNativeWorkflowNodeExpressionOwner, normalizeNativeWorkflowNodeExpressionSchemaPath, isNativeWorkflowTaskAssignmentExpressionPath, getNativeWorkflowNodeExpressionKind, NativeWorkflowNodeExpressionKind, nativeWorkflowNodeExpressionKindMode, nativeWorkflowNodeExpressionKindName, nativeWorkflowNodeExpressionOwnerJsonType, deserializeNativeJson, serializeNativeJson } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { getInitializedNativeWorkflowNodeContext, applyNativeWorkflowNodeValidatedExpressionArtifact, NativeWorkflowNodeExpressionArtifactApplicator } from './native-workflow-node-expression-artifact.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { validateNativeWorkflowNodeDelegationText } from './native-workflow-node-delegation-text.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildArgument } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const string = { kind: 'string' };
const continuationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateExpressionTool+ContinuationState', constructorParameters: true, members: [
        ...['Alias', 'Path', 'TargetKey', 'ExpectedArtifactType', 'ChildRunId', 'ExpressionMode', 'CacheKey'].map(name => ({ name, type: string })), { name: 'ReplaceExisting', type: { kind: 'boolean' } },
    ] };
function copy(dictionary) { nativeChildNotNull(dictionary, 'dictionary'); return new Map(dictionary); }
function set(dictionary, key, value) { nativeChildNotNull(key, 'key'); dictionary.set(key, value); }
function remove(dictionary, key) { nativeChildNotNull(key, 'key'); dictionary.delete(key); }
function argument(error, services) { return error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType) || services.ExceptionIs(error, 'ArgumentException'); }
/** Complete original DelegateCoreAsync, including idempotency/cache hit and actual durable child creation. */
export async function delegateNativeWorkflowNodeExpression(services, alias, path, task, cacheKey = null, replaceExisting = false, title = null, signal) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    path = trimBuilderWhitespace(n(path));
    task = trimBuilderWhitespace(n(task));
    cacheKey = isBuilderWhitespace(cacheKey ?? '') ? null : trimBuilderWhitespace(cacheKey);
    if (alias.length === 0 || path.length === 0 || task.length === 0)
        return NativeToolExecutionResult.Reject('invalid_expression_delegation_input', 'alias, path, and task must be non-empty strings.');
    const invalid = validateNativeWorkflowNodeDelegationText(task, title, services);
    if (invalid !== null)
        return invalid;
    let reference;
    try {
        reference = requireNativeWorkflowNodeReference(current.State, alias);
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('expression_target_not_found', error.message, { alias, path });
    }
    const contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, n(reference).StencilId, services.ContractPrimitives, signal), schemaPath = normalizeNativeWorkflowNodeExpressionSchemaPath(path), kind = getNativeWorkflowNodeExpressionKind(contract, schemaPath);
    if (kind === NativeWorkflowNodeExpressionKind.None)
        return NativeToolExecutionResult.Reject('expression_path_not_allowed', `Path '${path}' is not an isFlowExpr or isEmailExpr path for workflow node '${reference.StencilId ?? ''}'.`, { alias, path, nodeType: reference.StencilId });
    const graph = parseNativeWorkflowNodeGraph(current.State.Definition, current.Bindings.JsonDomHashContext), element = findNativeWorkflowNodeGraphElement(n(graph.get('nodes')).asArray(), reference.Id), properties = element.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow element '${alias}' has no properties object.`);
    let owner, property;
    try {
        [owner, property] = resolveNativeWorkflowNodeExpressionOwner(properties, path);
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('expression_target_unresolved', error.message, { alias, path, nodeType: reference.StencilId });
    }
    if (isNativeWorkflowTaskAssignmentExpressionPath(path, 'title|value') && owner.get('method')?.getValue(nativeJsonDomTypes.string) === 'direct')
        return NativeToolExecutionResult.Reject('direct_assignment_expression_not_allowed', `Assignment target '${alias}:${path}' uses method 'direct'; preserve its trusted user ID and display title without delegating WorkflowExpressionAgent.`, { alias, path, nodeType: reference.StencilId });
    const mode = nativeWorkflowNodeExpressionKindMode(kind), target = alias + ':' + path;
    for (const value of n(current.State.PendingExpressionTargets).values())
        if (value === target)
            return NativeToolExecutionResult.Reject('expression_target_delegation_pending', `Expression target '${target}' already has a pending WorkflowExpressionAgent delegation.`, { alias, path });
    const existing = owner.get(property), existingValue = existing instanceof NativeJsonDomValue ? existing.tryGetValue(nativeJsonDomTypes.string) : null, html = existingValue?.success && !isBuilderWhitespace(existingValue.value ?? '') ? existingValue.value : null;
    let required = false;
    for (const value of nativeListEnumerable(current.State.RequiredExpressionTargets))
        if (value === target) {
            required = true;
            break;
        }
    if (html !== null && !replaceExisting && !required) {
        const applied = n(current.State.AppliedExpressionBindings);
        if (applied.has(target))
            return new NativeToolExecutionResult({ delegated: false, alreadyApplied: true, alias, path, expressionArtifactRunId: applied.get(target) });
        return NativeToolExecutionResult.Reject('expression_target_already_populated', `Expression target '${target}' already contains a trusted value. Set replaceExisting to true only for an intentional edit.`, { alias, path, expressionKind: nativeWorkflowNodeExpressionKindName(kind) });
    }
    if (html === null && cacheKey !== null && n(current.State.ExpressionCache).has(cacheKey)) {
        const cached = n(current.State.ExpressionCache.get(cacheKey));
        if (cached.ExpressionMode !== mode)
            return NativeToolExecutionResult.Reject('expression_cache_mode_mismatch', `Expression cache key '${cacheKey}' was created for mode '${cached.ExpressionMode ?? ''}', not '${mode}'.`, { alias, path, cacheKey, expressionMode: mode, cachedExpressionMode: cached.ExpressionMode });
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => { const targets = copy(context.State.PendingExpressionTargets); set(targets, cached.ArtifactRunId, target); return context.State.With({ PendingExpressionTargets: targets }); }, signal);
        await applyNativeWorkflowNodeValidatedExpressionArtifact(services.AgentContext, services, alias, path, cached.ArtifactRunId, { ContentHash: cached.ContentHash, Html: cached.Html }, null, signal);
        return new NativeToolExecutionResult({ delegated: false, cacheHit: true, cacheKey, expressionArtifactRunId: cached.ArtifactRunId, alias, path, expressionKind: nativeWorkflowNodeExpressionKindName(kind), expressionMode: mode, applied: true });
    }
    const intent = new NativeJsonDomObject([
        ['expressionMode', NativeJsonDomValue.create(mode, nativeJsonDomTypes.string, undefined, current.Bindings.JsonDomHashContext)],
        ['requirement', NativeJsonDomValue.create(task, nativeJsonDomTypes.string, undefined, current.Bindings.JsonDomHashContext)],
    ], undefined, current.Bindings.JsonDomHashContext), input = intent.toJsonString('default');
    const child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowExpressionAgent'), delegation = services.AgentContext.GetRequired(services.ContextType);
    const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowExpressionAgent', UserMessage: input,
            DisplayTitle: isBuilderWhitespace(title ?? '') ? child.Name : trimBuilderWhitespace(title), TargetObjectKey: target,
            InitialDefinition: html === null ? null : new NativeJsonElement(serializeNativeJson(html, string, 'default')),
            AdditionalContextFrames: [NativeWorkflowNodeAgentContext.CreateReferencesFrame(delegation.State, delegation.Bindings), createNativeContextFrame('workflow.node.expression-owner', reference.Id, { value: { Alias: alias, Id: reference.Id, Type: reference.StencilId, Path: path }, type: nativeWorkflowNodeExpressionOwnerJsonType })], })], signal);
    const ids = sequence.ChildRunIds;
    if (ids.length !== 1)
        throw new NativeChildRuntimeError('InvalidOperationException', ids.length === 0 ? 'Sequence contains no elements' : 'Sequence contains more than one element');
    const childKey = String(ids[0]);
    await services.AgentContext.UpdateStateAsync(services.ContextType, context => {
        const targets = copy(context.State.PendingExpressionTargets);
        set(targets, childKey, target);
        const cache = copy(context.State.PendingExpressionCacheRequests), failures = copy(context.State.ExpressionDelegationFailures);
        failures.delete(target);
        if (html === null && cacheKey !== null && !replaceExisting)
            set(cache, childKey, { CacheKey: cacheKey, ExpressionMode: mode });
        return context.State.With({ PendingExpressionTargets: targets, PendingExpressionCacheRequests: cache, ExpressionDelegationFailures: failures });
    }, signal);
    const state = { Alias: alias, Path: path, TargetKey: target, ExpectedArtifactType: child.OutputArtifactType, ChildRunId: childKey, ExpressionMode: mode, CacheKey: cacheKey, ReplaceExisting: replaceExisting };
    return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: state, type: continuationType }, services.ResultSerializer);
}
async function completeWithWarning(services, state, code, message, signal) {
    await services.AgentContext.UpdateStateAsync(services.ContextType, current => {
        const targets = copy(current.State.PendingExpressionTargets), cache = copy(current.State.PendingExpressionCacheRequests), failures = copy(current.State.ExpressionDelegationFailures);
        set(failures, state.TargetKey, { Code: code, Message: message, ChildRunId: state.ChildRunId });
        const required = new Set(nativeListEnumerable(current.State.RequiredExpressionTargets));
        remove(targets, state.ChildRunId);
        remove(cache, state.ChildRunId);
        required.delete(state.TargetKey);
        return current.State.With({ PendingExpressionTargets: targets, PendingExpressionCacheRequests: cache, RequiredExpressionTargets: [...required].sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1), ExpressionDelegationFailures: failures });
    }, signal);
    return new NativeToolExecutionResult({ delegated: true, applied: false, alias: state.Alias, path: state.Path, expressionArtifactRunId: state.ChildRunId, warning: { code, message } });
}
/** Entire original continuation: count/type/failure checks, state cleanup and actual artifact application. */
export async function resumeNativeWorkflowNodeExpression(services, resume, signal) {
    const state = deserializeNativeJson(resume.ContinuationState.getRawText(), continuationType, 'default');
    if (state === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow expression delegation continuation state is invalid.');
    const children = n(resume.ChildResults);
    if (children.length !== 1)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow expression delegation must receive exactly one child result.');
    const child = n(children[0]);
    if (!child.IsSuccessful || child.Artifact === null)
        return completeWithWarning(services, state, child.ErrorCode ?? 'workflow_expression_agent_failed', child.ErrorMessage ?? 'WorkflowExpressionAgent did not produce a completed expression.', signal);
    if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
        return completeWithWarning(services, state, 'unexpected_workflow_expression_artifact', `WorkflowExpressionAgent returned Artifact type '${child.Artifact.ArtifactType}', expected '${state.ExpectedArtifactType ?? ''}'.`, signal);
    const [targetKey, stateChanged] = await new NativeWorkflowNodeExpressionArtifactApplicator(services).ApplyAsync(services.AgentContext, child.Artifact, state.TargetKey, signal);
    return new NativeToolExecutionResult({ delegated: true, applied: true, alias: state.Alias, path: state.Path, expressionArtifactRunId: state.ChildRunId, expressionMode: state.ExpressionMode, cacheKey: state.CacheKey, replaceExisting: state.ReplaceExisting, targetKey, stateChanged });
}
/** Complete Source legacy ApplyAsync; validated artifact application has the unique existing full leaf. */
export async function applyNativeWorkflowNodeLegacyExpression(services, alias, path, artifactRunId, signal) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    path = trimBuilderWhitespace(n(path));
    const runId = services.Numbers.TryParseInt64(artifactRunId);
    if (runId === null || runId <= 0n)
        nativeChildArgument('expressionArtifactRunId must be a positive integer.', 'expressionArtifactRunId');
    const key = String(runId), artifacts = n(current.State.PendingExpressionArtifacts);
    if (!artifacts.has(key))
        nativeChildArgument(`Validated Expression Artifact '${key}' is not pending for this WorkflowNodeAgent.`, 'expressionArtifactRunId');
    const artifact = artifacts.get(key), target = alias + ':' + path, targets = n(current.State.PendingExpressionTargets);
    if (!targets.has(key) || targets.get(key) !== target)
        nativeChildArgument(`Expression Artifact '${key}' is not delegated for target '${target}'.`, 'expressionArtifactRunId');
    const reference = n(requireNativeWorkflowNodeReference(current.State, alias)), contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, reference.StencilId, services.ContractPrimitives, signal), schemaPath = normalizeNativeWorkflowNodeExpressionSchemaPath(path), kind = getNativeWorkflowNodeExpressionKind(contract, schemaPath);
    if (kind === NativeWorkflowNodeExpressionKind.None)
        nativeChildArgument(`Path '${path}' is not an isFlowExpr or isEmailExpr path for workflow node '${reference.StencilId ?? ''}'.`, 'path');
    await applyNativeWorkflowNodeValidatedExpressionArtifact(services.AgentContext, services, alias, path, key, artifact, null, signal);
    return new NativeToolExecutionResult({ applied: true, alias, path, expressionArtifactRunId: key, version: services.AgentContext.Current.Version });
}
const delegateParameters = [
    ...['alias', 'path', 'task'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: false })),
    { Name: 'cacheKey', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
    { Name: 'replaceExisting', ClrType: 'System.Boolean', Description: null, Optional: true, DefaultValue: false },
    { Name: 'title', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
const applyParameters = [...['alias', 'path', 'expressionArtifactRunId'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: false })), { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeWorkflowNodesDelegateExpressionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_delegate_expression';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesDelegateExpressionTool.ToolName; }
    get EventDisplayName() { return 'Delegate Workflow Node Expression'; }
    get Description() { return "Delegate one workflow expression for an existing workflow-node isFlowExpr or isEmailExpr path. isEmailExpr is the rich-text email-body variant and produces the same validated HTML Artifact. Set the same cacheKey for creation targets that require exactly the same complete expression. Current Task Context is available only when this target belongs to CandidateTask or MultiAssignmentTask; its Assignee is a User root that supports every Schema-defined User property without a defid. For task-assignment entries in usertaskassignment or reminder notifyrules.to, delegate only the value path; its validated assignee expression is copied to the sibling title deterministically. For a dynamic assignee, use method expression with empty value/title placeholders and delegate the value path. Preserve the exact complete ordered relationship path from the approved requirement verbatim: Applicant Department Manager means Applicant -> Department -> Manager, while Applicant Line Manager means Applicant -> LineManager, and the two must never be substituted. Do not add parenthetical clarifications, synonyms, aliases, or inferred properties to the delegated task. InstanceContext.Applicant is a platform-owned fixed reference rooted at ApplicantUserID; Schema-supported Applicant properties and paths, including LineManager and Department -> Manager, do not require an applicantInfo control ID/name/value type or tenant-specific property metadata. Never request those values from the user and never treat their absence as a dependency. Existing populated targets are idempotent and are not overwritten unless replaceExisting is true; omit cacheKey when replacing. Describe exactly one expression in natural language. Use exact Workflow variable names from Context Frames (include the ID when ambiguous). Only for tenant-specific Metadata, a named Task, Position, Collection Item, Sublist, or other external references not defined by the Workflow Expression Schema and not confirmed by Context, include the real ID, name, value type, and property; a Sublist also requires its list-variable ID as ctx. Never guess tenant-specific reference metadata. This delegation may be queued after add/connect in the same model response only when alias and concrete indexed path are already determined; its child-Agent continuation completes before later queued calls execute."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["alias","path","task"],"properties":{"alias":{"type":"string","minLength":1},"path":{"type":"string","minLength":1},"task":{"type":"string","minLength":1},"cacheKey":{"type":"string","pattern":"^[a-z0-9][a-z0-9._:-]{0,199}$"},"replaceExisting":{"type":"boolean","default":false},"title":{"type":"string","minLength":1,"maxLength":200}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler((...args) => delegateNativeWorkflowNodeExpression(services, ...args), delegateParameters); }
    CreateContinuationHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindContinuation((resume, signal) => resumeNativeWorkflowNodeExpression(services, resume, signal)); }
}
export class NativeWorkflowNodesApplyExpressionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_apply_expression';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesApplyExpressionTool.ToolName; }
    get EventDisplayName() { return 'Apply Workflow Node Expression'; }
    get Description() { return 'Recover a legacy pending WorkflowExpressionAgent Artifact for an isFlowExpr or isEmailExpr path. Successful expression delegations are applied automatically and do not require this tool.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["alias","path","expressionArtifactRunId"],"properties":{"alias":{"type":"string","minLength":1},"path":{"type":"string","minLength":1},"expressionArtifactRunId":{"type":"string","pattern":"^[1-9][0-9]*$"}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler((...args) => applyNativeWorkflowNodeLegacyExpression(services, ...args), applyParameters); }
}
