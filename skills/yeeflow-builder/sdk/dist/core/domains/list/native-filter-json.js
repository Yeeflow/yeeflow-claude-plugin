import { NativeJsonDocument, NativeJsonElement } from '../../native-json-element.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { requireValue } from '../../../contracts/values.js';
import { FilterSourceError } from './filter-source-error.js';
/** Exact FilterMutationEngine.JsonOptions; this policy belongs to the original Source DTO boundary. */
export const nativeFilterJsonOptions = Object.freeze({
    propertyNamingPolicy: 'camel-case', propertyNameCaseInsensitive: true, numberHandling: 1,
    defaultIgnoreCondition: 'when-writing-null', encoder: 'unsafe-relaxed', maxDepth: 0, unmappedMemberHandling: 'disallow'
});
const namespace = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.';
const text = { kind: 'string', nullable: true }, nullableJson = { kind: 'json-element', nullable: true };
const list = (element) => ({ kind: 'array', element, collection: 'System.Collections.Generic.List`1' });
const inputMembers = [];
export const nativeFilterInputJsonType = { kind: 'object', name: namespace + 'FilterInput', members: inputMembers };
inputMembers.push({ name: 'FieldName', type: text }, { name: 'Operator', type: text }, { name: 'Value', type: nullableJson }, { name: 'FormulaRef', type: text }, { name: 'Pre', type: text, defaultValue: 'and' }, { name: 'Conditions', type: list(nativeFilterInputJsonType) });
Object.freeze(inputMembers);
Object.freeze(nativeFilterInputJsonType);
export const nativeFilterMatchJsonType = { kind: 'object', name: namespace + 'FilterMatch', members: [
        { name: 'Key', type: text }, { name: 'Left', type: text }, { name: 'Op', type: text },
        { name: 'Right', type: { kind: 'json-element' }, defaultValue: new NativeJsonElement(), ignore: 'default' },
        { name: 'GroupKey', type: text }, { name: 'Index', type: { kind: 'int32', nullable: true } }, { name: 'Pre', type: text }
    ] };
export const nativeFilterChangeJsonType = { kind: 'object', name: namespace + 'FilterChange', members: [
        { name: 'Match', type: nativeFilterMatchJsonType, defaultValue: { Key: null, Left: null, Op: null, Right: new NativeJsonElement(), GroupKey: null, Index: null, Pre: null } },
        { name: 'Set', type: nullableJson }, { name: 'All', type: { kind: 'boolean' } }, { name: 'Index', type: { kind: 'int32', nullable: true } }, { name: 'GroupKey', type: text }
    ] };
export const nativeFilterPlanJsonType = { kind: 'object', name: namespace + 'FilterPlan', members: [
        { name: 'Operation', type: text, defaultValue: 'replace' },
        { name: 'Conditions', type: list(nativeFilterInputJsonType), defaultValue: [] },
        { name: 'Changes', type: list(nativeFilterChangeJsonType), defaultValue: [] },
        { name: 'Unresolved', type: list(text), defaultValue: [] }
    ] };
const nodeMembers = [];
export const nativeFilterNodeJsonType = { kind: 'object', name: namespace + 'FilterNode', members: nodeMembers, extensionData: 'Extra' };
nodeMembers.push({ name: 'Key', type: text }, { name: 'Pre', type: text }, { name: 'Left', type: text }, { name: 'Op', type: text }, { name: 'Right', type: nullableJson, ignore: 'never' }, { name: 'ShowCus', type: { kind: 'boolean', nullable: true } }, { name: 'Conditions', type: list(nativeFilterNodeJsonType) });
Object.freeze(nodeMembers);
Object.freeze(nativeFilterNodeJsonType);
export const nativeFilterDtoTypes = Object.freeze({ FilterPlan: nativeFilterPlanJsonType, FilterInput: nativeFilterInputJsonType,
    FilterMatch: nativeFilterMatchJsonType, FilterChange: nativeFilterChangeJsonType, FilterNode: nativeFilterNodeJsonType });
export const nativeFilterNodeListJsonType = list(nativeFilterNodeJsonType);
/** The original DTO boundary keeps nullable and undefined JsonElements separate from provider JSON projections. */
export function readNativeFilterJson(text, type) {
    return deserializeNativeJson(text, nativeFilterDtoTypes[type], nativeFilterJsonOptions);
}
export function writeNativeFilterJson(value, type) {
    return serializeNativeJson(value, nativeFilterDtoTypes[type], nativeFilterJsonOptions);
}
export function readNativeFilterNodesJson(text) {
    return deserializeNativeJson(text, nativeFilterNodeListJsonType, nativeFilterJsonOptions);
}
export function writeNativeFilterNodesJson(nodes) {
    return serializeNativeJson([...nodes], nativeFilterNodeListJsonType, nativeFilterJsonOptions);
}
/** Original NormalizeCurrent: read DTOs, allocate/check root and direct-child keys, then serialize the entire detached list. */
export function normalizeNativeFilterCurrent(text, fixedKeys = []) {
    const document = new NativeJsonDocument(text);
    try {
        return normalizeNativeFilterCurrentElement(document.rootElement, fixedKeys);
    }
    finally {
        document.dispose();
    }
}
export function normalizeNativeFilterCurrentElement(source, fixedKeys = [], newGuidString, codec, tryParseGuid) {
    const nodes = source.valueKind === 'Null' ? [] : (codec === undefined ? readNativeFilterNodesJson(source.getRawText()) : codec.ReadNodes(source.getRawText()));
    if (nodes === null)
        throw new FilterSourceError('NativeFilterArgument', 'filter', 'Existing filter must be an array or null.');
    const keys = new Set(), allocatedKeys = [];
    function check(node) {
        if (node === null)
            throw new FilterSourceError('NullFilterNode', 'filter', 'A filter node cannot be null.');
        if (node.Key === null || node.Key === '') {
            const key = newGuidString?.() ?? fixedKeys[allocatedKeys.length];
            requireValue(typeof key === 'string', 'FixedKeysExhausted', 'fixedKeys');
            node.Key = key;
            allocatedKeys.push(key);
        }
        const key = tryParseGuid === undefined ? parseNativeGuid(node.Key) : tryParseGuid(node.Key);
        if (key === null)
            throw new FilterSourceError('InvalidFilterKey', 'filter.key', 'Existing Filter keys must be unique UUIDs.');
        if (keys.has(key))
            throw new FilterSourceError('DuplicateFilterKey', 'filter.key', 'Existing Filter keys must be unique UUIDs.');
        keys.add(key);
    }
    for (const node of nodes) {
        check(node);
        // Source Enumerate checks only these two levels; deeper shape validation belongs to ValidateOutput.
        for (const child of node.Conditions ?? [])
            check(child);
    }
    return { nodes, json: codec?.WriteNodes(nodes) ?? writeNativeFilterNodesJson(nodes), allocatedKeys };
}
