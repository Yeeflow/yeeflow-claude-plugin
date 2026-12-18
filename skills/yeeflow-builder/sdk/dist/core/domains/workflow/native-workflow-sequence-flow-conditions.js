// Complete WorkflowNodeGraphJson sequence-condition operations, normalization and operator/group helpers.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { trimBuilderWhitespace, isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { lowerNativeUriInvariant } from '../../native-uri-casing.js';
function argument(message, input = false) { throw new NativeChildRuntimeError('ArgumentException', message + (input ? " (Parameter 'input')" : ''), null, input ? 'input' : null); }
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const integer = (node) => node?.getValue(nativeJsonDomTypes.int32) ?? null;
function scalar(value, primitives) {
    return n(Value.create(value, typeof value === 'string' ? nativeJsonDomTypes.string : nativeJsonDomTypes.int32, undefined, primitives.HashContext));
}
export function requiredNativeWorkflowGraphString(element, name) {
    const value = element.tryGetProperty(name);
    if (value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
        return trimBuilderWhitespace(value.getString());
    return argument(`'${name}' must be a non-empty string.`);
}
export function normalizeNativeWorkflowComparisonAlias(value, primitives) {
    const trimmed = trimBuilderWhitespace(n(value)), lowered = lowerNativeUriInvariant(trimmed, primitives.InvariantTextContext);
    switch (lowered) {
        case 'eq': return '=';
        case 'ne':
        case 'neq': return '!=';
        case 'gt': return '>';
        case 'ge':
        case 'gte': return '>=';
        case 'lt': return '<';
        case 'le':
        case 'lte': return '<=';
        default: return trimBuilderWhitespace(value);
    }
}
export function normalizeNativeWorkflowConditionOperator(group, value) {
    value = trimBuilderWhitespace(n(value));
    const allowed = {
        general: ['isNull', 'isNotNull'], string: ['s.=', 's.!=', 'startWith', 'endWith', 'contains', 'notContains'], number: ['n.=', 'n.!=', 'n.>', 'n.>=', 'n.<', 'n.<='],
        boolean: ['b.=', 'b.!=', 'b.isTrue', 'b.isFalse'], datetime: ['dt.=', 'dt.!=', 'dt.>', 'dt.>=', 'dt.<', 'dt.<='],
    };
    if ((allowed[group] ?? []).includes(value))
        return value;
    const prefix = group === 'string' ? 's.' : group === 'number' ? 'n.' : group === 'boolean' ? 'b.' : group === 'datetime' ? 'dt.' : null;
    if (prefix !== null) {
        if (value === '=' || value === '==')
            return prefix + '=';
        if (value === '!=')
            return prefix + '!=';
        if ((group === 'number' || group === 'datetime') && ['>', '>=', '<', '<='].includes(value))
            return prefix + value;
    }
    return value;
}
function conditionGroup(value) {
    switch (value) {
        case 'number': return 'number';
        case 'boolean': return 'boolean';
        case 'date':
        case 'datetime': return 'datetime';
        case 'text':
        case 'string': return 'string';
        default: return 'general';
    }
}
export function inferNativeWorkflowConditionGroup(expression) {
    if (expression instanceof Obj)
        return conditionGroup(text(expression.get('valueType')));
    for (const item of expression) {
        const value = text(item?.get('valueType') ?? null);
        if (value !== null && !isBuilderWhitespace(value))
            return conditionGroup(value);
    }
    return 'general';
}
export function validateNativeWorkflowSequenceDirectReference(reference) {
    const expressionType = text(reference.get('exprType'));
    if (!['variable', 'list_field'].includes(expressionType) || text(reference.get('type')) !== 'expr' || isBuilderWhitespace(text(reference.get('valueType')) ?? '')
        || isBuilderWhitespace(text(reference.get('id')) ?? '') || expressionType === 'list_field' && isBuilderWhitespace(text(reference.get('prop')) ?? ''))
        argument("SequenceFlow direct left references require exprType variable/list_field, valueType, id, and type 'expr'; list_field also requires prop.", true);
}
export function normalizeNativeWorkflowSequenceFlowConditions(input, existing, primitives) {
    if (input.valueKind !== 'Array')
        argument('SequenceFlow conditioninfo must be an array.', true);
    const result = new Arr([], undefined, primitives.HashContext);
    for (const condition of input.enumerateArray()) {
        if (condition.valueKind !== 'Object')
            argument('Every SequenceFlow condition must be an object.', true);
        const keyElement = condition.tryGetProperty('key'), requestedKey = keyElement?.valueKind === 'String' ? keyElement.getString() : null;
        let matched = false;
        if (requestedKey !== null && existing !== null)
            for (const row of existing)
                if (row instanceof Obj && text(row.get('key')) === requestedKey) {
                    matched = true;
                    break;
                }
        const key = matched ? requestedKey : primitives.NewGuidString(), preElement = condition.tryGetProperty('pre'), pre = preElement?.valueKind === 'String' ? preElement.getString() ?? 'and' : 'and';
        const leftElement = condition.tryGetProperty('left');
        if (leftElement === undefined)
            argument('Every SequenceFlow condition must contain left.', true);
        let left, leftFormula = null, leftReference = null;
        if (leftElement.valueKind === 'String')
            left = scalar(leftElement.getString() ?? '', primitives);
        else if (leftElement.valueKind === 'Object') {
            const leftInput = Node.parse(leftElement.getRawText(), undefined, {}, primitives.HashContext);
            if (!(leftInput instanceof Obj))
                argument('SequenceFlow condition left must be a direct reference, formula object, or legacy Workflow Expression string.', true);
            const type = integer(leftInput.get('type')), reference = type === 1 ? leftInput.get('value') : null;
            if (type === 1 && reference instanceof Obj) {
                validateNativeWorkflowSequenceDirectReference(reference);
                leftReference = reference.deepClone().asObject();
                left = new Obj([['type', scalar(1, primitives)], ['value', leftReference]], undefined, primitives.HashContext);
            }
            else {
                const formula = leftInput.get('value');
                leftFormula = formula instanceof Arr ? formula.deepClone().asArray() : new Arr([], undefined, primitives.HashContext);
                left = new Obj([['type', scalar(2, primitives)], ['value', leftFormula]], undefined, primitives.HashContext);
            }
        }
        else
            argument('SequenceFlow condition left must be a direct reference, formula object, or legacy Workflow Expression string.', true);
        const groupElement = condition.tryGetProperty('group');
        let group = groupElement?.valueKind === 'String' ? groupElement.getString() ?? '' : '';
        if (!['general', 'string', 'number', 'boolean', 'datetime'].includes(group)) {
            if (leftElement.valueKind === 'String')
                argument('SequenceFlow condition group is required when left is a Workflow Expression string.', true);
            group = inferNativeWorkflowConditionGroup(leftReference ?? n(leftFormula));
        }
        const operatorElement = condition.tryGetProperty('op');
        let rawOperator;
        if (operatorElement?.valueKind === 'String')
            rawOperator = operatorElement.getString() ?? '';
        else {
            const legacy = condition.tryGetProperty('operator');
            rawOperator = legacy?.valueKind === 'String' ? legacy.getString() ?? '' : '';
        }
        rawOperator = normalizeNativeWorkflowComparisonAlias(rawOperator, primitives);
        const nullOperator = rawOperator === 'isNull' || rawOperator === 'isNotNull';
        if (nullOperator)
            group = 'general';
        const rightElement = condition.tryGetProperty('right');
        if (rightElement === undefined)
            argument('Every SequenceFlow condition must contain right.', true);
        const parsedRight = rightElement.valueKind === 'Object' ? Node.parse(rightElement.getRawText(), undefined, {}, primitives.HashContext) : null, rightInput = parsedRight instanceof Obj ? parsedRight : null;
        const rightType = rightInput?.get('type'), type = rightType instanceof Value ? rightType.tryGetValue(nativeJsonDomTypes.int32) : null;
        const wrappedNull = type?.success === true && type.value === 0 && rightInput.containsKey('value') && rightInput.get('value') === null, nullRight = rightElement.valueKind === 'Null' || wrappedNull;
        if (!['String', 'Null'].includes(rightElement.valueKind) && rightInput === null)
            argument('SequenceFlow condition right must be null, a direct/formula object, or a Workflow Expression string.', true);
        if (nullOperator && !nullRight)
            argument("SequenceFlow isNull/isNotNull conditions must use group 'general' and right null.", true);
        if (!nullOperator && nullRight)
            argument('SequenceFlow condition right may be null only for isNull/isNotNull.', true);
        if (group === 'general' && ['=', '==', '!=', '>', '>=', '<', '<='].includes(rawOperator)) {
            const value = rightInput?.get('value');
            if (value instanceof Value) {
                const number = value.tryGetValue(nativeJsonDomTypes.double);
                let numeric = number.success;
                if (!numeric) {
                    const string = value.tryGetValue(nativeJsonDomTypes.string);
                    numeric = string.success && primitives.TryParseInvariantDecimalNumber(string.value) !== null;
                }
                if (numeric)
                    group = 'number';
            }
        }
        const op = normalizeNativeWorkflowConditionOperator(group, rawOperator);
        if (op === 's.=' || op === 's.!=') {
            const rightType = rightInput?.get('type'), read = rightType instanceof Value ? rightType.tryGetValue(nativeJsonDomTypes.int32) : null;
            if (read?.success && read.value === 0) {
                const value = rightInput.get('value'), string = value instanceof Value ? value.tryGetValue(nativeJsonDomTypes.string) : null;
                if (string?.success && typeof string.value === 'string' && string.value.length === 0)
                    argument("SequenceFlow empty/non-empty checks must use isNull/isNotNull with group 'general' and right null; do not compare a string with an empty literal.", true);
            }
        }
        let right;
        if (nullOperator)
            right = null;
        else if (rightElement.valueKind === 'String')
            right = scalar(rightElement.getString() ?? '', primitives);
        else {
            const value = n(rightInput).get('value')?.deepClone() ?? null;
            right = new Obj([['type', scalar(value instanceof Arr ? 2 : 0, primitives)], ['value', value]], undefined, primitives.HashContext);
        }
        result.add(new Obj([['key', scalar(key, primitives)], ['pre', scalar(pre, primitives)], ['left', left], ['op', scalar(op, primitives)], ['right', right], ['group', scalar(group, primitives)]], undefined, primitives.HashContext));
    }
    return result;
}
export function applyNativeWorkflowSequenceConditionOperations(operations, existing, primitives) {
    const result = existing.deepClone().asArray();
    for (const operation of operations.enumerateArray()) {
        const action = requiredNativeWorkflowGraphString(operation, 'operation'), key = action === 'add' ? null : requiredNativeWorkflowGraphString(operation, 'key'), matches = [];
        for (const row of result)
            if (row instanceof Obj && text(row.get('key')) === key)
                matches.push(row);
        if (!['add', 'update', 'remove'].includes(action))
            argument('Unknown condition operation.');
        if (action !== 'add' && matches.length !== 1)
            argument('Condition key must identify exactly one existing condition.');
        if (action === 'remove') {
            result.remove(matches[0]);
            continue;
        }
        const value = operation.getProperty('condition'), input = new NativeJsonElement(serializeNativeJson([value], { kind: 'array', element: { kind: 'json-element' } }, 'default'));
        const normalized = normalizeNativeWorkflowSequenceFlowConditions(input, null, primitives), row = n(normalized.get(0)).asObject();
        row.set('key', scalar(key ?? primitives.NewGuidString(), primitives));
        if (action === 'add')
            result.add(row.deepClone());
        else
            result.setAt(result.indexOf(matches[0]), row.deepClone());
    }
    const counts = new Map();
    for (const row of result)
        if (row instanceof Obj) {
            const key = text(row.get('key'));
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }
    for (const [key, count] of counts)
        if (key === null || isBuilderWhitespace(key) || count > 1)
            argument('SequenceFlow condition keys must be nonempty and unique.');
    return result;
}
