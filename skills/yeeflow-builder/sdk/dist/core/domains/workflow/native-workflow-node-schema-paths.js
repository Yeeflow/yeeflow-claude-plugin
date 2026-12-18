// WorkflowNodeGraphJson: complete Schema path resolution, Formula shape/empty checks, draft and build-guide schema edits.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeRegexMatcher } from '../../native-regex-matcher.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
const segments = (path) => n(path).split('.').map(trimBuilderWhitespace).filter(value => value.length > 0);
const pattern = '^(?<name>[A-Za-z_][A-Za-z0-9_-]*)(?<array>\\[\\])?$';
function part(segment, primitives) {
    const match = new NativeRegexMatcher(pattern, primitives.RegexServices, primitives.RegexTimeoutMilliseconds).match(segment);
    return match.success ? { name: n(match.groups.find(group => group.name === 'name')).value, array: n(match.groups.find(group => group.name === 'array')).success } : null;
}
export function resolveNativeWorkflowSchemaPathValues(root, path, primitives) {
    const parts = segments(path);
    function* resolve(current, index) {
        if (index >= parts.length) {
            yield current;
            return;
        }
        const match = part(parts[index], primitives);
        if (match === null || current.valueKind !== 'Object')
            return;
        const child = current.tryGetProperty(match.name);
        if (child === undefined)
            return;
        if (match.array) {
            if (child.valueKind !== 'Array')
                return;
            for (const item of child.enumerateArray())
                yield* resolve(item, index + 1);
        }
        else
            yield* resolve(child, index + 1);
    }
    return resolve(root, 0);
}
export function* resolveNativeWorkflowConcreteSchemaPathValues(current, parts, index, prefix, primitives) {
    if (index >= parts.length || !(current instanceof Obj))
        return;
    const match = part(parts[index], primitives);
    if (match === null)
        return;
    const child = current.get(match.name);
    if (child === null)
        return;
    const path = prefix.length === 0 ? match.name : prefix + '.' + match.name;
    if (match.array) {
        if (!(child instanceof Arr))
            return;
        for (let childIndex = 0; childIndex < child.count; childIndex++)
            yield* resolveNativeWorkflowConcreteSchemaPathValues(child.get(childIndex), parts, index + 1, `${path}[${childIndex}]`, primitives);
        return;
    }
    if (index === parts.length - 1) {
        yield [path, child];
        return;
    }
    yield* resolveNativeWorkflowConcreteSchemaPathValues(child, parts, index + 1, path, primitives);
}
function formulaPaths(contract) {
    const paths = [];
    for (const property of n(n(contract).Properties).values())
        for (const path of nativeListEnumerable(n(property).FormulaPaths))
            paths.push(path);
    return paths;
}
export function findNativeWorkflowEmptyFormulaPaths(values, contract, primitives) {
    const paths = new Set();
    for (const schemaPath of new Set(formulaPaths(contract)))
        for (const [path, value] of resolveNativeWorkflowConcreteSchemaPathValues(values, segments(schemaPath), 0, '', primitives))
            if (value instanceof Arr && value.count === 0)
                paths.add(path);
    return [...paths].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}
