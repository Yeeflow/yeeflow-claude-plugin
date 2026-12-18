import { hasNativeFormText } from './native-text.js';
import { nativeFormNodeString } from './node-values.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
function declaredIds(definition, group) {
    const values = definition[group];
    return Array.isArray(values) ? values.filter(record).map(value => nativeFormNodeString(value.id)).filter(hasNativeFormText) : [];
}
/** Normalize only the original definition.children tree, including nested attribute bindings. */
export function normalizeFormBindings(definition, context = {}) {
    if (definition.children == null)
        return;
    const filters = new Set([...declaredIds(definition, 'filterVars'), ...context.filterVariableIds ?? [], ...context.workflowVariables?.filter.map(variable => variable.id) ?? []]), temporary = new Set([...declaredIds(definition, 'tempVars'), ...context.temporaryVariableIds ?? [], ...context.workflowVariables?.tempVars.map(variable => variable.id) ?? []]);
    const visit = (value) => {
        if (Array.isArray(value))
            value.forEach(visit);
        else if (record(value)) {
            if (typeof value.binding === 'string' && !value.binding.startsWith('__filter_') && !value.binding.startsWith('__temp_')) {
                if (filters.has(value.binding))
                    value.binding = '__filter_' + value.binding;
                else if (temporary.has(value.binding))
                    value.binding = '__temp_' + value.binding;
            }
            Object.values(value).forEach(visit);
        }
    };
    visit(definition.children);
}
