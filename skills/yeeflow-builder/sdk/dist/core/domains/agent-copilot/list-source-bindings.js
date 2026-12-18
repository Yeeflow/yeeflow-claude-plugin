import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { AkAgentInitializationError } from './initialization.js';
import { completeAkAgentDefaultInputs } from './component-defaults.js';
import { akAgentListFieldValueType } from './component-values.js';
import { validateCompleteAkAgentQueryItemsFilters, validateCompleteNativeAkAgentQueryItemsFilters } from './query-items-filters.js';
import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeToString } from '../../native-json-node.js';
function invalid(message) { throw new AkAgentInitializationError('agent_component_source_binding_invalid', message); }
const scalarText = (value) => typeof value === 'string' ? value
    : typeof value === 'boolean' ? String(value) : value != null && !Array.isArray(value) && !(value instanceof Map) ? value.number : undefined;
const providerNodes = { clone: value => structuredClone(value),
    object: value => value instanceof Map ? value : undefined, array: value => Array.isArray(value) ? value : undefined,
    objectValue: value => value, arrayValue: value => value, fromProvider: value => value, nil: value => value == null,
    string: value => typeof value === 'string' ? value : undefined, text: scalarText, boolean: value => typeof value === 'boolean',
    validateFilters: validateCompleteAkAgentQueryItemsFilters };
const nativeNodes = { clone: cloneNativeJsonNode, object: value => nativeNodeObject(value ?? null),
    array: value => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined,
    objectValue: value => value, arrayValue: value => value, fromProvider: value => value === null ? null : new NativeJsonElement(serializeProviderJsonNode(value)),
    nil: value => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null',
    string: value => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : undefined,
    text: value => nativeJsonNodeToString(value) ?? undefined,
    boolean: value => value instanceof NativeJsonElement && (value.valueKind === 'True' || value.valueKind === 'False'),
    validateFilters: validateCompleteNativeAkAgentQueryItemsFilters };
