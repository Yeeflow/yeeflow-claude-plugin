// Complete WorkflowVariableDraftValidation.Validate/Check/Evaluate/AddErrors/Find; actual schema and normalization owners are reused.
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { allowNativeObjectSchemaAdditionalProperties } from '../../native-object-schema-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaLeafIssues } from '../../json-schema-diagnostics.js';
import { normalizeNativeWorkflowVariablesForValidation } from '../workflow/native-workflow-variable-operations.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
function find(entries, entry) { for (const original of entries)
    if (original instanceof Obj && Node.deepEquals(original.get('id'), entry.get('id')))
        return original; return null; }
export function validateNativeWorkflowVariableDraft(candidate, baseline, schemaJson, primitives) {
    const hash = primitives.JsonDomHashContext, schema = n(Node.parse(schemaJson, undefined, {}, hash)).asObject();
    allowNativeObjectSchemaAdditionalProperties(schema);
    const definitions = n(schema.get('$defs')).asObject(), listSchema = n(definitions.get('listReference')).deepClone().asObject();
    n(listSchema.get('properties')).set('fields', new Obj([['type', Value.create('array', nativeJsonDomTypes.string, undefined, hash)]], undefined, hash));
    const contracts = new Map(), current = normalizeNativeWorkflowVariablesForValidation(candidate, primitives), previous = normalizeNativeWorkflowVariablesForValidation(baseline, primitives), errors = [], warnings = [];
    const evaluate = (value, contract) => {
        let compiled = contracts.get(contract);
        if (compiled === undefined) {
            compiled = compileNativeJsonSchemaRaw(new Obj([['$defs', definitions.deepClone()], ['allOf', new Arr([contract.deepClone()], undefined, hash)]], undefined, hash).toJsonString());
            contracts.set(contract, compiled);
        }
        return compiled.evaluateHierarchyText(primitives.SerializeDefaultNodeToElement(value).getRawText());
    };
    const addErrors = (result, path) => { for (const issue of new Set(getNativeSchemaLeafIssues(result)))
        errors.push(path + issue); };
    const check = (entry, original, definition, path, group, listrefId = null, overrideSchema = null) => {
        const contract = overrideSchema ?? n(definitions.get(definition)).asObject(), strict = evaluate(entry, contract);
        if (!Node.deepEquals(entry, original)) {
            const preserveValue = original !== null && (definition === 'basicVariable' || definition === 'listReferenceField') && Node.deepEquals(entry.get('type'), original.get('type'))
                && entry.containsKey('value') === original.containsKey('value') && Node.deepEquals(entry.get('value'), original.get('value'));
            addErrors(preserveValue ? evaluate(entry, n(definitions.get('variableCore')).asObject()) : strict, path);
        }
        if (strict.valid)
            return;
        const type = entry.get('type')?.toString(), metadata = (type === 'metadata' || type === 'mutiple-metadata') && !evaluate(entry.get('value'), n(definitions.get('metadataReference')).asObject()).valid;
        const message = metadata ? "Metadata category is not configured correctly: value must contain source ('0' or 'app') and a numeric categoryId. Fix before publishing."
            : 'Existing variable configuration does not match the schema. Fix before publishing. ' + [...new Set(getNativeSchemaLeafIssues(strict))].slice(0, 4).join('; ');
        warnings.push({ Code: 'workflow_variable_existing_invalid', Message: message, Path: metadata ? path + '/value' : path, VariableGroup: group, Id: entry.get('id')?.toString() ?? '', Name: entry.get('name')?.toString() ?? null, ListrefId: listrefId });
    };
    for (const group of ['basic', 'listref', 'filter', 'tempVars']) {
        const entries = current.get(group);
        if (!(entries instanceof Arr)) {
            errors.push('/' + group + ': Variable group must be an array.');
            continue;
        }
        const originals = previous.get(group);
        if (!(originals instanceof Arr)) {
            errors.push('/' + group + ': Variable group must be an array.');
            continue;
        }
        for (let index = 0; index < entries.count; index++) {
            const entry = entries.get(index);
            if (!(entry instanceof Obj)) {
                errors.push(`/${group}/${primitives.FormatInt32CurrentCulture(index)}: Entry must be an object.`);
                continue;
            }
            const original = find(originals, entry), path = '/' + group + '/' + primitives.FormatInt32CurrentCulture(index);
            if (group !== 'listref') {
                check(entry, original, group === 'basic' ? 'basicVariable' : 'idReference', path, group);
                continue;
            }
            check(entry, original, 'listReference', path, group, null, listSchema);
            const fields = entry.get('fields');
            if (!(fields instanceof Arr))
                continue;
            const old = original?.get('fields'), originalFields = old instanceof Arr ? old : new Arr([], undefined, hash);
            for (let fieldIndex = 0; fieldIndex < fields.count; fieldIndex++) {
                const field = fields.get(fieldIndex);
                if (!(field instanceof Obj)) {
                    errors.push(path + '/fields/' + primitives.FormatInt32CurrentCulture(fieldIndex) + ': Field must be an object.');
                    continue;
                }
                check(field, find(originalFields, field), 'listReferenceField', path + '/fields/' + primitives.FormatInt32CurrentCulture(fieldIndex), group, n(entry.get('id')).getValue(nativeJsonDomTypes.string));
            }
        }
    }
    return { Errors: errors, Warnings: warnings };
}
