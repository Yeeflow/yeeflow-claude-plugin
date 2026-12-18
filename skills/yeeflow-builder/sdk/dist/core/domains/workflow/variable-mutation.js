import { assertJson, object } from '../../../contracts/values.js';
import { evaluateNativeWorkflowVariableSchema } from './variable-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const categories = ['basic', 'listref', 'filter', 'tempVars'];
const reject = (code, message, details) => ({ accepted: false, code, message, ...(details ? { details } : {}) });
function registry(value) {
    assertJson(value);
    const copy = structuredClone(object(value, 'variables'));
    copy.tempVars ??= [];
    serializeNativeValues(copy);
    return copy;
}
/** Typed native variable state omits a nullable value after durable hydration. */
function serializeNativeValues(value) {
    const entries = Array.isArray(value.basic) ? value.basic.filter(record) : [];
    if (Array.isArray(value.listref))
        for (const list of value.listref.filter(record))
            if (Array.isArray(list.fields))
                entries.push(...list.fields.filter(record));
    for (const entry of entries)
        if (entry.value === null)
            delete entry.value;
}
function duplicate(value) {
    function unique(entries, property) {
        const seen = new Set();
        for (const entry of entries) {
            const id = String(entry.id);
            if (seen.has(id))
                return `Workflow variable registry contains duplicate ${property} '${id}'.`;
            seen.add(id);
        }
    }
    for (const category of categories) {
        const error = unique(value[category], `id in ${category}`);
        if (error)
            return error;
    }
    for (const list of value.listref) {
        const error = unique(list.fields, `field id in listref '${list.id}'`);
        if (error)
            return error;
    }
}
/** WorkflowUpsertVariableTool's Schema then ParseVariables stages; listref dependency planning is a separate stage. */
export function upsertWorkflowVariable(variables, category, variable, resources) {
    const normalized = category.trim();
    if (!categories.includes(normalized))
        return reject('workflow_variable_category_invalid', 'Variable category must be basic, listref, filter, or tempVars.');
    if (!record(variable) || typeof variable.id !== 'string' || !variable.id.trim())
        return reject('workflow_variable_invalid', 'The complete variable entry must contain a non-empty immutable ID.');
    const updated = registry(variables), entries = updated[normalized], index = entries.findIndex(entry => record(entry) && entry.id === variable.id);
    if (index < 0)
        entries.push(structuredClone(variable));
    else
        entries[index] = structuredClone(variable);
    const result = evaluateNativeWorkflowVariableSchema(updated, resources);
    if (!result.valid)
        return reject('workflow_variable_invalid', 'The updated Workflow variable registry does not match the authoritative Schema.', { issues: [...new Set(getNativeSchemaLeafIssues(result))].slice(0, 20) });
    const error = duplicate(updated);
    if (error)
        return reject('workflow_variable_invalid', error);
    serializeNativeValues(updated);
    return { accepted: true, variables: updated, content: { upserted: true, category: normalized, id: variable.id, created: index < 0 } };
}
/** Matches the native Forms/nodes reference search, including all four expression prefixes and listref-owned fields. */
export function deleteWorkflowVariable(variables, category, id, forms, nodes) {
    const normalized = category.trim();
    if (!categories.includes(normalized))
        return reject('workflow_variable_category_invalid', 'Variable category must be basic, listref, filter, or tempVars.');
    const updated = registry(variables), entries = updated[normalized];
    // Exact opaque identity takes precedence. Trimmed lookup remains compatible with older callers.
    const normalizedId = entries.some(entry => entry.id === id) ? id : id.trim(), index = entries.findIndex(entry => entry.id === normalizedId);
    if (index < 0)
        return reject('workflow_variable_not_found', `Workflow variable '${normalizedId}' was not found in '${normalized}'.`, { category: normalized, id: normalizedId });
    const values = new Set([normalizedId]);
    if (normalized === 'listref' && Array.isArray(entries[index].fields))
        for (const field of entries[index].fields)
            if (typeof field.id === 'string' && field.id.trim())
                values.add(field.id);
    for (const owned of [...values])
        for (const prefix of ['__variables_', '__list_', '__filter_', '__temp_'])
            values.add(prefix + owned);
    const references = [];
    function visit(value, path) {
        if (references.length >= 20)
            return;
        if (Array.isArray(value))
            value.forEach((child, i) => visit(child, `${path}[${i}]`));
        else if (record(value))
            for (const [key, child] of Object.entries(value))
                visit(child, `${path}.${key}`);
        else if (typeof value === 'string' && values.has(value))
            references.push(path);
    }
    visit(forms, '$.definitionJson.pageurls');
    visit(nodes, '$.definitionJson.childshapes');
    if (references.length)
        return reject('workflow_variable_in_use', `Workflow variable '${normalizedId}' is still referenced and cannot be deleted.`, { category: normalized, id: normalizedId, references });
    entries.splice(index, 1);
    const error = duplicate(updated);
    if (error)
        return reject('workflow_variable_invalid', error);
    return { accepted: true, variables: updated, content: { deleted: true, category: normalized, id: normalizedId } };
}
