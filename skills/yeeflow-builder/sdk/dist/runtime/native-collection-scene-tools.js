import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport as Scene } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { collectionArgument as argument, collectionInvalid as invalid, collectionText as text, collectionBlank as blank, collectionOrdinal as ordinal, collectionObject } from './native-collection-configure-tool.js';
import { NativeCollectionSelectSampleTool } from './native-collection-sample-tools.js';
function operation(message) {
    throw new NativeChildRuntimeError('InvalidOperationException', message);
}
export class NativeCollectionSceneConfigureHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    scalar(value) {
        return Val.create(value, typeof value === 'number' ? nativeJsonDomTypes.int32 : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.string, undefined, this.Bindings.Support.Bindings.JsonDomHashContext);
    }
    async ConfigureAsync(configuration = null, cancellationToken) {
        if (configuration === null || configuration.valueKind !== 'Object')
            argument('collection_scene_configure requires a configuration object.', 'configuration');
        const b = this.Bindings, accessor = b.AgentContext, root = b.Support.GetCurrentDefinition(accessor.Current), slots = await this.LoadSlotsAsync(cancellationToken), changed = [];
        const title = configuration.tryGetProperty('title');
        if (title !== undefined) {
            const node = this.ResolveSlot(root, slots, 'title'), attrs = this.EnsureObject(node, 'attrs'), headc = this.EnsureObject(attrs, 'headc'), content = this.EnsureObject(headc, 'title');
            content.set('value', this.scalar(this.ReadText(title, 'title')));
            content.set('variable', null);
            changed.push('title');
        }
        const search = configuration.tryGetProperty('search');
        if (search !== undefined) {
            if (search.valueKind !== 'Object')
                argument('search must be an object.', 'configuration');
            const node = this.ResolveSlot(root, slots, 'search'), label = search.tryGetProperty('label');
            if (label !== undefined)
                node.set('label', this.scalar(this.ReadText(label, 'search.label')));
            const placeholder = search.tryGetProperty('placeholder');
            if (placeholder !== undefined)
                this.EnsureObject(node, 'attrs').set('placeholder', this.scalar(this.ReadText(placeholder, 'search.placeholder')));
            changed.push('search');
        }
        const primary = configuration.tryGetProperty('primaryAction');
        if (primary !== undefined) {
            const label = primary.valueKind === 'Object' ? primary.tryGetProperty('label') : undefined;
            if (primary.valueKind !== 'Object' || label === undefined)
                argument('primaryAction.label is required.', 'configuration');
            this.ResolveSlot(root, slots, 'primaryAction').set('label', this.scalar(this.ReadText(label, 'primaryAction.label')));
            changed.push('primaryAction');
        }
        const batch = configuration.tryGetProperty('batchActions');
        if (batch !== undefined) {
            if (batch.valueKind !== 'Object')
                argument('batchActions must be an object.', 'configuration');
            const complete = batch.tryGetProperty('completeLabel');
            if (complete !== undefined) {
                this.ResolveSlot(root, slots, 'batchCompleteAction').set('label', this.scalar(this.ReadText(complete, 'batchActions.completeLabel')));
                changed.push('batchCompleteAction');
            }
            const remove = batch.tryGetProperty('deleteLabel');
            if (remove !== undefined) {
                this.ResolveSlot(root, slots, 'batchDeleteAction').set('label', this.scalar(this.ReadText(remove, 'batchActions.deleteLabel')));
                changed.push('batchDeleteAction');
            }
        }
        const pagination = configuration.tryGetProperty('pagination');
        if (pagination !== undefined) {
            this.ConfigurePagination(root, pagination);
            changed.push('pagination');
        }
        if (changed.length === 0)
            argument('collection_scene_configure requires at least one supported scene change.', 'configuration');
        await accessor.UpdateStateAsync(b.ContextType, current => b.WithRecord(current.State, () => ({ Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root) })), cancellationToken);
        return new Result({
            configured: true, changedSlots: [...new Set(changed)], availableSlots: this.GetAvailableSlots(root, slots).sort(ordinal)
        });
    }
    async LoadSlotsAsync(cancellationToken) {
        const b = this.Bindings, document = await b.Support.Bindings.ResourceCatalog.GetAsync(NativeCollectionSceneConfigureTool.SampleIndexPath, ['control'], cancellationToken) ?? operation('Collection Sample index was not found.'), samples = Node.parse(document.Content, undefined, {}, b.Support.Bindings.JsonDomHashContext)?.get('samples')?.asArray() ?? invalid('Collection Sample index must contain a samples array.'), result = new Map();
        for (const sample of samples)
            if (sample instanceof Obj) {
                const slots = sample.get('sceneSlots');
                if (!(slots instanceof Obj))
                    continue;
                for (const [role, node] of slots) {
                    const slot = node?.asObject() ?? invalid(`Collection scene slot '${role}' must be an object.`), candidate = {
                        NvLabel: this.ReadRequiredString(slot, 'nvLabel'), Type: this.ReadRequiredString(slot, 'type')
                    }, existing = result.get(role);
                    if (existing !== undefined && (existing.NvLabel !== candidate.NvLabel || existing.Type !== candidate.Type))
                        invalid(`Collection scene slot '${role}' has inconsistent selectors.`);
                    result.set(role, candidate);
                }
            }
        return result;
    }
    ResolveSlot(root, slots, role) {
        const slot = slots.get(role) ?? operation(`Collection Samples do not declare scene slot '${role}'.`);
        return Scene.FindRequiredNode(root, slot.NvLabel, slot.Type);
    }
    GetAvailableSlots(root, slots) {
        return [...slots].filter(([, slot]) => Scene.FindNodes(root, slot.NvLabel, slot.Type).length === 1).map(([role]) => role);
    }
    ConfigurePagination(root, pagination) {
        if (pagination.valueKind !== 'Object')
            argument('pagination must be an object.', 'pagination');
        const mode = pagination.tryGetProperty('mode'), semantic = mode !== undefined, enabled = pagination.tryGetProperty('enabled');
        if (semantic === (enabled !== undefined) || semantic && pagination.tryGetProperty('pageSize') !== undefined || !semantic && pagination.tryGetProperty('count') !== undefined)
            argument('Use pagination.mode/count or legacy enabled/pageSize, never both.', 'pagination');
        let paged, size;
        if (semantic) {
            const name = mode.valueKind === 'String' ? mode.getString() : null;
            if (name !== 'topN' && name !== 'paged')
                argument('pagination.mode must be topN or paged and requires count.', 'pagination');
            size = pagination.tryGetProperty('count') ?? argument('pagination.mode must be topN or paged and requires count.', 'pagination');
            paged = name === 'paged';
        }
        else {
            if (enabled?.valueKind !== 'True' && enabled?.valueKind !== 'False')
                argument('pagination.enabled must be a boolean.', 'pagination');
            paged = enabled.getBoolean();
            size = pagination.tryGetProperty('pageSize') ?? new NativeJsonElement();
        }
        if (size.valueKind !== 'Undefined') {
            const count = this.Bindings.TryGetInt32(size);
            if (!count.success || count.value < 1 || count.value > 1000)
                argument('pagination.count or pageSize must be an integer from 1 through 1000.', 'pagination');
        }
        const collection = Scene.GetPrimaryCollection(root, null), attrs = this.EnsureObject(collection, 'attrs'), data = this.EnsureObject(attrs, 'data');
        data.set('limit', this.scalar(!paged));
        if (size.valueKind !== 'Undefined')
            data.set('ps', this.scalar(this.Bindings.GetInt32(size)));
    }
    EnsureObject(parent, property) {
        const value = parent.get(property);
        if (value instanceof Obj)
            return value;
        const created = collectionObject(this.Bindings.Support.Bindings.JsonDomHashContext);
        parent.set(property, created);
        return created;
    }
    ReadText(value, property) {
        if (value.valueKind !== 'String' || blank(value.getString()))
            argument(`${property} must be a non-empty string.`);
        return trimBuilderWhitespace(value.getString());
    }
    ReadRequiredString(value, property) {
        const raw = text(value.get(property)), trimmed = raw === null ? null : trimBuilderWhitespace(raw);
        return trimmed !== null && trimmed.length > 0 ? trimmed : invalid(`Collection scene slot requires '${property}'.`);
    }
}
export const nativeCollectionSceneConfigureParameters = [{
        Name: 'configuration', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Requested changes to declared non-Collection scene slots.', Optional: true, DefaultValue: null
    }, {
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export class NativeCollectionSceneConfigureTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_scene_configure';
    static SampleIndexPath = NativeCollectionSelectSampleTool.SampleIndexPath;
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionSceneConfigureTool.ToolName;
    }
    get EventDisplayName() {
        return 'Configure Collection Scene';
    }
    get AgentContextType() {
        return this.Operations.GetCollectionContextType();
    }
    get Description() {
        return 'Update declared non-Collection slots in a Collection scene: title, search text, primary action text, batch-action text, and legacy pagination or Top N. Pagination is retained for existing calls; new default data ordering, Top N, and page-size requests are applied by the parent Control Agent. It can modify only slots declared by the selected Collection Samples; never provide node IDs, paths, raw control JSON, or Action bindings.';
    }
    get InputSchemaJson() {
        return nativeCollectionSceneConfigureInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, ['title']);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionSceneConfigureHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionSceneConfigureParameters);
    }
}
export const nativeCollectionSceneConfigureInputSchema = `{
  "type": "object", "additionalProperties": false, "required": ["configuration"],
  "properties": {
    "configuration": {
      "type": "object", "additionalProperties": false, "minProperties": 1,
      "properties": {
        "title": { "type": "string", "minLength": 1, "maxLength": 200 },
        "search": {
          "type": "object", "additionalProperties": false, "minProperties": 1,
          "properties": {
            "label": { "type": "string", "minLength": 1, "maxLength": 200 },
            "placeholder": { "type": "string", "minLength": 1, "maxLength": 200 }
          }
        },
        "primaryAction": {
          "type": "object", "additionalProperties": false, "required": ["label"],
          "properties": { "label": { "type": "string", "minLength": 1, "maxLength": 200 } }
        },
        "batchActions": {
          "type": "object", "additionalProperties": false, "minProperties": 1,
          "properties": {
            "completeLabel": { "type": "string", "minLength": 1, "maxLength": 200 },
            "deleteLabel": { "type": "string", "minLength": 1, "maxLength": 200 }
          }
        },
        "pagination": {
          "type": "object", "additionalProperties": false,
          "oneOf": [
            { "required": ["mode", "count"], "not": { "anyOf": [{ "required": ["enabled"] }, { "required": ["pageSize"] }] } },
            { "required": ["enabled"], "not": { "anyOf": [{ "required": ["mode"] }, { "required": ["count"] }] } }
          ],
          "properties": {
            "mode": { "type": "string", "enum": ["topN", "paged"], "description": "topN fixes the total number returned; paged sets records per page." },
            "count": { "type": "integer", "minimum": 1, "maximum": 1000 },
            "enabled": { "type": "boolean" },
            "pageSize": { "type": "integer", "minimum": 1, "maximum": 1000 }
          }
        }
      }
    }
  }
}`;
