import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport as Scene, NativeCollectionFieldDisplayComposer, NativeControlOperationKind, nativeListObject as n } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeWorkflowCollectionControlAgentContext as CollectionContext } from './native-specialized-control-context.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
export function collectionArgument(message, parameter = null) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === null ? '' : ` (Parameter '${parameter}')`), null, parameter);
}
export function collectionInvalid(message) {
    throw new NativeChildRuntimeError('InvalidDataException', message);
}
export const collectionText = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export const collectionBlank = (value) => value === null || isBuilderWhitespace(value);
export const collectionOrdinal = (a, b) => a < b ? -1 : a > b ? 1 : 0;
/** Allocation precedes all initializer expressions, as in new JsonObject { ... }. */
export function collectionObject(hash, initializer) {
    const result = new Obj(undefined, undefined, hash);
    if (initializer !== undefined)
        for (const [key, value] of initializer())
            result.set(key, value());
    return result;
}
export class NativeCollectionConfigureHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    get hash() {
        return this.Bindings.Support.Bindings.JsonDomHashContext;
    }
    scalar(value) {
        return Val.create(value, typeof value === 'bigint' ? nativeJsonDomTypes.int64 : typeof value === 'number' ? nativeJsonDomTypes.int32 : typeof value === 'boolean' ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.string, undefined, this.hash);
    }
    object(initializer) {
        return collectionObject(this.hash, initializer);
    }
    array(values) {
        return new Arr(values, undefined, this.hash);
    }
    async ConfigureAsync(configuration = null, cancellationToken) {
        if (configuration === null || configuration.valueKind !== 'Object')
            return Result.Reject('collection_configuration_required', 'collection_configure requires a configuration object. Call it as { configuration: { label, source, columns, displayPreference } }, not with label, source, columns, or displayPreference at the top level.');
        const b = this.Bindings, accessor = b.AgentContext, operation = b.Support.ReadOperation(accessor.Current), root = b.Support.GetCurrentDefinition(accessor.Current), collection = this.GetCollection(root, accessor.Current);
        if (operation.Kind === NativeControlOperationKind.Create && configuration.tryGetProperty('source') === undefined)
            collectionArgument('Creating a collection requires a source.', 'configuration');
        const attrs = collection.get('attrs')?.asObject() ?? collectionInvalid('collection must contain an attrs object.');
        const label = configuration.tryGetProperty('label');
        if (label !== undefined)
            collection.set('label', this.scalar(this.ReadNonEmptyString(label, 'label')));
        const source = configuration.tryGetProperty('source');
        if (source !== undefined)
            Scene.ReplaceDataListBindings(root, this.ConfigureSource(attrs, source, operation.Kind === NativeControlOperationKind.Create));
        const columns = configuration.tryGetProperty('columns'), configuredColumns = columns !== undefined ? this.ConfigureColumns(collection, columns, this.ReplaceColumnsOnCreate(accessor.Current, operation)) : [];
        const preference = configuration.tryGetProperty('displayPreference');
        if (preference !== undefined) {
            const display = this.ReadEnum(preference, 'displayPreference', ['default', 'list', 'card']);
            attrs.set('list-display-preference', this.scalar(display));
            if (display === 'default' || display === 'card')
                this.SetMobileCardColumnsToOne(attrs);
        }
        else if (operation.Kind === NativeControlOperationKind.Create) {
            const display = collectionText(attrs.get('list-display-preference'));
            if (display === 'default' || display === 'card')
                this.SetMobileCardColumnsToOne(attrs);
        }
        await accessor.SetDefinitionAsync(b.Support.Bindings.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({
            configured: true, operation: operation.Kind === NativeControlOperationKind.Create ? 'create' : 'update', columns: configuredColumns, columnCount: configuredColumns.length
        });
    }
    ReplaceColumnsOnCreate(context, operation) {
        return operation.Kind === NativeControlOperationKind.Create && (!(context instanceof CollectionContext) || n(context.State).SelectedSample?.RootType !== 'container');
    }
    GetCollection(root, context) {
        return Scene.GetPrimaryCollection(root, context instanceof CollectionContext ? n(context.State).SelectedSample?.PrimaryCollectionNodeId ?? null : null);
    }
    ConfigureSource(attrs, source, replace) {
        if (source.valueKind !== 'Object')
            collectionArgument('source must be an object.', 'source');
        const data = this.EnsureObject(attrs, 'data'), list = replace ? this.object() : this.EnsureObject(data, 'list');
        data.set('list', list);
        const appId = source.tryGetProperty('appId');
        if (appId !== undefined)
            list.set('AppID', this.scalar(this.ReadPositiveInteger(appId, 'source.appId')));
        list.set('ListID', this.scalar(this.ReadRequiredString(source, 'listId')));
        const set = source.tryGetProperty('listSetId');
        if (set !== undefined)
            list.set('ListSetID', this.scalar(this.ReadNonEmptyString(set, 'source.listSetId')));
        const title = source.tryGetProperty('title');
        if (title !== undefined)
            list.set('Title', this.scalar(this.ReadNonEmptyString(title, 'source.title')));
        const type = source.tryGetProperty('type');
        if (type !== undefined)
            list.set('Type', this.scalar(this.ReadNonNegativeInteger(type, 'source.type')));
        const portal = source.tryGetProperty('extPortalId');
        if (portal !== undefined)
            list.set('ExtPortal', this.object(() => [['id', () => this.scalar(this.ReadPositiveInteger(portal, 'source.extPortalId'))]]));
        return list;
    }
    ConfigureColumns(collection, requests, replace) {
        if (requests.valueKind !== 'Array' || requests.getArrayLength() === 0)
            collectionArgument('columns must be a non-empty array.', 'requests');
        const listColumns = this.EnsureListColumns(collection), columns = replace ? this.array() : listColumns.get('children')?.asArray() ?? collectionInvalid('list-columns must contain a children array.');
        const existing = new Map();
        if (!replace)
            for (const node of columns) {
                const column = node?.asObject() ?? collectionInvalid('Each existing collection column must be an object.'), id = collectionText(column.get('id')) ?? collectionInvalid('Each existing collection column must contain an id.');
                if (existing.has(id))
                    collectionInvalid(`collection contains duplicate column id '${id}'.`);
                existing.set(id, column);
            }
        const requestedIds = new Set(), configured = [];
        for (const request of requests.enumerateArray()) {
            if (request.valueKind !== 'Object')
                collectionArgument('Each collection column must be an object.', 'requests');
            let column;
            const requested = request.tryGetProperty('columnId');
            if (requested !== undefined) {
                const id = this.ReadNonEmptyString(requested, 'columns.columnId');
                if (requestedIds.has(id))
                    collectionArgument(`Column '${id}' was supplied more than once.`, 'requests');
                requestedIds.add(id);
                const current = existing.get(id);
                if (current === undefined) {
                    const available = existing.size === 0 ? 'There are no existing columns; omit columnId to add a new column.' : `Use one of the current column IDs: ${[...existing.keys()].sort(collectionOrdinal).join(', ')}.`;
                    collectionArgument(`Collection column '${id}' does not exist. ${available}`, 'requests');
                }
                column = current;
            }
            else {
                column = this.CreateColumn();
                columns.add(column);
            }
            this.ConfigureColumn(column, request);
            configured.push({
                ColumnId: collectionText(column.get('id')) ?? collectionInvalid('Collection column must contain an id.'), Title: collectionText(column.get('attrs')?.get('title')?.get('value')) ?? collectionInvalid('Collection column must contain a title.')
            });
        }
        listColumns.set('children', columns);
        return configured;
    }
    EnsureListColumns(collection) {
        const children = collection.get('children')?.asArray() ?? collectionInvalid('collection must contain a children array.');
        let existing = null;
        for (const child of children)
            if (child instanceof Obj && collectionText(child.get('type')) === 'list-columns') {
                existing = child;
                break;
            }
        if (existing !== null) {
            if (!(existing.get('children') instanceof Arr))
                collectionInvalid('list-columns must contain a children array.');
            return existing;
        }
        const created = this.object(() => [
            ['id', () => this.scalar(this.Bindings.NextGuid())], ['type', () => this.scalar('list-columns')], ['attrs', () => this.object()], ['children', () => this.array()]
        ]);
        children.add(created);
        return created;
    }
    CreateColumn() {
        return this.object(() => [
            ['id', () => this.scalar(this.Bindings.NextGuid())], ['mapkey', () => this.scalar(this.Bindings.NextGuid())], ['type', () => this.scalar('list-column')], ['attrs', () => this.object(() => [
                    ['title', () => this.object(() => [['value', () => this.scalar('')]])], ['iconType', () => this.scalar('1')], ['sortingEnabled', () => this.scalar(false)], ['style', () => this.object()]
                ])], ['children', () => this.array()]
        ]);
    }
    ConfigureColumn(column, request) {
        const attrs = this.EnsureObject(column, 'attrs'), title = this.EnsureObject(attrs, 'title');
        title.set('value', this.scalar(this.ReadRequiredString(request, 'title')));
        const sortable = request.tryGetProperty('sortable');
        if (sortable !== undefined) {
            if (sortable.valueKind !== 'True' && sortable.valueKind !== 'False')
                collectionArgument('columns.sortable must be a boolean.');
            attrs.set('sortingEnabled', this.scalar(sortable.getBoolean()));
        }
        const field = request.tryGetProperty('sortingField');
        if (field !== undefined)
            attrs.set('sortingField', this.scalar(this.ReadNonEmptyString(field, 'columns.sortingField')));
    }
    EnsureObject(parent, name) {
        const value = parent.get(name);
        if (value instanceof Obj)
            return value;
        const created = this.object();
        parent.set(name, created);
        return created;
    }
    SetMobileCardColumnsToOne(attrs) {
        const layout = this.EnsureObject(attrs, 'layout'), existing = layout.get('col')?.asArray(), pc = existing !== undefined && existing.count > 1 ? existing.getAt(1)?.deepClone() ?? null : this.scalar(3), pad = existing !== undefined && existing.count > 2 ? existing.getAt(2)?.deepClone() ?? null : pc?.deepClone() ?? this.scalar(3);
        layout.set('col', this.array([
            null, pc, pad, this.scalar(1)
        ]));
    }
    ReadRequiredString(source, name) {
        return this.ReadNonEmptyString(source.tryGetProperty(name) ?? collectionArgument(`${name} is required.`), name);
    }
    ReadNonEmptyString(value, name) {
        if (value.valueKind !== 'String')
            collectionArgument(`${name} must be a string.`);
        const result = trimBuilderWhitespace(value.getString() ?? '');
        return result.length > 0 ? result : collectionArgument(`${name} cannot be empty.`);
    }
    ReadEnum(value, name, allowed) {
        const result = this.ReadNonEmptyString(value, name);
        return allowed.includes(result) ? result : collectionArgument(`${name} must be one of: ${allowed.join(', ')}.`);
    }
    ReadPositiveInteger(source, name) {
        const value = source.valueKind === 'Object' ? source.tryGetProperty(name) ?? collectionArgument(`${name} is required.`) : source, result = this.Bindings.TryGetInt64(value);
        if (!result.success || result.value < 1n)
            collectionArgument(`${name} must be a positive integer.`);
        return result.value;
    }
    ReadNonNegativeInteger(value, name) {
        const result = this.Bindings.TryGetInt64(value);
        if (!result.success || result.value < 0n)
            collectionArgument(`${name} must be a non-negative integer.`);
        return result.value;
    }
}
export class NativeCollectionConfigureTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_configure';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionConfigureTool.ToolName;
    }
    get EventDisplayName() {
        return 'Configure Collection';
    }
    get Description() {
        return "Configure a collection control's data source, list-column titles, clickable column-header sorting and display preference. Use collection_configure_children to build Collection card or list-column child controls.";
    }
    get InputSchemaJson() {
        return nativeCollectionConfigureInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, ['configuration.label']);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionConfigureHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionConfigureParameters);
    }
}
export const nativeCollectionConfigureParameters = [{
        Name: 'configuration', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'The bounded collection configuration. On create, source is required.', Optional: true, DefaultValue: null
    }, {
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }];
export const nativeCollectionConfigureInputSchema = `{
  "type": "object",
  "additionalProperties": false,
  "required": ["configuration"],
  "properties": {
    "configuration": {
      "type": "object",
      "additionalProperties": false,
      "minProperties": 1,
      "properties": {
    "label": { "type": "string", "minLength": 1, "maxLength": 200 },
    "source": {
      "type": "object",
      "additionalProperties": false,
      "required": ["listId"],
      "properties": {
        "appId": { "type": "integer", "minimum": 1 },
        "listId": { "type": "string", "minLength": 1, "maxLength": 128 },
        "listSetId": { "type": "string", "minLength": 1, "maxLength": 128 },
        "title": { "type": "string", "minLength": 1, "maxLength": 200 },
        "type": { "type": "integer", "minimum": 0 },
        "extPortalId": { "type": "integer", "minimum": 1 }
      }
    },
    "columns": {
      "type": "array",
      "minItems": 1,
      "maxItems": 50,
      "items": { "$ref": "#/properties/configuration/$defs/column" }
    },
    "displayPreference": { "type": "string", "enum": ["default", "list", "card"] }
  },
  "$defs": {
    "column": {
      "type": "object",
      "additionalProperties": false,
      "required": ["title"],
      "properties": {
        "columnId": { "type": "string", "minLength": 1, "maxLength": 128 },
        "title": { "type": "string", "minLength": 1, "maxLength": 200 },
        "sortable": { "type": "boolean" },
        "sortingField": { "type": "string", "minLength": 1, "maxLength": 128 }
      }
    }
  }
    }
  }
}`;
