import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { normalizeNewFormDefinition, validateFormControlStructure } from '../form/structure.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonempty = (v) => typeof v === 'string' && v.trim().length > 0;
/** Exact DashboardFormValidateTool stage; complete control structure is delegated to the common form validator. */
export function validateCompleteDashboardForm(input, resources, isNew = false) {
    const definition = normalizeNewFormDefinition(input, isNew);
    if (!Array.isArray(definition.children))
        return { definition, valid: false, code: 'dashboard_form_validation_failed', message: 'Dashboard form must contain a children array.' };
    if (!resources.some(r => r.relativePath === 'schemas/dashboard/form/schema.json'))
        return { definition, valid: false, code: 'dashboard_schema_not_found', message: 'Dashboard Form schema was not found.' };
    requireFixedResource(resources, 'schemas/dashboard/form/schema.json', 'Schema');
    const errors = validateFormControlStructure(definition.children, "$['children']");
    for (const property of ['tempVars', 'filterVars']) {
        const vars = definition[property];
        if (vars == null)
            continue;
        if (!Array.isArray(vars)) {
            errors.push(`$['${property}'] must be an array or null.`);
            continue;
        }
        const ids = new Set();
        for (const v of vars) {
            const id = object(v) ? v.id : undefined;
            if (!nonempty(id) || ids.has(String(id)))
                errors.push(`$['${property}'] contains a missing or duplicate id.`);
            else
                ids.add(String(id));
        }
    }
    const actions = definition.actions;
    if (actions != null && !Array.isArray(actions))
        errors.push("$['actions'] must be an array or null.");
    else if (Array.isArray(actions))
        for (const action of actions)
            if (!object(action) || action.id == null || typeof action.id === 'object')
                errors.push('Each Action must be an object with an id.');
    const onLoad = object(definition.formAction) ? definition.formAction.onLoad : undefined;
    if (typeof onLoad === 'string' && (!Array.isArray(actions) || !actions.some(action => object(action) && action.id === onLoad)))
        errors.push('formAction.onLoad must reference an Action in actions.');
    return errors.length ? { definition, valid: false, code: 'dashboard_form_validation_failed', message: errors.join('; '), errors } : { definition, valid: true };
}
export function dashboardNeedsInitialization(definition) {
    return definition == null || object(definition) && (!Object.hasOwn(definition, 'children') || definition.children === null || Array.isArray(definition.children) && definition.children.length === 0);
}
/** Sample identity generation follows SampleJsonIdRegenerator; Formula exprType references remain untouched. */
export function initializeCompleteDashboardForm(title, description, resources, nextId) {
    if (!resources.some(r => r.relativePath === 'samples/dashboard/form/default.json'))
        return null;
    const definition = JSON.parse(requireFixedResource(resources, 'samples/dashboard/form/default.json', 'Sample').content);
    const visit = (v) => {
        if (Array.isArray(v))
            for (const child of v)
                visit(child);
        else if (object(v)) {
            if (Object.hasOwn(v, 'id') && !Object.hasOwn(v, 'exprType'))
                v.id = nextId();
            for (const child of Object.values(v))
                visit(child);
        }
    };
    visit(definition);
    definition.title = title;
    const heading = (v, label) => {
        if (!object(v))
            return undefined;
        if (v.nv_label === label)
            return v;
        if (Array.isArray(v.children))
            for (const child of v.children) {
                const found = heading(child, label);
                if (found)
                    return found;
            }
        return undefined;
    };
    for (const [label, value] of [['page_title_text', title], ['page_title_description', description?.trim() ?? '']]) {
        const control = heading(definition, label), attrs = control?.attrs, headc = object(attrs) ? attrs.headc : undefined, headTitle = object(headc) ? headc.title : undefined;
        if (object(headTitle) && Object.hasOwn(headTitle, 'value'))
            headTitle.value = value;
    }
    return definition;
}
