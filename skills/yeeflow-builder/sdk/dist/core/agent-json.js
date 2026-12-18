import { NativeJsonElement } from './native-json-element.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError, resolveNativeJsonSerializerPolicy } from './native-json-serializer.js';
import { NativeJsonParseError, NativeJsonValueError, nativeJsonRethrowableExceptionSource, nativeJsonPosition, parseNativeJson, scanNativeJsonValue, serializeProviderJsonNode, validateNativeJsonText } from '../contracts/provider-json.js';
import { nativeNodeObject, writeNativeJsonNode, applyNativeJsonNode } from './native-json-node.js';
const sourceNamespace = 'Akmii.AIBuilder.Engine.Context.';
const string = { kind: 'string' }, int32 = { kind: 'int32' }, boolean = { kind: 'boolean' }, element = { kind: 'json-element' }, nullableElement = { kind: 'json-element', nullable: true };
const member = (name, type, jsonName = name, extra = {}) => ({ name, type, jsonName, ...extra });
const object = (name, members) => ({ kind: 'object', name: sourceNamespace + name, members, extensionData: 'AdditionalProperties' });
const array = (element) => ({ kind: 'array', element });
const icon = object('AkAgentIconDefinition', [member('Icon', string, 'i'), member('Background', string, 'b'), member('Color', string, 'c')]);
const model = object('AkAgentModelDefinition', [member('Id', string, 'Id', { defaultValue: 'default' }), member('Type', string, 'Type', { defaultValue: '' }), member('ConnectionId', string, 'ConnectionId', { defaultValue: '' }), member('Reasoning', string, 'Reasoning', { ignore: 'null' }), member('Temperature', { kind: 'double', nullable: true }, 'Temperature', { ignore: 'null' })]);
const variable = object('AkAgentDraftVariable', [member('Id', string, 'id'), member('Type', string, 'type'), member('Description', string, 'description')]);
const draft = object('AkAgentDraftDefinition', [member('Prompt', string, 'Prompt', { ignore: 'never' }), member('Instructions', string, 'Instructions', { ignore: 'null' }), member('Suggestions', array(string), 'Suggestions', { ignore: 'null' }),
    member('InputVariables', array(variable), 'InputVariables', { defaultValue: [] }), member('OutputVariables', array(variable), 'OutputVariables', { defaultValue: [] }), member('EnableWebSearch', boolean),
    member('Model', model, 'Model', { defaultValue: { AdditionalProperties: null, Id: 'default', Type: '', ConnectionId: '', Reasoning: 'medium', Temperature: null } }), member('Skills', array(string), 'Skills', { defaultValue: [] })]);
const component = object('AkAgentComponentDefinition', [member('ID', { kind: 'int64', longString: true }), member('Type', int32), member('SubType', int32), member('NameDescType', int32), member('Published', boolean),
    member('IconUrl', element, 'IconUrl', { ignore: 'default' }), member('Name', string), member('Description', string), member('Status', int32), member('Settings', element, 'Settings', { ignore: 'default' }), member('Source', string, 'Source', { ignore: 'null' }), member('Attr', nullableElement, 'Attr', { ignore: 'null' })]);
export const nativeAgentJsonTypes = { AkAgentIconDefinition: icon, AkAgentModelDefinition: model, AkAgentDraftVariable: variable, AkAgentDraftDefinition: draft, AkAgentComponentDefinition: component };
export const nativeAgentDefinitionFields = object('AkAgentDefinition', [member('ID', { kind: 'int64', longString: true }), member('AppId', { kind: 'int32', nullable: true }, 'AppID', { ignore: 'null' }), member('ListSetId', string, 'ListSetID', { ignore: 'null' }),
    member('Name', string), member('Description', string), member('Type', int32), member('IconUrl', icon, 'IconUrl', { defaultValue: { AdditionalProperties: null, Icon: 'fa-regular fa-vacuum-robot', Background: '#666666', Color: '#ffffff' } }),
    member('Settings', element, 'Settings', { defaultValue: new NativeJsonElement('{}') }), member('Draft', draft), member('Attr', nullableElement, 'Attr', { ignore: 'null' }), member('Status', int32, 'Status', { defaultValue: 1 }), member('IsPublished', boolean), member('Components', array(component), 'Components', { defaultValue: [] })]);
