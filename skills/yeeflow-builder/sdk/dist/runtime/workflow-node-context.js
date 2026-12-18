import { normalizedScopes } from '../resources/index.js';
import { assertResourceReleaseIdentity } from '../contracts/fixed-resources.js';
import { createHash } from 'node:crypto';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { contentHash } from './content-hash.js';
import { createWorkflowDefinitionValidationContext, validateFinalizedApprovalDefinition } from '../core/index.js';
import { createStandaloneWorkflowNodeValidation } from './standalone-workflow-node-validation.js';
import { ownedWorkflowNodeHosts, validatedWorkflowNodeMaterials } from './workflow-node-run-evidence.js';
const retained = new WeakMap();
const validatedRuns = new WeakMap();
const json = (value) => { assertJson(value); return value; };
const same = (left, right) => canonicalJson(json(left)) === canonicalJson(json(right));
export function hasOwnedWorkflowNodeRunValidation(host) {
    return host !== undefined && ownedWorkflowNodeHosts.has(host);
}
export function workflowNodeRunValidation(capability, legacy) {
    const resources = capability && validatedRuns.get(capability);
    if (!capability || !resources)
        return legacy;
    const { graph, context } = required(capability).material;
    return {
        validateNodeArtifacts: (body, candidateContext, sources) => same(body.childshapes, graph.nodes)
            && same(candidateContext, context) && same(sources.resources, resources) ? [] : ['Original node run validation does not match the graph, context or resources.'],
        validateDelaySpecificTarget: node => graph.nodes.some(original => same(original, node)) ? [] : ['Delay node is not part of the validated node run.'],
    };
}
function checkedIdentity(identity) {
    exact(identity, ['environment', 'host', 'endpoint', 'connectionIdentity', 'tenantId', 'planId', 'nodeRunId', 'principalId', 'target'], [], 'nodeContextIdentity');
    requireValue(['uat', 'production'].includes(identity.environment) && ['codex', 'claude', 'workbuddy', 'product'].includes(identity.host), 'WorkflowNodeContextIdentityMismatch', 'host/environment');
    text(identity.endpoint, 'endpoint');
    text(identity.connectionIdentity, 'connectionIdentity');
    int64(identity.tenantId);
    int64(identity.planId);
    int64(identity.nodeRunId);
    int64(identity.principalId);
    const target = exact(identity.target, ['applicationId', 'workflowId', 'key', 'workflowType'], [], 'nodeContextTarget');
    int64(target.applicationId);
    int64(target.workflowId);
    text(target.key, 'target.key');
    requireValue(target.workflowType === 2, 'WorkflowNodeContextIdentityMismatch', 'workflowType');
}
function checkedSource(source) {
    const values = exact(source, ['hostId', 'runtimeIdentity', 'sourceIdentity'], [], 'sourceHostIdentity');
    for (const value of Object.values(values))
        text(value, 'sourceHostIdentity');
}
function service(value) {
    requireValue(value && typeof value.capture === 'function' && typeof value.restore === 'function', 'WorkflowNodeContextHostUnavailable', 'trustedHostService');
    return value;
}
function issue(material, identity, source, original) {
    assertJson(material);
    exact(material, ['identity', 'sourceHostIdentity', 'resourceRelease', 'nodeAgentBinding', 'context', 'graph', 'hostProof'], [], 'nodeContextMaterial');
    checkedIdentity(material.identity);
    checkedSource(material.sourceHostIdentity);
    assertResourceReleaseIdentity(material.resourceRelease);
    exact(material.nodeAgentBinding, ['agentType', 'sourcePath', 'sourceHash', 'snapshotId', 'allowedScopes'], [], 'nodeAgentBinding');
    requireValue(material.nodeAgentBinding.agentType === 'WorkflowNodeAgent'
        && material.nodeAgentBinding.sourcePath === 'agents/workflow-agent/node-agent/definition.json', 'WorkflowNodeContextResourceMismatch', 'nodeAgentBinding');
    sha256(material.nodeAgentBinding.sourceHash);
    sha256(material.nodeAgentBinding.snapshotId);
    normalizedScopes(material.nodeAgentBinding.allowedScopes);
    requireValue(same(material.identity, identity) && same(material.sourceHostIdentity, source), 'WorkflowNodeContextIdentityMismatch', 'material');
    const proof = exact(material.hostProof, ['format', 'encoding', 'content', 'contentHash'], [], 'hostProof');
    text(proof.format, 'hostProof.format');
    text(proof.content, 'hostProof.content');
    sha256(proof.contentHash);
    requireValue(proof.encoding === 'base64' && typeof proof.content === 'string', 'WorkflowNodeContextProofInvalid', 'hostProof.encoding');
    const bytes = Buffer.from(proof.content, 'base64');
    requireValue(bytes.toString('base64') === proof.content, 'WorkflowNodeContextProofInvalid', 'hostProof.content');
    // This content check detects corruption; the trusted host restore authenticates authority.
    requireValue(createHash('sha256').update(bytes).digest('hex') === proof.contentHash, 'WorkflowNodeContextProofInvalid', 'hostProof.contentHash');
    exact(material.graph, ['nodes'], [], 'nodeContextGraph');
    requireValue(Array.isArray(material.graph.nodes), 'WorkflowNodeContextInvalid', 'graph.nodes');
    const body = { kind: 'WorkflowNodeContextSnapshot', formatVersion: '1.0', material: structuredClone(material) };
    const snapshot = deepFreeze({ ...body, snapshotHash: contentHash(json(body)) });
    if (original)
        requireValue(same(snapshot, original), 'WorkflowNodeContextRestorationMismatch', 'snapshot');
    return retain(snapshot, validatedWorkflowNodeMaterials.get(material));
}
function retain(snapshot, resources) {
    const capability = Object.freeze({});
    retained.set(capability, snapshot);
    if (resources)
        validatedRuns.set(capability, resources);
    return capability;
}
/** Derive context from the definition and validate with the installed Node.js code.
 * A retained standalone snapshot is a comparison input. It never replaces validation. */
