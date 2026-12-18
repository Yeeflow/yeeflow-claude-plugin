import { isNativeHost } from '../contracts/native-host.js';
import { listWorkflowInitialLayout } from '../contracts/list-workflow-layout.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { editListWorkflowTrigger, prepareListWorkflowTrigger, replaceListWorkflowConditions, rebuildListWorkflowBundleCreate, prepareListWorkflowBundleUpdate, validateListWorkflowBundle } from '../core/index.js';
import { parseMcpBody, validateWorkflowBundleCarrier, encodeWorkflowTriggerCandidate, decodeNotificationRules } from '../adapters/index.js';
import { contentHash } from './content-hash.js';
import policies from '../contracts/list-workflow-store-policies.generated.js';
import { compressMarkedWorkflowResource, readWorkflowResource, WORKFLOW_RESOURCE_MARKER } from './workflow-resource-container.js';
import facts from '../contracts/list-workflow-native-codec.generated.js';
import submitPolicy from '../contracts/list-workflow-native-submit.generated.js';
import pins from '../contracts/native-bundle.generated.js';
deepFreeze(facts);
deepFreeze(pins);
deepFreeze(submitPolicy);
requireValue(facts.marker === WORKFLOW_RESOURCE_MARKER, 'WorkflowNativeMarker', 'facts.marker');
export const listWorkflowNativeFactsHash = contentHash({ codec: facts, submission: submitPolicy, layout: listWorkflowInitialLayout });
const json = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(json(a)) === canonicalJson(json(b));
const nullableSystemFieldProperties = new Set(['CreatedBy', 'ModifiedBy', 'DefaultValue', 'Ext1', 'Ext2', 'Ext3']);
function appId(publication) {
    exact(publication, ['kind', 'formatVersion', 'environment', 'endpoint', 'host', 'pluginVersion', 'sdkVersion', 'protocolVersion',
        'manifestHash', 'configurationHash', 'parameters'], [], 'publication');
    text(publication.pluginVersion, 'pluginVersion');
    sha256(publication.manifestHash);
    sha256(publication.configurationHash);
    exact(publication.parameters, ['appId'], [], 'parameters');
    requireValue(publication.kind === 'AppPluginPublication' && publication.formatVersion === '1.0' && publication.environment === 'uat'
        && isNativeHost(publication.host) && publication.endpoint === pins.endpoint && publication.sdkVersion === '0.1.0' && publication.protocolVersion === '1.0'
        && Number.isInteger(publication.parameters.appId) && publication.parameters.appId > 0 && publication.parameters.appId <= 999, 'BundlePublicationMismatch', 'publication');
    return publication.parameters.appId;
}
function unknownGuard(target, bundle, definitionResourceId) {
    const blocked = [facts.unknownCase.mappingId, facts.unknownCase.workflowId, facts.unknownCase.definitionResourceId, ...facts.unknownCase.triggerIds];
    const ids = [target.objectId, target.workflowId, definitionResourceId, ...bundle.Triggers.map(t => t.ID)];
    requireValue(!ids.some(id => id !== undefined && blocked.includes(id)), 'BundleUnknownActionLocked', 'originalUnknownIdentifiers');
}
function hostContext(reads, target, fields, publication) {
    exact(reads, ['metadata', 'listInfo'], [], 'hostReads');
    const metadata = object(parseMcpBody(reads.metadata), 'metadata'), info = object(metadata.Data, 'metadata.Data');
    const list = object(parseMcpBody(reads.listInfo), 'listInfo'), definition = object(list.Data, 'listInfo.Data');
    const configured = appId(publication);
    requireValue(metadata.Status === 0 && list.Status === 0 && info.AppId === configured && definition.AppID === configured
        && info.ListSetId === target.applicationId && info.ListId === target.listId && definition.ListID === target.listId
        && [1, 16].includes(target.listType) && info.Type === target.listType && definition.Type === target.listType && Array.isArray(info.Fields), 'BundleHostContextMismatch', 'metadata/listInfo');
    const seen = new Set();
    const nativeFields = info.Fields.map(value => {
        const field = structuredClone(object(object(value, 'field').Definition, 'field.Definition'));
        if (typeof field.Rules === 'string')
            field.Rules = JSON.parse(field.Rules);
        if (field.Rules === null)
            field.Rules = {};
        object(field.Rules, 'Rules');
        assertJson(field);
        const system = facts.systemFieldSentinels.find(value => value.FieldID === field.FieldID);
        const id = system ? system.FieldID : int64(field.FieldID, 'FieldID');
        requireValue(!seen.has(id), 'BundleHostFieldMismatch', `FieldID=${id}, duplicate FieldID`);
        if (system) {
            const sentinel = system;
            const differences = [...new Set([...Object.keys(field), ...Object.keys(sentinel)])].sort().filter(key => {
                // Current metadata may emit empty optional properties that the captured system fields omit.
                if (key === 'Created' || (nullableSystemFieldProperties.has(key) && field[key] === null && !Object.hasOwn(sentinel, key)))
                    return false;
                return !Object.hasOwn(field, key) || !Object.hasOwn(sentinel, key) || !same(field[key], sentinel[key]);
            });
            requireValue(differences.length === 0, 'BundleHostFieldMismatch', `FieldID=${id}, properties=${differences.join(',')}`);
        }
        else {
            requireValue(field.ListID === target.listId, 'BundleHostFieldMismatch', `FieldID=${id}, properties=ListID`);
        }
        seen.add(id);
        return field;
    });
    for (const bound of fields) {
        const matches = nativeFields.filter(field => field.FieldID === bound.field.FieldID);
        requireValue(matches.length === 1, 'BundleHostFieldMismatch', bound.field.FieldID);
        if (bound.proof === 'ListMetadata') {
            requireValue(same(matches[0], bound.field) && nativeFields.filter(f => f.InternalName === bound.field.InternalName).length === 1, 'BundleHostFieldMismatch', bound.field.FieldID);
            continue;
        }
        for (const key of ['ListID', 'FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'DisplayName', 'Type', 'Rules', 'IsSystem', 'IsUnique', 'Status'])
            requireValue(same(matches[0][key], bound.field[key]), 'BundleHostFieldMismatch', key);
        if (Object.hasOwn(matches[0], 'IsFilter'))
            requireValue(typeof matches[0].IsFilter === 'boolean' && matches[0].IsFilter === bound.field.IsFilter, 'BundleHostFieldMismatch', 'IsFilter');
        if (Object.hasOwn(matches[0], 'DefaultValue'))
            requireValue(same(matches[0].DefaultValue, bound.field.DefaultValue), 'BundleHostFieldMismatch', 'DefaultValue');
    }
    return { listInfo: json(definition), listFields: nativeFields, appId: configured };
}
/** Resolve previously saved fields from the target list read, retaining their actual provenance. */
export function bindListWorkflowTriggerFields(input, reads, publication) {
    const ids = new Set();
    function collect(conditions) {
        for (const condition of conditions) {
            if (condition.fieldId)
                ids.add(condition.fieldId);
            if (condition.rightFieldId)
                ids.add(condition.rightFieldId);
            if (condition.conditions)
                collect(condition.conditions);
        }
    }
    for (const trigger of input.triggers) {
        for (const id of trigger.fieldIds ?? [])
            ids.add(id);
        if (trigger.date)
            ids.add(trigger.date.fieldId);
        collect(trigger.conditions);
    }
    for (const { field } of input.fields)
        ids.delete(field.FieldID);
    const withForms = input.definitionJson?.pageurls?.length;
    const initiators = new Set(input.triggers.map(t => t.runAsUser).filter(name => name && !['CreatedBy', 'ModifiedBy'].includes(name)));
    if (!ids.size && !withForms && !initiators.size)
        return input;
    const context = hostContext(reads, input.target, input.fields, publication);
    const fields = [...input.fields];
    if (withForms || initiators.size) {
        for (const field of context.listFields)
            if ((withForms || initiators.has(field.InternalName)) && field.ListID === input.target.listId && !fields.some(item => item.field.FieldID === field.FieldID))
                ids.add(field.FieldID);
    }
    for (const id of ids) {
        const field = context.listFields.find(f => f.FieldID === id);
        requireValue(field, 'BundleTriggerFieldUnresolved', id);
        fields.push({ proof: 'ListMetadata', field: field });
    }
    return { ...input, fields };
}
export function compressListWorkflowDefinition(definition, signal) {
    signal?.throwIfAborted();
    assertJson(definition);
    requireSubmitRoot(definition);
    requireValue(definition.workflowType === 1 && definition.graphver === 2, 'BundleNativeType', 'definition');
    return compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + '\n', signal);
}
/** Decoding is not native acceptance, graph validation or a saved identity. */
export function decodeListWorkflowDefinition(encoded, signal) {
    const decoded = readWorkflowResource(encoded, signal), definition = object(JSON.parse(decoded.text), 'definition');
    assertJson(definition);
    signal?.throwIfAborted();
    return deepFreeze({ encoding: decoded.encoding, definition });
}
function logicalGraph(definition) {
    requireValue((definition.workflowType === undefined || definition.workflowType === 1)
        && (definition.graphver === undefined || definition.graphver === 2), 'BundleNativeType', 'workflowType/graphver');
    const variables = object(definition.variables, 'variables');
    exact(variables, ['basic', 'listref'], ['filter', 'tempVars'], 'variables');
    return { childshapes: structuredClone(definition.childshapes),
        pageurls: structuredClone(definition.pageurls), variables: { ...structuredClone(variables), filter: variables.filter ?? [], tempVars: variables.tempVars ?? [] },
        workflowType: 1, graphver: 2 };
}
function projectCarrier(baseline) {
    const w = baseline.Workflow, m = baseline.Mapping;
    const decoded = decodeListWorkflowDefinition(w.DefResource).definition;
    return { Workflow: { id: w.ProcModelID, key: w.Key, Name: w.Name, Description: (w.Description ?? ''),
            workflowType: 1, definitionJson: logicalGraph(decoded) }, Mapping: { ...structuredClone(m), Description: (w.Description ?? '') },
        Triggers: baseline.Triggers.map(value => {
            const trigger = structuredClone(value);
            if (trigger.Receiver != null)
                requireValue(typeof trigger.Receiver === 'string'
                    && same(JSON.parse(trigger.Receiver), { Identities: [], ListDefs: [] }), 'BundleNativeReceiverUnsupported', 'Receiver');
            delete trigger.Receiver;
            trigger.From ??= '';
            trigger.Rules = decodeNotificationRules(value.Rules);
            return trigger;
        }) };
}
/** Projection is for validation only. The raw baseline, compression and rule strings remain unchanged. */
export function projectNativeListWorkflowBaseline(baseline, target, fields, hostReads, publication) {
    assertJson(baseline);
    exact(baseline, ['Workflow', 'Mapping', 'Triggers'], [], 'baseline');
    unknownGuard(target, baseline, baseline.Workflow.DefResourceID);
    const logical = projectCarrier(baseline), context = hostContext(hostReads, target, fields, publication);
    requireValue(baseline.Workflow.AppID === context.appId && baseline.Workflow.WorkflowType === 1
        && baseline.Workflow.ListID === target.listId && baseline.Workflow.ProcModelID === target.workflowId && baseline.Workflow.Key === target.key
        && baseline.Mapping.ID === target.objectId && baseline.Mapping.ListID === target.listId && baseline.Mapping.DefKey === target.key
        && baseline.Workflow.Deployed === false && [0, 1].includes(baseline.Workflow.Status), 'BundleNativeBaselineScope', 'Workflow');
    validateNativeEnvelope(decodeListWorkflowDefinition(baseline.Workflow.DefResource).definition, logical, target, fields, hostReads, publication);
    return logical;
}
function validateNativeEnvelope(definition, logical, target, fields, hostReads, publication) {
    assertJson(definition);
    const context = hostContext(hostReads, target, fields, publication);
    exact(definition, ['childshapes', 'pageurls', 'variables', 'ProcModelAppID', 'ProcModelListID', 'ProcModelListSetID', 'AppListSetID'], ['listInfo', 'listFields', 'workflowType', 'graphver', 'defkey', 'flowPage', 'iconURL', 'lineType', 'graphposition', 'graphzoom', 'ext'], 'definition');
    if (definition.ext !== undefined)
        object(definition.ext, 'definition.ext');
    requireValue(definition.ProcModelAppID === context.appId && definition.ProcModelListID === target.listId
        && definition.ProcModelListSetID === target.applicationId && definition.AppListSetID === target.applicationId
        && (definition.defkey === undefined || definition.defkey === target.key), 'BundleNativeIdentity', 'root');
    for (const key of submitPolicy.prohibitedResourceRootKeys)
        if (Object.hasOwn(definition, key))
            requireValue(same(definition[key], context[key]), 'BundleNativeHostContextMismatch', key);
    requireValue(same(logicalGraph(definition), logical.Workflow.definitionJson), 'BundleNativeGraphMismatch', 'graph');
    for (const key of ['flowPage', 'iconURL', 'lineType', 'graphzoom'])
        if (definition[key] !== undefined)
            requireValue(same(definition[key], facts.rootTemplate[key]), 'BundleNativeEnvelopeUnsupported', key);
    if (definition.graphposition !== undefined) {
        const position = exact(definition.graphposition, ['x', 'y', 'width', 'height'], [], 'graphposition');
        requireValue(Object.values(position).every(value => typeof value === 'number' && Number.isFinite(value)), 'BundleNativeEnvelopeUnsupported', 'graphposition');
        const { x, y, width, height } = position;
        requireValue(width > 0 && height > 0, 'BundleNativeViewportInvalid', 'graphposition');
        for (const node of logical.Workflow.definitionJson.childshapes)
            if (node.stencil.id !== 'SequenceFlow')
                requireValue(node.position && node.position.x >= x && node.position.y >= y
                    && node.position.x + listWorkflowInitialLayout.eventDiameter <= x + width
                    && node.position.y + listWorkflowInitialLayout.eventDiameter <= y + height, 'BundleNativeEventOutsideViewport', node.id);
    }
}
function requireSubmitRoot(definition) {
    for (const key of submitPolicy.prohibitedResourceRootKeys)
        requireValue(!Object.hasOwn(definition, key), 'BundleNativeReadContextInRequest', key);
}
/** Complete finite Type1 graph, field, trigger and native envelope preflight. */
export function validateNativeListWorkflowDefinition(definition, logical, target, fields, hostReads, publication, resources) {
    requireSubmitRoot(definition);
    validateListWorkflowBundle(logical, target, fields, resources);
    validateNativeEnvelope(definition, logical, target, fields, hostReads, publication);
}
function nativeCandidate(operation, logical, definition, bundle, baseline, parent) {
    const Mode = operation === 'Create' ? 'Create' : 'Update';
    const request = { applicationId: logical.target.applicationId, listId: logical.target.listId, kind: 'WorkflowBundle',
        input: { Mode: Mode, ObjectId: logical.target.objectId, Definition: { WorkflowBundle: bundle } } };
    const schema = Mode === 'Create' ? pins.createOperation.InputSchema : pins.updateOperation.InputSchema;
    const projected = structuredClone(request), b = projected.input.Definition.WorkflowBundle;
    for (const t of b.Triggers) {
        if (t.From == null)
            t.From = '';
        delete t.Receiver;
    }
    validateWorkflowBundleCarrier(projected, logical.target, Mode, schema, baseline ?? undefined);
    requireValue(bundle.Workflow.Deployed === false, 'BundleSaveOnlyRequired', 'Deployed');
    int64(bundle.Workflow.DefResourceID, 'DefResourceID');
    requireValue(![logical.target.applicationId, logical.target.listId, logical.target.objectId, logical.target.workflowId,
        ...bundle.Triggers.map(t => t.ID)].includes(bundle.Workflow.DefResourceID), 'BundleNativeIdentity', 'DefResourceID');
    if (parent)
        checkListWorkflowSavedParent(parent, logical.target, baseline);
    else
        unknownGuard(logical.target, bundle, bundle.Workflow.DefResourceID);
    return deepFreeze(structuredClone({ kind: 'NativeListWorkflowCandidate', operation, logical, definition,
        resourceEncoding: decodeListWorkflowDefinition(bundle.Workflow.DefResource).encoding, request, baseline,
        requestHash: contentHash(json(request)), definitionHash: contentHash(json(definition)), publicationCommand: 'SaveOnly',
        formalIdentity: null, nativeSubmit: false }));
}
function fitListGraph(definition, graph) {
    const positions = graph.childshapes.filter(n => n.stencil.id !== 'SequenceFlow' && n.position).map(n => n.position);
    if (!positions.length)
        return;
    const viewport = object(definition.graphposition ?? listWorkflowInitialLayout.graphposition, 'graphposition');
    const x = Math.min(Number(viewport.x), ...positions.map(p => p.x));
    const y = Math.min(Number(viewport.y), ...positions.map(p => p.y));
    const edge = listWorkflowInitialLayout.eventDiameter;
    definition.graphposition = { x, y,
        width: Math.max(Number(viewport.x) + Number(viewport.width), ...positions.map(p => p.x + edge)) - x,
        height: Math.max(Number(viewport.y) + Number(viewport.height), ...positions.map(p => p.y + edge)) - y };
}
/** Edit the current draft without changing the deployed version or replacing the trigger collection. */
export function prepareListWorkflowDefinitionEdit(target, edit, resources, reads, publication, published) {
    const { baseline } = edit;
    const context = hostContext(reads, target, edit.fields, publication);
    const fields = [...edit.fields];
    const known = new Set(fields.map(item => item.field.FieldID));
    for (const field of context.listFields) {
        if (!known.has(field.FieldID) && field.ListID === target.listId)
            fields.push({ proof: 'ListMetadata', field: field });
    }
    exact(baseline, ['Workflow', 'Mapping', 'Triggers'], [], 'baseline');
    const w = baseline.Workflow;
    if (published)
        int64(w.DeployedDefID, 'DeployedDefID');
    requireValue(w.AppID === context.appId && w.WorkflowType === 1 && w.ListID === target.listId
        && w.ProcModelID === target.workflowId && w.Key === target.key && typeof w.Deployed === 'boolean'
        && (published ? w.Status === 1
            : w.Deployed === false && w.Status === 0 && w.DeployedDefID === '0'), 'BundleNativeBaselineScope', 'Workflow');
    const bundle = structuredClone(baseline);
    const original = projectCarrier(baseline);
    const next = structuredClone(original);
    const graph = next.Workflow.definitionJson;
    const definition = structuredClone(decodeListWorkflowDefinition(w.DefResource).definition);
    // Host-enriched list metadata is read context only. The submitted root is validated separately.
    const enriched = submitPolicy.prohibitedResourceRootKeys.some(key => Object.hasOwn(definition, key));
    if (definition.listInfo != null)
        requireValue(object(definition.listInfo, 'listInfo').ListID === target.listId, 'BundleNativeHostContextMismatch', 'listInfo');
    for (const key of submitPolicy.prohibitedResourceRootKeys)
        delete definition[key];
    requireSubmitRoot(definition);
    const diff = [];
    function record(path, before, after) {
        requireValue(!same(before, after), 'BundleEditUnchanged', path);
        diff.push({ path, before: json(before), after: json(after) });
    }
    if (edit.nodes !== undefined) {
        record('/childshapes', graph.childshapes, edit.nodes);
        graph.childshapes = structuredClone(edit.nodes);
        definition.childshapes = json(graph.childshapes);
        fitListGraph(definition, graph);
    }
    if (edit.variables !== undefined) {
        record('/variables', graph.variables, edit.variables);
        graph.variables = structuredClone(edit.variables);
        definition.variables = json(graph.variables);
    }
    if (edit.pageurls !== undefined) {
        record('/pageurls', graph.pageurls, edit.pageurls);
        graph.pageurls = structuredClone(edit.pageurls);
        definition.pageurls = json(graph.pageurls);
    }
    if (edit.name !== undefined) {
        const name = text(edit.name, 'name').trim();
        record('/Workflow/Name', next.Workflow.Name, name);
        next.Workflow.Name = bundle.Workflow.Name = name;
        if (next.Mapping.Title !== name)
            record('/Mapping/Title', next.Mapping.Title, name);
        next.Mapping.Title = bundle.Mapping.Title = name;
    }
    if (edit.description !== undefined) {
        requireValue(typeof edit.description === 'string', 'InvalidDescription', 'description');
        record('/Workflow/Description', next.Workflow.Description, edit.description);
        next.Workflow.Description = next.Mapping.Description = bundle.Workflow.Description = edit.description;
    }
    const seen = new Set();
    requireValue(edit.triggerConditions === undefined || Array.isArray(edit.triggerConditions), 'InvalidBundleConditions', 'triggerConditions');
    for (const update of edit.triggerConditions ?? []) {
        exact(update, ['triggerId', 'conditions'], [], 'triggerConditions');
        const index = next.Triggers.findIndex(t => t.ID === update.triggerId);
        requireValue(index >= 0 && !seen.has(update.triggerId), 'BundleTriggerUpdateUnresolved', 'triggerId');
        seen.add(update.triggerId);
        const trigger = next.Triggers[index];
        const conditions = replaceListWorkflowConditions(trigger, target, fields, update.conditions);
        record('/Triggers/' + index + '/Rules/Conditions', trigger.Rules.Conditions, conditions);
        trigger.Rules.Conditions = conditions;
        bundle.Triggers[index].Rules = JSON.stringify(trigger.Rules);
    }
    requireValue(edit.triggerEdits === undefined || Array.isArray(edit.triggerEdits), 'InvalidBundleTriggers', 'triggerEdits');
    for (const update of edit.triggerEdits ?? []) {
        const { triggerId, ...patch } = update;
        const index = next.Triggers.findIndex(t => t.ID === triggerId);
        requireValue(index >= 0 && !seen.has(triggerId), 'BundleTriggerUpdateUnresolved', 'triggerId');
        seen.add(triggerId);
        const prior = next.Triggers[index];
        const revised = editListWorkflowTrigger(prior, fields, patch);
        record('/Triggers/' + index, prior, revised);
        next.Triggers[index] = revised;
        const native = bundle.Triggers[index];
        native.Title = revised.Title;
        native.Status = revised.Status;
        if (!same(prior.Rules, revised.Rules)) {
            const raw = object(JSON.parse(native.Rules), 'Rules');
            for (const key of ['Conditions', 'RunAsUser', 'Rules'])
                if (!same(prior.Rules[key] ?? null, revised.Rules[key] ?? null))
                    raw[key] = revised.Rules[key];
            native.Rules = JSON.stringify(raw);
        }
    }
    requireValue(edit.addTriggers === undefined || Array.isArray(edit.addTriggers), 'InvalidBundleTriggers', 'addTriggers');
    for (const spec of edit.addTriggers ?? []) {
        const added = prepareListWorkflowTrigger(spec, target, fields);
        diff.push({ path: '/Triggers/' + next.Triggers.length, after: json(added) });
        next.Triggers.push(added);
        bundle.Triggers.push(encodeWorkflowTriggerCandidate(added));
    }
    requireValue(diff.length, 'BundleEditUnchanged', 'definition');
    validateListWorkflowBundle(next, target, fields, resources, original);
    validateNativeEnvelope(definition, next, target, fields, reads, publication);
    bundle.Workflow.Deployed = false;
    if (enriched || edit.nodes || edit.variables || edit.pageurls)
        bundle.Workflow.DefResource = compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + '\n');
    const logical = { kind: 'ListWorkflowBundleCandidate', operation: 'Update', target,
        baseline: original, definition: next, fields, resources, diff };
    return nativeCandidate('DefinitionEdit', logical, definition, bundle, baseline);
}
export function prepareNativeListWorkflowCreate(logical, input, publication, signal) {
    signal?.throwIfAborted();
    exact(input, ['definitionResourceId', 'hostReads'], [], 'nativeInput');
    int64(input.definitionResourceId);
    requireValue(logical.operation === 'Create' && same(logical, rebuildListWorkflowBundleCreate(logical)), 'BundleNativeCandidateMismatch', 'logical');
    unknownGuard(logical.target, logical.definition, input.definitionResourceId);
    const context = hostContext(input.hostReads, logical.target, logical.fields, publication);
    const definition = { ...structuredClone(facts.rootTemplate), ...structuredClone(logical.definition.Workflow.definitionJson),
        graphposition: { ...listWorkflowInitialLayout.graphposition },
        ProcModelAppID: context.appId, ProcModelListID: logical.target.listId, ProcModelListSetID: logical.target.applicationId,
        AppListSetID: logical.target.applicationId, defkey: logical.target.key };
    if (logical.creation?.definitionJson)
        fitListGraph(definition, logical.definition.Workflow.definitionJson);
    validateNativeListWorkflowDefinition(definition, logical.definition, logical.target, logical.fields, input.hostReads, publication, logical.resources);
    const { Description, ...mapping } = logical.definition.Mapping;
    requireValue(Description === logical.definition.Workflow.Description, 'BundleDescriptionProjectionMismatch', 'Description');
    const bundle = { Workflow: { AppID: context.appId, ListID: logical.target.listId, ProcModelID: logical.target.workflowId,
            Key: logical.target.key, Name: logical.definition.Workflow.Name, Description, WorkflowType: 1, DefResourceID: input.definitionResourceId,
            Status: facts.publicationRule.saveOnlyCommand.Status, Deployed: false, DefResource: compressListWorkflowDefinition(definition, signal) },
        Mapping: { ...mapping, Method: 0 }, Triggers: logical.definition.Triggers.map(t => encodeWorkflowTriggerCandidate(t)) };
    const candidate = nativeCandidate('Create', logical, definition, bundle, null);
    signal?.throwIfAborted();
    return candidate;
}
export function prepareNativeListWorkflowTitleUpdate(logical, input, publication, signal) {
    signal?.throwIfAborted();
    exact(input, ['baseline', 'hostReads'], [], 'nativeInput');
    const projected = projectNativeListWorkflowBaseline(input.baseline, logical.target, logical.fields, input.hostReads, publication);
    requireValue(logical.operation === 'Update' && same(logical.baseline, projected) && logical.diff.length === 1
        && /^\/Triggers\/(?:0|[1-9]\d*)\/Title$/.test(logical.diff[0].path), 'BundleNativeUpdateOutsideScope', 'baseline/diff');
    const index = Number(logical.diff[0].path.split('/')[2]), original = input.baseline.Triggers[index];
    requireValue(original && Number.isSafeInteger(index) && typeof logical.diff[0].after === 'string', 'BundleNativeUpdateOutsideScope', 'index/Title');
    requireValue(same(logical, prepareListWorkflowBundleUpdate(logical.target, projected, logical.fields, logical.resources, original.ID, logical.diff[0].after)), 'BundleNativeCandidateMismatch', 'logical');
    const readDefinition = decodeListWorkflowDefinition(input.baseline.Workflow.DefResource).definition;
    const definition = structuredClone(readDefinition);
    for (const key of submitPolicy.prohibitedResourceRootKeys)
        delete definition[key];
    validateNativeListWorkflowDefinition(definition, projected, logical.target, logical.fields, input.hostReads, publication, logical.resources);
    const bundle = structuredClone(input.baseline);
    if (submitPolicy.prohibitedResourceRootKeys.some(key => Object.hasOwn(readDefinition, key)))
        bundle.Workflow.DefResource = compressMarkedWorkflowResource(JSON.stringify(definition, null, 2) + '\n', signal);
    bundle.Triggers[index].Title = logical.diff[0].after;
    const candidate = nativeCandidate('TriggerTitleUpdate', logical, definition, bundle, input.baseline);
    signal?.throwIfAborted();
    return candidate;
}
/** A new successful action may own saved IDs. The original Unknown action stays locked. */
export function checkListWorkflowSavedParent(parent, target, baseline) {
    exact(parent, ['kind', 'request', 'response'], parent.kind === 'StoreParent'
        ? ['runId', 'stepKey', 'attempt', 'requestHash', 'sourceSchemaHash', 'actionRef', 'operationId'] : [], 'savedParent');
    requireValue(['ExternalManualParent', 'StoreParent'].includes(parent.kind), 'BundleSavedParentRequired', 'parent');
    if (parent.kind === 'ExternalManualParent')
        requireValue(contentHash(json(parent.request)) === '176e99d952eeb044a48f406c4b20ad0f514766c5d8f9db04d7a2314be402ad2b'
            && contentHash(parent.response) === 'b4781946e14b9e0e8070fdcb637d866a62203326ff3b36ab4b2ef008c67d2eac', 'BundleManualParentMismatch', 'parent');
    else {
        text(parent.runId, 'runId');
        text(parent.stepKey, 'stepKey');
        text(parent.actionRef, 'actionRef');
        text(parent.operationId, 'operationId');
        sha256(parent.requestHash);
        sha256(parent.sourceSchemaHash);
        requireValue(Number.isSafeInteger(parent.attempt) && parent.attempt > 0, 'BundleSavedParentRequired', 'attempt');
    }
    const response = object(parent.response, 'parent.response'), body = object(parseMcpBody(response), 'body'), receipt = object(body.Receipt, 'Receipt');
    requireValue(response.isError !== true && body.Status === 0 && body.Data === true && receipt.ListId === target.listId
        && receipt.Kind === 'WorkflowBundle' && same(receipt.ObjectIds, [target.objectId]) && receipt.Deleted === false
        && same(receipt.DeletedIds, []), 'BundleSavedParentReceiptMismatch', 'Receipt');
    const request = parent.request;
    requireValue(request.applicationId === target.applicationId && request.listId === target.listId && request.kind === 'WorkflowBundle'
        && request.input.ObjectId === target.objectId && ['Create', 'Update'].includes(request.input.Mode), 'BundleSavedParentMismatch', 'request');
    const submitted = request.input.Definition.WorkflowBundle, observed = structuredClone(baseline);
    for (const [key, value] of [['IsItemPerm', false], ['DeployedDefID', '0'], ['Perms', []]]) {
        if (!Object.hasOwn(submitted.Workflow, key) && Object.hasOwn(observed.Workflow, key)) {
            requireValue(same(observed.Workflow[key], value), 'BundleSavedParentBaselineMismatch', key);
            delete observed.Workflow[key];
        }
    }
    requireValue(same(observed, submitted), 'BundleSavedParentBaselineMismatch', 'completeBundle');
}
/** Deterministic saved-object Update: only the dated broken geometry is repairable. */
export function prepareSavedNativeListWorkflowUpdate(target, baseline, fields, resources, reads, publication, parent, change, signal) {
    signal?.throwIfAborted();
    const fixed = deepFreeze(structuredClone({ target, baseline, fields, resources, reads, publication, parent, change }));
    checkListWorkflowSavedParent(fixed.parent, fixed.target, fixed.baseline);
    const context = hostContext(fixed.reads, fixed.target, fixed.fields, fixed.publication), w = fixed.baseline.Workflow;
    requireValue(w.AppID === context.appId && w.WorkflowType === 1 && w.Deployed === false && w.Status === 0
        && w.DeployedDefID === '0' && w.ProcModelID === fixed.target.workflowId && w.ListID === fixed.target.listId && w.Key === fixed.target.key, 'BundleNativeBaselineScope', 'Workflow');
    const readDefinition = decodeListWorkflowDefinition(w.DefResource).definition;
    requireSubmitRoot(readDefinition);
    const bundle = structuredClone(fixed.baseline), definition = structuredClone(readDefinition);
    const original = projectCarrier(fixed.baseline);
    let logical;
    if (fixed.change.kind === 'LayoutRepair') {
        const policy = object(JSON.parse(policies.find(p => p.relativePath.endsWith('/layout.json')).content), 'layoutPolicy'), broken = object(policy.knownBroken, 'knownBroken'), repair = object(policy.repair, 'repair');
        const nodes = definition.childshapes;
        requireValue(Array.isArray(nodes) && nodes.length === 3 && nodes[0].stencil.id === 'StartNoneEvent' && nodes[1].stencil.id === 'EndNoneEvent'
            && same(nodes[0].position, broken.start) && same(nodes[1].position, broken.end) && same(definition.graphposition, broken.graphposition), 'BundleLayoutRepairBaselineMismatch', 'knownBroken');
        nodes[0].position = structuredClone(repair.start);
        nodes[1].position = structuredClone(repair.end);
        definition.graphposition = json(structuredClone(repair.graphposition));
        bundle.Workflow.DefResource = compressListWorkflowDefinition(definition, signal);
        const projected = projectCarrier(bundle);
        // All non-geometric graph, trigger, mapping, field and envelope rules still apply.
        validateNativeListWorkflowDefinition(definition, projected, fixed.target, fixed.fields, fixed.reads, fixed.publication, fixed.resources);
        logical = { kind: 'ListWorkflowBundleCandidate', operation: 'Update', target: fixed.target, definition: projected, baseline: original,
            fields: fixed.fields, resources: fixed.resources, diff: [
                { path: '/childshapes/0/position', before: json(broken.start), after: json(repair.start) },
                { path: '/childshapes/1/position', before: json(broken.end), after: json(repair.end) },
                { path: '/graphposition', before: json(broken.graphposition), after: json(repair.graphposition) }
            ] };
    }
    else {
        exact(fixed.change, ['kind', 'triggerId', 'title'], [], 'change');
        logical = prepareListWorkflowBundleUpdate(fixed.target, original, fixed.fields, fixed.resources, fixed.change.triggerId, fixed.change.title);
        const triggerId = fixed.change.triggerId;
        const index = fixed.baseline.Triggers.findIndex(t => t.ID === triggerId);
        bundle.Triggers[index].Title = fixed.change.title;
        validateNativeListWorkflowDefinition(definition, original, fixed.target, fixed.fields, fixed.reads, fixed.publication, fixed.resources);
    }
    const prepared = nativeCandidate(fixed.change.kind, logical, definition, bundle, fixed.baseline, fixed.parent);
    signal?.throwIfAborted();
    return prepared;
}
