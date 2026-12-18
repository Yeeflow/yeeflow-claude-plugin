import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, singleNativeListSequence, NativeSublistLayoutSafety } from '../core/index.js';
import { NativeSublistTableColumnsSupport } from '../core/index.js';
import { requireNativeSublistObject as requireObject } from '../core/index.js';
import { readNativeSublistString as readString, readRequiredNativeSublistString as readRequiredString, readRequiredNativeSublistNodeString as readNode, nativeSublistDeviceValue as deviceValue, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from '../core/index.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeSublistTableChildBuilder } from './native-sublist-table-child-builder.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { getNativeSublistDefinition, createNativeSublistCapturedSupport, isNativeSublistException } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistConfigureTableColumnsHandler {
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
    Title(value) { const title = this.Object(); title.set('value', str(value)); title.set('variable', null); return title; }
    async ConfigureAsync(configuration = null, ct) {
        try {
            return await this.ConfigureCoreAsync(configuration, ct);
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', this.Bindings.Primitives))
                throw error;
            return Result.Reject('sublist_table_configuration_invalid', error.message);
        }
    }
    async ConfigureCoreAsync(configuration, ct) {
        const b = this.Bindings, p = b.TablePrimitives, request = b.TableColumns.Parse(configuration), sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support), attrs = requireObject(sublist, 'attrs');
        if (text(attrs.get('list-pattern')) !== 'dynamic')
            return Result.Reject('sublist_dynamic_layout_required', 'Call sublist_configure_layout before configuring dynamic Sublist table columns.');
        const listColumns = b.TableColumns.EnsureListColumns(sublist), fieldControls = b.FieldConfiguration.LayoutEditors(sublist, listColumns);
        const variables = attrs.get('list-variables')?.asArray() ?? invalid('Sublist must contain configured list variables.'), fieldNames = p.CreateOrdinalDictionary();
        for (const item of b.TableColumns.Objects(variables)) {
            const id = text(item.get('id'));
            if (id !== null && id.length > 0) {
                const name = text(item.get('name'));
                if (name !== null && name.length > 0)
                    fieldNames.Add(n(item.get('id')).getValue(nativeJsonDomTypes.string), n(item.get('name')).getValue(nativeJsonDomTypes.string));
            }
        }
        const columns = new Arr(), sublistId = readNode(sublist, 'id');
        for (const item of n(request.Columns)) {
            const columnRequest = n(item);
            let fieldControl = null, fieldName = null;
            if (columnRequest.Field !== null) {
                const editor = fieldControls.TryGetValue(columnRequest.Field);
                fieldControl = editor.value;
                if (!editor.found)
                    argument(`Sublist field '${columnRequest.Field}' does not exist or has no editor control.`);
                const name = fieldNames.TryGetValue(columnRequest.Field);
                fieldName = name.value;
                if (!name.found)
                    argument(`Sublist field '${columnRequest.Field}' does not exist or has no editor control.`);
            }
            const existingColumn = columnRequest.Id !== null ? p.SingleOrDefault(b.TableColumns.Objects(n(listColumns.get('children')).asArray()), node => text(node.get('id')) === columnRequest.Id) ?? argument(`Table column '${columnRequest.Id}' does not exist.`) : null;
            const column = this.Object();
            column.set('id', existingColumn?.get('id')?.deepClone() ?? str(p.NextGuid()));
            column.set('mapkey', existingColumn?.get('mapkey')?.deepClone() ?? str(p.NextGuid()));
            column.set('type', str('list-column'));
            const settings = this.Object();
            settings.set('title', this.Title(columnRequest.Title ?? fieldName));
            settings.set('iconType', str('1'));
            settings.set('sortingEnabled', Val.create(false, nativeJsonDomTypes.boolean));
            settings.set('style', this.Object());
            settings.set('list_control_id', str(sublistId));
            column.set('attrs', settings);
            column.set('children', new Arr());
            if (existingColumn !== null) {
                column.set('attrs', n(existingColumn.get('attrs')).deepClone());
                n(column.get('attrs')).set('title', this.Title(columnRequest.Title ?? fieldName));
            }
            if (columnRequest.Children !== null)
                column.set('children', await new NativeSublistTableChildBuilder(this.ResourceCatalog, b).BuildContentAsync(columnRequest.Children, fieldControls, n(column.get('id')).getValue(nativeJsonDomTypes.string), ct));
            else {
                const control = n(fieldControl).deepClone().asObject();
                requireObject(control, 'attrs').set('parent', str(n(column.get('id')).getValue(nativeJsonDomTypes.string)));
                control.set('displayLabel', deviceValue(false));
                n(column.get('children')).asArray().add(control);
            }
            columns.add(column);
        }
        let deleteTarget = null;
        const operationTargets = [];
        if (request.RowActions !== null) {
            if (request.OperationColumn !== null)
                argument('Use operationColumn.actions when an operation column is requested; rowActions is only for a dropbar beside the first business field.');
            if (n(n(request.Columns)[0]).Field === null)
                argument('rowActions requires a field shorthand in the first column; use operationColumn.actions with composed columns.');
            const first = n(columns.getAt(0)).asObject(), firstId = readNode(first, 'id'), menu = await this.CreateRowActionMenuAsync(firstId, request.RowActions, ct);
            b.TableColumns.PlaceRowActionMenuBesideFirstField(first, menu);
            for (const button of b.TableColumns.FindActionButtons(menu))
                operationTargets.push({ type: 'action_button', objectId: readNode(button, 'id'), label: n(button.get('label')).getValue(nativeJsonDomTypes.string), kind: n(singleNativeListSequence(request.RowActions, action => n(action).Label === n(button.get('label')).getValue(nativeJsonDomTypes.string))).Kind, source: 'explicit-row-menu' });
        }
        const operation = request.OperationColumn;
        if (operation !== null) {
            const columnId = p.NextGuid(), hasExplicitActions = operation.Actions !== null, defaultDelete = operation.DefaultDelete ?? !hasExplicitActions;
            if (hasExplicitActions && defaultDelete)
                argument('operationColumn.actions and operationColumn.defaultDelete=true cannot be combined. Explicit actions are authoritative; omit defaultDelete or set it to false.');
            const operationChildren = new Arr();
            if (defaultDelete) {
                const target = await this.CreateDeleteTargetAsync(columnId, operation.Label ?? '删除', operation.IconOnly, ct), targetType = n(target.get('type')).getValue(nativeJsonDomTypes.string);
                operationChildren.add(target);
                deleteTarget = { type: targetType, objectId: n(target.get('id')).getValue(nativeJsonDomTypes.string) };
                operationTargets.push({ type: targetType, objectId: n(target.get('id')).getValue(nativeJsonDomTypes.string), label: operation.Label ?? '删除', source: 'fallback' });
            }
            else if (operation.Actions !== null && operation.Actions.length > 0) {
                if (operation.Actions.length >= 2) {
                    const menu = await this.CreateRowActionMenuAsync(columnId, operation.Actions, ct);
                    operationChildren.add(menu);
                    for (const button of b.TableColumns.FindActionButtons(menu))
                        operationTargets.push({ type: 'action_button', objectId: readNode(button, 'id'), label: n(button.get('label')).getValue(nativeJsonDomTypes.string), kind: n(singleNativeListSequence(operation.Actions, action => n(action).Label === n(button.get('label')).getValue(nativeJsonDomTypes.string))).Kind, source: 'explicit' });
                }
                else {
                    const action = n(p.Single(operation.Actions)), target = action.Kind === 'delete' && operation.IconOnly ? await this.CreateDeleteTargetAsync(columnId, action.Label, true, ct) : await this.CreateActionButtonAsync(action, columnId, ct);
                    operationChildren.add(target);
                    operationTargets.push({ type: n(target.get('type')).getValue(nativeJsonDomTypes.string), objectId: n(target.get('id')).getValue(nativeJsonDomTypes.string), label: action.Label, kind: action.Kind, source: 'explicit' });
                }
            }
            const column = this.Object();
            column.set('id', str(columnId));
            column.set('mapkey', str(p.NextGuid()));
            column.set('type', str('list-column'));
            const settings = this.Object();
            settings.set('title', this.Title(operation.Title ?? ''));
            const narrow = operation.Actions !== null && operation.Actions.length >= 2 || operation.IconOnly && (defaultDelete || operation.Actions !== null && operation.Actions.length === 1 && n(operation.Actions[0]).Kind === 'delete');
            settings.set('cw', new Arr([null, Val.create(narrow ? 64 : 120, nativeJsonDomTypes.int32)]));
            settings.set('iconType', str('1'));
            settings.set('sortingEnabled', Val.create(false, nativeJsonDomTypes.boolean));
            settings.set('style', this.Object());
            settings.set('list_control_id', str(sublistId));
            column.set('attrs', settings);
            column.set('children', operationChildren);
            columns.add(column);
        }
        NativeSublistLayoutSafety.EnsureUniqueFields(columns);
        NativeSublistLayoutSafety.EnsureBoundTargetsRetained(listColumns, columns);
        listColumns.set('children', columns);
        const operationColumnIds = request.OperationColumn === null ? [] : [readNode(n(p.Last(columns)).asObject(), 'id')];
        await this.AgentContext.UpdateStateAsync(b.ContextType, current => p.WithSublistState(n(current.State), () => ({ Definition: b.SerializeDefaultNodeToElement(sublist), OperationColumnIds: operationColumnIds })), ct);
        const result = [];
        let index = 0;
        for (const column of b.TableColumns.Objects(columns)) {
            const id = n(column.get('id')).getValue(nativeJsonDomTypes.string), kind = operationColumnIds.includes(n(column.get('id')).getValue(nativeJsonDomTypes.string)) ? 'operation' : n(n(request.Columns)[index]).Field === null ? 'content' : 'field';
            const nodes = column.get('children')?.asArray(), first = nodes === undefined ? null : p.FirstOrDefaultNoPredicate(nodes), field = first?.get('binding')?.getValue(nativeJsonDomTypes.string) ?? null, title = n(n(n(column.get('attrs')).get('title')).get('value')).getValue(nativeJsonDomTypes.string);
            result.push({ id, kind, field, title });
            index = (index + 1) | 0;
        }
        return new Result({ configured: true, deleteTarget, operationTargets, columns: result });
    }
    async CreateDeleteTargetAsync(columnId, label, iconOnly, ct) {
        const target = await this.support.LoadDefaultControlSampleAsync(iconOnly ? 'container' : 'action_button', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(target);
        target.set('label', str(label));
        const attrs = requireObject(target, 'attrs');
        attrs.set('parent', str(columnId));
        attrs.set('action-type', null);
        attrs.set('control_action', null);
        if (iconOnly) {
            const icon = await this.support.LoadDefaultControlSampleAsync('icon', ct);
            NativeSampleJsonIdRegenerator.RegenerateIds(icon);
            const iconAttrs = requireObject(icon, 'attrs');
            iconAttrs.set('parent', str(n(target.get('id')).getValue(nativeJsonDomTypes.string)));
            const descriptor = this.Object();
            descriptor.set('icon', str('fa-regular fa-trash'));
            descriptor.set('size', new Arr([null, Val.create(16, nativeJsonDomTypes.int32)]));
            iconAttrs.set('icon', descriptor);
            target.set('children', new Arr([icon]));
        }
        return target;
    }
    async CreateRowActionMenuAsync(parentId, actions, ct) {
        const b = this.Bindings, menu = await this.support.LoadControlSampleAsync('dropbar', 'row-action-menu', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(menu);
        b.TableColumns.SetParents(menu, parentId);
        const children = menu.get('children')?.asArray(), panel = children === undefined ? null : b.TablePrimitives.Single(children)?.asObject();
        if (panel == null)
            invalid('The row-action-menu sample must contain one menu panel.');
        const buttons = panel.get('children')?.asArray() ?? invalid('The row-action-menu sample panel must contain action buttons.'), seed = b.TablePrimitives.FirstOrDefault(b.TableColumns.Objects(buttons), node => text(node.get('type')) === 'action_button') ?? invalid('The row-action-menu sample must contain an action_button style seed.');
        buttons.clear();
        const panelId = readNode(panel, 'id');
        for (const action of b.TableColumns.OrderActions(actions))
            buttons.add(await this.CreateActionButtonAsync(n(action), panelId, ct, seed));
        return menu;
    }
    async CreateActionButtonAsync(action, parentId, ct, seed = null) {
        const button = seed?.deepClone().asObject() ?? await this.support.LoadDefaultControlSampleAsync('action_button', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(button);
        button.set('label', str(n(action).Label));
        const attrs = requireObject(button, 'attrs');
        attrs.set('parent', str(parentId));
        attrs.set('action-type', null);
        attrs.set('control_action', null);
        if (action.Kind !== null) {
            attrs.set('icon-type', str('3'));
            attrs.set('icon', str(this.Bindings.TableColumns.IconFor(action.Kind)));
        }
        return button;
    }
}
export class NativeSublistConfigureTableColumnChildrenHandler {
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
    async ConfigureAsync(placements, ct) {
        if (placements.valueKind !== 'Array' || placements.getArrayLength() === 0)
            argument('placements must be a non-empty array.', 'placements');
        const b = this.Bindings, p = b.TablePrimitives, sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support), attrs = requireObject(sublist, 'attrs');
        if (text(attrs.get('list-pattern')) !== 'dynamic')
            return Result.Reject('sublist_dynamic_layout_required', 'Call sublist_configure_layout and sublist_configure_table_columns before adding table-column children.');
        const fieldControls = b.FieldConfiguration.LayoutEditors(sublist, null), result = [];
        try {
            for (const placement of placements.enumerateArray()) {
                if (placement.valueKind !== 'Object')
                    argument('Each table-column placement must be an object.', 'placements');
                const columnIdValue = placement.tryGetProperty('columnId'), byId = columnIdValue !== undefined;
                if (byId && placement.tryGetProperty('columnField') !== undefined)
                    argument('Specify columnId or columnField, not both.');
                const columnField = byId ? null : readRequiredString(placement, 'columnField'), requestedId = byId ? readString(columnIdValue, 'columnId') : null;
                let column;
                if (byId) {
                    const children = sublist.get('children')?.asArray(), listColumns = children === undefined ? null : p.SingleOrDefault(b.TableColumns.Objects(children), node => text(node.get('type')) === 'list-columns'), columns = listColumns?.get('children')?.asArray();
                    column = (columns === undefined ? null : p.SingleOrDefault(b.TableColumns.Objects(columns), node => text(node.get('id')) === requestedId)) ?? argument(`Table column '${requestedId ?? ''}' does not exist.`);
                }
                else
                    column = this.FindColumnByPrimaryField(sublist, n(columnField));
                const destination = column.get('children')?.asArray() ?? invalid(`Sublist table column '${columnField ?? ''}' must contain a children array.`), childRequests = placement.tryGetProperty('children');
                if (childRequests === undefined || childRequests.valueKind !== 'Array' || childRequests.getArrayLength() === 0)
                    argument('Each table-column placement requires non-empty children.', 'placements');
                const columnId = readNode(column, 'id'), built = await new NativeSublistTableChildBuilder(this.ResourceCatalog, b).BuildContentAsync(childRequests, fieldControls, columnId, ct), autoLayout = built.count === 1 && text(built.getAt(0)?.get('type')) === 'flex_grid' && childRequests.getArrayLength() > 1;
                const layoutId = autoLayout ? text(built.getAt(0)?.get('id')) : null, content = autoLayout ? n(n(built.getAt(0)).get('children')).asArray() : built, childIds = [];
                for (const child of b.TableColumns.Objects(content))
                    childIds.push(n(child.get('id')).getValue(nativeJsonDomTypes.string));
                for (const child of [...built]) {
                    built.remove(child);
                    destination.add(child);
                }
                result.push({ columnField, columnId, autoLayout, layoutId, childIds });
            }
            NativeSublistLayoutSafety.EnsureUniqueFields(singleNativeListSequence(b.TableColumns.Objects(n(sublist.get('children')).asArray()), node => text(node.get('type')) === 'list-columns'));
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                throw error;
            return Result.Reject('sublist_child_configuration_invalid', error.message);
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        return new Result({ configured: true, placements: result });
    }
    FindColumnByPrimaryField(sublist, field) {
        const b = this.Bindings, children = n(sublist).get('children')?.asArray(), listColumns = (children === undefined ? null : b.TablePrimitives.FirstOrDefault(b.TableColumns.Objects(children), node => text(node.get('type')) === 'list-columns')) ?? argument('Configure Sublist table columns before adding their children.', 'field');
        const columns = listColumns.get('children')?.asArray(), column = columns === undefined ? null : b.TablePrimitives.SingleOrDefault(b.TableColumns.Objects(columns), candidate => { const content = candidate.get('children')?.asArray(); return content !== undefined && content.count > 0 && text(content.getAt(0)?.get('binding')) === field; });
        return column ?? argument(`No dynamic Sublist table column has primary field '${field}'.`, 'field');
    }
}
export const nativeSublistConfigureTableColumnsInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\n    \"configuration\"\n  ],\n  \"properties\": {\n    \"configuration\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\n        \"columns\"\n      ],\n      \"properties\": {\n        \"operationColumn\": {\n          \"type\": \"object\",\n          \"additionalProperties\": false,\n          \"properties\": {\n            \"title\": {\n              \"type\": \"string\"\n            },\n            \"label\": {\n              \"type\": \"string\"\n            },\n            \"iconOnly\": {\n              \"type\": \"boolean\",\n              \"description\": \"Applies only to a single delete action (kind=delete) or fallback deletion: defaults to a trash icon inside a clickable container. Never applies the trash icon to other action kinds; they retain their semantic icons and button presentation. Set false for an explicitly requested text delete button.\",\n              \"default\": true\n            },\n            \"defaultDelete\": {\n              \"type\": \"boolean\",\n              \"description\": \"Fallback only. Omit actions to use it; it cannot be combined with explicit actions.\"\n            },\n            \"actions\": {\n              \"type\": \"array\",\n              \"maxItems\": 30,\n              \"description\": \"The complete explicit row-action list for a dedicated operation column.\",\n              \"items\": {\n                \"$ref\": \"#/$defs/action\"\n              }\n            }\n          }\n        },\n        \"rowActions\": {\n          \"type\": \"array\",\n          \"minItems\": 2,\n          \"maxItems\": 30,\n          \"description\": \"Explicit current-item actions without a dedicated operation column. They render as one dropbar beside the first business field.\",\n          \"items\": {\n            \"$ref\": \"#/$defs/action\"\n          }\n        },\n        \"columns\": {\n          \"type\": \"array\",\n          \"minItems\": 1,\n          \"maxItems\": 50,\n          \"items\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"properties\": {\n              \"field\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"maxLength\": 128\n              },\n              \"title\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"maxLength\": 200\n              },\n              \"id\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"description\": \"Actual existing column ID to retain when updating this complete column composition.\"\n              },\n              \"children\": {\n                \"type\": \"array\",\n                \"minItems\": 1,\n                \"maxItems\": 30,\n                \"items\": {\n                  \"$ref\": \"#/$defs/child\"\n                }\n              }\n            },\n            \"oneOf\": [\n              {\n                \"required\": [\n                  \"field\"\n                ],\n                \"not\": {\n                  \"required\": [\n                    \"children\"\n                  ]\n                }\n              },\n              {\n                \"required\": [\n                  \"title\",\n                  \"children\"\n                ],\n                \"not\": {\n                  \"required\": [\n                    \"field\"\n                  ]\n                }\n              }\n            ]\n          }\n        }\n      }\n    }\n  },\n  \"$defs\": {\n    \"action\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\n        \"label\"\n      ],\n      \"properties\": {\n        \"label\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 200\n        },\n        \"kind\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"add\",\n            \"import\",\n            \"copy\",\n            \"move\",\n            \"delete\",\n            \"update\",\n            \"custom\"\n          ]\n        },\n        \"order\": {\n          \"type\": \"integer\",\n          \"minimum\": 0,\n          \"description\": \"Use only when the requirement explicitly specifies an action order.\"\n        }\n      }\n    },\n    \"child\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"required\": [\n        \"kind\"\n      ],\n      \"properties\": {\n        \"kind\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"field\",\n            \"control\"\n          ]\n        },\n        \"field\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 128\n        },\n        \"type\": {\n          \"type\": \"string\",\n          \"enum\": [\n            \"container\",\n            \"flex_grid\",\n            \"dropbar\",\n            \"heading\",\n            \"text-editor\",\n            \"picture\",\n            \"line\",\n            \"gap\",\n            \"action_button\",\n            \"icon\",\n            \"icon_list\",\n            \"alert\",\n            \"qrcode\",\n            \"barcode\",\n            \"list-qrcode\",\n            \"video-player\",\n            \"embed\",\n            \"document-embed\"\n          ]\n        },\n        \"label\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 200\n        },\n        \"text\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 200,\n          \"description\": \"Visible text for a heading.\"\n        },\n        \"properties\": {\n          \"type\": \"array\",\n          \"description\": \"Schema-marked style or display-property overrides for kind=control.\"\n        },\n        \"children\": {\n          \"type\": \"array\",\n          \"maxItems\": 30,\n          \"items\": {\n            \"$ref\": \"#/$defs/child\"\n          }\n        }\n      },\n      \"allOf\": [\n        {\n          \"if\": {\n            \"properties\": {\n              \"kind\": {\n                \"const\": \"field\"\n              }\n            }\n          },\n          \"then\": {\n            \"required\": [\n              \"field\"\n            ],\n            \"not\": {\n              \"required\": [\n                \"type\"\n              ]\n            }\n          }\n        },\n        {\n          \"if\": {\n            \"properties\": {\n              \"kind\": {\n                \"const\": \"control\"\n              }\n            }\n          },\n          \"then\": {\n            \"required\": [\n              \"type\"\n            ],\n            \"not\": {\n              \"required\": [\n                \"field\"\n              ]\n            }\n          }\n        }\n      ]\n    }\n  }\n}";
export const nativeSublistConfigureTableColumnsParameters = [{ "Name": "configuration", "ClrType": "System.Nullable`1[System.Text.Json.JsonElement]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureTableColumnsTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure_table_columns";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureTableColumnsTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist Table Columns"; }
    get Description() { return ""; }
    get InputSchemaJson() { return nativeSublistConfigureTableColumnsInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureTableColumnsHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureTableColumnsParameters);
    }
}
export const nativeSublistConfigureTableColumnChildrenInputSchemaJson = "{\n  \"type\":\"object\", \"additionalProperties\":false, \"required\":[\"placements\"],\n  \"properties\":{\"placements\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/placement\"}}},\n  \"$defs\":{\n    \"placement\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"children\"],\"oneOf\":[{\"required\":[\"columnField\"]},{\"required\":[\"columnId\"]}],\"properties\":{\n      \"columnId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Actual list-column ID, including the operation column; mutually exclusive with columnField.\"},\n      \"columnField\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128,\"description\":\"The field that was used as this column's primary mapping in sublist_configure_table_columns.\"},\n      \"children\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/child\"}}\n    }},\n    \"child\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\"properties\":{\n      \"kind\":{\"type\":\"string\",\"enum\":[\"field\",\"control\"]},\n      \"field\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128},\n      \"type\":{\"type\":\"string\",\"enum\":[\"container\",\"flex_grid\",\"dropbar\",\"heading\",\"text-editor\",\"picture\",\"line\",\"gap\",\"action_button\",\"icon\",\"icon_list\",\"alert\",\"qrcode\",\"barcode\",\"list-qrcode\",\"video-player\",\"embed\",\"document-embed\"]},\n      \"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n      \"text\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200,\"description\":\"Visible text for a heading.\"},\n      \"properties\":{\"type\":\"array\",\"description\":\"Schema-marked style or display-property overrides for kind=control.\"},\n      \"children\":{\"type\":\"array\",\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/child\"}}\n    },\n    \"allOf\":[\n      {\"if\":{\"properties\":{\"kind\":{\"const\":\"field\"}}},\"then\":{\"required\":[\"field\"],\"not\":{\"required\":[\"type\"]}}},\n      {\"if\":{\"properties\":{\"kind\":{\"const\":\"control\"}}},\"then\":{\"required\":[\"type\"],\"not\":{\"required\":[\"field\"]}}}\n    ]}\n  }\n}";
export const nativeSublistConfigureTableColumnChildrenParameters = [{ "Name": "placements", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureTableColumnChildrenTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure_table_column_children";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureTableColumnChildrenTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist Table Column Children"; }
    get Description() { return "Append approved children inside a dynamic Sublist table column selected by its primary field or actual columnId (including operation columns). "; }
    get InputSchemaJson() { return nativeSublistConfigureTableColumnChildrenInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureTableColumnChildrenHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureTableColumnChildrenParameters);
    }
}
