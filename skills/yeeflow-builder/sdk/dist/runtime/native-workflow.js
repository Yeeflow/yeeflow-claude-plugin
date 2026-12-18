import { isNativeHost } from '../contracts/native-host.js';
import { validateResourceContents } from '../contracts/fixed-resources.js';
import { assertJson, deepFreeze, exact, object, requireValue, sha256 } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { prepareApprovalWorkflow, prepareApprovalWorkflowDefinition, prepareApprovalWorkflowUpdate, WORKFLOW_RESOURCE_PATHS, WorkflowFormulaValidator, evaluateWorkflowFormulaSubmission, initializeWorkflowDefinition, WORKFLOW_VARIABLE_SCHEMA } from '../core/index.js';
import { captureWorkflowNodeContext, restoreWorkflowNodeContext, workflowNodeContextSnapshot, workflowNodeFinalizedContext, assertWorkflowNodeContextDefinition, assertWorkflowNodeContextResourceSource, hasOwnedWorkflowNodeRunValidation, finalizeStandaloneWorkflowNodes, workflowNodeRunValidation } from './workflow-node-context.js';
import { parseMcpBody } from '../adapters/index.js';
import pins from '../contracts/native-workflow.generated.js';
import { contentHash } from './protocol.js';
import { checkConnection, same } from './step-record.js';
import { captureAppPluginPublication } from './cli-release.js';
import { editApprovalVariables, encodeApprovalDraftEdit, prepareNativeApprovalCreate, prepareNativeApprovalRename, readNativeApprovalBaseline, validateNativeApprovalDefinition, workflowNativeFactsHash } from './workflow-native-codec.js';
deepFreeze(pins);
import { workflowPrincipalFromCurrentUser, workflowPrincipalFromReads, validateStandaloneWorkflowListMappings } from './workflow-native-reads.js';
import { normalizeApprovalDraft } from './workflow-draft-normalization.js';
import { layoutStandaloneApprovalWorkflow } from './standalone-workflow-layout.js';
import { readCompleteWorkflowResources, readStandaloneApprovalWorkflowResources, readWorkflowFormulaResources } from './workflow-resource-source.js';
import { requireFixedResource } from '../contracts/fixed-resources.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
// Property-only edits (for example, changing assignees) preserve the designer's layout.
function graphLayoutInputs(nodes) {
    return nodes.map(({ id, stencil, source, target, children, bodyRef, position, vertices, size }) => [id, stencil.id, source ?? null, target ?? null, bodyRef ?? null, position ?? null,
        vertices ?? null, size ?? null, graphLayoutInputs(children ?? [])]);
}
/** No Boolean, Task or requested/preallocated ID is promoted to a Workflow identity. */
export function analyzeWorkflowSaveResponse(response) {
    const body = object(parseMcpBody(response), 'response');
    assertJson(body);
    requireValue(typeof body.Status === 'number' && Number.isInteger(body.Status), 'InvalidWorkflowResponseStatus', 'Status');
    return deepFreeze({ status: body.Status === 0 ? 'Unknown' : 'Failed', callAcknowledged: body.Status === 0, actualStatus: body.Status,
        receipt: body.Receipt ?? null, partialReceipts: Array.isArray(body.PartialReceipts) ? body.PartialReceipts : [], rawResponse: structuredClone(body),
        formalIdentity: null, autoReplay: false });
}
function permittedScopes(allowedScopes, signal) {
    signal?.throwIfAborted();
    requireValue(Array.isArray(allowedScopes), 'WorkflowAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze([...allowedScopes]), normalized = normalizedScopes(fixed);
    for (const path of WORKFLOW_RESOURCE_PATHS)
        requireValue(scopeAllows(path, normalized), 'ResourceScopeDenied', path);
    return fixed;
}
/** The real caller's scopes and signal are honored before every Catalog hit, including cached hits. */
export async function workflowResources(resourceCatalog, allowedScopes, signal) {
    return (await workflowResourceSource(resourceCatalog, allowedScopes, signal)).resources;
}
export async function initializeCurrentWorkflowDefinition(catalog, allowedScopes, input, signal) {
    requireValue(Array.isArray(allowedScopes), 'WorkflowAllowedScopesRequired', 'allowedScopes');
    const fixed = deepFreeze(structuredClone(input)), scopes = [...allowedScopes];
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const { relativePath, content, contentHash, kind } = await authority.read(WORKFLOW_VARIABLE_SCHEMA, scopes, signal);
    return initializeWorkflowDefinition(fixed, [{ relativePath, content, contentHash, kind }]);
}
export async function evaluateCurrentWorkflowFormula(catalog, allowedScopes, expressionJson, frames, state, signal) {
    const { resources } = await readWorkflowFormulaResources(catalog, allowedScopes, signal);
    const schema = (path) => requireFixedResource(resources, path, 'Schema');
    const validator = new WorkflowFormulaValidator({
        resultSchema: schema('agents/workflow-agent/formula-agent/schemas/result.schema.json'),
        catalog: schema('schemas/workflow/formula/schema.json'), functionIndex: schema('schemas/workflow/function/index.json'),
        functionSchemas: resources.filter(resource => /^schemas\/workflow\/function\/[^/]+\/schema\.json$/.test(resource.relativePath))
    });
    signal?.throwIfAborted();
    return evaluateWorkflowFormulaSubmission(expressionJson, validator, frames, state);
}
async function workflowResourceSource(resourceCatalog, allowedScopes, signal) {
    return readCompleteWorkflowResources(resourceCatalog, permittedScopes(allowedScopes, signal), signal);
}
/** Preparation and observation over finalized Type 2 pages and nodes. */
export class NativeWorkflowAdapter {
    connection;
    publication;
    dependencies;
    standaloneCreate;
    snapshotContexts = new WeakMap();
    preparationContexts = new WeakMap();
    constructor(connection, pluginRelease, dependencies = {}) {
        checkConnection(connection);
        requireValue(isNativeHost(connection.host) && connection.environment === 'uat' && connection.endpoint === pins.endpoint, 'WorkflowAdapterBindingMismatch', 'connection');
        this.connection = deepFreeze(structuredClone(connection));
        this.dependencies = Object.freeze({ ...dependencies });
        if (pluginRelease?.appEnvironment) {
            this.publication = captureAppPluginPublication(pluginRelease);
            requireValue(this.publication.environment === connection.environment && this.publication.endpoint === connection.endpoint
                && this.publication.host === connection.host, 'WorkflowPublicationBindingMismatch', 'publication/connection');
        }
        this.standaloneCreate = Boolean(this.publication && pluginRelease?.capabilities.workflowStandaloneCreate === true);
        Object.defineProperty(this, 'connection', { writable: false, configurable: false });
        Object.defineProperty(this, 'publication', { value: this.publication, enumerable: true, writable: false, configurable: false });
    }
    capabilities() {
        const nodeContextHostInstalled = !!this.dependencies.nodeContexts && typeof this.dependencies.nodeContexts.capture === 'function'
            && typeof this.dependencies.nodeContexts.restore === 'function';
        const nodeArtifactValidatorInstalled = hasOwnedWorkflowNodeRunValidation(this.dependencies.nodeContexts)
            || typeof this.dependencies.finalizedValidation?.validateNodeArtifacts === 'function';
        const completeCreate = { nodeContextHostInstalled, nodeArtifactValidatorInstalled,
            dependenciesInstalled: this.standaloneCreate || nodeContextHostInstalled && nodeArtifactValidatorInstalled,
            bundledNodeRunProducer: false, requiresOriginalOwnedNodeRun: !this.standaloneCreate,
            ...(this.standaloneCreate ? { standaloneNodeValidation: true } : {}),
            blockers: this.standaloneCreate ? [] : [...(nodeContextHostInstalled ? [] : ['WorkflowNodeContextHostUnavailable']),
                ...(nodeArtifactValidatorInstalled ? [] : ['NodeArtifacts.FormulaExpressionAndNestedProperties'])] };
        return deepFreeze({ object: 'workflow.approval', workflowType: 2, prepareCreate: true, offlineRenameUpdate: true, completeCreate,
            nativeSubmit: false, nativeBaselineRead: false, strictIdentityConfirmed: false, automaticReadback: false, automaticReplay: false,
            publication: false, runtimeProven: false, saveSemantics: pins.saveSemantics,
            nativeCodec: 'Type2OriginalPagesSaveOnly', nativePreparation: this.publication !== undefined,
            capabilityScope: 'PreparationOnly', directSubmitBlockers: ['WorkflowIdentityReceiptUnconfirmed'],
            nativeBlockers: completeCreate.blockers });
    }
    requirePublication() {
        requireValue(this.publication, 'WorkflowPublicationRequired', 'verifiedPluginRelease/appEnvironment');
        return this.publication;
    }
    async prepareNativeCreateContext(resourceCatalog, reads, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication();
        exact(input, ['workflow', 'nativeIds'], ['nodeContextRef', 'nodeSource', 'emailExpressions'], 'input');
        const fixed = deepFreeze(structuredClone(input));
        requireValue(fixed.nodeSource === undefined && fixed.emailExpressions === undefined
            || fixed.nodeSource === 'Standalone' && fixed.nodeContextRef === undefined, 'WorkflowNodeSourceInvalid', 'nodeSource/nodeContextRef/emailExpressions');
        const snapshot = await this.prepareCreateSnapshot(resourceCatalog, reads, fixed.workflow, scopes, signal, fixed.nodeContextRef, fixed.nodeSource === 'Standalone'
            ? (fixed.emailExpressions === undefined ? {} : { emailExpressions: fixed.emailExpressions })
            : undefined);
        const capability = this.snapshotContexts.get(snapshot);
        const candidate = prepareNativeApprovalCreate(snapshot.candidate, snapshot.principal, publication, fixed.nativeIds, signal, workflowNodeRunValidation(capability, this.dependencies.finalizedValidation));
        return this.nativeContext({ operation: 'Create', snapshot, nativeIds: fixed.nativeIds }, candidate, capability);
    }
    async prepareDraftDefinitionEdit(resourceCatalog, input, allowedScopes, signal) {
        const { candidate, changedPaths, source, snapshot, baselineReadHash } = await this.prepareDraftEditContext(resourceCatalog, input, allowedScopes, signal);
        return deepFreeze({ kind: 'ApprovalDraftDefinitionEdit', operation: 'Update', target: candidate.target,
            changedPaths, definition: candidate.definition, request: candidate.request, requestHash: candidate.requestHash, baselineReadHash,
            resourceRelease: source.release, originalNodeSnapshotHash: snapshot.snapshotHash, nativeSubmit: false });
    }
    async prepareDraftEditContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication();
        assertJson(input);
        exact(input, ['target', 'baselineRead', 'principalRead'], ['forms', 'nodeContextRef', 'nodes', 'listFieldAdditions', 'variables', 'emailExpressions'], 'input');
        const fixed = deepFreeze(structuredClone(input)), result = object(parseMcpBody(fixed.baselineRead), 'baselineRead');
        requireValue(fixed.baselineRead.isError !== true && result.Status === 0, 'WorkflowNativeBaselineUnconfirmed', 'baselineRead');
        const baseline = object(result.Data, 'baseline');
        assertJson(baseline);
        const principal = workflowPrincipalFromCurrentUser(fixed.principalRead);
        requireValue(fixed.emailExpressions === undefined || !fixed.nodeContextRef, 'WorkflowNodeSourceInvalid', 'nodeContextRef/emailExpressions');
        const reuseGraph = fixed.nodes === undefined && fixed.nodeContextRef === undefined
            && (fixed.variables !== undefined || fixed.forms !== undefined || fixed.listFieldAdditions !== undefined);
        requireValue(reuseGraph || (fixed.nodes !== undefined) !== (fixed.nodeContextRef !== undefined), 'WorkflowDraftGraphRequired', 'nodes/nodeContextRef');
        if (fixed.nodes !== undefined)
            requireValue(Array.isArray(fixed.nodes), 'InvalidWorkflowNodes', 'nodes');
        const source = await (fixed.nodes || reuseGraph ? readStandaloneApprovalWorkflowResources : workflowResourceSource)(resourceCatalog, scopes, signal);
        const original = fixed.nodes || reuseGraph ? readNativeApprovalBaseline(baseline, fixed.target, publication, signal).definition : undefined;
        let definition, emailExpressions;
        if (original) {
            const normalized = normalizeApprovalDraft(fixed.nodes ?? original.childshapes, source.resources, fixed.emailExpressions);
            const { childshapes } = normalized;
            emailExpressions = normalized.emailExpressions;
            definition = { ...original, variables: editApprovalVariables(original.variables, fixed.variables, fixed.listFieldAdditions),
                childshapes, pageurls: fixed.forms ?? original.pageurls };
            if (!reuseGraph && !same(graphLayoutInputs(original.childshapes), graphLayoutInputs(childshapes)))
                definition = await layoutStandaloneApprovalWorkflow(definition, source.resources, signal);
        }
        const capability = definition ? finalizeStandaloneWorkflowNodes(this.standaloneIdentity(fixed.target, principal), definition, source, emailExpressions, undefined, original)
            : await captureWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity(fixed.nodeContextRef, fixed.target, principal), signal);
        const snapshot = workflowNodeContextSnapshot(capability);
        const childshapes = snapshot.material.graph.nodes;
        this.bindNodeContext(capability, fixed.target, childshapes, source);
        const encoded = encodeApprovalDraftEdit(baseline, fixed.target, publication, childshapes, fixed.forms, signal, fixed.listFieldAdditions, fixed.variables);
        validateNativeApprovalDefinition(encoded.candidate.definition, fixed.target, principal, { resources: source.resources,
            finalizedContext: workflowNodeFinalizedContext(capability) }, publication, signal, workflowNodeRunValidation(capability, this.dependencies.finalizedValidation));
        return deepFreeze({ ...encoded, principal, source, snapshot, baselineReadHash: contentHash(fixed.baselineRead) });
    }
    async prepareNativeRenameContext(resourceCatalog, input, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication();
        exact(input, ['target', 'baseline', 'name', 'principal'], [], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const source = await workflowResourceSource(resourceCatalog, scopes, signal);
        const candidate = prepareNativeApprovalRename(fixed.baseline, fixed.name, fixed.target, publication, signal);
        return this.nativeContext({ operation: 'Rename', ...fixed, ...source }, candidate);
    }
    nativeContext(source, candidate, capability) {
        const material = { kind: 'WorkflowNativePreparationContext', formatVersion: '1.0', connection: this.connection,
            publication: this.requirePublication(), factsHash: workflowNativeFactsHash, source, candidate };
        const context = deepFreeze(structuredClone({ ...material, contextHash: contentHash(material) }));
        if (capability)
            this.preparationContexts.set(context, capability);
        return context;
    }
    nodeContextForPreparation(context) {
        const capability = this.preparationContexts.get(context);
        requireValue(context.source.operation !== 'Create' || !context.source.snapshot.nodeContextSnapshot || capability, 'WorkflowNodeContextCapabilityRequired', 'preparation');
        return capability;
    }
    async restoreNativeContext(resourceCatalog, context, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), publication = this.requirePublication(), fixed = deepFreeze(structuredClone(context));
        assertJson(fixed);
        exact(fixed, ['kind', 'formatVersion', 'connection', 'publication', 'factsHash', 'source', 'candidate', 'contextHash'], [], 'context');
        const { contextHash, ...material } = fixed;
        requireValue(fixed.kind === 'WorkflowNativePreparationContext' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.publication, publication) && fixed.factsHash === workflowNativeFactsHash
            && sha256(contextHash) === contentHash(material), 'WorkflowNativeContextMismatch', 'context');
        const source = fixed.source;
        let candidate;
        let capability;
        if (source.operation === 'Create') {
            exact(source, ['operation', 'snapshot', 'nativeIds'], [], 'source');
            const restored = await this.restorePreparation(resourceCatalog, source.snapshot, scopes, signal);
            capability = this.snapshotContexts.get(restored);
            candidate = prepareNativeApprovalCreate(restored.candidate, restored.principal, publication, source.nativeIds, signal, workflowNodeRunValidation(capability, this.dependencies.finalizedValidation));
        }
        else {
            requireValue(source.operation === 'Rename', 'WorkflowNativeContextMismatch', 'source/operation');
            exact(source, ['operation', 'target', 'baseline', 'name', 'principal', 'resources', 'release', 'builderBindings'], [], 'source');
            const current = await workflowResourceSource(resourceCatalog, scopes, signal);
            requireValue(same(source.release, current.release) && same(source.resources, current.resources)
                && same(source.builderBindings, current.builderBindings), 'WorkflowSnapshotMismatch', 'resources/builderBindings');
            candidate = prepareNativeApprovalRename(source.baseline, source.name, source.target, publication, signal);
        }
        requireValue(same(candidate, fixed.candidate), 'WorkflowNativeCandidateMismatch', 'candidate');
        signal?.throwIfAborted();
        if (capability)
            this.preparationContexts.set(fixed, capability);
        return fixed;
    }
    /** Definition-only preparation. No artifact authorization, native envelope, or save capability. */
    async prepareCreate(resourceCatalog, reads, input, allowedScopes, signal) {
        exact(input, ['target', 'name', 'definitionJson'], ['description'], 'input');
        const fixed = deepFreeze(structuredClone(input));
        const principal = workflowPrincipalFromReads(deepFreeze(structuredClone(reads)), fixed.target);
        const { resources } = await workflowResourceSource(resourceCatalog, allowedScopes, signal);
        return prepareApprovalWorkflowDefinition({ ...fixed, principal, resources });
    }
    async prepareCreateSnapshot(resourceCatalog, reads, input, allowedScopes, signal, nodeContextRef, standalone) {
        const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(input));
        const fixedReads = deepFreeze(structuredClone(reads)), actor = workflowPrincipalFromReads(fixedReads, fixed.target);
        requireValue(fixed.finalizedContext === undefined, 'WorkflowNodeContextCapabilityRequired', 'generated.finalizedContext');
        requireValue(fixed.definitionJson, 'WorkflowDefinitionRequired', 'definitionJson');
        if (standalone)
            requireValue(this.standaloneCreate && !nodeContextRef, 'WorkflowStandaloneCreateUnavailable', 'release/nodeSource');
        else
            requireValue(nodeContextRef, 'WorkflowDependencyIncomplete', 'WorkflowNodeAgent.originalRun');
        const source = await this.preparationStage('read', async () => {
            const deadline = AbortSignal.timeout(60_000);
            const readSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
            try {
                return await (standalone ? readStandaloneApprovalWorkflowResources : workflowResourceSource)(resourceCatalog, scopes, readSignal);
            }
            catch (error) {
                signal?.throwIfAborted();
                requireValue(!deadline.aborted, 'WorkflowResourceReadTimedOut', 'resources');
                throw error;
            }
        });
        const definitionJson = standalone
            ? await this.preparationStage('build', () => layoutStandaloneApprovalWorkflow(fixed.definitionJson, source.resources, signal))
            : fixed.definitionJson;
        return this.preparationStage('validate', async () => {
            const capability = standalone
                ? finalizeStandaloneWorkflowNodes(this.standaloneIdentity(fixed.target, actor), definitionJson, source, standalone.emailExpressions)
                : await captureWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity(nodeContextRef, fixed.target, actor), signal);
            if (standalone)
                validateStandaloneWorkflowListMappings(definitionJson, fixedReads.listMetadata ?? []);
            this.bindNodeContext(capability, fixed.target, definitionJson.childshapes, source);
            const candidate = prepareApprovalWorkflow({ ...fixed, definitionJson, principal: actor, resources: source.resources,
                finalizedContext: workflowNodeFinalizedContext(capability) }, workflowNodeRunValidation(capability, this.dependencies.finalizedValidation));
            signal?.throwIfAborted();
            return this.snapshot(candidate, actor, source, capability);
        });
    }
    async preparationStage(phase, work) {
        const observe = this.dependencies.observePreparation;
        await observe?.(phase, 'Started');
        const started = performance.now();
        let status = 'Failed';
        try {
            const result = await work();
            status = 'Finished';
            return result;
        }
        finally {
            await observe?.(phase, status, performance.now() - started);
        }
    }
    async prepareOfflineUpdate(resourceCatalog, target, baseline, actor, allowedScopes, signal) {
        return (await this.prepareOfflineUpdateSnapshot(resourceCatalog, target, baseline, actor, allowedScopes, signal)).candidate;
    }
    async prepareOfflineUpdateSnapshot(resourceCatalog, target, baseline, actor, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone({ target, baseline, actor }));
        const source = await workflowResourceSource(resourceCatalog, scopes, signal);
        const candidate = prepareApprovalWorkflowUpdate(fixed.target, fixed.baseline, fixed.actor, source);
        signal?.throwIfAborted();
        return this.snapshot(candidate, fixed.actor, source);
    }
    snapshot(candidate, principal, source, capability) {
        const material = { kind: 'WorkflowPreparationSnapshot', formatVersion: '1.0', connection: this.connection, principal,
            release: source.release, candidate, builderBindings: source.builderBindings,
            ...(capability ? { nodeContextSnapshot: workflowNodeContextSnapshot(capability) } : {}) };
        const snapshot = deepFreeze(structuredClone({ ...material, snapshotHash: contentHash(material) }));
        if (capability)
            this.snapshotContexts.set(snapshot, capability);
        return snapshot;
    }
    /** Explicit restart/review: verify the original release without replacing captured content with new disk data. */
    async restorePreparation(resourceCatalog, snapshot, allowedScopes, signal) {
        const scopes = permittedScopes(allowedScopes, signal), fixed = deepFreeze(structuredClone(snapshot));
        assertJson(fixed);
        exact(fixed, ['kind', 'formatVersion', 'connection', 'principal', 'release', 'candidate', 'snapshotHash', 'builderBindings'], ['nodeContextSnapshot'], 'snapshot');
        const { snapshotHash, ...material } = fixed;
        requireValue(fixed.kind === 'WorkflowPreparationSnapshot' && fixed.formatVersion === '1.0' && same(fixed.connection, this.connection)
            && same(fixed.release, resourceCatalog.lock)
            && sha256(snapshotHash) === contentHash(material), 'WorkflowSnapshotMismatch', 'snapshot');
        const readSource = fixed.nodeContextSnapshot?.kind === 'StandaloneWorkflowNodeSnapshot'
            ? readStandaloneApprovalWorkflowResources : workflowResourceSource;
        const current = await readSource(resourceCatalog, scopes, signal);
        requireValue(same(fixed.candidate.resources, current.resources) && same(fixed.builderBindings ?? null, current.builderBindings ?? null), 'WorkflowSnapshotMismatch', 'resources/builderBindings');
        let capability;
        if (fixed.candidate.operation === 'Create') {
            requireValue(fixed.nodeContextSnapshot, 'WorkflowNodeContextCapabilityRequired', 'snapshot.nodeContextSnapshot');
            capability = await this.restoreNodeContext(fixed.nodeContextSnapshot, fixed.principal, fixed.candidate.target, current, signal, fixed.candidate.definition.definitionJson);
        }
        else
            requireValue(fixed.nodeContextSnapshot === undefined, 'WorkflowNodeContextOutsideCompleteCreate', 'snapshot.nodeContextSnapshot');
        this.validateCandidate(fixed.candidate, fixed.principal, scopes, signal, capability);
        if (capability)
            this.snapshotContexts.set(fixed, capability);
        signal?.throwIfAborted();
        return fixed;
    }
    validateCandidate(prepared, actor, allowedScopes, signal, capability) {
        permittedScopes(allowedScopes, signal);
        assertJson(prepared);
        exact(prepared, ['kind', 'operation', 'target', 'definition', 'diff', 'resources'], ['baseline', 'createName', 'createDefinition', 'createDescription', 'constructionMode', 'finalizedContext'], 'prepared');
        requireValue(['Create', 'Update'].includes(prepared.operation) && (prepared.operation === 'Update' ? prepared.baseline !== undefined : prepared.baseline === undefined), 'InvalidWorkflowCandidate', 'operation/baseline');
        requireValue(prepared.kind === 'WorkflowCandidate', 'InvalidWorkflowCandidate', 'kind');
        requireValue(prepared.operation === 'Create' || prepared.createName === undefined, 'InvalidWorkflowCandidate', 'createName');
        validateResourceContents(prepared.resources);
        const complete = prepared.operation === 'Create';
        requireValue(complete ? prepared.constructionMode === 'CompleteFinalized' : prepared.constructionMode === undefined, 'InvalidWorkflowCandidate', 'constructionMode');
        if (complete) {
            requireValue(capability, 'WorkflowNodeContextCapabilityRequired', 'candidate');
            const nodes = prepared.definition.definitionJson.childshapes;
            assertJson(nodes);
            assertWorkflowNodeContextDefinition(capability, prepared.target, nodes);
            requireValue(same(prepared.finalizedContext, workflowNodeFinalizedContext(capability)), 'WorkflowNodeContextDefinitionMismatch', 'finalizedContext');
        }
        else
            requireValue(prepared.finalizedContext === undefined, 'WorkflowNodeContextOutsideCompleteCreate', 'candidate');
        const expected = prepared.operation === 'Update'
            ? prepareApprovalWorkflowUpdate(prepared.target, prepared.baseline, actor, prepared)
            : prepareApprovalWorkflow({ target: prepared.target, ...(prepared.createName === undefined ? {} : { name: prepared.createName }), principal: actor, resources: prepared.resources,
                ...(prepared.finalizedContext === undefined ? {} : { finalizedContext: prepared.finalizedContext }),
                ...(prepared.createDescription === undefined ? {} : { description: prepared.createDescription }),
                ...(prepared.createDefinition ? { definitionJson: prepared.createDefinition } : {}) }, workflowNodeRunValidation(capability, this.dependencies.finalizedValidation));
        requireValue(same(prepared.definition, expected.definition) && same(prepared.diff, expected.diff), 'WorkflowCandidateDiffMismatch', 'diff');
        signal?.throwIfAborted();
    }
    nodeIdentity(ref, target, principal) {
        exact(ref, ['tenantId', 'planId', 'nodeRunId'], [], 'nodeContextRef');
        requireValue(isNativeHost(this.connection.host), 'WorkflowNodeContextIdentityMismatch', 'host');
        return { ...this.connection, ...ref, principalId: principal.id, target };
    }
    bindNodeContext(capability, target, nodes, source) {
        assertJson(nodes);
        requireValue(Array.isArray(nodes), 'InvalidWorkflowNodes', 'nodes');
        const binding = source.builderBindings?.find(value => value.agentType === 'WorkflowNodeAgent');
        requireValue(binding, 'WorkflowBuilderSnapshotRequired', 'WorkflowNodeAgent');
        assertWorkflowNodeContextDefinition(capability, target, nodes);
        assertWorkflowNodeContextResourceSource(capability, source.release, binding);
    }
    standaloneIdentity(target, principal) {
        const { host } = this.connection;
        requireValue(this.standaloneCreate && isNativeHost(host), 'WorkflowStandaloneCreateUnavailable', 'release');
        return { ...this.connection, host, principalId: principal.id, target };
    }
    async restoreNodeContext(snapshot, principal, target, source, signal, body, editBaseline) {
        if (snapshot.kind === 'StandaloneWorkflowNodeSnapshot') {
            signal?.throwIfAborted();
            requireValue(body, 'WorkflowDefinitionRequired', 'definitionJson');
            return finalizeStandaloneWorkflowNodes(this.standaloneIdentity(target, principal), body, source, snapshot.material.emailExpressions, snapshot, editBaseline && readNativeApprovalBaseline(editBaseline, target, this.requirePublication(), signal).definition);
        }
        const { tenantId, planId, nodeRunId } = snapshot.material.identity;
        const capability = await restoreWorkflowNodeContext(this.dependencies.nodeContexts, this.nodeIdentity({ tenantId, planId, nodeRunId }, target, principal), snapshot, signal);
        this.bindNodeContext(capability, target, snapshot.material.graph.nodes, source);
        return capability;
    }
    /** Fail before exposing any action or transport arguments. No local Run is unlocked or fabricated. */
    submitHandoff() { requireValue(false, 'WorkflowSaveContractUnconfirmed', 'formalIdentityReceipt/WorkflowStoreDispatch'); }
    /** Local native read fixtures do not satisfy the original Create identity/Store dependency. */
    prepareUpdateFromNativeBaseline() { requireValue(false, 'WorkflowNativeBaselineUnconfirmed', 'CreateIdentity/WorkflowStoreReceipt'); }
}
export const workflowContractHash = sha256(pins.contractHash);
