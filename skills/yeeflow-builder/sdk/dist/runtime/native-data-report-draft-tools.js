import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, anyNativeListSequence as any, singleNativeListSequence as single, NativeDataReportDraftMetadata, NativeJsonDomNode as Node, nativeJsonDomTypes as Types, NativeJsonDomValue as Value, validateCompleteNativeReportViewResults } from '../core/index.js';
import { NativeDataReportAgentContextRuntime, getNativeDataReportBaselineResource, bindNativeDataReportStateInterface } from './native-data-report-agent-context.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
import { loadCompleteNativeReportViewPlans, completeNativeReportViewApplicationCategory } from './report-native-view-plan-load.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
const metadataScheduleType = { kind: 'object', name: 'DataReportSetMetadataTool.Handler.Schedule', members: [
        { name: 'refresh', type: { kind: 'boolean' } }, { name: 'times', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
        { name: 'frequency', type: { kind: 'object', name: 'DataReportSetMetadataTool.Handler.Frequency', members: [{ name: 'type', type: { kind: 'int32' } }, { name: 'value', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] } },
        { name: 'notify', type: { kind: 'object', name: 'DataReportSetMetadataTool.Handler.Notify', members: [{ name: 'admin', type: { kind: 'boolean' } }, { name: 'others', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] } },
    ] };
function invalid(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
/** All three original handlers and FinalizeDesignerAsync, retaining the actual completed shared business classes. */
export class NativeDataReportDraftToolsHandlers {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    WithState(current, initializer) {
        const operations = current.Bindings.State;
        return bindNativeDataReportStateInterface(operations.WithRecord(current.State, initializer), operations, current.Bindings.DesignerBaseline);
    }
    async SetMetadataAsync(name, description, refreshTimes = null, frequencyType = null, weekdays = null, notifyAdmin = null, notifyOthers = null, refresh = null, timeZone = null, cancellationToken) {
        const b = this.Bindings, context = b.Factory;
        try {
            b.DraftSupport.EnsureCanAuthor(context.AgentContext);
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_draft_invalid', b.ExceptionMessage(error));
        }
        if (name === null || isBuilderWhitespace(name) || description === null)
            return NativeToolExecutionResult.Reject('datareport_metadata_invalid', 'A non-empty name and a description string are required.');
        const state = context.AgentContext.GetRequired(b.ContextType).DataReportState;
        if (state.DesignerBaseline !== null)
            return NativeToolExecutionResult.Reject('datareport_designer_metadata_unsupported', 'The Data Report designer edits the graph only; report settings remain unchanged.');
        const previous = state.Metadata?.Schedules ?? (state.Definition === null ? null : n(state.Definition.DataReport).Schedules), enabled = refresh ?? previous?.Refresh ?? true;
        const frequency = frequencyType ?? (previous === null ? null : n(previous.Frequency).Type) ?? 1;
        const schedule = b.DefinitionSupport.Primitives.SerializeToElement({ refresh: enabled,
            times: refreshTimes === null || !enabled && refreshTimes.length === 0 ? previous?.Times ?? ['1:00AM'] : refreshTimes,
            frequency: { type: frequency, value: weekdays ?? ((previous === null ? null : n(previous.Frequency).Type) === frequency ? n(previous).Frequency.Value : []) },
            notify: { admin: notifyAdmin ?? (previous === null ? null : n(previous.Notify).Admin) ?? true, others: notifyOthers ?? (previous === null ? null : n(previous.Notify).Others) ?? [] } }, metadataScheduleType, 'default');
        const created = b.SetDefinition.TryCreateSchedule(schedule, context.RunContext, timeZone ?? previous?.TimeZone ?? null);
        if (!created.Success)
            return NativeToolExecutionResult.Reject('datareport_schedule_invalid', created.Error);
        const schedules = created.Schedules, times = created.ScheduleTimes, metadata = new NativeDataReportDraftMetadata(trimBuilderWhitespace(name), trimBuilderWhitespace(description), schedules, times);
        let approvedViews;
        try {
            approvedViews = await loadCompleteNativeReportViewPlans(b.ViewPlans, cancellationToken);
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('report_view_plan_invalid', b.ExceptionMessage(error));
        }
        await context.AgentContext.UpdateStateAsync(b.ContextType, current => this.WithState(current, () => ({ Metadata: metadata, ApprovedViews: approvedViews,
            ApprovedViewApplicationCategory: completeNativeReportViewApplicationCategory(approvedViews, () => b.ViewPlans.GetRequiredApplicationScope()) })), cancellationToken);
        return NativeToolExecutionResult.Ok({ configured: true, name: metadata.Name, schedules, scheduleTimes: times });
    }
    async PrepareGraphAsync(resource, sourceFilterNodeIds = null, cancellationToken) {
        const b = this.Bindings;
        try {
            b.DraftSupport.EnsureCanAuthor(b.Factory.AgentContext);
            const draft = await b.DraftSupport.PrepareAsync(b.Factory, resource, sourceFilterNodeIds ?? [], cancellationToken);
            return NativeToolExecutionResult.Ok(b.DraftSupport.Bindings.Core.Describe(draft));
        }
        catch (error) {
            if (!['ArgumentException', 'InvalidOperationException', 'JsonException', 'JsonSchemaException', 'KeyNotFoundException'].some(family => b.ExceptionIs(error, family)))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_draft_invalid', b.ExceptionMessage(error));
        }
    }
    async FinalizeAsync(cancellationToken) {
        const b = this.Bindings, context = b.Factory, agent = context.AgentContext.GetRequired(b.ContextType), state = agent.DataReportState, draft = state.Draft;
        if (draft === null || state.DesignerBaseline === null && state.Metadata === null)
            return NativeToolExecutionResult.Reject('datareport_draft_missing', 'Set report metadata and prepare its graph before finalizing.');
        try {
            b.DraftSupport.Bindings.Core.ValidateIntegrity(draft);
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'AIExecutionStateException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_draft_integrity_invalid', b.ExceptionMessage(error));
        }
        const requiresBuild = state.FinalizedDraftId !== draft.DraftId;
        if (requiresBuild && draft.BaselineResourceHash !== null) {
            const baselineResource = getNativeDataReportBaselineResource(state, agent.Bindings.DesignerBaseline);
            if (baselineResource !== null && draft.BaselineResourceHash !== b.DraftSupport.Bindings.Core.HashResource(baselineResource))
                return NativeToolExecutionResult.Reject('datareport_baseline_changed', 'The loaded Data Report baseline changed after update preparation; reload before applying mutations.');
        }
        if (any(draft.Operations, operation => n(operation).AppliedContentHash === null))
            return NativeToolExecutionResult.Reject('datareport_draft_incomplete', 'Complete every pending filter/formula operation before finalizing.', b.DraftSupport.Bindings.Core.Describe(draft));
        if (state.ViewDraft !== null && !state.ViewDraft.Completed)
            return NativeToolExecutionResult.Reject('datareport_views_incomplete', 'Every registered custom view must be applied before finalizing.');
        if (state.ApprovedViews !== null && state.ApprovedViews.length > 0 && state.ViewDraft === null)
            return NativeToolExecutionResult.Reject('datareport_views_required', 'The approved views include explicit settings. Call datareport_build_views even for a standard/default view.', { views: state.ApprovedViews });
        if (state.DesignerBaseline !== null)
            return await this.FinalizeDesignerAsync(state, draft, requiresBuild, cancellationToken);
        if (requiresBuild) {
            const built = await b.SetDefinition.BuildAsync(state.Metadata, draft.Resource, cancellationToken);
            if (built.Status !== NativeToolExecutionStatus.Completed)
                return built;
        }
        const definition = context.AgentContext.GetRequired(b.ContextType).DataReportState.Definition;
        try {
            validateCompleteNativeReportViewResults(state.ApprovedViews, n(definition).Views, definition.Fields, b.ViewResults, state.ApprovedViewApplicationCategory);
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'ArgumentException'))
                throw error;
            return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', b.ExceptionMessage(error));
        }
        return NativeToolExecutionResult.CompleteAgent('The Data Report definition has been built and validated.', { configured: true, reportId: n(definition.DataReport).Id, outputFieldCount: n(n(single(draft.Nodes, node => n(node).Stencil === 'output')).Fields).length, viewCount: n(definition.Views).length });
    }
    async FinalizeDesignerAsync(state, draft, requiresBuild, cancellationToken) {
        const b = this.Bindings, context = b.Factory, agent = context.AgentContext.GetRequired(b.ContextType);
        const reportId = agent.Requirements.ReportId ?? (state.Definition === null ? null : n(state.Definition.DataReport).Id) ?? invalid('The Data Report designer identity is missing.');
        const baselineResource = getNativeDataReportBaselineResource(state, agent.Bindings.DesignerBaseline) ?? invalid('The Data Report designer baseline is missing.');
        const isResource = b.DesignerBaseline.IsResource(n(state.DesignerBaseline));
        if (requiresBuild) {
            const prepared = state.DesignerPreparedResource;
            if (prepared === null || state.DesignerOutputFields === null)
                return NativeToolExecutionResult.Reject('datareport_designer_baseline_missing', 'Prepare the current designer graph before finalizing.');
            try {
                const nativeGraph = new NativeJsonDocument(baselineResource);
                try {
                    const resource = b.DesignerMerge.Apply(nativeGraph.rootElement, prepared, draft.Resource), fields = b.DraftSupport.Bindings.Core.SourceConditionFields(draft);
                    const validated = await b.Graph.PrepareGraphAsync(resource, context.ResourceCatalog, cancellationToken, fields), output = b.DesignerBaseline.OutputFields(validated.Graph);
                    if (!isResource && !b.DesignerBaseline.SameOutput(state.DesignerOutputFields, output))
                        return NativeToolExecutionResult.Reject('datareport_designer_output_change_unsupported', 'This designer cannot change backing fields. Keep the existing output fields unchanged.');
                    let result = resource;
                    if (!isResource) {
                        const candidate = n(Node.parse(n(state.DesignerBaseline).getRawText(), undefined, {}, b.DefinitionSupport.Primitives.HashContext)).asObject();
                        n(candidate.get('datareport')).set('Resource', Value.create(resource.getRawText(), Types.string));
                        result = b.DefinitionSupport.Primitives.SerializeToElement(candidate, { kind: 'object', name: 'System.Text.Json.Nodes.JsonObject', members: [] }, 'default');
                    }
                    b.DesignerBaseline.ValidatePreservedMetadata(n(state.DesignerBaseline), result, reportId);
                    const validation = b.DefinitionSupport.Schemas.Evaluate(b.DefinitionSupport.Schemas.FromText(context.ResourceSnapshot.ResultSchemaJson), result, null);
                    if (!b.DefinitionSupport.Schemas.IsValid(validation))
                        return NativeToolExecutionResult.Reject('datareport_definition_invalid', 'The native Data Report draft does not match the designer result Schema.');
                    await context.AgentContext.UpdateStateAsync(b.ContextType, current => this.WithState(current, () => {
                        const definition = state.Definition;
                        return { Definition: definition !== null ? b.DraftSupport.Bindings.Core.Primitives.WithRecord(definition, () => ({ DataReport: b.DraftSupport.Bindings.Core.Primitives.WithRecord(definition.DataReport, () => ({ Resource: resource.getRawText() })) })) : null, DesignerResult: result, FinalizedDraftId: draft.DraftId };
                    }), cancellationToken);
                }
                finally {
                    nativeGraph.dispose();
                }
            }
            catch (error) {
                if (!['ArgumentException', 'InvalidOperationException', 'JsonException', 'JsonSchemaException', 'AIBuilderValidationException'].some(family => b.ExceptionIs(error, family)))
                    throw error;
                return NativeToolExecutionResult.Reject('datareport_designer_validation_failed', b.ExceptionMessage(error));
            }
        }
        return NativeToolExecutionResult.CompleteAgent('The Data Report graph has been validated.', { configured: true, reportId, outputFieldCount: n(n(single(draft.Nodes, node => n(node).Stencil === 'output')).Fields).length });
    }
}
export const nativeDataReportSetMetadataParameters = [
    { Name: 'name', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'description', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'refreshTimes', ClrType: 'System.String[]', Description: 'Local h:mmAM/PM times. Omit to preserve existing times or default to 1:00AM. When refresh=false, [] also preserves/defaults; never clear stored times to disable refresh.', Optional: true, DefaultValue: null },
    { Name: 'frequencyType', ClrType: 'System.Nullable`1[System.Int32]', Description: '1=daily; 2=weekly. Omit to preserve existing frequency or default to daily.', Optional: true, DefaultValue: null },
    { Name: 'weekdays', ClrType: 'System.String[]', Description: 'Daily: []; weekly: selected strings 0=Sunday through 6=Saturday. Omit to retain weekdays for the same frequency.', Optional: true, DefaultValue: null },
    { Name: 'notifyAdmin', ClrType: 'System.Nullable`1[System.Boolean]', Description: 'Whether to notify administrators when ETL fails. Omit to retain existing choice or default to true; independent of refresh.', Optional: true, DefaultValue: null },
    { Name: 'notifyOthers', ClrType: 'System.String[]', Description: 'Resolved additional recipient user IDs only; [] disables other recipients. Omit to retain existing recipients or default to none.', Optional: true, DefaultValue: null },
    { Name: 'refresh', ClrType: 'System.Nullable`1[System.Boolean]', Description: 'Whether automatic refresh is enabled. false disables it without clearing times/frequency/notifications. Omit to retain the existing switch or default to true.', Optional: true, DefaultValue: null },
    { Name: 'timeZone', ClrType: 'System.String', Description: 'Explicit refresh timezone: Windows ID (for example Aleutian Standard Time) or IANA ID (Asia/Shanghai). Omit to retain the current/loaded timezone; on creation defaults to the merchant timezone. Local refresh times are interpreted in this timezone.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export const nativeDataReportPrepareGraphParameters = [
    { Name: 'resource', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete Resource object with childshapes and lineType=rounded. Omit component positions, SequenceFlow vertices, Data Source field source/type, and Append field type. Data Source types are derived from authoritative List fieldNames. Inherited map fields need only upstream id and optional name (display alias); the Tool derives their physical fieldName, type and lineage, and derives every Append output type from src. New formulas/conditions/filters are [].', Optional: false },
    { Name: 'sourceFilterNodeIds', ClrType: 'System.String[]', Description: 'Data Source node IDs whose conditions need delegation, including replacements during update. All new Data Filter nodes and empty calculated fields are automatically pending.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export const nativeDataReportFinalizeParameters = [{ Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeDataReportSetMetadataTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_set_metadata';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportSetMetadataTool.ToolName; }
    get EventDisplayName() { return 'Set Data Report Settings'; }
    get Description() { return 'Validate and store approved report settings separately from the graph. refresh=false disables automatic refresh without clearing schedule settings. Omitted settings retain loaded/current values; creation defaults to daily 1:00AM in the merchant timezone and administrator-only notifications. Optional timeZone overrides the refresh timezone only. The Tool builds Schedules and UTC times. Never pass a nested payload.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['name']); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportDraftToolsHandlers(this.Operations.GetExecutionBindings(context)), 'SetMetadataAsync', nativeDataReportSetMetadataParameters); }
}
export class NativeDataReportPrepareGraphTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_prepare_graph';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportPrepareGraphTool.ToolName; }
    get EventDisplayName() { return 'Prepare Data Report Graph'; }
    get Description() { return 'Register the complete logical graph once, derive Data Source field types from authoritative List metadata, inherited Field Settings attributes and Append output types from upstream field IDs, allocate numeric IDs and freeze identities. For inherited selections supply id and optional display name only; omit Append field type because the Tool derives it from src. Leave new filter conditions/filters and calculated expressions empty. Delegate using only returned nodeId/fieldId. Source filtering must be declared in sourceFilterNodeIds.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportDraftToolsHandlers(this.Operations.GetExecutionBindings(context)), 'PrepareGraphAsync', nativeDataReportPrepareGraphParameters); }
}
export class NativeDataReportFinalizeTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_finalize';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportFinalizeTool.ToolName; }
    get EventDisplayName() { return 'Build Data Report'; }
    get Description() { return 'Finalize the stored graph and report settings after all pending operations have been applied. No arguments and no Resource resubmission. Builds the validated four-part definition and completes this Agent; the parent owns persistence.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    get StrictFunctionCalling() { return true; }
    get InputSchemaJson() { return '{"type":"object","properties":{},"additionalProperties":false}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportDraftToolsHandlers(this.Operations.GetExecutionBindings(context)), 'FinalizeAsync', nativeDataReportFinalizeParameters); }
}
