import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeTaskStatus } from '../contracts/native-task-models.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { cloneNativeListReminder, normalizeNativeNotificationExpressionPath, applyNativeNotificationExpression, validateNativeListNotifications, NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, serializeNativeJson, deserializeNativeJson, tryNativeListJsonInteger } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState, createNativeListFrame } from './native-list-context.js';
import { NativeNotificationMailSettingContext } from './native-notification-mail-setting-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { updateNativePendingNotificationConditions } from '../core/index.js';
export function createNativeNotificationUpdateHandler(services) {
    return async (notificationId, name = null, sendType = null, receiver = null, ruleSettings = null, from = null, status = null, runAsUser = null, ruleSettingsChanges = null, signal) => {
        const id = services.Numbers.TryParseInt64(notificationId);
        if (id === null || id <= 0n)
            nativeChildArgument('notificationId must be a positive reminder ID.', 'notificationId');
        if (receiver !== null && receiver.valueKind !== 'Object')
            nativeChildArgument('receiver must be a JSON object when supplied.', 'receiver');
        if (ruleSettings !== null && ruleSettings.valueKind !== 'Object')
            nativeChildArgument('ruleSettings must be a JSON object when supplied.', 'ruleSettings');
        if (ruleSettingsChanges !== null && (ruleSettingsChanges.valueKind !== 'Object' || ruleSettings !== null))
            nativeChildArgument('Supply either ruleSettings or a JSON object for ruleSettingsChanges.', 'ruleSettingsChanges');
        if (name !== null && isBuilderWhitespace(name))
            nativeChildArgument('name must not be empty when supplied.', 'name');
        const list = services.AgentContext.GetRequired(services.ContextType), definition = list.State.ListDefinition ?? nativeExecutionStateError('Data List definition is not initialized.');
        nativeChildNotNull(definition.Notifications, 'source');
        let existing = null;
        for (const item of definition.Notifications)
            if ((item ?? nullReference()).ID === id) {
                if (existing !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                existing = item;
            }
        const selected = existing ?? nativeExecutionStateError('notificationId must identify an existing reminder.');
        const trigger = selected.CategoryID !== null && selected.CategoryID > 1n;
        if (trigger && receiver !== null)
            return NativeToolExecutionResult.Reject('workflow_trigger_receiver_immutable', 'Workflow-trigger reminders do not have a Receiver.');
        if (trigger && sendType !== null && sendType !== 16)
            return NativeToolExecutionResult.Reject('workflow_trigger_send_type_immutable', 'Workflow-trigger reminders always use SendType 16.');
        if (runAsUser !== null && (!trigger || (runAsUser !== 'CreatedBy' && runAsUser !== 'ModifiedBy'
            && !definition.Fields?.some(field => field?.Type === 'identity-picker' && field.InternalName === runAsUser))))
            return NativeToolExecutionResult.Reject('workflow_trigger_run_as_invalid', 'Use CreatedBy, ModifiedBy or the exact InternalName of a List identity-picker field.');
        const updated = cloneNativeListReminder(selected);
        if (updated === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Reminder definition is invalid.');
        if (name !== null)
            updated.Title = trimBuilderWhitespace(name);
        if (sendType !== null)
            updated.SendType = sendType;
        if (receiver !== null)
            updated.Receiver = receiver.clone();
        if (!trigger && from !== null)
            updated.From = trimBuilderWhitespace(from);
        if (status !== null)
            updated.Status = status;
        if (ruleSettings !== null || ruleSettingsChanges !== null || runAsUser !== null) {
            const root = NativeJsonDomNode.parse(selected.Rules.getRawText(), undefined, {}, services.HashContext)?.asObject();
            if (root == null)
                throw new NativeChildRuntimeError('InvalidDataException', 'Reminder Rules must be an object.');
            if (ruleSettings !== null)
                root.set('Rules', NativeJsonDomNode.parse(ruleSettings.getRawText(), undefined, {}, services.HashContext));
            if (ruleSettingsChanges !== null) {
                const existingSettings = root.get('Rules');
                const settings = existingSettings?.asObject() ?? new NativeJsonDomObject(undefined, undefined, services.HashContext);
                for (const { name: property, value } of ruleSettingsChanges.enumerateObject())
                    settings.set(property, NativeJsonDomNode.parse(value.getRawText(), undefined, {}, services.HashContext));
                if (existingSettings === null)
                    root.set('Rules', settings);
            }
            if (runAsUser !== null)
                root.set('RunAsUser', NativeJsonDomValue.create(runAsUser, nativeJsonDomTypes.string, undefined, services.HashContext));
            updated.Rules = services.SerializeDefaultNodeToElement(root);
        }
        const next = { ...definition, Notifications: definition.Notifications.map(item => (item ?? nullReference()).ID === id ? updated : item) };
        try {
            nativeChildNotNull(next.ListFlowMappings, 'source');
            if (list.State.PendingListWorkflows === null)
                nullReference();
            validateNativeListNotifications(next.Notifications, [...next.ListFlowMappings, ...[...list.State.PendingListWorkflows.values()].map(item => (item ?? nullReference()).Mapping)], services.DefinitionGlobalization);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIExecutionStateException')
                return NativeToolExecutionResult.Reject('datalist_notification_invalid', error.message);
            throw error;
        }
        if (!trigger) {
            const senderError = await services.MailSettings.ValidateChangeAsync(updated.From, selected.From, signal);
            if (senderError !== null)
                return senderError;
        }
        await services.AgentContext.UpdateStateAsync(services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: next }), signal);
        return NativeToolExecutionResult.Ok({ updated: true, notificationId: String(id) });
    };
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const description = (Name, ClrType, Description, Optional) => ({ Name, ClrType, Description, Optional, ...(Optional && Name !== 'cancellationToken' ? { DefaultValue: null } : {}) });
export const nativeNotificationUpdateParameters = [
    description('notificationId', 'System.String', 'Trusted existing reminder ID.', false),
    description('name', 'System.String', 'Optional replacement reminder name.', true),
    description('sendType', 'System.Nullable<System.Int32>', 'Optional replacement delivery channel. Workflow triggers always retain SendType 16.', true),
    description('receiver', 'System.Nullable<System.Text.Json.JsonElement>', 'Optional complete replacement Receiver object for a normal reminder.', true),
    description('ruleSettings', 'System.Nullable<System.Text.Json.JsonElement>', 'Optional complete replacement for Rules.Rules. Use ruleSettingsChanges for a partial edit.', true),
    description('from', 'System.String', 'Optional sender: empty for the default, 0 for the system default, or the exact MailSetting ID confirmed by get_mail_settings in this execution chain. Omit to preserve the existing sender; never pass a name or Connection ID.', true),
    description('status', 'System.Nullable<System.Int32>', 'Optional replacement status: 0 disabled or 1 enabled.', true),
    description('runAsUser', 'System.String', 'Workflow triggers only: CreatedBy, ModifiedBy, or the exact InternalName of an identity-picker field in this List.', true),
    description('ruleSettingsChanges', 'System.Nullable<System.Text.Json.JsonElement>', 'Optional changes to top-level properties in Rules.Rules. Omitted settings are preserved.', true),
    description('cancellationToken', 'System.Threading.CancellationToken', null, true),
];
export class NativeListUpdateNotificationTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_update_notification';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListUpdateNotificationTool.ToolName; }
    get EventDisplayName() { return 'Update Data List Reminder'; }
    get Description() { return 'Update exactly one existing Data List reminder identified by notificationId. Preserves every omitted property. ID, trigger Type, and workflow CategoryID are immutable; use add_condition for item-trigger conditions and list_notification_delegate_expression for Subject or Content.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['notificationId', 'name']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeNotificationUpdateHandler(this.bindings.GetExecutionServices(context)), nativeNotificationUpdateParameters); }
}
function rejectUnsupportedTriggerMailPath(notification, path) {
    return notification.CategoryID !== null && notification.CategoryID > 1n && (path === 'subject' || path === 'content')
        ? NativeToolExecutionResult.Reject('workflow_trigger_mail_expression_unsupported', 'Subject and Content expressions apply only to normal reminders.') : null;
}
const continuationType = { kind: 'object', name: 'System.Object', members: [
        { name: 'id', type: { kind: 'int64' } }, { name: 'path', type: { kind: 'string' } }, { name: 'mode', type: { kind: 'string' } },
    ] };
const intentType = { kind: 'object', name: 'System.Object', members: ['expressionMode', 'requirement'].map(name => ({ name, type: { kind: 'string' } })) };
export function createNativeNotificationDelegateHandler(services) {
    return async (notificationId, path, task, signal) => {
        const list = services.AgentContext.GetRequired(services.ContextType), definition = list.State.ListDefinition;
        if (definition === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Data List definition is not initialized.');
        const id = services.Numbers.TryParseInt64(notificationId);
        if (id === null)
            return NativeToolExecutionResult.Reject('notification_not_found', 'notificationId must identify an existing reminder.');
        nativeChildNotNull(definition.Notifications, 'source');
        const notification = definition.Notifications.find(item => (item ?? nullReference()).ID === id);
        if (!notification)
            return NativeToolExecutionResult.Reject('notification_not_found', 'notificationId must identify an existing reminder.');
        const normalizedPath = normalizeNativeNotificationExpressionPath(path), mode = normalizedPath === 'content' ? 'email' : 'flow', targetKind = mode === 'email' ? 'isEmailExpr email body' : 'isFlowExpr';
        const unsupported = rejectUnsupportedTriggerMailPath(notification, normalizedPath);
        if (unsupported !== null)
            return unsupported;
        const child = services.ChildFactory.AgentRegistry.GetRequired('WorkflowExpressionAgent');
        if (task === null)
            nullReference();
        const sequence = await createNativeChildAgentSequence(services.ChildFactory, [nativeChildAgentRequest({ AgentType: 'WorkflowExpressionAgent', DisplayTitle: child.Name,
                TargetObjectKey: `${id}:${normalizedPath}`, UserMessage: serializeNativeJson({ expressionMode: mode, requirement: `Target path '${normalizedPath}' is ${targetKind}. ${trimBuilderWhitespace(task)}` }, intentType, 'default'),
                AdditionalContextFrames: [createNativeListFrame(definition)] })], signal);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, { value: { id, path: normalizedPath, mode }, type: continuationType }, services.ResultSerializer);
    };
}
export function createNativeNotificationDelegateContinuation(services) {
    return async (resume, signal) => {
        nativeChildNotNull(resume.ChildResults, 'source');
        if (resume.ChildResults.length !== 1)
            throw new NativeChildRuntimeError('InvalidOperationException', resume.ChildResults.length === 0 ? 'Sequence contains no elements' : 'Sequence contains more than one element');
        const child = resume.ChildResults[0] ?? nullReference();
        if (child.Status !== NativeTaskStatus.Completed || child.Artifact === null)
            return NativeToolExecutionResult.Reject('notification_expression_agent_failed', child.ErrorMessage ?? 'Expression editor did not return an artifact.');
        if (child.Artifact.ArtifactType !== 'workflow-expression-html')
            return NativeToolExecutionResult.Reject('notification_expression_artifact_invalid', 'Expression editor returned an unexpected artifact.');
        const idValue = resume.ContinuationState.getProperty('id'), id = tryNativeListJsonInteger(idValue, 'System.Int64');
        if (id === null)
            throw new NativeChildRuntimeError('FormatException', 'One of the identified items was in an invalid format.');
        const path = resume.ContinuationState.getProperty('path').getString(), list = services.AgentContext.GetRequired(services.ContextType), definition = list.State.ListDefinition;
        if (definition === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Data List definition is missing.');
        nativeChildNotNull(definition.Notifications, 'source');
        let notification = null;
        for (const item of definition.Notifications)
            if ((item ?? nullReference()).ID === id) {
                if (notification !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                notification = item;
            }
        if (notification === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
        const unsupported = rejectUnsupportedTriggerMailPath(notification, path);
        if (unsupported !== null)
            return unsupported;
        const html = deserializeNativeJson(child.Artifact.Content, { kind: 'string' }, 'default');
        if (html === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Expression editor returned an empty HTML artifact.');
        const updated = applyNativeNotificationExpression(notification, path, html, services, services.HashContext, services.RegexServices, services.RegexTimeoutMilliseconds);
        const next = { ...definition, Notifications: definition.Notifications.map(item => (item ?? nullReference()).ID === id ? updated : item) };
        validateNativeListNotifications(next.Notifications, next.ListFlowMappings, services.DefinitionGlobalization);
        await services.AgentContext.UpdateStateAsync(services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: next,
            PendingNotificationConditions: current.State.PendingNotificationConditions.includes(id)
                ? updateNativePendingNotificationConditions(current.State.PendingNotificationConditions, updated) : current.State.PendingNotificationConditions }), signal);
        return NativeToolExecutionResult.Ok({ delegated: true, applied: true, notificationId: id, path });
    };
}
export const nativeNotificationDelegateParameters = [
    description('notificationId', 'System.String', null, false), description('path', 'System.String', null, false),
    description('task', 'System.String', 'One precise expression-editor requirement.', false), description('cancellationToken', 'System.Threading.CancellationToken', null, true),
];
export class NativeListNotificationDelegateExpressionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_notification_delegate_expression';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListNotificationDelegateExpressionTool.ToolName; }
    get EventDisplayName() { return 'Delegate Data List Reminder Expression'; }
    get Description() { return 'Generate one Data List reminder isFlowExpr or isEmailExpr through WorkflowExpressionAgent. Supported paths are subject, content, and rules.conditions.data[N].left/right, including nested .conditions[N] rows.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false,"required":["notificationId","path","task"],"properties":{"notificationId":{"type":"string"},"path":{"type":"string"},"task":{"type":"string","minLength":1}}}'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['notificationId']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeNotificationDelegateHandler(this.bindings.GetExecutionServices(context)), nativeNotificationDelegateParameters); }
    CreateContinuationHandler(context) { return this.bindings.BindContinuation(createNativeNotificationDelegateContinuation(this.bindings.GetExecutionServices(context))); }
}
