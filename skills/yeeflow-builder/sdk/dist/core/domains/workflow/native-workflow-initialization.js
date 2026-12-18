import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource, nativeJsonAssemblyExceptionSource } from '../../../contracts/provider-json.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDictionary, deserializeNativeJson, serializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { nativeWorkflowVariablesJsonType } from './formula-native-context.js';
const infoType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIWorkflowInfoContext', constructorParameters: true, members: [
        ...['Id', 'Key', 'Name', 'Description'].map(name => ({ name, type: { kind: 'string' } })),
        { name: 'WorkflowType', type: { kind: 'int32' } },
    ] };
export const nativeWorkflowContextRequirementsJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIWorkflowContextRequirements', constructorParameters: true, members: [
        { name: 'Workflow', type: infoType }, { name: 'Variables', type: nativeWorkflowVariablesJsonType },
    ],
};
export class NativeWorkflowContextRequirementsValue {
    Workflow;
    Variables;
    constructor(Workflow, Variables) {
        this.Workflow = Workflow;
        this.Variables = Variables;
    }
}
export const nativeWorkflowContextRequirementsType = {
    name: 'AIWorkflowContextRequirements', is: (value) => value instanceof NativeWorkflowContextRequirementsValue,
    serialize: value => serializeNativeJson(value, nativeWorkflowContextRequirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowContextRequirementsJsonType, 'context');
        return value === null ? null : new NativeWorkflowContextRequirementsValue(value.Workflow, value.Variables);
    },
};
function extensionProperties(value, known) {
    const properties = new NativeJsonDictionary({ kind: 'json-element' });
    for (const property of value.enumerateObject())
        if (!known.includes(property.name))
            properties.add(property.name, property.value.clone());
    return properties.size === 0 ? null : properties;
}
function parseVariable(variable) {
    const Id = variable.getProperty('id').getString(), Name = variable.getProperty('name').getString(), Type = variable.getProperty('type').getString();
    const Value = variable.tryGetProperty('value')?.clone() ?? null;
    return { Id, Name, Type, Value, ExtensionData: extensionProperties(variable, ['id', 'name', 'type', 'value']) };
}
function parseIdReferences(references) {
    return [...references.enumerateArray()].map(reference => ({ Id: reference.getProperty('id').getString(), ExtensionData: extensionProperties(reference, ['id']) }));
}
function ensureUnique(values, propertyName) {
    const unique = new Set();
    for (const value of values) {
        if (unique.has(value))
            throw new NativeChildRuntimeError('AIPlanningException', `Workflow variable registry contains duplicate ${propertyName} '${value ?? ''}'.`, 'AI_PLAN_INVALID');
        unique.add(value);
    }
}
/** Complete original ParseVariables, including every registry and duplicate check; no base-variable normalization runs here. */
export function parseNativeWorkflowInitializationVariables(variables) {
    const basic = [...variables.getProperty('basic').enumerateArray()].map(parseVariable);
    const listReferences = [...variables.getProperty('listref').enumerateArray()].map(reference => {
        const Id = reference.getProperty('id').getString(), Name = reference.getProperty('name').getString();
        const Fields = [...reference.getProperty('fields').enumerateArray()].map(parseVariable);
        return { Id, Name, Fields, ExtensionData: extensionProperties(reference, ['id', 'name', 'fields']) };
    });
    const filters = parseIdReferences(variables.getProperty('filter')), temporaryVariables = parseIdReferences(variables.getProperty('tempVars'));
    ensureUnique(basic.map(value => value.Id), 'id in basic');
    ensureUnique(listReferences.map(value => value.Id), 'id in listref');
    ensureUnique(filters.map(value => value.Id), 'id in filter');
    ensureUnique(temporaryVariables.map(value => value.Id), 'id in tempVars');
    for (const reference of listReferences)
        ensureUnique(reference.Fields.map(value => value.Id), `field id in listref '${reference.Id ?? ''}'`);
    return { Basic: basic, ListReferences: listReferences, Filters: filters, TemporaryVariables: temporaryVariables,
        ExtensionData: extensionProperties(variables, ['basic', 'listref', 'filter', 'tempVars']) };
}
function getInt32(value) {
    const raw = value.getRawText();
    if (value.valueKind !== 'Number')
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Number', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
    try {
        return deserializeNativeJson(raw, { kind: 'int32' });
    }
    catch (error) {
        if (!(error instanceof NativeJsonSerializerError) || error.exceptionType !== 'JsonException')
            throw error;
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.', nativeJsonAssemblyExceptionSource);
    }
}
/** Source FromJson parses the variable registry before reading workflow metadata. */
export function readNativeWorkflowInitializationRequirements(source) {
    if (source.valueKind !== 'Object')
        throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow initialization input must contain workflow and variables.');
    const workflow = source.tryGetProperty('workflow');
    if (workflow?.valueKind !== 'Object')
        throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow initialization input must contain workflow and variables.');
    const variables = source.tryGetProperty('variables');
    if (variables?.valueKind !== 'Object')
        throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow initialization input must contain workflow and variables.');
    const parsedVariables = parseNativeWorkflowInitializationVariables(variables);
    const nestedId = workflow.tryGetProperty('id');
    const rootId = nestedId?.valueKind === 'String' ? undefined : source.tryGetProperty('id');
    const id = nestedId?.valueKind === 'String' ? nestedId.getString() : rootId?.valueKind === 'String' ? rootId.getString() : null;
    return new NativeWorkflowContextRequirementsValue({ Id: id === null ? null : trimBuilderWhitespace(id),
        Key: workflow.getProperty('key').getString(), Name: workflow.getProperty('name').getString(),
        Description: workflow.getProperty('description').getString() ?? '', WorkflowType: getInt32(workflow.getProperty('workflowType')) }, parsedVariables);
}
