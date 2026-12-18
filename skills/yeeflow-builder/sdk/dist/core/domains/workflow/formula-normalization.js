import { assertJson } from '../../../contracts/values.js';
import { parseNativeJson, materializeProviderJson, serializeProviderJsonNode, NativeJsonParseError } from '../../../contracts/provider-json.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { formulaWorkflowVariables } from './formula-context.js';
import { workflowStorageJsonString } from './expression-html.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { nativeFormulaWorkflowName, prepareNativeFormulaFrames, formulaNullReference } from './formula-native-context.js';
/** Native duplicate-property stage runs before JsonNode materialization or submission normalization. */
export function validateWorkflowFormulaUniqueProperties(node, path = '$') {
    const issues = [];
    const visit = (node, path) => {
        if (Array.isArray(node))
            node.forEach((child, index) => visit(child, path + '/' + index));
        else if (node !== null && typeof node === 'object' && 'properties' in node) {
            const names = new Set();
            for (const [name, child] of node.properties) {
                if (names.has(name))
                    issues.push({ code: 'DUPLICATE_JSON_PROPERTY', path: path + '/' + name,
                        message: 'Every JSON object property must appear exactly once.' });
                names.add(name);
                visit(child, path + '/' + name);
            }
        }
    };
    visit(node, path);
    return issues;
}
const readString = (node, key) => {
    const value = node.get(key);
    return typeof value === 'string' ? value : undefined;
};
function stringLiteral(value) {
    return Array.isArray(value) && value.length === 1 && value[0] instanceof Map
        && readString(value[0], 'type') === 'str' && typeof value[0].get('value') === 'string' ? value[0] : undefined;
}
function scalarArray(text) {
    let node;
    try {
        node = parseNativeJson(text);
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return undefined;
    }
    if (!Array.isArray(node) || node.length !== 1)
        return undefined;
    const value = node[0];
    if (typeof value === 'string')
        return new Map([['type', 'str'], ['value', materializeProviderJson(value)]]);
    if (typeof value === 'boolean')
        return new Map([['type', 'bool'], ['value', value]]);
    if (value !== null && typeof value === 'object' && !Array.isArray(value) && 'number' in value)
        return new Map([['type', 'num'], ['value', value.number]]);
    return undefined;
}
function normalizeSingletons(node) {
    if (Array.isArray(node))
        return node.map(normalizeSingletons);
    if (!(node instanceof Map))
        return node;
    for (const [key, child] of node)
        node.set(key, normalizeSingletons(child));
    if (readString(node, 'type') !== 'func' || !Array.isArray(node.get('params')))
        return node;
    const parameters = node.get('params'), name = ordinalIgnoreCaseKey(readString(node, 'func') ?? '');
    if (name === ordinalIgnoreCaseKey('split') && parameters.length === 2) {
        const source = stringLiteral(parameters[0]), delimiter = stringLiteral(parameters[1]);
        const separator = delimiter && readString(delimiter, 'value');
        if (source && separator && !readString(source, 'value').includes(separator))
            return structuredClone(source);
    }
    if (name === ordinalIgnoreCaseKey('JSONParse') && parameters.length === 1) {
        const source = stringLiteral(parameters[0]);
        if (source)
            return scalarArray(readString(source, 'value')) ?? node;
    }
    return node;
}
function normalizeBasicVariables(node, frames, native = false) {
    const variables = formulaWorkflowVariables(frames), basic = Array.isArray(variables.basic) ? variables.basic : [];
    const rows = basic.filter((value) => value !== null && typeof value === 'object' && !Array.isArray(value));
    const unique = new Map(), duplicates = new Set();
    for (const row of rows)
        if (typeof row.id === 'string') {
            if (unique.has(row.id))
                duplicates.add(row.id);
            else
                unique.set(row.id, row);
        }
    for (const id of duplicates)
        unique.delete(id);
    const listIds = new Set((Array.isArray(variables.listref) ? variables.listref : []).flatMap(value => value !== null && typeof value === 'object' && !Array.isArray(value) && typeof value.id === 'string' ? [value.id] : []));
    const visit = (node) => {
        if (Array.isArray(node)) {
            node.forEach(visit);
            return;
        }
        if (!(node instanceof Map))
            return;
        const id = readString(node, 'id'), variable = id === undefined ? undefined : unique.get(id);
        if (readString(node, 'type') === 'expr' && readString(node, 'exprType') === 'variable' && variable && !listIds.has(id)) {
            node.set('valueType', variable.type);
            const name = variable.name;
            node.set('name', native ? nativeFormulaWorkflowName(name)
                : name.startsWith('Workflow Variables:') ? name : 'Workflow Variables:' + name);
        }
        const parameters = node.get('params');
        if (Array.isArray(parameters))
            visit(parameters);
    };
    visit(node);
}
export class WorkflowFormulaSubmissionError extends Error {
    exceptionType = 'InvalidDataException';
    nativeMessage;
    constructor(message) { super(message); this.nativeMessage = message; }
}
function storageJson(node) {
    if (node instanceof Map)
        return '{' + [...node].map(([key, value]) => workflowStorageJsonString(key) + ':' + storageJson(value)).join(',') + '}';
    if (Array.isArray(node))
        return '[' + node.map(storageJson).join(',') + ']';
    if (typeof node === 'string')
        return workflowStorageJsonString(node);
    return node !== null && typeof node === 'object' ? node.number : String(node);
}
/** Original JsonNode normalization over the shared lossless parser; no typed numeric projection occurs. */
export function normalizeNativeWorkflowFormula(expression, frames) {
    const parsed = parseNativeJson(expression.getRawText()), duplicates = validateWorkflowFormulaUniqueProperties(parsed);
    if (duplicates.length)
        return { accepted: false, issues: duplicates };
    const root = materializeProviderJson(parsed);
    if (root === null)
        throw new WorkflowFormulaSubmissionError('Formula expression cannot be null.');
    const normalized = normalizeSingletons(root);
    normalizeBasicVariables(normalized, frames, true);
    return { accepted: true, definition: new NativeJsonElement(serializeProviderJsonNode(normalized)) };
}
export function normalizeTypedWorkflowFormula(expressionJson, frames) {
    const parsed = parseNativeJson(expressionJson), duplicates = validateWorkflowFormulaUniqueProperties(parsed);
    if (duplicates.length)
        return { accepted: false, issues: duplicates };
    const root = materializeProviderJson(parsed);
    if (root === null)
        throw new WorkflowFormulaSubmissionError('Formula expression cannot be null.');
    const normalized = normalizeSingletons(root);
    normalizeBasicVariables(normalized, frames);
    const definitionJson = storageJson(normalized), definition = JSON.parse(serializeProviderJsonNode(normalized));
    assertJson(definition);
    return { accepted: true, definition, definitionJson };
}
/** Submit alone normalizes. Only the last Workflow owner is decoded by NormalizeBasicWorkflowVariables. */
export function normalizeNativeFormulaSubmission(expression, source) {
    const singletons = normalizeNativeWorkflowFormula(expression, []);
    if (!singletons.accepted)
        return singletons;
    if (source === null)
        formulaNullReference();
    let workflow;
    for (let index = source.length - 1; index >= 0; index--) {
        const frame = source[index];
        if (frame === null)
            formulaNullReference();
        if (frame.Kind === 'workflow') {
            workflow = frame;
            break;
        }
    }
    if (workflow === undefined || workflow.Data === null)
        return { accepted: true, definition: singletons.definition.clone() };
    const frames = prepareNativeFormulaFrames([workflow]);
    const normalized = materializeProviderJson(parseNativeJson(singletons.definition.getRawText()));
    normalizeBasicVariables(normalized, frames, true);
    return { accepted: true, definition: new NativeJsonElement(serializeProviderJsonNode(normalized)) };
}
