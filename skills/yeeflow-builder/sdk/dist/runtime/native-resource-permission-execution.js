import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeResourcePermissionChanges, NativeResourcePermissionSave, equivalentNativeResourcePermissionConfigurations, nativePermissionApplyStatusClrValues, NativeJsonDictionary, getRequiredApplicationScopeFromToolContext, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original ResourcePermissionExecution Source, including independent permission receipts and optimistic persistence. */
export class NativeResourcePermissionExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Target(context, kind, id) {
        const scope = getRequiredApplicationScopeFromToolContext(context), target = { Component: NativeResourcePermissionChanges.Component(kind), AppID: scope.AppId, ListSetID: scope.ListSetId, ID: id, ParentListID: null };
        this.Bindings.Rules.ValidateTarget(target);
        return target;
    }
    async ReadAsync(host, target, cancellationToken) {
        const snapshot = await host.GetComponentPermissionsAsync({ Target: target }, cancellationToken);
        if (snapshot === null || !this.Bindings.TargetEquals(snapshot.Target, target))
            invalid('Permission response targets another component.');
        this.Bindings.Rules.ValidateConfiguration(target, n(snapshot).Configuration);
        return n(snapshot);
    }
    Equivalent(left, right) { return equivalentNativeResourcePermissionConfigurations(left, right, this.Bindings.Rules); }
    async EnsureAsync(context, reference, cancellationToken) {
        let confirmed = null;
        const b = this.Bindings;
        try {
            const tree = await n(context.DesignPlans).GetAsync(context.Task.TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved component plan disappeared.');
            const node = b.Validator.Resolve(tree, reference), data = n(node.Contract).ComponentPermissions;
            if (data === null)
                return null;
            const changes = NativeResourcePermissionChanges.FromData(data, b.Rules);
            changes.Validate(node.Kind, getRequiredApplicationScopeFromToolContext(context));
            const operation = b.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId) ?? invalid('Permissions require a saved component definition.');
            let resource = null;
            if (operation.Phase !== 'Saved' || operation.SavedDefinition === null || (resource = operation.ResourceRef) === null || (resource.Kind ?? '') + '-plan' !== node.Kind)
                invalid('Permissions require a verified component save.');
            const previous = operation.ComponentPermissions;
            if (previous?.Status === 'Applied')
                return { Status: 'Applied', Error: null };
            const target = this.Target(context, node.Kind, n(resource).Id);
            if (previous !== null && !b.TargetEquals(previous.Target, target))
                invalid('The prepared component permission target changed.');
            const host = b.GetAppResources(context) ?? (() => { throw new NativeChildRuntimeError('NotSupportedException', 'Component permissions are unavailable.'); })();
            const current = await this.ReadAsync(host, target, cancellationToken);
            let resolved = changes;
            if (previous?.Status !== 'Unknown' && this.HasGroupRefs(changes)) {
                changes.ValidateGroupDependencies(tree, node);
                for (const id of nativeListEnumerable(node.ExecutionDependsOn))
                    if (!b.Dictionary.ContainsKey(n(n(tree.Revision).Execution).SavedObjects, id))
                        invalid('Save the approved permission dependencies before resolving groups.');
                const bindings = new NativeJsonDictionary({ kind: 'string' });
                for (const groupRef of changes.GroupRefs) {
                    const group = await n(context.SharedResources).ResolveAsync(groupRef, 'usergroup', getRequiredApplicationScopeFromToolContext(context), cancellationToken);
                    b.Rules.PositiveID(n(group).Id);
                    bindings.add(groupRef, n(group).Id);
                }
                resolved = changes.BindGroups({ Get: key => b.Dictionary.Get(bindings, key) }, getRequiredApplicationScopeFromToolContext(context));
            }
            const desired = previous?.Status === 'Unknown' ? previous.Configuration : resolved.Merge(current.Configuration);
            b.Rules.ValidateConfiguration(target, desired);
            if (this.Equivalent(current.Configuration, desired)) {
                confirmed = { Status: 'Applied', Error: null };
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues.Applied);
                await this.PersistAsync(context, reference, new NativeResourcePermissionSave(target, desired, 'Applied'), cancellationToken);
                return confirmed;
            }
            if (previous?.Status === 'Unknown')
                return { Status: 'Unknown', Error: { Code: 'component_permissions_unknown', Message: 'The permission outcome could not be verified. No write was repeated.' } };
            await this.PersistAsync(context, reference, new NativeResourcePermissionSave(target, desired, 'Unknown'), cancellationToken);
            b.RuntimeState(context).ResetConfirmedPermissionStatus(reference);
            const result = await host.ApplyComponentPermissionsAsync({ Target: target, Configuration: desired }, cancellationToken);
            if (result !== null && (result.Status === 'Applied' || result.Status === 'Rejected' || result.Status === 'Failed')) {
                confirmed = result;
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues[result.Status]);
                await this.PersistAsync(context, reference, new NativeResourcePermissionSave(target, desired, result.Status), cancellationToken);
                return confirmed;
            }
            return { Status: 'Unknown', Error: { Code: 'component_permissions_unknown', Message: 'The definition is saved, but the permission outcome is unknown.' } };
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(cancellationToken) || this.Is(error, 'OutOfMemoryException'))
                throw error;
            n(context.Logger).LogWarning(error, 'Component permission processing failed for {NodeId}.', n(reference).NodeId);
            return confirmed ?? { Status: 'Unknown', Error: { Code: 'component_permissions_unverified', Message: 'The definition is saved, but permission application could not be confirmed.' } };
        }
    }
    HasGroupRefs(changes) { for (const _reference of changes.GroupRefs)
        return true; return false; }
    Is(error, family) { return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family); }
    async PersistAsync(context, reference, receipt, cancellationToken) {
        const b = this.Bindings;
        for (let retry = 0; retry < 3; retry++) {
            const tree = await n(context.DesignPlans).GetAsync(context.Task.TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved component plan disappeared.');
            b.Validator.Resolve(tree, reference);
            const operations = b.Dictionary.CopyOperationsOrdinal(n(n(tree.Revision).Execution).Operations);
            const prior = b.Dictionary.Get(operations, reference.NodeId), updated = b.Rules.Primitives.WithRecord(n(prior), () => ({ ComponentPermissions: receipt }));
            b.Dictionary.SetOperation(operations, reference.NodeId, updated);
            const next = b.Rules.Primitives.WithRecord(tree, () => ({ Revision: b.Rules.Primitives.WithRecord(n(tree.Revision), () => ({ Execution: b.Rules.Primitives.WithRecord(n(n(tree.Revision).Execution), () => ({ Operations: operations })) })) }));
            if (await n(context.DesignPlans).TrySaveAsync(next, n(tree.Revision).VersionNo, cancellationToken))
                return;
        }
        invalid('Component permission progress could not be persisted.');
    }
}