export function finalizeStandaloneWorkflowNodes(identity, body, source, emailExpressions = [], original, baseline) {
    const nodeAgentBinding = source.builderBindings.find(binding => binding.agentType === 'WorkflowNodeAgent');
    requireValue(nodeAgentBinding, 'WorkflowBuilderSnapshotRequired', 'WorkflowNodeAgent');
    requireValue(Array.isArray(emailExpressions), 'WorkflowExpressionArtifactInvalid', 'emailExpressions');
    for (const expression of emailExpressions) {
        exact(expression, ['nodeId', 'path', 'segments'], [], 'emailExpression');
        text(expression.nodeId, 'nodeId');
        text(expression.path, 'path');
        assertJson(expression.segments);
    }
    const context = createWorkflowDefinitionValidationContext(body, source);
    validateFinalizedApprovalDefinition(body, source, context, createStandaloneWorkflowNodeValidation(emailExpressions, baseline));
    const snapshot = { kind: 'StandaloneWorkflowNodeSnapshot', formatVersion: '1.0',
        material: { identity, resourceRelease: source.release, nodeAgentBinding, context,
            graph: { nodes: json(body.childshapes) },
            ...(emailExpressions.length ? { emailExpressions } : {}) } };
    const fixed = deepFreeze(structuredClone({ ...snapshot, snapshotHash: contentHash(json(snapshot)) }));
    requireValue(!original || same(original, fixed), 'WorkflowNodeContextRestorationMismatch', 'standaloneSnapshot');
    return retain(fixed, source.resources);
}
export async function captureWorkflowNodeContext(host, identity, signal) {
    signal?.throwIfAborted();
    const source = service(host), fixed = deepFreeze(structuredClone(identity));
    checkedIdentity(fixed);
    checkedSource(source.sourceHostIdentity);
    const hostIdentity = deepFreeze(structuredClone(source.sourceHostIdentity));
    const material = await source.capture(fixed, signal);
    signal?.throwIfAborted();
    return issue(material, fixed, hostIdentity);
}
export async function restoreWorkflowNodeContext(host, identity, snapshot, signal) {
    signal?.throwIfAborted();
    const source = service(host), fixed = deepFreeze(structuredClone({ identity, snapshot }));
    checkedIdentity(fixed.identity);
    checkedSource(source.sourceHostIdentity);
    exact(fixed.snapshot, ['kind', 'formatVersion', 'material', 'snapshotHash'], [], 'nodeContextSnapshot');
    requireValue(fixed.snapshot.kind === 'WorkflowNodeContextSnapshot' && fixed.snapshot.formatVersion === '1.0', 'WorkflowNodeContextInvalid', 'snapshot');
    sha256(fixed.snapshot.snapshotHash);
    requireValue(same(object(fixed.snapshot.material, 'snapshot.material').identity, fixed.identity), 'WorkflowNodeContextIdentityMismatch', 'snapshot.identity');
    const hostIdentity = deepFreeze(structuredClone(source.sourceHostIdentity));
    const material = await source.restore(fixed.snapshot, signal);
    signal?.throwIfAborted();
    return issue(material, fixed.identity, hostIdentity, fixed.snapshot);
}
function required(capability) {
    const value = capability && retained.get(capability);
    requireValue(value, 'WorkflowNodeContextCapabilityRequired', 'nodeContext');
    return value;
}
export function workflowNodeContextSnapshot(capability) {
    return deepFreeze(structuredClone(required(capability)));
}
export function workflowNodeFinalizedContext(capability) {
    return deepFreeze(structuredClone(required(capability).material.context));
}
export function assertWorkflowNodeContextDefinition(capability, target, nodes) {
    const snapshot = required(capability);
    requireValue(same(snapshot.material.identity.target, target) && same(snapshot.material.graph.nodes, nodes), 'WorkflowNodeContextDefinitionMismatch', 'target/graph');
}
export function assertWorkflowNodeContextResourceSource(capability, release, nodeAgentBinding) {
    const material = required(capability).material;
    requireValue(same(material.resourceRelease, release) && same(material.nodeAgentBinding, nodeAgentBinding), 'WorkflowNodeContextResourceMismatch', 'release/nodeAgentBinding');
}
