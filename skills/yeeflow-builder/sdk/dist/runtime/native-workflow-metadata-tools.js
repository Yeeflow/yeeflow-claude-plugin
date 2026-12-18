// Complete WorkflowMetadataTools.cs: metadata, tracking-number rules, request-title delegation and continuation.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../contracts/text.js';
import { NativeWorkflowDefinitionValue, NativeJsonDomNode as Node, compileNativeJsonSchemaRaw, getNativeSchemaListDetails, serializeNativeJson, deserializeNativeJson, nativeAIJsonStorageOptions, NativeJsonSerializerError } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeChildConfigurationError } from './native-child-errors.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function definitionWith(definition, values) {
    if (definition === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return new NativeWorkflowDefinitionValue({ ...definition.Members, ...values });
}
export function createNativeWorkflowSetMetadataHandler(services) {
    return async (name = null, description = null, signal) => {
        const current = services.AgentContext.GetRequired(services.ContextType), workflow = current.State.WorkflowDefinition;
        if (workflow === null)
            return NativeToolExecutionResult.Reject('workflow_not_initialized', 'Initialize the Workflow before updating its metadata.');
        const normalizedName = name === null ? null : trimBuilderWhitespace(name);
        if (name !== null && normalizedName === '')
            return NativeToolExecutionResult.Reject('workflow_name_invalid', 'Workflow name cannot be empty or whitespace.');
        const updatedName = normalizedName ?? workflow.Name, updatedDescription = description === null ? workflow.Description : trimBuilderWhitespace(description);
        const stateChanged = workflow.Name !== updatedName || workflow.Description !== updatedDescription;
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.WithWorkflowDefinition(definitionWith(context.State.WorkflowDefinition, { Name: updatedName, Description: updatedDescription })), signal);
        return new NativeToolExecutionResult({ updated: true, stateChanged, name: updatedName, description: updatedDescription });
    };
}
const trackingNumberSchemaPath = 'schemas/workflow/tracking-number/schema.json';
export function buildNativeWorkflowTrackingNumberInputSchema(services) {
    nativeChildNotNull(services.ResourceSnapshot.Resources, 'source');
    let document = null;
    for (const resource of services.ResourceSnapshot.Resources) {
        if (resource === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (resource.RelativePath !== null && ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(trackingNumberSchemaPath)) {
            if (document !== null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            document = resource;
        }
    }
    const json = document?.Content ?? nativeChildConfigurationError(`WorkflowAgent must preload '${trackingNumberSchemaPath}' before workflow_set_tracking_number can be created.`);
    const rule = Node.parse(json, undefined, {}, services.JsonDomHashContext)?.asObject()
        ?? nativeChildConfigurationError(`Workflow tracking-number Schema '${trackingNumberSchemaPath}' must be a JSON object.`);
    rule.remove('$schema');
    rule.remove('$id');
    const result = Node.parse('{"type":"object","additionalProperties":false,"required":["rule"],"properties":{}}', undefined, {}, services.JsonDomHashContext).asObject();
    result.get('properties').asObject().set('rule', rule);
    return result.toJsonString();
}
export function createNativeWorkflowSetTrackingNumberHandler(services) {
    const inputSchema = buildNativeWorkflowTrackingNumberInputSchema(services);
    return async (rule, signal) => {
        const current = services.AgentContext.GetRequired(services.ContextType), workflow = current.State.WorkflowDefinition;
        if (workflow === null)
            return NativeToolExecutionResult.Reject('workflow_not_initialized', 'Initialize the Workflow before configuring its tracking number.');
        const inputType = { kind: 'object', name: 'System.Object', members: [{ name: 'rule', type: { kind: 'json-element' } }] };
        const input = new NativeJsonElement(serializeNativeJson({ rule }, inputType, 'default'));
        const validation = compileNativeJsonSchemaRaw(inputSchema).evaluateHierarchyText(input.getRawText());
        if (!validation.valid) {
            const issues = [...new Set(getNativeSchemaListDetails(validation).filter(detail => !detail.valid).map(detail => `${detail.path} [${detail.evaluationPath}]`))].slice(0, 20);
            return NativeToolExecutionResult.Reject('tracking_number_rule_invalid', 'Tracking-number rule does not match the authoritative Schema.', { issues });
        }
        const autoNumbers = [...rule.enumerateArray()].filter(item => item.getProperty('type').getString() === 'AutoNumber');
        if (autoNumbers.length !== 1)
            return NativeToolExecutionResult.Reject('tracking_number_auto_number_invalid', 'Tracking-number rule must contain exactly one AutoNumber segment.', { count: autoNumbers.length });
        let prefix = '';
        for (const segment of rule.enumerateArray())
            switch (segment.getProperty('type').getString()) {
                case 'Character':
                    prefix += segment.getProperty('value').getString() ?? '';
                    break;
                case 'Connector':
                    prefix += '-';
                    break;
                case 'Date':
                    prefix += '{date}';
                    break;
                case 'Time':
                    prefix += '{time}';
                    break;
                case 'AutoNumber':
                    prefix += '{index}';
                    break;
            }
        const autoNumber = autoNumbers[0], noRule = { Prefix: prefix, StartIndex: services.Json.GetInt32(autoNumber.getProperty('beginWith')),
            CustomLength: services.Json.GetInt32(autoNumber.getProperty('digit')), AutoIncrement: 1 };
        const previous = workflow.NoRule, stateChanged = previous === null || previous.Prefix !== noRule.Prefix || previous.StartIndex !== noRule.StartIndex
            || previous.CustomLength !== noRule.CustomLength || previous.AutoIncrement !== noRule.AutoIncrement;
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.WithWorkflowDefinition(definitionWith(context.State.WorkflowDefinition, { NoRule: noRule })), signal);
        return new NativeToolExecutionResult({ configured: true, stateChanged, noRule });
    };
}
const taskDescription = 'Request-title generation rule from the approved plan, including the text and data references to combine.';
const continuationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowSetRequestTitleTool+ContinuationState', constructorParameters: true,
    members: [{ name: 'ExpectedArtifactType', type: { kind: 'string' } }] };
