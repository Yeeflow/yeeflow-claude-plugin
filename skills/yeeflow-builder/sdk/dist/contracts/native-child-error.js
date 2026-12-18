/** The single shared exception identity used by Task/Context contracts and their runtime operations. */
export class NativeChildRuntimeError extends Error {
    exceptionType;
    code;
    parameterName;
    isTransient;
    nativeMessage;
    constructor(exceptionType, message, code = null, parameterName = null, isTransient = false) {
        super(message);
        this.exceptionType = exceptionType;
        this.code = code;
        this.parameterName = parameterName;
        this.isTransient = isTransient;
        this.nativeMessage = message;
    }
}
