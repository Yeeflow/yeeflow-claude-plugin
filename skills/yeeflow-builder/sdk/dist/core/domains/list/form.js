import { isFieldWriteAcknowledgement } from '../../../contracts/form.js';
import { canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { requireFixedResource, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { DOCUMENT_SAMPLE_PATH } from '../../../contracts/document-library.js';
import { controlTreeNodes as controls } from '../../controls.js';
import { dataListFieldControl } from './field-control.js';
import { requireVerifiedWorkflowFormActions, validateDataListFormDefinition } from './form-validation.js';
import { DATA_LIST_FIELD_METADATA } from './field-configure.js';
import { formIdAllocator } from '../form/identities.js';
import { initializeDataListForm, LIST_FORM_SECTION_SAMPLE } from './form-state.js';
function sample(resources, path) {
    return structuredClone(object(JSON.parse(resources.get(path).content), path));
}
/** Insert into an explicitly selected, observed empty native content container; retain the surrounding tree and IDs. */
export function prepareFormFieldInsertion(input) {
    exact(input, ['target', 'baseline', 'contentControlId', 'controlIds', 'fields', 'resources'], ['fieldControlIds', 'trustedValidationFields'], 'FormFieldInsertion');
    const { target, baseline, fields } = input;
    requireValue((target.listType === 1 || target.listType === 16) && baseline.LayoutID === target.objectId && Array.isArray(fields), 'FormOutsideScope', 'target/fields');
    const required = [[LIST_FORM_SECTION_SAMPLE, 'Sample']];
    if (target.listType === 16)
        required.push([DOCUMENT_SAMPLE_PATH, 'Sample']);
    const fixed = requireFixedResources(input.resources, required);
    const definition = structuredClone(baseline), existing = controls(definition.LayoutView), content = existing.filter(c => c.id === input.contentControlId);
    requireValue(content.length === 1 && content[0].type === 'container' && content[0].nv_label === 'content'
        && Array.isArray(content[0].children) && content[0].children.length === 0, 'FormInsertionRequiresEmptyContent', 'contentControlId');
    const section = sample(fixed, LIST_FORM_SECTION_SAMPLE), sectionItems = controls(section);
    const grid = sectionItems.filter(c => c.nv_label === 'section_content_grid'), heading = sectionItems.filter(c => c.nv_label === 'section_title_text');
    requireValue(grid.length === 1 && heading.length === 1, 'NativeTemplateMismatch', 'section');
    const ids = [...existing.map(c => String(c.id)), ...input.controlIds];
    requireValue(input.controlIds.length === sectionItems.length + fields.length && new Set(ids).size === ids.length
        && input.controlIds.every(id => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)), 'InvalidControlIds', 'controlIds');
    sectionItems.forEach((c, i) => c.id = input.controlIds[i]);
    grid[0].children = fields.map((f, i) => {
        requireValue(f.field.ListID === target.listId, 'FieldOwnerMismatch', 'ListID');
        return fieldControl(f, input.controlIds[sectionItems.length + i], input.fieldControlIds?.[i]);
    });
    object(object(object(heading[0].attrs, 'attrs').headc, 'headc').title, 'title').value = baseline.Title;
    const locate = (value, path) => {
        if (!value || typeof value !== 'object')
            return;
        if (value === content[0])
            return path + '/children';
        for (const [key, child] of Object.entries(value)) {
            const found = locate(child, path + '/' + key.replace(/~/g, '~0').replace(/\//g, '~1'));
            if (found)
                return found;
        }
    };
    const path = locate(definition.LayoutView, '/LayoutView');
    requireValue(typeof path === 'string' && path.startsWith('/LayoutView/children/'), 'FormOutsideScope', 'contentControlId');
    content[0].children = [section];
    checkedFormLayout(definition, fields, input.resources, input.trustedValidationFields, false, baseline.IsItemPerm);
    return deepFreeze({ definition, candidate: candidate({ objectKind: 'Form', operation: 'Update', target, baseline, definition,
            changedPaths: [path], references: fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: target.listId })), resources: input.resources }) });
}
function fieldControl(confirmed, id, ids = []) {
    const f = confirmed.field;
    requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === 'HardValidatedFixedRequest'
        && confirmed.isFilterMapping === 'unavailable' && confirmed.actionRef.length > 0 && confirmed.runId.length > 0, 'UnconfirmedFormField', 'field');
    int64(f.FieldID);
    requireValue(f.IsSystem === false && (f.Type === 'calculated-column' || DATA_LIST_FIELD_METADATA[f.Type]?.[0] === f.FieldType), 'InvalidConfirmedFormField', 'field');
    return dataListFieldControl(f, id, formIdAllocator(ids));
}
/** Complete native validation; trusted fields can include existing and system fields. */
export function validateForm(definition, fields, resources, trustedValidationFields) {
    checkedFormLayout(definition, fields, resources, trustedValidationFields);
}
function checkedFormLayout(definition, fields, resources, trustedValidationFields, isNew = false, isItemPerm = false) {
    requireValue(definition.Type === 1 && definition.IsDefault === false && definition.IsItemPerm === isItemPerm, 'FormOutsideScope', 'Form');
    requireValue(resources, 'MissingFormSchema', 'resources');
    const result = validateDataListFormDefinition(definition.LayoutView, trustedValidationFields ?? fields.map(value => value.field), resources, false, isNew);
    requireValue(result.valid, 'datalist_form_validation_failed', result.errors.join('; '));
    return result.definition;
}
/** Native template assembly; UUIDs are supplied, never copied or generated in Core. */
export function prepareForm(input) {
    exact(input, ['target', 'title', 'controlIds', 'fields', 'resources'], ['fieldControlIds', 'trustedValidationFields'], 'Form');
    requireValue(input.target.listType === 1 && Array.isArray(input.fields), 'FormOutsideScope', 'target/fields');
    return buildForm(input, input.fields.map(value => value.field), (id, i) => fieldControl(input.fields[i], id, input.fieldControlIds?.[i]));
}
/** Allocate the ordered IDs needed by the templates and the selected fields, including sublist editors. */
export function allocateStandardListDefaultFormControls(title, fields, resources, allocate) {
    const controlIds = [];
    const nextId = () => {
        const id = allocate();
        controlIds.push(id);
        return id;
    };
    initializeDataListForm(title, null, false, resources, nextId);
    const section = requireFixedResource(resources, LIST_FORM_SECTION_SAMPLE, 'Sample');
    controls(JSON.parse(section.content)).forEach(nextId);
    const fieldControlIds = fields.map(field => {
        const rootId = nextId(), nestedIds = [];
        dataListFieldControl(field, rootId, () => {
            const id = allocate();
            nestedIds.push(id);
            return id;
        });
        return nestedIds;
    });
    return { controlIds, fieldControlIds };
}
/** The new standard list supplies owner-checked definitions for both its system Title and business fields. */
export function prepareStandardListDefaultForm(input) {
    requireValue(input.target.listType === 1, 'FormOutsideScope', 'target');
    return buildForm(input, input.fields, (id, i) => {
        const field = input.fields[i];
        requireValue(field.IsSystem === false || field.FieldName === 'Title' && field.InternalName === 'Title', 'InvalidStandardListFormField', field.FieldName);
        const control = dataListFieldControl(field, id, formIdAllocator(input.fieldControlIds?.[i] ?? []));
        // The list read contract does not expose the field's filter mapping.
        if (field.IsFilter === undefined)
            delete control.isFilter;
        return control;
    });
}
function buildForm(input, fields, buildControl) {
    const fixed = requireFixedResources(input.resources, [['samples/datalist/form/default.json', 'Sample'], [LIST_FORM_SECTION_SAMPLE, 'Sample']]);
    const section = sample(fixed, LIST_FORM_SECTION_SAMPLE);
    const sectionItems = controls(section), grid = sectionItems.filter(c => c.nv_label === 'section_content_grid');
    requireValue(new Set(input.controlIds).size === input.controlIds.length
        && input.controlIds.every(id => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)), 'InvalidControlIds', 'controlIds');
    let allocated = 0;
    const nextId = () => {
        requireValue(allocated < input.controlIds.length, 'InvalidControlIds', 'controlIds');
        return input.controlIds[allocated++];
    };
    const initialized = initializeDataListForm(input.title, null, false, input.resources, nextId).definition;
    const content = controls(initialized).filter(control => control.nv_label === 'content');
    requireValue(content.length === 1 && grid.length === 1, 'NativeTemplateMismatch', 'placement');
    requireValue(input.controlIds.length === allocated + sectionItems.length + fields.length, 'InvalidControlIds', 'controlIds');
    sectionItems.forEach(control => { control.id = nextId(); });
    const fieldItems = fields.map((field, i) => {
        requireValue(field.ListID === input.target.listId, 'FieldOwnerMismatch', 'ListID');
        return buildControl(nextId(), i);
    });
    grid[0].children = fieldItems;
    content[0].children = [section];
    const titleNodes = sectionItems.filter(c => c.nv_label === 'section_title_text');
    requireValue(titleNodes.length === 1, 'NativeTemplateMismatch', 'title');
    object(object(object(titleNodes[0].attrs, 'attrs').headc, 'headc').title, 'title').value = input.title;
    const definition = { LayoutID: input.target.objectId, Type: 1, Title: input.title,
        LayoutView: initialized, Ext2: { src: true }, IsDefault: false, IsItemPerm: false };
    definition.LayoutView = checkedFormLayout(definition, [], input.resources, input.trustedValidationFields ?? fields, true);
    const built = candidate({ objectKind: 'Form', operation: 'Create', target: input.target, definition,
        changedPaths: ['/LayoutView'], references: fields.map(field => ({ id: field.FieldID, kind: 'Field', ownerId: input.target.listId })), resources: input.resources });
    return deepFreeze({ candidate: built, definition, bindings: fieldItems.map(c => ({ controlId: String(c.id), fieldId: String(c.fieldID), binding: String(c.binding), type: String(c.type) })),
        diff: [{ path: '/LayoutView', after: definition.LayoutView }] });
}
/** Legacy save consumer: preserve existing identities/bindings while applying approved edits or inserting controls. */
export function prepareFormUpdate(target, baseline, definition, fields, changedPaths, resources, trustedValidationFields) {
    const updatedControls = new Map(controls(definition.LayoutView).map(control => [control.id, control]));
    for (const control of controls(baseline.LayoutView)) {
        const updated = updatedControls.get(control.id);
        requireValue(updated, 'ControlIdentityChanged', 'controls');
        if (control.fieldID !== undefined || control.binding !== undefined)
            requireValue(canonicalJson({ fieldID: control.fieldID ?? null, binding: control.binding ?? null })
                === canonicalJson({ fieldID: updated.fieldID ?? null, binding: updated.binding ?? null }), 'FieldBindingChanged', 'controls');
    }
    return prepareCompleteFormUpdate(target, baseline, definition, fields, changedPaths, resources, trustedValidationFields ?? fields.map(value => value.field));
}
/** Create the explicitly approved native definition after initialization and editing stages. */
export function prepareCompleteForm(target, definition, fields, resources, trustedValidationFields) {
    requireValue((target.listType === 1 || target.listType === 16) && definition.LayoutID === target.objectId && canonicalJson(definition.Ext2 ?? null) === canonicalJson({ src: true }), 'FormOutsideScope', 'Form');
    if (target.listType === 16)
        requireFixedResource(resources, DOCUMENT_SAMPLE_PATH, 'Sample');
    text(definition.Title, 'Title');
    const normalized = { ...definition, LayoutView: checkedFormLayout(definition, fields, resources, trustedValidationFields, true) };
    requireVerifiedWorkflowFormActions(normalized.LayoutView);
    const built = candidate({ objectKind: 'Form', operation: 'Create', target, definition: normalized, changedPaths: ['/LayoutView'],
        references: fields.map(field => ({ id: field.field.FieldID, kind: 'Field', ownerId: target.listId })), resources });
    return deepFreeze({ candidate: built, definition: structuredClone(normalized) });
}
/** Complete native save after structural/property/binding stages, using all owner-checked fields and explicit approved paths. */
export function prepareCompleteFormUpdate(target, baseline, definition, fields, changedPaths, resources, trustedValidationFields) {
    requireValue((target.listType === 1 || target.listType === 16) && baseline.LayoutID === target.objectId
        && definition.LayoutID === target.objectId && changedPaths.length > 0
        && changedPaths.every(path => path === '/Title' || path === '/LayoutView' || path.startsWith('/LayoutView/')), 'FormOutsideScope', 'changedPaths');
    if (target.listType === 16)
        requireFixedResource(resources, DOCUMENT_SAMPLE_PATH, 'Sample');
    if (baseline.Title !== definition.Title)
        requireValue(typeof definition.Title === 'string' && definition.Title.trim().length > 0, 'InvalidFormTitle', 'Title');
    checkedFormLayout(definition, fields, resources, trustedValidationFields, false, baseline.IsItemPerm);
    requireVerifiedWorkflowFormActions(definition.LayoutView, baseline.LayoutView);
    return candidate({ objectKind: 'Form', operation: 'Update', target, definition, baseline, changedPaths,
        references: fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: target.listId })), resources });
}
/** Display changes are separate ListInfo patches and require an exact confirmed Form identity. */
export function prepareFormDisplay(input) {
    exact(input, ['target', 'baseline', 'form', 'resources'], [], 'FormDisplay');
    const { target, baseline, form } = input;
    requireValue((target.listType === 1 || target.listType === 16) && target.objectId === target.listId && baseline.ListID === target.listId
        && baseline.Type === target.listType && form.listId === target.listId && form.proof === 'WriteAcknowledged'
        && form.actionRef.length > 0 && form.requestHash.length === 64, 'FormNotReceiptConfirmed', 'form');
    int64(form.formId);
    const display = structuredClone(object(baseline.LayoutView, 'LayoutView'));
    const initializing = ['add', 'edit', 'view'].every(action => !Object.hasOwn(display, action));
    const diff = ['add', 'edit', 'view'].map(action => {
        if (!initializing && !(target.listType === 16 && display[action] === 'default'))
            int64(display[action], action);
        const before = initializing ? null : display[action];
        display[action] = form.formId;
        return { path: '/LayoutView/' + action, before, after: form.formId };
    });
    const definition = { ...structuredClone(baseline), LayoutView: display };
    const built = candidate({ objectKind: 'FormDisplay', operation: 'Update', target, definition, baseline,
        changedPaths: diff.map(d => d.path), references: [{ id: int64(form.formId), kind: 'Form', ownerId: target.listId }], resources: input.resources });
    return deepFreeze({ candidate: built, definition, diff });
}
/** Title-only metadata Update preserves an observed native body, including unknown controls and raw strings. */
export function prepareLayoutTitle(target, kind, baseline, title, resources) {
    requireValue(kind === 'Form' ? baseline.Type === 1 : baseline.Type !== 1, 'WrongLayoutKind', 'Type');
    requireValue(baseline.Title !== title && title.trim().length > 0, 'NoLayoutTitleChange', 'Title');
    return candidate({ objectKind: kind, operation: 'Update', target, baseline,
        definition: { ...structuredClone(baseline), Title: title }, changedPaths: ['/Title'], references: [], resources });
}
