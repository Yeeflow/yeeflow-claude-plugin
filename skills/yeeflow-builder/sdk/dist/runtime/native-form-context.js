import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { deserializeNativeJson, serializeNativeJson, NativeJsonDictionary, resolveNativeWorkflowDelegatedIntent, nativeControlFormulaArtifactJsonType, nativeContextScopeChainJsonType, readNativeContextFrame, tryCreateNativeWorkflowFormContextFrame, readNativeWorkflowFormContextFrame, writeNativeWorkflowFormContextFrame } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrame, appendNativeContextFrames, replaceOrAppendNativeContextFrame, createNativeContextFrame } from './native-context-scope.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
const ns = 'Akmii.AIBuilder.Engine.Context.';
const element = { kind: 'json-element' }, optionalElement = { kind: 'json-element', nullable: true };
const string = { kind: 'string' };
const hashDictionary = { kind: 'dictionary', value: string, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' };
const formulaDictionary = { kind: 'dictionary', value: nativeControlFormulaArtifactJsonType, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' };
const requirementsType = (name, reserved) => ({ kind: 'object', name: ns + name, constructorParameters: true, members: [
        { name: 'FormIntent', type: element },
        // Preserve nested Scope/Frame deserialization through the unique SDK metadata.
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] }, constructorParameter: false },
        ...(reserved ? [{ name: 'ReservedFormId', type: string, constructorParameter: false }] : []),
    ] });
const stateType = (name, formulas) => ({ kind: 'object', name: ns + name, members: [
        { name: 'Definition', type: optionalElement }, { name: 'AppliedChildArtifacts', type: hashDictionary, defaultValue: new Map() },
        ...(formulas ? [{ name: 'PendingFormulaArtifacts', type: formulaDictionary, defaultValue: new Map() }] : []),
    ] });
