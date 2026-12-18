import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeWorkflowPermissionChanges, NativeWorkflowPermissionSave, equivalentNativeWorkflowPermissionConfigurations, nativePermissionApplyStatusClrValues, NativeJsonDictionary, getRequiredApplicationScopeFromToolContext, nativeListObject as n, anyNativeListSequence as any } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire WorkflowPermissionExecution, including original best-effort handling and distinct durable-write branches. */
export class NativeWorkflowPermissionExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ResolveTargetAsync(context, workflowKey, cancellationToken) {
        const scope = getRequiredApplicationScopeFromToolContext(context), metadata = await n(this.Bindings.GetWorkflows(context)).GetWorkflowMetadataAsync(workflowKey, cancellationToken);
        if (metadata === null)
            throw new NativeChildRuntimeError('KeyNotFoundException', 'An existing approval Workflow was not found. New Workflow permissions are applied by the Engine after definition saving.');
        if (metadata.WorkflowType !== 2 || metadata.Key !== workflowKey || metadata.AppId !== scope.AppId || metadata.ListSetId !== scope.ListSetId)
            invalid('The approval Workflow model does not match the current application.');
        const target = { Component: 'ApprovalForm', AppID: scope.AppId, ListSetID: scope.ListSetId, ID: metadata.ProcessModelID, ParentListID: null };
        this.Bindings.Rules.ValidateTarget(target);
        return target;
    }
    async ReadAsync(host, target, cancellationToken) {
        const snapshot = await n(host).GetComponentPermissionsAsync({ Target: target }, cancellationToken);
        let configuration = null;
        if (!this.Bindings.TargetEquals(n(snapshot).Target, target) || !this.Bindings.Rules.Primitives.IsConfiguration(configuration = n(snapshot).Configuration, 'WorkflowActionPermissionConfiguration'))
            invalid('The permission response does not match the approval Workflow target.');
        const config = configuration;
        this.Bindings.Rules.ValidateConfiguration(target, config);
        return config;
    }
    Equivalent(left, right) { return equivalentNativeWorkflowPermissionConfigurations(left, right, this.Bindings.Rules); }
    async EnsureAsync(context, reference, cancellationToken) {
        const b = this.Bindings;
        let confirmedResult = null;
        try {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved Workflow plan disappeared.');
            const node = b.Validator.Resolve(tree, reference), data = n(node.Contract).WorkflowPermissions;
            if (data === null)
                return null;
            const changes = NativeWorkflowPermissionChanges.FromData(data, b.Rules);
            changes.Validate(getRequiredApplicationScopeFromToolContext(context));
            const operation = b.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId) ?? invalid('Permissions require a saved Workflow definition.');
            if (operation.Phase !== 'Saved' || operation.SavedDefinition === null)
                invalid('Permissions require a verified Workflow save.');
            const previous = operation.WorkflowPermissions;
            if (previous?.Status === 'Applied')
                return { Status: 'Applied', Error: null };
            const workflow = b.DeserializeWorkflowContext(n(operation.SavedDefinition)) ?? invalid('The saved Workflow is invalid.');
            const host = b.GetAppResources(context) ?? (() => { throw new NativeChildRuntimeError('NotSupportedException', 'Component permissions are unavailable.'); })();
            if (workflow.WorkflowType !== 2)
                invalid('Only approval Workflows have action permissions.');
            const target = await this.ResolveTargetAsync(context, workflow.Key, cancellationToken), current = await this.ReadAsync(host, target, cancellationToken);
            if (previous !== null && !b.TargetEquals(previous.Target, target))
                invalid('The persisted Workflow permission target changed.');
            const desired = previous?.Status === 'Unknown' ? previous.Configuration : (await this.ResolveChangesAsync(context, tree, node, changes, cancellationToken)).Merge(current);
            b.Rules.ValidateConfiguration(target, desired);
            if (this.Equivalent(current, desired)) {
                confirmedResult = { Status: 'Applied', Error: null };
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues.Applied);
                await this.PersistAsync(context, reference, new NativeWorkflowPermissionSave(target, desired, 'Applied'), cancellationToken);
                return confirmedResult;
            }
            if (previous?.Status === 'Unknown')
                return { Status: 'Unknown', Error: { Code: 'workflow_permissions_unknown', Message: 'The Workflow definition is saved, but its permission outcome could not be verified. No write was repeated.' } };
            await this.PersistAsync(context, reference, new NativeWorkflowPermissionSave(target, desired, 'Unknown'), cancellationToken);
            b.RuntimeState(context).ResetConfirmedPermissionStatus(reference);
            const result = await host.ApplyComponentPermissionsAsync({ Target: target, Configuration: desired }, cancellationToken), status = n(result).Status;
            if (status === 'Applied' || status === 'Rejected' || status === 'Failed') {
                confirmedResult = result;
                b.RuntimeState(context).RecordConfirmedPermissionStatus(reference, nativePermissionApplyStatusClrValues[n(result).Status]);
            }
            const rejectionStatus = n(result).Status;
            if (rejectionStatus === 'Rejected' || rejectionStatus === 'Failed') {
                await this.PersistAsync(context, reference, new NativeWorkflowPermissionSave(target, desired, n(result).Status), cancellationToken);
                return result;
            }
            if (n(result).Status !== 'Applied')
                return { Status: 'Unknown', Error: { Code: 'workflow_permissions_unknown', Message: 'The Workflow definition is saved, but the permission outcome is unknown.' } };
            await this.PersistAsync(context, reference, new NativeWorkflowPermissionSave(target, desired, 'Applied'), cancellationToken);
            return confirmedResult;
        }
        catch (error) {
            if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(cancellationToken) || this.Is(error, 'OutOfMemoryException'))
                throw error;
            n(context.Logger).LogWarning(error, 'Workflow permission processing or receipt persistence failed for {NodeId}.', n(reference).NodeId);
            return confirmedResult ?? { Status: 'Unknown', Error: { Code: 'workflow_permissions_unverified', Message: 'The Workflow definition is saved, but permission application could not be confirmed.' } };
        }
    }
    async ResolveChangesAsync(context, tree, node, changes, cancellationToken) {
        const b = this.Bindings;
        if (!any(changes.GroupRefs, () => true))
            return changes;
        changes.ValidateGroupDependencies(tree, node);
        if (any(node.ExecutionDependsOn, id => !b.Dictionary.ContainsKey(n(n(tree.Revision).Execution).SavedObjects, id)))
            invalid('Save Workflow permission dependencies before resolving their groups.');
        const bindings = new NativeJsonDictionary({ kind: 'string' });
        for (const groupRef of changes.GroupRefs) {
            const group = await n(context.SharedResources).ResolveAsync(groupRef, 'usergroup', getRequiredApplicationScopeFromToolContext(context), cancellationToken);
            b.Rules.PositiveID(n(group).Id);
            bindings.add(groupRef, n(group).Id);
        }
        return changes.BindGroups({ Get: key => b.Dictionary.Get(bindings, key) }, getRequiredApplicationScopeFromToolContext(context));
    }
    Is(error, family) { return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family); }
    async PersistAsync(context, reference, receipt, cancellationToken) {
        const b = this.Bindings;
        for (let attempt = 0; attempt < 3; attempt++) {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, cancellationToken) ?? invalid('Approved Workflow plan disappeared.');
            b.Validator.Resolve(tree, reference);
            const operations = b.CopyOperationsDefault(n(n(tree.Revision).Execution).Operations);
            b.Dictionary.SetOperation(operations, reference.NodeId, b.Rules.Primitives.WithRecord(n(b.Dictionary.Get(operations, reference.NodeId)), () => ({ WorkflowPermissions: receipt })));
            const updated = b.Rules.Primitives.WithRecord(tree, () => ({ Revision: b.Rules.Primitives.WithRecord(n(tree.Revision), () => ({ Execution: b.Rules.Primitives.WithRecord(n(n(tree.Revision).Execution), () => ({ Operations: operations })) })) }));
            if (await n(context.DesignPlans).TrySaveAsync(updated, n(tree.Revision).VersionNo, cancellationToken))
                return;
        }
        invalid('Workflow permission progress could not be persisted.');
    }
}
