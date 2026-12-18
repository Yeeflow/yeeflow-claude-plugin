import { hasNativeFormText, trimNativeFormText } from '../form/native-text.js';
import { object, requireValue } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { formIdAllocator, regenerateFormSampleIds, regenerateInsertedControlIds } from '../form/identities.js';
import { findFormControl, formRoot, requireFormMutation } from '../form/mutations.js';
import { dataListFieldControl, dataListWorkflowFieldControl, resolveDataListFormField } from './field-control.js';
export const LIST_FORM_SECTION_SAMPLE = 'samples/dashboard/layout/section-template-1-column-w-grid.json';
export const PUBLIC_FORM_SECTION_SAMPLE = 'samples/dashboard/layout/section-template-1-column.json';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const optionalString = (value) => typeof value === 'string' ? value : null;
function summarize(value) {
    if (Array.isArray(value))
        return value.map(summarize);
    if (!record(value) || !Object.hasOwn(value, 'type'))
        return {};
    return { id: optionalString(value.id), type: optionalString(value.type), label: value.label ?? null,
        nv_label: optionalString(value.nv_label), binding: optionalString(value.binding), fieldID: optionalString(value.fieldID),
        isSystem: typeof value.isSystem === 'boolean' ? value.isSystem : null,
        children: Array.isArray(value.children) ? value.children.map(summarize) : [] };
}
/** Full native initialization stage. The authoritative default is a starting point for arbitrary later edits. */
export function initializeDataListForm(title, description, publicForm, resources, ids) {
    requireFormMutation(hasNativeFormText(title), "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'title')");
    const path = publicForm ? 'samples/datalist/publicform/form/default.json' : 'samples/datalist/form/default.json';
    const definition = structuredClone(object(JSON.parse(requireFixedResource(resources, path, 'Sample').content), path));
    regenerateFormSampleIds(definition, typeof ids === 'function' ? ids : formIdAllocator(ids));
    definition.title = trimNativeFormText(title);
    if (publicForm) {
        const headings = new Map([['public_form_title_text', definition.title], ['public_form_description', description == null ? '' : trimNativeFormText(description)]]);
        function visit(value) {
            if (Array.isArray(value)) {
                value.forEach(visit);
                return;
            }
            if (!record(value))
                return;
            const heading = typeof value.nv_label === 'string' ? headings.get(value.nv_label) : undefined;
            if (heading !== undefined && record(value.attrs ?? null) && record(value.attrs.headc ?? null)) {
                const head = value.attrs.headc;
                if (record(head.title ?? null))
                    head.title.value = heading;
                else
                    head.value = heading;
                headings.delete(String(value.nv_label));
            }
            Object.values(value).forEach(visit);
        }
        visit(definition.children ?? null);
    }
    return { definition, content: { initialized: true, title: definition.title, controls: summarize(definition.children ?? null) } };
}
/** Inserts complete native controls. Embedded attrs and collections remain intact. */
export function insertDataListFormControls(value, controls, ids, insertion = {}) {
    requireValue(controls.length > 0, 'EmptyFormControls', 'At least one control is required.');
    requireFormMutation(insertion.beforeControlId == null || insertion.afterControlId == null, 'Provide at most one insertion anchor.');
    const definition = structuredClone(object(value, 'form')), root = formRoot(definition), children = root.children;
    let target = children;
    if (hasNativeFormText(insertion.parentControlId)) {
        const parent = findFormControl(children, trimNativeFormText(insertion.parentControlId), root)?.control;
        requireFormMutation(parent, `Data List Form parent control '${insertion.parentControlId}' was not found.`);
        if (!Array.isArray(parent.children))
            parent.children = [];
        target = parent.children;
    }
    let index = target.length;
    const anchor = insertion.beforeControlId ?? insertion.afterControlId;
    if (hasNativeFormText(anchor)) {
        index = target.findIndex(child => record(child) && child.id === trimNativeFormText(anchor));
        requireFormMutation(index >= 0, `Data List Form insertion anchor '${anchor}' was not found under the target parent.`);
        if (insertion.beforeControlId == null)
            index++;
    }
    const nextId = formIdAllocator(ids), added = [];
    for (const value of controls) {
        const control = structuredClone(object(value, 'control'));
        const owners = [];
        function collect(node) {
            if (hasNativeFormText(node.id) && Array.isArray((record(node.attrs ?? null) ? node.attrs : {})['list-fields']))
                owners.push({ control: node, id: node.id });
            if (Array.isArray(node.children))
                for (const child of node.children)
                    if (record(child))
                        collect(child);
        }
        collect(control);
        regenerateInsertedControlIds(control, nextId);
        for (const owner of owners) {
            const attrs = owner.control.attrs;
            for (const field of attrs['list-fields']) {
                if (!record(field) || !record(field.control ?? null))
                    continue;
                const editor = field.control.attrs;
                if (record(editor ?? null) && editor.list_control_id === owner.id)
                    editor.list_control_id = owner.control.id;
            }
        }
        added.push(String(control.id));
        target.splice(index++, 0, control);
    }
    return { definition, content: { added, parentControlId: insertion.parentControlId ?? null } };
}
/** Complete trusted field conversion and insertion; each field can allocate all native sublist editors. */
export function insertDataListFormFields(value, fields, references, allocations, insertedIds, insertion = {}, workflowForm = false, readonlyOverride, properties = []) {
    requireFormMutation(references.length > 0, "At least one Data List field is required. (Parameter 'fields')");
    requireValue(allocations.length === references.length, 'InvalidFormFieldAllocations', 'fields/allocations');
    requireFormMutation(Array.isArray(properties), "properties must be a JSON array. (Parameter 'properties')");
    const propertyOverrides = [];
    for (const property of properties) {
        requireFormMutation(record(property) && typeof property.path === 'string' && Object.hasOwn(property, 'value'), "Each property must contain path and value. (Parameter 'properties')");
        const path = property.path === '/label' ? '/label_cus' : property.path;
        requireFormMutation(path === '/readonly' || path === '/label_cus', "Supported property paths are /readonly and /label_cus. (Parameter 'properties')");
        requireFormMutation(path !== '/readonly' || typeof property.value === 'boolean', "/readonly requires a boolean value. (Parameter 'properties')");
        requireFormMutation(path !== '/label_cus' || typeof property.value === 'string', "/label_cus requires a string value. (Parameter 'properties')");
        propertyOverrides.push({ path, value: property.value });
    }
    const resolved = [];
    const controls = references.map((reference, index) => {
        const field = resolveDataListFormField(fields, reference), allocation = allocations[index];
        const control = workflowForm ? dataListWorkflowFieldControl(field, allocation.controlId)
            : dataListFieldControl(field, allocation.controlId, formIdAllocator(allocation.uuids ?? []));
        if (workflowForm) {
            control.nv_label = `field_${field.FieldName}`;
            if (['textarea', 'richtext', 'list', 'collection', 'comments', 'kanban', 'gantt', 'table-v2'].includes(field.Type)) {
                const attrs = control.attrs;
                if (!record(attrs.common ?? null))
                    attrs.common = {};
                attrs.common.grid = { position: [null, { type: '2', cStart: 1, cEnd: -1 }] };
            }
        }
        if (readonlyOverride != null)
            control.readonly = readonlyOverride;
        for (const property of propertyOverrides)
            control[property.path.slice(1)] = structuredClone(property.value);
        if (Object.hasOwn(control, 'label_cus')) {
            delete control.label_var;
            if (!hasNativeFormText(optionalString(control.label_cus)))
                delete control.label_cus;
        }
        resolved.push({ reference, field: field.InternalName, fieldName: field.FieldName });
        return control;
    });
    const result = insertDataListFormControls(value, controls, insertedIds, insertion);
    return { definition: result.definition, content: { added: result.content.added, fields: resolved, parentControlId: insertion.parentControlId ?? null } };
}
