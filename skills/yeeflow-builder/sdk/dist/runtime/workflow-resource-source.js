import { WORKFLOW_BUILDER_PHASES } from '../contracts/workflow.js';
import { validateResourceContents } from '../contracts/fixed-resources.js';
import { deepFreeze, requireValue, sha256 } from '../contracts/values.js';
import { contentDigest } from '../contracts/content-digest.js';
import { catalogKind, normalizedScopes, scopeAllows } from '../resources/index.js';
import { openCurrentResourceAuthority } from './current-resource-authority.js';
import { LocalResourceCatalog } from './resource-catalog.js';
import { same } from './step-record.js';
/** Named Provider preloads and scoped Catalog reads remain separate; neither creates a business Run. */
export async function readCompleteWorkflowResources(catalog, allowedScopes, signal) {
    return readCompleteNativePhaseResources(catalog, allowedScopes, WORKFLOW_BUILDER_PHASES, signal);
}
export async function readStandaloneApprovalWorkflowResources(catalog, allowedScopes, signal) {
    const [workflow, formula, expression] = await Promise.all([
        readCompleteWorkflowResources(catalog, allowedScopes, signal),
        readWorkflowFormulaResources(catalog, allowedScopes, signal),
        readCompleteWorkflowExpressionResources(catalog, signal)
    ]);
    const resources = new Map();
    for (const source of [workflow, formula, expression]) {
        requireValue(same(source.release, workflow.release), 'MixedResourceRelease', 'workflow');
        for (const resource of source.resources) {
            const previous = resources.get(resource.relativePath);
            requireValue(!previous || same(previous, resource), 'MixedResourceRelease', resource.relativePath);
            resources.set(resource.relativePath, resource);
        }
    }
    return deepFreeze({ ...workflow, resources: [...resources.values()] });
}
/** Expression's five native Provider preloads are declaration-bound, independently of searchable caller scopes. */
export async function readCompleteWorkflowExpressionResources(catalog, signal) {
    return readCompleteNativePhaseResources(catalog, [], [{ agentType: 'WorkflowExpressionAgent', paths: [] }], signal);
}
async function readCompleteNativePhaseResources(catalog, allowedScopes, phases, signal) {
    requireValue(catalog instanceof LocalResourceCatalog, 'VerifiedResourceCatalogRequired', 'catalog');
    const authority = await openCurrentResourceAuthority(catalog, signal);
    const { release, manifest } = authority, scopes = deepFreeze([...allowedScopes]);
    const unchanged = () => {
        signal?.throwIfAborted();
        requireValue(catalog.lock === release, 'MixedResourceRelease', 'catalog');
    };
    unchanged();
    const resolutions = [];
    for (const phase of phases) {
        const resolution = await LocalResourceCatalog.prototype.resolveInstruction.call(catalog, phase.agentType, signal);
        unchanged();
        const declaration = manifest.agents.find(agent => agent.agentType === phase.agentType);
        const file = manifest.files.find(file => file.path === declaration?.path);
        requireValue(declaration && file && resolution.agentType === phase.agentType
            && resolution.binding?.source.relativePath === declaration.path && resolution.binding.source.contentHash === file.sha256
            && same(resolution.allowedScopes, declaration.allowedResourceScopes), 'WorkflowAgentBindingMismatch', phase.agentType);
        const preloads = file.references.filter(reference => reference.relation === 'preload').map(reference => reference.path);
        requireValue(same(resolution.preloads.map(preload => preload.relativePath).sort(), preloads.sort()), 'WorkflowAgentBindingMismatch', phase.agentType + '/preloads');
        for (const preload of resolution.preloads)
            requireValue(manifest.files.some(file => file.path === preload.relativePath && file.sha256 === preload.contentHash), 'WorkflowAgentBindingMismatch', preload.relativePath);
        resolutions.push(resolution);
    }
    for (const child of phases.slice(1))
        requireValue(resolutions[0].binding.children.includes(child.agentType), 'WorkflowAgentBindingMismatch', child.agentType);
    // Check every on-demand path against both existing authorities before reading any business document or preload body.
    const pathsByPhase = phases.map((phase, index) => {
        const agentScopes = normalizedScopes(resolutions[index].allowedScopes), callerScopes = normalizedScopes(scopes);
        return [...new Set(phase.paths.flatMap(path => {
                const files = manifest.files.filter(file => (file.path === path || file.path.startsWith(path + '/'))
                    && catalogKind(file.path) && (!file.path.startsWith('schemas/') || file.path.endsWith('.json')));
                requireValue(files.length > 0, 'MissingRequiredResource', path);
                for (const file of files) {
                    requireValue(scopeAllows(file.path, agentScopes), 'WorkflowAgentResourceScopeDenied', file.path);
                    requireValue(scopeAllows(file.path, callerScopes), 'ResourceScopeDenied', file.path);
                }
                return files.map(file => file.path);
            }))];
    });
    const resources = new Map(), builderBindings = [];
    const add = (resource) => {
        const previous = resources.get(resource.relativePath);
        requireValue(!previous || same(previous, resource), 'MixedResourceRelease', resource.relativePath);
        resources.set(resource.relativePath, resource);
    };
    for (const [index, phase] of phases.entries()) {
        const resolution = resolutions[index], snapshot = await LocalResourceCatalog.prototype.resolveBuilderSnapshot.call(catalog, phase.agentType, signal);
        unchanged();
        requireValue(snapshot.agentType === phase.agentType, 'WorkflowAgentBindingMismatch', phase.agentType);
        sha256(snapshot.snapshotId);
        // The native Provider removes a UTF-8 BOM. Bind both that normalized content and its original release bytes.
        const snapshotResources = snapshot.resources.map(document => ({ relativePath: document.relativePath, kind: document.kind,
            content: document.content, contentHash: document.contentHash }));
        validateResourceContents(snapshotResources);
        for (const document of snapshotResources) {
            const file = manifest.files.find(file => file.path === document.relativePath);
            requireValue(file && (file.sha256 === document.contentHash || file.sha256 === contentDigest('\ufeff' + document.content)), 'WorkflowAgentSnapshotMismatch', document.relativePath);
        }
        requireValue(snapshot.snapshotId === contentDigest(snapshotResources.map(document => document.relativePath + '|' + document.contentHash).join('\n')), 'WorkflowAgentSnapshotMismatch', phase.agentType);
        const resultSchema = manifest.agents.find(agent => agent.agentType === phase.agentType)?.modelSchemas.find(schema => schema.role === 'result');
        const paths = new Set([...resolution.preloads.map(preload => preload.relativePath), ...(resultSchema ? [resultSchema.sourcePath] : [])]);
        for (const path of paths) {
            const document = snapshot.resources.find(resource => resource.relativePath === path);
            requireValue(document, 'MissingFixedResource', path);
            add({ relativePath: document.relativePath, kind: document.kind, content: document.content, contentHash: document.contentHash });
        }
        builderBindings.push({ agentType: phase.agentType, sourcePath: resolution.binding.source.relativePath,
            sourceHash: sha256(resolution.binding.source.contentHash), snapshotId: sha256(snapshot.snapshotId), allowedScopes: resolution.allowedScopes });
        for (const path of pathsByPhase[index]) {
            const { relativePath, kind, contentHash, content } = await authority.read(path, resolution.allowedScopes, signal);
            add({ relativePath, kind, contentHash, content });
        }
        unchanged();
    }
    const result = [...resources.values()].sort((a, b) => a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0);
    validateResourceContents(result);
    unchanged();
    return deepFreeze({ release, resources: result, builderBindings });
}
export function readWorkflowFormulaResources(catalog, allowedScopes, signal) {
    return readCompleteNativePhaseResources(catalog, allowedScopes, [{ agentType: 'WorkflowFormulaAgent', paths: ['schemas/workflow/function'] }], signal);
}
