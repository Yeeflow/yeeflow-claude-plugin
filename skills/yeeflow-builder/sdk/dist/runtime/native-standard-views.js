import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, serializeNativeJson, nativeListObject, nativeListEnumerable, singleNativeDataListField, nativeDataListDefaultViewColumns, tryNativeListJsonInteger, validateAllNativeDataListLayouts, readNativeDataListViewIndex } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const element = { kind: 'json-element' }, string = { kind: 'string' }, int32 = { kind: 'int32' }, boolean = { kind: 'boolean' }, emptyArray = { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [] } };
const member = (name, type) => ({ name, type });
const object = (name, members) => ({ kind: 'object', name, members });
const grid = object('ListCreateStandardViews.Grid', [member('layout', element), ...['sort', 'query', 'filter'].map(name => member(name, emptyArray))]);
const news = object('ListCreateStandardViews.News', [member('Columns', int32), member('Records', int32), member('TitleField', string), member('SummaryField', string),
    member('ImageSetting', object('ListCreateStandardViews.ImageSetting', [member('Position', string), member('Ratio', { kind: 'double' }), member('width', int32)])),
    member('SummaryLength', int32), member('OtherField', { kind: 'array', element: string }), member('OtherFieldSplit', string), ...['Sort', 'query', 'Filter'].map(name => member(name, emptyArray))]);
const calendar = object('ListCreateStandardViews.Calendar', [member('Scope', int32), member('Columns', object('ListCreateStandardViews.CalendarColumns', ['StartTime', 'EndTime', 'Title', 'Description'].map(name => member(name, string)))),
    member('DefaultColor', object('ListCreateStandardViews.CalendarColor', ['background', 'color'].map(name => member(name, string)))), member('Hidden', boolean),
    ...['ExternalSetting', 'query', 'Filter'].map(name => member(name, emptyArray))]);
const timeline = object('ListCreateStandardViews.Timeline', [member('Scope', int32), member('Columns', object('ListCreateStandardViews.TimelineColumns', ['DateTime', 'Title', 'Description'].map(name => member(name, string)))),
    member('DefaultColor', string), ...['query', 'Filter'].map(name => member(name, emptyArray))]);
