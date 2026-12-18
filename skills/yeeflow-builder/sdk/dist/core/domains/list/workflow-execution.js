import { assertJson, deepFreeze, exact, int64, requireValue, text } from '../../../contracts/values.js';
import { assertResourceReleaseIdentity, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { LIST_WORKFLOW_RESOURCE_PATHS } from './workflow-bundle.js';
export const LIST_WORKFLOW_STORE_PATHS = LIST_WORKFLOW_RESOURCE_PATHS;
export function listWorkflowLogicalTarget(target) {
    const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...logical } = target;
    return logical;
}
export function checkListWorkflowExecutionTarget(target, operation) {
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listId', 'objectId', 'listType', 'workflowId', 'key'], [], 'target');
    requireValue(target.kind === 'ListWorkflow' && ['Create', 'Update'].includes(operation) && [1, 16].includes(target.listType), 'BundleStoreOperationOutsideScope', 'target');
    text(target.workspaceId, 'workspaceId');
    text(target.key, 'key');
    for (const id of [target.applicationId, target.listId, target.objectId, target.workflowId])
        int64(id);
    requireValue(Number.isInteger(target.appId) && target.appId > 0 && target.appId <= 999, 'BundleStoreTargetMismatch', 'appId');
}
export function checkedListWorkflowExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'bundleInput');
    requireValue(input.objectKind === 'ListWorkflowBundle', 'BundleStoreOperationOutsideScope', 'objectKind');
    checkListWorkflowExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    requireValue(input.operation === 'Create' ? input.preparation.kind === 'Create'
        : ['LayoutRepair', 'TriggerTitleUpdate', 'DefinitionEdit'].includes(input.preparation.kind), 'BundleStorePreparationModeMismatch', 'preparation');
    requireValue(input.parentApp.category === 'Info' && input.parentApp.applicationId === input.target.applicationId
        && input.parentApp.workspaceId === input.target.workspaceId && input.parentApp.appId === input.target.appId
        && input.publication.parameters.appId === input.target.appId, 'BundleStoreParentMismatch', 'parentApp');
    assertResourceReleaseIdentity(input.resourceRelease);
    requireFixedResources(input.resources, LIST_WORKFLOW_STORE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : 'Sample']));
    requireValue(input.references.length === 0, 'BundleStoreResourceSetMismatch', 'references');
    requireValue(Array.isArray(input.allowedScopes) && new Set(input.allowedScopes).size === input.allowedScopes.length
        && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'BundleStoreScopeMismatch', 'allowedScopes');
    return deepFreeze(structuredClone(input));
}
