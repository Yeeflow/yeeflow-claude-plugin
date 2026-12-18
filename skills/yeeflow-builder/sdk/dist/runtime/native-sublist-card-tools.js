import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, requireNativeSublistObject as requireObject, readRequiredNativeSublistNodeString as readNode, readNativeSublistEnum as readEnum, readNativeSublistString as readString, readRequiredNativeSublistString as readRequiredString, nativeSublistDeviceValue as deviceValue, NativeSublistLayoutSafety, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid, applyNativeControlToolOverrides } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { getNativeSublistDefinition, createNativeSublistCapturedSupport, isNativeSublistException } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const controlTypes = ['container', 'flex_grid', 'dropbar', 'heading', 'text-editor', 'picture', 'line', 'gap', 'action_button', 'icon', 'icon_list', 'alert', 'qrcode', 'barcode', 'list-qrcode', 'video-player', 'embed', 'document-embed'];
const containerTypes = new Set(['container', 'flex_grid', 'dropbar']), emptyProperties = new NativeJsonElement('[]');
export class NativeSublistConfigureCardChildrenHandler {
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
    *Objects(nodes) { for (const node of nodes)
        if (node instanceof Obj)
            yield node; }
    async ConfigureAsync(children, replaceBody = null, ct) {
        if (children.valueKind !== 'Array' || children.getArrayLength() === 0)
            argument('children must be a non-empty array.', 'children');
        const replaceCurrentBody = replaceBody === true, b = this.Bindings;
        if (!replaceCurrentBody && b.Card.ContainsFlexGrid(children))
            return Result.Reject('sublist_card_grid_composition_required', 'A dynamic card flex_grid must use replaceBody=true and provide the complete ordered row composition, including all retained fields and existing row action_buttons.');
        const sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support);
        if (text(sublist.get('attrs')?.get('list-pattern')) !== 'dynamic')
            return Result.Reject('sublist_dynamic_layout_required', 'Configure a dynamic Sublist before adding card children.');
        const candidate = sublist.get('children'), layouts = candidate instanceof Arr ? candidate : new Arr();
        sublist.set('children', layouts);
        let body = b.Primitives.FirstOrDefault(this.Objects(layouts), node => text(node.get('type')) === 'list-body');
        if (body === null) {
            body = this.Object();
            body.set('id', str(b.Primitives.NextGuid()));
            body.set('type', str('list-body'));
            const attrs = this.Object();
            attrs.set('list_control_id', str(readNode(sublist, 'id')));
            body.set('attrs', attrs);
            body.set('children', new Arr());
            layouts.add(body);
        }
        const fields = b.FieldConfiguration.LayoutEditors(sublist, replaceCurrentBody ? body : null), destination = body.get('children')?.asArray() ?? invalid('Sublist list-body has no children array.'), listBodyId = readNode(body, 'id'), existingButtons = b.Card.GetExistingRowButtons(body);
        let built;
        try {
            built = [];
            for (const childRequest of children.enumerateArray())
                built.push(await this.BuildAsync(childRequest, fields, existingButtons, 'list-body', listBodyId, replaceCurrentBody, 1, ct));
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                throw error;
            return Result.Reject('sublist_child_configuration_invalid', error.message);
        }
        if (replaceCurrentBody) {
            const retainedIds = new Set();
            for (const control of built)
                for (const node of b.Card.EnumerateObjects(control)) {
                    const id = text(node.get('id'));
                    if (!isBuilderWhitespace(id ?? ''))
                        retainedIds.add(n(id));
                }
            const missingButtons = [];
            for (const [key, button] of existingButtons) {
                const id = text(button.get('id'));
                if (id !== null && !retainedIds.has(id))
                    missingButtons.push(key);
            }
            if (missingButtons.length > 0)
                return Result.Reject('sublist_replaced_row_action_missing', `replaceBody must retain every existing row action_button by kind='action_button' and buttonLabel. Missing: ${missingButtons.join(', ')}.`);
        }
        const target = replaceCurrentBody ? new Arr() : destination, start = target.count;
        for (const child of built)
            target.add(child);
        try {
            NativeSublistLayoutSafety.EnsureUniqueFields(target);
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                throw error;
            return Result.Reject('sublist_child_configuration_invalid', error.message);
        }
        if (replaceCurrentBody) {
            try {
                NativeSublistLayoutSafety.EnsureBoundTargetsRetained(body, target);
            }
            catch (error) {
                if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                    throw error;
                return Result.Reject('sublist_layout_action_target_missing', error.message);
            }
            body.set('children', target);
        }
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        const childIds = [];
        for (const child of b.CardPrimitives.Skip(target, start))
            if (child instanceof Obj)
                childIds.push(text(child.get('id')));
        return new Result({ configured: true, replacedBody: replaceCurrentBody, childIds });
    }
    async BuildAsync(request, fields, existingButtons, parentType, listBodyId, replaceBody, depth, ct) {
        if (depth > 8 || request.valueKind !== 'Object')
            argument('Invalid card child tree.');
        const kind = readEnum(request.getProperty('kind'), 'kind', ['field', 'control', 'action_button']), b = this.Bindings;
        let child;
        if (kind === 'field') {
            const field = readRequiredString(request, 'field'), source = n(fields).TryGetValue(field);
            if (!source.found)
                argument(`Sublist field '${field}' does not exist.`);
            child = n(source.value).deepClone().asObject();
            child.set('displayLabel', deviceValue(true));
        }
        else if (kind === 'action_button') {
            if (!replaceBody)
                argument('An existing action_button can be positioned only when replaceBody is true.');
            const label = readRequiredString(request, 'buttonLabel'), source = n(existingButtons).TryGetValue(label);
            if (!source.found)
                argument(`No row action_button named '${label}' exists. Create it with sublist_configure_layout first.`);
            child = n(source.value).deepClone().asObject();
            if (request.tryGetProperty('properties') !== undefined)
                argument('Use the documented align property when repositioning an existing action_button.');
            const align = request.tryGetProperty('align');
            if (align !== undefined)
                requireObject(child, 'attrs').set('align', new Arr([null, str(readEnum(align, 'align', ['left', 'center', 'right', 'justify']))]));
        }
        else {
            const type = readEnum(request.getProperty('type'), 'type', controlTypes);
            let properties = request.tryGetProperty('properties') ?? emptyProperties;
            properties = b.ChildBuildPolicy.PrepareOverrides(type, request, properties);
            const contract = await this.support.LoadControlToolContractAsync(type, ct);
            child = await this.support.LoadDefaultControlSampleAsync(type, ct);
            NativeSampleJsonIdRegenerator.RegenerateIds(child);
            b.ChildBuildPolicy.ValidateRequiredProperties(type, child, properties, contract);
            applyNativeControlToolOverrides(child, properties, contract, false, true, this.support.Bindings.CurrentCulture, this.support.Bindings.Normalization, b.HashContext);
            if (type === 'action_button') {
                const attrs = requireObject(child, 'attrs');
                attrs.set('action-type', null);
                attrs.set('control_action', null);
            }
            if (type === 'flex_grid') {
                const showLabel = request.tryGetProperty('showLabel');
                child.set('displayLabel', deviceValue(showLabel !== undefined && showLabel.valueKind === 'True'));
            }
        }
        if (kind !== 'control' && request.tryGetProperty('showLabel') !== undefined)
            argument('showLabel is valid only for a flex_grid control.');
        const label = request.tryGetProperty('label');
        if (label !== undefined)
            child.set('label', str(readString(label, 'label')));
        requireObject(child, 'attrs').set('parent', str(listBodyId));
        b.Card.SetGridSpan(child, request, parentType);
        const nested = request.tryGetProperty('children');
        if (nested !== undefined) {
            if (kind !== 'control' || !containerTypes.has(text(child.get('type')) ?? '') || nested.valueKind !== 'Array' || nested.getArrayLength() === 0)
                argument('Only container/flex_grid can contain non-empty nested card children.');
            const candidate = child.get('children'), nodes = candidate instanceof Arr ? candidate : new Arr();
            child.set('children', nodes);
            const childParentType = n(child.get('type')).getValue(nativeJsonDomTypes.string);
            for (const entry of nested.enumerateArray())
                nodes.add(await this.BuildAsync(entry, fields, existingButtons, childParentType, listBodyId, replaceBody, (depth + 1) | 0, ct));
        }
        return child;
    }
}
export class NativeSublistConfigureCardGridLayoutHandler {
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
    *Objects(nodes) { for (const node of nodes)
        if (node instanceof Obj)
            yield node; }
    async ConfigureAsync(heading, items, desktopColumns = null, mobileColumns = null, ct) {
        if (isBuilderWhitespace(heading ?? ''))
            argument('heading is required.', 'heading');
        if (items.valueKind !== 'Array' || items.getArrayLength() === 0)
            argument('items must be a non-empty array.', 'items');
        const columnCount = desktopColumns ?? 2, mobileCount = mobileColumns ?? 1;
        if (mobileCount < 1 || mobileCount > 6)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'mobileColumns')", null, 'mobileColumns');
        if (columnCount < 1 || columnCount > 6)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'desktopColumns')", null, 'desktopColumns');
        const b = this.Bindings, sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support);
        if (text(sublist.get('attrs')?.get('list-pattern')) !== 'dynamic')
            return Result.Reject('sublist_dynamic_card_layout_required', 'Configure a dynamic Sublist before configuring a card Grid; the current display preference is preserved.');
        const children = sublist.get('children')?.asArray(), body = (children === undefined ? null : b.Primitives.FirstOrDefault(this.Objects(children), node => text(node.get('type')) === 'list-body')) ?? b.Card.CreateBody(sublist), fields = b.FieldConfiguration.LayoutEditors(sublist, body), buttons = b.Card.GetRowButtons(body);
        const headingControl = await this.support.LoadDefaultControlSampleAsync('heading', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(headingControl);
        headingControl.set('label', str(trimBuilderWhitespace(heading)));
        const headingAttrs = requireObject(headingControl, 'attrs'), headc = this.Object(), title = this.Object();
        title.set('value', str(trimBuilderWhitespace(heading)));
        headc.set('title', title);
        headingAttrs.set('headc', headc);
        const grid = await this.support.LoadDefaultControlSampleAsync('flex_grid', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(grid);
        grid.set('displayLabel', deviceValue(false));
        b.Card.ConfigureTracks(requireObject(grid, 'attrs'), columnCount, mobileCount);
        const bodyId = readNode(body, 'id');
        headingAttrs.set('parent', str(bodyId));
        requireObject(grid, 'attrs').set('parent', str(bodyId));
        const gridChildren = grid.get('children')?.asArray() ?? new Arr();
        grid.set('children', gridChildren);
        const retainedFields = new Set(), retainedButtons = new Set(), resultItems = [];
        for (const request of items.enumerateArray()) {
            if (request.valueKind !== 'Object')
                argument('Each Grid item must be an object.', 'items');
            const kind = readEnum(request.getProperty('kind'), 'items.kind', ['field', 'action_button']);
            let child, reference;
            if (kind === 'field') {
                reference = readRequiredString(request, 'field');
                const template = fields.TryGetValue(reference);
                if (!template.found)
                    argument(`Sublist field '${reference}' does not exist.`);
                child = n(template.value).deepClone().asObject();
                const id = readNode(child, 'id');
                if (retainedFields.has(id))
                    argument(`Sublist field '${reference}' may appear only once in a card Grid.`);
                retainedFields.add(id);
                child.set('displayLabel', deviceValue(true));
                const label = request.tryGetProperty('label');
                if (label !== undefined)
                    child.set('label', str(readString(label, 'items.label')));
            }
            else {
                reference = readRequiredString(request, 'buttonLabel');
                const source = buttons.TryGetValue(reference);
                if (!source.found)
                    argument(`No row action_button named '${reference}' exists. Create it with sublist_configure_layout first.`);
                child = n(source.value).deepClone().asObject();
                const id = readNode(child, 'id');
                retainedButtons.add(id);
                const align = request.tryGetProperty('align');
                if (align !== undefined)
                    requireObject(child, 'attrs').set('align', new Arr([null, str(readEnum(align, 'items.align', ['left', 'center', 'right', 'justify']))]));
            }
            requireObject(child, 'attrs').set('parent', str(bodyId));
            if (request.tryGetProperty('columnSpan') !== undefined || request.tryGetProperty('rowSpan') !== undefined)
                b.Card.SetSpan(child, request, columnCount, mobileCount);
            gridChildren.add(child);
            resultItems.push({ kind, reference, id: text(child.get('id')) });
        }
        const missingButtons = [];
        for (const button of buttons.Values)
            if (!retainedButtons.has(readNode(button, 'id')))
                missingButtons.push(n(button.get('label')).getValue(nativeJsonDomTypes.string));
        if (missingButtons.length > 0)
            return Result.Reject('sublist_card_grid_action_missing', `The complete card Grid composition must retain every existing row action_button. Missing: ${missingButtons.map(value => value ?? '').join(', ')}.`);
        const replacement = new Arr([headingControl, grid]);
        try {
            NativeSublistLayoutSafety.EnsureBoundTargetsRetained(body, replacement);
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                throw error;
            return Result.Reject('sublist_layout_action_target_missing', error.message);
        }
        body.set('children', replacement);
        await this.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        return new Result({ configured: true, heading: trimBuilderWhitespace(heading), desktopColumns: columnCount, mobileColumns: mobileCount, items: resultItems });
    }
}
export const nativeSublistConfigureCardChildrenInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"children\"],\"properties\":{\"replaceBody\":{\"type\":\"boolean\",\"description\":\"When true, rebuild the complete list-body in the requested order. Include every retained field and referenced row Action button.\"},\"children\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/child\"}}},\"$defs\":{\"child\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\"properties\":{\"kind\":{\"type\":\"string\",\"enum\":[\"field\",\"control\",\"action_button\"]},\"field\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128},\"buttonLabel\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200,\"description\":\"Label of a row action_button already created by sublist_configure_layout. Valid only for kind=action_button with replaceBody=true.\"},\"align\":{\"type\":\"string\",\"enum\":[\"left\",\"center\",\"right\",\"justify\"],\"description\":\"Alignment for a referenced row action_button.\"},\"type\":{\"type\":\"string\",\"enum\":[\"container\",\"flex_grid\",\"heading\",\"text-editor\",\"picture\",\"line\",\"gap\",\"action_button\",\"icon\",\"icon_list\",\"alert\",\"qrcode\",\"barcode\",\"list-qrcode\",\"video-player\",\"embed\",\"document-embed\"]},\"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\"text\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200,\"description\":\"Visible text for a heading.\"},\"showLabel\":{\"type\":\"boolean\",\"description\":\"Whether a flex_grid shows its own control label. A layout-only flex_grid hides it by default.\"},\"columnSpan\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":24,\"description\":\"Grid columns occupied by this direct flex_grid child. Defaults to 1.\"},\"rowSpan\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":100,\"description\":\"Grid rows occupied by this direct flex_grid child. Defaults to 1.\"},\"properties\":{\"type\":\"array\"},\"children\":{\"type\":\"array\",\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/child\"}}},\"allOf\":[{\"if\":{\"properties\":{\"kind\":{\"const\":\"field\"}}},\"then\":{\"required\":[\"field\"],\"not\":{\"required\":[\"type\",\"buttonLabel\"]}}},{\"if\":{\"properties\":{\"kind\":{\"const\":\"control\"}}},\"then\":{\"required\":[\"type\"],\"not\":{\"required\":[\"field\",\"buttonLabel\"]}}},{\"if\":{\"properties\":{\"kind\":{\"const\":\"action_button\"}}},\"then\":{\"required\":[\"buttonLabel\"],\"not\":{\"required\":[\"field\",\"type\"]}}}]}}}";
export const nativeSublistConfigureCardChildrenParameters = [{ "Name": "children", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "replaceBody", "ClrType": "System.Nullable`1[System.Boolean]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureCardChildrenTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure_card_children";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureCardChildrenTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist Card Children"; }
    get Description() { return "Append approved field, display, layout, or action_button children to a dynamic Sublist card row, or replace the provisional row with one ordered composition. Creates list-body when missing, preserving the current display preference and sibling table/footer layouts. Configure the dynamic Sublist and its fields first. "; }
    get InputSchemaJson() { return nativeSublistConfigureCardChildrenInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureCardChildrenHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureCardChildrenParameters);
    }
}
export const nativeSublistConfigureCardGridLayoutInputSchemaJson = "{\n  \"type\":\"object\",\"additionalProperties\":false,\"required\":[\"heading\",\"items\"],\n  \"properties\":{\n    \"heading\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n    \"desktopColumns\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":6,\"default\":2,\"description\":\"Equal-width Grid columns on desktop and tablet.\"},\n    \"mobileColumns\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":6,\"default\":1,\"description\":\"Equal-width mobile Grid columns; use the user requested count.\"},\n    \"items\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":30,\"items\":{\"$ref\":\"#/$defs/item\"}}\n  },\n  \"$defs\":{\n    \"item\":{\n      \"type\":\"object\",\"additionalProperties\":false,\"required\":[\"kind\"],\n      \"properties\":{\n        \"kind\":{\"type\":\"string\",\"enum\":[\"field\",\"action_button\"]},\n        \"field\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128},\n        \"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n        \"buttonLabel\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n        \"align\":{\"type\":\"string\",\"enum\":[\"left\",\"center\",\"right\",\"justify\"]},\n        \"columnSpan\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":6},\n        \"rowSpan\":{\"type\":\"integer\",\"minimum\":1,\"maximum\":100}\n      },\n      \"allOf\":[\n        {\"if\":{\"properties\":{\"kind\":{\"const\":\"field\"}}},\"then\":{\"required\":[\"field\"],\"not\":{\"required\":[\"buttonLabel\",\"align\"]}}},\n        {\"if\":{\"properties\":{\"kind\":{\"const\":\"action_button\"}}},\"then\":{\"required\":[\"buttonLabel\"],\"not\":{\"required\":[\"field\",\"label\"]}}}\n      ]\n    }\n  }\n}";
export const nativeSublistConfigureCardGridLayoutParameters = [{ "Name": "heading", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "items", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "desktopColumns", "ClrType": "System.Nullable`1[System.Int32]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "mobileColumns", "ClrType": "System.Nullable`1[System.Int32]", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureCardGridLayoutTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure_card_grid_layout";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureCardGridLayoutTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist Card Grid"; }
    get Description() { return "Build one complete dynamic Sublist card row as a heading followed by a layout-only flex_grid. "; }
    get InputSchemaJson() { return nativeSublistConfigureCardGridLayoutInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["heading"]); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureCardGridLayoutHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureCardGridLayoutParameters);
    }
}
