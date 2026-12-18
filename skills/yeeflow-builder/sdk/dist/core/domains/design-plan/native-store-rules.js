import { NativeJsonDomNode as JsonNode } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativePlanRefEquals } from '../../../contracts/native-task-runtime-state.js';
import { nativeDesignObjectRefEquals } from '../../../contracts/native-design-object-ref.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeDesignPlanAgentTypes as Types } from './native-single-node-design-plan-support.js';
import { NativeDesignPlanStatus as Status, createNativePlanRef, NativeAppPublishKind, NativeAppPublishStatus } from './native-models.js';
import { NativeAppExecutionPlan } from './native-app-execution-plan.js';
import { NativeResourcePermissionChanges } from './native-resource-permission-changes.js';
import { NativeWorkflowPermissionChanges } from './native-workflow-permission-changes.js';
import { NativeDataListPermissionChanges } from './native-data-list-permission-changes.js';
import { nativePermissionMemberType } from '../permissions/native-component-permission-rules.js';
import { NativeBusinessResourcePublicationCore, nativeAppPublishRequestsEqual } from './native-business-resource-publication.js';
import { nativeBusinessResourceOperationId } from './native-business-resource-execution.js';
import { NativeDataListDesignPlanProgressCore } from '../list/native-design-plan-progress.js';
import { NativeAppResourceDeleteRequest, NativeAppResourceKind, nativeAppResourceDeleteRequestJsonType } from '../app/native-app-deletion-requests.js';
import { nativeAppPublishStatusJsonType } from './native-model-json.js';
import { nativeDesignPlanJsonPolicy } from '../../native-design-plan-json.js';
import { nativeListObject as n, anyNativeListSequence as any, mapNativeListSequence as select } from '../list/native-definition-projection.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const blank = (value) => value === null || isBuilderWhitespace(value);
/** Entire original DesignPlanStoreRules.cs; every transition/receipt check is local business code. */
export class NativeDesignPlanStoreRules {
    Validator;
    Dictionary;
    Rules;
    ListPermissions;
    Publication;
    ListProgress;
    Primitives;
    constructor(Validator, Dictionary, Rules, ListPermissions, Publication, ListProgress, Primitives) {
        this.Validator = Validator;
        this.Dictionary = Dictionary;
        this.Rules = Rules;
        this.ListPermissions = ListPermissions;
        this.Publication = Publication;
        this.ListProgress = ListProgress;
        this.Primitives = Primitives;
    }
    ValidateSave(old, tree) {
        const revision = n(n(tree).Revision);
        if (revision.TenantId <= 0n || revision.ChatId <= 0n || blank(revision.InputIdentity) || n(revision.InputIdentity).length > 64)
            invalid('A plan requires tenant, chat and idempotency identity.');
        this.Validator.Validate(tree, revision.Status === Status.ReadyForReview || revision.Status === Status.AwaitingApproval || revision.Status === Status.Approved);
        this.ValidateOperations(old, tree);
        this.ValidateNestedWorkflowResults(old, tree);
        if (old === null)
            return;
        const prior = n(old.Revision), query = this.Validator.Bindings.Query;
        for (const value of prior.Baselines ?? []) {
            const baseline = n(value), current = revision.Baselines === null ? null : query.SingleOrDefault(revision.Baselines, current => n(current).BaselineId === baseline.BaselineId);
            if (current === null || !this.SameJson(baseline, current, 'Baseline'))
                invalid('Captured resource baselines cannot be removed or rewritten.');
        }
        if (any(old.Nodes, node => !any(tree.Nodes, current => n(current).NodeId === n(node).NodeId)))
            invalid('Declared plan nodes cannot be removed from a revision.');
        if (prior.TenantId !== revision.TenantId || prior.RevisionId !== revision.RevisionId || prior.ChatId !== revision.ChatId || prior.RootNodeId !== revision.RootNodeId
            || prior.EntryAgentType !== revision.EntryAgentType || prior.InputIdentity !== revision.InputIdentity || prior.Language !== revision.Language
            || !nativeDesignObjectRefEquals(prior.TargetRef, revision.TargetRef) || prior.BasedOnRevisionId !== revision.BasedOnRevisionId)
            invalid('Plan identity is immutable.');
        if (any(prior.Sources, source => !this.Primitives.ContainsSource(revision.Sources, source)))
            invalid('Fixed input sources can be appended but cannot be removed or rewritten.');
        if (prior.Status !== Status.Draft) {
            const withoutHashes = (node) => this.Primitives.WithRecord(n(node), () => ({ InputHash: null, ContentHash: null }));
            if (!this.SameJson(select(old.Nodes, withoutHashes), select(tree.Nodes, withoutHashes), 'Nodes')
                || !this.SameJson(prior.Sources, revision.Sources, 'Sources') || !this.SameJson(prior.Requirements, revision.Requirements, 'Requirements'))
                invalid('Frozen plan contents cannot be modified.');
            if (!this.SameJson(prior.Baselines, revision.Baselines, 'Baselines'))
                invalid('Frozen resource baselines cannot be modified.');
        }
        if (prior.Status !== revision.Status && !(prior.Status === Status.Draft && (revision.Status === Status.ReadyForReview || revision.Status === Status.Failed || revision.Status === Status.Cancelled)
            || prior.Status === Status.ReadyForReview && revision.Status === Status.AwaitingApproval
            || prior.Status === Status.AwaitingApproval && (revision.Status === Status.Approved || revision.Status === Status.Superseded || revision.Status === Status.Cancelled)
            || prior.Status === Status.Approved && (revision.Status === Status.Superseded || revision.Status === Status.Cancelled)))
            invalid('Illegal design plan transition.');
    }
    static Stage(phase) { return phase === 'Prepared' ? 0 : phase === 'Saving' || phase === 'Unknown' ? 1 : phase === 'Saved' || phase === 'Conflict' || phase === 'Skipped' ? 2 : -1; }
    ValidateOperations(old, tree) {
        const revision = n(tree.Revision), execution = n(revision.Execution), dictionary = this.Dictionary, query = this.Validator.Bindings.Query, p = this.Primitives;
        for (const [key, value] of n(execution.Operations)) {
            const operation = value, node = query.SingleOrDefault(tree.Nodes, node => n(node).NodeId === key), prior = old === null ? null : dictionary.GetValueOrDefault(n(n(old.Revision).Execution).Operations, key);
            if (prior === null && revision.Status !== Status.Approved)
                invalid('Only approved plans can begin resource operations.');
            if (node !== null && n(node.Contract).DeleteConnection) {
                this.ValidateConnectionDeletion(tree, node, operation, prior, old !== null);
                continue;
            }
            if (node === null || n(n(operation).PlanRef).RevisionId !== revision.RevisionId || operation.PlanRef.NodeId !== node.NodeId
                || operation.RunId <= 0n || NativeDesignPlanStoreRules.Stage(operation.Phase) < 0
                || operation.Phase !== 'Skipped' && (operation.ResourceRef === null || blank(operation.ResourceRef.Kind) || blank(operation.ResourceRef.Id) || blank(operation.RequestHash))
                || blank(operation.OperationId) || old !== null && prior === null && operation.OperationId !== nativeBusinessResourceOperationId(revision.TenantId, n(operation.PlanRef), NativeAppExecutionPlan.Target(tree, n(node)) === null ? 'create' : 'update', p))
                invalid('The resource operation does not match its approved plan identity.');
            if (operation.Phase === 'Skipped' && (n(node).PlannerAgentType !== Types.Connection || operation.Verification !== 'CredentialsSkipped'
                || operation.SavedDefinition !== null || operation.ResourceRef !== null || operation.PreparedDefinition !== null
                || dictionary.ContainsKey(execution.SavedObjects, n(node).NodeId) || prior !== null && !this.SameJson(prior, operation, 'Operation')))
                invalid('Only an unsaved connection with skipped credentials can be skipped.');
            if (operation.Phase === 'Saved' && operation.SavedDefinition === null)
                invalid('Saved operations require their persisted definition receipt.');
            if (operation.Phase === 'Conflict' && (NativeAppExecutionPlan.Target(tree, n(node))?.Kind !== 'datalist'
                || !nativeDesignObjectRefEquals(operation.ResourceRef, NativeAppExecutionPlan.Target(tree, n(node))) || operation.Verification !== 'NoWrite'
                || operation.SavedDefinition !== null || dictionary.ContainsKey(execution.SavedObjects, n(node).NodeId)))
                invalid('A Data List update conflict must be a known no-write result for the approved target, never a saved resource.');
            const withoutAdditions = (record) => p.WithRecord(record, () => ({ Publications: null, WorkflowPermissions: null, DataListPermissions: null, ComponentPermissions: null }));
            if (prior !== null && (prior.OperationId !== operation.OperationId || !nativePlanRefEquals(prior.PlanRef, operation.PlanRef)
                || !nativeDesignObjectRefEquals(prior.ResourceRef, operation.ResourceRef) || prior.RequestHash !== operation.RequestHash || prior.RunId !== operation.RunId
                || NativeDesignPlanStoreRules.Stage(operation.Phase) < NativeDesignPlanStoreRules.Stage(prior.Phase)
                || !this.SameJson(prior.PreparedDefinition, operation.PreparedDefinition, 'Element')
                || (prior.Phase === 'Conflict' || prior.Phase === 'Skipped') && !this.SameJson(prior, operation, 'Operation')
                || prior.Phase === 'Saved' && !this.SameJson(withoutAdditions(prior), withoutAdditions(operation), 'Operation')))
                invalid('Persisted resource operations cannot be rewritten or move backwards.');
            if (operation.PermissionsApplied && (n(node).Kind !== 'datalist-plan' || operation.Phase !== 'Saved' || n(node.Contract).DataListPermissions === null))
                invalid('Legacy permission receipts require a saved Data List with approved permissions.');
            const workflowPermissions = operation.WorkflowPermissions;
            if (workflowPermissions !== null) {
                let changes = null;
                if (operation.Phase !== 'Saved' || (changes = n(n(node).Contract).WorkflowPermissions) === null || n(workflowPermissions.Target).Component !== 'ApprovalForm'
                    || !p.EnumIsDefined(workflowPermissions.Status, nativePermissionMemberType('ApplyComponentPermissionsResult', 'Status'))
                    || !NativeWorkflowPermissionChanges.FromData(n(changes), this.Rules).MatchesPrepared(workflowPermissions.Configuration))
                    invalid('Workflow permission receipts must match the saved approved scope.');
                this.Rules.ValidateConfiguration(workflowPermissions.Target, workflowPermissions.Configuration);
            }
            const componentPermissions = operation.ComponentPermissions;
            if (componentPermissions !== null) {
                let changes = null;
                if (operation.Phase !== 'Saved' || (changes = n(n(node).Contract).ComponentPermissions) === null || n(componentPermissions.Target).Component !== NativeResourcePermissionChanges.Component(n(node).Kind)
                    || componentPermissions.Target.ID !== (operation.ResourceRef?.Id ?? null) || !p.EnumIsDefined(componentPermissions.Status, nativePermissionMemberType('ApplyComponentPermissionsResult', 'Status'))
                    || !NativeResourcePermissionChanges.FromData(n(changes), this.Rules).MatchesPrepared(componentPermissions.Configuration))
                    invalid('Component permission receipts must match the saved approved scope.');
                this.Rules.ValidateConfiguration(componentPermissions.Target, componentPermissions.Configuration);
            }
            const oldComponent = prior?.ComponentPermissions;
            if (oldComponent != null && (componentPermissions === null || !this.TargetEquals(oldComponent.Target, componentPermissions.Target)
                || !this.SameJson(oldComponent.Configuration, componentPermissions.Configuration, 'Configuration') && !this.CanRetry(oldComponent.Status, componentPermissions.Status)
                || oldComponent.Status === 'Applied' && componentPermissions.Status !== 'Applied'))
                invalid('The prepared component permission request cannot be removed or rewritten.');
            const listPermissions = operation.DataListPermissions;
            if (listPermissions !== null) {
                let changes = null, target = null;
                if (operation.Phase !== 'Saved' || n(node).Kind !== 'datalist-plan' || (changes = n(n(node).Contract).DataListPermissions) === null
                    || n(target = listPermissions.Target).Component !== 'DataList' && n(target).Component !== 'DocumentLibrary' || n(target).ID !== (operation.ResourceRef?.Id ?? null)
                    || !p.EnumIsDefined(listPermissions.Status, nativePermissionMemberType('ApplyComponentPermissionsResult', 'Status'))
                    || !NativeDataListPermissionChanges.FromData(n(changes), this.ListPermissions).MatchesPrepared(listPermissions.Configuration, { AppID: n(target).AppID, ListSetID: n(target).ListSetID }))
                    invalid('Data List permission receipts must match the saved approved scope.');
                this.Rules.ValidateConfiguration(target, listPermissions.Configuration);
                const result = NativeDataListDesignPlanProgressCore.ReadObjectResult(n(operation.SavedDefinition), this.ListProgress);
                if (result.ListId !== n(target).ID || n(target).Component !== (result.ListType === 16 ? 'DocumentLibrary' : 'DataList'))
                    invalid('The permission receipt targets another saved list or list type.');
            }
            const previousList = prior?.DataListPermissions;
            if (previousList != null && (listPermissions === null || !this.TargetEquals(previousList.Target, listPermissions.Target)
                || !this.SameJson(previousList.Configuration, listPermissions.Configuration, 'Configuration') && !this.CanRetry(previousList.Status, listPermissions.Status)
                || previousList.Status === 'Applied' && listPermissions.Status !== 'Applied'))
                invalid('The prepared Data List permission request cannot be removed or rewritten.');
            const previousWorkflow = prior?.WorkflowPermissions;
            if (previousWorkflow != null && (workflowPermissions === null || !this.TargetEquals(previousWorkflow.Target, workflowPermissions.Target)
                || !this.SameJson(previousWorkflow.Configuration, workflowPermissions.Configuration, 'Configuration') && !this.CanRetry(previousWorkflow.Status, workflowPermissions.Status)
                || previousWorkflow.Status === 'Applied' && workflowPermissions.Status !== 'Applied'))
                invalid('The prepared permission request cannot be removed or rewritten.');
            const publications = operation.Publications ?? [];
            if (publications.length > 0) {
                if (operation.Phase !== 'Saved')
                    invalid('Publication requires a saved operation.');
                const requests = this.Publication.Requests(tree, n(node), operation), unique = [];
                for (const receipt of publications)
                    if (!unique.some(prior => nativeAppPublishRequestsEqual(prior.Request, n(receipt).Request)))
                        unique.push(n(receipt));
                if (unique.length !== publications.length || any(publications, item => !requests.some(request => nativeAppPublishRequestsEqual(request, n(item).Request))
                    || !p.EnumIsDefined(n(n(item).Result).Status, nativeAppPublishStatusJsonType) || item.DeploymentResult !== null
                    && (n(item.Request).ResourceType !== NativeAppPublishKind.CopilotDeployment || !p.EnumIsDefined(item.DeploymentResult.Status, nativePermissionMemberType('DeployCopilotResult', 'Status')))
                    || n(item.Result).Status === NativeAppPublishStatus.Failed && item.Result.Error === null))
                    invalid('Publication receipts must match the saved approved resources.');
            }
            for (const receipt of prior?.Publications ?? []) {
                const current = query.SingleOrDefault(publications, item => nativeAppPublishRequestsEqual(n(item).Request, n(receipt).Request));
                if (current === null || n(n(receipt).Result).Status === NativeAppPublishStatus.Published && !p.PublicationEquals(current, receipt))
                    invalid('Publication receipts cannot be removed or successful publication rewritten.');
            }
        }
        if (old !== null && any(n(n(n(old.Revision).Execution).Operations).keys(), key => !dictionary.ContainsKey(execution.Operations, key)))
            invalid('Persisted resource operations cannot be removed.');
    }
    TargetEquals(left, right) {
        return left === right || left !== null && right !== null && left.Component === right.Component && left.AppID === right.AppID
            && left.ListSetID === right.ListSetID && left.ID === right.ID && left.ParentListID === right.ParentListID;
    }
    CanRetry(previous, current) { return (previous === 'Rejected' || previous === 'Failed') && (current === 'Unknown' || current === 'Applied'); }
    ValidateConnectionDeletion(tree, node, operation, prior, existingRevision) {
        const target = n(n(node.Contract).TargetRef), hash = this.Validator.Hash(new NativeAppResourceDeleteRequest(NativeAppResourceKind.Connection, [target.Id]), nativeAppResourceDeleteRequestJsonType);
        if (!nativePlanRefEquals(n(operation).PlanRef, createNativePlanRef(node.RevisionId, node.NodeId)) || !nativeDesignObjectRefEquals(operation.ResourceRef, target)
            || operation.RunId <= 0n || operation.OperationId !== nativeBusinessResourceOperationId(n(tree.Revision).TenantId, n(operation.PlanRef), 'delete', this.Primitives)
            || operation.RequestHash !== hash || operation.Phase !== 'Deleting' && operation.Phase !== 'DeleteUnknown' && operation.Phase !== 'Deleted'
            || existingRevision && prior === null && operation.Phase !== 'Deleting' || operation.Phase === 'Deleted' && operation.Verification !== 'AbsentVerified'
            || operation.PreparedDefinition !== null || operation.SavedDefinition !== null || operation.Publications !== null || operation.WorkflowPermissions !== null
            || operation.DataListPermissions !== null || operation.ComponentPermissions !== null || operation.PermissionsApplied
            || this.Dictionary.ContainsKey(n(n(tree.Revision).Execution).SavedObjects, node.NodeId)
            || prior !== null && (prior.OperationId !== operation.OperationId || prior.RunId !== operation.RunId || prior.RequestHash !== operation.RequestHash
                || !nativeDesignObjectRefEquals(prior.ResourceRef, operation.ResourceRef) || prior.Phase === 'Deleted' && !this.SameJson(prior, operation, 'Operation')
                || prior.Phase === 'DeleteUnknown' && operation.Phase === 'Deleting'))
            invalid('Connection deletion receipts must retain the exact approved identity, request and monotonic progress, separately from saves.');
    }
    ValidateNestedWorkflowResults(old, tree) {
        const revision = n(tree.Revision), execution = n(revision.Execution), query = this.Validator.Bindings.Query;
        for (const [key, value] of n(execution.NestedWorkflowResults)) {
            const result = value, node = query.SingleOrDefault(tree.Nodes, node => n(node).NodeId === key), prior = old === null ? null : this.Dictionary.GetValueOrDefault(n(n(old.Revision).Execution).NestedWorkflowResults, key);
            if (node === null || node.Kind !== 'workflow-plan' || node.ParentNodeId === null
                || !any(tree.Nodes, parent => n(parent).NodeId === node.ParentNodeId && parent.Kind === 'datalist-plan')
                || !nativePlanRefEquals(n(result).PlanRef, createNativePlanRef(node.RevisionId, node.NodeId, node.ContentHash))
                || result.RunId <= 0n || blank(result.WorkflowId) || blank(result.DefinitionHash) || prior === null && revision.Status !== Status.Approved)
                invalid('A nested Workflow result must belong to its approved Data List child.');
            if (prior !== null && !this.Primitives.NestedWorkflowResultEquals(prior, result))
                invalid('Applied List Workflow execution results cannot be rewritten.');
        }
        if (old !== null && any(n(n(n(old.Revision).Execution).NestedWorkflowResults).keys(), key => !this.Dictionary.ContainsKey(execution.NestedWorkflowResults, key)))
            invalid('Applied List Workflow execution results cannot be removed.');
    }
    SameJson(left, right, type) {
        return JsonNode.deepEquals(this.Primitives.SerializeToNode(left, this.Primitives.Types[type], nativeDesignPlanJsonPolicy), this.Primitives.SerializeToNode(right, this.Primitives.Types[type], nativeDesignPlanJsonPolicy));
    }
}
