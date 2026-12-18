import { WorkflowGraphValidationError } from '../../../contracts/workflow-validation-error.js';
import { assertJson, canonicalJson, exact, object, requireValue, text } from '../../../contracts/values.js';
import { requireFixedResource, validateResourceContents } from '../../../contracts/fixed-resources.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
import { validateWorkflowVariables } from './variables.js';
import { validateWorkflowForms } from './form.js';
import { evaluateWorkflowNodeFinalStages } from './node-validation.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
const workflowNodeResultPath = 'agents/workflow-agent/node-agent/schemas/result.schema.json';
export function createWorkflowDefinitionValidationContext(body, sources) {
    requireValue(Array.isArray(body.pageurls), 'WorkflowFinalizedContextRequired', 'definitionJson/pageurls');
    return { kind: 'WorkflowFinalizedValidationContext', mode: 'Finalized', resultSchema: requireFixedResource(sources.resources, workflowNodeResultPath, 'Schema'),
        workflow: { workflowType: 2, variables: body.variables, pages: body.pageurls.map(page => ({ id: page.id, type: page.type })) },
        state: { aliasesById: {}, requiredNodeTypes: [], formulaFailures: {}, expressionFailures: {}, pendingFormulaArtifacts: [],
            pendingExpressionArtifacts: [], pendingExpressionTargets: {}, requiredExpressionTargets: [] } };
}
const strings = (value, path) => {
    requireValue(Array.isArray(value), 'WorkflowFinalizedContextInvalid', path);
    for (const item of value)
        text(item, path);
};
const specificDelay = (node) => {
    if (node.stencil.id !== 'Delay' || node.properties.type !== 'until')
        return false;
    const until = node.properties.until;
    if (!until || typeof until !== 'object' || Array.isArray(until) || until.subType !== 'specific')
        return false;
    const specific = until.specific;
    return !!specific && typeof specific === 'object' && !Array.isArray(specific)
        && typeof specific.date === 'string' && !isBuilderWhitespace(specific.date)
        && typeof specific.time === 'string' && !isBuilderWhitespace(specific.time);
};
/** Original ordinary NodeAgent finalized stages and its result Schema, with existing form/variable consumers.
 * This does not implement Designer draft repair, node creation, or Formula/Expression artifact application. */
export function validateFinalizedApprovalDefinitionStages(body, sources, context) {
    assertJson(body);
    assertJson(context);
    exact(context, ['kind', 'mode', 'workflow', 'state', 'resultSchema'], [], 'finalizedContext');
    requireValue(context.kind === 'WorkflowFinalizedValidationContext' && context.mode === 'Finalized', 'WorkflowFinalizedContextInvalid', 'mode');
    exact(context.workflow, ['workflowType', 'variables', 'pages'], [], 'workflowFrame');
    requireValue(body.workflowType === 2 && body.graphver === 2 && context.workflow.workflowType === 2, 'InvalidWorkflowType', 'definitionJson');
    requireValue(same(context.workflow.variables, body.variables)
        && same(context.workflow.pages, body.pageurls.map(page => ({ id: page.id, type: page.type }))), 'WorkflowParentFrameMismatch', 'variables/pages');
    const state = exact(context.state, ['aliasesById', 'requiredNodeTypes', 'formulaFailures', 'expressionFailures',
        'pendingFormulaArtifacts', 'pendingExpressionArtifacts', 'pendingExpressionTargets', 'requiredExpressionTargets'], [], 'nodeState');
    for (const key of ['requiredNodeTypes', 'pendingFormulaArtifacts', 'pendingExpressionArtifacts', 'requiredExpressionTargets'])
        strings(state[key], key);
    for (const key of ['aliasesById', 'pendingExpressionTargets']) {
        const value = object(state[key], key);
        for (const entry of Object.values(value))
            text(entry, key);
    }
    for (const key of ['formulaFailures', 'expressionFailures']) {
        const failures = object(state[key], key);
        for (const failure of Object.values(failures)) {
            const value = exact(failure, ['code', 'message', 'childRunId'], [], 'delegationFailure');
            for (const field of ['code', 'message', 'childRunId'])
                requireValue(typeof value[field] === 'string', 'WorkflowFinalizedContextInvalid', field);
        }
    }
    validateResourceContents([context.resultSchema]);
    requireValue(context.resultSchema.kind === 'Schema'
        && context.resultSchema.relativePath === workflowNodeResultPath, 'WorkflowResultSchemaBindingMismatch', 'resultSchema');
    const graph = { nodes: body.childshapes };
    assertJson(graph);
    const shape = compileNativeJsonSchema(JSON.parse(context.resultSchema.content)).evaluateHierarchy(graph);
    if (!shape.valid) {
        function issues(result) {
            if (result.valid)
                return [];
            const path = result.path.replace(/^\/nodes(?=\/|$)/, '/childshapes');
            return [...Object.entries(result.errors).map(([keyword, hint]) => ({ path, keyword, hint })),
                ...result.details.flatMap(issues)];
        }
        const details = issues(shape).map(issue => {
            const index = /^\/childshapes\/(\d+)/.exec(issue.path);
            const nodeIndex = index ? Number(index[1]) : null;
            const node = nodeIndex === null ? undefined : body.childshapes[nodeIndex];
            return { ...issue, nodeIndex, nodeId: node?.id ?? null, nodeType: node?.stencil?.id ?? null };
        });
        throw new WorkflowGraphValidationError('WorkflowNodeResultSchemaInvalid', details, 'The graph does not match the Builder node result schema.');
    }
    validateWorkflowVariables(body.variables, true, sources.resources);
    validateWorkflowForms(body.pageurls, body.variables, true, sources);
    const nodeIssues = new Map();
    const result = evaluateWorkflowNodeFinalStages(body.childshapes, sources.resources, context.workflow, context.state, (issue, index) => nodeIssues.set(index, issue));
    if (!result.valid)
        throw new WorkflowGraphValidationError('WorkflowNodeValidationFailed', result.errors.map((hint, index) => nodeIssues.get(index) ?? { path: '/childshapes', hint }), 'The graph failed Builder node validation.');
}
/** Full construction additionally consumes original artifact validation; pure final-stage checks do not
 * prove that a submitted raw definition has passed creation, Formula or Expression tools. */
export function validateFinalizedApprovalDefinition(body, sources, context, services) {
    validateFinalizedApprovalDefinitionStages(body, sources, context);
    requireValue(services && typeof services.validateNodeArtifacts === 'function', 'WorkflowDependencyIncomplete', 'NodeArtifacts.FormulaExpressionAndNestedProperties');
    const artifactErrors = services.validateNodeArtifacts(body, context, sources);
    requireValue(Array.isArray(artifactErrors) && artifactErrors.every(error => typeof error === 'string'), 'WorkflowArtifactValidationInvalid', 'diagnostics');
    requireValue(artifactErrors.length === 0, 'WorkflowNodeValidationFailed', artifactErrors.join('; '));
    // ValidateElementPropertiesAsync applies the Delay parser to root elements, including top-level LoopBody.
    for (const node of body.childshapes.filter(specificDelay)) {
        requireValue(services && typeof services.validateDelaySpecificTarget === 'function', 'WorkflowDependencyIncomplete', 'Delay.DateTimeTryParse');
        const errors = services.validateDelaySpecificTarget(node);
        requireValue(Array.isArray(errors) && errors.length === 0, 'WorkflowNodeValidationFailed', errors.join('; '));
    }
}
