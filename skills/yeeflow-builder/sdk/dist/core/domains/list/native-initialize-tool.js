export const nativeListInitializeDescription = 'Initialize a new Data List exactly once. This tool permits one invocation per execution, including a rejected invocation, so validate the complete payload before calling it. Supply a non-empty title and a supported Type. '
    + 'For an eligible Type 1 creation, pass the complete ordered business-field batch in fields, then create eligible standard views with list_create_standard_views. Use ListLayoutAgent only for complex or unsupported views. '
    + 'Existing-list edits receive an authoritative definition from the parent rather than using this tool. '
    + 'Type is immutable after initialization.';
/** Complete original private empty record, serialized by the sole ToolExecutionResult Storage binding. */
export class NativeListInitializeContinuationState {
}
export const nativeListInitializeContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.ListInitializeTool+ContinuationState', constructorParameters: false, members: [] };
export const nativeListInitializeFormulaIntentJsonType = { kind: 'object', name: 'System.Object', members: [{ name: 'fieldId', type: { kind: 'string' } }] };
export const nativeListInitializeFormulaResumeJsonType = { kind: 'object', name: 'System.Object', members: [
        { name: 'fieldId', type: { kind: 'string' } }, { name: 'rulePath', type: { kind: 'string' } },
    ] };
/** Source Handler.ExecuteAsync delegate parameter order, defaults and Description attributes. */
export const nativeListInitializeParameters = [
    { Name: 'title', ClrType: 'System.String', Description: 'Data List title. Required unless supplied by trusted root input.', Optional: true, DefaultValue: null },
    { Name: 'titleFieldDisplayName', ClrType: 'System.String', Description: 'Optional display name for the native Title field. Omit to preserve the platform default label.', Optional: true, DefaultValue: null },
    { Name: 'titleFieldPlaceholder', ClrType: 'System.String', Description: 'Optional placeholder for the platform Title system field. Set only when explicitly required.', Optional: true, DefaultValue: null },
    { Name: 'description', ClrType: 'System.String', Description: 'Optional Data List description.', Optional: true, DefaultValue: null },
    { Name: 'type', ClrType: 'System.Nullable<System.Int32>', Description: 'Immutable List type: 1 = Data List; 16 = Document Library. Omit to use the trusted planning domain; explicit values must match it.', Optional: true, DefaultValue: null },
    { Name: 'fields', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: 'Optional ordered business fields for deterministic new-list creation. Do not include system fields or lookup listfilter.', Optional: true, DefaultValue: null },
    { Name: 'defaultFormTitle', ClrType: 'System.String', Description: 'Exact default Form title from the approved plan. Omission uses the Data List title.', Optional: true, DefaultValue: null },
    { Name: 'titleFieldRequired', ClrType: 'System.Nullable<System.Boolean>', Description: 'Optional explicit required rule for the native Title field. Omit when not requested.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Original raw tool schema, including all eight supported argument properties. */
export const nativeListInitializeInputSchemaJson = "{\n  \"type\":\"object\",\n  \"additionalProperties\":false,\n    \"required\":[\"title\"],\n    \"properties\":{\n    \"title\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Title of the new Data List.\"},\n    \"defaultFormTitle\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Exact default record Form title from the approved plan. Pass it whenever the plan names the default Form; omission uses the Data List title.\"},\n    \"titleFieldDisplayName\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Optional display name for the native Title field. Omit to preserve the platform default label.\"},\n    \"titleFieldRequired\":{\"type\":\"boolean\",\"description\":\"Optional explicit required rule for the native Title field; omit to preserve the platform default.\"},\n    \"titleFieldPlaceholder\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Optional placeholder for the platform Title system field. Only set when explicitly required.\"},\n    \"description\":{\"type\":[\"string\",\"null\"]},\n    \"type\":{\"type\":[\"integer\",\"null\"],\"enum\":[1,16,null],\"description\":\"Data List type: 1 = Data List; 16 = Document Library. Defaults to 1.\"},\n    \"fields\":{\"type\":\"array\",\"description\":\"Optional ordered business-field batch for a new Data List. This fast path is for fields with no lookup listfilter. Each item requires type, displayName, and internalName; rules and defaultValue are optional. Calculated and autonumber fields may additionally use their documented formulaTask.\"}\n  }\n}";
