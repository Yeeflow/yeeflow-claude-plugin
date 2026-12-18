import { contentDigest } from '../contracts/content-digest.js';
import { requireFixedResource } from '../contracts/fixed-resources.js';
import { NativeBuilderResourceKind } from '../contracts/native-agent-resources.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { assertJson, deepFreeze, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { readNativeFormulaWorkflowFrame } from '../core/index.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { same } from './step-record.js';
import { NativeWorkflowNodeAgentContext, nativeWorkflowNodeAgentRequirementsType, nativeWorkflowNodeAgentStateType } from './native-workflow-node-context.js';
import { validateNativeWorkflowNodes } from './native-workflow-node-validation.js';
import { readCompleteWorkflowResources } from './workflow-resource-source.js';
import { ownedWorkflowNodeHosts, validatedWorkflowNodeMaterials } from './workflow-node-run-evidence.js';
const graphArtifactType = 'workflow-node-graph-definition';
const resultSchemaPath = 'agents/workflow-agent/node-agent/schemas/result.schema.json';
const deterministicBindings = new Set(['deterministic:direct-source', 'deterministic:task-outcome:Approved',
    'deterministic:task-outcome:Rejected', 'deterministic:task-outcome:Completed']);
export function assertOwnedNodeValidation(result) {
    const content = result.Content;
    const errors = content && typeof content === 'object' && 'errors' in content && Array.isArray(content.errors)
        ? content.errors.filter((error) => typeof error === 'string') : [];
    requireValue(result.Status === NativeToolExecutionStatus.Completed, 'WorkflowNodeValidationFailed', errors.length ? errors.join('; ') : 'ownedNodeRun');
}
export function createOwnedWorkflowNodeContextHost(reader, validation) {
    requireValue(typeof reader.readOwnedRun === 'function' && typeof reader.readOwnedDependency === 'function', 'WorkflowNodeContextHostUnavailable', 'ownedRunReader');
    const sourceHostIdentity = deepFreeze(structuredClone(reader.sourceHostIdentity));
    const read = async (identity, signal) => {
        const { material, resources } = await validateOwnedWorkflowNodeRun(reader, identity, sourceHostIdentity, validation, signal);
        const fixed = deepFreeze(material);
        validatedWorkflowNodeMaterials.set(fixed, resources);
        return fixed;
    };
    const host = Object.freeze({ sourceHostIdentity, capture: read,
        restore: (snapshot, signal) => read(snapshot.material.identity, signal) });
    ownedWorkflowNodeHosts.add(host);
    return host;
}
function decodeArtifact(task) {
    requireValue(task.Status === NativeTaskStatus.Completed && task.OutputDigest && task.OutputSchemaVersion, 'WorkflowNodeRunIncomplete', String(task.RunId));
    const raw = new NativeJsonElement(task.OutputDigest, { maxDepth: 224 });
    const runId = raw.getProperty('RunId').getRawText();
    const type = text(raw.getProperty('ArtifactType').getString(), 'ArtifactType');
    const schemaVersion = raw.getProperty('SchemaVersion').getString();
    const content = raw.getProperty('Content').getString();
    const hash = sha256(raw.getProperty('ContentHash').getString());
    requireValue(int64(runId) === String(task.RunId) && schemaVersion === task.OutputSchemaVersion
        && content !== null && contentDigest(content) === hash, 'WorkflowNodeArtifactInvalid', String(task.RunId));
    const dependencies = new Set([...raw.getProperty('DependencyRunIds').enumerateArray()].map(item => int64(item.getRawText())));
    return { content, hash, type, dependencies };
}
function snapshotCatalog(resources, agentAllowedScopes) {
    const kinds = {
        Prompt: NativeBuilderResourceKind.Prompt, Schema: NativeBuilderResourceKind.Schema, Sample: NativeBuilderResourceKind.Sample,
        Skill: NativeBuilderResourceKind.Skill, BestPractice: NativeBuilderResourceKind.BestPractice, Default: NativeBuilderResourceKind.Default,
        Timezone: NativeBuilderResourceKind.Timezone, Sdk: NativeBuilderResourceKind.Sdk,
    };
    const allowed = normalizedScopes(agentAllowedScopes);
    const documents = resources.map(resource => ({ RelativePath: resource.relativePath, Kind: kinds[resource.kind],
        Content: resource.content, ContentHash: resource.contentHash, MediaType: resource.relativePath.endsWith('.json') ? 'application/json' : 'text/plain' }));
    const visible = (path, requested) => scopeAllows(path, allowed) && scopeAllows(path, normalizedScopes(requested));
    return {
        async GetAsync(path, scopes, signal) {
            signal?.throwIfAborted();
            return visible(path, scopes) ? documents.find(document => document.RelativePath === path) ?? null : null;
        },
        async ListAsync(prefix, scopes, signal) {
            signal?.throwIfAborted();
            return documents.filter(document => (document.RelativePath === prefix || document.RelativePath.startsWith(prefix + '/')) && visible(document.RelativePath, scopes));
        },
        async SearchAsync() { throw new Error('Workflow node validation does not support resource search.'); },
    };
}
function delegationFailures(failures) {
    return Object.fromEntries([...(failures ?? [])].map(([target, failure]) => {
        requireValue(failure, 'WorkflowNodeArtifactInvalid', 'delegationFailures');
        return [target, { code: failure.Code ?? '', message: failure.Message ?? '', childRunId: failure.ChildRunId ?? '' }];
    }));
}
export function isOwnedWorkflowTask(task, identity) {
    return String(task.TenantId) === identity.tenantId && String(task.PlanId) === identity.planId
        && String(task.RunAsUserId) === identity.principalId;
}
export function assertOwnedWorkflowNodeContext(identity, task, parentTask, context) {
    requireValue(isOwnedWorkflowTask(task, identity) && String(task.RunId) === identity.nodeRunId && task.AgentType === 'WorkflowNodeAgent'
        && isOwnedWorkflowTask(parentTask, identity) && parentTask.AgentType === 'WorkflowAgent' && parentTask.RunId === task.ParentRunId
        && context instanceof NativeWorkflowNodeAgentContext && !context.Requirements.IsDesignerDraft && context.State.Initialized, 'WorkflowNodeContextIdentityMismatch', 'task/context');
    const execution = context.Execution;
    requireValue(execution.TenantId === task.TenantId && execution.PlanId === task.PlanId && execution.RunAsUserId === task.RunAsUserId
        && execution.RunId === task.RunId && execution.ParentRunId === task.ParentRunId, 'WorkflowNodeContextIdentityMismatch', 'context.execution');
    const frames = context.Requirements.ContextScope.Frames.filter(frame => frame.Kind === 'workflow');
    const original = frames.length === 1 && frames[0] ? readNativeFormulaWorkflowFrame(frames[0]) : null;
    requireValue(original && original.Id === identity.target.workflowId && original.Key === identity.target.key && original.WorkflowType === 2, 'WorkflowNodeContextIdentityMismatch', 'workflowFrame');
    const variables = JSON.parse(frames[0].Data.getProperty('Variables').getRawText());
    assertJson(variables);
    object(variables, 'variables');
    return { context, original, variables };
}
export async function readAppliedWorkflowNodeChildren(context, identity, readChild, signal) {
    const applied = context.State.AppliedChildArtifacts;
    requireValue(applied, 'WorkflowNodeArtifactInvalid', 'appliedChildArtifacts');
    const children = [];
    const childTypes = new Map();
    for (const [runId, hash] of applied) {
        const key = int64(runId);
        const child = await readChild(BigInt(key), signal);
        requireValue(child && isOwnedWorkflowTask(child, identity) && String(child.ParentRunId) === identity.nodeRunId && String(child.RunId) === key, 'WorkflowNodeContextIdentityMismatch', 'dependencyRun');
        const proof = decodeArtifact(child);
        requireValue(proof.hash === hash, 'WorkflowNodeArtifactInvalid', 'dependencyHash');
        childTypes.set(runId, child.AgentType + '/' + proof.type);
        children.push(child);
    }
    const formula = context.State.AppliedFormulaBindings, expression = context.State.AppliedExpressionBindings;
    requireValue(formula && [...formula.values()].every(runId => runId !== null
        && (childTypes.get(runId) === 'WorkflowFormulaAgent/workflow-formula-expression' || deterministicBindings.has(runId)))
        && expression && [...expression.values()].every(runId => runId !== null && childTypes.get(runId) === 'WorkflowExpressionAgent/workflow-expression-html'), 'WorkflowNodeArtifactInvalid', 'artifactBindings');
    requireValue(context.State.PendingFormulaTargets?.size === 0 && context.State.PendingExpressionTargets?.size === 0, 'WorkflowNodeRunIncomplete', 'pendingArtifactTargets');
    return children;
}
export async function openOwnedWorkflowNodeResources(run, signal) {
    const { resourceSnapshot } = run;
    const source = await readCompleteWorkflowResources(run.catalog, run.allowedScopes, signal);
    const nodeAgentBinding = source.builderBindings.find(binding => binding.agentType === 'WorkflowNodeAgent');
    const resultSchema = requireFixedResource(source.resources, resultSchemaPath, 'Schema');
    const originalDocuments = [...resourceSnapshot.Resources].sort((left, right) => left.RelativePath < right.RelativePath ? -1 : left.RelativePath > right.RelativePath ? 1 : 0);
    const originalSnapshotId = contentDigest(originalDocuments.map(document => document.RelativePath + '|' + document.ContentHash).join('\n'));
    const projected = await LocalResourceCatalog.prototype.resolveBuilderSnapshot.call(run.catalog, 'WorkflowNodeAgent', signal);
    requireValue(resourceSnapshot.AgentType === 'WorkflowNodeAgent' && resourceSnapshot.SnapshotId === nodeAgentBinding.snapshotId
        && resourceSnapshot.SnapshotId === originalSnapshotId && originalDocuments.every(document => contentDigest(document.Content) === document.ContentHash)
        && projected.snapshotId === nodeAgentBinding.snapshotId && projected.resultSchemaJson && resourceSnapshot.ResultSchemaJson
        && same(JSON.parse(resourceSnapshot.ResultSchemaJson), JSON.parse(projected.resultSchemaJson)), 'WorkflowNodeContextResourceMismatch', 'originalResourceSnapshot');
    return { source, nodeAgentBinding, resultSchema, catalog: snapshotCatalog(source.resources, nodeAgentBinding.allowedScopes) };
}
async function validateOwnedWorkflowNodeRun(reader, identity, sourceHostIdentity, services, signal) {
    signal?.throwIfAborted();
    const run = await reader.readOwnedRun(identity, signal);
    requireValue(run, 'WorkflowNodeRunUnavailable', identity.nodeRunId);
    const { task, parentTask } = run;
    const { context, original, variables } = assertOwnedWorkflowNodeContext(identity, task, parentTask, run.context);
    const artifact = decodeArtifact(task);
    requireValue(artifact.type === graphArtifactType && task.OutputSchemaVersion === '1.0' && context.State.Definition, 'WorkflowNodeArtifactInvalid', 'nodeGraph');
    const graph = object(JSON.parse(artifact.content), 'nodeGraph');
    requireValue(Array.isArray(graph.nodes) && same(graph, JSON.parse(context.State.Definition.getRawText())), 'WorkflowNodeContextDefinitionMismatch', 'nodeGraph');
    assertJson(graph.nodes);
    const children = await readAppliedWorkflowNodeChildren(context, identity, (runId, token) => reader.readOwnedDependency(identity, runId, token), signal);
    requireValue(children.every(child => artifact.dependencies.has(int64(String(child.RunId)))), 'WorkflowNodeArtifactInvalid', 'dependencyRunIds');
    const { source, nodeAgentBinding, resultSchema, catalog } = await openOwnedWorkflowNodeResources(run, signal);
    const validation = await validateNativeWorkflowNodes(catalog, context, services, signal);
    signal?.throwIfAborted();
    assertOwnedNodeValidation(validation);
    const proofText = JSON.stringify({ outputDigest: task.OutputDigest, taskVersion: String(task.Version), contextVersion: String(context.Version),
        requirementsHash: contentDigest(nativeWorkflowNodeAgentRequirementsType.serialize(context.Requirements)),
        stateHash: contentDigest(nativeWorkflowNodeAgentStateType.serialize(context.State)) });
    const material = {
        identity, sourceHostIdentity, resourceRelease: source.release, nodeAgentBinding, graph: { nodes: graph.nodes },
        context: { kind: 'WorkflowFinalizedValidationContext', mode: 'Finalized', resultSchema,
            workflow: { workflowType: 2, variables: variables, pages: original.Pages.map(page => ({ id: page.Id, type: page.Type })) },
            state: { aliasesById: Object.fromEntries([...(context.State.Elements ?? [])].flatMap(([alias, value]) => value?.Id ? [[value.Id, alias]] : [])),
                requiredNodeTypes: (context.Requirements.RequiredNodeTypes ?? []).map(value => text(value, 'requiredNodeTypes')),
                formulaFailures: delegationFailures(context.State.FormulaDelegationFailures), expressionFailures: delegationFailures(context.State.ExpressionDelegationFailures),
                pendingFormulaArtifacts: [], pendingExpressionArtifacts: [],
                pendingExpressionTargets: {}, requiredExpressionTargets: [] } },
        hostProof: { format: 'owned-workflow-node-output-digest-v1', encoding: 'base64', content: Buffer.from(proofText, 'utf8').toString('base64'), contentHash: contentDigest(proofText) },
    };
    return { material, resources: source.resources };
}
