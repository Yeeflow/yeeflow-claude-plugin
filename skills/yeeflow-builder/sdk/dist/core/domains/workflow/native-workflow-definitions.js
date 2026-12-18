import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { deserializeNativeJson, serializeNativeJson, resolveNativeJsonSerializerPolicy, NativeJsonSerializerError, NativeJsonDictionary } from '../../native-json-serializer.js';
import { NativeJsonDomNode } from '../../native-json-dom.js';
import { nativeWorkflowVariablesJsonType } from './formula-native-context.js';
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' }, int = { kind: 'int32' };
const element = { kind: 'json-element' }, elements = { kind: 'array', element };
export const nativeEmptyWorkflowVariables = { Basic: [], ListReferences: [], Filters: [], TemporaryVariables: [], ExtensionData: null };
export const nativeScheduledWorkflowSettingsJsonType = { kind: 'object', name: ns + 'ScheduledWorkflowSettings', members: [
        { name: 'TimeZone', jsonName: 'TimeZone', type: string, required: true },
        { name: 'Times', jsonName: 'Times', type: { kind: 'array', element: string }, required: true },
        ...['StartDate', 'EndDate', 'Frequency'].map(name => ({ name, jsonName: name, type: string, required: true })),
        { name: 'Interval', jsonName: 'Interval', type: int },
        { name: 'Values', jsonName: 'Values', type: { kind: 'array', element: string }, ignore: 'null' },
        { name: 'IsWorkday', jsonName: 'IsWorkday', type: { kind: 'boolean' } },
    ] };
export const nativeWorkflowNoRuleInfoJsonType = { kind: 'object', name: ns + 'FormNoRuleInfo', members: [
        { name: 'Prefix', jsonName: 'Prefix', type: string, required: true },
        ...['StartIndex', 'CustomLength', 'AutoIncrement'].map(name => ({ name, jsonName: name, type: int })),
    ] };
export const nativeWorkflowFormDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowFormDefinition', members: [
        { name: 'Id', jsonName: 'id', type: string, required: true }, { name: 'Type', jsonName: 'type', type: int },
        { name: 'Name', jsonName: 'name', type: string }, { name: 'Title', jsonName: 'title', type: string, required: true },
        { name: 'PageType', jsonName: 'pagetype', type: int },
    ] };
export const nativeWorkflowNodeStencilDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowNodeStencilDefinition', extensionData: 'ExtensionData', members: [
        { name: 'Id', jsonName: 'id', type: string, required: true },
    ] };
export const nativeWorkflowNodePositionDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowNodePositionDefinition', constructorParameters: true, members: [
        { name: 'X', jsonName: 'x', type: { kind: 'decimal' } }, { name: 'Y', jsonName: 'y', type: { kind: 'decimal' } },
    ] };
export const nativeWorkflowNodeReferenceDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowNodeReferenceDefinition', constructorParameters: true, members: [
        { name: 'Id', jsonName: 'id', type: string }, { name: 'ResourceId', jsonName: 'resourceid', type: string },
    ] };
export const nativeWorkflowNodeDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowNodeDefinition', extensionData: 'ExtensionData', members: [
        { name: 'Id', jsonName: 'id', type: string, required: true }, { name: 'ResourceId', jsonName: 'resourceid', type: string, required: true },
        { name: 'Stencil', jsonName: 'stencil', type: nativeWorkflowNodeStencilDefinitionJsonType, required: true },
        { name: 'Properties', jsonName: 'properties', type: element },
        { name: 'Position', jsonName: 'position', type: nativeWorkflowNodePositionDefinitionJsonType },
        ...['Incoming', 'Outgoing'].map(name => ({ name, jsonName: name.toLowerCase(), type: { kind: 'array', element: nativeWorkflowNodeReferenceDefinitionJsonType } })),
        { name: 'Source', jsonName: 'source', type: nativeWorkflowNodeReferenceDefinitionJsonType },
        { name: 'Target', jsonName: 'target', type: nativeWorkflowNodeReferenceDefinitionJsonType },
    ] };
