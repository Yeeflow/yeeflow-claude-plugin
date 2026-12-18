import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node } from '../core/index.js';
import { NativeFormContextSupport } from './native-form-context-support.js';
import { NativeFormPropertySchema } from './native-form-property-schema.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export function createNativeFormGetSchemaHandler(bindings) {
    const resourceCatalog = bindings.ResourceCatalog, agentType = bindings.AgentType, logger = bindings.Logger;
    return async (paths = null, depth = 2, cancellationToken) => {
        if (depth < 1 || depth > 3)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "depth must be between 1 and 3. (Parameter 'depth')", null, 'depth');
        const schema = await NativeFormPropertySchema.LoadAsync(resourceCatalog, agentType, logger, bindings.JsonDomHashContext, cancellationToken);
        const result = paths === null || paths.length === 0 ? NativeFormPropertySchema.BuildOverview(schema, depth)
            : NativeFormPropertySchema.BuildChildren(schema, paths, depth);
        return new NativeToolExecutionResult(result);
    };
}
export function createNativeFormGetPropertiesHandler(bindings) {
    const resourceCatalog = bindings.ResourceCatalog, AgentContext = bindings.AgentContext, agentType = bindings.AgentType, logger = bindings.Logger;
    const readBindings = { AgentContext, StateFromObject: value => bindings.StateFromObject(value) };
    return async (paths, cancellationToken) => {
        if (paths === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'paths')", null, 'paths');
        if (paths.length < 1 || paths.length > 20)
            throw new NativeChildRuntimeError('ArgumentException', "paths must contain between 1 and 20 items. (Parameter 'paths')", null, 'paths');
        const schema = await NativeFormPropertySchema.LoadAsync(resourceCatalog, agentType, logger, bindings.JsonDomHashContext, cancellationToken);
        const definitionElement = NativeFormContextSupport.ReadDefinition(readBindings, 'reading current form properties');
        const definition = Node.parse(definitionElement.getRawText(), undefined, {}, bindings.JsonDomHashContext)?.asObject();
        if (definition === undefined)
            throw new NativeChildRuntimeError('InvalidDataException', 'Form definition must contain a JSON object.');
        return new NativeToolExecutionResult(NativeFormPropertySchema.ReadCurrentValues(schema, definition, paths, bindings.CurrentCulture));
    };
}
export const nativeFormGetSchemaParameters = [
    { Name: 'paths', ClrType: 'System.String[]', Description: 'Optional form property group paths to expand.', Optional: true, DefaultValue: null },
    { Name: 'depth', ClrType: 'System.Int32', Description: 'Nested group levels to include below each returned property; use 2 for the default overview and 3 when deeper details are needed.', Optional: true, DefaultValue: 2 },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export const nativeFormGetPropertiesParameters = [
    { Name: 'paths', ClrType: 'System.String[]', Description: 'One or more exact leaf Form property paths returned by form_get_schema; do not pass group paths.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Complete original FormGetSchemaTool, using the one shared Base and FunctionFactory. */
export class NativeFormGetSchemaTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_get_schema';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormGetSchemaTool.ToolName; }
    get EventDisplayName() { return 'Get Form Property Schema'; }
    get Description() { return 'Discover schema-backed Form properties. With no paths, returns every root property from the selected Form schema and expands each property to the requested depth; with paths, returns the requested property groups to the selected depth. This Tool returns schema guidance, not current values.'; }
    get InputSchemaJson() { return NativeFormPropertySchema.SchemaDiscoveryInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['depth']); }
    CreateHandler(context) {
        return this.bindings.BindSchemaHandler(createNativeFormGetSchemaHandler(this.bindings.GetExecutionBindings(context)), nativeFormGetSchemaParameters);
    }
}
/** Complete original FormGetPropertiesTool, with the original empty event-path selection. */
export class NativeFormGetPropertiesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_get_properties';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormGetPropertiesTool.ToolName; }
    get EventDisplayName() { return 'Get Current Form Property Values'; }
    get Description() { return 'Read current values for schema-backed Form-level properties. First call form_get_schema to discover valid paths, then pass one or more exact leaf paths in paths. Each result contains path, exists, and value; group paths are rejected, and this Tool does not return Schema guidance.'; }
    get InputSchemaJson() { return nativeFormGetPropertiesInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindPropertiesHandler(createNativeFormGetPropertiesHandler(this.bindings.GetExecutionBindings(context)), nativeFormGetPropertiesParameters);
    }
}
export const nativeFormGetPropertiesInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"paths\"],\n  \"properties\": {\n    \"paths\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"maxItems\": 20,\n      \"items\": { \"type\": \"string\", \"minLength\": 1 },\n      \"description\": \"One or more exact leaf JSON Pointer paths returned by form_get_schema. Group paths are not accepted.\"\n    }\n  }\n}";
