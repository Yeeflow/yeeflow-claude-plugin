import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, canonicalFormControlType, nativeJsonDomTypes, readAllowedDynamicDisplayActions, readNativeFormulaWorkflowFrame, serializeNativeJson } from '../core/index.js';
import { NativeDesignerClientToolInvocation, NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeExecutionStateError } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = { kind: 'string' }, strings = { kind: 'array', element: text, clrArray: true };
const readType = { kind: 'object', name: 'System.Object', members: [
        { name: 'targets', type: { kind: 'json-element' } }, { name: 'detail', type: text }, { name: 'limit', type: { kind: 'int32' } }, { name: 'cursor', type: text },
    ] };
const searchType = { kind: 'object', name: 'System.Object', members: [
        ...['kinds', 'formIDs', 'variableGroups'].map(name => ({ name, type: strings })), { name: 'keyword', type: text }, { name: 'fields', type: strings },
        ...['match', 'sourceID', 'targetID'].map(name => ({ name, type: text })), { name: 'limit', type: { kind: 'int32' } }, { name: 'cursor', type: text },
    ] };
export function readNativeDesignerObjects(targets, detail = 'summary', limit = 50, cursor = null) {
    if (!['summary', 'self', 'subtree'].includes(detail) || limit < 1 || limit > 100)
        return NativeToolExecutionResult.Reject('invalid_designer_read', 'Use summary/self/subtree and a limit from 1 to 100.');
    if (targets.valueKind !== 'Array')
        return NativeToolExecutionResult.Reject('invalid_designer_read', 'targets must be an array.');
    return NativeToolExecutionResult.WaitForDesignerClient('readDesignerObjects', new NativeJsonElement(serializeNativeJson({ targets, detail, limit, cursor }, readType, 'wire')));
}
function listFieldSearch(context, keyword, formIDs) {
    if (keyword === null || isBuilderWhitespace(keyword))
        return NativeToolExecutionResult.Reject('invalid_designer_search', 'Supply one exact Data List FieldName in keyword.');
    if (!context)
        return NativeToolExecutionResult.Reject('invalid_designer_search', 'Data List field lookup is available for List Forms, Public Forms and List Workflow forms.');
    const { owner, scope } = context;
    if (owner.kind === 'form') {
        if (formIDs !== null && (formIDs.length !== 1 || formIDs[0] !== owner.formId))
            return NativeToolExecutionResult.Reject('invalid_designer_search', 'Use the current form ID for Data List field lookup.');
        formIDs = [owner.formId];
    }
    else {
        const frame = scope.Frames.find(item => item.Kind === 'workflow');
        const workflow = frame && readNativeFormulaWorkflowFrame(frame);
        if (workflow?.WorkflowType !== 1 || !formIDs?.length || formIDs.some(id => !workflow.Pages.some(page => page.Id === id)))
            return NativeToolExecutionResult.Reject('invalid_designer_search', "Use formIDs from the current List Workflow's pages.");
    }
    const frames = scope.Frames.filter(frame => frame.Kind === 'datalist');
    const data = frames.length === 1 ? frames[0]?.Data : null;
    const fields = data?.valueKind === 'Object' ? data.tryGetProperty('fields') : undefined;
    const matches = fields?.valueKind === 'Array' ? [...fields.enumerateArray()].filter(field => {
        const name = field.valueKind === 'Object' ? field.tryGetProperty('FieldName') : undefined;
        return name?.valueKind === 'String' && name.getString() === keyword;
    }) : [];
    if (matches.length !== 1)
        return NativeToolExecutionResult.Reject('designer_list_field_mapping_missing', `The current datalist frame must contain a unique mapping for FieldName '${keyword}'.`);
    if (owner.kind === 'form')
        return { formIDs, keyword };
    const internalName = matches[0].tryGetProperty('InternalName');
    const binding = internalName?.valueKind === 'String' ? internalName.getString() : null;
    if (binding === null || isBuilderWhitespace(binding))
        return NativeToolExecutionResult.Reject('designer_list_field_mapping_missing', `The current datalist frame is missing InternalName for FieldName '${keyword}'.`);
    return { formIDs, keyword: '____customListFields_' + binding };
}
export const searchNativeDesignerObjects = createNativeDesignerSearchHandler(false);
export function createNativeDesignerSearchHandler(includeControlCapabilities, getFieldContext) {
    return function search(kinds = null, formIDs = null, variableGroups = null, keyword = null, fields = null, match = 'contains', sourceID = null, targetID = null, limit = 50, cursor = null, resolveListFieldBinding = false) {
        if (fields?.some(field => !['id', 'label', 'nv_label', 'type', 'name', 'binding', 'title', 'variableGroup'].includes(field)))
            return NativeToolExecutionResult.Reject('invalid_designer_search', 'fields must contain searchable object property names such as binding. Supply one search value in keyword.');
        if (!['contains', 'exact'].includes(match) || limit < 1 || limit > 100
            || kinds?.some(kind => !['dataReport', 'form', 'control', 'flow', 'node', 'sequenceFlow', 'variable'].includes(kind))
            || variableGroups?.some(group => !['basic', 'listref', 'tempVars', 'filter'].includes(group)))
            return NativeToolExecutionResult.Reject('invalid_designer_search', 'Search filters or pagination are invalid.');
        let value = { kinds, formIDs, variableGroups, keyword, fields, match, sourceID, targetID, limit, cursor };
        if (resolveListFieldBinding) {
            const resolved = listFieldSearch(getFieldContext?.(), keyword, formIDs);
            if (resolved instanceof NativeToolExecutionResult)
                return resolved;
            value = { ...resolved, kinds: ['control'], fields: ['binding'], match: 'exact', limit, cursor,
                variableGroups: null, sourceID: null, targetID: null };
        }
        const args = new NativeJsonElement(serializeNativeJson(value, searchType, 'wire'));
        const state = includeControlCapabilities && (!value.kinds?.length || value.kinds.includes('control')) ? new NativeJsonElement('{}') : null;
        return new NativeToolExecutionResult(null, new NativeDesignerClientToolInvocation('searchDesignerObjects', args, state), NativeToolExecutionStatus.AwaitingExternalJob);
    };
}
function nestedObject(node) {
    return node instanceof NativeJsonDomObject ? node : undefined;
}
async function readControlActions(type, bindings, signal) {
    const inline = type === 'toggle-panel';
    const owner = canonicalFormControlType(inline ? 'toggle' : type);
    const path = `schemas/control/${owner}/schema.json`;
    const resource = await bindings.ResourceCatalog.GetAsync(path, bindings.AllowedResourceScopes, signal);
    if (resource === null)
        return null;
    const schema = JSON.parse(resource.Content);
    if (!Array.isArray(schema?.control_types) || !schema.control_types.includes(owner)
        || !schema.configurations || typeof schema.configurations !== 'object' || Array.isArray(schema.configurations))
        throw new NativeChildRuntimeError('InvalidDataException', `Control Schema '${path}' must declare '${owner}' and contain configurations.`);
    const description = schema.configurations.children?.description;
    const configuration = inline && typeof description === 'string'
        ? JSON.parse(description)?.items?.properties : schema.configurations;
    return configuration == null ? null : readAllowedDynamicDisplayActions(configuration.attrs?.properties, inline);
}
function createControlCapabilityContinuation(bindings) {
    return async (resume, signal) => {
        const receipt = resume.ExternalResult ?? nativeExecutionStateError('Designer search continuation requires its client receipt.');
        if (!receipt.getProperty('ok').getBoolean())
            return NativeToolExecutionResult.Ok(receipt);
        const hash = bindings.JsonDomHashContext;
        const result = NativeJsonDomNode.parse(receipt.getRawText(), undefined, {}, hash).asObject();
        const actionsByType = new Map();
        for (const item of result.get('data').asObject().get('items').asArray()) {
            if (!(item instanceof NativeJsonDomObject) || item.get('ok')?.getValue(nativeJsonDomTypes.boolean) !== true
                || nestedObject(item.get('target'))?.get('kind')?.getValue(nativeJsonDomTypes.string) !== 'control')
                continue;
            const value = nestedObject(item.get('summary'))?.get('type');
            const type = value instanceof NativeJsonDomValue ? value.tryGetValue(nativeJsonDomTypes.string).value : null;
            if (typeof type !== 'string' || isBuilderWhitespace(type) || /[/\\]/u.test(type) || type === '.' || type === '..')
                continue;
            if (!actionsByType.has(type))
                actionsByType.set(type, await readControlActions(type, bindings, signal));
            const actions = actionsByType.get(type);
            if (actions != null)
                item.set('allowedDynamicDisplayActions', NativeJsonDomNode.parse(JSON.stringify(actions), undefined, {}, hash));
        }
        return NativeToolExecutionResult.Ok(new NativeJsonElement(result.toJsonString()));
    };
}
export class NativeDesignerReadObjectsTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return 'readDesignerObjects'; }
    get EventDisplayName() { return 'Read designer draft'; }
    get Description() { return 'Read authoritative unsaved client draft objects. Use summary to locate objects; use an exact control target with detail self to inspect its required, readonly, validation and dynamic-rule configuration without reading its descendants or modifying it. A missing property in a summary does not establish that configuration is unavailable. Each subtree item contains one complete native nested definition. Pagination splits targets, never descendants. Empty targets return the current designer root directory summaries.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['detail']); }
    CreateHandler(_context) {
        return this.bindings.BindHandler(readNativeDesignerObjects, [
            { Name: 'targets', ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false },
            { Name: 'detail', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: 'summary' },
            { Name: 'limit', ClrType: 'System.Int32', Description: null, Optional: true, DefaultValue: 50 },
            { Name: 'cursor', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
        ]);
    }
}
export class NativeDesignerSearchObjectsTool extends NativeAIBuilderTool {
    bindings;
    getFieldContext;
    constructor(bindings, getFieldContext) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.getFieldContext = getFieldContext;
    }
    get Name() { return 'searchDesignerObjects'; }
    get EventDisplayName() { return 'Search designer draft'; }
    get Description() { return 'Locate draft objects by identity, name, type or binding and return summaries. fields selects searchable object properties such as binding. Use keyword for one search value per call.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['keyword']); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeDesignerSearchHandler(this.bindings.controlCapabilities !== undefined, () => this.bindings.GetListFieldSearchContext?.(context) ?? this.getFieldContext?.(context)), [
            ...['kinds', 'formIDs', 'variableGroups'].map(Name => ({ Name, ClrType: 'System.String[]', Description: null, Optional: true, DefaultValue: null })),
            { Name: 'keyword', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, { Name: 'fields', ClrType: 'System.String[]', Description: null, Optional: true, DefaultValue: null },
            { Name: 'match', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: 'contains' },
            ...['sourceID', 'targetID'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null })),
            { Name: 'limit', ClrType: 'System.Int32', Description: null, Optional: true, DefaultValue: 50 }, { Name: 'cursor', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
            { Name: 'resolveListFieldBinding', ClrType: 'System.Boolean', Optional: true, DefaultValue: false,
                Description: 'Resolve one exact Data List FieldName in keyword against the current datalist frame and search its control binding. For a List Workflow supply formIDs from the current Workflow pages.' },
        ]);
    }
    CreateContinuationHandler(context) {
        const capabilities = this.bindings.controlCapabilities;
        return capabilities ? capabilities.BindContinuation(createControlCapabilityContinuation(capabilities.GetExecutionBindings(context))) : null;
    }
}
