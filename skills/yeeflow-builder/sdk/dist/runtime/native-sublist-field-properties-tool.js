import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../core/index.js';
import { applyNativeControlToolOverrides } from '../core/index.js';
import { visitNativeControlToolTree } from '../core/index.js';
import { NativeSublistFieldPropertiesSupport } from '../core/index.js';
import { readRequiredNativeSublistNodeString as readNode, throwNativeSublistArgument as argument } from '../core/index.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { getNativeSublistDefinition, isNativeSublistException } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
/** Complete original Handler(AIToolFactoryContext context); accesses retain the whole factory binding. */
export class NativeSublistSetFieldPropertiesHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    *Objects(nodes) { for (const node of nodes)
        if (node instanceof Obj)
            yield node; }
    async ExecuteAsync(field, properties, ct) {
        const b = this.Context, sublist = getNativeSublistDefinition(b.AgentContext.Current, b.Support), listFields = sublist.get('attrs')?.get('list-fields')?.asArray();
        const descriptor = listFields === undefined ? null : b.Primitives.SingleOrDefault(this.Objects(listFields), item => text(item.get('id')) === field), editor = descriptor?.get('control');
        if (!(editor instanceof Obj))
            return Result.Reject('sublist_field_not_found', `Sublist field '${field ?? ''}' does not exist. Configure its confirmed listref identity first.`);
        if (properties.valueKind !== 'Array' || properties.getArrayLength() === 0)
            return Result.Reject('sublist_field_properties_required', 'properties must be a non-empty array.');
        const type = readNode(editor, 'type'), contract = await b.Support.LoadControlToolContractAsync(type, ct, true), configurations = await b.Support.LoadControlConfigurationsAsync(type, ct);
        const isEditable = (path) => b.FieldConfiguration.IsStaticPath(path, configurations), paths = [];
        for (const item of properties.enumerateArray())
            paths.push(item.getProperty('path').getString() ?? '');
        const unsupported = paths.filter(path => !isEditable(path) || !contract.Properties.has(path));
        if (unsupported.length > 0) {
            const keys = (function* () { for (const path of contract.Properties.keys())
                if (isEditable(path))
                    yield path; })();
            return Result.Reject('sublist_field_property_unsupported', 'Use documented static properties, including /value, /readonly and /displayLabel. Names belong to sublist_configure; formulas, validation and events require their dedicated tools.', { unsupportedPaths: unsupported, supportedPaths: [...b.Primitives.OrderCurrentCultureStrings(keys)] });
        }
        const apply = (control) => applyNativeControlToolOverrides(control, properties, contract, false, true, b.Support.Bindings.CurrentCulture, b.Support.Bindings.Normalization, b.HashContext);
        try {
            apply(editor);
            NativeSublistFieldPropertiesSupport.ValidateLookupMappings(sublist, editor);
            b.FieldConfiguration.ValidateRange(editor);
            const issues = [];
            await new NativeWorkflowFormDefinitionValidator(b.ResourceCatalog, b.FormValidatorBindings).ValidateControlAsync(editor, type, '$', issues, ct);
            if (issues.length > 0)
                return Result.Reject('sublist_field_validation_failed', 'Field properties failed Schema validation.', { issues });
            visitNativeControlToolTree(sublist, 0, child => {
                if (text(child.get('binding')) === field && child.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true && text(child.get('attrs')?.get('list_control_id')) === text(sublist.get('id'))) {
                    if (text(child.get('type')) !== type)
                        argument('A layout copy has a different editor type. Rebuild the layout before configuring field properties.');
                    const displayLabel = child.get('displayLabel')?.deepClone() ?? null;
                    apply(child);
                    if (NativeSublistFieldPropertiesSupport.IsTableCopy(sublist, child))
                        child.set('displayLabel', displayLabel);
                    b.FieldConfiguration.ValidateRange(child);
                }
            });
            const copies = [];
            b.FieldConfiguration.ApplyToCopies(sublist, field, copy => copies.push(copy));
            for (const copy of copies)
                await new NativeWorkflowFormDefinitionValidator(b.ResourceCatalog, b.FormValidatorBindings).ValidateControlAsync(copy, type, '$/children', issues, ct);
            if (issues.length > 0)
                return Result.Reject('sublist_field_validation_failed', 'Layout copies failed Schema validation.', { issues });
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', b.Primitives))
                throw error;
            return Result.Reject('sublist_field_properties_invalid', error.message);
        }
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(sublist), ct);
        return new Result({ configured: true, field, paths });
    }
}
export const nativeSublistSetFieldPropertiesInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"field\",\"properties\"],\"properties\":{\n  \"field\":{\"type\":\"string\",\"minLength\":1},\n  \"properties\":{\"type\":\"array\",\"minItems\":1,\"items\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"path\",\"value\"],\"properties\":{\"path\":{\"type\":\"string\",\"minLength\":1},\"value\":{}}}}\n}}";
export const nativeSublistSetFieldPropertiesParameters = [{ "Name": "field", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "properties", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistSetFieldPropertiesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_set_field_properties";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistSetFieldPropertiesTool.ToolName; }
    get EventDisplayName() { return "Set Sublist Field Properties"; }
    get Description() { return "Set documented non-structural properties on an existing Sublist field editor and every layout copy. "; }
    get InputSchemaJson() { return nativeSublistSetFieldPropertiesInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["field"]); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistSetFieldPropertiesHandler(execution);
        const execute = (...args) => handler.ExecuteAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistSetFieldPropertiesParameters);
    }
}
