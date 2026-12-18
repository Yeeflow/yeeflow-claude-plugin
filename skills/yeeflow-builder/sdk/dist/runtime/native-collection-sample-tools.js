import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport as Scene, NativeControlOperationKind, nativeListObject as n, nativeListEnumerable as sequence, anyNativeListSequence as any } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { collectionArgument as argument, collectionInvalid as invalid, collectionText as text, collectionBlank as blank, collectionOrdinal as ordinal, collectionObject } from './native-collection-configure-tool.js';
function operation(message) {
    throw new NativeChildRuntimeError('InvalidOperationException', message);
}
export class NativeCollectionSelectSampleHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async SelectAsync(requirement = null, cancellationToken) {
        const b = this.Bindings, accessor = b.AgentContext;
        if (b.Support.ReadOperation(accessor.Current).Kind !== NativeControlOperationKind.Create)
            return Result.Reject('collection_sample_selection_create_only', 'Sample selection is only valid when creating a Collection scene; updates preserve the trusted existing scene.');
        const request = this.ParseRequest(requirement), document = await this.GetRequiredAsync(NativeCollectionSelectSampleTool.SampleIndexPath, cancellationToken), index = Node.parse(document.Content, undefined, {}, b.Support.Bindings.JsonDomHashContext)?.asObject() ?? invalid('Collection Sample index must be a JSON object.'), candidates = this.ParseCandidates(index), selected = this.Select(candidates, request), fallback = selected.IsDefault;
        await accessor.UpdateStateAsync(b.ContextType, current => b.WithRecord(current.State, () => ({ SelectedSample: b.ConstructRecord('WorkflowCollectionSampleSelection', [
                selected.Id, selected.File, selected.RootType, selected.PrimaryCollectionNodeId, fallback
            ], () => ({
                RequestedCapabilities: [...request.RequiredCapabilities].sort(ordinal), SceneSlots: new Map([...selected.SceneSlots].map(([key, value]) => [key, b.ConstructRecord('WorkflowCollectionSceneSlot', [value.NvLabel, value.Type], () => ({}))]))
            })) })), cancellationToken);
        const sample = await this.GetRequiredAsync(`samples/control/collection/${selected.File}`, cancellationToken), root = Node.parse(sample.Content, undefined, {}, b.Support.Bindings.JsonDomHashContext)?.asObject() ?? invalid(`Collection Sample '${selected.File}' must be a JSON object.`);
        return new Result({
            sampleId: selected.Id, sampleFile: selected.File, rootType: selected.RootType, primaryCollectionNodeId: selected.PrimaryCollectionNodeId, fallbackUsed: fallback, matchedCapabilities: [...selected.Capabilities].filter(cap => request.RequiredCapabilities.has(cap)).sort((a, c) => b.CompareCurrentCultureStrings(a, c)), sceneSlots: [...selected.SceneSlots].map(([role, slot]) => ({
                role, type: slot.Type
            })), templateFields: Scene.FindDynamicFields(root), templateVariables: Scene.FindTemplateVariables(root)
        });
    }
    async GetRequiredAsync(path, cancellationToken) {
        return await this.Bindings.Support.Bindings.ResourceCatalog.GetAsync(path, ['control'], cancellationToken) ?? operation(`Required Collection Sample resource '${path}' was not found.`);
    }
    Select(candidates, request) {
        let fallback = null;
        for (const candidate of candidates)
            if (candidate.IsDefault) {
                if (fallback !== null)
                    operation('Sequence contains more than one matching element');
                fallback = candidate;
            }
        fallback ??= invalid('Collection Sample index must declare exactly one default Sample.');
        if ([...request.RequiredCapabilities].every(cap => cap === 'list'))
            return fallback;
        const selected = candidates.filter(candidate => !candidate.IsDefault && [...request.RequiredCapabilities].every(cap => candidate.Capabilities.has(cap))).sort((a, b) => a.Capabilities.size - b.Capabilities.size || b.Priority - a.Priority || ordinal(a.Id, b.Id))[0];
        return selected ?? fallback;
    }
    ParseRequest(value) {
        const required = new Set();
        if (value === null || value.valueKind === 'Null' || value.valueKind === 'Undefined')
            return { RequiredCapabilities: required };
        if (value.valueKind !== 'Object')
            argument('Collection sample requirement must be an object.', 'value');
        const view = value.tryGetProperty('view');
        if (view?.valueKind === 'String') {
            const item = view.getString();
            if (item === 'list' || item === 'card')
                required.add(item);
        }
        if (value.tryGetProperty('responsive')?.valueKind === 'True')
            required.add('responsive');
        const selection = value.tryGetProperty('selectionMode');
        if (selection?.valueKind === 'String' && selection.getString() === 'multiple')
            required.add('multi-select');
        const features = value.tryGetProperty('features');
        if (features !== undefined) {
            if (features.valueKind !== 'Array')
                argument('features must be an array.', 'value');
            for (const item of features.enumerateArray()) {
                if (item.valueKind !== 'String' || blank(item.getString()))
                    argument('Each feature must be a non-empty string.', 'value');
                required.add(trimBuilderWhitespace(n(item.getString())));
            }
        }
        return { RequiredCapabilities: required };
    }
    ParseCandidates(index) {
        const samples = index.get('samples')?.asArray() ?? invalid('Collection Sample index must contain a samples array.'), result = [];
        for (const sample of samples)
            if (sample instanceof Obj) {
                const id = this.Required(sample, 'id'), file = this.Required(sample, 'file'), rootType = this.Optional(sample, 'rootType') ?? 'collection', primary = this.Optional(sample, 'primaryCollectionNodeId'), isDefault = sample.get('isDefault')?.getValue(nativeJsonDomTypes.boolean) === true, priority = sample.get('priority')?.getValue(nativeJsonDomTypes.int32) ?? 0, capabilities = new Set();
                const array = sample.get('capabilities')?.asArray();
                if (array !== undefined)
                    for (const value of array)
                        if (value instanceof Val)
                            capabilities.add(value.getValue(nativeJsonDomTypes.string));
                const slots = this.ParseSceneSlots(sample);
                result.push({
                    Id: id, File: file, RootType: rootType, PrimaryCollectionNodeId: primary, IsDefault: isDefault, Priority: priority, Capabilities: capabilities, SceneSlots: slots
                });
            }
        return result;
    }
    ParseSceneSlots(sample) {
        const result = new Map(), slots = sample.get('sceneSlots');
        if (!(slots instanceof Obj))
            return result;
        for (const [role, node] of slots) {
            const slot = node?.asObject() ?? invalid(`Collection Sample scene slot '${role}' must be an object.`), nvLabel = this.Required(slot, 'nvLabel'), type = this.Required(slot, 'type');
            result.set(role, {
                NvLabel: nvLabel, Type: type
            });
        }
        return result;
    }
    Required(value, name) {
        return this.Optional(value, name) ?? invalid(`Collection Sample index entry requires '${name}'.`);
    }
    Optional(value, name) {
        const raw = text(value.get(name)), trimmed = raw === null ? null : trimBuilderWhitespace(raw);
        return trimmed !== null && trimmed.length > 0 ? trimmed : null;
    }
}
export class NativeCollectionInitializeSelectedSampleHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async InitializeAsync(cancellationToken) {
        const b = this.Bindings, accessor = b.AgentContext;
        if (b.Support.ReadOperation(accessor.Current).Kind !== NativeControlOperationKind.Create)
            return Result.Reject('collection_sample_initialization_create_only', 'Selected Samples are only used for create operations.');
        const selected = n(accessor.GetRequired(b.ContextType).State).SelectedSample ?? operation('Call collection_select_sample before collection_initialize_selected_sample.'), document = await b.Support.Bindings.ResourceCatalog.GetAsync(`samples/control/collection/${selected.SampleFile ?? ''}`, ['control'], cancellationToken) ?? operation(`Selected Collection Sample '${selected.SampleFile ?? ''}' was not found.`), root = Node.parse(document.Content, undefined, {}, b.Support.Bindings.JsonDomHashContext)?.asObject() ?? invalid('Selected Collection Sample must be a JSON object.');
        if (text(root.get('type')) !== selected.RootType)
            invalid('Selected Collection Sample root type no longer matches its Sample index.');
        let primary = Scene.GetPrimaryCollection(root, selected.PrimaryCollectionNodeId);
        Scene.RegenerateSceneIds(root, () => b.NextGuid());
        primary = Scene.GetPrimaryCollection(root, null);
        const needsActionUi = any(selected.RequestedCapabilities, cap => cap === 'create' || cap === 'row-edit' || cap === 'row-delete' || cap === 'batch-actions');
        Scene.ClearSampleActionBindings(root, primary, !needsActionUi);
        const available = new Map();
        for (const [role, slot] of sequence(selected.SceneSlots)) {
            if (Scene.FindNodes(root, n(slot).NvLabel, n(slot).Type).length === 1)
                available.set(role, slot);
        }
        const slots = [...available].map(([role, slot]) => {
            const node = Scene.FindRequiredNode(root, n(slot).NvLabel, n(slot).Type);
            return {
                role, nodeId: n(node.get('id')).getValue(nativeJsonDomTypes.string), type: n(slot).Type
            };
        });
        await accessor.UpdateStateAsync(b.ContextType, current => b.WithRecord(current.State, () => ({
            Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root), SelectedSample: b.WithRecord(n(n(current.State).SelectedSample), () => ({
                PrimaryCollectionNodeId: n(primary.get('id')).getValue(nativeJsonDomTypes.string), SceneSlots: available
            }))
        })), cancellationToken);
        return new Result({
            initialized: true, rootType: n(root.get('type')).getValue(nativeJsonDomTypes.string), rootId: n(root.get('id')).getValue(nativeJsonDomTypes.string), primaryCollectionId: n(primary.get('id')).getValue(nativeJsonDomTypes.string), sceneSlots: slots
        });
    }
}
export class NativeCollectionBindTemplateHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    get hash() {
        return this.Bindings.Support.Bindings.JsonDomHashContext;
    }
    literal(value) {
        return Val.create(value, typeof value === 'bigint' ? nativeJsonDomTypes.int64 : nativeJsonDomTypes.string, undefined, this.hash);
    }
    async BindAsync(source, fieldBindings, variableBindings, cancellationToken) {
        const b = this.Bindings, accessor = b.AgentContext, root = b.Support.GetCurrentDefinition(accessor.Current), agent = accessor.GetRequired(b.ContextType), collection = Scene.GetPrimaryCollection(root, n(agent.State).SelectedSample?.PrimaryCollectionNodeId ?? null), list = this.ConfigureSource(collection, source);
        Scene.ReplaceDataListBindings(root, list);
        const fields = Scene.ReplaceExactStrings(root, this.ParseBindings(fieldBindings, 'fieldBindings')), variables = Scene.ReplaceExactStrings(root, this.ParseBindings(variableBindings, 'variableBindings'));
        if (b.Support.ReadOperation(accessor.Current).Kind === NativeControlOperationKind.Create && n(agent.State).SelectedSample !== null) {
            const selected = n(agent.State.SelectedSample), data = n(n(collection.get('attrs')).get('data')).asObject();
            for (const property of ['filter', 'sort', 'sortingfilter'])
                data.remove(property);
            if (!any(selected.RequestedCapabilities, capability => capability === 'search')) {
                data.remove('fulltext');
                const slot = n(selected.SceneSlots).get('search');
                if (slot !== undefined)
                    for (const search of Scene.FindNodes(root, n(slot).NvLabel, n(slot).Type)) {
                        const parent = search.parent;
                        if (parent instanceof Arr)
                            parent.remove(search);
                    }
            }
        }
        await accessor.UpdateStateAsync(b.ContextType, current => b.WithRecord(current.State, () => ({ Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root) })), cancellationToken);
        return new Result({
            bound: true, source: { listId: n(list.get('ListID')).getValue(nativeJsonDomTypes.string) }, fieldReplacements: fields, variableReplacements: variables, unresolvedTemplateVariables: Scene.FindTemplateVariables(root)
        });
    }
    ConfigureSource(collection, source) {
        const listId = source.valueKind === 'Object' ? source.tryGetProperty('listId') : undefined;
        if (source.valueKind !== 'Object' || listId?.valueKind !== 'String' || blank(listId.getString()))
            argument('source.listId is required.', 'source');
        const attrs = collection.get('attrs');
        if (!(attrs instanceof Obj))
            invalid('Primary Collection must contain attrs.');
        let data = attrs.get('data');
        if (!(data instanceof Obj))
            data = collectionObject(this.hash);
        attrs.set('data', data);
        const list = collectionObject(this.hash, () => [['ListID', () => this.literal(trimBuilderWhitespace(n(listId.getString())))]]), appId = source.tryGetProperty('appId');
        if (appId !== undefined) {
            const value = this.Bindings.TryGetInt64(appId);
            if (value.success && value.value > 0n)
                list.set('AppID', this.literal(value.value));
        }
        const set = source.tryGetProperty('listSetId');
        if (set?.valueKind === 'String' && !blank(set.getString()))
            list.set('ListSetID', this.literal(trimBuilderWhitespace(n(set.getString()))));
        const title = source.tryGetProperty('title');
        if (title?.valueKind === 'String' && !blank(title.getString()))
            list.set('Title', this.literal(trimBuilderWhitespace(n(title.getString()))));
        data.set('list', list);
        return list;
    }
    ParseBindings(value, name) {
        if (value.valueKind !== 'Array')
            argument(`${name} must be an array.`);
        const result = new Map();
        for (const item of value.enumerateArray()) {
            const from = item.valueKind === 'Object' ? item.tryGetProperty('from') : undefined, to = from?.valueKind === 'String' ? item.tryGetProperty('to') : undefined;
            if (item.valueKind !== 'Object' || from?.valueKind !== 'String' || to?.valueKind !== 'String' || blank(from.getString()) || blank(to.getString()))
                argument(`Each ${name} item requires non-empty from and to.`);
            const key = trimBuilderWhitespace(n(from.getString())), replacement = trimBuilderWhitespace(n(to.getString()));
            if (result.has(key))
                argument(`Duplicate ${name} source '${from.getString() ?? ''}'.`);
            result.set(key, replacement);
        }
        return result;
    }
}
export const nativeCollectionSelectSampleParameters = [{
        Name: 'requirement', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Normalized visual and behavioral requirements for the Collection scene.', Optional: true, DefaultValue: null
    }, {
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export const nativeCollectionInitializeSelectedSampleParameters = [{
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export const nativeCollectionBindTemplateParameters = ['source', 'fieldBindings', 'variableBindings'].map(Name => ({
    Name, ClrType: 'System.Text.Json.JsonElement', Description: null, Optional: false
})).concat({
    Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
});
export class NativeCollectionSelectSampleTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_select_sample';
    static SampleIndexPath = 'samples/control/collection/index.json';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionSelectSampleTool.ToolName;
    }
    get EventDisplayName() {
        return 'Select Collection Sample';
    }
    get AgentContextType() {
        return this.Operations.GetCollectionContextType();
    }
    get Description() {
        return 'Select the best approved Collection Sample for a normalized scene requirement. Use this before initializing a new Collection; if no specialized Sample covers every requested capability, it selects Default Collection.';
    }
    get InputSchemaJson() {
        return nativeCollectionSelectSampleInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, ['view', 'selectionMode']);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionSelectSampleHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionSelectSampleParameters);
    }
}
export class NativeCollectionInitializeSelectedSampleTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_initialize_selected_sample';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionInitializeSelectedSampleTool.ToolName;
    }
    get EventDisplayName() {
        return 'Initialize Collection Scene';
    }
    get AgentContextType() {
        return this.Operations.GetCollectionContextType();
    }
    get Description() {
        return 'Initialize a new Collection from the Sample selected by collection_select_sample. A scene Sample retains its outer container root; a basic Sample retains its collection root.';
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, []);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionInitializeSelectedSampleHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionInitializeSelectedSampleParameters);
    }
}
export class NativeCollectionBindTemplateTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_bind_template';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionBindTemplateTool.ToolName;
    }
    get EventDisplayName() {
        return 'Bind Collection Template';
    }
    get AgentContextType() {
        return this.Operations.GetCollectionContextType();
    }
    get Description() {
        return 'Bind a selected Collection Sample to the trusted data source, fields, and existing workflow variables. Use the placeholder names returned by collection_select_sample; do not invent source IDs or variable IDs.';
    }
    get InputSchemaJson() {
        return nativeCollectionBindTemplateInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, []);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionBindTemplateHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionBindTemplateParameters);
    }
}
export const nativeCollectionSelectSampleInputSchema = `{
  "type": "object", "additionalProperties": false,
  "required": ["requirement"],
  "properties": {
    "requirement": {
      "type": "object", "additionalProperties": false,
      "properties": {
        "view": { "type": "string", "enum": ["list", "card", "default"] },
        "responsive": { "type": "boolean" },
        "selectionMode": { "type": "string", "enum": ["none", "multiple"] },
        "features": {
          "type": "array", "maxItems": 20, "uniqueItems": true,
          "items": { "type": "string", "enum": ["search", "create", "pagination", "row-edit", "row-delete", "batch-actions", "image", "user", "attachment", "progress", "status"] }
        }
      }
    }
  }
}`;
export const nativeCollectionBindTemplateInputSchema = `{
  "type": "object", "additionalProperties": false,
  "required": ["source", "fieldBindings", "variableBindings"],
  "properties": {
    "source": {
      "type": "object", "additionalProperties": false, "required": ["listId"],
      "properties": {
        "appId": { "type": "integer", "minimum": 1 },
        "listId": { "type": "string", "minLength": 1 },
        "listSetId": { "type": "string", "minLength": 1 },
        "title": { "type": "string", "minLength": 1 }
      }
    },
    "fieldBindings": { "type": "array", "maxItems": 50, "items": { "$ref": "#/$defs/binding" } },
    "variableBindings": { "type": "array", "maxItems": 50, "items": { "$ref": "#/$defs/binding" } }
  },
  "$defs": {
    "binding": {
      "type": "object", "additionalProperties": false, "required": ["from", "to"],
      "properties": {
        "from": { "type": "string", "minLength": 1 },
        "to": { "type": "string", "minLength": 1 }
      }
    }
  }
}`;
