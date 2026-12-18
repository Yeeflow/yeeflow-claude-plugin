import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { checkAppExecutionTarget } from '../app/execution.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function checkFormReportExecutionTarget(target, operation) {
    requireValue(operation === 'Update', 'ReportExecutionTargetMismatch', 'operation');
    checkRealSourceFormReportExecutionTarget(target, operation);
}
export function checkRealSourceFormReportExecutionTarget(target, operation) {
    exact(target, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', 'reportId'], [], 'target');
    text(target.workspaceId, 'workspaceId');
    for (const id of [target.applicationId, target.listSetId, target.reportId])
        int64(id);
    requireValue(target.kind === 'FormReport' && ['Create', 'Update'].includes(operation) && Number.isInteger(target.appId)
        && target.appId >= 1 && target.appId <= 999, 'ReportExecutionTargetMismatch', 'target');
}
export function checkedFormReportExecutionInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication',
        'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], input.definition?.kind === 'NativeFormReportDraftCandidate' ? ['formReportDraftContractHash'] : [], 'input');
    if (['NativeRealSourceFormReportCandidate', 'NativeFormReportDraftCandidate'].includes(input.definition.kind))
        checkRealSourceFormReportExecutionTarget(input.target, input.operation);
    else
        checkFormReportExecutionTarget(input.target, input.operation);
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    object(input.publication, 'publication');
    object(input.publication.parameters, 'parameters');
    object(input.definition, 'definition');
    object(input.preparation, 'preparation');
    const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target } = input.target;
    const draft = input.definition.kind === 'NativeFormReportDraftCandidate', real = input.definition.kind === 'NativeRealSourceFormReportCandidate';
    const paths = draft ? (input.operation === 'Create' ? ['/FormReport'] : input.preparation.kind === 'FormReportStatusRepair' ? ['/List/Status'] : ['/Model/Name', '/List/Title']) : input.definition.kind === 'NativeRealSourceFormReportCandidate' ? input.definition.domain.diff.map(d => d.path) : input.preparation.diff.map(d => d.path);
    if (draft) {
        const d = input;
        requireValue(d.operation === d.definition.operation && (d.operation === 'Create' ? d.preparation.kind === 'FormReportDraftCreate' : ['FormReportDraftRename', 'FormReportStatusRepair'].includes(d.preparation.kind)), 'ReportDraftExecutionMismatch', 'preparation');
    }
    else if (real) {
        const r = input;
        requireValue(r.operation === r.definition.operation && r.preparation.kind === (r.operation === 'Create' ? 'RealSourceCreate' : 'RealSourceUpdate'), 'ReportRealExecutionMismatch', 'operation/preparation');
    }
    else {
        const offline = input;
        requireValue(offline.operation === 'Update' && offline.preparation.operation === 'Update'
            && offline.definition.kind === 'NativeFormReportUpdateCandidate' && same(offline.preparation.target, target)
            && same(offline.resources, offline.preparation.resources), 'ReportExecutionBindingMismatch', 'offline');
    }
    requireValue(input.objectKind === 'FormReport' && same(input.definition.target, target)
        && input.parentApp.category === 'Info' && input.parentApp.applicationId === target.applicationId
        && input.parentApp.workspaceId === input.target.workspaceId && input.parentApp.appId === input.target.appId
        && input.publication.parameters.appId === input.target.appId, 'ReportExecutionBindingMismatch', 'input');
    requireValue(Array.isArray(input.references) && input.references.length === 0
        && same(input.changedPaths, paths) && Array.isArray(input.allowedScopes)
        && input.allowedScopes.length > 0 && input.allowedScopes.every(s => typeof s === 'string' && s.trim().length > 0), 'ReportExecutionScopeMismatch', 'references/paths/scopes');
    return deepFreeze(structuredClone(input));
}
