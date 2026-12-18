import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { serializeNativeJson, deserializeNativeJson, nativeContextScopeChainJsonType, nativeContextFramesJsonType, getNativeAuthoritativeExpressionMode, getNativeWorkflowExpressionMode, parseNativeWorkflowExpressionIntent, nativeWorkflowNodeExpressionOwnerJsonType, tryNativeListJsonInteger, getNativeExpressionSchema, getNativeExpressionSampleIndex, getNativeExpressionDefaultSample, getNativeExpressionEmailDefaultSample, getNativeExpressionSnapshotJson, nativeExpressionResourcePaths, buildNativeExpressionCompactCatalog, buildNativeExpressionCompactSampleIndex } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames } from './native-context-scope.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
const ns = 'Akmii.AIBuilder.Engine.Context.', string = { kind: 'string' }, raw = { kind: 'json-element', nullable: true };
const requirementsType = { kind: 'object', name: ns + 'WorkflowExpressionAgentRequirements', constructorParameters: true, members: [
        { name: 'ExpressionIntent', type: { kind: 'json-element' } },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
        { name: 'InitialDefinition', type: raw, constructorParameter: false },
    ] };
const requirementsWriteType = { ...requirementsType, members: [...requirementsType.members, { name: 'Operation', type: string }, { name: 'Scope', type: string }] };
const stateType = { kind: 'object', name: ns + 'WorkflowExpressionAgentState', members: [
        { name: 'Definition', type: raw }, { name: 'IsSubmitted', type: { kind: 'boolean' } },
        { name: 'LoadedSamples', type: { kind: 'array', element: string }, defaultValue: [] },
    ] };
