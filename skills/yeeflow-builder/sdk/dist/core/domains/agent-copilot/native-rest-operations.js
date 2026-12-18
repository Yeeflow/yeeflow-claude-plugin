import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeToString, writeNativeJsonNode } from '../../native-json-node.js';
import { NativeJsonValueError, serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { readCompleteNativeAkAgentRestSchema } from './native-component-merge.js';
const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];
const metadata = ['$ref', 'summary', 'description', 'servers', 'parameters'];
const contentTypes = ['application/json', 'application/octet-stream', 'multipart/form-data', 'application/x-www-form-urlencoded'];
const nil = (node) => node == null || node instanceof NativeJsonElement && node.valueKind === 'Null';
const isObject = (node) => node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object';
const array = (node) => Array.isArray(node) ? node
    : node instanceof NativeJsonElement && node.valueKind === 'Array' ? [...node.enumerateArray()] : undefined;
const textNode = (text) => new NativeJsonElement(serializeProviderJsonNode(text));
function invalid(message) { throw new NativeJsonValueError('InvalidOperationException', 'Call REST API: ' + message); }
function text(node, ...keys) {
    for (const key of keys) {
        const value = node?.get(key);
        if (value instanceof NativeJsonElement && value.valueKind === 'String') {
            const result = value.getString();
            if (!isBuilderWhitespace(result))
                return trimBuilderWhitespace(result);
        }
    }
    return null;
}
const required = (node, key) => text(node, key) ?? invalid(`${key} must be a nonempty string.`);
const first = (node, a, b) => nil(node.get(a)) ? node.get(b) : node.get(a);
function* resolveObject(node, root, context) {
    const visited = new Set();
    while (isObject(node)) {
        const object = nativeNodeObject(node);
        if (!object.has('$ref'))
            return object;
        const reference = required(object, '$ref');
        if (!reference.startsWith('#/'))
            invalid(`External reference '${reference}' in ${context} must be bundled into the customer schema.`);
        if (visited.has(reference))
            invalid(`Cyclic reference '${reference}' in ${context}.`);
        visited.add(reference);
        node = root;
        for (const segment of reference.slice(2).split('/')) {
            const key = (yield { kind: 'UnescapeDataString', text: segment });
            node = isObject(node) ? nativeNodeObject(node).get(key.replaceAll('~1', '/').replaceAll('~0', '~')) : null;
        }
        if (nil(node))
            invalid(`Unresolved reference '${reference}' in ${context}.`);
    }
    return invalid(`${context} must be an object.`);
}
function* parameters(path, operation, root) {
    const result = new Map();
    for (const node of [path, operation]) {
        if (nil(node))
            continue;
        const entries = array(node);
        if (!entries)
            invalid('parameters must be an array.');
        const local = new Set();
        for (const entry of entries) {
            const parameter = yield* resolveObject(entry, root, 'parameter');
            const name = required(parameter, 'name'), location = required(parameter, 'in');
            if (!['path', 'query', 'header', 'cookie'].includes(location))
                invalid('parameters must use path/query/header/cookie locations; Swagger body/formData parameters require conversion to OpenAPI 3.');
            const key = serializeProviderJsonNode([name, location]);
            if (local.has(key))
                invalid('parameters contain duplicate names and locations.');
            local.add(key);
            result.set(key, parameter);
        }
    }
    return [...result.values()].map(cloneNativeJsonNode);
}
function* body(node, root) {
    if (nil(node))
        return [null, ''];
    const request = yield* resolveObject(node, root, 'requestBody');
    const lower = request.get('content'), upper = request.get('Content');
    const content = isObject(lower) ? nativeNodeObject(lower) : isObject(upper) ? nativeNodeObject(upper) : invalid('requestBody must declare a content object.');
    const type = contentTypes.find(value => content.has(value)) ?? content.keys().next().value ?? invalid('requestBody.content must declare a media type.');
    const selected = content.get(type);
    if (!isObject(selected))
        invalid('requestBody media type must be an object.');
    const media = nativeNodeObject(selected);
    let schema = first(media, 'schema', 'Schema');
    if (isObject(schema))
        schema = yield* resolveObject(schema, root, 'request body schema');
    return [cloneNativeJsonNode(schema ?? null), type];
}
function baseUrl(schema) {
    const direct = text(schema, 'url', 'URL', 'baseUrl', 'BaseUrl');
    if (direct !== null)
        return direct;
    const servers = array(first(schema, 'servers', 'Servers'));
    for (const server of servers ?? [])
        if (isObject(server)) {
            const url = text(nativeNodeObject(server), 'url', 'URL');
            if (url !== null)
                return url;
        }
    const hostname = text(schema, 'host', 'Host');
    if (hostname === null)
        return null;
    const schemes = array(first(schema, 'schemes', 'Schemes'));
    const scheme = schemes?.some(value => nativeJsonNodeToString(value) === 'https') ? 'https'
        : nativeJsonNodeToString(schemes?.[0]) ?? 'https';
    return `${scheme}://${hostname}${text(schema, 'basePath', 'BasePath') ?? ''}`;
}
/** Complete original REST initializer. Mutates the caller-owned Settings copy, including failure mutations.
 * No URI or GUID fallback exists: the consumer resumes each original platform request with its real result.
 */
