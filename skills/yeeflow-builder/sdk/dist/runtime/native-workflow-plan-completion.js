import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignPlanAgentTypes as Types, NativeDesignPlanValidator, NativeWorkflowPlanIdentity, NativeDesignPlanNodeStatus as Status, NativeDesignPlanTree as Tree, createNativeDesignPlanContract, createNativePlanRef, resolveNativeAppPlanRequirements, isNativeDesignPlanAppChild, NativeWorkflowPermissionChanges, getRequiredApplicationScopeFromToolContext, nativeWorkflowPlanCompletionInputHashJsonType, nativeDesignPlanJsonPolicy, nativeListObject as n, mapNativeListSequence as select, anyNativeListSequence as any } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
export class NativeWorkflowPlanCompletion {
    Validator;
    Baselines;
    Primitives;
    PermissionRules;
    constructor(Validator, Baselines, Primitives, PermissionRules) {
        this.Validator = Validator;
        this.Baselines = Baselines;
        this.Primitives = Primitives;
        this.PermissionRules = PermissionRules;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && (error.exceptionType === family || family === 'ArgumentException' && error.exceptionType === 'ArgumentNullException')
            || this.Primitives.ExceptionIs(error, family);
    }
    async CompleteAsync(context, tree, node, requirements, draft, ct) {
        if (n(node).Kind !== 'workflow-plan' || (n(draft).Children?.length ?? 0) > 0
            || node.ParentNodeId !== null && n(context.Task).AgentType !== Types.ListWorkflow && !isNativeDesignPlanAppChild(tree, node))
            return NativeToolExecutionResult.Reject('complete_workflow_node_required', 'Submit one complete Workflow plan node without component planning children.');
        if (context.Task.AgentType === Types.ListWorkflow && !any(n(tree).Nodes, parent => n(parent).NodeId === node.ParentNodeId
            && (parent.PlannerAgentType === Types.DataList || parent.PlannerAgentType === Types.DocumentLibrary)))
            return NativeToolExecutionResult.Reject('list_workflow_parent_required', 'List Workflow planning must belong to a Data List plan.');
        requirements = resolveNativeAppPlanRequirements(tree, node, requirements);
        const sourceIds = new Set(select(n(n(tree).Revision).Sources, source => n(source).Id));
        if (n(requirements).length === 0 || any(requirements, requirement => !NativeDesignPlanValidator.HasValidRequirementSources(n(requirement), sourceIds)))
            return NativeToolExecutionResult.Reject('invalid_requirement_source', 'Reference valid fixed source IDs. Only assumptions may have empty sourceRefs.', { allowedSourceRefs: sourceIds });
        if (draft.ResourceRefs === null)
            return NativeToolExecutionResult.Reject('invalid_plan_draft', 'resourceRefs must be arrays inside draft.');
        if (draft.WorkflowPermissions !== null) {
            if (context.Task.AgentType !== Types.ApprovalWorkflow)
                return NativeToolExecutionResult.Reject('workflow_permissions_invalid', 'Only approval workflows support action permissions.');
            try {
                const scope = getRequiredApplicationScopeFromToolContext(context);
                const permissions = NativeWorkflowPermissionChanges.FromData(draft.WorkflowPermissions, this.PermissionRules);
                permissions.Validate(scope);
                permissions.ValidateGroupDependencies(tree, node);
            }
            catch (error) {
                if (!this.Is(error, 'ArgumentException'))
                    throw error;
                return NativeToolExecutionResult.Reject('workflow_permissions_invalid', this.Primitives.ExceptionMessage(error));
            }
        }
        if (isBuilderWhitespace(draft.Title ?? '') || n(draft.Title).length > 200 || isBuilderWhitespace(draft.Summary ?? '') || n(draft.Summary).length > 1000
            || isBuilderWhitespace(draft.Markdown ?? '') || n(draft.Markdown).length > 64000)
            return NativeToolExecutionResult.Reject('invalid_plan_content', 'Title, summary and complete Markdown must be nonempty and within limits.');
        const createsRoot = context.Task.AgentType !== Types.ListWorkflow && (isNativeDesignPlanAppChild(tree, node) ? n(node.Contract).TargetRef : n(tree.Revision).TargetRef) === null;
        if (createsRoot && !NativeWorkflowPlanIdentity.IsValidKey(draft.WorkflowKey))
            return NativeToolExecutionResult.Reject('invalid_workflow_plan_key', 'A new root Workflow requires draft.workflowKey: 1–100 letters, digits, underscores or hyphens, starting with a letter or digit.');
        if (!createsRoot && draft.WorkflowKey !== null)
            return NativeToolExecutionResult.Reject('unexpected_workflow_plan_key', 'Only new root Workflows declare draft.workflowKey.');
        if (draft.WorkflowReportSource !== null) {
            if (context.Task.AgentType !== Types.ApprovalWorkflow)
                return NativeToolExecutionResult.Reject('workflow_report_source_invalid', 'Only an Approval Workflow can supply a Form Report.');
            let expectedKey = draft.WorkflowKey;
            if (node.Contract !== null && node.Contract.TargetRef !== null) {
                const baseline = await this.Baselines.ResolveAsync(context, tree, node, ct);
                const definition = baseline === null ? null : this.Baselines.Bindings.Serialization.Deserialize(baseline.Definition, this.Baselines.Bindings.DefinitionTypes.Workflow, nativeDesignPlanJsonPolicy);
                expectedKey = definition?.Key ?? null;
            }
            const source = draft.WorkflowReportSource, fields = source.Fields;
            if (expectedKey === null || source.WorkflowKey !== expectedKey || fields === null || fields.some(field => field === null
                || isBuilderWhitespace(field.Key ?? '') || !(/^(v_.+|vlist_.+)$/).test(field.Key) || field.Key.includes(':')
                || /\s/.test(field.Key) || isBuilderWhitespace(field.Name ?? '') || isBuilderWhitespace(field.Type ?? ''))
                || new Set(fields.map(field => field?.Key)).size !== fields.length)
                return NativeToolExecutionResult.Reject('workflow_report_source_invalid', 'Provide workflowReportSource with the fixed Workflow key and unique final reportable variable fields. Use [] for system fields only.');
        }
        if (new Set(select(requirements, requirement => n(requirement).Id)).size !== requirements.length)
            return NativeToolExecutionResult.Reject('duplicate_plan_keys', 'Requirement IDs and operation logical keys must be unique.');
        // A new full contract uses original defaults; only the three fixed baseline members carry over.
        const contract = n(node.Contract);
        node = { ...node, Title: trimBuilderWhitespace(n(draft.Title)), Summary: trimBuilderWhitespace(n(draft.Summary)), Markdown: trimBuilderWhitespace(n(draft.Markdown)),
            Contract: createNativeDesignPlanContract({ TargetRef: contract.TargetRef, Baseline: contract.Baseline, ContractVersion: contract.ContractVersion,
                WorkflowMode: context.Task.AgentType === Types.ScheduledWorkflow ? 'schedule' : context.Task.AgentType === Types.ListWorkflow ? 'list' : 'approval',
                ResourceRefs: draft.ResourceRefs, WorkflowKey: draft.WorkflowKey, WorkflowReportSource: draft.WorkflowReportSource,
                WorkflowPermissions: draft.WorkflowPermissions, SkipPublish: draft.SkipPublish }),
            RequirementRefs: node.ParentNodeId === null ? Array.from(select(requirements, requirement => n(requirement).Id)) : node.RequirementRefs,
            Status: Status.Finalized, ProducerRunId: context.Task.RunId, VersionNo: this.Primitives.AddInt64Unchecked(node.VersionNo, 1n),
            InputHash: this.Validator.Hash({ Sources: n(tree.Revision).Sources, requirements, Language: n(tree.Revision).Language, SnapshotId: n(context.ResourceSnapshot).SnapshotId }, nativeWorkflowPlanCompletionInputHashJsonType) };
        node = { ...node, ContentHash: this.Validator.ContentHash(node) };
        tree = new Tree({ ...n(tree.Revision), Requirements: node.ParentNodeId === null ? requirements : n(tree.Revision).Requirements }, Array.from(select(tree.Nodes, current => n(current).NodeId === node.NodeId ? node : current)));
        try {
            if (node.ParentNodeId === null)
                tree = this.Validator.Freeze(tree);
            else
                this.Validator.Validate(tree, false);
        }
        catch (error) {
            if (!this.Is(error, 'InvalidDataException'))
                throw error;
            return NativeToolExecutionResult.Reject('invalid_complete_design_plan', this.Primitives.ExceptionMessage(error));
        }
        // This sole shared body is identical to DesignPlanTool.SaveAsync, including optimistic version and error text.
        await this.Baselines.SaveTreeAsync(context, tree, ct);
        const reference = createNativePlanRef(n(tree.Revision).RevisionId, node.NodeId, node.ContentHash);
        await context.AgentContext.SetDefinitionAsync(this.Primitives.SerializePlanRefToElement(reference, nativeDesignPlanJsonPolicy), ct);
        return NativeToolExecutionResult.CompleteAgent('Complete Workflow design plan finalized.', reference);
    }
}
