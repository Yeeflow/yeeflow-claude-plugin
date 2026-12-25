import "./main-part23-native-tool-execution-result.js";


// dist/runtime/native-builder-tool-platform.js
var NativeAIToolExecutionPolicy = class {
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
};
export { NativeAIToolExecutionPolicy };
