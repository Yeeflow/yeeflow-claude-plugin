export const maxPermissionPrincipals = 1000;
export const allPermissionIdentityID = '9999999999';
export class PermissionArgumentError extends Error {
    name = 'ArgumentException';
}
export class PermissionArgumentNullError extends Error {
    name = 'ArgumentNullException';
    constructor(parameter) { super(`Value cannot be null. (Parameter '${parameter}')`); }
}
export class PermissionDataError extends Error {
    name = 'InvalidDataException';
}
export function permissionArgument(message) { throw new PermissionArgumentError(message); }
export function positivePermissionID(value) {
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value) || value.length > 19 || BigInt(value) > 9223372036854775807n)
        permissionArgument('A canonical positive numeric identity is required.');
    return BigInt(value);
}
export function validatePermissionApplication(application) {
    if (application == null)
        throw new PermissionArgumentNullError('application');
    if (application.AppID !== 30 && application.AppID !== 41)
        permissionArgument('Unsupported application type.');
    positivePermissionID(application.ListSetID);
}
export const permissionComponentKinds = ['ApprovalForm', 'DataList', 'DocumentLibrary', 'DataReport', 'FormReport', 'Dashboard', 'View', 'CopilotDeployment', 'Application'];
export function validateComponentPermissionTarget(target) {
    if (target == null)
        throw new PermissionArgumentNullError('target');
    if (!permissionComponentKinds.includes(target.Component))
        permissionArgument('Unsupported component type.');
    validatePermissionApplication(target);
    positivePermissionID(target.ID);
    if (target.Component === 'Application' && target.ID !== target.ListSetID)
        permissionArgument('Application permission identity must equal ListSetID.');
    if (target.Component === 'View')
        positivePermissionID(target.ParentListID);
    else if (target.ParentListID != null)
        permissionArgument('ParentListID is only valid for a View.');
}
export function normalizePermissionConfiguration(configuration) {
    if (configuration == null)
        throw new PermissionArgumentNullError('configuration');
    return configuration.Type === 'ListRoles' && !configuration.BreakInherit ? { ...configuration, DirectGrants: [] } : configuration;
}
export function permissionPrincipalKey(principal) {
    return `${principal.Kind}:${principal.ID ?? ''}:${principal.GroupScope ?? ''}:${principal.GroupApplication?.AppID ?? ''}:${principal.GroupApplication?.ListSetID ?? ''}`;
}
export function validatePermissionPrincipal(target, principal) {
    if (principal == null || !['User', 'Organization', 'Group', 'Everyone'].includes(principal.Kind))
        permissionArgument('Unsupported permission identity.');
    if (principal.Ref != null)
        permissionArgument('Resolve permission group references before calling the host.');
    if (principal.Kind === 'Everyone') {
        if (principal.ID != null || principal.GroupScope != null || principal.GroupApplication != null)
            permissionArgument('Everyone has no physical identity fields.');
        return;
    }
    positivePermissionID(principal.ID);
    if (principal.Kind !== 'Group') {
        if (principal.GroupScope != null || principal.GroupApplication != null)
            permissionArgument('Group metadata is only valid for groups.');
        return;
    }
    if (principal.GroupScope == null || !['Application', 'Global'].includes(principal.GroupScope))
        permissionArgument('Group scope is required.');
    if (principal.GroupScope === 'Application') {
        if (principal.GroupApplication == null || principal.GroupApplication.AppID !== target.AppID || principal.GroupApplication.ListSetID !== target.ListSetID)
            permissionArgument('Application group belongs to another application.');
    }
    else if (principal.GroupApplication != null)
        permissionArgument('Global groups have no application scope.');
}
export function permissionConfigurationType(component) {
    switch (component) {
        case 'Application': return 'ApplicationRoles';
        case 'DataList':
        case 'DocumentLibrary': return 'ListRoles';
        case 'DataReport':
        case 'FormReport': return 'ReportRoles';
        case 'Dashboard':
        case 'View': return 'LayoutRoles';
        case 'ApprovalForm': return 'WorkflowActions';
        case 'CopilotDeployment': return 'DeploymentAccess';
        default: return permissionArgument('Unsupported component type.');
    }
}
function members(target, values, active, required = false) {
    if (values == null || values.length > maxPermissionPrincipals || (!active && values.length !== 0) || (required && values.length === 0))
        permissionArgument('Invalid permission audience.');
    const keys = new Set();
    for (const principal of values) {
        validatePermissionPrincipal(target, principal);
        const key = permissionPrincipalKey(principal);
        if (keys.has(key))
            permissionArgument('Duplicate permission identity.');
        keys.add(key);
    }
}
export function validatePermissionConfiguration(target, supplied) {
    validateComponentPermissionTarget(target);
    const configuration = normalizePermissionConfiguration(supplied), type = permissionConfigurationType(target.Component);
    const supported = type === 'ApplicationRoles' || type === 'ListRoles' ? ['Read', 'Write', 'Manage'] : type === 'ReportRoles' ? ['Read', 'Manage'] : type === 'LayoutRoles' ? ['Read'] : [];
    function grants(values, active) {
        if (values == null || values.length > maxPermissionPrincipals || (!active && values.length !== 0))
            permissionArgument('Provide the complete valid role membership for the selected mode.');
        const keys = new Set();
        for (const grant of values) {
            if (grant == null || !supported.includes(grant.Role))
                permissionArgument('Unsupported permission role.');
            validatePermissionPrincipal(target, grant.Principal);
            const key = permissionPrincipalKey(grant.Principal);
            if (keys.has(key))
                permissionArgument('An identity can have only one role.');
            keys.add(key);
            if (grant.Principal.Kind === 'Everyone' && grant.Role === 'Manage')
                permissionArgument('Everyone cannot receive the Manage role.');
        }
    }
    if (configuration.Type !== type)
        permissionArgument('Permission configuration does not match the component type.');
    switch (configuration.Type) {
        case 'ApplicationRoles':
            grants(configuration.DirectGrants, true);
            break;
        case 'ListRoles':
            grants(configuration.DirectGrants, configuration.BreakInherit);
            break;
        case 'ReportRoles':
            grants(configuration.DirectGrants, configuration.BreakInherit);
            if (configuration.Export == null || !['Disabled', 'AllViewers', 'Selected'].includes(configuration.Export.Mode))
                permissionArgument('Export configuration is required.');
            members(target, configuration.Export.Members, configuration.Export.Mode === 'Selected');
            if (configuration.Export.Members.some(p => p.Kind === 'Everyone'))
                permissionArgument('Use AllViewers to allow all report viewers to export.');
            break;
        case 'LayoutRoles':
            grants(configuration.DirectGrants, configuration.IsRestricted);
            break;
        case 'WorkflowActions':
            for (const audience of [configuration.Submit, configuration.ViewApplication]) {
                if (audience == null || !['Unrestricted', 'Selected'].includes(audience.Mode))
                    permissionArgument('An explicit audience is required.');
                members(target, audience.Members, audience.Mode === 'Selected', audience.Mode === 'Selected');
            }
            break;
        case 'DeploymentAccess':
            if (!['Application', 'Custom'].includes(configuration.Mode))
                permissionArgument('Unsupported deployment access mode.');
            members(target, configuration.Read, configuration.Mode === 'Custom');
            break;
    }
}
export function permissionPrincipals(configuration) {
    switch (configuration.Type) {
        case 'ApplicationRoles':
        case 'LayoutRoles': return configuration.DirectGrants.map(g => g.Principal);
        case 'ListRoles': return configuration.BreakInherit ? configuration.DirectGrants.map(g => g.Principal) : [];
        case 'ReportRoles': return [...configuration.DirectGrants.map(g => g.Principal), ...configuration.Export.Members];
        case 'WorkflowActions': return [...configuration.Submit.Members, ...configuration.ViewApplication.Members];
        case 'DeploymentAccess': return configuration.Read;
        default: return permissionArgument('Unsupported permission configuration.');
    }
}
