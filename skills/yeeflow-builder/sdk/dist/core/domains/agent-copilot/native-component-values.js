import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { akAgentListFieldValueType, normalizeAkAgentValueType } from './component-value-types.js';
import { nativeAkAgentElementText, nativeAkAgentElementInt32, nativeAkAgentNullReference } from './native-validation-json.js';
/** Complete original Value contract. Schema evaluation suspends at the exact original call; no default approval exists. */
export function* validateCompleteNativeAkAgentComponentValues(settings, inputVariables, outputVariables, isEditorValue, useListFieldTypes = false) {
    const issues = [];
    function formula(value, path) {
        if (value.valueKind === 'Array')
            for (const item of value.enumerateArray())
                formula(item, path);
        else if (value.valueKind === 'Object') {
            const type = value.tryGetProperty('type');
            let expressionType;
            if (type?.valueKind === 'String' && type.getString() === 'expr' && (expressionType = value.tryGetProperty('exprType'))?.valueKind === 'String' && expressionType.getString() === 'agent_ctx') {
                const id = value.tryGetProperty('id');
                let valueType, context;
                const valid = id?.valueKind === 'String' && (valueType = value.tryGetProperty('valueType'))?.valueKind === 'String'
                    && (context = value.tryGetProperty('ctx'))?.valueKind === 'String' && context.getString() === 'agent_input'
                    && inputVariables.some(variable => { if (variable === null)
                        nativeAkAgentNullReference(); return variable.Id === id.getString() && variable.Type === valueType.getString(); });
                if (!valid)
                    issues.push(`${path} formula must reference an existing current Agent input variable with matching valueType.`);
                return;
            }
            for (const property of value.enumerateObject())
                formula(property.value, path);
        }
    }
    for (const [direction, agentVariables] of [['Inputs', inputVariables], ['Outputs', outputVariables]]) {
        const variables = settings.tryGetProperty(direction);
        if (variables?.valueKind !== 'Array')
            continue;
        const byId = new Map(), ids = new Set();
        for (const variable of agentVariables) {
            if (variable === null)
                nativeAkAgentNullReference();
            if (variable.Id === null)
                throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
            if (byId.has(variable.Id))
                throw new NativeJsonValueError('ArgumentException', `An item with the same key has already been added. Key: ${variable.Id}`);
            byId.set(variable.Id, variable);
        }
        for (const variable of variables.enumerateArray()) {
            if (variable.valueKind !== 'Object')
                continue;
            const id = nativeAkAgentElementText(variable.tryGetProperty('Id')), path = `Settings.${direction}.${id}.Value`;
            if (ids.has(id))
                issues.push(`Settings.${direction} contains duplicate variable ID '${id}'.`);
            ids.add(id);
            const fillType = variable.tryGetProperty('FillType');
            if (fillType === undefined || nativeAkAgentElementText(fillType) !== '2')
                continue;
            const value = variable.tryGetProperty('Value');
            if (value === undefined) {
                issues.push(`${path} is required when FillType is '2'.`);
                continue;
            }
            if (isEditorValue(direction, id)) {
                formula(value, path);
                continue;
            }
            if (!(yield { kind: 'EvaluateVariableValue', value })) {
                issues.push(`${path} must be a variable binding (numeric type 1) or non-empty WorkflowFormulaAgent token array (numeric type 2).`);
                continue;
            }
            if (nativeAkAgentElementInt32(value.getProperty('type')) === 2) {
                formula(value.getProperty('value'), path);
                continue;
            }
            const binding = value.getProperty('value'), targetId = binding.getProperty('id').getString();
            let sourceType = variable.tryGetProperty('Type')?.getString() ?? null;
            sourceType = useListFieldTypes && direction === 'Inputs' ? akAgentListFieldValueType(sourceType) : normalizeAkAgentValueType(sourceType);
            if (targetId === null)
                throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
            const target = byId.get(targetId);
            if (!target || binding.getProperty('valueType').getString() !== target.Type || sourceType !== target.Type)
                issues.push(`${path} must reference an existing current Agent ${direction} variable with matching Type and valueType.`);
        }
    }
    return issues;
}
