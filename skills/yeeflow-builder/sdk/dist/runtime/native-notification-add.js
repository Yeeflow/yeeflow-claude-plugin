import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes, NativeJsonSerializerError, resolveNativeNotificationCreationRequest, parseNativeNotificationCategoryId, normalizeNativeNotificationCreationRules, normalizeNativeNotificationCreationReceiver, createNativeNotificationTitle, findNativeNotificationWorkflowTrigger, cloneNativeNotificationCreationObject, readNativeNotificationCreationInt, readNativeNotificationCreationString, validateNativeListNotifications } from '../core/index.js';
import { NativeListAgentState } from './native-list-context.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
const emptyReceiver = new NativeJsonElement('{"Identities":[],"ListDefs":[]}');
const nullReference = () => { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); };
const isArgument = (error) => (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
    && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType);
const isBatchException = (error) => isArgument(error) || (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
    && ['InvalidOperationException', 'ObjectDisposedException'].includes(error.exceptionType);
function makeReminder(request, id, title, rules, receiver) {
    const workflow = request.CategoryId !== null && request.CategoryId > 1n;
    return { AdditionalProperties: new Map(), ID: id, SendType: workflow ? 16 : request.SendType ?? 1, Type: request.Type ?? 1, CategoryID: workflow ? request.CategoryId : null,
        From: workflow ? '' : request.From === null ? '' : trimBuilderWhitespace(request.From), Subject: workflow ? '' : request.Subject ?? '', Content: workflow ? '' : request.Content ?? '',
        Rules: rules, Receiver: receiver, Status: request.Status ?? (workflow ? 1 : 0), Title: title };
}
/** Complete original single/native/batch/compact creation paths, with real IDs, owner and sender query evidence. */
export class NativeListAddNotificationHandler {
    services;
    constructor(services) {
        this.services = services;
    }
    async ExecuteAsync(rules = null, receiver = null, name = null, sendType = null, type = null, from = null, subject = null, content = null, status = null, categoryId = null, notification = null, notifications = null, reminders = null, signal) {
        const args = { Rules: rules, Receiver: receiver, Name: name, SendType: sendType, Type: type, From: from, Subject: subject, Content: content, Status: status };
        if (reminders !== null)
            return this.CreateFastPathAsync(reminders, args, categoryId, notification, notifications, signal);
        if (notifications !== null)
            return this.CreateBatchAsync(notifications, args, categoryId, notification, signal);
        let parsedCategory;
        try {
            parsedCategory = parseNativeNotificationCategoryId(categoryId, 'categoryId', this.services.DefinitionGlobalization);
        }
        catch (error) {
            if (isArgument(error))
                return NativeToolExecutionResult.Reject('notification_category_id_invalid', error.message);
            throw error;
        }
        const request = resolveNativeNotificationCreationRequest(notification, { ...args, CategoryId: parsedCategory }, this.services.DefinitionGlobalization);
        const context = this.services.AgentContext.GetRequired(this.services.ContextType), definition = context.State.ListDefinition ?? nativeExecutionStateError('Data List definition must be initialized or loaded before adding a reminder.');
        if (request.CategoryId !== null && request.CategoryId <= 1n)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "categoryId must be greater than 1 when supplied. (Parameter 'categoryId')", null, 'categoryId');
        const workflow = request.CategoryId !== null && request.CategoryId > 1n, title = isBuilderWhitespace(request.Name ?? '') ? createNativeNotificationTitle(request.Type ?? 1) : trimBuilderWhitespace(request.Name);
        let completed = null;
        if (context.IsCreateContinuation) {
            nativeChildNotNull(definition.Notifications, 'source');
            completed = definition.Notifications.find(value => {
                const item = value ?? nullReference();
                return item.Type === (request.Type ?? 1)
                    && (workflow ? item.CategoryID === request.CategoryId : item.CategoryID === null || item.CategoryID === 0n)
                    && ordinalIgnoreCaseKey(item.Title ?? '') === ordinalIgnoreCaseKey(title);
            }) ?? null;
        }
        if (completed !== null)
            return NativeToolExecutionResult.Ok({ added: false, skipped: true, id: String(completed.ID), Title: completed.Title, Type: completed.Type, Status: completed.Status, reason: 'completed_notification_in_create_continuation' });
        if (!workflow && request.Receiver?.valueKind !== 'Object')
            nativeChildArgument('receiver must be a JSON object for a normal reminder.', 'receiver');
        if (request.Receiver !== null && request.Receiver.valueKind !== 'Object')
            nativeChildArgument('receiver must be a JSON object when supplied.', 'receiver');
        const normalizedReceiver = workflow ? emptyReceiver.clone() : normalizeNativeNotificationCreationReceiver(request.Receiver, context.Requirements.ContextScope, this.services);
        let normalizedRules;
        try {
            normalizedRules = normalizeNativeNotificationCreationRules(request.Rules, workflow, request.Type ?? 1, this.services);
        }
        catch (error) {
            if (isArgument(error))
                return NativeToolExecutionResult.Reject(error instanceof NativeChildRuntimeError && error.parameterName === 'conditions' ? 'notification_conditions_must_use_add_condition' : 'notification_rules_invalid', error.message);
            throw error;
        }
        const existing = findNativeNotificationWorkflowTrigger(definition.Notifications, request.CategoryId, request.Type ?? 1, title, normalizedRules, this.services.HashContext);
        if (existing !== null)
            return NativeToolExecutionResult.Ok({ added: false, reused: true, id: String(existing.ID), Title: existing.Title, Type: existing.Type, Status: existing.Status });
        const added = makeReminder(request, this.services.IdGenerator.NextId(), title, normalizedRules, normalizedReceiver);
        nativeChildNotNull(definition.Notifications, 'source');
        const all = [...definition.Notifications, added];
        try {
            this.Validate(all, definition, context.State.PendingListWorkflows);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIExecutionStateException')
                return NativeToolExecutionResult.Reject('datalist_notification_invalid', error.message, { type: added.Type });
            throw error;
        }
        const senderError = await this.services.MailSettings.ValidateChangeAsync(added.From, null, signal);
        if (senderError !== null)
            return senderError;
        await this.services.AgentContext.UpdateStateAsync(this.services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...definition, Notifications: all } }), signal);
        return NativeToolExecutionResult.Ok({ added: true, id: String(added.ID), Title: added.Title, Type: added.Type, Status: added.Status });
    }
    Validate(notifications, definition, pending) {
        nativeChildNotNull(definition.ListFlowMappings, 'source');
        if (pending === null)
            nullReference();
        validateNativeListNotifications(notifications, [...definition.ListFlowMappings, ...[...pending.values()].map(item => (item ?? nullReference()).Mapping)], this.services.DefinitionGlobalization);
    }
    async CreateFastPathAsync(plans, args, categoryId, notification, notifications, signal) {
        if (Object.values(args).some(value => value !== null) || categoryId !== null || notification !== null || notifications !== null)
            return NativeToolExecutionResult.Reject('notification_fast_path_contract_mixed', 'reminders cannot be combined with native notification contracts or legacy parameters.');
        if (plans.valueKind !== 'Array' || plans.getArrayLength() === 0)
            return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'reminders must be a non-empty array.');
        const native = new NativeJsonDomArray([], undefined, this.services.HashContext), scalar = (value, kind) => NativeJsonDomValue.create(value, nativeJsonDomTypes[kind], undefined, this.services.HashContext);
        for (const plan of plans.enumerateArray()) {
            if (plan.valueKind !== 'Object')
                return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'Every reminder spec must be an object.');
            const category = plan.tryGetProperty('categoryId');
            let mapping = 0n;
            if (category !== undefined) {
                const parsed = category.valueKind === 'String' ? this.services.DefinitionGlobalization.TryParseInvariantInt64NumberStylesNone(category.getString()) : null;
                if (parsed === null || parsed <= 1n)
                    return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'categoryId must be a valid reserved mapping ID greater than 1.');
                mapping = parsed;
            }
            const workflow = category !== undefined, type = readNativeNotificationCreationInt(plan, 'type') ?? 1;
            if (type < 1 || type > 5)
                return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'Reminder type must be from 1 to 5.');
            const supplied = plan.tryGetProperty('ruleSettings');
            if (supplied !== undefined && supplied.valueKind !== 'Object')
                return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'ruleSettings must be an object when supplied.');
            const item = new NativeJsonDomObject(undefined, undefined, this.services.HashContext), rules = new NativeJsonDomObject(undefined, undefined, this.services.HashContext), conditions = new NativeJsonDomObject(undefined, undefined, this.services.HashContext);
            item.add('Title', scalar(readNativeNotificationCreationString(plan, 'title') ?? readNativeNotificationCreationString(plan, 'name') ?? createNativeNotificationTitle(type), 'string'));
            item.add('Type', scalar(type, 'int32'));
            rules.add('Rules', cloneNativeNotificationCreationObject(plan, 'ruleSettings', this.services.HashContext));
            conditions.add('Type', scalar(1, 'int32'));
            conditions.add('Data', scalar('', 'string'));
            rules.add('Conditions', conditions);
            item.add('Rules', rules);
            if (workflow) {
                if (![1, 3, 4].includes(type))
                    return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'Workflow triggers support only reminder Types 1, 3, and 4.');
                item.add('CategoryID', scalar(mapping, 'int64'));
            }
            else {
                if (isBuilderWhitespace(readNativeNotificationCreationString(plan, 'subject') ?? '') || isBuilderWhitespace(readNativeNotificationCreationString(plan, 'content') ?? ''))
                    return NativeToolExecutionResult.Reject('notification_fast_path_invalid', 'Normal reminders require generated subject and content.');
                item.add('Receiver', cloneNativeNotificationCreationObject(plan, 'receiver', this.services.HashContext));
                item.add('Subject', scalar(readNativeNotificationCreationString(plan, 'subject') ?? '', 'string'));
                item.add('Content', scalar(readNativeNotificationCreationString(plan, 'content') ?? '', 'string'));
                for (const [property, target] of [['sendType', 'SendType'], ['from', 'From']]) {
                    const value = plan.tryGetProperty(property);
                    if (value !== undefined)
                        item.add(target, NativeJsonDomNode.parse(value.getRawText(), undefined, {}, this.services.HashContext));
                }
            }
            const status = plan.tryGetProperty('status');
            if (status !== undefined)
                item.add('Status', NativeJsonDomNode.parse(status.getRawText(), undefined, {}, this.services.HashContext));
            native.add(item);
        }
        return this.CreateBatchAsync(this.services.SerializeDefaultNodeToElement(native), args, null, null, signal);
    }
    async CreateBatchAsync(batch, args, categoryId, notification, signal) {
        if (Object.values(args).some(value => value !== null) || categoryId !== null || notification !== null)
            return NativeToolExecutionResult.Reject('notification_batch_contract_mixed', 'notifications cannot be combined with notification or legacy flat parameters.');
        if (batch.valueKind !== 'Array' || batch.getArrayLength() === 0)
            return NativeToolExecutionResult.Reject('notification_batch_invalid', 'notifications must be a non-empty array.');
        const context = this.services.AgentContext.GetRequired(this.services.ContextType), definition = context.State.ListDefinition ?? nativeExecutionStateError('Data List definition must be initialized or loaded before adding a reminder.');
        const created = [], results = [];
        let workflowBatch = null;
        for (const item of batch.enumerateArray()) {
            if (item.valueKind !== 'Object')
                return NativeToolExecutionResult.Reject('notification_batch_invalid', 'Every notifications item must be an object.');
            try {
                const request = resolveNativeNotificationCreationRequest(item, { ...args, CategoryId: null }, this.services.DefinitionGlobalization), workflow = request.CategoryId !== null && request.CategoryId > 1n;
                if (workflowBatch !== null && workflowBatch !== workflow)
                    nativeChildArgument('A notification batch must contain either normal reminders or workflow triggers, not both.');
                workflowBatch = workflow;
                if (request.CategoryId !== null && request.CategoryId <= 1n)
                    nativeChildArgument('categoryId must be greater than 1 when supplied.');
                if (!workflow && request.Receiver === null)
                    nativeChildArgument('Receiver is required for a normal reminder.');
                const rules = normalizeNativeNotificationCreationRules(request.Rules, workflow, request.Type ?? 1, this.services), receiver = workflow ? emptyReceiver.clone() : normalizeNativeNotificationCreationReceiver(request.Receiver, context.Requirements.ContextScope, this.services), title = isBuilderWhitespace(request.Name ?? '') ? createNativeNotificationTitle(request.Type ?? 1) : trimBuilderWhitespace(request.Name);
                nativeChildNotNull(definition.Notifications, 'first');
                const existing = findNativeNotificationWorkflowTrigger([...definition.Notifications, ...created], request.CategoryId, request.Type ?? 1, title, rules, this.services.HashContext);
                if (existing !== null) {
                    results.push(existing);
                    continue;
                }
                const added = makeReminder(request, this.services.IdGenerator.NextId(), title, rules, receiver);
                created.push(added);
                results.push(added);
            }
            catch (error) {
                if (isBatchException(error))
                    return NativeToolExecutionResult.Reject('notification_batch_invalid', error.message);
                throw error;
            }
        }
        nativeChildNotNull(definition.Notifications, 'source');
        const all = [...definition.Notifications, ...created];
        try {
            this.Validate(all, definition, context.State.PendingListWorkflows);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIExecutionStateException')
                return NativeToolExecutionResult.Reject('datalist_notification_invalid', error.message);
            throw error;
        }
        for (const item of created) {
            const error = await this.services.MailSettings.ValidateChangeAsync(item.From, null, signal);
            if (error !== null)
                return error;
        }
        if (created.length > 0)
            await this.services.AgentContext.UpdateStateAsync(this.services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...definition, Notifications: all } }), signal);
        return NativeToolExecutionResult.Ok({ added: created.length, reused: results.length - created.length, notifications: results.map(item => ({ id: String(item.ID), Title: item.Title, Type: item.Type, Status: item.Status, CategoryID: item.CategoryID })) });
    }
}
const parameter = (Name, ClrType, Description) => ({ Name, ClrType, Description, Optional: true, ...(Name !== 'cancellationToken' ? { DefaultValue: null } : {}) });
export const nativeNotificationAddParameters = [
    parameter('rules', 'System.Nullable<System.Text.Json.JsonElement>', 'Legacy Rules: use Rules.Rules and Rules.Conditions; condition rows belong to add_condition.'),
    parameter('receiver', 'System.Nullable<System.Text.Json.JsonElement>', 'Legacy normal-reminder Receiver. Type 2 requires explicit Identities and empty ListDefs; omit for workflow triggers.'),
    parameter('name', 'System.String', 'Legacy reminder title.'), parameter('sendType', 'System.Nullable<System.Int32>', 'Legacy delivery channel.'), parameter('type', 'System.Nullable<System.Int32>', 'Legacy trigger type.'),
    parameter('from', 'System.String', 'Legacy sender: empty/default, 0/system default, or an exact MailSetting ID confirmed through get_mail_settings in this execution chain.'),
    parameter('subject', 'System.String', 'Legacy subject expression HTML.'), parameter('content', 'System.String', 'Legacy email expression HTML.'), parameter('status', 'System.Nullable<System.Int32>', 'Legacy status: 0 disabled, 1 enabled.'),
    parameter('categoryId', 'System.String', 'Reserved workflow mapping ID as the exact decimal string returned by list_add_workflow_mapping; omit for normal reminders.'),
    parameter('notification', 'System.Nullable<System.Text.Json.JsonElement>', 'Preferred native reminder object. Omit ID; do not combine with legacy parameters.'),
    parameter('notifications', 'System.Nullable<System.Text.Json.JsonElement>', 'Complete native reminder objects to create atomically. Omit IDs; each item may be a normal reminder or workflow trigger.'),
    parameter('reminders', 'System.Nullable<System.Text.Json.JsonElement>', 'Compact reminder specs: title/name (optional), type (defaults to 1), subject and content (required for normal reminders), receiver (required for normal reminders), categoryId (reserved workflow mapping ID as a decimal string; omit for normal reminders), and ruleSettings (only the type-specific settings object, not the outer Rules wrapper). The tool generates IDs, default title, Conditions, RunAsUser, and fixed delivery/status properties.'),
    parameter('cancellationToken', 'System.Threading.CancellationToken', null),
];
export class NativeListAddNotificationTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_add_notification';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListAddNotificationTool.ToolName; }
    get EventDisplayName() { return 'Add Data List Reminder'; }
    get Description() { return 'Fast-create one or more Data List reminders from compact reminder specs. The tool builds native structure, IDs, and fixed defaults. Replaying the same workflow trigger title, mapping, type and rule settings returns its existing ID and preserves configured conditions.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['name']); }
    CreateHandler(context) {
        const handler = new NativeListAddNotificationHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((...args) => handler.ExecuteAsync(...args), nativeNotificationAddParameters);
    }
}
