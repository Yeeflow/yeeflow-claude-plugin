export const filterNumericTypes = Object.freeze(['number', 'decimal', 'integer', 'input_number', 'currency', 'percent', 'rate']);
export const filterDateTypes = Object.freeze(['datetime', 'date', 'datepicker', 'time']);
export const filterScalarTextTypes = Object.freeze(['string', 'text', 'input', 'autonumber', 'radio', 'select', 'metadata', 'hyperlink']);
export const filterReferenceTypes = Object.freeze(['mutiple-metadata', 'lookup', 'identity-picker', 'cost-center-picker', 'organization-picker', 'location-picker', 'tag', 'checkbox']);
const capabilities = new Map();
function assign(types, operators) {
    for (const type of types)
        capabilities.set(type, Object.freeze([...operators]));
}
assign(['string', 'text', 'input', 'autonumber'], ['0', '5', '6', '7', '8', '9', '17']);
assign(['hyperlink'], ['0', '5', '6', '7', '8']);
assign(['radio', 'select', 'metadata'], ['0', '5', '6', '7', '9', '17']);
assign(['checkbox'], ['6', '7', '9', '17']);
assign(filterNumericTypes.filter(type => type !== 'rate'), ['0', '1', '2', '3', '4', '5', '6', '7', '9', '17']);
assign(filterDateTypes, ['0', '1', '2', '3', '4', '5', '6', '7', '16']);
assign(['boolean', 'bool', 'switch'], ['0']);
assign(['mutiple-metadata'], ['10', '18', '6', '7']);
assign(['location-picker'], ['0', '6', '7', '9', '17']);
assign(['tag'], ['9', '10']);
assign(['textarea', 'richtext', 'file-upload', 'icon-upload', 'signer', 'list', 'rate', 'vacation', 'lookup-list'], ['0', '1', '2', '3', '4', '5', '6', '7']);
/** Original AllowedOperators table. Unknown types remain an explicit caller diagnostic. */
export function filterFieldOperatorCapabilities(fieldName, type, multiple, encrypted) {
    if (fieldName === '_Path')
        return ['0'];
    if (encrypted)
        return ['0', '5', '6', '7'];
    if (type === 'lookup')
        return multiple ? ['10', '18', '6', '7', '9', '17'] : ['0', '5', '6', '7', '9', '17'];
    if (type === 'identity-picker')
        return multiple ? ['10', '18', '12', '6', '7', '9', '17'] : ['0', '5', '11', '6', '7', '9', '17'];
    if (type === 'cost-center-picker' || type === 'organization-picker')
        return multiple ? ['10', '18', '6', '7', '9', '17'] : ['0', '6', '7', '9', '17'];
    return capabilities.get(type);
}
export function filterStaticValueCategory(type) {
    if (filterNumericTypes.includes(type))
        return 'number';
    if (filterDateTypes.includes(type))
        return 'datetime';
    if (['boolean', 'bool', 'switch'].includes(type))
        return 'boolean';
    if ([...filterScalarTextTypes, ...filterReferenceTypes, 'textarea', 'richtext', 'file-upload', 'icon-upload', 'signer'].includes(type))
        return 'string';
    return undefined;
}
