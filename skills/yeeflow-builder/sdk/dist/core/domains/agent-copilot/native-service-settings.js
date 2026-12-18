import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals, nativeJsonNodeToString } from '../../native-json-node.js';
import { validateNativeCallApiConnectionDetails } from './api-connection-json.js';
import { AkAgentInitializationError } from './initialization.js';
import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
function clrError(exceptionType, message) { throw Object.assign(new Error(message), { exceptionType }); }
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
const node = (value) => value === null ? null : new NativeJsonElement(serializeProviderJsonNode(value));
const array = (value) => Array.isArray(value) ? value
    : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined;
function object(value) { return nativeNodeObject(value ?? null); }
function required(value, key) {
    const item = value?.get(key);
    if (item instanceof NativeJsonElement && !['Null', 'Object', 'Array'].includes(item.valueKind)) {
        const text = nativeJsonNodeToString(item);
        if (!isBuilderWhitespace(text))
            return text;
    }
    invalid(`Missing '${key}' in tool source settings.`);
}
export function cloneCompleteNativeAkAgentServiceSettings(input) {
    return new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
}
export function requiredCompleteNativeAkAgentServiceId(settings) {
    return required(object(settings.get('Data')), 'Value');
}
function initializeVariables(settings, key, source, fillType) {
    const original = settings.get(key), current = array(original);
    if (!nil(original) && !current)
        invalid(`Service ${key} must be an array.`);
    const selected = new Map();
    for (const value of current ?? []) {
        const entry = object(value);
        if (!entry)
            invalid(`Service ${key} entries must be objects.`);
        const id = required(entry, 'Id');
        if (selected.has(id))
            invalid(`Service ${key} contains duplicate IDs.`);
        selected.set(id, entry);
    }
    if (source === null)
        clrError('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    const parameters = source.map(parameter => {
        if (parameter === null)
            clrError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return parameter;
    });
    const ids = parameters.map(parameter => parameter.Id);
    if ([...selected.keys()].some(id => !ids.includes(id)))
        invalid(`Service ${key} contains a parameter absent from the selected service.`);
    const initialized = [];
    for (const parameter of parameters) {
        if (parameter.Id === null)
            clrError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
        const entry = selected.has(parameter.Id) ? cloneNativeJsonNode(selected.get(parameter.Id)) : new Map();
        const type = entry.get('Type');
        if (!nil(type) && nativeJsonNodeToString(type) !== parameter.Type)
            invalid(`Service ${key} parameter '${parameter.Id}' has a mismatched Type.`);
        entry.set('Id', node(parameter.Id));
        for (const name of ['Name', 'Label'])
            if (nil(entry.get(name)))
                entry.set(name, node(parameter.Id));
        if (nil(entry.get('Desc')))
            entry.set('Desc', node(parameter.Description ?? parameter.Id));
        entry.set('Type', node(parameter.Type));
        if (nil(entry.get('FillType')))
            entry.set('FillType', node(fillType));
        initialized.push(entry);
    }
    settings.set(key, initialized);
}
function validateVariables(settings, key, source) {
    const entries = array(settings.get(key));
    if (!entries)
        invalid(`Service ${key} must match the selected service parameters.`);
    if (source === null)
        clrError('NullReferenceException', 'Object reference not set to an instance of an object.');
    if (entries.length !== source.length)
        invalid(`Service ${key} must match the selected service parameters.`);
    const ids = new Set();
    for (const value of entries) {
        const entry = object(value);
        if (!entry)
            invalid(`Service ${key} entries must be objects.`);
        const id = required(entry, 'Id');
        if (ids.has(id))
            invalid(`Service ${key} contains an unknown, duplicate or mismatched parameter.`);
        ids.add(id);
        let match;
        for (const parameter of source) {
            if (parameter === null)
                clrError('NullReferenceException', 'Object reference not set to an instance of an object.');
            if (parameter.Id === id) {
                if (match)
                    clrError('InvalidOperationException', 'Sequence contains more than one matching element');
                match = parameter;
            }
        }
        if (!match || required(entry, 'Type') !== match.Type)
            invalid(`Service ${key} contains an unknown, duplicate or mismatched parameter.`);
    }
}
/** Each yield is an original cancellation checkpoint; runtime supplies the actual cancellation effect. */
export function* initializeCompleteNativeAkAgentServiceBindings(settings, config, connections) {
    initializeVariables(settings, 'Inputs', config.Params, '1');
    if (nativeJsonNodeToString(settings.get('runType') ?? null) !== '2')
        initializeVariables(settings, 'Outputs', config.Outputs, '1');
    initializeVariables(settings, 'Connections', config.Connections, '2');
    for (const value of array(settings.get('Connections'))) {
        const entry = object(value);
        const binding = object(entry.get('Value'));
        if (!binding || nil(binding.get('connectionid')))
            invalid(`Service Connection '${nativeJsonNodeToString(entry.get('Id') ?? null) ?? ''}' requires Value.connectionid from a selected HTTP/OAuth connection query.`);
        const id = required(binding, 'connectionid');
        yield;
        if (!connections.has(id))
            invalid(`Connection '${id}' requires the get_connections result in component ConnectionDetails. Do not query the application connection list for global bindings.`);
        const connection = connections.get(id);
        if (connection === null)
            clrError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (connection.Id !== id)
            invalid('ConnectionDetails.Id must match the selected Service connection binding.');
        validateNativeCallApiConnectionDetails(connection);
        entry.set('FillType', node('2'));
        if (nil(entry.get('credentialstype')))
            entry.set('credentialstype', node('1'));
        if (!['1', '2'].includes(required(entry, 'credentialstype')))
            invalid("Service Connection credentialstype must be '1' or '2'.");
        entry.set('Value', new Map([['connectionid', node(connection.Id)], ['userconnectionid', node(connection.UserConnectionID === null || isBuilderWhitespace(connection.UserConnectionID) ? '0' : connection.UserConnectionID)]]));
    }
    return settings;
}
export function* validateCompleteNativeAkAgentServiceBindings(settings, config, connections, baseline = null, refreshConnections = false) {
    const changed = (key) => baseline === null || !nativeJsonNodeDeepEquals(baseline.get(key) ?? null, settings.get(key) ?? null);
    if (changed('Inputs'))
        validateVariables(settings, 'Inputs', config.Params);
    if (changed('Outputs') && nativeJsonNodeToString(settings.get('runType') ?? null) !== '2')
        validateVariables(settings, 'Outputs', config.Outputs);
    if (!changed('Connections') && !refreshConnections)
        return settings;
    validateVariables(settings, 'Connections', config.Connections);
    for (const value of array(settings.get('Connections'))) {
        const entry = object(value);
        yield;
        const id = required(object(entry.get('Value')), 'connectionid');
        if (!connections.has(id))
            invalid('Service connection requires matching queried ConnectionDetails.');
        const connection = connections.get(id);
        if (connection === null)
            clrError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (connection.Id !== id)
            invalid('Service connection requires matching queried ConnectionDetails.');
        validateNativeCallApiConnectionDetails(connection);
        if (!['1', '2'].includes(required(entry, 'credentialstype')))
            invalid("Service Connection credentialstype must be '1' or '2'.");
    }
    return settings;
}
