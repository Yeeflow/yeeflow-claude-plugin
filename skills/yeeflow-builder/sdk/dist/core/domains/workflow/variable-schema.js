import { assertJson, canonicalJson, exact, object } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { compileJsonSchema, compileNativeJsonSchema } from '../../json-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
import { nativeObjectSchema } from '../../native-object-schema.js';
export const WORKFLOW_VARIABLE_SCHEMA = 'schemas/workflow/variables/schema.json';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (left, right) => canonicalJson(left ?? null) === canonicalJson(right ?? null);
const nodeText = (value) => value == null ? null : typeof value === 'string' ? value : typeof value === 'object' ? JSON.stringify(value) : String(value);
function schema(resources) {
    const document = requireFixedResource(resources, WORKFLOW_VARIABLE_SCHEMA, 'Schema');
    return nativeObjectSchema(JSON.parse(document.content));
}
/** Matches WorkflowVariableToolSchema.NormalizeForValidation, including encoded scalar/null JSON. */
export function normalizeWorkflowLookupValues(variables) {
    assertJson(variables);
    const copy = structuredClone(variables);
    if (!record(copy) || !Array.isArray(copy.listref))
        return copy;
    for (const list of copy.listref) {
        if (!record(list) || !Array.isArray(list.fields))
            continue;
        for (const field of list.fields) {
            if (!record(field) || field.type !== 'lookup' || typeof field.value !== 'string')
                continue;
            try {
                const value = JSON.parse(field.value);
                assertJson(value);
                field.value = value;
            }
            catch (error) {
                if (!(error instanceof SyntaxError))
                    throw error;
            }
        }
    }
    return copy;
}
/** Full strict Schema stage used by WorkflowVariableToolSchema.ValidateVariables. */
export function evaluateWorkflowVariableSchema(variables, resources) {
    return compileJsonSchema(schema(resources)).evaluate(normalizeWorkflowLookupValues(variables));
}
export function evaluateNativeWorkflowVariableSchema(variables, resources) {
    return compileNativeJsonSchema(schema(resources)).evaluateHierarchy(normalizeWorkflowLookupValues(variables));
}
const messages = (result) => [...new Set(getNativeSchemaLeafIssues(result))];
/** Schema draft stage only. Designer registry identities/references are checked by its calling stage. */
export function validateWorkflowVariableDraftSchema(input) {
    exact(input, ['variables', 'baseline', 'resources'], [], 'workflowVariableDraft');
    const current = object(normalizeWorkflowLookupValues(input.variables), 'variables');
    const previous = object(normalizeWorkflowLookupValues(input.baseline), 'baseline');
    const definitions = object(object(schema(input.resources), 'schema').$defs, '$defs');
    const listContract = structuredClone(definitions.listReference);
    listContract.properties.fields = { type: 'array' };
    const contracts = new Map();
    function evaluate(value, definition) {
        let contract = contracts.get(definition);
        if (!contract) {
            contract = compileNativeJsonSchema({ $defs: definitions, allOf: [definition === 'listReference' ? listContract : definitions[definition]] });
            contracts.set(definition, contract);
        }
        return contract.evaluateHierarchy(value);
    }
    const errors = [], warnings = [];
    const find = (entries, entry) => entries.find(value => record(value) && same(value.id, entry.id));
    function check(entry, original, definition, path, group, listrefId = null) {
        const strict = evaluate(entry, definition);
        if (!same(entry, original)) {
            const preserveValue = record(original) && ['basicVariable', 'listReferenceField'].includes(definition)
                && same(entry.type, original.type) && Object.hasOwn(entry, 'value') === Object.hasOwn(original, 'value') && same(entry.value, original.value);
            errors.push(...messages(preserveValue ? evaluate(entry, 'variableCore') : strict).map(issue => path + issue));
        }
        if (strict.valid)
            return;
        const metadata = ['metadata', 'mutiple-metadata'].includes(String(entry.type)) && !evaluate(entry.value ?? null, 'metadataReference').valid;
        warnings.push({ code: 'workflow_variable_existing_invalid', path: metadata ? path + '/value' : path,
            message: metadata ? "Metadata category is not configured correctly: value must contain source ('0' or 'app') and a numeric categoryId. Fix before publishing."
                : 'Existing variable configuration does not match the schema. Fix before publishing. ' + messages(strict).slice(0, 4).join('; '),
            variableGroup: group, id: nodeText(entry.id) ?? '', name: nodeText(entry.name), listrefId });
    }
    for (const group of ['basic', 'listref', 'filter', 'tempVars']) {
        const entries = current[group], originals = previous[group];
        if (!Array.isArray(entries) || !Array.isArray(originals)) {
            errors.push('/' + group + ': Variable group must be an array.');
            continue;
        }
        entries.forEach((entry, index) => {
            const path = '/' + group + '/' + index;
            if (!record(entry)) {
                errors.push(path + ': Entry must be an object.');
                return;
            }
            const original = find(originals, entry);
            check(entry, original, group === 'basic' ? 'basicVariable' : group === 'listref' ? 'listReference' : 'idReference', path, group);
            if (group !== 'listref' || !Array.isArray(entry.fields))
                return;
            const originalFields = record(original) && Array.isArray(original.fields) ? original.fields : [];
            entry.fields.forEach((field, fieldIndex) => {
                if (!record(field)) {
                    errors.push(path + '/fields/' + fieldIndex + ': Field must be an object.');
                    return;
                }
                check(field, find(originalFields, field), 'listReferenceField', path + '/fields/' + fieldIndex, group, nodeText(entry.id));
            });
        });
    }
    return { errors, warnings };
}
