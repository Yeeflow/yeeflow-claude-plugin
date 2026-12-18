import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomValue, nativeJsonDomTypes, parseNativeWorkflowNodeGraph, findNativeWorkflowNodeGraphElement, requireNativeWorkflowNodeReference, resolveNativeWorkflowNodeExpressionOwner, isNativeWorkflowTaskAssignmentExpressionPath, formatNativeWorkflowTaskAssignmentTitle, serializeNativeJson, deserializeNativeJson } from '../core/index.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
/** Full original WorkflowNodeGraphJson.GetInitialized over the actual owning Context type. */
export function getInitializedNativeWorkflowNodeContext(accessor, type) {
    const current = accessor.GetRequired(type);
    if (!current.State.Initialized || current.State.Definition === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'The workflow node graph must be initialized first.');
    return current;
}
/** Source WorkflowNodesApplyExpressionTool.ApplyValidatedArtifactAsync. Every graph, cache and binding mutation is implemented here. */
export async function applyNativeWorkflowNodeValidatedExpressionArtifact(accessor, bindings, alias, path, runKey, artifact, childArtifact, signal) {
    const current = getInitializedNativeWorkflowNodeContext(accessor, bindings.ContextType), bindingKey = `${alias}:${path}`;
    const originalTargets = current.State.PendingExpressionTargets ?? nullReference();
    nativeChildNotNull(runKey, 'key');
    if (!originalTargets.has(runKey) || originalTargets.get(runKey) !== bindingKey)
        nativeExecutionStateError(`Expression Artifact '${runKey}' is not delegated for target '${bindingKey}'.`);
    const reference = requireNativeWorkflowNodeReference(current.State, alias);
    const graph = parseNativeWorkflowNodeGraph(current.State.Definition, current.Bindings.JsonDomHashContext);
    const nodes = graph.get('nodes')?.asArray() ?? nullReference(), element = findNativeWorkflowNodeGraphElement(nodes, (reference ?? nullReference()).Id);
    const properties = element.get('properties')?.asObject();
    if (properties == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow element '${alias}' has no properties object.`);
    const [owner, name] = resolveNativeWorkflowNodeExpressionOwner(properties, path), html = (artifact ?? nullReference()).Html;
    owner.set(name, NativeJsonDomValue.create(html, nativeJsonDomTypes.string, undefined, current.Bindings.JsonDomHashContext));
    if (isNativeWorkflowTaskAssignmentExpressionPath(path, 'value') && owner.containsKey('title'))
        owner.set('title', NativeJsonDomValue.create(formatNativeWorkflowTaskAssignmentTitle(owner, html, bindings.RegexServices, bindings.RegexTimeoutMilliseconds), nativeJsonDomTypes.string, undefined, current.Bindings.JsonDomHashContext));
    const clone = (dictionary) => { nativeChildNotNull(dictionary, 'dictionary'); return new Map(dictionary); };
    const pending = clone(current.State.PendingExpressionArtifacts);
    pending.delete(runKey);
    const targets = clone(current.State.PendingExpressionTargets);
    targets.delete(runKey);
    const appliedBindings = clone(current.State.AppliedExpressionBindings);
    appliedBindings.set(bindingKey, runKey);
    nativeChildNotNull(current.State.RequiredExpressionTargets, 'source');
    const required = new Set(current.State.RequiredExpressionTargets);
    required.delete(bindingKey);
    const failures = clone(current.State.ExpressionDelegationFailures);
    failures.delete(bindingKey);
    const cacheRequests = clone(current.State.PendingExpressionCacheRequests), cache = clone(current.State.ExpressionCache);
    if (cacheRequests.has(runKey)) {
        const removed = cacheRequests.get(runKey);
        cacheRequests.delete(runKey);
        const request = removed ?? nullReference();
        const key = request.CacheKey;
        nativeChildNotNull(key, 'key');
        const entry = { ArtifactRunId: runKey, ContentHash: artifact.ContentHash, ExpressionMode: request.ExpressionMode, Html: artifact.Html };
        cache.set(key, entry);
    }
    const definition = bindings.SerializeDefaultNodeToElement(graph);
    await accessor.UpdateStateAsync(bindings.ContextType, context => context.State.With({ Definition: definition, PendingExpressionArtifacts: pending,
        PendingExpressionTargets: targets, AppliedExpressionBindings: appliedBindings, RequiredExpressionTargets: [...required].sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1),
        ExpressionDelegationFailures: failures, ExpressionCache: cache, PendingExpressionCacheRequests: cacheRequests,
        AppliedChildArtifacts: childArtifact === null ? context.State.AppliedChildArtifacts : NativeWorkflowNodeExpressionArtifactApplicator.WithAppliedArtifact(context.State.AppliedChildArtifacts, childArtifact) }), signal);
}
const htmlType = { name: 'String', is: (value) => typeof value === 'string',
    serialize: value => serializeNativeJson(value, { kind: 'string' }, 'context'), deserialize: json => deserializeNativeJson(json, { kind: 'string' }, 'context') };
/** Complete Source applicator. Parse/target/idempotency precede the actual async owner application, without a whole-business Apply callback. */
export class NativeWorkflowNodeExpressionArtifactApplicator extends NativeChildArtifactApplicatorBase {
    bindings;
    constructor(bindings) {
        super('WorkflowNodeAgent', 'workflow-expression-html', htmlType);
        this.bindings = bindings;
    }
    static WithAppliedArtifact(applied, artifact) {
        return this.AddApplied(applied, artifact);
    }
    async ApplyAsync(parent, artifact, expectedTargetKey, signal) {
        const html = this.Parse(artifact);
        if (isBuilderWhitespace(html))
            nativeExecutionStateError(`Expression Artifact '${artifact.RunId}' must contain non-empty HTML.`);
        const runKey = String(artifact.RunId);
        if (expectedTargetKey === null || isBuilderWhitespace(expectedTargetKey))
            nativeExecutionStateError(`Expression Artifact '${artifact.RunId}' has no delegated workflow-node target.`);
        const targetKey = trimBuilderWhitespace(expectedTargetKey);
        const context = parent.GetRequired(this.bindings.ContextType);
        if (NativeWorkflowNodeExpressionArtifactApplicator.IsAlreadyApplied(context.State.AppliedChildArtifacts, artifact))
            return [targetKey, false];
        const separator = targetKey.indexOf(':');
        if (separator <= 0 || separator === targetKey.length - 1)
            nativeExecutionStateError(`Expression Artifact '${artifact.RunId}' target '${targetKey}' must use 'alias:path'.`);
        await applyNativeWorkflowNodeValidatedExpressionArtifact(parent, this.bindings, targetKey.slice(0, separator), targetKey.slice(separator + 1), runKey, { ContentHash: artifact.ContentHash, Html: html }, artifact, signal);
        return [targetKey, true];
    }
}
