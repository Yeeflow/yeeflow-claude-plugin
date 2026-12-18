import { exact, object, requireValue, text } from '../../../contracts/values.js';
import { validateCompactControlSubtree } from '../form/compact.js';
import { initializeFormControlWithIdAllocator } from '../form/control-state.js';
import { nativeSublistFieldControlMappings } from '../form/native-sublist-configuration.js';
const standaloneFieldTypes = new Set(['text', 'number', 'boolean', 'date', 'file']);
/** Standard rows use the Workflow listref as the source of field identities and types. */
export function buildStandardWorkflowSublist(configuration, variables, resources, nextId) {
    const input = exact(configuration, ['binding', 'label'], ['readonly'], 'sublist');
    const binding = text(input.binding, 'sublist.binding');
    const label = text(input.label, 'sublist.label');
    requireValue(input.readonly === undefined || typeof input.readonly === 'boolean', 'InvalidSublistReadonly', binding);
    const variable = variables.basic.find(entry => entry.id === binding && entry.type === 'list');
    const reference = variable && variables.listref.find(entry => entry.id === variable.value);
    requireValue(reference && reference.fields.length > 0 && reference.fields.length <= 50, 'WorkflowSublistBindingRequired', binding);
    const readonly = input.readonly === true;
    const control = initializeFormControlWithIdAllocator('list', resources, nextId);
    const id = text(control.id, 'sublist.id');
    Object.assign(control, { binding, label, readonly, displayLabel: [null, true] });
    const attrs = object(control.attrs, 'sublist.attrs');
    const listFields = reference.fields.map(field => {
        const controlType = nativeSublistFieldControlMappings.get(field.type)?.Default;
        requireValue(controlType && standaloneFieldTypes.has(field.type), 'WorkflowSublistFieldRequiresDedicatedConfiguration', field.id);
        const editor = initializeFormControlWithIdAllocator(controlType, resources, nextId);
        Object.assign(editor, { binding: field.id, label: field.name, readonly });
        Object.assign(object(editor.attrs, 'sublist.editor.attrs'), {
            list_field: true, list_field_binding: binding, list_control_id: id,
        });
        const result = validateCompactControlSubtree(editor, { resources });
        requireValue(result.valid, 'WorkflowSublistEditorInvalid', `${field.id}: ${result.issues.map(issue => issue.message).join(', ')}`);
        return { idx: nextId(), id: field.id, name: field.name, type: field.type, editable: !readonly, control: editor };
    });
    Object.assign(attrs, {
        'list-pattern': 'standard', 'list-fields': listFields,
        'list-variables': listFields.map(({ control: editor, ...metadata }) => metadata),
        list_row_disable_add: readonly, list_row_disable_remove: readonly,
    });
    return control;
}
