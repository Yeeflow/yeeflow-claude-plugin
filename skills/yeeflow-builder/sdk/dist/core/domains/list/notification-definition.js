import { assertJson, object, requireValue } from '../../../contracts/values.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#39;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function notificationFieldExpression(field) {
    return '<input type="button" data="' + escape('$' + JSON.stringify({ type: 'listitem', prop: field.InternalName }))
        + '" expr="__" tabindex="-1" value="' + escape('List field:' + field.DisplayName) + '">';
}
const integer = (value) => {
    if (typeof value !== 'string' || !/^-?\d+$/.test(value))
        return undefined;
    const id = BigInt(value);
    return id >= -9223372036854775808n && id <= 9223372036854775807n ? id : undefined;
};
/** DataListDefinitionValidator.ValidateNotifications. Rules/receiver construction and sender authority are separate stages. */
export function evaluateListNotificationMetadata(notifications, mappings = []) {
    assertJson(notifications);
    assertJson(mappings);
    const mappingIds = new Set(mappings.map(mapping => integer(mapping.ID))), ids = new Set();
    const reject = (message) => ({ valid: false, errors: [message] });
    for (let i = 0; i < notifications.length; i++) {
        const item = notifications[i], path = `notifications[${i}]`;
        if (!item)
            return reject(`${path} is required.`);
        const id = integer(item.ID);
        if (id === undefined || id <= 0n || ids.has(id))
            return reject(`${path}.ID must be unique and positive.`);
        ids.add(id);
        if (typeof item.Title !== 'string' || isBuilderWhitespace(item.Title))
            return reject(`${path}.Title is required.`);
        const category = item.CategoryID == null ? undefined : integer(item.CategoryID), bound = category !== undefined && category !== 0n, workflow = category !== undefined && category > 1n;
        if (item.CategoryID != null && category === undefined)
            return reject(`${path}.CategoryID must be an Int64 value.`);
        if (bound && !workflow)
            return reject(`${path}.CategoryID must be omitted (or legacy 0) for a normal reminder or greater than 1 for a workflow trigger notification. ID=${item.ID}, Title='${item.Title}', CategoryID=${item.CategoryID}.`);
        if (item.SendType === 16 && !workflow)
            return reject(`${path}.CategoryID must reference a ListFlowMapping for SendType 16. ID=${item.ID}, Title='${item.Title}', CategoryID=${item.CategoryID ?? 'null'}.`);
        if (workflow) {
            if (!mappingIds.has(category))
                return reject(`${path}.CategoryID must reference an existing ListFlowMapping ID.`);
            if (item.SendType !== 16)
                return reject(`${path}.SendType must be 16 for a workflow trigger notification.`);
            if (![1, 3, 4].includes(item.Type))
                return reject(`${path}.Type must be 1, 3, or 4 for a workflow trigger notification.`);
        }
        else if (![1, 2, 4, 8].includes(item.SendType))
            return reject(`${path}.SendType must be 1, 2, 4, or 8.`);
        if (item.Type < 1 || item.Type > 5)
            return reject(`${path}.Type must be from 1 to 5.`);
        const sender = integer(item.From);
        if (!workflow && !['', '0'].includes(item.From) && (!/^[0-9]+$/.test(item.From) || sender === undefined || sender <= 0n))
            return reject(`${path}.From must be empty, '0', or a positive mail-setting ID.`);
        if (![0, 1].includes(item.Status))
            return reject(`${path}.Status must be 0 or 1.`);
    }
    return { valid: true, errors: [] };
}
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** ListAddNotificationTool.NormalizeRules, including historical nested siblings and explicit add_condition ownership. */
export function normalizeListNotificationCreationRules(value, workflowTrigger, type) {
    assertJson(value);
    const reject = (message, code = 'notification_rules_invalid') => ({ normalized: false, code, message });
    if (!record(value))
        return reject('rules must be a JSON object.');
    const root = structuredClone(value), settings = root.Rules;
    if (!record(settings))
        return reject('rules.Rules must be a JSON object.');
    for (const name of ['Conditions', 'RunAsUser'])
        if (Object.hasOwn(settings, name)) {
            if (root[name] === undefined || root[name] === null)
                root[name] = settings[name];
            delete settings[name];
        }
    if (workflowTrigger && (root.RunAsUser === undefined || root.RunAsUser === null))
        root.RunAsUser = type === 4 ? 'ModifiedBy' : 'CreatedBy';
    const conditions = root.Conditions === undefined || root.Conditions === null ? {} : root.Conditions;
    if (!record(conditions))
        return reject('rules.Conditions must be a JSON object.');
    if (conditions.Type === 2 || Array.isArray(conditions.Data) && conditions.Data.length > 0)
        return reject('Rules.Conditions.Data must be created with add_condition after list_add_notification; start with Conditions.Type 1 and empty Data.', 'notification_conditions_must_use_add_condition');
    conditions.Type = 1;
    conditions.Data = '';
    root.Conditions = conditions;
    return { normalized: true, rules: root };
}
/** NormalizeCurrentUserReceiver repairs only identities already present in trusted workflow.identity frames. */
export function normalizeListNotificationReceiver(value, identities) {
    assertJson(value);
    assertJson(identities);
    if (identities.length === 0)
        return structuredClone(value);
    const root = structuredClone(object(value, 'receiver'));
    if (!Array.isArray(root.Identities))
        return root;
    for (const recipient of root.Identities) {
        if (!record(recipient) || recipient.Id == null)
            continue;
        requireValue(typeof recipient.Id === 'string', 'NotificationReceiverIdentityInvalid', 'receiver/Identities/Id');
        if (recipient.Id.length === 0)
            continue;
        const identity = identities.find(candidate => candidate.Id === recipient.Id);
        if (!identity)
            continue;
        const type = trimBuilderWhitespace(identity.Type).toLowerCase();
        recipient.Name = identity.Name;
        recipient.Type = ['department', '2'].includes(type) ? 2 : ['group', 'usergroup', 'user group', '3'].includes(type) ? 3 : 1;
    }
    return root;
}
