// Complete WorkflowAgentContext.cs Requirements/State/Context, composed with the one SDK.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonDictionary, nativeContextScopeChainJsonType, resolveNativeWorkflowDelegatedIntent, resolveNativeWorkflowObjectKey, NativeWorkflowDefinitionValue, nativeWorkflowFormDefinitionType, nativeWorkflowNodeDefinitionType, nativeWorkflowContextRequirementsType } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { createNativeWorkflowScopeProducer } from './native-workflow-scope.js';
import { createNativeWorkflowDefinitionCodecWithConverter } from './native-workflow-definition-converter.js';
import { NativeChildRuntimeError, nativeExecutionStateError, nativeChildNotNull } from './native-child-errors.js';
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' };
const requirementsJsonType = { kind: 'object', name: ns + 'WorkflowAgentRequirements', members: [
        { name: 'IsDesignerDraft', type: { kind: 'boolean' } }, { name: 'WorkflowIntent', type: { kind: 'json-element', nullable: true } },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } },
    ] };
export class NativeWorkflowAgentRequirements {
    IsDesignerDraft;
    WorkflowIntent;
    ContextScope;
    constructor(IsDesignerDraft = false, WorkflowIntent = null, ContextScope = emptyNativeContextScope) {
        this.IsDesignerDraft = IsDesignerDraft;
        this.WorkflowIntent = WorkflowIntent;
        this.ContextScope = ContextScope;
    }
}
export const nativeWorkflowAgentRequirementsType = {
    name: 'WorkflowAgentRequirements', is: (value) => value instanceof NativeWorkflowAgentRequirements,
    scopedRequirements: value => value,
    serialize: value => serializeNativeJson(value, requirementsJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, requirementsJsonType, 'context');
        return value === null ? null : new NativeWorkflowAgentRequirements(value.IsDesignerDraft, value.WorkflowIntent, value.ContextScope);
    },
};
export class NativeWorkflowAgentState {
    DefinitionCodec;
    WorkflowDefinition;
    AppliedChildArtifacts;
    FailedNodeGraphRequestHash;
    constructor(DefinitionCodec, values = {}) {
        this.DefinitionCodec = DefinitionCodec;
        this.WorkflowDefinition = values.WorkflowDefinition === undefined ? null : values.WorkflowDefinition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
        this.FailedNodeGraphRequestHash = values.FailedNodeGraphRequestHash === undefined ? null : values.FailedNodeGraphRequestHash;
    }
    /** Original explicit IAIAgentState.Definition. WorkflowDefinition retains the public typed State.Definition member. */
    get Definition() {
        return this.WorkflowDefinition === null ? null : new NativeJsonElement(this.DefinitionCodec.serialize(this.WorkflowDefinition), { maxDepth: 224 });
    }
    WithWorkflowDefinition(definition) {
        return new NativeWorkflowAgentState(this.DefinitionCodec, { ...this, WorkflowDefinition: definition });
    }
    WithDefinition(definition) {
        const value = this.DefinitionCodec.deserialize(definition.getRawText()) ?? nativeExecutionStateError('Workflow definition must be a valid WorkflowDefinition object.');
        return this.WithWorkflowDefinition(value);
    }
    Initialize(requirements) {
        if (requirements === null || requirements.Workflow === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        const workflow = requirements.Workflow;
        return this.WithWorkflowDefinition(new NativeWorkflowDefinitionValue({ ExtensionData: null, Id: workflow.Id,
            Key: workflow.Key, Name: workflow.Name, Description: workflow.Description, Settings: null, NoRule: null, RequestTitle: null,
            DefinitionJson: { ExtensionData: null, Variables: requirements.Variables, PageUrls: [], Nodes: [], WorkflowType: workflow.WorkflowType, Graphver: 2 } }));
    }
}
export function createNativeWorkflowAgentStateType(codec) {
    const metadata = (definitionType) => ({ kind: 'object', name: ns + 'WorkflowAgentState', members: [
            { name: 'Definition', type: definitionType },
            { name: 'AppliedChildArtifacts', type: { kind: 'dictionary', value: string, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' }, defaultValue: new Map() },
            { name: 'FailedNodeGraphRequestHash', type: string, ignore: 'null' },
        ] });
    const read = metadata(codec.ReadJsonType), write = metadata(codec.WriteJsonType);
    return { name: 'WorkflowAgentState', is: (value) => value instanceof NativeWorkflowAgentState,
        serialize: value => serializeNativeJson({ Definition: value.WorkflowDefinition,
            AppliedChildArtifacts: value.AppliedChildArtifacts, FailedNodeGraphRequestHash: value.FailedNodeGraphRequestHash }, write, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, read, 'context');
            return value === null ? null : new NativeWorkflowAgentState(codec, {
                WorkflowDefinition: value.Definition === null ? null : codec.Materialize(value.Definition),
                AppliedChildArtifacts: value.AppliedChildArtifacts,
                FailedNodeGraphRequestHash: value.FailedNodeGraphRequestHash,
            });
        },
    };
}
/** The domain binds the formal complete converter codec; remaining callbacks only forward actual CLR/Designer operations. */
export function createNativeWorkflowAgentContextBindings(operations) {
    return {
        DefinitionCodec: createNativeWorkflowDefinitionCodecWithConverter(operations.JsonDomHashContext),
        JsonDomHashContext: operations.JsonDomHashContext, DesignerContextType: operations.DesignerContextType,
        ScopedRequirements: value => operations.ScopedRequirements(value),
        GetDesignerCurrentScope: context => operations.GetDesignerCurrentScope(context),
        GetRuntimeTypeName: value => operations.GetRuntimeTypeName(value),
        SerializeContext: value => operations.SerializeContext(value), DeserializeContext: json => operations.DeserializeContext(json),
    };
}
export function createNativeWorkflowAgentContextType(bindings) {
    return { name: 'WorkflowAgentContext', is: (value) => value instanceof NativeWorkflowAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
export function createNativeWorkflowAgentScopeProducer(bindings) {
    return createNativeWorkflowScopeProducer({ WorkflowContextType: createNativeWorkflowAgentContextType(bindings),
        DesignerContextType: bindings.DesignerContextType, DefinitionType: bindings.DefinitionCodec,
        RootRequirementsType: nativeWorkflowContextRequirementsType,
        FormDefinitionType: nativeWorkflowFormDefinitionType, NodeDefinitionType: nativeWorkflowNodeDefinitionType,
        ScopedRequirements: value => bindings.ScopedRequirements(value),
        GetWorkflowDefinition: context => context.State.WorkflowDefinition,
        GetDesignerCurrentScope: context => bindings.GetDesignerCurrentScope(context),
    });
}
function frameKind(frame) {
    if (frame === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return frame.Kind;
}
function frames(scope) {
    if (scope === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    nativeChildNotNull(scope.Frames, 'source');
    return scope.Frames;
}
export class NativeWorkflowAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow';
    AgentType = 'WorkflowAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, nativeWorkflowAgentRequirementsType, createNativeWorkflowAgentStateType(Bindings.DefinitionCodec), Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    BuildModelInstructions(snapshot) {
        const source = this.Requirements.ContextScope, definition = this.State.WorkflowDefinition;
        const scope = definition !== null ? replaceOrAppendNativeContextFrame(source, createNativeWorkflowAgentScopeProducer(this.Bindings).CreateWorkflowFrame(definition))
            : { ...source, Frames: frames(source).filter(frame => frameKind(frame) !== NativeWorkflowAgentContext.FrameKind) };
        return this.BuildModelInstructionsFor(snapshot, new NativeWorkflowAgentRequirements(this.Requirements.IsDesignerDraft, this.Requirements.WorkflowIntent, scope));
    }
    static CreateRegistration(bindings) {
        return new NativeAgentContextRegistrationRuntime('WorkflowAgent', (execution, requirements, state) => new NativeWorkflowAgentContext(execution, requirements, state, bindings), () => new NativeWorkflowAgentState(bindings.DefinitionCodec), {
            requirementsType: nativeWorkflowAgentRequirementsType, stateType: createNativeWorkflowAgentStateType(bindings.DefinitionCodec),
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), rootRequirementsFactory: () => new NativeWorkflowAgentRequirements(),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings),
            restoredChildRequirementsFactory: (creation, state) => this.CreateChildRequirements(creation, bindings, state),
            stateContextIs: context => context instanceof NativeWorkflowAgentContext, artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings, state = null) {
        const intent = resolveNativeWorkflowDelegatedIntent(creation), parent = creation.ParentContext;
        const scoped = bindings.ScopedRequirements(parent.RequirementsObject);
        let scope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        nativeChildNotNull(creation.AdditionalContextFrames, 'source');
        for (const frame of creation.AdditionalContextFrames)
            scope = frameKind(frame) === this.FrameKind ? replaceOrAppendNativeContextFrame(scope, frame) : appendNativeContextFrame(scope, frame);
        const definition = state?.WorkflowDefinition ?? null;
        if (definition !== null)
            scope = replaceOrAppendNativeContextFrame(scope, createNativeWorkflowAgentScopeProducer(bindings).CreateWorkflowFrame(definition));
        else if (!frames(scope).some(frame => frameKind(frame) === this.FrameKind))
            scope = appendNativeContextFrame(scope, createNativeContextFrame(this.FrameKind, creation.TargetObjectKey ?? resolveNativeWorkflowObjectKey(intent, 'workflowId', 'workflowKey', 'id', 'key')));
        return new NativeWorkflowAgentRequirements(bindings.DesignerContextType.is(parent) || parent instanceof NativeWorkflowAgentContext && parent.Requirements.IsDesignerDraft, intent, scope);
    }
}
/** Actual Workflow owner bindings for Formula/Form children; full Node/Form codecs and State are supplied above. */
export function createNativeWorkflowFormulaScopeParent(bindings) {
    const producer = createNativeWorkflowAgentScopeProducer(bindings);
    return { ContextType: createNativeWorkflowAgentContextType(bindings), InheritScope: creation => producer.InheritWorkflowScope(creation) };
}
export const createNativeRootWorkflowScope = (requirements, bindings) => createNativeWorkflowAgentScopeProducer(bindings).CreateRootWorkflowScope(requirements);
/** These original record-with operations keep Settings, variables, graph data and every extension member. */
export function createNativeWorkflowMetadataOwnerBindings(bindings) {
    return {
        WorkflowContextType: createNativeWorkflowAgentContextType(bindings),
        GetWorkflowDefinition: (state) => state.WorkflowDefinition,
        WithWorkflowDefinition: (state, definition) => state.WithWorkflowDefinition(definition),
        WithWorkflowMetadata: (definition, patch) => new NativeWorkflowDefinitionValue({ ...definition.Members, ...patch }),
    };
}
