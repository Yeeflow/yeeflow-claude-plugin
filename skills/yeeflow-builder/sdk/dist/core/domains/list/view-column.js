/** Native column carrier shared by new Views and append-only default View changes. */
export function buildViewColumn(field, show, order, mobile) {
    return { DisplayName: field.displayName, FieldName: field.fieldName, FieldID: field.fieldId, Type: field.type,
        Show: show, Order: order, Mobile: mobile, Rules: structuredClone(field.rules ?? {}) };
}
