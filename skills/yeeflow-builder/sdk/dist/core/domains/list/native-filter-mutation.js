import { NativeJsonElement, NativeJsonDocument } from '../../native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonDomNode, NativeJsonDomArray } from '../../native-json-dom.js';
import { anyNativeListSequence as any, filterNativeListSequence as where } from './native-definition-projection.js';
import { nativeJsonNodeDeepEquals } from '../../native-json-node.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { parseNativeGuid } from '../../../contracts/native-guid.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ProtocolError, requireValue } from '../../../contracts/values.js';
import { nativeDataFilterOperatorDefinitions } from '../../native-data-filter-operators.js';
import { FilterSourceError, NativeFilterNullReferenceError } from './filter-source-error.js';
import { nativeFilterBoolean, nativeFilterFiniteNumber } from './native-filter-scalars.js';
import { filterNumericTypes as numeric, filterDateTypes as dates, filterScalarTextTypes as scalarText, filterReferenceTypes as references, filterFieldOperatorCapabilities, filterStaticValueCategory } from './filter-field-capabilities.js';
import { parseNativeInvariantDate } from './native-date.js';
import { normalizeNativeFilterCurrentElement, readNativeFilterNodesJson, writeNativeFilterNodesJson } from './native-filter-json.js';
import { compiledNativeFilterValidation } from './native-filter-schema.js';
import { compiledViewFilterValidation } from './view-structure.js';
const fieldName = (field) => 'FieldName' in field ? field.FieldName : field.fieldName;
const fieldType = (field) => 'Type' in field ? field.Type : field.type;
const fieldRules = (field) => 'Rules' in field ? field.Rules : field.rules;
export class NativeFilterClarificationError extends FilterSourceError {
    candidates;
    constructor(message, candidates = null) {
        super('NativeFilterClarification', 'filter', message, 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterClarificationException');
        this.candidates = candidates;
    }
    get Candidates() { return this.candidates; }
}
const names = ['Eq', 'Leq', 'Geq', 'Gt', 'Lt', 'Neq', 'IsNull', 'IsNotNull', 'StartsWith', 'In', 'Contains', 'Me', 'ContainsMe', '', 'EndsWith', '', 'Between', 'NotIn', 'NotContains'];
const semanticCodes = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [label, code]));
const codes = new Map(nativeDataFilterOperatorDefinitions.map(({ label, code }) => [ordinalIgnoreCaseKey(label), code]));
for (let i = 0; i < names.length; i++)
    if (names[i]) {
        codes.set(ordinalIgnoreCaseKey(names[i]), String(i));
        codes.set(String(i), String(i));
    }
