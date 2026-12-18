import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeControlOperationKind, nativeFormFindById, nativeFormDomView, nativeFormDomNode, applyNativeFormControlRunContextDefaults, validateNativeControlToolExistingRoot, requireNativeSublistObject, projectNativeFormControlDetails, projectNativeFormControlSummaryTree } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
import { NativeWorkflowCollectionControlAgentContext } from './native-specialized-control-context.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const string = (value) => Val.create(value, nativeJsonDomTypes.string);
const blank = (value) => value === null || isBuilderWhitespace(value);
function requiredArgument(value, name) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    if (value.length === 0 || isBuilderWhitespace(value))
        throw new NativeChildRuntimeError('ArgumentException', `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${name}')`, null, name);
}
/** Preserve the three captured constructor arguments while forwarding actual SDK operations with their receiver. */
function capturedSupport(bindings, source) {
    const resourceCatalog = source === 'read' ? undefined : bindings.ResourceCatalog, AgentContext = bindings.AgentContext;
    const runContext = source === 'initialize' ? bindings.RunContext : undefined;
    return new NativeControlToolSupport({ AgentContext,
        get ResourceCatalog() { return source === 'read' ? bindings.ResourceCatalog : resourceCatalog; },
        get RunContext() { return source === 'initialize' ? runContext : bindings.RunContext; },
        get JsonDomHashContext() { return bindings.JsonDomHashContext; }, get CurrentCulture() { return bindings.CurrentCulture; },
        get DirectFormulaResolver() { return bindings.DirectFormulaResolver; }, get ContextOperations() { return bindings.ContextOperations; },
        get Normalization() { return bindings.Normalization; },
        StateFromObject: value => bindings.StateFromObject(value),
        DeserializeDefaultJsonObject: value => bindings.DeserializeDefaultJsonObject(value),
        SerializeDefaultNodeToElement: value => bindings.SerializeDefaultNodeToElement(value), });
}
export function createNativeControlInitializeHandler(bindings) {
    const support = capturedSupport(bindings, 'initialize'), agentContext = support.Bindings.AgentContext, runContext = support.Bindings.RunContext;
    return async (cancellationToken) => {
        const operation = support.ReadOperation(agentContext.Current);
        if (operation.Kind === NativeControlOperationKind.Update) {
            const state = bindings.StateFromObject(agentContext.Current.StateObject), existing = state?.Definition;
            if (existing instanceof NativeJsonElement)
                return new Result({ initialized: true, alreadyInitialized: true, operation: 'update',
                    type: operation.ControlType, id: existing.getProperty('id').getString() });
        }
        if (agentContext.Current.AgentType === 'FormControlAgent' && ['table-v2', 'collection', 'list', 'kanban', 'gantt'].includes(operation.ControlType))
            return Result.Reject('specialized_control_agent_required', `Control type '${operation.ControlType}' must be initialized by its dedicated control Agent.`);
        let control;
        if (operation.Kind === NativeControlOperationKind.Create) {
            control = await support.LoadDefaultControlSampleAsync(operation.ControlType, cancellationToken);
            NativeSampleJsonIdRegenerator.RegenerateIds(control);
            applyNativeFormControlRunContextDefaults(control, runContext);
            if (agentContext.Current.AgentType === 'WorkflowTableControlAgent') {
                control = new Obj(undefined, undefined, bindings.JsonDomHashContext);
                control.set('id', string(NativeSampleJsonIdRegenerator.CreateId()));
                control.set('type', string('table-v2'));
                control.set('label', string('Table'));
                control.set('attrs', new Obj(undefined, undefined, bindings.JsonDomHashContext));
                control.set('children', new Arr());
            }
            if (agentContext.Current.AgentType === 'WorkflowSublistControlAgent') {
                const attrs = requireNativeSublistObject(control, 'attrs');
                attrs.set('list-fields', new Arr());
                attrs.set('list-variables', new Arr());
                attrs.set('actions', new Arr());
                control.set('binding', string(''));
                control.set('children', new Arr());
            }
        }
        else {
            control = operation.ExistingControl?.deepClone().asObject() ?? invalidOperation('A control update requires a trusted existingControl subtree.');
            if (agentContext.Current.AgentType === 'DashboardAnalyticsControlAgent' && (control.get('type')?.getValue(nativeJsonDomTypes.string) ?? null) !== operation.ControlType) {
                control = await support.LoadDefaultControlSampleAsync(operation.ControlType, cancellationToken);
                NativeSampleJsonIdRegenerator.RegenerateIds(control);
                control.set('id', string(operation.TargetControlId ?? invalidData('A dashboard analytics replacement requires targetControlId.')));
                const extension = control.get('exts');
                if (extension instanceof Obj)
                    extension.set('i', string(operation.TargetControlId));
            }
            else
                validateNativeControlToolExistingRoot(control, operation);
        }
        const definition = bindings.SerializeDefaultNodeToElement(control);
        await agentContext.SetDefinitionAsync(definition, cancellationToken);
        const id = control.get('id');
        if (id === null)
            nullReference();
        return new Result({ initialized: true, operation: operation.Kind === NativeControlOperationKind.Create ? 'create' : 'update',
            type: operation.ControlType, id: id.getValue(nativeJsonDomTypes.string) });
    };
}
export function createNativeControlAddChildrenHandler(bindings) {
    const support = capturedSupport(bindings, 'children'), agentContext = support.Bindings.AgentContext;
    return async (parentId, children, cancellationToken) => {
        requiredArgument(parentId, 'parentId');
        if (children.valueKind !== 'Array' || children.getArrayLength() === 0)
            throw new NativeChildRuntimeError('ArgumentException', "children must be a non-empty JSON array. (Parameter 'children')", null, 'children');
        const definition = support.GetCurrentDefinition(agentContext.Current);
        const location = nativeFormFindById(nativeFormDomView(definition), trimBuilderWhitespace(parentId));
        const parent = location === undefined ? null : nativeFormDomNode(location.control);
        if (parent === null)
            return Result.Reject('control_parent_outside_subtree', 'parentId must identify a container in the current control subtree. The Form placement parentControlId cannot be used here; configure the initialized root with control_set_properties.');
        const target = parent.get('children');
        if (!(target instanceof Arr))
            return Result.Reject('control_parent_not_container', 'This control has no children array. Configure its properties with control_set_properties instead of adding another control.');
        const ids = [];
        try {
            for (const child of children.enumerateArray()) {
                const built = await support.BuildFromRequestAsync(child, 1, cancellationToken, parent.get('type')?.getValue(nativeJsonDomTypes.string) ?? null);
                target.add(built);
                const id = built.get('id');
                if (id === null)
                    nullReference();
                ids.push(id.getValue(nativeJsonDomTypes.string));
            }
        }
        catch (error) {
            if (!bindings.IsArgumentException(error))
                throw error;
            return Result.Reject('control_children_invalid', error.message);
        }
        await agentContext.SetDefinitionAsync(bindings.SerializeDefaultNodeToElement(definition), cancellationToken);
        return new Result({ ids });
    };
}
export function createNativeControlReadHandler(bindings) {
    const support = capturedSupport(bindings, 'read'), agentContext = support.Bindings.AgentContext;
    const object = (value) => Node.parse(value.getRawText(), undefined, {}, bindings.JsonDomHashContext)?.asObject() ?? nullReference();
    return async (path = null, controlId = null, cancellationToken) => {
        bindings.ThrowIfCancellationRequested(cancellationToken);
        if (!blank(path) && !blank(controlId))
            return Result.Reject('control_read_target_conflict', 'Supply path or controlId, not both.');
        const requestedPath = blank(path) ? '/' : trimBuilderWhitespace(path);
        if (agentContext.Current instanceof NativeWorkflowCollectionControlAgentContext && blank(controlId) && (requestedPath === '/' || requestedPath === '/children'))
            return Result.Reject('collection_broad_read_not_allowed', 'Do not read the complete Collection scene or its complete children array. Use the compact trusted context for source and column metadata, or read one specific local branch when a required property is unavailable.');
        const readPath = requestedPath === '/' ? '' : requestedPath;
        const definition = await support.GetOrInitializeDefinitionAsync(agentContext, cancellationToken);
        if (agentContext.Current instanceof NativeWorkflowControlAgentContext) {
            const id = definition.valueKind === 'Object' && definition.tryGetProperty('formdef') === undefined ? definition.tryGetProperty('id') : undefined;
            const type = id?.valueKind === 'String' && !blank(id.getString()) ? definition.tryGetProperty('type') : undefined;
            if (type?.valueKind !== 'String' || blank(type.getString()))
                return Result.Reject('control_definition_invalid', 'The current Context Definition must contain a single control with id and type. A complete Form definition cannot be read by control_read.');
        }
        try {
            if (!blank(controlId)) {
                const root = object(definition), location = nativeFormFindById(nativeFormDomView(root), trimBuilderWhitespace(controlId));
                const selected = location === undefined ? null : nativeFormDomNode(location.control);
                return selected === null ? new Result({ controlId, found: false, message: 'Control was not found in the current definition.' })
                    : new Result({ controlId, found: true, controlSummary: projectNativeFormControlDetails(selected) });
            }
            if (agentContext.Current instanceof NativeWorkflowControlAgentContext && requestedPath === '/')
                return new Result({ path: requestedPath, found: true, controlSummary: projectNativeFormControlDetails(object(definition)) });
            const value = bindings.ReadJsonDocument(definition, readPath);
            if (agentContext.Current instanceof NativeWorkflowControlAgentContext && value.valueKind === 'Array' && allControlElements(value))
                return new Result({ path: requestedPath, found: true, controlSummaries: [...value.enumerateArray()].map(item => projectNativeFormControlSummaryTree(object(item))) });
            if (agentContext.Current instanceof NativeWorkflowControlAgentContext && value.valueKind === 'Object' && value.tryGetProperty('id') !== undefined && value.tryGetProperty('type') !== undefined)
                return new Result({ path: requestedPath, found: true, controlSummary: projectNativeFormControlDetails(object(value)) });
            return new Result({ path: requestedPath, found: true, value });
        }
        catch (error) {
            if (!bindings.IsArgumentException(error) && !bindings.IsInvalidOperationException(error) && !bindings.IsKeyNotFoundException(error))
                throw error;
            return new Result({ path: requestedPath, found: false, message: error.message });
        }
    };
}
function allControlElements(value) {
    for (const item of value.enumerateArray())
        if (item.valueKind !== 'Object' || item.tryGetProperty('id') === undefined || item.tryGetProperty('type') === undefined)
            return false;
    return true;
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeControlInitializeParameters = [cancellation];
export const nativeControlAddChildrenParameters = [
    { Name: 'parentId', ClrType: 'System.String', Description: 'Stable ID of the parent control receiving the children.', Optional: false },
    { Name: 'children', ClrType: 'System.Text.Json.JsonElement', Description: 'Basic child controls in display order. Each node may recursively contain children.', Optional: false }, cancellation,
];
export const nativeControlReadParameters = [
    { Name: 'path', ClrType: 'System.String', Description: "Use '/' for the current controlSummary, or a local RFC 6901 JSON Pointer. Omit when supplying controlId.", Optional: true, DefaultValue: null },
    { Name: 'controlId', ClrType: 'System.String', Description: 'Optional control ID within the current definition only; cannot be combined with path.', Optional: true, DefaultValue: null }, cancellation,
];
/** Original legacy wrapper; it is not registered in current Agent ToolSets. */
export class NativeControlInitializeTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'control_initialize';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeControlInitializeTool.ToolName; }
    get EventDisplayName() { return 'Initialize Control'; }
    get Description() { return 'Initialize the current control subtree from its approved default Sample for create, or from the trusted existing subtree for update.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindInitializeHandler(createNativeControlInitializeHandler(this.bindings.GetExecutionBindings(context)), nativeControlInitializeParameters);
    }
}
export class NativeControlAddChildrenTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'control_add_children';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeControlAddChildrenTool.ToolName; }
    get EventDisplayName() { return 'Add Control Children'; }
    get Description() { return "Add explicitly requested basic descendants beneath a container in the current control subtree. parentId must be that container's current ID, never the Form placement parentControlId. Do not use this Tool to create or configure the already initialized root."; }
    get InputSchemaJson() { return nativeControlAddChildrenInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['parentId']); }
    CreateHandler(context) {
        return this.bindings.BindAddChildrenHandler(createNativeControlAddChildrenHandler(this.bindings.GetExecutionBindings(context)), nativeControlAddChildrenParameters);
    }
}
export class NativeControlReadTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'control_read';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeControlReadTool.ToolName; }
    get EventDisplayName() { return 'Read Control'; }
    get Description() { return "Read a controlSummary from the current control definition, never the parent page. Use controlId to locate a control in this subtree, or path '/' for its root. A selected control returns its configuration and one-level child summaries, like form_get_controls. A control array returns controlSummaries. Other RFC 6901 paths read a local configuration branch as value."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindReadHandler(createNativeControlReadHandler(this.bindings.GetExecutionBindings(context)), nativeControlReadParameters);
    }
}
export const nativeControlAddChildrenInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"parentId\", \"children\"],\n  \"properties\": {\n    \"parentId\": { \"type\": \"string\", \"minLength\": 1, \"description\": \"ID of a container in the current control subtree, never the Form placement parentControlId.\" },\n    \"children\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"items\": { \"$ref\": \"#/$defs/control\" }\n    }\n  },\n  \"$defs\": {\n    \"control\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\"type\", \"properties\"],\n      \"properties\": {\n        \"type\": { \"type\": \"string\", \"minLength\": 1 },\n        \"properties\": {\n          \"type\": \"array\",\n          \"items\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"required\": [\"path\", \"value\"],\n            \"properties\": {\n              \"path\": { \"type\": \"string\", \"minLength\": 1 },\n              \"value\": {}\n            }\n          }\n        },\n        \"children\": {\n          \"type\": \"array\",\n          \"items\": { \"$ref\": \"#/$defs/control\" }\n        }\n      }\n    }\n  }\n}";
