import { assertJson } from '../../../contracts/values.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const unverified = () => ({ verified: false, code: 'notification_sender_unverified',
    message: 'Resolve the custom sender with the authorized get_mail_settings query before changing From. Use get_tool_schema and execute_tool; require a successful enabled MailSetting result with the exact ID. Do not substitute a name, Connection ID, or default sender.' });
// JsonSerializerDefaults.Web reads record properties without regard to casing; the last matching property wins.
function webProperty(value, name) {
    let result;
    for (const key of Object.keys(value))
        if (key.toLowerCase() === name.toLowerCase())
            result = value[key];
    return result;
}
function setting(value) {
    if (value === undefined || value === null)
        return null;
    if (!record(value))
        return undefined;
    const id = webProperty(value, 'Id') ?? null, name = webProperty(value, 'Name') ?? null;
    return (id === null || typeof id === 'string') && (name === null || typeof name === 'string') ? { id, name } : undefined;
}
export function matchesNotificationSender(value, sender) {
    return matchesMailSetting(value, sender, { id: sender });
}
function matchesMailSetting(value, sender, args) {
    if (!record(value))
        return false;
    const response = value, success = webProperty(response, 'Success'), truncated = webProperty(response, 'Truncated');
    const item = setting(webProperty(response, 'Item')), rawItems = webProperty(response, 'Items');
    if (success !== undefined && typeof success !== 'boolean' || truncated != null && typeof truncated !== 'boolean'
        || item === undefined || rawItems != null && !Array.isArray(rawItems))
        return false;
    const items = Array.isArray(rawItems) ? rawItems.map(setting) : null;
    if (items?.some(item => item === undefined))
        return false;
    if (success !== true || truncated === true)
        return false;
    if (typeof args.id === 'string')
        return item !== null && item.id === sender && item.name !== null && !isBuilderWhitespace(item.name);
    if (!items || items.some(item => item === null))
        return false;
    const limit = args.limit;
    if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < -2147483648 || limit > 2147483647
        || items.length >= limit && truncated !== false)
        return false;
    const matches = items.filter((item) => !!item && item.id === sender);
    const match = matches.length === 1 ? matches[0] : undefined;
    return !!match && match.name !== null && !isBuilderWhitespace(match.name)
        && items.filter(item => item?.name === match.name).length === 1;
}
/** NotificationMailSettingContext.Verified. A newer matching failure stops fallback to older successes. */
export function evaluateNotificationSenderCheckpoint(checkpoint, sender) {
    assertJson(checkpoint);
    const calls = new Map(checkpoint.calls.map(call => [call.callId, call]));
    for (const result of [...checkpoint.results].reverse()) {
        const call = calls.get(result.callId);
        if (!call || !record(call.query))
            continue;
        const args = call.query;
        if (!Object.hasOwn(args, 'id') || args.id !== null && (typeof args.id !== 'string' || args.id !== sender))
            continue;
        return matchesMailSetting(result.result, sender, args);
    }
    return null;
}
/** The caller supplies a trusted execution-store snapshot, never model-declared query evidence. */
export function evaluateNotificationSenderChange(sender, previous, current, ancestors = []) {
    assertJson(current);
    assertJson(ancestors);
    if (sender === '' || sender === '0' || sender === previous)
        return { verified: true };
    const visited = new Set();
    let task = current;
    const identityKeys = ['tenantId', 'planId', 'chatId', 'runAsUserId'];
    while (task && !visited.has(task.runId) && identityKeys.every(key => task[key] === current[key])) {
        visited.add(task.runId);
        if (task.checkpoint) {
            const verified = evaluateNotificationSenderCheckpoint(task.checkpoint, sender);
            if (verified !== null)
                return verified ? { verified: true } : unverified();
        }
        const tenantId = task.tenantId, parentRunId = task.parentRunId;
        task = parentRunId ? ancestors.find(parent => parent.tenantId === tenantId && parent.runId === parentRunId) : undefined;
    }
    return unverified();
}
