import { assertJson, object, requireValue } from '../../../contracts/values.js';
/** Mirrors FormControlTreeWalker.Traverse, including objects without a control type or ID. */
function visitControls(root, visit) {
    if (Array.isArray(root))
        return root.some(child => visitControls(child, visit));
    if (root === null || typeof root !== 'object')
        return false;
    const control = object(root, 'control');
    return visit(control) || (Array.isArray(control.children) && visitControls(control.children, visit));
}
function removeRequestSubmitAction(definition) {
    const bindings = definition.formAction;
    if (bindings === null || typeof bindings !== 'object' || Array.isArray(bindings))
        return;
    const formAction = object(bindings, 'formAction'), actionId = formAction.onSubmit;
    if (typeof actionId !== 'string')
        return;
    delete formAction.onSubmit;
    if (!actionId.trim() || Object.values(formAction).some(value => value === actionId))
        return;
    const referenced = visitControls(definition.children, control => {
        const attrs = control.attrs;
        if (attrs === null || typeof attrs !== 'object' || Array.isArray(attrs))
            return false;
        const attributes = object(attrs, 'attrs');
        return ['control_event_rule', 'input_change_action', 'control_action'].some(key => attributes[key] === actionId);
    });
    if (referenced || !Array.isArray(definition.actions))
        return;
    for (let index = definition.actions.length - 1; index >= 0; index--) {
        const action = definition.actions[index];
        if (action === null || typeof action !== 'object' || Array.isArray(action))
            continue;
        const id = object(action, 'action').id;
        requireValue(id === undefined || id === null || typeof id === 'string', 'InvalidWorkflowActionId', 'actions/id');
        if (id === actionId)
            definition.actions.splice(index, 1);
    }
}
/** Complete CopyWithNewId transformation. Only the root Form ID is regenerated. */
export function copyWorkflowForm(source, formName, formType, newFormId, isRequestForm = source.type === 1) {
    assertJson(source);
    requireValue(formType === 2 || formType === 5, 'workflow_form_type_not_supported', 'formType');
    requireValue(typeof formName === 'string' && !!formName.trim(), 'InvalidString', 'formName');
    requireValue(typeof newFormId === 'string' && !!newFormId.trim(), 'InvalidString', 'newFormId');
    const copied = structuredClone(source);
    copied.id = newFormId;
    copied.type = formType;
    copied.title = formName;
    const definition = object(copied.formdef, 'formdef');
    definition.title = formName;
    definition.pagetype = formType;
    if (isRequestForm) {
        removeRequestSubmitAction(definition);
        visitControls(definition.children, control => { control.readonly = true; return false; });
    }
    return copied;
}
/** The unique target of the same role and trimmed title is reused before locating the source. */
export function planWorkflowFormCopy(forms, sourceFormId, formName, formType, newFormId) {
    assertJson(forms);
    requireValue(typeof sourceFormId === 'string' && !!sourceFormId.trim(), 'InvalidString', 'sourceFormId');
    requireValue(typeof formName === 'string' && !!formName.trim(), 'InvalidString', 'formName');
    requireValue(formType === 2 || formType === 5, 'workflow_form_type_not_supported', 'formType');
    const title = formName.trim(), sourceId = sourceFormId.trim();
    const existing = forms.filter(form => form.type === formType && form.title?.trim() === title);
    requireValue(existing.length <= 1, 'duplicate_workflow_form_name', existing.map(form => form.id).join(', '));
    if (existing.length === 1)
        return { copied: false, reused: true, form: structuredClone(existing[0]) };
    const sources = forms.filter(form => form.id === sourceId);
    requireValue(sources.length > 0, 'workflow_form_not_found', sourceId);
    requireValue(sources.length === 1, 'DuplicateWorkflowSourceForm', sourceId);
    return { copied: true, reused: false, form: copyWorkflowForm(sources[0], title, formType, newFormId) };
}
