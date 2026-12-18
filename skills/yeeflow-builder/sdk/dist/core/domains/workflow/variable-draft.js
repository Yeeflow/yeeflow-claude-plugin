import { canonicalJson, deepFreeze, requireValue, sha256 } from '../../../contracts/values.js';
import { contentDigest } from '../../../contracts/content-digest.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { validateWorkflowVariableDraftSchema, WORKFLOW_VARIABLE_SCHEMA } from './variable-schema.js';
export const WORKFLOW_VARIABLE_DRAFT_SCHEMA = WORKFLOW_VARIABLE_SCHEMA;
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (left, right) => canonicalJson(left ?? null) === canonicalJson(right ?? null);
/** DesignerFrameProjection.ValidateRegistry follows the Schema stage, using original native bytes. */
function registryIssue(input) {
    const current = input.variables, previous = input.baseline;
    function identities(entries) {
        const seen = new Set();
        for (const entry of entries) {
            if (!record(entry) || typeof entry.id !== 'string')
                return 'Invalid variable identity.';
            if (seen.has(entry.id))
                return 'Duplicate variable identities.';
            seen.add(entry.id);
        }
        return undefined;
    }
    for (const group of ['basic', 'listref', 'filter', 'tempVars']) {
        const issue = identities(current[group]);
        if (issue)
            return issue;
    }
    const referenced = (basics, list) => basics.some(variable => record(variable)
        && ['dict', 'list'].includes(String(variable.type)) && same(variable.value, list.id));
    for (const variable of current.basic)
        if (['dict', 'list'].includes(variable.type) && !current.listref.some(list => same(variable.value, list.id)))
            return 'A dict/list variable requires an existing listref.';
    for (const list of current.listref) {
        if (!referenced(current.basic, list) && (referenced(previous.basic, list) || !previous.listref.some(original => same(original, list))))
            return 'A listref must be referenced by a dict/list variable.';
        if (!Array.isArray(list.fields))
            return 'Fields must be an array.';
        const issue = identities(list.fields);
        if (issue)
            return issue === 'Duplicate variable identities.' ? 'Duplicate listref field identities.' : issue;
    }
    return undefined;
}
/** The existing public preparation entry executes both Designer validation stages. */
export function validateWorkflowVariableDraft(input) {
    const result = validateWorkflowVariableDraftSchema(input);
    if (result.errors.length > 0)
        return result;
    const issue = registryIssue(input);
    return issue ? { errors: [issue], warnings: result.warnings } : result;
}
export function prepareWorkflowVariableDraft(input) {
    const result = validateWorkflowVariableDraft(input);
    requireValue(result.errors.length === 0, 'workflow_variable_invalid', result.errors.slice(0, 20).join('; '));
    return deepFreeze({ ...structuredClone(input), kind: 'WorkflowVariableDraftCandidate', warnings: result.warnings,
        baselineHash: sha256(contentDigest(canonicalJson(input.baseline))), candidateHash: sha256(contentDigest(canonicalJson(input.variables))),
        schemaHash: sha256(requireFixedResource(input.resources, WORKFLOW_VARIABLE_SCHEMA, 'Schema').contentHash), nativeSubmit: false });
}
