import { assertJson, object } from '../../../contracts/values.js';
const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const present = (v) => v !== undefined && v !== null;
const nonblank = (v) => typeof v === 'string' && !!v.trim();
/** FormDefinitionValidator uses one ID set for a single control tree, with opaque string IDs. */
export function validateFormControlStructure(controls, path, requireIds = true) {
    const errors = [], ids = new Set();
    function visit(nodes, parentPath) {
        for (let index = 0; index < nodes.length; index++) {
            const node = nodes[index], location = `${parentPath}[${index}]`;
            if (!record(node)) {
                errors.push(`${location} must be an object.`);
                continue;
            }
            if (!nonblank(node.type))
                errors.push(`${location} must contain a non-empty type.`);
            if (requireIds) {
                if (!nonblank(node.id))
                    errors.push(`${location} must contain a non-empty id.`);
                else if (ids.has(node.id))
                    errors.push(`Duplicate control id '${node.id}'.`);
                else
                    ids.add(node.id);
            }
            if (Array.isArray(node.children))
                visit(node.children, `${location}['children']`);
            else if (present(node.children))
                errors.push(`${location}['children'] must be an array.`);
        }
    }
    visit(controls, path);
    return errors;
}
const meaningful = (v) => {
    if (!present(v))
        return false;
    if (typeof v === 'string')
        return !!v.trim();
    if (Array.isArray(v))
        return v.some(meaningful);
    if (record(v))
        return Object.values(v).some(meaningful);
    return true;
};
function titleValue(control) {
    const attrs = control.attrs, head = record(attrs) ? attrs.headc : undefined, title = record(head) ? head.title : undefined;
    return record(title) && (meaningful(title.value) || meaningful(title.variable));
}
function findByLabel(root, label) {
    if (record(root)) {
        if (root.nv_label === label)
            return root;
        for (const child of Object.values(root)) {
            const found = findByLabel(child, label);
            if (found)
                return found;
        }
    }
    else if (Array.isArray(root))
        for (const child of root) {
            const found = findByLabel(child, label);
            if (found)
                return found;
        }
    return undefined;
}
function normalizeChildren(children) {
    for (let i = children.length - 1; i >= 0; i--) {
        const control = children[i];
        if (!record(control))
            continue;
        if (Array.isArray(control.children))
            normalizeChildren(control.children);
        const label = typeof control.nv_label === 'string' ? control.nv_label : undefined;
        if (label === 'section_title_text' || label === 'section_title_description') {
            if (!titleValue(control))
                children.splice(i, 1);
            continue;
        }
        if (label === 'Operations' || label === 'section_content_area') {
            if (!Array.isArray(control.children) || control.children.length === 0)
                children.splice(i, 1);
            continue;
        }
        if (label === 'section_title_area') {
            const title = findByLabel(control, 'section_title_text'), description = findByLabel(control, 'section_title_description'), operations = findByLabel(control, 'Operations');
            if (!(title && titleValue(title)) && !(description && titleValue(description)) && !(operations && Array.isArray(operations.children) && operations.children.length > 0))
                children.splice(i, 1);
        }
    }
}
/** Returns a validation/edit copy; existing definitions are retained when isNew is false. */
export function normalizeNewFormDefinition(value, isNew) {
    assertJson(value);
    const definition = structuredClone(object(value, 'form'));
    if (!isNew)
        return definition;
    const root = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef : Array.isArray(definition.children) ? definition : undefined;
    if (root && Array.isArray(root.children))
        normalizeChildren(root.children);
    return definition;
}
