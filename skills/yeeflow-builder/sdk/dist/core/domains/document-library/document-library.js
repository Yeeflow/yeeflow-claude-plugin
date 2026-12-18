import { isFieldWriteAcknowledgement } from '../../../contracts/form.js';
import { notificationDateFields } from '../list/notification-trigger.js';
import { DOCUMENT_BUILTIN_NAMES, DOCUMENT_SAMPLE_PATH } from '../../../contracts/document-library.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256 } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { requireFixedResource, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { contentDigest } from '../../content-digest.js';
import { prepareFields } from '../list/fields.js';
import { prepareFormFieldInsertion, prepareFormUpdate, prepareLayoutTitle } from '../list/form.js';
import { buildViewFilter, checkViewPrepareInput, compileViewFilterSchema, finishViewFilter, prepareListViewColumns, validateViewFilter } from '../list/view.js';
import { prepareNotification } from '../list/notification.js';
import { layoutResources } from '../list/layout-contract.js';
import { updateListMetadata } from '../list/list-metadata.js';
export function validateDocumentTarget(target, root = false) {
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    int64(target.applicationId);
    int64(target.listId);
    int64(target.objectId);
    requireValue(target.listType === 16 && (!root || target.objectId === target.listId), 'DocumentIdentityMismatch', 'target');
}
/** Source is a shape reference. Its positive IDs are never copied into a new library. */
export function documentBuiltinShapes(resources) {
    const resource = requireFixedResource(resources, DOCUMENT_SAMPLE_PATH, 'Sample');
    const value = JSON.parse(resource.content);
    requireValue(Array.isArray(value), 'InvalidDocumentSample', DOCUMENT_SAMPLE_PATH);
    const fields = value.map(f => object(f, 'sample.field'));
    requireValue(fields.length === DOCUMENT_BUILTIN_NAMES.length && DOCUMENT_BUILTIN_NAMES.every(n => fields.filter(f => f.InternalName === n).length === 1), 'InvalidDocumentSample', 'InternalName');
    return fields;
}
/** A Type1 template with its Type flipped cannot satisfy these native field and contextual identity checks. */
export function validateDocumentMetadata(value, target, resources) {
    validateDocumentTarget(target);
    assertJson(value);
    const shapes = documentBuiltinShapes(resources);
    const m = object(value, 'metadata');
    requireValue(m.Type === 16 && m.ListId === target.listId && m.ListSetId === target.applicationId
        && Number.isSafeInteger(m.AppId) && Number(m.AppId) > 0 && typeof m.ReadOnly === 'boolean'
        && (m.LayoutView == null || typeof m.LayoutView === 'string') && Array.isArray(m.Fields), 'DocumentMetadataIncompleteOrWrongOwner', 'metadata');
    const fields = m.Fields.map((v, i) => {
        const carrier = object(v, 'Fields/' + i), f = object(carrier.Definition, 'Definition');
        requireValue(typeof carrier.ReadOnly === 'boolean' && typeof f.IsSystem === 'boolean'
            && typeof f.InternalName === 'string' && typeof f.FieldName === 'string' && typeof f.FieldID === 'string', 'DocumentFieldIncomplete', 'Fields/' + i);
        const contextual = /^-[1-5]$/.test(f.FieldID);
        if (contextual)
            requireValue(f.ListID === '0' && f.IsSystem && carrier.ReadOnly
                && f.InternalName === shapes.find(shape => shape.FieldID === f.FieldID)?.InternalName, 'DocumentContextualFieldMismatch', 'FieldID');
        else
            requireValue(int64(f.FieldID) && f.ListID === target.listId, 'DocumentFieldOwnerMismatch', 'ListID');
        requireValue(!f.IsSystem || carrier.ReadOnly, 'DocumentSystemFieldMustBeReadOnly', 'ReadOnly');
        return f;
    });
    for (const key of ['FieldID', 'FieldName', 'InternalName'])
        requireValue(new Set(fields.map(f => f[key])).size === fields.length, 'DuplicateDocumentField', key);
    for (const shape of shapes) {
        const found = fields.filter(f => f.InternalName === shape.InternalName);
        requireValue(found.length === 1 && ['FieldName', 'FieldType', 'Type', 'IsSystem'].every(k => found[0][k] === shape[k]), 'MissingOrReplacedDocumentBuiltin', String(shape.InternalName));
    }
    return deepFreeze(structuredClone(value));
}
/** Used for full field candidate comparisons; non-system native file metadata is also protected. */
export function validateDocumentFieldPreservation(before, after) {
    for (const raw of before) {
        const f = object(raw, 'baseline.field');
        if (f.IsSystem !== true && !DOCUMENT_BUILTIN_NAMES.includes(f.InternalName))
            continue;
        const matches = after.filter(v => object(v, 'field').FieldID === f.FieldID);
        requireValue(matches.length === 1 && canonicalJson(matches[0]) === canonicalJson(raw), 'DocumentBuiltinFieldProtected', String(f.InternalName));
    }
}
export function prepareDocumentCreate(input) {
    exact(input, ['target', 'title', 'description', 'resources'], [], 'DocumentCreate');
    validateDocumentTarget(input.target, true);
    documentBuiltinShapes(input.resources);
    return candidate({ objectKind: 'DocumentLibrary', operation: 'Create', target: input.target,
        definition: { ListID: input.target.listId, Type: 16, Title: input.title, Description: input.description },
        resources: input.resources, references: [], changedPaths: ['/Title', '/Description'] });
}
export function prepareDocumentUpdate(input) {
    exact(input, ['target', 'baseline', 'patch', 'resources'], ['formIds'], 'DocumentUpdate');
    validateDocumentTarget(input.target, true);
    documentBuiltinShapes(input.resources);
    requireValue(input.baseline.ListID === input.target.listId && input.baseline.Type === 16, 'DocumentIdentityMismatch', 'baseline');
    exact(input.patch, [], ['Title', 'Description', 'IsVerRecord', 'HasComment', 'LayoutView'], 'patch');
    requireValue(Object.keys(input.patch).length > 0, 'EmptyDocumentPatch', 'patch');
    const { Title, Description, IsVerRecord, HasComment, LayoutView } = input.patch;
    requireValue((Title == null || typeof Title === 'string') && (Description == null || typeof Description === 'string')
        && (IsVerRecord == null || typeof IsVerRecord === 'boolean') && (HasComment == null || typeof HasComment === 'boolean'), 'DocumentPatchMustBeExpressible', 'patch');
    const native = input.baseline.LayoutView;
    const decoded = typeof native === 'string' && native !== '' ? JSON.parse(native) : native;
    const baseline = { ...structuredClone(input.baseline), LayoutView: decoded };
    if (native === undefined)
        delete baseline.LayoutView;
    const updated = updateListMetadata(baseline, {
        ...(Title === undefined ? {} : { title: Title }), ...(Description === undefined ? {} : { description: Description }),
        ...(IsVerRecord === undefined ? {} : { isVerRecord: IsVerRecord }), ...(HasComment === undefined ? {} : { hasComment: HasComment }),
        ...(LayoutView === undefined ? {} : { layoutView: LayoutView })
    }, input.formIds);
    const definition = { ...updated };
    if (LayoutView === undefined) {
        if (native === undefined)
            delete definition.LayoutView;
        else
            definition.LayoutView = native;
    }
    else if (typeof native === 'string')
        definition.LayoutView = canonicalJson(updated.LayoutView);
    const changedPaths = Object.keys(definition).filter(key => input.baseline[key] === undefined
        || canonicalJson(definition[key]) !== canonicalJson(input.baseline[key])).map(key => '/' + key);
    return candidate({ objectKind: 'DocumentLibrary', operation: 'Update', target: input.target, baseline: input.baseline,
        definition, changedPaths,
        resources: input.resources, references: [] });
}
/** Shared List entry points receive the actual Type16 target and its own metadata. No synthetic Type1 baseline. */
export class DocumentLibraryFacade {
    create = prepareDocumentCreate;
    update = prepareDocumentUpdate;
    fields(input, metadata, lookupSources) {
        validateDocumentMetadata(metadata, input.target, input.resources);
        requireValue(!metadata.ReadOnly && canonicalJson(input.baseline.definitions) === canonicalJson(metadata.Fields.map(c => c.Definition)), 'DocumentFieldBaselineMismatch', 'fields');
        const prepared = prepareFields(input, lookupSources);
        validateDocumentFieldPreservation(prepared.existing, [...prepared.existing, ...prepared.added]);
        return prepared;
    }
    layoutTitle(target, kind, baseline, title, metadata, resources) {
        validateDocumentMetadata(metadata, target, resources);
        requireValue(!metadata.ReadOnly, 'DocumentReadOnly', 'metadata');
        return prepareLayoutTitle(target, kind, baseline, title, resources);
    }
    /** Only own receipt-confirmed additions are editable; native/system metadata remains an observation. */
    ownFields(target, fields, metadata, resources) {
        validateDocumentMetadata(metadata, target, resources);
        requireValue(!metadata.ReadOnly && Array.isArray(fields), 'DocumentReadOnlyOrMissingFields', 'metadata/fields');
        for (const confirmed of fields) {
            const matches = metadata.Fields.filter(c => c.Definition.FieldID === confirmed.field.FieldID);
            requireValue(matches.length === 1 && !matches[0].ReadOnly && !matches[0].Definition.IsSystem, 'DocumentFieldNotEditable', 'Fields');
            const observed = matches[0].Definition;
            for (const [key, value] of Object.entries(confirmed.field)) {
                const actual = key === 'Rules' && typeof observed.Rules === 'string' ? JSON.parse(observed.Rules) : observed[key];
                requireValue(actual !== undefined && canonicalJson(actual) === canonicalJson(value), 'DocumentConfirmedFieldMetadataMismatch', key);
            }
        }
    }
    formInsertion(input, metadata) {
        this.ownFields(input.target, input.fields, metadata, input.resources);
        return prepareFormFieldInsertion({ ...input, trustedValidationFields: this.validationFields(metadata) });
    }
    validationFields(metadata) {
        return metadata.Fields.map(({ Definition: field }) => ({ ...structuredClone(field),
            Rules: typeof field.Rules === 'string' ? JSON.parse(field.Rules) : field.Rules }));
    }
    formUpdate(target, baseline, definition, fields, changedPaths, metadata, resources) {
        this.ownFields(target, fields, metadata, resources);
        return prepareFormUpdate(target, baseline, definition, fields, changedPaths, resources, this.validationFields(metadata));
    }
    viewColumns(target, baseline, fields, input, metadata, resources) {
        this.ownFields(target, fields.fields, metadata, resources);
        return prepareListViewColumns(target, baseline, fields, input, resources);
    }
    /** Native FieldName/Type/Rules come from this library's necessary metadata, including contextual fields. */
    viewFilter(target, baseline, fields, filter, metadata, resources) {
        requireValue(fields.listId === target.listId && fields.definitionProof === 'HardValidatedFixedRequest'
            && Array.isArray(fields.fields) && fields.fields.every(f => isFieldWriteAcknowledgement(f.proof)
            && f.definitionProof === 'HardValidatedFixedRequest' && f.runId.length > 0 && f.actionRef.length > 0
            && f.runId === fields.fields[0].runId), 'DocumentFilterFieldContextMismatch', 'fields');
        validateDocumentMetadata(metadata, target, resources);
        exact(filter, ['plan', 'mode', 'fixedKeys'], ['path'], 'filter');
        const layoutPath = layoutResources(baseline.Type).schema;
        const fixed = requireFixedResources(resources, [['schemas/data-filter/schema.json', 'Schema'], [layoutPath, 'Schema']]);
        const layout = object(JSON.parse(fixed.get(layoutPath).content), 'layoutMetadata');
        requireValue(layout.type === baseline.Type, 'DocumentFilterLayoutIncomplete', 'layout');
        const values = metadata.Fields.map(({ Definition: f }) => {
            return { fieldName: f.FieldName, type: f.Type, rules: typeof f.Rules === 'string' ? JSON.parse(f.Rules) : f.Rules };
        });
        const input = { target, baseline, fields: { listId: target.listId, values }, plan: filter.plan, mode: filter.mode, fixedKeys: filter.fixedKeys,
            baselineEvidence: { source: 'McpRead', complete: true, contentHash: sha256(contentDigest(canonicalJson(baseline))) },
            approvedPaths: [filter.path ?? '/LayoutView/filter'] };
        checkViewPrepareInput(input);
        const validator = compileViewFilterSchema(JSON.parse(fixed.get('schemas/data-filter/schema.json').content));
        const built = buildViewFilter(input), ignored = validateViewFilter(input, built.definition, validator);
        return deepFreeze(finishViewFilter(input, built, resources, ignored));
    }
    notification(input, metadata) {
        validateDocumentMetadata(metadata, input.target, input.resources);
        requireValue(!metadata.ReadOnly && input.scope !== undefined && input.fields.every(f => metadata.Fields.some(c => c.Definition.FieldID === f.field.FieldID && c.Definition.ListID === input.target.listId)), 'DocumentNotificationFieldMismatch', 'fields/scope');
        return prepareNotification(input, notificationDateFields(metadata.Fields.map(f => f.Definition)));
    }
}
