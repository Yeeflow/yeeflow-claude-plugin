import { int64, object, requireValue } from '../contracts/values.js';
import { decodeNotificationRules } from './notification-rules.js';
/** Keep original serialized values in Update unless their decoded domain value changed. */
export function encodeNotification(definition, target, mode, baselineWire) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue((target.listType === 1 || target.listType === 16) && definition.ListID === target.listId
        && definition.ID === target.objectId && typeof definition.Title === 'string' && definition.Title.trim().length > 0, 'NotificationOwnerMismatch', 'target/definition');
    requireValue(mode === 'Update' || baselineWire === undefined, 'NotificationBaselineOperationMismatch', 'baseline');
    if (baselineWire)
        decodeNotification(baselineWire, target);
    const wire = { ...structuredClone(definition) };
    for (const key of ['Rules', 'Receiver']) {
        const original = baselineWire?.[key];
        const decode = key === 'Rules' ? decodeNotificationRules : JSON.parse;
        wire[key] = typeof original === 'string' && JSON.stringify(decode(original)) === JSON.stringify(definition[key]) ? original : JSON.stringify(definition[key]);
    }
    return { applicationId: target.applicationId, listId: target.listId, kind: 'Notification', input: { Mode: mode,
            ObjectId: target.objectId, Definition: { Notification: wire } } };
}
export function decodeNotification(value, target) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue(target.listType === 1 || target.listType === 16, 'NotificationOwnerMismatch', 'target');
    const raw = object(value, 'Notification');
    for (const key of ['ID', 'ListID', 'Title', 'SendType', 'Type', 'From', 'Subject', 'Content', 'Rules', 'Receiver', 'Status'])
        requireValue(Object.hasOwn(raw, key), 'IncompleteNotificationBaseline', key);
    requireValue(int64(raw.ID) === target.objectId && int64(raw.ListID) === target.listId, 'NotificationBaselineIdentityMismatch', 'ID/ListID');
    requireValue(typeof raw.Rules === 'string' && typeof raw.Receiver === 'string', 'IncompleteNotificationBaseline', 'Rules/Receiver');
    return { ...structuredClone(raw), Rules: decodeNotificationRules(raw.Rules), Receiver: JSON.parse(raw.Receiver) };
}
