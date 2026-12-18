import { NativeChildRuntimeError } from './native-child-error.js';
// Source Tools/Infrastructure/ToolExecutionResult.cs. Original CLR Int32 enum values.
export var NativeToolExecutionStatus;
(function (NativeToolExecutionStatus) {
    NativeToolExecutionStatus[NativeToolExecutionStatus["Completed"] = 0] = "Completed";
    NativeToolExecutionStatus[NativeToolExecutionStatus["Rejected"] = 1] = "Rejected";
    NativeToolExecutionStatus[NativeToolExecutionStatus["RequiresConfirmation"] = 2] = "RequiresConfirmation";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingExternalJob"] = 3] = "AwaitingExternalJob";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingSubAgent"] = 4] = "AwaitingSubAgent";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingChildAgents"] = 5] = "AwaitingChildAgents";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingTaskPlan"] = 6] = "AwaitingTaskPlan";
    NativeToolExecutionStatus[NativeToolExecutionStatus["Failed"] = 7] = "Failed";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingRecovery"] = 8] = "AwaitingRecovery";
    NativeToolExecutionStatus[NativeToolExecutionStatus["AwaitingUserInput"] = 9] = "AwaitingUserInput";
})(NativeToolExecutionStatus || (NativeToolExecutionStatus = {}));
/** DateTime? stays the actual caller-owned CLR type; no JS Date or DateTimeOffset substitute. */
export class NativeToolConfirmation {
    Title;
    Message;
    Data;
    ExpiresAt;
    constructor(Title, Message, Data = null, ExpiresAt = null) {
        this.Title = Title;
        this.Message = Message;
        this.Data = Data;
        this.ExpiresAt = ExpiresAt;
    }
}
/** One concrete value of the existing shared error DTO; its Source JSON names remain code/message/details. */
export class NativeToolExecutionErrorValue {
    Code;
    Message;
    Details;
    constructor(Code, Message, Details = null) {
        this.Code = Code;
        this.Message = Message;
        this.Details = Details;
    }
}
export class NativeToolRecoveryWait {
    ContinuationState;
    constructor(ContinuationState) {
        this.ContinuationState = ContinuationState;
    }
}
export class NativeToolChildAgentWaitItem {
    RunId;
    ResumeData;
    RetryIdentity;
    constructor(RunId, ResumeData = null, RetryIdentity = null) {
        this.RunId = RunId;
        this.ResumeData = ResumeData;
        this.RetryIdentity = RetryIdentity;
    }
}
export class NativeToolChildAgentWait {
    Items;
    ContinuationState;
    constructor(Items, ContinuationState) {
        this.Items = Items;
        this.ContinuationState = ContinuationState;
    }
    static fromRunIds(childRunIds, continuationState) {
        if (childRunIds == null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
        return new NativeToolChildAgentWait(childRunIds.map(RunId => new NativeToolChildAgentWaitItem(RunId)), continuationState);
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