export class NativeWorkflowExpressionRequirements {
    ExpressionIntent;
    Bindings;
    ContextScope;
    InitialDefinition;
    constructor(ExpressionIntent, Bindings, ContextScope = emptyNativeContextScope, InitialDefinition = null) {
        this.ExpressionIntent = ExpressionIntent;
        this.Bindings = Bindings;
        this.ContextScope = ContextScope;
        this.InitialDefinition = InitialDefinition;
    }
    get Operation() { return this.InitialDefinition === null ? 'create' : 'update'; }
    get Scope() { return resolveNativeWorkflowExpressionScope(this.ContextScope); }
    get AuthoritativeExpressionMode() { return getNativeAuthoritativeExpressionMode(this.ExpressionIntent, this.Bindings.InvariantTextContext); }
    get Intent() { return parseNativeWorkflowExpressionIntent(this.ExpressionIntent, this.Bindings.InvariantTextContext); }
}
/** Complete original State, with JsonIgnored InitialDefinition retained by record-with. */
export class NativeWorkflowExpressionState {
    Definition;
    InitialDefinition;
    IsSubmitted;
    LoadedSamples;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.InitialDefinition = values.InitialDefinition === undefined ? null : values.InitialDefinition;
        this.IsSubmitted = values.IsSubmitted ?? false;
        this.LoadedSamples = values.LoadedSamples === undefined ? [] : values.LoadedSamples;
    }
    WithDefinition(definition) {
        return new NativeWorkflowExpressionState({ ...this, ...(!this.IsSubmitted && this.Definition === null ? { InitialDefinition: definition.clone() } : { Definition: definition.clone() }) });
    }
}
export function createNativeExpressionRequirementsType(bindings) {
    return { name: 'WorkflowExpressionAgentRequirements', is: (value) => value instanceof NativeWorkflowExpressionRequirements,
        scopedRequirements: value => value,
        serialize(value) {
            const projection = { get ExpressionIntent() { return value.ExpressionIntent; }, get ContextScope() { return value.ContextScope; },
                get InitialDefinition() { return value.InitialDefinition; }, get Operation() { return value.Operation; }, get Scope() { return value.Scope; } };
            return serializeNativeJson(projection, requirementsWriteType, 'context');
        },
        deserialize(json) {
            const value = deserializeNativeJson(json, requirementsType, 'context');
            return value === null ? null : new NativeWorkflowExpressionRequirements(value.ExpressionIntent, bindings, value.ContextScope, value.InitialDefinition);
        },
    };
}
export const nativeExpressionStateType = {
    name: 'WorkflowExpressionAgentState', is: (value) => value instanceof NativeWorkflowExpressionState,
    serialize(value) {
        const projection = { get Definition() { return value.Definition; }, get IsSubmitted() { return value.IsSubmitted; }, get LoadedSamples() { return value.LoadedSamples; } };
        return serializeNativeJson(projection, stateType, 'context');
    },
    deserialize(json) { const value = deserializeNativeJson(json, stateType, 'context'); return value === null ? null : new NativeWorkflowExpressionState(value); },
};
export function createNativeExpressionContextType(bindings) {
    return { name: 'WorkflowExpressionAgentContext', is: (value) => value instanceof NativeWorkflowExpressionAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function lastFrame(scope, predicate) {
    const frames = scope.Frames;
    nativeChildNotNull(frames, 'source');
    for (let index = frames.length - 1; index >= 0; index--)
        if (predicate(frames[index] ?? nullReference()))
            return frames[index];
    return null;
}
export function resolveNativeWorkflowExpressionScope(scope) {
    nativeChildNotNull(scope, 'contextScope');
    const nearest = lastFrame(scope, frame => frame.Kind !== 'workflow.expression');
    if (nearest?.Kind === 'copilot')
        return 'copilot';
    if (nearest?.Kind === 'datalist')
        return 'list.notification';
    const workflow = lastFrame(scope, frame => frame.Kind === 'workflow'), data = workflow?.Data;
    if (data == null || data.valueKind !== 'Object')
        return 'workflow';
    const type = data.tryGetProperty('WorkflowType') ?? data.tryGetProperty('workflowType');
    return type?.valueKind === 'Number' && tryNativeListJsonInteger(type, 'System.Int32') === 1 ? 'list.workflow' : 'workflow';
}
export function tryGetNativeWorkflowNodeExpressionOwner(scope) {
    nativeChildNotNull(scope, 'contextScope');
    const frame = lastFrame(scope, item => item.Kind === 'workflow.node.expression-owner');
    return frame?.Data == null ? null : deserializeNativeJson(frame.Data.getRawText(), nativeWorkflowNodeExpressionOwnerJsonType, 'context');
}
function parseChildIntent(taskInput) {
    const element = (value) => new NativeJsonElement(serializeNativeJson(value, string, 'default'));
    if (isBuilderWhitespace(taskInput ?? ''))
        return element('');
    try {
        const value = new NativeJsonElement(taskInput);
        return value.valueKind === 'Object' ? value.clone() : element(taskInput);
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return element(taskInput);
    }
}
/** Complete original normalization caller; the original parser dependency stays explicit under the code-first deferral. */
export function normalizeNativeExpressionInitialDefinition(source, mode, parser) {
    if (source === null)
        return null;
    let segments;
    if (source.valueKind === 'String') {
        const requireHtml = () => source.getString() ?? nativeChildArgument('Expression InitialDefinition cannot be null.');
        segments = mode === 'email' || parser.ContainsEmailMarkup(requireHtml()) ? parser.ParseEmail(requireHtml()) : parser.Parse(requireHtml());
    }
    else if (source.valueKind === 'Array' && mode === 'flow' || source.valueKind === 'Object' && mode === 'email')
        segments = source.clone();
    else
        nativeChildArgument('Expression InitialDefinition must be HTML, a flow segment array, or an email rich-text document matching ExpressionMode.');
    const content = segments.valueKind === 'Object' ? segments.tryGetProperty('content') : undefined;
    if (segments.valueKind === 'Array' && segments.getArrayLength() === 0 || content?.valueKind === 'Array' && content.getArrayLength() === 0)
        nativeChildArgument('Expression InitialDefinition cannot be empty.');
    return segments;
}
export function createNativeWorkflowExpressionChildRequirements(creation, bindings) {
    const intent = parseChildIntent(creation.Task.TaskInput), parent = creation.ParentContext;
    const inherited = bindings.Parents.Copilot.ContextType.is(parent) ? bindings.GetCopilotContextScope(parent)
        : bindings.Parents.List.ContextType.is(parent) ? bindings.Parents.List.InheritScope(creation) : bindings.Parents.Workflow.InheritScope(creation);
    const scope = appendNativeContextFrame(appendNativeContextFrames(inherited, creation.AdditionalContextFrames), createNativeContextFrame('workflow.expression', creation.TargetObjectKey));
    return new NativeWorkflowExpressionRequirements(intent, bindings, scope, normalizeNativeExpressionInitialDefinition(creation.InitialDefinition, getNativeWorkflowExpressionMode(intent, bindings.InvariantTextContext), bindings.InitialHtmlParser));
}
export function createNativeWorkflowExpressionRootRequirements(workflow, intent, bindings) {
    nativeChildNotNull(workflow, 'workflow');
    const clone = intent.clone();
    return new NativeWorkflowExpressionRequirements(clone, bindings, appendNativeContextFrame(bindings.Parents.CreateRootWorkflowScope(workflow), createNativeContextFrame('workflow.expression', null)));
}
export class NativeWorkflowExpressionAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.expression';
    AgentType = 'WorkflowExpressionAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, createNativeExpressionRequirementsType(Bindings), nativeExpressionStateType);
        this.Bindings = Bindings;
    }
    BuildModelInstructions(snapshot) {
        nativeChildNotNull(snapshot, 'resourceSnapshot');
        const scope = this.Requirements.Scope, owner = tryGetNativeWorkflowNodeExpressionOwner(this.Requirements.ContextScope)?.Type ?? null;
        const catalog = buildNativeExpressionCompactCatalog(getNativeExpressionSchema(snapshot), this.Bindings, scope, owner), index = buildNativeExpressionCompactSampleIndex(getNativeExpressionSampleIndex(snapshot), scope);
        const email = this.Requirements.AuthoritativeExpressionMode === 'email', sample = email ? getNativeExpressionEmailDefaultSample(snapshot) : getNativeExpressionDefaultSample(snapshot);
        const inputType = { kind: 'object', name: 'System.Object', members: [
                { name: 'Context', type: nativeContextFramesJsonType }, { name: 'InitialDefinition', type: raw }, { name: 'ExpressionScope', type: string },
                { name: 'ExpressionCatalog', type: raw }, { name: 'EmailRichTextSchema', type: raw }, { name: 'ExpressionDefaultSample', type: raw }, { name: 'ExpressionSampleIndex', type: raw },
            ] };
        const input = { Context: this.Requirements.ContextScope.Frames, InitialDefinition: this.Requirements.InitialDefinition?.clone() ?? null,
            ExpressionScope: scope, ExpressionCatalog: catalog, EmailRichTextSchema: email ? getNativeExpressionSnapshotJson(snapshot, nativeExpressionResourcePaths.EmailExpressionSchema) : null, ExpressionDefaultSample: sample, ExpressionSampleIndex: index };
        return 'Expression Agent trusted inputs (the Intent is the current user message):\n' + serializeNativeJson(input, inputType, 'context');
    }
}
export function createNativeWorkflowExpressionRegistration(bindings) {
    return NativeAgentContextRegistrationRuntime.Create('WorkflowExpressionAgent', (execution, requirements, state) => new NativeWorkflowExpressionAgentContext(execution, requirements, state, bindings), NativeWorkflowExpressionState, {
        requirementsType: createNativeExpressionRequirementsType(bindings), stateType: nativeExpressionStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
        childRequirementsFactory: creation => createNativeWorkflowExpressionChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowExpressionAgentContext, artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
    });
}
