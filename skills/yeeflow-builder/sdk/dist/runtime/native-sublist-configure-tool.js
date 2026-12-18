import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, NativeJsonDomNode as Node, nativeJsonDomTypes } from '../core/index.js';
import { nativeListObject as n } from '../core/index.js';
import { requireNativeSublistObject as requireObject } from '../core/index.js';
import { NativeControlOperationKind } from '../core/index.js';
import { applyNativeControlToolPresentationDefaults } from '../core/index.js';
import { NativeSublistFieldReference, nativeSublistSupportedFieldTypes, getNativeSublistFieldDescriptorError, readNativeSublistString as readString, readNativeSublistEnum as readEnum, readRequiredNativeSublistString as readRequiredString, readRequiredNativeSublistNodeString as readNode, resolveNativeSublistFieldControlType as resolveType, nativeSublistDeviceValue as deviceValue, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from '../core/index.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { createNativeSublistCapturedSupport, getNativeSublistDefinition } from './native-sublist-tool-bindings.js';
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
/** Entire original SublistConfigureTool.Handler. */
export class NativeSublistConfigureHandler {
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
    async ConfigureAsync(configuration = null, cancellationToken) {
        if (configuration === null || configuration.valueKind !== 'Object')
            return Result.Reject('sublist_configuration_required', 'sublist_configure requires { configuration: { binding, fields, ... } }.');
        const value = configuration, descriptors = value.tryGetProperty('fields');
        if (descriptors !== undefined) {
            const error = getNativeSublistFieldDescriptorError(descriptors, number => this.Bindings.Primitives.FormatCurrentCultureInt32(number));
            if (error !== null)
                return Result.Reject('sublist_field_descriptor_invalid', error);
        }
        const sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support), attrs = requireObject(sublist, 'attrs'), operation = this.support.ReadOperation(this.AgentContext.Current);
        if (operation.Kind === NativeControlOperationKind.Create && (value.tryGetProperty('binding') === undefined || value.tryGetProperty('fields') === undefined))
            argument('Creating a Sublist requires binding and fields.', 'configuration');
        const label = value.tryGetProperty('label');
        if (label !== undefined)
            sublist.set('label', str(readString(label, 'label')));
        const binding = value.tryGetProperty('binding');
        if (binding !== undefined)
            sublist.set('binding', str(readString(binding, 'binding')));
        const listBinding = text(sublist.get('binding')) ?? invalid('Sublist binding is required before fields can be configured.');
        const displayLabel = value.tryGetProperty('displayLabel');
        if (displayLabel !== undefined)
            sublist.set('displayLabel', deviceValue(displayLabel.getBoolean()));
        const readonly = value.tryGetProperty('readonly');
        if (readonly !== undefined)
            sublist.set('readonly', Val.create(readonly.getBoolean(), nativeJsonDomTypes.boolean));
        const pattern = value.tryGetProperty('listPattern');
        if (pattern !== undefined)
            attrs.set('list-pattern', str(readEnum(pattern, 'listPattern', ['standard', 'dynamic'])));
        const effectivePattern = text(attrs.get('list-pattern')), preference = value.tryGetProperty('displayPreference');
        if (preference !== undefined) {
            const display = readEnum(preference, 'displayPreference', ['-1', 'default', 'list', 'card', 'dynamic']);
            if (effectivePattern === 'dynamic' && (display === '-1' || display === 'dynamic'))
                argument('Dynamic Sublist supports displayPreference default, list, or card.');
            attrs.set('list-display-preference', str(display));
        }
        const switchLayout = value.tryGetProperty('switchLayout');
        if (switchLayout !== undefined)
            attrs.set('switchlayout', Val.create(switchLayout.getBoolean(), nativeJsonDomTypes.boolean));
        const allowAdd = value.tryGetProperty('allowAdd');
        if (allowAdd !== undefined)
            attrs.set('list_row_disable_add', Val.create(!allowAdd.getBoolean(), nativeJsonDomTypes.boolean));
        const addText = value.tryGetProperty('addButtonText');
        if (addText !== undefined) {
            const buttonText = new Obj(undefined, undefined, this.Bindings.HashContext);
            buttonText.set('value', str(readString(addText, 'addButtonText')));
            buttonText.set('variable', null);
            attrs.set('list_add_btn_text', buttonText);
        }
        const allowRemove = value.tryGetProperty('allowRemove');
        if (allowRemove !== undefined)
            attrs.set('list_row_disable_remove', Val.create(!allowRemove.getBoolean(), nativeJsonDomTypes.boolean));
        let fields = [];
        const requested = value.tryGetProperty('fields');
        if (requested !== undefined)
            fields = await this.ConfigureFieldsAsync(sublist, attrs, listBinding, requested, cancellationToken);
        for (const descriptor of attrs.get('list-fields')?.asArray() ?? [])
            if (descriptor instanceof Obj) {
                const fieldId = readNode(descriptor, 'id'), editorAttrs = requireObject(n(descriptor.get('control')).asObject(), 'attrs');
                editorAttrs.set('list_field', Val.create(true, nativeJsonDomTypes.boolean));
                editorAttrs.set('list_field_binding', str(listBinding));
                editorAttrs.set('list_control_id', str(readNode(sublist, 'id')));
                this.Bindings.FieldConfiguration.ApplyToCopies(sublist, fieldId, copy => requireObject(copy, 'attrs').set('list_field_binding', str(listBinding)));
            }
        await this.AgentContext.SetDefinitionAsync(this.Bindings.SerializeDefaultNodeToElement(sublist), cancellationToken);
        return new Result({ configured: true, binding: listBinding, listPattern: text(attrs.get('list-pattern')) ?? 'standard', fields });
    }
    async ConfigureFieldsAsync(sublist, attrs, listBinding, requested, ct) {
        if (requested.valueKind !== 'Array' || requested.getArrayLength() === 0)
            argument('fields must be a non-empty array.', 'requested');
        const sublistId = readNode(sublist, 'id'), previous = attrs.get('list-fields')?.asArray(), existing = this.Bindings.Primitives.CreateOrdinalDictionary();
        if (previous !== undefined)
            for (const item of previous)
                if (item instanceof Obj)
                    existing.Add(readNode(item, 'id'), item);
        const fieldIds = new Set(), previousClones = [];
        for (const item of existing.Values)
            previousClones.push(item.deepClone());
        const listFields = new Arr(previousClones), listVariables = new Arr(), result = [];
        for (const field of requested.enumerateArray()) {
            if (field.valueKind !== 'Object')
                argument('Each field must be an object.');
            const id = readRequiredString(field, 'id');
            if (fieldIds.has(id))
                argument(`Sublist field '${id}' was supplied more than once.`);
            fieldIds.add(id);
            const name = readRequiredString(field, 'name'), type = readEnum(field.getProperty('type'), 'field.type', nativeSublistSupportedFieldTypes), editableValue = field.tryGetProperty('editable');
            let editable = editableValue === undefined || editableValue.getBoolean();
            const existingField = existing.TryGetValue(id).value, candidate = existingField?.get('control'), existingControl = candidate instanceof Obj ? candidate : null;
            const controlType = field.tryGetProperty('controlType') === undefined && text(existingField?.get('type')) === type ? text(existingControl?.get('type')) ?? resolveType(type, field) : resolveType(type, field);
            const control = text(existingField?.get('type')) === type && text(existingControl?.get('type')) === controlType ? n(existingControl).deepClone().asObject() : await this.CreateFieldControlAsync(n(controlType), id, name, listBinding, sublistId, ct);
            const existingId = existingControl?.get('id');
            if (existingId != null)
                control.set('id', existingId.deepClone());
            control.set('label', str(name));
            const controlAttrs = requireObject(control, 'attrs');
            controlAttrs.set('list_field', Val.create(true, nativeJsonDomTypes.boolean));
            controlAttrs.set('list_field_binding', str(listBinding));
            controlAttrs.set('list_control_id', str(sublistId));
            const oldEditable = field.tryGetProperty('editable') === undefined ? existingField?.get('editable') : null;
            if (oldEditable instanceof Val)
                editable = oldEditable.getValue(nativeJsonDomTypes.boolean);
            const metadata = existingField?.deepClone().asObject() ?? new Obj(undefined, undefined, this.Bindings.HashContext);
            metadata.remove('control');
            if (metadata.get('idx') === null)
                metadata.set('idx', str(this.Bindings.Primitives.NextGuid()));
            metadata.set('id', str(id));
            metadata.set('name', str(name));
            metadata.set('type', str(type));
            metadata.set('editable', Val.create(editable, nativeJsonDomTypes.boolean));
            const listField = metadata.deepClone().asObject();
            listField.set('control', control);
            let existingIndex = -1;
            let index = 0;
            for (const item of listFields) {
                if (text(item?.get('id')) === id) {
                    existingIndex = index;
                    break;
                }
                index = (index + 1) | 0;
            }
            if (existingIndex < 0)
                listFields.add(listField);
            else
                listFields.setAt(existingIndex, listField);
            this.Bindings.FieldConfiguration.SyncEditor(sublist, id, control, existingControl);
            result.push(new NativeSublistFieldReference(id, name, type, n(control.get('id')).getValue(nativeJsonDomTypes.string), n(control.get('type')).getValue(nativeJsonDomTypes.string)));
        }
        for (const item of listFields)
            if (item instanceof Obj) {
                const metadata = item.deepClone().asObject();
                metadata.remove('control');
                listVariables.add(metadata);
            }
        attrs.set('list-fields', listFields);
        attrs.set('list-variables', listVariables);
        return result;
    }
    async CreateFieldControlAsync(controlType, fieldId, name, listBinding, sublistId, ct) {
        const control = await this.support.LoadDefaultControlSampleAsync(controlType, ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(control);
        control.set('label', str(name));
        control.set('binding', str(fieldId));
        const attrs = requireObject(control, 'attrs');
        attrs.set('list_field', Val.create(true, nativeJsonDomTypes.boolean));
        attrs.set('list_field_binding', str(listBinding));
        attrs.set('list_control_id', str(sublistId));
        applyNativeControlToolPresentationDefaults(control);
        return control;
    }
}
export const nativeSublistConfigureInputSchemaJson = "{\n  \"type\":\"object\", \"additionalProperties\":false, \"required\":[\"configuration\"],\n  \"properties\": {\n    \"configuration\": {\n      \"type\":\"object\", \"additionalProperties\":false, \"minProperties\":1,\n      \"properties\": {\n        \"label\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n        \"binding\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128},\n        \"displayLabel\":{\"type\":\"boolean\"},\n        \"readonly\":{\"type\":\"boolean\"},\n        \"listPattern\":{\"type\":\"string\",\"enum\":[\"standard\",\"dynamic\"]},\n        \"displayPreference\":{\"type\":\"string\",\"enum\":[\"-1\",\"default\",\"list\",\"card\",\"dynamic\"]},\n        \"switchLayout\":{\"type\":\"boolean\"},\n        \"allowAdd\":{\"type\":\"boolean\"},\n        \"addButtonText\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n        \"allowRemove\":{\"type\":\"boolean\"},\n        \"fields\":{\"type\":\"array\",\"minItems\":1,\"maxItems\":50,\"items\":{\"$ref\":\"#/properties/configuration/$defs/field\"}}\n      },\n      \"allOf\":[{\n        \"if\":{\"properties\":{\"listPattern\":{\"const\":\"dynamic\"}},\"required\":[\"listPattern\"]},\n        \"then\":{\"properties\":{\"displayPreference\":{\"enum\":[\"default\",\"list\",\"card\"]}}}\n      }],\n      \"$defs\": {\n        \"field\": {\n          \"type\":\"object\", \"additionalProperties\":false,\n          \"required\":[\"id\",\"name\",\"type\"],\n          \"properties\": {\n            \"id\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":128},\n            \"name\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":200},\n            \"type\":{\"type\":\"string\",\"enum\":[\"text\",\"number\",\"boolean\",\"date\",\"metadata\",\"mutiple-metadata\",\"user\",\"costcenter\",\"groupselect\",\"location\",\"file\",\"lookup\",\"img\",\"signature\",\"vacation\"]},\n            \"controlType\":{\"type\":\"string\",\"enum\":[\"input\",\"textarea\",\"richtext\",\"radio\",\"checkbox\",\"hyperlink\",\"rate\",\"calculated\",\"input_number\",\"percent\",\"currency\",\"switch\",\"datepicker\",\"time\",\"metadata\",\"mutiple-metadata\",\"identity-picker\",\"cost-center-picker\",\"organization-picker\",\"location-picker\",\"file-upload\",\"lookup\",\"icon-upload\",\"signer\",\"vacation\"]},\n            \"editable\":{\"type\":\"boolean\",\"description\":\"Field metadata. Preserve independently; do not use for editor readonly or visibility. Set /readonly through sublist_set_field_properties for read-only/editable input requests.\"}\n          }\n        }\n      }\n    }\n  }\n}";
export const nativeSublistConfigureParameters = [{ "Name": "configuration", "ClrType": "System.Nullable`1[System.Text.Json.JsonElement]", "Description": "Sublist settings and exact field metadata.", "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistConfigureTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_configure";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistConfigureTool.ToolName; }
    get EventDisplayName() { return "Configure Sublist"; }
    get Description() { return "Configure one Sublist's list-variable binding, fields, standard editing options, and view preference. It deterministically builds list-variables, list-fields, and their embedded editor controls from approved Samples."; }
    get InputSchemaJson() { return nativeSublistConfigureInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["configuration.label"]); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistConfigureHandler(execution.ResourceCatalog, execution.AgentContext, execution);
        const execute = (...args) => handler.ConfigureAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistConfigureParameters);
    }
}