const originalDefinitions = new WeakMap();
function values(definition, options) {
    const policy = resolveNativeJsonSerializerPolicy(options);
    const result = new Map();
    const record = definition;
    for (const field of nativeAgentDefinitionFields.members) {
        const item = record[field.name];
        const ignore = field.ignore ?? policy.defaultIgnoreCondition;
        if (item === null && ['null', 'default', 'when-writing-null', 'when-writing-default'].includes(ignore))
            continue;
        const text = field.name === 'ID' ? serializeProviderJsonNode(String(definition.ID)) : serializeNativeJson(item, field.type, options);
        result.set(field.jsonName, new NativeJsonElement(text, { maxDepth: policy.maxDepth }));
    }
    for (const [name, item] of definition.AdditionalProperties ?? [])
        // The original extra-property entry uses JsonNode.Parse without document options.
        if (!result.has(name))
            result.set(name, new NativeJsonElement(item.getRawText()));
    return result;
}
/** Converts one whole carrier before the outer reader inspects trailing JSON input. */
export function readNativeAkAgentDefinition(text, options = 'context') {
    validateNativeJsonText(text);
    let raw, start = 0, end = 0;
    const policy = resolveNativeJsonSerializerPolicy(options), maxDepth = policy.maxDepth;
    function parseError(error) {
        if (error instanceof NativeJsonParseError)
            throw new NativeJsonSerializerError('JsonException', error.message.replace(' LineNumber:', ' Path: $ | LineNumber:'), '$', error.lineNumber, error.bytePositionInLine);
        throw error;
    }
    function checkTrailing() { try {
        parseNativeJson(text, { maxDepth });
    }
    catch (error) {
        parseError(error);
    } }
    try {
        scanNativeJsonValue(text, token => {
            if (token.depth !== 0)
                return;
            if (token.type === 'StartObject' || token.type === 'StartArray')
                start = token.start;
            else {
                end = token.end;
                if (token.type !== 'EndObject' && token.type !== 'EndArray')
                    start = token.start;
            }
        }, { maxDepth });
        raw = new NativeJsonElement(text.slice(start, end), { maxDepth });
    }
    catch (error) {
        parseError(error);
    }
    if (raw.valueKind === 'Null') {
        checkTrailing();
        return null;
    }
    const position = nativeJsonPosition(text, end);
    if (raw.valueKind !== 'Object')
        throw new NativeJsonSerializerError('JsonException', 'AgentInfo must be an object.', '$', position.lineNumber, position.bytePositionInLine);
    try {
        const object = nativeNodeObject(raw);
        const definition = deserializeNativeJson('{}', nativeAgentDefinitionFields, options);
        const extra = new Map();
        const normalize = (name) => policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(name) : name;
        for (const [name, node] of object) {
            const normalized = normalize(name), field = nativeAgentDefinitionFields.members.find(field => normalize(field.jsonName) === normalized);
            if (!field) {
                const encoded = serializeNativeJson(node, { kind: 'json-element' });
                extra.set(name, new NativeJsonElement(encoded));
            }
            else {
                const encoded = writeNativeJsonNode(node, field.name === 'ID' ? 'basic-latin' : policy.encoder, field.name === 'ID' ? 1000 : maxDepth);
                definition[field.name] = deserializeNativeJson(encoded, field.type, field.name === 'ID' ? 'default' : options);
            }
        }
        definition.AdditionalProperties = extra.size ? extra : null;
        originalDefinitions.set(definition, { raw, values: values(definition, 'context') });
        checkTrailing();
        return definition;
    }
    catch (error) {
        if (error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException' && error.source === nativeJsonRethrowableExceptionSource)
            throw new NativeJsonSerializerError('JsonException', `The JSON value could not be converted to Akmii.AIBuilder.Engine.Context.AkAgentDefinition. Path: $ | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`, '$', position.lineNumber, position.bytePositionInLine);
        throw error;
    }
}
/** Record copies retain the original carrier; create flows explicitly clear it after initialization. */
export function withNativeAkAgentDefinition(definition, changes, options = {}) {
    const updated = { ...definition, ...changes }, original = originalDefinitions.get(definition);
    if (original && !options.clearOriginal)
        originalDefinitions.set(updated, original);
    return updated;
}
export function writeNativeAkAgentDefinition(definition, options = 'context') {
    const policy = resolveNativeJsonSerializerPolicy(options);
    if (definition === null)
        return 'null';
    try {
        const original = originalDefinitions.get(definition), current = values(definition, original ? 'context' : options);
        const result = original ? applyNativeJsonNode(original.raw, original.values, current) : current;
        return writeNativeJsonNode(result, policy.encoder, policy.maxDepth);
    }
    catch (error) {
        // WriteCore supplements an existing JsonReaderException's path without changing its type or message.
        if (error instanceof NativeJsonParseError)
            throw new NativeJsonSerializerError('JsonReaderException', error.message, '$', error.lineNumber, error.bytePositionInLine);
        if (error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException' && error.source === nativeJsonRethrowableExceptionSource)
            throw new NativeJsonSerializerError('JsonException', 'The object or value could not be serialized. Path: $.', '$', null, null);
        throw error;
    }
}
function agentDtoType(type) { return type === 'AkAgentDefinition' ? nativeAgentDefinitionFields : nativeAgentJsonTypes[type]; }
export function deserializeNativeAgentJson(text, type, options = 'context') {
    return (type === 'AkAgentDefinition' ? readNativeAkAgentDefinition(text, options) : deserializeNativeJson(text, agentDtoType(type), options));
}
export function serializeNativeAgentJson(value, type, options = 'context') {
    return type === 'AkAgentDefinition' ? writeNativeAkAgentDefinition(value, options) : serializeNativeJson(value, agentDtoType(type), options);
}
