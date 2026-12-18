import { ProtocolError } from '../../../contracts/values.js';
/** Retain existing SDK codes while exposing the actual Builder validation diagnostic. */
export class FilterSourceError extends ProtocolError {
    sourceMessage;
    exceptionType;
    constructor(code, path, sourceMessage, exceptionType = 'System.ArgumentException') {
        super(code, path);
        this.sourceMessage = sourceMessage;
        this.exceptionType = exceptionType;
    }
}
/** Original CLR dereference failure; this is not a normal protocol validation error. */
export class NativeFilterNullReferenceError extends Error {
    exceptionType = 'System.NullReferenceException';
    constructor() { super('Object reference not set to an instance of an object.'); this.name = 'NullReferenceException'; }
}
