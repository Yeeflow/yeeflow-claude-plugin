import { prepareDataReportDraftDomain } from './draft.js';
import { validateDataReportParentDomain } from './parent.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { checkAppExecutionTarget } from '../app/execution.js';
import { validateOfflineDataReportCandidate } from './data-report.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkDataReportExecutionTarget(target, operation) {
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', 'reportId'], [], 'target');
    text(target.workspaceId, 'workspaceId');
    for (const id of [target.applicationId, target.listSetId, target.reportId])
        int64(id);
    requireValue(target.kind === 'DataReport' && operation === 'Update' && Number.isInteger(target.appId)
        && target.appId >= 1 && target.appId <= 999, 'DataReportExecutionTargetMismatch', 'target');
}
export function checkDataReportParentExecutionTarget(target, operation) {
    requireValue(['Create', 'Update'].includes(operation), 'DataReportExecutionTargetMismatch', 'operation');
    checkDataReportExecutionTarget(target, 'Update');
}
export function checkedDataReportExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'input');
    object(input.definition, 'definition');
    if (['DataReportParentCandidate', 'NativeDataReportDraftCandidate'].includes(input.definition.kind))
        checkDataReportParentExecutionTarget(input.target, input.operation);
    else
        checkDataReportExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    object(input.preparation, 'preparation');
    const parent = ['DataReportParentCandidate', 'NativeDataReportDraftCandidate'].includes(input.definition.kind);
    if (input.definition.kind === 'NativeDataReportDraftCandidate') {
        requireValue(same(prepareDataReportDraftDomain(input.definition.construction, input.resources), input.preparation) && same(input.definition.domain, input.preparation), 'DataReportDraftDomainMismatch', 'preparation');
    }
    else if (input.definition.kind === 'DataReportParentCandidate') {
        requireValue(input.definition.nativeSubmit === false && input.definition.formalIdentity === null && input.definition.saveSemantics === 'Unconfirmed'
            && same(input.definition.domain, input.preparation), 'DataReportParentCandidateMismatch', 'definition');
        validateDataReportParentDomain(input.definition.construction, input.preparation);
    }
    else
        validateOfflineDataReportCandidate(input.preparation);
    const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target } = input.target;
    requireValue(input.objectKind === 'DataReport' && input.operation === input.preparation.operation && input.operation === input.definition.operation
        && (parent || input.operation === 'Update' && input.definition.kind === 'NativeDataReportUpdateCandidate') && same(input.preparation.target, target)
        && same(input.definition.target, target) && same(input.resources, input.preparation.resources)
        && input.parentApp.category === 'Info' && input.parentApp.applicationId === target.applicationId
        && input.parentApp.workspaceId === input.target.workspaceId && input.parentApp.appId === input.target.appId
        && input.publication.parameters.appId === input.target.appId && input.preparation.source.appId === input.target.appId, 'DataReportExecutionBindingMismatch', 'input');
    requireValue(Array.isArray(input.references) && input.references.length === 0
        && same(input.changedPaths, input.preparation.diff.map(d => d.path)) && Array.isArray(input.allowedScopes)
        && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'DataReportExecutionScopeMismatch', 'references/paths/scopes');
    return deepFreeze(structuredClone(input));
}
