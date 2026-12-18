import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes, isNativeFormAnalyticsControlType, getNativeControlSchemaReferences, nativeAnalyticsControlSchemaDirectory, nativeAnalyticsControlSchemaScopes, anyNativeListSequence as any, deserializeNativeJson } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Complete Source Handler captures the original Catalog and accessor. */
export class NativeAnalyticsControlSchemaHandler {
    ResourceCatalog;
    AgentContext;
    Bindings;
    constructor(ResourceCatalog, AgentContext, Bindings) {
        this.ResourceCatalog = ResourceCatalog;
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
    }
    async GetAsync(cancellationToken) {
        const b = this.Bindings, operation = b.Support.ReadOperation(this.AgentContext.Current), type = operation.ControlType;
        if (!isNativeFormAnalyticsControlType(type))
            return Result.Reject('analytics_control_type_required', `Control type '${type}' is not supported by the Analytics control Tool.`);
        const path = `${nativeAnalyticsControlSchemaDirectory}/${type}/schema.json`, document = await this.ResourceCatalog.GetAsync(path, nativeAnalyticsControlSchemaScopes, cancellationToken)
            ?? invalid(`Required Analytics control Schema '${path}' is unavailable in the resource catalog.`);
        const schema = Node.parse(document.Content, undefined, {}, b.HashContext)?.asObject() ?? invalid(`Analytics control Schema '${path}' must be a JSON object.`);
        const types = schema.get('control_types')?.asArray(), declaresType = types !== undefined && any(types, item => (item?.getValue(nativeJsonDomTypes.string) ?? null) === type);
        if (!declaresType)
            invalid(`Analytics control Schema '${path}' does not declare '${type}'.`);
        const sharedSchemas = new Map();
        for (const reference of b.DistinctOrdinalStrings(getNativeControlSchemaReferences(schema))) {
            const shared = await this.ResourceCatalog.GetAsync(reference, nativeAnalyticsControlSchemaScopes, cancellationToken) ?? invalid(`Shared control schema '${reference}' is unavailable.`);
            sharedSchemas.set(reference, deserializeNativeJson(shared.Content, { kind: 'json-element' }, 'default'));
        }
        return new Result({ type, path: document.RelativePath, schema: b.SerializeDefaultNodeToElement(schema), sharedSchemas });
    }
}
export const nativeAnalyticsControlGetSchemaParameters = [{ "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeAnalyticsControlGetSchemaTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "analytics_control_get_schema";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeAnalyticsControlGetSchemaTool.ToolName; }
    get EventDisplayName() { return "Get Analytics Control Schema"; }
    get Description() { return "Load the exact Schema for the trusted current analytics control type. Call this before configuring an analytics control; no resource path is required or accepted."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeAnalyticsControlSchemaHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.GetAsync(...args);
        return this.bindings.BindHandler(execute, nativeAnalyticsControlGetSchemaParameters);
    }
}
