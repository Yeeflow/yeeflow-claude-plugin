import { dashboardControlTypes, dashboardStepTypes, dashboardCollectionStepTypes } from '../contracts/dashboard-page.js';
import { canonicalFormControlType } from '../core/index.js';
import { isNativeGuid } from '../contracts/native-guid.js';
import { ProtocolError, assertJson, exact, object, requireValue, text } from '../contracts/values.js';
const profiles = {
    'workflow.form': { agent: 'WorkflowFormAgent', key: 'formdef' },
    'datalist.form': { agent: 'ListFormAgent', key: 'LayoutView' },
    publicform: { agent: 'PublicFormFormAgent', key: 'Resource' }
};
const normal = [...dashboardStepTypes, 'submit'];
const publicSteps = ['setvar', 'script', 'confirm', 'redirect', 'submit', 'otheraction', 'barcode', 'nfc'];
const listSteps = ['list_new', 'list_update', 'list_del', 'list_dup', 'list_move', 'list_import'];
export const formAuthoring = {
    command: 'builder form-compose', input: 'formDesign', requiresBuilderFormContext: false,
    controlTypes: dashboardControlTypes, normalSteps: { 'workflow.form': normal, 'datalist.form': normal, publicform: publicSteps },
    listSteps, collectionSteps: dashboardCollectionStepTypes,
    edits: ['AppendControl', 'PatchControl', 'UpsertAction', 'BindAction']
};
const record = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function child(node, key) {
    node[key] ??= {};
    return object(node[key], key);
}
function array(node, key) {
    node[key] ??= [];
    const items = node[key];
    requireValue(Array.isArray(items), 'InvalidFormArray', key);
    return items;
}
function merge(node, patch) {
    for (const [key, value] of Object.entries(patch)) {
        const prior = node[key];
        if (record(prior) && record(value))
            merge(prior, value);
        else
            node[key] = value;
    }
}
const category = (control) => control?.type === 'list' ? 'list'
    : control?.type === 'collection' || control?.type === 'kanban' ? 'coll' : undefined;
