import { NativePlanConfirmationStatus } from '../contracts/native-task-runtime-state.js';
import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
import { nativeChildAgentRequest, NativeAgentPlanConfirmationMode, NativeAgentChildResultMode } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeAppExecutionPlan, NativeDesignPlanExecutionFrame, nativeDesignPlanExecutionFrameJsonType, NativeDataReportDelegationContinuationState, readNativeDataReportDelegationContinuationState, writeNativeDataReportDelegationIntent, deserializeNativeJson, nativeDataReportDefinitionJsonType, NativeJsonSerializerError, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Value, nativeJsonDomTypes, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, getRequiredApplicationScopeFromToolContext, NativeExternalResources } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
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
/** Entire original ResolveChildResources; the actual CLR context test precedes resource lookup and record clone. */
export function resolveNativeDataReportDelegationChildResources(b) {
    if (!b.IsDataReportDesignerChatContext(b.GetChildFactoryContext().AgentContext.Current))
        return null;
    const resources = b.GetChildFactoryContext().AgentRegistry.GetRequired('DataReportAgent').Resources ?? (() => { throw new NativeChildRuntimeError('AIBuilderConfigurationException', 'Data Report Designer requires a resource binding.', 'AI_CONFIGURATION_INVALID'); })();
    return b.WithRecord(resources, () => ({ ResultSchemaPath: NativeDataReportDesignerBaseline.ResultSchemaPath }));
}
/** Entire Source Handler.DelegateAsync, preserving approval/target/replay/source/title/baseline/dispatch order. */
export class NativeDataReportDelegationHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async DelegateAsync(operation, requirement, title = null, reportId = null, planRef = null, retryApprovedPlan = false, cancellationToken) {
        // Source keeps this legacy parameter without consulting it.
        void retryApprovedPlan;
        void title;
        if (operation !== 'create' && operation !== 'update')
            return NativeToolExecutionResult.Reject('invalid_datareport_operation', 'operation must be create or update.');
        requiredText(requirement, 'requirement');
        const b = this.Bindings, context = b.Factory;
        const approvedPlan = await b.AppExecution.ConfirmationAsync(context, cancellationToken, planRef);
        if (n(b.GetChildFactoryContext().AgentDefinition.Planning).ConfirmationMode === NativeAgentPlanConfirmationMode.User && approvedPlan?.Status !== NativePlanConfirmationStatus.Approved)
            return NativeToolExecutionResult.Reject('approved_plan_required', 'DataReportAgent cannot be delegated until the user approves the current plan.', { planStatus: approvedPlan === null ? 'missing' : b.FormatPlanConfirmationStatus(approvedPlan.Status) });
        let tree, node;
        if (context.Task.AgentType === 'DataReportChatAgent')
            planRef ??= approvedPlan?.RootPlanRef ?? null;
        try {
            const resolved = await b.SingleNode.ResolveAsync(context, planRef, 'datareport', cancellationToken);
            tree = resolved.Tree;
            node = resolved.Node;
        }
        catch (error) {
            if (is(b, error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('approved_plan_ref_required', b.ExceptionMessage(error));
            throw error;
        }
        const resources = n(b.GetDataReportResources()), replay = await b.BusinessExecution.ResumePreparedAsync(context, tree, node, b.DataReportType, value => new NativeDesignObjectRef('datareport', n(value.DataReport).Id), resources.SaveDataReportAsync.bind(resources), cancellationToken);
        if (replay !== null)
            return replay;
        const normalizedReportId = isBuilderWhitespace(reportId ?? '') ? null : trimBuilderWhitespace(reportId), target = NativeAppExecutionPlan.Target(tree, node);
        if ((operation === 'create') !== (target === null) || target !== null && (target.Kind !== 'datareport' || target.Id !== normalizedReportId))
            return NativeToolExecutionResult.Reject('datareport_target_mismatch', 'Execute the approved Data Report target and action.');
        if (operation === 'create' && normalizedReportId !== null)
            return NativeToolExecutionResult.Reject('datareport_id_forbidden_on_create', 'reportId is generated for a new Data Report. Omit it.');
        if (operation === 'update' && normalizedReportId === null)
            return NativeToolExecutionResult.Reject('datareport_update_id_required', 'Updating a Data Report requires its exact persisted reportId.');
        if (isBuilderWhitespace(n(node.Contract).DataReportName ?? ''))
            return NativeToolExecutionResult.Reject('approved_datareport_name_required', 'The approved Data Report plan does not contain an authoritative report name.');
        const listRefs = [...where(n(node.Contract).ResourceRefs, reference => n(reference).Kind === 'datalist')];
        if (listRefs.length === 0 || listRefs.length !== n(n(node.Contract).ResourceRefs).length || any(listRefs, reference => isBuilderWhitespace(n(reference).Id ?? '')))
            return NativeToolExecutionResult.Reject('approved_list_references_required', 'The approved Data Report plan must contain its authoritative Data List references.');
        const allowed = any(b.GetChildFactoryContext().AgentDefinition.ChildAgents, binding => n(binding).Enabled && binding.ResultMode === NativeAgentChildResultMode.ReturnToParent && binding.AgentType === 'DataReportAgent');
        if (!allowed)
            throw new NativeChildRuntimeError('AIExecutionStateException', 'DataReportChatAgent cannot delegate directly to DataReportAgent.', 'AI_EXECUTION_INVALID_STATE');
        let sourceLists = [];
        try {
            let hasSharedSource = false;
            for (const reference of listRefs) {
                const found = await b.SharedResolver.FindAsync(context, tree, node, n(reference).Id, 'list', cancellationToken) !== null;
                hasSharedSource = hasSharedSource || found;
            }
            if (hasSharedSource)
                sourceLists = await b.SharedResolver.ListsAsync(context, tree, node, select(listRefs, reference => n(reference).Id), cancellationToken);
        }
        catch (error) {
            if (is(b, error, 'InvalidDataException'))
                return NativeToolExecutionResult.Reject('datareport_source_unavailable', b.ExceptionMessage(error));
            throw error;
        }
        const titleError = await b.TitleAvailability.CheckAsync(context, 'datareport', n(node.Contract).DataReportName, target?.Id ?? null, cancellationToken);
        if (titleError !== null)
            return titleError;
        let normalizedTitle = node.Title;
        if (isBuilderWhitespace(normalizedTitle ?? ''))
            normalizedTitle = 'Data Report';
        requirement = b.SingleNode.ExecutionInstructions(tree, node);
        const childAgent = b.GetChildFactoryContext().AgentRegistry.GetRequired('DataReportAgent');
        const intent = writeNativeDataReportDelegationIntent({ operation, reportId: normalizedReportId, requirement });
        const additionalContextFrames = [createNativeContextFrame(NativeDesignPlanExecutionFrame.Kind, n(planRef).NodeId, { value: new NativeDesignPlanExecutionFrame(planRef, n(tree.Revision).TreeHash), type: nativeDesignPlanExecutionFrameJsonType })];
        if (sourceLists.length > 0)
            additionalContextFrames.push(new NativeExternalResources(sourceLists).ToFrame('DataReportAgent', b.ExternalFrames));
        const sequence = await createNativeChildAgentSequence(b.GetChildFactoryContext(), [nativeChildAgentRequest({ AgentType: 'DataReportAgent',
                Resources: resolveNativeDataReportDelegationChildResources(b), UserMessage: intent, DisplayTitle: trimBuilderWhitespace(normalizedTitle), TargetObjectKey: normalizedReportId,
                InitialDefinition: (await b.BusinessExecution.Baselines.ResolveAsync(context, tree, node, cancellationToken))?.Definition ?? null,
                OperationKey: b.BusinessExecution.OperationId(context.Task.TenantId, tree, n(planRef), operation), AdditionalContextFrames: additionalContextFrames })], cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDataReportDelegationContinuationState(childAgent.OutputArtifactType, normalizedReportId, planRef, sourceLists.length === 0 ? null : [...b.DefinitionValidator.Primitives.DistinctOrdinal(select(sourceLists, source => n(source).Id))]), b.StorageSerializer);
    }
}
/** Entire Source Continuation.ResumeAsync, with complete definition/result verification before and after the actual save. */
export class NativeDataReportDelegationContinuation {
    Bindings;
    Resources;
    ResourceCatalog;
    constructor(Bindings, Resources, ResourceCatalog) {
        this.Bindings = Bindings;
        this.Resources = Resources;
        this.ResourceCatalog = ResourceCatalog;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, state = readNativeDataReportDelegationContinuationState(n(context).ContinuationState.getRawText()) ?? invalid('DataReportAgent delegation continuation state is invalid.');
        const replay = await b.BusinessExecution.ReplayAsync(b.Factory, state.PlanRef, cancellationToken);
        if (replay !== null)
            return replay;
        const child = n(context.ChildResults).length === 1 ? n(context.ChildResults[0]) : invalid('DataReportAgent delegation must receive exactly one child result.');
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', child.ErrorMessage ?? 'DataReportAgent did not produce a completed Artifact.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
        if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
            return NativeToolExecutionResult.Reject('unexpected_delegated_agent_artifact', 'DataReportAgent returned an unexpected Artifact type.', { expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
        let definition;
        try {
            definition = deserializeNativeJson(child.Artifact.Content, nativeDataReportDefinitionJsonType, 'context') ?? (() => { throw new NativeChildRuntimeError('JsonException', 'The Artifact is empty.'); })();
        }
        catch (error) {
            if (is(b, error, 'JsonException'))
                return NativeToolExecutionResult.Reject('datareport_definition_invalid', `DataReportAgent returned an invalid definition: ${b.ExceptionMessage(error)}`);
            throw error;
        }
        if (state.TargetKey !== null && (state.TargetKey !== n(definition.DataReport).Id || state.TargetKey !== n(definition.ListInfo).ListId))
            return NativeToolExecutionResult.Reject('datareport_target_mismatch', 'The returned Data Report ID does not match the authoritative update target.', { expected: state.TargetKey, actual: n(definition.DataReport).Id });
        const tree = await n(b.Factory.DesignPlans).GetAsync(b.Factory.Task.TenantId, n(state.PlanRef).RevisionId, cancellationToken) ?? invalid('Data Report revision is missing.');
        const node = b.BusinessExecution.Baselines.Validator.Resolve(tree, state.PlanRef);
        const effectiveNode = state.ResolvedSourceIds === null ? node : b.WithRecord(node, () => ({ Contract: b.WithRecord(n(node.Contract), () => ({
                ResourceRefs: [...select(state.ResolvedSourceIds, id => new NativeDesignObjectRef('datalist', id))],
            })) }));
        let baselineDefinition = null;
        if (state.TargetKey !== null) {
            const baseline = await b.BusinessExecution.Baselines.ResolveAsync(b.Factory, tree, node, cancellationToken) ?? invalid('The existing Data Report baseline is unavailable.');
            baselineDefinition = b.BusinessExecution.Baselines.Bindings.Serialization.Deserialize(baseline.Definition, b.DataReportType, 'context') ?? invalid('The existing Data Report baseline is invalid.');
            if (n(baselineDefinition.DataReport).Id !== state.TargetKey || n(baselineDefinition.ListInfo).ListId !== state.TargetKey)
                invalid('The existing Data Report baseline identity is invalid.');
            if (!n(definition.ListInfo).IsItemPerm)
                definition = b.WithRecord(definition, () => ({ ListInfo: b.WithRecord(n(definition.ListInfo), () => ({ IsItemPerm: true })) }));
        }
        try {
            await b.DefinitionValidator.ValidateDefinitionAsync(definition, effectiveNode, this.ResourceCatalog, b.SharedResolver.Bindings.DataLists(b.Factory), state.TargetKey === null, baselineDefinition === null ? null : n(baselineDefinition.ListInfo).LayoutView, cancellationToken, completeNativeReportViewApplicationCategory(n(node.Contract).ReportViews, () => getRequiredApplicationScopeFromToolContext(b.Factory)));
        }
        catch (error) {
            if (is(b, error, 'AIExecutionStateException') || is(b, error, 'ArgumentException') || is(b, error, 'JsonException'))
                return NativeToolExecutionResult.Reject('datareport_definition_invalid', `DataReportAgent returned an invalid definition: ${b.ExceptionMessage(error)}`);
            throw error;
        }
        const titleError = await b.TitleAvailability.CheckAsync(b.Factory, 'datareport', n(definition.ListInfo).Title, state.TargetKey, cancellationToken);
        if (titleError !== null)
            return titleError;
        const saved = await b.BusinessExecution.SaveAsync(b.Factory, state.PlanRef, definition, b.DataReportType, value => new NativeDesignObjectRef('datareport', n(value.DataReport).Id), this.Resources.SaveDataReportAsync.bind(this.Resources), cancellationToken);
        if (n(saved.DataReport).Id !== n(definition.DataReport).Id || n(saved.ListInfo).ListId !== n(definition.ListInfo).ListId || n(saved.ListInfo).Title !== n(definition.ListInfo).Title)
            invalid('The host changed the approved Data Report identity or title.');
        await b.DefinitionValidator.ValidateDefinitionAsync(saved, effectiveNode, this.ResourceCatalog, b.SharedResolver.Bindings.DataLists(b.Factory), state.TargetKey === null, baselineDefinition === null ? null : n(baselineDefinition.ListInfo).LayoutView, cancellationToken, completeNativeReportViewApplicationCategory(n(node.Contract).ReportViews, () => getRequiredApplicationScopeFromToolContext(b.Factory)));
        await b.Progress.RecordSavedAsync(b.Factory, state.PlanRef, new NativeDesignObjectRef('datareport', n(saved.DataReport).Id), n(child.Task).RunId, cancellationToken);
        const permissions = await b.Permissions.EnsureAsync(b.Factory, state.PlanRef, cancellationToken), publication = await b.Publication.PublishAsync(b.Factory, state.PlanRef, cancellationToken);
        return new NativeToolExecutionResult({ saved: true, publication, status: 'completed', permissions, targetKey: n(saved.DataReport).Id, reportName: n(saved.DataReport).Name,
            savedViews: [...select(saved.Views, view => n(view).Title)], viewConfigurationVerified: ((views) => views !== null && views.length > 0)(n(node.Contract).ReportViews) }, { delegated: true, agentType: 'DataReportAgent', runId: b.FormatInt64Invariant(n(child.Task).RunId), resourceRef: new NativeDesignObjectRef('datareport', n(saved.DataReport).Id),
            operationId: await b.BusinessExecution.SavedOperationIdAsync(b.Factory, state.PlanRef, cancellationToken),
            artifact: { type: child.Artifact.ArtifactType, schemaVersion: child.Artifact.SchemaVersion, contentHash: child.Artifact.ContentHash } });
    }
}
export const nativeDataReportDelegationParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: 'create for a new Data Report; update for an existing report.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete task instructions for DataReportAgent.', Optional: false },
    { Name: 'title', ClrType: 'System.String', Description: 'Short report title shown in task progress.', Optional: true, DefaultValue: null },
    { Name: 'reportId', ClrType: 'System.String', Description: 'Required authoritative Data Report ID for update; forbidden for create.', Optional: true, DefaultValue: null },
    { Name: 'planRef', ClrType: 'Akmii.AIBuilder.Engine.DesignPlans.PlanRef', Optional: true, DefaultValue: null },
    { Name: 'retryApprovedPlan', ClrType: 'System.Boolean', Optional: true, DefaultValue: false }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Optional: true },
];
/** Entire tool metadata, dynamic schema, handler and captured-resource continuation factories. */
export class NativeDataReportAgentDelegationTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'delegate_to_datareport_agent';
    static ResolveChildResources(bindings) {
        return resolveNativeDataReportDelegationChildResources(bindings);
    }
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportAgentDelegationTool.ToolName; }
    get EventDisplayName() { return 'Data Report Agent'; }
    get Description() { return 'Delegate an approved Data Report create or update task and wait for its validated, persisted result.'; }
    get AgentContextType() { return this.Operations.GetAgentContextInterfaceType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'title']); }
    get InputSchemaJson() { return nativeDataReportDelegationInputSchema; }
    GetInputSchemaJson(context) {
        const b = this.Operations.GetExecutionBindings(context);
        if (b.Factory.Task.AgentType !== 'DataReportChatAgent')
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
    CreateHandler(context) { return this.Operations.MaterializeHandler(new NativeDataReportDelegationHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportDelegationParameters); }
    CreateContinuationHandler(context) {
        const b = this.Operations.GetExecutionBindings(context), resources = b.GetDataReportResources() ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'The host must provide IDataReportResourceService before enabling the Data Report Agent Tool.'); })();
        return this.Operations.MaterializeContinuationHandler(new NativeDataReportDelegationContinuation(b, resources, b.ResourceCatalog));
    }
}
export const nativeDataReportDelegationInputSchema = '{"type":"object","additionalProperties":false,"required":["operation","requirement","planRef"],"properties":{"planRef":{"type":"object","additionalProperties":false,"required":["revisionId","nodeId"],"properties":{"revisionId":{"type":"string"},"nodeId":{"type":"string"}}},"operation":{"type":"string","enum":["create","update"]},"requirement":{"type":"string","minLength":1},"title":{"type":"string","minLength":1,"maxLength":200},"reportId":{"type":"string","minLength":1}}}';
