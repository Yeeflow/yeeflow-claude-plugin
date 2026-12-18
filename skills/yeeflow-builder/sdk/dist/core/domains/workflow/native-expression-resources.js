import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence } from '../list/native-definition-projection.js';
export const nativeExpressionResourcePaths = {
    ExpressionSchema: 'schemas/workflow/expression/schema.json', EmailExpressionSchema: 'schemas/workflow/expression/email.schema.json',
    SampleIndex: 'samples/workflow/expression/index.json', DefaultSample: 'samples/workflow/expression/default.json', EmailDefaultSample: 'samples/workflow/expression/email-rich-text.json',
};
export const nativeExpressionCurrentTaskLabels = new Map([
    ['AssigneeID', 'Current Task Context:Assignee'], ['DueDate', 'Current Task Context:Due Date'], ['TaskID', 'Current Task Context:ID'], ['Name', 'Current Task Context:Name'], ['TaskURL', 'Current Task Context:URL'],
]);
const text = { kind: 'string' }, raw = { kind: 'json-element' }, texts = { kind: 'array', element: text };
const dict = { kind: 'dictionary', value: text }, object = (members) => ({ kind: 'object', name: 'System.Object', members });
const sampleType = object([{ name: 'id', type: text }, { name: 'shape', type: text }, { name: 'output', type: text }, { name: 'requires', type: texts }, { name: 'description', type: text }, { name: 'tags', type: texts }]);
const entryType = object([{ name: 'path', type: text }, { name: 'template', type: raw },
    { name: 'nestedReferenceTemplate', type: { kind: 'json-element', nullable: true }, ignore: 'null' }, { name: 'derivedPropertySchema', type: text, ignore: 'null' }]);
const entries = { kind: 'array', element: entryType };
const currentTask = object([...['ownerNodeTypes', 'required', 'omitted'].map(name => ({ name, type: texts })),
    { name: 'properties', type: dict }, { name: 'assigneeDerivedPropertySchema', type: text },
]);
const referenceRules = object([
    ...['allowedTypes', 'required', 'idParamTypes', 'activityTypes', 'activityRequired', 'namedTaskRequired'].map(name => ({ name, type: texts })),
    { name: 'currentTask', type: currentTask }, ...['metadataRequired', 'nestedIdTypes'].map(name => ({ name, type: texts })), { name: 'listFieldDerivedSchemas', type: dict },
]);
const rulesType = object([{ name: 'array', type: text }, { name: 'text', type: object([{ name: 'required', type: texts }, { name: 'fixedType', type: text }]) },
    { name: 'reference', type: referenceRules }, { name: 'placeholders', type: object(['rootReference', 'other'].map(name => ({ name, type: text }))) }]);
