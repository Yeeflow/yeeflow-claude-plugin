import { workflowControlBindingError } from '../form/control-replacement.js';
import { canonicalFormControlType } from '../form/legacy.js';
import { assertJson, object, ProtocolError, requireValue, text } from '../../../contracts/values.js';
import { validateCompactWorkflowForm } from '../form/compact.js';
import { normalizeNewFormDefinition, validateFormControlStructure } from '../form/structure.js';
import { dataListWorkflowFieldControl } from '../list/field-control.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const filterProducers = new Set(['search-filter', 'select-filter', 'check-filter', 'radio-filter', 'range-filter', 'check-range', 'date-filter', 'hierarchy-filter', 'relative-period', 'sorting-filters']);
const issue = (code, path, message, value, suggestedFix = null) => ({ code, path, message, fragment: structuredClone(value), schemaPath: null, suggestedFix });
/** Native filter and trusted List field bindings. Traverse controls only, never arbitrary expression tokens. */
export function validateWorkflowFormBindings(form, variables, fields) {
    const listIssues = [], filterIssues = [];
    function visit(value, path) {
        if (Array.isArray(value)) {
            value.forEach((child, index) => visit(child, `${path}[${index}]`));
            return;
        }
        if (!record(value))
            return;
        const binding = typeof value.binding === 'string' ? value.binding : null, type = typeof value.type === 'string' ? value.type : null;
        if (fields) {
            const variable = binding !== null && variables && [...variables.basic, ...variables.listref, ...variables.filter, ...variables.tempVars].some(entry => entry.id === binding);
            const field = fields.find(entry => binding !== null && (binding === entry.FieldID || binding === `____customListFields_${entry.InternalName}`)
                || !variable && value.nv_label === `field_${entry.FieldName}`);
            if (field || binding?.startsWith('____customListFields_') || value.isListControl === true) {
                const expected = field ? dataListWorkflowFieldControl(field, 'validation-only') : undefined;
                if (!expected || ['isListControl', 'identifier', 'InternalName', 'fieldID', 'binding'].some(key => value[key] !== expected[key])) {
                    const target = field ? `field '${field.InternalName}' (fieldName='${field.FieldName}', fieldID='${field.FieldID}')` : 'a trusted Data List field';
                    const fix = `Remove this invalid generic control with form_delete_control, then use addListField with fields referencing ${target}. For a read-only field pass properties:[{path:'/readonly',value:true}]; preserve requested label overrides. Do not bind a generic control to a FieldID.`;
                    listIssues.push(issue('LIST_FIELD_BINDING_INVALID', path, fix, value, fix));
                }
            }
        }
        if (filterProducers.has(type ?? '') || binding?.startsWith('__filter_')) {
            const id = binding?.startsWith('__filter_') ? binding.slice(9) : null;
            if (!id?.trim() || variables?.filter.filter(entry => entry.id === id).length !== 1)
                filterIssues.push(issue('FILTER_VARIABLE_BINDING_INVALID', path + '.binding', `Control '${type ?? ''}' must bind to one registered Workflow filter variable. WorkflowAgent must register the logical ID in variables.filter with workflow_upsert_variable, then bind '__filter_<id>'; never retain a Sample binding or use a basic variable.`, value));
        }
        if (value.formdef !== undefined)
            visit(value.formdef, path + '.formdef');
        if (value.children !== undefined)
            visit(value.children, path + '.children');
    }
    visit(form, '$');
    return [...listIssues, ...filterIssues];
}
// Recheck only bindings whose variable type changed, including the second endpoint of a date range.
export function validateEditedVariableBindings(forms, before, after) {
    requireValue(Array.isArray(before?.basic), 'InvalidWorkflowVariables', 'baseline.variables.basic');
    const oldTypes = new Map(before.basic.map(variable => [variable.id, variable.type]));
    const newTypes = new Map(after.basic.map(variable => [variable.id, variable.type]));
    const check = (type, binding) => {
        if (typeof binding !== 'string' || oldTypes.get(binding) === newTypes.get(binding))
            return;
        const issue = workflowControlBindingError(after, canonicalFormControlType(type), binding);
        if (issue)
            throw new ProtocolError(issue.code, issue.message);
    };
    const checkSublist = (control) => {
        const columns = control.attrs?.['list-fields'];
        if (!Array.isArray(columns))
            return;
        const resolve = (registry) => {
            const variable = registry.basic.find(item => item.id === control.binding);
            return registry.listref.find(list => list.id === variable?.value)?.fields ?? [];
        };
        const prior = resolve(before), current = resolve(after);
        for (const column of columns) {
            if (!record(column) || !record(column.control) || typeof column.control.type !== 'string')
                continue;
            const id = column.id;
            if (typeof id !== 'string')
                continue;
            const oldType = prior.find(field => field.id === id)?.type, newType = current.find(field => field.id === id)?.type;
            if (oldType === newType)
                continue;
            requireValue(newType, 'WorkflowFormVariableNotFound', id);
            const issue = workflowControlBindingError({ ...after, basic: current }, canonicalFormControlType(column.control.type), id);
            if (issue)
                throw new ProtocolError(issue.code, issue.message);
        }
    };
    const visit = (controls) => {
        for (const control of controls) {
            check(control.type, control.binding);
            if (control.type === 'list')
                checkSublist(control);
            if (control.type === 'daterange')
                check('datepicker', control.attrs?.['binding-date-range']);
            if (Array.isArray(control.children))
                visit(control.children);
        }
    };
    for (const page of forms)
        visit(page.formdef.children);
}
/** Full Workflow Form Tool validation stages, on an edit copy with normalized empty placeholders. */
export function validateWorkflowFormDefinition(form, sources, variables, fields) {
    assertJson(form);
    const bindings = validateWorkflowFormBindings(form, variables, fields);
    if (bindings.length)
        return { valid: false, issues: bindings, definition: structuredClone(form) };
    const definition = normalizeNewFormDefinition(form, true);
    const validation = validateCompactWorkflowForm(definition, sources, false);
    return { ...validation, definition };
}
export class WorkflowFormValidationError extends ProtocolError {
    formId;
    issues;
    constructor(formId, issues) {
        super('form_validation_failed', issues.map(issue => `${issue.path} [${issue.code}] ${issue.message}`).join('; '));
        this.formId = formId;
        this.issues = issues;
    }
}
function validateFormControlResources(forms, resources, code) {
    const available = new Set(resources.filter(resource => resource.kind === 'Schema').map(resource => resource.relativePath.toLowerCase()));
    const visit = (controls, path) => {
        controls.forEach((control, index) => {
            const type = text(control.type, `${path}/${index}/type`), schemaPath = `schemas/control/${canonicalFormControlType(type)}/schema.json`;
            requireValue(available.has(schemaPath.toLowerCase()), code, schemaPath);
            if (Array.isArray(control.children))
                visit(control.children, `${path}/${index}/children`);
        });
    };
    forms.forEach((form, index) => {
        const children = object(form.formdef, `pageurls/${index}/formdef`).children;
        requireValue(Array.isArray(children), 'InvalidWorkflowFormDefinition', `pageurls/${index}/formdef/children`);
        visit(children, `pageurls/${index}/formdef/children`);
    });
}
/** Per-Form opaque control identities; all documented native controls and properties use the compact resource validator. */
export function validateWorkflowForms(forms, variables, _preserveExtensions = false, sources, workflowType = 2, fields) {
    assertJson(forms);
    requireValue(Array.isArray(forms), 'InvalidWorkflowForms', 'pageurls');
    if (workflowType === 2) {
        requireValue(forms.length > 0, 'MissingWorkflowForm', 'pageurls');
        requireValue(forms.filter(form => form.type === 1).length === 1, 'InvalidWorkflowRequestForm', 'pageurls');
    }
    requireValue(sources, 'MissingWorkflowFormResources', 'resources');
    const seen = new Set();
    if (workflowType !== 2)
        validateFormControlResources(forms, sources.resources, workflowType === 3 ? 'MissingScheduledWorkflowControlSchema' : 'MissingListWorkflowControlSchema');
    for (const form of forms) {
        const id = text(form.id, 'form/id');
        requireValue(!seen.has(id), 'DuplicateWorkflowForm', id);
        seen.add(id);
        text(form.title, 'form/title');
        requireValue((workflowType === 2 ? [1, 2, 5] : [2, 5]).includes(form.type), 'InvalidWorkflowFormType', id);
        const definition = object(form.formdef, 'formdef');
        requireValue(Array.isArray(definition.children), 'InvalidWorkflowFormDefinition', id);
        const structure = validateFormControlStructure(definition.children, '$.formdef.children');
        requireValue(!structure.length, 'InvalidWorkflowControlStructure', structure.join('; '));
        const result = validateWorkflowFormDefinition(form, sources, variables, fields);
        if (!result.valid)
            throw new WorkflowFormValidationError(id, result.issues);
    }
}
