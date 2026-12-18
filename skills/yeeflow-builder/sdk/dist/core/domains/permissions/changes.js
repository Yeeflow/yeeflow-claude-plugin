import { permissionBlank, permissionTrim } from './text.js';
import { PermissionDataError, normalizePermissionConfiguration, permissionArgument, validateComponentPermissionTarget, validatePermissionConfiguration } from './rules.js';
/** Null changes are omitted by Source WhenWritingNull before checking supported fields. */
export function mergeComponentPermissionChanges(current, changes) {
    const fields = Object.keys(changes).filter(key => changes[key] != null);
    function only(...allowed) {
        if (fields.length === 0 || fields.some(field => !allowed.includes(field)))
            permissionArgument('Supply permission changes supported by the selected component.');
    }
    const effective = changes.BreakInherit ?? ((changes.DirectGrants?.length ?? 0) > 0 ? true : null);
    switch (current.Type) {
        case 'ApplicationRoles':
            only('DirectGrants');
            return { ...current, DirectGrants: changes.DirectGrants ?? current.DirectGrants };
        case 'ListRoles':
        case 'ReportRoles': {
            only('BreakInherit', 'DirectGrants', ...(current.Type === 'ReportRoles' ? ['Export'] : []));
            if (changes.BreakInherit === true && !current.BreakInherit && changes.DirectGrants == null)
                permissionArgument('Provide DirectGrants when breaking permission inheritance.');
            const BreakInherit = effective ?? current.BreakInherit;
            const DirectGrants = changes.BreakInherit === false ? [] : changes.DirectGrants ?? current.DirectGrants ?? null;
            return current.Type === 'ReportRoles'
                ? { ...current, BreakInherit, DirectGrants: DirectGrants, Export: changes.Export ?? current.Export }
                : { ...current, BreakInherit, DirectGrants };
        }
        case 'LayoutRoles':
            only('IsRestricted', 'DirectGrants');
            if (changes.IsRestricted === true && !current.IsRestricted && changes.DirectGrants == null)
                permissionArgument('Provide DirectGrants when restricting layout access.');
            return { ...current, IsRestricted: changes.IsRestricted ?? current.IsRestricted, DirectGrants: changes.IsRestricted === false ? [] : changes.DirectGrants ?? current.DirectGrants };
        case 'WorkflowActions':
            only('Submit', 'ViewApplication');
            return { ...current, Submit: changes.Submit ?? current.Submit, ViewApplication: changes.ViewApplication ?? current.ViewApplication };
        case 'DeploymentAccess':
            only('Mode', 'Read');
            if (changes.Mode === 'Custom' && current.Mode !== 'Custom' && changes.Read == null)
                permissionArgument('Provide Read members when enabling custom deployment access.');
            if (changes.Mode === 'Application' && (changes.Read?.length ?? 0) > 0)
                permissionArgument('Application deployment access cannot have a custom Read list.');
            return { ...current, Mode: changes.Mode ?? current.Mode, Read: changes.Mode === 'Application' ? [] : changes.Read ?? current.Read };
        default: return permissionArgument('The component has an unsupported permission configuration.');
    }
}
/** Metadata is supplied by the host; no lookup, authorization, or mutation occurs here. */
export function resolveComponentPermissionToolTarget(scope, input, metadata) {
    let id = input.ID;
    if (input.WorkflowKey != null) {
        if (input.Component !== 'ApprovalForm' || id != null || permissionBlank(input.WorkflowKey))
            permissionArgument('WorkflowKey is only valid for ApprovalForm and cannot be combined with ID.');
        const key = permissionTrim(input.WorkflowKey);
        if (metadata == null || metadata.Key !== key || metadata.WorkflowType !== 2 || metadata.AppId !== scope.AppID || metadata.ListSetId !== scope.ListSetID)
            permissionArgument('The approval Workflow is unavailable in the current application.');
        id = metadata.ProcessModelID;
    }
    if (input.Component === 'Application' && id == null)
        id = scope.ListSetID;
    const target = { Component: input.Component, AppID: scope.AppID, ListSetID: scope.ListSetID, ID: id, ...(input.ParentListID === undefined ? {} : { ParentListID: input.ParentListID }) };
    validateComponentPermissionTarget(target);
    return target;
}
export function sameComponentPermissionTarget(a, b) {
    return a != null && b != null && a.Component === b.Component && a.AppID === b.AppID && a.ListSetID === b.ListSetID && a.ID === b.ID && (a.ParentListID ?? null) === (b.ParentListID ?? null);
}
export function validateComponentPermissionSnapshot(requested, snapshot, allowDeploymentRedirect = true) {
    if (snapshot == null || !sameComponentPermissionTarget(snapshot.Target, requested) && !(allowDeploymentRedirect && requested.Component === 'CopilotDeployment' && sameComponentPermissionTarget(snapshot.Target, { ...requested, AppID: snapshot.Target.AppID, ListSetID: snapshot.Target.ListSetID })))
        throw new PermissionDataError(allowDeploymentRedirect ? 'The permission query returned another component.' : 'Permission response targets another component.');
    validatePermissionConfiguration(snapshot.Target, snapshot.Configuration);
}
export function prepareComponentPermissionChanges(snapshot, changes) {
    const configuration = normalizePermissionConfiguration(mergeComponentPermissionChanges(snapshot.Configuration, changes));
    validatePermissionConfiguration(snapshot.Target, configuration);
    return configuration;
}
/** Pure copy of the Source context gate; caller supplies trusted task fields. */
export function validatePermissionRootChat(agentType, parentRunId) {
    if (!['AppChatAgent', 'DataReportChatAgent'].includes(agentType) || parentRunId != null)
        permissionArgument('Direct component permission tools belong to a supported root Chat.');
}
export function validatePermissionDirectSave(agentType, parentRunId, rootMessageId, chatId) {
    validatePermissionRootChat(agentType, parentRunId);
    if (rootMessageId == null || rootMessageId <= 0 || chatId == null || chatId <= 0)
        permissionArgument('Permission changes require an accepted independent Chat request.');
}
