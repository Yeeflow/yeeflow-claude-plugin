import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport as Scene, NativeJsonDictionary, nativeCollectionDisplayFieldJsonType, nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { collectionArgument as argument, collectionInvalid as invalid, collectionText as text, collectionObject } from './native-collection-configure-tool.js';
export class NativeCollectionConfigureFieldDisplayHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ConfigureAsync(displayFieldNames, fields = null, sortableFieldNames = null, statusStyles = null, cancellationToken) {
        const b = this.Bindings, accessor = b.AgentContext, context = accessor.GetRequired(b.ContextType), available = b.Composer.TryReadTrustedFields(context.Requirements.ControlIntent) ?? (fields !== null ? b.Composer.ReadFields(fields) : argument('Collection field display requires trusted dataContext.fields or legacy fields.', 'fields'));
        const byFieldName = new NativeJsonDictionary(nativeCollectionDisplayFieldJsonType);
        for (const field of available)
            byFieldName.add(n(field).FieldName, field);
        const display = b.Composer.ResolveFields(displayFieldNames, byFieldName, 'displayFieldNames');
        if (display.length === 0)
            argument('displayFieldNames must contain at least one field.', 'displayFieldNames');
        const displayed = new Set(display.map(field => n(field).FieldName));
        if (sortableFieldNames !== null && sortableFieldNames.some(field => field !== null && !displayed.has(field)))
            argument("sortableFieldNames only enables clickable sorting on displayed columns. Default primary/secondary sorting, including hidden fields, belongs to the parent Control Agent's data properties.", 'sortableFieldNames');
        // Source Where stays deferred until ResolveFields enumerates it.
        const sortableSource = sortableFieldNames === null ? null : { *[Symbol.iterator]() {
                for (const field of sortableFieldNames)
                    if (field !== null)
                        yield field;
            } };
        const sortable = b.Composer.ResolveFields(sortableSource, byFieldName, 'sortableFieldNames'), styles = b.Composer.ReadStatusStyles(statusStyles, byFieldName), root = b.Support.GetCurrentDefinition(accessor.Current), collection = this.GetCollection(root), columns = n(this.EnsureListColumns(collection).get('children')).asArray();
        columns.clear();
        b.Composer.AppendColumns(columns, display, styles, new Set(sortable.map(field => n(field).FieldName)));
        await accessor.UpdateStateAsync(b.ContextType, current => b.WithRecord(current.State, () => ({ Definition: b.Support.Bindings.SerializeDefaultNodeToElement(root) })), cancellationToken);
        // Source index-aware Select is an enumerable, not a materialized result array.
        return new Result({
            configured: true, columnCount: display.length, columns: { *[Symbol.iterator]() {
                    let index = 0;
                    for (const field of display) {
                        yield {
                            columnIndex: (index + 1) | 0, fieldName: n(field).FieldName, title: n(field).Label, renderer: b.Composer.RendererFor(field), sortable: sortable.some(candidate => n(candidate).FieldName === n(field).FieldName)
                        };
                        index = (index + 1) | 0;
                    }
                } }
        });
    }
    GetCollection(root) {
        return Scene.GetPrimaryCollection(root, n(this.Bindings.AgentContext.GetRequired(this.Bindings.ContextType).State).SelectedSample?.PrimaryCollectionNodeId ?? null);
    }
    EnsureListColumns(collection) {
        const children = collection.get('children')?.asArray() ?? invalid('collection must contain a children array.');
        for (const child of children)
            if (child instanceof Obj && text(child.get('type')) === 'list-columns') {
                if (!(child.get('children') instanceof Arr))
                    invalid('list-columns must contain a children array.');
                return child;
            }
        const hash = this.Bindings.Support.Bindings.JsonDomHashContext, scalar = (value) => Val.create(value, nativeJsonDomTypes.string, undefined, hash), result = collectionObject(hash, () => [
            ['id', () => scalar(this.Bindings.NextGuid())], ['type', () => scalar('list-columns')], ['attrs', () => collectionObject(hash)], ['children', () => new Arr(undefined, undefined, hash)]
        ]);
        children.add(result);
        return result;
    }
}
export const nativeCollectionConfigureFieldDisplayParameters = [
    {
        Name: 'displayFieldNames', ClrType: 'System.String[]', Description: 'Business FieldNames to display, in requested order.', Optional: false
    },
    {
        Name: 'fields', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Legacy fallback field metadata. Omit when the current Collection intent provides dataContext.fields or fields.', Optional: true, DefaultValue: null
    },
    {
        Name: 'sortableFieldNames', ClrType: 'System.String[]', Description: 'Optional displayed FieldNames whose headers users may click to sort; not default data ordering.', Optional: true, DefaultValue: null
    },
    {
        Name: 'statusStyles', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Optional status values and approved tones for displayed status fields.', Optional: true, DefaultValue: null
    },
    {
        Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true
    }
];
export class NativeCollectionConfigureFieldDisplayTool extends NativeAIBuilderTool {
    Operations;
    static ToolName = 'collection_configure_field_display';
    constructor(platform, Operations) {
        super(platform);
        this.Operations = Operations;
    }
    get Name() {
        return NativeCollectionConfigureFieldDisplayTool.ToolName;
    }
    get EventDisplayName() {
        return 'Configure Collection Field Display';
    }
    get AgentContextType() {
        return this.Operations.GetCollectionContextType();
    }
    get Description() {
        return "Replace a basic Collection's business list columns with one generated column per requested field. It selects field renderers, bindings, column titles, sorting, progress displays, and styled status labels. Do not use this Tool to decide Dashboard scene structural columns such as selection or operation columns.";
    }
    get InputSchemaJson() {
        return nativeCollectionConfigureFieldDisplayInputSchema;
    }
    CreateEventDescription(call) {
        return this.DescribeEvent(call, []);
    }
    CreateHandler(context) {
        return this.Operations.BindHandler(new NativeCollectionConfigureFieldDisplayHandler(this.Operations.GetExecutionBindings(context)), nativeCollectionConfigureFieldDisplayParameters);
    }
}
export const nativeCollectionConfigureFieldDisplayInputSchema = `{
  "type":"object","additionalProperties":false,"required":["displayFieldNames"],
  "properties":{
    "fields":{"type":"array","minItems":1,"description":"Legacy fallback only. When the current Collection intent contains trusted dataContext.fields or fields, those authoritative fields are used instead.","items":{
      "type":"object","required":["FieldName","label","type"],
      "properties":{"FieldName":{"type":"string","minLength":1},"label":{"type":"string","minLength":1},"type":{"type":"string","minLength":1}}
    }},
    "displayFieldNames":{"type":"array","minItems":1,"uniqueItems":true,"items":{"type":"string","minLength":1},"description":"Exact FieldNames to display, in column order."},
    "sortableFieldNames":{"type":"array","uniqueItems":true,"items":{"type":"string","minLength":1},"description":"Displayed columns whose headers users may click to sort. This is a compact subset of displayFieldNames, not default primary/secondary data ordering. Do not use null placeholders."},
    "statusStyles":{"type":"array","description":"One entry per status field. Use values, not styles. Example: [{fieldName: Text1, values: [{value: Open, tone: primary}]}].","items":{
      "type":"object","additionalProperties":false,"required":["fieldName","values"],
      "properties":{
        "fieldName":{"type":"string","minLength":1},
        "values":{"type":"array","items":{
          "type":"object","additionalProperties":false,"required":["value","tone"],
          "properties":{"value":{"type":"string","minLength":1},"tone":{"type":"string","enum":["primary","secondary","success","warning","danger","neutral"]}}
        }}
      }
    }}
  }
}`;
