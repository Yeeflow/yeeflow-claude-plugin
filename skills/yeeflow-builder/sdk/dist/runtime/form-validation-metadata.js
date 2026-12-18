import { assertJson, deepFreeze } from '../contracts/values.js';
/** Full owner-checked metadata for validation, without adding field creation or receipt authority. */
export function formValidationFields(metadata) {
    return deepFreeze(metadata.definitions.map(({ Definition }) => {
        const field = structuredClone(Definition);
        const rules = typeof field.Rules === 'string' ? JSON.parse(field.Rules) : field.Rules;
        if (rules !== undefined) {
            assertJson(rules);
            return { ...field, Rules: rules };
        }
        return field;
    }));
}
