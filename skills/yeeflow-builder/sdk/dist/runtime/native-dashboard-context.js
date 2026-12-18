import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, nativeFormulaDashboardFilterBindingJsonType, nativeFormulaDashboardFrameValue, readNativeDashboardRequirements, writeNativeDashboardRequirements, readNativeDashboardState, writeNativeDashboardState, tryParseNativeDashboardTaskInput, readNativeDashboardIsNew, resolveNativeDashboardFrameObjectKey, readNativeDashboardIdReferences, readNativeDashboardActions, createNativeDashboardFrameData, prepareNativeDashboardControlFilterBinding, writeNativeDashboardInstructionMetadata, nativeListObject as n, nativeFormReportSource as source } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrame, appendNativeContextFrames, replaceOrAppendNativeContextFrame, createNativeContextFrame } from './native-context-scope.js';
export class NativeDashboardAgentRequirements {
    DashboardIntent;
    IsNew;
    ContextScope;
    constructor(values = {}) {
        this.DashboardIntent = values.DashboardIntent === undefined ? null : values.DashboardIntent;
        this.IsNew = values.IsNew === undefined ? null : values.IsNew;
        this.ContextScope = values.ContextScope === undefined ? emptyNativeContextScope : values.ContextScope;
    }
}
export class NativeDashboardAgentState {
    Definition;
    AppliedChildArtifacts;
    PublishedFilterBindings;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary({ kind: 'string' }) : values.AppliedChildArtifacts;
        this.PublishedFilterBindings = values.PublishedFilterBindings === undefined ? new NativeJsonDictionary(nativeFormulaDashboardFilterBindingJsonType) : values.PublishedFilterBindings;
    }
    WithDefinition(definition) { return new NativeDashboardAgentState({ ...this, Definition: definition.clone() }); }
}
export const nativeDashboardRequirementsType = { name: 'DashboardAgentRequirements', is: (value) => value instanceof NativeDashboardAgentRequirements,
    serialize: writeNativeDashboardRequirements, deserialize: json => { const value = readNativeDashboardRequirements(json); return value === null ? null : new NativeDashboardAgentRequirements(value); }, scopedRequirements: value => value };
export const nativeDashboardStateType = { name: 'DashboardAgentState', is: (value) => value instanceof NativeDashboardAgentState,
    serialize: writeNativeDashboardState, deserialize: json => { const value = readNativeDashboardState(json); return value === null ? null : new NativeDashboardAgentState(value); } };
