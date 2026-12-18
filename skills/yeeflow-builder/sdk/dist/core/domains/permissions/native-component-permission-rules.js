import { nativePermissionJsonTypes } from '../../permission-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n, nativeListEnumerable, mapNativeListSequence, concatNativeListSequence } from '../list/native-definition-projection.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
function required(value, name) { if (value === null)
    throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name); return value; }
export const nativePermissionMemberType = (owner, name) => nativePermissionJsonTypes[owner].members.find(member => member.name === name).type;
/** Entire original ComponentPermissionRules: every overload, private rule and lazy Principals branch. */
export class NativeComponentPermissionRules {
    Primitives;
    static MaxPrincipals = 1000;
    static AllIdentityId = '9999999999';
    AllIdentityNumericId;
    constructor(Primitives) {
        this.Primitives = Primitives;
        this.AllIdentityNumericId = Primitives.ParseInt64Invariant(NativeComponentPermissionRules.AllIdentityId);
    }
    PositiveID(value) {
        const parsed = this.Primitives.TryParseInt64InvariantNone(value);
        if (!parsed.Success || parsed.Value <= 0n || value !== this.Primitives.FormatInt64Invariant(parsed.Value))
            argument('A canonical positive numeric identity is required.');
        return parsed.Value;
    }
    ValidateApplication(application) {
        const value = required(application, 'application');
        if (value.AppID !== 30 && value.AppID !== 41)
            argument('Unsupported application type.');
        this.PositiveID(value.ListSetID);
    }
    ValidateTarget(target) {
        const value = required(target, 'target');
        if (!this.Primitives.EnumIsDefined(value.Component, nativePermissionMemberType('ComponentPermissionTarget', 'Component')))
            argument('Unsupported component type.');
        this.ValidateApplication({ AppID: value.AppID, ListSetID: value.ListSetID });
        this.PositiveID(value.ID);
        if (value.Component === 'Application' && value.ID !== value.ListSetID)
            argument('Application permission identity must equal ListSetID.');
        if (value.Component === 'View')
            this.PositiveID(value.ParentListID);
        else if (value.ParentListID !== null)
            argument('ParentListID is only valid for a View.');
    }
    ConfigurationFor(component) {
        let type;
        switch (component) {
            case 'Application':
                type = 'ApplicationRoles';
                break;
            case 'DataList':
            case 'DocumentLibrary':
                type = 'ListRoles';
                break;
            case 'DataReport':
            case 'FormReport':
                type = 'ReportRoles';
                break;
            case 'Dashboard':
            case 'View':
                type = 'LayoutRoles';
                break;
            case 'ApprovalForm':
                type = 'WorkflowActions';
                break;
            case 'CopilotDeployment':
                type = 'DeploymentAccess';
                break;
            default: return argument('Unsupported component type.');
        }
        return [type, type === 'ListRoles' || type === 'ApplicationRoles' ? ['Read', 'Write', 'Manage'] : type === 'ReportRoles' ? ['Read', 'Manage'] : type === 'LayoutRoles' ? ['Read'] : []];
    }
    Normalize(configuration) {
        const value = required(configuration, 'configuration');
        return this.Primitives.IsConfiguration(value, 'ListRolePermissionConfiguration') && !value.BreakInherit ? this.Primitives.WithRecord(value, () => ({ DirectGrants: [] })) : value;
    }
    ValidateConfiguration(target, configuration) {
        this.ValidateTarget(target);
        const value = this.Normalize(configuration), [type, roles] = this.ConfigurationFor(n(target).Component);
        const grants = (values, active) => {
            if (values === null || values.length > NativeComponentPermissionRules.MaxPrincipals || !active && values.length !== 0)
                argument('Provide the complete valid role membership for the selected mode.');
            const keys = this.Primitives.NewOrdinalStringSet();
            for (const grant of n(values)) {
                if (grant === null || !roles.includes(grant.Role))
                    argument('Unsupported permission role.');
                this.ValidatePrincipal(target, n(grant).Principal);
                if (!this.Primitives.Add(keys, this.PrincipalKey(n(grant).Principal)))
                    argument('An identity can have only one role.');
                if (n(n(grant).Principal).Kind === 'Everyone' && n(grant).Role === 'Manage')
                    argument('Everyone cannot receive the Manage role.');
            }
        };
        if (this.Primitives.IsConfiguration(value, 'ApplicationRolePermissionConfiguration') && type === 'ApplicationRoles')
            grants(value.DirectGrants, true);
        else if (this.Primitives.IsConfiguration(value, 'ListRolePermissionConfiguration') && type === 'ListRoles')
            grants(value.DirectGrants, value.BreakInherit);
        else if (this.Primitives.IsConfiguration(value, 'ReportRolePermissionConfiguration') && type === 'ReportRoles') {
            grants(value.DirectGrants, value.BreakInherit);
            if (value.Export === null || !this.Primitives.EnumIsDefined(value.Export.Mode, nativePermissionMemberType('ReportExportPermission', 'Mode')))
                argument('Export configuration is required.');
            this.Members(target, n(value.Export).Members, n(value.Export).Mode === 'Selected');
            for (const principal of nativeListEnumerable(n(value.Export).Members))
                if (n(principal).Kind === 'Everyone')
                    argument('Use AllViewers to allow all report viewers to export.');
        }
        else if (this.Primitives.IsConfiguration(value, 'LayoutRolePermissionConfiguration') && type === 'LayoutRoles')
            grants(value.DirectGrants, value.IsRestricted);
        else if (this.Primitives.IsConfiguration(value, 'WorkflowActionPermissionConfiguration') && type === 'WorkflowActions') {
            this.Audience(target, value.Submit);
            this.Audience(target, value.ViewApplication);
        }
        else if (this.Primitives.IsConfiguration(value, 'DeploymentAccessPermissionConfiguration') && type === 'DeploymentAccess') {
            if (!this.Primitives.EnumIsDefined(value.Mode, nativePermissionMemberType('DeploymentAccessPermissionConfiguration', 'Mode')))
                argument('Unsupported deployment access mode.');
            this.Members(target, value.Read, value.Mode === 'Custom');
        }
        else
            argument('Permission configuration does not match the component type.');
    }
    Audience(target, audience) {
        if (audience === null || !this.Primitives.EnumIsDefined(audience.Mode, nativePermissionMemberType('PermissionAudience', 'Mode')))
            argument('An explicit audience is required.');
        this.Members(target, n(audience).Members, n(audience).Mode === 'Selected', n(audience).Mode === 'Selected');
    }
    Members(target, members, active, requireMembers = false) {
        if (members === null || members.length > NativeComponentPermissionRules.MaxPrincipals || !active && members.length !== 0 || requireMembers && members.length === 0)
            argument('Invalid permission audience.');
        const keys = this.Primitives.NewOrdinalStringSet();
        for (const member of n(members)) {
            this.ValidatePrincipal(target, member);
            if (!this.Primitives.Add(keys, this.PrincipalKey(member)))
                argument('Duplicate permission identity.');
        }
    }
    ValidatePrincipal(target, principal) {
        if (principal === null || !this.Primitives.EnumIsDefined(principal.Kind, nativePermissionMemberType('PermissionPrincipal', 'Kind')))
            argument('Unsupported permission identity.');
        const value = n(principal);
        if (value.Ref !== null)
            argument('Resolve permission group references before calling the host.');
        if (value.Kind === 'Everyone') {
            if (value.ID !== null || value.GroupScope !== null || value.GroupApplication !== null)
                argument('Everyone has no physical identity fields.');
            return;
        }
        this.PositiveID(value.ID);
        if (value.Kind !== 'Group') {
            if (value.GroupScope !== null || value.GroupApplication !== null)
                argument('Group metadata is only valid for groups.');
            return;
        }
        const scope = value.GroupScope;
        if (scope === null || !this.Primitives.EnumIsDefined(scope, nativePermissionMemberType('PermissionPrincipal', 'GroupScope')))
            argument('Group scope is required.');
        if (scope === 'Application') {
            const app = value.GroupApplication;
            if (app === null || app.AppID !== n(target).AppID || app.ListSetID !== n(target).ListSetID)
                argument('Application group belongs to another application.');
        }
        else if (value.GroupApplication !== null)
            argument('Global groups have no application scope.');
    }
    PrincipalKey(principal) {
        const kind = this.Primitives.EnumToString(n(principal).Kind, nativePermissionMemberType('PermissionPrincipal', 'Kind')), id = n(principal).ID ?? '', scope = n(principal).GroupScope;
        const scopeText = scope === null ? '' : this.Primitives.EnumToString(scope, nativePermissionMemberType('PermissionPrincipal', 'GroupScope'));
        const app = n(principal).GroupApplication, appId = app === null ? '' : this.Primitives.FormatInt32CurrentCulture(app.AppID), listSetId = n(principal).GroupApplication?.ListSetID ?? '';
        return `${kind}:${id}:${scopeText}:${appId}:${listSetId}`;
    }
    Principals(configuration) {
        const p = this.Primitives;
        if (p.IsConfiguration(configuration, 'ApplicationRolePermissionConfiguration'))
            return mapNativeListSequence(configuration.DirectGrants, grant => n(grant).Principal);
        if (p.IsConfiguration(configuration, 'ListRolePermissionConfiguration'))
            return !configuration.BreakInherit ? [] : mapNativeListSequence(configuration.DirectGrants, grant => n(grant).Principal);
        if (p.IsConfiguration(configuration, 'ReportRolePermissionConfiguration')) {
            const first = mapNativeListSequence(configuration.DirectGrants, grant => n(grant).Principal), second = n(configuration.Export).Members;
            return concatNativeListSequence(first, second);
        }
        if (p.IsConfiguration(configuration, 'LayoutRolePermissionConfiguration'))
            return mapNativeListSequence(configuration.DirectGrants, grant => n(grant).Principal);
        if (p.IsConfiguration(configuration, 'WorkflowActionPermissionConfiguration')) {
            const first = n(configuration.Submit).Members, second = n(configuration.ViewApplication).Members;
            return concatNativeListSequence(first, second);
        }
        if (p.IsConfiguration(configuration, 'DeploymentAccessPermissionConfiguration'))
            return configuration.Read;
        return argument('Unsupported permission configuration.');
    }
}
