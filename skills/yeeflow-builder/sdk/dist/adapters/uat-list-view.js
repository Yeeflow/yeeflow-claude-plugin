import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import contract from './uat-view-contract.generated.js';
import createContract from '../contracts/view-create-source.generated.js';
import { nativeLayoutTypes } from '../contracts/layout.js';
import { resolveJsonProperty } from '../contracts/json-pointer.js';
export const UAT_VIEW_CONTRACT = deepFreeze(contract);
export const UAT_VIEW_CREATE_CONTRACT = deepFreeze(createContract);
const json = (value) => { assertJson(value); return value; };
const equal = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
/** Selected wire schema types only; unknown extension properties are retained, never projected out of payload. */
function schemaTypes(value, schema, path) {
    const s = object(schema, path + '.schema');
    const types = Array.isArray(s.type) ? s.type : [s.type];
    const actual = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    requireValue(types.includes(actual) || actual === 'number' && types.includes('integer') && Number.isSafeInteger(value), 'WireSchemaType', path);
    if (s.format === 'int64')
        int64(value, path);
    if (s.enum)
        requireValue(s.enum.includes(value), 'WireSchemaEnum', path);
    if (value !== null && typeof value === 'object') {
        if (Array.isArray(value))
            for (const [i, child] of value.entries())
                schemaTypes(child, s.items, path + '/' + i);
        else
            for (const [key, child] of Object.entries(value)) {
                const properties = s.properties;
                if (properties && Object.hasOwn(properties, key))
                    schemaTypes(child, properties[key], path + '/' + key);
            }
    }
}
function parseMcpText(value) {
    try {
        return JSON.parse(value);
    }
    catch {
        requireValue(false, 'InvalidMcpEvidenceJson', 'content');
    }
}
export function parseMcpBody(response) {
    requireValue(response.isError === undefined || response.isError === false, 'McpIsError', 'isError');
    let body;
    if (response.structuredContent !== undefined)
        body = response.structuredContent;
    const texts = response.content?.filter(c => c.type === 'text') ?? [];
    if (body === undefined) {
        requireValue(texts.length === 1 && typeof texts[0]?.text === 'string', 'InvalidMcpContent', 'content');
        body = parseMcpText(texts[0].text);
    }
    else if (texts.length) {
        requireValue(texts.length === 1 && typeof texts[0]?.text === 'string' && equal(parseMcpText(texts[0].text), body), 'ConflictingMcpContent', 'content');
    }
    return json(body);
}
export function decodeUatView(value, target) {
    const layout = object(value, 'Data.Layout');
    json(layout);
    schemaTypes(layout, contract.layoutReadSchema, 'Data.Layout');
    for (const key of ['ListID', 'LayoutID', 'Type', 'Title', 'LayoutView', 'IsDefault', 'IsItemPerm'])
        requireValue(Object.hasOwn(layout, key), 'IncompleteView', key);
    requireValue(int64(layout.ListID) === target.listId && int64(layout.LayoutID) === target.objectId, 'ViewOwnerMismatch', 'ListID/LayoutID');
    int64(target.applicationId);
    requireValue(nativeLayoutTypes(target.listType).includes(Number(layout.Type)), 'ViewScopeUnsupported', 'Type');
    requireValue(typeof layout.Title === 'string' && typeof layout.LayoutView === 'string' && !Object.hasOwn(layout, 'Read'), 'ViewCodecUnsupported', 'Title/LayoutView/Read');
    const definition = structuredClone(layout);
    definition.LayoutView = json(JSON.parse(layout.LayoutView));
    object(definition.LayoutView, 'LayoutView');
    if (layout.Ext1 !== undefined && layout.Ext1 !== null) {
        requireValue(typeof layout.Ext1 === 'string', 'ViewCodecUnsupported', 'Ext1');
        definition.Ext1 = json(JSON.parse(layout.Ext1));
        object(definition.Ext1, 'Ext1');
    }
    const perms = layout.Perms;
    requireValue(perms === undefined || perms === null || Array.isArray(perms), 'PermissionCodecUnsupported', 'Perms');
    const read = (Array.isArray(perms) ? perms : []).map((value, i) => {
        const p = object(value, 'Perms/' + i);
        requireValue(p.Perm === 1 && [1, 2, 3].includes(Number(p.PermType)), 'PermissionCodecUnsupported', 'Perms/' + i);
        return { ID: int64(p.PermObjID), Type: p.PermType };
    });
    requireValue(new Set(read.map(p => p.Type + ':' + p.ID)).size === read.length, 'DuplicatePermissionSubject', 'Perms');
    requireValue(layout.IsItemPerm === true || read.length === 0, 'PermissionCodecUnsupported', 'IsItemPerm');
    delete definition.Perms;
    definition.Read = read;
    if (Array.isArray(layout.LayoutInResources)) {
        const ids = layout.LayoutInResources.map(r => int64(object(r, 'LayoutInResources').ID));
        requireValue(new Set(ids).size === ids.length, 'DuplicateResourceId', 'LayoutInResources');
    }
    return deepFreeze({ target: structuredClone(target), wire: structuredClone(layout), definition: definition });
}
/** Filter-only replacement; all other wire strings, missing/null values, extensions, IDs and Perms are copied exactly. */
export function encodeUatView(decoded, definition, path = '/LayoutView/filter', layoutViewText) {
    requireValue(path.startsWith('/LayoutView/'), 'CodecChangeOutsideFilter', 'path');
    return encodeUatViewPart(decoded, definition, path, layoutViewText);
}
/** Append-only List column preparation uses its own domain hard checks; this codec retains the full native carrier. */
export function encodeUatViewColumns(decoded, definition) {
    return encodeUatViewPart(decoded, definition, '/LayoutView/layout');
}
function validateGalleryFieldDescriptors(ext, previousExt) {
    const settings = object(ext ?? {}, 'Ext1');
    const previous = object(previousExt ?? {}, 'Ext1');
    for (const key of ['TitleField', 'CoverField']) {
        const value = settings[key];
        // Preserve untouched legacy settings during scoped updates.
        if (value == null || equal(value, previous[key] ?? null))
            continue;
        const path = 'Ext1.' + key;
        const descriptor = object(value, path);
        text(descriptor.DisplayName, path + '.DisplayName');
        text(descriptor.FieldName, path + '.FieldName');
        int64(descriptor.FieldID, path + '.FieldID');
    }
}
/** Full settings/row-color updates preserve unedited native JSON strings and permission carriers. */
export function encodeUatViewLayoutUpdate(decoded, definition) {
    const original = decodeUatView(decoded.wire, decoded.target);
    requireValue(equal(decoded.definition, original.definition), 'BaselineCodecMismatch', 'definition');
    const next = structuredClone(definition), prior = structuredClone(original.definition);
    const keys = ['LayoutView', 'Ext1', 'Title', 'IsDefault'];
    for (const key of keys) {
        delete next[key];
        delete prior[key];
    }
    requireValue(equal(next, prior), 'CodecChangeOutsideLayoutSettings', 'definition');
    if (definition.Type === 999)
        validateGalleryFieldDescriptors(definition.Ext1, original.definition.Ext1);
    const wire = structuredClone(original.wire);
    for (const key of keys)
        if (!equal(definition[key] ?? null, original.definition[key] ?? null)) {
            requireValue(definition[key] !== undefined, 'IncompleteView', key);
            wire[key] = key === 'LayoutView' || key === 'Ext1' ? canonicalJson(definition[key]) : definition[key];
        }
    schemaTypes(wire, contract.layoutWriteSchema, 'input.Definition.Layout');
    requireValue(equal(decodeUatView(wire, decoded.target).definition, definition), 'LayoutUpdateCodecMismatch', 'definition');
    return wire;
}
function encodeUatViewPart(decoded, definition, path, layoutViewText) {
    const original = decodeUatView(decoded.wire, decoded.target);
    requireValue(equal(decoded.definition, original.definition), 'BaselineCodecMismatch', 'definition');
    const restored = resolveJsonProperty(definition, path), prior = resolveJsonProperty(original.definition, path);
    delete restored.parent[restored.property];
    delete prior.parent[prior.property];
    requireValue(equal(restored.root, prior.root), path !== '/LayoutView/layout' ? 'CodecChangeOutsideFilter' : 'CodecChangeOutsideColumns', 'definition');
    const wire = structuredClone(decoded.wire);
    if (layoutViewText !== undefined) {
        requireValue(equal(JSON.parse(layoutViewText), definition.LayoutView), 'CodecCandidateMismatch', 'LayoutView');
        wire.LayoutView = layoutViewText;
    }
    else if (!equal(definition.LayoutView, original.definition.LayoutView))
        wire.LayoutView = canonicalJson(definition.LayoutView);
    schemaTypes(wire, contract.layoutWriteSchema, 'input.Definition.Layout');
    return wire;
}
/** Independent Create transport codec; the domain has already built and hard-validated the complete new View. */
export function encodeUatViewCreate(definition, target, isDefault = false) {
    const dto = exact(definition, ['LayoutID', 'Type', 'Title', 'LayoutView', 'Ext1', 'IsDefault', 'IsItemPerm', 'Read'], [], 'create.definition');
    requireValue(int64(dto.LayoutID) === target.objectId && nativeLayoutTypes(target.listType).includes(Number(dto.Type))
        && dto.IsDefault === isDefault, 'ViewScopeUnsupported', 'Create');
    text(dto.Title, 'Title');
    object(dto.LayoutView, 'LayoutView');
    text(object(dto.Ext1, 'Ext1').Url, 'Url');
    if (dto.Type === 999)
        validateGalleryFieldDescriptors(dto.Ext1);
    requireValue(Array.isArray(dto.Read) && typeof dto.IsItemPerm === 'boolean' && (dto.IsItemPerm || dto.Read.length === 0), 'PermissionCodecUnsupported', 'Read');
    const perms = dto.Read.map(p => {
        const principal = exact(p, ['ID', 'Type'], [], 'Read');
        int64(principal.ID);
        requireValue([1, 2, 3].includes(Number(principal.Type)) && Number.isInteger(principal.Type), 'PermissionCodecUnsupported', 'Read.Type');
        return { Perm: 1, PermType: principal.Type, PermObjID: principal.ID };
    });
    requireValue(new Set(perms.map(p => p.PermType + ':' + p.PermObjID)).size === perms.length, 'DuplicatePermissionSubject', 'Read');
    const { Read, ...rest } = definition;
    const wire = { ...rest, ListID: target.listId, LayoutView: canonicalJson(definition.LayoutView), Ext1: canonicalJson(definition.Ext1), Perms: perms };
    schemaTypes(wire, createContract.layoutWriteSchema, 'input.Definition.Layout');
    // A local round trip checks this codec; it is neither an MCP read nor a trusted existing-object baseline.
    const { ListID, ...roundTrip } = decodeUatView(wire, target).definition;
    requireValue(equal(roundTrip, definition), 'CreateCodecMismatch', 'definition');
    return json(wire);
}
export function decodeUatMetadata(value, target, owner) {
    const data = object(value, 'Data');
    json(data);
    requireValue(owner.applicationId === target.applicationId && owner.listId === target.listId
        && Number.isSafeInteger(data.AppId) && String(data.AppId) === target.applicationId && data.ListId === target.listId
        && data.ListSetId === owner.listSetId && data.Type === 1 && owner.listType === 1 && owner.scope === 'Application', 'MetadataOwnerMismatch', 'Data');
    requireValue(typeof data.ReadOnly === 'boolean' && Array.isArray(data.Fields), 'IncompleteMetadata', 'ReadOnly/Fields');
    const names = new Set(), ids = new Set();
    const fields = data.Fields.map((value, i) => {
        const wrapper = object(value, 'Fields/' + i), f = object(wrapper.Definition, 'Fields/' + i + '/Definition');
        requireValue(typeof wrapper.ReadOnly === 'boolean', 'IncompleteField', 'ReadOnly');
        schemaTypes(f, contract.fieldReadSchema, 'Fields/' + i + '/Definition');
        requireValue(int64(f.ListID) === target.listId, 'FieldOwnerMismatch', 'ListID');
        const id = int64(f.FieldID), name = text(f.FieldName, 'FieldName'), type = text(f.Type, 'Type');
        requireValue(!ids.has(id) && !names.has(name), 'DuplicateField', 'Fields');
        ids.add(id);
        names.add(name);
        // Only filter inputs are projected. IsSort/IsIndex are not IsFilter; no field write definition is fabricated.
        let rules = null;
        if (f.Rules !== undefined && f.Rules !== null) {
            requireValue(typeof f.Rules === 'string', 'FieldCodecUnsupported', 'Rules');
            rules = json(JSON.parse(f.Rules));
        }
        return { fieldName: name, type, rules };
    });
    return { fields, definitions: structuredClone(data.Fields), readOnly: data.ReadOnly, listSetId: owner.listSetId };
}
