import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue } from '../../../contracts/values.js';
import { prepareAkAgentCreate, prepareAkAgentUpdate, validateAkAgentBaselineDefinition } from './agent-copilot.js';
import { checkAkAgentExecutionTarget } from './execution.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { diffViewPaths } from '../list/view-structure.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function prepareAkAgentNativeDomain(p, resources) {
    assertJson(p);
    object(p, 'construction');
    requireValue(p.kind === 'AkAgentSaveCreate' || p.kind === 'AkAgentSaveUpdate', 'AkAgentSaveConstructionInvalid', 'kind');
    if (p.kind === 'AkAgentSaveCreate')
        exact(p, ['kind', 'create', 'allocation', 'components', 'contract'], [], 'construction');
    else
        exact(p, ['kind', 'update', 'baselineRead', 'confirmedCreate'], ['baselineParent', 'activateQueryItems'], 'construction');
    const base = p.kind === 'AkAgentSaveCreate' ? prepareAkAgentCreate({ ...p.create, resources })
        : prepareAkAgentUpdate({ ...p.update, resources });
    requireValue(base.unresolvedDependencies.every(d => d === 'HistoricalBindingsNotRevalidated') && base.payloadRemoved.length === 0, 'AkAgentSaveReferencesUnresolved', 'dependencies');
    const definition = structuredClone(base.definition);
    if (p.kind === 'AkAgentSaveUpdate' && p.activateQueryItems !== undefined) {
        requireValue(p.activateQueryItems === true && definition.Status === 0 && definition.IsPublished === false
            && definition.Components.length === 1 && definition.Components[0].Type === 2 && definition.Components[0].SubType === 3, 'AkAgentActivationOutsideScope', 'activation');
        definition.Status = 1;
        definition.Components[0].Status = 1;
    }
    validateAkAgentBaselineDefinition(definition, base.agentKind);
    const changedPaths = base.operation === 'Create' ? [] : diffViewPaths(base.input.baseline.definition, definition);
    return deepFreeze({ base, definition, changedPaths });
}
export function checkedAkAgentNativeSaveInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'input');
    checkAkAgentExecutionTarget(input.target, input.operation, true);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.definition, 'definition');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    const d = input.definition, rebuilt = prepareAkAgentNativeDomain(d.construction, input.resources);
    const { kind, workspaceId: _workspace, ...target } = input.target;
    requireValue(d.kind === 'NativeAkAgentSaveCandidate' && d.agentKind === kind && input.objectKind === kind && input.operation === d.operation
        && rebuilt.base.operation === input.operation && rebuilt.base.agentKind === kind && same(rebuilt, d.domain) && same(rebuilt, input.preparation)
        && same(target, rebuilt.base.input.target) && same(target, d.target), 'AkAgentNativeExecutionMismatch', 'candidate');
    requireValue(input.parentApp.category === 'Info' && input.parentApp.applicationId === target.applicationId
        && input.parentApp.appId === target.appId && input.parentApp.workspaceId === input.target.workspaceId
        && input.publication.parameters.appId === target.appId, 'AkAgentNativeParentMismatch', 'parentApp');
    requireValue(Array.isArray(input.references) && input.references.length === 0 && same(input.changedPaths, rebuilt.changedPaths)
        && Array.isArray(input.allowedScopes) && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'AkAgentNativeScopeMismatch', 'scopes/paths');
    return deepFreeze(structuredClone(input));
}
