import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, anyNativeListSequence, parseNativeWorkflowNodeGraph, findNativeWorkflowNodeGraphElement, requireNativeWorkflowNodeReference, normalizeNativeWorkflowNodeExpressionSchemaPath, resolveNativeWorkflowNodeFormulaOwner, resolveNativeWorkflowNodeFormulaExpectedType, isNativeWorkflowApprovalLogRowFormula, deserializeNativeJson } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { NativeWorkflowNodeFormulaArtifactApplicator, applyNativeWorkflowNodeValidatedFormulaArtifact } from './native-workflow-node-formula-artifact.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { validateNativeWorkflowNodeDelegationText } from './native-workflow-node-delegation-text.js';
import { createNativeFormulaDirectResolver } from './native-formula-direct-context.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildArgument } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const string = { kind: 'string' }, continuationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodesDelegateFormulaTool+FormulaContinuationState', constructorParameters: true,
    members: ['Alias', 'Path', 'TargetKey', 'ExpectedArtifactType', 'ChildRunId', 'ExpectedValueType', 'CacheKey'].map(name => ({ name, type: string })) };
function copy(dictionary) { nativeChildNotNull(dictionary, 'dictionary'); return new Map(dictionary); }
function set(dictionary, key, value) { nativeChildNotNull(key, 'key'); dictionary.set(key, value); }
function remove(dictionary, key) { nativeChildNotNull(key, 'key'); dictionary.delete(key); }
function argument(error, services) { return error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType) || services.ExceptionIs(error, 'ArgumentException'); }
function allowed(contract, path) { return anyNativeListSequence(n(n(contract).Properties).values(), property => anyNativeListSequence(nativeListEnumerable(n(property).FormulaPaths), value => value === path)); }
const scalar = (value, services) => Value.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : nativeJsonDomTypes.int32, undefined, services.ContractPrimitives.HashContext);
/** Complete original DelegateCoreAsync, including unified intent, direct source, task outcomes, cache and durable delegation. */
export async function delegateNativeWorkflowNodeFormula(services, alias, path, formulaIntent = null, task = null, direct = null, cacheKey = null, title = null, outcome = null, signal) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    path = trimBuilderWhitespace(n(path));
    task = isBuilderWhitespace(task ?? '') ? null : trimBuilderWhitespace(task);
    const hasIntent = formulaIntent?.valueKind === 'Object';
    let hasDirect = direct?.valueKind === 'Object';
    cacheKey = isBuilderWhitespace(cacheKey ?? '') ? null : trimBuilderWhitespace(cacheKey);
    outcome = isBuilderWhitespace(outcome ?? '') ? null : trimBuilderWhitespace(outcome);
    const modes = (hasIntent ? 1 : 0) + (task !== null ? 1 : 0) + (hasDirect ? 1 : 0);
    if (alias.length === 0 || path.length === 0 || modes !== 1)
        return NativeToolExecutionResult.Reject('invalid_formula_delegation_input', 'alias and path must be non-empty, and exactly one of formulaIntent, task, or formulaDirectSource must be supplied.');
    if (hasIntent) {
        const source = formulaIntent.tryGetProperty('source'), hasSource = source?.valueKind === 'Object', expression = formulaIntent.tryGetProperty('expression'), hasExpression = expression?.valueKind === 'String' && !isBuilderWhitespace(expression.getString() ?? '');
        if (hasSource === hasExpression)
            return NativeToolExecutionResult.Reject('invalid_formula_intent', 'formulaIntent must contain exactly one of source or expression.');
        if (hasSource) {
            direct = source.clone();
            hasDirect = true;
        }
        else
            task = trimBuilderWhitespace(expression.getString());
    }
    if (hasDirect && (cacheKey !== null || outcome !== null))
        return NativeToolExecutionResult.Reject('invalid_direct_formula_input', 'formulaDirectSource cannot be combined with cacheKey or taskOutcomeConstant.');
    if (task !== null) {
        const invalid = validateNativeWorkflowNodeDelegationText(task, title, services);
        if (invalid !== null)
            return invalid;
    }
    let reference;
    try {
        reference = requireNativeWorkflowNodeReference(current.State, alias);
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('formula_target_not_found', error.message, { alias, path });
    }
    const contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, n(reference).StencilId, services.ContractPrimitives, signal), schemaPath = normalizeNativeWorkflowNodeExpressionSchemaPath(path);
    if (!allowed(contract, schemaPath))
        return NativeToolExecutionResult.Reject('formula_path_not_allowed', `Path '${path}' is not an isFormula path for workflow node '${reference.StencilId ?? ''}'.`, { alias, path, nodeType: reference.StencilId });
    const graph = parseNativeWorkflowNodeGraph(current.State.Definition, current.Bindings.JsonDomHashContext), element = findNativeWorkflowNodeGraphElement(n(graph.get('nodes')).asArray(), reference.Id), properties = element.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow element '${alias}' has no properties object.`);
    if (reference.StencilId === 'Loop' && schemaPath === 'loopValue.value' && properties.get('loopType')?.getValue(nativeJsonDomTypes.string) === 'list')
        return NativeToolExecutionResult.Reject('formula_path_not_allowed_for_loop_type', "Loop.loopValue.value is a direct Workflow list-variable ID when loopType is 'list'; Formula delegation is supported only for loopType 'values' or 'number'.", { alias, path, nodeType: reference.StencilId, loopType: 'list' });
    const expected = resolveNativeWorkflowNodeFormulaExpectedType(reference.StencilId, properties, path, services.FormulaPrimitives);
    if (expected === null)
        return NativeToolExecutionResult.Reject('formula_value_type_unresolved', `The expected formula value type cannot be derived from '${alias}:${path}'.`, { alias, path, nodeType: reference.StencilId });
    if (outcome !== null)
        return applyTaskOutcome(services, current, reference, graph, properties, alias, path, schemaPath, expected, outcome, signal);
    if (hasDirect) {
        let resolution;
        try {
            resolution = await createNativeFormulaDirectResolver(services).ResolveAsync(direct, signal);
        }
        catch (error) {
            if (!(error instanceof NativeDirectFormulaBuildError))
                throw error;
            return NativeToolExecutionResult.Reject(error.Code, error.message, { alias, path });
        }
        return applyDirectFormula(services, alias, path, reference, expected, resolution, signal);
    }
    let existing;
    try {
        const [owner, name] = resolveNativeWorkflowNodeFormulaOwner(properties, path, services.FormulaPrimitives), value = owner.get(name);
        existing = value instanceof Arr && value.count > 0 ? services.SerializeDefaultNodeToElement(value) : null;
        if (existing === null) {
            const type = owner.get('type');
            if (type instanceof Value) {
                const read = type.tryGetValue(nativeJsonDomTypes.int32);
                if (read.success && read.value === 2 && !(value instanceof Arr))
                    return NativeToolExecutionResult.Reject('formula_existing_value_invalid', `Existing formula at '${alias}:${path}' must be an expression array when its owner type is 2.`, { alias, path, nodeType: reference.StencilId });
            }
        }
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('formula_target_path_invalid', error.message, { alias, path, nodeType: reference.StencilId });
    }
    if (existing === null && cacheKey !== null && n(current.State.FormulaCache).has(cacheKey)) {
        const cached = n(current.State.FormulaCache.get(cacheKey));
        if (cached.ExpectedValueType !== expected)
            return NativeToolExecutionResult.Reject('formula_cache_type_mismatch', `Formula cache key '${cacheKey}' was created for value type '${cached.ExpectedValueType ?? ''}', not '${expected}'.`, { alias, path, cacheKey, expectedValueType: expected, cachedValueType: cached.ExpectedValueType });
        const target = alias + ':' + path;
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => { const targets = copy(context.State.PendingFormulaTargets); set(targets, cached.ArtifactRunId, target); return context.State.With({ PendingFormulaTargets: targets }); }, signal);
        await applyNativeWorkflowNodeValidatedFormulaArtifact(services.AgentContext, services, alias, path, cached.ArtifactRunId, { ContentHash: cached.ContentHash, Expression: cached.Expression }, null, signal);
        return new NativeToolExecutionResult({ delegated: false, cacheHit: true, cacheKey, formulaArtifactRunId: cached.ArtifactRunId, alias, path, expectedValueType: expected, applied: true });
    }
    const request = expected === 'file' ? `${task ?? ''} Expected value type: file. Return the complete file collection required by the request.` : task, child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowFormulaAgent'), target = alias + ':' + path, delegation = services.AgentContext.GetRequired(services.ContextType);
    const frames = [NativeWorkflowNodeAgentContext.CreateReferencesFrame(delegation.State, delegation.Bindings)];
    if (isNativeWorkflowApprovalLogRowFormula(reference.StencilId, properties, path, services.FormulaPrimitives))
        frames.push(createNativeContextFrame('workflow.formula.invocation', target, { value: { NodeType: reference.StencilId, Path: path, FormulaSurface: 'approval-log-row' }, type: services.InvocationFrameJsonType }));
    const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent', UserMessage: request,
            DisplayTitle: isBuilderWhitespace(title ?? '') ? child.Name : trimBuilderWhitespace(title), TargetObjectKey: target, InitialDefinition: existing, AdditionalContextFrames: frames })], signal);
    const ids = sequence.ChildRunIds;
    if (ids.length !== 1)
        throw new NativeChildRuntimeError('InvalidOperationException', ids.length === 0 ? 'Sequence contains no elements' : 'Sequence contains more than one element');
    const childKey = String(ids[0]);
    await services.AgentContext.UpdateStateAsync(services.ContextType, context => {
        const targets = copy(context.State.PendingFormulaTargets);
        set(targets, childKey, target);
        const requests = copy(context.State.PendingFormulaCacheRequests), failures = copy(context.State.FormulaDelegationFailures);
        failures.delete(target);
        if (existing === null && cacheKey !== null)
            set(requests, childKey, { CacheKey: cacheKey, ExpectedValueType: expected });
        return context.State.With({ PendingFormulaTargets: targets, PendingFormulaCacheRequests: requests, FormulaDelegationFailures: failures });
    }, signal);
    const state = { Alias: alias, Path: path, TargetKey: target, ExpectedArtifactType: child.OutputArtifactType, ChildRunId: childKey, ExpectedValueType: expected, CacheKey: cacheKey };
    return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: state, type: continuationType }, services.ResultSerializer);
}
async function applyDirectFormula(services, alias, path, original, expected, resolution, signal) {
    const latest = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    let reference;
    try {
        reference = requireNativeWorkflowNodeReference(latest.State, alias);
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('formula_target_not_found', error.message, { alias, path });
    }
    if (n(reference).Id !== original.Id)
        return NativeToolExecutionResult.Reject('formula_target_changed', `Formula target alias '${alias}' changed while its direct source was being resolved.`, { alias, path });
    const graph = parseNativeWorkflowNodeGraph(latest.State.Definition, latest.Bindings.JsonDomHashContext), element = findNativeWorkflowNodeGraphElement(n(graph.get('nodes')).asArray(), reference.Id), properties = element.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow element '${alias}' has no properties object.`);
    try {
        const [owner, name] = resolveNativeWorkflowNodeFormulaOwner(properties, path, services.FormulaPrimitives);
        owner.set(name, n(Node.parse(resolution.Expression.getRawText(), undefined, {}, latest.Bindings.JsonDomHashContext)).asArray());
        const type = owner.get('type');
        if (type instanceof Value && type.tryGetValue(nativeJsonDomTypes.int32).success)
            owner.set('type', scalar(2, services));
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('formula_target_path_invalid', error.message, { alias, path, nodeType: reference.StencilId });
    }
    const bindings = copy(latest.State.AppliedFormulaBindings);
    set(bindings, alias + ':' + path, 'deterministic:direct-source');
    const failures = copy(latest.State.FormulaDelegationFailures);
    failures.delete(alias + ':' + path);
    const definition = services.SerializeDefaultNodeToElement(graph);
    await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.With({ Definition: definition, AppliedFormulaBindings: bindings, FormulaDelegationFailures: failures }), signal);
    return new NativeToolExecutionResult({ delegated: false, deterministic: true, direct: true, applied: true, alias, path, expectedValueType: expected, Scope: resolution.Scope, ContextKind: resolution.ContextKind });
}
async function applyTaskOutcome(services, current, reference, graph, properties, alias, path, schemaPath, expected, outcome, signal) {
    if (reference.StencilId !== 'SequenceFlow' || schemaPath !== 'conditioninfo[].right.value' || expected !== 'text')
        return NativeToolExecutionResult.Reject('task_outcome_constant_target_invalid', 'taskOutcomeConstant is valid only for the right formula operand of a SequenceFlow string condition.', { alias, path, nodeType: reference.StencilId, expectedValueType: expected });
    let owner, name;
    try {
        [owner, name] = resolveNativeWorkflowNodeFormulaOwner(properties, path, services.FormulaPrimitives);
    }
    catch (error) {
        if (!argument(error, services))
            throw error;
        return NativeToolExecutionResult.Reject('formula_target_path_invalid', error.message, { alias, path, nodeType: reference.StencilId });
    }
    owner.set(name, new Arr([new Obj([['id', scalar(outcome, services)], ['exprType', scalar('simple', services)], ['valueType', scalar('string', services)], ['type', scalar('expr', services)], ['name', scalar('Task outcome:' + outcome, services)]], undefined, services.ContractPrimitives.HashContext)], undefined, services.ContractPrimitives.HashContext));
    owner.set('type', scalar(2, services));
    const bindings = copy(current.State.AppliedFormulaBindings);
    set(bindings, alias + ':' + path, 'deterministic:task-outcome:' + outcome);
    const failures = copy(current.State.FormulaDelegationFailures);
    failures.delete(alias + ':' + path);
    const definition = services.SerializeDefaultNodeToElement(graph);
    await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.With({ Definition: definition, AppliedFormulaBindings: bindings, FormulaDelegationFailures: failures }), signal);
    return new NativeToolExecutionResult({ delegated: false, deterministic: true, applied: true, alias, path, taskOutcomeConstant: outcome, expectedValueType: expected });
}
async function completeWithWarning(services, state, code, message, signal) {
    await services.AgentContext.UpdateStateAsync(services.ContextType, current => {
        const targets = copy(current.State.PendingFormulaTargets), requests = copy(current.State.PendingFormulaCacheRequests), failures = copy(current.State.FormulaDelegationFailures);
        set(failures, state.TargetKey, { Code: code, Message: message, ChildRunId: state.ChildRunId });
        remove(targets, state.ChildRunId);
        remove(requests, state.ChildRunId);
        return current.State.With({ PendingFormulaTargets: targets, PendingFormulaCacheRequests: requests, FormulaDelegationFailures: failures });
    }, signal);
    return new NativeToolExecutionResult({ delegated: true, applied: false, alias: state.Alias, path: state.Path, formulaArtifactRunId: state.ChildRunId, warning: { code, message } });
}
export async function resumeNativeWorkflowNodeFormula(services, resume, signal) {
    const state = deserializeNativeJson(resume.ContinuationState.getRawText(), continuationType, 'default');
    if (state === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow formula delegation continuation state is invalid.');
    const children = n(resume.ChildResults);
    if (children.length !== 1)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow formula delegation must receive exactly one child result.');
    const child = n(children[0]);
    if (!child.IsSuccessful || child.Artifact === null)
        return completeWithWarning(services, state, child.ErrorCode ?? 'workflow_formula_agent_failed', child.ErrorMessage ?? 'WorkflowFormulaAgent did not produce a completed formula.', signal);
    if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
        return completeWithWarning(services, state, 'unexpected_workflow_formula_artifact', `WorkflowFormulaAgent returned Artifact type '${child.Artifact.ArtifactType}', expected '${state.ExpectedArtifactType ?? ''}'.`, signal);
    const [targetKey, stateChanged] = await new NativeWorkflowNodeFormulaArtifactApplicator(services).ApplyAsync(services.AgentContext, child.Artifact, state.TargetKey, signal);
    return new NativeToolExecutionResult({ delegated: true, applied: true, alias: state.Alias, path: state.Path, formulaArtifactRunId: state.ChildRunId, expectedValueType: state.ExpectedValueType, cacheKey: state.CacheKey, targetKey, stateChanged });
}
export async function applyNativeWorkflowNodeLegacyFormula(services, alias, path, artifactRunId, signal) {
    const current = getInitializedNativeWorkflowNodeContext(services.AgentContext, services.ContextType);
    alias = trimBuilderWhitespace(n(alias));
    path = trimBuilderWhitespace(n(path));
    const runId = services.Numbers.TryParseInt64(artifactRunId);
    if (runId === null || runId <= 0n)
        nativeChildArgument('formulaArtifactRunId must be a positive integer.', 'formulaArtifactRunId');
    const key = String(runId), artifacts = n(current.State.PendingFormulaArtifacts);
    if (!artifacts.has(key))
        nativeChildArgument(`Validated Formula Artifact '${key}' is not pending for this WorkflowNodeAgent.`, 'formulaArtifactRunId');
    const artifact = artifacts.get(key), target = alias + ':' + path, targets = n(current.State.PendingFormulaTargets), expected = targets.get(key) ?? null;
    if (targets.has(key) && expected !== target)
        nativeChildArgument(`Formula Artifact '${key}' is not delegated for target '${target}'.`, 'formulaArtifactRunId');
    const reference = n(requireNativeWorkflowNodeReference(current.State, alias)), contract = await loadNativeWorkflowNodeBuildContract(services.ResourceCatalog, reference.StencilId, services.ContractPrimitives, signal), normalized = normalizeNativeWorkflowNodeExpressionSchemaPath(path);
    if (!allowed(contract, normalized))
        nativeChildArgument(`Path '${path}' is not an isFormula path for workflow node '${reference.StencilId ?? ''}'.`, 'path');
    if (expected === null) {
        const repaired = copy(current.State.PendingFormulaTargets);
        set(repaired, key, target);
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.With({ PendingFormulaTargets: repaired }), signal);
    }
    const extractedOperand = await applyNativeWorkflowNodeValidatedFormulaArtifact(services.AgentContext, services, alias, path, key, artifact, null, signal);
    return new NativeToolExecutionResult({ applied: true, alias, path, formulaArtifactRunId: key, extractedOperand, version: services.AgentContext.Current.Version });
}
const delegateParameters = [
    ...['alias', 'path'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: false })),
    ...['formulaIntent', 'task', 'formulaDirectSource', 'cacheKey', 'title', 'taskOutcomeConstant'].map(Name => ({ Name, ClrType: Name === 'formulaIntent' || Name === 'formulaDirectSource' ? 'System.Nullable<System.Text.Json.JsonElement>' : 'System.String', Description: null, Optional: true, DefaultValue: null })),
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
const applyParameters = [...['alias', 'path', 'formulaArtifactRunId'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: false })), { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeWorkflowNodesDelegateFormulaTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_delegate_formula';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesDelegateFormulaTool.ToolName; }
    get EventDisplayName() { return 'Delegate Workflow Node Formula'; }
    get Description() { return "Build one formula for an existing workflow-node isFormula path. Prefer formulaIntent: provide source for one exact Context-confirmed source or literal, or expression for a calculated, transformed, property, function, operator, or multi-token requirement. The tool validates the intent and internally decides whether to resolve it directly or start FormulaAgent. Legacy task and formulaDirectSource inputs remain supported. For SetVariableTask with formtype current, a request-Form control whose ID exists in the Workflow basic-variable registry is a Workflow-variable reference, including when assigning a transformed value back to that same variable; identify it by exact variable ID, name, and value type, never as a submission Form field. For a SequenceFlow string condition whose right operand is a platform Task Outcome constant, set taskOutcomeConstant to Approved, Rejected, or Completed; the tool applies it deterministically without starting FormulaAgent. QueryData filters[n].right, ContentList wheres[n].right, and ContentList listdatas[n].Data are supported polymorphic formula values whose result type is inferred from the requirement and referenced Workflow variable; a text variable such as purchaseBatchNo needs no additional List-field query configuration. Set the same cacheKey for creation targets that require exactly the same operand expression; exclude the surrounding comparison operator and sibling operand from that identity. Do not set cacheKey when modifying an existing formula. Use exact Workflow variable names from Context Frames (include the ID when ambiguous). For Metadata, Task, Position, Collection Item, Sublist, or other references not confirmed by Context, include the real ID, name, value type, and property; a Sublist also requires its list-variable ID as ctx. Never guess reference metadata. This delegation may be queued after add/connect in the same model response only when alias and concrete indexed path are already determined; its child-Agent continuation completes before later queued calls execute."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"alias\",\"path\"],\"properties\":{\"alias\":{\"type\":\"string\",\"minLength\":1},\"path\":{\"type\":\"string\",\"minLength\":1},\"formulaIntent\":{\"type\":\"object\",\"additionalProperties\":false,\"description\":\"Unified formula binding intent. The tool selects direct resolution or FormulaAgent internally.\",\"properties\":{\"source\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\"description\":\"One complete Context-confirmed source token or literal.\",\"properties\":{\"kind\":{\"type\":\"string\",\"enum\":[\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"]},\"value\":{\"description\":\"Literal value. Required only for string, number, or boolean.\"},\"id\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Exact Context ID. Required for Workflow, temporary, or filter variables.\"},\"fieldId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Exact FieldName or InternalName from DataList Context. Required for listField.\"}}},\"expression\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Complete calculated or transformed operand requirement.\"}},\"oneOf\":[{\"required\":[\"source\"],\"not\":{\"required\":[\"expression\"]}},{\"required\":[\"expression\"],\"not\":{\"required\":[\"source\"]}}]},\"task\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Legacy complete natural-language operand requirement for FormulaAgent.\"},\"formulaDirectSource\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\"description\":\"Legacy structured direct Formula source.\",\"properties\":{\"kind\":{\"type\":\"string\",\"enum\":[\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"]},\"value\":{\"description\":\"Literal value. Required only for string, number, or boolean.\"},\"id\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Exact Context ID. Required for Workflow, temporary, or filter variables.\"},\"fieldId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Exact FieldName or InternalName from DataList Context. Required for listField.\"}}},\"cacheKey\":{\"type\":\"string\",\"pattern\":\"^[a-z0-9][a-z0-9._:-]{0,199}$\"},\"title\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\"taskOutcomeConstant\":{\"type\":\"string\",\"enum\":[\"Approved\",\"Rejected\",\"Completed\"],\"description\":\"Apply this platform Task Outcome constant deterministically to a SequenceFlow string condition right operand without starting FormulaAgent.\"}},\"oneOf\":[{\"required\":[\"formulaIntent\"],\"not\":{\"anyOf\":[{\"required\":[\"task\"]},{\"required\":[\"formulaDirectSource\"]}]}},{\"required\":[\"task\"],\"not\":{\"anyOf\":[{\"required\":[\"formulaIntent\"]},{\"required\":[\"formulaDirectSource\"]}]}},{\"required\":[\"formulaDirectSource\"],\"not\":{\"anyOf\":[{\"required\":[\"formulaIntent\"]},{\"required\":[\"task\"]},{\"required\":[\"taskOutcomeConstant\"]},{\"required\":[\"cacheKey\"]}]}}]}"; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler((...args) => delegateNativeWorkflowNodeFormula(services, ...args), delegateParameters); }
    CreateContinuationHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindContinuation((resume, signal) => resumeNativeWorkflowNodeFormula(services, resume, signal)); }
}
export class NativeWorkflowNodesApplyFormulaTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_nodes_apply_formula';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowNodesApplyFormulaTool.ToolName; }
    get EventDisplayName() { return 'Apply Workflow Node Formula'; }
    get Description() { return 'Recover a legacy pending WorkflowFormulaAgent Artifact. Successful formula delegations are applied automatically and do not require this tool.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["alias","path","formulaArtifactRunId"],"properties":{"alias":{"type":"string"},"path":{"type":"string"},"formulaArtifactRunId":{"type":"string","pattern":"^[1-9][0-9]*$"}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindHandler((...args) => applyNativeWorkflowNodeLegacyFormula(services, ...args), applyParameters); }
}
