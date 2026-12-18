import { NativeJsonElement } from '../contracts/native-json-element.js';
import { buildNativeScheduledSettingsContract, evaluateNativeScheduledSettings, NativeWorkflowDefinitionValue } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
export const nativeScheduledSettingsParameters = [
    { Name: 'settings', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete scheduled workflow Settings configuration.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
function contract(context) {
    return buildNativeScheduledSettingsContract(context.ResourceSnapshot, key => context.TryGetRunContextValue(key), context.JsonDomHashContext);
}
export class NativeScheduledWorkflowConfigureSettingsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'scheduled_workflow_configure_settings';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeScheduledWorkflowConfigureSettingsTool.ToolName; }
    get EventDisplayName() { return 'Configure Scheduled Workflow'; }
    get Description() { return "Configure the required root Settings for a WorkflowType 3 Scheduled Workflow. TimeZone defaults from the Engine run context's timeZone value, or UTC when it is absent. It accepts a timezone resource display name, frontend (IANA) value, or backend value and persists the corresponding backend value. Times contains exactly one HH:mmAM/PM value (for example 05:00AM); StartDate and EndDate use yyyy-MM-dd and EndDate is later; Frequency is 0 Daily, 1 Weekly, or 2 Monthly; Interval is a positive integer; Values contains selected days for Weekly (0=Sunday to 6=Saturday) or Monthly (1-31, 0=last day); IsWorkday may be true only for Daily."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    GetInputSchemaJson(context) { return contract(this.bindings.GetExecutionBindings(context)).InputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['settings.TimeZone', 'settings.Frequency']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeScheduledSettingsHandler(this.bindings.GetExecutionBindings(context)), nativeScheduledSettingsParameters);
    }
}
export function createNativeScheduledSettingsHandler(context) {
    const settingsContract = contract(context);
    return async (settings, signal) => {
        const definition = context.AgentContext.GetRequired(context.WorkflowContextType).State.WorkflowDefinition;
        if (definition === null)
            return NativeToolExecutionResult.Reject('workflow_initialization_required', 'Initialize the Workflow before configuring scheduled Settings.');
        if (definition.WorkflowType !== 3)
            return NativeToolExecutionResult.Reject('scheduled_workflow_required', 'Scheduled Settings can only be configured for WorkflowType 3.');
        const result = evaluateNativeScheduledSettings(settings, settingsContract, context.JsonDomHashContext);
        if (!result.accepted)
            return NativeToolExecutionResult.Reject(result.code, result.message);
        await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => {
            const currentDefinition = current.State.WorkflowDefinition;
            if (currentDefinition === null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return current.State.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ...currentDefinition.Members, Settings: result.Settings }));
        }, signal);
        return new NativeToolExecutionResult({ configured: true, settings: result.Settings });
    };
}
