import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, deserializeNativeJson, serializeNativeJson, nativeContextScopeChainJsonType, nativeApplicationScopeJsonType, nativeListObject as n, mapNativeListSequence, nativeListEnumerable, readNativeServicePortalAgentRequirements, writeNativeServicePortalAgentRequirements, readNativeServicePortalAgentState, writeNativeServicePortalAgentState, nativePortalUserFormOperationJsonType, NativeServicePortalResumeDefinition, readNativeServicePortalUserFormChanges, nativeServicePortalBasicInput } from '../core/index.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, appendNativeContextFrames } from './native-context-scope.js';
const string = { kind: 'string' }, element = { kind: 'json-element' };
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
export class NativeServicePortalAgentRequirements {
    ContextScope;
    Context;
    ExistingPortal;
    UploadedImages;
    ApprovedDomain;
    ApprovedType;
    ApprovedStatus;
    ApprovedSections;
    constructor(values = {}) {
        this.ContextScope = values.ContextScope === undefined ? emptyNativeContextScope : values.ContextScope;
        this.Context = values.Context === undefined ? new NativeJsonDictionary(element) : values.Context;
        this.ExistingPortal = values.ExistingPortal === undefined ? null : values.ExistingPortal;
        this.UploadedImages = values.UploadedImages === undefined ? [] : values.UploadedImages;
        this.ApprovedDomain = values.ApprovedDomain === undefined ? null : values.ApprovedDomain;
        this.ApprovedType = values.ApprovedType === undefined ? null : values.ApprovedType;
        this.ApprovedStatus = values.ApprovedStatus === undefined ? null : values.ApprovedStatus;
        this.ApprovedSections = values.ApprovedSections === undefined ? null : values.ApprovedSections;
    }
}
export class NativeServicePortalAgentState {
    PortalConfiguration;
    AppliedChildArtifacts;
    PendingForms;
    UserFormIds;
    CompletedUserFormKeys;
    ExecutionScope;
    SavedConfiguration;
    NativeCreation;
    NativeCreateStarted;
    InitializationInput;
    SectionInputs;
    DeferredSectionInputs;
    PendingWrites;
    ScopedResourceWrite;
    SavedObjects;
    ExecutionResult;
    #bindings;
    constructor(bindings, values = {}) {
        this.#bindings = bindings;
        this.PortalConfiguration = values.PortalConfiguration === undefined ? null : values.PortalConfiguration;
        this.AppliedChildArtifacts = values.AppliedChildArtifacts === undefined ? new NativeJsonDictionary(string) : values.AppliedChildArtifacts;
        this.PendingForms = values.PendingForms === undefined ? new NativeJsonDictionary(nativePortalUserFormOperationJsonType) : values.PendingForms;
        this.UserFormIds = values.UserFormIds === undefined ? new NativeJsonDictionary(string) : values.UserFormIds;
        this.CompletedUserFormKeys = values.CompletedUserFormKeys === undefined ? [] : values.CompletedUserFormKeys;
        this.ExecutionScope = values.ExecutionScope === undefined ? null : values.ExecutionScope;
        this.SavedConfiguration = values.SavedConfiguration === undefined ? null : values.SavedConfiguration;
        this.NativeCreation = values.NativeCreation === undefined ? null : values.NativeCreation;
        this.NativeCreateStarted = values.NativeCreateStarted === undefined ? false : values.NativeCreateStarted;
        this.InitializationInput = values.InitializationInput === undefined ? null : values.InitializationInput;
        this.SectionInputs = values.SectionInputs === undefined ? new NativeJsonDictionary(element) : values.SectionInputs;
        this.DeferredSectionInputs = values.DeferredSectionInputs === undefined ? new NativeJsonDictionary(element) : values.DeferredSectionInputs;
        this.PendingWrites = values.PendingWrites === undefined ? new NativeJsonDictionary(element) : values.PendingWrites;
        this.ScopedResourceWrite = values.ScopedResourceWrite === undefined ? false : values.ScopedResourceWrite;
        this.SavedObjects = values.SavedObjects === undefined ? [] : values.SavedObjects;
        this.ExecutionResult = values.ExecutionResult === undefined ? null : values.ExecutionResult;
    }
    get SaveStatus() { return n(this.PendingWrites).size > 0 ? 'pending_confirmation' : n(this.SavedObjects).length > 0 ? 'saved_verified' : 'already_matches'; }
    get Definition() {
        return this.ExecutionResult !== null ? new NativeJsonElement(serializeNativeJson(this.ExecutionResult, this.#bindings.JsonTypes.ExecutionResult, 'context'), { maxDepth: 224 })
            : this.PortalConfiguration !== null || this.NativeCreateStarted ? this.CreateResumeDefinition() : null;
    }
    CreateResumeDefinition() {
        return new NativeJsonElement(serializeNativeJson(new NativeServicePortalResumeDefinition(this), this.#bindings.JsonTypes.ResumeDefinition, 'context'), { maxDepth: 224 });
    }
    WithDefinition(definition) {
        const resume = definition.tryGetProperty('ResumeState');
        if (resume !== undefined)
            return createNativeServicePortalAgentStateType(this.#bindings).deserialize(resume.getRawText()) ?? invalid('The Portal resume state is invalid.');
        const portal = deserializeNativeJson(definition.getRawText(), this.#bindings.JsonTypes.PortalDefinition, 'context') ?? invalid('The Portal draft is invalid.');
        return new NativeServicePortalAgentState(this.#bindings, { ...this, PortalConfiguration: this.#bindings.MaterializeClrValue(portal, this.#bindings.JsonTypes.PortalDefinition) });
    }
}
export function createNativeServicePortalAgentRequirementsType(bindings) {
    const types = bindings.JsonTypes;
    return { name: 'ServicePortalAgentRequirements', is: (value) => value instanceof NativeServicePortalAgentRequirements,
        scopedRequirements: value => value, serialize: value => writeNativeServicePortalAgentRequirements(value, types), deserialize: json => {
            const value = readNativeServicePortalAgentRequirements(json, types);
            if (value === null)
                return null;
            return materializeRequirements(value, bindings);
        } };
}
function materializeRequirements(value, bindings) {
    const types = bindings.JsonTypes;
    return new NativeServicePortalAgentRequirements({ ...value,
        ContextScope: bindings.MaterializeClrValue(value.ContextScope, nativeContextScopeChainJsonType),
        ExistingPortal: bindings.MaterializeClrValue(value.ExistingPortal, types.PortalDefinition),
        UploadedImages: bindings.MaterializeClrValue(value.UploadedImages, { kind: 'array', element: types.ImageAttachment, collection: 'System.Collections.Generic.IReadOnlyList`1' }),
        ApprovedSections: bindings.MaterializeClrValue(value.ApprovedSections, types.Sections) });
}
export function createNativeServicePortalAgentStateType(bindings) {
    const types = bindings.JsonTypes;
    return { name: 'ServicePortalAgentState', is: (value) => value instanceof NativeServicePortalAgentState,
        serialize: value => writeNativeServicePortalAgentState(value, types), deserialize: json => {
            const value = readNativeServicePortalAgentState(json, types);
            if (value === null)
                return null;
            return new NativeServicePortalAgentState(bindings, { ...value,
                PortalConfiguration: bindings.MaterializeClrValue(value.PortalConfiguration, types.PortalDefinition),
                ExecutionScope: bindings.MaterializeClrValue(value.ExecutionScope, nativeApplicationScopeJsonType),
                SavedConfiguration: bindings.MaterializeClrValue(value.SavedConfiguration, types.PortalDefinition), NativeCreation: bindings.MaterializeClrValue(value.NativeCreation, types.PortalDefinition),
                SavedObjects: bindings.MaterializeClrValue(value.SavedObjects, { kind: 'array', element: types.SavedObject, collection: 'System.Collections.Generic.IReadOnlyList`1' }),
                ExecutionResult: bindings.MaterializeClrValue(value.ExecutionResult, types.ExecutionResult) });
        } };
}
const existingFormsJsonType = { kind: 'array', element: { kind: 'object', name: 'System.AnonymousType', members: [
            { name: 'formId', type: string }, { name: 'title', type: string },
        ] }, collection: 'System.Collections.Generic.IEnumerable`1' };
/** Entire original Context, registration, instruction and completion branches over the sole SDK. */
export class NativeServicePortalAgentContext extends NativeAgentContextRuntime {
    Bindings;
    AgentType = 'ServicePortalAgent';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, createNativeServicePortalAgentRequirementsType(Bindings), createNativeServicePortalAgentStateType(Bindings), Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.Bindings = Bindings;
    }
    BuildModelInstructions(snapshot) {
        let instructions = super.BuildModelInstructions(snapshot);
        if (this.State.ExecutionResult !== null)
            return instructions + '\n\nAll approved Portal object writes and validation already completed. '
                + 'Finish from the retained execution result; do not regenerate forms or replay creation/configuration tools.';
        const input = this.State.InitializationInput;
        if (input !== null) {
            const resume = this.Requirements.ApprovedSections?.Basic != null ? '\n\nResume with service_portal_initialize without arguments, then complete only pending/requested forms.'
                : '\n\nResume with service_portal_initialize using this fixed input, then complete only pending/requested forms.\n' + nativeServicePortalBasicInput(input, this.Bindings.JsonDomHashContext, this.Bindings.DefaultJsonNodeSerialization).getRawText();
            const forms = this.State.PortalConfiguration?.PortalUser?.Forms;
            const existing = forms == null ? null : mapNativeListSequence(forms, form => ({ formId: n(form).LayoutId, title: n(form).Title }));
            instructions += resume + '\nExisting forms (reuse these IDs): ' + this.Bindings.SerializeEnumerable(existing, existingFormsJsonType, 'context')
                + '\nPending forms: ' + serializeNativeJson(this.State.PendingForms, { kind: 'dictionary', value: nativePortalUserFormOperationJsonType, collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal' }, 'context');
        }
        if (this.Requirements.ApprovedSections?.UserForms != null) {
            const forms = readNativeServicePortalUserFormChanges(this.Requirements.ApprovedSections), completed = this.State.CompletedUserFormKeys;
            const keys = (function* () {
                for (const form of forms) {
                    const key = n(form).Key;
                    let contains = false;
                    for (const item of nativeListEnumerable(completed))
                        if (item === key) {
                            contains = true;
                            break;
                        }
                    if (!contains)
                        yield n(form).Key;
                }
            })();
            instructions += '\nApproved pending PortalUser form keys, in order: ' + this.Bindings.SerializeEnumerable(keys, { kind: 'array', element: string, collection: 'System.Collections.Generic.IEnumerable`1' }, 'default');
        }
        return instructions;
    }
    EnsureReadyToComplete() {
        if (this.State.PortalConfiguration === null)
            invalid('portal_user_not_initialized: Initialize the portal before finishing.');
        if (this.State.SavedConfiguration === null || n(this.State.PendingWrites).size > 0 || this.State.ExecutionResult === null)
            invalid('portal_save_incomplete: Verify all object writes before finishing.');
        if (n(this.State.PendingForms).size > 0)
            invalid('portal_user_forms_pending: Complete the pending PortalUser forms before finishing.');
    }
    static CreateRegistration(bindings) {
        const StateConstructor = class extends NativeServicePortalAgentState {
            constructor() { super(bindings); }
        };
        return NativeAgentContextRegistrationRuntime.Create('ServicePortalAgent', (execution, requirements, state) => new NativeServicePortalAgentContext(execution, requirements, state, bindings), StateConstructor, { requirementsType: createNativeServicePortalAgentRequirementsType(bindings), stateType: createNativeServicePortalAgentStateType(bindings),
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value), stateContextIs: context => bindings.IsServicePortalStateContext(context),
            rootRequirementsFactory: () => new NativeServicePortalAgentRequirements(), childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings),
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition });
    }
    static CreateChildRequirements(creation, bindings) {
        const input = deserializeNativeJson(creation.Task.TaskInput, bindings.JsonTypes.ExecutionInput, 'context');
        if (input === null)
            invalid('Missing Service Portal execution input.');
        const raw = n(input).Requirements;
        const requirements = raw === null ? null : materializeRequirements(raw, bindings);
        const scoped = bindings.ScopedRequirements(creation.ParentContext.RequirementsObject), inherited = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        return new NativeServicePortalAgentRequirements({ ...n(requirements), ContextScope: appendNativeContextFrames(appendNativeContextFrames(n(inherited), n(n(requirements).ContextScope).Frames), creation.AdditionalContextFrames) });
    }
}
