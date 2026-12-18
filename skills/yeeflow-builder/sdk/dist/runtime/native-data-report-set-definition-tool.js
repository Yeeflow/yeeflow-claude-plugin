import { trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any, nativeJsonElementDeepEquals, nativeDataReportSetDefinitionInputSchema, nativeDataReportScheduleInputProjectionJsonType, nativeDataReportDefinitionJsonType, createCompleteNativeReportListInfo, validateCompleteNativeFormReportViewFields } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export const nativeDataReportSetDefinitionParameters = [
    { Name: 'name', ClrType: 'System.String', Description: 'Confirmed Data Report display name.', Optional: false },
    { Name: 'description', ClrType: 'System.String', Description: 'Confirmed user-provided Data Report description.', Optional: false },
    { Name: 'schedule', ClrType: 'System.Text.Json.JsonElement', Description: 'Object containing times, frequency and notify together. Optional schedule.timeZone overrides the refresh timezone with a Windows or IANA ID; omission retains the loaded timezone or defaults to the merchant timezone. schedule.notify.admin is Boolean; schedule.notify.others contains resolved user ID strings. Never pass notify as a top-level argument.', Optional: false },
    { Name: 'resource', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete Data Report Resource graph object.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
const emptyType = { kind: 'object', name: 'System.Object', members: [] };
const urlType = { kind: 'object', name: 'DataReportSetDefinitionTool.DefaultViewUrl', members: [{ name: 'Url', type: { kind: 'string' } }] };
/** All original Handler.ExecuteAsync/ExecuteCoreAsync and static BuildAsync. Pure private members live in the sole DefinitionSupport. */
export class NativeDataReportSetDefinitionHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    TryCreateSchedule(schedule, runContext, preservedTimeZone = null) {
        return this.Bindings.DefinitionSupport.TryCreateSchedule(schedule, runContext, preservedTimeZone);
    }
    BuildAsync(metadata, resource, cancellationToken, prepareViews = false) {
        const name = n(metadata).Name, description = metadata.Description;
        const schedule = this.Bindings.DefinitionSupport.Primitives.SerializeToElement({ refresh: n(n(metadata).Schedules).Refresh, timeZone: n(metadata.Schedules).TimeZone,
            times: n(metadata.Schedules).Times, frequency: { type: n(n(metadata.Schedules).Frequency).Type, value: n(n(metadata.Schedules).Frequency).Value },
            notify: { admin: n(n(metadata.Schedules).Notify).Admin, others: n(n(metadata.Schedules).Notify).Others } }, nativeDataReportScheduleInputProjectionJsonType, 'default');
        return this.ExecuteCoreAsync(name, description, schedule, resource, true, cancellationToken, prepareViews);
    }
    ExecuteAsync(name, description, schedule, resource, cancellationToken) {
        return this.ExecuteCoreAsync(name, description, schedule, resource, false, cancellationToken);
    }
    async ExecuteCoreAsync(name, description, schedule, resource, fromDraft, cancellationToken, prepareViews = false) {
        const b = this.Bindings, context = b.Factory, support = b.DefinitionSupport, p = support.Primitives;
        const agent = context.AgentContext.GetRequired(b.ContextType);
        if (agent.Requirements.UseDraftWorkflow && !fromDraft)
            return NativeToolExecutionResult.Reject('datareport_finalize_required', 'New tasks must prepare a graph draft and use datareport_finalize without resubmitting the complete payload.');
        const draft = agent.DataReportState.Draft;
        if (draft !== null) {
            if (!fromDraft)
                return NativeToolExecutionResult.Reject('datareport_finalize_required', 'Use datareport_finalize with no arguments to build the stored draft.');
            if (!nativeJsonElementDeepEquals(resource, draft.Resource))
                return NativeToolExecutionResult.Reject('datareport_draft_frozen', 'The graph is already registered. Finalize the stored draft; do not resubmit or rewrite Resource.');
            if (any(draft.Operations, operation => n(operation).AppliedContentHash === null))
                return NativeToolExecutionResult.Reject('datareport_draft_incomplete', 'Complete all registered filter/formula operations before finalizing.');
        }
        const existing = agent.DataReportState.Definition;
        if (existing !== null && !agent.DataReportState.IsEditingExisting)
            return NativeToolExecutionResult.Reject('datareport_definition_already_set', 'The Data Report definition has already been set for this task.');
        const operation = agent.Requirements.Operation;
        if (operation !== null && operation !== 'create' && operation !== 'update')
            return NativeToolExecutionResult.Reject('invalid_datareport_operation', 'DataReportAgent operation must be create or update.');
        if (agent.Requirements.Operation === 'update' && (existing === null || !agent.DataReportState.IsEditingExisting))
            return NativeToolExecutionResult.Reject('datareport_load_required', 'Call datareport_load with the trusted reportId before updating a Data Report.');
        if (agent.Requirements.Operation === 'create' && existing !== null)
            return NativeToolExecutionResult.Reject('datareport_id_forbidden_on_create', 'A create operation cannot reuse an existing Data Report definition.');
        if (resource.valueKind !== 'Object')
            return NativeToolExecutionResult.Reject('datareport_resource_invalid', 'Data Report Resource must be an object, not a serialized JSON string.');
        const configured = support.TryCreateSchedule(schedule, context.RunContext, fromDraft ? (() => { const metadata = agent.DataReportState.Metadata; return metadata === null ? null : n(metadata.Schedules).TimeZone; })()
            : (existing === null ? null : n(n(existing.DataReport).Schedules).TimeZone));
        if (!configured.Success)
            return NativeToolExecutionResult.Reject('datareport_schedule_invalid', configured.Error);
        let outputFields, layout;
        try {
            layout = b.GraphLayout.Apply(resource, existing === null ? null : n(existing.DataReport).Resource);
            if (fromDraft)
                b.Graph.Core.ValidateSourceSuccessors(layout.Resource);
            const registered = agent.DataReportState.Draft;
            outputFields = await b.Graph.ValidateAndResolveOutputAsync(layout.Resource, context.ResourceCatalog, cancellationToken, registered !== null ? b.DraftSupport.SourceConditionFields(registered) : null);
            b.FilterPlanning.ValidateAuthoredOperands(layout.Resource, existing === null ? null : n(existing.DataReport).Resource);
        }
        catch (error) {
            if (support.ExceptionIs(error, 'ArgumentException') || support.ExceptionIs(error, 'InvalidOperationException') || support.ExceptionIs(error, 'JsonException') || support.ExceptionIs(error, 'JsonSchemaException'))
                return NativeToolExecutionResult.Reject('datareport_resource_invalid', p.ExceptionMessage(error));
            throw error;
        }
        const reportId = existing === null ? context.IdGenerator.NextStringId() : n(existing.ListInfo).ListId ?? context.IdGenerator.NextStringId();
        const fields = support.CreateFields(outputFields, existing === null ? null : existing.Fields);
        try {
            support.Backing.Validate(fields, outputFields, existing === null);
            await b.Fields.ValidateFieldsAsync(fields, 64, context.ResourceCatalog, cancellationToken);
        }
        catch (error) {
            if (support.ExceptionIs(error, 'ArgumentException') || support.ExceptionIs(error, 'InvalidOperationException') || support.ExceptionIs(error, 'JsonException'))
                return NativeToolExecutionResult.Reject('datareport_definition_invalid', 'The generated backing fields are invalid: ' + p.ExceptionMessage(error));
            throw error;
        }
        const views = (existing === null ? null : existing.Views) ?? [{
                AdditionalProperties: new Map(), LayoutId: context.IdGenerator.NextStringId(), Type: 0, Title: 'All Items',
                LayoutView: p.SerializeToElement({}, emptyType, 'default'), Ext1: p.SerializeToElement({ Url: 'all-items' }, urlType, 'default'),
                IsDefault: true, IsItemPerm: false, Read: p.SerializeToElement([], { kind: 'array', element: emptyType, collection: 'System.Array' }, 'default'), Ext2: null, Ext3: null,
            }];
        try {
            if (!prepareViews)
                for (const view of source(views))
                    validateCompleteNativeFormReportViewFields(n(view), fields);
        }
        catch (error) {
            if (support.ExceptionIs(error, 'AIExecutionStateException'))
                return NativeToolExecutionResult.Reject('datareport_definition_invalid', 'A Data Report view has an invalid backing List field binding: ' + p.ExceptionMessage(error));
            throw error;
        }
        let definition = {
            ListInfo: createCompleteNativeReportListInfo(reportId, name, description, 64, true, existing === null ? null : existing.ListInfo), Fields: fields, Views: views,
            DataReport: { Id: reportId, Name: trimBuilderWhitespace(n(name)), Description: trimBuilderWhitespace(n(description)), Status: 1,
                Attr: { IsExport: true }, Schedules: configured.Schedules, ScheduleTimes: configured.ScheduleTimes, Resource: layout.Resource.getRawText() },
        };
        if (agent.Requirements.IsDesignerDraft && existing !== null)
            definition = b.WithRecord(definition, () => ({ ListInfo: existing.ListInfo,
                DataReport: b.WithRecord(existing.DataReport, () => ({ Resource: n(definition.DataReport).Resource })) }));
        const serialized = p.SerializeToElement(definition, nativeDataReportDefinitionJsonType, 'context');
        if (agent.Requirements.IsDesignerDraft && existing !== null)
            b.DesignerBaseline.ValidatePreservedMetadata(p.SerializeToElement(existing, nativeDataReportDefinitionJsonType, 'context'), serialized, n(existing.DataReport).Id);
        const validation = support.Schemas.Evaluate(support.Schemas.FromText(context.ResourceSnapshot.ResultSchemaJson), serialized, 'List');
        if (!support.Schemas.IsValid(validation))
            return NativeToolExecutionResult.Reject('datareport_definition_invalid', 'The generated Data Report result does not match the authoritative Schema.', { issues: support.FormatIssues(validation) });
        await context.AgentContext.UpdateStateAsync(b.ContextType, current => current.Bindings.State.WithRecord(current.State, () => ({ Definition: definition, FinalizedDraftId: current.DataReportState.Draft?.DraftId ?? null })), cancellationToken);
        return NativeToolExecutionResult.Ok({ configured: true, reportId, outputFieldCount: n(outputFields).length, layoutPreserved: layout.PreservedExistingPositions });
    }
}
export class NativeDataReportSetDefinitionTool extends NativeAIBuilderTool {
    Bindings;
    static ToolName = 'datareport_set_definition';
    static TryCreateSchedule(support, schedule, runContext, preservedTimeZone = null) {
        return support.TryCreateSchedule(schedule, runContext, preservedTimeZone);
    }
    static BuildAsync(bindings, metadata, resource, cancellationToken, prepareViews = false) {
        return new NativeDataReportSetDefinitionHandler(bindings).BuildAsync(metadata, resource, cancellationToken, prepareViews);
    }
    constructor(Bindings) {
        super(createNativeBuilderToolPlatform(Bindings.Base, Bindings.Factory));
        this.Bindings = Bindings;
    }
    get Name() { return NativeDataReportSetDefinitionTool.ToolName; }
    get EventDisplayName() { return 'Build Data Report'; }
    get Description() { return 'Legacy complete-definition submission for existing runs only. New tasks must use datareport_set_metadata, datareport_prepare_graph, component delegations, and datareport_finalize instead.'; }
    get AgentContextType() { return this.Bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportSetDefinitionInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['name']); }
    CreateHandler(context) { return this.Bindings.BindHandler(new NativeDataReportSetDefinitionHandler(this.Bindings.GetExecutionBindings(context)), nativeDataReportSetDefinitionParameters); }
}
