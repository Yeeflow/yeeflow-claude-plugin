import { isBuilderWhitespace } from '../../../contracts/text.js';
export const queryChangesProperty = 'queryChanges';
export function applyViewQueryChanges(changes, existing, listType, fields, resolve, create, readName, copy, invalid) {
    if (changes !== null && (typeof changes !== 'object' || Array.isArray(changes)))
        return invalid('queryChanges must be an object.');
    const request = (changes ?? {});
    if (Object.keys(request).some(key => key !== 'add' && key !== 'remove'))
        return invalid('queryChanges permits only add and remove.');
    const names = (value) => {
        if (value == null)
            return [];
        if (!Array.isArray(value))
            return invalid('queryChanges add and remove must be arrays.');
        return value.map(name => typeof name === 'string' && !isBuilderWhitespace(name) ? name : invalid('queryChanges requires nonempty field names.'));
    };
    const add = names(request.add), remove = names(request.remove);
    if (add.length + remove.length === 0)
        return invalid('queryChanges requires at least one field in add or remove.');
    const additions = add.map(resolve), removals = new Set(remove.map(name => resolve(name).FieldName));
    if (additions.some(field => removals.has(field.FieldName)))
        return invalid('A query field cannot be added and removed in the same change.');
    const common = ['ListDataID', 'CreatedBy', 'ModifiedBy', 'Created', 'Modified'];
    const defaults = listType === 1 || listType === 16 ? ['Title', ...common]
        : listType === 128 ? ['Name_CN', 'SPAccount', 'Email', 'LastLoginTime', ...common] : [];
    const query = existing ?? defaults.flatMap(name => {
        const field = fields.find(candidate => candidate.FieldName === name);
        return field ? [create(field)] : [];
    });
    const result = [], retained = new Set();
    for (const entry of query) {
        const name = readName(entry);
        if (typeof name !== 'string' || isBuilderWhitespace(name))
            return invalid('Existing query entries must have a FieldName.');
        if (removals.has(name) || retained.has(name))
            continue;
        retained.add(name);
        result.push(copy(entry));
    }
    for (const field of additions) {
        if (retained.has(field.FieldName))
            continue;
        retained.add(field.FieldName);
        result.push(create(field));
    }
    return result;
}
