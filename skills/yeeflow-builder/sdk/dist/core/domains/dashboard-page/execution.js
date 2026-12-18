import { checkedDashboardNativeSaveInput } from './native-save.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { validateOfflineDashboardCandidate } from './dashboard-page.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkDashboardExecutionTarget(target, operation, nativeSave = false) {
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', 'pageId'], [], 'target');
    text(target.workspaceId, 'workspaceId');
    for (const id of [target.applicationId, target.listSetId, target.pageId])
        int64(id);
    requireValue(target.kind === 'Dashboard' && (operation === 'Update' || nativeSave && operation === 'Create') && Number.isInteger(target.appId)
        && target.appId >= 1 && target.appId <= 999, 'DashboardExecutionTargetMismatch', 'target');
}
/** Complete domain candidate and envelope checks; fix/restore reruns the Dashboard Hard Validator and complete finite parent Codec. */
export function checkedDashboardExecutionInput(value) {
    assertJson(value);
    object(value, 'input');
    object(value.definition, 'definition');
    if (value.definition.kind === 'NativeDashboardSaveCandidate')
        return checkedDashboardNativeSaveInput(value);
    const input = value;
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'input');
    checkDashboardExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    object(input.definition, 'definition');
    object(input.preparation, 'preparation');
    validateOfflineDashboardCandidate(input.preparation);
    const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target } = input.target;
    requireValue(input.objectKind === 'Dashboard' && input.operation === 'Update' && input.preparation.operation === 'Update'
        && input.definition.kind === 'NativeDashboardUpdateCandidate' && same(input.preparation.target, target)
        && same(input.definition.target, target) && same(input.resources, input.preparation.resources)
        && input.parentApp.category === 'Info' && input.parentApp.applicationId === target.applicationId
        && input.parentApp.workspaceId === input.target.workspaceId && input.parentApp.appId === input.target.appId
        && input.publication.parameters.appId === input.target.appId && (input.preparation.source === null || input.preparation.source.appId === input.target.appId), 'DashboardExecutionBindingMismatch', 'input');
    requireValue(Array.isArray(input.references) && input.references.length === 0
        && same(input.changedPaths, input.preparation.diff.map(d => d.path)) && Array.isArray(input.allowedScopes)
        && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'DashboardExecutionScopeMismatch', 'references/paths/scopes');
    return deepFreeze(structuredClone(input));
}
