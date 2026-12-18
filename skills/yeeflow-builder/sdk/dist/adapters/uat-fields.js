import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { decodeUatLayoutMetadataRead, decodeUatMetadataReadV2 } from './uat-metadata-read-v2.js';
import { parseMcpBody } from './uat-list-view.js';
export function decodeFieldsReads(metadata, fields, target) {
    const m = exact(parseMcpBody(metadata), ['Status', 'Data'], ['Message', 'TotalCount'], 'metadata');
    const f = exact(parseMcpBody(fields), ['Status', 'Data'], ['Message', 'TotalCount'], 'fields');
    requireValue(m.Status === 0 && f.Status === 0 && Array.isArray(f.Data), 'FieldsReadUnavailable', 'Status/Data');
    const decoded = decodeUatMetadataReadV2(m.Data, target);
    requireValue(!decoded.readOnly, 'ReadOnlyFields', 'metadata');
    // Compare complete carriers, including identity, order, Rules strings and omitted members.
    const definitions = decoded.definitions.map(w => w.Definition);
    assertJson(definitions);
    assertJson(f.Data);
    requireValue(canonicalJson(definitions) === canonicalJson(f.Data), 'FieldsMetadataMismatch', 'Fields');
    assertJson(f.Data);
    return deepFreeze({ definitions: structuredClone(f.Data) });
}
export function decodeFieldLookupSources(responses) {
    requireValue(Array.isArray(responses), 'InvalidLookupSourceReads', 'lookupSources');
    const ids = new Set();
    return responses.map(response => {
        const envelope = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], 'lookupSource');
        requireValue(envelope.Status === 0, 'LookupSourceReadUnavailable', 'lookupSource.Status');
        const data = object(envelope.Data, 'lookupSource.Data');
        const ListId = int64(data.ListId, 'ListId'), ListSetId = int64(data.ListSetId, 'ListSetId');
        requireValue(!ids.has(ListId), 'DuplicateLookupSourceRead', 'lookupSource.ListId');
        ids.add(ListId);
        requireValue(data.Type === 1 || data.Type === 16, 'UnsupportedLookupSourceReadType', 'lookupSource.Type');
        const checked = decodeUatLayoutMetadataRead(data, { applicationId: ListSetId, listId: ListId, listType: data.Type });
        return { AppId: checked.metadataAppId, ListId, ListSetId,
            Fields: checked.definitions.map(({ Definition }) => ({ FieldName: text(Definition.FieldName, 'FieldName'), InternalName: text(Definition.InternalName, 'InternalName') })) };
    });
}
/** Explicit wire projection. IsFilter has no authoritative mapping in this contract. */
export function encodeFields(fields, target) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue((target.listType === 1 || target.listType === 16) && target.objectId === target.listId, 'FieldsOwnerMismatch', 'target');
    requireValue(Array.isArray(fields) && fields.length > 0, 'EmptyFieldUpserts', 'Fields.Upserts');
    const ids = new Set(), names = new Set(), internalNames = new Set(), indexes = new Set();
    for (const field of fields) {
        int64(field.FieldID, 'FieldID');
        text(field.FieldName, 'FieldName');
        text(field.InternalName, 'InternalName');
        requireValue(field.IsSystem === false && typeof field.IsUnique === 'boolean' && Number.isInteger(field.Status)
            && Number.isSafeInteger(field.FieldIndex) && field.FieldIndex > 0 && typeof field.FieldType === 'string' && field.FieldType.length > 0
            && typeof field.Type === 'string' && field.Type.length > 0, 'InvalidFieldUpsert', 'Fields.Upserts');
        assertJson(field.Rules);
        if (field.DefaultValue !== undefined)
            assertJson(field.DefaultValue);
        const indexKey = field.FieldType + ':' + field.FieldIndex;
        requireValue(!ids.has(field.FieldID) && !names.has(field.FieldName) && !internalNames.has(field.InternalName) && !indexes.has(indexKey), 'DuplicateFieldUpsertIdentity', 'Fields.Upserts');
        ids.add(field.FieldID);
        names.add(field.FieldName);
        internalNames.add(field.InternalName);
        indexes.add(indexKey);
    }
    return { applicationId: target.applicationId, listId: target.listId, input: { Mode: 'Create', Fields: { Upserts: fields.map(f => ({
                    Type: f.Type, DisplayName: f.DisplayName, FieldID: f.FieldID, FieldName: f.FieldName, FieldType: f.FieldType, FieldIndex: f.FieldIndex,
                    InternalName: f.InternalName, IsSystem: false, IsUnique: f.IsUnique, Status: f.Status, ListID: target.listId,
                    DefaultValue: f.DefaultValue ?? null, Rules: JSON.stringify(f.Rules)
                })) } } };
}
