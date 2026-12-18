import { normalizeTypedWorkflowFormula } from './formula-normalization.js';
export { validateWorkflowFormulaUniqueProperties, WorkflowFormulaSubmissionError, normalizeNativeWorkflowFormula } from './formula-normalization.js';
/** Existing typed Submit contract; native numeric tokens use WorkflowFormulaValidator.evaluateNativeSubmission. */
export function evaluateWorkflowFormulaSubmission(expressionJson, validator, frames, state) {
    const normalized = normalizeTypedWorkflowFormula(expressionJson, frames);
    if (!normalized.accepted)
        return normalized;
    const issues = validator.validate(normalized.definition, frames, state);
    return issues.length ? { accepted: false, issues } : normalized;
}
