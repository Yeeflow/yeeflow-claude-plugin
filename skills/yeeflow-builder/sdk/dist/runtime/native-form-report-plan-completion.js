import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeFormReportPlanCompletionCore, NativeAppExecutionPlan, normalizeCompleteNativeReportViewTitles, validateCompleteNativeReportViewDraft, NativeDesignPlanAgentTypes, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
/** Complete original FormReportPlanCompletion asynchronous bodies; each validation/save step executes its real owning Source. */
export class NativeFormReportPlanCompletion {
    Core;
    Bindings;
    constructor(Core, Bindings) {
        this.Core = Core;
        this.Bindings = Bindings;
    }
    async CompleteAsync(context, tree, node, requirements, draft, cancellationToken) {
        const b = this.Bindings;
        draft = normalizeCompleteNativeReportViewTitles(draft, b.WithRecord.bind(b));
        const draftError = this.Core.ValidateDraft(draft, NativeToolExecutionResult.Reject);
        if (draftError !== null)
            return draftError;
        const viewError = validateCompleteNativeReportViewDraft(draft, draft.FormReportFieldKeys, b.ViewOperations, NativeToolExecutionResult.Reject, NativeAppExecutionPlan.Target(tree, node) !== null, error => b.ExceptionIs(error, 'ArgumentException'));
        if (viewError !== null)
            return viewError;
        const titleError = await b.TitleAvailability.CheckAsync(context, 'formreport', draft.FormReportName, NativeAppExecutionPlan.Target(tree, node)?.Id ?? null, cancellationToken);
        if (titleError !== null)
            return titleError;
        const fieldError = await this.ValidateFieldKeysAsync(context, tree, node, draft, cancellationToken);
        if (fieldError !== null)
            return fieldError;
        // _ => null is the Source internal overload's explicit no-additional-validation delegate, after all preceding real validations.
        return b.SingleNode.CompleteDomainAsync(context, tree, node, requirements, draft, 'formreport', () => null, this.Core.CreateContract.bind(this.Core), cancellationToken);
    }
    async ValidateFieldKeysAsync(context, tree, node, draft, cancellationToken) {
        const core = this.Core, b = this.Bindings, key = core.WorkflowKey(draft), validKeys = core.Primitives.ToOrdinalStringSet(NativeFormReportPlanCompletionCore.SystemFieldKeys);
        const workflows = b.Workflows(context);
        let producer = null;
        for (const candidate of n(tree).Nodes ?? []) {
            if (candidate === null || candidate.NodeId === node.NodeId || candidate.Kind !== 'workflow-plan')
                continue;
            const contract = n(candidate.Contract);
            let candidateKey = contract.WorkflowReportSource?.WorkflowKey ?? contract.WorkflowKey;
            if (candidateKey === null && contract.TargetRef?.Kind === 'workflow' && workflows !== null)
                candidateKey = (await workflows.GetWorkflowAsync(contract.TargetRef.Id, 2, cancellationToken))?.Key ?? null;
            if (candidateKey !== key)
                continue;
            if (candidate.PlannerAgentType !== NativeDesignPlanAgentTypes.ApprovalWorkflow)
                return NativeToolExecutionResult.Reject('formreport_approval_workflow_required', 'Only an Approval Workflow can supply a Form Report.');
            if (contract.SkipPublish)
                return NativeToolExecutionResult.Reject('formreport_workflow_publish_skipped', 'The referenced Approval Workflow will not be published by this plan. Enable publication or choose a different report source.', { report: node.Key, workflow: candidate.Key });
            if (!any(node.PlanningDependsOn, id => id === candidate.NodeId) || !any(node.ExecutionDependsOn, id => id === candidate.NodeId))
                return NativeToolExecutionResult.Reject('formreport_workflow_dependency_missing', 'Declare the same-batch Workflow as a direct planning and execution dependency of the Form Report.', { report: node.Key, workflow: candidate.Key });
            if (producer !== null)
                return NativeToolExecutionResult.Reject('formreport_planned_source_required', 'The approved Workflow key has multiple producers.');
            producer = candidate;
        }
        let imageKeys;
        if (producer !== null) {
            const source = n(producer.Contract).WorkflowReportSource;
            if (source === null || source.WorkflowKey !== key)
                return NativeToolExecutionResult.Reject('formreport_planned_source_required', 'Reference the exact Workflow key and final fields from a finalized dependency\'s workflowReportSource; do not substitute a live definition.');
            const fields = source.Fields ?? [];
            if (fields.some(field => field === null || field.Key === null || !core.IsWorkflowFieldKey(field.Key) || field.Key.includes(':')
                || /\s/.test(field.Key) || field.Name === null || field.Name.trim().length === 0 || field.Type === null || field.Type.trim().length === 0)
                || new Set(select(fields, field => n(field).Key)).size !== fields.length)
                return NativeToolExecutionResult.Reject('formreport_planned_source_required', 'The finalized Workflow report field contract is invalid.');
            for (const field of fields)
                validKeys.add(n(field).Key);
            imageKeys = new Set(select(where(fields, field => n(field).Type === 'img' || field.Type === 'text'), field => n(field).Key));
        }
        else {
            let workflow = null;
            if (workflows !== null)
                try {
                    workflow = await workflows.GetWorkflowMetadataAsync(key, cancellationToken);
                }
                catch (error) {
                    if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException') && !b.ExceptionIs(error, 'NotSupportedException'))
                        throw error;
                }
            if (workflow === null)
                return NativeToolExecutionResult.Reject('formreport_workflow_definition_unavailable', 'The authoritative Workflow definition is required to validate Form Report field keys before approval.');
            if (workflow.Key !== key || workflow.WorkflowType !== 2)
                return NativeToolExecutionResult.Reject('formreport_approval_workflow_required', 'The referenced source must be an Approval Workflow.');
            if (!workflow.Published)
                return NativeToolExecutionResult.Reject('formreport_published_workflow_required', 'Publish the external Approval Workflow before submitting the Form Report plan.');
            core.AddWorkflowFieldKeys(validKeys, workflow.Variables);
            imageKeys = core.GetImageCapableFieldKeys(workflow.Variables);
        }
        const invalidImageKeys = [...select(where(draft.FormReportViews ?? [], view => n(view).ImageFieldKey !== null && !imageKeys.has(n(view).ImageFieldKey)), view => n(view).ImageFieldKey)];
        if (invalidImageKeys.length > 0)
            return NativeToolExecutionResult.Reject('formreport_view_image_type_invalid', 'A News ImageField must reference an image-compatible Workflow variable in the approved report fields.', { invalidImageKeys });
        const invalid = [...where(select(draft.FormReportFieldKeys, key => trimBuilderWhitespace(n(key))), fieldKey => !core.Primitives.Contains(validKeys, fieldKey))];
        return invalid.length === 0 ? null : NativeToolExecutionResult.Reject('formreport_field_keys_invalid', 'Form Report field keys must use exact fixed system keys or keys derived from the authoritative Workflow variables.', { invalid, systemFieldKeys: NativeFormReportPlanCompletionCore.SystemFieldKeys });
    }
}
