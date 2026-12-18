import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { parseNativeJson, materializeProviderJson, serializeProviderJsonNode, NativeJsonParseError } from '../contracts/provider-json.js';
import { NativeJsonElement, deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError, nativeWorkflowNoRuleInfoJsonType } from '../core/index.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
const string = { kind: 'string' }, boolean = { kind: 'boolean' }, int = { kind: 'int32' };
const dto = (name, members, constructorParameters = false) => ({ kind: 'object', name, members, constructorParameters });
const noRuleType = nativeWorkflowNoRuleInfoJsonType;
const continuationType = dto('WorkflowSetRequestTitleTool.ContinuationState', [{ name: 'ExpectedArtifactType', type: string }], true);
const typed = (value, type) => ({ value, type });
function fail(exceptionType, message, cause) {
    const error = new NativeChildRuntimeError(exceptionType, message);
    if (cause !== undefined)
        Object.defineProperty(error, 'cause', { value: cause });
    throw error;
}
const requireDefinition = (definition) => definition
    ?? fail('NullReferenceException', 'Object reference not set to an instance of an object.');
const metadataSchema = JSON.stringify({ type: 'object', additionalProperties: false,
    anyOf: [{ required: ['name'] }, { required: ['description'] }], properties: {
        name: { type: 'string', minLength: 1, maxLength: 200 }, description: { type: 'string', maxLength: 2000 },
    } });
const taskDescription = 'Request-title generation rule from the approved plan, including the text and data references to combine.';
const requestTitleSchema = JSON.stringify({ type: 'object', additionalProperties: false, required: ['task'],
    properties: { task: { type: 'string', description: taskDescription, minLength: 1, maxLength: 2000 } } });
