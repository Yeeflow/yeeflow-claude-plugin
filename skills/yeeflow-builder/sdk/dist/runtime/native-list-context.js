import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { readNativeDataListDefinition, nativeListAgentFrameFromDefinition, nativeListAgentContextFrameJsonType, getRequiredNativeListAgentFrame, tryNativeListJsonInteger, nativeListObject, nativeWorkflowIdentityContextJsonType } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames, replaceOrAppendNativeContextFrame } from './native-context-scope.js';
import { nativeChildArgument, nativeExecutionStateError } from './native-child-errors.js';
export const nativeListAgentRequirements = (values = {}) => ({
    Title: null, Description: null, Type: null, Operation: null, ListId: null, Requirement: null, AppId: null, ListSetId: null,
    ContextScope: emptyNativeContextScope, ...values,
});
/** Complete ListAgentState; caller's whole CLR codecs retain all Workflow/Int64 dictionary members. */
export class NativeListAgentState {
    Codecs;
    InitializeAttempted;
    ObjectWrites;
    PendingObjectWrites;
    ListDefinition;
    PendingForms;
    PendingPublicForms;
    PendingListWorkflows;
    PendingNotificationConditions;
    AppliedChildArtifacts;
    DeletedObjects;
    ExecutionResult;
    constructor(Codecs, values = {}) {
        this.Codecs = Codecs;
        const state = { InitializeAttempted: false, ObjectWrites: new Map(), PendingObjectWrites: new Map(), ListDefinition: null,
            PendingForms: new Map(), PendingPublicForms: new Map(), PendingListWorkflows: new Map(), PendingNotificationConditions: [], AppliedChildArtifacts: new Map(), DeletedObjects: [], ExecutionResult: null, ...values };
        this.InitializeAttempted = state.InitializeAttempted;
        this.ObjectWrites = state.ObjectWrites;
        this.PendingObjectWrites = state.PendingObjectWrites;
        this.ListDefinition = state.ListDefinition;
        this.PendingForms = state.PendingForms;
        this.PendingPublicForms = state.PendingPublicForms;
        this.PendingListWorkflows = state.PendingListWorkflows;
        this.AppliedChildArtifacts = state.AppliedChildArtifacts;
        this.DeletedObjects = state.DeletedObjects;
        this.ExecutionResult = state.ExecutionResult;
        this.PendingNotificationConditions = state.PendingNotificationConditions;
    }
    get Definition() {
        return this.ExecutionResult !== null ? new NativeJsonElement(this.Codecs.ExecutionResultType.serialize(this.ExecutionResult), { maxDepth: 224 })
            : this.ListDefinition === null ? null : new NativeJsonElement(this.Codecs.DefinitionType.serialize(this.ListDefinition), { maxDepth: 224 });
    }
    WithDefinition(definition) {
        const value = readNativeDataListDefinition(definition.getRawText(), this.Codecs.DefinitionType)
            ?? nativeExecutionStateError('Data List definition must be a valid DataListDefinition object.');
        return new NativeListAgentState(this.Codecs, { ...this, ListDefinition: value });
    }
}
function readOptionalString(source, property) {
    const value = source.tryGetProperty(property);
    if (value?.valueKind !== 'String')
        return null;
    const text = value.getString();
    return text === null ? null : trimBuilderWhitespace(text);
}
function readOptionalLong(source, property, numbers) {
    const value = source.tryGetProperty(property);
    if (value?.valueKind === 'Number')
        return tryNativeListJsonInteger(value, 'System.Int64');
    if (value?.valueKind === 'String') {
        const text = value.getString();
        return numbers.TryParseInt64(text === null ? null : trimBuilderWhitespace(text));
    }
    return null;
}
function readOptionalIdentifier(source, property) {
    const value = source.tryGetProperty(property);
    if (value?.valueKind === 'Number')
        return value.getRawText();
    if (value?.valueKind !== 'String')
        return null;
    const text = value.getString();
    return text === null ? null : trimBuilderWhitespace(text);
}
export function tryReadNativeListIdentityType(identity) {
    const candidate = identity.tryGetProperty('type'), Type = candidate?.valueKind === 'String' ? trimBuilderWhitespace(candidate.getString() ?? '') : candidate?.valueKind === 'Number' ? candidate.getRawText() : '';
    return { Success: ['user', 'department', 'group', 'usergroup', 'user group', '1', '2', '3'].includes(Type), Type };
}
export const readNativeListIdentityType = (identity) => tryReadNativeListIdentityType(identity).Type;
export function extractNativeListIdentityFrames(source) {
    const identities = source.tryGetProperty('identities');
    if (identities?.valueKind !== 'Array')
        return emptyNativeContextScope;
    const frames = [], seen = new Set();
    for (const identity of identities.enumerateArray()) {
        if (identity.valueKind !== 'Object')
            continue;
        const id = identity.tryGetProperty('id');
        if (id?.valueKind !== 'String')
            continue;
        const name = identity.tryGetProperty('name');
        if (name?.valueKind !== 'String' || !tryReadNativeListIdentityType(identity).Success
            || isBuilderWhitespace(id.getString()) || isBuilderWhitespace(name.getString()))
            continue;
        const key = trimBuilderWhitespace(id.getString());
        const value = { Id: key, Name: trimBuilderWhitespace(name.getString()), Type: readNativeListIdentityType(identity) };
        const frame = createNativeContextFrame('workflow.identity', key, { value, type: nativeWorkflowIdentityContextJsonType });
        if (!seen.has(frame.ObjectKey)) {
            seen.add(frame.ObjectKey);
            frames.push(frame);
        }
    }
    return appendNativeContextFrames(emptyNativeContextScope, frames);
}
export function createNativeListRootRequirements(task, host) {
    let source;
    try {
        source = new NativeJsonElement(task.TaskInput).clone();
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return nativeListAgentRequirements();
    }
    if (source.valueKind !== 'Object')
        nativeChildArgument('ListAgent JSON task input must be an object.');
    const Title = readOptionalString(source, 'title') ?? readOptionalString(source, 'name');
    const description = source.tryGetProperty('description'), Description = description?.valueKind === 'String' ? description.getString() ?? '' : '';
    const type = source.tryGetProperty('type'), Type = type === undefined ? null : tryNativeListJsonInteger(type, 'System.Int32');
    const Operation = readOptionalString(source, 'operation'), ListId = readOptionalString(source, 'listId'), Requirement = readOptionalString(source, 'requirement');
    const AppId = readOptionalLong(source, 'appId', host.Numbers) ?? readOptionalLong(source, 'AppID', host.Numbers);
    const ListSetId = readOptionalIdentifier(source, 'listSetId') ?? readOptionalIdentifier(source, 'ListSetID');
    if (Operation !== null && ordinalIgnoreCaseKey(Operation) === 'UPDATE' && isBuilderWhitespace(ListId ?? ''))
        nativeChildArgument('ListAgent update task input must include an exact listId.');
    return nativeListAgentRequirements({ Title, Description, Type, Operation, ListId, Requirement, AppId, ListSetId, ContextScope: extractNativeListIdentityFrames(source) });
}
export function createNativeListFrame(definition) {
    return createNativeContextFrame('datalist', nativeListObject(nativeListObject(definition).ListInfo).ListId, { value: nativeListAgentFrameFromDefinition(definition), type: nativeListAgentContextFrameJsonType });
}
export function inheritNativeDataListScope(creation, host) {
    const scope = host.GetScopedRequirements(creation.ParentContext.RequirementsObject)?.ContextScope ?? emptyNativeContextScope;
    if (!(creation.ParentContext instanceof NativeListAgentContext)) {
        getRequiredNativeListAgentFrame(scope);
        return scope;
    }
    const definition = creation.ParentContext.State.ListDefinition
        ?? nativeExecutionStateError('Data List definition must be initialized or supplied by the parent before a child Agent is delegated.');
    const frame = createNativeListFrame(definition), index = scope.Frames.findIndex(item => nativeListObject(item).Kind === 'datalist');
    if (index < 0)
        return appendNativeContextFrame(scope, frame);
    const frames = [...scope.Frames];
    frames[index] = frame;
    return { ...scope, Frames: frames };
}
export function createNativeListChildRequirements(creation, host, state = null) {
    const requirements = createNativeListRootRequirements(creation.Task, host);
    const parent = host.GetScopedRequirements(creation.ParentContext.RequirementsObject)?.ContextScope ?? emptyNativeContextScope;
    let scope = appendNativeContextFrames(parent, creation.AdditionalContextFrames);
    if (state?.ListDefinition != null)
        scope = replaceOrAppendNativeContextFrame(scope, createNativeListFrame(state.ListDefinition));
    return { ...requirements, ContextScope: scope };
}
export class NativeListAgentContext extends NativeAgentContextRuntime {
    Host;
    static FrameKind = 'datalist';
    AgentType = 'ListAgent';
    constructor(execution, requirements, state, Host) {
        super(execution, requirements, state, Host.RequirementsType, Host.StateType, Host.HashContext, Host.InstructionSerializer);
        this.Host = Host;
    }
    get IsCreateContinuation() { return this.State.ListDefinition !== null && this.Requirements.Operation !== null && ordinalIgnoreCaseKey(this.Requirements.Operation) === 'CREATE'; }
    BuildModelInstructions(snapshot) {
        const definition = this.State.ListDefinition;
        const requirements = definition === null ? this.Requirements : { ...this.Requirements, ContextScope: replaceOrAppendNativeContextFrame(this.Requirements.ContextScope, createNativeListFrame(definition)) };
        let inherited = this.BuildModelInstructionsFor(snapshot, requirements);
        if (definition !== null) {
            inherited += '\n\nAn existing Data List definition is loaded in Context. Treat this work as targeted updates to that definition: use its stable IDs, preserve unrelated state, and do not call list_initialize. Create a new entity or configuration only when it is required by the approved plan and is not already present.';
            if (this.IsCreateContinuation)
                inherited += '\n\nThis is a continuation of the same create operation after an interruption, not a new request to revise completed objects. Reconcile the approved plan against the loaded definition before scheduling work. A Form, view, Public Form, workflow mapping, or notification already present in the definition is completed: do not create, delegate, or update it merely to replay the creation plan. Continue only missing requested artifacts and final validation. Change a completed object only when an explicit approved requirement is still absent from its current definition.';
        }
        return inherited;
    }
}
export function createNativeListContextRegistration(host) {
    return new NativeAgentContextRegistrationRuntime('ListAgent', (execution, requirements, state) => new NativeListAgentContext(execution, requirements, state, host), () => new NativeListAgentState(host), {
        requirementsType: host.RequirementsType, stateType: host.StateType, getRuntimeTypeName: value => host.GetRuntimeTypeName(value),
        rootRequirementsFactory: task => createNativeListRootRequirements(task, host),
        childRequirementsFactory: creation => createNativeListChildRequirements(creation, host),
        restoredChildRequirementsFactory: (creation, state) => createNativeListChildRequirements(creation, host, state),
        stateContextIs: (context) => context instanceof NativeListAgentContext,
        artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
    });
}