const requestTitleIntentType = { kind: 'object', name: 'System.Object', members: [
        { name: 'usage', type: { kind: 'string' } }, { name: 'insertionContext', type: { kind: 'object', name: 'System.Object', members: [{ name: 'targetType', type: { kind: 'string' } }] } },
        { name: 'references', type: { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [] } } },
    ] };
export function getNativeWorkflowRequestTitleInitialDefinition(definition) {
    if (definition === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return definition.RequestTitle === null || isBuilderWhitespace(definition.RequestTitle) ? null : new NativeJsonElement(serializeNativeJson(definition.RequestTitle, { kind: 'string' }, 'context'));
}
export function createNativeWorkflowSetRequestTitleHandler(services) {
    return async (task, signal) => {
        nativeChildRequired(task, 'task');
        const current = services.AgentContext.GetRequired(services.ContextType);
        if (current.State.WorkflowDefinition === null)
            return NativeToolExecutionResult.Reject('workflow_not_initialized', 'Initialize the Workflow before configuring its request title.');
        const child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowExpressionAgent');
        const intent = serializeNativeJson({ usage: trimBuilderWhitespace(task), insertionContext: { targetType: 'requestTitleRule' }, references: [] }, requestTitleIntentType, nativeAIJsonStorageOptions);
        const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowExpressionAgent', UserMessage: intent,
                DisplayTitle: 'Configure workflow request title', InitialDefinition: getNativeWorkflowRequestTitleInitialDefinition(current.State.WorkflowDefinition) })], signal);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: { ExpectedArtifactType: child.OutputArtifactType }, type: continuationType }, services.ResultSerializer);
    };
}
export async function resumeNativeWorkflowRequestTitle(services, context, signal) {
    const state = deserializeNativeJson(context.ContinuationState.getRawText(), continuationType, 'context');
    if (state === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow request-title continuation state is invalid.');
    const children = context.ChildResults;
    if (children === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    if (children.length !== 1)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow request-title delegation must receive exactly one child result.');
    const child = children[0];
    if (child === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    if (!child.IsSuccessful || child.Artifact === null)
        return NativeToolExecutionResult.Reject('workflow_expression_agent_failed', child.ErrorMessage ?? 'WorkflowExpressionAgent did not produce a request title.', { childRunId: child.Task.RunId, ErrorCode: child.ErrorCode });
    if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
        return NativeToolExecutionResult.Reject('unexpected_workflow_expression_artifact', 'WorkflowExpressionAgent returned an unexpected Artifact type.', { childRunId: child.Task.RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
    let requestTitle;
    try {
        requestTitle = deserializeNativeJson(child.Artifact.Content, { kind: 'string' }, 'default');
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError) && !(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException') && !services.ExceptionIs(error, 'JsonException'))
            throw error;
        throw services.CreateInvalidDataException('WorkflowExpressionAgent Artifact must contain a serialized HTML string.', error);
    }
    if (requestTitle === null || isBuilderWhitespace(requestTitle))
        return NativeToolExecutionResult.Reject('workflow_request_title_empty', 'WorkflowExpressionAgent returned an empty request title.');
    const current = services.AgentContext.GetRequired(services.ContextType), workflow = current.State.WorkflowDefinition;
    if (workflow === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow definition was removed while request-title generation was running.');
    const stateChanged = workflow.RequestTitle !== requestTitle;
    await services.AgentContext.UpdateStateAsync(services.ContextType, workflowContext => workflowContext.State.WithWorkflowDefinition(definitionWith(workflowContext.State.WorkflowDefinition, { RequestTitle: requestTitle })), signal);
    return new NativeToolExecutionResult({ applied: true, stateChanged, requestTitle });
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeWorkflowSetMetadataParameters = [
    { Name: 'name', ClrType: 'System.String', Description: 'New Workflow display name. Omit to preserve the current name.', Optional: true, DefaultValue: null },
    { Name: 'description', ClrType: 'System.String', Description: 'New Workflow description. Omit to preserve it; pass an empty string to clear it.', Optional: true, DefaultValue: null }, cancellation,
];
export const nativeWorkflowSetTrackingNumberParameters = [{ Name: 'rule', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete tracking-number segment array in final concatenation order.', Optional: false }, cancellation];
export const nativeWorkflowSetRequestTitleParameters = [{ Name: 'task', ClrType: 'System.String', Description: taskDescription, Optional: false }, cancellation];
export class NativeWorkflowSetMetadataTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_set_metadata';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowSetMetadataTool.ToolName; }
    get EventDisplayName() { return 'Set Workflow Metadata'; }
    get Description() { return 'Update the initialized Workflow display name and/or description without changing its key or workflow type.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"anyOf\": [\n    { \"required\": [\"name\"] },\n    { \"required\": [\"description\"] }\n  ],\n  \"properties\": {\n    \"name\": { \"type\": \"string\", \"minLength\": 1, \"maxLength\": 200 },\n    \"description\": { \"type\": \"string\", \"maxLength\": 2000 }\n  }\n}"; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['name']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowSetMetadataHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowSetMetadataParameters); }
}
export class NativeWorkflowSetTrackingNumberTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_set_tracking_number';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowSetTrackingNumberTool.ToolName; }
    get EventDisplayName() { return 'Set Workflow Tracking Number'; }
    get Description() { return 'Configure the optional workflow tracking-number rule from the authoritative tracking-number Schema.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    GetInputSchemaJson(context) { return buildNativeWorkflowTrackingNumberInputSchema(this.bindings.GetExecutionBindings(context)); }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowSetTrackingNumberHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowSetTrackingNumberParameters); }
}
export class NativeWorkflowSetRequestTitleTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_set_request_title';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowSetRequestTitleTool.ToolName; }
    get EventDisplayName() { return 'Set Workflow Request Title'; }
    get Description() { return 'Configure the workflow request-title expression from its generation rule.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"task\"],\n  \"properties\": {\n    \"task\": {\n      \"type\": \"string\",\n      \"description\": \"Request-title generation rule from the approved plan, including the text and data references to combine.\",\n      \"minLength\": 1,\n      \"maxLength\": 2000\n    }\n  }\n}"; }
    CreateEventDescription(call) { return this.DescribeEvent(call, null); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowSetRequestTitleHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowSetRequestTitleParameters); }
    CreateContinuationHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindContinuation((resume, signal) => resumeNativeWorkflowRequestTitle(services, resume, signal)); }
}
