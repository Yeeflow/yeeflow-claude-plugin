import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { buildNativeWorkflowControlModelContext, resolveNativeWorkflowDelegatedIntent, resolveNativeWorkflowObjectKey, serializeNativeJson } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames } from './native-context-scope.js';
import { NativeListFormAgentContext } from './native-form-context.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { NativeWorkflowControlAgentContext, nativeWorkflowControlStateType } from './native-control-context.js';
import { createNativeSpecializedControlModelStateBindings, NativeWorkflowTableControlAgentRequirements, NativeWorkflowTableControlAgentState, nativeWorkflowTableControlRequirementsType, nativeWorkflowTableControlStateType, NativeWorkflowKanbanControlAgentRequirements, NativeWorkflowKanbanControlAgentState, nativeWorkflowKanbanControlRequirementsType, nativeWorkflowKanbanControlStateType, NativeWorkflowGanttControlAgentRequirements, NativeWorkflowGanttControlAgentState, nativeWorkflowGanttControlRequirementsType, nativeWorkflowGanttControlStateType, NativeWorkflowCollectionControlAgentRequirements, NativeWorkflowCollectionControlAgentState, nativeWorkflowCollectionControlRequirementsType, nativeWorkflowCollectionControlStateType, NativeWorkflowSublistControlAgentRequirements, NativeWorkflowSublistControlAgentState, nativeWorkflowSublistControlRequirementsType, nativeWorkflowSublistControlStateType, NativeDashboardAnalyticsControlAgentRequirements, NativeDashboardAnalyticsControlAgentState, nativeDashboardAnalyticsControlRequirementsType, nativeDashboardAnalyticsControlStateType } from './native-specialized-control-state.js';
const ns = 'Akmii.AIBuilder.Engine.Context.';
const dataSourceContext = { kind: 'object', name: ns + 'WorkflowSpecializedControlScope+ControlDataSourceContext', constructorParameters: true,
    members: [{ name: 'DataSource', type: { kind: 'json-element', nullable: true } }, { name: 'Fields', type: { kind: 'json-element', nullable: true } }] };
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
/** Original Analytics ResolveIntent: its object branches differ from Workflow delegation lookup. */
function resolveNativeAnalyticsIntent(creation) {
    const details = creation.PlanDetails;
    if (details !== null && details.valueKind === 'Object')
        return details.clone();
    const input = creation.Task.TaskInput;
    if (input !== null && !isBuilderWhitespace(input)) {
        try {
            const document = new NativeJsonDocument(input);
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
    }
    return new NativeJsonElement(serializeNativeJson({ Title: creation.Task.Title, Instructions: input }, {
        kind: 'object', name: 'System.Object', members: [
            { name: 'Title', type: { kind: 'string' } }, { name: 'Instructions', type: { kind: 'string' } },
        ],
    }, 'default'));
}
/** Original Analytics ResolveObjectKey reads only its own object; no nested Instructions parse. */
function resolveNativeAnalyticsObjectKey(intent) {
    for (const name of ['targetControlId', 'controlId', 'id', 'key']) {
        const value = intent.valueKind === 'Object' ? intent.tryGetProperty(name) : undefined;
        if (value?.valueKind === 'String') {
            const text = value.getString();
            if (!isBuilderWhitespace(text))
                return trimBuilderWhitespace(text);
        }
    }
    return null;
}
/** Complete original WorkflowSpecializedControlScope.PreloadMatchingUpdate; called only by registration factories. */
export function preloadNativeSpecializedControlUpdate(intent, state) {
    if (state.Definition !== null || intent.valueKind !== 'Object')
        return state;
    const operation = intent.tryGetProperty('operation');
    if (operation?.valueKind !== 'String' || operation.getString() !== 'update')
        return state;
    const type = intent.tryGetProperty('controlType');
    if (type?.valueKind !== 'String')
        return state;
    const existing = intent.tryGetProperty('existingControl');
    if (existing?.valueKind !== 'Object')
        return state;
    const existingType = existing.tryGetProperty('type');
    if (existingType?.valueKind !== 'String' || existingType.getString() !== type.getString())
        return state;
    return state.WithDefinition(existing.clone());
}
function createSpecializedFrame(frameKind, intent, targetKey) {
    const key = targetKey ?? resolveNativeWorkflowObjectKey(intent, 'targetControlId', 'controlId', 'id', 'key');
    if (frameKind === NativeWorkflowKanbanControlAgentContext.FrameKind || frameKind === NativeWorkflowGanttControlAgentContext.FrameKind) {
        return createNativeContextFrame(frameKind, key, { value: {
                DataSource: intent.tryGetProperty('dataSource')?.clone() ?? null, Fields: intent.tryGetProperty('fields')?.clone() ?? null,
            }, type: dataSourceContext });
    }
    return createNativeContextFrame(frameKind, key);
}
/** Original SetScope switch: only its five declared requirements types are accepted. */
function setSpecializedScope(requirements, scope) {
    if (requirements instanceof NativeWorkflowKanbanControlAgentRequirements)
        return new NativeWorkflowKanbanControlAgentRequirements(requirements.ControlIntent, scope);
    if (requirements instanceof NativeWorkflowGanttControlAgentRequirements)
        return new NativeWorkflowGanttControlAgentRequirements(requirements.ControlIntent, scope);
    if (requirements instanceof NativeWorkflowTableControlAgentRequirements)
        return new NativeWorkflowTableControlAgentRequirements(requirements.ControlIntent, scope);
    if (requirements instanceof NativeWorkflowCollectionControlAgentRequirements)
        return new NativeWorkflowCollectionControlAgentRequirements(requirements.ControlIntent, scope);
    if (requirements instanceof NativeWorkflowSublistControlAgentRequirements)
        return new NativeWorkflowSublistControlAgentRequirements(requirements.ControlIntent, scope);
    throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'requirements')", null, 'requirements');
}
function hasInheritedFormScope(scope) {
    if (scope === null)
        nullReference();
    if (scope.Frames === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return scope.Frames.some(frame => frame === null ? nullReference() : frame.Kind === 'dashboard' || frame.Kind === NativeListFormAgentContext.FrameKind);
}
/** Original shared child factory preserves generic Control intent before the natural-language task fallback. */
function createSpecializedChild(creation, frameKind, create, bindings) {
    const intent = creation.ParentContext instanceof NativeWorkflowControlAgentContext ? creation.ParentContext.Requirements.ControlIntent.clone() : resolveNativeWorkflowDelegatedIntent(creation);
    const scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject), inherited = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
    const scope = bindings.Dashboard.ContextType.is(creation.ParentContext) ? bindings.Dashboard.CreateCurrentFrame(creation.ParentContext, inherited)
        : creation.ParentContext instanceof NativeListFormAgentContext ? creation.ParentContext.CreateCurrentFrame(inherited)
            : hasInheritedFormScope(inherited) ? inherited : bindings.WorkflowScope.InheritWorkflowScope(creation);
    // Original create(intent) executes before AppendRange/CreateFrame.
    const requirements = create(intent);
    return setSpecializedScope(requirements, appendNativeContextFrame(appendNativeContextFrames(scope, creation.AdditionalContextFrames), createSpecializedFrame(frameKind, intent, creation.TargetObjectKey)));
}
function createSpecializedRoot(workflow, frameKind, intent, create, bindings) {
    const requirements = create(intent);
    return setSpecializedScope(requirements, appendNativeContextFrame(bindings.WorkflowScope.CreateRootWorkflowScope(workflow), createSpecializedFrame(frameKind, intent, null)));
}
function modelBindings(bindings) {
    return { ...bindings.Model, ...createNativeSpecializedControlModelStateBindings(), ControlStateType: nativeWorkflowControlStateType,
        CreateFrame: createNativeContextFrame, JsonDomHashContext: bindings.JsonDomHashContext };
}
export class NativeWorkflowTableControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control.table';
    AgentType = 'WorkflowTableControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowTableControlRequirementsType, nativeWorkflowTableControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowTableControlAgent', (execution, requirements, state) => new NativeWorkflowTableControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeWorkflowTableControlAgentState, {
            requirementsType: nativeWorkflowTableControlRequirementsType, stateType: nativeWorkflowTableControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowTableControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        return createSpecializedChild(creation, this.FrameKind, intent => new NativeWorkflowTableControlAgentRequirements(intent), bindings);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return createSpecializedRoot(workflow, this.FrameKind, intent, value => new NativeWorkflowTableControlAgentRequirements(value), bindings);
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
    }
}
export function createNativeWorkflowTableControlContextType(bindings) {
    return { name: 'WorkflowTableControlAgentContext', is: (value) => value instanceof NativeWorkflowTableControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'WorkflowTableControlAgentContext') };
}
export class NativeWorkflowKanbanControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control.kanban';
    AgentType = 'WorkflowKanbanControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowKanbanControlRequirementsType, nativeWorkflowKanbanControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowKanbanControlAgent', (execution, requirements, state) => new NativeWorkflowKanbanControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeWorkflowKanbanControlAgentState, {
            requirementsType: nativeWorkflowKanbanControlRequirementsType, stateType: nativeWorkflowKanbanControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowKanbanControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        return createSpecializedChild(creation, this.FrameKind, intent => new NativeWorkflowKanbanControlAgentRequirements(intent), bindings);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return createSpecializedRoot(workflow, this.FrameKind, intent, value => new NativeWorkflowKanbanControlAgentRequirements(value), bindings);
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
    }
}
export function createNativeWorkflowKanbanControlContextType(bindings) {
    return { name: 'WorkflowKanbanControlAgentContext', is: (value) => value instanceof NativeWorkflowKanbanControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'WorkflowKanbanControlAgentContext') };
}
export class NativeWorkflowGanttControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control.gantt';
    AgentType = 'WorkflowGanttControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowGanttControlRequirementsType, nativeWorkflowGanttControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowGanttControlAgent', (execution, requirements, state) => new NativeWorkflowGanttControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeWorkflowGanttControlAgentState, {
            requirementsType: nativeWorkflowGanttControlRequirementsType, stateType: nativeWorkflowGanttControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowGanttControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        return createSpecializedChild(creation, this.FrameKind, intent => new NativeWorkflowGanttControlAgentRequirements(intent), bindings);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return createSpecializedRoot(workflow, this.FrameKind, intent, value => new NativeWorkflowGanttControlAgentRequirements(value), bindings);
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
    }
}
export function createNativeWorkflowGanttControlContextType(bindings) {
    return { name: 'WorkflowGanttControlAgentContext', is: (value) => value instanceof NativeWorkflowGanttControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'WorkflowGanttControlAgentContext') };
}
export class NativeWorkflowCollectionControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control.collection';
    AgentType = 'WorkflowCollectionControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowCollectionControlRequirementsType, nativeWorkflowCollectionControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowCollectionControlAgent', (execution, requirements, state) => new NativeWorkflowCollectionControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeWorkflowCollectionControlAgentState, {
            requirementsType: nativeWorkflowCollectionControlRequirementsType, stateType: nativeWorkflowCollectionControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowCollectionControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        return createSpecializedChild(creation, this.FrameKind, intent => new NativeWorkflowCollectionControlAgentRequirements(intent), bindings);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return createSpecializedRoot(workflow, this.FrameKind, intent, value => new NativeWorkflowCollectionControlAgentRequirements(value), bindings);
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
    }
}
export function createNativeWorkflowCollectionControlContextType(bindings) {
    return { name: 'WorkflowCollectionControlAgentContext', is: (value) => value instanceof NativeWorkflowCollectionControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'WorkflowCollectionControlAgentContext') };
}
export class NativeWorkflowSublistControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form.control.list';
    AgentType = 'WorkflowSublistControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowSublistControlRequirementsType, nativeWorkflowSublistControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowSublistControlAgent', (execution, requirements, state) => new NativeWorkflowSublistControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeWorkflowSublistControlAgentState, {
            requirementsType: nativeWorkflowSublistControlRequirementsType, stateType: nativeWorkflowSublistControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowSublistControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        return createSpecializedChild(creation, this.FrameKind, intent => new NativeWorkflowSublistControlAgentRequirements(intent), bindings);
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return createSpecializedRoot(workflow, this.FrameKind, intent, value => new NativeWorkflowSublistControlAgentRequirements(value), bindings);
    }
    BuildModelInstructions(_resourceSnapshot) {
        // Source eagerly constructs metadata before building the complete shared model context.
        const pending = this.State.PendingFormulaArtifacts;
        if (pending === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        const pendingFormulaArtifacts = [...pending].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0).map(([runId, artifact]) => {
            if (artifact === null)
                nullReference();
            return { runId, ContentHash: artifact.ContentHash };
        });
        const completeContext = buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
        const metadata = serializeNativeJson({ stateRevision: this.Version, pendingFormulaArtifacts }, {
            kind: 'object', name: 'System.Object', members: [
                { name: 'stateRevision', type: { kind: 'int64' } },
                { name: 'pendingFormulaArtifacts', type: { kind: 'array', element: { kind: 'object', name: 'System.Object', members: [
                                { name: 'runId', type: { kind: 'string' } }, { name: 'ContentHash', type: { kind: 'string' } },
                            ] } } },
            ],
        }, 'context');
        return completeContext + '\n\nCurrent Sublist runtime metadata (trusted data):\n' + metadata + '\nFormula artifacts are applied by their owning Tool.';
    }
}
export function createNativeWorkflowSublistControlContextType(bindings) {
    return { name: 'WorkflowSublistControlAgentContext', is: (value) => value instanceof NativeWorkflowSublistControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'WorkflowSublistControlAgentContext') };
}
export class NativeDashboardAnalyticsControlAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'dashboard.control.analytics';
    AgentType = 'DashboardAnalyticsControlAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeDashboardAnalyticsControlRequirementsType, nativeDashboardAnalyticsControlStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('DashboardAnalyticsControlAgent', (execution, requirements, state) => new NativeDashboardAnalyticsControlAgentContext(execution, requirements, preloadNativeSpecializedControlUpdate(requirements.ControlIntent, state), bindings), NativeDashboardAnalyticsControlAgentState, {
            requirementsType: nativeDashboardAnalyticsControlRequirementsType, stateType: nativeDashboardAnalyticsControlStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeDashboardAnalyticsControlAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        const parentAgentType = creation.ParentContext.AgentType;
        if (parentAgentType !== 'DashboardAgent' && parentAgentType !== 'ListFormAgent')
            throw new NativeChildRuntimeError('InvalidOperationException', 'DashboardAnalyticsControlAgent can only be delegated by a Dashboard or ListForm Agent.');
        const intent = resolveNativeAnalyticsIntent(creation), scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject);
        let scope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        if (creation.ParentContext instanceof NativeDashboardAgentContext)
            scope = creation.ParentContext.CreateCurrentFrame(scope);
        else if (creation.ParentContext instanceof NativeListFormAgentContext)
            scope = creation.ParentContext.CreateCurrentFrame(scope);
        return new NativeDashboardAnalyticsControlAgentRequirements(intent, appendNativeContextFrame(appendNativeContextFrames(scope, creation.AdditionalContextFrames), createNativeContextFrame(this.FrameKind, creation.TargetObjectKey ?? resolveNativeAnalyticsObjectKey(intent))));
    }
    BuildModelInstructions(_resourceSnapshot) {
        return buildNativeWorkflowControlModelContext(this.Requirements, this.Plan, this.State, modelBindings(this.Bindings));
    }
}
export function createNativeDashboardAnalyticsControlContextType(bindings) {
    return { name: 'DashboardAnalyticsControlAgentContext', is: (value) => value instanceof NativeDashboardAnalyticsControlAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json, 'DashboardAnalyticsControlAgentContext') };
}