function argument(message) { throw new FilterSourceError('NativeFilterArgument', 'filter', message); }
function clarification(message, candidates) {
    throw new NativeFilterClarificationError(message, candidates);
}
function notNull(value, parameter) {
    if (value === null)
        throw new NativeJsonValueError('ArgumentNullException', `Value cannot be null. (Parameter '${parameter}')`);
}
function detached(text) {
    const document = new NativeJsonDocument(text);
    try {
        return document.rootElement.clone();
    }
    finally {
        document.dispose();
    }
}
function serializeRight(value) {
    return detached(serializeNativeJson(value, { kind: typeof value === 'string' ? 'string' : 'json-element', nullable: true }));
}
export function nativeFilterOperator(name) {
    return codes.get(ordinalIgnoreCaseKey(name)) ?? argument(`Unsupported filter operator '${name}'.`);
}
function operator(name, options) {
    const p = options.sourcePrimitives;
    if (p === undefined)
        return nativeFilterOperator(name);
    const semantic = p.TryGetOrdinalIgnoreCase(semanticCodes, name);
    if (semantic.Found)
        return semantic.Value;
    const index = names.findIndex(value => value.length > 0 && p.EqualsOrdinalIgnoreCase(value, name));
    if (index >= 0)
        return p.FormatInt32Invariant(index);
    const parsed = p.TryParseInt32CurrentCulture(name);
    if (parsed.Success && parsed.Value >= 0 && parsed.Value < names.length && names[parsed.Value].length > 0 && name === p.FormatInt32Invariant(parsed.Value))
        return name;
    return argument(`Unsupported filter operator '${name ?? ''}'.`);
}
function finiteElement(value, options) { const parsed = options.sourcePrimitives?.TryGetDouble(value); return parsed === undefined ? Number.isFinite(Number(value.getRawText())) : parsed.Success && Number.isFinite(parsed.Value); }
function finiteString(value, options) { const parsed = options.sourcePrimitives?.TryParseDouble(value, 'Float', 'InvariantCulture'); return parsed === undefined ? nativeFilterFiniteNumber(value) : parsed.Success && Number.isFinite(parsed.Value); }
function indexOf(list, node, options) { return options.sourcePrimitives?.IndexOfNode(list, node) ?? list.indexOf(node); }
function remove(list, node, options) { if (options.sourcePrimitives !== undefined)
    options.sourcePrimitives.RemoveNode(list, node);
else {
    const index = list.indexOf(node);
    if (index >= 0)
        list.splice(index, 1);
} }
const isGroup = (node) => (node.Conditions?.length ?? 0) > 0;
function* enumerate(nodes) {
    for (const node of nodes) {
        if (node === null)
            argument('A filter node cannot be null.');
        yield { node, list: nodes, group: null };
        for (const child of node.Conditions ?? []) {
            if (child === null)
                argument('A filter node cannot be null.');
            yield { node: child, list: node.Conditions, group: node.Key };
        }
    }
}
function hasText(value) { return value !== null && !isBuilderWhitespace(value); }
function normalizeFieldType(type, environment, primitives) {
    if (type === null)
        throw new NativeFilterNullReferenceError();
    const lower = primitives !== undefined ? primitives.LowerInvariant(type) : type.split('').map(character => {
        const code = character.charCodeAt(0);
        if (code < 128)
            return code >= 65 && code <= 90 ? String.fromCharCode(code + 32) : character;
        requireValue(environment?.lowerInvariantCharacter, 'DependencyIncomplete', 'lowerInvariantCharacter');
        return environment.lowerInvariantCharacter({ value: character });
    }).join('');
    return lower === 'user' || lower === 'identity' ? 'identity-picker' : lower;
}
function effectiveType(field, environment, primitives) {
    if (fieldType(field) !== 'calculated-column')
        return normalizeFieldType(fieldType(field), environment, primitives);
    if (fieldRules(field).valueKind === 'Object') {
        const result = fieldRules(field).tryGetProperty('calculated_result');
        if (result?.valueKind === 'Object') {
            const value = result.tryGetProperty('type');
            if (value?.valueKind === 'String') {
                const name = value.getString();
                if (name !== null && name.length > 0 && name !== 'calculated-column')
                    return normalizeFieldType(name, environment, primitives);
            }
        }
    }
    return clarification(`Calculated field '${fieldName(field) ?? ''}' is missing Rules.calculated_result.type.`);
}
function fieldFor(left, fields) {
    let found = null;
    for (const field of fields) {
        if (field === null)
            throw new NativeFilterNullReferenceError();
        if (fieldName(field) !== left)
            continue;
        if (found !== null)
            throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
        found = field;
    }
    return found ?? clarification(`Field '${left ?? ''}' is not present in the bound data source.`);
}
export function resolveNativeLookupFieldName(fields, reference) {
    const matches = new Set();
    for (const field of fields) {
        if (field === null)
            throw new NativeFilterNullReferenceError();
        if (fieldName(field) === reference || ('InternalName' in field && field.InternalName === reference))
            matches.add(fieldName(field));
    }
    return matches.size === 1 ? [...matches][0] ?? null : null;
}
function resolveLookup(reference, options) {
    if (reference === null || !options.resolveLookupFields || options.fields == null)
        return reference;
    return resolveNativeLookupFieldName(options.fields, reference) ?? clarification(`Field '${reference}' is missing or ambiguous in the bound data source.`);
}
function category(field, environment, primitives) {
    const type = fieldName(field) === 'ListDataID' ? 'input_number' : effectiveType(field, environment, primitives);
    const special = ['mutiple-metadata', 'lookup', 'identity-picker', 'cost-center-picker', 'organization-picker', 'location-picker', 'tag', 'checkbox', 'file-upload', 'icon-upload', 'signer'];
    return special.includes(type) ? 'string' : filterStaticValueCategory(primitives?.LowerInvariant(type) ?? type) ?? clarification(`Static filter field type '${type}' has no confirmed scalar mapping.`);
}
function allowedOperators(field, type) {
    if (fieldName(field) === '_Path')
        return [...filterFieldOperatorCapabilities(fieldName(field), type, false, false)];
    const multiple = fieldRules(field).valueKind === 'Object' && fieldRules(field).tryGetProperty('multiple')?.valueKind === 'True', encrypted = fieldRules(field).valueKind === 'Object' && fieldRules(field).tryGetProperty('encrypt')?.valueKind === 'True';
    const result = filterFieldOperatorCapabilities(fieldName(field), type, multiple, encrypted);
    return result ? [...result] : clarification(`Field type '${fieldType(field) ?? ''}' requires an explicit operator capability mapping.`);
}
/** Shared original helpers used by metadata planning as well as Apply. */
export function nativeFilterEffectiveType(field, environment) {
    if (field === null)
        throw new NativeFilterNullReferenceError();
    return effectiveType(field, environment);
}
export function nativeFilterAllowedOperators(field, type) {
    if (field === null)
        throw new NativeFilterNullReferenceError();
    return allowedOperators(field, type);
}
function setValue(node, value, formulaRef, options) {
    if (['6', '7', '11', '12'].includes(node.Op ?? '')) {
        if (value !== null || formulaRef !== null)
            argument('This operator does not accept a right operand.');
        return;
    }
    if (formulaRef !== null) {
        if (value !== null || options.formulas === null || options.formulas === undefined)
            argument('A formula requires a validated FormulaAgent reference, never inline tokens.');
        const expression = options.formulas.get(formulaRef);
        if (expression === undefined)
            argument('A formula requires a validated FormulaAgent reference, never inline tokens.');
        if (node.Op === '16')
            argument('Between does not support formulas.');
        node.Right = expression.clone();
        node.ShowCus = false;
        return;
    }
    if (value === null)
        argument('A static value is required.');
    if (options.fields !== null && options.fields !== undefined) {
        const field = fieldFor(node.Left, options.fields), kind = category(field, options.dateEnvironment, options.sourcePrimitives);
        const check = (scalar) => {
            if (kind === 'number' && (scalar.valueKind !== 'Number' || !finiteElement(scalar, options))
                || kind === 'boolean' && !['True', 'False'].includes(scalar.valueKind)
                || ['string', 'datetime'].includes(kind) && scalar.valueKind !== 'String')
                argument(`Static input for '${fieldName(field) ?? ''}' must be ${kind}; supply a typed value before storage serialization.`);
        };
        if (['9', '17'].includes(node.Op ?? '') && value.valueKind === 'Array')
            for (const item of value.enumerateArray())
                check(item);
        else if (node.Op !== '16')
            check(value);
    }
    let persisted;
    if (['9', '17'].includes(node.Op ?? '')) {
        if (value.valueKind !== 'Array')
            argument('In/NotIn require an array.');
        persisted = value.getRawText();
    }
    else if (node.Op === '16') {
        const start = value.valueKind === 'Object' ? value.tryGetProperty('start') : undefined, end = start !== undefined ? value.tryGetProperty('end') : undefined;
        if (start?.valueKind !== 'String' || end?.valueKind !== 'String')
            argument('Between requires static {start,end}.');
        persisted = start.getString() + '~' + end.getString();
    }
    else {
        if (['Array', 'Object', 'Null'].includes(value.valueKind))
            argument('A static scalar is required.');
        persisted = value.valueKind === 'True' ? 'true' : value.valueKind === 'False' ? 'false'
            : options.controlType === 'data-list' && value.valueKind !== 'String' ? value.getRawText() : value;
    }
    node.Right = options.sourcePrimitives?.SerializeDefaultRight(persisted) ?? serializeRight(persisted);
    node.ShowCus = true;
}
function update(node, set, options) {
    const allowed = ['fieldName', 'operator', 'value', 'formulaRef', 'pre'];
    if (any(set.enumerateObject(), property => !allowed.includes(property.name)))
        argument('set contains unsupported fields; use semantic fieldName/operator/value/formulaRef/pre.');
    const field = set.tryGetProperty('fieldName');
    if (field)
        node.Left = resolveLookup(field.getString(), options);
    const op = set.tryGetProperty('operator');
    if (op)
        node.Op = operator(op.getString() ?? '', options);
    const pre = set.tryGetProperty('pre');
    if (pre)
        node.Pre = pre.getString();
    const value = set.tryGetProperty('value'), reference = set.tryGetProperty('formulaRef');
    if (reference && (reference.valueKind !== 'String' || !hasText(reference.getString())))
        argument('formulaRef must be a non-empty validated reference.');
    if (['6', '7', '11', '12'].includes(node.Op ?? '')) {
        if (value || reference)
            argument('This operator does not accept a right operand.');
        node.Right = null;
        node.ShowCus = null;
    }
    else if (value || reference)
        setValue(node, value ?? null, reference?.getString() ?? null, options);
}
function matches(node, group, index, match, options) {
    return (match.Key !== null || match.Left !== null || match.Op !== null || match.Right.valueKind !== 'Undefined' || match.GroupKey !== null || match.Pre !== null || match.Index !== null)
        && !(match.Key === null && (match.Left !== null || match.Op !== null || match.Right.valueKind !== 'Undefined') && isGroup(node))
        && (match.Key === null || node.Key === match.Key) && (match.Left === null || node.Left === match.Left)
        && (match.Op === null || node.Op === operator(match.Op, options)) && (match.GroupKey === null || group === match.GroupKey)
        && (match.Index === null || index === match.Index) && (match.Pre === null || node.Pre === match.Pre)
        && (match.Right.valueKind === 'Undefined' || (options.sourcePrimitives === undefined ? nativeJsonNodeDeepEquals(serializeRight(node.Right), serializeRight(match.Right)) :
            NativeJsonDomNode.deepEquals(options.sourcePrimitives.SerializeNullableElementToNode(node.Right), options.sourcePrimitives.SerializeElementToNode(match.Right))));
}
function validateField(node, field, options) {
    const type = fieldName(field) === 'ListDataID' ? 'input_number' : effectiveType(field, options.dateEnvironment, options.sourcePrimitives), hasRight = !['6', '7', '11', '12'].includes(node.Op ?? ''), isText = scalarText.includes(type), isReference = references.includes(type);
    if (!allowedOperators(field, type).includes(node.Op))
        argument(`Operator '${node.Op ?? ''}' is incompatible with field '${fieldName(field) ?? ''}' of type '${fieldType(field) ?? ''}'.`);
    if (hasRight && node.ShowCus === true && (isText || isReference) && node.Right !== null && node.Right.valueKind !== 'String')
        argument(`Field '${fieldName(field) ?? ''}' requires a string or ID operand.`);
    if (node.ShowCus === true && ['9', '17'].includes(node.Op ?? '')) {
        const values = new NativeJsonDocument(node.Right.getString());
        try {
            for (const item of values.rootElement.enumerateArray())
                if ((isText || isReference) && item.valueKind !== 'String'
                    || numeric.includes(type) && (item.valueKind !== 'Number' || !finiteElement(item, options)))
                    argument(`Collection operands must match field type '${fieldType(field) ?? ''}'.`);
        }
        finally {
            values.dispose();
        }
    }
    if ((numeric.includes(type) || dates.includes(type) || ['boolean', 'bool', 'switch'].includes(type))
        && hasRight && node.ShowCus === true && node.Right !== null && !['9', '17', '16'].includes(node.Op ?? '')) {
        const scalar = node.Right.valueKind === 'String' ? node.Right.getString() : node.Right.getRawText();
        if (numeric.includes(type) && !finiteString(scalar, options)
            || ['boolean', 'bool', 'switch'].includes(type) && !(options.sourcePrimitives?.TryParseBoolean(scalar) ?? nativeFilterBoolean(scalar))
            || dates.includes(type) && !parseDate(scalar, options))
            argument(`Invalid operand for field '${fieldName(field) ?? ''}' of type '${fieldType(field) ?? ''}'.`);
    }
}
function parseDate(text, options) {
    if (options.sourcePrimitives !== undefined) {
        const result = options.sourcePrimitives.TryParseDateTime(text, 'InvariantCulture', 'None');
        return result.Success ? { Kind: 'Source', Value: result.Value } : null;
    }
    requireValue(options.dateEnvironment?.context, 'DependencyIncomplete', 'nativeDateContext');
    const value = parseNativeInvariantDate(text, options.dateEnvironment);
    return value === null ? null : { Kind: 'Legacy', Value: value };
}
function greaterDate(left, right, options) {
    if (left.Kind === 'Source' && right.Kind === 'Source')
        return options.sourcePrimitives.DateTimeGreaterThan(left.Value, right.Value);
    if (left.Kind === 'Legacy' && right.Kind === 'Legacy')
        return BigInt(left.Value.ticks) > BigInt(right.Value.ticks);
    throw new NativeFilterNullReferenceError();
}
function validate(nodes, fields, options) {
    const keys = new Set();
    if (nodes.length > 50)
        argument('At most 50 root conditions are supported.');
    for (const { node, group } of enumerate(nodes)) {
        const key = options.sourcePrimitives === undefined ? (node.Key === null ? null : parseNativeGuid(node.Key)) : options.sourcePrimitives.TryParseGuidCanonical(node.Key);
        if (key === null || keys.has(key))
            argument('Filter keys must be unique UUIDs.');
        keys.add(key);
        if (node.Pre !== 'and' && node.Pre !== 'or')
            argument('pre must be and/or.');
        if (isGroup(node)) {
            if (group !== null || node.Conditions.length > 50)
                argument('Only one level of groups is supported.');
            continue;
        }
        if (!hasText(node.Left))
            argument('A leaf requires a field name.');
        const op = operator(node.Op ?? '', options);
        if (node.ShowCus === false && op === '16')
            argument('Between does not support formulas.');
        if (['6', '7', '11', '12'].includes(op)) {
            if (node.Right !== null && node.Right.valueKind !== 'Null')
                argument('Operator does not accept a right operand.');
        }
        else if (node.ShowCus === false) {
            if (node.Right?.valueKind !== 'Array' || node.Right.getArrayLength() === 0)
                argument('A formula must contain tokens.');
        }
        else {
            if (node.ShowCus !== true || node.Right === null)
                argument('Static right operands require showCus=true and a value.');
            const right = node.Right;
            if (['8', '10', '14', '18'].includes(op) && right.valueKind !== 'String')
                argument('String operators require string operands.');
            if (['9', '17'].includes(op) && (right.valueKind !== 'String' || (options.sourcePrimitives === undefined ? detached(right.getString()).valueKind !== 'Array' : !(options.sourcePrimitives.ParseJsonNode(right.getString()) instanceof NativeJsonDomArray))))
                argument('In/NotIn must persist a JSON array string.');
            if (op === '16') {
                const parts = right.valueKind === 'String' ? right.getString().split('~') : [], start = parts.length === 2 ? parseDate(parts[0], options) : null, end = start ? parseDate(parts[1], options) : null;
                if (!start || !end || greaterDate(start, end, options))
                    argument('Between requires an ordered date/time interval start~end.');
            }
        }
        if (fields !== null && fields !== undefined)
            validateField(node, fieldFor(node.Left, fields), options);
    }
}
/** Original Apply runs only on detached original DTOs; all JsonElement operands retain their source tokens. */
function applyNativeFilterCore(current, plan, options, outputValidation) {
    notNull(plan, 'plan');
    notNull(plan.Unresolved, 'plan.Unresolved');
    notNull(plan.Conditions, 'plan.Conditions');
    notNull(plan.Changes, 'plan.Changes');
    if (plan.Unresolved.length)
        clarification(plan.Unresolved.map(value => value ?? '').join('; '));
    const normalized = current === null || current.valueKind === 'Null' ? { nodes: [], json: null, allocatedKeys: [] }
        : normalizeNativeFilterCurrentElement(current, options.fixedKeys, options.sourcePrimitives?.NewGuidString.bind(options.sourcePrimitives), options.nodeCodec, options.sourcePrimitives?.TryParseGuidCanonical.bind(options.sourcePrimitives));
    let nodes = normalized.json === null ? [] : (options.nodeCodec === undefined ? readNativeFilterNodesJson(normalized.json) : options.nodeCodec.ReadNodes(normalized.json))
        ?? argument('Existing filter must be an array or null.');
    const allocatedKeys = [...normalized.allocatedKeys], originalGroups = new Set(nodes.filter(node => node !== null && isGroup(node)).map(node => node.Key));
    const nextKey = () => {
        const key = options.sourcePrimitives?.NewGuidString() ?? options.fixedKeys[allocatedKeys.length];
        requireValue(typeof key === 'string', 'FixedKeysExhausted', 'fixedKeys');
        allocatedKeys.push(key);
        return key;
    };
    const build = (inputs, depth) => {
        if (inputs.length > 50)
            argument('At most 50 conditions per level are supported.');
        return inputs.map(input => {
            if (input === null)
                argument('A semantic condition cannot be null.');
            const node = { Key: nextKey(), Pre: input.Pre, Left: null, Op: null, Right: null, ShowCus: null, Conditions: null, Extra: null };
            if (input.Conditions !== null) {
                if (depth > 0 || input.Conditions.length === 0)
                    argument('Groups must contain leaves and cannot be nested.');
                if (input.FieldName !== null || input.Operator !== null || input.Value !== null || input.FormulaRef !== null)
                    argument('Semantic groups cannot also contain leaf operands.');
                node.Conditions = build(input.Conditions, depth + 1);
            }
            else {
                node.Left = resolveLookup(input.FieldName, options);
                node.Op = operator(input.Operator ?? '', options);
                setValue(node, input.Value, input.FormulaRef, options);
            }
            return node;
        });
    };
    let operation = plan.Operation, expected = options.mode === 'modify' ? 'update' : options.mode === 'auto' ? operation : options.mode;
    if (operation === 'add')
        operation = 'append';
    if (expected === 'modify')
        expected = 'update';
    if (options.mode !== 'auto' && operation !== expected && !(options.mode === 'modify' && (operation === 'move' || operation === 'updateGroup'))
        && !(operation === 'clear' && (options.mode === 'delete' || options.mode === 'replace' || options.mode === 'modify')))
        argument('mode conflicts with the requested plan operation.');
    switch (operation) {
        case 'create':
            if (nodes.length)
                clarification('Filter already exists; specify replace to overwrite it.');
            nodes = build(plan.Conditions, 0);
            break;
        case 'replace':
            nodes = build(plan.Conditions, 0);
            break;
        case 'append':
            nodes.push(...build(plan.Conditions, 0));
            break;
        case 'clear':
            nodes.length = 0;
            break;
        case 'update':
        case 'delete':
        case 'move':
        case 'updateGroup':
            if (!plan.Changes.length)
                argument('A mutation requires changes.');
            for (const change of plan.Changes) {
                if (change === null || change.Match === null)
                    argument('Each change requires a match object.');
                const match = { ...change.Match, Left: resolveLookup(change.Match.Left, options) };
                const found = [...where(enumerate(nodes), item => matches(item.node, item.group, indexOf(item.list, item.node, options), match, options))];
                if (!found.length)
                    clarification('No matching filter condition was found.');
                if (found.length > 1 && !(operation === 'delete' && change.All))
                    clarification('Multiple filter conditions match; specify a key.', found.map(item => item.node));
                for (const item of found) {
                    if (operation === 'delete') {
                        remove(item.list, item.node, options);
                        continue;
                    }
                    if (operation === 'move') {
                        let target = nodes;
                        if (change.GroupKey !== null) {
                            const groups = [...where(nodes, node => { if (node === null)
                                    throw new NativeFilterNullReferenceError(); return node.Key === change.GroupKey && isGroup(node); })];
                            if (groups.length > 1)
                                throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
                            target = groups[0]?.Conditions ?? argument('Destination group does not exist.');
                        }
                        if (isGroup(item.node) && target !== nodes)
                            argument('Groups cannot be nested.');
                        remove(item.list, item.node, options);
                        const index = change.Index ?? argument('move requires index.');
                        if (index < 0 || index > target.length)
                            argument('Move index is outside the target list.');
                        target.splice(index, 0, item.node);
                        continue;
                    }
                    const set = change.Set;
                    if (set === null || set.valueKind !== 'Object')
                        argument('update requires a set object.');
                    if (isGroup(item.node)) {
                        if (operation !== 'updateGroup')
                            argument('Use updateGroup for a condition group.');
                        for (const property of set.enumerateObject())
                            if (property.name !== 'pre')
                                argument('updateGroup changes pre; edit children by their keys.');
                        const pre = set.tryGetProperty('pre');
                        if (pre)
                            item.node.Pre = pre.getString();
                        continue;
                    }
                    if (operation === 'updateGroup')
                        argument('updateGroup requires a group target.');
                    update(item.node, set, options);
                }
                for (let i = 0; i < nodes.length;) {
                    const node = nodes[i];
                    if (node === null)
                        throw new NativeFilterNullReferenceError();
                    if (node?.Conditions?.length === 0 && originalGroups.has(node.Key))
                        nodes.splice(i, 1);
                    else
                        i++;
                }
            }
            break;
        default: argument(`Unsupported plan operation '${operation ?? ''}'.`);
    }
    validate(nodes, options.fields, options);
    const json = options.nodeCodec?.WriteNodes(nodes) ?? writeNativeFilterNodesJson(nodes);
    const validateOutput = outputValidation();
    try {
        validateOutput(json);
    }
    catch (error) {
        if (error instanceof ProtocolError)
            argument('Data Filter output failed structural Schema validation.');
        throw error;
    }
    validate(options.nodeCodec === undefined ? readNativeFilterNodesJson(json) : options.nodeCodec.ReadNodes(json), null, options);
    return { nodes, json, allocatedKeys };
}
/** Published typed-Schema boundary retained for compatibility; callers opt into raw Schema explicitly. */
export function applyNativeFilter(current, plan, options) {
    return applyNativeFilterCore(current, plan, options, () => {
        const validateSchema = compiledViewFilterValidation(options.outputSchema);
        requireValue(validateSchema, 'DependencyIncomplete', 'filterOutputSchema');
        return json => validateSchema(JSON.parse(json));
    });
}
/** Same original execution, with schema/value bytes entering the existing raw evaluator directly. */
export function applyNativeFilterRawSchema(current, plan, options) {
    return applyNativeFilterCore(current, plan, options, () => {
        const validateSchema = compiledNativeFilterValidation(options.outputSchema);
        requireValue(validateSchema, 'DependencyIncomplete', 'filterOutputSchema');
        return validateSchema;
    });
}
/** Original ValidateOutput: structural schema first, then complete DTO/semantic validation. */
export function validateNativeFilterOutputRawSchema(value, outputSchema, fields = null, dateEnvironment) {
    const validateSchema = compiledNativeFilterValidation(outputSchema);
    requireValue(validateSchema, 'DependencyIncomplete', 'filterOutputSchema');
    try {
        validateSchema(value.getRawText());
    }
    catch (error) {
        if (error instanceof ProtocolError)
            argument('Data Filter output failed structural Schema validation.');
        throw error;
    }
    validate(readNativeFilterNodesJson(value.getRawText()), fields, { mode: 'auto', controlType: 'filter', fixedKeys: [], ...(dateEnvironment === undefined ? {} : { dateEnvironment }) });
}
export function createNativeFilterMutationOutputSchema(p) {
    return p.CreateLazy(() => {
        const stream = p.GetManifestResourceStream('Akmii.AIBuilder.Engine.Resources.DataFilterSchema.json');
        if (stream === null)
            throw new NativeJsonValueError('InvalidOperationException', 'Embedded Data Filter Schema is missing.');
        try {
            const reader = p.CreateStreamReader(stream);
            try {
                return p.FromText(p.ReadToEnd(reader), { SchemaRegistry: p.NewSchemaRegistry() });
            }
            finally {
                p.DisposeReader(reader);
            }
        }
        finally {
            p.DisposeStream(stream);
        }
    });
}
/** Complete Source public/internal API over the sole full metadata DTO. Legacy wrappers retain their getter-only input and share every business body. */
export class NativeFilterMutationEngine {
    OutputSchema;
    Schemas;
    Primitives;
    Codec;
    constructor(OutputSchema, Schemas, Primitives, Codec) {
        this.OutputSchema = OutputSchema;
        this.Schemas = Schemas;
        this.Primitives = Primitives;
        this.Codec = Codec;
    }
    Context(mode = 'auto', controlType = 'filter', formulas = null, fields = null) {
        return { mode, controlType, fixedKeys: [], formulas, fields, sourcePrimitives: this.Primitives, nodeCodec: this.Codec };
    }
    Op(name) { return operator(name, this.Context()); }
    EffectiveType(field) { if (field === null)
        throw new NativeFilterNullReferenceError(); return effectiveType(field, undefined, this.Primitives); }
    AllowedOperators(field, type) { if (field === null)
        throw new NativeFilterNullReferenceError(); return allowedOperators(field, type); }
    NormalizeCurrent(value) {
        return detached(normalizeNativeFilterCurrentElement(value, [], () => this.Primitives.NewGuidString(), this.Codec, value => this.Primitives.TryParseGuidCanonical(value)).json);
    }
    Validate(nodes, fields) {
        if (nodes === null)
            throw new NativeFilterNullReferenceError();
        validate(nodes, fields, this.Context());
    }
    ValidateOutput(value, fields = null) {
        if (!this.Schemas.IsValid(this.Schemas.Evaluate(this.OutputSchema.Value, value)))
            argument('Data Filter output failed structural Schema validation.');
        this.Validate(this.Codec.ReadNodes(value.getRawText()), fields);
    }
    Apply(current, plan, mode, controlType, formulas = null, fields = null) {
        const result = applyNativeFilterCore(current, plan, this.Context(mode, controlType, formulas, fields), () => json => {
            if (!this.Schemas.IsValid(this.Schemas.Evaluate(this.OutputSchema.Value, new NativeJsonElement(json))))
                argument('Data Filter output failed structural Schema validation.');
        });
        return detached(result.json);
    }
}
