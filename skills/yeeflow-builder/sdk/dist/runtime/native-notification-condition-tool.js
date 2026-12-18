import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { createNativeNotificationConditionRows, cloneNativeReminderWithConditions, validateNativeListNotifications, NativeJsonSerializerError, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
import { NativeListAgentState } from './native-list-context.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { updateNativePendingNotificationConditions } from '../core/index.js';
/** Complete original AddCondition Handler, using the actual owning List Context and State. */
export function createNativeNotificationConditionHandler(services) {
    return async (notificationId, conditions, signal) => {
        const id = services.Numbers.TryParseInt64(notificationId);
        if (id === null || id <= 0n)
            nativeChildArgument('notificationId must be a positive reminder ID.', 'notificationId');
        if (conditions.valueKind !== 'Array')
            nativeChildArgument('conditions must be an array.', 'conditions');
        const list = services.AgentContext.GetRequired(services.ContextType), definition = list.State.ListDefinition ?? nativeExecutionStateError('Data List definition is not initialized.');
        nativeChildNotNull(definition.Notifications, 'source');
        let selected = null;
        for (const value of definition.Notifications)
            if (n(value).ID === id) {
                if (selected !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                selected = value;
            }
        const notification = selected ?? nativeExecutionStateError('notificationId must identify an existing reminder.');
        if (notification.Type === 2)
            return NativeToolExecutionResult.Reject('scheduled_reminder_conditions_not_supported', 'Scheduled reminders do not support item trigger conditions.');
        let rows;
        try {
            rows = createNativeNotificationConditionRows(conditions, () => list.State.ListDefinition, list.Requirements.ContextScope, services);
        }
        catch (error) {
            if ((error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError)
                && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
                return NativeToolExecutionResult.Reject('invalid_condition', error.message);
            throw error;
        }
        const updated = cloneNativeReminderWithConditions(notification, rows, services), next = { ...definition, Notifications: definition.Notifications.map(item => n(item).ID === id ? updated : item) };
        try {
            const mappings = [...nativeListEnumerable(next.ListFlowMappings)], pending = n(list.State.PendingListWorkflows);
            validateNativeListNotifications(next.Notifications, [...mappings, ...[...pending.values()].map(item => n(item).Mapping)], services.DefinitionGlobalization);
        }
        catch (error) {
            if (error instanceof NativeChildRuntimeError && error.exceptionType === 'AIExecutionStateException')
                return NativeToolExecutionResult.Reject('datalist_notification_invalid', error.message);
            throw error;
        }
        await services.AgentContext.UpdateStateAsync(services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: next,
            PendingNotificationConditions: updateNativePendingNotificationConditions(current.State.PendingNotificationConditions, updated) }), signal);
        return NativeToolExecutionResult.Ok({ updated: true, notificationId: String(id), conditions: services.SerializeDefaultNodeToElement(rows) });
    };
}
export const nativeNotificationConditionParameters = [
    { Name: 'notificationId', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'conditions', ClrType: 'System.Text.Json.JsonElement', Description: 'Child conditions. Every child supplies op, optionally static literal left/right, pre, and group/type.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeAddConditionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'add_condition';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeAddConditionTool.ToolName; }
    get EventDisplayName() { return 'Add Data List Reminder Conditions'; }
    get Description() { return "Replace one Data List reminder's item-trigger conditions with canonical native rows, or pass an empty array to clear them. The tool generates each row key and writes only key, pre, left, op, and right; left and right accept static literal text, while leftField/rightField resolve a trusted Data List field according to the current Form Context Frame. Delegate an omitted dynamic left or right operand to WorkflowExpressionAgent afterwards."; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeNotificationConditionInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['notificationId']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeNotificationConditionHandler(this.bindings.GetExecutionServices(context)), nativeNotificationConditionParameters); }
}
export const nativeNotificationConditionInputSchema = `{"type":"object","additionalProperties":false,"required":["notificationId","conditions"],"properties":{"notificationId":{"type":"string","pattern":"^[1-9][0-9]*$"},"conditions":{"type":"array","items":{"$ref":"#/$defs/condition"}}},"$defs":{"condition":{"type":"object","additionalProperties":false,"required":["op"],"properties":{"pre":{"type":"string","enum":["and","or"],"default":"and"},"left":{"type":"string","minLength":1,"description":"Static literal left operand only."},"leftField":{"type":"string","minLength":1,"description":"Trusted Data List field reference for the left operand."},"op":{"type":"string","enum":["isNull","isNotNull","s.=","s.!=","startWith","endWith","contains","notContains","n.=","n.!=","n.>","n.>=","n.<","n.<=","b.=","b.!=","b.isTrue","b.isFalse","dt.=","dt.!=","dt.>","dt.>=","dt.<","dt.<="],"description":"Canonical native operator: string s.= / s.!=; number n.= / n.!= / n.> / n.>= / n.< / n.<=; boolean b.= / b.!=; datetime dt.= / dt.!= / dt.> / dt.>= / dt.< / dt.<=."},"right":{"type":"string","minLength":1,"description":"Static literal right operand only."},"rightField":{"type":"string","minLength":1,"description":"Trusted Data List field reference for the right operand."},"group":{"type":"string","enum":["general","string","number","boolean","datetime"]},"type":{"type":"string","enum":["general","string","number","boolean","datetime"]},"conditions":{"type":"array","items":{"$ref":"#/$defs/condition"}}}}}}`;
