import { NativeWorkflowInitializeTool } from './native-workflow-initialize.js';
import { NativeScheduledWorkflowConfigureSettingsTool } from './native-scheduled-settings-tool.js';
import { NativeWorkflowSetMetadataTool, NativeWorkflowSetTrackingNumberTool, NativeWorkflowSetRequestTitleTool } from './native-workflow-metadata-tools.js';
import { NativeWorkflowUpsertFormTool } from './native-workflow-upsert-form-tool.js';
import { NativeWorkflowUpsertNodeGraphTool } from './native-workflow-node-graph.js';
import { NativeWorkflowCopyFormTool, NativeWorkflowDeleteFormTool } from './native-workflow-form-tools.js';
import { NativeWorkflowUpsertVariableTool, NativeWorkflowDeleteVariableTool } from './native-workflow-variable-tools.js';
export class NativeWorkflowAgentToolSet {
    Name = 'WorkflowAgentToolSet';
    Bindings;
    constructor(platform) {
        this.Bindings = [
            platform.CreateBinding(new NativeWorkflowInitializeTool(platform.Initialize).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeScheduledWorkflowConfigureSettingsTool(platform.Scheduled).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowSetMetadataTool(platform.Metadata).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowSetTrackingNumberTool(platform.TrackingNumber).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowSetRequestTitleTool(platform.RequestTitle).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowUpsertFormTool(platform.UpsertForm).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowUpsertNodeGraphTool(platform.UpsertNodeGraph).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowCopyFormTool(platform.CopyForm).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowDeleteFormTool(platform.DeleteForm).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowUpsertVariableTool(platform.UpsertVariable).CreateRegistration(), ['WorkflowAgent']),
            platform.CreateBinding(new NativeWorkflowDeleteVariableTool(platform.DeleteVariable).CreateRegistration(), ['WorkflowAgent']),
        ];
    }
}
