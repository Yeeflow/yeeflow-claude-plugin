import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes } from '../core/index.js';
import { nativeListEnumerable } from '../core/index.js';
import { requireNativeSublistObject as requireObject } from '../core/index.js';
import { readRequiredNativeSublistNodeString as readNode, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from '../core/index.js';
import { visitNativeControlToolTree } from '../core/index.js';
import { NativeSublistFieldPropertiesSupport } from '../core/index.js';
import { NativeSublistValidationSupport } from '../core/index.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { getNativeSublistDefinition, createNativeSublistCapturedSupport, isNativeSublistException } from './native-sublist-tool-bindings.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeSublistValidateHandler {
    AgentContext;
    ResourceCatalog;
    Bindings;
    support;
    constructor(AgentContext, ResourceCatalog, Bindings) {
        this.AgentContext = AgentContext;
        this.ResourceCatalog = ResourceCatalog;
        this.Bindings = Bindings;
        this.support = createNativeSublistCapturedSupport(ResourceCatalog, Bindings);
    }
    async ValidateAsync(mode = null, ct) {
        try {
            return await this.ValidateCoreAsync(mode, ct);
        }
        catch (error) {
            if (!isNativeSublistException(error, 'ArgumentException', this.Bindings.Primitives) && !isNativeSublistException(error, 'InvalidDataException', this.Bindings.Primitives))
                throw error;
            return Result.Reject('sublist_validation_failed', error.message);
        }
    }
    *Objects(nodes) { for (const node of nodes)
        if (node instanceof Obj)
            yield node; }
    async ValidateCoreAsync(mode, ct) {
        const isFinal = mode !== 'draft';
        if (mode !== null && mode !== 'draft' && mode !== 'final')
            argument("mode must be 'draft' or 'final'.", 'mode');
        const b = this.Bindings, sublist = getNativeSublistDefinition(this.AgentContext.Current, this.support), operationColumnIds = new Set(nativeListEnumerable(this.AgentContext.GetRequired(b.ContextType).State.OperationColumnIds));
        const binding = readNode(sublist, 'binding'), sublistId = readNode(sublist, 'id'), attrs = requireObject(sublist, 'attrs'), fields = attrs.get('list-fields')?.asArray() ?? invalid('Sublist attrs.list-fields is required.'), variables = attrs.get('list-variables')?.asArray() ?? invalid('Sublist attrs.list-variables is required.'), controlIds = new Set();
        for (const field of this.Objects(fields)) {
            const editorId = text(field.get('control')?.get('id'));
            if (editorId !== null) {
                if (controlIds.has(editorId))
                    invalid(`Sublist editor contains duplicate id '${editorId}'.`);
                controlIds.add(editorId);
            }
        }
        visitNativeControlToolTree(sublist, 0, control => { const id = readNode(control, 'id'); if (controlIds.has(id))
            invalid(`Sublist control contains duplicate id '${id}'.`); controlIds.add(id); });
        if (fields.count === 0 || variables.count === 0 || fields.count !== variables.count)
            invalid('Sublist list-fields and list-variables must be non-empty and have equal length.');
        const ids = new Set(), fieldTypes = new Map(), propertyIssues = [], validator = new NativeWorkflowFormDefinitionValidator(this.ResourceCatalog, b.FormValidatorBindings);
        for (const field of this.Objects(fields)) {
            const id = readNode(field, 'id');
            if (ids.has(id))
                invalid(`Sublist field '${id}' is duplicated.`);
            ids.add(id);
            fieldTypes.set(id, readNode(field, 'type'));
            const control = field.get('control')?.asObject() ?? invalid(`Sublist field '${id}' must contain a control.`);
            if (control.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) !== true || text(control.get('binding')) !== id || text(control.get('attrs')?.get('list_field_binding')) !== binding || text(control.get('attrs')?.get('list_control_id')) !== sublistId)
                invalid(`Sublist field '${id}' has inconsistent editor binding metadata.`);
            NativeSublistFieldPropertiesSupport.ValidateLookupMappings(sublist, control);
            b.FieldConfiguration.ValidateRange(control);
            const variable = b.Primitives.SingleOrDefault(this.Objects(variables), item => text(item.get('id')) === id);
            if (variable === null || ['name', 'type', 'editable', 'idx'].some(key => !Node.deepEquals(field.get(key), variable.get(key))))
                invalid(`Sublist field '${id}' has inconsistent list-variable metadata.`);
            const copies = [];
            b.FieldConfiguration.ApplyToCopies(sublist, id, copy => copies.push(copy));
            if (copies.some(copy => text(copy.get('type')) !== text(control.get('type')) || text(copy.get('attrs')?.get('list_field_binding')) !== binding))
                invalid(`Sublist field '${id}' has an inconsistent layout editor.`);
            await validator.ValidateControlAsync(control, readNode(control, 'type'), `$/attrs/list-fields/${b.Primitives.FormatCurrentCultureInt32(fields.indexOf(field))}/control`, propertyIssues, ct);
            if (text(control.get('type')) === 'calculated') {
                const calculated = control.get('attrs')?.get('calculated');
                if (!(calculated instanceof Arr) || calculated.count === 0)
                    invalid(`Calculated Sublist field '${id}' requires a non-empty attrs.calculated formula.`);
            }
        }
        if (propertyIssues.length > 0)
            return Result.Reject('sublist_field_validation_failed', 'Embedded field editors failed Schema validation.', { issues: propertyIssues });
        const validation = new NativeSublistValidationSupport(b.Primitives);
        validation.ValidateAggregates(attrs, fieldTypes);
        await validator.ValidateControlAsync(sublist, 'list', '$', propertyIssues, ct);
        if (propertyIssues.length > 0)
            return Result.Reject('sublist_validation_failed', 'Sublist root failed Schema validation.', { issues: propertyIssues });
        if (text(attrs.get('list-pattern')) === 'dynamic') {
            const children = sublist.get('children')?.asArray() ?? invalid('Dynamic Sublist must contain layout children.');
            let listColumns = null;
            for (const node of this.Objects(children)) {
                if (!['list-body', 'list-columns', 'list-footer'].includes(text(node.get('type')) ?? ''))
                    invalid('Dynamic Sublist children must be list-body, list-columns, or list-footer nodes.');
                if (text(node.get('type')) === 'list-columns') {
                    const columnChildren = node.get('children')?.asArray();
                    if (columnChildren !== undefined)
                        for (const child of columnChildren)
                            if (text(child?.get('type')) !== 'list-column')
                                invalid('Dynamic Sublist list-columns may contain only list-column nodes.');
                    listColumns = node;
                }
                validation.ValidateDynamicChildren(node);
            }
            const preference = text(attrs.get('list-display-preference'));
            if ((preference === 'list' || preference === 'default') && listColumns === null)
                invalid('Dynamic Sublist list/default layout requires list-columns configured by sublist_configure_table_columns.');
            if (listColumns !== null)
                validation.ValidateTableColumns(listColumns, ids, binding, sublistId, operationColumnIds, isFinal);
            if (preference === 'card' || preference === 'default') {
                let found = false;
                for (const node of this.Objects(children))
                    if (text(node.get('type')) === 'list-body') {
                        const content = node.get('children');
                        if (content instanceof Arr && content.count > 0) {
                            found = true;
                            break;
                        }
                    }
                if (!found)
                    invalid('Dynamic Sublist card/default layout requires a non-empty list-body.');
            }
        }
        else {
            const children = sublist.get('children')?.asArray();
            if (children !== undefined)
                for (const node of this.Objects(children))
                    if (['list-body', 'list-columns', 'list-footer'].includes(text(node.get('type')) ?? ''))
                        invalid('Standard Sublist cannot contain dynamic list-body, list-columns, or list-footer nodes.');
        }
        for (const action of attrs.get('actions')?.asArray() ?? [])
            if (action instanceof Obj && text(action.get('type')) !== 'list')
                invalid("A Sublist-owned Action must use type 'list'.");
        return new Result({ valid: true, mode: isFinal ? 'final' : 'draft', fieldCount: fields.count });
    }
}
export const nativeSublistValidateInputSchemaJson = "{\n  \"type\":\"object\", \"additionalProperties\":false,\n  \"properties\":{\"mode\":{\"type\":\"string\",\"enum\":[\"draft\",\"final\"],\"default\":\"final\"}}\n}";
export const nativeSublistValidateParameters = [{ "Name": "mode", "ClrType": "System.String", "Description": null, "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeSublistValidateTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "sublist_validate";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeSublistValidateTool.ToolName; }
    get EventDisplayName() { return "Validate Sublist"; }
    get Description() { return ""; }
    get InputSchemaJson() { return nativeSublistValidateInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    get AgentContextType() { return this.bindings.SublistContextType; }
    CreateHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context), handler = new NativeSublistValidateHandler(execution.AgentContext, execution.ResourceCatalog, execution);
        const execute = (...args) => handler.ValidateAsync(...args);
        return this.bindings.BindHandler(execute, nativeSublistValidateParameters);
    }
}
