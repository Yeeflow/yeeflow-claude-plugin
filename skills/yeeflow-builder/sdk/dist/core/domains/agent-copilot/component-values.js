import { compileJsonSchema } from '../../json-schema.js';
import { akAgentListFieldValueType } from './component-value-types.js';
export { akAgentListFieldValueType } from './component-value-types.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export function validateAkAgentComponentValues(schema, settings, inputVariables, outputVariables, isEditorValue, useListFieldTypes = false) {
    const issues = [], validator = compileJsonSchema(schema);
    const formula = (value, path) => {
        if (Array.isArray(value))
            for (const item of value)
                formula(item, path);
        else if (object(value)) {
            if (value.type === 'expr' && value.exprType === 'agent_ctx') {
                if (!(typeof value.id === 'string' && typeof value.valueType === 'string' && value.ctx === 'agent_input'
                    && inputVariables.some(v => v.id === value.id && v.type === value.valueType)))
                    issues.push(`${path} formula must reference an existing current Agent input variable with matching valueType.`);
                return;
            }
            for (const item of Object.values(value))
                formula(item, path);
        }
    };
    for (const [direction, agentVariables] of [['Inputs', inputVariables], ['Outputs', outputVariables]]) {
        const variables = settings[direction];
        if (!Array.isArray(variables))
            continue;
        const byId = new Map(agentVariables.map(v => [v.id, v])), ids = new Set();
        for (const variable of variables) {
            if (!object(variable))
                continue;
            const id = variable.Id == null ? '' : String(variable.Id), path = `Settings.${direction}.${id}.Value`;
            if (ids.has(id))
                issues.push(`Settings.${direction} contains duplicate variable ID '${id}'.`);
            ids.add(id);
            if (String(variable.FillType) !== '2')
                continue;
            if (!Object.hasOwn(variable, 'Value')) {
                issues.push(`${path} is required when FillType is '2'.`);
                continue;
            }
            const value = variable.Value;
            if (isEditorValue(direction, id)) {
                formula(value, path);
                continue;
            }
            if (!validator.evaluate(value).valid) {
                issues.push(`${path} must be a variable binding (numeric type 1) or non-empty WorkflowFormulaAgent token array (numeric type 2).`);
                continue;
            }
            const wrapper = value;
            if (wrapper.type === 2) {
                formula(wrapper.value, path);
                continue;
            }
            const binding = wrapper.value, target = byId.get(String(binding.id));
            let sourceType = typeof variable.Type === 'string' ? variable.Type : null;
            sourceType = useListFieldTypes && direction === 'Inputs' ? akAgentListFieldValueType(sourceType)
                : sourceType === null ? null : { input: 'text', input_number: 'number', datepicker: 'date', switch: 'boolean', 'file-upload': 'file' }[sourceType] ?? sourceType;
            if (!target || binding.valueType !== target.type || sourceType !== target.type)
                issues.push(`${path} must reference an existing current Agent ${direction} variable with matching Type and valueType.`);
        }
    }
    return issues;
}
