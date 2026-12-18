import { permissionBlank } from './text.js';
import { PermissionDataError, allPermissionIdentityID, maxPermissionPrincipals, permissionArgument, permissionPrincipalKey, positivePermissionID, validatePermissionConfiguration, validatePermissionPrincipal } from './rules.js';
const roles = ['Manage', 'Write', 'Read'];
export function validateDataListPermissionRole(role, members) {
    if (members == null || members.length > maxPermissionPrincipals)
        permissionArgument(`permissions.${role} requires valid memberships.`);
    const keys = new Set();
    for (const member of members) {
        if (member == null || permissionBlank(member.Name) || !Number.isInteger(member.Type) || member.Type < 1 || member.Type > 3 || member.currentApplicationGroup && member.Type !== 3)
            permissionArgument(`permissions.${role} requires ID, Name and Type 1, 2 or 3.`);
        positivePermissionID(member.ID);
        const key = `${member.Type}:${member.ID}:${member.currentApplicationGroup === true ? 'True' : 'False'}`;
        if (keys.has(key))
            permissionArgument(`permissions.${role} contains duplicate identities.`);
        keys.add(key);
        if (member.ID === allPermissionIdentityID && (role === 'Manage' || members.length !== 1 || member.Name !== 'All' || member.Type !== 2))
            permissionArgument('All must be the sole canonical identity in Read or Write; Manage forbids All.');
    }
}
function listGrants(role, members, application) {
    return members.map(member => ({ Role: role, Principal: { Kind: member.ID === allPermissionIdentityID ? 'Everyone' : member.Type === 1 ? 'User' : member.Type === 2 ? 'Organization' : 'Group', ID: member.ID === allPermissionIdentityID ? null : member.ID, Name: member.Name, GroupScope: member.Type === 3 ? member.currentApplicationGroup ? 'Application' : 'Global' : null, GroupApplication: member.currentApplicationGroup ? application : null } }));
}
export function highestPermissionRoles(grants) {
    const result = new Map();
    for (const grant of grants) {
        const key = permissionPrincipalKey(grant.Principal), previous = result.get(key);
        if (previous == null || roles.indexOf(grant.Role) < roles.indexOf(previous.Role))
            result.set(key, grant);
    }
    return [...result.values()];
}
export function dataListPermissionsConfiguration(definition, application) {
    for (const role of roles)
        validateDataListPermissionRole(role, definition[role]);
    return { Type: 'ListRoles', BreakInherit: true, DirectGrants: highestPermissionRoles(roles.flatMap(role => listGrants(role, definition[role], application))) };
}
export function validateDataListPermissionChanges(changes) {
    if (roles.every(role => changes[role] == null))
        permissionArgument('Specify at least one Data List permission role.');
    for (const role of roles)
        if (changes[role] != null)
            validateDataListPermissionRole(role, changes[role]);
}
export function mergeDataListPermissionChanges(current, inherited, application, changes) {
    validateDataListPermissionChanges(changes);
    const existing = current.BreakInherit ? current.DirectGrants : inherited;
    return { Type: 'ListRoles', BreakInherit: true, DirectGrants: highestPermissionRoles(roles.flatMap(role => changes[role] == null ? existing.filter(grant => grant.Role === role) : listGrants(role, changes[role], application))) };
}
function invalid(message) { throw new PermissionDataError(message); }
function validateLegacyApp(permissions) {
    if (permissions.some(p => ![1, 2, 4].includes(p.Perm)))
        invalid('Permission levels must be 1 (read), 2 (write, including read), or 4 (manage, including write and read).');
    if (new Set(permissions.map(p => `${p.PermType}:${p.PermObjID}`)).size !== permissions.length)
        invalid('Each permission identity must occur only once.');
}
export function projectLegacyAppPermissions(permissions, scope) {
    validateLegacyApp(permissions);
    const role = (level) => permissions.filter(p => p.Perm === level).map(p => ({ ID: p.PermObjID.toString(), Type: p.PermType, Name: p.PermObjID === BigInt(allPermissionIdentityID) ? 'All' : null }));
    return { AppID: scope.AppID, ListID: scope.ListSetID, Manage: role(4), Write: role(2), Read: role(1) };
}
/** Historical App input permits leading zeroes; existing unsupported identity types remain. */
export function applyLegacyAppPermissionChanges(existing, changes) {
    validateLegacyApp(existing);
    // .NET Dictionary reuses removed entry slots (LIFO), so retain its observable ordering.
    const slots = [...existing], free = [];
    const entries = new Map(existing.map((p, index) => [`${p.PermType}:${p.PermObjID}`, index]));
    const levels = { Manage: 4, Write: 2, Read: 1 };
    for (const role of roles)
        if (changes[role] != null)
            for (let index = 0; index < slots.length; index++) {
                const p = slots[index];
                if (p != null && [1, 2, 3].includes(p.PermType) && p.Perm === levels[role]) {
                    entries.delete(`${p.PermType}:${p.PermObjID}`);
                    slots[index] = null;
                    free.push(index);
                }
            }
    for (const role of roles) {
        const identities = changes[role];
        if (identities == null)
            continue;
        const members = new Set();
        for (const identity of identities) {
            if (typeof identity.ID !== 'string' || !/^[0-9]+$/.test(identity.ID) || BigInt(identity.ID) <= 0n || BigInt(identity.ID) > 9223372036854775807n || ![1, 2, 3].includes(identity.Type))
                invalid('Permission identities must use trusted numeric IDs and supported types.');
            const id = BigInt(identity.ID), key = `${identity.Type}:${id}`;
            if (members.has(key))
                invalid('Duplicate identity in permission role.');
            members.add(key);
            if (id === BigInt(allPermissionIdentityID) && (role === 'Manage' || identities.length !== 1 || identity.Type !== 2 || identity.Name !== 'All'))
                invalid('All is only valid as the sole editor or visitor identity.');
            if (entries.has(key))
                invalid('Each identity must have one permission level. Remove it from its previous role explicitly before assigning another role.');
            const index = free.pop() ?? slots.length;
            entries.set(key, index);
            slots[index] = { PermType: identity.Type, PermObjID: id, Perm: levels[role] };
        }
    }
    if (entries.size === 0)
        invalid("The application's final permission list must not be empty.");
    return slots.filter((p) => p != null);
}
export function validatePermissionCopilotDeploymentOptions(options) {
    const split = options.Category?.indexOf('_') ?? -1, app = split < 0 ? '' : options.Category.slice(0, split), list = split < 0 ? '' : options.Category.slice(split + 1);
    if (!/^[0-9]+$/.test(app) || BigInt(app) > 2147483647n || permissionBlank(list))
        invalid('Copilot deployment Category must be {AppId}_{ListSetID}.');
    if (options.IsItemPerm ? !(options.Read != null && options.Read.length > 0) : (options.Read?.length ?? 0) > 0)
        invalid('Restricted Copilot deployment requires Read identities; all-user access must omit or empty Read.');
    if (options.Read?.some(p => p == null || permissionBlank(p.ID) || permissionBlank(p.Name) || !Number.isInteger(p.Type) || p.Type < 1 || p.Type > 3 || p.ID === allPermissionIdentityID) || options.Read != null && new Set(options.Read.map(p => `${p.Type}:${p.ID}`)).size !== options.Read.length)
        invalid('Copilot Read requires unique ID/Name identities with Type 1 (user), 2 (organization), or 3 (user group).');
}
export function resolvePermissionCopilotTargets(legacy, targets) {
    if (legacy != null && targets != null)
        invalid('Use copilotDeployments or legacy copilotDeployment, not both.');
    if (targets != null && (targets.length === 0 || targets.some(target => target == null)))
        invalid('Copilot deployments require at least one non-null application target.');
    const resolved = targets ?? (legacy == null ? [] : [legacy]);
    for (const target of resolved)
        validatePermissionCopilotDeploymentOptions(target);
    if (new Set(resolved.map(target => target.Category)).size !== resolved.length)
        invalid('Copilot deployment target applications must be unique.');
    return resolved;
}
export function createPermissionCopilotDeployment(sourceAgentID, options) {
    validatePermissionCopilotDeploymentOptions(options);
    positivePermissionID(sourceAgentID);
    const split = options.Category.indexOf('_');
    return { SourceAgentID: sourceAgentID, TargetApplication: { AppID: Number(options.Category.slice(0, split)), ListSetID: options.Category.slice(split + 1) }, Status: 'Enabled', Access: { Mode: 'Custom', Read: options.IsItemPerm ? options.Read.map(identity => ({ ID: identity.ID, Name: identity.Name ?? null, Kind: identity.Type === 1 ? 'User' : identity.Type === 2 ? 'Organization' : 'Group', GroupScope: identity.Type === 3 ? 'Global' : null })) : [{ Kind: 'Everyone' }] } };
}
export function validateDataListPermissionSnapshot(target, snapshot) {
    if (snapshot.Target == null || snapshot.Target.Component !== target.Component || snapshot.Target.ID !== target.ID || snapshot.Target.AppID !== target.AppID || snapshot.Target.ListSetID !== target.ListSetID || (snapshot.Target.ParentListID ?? null) !== (target.ParentListID ?? null) || snapshot.Configuration.Type !== 'ListRoles' || snapshot.InheritedGrants == null || snapshot.InheritedGrants.length > maxPermissionPrincipals)
        invalid('The permission response does not match the Data List target.');
    validatePermissionConfiguration(target, snapshot.Configuration);
    if (snapshot.Configuration.BreakInherit ? snapshot.InheritedFrom != null || snapshot.InheritedGrants.length !== 0 : snapshot.InheritedFrom == null || snapshot.InheritedFrom.AppID !== target.AppID || snapshot.InheritedFrom.ListSetID !== target.ListSetID)
        invalid('The Data List permission inheritance does not match its application.');
    for (const grant of snapshot.InheritedGrants) {
        if (grant == null || !roles.includes(grant.Role))
            invalid('Invalid inherited Data List permissions.');
        validatePermissionPrincipal(target, grant.Principal);
    }
}