const workflowStateType = stateType('WorkflowFormAgentState', false), listStateType = stateType('ListFormAgentState', true);
export class NativeWorkflowFormAgentRequirements {
    FormIntent;
    ContextScope;
    ReservedFormId;
    constructor(FormIntent, ContextScope = emptyNativeContextScope, ReservedFormId = null) {
        this.FormIntent = FormIntent;
        this.ContextScope = ContextScope;
        this.ReservedFormId = ReservedFormId;
    }
}
export class NativeListFormAgentRequirements {
    FormIntent;
    ContextScope;
    constructor(FormIntent, ContextScope = emptyNativeContextScope) {
        this.FormIntent = FormIntent;
        this.ContextScope = ContextScope;
    }
}
export class NativeWorkflowFormAgentState {
    Definition;
    AppliedChildArtifacts;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
    }
    WithDefinition(definition) { return new NativeWorkflowFormAgentState({ ...this, Definition: definition }); }
}
export class NativeListFormAgentState {
    Definition;
    AppliedChildArtifacts;
    PendingFormulaArtifacts;
    constructor(values = {}) {
        this.Definition = values.Definition === undefined ? null : values.Definition;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
        this.PendingFormulaArtifacts = values.PendingFormulaArtifacts === undefined ? new NativeJsonDictionary(nativeControlFormulaArtifactJsonType) : values.PendingFormulaArtifacts;
    }
    WithDefinition(definition) { return new NativeListFormAgentState({ ...this, Definition: definition.clone() }); }
}
export function createNativeWorkflowFormRequirementsType() {
    const type = requirementsType('WorkflowFormAgentRequirements', true);
    return { name: 'WorkflowFormAgentRequirements', is: (value) => value instanceof NativeWorkflowFormAgentRequirements,
        scopedRequirements: value => value,
        serialize: value => serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope, ReservedFormId: value.ReservedFormId }, type, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, type, 'context');
            return value === null ? null : new NativeWorkflowFormAgentRequirements(value.FormIntent, value.ContextScope, value.ReservedFormId);
        } };
}
export function createNativeListFormRequirementsType() {
    const type = requirementsType('ListFormAgentRequirements', false);
    return { name: 'ListFormAgentRequirements', is: (value) => value instanceof NativeListFormAgentRequirements,
        scopedRequirements: value => value,
        serialize: value => serializeNativeJson({ FormIntent: value.FormIntent, ContextScope: value.ContextScope }, type, 'context'),
        deserialize(json) {
            const value = deserializeNativeJson(json, type, 'context');
            return value === null ? null : new NativeListFormAgentRequirements(value.FormIntent, value.ContextScope);
        } };
}
export const nativeWorkflowFormStateType = {
    name: 'WorkflowFormAgentState', is: (value) => value instanceof NativeWorkflowFormAgentState,
    serialize: value => serializeNativeJson({ Definition: value.Definition, AppliedChildArtifacts: value.AppliedChildArtifacts }, workflowStateType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, workflowStateType, 'context');
        return value === null ? null : new NativeWorkflowFormAgentState(value);
    },
};
export const nativeListFormStateType = {
    name: 'ListFormAgentState', is: (value) => value instanceof NativeListFormAgentState,
    serialize: value => serializeNativeJson({ Definition: value.Definition, AppliedChildArtifacts: value.AppliedChildArtifacts,
        PendingFormulaArtifacts: value.PendingFormulaArtifacts }, listStateType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, listStateType, 'context');
        return value === null ? null : new NativeListFormAgentState(value);
    },
};
export function createNativeWorkflowFormContextType(bindings) {
    return { name: 'WorkflowFormAgentContext', is: (value) => value instanceof NativeWorkflowFormAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
export function createNativeListFormContextType(bindings) {
    return { name: 'ListFormAgentContext', is: (value) => value instanceof NativeListFormAgentContext,
        serialize: value => bindings.SerializeContext(value), deserialize: json => bindings.DeserializeContext(json) };
}
export class NativeWorkflowFormAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'workflow.form';
    AgentType = 'WorkflowFormAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, createNativeWorkflowFormRequirementsType(), nativeWorkflowFormStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
    }
    static CreateRegistration(bindings) {
        return NativeAgentContextRegistrationRuntime.Create('WorkflowFormAgent', (execution, requirements, state) => new NativeWorkflowFormAgentContext(execution, requirements, state, bindings), NativeWorkflowFormAgentState, {
            requirementsType: createNativeWorkflowFormRequirementsType(), stateType: nativeWorkflowFormStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings), stateContextIs: context => context instanceof NativeWorkflowFormAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        const designer = bindings.DesignerContextType.is(creation.ParentContext);
        const intent = designer ? new NativeJsonElement(creation.Task.TaskInput) : resolveNativeWorkflowDelegatedIntent(creation);
        let requirements = this.CreateRequirements(intent, appendNativeContextFrames(bindings.Workflow.InheritScope(creation), creation.AdditionalContextFrames), creation.TargetObjectKey);
        if (designer && intent.tryGetProperty('operation')?.getString() === 'create') {
            const reservedId = creation.TargetObjectKey ?? nativeExecutionStateError('Designer Form creation requires a reserved target identity.');
            if (isBuilderWhitespace(reservedId) || intent.tryGetProperty('id')?.getString() !== reservedId)
                nativeExecutionStateError('Designer Form creation intent must match the reserved target identity.');
            requirements = new NativeWorkflowFormAgentRequirements(requirements.FormIntent, requirements.ContextScope, reservedId);
        }
        return requirements;
    }
    static CreateRootRequirements(workflow, intent, bindings) {
        return this.CreateRequirements(intent, bindings.CreateRootWorkflowScope(workflow));
    }
    static CreateRequirements(intent, parentScope, targetObjectKey = null) {
        const value = tryCreateNativeWorkflowFormContextFrame(intent), frame = createNativeContextFrame(this.FrameKind, value === null ? targetObjectKey : value.Id);
        return new NativeWorkflowFormAgentRequirements(intent, replaceOrAppendNativeContextFrame(parentScope, value === null ? frame : { ...frame, Data: new NativeJsonElement(writeNativeWorkflowFormContextFrame(value), { maxDepth: 224 }) }));
    }
    static GetRequiredFrame(scope) {
        nativeChildNotNull(scope, 'scope');
        const frame = lastFrame(scope, this.FrameKind);
        return (frame?.Data === null || frame === undefined ? null : readNativeWorkflowFormContextFrame(frame.Data.getRawText()))
            ?? nativeExecutionStateError('Workflow Form Context Scope must contain a typed form Frame.');
    }
}
function lastFrame(scope, kind) {
    const frames = scopeFrames(scope);
    for (let index = frames.length - 1; index >= 0; index--) {
        const frame = frames[index];
        if (frameKind(frame) === kind)
            return frame;
    }
    return undefined;
}
function scopeFrames(scope) {
    if (scope === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    nativeChildNotNull(scope.Frames, 'source');
    return scope.Frames;
}
function frameKind(frame) {
    if (frame === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return frame.Kind;
}
function listInput(input) {
    if (isBuilderWhitespace(input))
        return new NativeJsonElement('{}');
    try {
        return new NativeJsonElement(input).clone();
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        const wrapped = new NativeChildRuntimeError('ArgumentException', 'ListFormAgent task input must be valid JSON.');
        Object.defineProperty(wrapped, 'cause', { value: error });
        throw wrapped;
    }
}
function optionalString(source, name) {
    const property = source.valueKind === 'Object' ? source.tryGetProperty(name) : undefined;
    const text = property?.valueKind === 'String' ? property.getString() : null;
    return text === null || isBuilderWhitespace(text) ? null : trimBuilderWhitespace(text);
}
function idReferences(definition, name) {
    const values = definition?.valueKind === 'Object' ? definition.tryGetProperty(name) : undefined;
    if (values?.valueKind !== 'Array')
        return [];
    const references = [];
    for (const value of values.enumerateArray()) {
        const id = value.valueKind === 'Object' ? value.tryGetProperty('id') : undefined;
        if (id?.valueKind === 'String' && !isBuilderWhitespace(id.getString()))
            references.push({ Id: id.getString() });
    }
    return references;
}
function actions(definition) {
    const values = definition?.valueKind === 'Object' ? definition.tryGetProperty('actions') : undefined;
    if (values?.valueKind !== 'Array')
        return [];
    const result = [];
    for (const value of values.enumerateArray()) {
        const id = optionalString(value, 'id');
        if (id === null)
            continue;
        const name = optionalString(value, 'name');
        if (name !== null)
            result.push({ Id: id, Name: name });
    }
    return result;
}
export function isNativeListFormUpdate(agentType, intent) {
    const operation = intent.valueKind === 'Object' ? intent.tryGetProperty('operation') : undefined;
    return agentType === 'ListFormAgent' && operation?.valueKind === 'String'
        && trimBuilderWhitespace(operation.getString() ?? '') === 'update';
}
export class NativeListFormAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType;
    static FrameKind = 'datalist.form';
    constructor(execution, requirements, state, Bindings, AgentType = 'ListFormAgent') {
        super(execution, requirements, state, createNativeListFormRequirementsType(), nativeListFormStateType, Bindings.JsonDomHashContext);
        this.Bindings = Bindings;
        this.AgentType = AgentType;
    }
    get Variables() { return { TempVars: idReferences(this.State.Definition, 'tempVars'), Filter: idReferences(this.State.Definition, 'filterVars') }; }
    get Actions() { return actions(this.State.Definition); }
    BuildModelInstructions(snapshot) {
        const instructions = super.BuildModelInstructions(snapshot);
        if (!isNativeListFormUpdate(this.AgentType, this.Requirements.FormIntent))
            return instructions;
        let root = this.State.Definition;
        if (root?.valueKind === 'Object') {
            const wrapped = root.tryGetProperty('formDef');
            const lower = root.tryGetProperty('formdef');
            if (wrapped?.valueKind === 'Object')
                root = wrapped;
            else if (lower?.valueKind === 'Object')
                root = lower;
        }
        const children = root?.valueKind === 'Object' ? root.tryGetProperty('children') : undefined;
        const suffix = children?.valueKind !== 'Array'
            ? 'unavailable (no loaded children array). Do not initialize or overwrite the target Form.'
            : [...children.enumerateArray()].length === 0
                ? 'loaded and empty. The target Form exists and has no controls to move.'
                : 'loaded with existing controls.';
        return instructions + '\n\nCurrent Form layout: ' + suffix;
    }
    static CreateRegistration(bindings, agentType = 'ListFormAgent') {
        return NativeAgentContextRegistrationRuntime.Create(agentType, (execution, requirements, state) => new NativeListFormAgentContext(execution, requirements, state, bindings, agentType), NativeListFormAgentState, {
            requirementsType: createNativeListFormRequirementsType(), stateType: nativeListFormStateType, getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            rootRequirementsFactory: task => this.CreateRootRequirements(task), childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings),
            stateContextIs: context => context instanceof NativeListFormAgentContext, artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreatePublicFormRegistration(bindings) { return this.CreateRegistration(bindings, 'PublicFormFormAgent'); }
    static CreateRootRequirements(task) {
        const source = listInput(task.TaskInput), supplied = source.tryGetProperty('intent');
        const intent = supplied?.valueKind === 'Object' ? supplied.clone() : source.clone();
        const frames = source.tryGetProperty('Frames') ?? source.tryGetProperty('contextFrames');
        if (frames === undefined)
            return new NativeListFormAgentRequirements(intent);
        if (frames.valueKind !== 'Array')
            throw new NativeChildRuntimeError('ArgumentException', 'ListFormAgent contextFrames must be an array.');
        const values = [...frames.enumerateArray()].map(frame => readNativeContextFrame(frame.getRawText())
            ?? (() => { throw new NativeChildRuntimeError('ArgumentException', 'ListFormAgent context frame is invalid.'); })());
        return new NativeListFormAgentRequirements(intent, { Frames: values });
    }
    static CreateChildRequirements(creation, bindings) {
        const taskIntent = listInput(creation.Task.TaskInput), operation = taskIntent.valueKind === 'Object' ? taskIntent.tryGetProperty('operation') : undefined;
        const intent = operation?.valueKind === 'String' ? taskIntent : creation.PlanDetails !== null && creation.TaskKey !== null && !isBuilderWhitespace(creation.TaskKey) ? creation.PlanDetails.clone() : taskIntent;
        const scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject);
        let scope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        if (bindings.List.ContextType.is(creation.ParentContext))
            scope = bindings.List.InheritScope(creation);
        else if (bindings.PortalContextType.is(creation.ParentContext)) {
            const user = bindings.GetPortalUser(creation.ParentContext);
            if (user?.List == null)
                nativeExecutionStateError('PortalUser must be initialized before form delegation.');
            scope = replaceOrAppendNativeContextFrame(scope, bindings.CreatePortalUserListFrame({ ListInfo: user.List, Fields: user.Fields, Layouts: user.Layouts, Forms: user.Forms }));
        }
        else if (creation.ParentContext instanceof NativeListFormAgentContext)
            scope = creation.ParentContext.CreateCurrentFrame(scope);
        if (scopeFrames(scope).every(frame => frameKind(frame) !== 'datalist'))
            nativeExecutionStateError('ListFormAgent must inherit a datalist Context Frame.');
        return new NativeListFormAgentRequirements(intent, appendNativeContextFrames(scope, creation.AdditionalContextFrames));
    }
    CreateCurrentFrame(scope) {
        const formId = lastFrame(this.Requirements.ContextScope, NativeListFormAgentContext.FrameKind)?.ObjectKey ?? optionalString(this.Requirements.FormIntent, 'formId');
        const frame = createNativeContextFrame(NativeListFormAgentContext.FrameKind, formId);
        return this.AddOrReplaceCurrentFrame(scope, { ...frame, Data: new NativeJsonElement(this.Bindings.ListFormFrameType.serialize({ Variables: this.Variables, Actions: this.Actions }), { maxDepth: 224 }) });
    }
    static CreateFrameForDefinition(formId, definition, bindings) {
        const frame = createNativeContextFrame(this.FrameKind, formId);
        return { ...frame, Data: new NativeJsonElement(bindings.ListFormFrameType.serialize({ Variables: { TempVars: idReferences(definition, 'tempVars'), Filter: idReferences(definition, 'filterVars') }, Actions: actions(definition) }), { maxDepth: 224 }) };
    }
    AddOrReplaceCurrentFrame(scope, frame) {
        const frames = [...scopeFrames(scope)];
        const index = frames.findIndex(value => frameKind(value) === NativeListFormAgentContext.FrameKind);
        if (index < 0)
            return appendNativeContextFrame(scope, frame);
        frames[index] = frame;
        return { ...scope, Frames: frames };
    }
    static GetRequiredFrame(scope, bindings) {
        nativeChildNotNull(scope, 'scope');
        const frame = lastFrame(scope, this.FrameKind);
        return (frame?.Data === null || frame === undefined ? null : bindings.ListFormFrameType.deserialize(frame.Data.getRawText()))
            ?? nativeExecutionStateError('Data List Form Context Scope must contain a typed datalist.form Frame.');
    }
    static GetRequiredDataList(scope, bindings) { return bindings.GetRequiredDataList(scope); }
}