export const nativeWorkflowNodeGraphDefinitionJsonType = { kind: 'object', name: ns + 'WorkflowNodeGraphDefinition', members: [
        { name: 'Nodes', jsonName: 'nodes', type: { kind: 'array', element: nativeWorkflowNodeDefinitionJsonType }, required: true },
    ] };
export class NativeWorkflowFormDefinitionValue {
    Members;
    constructor(Members) {
        this.Members = Members;
    }
    get Id() { return this.Members.Id; }
    get Type() { return this.Members.Type; }
    get Name() { return this.Members.Name; }
    get Title() { return this.Members.Title; }
    get PageType() { return this.Members.PageType; }
}
export class NativeWorkflowNodeDefinitionValue {
    Members;
    constructor(Members) {
        this.Members = Members;
    }
    get Id() { return this.Members.Id; }
    get ResourceId() { return this.Members.ResourceId; }
    get Stencil() { return this.Members.Stencil; }
    get Properties() { return this.Members.Properties; }
    get Position() { return this.Members.Position; }
    get Incoming() { return this.Members.Incoming; }
    get Outgoing() { return this.Members.Outgoing; }
    get Source() { return this.Members.Source; }
    get Target() { return this.Members.Target; }
    get ExtensionData() { return this.Members.ExtensionData; }
}
export const nativeWorkflowFormDefinitionType = {
    name: 'WorkflowFormDefinition', is: (value) => value instanceof NativeWorkflowFormDefinitionValue,
    serialize: value => serializeNativeJson(value.Members, nativeWorkflowFormDefinitionJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowFormDefinitionJsonType, 'context');
        return value === null ? null : new NativeWorkflowFormDefinitionValue(value);
    },
};
export const nativeWorkflowNodeDefinitionType = {
    name: 'WorkflowNodeDefinition', is: (value) => value instanceof NativeWorkflowNodeDefinitionValue,
    serialize: value => serializeNativeJson(value.Members, nativeWorkflowNodeDefinitionJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowNodeDefinitionJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodeDefinitionValue(value);
    },
};
export const readNativeWorkflowNodeGraphDefinition = (json) => deserializeNativeJson(json, nativeWorkflowNodeGraphDefinitionJsonType, 'context');
export const writeNativeWorkflowNodeGraphDefinition = (value) => serializeNativeJson(value, nativeWorkflowNodeGraphDefinitionJsonType, 'context');
/** Full original converter business. The shared serializer must invoke it at the original converter boundary. */
const knownBodyProperties = new Set(['variables', 'pageurls', 'childshapes', 'nodes', 'workflowType', 'graphver']);
function converterError(message) { throw new NativeJsonSerializerError('JsonException', message, null, null, null); }
export function readNativeWorkflowDefinitionJson(root, options, hashContext) {
    if (root.valueKind !== 'Object')
        converterError('Workflow definition must be an object.');
    const shapes = root.tryGetProperty('childshapes'), legacy = root.tryGetProperty('nodes');
    if (shapes !== undefined && legacy !== undefined && !NativeJsonDomNode.deepEquals(NativeJsonDomNode.parse(shapes.getRawText(), undefined, {}, hashContext), NativeJsonDomNode.parse(legacy.getRawText(), undefined, {}, hashContext)))
        converterError('Workflow childshapes and legacy nodes conflict.');
    const nodes = shapes ?? legacy;
    if (nodes !== undefined && nodes.valueKind !== 'Array')
        converterError('Workflow childshapes must be an array.');
    const extension = new NativeJsonDictionary(element);
    for (const property of root.enumerateObject())
        if (!knownBodyProperties.has(property.name))
            extension.add(property.name, property.value.clone());
    const readProperty = (name, fallback, type) => {
        const value = root.tryGetProperty(name);
        return value === undefined ? fallback : deserializeNativeJson(value.getRawText(), type, options);
    };
    return { ExtensionData: extension,
        Variables: readProperty('variables', nativeEmptyWorkflowVariables, nativeWorkflowVariablesJsonType),
        PageUrls: readProperty('pageurls', [], elements),
        Nodes: nodes === undefined ? [] : deserializeNativeJson(nodes.getRawText(), elements, options),
        WorkflowType: readProperty('workflowType', 0, int), Graphver: readProperty('graphver', 2, int) };
}
const bodyWriteType = { kind: 'object', name: ns + 'WorkflowDefinitionJson', extensionData: 'ExtensionData', members: [
        { name: 'Variables', jsonName: 'variables', type: nativeWorkflowVariablesJsonType },
        { name: 'PageUrls', jsonName: 'pageurls', type: elements }, { name: 'Nodes', jsonName: 'childshapes', type: elements },
        { name: 'WorkflowType', jsonName: 'workflowType', type: int, ignore: 'never', numberHandling: 0 },
        { name: 'Graphver', jsonName: 'graphver', type: int, ignore: 'never', numberHandling: 0 },
    ] };
