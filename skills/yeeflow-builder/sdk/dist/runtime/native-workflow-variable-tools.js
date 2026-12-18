// Complete WorkflowVariableTools.cs Tools/Handlers and snapshot Schema helper; business DOM methods live in the owning Core leaf.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, normalizeNativeWorkflowVariableCategory, buildNativeWorkflowVariableUpsertInputSchema, serializeNativeWorkflowVariables, findNativeWorkflowVariableById, getNativeWorkflowVariableValidationIssues, buildNativeWorkflowVariableReferenceValues, findNativeWorkflowVariableReferences, parseNativeWorkflowInitializationVariables, getNativeWorkflowDefinitionBody, NativeWorkflowDefinitionValue } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeChildConfigurationError } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
export function nativeWorkflowVariableInitializationRequired() {
    return NativeToolExecutionResult.Reject('workflow_initialization_required', 'Workflow definition is not initialized. Call workflow_initialize with the complete approved variable registry before changing variables; if initialization failed, correct that failure first.', { retryable: true });
}
const variablesSchemaPath = 'schemas/workflow/variables/schema.json';
export function getNativeWorkflowVariablesSchema(services) {
    nativeChildNotNull(services.ResourceSnapshot.Resources, 'source');
    let document = null;
    for (const resource of services.ResourceSnapshot.Resources) {
        if (resource === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (resource.RelativePath !== null && ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(variablesSchemaPath)) {
            if (document !== null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            document = resource;
        }
    }
    return document?.Content ?? nativeChildConfigurationError(`WorkflowAgent must preload '${variablesSchemaPath}' before variable Tools can be created.`);
}
export function createNativeWorkflowUpsertVariableHandler(services) {
    const variablesSchema = getNativeWorkflowVariablesSchema(services);
    return async (category, variable, signal) => {
        const normalizedCategory = normalizeNativeWorkflowVariableCategory(category);
        if (normalizedCategory === null)
            return NativeToolExecutionResult.Reject('workflow_variable_category_invalid', 'Variable category must be basic, listref, filter, or tempVars.');
        const idElement = variable.valueKind === 'Object' ? variable.tryGetProperty('id') : undefined;
        if (idElement?.valueKind !== 'String' || isBuilderWhitespace(idElement.getString()))
            return NativeToolExecutionResult.Reject('workflow_variable_invalid', 'The complete variable entry must contain a non-empty immutable ID.');
        const id = idElement.getString(), current = services.AgentContext.GetRequired(services.ContextType), definition = current.State.WorkflowDefinition;
        if (definition === null)
            return nativeWorkflowVariableInitializationRequired();
        const body = getNativeWorkflowDefinitionBody(definition), variables = serializeNativeWorkflowVariables(body.Variables, services), entries = variables.get(normalizedCategory);
        if (entries === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        const array = entries.asArray(), existingIndex = findNativeWorkflowVariableById(array, id), replacement = Node.parse(variable.getRawText(), undefined, {}, services.JsonDomHashContext);
        if (existingIndex >= 0)
            array.setAt(existingIndex, replacement);
        else
            array.add(replacement);
        const issues = getNativeWorkflowVariableValidationIssues(variables, variablesSchema, services);
        if (issues !== null)
            return NativeToolExecutionResult.Reject('workflow_variable_invalid', 'The updated Workflow variable registry does not match the authoritative Schema.', { issues });
        let parsed;
        try {
            parsed = parseNativeWorkflowInitializationVariables(services.SerializeDefaultNodeToElement(variables));
        }
        catch (error) {
            if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'AIPlanningException') && !services.ExceptionIs(error, 'AIPlanningException'))
                throw error;
            return NativeToolExecutionResult.Reject('workflow_variable_invalid', error.message);
        }
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ...definition.Members, DefinitionJson: { ...body, Variables: parsed } })), signal);
        return new NativeToolExecutionResult({ upserted: true, category: normalizedCategory, id, created: existingIndex < 0 });
    };
}
export function createNativeWorkflowDeleteVariableHandler(services) {
    return async (category, id, signal) => {
        nativeChildRequired(id, 'id');
        const normalizedCategory = normalizeNativeWorkflowVariableCategory(category);
        if (normalizedCategory === null)
            return NativeToolExecutionResult.Reject('workflow_variable_category_invalid', 'Variable category must be basic, listref, filter, or tempVars.');
        const current = services.AgentContext.GetRequired(services.ContextType), definition = current.State.WorkflowDefinition;
        if (definition === null)
            return nativeWorkflowVariableInitializationRequired();
        const body = getNativeWorkflowDefinitionBody(definition), variables = serializeNativeWorkflowVariables(body.Variables, services), entries = variables.get(normalizedCategory);
        if (entries === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        const array = entries.asArray(), normalizedId = findNativeWorkflowVariableById(array, id) >= 0 ? id : trimBuilderWhitespace(id), index = findNativeWorkflowVariableById(array, normalizedId);
        if (index < 0)
            return NativeToolExecutionResult.Reject('workflow_variable_not_found', `Workflow variable '${normalizedId}' was not found in '${normalizedCategory}'.`, { category: normalizedCategory, id: normalizedId });
        const values = buildNativeWorkflowVariableReferenceValues(normalizedCategory, normalizedId, array.get(index)), references = [];
        for (const path of findNativeWorkflowVariableReferences(definition, values)) {
            references.push(path);
            if (references.length === 20)
                break;
        }
        if (references.length > 0)
            return NativeToolExecutionResult.Reject('workflow_variable_in_use', `Workflow variable '${normalizedId}' is still referenced and cannot be deleted.`, { category: normalizedCategory, id: normalizedId, references });
        array.removeAt(index);
        const parsed = parseNativeWorkflowInitializationVariables(services.SerializeDefaultNodeToElement(variables));
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ...definition.Members, DefinitionJson: { ...body, Variables: parsed } })), signal);
        return new NativeToolExecutionResult({ deleted: true, category: normalizedCategory, id: normalizedId });
    };
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeWorkflowUpsertVariableParameters = [
    { Name: 'category', ClrType: 'System.String', Description: 'Variable category: basic, listref, filter, or tempVars.', Optional: false },
    { Name: 'variable', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete variable entry. Its ID is immutable and selects the entry to replace.', Optional: false }, cancellation,
];
export const nativeWorkflowDeleteVariableParameters = [
    { Name: 'category', ClrType: 'System.String', Description: 'Variable category: basic, listref, filter, or tempVars.', Optional: false },
    { Name: 'id', ClrType: 'System.String', Description: 'Immutable ID of the variable registry entry to delete.', Optional: false }, cancellation,
];
export class NativeWorkflowUpsertVariableTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_upsert_variable';
    policy;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeWorkflowUpsertVariableTool.ToolName; }
    get EventDisplayName() { return 'Upsert Workflow Variable'; }
    get Description() { return 'Create or replace one Workflow variable registry entry by its immutable ID after workflow_initialize succeeds.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Policy() { return this.policy; }
    GetInputSchemaJson(context) { const services = this.bindings.GetExecutionBindings(context); return buildNativeWorkflowVariableUpsertInputSchema(getNativeWorkflowVariablesSchema(services), services); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['category', 'variable.id', 'variable.name']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowUpsertVariableHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowUpsertVariableParameters); }
}
export class NativeWorkflowDeleteVariableTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_delete_variable';
    policy;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeWorkflowDeleteVariableTool.ToolName; }
    get EventDisplayName() { return 'Delete Workflow Variable'; }
    get Description() { return 'Delete one Workflow variable registry entry after checking Forms and nodes for references.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Policy() { return this.policy; }
    GetInputSchemaJson(_context) { return nativeWorkflowDeleteVariableInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['category', 'id']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowDeleteVariableHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowDeleteVariableParameters); }
}
export const nativeWorkflowDeleteVariableInputSchema = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"category\", \"id\"],\n  \"properties\": {\n    \"category\": { \"enum\": [\"basic\", \"listref\", \"filter\", \"tempVars\"] },\n    \"id\": { \"type\": \"string\", \"minLength\": 1 }\n  }\n}";
