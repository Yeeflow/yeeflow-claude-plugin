import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeFormAnalyticsContinuationState, nativeFormAnalyticsContinuationJsonType, containsNativeFormAnalyticsControlId, readRequiredNativeFormAnalyticsString, normalizeNativeFormAnalyticsOptionalId, isNativeFormAnalyticsControlType, nativeFormFindById, nativeFormDomView, nativeFormDomNode, deserializeNativeJson, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeAnalyticsFormSupport } from './native-analytics-form-support.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null); }
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function required(value, name) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    if (isBuilderWhitespace(value))
        argument(`The value cannot be an empty string or composed entirely of whitespace.`, name);
}
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
export class NativeFormAddAnalyticsControlHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async AddAsync(controlType, purpose, operation, parentControlId = null, beforeControlId = null, afterControlId = null, targetControlId = null, cancellationToken) {
        required(controlType, 'controlType');
        required(purpose, 'purpose');
        required(operation, 'operation');
        const type = trimBuilderWhitespace(controlType);
        purpose = trimBuilderWhitespace(purpose);
        operation = trimBuilderWhitespace(operation);
        if (!isNativeFormAnalyticsControlType(type))
            return Result.Reject('form_analytics_control_type_unsupported', `Form analytics type '${type}' is not supported.`);
        if (operation !== 'create' && operation !== 'update')
            argument('form_add_analytics_control supports only create or update operations.', 'operation');
        const b = this.Context, intent = new Obj(undefined, undefined, b.HashContext);
        intent.set('controlType', str(type));
        intent.set('purpose', str(purpose));
        intent.set('operation', str(operation));
        const parent = normalizeNativeFormAnalyticsOptionalId(parentControlId), before = normalizeNativeFormAnalyticsOptionalId(beforeControlId), after = normalizeNativeFormAnalyticsOptionalId(afterControlId);
        let initial;
        if (operation === 'create') {
            if (Number(parent !== null) + Number(before !== null) + Number(after !== null) !== 1)
                argument('Create requires exactly one of parentControlId, beforeControlId, or afterControlId.');
            if (parent !== null)
                intent.set('parentControlId', str(parent));
        }
        else if (parent !== null || before !== null || after !== null)
            argument('parentControlId, beforeControlId, and afterControlId are only valid for create.');
        targetControlId = normalizeNativeFormAnalyticsOptionalId(targetControlId);
        if (operation === 'update') {
            if (targetControlId === null)
                argument('An analytics control update requires targetControlId.', 'targetControlId');
            const form = NativeAnalyticsFormSupport.Read(b.AgentContext, b.Form), existing = NativeAnalyticsFormSupport.Find(form.Definition, targetControlId) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Form control '${targetControlId}' was not found.`); })();
            if (type === 'summary') {
                const siblingsLocation = nativeFormFindById(nativeFormDomView(form.Definition.get('children')), targetControlId), siblings = siblingsLocation?.siblings === undefined ? null : n(nativeFormDomNode(siblingsLocation.siblings)).asArray();
                const titleControl = siblings === null ? null : b.FirstOrDefault(where(siblings, node => node instanceof Obj), node => text(node.get('type')) === 'heading' && text(node.get('nv_label')) === 'kpi_card_summary_title');
                const title = titleControl?.get('attrs')?.get('headc')?.get('title');
                if (title instanceof Obj) {
                    const titleValue = text(title.get('value'));
                    const hasFormula = () => { const variable = title.get('variable'); return variable instanceof Arr && variable.count > 0; };
                    if (titleValue !== null && !isBuilderWhitespace(titleValue) || hasFormula())
                        intent.set('parentTitle', title.deepClone());
                }
            }
            NativeAnalyticsFormSupport.AttachExtension(existing, NativeAnalyticsFormSupport.ReadExtension(form.Definition, targetControlId));
            intent.set('targetControlId', str(targetControlId));
            intent.set('existingControl', existing.deepClone());
            const replacesType = text(existing.get('type')) !== type;
            if (replacesType)
                intent.set('startsFromSample', Val.create(true, nativeJsonDomTypes.boolean));
            initial = replacesType ? await b.BuildSupport.PrepareInitialControlAsync(type, cancellationToken, targetControlId) : b.SerializeContextNodeToElement(existing);
        }
        else if (targetControlId !== null)
            argument('targetControlId is only valid for update.', 'targetControlId');
        else
            initial = await b.BuildSupport.PrepareInitialControlAsync(type, cancellationToken);
        const sequence = await b.CreateChildAgentSequenceAsync([nativeChildAgentRequest({ AgentType: 'DashboardAnalyticsControlAgent', UserMessage: intent.toJsonString(), DisplayTitle: `Create or update ${type} Form control`, InitialDefinition: initial })], cancellationToken);
        return Result.WaitForChildAgents(sequence, new NativeFormAnalyticsContinuationState(parent, before, after, type, operation, targetControlId), b.ResultSerializer);
    }
}
export class NativeFormAddAnalyticsControlContinuation {
    Accessor;
    Bindings;
    constructor(Accessor, Bindings) {
        this.Accessor = Accessor;
        this.Bindings = Bindings;
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, state = deserializeNativeJson(context.ContinuationState.getRawText(), nativeFormAnalyticsContinuationJsonType, 'default');
        if (state === null)
            invalid('Form analytics continuation state is invalid.');
        const child = n(context.ChildResults).length === 1 ? n(context.ChildResults[0]) : invalid('Form analytics creation requires exactly one child result.');
        if (!child.IsSuccessful || child.Artifact === null)
            return Result.Reject('form_analytics_agent_failed', child.ErrorMessage ?? 'DashboardAnalyticsControlAgent did not produce a control definition.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
        if (n(child.Artifact).ArtifactType !== 'dashboard-analytics-control-definition')
            return Result.Reject('dashboard_analytics_artifact_invalid', 'Dashboard analytics child returned an unexpected Artifact type.', { expected: 'dashboard-analytics-control-definition', actual: n(child.Artifact).ArtifactType });
        const control = Node.parse(n(child.Artifact).Content, undefined, {}, b.HashContext)?.asObject() ?? invalid('Dashboard analytics Artifact must be a JSON object.');
        const id = readRequiredNativeFormAnalyticsString(control, 'id', 'Dashboard analytics Artifact'), type = readRequiredNativeFormAnalyticsString(control, 'type', 'Dashboard analytics Artifact');
        if (type !== state.ControlType)
            return Result.Reject('dashboard_analytics_type_changed', 'DashboardAnalyticsControlAgent changed the requested control type.', { expected: state.ControlType, actual: type });
        const validExtension = () => { const extension = control.get('exts'); return extension instanceof Obj && extension.get('attr') instanceof Obj && text(extension.get('category')) === '___Pivot___' && text(extension.get('i')) === id && (() => { const key = text(extension.get('key')); return key !== null && !isBuilderWhitespace(key); })(); };
        if (!(control.get('attrs') instanceof Obj) || !validExtension())
            invalid('Dashboard analytics Artifact must contain an exts envelope with category, key, i, and attr.');
        const form = NativeAnalyticsFormSupport.Read(this.Accessor, b.Form);
        let target = form.Roots, insertionIndex = target.count;
        if (state.Operation === 'create') {
            if (state.ParentControlId !== null) {
                const parent = NativeAnalyticsFormSupport.Find(form.Definition, state.ParentControlId) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Form parent control '${state.ParentControlId}' was not found.`); })();
                const children = parent.get('children');
                target = children instanceof Arr ? children : new Arr();
                parent.set('children', target);
                insertionIndex = target.count;
            }
            else {
                const anchorId = state.BeforeControlId ?? state.AfterControlId ?? invalid('Analytics create placement target is missing.'), anchor = nativeFormFindById(nativeFormDomView(form.Definition.get('children')), anchorId) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Form insertion anchor '${anchorId}' was not found.`); })();
                target = anchor.siblings === undefined ? invalid(`Form insertion anchor '${anchorId}' does not belong to a control array.`) : n(nativeFormDomNode(anchor.siblings)).asArray();
                insertionIndex = state.BeforeControlId !== null ? anchor.index : (anchor.index + 1) | 0;
            }
        }
        if (state.Operation === 'update') {
            if (id !== state.TargetControlId)
                invalid(`Analytics Artifact id '${id}' does not match target control '${state.TargetControlId ?? ''}'.`);
            NativeAnalyticsFormSupport.ReplaceControl(form.Definition, state.TargetControlId, control);
        }
        else {
            if (containsNativeFormAnalyticsControlId(form.Roots, id))
                invalid(`Form analytics Artifact id '${id}' already exists.`);
            target.insert(insertionIndex, control);
        }
        const extension = n(control.get('exts')).asObject();
        NativeAnalyticsFormSupport.ReplaceExtension(form.Definition, id, extension);
        await form.SaveAsync(form.Definition, cancellationToken);
        return new Result({ operation: state.Operation, added: state.Operation === 'create' ? id : null, updated: state.Operation === 'update' ? id : null, type,
            parentControlId: state.ParentControlId, beforeControlId: state.BeforeControlId, afterControlId: state.AfterControlId });
    }
}
export const nativeFormAddAnalyticsControlParameters = [{ "Name": "controlType", "ClrType": "System.String", "Description": "Analytics control type, such as summary or bar-chart.", "Optional": false }, { "Name": "purpose", "ClrType": "System.String", "Description": "Natural-language purpose and confirmed analytics requirements for this one control.", "Optional": false }, { "Name": "operation", "ClrType": "System.String", "Description": "create inserts a new analytics control; update replaces an existing target control in place.", "Optional": false }, { "Name": "parentControlId", "ClrType": "System.String", "Description": "Existing parent control ID whose children array receives a new analytics control.", "Optional": true, "DefaultValue": null }, { "Name": "beforeControlId", "ClrType": "System.String", "Description": "Existing direct child control ID before which a new analytics control is inserted.", "Optional": true, "DefaultValue": null }, { "Name": "afterControlId", "ClrType": "System.String", "Description": "Existing direct child control ID after which a new analytics control is inserted.", "Optional": true, "DefaultValue": null }, { "Name": "targetControlId", "ClrType": "System.String", "Description": "Required for update: ID of any control already existing in the Form. Its whole subtree is replaced by the analytics control and this ID is preserved.", "Optional": true, "DefaultValue": null }, { "Name": "cancellationToken", "ClrType": "System.Threading.CancellationToken", "Description": null, "Optional": true }];
export const nativeFormAddAnalyticsControlInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"controlType\", \"purpose\", \"operation\"],\n  \"properties\": {\n    \"controlType\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Analytics control type, such as summary, bar-chart, line-chart, pie-chart, or pivot-table.\"\n    },\n    \"purpose\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"maxLength\": 20000,\n      \"description\": \"Natural-language purpose and confirmed analytics requirements for this one control. Must include the authoritative Data List ID (listId) the control reads from, and for every field the control uses, its exact fieldName — never a display label or business name alone.\"\n    },\n    \"operation\": {\n      \"type\": \"string\",\n      \"enum\": [\"create\", \"update\"],\n      \"description\": \"create inserts a new analytics control; update replaces the existing target control in place.\"\n    },\n    \"parentControlId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Existing parent control ID whose children array receives a new analytics control.\"\n    },\n    \"beforeControlId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Existing direct child control ID before which a new analytics control is inserted.\"\n    },\n    \"afterControlId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Existing direct child control ID after which a new analytics control is inserted.\"\n    },\n    \"targetControlId\": {\n      \"type\": \"string\",\n      \"minLength\": 1,\n      \"description\": \"Required for update: ID of a control already existing anywhere in the Form. The existing control may have any type; update replaces that whole control with the analytics control and preserves this ID.\"\n    }\n  },\n  \"allOf\": [\n    {\n      \"if\": {\n        \"properties\": { \"operation\": { \"const\": \"create\" } }\n      },\n      \"then\": {\n        \"allOf\": [\n          {\n            \"oneOf\": [\n              {\n                \"required\": [\"parentControlId\"],\n                \"not\": { \"anyOf\": [\n                  { \"required\": [\"beforeControlId\"] },\n                  { \"required\": [\"afterControlId\"] }\n                ] }\n              },\n              {\n                \"required\": [\"beforeControlId\"],\n                \"not\": { \"anyOf\": [\n                  { \"required\": [\"parentControlId\"] },\n                  { \"required\": [\"afterControlId\"] }\n                ] }\n              },\n              {\n                \"required\": [\"afterControlId\"],\n                \"not\": { \"anyOf\": [\n                  { \"required\": [\"parentControlId\"] },\n                  { \"required\": [\"beforeControlId\"] }\n                ] }\n              }\n            ]\n          },\n          { \"not\": { \"required\": [\"targetControlId\"] } }\n        ]\n      }\n    },\n    {\n      \"if\": {\n        \"properties\": { \"operation\": { \"const\": \"update\" } }\n      },\n      \"then\": {\n        \"allOf\": [\n          { \"required\": [\"targetControlId\"] },\n          { \"not\": { \"anyOf\": [\n            { \"required\": [\"parentControlId\"] },\n            { \"required\": [\"beforeControlId\"] },\n            { \"required\": [\"afterControlId\"] }\n          ] } }\n        ]\n      }\n    }\n  ]\n}";
export class NativeFormAddAnalyticsControlTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = "form_add_analytics_control";
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormAddAnalyticsControlTool.ToolName; }
    get EventDisplayName() { return "Add Form Analytics Control"; }
    get Description() { return "Create one Dashboard or Data List Form analytics control, or update one existing Form control by replacing its entire subtree with the validated analytics control. controlType, purpose, and operation are required. For create, provide one placement target: parentControlId, beforeControlId, or afterControlId. For update, provide targetControlId for an already existing Form control; its original type does not matter because the completed analytics control replaces that control in place and keeps its ID."; }
    get AgentContextType() { return null; }
    get InputSchemaJson() { return nativeFormAddAnalyticsControlInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ["controlType"]); }
    CreateHandler(context) {
        const handler = new NativeFormAddAnalyticsControlHandler(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.AddAsync(...args);
        return this.bindings.BindHandler(execute, nativeFormAddAnalyticsControlParameters);
    }
    CreateContinuationHandler(context) {
        const execution = this.bindings.GetExecutionBindings(context);
        return this.bindings.MaterializeContinuation(new NativeFormAddAnalyticsControlContinuation(execution.AgentContext, execution));
    }
}
