import { exact, requireValue } from '../../../contracts/values.js';
import { workflowIdentifier } from './variables.js';
const operators = {
    string: ['s.=', 's.!=', 'startWith', 'endWith', 'contains', 'notContains'],
    number: ['n.=', 'n.!=', 'n.>', 'n.>=', 'n.<', 'n.<='], boolean: ['b.=', 'b.!=', 'b.isTrue', 'b.isFalse'],
    datetime: ['dt.=', 'dt.!=', 'dt.>', 'dt.>=', 'dt.<', 'dt.<='], general: ['isNull', 'isNotNull']
};
function validDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
    if (!match)
        return false;
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1]
        && Number(match[4]) < 24 && Number(match[5]) < 60 && Number(match[6]) < 60
        && (match[7] === undefined || Number(match[8]) <= 14 && Number(match[9]) < 60 && (Number(match[8]) < 14 || Number(match[9]) === 0));
}
/** Only direct, typed basic-variable operands. No arbitrary HTML or Formula token arrays. */
export function validateWorkflowCondition(condition, variables) {
    exact(condition, ['key', 'pre', 'group', 'op', 'left', 'right'], [], 'condition');
    workflowIdentifier(condition.key, 'condition/key');
    requireValue(['and', 'or'].includes(condition.pre) && operators[condition.group]?.includes(condition.op), 'InvalidWorkflowOperator', 'condition');
    exact(condition.left, ['type', 'value'], [], 'condition/left');
    requireValue(condition.left.type === 1, 'UnmigratedWorkflowFormula', 'condition/left');
    const ref = exact(condition.left.value, ['exprType', 'valueType', 'id', 'type'], [], 'condition/left/value');
    const matches = variables.basic.filter(v => v.id === ref.id);
    requireValue(matches.length === 1 && ref.exprType === 'variable' && ref.type === 'expr' && ref.valueType === matches[0].type, 'InvalidWorkflowExpressionReference', 'condition/left');
    const type = matches[0].type;
    if (condition.group === 'general') {
        requireValue(condition.right === null, 'InvalidUnaryOperand', 'condition/right');
        return;
    }
    requireValue(type === { string: 'text', number: 'number', boolean: 'boolean', datetime: 'date' }[condition.group], 'WorkflowConditionTypeMismatch', 'condition/group');
    const right = exact(condition.right, ['type', 'value'], [], 'condition/right');
    requireValue(right.type === 0, 'UnmigratedWorkflowFormula', 'condition/right');
    requireValue(condition.group === 'number' ? typeof right.value === 'number' && Number.isFinite(right.value)
        : condition.group === 'boolean' ? typeof right.value === 'boolean'
            : typeof right.value === 'string' && right.value.length > 0, 'WorkflowConditionTypeMismatch', 'condition/right');
    if (condition.group === 'datetime')
        requireValue(typeof right.value === 'string' && validDate(right.value), 'InvalidWorkflowDate', 'condition/right');
}
