import { NativePlanConfirmationStatus } from '../contracts/native-task-runtime-state.js';
import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
import { nativeChildAgentRequest, NativeAgentPlanConfirmationMode, NativeAgentChildResultMode } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeAppExecutionPlan, NativeDesignPlanExecutionFrame, nativeDesignPlanExecutionFrameJsonType, NativeFormReportDelegationContinuationState, readNativeFormReportDelegationContinuationState, writeNativeFormReportDelegationIntent, readCompleteNativeFormReportDefinition, NativeJsonSerializerError, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, getRequiredApplicationScopeFromToolContext, validateCompleteNativeReportViewResults, nativeWorkflowSourceJsonTypes, NativeExternalResources } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { completeNativeReportViewApplicationCategory } from './report-native-view-plan-load.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
function requiredText(value, name) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    if (isBuilderWhitespace(value))
        throw new NativeChildRuntimeError('ArgumentException', `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${name}')`, null, name);
}
function is(b, error, family) {
    if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
        if (error.exceptionType === family || family === 'ArgumentException' && ['ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
            return true;
    return b.ExceptionIs(error, family);
}
/** Entire Source Handler.DelegateAsync, preserving approval/target/replay/source/title/baseline/dispatch order. */
export class NativeFormReportDelegationHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async DelegateAsync(operation, requirement, title = null, reportId = null, planRef = null, retryApprovedPlan = false, cancellationToken) {
        // Source keeps this legacy parameter without consulting it.
        void retryApprovedPlan;
        if (operation !== 'create' && operation !== 'update')
            return NativeToolExecutionResult.Reject('invalid_formreport_operation', 'operation must be create or update.');
        requiredText(requirement, 'requirement');
        const b = this.Bindings, context = b.Factory;
        const approvedPlan = await b.AppExecution.ConfirmationAsync(context, cancellationToken, planRef);
        if (n(b.GetChildFactoryContext().AgentDefinition.Planning).ConfirmationMode === NativeAgentPlanConfirmationMode.User && approvedPlan?.Status !== NativePlanConfirmationStatus.Approved)
            return NativeToolExecutionResult.Reject('approved_plan_required', 'FormReportAgent cannot be delegated until the user approves the current plan.', { planStatus: approvedPlan === null ? 'missing' : b.FormatPlanConfirmationStatus(approvedPlan.Status) });
        let tree, node;
        if (context.Task.AgentType === 'FormReportChatAgent')
            planRef ??= approvedPlan?.RootPlanRef ?? null;
        try {
            const resolved = await b.SingleNode.ResolveAsync(context, planRef, 'formreport', cancellationToken);
            tree = resolved.Tree;
            node = resolved.Node;
        }
        catch (error) {
            if (is(b, error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('approved_plan_ref_required', b.ExceptionMessage(error));
            throw error;
        }
        const workflowRefs = [...where(n(node.Contract).ResourceRefs, reference => n(reference).Kind === 'workflow')];
        if (workflowRefs.length !== 1 || isBuilderWhitespace(n(workflowRefs[0]).Id ?? ''))
            return NativeToolExecutionResult.Reject('approved_workflow_reference_required', 'The approved Form Report plan does not contain exactly one authoritative Workflow key.');
        let approvedWorkflowKey = trimBuilderWhitespace(n(n(workflowRefs[0]).Id));
        if (isBuilderWhitespace(n(node.Contract).FormReportName ?? ''))
            return NativeToolExecutionResult.Reject('approved_formreport_name_required', 'The approved Form Report plan does not contain an authoritative report name. Regenerate the plan before execution.');
        const target = NativeAppExecutionPlan.Target(tree, node);
        if ((operation === 'create') !== (target === null) || target !== null && target.Id !== reportId)
            return NativeToolExecutionResult.Reject('formreport_target_mismatch', 'Execute the approved report target and action.');
        requirement = b.SingleNode.ExecutionInstructions(tree, node);
        title = node.Title;
        const allowed = any(b.GetChildFactoryContext().AgentDefinition.ChildAgents, binding => n(binding).Enabled && binding.ResultMode === NativeAgentChildResultMode.ReturnToParent && binding.AgentType === 'FormReportAgent');
        if (!allowed)
            throw new NativeChildRuntimeError('AIExecutionStateException', 'FormReportChatAgent cannot delegate directly to FormReportAgent.', 'AI_EXECUTION_INVALID_STATE');
        const normalizedTitle = isBuilderWhitespace(title ?? '') ? 'Form Report' : trimBuilderWhitespace(title);
        if (normalizedTitle.length > 200)
            throw new NativeChildRuntimeError('ArgumentException', "title cannot exceed 200 characters. (Parameter 'title')", null, 'title');
        const resources = n(b.GetFormReportResources()), replay = await b.BusinessExecution.ResumePreparedAsync(context, tree, node, b.FormReportType, value => new NativeDesignObjectRef('formreport', n(value.FormReport).Id), resources.SaveFormReportAsync.bind(resources), cancellationToken);
        if (replay !== null)
            return replay;
        let sourceWorkflow = null;
        try {
            if (await b.SharedResolver.FindAsync(context, tree, node, approvedWorkflowKey, 'workflow', cancellationToken) !== null) {
                sourceWorkflow = await b.SharedResolver.WorkflowVariablesAsync(context, tree, node, approvedWorkflowKey, cancellationToken);
                approvedWorkflowKey = n(sourceWorkflow.GetData(nativeWorkflowSourceJsonTypes.WorkflowMetadata, b.SharedResolver.Bindings.Serialization)).Key;
            }
        }
        catch (error) {
            if (is(b, error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('formreport_source_unavailable', b.ExceptionMessage(error));
            throw error;
        }
        const normalizedReportId = isBuilderWhitespace(reportId ?? '') ? null : trimBuilderWhitespace(reportId);
        if (operation === 'create' && normalizedReportId !== null)
            return NativeToolExecutionResult.Reject('formreport_id_forbidden_on_create', 'reportId is generated for a new Form Report. Omit it.');
        if (operation === 'update' && normalizedReportId === null)
            return NativeToolExecutionResult.Reject('formreport_update_id_required', 'Updating a Form Report requires its exact persisted reportId.');
        const titleError = await b.TitleAvailability.CheckAsync(context, 'formreport', n(node.Contract).FormReportName, target?.Id ?? null, cancellationToken);
        if (titleError !== null)
            return titleError;
        const operationKey = b.BusinessExecution.OperationId(context.Task.TenantId, tree, n(planRef), NativeAppExecutionPlan.Target(tree, node) === null ? 'create' : 'update');
        const childAgent = b.GetChildFactoryContext().AgentRegistry.GetRequired('FormReportAgent');
        const intent = writeNativeFormReportDelegationIntent({ operation, workflowKey: approvedWorkflowKey, reportId: normalizedReportId, requirement: trimBuilderWhitespace(requirement) });
        const additionalContextFrames = [createNativeContextFrame(NativeDesignPlanExecutionFrame.Kind, n(planRef).NodeId, { value: new NativeDesignPlanExecutionFrame(planRef, n(tree.Revision).TreeHash), type: nativeDesignPlanExecutionFrameJsonType })];
        if (sourceWorkflow !== null)
            additionalContextFrames.push(new NativeExternalResources([sourceWorkflow]).ToFrame('FormReportAgent', b.ExternalFrames));
        const sequence = await createNativeChildAgentSequence(b.GetChildFactoryContext(), [nativeChildAgentRequest({ AgentType: 'FormReportAgent', UserMessage: intent,
                DisplayTitle: normalizedTitle, TargetObjectKey: normalizedReportId, InitialDefinition: (await b.BusinessExecution.Baselines.ResolveAsync(context, tree, node, cancellationToken))?.Definition ?? null,
                OperationKey: operationKey, AdditionalContextFrames: additionalContextFrames })], cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeFormReportDelegationContinuationState(childAgent.OutputArtifactType, normalizedReportId, approvedWorkflowKey, planRef), b.StorageSerializer);
    }
}
/** Entire Source Continuation.ResumeAsync, with complete definition/result verification before and after the actual save. */
export class NativeFormReportDelegationContinuation {
    Bindings;
    Resources;
    ResourceCatalog;
    constructor(Bindings, Resources, ResourceCatalog) {
        this.Bindings = Bindings;
        this.Resources = Resources;
        this.ResourceCatalog = ResourceCatalog;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, state = readNativeFormReportDelegationContinuationState(n(context).ContinuationState.getRawText()) ?? invalid('FormReportAgent delegation continuation state is invalid.');
        const replay = await b.BusinessExecution.ReplayAsync(b.Factory, state.PlanRef, cancellationToken);
        if (replay !== null)
            return replay;
        const child = n(context.ChildResults).length === 1 ? n(context.ChildResults[0]) : invalid('FormReportAgent delegation must receive exactly one child result.');
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', child.ErrorMessage ?? 'FormReportAgent did not produce a completed Artifact.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
        if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
            return NativeToolExecutionResult.Reject('unexpected_delegated_agent_artifact', 'FormReportAgent returned an unexpected Artifact type.', { childRunId: n(child.Task).RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
        let definition;
        try {
            definition = readCompleteNativeFormReportDefinition(child.Artifact.Content) ?? (() => { throw new NativeChildRuntimeError('JsonException', 'The Artifact is empty.'); })();
        }
        catch (error) {
            if (is(b, error, 'JsonException'))
                return NativeToolExecutionResult.Reject('formreport_definition_invalid', `FormReportAgent returned an invalid definition: ${b.ExceptionMessage(error)}`);
            throw error;
        }
        const reportId = n(definition.FormReport).Id;
        if (isBuilderWhitespace(reportId ?? '') || reportId !== n(definition.ListInfo).ListId)
            return NativeToolExecutionResult.Reject('formreport_definition_invalid', 'Form Report ID and backing ListID must be the same non-empty value.');
        if (state.TargetKey !== null && state.TargetKey !== reportId)
            return NativeToolExecutionResult.Reject('formreport_target_mismatch', 'The returned Form Report ID does not match the authoritative update target.', { expected: state.TargetKey, actual: reportId });
        if (n(definition.FormReport).DefKey !== state.WorkflowKey)
            return NativeToolExecutionResult.Reject('formreport_workflow_mismatch', 'The returned Form Report Workflow key does not match the approved plan.', { expected: state.WorkflowKey, actual: n(definition.FormReport).DefKey });
        try {
            await b.DefinitionValidator.ValidateDefinitionAsync(definition, this.ResourceCatalog, cancellationToken);
        }
        catch (error) {
            if (is(b, error, 'AIExecutionStateException') || is(b, error, 'ArgumentException') || is(b, error, 'JsonException'))
                return NativeToolExecutionResult.Reject('formreport_definition_invalid', `FormReportAgent returned an invalid definition: ${b.ExceptionMessage(error)}`);
            throw error;
        }
        const tree = await n(b.Factory.DesignPlans).GetAsync(b.Factory.Task.TenantId, n(state.PlanRef).RevisionId, cancellationToken) ?? invalid('Report revision is missing.');
        const node = b.BusinessExecution.Baselines.Validator.Resolve(tree, state.PlanRef);
        try {
            await b.SharedResolver.ValidateFormReportAsync(b.Factory, tree, node, definition, cancellationToken);
        }
        catch (error) {
            if (is(b, error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('formreport_source_mismatch', b.ExceptionMessage(error));
            throw error;
        }
        if (isBuilderWhitespace(n(node.Contract).FormReportName ?? ''))
            return NativeToolExecutionResult.Reject('approved_formreport_name_required', 'The approved Form Report plan does not contain an authoritative report name. Regenerate the plan before execution.');
        const approvedReportName = trimBuilderWhitespace(n(n(node.Contract).FormReportName));
        if (n(definition.FormReport).Name !== approvedReportName)
            return NativeToolExecutionResult.Reject('approved_formreport_name_mismatch', 'The returned Form Report name does not match the approved plan.', { expected: approvedReportName, actual: n(definition.FormReport).Name });
        const titleError = await b.TitleAvailability.CheckAsync(b.Factory, 'formreport', approvedReportName, state.TargetKey, cancellationToken);
        if (titleError !== null)
            return titleError;
        try {
            validateCompleteNativeReportViewResults(n(node.Contract).ReportViews, definition.Views, definition.Fields, b.ViewOperations, completeNativeReportViewApplicationCategory(n(node.Contract).ReportViews, () => getRequiredApplicationScopeFromToolContext(b.Factory)));
        }
        catch (error) {
            if (is(b, error, 'ArgumentException'))
                return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', b.ExceptionMessage(error));
            throw error;
        }
        const saved = await b.BusinessExecution.SaveAsync(b.Factory, state.PlanRef, definition, b.FormReportType, value => new NativeDesignObjectRef('formreport', n(value.FormReport).Id), this.Resources.SaveFormReportAsync.bind(this.Resources), cancellationToken);
        if (isBuilderWhitespace(n(saved.FormReport).Id ?? '') || n(saved.FormReport).Id !== n(saved.ListInfo).ListId || n(saved.FormReport).Id !== reportId)
            invalid('The host returned an incomplete or inconsistent Form Report definition.');
        if (n(saved.FormReport).Name !== approvedReportName || n(saved.FormReport).DefKey !== state.WorkflowKey)
            invalid('The host changed the approved report identity or title.');
        await b.DefinitionValidator.ValidateDefinitionAsync(saved, this.ResourceCatalog, cancellationToken);
        validateCompleteNativeReportViewResults(n(node.Contract).ReportViews, saved.Views, saved.Fields, b.ViewOperations, completeNativeReportViewApplicationCategory(n(node.Contract).ReportViews, () => getRequiredApplicationScopeFromToolContext(b.Factory)));
        const permissions = await b.Permissions.EnsureAsync(b.Factory, state.PlanRef, cancellationToken);
        await b.Progress.RecordSavedAsync(b.Factory, state.PlanRef, new NativeDesignObjectRef('formreport', n(saved.FormReport).Id), n(child.Task).RunId, cancellationToken);
        return new NativeToolExecutionResult({ saved: true, status: 'completed', permissions, targetKey: n(saved.FormReport).Id, reportName: n(saved.FormReport).Name,
            savedViews: [...select(saved.Views, view => n(view).Title)], viewConfigurationVerified: ((views) => views !== null && views.length > 0)(n(node.Contract).ReportViews) }, { delegated: true, agentType: 'FormReportAgent', runId: b.FormatInt64Invariant(n(child.Task).RunId), resourceRef: new NativeDesignObjectRef('formreport', n(saved.FormReport).Id),
            operationId: await b.BusinessExecution.SavedOperationIdAsync(b.Factory, state.PlanRef, cancellationToken),
            artifact: { type: child.Artifact.ArtifactType, schemaVersion: child.Artifact.SchemaVersion, contentHash: child.Artifact.ContentHash } });
    }
}
export const nativeFormReportDelegationParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: 'create for a new Form Report; update for an existing report.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete task instructions for FormReportAgent.', Optional: false },
    { Name: 'title', ClrType: 'System.String', Description: 'Short report title shown in task progress.', Optional: true, DefaultValue: null },
    { Name: 'reportId', ClrType: 'System.String', Description: 'Required authoritative Form Report ID for update; forbidden for create.', Optional: true, DefaultValue: null },
    { Name: 'planRef', ClrType: 'Akmii.AIBuilder.Engine.DesignPlans.PlanRef', Optional: true, DefaultValue: null },
    { Name: 'retryApprovedPlan', ClrType: 'System.Boolean', Optional: true, DefaultValue: false }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Optional: true },
];
/** Entire tool metadata, dynamic schema, handler and captured-resource continuation factories. */
export class NativeFormReportAgentDelegationTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'delegate_to_formreport_agent';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeFormReportAgentDelegationTool.ToolName; }
    get EventDisplayName() { return 'Form Report Agent'; }
    get Description() { return 'Delegate a Form Report task and wait for its validated, persisted result.'; }
    get AgentContextType() { return this.Operations.GetAgentContextInterfaceType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'title', 'reportId']); }
    get InputSchemaJson() { return nativeFormReportDelegationInputSchema; }
    GetInputSchemaJson(context) {
        const b = this.Operations.GetExecutionBindings(context);
        if (b.Factory.Task.AgentType !== 'FormReportChatAgent')
            return this.InputSchemaJson;
        const schema = n(Node.parse(this.InputSchemaJson, undefined, {}, b.JsonDomHashContext)).asObject();
        n(schema.get('properties')).asObject().remove('planRef');
        const required = n(schema.get('required')).asArray();
        let match = null, found = false;
        for (const item of required)
            if (n(item).getValue('System.String') === 'planRef') {
                if (found)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                found = true;
                match = item;
            }
        if (!found)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
        required.remove(match);
        n(schema.get('properties')).set('retryApprovedPlan', new Obj([
            ['type', Value.create('boolean', nativeJsonDomTypes.string)], ['description', Value.create('Legacy compatibility flag. Approval recovery always verifies the current fixed approved plan and does not depend on this flag.', nativeJsonDomTypes.string)],
        ], undefined, b.JsonDomHashContext));
        return schema.toJsonString();
    }
    CreateHandler(context) { return this.Operations.MaterializeHandler(new NativeFormReportDelegationHandler(this.Operations.GetExecutionBindings(context)), nativeFormReportDelegationParameters); }
    CreateContinuationHandler(context) {
        const b = this.Operations.GetExecutionBindings(context), resources = b.GetFormReportResources() ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'The host must provide IFormReportResourceService before enabling the Form Report Agent Tool.'); })();
        return this.Operations.MaterializeContinuationHandler(new NativeFormReportDelegationContinuation(b, resources, b.ResourceCatalog));
    }
}
export const nativeFormReportDelegationInputSchema = '{"type":"object","additionalProperties":false,"required":["operation","requirement","planRef"],"properties":{"planRef":{"type":"object","additionalProperties":false,"required":["revisionId","nodeId"],"properties":{"revisionId":{"type":"string"},"nodeId":{"type":"string"}}},"operation":{"type":"string","enum":["create","update"]},"requirement":{"type":"string","minLength":1},"title":{"type":"string","minLength":1,"maxLength":200},"reportId":{"type":"string","minLength":1}}}';