export class AkAgentListNullReferenceError extends Error {
    exceptionType = 'NullReferenceException';
    constructor() { super('Object reference not set to an instance of an object.'); }
}
/** Actual ToDictionary stage runs before Inputs checks, preserving native malformed-metadata failure priority. */
function fieldsByName(metadata) {
    if (metadata.Fields == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    const fields = new Map();
    for (const field of metadata.Fields) {
        if (field == null)
            throw new AkAgentListNullReferenceError();
        if (field.FieldName == null)
            throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
        if (fields.has(field.FieldName))
            throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${field.FieldName}`);
        fields.set(field.FieldName, field);
    }
    return fields;
}
/** Complete original List Tool binding mutation after selected metadata/scope/writeability checks. */
export function initializeCompleteAkAgentListBindings(input, metadata, subType) {
    return initializeListBindings(input, metadata, subType, providerNodes);
}
export function initializeCompleteNativeAkAgentListBindings(input, metadata, subType) {
    return initializeListBindings(input, metadata, subType, nativeNodes);
}
function initializeListBindings(input, metadata, subType, nodes) {
    const settings = new Map([...input].map(([key, value]) => [key, nodes.clone(value)])), fields = fieldsByName(metadata);
    const inputs = nodes.array(settings.get('Inputs'));
    if (!inputs)
        invalid('Settings.Inputs must be an array.');
    settings.set('Inputs', nodes.arrayValue(inputs));
    const optional = (node, key) => {
        const value = nodes.string(node.get(key));
        return value !== undefined && !isBuilderWhitespace(value) ? value : undefined;
    };
    const defaultObjects = () => completeAkAgentDefaultInputs(3).map(value => nodes.object(nodes.fromProvider(value)));
    if (subType === 3) {
        const defaults = defaultObjects(), selected = new Map();
        for (const item of inputs) {
            const node = nodes.object(item), id = node ? optional(node, 'Id') : undefined;
            if (!node || id === undefined || !defaults.some(entry => nodes.string(entry.get('Id')) === id) || selected.has(id))
                invalid('Query Items Inputs must use unique fixed IDs: Filters, Fields, Sorts, PageNumber, PageSize.');
            selected.set(id, node);
        }
        for (const entry of defaults)
            for (const [key, value] of selected.get(nodes.string(entry.get('Id'))) ?? [])
                entry.set(key, nodes.clone(value));
        settings.set('Inputs', nodes.arrayValue(defaults.map(entry => nodes.objectValue(entry))));
        for (const entry of defaults) {
            if (nodes.text(entry.get('FillType')) !== '2')
                continue;
            const id = nodes.string(entry.get('Id'));
            if (!['Filters', 'Fields', 'Sorts'].includes(id))
                continue;
            const values = nodes.array(entry.get('Value'));
            if (!values)
                invalid(`Settings.Inputs.${id}.Value must be an editor array.`);
            if (id === 'Filters') {
                nodes.validateFilters(values, new Set(fields.keys()));
                continue;
            }
            entry.set('Value', nodes.arrayValue(values));
            if (id === 'Sorts' && values.length > 2)
                invalid('Query Items supports at most two Sorts: primary, then secondary.');
            const used = new Set();
            for (let index = 0; index < values.length; index++) {
                const value = nodes.object(values[index]);
                if (!value)
                    invalid(`Settings.Inputs.${id}.Value entries must be objects.`);
                values[index] = nodes.objectValue(value);
                const name = optional(value, id === 'Fields' ? 'Id' : 'SortName');
                if (name === undefined)
                    invalid(`Settings.Inputs.${id} entries must identify a FieldName.`);
                const field = fields.get(name);
                if (!field)
                    invalid(`'${name}' is not a FieldName in the selected list.`);
                if (used.has(name))
                    invalid(`Settings.Inputs.${id} contains duplicate field '${name}'.`);
                used.add(name);
                if (id === 'Fields') {
                    value.set('Name', nodes.fromProvider(field.DisplayName));
                    if (nodes.nil(value.get('Label')))
                        value.set('Label', nodes.fromProvider(field.DisplayName));
                    if (optional(value, 'Label') === undefined)
                        invalid('Query Items field Label must be a non-empty string.');
                }
                else {
                    if (nodes.nil(value.get('SortByDesc')))
                        value.set('SortByDesc', nodes.fromProvider(false));
                    if (!nodes.boolean(value.get('SortByDesc')))
                        invalid('SortByDesc must be a boolean.');
                }
            }
        }
        return settings;
    }
    const ids = new Set();
    for (let index = 0; index < inputs.length; index++) {
        const node = nodes.object(inputs[index]);
        if (!node)
            invalid('List tool Inputs entries must be objects.');
        inputs[index] = nodes.objectValue(node);
        const id = optional(node, 'Id');
        if (id === undefined)
            invalid('List tool Inputs entries must include an Id.');
        if (ids.has(id))
            invalid(`List tool Inputs contains duplicate Id '${id}'.`);
        ids.add(id);
        if ((subType === 5 || subType === 6) && id === 'ListDataID') {
            if (nodes.nil(node.get('Name')))
                node.set('Name', nodes.fromProvider('Record ID'));
            if (nodes.nil(node.get('Label')))
                node.set('Label', nodes.fromProvider('Record ID'));
            node.set('Type', nodes.fromProvider('input'));
        }
        else {
            const field = fields.get(id);
            if (subType === 6 || !field)
                invalid(`'${id}' is not a writable FieldName in the selected list.`);
            if (field.ReadOnly)
                invalid(`Selected field '${id}' is read-only.`);
            const type = node.get('Type');
            if (!nodes.nil(type) && akAgentListFieldValueType(nodes.text(type) ?? '') !== akAgentListFieldValueType(field.Type))
                invalid(`Settings.Inputs field '${id}' Type does not match the selected list field.`);
            if (nodes.nil(type))
                node.set('Type', nodes.fromProvider(field.Type));
            for (const key of ['Name', 'Label', 'Desc'])
                if (nodes.nil(node.get(key)))
                    node.set(key, nodes.fromProvider(field.DisplayName));
        }
        if (nodes.nil(node.get('FillType')))
            node.set('FillType', nodes.fromProvider('1'));
    }
    if (subType === 5 || subType === 6) {
        if (!ids.has('ListDataID'))
            inputs.unshift(nodes.fromProvider(new Map([['Id', 'ListDataID'], ['Name', 'Record ID'], ['Label', 'Record ID'], ['Type', 'input'], ['FillType', '1']])));
        else if (nodes.text(nodes.object(inputs[0])?.get('Id')) !== 'ListDataID')
            invalid('ListDataID must be the first input.');
    }
    if (subType === 5 && inputs.length < 2)
        invalid('Edit Item requires at least one selected field in addition to ListDataID.');
    return settings;
}
