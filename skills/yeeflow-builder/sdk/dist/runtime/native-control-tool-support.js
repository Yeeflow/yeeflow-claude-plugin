import { NativeJsonDocument, NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeControlOperationKind, applyNativeControlToolOverrides, validateNativeFormControlTypeName } from '../core/index.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
import { NativeDashboardAnalyticsControlAgentContext, NativeWorkflowTableControlAgentContext, NativeWorkflowKanbanControlAgentContext, NativeWorkflowGanttControlAgentContext, NativeWorkflowCollectionControlAgentContext, NativeWorkflowSublistControlAgentContext } from './native-specialized-control-context.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function argument(message, parameter) {
    throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null);
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
/** Remaining complete ControlToolSupport Source; sample/configuration/contract readers have one shared owner. */
export class NativeControlToolSupport extends NativeFormControlBuildSupport {
    Bindings;
    constructor(Bindings) {
        super(Bindings);
        this.Bindings = Bindings;
    }
    ReadOperation(context) {
        let intent;
        if (context instanceof NativeWorkflowControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeDashboardAnalyticsControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeWorkflowTableControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeWorkflowKanbanControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeWorkflowGanttControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeWorkflowCollectionControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else if (context instanceof NativeWorkflowSublistControlAgentContext)
            intent = context.Requirements.ControlIntent;
        else {
            if (context === null)
                nullReference();
            return invalidOperation(`Agent '${context.AgentType}' cannot use workflow control Tools.`);
        }
        if (intent.valueKind === 'Object' && intent.tryGetProperty('controlType') === undefined) {
            const instructions = intent.tryGetProperty('Instructions');
            if (instructions?.valueKind === 'String') {
                const parsed = this.TryParseIntent(instructions.getString());
                if (parsed !== null)
                    intent = parsed;
            }
        }
        if (intent.valueKind !== 'Object')
            invalidData('Control intent must be a JSON object.');
        const controlType = intent.tryGetProperty('controlType');
        if (controlType?.valueKind !== 'String' || isBuilderWhitespace(controlType.getString()))
            invalidData('Control intent is missing controlType.');
        const type = controlType.getString();
        validateNativeFormControlTypeName(type);
        const operationElement = intent.tryGetProperty('operation');
        const operation = operationElement === undefined ? 'create' : operationElement.getString() ?? 'create';
        if (operation === 'create')
            return { Kind: NativeControlOperationKind.Create, ControlType: type, TargetControlId: null, ExistingControl: null };
        if (operation !== 'update')
            invalidData('Control operation must be create or update.');
        const targetId = intent.getProperty('targetControlId').getString() ?? invalidData('A control update requires targetControlId.');
        const existing = this.Bindings.DeserializeDefaultJsonObject(intent.getProperty('existingControl'))
            ?? invalidData('A control update requires existingControl.');
        return { Kind: NativeControlOperationKind.Update, ControlType: type, TargetControlId: targetId, ExistingControl: existing };
    }
    TryParseIntent(source) {
        if (source === null || isBuilderWhitespace(source))
            return null;
        try {
            const document = new NativeJsonDocument(source);
            try {
                if (document.rootElement.valueKind === 'Object')
                    return document.rootElement.clone();
            }
            finally {
                document.dispose();
            }
        }
        catch (error) {
            if (!(error instanceof NativeJsonParseError))
                throw error;
        }
        return null;
    }
    async BuildFromRequestAsync(request, depth, cancellationToken, parentType = null) {
        if (depth > 20)
            invalidData('A control subtree cannot exceed 20 nested children levels.');
        if (request.valueKind !== 'Object')
            argument('Each child control must be an object.', 'request');
        const type = request.getProperty('type').getString() ?? '';
        validateNativeFormControlTypeName(type);
        if (type === 'toggle-panel' && parentType !== 'toggle')
            argument('A toggle-panel must belong to a toggle control.');
        const properties = request.tryGetProperty('properties') ?? argument('Each child control requires properties.', 'request');
        if (properties.valueKind !== 'Array')
            argument('Control properties must be an array.', 'request');
        const contract = await this.LoadControlToolContractAsync(type, cancellationToken);
        const control = await this.LoadDefaultControlSampleAsync(type, cancellationToken);
        NativeSampleJsonIdRegenerator.RegenerateIds(control);
        applyNativeControlToolOverrides(control, properties, contract, true, true, this.Bindings.CurrentCulture, this.Bindings.Normalization, this.Bindings.JsonDomHashContext);
        const children = request.tryGetProperty('children');
        if (children !== undefined) {
            if (children.valueKind !== 'Array')
                argument('Control children must be an array.', 'request');
            const target = control.get('children')?.asArray()
                ?? invalidData(`Default sample for control type '${type}' does not expose a children array.`);
            if (type === 'toggle')
                target.clear();
            for (const child of children.enumerateArray())
                target.add(await this.BuildFromRequestAsync(child, (depth + 1) | 0, cancellationToken, type));
        }
        return control;
    }
    GetRequiredDefinition(context) {
        if (context === null)
            nullReference();
        const state = this.Bindings.StateFromObject(context.StateObject), definition = state?.Definition;
        return definition instanceof NativeJsonElement ? definition
            : invalidOperation(`Agent '${context.AgentType}' does not currently have a control definition.`);
    }
    GetCurrentDefinition(context) {
        return NativeJsonDomNode.parse(this.GetRequiredDefinition(context).getRawText(), undefined, {}, this.Bindings.JsonDomHashContext)?.asObject()
            ?? invalidData('Current control definition must be a JSON object.');
    }
    async GetOrInitializeDefinitionAsync(agentContext, cancellationToken) {
        if (agentContext === null)
            nullReference();
        const state = this.Bindings.StateFromObject(agentContext.Current.StateObject), definition = state?.Definition;
        if (definition instanceof NativeJsonElement)
            return definition;
        const current = agentContext.Current;
        const existing = current instanceof NativeWorkflowTableControlAgentContext ? this.ExistingControl(current.Requirements.ControlIntent)
            : current instanceof NativeWorkflowKanbanControlAgentContext ? this.ExistingControl(current.Requirements.ControlIntent)
                : current instanceof NativeWorkflowGanttControlAgentContext ? this.ExistingControl(current.Requirements.ControlIntent)
                    : current instanceof NativeWorkflowCollectionControlAgentContext ? this.ExistingControl(current.Requirements.ControlIntent)
                        : current instanceof NativeWorkflowSublistControlAgentContext ? this.ExistingControl(current.Requirements.ControlIntent) : null;
        if (existing === null)
            invalidOperation(`Agent '${agentContext.Current.AgentType}' does not currently have a control definition.`);
        await agentContext.SetDefinitionAsync(existing, cancellationToken);
        return existing;
    }
    ExistingControl(intent) {
        if (intent.valueKind !== 'Object')
            return null;
        const existing = intent.tryGetProperty('existingControl');
        return existing?.valueKind === 'Object' ? existing.clone() : null;
    }
}
