import { isAkAgentKind } from '../../../contracts/agent-copilot.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { validateOfflineAkAgentCandidate } from './agent-copilot.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkAkAgentExecutionTarget(target, operation, allowCreate = false) {
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', 'agentId'], [], 'target');
    text(target.workspaceId, 'workspaceId');
    const { kind, workspaceId: _workspace, ...domainTarget } = target;
    requireValue(isAkAgentKind(kind) && (operation === 'Update' || allowCreate && operation === 'Create'), 'AkAgentExecutionTargetMismatch', 'target');
    for (const id of [domainTarget.applicationId, domainTarget.listSetId, domainTarget.agentId])
        int64(id);
    requireValue(domainTarget.agentId !== domainTarget.applicationId, 'AkAgentExecutionTargetMismatch', 'target');
    // The full candidate rechecks canonical string IDs, type and numeric publication parameter.
    requireValue(target.applicationId === target.listSetId && typeof target.appId === 'number' && Number.isInteger(target.appId)
        && target.appId >= 1 && target.appId <= 999, 'AkAgentExecutionTargetMismatch', 'target');
}
export function checkedAkAgentExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'input');
    checkAkAgentExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    object(input.definition, 'definition');
    validateOfflineAkAgentCandidate(input.preparation);
    const { kind, workspaceId: _workspace, ...target } = input.target;
    requireValue(input.objectKind === kind && input.operation === 'Update' && input.preparation.operation === 'Update' && input.preparation.agentKind === kind
        && input.definition.kind === 'NativeAkAgentUpdateCandidate' && input.definition.agentKind === kind && same(input.preparation.input.target, target)
        && same(input.definition.target, target) && same(input.resources, input.preparation.input.resources)
        && input.parentApp.category === 'Info' && input.parentApp.applicationId === target.applicationId && input.parentApp.workspaceId === input.target.workspaceId
        && input.parentApp.appId === input.target.appId && input.publication.parameters.appId === input.target.appId, 'AkAgentExecutionBindingMismatch', 'input');
    requireValue(Array.isArray(input.references) && input.references.length === 0 && same(input.changedPaths, input.preparation.diff.map(d => d.path))
        && Array.isArray(input.allowedScopes) && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'AkAgentExecutionScopeMismatch', 'references/paths/scopes');
    return deepFreeze(structuredClone(input));
}
