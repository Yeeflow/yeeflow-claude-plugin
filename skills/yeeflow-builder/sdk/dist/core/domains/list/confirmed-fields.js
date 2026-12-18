import { isFieldWriteAcknowledgement } from '../../../contracts/form.js';
import { int64, requireValue, text } from '../../../contracts/values.js';
/** Bind references to the actual retained, validated field request and its receipt. */
export function validateConfirmedFields(values, listId) {
    int64(listId);
    requireValue(Array.isArray(values), 'ConfirmedFieldsUnavailable', 'fields');
    const ids = new Set(), names = new Set(), internal = new Set();
    for (const value of values) {
        const f = value.field;
        int64(f.FieldID);
        text(value.actionRef, 'actionRef');
        text(value.runId, 'runId');
        requireValue(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value.actionRef), 'UnconfirmedField', 'actionRef');
        text(f.InternalName, 'InternalName');
        text(f.DisplayName, 'DisplayName');
        requireValue(isFieldWriteAcknowledgement(value.proof) && value.definitionProof === 'HardValidatedFixedRequest'
            && value.isFilterMapping === 'unavailable' && f.ListID === listId && f.IsSystem === false
            && typeof f.Type === 'string' && f.Type.trim().length > 0 && typeof f.FieldType === 'string' && f.FieldType.trim().length > 0
            && Number.isInteger(f.FieldIndex) && f.FieldIndex > 0 && f.FieldName === f.FieldType + f.FieldIndex
            && !ids.has(f.FieldID) && !names.has(f.FieldName) && !internal.has(f.InternalName), 'UnconfirmedField', 'fields');
        ids.add(f.FieldID);
        names.add(f.FieldName);
        internal.add(f.InternalName);
    }
    return [...values];
}
