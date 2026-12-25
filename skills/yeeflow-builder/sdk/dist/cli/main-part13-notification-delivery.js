import "./main-part12-notification-baseline-read.js";
import { object, requireValue, int64, text, matchesNotificationSender } from "./main-part0.js";
import { parseMcpBody } from "./main-part1.js";


// dist/runtime/notification-delivery.js
function notificationDelivery(reads, from) {
  const identities2 = [];
  for (const response4 of reads.recipients ?? []) {
    const body = object(parseMcpBody(response4), "recipient");
    requireValue(!response4.isError && body.Status === 0, "NotificationRecipientUnavailable", "recipient");
    for (const item of Array.isArray(body.Data) ? body.Data : [body.Data]) {
      const row = object(item, "recipient.Data");
      const type3 = row.Type ?? (row.AccountID ? 1 : void 0);
      requireValue((type3 === 1 || type3 === 2 || type3 === 3) && row.Deleted !== true && row.Status !== "Disabled", "NotificationRecipientUnavailable", "recipient.Data");
      identities2.push({ Id: int64(row.Id ?? row.AccountID), Name: text(row.Name, "Name"), Type: type3 });
    }
  }
  if (!from || from === "0")
    return { identities: identities2 };
  const response3 = reads.mailSetting;
  requireValue(response3 && !response3.isError, "notification_sender_unverified", "From");
  const result = parseMcpBody(response3);
  requireValue(matchesNotificationSender(result, from), "notification_sender_unverified", "From");
  return { identities: identities2, sender: int64(from) };
}
export { notificationDelivery };
