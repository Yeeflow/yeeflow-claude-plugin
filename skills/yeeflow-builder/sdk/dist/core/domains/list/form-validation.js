import { assertJson, canonicalJson, requireValue } from '../../../contracts/values.js';
import { controlTreeNodes } from '../../controls.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { normalizeNewFormDefinition, validateFormControlStructure } from '../form/structure.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const string = (value) => typeof value === 'string' ? value : undefined;
const nonblank = (value) => !!value?.trim();
/** Complete DataListFormValidateTool structure/binding/variable/Action stage. Schema content is required by the actual Builder stage. */
export function validateDataListFormDefinition(value, fields, resources, publicForm = false, isNew = false) {
    assertJson(value);
    const definition = normalizeNewFormDefinition(value, isNew);
    if (!Array.isArray(definition.children))
        return { valid: false, errors: ['Form must contain children.'], definition };
    requireFixedResource(resources, publicForm ? 'schemas/datalist/publicform/form/schema.json' : 'schemas/datalist/form/schema.json', 'Schema');
    const fieldsByName = new Map(fields.map(field => [field.FieldName, field.FieldID])), fieldIds = new Set(fields.map(field => field.FieldID));
    function readSublist(value) {
        if (typeof value === 'string') {
            try {
                value = JSON.parse(value);
            }
            catch (error) {
                if (!(error instanceof SyntaxError))
                    throw error;
                return new Set();
            }
        }
        return new Set(record(value) && Array.isArray(value['list-variables']) ? value['list-variables'].filter(record)
            .map(entry => string(entry.field) ?? string(entry.id)).filter(nonblank) : []);
    }
    const sublists = new Map();
    for (const field of fields)
        if (field.Type === 'list' && !sublists.has(field.FieldName))
            sublists.set(field.FieldName, readSublist(field.Rules));
    function variableIds(property) { return new Set(Array.isArray(definition[property]) ? definition[property].filter(record).map(variable => string(variable.id)).filter(nonblank) : []); }
    const temporary = variableIds('tempVars'), filters = variableIds('filterVars');
    const errors = validateFormControlStructure(definition.children, "$['children']");
    function bindings(controls, path, current) {
        controls.forEach((control, index) => {
            if (!record(control))
                return;
            const location = `${path}[${index}]`, binding = string(control.binding), fieldId = string(control.fieldID);
            if (binding !== undefined && !fieldsByName.has(binding) && !current?.has(binding)
                && !(binding.startsWith('__temp_') ? temporary.has(binding.slice(7)) : binding.startsWith('__filter_') && filters.has(binding.slice(9))))
                errors.push(`${location} binding '${binding}' is not a trusted Data List FieldName.`);
            if (fieldId !== undefined && !fieldIds.has(fieldId))
                errors.push(`${location} fieldID '${fieldId}' is not a trusted Data List FieldID.`);
            if (isNew && !publicForm && binding !== undefined && !current?.has(binding) && fieldsByName.has(binding) && fieldId !== fieldsByName.get(binding))
                errors.push(`${location} fieldID must match the Data List field bound to '${binding}'.`);
            if (Array.isArray(control.children))
                bindings(control.children, `${location}['children']`, control.type === 'list' ? binding !== undefined ? sublists.get(binding) : undefined : current);
        });
    }
    bindings(definition.children, "$['children']");
    function validateVariables(property) {
        const values = definition[property];
        if (values == null)
            return;
        if (!Array.isArray(values)) {
            errors.push(`$['${property}'] must be an array or null.`);
            return;
        }
        const seen = new Set();
        for (const value of values) {
            const id = record(value) ? string(value.id) : undefined;
            if (!nonblank(id) || seen.has(id))
                errors.push(`$['${property}'] contains a missing or duplicate id.`);
            else
                seen.add(id);
        }
    }
    validateVariables('tempVars');
    if (publicForm) {
        if (Array.isArray(definition.filterVars) && !definition.filterVars.length)
            delete definition.filterVars;
        else if (definition.filterVars != null)
            errors.push('Public Forms do not support filterVars.');
    }
    else
        validateVariables('filterVars');
    const supplied = definition.actions;
    if (supplied != null && !Array.isArray(supplied))
        errors.push("$['actions'] must be an array or null.");
    else {
        const actions = Array.isArray(supplied) ? supplied : undefined;
        if (actions)
            for (const action of actions)
                if (!record(action) || action.id == null || record(action.id) || Array.isArray(action.id))
                    errors.push('Each Action must be an object with an id.');
        const ids = new Set(actions?.filter(record).map(action => string(action.id)).filter(nonblank) ?? []);
        function collect(controls) {
            for (const control of controls) {
                if (!record(control))
                    continue;
                const nested = record(control.attrs) ? control.attrs.actions : undefined;
                if (Array.isArray(nested))
                    for (const action of nested)
                        if (record(action) && nonblank(string(action.id)))
                            ids.add(String(action.id));
                if (Array.isArray(control.children))
                    collect(control.children);
            }
        }
        collect(definition.children);
        function references(controls, path) {
            controls.forEach((control, index) => {
                if (!record(control))
                    return;
                const location = `${path}[${index}]`, action = record(control.attrs) ? string(control.attrs.control_action) : undefined;
                if (nonblank(action) && !ids.has(action))
                    errors.push(`${location}.attrs.control_action must reference an Action in actions.`);
                if (Array.isArray(control.children))
                    references(control.children, `${location}['children']`);
            });
        }
        references(definition.children, "$['children']");
        if (record(definition.formAction)) {
            const formAction = definition.formAction;
            if (publicForm && formAction.onReject != null)
                errors.push('Public Forms do not support formAction.onReject.');
            for (const trigger of ['onLoad', 'onSubmit', 'onReject']) {
                const id = string(formAction[trigger]);
                if (nonblank(id) && !actions?.some(action => record(action) && action.id === id))
                    errors.push(`formAction.${trigger} must reference an Action in actions.`);
            }
        }
    }
    return { valid: !errors.length, errors, definition };
}
/** The plugin's metadata read cannot prove the deployed Workflow input contract. */
export function requireVerifiedWorkflowFormActions(candidate, baseline) {
    function readTargets(layout) {
        const targets = new Map();
        function collect(actions, scope) {
            if (!Array.isArray(actions))
                return;
            for (const action of actions) {
                if (!record(action) || !Array.isArray(action.steps))
                    continue;
                for (const step of action.steps) {
                    if (!record(step) || step.type !== 'wf')
                        continue;
                    const attrs = record(step.attrs) ? step.attrs : {};
                    const fields = record(attrs.wf_fields) ? attrs.wf_fields : {};
                    const rules = Array.isArray(fields.Rules) ? fields.Rules.map(rule => {
                        if (!record(rule))
                            return canonicalJson(rule);
                        const binding = { ...rule };
                        delete binding.idx;
                        return canonicalJson(binding);
                    }).sort() : [];
                    const identity = canonicalJson([scope, action.id ?? null]);
                    const signature = canonicalJson([attrs.WorkflowType ?? null, attrs.wf_key ?? null, attrs.procKey ?? null,
                        fields.defKey ?? null, rules]);
                    const entries = targets.get(identity) ?? [];
                    entries.push(signature);
                    targets.set(identity, entries);
                }
            }
        }
        if (record(layout)) {
            collect(layout.actions, 'form');
            for (const control of controlTreeNodes(layout)) {
                if (record(control.attrs))
                    collect(control.attrs.actions, canonicalJson(['control', control.id ?? null]));
            }
        }
        return targets;
    }
    const previous = readTargets(baseline);
    for (const [action, signatures] of readTargets(candidate)) {
        const existing = previous.get(action) ?? [];
        for (const signature of signatures) {
            const index = existing.indexOf(signature);
            requireValue(index >= 0, 'PublishedWorkflowActionDependencyUnavailable', 'LayoutView');
            existing.splice(index, 1);
        }
    }
}
