import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeControlOperationKind, validateNativeControlToolExistingRoot, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeGanttSupport } from './native-specialized-control-support.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const literal = (text) => Val.create(text, nativeJsonDomTypes.string);
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Every original Gantt Tool handler and private ConfigureMapping/Copy member. */
export class NativeGanttControlToolHandlers {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    Object() { return new Obj(undefined, undefined, this.Context.HashContext); }
    async Initialize(cancellationToken) {
        const b = this.Context, operation = b.Support.ReadOperation(b.AgentContext.Current);
        if (operation.ControlType !== 'gantt')
            invalid('Gantt Agent requires a gantt root.');
        if (operation.Kind === NativeControlOperationKind.Update) {
            const state = b.StateFromObject(b.AgentContext.Current.StateObject), existing = state?.Definition;
            if (existing instanceof NativeJsonElement) {
                const current = n(Node.parse(existing.getRawText(), undefined, {}, b.HashContext)).asObject();
                return new Result({ initialized: true, alreadyInitialized: true, schemaPath: 'schemas/control/gantt/schema.json', id: current.get('id'),
                    source: b.Gantt.Intent(b.AgentContext.Current).get('dataSource'), fields: b.Gantt.Intent(b.AgentContext.Current).get('fields') });
            }
        }
        let root;
        if (operation.Kind === NativeControlOperationKind.Create) {
            root = this.Object();
            root.set('id', literal(b.NextGuid()));
            root.set('type', literal('gantt'));
            root.set('label', literal('Gantt'));
            const attrs = this.Object(), data = this.Object(), gantt = this.Object();
            gantt.set('fields', this.Object());
            gantt.set('atts', this.Object());
            data.set('gantt', gantt);
            attrs.set('data', data);
            root.set('attrs', attrs);
        }
        else
            root = n(operation.ExistingControl).deepClone().asObject();
        if (operation.Kind !== NativeControlOperationKind.Create)
            validateNativeControlToolExistingRoot(root, operation);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ initialized: true, schemaPath: 'schemas/control/gantt/schema.json', id: root.get('id'),
            source: b.Gantt.Intent(b.AgentContext.Current).get('dataSource'), fields: b.Gantt.Intent(b.AgentContext.Current).get('fields') });
    }
    async Configure(configuration, cancellationToken) {
        const b = this.Context, input = n(Node.parse(configuration.getRawText(), undefined, {}, b.HashContext)).asObject();
        if (input.containsKey('sort'))
            return Result.Reject('control_default_sort_parent_owned', 'Default record sorting must be configured by the parent control task after the Gantt Artifact returns.');
        const root = b.Gantt.Root(b.AgentContext.Current), attrs = b.Gantt.Obj(root, 'attrs'), data = b.Gantt.Obj(attrs, 'data'), gantt = b.Gantt.Obj(data, 'gantt');
        const fields = b.Gantt.Obj(gantt, 'fields'), settings = b.Gantt.Obj(gantt, 'atts');
        if (input.get('bindSource')?.getValue(nativeJsonDomTypes.boolean) === true || data.get('list') === null)
            data.set('list', b.Gantt.Source(b.AgentContext.Current).deepClone());
        const label = input.get('label');
        if (label !== null)
            root.set('label', label.deepClone());
        this.ConfigureMapping(fields, input, 'textField', 'text', 'input', false, null);
        this.ConfigureMapping(fields, input, 'startDateField', 'start_date', 'datepicker', false, null);
        this.ConfigureMapping(fields, input, 'endDateField', 'end_date', 'datepicker', false, null);
        this.ConfigureMapping(fields, input, 'progressField', 'progress', 'percent', false, null);
        this.ConfigureMapping(fields, input, 'dependencyField', 'dependency', 'lookup', true, true);
        this.ConfigureMapping(fields, input, 'parentField', 'parent', 'lookup', true, false);
        this.Copy(input, 'allowOrder', fields, 'order');
        this.Copy(input, 'allowAdd', settings, 'allowadd');
        this.Copy(input, 'linkLayout', settings, 'linkLayout');
        const customUrl = input.tryGetPropertyValue('linkCustomUrl');
        if (customUrl.found)
            b.Gantt.Obj(settings, 'linkcusurl').set('value', customUrl.value?.deepClone() ?? null);
        const newWindow = input.tryGetPropertyValue('linkOpenInNewWindow');
        if (newWindow.found)
            b.Gantt.Obj(settings, 'linkcusurl').set('opentype', newWindow.value?.deepClone() ?? null);
        this.Copy(input, 'linkPopup', settings, 'linkPopup');
        this.Copy(input, 'modalSize', settings, 'modalsize');
        const width = input.tryGetPropertyValue('modalWidth');
        if (width.found)
            b.Gantt.Obj(settings, 'cusize').set('w', width.value?.deepClone() ?? null);
        const widthUnit = input.tryGetPropertyValue('modalWidthUnit');
        if (widthUnit.found)
            b.Gantt.Obj(settings, 'cusize').set('wu', widthUnit.value?.deepClone() ?? null);
        for (const [from, to] of [['scale', 'scale'], ['readOnly', 'readonly'], ['criticalPath', 'criticalpath'], ['autoScheduling', 'auto_scheduling'], ['milestone', 'milestone'], ['toolbar', 'toolbar'], ['skin', 'skins'], ['height', 'hight'], ['heightUnit', 'hightu']])
            this.Copy(input, from, settings, to);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ configured: true, id: root.get('id'), mappedRoles: [...fields].map(([key]) => key) });
    }
    ConfigureMapping(mappings, input, inputName, role, requiredType, lookup, multiple) {
        const requested = input.get(inputName);
        if (requested === null)
            return;
        const field = this.Context.Gantt.FieldContext(this.Context.AgentContext.Current, requested.getValue(nativeJsonDomTypes.string));
        if (field.Type !== requiredType || lookup && field.Multiple !== null && field.Multiple !== multiple)
            invalid(`Gantt ${role} requires a ${multiple === true ? 'multiple ' : multiple === false ? 'single ' : ''}${requiredType} field.`);
        const mapping = this.Object();
        mapping.set('DisplayName', literal(field.Label));
        mapping.set('FieldName', literal(field.Id));
        mapping.set('gantt', literal(role));
        mappings.set(role, mapping);
        if (field.FieldId !== null)
            n(mappings.get(role)).set('FieldID', literal(field.FieldId));
    }
    Copy(source, from, destination, to) { const value = source.tryGetPropertyValue(from); if (value.found)
        destination.set(to, value.value?.deepClone() ?? null); }
    async SetNewTaskDefaults(field, input, cancellationToken) {
        const b = this.Context;
        b.Gantt.FieldContext(b.AgentContext.Current, field);
        let token;
        if (input.valueKind === 'String') {
            token = this.Object();
            token.set('type', literal('str'));
            token.set('value', literal(input.getString()));
        }
        else if (input.valueKind === 'Number') {
            token = this.Object();
            token.set('type', literal('num'));
            token.set('value', Node.parse(input.getRawText(), undefined, {}, b.HashContext));
        }
        else if (input.valueKind === 'True' || input.valueKind === 'False') {
            token = this.Object();
            token.set('type', literal('bool'));
            token.set('value', Val.create(input.getBoolean(), nativeJsonDomTypes.boolean));
        }
        else
            argument('Gantt defaults must be string, number, or boolean literals.');
        const root = b.Gantt.Root(b.AgentContext.Current), settings = b.Gantt.Obj(b.Gantt.Obj(b.Gantt.Obj(b.Gantt.Obj(root, 'attrs'), 'data'), 'gantt'), 'atts');
        const existing = settings.get('passvalues'), defaults = existing instanceof Arr ? existing : new Arr();
        let entry = b.SingleOrDefault(where(defaults, item => item instanceof Obj), item => text(item.get('Name')) === field);
        if (entry === null) {
            entry = this.Object();
            entry.set('Name', literal(field));
            defaults.add(entry);
        }
        entry.set('Value', new Arr([token]));
        if (defaults.parent === null)
            settings.set('passvalues', defaults);
        await b.AgentContext.SetDefinitionAsync(b.SerializeDefaultNodeToElement(root), cancellationToken);
        return new Result({ configured: true, field });
    }
    async ApplyFormula(path, formulaArtifactRunId, cancellationToken) {
        const customLinkPath = '/attrs/data/gantt/atts/linkcusurl/variable';
        if (path !== customLinkPath)
            argument(`Gantt Formula path must be '${customLinkPath}'.`);
        const b = this.Context, current = b.AgentContext.GetRequired(b.ContextType), pending = b.ClonePendingFormulaArtifacts(n(current.State).PendingFormulaArtifacts);
        const removed = b.RemovePendingFormulaArtifact(pending, formulaArtifactRunId);
        if (!removed.Removed)
            argument('Formula artifact must be pending and can only be consumed once.');
        const root = b.Gantt.Root(current), target = b.Gantt.Obj(b.Gantt.Obj(b.Gantt.Obj(b.Gantt.Obj(b.Gantt.Obj(root, 'attrs'), 'data'), 'gantt'), 'atts'), 'linkcusurl');
        target.set('variable', Node.parse(n(removed.Value).Expression.getRawText(), undefined, {}, b.HashContext));
        await b.AgentContext.UpdateStateAsync(b.ContextType, value => b.WithGanttState(value.State, () => ({
            Definition: b.SerializeDefaultNodeToElement(root), PendingFormulaArtifacts: pending,
        })), cancellationToken);
        return new Result({ applied: true, path });
    }
}
export const nativeGanttInitializeParameters = [{ "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeGanttInitializeTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "gantt_initialize"; }
    get EventDisplayName() { return "Initialize Gantt"; }
    get Description() { return "Initialize a clean Gantt root on create, or load the trusted existing Gantt on update. Returns authoritative source and fields."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeGanttControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.Initialize(...args);
        return this.bindings.BindHandler('Initialize', execute, nativeGanttInitializeParameters);
    }
}
export const nativeGanttConfigureParameters = [{ "Name": "configuration", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeGanttConfigureInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"configuration\"],\"properties\":{\"configuration\":{\"type\":\"object\",\"additionalProperties\":false,\"properties\":{\n  \"label\":{\"type\":\"string\"},\"bindSource\":{\"type\":\"boolean\"},\n  \"textField\":{\"type\":\"string\"},\"startDateField\":{\"type\":\"string\"},\"endDateField\":{\"type\":\"string\"},\"progressField\":{\"type\":\"string\"},\"dependencyField\":{\"type\":\"string\"},\"parentField\":{\"type\":\"string\"},\"allowOrder\":{\"type\":\"boolean\"},\n  \"allowAdd\":{\"type\":\"boolean\"},\"linkLayout\":{\"type\":\"string\"},\"linkCustomUrl\":{\"type\":\"string\"},\"linkOpenInNewWindow\":{\"type\":\"boolean\"},\"linkPopup\":{\"type\":\"string\",\"enum\":[\"modal\",\"slide\",\"new\",\"target\"]},\"modalSize\":{\"type\":\"string\",\"enum\":[\"-1\",\"0\",\"1\",\"2\",\"3\",\"9\"]},\"modalWidth\":{\"type\":\"number\"},\"modalWidthUnit\":{\"type\":\"string\",\"enum\":[\"px\",\"%\",\"em\",\"rem\",\"vw\"]},\n  \"scale\":{\"type\":\"string\",\"enum\":[\"day\",\"week\",\"month\",\"quarter\",\"year\"]},\"readOnly\":{\"type\":\"boolean\"},\"criticalPath\":{\"type\":\"boolean\"},\"autoScheduling\":{\"type\":\"boolean\"},\"milestone\":{\"type\":\"boolean\"},\"toolbar\":{\"type\":\"boolean\"},\"skin\":{\"type\":\"string\",\"enum\":[\"default\",\"right\",\"inner\",\"left\"]},\"height\":{\"type\":\"string\"},\"heightUnit\":{\"type\":\"string\",\"enum\":[\"px\",\"em\",\"rem\",\"vh\",\"calc\"]}\n}}}}";
export class NativeGanttConfigureTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "gantt_configure"; }
    get EventDisplayName() { return "Configure Gantt"; }
    get Description() { return "Bind the trusted source and configure typed task-field mappings, hierarchy, scheduling, task creation and navigation. Default record sorting belongs to the parent Control Agent. Use data_filter_configure for filters."; }
    get InputSchemaJson() { return nativeGanttConfigureInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeGanttControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.Configure(...args);
        return this.bindings.BindHandler('Configure', execute, nativeGanttConfigureParameters);
    }
}
export const nativeGanttSetNewTaskDefaultsParameters = [{ "Name": "field", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "value", "ClrType": "System.Text.Json.JsonElement", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeGanttSetNewTaskDefaultsTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "gantt_set_new_task_defaults"; }
    get EventDisplayName() { return "Set Gantt New Task Default"; }
    get Description() { return "Upsert one literal default for new Gantt tasks. Preserves other defaults and validates the trusted field."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["field"]); }
    CreateHandler(context) {
        const handler = new NativeGanttControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.SetNewTaskDefaults(...args);
        return this.bindings.BindHandler('SetNewTaskDefaults', execute, nativeGanttSetNewTaskDefaultsParameters);
    }
}
export const nativeGanttApplyFormulaParameters = [{ "Name": "path", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "formulaArtifactRunId", "ClrType": "System.String", "Description": null, "Optional": false }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export class NativeGanttApplyFormulaTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return "gantt_apply_formula"; }
    get EventDisplayName() { return "Apply Gantt Formula"; }
    get Description() { return "Apply one pending Formula artifact to the documented Gantt custom task-link formula property. Do not pass raw expression tokens."; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeGanttControlToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ApplyFormula(...args);
        return this.bindings.BindHandler('ApplyFormula', execute, nativeGanttApplyFormulaParameters);
    }
}