export function* initializeCompleteNativeAkAgentRestOperations(settings) {
    const schemaNode = readCompleteNativeAkAgentRestSchema(settings.get('schema'));
    const previous = nil(settings.get('operations')) ? [] : array(settings.get('operations')) ?? invalid('operations must be an array.');
    const overrides = new Map();
    for (const node of previous) {
        if (!isObject(node))
            invalid('operations entries must be objects.');
        const operation = nativeNodeObject(node);
        const path = required(operation, 'Path'), method = (yield { kind: 'ToUpperInvariant', text: required(operation, 'Method') });
        const key = serializeProviderJsonNode([path, method]);
        if (overrides.has(key))
            invalid('operations contain duplicate paths and methods.');
        overrides.set(key, operation);
    }
    const result = [], ids = new Set();
    const schema = nativeNodeObject(schemaNode);
    const lower = schema.get('paths'), upper = schema.get('Paths');
    const paths = isObject(lower) ? nativeNodeObject(lower) : isObject(upper) ? nativeNodeObject(upper) : invalid('schema must contain an OpenAPI paths object.');
    for (const [path, rawPath] of paths) {
        if (ordinalIgnoreCaseKey(path).startsWith('X-'))
            continue;
        if (!path.startsWith('/'))
            invalid(`Invalid OpenAPI path '${path}'.`);
        const pathItem = yield* resolveObject(rawPath, schema, `path '${path}'`);
        for (const [method, rawOperation] of pathItem) {
            if (metadata.includes(method) || ordinalIgnoreCaseKey(method).startsWith('X-'))
                continue;
            if (!methods.includes(ordinalIgnoreCaseKey(method)))
                invalid(`Unsupported OpenAPI method '${method}'.`);
            const source = yield* resolveObject(rawOperation, schema, `operation '${method} ${path}'`);
            const verb = (yield { kind: 'ToUpperInvariant', text: method });
            const previousOperation = overrides.get(serializeProviderJsonNode([path, verb])) ?? null;
            const selectedParameters = yield* parameters(pathItem.get('parameters'), source.get('parameters'), schema);
            const [requestBody, contentType] = yield* body(first(source, 'requestBody', 'RequestBody'), schema);
            const name = text(source, 'Name', 'name', 'operationId', 'summary') ?? `${verb} ${path}`;
            const id = text(previousOperation, 'Id') ?? (yield { kind: 'NewGuid' });
            if (ids.has(id))
                invalid('operation IDs must be unique.');
            ids.add(id);
            result.push(new Map([
                ['Name', textNode(name)], ['Label', textNode(text(previousOperation, 'Label') ?? name)],
                ['Method', textNode(verb)], ['Path', textNode(path)], ['Parameters', selectedParameters],
                ['RequestBody', requestBody], ['ContentType', textNode(contentType)],
                ['Desc', textNode(text(previousOperation, 'Desc') ?? text(source, 'Description', 'description', 'x-description', 'summary') ?? name)],
                ['Id', textNode(id)], ['FillType', textNode('1')],
            ]));
            if (result.length > 30)
                invalid('schema contains more than 30 operations; provide a document with at most 30.');
        }
    }
    if (!result.length)
        invalid('schema contains no supported operations.');
    settings.set('operations', result);
    const url = text(settings, 'baseurl') ?? baseUrl(schema);
    settings.set('baseurl', textNode(url ?? ''));
    if (url !== null && !(yield { kind: 'IsAbsoluteHttpsUri', text: url }))
        invalid('baseurl must be an absolute HTTPS URL. Supply a baseurl if schema has no usable URL.');
    if (isObject(settings.get('schema')))
        settings.set('schema', textNode(writeNativeJsonNode(schema, 'basic-latin', 1000)));
}