export function getNativeWorkflowFormulaShapeErrors(type, values, contract, primitives) {
    const errors = [];
    for (const path of new Set(formulaPaths(contract).filter(path => path === 'variablesetting[].value')))
        for (const value of resolveNativeWorkflowSchemaPathValues(values, path, primitives))
            if (value.valueKind !== 'Array')
                errors.push(`Workflow node '${type}' formula path '${path}' must be a Formula token array. Use [] as the temporary placeholder; do not wrap it in {type:2,value:[...]}.`);
    return errors;
}
export function relaxNativeWorkflowDraftCompleteness(node) {
    if (node instanceof Obj) {
        for (const key of ['required', 'minLength', 'minItems', 'minProperties'])
            node.remove(key);
        for (const child of [...node.values])
            if (child !== null)
                relaxNativeWorkflowDraftCompleteness(child);
    }
    else if (node instanceof Arr)
        for (const child of node)
            if (child !== null)
                relaxNativeWorkflowDraftCompleteness(child);
}
export function relaxNativeWorkflowFormulaArrays(node) {
    if (!(node instanceof Obj))
        return;
    if (node.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true && node.get('type')?.getValue(nativeJsonDomTypes.string) === 'array')
        node.set('minItems', Value.create(0, nativeJsonDomTypes.int32, undefined, node.hashContext));
    const properties = node.get('properties');
    if (properties instanceof Obj)
        for (const [, child] of properties)
            relaxNativeWorkflowFormulaArrays(child);
    const items = node.get('items');
    if (items !== null)
        relaxNativeWorkflowFormulaArrays(items);
    const alternatives = node.get('oneOf');
    if (alternatives instanceof Arr)
        for (const alternative of alternatives)
            relaxNativeWorkflowFormulaArrays(alternative);
}
const standard = new Set(['$schema', '$id', '$ref', '$defs', 'title', 'description', 'type', 'enum', 'const', 'default', 'examples', 'properties', 'patternProperties', 'additionalProperties', 'required', 'dependentRequired', 'dependentSchemas', 'propertyNames', 'items', 'prefixItems', 'contains', 'minContains', 'maxContains', 'minItems', 'maxItems', 'uniqueItems', 'allOf', 'anyOf', 'oneOf', 'not', 'if', 'then', 'else', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf', 'minLength', 'maxLength', 'pattern', 'format', 'minProperties', 'maxProperties', 'contentEncoding', 'contentMediaType', 'contentSchema', 'readOnly', 'writeOnly', 'deprecated', 'unevaluatedItems', 'unevaluatedProperties']);
export function removeNativeWorkflowCustomSchemaKeywords(node) {
    if (!(node instanceof Obj))
        return;
    const custom = [...node].map(([key]) => key).filter(key => !standard.has(key));
    for (const key of custom)
        node.remove(key);
    const properties = node.get('properties');
    if (properties instanceof Obj)
        for (const [, child] of properties)
            removeNativeWorkflowCustomSchemaKeywords(child);
    const items = node.get('items');
    if (items !== null)
        removeNativeWorkflowCustomSchemaKeywords(items);
    const alternatives = node.get('oneOf');
    if (alternatives instanceof Arr)
        for (const child of alternatives)
            removeNativeWorkflowCustomSchemaKeywords(child);
}
export function removeNativeWorkflowBuildGuideNoise(node) {
    if (!(node instanceof Obj))
        return;
    const choices = node.get('enum') instanceof Arr || node.get('const') !== null;
    for (const key of ['description', 'title', 'examples', 'default', 'allowDevice'])
        if (key !== 'description' || !choices)
            node.remove(key);
    const properties = node.get('properties');
    if (properties instanceof Obj)
        for (const [, child] of properties)
            removeNativeWorkflowBuildGuideNoise(child);
    const items = node.get('items');
    if (items !== null)
        removeNativeWorkflowBuildGuideNoise(items);
    const prefix = node.get('prefixItems');
    if (prefix instanceof Arr)
        for (const child of prefix)
            removeNativeWorkflowBuildGuideNoise(child);
    for (const key of ['allOf', 'anyOf', 'oneOf']) {
        const alternatives = node.get(key);
        if (alternatives instanceof Arr)
            for (const child of alternatives)
                removeNativeWorkflowBuildGuideNoise(child);
    }
    for (const key of ['not', 'if', 'then', 'else', 'contains']) {
        const child = node.get(key);
        if (child !== null)
            removeNativeWorkflowBuildGuideNoise(child);
    }
}
export function createNativeWorkflowBuildGuideSchema(schema) { const result = schema.deepClone().asObject(); removeNativeWorkflowBuildGuideNoise(result); return result; }
