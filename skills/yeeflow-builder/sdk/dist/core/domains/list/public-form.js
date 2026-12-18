import { isFieldWriteAcknowledgement } from '../../../contracts/form.js';
import { canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { dataListFieldControl } from './field-control.js';
import { validateDataListFormDefinition } from './form-validation.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { DATA_LIST_FIELD_METADATA } from './field-configure.js';
import { formIdAllocator } from '../form/identities.js';
import { initializeDataListForm, LIST_FORM_SECTION_SAMPLE, PUBLIC_FORM_SECTION_SAMPLE } from './form-state.js';
const equal = (a, b) => canonicalJson(a) === canonicalJson(b);
const uuid = (id) => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
/** Only structural children are controls. Do not expand arbitrary attrs/collections. */
export function publicFormControls(value) {
    if (Array.isArray(value))
        return value.flatMap(publicFormControls);
    if (!value || typeof value !== 'object')
        return [];
    return [...(typeof value.type === 'string' ? [value] : []), ...(Array.isArray(value.children) ? value.children.flatMap(publicFormControls) : [])];
}
function resource(resources, path) {
    const found = requireFixedResource(resources, path, path.startsWith('schemas/') ? 'Schema' : 'Sample');
    return structuredClone(object(JSON.parse(found.content), path));
}
function one(nodes, label) {
    const found = nodes.filter(n => n.nv_label === label);
    requireValue(found.length === 1, 'PublicFormTemplateMismatch', label);
    return found[0];
}
function fieldNode(confirmed, id, listId, ids = []) {
    const f = confirmed.field;
    requireValue(isFieldWriteAcknowledgement(confirmed.proof) && confirmed.definitionProof === 'HardValidatedFixedRequest'
        && confirmed.isFilterMapping === 'unavailable' && confirmed.actionRef.length > 0 && confirmed.runId.length > 0
        && f.ListID === listId, 'InvalidPublicFormField', 'field');
    int64(f.FieldID);
    requireValue(f.IsSystem === false && (f.Type === 'calculated-column' || DATA_LIST_FIELD_METADATA[f.Type]?.[0] === f.FieldType), 'InvalidConfirmedFormField', 'field');
    return dataListFieldControl(f, id, formIdAllocator(ids));
}
/** Assemble from the PublicForm page and native section, never from an ordinary Layout. */
function assemble(input) {
    requireValue(input.sectionLayout === undefined || input.sectionLayout === 'section-1-column' || input.sectionLayout === 'section-1-column-w-grid', 'UnsupportedPublicFormSectionLayout', 'sectionLayout');
    const grid = input.sectionLayout === 'section-1-column-w-grid';
    const section = resource(input.resources, grid ? LIST_FORM_SECTION_SAMPLE : PUBLIC_FORM_SECTION_SAMPLE);
    const sectionControls = publicFormControls(section);
    requireValue(input.controlIds.every(uuid)
        && new Set(input.controlIds).size === input.controlIds.length, 'InvalidPublicFormControlIds', 'controlIds');
    let allocated = 0;
    const nextId = () => {
        requireValue(allocated < input.controlIds.length, 'InvalidPublicFormControlIds', 'controlIds');
        return input.controlIds[allocated++];
    };
    const page = initializeDataListForm(input.name, input.description, true, input.resources, nextId).definition;
    requireValue(input.controlIds.length === allocated + sectionControls.length + input.fields.length, 'InvalidPublicFormControlIds', 'controlIds');
    sectionControls.forEach(node => { node.id = nextId(); });
    one(sectionControls, grid ? 'section_content_grid' : 'section_content_area').children = input.fields.map((f, i) => fieldNode(f, nextId(), input.target.listId, input.fieldControlIds?.[i]));
    one(publicFormControls(page), 'content').children = [section];
    page.ext = { ...object(page.ext ?? {}, 'ext'), seo: { title: input.name, desc: input.description, img: '' } };
    return { ID: input.target.objectId, ListID: input.target.listId, Type: 0, Name: input.name, Desc: input.description,
        Status: input.status === undefined ? 0 : input.status, RefId: input.target.listId, Ext: structuredClone(page.ext), Resource: page };
}
/** Complete metadata and native List Form validation, without restricting controls to sample templates. */
export function validatePublicForm(definition, target, fields, resources, _baseline, trustedValidationFields, isNew = false) {
    int64(target.applicationId);
    int64(target.listId);
    int64(target.objectId);
    requireValue(target.listType === 1 && definition.ID === target.objectId && definition.ListID === target.listId
        && definition.Type === 0 && [0, 1, 2].includes(definition.Status) && definition.RefId === target.listId, 'PublicFormIdentityOrStatusMismatch', 'PublicForm');
    text(definition.Name, 'Name');
    requireValue(typeof definition.Desc === 'string' && Array.isArray(fields), 'InvalidPublicFormMetadata', 'Desc/fields');
    object(definition.Ext, 'Ext');
    object(definition.Resource, 'Resource');
    const result = validateDataListFormDefinition(definition.Resource, trustedValidationFields ?? fields.map(value => value.field), resources, true, isNew);
    requireValue(result.valid, 'datalist_form_validation_failed', result.errors.join('; '));
    requireValue(equal(definition.Ext, object(definition.Resource, 'Resource').ext ?? {}), 'PublicFormExtMismatch', 'Ext');
    return result.definition;
}
export function preparePublicForm(input) {
    exact(input, ['target', 'name', 'description', 'controlIds', 'fields', 'resources'], ['fieldControlIds', 'trustedValidationFields', 'sectionLayout', 'status'], 'PublicForm');
    const definition = assemble(input);
    definition.Resource = validatePublicForm(definition, input.target, input.fields, input.resources, undefined, input.trustedValidationFields, true);
    const built = candidate({ objectKind: 'PublicForm', operation: 'Create', target: input.target, definition, changedPaths: ['/Resource', '/Ext', ...(definition.Status === 0 ? [] : ['/Status'])],
        references: input.fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: input.target.listId })), resources: input.resources });
    return deepFreeze({ candidate: built, definition, bindings: publicFormControls(definition.Resource).filter(n => n.fieldID !== undefined)
            .map(n => ({ controlId: String(n.id), fieldId: String(n.fieldID), binding: String(n.binding), type: String(n.type) })) });
}
export function prepareCompletePublicForm(target, definition, fields, resources, trustedValidationFields) {
    const normalized = validatePublicForm(definition, target, fields, resources, undefined, trustedValidationFields, true);
    const approved = { ...structuredClone(definition), Resource: normalized };
    return candidate({ objectKind: 'PublicForm', operation: 'Create', target, definition: approved, changedPaths: ['/Resource', '/Ext', ...(definition.Status === 0 ? [] : ['/Status'])],
        references: fields.map(field => ({ id: field.field.FieldID, kind: 'Field', ownerId: target.listId })), resources });
}
/** Complete final-save consumer retains the original Source's validation edits. Legacy fixed requests use preparePublicFormUpdate. */
export function prepareCompletePublicFormUpdate(target, baseline, definition, fields, changedPaths, resources, trustedValidationFields) {
    const normalized = validatePublicForm(definition, target, fields, resources, baseline, trustedValidationFields);
    return publicFormUpdateCandidate(target, baseline, { ...structuredClone(definition), Resource: normalized }, fields, changedPaths, resources);
}
function publicFormUpdateCandidate(target, baseline, definition, fields, changedPaths, resources) {
    requireValue(definition.Status === baseline.Status || changedPaths.includes('/Status'), 'PublicFormStatusChangeNotSupported', 'Status');
    requireValue(changedPaths.length > 0 && changedPaths.every(path => ['/Name', '/Desc', '/Status', '/Ext', '/Resource'].includes(path)
        || path.startsWith('/Resource/') || path.startsWith('/Ext/')), 'PublicFormUpdateOutsideScope', 'changedPaths');
    return candidate({ objectKind: 'PublicForm', operation: 'Update', target, baseline, definition, changedPaths,
        references: fields.map(f => ({ id: f.field.FieldID, kind: 'Field', ownerId: target.listId })), resources });
}
export function requireUnpublishedPublicForm(definition, baseline) {
    requireValue(definition.Status === 0 && (!baseline || baseline.Status === 0), 'PublicFormMustRemainUnpublished', 'Status');
}
export function requirePublicFormTitlesWithoutReadback(definition, baseline) {
    const fixedTitle = (control) => {
        const field = control.fieldID;
        return (typeof field === 'string' || typeof field === 'number') && !isBuilderWhitespace(String(field)) && String(field) !== '0'
            && !(Array.isArray(control.label_var) && control.label_var.length > 0)
            && typeof control.label_cus === 'string' && !isBuilderWhitespace(control.label_cus) ? control.label_cus : undefined;
    };
    const prior = new Map(publicFormControls(baseline?.Resource ?? null).map(control => [control.id, fixedTitle(control)]));
    for (const control of publicFormControls(definition.Resource)) {
        const title = fixedTitle(control);
        requireValue(title === undefined || prior.get(control.id) === title, 'PublicFormCanvasTitleReadbackUnavailable', String(control.id));
    }
}
export function preparePublicFormUpdate(target, baseline, definition, fields, changedPaths, resources, trustedValidationFields) {
    const built = publicFormUpdateCandidate(target, baseline, definition, fields, changedPaths, resources);
    validatePublicForm(definition, target, fields, resources, baseline, trustedValidationFields);
    return built;
}
export class PublicFormFacade {
    prepare = preparePublicForm;
    prepareUpdate = preparePublicFormUpdate;
    validate = validatePublicForm;
}
