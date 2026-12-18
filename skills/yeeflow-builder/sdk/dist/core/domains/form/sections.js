import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { requireFormMutation, formPointerSetNode } from './mutation-primitives.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { readFormPropertyResource } from './property-resource.js';
import { formIdAllocator, regenerateFormSampleIds } from './identities.js';
import { buildFormControlWithIdAllocator, setFormControlOneRow } from './control-build.js';
import { dataListWorkflowFieldControl, resolveDataListFormField } from '../list/field-control.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeFormNodeString } from './node-values.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const object = (value) => { requireFormMutation(record(value), "The node must be of type 'JsonObject'."); return value; };
const array = (value) => { requireFormMutation(Array.isArray(value), "The node must be of type 'JsonArray'."); return value; };
// Element checks occur before the original BuildAsync contract parses a control.
function elementObject(value) {
    if (!record(value))
        new NativeJsonElement(JSON.stringify(value)).tryGetProperty('type');
    return value;
}
function elementString(value) { return new NativeJsonElement(JSON.stringify(value)).getString(); }
function optional(value) { return typeof value === 'string' ? trimNativeFormText(value) : ''; }
function parseContents(value) {
    requireFormMutation(Array.isArray(value) && value.length > 0, "contents must be a non-empty JSON array. (Parameter 'contents')");
    return value.map(item => {
        if (item === null)
            return null;
        requireFormMutation(record(item), "Each contents item must be null or an object. (Parameter 'contents')");
        requireFormMutation(Array.isArray(item.controls), "Each contents object must contain a controls array. (Parameter 'contents')");
        return { title: optional(item.title), description: optional(item.description), controls: structuredClone(item.controls) };
    });
}
function single(values) {
    requireFormMutation(values.length <= 1, 'Sequence contains more than one matching element');
    return values[0];
}
function walk(root, visit, siblings, index) {
    if (Array.isArray(root)) {
        for (let i = 0; i < root.length; i++) {
            const found = walk(root[i], visit, root, i);
            if (found)
                return found;
        }
    }
    else if (record(root)) {
        if (visit(root, siblings, index))
            return root;
        if (Array.isArray(root.children))
            return walk(root.children, visit);
    }
    return undefined;
}
const find = (root, key, value) => root === undefined ? undefined : walk(root, control => control[key] === value);
function id(control, source) {
    requireFormMutation(hasNativeFormText(control.id), `${source} must contain a non-empty id.`);
    return control.id;
}
function resource(resources, path, message) {
    requireFormMutation(resources.some(resource => resource.relativePath === path), message);
    return readFormPropertyResource(requireFixedResource(resources, path, path.startsWith('schemas/') ? 'Schema' : 'Sample').content).value;
}
function sectionTemplate(name, resources, nextId) {
    const path = 'samples/workflow/form/section-template.json', raw = resource(resources, path, 'Workflow form section template was not found.');
    requireFormMutation(raw !== null, 'Workflow form section template must contain a JSON array.');
    const template = single(array(raw).filter(record).filter(template => template.id === name));
    requireFormMutation(template?.content != null, `Workflow form section template '${name}' was not found. (Parameter 'id')`);
    const section = structuredClone(object(template.content));
    regenerateFormSampleIds(section, nextId);
    return section;
}
function gridTemplate(columns, resources, nextId) {
    const name = columns === 3 ? '3-columns' : '2-columns', path = `samples/control/flex_grid/${columns}-column.json`;
    const raw = resource(resources, path, 'Workflow form grid template was not found.');
    requireFormMutation(raw != null && object(raw).content != null, `Workflow form grid template '${name}' was not found. (Parameter 'id')`);
    const grid = structuredClone(object(object(raw).content));
    regenerateFormSampleIds(grid, nextId);
    return grid;
}
function configureHeader(column, content) {
    let titleSiblings, titleIndex = -1;
    const area = walk(column, (control, siblings, index) => {
        if (control.nv_label !== 'section_title_area')
            return false;
        titleSiblings = siblings;
        titleIndex = index ?? -1;
        return true;
    });
    if (content === null || !content.title.length && !content.description.length) {
        if (titleSiblings && titleIndex >= 0)
            titleSiblings.splice(titleIndex, 1);
        return;
    }
    for (const [label, value] of [['section_title_text', content.title], ['section_title_description', content.description]]) {
        const heading = find(area, 'nv_label', label);
        const attrs = heading?.attrs == null ? undefined : object(heading.attrs);
        const headc = attrs?.headc == null ? undefined : object(attrs.headc);
        if (record(headc?.title))
            headc.title.value = value;
    }
}
function fieldControl(value, fields, nextId, oneRow) {
    if (typeof value.field !== 'string')
        return undefined;
    requireFormMutation(fields, 'A workflow form list field requires a datalist Context Frame.');
    const field = resolveDataListFormField(fields, value.field), control = dataListWorkflowFieldControl(field, nextId());
    if (oneRow)
        setFormControlOneRow(control);
    if (Object.hasOwn(value, 'properties')) {
        requireFormMutation(Array.isArray(value.properties), 'Control properties must be an array.');
        for (const rawProperty of value.properties) {
            const property = elementObject(rawProperty);
            requireFormMutation(typeof property.path === 'string' && Object.hasOwn(property, 'value') && !Object.hasOwn(property, 'requirement'), 'List field properties must specify path and value; delegated requirements are not supported.');
            requireFormMutation(!['/id', '/type', '/isListControl', '/identifier', '/InternalName', '/fieldID', '/binding'].includes(property.path), `List field property '${property.path}' cannot override field identity metadata.`);
            formPointerSetNode(control, property.path, property.value);
        }
    }
    control.nv_label = 'field_' + field.FieldName;
    return control;
}
/** Complete original section template/direct/delegation preparation; the host supplies the original fixed resource snapshot and trusted context. */
export async function prepareFormSection(value, templateId, contents, sectionKey, resources, ids, context) {
    return prepareFormSectionWithIdAllocator(value, templateId, contents, sectionKey, resources, formIdAllocator(ids), context);
}
export async function prepareFormSectionWithIdAllocator(value, templateId, contents, sectionKey, resources, nextId, context) {
    const requested = parseContents(contents);
    requireFormMutation(sectionKey === null || sectionKey.startsWith('section_') && sectionKey.length > 8 && !/[^A-Za-z0-9_]/.test(sectionKey), "sectionKey must use the format section_xxx_xxx. (Parameter 'sectionKey')");
    requireFormMutation(value !== null, 'Workflow form definition must be initialized before adding a section.');
    const definition = structuredClone(object(value)), content = definition.formdef === undefined ? undefined
        : walk(definition.formdef, control => control.type === 'container' && control.nv_label === 'content');
    requireFormMutation(content, 'Workflow form definition does not contain a content container.');
    requireFormMutation(content.children != null, 'Workflow form content container must contain a children array.');
    const children = array(content.children), existing = sectionKey === null ? undefined : single(children.filter(record).filter(section => section.nv_label === sectionKey));
    const reused = existing !== undefined, section = existing ?? sectionTemplate(templateId, resources, nextId);
    if (!reused && sectionKey !== null)
        section.nv_label = sectionKey;
    const columns = [];
    walk(section, control => { if (typeof control.nv_label === 'string' && ['content_card_wrapper', 'content_card_60_wrapper', 'content_card_40_wrapper'].includes(control.nv_label))
        columns.push(control); return false; });
    requireFormMutation(requested.length === columns.length, `contents must contain exactly ${columns.length} item(s) for the selected section template. (Parameter 'contents')`);
    if (requested.some(content => content !== null && content.controls.length > 0)) {
        const path = 'schemas/control/key-controls.json', keys = resource(resources, path, `Required control resource '${path}' was not found.`);
        requireFormMutation(keys !== null, `Key control list '${path}' must contain a JSON array.`);
        for (const rawKey of array(keys)) {
            const key = nativeFormNodeString(rawKey);
            requireFormMutation(key !== null, `Key control list '${path}' contains an invalid type.`);
            requireFormMutation(hasNativeFormText(key) && !/[\\/]/.test(key) && !['.', '..'].includes(key), `'${key}' is not a valid control type.`);
        }
    }
    const contentAreaIds = [], direct = [], controlIds = [], requests = [];
    const buildContext = { ...context, definition: object(value) };
    for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
        const column = columns[columnIndex], columnContent = requested[columnIndex];
        configureHeader(column, columnContent);
        const area = find(column, 'nv_label', 'section_content_area');
        requireFormMutation(area, 'Section column must contain a section content area.');
        const areaId = id(area, 'Workflow form section content area');
        contentAreaIds.push(areaId);
        let parent = area, parentId = areaId, gridColumns = null;
        const onlyControl = columnContent?.controls.length === 1 ? elementObject(columnContent.controls[0]) : undefined;
        const ownGrid = onlyControl !== undefined && Object.hasOwn(onlyControl, 'type') && elementString(onlyControl.type) === 'flex_grid';
        if (templateId === '1-column' && columnContent !== null && columnContent.controls.length > 0 && !ownGrid) {
            gridColumns = columnContent.controls.length > 8 ? 3 : 2;
            let grid = reused && area.children != null ? single(array(area.children).filter(record).filter(control => control.type === 'flex_grid')) : undefined;
            if (!grid) {
                grid = gridTemplate(gridColumns, resources, nextId);
                requireFormMutation(grid.children != null, 'Grid template must contain a children array.');
                array(grid.children);
                array(area.children).push(grid);
            }
            parent = grid;
            parentId = id(grid, 'Workflow form grid');
        }
        requireFormMutation(parent.children != null, 'Section control parent must contain a children array.');
        const target = array(parent.children);
        for (let index = 0; index < (columnContent?.controls.length ?? 0); index++) {
            const raw = elementObject(columnContent.controls[index]), hasField = hasNativeFormText(raw.field);
            let label = hasNativeFormText(raw.nv_label) ? trimNativeFormText(raw.nv_label) : null;
            if (hasField) {
                requireFormMutation(context.trustedListFields, 'A workflow form list field requires a datalist Context Frame.');
                label = 'field_' + resolveDataListFormField(context.trustedListFields, raw.field).FieldName;
            }
            if (reused && label !== null) {
                const found = find(section, 'nv_label', label);
                if (found) {
                    controlIds.push(id(found, 'Existing workflow form control'));
                    continue;
                }
            }
            requireFormMutation(!reused || label !== null, "A resumable section requires every retried control to specify nv_label. (Parameter 'contents')");
            if (gridColumns !== null && !hasField)
                requireFormMutation(hasNativeFormText(raw.type), "Each control must specify a non-empty type. (Parameter 'control')");
            const oneRow = gridColumns !== null && (hasField || ['list', 'collection', 'comments', 'kanban', 'table-v2', 'textarea', 'richtext'].includes(trimNativeFormText(raw.type)));
            const field = fieldControl(raw, context.trustedListFields, nextId, oneRow);
            if (field) {
                target.push(field);
                const controlId = id(field, 'Workflow form list field control');
                direct.push({ ParentControlId: parentId, DisplayIndex: index, Id: controlId });
                controlIds.push(controlId);
                continue;
            }
            const built = await buildFormControlWithIdAllocator(raw, index, { Kind: 'parent', Id: parentId }, parentId, oneRow, resources, nextId, buildContext, typeof parent.type === 'string' ? parent.type : null);
            if (built.directControl) {
                target.push(built.directControl);
                requireFormMutation(built.directControlId !== null, 'Direct control build did not return an ID.');
                direct.push({ ParentControlId: parentId, DisplayIndex: index, Id: built.directControlId });
                controlIds.push(built.directControlId);
            }
            requests.push(...built.requests);
        }
    }
    requireFormMutation(reused || children.length > 0, 'Workflow form content container must contain a trailing standard item.');
    if (!reused)
        children.splice(children.length - 1, 0, section);
    let sectionId;
    try {
        sectionId = id(section, 'Workflow form section');
    }
    catch (error) {
        return { definition, requests, error: { message: error.message, after: requests.length ? 'children' : 'definition' } };
    }
    if (!requests.length)
        return { definition, requests, content: { sectionId, reused, ids: contentAreaIds, controlIds } };
    return { definition, requests, state: { SectionId: sectionId, Reused: reused, ContentAreaIds: contentAreaIds,
            Direct: direct, ExistingControlIds: controlIds, DelegatedControlCount: requests.length } };
}
