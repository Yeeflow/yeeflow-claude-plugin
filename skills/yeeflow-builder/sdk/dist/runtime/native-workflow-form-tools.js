// Complete WorkflowCopyFormTool.cs and WorkflowDeleteFormTool.cs, composed with the one Workflow Context and SDK.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { getRequiredNativeWorkflowDefinition, getNativeWorkflowDefinitionBody, findNativeWorkflowFormsByName, nativeWorkflowFormNameConflict, copyNativeWorkflowFormWithNewId, findNativeWorkflowFormReferences, NativeWorkflowDefinitionValue } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired, nativeExecutionStateError } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function pageUrls(definition) {
    const values = getNativeWorkflowDefinitionBody(definition).PageUrls;
    nativeChildNotNull(values, 'source');
    return values;
}
export function createNativeWorkflowCopyFormHandler(services) {
    return async (sourceFormId, formName, formType = 2, signal) => {
        nativeChildRequired(sourceFormId, 'sourceFormId');
        nativeChildRequired(formName, 'formName');
        if (formType !== 2 && formType !== 5)
            return NativeToolExecutionResult.Reject('workflow_form_type_not_supported', 'Copied Form type must be 2 (task) or 5 (print).');
        const formTypeName = formType === 5 ? 'Print Form' : 'Task Form', sourceId = trimBuilderWhitespace(sourceFormId), normalizedName = trimBuilderWhitespace(formName);
        const current = services.AgentContext.GetRequired(services.ContextType), definition = getRequiredNativeWorkflowDefinition(current.State.WorkflowDefinition);
        const existing = findNativeWorkflowFormsByName(definition, formType, normalizedName, services);
        if (existing.length > 1)
            return NativeToolExecutionResult.Reject('duplicate_workflow_form_name', nativeWorkflowFormNameConflict(existing));
        if (existing.length === 1)
            return new NativeToolExecutionResult({ copied: false, reused: true, id: existing[0].getProperty('id').getString(), formName: normalizedName, pageType: formType,
                message: `Reused the existing ${formTypeName} unchanged. Patch this ID to add missing controls or change editable rules.` });
        const matches = pageUrls(definition).filter(form => form.getProperty('id').getString() === sourceId);
        if (matches.length === 0)
            return NativeToolExecutionResult.Reject('workflow_form_not_found', `Workflow Form '${sourceId}' was not found.`, { sourceFormId: sourceId });
        if (matches.length > 1)
            nativeExecutionStateError(`Workflow definition contains duplicate Form ID '${sourceId}'.`);
        const isRequestForm = services.Json.GetInt32(matches[0].getProperty('type')) === 1, copied = copyNativeWorkflowFormWithNewId(matches[0], normalizedName, formType, isRequestForm, services);
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => {
            const latest = getRequiredNativeWorkflowDefinition(context.State.WorkflowDefinition), body = getNativeWorkflowDefinitionBody(latest);
            if (body.PageUrls === null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return context.State.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ...latest.Members, DefinitionJson: { ...body, PageUrls: [...body.PageUrls, copied] } }));
        }, signal);
        return new NativeToolExecutionResult({ message: isRequestForm
                ? `Successfully copied the Request Form into a ${formTypeName}. All input controls have been set to read-only, and the Request Form onSubmit binding was not inherited.`
                : `Successfully copied the Form into a ${formTypeName}.`, copied: true, sourceFormId: sourceId, formName: normalizedName, id: copied.getProperty('id').getString(),
            pageType: services.Json.GetInt32(copied.getProperty('formdef').getProperty('pagetype')) });
    };
}
export function createNativeWorkflowDeleteFormHandler(services) {
    return async (id, signal) => {
        nativeChildRequired(id, 'id');
        const normalizedId = trimBuilderWhitespace(id), current = services.AgentContext.GetRequired(services.ContextType);
        const definition = current.State.WorkflowDefinition ?? nativeExecutionStateError('Workflow definition must be initialized before deleting a Form.');
        const matches = pageUrls(definition).filter(form => form.getProperty('id').getString() === normalizedId);
        if (matches.length === 0)
            return NativeToolExecutionResult.Reject('workflow_form_not_found', `Workflow Form '${normalizedId}' was not found.`, { id: normalizedId });
        if (matches.length > 1)
            nativeExecutionStateError(`Workflow definition contains duplicate Form ID '${normalizedId}'.`);
        const references = [];
        for (const path of findNativeWorkflowFormReferences(definition, normalizedId)) {
            references.push(path);
            if (references.length === 20)
                break;
        }
        if (references.length > 0)
            return NativeToolExecutionResult.Reject('workflow_form_in_use', `Workflow Form '${normalizedId}' is still referenced and cannot be deleted.`, { id: normalizedId, references });
        const remaining = pageUrls(definition).filter(form => form.getProperty('id').getString() !== normalizedId), body = getNativeWorkflowDefinitionBody(definition);
        await services.AgentContext.UpdateStateAsync(services.ContextType, context => context.State.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ...definition.Members, DefinitionJson: { ...body, PageUrls: remaining } })), signal);
        return new NativeToolExecutionResult({ deleted: true, id: normalizedId, remainingFormCount: remaining.length });
    };
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeWorkflowCopyFormParameters = [
    { Name: 'sourceFormId', ClrType: 'System.String', Description: 'Authoritative ID of the existing Workflow Form to copy.', Optional: false },
    { Name: 'formName', ClrType: 'System.String', Description: 'Display name for the copied task or print Form.', Optional: false },
    { Name: 'formType', ClrType: 'System.Int32', Description: "Target Form role type: 2 for task (default), or 5 for print. Sets the copied Form's top-level type and formdef.pagetype; the source storage pagetype is preserved.", Optional: true, DefaultValue: 2 }, cancellation,
];
export const nativeWorkflowDeleteFormParameters = [{ Name: 'id', ClrType: 'System.String', Description: 'Authoritative ID of the existing workflow Form to delete.', Optional: false }, cancellation];
export class NativeWorkflowCopyFormTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_copy_form';
    policy;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeWorkflowCopyFormTool.ToolName; }
    get EventDisplayName() { return 'Copy Workflow Form'; }
    get Description() { return "Copy an existing Workflow Form into a task (formType = 2) or print (formType = 5) Form; request Form controls become read-only and its form-level onSubmit binding is not inherited. Reuse a unique Form of the requested type with the same trimmed display name without changing its controls. Pass the returned ID to workflow_upsert_form for additional changes."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Policy() { return this.policy; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['sourceFormId', 'formName', 'formType']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowCopyFormHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowCopyFormParameters); }
}
export class NativeWorkflowDeleteFormTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_delete_form';
    policy;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeWorkflowDeleteFormTool.ToolName; }
    get EventDisplayName() { return 'Delete Workflow Form'; }
    get Description() { return 'Delete one existing workflow Form after checking that no other Form or workflow node still references its ID.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Policy() { return this.policy; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['id']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeWorkflowDeleteFormHandler(this.bindings.GetExecutionBindings(context)), nativeWorkflowDeleteFormParameters); }
}
