import { assertJson, deepFreeze, int64, object, requireValue, text } from '../contracts/values.js';
/** Independent read DTO version. Original Runtime/contract pins and write bindings stay unchanged. */
export const UAT_METADATA_READ_VERSION = '2.0';
const systemNames = { '-1': 'ListDataID', '-2': 'CreatedBy', '-3': 'ModifiedBy', '-4': 'Created', '-5': 'Modified' };
/** Project only system fields already verified against the metadata owner and built-in identities. */
export function viewCreateFields(metadata) {
    const system = metadata.systemFields.flatMap(({ fieldId, fieldName }) => {
        const definition = metadata.definitions.find(({ Definition }) => Definition.FieldID === fieldId).Definition;
        const field = metadata.updateFields.find(value => value.fieldName === fieldName);
        return typeof definition.DisplayName === 'string' && definition.DisplayName.length > 0
            ? [{ ...field, fieldId, displayName: definition.DisplayName }] : [];
    });
    return [...metadata.listFields, ...system];
}
/** Pure read decoding, not authentication, Status interpretation or permission evidence.
 * The five observed built-ins retain their contextual identity for View creation.
 * Unknown negative IDs and cross-list definitions reject; no field/write DTO is generated.
 */
export function decodeUatMetadataReadV2(value, expected) {
    const decoded = decodeMetadata(value, { ...expected, listType: 1 });
    return deepFreeze({ ...decoded, version: UAT_METADATA_READ_VERSION, owner: { ...decoded.owner, listType: 1 } });
}
/** Complete ListType 1/16 reads are explicit; the original V2 decoder keeps its Type 1 boundary. */
export function decodeUatLayoutMetadataRead(value, expected) {
    requireValue(expected.listType === 1 || expected.listType === 16, 'MetadataOwnerMismatch', 'listType');
    return deepFreeze({ ...decodeMetadata(value, expected), version: 'layout-1.0' });
}
function decodeMetadata(value, expected) {
    assertJson(value);
    const data = object(value, 'Data'), applicationId = int64(expected.applicationId), listId = int64(expected.listId);
    requireValue(data.ListSetId === applicationId && data.ListId === listId && data.Type === expected.listType, 'MetadataOwnerMismatch', 'Data');
    requireValue(Number.isSafeInteger(data.AppId) && Number(data.AppId) > 0, 'InvalidMetadataAppId', 'AppId');
    requireValue(typeof data.ReadOnly === 'boolean' && Array.isArray(data.Fields), 'IncompleteMetadata', 'ReadOnly/Fields');
    const listFields = [], updateFields = [], systemFields = [];
    const ids = new Set(), names = new Set();
    for (const [index, raw] of data.Fields.entries()) {
        const wrapper = object(raw, 'Fields/' + index), f = object(wrapper.Definition, 'Fields/' + index + '/Definition');
        requireValue(typeof wrapper.ReadOnly === 'boolean' && typeof f.IsSystem === 'boolean', 'IncompleteField', 'ReadOnly/IsSystem');
        const id = text(f.FieldID, 'FieldID'), name = text(f.FieldName, 'FieldName'), type = text(f.Type, 'Type');
        requireValue(!ids.has(id) && !names.has(name), 'DuplicateField', 'Fields');
        ids.add(id);
        names.add(name);
        let rules = null;
        if (f.Rules !== undefined && f.Rules !== null) {
            requireValue(typeof f.Rules === 'string', 'FieldCodecUnsupported', 'Rules');
            rules = JSON.parse(f.Rules);
            assertJson(rules);
        }
        const field = { fieldName: name, type, rules };
        updateFields.push(field);
        if (id.startsWith('-')) {
            requireValue(Object.hasOwn(systemNames, id) && systemNames[id] === name
                && f.ListID === '0' && wrapper.ReadOnly === true && f.IsSystem === true, 'UnsupportedSystemFieldBinding', 'Fields/' + index);
            systemFields.push({ fieldId: id, fieldName: name, contextualOwnerId: listId });
        }
        else {
            requireValue(f.ListID === listId, 'FieldOwnerMismatch', 'ListID');
            listFields.push({ ...field, fieldId: int64(id), displayName: text(f.DisplayName, 'DisplayName') });
        }
    }
    return { owner: { applicationId, listSetId: applicationId, listId, listType: expected.listType, scope: 'Application' },
        metadataAppId: Number(data.AppId), readOnly: data.ReadOnly, listFields, updateFields, systemFields,
        definitions: structuredClone(data.Fields), wire: structuredClone(value) };
}
