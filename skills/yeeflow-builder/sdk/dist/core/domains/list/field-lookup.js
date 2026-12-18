import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeJsonDomArray as Arr, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
const ancillary = ['list_tooltip_field', 'sort-first', 'sort-second', 'search-fields', 'addition'];
const isArray = (node) => node instanceof Arr || Array.isArray(node);
const isObject = (node) => node instanceof Obj || node !== null && typeof node === 'object' && !(node instanceof Node) && !Array.isArray(node);
const get = (owner, key) => owner instanceof Obj ? owner.get(key) : Object.hasOwn(owner, key) ? owner[key] : null;
const at = (array, index) => array instanceof Arr ? array.get(index) : array[index];
const count = (array) => array instanceof Arr ? array.count : array.length;
function setString(owner, key, value) {
    if (owner instanceof Node)
        owner.set(key, Val.create(value, nativeJsonDomTypes.string));
    else if (Array.isArray(owner))
        owner[key] = value;
    else
        owner[key] = value;
}
const string = (node) => {
    if (typeof node === 'string')
        return node;
    if (!(node instanceof Val))
        return null;
    const value = node.tryGetValue(nativeJsonDomTypes.string);
    return value.success && typeof value.value === 'string' ? value.value : null;
};
const nodeText = (node) => node === null ? null : string(node) ?? (node instanceof Node ? node.toJsonString() : JSON.stringify(node));
const fieldName = (node) => {
    const value = string(node);
    return value === null || isBuilderWhitespace(value) ? null : trimBuilderWhitespace(value);
};
export function rejectDirectFieldLookupFilter(requested, fail) {
    if (requested?.tryGetProperty('listfilter') !== undefined)
        fail('Rules.listfilter', 'Configure Lookup filters through data_filter_configure.');
}
export function validateFieldLookupRebind(rules, original, changes, requested, fail) {
    const previous = nodeText(original === null ? null : get(original, 'listid'));
    if (previous === null || isBuilderWhitespace(previous) || /^0+$/.test(previous) || previous === nodeText(get(rules, 'listid')))
        return;
    const filter = get(rules, 'listfilter');
    if (isArray(filter) && count(filter) > 0)
        fail('Rules.listfilter', 'Clear the existing Lookup filter before changing the source list, then configure the filter against the new source through data_filter_configure.');
    for (const property of ancillary) {
        if (requested?.tryGetProperty(property)?.valueKind !== 'Null')
            continue;
        if (rules instanceof Obj)
            rules.remove(property);
        else
            delete rules[property];
    }
    if (get(changes, 'listfield') === null || fieldName(get(rules, 'listfield')) === null)
        fail('Rules.listfield', 'Specify the display field of the new Lookup source list.');
    const requireReference = (path, node, change) => {
        if (change === null && (isArray(node) ? count(node) > 0 : isObject(node) || fieldName(node) !== null))
            fail(`Rules.${path.replace('/', '.')}`, `Specify or clear the Lookup ${path} setting when changing the source list.`);
    };
    requireReference('list_tooltip_field', get(rules, 'list_tooltip_field'), get(changes, 'list_tooltip_field'));
    for (const property of ['sort-first', 'sort-second']) {
        const sort = get(rules, property), sortChange = get(changes, property);
        if (isObject(sort))
            requireReference(`${property}/SortName`, get(sort, 'SortName'), isObject(sortChange) ? get(sortChange, 'SortName') : null);
    }
    for (const property of ['search-fields', 'addition'])
        requireReference(property, get(rules, property), get(changes, property));
}
function addReference(references, owner, key, path) {
    const name = fieldName(get(owner, key));
    if (name !== null)
        references.push({ name, path, set: value => setString(owner, key, value) });
}
function sourceBinding(rules, requested, fail) {
    const includes = (name) => requested?.tryGetProperty(name) !== undefined;
    const sourceChanged = requested === null || ['listid', 'appid', 'listsetid'].some(includes);
    const references = [];
    for (const name of ['listfield', 'list_tooltip_field'])
        if (sourceChanged || includes(name))
            addReference(references, rules, name, `Rules.${name}`);
    for (const name of ['sort-first', 'sort-second']) {
        const sort = get(rules, name);
        if ((sourceChanged || includes(name)) && isObject(sort))
            addReference(references, sort, 'SortName', `Rules.${name}.SortName`);
    }
    const search = get(rules, 'search-fields');
    if ((sourceChanged || includes('search-fields')) && isArray(search))
        for (let index = 0; index < count(search); index++) {
            const name = string(at(search, index)), path = `Rules.search-fields[${index}]`;
            if (name === null || isBuilderWhitespace(name))
                fail(path, 'Each Lookup search field must be a non-empty source field reference.');
            const position = index;
            references.push({ name, path, set: value => setString(search, position, value) });
        }
    const listId = nodeText(get(rules, 'listid'));
    const addition = get(rules, 'addition');
    if ((sourceChanged || includes('addition')) && isArray(addition) && listId !== null && !isBuilderWhitespace(listId))
        for (let index = 0; index < count(addition); index++) {
            const mapping = at(addition, index);
            if (isObject(mapping))
                addReference(references, mapping, 'FieldName', `Rules.addition[${index}].FieldName`);
        }
    if (references.length === 0)
        return [];
    if (listId === null || isBuilderWhitespace(listId))
        fail('Rules.listid', 'Specify the source list before configuring Lookup source fields.');
    return [{ listId, appId: get(rules, 'appid'), listSetId: get(rules, 'listsetid'), path: 'Rules.', references }];
}
function sublistBindings(rules) {
    const variables = get(rules, 'list-variables');
    if (!isArray(variables))
        return [];
    const result = [];
    const display = (node) => isObject(node) ? fieldName(get(node, 'FieldName')) ?? fieldName(get(node, 'fieldName')) : fieldName(node);
    for (let index = 0; index < count(variables); index++) {
        const variable = at(variables, index);
        if (!isObject(variable) || string(get(variable, 'type')) !== 'lookup')
            continue;
        const raw = get(variable, 'value');
        let value = isObject(raw) ? raw : null;
        const encoded = fieldName(raw);
        if (encoded !== null) {
            try {
                const parsed = variable instanceof Obj ? Node.parse(encoded, undefined, {}, variable.hashContext) : JSON.parse(encoded);
                if (isObject(parsed))
                    value = parsed;
            }
            catch (error) {
                if (!(error instanceof NativeJsonParseError || error instanceof SyntaxError))
                    throw error;
            }
        }
        if (value === null)
            continue;
        const name = display(get(variable, 'displayFieldName')) ?? ['displayFieldName', 'listfield', 'listField', 'displayField']
            .map(property => display(get(value, property))).find(reference => reference !== null);
        const listId = fieldName(get(value, 'ListID')), path = `Rules.list-variables[${index}]`;
        if (!name || listId === null)
            continue;
        result.push({ listId, appId: get(value, 'AppID'), listSetId: get(value, 'ListSetID'), path: `${path}.value.`, sublist: true,
            references: [{ name, path: `${path}.displayFieldName`, set: resolved => setString(variable, 'displayFieldName', resolved) }] });
    }
    return result;
}
export function collectFieldLookupBindings(type, rules, requested, fail) {
    if (type === 'lookup')
        return sourceBinding(rules, requested, fail);
    if (type === 'list' && (requested === null || requested.tryGetProperty('list-variables') !== undefined))
        return sublistBindings(rules);
    return [];
}
export function applyFieldLookupBinding(binding, metadata, fail) {
    const { listId, path, sublist, appId, listSetId, references } = binding;
    const listKey = sublist ? 'ListID' : 'listid', appKey = sublist ? 'AppID' : 'appid', setKey = sublist ? 'ListSetID' : 'listsetid';
    if (metadata?.ListId !== listId || metadata.Fields === null)
        fail(path + listKey, `Cannot verify the fields of Lookup source list '${listId}'.`);
    if (appId !== null && nodeText(appId) !== String(metadata.AppId))
        fail(path + appKey, `The ${appKey} does not match Lookup source list '${listId}'.`);
    if (listSetId !== null && nodeText(listSetId) !== metadata.ListSetId)
        fail(path + setKey, `The ${setKey} does not match Lookup source list '${listId}'.`);
    for (const { name, path: fieldPath, set } of references) {
        const matches = new Set();
        for (const field of metadata.Fields)
            if (field !== null && (field.FieldName === name || field.InternalName === name))
                matches.add(field.FieldName);
        const [resolved] = matches;
        if (matches.size !== 1 || resolved == null)
            fail(fieldPath, `Field '${name}' is missing or ambiguous in Lookup source list '${listId}'.`);
        set(resolved);
    }
}
