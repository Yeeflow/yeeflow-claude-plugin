import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, serializeNativeJson, deserializeNativeJson, nativeContextScopeChainJsonType, nativeWorkflowIdentityContextJsonType, nativeControlFormulaArtifactJsonType, nativeControlExpressionArtifactJsonType, resolveNativeWorkflowDelegatedIntent, resolveNativeWorkflowObjectKey, buildNativeWorkflowControlModelContext } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { NativeListFormAgentContext } from './native-form-context.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { createNativeSpecializedControlModelStateBindings } from './native-specialized-control-state.js';
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' };
const requirementsJsonType = { kind: 'object', name: ns + 'WorkflowControlAgentRequirements', constructorParameters: true, members: [
        { name: 'ControlIntent', type: { kind: 'json-element' } },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, constructorParameter: false, defaultValue: { Frames: [] } },
    ] };
const dictionary = (value) => ({ kind: 'dictionary', value, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' });
const stateJsonType = { kind: 'object', name: ns + 'WorkflowControlAgentState', members: [
        { name: 'Definition', type: { kind: 'json-element', nullable: true } },
        { name: 'AppliedChildArtifacts', type: dictionary(string), defaultValue: new Map() },
        { name: 'PendingFormulaArtifacts', type: dictionary(nativeControlFormulaArtifactJsonType), defaultValue: new Map() },
        { name: 'PendingExpressionArtifacts', type: dictionary(nativeControlExpressionArtifactJsonType), defaultValue: new Map() },
    ] };
export class NativeWorkflowControlAgentRequirements {
    ControlIntent;
    ContextScope;
    constructor(ControlIntent, ContextScope = emptyNativeContextScope) {
        this.ControlIntent = ControlIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowControlAgentState {
    Definition;
    AppliedChildArtifacts;
    PendingFormulaArtifacts;
    PendingExpressionArtifacts;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
        this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === undefined
            ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
        this.PendingExpressionArtifacts = values.PendingExpressionArtifacts === undefined
            ? new NativeJsonDictionary(nativeControlExpressionArtifactJsonType) : values.PendingExpressionArtifacts;
    }
    WithDefinition(definition) { return new NativeWorkflowControlAgentState({ ...this, Definition: definition }); }
}
export const nativeWorkflowControlRequirementsType = {
    name: 'WorkflowControlAgentRequirements', is: (value) => value instanceof NativeWorkflowControlAgentRequirements,
    scopedRequirements: value => value,
    serialize: value => serializeNativeJson({ ControlIntent: value.ControlIntent, ContextScope: value.ContextScope }, requirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, requirementsJsonType, 'context');
        return value === null ? null : new NativeWorkflowControlAgentRequirements(value.ControlIntent, value.ContextScope);
    },
};
export const nativeWorkflowControlStateType = {
    name: 'WorkflowControlAgentState', is: (value) => value instanceof NativeWorkflowControlAgentState,
    serialize: value => serializeNativeJson({ Definition: value.Definition, AppliedChildArtifacts: value.AppliedChildArtifacts,
        PendingFormulaArtifacts: value.PendingFormulaArtifacts, PendingExpressionArtifacts: value.PendingExpressionArtifacts }, stateJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, stateJsonType, 'context');
        return value === null ? null : new NativeWorkflowControlAgentState(value);
    },
};
export function createNativeWorkflowControlContextType(bindings) {
    return { name: 'WorkflowControlAgentContext', is: (value) => value instanceof NativeWorkflowControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
export class NativeWorkflowControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control';
    AgentType = 'FormControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowControlRequirementsType, nativeWorkflowControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('FormControlAgent', (execution, requirements, state) => new NativeWorkflowControlAgentContext(execution, requirements, this.InitializeUpdateDefinition(requirements, state), bindings), NativeWorkflowControlAgentState, {
            requirementsType: nativeWorkflowControlRequirementsType, stateType: nativeWorkflowControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static InitializeUpdateDefinition(requirements, state) {
        if (state.Definition !== null || requirements.ControlIntent.valueKind !== 'Object')
            return state;
        const operation = requirements.ControlIntent.tryGetProperty('operation');
        if (operation?.valueKind !== 'String' || operation.getString() !== 'update')
            return state;
        const existing = requirements.ControlIntent.tryGetProperty('existingControl');
        return existing?.valueKind === 'Object' ? new NativeWorkflowControlAgentState({ ...state, Definition: existing }) : state;
    }
    static CreateChildRequirements(creation, bindings) {
        const intent = resolveNativeWorkflowDelegatedIntent(creation), scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject);
        const inheritedScope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        let scope = creation.ParentContext instanceof NativeDashboardAgentContext
            ? creation.ParentContext.CreateCurrentFrame(inheritedScope)
            : creation.ParentContext instanceof NativeListFormAgentContext ? creation.ParentContext.CreateCurrentFrame(inheritedScope)
                : bindings.WorkflowScope.InheritWorkflowScope(creation);
        scope = appendNativeContextFrames(scope, this.ExtractIdentityFrames(intent));
        if (creation.AdditionalContextFrames === null)
            nullReference();
        for (const frame of creation.AdditionalContextFrames) {
            if (frame === null)
                nullReference();
            scope = frame.Kind === 'workflow.form' || frame.Kind === 'workflow.control.schema'
                ? replaceOrAppendNativeContextFrame(scope, frame) : appendNativeContextFrame(scope, frame);
        }
        return this.CreateRequirements(intent, scope, creation.TargetObjectKey);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return this.CreateRequirements(intent, appendNativeContextFrames(bindings.WorkflowScope.CreateRootWorkflowScope(workflow), this.ExtractIdentityFrames(intent)), null);
    }
    static ExtractIdentityFrames(intent) {
        const identities = intent.valueKind === 'Object' ? intent.tryGetProperty('identities') : undefined;
        if (identities?.valueKind !== 'Array')
            return [];
        const result = [], seen = new Set();
        for (const identity of identities.enumerateArray()) {
            if (identity.valueKind !== 'Object')
                continue;
            const id = identity.tryGetProperty('id');
            if (id?.valueKind !== 'String')
                continue;
            const name = identity.tryGetProperty('name');
            if (name?.valueKind !== 'String')
                continue;
            const type = identity.tryGetProperty('type');
            if (type?.valueKind !== 'String')
                continue;
            if (isBuilderWhitespace(id.getString()) || isBuilderWhitespace(name.getString()) || isBuilderWhitespace(type.getString()))
                continue;
            const value = { Id: trimBuilderWhitespace(id.getString()), Name: trimBuilderWhitespace(name.getString()), Type: trimBuilderWhitespace(type.getString()) };
            const frame = createNativeContextFrame('workflow.identity', value.Id, { value, type: nativeWorkflowIdentityContextJsonType });
            if (!seen.has(frame.ObjectKey)) {
                seen.add(frame.ObjectKey);
                result.push(frame);
            }
        }
        return result;
    }
    static CreateRequirements(intent, parentScope, targetKey) {
        const frame = createNativeContextFrame(this.FrameKind, targetKey ?? resolveNativeWorkflowObjectKey(intent, 'targetControlId', 'controlId', 'id', 'key'));
        return new NativeWorkflowControlAgentRequirements(intent, appendNativeContextFrame(parentScope, frame));
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, { ...this.Bindings.Model, ...createNativeSpecializedControlModelStateBindings(),
            ControlStateType: nativeWorkflowControlStateType, CreateFrame: createNativeContextFrame, JsonDomHashContext: this.Bindings.JsonDomHashContext });
    }
}
