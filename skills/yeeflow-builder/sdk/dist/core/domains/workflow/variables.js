import { assertJson, requireValue, text } from '../../../contracts/values.js';
import { evaluateNativeWorkflowVariableSchema } from './variable-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
export const WORKFLOW_SCALAR_TYPES = ['text', 'number', 'boolean', 'date', 'user', 'img', 'file', 'location', 'groupselect', 'costcenter', 'signature'];
export function workflowIdentifier(value, path) {
    const id = text(value, path);
    requireValue(id.length <= 100 && /\S/.test(id), 'InvalidWorkflowIdentifier', path);
    return id;
}
function unique(values, path) {
    const ids = new Set();
    for (const value of values) {
        const id = workflowIdentifier(value.id, path);
        requireValue(!ids.has(id), 'DuplicateWorkflowVariable', path);
        ids.add(id);
    }
}
export function validateWorkflowVariableRegistryIdentities(value) {
    unique(value.basic, 'basic');
    unique(value.listref, 'listref');
    unique(value.filter, 'filter');
    unique(value.tempVars, 'tempVars');
    for (const list of value.listref)
        unique(list.fields, 'listref/' + list.id + '/fields');
}
/** Full authoritative Schema plus registry references. The Catalog resource is supplied by the caller. */
export function validateWorkflowVariables(value, _preserveExtensions = false, resources) {
    requireValue(resources, 'MissingWorkflowVariableSchema', 'resources');
    assertJson(value);
    const result = evaluateNativeWorkflowVariableSchema(value, resources);
    requireValue(result.valid, 'workflow_variable_invalid', [...new Set(getNativeSchemaLeafIssues(result))].slice(0, 20).join('; '));
    validateWorkflowVariableRegistryIdentities(value);
    const lists = new Set(value.listref.map(list => list.id));
    for (const variable of value.basic)
        if (['dict', 'list'].includes(variable.type))
            requireValue(lists.has(String(variable.value)), 'DanglingListReference', variable.id);
    for (const list of value.listref) {
        requireValue(value.basic.some(variable => ['dict', 'list'].includes(variable.type) && variable.value === list.id), 'UnreferencedListDefinition', list.id);
    }
}
