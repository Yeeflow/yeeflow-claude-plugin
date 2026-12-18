import { assertJson, object, requireValue, text } from '../../../contracts/values.js';
import { FormMutationError, requireFormMutation } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
export { FormMutationError, requireFormMutation, formPointerSet } from './mutation-primitives.js';
export { applyFormActionArtifact as applyFormAction } from './actions.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export function formRoot(definition) {
    const root = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef : Array.isArray(definition.children) ? definition : undefined;
    requireValue(root && Array.isArray(root.children), 'InvalidFormRoot', 'Form definition must contain a formDef/formdef object or a root children array.');
    return root;
}
/** Default structural children only. Native embedded objects/collections remain intact. */
export function findFormControl(children, id, parent) {
    const normalized = trimNativeFormText(text(id, 'controlId'));
    for (const [index, value] of children.entries()) {
        if (!record(value))
            continue;
        if (value.id === normalized)
            return { control: value, parent, siblings: children, index };
        if (Array.isArray(value.children)) {
            const found = findFormControl(value.children, normalized, value);
            if (found)
                return found;
        }
    }
}
const parentId = (parent, root) => hasNativeFormText(parent?.id) ? parent.id : hasNativeFormText(root.id) ? root.id : 'formdef';
function read(value) {
    assertJson(value);
    const definition = structuredClone(object(value, 'form')), root = formRoot(definition);
    return { definition, root, children: root.children };
}
export function formControlReferences(definition, target, id) {
    const paths = [];
    function visit(value, path) {
        if (value === target)
            return;
        if (Array.isArray(value))
            value.forEach((child, index) => visit(child, `${path}/${index}`));
        else if (record(value))
            for (const [key, child] of Object.entries(value)) {
                if (key !== 'id' && child === id)
                    paths.push(`${path}/${key}`);
                visit(child, `${path}/${key}`);
            }
    }
    visit(definition, '$');
    return [...new Set(paths)];
}
export function deleteFormControl(value, controlId) {
    requireFormMutation(hasNativeFormText(controlId), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')");
    const { definition, root, children } = read(value), id = trimNativeFormText(controlId), location = findFormControl(children, id, root);
    requireFormMutation(location, `Form control '${id}' was not found.`);
    const references = formControlReferences(definition, location.control, id);
    if (references.length)
        throw new FormMutationError(`Control '${id}' is referenced by other form properties and cannot be deleted.`, 'control_has_references', { controlId: id, references });
    location.siblings.splice(location.index, 1);
    return { definition, content: { deleted: true, id, parentId: parentId(location.parent, root), index: location.index } };
}
export function moveFormControl(value, controlId, destinationId, beforeControlId, afterControlId) {
    requireFormMutation(hasNativeFormText(controlId), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')");
    requireFormMutation(hasNativeFormText(destinationId), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'parentId')");
    requireFormMutation(!hasNativeFormText(beforeControlId) || !hasNativeFormText(afterControlId), 'Provide at most one of beforeControlId or afterControlId.');
    const { definition, root, children } = read(value), id = trimNativeFormText(controlId), parent = trimNativeFormText(destinationId);
    const reference = hasNativeFormText(beforeControlId) ? trimNativeFormText(beforeControlId) : hasNativeFormText(afterControlId) ? trimNativeFormText(afterControlId) : null, after = reference !== null && hasNativeFormText(afterControlId);
    const source = findFormControl(children, id, root);
    requireFormMutation(source, `Form control '${id}' was not found.`);
    const destination = parent === 'formdef' || parent === parentId(root, root) ? root : findFormControl(children, parent, root)?.control
        ?? (reference ? findFormControl(children, reference, root)?.parent : undefined);
    requireFormMutation(destination, `Destination parent '${parent}' was not found.`);
    requireFormMutation(Array.isArray(destination.children), `Destination parent '${parent}' does not contain a children array.`);
    requireFormMutation(source.control !== destination && !findFormControl(Array.isArray(source.control.children) ? source.control.children : [], parent, source.control), 'A control cannot be moved into itself or one of its descendants.');
    const from = { parentId: parentId(source.parent, root), index: source.index };
    source.siblings.splice(source.index, 1);
    const target = destination.children;
    let index = target.length;
    if (reference) {
        index = target.findIndex(child => record(child) && child.id === reference);
        requireFormMutation(index >= 0, `Reference control '${reference}' is not a direct child of destination parent '${parent}'.`);
        if (after)
            index++;
    }
    target.splice(index, 0, source.control);
    return { definition, content: { id, from, to: { parentId: parentId(destination, root), index, referenceId: reference, position: reference ? after ? 'after' : 'before' : 'append' } } };
}
export function formPointerGet(value, pointer) {
    if (['', '#', '$', '/'].includes(pointer))
        return value;
    const normalized = pointer.startsWith('#') ? pointer.slice(1) : pointer;
    requireValue(normalized.startsWith('/'), 'InvalidFormPointer', pointer);
    let current = value;
    for (const part of normalized.split('/').filter(Boolean).map(key => key.replace(/~1/g, '/').replace(/~0/g, '~'))) {
        if (record(current))
            current = current[part];
        else if (Array.isArray(current) && /^\s*[+-]?\d+\s*$/.test(part))
            current = current[Number(part)];
        else
            return undefined;
    }
    return current;
}
/** Native setters navigate object properties; responsive arrays are replaced as complete values. */
export function formPointerRemove(value, pointer) {
    requireFormMutation(hasNativeFormText(pointer) && pointer.startsWith('/') && !pointer.split('/').slice(1).some(key => !key), `'${pointer}' is not a valid non-root JSON Pointer. (Parameter 'pointer')`);
    const parts = pointer.slice(1).split('/').map(key => key.replace(/~1/g, '/').replace(/~0/g, '~'));
    let current = value;
    for (const key of parts.slice(0, -1)) {
        current = record(current) ? current[key] : undefined;
        if (current == null)
            return;
    }
    if (record(current))
        delete current[parts.at(-1)];
}
