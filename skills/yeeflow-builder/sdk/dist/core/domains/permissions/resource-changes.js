import { maxPermissionPrincipals, permissionArgument, permissionPrincipalKey, validatePermissionConfiguration } from './rules.js';
import { permissionBlank } from './text.js';
export class PermissionBindingError extends Error {
    name = 'KeyNotFoundException';
}
export function resourcePermissionComponent(kind) {
    switch (kind) {
        case 'dashboard-plan': return 'Dashboard';
        case 'datareport-plan': return 'DataReport';
        case 'formreport-plan': return 'FormReport';
        default: return permissionArgument('Component permissions belong to Dashboard, Data Report or Form Report plans.');
    }
}
function principals(changes) { return [...(changes.DirectGrants ?? []).filter(g => g != null).map(g => g.Principal), ...changes.Export?.Members ?? []]; }
export function resourcePermissionGroupRefs(changes) { return [...new Set(principals(changes).filter(p => p?.Ref != null).map(p => p.Ref))]; }
export function mergeResourcePermissionChanges(current, changes) {
    switch (current.Type) {
        case 'LayoutRoles': return { ...current, IsRestricted: changes.IsRestricted ?? current.IsRestricted, DirectGrants: changes.IsRestricted === false ? [] : changes.DirectGrants ?? current.DirectGrants };
        case 'ReportRoles': return { ...current, BreakInherit: changes.BreakInherit ?? ((changes.DirectGrants?.length ?? 0) > 0 ? true : current.BreakInherit), DirectGrants: changes.BreakInherit === false ? [] : changes.DirectGrants ?? current.DirectGrants, Export: changes.Export ?? current.Export };
        default: return permissionArgument('Unsupported component permission configuration.');
    }
}
export function validateResourcePermissionChanges(kind, scope, changes) {
    const component = resourcePermissionComponent(kind), dashboard = component === 'Dashboard';
    if (dashboard ? changes.BreakInherit != null || changes.Export != null || changes.IsRestricted == null && changes.DirectGrants == null : changes.IsRestricted != null || changes.BreakInherit == null && changes.DirectGrants == null && changes.Export == null)
        permissionArgument('Supply only permission changes supported by this component.');
    if ((dashboard ? changes.IsRestricted === true : changes.BreakInherit === true) && changes.DirectGrants == null)
        permissionArgument('Provide complete DirectGrants when enabling independent or restricted access.');
    if (changes.DirectGrants?.some(g => g == null || g.Principal == null) || changes.Export != null && changes.Export.Members == null || changes.Export?.Members.some(p => p == null))
        permissionArgument('Complete valid permission memberships are required.');
    function checkRefs(values, active) {
        const refs = new Set();
        for (const p of values.filter(p => p.Ref != null)) {
            const reference = p.Ref, numeric = reference.length <= 128 && /^[0-9]+$/.test(reference) && BigInt(reference) <= 9223372036854775807n;
            if (!active || p.Kind !== 'Group' || p.ID != null || p.GroupScope != null && p.GroupScope !== 'Application' || p.GroupApplication != null && (p.GroupApplication.AppID !== scope.AppID || p.GroupApplication.ListSetID !== scope.ListSetID) || permissionBlank(reference) || reference.length > 128 || numeric || refs.has(reference))
                permissionArgument('Ref must identify a unique planned application group, without an ID.');
            refs.add(reference);
        }
    }
    checkRefs((changes.DirectGrants ?? []).map(g => g.Principal), dashboard ? changes.IsRestricted !== false : changes.BreakInherit !== false);
    checkRefs(changes.Export?.Members ?? [], changes.Export?.Mode === 'Selected');
    if ((changes.DirectGrants?.length ?? 0) > maxPermissionPrincipals || (changes.Export?.Members.length ?? 0) > maxPermissionPrincipals || changes.DirectGrants?.some(g => g.Principal.Ref != null && (dashboard ? g.Role !== 'Read' : !['Read', 'Manage'].includes(g.Role))))
        permissionArgument('Invalid permission roles or membership size.');
    const physical = { ...changes, ...(changes.DirectGrants == null ? {} : { DirectGrants: changes.DirectGrants.filter(g => g.Principal.Ref == null) }), ...(changes.Export == null ? {} : { Export: { ...changes.Export, Members: changes.Export.Members.filter(p => p.Ref == null) } }) };
    const initial = dashboard ? { Type: 'LayoutRoles', IsRestricted: true, DirectGrants: [] } : { Type: 'ReportRoles', BreakInherit: false, DirectGrants: [], Export: { Mode: 'Disabled', Members: [] } };
    validatePermissionConfiguration({ Component: component, ...scope, ID: '1' }, mergeResourcePermissionChanges(initial, physical));
}
export function bindResourcePermissionGroups(changes, bindings, scope) {
    function bind(p) {
        if (p.Ref == null)
            return p;
        const id = bindings.get(p.Ref);
        if (id === undefined)
            throw new PermissionBindingError(`The given key '${p.Ref}' was not present in the dictionary.`);
        return { ...p, Ref: null, ID: id, GroupScope: 'Application', GroupApplication: scope };
    }
    return { ...changes, ...(changes.DirectGrants == null ? {} : { DirectGrants: changes.DirectGrants.map(g => ({ ...g, Principal: bind(g.Principal) })) }), ...(changes.Export == null ? {} : { Export: { ...changes.Export, Members: changes.Export.Members.map(bind) } }) };
}
function memberMatch(requested, prepared) {
    const physical = new Set(requested.filter(p => p.Ref == null).map(permissionPrincipalKey)), preparedKeys = new Set(prepared.map(permissionPrincipalKey)), remaining = prepared.filter(p => !physical.has(permissionPrincipalKey(p)));
    return [...physical].every(k => preparedKeys.has(k)) && remaining.length === requested.filter(p => p.Ref != null).length && remaining.every(p => p.Kind === 'Group' && p.GroupScope === 'Application');
}
export function resourcePermissionsMatchPrepared(changes, actual) {
    const grants = (prepared) => changes.DirectGrants == null || ['Read', 'Write', 'Manage'].every(role => memberMatch(changes.DirectGrants.filter(g => g.Role === role).map(g => g.Principal), prepared.filter(g => g.Role === role).map(g => g.Principal)));
    switch (actual.Type) {
        case 'LayoutRoles': return (changes.IsRestricted == null || actual.IsRestricted === changes.IsRestricted) && (changes.IsRestricted === false ? actual.DirectGrants.length === 0 : grants(actual.DirectGrants));
        case 'ReportRoles': {
            const effective = changes.BreakInherit ?? ((changes.DirectGrants?.length ?? 0) > 0 ? true : null);
            return (effective == null || actual.BreakInherit === effective) && (changes.BreakInherit === false ? actual.DirectGrants.length === 0 : grants(actual.DirectGrants)) && (changes.Export == null || actual.Export.Mode === changes.Export.Mode && memberMatch(changes.Export.Members, actual.Export.Members));
        }
        default: return false;
    }
}
function sameSet(a, b) { const x = new Set(a), y = new Set(b); return x.size === y.size && [...x].every(k => y.has(k)); }
export function listPermissionsEquivalent(a, b) { return a.BreakInherit === b.BreakInherit && sameSet(a.DirectGrants.map(grantKey), b.DirectGrants.map(grantKey)); }
function grantKey(g) { return `${g.Role}:${permissionPrincipalKey(g.Principal)}`; }
export function resourcePermissionsEquivalent(a, b) {
    if (a.Type === 'LayoutRoles' && b.Type === 'LayoutRoles')
        return a.IsRestricted === b.IsRestricted && sameSet(a.DirectGrants.map(grantKey), b.DirectGrants.map(grantKey));
    if (a.Type === 'ReportRoles' && b.Type === 'ReportRoles')
        return a.BreakInherit === b.BreakInherit && sameSet(a.DirectGrants.map(grantKey), b.DirectGrants.map(grantKey)) && a.Export.Mode === b.Export.Mode && sameSet(a.Export.Members.map(permissionPrincipalKey), b.Export.Members.map(permissionPrincipalKey));
    return false;
}
export function validateResourcePermissionGroupDependency(changes, isApplicationChild, dependencies) {
    if (resourcePermissionGroupRefs(changes).length > 0 && (!isApplicationChild || dependencies.filter(d => d.kind === 'app-user-groups-plan' && d.sameParent).length !== 1))
        permissionArgument('Permission group references require an application user-groups dependency.');
}
