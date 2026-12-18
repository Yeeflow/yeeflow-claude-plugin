// Complete WorkflowUpsertFormTool.cs: resolution/delegation and full validation/integration continuation.
import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../contracts/text.js';
import { findNativeWorkflowFormsByName, nativeWorkflowFormNameConflict, getNativeWorkflowDefinitionBody, nativeWorkflowFormDefinitionJsonType, NativeFormSectionSupport, serializeNativeJson, deserializeNativeJson, nativeAIJsonStorageOptions, nativeListObject as n, nativeListEnumerable, NativeJsonSerializerError } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeChildArtifactIntegrator } from './native-child-artifact-integrator.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeChildRuntimeError, nativeChildRequired } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { rejectNativeWorkflowFormValidation, validateNativeWorkflowFormBindingsBeforeSave } from './native-validate-form-tool.js';
const string = { kind: 'string' };
const continuationType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowUpsertFormTool+ContinuationState', constructorParameters: true,
    members: [{ name: 'ExpectedId', type: string }, { name: 'ExpectedArtifactType', type: string }] };
const taskInputType = { kind: 'object', name: 'System.Object', members: [
        { name: 'operation', type: string }, { name: 'id', type: string }, { name: 'pageType', type: { kind: 'int32' } }, { name: 'formName', type: string }, { name: 'requirements', type: string },
    ] };
