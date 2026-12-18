// Complete WorkflowVariableToolSchema body and DeleteVariable private reference helpers.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
import { allowNativeObjectSchemaAdditionalProperties } from '../../native-object-schema-dom.js';
import { nativeWorkflowVariablesJsonType } from './formula-native-context.js';
import { NativeWorkflowDefinitionValue } from './native-workflow-definitions.js';
import { getNativeWorkflowDefinitionBody } from './native-workflow-form-operations.js';
function n(value) {
    if (value === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
export function normalizeNativeWorkflowVariableCategory(category) {
    const value = category === null ? '' : trimBuilderWhitespace(category);
    return ['basic', 'listref', 'filter', 'tempVars'].includes(value) ? value : null;
}
export function buildNativeWorkflowVariableUpsertInputSchema(schemaJson, primitives) {
    const schema = n(Node.parse(schemaJson, undefined, {}, primitives.JsonDomHashContext)).asObject();
    const definitions = schema.get('$defs')?.deepClone().asObject();
    if (definitions == null)
        throw new NativeChildRuntimeError('AIBuilderConfigurationException', "Workflow variable Schema 'schemas/workflow/variables/schema.json' must define reusable contracts.", 'AI_CONFIGURATION_INVALID');
    for (const [, definition] of definitions)
        allowNativeObjectSchemaAdditionalProperties(definition);
    const branches = new Arr([], undefined, primitives.JsonDomHashContext);
    for (const [category, definition] of [['basic', 'basicVariable'], ['listref', 'listReference'], ['filter', 'idReference'], ['tempVars', 'idReference']]) {
        const branch = n(Node.parse('{"type":"object","additionalProperties":false,"required":["category","variable"],"properties":{"category":{},"variable":{}}}', undefined, {}, primitives.JsonDomHashContext)).asObject();
        const properties = n(branch.get('properties')).asObject();
        n(properties.get('category')).asObject().set('const', Value.create(category, nativeJsonDomTypes.string, undefined, primitives.JsonDomHashContext));
        n(properties.get('variable')).asObject().set('$ref', Value.create('#/$defs/' + definition, nativeJsonDomTypes.string, undefined, primitives.JsonDomHashContext));
        branches.add(branch);
    }
    return new Obj([['oneOf', branches], ['$defs', definitions]], undefined, primitives.JsonDomHashContext).toJsonString();
}
export function serializeNativeWorkflowVariables(variables, primitives) {
    const serialized = n(Node.serializeToNode(variables, { clrType: 'Akmii.AIBuilder.Engine.Context.AIWorkflowVariablesContext', jsonType: nativeWorkflowVariablesJsonType,
        serializerOptions: 'context' }, primitives.JsonDomHashContext)).asObject();
    if (serialized.get('tempVars') === null)
        serialized.set('tempVars', new Arr([], undefined, primitives.JsonDomHashContext));
    return serialized;
}
export function findNativeWorkflowVariableById(entries, id) {
    for (let index = 0; index < entries.count; index++)
        if (entries.get(index)?.get('id')?.getValue(nativeJsonDomTypes.string) === id)
            return index;
    return -1;
}
export function normalizeNativeWorkflowVariablesForValidation(variables, primitives) {
    const validation = variables.deepClone().asObject(), lists = validation.get('listref');
    if (lists instanceof Arr)
        for (const list of lists)
            if (list instanceof Obj) {
                const fields = list.get('fields');
                if (fields instanceof Arr)
                    for (const field of fields)
                        if (field instanceof Obj) {
                            const type = field.get('type');
                            if (!(type instanceof Value))
                                continue;
                            const name = type.tryGetValue(nativeJsonDomTypes.string);
                            if (!name.success || name.value !== 'lookup')
                                continue;
                            const value = field.get('value');
                            if (!(value instanceof Value))
                                continue;
                            const read = value.tryGetValue(nativeJsonDomTypes.string);
                            if (!read.success)
                                continue;
                            try {
                                field.set('value', Node.parse(read.value, undefined, {}, primitives.JsonDomHashContext));
                            }
                            catch (error) {
                                if (!(error instanceof NativeJsonParseError) && !(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException') && !primitives.ExceptionIs(error, 'JsonException'))
                                    throw error;
                            }
                        }
            }
    return validation;
}
export function getNativeWorkflowVariableValidationIssues(variables, schemaJson, primitives) {
    const validationVariables = normalizeNativeWorkflowVariablesForValidation(variables, primitives), schema = n(Node.parse(schemaJson, undefined, {}, primitives.JsonDomHashContext));
    allowNativeObjectSchemaAdditionalProperties(schema);
    const compiler = compileNativeJsonSchemaRaw(schema.toJsonString()), validation = compiler.evaluateHierarchyText(primitives.SerializeDefaultNodeToElement(validationVariables).getRawText());
    return validation.valid ? null : [...new Set(getNativeSchemaLeafIssues(validation))].slice(0, 20);
}
export function buildNativeWorkflowVariableReferenceValues(category, id, entry) {
    const ids = new Set([id]), fields = category === 'listref' ? entry?.get('fields') : null;
    if (fields instanceof Arr)
        for (const field of fields) {
            const fieldId = field?.get('id')?.getValue(nativeJsonDomTypes.string);
            if (fieldId != null && !isBuilderWhitespace(fieldId))
                ids.add(fieldId);
        }
    for (const ownedId of [...ids])
        for (const prefix of ['__variables_', '__list_', '__filter_', '__temp_'])
            ids.add(prefix + ownedId);
    return ids;
}
export function* findNativeWorkflowVariableStringValue(value, expected, path) {
    switch (value.valueKind) {
        case 'Object':
            for (const property of value.enumerateObject())
                yield* findNativeWorkflowVariableStringValue(property.value, expected, path + '.' + property.name);
            break;
        case 'Array': {
            let index = 0;
            for (const item of value.enumerateArray()) {
                yield* findNativeWorkflowVariableStringValue(item, expected, `${path}[${index}]`);
                index++;
            }
            break;
        }
        case 'String':
            if (expected.has(value.getString()))
                yield path;
            break;
    }
}
export function* findNativeWorkflowVariableReferences(definition, values) {
    const type = { kind: 'array', element: { kind: 'json-element' } };
    const forms = new NativeJsonElement(serializeNativeJson(getNativeWorkflowDefinitionBody(definition).PageUrls, type, 'context'), { maxDepth: 224 });
    yield* findNativeWorkflowVariableStringValue(forms, values, '$.definitionJson.pageurls');
    const nodes = new NativeJsonElement(serializeNativeJson(getNativeWorkflowDefinitionBody(definition).Nodes, type, 'context'), { maxDepth: 224 });
    yield* findNativeWorkflowVariableStringValue(nodes, values, '$.definitionJson.childshapes');
}
