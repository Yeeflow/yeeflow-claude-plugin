import { WorkflowGraphValidationError } from '../../../contracts/workflow-validation-error.js';
import { listWorkflowCaseLabel } from '../../../contracts/list-workflow-runtime-case.js';
import { listWorkflowInitialLayout } from '../../../contracts/list-workflow-layout.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { contentDigest } from '../../content-digest.js';
import { parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { validateWorkflowForms } from '../workflow/form.js';
import { evaluateWorkflowNodeFinalStages } from '../workflow/node-validation.js';
import { validateWorkflowVariables, workflowIdentifier } from '../workflow/variables.js';
import { validateConfirmedFields } from './confirmed-fields.js';
import { validateListFlowMappings, validateListNotifications, validateCompletedListWorkflowAssociations } from './workflow-associations.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { notificationDateFields, validateDateSettings } from './notification-trigger.js';
import { compileNotificationConditions, decodeNotificationConditions } from './notification-conditions.js';
import { normalizeListNotificationCreationRules } from './notification-definition.js';
export const LIST_WORKFLOW_NAME = 'T15 UAT List Workflow';
export const LIST_WORKFLOW_DESCRIPTION = 'UAT offline candidate only. Do not save, publish or start.';
export const LIST_WORKFLOW_RESOURCE_PATHS = [
    'schemas/datalist/listflowmapping/schema.json', 'samples/datalist/listflowmapping/new-item.json',
    'schemas/datalist/notification/schema.json', 'samples/datalist/notification/workflow-item-added.json',
    'samples/datalist/notification/workflow-item-changed.json', 'samples/datalist/notification/workflow-date-field.json',
    'schemas/workflow/variables/schema.json',
    ...['StartNoneEvent', 'EndNoneEvent', 'SequenceFlow'].flatMap(type => [
        `schemas/workflow/node/${type}/schema.json`, `samples/workflow/node/${type}/${type === 'EndNoneEvent' ? 'without-email' : 'default'}.json`
    ])
];
const json = (v) => { assertJson(v); return v; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
const nodeSample = (type) => `samples/workflow/node/${type}/${type === 'EndNoneEvent' ? 'without-email' : 'default'}.json`;
function resource(resources, path) {
    const matches = resources.filter(r => r.relativePath === path);
    requireValue(matches.length === 1, 'MissingBundleResource', path);
    const value = matches[0];
    requireValue(contentDigest(value.content) === value.contentHash, 'BundleResourceHashMismatch', path);
    return object(JSON.parse(value.content), path);
}
function sources(resources) {
    requireFixedResources(resources, LIST_WORKFLOW_RESOURCE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : 'Sample']));
}
function target(t) {
    exact(t, ['applicationId', 'listId', 'objectId', 'listType', 'workflowId', 'key'], [], 'target');
    for (const id of [t.applicationId, t.listId, t.objectId, t.workflowId])
        int64(id);
    requireValue([1, 16].includes(t.listType) && t.applicationId !== t.listId && /^[A-Za-z0-9_-]{1,100}$/.test(t.key), 'BundleOutsideScope', 'target');
    const identities = [t.objectId, t.workflowId];
    requireValue(new Set(identities).size === identities.length && identities.every(id => ![String(t.applicationId), String(t.listId)].includes(id)), 'BundleIdentityCollision', 'target');
}
function fields(values, listId) {
    validateConfirmedFields(values.filter(v => v.proof !== 'ListMetadata'), listId);
    const ids = new Set(), names = new Set();
    for (const { field, proof } of values) {
        if (proof === 'ListMetadata') {
            requireValue((field.ListID === listId || field.IsSystem === true && field.ListID === '0')
                && typeof field.FieldID === 'string' && field.FieldID.length > 0, 'BundleHostFieldMismatch', 'FieldID/ListID');
            text(field.Type, 'Type');
            text(field.InternalName, 'InternalName');
        }
        requireValue(!ids.has(field.FieldID) && !names.has(field.InternalName), 'BundleHostFieldMismatch', 'duplicate field');
        ids.add(field.FieldID);
        names.add(field.InternalName);
    }
    return [...values];
}
function triggerSettings(spec, bound, replay = false) {
    requireValue([1, 3, 4].includes(spec.type), 'BundleTriggerTypeInvalid', 'Type');
    requireValue((spec.type === 3) === (spec.date !== undefined), 'BundleTriggerSettingsMismatch', 'date');
    const resolve = (id) => {
        const found = bound.filter(f => f.field.FieldID === id);
        requireValue(found.length === 1, 'BundleTriggerFieldUnresolved', id);
        return found[0].field;
    };
    let settings = {};
    if (spec.type === 1)
        requireValue(spec.fieldIds === undefined, 'BundleTriggerSettingsMismatch', 'fieldIds');
    else if (spec.type === 3) {
        const date = spec.date;
        exact(date, ['fieldId', 'direction', 'days'], ['time', 'check'], 'date');
        requireValue(spec.fieldIds === undefined, 'BundleTriggerSettingsMismatch', 'fieldIds');
        const field = resolve(date.fieldId);
        // Earlier Bundle callers supplied the SDK date alias with a Datetime storage field.
        const eligible = (replay || field.Type === 'date') && field.FieldType === 'Datetime' ? [field.InternalName] : notificationDateFields([field]);
        requireValue(eligible.length === 1, 'BundleTriggerSettingsMismatch', 'date.fieldId');
        settings = { Duedate: field.InternalName, Type: date.direction, Day: date.days,
            ...(date.check !== undefined && { IsCheck: date.check }), ...(date.time !== undefined && { Time: date.time }) };
        // Older snapshots carried a valid clock time even when its checkbox was off.
        const legacyClock = replay && field.FieldType === 'Datetime' && date.check === false && !!date.time;
        validateDateSettings(legacyClock ? { ...settings, IsCheck: true } : settings, eligible);
    }
    else if (spec.fieldIds === null) {
        settings = { Type: 1, Fields: null };
    }
    else {
        requireValue(Array.isArray(spec.fieldIds) && spec.fieldIds.length > 0 && new Set(spec.fieldIds).size === spec.fieldIds.length, 'BundleTriggerFieldsRequired', 'fieldIds');
        settings = { Type: 2, Fields: spec.fieldIds.map(id => {
                const field = resolve(id);
                requireValue(replay || field.Type !== 'flowstatus', 'BundleTriggerSettingsMismatch', 'fieldIds');
                return field.InternalName;
            }) };
    }
    return settings;
}
function validateInitiator(name, bound) {
    requireValue(name === 'CreatedBy' || name === 'ModifiedBy'
        || bound.some(({ field }) => field.Type === 'identity-picker' && field.InternalName === name), 'BundleTriggerInitiatorInvalid', 'RunAsUser');
}
function compileConditions(conditions, bound) {
    const rows = compileNotificationConditions(conditions, bound.map(b => b.field));
    return rows.length ? { Type: 2, Data: rows } : { Type: 1, Data: '' };
}
export function prepareListWorkflowTrigger(spec, t, bound, replay = false) {
    exact(spec, ['id', 'title', 'type', 'conditions'], ['fieldIds', 'date', 'runAsUser', 'status'], 'trigger');
    int64(spec.id);
    text(spec.title, 'title');
    const settings = triggerSettings(spec, bound, replay);
    if (spec.runAsUser !== undefined)
        validateInitiator(spec.runAsUser, bound);
    requireValue(spec.status === undefined || spec.status === 0 || spec.status === 1, 'InvalidNotificationStatus', 'status');
    const normalized = normalizeListNotificationCreationRules({ Rules: settings, ...(spec.runAsUser !== undefined && { RunAsUser: spec.runAsUser }) }, true, spec.type);
    requireValue(normalized.normalized, 'BundleTriggerSettingsMismatch', 'Rules');
    return { ID: spec.id, CategoryID: t.objectId, ListID: t.listId, Title: spec.title, SendType: 16, Type: spec.type,
        From: '', Subject: '', Content: '', Status: spec.status ?? 1, Rules: { Rules: normalized.rules.Rules,
            Conditions: compileConditions(spec.conditions, bound), RunAsUser: normalized.rules.RunAsUser } };
}
function readConditions(value, bound) {
    const conditions = exact(value.Rules.Conditions, ['Type', 'Data'], [], 'Conditions');
    if (conditions.Type === 1 && conditions.Data === '')
        return [];
    requireValue(conditions.Type === 2 && Array.isArray(conditions.Data) && conditions.Data.length > 0, 'BundleConditionsUnavailable', 'Conditions');
    return decodeNotificationConditions(conditions.Data, bound.map(b => b.field));
}
function readSettings(value, bound) {
    const settings = object(value.Rules.Rules, 'Rules.Rules');
    const fieldIds = value.Type === 4 ? (() => {
        if (settings.Type === 1 && settings.Fields === null)
            return null;
        requireValue(settings.Type === 2 && Array.isArray(settings.Fields), 'BundleTriggerSettingsMismatch', 'Fields');
        return settings.Fields.map(name => {
            const f = bound.filter(b => b.field.InternalName === name);
            requireValue(f.length === 1, 'BundleTriggerFieldUnresolved', 'Fields');
            return f[0].field.FieldID;
        });
    })() : undefined;
    const date = value.Type === 3 ? (() => {
        const matching = bound.filter(entry => entry.field.InternalName === settings.Duedate);
        requireValue(matching.length === 1, 'BundleTriggerFieldUnresolved', 'Rules.Duedate');
        return { fieldId: matching[0].field.FieldID, direction: settings.Type, days: settings.Day,
            ...(settings.Time !== undefined && { time: settings.Time }), ...(settings.IsCheck !== undefined && { check: settings.IsCheck }) };
    })() : undefined;
    return { type: value.Type, ...(fieldIds !== undefined && { fieldIds }), ...(date ? { date } : {}) };
}
function triggerSpec(value, bound) {
    return { id: value.ID, title: value.Title, status: value.Status, runAsUser: value.Rules.RunAsUser,
        conditions: readConditions(value, bound), ...readSettings(value, bound) };
}
export function replaceListWorkflowConditions(value, target, bound, conditions) {
    requireValue(value.CategoryID === target.objectId && value.ListID === target.listId, 'DanglingBundleTrigger', 'CategoryID/ListID');
    return compileConditions(conditions, bound);
}
export function editListWorkflowTrigger(value, bound, patch) {
    exact(patch, [], ['title', 'status', 'fieldIds', 'date', 'runAsUser', 'conditions'], 'triggerEdit');
    const next = structuredClone(value);
    if (patch.title !== undefined)
        next.Title = text(patch.title, 'title');
    if (patch.status !== undefined)
        next.Status = patch.status;
    if (patch.runAsUser !== undefined)
        next.Rules.RunAsUser = patch.runAsUser;
    if (patch.conditions !== undefined)
        next.Rules.Conditions = compileConditions(patch.conditions, bound);
    if (patch.fieldIds !== undefined || patch.date !== undefined) {
        const settings = triggerSettings({ ...patch, type: value.Type }, bound);
        const retained = { ...next.Rules.Rules };
        for (const key of value.Type === 3 ? ['Duedate', 'Day', 'Type', 'IsCheck', 'Time'] : ['Type', 'Fields'])
            delete retained[key];
        next.Rules.Rules = { ...retained, ...settings };
    }
    return next;
}
function validateTrigger(value, t, bound, prior) {
    int64(value.ID);
    requireValue(value.CategoryID === t.objectId && value.ListID === t.listId, 'DanglingBundleTrigger', 'CategoryID/ListID');
    requireValue(value.SendType === 16 && value.From === '' && value.Subject === '' && value.Content === ''
        && !Object.hasOwn(value, 'Receiver'), 'BundleTriggerMismatch', 'trigger');
    if (!prior) {
        const expected = prepareListWorkflowTrigger(triggerSpec(value, bound), t, bound, true);
        requireValue(same(value.Rules, expected.Rules), 'BundleTriggerMismatch', 'Rules');
        return;
    }
    // The host can retain expressions and extensions that are not authored by this SDK.
    // Only edited parts are recompiled. The execution entry verifies the complete baseline against the read.
    requireValue(prior.Type === value.Type, 'BundleTriggerTypeInvalid', 'Type');
    const expected = structuredClone(prior.Rules);
    if (value.Rules.RunAsUser !== prior.Rules.RunAsUser) {
        validateInitiator(value.Rules.RunAsUser, bound);
        expected.RunAsUser = value.Rules.RunAsUser;
    }
    if (!same(value.Rules.Conditions ?? null, prior.Rules.Conditions ?? null))
        expected.Conditions = compileConditions(readConditions(value, bound), bound);
    if (!same(value.Rules.Rules, prior.Rules.Rules)) {
        const { type: _type, ...patch } = readSettings(value, bound);
        expected.Rules = editListWorkflowTrigger(prior, bound, patch).Rules.Rules;
    }
    requireValue(same(value.Rules, expected), 'BundleTriggerMismatch', 'Rules');
}
// Only unchanged Designer properties are eligible for legacy validation.
function designerValidationNodes(nodes, baseline) {
    const prior = new Map(baseline.map(node => [node.id, node]));
    return nodes.map(node => {
        const old = prior.get(node.id);
        if (!['SetVariableTask', 'QueryData'].includes(node.stencil.id) || !old || old.stencil.id !== node.stencil.id || !same(old.properties, node.properties))
            return node;
        const properties = structuredClone(node.properties);
        if (node.stencil.id === 'SetVariableTask' && properties.data === null)
            delete properties.data;
        if (node.stencil.id === 'QueryData') {
            if (Array.isArray(properties.sorts) && !properties.sorts.length)
                delete properties.sorts;
            const result = properties.result;
            if (result && typeof result === 'object' && !Array.isArray(result)) {
                for (const key of ['pageIndex', 'pageSize']) {
                    const value = result[key];
                    if (typeof value === 'number' && Number.isSafeInteger(value))
                        result[key] = { type: 0, value };
                }
            }
        }
        return { ...node, properties };
    });
}
export function validateListWorkflowBundle(bundle, t, values, resources, preserved) {
    assertJson(bundle);
    target(t);
    sources(resources);
    const bound = fields(values, t.listId);
    exact(bundle, ['Workflow', 'Mapping', 'Triggers'], [], 'bundle');
    const w = bundle.Workflow, m = bundle.Mapping, body = w.definitionJson;
    requireValue(w.id === t.workflowId && w.key === t.key && w.workflowType === 1 && body.workflowType === 1 && body.graphver === 2, 'BundleWorkflowIdentityMismatch', 'Workflow');
    requireValue(typeof w.Name === 'string' && w.Name.trim().length > 0 && typeof w.Description === 'string', 'BundleWorkflowOutsideScope', 'Name/Description');
    requireValue(m.ID === t.objectId && m.ListID === t.listId, 'DanglingBundleMapping', 'Mapping');
    requireValue(Array.isArray(bundle.Triggers), 'BundleCompleteTriggersRequired', 'Triggers');
    validateListFlowMappings([m], [w]);
    validateListNotifications(bundle.Triggers, [m]);
    validateCompletedListWorkflowAssociations([m], [w], bundle.Triggers);
    // Validate a canonical projection only. Never rewrite the Designer's stored defaults.
    const variables = preserved ? structuredClone(body.variables) : body.variables;
    if (preserved && Array.isArray(variables?.basic) && Array.isArray(preserved.Workflow.definitionJson.variables.basic)) {
        const prior = new Map(preserved.Workflow.definitionJson.variables.basic.map(v => [v?.id, v]));
        for (const v of variables.basic) {
            const old = prior.get(v?.id);
            if (v?.type === 'number' && v.value === 0 && old?.type === 'number' && old.value === 0)
                v.value = null;
        }
    }
    validateWorkflowVariables(variables, false, resources);
    requireValue(Array.isArray(body.pageurls)
        && Array.isArray(body.childshapes), 'BundleDefinitionInvalid', 'pageurls/childshapes');
    const existing = new Map(preserved?.Workflow.definitionJson.pageurls.map(form => [form.id, form]));
    const seen = new Set();
    const changed = body.pageurls.filter(form => {
        object(form, 'pageurls');
        const id = parseNativeGuidExact(text(form.id, 'pageurls.id'), 'D');
        requireValue(id && id !== '00000000-0000-0000-0000-000000000000', 'InvalidWorkflowFormId', form.id);
        requireValue(!seen.has(id), 'DuplicateWorkflowForm', form.id);
        seen.add(id);
        requireValue(form.type === 2 || form.type === 5, 'InvalidWorkflowFormType', form.id);
        const prior = existing.get(form.id);
        existing.delete(form.id);
        if (prior && same(form, prior))
            return false;
        requireValue(!prior || prior.type === form.type, 'InvalidWorkflowFormType', form.id);
        requireValue(object(form.formdef, 'formdef').pagetype === form.type, 'InvalidWorkflowFormType', form.id);
        return true;
    });
    requireValue(!existing.size, 'BundleFormRemovalUnsupported', 'pageurls');
    const owningListFields = bound.map(item => item.field);
    if (changed.length)
        validateWorkflowForms(changed, variables, true, { resources }, 1, owningListFields);
    const pages = body.pageurls.map(({ id, type }) => ({ id, type }));
    const nodes = preserved ? designerValidationNodes(body.childshapes, preserved.Workflow.definitionJson.childshapes) : body.childshapes;
    const issues = new Map();
    const graph = evaluateWorkflowNodeFinalStages(nodes, resources, { workflowType: 1, variables, pages, owningListFields }, {}, (issue, index) => issues.set(index, issue));
    if (!preserved)
        requireValue(graph.valid, 'WorkflowNodeValidationFailed', graph.errors.join('; '));
    if (!graph.valid)
        throw new WorkflowGraphValidationError('WorkflowNodeValidationFailed', graph.errors.map((hint, index) => issues.get(index) ?? { path: '/childshapes', hint }), 'The graph failed Builder node validation.');
    for (const node of body.childshapes) {
        if (node.position || node.stencil.id !== 'SequenceFlow')
            requireValue(node.position && Number.isFinite(node.position.x) && Number.isFinite(node.position.y), 'BundlePositionInvalid', node.id);
    }
    const events = body.childshapes.filter(node => node.stencil.id !== 'SequenceFlow');
    for (let i = 0; i < events.length; i++)
        for (let j = i + 1; j < events.length; j++)
            requireValue(Math.hypot(events[i].position.x - events[j].position.x, events[i].position.y - events[j].position.y) >= listWorkflowInitialLayout.eventDiameter, 'BundleEventsOverlap', 'childshapes.position');
    const ids = [t.objectId, t.workflowId, ...bound.map(f => f.field.FieldID)], titles = new Set();
    for (const value of bundle.Triggers) {
        requireValue(!ids.includes(value.ID) && ![String(t.applicationId), String(t.listId)].includes(value.ID), 'BundleTriggerIdentityCollision', 'ID');
        ids.push(value.ID);
        const name = text(value.Title, 'Title').trim().toLowerCase();
        requireValue(name.length > 0 && !titles.has(name), 'BundleTriggerTitleCollision', 'Title');
        titles.add(name);
        const prior = preserved?.Triggers.find(item => item.ID === value.ID);
        validateTrigger(value, t, bound, prior);
    }
}
export function prepareListWorkflowBundle(input, mode = 'create') {
    exact(input, ['target', 'fields', 'triggers', 'resources'], ['nodeIds', 'name', 'description', 'definitionJson', 'mapping'], 'input');
    target(input.target);
    sources(input.resources);
    if (input.mapping)
        exact(input.mapping, ['title', 'setting'], ['description'], 'mapping');
    const bound = fields(input.fields, input.target.listId);
    requireValue(input.definitionJson === undefined ? input.nodeIds !== undefined : input.nodeIds === undefined, 'AmbiguousBundleConstruction', 'input');
    if (input.nodeIds)
        requireValue(input.nodeIds.length === 3 && new Set(input.nodeIds).size === 3, 'BundleNodeIdentityCollision', 'nodeIds');
    const nodes = input.definitionJson ? structuredClone(input.definitionJson.childshapes) : ['StartNoneEvent', 'EndNoneEvent', 'SequenceFlow'].map((type, i) => {
        workflowIdentifier(input.nodeIds[i], 'nodeIds');
        const node = structuredClone(resource(input.resources, nodeSample(type)));
        node.id = input.nodeIds[i];
        node.resourceid = node.id;
        if (type === 'StartNoneEvent' || type === 'EndNoneEvent')
            node.position = { ...listWorkflowInitialLayout[type] };
        for (const key of ['incoming', 'outgoing', 'source', 'target'])
            delete node[key];
        return node;
    });
    const ref = (n) => ({ id: n.id, resourceid: n.resourceid });
    if (!input.definitionJson) {
        nodes[0].outgoing = [ref(nodes[2])];
        nodes[1].incoming = [ref(nodes[2])];
        nodes[2].source = ref(nodes[0]);
        nodes[2].target = ref(nodes[1]);
    }
    const label = listWorkflowCaseLabel(input.target.key);
    const mapping = resource(input.resources, 'samples/datalist/listflowmapping/new-item.json');
    const definition = {
        Workflow: { id: input.target.workflowId, key: input.target.key, Name: input.name ?? label?.name ?? LIST_WORKFLOW_NAME, Description: input.description ?? label?.description ?? LIST_WORKFLOW_DESCRIPTION, workflowType: 1,
            definitionJson: input.definitionJson ? structuredClone(input.definitionJson) : { variables: { basic: [], listref: [], filter: [], tempVars: [] }, pageurls: [], childshapes: nodes, workflowType: 1, graphver: 2 } },
        Mapping: { ID: input.target.objectId, ListID: input.target.listId, Title: input.mapping?.title ?? input.name ?? label?.name ?? LIST_WORKFLOW_NAME,
            Description: input.mapping?.description ?? input.description ?? label?.description ?? LIST_WORKFLOW_DESCRIPTION,
            DefKey: input.target.key, Setting: input.mapping?.setting ?? text(mapping.Setting, 'Mapping.Setting') },
        Triggers: input.triggers.map(spec => prepareListWorkflowTrigger(spec, input.target, bound, mode === 'restore'))
    };
    validateListWorkflowBundle(definition, input.target, input.fields, input.resources);
    return deepFreeze({ kind: 'ListWorkflowBundleCandidate', operation: 'Create', target: structuredClone(input.target), definition,
        fields: structuredClone(input.fields), resources: structuredClone(input.resources),
        ...(input.name === undefined && input.description === undefined && input.definitionJson === undefined && input.mapping === undefined ? {} : { creation: {
                ...(input.name === undefined ? {} : { name: input.name }), ...(input.description === undefined ? {} : { description: input.description }),
                ...(input.definitionJson === undefined ? {} : { definitionJson: structuredClone(input.definitionJson) }),
                ...(input.mapping === undefined ? {} : { mapping: structuredClone(input.mapping) })
            } }), diff: [{ path: '/WorkflowBundle', after: json(definition) }] });
}
/** Reconstruct the approved Create shape; validation alone permits inert baseline extensions for Update. */
export function rebuildListWorkflowBundleCreate(prepared) {
    validateListWorkflowBundle(prepared.definition, prepared.target, prepared.fields, prepared.resources);
    const bound = fields(prepared.fields, prepared.target.listId);
    return prepareListWorkflowBundle({ target: prepared.target, fields: prepared.fields, resources: prepared.resources,
        ...prepared.creation, ...(prepared.creation?.definitionJson ? {} : { nodeIds: prepared.definition.Workflow.definitionJson.childshapes.map(node => node.id) }),
        triggers: prepared.definition.Triggers.map(value => triggerSpec(value, bound)) }, 'restore');
}
/** Title-only offline edit retains every trigger, workflow identity and unknown JSON value. */
export function prepareListWorkflowBundleUpdate(t, baseline, values, resources, triggerId, title) {
    validateListWorkflowBundle(baseline, t, values, resources);
    const definition = structuredClone(baseline), index = definition.Triggers.findIndex(v => v.ID === triggerId);
    requireValue(index >= 0 && baseline.Triggers[index].Title !== title, 'BundleTriggerUpdateUnresolved', 'triggerId/title');
    text(title, 'title');
    definition.Triggers[index].Title = title;
    validateListWorkflowBundle(definition, t, values, resources);
    return deepFreeze({ kind: 'ListWorkflowBundleCandidate', operation: 'Update', target: structuredClone(t), definition, baseline: structuredClone(baseline),
        fields: structuredClone(values), resources: structuredClone(resources),
        diff: [{ path: '/Triggers/' + index + '/Title', before: baseline.Triggers[index].Title, after: title }] });
}
/** Separate Notification edit carries no Workflow body; no new trigger or identity is allocated. */
export function prepareWorkflowTriggerUpdate(t, baseline, values, resources, triggerId, title) {
    const prepared = prepareListWorkflowBundleUpdate(t, baseline, values, resources, triggerId, title);
    return deepFreeze({ kind: 'WorkflowTriggerCandidate', definition: prepared.definition.Triggers.find(v => v.ID === triggerId),
        diff: [{ path: '/Title', before: baseline.Triggers.find(v => v.ID === triggerId).Title, after: title }] });
}
