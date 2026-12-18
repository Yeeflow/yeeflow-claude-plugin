import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanTree, NativeRequirementSource, NativeDesignPlanStatus, NativeDesignPlanAgentTypes as Types, NativeDesignPlanPublicationPolicy, nativeListObject as n, nativeListEnumerable as sequence, singleNativeListSequence as single } from '../core/index.js';
import { NativeAppPlanCompletionContinuation } from './native-app-plan-completion.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const oneOf = (value, values) => values.includes(value);
/** Entire Source LoadAsync/Current; GetStore/SaveAsync reuse the sole original identical Source bodies. */
export class NativeDesignPlanToolRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    RequiredAgentContext(context) {
        return n(n(context).AgentContext).GetRequired(this.Bindings.AgentContextType);
    }
    GetStore(context) { return this.Bindings.Baselines.GetStore(context); }
    SaveAsync(context, tree, ct) { return this.Bindings.Baselines.SaveTreeAsync(context, tree, ct); }
    async LoadAsync(context, ct) {
        const requirements = this.RequiredAgentContext(context).Requirements;
        let tree = await this.GetStore(context).GetAsync(n(context.Task).TenantId, n(requirements).RevisionId, ct) ?? invalid('The design revision is unavailable.');
        const node = n(single(n(tree).Nodes, node => n(node).NodeId === requirements.NodeId));
        if (n(tree.Revision).Status !== NativeDesignPlanStatus.Draft || node.PlannerAgentType !== n(context.Task).AgentType)
            invalid('The plan is frozen or the node belongs to a different planner.');
        const sources = Array.from(sequence(n(tree.Revision).Sources));
        for (const answer of sequence(n(context.RuntimeState).GetAgentAnswers())) {
            if (n(n(answer).Question).SourceRunId !== n(context.Task).RunId)
                continue;
            const source = new NativeRequirementSource('agent-answer:' + this.Bindings.FormatCurrentCultureInt64(answer.MessageId), 'agent-answer', answer.Input);
            const existing = this.Bindings.Query.SingleOrDefault(sources, candidate => n(candidate).Id === source.Id);
            // RequirementSource is a sealed record with exactly these three string members.
            if (existing !== null && (existing.Id !== source.Id || existing.Kind !== source.Kind || existing.Text !== source.Text))
                invalid('The confirmed answer source has conflicting content.');
            if (existing === null)
                sources.push(source);
        }
        const fixedSources = node.PlannerAgentType === Types.ServicePortal
            ? await this.Bindings.ImageAttachments.InspectSourcesAsync(sources, context.OriginalImages, ct) : sources;
        tree = new NativeDesignPlanTree({ ...n(tree.Revision), Sources: fixedSources }, tree.Nodes);
        return tree;
    }
    Current(context, tree) {
        return n(single(n(tree).Nodes, node => n(node).NodeId === n(this.RequiredAgentContext(context).Requirements).NodeId));
    }
}
/** The actual Source parameter Description attributes are retained for the bound CLR method metadata. */
export const nativeCompleteDesignPlanRequirementsDescription = 'A design root (assigned node parentNodeId=null) supplies nonempty structured requirements with exact sourceRefs, including domain planners delegated by Chat. Only design child nodes supply []; Engine uses their assigned requirements and ignores submitted copies. Agent delegation does not make a design root a child node.';
export const nativeCompleteDesignPlanCopilotDeploymentsDescription = 'Optional, Copilot only: supply deployment instructions only when the user explicitly requests application deployment; otherwise omit or pass null, including on creation. Deployment requires a currently published source; skipPublish does not suppress deployment of an already published Copilot. Keep deployment separate from draft and CopilotInfo. Supply a non-empty array of unique destinations resolved by application queries with Perm=4 (Manage), including other applications. Category={AppID}_{Id}, where Id is the destination ListSetID. IsItemPerm=false means all users and omitted Read; true requires Read identities with ID, Name and Type 1=user, 2=organization, 3=user group. Show every target and its access in the plan. Null for AI Agents and other domains.';
/** Complete original nested Handler, including every validation and continuation/domain dispatch order. */
export class NativeCompleteDesignPlanHandler {
    Factory;
    Owner;
    constructor(Factory, Owner) {
        this.Factory = Factory;
        this.Owner = Owner;
    }
    async ExecuteAsync(requirements, draft, copilotDeployments = null, ct) {
        const context = this.Factory, b = this.Owner.Bindings;
        if ((n(draft).ServicePortalSections !== null || draft.ServicePortalDomain !== null || draft.ServicePortalType !== null || draft.ServicePortalStatus !== null)
            && n(context.Task).AgentType !== Types.ServicePortal)
            return NativeToolExecutionResult.Reject('service_portal_sections_invalid', 'Portal sections belong only to the Service Portal planner.');
        if (n(context.Task).AgentType === Types.Connection) {
            const selection = n(this.Owner.RequiredAgentContext(context).State).ConnectionSelection;
            if (selection === null)
                return NativeToolExecutionResult.Reject('connection_type_required', 'The upstream plan must fix Connection Type before Config planning.');
            const type = draft.ConnectionConfiguration?.Type;
            if (type != null && type !== selection.Type)
                return NativeToolExecutionResult.Reject('connection_type_fixed', 'Connection Type is fixed for this planning run.');
            try {
                const connection = draft.ConnectionConfiguration;
                if (connection !== null)
                    draft = { ...draft, ConnectionConfiguration: b.ConnectionInputSchema.Normalize({ ...connection, Type: selection.Type }) };
            }
            catch (error) {
                if (error instanceof NativeChildRuntimeError && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType) || b.ExceptionIs(error, 'ArgumentException'))
                    return NativeToolExecutionResult.Reject('connection_configuration_invalid', b.ExceptionMessage(error));
                throw error;
            }
        }
        if (draft.SkipPublish && !NativeDesignPlanPublicationPolicy.Supports(n(context.Task).AgentType))
            return NativeToolExecutionResult.Reject('skip_publish_not_supported', 'This resource has no separate publication step; saving may take effect immediately.');
        if (copilotDeployments !== null && n(context.Task).AgentType !== Types.AkAgent)
            return NativeToolExecutionResult.Reject('invalid_copilot_deployment', 'Only the Copilot planner accepts copilotDeployments.');
        if (draft.WorkflowPermissions !== null && n(context.Task).AgentType !== Types.ApprovalWorkflow)
            return NativeToolExecutionResult.Reject('workflow_permissions_invalid', 'Only the approval Workflow planner accepts workflowPermissions.');
        if (draft.ComponentPermissions !== null && !oneOf(n(context.Task).AgentType, [Types.Dashboard, Types.DataReport, Types.FormReport]))
            return NativeToolExecutionResult.Reject('component_permissions_invalid', 'Only Dashboard, Data Report and Form Report planners accept componentPermissions.');
        if (draft.DataListPermissions !== null && !oneOf(n(context.Task).AgentType, [Types.DataList, Types.DocumentLibrary]))
            return NativeToolExecutionResult.Reject('datalist_permissions_invalid', 'Only Data List and Document Library planners accept dataListPermissions.');
        if (draft.DataListDeletionTargets !== null && draft.DataListDeletionTargets.length > 0 && !oneOf(n(context.Task).AgentType, [Types.DataList, Types.DocumentLibrary]))
            return NativeToolExecutionResult.Reject('datalist_deletion_invalid', 'Assign Data List child deletions to their Data List domain planner.');
        if (draft.DataListAdditionalChanges !== null && draft.DataListAdditionalChanges.length > 0 && !(draft.DataListDeletionTargets !== null && draft.DataListDeletionTargets.length > 0))
            return NativeToolExecutionResult.Reject('datalist_deletion_invalid', 'Additional deletion-plan edits require direct-child deletion targets.');
        if (draft.DataListFieldReplacements !== null && draft.DataListFieldReplacements.length > 0
            && (!(draft.DataListDeletionTargets !== null && draft.DataListDeletionTargets.length > 0) || !(draft.DataListAdditionalChanges !== null && draft.DataListAdditionalChanges.length > 0)))
            return NativeToolExecutionResult.Reject('datalist_deletion_invalid', 'Field replacements require explicit deletion targets and additional changes.');
        const tree = await this.Owner.LoadAsync(context, ct), node = this.Owner.Current(context, tree);
        draft = { ...draft, SkipPublish: draft.SkipPublish || n(node.Contract).SkipPublish };
        if (n(context.Task).AgentType === Types.App)
            return await b.AppCompletion.CompleteAsync(context, tree, node, requirements, draft, ct);
        if (oneOf(n(context.Task).AgentType, [Types.DataList, Types.DocumentLibrary]))
            return await b.DataListCompletion.CompleteAsync(context, tree, node, requirements, draft, ct);
        if (n(context.Task).AgentType === Types.FormReport)
            return await b.FormReportCompletion.CompleteAsync(context, tree, node, requirements, draft, ct);
        if (n(context.Task).AgentType === Types.DataReport)
            return await b.DataReportCompletion.CompleteAsync(context, tree, node, requirements, draft, ct);
        if (oneOf(n(context.Task).AgentType, [Types.Dashboard, Types.DataListField, Types.AkAgent, Types.Knowledge, Types.CustomService, Types.Connection, Types.ServicePortal]))
            return await b.SingleNode.CompleteAsync(context, tree, node, requirements, draft, ct, copilotDeployments);
        if (oneOf(n(context.Task).AgentType, [Types.ApprovalWorkflow, Types.ScheduledWorkflow, Types.ListWorkflow]))
            return await b.WorkflowCompletion.CompleteAsync(context, tree, node, requirements, draft, ct);
        return NativeToolExecutionResult.Reject('unsupported_planner', 'This agent cannot complete a design plan.');
    }
}
/** Complete Source DesignPlanTool property overrides atop the sole full AIBuilderTool/Factory. */
export class NativeDesignPlanTool extends NativeAIBuilderTool {
    Bindings;
    designPolicy;
    constructor(platform, Bindings) {
        super(platform);
        this.Bindings = Bindings;
        this.designPolicy = platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false));
    }
    get EventDisplayName() { return this.Name; }
    get AgentContextType() { return this.Bindings.DesignPlanContextType; }
    get Policy() { return this.designPolicy; }
    get StrictFunctionCalling() { return true; }
    get SerializerOptions() { return this.Bindings.DesignPlanSerializerOptions; }
    GetInputSchemaJson(context) {
        const function_ = this.Bindings.Factory.Create(this.CreateHandler(context), this.Name, this.Description, this.Bindings.DesignPlanSerializerOptions);
        return this.Bindings.Schema.GetInputSchemaJson(this.Bindings.GetFunctionJsonSchema(function_).getRawText(), context);
    }
    CreateEventDescription(_call) { return this.Name; }
}
/** Entire Source CompleteDesignPlanTool and both original construction branches. */
export class NativeCompleteDesignPlanTool extends NativeDesignPlanTool {
    static ToolName = 'complete_design_plan';
    constructor(platform, bindings) { super(platform, bindings); }
    get Name() { return NativeCompleteDesignPlanTool.ToolName; }
    get EventDisplayName() { return 'Complete design plan'; }
    get Description() { return 'Submit the complete domain design and structured requirements. Engine validates it, generates declared Data List child plans, freezes the entire tree, returns PlanRef and ends this planner.'; }
    CreateEventDescription(_call) { return this.Name; }
    CreateContinuationHandler(context) {
        const runtime = this.Bindings.Runtime, b = runtime.Bindings;
        const continuation = n(context.Task).AgentType === Types.App ? new NativeAppPlanCompletionContinuation(b.AppCompletion, context) : new b.DataListContinuation(context);
        return this.Bindings.MaterializeContinuation(continuation);
    }
    CreateHandler(context) {
        return this.Bindings.CreateCompleteHandlerDelegate(new NativeCompleteDesignPlanHandler(context, this.Bindings.Runtime), { requirements: nativeCompleteDesignPlanRequirementsDescription, copilotDeployments: nativeCompleteDesignPlanCopilotDeploymentsDescription });
    }
}
