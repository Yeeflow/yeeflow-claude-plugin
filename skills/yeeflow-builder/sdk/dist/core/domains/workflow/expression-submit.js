import { assertJson, deepFreeze } from '../../../contracts/values.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
import { WORKFLOW_EXPRESSION_RESOURCES } from './expression-catalog.js';
import { validateWorkflowExpressionReferences } from './expression-context.js';
import { evaluateWorkflowExpressionMode, evaluateWorkflowExpressionMetadata, evaluateWorkflowEmailTableStructure } from './expression-validation.js';
import { serializeWorkflowExpression } from './expression-rich-text.js';
/** The complete typed ExpressionSubmitTool validation/serialization consumer, bound to its native preloads. */
export class WorkflowExpressionSubmitValidator {
    resources;
    schemas;
    constructor(resources) {
        const fixed = requireFixedResources(resources, WORKFLOW_EXPRESSION_RESOURCES);
        this.resources = deepFreeze(structuredClone(resources));
        this.schemas = {
            flow: compileNativeJsonSchema(JSON.parse(fixed.get(WORKFLOW_EXPRESSION_RESOURCES[0][0]).content)),
            email: compileNativeJsonSchema(JSON.parse(fixed.get(WORKFLOW_EXPRESSION_RESOURCES[1][0]).content))
        };
    }
    evaluate(segments, expressionMode, intent, frames) {
        assertJson(segments);
        assertJson(frames);
        const selected = evaluateWorkflowExpressionMode(expressionMode, intent);
        if (!('mode' in selected))
            return { accepted: false, issues: selected.issues };
        const mode = selected.mode;
        let issues = evaluateWorkflowExpressionMetadata(segments);
        if (!issues.length) {
            const result = this.schemas[mode].evaluateList(segments);
            if (!result.valid)
                issues = [{ code: 'EXPRESSION_SCHEMA_INVALID', path: '$',
                        message: result.diagnostics.flatMap(detail => Object.values(detail.errors)).join('; ') }];
        }
        if (!issues.length && mode === 'email')
            issues = evaluateWorkflowEmailTableStructure(segments);
        if (!issues.length)
            issues = validateWorkflowExpressionReferences(segments, mode, this.resources, frames);
        return issues.length ? { accepted: false, issues } : { accepted: true, html: serializeWorkflowExpression(segments, mode) };
    }
}
