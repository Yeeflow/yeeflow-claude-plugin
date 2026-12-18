import { assertJson } from '../../../contracts/values.js';
import { validateCompactControlSubtree } from './compact.js';
import { formControlReferences } from './mutations.js';
import { FormMutationError } from './mutation-primitives.js';
import { hasNativeFormText } from './native-text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeFormNodeGetString } from './native-node.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const requiredTypes = {
    input: 'text', textarea: 'text', richtext: 'text', checkbox: 'text', radio: 'text', hyperlink: 'text', tag: 'text',
    input_number: 'number', currency: 'number', percent: 'number', rate: 'number', switch: 'boolean',
    datepicker: 'date', daterange: 'date', time: 'date', calculated: 'any', 'location-picker': 'location', signer: 'signature',
    'file-upload': 'file', 'icon-upload': 'img', 'identity-picker': 'user', 'organization-picker': 'groupselect',
    'cost-center-picker': 'costcenter', metadata: 'metadata', 'mutiple-metadata': 'mutiple-metadata', list: 'list',
    lookup: 'lookup', 'lookup-list': 'lookup', 'search-filter': 'filter', 'select-filter': 'filter', 'check-filter': 'filter',
    'radio-filter': 'filter', 'range-filter': 'filter', 'check-range': 'filter', 'date-filter': 'filter',
    'relative-period': 'filter', 'hierarchy-filter': 'filter', 'sorting-filters': 'filter',
};
function nativeObject(value) {
    if (!record(value))
        throw new FormMutationError(value == null ? 'Object reference not set to an instance of an object.' : "The node must be of type 'JsonObject'.");
    return value;
}
function controlType(control) {
    if (control.type == null)
        throw new FormMutationError('Object reference not set to an instance of an object.');
    return nativeFormNodeGetString(new NativeJsonElement(JSON.stringify(control.type)));
}
function bindingError(variables, owner, property, requiredType) {
    if (!variables || requiredType === undefined)
        return;
    const value = owner[property], binding = typeof value === 'string' ? value : null;
    if (!hasNativeFormText(binding))
        return { code: 'control_binding_required', message: `'${property}' requires a compatible '${requiredType}' variable.` };
    if (requiredType === 'filter') {
        const id = binding.startsWith('__filter_') ? binding.slice(9) : binding;
        if (!variables.filter.some(variable => variable.id === id))
            return { code: 'control_binding_invalid', message: `Filter variable '${binding}' is unavailable.` };
    }
    else if (binding.startsWith('__temp_')) {
        if (!variables.tempVars.some(variable => variable.id === binding.slice(7)))
            return { code: 'control_binding_invalid', message: `Temporary variable '${binding}' is unavailable.` };
    }
    else {
        const variable = variables.basic.find(variable => variable.id === binding);
        if (!variable)
            return { code: 'control_binding_invalid', message: `Binding '${binding}' requires a trusted '${requiredType}' variable.` };
        if (requiredType !== 'any' && variable.type !== requiredType)
            return { code: 'control_binding_type_mismatch',
                message: `Variable '${binding}' has type '${variable.type}'; the replacement requires '${requiredType}'. Supply another compatible variable.` };
    }
}
export function workflowControlBindingError(variables, type, binding) {
    return bindingError(variables, { binding }, 'binding', requiredTypes[type]);
}
/** Original replacement preparation: fresh native sample with compatible trusted binding and reusable presentation. */
export function prepareFormControlReplacement(existing, initial, schema, variables) {
    assertJson(existing);
    assertJson(initial);
    assertJson(schema);
    const replacement = structuredClone(initial), type = controlType(replacement);
    const properties = record(schema.configurations) ? schema.configurations : {};
    delete replacement.binding;
    if (type === 'daterange')
        delete nativeObject(replacement.attrs)['binding-date-range'];
    const binding = existing.binding;
    if (Object.hasOwn(properties, 'binding') && binding != null && !record(binding) && !Array.isArray(binding)) {
        replacement.binding = binding;
        if (bindingError(variables, replacement, 'binding', requiredTypes[type]))
            delete replacement.binding;
    }
    for (const property of ['label', 'nv_label', 'displayLabel', 'readonly'])
        if ((property === 'nv_label' || Object.hasOwn(properties, property)) && existing[property] != null)
            replacement[property] = structuredClone(existing[property]);
    if (existing.parentCol != null)
        replacement.parentCol = structuredClone(existing.parentCol);
    const common = existing.attrs == null ? undefined : nativeObject(existing.attrs).common;
    if (common != null)
        nativeObject(replacement.attrs).common = structuredClone(common);
    return replacement;
}
function controlIds(root) {
    const ids = new Set();
    const visit = (value) => {
        if (Array.isArray(value))
            value.forEach(visit);
        else if (record(value)) {
            if (value.id != null && !record(value.id) && !Array.isArray(value.id))
                ids.add(nativeFormNodeGetString(new NativeJsonElement(JSON.stringify(value.id))));
            if (Array.isArray(value.children))
                visit(value.children);
        }
    };
    visit(root);
    return ids;
}
/** Native binding, removed descendant references and complete compact HardValidator stage. No state is saved here. */
export function validateFormControlReplacement(form, existing, replacement, resources, variables) {
    assertJson(form);
    assertJson(existing);
    assertJson(replacement);
    const type = controlType(replacement);
    const error = bindingError(variables, replacement, 'binding', requiredTypes[type]);
    if (error)
        return error;
    if (type === 'daterange') {
        const attrs = nativeObject(replacement.attrs), error = bindingError(variables, attrs, 'binding-date-range', 'date');
        if (error)
            return error;
        const nodeText = (value) => value == null ? null : typeof value === 'string' ? value : JSON.stringify(value);
        if (nodeText(replacement.binding) === nodeText(attrs['binding-date-range']))
            return { code: 'control_binding_invalid', message: 'Date range requires two distinct date variables.' };
    }
    const remaining = controlIds(replacement);
    for (const removed of controlIds(existing))
        if (!remaining.has(removed)) {
            const references = formControlReferences(form, existing, removed);
            if (references.length)
                return { code: 'control_has_references', message: `Replacement removes referenced control '${removed}'.`, details: { references } };
        }
    const validation = validateCompactControlSubtree(replacement, { resources });
    if (!validation.valid)
        return { code: 'control_validation_failed', message: 'Replacement control failed validation.', details: { Issues: validation.issues } };
}
