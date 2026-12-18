import { assertJson, canonicalJson, deepFreeze, exact, int64, object, ProtocolError, requireValue, text } from '../../../contracts/values.js';
import { assertAkAgentSecretFree } from '../../../contracts/agent-secret-boundary.js';
import { validateDataReportSource } from '../data-report/data-report.js';
import { diffViewPaths } from '../list/view-structure.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { validateCompleteAkAgentArtifact } from './artifact-validation.js';
import { completeAkAgentDefaultInputs, completeAkAgentDefaultOutputs } from './component-defaults.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { validateCompleteNativeAkAgentQueryItemsFilters } from './query-items-filters.js';
import { serializeProviderJsonNode } from '../../../contracts/provider-json.js';
import { validateHostModelOptions } from '../../../contracts/akagent-model-options.js';
export const AKAGENT_RESOURCE_REQUIREMENTS = deepFreeze([
    ['schemas/akagent/schema.json', 'Schema'], ['schemas/akagent/components/subtype-3.schema.json', 'Schema'],
    ['schemas/akagent/components/variable-value.schema.json', 'Schema'], ['samples/akagent/components/subtype-3.json', 'Sample'],
]);
export const AKAGENT_RESOURCE_PATHS = deepFreeze(AKAGENT_RESOURCE_REQUIREMENTS.map(([path]) => path));
const equal = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
export function validateAkAgentResources(resources) {
    const selected = requireFixedResources(resources, AKAGENT_RESOURCE_REQUIREMENTS);
    requireValue(resources.length === AKAGENT_RESOURCE_REQUIREMENTS.length, 'AkAgentResourceUnavailable', 'resources');
    return selected;
}
function declarations(resources) {
    const selected = validateAkAgentResources(resources);
    return AKAGENT_RESOURCE_PATHS.map(path => object(JSON.parse(selected.get(path).content), path));
}
function targetBinding(target) {
    exact(target, ['applicationId', 'listSetId', 'appId', 'agentId'], [], 'target');
    int64(target.applicationId);
    int64(target.listSetId);
    int64(target.agentId);
    requireValue(target.applicationId === target.listSetId && target.agentId !== target.applicationId && Number.isSafeInteger(target.appId) && target.appId > 0 && target.appId <= 999, 'AkAgentTargetInvalid', 'target');
}
export function validateAkAgentReferences(refs, target) {
    exact(refs, ['lists', 'knowledge'], [], 'references');
    requireValue(Array.isArray(refs.lists) && Array.isArray(refs.knowledge), 'AkAgentReferenceInvalid', 'references');
    const ids = new Set();
    for (const list of refs.lists) {
        if (list.kind === 'DataReportSource') {
            validateDataReportSource(list, { applicationId: target.applicationId, listSetId: target.listSetId });
        }
        else {
            exact(list, ['kind', 'proof', 'applicationId', 'listSetId', 'appId', 'listId', 'listType', 'fields'], [], 'list');
            int64(list.listId);
            requireValue(list.kind === 'AkAgentListSource' && list.proof === 'McpListMetadata' && list.listType === 1
                && list.applicationId === target.applicationId && list.listSetId === target.listSetId && Array.isArray(list.fields)
                && list.fields.length > 0, 'AkAgentReferenceInvalid', 'list');
            const fields = new Set();
            for (const field of list.fields) {
                exact(field, ['FieldName', 'DisplayName', 'Type'], [], 'list.field');
                text(field.FieldName, 'FieldName');
                text(field.DisplayName, 'DisplayName');
                text(field.Type, 'Type');
                requireValue(!fields.has(field.FieldName), 'AkAgentReferenceInvalid', 'FieldName');
                fields.add(field.FieldName);
            }
        }
        requireValue(list.appId === target.appId && list.listId !== target.agentId && !ids.has(list.listId), 'AkAgentReferenceInvalid', 'list');
        ids.add(list.listId);
    }
    for (const k of refs.knowledge) {
        exact(k, ['kind', 'proof', 'id', 'applicationId', 'listSetId', 'appId', 'name', 'description', 'icon', 'status'], [], 'knowledge');
        int64(k.id);
        requireValue(k.kind === 'Knowledge' && ['OfflineFixture', 'McpKnowledgeMetadata'].includes(k.proof) && k.applicationId === target.applicationId
            && k.listSetId === target.listSetId && k.appId === target.appId && k.id !== target.agentId && [0, 1].includes(k.status) && !ids.has(k.id), 'AkAgentKnowledgeInvalid', 'knowledge');
        text(k.name, 'knowledge/name');
        requireValue(typeof k.description === 'string', 'AkAgentKnowledgeInvalid', 'description');
        object(k.icon, 'icon');
        ids.add(k.id);
    }
}
function variables(vars, path, historical = false) {
    requireValue(Array.isArray(vars), 'AkAgentVariablesInvalid', path);
    const ids = new Set();
    for (const v of vars) {
        object(v, path);
        requireValue(typeof v.id === 'string' && (historical || v.id.trim().length > 0) && typeof v.type === 'string'
            && (historical || ['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'].includes(v.type))
            && typeof v.description === 'string' && (historical || !ids.has(v.id)), 'AkAgentVariablesInvalid', path);
        ids.add(v.id);
    }
}
/** Validate required DTO shapes without imposing current Create defaults on historical settings or bindings. */
export function validateAkAgentBaselineDefinition(d, kind) {
    assertAkAgentSecretFree(d);
    object(d, 'definition');
    requireValue(['AIAgent', 'Copilot'].includes(kind), 'AkAgentKindInvalid', 'kind');
    int64(d.ID, 'definition/ID');
    text(d.Name, 'definition/Name');
    requireValue(typeof d.Description === 'string' && d.Type === (kind === 'AIAgent' ? 0 : 1) && [0, 1].includes(d.Status)
        && typeof d.IsPublished === 'boolean', 'AkAgentBaselineInvalid', 'definition');
    object(d.IconUrl, 'definition/IconUrl');
    object(d.Settings, 'definition/Settings');
    object(d.Draft, 'definition/Draft');
    const draft = d.Draft;
    variables(draft.InputVariables, 'Draft/InputVariables', true);
    variables(draft.OutputVariables, 'Draft/OutputVariables', true);
    requireValue((draft.EnableWebSearch === undefined || typeof draft.EnableWebSearch === 'boolean')
        && (draft.Skills === undefined || Array.isArray(draft.Skills) && draft.Skills.every(s => typeof s === 'string')), 'AkAgentBaselineInvalid', 'Draft');
    object(draft.Model, 'Draft/Model');
    requireValue(['Id', 'Type', 'ConnectionId'].every(k => typeof draft.Model[k] === 'string')
        && (draft.Model.Reasoning === undefined || typeof draft.Model.Reasoning === 'string'), 'AkAgentBaselineInvalid', 'Draft/Model');
    requireValue(kind === 'AIAgent' ? typeof draft.Prompt === 'string' : draft.Prompt === null && typeof draft.Instructions === 'string'
        && Array.isArray(draft.Suggestions) && draft.Suggestions.every(s => typeof s === 'string'), 'AkAgentBaselineInvalid', 'Draft/instructions');
    requireValue(Array.isArray(d.Components), 'AkAgentComponentsInvalid', 'Components');
    for (const c of d.Components) {
        object(c, 'component');
        int64(c.ID, 'component/ID');
        object(c.Settings, 'component/Settings');
        requireValue([1, 2].includes(c.Type) && Number.isSafeInteger(c.SubType) && c.SubType >= 0 && [1, 2].includes(c.NameDescType)
            && [0, 1].includes(c.Status) && typeof c.Name === 'string' && typeof c.Description === 'string'
            && (c.Source === undefined || c.Source === null || typeof c.Source === 'string'), 'AkAgentBaselineInvalid', 'Components');
        if (c.IconUrl !== undefined && c.IconUrl !== null)
            object(c.IconUrl, 'component/IconUrl');
    }
}
/** Carrier DTO shape only. Enum/JSON interpretation and byte-preserving conversion belong to the Adapter. */
export function validateAkAgentBaselineCarrierShape(carrier) {
    object(carrier, 'baseline/carrier');
    int64(carrier.ID, 'carrier/ID');
    for (const key of ['Name', 'Description', 'Settings', 'IconUrl', 'Draft'])
        requireValue(typeof carrier[key] === 'string', 'AkAgentBaselineInvalid', 'carrier/' + key);
    requireValue(['string', 'number'].includes(typeof carrier.Type) && ['string', 'number'].includes(typeof carrier.Status)
        && typeof carrier.IsPublished === 'boolean' && Array.isArray(carrier.Components), 'AkAgentBaselineInvalid', 'carrier');
    if (carrier.Attr !== undefined && carrier.Attr !== null)
        requireValue(typeof carrier.Attr === 'string', 'AkAgentBaselineInvalid', 'carrier/Attr');
    for (const component of carrier.Components) {
        object(component, 'carrier/component');
        int64(component.ID, 'carrier/component/ID');
        for (const key of ['Name', 'Description', 'Settings'])
            requireValue(typeof component[key] === 'string', 'AkAgentBaselineInvalid', 'carrier/component/' + key);
        for (const key of ['Type', 'SubType', 'NameDescType', 'Status'])
            requireValue(['string', 'number'].includes(typeof component[key]), 'AkAgentBaselineInvalid', 'carrier/component/' + key);
        for (const key of ['Source', 'IconUrl', 'Attr'])
            if (component[key] !== undefined && component[key] !== null)
                requireValue(typeof component[key] === 'string', 'AkAgentBaselineInvalid', 'carrier/component/' + key);
    }
}
function draftCheck(d, kind, modelContract) {
    object(d, 'Draft');
    variables(d.InputVariables, 'InputVariables');
    variables(d.OutputVariables, 'OutputVariables');
    if (kind === 'Copilot')
        requireValue(d.Prompt === null && typeof d.Instructions === 'string' && d.Instructions.trim().length > 0
            && Array.isArray(d.Suggestions) && d.Suggestions.every(s => typeof s === 'string') && d.InputVariables.length === 0 && d.OutputVariables.length === 0, 'CopilotDraftInvalid', 'Draft');
    else
        text(d.Prompt, 'Draft/Prompt');
    requireValue(typeof d.EnableWebSearch === 'boolean' && Array.isArray(d.Skills) && new Set(d.Skills).size === d.Skills.length
        && d.Skills.every(s => s === 'image' || kind === 'Copilot' && s === 'canvas'), 'AkAgentSkillsInvalid', 'Draft');
    // Non-default settings require the selected model's contract.
    if (modelContract !== undefined)
        validateHostModelOptions(d.Model, modelContract);
    else
        requireValue(d.Model?.Id === 'default' && d.Model.Type === '' && d.Model.ConnectionId === '' && d.Model.Reasoning === 'medium'
            && d.Model.Temperature === undefined, 'AkAgentModelRequiresHostFacts', 'Draft/Model');
}
function querySettings(source, fieldNames, values = {}, countOutput) {
    requireValue(fieldNames.length > 0 && new Set(fieldNames).size === fieldNames.length, 'AkAgentFieldsInvalid', 'fieldNames');
    const fields = fieldNames.map(name => {
        const f = source.fields.find(f => f.FieldName === name);
        requireValue(f, 'AkAgentFieldUnresolved', name);
        return { Id: f.FieldName, Name: f.DisplayName, Label: f.DisplayName };
    });
    const inputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultInputs(3)));
    const outputs = JSON.parse(serializeProviderJsonNode(completeAkAgentDefaultOutputs(3) ?? []));
    if (countOutput !== undefined) {
        const output = outputs.find(output => output.Id === 'TotalCount');
        output.FillType = '2';
        output.Value = { type: 1, value: { exprType: 'agent_ctx', valueType: 'number', id: countOutput, ctx: 'agent_input', type: 'expr' } };
    }
    for (const input of inputs)
        if (['Filters', 'Fields', 'Sorts'].includes(String(input.Id))) {
            input.FillType = '2';
            input.Value = input.Id === 'Fields' ? fields : [];
        }
    for (const input of inputs) {
        const value = values[input.Id];
        if (value !== undefined) {
            input.FillType = '2';
            input.Value = value;
        }
    }
    return { Data: { Value: source.listId, AppID: source.appId, ListSetID: source.listSetId }, runType: '1', userType: '1', resType: '1', Inputs: inputs, Outputs: outputs };
}
function buildQueryItems(binding, refs, draft) {
    exact(binding, ['kind', 'componentId', 'sourceListId', 'fieldNames'], ['name', 'description', 'equalsInput', 'sorts', 'pageSize', 'countOutput', 'enabled'], 'binding');
    const source = refs.lists.find(list => list.listId === binding.sourceListId);
    requireValue(source, 'AkAgentToolSourceUnresolved', 'binding');
    requireValue(Array.isArray(binding.fieldNames) && (binding.enabled === undefined || typeof binding.enabled === 'boolean')
        && (binding.description === undefined || typeof binding.description === 'string'), 'AkAgentBindingInvalid', 'binding');
    const values = {};
    if (binding.equalsInput !== undefined) {
        exact(binding.equalsInput, ['fieldName', 'variableId'], [], 'binding.equalsInput');
        const { fieldName, variableId } = binding.equalsInput;
        requireValue(source.fields.some(field => field.FieldName === fieldName && field.Type === 'input'), 'AkAgentQueryTextFieldUnresolved', 'binding.equalsInput');
        requireValue(draft.InputVariables.filter(variable => variable.id === variableId && variable.type === 'text').length === 1, 'AkAgentQueryInputVariableUnresolved', 'binding.equalsInput');
        const filter = { key: binding.componentId, pre: 'and', left: fieldName, op: '0', showCus: false,
            right: [{ exprType: 'agent_ctx', valueType: 'text', id: variableId, ctx: 'agent_input', type: 'expr', name: 'Input variables:' + variableId }] };
        validateCompleteNativeAkAgentQueryItemsFilters([new NativeJsonElement(JSON.stringify(filter))], new Set(source.fields.map(field => field.FieldName)));
        values.Filters = [filter];
    }
    if (binding.sorts !== undefined) {
        requireValue(Array.isArray(binding.sorts) && binding.sorts.length <= 2
            && new Set(binding.sorts.map(sort => sort.fieldName)).size === binding.sorts.length, 'AkAgentQuerySortInvalid', 'binding.sorts');
        values.Sorts = binding.sorts.map(sort => {
            exact(sort, ['fieldName', 'descending'], [], 'binding.sorts');
            requireValue(typeof sort.descending === 'boolean' && source.fields.some(field => field.FieldName === sort.fieldName), 'AkAgentQuerySortInvalid', 'binding.sorts');
            return { SortName: sort.fieldName, SortByDesc: sort.descending };
        });
    }
    if (binding.pageSize !== undefined) {
        requireValue(Number.isSafeInteger(binding.pageSize) && binding.pageSize > 0, 'AkAgentQueryPageSizeInvalid', 'binding.pageSize');
        const numeric = (value) => ({ type: 2, value: [{ type: 'num', value: String(value) }] });
        values.PageNumber = numeric(1);
        values.PageSize = numeric(binding.pageSize);
    }
    if (binding.countOutput !== undefined)
        requireValue(draft.OutputVariables.filter(variable => variable.id === binding.countOutput && variable.type === 'number').length === 1, 'AkAgentQueryOutputVariableUnresolved', 'binding.countOutput');
    const name = binding.name === undefined ? 'Query Items' : text(binding.name, 'binding.name');
    requireValue(name.trim(), 'AkAgentBindingInvalid', 'binding.name');
    return { ID: int64(binding.componentId), Status: binding.enabled ? 1 : 0, Type: 2, SubType: 3, NameDescType: 1, Name: name,
        Description: binding.description ?? 'Selected ordinary List fields', Settings: querySettings(source, binding.fieldNames, values, binding.countOutput) };
}
function buildComponents(bindings, refs, draft) {
    requireValue(Array.isArray(bindings), 'AkAgentBindingInvalid', 'bindings');
    return bindings.map(b => {
        object(b, 'binding');
        int64(b.componentId);
        const base = { ID: b.componentId, Status: 0 };
        if (b.kind === 'QueryItems')
            return buildQueryItems(b, refs, draft);
        requireValue(b.kind === 'Knowledge', 'AkAgentToolNotMigrated', 'binding');
        exact(b, ['kind', 'componentId', 'sourceId'], [], 'binding');
        const source = refs.knowledge.find(k => k.id === b.sourceId);
        requireValue(source, 'AkAgentKnowledgeUnresolved', 'binding');
        return { ...base, Type: 1, SubType: 0, NameDescType: 2, Source: source.id, Name: source.name, Description: source.description,
            IconUrl: structuredClone(source.icon), Settings: { Category: String(source.appId) + '_' + source.listSetId } };
    });
}
function componentsCheck(d, refs, bindings) {
    requireValue(Array.isArray(d.Components), 'AkAgentComponentsInvalid', 'Components');
    const ids = new Set(), knowledge = new Set();
    for (const c of d.Components) {
        object(c, 'component');
        int64(c.ID);
        requireValue(c.ID !== d.ID && !ids.has(c.ID) && (c.Status === 0 || c.Type === 2 && bindings !== undefined && c.Status === 1)
            && !refs.lists.some(l => l.listId === c.ID) && !refs.knowledge.some(k => k.id === c.ID), 'AkAgentComponentIdentityInvalid', 'Components');
        ids.add(c.ID);
        if (c.Type === 1) {
            const k = refs.knowledge.find(k => k.id === c.Source);
            requireValue(k && c.SubType === 0 && c.NameDescType === 2 && !knowledge.has(k.id), 'AkAgentKnowledgeUnresolved', 'Components');
            requireValue(equal(c.Settings, { Category: String(k.appId) + '_' + k.listSetId }) && c.Name === k.name && c.Description === k.description && equal(c.IconUrl, k.icon), 'AkAgentKnowledgeScopeInvalid', 'Components');
            knowledge.add(k.id);
        }
        else {
            requireValue(c.Type === 2 && c.SubType === 3 && c.NameDescType === 1 && c.Source === undefined, 'AkAgentToolNotMigrated', 'Components');
            const data = object(c.Settings.Data, 'Data'), source = refs.lists.find(l => l.listId === data.Value);
            requireValue(source, 'AkAgentToolSourceUnresolved', 'Components');
            const inputs = c.Settings.Inputs;
            requireValue(Array.isArray(inputs) && inputs.length === 5, 'AkAgentToolSettingsInvalid', 'Inputs');
            const fields = object(inputs[1], 'Fields').Value;
            requireValue(Array.isArray(fields), 'AkAgentFieldsInvalid', 'Fields');
            const approved = bindings?.find(binding => binding.kind === 'QueryItems' && binding.componentId === c.ID);
            requireValue(approved?.kind === 'QueryItems' ? equal(c, buildQueryItems(approved, refs, d.Draft))
                : equal(c.Settings, querySettings(source, fields.map(f => String(object(f, 'field').Id)))), 'AkAgentToolSettingsInvalid', 'Settings');
        }
    }
}
export function validateAkAgentDefinition(d, kind, target, refs, resources, bindings, modelContract) {
    assertAkAgentSecretFree(d);
    object(d, 'definition');
    targetBinding(target);
    validateAkAgentReferences(refs, target);
    const [root, tool] = declarations(resources), props = object(root.configurations, 'configurations');
    requireValue(Object.hasOwn(object(object(props.Type, 'Type').enum, 'enum'), String(d.Type))
        && Object.hasOwn(object(tool.configurations, 'configurations'), 'Inputs'), 'AkAgentResourceContractInvalid', 'resources');
    requireValue(['AIAgent', 'Copilot'].includes(kind) && d.ID === target.agentId && d.Type === (kind === 'AIAgent' ? 0 : 1)
        && d.Status === 0 && d.IsPublished === false, 'AkAgentKindOrDraftInvalid', 'definition');
    text(d.Name, 'Name');
    requireValue(typeof d.Description === 'string', 'AkAgentMetadataInvalid', 'Description');
    object(d.Settings, 'Settings');
    for (const key of ['i', 'b', 'c'])
        requireValue(typeof d.IconUrl?.[key] === 'string', 'AkAgentIconInvalid', 'IconUrl');
    if (modelContract !== undefined)
        requireValue(kind === 'Copilot' && Array.isArray(d.Components) && d.Components.length === 0, 'AkAgentNativeBindingOutsideScope', 'Components');
    draftCheck(d.Draft, kind, modelContract);
    componentsCheck(d, refs, bindings);
    validateArtifact(d, kind, resources);
}
function validateArtifact(definition, kind, resources, baseline) {
    const failure = validateCompleteAkAgentArtifact(definition, kind === 'Copilot', resources, baseline);
    if (failure)
        throw Object.assign(new ProtocolError(failure.code, failure.componentId ?? 'Components'), { details: failure });
}
function missing(d, required, historical = false) {
    exact(required, ['tools', 'knowledge'], [], 'requiredBindings');
    requireValue(typeof required.tools === 'boolean' && typeof required.knowledge === 'boolean', 'AkAgentRequirementsInvalid', 'requiredBindings');
    return [...(required.tools && !d.Components.some(c => c.Type === 2) ? ['ToolBindingRequired'] : []),
        ...(required.knowledge && !d.Components.some(c => c.Type === 1) ? ['KnowledgeBindingRequired'] : []), ...(historical ? ['HistoricalBindingsNotRevalidated'] : [])];
}
export function prepareAkAgentCreate(input) {
    assertAkAgentSecretFree(input);
    object(input, 'input');
    exact(input, ['kind', 'target', 'name', 'description', 'bindings', 'references', 'requiredBindings', 'resources',
        ...(input.kind === 'AIAgent' ? ['prompt', 'inputVariables', 'outputVariables'] : ['instructions', 'suggestions'])], input.kind === 'Copilot' ? ['modelSelection'] : [], 'input');
    targetBinding(input.target);
    validateAkAgentReferences(input.references, input.target);
    if (input.kind === 'Copilot' && input.modelSelection) {
        exact(input.modelSelection, ['model', 'contract'], [], 'modelSelection');
        requireValue(input.bindings.length === 0, 'AkAgentNativeBindingOutsideScope', 'bindings');
    }
    const Draft = { Prompt: input.kind === 'AIAgent' ? input.prompt : null,
        ...(input.kind === 'Copilot' ? { Instructions: input.instructions, Suggestions: structuredClone(input.suggestions) } : {}),
        InputVariables: input.kind === 'AIAgent' ? structuredClone(input.inputVariables) : [], OutputVariables: input.kind === 'AIAgent' ? structuredClone(input.outputVariables) : [],
        EnableWebSearch: false, Model: input.kind === 'Copilot' && input.modelSelection ? structuredClone(input.modelSelection.model) : { Id: 'default', Type: '', ConnectionId: '', Reasoning: 'medium' }, Skills: [] };
    const definition = { ID: input.target.agentId, Type: input.kind === 'AIAgent' ? 0 : 1, Name: input.name, Description: input.description,
        IconUrl: { i: 'fa-regular fa-vacuum-robot', b: '#666666', c: '#ffffff' }, Settings: {}, Draft, Status: 0, IsPublished: false,
        Components: buildComponents(input.bindings, input.references, Draft) };
    validateAkAgentDefinition(definition, input.kind, input.target, input.references, input.resources, input.bindings, input.kind === 'Copilot' ? input.modelSelection?.contract : undefined);
    return deepFreeze({ kind: 'AkAgentCandidate', agentKind: input.kind, operation: 'Create', input: structuredClone(input), definition,
        diff: [], unresolvedDependencies: missing(definition, input.requiredBindings), payloadRemoved: [] });
}
/** Narrow edits retain the complete historical baseline, including unsupported settings/bindings. They grant no native save authority. */
export function prepareAkAgentUpdate(input) {
    assertAkAgentSecretFree(input);
    exact(input, ['kind', 'target', 'baseline', 'references', 'requiredBindings', 'edits', 'resources'], [], 'input');
    targetBinding(input.target);
    validateAkAgentReferences(input.references, input.target);
    declarations(input.resources);
    exact(input.baseline, ['definition', 'carrier', 'proof', 'complete'], [], 'baseline');
    const original = input.baseline.definition;
    validateAkAgentBaselineDefinition(original, input.kind);
    validateAkAgentBaselineCarrierShape(input.baseline.carrier);
    requireValue(['OfflineFixture', 'McpOwnBaseline'].includes(input.baseline.proof) && input.baseline.complete === true && original.ID === input.target.agentId
        && ['AIAgent', 'Copilot'].includes(input.kind) && original.Type === (input.kind === 'AIAgent' ? 0 : 1), 'AkAgentBaselineInvalid', 'baseline');
    requireValue((original.AppID === undefined || String(original.AppID) === String(input.target.appId))
        && (original.ListSetID === undefined || original.ListSetID === input.target.listSetId), 'AkAgentBaselineOwnershipInvalid', 'baseline');
    requireValue(Array.isArray(input.edits) && input.edits.length > 0 && Array.isArray(original.Components), 'AkAgentEditsInvalid', 'edits');
    const definition = structuredClone(original), paths = new Set();
    const queryEdits = input.edits.filter(edit => edit?.kind === 'AddQueryItems' || edit?.kind === 'ConfigureQueryItems');
    for (const edit of input.edits) {
        object(edit, 'edit');
        let path;
        if (edit.kind === 'AddQueryItems' || edit.kind === 'ConfigureQueryItems')
            continue;
        if (edit.kind === 'Capabilities') {
            exact(edit, ['kind', 'enableWebSearch', 'enableImage'], [], 'edit');
            requireValue(input.kind === 'AIAgent' && !original.IsPublished && typeof edit.enableWebSearch === 'boolean'
                && typeof edit.enableImage === 'boolean' && !paths.has('/Draft/EnableWebSearch'), 'AkAgentEditValueInvalid', 'edit.Capabilities');
            definition.Draft.EnableWebSearch = edit.enableWebSearch;
            const skills = definition.Draft.Skills ?? [];
            definition.Draft.Skills = edit.enableImage ? (skills.includes('image') ? skills : [...skills, 'image']) : skills.filter(skill => skill !== 'image');
            paths.add('/Draft/EnableWebSearch');
            paths.add('/Draft/Skills');
            continue;
        }
        if (edit.kind === 'VariableDescription') {
            exact(edit, ['kind', 'direction', 'variableId', 'value'], [], 'edit');
            requireValue(input.kind === 'AIAgent' && ['InputVariables', 'OutputVariables'].includes(edit.direction), 'AkAgentEditKindInvalid', 'edit');
            const vars = definition.Draft[edit.direction];
            requireValue(Array.isArray(vars), 'AkAgentVariablesInvalid', 'edit');
            const matches = vars.filter(v => v.id === edit.variableId);
            requireValue(matches.length === 1 && typeof edit.value === 'string', 'AkAgentVariableReferenceInvalid', 'edit');
            const index = vars.indexOf(matches[0]);
            path = '/Draft/' + edit.direction + '/' + index + '/description';
            matches[0].description = edit.value;
        }
        else if (edit.kind === 'AddVariable') {
            exact(edit, ['kind', 'direction', 'value'], [], 'edit');
            requireValue(input.kind === 'AIAgent' && ['InputVariables', 'OutputVariables'].includes(edit.direction), 'AkAgentEditKindInvalid', 'edit');
            exact(edit.value, ['id', 'type', 'description'], [], 'edit.value');
            variables([edit.value], 'edit.value');
            const values = definition.Draft[edit.direction];
            requireValue(!values.some(value => value.id === edit.value.id), 'AkAgentDuplicateVariable', 'edit.value.id');
            path = `/Draft/${edit.direction}/${values.length}`;
            values.push(structuredClone(edit.value));
        }
        else if (edit.kind === 'Suggestions') {
            exact(edit, ['kind', 'value'], [], 'edit');
            requireValue(input.kind === 'Copilot' && Array.isArray(edit.value) && edit.value.every(suggestion => typeof suggestion === 'string'), 'AkAgentEditValueInvalid', 'edit.Suggestions');
            path = '/Draft/Suggestions';
            definition.Draft.Suggestions = [...edit.value];
        }
        else {
            exact(edit, ['kind', 'value'], [], 'edit');
            requireValue(['Name', 'Description', input.kind === 'AIAgent' ? 'Prompt' : 'Instructions'].includes(edit.kind), 'AkAgentEditKindInvalid', 'edit');
            requireValue(typeof edit.value === 'string' && (edit.kind === 'Description' || edit.value.trim().length > 0), 'AkAgentEditValueInvalid', 'edit');
            path = (['Prompt', 'Instructions'].includes(edit.kind) ? '/Draft/' : '/') + edit.kind;
            if (edit.kind === 'Prompt' || edit.kind === 'Instructions')
                definition.Draft[edit.kind] = edit.value;
            else
                definition[edit.kind] = edit.value;
        }
        requireValue(!paths.has(path), 'AkAgentDuplicateEdit', path);
        paths.add(path);
    }
    for (const edit of queryEdits) {
        exact(edit, ['kind', 'binding'], [], 'edit');
        requireValue(!original.IsPublished && edit.binding.kind === 'QueryItems', 'AkAgentQueryEditOutsideDraft', 'edit');
        const query = buildQueryItems(edit.binding, input.references, definition.Draft);
        requireValue(query.ID !== original.ID && !input.references.lists.some(list => list.listId === query.ID)
            && !input.references.knowledge.some(item => item.id === query.ID), 'AkAgentComponentIdentityInvalid', 'binding.componentId');
        const index = definition.Components.findIndex(component => component.ID === query.ID);
        const current = definition.Components[index];
        const path = '/Components/' + (current ? index : definition.Components.length);
        requireValue(!paths.has(path), 'AkAgentDuplicateEdit', path);
        paths.add(path);
        if (edit.kind === 'AddQueryItems') {
            requireValue(!current, 'AkAgentComponentIdentityInvalid', 'binding.componentId');
            definition.Components.push(query);
        }
        else {
            requireValue(current?.Type === 2 && current.SubType === 3 && current.NameDescType === 1
                && object(current.Settings.Data, 'Settings.Data').Value === edit.binding.sourceListId, 'AkAgentQueryEditOutsideDraft', 'binding.componentId');
            const currentInputs = current.Settings.Inputs, desiredInputs = query.Settings.Inputs;
            requireValue(Array.isArray(currentInputs) && Array.isArray(desiredInputs)
                && currentInputs.length === desiredInputs.length, 'AkAgentToolSettingsInvalid', 'Inputs');
            const changedInputs = new Set(['Fields', ...(edit.binding.equalsInput ? ['Filters'] : []),
                ...(edit.binding.sorts ? ['Sorts'] : []), ...(edit.binding.pageSize ? ['PageNumber', 'PageSize'] : [])]);
            const settings = { ...current.Settings, Inputs: desiredInputs.map((item, position) => {
                    const id = object(item, 'input').Id, previous = currentInputs[position];
                    requireValue(previous !== undefined && object(previous, 'input').Id === id, 'AkAgentToolSettingsInvalid', 'Inputs');
                    return changedInputs.has(String(id)) ? item : previous;
                }) };
            if (edit.binding.countOutput !== undefined) {
                const existingOutputs = current.Settings.Outputs, desiredOutputs = query.Settings.Outputs;
                requireValue(Array.isArray(existingOutputs) && Array.isArray(desiredOutputs), 'AkAgentToolSettingsInvalid', 'Outputs');
                requireValue(existingOutputs.filter(output => object(output, 'output').Id === 'TotalCount').length === 1, 'AkAgentToolSettingsInvalid', 'Outputs.TotalCount');
                settings.Outputs = existingOutputs.map(output => object(output, 'output').Id === 'TotalCount'
                    ? desiredOutputs.find(candidate => object(candidate, 'output').Id === 'TotalCount') : output);
            }
            definition.Components[index] = { ...current, Settings: settings,
                Name: edit.binding.name ?? current.Name, Description: edit.binding.description ?? current.Description,
                Status: edit.binding.enabled === undefined ? current.Status : query.Status };
        }
    }
    validateArtifact(definition, input.kind, input.resources, original);
    const changed = diffViewPaths(original, definition);
    const summary = [...new Set(changed.map(path => path.startsWith('/Draft/Suggestions/') ? '/Draft/Suggestions'
            : path.startsWith('/Draft/Skills/') ? '/Draft/Skills' : path.match(/^\/Components\/\d+/)?.[0] ?? path))];
    requireValue(summary.every(path => paths.has(path)), 'AkAgentUpdateScopeInvalid', 'diff');
    const at = (value, path) => path.slice(1).split('/').reduce((v, k) => v[k.replace(/~1/g, '/').replace(/~0/g, '~')], value);
    const diff = summary.map(path => {
        const before = at(original, path);
        return { path, ...(before === undefined ? {} : { before }), after: at(definition, path) };
    });
    return deepFreeze({ kind: 'AkAgentCandidate', agentKind: input.kind, operation: 'Update', input: structuredClone(input), definition,
        diff, unresolvedDependencies: missing(definition, input.requiredBindings, original.Components.length > 0), payloadRemoved: [] });
}
/** Rebuild every field from the fixed input; summaries and definition cannot grant additional authority. */
export function validateOfflineAkAgentCandidate(candidate) {
    assertAkAgentSecretFree(candidate);
    exact(candidate, ['kind', 'agentKind', 'operation', 'input', 'definition', 'diff', 'unresolvedDependencies', 'payloadRemoved'], [], 'candidate');
    const expected = candidate.operation === 'Create' ? prepareAkAgentCreate(candidate.input)
        : candidate.operation === 'Update' ? prepareAkAgentUpdate(candidate.input) : null;
    requireValue(expected !== null && equal(candidate, expected), 'AkAgentCandidateDiffMismatch', 'candidate');
}
export class AgentFacade {
    prepareCreate(input) { requireValue(input.kind === 'AIAgent', 'AkAgentKindInvalid', 'input'); return prepareAkAgentCreate(input); }
    prepareUpdate(input) { requireValue(input.kind === 'AIAgent', 'AkAgentKindInvalid', 'input'); return prepareAkAgentUpdate(input); }
}
export class CopilotFacade {
    prepareCreate(input) { requireValue(input.kind === 'Copilot', 'AkAgentKindInvalid', 'input'); return prepareAkAgentCreate(input); }
    prepareUpdate(input) { requireValue(input.kind === 'Copilot', 'AkAgentKindInvalid', 'input'); return prepareAkAgentUpdate(input); }
}
