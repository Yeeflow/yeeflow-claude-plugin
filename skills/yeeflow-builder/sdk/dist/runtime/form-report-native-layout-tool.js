import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createCompleteNativeFormReportLayoutDelegation, NativeFormReportLayoutContinuation } from './form-report-native-layout-delegation.js';
/** Entire original declared delegate/Description metadata, including cancellation, handed to the sole SDK materializer. */
export const nativeFormReportLayoutDelegationParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: 'create for a new view; update for an existing or default view.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete approved configuration requirement for this view.', Optional: false },
    { Name: 'type', ClrType: 'System.Nullable`1[System.Int32]', Description: 'Required view Type when creating.', Optional: true, DefaultValue: null },
    { Name: 'title', ClrType: 'System.String', Description: 'Required title when creating; optional replacement title when updating.', Optional: true, DefaultValue: null },
    { Name: 'layoutId', ClrType: 'System.String', Description: 'Existing trusted LayoutID for update; omit only when updating the default view.', Optional: true, DefaultValue: null },
    { Name: 'isDefault', ClrType: 'System.Nullable`1[System.Boolean]', Description: 'Whether this is the sole default view. Set true with update and no layoutId to target the current default.', Optional: true, DefaultValue: null },
    { Name: 'isItemPerm', ClrType: 'System.Nullable`1[System.Boolean]', Description: 'Whether item permissions apply to this view.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Complete original tool over the sole NativeAIBuilderTool and NativeAIBuilderToolFactory composition. */
export class NativeFormReportLayoutDelegationTool extends NativeAIBuilderTool {
    operations;
    static ToolName = 'delegate_to_formreport_layout_agent';
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get Name() { return NativeFormReportLayoutDelegationTool.ToolName; }
    get EventDisplayName() { return 'Form Report View Agent'; }
    get Description() { return 'Delegate creation or update of one approved Form Report view to ListLayoutAgent.'; }
    get AgentContextType() { return this.operations.GetFormReportAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'title', 'layoutId']); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["operation","requirement"],"properties":{"operation":{"type":"string","enum":["create","update"]},"requirement":{"type":"string","minLength":1},"type":{"type":"integer","enum":[0,100,102,105,998,999]},"title":{"type":"string","minLength":1},"layoutId":{"type":"string","minLength":1},"isDefault":{"type":"boolean"},"isItemPerm":{"type":"boolean"}}}'; }
    CreateHandler(context) {
        return this.operations.MaterializeHandler(createCompleteNativeFormReportLayoutDelegation(this.operations.GetExecutionBindings(context)), nativeFormReportLayoutDelegationParameters);
    }
    CreateContinuationHandler(context) {
        const operations = this.operations;
        return operations.MaterializeContinuationHandler(new NativeFormReportLayoutContinuation({ AgentContext: operations.GetAgentContext(context),
            GetDefaultIntegrator: () => operations.GetDefaultIntegrator(), GetContinuationState: context => operations.GetContinuationState(context),
            GetChildResults: context => operations.GetChildResults(context), ExceptionIs: (error, family) => operations.ExceptionIs(error, family) }));
    }
}
