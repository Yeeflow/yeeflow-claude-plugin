import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { normalizeNativeWorkflowNodeExpressionSchemaPath } from './native-workflow-node-expression-application.js';
const fail = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
function scalar(value, primitives) { return Value.create(value, nativeJsonDomTypes.string, undefined, primitives.HashContext); }
function parseEmbedded(definition, primitives) {
    const value = definition.get('description');
    if (!(value instanceof Value))
        return null;
    const description = value.tryGetValue(nativeJsonDomTypes.string);
    if (!description.success || isBuilderWhitespace(description.value ?? '') || !primitives.TrimStart(description.value).startsWith('{'))
        return null;
    try {
        const embedded = Node.parse(description.value, undefined, {}, primitives.HashContext);
        return embedded instanceof Obj ? embedded : null;
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return null;
    }
}
function applyValueTypeByConstraints(schema, primitives) {
    const properties = schema.get('properties');
    if (!(properties instanceof Obj))
        return;
    let constraints = null;
    for (const [name, node] of properties) {
        if (!(node instanceof Obj))
            continue;
        const valueTypeBy = node.get('valueTypeBy');
        if (!(valueTypeBy instanceof Obj))
            continue;
        const discriminatorName = text(valueTypeBy.get('property'));
        if (discriminatorName === null || discriminatorName.length === 0)
            continue;
        const discriminator = properties.get(discriminatorName);
        if (!(discriminator instanceof Obj))
            continue;
        if (constraints === null) {
            const existing = schema.get('allOf');
            constraints = existing instanceof Arr ? existing : new Arr([], undefined, primitives.HashContext);
        }
        schema.set('allOf', constraints);
        for (const [code, mapped] of valueTypeBy)
            if (code !== 'property') {
                const mappedType = text(mapped);
                if (isBuilderWhitespace(mappedType ?? ''))
                    continue;
                const type = text(discriminator.get('valueType'));
                let constant;
                if (type === 'number') {
                    const number = primitives.TryParseInvariantInt32Integer(code);
                    constant = number !== null ? Value.create(number, nativeJsonDomTypes.int32, undefined, primitives.HashContext) : scalar(code, primitives);
                }
                else if (type === 'boolean') {
                    const boolean = primitives.TryParseBoolean(code);
                    constant = boolean !== null ? Value.create(boolean, nativeJsonDomTypes.boolean, undefined, primitives.HashContext) : scalar(code, primitives);
                }
                else
                    constant = scalar(code, primitives);
                const condition = new Obj([['const', constant]], undefined, primitives.HashContext), predicate = new Obj([
                    ['properties', new Obj([[discriminatorName, condition]], undefined, primitives.HashContext)], ['required', new Arr([scalar(discriminatorName, primitives)], undefined, primitives.HashContext)],
                ], undefined, primitives.HashContext);
                const property = new Obj([['type', scalar(mappedType === 'enum' ? 'string' : mappedType, primitives)]], undefined, primitives.HashContext);
                constraints.add(new Obj([['if', predicate], ['then', new Obj([['properties', new Obj([[name, property]], undefined, primitives.HashContext)]], undefined, primitives.HashContext)]], undefined, primitives.HashContext));
            }
    }
}
/** Entire original normalization; no candidate values or schema custom metadata are coerced through plain JSON. */
export function normalizeNativeWorkflowNodeValidationSchema(node, primitives) {
    if (!(node instanceof Obj))
        return;
    applyValueTypeByConstraints(node, primitives);
    const hasValueTypeBy = node.get('valueTypeBy') instanceof Obj, type = text(node.get('valueType'));
    if (!hasValueTypeBy && type === 'any')
        node.remove('type');
    else if (!hasValueTypeBy && type !== null && type.length > 0)
        node.set('type', scalar(type === 'enum' ? 'string' : type, primitives));
    const enumObject = node.get('enum');
    if (enumObject instanceof Obj) {
        const values = [];
        for (const [code] of enumObject) {
            if (type === 'number') {
                const number = primitives.TryParseInvariantDecimalNumber(code);
                values.push(number === null ? scalar(code, primitives) : Value.create(number, nativeJsonDomTypes.decimal, undefined, primitives.HashContext));
            }
            else if (type === 'boolean') {
                const boolean = primitives.TryParseBoolean(code);
                values.push(boolean === null ? scalar(code, primitives) : Value.create(boolean, nativeJsonDomTypes.boolean, undefined, primitives.HashContext));
            }
            else
                values.push(scalar(code, primitives));
        }
        node.set('enum', new Arr(values, undefined, primitives.HashContext));
    }
    for (const key of ['allowDevice', 'valueType', 'valueTypeBy', 'isGuid'])
        node.remove(key);
    const properties = node.get('properties');
    if (properties instanceof Obj)
        for (const [, child] of properties)
            normalizeNativeWorkflowNodeValidationSchema(child, primitives);
    const items = node.get('items');
    if (items !== null)
        normalizeNativeWorkflowNodeValidationSchema(items, primitives);
    const prefix = node.get('prefixItems');
    if (prefix instanceof Arr)
        for (const child of prefix)
            normalizeNativeWorkflowNodeValidationSchema(child, primitives);
    for (const key of ['allOf', 'anyOf', 'oneOf']) {
        const array = node.get(key);
        if (array instanceof Arr)
            for (const child of array)
                normalizeNativeWorkflowNodeValidationSchema(child, primitives);
    }
    for (const key of ['not', 'if', 'then', 'else', 'contains']) {
        const child = node.get(key);
        if (child !== null)
            normalizeNativeWorkflowNodeValidationSchema(child, primitives);
    }
}
function buildValidationSchema(definition, type, enums, embedded, primitives) {
    const schema = embedded ? parseEmbedded(definition, primitives) ?? definition.deepClone().asObject() : definition.deepClone().asObject();
    if (type === 'any')
        schema.remove('type');
    else
        schema.set('type', scalar(type === 'enum' ? 'string' : type, primitives));
    if (enums.length > 0)
        schema.set('enum', new Arr(enums.map(value => scalar(value, primitives)), undefined, primitives.HashContext));
    normalizeNativeWorkflowNodeValidationSchema(schema, primitives);
    return schema;
}
/** Complete Source FindMarkedPaths/FindFormulaPaths, including embedded description traversal and lazy original order. */
export function* findNativeWorkflowNodeMarkedPaths(node, path, marker, primitives) {
    if (!(node instanceof Obj))
        return;
    if (node.get(marker)?.getValue(nativeJsonDomTypes.boolean) === true)
        yield path;
    const properties = node.get('properties');
    if (properties instanceof Obj)
        for (const [name, child] of properties)
            yield* findNativeWorkflowNodeMarkedPaths(child, path + '.' + name, marker, primitives);
    const items = node.get('items');
    if (items !== null)
        yield* findNativeWorkflowNodeMarkedPaths(items, path + '[]', marker, primitives);
    const alternatives = node.get('oneOf');
    if (alternatives instanceof Arr)
        for (const alternative of alternatives)
            yield* findNativeWorkflowNodeMarkedPaths(alternative, path, marker, primitives);
    const descriptionValue = node.get('description');
    if (descriptionValue instanceof Value) {
        const description = descriptionValue.tryGetValue(nativeJsonDomTypes.string);
        if (description.success && !isBuilderWhitespace(description.value ?? '') && primitives.TrimStart(description.value).startsWith('{')) {
            let embedded = null;
            try {
                embedded = Node.parse(description.value, undefined, {}, primitives.HashContext);
            }
            catch (error) {
                if (!(error instanceof NativeJsonParseError))
                    throw error;
            }
            yield* findNativeWorkflowNodeMarkedPaths(embedded, path, marker, primitives);
        }
    }
}
/** All original LoadContractAsync business after Catalog lookup. Catalog call lives in the Runtime owning leaf. */
export function readNativeWorkflowNodeBuildContract(content, type, primitives) {
    const schema = Node.parse(content, undefined, {}, primitives.HashContext)?.asObject() ?? fail(`Schema for workflow node '${type}' must be an object.`), controls = schema.get('control_types')?.asArray();
    let declares = false;
    if (controls !== undefined)
        for (const item of controls)
            if (text(item) === type) {
                declares = true;
                break;
            }
    if (!declares)
        fail(`Schema for workflow node '${type}' does not declare that node type.`);
    const configuration = schema.get('configurations')?.get('properties')?.asObject() ?? fail(`Schema for workflow node '${type}' has no configurations.properties contract.`), definitions = configuration.get('properties')?.asObject() ?? fail(`Schema for workflow node '${type}' has no configurations.properties contract.`);
    const required = configuration.get('required'), requiredProperties = [];
    if (required instanceof Arr)
        for (const item of required) {
            const string = text(item), name = string === null ? null : trimBuilderWhitespace(string);
            if (name !== null && !isBuilderWhitespace(name) && !requiredProperties.includes(name))
                requiredProperties.push(name);
        }
    const properties = new Map();
    for (const [rawName, value] of definitions) {
        const name = trimBuilderWhitespace(rawName);
        if (!(value instanceof Obj) || properties.has(name))
            continue;
        const valueType = text(value.get('valueType')) ?? (value.get('properties') instanceof Obj ? 'object' : 'any'), enums = value.get('enum'), enumValues = enums instanceof Obj ? [...enums].map(([key]) => key) : [], description = text(value.get('description')) ?? '', isDataFilter = value.get('isDataFilter')?.getValue(nativeJsonDomTypes.boolean) === true;
        const paths = (marker) => [...new Set(findNativeWorkflowNodeMarkedPaths(value, name, marker, primitives))];
        const formula = paths('isFormula'), flow = paths('isFlowExpr'), email = paths('isEmailExpr'), guid = paths('isGuid');
        properties.set(name, { ValueType: valueType, EnumValues: enumValues, FormulaPaths: formula, FlowExpressionPaths: flow, EmailExpressionPaths: email, GuidPaths: guid, Description: description, IsDataFilter: isDataFilter, ValidationSchema: buildValidationSchema(value, valueType, enumValues, type === 'AI' && ['inputVariables', 'outputVariables', 'context'].includes(name), primitives) });
    }
    const unknown = requiredProperties.filter(name => !properties.has(name));
    if (unknown.length > 0)
        fail(`Schema for workflow node '${type}' requires unknown properties: ` + unknown.join(', '));
    return { Type: type, Properties: properties, RequiredProperties: requiredProperties };
}
export var NativeWorkflowNodeExpressionKind;
(function (NativeWorkflowNodeExpressionKind) {
    NativeWorkflowNodeExpressionKind[NativeWorkflowNodeExpressionKind["None"] = 0] = "None";
    NativeWorkflowNodeExpressionKind[NativeWorkflowNodeExpressionKind["Flow"] = 1] = "Flow";
    NativeWorkflowNodeExpressionKind[NativeWorkflowNodeExpressionKind["Email"] = 2] = "Email";
})(NativeWorkflowNodeExpressionKind || (NativeWorkflowNodeExpressionKind = {}));
export function getNativeWorkflowNodeExpressionKind(contract, path) {
    const normalized = normalizeNativeWorkflowNodeExpressionSchemaPath(path);
    let kind = NativeWorkflowNodeExpressionKind.None;
    for (const property of n(n(contract).Properties).values()) {
        for (const value of nativeListEnumerable(n(property).FlowExpressionPaths))
            if (value === normalized) {
                kind |= NativeWorkflowNodeExpressionKind.Flow;
                break;
            }
        for (const value of nativeListEnumerable(property.EmailExpressionPaths))
            if (value === normalized) {
                kind |= NativeWorkflowNodeExpressionKind.Email;
                break;
            }
    }
    return kind;
}
export const nativeWorkflowNodeExpressionKindName = (kind) => kind === 1 ? 'flow' : kind === 2 ? 'email' : kind === (NativeWorkflowNodeExpressionKind.Flow | NativeWorkflowNodeExpressionKind.Email) ? 'flow_and_email' : 'unknown';
export const nativeWorkflowNodeExpressionKindMode = (kind) => kind & NativeWorkflowNodeExpressionKind.Email ? 'email' : 'flow';
export const isNativeWorkflowNodeExpressionPathAllowed = (contract, path) => getNativeWorkflowNodeExpressionKind(contract, path) !== NativeWorkflowNodeExpressionKind.None;
