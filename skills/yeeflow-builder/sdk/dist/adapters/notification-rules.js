import { assertJson, object, requireValue } from '../contracts/values.js';
/** Historical Conditions.Data may itself be serialized JSON; retain the Type1 empty sentinel. */
export function decodeNotificationRules(value) {
    const rules = object(JSON.parse(value), 'Rules');
    assertJson(rules);
    if (rules.Conditions !== undefined) {
        const conditions = object(rules.Conditions, 'Conditions');
        if (typeof conditions.Data === 'string' && conditions.Data !== '') {
            const data = JSON.parse(conditions.Data);
            requireValue(data !== null && typeof data === 'object', 'NotificationConditionDataInvalid', 'Conditions.Data');
            assertJson(data);
            conditions.Data = data;
        }
    }
    return rules;
}
