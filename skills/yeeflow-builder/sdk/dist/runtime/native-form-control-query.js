import { NativeJsonDomNode, getNativeFormControls, readNativeFormDefinition } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeFormBuilderToolPlatform } from './native-form-init-tools.js';
/** Complete original FormContextSupport.ReadDefinition; no State/Context identity is inferred from JSON keys. */
export function readNativeFormContextDefinition(bindings, operation) {
    const state = bindings.StateFromObject(bindings.AgentContext.Current.StateObject);
    if (state === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Agent '${bindings.AgentContext.Current.AgentType}' does not expose a Form definition state.`);
    const definition = state.Definition;
    if (definition === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Form definition must be initialized before ${operation}.`);
    return definition;
}
/** Original FormDefinitionSupport.Read(accessor, owner, operation) uses the actual IState getter first. */
export function readNativeFormDefinitionForContext(bindings, owner, operation = 'this operation') {
    return readNativeFormDefinition(readNativeFormContextDefinition(bindings, operation), owner, bindings.JsonDomHashContext);
}
/** Original non-async GetAsync: cancellation/read/projection errors throw before Task.FromResult is created. */
export function createNativeFormGetControlsHandler(bindings) {
    return (controlId = null, binding = null, nvLabel = null, label = null, controlType = null, cancellationToken) => {
        bindings.ThrowIfCancellationRequested(cancellationToken);
        const definition = readNativeFormContextDefinition(bindings, 'reading controls');
        const node = NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, bindings.JsonDomHashContext)?.asObject();
        if (node == null)
            throw new NativeChildRuntimeError('InvalidDataException', 'The current definition must contain a JSON object.');
        const result = getNativeFormControls(node, { controlId, binding, nvLabel, label, controlType }, bindings.ControlContextType.is(bindings.AgentContext.Current));
        return Promise.resolve(new NativeToolExecutionResult(result));
    };
}
export const nativeFormGetControlsParameters = [
    { Name: 'controlId', ClrType: 'System.String', Description: 'Optional control ID to use as the returned root.', Optional: true, DefaultValue: null },
    { Name: 'binding', ClrType: 'System.String', Description: 'Optional exact binding variable to search for.', Optional: true, DefaultValue: null },
    { Name: 'nvLabel', ClrType: 'System.String', Description: 'Optional exact nv_label value to search for.', Optional: true, DefaultValue: null },
    { Name: 'label', ClrType: 'System.String', Description: 'Optional exact label value to search for.', Optional: true, DefaultValue: null },
    { Name: 'controlType', ClrType: 'System.String', Description: 'Optional exact control type to search for.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Exact original declared input schema; base top-level validation remains its original false default. */
export const nativeFormGetControlsInputSchemaJson = `{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "controlId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional control ID. When supplied, that control becomes the returned root."
    },
    "binding": {
      "type": "string",
      "minLength": 1,
      "description": "Optional exact binding variable to search for."
    },
    "nvLabel": {
      "type": "string",
      "minLength": 1,
      "description": "Optional exact nv_label value to search for."
    },
    "label": {
      "type": "string",
      "minLength": 1,
      "description": "Optional exact label value to search for."
    },
    "controlType": {
      "type": "string",
      "minLength": 1,
      "description": "Optional exact control type to search for."
    }
  }
}`;
/** Complete original FormGetControlsTool overrides and handler factory over the shared Base/FunctionFactory. */
export class NativeFormGetControlsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_get_controls';
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormGetControlsTool.ToolName; }
    get EventDisplayName() { return 'Get Form Controls'; }
    get Description() { return "Read the current form control tree, locate one control by ID, or search controls by binding, nv_label, label, or type. A controlId lookup returns the selected control's complete configuration and one-level child summaries. Search criteria are exact matches and combine with AND. Search results are compact summaries without nested children."; }
    get InputSchemaJson() { return nativeFormGetControlsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['controlId']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeFormGetControlsHandler(this.bindings.GetExecutionBindings(context)), nativeFormGetControlsParameters);
    }
}
