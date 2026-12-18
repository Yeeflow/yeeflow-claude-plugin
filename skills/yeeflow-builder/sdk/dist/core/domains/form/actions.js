import { assertJson } from '../../../contracts/values.js';
import { parseNativeJson } from '../../../contracts/provider-json.js';
import { FormMutationError, formPointerSet } from './mutation-primitives.js';
import { isNativeGuid } from '../../../contracts/native-guid.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const requireAction = (condition, message) => { if (!condition)
    throw new FormMutationError(message); };
function readForm(value) {
    assertJson(value);
    requireAction(record(value), 'Form definition must contain a JSON object.');
    const definition = structuredClone(value);
    const root = record(definition.formDef) ? definition.formDef : record(definition.formdef) ? definition.formdef
        : Array.isArray(definition.children) ? definition : undefined;
    requireAction(root, 'Form definition must contain a formDef/formdef object or a root children array.');
    return { definition, root: root };
}
function requiredString(value, property, description) {
    const text = value[property];
    requireAction(hasNativeFormText(text), `${description} must contain a non-empty ${property}.`);
    return text;
}
function nodeString(value) {
    if (value == null)
        return null;
    if (typeof value === 'string')
        return value;
    if (record(value) || Array.isArray(value))
        throw new FormMutationError("The node must be of type 'JsonValue'.");
    const kind = typeof value === 'number' ? 'Number' : value ? 'True' : 'False';
    throw new FormMutationError(`An element of type '${kind}' cannot be converted to a 'System.String'.`);
}
function nodeInt(value) {
    if (value == null)
        return null;
    if (typeof value === 'number' && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647)
        return value;
    if (record(value) || Array.isArray(value))
        throw new FormMutationError("The node must be of type 'JsonValue'.");
    const kind = typeof value === 'string' ? 'String' : typeof value === 'number' ? 'Number' : value ? 'True' : 'False';
    throw new FormMutationError(`An element of type '${kind}' cannot be converted to a 'System.Int32'.`);
}
function findControl(root, id) {
    if (root.children == null)
        throw new FormMutationError('Form definition must contain a children array.');
    if (!Array.isArray(root.children))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    const visit = (node) => {
        if (Array.isArray(node)) {
            for (const child of node) {
                const found = visit(child);
                if (found)
                    return found;
            }
        }
        else if (record(node)) {
            if (node.id === id)
                return node;
            if (Array.isArray(node.children))
                return visit(node.children);
        }
    };
    return visit(root.children);
}
function findAction(root, id) {
    if (root.actions == null)
        return undefined;
    if (!Array.isArray(root.actions))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    return root.actions.find((action) => record(action) && nodeString(action.id) === id);
}
function validateUsages(definition, root, usages) {
    const formType = nodeInt(definition.type), seen = new Set();
    for (const usage of usages) {
        const key = `${usage.type}:${usage.objectId}:${usage.attrPath}`;
        requireAction(!seen.has(key), 'Duplicate Action usage target.');
        seen.add(key);
        if (usage.type === 'form') {
            requireAction(!(nodeInt(definition.pagetype) === 3 && usage.attrPath.endsWith('/onReject')), "Public Form Action usage path '/formAction/onReject' is not supported.");
            const prefix = record(definition.formdef) || record(definition.formDef) ? '/formdef' : '';
            requireAction(['onLoad', 'onSubmit', 'onReject'].some(event => usage.attrPath === `${prefix}/formAction/${event}`), `Form Action usage path '${usage.attrPath}' is not supported.`);
            if (record(definition.formdef)) {
                if (usage.attrPath.endsWith('/onReject'))
                    requireAction(formType === 2, 'Form onReject Action usage is supported only for Approval forms (type 2).');
                else
                    requireAction(formType != null && [1, 2, 3].includes(formType), 'Form onLoad and onSubmit Action usages are supported only for request, approval, or public forms.');
            }
        }
        else {
            requireAction(findControl(root, usage.objectId), `Form control '${usage.objectId}' was not found.`);
            const property = usage.attrPath.split('/').filter(Boolean).at(-1);
            requireAction(property, 'Control Action usage attrPath must be a JSON Pointer.');
            requireAction(usage.attrPath.startsWith('/attrs/') && ['control_event_rule', 'input_change_action', 'control_action'].includes(property), `Control Action usage path '${usage.attrPath}' is not a supported Action-reference property.`);
        }
    }
}
function parseUsages(value) {
    if (value === undefined)
        return [];
    requireAction(Array.isArray(value), 'usages must be an array.');
    const usages = value;
    requireAction(usages.length <= 20, 'usages cannot contain more than 20 references.');
    return usages.map(item => {
        requireAction(record(item) && (item.type === 'form' || item.type === 'control') && hasNativeFormText(item.attrPath), 'Each usage must contain type and attrPath; control usages must also contain objectId.');
        const usage = item;
        if (usage.type === 'control')
            requireAction(hasNativeFormText(usage.objectId), 'Control usage must contain a non-empty objectId.');
        return { type: usage.type, objectId: usage.type === 'control' ? trimNativeFormText(usage.objectId) : '',
            attrPath: trimNativeFormText(usage.attrPath) };
    });
}
/** Native request stage. Creating/editing delegates generation to the Action specialist. */
export function prepareFormAction(value, operation, requirement, actionId, usages) {
    requireAction(['create', 'update', 'delete'].includes(operation), "request must contain operation ('create', 'update', or 'delete').");
    const id = hasNativeFormText(actionId) ? trimNativeFormText(actionId) : null;
    if (operation !== 'create')
        requireAction(id !== null, `actionId is required for ${operation}.`);
    if (operation === 'update')
        requireAction(isNativeGuid(id), 'actionId must be a GUID for update.');
    if (operation === 'create')
        requireAction(id === null, 'actionId must be omitted for create.');
    if (operation !== 'delete')
        requireAction(hasNativeFormText(requirement) && requirement.length <= 20000, 'requirement must be non-empty and no longer than 20000 characters.');
    const resolved = parseUsages(usages), { definition, root } = readForm(value), existing = id === null ? undefined : findAction(root, id);
    if (operation !== 'create' && !existing)
        throw new FormMutationError(`Form Action '${id}' was not found.`, 'action_not_found', { actionId: id });
    if (operation === 'delete') {
        root.actions.splice(root.actions.indexOf(existing), 1);
        return { definition, content: { deleted: true, actionId: id } };
    }
    validateUsages(definition, root, resolved);
    const update = operation === 'update';
    return { definition, state: { Operation: operation, ActionId: id, Usages: resolved.map(usage => ({ Type: usage.type, ObjectId: usage.objectId, AttrPath: usage.attrPath })) }, requests: [{ agentType: 'ActionAgent',
                userMessage: { operation: update ? 'edit' : 'create', requirement: trimNativeFormText(requirement), ...(update ? { targetAction: structuredClone(existing) } : {}) },
                displayTitle: update ? 'Update Form Action' : 'Create Form Action', targetObjectKey: id, initialDefinition: update ? structuredClone(existing) : null }] };
}
/** Apply one completed specialist artifact to the latest definition; failures never mutate caller state. */
export function applyCompletedFormAction(value, action, usages, expectedId = null) {
    requireAction(record(action), 'ActionAgent artifact must contain a JSON object.');
    const replacement = structuredClone(action), id = requiredString(replacement, 'id', 'Action');
    if (expectedId !== null && expectedId !== id)
        throw new FormMutationError('ActionAgent changed the immutable Action ID during update.', 'action_id_changed', { expectedActionId: expectedId, actualActionId: id });
    const { definition, root } = readForm(value);
    validateUsages(definition, root, usages);
    root.actions ??= [];
    requireAction(Array.isArray(root.actions), "Form definition property 'actions' must be an array.");
    const actions = root.actions, index = actions.findIndex(existing => record(existing) && nodeString(existing.id) === id);
    if (index < 0)
        actions.push(replacement);
    else
        actions[index] = replacement;
    for (const usage of usages)
        formPointerSet(usage.type === 'form' ? definition : findControl(root, usage.objectId), usage.attrPath, id);
    if (replacement.steps != null && !Array.isArray(replacement.steps))
        throw new FormMutationError("The node must be of type 'JsonArray'.");
    const stepTypes = (replacement.steps ?? []).map(step => {
        if (step == null)
            return null;
        if (!record(step))
            throw new FormMutationError("The node must be of type 'JsonObject'.");
        return nodeString(step.type);
    }).filter(hasNativeFormText);
    const name = requiredString(replacement, 'name', 'Action');
    return { definition, content: { action: { id, name, stepTypes }, usagesUpdated: usages.length } };
}
/** Compatibility facade for an already completed, trusted Action artifact. */
export function applyFormActionArtifact(value, action, usages = [], expectedId) {
    return applyCompletedFormAction(value, action, parseUsages(usages.map(usage => ({ ...usage }))), expectedId ?? null);
}
export function resumeFormAction(value, state, children) {
    if (children.length !== 1)
        throw new FormMutationError('Action upsert expected exactly one ActionAgent result.', 'action_child_result_invalid');
    const child = children[0];
    if (!child.isSuccessful || !child.artifact)
        throw new FormMutationError(child.errorMessage ?? 'ActionAgent did not produce a completed Action.', 'action_agent_failed', { childRunId: child.runId, ErrorCode: child.errorCode ?? null });
    parseNativeJson(child.artifact.content);
    return applyCompletedFormAction(value, JSON.parse(child.artifact.content), state.Usages.map(usage => ({ type: usage.Type, objectId: usage.ObjectId, attrPath: usage.AttrPath })), state.ActionId);
}
export function getFormActions(value) {
    const { root } = readForm(value);
    if (!Array.isArray(root.actions))
        return [];
    return root.actions.map(action => {
        requireAction(record(action), 'Each form action must be a JSON object.');
        const item = action;
        requireAction(hasNativeFormText(item.id) && hasNativeFormText(item.name) && Array.isArray(item.steps), 'Each form action must contain non-empty id and name strings and a steps array.');
        return { id: item.id, name: item.name, stepTypes: item.steps.map(step => {
                requireAction(record(step) && hasNativeFormText(step.type), 'Each form action step must contain a non-empty type string.');
                return step.type;
            }) };
    });
}
