import { assertJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { prepareWorkflowTerminalGraph } from '../workflow/graph.js';
import { evaluateWorkflowNodeFinalStages } from '../workflow/node-validation.js';
import { validateWorkflowVariables } from '../workflow/variables.js';
import { validateWorkflowForms } from '../workflow/form.js';
import { configureScheduledWorkflowSettings, resolveScheduledSettingsTimeZone } from './settings.js';
export const SCHEDULED_WORKFLOW_NAME = 'T21 UAT Scheduled Workflow';
export const SCHEDULED_WORKFLOW_UPDATE_NAME = 'T21 UAT Scheduled Workflow Updated';
export const SCHEDULED_WORKFLOW_DESCRIPTION = 'UAT offline definition only. Do not enable, publish or start.';
export const scheduledDraftContractHash = 'e85c53e38997316164803adcd904664b8604fb7c86f4a0fca85544a62a0e65d1';
const samplePaths = { StartNoneEvent: 'samples/workflow/node/StartNoneEvent/default.json',
    EndNoneEvent: 'samples/workflow/node/EndNoneEvent/without-email.json', SequenceFlow: 'samples/workflow/node/SequenceFlow/default.json' };
export const SCHEDULED_WORKFLOW_RESOURCE_PATHS = ['schemas/workflow/variables/schema.json', 'schemas/workflow/scheduled-settings/schema.json',
    'schemas/workflow/form/schema.json',
    'timezone/timezone.json', ...Object.entries(samplePaths).flatMap(([type, path]) => [`schemas/workflow/node/${type}/schema.json`, path])];
export const SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS = deepFreeze(SCHEDULED_WORKFLOW_RESOURCE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : path.startsWith('timezone/') ? 'Timezone' : 'Sample']));
/** Validate the complete consumed set and exact bytes before parsing any member. */
export function validateScheduledWorkflowResources(resources) {
    return requireFixedResources(resources, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS);
}
export const SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS = SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS;
export function validateScheduledWorkflowConstructionResources(resources) {
    requireFixedResources(resources, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS);
    return [...resources];
}
function resource(sources, path) {
    return JSON.parse(sources.resources.find(resource => resource.relativePath === path).content);
}
function authority(sources) {
    validateScheduledWorkflowResources(sources.resources);
}
/** Native timezone aliases resolve by distinct backend ID; ambiguous offsets remain rejected. */
export function resolveScheduledWorkflowTimeZone(value, sources) {
    text(value, 'TimeZone');
    validateScheduledWorkflowResources(sources.resources);
    const result = resolveScheduledSettingsTimeZone(value, sources.resources);
    requireValue('zone' in result, 'error' in result && result.error.includes('ambiguous') ? 'ScheduledTimeZoneAmbiguous' : 'ScheduledTimeZoneUnknown', 'TimeZone');
    return deepFreeze(result.zone);
}
/** Resource Schema plus the configure-settings tool's calendar/recurrence rules; no timezone conversion or trigger execution. */
export function validateScheduledWorkflowSettings(settings, sources) {
    authority(sources);
    validateSettings(settings, sources);
}
function validateSettings(settings, sources) {
    const normalized = normalizeSettings(settings, sources);
    requireValue(settings.TimeZone === normalized.TimeZone, 'ScheduledTimeZoneMustBeBackend', 'Settings/TimeZone');
}
function normalizeSettings(settings, sources) {
    assertJson(settings);
    const result = configureScheduledWorkflowSettings(settings, sources.resources);
    requireValue(result.configured, result.configured ? '' : result.code, result.configured ? 'Settings' : result.message);
    return result.settings;
}
export function checkScheduledWorkflowTarget(value) {
    assertJson(value);
    exact(value, ['applicationId', 'workflowId', 'key', 'workflowType'], [], 'target');
    int64(value.applicationId);
    int64(value.workflowId);
    requireValue(value.workflowId !== value.applicationId && value.workflowType === 3
        && /^[a-zA-Z0-9_-]{1,200}$/.test(value.key), 'ScheduledWorkflowOutsideScope', 'target');
}
export function validateScheduledWorkflow(definition, binding, sources) {
    assertJson(definition);
    checkScheduledWorkflowTarget(binding);
    authority(sources);
    exact(definition, ['id', 'key', 'Name', 'Description', 'workflowType', 'Settings', 'definitionJson'], [], 'workflow');
    requireValue(definition.id === binding.workflowId && definition.key === binding.key && definition.workflowType === 3
        && typeof definition.Name === 'string' && definition.Name.trim().length > 0
        && typeof definition.Description === 'string', 'ScheduledWorkflowIdentityMismatch', 'workflow');
    validateSettings(definition.Settings, sources);
    const body = object(definition.definitionJson, 'definitionJson');
    requireValue(body.workflowType === 3 && body.graphver === 2 && Array.isArray(body.pageurls)
        && Array.isArray(body.childshapes), 'ScheduledWorkflowTypeOrFormInvalid', 'definitionJson');
    validateWorkflowVariables(definition.definitionJson.variables, false, sources.resources);
    const forms = body.pageurls;
    validateWorkflowForms(forms, definition.definitionJson.variables, true, sources, 3);
    const result = evaluateWorkflowNodeFinalStages(definition.definitionJson.childshapes, sources.resources, { workflowType: 3, variables: definition.definitionJson.variables, pages: forms.map(form => ({ id: form.id, type: form.type })) });
    requireValue(result.valid, 'WorkflowNodeValidationFailed', result.errors.join('; '));
}
export function prepareScheduledWorkflow(input) {
    assertJson(input);
    exact(input, ['target', 'settings', 'resources'], ['nodeIds', 'name', 'description', 'definitionJson'], 'input');
    requireValue(input.definitionJson === undefined ? input.nodeIds !== undefined : input.nodeIds === undefined, 'AmbiguousScheduledConstruction', 'input');
    checkScheduledWorkflowTarget(input.target);
    authority(input);
    const variables = { basic: [], listref: [], filter: [], tempVars: [] };
    const templates = Object.fromEntries(Object.entries(samplePaths).map(([type, path]) => [type, resource(input, path)]));
    const definition = { id: input.target.workflowId, key: input.target.key, Name: input.name ?? SCHEDULED_WORKFLOW_NAME,
        Description: input.description ?? SCHEDULED_WORKFLOW_DESCRIPTION, workflowType: 3, Settings: normalizeSettings(input.settings, input),
        definitionJson: input.definitionJson === undefined ? { variables, pageurls: [], childshapes: prepareWorkflowTerminalGraph(input.nodeIds, templates), workflowType: 3, graphver: 2 } : structuredClone(input.definitionJson) };
    validateScheduledWorkflow(definition, input.target, input);
    assertJson(definition);
    const { resources: _resources, ...createInput } = input;
    return deepFreeze({ kind: 'ScheduledWorkflowCandidate', operation: 'Create', target: structuredClone(input.target), definition,
        ...(input.name === undefined && input.description === undefined && input.definitionJson === undefined ? {} : { createInput: structuredClone(createInput) }),
        diff: [{ path: '/ScheduledWorkflow', after: definition }], resources: structuredClone(input.resources) });
}
/** Offline only: not a native baseline or successful Run. Preserve the entire unchanged graph/Settings/extension tree. */
export function prepareScheduledWorkflowUpdate(binding, baseline, sources) {
    assertJson(baseline);
    checkScheduledWorkflowTarget(binding);
    authority(sources);
    const prior = object(baseline, 'baseline'), body = object(prior.definitionJson, 'definitionJson');
    requireValue(prior.id === binding.workflowId && prior.key === binding.key && prior.workflowType === 3 && body.workflowType === 3, 'ScheduledWorkflowIdentityMismatch', 'baseline');
    requireValue(prior.Name === SCHEDULED_WORKFLOW_NAME && typeof prior.Description === 'string', 'ScheduledUpdateOutsideScope', 'Name/Description');
    object(prior.Settings, 'Settings');
    object(body.variables, 'variables');
    requireValue(Array.isArray(body.pageurls) && Array.isArray(body.childshapes) && body.childshapes.length > 0, 'ScheduledBaselineIncomplete', 'definitionJson');
    const retained = structuredClone(baseline);
    const definition = { ...structuredClone(retained), Name: SCHEDULED_WORKFLOW_UPDATE_NAME };
    return deepFreeze({ kind: 'ScheduledWorkflowCandidate', operation: 'Update', target: structuredClone(binding), definition, baseline: retained,
        diff: [{ path: '/Name', before: retained.Name, after: definition.Name }], resources: structuredClone(sources.resources) });
}
export class ScheduledWorkflowFacade {
    prepareCreate(input) { return prepareScheduledWorkflow(input); }
    prepareUpdate(binding, baseline, sources) { return prepareScheduledWorkflowUpdate(binding, baseline, sources); }
}
export const SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS = SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS;
export const validateScheduledWorkflowDraftResources = validateScheduledWorkflowConstructionResources;
