import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeControlOperationKind, validateNativeControlToolExistingRoot, nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, filterNativeListSequence as where } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeKanbanSupport } from './native-specialized-control-support.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const literal = (value) => Val.create(value, nativeJsonDomTypes.string);
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
/** Complete five original KanbanControlTools handler bodies and recursive child Apply/Insert/Copy helpers. */
export class NativeKanbanControlToolHandlers {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    Object() { return new Obj(undefined, undefined, this.Context.HashContext); }
    async Initialize(cancellationToken) {
        const b = this.Context, operation = b.Support.ReadOperation(b.AgentContext.Current);
        if (operation.ControlType !== 'kanban')
            invalid('Kanban Agent requires a kanban root.');
        if (operation.Kind === NativeControlOperationKind.Update) {
            const state = b.StateFromObject(b.AgentContext.Current.StateObject), existing = state?.Definition;
            if (existing instanceof NativeJsonElement) {
                const current = n(Node.parse(existing.getRawText(), undefined, {}, b.HashContext)).asObject();
                return new Result({ initialized: true, alreadyInitialized: true, schemaPath: 'schemas/control/kanban/schema.json', id: current.get('id'),
                    source: b.Kanban.Intent(b.AgentContext.Current).get('dataSource'), fields: b.Kanban.Intent(b.AgentContext.Current).get('fields'), controls: b.Kanban.Summary(current) });
            }
        }
        let root;
        if (operation.Kind === NativeControlOperationKind.Create) {
            root = this.Object();
            root.set('id', literal(b.NextGuid()));
            root.set('type', literal('kanban'));
            root.set('label', literal('Kanban'));
            const attrs = this.Object();
            attrs.set('data', this.Object());
            attrs.set('actions', new Arr());
            root.set('attrs', attrs);
            root.set('children', new Arr([b.Kanban.Node('kanban-body'), b.Kanban.Node('kanban-footer')]));
        }
        else {
            root = n(operation.ExistingControl).deepClone().asObject();
            validateNativeControlToolExistingRoot(root, operation);
        }
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ initialized: true, schemaPath: 'schemas/control/kanban/schema.json', id: root.get('id'),
            source: b.Kanban.Intent(b.AgentContext.Current).get('dataSource'), fields: b.Kanban.Intent(b.AgentContext.Current).get('fields'), controls: b.Kanban.Summary(root) });
    }
    async ResolveDataSource(listId, cancellationToken) {
        const b = this.Context, service = n(b.HostServices).DataLists ?? invalidOperation('The AI Builder host must provide IDataListResourceService.');
        const metadata = await service.GetDataListMetadataAsync(listId, cancellationToken);
        if (metadata === null)
            return Result.Reject('list_definition_not_found', `List '${listId ?? ''}' was not found.`);
        const dataSource = b.SerializeDefaultResolvedSource({ AppID: metadata.AppId, ListSetID: metadata.ListSetId, ListID: metadata.ListId });
        const fields = b.SerializeDefaultResolvedFields(select(source(metadata.Fields), field => ({ id: n(field).FieldName, label: field.DisplayName, type: field.Type })));
        await b.AgentContext.UpdateStateAsync(b.ContextType, current => b.WithKanbanState(current.State, () => ({ ResolvedDataSource: dataSource, ResolvedFields: fields })), cancellationToken);
        return new Result({ resolved: true, dataSource, fields });
    }
    async Configure(configuration, cancellationToken) {
        const b = this.Context, root = b.Kanban.Root(b.AgentContext.Current), attrs = b.Kanban.Obj(root, 'attrs'), data = b.Kanban.Obj(attrs, 'data');
        const input = n(Node.parse(configuration.getRawText(), undefined, {}, b.HashContext)).asObject();
        if (input.containsKey('sort'))
            return Result.Reject('control_default_sort_parent_owned', 'Default record sorting must be configured by the parent control task after the Kanban Artifact returns.');
        if (input.get('bindSource')?.getValue(nativeJsonDomTypes.boolean) === true || data.get('list') === null) {
            const source = b.Kanban.Intent(b.AgentContext.Current).get('dataSource')?.asObject() ?? invalid('dependency_required: trusted intent.dataSource is missing.');
            const listId = text(source.get('ListID'));
            if (listId === null || isBuilderWhitespace(listId))
                invalid('Trusted dataSource requires ListID.');
            data.set('list', source.deepClone());
        }
        const label = input.get('label');
        if (label !== null)
            root.set('label', label.deepClone());
        for (const [from, to] of [['categoryField', 'cateField'], ['categorySortField', 'SortName']]) {
            const field = input.get(from);
            if (field === null)
                continue;
            b.Kanban.FieldContext(b.AgentContext.Current, field.getValue(nativeJsonDomTypes.string));
            if (from === 'categoryField')
                data.set(to, field.deepClone());
            else
                b.Kanban.Obj(data, 'cateSort').set(to, field.deepClone());
        }
        this.Copy(input, 'includeUncategorized', data, 'includeUncate');
        if (input.containsKey('categoryDescending'))
            this.Copy(input, 'categoryDescending', b.Kanban.Obj(data, 'cateSort'), 'SortByDesc');
        if (input.containsKey('showCount'))
            this.Copy(input, 'showCount', b.Kanban.Obj(attrs, 'categories'), 'summaryNum');
        if (input.containsKey('collapsible'))
            this.Copy(input, 'collapsible', b.Kanban.Obj(attrs, 'categories'), 'collapse');
        if (input.containsKey('footerVisible'))
            this.Copy(input, 'footerVisible', b.Kanban.Obj(attrs, 'footer'), 'show');
        const properties = input.get('properties');
        if (properties instanceof Arr)
            await b.Kanban.Overrides(b.ResourceCatalog, root, properties, ['/attrs/style/', '/attrs/newItem/', '/attrs/viewItem/', '/attrs/common/'], cancellationToken);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ configured: true, id: root.get('id'), categoryField: data.get('cateField') });
    }
    Copy(source, key, target, name) { const value = source.tryGetPropertyValue(key); if (value.found)
        target.set(name, value.value?.deepClone() ?? null); }
    async ConfigureChildren(region, children, parentId = null, cancellationToken) {
        const b = this.Context, root = b.Kanban.Root(b.AgentContext.Current), area = b.Kanban.Region(root, region), parent = parentId === null ? area : b.Kanban.Find(area, parentId);
        await this.Apply(parent, n(Node.parse(children.getRawText(), undefined, {}, b.HashContext)).asArray(), root, area, 0, cancellationToken);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ configured: true, controls: b.Kanban.Summary(root) });
    }
    async Apply(parent, requests, root, area, depth, cancellationToken) {
        if (depth > 12)
            invalid('Kanban card nesting exceeds 12 levels.');
        const b = this.Context, childNode = parent.get('children'), children = childNode instanceof Arr ? childNode : invalid('Target is not a container.');
        for (const requestNode of requests) {
            const request = requestNode instanceof Obj ? requestNode : argument('Each child operation must be an object.');
            const id = text(request.get('nodeId')), operation = text(request.get('operation')) ?? 'upsert';
            if (!['upsert', 'move', 'delete'].includes(operation))
                argument('Unknown child operation.');
            const existing = id === null ? null : b.Kanban.Find(area, id);
            if (existing === area)
                invalid('Cannot modify a structural region through children.');
            if (operation === 'delete') {
                if (existing === null)
                    argument('delete requires nodeId.');
                b.Kanban.EnsureUnreferenced(root, existing);
                n(existing.parent).asArray().remove(existing);
                continue;
            }
            if (operation === 'move') {
                if (existing === null)
                    argument('move requires nodeId.');
                if (b.Kanban.Contains(existing, parent))
                    invalid('Cannot move into self or descendant.');
                n(existing.parent).asArray().remove(existing);
                this.Insert(children, existing, text(request.get('beforeId')));
                continue;
            }
            const type = text(existing?.get('type')) ?? text(request.get('type')) ?? argument('New child requires type.');
            if (existing !== null) {
                const requestedType = request.get('type');
                if (requestedType !== null && requestedType.getValue(nativeJsonDomTypes.string) !== type)
                    invalid('Updating a child cannot change its type.');
            }
            if (existing !== null && existing.parent !== children)
                invalid('Use the correct parentId to update this child, or use move.');
            const node = existing ?? await b.Support.LoadDefaultControlSampleAsync(type, cancellationToken);
            if (existing === null) {
                node.set('id', literal(b.NextGuid()));
                node.remove('name');
                node.remove('binding');
                node.set('attrs', this.Object());
                if (type === 'container')
                    node.set('children', new Arr());
                else
                    node.remove('children');
            }
            const label = request.get('label');
            if (label !== null)
                node.set('label', label.deepClone());
            const fieldNode = request.get('field');
            if (fieldNode !== null) {
                const field = fieldNode.getValue(nativeJsonDomTypes.string), metadata = b.Kanban.FieldContext(b.AgentContext.Current, field), attrs = b.Kanban.Obj(node, 'attrs');
                if (type === 'progress') {
                    if (metadata.Type !== 'percent')
                        invalid('progress requires a percent field.');
                    const bar = b.Kanban.Obj(attrs, 'bar'), per = this.Object();
                    per.set('value', null);
                    per.set('variable', new Arr([b.Kanban.Variable(metadata)]));
                    bar.set('per', per);
                    if (existing === null) {
                        bar.set('disp', literal('1'));
                        const title = this.Object();
                        title.set('value', literal(metadata.Label));
                        bar.set('title', title);
                    }
                }
                else if (['dynamic-field', 'dynamic-image', 'dynamic-user', 'dynamic-file'].includes(type)) {
                    if (type === 'dynamic-user' && metadata.Type !== 'identity-picker')
                        invalid('dynamic-user requires identity-picker.');
                    if (type === 'dynamic-file' && metadata.Type !== 'file-upload')
                        invalid('dynamic-file requires file-upload.');
                    attrs.set('source', literal('3'));
                    attrs.set('obj-f', literal(field));
                }
                else if (type === 'heading') {
                    const head = this.Object(), title = this.Object();
                    title.set('value', null);
                    title.set('variable', new Arr([b.Kanban.Variable(metadata)]));
                    head.set('title', title);
                    attrs.set('headc', head);
                }
                else
                    invalid(`${type} does not support field binding.`);
            }
            else if (existing === null && ['dynamic-field', 'dynamic-image', 'dynamic-user', 'dynamic-file', 'progress'].includes(type))
                argument(`${type} requires field.`);
            const content = request.get('text');
            if (content !== null) {
                if (type === 'heading') {
                    const head = b.Kanban.Obj(b.Kanban.Obj(node, 'attrs'), 'headc'), title = this.Object();
                    title.set('value', content.deepClone());
                    head.set('title', title);
                }
                else if (type === 'action_button')
                    node.set('label', content.deepClone());
                else
                    argument('text supports heading and action_button.');
            }
            const direction = request.get('direction');
            if (direction !== null) {
                if (type !== 'container')
                    argument('direction requires container.');
                b.Kanban.Obj(b.Kanban.Obj(node, 'attrs'), 'style').set('direction', new Arr([null, literal(direction.getValue(nativeJsonDomTypes.string))]));
            }
            const properties = request.get('properties');
            if (properties instanceof Arr)
                await b.Kanban.Overrides(b.ResourceCatalog, node, properties, ['/attrs/', '/label', '/displayLabel'], cancellationToken);
            if (existing === null)
                this.Insert(children, node, text(request.get('beforeId')));
            const nested = request.get('children');
            if (nested instanceof Arr)
                await this.Apply(node, nested, root, area, depth + 1 | 0, cancellationToken);
        }
    }
    Insert(children, node, beforeId) {
        if (beforeId === null)
            children.add(node);
        else {
            const b = this.Context, indices = select(where(b.SelectWithIndex(children, (node, index) => ({ node, index })), pair => text(pair.node?.get('id')) === beforeId), pair => pair.index);
            const index = b.Single(b.DefaultIfEmpty(indices, -1));
            if (index < 0)
                argument('beforeId must identify a direct sibling.');
            children.insert(index, node);
        }
    }
    async ConfigureColors(colors, cancellationToken) {
        const b = this.Context, root = b.Kanban.Root(b.AgentContext.Current), attrs = b.Kanban.Obj(root, 'attrs'), existing = attrs.get('control_display'), rules = existing instanceof Arr ? existing : new Arr();
        attrs.set('control_display', rules);
        for (const candidate of n(colors)) {
            const color = n(candidate);
            if (color.Value === null || isBuilderWhitespace(color.Value) || !b.RegexIsMatch(color.Color, '^#[0-9a-fA-F]{6}$'))
                argument('Category color requires a value and six-digit hex color.');
            let rule = null;
            for (const node of rules) {
                if (!(node instanceof Obj))
                    continue;
                const formulas = node.get('formulas');
                if (formulas instanceof Arr && formulas.count === 3 && text(formulas.getAt(0)?.get('ctx')) === '__ctx_kanban'
                    && text(formulas.getAt(0)?.get('id')) === '_cate' && text(formulas.getAt(1)?.get('op')) === '==' && text(formulas.getAt(2)?.get('value')) === color.Value) {
                    rule = node;
                    break;
                }
            }
            if (rule === null) {
                rule = this.Object();
                rule.set('id', literal(b.NextGuid()));
                rule.set('controlId', n(root.get('id')).deepClone());
                const variable = this.Object();
                variable.set('id', literal('_cate'));
                variable.set('exprType', literal('variable_ctx'));
                variable.set('valueType', literal('string'));
                variable.set('ctx', literal('__ctx_kanban'));
                variable.set('type', literal('expr'));
                variable.set('name', literal('Context:Kanban category'));
                const op = this.Object();
                op.set('type', literal('op'));
                op.set('op', literal('=='));
                const token = this.Object();
                token.set('type', literal('str'));
                token.set('value', literal(color.Value));
                rule.set('formulas', new Arr([variable, op, token]));
                const actions = this.Object();
                actions.set('id', literal(b.NextGuid()));
                actions.set('type', Val.create(1, nativeJsonDomTypes.int32));
                const actionAttrs = this.Object();
                actionAttrs.set('style_regulation_action', literal('style_class'));
                actions.set('attrs', actionAttrs);
                rule.set('actions', actions);
                rules.add(rule);
            }
            n(n(rule.get('actions')).get('attrs')).set('action_style', literal(b.SerializeDefaultColorStyle({ normal: { bgcolor: color.Color } })));
        }
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ configured: true, ruleCount: rules.count });
    }
}
export const nativeKanbanInitializeParameters = [{ "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeKanbanInitializeTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "kanban_initialize"; }
    get EventDisplayName() { return "Initialize Kanban"; }
    get Description() { return "Initialize a clean Kanban skeleton on create, or preserve the trusted existing subtree on update. Returns authoritative source and fields."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeKanbanControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.Initialize(...args);
        return this.bindings.BindHandler('Initialize', execute, nativeKanbanInitializeParameters);
    }
}
export const nativeKanbanResolveDataSourceParameters = [{ "Name": "listId", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeKanbanResolveDataSourceInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"listId\"],\"properties\":{\"listId\":{\"type\":\"string\",\"pattern\":\"^[1-9][0-9]*$\"}}}";
export class NativeKanbanResolveDataSourceTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "kanban_resolve_data_source"; }
    get EventDisplayName() { return "Resolve Kanban Data Source"; }
    get Description() { return "Resolve a numeric Data List ID into host-verified Kanban source and field metadata when the direct intent has none."; }
    get AgentContextType() { return this.bindings.KanbanContextType; }
    get InputSchemaJson() { return nativeKanbanResolveDataSourceInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["listId"]); }
    CreateHandler(context) {
        const handler = new NativeKanbanControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ResolveDataSource(...args);
        return this.bindings.BindHandler('ResolveDataSource', execute, nativeKanbanResolveDataSourceParameters);
    }
}
export const nativeKanbanConfigureParameters = [{ "Name": "configuration", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeKanbanConfigureInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"configuration\"],\"properties\":{\"configuration\":{\"type\":\"object\",\"additionalProperties\":false,\"properties\":{\n  \"label\":{\"type\":\"string\"},\"bindSource\":{\"type\":\"boolean\"},\"categoryField\":{\"type\":\"string\"},\"includeUncategorized\":{\"type\":\"boolean\"},\"categorySortField\":{\"type\":\"string\"},\"categoryDescending\":{\"type\":\"boolean\"},\"showCount\":{\"type\":\"boolean\"},\"collapsible\":{\"type\":\"boolean\"},\"footerVisible\":{\"type\":\"boolean\"},\n  \"properties\":{\"type\":\"array\",\"description\":\"Documented /attrs/style, /attrs/newItem, /attrs/viewItem or /attrs/common leaf overrides. No formulas or actions.\",\"items\":{\"type\":\"object\",\"required\":[\"path\",\"value\"],\"properties\":{\"path\":{\"type\":\"string\"},\"value\":{}}}}\n}}}}";
export class NativeKanbanConfigureTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "kanban_configure"; }
    get EventDisplayName() { return "Configure Kanban"; }
    get Description() { return "Bind the authoritative intent dataSource and configure grouping, categories and schema-backed presentation/navigation deltas. Default record sorting belongs to the parent Control Agent. Preserve all unspecified content. Use data_filter_configure for filters."; }
    get InputSchemaJson() { return nativeKanbanConfigureInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeKanbanControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.Configure(...args);
        return this.bindings.BindHandler('Configure', execute, nativeKanbanConfigureParameters);
    }
}
export const nativeKanbanConfigureChildrenParameters = [{ "Name": "region", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "children", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "parentId", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeKanbanConfigureChildrenInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"region\",\"children\"],\"properties\":{\n  \"region\":{\"type\":\"string\",\"enum\":[\"body\",\"footer\"]},\"parentId\":{\"type\":\"string\"},\n  \"children\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"$ref\":\"#/$defs/child\"}}},\n  \"$defs\":{\"child\":{\"type\":\"object\",\"additionalProperties\":false,\"properties\":{\n    \"nodeId\":{\"type\":\"string\"},\"beforeId\":{\"type\":\"string\"},\"operation\":{\"type\":\"string\",\"enum\":[\"upsert\",\"delete\",\"move\"]},\n    \"type\":{\"type\":\"string\",\"enum\":[\"container\",\"heading\",\"text-editor\",\"icon\",\"line\",\"gap\",\"dynamic-field\",\"dynamic-image\",\"dynamic-user\",\"dynamic-file\",\"progress\",\"action_button\"]},\n    \"label\":{\"type\":\"string\"},\"field\":{\"type\":\"string\"},\"text\":{\"type\":\"string\"},\n    \"direction\":{\"type\":\"string\",\"enum\":[\"row\",\"column\"]},\n    \"properties\":{\"type\":\"array\",\"items\":{\"type\":\"object\",\"required\":[\"path\",\"value\"],\"properties\":{\"path\":{\"type\":\"string\"},\"value\":{}}}},\n    \"children\":{\"type\":\"array\",\"items\":{\"$ref\":\"#/$defs/child\"}}\n  }}}}";
export class NativeKanbanConfigureChildrenTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "kanban_configure_children"; }
    get EventDisplayName() { return "Configure Kanban Card or Footer"; }
    get Description() { return "Append or update display children inside the Kanban body/footer. Existing nodes require nodeId; never replace unspecified children. Use parentId for nested placement, beforeId for order, and operation delete/move explicitly. Field renderers bind trusted fields deterministically; formulas and Action bindings have dedicated tools."; }
    get InputSchemaJson() { return nativeKanbanConfigureChildrenInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeKanbanControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ConfigureChildren(...args);
        return this.bindings.BindHandler('ConfigureChildren', execute, nativeKanbanConfigureChildrenParameters);
    }
}
export const nativeKanbanConfigureColorsParameters = [{ "Name": "colors", "ClrType": "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.KanbanCategoryColor[]", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeKanbanConfigureColorsTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "kanban_configure_colors"; }
    get EventDisplayName() { return "Configure Kanban Category Colors"; }
    get Description() { return "Upsert deterministic category-equals color rules on the Kanban root. Each item has value and color. Preserves unrelated rules and existing rule IDs. Use Formula Agent plus control_upsert_dynamic_display_rule for complex conditions."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeKanbanControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ConfigureColors(...args);
        return this.bindings.BindHandler('ConfigureColors', execute, nativeKanbanConfigureColorsParameters);
    }
}
