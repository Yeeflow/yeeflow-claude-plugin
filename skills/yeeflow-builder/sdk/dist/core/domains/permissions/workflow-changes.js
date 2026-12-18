import { PermissionDataError, maxPermissionPrincipals, permissionArgument, permissionPrincipalKey, validateComponentPermissionTarget, validatePermissionConfiguration } from './rules.js';
import { PermissionBindingError } from './resource-changes.js';
import { sameComponentPermissionTarget } from './changes.js';
import { permissionBlank } from './text.js';
export function workflowPermissionGroupRefs(changes) {
    return [...new Set([...(changes.Submit?.Members ?? []), ...(changes.ViewApplication?.Members ?? [])]
            .filter(p => p?.Ref != null).map(p => p.Ref))];
}
export function mergeWorkflowPermissionChanges(current, changes) {
    return { ...current, Submit: changes.Submit ?? current.Submit, ViewApplication: changes.ViewApplication ?? current.ViewApplication };
}
export function validateWorkflowPermissionChanges(scope, changes) {
    if (changes.Submit == null && changes.ViewApplication == null)
        permissionArgument('Specify at least one workflow permission audience.');
    function physicalAudience(audience) {
        if (audience.Members == null || audience.Members.length > maxPermissionPrincipals)
            permissionArgument('A complete valid audience is required.');
        const refs = new Set();
        for (const p of audience.Members.filter(p => p?.Ref != null)) {
            const reference = p.Ref, numeric = reference.length <= 128 && /^[0-9]+$/.test(reference) && BigInt(reference) <= 9223372036854775807n;
            if (audience.Mode !== 'Selected' || p.Kind !== 'Group' || p.ID != null || p.GroupScope != null && p.GroupScope !== 'Application'
                || p.GroupApplication != null && (p.GroupApplication.AppID !== scope.AppID || p.GroupApplication.ListSetID !== scope.ListSetID)
                || permissionBlank(reference) || reference.length > 128 || numeric || refs.has(reference))
                permissionArgument('A Ref must identify a unique planned application group in a Selected audience, without an ID.');
            refs.add(reference);
        }
        const members = audience.Members.filter(p => p?.Ref == null);
        return { ...audience, Members: members, Mode: refs.size > 0 && members.length === 0 ? 'Unrestricted' : audience.Mode };
    }
    const configuration = mergeWorkflowPermissionChanges({ Type: 'WorkflowActions', Submit: { Mode: 'Unrestricted', Members: [] }, ViewApplication: { Mode: 'Unrestricted', Members: [] } }, changes);
    validatePermissionConfiguration({ Component: 'ApprovalForm', ...scope, ID: '1' }, { ...configuration, Submit: physicalAudience(configuration.Submit), ViewApplication: physicalAudience(configuration.ViewApplication) });
}
export function validateWorkflowPermissionGroupDependency(changes, isApplicationChild, dependencies) {
    if (workflowPermissionGroupRefs(changes).length > 0 && (!isApplicationChild || dependencies.filter(d => d.kind === 'app-user-groups-plan' && d.sameParent).length !== 1))
        permissionArgument('Workflow permission group references require an application user-groups dependency.');
}
export function bindWorkflowPermissionGroups(scope, changes, bindings) {
    validateWorkflowPermissionChanges(scope, changes);
    function bind(audience) {
        return { ...audience, Members: audience.Members.map(p => {
                if (p.Ref == null)
                    return p;
                const id = bindings.get(p.Ref);
                if (id === undefined)
                    throw new PermissionBindingError(`The given key '${p.Ref}' was not present in the dictionary.`);
                return { ...p, ID: id, Ref: null, GroupScope: 'Application', GroupApplication: scope };
            }) };
    }
    const resolved = { ...changes,
        ...(changes.Submit == null ? {} : { Submit: bind(changes.Submit) }),
        ...(changes.ViewApplication == null ? {} : { ViewApplication: bind(changes.ViewApplication) }) };
    validateWorkflowPermissionChanges(scope, resolved);
    return resolved;
}
export function workflowPermissionsMatchPrepared(changes, configuration) {
    function matches(requested, actual) {
        if (requested == null)
            return true;
        const physical = new Set(requested.Members.filter(p => p.Ref == null).map(permissionPrincipalKey));
        const remaining = actual.Members.filter(p => !physical.has(permissionPrincipalKey(p))), actualKeys = new Set(actual.Members.map(permissionPrincipalKey));
        return requested.Mode === actual.Mode && [...physical].every(k => actualKeys.has(k))
            && remaining.length === requested.Members.filter(p => p.Ref != null).length
            && remaining.every(p => p.Kind === 'Group' && p.GroupScope === 'Application');
    }
    return matches(changes.Submit, configuration.Submit) && matches(changes.ViewApplication, configuration.ViewApplication);
}
export function workflowPermissionsEquivalent(left, right) {
    function audience(a, b) {
        const x = new Set(a.Members.map(permissionPrincipalKey)), y = new Set(b.Members.map(permissionPrincipalKey));
        return a.Mode === b.Mode && x.size === y.size && [...x].every(k => y.has(k));
    }
    return audience(left.Submit, right.Submit) && audience(left.ViewApplication, right.ViewApplication);
}
/** Plan target resolution uses the exact Workflow key; the direct tool separately permits trimming. */
export function resolveWorkflowPermissionTarget(scope, workflowKey, metadata) {
    if (metadata == null)
        throw new PermissionBindingError('An existing approval Workflow was not found. New Workflow permissions are applied by the Engine after definition saving.');
    if (metadata.WorkflowType !== 2 || metadata.Key !== workflowKey || metadata.AppId !== scope.AppID || metadata.ListSetId !== scope.ListSetID)
        throw new PermissionDataError('The approval Workflow model does not match the current application.');
    const target = { Component: 'ApprovalForm', ...scope, ID: metadata.ProcessModelID };
    validateComponentPermissionTarget(target);
    return target;
}
export function validateWorkflowPermissionSnapshot(target, snapshot) {
    if (!sameComponentPermissionTarget(snapshot.Target, target) || snapshot.Configuration.Type !== 'WorkflowActions')
        throw new PermissionDataError('The permission response does not match the approval Workflow target.');
    validatePermissionConfiguration(target, snapshot.Configuration);
    return snapshot.Configuration;
}
