import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes, NativeJsonDictionary, NativeCollectionFieldDisplayComposer, nativeCollectionDisplayFieldJsonType, nativeListObject as n, findNativeCollectionSceneCollection, findNativeCollectionSceneBusinessColumnContainer, findNativeCollectionSceneDropbar, containsNativeCollectionSceneTemplateField, createNativeCollectionSceneOperationColumn, placeNativeCollectionSceneRowMenu, hideNativeCollectionSceneTemplateFields, configureNativeCollectionSceneTitle, configureNativeCollectionSceneActionOverrides } from '../core/index.js';
import { loadNativeDashboardCollectionSceneManifest } from './native-dashboard-collection-scene-manifest.js';
import { NativeDashboardFormSupport } from './native-dashboard-form-support.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
function requiredArgument(value, parameterName) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${parameterName}')`, null, parameterName);
    if (isBuilderWhitespace(value))
        throw new NativeChildRuntimeError('ArgumentException', `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${parameterName}')`, null, parameterName);
}
/** Entire original ReplaceBusinessColumns. Sole complete composer supplies business columns. */
function replaceBusinessColumns(root, manifest, fields, styles, composer, primitives) {
    const templates = new Set(n(manifest.TemplateFieldIds)), columns = findNativeCollectionSceneBusinessColumnContainer(root, templates), children = columns.get('children')?.asArray()
        ?? invalid('Collection scene business column container must have children.');
    const rowActionMenu = findNativeCollectionSceneDropbar(children)?.deepClone().asObject() ?? null;
    let insertionIndex = -1;
    for (let index = children.count - 1; index >= 0; index--) {
        const child = children.getAt(index);
        if (!(child instanceof ObjectNode) || child.get('type')?.getValue(nativeJsonDomTypes.string) !== 'list-column' || !containsNativeCollectionSceneTemplateField(child, templates))
            continue;
        insertionIndex = index;
        children.removeAt(index);
    }
    if (insertionIndex < 0)
        invalid('Collection scene has no declared business table columns to replace.');
    const generated = new ArrayNode(undefined, undefined, primitives.Hash);
    composer.AppendColumns(generated, fields, styles);
    const firstGeneratedIndex = insertionIndex;
    for (const column of generated)
        children.insert(insertionIndex++, column?.deepClone() ?? null);
    if (rowActionMenu !== null) {
        if (fields.length <= 4)
            children.insert(insertionIndex, createNativeCollectionSceneOperationColumn(rowActionMenu, primitives));
        else
            placeNativeCollectionSceneRowMenu(children, firstGeneratedIndex, rowActionMenu, primitives);
    }
    hideNativeCollectionSceneTemplateFields(root, templates, primitives.Hash);
}
function configureSearch(collection, fields, hash) {
    const data = n(collection).get('attrs')?.get('data')?.asObject() ?? invalid('Collection scene must contain attrs.data.'), fulltext = data.get('fulltext');
    if (!(fulltext instanceof ArrayNode) || fulltext.count !== 1)
        return invalid('Collection scene must contain one declared fulltext rule.');
    const rule = fulltext.getAt(0);
    if (!(rule instanceof ObjectNode))
        return invalid('Collection scene must contain one declared fulltext rule.');
    rule.set('fields', new ArrayNode(fields.map(field => Value.create(n(field).FieldName, nativeJsonDomTypes.string)), undefined, hash));
}
/** Full original Handler, including the internal draftDefinition branch and original Save/result order. */
export class NativeDashboardCollectionConfigureSceneHandler {
    ResourceCatalog;
    Support;
    Composer;
    Primitives;
    Elements;
    DraftDefinition;
    constructor(ResourceCatalog, Support, Composer, Primitives, Elements, DraftDefinition = null) {
        this.ResourceCatalog = ResourceCatalog;
        this.Support = Support;
        this.Composer = Composer;
        this.Primitives = Primitives;
        this.Elements = Elements;
        this.DraftDefinition = DraftDefinition;
    }
    async ExecuteAsync(layoutId, rootControlId, fields, displayFieldNames, sceneTitle = null, searchFieldNames = null, statusStyles = null, actionOverrides = null, cancellationToken) {
        requiredArgument(layoutId, 'layoutId');
        requiredArgument(rootControlId, 'rootControlId');
        const availableFields = this.Composer.ReadFields(fields), fieldsByName = new NativeJsonDictionary(nativeCollectionDisplayFieldJsonType, [], availableFields.length);
        for (const field of availableFields)
            fieldsByName.add(n(field).FieldName, field);
        const display = this.Composer.ResolveFields(displayFieldNames, fieldsByName, 'displayFieldNames');
        if (display.length === 0)
            throw new NativeChildRuntimeError('ArgumentException', "displayFieldNames must contain at least one field. (Parameter 'displayFieldNames')", null, 'displayFieldNames');
        const manifest = await loadNativeDashboardCollectionSceneManifest(this.ResourceCatalog, trimBuilderWhitespace(layoutId), this.Primitives, cancellationToken), styles = this.Composer.ReadStatusStyles(statusStyles, fieldsByName);
        const draft = this.DraftDefinition ?? this.Support.Read().Definition, root = NativeDashboardFormSupport.Find(draft, trimBuilderWhitespace(rootControlId))
            ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Dashboard layout root '${rootControlId}' was not found.`); })();
        const collection = findNativeCollectionSceneCollection(root);
        let resolvedSceneTitle;
        if (sceneTitle === null || isBuilderWhitespace(sceneTitle)) {
            const raw = draft.get('title')?.getValue(nativeJsonDomTypes.string), pageTitle = raw === null || raw === undefined ? null : trimBuilderWhitespace(raw);
            resolvedSceneTitle = pageTitle !== null && pageTitle.length > 0 ? pageTitle : invalid('Dashboard LayoutView must contain a page title.');
        }
        else
            resolvedSceneTitle = trimBuilderWhitespace(sceneTitle);
        configureNativeCollectionSceneTitle(root, manifest.TitleSlotNvLabel, resolvedSceneTitle, this.Primitives.Hash);
        replaceBusinessColumns(root, manifest, display, styles, this.Composer, this.Primitives);
        let search;
        if (searchFieldNames !== null && searchFieldNames.length > 0)
            search = this.Composer.ResolveFields(searchFieldNames, fieldsByName, 'searchFieldNames');
        else {
            const selected = [];
            for (const field of display) {
                const kind = n(field).Kind;
                if (kind === 'text' || kind === 'status') {
                    selected.push(field);
                    if (selected.length === 3)
                        break;
                }
            }
            search = selected;
        }
        configureSearch(collection, search, this.Primitives.Hash);
        const configuredActions = configureNativeCollectionSceneActionOverrides(draft, root, manifest.ActionSlots, actionOverrides, fieldsByName, this.Primitives.Hash, this.Elements);
        if (this.DraftDefinition === null)
            await this.Support.SaveAsync(draft, cancellationToken);
        const composer = this.Composer;
        function* bindings() { let index = 0; for (const field of display)
            yield { columnIndex: ++index, fieldName: n(field).FieldName, field: field.Label, renderer: composer.RendererFor(field) }; }
        return new NativeToolExecutionResult({ configured: true, layoutId: trimBuilderWhitespace(layoutId), rootControlId: trimBuilderWhitespace(rootControlId),
            collectionId: NativeDashboardFormSupport.ReadId(collection), sceneTitle: resolvedSceneTitle, bindings: { [Symbol.iterator]: bindings },
            searchFieldNames: search.map(field => n(field).FieldName), generatedBusinessColumnCount: display.length, configuredActionSlots: configuredActions });
    }
}
export const nativeDashboardCollectionSceneParameters = [
    { Name: 'layoutId', ClrType: 'System.String', Description: 'Approved layout ID used with form_add_layout.', Optional: false },
    { Name: 'rootControlId', ClrType: 'System.String', Description: 'Root control ID returned by form_add_layout.', Optional: false },
    { Name: 'fields', ClrType: 'System.Text.Json.JsonElement', Description: 'Trusted fields from the selected List. Each field requires FieldName, label, and type.', Optional: false },
    { Name: 'displayFieldNames', ClrType: 'System.String[]', Description: 'Business FieldNames to display, in requested priority order.', Optional: false },
    { Name: 'sceneTitle', ClrType: 'System.String', Description: 'Optional Collection scene heading. Omit to use the Dashboard page title rather than retain sample text.', Optional: true, DefaultValue: null },
    { Name: 'searchFieldNames', ClrType: 'System.String[]', Description: 'Optional FieldNames to include in full-text search. Omit to use safe text/status defaults.', Optional: true, DefaultValue: null },
    { Name: 'statusStyles', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Optional explicit status values and one of primary, secondary, success, warning, danger, or neutral tones.', Optional: true, DefaultValue: null },
    { Name: 'actionOverrides', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Optional approved Collection Action changes. Each item supplies the field updates for one declared batch-update behavior; omit key when the selected layout has one eligible batch-update Action. Do not provide Action IDs, steps, formulas, or raw Action JSON.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeDashboardCollectionConfigureSceneTool extends NativeAIBuilderTool {
    operations;
    static ToolName = 'dashboard_collection_configure_scene';
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get Name() { return NativeDashboardCollectionConfigureSceneTool.ToolName; }
    get EventDisplayName() { return 'Configure Dashboard Collection Scene'; }
    get AgentContextType() { return this.operations.GetDashboardAgentContextType(); }
    get Description() { return "Configure the business display columns and full-text search fields of an already inserted Collection layout. Use the layoutId and rootControlId returned by form_add_layout. Supply trusted List field metadata and business FieldNames only. The Tool uses the layout's declared scene manifest to replace the sample's business columns, preserves selection/action/pagination structure, and never accepts raw controls, template field names, node IDs, renderers, or JSON paths."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const resourceCatalog = this.operations.GetResourceCatalog(context), support = this.operations.GetFormSupport(context), handler = new NativeDashboardCollectionConfigureSceneHandler(resourceCatalog, support, this.operations.GetComposer(context), this.operations.GetPrimitives(context), this.operations.GetElementOperations(context));
        return this.operations.MaterializeHandler(handler.ExecuteAsync.bind(handler), nativeDashboardCollectionSceneParameters);
    }
}
