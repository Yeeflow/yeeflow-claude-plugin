import { NativeJsonElement } from '../../native-json-element.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeFilterNullReferenceError } from './filter-source-error.js';
import { nativeFilterJsonOptions, nativeFilterPlanJsonType } from './native-filter-json.js';
export const nativeFilterLiteralOperandsErrorMessage = 'This filter currently supports fixed literal right operands only. Expression operands and Formula delegation are disabled; request a fixed-value requirement instead of substituting a constant.';
const reject = () => { throw new NativeJsonValueError('ArgumentException', nativeFilterLiteralOperandsErrorMessage); };
function containsTokens(value) {
    if (value.valueKind === 'Array') {
        for (const child of value.enumerateArray())
            if (containsTokens(child))
                return true;
    }
    else if (value.valueKind === 'Object') {
        if (value.tryGetProperty('type')?.valueKind === 'String')
            return true;
        for (const property of value.enumerateObject())
            if (containsTokens(property.value))
                return true;
    }
    return false;
}
function validatePlanValue(value) {
    if (value.valueKind === 'Array')
        for (const item of value.enumerateArray())
            validatePlanValue(item);
    else if (value.valueKind === 'Object')
        for (const property of value.enumerateObject()) {
            if (property.name === 'formulaRef' && property.value.valueKind !== 'Null' || property.name === 'value' && containsTokens(property.value))
                reject();
            validatePlanValue(property.value);
        }
}
/** Invocation restriction follows the complete Source serialized plan, including nested mutation values. */
export function validateNativeFilterLiteralPlan(artifact) {
    if (artifact.Formulas === null)
        throw new NativeFilterNullReferenceError();
    if (artifact.Formulas.size > 0)
        reject();
    validatePlanValue(new NativeJsonElement(serializeNativeJson(artifact.Plan, nativeFilterPlanJsonType, nativeFilterJsonOptions)));
}
export function validateNativeFilterLiteralConditions(conditions) {
    for (const condition of conditions.enumerateArray()) {
        const nested = condition.tryGetProperty('conditions');
        if (nested !== undefined)
            validateNativeFilterLiteralConditions(nested);
        const right = condition.tryGetProperty('right');
        if (condition.tryGetProperty('showCus')?.valueKind === 'False' || right !== undefined && containsTokens(right))
            reject();
    }
}