/** Work on one complete carrier. Existing properties outside the requested edits remain opaque. */
export async function composeForm(design, catalog, signal) {
    assertJson(design);
    exact(design, ['host', 'definition', 'edits'], [], 'formDesign');
    const { host, definition, edits } = structuredClone(design);
    requireValue(Object.hasOwn(profiles, host) && Array.isArray(edits) && edits.length, 'InvalidFormDesign', 'host/edits');
    const { key, agent } = profiles[host];
    const root = object(object(definition, 'definition')[key], key);
    const controls = new Map(), parents = new Map();
    const schemas = new Set(), stepChanges = new Map();
    const events = [];
    const changedBindings = new Set(), changedRootActions = new Set();
    const ambiguous = new Set();
    const register = (node, parent, added) => {
        // Keep unrelated legacy nodes opaque. Only an unambiguous ID can be targeted.
        const id = added ? text(node.id, 'control.id') : node.id;
        if (typeof id === 'string' && id) {
            if (controls.has(id)) {
                requireValue(!added, 'DuplicateControlId', id);
                ambiguous.add(id);
            }
            controls.set(id, node);
        }
        parents.set(node, parent);
        if (added) {
            changedBindings.add(node);
            const type = text(node.type, 'control.type');
            requireValue(dashboardControlTypes.includes(type), 'UnsupportedFormControl', type);
            schemas.add(type);
            if (record(node.attrs) && node.attrs.actions != null) {
                requireValue(Array.isArray(node.attrs.actions) && !node.attrs.actions.length, 'UseUpsertAction', String(id));
            }
        }
        if (added && node.children != null)
            requireValue(Array.isArray(node.children), 'InvalidFormArray', 'children');
        if (Array.isArray(node.children))
            for (const item of node.children) {
                if (added || record(item))
                    register(object(item, 'control'), node, added);
            }
    };
    for (const item of array(root, 'children'))
        if (record(item))
            register(item, root, false);
    function find(id) {
        const control = controls.get(text(id, 'controlId'));
        requireValue(!ambiguous.has(String(id)), 'DuplicateControlId', String(id));
        requireValue(control, 'UnknownFormControl', String(id));
        return control;
    }
    function lookup(owner, id) {
        const actions = owner === root ? root.actions : record(owner.attrs) ? owner.attrs.actions : null;
        if (!Array.isArray(actions))
            return;
        const matches = actions.filter(record).filter(a => a.id === id);
        requireValue(matches.length <= 1, 'DuplicateFormAction', id);
        return matches[0];
    }
    function resolve(owner, id) {
        for (let node = owner; node; node = parents.get(node)) {
            const action = lookup(node, id);
            if (action)
                return action;
        }
        throw new ProtocolError('UnknownFormAction', id);
    }
    const references = [];
    function checkSubmit(action, event) {
        if (event !== 'onLoad')
            requireValue(Array.isArray(action.steps) && action.steps.some(step => record(step) && step.type === 'submit' && record(step.attrs) && step.attrs.submitType === (event === 'onSubmit' ? '1' : '2')), 'MissingSubmitStep', event);
    }
    for (const edit of edits) {
        signal?.throwIfAborted();
        if (edit.kind === 'AppendControl') {
            exact(edit, ['kind', 'control'], ['parentId'], 'edit');
            const parent = edit.parentId === undefined ? root : find(edit.parentId);
            register(edit.control, parent, true);
            array(parent, 'children').push(edit.control);
        }
        else if (edit.kind === 'PatchControl') {
            exact(edit, ['kind', 'controlId', 'patch'], [], 'edit');
            const control = find(edit.controlId), patch = edit.patch;
            object(patch, 'patch');
            requireValue(!['id', 'type', 'children'].some(k => Object.hasOwn(patch, k))
                && (patch.attrs === undefined || record(patch.attrs) && !Object.hasOwn(patch.attrs, 'actions')), 'FormControlIdentityOrScopeChanged', edit.controlId);
            const type = canonicalFormControlType(text(control.type, 'control.type'));
            requireValue(dashboardControlTypes.includes(type), 'UnsupportedFormControl', type);
            schemas.add(type);
            if (record(patch.attrs) && ['control_action', 'control_event_rule', 'input_change_action'].some(k => Object.hasOwn(patch.attrs, k)))
                changedBindings.add(control);
            merge(control, patch);
        }
        else if (edit.kind === 'UpsertAction') {
            exact(edit, ['kind', 'action'], ['ownerControlId'], 'edit');
            const owner = edit.ownerControlId === undefined ? root : find(edit.ownerControlId);
            const kind = owner === root ? undefined : category(owner);
            requireValue(owner === root || kind, 'InvalidActionOwner', 'ownerControlId');
            if (owner === root && host === 'workflow.form')
                requireValue([1, 2, 3].includes(Number(definition.type)), 'InvalidFormActionHost', 'type');
            const action = edit.action;
            exact(action, ['id'], ['type', 'name', 'steps'], 'action');
            const id = text(action.id, 'action.id'), previous = lookup(owner, id);
            requireValue(previous || isNativeGuid(id), 'InvalidActionId', id);
            requireValue(action.type === undefined || action.type === kind, 'InvalidActionCategory', id);
            if (owner === root && action.steps !== undefined)
                changedRootActions.add(id);
            const next = { ...previous, ...action };
            if (kind)
                next.type = kind;
            else
                delete next.type;
            text(next.name, 'action.name');
            requireValue(Array.isArray(next.steps) && next.steps.length, 'MissingActionSteps', id);
            for (const step of next.steps) {
                const s = exact(step, ['type'], ['attrs', 'condition', 'continue', 'name'], 'step');
                const type = text(s.type, 'step.type');
                requireValue(formAuthoring.normalSteps[host].includes(type) || kind === 'list' && listSteps.includes(type)
                    || kind === 'coll' && dashboardCollectionStepTypes.some(t => t === type), 'UnsupportedFormStep', type);
                requireValue((s.condition === undefined || Array.isArray(s.condition)) && (s.continue === undefined || typeof s.continue === 'boolean'), 'InvalidFormStep', type);
                if (s.name !== undefined)
                    text(s.name, 'step.name');
                if (s.attrs !== undefined)
                    object(s.attrs, 'step.attrs');
                if (type === 'otheraction')
                    references.push({ owner, id: text(object(s.attrs, 'attrs').control_action, 'control_action') });
                if (action.steps !== undefined) {
                    const changes = stepChanges.get(type) ?? [];
                    changes.push(s);
                    stepChanges.set(type, changes);
                }
            }
            const actions = array(owner === root ? root : child(owner, 'attrs'), 'actions');
            if (previous)
                actions[actions.indexOf(previous)] = next;
            else
                actions.push(next);
        }
        else
            requireValue(edit.kind === 'BindAction', 'UnknownFormEdit', 'kind');
    }
    for (const { owner, id } of references)
        resolve(owner, id);
    for (const edit of edits)
        if (edit.kind === 'BindAction') {
            exact(edit, ['kind', 'actionId', 'event'], ['controlId'], 'edit');
            const { event, controlId } = edit, id = text(edit.actionId, 'actionId');
            if (controlId !== undefined) {
                const control = find(controlId);
                resolve(control, id);
                const type = canonicalFormControlType(text(control.type, 'control.type'));
                requireValue(dashboardControlTypes.includes(type), 'UnsupportedFormControl', type);
                schemas.add(type);
                events.push({ type, event });
                const attrs = child(control, 'attrs');
                requireValue(['control_action', 'input_change_action', 'control_event_rule'].includes(event), 'InvalidControlEvent', event);
                if (control.type === 'timer' && event === 'control_action')
                    Object.assign(child(attrs, 'gen'), { afterexp: '4', control_action: id });
                else {
                    attrs[event] = id;
                    if (event === 'control_action' && ['action_button', 'container'].includes(String(control.type)))
                        attrs['action-type'] = '1';
                }
            }
            else {
                const action = resolve(root, id);
                requireValue(['onLoad', 'onSubmit', 'onReject'].includes(event)
                    && (host !== 'workflow.form' || [1, 2, 3].includes(Number(definition.type)))
                    && (event !== 'onReject' || host === 'datalist.form' || host === 'workflow.form' && definition.type === 2), 'InvalidFormEvent', event);
                checkSubmit(action, event);
                child(root, 'formAction')[event] = id;
            }
        }
    if (record(root.formAction))
        for (const event of ['onSubmit', 'onReject']) {
            const id = root.formAction[event];
            if (typeof id === 'string' && changedRootActions.has(id))
                checkSubmit(resolve(root, id), event);
        }
    for (const control of changedBindings) {
        if (!record(control.attrs))
            continue;
        for (const key of ['control_action', 'control_event_rule', 'input_change_action']) {
            const value = control.attrs[key];
            if (typeof value === 'string' && value.trim())
                resolve(control, value);
        }
    }
    if (catalog) {
        async function load(profile, prefix, types) {
            const names = [...types];
            const result = new Map();
            if (!names.length)
                return result;
            const { allowedScopes } = await catalog.resolveInstruction(profile, signal);
            await Promise.all(names.map(async (type) => {
                const path = prefix + type + '/schema.json';
                const resource = await catalog.get(path, allowedScopes, signal);
                const attrs = JSON.parse(resource.content).configurations?.attrs?.properties;
                result.set(type, attrs ?? {});
            }));
            return result;
        }
        const controls = await load(agent, 'schemas/control/', schemas);
        for (const { type, event } of events) {
            requireValue(type === 'timer' && event === 'control_action' || Object.hasOwn(controls.get(type), event), 'InvalidControlEvent', type + '/' + event);
        }
        const actions = await load('ActionAgent', 'schemas/action/step/', stepChanges.keys());
        for (const [type, changes] of stepChanges)
            for (const step of changes) {
                if (record(step.attrs))
                    for (const name of Object.keys(step.attrs))
                        requireValue(Object.hasOwn(actions.get(type), name), 'InvalidFormStepProperty', type + '/' + name);
            }
    }
    return { status: 'Draft', remoteWrite: false, definition, changedPaths: ['/' + key] };
}
