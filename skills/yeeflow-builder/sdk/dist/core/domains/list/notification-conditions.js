import { assertJson, exact, object, requireValue, text } from '../../../contracts/values.js';
import { serializeWorkflowExpressionReference } from '../workflow/expression-html.js';
import { trimBuilderWhitespace as trim } from '../../../contracts/text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const optional = (value, name) => typeof value[name] === 'string' ? trim(value[name]) : undefined;
const operators = {
    general: ['isNull', 'isNotNull'], string: ['s.=', 's.!=', 'startWith', 'endWith', 'contains', 'notContains'],
    number: ['n.=', 'n.!=', 'n.>', 'n.>=', 'n.<', 'n.<='], boolean: ['b.=', 'b.!=', 'b.isTrue', 'b.isFalse'],
    datetime: ['dt.=', 'dt.!=', 'dt.>', 'dt.>=', 'dt.<', 'dt.<='],
};
export function inferNotificationConditionGroup(op) {
    return ['isNull', 'isNotNull'].includes(op) ? 'general' : op.startsWith('s.') || operators.string.includes(op) ? 'string'
        : op.startsWith('n.') ? 'number' : op.startsWith('b.') ? 'boolean' : op.startsWith('dt.') ? 'datetime' : '';
}
function normalizeOperator(group, op) {
    const prefix = { string: 's.', number: 'n.', boolean: 'b.', datetime: 'dt.' }[group];
    if (!prefix)
        return op;
    if (['=', '==', 'equal', 'equals'].includes(op))
        return prefix + '=';
    if (['!=', '<>', 'notEqual', 'NotEqual', 'not_equal', 'ne'].includes(op))
        return prefix + '!=';
    return ['number', 'datetime'].includes(group) && ['>', '>=', '<', '<='].includes(op) ? prefix + op : op;
}
class ConditionError extends Error {
    code;
    constructor(message, code = 'invalid_condition') {
        super(message);
        this.code = code;
    }
}
function operand(condition, name, context, path) {
    const fieldName = name + 'Field';
    if (Object.hasOwn(condition, name) && Object.hasOwn(condition, fieldName))
        throw new ConditionError(`${path}.${name} and ${path}.${fieldName} cannot both be set.`);
    if (Object.hasOwn(condition, fieldName)) {
        const reference = condition[fieldName];
        if (typeof reference !== 'string' || !trim(reference))
            throw new ConditionError(`${path}.${fieldName} must be a non-empty field reference.`);
        const fieldReference = trim(reference);
        const fields = context.fields.filter(record).filter(field => ['DisplayName', 'InternalName', 'FieldName', 'FieldID'].some(key => field[key] === fieldReference));
        if (fields.length !== 1)
            throw new ConditionError(fields.length
                ? `Data List field reference '${reference}' is ambiguous; use InternalName or FieldName.`
                : `Data List field '${reference}' was not found in the trusted datalist Context Frame.`, 'field_reference_invalid');
        const field = fields[0];
        if (context.frames.some(frame => frame.kind === 'datalist.form'))
            return String(field.FieldName);
        let workflow;
        for (const frame of context.frames)
            if (frame.kind === 'workflow')
                workflow = frame;
        if (record(workflow?.data) && workflow.data.WorkflowType === 1 && context.frames.some(frame => frame.kind === 'workflow.form'))
            return '____customListFields_' + field.InternalName;
        return serializeWorkflowExpressionReference({ type: 'listitem', prop: field.InternalName, label: 'List field:' + field.DisplayName });
    }
    if (!Object.hasOwn(condition, name))
        return undefined;
    const literal = condition[name];
    if (typeof literal !== 'string' || literal.length === 0)
        throw new ConditionError(`${path}.${name} must be a non-empty static text value.`);
    if (/<input/i.test(literal))
        throw new ConditionError(`${path}.${name} accepts static text only; delegate expression HTML instead.`);
    return literal;
}
/** AddConditionTool.CreateRows. GUIDs are allocated by the caller; nested rows consume their keys before their parent. */
export function createListNotificationConditions(input, context, generatedKeys) {
    assertJson(input);
    assertJson(context);
    assertJson(generatedKeys);
    requireValue(Array.isArray(input), 'NotificationConditionsRequired', 'conditions');
    let keyIndex = 0;
    function create(conditions, path) {
        return conditions.map((condition, index) => {
            const current = `${path}[${index}]`;
            if (!record(condition))
                throw new ConditionError(`${current} must be an object.`);
            const pre = optional(condition, 'pre') ?? 'and';
            if (!['and', 'or'].includes(pre))
                throw new ConditionError(`${current}.pre must be 'and' or 'or'.`);
            const requestedOp = optional(condition, 'op');
            if (!requestedOp)
                throw new ConditionError(`${current}.op is required.`);
            const left = operand(condition, 'left', context, current), right = operand(condition, 'right', context, current);
            const configuredGroup = optional(condition, 'group') ?? optional(condition, 'type');
            const group = configuredGroup ? configuredGroup : inferNotificationConditionGroup(requestedOp), op = normalizeOperator(group, requestedOp);
            if (!(['isNull', 'isNotNull'].includes(op) && Object.hasOwn(operators, group) || operators[group]?.includes(op)))
                throw new ConditionError(`${current}.op '${op}' is not valid for type '${group}'.`);
            let children;
            if (Object.hasOwn(condition, 'conditions')) {
                if (!Array.isArray(condition.conditions))
                    throw new ConditionError(`${current}.conditions must be an array.`);
                if (condition.conditions.length > 0)
                    children = create(condition.conditions, current + '.conditions');
            }
            const unary = ['isNull', 'isNotNull', 'b.isTrue', 'b.isFalse'].includes(op);
            if (children && left !== undefined)
                throw new ConditionError(`${current}.left cannot be set when conditions contains child conditions.`);
            if (unary && right !== undefined)
                throw new ConditionError(`${current}.right must be omitted for unary operator '${op}'.`);
            const key = generatedKeys[keyIndex++];
            requireValue(typeof key === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key), 'NotificationConditionKeyMissing', current + '.key');
            return { key, pre, left: children ? null : left ?? '', op, right: unary ? null : right ?? '', ...(children ? { conditions: children } : {}) };
        });
    }
    try {
        return { accepted: true, rows: create(input, 'conditions') };
    }
    catch (error) {
        if (error instanceof ConditionError)
            return { accepted: false, code: error.code, message: error.message };
        throw error;
    }
}
function withoutKeys(input) {
    if (!Array.isArray(input))
        return input;
    return input.map(value => {
        if (!record(value))
            return value;
        const { key: _key, ...row } = value;
        if (Array.isArray(row.conditions))
            row.conditions = withoutKeys(row.conditions);
        return row;
    });
}
function jsonEqual(left, right) {
    if (Array.isArray(left) && Array.isArray(right))
        return left.length === right.length && left.every((value, index) => jsonEqual(value, right[index]));
    if (record(left) && record(right))
        return Object.keys(left).length === Object.keys(right).length && Object.keys(left).every(key => Object.hasOwn(right, key) && jsonEqual(left[key], right[key]));
    return left === right;
}
/** CloneWithConditions preserves existing keys when replacing equivalent rows, including nested rows. */
export function replaceListNotificationConditions(value, rows) {
    const rules = structuredClone(object(value, 'rules'));
    object(rules.Rules, 'rules/Rules');
    const conditions = record(rules.Conditions) ? structuredClone(rules.Conditions) : {};
    conditions.Type = rows.length === 0 ? 1 : 2;
    conditions.Data = rows.length === 0 ? '' : Array.isArray(conditions.Data) && jsonEqual(withoutKeys(conditions.Data), withoutKeys(rows))
        ? conditions.Data : structuredClone(rows);
    rules.Conditions = conditions;
    return rules;
}
function conditionFieldGroup(field) {
    if (field.Type === 'datepicker' || field.FieldType === 'Datetime')
        return 'datetime';
    if (field.Type === 'switch' || field.FieldType === 'Bit')
        return 'boolean';
    if (field.Type === 'input_number' || ['Decimal', 'Int', 'Float'].includes(field.FieldType))
        return 'number';
    return 'string';
}
/** Convert the public field-ID contract to the same condition rows as Builder's add_condition. */
export function compileNotificationConditions(conditions, fields) {
    const keys = [], seen = new Set();
    const resolve = (id, group) => {
        const matches = fields.filter(field => field.FieldID === id);
        requireValue(matches.length === 1, 'BundleConditionFieldUnresolved', 'fieldId');
        const field = matches[0];
        requireValue(group === 'general' || conditionFieldGroup(field) === group, 'BundleConditionTypeMismatch', 'operator');
        return field.FieldID;
    };
    function convert(items) {
        requireValue(Array.isArray(items), 'InvalidNotificationConditions', 'conditions');
        return items.map(item => {
            exact(item, ['key', 'operator'], ['pre', 'fieldId', 'rightFieldId', 'value', 'conditions'], 'condition');
            const key = text(item.key, 'condition.key').toLowerCase(), op = text(item.operator, 'condition.operator');
            requireValue(!seen.has(key) && key !== '00000000-0000-0000-0000-000000000000', 'InvalidConditionIdentity', 'key');
            seen.add(key);
            const group = inferNotificationConditionGroup(op);
            const input = { op, pre: item.pre === undefined ? 'and' : item.pre };
            requireValue(input.pre === 'and' || input.pre === 'or', 'InvalidNotificationConditions', 'pre');
            if (item.conditions !== undefined) {
                requireValue(Array.isArray(item.conditions) && item.conditions.length > 0 && item.fieldId === undefined, 'InvalidNotificationConditions', 'conditions');
                input.conditions = convert(item.conditions);
            }
            else
                input.leftField = resolve(item.fieldId, group);
            if (item.rightFieldId !== undefined)
                input.rightField = resolve(item.rightFieldId, group);
            if (item.value !== undefined) {
                input.right = text(item.value, 'condition.value');
                if (group === 'number')
                    requireValue(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(item.value)
                        && Number.isFinite(Number(item.value)), 'BundleConditionTypeMismatch', 'value');
            }
            requireValue(item.conditions !== undefined || input.right !== undefined || input.rightField !== undefined
                || ['isNull', 'isNotNull', 'b.isTrue', 'b.isFalse'].includes(op), 'InvalidNotificationConditions', 'right');
            keys.push(item.key);
            return input;
        });
    }
    const input = convert(conditions);
    const result = createListNotificationConditions(input, { fields: fields, frames: [] }, keys);
    requireValue(result.accepted, 'InvalidNotificationConditions', result.accepted ? '' : result.message);
    return result.rows;
}
/** Resolve existing field tokens only through the trusted list context. */
export function decodeNotificationConditions(rows, fields) {
    const tokens = new Map(fields.map(field => [serializeWorkflowExpressionReference({
            type: 'listitem', prop: field.InternalName, label: 'List field:' + field.DisplayName
        }), field.FieldID]));
    function read(values) {
        requireValue(Array.isArray(values), 'InvalidNotificationConditions', 'conditions');
        return values.map(value => {
            const row = exact(value, ['key', 'pre', 'left', 'op', 'right'], ['conditions'], 'condition');
            const result = { key: text(row.key, 'key'), operator: text(row.op, 'op'), pre: row.pre };
            if (row.conditions !== undefined)
                result.conditions = read(row.conditions);
            else {
                const id = tokens.get(text(row.left, 'left'));
                requireValue(id, 'BundleConditionFieldUnresolved', 'left');
                result.fieldId = id;
            }
            if (row.right !== null && row.right !== '') {
                const right = text(row.right, 'right'), id = tokens.get(right);
                if (id)
                    result.rightFieldId = id;
                else
                    result.value = right;
            }
            return result;
        });
    }
    return read(rows);
}
