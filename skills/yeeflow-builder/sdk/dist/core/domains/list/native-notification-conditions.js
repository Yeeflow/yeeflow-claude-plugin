import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormulaWorkflowFrameJsonType } from '../workflow/formula-native-context.js';
import { serializeNativeExpressionReferenceHtml } from '../workflow/native-expression-reference-html.js';
import { inferNativeListConditionGroup } from './native-definition-validation.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence, nativeListAgentFrameFromDefinition } from './native-definition-projection.js';
import { readNativeListAgentContextFrame } from './native-context-frame.js';
import { resolveNativeDataListFormField } from './native-field-definition.js';
import { cloneNativeListReminder } from './native-notification-mutation.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const optionalString = (source, property) => {
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' ? trimBuilderWhitespace(value.getString()) : null;
};
function requiredString(source, property, path) {
    const value = optionalString(source, property);
    return value !== null && value.length > 0 ? value : argument(`${path}.${property} is required.`);
}
/** Original LastOrDefault(predicate), consuming the concrete scope list backwards. */
function lastFrame(scope, kind) {
    const frames = n(scope).Frames;
    nativeListEnumerable(frames);
    for (let index = frames.length - 1; index >= 0; index--)
        if (n(frames[index]).Kind === kind)
            return frames[index];
    return null;
}
const fieldReferenceType = { kind: 'object', name: 'System.Object', members: ['type', 'prop', 'label'].map(name => ({ name, type: { kind: 'string' } })) };
export function resolveNativeNotificationConditionFieldOperand(field, scope, primitives) {
    if (anyNativeListSequence(n(scope).Frames, frame => n(frame).Kind === 'datalist.form'))
        return field.FieldName;
    const frame = lastFrame(scope, 'workflow'), workflow = frame?.Data == null ? null : deserializeNativeJson(frame.Data.getRawText(), nativeFormulaWorkflowFrameJsonType, 'context');
    const workflowForm = anyNativeListSequence(n(scope).Frames, value => n(value).Kind === 'workflow.form');
    if (workflow?.WorkflowType === 1 && workflowForm)
        return '____customListFields_' + (field.InternalName ?? '');
    const reference = new NativeJsonElement(serializeNativeJson({ type: 'listitem', prop: field.InternalName, label: 'List field:' + (field.DisplayName ?? '') }, fieldReferenceType, 'default'));
    return serializeNativeExpressionReferenceHtml(reference, primitives);
}
function optionalLiteral(source, property, path) {
    const value = source.tryGetProperty(property);
    if (value === undefined)
        return null;
    if (value.valueKind !== 'String' || value.getString() === '')
        argument(`${path}.${property} must be a non-empty static text value.`);
    const literal = value.getString();
    if (ordinalIgnoreCaseKey(literal).includes(ordinalIgnoreCaseKey('<input')))
        argument(`${path}.${property} accepts static text only; delegate expression HTML instead.`);
    return literal;
}
function resolveOperand(condition, operand, readDefinition, scope, path, primitives) {
    const fieldProperty = operand + 'Field';
    if (condition.tryGetProperty(operand) !== undefined && condition.tryGetProperty(fieldProperty) !== undefined)
        argument(`${path}.${operand} and ${path}.${fieldProperty} cannot both be set.`);
    const reference = condition.tryGetProperty(fieldProperty);
    if (reference !== undefined) {
        if (reference.valueKind !== 'String' || isBuilderWhitespace(reference.getString() ?? ''))
            argument(`${path}.${fieldProperty} must be a non-empty field reference.`);
        const frame = lastFrame(scope, 'datalist'), data = frame?.Data == null ? null : readNativeListAgentContextFrame(frame.Data.getRawText());
        const list = data ?? nativeListAgentFrameFromDefinition(readDefinition() ?? uninitialized());
        return resolveNativeNotificationConditionFieldOperand(resolveNativeDataListFormField(list.Fields, reference.getString()), scope, primitives);
    }
    return optionalLiteral(condition, operand, path);
}
const operators = {
    general: ['isNull', 'isNotNull'], string: ['isNull', 'isNotNull', 's.=', 's.!=', 'startWith', 'endWith', 'contains', 'notContains'],
    number: ['isNull', 'isNotNull', 'n.=', 'n.!=', 'n.>', 'n.>=', 'n.<', 'n.<='], boolean: ['isNull', 'isNotNull', 'b.=', 'b.!=', 'b.isTrue', 'b.isFalse'],
    datetime: ['isNull', 'isNotNull', 'dt.=', 'dt.!=', 'dt.>', 'dt.>=', 'dt.<', 'dt.<='],
};
export function normalizeNativeNotificationConditionOperator(group, op) {
    const prefix = group === 'string' ? 's.' : group === 'number' ? 'n.' : group === 'boolean' ? 'b.' : group === 'datetime' ? 'dt.' : null;
    if (prefix === null)
        return op;
    if (['=', '==', 'equal', 'equals'].includes(op))
        return prefix + '=';
    if (['!=', '<>', 'notEqual', 'NotEqual', 'not_equal', 'ne'].includes(op))
        return prefix + '!=';
    return (group === 'number' || group === 'datetime') && ['>', '>=', '<', '<='].includes(op) ? prefix + op : op;
}
function uninitialized() { throw new NativeChildRuntimeError('AIExecutionStateException', 'Data List definition is not initialized.', 'AI_EXECUTION_INVALID_STATE'); }
/** Full original recursive CreateRows; child GUIDs are allocated before the parent's GUID.
 * readDefinition is only the actual owning List.State.Definition getter, read when the datalist frame is absent.
 */
