import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { resolveNativeFormRoot } from './native-control-query.js';
/** Complete original FormDefinitionValidator structure pass, preserving one ordinal ID set per tree. */
export function validateNativeFormControlStructure(controls, path, requireIds = true) {
    const errors = [], ids = new Set();
    function validate(nodes, parentPath) {
        for (let index = 0; index < nodes.count; index++) {
            const itemPath = `${parentPath ?? ''}[${index}]`, control = nodes.getAt(index);
            if (!(control instanceof Obj)) {
                errors.push(`${itemPath} must be an object.`);
                continue;
            }
            const type = control.get('type'), typeName = type instanceof Val ? type.tryGetValue(nativeJsonDomTypes.string) : null;
            if (!typeName?.success || typeName.value === null || isBuilderWhitespace(typeName.value))
                errors.push(`${itemPath} must contain a non-empty type.`);
            if (requireIds) {
                const id = control.get('id'), idValue = id instanceof Val ? id.tryGetValue(nativeJsonDomTypes.string) : null;
                if (!idValue?.success || idValue.value === null || isBuilderWhitespace(idValue.value))
                    errors.push(`${itemPath} must contain a non-empty id.`);
                else if (ids.has(idValue.value))
                    errors.push(`Duplicate control id '${idValue.value}'.`);
                else
                    ids.add(idValue.value);
            }
            const children = control.get('children');
            if (children instanceof Arr)
                validate(children, `${itemPath}['children']`);
            else if (children !== null)
                errors.push(`${itemPath}['children'] must be an array.`);
        }
    }
    validate(n(controls), path);
    return errors;
}
export function normalizeNativeNewFormDefinition(definition, isNew) {
    if (isNew)
        removeNativeEmptyFormTemplatePlaceholders(definition);
}
/** Entire original RemoveEmptyTemplatePlaceholders/NormalizeChildren on the original physical Node tree. */
export function removeNativeEmptyFormTemplatePlaceholders(definition) {
    if (!(n(definition).get('formDef') instanceof Obj) && !(n(definition).get('formdef') instanceof Obj) && !(n(definition).get('children') instanceof Arr))
        return;
    const root = resolveNativeFormRoot(definition), children = root.get('children');
    if (children instanceof Arr)
        normalizeChildren(children);
}
function normalizeChildren(children) {
    for (let index = children.count - 1; index >= 0; index--) {
        const control = children.getAt(index);
        if (!(control instanceof Obj))
            continue;
        const nested = control.get('children');
        if (nested instanceof Arr)
            normalizeChildren(nested);
        const label = readLabel(control);
        if (label === 'section_title_text' || label === 'section_title_description') {
            if (!hasTitleValue(control))
                children.removeAt(index);
            continue;
        }
        if (label === 'Operations' || label === 'section_content_area') {
            const contents = control.get('children');
            if (!(contents instanceof Arr) || contents.count === 0)
                children.removeAt(index);
            continue;
        }
        if (label === 'section_title_area') {
            const hasTitle = containsLabelWithValue(control, 'section_title_text') || containsLabelWithValue(control, 'section_title_description');
            const hasOperations = containsNonEmptyOperations(control);
            if (!hasTitle && !hasOperations)
                children.removeAt(index);
        }
    }
}
function containsLabelWithValue(root, label) { const control = findByLabel(root, label); return control !== null && hasTitleValue(control); }
function containsNonEmptyOperations(root) { const children = findByLabel(root, 'Operations')?.get('children'); return children instanceof Arr && children.count > 0; }
function findByLabel(node, label) {
    if (node instanceof Obj) {
        if (readLabel(node) === label)
            return node;
        for (const [, child] of node) {
            const found = findByLabel(child, label);
            if (found !== null)
                return found;
        }
    }
    else if (node instanceof Arr)
        for (const child of node) {
            const found = findByLabel(child, label);
            if (found !== null)
                return found;
        }
    return null;
}
function readLabel(control) { const value = control.get('nv_label'), label = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null; return label?.success ? label.value : null; }
function hasTitleValue(control) {
    const attrs = control.get('attrs'), headc = attrs instanceof Obj ? attrs.get('headc') : null, title = headc instanceof Obj ? headc.get('title') : null;
    return hasMeaningfulValue(title instanceof Obj ? title.get('value') : null) || hasMeaningfulValue(title instanceof Obj ? title.get('variable') : null);
}
function hasMeaningfulValue(value) {
    if (value === null)
        return false;
    if (value instanceof Val) {
        const text = value.tryGetValue(nativeJsonDomTypes.string);
        if (text.success)
            return text.value !== null && !isBuilderWhitespace(text.value);
    }
    if (value instanceof Arr) {
        if (value.count === 0)
            return false;
        for (const child of value)
            if (hasMeaningfulValue(child))
                return true;
        return false;
    }
    if (value instanceof Obj) {
        if (value.count === 0)
            return false;
        for (const [, child] of value)
            if (hasMeaningfulValue(child))
                return true;
        return false;
    }
    return true;
}
