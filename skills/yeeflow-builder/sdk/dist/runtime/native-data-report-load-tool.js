import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n } from '../core/index.js';
import { NativeDataReportAgentContextRuntime, bindNativeDataReportStateInterface } from './native-data-report-agent-context.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
function invalid(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
function json(message) { throw new NativeChildRuntimeError('JsonException', message); }
/** Entire original Load Handler and NormalizeLegacyViews, reading the complete owning report service DTO. */
export class NativeDataReportLoadHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ExecuteAsync(reportId, cancellationToken) {
        const b = this.Bindings, accessor = b.Accessor, resources = b.Resources;
        b.ThrowIfNullOrWhiteSpace(reportId, 'reportId');
        const context = accessor.GetRequired(b.ContextType);
        if (context.DataReportState.Draft !== null)
            return NativeToolExecutionResult.Reject('datareport_draft_frozen', 'Load the existing report before preparing its graph; an already registered draft cannot change report identity.');
        const normalizedId = trimBuilderWhitespace(n(reportId));
        if (b.EqualsOrdinalIgnoreCase(context.Requirements.Operation, 'create') || context.DataReportState.Definition !== null && !context.DataReportState.IsEditingExisting)
            return NativeToolExecutionResult.Reject('datareport_load_not_allowed', 'datareport_load is only available for editing an existing report, not creating a report.');
        const trustedId = context.Requirements.ReportId;
        if (trustedId !== null && normalizedId !== trustedId)
            return NativeToolExecutionResult.Reject('datareport_id_mismatch', 'datareport_load must use the exact trusted reportId supplied for this update.', { expectedReportId: trustedId, reportId: normalizedId });
        if (context.Requirements.IsDesignerDraft) {
            const native = context.DataReportState.DesignerBaseline;
            if (native !== null) {
                if (context.Requirements.ReportId === null)
                    return NativeToolExecutionResult.Reject('datareport_id_mismatch', 'The designer update requires its trusted reportId.');
                try {
                    b.DesignerBaseline.ReadResource(native, normalizedId);
                }
                catch (error) {
                    if (!b.ExceptionIs(error, 'AIBuilderValidationException'))
                        throw error;
                    return NativeToolExecutionResult.Reject('datareport_baseline_invalid', b.ExceptionMessage(error));
                }
                return NativeToolExecutionResult.Ok({ loaded: true, reportId: normalizedId, definition: native });
            }
        }
        if (context.DataReportState.Definition === null && (context.Requirements.IsDesignerDraft || resources === null))
            return NativeToolExecutionResult.Reject('datareport_baseline_missing', 'The current Data Report draft baseline is required.');
        let definition = context.DataReportState.Definition ?? await n(resources).GetDataReportAsync(normalizedId, cancellationToken) ?? invalid(`Data Report '${normalizedId}' was not found.`);
        if (n(definition.DataReport).Id !== normalizedId || n(definition.ListInfo).ListId !== normalizedId)
            invalid('The loaded Data Report ID must match its backing ListID and requested reportId.');
        try {
            definition = this.NormalizeLegacyViews(definition);
        }
        catch (error) {
            if (!b.ExceptionIs(error, 'JsonException'))
                throw error;
            return NativeToolExecutionResult.Reject('datareport_baseline_invalid', 'The existing Data Report contains an invalid View LayoutView: ' + b.ExceptionMessage(error));
        }
        await accessor.UpdateStateAsync(b.ContextType, current => { const operations = current.Bindings.State; return bindNativeDataReportStateInterface(operations.WithRecord(current.State, () => ({ Definition: definition, IsEditingExisting: true })), operations, current.Bindings.DesignerBaseline); }, cancellationToken);
        return NativeToolExecutionResult.Ok({ loaded: true, reportId: normalizedId, definition });
    }
    NormalizeLegacyViews(definition) {
        const b = this.Bindings;
        let normalized = null;
        for (let index = 0; index < n(definition.Views).length; index++) {
            const view = n(definition.Views)[index];
            if (n(view).LayoutView.valueKind === 'Object')
                continue;
            if (view.LayoutView.valueKind !== 'String')
                json(`views[${b.FormatInt32CurrentCulture(index)}].LayoutView must be a JSON object or a serialized JSON object.`);
            const serialized = view.LayoutView.getString();
            let layout;
            if (serialized === null || isBuilderWhitespace(serialized))
                layout = b.SerializeDefaultEmptyObjectToElement();
            else {
                const document = new NativeJsonDocument(serialized);
                try {
                    if (document.rootElement.valueKind !== 'Object')
                        json(`views[${b.FormatInt32CurrentCulture(index)}].LayoutView serialized value must contain a JSON object.`);
                    layout = document.rootElement.clone();
                }
                finally {
                    document.dispose();
                }
            }
            normalized ??= [...n(definition.Views)];
            normalized[index] = b.WithRecord(view, () => ({ LayoutView: layout }));
        }
        return normalized === null ? definition : b.WithRecord(definition, () => ({ Views: normalized }));
    }
}
export const nativeDataReportLoadParameters = [{ Name: 'reportId', ClrType: 'System.String', Description: null, Optional: false }, { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true }];
export class NativeDataReportLoadTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'datareport_load';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() { return NativeDataReportLoadTool.ToolName; }
    get EventDisplayName() { return 'Load Data Report for Editing'; }
    get Description() { return 'Load an existing complete Data Report definition by its trusted report ID.'; }
    get AgentContextType() { return this.Operations.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['reportId']); }
    CreateHandler(context) { return this.Operations.BindHandler(new NativeDataReportLoadHandler(this.Operations.GetExecutionBindings(context)), nativeDataReportLoadParameters); }
}