const gantt = object('ListCreateStandardViews.Gantt', [...['Scope', 'TaskNameField', 'StartDateField', 'EndDateField'].map(name => member(name, string)), ...['Sort', 'query', 'Filter'].map(name => member(name, emptyArray))]);
const ext = object('ListCreateStandardViews.Ext1', [member('Url', string)]);
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
export function readNativeStandardViewBoolean(value) {
    if (value.valueKind === 'True')
        return true;
    if (value.valueKind === 'False')
        return false;
    if (value.valueKind === 'Undefined')
        value.getRawText();
    throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Boolean', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
}
export function requiredNativeStandardViewValue(source, property) {
    if (property === 'fieldNames[]') {
        if (source.valueKind === 'String' && !isBuilderWhitespace(source.getString()))
            return trimBuilderWhitespace(source.getString());
        return nativeChildArgument('fieldNames entries must be non-empty strings.');
    }
    const value = source.tryGetProperty(property);
    return value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()) ? trimBuilderWhitespace(value.getString()) : nativeChildArgument(`views[].${property} is required.`);
}
export function nativeStandardViewNameForType(kind) {
    if (['list', 'gallery', 'kanban', 'calendar', 'timeline', 'news', 'gantt'].includes(kind))
        return kind;
    return nativeChildArgument('views[].kind is not a supported standard view type.', 'kind');
}
export function nativeStandardViewNameFor(type) {
    const name = new Map([[0, 'list'], [999, 'gallery'], [104, 'kanban'], [100, 'calendar'], [102, 'timeline'], [998, 'news'], [105, 'gantt']]).get(type);
    if (name !== undefined)
        return name;
    throw new NativeChildRuntimeError('ArgumentOutOfRangeException', `Unsupported standard view type. (Parameter 'type')\nActual value was ${type}.`, null, 'type');
}
export function requireNativeStandardViewField(name, fields) {
    return singleNativeDataListField(fields, field => field.FieldName === name) ?? nativeChildArgument(`Data List field '${name}' was not found. Use its exact FieldName.`);
}
export function readNativeStandardViewFields(names, fields) {
    if (names.valueKind !== 'Array')
        nativeChildArgument('fieldNames must be an array.');
    const requested = [...names.enumerateArray()].map(item => requiredNativeStandardViewValue(item, 'fieldNames[]'));
    if (new Set(requested).size !== requested.length)
        nativeChildArgument('fieldNames must not contain duplicates.');
    return requested.map(name => requireNativeStandardViewField(name, fields));
}
export function requireNativeStandardViewType(name, fields, type, path) {
    const field = requireNativeStandardViewField(name, fields);
    return field.Type === type ? field : nativeChildArgument(`${path} must reference a ${type} field.`);
}
export function requireNativeStandardViewDisplayable(name, fields, path) {
    const field = requireNativeStandardViewField(name, fields);
    return !['richtext', 'file-upload', 'icon-upload', 'signer'].includes(field.Type ?? '') ? field : nativeChildArgument(`${path} cannot reference a ${field.Type} field.`);
}
export function optionalNativeStandardViewInt(source, property) {
    const value = source.tryGetProperty(property);
    if (value?.valueKind !== 'Number')
        return null;
    const result = tryNativeListJsonInteger(value, 'System.Int32');
    if (result === null)
        throw new NativeJsonValueError('FormatException', 'One of the identified items was in an invalid format.');
    return result;
}
/** Complete Source Handler; no finite ViewDefinition or abstract generation/validation callback is used. */
export class NativeListCreateStandardViewsHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async ExecuteAsync(views, signal) {
        if (views.valueKind !== 'Array')
            nativeChildArgument('views must be an array.', 'views');
        const context = this.Services.AgentContext.GetRequired(this.Services.ContextType), definition = context.State.ListDefinition ?? invalidOperation('Data List must be initialized before creating views.');
        if (nativeListObject(definition.ListInfo).Type !== 1)
            return NativeToolExecutionResult.Reject('standard_views_list_type_unsupported', 'list_create_standard_views currently supports only Data List Type 1.');
        if (readNativeDataListViewIndex(definition).length !== 0)
            return NativeToolExecutionResult.Reject('standard_views_existing_layouts_unsupported', 'list_create_standard_views creates the initial view batch only; update or add views through ListLayoutAgent.');
        const inputs = [...views.enumerateArray()];
        if (inputs.length === 0)
            nativeChildArgument('views must not be empty.', 'views');
        const result = [];
        for (let index = 0; index < inputs.length; index++)
            result.push(this.Create(inputs[index], index, definition.Fields, result));
        if (result.filter(item => item.IsDefault).length !== 1)
            nativeChildArgument('The standard view batch must contain exactly one default view.', 'views');
        validateAllNativeDataListLayouts(result, nativeListObject(definition.ListInfo).Type);
        await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...definition, Layouts: result } }), signal);
        return NativeToolExecutionResult.Ok({ created: result.map(view => ({ layoutId: view.LayoutId, Title: view.Title, Type: view.Type, IsDefault: view.IsDefault })) });
    }
    Create(input, index, fields, created) {
        if (input.valueKind !== 'Object')
            nativeChildArgument('Each views item must be an object.');
        // All valid kind names are ASCII; unsupported invariant-cased names still enter the original unsupported branch.
        const kind = requiredNativeStandardViewValue(input, 'kind').toLowerCase(), title = requiredNativeStandardViewValue(input, 'title');
        const defaultValue = input.tryGetProperty('isDefault'), isDefault = defaultValue === undefined ? index === 0 : readNativeStandardViewBoolean(defaultValue);
        const url = input.tryGetProperty('url') === undefined ? `view-${nativeStandardViewNameForType(kind)}-${created.length + 1}` : requiredNativeStandardViewValue(input, 'url');
        switch (kind) {
            case 'list': return this.CreateGrid(input, url, title, isDefault, fields, 0);
            case 'gallery': return this.CreateGrid(input, url, title, isDefault, fields, 999);
            case 'kanban': return this.CreateGrid(input, url, title, isDefault, fields, 104);
            case 'calendar': return this.CreateCalendar(input, url, title, isDefault, fields);
            case 'timeline': return this.CreateTimeline(input, url, title, isDefault, fields);
            case 'news': return this.CreateNews(input, url, title, isDefault, fields);
            case 'gantt': return this.CreateGantt(input, url, title, isDefault, fields);
            default: return nativeChildArgument('views[].kind is not a supported standard view type.');
        }
    }
    CreateGrid(input, url, title, isDefault, fields, type) {
        const names = input.tryGetProperty('fieldNames');
        let selected;
        if (names !== undefined)
            selected = readNativeStandardViewFields(names, fields);
        else {
            // DefaultIfEmpty's fallback is evaluated before enumerating Where, even when a business field exists.
            const sequence = nativeListEnumerable(fields), fallback = requireNativeStandardViewField('Title', fields);
            selected = [...sequence].filter(value => !nativeListObject(value).IsSystem).map(nativeListObject);
            if (selected.length === 0)
                selected = [fallback];
        }
        let columns = nativeDataListDefaultViewColumns(selected);
        if (type !== 0) {
            const normalized = NativeJsonDomNode.parse(columns.getRawText(), undefined, {}, this.Services.HashContext);
            if (!(normalized instanceof NativeJsonDomArray))
                throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonArray'.");
            for (const node of normalized)
                if (node instanceof NativeJsonDomObject)
                    node.set('Mobile', NativeJsonDomValue.create(0, nativeJsonDomTypes.int32));
            columns = new NativeJsonElement(normalized.write({ serializerOptions: 'context' }), { maxDepth: 224 });
        }
        return this.Layout(type, url, title, isDefault, { layout: columns, sort: [], query: [], filter: [] }, grid);
    }
    CreateNews(input, url, title, isDefault, fields) {
        const heading = requireNativeStandardViewField(requiredNativeStandardViewValue(input, 'titleFieldName'), fields);
        if (heading.Type !== 'input')
            nativeChildArgument('News titleFieldName must reference an input field.');
        const summary = input.tryGetProperty('summaryFieldName') === undefined ? null : requireNativeStandardViewField(requiredNativeStandardViewValue(input, 'summaryFieldName'), fields).FieldName;
        if (summary !== null && requireNativeStandardViewField(summary, fields).Type !== 'input')
            nativeChildArgument('News summaryFieldName must reference an input field.');
        const columns = optionalNativeStandardViewInt(input, 'columns') ?? 2, records = optionalNativeStandardViewInt(input, 'records') ?? 10;
        return this.Layout(998, url, title, isDefault, { Columns: columns, Records: records, TitleField: heading.FieldName, SummaryField: summary,
            ImageSetting: { Position: 'top', Ratio: 0.5, width: 50 }, SummaryLength: 50, OtherField: [], OtherFieldSplit: '', Sort: [], query: [], Filter: [] }, news);
    }
    CreateCalendar(input, url, title, isDefault, fields) {
        const start = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'startDateFieldName'), fields, 'datepicker', 'Calendar startDateFieldName');
        const end = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'endDateFieldName'), fields, 'datepicker', 'Calendar endDateFieldName');
        const heading = requireNativeStandardViewDisplayable(requiredNativeStandardViewValue(input, 'titleFieldName'), fields, 'Calendar titleFieldName');
        const description = input.tryGetProperty('descriptionFieldName') === undefined ? null : requireNativeStandardViewDisplayable(requiredNativeStandardViewValue(input, 'descriptionFieldName'), fields, 'Calendar descriptionFieldName').FieldName;
        return this.Layout(100, url, title, isDefault, { Scope: 8, Columns: { StartTime: start.FieldName, EndTime: end.FieldName, Title: heading.FieldName, Description: description },
            DefaultColor: { background: '#1536F6', color: '#ffffff' }, Hidden: false, ExternalSetting: [], query: [], Filter: [] }, calendar);
    }
    CreateTimeline(input, url, title, isDefault, fields) {
        const date = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'dateTimeFieldName'), fields, 'datepicker', 'Timeline dateTimeFieldName');
        const heading = requireNativeStandardViewDisplayable(requiredNativeStandardViewValue(input, 'titleFieldName'), fields, 'Timeline titleFieldName');
        const description = input.tryGetProperty('descriptionFieldName') === undefined ? null : requireNativeStandardViewDisplayable(requiredNativeStandardViewValue(input, 'descriptionFieldName'), fields, 'Timeline descriptionFieldName').FieldName;
        return this.Layout(102, url, title, isDefault, { Scope: 1, Columns: { DateTime: date.FieldName, Title: heading.FieldName, Description: description }, DefaultColor: '#2197f5', query: [], Filter: [] }, timeline);
    }
    CreateGantt(input, url, title, isDefault, fields) {
        const task = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'titleFieldName'), fields, 'input', 'Gantt titleFieldName');
        const start = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'startDateFieldName'), fields, 'datepicker', 'Gantt startDateFieldName');
        const end = requireNativeStandardViewType(requiredNativeStandardViewValue(input, 'endDateFieldName'), fields, 'datepicker', 'Gantt endDateFieldName');
        return this.Layout(105, url, title, isDefault, { Scope: 'month', TaskNameField: task.FieldName, StartDateField: start.FieldName, EndDateField: end.FieldName, Sort: [], query: [], Filter: [] }, gantt);
    }
    Layout(type, url, title, isDefault, view, viewType) {
        const LayoutId = this.Services.IdGenerator.NextStringId();
        return { AdditionalProperties: new Map(), LayoutId, Type: type, Title: title, IsDefault: isDefault, IsItemPerm: false,
            Read: new NativeJsonElement(serializeNativeJson([], emptyArray, 'default')), LayoutView: new NativeJsonElement(serializeNativeJson(view, viewType, 'context'), { maxDepth: 224 }),
            Ext1: new NativeJsonElement(serializeNativeJson({ Url: url }, ext, 'default')), Ext2: null, Ext3: null };
    }
}
/** Source ExecuteAsync parameter attributes and the optional default CancellationToken metadata. */
export const nativeStandardViewsParameters = [
    { Name: 'views', ClrType: 'System.Text.Json.JsonElement', Description: 'Ordered standard views. Field references are exact current Data List FieldName values.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Only Source overrides remain here; the single shared Base/Factory owns policy, registration, events and invocation. */
export class NativeListCreateStandardViewsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_create_standard_views';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListCreateStandardViewsTool.ToolName; }
    get EventDisplayName() { return 'Create Standard Data List Views'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Description() { return 'Create one or more new standard Data List views in one deterministic batch. Use only existing exact FieldName values. This Tool does not support filters, formulas, colors, permissions, external sources, or existing-view updates.'; }
    get Parameters() { return nativeStandardViewsParameters; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get InputSchemaJson() { return nativeStandardViewsInputSchema; }
    CreateHandler(context) {
        const handler = new NativeListCreateStandardViewsHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((views, cancellationToken) => handler.ExecuteAsync(views, cancellationToken), this.Parameters);
    }
}
export const nativeStandardViewsInputSchema = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"views\"],\"properties\":{\"views\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":10,\"items\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\",\"title\"],\"properties\":{\"kind\":{\"type\":\"string\",\"enum\":[\"list\",\"gallery\",\"kanban\",\"calendar\",\"timeline\",\"news\",\"gantt\"]},\"title\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\"url\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200,\"description\":\"Optional view link URL. When omitted, the server uses view-{kind}-{view sequence number}.\"},\"isDefault\":{\"type\":\"boolean\"},\"fieldNames\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":10,\"items\":{\"type\":\"string\",\"minLength\":1}},\"titleFieldName\":{\"type\":\"string\",\"minLength\":1},\"summaryFieldName\":{\"type\":\"string\",\"minLength\":1},\"startDateFieldName\":{\"type\":\"string\",\"minLength\":1},\"endDateFieldName\":{\"type\":\"string\",\"minLength\":1},\"dateTimeFieldName\":{\"type\":\"string\",\"minLength\":1},\"descriptionFieldName\":{\"type\":\"string\",\"minLength\":1},\"columns\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":6},\"records\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":100}}}}}}";
