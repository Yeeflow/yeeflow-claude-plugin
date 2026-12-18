/** Original field/value type mappings shared by the legacy and complete Native binding validators. */
export function akAgentListFieldValueType(type) {
    if (type === null)
        return null;
    if (['input_number', 'currency', 'percent', 'number'].includes(type))
        return 'number';
    if (['switch', 'boolean'].includes(type))
        return 'boolean';
    if (['datepicker', 'time', 'date'].includes(type))
        return 'date';
    for (const [values, value] of [[['identity-picker', 'user'], 'user'], [['cost-center-picker', 'costcenter'], 'costcenter'],
        [['organization-picker', 'groupselect'], 'groupselect'], [['location-picker', 'location'], 'location'],
        [['file-upload', 'file-upload-merge', 'file'], 'file'], [['icon-upload', 'img'], 'img'], [['signer', 'signature'], 'signature']])
        if (values.includes(type))
            return value;
    return ['metadata', 'mutiple-metadata', 'lookup'].includes(type) ? type : 'text';
}
export function normalizeAkAgentValueType(type) {
    return type === 'input' ? 'text' : type === 'input_number' ? 'number' : type === 'datepicker' ? 'date'
        : type === 'switch' ? 'boolean' : type === 'file-upload' ? 'file' : type;
}
