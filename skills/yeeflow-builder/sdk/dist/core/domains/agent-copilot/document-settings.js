import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode } from '../../native-json-node.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { AkAgentInitializationError } from './initialization.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
function invalid(message) { throw new AkAgentInitializationError('agent_definition_invalid', message); }
const object = (value) => value instanceof Map ? value : undefined;
const scalar = (value) => typeof value === 'string' ? value
    : typeof value === 'boolean' ? String(value) : value != null && !Array.isArray(value) && !(value instanceof Map) ? value.number : undefined;
function nativeLong(value) {
    if (value == null || typeof value !== 'object' || Array.isArray(value) || value instanceof Map)
        return undefined;
    return readLong(value.number);
}
function readLong(text) {
    try {
        return deserializeNativeJson(text, { kind: 'int64' });
    }
    catch (error) {
        if (error instanceof NativeJsonSerializerError)
            return undefined;
        throw error;
    }
}
export function isCompleteAkAgentDocumentNameValue(value) {
    if (!(value instanceof Map))
        return false;
    const type = value.get('type'), mode = type != null && typeof type === 'object' && !Array.isArray(type) && !(type instanceof Map) ? type.number : undefined;
    const content = value.get('value');
    return mode === '1' && content instanceof Map || mode === '2' && Array.isArray(content) && content.length > 0 && content.every(token => token instanceof Map);
}
/** Complete original subtype 11 InitializeDocument over the already materialized JsonNode stage.
 * The allocator supplies actual native Guid.NewGuid identities at each original allocation point.
 */
