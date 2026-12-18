import { materializeProviderJson, NativeJsonParseError, NativeJsonValueError, parseNativeJson, serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { AkAgentInitializationError } from './initialization.js';
import { NativeJsonElement, NativeJsonDocument } from '../../native-json-element.js';
import { serializeNativeAgentJson } from '../../agent-json.js';
import { NativeJsonSerializerError } from '../../native-json-serializer.js';
import { nativeNodeObject, cloneNativeJsonNode, writeNativeJsonNode } from '../../native-json-node.js';
const nativeObject = (value) => value != null && typeof value === 'object' && !Array.isArray(value) && 'properties' in value;
const nonempty = (value) => typeof value === 'string' && !isBuilderWhitespace(value);
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const decoded = (value) => materializeProviderJson(value);
function firstOrdinal(value, name) {
    if (!nativeObject(value))
        return undefined;
    const target = ordinalIgnoreCaseKey(name);
    for (const [key, item] of value.properties)
        if (ordinalIgnoreCaseKey(decoded(key)) === target)
            return item;
    return undefined;
}
function lastExact(value, name) {
    for (let index = value.properties.length - 1; index >= 0; index--)
        if (value.properties[index][0] === name)
            return value.properties[index][1];
    return undefined;
}
function agentVariableRows(settings, draft, property, reader) {
    let variables = reader.first(settings, property);
    if (variables === undefined) {
        variables = reader.first(draft(), property);
        if (variables === undefined)
            invalid(`Selected Agent Draft.${property} must be an array.`);
    }
    const entries = reader.array(variables);
    if (!entries)
        invalid(`Selected Agent Settings.${property} must be an array.`);
    return entries.map((variable, index) => {
        const failure = `Selected Agent Settings.${property}[${index}] must include non-empty string id and type values.`;
        if (!reader.isObject(variable))
            invalid(failure);
        const id = reader.string(reader.first(variable, 'id'));
        if (!nonempty(id))
            invalid(failure);
        const type = reader.string(reader.first(variable, 'type'));
        if (!nonempty(type))
            invalid(failure);
        return { id, type, description: reader.string(reader.first(variable, 'description')) };
    });
}
const legacyReader = { isObject: nativeObject, array: value => Array.isArray(value) ? value : undefined,
    first: firstOrdinal, string: value => typeof value === 'string' ? decoded(value) : null,
    last(value, name) {
        if (!nativeObject(value)) {
            const kind = value === null ? 'Null' : Array.isArray(value) ? 'Array' : typeof value === 'string' ? 'String' : typeof value === 'boolean' ? value ? 'True' : 'False' : 'Number';
            throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Object', but the target element has type '${kind}'.`);
        }
        return lastExact(value, name);
    } };
const elementReader = { isObject: value => value.valueKind === 'Object',
    array: value => value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined,
    first(value, name) {
        if (value.valueKind !== 'Object')
            return undefined;
        const target = ordinalIgnoreCaseKey(name);
        for (const property of value.enumerateObject())
            if (ordinalIgnoreCaseKey(property.name) === target)
                return property.value;
        return undefined;
    }, last: (value, name) => value.tryGetProperty(name), string: value => value?.valueKind === 'String' ? value.getString() : null };
/** Original JsonDocument variable reader: first OrdinalIgnoreCase match, encoded Settings and typed Draft fallback. */
export function readCompleteSelectedAkAgentVariables(source, property) {
    let settings = source.Settings;
    if (typeof settings === 'string') {
        try {
            settings = parseNativeJson(decoded(settings));
        }
        catch (error) {
            if (error instanceof NativeJsonParseError)
                invalid('Selected Agent Settings contains invalid JSON.');
            throw error;
        }
    }
    else if (!nativeObject(settings))
        invalid('Selected Agent Settings must be a JSON object or a JSON-encoded object string.');
    return agentVariableRows(settings, () => source.Draft, property, legacyReader);
}
/** Complete source DTO, strict JsonDocument encoded-string entry and default typed Draft serialization.
 * Raw JsonElement property order stays lazy; only the first OrdinalIgnoreCase match is read.
 */
export function readCompleteNativeSelectedAkAgentVariables(source, property) {
    let document;
    try {
        let settings = source.Settings;
        if (settings.valueKind === 'String') {
            document = new NativeJsonDocument(settings.getString() ?? '{}');
            settings = document.rootElement;
        }
        else if (settings.valueKind !== 'Object')
            invalid('Selected Agent Settings must be a JSON object or a JSON-encoded object string.');
        return agentVariableRows(settings, () => new NativeJsonElement(serializeNativeAgentJson(source.Draft, 'AkAgentDraftDefinition', 'default')), property, elementReader);
    }
    catch (error) {
        if (error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
            invalid('Selected Agent Settings contains invalid JSON.');
        throw error;
    }
    finally {
        document?.dispose();
    }
}
/** Source JsonElement.TryGetProperty uses its last exact match; Basic parsing does not impose new variable-type rules. */
export function readCompleteWorkflowBasicVariables(value) {
    return workflowVariableRows(value, legacyReader);
}
export function readCompleteNativeWorkflowBasicVariables(value) {
    return workflowVariableRows(value, elementReader);
}
function workflowVariableRows(value, reader) {
    let basic = value;
    if (reader.isObject(basic)) {
        const nested = reader.last(basic, 'basic');
        if (nested !== undefined)
            basic = nested;
    }
    if (reader.isObject(basic)) {
        const nested = reader.last(basic, 'Basic');
        if (nested !== undefined)
            basic = nested;
    }
    const entries = reader.array(basic);
    if (!entries)
        invalid('Selected Workflow metadata does not contain a Basic variables array.');
    const ids = new Set();
    const string = (variable, ...names) => {
        for (const name of names) {
            const item = reader.string(reader.last(variable, name));
            if (item !== null)
                return item;
        }
        return null;
    };
    return entries.map(variable => {
        const id = string(variable, 'id', 'Id');
        if (id == null)
            invalid('A Workflow Basic variable is missing its id.');
        const type = string(variable, 'type', 'Type');
        if (type == null)
            invalid(`Workflow Basic variable '${id}' is missing its type.`);
        if (ids.has(id))
            invalid(`Workflow Basic variable ID '${id}' is duplicated.`);
        ids.add(id);
        return { id, type, description: string(variable, 'description', 'Description') ?? string(variable, 'name', 'Name') };
    });
}
const providerBindings = { object: value => value instanceof Map ? value : undefined,
    nil: value => value == null, string: value => typeof value === 'string' ? value : null,
    text: value => serializeProviderJsonNode(value).replace(/^"+|"+$/g, ''), clone: value => structuredClone(value),
    makeObject: value => value, makeString: value => value,
    duplicateSource: id => invalid(`An item with the same key has already been added. Key: ${id}`) };
const nativeBindings = { object: nativeNodeObject,
    nil: value => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null',
    string: value => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : null,
    text: value => writeNativeJsonNode(value).replace(/^"+|"+$/g, ''), clone: cloneNativeJsonNode,
    makeObject: value => value, makeString: value => new NativeJsonElement(serializeProviderJsonNode(value)),
    duplicateSource(id) { throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${id}`); } };
/** Every authoritative Run Agent input is emitted in source order; only FillType 2 retains the requested Value. */
export function buildCompleteRunAgentInputs(requested, variables) {
    return buildSourceInputs(requested, variables, providerBindings);
}
export function buildCompleteNativeRunAgentInputs(requested, variables) {
    return buildSourceInputs(requested, variables, nativeBindings);
}
function buildSourceInputs(requested, variables, nodes) {
    const byId = new Map();
    for (const item of requested) {
        const entry = nodes.object(item), id = nodes.string(entry?.get('Id'));
        if (!entry || !nonempty(id))
            invalid('Run Agent Inputs must include an Id from the selected Agent.');
        if (byId.has(id))
            invalid(`Run Agent Inputs contains duplicate Id '${id}'.`);
        byId.set(id, entry);
    }
    const sourceIds = new Set(variables.map(variable => variable.id)), unknown = [...byId.keys()].filter(id => !sourceIds.has(id));
    if (unknown.length)
        invalid(`Run Agent Inputs contains IDs not defined by the selected Agent: ${unknown.join(', ')}.`);
    const optionalString = (value, name) => { const text = nodes.string(value?.get(name)); return nonempty(text) ? text : null; };
    return variables.map(source => {
        const selected = byId.get(source.id), name = optionalString(selected, 'Name') ?? optionalString(selected, 'Label') ?? source.id;
        const description = optionalString(selected, 'Desc') ?? (nonempty(source.description) ? source.description : source.id);
        const fillType = optionalString(selected, 'FillType') ?? '1';
        const fields = [['Name', name], ['Label', name], ['Desc', description], ['Id', source.id], ['Type', source.type], ['FillType', fillType]];
        const input = new Map(fields.map(([key, value]) => [key, nodes.makeString(value)]));
        if (fillType === '2' && selected?.has('Value'))
            input.set('Value', nodes.clone(selected.get('Value')));
        return nodes.makeObject(input);
    });
}
/** Original output/Workflow binding validation. Numeric tokens and the native BasicLatin encoder remain exact. */
export function validateCompleteAkAgentSourceVariables(selected, variables, path) {
    return validateSourceBindings(selected, variables, path, providerBindings);
}
export function validateCompleteNativeAkAgentSourceVariables(selected, variables, path) {
    return validateSourceBindings(selected, variables, path, nativeBindings);
}
function validateSourceBindings(selected, variables, path, nodes) {
    const byId = new Map();
    for (const source of variables) {
        if (byId.has(source.id))
            nodes.duplicateSource(source.id);
        byId.set(source.id, source);
    }
    const used = new Set(), result = [];
    for (const selectedItem of selected) {
        const item = nodes.object(nodes.clone(selectedItem));
        if (!item || nodes.nil(item.get('Id')))
            invalid(`${path} entries must include an Id from the selected source.`);
        const id = nodes.text(item.get('Id'));
        if (used.has(id))
            invalid(`${path} contains duplicate variable ID '${id}'.`);
        used.add(id);
        const source = byId.get(id);
        if (!source)
            invalid(`${path} contains '${id}', which is not defined by the selected source.`);
        const selectedType = nodes.nil(item.get('Type')) ? null : nodes.text(item.get('Type'));
        if (selectedType != null && selectedType !== source.type)
            invalid(`${path} variable '${id}' has Type '${selectedType}', but its source Type is '${source.type}'.`);
        for (const [key, value] of [['Name', source.id], ['Label', source.id], ['Desc', nonempty(source.description) ? source.description : source.id]])
            if (nodes.nil(item.get(key)))
                item.set(key, nodes.makeString(value));
        item.set('Type', nodes.makeString(source.type));
        if (nodes.nil(item.get('FillType')))
            item.set('FillType', nodes.makeString('1'));
        result.push(nodes.makeObject(item));
    }
    return result;
}
export function requiredCompleteAkAgentSourceId(data, component) {
    return requiredSourceId(data, component, providerBindings);
}
export function requiredCompleteNativeAkAgentSourceId(data, component) {
    return requiredSourceId(data, component, nativeBindings);
}
export function readCompleteNativeAkAgentSourceString(data, property) {
    const value = data.get(property);
    return nativeBindings.nil(value) ? null : nativeBindings.text(value);
}
function requiredSourceId(data, component, nodes) {
    const value = data.get('Value'), id = nodes.nil(value) ? '' : nodes.text(value);
    if (isBuilderWhitespace(id))
        invalid(`${component} requires Settings.Data.Value from the selected source.`);
    return id;
}
export function validateCompleteAkAgentSourceIdentity(data, source, component) {
    validateSourceIdentity(data, source, component, providerBindings);
}
export function validateCompleteNativeAkAgentSourceIdentity(data, source, component) {
    validateSourceIdentity(data, source, component, nativeBindings);
}
function validateSourceIdentity(data, source, component, nodes) {
    const appId = data.get('AppID'), listSetId = data.get('ListSetID');
    if (source.appId != null && !nodes.nil(appId) && nodes.text(appId) !== String(source.appId))
        invalid(`${component} Settings.Data.AppID does not match the selected source.`);
    if (source.listSetId != null && !nodes.nil(listSetId) && nodes.text(listSetId) !== source.listSetId)
        invalid(`${component} Settings.Data.ListSetID does not match the selected source.`);
}
