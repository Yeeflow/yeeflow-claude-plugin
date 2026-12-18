// Complete WorkflowNodeSampleResources index projection, record and private normalization/type checks.
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../../native-json-dom.js';
export const nativeWorkflowNodeSampleIndexEntryJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodeSampleIndexEntry', constructorParameters: true, members: [
        ...['Id', 'File', 'Name', 'Description'].map(name => ({ name, type: { kind: 'string' } })), { name: 'Tags', type: { kind: 'array', element: { kind: 'string' }, clrArray: true } },
    ] };
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
function required(entry, name, type) {
    const value = text(entry.get(name));
    if (value !== null && value.length > 0)
        return value;
    throw new NativeChildRuntimeError('InvalidDataException', `Workflow node sample index for '${type}' requires '${name}'.`);
}
export function parseNativeWorkflowNodeSampleIndex(content, type, primitives, hash) {
    const index = Node.parse(content, undefined, {}, hash)?.asObject();
    if (index == null)
        throw new NativeChildRuntimeError('InvalidDataException', `Workflow node sample index for '${type}' must be a JSON object.`);
    const samples = index.get('samples');
    if (!(samples instanceof Arr))
        return [];
    const result = [];
    for (const item of samples) {
        const entry = item?.asObject();
        if (entry == null)
            throw new NativeChildRuntimeError('InvalidDataException', `Workflow node sample index for '${type}' contains an invalid entry.`);
        const id = required(entry, 'id', type), file = required(entry, 'file', type);
        if (primitives.GetFileName(file) !== file || !primitives.EndsWithOrdinalIgnoreCase(file, '.json'))
            throw new NativeChildRuntimeError('InvalidDataException', `Workflow node sample '${id}' has an unsafe file path.`);
        const name = text(entry.get('name')) ?? id, description = text(entry.get('description')) ?? '', tags = entry.get('tags'), values = [];
        if (tags instanceof Arr)
            for (const tag of tags) {
                const value = text(tag);
                if (value !== null)
                    values.push(value);
            }
        result.push({ Id: id, File: file, Name: name, Description: description, Tags: values });
    }
    return result;
}
export function normalizeNativeWorkflowNodeSampleValues(values, parameterName) {
    const result = [], seen = new Set();
    for (const value of values ?? [])
        if (!isBuilderWhitespace(value ?? '')) {
            const normalized = trimBuilderWhitespace(value);
            if (!seen.has(normalized)) {
                seen.add(normalized);
                result.push(normalized);
            }
        }
    if (result.length === 0)
        throw new NativeChildRuntimeError('ArgumentException', `Select at least one value. (Parameter '${parameterName}')`, null, parameterName);
    return result;
}
export function isNativeWorkflowNodeSampleTypeSafe(type) {
    const letter = (code) => code >= 65 && code <= 90 || code >= 97 && code <= 122;
    if (!letter(type.charCodeAt(0)))
        return false;
    for (let i = 0; i < type.length; i++) {
        const code = type.charCodeAt(i);
        if (!letter(code) && !(code >= 48 && code <= 57))
            return false;
    }
    return true;
}
