import { NativeJsonValueError } from '../contracts/index.js';
import { serializeNativeJson, NativeFilterClarificationError, collectNativeFilterFormulaExpressions, collectNativeFilterFormulaFunctions } from '../core/index.js';
/** Complete original collection, resource snapshot, inherited requirements and per-expression validation sequence. */
export async function validateNativeFilterFormulas(host, value, signal) {
    const expressions = collectNativeFilterFormulaExpressions(value);
    if (expressions.length === 0)
        return;
    const resources = [];
    for (const path of ['schemas/workflow/formula/schema.json', 'schemas/workflow/function/index.json', 'schemas/workflow/formula/expression/schema.json']) {
        const document = await host.resourceCatalog.GetAsync(path, ['workflow'], signal);
        if (document === null)
            throw new NativeFilterClarificationError(`Formula validation resource '${path}' is unavailable.`);
        resources.push(document);
    }
    const requirements = host.createChildRequirementsFromCurrentTaskAndParent();
    for (const expression of expressions) {
        const formula = host.createWorkflowFormulaAgentContext(requirements, collectNativeFilterFormulaFunctions(expression)), context = host.createValidationContext(resources, resources[resources.length - 1].Content, ['workflow']), issues = await host.validateArtifactAsync(context, expression, formula, signal);
        if (issues.Count > 0)
            throw new NativeJsonValueError('ArgumentException', 'Filter formula failed validation: ' + serializeNativeJson(issues.IssuesJson, { kind: 'json-element' }));
    }
}