export function createNativeWorkflowUpsertFormHandler(services) {
    return async (task, formType, id = null, formName = null, signal) => {
        nativeChildRequired(task, 'task');
        if (![1, 2, 5].includes(formType))
            throw services.CreateArgumentOutOfRangeException('formType', formType, 'Form type must be 1 (request), 2 (task), or 5 (print).');
        const definition = services.AgentContext.GetRequired(services.ContextType).State.WorkflowDefinition;
        if (definition === null)
            return NativeToolExecutionResult.Reject('workflow_initialization_required', 'Workflow definition is not initialized. Call workflow_initialize successfully before workflow_upsert_form; if initialization failed, correct that failure first. Then retry this Form request.');
        if (definition.WorkflowType === 3 && formType === 1)
            return NativeToolExecutionResult.Reject('scheduled_workflow_request_form_not_supported', 'Scheduled Workflows do not have request Forms. Use a task or print Form instead.');
        const child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowFormAgent');
        let normalizedId = id === null || isBuilderWhitespace(id) ? null : trimBuilderWhitespace(id);
        const normalizedName = formName === null || isBuilderWhitespace(formName) ? null : trimBuilderWhitespace(formName);
        if (normalizedId === null) {
            if (normalizedName === null)
                return NativeToolExecutionResult.Reject('workflow_form_name_required', 'Provide formName when creating or resolving a Form without an explicit id.');
            const matches = findNativeWorkflowFormsByName(definition, formType, normalizedName, services);
            if (matches.length > 1)
                return NativeToolExecutionResult.Reject('duplicate_workflow_form_name', nativeWorkflowFormNameConflict(matches));
            if (matches.length === 1)
                normalizedId = matches[0].getProperty('id').getString();
        }
        let initialDefinition = null;
        if (normalizedId !== null) {
            const matches = [];
            for (const raw of nativeListEnumerable(getNativeWorkflowDefinitionBody(definition).PageUrls)) {
                const form = deserializeNativeJson(raw.getRawText(), nativeWorkflowFormDefinitionJsonType, 'context');
                if (form === null)
                    throw new NativeJsonSerializerError('JsonException', 'Workflow Form definition is empty.', null, null, null);
                if (form.Id === normalizedId)
                    matches.push({ Raw: raw, Form: form });
            }
            if (matches.length === 0)
                return NativeToolExecutionResult.Reject('workflow_form_not_found', `Workflow Form '${normalizedId}' was not found.`, { id: normalizedId });
            if (matches.length > 1)
                return NativeToolExecutionResult.Reject('duplicate_workflow_form_id', `Workflow contains multiple Forms with ID '${normalizedId}'.`, { id: normalizedId, count: matches.length });
            const existing = matches[0].Form;
            if (existing.Type !== formType)
                return NativeToolExecutionResult.Reject('workflow_form_type_mismatch', `Workflow Form '${normalizedId}' has type '${existing.Type}', not '${formType}'.`, { id: normalizedId, expectedType: existing.Type, requestedType: formType });
            initialDefinition = matches[0].Raw.clone();
        }
        let typeName;
        switch (formType) {
            case 1:
                typeName = 'request';
                break;
            case 2:
                typeName = 'task';
                break;
            case 5:
                typeName = 'print';
                break;
            default: throw new NativeChildRuntimeError('InvalidOperationException', 'Unsupported workflow Form page type.');
        }
        const title = normalizedId === null ? `Create ${typeName} workflow form` : `Update ${typeName} workflow form`;
        const taskInput = serializeNativeJson({ operation: normalizedId === null ? 'create' : 'patch', id: normalizedId, pageType: formType,
            formName: normalizedId === null ? normalizedName : null, requirements: trimBuilderWhitespace(task) }, taskInputType, nativeAIJsonStorageOptions);
        const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowFormAgent', UserMessage: taskInput,
                DisplayTitle: title, TargetObjectKey: normalizedId, InitialDefinition: initialDefinition })], signal);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: { ExpectedId: normalizedId, ExpectedArtifactType: child.OutputArtifactType }, type: continuationType }, services.ResultSerializer);
    };
}
export async function resumeNativeWorkflowUpsertForm(services, context, signal) {
    const state = deserializeNativeJson(context.ContinuationState.getRawText(), continuationType, 'context');
    if (state === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow Form delegation continuation state is invalid.');
    const children = n(context.ChildResults);
    if (children.length !== 1)
        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow Form delegation must receive exactly one child result.');
    const child = n(children[0]);
    if (!child.IsSuccessful || child.Artifact === null)
        return NativeToolExecutionResult.Reject('workflow_form_agent_failed', child.ErrorMessage ?? 'WorkflowFormAgent did not produce a completed Form.', { childRunId: child.Task.RunId, ErrorCode: child.ErrorCode });
    if (child.Artifact.ArtifactType !== state.ExpectedArtifactType)
        return NativeToolExecutionResult.Reject('unexpected_workflow_form_artifact', 'WorkflowFormAgent returned an unexpected Artifact type.', { childRunId: child.Task.RunId, expected: state.ExpectedArtifactType, actual: child.Artifact.ArtifactType });
    const workflow = services.AgentContext.GetRequired(services.ContextType);
    const listFrame = NativeFormSectionSupport.TryGetListFrame(workflow.Requirements.ContextScope);
    const artifact = new NativeJsonDocument(child.Artifact.Content);
    try {
        const variables = workflow.State.WorkflowDefinition === null ? null : getNativeWorkflowDefinitionBody(workflow.State.WorkflowDefinition).Variables;
        const issues = await validateNativeWorkflowFormBindingsBeforeSave(artifact.rootElement, listFrame, variables, services, services.DataLists, signal);
        if (issues.length > 0)
            return rejectNativeWorkflowFormValidation(issues, 'binding');
        const applied = await services.ArtifactIntegrator.ApplyArtifactAsync(services.AgentContext, child.Artifact, state.ExpectedId, signal);
        return new NativeToolExecutionResult({ applied: true, id: applied.TargetKey, stateChanged: applied.StateChanged });
    }
    finally {
        artifact.dispose();
    }
}
export const nativeWorkflowUpsertFormParameters = [
    { Name: 'task', ClrType: 'System.String', Description: 'Complete business requirements for the workflow Form. If modifying a task or print Form copied from a request Form, do not enumerate or restate read-only controls or preserved behavior; list only the controls that must be made editable and any missing controls to add, including their required, optional, or dynamic rules. Add missing approved controls to this same Form instead of requesting another copy. All other copied controls and native behavior are preserved by default.', Optional: false },
    { Name: 'formType', ClrType: 'System.Int32', Description: "Form role type for both creation and modification: 1 for request, 2 for task, or 5 for print. Matches the Form's top-level type, not its storage pagetype; an existing Form's type must match.", Optional: false },
    { Name: 'id', ClrType: 'System.String', Description: 'Authoritative existing Form ID to modify; omit it when creating a new Form.', Optional: true, DefaultValue: null },
    { Name: 'formName', ClrType: 'System.String', Description: 'Exact display name, required when id is omitted. A unique existing Form of the same type and trimmed name is patched instead of creating a duplicate. Explicit id takes precedence.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeWorkflowUpsertFormTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_upsert_form';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeWorkflowUpsertFormTool.ToolName; }
    get EventDisplayName() { return 'Upsert Workflow Form'; }
    get Description() { return 'Create or modify one request (formType = 1), task (formType = 2), or print (formType = 5) workflow form through WorkflowFormAgent and wait for its durable result. Task and print forms use the same creation and patch contract, distinguished by formType. Include every requested detail in the task, including section descriptions and control placeholders; do not omit details when splitting work across tools. Requires workflow_initialize to have succeeded first; never delegate after failed initialization.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['id', 'formType', 'formName']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowUpsertFormHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowUpsertFormParameters); }
    CreateContinuationHandler(context) { const services = this.bindings.GetExecutionBindings(context); return this.bindings.BindContinuation((resume, signal) => resumeNativeWorkflowUpsertForm(services, resume, signal)); }
}
