import { NativeJsonDomNode as Node, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, parseNativeWorkflowNodeGraph, findNativeWorkflowNodeGraphElement, requireNativeWorkflowNodeReference, normalizeNativeWorkflowNodeExpressionSchemaPath, resolveNativeWorkflowNodeFormulaOwner, resolveNativeWorkflowNodeFormulaExpectedType, extractNativeWorkflowSequenceFlowLeftOperand } from '../core/index.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { getInitializedNativeWorkflowNodeContext } from './native-workflow-node-expression-artifact.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
function copy(dictionary) { nativeChildNotNull(dictionary, 'dictionary'); return new Map(dictionary); }
function set(dictionary, key, value) { nativeChildNotNull(key, 'key'); dictionary.set(key, value); }
/** Entire Source ApplyValidatedArtifactAsync, including SequenceFlow operand extraction and full owning state mutations. */
export async function applyNativeWorkflowNodeValidatedFormulaArtifact(accessor, bindings, alias, path, runKey, artifact, child, signal) {
    const current = getInitializedNativeWorkflowNodeContext(accessor, bindings.ContextType), key = alias + ':' + path, targets = n(current.State.PendingFormulaTargets);
    nativeChildNotNull(runKey, 'key');
    if (!targets.has(runKey) || targets.get(runKey) !== key)
        nativeExecutionStateError(`Formula Artifact '${runKey ?? ''}' is not delegated for target '${key}'.`);
    const reference = n(requireNativeWorkflowNodeReference(current.State, alias)), schemaPath = normalizeNativeWorkflowNodeExpressionSchemaPath(path), graph = parseNativeWorkflowNodeGraph(current.State.Definition, current.Bindings.JsonDomHashContext), element = findNativeWorkflowNodeGraphElement(n(graph.get('nodes')).asArray(), reference.Id), properties = element.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow element '${alias}' has no properties object.`);
    let expression = Node.parse(n(artifact).Expression.getRawText(), undefined, {}, current.Bindings.JsonDomHashContext)?.asArray();
    if (expression == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Formula Artifact '${runKey}' is not an expression array.`);
    let extracted = false;
    if (reference.StencilId === 'SequenceFlow' && schemaPath === 'conditioninfo[].left.value')
        [expression, extracted] = extractNativeWorkflowSequenceFlowLeftOperand(properties, path, expression, bindings.FormulaPrimitives);
    const [owner, name] = resolveNativeWorkflowNodeFormulaOwner(properties, path, bindings.FormulaPrimitives);
    if (reference.StencilId === 'AI' && schemaPath === 'file[].value') {
        if (resolveNativeWorkflowNodeFormulaExpectedType('AI', properties, path, bindings.FormulaPrimitives) !== 'file')
            nativeExecutionStateError(`AI file formula target '${key}' must use numeric type 2 and an expression array.`);
        if (expression.count === 0)
            nativeExecutionStateError(`AI file formula '${key}' must not be empty.`);
    }
    owner.set(name, expression.deepClone());
    if (reference.StencilId === 'SequenceFlow' && (schemaPath === 'conditioninfo[].left.value' || schemaPath === 'conditioninfo[].right.value'))
        owner.set('type', Value.create(2, nativeJsonDomTypes.int32, undefined, current.Bindings.JsonDomHashContext));
    const pending = copy(current.State.PendingFormulaArtifacts);
    pending.delete(runKey);
    const nextTargets = copy(current.State.PendingFormulaTargets);
    nextTargets.delete(runKey);
    const applied = copy(current.State.AppliedFormulaBindings);
    set(applied, key, runKey);
    const failures = copy(current.State.FormulaDelegationFailures);
    failures.delete(key);
    const requests = copy(current.State.PendingFormulaCacheRequests), cache = copy(current.State.FormulaCache);
    if (requests.has(runKey)) {
        const removed = requests.get(runKey);
        requests.delete(runKey);
        const request = n(removed);
        // Source's dictionary indexer evaluates the key before the new record, but validates it after the record's serialization.
        const cacheKey = request.CacheKey, entry = { ArtifactRunId: runKey, ContentHash: artifact.ContentHash, ExpectedValueType: request.ExpectedValueType, Expression: bindings.SerializeDefaultNodeToElement(expression) };
        set(cache, cacheKey, entry);
    }
    const definition = bindings.SerializeDefaultNodeToElement(graph);
    await accessor.UpdateStateAsync(bindings.ContextType, context => context.State.With({ Definition: definition, PendingFormulaArtifacts: pending, PendingFormulaTargets: nextTargets,
        AppliedFormulaBindings: applied, FormulaDelegationFailures: failures, FormulaCache: cache, PendingFormulaCacheRequests: requests,
        AppliedChildArtifacts: child === null ? context.State.AppliedChildArtifacts : NativeWorkflowNodeFormulaArtifactApplicator.AddAppliedChildArtifact(context.State.AppliedChildArtifacts, child) }), signal);
    return extracted;
}
/** Complete WorkflowNodeFormulaArtifactApplicator, composed with the unique Base and actual array codec. */
export class NativeWorkflowNodeFormulaArtifactApplicator extends NativeChildArtifactApplicatorBase {
    Bindings;
    constructor(Bindings) {
        super('WorkflowNodeAgent', 'workflow-formula-expression', Bindings.ArtifactArrayType);
        this.Bindings = Bindings;
    }
    static AddAppliedChildArtifact(applied, artifact) { return this.AddApplied(applied, artifact); }
    async ApplyAsync(parent, artifact, expected, signal) {
        const expression = this.Parse(artifact);
        if (expression.count === 0)
            nativeExecutionStateError(`Formula Artifact '${artifact.RunId}' must contain a non-empty expression array.`);
        const runKey = String(artifact.RunId);
        if (isBuilderWhitespace(expected ?? ''))
            nativeExecutionStateError(`Formula Artifact '${artifact.RunId}' has no delegated workflow-node target.`);
        const target = trimBuilderWhitespace(expected);
        const context = parent.GetRequired(this.Bindings.ContextType);
        if (NativeWorkflowNodeFormulaArtifactApplicator.IsAlreadyApplied(context.State.AppliedChildArtifacts, artifact))
            return [target, false];
        const separator = target.indexOf(':');
        if (separator <= 0 || separator === target.length - 1)
            nativeExecutionStateError(`Formula Artifact '${artifact.RunId}' target '${target}' must use 'alias:path'.`);
        await applyNativeWorkflowNodeValidatedFormulaArtifact(parent, this.Bindings, target.slice(0, separator), target.slice(separator + 1), runKey, { ContentHash: artifact.ContentHash, Expression: this.Bindings.SerializeDefaultNodeToElement(expression) }, artifact, signal);
        return [target, true];
    }
}
