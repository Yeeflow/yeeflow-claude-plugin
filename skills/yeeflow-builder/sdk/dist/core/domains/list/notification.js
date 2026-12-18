import { canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { validateConfirmedFields } from './confirmed-fields.js';
import { evaluateListNotificationMetadata, normalizeListNotificationCreationRules } from './notification-definition.js';
import { compileNotificationConditions, decodeNotificationConditions } from './notification-conditions.js';
import { notificationDateFields, notificationSamplePath, validateDateSettings, validateScheduledSettings } from './notification-trigger.js';
export { notificationFieldExpression } from './notification-definition.js';
const equal = (a, b) => canonicalJson(a) === canonicalJson(b);
export const NOTIFICATION_CREATE_SUBJECT = '[T14 UAT] Saved definition';
export const NOTIFICATION_UPDATE_SUBJECT = '[T14 UAT] Updated definition';
export const NOTIFICATION_CONTENT = '<p>UAT test notification definition only. This disabled test must not be enabled or sent. No business data is included.</p>';
function confirmedFields(fields, listId, scope) {
    const confirmed = validateConfirmedFields(fields, listId);
    if (scope) {
        exact(scope, ['applicationId', 'listId', 'title', 'fieldIds', 'fieldActionRef', 'fieldRunId'], [], 'scope');
        requireValue(scope.listId === listId && equal(scope.fieldIds, confirmed.map(v => v.field.FieldID)), 'UnconfirmedNotificationField', 'scope');
        text(scope.title, 'title');
        text(scope.fieldActionRef, 'fieldActionRef');
        text(scope.fieldRunId, 'fieldRunId');
        requireValue(confirmed.every(f => f.actionRef === scope.fieldActionRef && f.runId === scope.fieldRunId), 'UnconfirmedNotificationField', 'scope');
    }
    return confirmed;
}
export function validateNotificationDelivery(definition, context, baseline) {
    requireValue(definition.CategoryID == null || definition.CategoryID === '0', 'WorkflowTriggerForbidden', 'CategoryID');
    if (definition.From !== baseline?.From)
        requireValue(definition.From === '' || definition.From === '0' || definition.From === context.sender, 'notification_sender_unverified', 'From');
    if (baseline && equal(definition.Receiver, baseline.Receiver))
        return;
    const receiver = object(definition.Receiver, 'Receiver');
    requireValue(Array.isArray(receiver.Identities) && Array.isArray(receiver.ListDefs)
        && (receiver.Identities.length > 0 || receiver.ListDefs.length > 0)
        && (definition.Type !== 2 || !receiver.ListDefs.length), 'InvalidNotificationPrincipal', 'Receiver');
    const seen = new Set();
    for (const item of receiver.Identities) {
        const identity = object(item, 'identity');
        text(identity.Name, 'Name');
        requireValue(identity.Type === 1 || identity.Type === 2 || identity.Type === 3, 'InvalidNotificationPrincipal', 'Type');
        const key = String(identity.Type) + '/' + int64(identity.Id);
        requireValue(!seen.has(key) && context.identities?.some(i => i.Name === identity.Name && i.Type === identity.Type && i.Id === identity.Id), 'InvalidNotificationPrincipal', 'Identities');
        seen.add(key);
    }
    for (const field of receiver.ListDefs) {
        const selected = context.fields?.filter(f => f.InternalName === field && f.Type === 'identity-picker');
        requireValue(typeof field === 'string' && !seen.has(field) && selected?.length === 1, 'InvalidNotificationPrincipal', 'ListDefs');
        const rules = object(selected[0].Rules ?? {}, 'identity-picker.Rules');
        requireValue(rules.portalUser !== true && rules.type !== 'portalUser', 'InvalidNotificationPrincipal', 'ListDefs');
        seen.add(field);
    }
}
export function validateNotification(definition, target, fields, principal, scope, dateFields = notificationDateFields(fields.map(f => f.field)), context = {}) {
    int64(target.applicationId);
    int64(target.objectId);
    int64(target.listId);
    requireValue((!scope || target.applicationId === scope.applicationId && target.listId === scope.listId)
        && (target.listType === 1 || target.listType === 16 && scope !== undefined) && definition.ID === target.objectId && definition.ListID === target.listId, 'NotificationOutsideScope', 'target');
    const metadata = evaluateListNotificationMetadata([definition]);
    requireValue(metadata.valid, 'NotificationMetadataInvalid', metadata.errors.join('; '));
    requireValue([1, 2, 3, 4, 5].includes(definition.Type)
        && typeof definition.Title === 'string' && (!scope || definition.Title === scope.title), 'NotificationOutsideScope', 'metadata');
    text(definition.Title, 'Title');
    text(definition.Subject, 'Subject');
    requireValue(typeof definition.Content === 'string', 'InvalidNotificationContent', 'Content');
    exact(principal, ['Name', 'Type', 'Id'], [], 'principal');
    text(principal.Name, 'Name');
    int64(principal.Id);
    requireValue(principal.Type === 1, 'InvalidNotificationPrincipal', 'Type');
    const refs = context.fields ?? fields.map(item => item.field);
    confirmedFields(fields, target.listId, scope);
    validateNotificationDelivery(definition, { ...context, fields: refs, identities: [principal, ...(context.identities ?? [])] });
    validateNotificationRules(definition, refs, dateFields);
}
export function validateNotificationRules(definition, refs, dateFields = notificationDateFields(refs)) {
    const rules = object(definition.Rules, 'Rules'), conditions = object(rules.Conditions, 'Conditions');
    const settings = object(rules.Rules, 'Rules.Rules');
    const changedKeys = ['StartTime', 'EndTime', 'Time', 'WeekDay', 'MonthDay', 'YearMonth', 'Duedate', 'Day', 'IsCheck'];
    requireValue((rules.RunAsUser === undefined || rules.RunAsUser === null)
        && (conditions.Type === 1 && conditions.Data === '' || conditions.Type === 2 && Array.isArray(conditions.Data) && conditions.Data.length > 0), 'InvalidNotificationConditions', 'Rules');
    if (definition.Type !== 2 && definition.Type !== 3)
        requireValue((settings.Period === undefined || settings.Period === 'Daily') && changedKeys.every(k => settings[k] === undefined), 'InvalidNotificationTriggerRules', 'Rules.Rules');
    if (definition.Type === 2) {
        validateScheduledSettings(settings);
        requireValue(conditions.Type === 1, 'InvalidNotificationConditions', 'scheduled reminder');
    }
    else if (definition.Type === 3) {
        validateDateSettings(settings, dateFields);
    }
    else if (definition.Type === 1 || definition.Type === 5) {
        requireValue(settings.Type === undefined && settings.Fields === undefined, 'InvalidNotificationTriggerRules', 'Rules.Rules');
    }
    else {
        requireValue((settings.Type === 1 && settings.Fields === null)
            || (settings.Type === 2 && Array.isArray(settings.Fields) && settings.Fields.length > 0), 'InvalidNotificationTriggerRules', 'Rules.Rules');
        const selectedFields = Array.isArray(settings.Fields) ? settings.Fields : [];
        const internalNames = new Set(refs.map(field => field.InternalName));
        requireValue(selectedFields.every(value => typeof value === 'string' && internalNames.has(value))
            && new Set(selectedFields).size === selectedFields.length, 'InvalidNotificationTriggerFields', 'Rules.Rules.Fields');
    }
    if (Array.isArray(conditions.Data)) {
        const rows = conditions.Data.map(item => {
            const { key, pre, left, op, right, conditions } = object(item, 'condition');
            return { key, pre, left, op, right, ...(conditions === undefined ? {} : { conditions }) };
        });
        const specs = decodeNotificationConditions(rows, refs);
        requireValue(equal(rows, compileNotificationConditions(specs, refs)), 'InvalidNotificationConditions', 'condition');
    }
}
export function prepareNotification(input, dateFields = notificationDateFields(input.fields.map(f => f.field)), context = {}) {
    exact(input, ['target', 'fields', 'principal', 'conditionIds', 'resources'], ['scope', 'title', 'subject', 'content', 'conditions', 'receiver', 'sendType', 'from', 'status', 'triggerType', 'changedFields', 'ruleSettings'], 'Notification');
    requireValue(Array.isArray(input.conditionIds), 'InvalidConditionIdentity', 'conditionIds');
    const triggerType = input.triggerType ?? 1;
    if (input.status === 1)
        requireValue(input.subject?.trim() && input.content?.trim(), 'NotificationContentRequired', 'subject/content');
    const samplePath = notificationSamplePath(triggerType);
    requireValue((triggerType === 2 || triggerType === 3) === (input.ruleSettings !== undefined), 'InvalidNotificationTriggerRules', 'ruleSettings');
    const fixed = requireFixedResources(input.resources, [[samplePath, 'Sample'], ['schemas/datalist/notification/schema.json', 'Schema']]);
    const sample = object(JSON.parse(fixed.get(samplePath).content), 'sample');
    const schema = object(object(JSON.parse(fixed.get('schemas/datalist/notification/schema.json').content), 'schema').configurations, 'configurations');
    requireValue(sample.Status === 0 && sample.SendType === 1 && sample.Type === triggerType
        && object(object(schema.Status, 'Status').enum, 'enum')['0'] === 'Disabled'
        && object(object(schema.SendType, 'SendType').enum, 'enum')['1'] === 'Email'
        && Object.hasOwn(object(object(schema.Type, 'Type').enum, 'enum'), triggerType), 'NotificationSourceMismatch', 'sample/schema');
    const fields = confirmedFields(input.fields, input.target.listId, input.scope);
    const availableFields = context.fields ?? fields.map(f => f.field);
    const changedFields = input.changedFields;
    requireValue(triggerType === 4 ? changedFields === undefined || Array.isArray(changedFields) && changedFields.length > 0
        : changedFields === undefined, 'InvalidNotificationTriggerFields', 'changedFields');
    if (changedFields !== undefined) {
        const available = new Set(availableFields.map(field => field.InternalName));
        requireValue(changedFields.every(name => typeof name === 'string' && available.has(name))
            && new Set(changedFields).size === changedFields.length, 'InvalidNotificationTriggerFields', 'changedFields');
    }
    const specs = input.conditions ?? (triggerType !== 1 || input.conditionIds.length === 0 ? [] : fields.map((f, index) => ({ key: input.conditionIds[index], fieldId: f.field.FieldID,
        operator: f.field.Type === 'input' ? 's.=' : 'n.>', value: f.field.Type === 'input' ? 'T14-UAT-ONLY-20261106' : '0' })));
    requireValue(equal(input.conditionIds, specs.map(c => c.key)), 'InvalidConditionIdentity', 'conditionIds');
    const rows = compileNotificationConditions(specs, availableFields);
    const normalized = normalizeListNotificationCreationRules(input.ruleSettings === undefined ? sample.Rules : { Rules: input.ruleSettings }, false, triggerType);
    requireValue(normalized.normalized, 'NotificationSourceMismatch', 'Rules');
    const settings = object(normalized.rules.Rules, 'Rules.Rules');
    if (triggerType === 4) {
        settings.Type = changedFields === undefined ? 1 : 2;
        settings.Fields = changedFields === undefined ? null : changedFields;
    }
    const definition = { ID: input.target.objectId, ListID: input.target.listId, Title: input.title ?? input.scope?.title ?? (triggerType === 1 ? 'T14 UAT Notification' : triggerType === 4 ? 'Item Changed Reminder' : String(sample.Title)),
        SendType: input.sendType ?? 1, Type: triggerType, From: input.from ?? '', Status: input.status ?? 0, Subject: input.subject ?? NOTIFICATION_CREATE_SUBJECT, Content: input.content ?? NOTIFICATION_CONTENT,
        Rules: { ...normalized.rules, ...(rows.length ? { Conditions: { Type: 2, Data: rows } } : {}) },
        Receiver: input.receiver ?? { Identities: [input.principal], ListDefs: [] } };
    validateNotification(definition, input.target, input.fields, input.principal, input.scope, dateFields, context);
    const built = candidate({ objectKind: 'Notification', operation: 'Create', target: input.target, definition,
        changedPaths: ['/Notification'], references: [...fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: input.target.listId })),
            { id: int64(input.principal.Id), kind: 'Principal', ownerId: input.target.applicationId }], resources: input.resources });
    return deepFreeze({ candidate: built, definition, diff: [{ path: '/Notification', after: definition }] });
}
/** Unknown extensions and all non-subject values remain byte/JSON-equivalent. */
export function prepareNotificationUpdate(target, baseline, fields, principal, resources, subject = NOTIFICATION_UPDATE_SUBJECT, dateFields = notificationDateFields(fields.map(f => f.field))) {
    requireValue(subject === NOTIFICATION_UPDATE_SUBJECT && baseline.Subject === NOTIFICATION_CREATE_SUBJECT, 'UnapprovedNotificationUpdate', 'Subject');
    validateNotification(baseline, target, fields, principal, undefined, dateFields);
    const definition = { ...structuredClone(baseline), Subject: subject };
    const built = candidate({ objectKind: 'Notification', operation: 'Update', target, definition, baseline, changedPaths: ['/Subject'],
        references: [{ id: int64(principal.Id), kind: 'Principal', ownerId: target.applicationId }, ...fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: target.listId }))], resources });
    return deepFreeze({ candidate: built, definition, diff: [{ path: '/Subject', before: baseline.Subject, after: subject }] });
}
