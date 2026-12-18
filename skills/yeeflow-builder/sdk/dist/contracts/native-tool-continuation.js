import { NativeTaskStatus } from './native-task-models.js';
import { NativeChildRuntimeError } from './native-child-error.js';
import { isBuilderWhitespace } from './text.js';
/** Source AIToolExecutionContext. Call retains the caller's complete FunctionCallContent identity. */
export class NativeAIToolExecutionContext {
    TenantId;
    ChatId;
    PlanId;
    RunId;
    AttemptNo;
    RunAsUserId;
    Call;
    constructor(values) {
        this.TenantId = values.TenantId === undefined ? 0n : values.TenantId;
        this.ChatId = values.ChatId === undefined ? null : values.ChatId;
        this.PlanId = values.PlanId === undefined ? 0n : values.PlanId;
        this.RunId = values.RunId === undefined ? 0n : values.RunId;
        this.AttemptNo = values.AttemptNo === undefined ? 0 : values.AttemptNo;
        this.RunAsUserId = values.RunAsUserId === undefined ? 0n : values.RunAsUserId;
        this.Call = values.Call;
    }
}
/** Complete Source AIChildAgentResult record; no member or referenced object is cloned. */
export class NativeAIChildAgentResult {
    Task;
    Status;
    Artifact;
    ErrorCode;
    ErrorMessage;
    ResumeData;
    StructuredOutcome;
    TerminalError;
    constructor(task, statusOrArtifact, artifact = null, errorCode = null, errorMessage = null, resumeData = null, structuredOutcome = null, terminalError = null) {
        // The secondary constructor evaluates task.Status before entering the primary constructor.
        const secondary = typeof statusOrArtifact !== 'number';
        if (secondary && task === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        const status = secondary ? task.Status : statusOrArtifact;
        this.Task = task;
        this.Status = status;
        this.Artifact = secondary ? statusOrArtifact : artifact;
        this.ErrorCode = errorCode;
        this.ErrorMessage = errorMessage;
        this.ResumeData = resumeData;
        this.StructuredOutcome = structuredOutcome;
        this.TerminalError = terminalError;
    }
    get IsSuccessful() { return this.Status === NativeTaskStatus.Completed; }
    get CompletionSummary() {
        if (!isBuilderWhitespace(this.Artifact?.Summary ?? '')) {
            // Source reads Artifact again after testing Artifact?.Summary.
            const artifact = this.Artifact;
            if (artifact === null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return artifact.Summary;
        }
        const outcome = this.StructuredOutcome;
        if (outcome !== null && outcome.valueKind === 'Object') {
            const summary = outcome.tryGetProperty('summary');
            if (summary !== undefined && summary.valueKind === 'String')
                return summary.getString();
        }
        return null;
    }
}
/** Complete Source AIToolResumeContext record, including the nullable external receipt. */
export class NativeAIToolResumeContext {
    Execution;
    AgentContext;
    ContinuationState;
    ChildResults;
    ExternalResult;
    constructor(Execution, AgentContext, ContinuationState, ChildResults, ExternalResult = null) {
        this.Execution = Execution;
        this.AgentContext = AgentContext;
        this.ContinuationState = ContinuationState;
        this.ChildResults = ChildResults;
        this.ExternalResult = ExternalResult;
    }
}
