import { NativeJsonValueError, serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals, nativeJsonNodeToString } from '../../native-json-node.js';
import { AkAgentInitializationError } from './initialization.js';
import { getValidatedNativeCallApiConnectionConfig } from './api-connection-json.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const nil = (value) => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null';
const string = (value) => value instanceof NativeJsonElement && value.valueKind === 'String' ? value.getString() : undefined;
const textNode = (value) => new NativeJsonElement(serializeProviderJsonNode(value));
function object(parent, key) {
    const value = nativeNodeObject(parent.get(key) ?? null);
    if (value)
        parent.set(key, value);
    return value;
}
function required(parent, key, path) {
    const value = string(parent?.get(key));
    if (value === undefined || isBuilderWhitespace(value))
        invalid(`Call API requires a non-empty string ${path}.`);
    return value;
}
const array = (value) => Array.isArray(value) ? value
    : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined;
/** Runtime performs the actual cancellation check after this original required-Data stage. */
export function prepareCompleteNativeAkAgentCallApiSettings(input) {
    const settings = new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)]));
    return { settings, connectionId: required(object(settings, 'Data'), 'Value', 'Settings.Data.Value') };
}
/** Complete original post-cancellation Initialize body, including unchanged legacy fields and actual native deep equality. */
export function initializeCompleteNativeAkAgentCallApiBindings(prepared, connections, baseline = null, refreshConnection = false) {
    const settings = prepared.settings, connectionId = prepared.connectionId;
    const changed = (...keys) => baseline === null || keys.some(key => !nativeJsonNodeDeepEquals(baseline.get(key) ?? null, settings.get(key) ?? null));
    if (!connections.has(connectionId))
        invalid(`Connection '${connectionId}' requires the get_connections result in component ConnectionDetails.`);
    const details = connections.get(connectionId);
    if (details === null)
        throw Object.assign(new Error('Object reference not set to an instance of an object.'), { exceptionType: 'NullReferenceException' });
    if (details.Id !== connectionId)
        invalid('ConnectionDetails.Id must match Settings.Data.Value.');
    const config = getValidatedNativeCallApiConnectionConfig(details), method = string(settings.get('method'));
    if ((changed('method') || refreshConnection) && (method === undefined || !config.AllowedMethods.includes(method)))
        invalid("Call API Settings.method must be one of the selected Connection's Config.AllowedMethods.");
    if (changed('address', 'Inputs')) {
        const address = required(settings, 'address', 'Settings.address'), ids = new Set();
        for (const input of array(settings.get('Inputs')) ?? []) {
            if (nil(input)) {
                ids.add('');
                continue;
            }
            const entry = nativeNodeObject(input);
            if (!entry)
                throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
            ids.add(nativeJsonNodeToString(entry.get('Id')) ?? '');
        }
        for (const placeholder of address.matchAll(/\{\{([^{}]+)\}\}/g))
            if (!ids.has(placeholder[1]))
                invalid(`Call API address references undeclared tool input '${placeholder[1]}'.`);
    }
    if ((baseline === null || refreshConnection) && details.Scope != null && !isBuilderWhitespace(details.Scope))
        object(settings, 'Data').set('Scope', textNode(details.Scope));
    if (changed('credentialstype') || refreshConnection) {
        if (config.AuthorizationMode === 'On-Demand') {
            if (baseline === null && nil(settings.get('credentialstype')))
                settings.set('credentialstype', textNode('1'));
            const type = required(settings, 'credentialstype', 'Settings.credentialstype');
            if (type === '1') {
                if (details.UserConnectionID == null || isBuilderWhitespace(details.UserConnectionID))
                    invalid('Configured credentials require UserConnectionID from the selected Connection details.');
                settings.set('userConnectionID', textNode(details.UserConnectionID));
            }
            else if (type === '2')
                settings.delete('userConnectionID');
            else
                invalid("Call API Settings.credentialstype must be '1' or '2'.");
        }
        else {
            settings.delete('credentialstype');
            settings.delete('userConnectionID');
        }
    }
    if (baseline === null && method !== 'GET' && nil(settings.get('contentType')))
        settings.set('contentType', textNode('application/json'));
    if (!changed('contentType', 'body'))
        return settings;
    const content = settings.get('contentType');
    let contentType;
    if (!nil(content)) {
        contentType = string(content);
        if (contentType === undefined) {
            if (!(content instanceof NativeJsonElement) || ['Object', 'Array'].includes(content.valueKind))
                throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonValue'.");
            throw new NativeJsonValueError('InvalidOperationException', `An element of type '${content.valueKind}' cannot be converted to a 'System.String'.`);
        }
    }
    if (contentType !== undefined && !['multipart/form-data', 'application/x-www-form-urlencoded', 'application/json', 'application/octet-stream', 'text/plain'].includes(contentType))
        invalid('Call API Settings.contentType is unsupported.');
    const body = settings.get('body');
    if (nil(body))
        return settings;
    if (contentType === 'multipart/form-data' || contentType === 'application/x-www-form-urlencoded') {
        const fields = array(body);
        if (!fields)
            invalid('Call API form body must be an array of key/value/type entries.');
        for (const field of fields) {
            const entry = nativeNodeObject(field);
            if (!entry || !entry.has('value'))
                invalid('Call API form body entries require key, value and type.');
            required(entry, 'key', 'Settings.body.key');
            const type = required(entry, 'type', 'Settings.body.type');
            if (!['text', 'number', 'boolean', 'file'].includes(type) || type === 'file' && contentType === 'application/x-www-form-urlencoded')
                invalid('Call API form body type must be text, number, boolean, or file; URL encoded bodies do not support file.');
        }
    }
    else if (string(body) === undefined)
        invalid('Call API raw body must be a string.');
    return settings;
}
