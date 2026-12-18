import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonSerializerError, evaluateNativeNotificationMailSettingsResponse, readNativeNotificationMailSettingsResult } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildNotNull } from './native-child-errors.js';
/** Complete original NotificationMailSettingContext, without a projected checkpoint or task record. */
export class NativeNotificationMailSettingContext {
    services;
    constructor(services) {
        this.services = services;
    }
    async ValidateChangeAsync(sender, previous, signal) {
        if (sender === '' || sender === '0' || sender === previous)
            return null;
        const store = this.services.ExecutionStore;
        if (store !== null) {
            let task = this.services.Task;
            const visited = new Set();
            while (task !== null && !visited.has(task.RunId)) {
                visited.add(task.RunId);
                if (task.TenantId !== this.services.Task.TenantId || task.PlanId !== this.services.Task.PlanId
                    || task.ChatId !== this.services.Task.ChatId || task.RunAsUserId !== this.services.Task.RunAsUserId)
                    break;
                const checkpoint = await this.services.Operations.GetCheckpointAsync(store, task.TenantId, task.RunId, signal);
                if (checkpoint !== null) {
                    const verified = this.Verified(checkpoint, sender);
                    if (verified !== null)
                        return verified ? null : this.Unverified();
                }
                task = task.ParentRunId === null ? null : await store.GetTaskAsync(task.TenantId, task.ParentRunId, signal);
            }
        }
        return this.Unverified();
    }
    Unverified() {
        return NativeToolExecutionResult.Reject('notification_sender_unverified', 'Resolve the custom sender with the authorized get_mail_settings query before changing From. '
            + 'Use get_tool_schema and execute_tool; require a successful enabled MailSetting result with the exact ID. '
            + 'Do not substitute a name, Connection ID, or default sender.');
    }
    Verified(checkpoint, sender) {
        const operations = this.services.Operations;
        nativeChildNotNull(checkpoint.Messages, 'source');
        // Lookup allows null keys and keeps all duplicate calls, as the original ToLookup does.
        const calls = new Map();
        for (const message of checkpoint.Messages)
            for (const content of operations.Contents(message))
                if (operations.IsCall(content)) {
                    const key = operations.CallId(content), prior = calls.get(key) ?? [];
                    prior.push(content);
                    calls.set(key, prior);
                }
        const results = checkpoint.Messages.flatMap(message => [...operations.Contents(message)].filter(content => operations.IsResult(content)));
        for (const result of results.reverse()) {
            const call = calls.get(operations.ResultCallId(result))?.at(-1);
            if (call === undefined)
                continue;
            const argumentsObject = operations.CallArguments(call);
            if (argumentsObject === null)
                continue;
            let args = operations.SerializeDefaultToElement(argumentsObject);
            if (operations.CallName(call) === 'execute_tool') {
                const name = args.tryGetProperty('toolName');
                if (name === undefined || name.getString() !== 'get_mail_settings')
                    continue;
                const nested = args.tryGetProperty('arguments');
                if (nested === undefined)
                    continue;
                args = nested;
            }
            else if (operations.CallName(call) !== 'get_mail_settings')
                continue;
            const id = args.tryGetProperty('id');
            if (id === undefined || id.valueKind !== 'Null' && (id.valueKind !== 'String' || id.getString() !== sender))
                continue;
            let response;
            try {
                response = readNativeNotificationMailSettingsResult(operations.SerializeDefaultToElement(operations.ResultValue(result)));
            }
            catch (error) {
                if (error instanceof NativeJsonParseError || (error instanceof NativeJsonSerializerError || error instanceof NativeJsonValueError || error instanceof NativeChildRuntimeError)
                    && ['JsonException', 'JsonReaderException'].includes(error.exceptionType) || operations.IsJsonException(error))
                    return false;
                throw error;
            }
            return evaluateNativeNotificationMailSettingsResponse(response, args, id, sender);
        }
        return null;
    }
}
