import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { assertJson, deepFreeze, exact, requireValue } from '../../../contracts/values.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
import { WORKFLOW_VARIABLE_SCHEMA } from './variable-schema.js';
import { validateWorkflowVariableRegistryIdentities } from './variables.js';
export function initializeWorkflowDefinition(input, resources) {
    exact(input, ['workflow', 'variables'], [], 'input');
    const { workflow, variables } = input;
    exact(workflow, ['key', 'name', 'description', 'workflowType'], [], 'workflow');
    assertJson(variables);
    const length = (value) => typeof value === 'string' ? [...value].length : -1;
    requireValue(typeof workflow.key === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(workflow.key), 'workflow_initialization_invalid', 'workflow.key');
    requireValue(length(workflow.name) >= 1 && length(workflow.name) <= 200, 'workflow_initialization_invalid', 'workflow.name');
    requireValue(length(workflow.description) >= 0 && length(workflow.description) <= 2000, 'workflow_initialization_invalid', 'workflow.description');
    requireValue([1, 2, 3].includes(workflow.workflowType), 'workflow_initialization_invalid', 'workflow.workflowType');
    const schema = requireFixedResource(resources, WORKFLOW_VARIABLE_SCHEMA, 'Schema');
    const validation = compileNativeJsonSchema(JSON.parse(schema.content)).evaluateHierarchy(variables);
    requireValue(validation.valid, 'workflow_initialization_invalid', [...new Set(getNativeSchemaLeafIssues(validation))].slice(0, 20).join('; '));
    validateWorkflowVariableRegistryIdentities(variables);
    return deepFreeze({ key: workflow.key, Name: workflow.name, Description: workflow.description,
        definitionJson: { variables: structuredClone(variables), pageurls: [], childshapes: [], workflowType: workflow.workflowType, graphver: 2 } });
}
