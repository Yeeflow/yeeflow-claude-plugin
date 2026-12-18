import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomNode as JsonNode, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../core/index.js';
import { nativeListObject as n } from '../core/index.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { requireNativeSublistObject as requireObject } from '../core/index.js';
import { readNativeSublistEnum as readEnum, readNativeSublistString as readString, readRequiredNativeSublistString as readRequiredString, readRequiredNativeSublistNodeString as readNode, nativeSublistDeviceValue as deviceValue, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from '../core/index.js';
import { applyNativeControlToolPresentationDefaults } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeSublistTableChildBuilder } from './native-sublist-table-child-builder.js';
import { createNativeSublistCapturedSupport, getNativeSublistDefinition, isNativeSublistException } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistConfigureLayoutHandler {
    ResourceCatalog;
    AgentContext;
    Bindings;
    support;
    constructor(ResourceCatalog, AgentContext, Bindings) {
        this.ResourceCatalog = ResourceCatalog;
        this.AgentContext = AgentContext;
        this.Bindings = Bindings;
        this.support = createNativeSublistCapturedSupport(ResourceCatalog, Bindings);
    }
    Object() { return new Obj(undefined, undefined, this.Bindings.HashContext); }
    async ConfigureAsync(configuration = null, ct) {
        try {
            return await this.ConfigureCoreAsync(configuration, ct);
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', this.Bindings.Primitives))
                throw error;
            return Result.Reject('sublist_layout_configuration_invalid', error.message);
        }
    }
    async ConfigureCoreAsync(configuration, ct) {
        if (configuration === null || configuration.valueKind !== 'Object')
            return Result.Reject('sublist_layout_configuration_required', 'sublist_configure_layout requires a configuration object.');
        const value = configuration, b = this.Bindings, sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support), attrs = requireObject(sublist, 'attrs');
        attrs.set('list-pattern', str('dynamic'));
        const display = value.tryGetProperty('displayPreference');
        let preference;
        if (display !== undefined)
            preference = readEnum(display, 'displayPreference', ['default', 'list', 'card']);
        else {
            const existing = text(attrs.get('list-display-preference'));
            preference = existing !== null && ['default', 'list', 'card'].includes(existing) ? existing : 'card';
        }
        attrs.set('list-display-preference', str(preference));
        const variables = attrs.get('list-variables')?.asArray() ?? invalid('Configure Sublist fields before configuring a dynamic layout.');
        const fields = new Set();
        for (const item of variables)
            if (item instanceof Obj) {
                const id = text(item.get('id'));
                if (!isBuilderWhitespace(id ?? ''))
                    fields.add(n(id));
            }
        const listFields = attrs.get('list-fields')?.asArray() ?? invalid('Configure Sublist field editors before configuring a dynamic layout.'), fieldControls = b.Primitives.CreateOrdinalDictionary();
        for (const item of listFields)
            if (item instanceof Obj) {
                const id = text(item.get('id'));
                if (id !== null && id.length > 0 && item.get('control') instanceof Obj)
                    fieldControls.Add(n(item.get('id')).getValue(nativeJsonDomTypes.string), n(item.get('control')).asObject());
            }
        const candidate = sublist.get('children'), children = candidate instanceof Arr ? candidate : new Arr();
        sublist.set('children', children);
        const ensureNode = (type) => {
            const existing = b.Primitives.SingleOrDefault(this.Objects(children), node => text(node.get('type')) === type);
            if (existing !== null)
                return existing;
            const node = this.Node(type);
            requireObject(node, 'attrs').set('list_control_id', str(readNode(sublist, 'id')));
            children.add(node);
            return node;
        };
        const cardFields = value.tryGetProperty('cardFields');
        if (cardFields !== undefined) {
            const body = ensureNode('list-body'), destination = n(body.get('children')).asArray(), requestedFields = new Set();
            for (const cardField of cardFields.enumerateArray()) {
                const field = readRequiredString(cardField, 'field');
                if (!fields.has(field) || requestedFields.has(field))
                    argument(`Sublist card field '${field}' is unknown or duplicated.`);
                requestedFields.add(field);
                const existing = b.Primitives.FirstOrDefault(this.EnumerateLayoutObjects(body), node => node.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true && text(node.get('binding')) === field);
                if (existing !== null) {
                    const updatedLabel = cardField.tryGetProperty('label');
                    if (updatedLabel !== undefined)
                        existing.set('label', str(readString(updatedLabel, 'label')));
                    continue;
                }
                const explicitLabel = cardField.tryGetProperty('label'), label = explicitLabel !== undefined ? readString(explicitLabel, 'label') : n(fieldControls.GetItem(field).get('label')).getValue(nativeJsonDomTypes.string);
                destination.add(this.CreateFieldLayoutControl(fieldControls, field, label, n(body.get('id')).getValue(nativeJsonDomTypes.string), true));
            }
        }
        const buttons = [], actionButtons = value.tryGetProperty('actionButtons');
        if (actionButtons !== undefined) {
            const newRequests = [], updatedIds = new Set();
            for (const request of actionButtons.enumerateArray()) {
                const label = readRequiredString(request, 'label'), placement = readEnum(request.getProperty('placement'), 'placement', ['item', 'footer']), kindValue = request.tryGetProperty('kind');
                const kind = kindValue !== undefined ? readEnum(kindValue, 'kind', ['add', 'import', 'copy', 'move', 'delete', 'update', 'custom']) : null, orderValue = request.tryGetProperty('order'), order = orderValue !== undefined ? b.Primitives.GetInt32(orderValue) : null;
                if (order !== null && order < 0)
                    argument('Action order must be non-negative.');
                const parent = ensureNode(placement === 'item' ? 'list-body' : 'list-footer'), idValue = request.tryGetProperty('id');
                if (idValue !== undefined) {
                    const id = readString(idValue, 'id');
                    if (updatedIds.has(id))
                        argument(`Button '${id}' was supplied more than once.`);
                    updatedIds.add(id);
                    const button = b.Primitives.SingleOrDefault(this.EnumerateActionButtons(parent), node => text(node.get('id')) === id) ?? argument(`Button '${id}' was not found in placement '${placement}'.`);
                    if (order !== null)
                        argument('order applies to new buttons only; use an explicit card composition to reorder existing row buttons.');
                    button.set('label', str(label));
                    if (kind !== null) {
                        requireObject(button, 'attrs').set('icon-type', str('3'));
                        n(button.get('attrs')).set('icon', str(this.ActionIcon(kind)));
                    }
                    buttons.push({ id, label, placement });
                    continue;
                }
                let duplicate = false;
                for (const node of this.EnumerateActionButtons(parent))
                    if (text(node.get('label')) === label) {
                        duplicate = true;
                        break;
                    }
                if (duplicate || newRequests.some(item => item.Placement === placement && item.Label === label))
                    argument(`A button named '${label}' already exists in '${placement}'. Supply its actual id to update it.`);
                newRequests.push({ Label: label, Placement: placement, Kind: kind, Order: order });
            }
            for (const group of b.Primitives.GroupByOrdinal(newRequests, request => request.Placement)) {
                const parent = ensureNode(group.Key === 'item' ? 'list-body' : 'list-footer'), parentId = n(parent.get('id')).getValue(nativeJsonDomTypes.string), destination = n(parent.get('children')).asArray(), ordered = [...this.OrderActions(group.Values)];
                if (group.Key === 'footer' && ordered.length > 1) {
                    const menu = await this.CreateFooterActionMenuAsync(parentId, ordered, ct);
                    destination.add(menu);
                    for (const button of this.EnumerateActionButtons(menu))
                        buttons.push({ id: n(button.get('id')).getValue(nativeJsonDomTypes.string), label: n(button.get('label')).getValue(nativeJsonDomTypes.string), placement: group.Key });
                }
                else
                    for (const request of ordered) {
                        const button = await this.CreateLayoutActionButtonAsync(request.Label, request.Kind, parentId, group.Key === 'footer', ct);
                        destination.add(button);
                        buttons.push({ id: n(button.get('id')).getValue(nativeJsonDomTypes.string), label: request.Label, placement: request.Placement });
                    }
            }
        }
        const footerRequests = value.tryGetProperty('footerChildren');
        if (footerRequests !== undefined) {
            const footer = ensureNode('list-footer'), content = await new NativeSublistTableChildBuilder(this.ResourceCatalog, b).BuildContentAsync(footerRequests, b.Primitives.CreateOrdinalDictionary(), n(footer.get('id')).getValue(nativeJsonDomTypes.string), ct);
            for (const child of [...content]) {
                content.remove(child);
                n(footer.get('children')).asArray().add(child);
            }
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        const layouts = [];
        for (const node of this.Objects(children))
            layouts.push({ id: n(node.get('id')).getValue(nativeJsonDomTypes.string), type: n(node.get('type')).getValue(nativeJsonDomTypes.string) });
        const footer = b.Primitives.SingleOrDefault(this.Objects(children), node => text(node.get('type')) === 'list-footer'), footerNodes = footer?.get('children')?.asArray();
        let footerChildren = null;
        if (footerNodes !== undefined) {
            const projection = [];
            for (const node of this.Objects(footerNodes))
                projection.push({ id: n(node.get('id')).getValue(nativeJsonDomTypes.string), type: n(node.get('type')).getValue(nativeJsonDomTypes.string) });
            footerChildren = projection;
        }
        return new Result({ configured: true, displayPreference: preference, buttons, layouts, footerChildren });
    }
    *Objects(nodes) { for (const node of n(nodes))
        if (node instanceof Obj)
            yield node; }
    *EnumerateLayoutObjects(node) { yield node; for (const child of n(node).get('children')?.asArray() ?? [])
        if (child instanceof Obj)
            yield* this.EnumerateLayoutObjects(child); }
    async CreateLayoutActionButtonAsync(label, kind, parentId, footer, ct) {
        const button = footer ? await this.support.LoadControlSampleAsync('action_button', 'sublist-footer-action', ct) : await this.support.LoadDefaultControlSampleAsync('action_button', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(button);
        button.set('label', str(label));
        applyNativeControlToolPresentationDefaults(button);
        const attrs = requireObject(button, 'attrs');
        attrs.set('parent', str(parentId));
        attrs.set('action-type', null);
        attrs.set('control_action', null);
        if (kind !== null) {
            attrs.set('icon-type', str('3'));
            attrs.set('icon', str(this.ActionIcon(kind)));
        }
        return button;
    }
    async CreateFooterActionMenuAsync(parentId, requests, ct) {
        const menu = await this.support.LoadControlSampleAsync('dropbar', 'row-action-menu', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(menu);
        this.SetParents(menu, parentId);
        const attrs = requireObject(menu, 'attrs'), addMenu = requests.some(request => request.Kind === 'add');
        n(n(attrs.get('button')).asObject().get('text')).asObject().set('value', str(addMenu ? 'Add' : '操作'));
        n(attrs.get('button')).asObject().set('before_icon', str(addMenu ? 'fa-regular fa-plus' : 'fa-regular fa-ellipsis'));
        const panel = n(this.Bindings.Primitives.Single(n(menu.get('children')).asArray())).asObject(), actions = n(panel.get('children')).asArray(), seed = this.Bindings.Primitives.First(this.Objects(actions), node => text(node.get('type')) === 'action_button');
        actions.clear();
        const panelId = n(panel.get('id')).getValue(nativeJsonDomTypes.string);
        for (const request of requests)
            actions.add(await this.CreateLayoutActionButtonFromSeedAsync(seed, request.Label, request.Kind, panelId));
        return menu;
    }
    OrderActions(requests) { return this.Bindings.Primitives.OrderByInt32ThenByOrdinal(requests, request => request.Order ?? this.DefaultActionOrder(request.Kind), request => request.Label); }
    DefaultActionOrder(kind) { switch (kind) {
        case 'add': return 10;
        case 'import': return 20;
        case 'update': return 30;
        case 'copy': return 40;
        case 'move': return 50;
        case 'delete': return 100;
        default: return 60;
    } }
    async CreateLayoutActionButtonFromSeedAsync(seed, label, kind, parentId) {
        const button = n(seed).deepClone().asObject();
        NativeSampleJsonIdRegenerator.RegenerateIds(button);
        button.set('label', str(label));
        applyNativeControlToolPresentationDefaults(button);
        const attrs = requireObject(button, 'attrs');
        attrs.set('parent', str(parentId));
        attrs.set('action-type', null);
        attrs.set('control_action', null);
        if (kind !== null) {
            attrs.set('icon-type', str('3'));
            attrs.set('icon', str(this.ActionIcon(kind)));
        }
        return button;
    }
    ActionIcon(kind) { switch (kind) {
        case 'add': return 'fa-regular fa-plus-large';
        case 'import': return 'fa-regular fa-file-import';
        case 'copy': return 'fa-regular fa-copy';
        case 'move': return 'fa-regular fa-arrow-up';
        case 'delete': return 'fa-regular fa-trash';
        case 'update': return 'fa-regular fa-pencil';
        default: return 'fa-regular fa-ellipsis';
    } }
    *EnumerateActionButtons(node) { if (!(node instanceof Obj))
        return; if (text(node.get('type')) === 'action_button')
        yield node; const children = node.get('children'); if (children instanceof Arr)
        for (const child of children)
            if (child !== null)
                yield* this.EnumerateActionButtons(child); }
    SetParents(node, parentId) { requireObject(node, 'attrs').set('parent', str(parentId)); const children = node.get('children'); if (!(children instanceof Arr))
        return; const id = n(node.get('id')).getValue(nativeJsonDomTypes.string); for (const child of this.Objects(children))
        this.SetParents(child, id); }
    Node(type) { const node = this.Object(); node.set('id', str(this.Bindings.Primitives.NextGuid())); node.set('type', str(type)); node.set('attrs', this.Object()); node.set('children', new Arr()); return node; }
    CreateFieldLayoutControl(controls, field, label, parentId, displayLabel) {
        const control = n(controls).TryGetValue(field);
        if (!control.found)
            invalid(`Sublist field '${field}' has no approved editor control.`);
        const child = this.Bindings.FieldConfiguration.CreateLayoutCopy(n(control.value));
        child.set('label', str(label));
        const attrs = requireObject(child, 'attrs');
        attrs.set('parent', str(parentId));
        child.set('displayLabel', deviceValue(displayLabel));
        return child;
    }
}
export const nativeSublistConfigureLayoutInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\n    \"configuration\"\n  ],\n  \"properties\": {\n    \"configuration\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"minProperties\": 1,\n      \"properties\": {\n        \"displayPreference\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"default\",\n            \"list\",\n            \"card\"\n          ]\n        },\n        \"cardFields\": {\n          \"type\": \"array\",\n          \"maxItems\": 30,\n          \"items\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"required\": [\n              \"field\"\n            ],\n            \"properties\": {\n              \"field\": {\n                \"type\": \"string\",\n                \"minLength\": 1\n              },\n              \"label\": {\n                \"type\": \"string\",\n                \"minLength\": 1\n              }\n            }\n          }\n        },\n        \"actionButtons\": {\n          \"type\": \"array\",\n          \"maxItems\": 20,\n          \"items\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"required\": [\n              \"label\",\n              \"placement\"\n            ],\n            \"properties\": {\n              \"id\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"description\": \"Existing button ID to update; omit only when creating a new button.\"\n              },\n              \"label\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"maxLength\": 200\n              },\n              \"placement\": {\n                \"type\": \"string\",\n                \"enum\": [\n                  \"item\",\n                  \"footer\"\n                ]\n              },\n              \"kind\": {\n                \"type\": \"string\",\n                \"enum\": [\n                  \"add\",\n                  \"import\",\n                  \"copy\",\n                  \"move\",\n                  \"delete\",\n                  \"update\",\n                  \"custom\"\n                ]\n              },\n              \"order\": {\n                \"type\": \"integer\",\n                \"minimum\": 0,\n                \"description\": \"Use only when the requirement explicitly specifies an action order.\"\n              }\n            }\n          }\n        },\n        \"footerChildren\": {\n          \"type\": \"array\",\n          \"minItems\": 1,\n          \"maxItems\": 30,\n          \"items\": {\n            \"$ref\": \"#/$defs/child\"\n          }\n        }\n      }\n    }\n  },\n  \"$defs\": {\n    \"child\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\n        \"kind\"\n      ],\n      \"properties\": {\n        \"kind\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"control\"\n          ]\n        },\n        \"field\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 128\n        },\n        \"type\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"container\",\n            \"flex_grid\",\n            \"dropbar\",\n            \"heading\",\n            \"text-editor\",\n            \"picture\",\n            \"line\",\n            \"gap\",\n            \"action_button\",\n            \"icon\",\n            \"icon_list\",\n            \"alert\",\n            \"qrcode\",\n            \"barcode\",\n            \"list-qrcode\",\n            \"video-player\",\n            \"embed\",\n            \"document-embed\"\n          ]\n        },\n        \"label\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 200\n        },\n        \"text\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 200,\n          \"description\": \"Visible text for a heading.\"\n        },\n        \"properties\": {\n          \"type\": \"array\",\n          \"description\": \"Schema-marked style or display-property overrides for kind=control.\"\n        },\n        \"children\": {\n          \"type\": \"array\",\n          \"maxItems\": 30,\n          \"items\": {\n            \"$ref\": \"#/$defs/child\"\n          }\n        }\n      },\n      \"allOf\": [\n        {\n          \"if\": {\n            \"properties\": {\n              \"kind\": {\n                \"const\": \"field\"\n              }\n            }\n          },\n          \"then\": {\n            \"required\": [\n              \"field\"\n            ],\n            \"not\": {\n              \"required\": [\n                \"type\"\n              ]\n            }\n          }\n        },\n        {\n          \"if\": {\n            \"properties\": {\n              \"kind\": {\n                \"const\": \"control\"\n              }\n            }\n          },\n          \"then\": {\n            \"required\": [\n              \"type\"\n            ],\n            \"not\": {\n              \"required\": [\n                \"field\"\n              ]\n            }\n          }\n        }\n      ]\n    }\n  }\n}";
export const nativeSublistConfigureLayoutParameters = [{ "Name": "configuration", "ClrType": "System.Nullable`1[System.Text.Json.JsonElement]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureLayoutTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure_layout";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureLayoutTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist Layout"; }
    get Description() { return ""; }
    get InputSchemaJson() { return nativeSublistConfigureLayoutInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureLayoutHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureLayoutParameters);
    }
}
