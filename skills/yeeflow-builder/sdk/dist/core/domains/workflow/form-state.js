import { object, text } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { formIdAllocator, regenerateFormSampleIds } from '../form/identities.js';
import { requireFormMutation } from '../form/mutations.js';
const record = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
function project(value) {
    requireFormMutation(record(value), 'Every form child must be a control object.');
    const id = typeof value.id === 'string' && value.id.trim() ? value.id : undefined;
    const type = typeof value.type === 'string' && value.type.trim() ? value.type : undefined;
    requireFormMutation(id, 'Form object must contain a non-empty id.');
    requireFormMutation(type, 'Form object must contain a non-empty type.');
    return { id, type, label: value.label ?? null, nv_label: value.nv_label ?? null, children: Array.isArray(value.children) ? value.children.map(project) : [] };
}
function result(definition) {
    requireFormMutation(record(definition.formdef) && Array.isArray(definition.formdef.children), 'Workflow Form must contain a children array.');
    return { definition, content: { initialized: true, title: definition.title, formType: definition.type, controls: definition.formdef.children.map(project) } };
}
/** FormInitTool including reserved native identity, complete reference rewriting, and durable-state reuse. */
export function initializeWorkflowForm({ ids, ...input }) {
    return initializeWorkflowFormWithIdAllocator(input, formIdAllocator(ids));
}
export function initializeWorkflowFormWithIdAllocator(input, nextId) {
    const name = text(input.name, 'formName').trim();
    requireFormMutation([1, 2, 5].includes(input.type), 'Form type must be 1 (request), 2 (task), or 5 (print).');
    if (input.reservedId != null && input.existing != null) {
        const definition = structuredClone(object(input.existing, 'form'));
        requireFormMutation(definition.id === input.reservedId && record(definition.formdef) && Array.isArray(definition.formdef.children), 'Reserved Form state has an invalid identity or structure.');
        return result(definition);
    }
    const file = input.sampleFile?.trim() || 'default.json';
    requireFormMutation(!/[\\/]/.test(file) && file !== '.' && file !== '..', 'sampleFile must be a file name in samples/workflow/form.');
    const path = `samples/workflow/form/${file}`, definition = structuredClone(object(JSON.parse(requireFixedResource(input.resources, path, 'Sample').content), path));
    requireFormMutation(record(definition.formdef), `Workflow form sample '${file}' must contain a formdef object.`);
    if (input.reservedId == null)
        regenerateFormSampleIds(definition, nextId);
    else {
        const ids = new Map();
        function collect(value) {
            if (Array.isArray(value)) {
                value.forEach(collect);
                return;
            }
            if (!record(value))
                return;
            if (typeof value.id === 'string' && !ids.has(value.id))
                ids.set(value.id, nextId());
            Object.values(value).forEach(collect);
        }
        collect(definition);
        if (typeof definition.id === 'string')
            ids.set(definition.id, input.reservedId);
        function rewrite(value) {
            if (Array.isArray(value)) {
                value.forEach((child, index) => { if (typeof child === 'string' && ids.has(child))
                    value[index] = ids.get(child);
                else
                    rewrite(child); });
                return;
            }
            if (!record(value))
                return;
            for (const [key, child] of Object.entries(value))
                if (typeof child === 'string' && ids.has(child))
                    value[key] = ids.get(child);
                else
                    rewrite(child);
        }
        rewrite(definition);
        definition.id = input.reservedId;
    }
    const titles = new Map([['page_title_text', name], ['page_title_description', input.description?.trim() ?? '']]);
    function headings(value) {
        if (Array.isArray(value)) {
            value.forEach(headings);
            return;
        }
        if (!record(value))
            return;
        const label = typeof value.nv_label === 'string' ? value.nv_label : undefined, heading = label === undefined ? undefined : titles.get(label);
        if (heading !== undefined) {
            if (record(value.attrs) && record(value.attrs.headc) && record(value.attrs.headc.title))
                value.attrs.headc.title.value = heading;
            titles.delete(label);
        }
        if (Array.isArray(value.children))
            headings(value.children);
    }
    headings(definition.formdef);
    definition.type = input.type;
    definition.title = name;
    definition.formdef.pagetype = input.type;
    definition.formdef.title = name;
    return result(definition);
}
