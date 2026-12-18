import { createNativeWorkflowFormInitHandler, createNativeDataListFormInitHandler } from './native-form-init.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform as createNativeFormBuilderToolPlatform } from './native-builder-tool-factory.js';
/** Original strongly typed handler declarations; the unique SDK owns binding/reflection/schema creation. */
export const nativeWorkflowFormInitParameters = [
    { Name: 'formName', ClrType: 'System.String', Description: 'The form display name shown to users.', Optional: false },
    { Name: 'formType', ClrType: 'System.Int32', Description: 'Form page type: 1 for request, 2 for task, or 5 for print.', Optional: false },
    { Name: 'formDescription', ClrType: 'System.String', Description: 'Optional form description shown to users. Defaults to empty.', Optional: true, DefaultValue: null },
    { Name: 'sampleFile', ClrType: 'System.String', Description: 'Optional file name from samples/workflow/form. Defaults to default.json.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export const nativeDataListFormInitParameters = [
    { Name: 'title', ClrType: 'System.String', Description: 'Display title for the record Form.', Optional: false },
    { Name: 'description', ClrType: 'System.String', Description: 'Description shown below the title on a Public Form. Ignored for ordinary Data List Forms.', Optional: true, DefaultValue: '' },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export { createNativeBuilderToolPlatform as createNativeFormBuilderToolPlatform } from './native-builder-tool-factory.js';
/** Original FormInitTool overrides execute through the actual shared Base/Factory. */
export class NativeWorkflowFormInitTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_init';
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowFormInitTool.ToolName; }
    get EventDisplayName() { return 'Initialize Form'; }
    get Description() { return 'Initialize a workflow form from a local form sample, assigning fresh IDs and the requested display name, description, and page type. Returns the initialized control structure summary.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Parameters() { return nativeWorkflowFormInitParameters; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['formName', 'formType']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeWorkflowFormInitHandler(this.bindings.GetExecutionBindings(context)), this.Parameters);
    }
}
/** PublicForm shares the original ListForm Context type and the same complete shared Base/Factory. */
export class NativeDataListFormInitTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'datalist_form_init';
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeDataListFormInitTool.ToolName; }
    get EventDisplayName() { return 'Initialize Data List Form'; }
    get Description() { return 'Initialize a Data List Form from the approved default template. For a Public Form, also applies the supplied title and description to the public-form header controls.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Parameters() { return nativeDataListFormInitParameters; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['title']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeDataListFormInitHandler(this.bindings.GetExecutionBindings(context)), this.Parameters);
    }
}
