import { NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativePlanConfirmationStatus } from '../contracts/native-task-runtime-state.js';
import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
import { NativeChildAgentStartMode, nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeDashboardDefinition, hasNativeDashboardSourceExtension, NativeDashboardDelegationContinuationState, readNativeDashboardDelegationContinuationState, NativeDesignPlanExecutionFrame, nativeDesignPlanExecutionFrameJsonType, NativeAppExecutionPlan, nativeDesignObjectRefEquals, nativeListObject as n } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeDashboardFormSupport } from './native-dashboard-form-support.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { validateNativeDashboardDelegationDefinition, getNativeDashboardDelegationSummary } from './native-dashboard-delegation-validation.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
function requiredText(value, name) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    if (isBuilderWhitespace(value))
        throw new NativeChildRuntimeError('ArgumentException', `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${name}')`, null, name);
}
function rejectUnsupportedUpdate(id) {
    return NativeToolExecutionResult.Reject('dashboard_source_extension_required', `Dashboard '${id}' must have Ext2.src set to true before it can be updated.`);
}
/** Entire original Handler.DelegateAsync; supplied task is validated before approved instructions replace it. */
export class NativeDashboardDelegationHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async DelegateAsync(task, title, isNew, dashboardId = null, executionSupplement = null, planRef = null, cancellationToken) {
        requiredText(task, 'task');
        requiredText(title, 'title');
        const b = this.Bindings, context = b.Factory;
        const approved = await b.AppExecution.ConfirmationAsync(context, cancellationToken, planRef);
        if (approved?.Status !== NativePlanConfirmationStatus.Approved)
            return NativeToolExecutionResult.Reject('approved_plan_required', 'DashboardAgent cannot be delegated until the user approves the current plan.', { planStatus: approved === null ? 'missing' : b.FormatPlanConfirmationStatus(approved.Status) });
        let tree, node;
        try {
            const resolved = await b.SingleNode.ResolveAsync(context, planRef, 'dashboard', cancellationToken);
            tree = resolved.Tree;
            node = resolved.Node;
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('approved_plan_ref_required', b.ExceptionMessage(error));
            throw error;
        }
        if (isNew !== (NativeAppExecutionPlan.Target(tree, node) === null)
            || NativeAppExecutionPlan.Target(tree, node) !== null && !nativeDesignObjectRefEquals(NativeAppExecutionPlan.Target(tree, node), new NativeDesignObjectRef('dashboard', dashboardId ?? '')))
            return NativeToolExecutionResult.Reject('dashboard_target_mismatch', 'Execute the approved Dashboard action and target.');
        task = b.SingleNode.ExecutionInstructions(tree, node);
        const normalizedTitle = trimBuilderWhitespace(title);
        if (normalizedTitle.length > 200)
            throw new NativeChildRuntimeError('ArgumentException', "title cannot exceed 200 characters. (Parameter 'title')", null, 'title');
        const dashboardResources = n(b.GetDashboardResources());
        const replay = await b.BusinessExecution.ResumePreparedAsync(context, tree, node, b.DashboardType, value => new NativeDesignObjectRef('dashboard', value.LayoutId), dashboardResources.SaveDashboardAsync.bind(dashboardResources), cancellationToken);
        if (replay !== null)
            return replay;
        const normalizedId = dashboardId === null || isBuilderWhitespace(dashboardId) ? null : trimBuilderWhitespace(dashboardId);
        if (isNew && normalizedId !== null)
            return NativeToolExecutionResult.Reject('dashboard_operation_invalid', 'A new Dashboard must not specify an existing dashboardId.');
        if (!isNew && normalizedId === null)
            return NativeToolExecutionResult.Reject('dashboard_operation_invalid', 'A Dashboard update requires dashboardId.');
        let existing = null;
        if (normalizedId !== null) {
            try {
                existing = await b.BusinessExecution.BaselineAsync(context, tree, node, b.DashboardType, cancellationToken);
            }
            catch (error) {
                if (this.Is(error, 'OperationCanceledException') && b.IsCancellationRequested(cancellationToken))
                    throw error;
                if (this.Is(error, 'InvalidDataException'))
                    return NativeToolExecutionResult.Reject('resource_baseline_conflict', b.ExceptionMessage(error));
                return NativeToolExecutionResult.Reject('dashboard_load_failed', 'The authoritative Dashboard could not be loaded.', { dashboardId: normalizedId });
            }
            if (existing === null)
                return NativeToolExecutionResult.Reject('dashboard_not_found', `Dashboard '${normalizedId}' was not found.`);
            if (!hasNativeDashboardSourceExtension(existing.Ext2))
                return rejectUnsupportedUpdate(normalizedId);
        }
        const operationKey = b.BusinessExecution.OperationId(context.Task.TenantId, tree, n(planRef), NativeAppExecutionPlan.Target(tree, node) === null ? 'create' : 'update');
        let retryIdentity = null, resumableDraft = null;
        if (existing === null) {
            retryIdentity = { ParentAgentType: b.GetChildFactoryContext().AgentDefinition.AgentType, ChildAgentType: 'DashboardAgent', Title: operationKey, TargetObjectKey: operationKey };
            resumableDraft = b.GetRuntimeState().TakeChildAgentRetryDraft(retryIdentity);
        }
        let initial = existing?.LayoutView ?? resumableDraft;
        const needsInitialization = existing !== null ? NativeDashboardFormSupport.NeedsInitialization(existing.LayoutView) : resumableDraft === null;
        if (needsInitialization) {
            initial = await NativeDashboardFormSupport.InitializeAsync(b.ResourceCatalog, existing?.Title ?? normalizedTitle, null, b.DefaultJsonNodeSerialization, b.JsonDomHashContext, cancellationToken);
            if (initial === null)
                return NativeToolExecutionResult.Reject('dashboard_form_sample_not_found', 'Dashboard Form default sample was not found.');
        }
        const initialized = initial ?? invalid('Dashboard Form definition is unavailable.'), controls = NativeDashboardFormSupport.GetControlsSummary(initialized, b.JsonDomHashContext);
        const agent = b.GetChildFactoryContext().AgentRegistry.GetRequired('DashboardAgent');
        let childTask = trimBuilderWhitespace(task);
        const supplement = executionSupplement === null ? '' : trimBuilderWhitespace(executionSupplement);
        if (supplement.length > 0) {
            childTask += '\n\nExecution supplement (trusted runtime context):\n' + supplement;
            childTask += '\n\nBefore executing, reconcile this supplement with the approved plan into a coherent internal execution plan.';
        }
        try {
            const sequence = await createNativeChildAgentSequence(b.GetChildFactoryContext(), [nativeChildAgentRequest({ AgentType: 'DashboardAgent',
                    UserMessage: b.SerializeDefaultChildMessage({ isNew, requirement: childTask, controls }), DisplayTitle: normalizedTitle, TargetObjectKey: normalizedId, OperationKey: operationKey,
                    InitialDefinition: initialized, StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan, AdditionalContextFrames: [
                        createNativeContextFrame(NativeDesignPlanExecutionFrame.Kind, n(planRef).NodeId, { value: new NativeDesignPlanExecutionFrame(planRef, n(tree.Revision).TreeHash), type: nativeDesignPlanExecutionFrameJsonType }),
                        createNativeContextFrame(NativeDashboardAgentContext.FrameKind, normalizedId),
                    ] })], cancellationToken);
            return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDashboardDelegationContinuationState(agent.OutputArtifactType, normalizedId, planRef), b.StorageSerializer);
        }
        catch (error) {
            if (retryIdentity !== null && resumableDraft !== null)
                b.GetRuntimeState().SaveChildAgentRetryDraft({ Identity: retryIdentity, Definition: resumableDraft });
            throw error;
        }
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family);
    }
}
/** Full original Continuation.ResumeAsync, using the same captured authoritative resource service. */
export class NativeDashboardDelegationContinuation {
    Bindings;
    ResourceCatalog;
    IdGenerator;
    DashboardResources;
    constructor(Bindings, ResourceCatalog, IdGenerator, DashboardResources) {
        this.Bindings = Bindings;
        this.ResourceCatalog = ResourceCatalog;
        this.IdGenerator = IdGenerator;
        this.DashboardResources = DashboardResources;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, state = readNativeDashboardDelegationContinuationState(n(context).ContinuationState.getRawText()) ?? invalid('DashboardAgent delegation continuation state is invalid.');
        const replay = await b.BusinessExecution.ReplayAsync(b.Factory, state.PlanRef, cancellationToken);
        if (replay !== null)
            return replay;
        const child = n(context.ChildResults).length === 1 ? n(context.ChildResults[0]) : invalid('DashboardAgent delegation must receive exactly one child result.');
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', child.ErrorMessage ?? 'DashboardAgent did not produce a completed Artifact.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
        if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
            return NativeToolExecutionResult.Reject('unexpected_delegated_agent_artifact', 'DashboardAgent returned an unexpected Artifact type.', { childRunId: n(child.Task).RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
        const document = new NativeJsonDocument(child.Artifact.Content);
        try {
            const layout = document.rootElement.clone();
            const title = layout.valueKind === 'Object' ? layout.tryGetProperty('title') : undefined;
            const artifactTitle = title?.valueKind === 'String' ? title.getString() : null;
            let extension;
            if (state.LayoutId !== null) {
                const existing = await this.DashboardResources.GetDashboardAsync(state.LayoutId, cancellationToken);
                if (existing?.LayoutId !== state.LayoutId || !hasNativeDashboardSourceExtension(existing.Ext2))
                    return rejectUnsupportedUpdate(state.LayoutId);
                extension = existing.Ext2;
            }
            let definition = new NativeDashboardDefinition({ Title: artifactTitle ?? '', LayoutId: state.LayoutId, LayoutView: layout, ...(extension === undefined ? {} : { Ext2: extension }) });
            const rejection = await validateNativeDashboardDelegationDefinition(definition, this.ResourceCatalog, b.JsonDomHashContext, cancellationToken);
            if (rejection !== null)
                return rejection;
            if (definition.LayoutId === null || isBuilderWhitespace(definition.LayoutId))
                definition = b.WithDashboardDefinition(definition, () => ({ LayoutId: this.IdGenerator.NextStringId() }));
            const saved = await b.BusinessExecution.SaveAsync(b.Factory, state.PlanRef, definition, b.DashboardType, value => new NativeDesignObjectRef('dashboard', value.LayoutId), this.DashboardResources.SaveDashboardAsync.bind(this.DashboardResources), cancellationToken);
            const savedRejection = await validateNativeDashboardDelegationDefinition(saved, this.ResourceCatalog, b.JsonDomHashContext, cancellationToken);
            if (saved.LayoutId === null || isBuilderWhitespace(saved.LayoutId) || savedRejection !== null)
                invalid('The host returned an incomplete or invalid Dashboard definition.');
            if (saved.LayoutId !== definition.LayoutId)
                invalid('Dashboard save changed the assigned identity.');
            if (saved.Title !== definition.Title)
                invalid('The host changed the submitted Dashboard title.');
            const permissions = await b.Permissions.EnsureAsync(b.Factory, state.PlanRef, cancellationToken);
            await b.Progress.RecordSavedAsync(b.Factory, state.PlanRef, new NativeDesignObjectRef('dashboard', saved.LayoutId), n(child.Task).RunId, cancellationToken);
            return new NativeToolExecutionResult({ delegated: true, saved: true, status: 'completed', agentType: 'DashboardAgent', permissions, runId: b.FormatInt64Invariant(n(child.Task).RunId),
                summary: getNativeDashboardDelegationSummary(child.StructuredOutcome), targetKey: saved.LayoutId, resourceRef: new NativeDesignObjectRef('dashboard', saved.LayoutId),
                operationId: await b.BusinessExecution.SavedOperationIdAsync(b.Factory, state.PlanRef, cancellationToken),
                artifact: { type: child.Artifact.ArtifactType, schemaVersion: child.Artifact.SchemaVersion, contentHash: child.Artifact.ContentHash } });
        }
        finally {
            document.dispose();
        }
    }
}
export const nativeDashboardDelegationParameters = [
    { Name: 'task', ClrType: 'System.String', Optional: false }, { Name: 'title', ClrType: 'System.String', Optional: false }, { Name: 'isNew', ClrType: 'System.Boolean', Optional: false },
    { Name: 'dashboardId', ClrType: 'System.String', Optional: true, DefaultValue: null }, { Name: 'executionSupplement', ClrType: 'System.String', Optional: true, DefaultValue: null },
    { Name: 'planRef', ClrType: 'Akmii.AIBuilder.Engine.DesignPlans.PlanRef', Optional: true, DefaultValue: null }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Optional: true },
];
/** Entire original tool metadata and factory, over the sole complete AIBuilderTool/Factory. */
export class NativeDashboardAgentDelegationTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'delegate_to_dashboard_agent';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDashboardAgentDelegationTool.ToolName; }
    get EventDisplayName() { return 'Dashboard Agent'; }
    get Description() { return 'Delegate a dashboard-specific task to DashboardAgent and wait for its durable result.'; }
    get AgentContextType() { return this.Operations.GetAgentContextInterfaceType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['title']); }
    get InputSchemaJson() { return nativeDashboardDelegationInputSchema; }
    CreateHandler(context) {
        return this.Operations.MaterializeHandler(new NativeDashboardDelegationHandler(this.Operations.GetExecutionBindings(context)), nativeDashboardDelegationParameters);
    }
    CreateContinuationHandler(context) {
        const b = this.Operations.GetExecutionBindings(context), catalog = b.ResourceCatalog, idGenerator = b.GetIdGenerator(), resources = b.GetDashboardResources()
            ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'The host must provide IDashboardResourceService before enabling the Dashboard Agent Tool.'); })();
        return this.Operations.MaterializeContinuationHandler(new NativeDashboardDelegationContinuation(b, catalog, idGenerator, resources));
    }
}
export const nativeDashboardDelegationInputSchema = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"properties\": {\n    \"planRef\": {\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"revisionId\",\"nodeId\"],\"properties\":{\"revisionId\":{\"type\":\"string\"},\"nodeId\":{\"type\":\"string\"}}},\n    \"task\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"maxLength\": 16000,\n      \"description\": \"Complete execution instructions, including trusted identifiers resolved during planning that are intentionally absent from the user-visible plan.\"\n    },\n    \"title\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"maxLength\": 200,\n      \"description\": \"Business name of the Dashboard being created or updated, not the plan heading or a task description. Initializes a new page; the validated Form artifact's title is persisted.\"\n    },\n    \"isNew\": {\n      \"type\": \"boolean\",\n      \"description\": \"True for a new Dashboard; false for an update. Must match the approved action and target.\"\n    },\n    \"dashboardId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"maxLength\": 128,\n      \"description\": \"Existing persisted Dashboard object ID for an update. Never pass this parameter when creating a new Dashboard; omit it entirely.\"\n    },\n    \"executionSupplement\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"maxLength\": 8000,\n      \"description\": \"Trusted, user-confirmed clarification that resolves the current pending execution question. It may replace only the exact blocked value named by that input_required decision and may not otherwise expand or replace the approved plan.\"\n    }\n  },\n  \"required\": [\"task\", \"title\", \"isNew\", \"planRef\"]\n}";
