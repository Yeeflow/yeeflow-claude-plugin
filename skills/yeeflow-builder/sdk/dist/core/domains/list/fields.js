export { nextFieldIndex } from '../../field-index.js';
import { ListFieldFormulaError } from '../../../contracts/fields.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { candidate } from '../../candidate.js';
import { requireFixedResource, requireFixedResources } from '../../../contracts/fixed-resources.js';
import { DOCUMENT_BUILTIN_NAMES, DOCUMENT_SAMPLE_PATH } from '../../../contracts/document-library.js';
import { configureDataListFields, DATA_LIST_FIELD_METADATA } from './field-configure.js';
import { WorkflowFormulaValidator } from '../workflow/formula-validation.js';
export function hasCalculatedFieldFormula(intent) {
    const rules = intent.rules;
    if (!rules || typeof rules !== 'object' || Array.isArray(rules))
        return false;
    const result = rules.calculated_result;
    const type = result && typeof result === 'object' && !Array.isArray(result) ? result.type : result;
    return Array.isArray(rules.calculated) && rules.calculated.length > 0
        && ['input', 'text', 'textarea', 'number', 'currency', 'datetime', 'boolean'].some(value => value === type);
}
export function validateCalculatedFieldFormulas(formulas, all, resources) {
    if (!formulas.length)
        return;
    const schema = (path) => requireFixedResource(resources, path, 'Schema');
    const functionSchemas = resources.filter(resource => /^schemas\/workflow\/function\/[^/]+\/schema\.json$/.test(resource.relativePath));
    const validator = new WorkflowFormulaValidator({
        resultSchema: schema('agents/workflow-agent/formula-agent/schemas/result.schema.json'),
        catalog: schema('schemas/workflow/formula/schema.json'),
        functionIndex: schema('schemas/workflow/function/index.json'),
        functionSchemas,
    });
    const loadedFunctions = functionSchemas.map(resource => resource.relativePath.split('/')[3]);
    for (const { fieldId, internalName, expression } of formulas) {
        const fields = all.filter(value => object(value, 'field').FieldID !== fieldId);
        const issues = validator.validate(expression, [{ kind: 'datalist', data: { fields } }], { loadedFunctions, intent: '' });
        const issue = issues[0];
        if (issue)
            throw new ListFieldFormulaError('ListFieldFormulaInvalid', internalName, issue.code, issue.path);
    }
}
/** Existing names/identities are observations, never replacement Upserts or newly saved mappings. */
export function selectFieldAdditions(definitions, intents) {
    const additions = [], skipped = [];
    for (const intent of intents) {
        const matches = definitions.filter(value => {
            const f = object(value, 'field');
            return f.FieldID === intent.fieldId
                || String(f.DisplayName).toLowerCase() === intent.displayName.toLowerCase() || String(f.InternalName).toLowerCase() === intent.internalName.toLowerCase();
        });
        requireValue(matches.length <= 1, 'AmbiguousExistingField', 'field');
        if (!matches.length) {
            additions.push(structuredClone(intent));
            continue;
        }
        const field = object(matches[0], 'existing');
        skipped.push({ intent: structuredClone(intent), existing: structuredClone(matches[0]), reason: field.Type === intent.type
                && field.FieldType === DATA_LIST_FIELD_METADATA[intent.type]?.[0] ? 'AlreadyExists' : 'ExistingTypeOrIdentityMismatch' });
    }
    return deepFreeze({ additions, skipped });
}
/** Independent Fields facade: deterministic sample construction, validation and append-only diff. */
export function prepareFields(input, lookupSources = []) {
    exact(input, ['target', 'baseline', 'additions', 'approved', 'resources'], ['currentTime', 'timeZone'], 'fields');
    assertJson(input);
    requireValue(input.target.listType === 1 || input.target.listType === 16, 'UnsupportedListType', 'target');
    exact(input.baseline, ['definitions', 'contentHash'], [], 'baseline');
    requireValue(Array.isArray(input.baseline.definitions) && input.additions.length > 0, 'EmptyFieldsBatch', 'additions');
    const required = [...new Set(input.additions.map(a => a.type))].flatMap(type => [
        [`samples/datalist/field/${type}/default.json`, 'Sample'], [`schemas/datalist/field/${type}/schema.json`, 'Schema']
    ]);
    if (input.target.listType === 16)
        required.push([DOCUMENT_SAMPLE_PATH, 'Sample']);
    requireFixedResources(input.resources, required);
    const existing = structuredClone(input.baseline.definitions), all = [...existing], added = [];
    if (input.target.listType === 16) {
        requireValue(input.resources.some(r => r.relativePath === DOCUMENT_SAMPLE_PATH)
            && DOCUMENT_BUILTIN_NAMES.every(n => existing.some(f => object(f, 'field').InternalName === n)), 'DocumentNativeFieldContextRequired', 'baseline/resources');
    }
    const seen = new Map(['FieldID', 'FieldName', 'InternalName', 'DisplayName'].map(k => [k, new Set()]));
    for (const f of existing) {
        const value = object(f, 'baseline.field');
        for (const [key, set] of seen) {
            const v = text(value[key], key).toLowerCase();
            requireValue(!set.has(v), 'DuplicateExistingField', key);
            set.add(v);
        }
    }
    for (const intent of input.additions) {
        exact(intent, ['fieldId', 'displayName', 'internalName', 'type'], ['defaultValue', 'isUnique', 'rules', 'generatedIds'], 'addition');
        int64(intent.fieldId);
        requireValue(input.target.listType !== 16 || !DOCUMENT_BUILTIN_NAMES.some(n => n.toLowerCase() === intent.internalName.toLowerCase()), 'DocumentBuiltinFieldProtected', 'InternalName');
        const { fieldId, generatedIds, ...change } = intent;
        const approval = input.approved.filter(value => {
            const approvedChange = { ...value };
            delete approvedChange.fieldId;
            delete approvedChange.generatedIds;
            return canonicalJson(approvedChange) === canonicalJson(change);
        });
        requireValue(approval.length === 1, 'FieldOutsideApprovedScope', 'addition');
        const calculated = change.type === 'calculated-column';
        if (calculated && !hasCalculatedFieldFormula(change))
            throw new ListFieldFormulaError('ListFieldFormulaDefinitionRequired', change.internalName, 'FORMULA_OR_RESULT_TYPE_MISSING');
        const result = configureDataListFields({ fields: all, changes: [change], resources: input.resources,
            allocations: [{ fieldId, ...(generatedIds ? { uuids: generatedIds } : {}) }], createOnly: true, allowCalculatedFormula: calculated, dateContext: { currentTime: input.currentTime, timeZone: input.timeZone }, lookupSources });
        const field = { ...result.configured[0], ListID: input.target.listId };
        for (const [key, set] of seen) {
            const v = text(field[key], key).toLowerCase();
            requireValue(!set.has(v), 'DuplicateFieldIdentity', key);
            set.add(v);
        }
        added.push(field);
        all.push(field);
    }
    requireValue(canonicalJson(existing) === canonicalJson(input.baseline.definitions), 'ExistingFieldsChanged', 'baseline');
    validateCalculatedFieldFormulas(added.filter(field => field.Type === 'calculated-column').map(field => ({
        fieldId: field.FieldID, internalName: field.InternalName,
        expression: object(field.Rules, 'Rules').calculated,
    })), all, input.resources);
    const built = candidate({ objectKind: 'Fields', operation: 'Create', target: input.target, definition: { Upserts: added }, changedPaths: ['/Upserts'], references: [], resources: input.resources });
    return deepFreeze({ kind: 'PreparedFields', candidate: built, baseline: structuredClone(input.baseline), existing, added,
        diff: added.map((f, i) => ({ path: `/Upserts/${i}`, fieldId: f.FieldID, fieldName: f.FieldName })) });
}