export function createNativeDashboardContextType(bindings) {
    return { name: 'DashboardAgentContext', is: (value) => value instanceof NativeDashboardAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
function lastDashboardFrame(scope) {
    const frames = source(n(scope).Frames);
    for (let index = frames.length - 1; index >= 0; index--)
        if (n(frames[index]).Kind === NativeDashboardAgentContext.FrameKind)
            return n(frames[index]);
    return null;
}
/** Complete original DashboardAgentContext over the single generic SDK base. No Context/Accessor/store implementation is duplicated. */
export class NativeDashboardAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'dashboard';
    AgentType = 'DashboardAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeDashboardRequirementsType, nativeDashboardStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    get Variables() { return { TempVars: readNativeDashboardIdReferences(this.State.Definition, 'tempVars'), Filter: readNativeDashboardIdReferences(this.State.Definition, 'filterVars') }; }
    get Actions() { return readNativeDashboardActions(this.State.Definition); }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DashboardAgent', (execution, requirements, state) => new NativeDashboardAgentContext(execution, requirements, state, bindings), NativeDashboardAgentState, { requirementsType: nativeDashboardRequirementsType, stateType: nativeDashboardStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            rootRequirementsFactory: task => this.CreateRootRequirements(task), childRequirementsFactory: creation => this.CreateChildRequirements(creation, null, bindings),
            restoredChildRequirementsFactory: (creation, state) => this.CreateChildRequirements(creation, state, bindings), stateContextIs: context => context instanceof NativeDashboardAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition });
    }
    static CreateInitialRequirements(task, definition, isNew, bindings, dashboardId = null) {
        return new NativeDashboardAgentRequirements({ DashboardIntent: tryParseNativeDashboardTaskInput(task.TaskInput), IsNew: isNew,
            ContextScope: appendNativeContextFrame(emptyNativeContextScope, this.CreateFrameForDefinition(definition, dashboardId, null, bindings)) });
    }
    BuildModelInstructions(resourceSnapshot) {
        let inherited = super.BuildModelInstructions(resourceSnapshot);
        if (typeof this.Requirements.IsNew === 'boolean')
            inherited = 'Trusted Dashboard operation: ' + (this.Requirements.IsNew ? 'create' : 'modify')
                + '. The current Form definition has already been initialized by the caller.\n\n' + inherited;
        const variables = this.Variables, actions = this.Actions;
        if (variables.TempVars.length === 0 && variables.Filter.length === 0 && actions.length === 0)
            return inherited;
        const state = 'Current Dashboard definition metadata (immutable trusted data):\n' + writeNativeDashboardInstructionMetadata(variables, actions);
        return isBuilderWhitespace(inherited) ? state : inherited + '\n\n' + state;
    }
    static CreateRootRequirements(task) { return new NativeDashboardAgentRequirements({ DashboardIntent: tryParseNativeDashboardTaskInput(task.TaskInput) }); }
    static CreateChildRequirements(creation, state, bindings) {
        const scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject), parentScope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        let scope = appendNativeContextFrames(n(parentScope), creation.AdditionalContextFrames);
        const definition = state?.Definition;
        if (definition != null) {
            const existingLayoutId = lastDashboardFrame(scope)?.ObjectKey ?? null;
            scope = replaceOrAppendNativeContextFrame(scope, this.CreateFrameForDefinition(definition, resolveNativeDashboardFrameObjectKey(definition) ?? existingLayoutId, state.PublishedFilterBindings, bindings));
        }
        const intent = creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey) ? creation.PlanDetails.clone() : tryParseNativeDashboardTaskInput(creation.Task.TaskInput);
        return new NativeDashboardAgentRequirements({ DashboardIntent: intent, IsNew: readNativeDashboardIsNew(creation.Task.TaskInput), ContextScope: scope });
    }
    CreateFrame(layoutId) { return NativeDashboardAgentContext.CreateFrameForDefinition(this.State.Definition, layoutId, this.State.PublishedFilterBindings, this.Bindings); }
    static CreateFrameForDefinition(definition, layoutId, published, bindings) {
        return createNativeContextFrame(this.FrameKind, layoutId, nativeFormulaDashboardFrameValue(createNativeDashboardFrameData(definition, published, bindings.JsonDomHashContext)));
    }
    CreateCurrentFrame(parentScope) {
        const layoutId = lastDashboardFrame(this.Requirements.ContextScope)?.ObjectKey ?? null, frame = this.CreateFrame(layoutId), parents = source(n(parentScope).Frames);
        const index = [...parents].findIndex(item => n(item).Kind === NativeDashboardAgentContext.FrameKind);
        if (index < 0)
            return appendNativeContextFrame(parentScope, frame);
        const frames = [...parents];
        frames[index] = frame;
        return { ...parentScope, Frames: frames };
    }
    static PrepareFilterBinding(agentContext, control, dataContext) {
        if (!(agentContext instanceof NativeDashboardAgentContext) || dataContext === null)
            return null;
        return prepareNativeDashboardControlFilterBinding(control, dataContext, agentContext.Bindings);
    }
    static PublishControlFilterBindingAsync(accessor, control, dataContext, bindings, cancellationToken) {
        return this.PublishFilterBindingAsync(accessor, this.PrepareFilterBinding(accessor.Current, control, dataContext), bindings, cancellationToken);
    }
    static PublishFilterBindingAsync(accessor, binding, bindings, cancellationToken) {
        if (binding === null)
            return Promise.resolve();
        return accessor.UpdateStateAsync(createNativeDashboardContextType(bindings), current => {
            const published = current.State.PublishedFilterBindings;
            if (published === null)
                throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'dictionary')", null, 'dictionary');
            const values = new NativeJsonDictionary(nativeFormulaDashboardFilterBindingJsonType, published);
            values.set(binding.FilterVariableId, binding);
            return new NativeDashboardAgentState({ ...current.State, PublishedFilterBindings: values });
        }, cancellationToken);
    }
}
