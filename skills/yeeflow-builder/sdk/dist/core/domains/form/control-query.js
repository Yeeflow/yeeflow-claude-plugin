import { assertJson } from '../../../contracts/values.js';
import { FormMutationError, requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
function requiredString(control, property) {
    const value = control[property];
    requireFormMutation(hasNativeFormText(value), `Form object must contain a non-empty ${property}.`);
    return value;
}
function children(control) {
    if (!Array.isArray(control.children))
        return [];
    return control.children.map(child => {
        requireFormMutation(record(child), `Control '${requiredString(control, 'id')}' contains a non-object child.`);
        return child;
    });
}
/** Source ProjectSummary/ProjectSummaryTree: native values remain opaque, only structural children are visited. */
export function projectFormControlSummary(control, recursive = false) {
    const summary = { id: requiredString(control, 'id'), type: requiredString(control, 'type'),
        label: structuredClone(control.label ?? null), nv_label: structuredClone(control.nv_label ?? null), binding: structuredClone(control.binding ?? null) };
    if (recursive && Array.isArray(control.children))
        summary.children = children(control).map(child => projectFormControlSummary(child, true));
    return summary;
}
/** Selected control configuration with native compact child summaries. */
export function projectFormControlDetails(control, recursiveChildren = false) {
    const details = structuredClone(control);
    details.children = children(control).map(child => projectFormControlSummary(child, recursiveChildren));
    return details;
}
function projectControl(control) {
    return { id: requiredString(control, 'id'), type: requiredString(control, 'type'), label: structuredClone(control.label ?? null),
        nv_label: structuredClone(control.nv_label ?? null), children: children(control).map(projectControl) };
}
function find(value, id) {
    if (Array.isArray(value)) {
        for (const child of value) {
            const found = find(child, id);
            if (found)
                return found;
        }
    }
    else if (record(value)) {
        if (value.id === id)
            return value;
        if (Array.isArray(value.children))
            return find(value.children, id);
    }
}
/** Complete native FormGetControlsTool consumer for a trusted form or Control Agent definition. */
export function getFormControls(value, query = {}, controlAgent = false) {
    assertJson(value);
    requireFormMutation(value !== null, 'Form definition must be initialized before reading controls.');
    if (!record(value))
        throw new FormMutationError("The node must be of type 'JsonObject'.");
    const definition = value;
    const criteria = [['binding', query.binding], ['nv_label', query.nvLabel], ['label', query.label], ['type', query.controlType]];
    const hasSearch = criteria.some(([, expected]) => hasNativeFormText(expected));
    const search = (roots) => {
        const results = [];
        const visit = (raw) => {
            requireFormMutation(record(raw), 'Every form child must be a control object.');
            if (criteria.every(([property, expected]) => !hasNativeFormText(expected) || raw[property] === expected))
                results.push(projectFormControlSummary(raw));
            if (Array.isArray(raw.children))
                raw.children.forEach(visit);
        };
        roots.forEach(visit);
        return results;
    };
    if (controlAgent) {
        requireFormMutation(!hasNativeFormText(query.controlId) || !hasSearch, 'controlId cannot be combined with search criteria.');
        if (hasNativeFormText(query.controlId)) {
            const selected = find(definition, trimNativeFormText(query.controlId));
            requireFormMutation(selected, `Control '${query.controlId}' was not found in the current definition.`);
            return projectFormControlDetails(selected);
        }
        return hasSearch ? search([definition]) : projectFormControlSummary(definition, true);
    }
    const root = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef
        : Array.isArray(definition.children) ? definition : undefined;
    requireFormMutation(root, 'Form definition must contain a formDef/formdef object or a root children array.');
    if (root.children != null && !Array.isArray(root.children))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    requireFormMutation(Array.isArray(root.children), 'Form definition must contain a children array.');
    const hasControlId = hasNativeFormText(query.controlId) && definition.id !== query.controlId && root.id !== query.controlId;
    requireFormMutation(!hasControlId || !hasSearch, 'controlId cannot be combined with binding, nvLabel, label, or controlType.');
    if (hasControlId) {
        const selected = find(root.children, trimNativeFormText(query.controlId));
        requireFormMutation(selected, `Control '${query.controlId}' was not found in the current definition.`);
        return projectFormControlDetails(selected);
    }
    return hasSearch ? search(root.children) : root.children.map(raw => {
        requireFormMutation(record(raw), 'Every form child must be a control object.');
        return projectControl(raw);
    });
}