export function createNativeNotificationConditionRows(conditions, readDefinition, scope, primitives, path = 'conditions') {
    const rows = new NativeJsonDomArray([], undefined, primitives.HashContext);
    const text = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string, undefined, primitives.HashContext);
    const elements = conditions.enumerateArray();
    for (let index = 0; index < conditions.getArrayLength(); index++) {
        const condition = elements.next().value, current = `${path}[${index}]`;
        if (condition.valueKind !== 'Object')
            argument(`${current} must be an object.`);
        const pre = optionalString(condition, 'pre') ?? 'and';
        if (pre !== 'and' && pre !== 'or')
            argument(`${current}.pre must be 'and' or 'or'.`);
        const requested = requiredString(condition, 'op', current), left = resolveOperand(condition, 'left', readDefinition, scope, current, primitives), right = resolveOperand(condition, 'right', readDefinition, scope, current, primitives);
        const configured = optionalString(condition, 'group') ?? optionalString(condition, 'type'), group = isBuilderWhitespace(configured ?? '') ? inferNativeListConditionGroup(requested) : configured;
        const op = normalizeNativeNotificationConditionOperator(group, requested);
        if (!Object.hasOwn(operators, group) || !operators[group].includes(op))
            argument(`${current}.op '${op}' is not valid for type '${group}'.`);
        const input = condition.tryGetProperty('conditions');
        let children = null;
        if (input !== undefined) {
            if (input.valueKind !== 'Array')
                argument(`${current}.conditions must be an array.`);
            if (input.getArrayLength() > 0)
                children = createNativeNotificationConditionRows(input, readDefinition, scope, primitives, current + '.conditions');
        }
        const unary = ['isNull', 'isNotNull', 'b.isTrue', 'b.isFalse'].includes(op);
        if (children !== null && left !== null)
            argument(`${current}.left cannot be set when conditions contains child conditions.`);
        if (unary && right !== null)
            argument(`${current}.right must be omitted for unary operator '${op}'.`);
        const row = new NativeJsonDomObject(undefined, undefined, primitives.HashContext);
        row.add('key', text(primitives.NewGuid()));
        row.add('pre', text(pre));
        row.add('left', text(children === null ? left ?? '' : null));
        row.add('op', text(op));
        row.add('right', text(unary ? null : right ?? ''));
        if (children !== null)
            row.add('conditions', children);
        rows.add(row);
    }
    return rows;
}
/** Entire original WithoutKeys; unknown row members are preserved, only native keys are removed. */
export function withoutNativeNotificationConditionKeys(rows) {
    const copy = rows.deepClone().asArray();
    for (const row of copy)
        if (row instanceof NativeJsonDomObject) {
            row.remove('key');
            const children = row.get('conditions');
            if (children instanceof NativeJsonDomArray)
                row.set('conditions', withoutNativeNotificationConditionKeys(children));
        }
    return copy;
}
/** Full original CloneWithConditions, retaining prior keys if the complete key-free DOM is equal. */
export function cloneNativeReminderWithConditions(notification, rows, primitives) {
    const updated = cloneNativeListReminder(notification), rules = NativeJsonDomNode.parse(notification.Rules.getRawText(), undefined, {}, primitives.HashContext)?.asObject() ?? invalid('Reminder Rules must be an object.');
    rules.get('Rules')?.asObject() ?? invalid('Reminder Rules.Rules must be an object.');
    const existing = rules.get('Conditions'), conditions = existing instanceof NativeJsonDomObject ? existing.deepClone().asObject() : new NativeJsonDomObject(undefined, undefined, primitives.HashContext);
    conditions.set('Type', NativeJsonDomValue.create(rows.count === 0 ? 1 : 2, nativeJsonDomTypes.int32, undefined, primitives.HashContext));
    const prior = existing instanceof NativeJsonDomObject ? existing.get('Data') : null;
    conditions.set('Data', rows.count === 0 ? NativeJsonDomValue.create('', nativeJsonDomTypes.string, undefined, primitives.HashContext)
        : prior instanceof NativeJsonDomArray && NativeJsonDomNode.deepEquals(withoutNativeNotificationConditionKeys(prior), withoutNativeNotificationConditionKeys(rows)) ? prior.deepClone() : rows.deepClone());
    rules.set('Conditions', conditions);
    n(updated).Rules = primitives.SerializeDefaultNodeToElement(rules);
    return n(updated);
}
export function updateNativePendingNotificationConditions(pending, notification) {
    const remaining = pending.filter(id => id !== notification.ID);
    const conditions = notification.Rules.tryGetProperty('Conditions');
    const rows = conditions?.valueKind === 'Object' ? conditions.tryGetProperty('Data') : undefined;
    function hasIncompleteRows(value) {
        const empty = (operand) => operand?.valueKind !== 'String' || isBuilderWhitespace(operand.getString() ?? '');
        return [...value.enumerateArray()].some(row => {
            const children = row.tryGetProperty('conditions');
            return (children?.valueKind === 'Array' ? hasIncompleteRows(children) : empty(row.tryGetProperty('left')))
                || (!['isNull', 'isNotNull', 'b.isTrue', 'b.isFalse'].includes(row.getProperty('op').getString() ?? '') && empty(row.tryGetProperty('right')));
        });
    }
    if (rows?.valueKind === 'Array' && hasIncompleteRows(rows))
        remaining.push(notification.ID);
    return remaining;
}