export function initializeCompleteAkAgentDocumentSettings(input, nextTemplateId) {
    return initializeDocument(structuredClone(input), nextTemplateId, providerNodes);
}
const providerNodes = {
    object, array: value => Array.isArray(value) ? value : undefined, fromObject: value => value, fromArray: value => value,
    string: value => value, number: value => ({ number: value }), null: null, missing: value => value == null,
    scalar, nodeText: scalar, long: nativeLong, clone: value => structuredClone(value), nameValue: isCompleteAkAgentDocumentNameValue,
};
function initializeDocument(settings, nextTemplateId, nodes) {
    const required = (value, name, location = name) => {
        const result = nodes.scalar(value?.get(name));
        if (result === undefined || isBuilderWhitespace(result))
            invalid(`Missing '${location}' in tool source settings.`);
        return result;
    };
    const readObject = (parent, key) => {
        const value = nodes.object(parent?.get(key));
        if (value)
            parent.set(key, nodes.fromObject(value));
        return value;
    };
    const readArray = (parent, key) => {
        const value = nodes.array(parent.get(key));
        if (value)
            parent.set(key, nodes.fromArray(value));
        return value;
    };
    const objectAt = (array, index) => {
        const value = nodes.object(array[index]);
        if (value)
            array[index] = nodes.fromObject(value);
        return value;
    };
    settings.set('Data', nodes.null);
    if (nodes.missing(settings.get('generateMode')))
        settings.set('generateMode', nodes.string('generate'));
    if (nodes.missing(settings.get('generateType')))
        settings.set('generateType', nodes.string('word'));
    const fileName = nodes.array(settings.get('generateFileName'));
    if (fileName)
        settings.set('generateFileName', nodes.fromObject(new Map([
            ['type', nodes.number('2')], ['value', nodes.fromArray(fileName.map(value => nodes.clone(value)))]
        ])));
    if (!nodes.nameValue(settings.get('generateFileName')))
        invalid('Generate Document requires generateFileName as a variable binding (type 1) or formula Value (type 2 with non-empty token array).');
    const mode = required(settings, 'generateMode');
    if (mode !== 'generate' && mode !== 'template')
        invalid('Document generateMode must be generate or template.');
    if (!['word', 'pdf'].includes(required(settings, 'generateType')))
        invalid('Document generateType must be word or pdf.');
    const outputs = readArray(settings, 'Outputs');
    let firstOutput;
    if (nodes.nodeText(settings.get('runType')) !== '2' && (!outputs || outputs.length !== 1 || !(firstOutput = objectAt(outputs, 0))
        || required(firstOutput, 'Id') !== 'FileObject' || required(firstOutput, 'Type') !== 'file'))
        invalid('Generate Document returns FileObject/file.');
    if (mode === 'generate') {
        const inputs = readArray(settings, 'Inputs');
        let firstInput;
        if (!inputs || inputs.length !== 1 || !(firstInput = objectAt(inputs, 0))
            || required(firstInput, 'Id') !== 'Content' || required(firstInput, 'Type') !== 'richtext')
            invalid('Generate mode requires the Content/richtext input.');
        return settings;
    }
    settings.set('Inputs', nodes.fromArray([]));
    const templates = readArray(settings, 'templateFiles');
    if (!templates || !templates.length)
        invalid('Template mode requires selected templateFiles.');
    const ids = new Set();
    for (let index = 0; index < templates.length; index++) {
        const node = objectAt(templates, index);
        if (!node)
            invalid('Template entries must be objects.');
        if (nodes.missing(node.get('id')))
            node.set('id', nodes.string(nextTemplateId()));
        const id = required(node, 'id');
        if (ids.has(id))
            invalid('Template card IDs must be unique.');
        ids.add(id);
        const list = readObject(node, 'list');
        required(list, 'ListID', 'templateFiles[].list.ListID');
        required(list, 'ListSetID', 'templateFiles[].list.ListSetID');
        if (nodes.missing(list?.get('AppID')))
            invalid('Template list requires AppID.');
        const path = readObject(node, 'path');
        const selected = required(path, 'selected', 'templateFiles[].path.selected (document item ListDataID)');
        required(path, 'currentParentID', 'templateFiles[].path.currentParentID');
        const file = readObject(node, 'fileInfo'), fileId = required(file, 'id');
        if (selected === id || selected === fileId)
            invalid("Template path.selected must be the document item's ListDataID, not the template card ID or file ID.");
        const pathFile = readObject(path, 'file');
        if (fileId !== required(pathFile, 'id') || required(file, 'name') !== required(pathFile, 'name'))
            invalid('Template fileInfo must match path.file.');
        const bytes = nodes.long(file?.get('fileSize'));
        if (bytes === undefined || bytes < 0n || nodes.long(pathFile?.get('fileSize')) !== bytes)
            invalid('Template fileInfo must match path.file.');
        const fields = readArray(node, 'fields');
        if (!fields)
            invalid('Template fields must contain the selected Word controls.');
        const names = new Set();
        for (let fieldIndex = 0; fieldIndex < fields.length; fieldIndex++) {
            const field = objectAt(fields, fieldIndex);
            if (!field)
                invalid('Template fields must be objects.');
            const name = required(field, 'Id');
            if (names.has(name) || required(field, 'Name') !== name)
                invalid('Template fields require unique matching Id and Name.');
            names.add(name);
            if (['name', 'type', 'value'].some(key => field.has(key)))
                invalid('Agent template mappings use Id/Name/Type/FillType/Value, not node mappings.');
            if (!['text', 'richtext', 'img', 'boolean'].includes(required(field, 'Type')))
                invalid('Unsupported Word control mapping type.');
            if (nodes.missing(field.get('FillType')))
                field.set('FillType', nodes.string('1'));
            if (nodes.missing(field.get('SubFields')))
                field.set('SubFields', nodes.fromArray([]));
        }
    }
    return settings;
}
/** Original name validation serializes the node and uses JsonElement's last-property lookup without materializing its dictionary. */
export function isCompleteNativeAkAgentDocumentNameValue(value) {
    if (value == null || value instanceof NativeJsonElement && value.valueKind === 'Null')
        return false;
    const element = serializeCompleteNativeAkAgentNodeValue(value, 'default');
    if (element.valueKind !== 'Object')
        return false;
    const type = element.tryGetProperty('type'), content = element.tryGetProperty('value');
    if (type?.valueKind !== 'Number' || !content)
        return false;
    const mode = type.getRawText();
    return mode === '1' && content.valueKind === 'Object' || mode === '2' && content.valueKind === 'Array'
        && content.getArrayLength() > 0 && [...content.enumerateArray()].every(token => token.valueKind === 'Object');
}
const nativeNodes = {
    object: value => nativeNodeObject(value ?? null),
    array: value => Array.isArray(value) ? value : value instanceof NativeJsonElement && value.valueKind === 'Array' ? [...value.enumerateArray()] : undefined,
    fromObject: value => value, fromArray: value => value,
    string: value => new NativeJsonElement(serializeProviderJsonNode(value)), number: value => new NativeJsonElement(value), null: null,
    missing: value => value == null || value instanceof NativeJsonElement && value.valueKind === 'Null',
    scalar: value => value instanceof NativeJsonElement ? value.valueKind === 'String' ? value.getString() : ['Number', 'True', 'False'].includes(value.valueKind) ? value.getRawText() : undefined : undefined,
    nodeText: value => {
        if (value == null)
            return undefined;
        if (value instanceof NativeJsonElement && value.valueKind === 'String')
            return value.getString();
        return writeNativeJsonNode(value);
    },
    long: value => value instanceof NativeJsonElement && value.valueKind === 'Number' ? readLong(value.getRawText()) : undefined,
    clone: cloneNativeJsonNode, nameValue: isCompleteNativeAkAgentDocumentNameValue,
};
export function initializeCompleteNativeAkAgentDocumentSettings(input, nextTemplateId) {
    return initializeDocument(new Map([...input].map(([key, value]) => [key, cloneNativeJsonNode(value)])), nextTemplateId, nativeNodes);
}
