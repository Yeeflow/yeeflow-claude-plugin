import { NativeChildRuntimeError } from './native-child-error.js';
export var NativeChildAgentStartMode;
(function (NativeChildAgentStartMode) {
    NativeChildAgentStartMode[NativeChildAgentStartMode["ResumeFromDraft"] = 0] = "ResumeFromDraft";
    NativeChildAgentStartMode[NativeChildAgentStartMode["ExecuteApprovedPlan"] = 1] = "ExecuteApprovedPlan";
})(NativeChildAgentStartMode || (NativeChildAgentStartMode = {}));
export const nativeAgentResourceBinding = (values) => ({ OutcomeSchemaPath: 'schemas/orchestration/agent-outcome.schema.json', ResultSchemaPath: null, PreloadedResourcePaths: [], InstructionResourcePaths: [], InstructionResourceProjection: null, AllowedResourceScopes: [], ...values });
export var NativeAgentExecutionMode;
(function (NativeAgentExecutionMode) {
    NativeAgentExecutionMode[NativeAgentExecutionMode["Inline"] = 1] = "Inline";
    NativeAgentExecutionMode[NativeAgentExecutionMode["Durable"] = 2] = "Durable";
})(NativeAgentExecutionMode || (NativeAgentExecutionMode = {}));
export var NativeAgentContinuationMode;
(function (NativeAgentContinuationMode) {
    NativeAgentContinuationMode[NativeAgentContinuationMode["WaitForResult"] = 1] = "WaitForResult";
    NativeAgentContinuationMode[NativeAgentContinuationMode["ContinueImmediately"] = 2] = "ContinueImmediately";
})(NativeAgentContinuationMode || (NativeAgentContinuationMode = {}));
export var NativeAgentChildResultMode;
(function (NativeAgentChildResultMode) {
    NativeAgentChildResultMode[NativeAgentChildResultMode["ApplyToParent"] = 1] = "ApplyToParent";
    NativeAgentChildResultMode[NativeAgentChildResultMode["ReturnToParent"] = 2] = "ReturnToParent";
})(NativeAgentChildResultMode || (NativeAgentChildResultMode = {}));
export var NativeAgentPlanningMode;
(function (NativeAgentPlanningMode) {
    NativeAgentPlanningMode[NativeAgentPlanningMode["Disabled"] = 0] = "Disabled";
    NativeAgentPlanningMode[NativeAgentPlanningMode["Required"] = 1] = "Required";
    NativeAgentPlanningMode[NativeAgentPlanningMode["Optional"] = 2] = "Optional";
})(NativeAgentPlanningMode || (NativeAgentPlanningMode = {}));
export var NativeAgentPlanFormat;
(function (NativeAgentPlanFormat) {
    NativeAgentPlanFormat[NativeAgentPlanFormat["Markdown"] = 1] = "Markdown";
    NativeAgentPlanFormat[NativeAgentPlanFormat["Structured"] = 2] = "Structured";
})(NativeAgentPlanFormat || (NativeAgentPlanFormat = {}));
export var NativeAgentPlanConfirmationMode;
(function (NativeAgentPlanConfirmationMode) {
    NativeAgentPlanConfirmationMode[NativeAgentPlanConfirmationMode["None"] = 0] = "None";
    NativeAgentPlanConfirmationMode[NativeAgentPlanConfirmationMode["User"] = 1] = "User";
})(NativeAgentPlanConfirmationMode || (NativeAgentPlanConfirmationMode = {}));
export var NativeAgentPlanExecutionMode;
(function (NativeAgentPlanExecutionMode) {
    NativeAgentPlanExecutionMode[NativeAgentPlanExecutionMode["Sequential"] = 1] = "Sequential";
})(NativeAgentPlanExecutionMode || (NativeAgentPlanExecutionMode = {}));
export var NativeAgentConversationMode;
(function (NativeAgentConversationMode) {
    NativeAgentConversationMode[NativeAgentConversationMode["MainChat"] = 1] = "MainChat";
    NativeAgentConversationMode[NativeAgentConversationMode["TaskLocal"] = 2] = "TaskLocal";
})(NativeAgentConversationMode || (NativeAgentConversationMode = {}));
export var NativeAgentOutputMode;
(function (NativeAgentOutputMode) {
    NativeAgentOutputMode[NativeAgentOutputMode["User"] = 1] = "User";
    NativeAgentOutputMode[NativeAgentOutputMode["ParentAgent"] = 2] = "ParentAgent";
})(NativeAgentOutputMode || (NativeAgentOutputMode = {}));
export const nativeChildAgentDefinition = (values) => ({ Instructions: '', Resources: null, ConversationMode: NativeAgentConversationMode.TaskLocal, OutputMode: NativeAgentOutputMode.ParentAgent,
    Planning: { Mode: NativeAgentPlanningMode.Disabled, SchemaPath: null, Format: NativeAgentPlanFormat.Structured, ConfirmationMode: NativeAgentPlanConfirmationMode.None, ExecutionMode: NativeAgentPlanExecutionMode.Sequential }, Model: { MaxOutputTokens: null, UseStreaming: null }, ToolNames: [], Capabilities: [], ToolExposure: null, ChildAgents: [], OutputArtifactType: 'agent-result', OutputSchemaVersion: '1.0', MaxChildTasks: 20, ExecutionMode: NativeAgentExecutionMode.Durable, DefaultContinuationMode: NativeAgentContinuationMode.WaitForResult, ...values });
export const nativeAllowedChildAgentTypes = (definition) => definition.ChildAgents.filter(b => b.Enabled && b.AllowInPlan).map(b => b.AgentType);
export const nativeAgentHasCapability = (definition, capability) => definition.Capabilities.includes(capability);
export const nativeAgentPlanningEnabled = (planning) => planning.Mode === NativeAgentPlanningMode.Required || planning.Mode === NativeAgentPlanningMode.Optional;
export const nativeAgentResolveStreaming = (model, conversationMode, hostDefault = null) => model.UseStreaming ?? hostDefault ?? conversationMode === NativeAgentConversationMode.MainChat;
export const nativeChildAgentRequest = (values) => ({ ReservedRunId: null, DisplayTitle: null, TargetObjectKey: null, InitialDefinition: null, Resources: null, StartMode: NativeChildAgentStartMode.ResumeFromDraft, OperationKey: null, AdditionalContextFrames: [], ResumeData: null, ...values });
export class NativeChildAgentSequence {
    Items;
    constructor(Items) {
        this.Items = Items;
    }
    static fromRunIds(ids) {
        // The original secondary constructor evaluates Enumerable.Select before entering the record constructor.
        if (ids == null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        return new NativeChildAgentSequence(ids.map(RunId => ({ RunId, ResumeData: null, RetryIdentity: null })));
    }
    get ChildRunIds() {
        if (this.Items == null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        return this.Items.map(item => {
            if (item == null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return item.RunId;
        });
    }
}
