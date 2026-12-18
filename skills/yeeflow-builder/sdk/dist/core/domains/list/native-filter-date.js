import { NativeJsonDocument, NativeJsonElement } from '../../native-json-element.js';
import { cloneNativeJsonNode, nativeNodeObject, nativeJsonNodeDeepEquals, writeNativeJsonNode } from '../../native-json-node.js';
import { canonicalJson } from '../../../contracts/values.js';
import { normalizeNativeFilterCurrentElement, readNativeFilterNodesJson, writeNativeFilterNodesJson } from './native-filter-json.js';
/** Retain original scalar elements without eagerly decoding operands that a plan may replace. */
const pointerParts = (pointer) => pointer.slice(1).split('/').map(part => part.replaceAll('~1', '/').replaceAll('~0', '~'));
function resolveElement(root, parts) {
    let value = root;
    for (const part of parts)
        value = value?.valueKind === 'Array' ? [...value.enumerateArray()][Number(part)] : value?.valueKind === 'Object' ? value.tryGetProperty(part) : undefined;
    return value;
}
function rawFilterRights(layout, parts) {
    const rights = new Map();
    const visit = (nodes) => {
        for (const node of nodes.enumerateArray()) {
            const conditions = node.tryGetProperty('conditions');
            if (conditions?.valueKind === 'Array')
                visit(conditions);
            const key = node.tryGetProperty('key'), right = node.tryGetProperty('right');
            if (key?.valueKind === 'String' && (right?.valueKind === 'Number' || right?.valueKind === 'String'))
                rights.set(key.getString(), right.clone());
        }
    };
    const filter = resolveElement(layout, parts);
    if (filter?.valueKind === 'Array')
        visit(filter);
    return rights;
}
export function normalizeNativeViewFilterCurrent(layoutText, pointer = '/filter', fixedKeys = []) {
    const document = new NativeJsonDocument(layoutText);
    try {
        return normalizeNativeFilterCurrentElement(resolveElement(document.rootElement, pointerParts(pointer)) ?? new NativeJsonElement('null'), fixedKeys);
    }
    finally {
        document.dispose();
    }
}
function retainedRight(rights, node) {
    const prior = typeof node.key === 'string' ? rights.get(node.key) : undefined;
    if (!prior || typeof node.right !== 'number' && typeof node.right !== 'string')
        return undefined;
    const current = new NativeJsonDocument(canonicalJson(node.right));
    try {
        return nativeJsonNodeDeepEquals(prior, current.rootElement) ? prior : undefined;
    }
    finally {
        current.dispose();
    }
}
/** NormalizeCurrent serializes existing nullable JsonElement rights before applying any change. */
export function validateNativeFilterCurrentSerialization(layoutText, pointer = '/filter') {
    const document = new NativeJsonDocument(layoutText);
    try {
        const filter = resolveElement(document.rootElement, pointerParts(pointer));
        if (filter && filter.valueKind !== 'Null')
            writeNativeFilterNodesJson(readNativeFilterNodesJson(filter.getRawText()) ?? []);
    }
    finally {
        document.dispose();
    }
}
export function withNativeFilterDateSource(environment, layoutText, pointer = '/filter') {
    if (!environment)
        return undefined;
    const document = new NativeJsonDocument(layoutText);
    try {
        const rights = rawFilterRights(document.rootElement, pointerParts(pointer));
        return { ...environment, resolveRawRight: node => {
                const retained = retainedRight(rights, node);
                return retained?.valueKind === 'String' ? retained.getString() : retained?.getRawText();
            } };
    }
    finally {
        document.dispose();
    }
}
/** Retained numeric operands survive key moves and edits using the unique native JsonNode writer. */
export function encodeNativeViewFilterDateRights(layoutText, nextLayout, pointer = '/filter', rightReplacements = new Set(), normalizedCurrentJson) {
    const document = new NativeJsonDocument(layoutText), nextDocument = new NativeJsonDocument(canonicalJson(nextLayout)), normalizedDocument = normalizedCurrentJson === undefined ? undefined : new NativeJsonDocument(normalizedCurrentJson);
    try {
        const parts = pointerParts(pointer), rights = rawFilterRights(document.rootElement, parts);
        const priorNodes = new Map();
        const retainNodes = (nodes) => {
            for (const node of nodes.enumerateArray()) {
                const key = node.tryGetProperty('key');
                if (key?.valueKind === 'String')
                    priorNodes.set(key.getString(), node);
                const children = node.tryGetProperty('conditions');
                if (children?.valueKind === 'Array')
                    retainNodes(children);
            }
        };
        if (normalizedDocument)
            retainNodes(normalizedDocument.rootElement);
        const nextFilter = resolveElement(nextDocument.rootElement, parts);
        const encodeNode = (element) => {
            const result = nativeNodeObject(cloneNativeJsonNode(element));
            const key = element.tryGetProperty('key'), right = element.tryGetProperty('right');
            const priorNode = key?.valueKind === 'String' ? priorNodes.get(key.getString()) : undefined;
            if (priorNode)
                for (const property of priorNode.enumerateObject()) {
                    if (['key', 'pre', 'left', 'op', 'right', 'showCus', 'conditions'].includes(property.name))
                        continue;
                    // Semantic Filter mutations cannot edit extension data; keep each original element, including duplicate members and number text.
                    result.set(property.name, property.value.clone());
                }
            const prior = key?.valueKind === 'String' && !rightReplacements.has(key.getString()) ? (priorNode?.tryGetProperty('right') ?? rights.get(key.getString())) : undefined;
            if (prior && right?.valueKind === 'Number' && nativeJsonNodeDeepEquals(prior, right))
                result.set('right', prior.clone());
            else if (prior && right && priorNode && prior.valueKind === right.valueKind && prior.valueKind !== 'Number'
                && (prior.valueKind !== 'String' || prior.getString() === right.getString()))
                result.set('right', prior.clone());
            const children = element.tryGetProperty('conditions');
            if (children?.valueKind === 'Array')
                result.set('conditions', [...children.enumerateArray()].map(encodeNode));
            return result;
        };
        const replacement = [...nextFilter.enumerateArray()].map(encodeNode);
        const replace = (node, depth) => {
            if (depth === parts.length)
                return replacement;
            const key = parts[depth];
            if (Array.isArray(node) || node instanceof NativeJsonElement && node.valueKind === 'Array') {
                const values = Array.isArray(node) ? node.map(cloneNativeJsonNode) : [...node.enumerateArray()].map(cloneNativeJsonNode);
                values[Number(key)] = replace(values[Number(key)] ?? null, depth + 1);
                return values;
            }
            const values = nativeNodeObject(cloneNativeJsonNode(node)) ?? new Map();
            values.set(key, replace(values.get(key) ?? null, depth + 1));
            return values;
        };
        return writeNativeJsonNode(replace(document.rootElement, 0));
    }
    finally {
        document.dispose();
        nextDocument.dispose();
        normalizedDocument?.dispose();
    }
}
