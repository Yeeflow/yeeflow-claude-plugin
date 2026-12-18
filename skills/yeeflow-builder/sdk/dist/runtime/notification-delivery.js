import { int64, object, requireValue, text } from '../contracts/values.js';
import { parseMcpBody } from '../adapters/index.js';
import { matchesNotificationSender } from '../core/index.js';
/** Keep only resolved identity triples and the selected MailSetting ID in the fixed context. */
export function notificationDelivery(reads, from) {
    const identities = [];
    for (const response of reads.recipients ?? []) {
        const body = object(parseMcpBody(response), 'recipient');
        requireValue(!response.isError && body.Status === 0, 'NotificationRecipientUnavailable', 'recipient');
        for (const item of Array.isArray(body.Data) ? body.Data : [body.Data]) {
            const row = object(item, 'recipient.Data');
            const type = row.Type ?? (row.AccountID ? 1 : undefined);
            requireValue((type === 1 || type === 2 || type === 3) && row.Deleted !== true
                && row.Status !== 'Disabled', 'NotificationRecipientUnavailable', 'recipient.Data');
            identities.push({ Id: int64(row.Id ?? row.AccountID), Name: text(row.Name, 'Name'), Type: type });
        }
    }
    if (!from || from === '0')
        return { identities };
    const response = reads.mailSetting;
    requireValue(response && !response.isError, 'notification_sender_unverified', 'From');
    const result = parseMcpBody(response);
    requireValue(matchesNotificationSender(result, from), 'notification_sender_unverified', 'From');
    return { identities, sender: int64(from) };
}
