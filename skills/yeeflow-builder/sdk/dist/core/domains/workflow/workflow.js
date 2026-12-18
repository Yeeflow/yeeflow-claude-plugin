import { assertJson, canonicalJson, deepFreeze, exact, int64, requireValue, sha256, text } from '../../../contracts/values.js';
import { createWorkflowDefinitionValidationContext, validateFinalizedApprovalDefinition, validateFinalizedApprovalDefinitionStages } from './full-definition.js';
import { validateResourceContents } from '../../../contracts/fixed-resources.js';
import { getAlreadyFinalizedWorkflowMetadataError } from './metadata.js';
import { withSequentialApprovalLayoutIfMissing } from './sequential-layout.js';
export const WORKFLOW_CREATE_NAME = 'T20 UAT Approval Workflow';
export const WORKFLOW_UPDATE_NAME = 'T20 UAT Approval Workflow Updated';
const json = (value) => { assertJson(value); return value; };
const equal = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
const samplePaths = {
    StartNoneEvent: 'samples/workflow/node/StartNoneEvent/default.json',
    MultiAssignmentTask: 'samples/workflow/node/MultiAssignmentTask/default.json',
    EndNoneEvent: 'samples/workflow/node/EndNoneEvent/without-email.json',
    SequenceFlow: 'samples/workflow/node/SequenceFlow/default.json'
};
export const WORKFLOW_RESOURCE_PATHS = [...Object.values(samplePaths), 'samples/workflow/node/MultiAssignmentTask/direct-assignment-approval.json',
    'samples/workflow/node/SequenceFlow/conditional.json', 'samples/workflow/form/default.json', 'samples/control/input/default.json',
    'schemas/workflow/variables/schema.json', 'schemas/workflow/form/schema.json', 'schemas/control/input/schema.json',
    ...Object.keys(samplePaths).map(type => `schemas/workflow/node/${type}/schema.json`)];
export function checkApprovalWorkflowTarget(value) {
    exact(value, ['applicationId', 'workflowId', 'key', 'workflowType'], [], 'target');
    int64(value.applicationId);
    int64(value.workflowId);
    requireValue(value.workflowId !== value.applicationId
        && value.workflowType === 2 && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(value.key), 'WorkflowOutsideScope', 'target');
}
function principal(value) {
    exact(value, ['id', 'name', 'source', 'sourceHash'], [], 'principal');
    int64(value.id);
    text(value.name, 'principal/name');
    sha256(value.sourceHash);
    requireValue(value.source === 'McpCurrentUser', 'UntrustedWorkflowPrincipal', 'principal');
}
/** Definition checks are shared; a supplied finalized execution context requires artifact verification. */
export function validateApprovalWorkflow(definition, binding, actor, sources, _preserveExtensions = false, expectedName, services) {
    assertJson(definition);
    checkApprovalWorkflowTarget(binding);
    principal(actor);
    validateResourceContents(sources.resources);
    requireValue(definition.id === binding.workflowId && definition.key === binding.key && definition.workflowType === 2
        && (expectedName === undefined || definition.Name === expectedName)
        && (typeof definition.Description === 'string' || definition.Description === null), 'WorkflowIdentityMismatch', 'workflow');
    const body = definition.definitionJson;
    const error = getAlreadyFinalizedWorkflowMetadataError({ key: definition.key, name: typeof definition.Name === 'string' ? definition.Name : null });
    requireValue(!error, error?.code ?? 'workflow_definition_invalid', error?.message ?? 'Name');
    requireValue(body.workflowType === 2 && body.graphver === 2 && !Object.hasOwn(definition, 'Settings'), 'InvalidWorkflowType', 'definitionJson');
    if (sources.finalizedContext)
        validateFinalizedApprovalDefinition(body, sources, sources.finalizedContext, services);
    else
        validateFinalizedApprovalDefinitionStages(body, sources, createWorkflowDefinitionValidationContext(body, sources));
}
export function prepareApprovalWorkflowDefinition(input) {
    const prepared = constructApprovalWorkflow(input);
    validateApprovalWorkflow(prepared.definition, input.target, input.principal, prepared);
    return prepared;
}
/** Native-oriented preparation also requires the original finalized context and artifact validators. */
export function prepareApprovalWorkflow(input, services) {
    requireValue(input.finalizedContext, 'WorkflowFinalizedContextRequired', 'finalizedContext');
    const prepared = constructApprovalWorkflow(input, true);
    validateApprovalWorkflow(prepared.definition, input.target, input.principal, input, false, prepared.definition.Name, services);
    return prepared;
}
/** Captured-original comparison only; native execution still requires real Host restore and full validators. */
export function rebuildPreservedFinalizedWorkflow(input) {
    requireValue(input.finalizedContext, 'WorkflowFinalizedContextRequired', 'finalizedContext');
    const prepared = constructApprovalWorkflow(input, true);
    validateFinalizedApprovalDefinitionStages(prepared.definition.definitionJson, prepared, input.finalizedContext);
    return prepared;
}
function constructApprovalWorkflow(input, finalized = false) {
    exact(input, ['target', 'principal', 'resources', 'definitionJson', 'name', ...(finalized ? ['finalizedContext'] : [])], ['description'], 'input');
    requireValue(input.definitionJson, 'WorkflowDefinitionRequired', 'definitionJson');
    checkApprovalWorkflowTarget(input.target);
    principal(input.principal);
    requireValue(typeof input.name === 'string' && (input.description === undefined || input.description === null || typeof input.description === 'string'), 'workflow_definition_invalid', 'name/description');
    const error = getAlreadyFinalizedWorkflowMetadataError({ key: input.target.key, name: input.name });
    requireValue(!error, error?.code ?? 'workflow_definition_invalid', error?.message ?? 'name');
    const name = input.name, description = input.description === undefined ? '' : input.description;
    const source = structuredClone(input.definitionJson);
    const body = finalized ? source : withSequentialApprovalLayoutIfMissing(source);
    const definition = { id: input.target.workflowId, key: input.target.key, Name: name,
        Description: description, workflowType: 2, definitionJson: body };
    return deepFreeze({ kind: 'WorkflowCandidate', operation: 'Create', target: structuredClone(input.target), definition,
        createName: name, createDefinition: finalized ? structuredClone(source) : source,
        createDescription: description, ...(finalized ? { constructionMode: 'CompleteFinalized', finalizedContext: structuredClone(input.finalizedContext) } : {}),
        diff: [{ path: '/Workflow', after: json(definition) }], resources: structuredClone(input.resources) });
}
/** Domain Update is offline until runtime verifies a real Create identity and complete native baseline. */
export function prepareApprovalWorkflowUpdate(binding, baseline, actor, sources, name = WORKFLOW_UPDATE_NAME) {
    requireValue(name === WORKFLOW_UPDATE_NAME && baseline.Name === WORKFLOW_CREATE_NAME, 'WorkflowUpdateOutsideScope', '/Name');
    validateApprovalWorkflow(baseline, binding, actor, sources);
    const definition = { ...structuredClone(baseline), Name: name };
    const { Name: priorName, ...prior } = baseline, { Name: nextName, ...next } = definition;
    requireValue(equal(prior, next), 'WorkflowUpdateOutsideScope', 'baseline');
    return deepFreeze({ kind: 'WorkflowCandidate', operation: 'Update', target: structuredClone(binding), definition,
        baseline: structuredClone(baseline), diff: [{ path: '/Name', before: priorName, after: nextName }], resources: structuredClone(sources.resources) });
}
