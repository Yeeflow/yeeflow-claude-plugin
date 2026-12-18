import { assertResourceReleaseIdentity, validateResourceContents } from '../../../contracts/fixed-resources.js';
import { checkScheduledWorkflowTarget, scheduledDraftContractHash, validateScheduledWorkflowResources, validateScheduledWorkflowConstructionResources, validateScheduledWorkflowDraftResources } from '../scheduled-workflow/scheduled-workflow.js';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../../../contracts/values.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { contentDigest } from '../../content-digest.js';
import { checkApprovalWorkflowTarget } from './workflow.js';
import { normalizedScopes, scopeAllows } from '../../../contracts/resource-scope.js';
import { WORKFLOW_BUILDER_PHASES } from '../../../contracts/workflow.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkWorkflowExecutionTarget(target, operation) {
    object(target, 'target');
    if (target.workflowType === 3) {
        exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'workflowId', 'key', 'workflowType'], [], 'target');
        const { kind, workspaceId, appId, ...logical } = target;
        checkScheduledWorkflowTarget(logical);
        text(workspaceId, 'workspaceId');
        requireValue(kind === 'Workflow' && ['Create', 'Update'].includes(operation) && Number.isInteger(appId) && appId >= 1 && appId <= 999, 'ScheduledTargetMismatch', 'target');
        return;
    }
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'workflowId', 'key', 'workflowType'], [], 'target');
    requireValue(['Create', 'Update'].includes(operation) && target.kind === 'Workflow' && target.workflowType === 2, 'WorkflowOperationOutsideScope', 'target');
    text(target.workspaceId, 'workspaceId');
    const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...logical } = target;
    checkApprovalWorkflowTarget(logical);
    requireValue(Number.isInteger(target.appId) && target.appId > 0 && target.appId <= 999, 'WorkflowTargetMismatch', 'target');
}
/** Protocol checks stay pure; the original Hard Validators and native Codec run again at fix/restore. */
function checkedApprovalExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], ['nativeSaveContractHash', 'builderBindings', 'nodeContextSnapshot'], 'workflowInput');
    if (input.nativeSaveContractHash !== undefined)
        sha256(input.nativeSaveContractHash);
    requireValue(input.objectKind === 'Workflow', 'WorkflowOperationOutsideScope', 'objectKind');
    checkWorkflowExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    requireValue(input.parentApp.category === 'Info' && input.parentApp.applicationId === input.target.applicationId
        && input.parentApp.workspaceId === input.target.workspaceId && input.parentApp.appId === input.target.appId
        && input.publication.parameters.appId === input.target.appId, 'WorkflowParentMismatch', 'parentApp');
    assertResourceReleaseIdentity(input.resourceRelease);
    validateCompleteApprovalExecutionResources(input);
    const editing = input.preparation.kind === 'ApprovalDraftEdit';
    if (editing)
        requireValue(input.operation === 'Update' && input.nativeSaveContractHash !== undefined && input.definition.operation === 'DraftEdit', 'WorkflowDraftEditBindingRequired', 'preparation');
    requireValue(Array.isArray(input.references) && input.references.length === 0
        && (editing ? input.changedPaths.length > 0 && same(input.changedPaths, ['/childshapes', '/pageurls', '/variables/basic', '/variables/listref', '/variables/filter', '/variables/tempVars'].filter(path => input.changedPaths.includes(path)))
            : same(input.changedPaths, input.operation === 'Create' ? ['/definition'] : ['/Name'])), 'WorkflowCandidateMismatch', 'paths/references');
    requireValue(Array.isArray(input.allowedScopes) && new Set(input.allowedScopes).size === input.allowedScopes.length
        && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'WorkflowScopeMismatch', 'allowedScopes');
    return deepFreeze(structuredClone(input));
}
/** Contents are rechecked against the retained Catalog at fix/restore; these bindings identify its original native phases. */
function validateCompleteApprovalExecutionResources(input) {
    validateResourceContents(input.resources);
    const bindings = input.builderBindings;
    requireValue(Array.isArray(bindings) && bindings.length === 3, 'WorkflowBuilderSnapshotRequired', 'builderBindings');
    if (input.operation === 'Create' || input.preparation.kind === 'ApprovalDraftEdit') {
        const snapshot = input.nodeContextSnapshot;
        requireValue(snapshot, 'WorkflowNodeContextCapabilityRequired', 'nodeContextSnapshot');
        exact(snapshot, ['kind', 'formatVersion', 'material', 'snapshotHash'], [], 'nodeContextSnapshot');
        requireValue((snapshot.kind === 'WorkflowNodeContextSnapshot'
            || snapshot.kind === 'StandaloneWorkflowNodeSnapshot') && snapshot.formatVersion === '1.0'
            && same(snapshot.material.resourceRelease, input.resourceRelease)
            && same(snapshot.material.nodeAgentBinding, bindings.find(binding => binding.agentType === 'WorkflowNodeAgent')), 'WorkflowNodeContextResourceMismatch', 'nodeContextSnapshot');
        const { snapshotHash, ...body } = snapshot;
        assertJson(body);
        requireValue(sha256(snapshotHash) === contentDigest(canonicalJson(body)), 'WorkflowNodeContextInvalid', 'snapshotHash');
    }
    else
        requireValue(input.nodeContextSnapshot === undefined, 'WorkflowNodeContextOutsideCompleteCreate', 'nodeContextSnapshot');
    for (const { agentType, sourcePath } of WORKFLOW_BUILDER_PHASES) {
        const matches = bindings.filter(binding => binding.agentType === agentType);
        requireValue(matches.length === 1, 'WorkflowAgentBindingMismatch', agentType);
        const binding = matches[0];
        exact(binding, ['agentType', 'sourcePath', 'sourceHash', 'snapshotId', 'allowedScopes'], [], 'builderBinding');
        requireValue(binding.sourcePath === sourcePath, 'WorkflowAgentBindingMismatch', agentType);
        sha256(binding.sourceHash);
        sha256(binding.snapshotId);
        normalizedScopes(binding.allowedScopes);
    }
    const scopes = normalizedScopes(input.allowedScopes);
    for (const phase of WORKFLOW_BUILDER_PHASES)
        for (const path of phase.paths) {
            const resources = input.resources.filter(resource => resource.relativePath === path || resource.relativePath.startsWith(path + '/'));
            requireValue(resources.length > 0, 'MissingRequiredResource', path);
            const binding = bindings.find(binding => binding.agentType === phase.agentType);
            const agentScopes = normalizedScopes(binding.allowedScopes);
            for (const resource of resources) {
                requireValue(scopeAllows(resource.relativePath, scopes), 'ResourceScopeDenied', resource.relativePath);
                requireValue(scopeAllows(resource.relativePath, agentScopes), 'WorkflowAgentResourceScopeDenied', resource.relativePath);
            }
        }
}
/** Type3 is a separate finite input; approval definitions and old Runs retain their original checks. */
export function isScheduledWorkflowExecutionInput(input) {
    object(input, 'input');
    object(input.target, 'target');
    return input.target.workflowType === 3;
}
function checkedScheduledExecutionInput(input) {
    assertResourceReleaseIdentity(input.resourceRelease);
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication', 'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], ['scheduledDraftContractHash', 'allocation', 'confirmedCreate', 'baselineRead'], 'scheduledInput');
    checkWorkflowExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    object(input.definition, 'definition');
    object(input.preparation, 'preparation');
    requireValue(input.objectKind === 'Workflow' && input.parentApp.category === 'Info'
        && input.parentApp.applicationId === input.target.applicationId && input.parentApp.workspaceId === input.target.workspaceId
        && input.parentApp.appId === input.target.appId && input.publication.parameters.appId === input.target.appId, 'ScheduledParentMismatch', 'parentApp');
    if ('scheduledDraftContractHash' in input) {
        requireValue(input.scheduledDraftContractHash === scheduledDraftContractHash, 'ScheduledDraftContractMismatch', 'draftContract');
        validateScheduledWorkflowDraftResources(input.resources);
        const created = input.preparation.kind === 'ScheduledCreate';
        const editing = input.preparation.kind === 'ScheduledDraftEdit';
        const existing = editing && 'changes' in input.preparation;
        exact(input.preparation, editing ? ['kind', existing ? 'changes' : 'settings'] : ['kind', 'source', ...(created ? ['reads'] : [])], [], 'preparation');
        requireValue((created || editing || input.preparation.kind === 'ScheduledCarrierRename') && input.operation === (created ? 'Create' : 'Update')
            && input.definition.kind === 'NativeScheduledDraftCandidate' && input.definition.operation === (created ? 'Create' : editing ? 'DraftEdit' : 'Rename')
            && input.definition.nativeSubmit === true && input.definition.saveSemantics === 'CompletedScheduledDraftSaveAndPreservedRequest'
            && input.definition.draftContractHash === input.scheduledDraftContractHash, 'ScheduledDraftPreparationMismatch', 'definition');
        requireValue(created ? !!input.allocation && !input.confirmedCreate && input.baselineRead === undefined
            : !input.allocation && (existing ? !input.confirmedCreate : !!input.confirmedCreate) && input.baselineRead !== undefined, 'ScheduledDraftIdentitySourceRequired', 'identity');
        requireValue(input.references.length === 0 && (existing ? input.changedPaths.length > 0 : same(input.changedPaths, created ? ['/definition'] : editing ? ['/Settings'] : ['/Name']))
            && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0)
            && new Set(input.allowedScopes).size === input.allowedScopes.length, 'ScheduledCandidateMismatch', 'paths/scopes');
        return deepFreeze(structuredClone(input));
    }
    requireValue(!('allocation' in input) && !('confirmedCreate' in input) && !('baselineRead' in input), 'ScheduledDraftIdentityOutsideContract', 'identity');
    if (input.preparation.kind !== 'ScheduledRename') {
        const created = input.preparation.kind === 'ScheduledCreate';
        exact(input.preparation, ['kind', 'source', ...(created ? ['reads'] : [])], [], 'preparation');
        requireValue((created || input.preparation.kind === 'ScheduledCarrierRename') && input.operation === (created ? 'Create' : 'Update')
            && input.definition.kind === 'NativeScheduledConstructionCandidate' && input.definition.operation === (created ? 'Create' : 'Rename'), 'ScheduledPreparationMismatch', 'kind/operation');
        validateScheduledWorkflowConstructionResources(input.resources);
        requireValue(Array.isArray(input.references) && input.references.length === 0 && same(input.changedPaths, created ? ['/definition'] : ['/Name'])
            && Array.isArray(input.allowedScopes) && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'ScheduledCandidateMismatch', 'references/paths/scopes');
        return deepFreeze(structuredClone(input));
    }
    requireValue(input.operation === 'Update', 'ScheduledPreparationMismatch', 'operation');
    validateScheduledWorkflowResources(input.resources);
    requireValue(Array.isArray(input.references) && input.references.length === 0 && same(input.changedPaths, ['/Name'])
        && Array.isArray(input.allowedScopes) && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'ScheduledCandidateMismatch', 'references/paths/scopes');
    exact(input.preparation, ['kind', 'baseline', 'name'], [], 'preparation');
    requireValue(input.preparation.kind === 'ScheduledRename' && input.definition.kind === 'NativeScheduledRenameCandidate', 'ScheduledPreparationMismatch', 'kind');
    return deepFreeze(structuredClone(input));
}
export function checkedWorkflowExecutionInput(input) {
    return isScheduledWorkflowExecutionInput(input) ? checkedScheduledExecutionInput(input) : checkedApprovalExecutionInput(input);
}
