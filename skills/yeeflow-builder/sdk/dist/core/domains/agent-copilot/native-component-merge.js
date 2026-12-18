import { NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals } from '../../native-json-node.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonParseError, NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { prepareCompleteNativeAkAgentAccessResourceReplacement } from './native-access-resources.js';
const nil = (node) => node == null || node instanceof NativeJsonElement && node.valueKind === 'Null';
const isObject = (node) => node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object';
function object(node) {
    const value = nativeNodeObject(node);
    if (!value)
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'.");
    return value;
}
const array = (node) => Array.isArray(node) ? node
    : node instanceof NativeJsonElement && node.valueKind === 'Array' ? [...node.enumerateArray()] : undefined;
function conversionFailure(node, type) {
    if (!(node instanceof NativeJsonElement) || ['Object', 'Array'].includes(node.valueKind))
        throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonValue'.");
    throw new NativeJsonValueError('InvalidOperationException', `An element of type '${node.valueKind}' cannot be converted to a '${type}'.`);
}
const tryString = (node) => node instanceof NativeJsonElement && node.valueKind === 'String' ? node.getString() : null;
function string(node) {
    if (nil(node))
        return null;
    const text = tryString(node);
    return text !== null ? text : conversionFailure(node, 'System.String');
}
function integer(node) {
    if (nil(node))
        return null;
    if (node instanceof NativeJsonElement && node.valueKind === 'Number') {
        try {
            return deserializeNativeJson(node.getRawText(), { kind: 'int32' });
        }
        catch (error) {
            if (!(error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException'))
                throw error;
        }
    }
    return conversionFailure(node, 'System.Int32');
}
function restInvalid(message) { throw new NativeJsonValueError('InvalidOperationException', 'Call REST API: ' + message); }
/** The same original schema reader used before REST document replacement; no URI or operation validation occurs here. */
export function readCompleteNativeAkAgentRestSchema(node) {
    if (isObject(node))
        return node;
    const text = tryString(node);
    if (text === null || isBuilderWhitespace(text))
        restInvalid('schema must be supplied by the customer as a JSON object or a JSON string containing an OpenAPI object.');
    try {
        const document = new NativeJsonElement(text);
        if (!isObject(document))
            restInvalid('schema must be a JSON object.');
        return document;
    }
    catch (error) {
        if (error instanceof NativeJsonParseError)
            restInvalid('schema must contain valid JSON: ' + error.message);
        throw error;
    }
}
/** Original PrepareSchemaReplacement, returning a complete target copy for the subsequent merge. */
export function prepareCompleteNativeAkAgentRestSchemaReplacement(input, patch) {
    const target = object(cloneNativeJsonNode(input));
    if (integer(target.get('Type')) !== 2 || integer(target.get('SubType')) !== 8)
        return target;
    const settings = target.get('Settings');
    if (!isObject(settings))
        return target;
    const changed = object(patch).get('Settings');
    if (!isObject(changed))
        return target;
    const update = object(changed);
    if (!update.has('schema'))
        return target;
    const current = object(settings);
    const different = !nativeJsonNodeDeepEquals(readCompleteNativeAkAgentRestSchema(current.get('schema')), readCompleteNativeAkAgentRestSchema(update.get('schema')));
    current.delete('schema');
    if (different && !update.has('baseurl'))
        current.delete('baseurl');
    target.set('Settings', current);
    return target;
}
function merge(target, changes) {
    for (const [key, value] of changes) {
        const current = target.get(key);
        target.set(key, isObject(current) && isObject(value) ? merge(object(current), object(value)) : cloneNativeJsonNode(value));
    }
    return target;
}
const inputIds = (subType) => subType === 3 ? ['Filters', 'Fields', 'Sorts', 'PageNumber', 'PageSize']
    : subType === 5 || subType === 6 ? ['ListDataID'] : subType === 11 ? ['Content'] : [];
const outputIds = (subType) => subType === 3 ? ['Data', 'Message', 'Status', 'TotalCount']
    : [4, 5, 6].includes(subType) ? ['Data', 'Message', 'Status'] : [7, 8, 10].includes(subType) ? ['Data', 'Status'] : subType === 11 ? ['FileObject'] : [];
function preserveFixed(baseline, settings, property, fixedIds) {
    if (!fixedIds.length)
        return;
    const original = array(baseline.get(property));
    if (!original)
        return;
    const updated = array(settings.get(property)) ?? [];
    const find = (predicate) => {
        for (let index = 0; index < updated.length; index++) {
            const item = updated[index];
            if (isObject(item)) {
                const value = object(item);
                if (predicate(value))
                    return { index, value };
            }
        }
        return null;
    };
    for (const item of original) {
        if (!isObject(item))
            continue;
        const fixed = object(item), id = tryString(fixed.get('Id'));
        if (id === null || !fixedIds.includes(id))
            continue;
        let requested = find(value => string(value.get('Id')) === id);
        if (!requested) {
            const name = string(fixed.get('Name')), type = string(fixed.get('Type'));
            requested = find(value => string(value.get('Name')) === name && string(value.get('Type')) === type);
        }
        const preserved = object(cloneNativeJsonNode(fixed));
        if (requested)
            for (const key of ['Label', 'Desc', 'FillType', 'Value'])
                if (requested.value.has(key))
                    preserved.set(key, cloneNativeJsonNode(requested.value.get(key)));
        const index = requested?.index ?? updated.findIndex(nil);
        if (index >= 0)
            updated[index] = preserved;
        else
            updated.push(preserved);
    }
    settings.set(property, updated);
}
/** Complete original MergeComponentDefinition; identity, selected Data and every fixed variable are retained. */
export function mergeCompleteNativeAkAgentComponentDefinition(baseline, patch) {
    const prepared = prepareCompleteNativeAkAgentAccessResourceReplacement(prepareCompleteNativeAkAgentRestSchemaReplacement(baseline, patch), patch);
    const merged = merge(prepared, object(cloneNativeJsonNode(patch))), original = object(baseline);
    for (const key of ['ID', 'Type', 'SubType', 'NameDescType'])
        if (!nil(original.get(key)))
            merged.set(key, cloneNativeJsonNode(original.get(key)));
    const baselineNode = original.get('Settings');
    if (isObject(baselineNode)) {
        const baselineSettings = object(baselineNode), changedNode = merged.get('Settings');
        const settings = isObject(changedNode) ? object(changedNode) : new Map();
        if (baselineSettings.has('Data'))
            settings.set('Data', cloneNativeJsonNode(baselineSettings.get('Data')));
        const subType = integer(original.get('SubType')) ?? 0, patchSettings = object(patch).get('Settings');
        if (isObject(patchSettings)) {
            const changes = object(patchSettings);
            if (changes.has('Inputs'))
                preserveFixed(baselineSettings, settings, 'Inputs', inputIds(subType));
            if (changes.has('Outputs'))
                preserveFixed(baselineSettings, settings, 'Outputs', outputIds(subType));
        }
        merged.set('Settings', settings);
    }
    return merged;
}
