import { int64, requireValue, text } from '../contracts/values.js';
export function encodeBasicList(definition, target) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue(target.listType === 1 && target.objectId === target.listId && definition.ListID === target.listId && definition.Type === 1, 'IdentityMismatch', 'BasicList');
    if (definition.Fields !== undefined) {
        requireValue(Array.isArray(definition.Fields) && definition.Fields.length > 0, 'EmptyBasicListFields', 'Fields');
        const ids = new Set(), names = new Set(), internalNames = new Set(), indexes = new Set();
        for (const field of definition.Fields) {
            int64(field.FieldID, 'FieldID');
            text(field.FieldName, 'FieldName');
            text(field.InternalName, 'InternalName');
            requireValue(field.ListID === undefined || field.ListID === target.listId, 'FieldOwnerMismatch', 'ListID');
            requireValue(Number.isSafeInteger(field.FieldIndex) && field.FieldIndex > 0 && typeof field.FieldType === 'string'
                && field.FieldType.length > 0 && typeof field.Type === 'string' && field.Type.length > 0
                && Number.isInteger(field.Status) && typeof field.IsSystem === 'boolean' && typeof field.IsUnique === 'boolean', 'InvalidBasicListField', 'Fields');
            const indexKey = field.FieldType + ':' + field.FieldIndex;
            requireValue(!ids.has(field.FieldID) && !names.has(field.FieldName) && !internalNames.has(field.InternalName) && !indexes.has(indexKey), 'DuplicateBasicListFieldIdentity', 'Fields');
            ids.add(field.FieldID);
            names.add(field.FieldName);
            internalNames.add(field.InternalName);
            indexes.add(indexKey);
        }
    }
    return { applicationId: target.applicationId, listId: target.listId, input: { Mode: 'Create',
            Metadata: { Type: 1, Title: definition.Title, Description: definition.Description },
            ...(definition.Fields ? { Fields: { Upserts: definition.Fields.map(f => ({ ListID: target.listId, FieldID: f.FieldID,
                        FieldName: f.FieldName, FieldType: f.FieldType, FieldIndex: f.FieldIndex, DisplayName: f.DisplayName,
                        InternalName: f.InternalName, Type: f.Type, Status: f.Status, IsSystem: f.IsSystem, IsUnique: f.IsUnique,
                        DefaultValue: f.DefaultValue ?? null, Rules: JSON.stringify(f.Rules) })) } } : {}) } };
}
