/** Complete DataFilterConfigureTool table; persisted codes and semantic labels are distinct. */
export const nativeDataFilterOperatorDefinitions = Object.freeze([
    { label: 'equals', code: '0', requiresRightOperand: true },
    { label: 'lessThanOrEqual', code: '1', requiresRightOperand: true },
    { label: 'greaterThanOrEqual', code: '2', requiresRightOperand: true },
    { label: 'greaterThan', code: '3', requiresRightOperand: true },
    { label: 'lessThan', code: '4', requiresRightOperand: true },
    { label: 'notEqual', code: '5', requiresRightOperand: true },
    { label: 'empty', code: '6', requiresRightOperand: false },
    { label: 'notEmpty', code: '7', requiresRightOperand: false },
    { label: 'startsWith', code: '8', requiresRightOperand: true },
    { label: 'in', code: '9', requiresRightOperand: true },
    { label: 'contains', code: '10', requiresRightOperand: true },
    { label: 'isCurrentUser', code: '11', requiresRightOperand: false },
    { label: 'containsCurrentUser', code: '12', requiresRightOperand: false },
    { label: 'endsWith', code: '14', requiresRightOperand: true },
    { label: 'between', code: '16', requiresRightOperand: true },
    { label: 'notIn', code: '17', requiresRightOperand: true },
    { label: 'notContains', code: '18', requiresRightOperand: true },
].map(definition => Object.freeze(definition)));
const operators = new Map(nativeDataFilterOperatorDefinitions.map(definition => [definition.code, definition.requiresRightOperand]));
/** Original Ordinal HashSet.Contains, including CLR null; no trimming or label conversion. */
export function isNativeDataFilterOperator(value) {
    return value !== null && operators.has(value);
}
/** Original independent right-operand check: unknown codes and CLR null also require one. */
export function nativeDataFilterRequiresRightOperand(value) {
    return value === null || operators.get(value) !== false;
}
