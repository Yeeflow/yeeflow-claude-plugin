import { NativeAgentArtifactSource } from '../contracts/native-context-scope.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChatAgentContext } from './native-chat-agent-context.js';
import { NativeAgentContextRuntime, NativeAgentContextRegistrationRuntime, emptyNativeContextScope, createNativeContextFrame, appendNativeContextFrame, appendNativeContextFrames } from './native-context-scope.js';
import { nativeChildArgument, nativeExecutionStateError } from './native-child-errors.js';
import { getRequiredCurrentListId, nativeDataListFieldBatchContextFrameValue, nativeListObject as n, readNativeDataListDefinition } from '../core/index.js';
/** Entire original DataListFieldBatchAddAgentRequirements record. */
export class NativeDataListFieldBatchAddAgentRequirements {
    ListId;
    ContextScope;
    constructor(ListId, ContextScope) {
        this.ListId = ListId;
        this.ContextScope = ContextScope;
    }
}
/** Both original state members and explicit IState operations, using the actual whole DataListDefinition Context codec. */
export class NativeDataListFieldBatchAddAgentState {
    DefinitionType;
    ListDefinition;
    AddedFieldIds;
    constructor(DefinitionType, values = {}) {
        this.DefinitionType = DefinitionType;
        const state = { ListDefinition: null, AddedFieldIds: [], ...values };
        this.ListDefinition = state.ListDefinition;
        this.AddedFieldIds = state.AddedFieldIds;
    }
    get Definition() {
        return this.ListDefinition === null ? null : new NativeJsonElement(this.DefinitionType.serialize(this.ListDefinition), { maxDepth: 224 });
    }
    WithDefinition(definition) {
        const value = readNativeDataListDefinition(definition.getRawText(), this.DefinitionType)
            ?? nativeExecutionStateError('Data List field-add definition must be a valid DataListDefinition object.');
        return new NativeDataListFieldBatchAddAgentState(this.DefinitionType, { ListDefinition: value, AddedFieldIds: this.AddedFieldIds });
    }
}
/** Complete original DataListFieldBatchAddAgentContext, including registration and its child-only requirements factory. */
export class NativeDataListFieldBatchAddAgentContext extends NativeAgentContextRuntime {
    Bindings;
    static FrameKind = 'datalist';
    constructor(execution, requirements, state, Bindings) {
        super(execution, requirements, state, Bindings.RequirementsType, Bindings.StateType, Bindings.JsonDomHashContext, Bindings.InstructionSerializer);
        this.Bindings = Bindings;
    }
    get AgentType() { return 'DataListFieldBatchAddAgent'; }
    static CreateRegistration(bindings) {
        return new NativeAgentContextRegistrationRuntime('DataListFieldBatchAddAgent', (execution, requirements, state) => new NativeDataListFieldBatchAddAgentContext(execution, requirements, state, bindings), () => new NativeDataListFieldBatchAddAgentState(bindings.DefinitionType), {
            requirementsType: bindings.RequirementsType, stateType: bindings.StateType,
            getRuntimeTypeName: value => bindings.GetRuntimeTypeName(value),
            childRequirementsFactory: creation => this.CreateChildRequirements(creation, bindings),
            stateContextIs: context => context instanceof NativeDataListFieldBatchAddAgentContext,
            artifactSource: NativeAgentArtifactSource.ContextStateDefinition,
        });
    }
    static CreateChildRequirements(creation, bindings) {
        const parent = n(creation).ParentContext;
        if (!(parent instanceof NativeChatAgentContext) || parent.AgentType !== 'DataListFieldChatAgent')
            nativeChildArgument('DataListFieldBatchAddAgent must be delegated by its Data List field chat.', 'creation');
        const listId = getRequiredCurrentListId(parent.Requirements.Context);
        const definition = this.ReadInitialDefinition(creation.InitialDefinition, bindings.DefinitionType);
        if (n(definition.ListInfo).ListId !== listId)
            nativeChildArgument('DataListFieldBatchAddAgent InitialDefinition does not match durable Context.currentListId.', 'creation');
        const scoped = bindings.GetScopedRequirements(creation.ParentContext.RequirementsObject), parentScope = scoped === null ? emptyNativeContextScope : scoped.ContextScope;
        const scope = appendNativeContextFrames(appendNativeContextFrame(parentScope, createNativeContextFrame(this.FrameKind, listId, nativeDataListFieldBatchContextFrameValue({ ListInfo: definition.ListInfo, Fields: definition.Fields }))), creation.AdditionalContextFrames);
        return new NativeDataListFieldBatchAddAgentRequirements(listId, scope);
    }
    static ReadInitialDefinition(initialDefinition, definitionType) {
        if (initialDefinition === null)
            nativeChildArgument('DataListFieldBatchAddAgent requires an InitialDefinition containing listInfo and fields.', 'initialDefinition');
        return readNativeDataListDefinition(initialDefinition.getRawText(), definitionType)
            ?? nativeChildArgument('DataListFieldBatchAddAgent InitialDefinition must be a valid DataListDefinition object.', 'initialDefinition');
    }
}
