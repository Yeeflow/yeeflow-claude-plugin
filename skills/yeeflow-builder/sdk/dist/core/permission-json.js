import { deserializeNativeJson, serializeNativeJson } from './native-json-serializer.js';
const hostServicesNamespace = 'Akmii.AIBuilder.Engine.HostServices.', context = 'Akmii.AIBuilder.Engine.Context.';
const plans = 'Akmii.AIBuilder.Engine.DesignPlans.', tools = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.';
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, int32 = { kind: 'int32' }, nullableBoolean = { kind: 'boolean', nullable: true };
function enumeration(name, values, nullable = false) { return { kind: 'enum', name: hostServicesNamespace + name, values, nullable }; }
function array(element) { return { kind: 'array', element }; }
function member(name, type, required = false, extra = {}) { return { name, type, required, ...extra }; }
function object(name, members, disallow = false, tag) { return { kind: 'object', name, members, ...(disallow ? { disallow: true } : {}), ...(tag === undefined ? {} : { tag }) }; }
const component = enumeration('ComponentPermissionKind', ['ApprovalForm', 'DataList', 'DocumentLibrary', 'DataReport', 'FormReport', 'Dashboard', 'View', 'CopilotDeployment', 'Application']);
const principalKind = enumeration('PrincipalKind', ['User', 'Organization', 'Group', 'Everyone']), role = enumeration('PermissionRole', ['Read', 'Write', 'Manage']);
const audienceMode = enumeration('PermissionAudienceMode', ['Unrestricted', 'Selected']), exportMode = enumeration('ReportExportMode', ['Disabled', 'AllViewers', 'Selected']), accessMode = enumeration('DeploymentAccessMode', ['Application', 'Custom']);
const application = object(hostServicesNamespace + 'ApplicationRef', [member('AppID', int32, true), member('ListSetID', string, true)]);
const target = object(hostServicesNamespace + 'ComponentPermissionTarget', [member('Component', component, true), member('AppID', int32, true), member('ListSetID', string, true), member('ID', string, true), member('ParentListID', string)]);
const principal = object(hostServicesNamespace + 'PermissionPrincipal', [member('Kind', principalKind, true), member('ID', string), member('Ref', string, false, { ignore: 'null' }), member('GroupScope', enumeration('GroupScopeKind', ['Application', 'Global'], true)), member('GroupApplication', application), member('Name', string)]);
const grant = object(hostServicesNamespace + 'PermissionGrant', [member('Role', role, true), member('Principal', principal, true)]);
const audience = object(hostServicesNamespace + 'PermissionAudience', [member('Mode', audienceMode, true), member('Members', array(principal), true)]);
const reportExport = object(hostServicesNamespace + 'ReportExportPermission', [member('Mode', exportMode, true), member('Members', array(principal), true)]);
const listRoles = object(hostServicesNamespace + 'ListRolePermissionConfiguration', [member('BreakInherit', boolean, true), member('DirectGrants', array(grant))], true, 'ListRoles');
const reportRoles = object(hostServicesNamespace + 'ReportRolePermissionConfiguration', [member('BreakInherit', boolean, true), member('DirectGrants', array(grant), true), member('Export', reportExport, true)], true, 'ReportRoles');
const layoutRoles = object(hostServicesNamespace + 'LayoutRolePermissionConfiguration', [member('IsRestricted', boolean, true), member('DirectGrants', array(grant), true)], true, 'LayoutRoles');
const workflowActions = object(hostServicesNamespace + 'WorkflowActionPermissionConfiguration', [member('Submit', audience, true), member('ViewApplication', audience, true)], true, 'WorkflowActions');
const deploymentAccess = object(hostServicesNamespace + 'DeploymentAccessPermissionConfiguration', [member('Mode', accessMode, true), member('Read', array(principal), true)], true, 'DeploymentAccess');
const applicationRoles = object(hostServicesNamespace + 'ApplicationRolePermissionConfiguration', [member('DirectGrants', array(grant), true)], true, 'ApplicationRoles');
const configuration = { kind: 'object', name: hostServicesNamespace + 'PermissionConfiguration', members: [], disallow: true, discriminator: { name: 'Type', types: { ListRoles: listRoles, ReportRoles: reportRoles, LayoutRoles: layoutRoles, WorkflowActions: workflowActions, DeploymentAccess: deploymentAccess, ApplicationRoles: applicationRoles } } };
const operationError = { kind: 'object', name: hostServicesNamespace + 'OperationError', members: [member('Code', string), member('Message', string)], constructorParameters: true };
const workflowChanges = [member('Submit', audience), member('ViewApplication', audience)];
const groupRefs = member('GroupRefs', array(string), false, { ignore: 'always' });
const dataIdentity = object(context + 'DataListPermissionIdentity', [member('ID', string, true, { jsonName: 'ID' }), member('Name', string, true, { jsonName: 'Name' }), member('Type', int32, true, { jsonName: 'Type' }), member('CurrentApplicationGroup', boolean, false, { jsonName: 'currentApplicationGroup', ignore: 'default' })], true);
const dataRole = (name, initialArray = false) => member(name, array(dataIdentity), false, { jsonName: name, ...(initialArray ? { defaultValue: [] } : {}) });
const appIdentity = object(context + 'AppPermissionIdentity', [member('ID', string, false, { jsonName: 'ID', defaultValue: '' }), member('Name', string, false, { jsonName: 'Name', ignore: 'null' }), member('Type', int32, false, { jsonName: 'Type' })]);
const appRole = (name) => member(name, array(appIdentity), false, { jsonName: name, ignore: 'null' });
export const nativePermissionJsonTypes = {
    ApplicationRef: application, ComponentPermissionTarget: target, PermissionPrincipal: principal, PermissionGrant: grant, PermissionAudience: audience, ReportExportPermission: reportExport, PermissionConfiguration: configuration,
    ListRolePermissionConfiguration: listRoles, ReportRolePermissionConfiguration: reportRoles, LayoutRolePermissionConfiguration: layoutRoles, WorkflowActionPermissionConfiguration: workflowActions, DeploymentAccessPermissionConfiguration: deploymentAccess, ApplicationRolePermissionConfiguration: applicationRoles,
    GetComponentPermissionsRequest: object(hostServicesNamespace + 'GetComponentPermissionsRequest', [member('Target', target, true)]),
    ComponentPermissionSnapshot: object(hostServicesNamespace + 'ComponentPermissionSnapshot', [member('Target', target, true), member('Configuration', configuration, true), member('InheritedFrom', application), member('InheritedGrants', array(grant), true)]),
    ApplyComponentPermissionsRequest: object(hostServicesNamespace + 'ApplyComponentPermissionsRequest', [member('Target', target, true), member('Configuration', configuration, true)]), OperationError: operationError,
    ApplyComponentPermissionsResult: { kind: 'object', name: hostServicesNamespace + 'ApplyComponentPermissionsResult', members: [member('Status', enumeration('PermissionApplyStatus', ['Applied', 'Rejected', 'Failed', 'Unknown'])), member('Error', operationError)], constructorParameters: true },
    ComponentPermissionToolTarget: object(tools + 'ComponentPermissionToolTarget', [member('Component', component, true), member('ID', string), member('WorkflowKey', string), member('ParentListID', string)], true),
    ComponentPermissionChanges: object(tools + 'ComponentPermissionChanges', [member('BreakInherit', nullableBoolean), member('DirectGrants', array(grant)), member('IsRestricted', nullableBoolean), member('Export', reportExport), ...workflowChanges, member('Mode', enumeration('DeploymentAccessMode', ['Application', 'Custom'], true)), member('Read', array(principal))], true),
    ResourcePermissionChanges: object(plans + 'ResourcePermissionChanges', [member('BreakInherit', nullableBoolean), member('IsRestricted', nullableBoolean), member('DirectGrants', array(grant)), member('Export', reportExport), groupRefs]), WorkflowPermissionChanges: object(plans + 'WorkflowPermissionChanges', [...workflowChanges, groupRefs]),
    DataListPermissionIdentity: dataIdentity, DataListPermissionsDefinition: object(context + 'DataListPermissionsDefinition', ['Manage', 'Read', 'Write'].map(name => dataRole(name, true)), true), DataListPermissionChanges: object(plans + 'DataListPermissionChanges', ['Manage', 'Read', 'Write'].map(name => dataRole(name))),
    AppPermissionIdentity: appIdentity, AppPermissionsDefinition: object(context + 'AppPermissionsDefinition', [member('AppID', int32, false, { jsonName: 'AppID' }), member('ListID', string, false, { jsonName: 'ListID', defaultValue: '' }), ...['Manage', 'Write', 'Read'].map(appRole)]),
    AppPermissionDefinition: object(hostServicesNamespace + 'AppPermissionDefinition', [member('Perm', int32), member('PermType', int32), member('PermObjID', { kind: 'int64', longString: true })]),
    CopilotDeploymentOptions: object(hostServicesNamespace + 'CopilotDeploymentOptions', [member('Category', string, true, { jsonName: 'Category' }), member('IsItemPerm', boolean, false, { jsonName: 'IsItemPerm' }), appRole('Read')]),
    DeployCopilotRequest: object(hostServicesNamespace + 'DeployCopilotRequest', [member('SourceAgentID', string, true), member('TargetApplication', application, true), member('Status', enumeration('CopilotDeploymentStatus', ['Enabled', 'Disabled']), true), member('Access', deploymentAccess, true)]),
    GetCopilotDeploymentsRequest: object(hostServicesNamespace + 'GetCopilotDeploymentsRequest', [member('SourceAgentID', string), member('TargetApplication', application)]),
    CopilotDeploymentInfo: object(hostServicesNamespace + 'CopilotDeploymentInfo', [member('ID', string, true), member('SourceAgentID', string, true), member('SourceApplication', application, true), member('TargetApplication', application, true), member('Name', string, true), member('Status', enumeration('CopilotDeploymentStatus', ['Enabled', 'Disabled']), true), member('IconUrl', string), member('Description', string)]),
    DeployCopilotResult: { kind: 'object', name: hostServicesNamespace + 'DeployCopilotResult', constructorParameters: true, members: [member('Status', enumeration('CopilotDeployStatus', ['Deployed', 'Rejected', 'Failed', 'Unknown'])), member('DeploymentID', string), member('Error', operationError)] }
};
export function deserializePermissionJson(text, type, options = 'default') {
    return deserializeNativeJson(text, nativePermissionJsonTypes[type], options);
}
export function serializePermissionJson(value, type, options = 'default') {
    return serializeNativeJson(value, nativePermissionJsonTypes[type], options);
}
