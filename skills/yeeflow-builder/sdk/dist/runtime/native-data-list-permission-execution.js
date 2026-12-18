import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDataListPermissionChanges, NativeDataListPermissionSave, NativeDataListDesignPlanProgressCore, equivalentNativeDataListPermissionConfigurations, nativePermissionApplyStatusClrValues, nativePermissionMemberType, NativeComponentPermissionRules, nativeDesignObjectRefEquals, getRequiredApplicationScopeFromToolContext, nativeListObject as n } from '../core/index.js';
import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire DataListPermissionExecution, retaining legacy PermissionsApplied and its original inheritance/read/save behavior. */
export class NativeDataListPermissionExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Target(context, definition) {
        return this.TargetIdentity(context, n(n(definition).ListInfo).ListId, n(definition.ListInfo).Type);
    }
    TargetIdentity(context, listId, listType) {
        const scope = getRequiredApplicationScopeFromToolContext(context), target = { Component: listType === 16 ? 'DocumentLibrary' : 'DataList', AppID: scope.AppId, ListSetID: scope.ListSetId, ID: listId, ParentListID: null };
        this.Bindings.Rules.ValidateTarget(target);
        return target;
    }
    async ReadAsync(host, target, cancellationToken) {
        const b = this.Bindings, snapshot = await n(host).GetComponentPermissionsAsync({ Target: target }, cancellationToken);
        let captured = null;
        if (!b.TargetEquals(n(snapshot).Target, target) || !b.Rules.Primitives.IsConfiguration(captured = n(snapshot).Configuration, 'ListRolePermissionConfiguration')
            || n(snapshot).InheritedGrants === null || n(n(snapshot).InheritedGrants).length > NativeComponentPermissionRules.MaxPrincipals)
            invalid('The permission response does not match the Data List target.');
        const configuration = captured;
        b.Rules.ValidateConfiguration(target, configuration);
        if (configuration.BreakInherit ? n(snapshot).InheritedFrom !== null || n(n(snapshot).InheritedGrants).length !== 0
            : !b.ApplicationEquals(n(snapshot).InheritedFrom, { AppID: n(target).AppID, ListSetID: target.ListSetID }))
            invalid('The Data List permission inheritance does not match its application.');
        for (const grant of n(n(snapshot).InheritedGrants)) {
            if (grant === null || !b.Rules.Primitives.EnumIsDefined(grant.Role, nativePermissionMemberType('PermissionGrant', 'Role')))
                invalid('Invalid inherited Data List permissions.');
            b.Rules.ValidatePrincipal(target, n(grant).Principal);
        }
        return n(snapshot);
    }
    Equivalent(left, right) { return equivalentNativeDataListPermissionConfigurations(left, right, this.Bindings.Rules); }
    async EnsureAsync(context, reference, cancellationToken) {
        const b = this.Bindings;
        let confirmedResult = null;
        try {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved Data List plan disappeared.');
            const node = b.Validator.Resolve(tree, reference), data = n(node.Contract).DataListPermissions;
            if (data === null)
                return null;
            const changes = NativeDataListPermissionChanges.FromData(data, b.Definition);
            changes.Validate();
            const operation = b.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId) ?? invalid('Permissions require a saved Data List definition.');
            let saved = null;
            if (node.Kind !== 'datalist-plan' || operation.Phase !== 'Saved' || (saved = operation.SavedDefinition) === null)
                invalid('Permissions require a verified Data List save.');
            const previous = operation.DataListPermissions;
            if (previous?.Status === 'Applied' || previous === null && operation.PermissionsApplied)
                return { Status: 'Applied', Error: null };
            const objectResult = NativeDataListDesignPlanProgressCore.ReadObjectResult(n(saved), b.ListProgressPrimitives), target = this.TargetIdentity(context, objectResult.ListId, objectResult.ListType);
            if (!nativeDesignObjectRefEquals(operation.ResourceRef, new NativeDesignObjectRef('datalist', target.ID)))
                invalid('The saved Data List permission target changed.');
            const host = b.GetAppResources(context) ?? (() => { throw new NativeChildRuntimeError('NotSupportedException', 'Component permissions are unavailable.'); })();
            const snapshot = await this.ReadAsync(host, target, cancellationToken);
            if (previous !== null && !b.TargetEquals(previous.Target, target))
                invalid('The persisted Data List permission target changed.');
            const desired = previous?.Status === 'Unknown' ? previous.Configuration : changes.Merge(b.CastListConfiguration(snapshot.Configuration), snapshot.InheritedGrants, { AppID: target.AppID, ListSetID: target.ListSetID });
            b.Rules.ValidateConfiguration(target, desired);
            if (this.Equivalent(b.CastListConfiguration(snapshot.Configuration), desired)) {
                confirmedResult = { Status: 'Applied', Error: null };
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues.Applied);
                await this.PersistAsync(context, reference, new NativeDataListPermissionSave(target, desired, 'Applied'), cancellationToken);
                return confirmedResult;
            }
            if (previous?.Status === 'Unknown')
                return { Status: 'Unknown', Error: { Code: 'datalist_permissions_unknown', Message: 'The Data List definition is saved, but its permission outcome could not be verified. No write was repeated.' } };
            await this.PersistAsync(context, reference, new NativeDataListPermissionSave(target, desired, 'Unknown'), cancellationToken);
            b.RuntimeState(context).ResetConfirmedPermissionStatus(reference);
            const result = await host.ApplyComponentPermissionsAsync({ Target: target, Configuration: desired }, cancellationToken), status = n(result).Status;
            if (status === 'Applied' || status === 'Rejected' || status === 'Failed') {
                confirmedResult = result;
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues[n(result).Status]);
                await this.PersistAsync(context, reference, new NativeDataListPermissionSave(target, desired, n(result).Status), cancellationToken);
                return confirmedResult;
            }
            return { Status: 'Unknown', Error: { Code: 'datalist_permissions_unknown', Message: 'The Data List definition is saved, but the permission outcome is unknown.' } };
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(cancellationToken) || this.Is(error, 'OutOfMemoryException'))
                throw error;
            n(context.Logger).LogWarning(error, 'Data List permission processing or receipt persistence failed for {NodeId}.', n(reference).NodeId);
            return confirmedResult ?? { Status: 'Unknown', Error: { Code: 'datalist_permissions_unverified', Message: 'The Data List definition is saved, but permission application could not be confirmed.' } };
        }
    }
    Is(error, family) { return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family); }
    async PersistAsync(context, reference, receipt, cancellationToken) {
        const b = this.Bindings;
        for (let retry = 0; retry < 3; retry++) {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved Data List plan disappeared.');
            b.Validator.Resolve(tree, reference);
            const operations = b.Dictionary.CopyOperationsOrdinal(n(n(tree.Revision).Execution).Operations);
            b.Dictionary.SetOperation(operations, reference.NodeId, b.Rules.Primitives.WithRecord(n(b.Dictionary.Get(operations, reference.NodeId)), () => ({ DataListPermissions: receipt })));
            const updated = b.Rules.Primitives.WithRecord(tree, () => ({ Revision: b.Rules.Primitives.WithRecord(n(tree.Revision), () => ({ Execution: b.Rules.Primitives.WithRecord(n(n(tree.Revision).Execution), () => ({ Operations: operations })) })) }));
            if (await n(context.DesignPlans).TrySaveAsync(updated, n(tree.Revision).VersionNo, cancellationToken))
                return;
        }
        invalid('Data List permission progress could not be persisted.');
    }
}