const trackingPath = 'schemas/workflow/tracking-number/schema.json';
/** WorkflowMetadataTools.cs: the handler always UpdateState, including unchanged metadata. */
export function createWorkflowSetMetadataTool(context) {
    return {
        Name: 'workflow_set_metadata', EventDisplayName: 'Set Workflow Metadata', AgentContextType: 'WorkflowAgentContext',
        EventDescriptionArgument: 'name', InputSchemaJson: metadataSchema,
        Description: 'Update the initialized Workflow display name and/or description without changing its key or workflow type.',
        async ExecuteAsync(name = null, description = null, signal) {
            const workflow = context.GetWorkflowDefinition(context.AgentContext.GetRequired(context.WorkflowContextType).State);
            if (workflow === null)
                return context.ToolResults.Reject('workflow_not_initialized', 'Initialize the Workflow before updating its metadata.');
            const normalizedName = name === null ? null : trimBuilderWhitespace(name);
            if (name !== null && normalizedName === '')
                return context.ToolResults.Reject('workflow_name_invalid', 'Workflow name cannot be empty or whitespace.');
            const updatedName = normalizedName ?? workflow.Name, updatedDescription = description === null ? workflow.Description : trimBuilderWhitespace(description);
            const stateChanged = workflow.Name !== updatedName || workflow.Description !== updatedDescription;
            await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => context.WithWorkflowDefinition(current.State, context.WithWorkflowMetadata(requireDefinition(context.GetWorkflowDefinition(current.State)), { Name: updatedName, Description: updatedDescription })), signal);
            return context.ToolResults.Ok(typed({ updated: true, stateChanged, name: updatedName, description: updatedDescription }, dto('WorkflowMetadataResult', [
                { name: 'updated', type: boolean }, { name: 'stateChanged', type: boolean }, { name: 'name', type: string }, { name: 'description', type: string },
            ])));
        },
    };
}
/** Dynamic input Schema uses only this Run's preloaded tracking-number resource. */
export function buildWorkflowTrackingNumberInputSchema(context) {
    const documents = context.ResourceSnapshot.Resources.filter(resource => ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(trackingPath));
    if (documents.length > 1)
        fail('InvalidOperationException', 'Sequence contains more than one matching element');
    const schema = documents[0]?.Content ?? fail('AIBuilderConfigurationException', `WorkflowAgent must preload '${trackingPath}' before workflow_set_tracking_number can be created.`);
    const rule = materializeProviderJson(parseNativeJson(schema));
    if (rule === null)
        fail('AIBuilderConfigurationException', `Workflow tracking-number Schema '${trackingPath}' must be a JSON object.`);
    if (!(rule instanceof Map))
        fail('InvalidOperationException', "The node must be of type 'JsonObject'.");
    rule.delete('$schema');
    rule.delete('$id');
    return serializeProviderJsonNode(new Map([
        ['type', 'object'], ['additionalProperties', false], ['required', ['rule']],
        ['properties', new Map([['rule', rule]])],
    ]));
}
export function createWorkflowSetTrackingNumberTool(context) {
    const inputSchema = buildWorkflowTrackingNumberInputSchema(context);
    return {
        Name: 'workflow_set_tracking_number', EventDisplayName: 'Set Workflow Tracking Number', AgentContextType: 'WorkflowAgentContext',
        InputSchemaJson: inputSchema, Description: 'Configure the optional workflow tracking-number rule from the authoritative tracking-number Schema.',
        async ExecuteAsync(rule, signal) {
            const current = context.AgentContext.GetRequired(context.WorkflowContextType), workflow = context.GetWorkflowDefinition(current.State);
            if (workflow === null)
                return context.ToolResults.Reject('workflow_not_initialized', 'Initialize the Workflow before configuring its tracking number.');
            const input = new NativeJsonElement(serializeNativeJson({ rule }, dto('WorkflowTrackingNumberInput', [{ name: 'rule', type: { kind: 'json-element' } }])));
            const validation = context.Schema.EvaluateList(inputSchema, input);
            if (!validation.IsValid) {
                const issues = [...new Set((validation.Details ?? []).filter(detail => !detail.IsValid)
                        .map(detail => `${detail.InstanceLocation} [${detail.EvaluationPath}]`))].slice(0, 20);
                return context.ToolResults.Reject('tracking_number_rule_invalid', 'Tracking-number rule does not match the authoritative Schema.', typed({ issues }, dto('WorkflowTrackingNumberIssues', [{ name: 'issues', type: { kind: 'array', element: string } }])));
            }
            const segments = [...rule.enumerateArray()], autoNumbers = segments.filter(segment => segment.getProperty('type').getString() === 'AutoNumber');
            if (autoNumbers.length !== 1)
                return context.ToolResults.Reject('tracking_number_auto_number_invalid', 'Tracking-number rule must contain exactly one AutoNumber segment.', typed({ count: autoNumbers.length }, dto('WorkflowTrackingNumberCount', [{ name: 'count', type: int }])));
            let prefix = '';
            for (const segment of segments)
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
            const noRule = { Prefix: prefix, StartIndex: context.Json.GetInt32(autoNumbers[0].getProperty('beginWith')),
                CustomLength: context.Json.GetInt32(autoNumbers[0].getProperty('digit')), AutoIncrement: 1 };
            const previous = workflow.NoRule;
            const stateChanged = previous === null || previous.Prefix !== noRule.Prefix || previous.StartIndex !== noRule.StartIndex
                || previous.CustomLength !== noRule.CustomLength || previous.AutoIncrement !== noRule.AutoIncrement;
            await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => context.WithWorkflowDefinition(current.State, context.WithWorkflowMetadata(requireDefinition(context.GetWorkflowDefinition(current.State)), { NoRule: noRule })), signal);
            return context.ToolResults.Ok(typed({ configured: true, stateChanged, noRule: { ...noRule } }, dto('WorkflowTrackingNumberResult', [
                { name: 'configured', type: boolean }, { name: 'stateChanged', type: boolean }, { name: 'noRule', type: noRuleType },
            ])));
        },
    };
}
/** Complete Execute -> child sequence -> continuation Resume -> owned State update. */
export function createWorkflowSetRequestTitleTool(context) {
    return {
        Name: 'workflow_set_request_title', EventDisplayName: 'Set Workflow Request Title', AgentContextType: 'WorkflowAgentContext',
        InputSchemaJson: requestTitleSchema, Description: 'Configure the workflow request-title expression from its generation rule.',
        async ExecuteAsync(task, signal) {
            if (task === null || task === undefined)
                fail('ArgumentNullException', "Value cannot be null. (Parameter 'task')");
            if (isBuilderWhitespace(task))
                fail('ArgumentException', "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'task')");
            const current = context.AgentContext.GetRequired(context.WorkflowContextType), workflow = context.GetWorkflowDefinition(current.State);
            if (workflow === null)
                return context.ToolResults.Reject('workflow_not_initialized', 'Initialize the Workflow before configuring its request title.');
            const childDefinition = context.ChildFactory.AgentRegistry.GetRequired('WorkflowExpressionAgent');
            const intent = serializeNativeJson({ usage: trimBuilderWhitespace(task), insertionContext: { targetType: 'requestTitleRule' }, references: [] }, dto('WorkflowRequestTitleIntent', [
                { name: 'usage', type: string }, { name: 'insertionContext', type: dto('WorkflowRequestTitleInsertionContext', [{ name: 'targetType', type: string }]) },
                { name: 'references', type: { kind: 'array', element: dto('WorkflowRequestTitleReference', []) } },
            ]));
            const requestTitle = workflow.RequestTitle;
            const initialDefinition = requestTitle === null || isBuilderWhitespace(requestTitle) ? null : new NativeJsonElement(serializeNativeJson(requestTitle, string, 'context'));
            const sequence = await createNativeChildAgentSequence(context.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowExpressionAgent', UserMessage: intent,
                    DisplayTitle: 'Configure workflow request title', InitialDefinition: initialDefinition })], signal);
            return context.ToolResults.WaitForChildAgents(sequence, typed({ ExpectedArtifactType: childDefinition.OutputArtifactType }, continuationType));
        },
        async ResumeAsync(resume, signal) {
            const state = deserializeNativeJson(resume.ContinuationState.getRawText(), continuationType, 'context');
            if (state === null)
                fail('InvalidDataException', 'Workflow request-title continuation state is invalid.');
            if (resume.ChildResults.length !== 1)
                fail('InvalidDataException', 'Workflow request-title delegation must receive exactly one child result.');
            const child = resume.ChildResults[0];
            if (child.Status !== NativeTaskStatus.Completed || child.Artifact === null)
                return context.ToolResults.Reject('workflow_expression_agent_failed', child.ErrorMessage ?? 'WorkflowExpressionAgent did not produce a request title.', typed({ childRunId: child.Task.RunId, ErrorCode: child.ErrorCode }, dto('WorkflowRequestTitleChildFailure', [{ name: 'childRunId', type: { kind: 'int64' } }, { name: 'ErrorCode', type: string }])));
            if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
                return context.ToolResults.Reject('unexpected_workflow_expression_artifact', 'WorkflowExpressionAgent returned an unexpected Artifact type.', typed({ childRunId: child.Task.RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType }, dto('WorkflowRequestTitleArtifactMismatch', [{ name: 'childRunId', type: { kind: 'int64' } }, { name: 'expected', type: string }, { name: 'actual', type: string }])));
            let requestTitle;
            try {
                requestTitle = deserializeNativeJson(child.Artifact.Content, string);
            }
            catch (error) {
                if (!(error instanceof NativeJsonSerializerError) && !(error instanceof NativeJsonParseError))
                    throw error;
                fail('InvalidDataException', 'WorkflowExpressionAgent Artifact must contain a serialized HTML string.', error);
            }
            if (requestTitle === null || isBuilderWhitespace(requestTitle))
                return context.ToolResults.Reject('workflow_request_title_empty', 'WorkflowExpressionAgent returned an empty request title.');
            const current = context.AgentContext.GetRequired(context.WorkflowContextType), workflow = context.GetWorkflowDefinition(current.State)
                ?? fail('InvalidDataException', 'Workflow definition was removed while request-title generation was running.');
            const stateChanged = workflow.RequestTitle !== requestTitle;
            await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => context.WithWorkflowDefinition(current.State, context.WithWorkflowMetadata(requireDefinition(context.GetWorkflowDefinition(current.State)), { RequestTitle: requestTitle })), signal);
            return context.ToolResults.Ok(typed({ applied: true, stateChanged, requestTitle }, dto('WorkflowRequestTitleResult', [
                { name: 'applied', type: boolean }, { name: 'stateChanged', type: boolean }, { name: 'requestTitle', type: string },
            ])));
        },
    };
}
