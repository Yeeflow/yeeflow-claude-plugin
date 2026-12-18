import { ProtocolError } from '../contracts/values.js';
/** Keeps the public ProtocolError identity while preserving the native exception text and category. */
export class NativeSchemaBuildError extends ProtocolError {
    nativeMessage;
    exceptionType;
    constructor(code, path, nativeMessage, exceptionType = 'JsonSchemaException') {
        super(code, path);
        this.nativeMessage = nativeMessage;
        this.exceptionType = exceptionType;
    }
}
