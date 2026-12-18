import { NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
/** Original exception identity supplied by the real code-side service bridge. */
export class NativeFilterHostException extends Error {
    exceptionType;
    constructor(exceptionType, message, options) {
        super(message, options);
        this.exceptionType = exceptionType;
    }
}
export function nativeFilterExceptionType(error) {
    if (error instanceof NativeFilterHostException || error instanceof NativeJsonValueError)
        return error.exceptionType.replace(/^System\./, '');
    if (error instanceof Error && 'exceptionType' in error && typeof error.exceptionType === 'string')
        return error.exceptionType.replace(/^System\./, '');
    return null;
}
export function nativeFilterExceptionMessage(error) {
    if (error instanceof Error && 'sourceMessage' in error && typeof error.sourceMessage === 'string')
        return error.sourceMessage;
    return error instanceof Error ? error.message : String(error);
}
const text = { kind: 'string' }, item = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterMetadataContext+QueryItem', constructorParameters: true,
    members: ['Id', 'CategoryId', 'Name', 'Code'].map(name => ({ name, type: text })) }, response = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterMetadataContext+QueryResult', constructorParameters: true,
    members: [{ name: 'Success', type: { kind: 'boolean' } }, { name: 'Truncated', type: { kind: 'boolean', nullable: true } },
        { name: 'TotalCount', type: { kind: 'int32', nullable: true } }, { name: 'Items', type: { kind: 'array', element: item } }] };
const readText = (node, key) => {
    const value = node.tryGetProperty(key);
    return value?.valueKind === 'String' ? value.getString() : null;
};
export function readNativeFilterCheckpointMetadata(checkpoint, listId, source, categoryId, listSetId) {
    const contents = checkpoint.Messages.flatMap(message => message.Contents), calls = new Map();
    for (const content of contents)
        if (content.Kind === 'FunctionCall' && content.Name === 'execute_tool' && content.Arguments !== null)
            calls.set(content.CallId, content);
    for (const result of [...contents].reverse()) {
        if (result.Kind !== 'FunctionResult')
            continue;
        const call = calls.get(result.CallId);
        if (call === undefined)
            continue;
        const argumentsValue = call.Arguments, input = new NativeJsonElement(serializeNativeJson(argumentsValue.value, argumentsValue.type, 'context'), { maxDepth: 224 }), name = input.tryGetProperty('toolName');
        let args = input.tryGetProperty('arguments');
        if (name === undefined || args?.valueKind !== 'Object')
            continue;
        let query;
        if (name.getString() === 'query_metadata') {
            const request = args.tryGetProperty('request');
            if (request !== undefined) {
                const parameters = request.valueKind === 'Object' ? request.tryGetProperty('parameters') : undefined;
                if (request.valueKind !== 'Object' || readText(request, 'action') !== 'queryItems' || parameters?.valueKind !== 'Object')
                    continue;
                query = parameters;
                args = query;
            }
            else {
                const value = args.tryGetProperty('query');
                if (value?.valueKind !== 'Object')
                    continue;
                query = value;
            }
            if (readText(query, 'mode') !== 'id')
                continue;
        }
        else if (name.getString() === 'query_metadata_by_category_id')
            query = args;
        else
            continue;
        if (readText(query, 'categoryid') !== categoryId || readText(query, 'parentid') !== '-1')
            continue;
        const scope = readText(args, 'listsetid');
        if (source === '0' ? scope !== null : scope === null || isBuilderWhitespace(scope) || scope !== (source === 'app' ? listSetId : source))
            continue;
        let parsed;
        const data = serializeNativeJson(result.Result.value, result.Result.type, 'context');
        try {
            parsed = deserializeNativeJson(data, response, 'web');
        }
        catch (error) {
            if (['Text.Json.JsonException', 'JsonException', 'Text.Json.JsonReaderException', 'JsonReaderException'].includes(nativeFilterExceptionType(error) ?? ''))
                continue;
            throw error;
        }
        const items = parsed?.Items;
        if (parsed?.Success !== true || parsed.Truncated !== false || items == null || parsed.TotalCount !== items.length || items.some(value => value === null || value.CategoryId !== categoryId))
            continue;
        return { ListId: listId, Source: source, CategoryId: categoryId, Items: items.map(value => ({ Id: value.Id, Name: value.Name, Code: value.Code })), Name: null };
    }
    return null;
}
