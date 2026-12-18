import { NativeJsonDocument, NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport as Scene, nativeListObject as n, applyNativeControlToolOverrides } from '../core/index.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeWorkflowCollectionControlAgentContext as CollectionContext } from './native-specialized-control-context.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { collectionArgument as argument, collectionInvalid as invalid, collectionText as text, collectionObject } from './native-collection-configure-tool.js';
const displayTypes = new Set([
    'container', 'table-v2', 'table', 'flex_grid', 'heading', 'text-editor', 'picture', 'line', 'gap', 'action_button', 'aktabs', 'ak-tabs-tab', 'toggle', 'toggle-panel', 'icon', 'icon_list', 'dropbar', 'steps-bar', 'progress', 'progress-circle', 'timer', 'alert', 'qrcode', 'barcode', 'list-qrcode', 'dynamic-field', 'video-player', 'dynamic-image', 'dynamic-user', 'dynamic-file', 'embed', 'document-embed'
]);
const dataTypes = new Set([
    'collection', 'timeline-h', 'timeline-v', 'news', 'gallery', 'data-list', 'gantt', 'document-library', 'pie-chart', 'bar-chart', 'line-chart', 'dashboard-chart', 'funnel-chart', 'colorblock-chart', 'summary', 'pivot-table'
]);
const supportedTypes = new Set([...displayTypes, ...dataTypes]), fieldTypes = new Set([
    'dynamic-field', 'dynamic-image', 'dynamic-user', 'dynamic-file'
]);
const emptyProperties = new NativeJsonDocument('[]').rootElement.clone();
export class NativeCollectionConfigureChildrenHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    get hash() {
        return this.Bindings.Support.Bindings.JsonDomHashContext;
    }
    scalar(value) {
        return Val.create(value, typeof value === 'number' ? nativeJsonDomTypes.int32 : nativeJsonDomTypes.string, undefined, this.hash);
    }
    object(initializer) {
        return collectionObject(this.hash, initializer);
    }
    array(values) {
        return new Arr(values, undefined, this.hash);
    }
    async ConfigureAsync(placements, cancellationToken) {
        if (placements.valueKind !== 'Array' || placements.getArrayLength() === 0)
            argument('placements must be a non-empty array.', 'placements');
        const b = this.Bindings, accessor = b.AgentContext, root = b.Support.GetCurrentDefinition(accessor.Current), collection = this.GetCollection(root, accessor.Current), results = [], current = accessor.Current, collectionContext = current instanceof CollectionContext ? current : null;
        const trusted = b.Composer.TryReadTrustedFields(collectionContext?.Requirements.ControlIntent ?? new NativeJsonElement()), trustedNames = trusted === null ? null : new Set(trusted.map(field => n(field).FieldName));
        let replace = collectionContext?.State.SelectedSample !== null && collectionContext !== null && !n(collectionContext.State).CardTemplateBodyReplaced, replacedBody = false;
        for (const placement of placements.enumerateArray()) {
            if (placement.valueKind !== 'Object')
                argument('Each placement must be an object.', 'placements');
            const target = this.Required(placement, 'target'), titleField = target === 'card' ? this.Optional(placement, 'titleField') : null;
            this.ValidateTrustedFieldName(titleField, trustedNames, 'titleField');
            let replaced = false, titleTemplate = null, destination;
            if (target === 'card') {
                const card = this.GetCardChildren(collection, replace);
                destination = card.children;
                replaced = card.replaced;
                titleTemplate = card.template;
            }
            else if (target === 'list-column')
                destination = this.GetListColumnChildren(collection, this.Required(placement, 'columnId'));
            else
                argument('target must be card or list-column.', 'placements');
            replacedBody = (Number(replacedBody) | Number(target === 'card' && replaced)) !== 0;
            if (target === 'card' && replaced)
                replace = false;
            const requests = placement.tryGetProperty('children');
            if (requests?.valueKind !== 'Array' || requests.getArrayLength() === 0)
                argument('Each placement requires non-empty children.', 'placements');
            let built = [];
            for (const request of requests.enumerateArray())
                built.push(await this.BuildChildAsync(request, 1, false, trustedNames, cancellationToken));
            const hasActions = built.filter(child => text(child.get('type')) === 'action_button').length >= 2;
            if (target === 'list-column')
                this.RemoveDuplicateListColumnFieldAdditions(destination, built);
            else
                this.RemoveMatchingFieldComponents(destination, built);
            if (hasActions)
                this.RemoveExistingRowActionUi(destination);
            if (hasActions)
                built = await this.GroupRowActionsAsync(built, cancellationToken);
            if (target === 'card') {
                this.ApplyCardTitleStyle(built, titleTemplate, titleField);
                built = this.PlaceCardRowActionMenuBesideTitle(built, titleField);
            }
            for (const child of built)
                destination.add(child);
            const columnId = target === 'list-column' ? this.Required(placement, 'columnId') : null;
            const childIds = [];
            for (const child of built)
                for (const descendant of this.EnumerateControls(child)) {
                    const id = text(descendant.get('id'));
                    if (id !== null && !isBuilderWhitespace(id))
                        childIds.push(id);
                }
            results.push({
                Target: target, ColumnId: columnId, ChildIds: childIds
            });
        }
        if (collectionContext !== null)
            await accessor.UpdateStateAsync(b.ContextType, context => b.WithRecord(context.State, () => ({
                Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root), CardTemplateBodyReplaced: n(context.State).CardTemplateBodyReplaced || replacedBody
            })), cancellationToken);
        else
            await accessor.SetDefinitionAsync(b.Support.Bindings.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({
            configured: true, placements: results
        });
    }
    FieldPairs(controls) {
        const result = [];
        for (const control of controls)
            for (const child of this.EnumerateControls(control)) {
                const type = text(child.get('type')), field = text(child.get('attrs')?.get('obj-f'));
                if (type !== null && !isBuilderWhitespace(type) && field !== null && !isBuilderWhitespace(field) && !result.some(pair => pair[0] === type && pair[1] === field))
                    result.push([type, field]);
            }
        return result;
    }
    RemoveAll(values, predicate) {
        let kept = 0;
        for (let index = 0; index < values.length; index++)
            if (!predicate(values[index]))
                values[kept++] = values[index];
        values.length = kept;
    }
    RemoveDuplicateListColumnFieldAdditions(destination, additions) {
        const existing = this.FieldPairs({ *[Symbol.iterator]() {
                for (const node of destination)
                    if (node instanceof Obj)
                        yield node;
            } });
        this.RemoveAll(additions, control => {
            const type = text(control.get('type')), field = text(control.get('attrs')?.get('obj-f'));
            return type !== null && field !== null && existing.some(pair => pair[0] === type && pair[1] === field);
        });
    }
    RemoveMatchingFieldComponents(destination, additions) {
        const requested = this.FieldPairs(additions);
        if (requested.length === 0)
            return;
        this.RemoveRequestedFieldComponents(destination, requested);
    }
    RemoveRequestedFieldComponents(children, requested) {
        for (let index = children.count - 1; index >= 0; index--) {
            const child = children.getAt(index);
            if (!(child instanceof Obj))
                continue;
            const type = text(child.get('type')), field = text(child.get('attrs')?.get('obj-f'));
            if (type !== null && field !== null && requested.some(pair => pair[0] === type && pair[1] === field)) {
                children.removeAt(index);
                continue;
            }
            const nested = child.get('children');
            if (nested instanceof Arr)
                this.RemoveRequestedFieldComponents(nested, requested);
        }
    }
    RemoveExistingRowActionUi(children) {
        for (let index = children.count - 1; index >= 0; index--) {
            const child = children.getAt(index);
            if (!(child instanceof Obj))
                continue;
            const type = text(child.get('type')), label = text(child.get('nv_label'));
            if (type === 'action_button' || label === 'collection_card_item_operations' || type === 'dropbar' && this.ContainsActionButton(child)) {
                children.removeAt(index);
                continue;
            }
            const nested = child.get('children');
            if (nested instanceof Arr)
                this.RemoveExistingRowActionUi(nested);
        }
    }
    ContainsActionButton(node) {
        if (node instanceof Obj) {
            if (text(node.get('type')) === 'action_button')
                return true;
            const children = node.get('children');
            if (children instanceof Arr)
                for (const child of children)
                    if (this.ContainsActionButton(child))
                        return true;
        }
        else if (node instanceof Arr)
            for (const child of node)
                if (this.ContainsActionButton(child))
                    return true;
        return false;
    }
    async GroupRowActionsAsync(children, cancellationToken) {
        const actions = children.filter(child => text(child.get('type')) === 'action_button'), menu = await this.Bindings.Support.LoadControlSampleAsync('dropbar', 'row-action-menu', cancellationToken);
        NativeSampleJsonIdRegenerator.RegenerateIds(menu);
        const menuChildren = menu.get('children')?.asArray();
        let only = null;
        if (menuChildren !== undefined) {
            if (menuChildren.count === 0)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no elements');
            if (menuChildren.count > 1)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one element');
            only = menuChildren.getAt(0);
        }
        const panel = only?.asObject() ?? invalid('The row-action-menu sample must contain one menu panel.'), buttons = panel.get('children')?.asArray() ?? invalid('The row-action-menu sample panel must contain action buttons.');
        let seed = null;
        for (const button of buttons)
            if (button instanceof Obj && text(button.get('type')) === 'action_button') {
                seed = button;
                break;
            }
        seed ??= invalid('The row-action-menu sample must contain an action button style seed.');
        buttons.clear();
        const panelId = n(panel.get('id')).getValue(nativeJsonDomTypes.string);
        for (const action of actions) {
            const button = seed.deepClone().asObject();
            NativeSampleJsonIdRegenerator.RegenerateIds(button);
            button.set('label', action.get('label')?.deepClone() ?? null);
            const sourceAttrs = this.EnsureObject(action, 'attrs'), attrs = this.EnsureObject(button, 'attrs');
            attrs.set('parent', this.scalar(panelId));
            this.CopyActionBinding(sourceAttrs, attrs, 'action-type');
            this.CopyActionBinding(sourceAttrs, attrs, 'control_action');
            this.CopyActionBinding(sourceAttrs, attrs, 'operation');
            this.CopyActionBinding(sourceAttrs, attrs, 'data');
            attrs.set('icon-type', this.scalar('3'));
            attrs.set('icon', this.scalar(this.RowActionIcon(action)));
            buttons.add(button);
        }
        const first = children.findIndex(child => text(child.get('type')) === 'action_button');
        this.RemoveAll(children, child => text(child.get('type')) === 'action_button');
        if (first < 0 || first > children.length)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Index was out of range. Must be non-negative and less than or equal to the size of the collection. (Parameter 'index')", null, 'index');
        children.splice(first, 0, menu);
        return children;
    }
    CopyActionBinding(source, target, property) {
        target.set(property, source.get(property)?.deepClone() ?? null);
    }
    RowActionIcon(action) {
        const rawOperation = text(action.get('attrs')?.get('operation')), operation = rawOperation === null ? '' : this.Bindings.ToLowerInvariant(trimBuilderWhitespace(rawOperation)), rawLabel = text(action.get('label')), label = rawLabel === null ? '' : this.Bindings.ToLowerInvariant(trimBuilderWhitespace(rawLabel));
        if (operation === 'view')
            return 'fa-regular fa-eye';
        if (operation === 'edit' || operation === 'update')
            return 'fa-regular fa-pencil';
        if (operation === 'del' || operation === 'delete' || operation === 'remove')
            return 'fa-regular fa-trash';
        if (operation === 'add' || operation === 'new' || operation === 'create')
            return 'fa-regular fa-plus';
        if (label.includes('view') || label.includes('查看'))
            return 'fa-regular fa-eye';
        if (label.includes('edit') || label.includes('编辑'))
            return 'fa-regular fa-pencil';
        if (label.includes('delete') || label.includes('删除'))
            return 'fa-regular fa-trash';
        if (label.includes('add') || label.includes('new') || label.includes('新增'))
            return 'fa-regular fa-plus';
        return 'fa-regular fa-ellipsis';
    }
    PlaceCardRowActionMenuBesideTitle(children, titleField) {
        const menuIndex = children.findIndex(child => text(child.get('type')) === 'dropbar'), titleIndex = children.findIndex(child => titleField !== null && text(child.get('attrs')?.get('obj-f')) === titleField);
        if (menuIndex < 0 || titleIndex < 0)
            return children;
        const menu = n(children[menuIndex]), title = n(children[titleIndex]);
        children.splice(Math.max(menuIndex, titleIndex), 1);
        children.splice(Math.min(menuIndex, titleIndex), 1);
        const rowId = this.Bindings.NextGuid(), operationsId = this.Bindings.NextGuid();
        this.SetParent(title, rowId);
        this.SetParent(menu, operationsId);
        const operations = this.object(() => [
            ['id', () => this.scalar(operationsId)], ['type', () => this.scalar('container')], ['label', () => this.scalar('Row actions')], ['attrs', () => this.object(() => [['style', () => this.object(() => [
                            ['direction', () => this.LayoutValue('row')], ['align_items', () => this.LayoutValue('center')], ['justify_content', () => this.array([null, null])], ['gap', () => this.LayoutValue('--sp--s150')], ['widthtype', () => this.LayoutValue('2')]
                        ])], ['common', () => this.object(() => [['zidx', () => this.LayoutValue(2)]])], ['parent', () => this.scalar(rowId)]])], ['children', () => this.array([menu])], ['nv_label', () => this.scalar('collection_card_item_operations')]
        ]);
        const row = this.object(() => [
            ['id', () => this.scalar(rowId)], ['type', () => this.scalar('container')], ['label', () => this.scalar('Card title and row actions')], ['attrs', () => this.object(() => [['style', () => this.object(() => [
                            ['gap', () => this.LayoutValue('--sp--s075')], ['align_items', () => this.LayoutValue('center')], ['direction', () => this.LayoutValue('row')], ['justify_content', () => this.LayoutValue('space-between')]
                        ])], ['common', () => this.object(() => [['zidx', () => this.LayoutValue(2)]])]])], ['children', () => this.array([title, operations])], ['nv_label', () => this.scalar('collection_card_item_title_and_operations')]
        ]);
        children.splice(Math.min(menuIndex, titleIndex), 0, row);
        return children;
    }
    ApplyCardTitleStyle(children, template, titleField) {
        if (template === null || titleField === null)
            return;
        const title = children.find(child => text(child.get('type')) === 'dynamic-field' && text(child.get('attrs')?.get('obj-f')) === titleField);
        if (title === undefined)
            return;
        const source = this.EnsureObject(template, 'attrs'), target = this.EnsureObject(title, 'attrs');
        this.CopyIfMissing(source, target, 'item_style');
        this.CopyIfMissing(source, target, 'common');
    }
    CopyIfMissing(source, destination, name) {
        if (destination.get(name) === null && source.get(name) !== null)
            destination.set(name, n(source.get(name)).deepClone());
    }
    *EnumerateControls(root) {
        yield root;
        const children = root.get('children');
        if (children instanceof Arr)
            for (const child of children)
                if (child instanceof Obj)
                    yield* this.EnumerateControls(child);
    }
    async BuildChildAsync(request, depth, restrict, trusted, cancellationToken) {
        if (depth > 20)
            invalid('A Collection child subtree cannot exceed 20 nested levels.');
        if (request.valueKind !== 'Object')
            argument('Each Collection child must be an object.', 'request');
        let type = this.Required(request, 'type');
        if (!supportedTypes.has(type))
            argument(`Collection child type '${type}' is not supported. Allowed types: ${[...supportedTypes].join(', ')}.`, 'request');
        if (restrict && !displayTypes.has(type))
            argument(`Collection descendants inside a data-container can only use display controls; '${type}' is not allowed.`, 'request');
        const field = this.Optional(request, 'field');
        this.ValidateTrustedFieldName(field, trusted, 'field');
        if (field !== null && type === 'heading')
            type = 'dynamic-field';
        if (fieldTypes.has(type) && field === null)
            argument(`Collection child type '${type}' requires field.`, 'request');
        if (type === 'container' && field !== null)
            argument('A container cannot specify field.', 'request');
        const properties = request.tryGetProperty('properties') ?? emptyProperties;
        if (properties.valueKind !== 'Array')
            argument('Collection child properties must be an array.', 'request');
        const b = this.Bindings, support = b.Support, contract = await support.LoadControlToolContractAsync(type, cancellationToken), child = await support.LoadDefaultControlSampleAsync(type, cancellationToken);
        NativeSampleJsonIdRegenerator.RegenerateIds(child);
        applyNativeControlToolOverrides(child, properties, contract, true, true, support.Bindings.CurrentCulture, support.Bindings.Normalization, this.hash);
        if (field !== null) {
            const attrs = this.EnsureObject(child, 'attrs');
            attrs.set('source', this.scalar('3'));
            attrs.set('obj-f', this.scalar(field));
        }
        const label = request.tryGetProperty('label');
        if (label !== undefined)
            child.set('label', this.scalar(this.NonEmpty(label, 'label')));
        const requests = request.tryGetProperty('children');
        if (requests !== undefined) {
            if (requests.valueKind !== 'Array')
                argument('Collection child children must be an array.', 'request');
            const children = child.get('children')?.asArray() ?? invalid(`Collection child sample '${type}' has no children array.`);
            for (const next of requests.enumerateArray())
                children.add(await this.BuildChildAsync(next, (depth + 1) | 0, restrict || dataTypes.has(type), trusted, cancellationToken));
        }
        return child;
    }
    ValidateTrustedFieldName(field, trusted, name) {
        if (field === null || trusted === null)
            return;
        if (!trusted.has(field))
            argument(`${name} must be the exact FieldName from the trusted Collection field catalog.`, name);
    }
    GetCollection(root, context) {
        return Scene.GetPrimaryCollection(root, context instanceof CollectionContext ? n(context.State).SelectedSample?.PrimaryCollectionNodeId ?? null : null);
    }
    GetCardChildren(collection, replace) {
        const children = collection.get('children')?.asArray() ?? invalid('collection must contain a children array.');
        let body = null;
        for (const child of children)
            if (child instanceof Obj && text(child.get('type')) === 'container' && child.get('children') instanceof Arr) {
                body = child;
                break;
            }
        if (body === null)
            return {
                children, replaced: false, template: null
            };
        const nested = n(body.get('children')).asArray();
        if (replace) {
            const template = this.FindTemplateTitle(nested)?.deepClone().asObject() ?? null;
            nested.clear();
            return {
                children: nested, replaced: true, template
            };
        }
        return {
            children: nested, replaced: false, template: null
        };
    }
    FindTemplateTitle(node) {
        if (node instanceof Obj) {
            if (text(node.get('type')) === 'dynamic-field' && text(node.get('attrs')?.get('obj-f')) === 'Title')
                return node;
            const children = node.get('children');
            if (children instanceof Arr)
                for (const child of children) {
                    const title = this.FindTemplateTitle(child);
                    if (title !== null)
                        return title;
                }
        }
        else if (node instanceof Arr)
            for (const child of node) {
                const title = this.FindTemplateTitle(child);
                if (title !== null)
                    return title;
            }
        return null;
    }
    LayoutValue(value) {
        return this.array([null, this.scalar(value)]);
    }
    SetParent(node, parentId) {
        this.EnsureObject(node, 'attrs').set('parent', this.scalar(parentId));
    }
    GetListColumnChildren(collection, columnId) {
        const children = collection.get('children')?.asArray() ?? invalid('collection must contain a children array.');
        let list = null;
        for (const child of children)
            if (child instanceof Obj && text(child.get('type')) === 'list-columns') {
                list = child;
                break;
            }
        list ??= argument('Collection has no list-columns child.', 'columnId');
        const columns = list.get('children')?.asArray();
        let column = null;
        if (columns !== undefined)
            for (const child of columns)
                if (child instanceof Obj && text(child.get('id')) === columnId) {
                    column = child;
                    break;
                }
        column ??= argument(`Collection column '${columnId}' does not exist.`, 'columnId');
        return column.get('children')?.asArray() ?? invalid(`Collection column '${columnId}' must contain a children array.`);
    }
    EnsureObject(parent, name) {
        const value = parent.get(name);
        if (value instanceof Obj)
            return value;
        const created = this.object();
        parent.set(name, created);
        return created;
    }
    Required(source, name) {
        return this.NonEmpty(source.tryGetProperty(name) ?? argument(`${name} is required.`), name);
    }
    Optional(source, name) {
        const value = source.tryGetProperty(name);
        return value === undefined ? null : this.NonEmpty(value, name);
    }
    NonEmpty(value, name) {
        if (value.valueKind !== 'String')
            argument(`${name} must be a string.`);
        const result = trimBuilderWhitespace(value.getString() ?? '');
        return result.length > 0 ? result : argument(`${name} cannot be empty.`);
    }
}
export const nativeCollectionConfigureChildrenParameters = [{
        Name: 'placements', ClrType: 'System.Text.Json.JsonElement', Description: 'The Collection card or list-column placements to build.', Optional: false
    }, {
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export class NativeCollectionConfigureChildrenTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_configure_children';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionConfigureChildrenTool.ToolName;
    }
    get EventDisplayName() {
        return 'Configure Collection Children';
    }
    get Description() {
        return 'Build approved Collection child components for card view or a list column. Direct children support display controls and data-container controls; descendants of a data-container can use only display controls. A field-bound heading is normalized to a dynamic-field so it renders the current Collection item value rather than Sample placeholder text. Form input controls and form bindings are not supported.';
    }
    get InputSchemaJson() {
        return nativeCollectionConfigureChildrenInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, []);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionConfigureChildrenHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionConfigureChildrenParameters);
    }
}
export const nativeCollectionConfigureChildrenInputSchema = `{
  "type": "object",
  "additionalProperties": false,
  "required": ["placements"],
  "properties": {
    "placements": {
      "type": "array",
      "minItems": 1,
      "maxItems": 50,
      "items": { "$ref": "#/$defs/placement" }
    }
  },
  "$defs": {
    "placement": {
      "type": "object",
      "additionalProperties": false,
      "required": ["target", "children"],
      "properties": {
        "target": { "type": "string", "enum": ["card", "list-column"] },
        "columnId": { "type": "string", "minLength": 1, "maxLength": 128 },
        "titleField": { "type": "string", "minLength": 1, "maxLength": 128, "description": "For a card placement, the exact trusted Data List FieldName of the direct display field chosen as the card title. The Tool uses it for Sample title typography and the row-action menu." },
        "children": {
          "type": "array",
          "minItems": 1,
          "maxItems": 50,
          "items": { "$ref": "#/$defs/child" }
        }
      }
    },
    "child": {
      "type": "object",
      "additionalProperties": false,
      "required": ["type"],
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "table-v2", "table", "flex_grid", "container", "heading", "text-editor", "picture", "line",
            "gap", "action_button", "aktabs", "ak-tabs-tab", "toggle", "toggle-panel", "icon", "icon_list",
            "dropbar", "steps-bar", "progress", "progress-circle", "timer", "alert", "qrcode", "barcode",
            "list-qrcode", "dynamic-field", "video-player", "dynamic-image", "dynamic-user", "dynamic-file",
            "embed", "document-embed", "collection", "timeline-h", "timeline-v", "news", "gallery", "data-list",
            "gantt", "document-library", "pie-chart", "bar-chart", "line-chart", "dashboard-chart", "funnel-chart",
            "colorblock-chart", "summary", "pivot-table"
          ]
        },
        "label": { "type": "string", "minLength": 1, "maxLength": 200 },
        "field": {
          "type": "string",
          "minLength": 1,
          "maxLength": 128,
          "description": "Exact trusted Data List FieldName used by every dynamic component type."
        },
        "properties": {
          "type": "array",
          "description": "Optional Schema-marked style or display-property overrides."
        },
        "children": {
          "type": "array",
          "items": { "$ref": "#/$defs/child" }
        }
      }
    }
  }
}`;