const catalogType = object([{ name: 'scope', type: text }, { name: 'rules', type: rulesType }, { name: 'sources', type: entries }, { name: 'userDerivedProperties', type: entries }, { name: 'derivedPropertySchemas', type: { kind: 'dictionary', value: entries } }]);
const element = (value, type) => new NativeJsonElement(serializeNativeJson(value, type, 'default'));
/** Entire original GetSnapshotJson: exact Ordinal FirstOrDefault, not Formula's different lookup. */
export function getNativeExpressionSnapshotJson(snapshot, path) {
    for (const resource of nativeListEnumerable(n(snapshot).Resources))
        if (n(resource).RelativePath === path)
            return new NativeJsonElement(resource.Content).clone();
    throw new NativeChildRuntimeError('InvalidOperationException', `Expression Agent resource snapshot does not contain '${path}'.`);
}
export const getNativeExpressionSchema = (snapshot) => getNativeExpressionSnapshotJson(snapshot, nativeExpressionResourcePaths.ExpressionSchema);
export const getNativeExpressionSampleIndex = (snapshot) => getNativeExpressionSnapshotJson(snapshot, nativeExpressionResourcePaths.SampleIndex);
export const getNativeExpressionDefaultSample = (snapshot) => getNativeExpressionSnapshotJson(snapshot, nativeExpressionResourcePaths.DefaultSample);
export const getNativeExpressionEmailDefaultSample = (snapshot) => getNativeExpressionSnapshotJson(snapshot, nativeExpressionResourcePaths.EmailDefaultSample);
export function nativeExpressionSampleSupportsScope(sample, scope) {
    const scopes = sample.tryGetProperty('scope');
    return scopes?.valueKind === 'Array' ? anyNativeListSequence(scopes.enumerateArray(), item => item.getString() === scope) : scope === 'workflow' || scope === 'list.workflow';
}
export function buildNativeExpressionCompactSampleIndex(index, scope = 'workflow') {
    const samples = [];
    const nonNullStrings = (value) => { const result = []; for (const item of value.enumerateArray()) {
        const string = item.getString();
        if (string !== null)
            result.push(string);
    } return result; };
    for (const sample of index.getProperty('samples').enumerateArray())
        if (nativeExpressionSampleSupportsScope(sample, scope)) {
            const id = sample.getProperty('id').getString(), shape = sample.getProperty('shape').getString(), output = sample.getProperty('output').getString(), requires = nonNullStrings(sample.getProperty('requires')), description = sample.getProperty('description').getString(), tags = nonNullStrings(sample.getProperty('tags'));
            samples.push({ id, shape, output, requires, description, tags });
        }
    return element({ samples }, object([{ name: 'samples', type: { kind: 'array', element: sampleType } }]));
}
function supportsScope(value, scope) {
    const scopes = value.tryGetProperty('scope');
    return scopes?.valueKind !== 'Array' || anyNativeListSequence(scopes.enumerateArray(), item => item.getString() === scope);
}
function supportsNodeType(value, owner) {
    const types = value.tryGetProperty('nodeTypes');
    return types?.valueKind !== 'Array' || owner !== null && anyNativeListSequence(types.enumerateArray(), item => item.getString() === owner);
}
function compactNode(value, property, primitives) {
    const scalar = (string) => NativeJsonDomValue.create(string, nativeJsonDomTypes.string, undefined, primitives.HashContext);
    switch (value.valueKind) {
        case 'Object': {
            if (value.tryGetProperty('$rootRef') !== undefined)
                return scalar('{{rootReference}}');
            if ([...value.enumerateObject()].length === 1 && value.tryGetProperty('$ref') !== undefined)
                return scalar('{{' + (['defid', 'categoryId', 'id'].includes(property) ? property : 'value') + '}}');
            const result = new NativeJsonDomObject(undefined, undefined, primitives.HashContext);
            for (const item of value.enumerateObject())
                if (!['$ref', 'properties', 'scope', 'nodeTypes'].includes(item.name))
                    result.set(item.name, compactNode(item.value, item.name, primitives));
            return result;
        }
        case 'Array': {
            const array = new NativeJsonDomArray([], undefined, primitives.HashContext);
            for (const item of value.enumerateArray())
                array.add(compactNode(item, property, primitives));
            return array;
        }
        case 'String': return scalar(value.getString());
        case 'Number':
        case 'True':
        case 'False':
        case 'Null': return NativeJsonDomNode.parse(value.getRawText(), undefined, {}, primitives.HashContext);
        default: throw new NativeChildRuntimeError('InvalidDataException', `Unsupported JSON value '${value.valueKind}' in Expression catalog.`);
    }
}
function compactTemplate(value, primitives) {
    return primitives.SerializeDefaultNodeToElement(n(compactNode(value, '', primitives)).asObject());
}
export function tryBuildNativeExpressionNestedReference(template, primitives) {
    const type = template.tryGetProperty('type');
    if (type?.valueKind !== 'String' || !['application', 'variable', 'user', 'org', 'loc', 'listitem', 'task'].includes(type.getString() ?? ''))
        return null;
    const nested = n(NativeJsonDomNode.parse(template.getRawText(), undefined, {}, primitives.HashContext)).asObject();
    nested.remove('label');
    return primitives.SerializeDefaultNodeToElement(nested);
}
function collectTemplates(container, parentPath, scope, owner, destination, primitives) {
    if (!supportsNodeType(container, owner))
        return;
    for (const property of container.enumerateObject()) {
        const value = property.value;
        if (value.valueKind !== 'Object')
            continue;
        const path = parentPath === '' || parentPath === null ? property.name : parentPath + '.' + property.name;
        if (!supportsScope(value, scope) || !supportsNodeType(value, owner))
            continue;
        if (value.tryGetProperty('label') !== undefined && (value.tryGetProperty('type') !== undefined || value.tryGetProperty('value') !== undefined)) {
            const template = compactTemplate(value, primitives), entry = { path, template, nestedReferenceTemplate: tryBuildNativeExpressionNestedReference(template, primitives), derivedPropertySchema: null };
            const reference = value.tryGetProperty('$ref');
            if (reference?.valueKind === 'String') {
                const segments = reference.getString().split('/').filter(segment => segment.length > 0);
                if (segments.length === 0)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no elements');
                entry.derivedPropertySchema = segments.at(-1);
            }
            destination.push(entry);
            const nested = value.tryGetProperty('properties');
            if (nested?.valueKind === 'Object')
                collectTemplates(nested, path, scope, owner, destination, primitives);
            continue;
        }
        collectTemplates(value, path, scope, owner, destination, primitives);
    }
}
/** Full original compact catalog, including all five derived schemas and exact fixed rules. */
export function buildNativeExpressionCompactCatalog(schema, primitives, scope = 'workflow', ownerNodeType = null) {
    const referenceTypes = [];
    for (const item of schema.getProperty('$defs').getProperty('referenceSegment').getProperty('properties').getProperty('type').getProperty('enum').enumerateArray())
        referenceTypes.push(item.getString());
    const sources = [];
    collectTemplates(schema.getProperty('variableSources'), '', scope, ownerNodeType, sources, primitives);
    const userDerivedProperties = [], userSchema = schema.getProperty('referenceTemplates').getProperty('UserSchema');
    if (supportsScope(userSchema, scope))
        collectTemplates(userSchema.getProperty('properties'), '', scope, ownerNodeType, userDerivedProperties, primitives);
    const rules = {
        array: 'Return one non-empty array. Each item is exactly one segment.', text: { required: ['type', 'value'], fixedType: 'text' },
        reference: {
            allowedTypes: referenceTypes, required: ['type', 'label'], idParamTypes: ['variable', 'user', 'org', 'loc', 'costcenter', 'usergroup', 'position'],
            activityTypes: ['event', 'loop', 'datalist'], activityRequired: ['param.defid', 'prop'], namedTaskRequired: ['param.defid', 'prop'],
            currentTask: { ownerNodeTypes: ['MultiAssignmentTask', 'CandidateTask'], required: ['type', 'prop', 'label'], omitted: ['param', 'param.defid'], properties: new Map(nativeExpressionCurrentTaskLabels), assigneeDerivedPropertySchema: 'UserSchema' },
            metadataRequired: ['param.id', 'param.categoryId'], nestedIdTypes: ['application', 'variable', 'user', 'org', 'loc', 'listitem', 'task'],
            listFieldDerivedSchemas: new Map([['identity-picker', 'UserSchema'], ['location-picker', 'LocationSchema'], ['metadata', 'MetadataSchema'], ['organization-picker', 'OrganizationSchema'], ['cost-center-picker', 'CostCenterSchema']]),
        },
        placeholders: { rootReference: 'Insert the selected source or property nestedReferenceTemplate. Nested references omit label and all catalog metadata; never emit the placeholder string.', other: 'Replace every {{...}} value with exact Context or task data; never emit placeholders.' },
    };
    const derivedPropertySchemas = new Map();
    for (const name of ['UserSchema', 'OrganizationSchema', 'LocationSchema', 'MetadataSchema', 'CostCenterSchema']) {
        const derived = schema.getProperty('referenceTemplates').getProperty(name);
        if (!supportsScope(derived, scope))
            continue;
        const properties = [];
        collectTemplates(derived.getProperty('properties'), '', scope, ownerNodeType, properties, primitives);
        derivedPropertySchemas.set(name, properties);
    }
    return element({ scope, rules, sources, userDerivedProperties, derivedPropertySchemas }, catalogType);
}
