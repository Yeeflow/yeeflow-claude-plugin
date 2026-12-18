import { assertJson, exact, requireValue } from '../contracts/values.js';
import { assertCliRelease, currentCliResourceCatalog, evaluateStandaloneWorkflowExpression, readCompleteWorkflowExpressionResources } from '../runtime/index.js';
export async function executeStandaloneWorkflowExpression(raw, release, signal) {
    requireValue(release, 'WorkflowPublicationRequired', 'release');
    const input = exact(raw, ['workflowExpression'], [], 'input');
    assertCliRelease(release, 'workflow compile-expression', input);
    const { expressionMode, frames = [], segments } = exact(input.workflowExpression, ['expressionMode', 'segments'], ['frames'], 'workflowExpression');
    requireValue(expressionMode === 'flow' || expressionMode === 'email', 'ExpressionModeInvalid', 'workflowExpression.expressionMode');
    assertJson(segments);
    const submission = { expressionMode, segments: structuredClone(segments) };
    requireValue(Array.isArray(frames), 'ExpressionContextMismatch', 'workflowExpression.frames');
    const context = frames.map((value, index) => {
        const frame = exact(value, ['kind'], ['data', 'objectKey'], `workflowExpression.frames[${index}]`);
        const { kind, data, objectKey } = frame;
        requireValue(typeof kind === 'string' && kind.length > 0 && (objectKey === undefined || objectKey === null || typeof objectKey === 'string'), 'ExpressionContextMismatch', `workflowExpression.frames[${index}]`);
        if (data !== undefined)
            assertJson(data);
        return { kind, ...(objectKey !== undefined ? { objectKey } : {}), ...(data !== undefined ? { data: structuredClone(data) } : {}) };
    });
    const { resources } = await readCompleteWorkflowExpressionResources(currentCliResourceCatalog(release), signal);
    const validation = evaluateStandaloneWorkflowExpression(resources, submission, context);
    return { status: validation.accepted ? 'Ready' : 'Failed', validation, nativeSubmit: false };
}
