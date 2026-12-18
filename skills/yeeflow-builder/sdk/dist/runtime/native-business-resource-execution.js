import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonSerializerError } from '../core/index.js';
import { validateNativeWorkflowReportSource } from './native-workflow-report-source.js';
import { contentDigest } from '../contracts/content-digest.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeBusinessResourceBaselines } from './native-business-resource-baselines.js';
import { NativeBusinessResourceExecutionCore, NativeCopilotDeploymentExecutionCore, NativeSharedResourceExecutionCore, NativeDesignPlanTree as Tree, NativeBusinessResourceBaselineCore, equivalentNativeBusinessResourceDefinitions, nativeBusinessResourceOperationId, NativeAppExecutionPlan, NativeDesignPlanSaveResult, createNativeDesignPlanOperationRecord, createNativePlanRef, NativeDataListDesignPlanProgressCore, hasNativeDashboardSourceExtension, nativeDesignObjectRefEquals, nativeApplicationScopeEquals, nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, resolveNativeDesignPlanCopilotTargets, NativeDataListObjectKind, NativeDesignPlanAgentTypes as Types, nativeDesignPlanJsonPolicy } from '../core/index.js';
function invalid(message, inner) {
    const error = new NativeChildRuntimeError('InvalidDataException', message);
    if (inner !== undefined)
        error.cause = inner;
    throw error;
}
/** Entire Source BusinessResourceExecution; identity/save delegates are the original Func arguments. */
export class NativeBusinessResourceExecution {
    Baselines;
    Bindings;
    Dependencies;
    Core;
    SharedResources;
    constructor(Baselines, Bindings, Dependencies) {
        this.Baselines = Baselines;
        this.Bindings = Bindings;
        this.Dependencies = Dependencies;
        this.Core = new NativeBusinessResourceExecutionCore(Baselines.Validator, Bindings.Dictionary, Bindings.Numbers);
        this.SharedResources = new NativeSharedResourceExecution(this);
    }
    OperationId(tenantId, tree, reference, operation) { return this.Core.OperationId(tenantId, tree, reference, operation); }
    OperationIdForReference(tenantId, reference, operation) { return nativeBusinessResourceOperationId(tenantId, reference, operation, this.Bindings.Numbers); }
    async SavedOperationIdAsync(context, reference, ct) {
        const tree = await this.LoadTree(context, reference, ct), node = this.Baselines.Validator.Resolve(tree, reference);
        return this.Bindings.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, n(node).NodeId)?.OperationId
            ?? invalid('The saved resource operation is unavailable.');
    }
    async ReplayAsync(context, reference, ct) {
        const tree = await this.LoadTree(context, reference, ct);
        return await this.ReplayForNodeAsync(context, tree, this.Baselines.Validator.Resolve(tree, reference), ct);
    }
    async ReplayForNodeAsync(context, tree, node, ct) {
        const dictionary = this.Bindings.Dictionary;
        const conflict = dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, n(node).NodeId);
        if (conflict.found && n(conflict.value).Phase === 'Conflict')
            return NativeToolExecutionResult.Reject('resource_baseline_conflict', 'The resource update was rejected without writing. Create and approve a new plan from the current resource.');
        const pendingLookup = dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, node.NodeId);
        const prepared = pendingLookup.value;
        if (prepared?.Phase === 'Prepared' && prepared.ResourceRef?.Kind === 'workflow' && prepared.PreparedDefinition !== null && node.Contract?.WorkflowReportSource) {
            try {
                const workflow = this.Deserialize(prepared.PreparedDefinition, this.Baselines.Bindings.DefinitionTypes.Workflow)
                    ?? invalid('The prepared Workflow definition is missing.');
                validateNativeWorkflowReportSource(node.Contract.WorkflowReportSource, workflow);
            }
            catch (error) {
                if (error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException'
                    || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
                    return NativeToolExecutionResult.Reject('workflow_report_source_revision_required', 'The prepared Workflow request cannot satisfy the approved Form Report bindings. ' + error.message
                        + ' Create and approve a new plan for the affected Workflow and Form Report before retrying.', { retryable: false });
                throw error;
            }
        }
        if (pendingLookup.found && (n(pendingLookup.value).Phase === 'Saving' || n(pendingLookup.value).Phase === 'Unknown') && n(pendingLookup.value).PreparedDefinition !== null) {
            let pending = n(pendingLookup.value);
            const prepared = pending.PreparedDefinition;
            try {
                let current = await this.Baselines.ReadCurrentAsync(context, node, pending.ResourceRef, ct);
                if (!await this.EquivalentAsync(context, node, current, prepared, false, ct))
                    return NativeToolExecutionResult.Reject('resource_save_outcome_unknown', 'The previous save could not be verified; no save was repeated.');
                if (node.PlannerAgentType === Types.Connection)
                    current = await this.Dependencies.ConnectionSaveVerification.RedactDefinitionAsync(context, node, current, ct);
                pending = { ...pending, Phase: 'Saved', SavedDefinition: current, Verification: 'ReadVerified' };
                await this.Persist(context, pending.PlanRef, pending, ct);
                tree = await this.LoadTree(context, pending.PlanRef, ct);
            }
            catch (error) {
                if (this.Cancelled(error, ct) || this.Bindings.Exceptions.Is(error, 'OutOfMemoryException'))
                    throw error;
                this.LogOperationFailure(context, pending.PlanRef, pending.OperationId, pending.ResourceRef, 'ReplayRecovery', error);
                return NativeToolExecutionResult.Reject('resource_save_outcome_unknown', 'The previous save could not be verified; no save was repeated.');
            }
        }
        let needsProgressRegistration = false;
        const savedLookup = dictionary.TryGetValue(n(n(tree.Revision).Execution).SavedObjects, node.NodeId);
        let saved = savedLookup.value;
        if (!savedLookup.found) {
            const lookup = dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, node.NodeId);
            if (!lookup.found || n(lookup.value).Phase !== 'Saved' || n(lookup.value).ResourceRef === null)
                return null;
            saved = new NativeDesignPlanSaveResult(n(lookup.value).RunId, n(lookup.value).ResourceRef);
            needsProgressRegistration = true;
        }
        const reference = dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.PlanRef ?? createNativePlanRef(node.RevisionId, node.NodeId);
        const permissions = n(node.Contract).WorkflowPermissions !== null ? await this.Baselines.Dependencies.Permissions.Workflow.EnsureAsync(context, reference, ct)
            : node.Kind === 'datalist-plan' ? await this.Baselines.Dependencies.Permissions.DataList.EnsureAsync(context, reference, ct)
                : node.Contract.ComponentPermissions !== null ? await this.Baselines.Dependencies.Permissions.Component.EnsureAsync(context, reference, ct) : null;
        const id = this.OperationId(n(context.Task).TenantId, tree, reference, NativeAppExecutionPlan.Target(tree, node) === null ? 'create' : 'update');
        let workflowKey = null, targetKey = n(n(saved).ObjectRef).Id;
        const portalReceipt = n(saved).ObjectRef.Kind === 'service-portal' ? dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, node.NodeId) : null;
        if (portalReceipt?.found && n(portalReceipt.value).SavedDefinition !== null) {
            const definition = n(portalReceipt.value).SavedDefinition;
            if (definition.tryGetProperty('Portal') === undefined)
                targetKey = this.Deserialize(definition, this.Bindings.ServicePortalExecutionResultType)?.Name ?? targetKey;
            else {
                const portal = this.Deserialize(definition, this.Baselines.Bindings.DefinitionTypes.ServicePortal);
                targetKey = (portal === null ? null : n(portal.Portal).Name) ?? targetKey;
            }
        }
        const workflowReceipt = n(saved).ObjectRef.Kind === 'workflow' ? dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, node.NodeId) : null;
        if (workflowReceipt?.found && n(workflowReceipt.value).SavedDefinition !== null)
            workflowKey = this.Deserialize(n(workflowReceipt.value).SavedDefinition, this.Baselines.Bindings.DefinitionTypes.Workflow)?.Key ?? null;
        await this.SharedResources.RegisterAsync(context, node, n(n(saved).ObjectRef), id, ct, dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.SavedDefinition ?? null);
        if (needsProgressRegistration)
            await this.Dependencies.DesignPlanProgress.RecordSavedAsync(context, reference, n(n(saved).ObjectRef), n(saved).RunId, ct);
        const publication = await this.Dependencies.BusinessResourcePublication.PublishAsync(context, reference, ct);
        const definitionSaved = dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.Verification !== NativeCopilotDeploymentExecutionCore.ExistingSourceVerification;
        const listResult = node.Kind === 'datalist-plan' ? dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.SavedDefinition ?? null : null;
        const listExecution = listResult === null ? null : NativeDataListDesignPlanProgressCore.ReadObjectResult(listResult, this.Bindings.ListProgressPrimitives);
        const portalResult = n(saved).ObjectRef.Kind === 'service-portal' ? dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.SavedDefinition ?? null : null;
        const portalExecution = portalResult !== null && portalResult.tryGetProperty('Portal') === undefined ? this.Deserialize(portalResult, this.Bindings.ServicePortalExecutionResultType) : null;
        const alreadyMatches = portalExecution?.Outcome === 'already_matches';
        return NativeToolExecutionResult.Ok({ saved: !alreadyMatches, definitionSaved: definitionSaved && !alreadyMatches, status: 'completed', replayed: true, workflowKey,
            executionResult: listExecution ?? portalExecution, sampleRecordIds: listExecution === null ? null
                : [...select(where(listExecution.SavedObjects, item => n(item).Kind === NativeDataListObjectKind.SampleRecords), item => n(item).ObjectId)],
            permissions, publication, resourceRef: n(saved).ObjectRef, operationId: id, targetKey,
            workflowId: n(saved).ObjectRef.Kind === 'workflow' ? n(saved).ObjectRef.Id : null, runId: this.Baselines.Bindings.FormatInt64Invariant(n(saved).RunId) });
    }
    async ResumePreparedAsync(context, tree, node, type, identity, save, ct) {
        const replay = await this.ReplayForNodeAsync(context, tree, node, ct);
        if (replay !== null)
            return replay;
        const lookup = this.Bindings.Dictionary.TryGetValue(n(n(tree.Revision).Execution).Operations, n(node).NodeId);
        if (!lookup.found || n(lookup.value).Phase !== 'Prepared' || n(lookup.value).PreparedDefinition === null)
            return null;
        const operation = n(lookup.value), definition = this.Deserialize(operation.PreparedDefinition, type) ?? invalid('Prepared resource definition is invalid.');
        const saved = await this.SaveAsync(context, operation.PlanRef, definition, type, identity, save, ct);
        if (node.Kind === 'datalist-plan' || n(node.Contract).WorkflowPermissions !== null)
            return await this.ReplayAsync(context, operation.PlanRef, ct);
        await this.Dependencies.DesignPlanProgress.RecordSavedAsync(context, operation.PlanRef, identity(saved), operation.RunId, ct);
        return await this.ReplayAsync(context, operation.PlanRef, ct);
    }
    async BaselineAsync(context, tree, node, type, ct) {
        const baseline = await this.Baselines.ResolveAsync(context, tree, node, ct);
        if (baseline !== null && this.Baselines.Bindings.Serialization.TypeEquals(type, this.Baselines.Bindings.DefinitionTypes.DataList))
            return this.Baselines.ReadDataListDefinition(baseline.Definition);
        return baseline === null ? null : this.Baselines.Bindings.Serialization.Deserialize(baseline.Definition, type, nativeDesignPlanJsonPolicy) ?? invalid('The approved business baseline is invalid.');
    }
    async RegisterExistingCopilotAsync(context, reference, resource, definition, ct) {
        const tree = await this.LoadTree(context, reference, ct), node = this.Baselines.Validator.Resolve(tree, reference);
        if (!nativeDesignObjectRefEquals(NativeAppExecutionPlan.Target(tree, node), resource) || !NativeCopilotDeploymentExecutionCore.IsDeploymentOnly(tree, node))
            invalid('Only a deployment-only plan may bind an existing Copilot without saving.');
        if (this.Bindings.Dictionary.ContainsKey(n(n(tree.Revision).Execution).Operations, node.NodeId))
            invalid('An existing definition operation must be recovered before deployment.');
        await this.SharedResources.ValidateBeforeSaveAsync(context, node, resource, ct);
        const operationId = this.OperationIdForReference(n(context.Task).TenantId, reference, 'update'), hash = contentDigest(definition.getRawText());
        await this.Persist(context, reference, createNativeDesignPlanOperationRecord({ OperationId: operationId, PlanRef: reference, Phase: 'Saved', RunId: n(context.Task).RunId,
            ResourceRef: resource, RequestHash: hash, SavedDefinition: definition, Verification: NativeCopilotDeploymentExecutionCore.ExistingSourceVerification }), ct);
    }
    async SaveAsync(context, reference, definition, type, identity, save, ct, readCurrent = null, retainPreparedDefinition = true) {
        const tree = await this.LoadTree(context, reference, ct), node = this.Baselines.Validator.Resolve(tree, reference);
        const prior = this.Bindings.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, n(node).NodeId);
        reference = prior?.PlanRef ?? createNativePlanRef(node.RevisionId, node.NodeId);
        const operationId = prior?.OperationId ?? this.OperationIdForReference(n(context.Task).TenantId, reference, NativeAppExecutionPlan.Target(tree, node) === null ? 'create' : 'update');
        if (prior !== null) {
            if (prior.Phase === 'Saved' && prior.SavedDefinition !== null) {
                const replayed = this.Deserialize(prior.SavedDefinition, type) ?? invalid('Saved operation receipt is invalid.');
                await this.SharedResources.RegisterAsync(context, node, identity(replayed), operationId, ct, prior.SavedDefinition);
                return replayed;
            }
            if (prior.PreparedDefinition !== null)
                definition = this.Deserialize(prior.PreparedDefinition, type) ?? invalid('Prepared save is invalid.');
            if (prior.PreparedDefinition === null && prior.RequestHash !== contentDigest(this.Serialize(definition, type).getRawText()))
                invalid('The prepared host request cannot be reconstructed unchanged; verify the unknown save outcome.');
            if (prior.Phase === 'Saving' || prior.Phase === 'Unknown') {
                let verified = false, recovered;
                try {
                    let current = readCurrent === null ? await this.Baselines.ReadCurrentAsync(context, node, prior.ResourceRef, ct) : await readCurrent(ct);
                    if (await this.EquivalentAsync(context, node, current, prior.PreparedDefinition ?? this.Serialize(definition, type), false, ct)) {
                        if (node.PlannerAgentType === Types.Connection)
                            current = await this.Dependencies.ConnectionSaveVerification.RedactDefinitionAsync(context, node, current, ct);
                        recovered = this.Deserialize(current, type) ?? invalid('Recovered save is invalid.');
                        await this.Persist(context, reference, { ...prior, Phase: 'Saved', SavedDefinition: current, Verification: 'ReadVerified' }, ct);
                        verified = true;
                    }
                }
                catch (error) {
                    if (this.Cancelled(error, ct) || this.Bindings.Exceptions.Is(error, 'OutOfMemoryException'))
                        throw error;
                    this.LogOperationFailure(context, reference, operationId, prior.ResourceRef, 'PriorSaveRecovery', error);
                }
                if (verified) {
                    await this.SharedResources.RegisterAsync(context, node, identity(recovered), operationId, ct, this.Serialize(recovered, type));
                    return recovered;
                }
                invalid('The prior save outcome is unknown. Verify the target before retrying; no save was repeated.');
            }
        }
        if (node.Contract?.WorkflowReportSource && this.Baselines.Bindings.DefinitionTypes.Workflow.is(definition))
            validateNativeWorkflowReportSource(node.Contract.WorkflowReportSource, definition);
        const resource = identity(definition);
        await this.SharedResources.ValidateBeforeSaveAsync(context, node, resource, ct);
        const approvedTarget = NativeAppExecutionPlan.Target(tree, node);
        if (approvedTarget !== null && approvedTarget.Kind !== 'application' && !nativeDesignObjectRefEquals(approvedTarget, resource))
            invalid('The save payload differs from the approved resource target.');
        const payload = this.Serialize(definition, type);
        if (resource.Kind === 'dashboard') {
            const extension = payload.tryGetProperty('Ext2');
            if (!extension || !hasNativeDashboardSourceExtension(extension))
                invalid('Dashboard saves require Ext2.src to be true.');
            if (approvedTarget !== null) {
                const current = (await this.Baselines.ReadCurrentAsync(context, node, approvedTarget, ct)).tryGetProperty('Ext2');
                if (!current || !hasNativeDashboardSourceExtension(current))
                    invalid('The current Dashboard must have Ext2.src set to true before it can be updated.');
                if (!equivalentNativeBusinessResourceDefinitions(current, extension, this.Bindings.JsonDomHashContext))
                    invalid('The Dashboard Ext2 differs from the save payload. Reload the Dashboard before updating it.');
            }
        }
        const record = createNativeDesignPlanOperationRecord({ OperationId: operationId, PlanRef: reference, Phase: 'Prepared', RunId: prior?.RunId ?? n(context.Task).RunId,
            ResourceRef: identity(definition), PreparedDefinition: retainPreparedDefinition ? payload : null, RequestHash: contentDigest(payload.getRawText()) });
        if (prior !== null && prior.RequestHash !== record.RequestHash)
            invalid('The prepared save request changed; retry the original approved payload.');
        await this.Persist(context, reference, record, ct);
        await this.Persist(context, reference, { ...record, Phase: 'Saving' }, ct);
        let result, verification = 'HostAcknowledged';
        try {
            result = await save(definition, ct);
        }
        catch (saveError) {
            if (this.Bindings.Exceptions.Is(saveError, 'DataListUpdateConflictException')) {
                await this.Persist(context, reference, { ...record, Phase: 'Conflict', Verification: 'NoWrite' }, ct);
                throw saveError;
            }
            if (this.Cancelled(saveError, ct) || this.Bindings.Exceptions.Is(saveError, 'OutOfMemoryException'))
                throw saveError;
            this.LogOperationFailure(context, reference, operationId, record.ResourceRef, 'HostSave', saveError);
            let recovered = null;
            try {
                const current = readCurrent === null ? await this.Baselines.ReadCurrentAsync(context, node, record.ResourceRef, ct) : await readCurrent(ct);
                if (await this.EquivalentAsync(context, node, current, payload, false, ct))
                    recovered = current;
            }
            catch (readError) {
                if (this.Cancelled(readError, ct) || this.Bindings.Exceptions.Is(readError, 'OutOfMemoryException'))
                    throw readError;
                this.LogOperationFailure(context, reference, operationId, record.ResourceRef, 'SaveFailureRecovery', readError);
            }
            if (recovered === null) {
                await this.Persist(context, reference, { ...record, Phase: 'Unknown' }, ct);
                invalid('The host save outcome is unknown. No automatic save retry is allowed.', saveError);
            }
            verification = 'ReadVerified';
            result = this.Deserialize(recovered, type) ?? invalid('The recovered host definition is invalid.');
        }
        if (!nativeDesignObjectRefEquals(identity(result), record.ResourceRef))
            invalid('Host save returned another resource identity; outcome requires verification.');
        let savedDefinition = this.Serialize(result, type);
        if (!await this.EquivalentAsync(context, node, savedDefinition, payload, true, ct)) {
            let verified = null;
            try {
                const current = readCurrent === null ? await this.Baselines.ReadCurrentAsync(context, node, record.ResourceRef, ct) : await readCurrent(ct);
                if (await this.EquivalentAsync(context, node, current, payload, false, ct))
                    verified = current;
            }
            catch (error) {
                if (this.Cancelled(error, ct) || this.Bindings.Exceptions.Is(error, 'OutOfMemoryException'))
                    throw error;
                this.LogOperationFailure(context, reference, operationId, record.ResourceRef, 'ChangedResponseRecovery', error);
            }
            if (verified === null)
                invalid('Host returned a changed definition. Save outcome requires domain verification; no automatic retry is allowed.');
            savedDefinition = verified;
            result = this.Deserialize(savedDefinition, type) ?? invalid('The verified host definition is invalid.');
            verification = 'ReadVerified';
        }
        if (node.PlannerAgentType === Types.Connection) {
            savedDefinition = await this.Dependencies.ConnectionSaveVerification.RedactDefinitionAsync(context, node, savedDefinition, ct);
            result = this.Deserialize(savedDefinition, type) ?? invalid('Redacted connection receipt is invalid.');
        }
        await this.Persist(context, reference, { ...record, Phase: 'Saved', SavedDefinition: savedDefinition, Verification: verification }, ct);
        await this.SharedResources.RegisterAsync(context, node, identity(result), operationId, ct, savedDefinition);
        return result;
    }
    LogOperationFailure(context, reference, operationId, resource, stage, error) {
        n(context.Logger).LogWarning(error, 'Business resource operation failed. Stage={Stage} TenantId={TenantId} ChatId={ChatId} PlanId={PlanId} RunId={RunId} RevisionId={RevisionId} NodeId={NodeId} OperationId={OperationId} ResourceKind={ResourceKind} ResourceId={ResourceId} ErrorMessage={ErrorMessage}', stage, n(context.Task).TenantId, n(context.Task).ChatId, n(context.Task).PlanId, n(context.Task).RunId, n(reference).RevisionId, reference.NodeId, operationId, resource?.Kind ?? null, resource?.Id ?? null, this.Bindings.Exceptions.Message(error));
    }
    async EquivalentAsync(context, node, left, right, acknowledged, ct) {
        if (n(node).PlannerAgentType === Types.Connection)
            return await this.Dependencies.ConnectionSaveVerification.EquivalentAsync(context, node, left, right, acknowledged, ct);
        if (node.PlannerAgentType === Types.ServicePortal) {
            const tree = await this.LoadTree(context, createNativePlanRef(node.RevisionId, node.NodeId), ct);
            const baseline = await this.BaselineAsync(context, tree, node, this.Baselines.Bindings.DefinitionTypes.ServicePortal, ct);
            return this.Dependencies.ServicePortalSaveVerification.Equivalent(left, right, baseline);
        }
        return equivalentNativeBusinessResourceDefinitions(left, right, this.Bindings.JsonDomHashContext);
    }
    async LoadTree(context, reference, ct) {
        return await n(n(context).DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, ct) ?? invalid('Approved plan disappeared.');
    }
    async Persist(context, reference, record, ct) {
        for (let attempt = 0; attempt < 3; attempt++) {
            const tree = await this.LoadTree(context, reference, ct);
            this.Baselines.Validator.Resolve(tree, reference);
            const operations = this.Bindings.Dictionary.CopyOperationsOrdinal(n(n(tree.Revision).Execution).Operations);
            const existing = this.Bindings.Dictionary.TryGetValue(operations, n(reference).NodeId);
            if (existing.found && n(existing.value).Phase === 'Saved')
                return;
            this.Bindings.Dictionary.SetOperation(operations, reference.NodeId, record);
            const updated = new Tree({ ...n(tree.Revision), Execution: { ...n(tree.Revision.Execution), Operations: operations } }, tree.Nodes);
            if (await n(context.DesignPlans).TrySaveAsync(updated, tree.Revision.VersionNo, ct))
                return;
        }
        invalid('Operation progress could not be persisted.');
    }
    Deserialize(definition, type) { return this.Baselines.Bindings.Serialization.Deserialize(definition, type, 'context'); }
    Serialize(definition, type) { return this.Baselines.Bindings.Serialization.SerializeToElement(definition, type, 'context'); }
    Cancelled(error, ct) { return this.Bindings.Exceptions.Is(error, 'OperationCanceledException') && this.Bindings.Exceptions.IsCancellationRequested(ct); }
}
/** Entire async SharedResourceExecution methods, using Root's complete SharedResourceContext implementation. */
export class NativeSharedResourceExecution {
    Execution;
    constructor(Execution) {
        this.Execution = Execution;
    }
    async ValidateBeforeSaveAsync(context, node, identity, ct) {
        const type = NativeSharedResourceExecutionCore.ResourceType(node, n(identity).Kind);
        if (type === null)
            return;
        const scope = NativeBusinessResourceBaselineCore.Scope(context), data = await n(context.SharedResources).ReadAsync(ct);
        const prior = this.Execution.Baselines.Validator.Bindings.Query.SingleOrDefault(data.Resources, value => n(value).Ref === n(node).Key);
        if (prior !== null && (n(prior).Id !== identity.Id || prior.Type !== type || !nativeApplicationScopeEquals(prior.Scope, scope)))
            invalid(`Resource reference '${node.Key ?? ''}' is already bound to another saved object; no host save was performed.`);
    }
    async RegisterAsync(context, node, identity, operationId, ct, savedDefinition = null) {
        const type = NativeSharedResourceExecutionCore.ResourceType(node, n(identity).Kind);
        if (type === null)
            return;
        let name = null;
        if (savedDefinition !== null) {
            const serializer = this.Execution.Baselines.Bindings.Serialization, types = this.Execution.Baselines.Bindings.DefinitionTypes;
            switch (identity.Kind) {
                case 'workflow':
                    name = serializer.Deserialize(savedDefinition, types.Workflow, 'context')?.Name ?? null;
                    break;
                case 'datalist':
                    if (n(node).Kind === 'datalist-plan')
                        name = NativeDataListDesignPlanProgressCore.ReadObjectResult(savedDefinition, this.Execution.Bindings.ListProgressPrimitives).Title;
                    break;
                case 'formreport': {
                    const value = serializer.Deserialize(savedDefinition, types.FormReport, 'context');
                    name = value === null ? null : n(value.ListInfo).Title;
                    break;
                }
                case 'datareport': {
                    const value = serializer.Deserialize(savedDefinition, types.DataReport, 'context');
                    name = value === null ? null : n(value.ListInfo).Title;
                    break;
                }
            }
        }
        await n(context.SharedResources).RegisterAsync([{ Ref: n(node).Key, Type: type, Id: identity.Id, Name: name ?? node.Title,
                OperationId: operationId, ProducerRunId: null, Scope: NativeBusinessResourceBaselineCore.Scope(context) }], ct);
    }
}
/** Entire async CopilotDeploymentExecution.ExecuteAsync; no definition generation/save is inserted. */
export class NativeCopilotDeploymentExecution {
    Execution;
    constructor(Execution) {
        this.Execution = Execution;
    }
    async ExecuteAsync(context, tree, node, host, ct) {
        const target = NativeAppExecutionPlan.Target(tree, node);
        resolveNativeDesignPlanCopilotTargets(n(node.Contract).CopilotDeployment, node.Contract.CopilotDeployments);
        let source;
        try {
            source = await n(host).GetAgentAsync(n(target).Id, ct);
        }
        catch (error) {
            if (this.Execution.Bindings.Exceptions.Is(error, 'OperationCanceledException') && this.Execution.Bindings.Exceptions.IsCancellationRequested(ct)
                || this.Execution.Bindings.Exceptions.Is(error, 'OutOfMemoryException'))
                throw error;
            return NativeToolExecutionResult.Reject('agent_load_failed', 'The current Copilot could not be loaded; deployment was not started.');
        }
        const scope = NativeBusinessResourceBaselineCore.Scope(context);
        if (source === null || source.Type !== 1 || this.Execution.Baselines.Bindings.FormatInt64Invariant(source.ID) !== n(target).Id
            || source.AppId !== null && source.AppId !== scope.AppId || source.ListSetId !== null && source.ListSetId !== scope.ListSetId)
            return NativeToolExecutionResult.Reject('invalid_copilot_source', 'The source must be the approved Copilot in the current application.');
        if (!source.IsPublished)
            return NativeToolExecutionResult.Reject('copilot_not_published', 'Publish the source Copilot before deploying it.');
        const reference = createNativePlanRef(node.RevisionId, node.NodeId);
        await this.Execution.RegisterExistingCopilotAsync(context, reference, target, this.Execution.Baselines.Bindings.Serialization.SerializeToElement(source, this.Execution.Baselines.Bindings.DefinitionTypes.AkAgent, 'context'), ct);
        return await this.Execution.ReplayAsync(context, reference, ct) ?? invalid('The existing Copilot deployment operation is unavailable.');
    }
}