export function writeNativeWorkflowDefinitionJson(value, options) {
    const extension = new NativeJsonDictionary(element);
    for (const [key, item] of value.ExtensionData ?? [])
        if (!knownBodyProperties.has(key))
            extension.add(key, item);
    const policy = resolveNativeJsonSerializerPolicy(options);
    // Source custom WriteProperty ignores only WhenWritingNull, not WhenWritingDefault.
    const type = { ...bodyWriteType, members: bodyWriteType.members.map(member => member.name === 'WorkflowType' || member.name === 'Graphver' ? member : { ...member, ignore: policy.defaultIgnoreCondition === 'when-writing-null' ? 'null' : 'never' }) };
    return serializeNativeJson({ Variables: value.Variables,
        PageUrls: value.PageUrls, Nodes: value.Nodes,
        WorkflowType: value.WorkflowType, Graphver: value.Graphver, ExtensionData: extension }, type, options);
}
/** Full enclosing DTO. bodyType must be the actual shared serializer's registered WorkflowDefinitionJson converter. */
export function createNativeWorkflowDefinitionJsonType(bodyType, reading = false) {
    return { kind: 'object', name: ns + 'WorkflowDefinition', extensionData: 'ExtensionData', members: [
            { name: 'Id', jsonName: 'id', type: string, ignore: 'null' }, { name: 'Key', jsonName: 'key', type: string, required: true },
            { name: 'Name', jsonName: 'Name', type: string, required: true }, { name: 'Description', jsonName: 'Description', type: string, defaultValue: '' },
            { name: 'Settings', jsonName: 'Settings', type: nativeScheduledWorkflowSettingsJsonType, ignore: 'null' },
            { name: 'WorkflowType', jsonName: 'workflowType', type: int, ...(reading ? { ignore: 'always' } : {}) },
            { name: 'NoRule', jsonName: 'NoRule', type: nativeWorkflowNoRuleInfoJsonType, ignore: 'null' },
            { name: 'RequestTitle', jsonName: 'requestTitle', type: string, ignore: 'null' },
            { name: 'DefinitionJson', jsonName: 'definitionJson', type: bodyType, required: true },
        ] };
}
export class NativeWorkflowDefinitionValue {
    Members;
    constructor(Members) {
        this.Members = Members;
    }
    get ExtensionData() { return this.Members.ExtensionData; }
    get Id() { return this.Members.Id; }
    get Key() { return this.Members.Key; }
    get Name() { return this.Members.Name; }
    get Description() { return this.Members.Description; }
    get Settings() { return this.Members.Settings; }
    get NoRule() { return this.Members.NoRule; }
    get RequestTitle() { return this.Members.RequestTitle; }
    get DefinitionJson() { return this.Members.DefinitionJson; }
    get WorkflowType() {
        if (this.DefinitionJson === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return this.DefinitionJson.WorkflowType;
    }
}
export function createNativeWorkflowDefinitionCodec(bodyType) {
    const ReadJsonType = createNativeWorkflowDefinitionJsonType(bodyType, true), WriteJsonType = createNativeWorkflowDefinitionJsonType(bodyType);
    const Materialize = (value) => new NativeWorkflowDefinitionValue(value);
    return { name: 'WorkflowDefinition', ReadJsonType, WriteJsonType, Materialize,
        is: (value) => value instanceof NativeWorkflowDefinitionValue,
        serialize: value => serializeNativeJson(value, WriteJsonType, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, ReadJsonType, 'context');
            return value === null ? null : Materialize(value);
        },
    };
}
