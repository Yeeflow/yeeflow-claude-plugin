/** Complete original AIToolExecutionPolicy record. Timeout retains the actual CLR TimeSpan identity. */
export class NativeAIToolExecutionPolicy {
    RequiresUserApproval;
    IsIdempotent;
    CanRunInline;
    Timeout;
    constructor(RequiresUserApproval = false, IsIdempotent = true, CanRunInline = true, Timeout = null) {
        this.RequiresUserApproval = RequiresUserApproval;
        this.IsIdempotent = IsIdempotent;
        this.CanRunInline = CanRunInline;
        this.Timeout = Timeout;
    }
}
