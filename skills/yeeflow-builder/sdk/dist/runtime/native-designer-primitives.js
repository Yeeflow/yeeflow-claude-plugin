import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonSerializerError } from '../core/index.js';
export function nativeDesignerExceptionMatches(error, family, primitives) {
    if (error instanceof NativeJsonParseError && family === 'JsonException')
        return true;
    if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError) {
        const type = error.exceptionType;
        if (type === family || family === 'JsonException' && type === 'JsonReaderException'
            || family === 'ArgumentException' && (type === 'ArgumentNullException' || type === 'ArgumentOutOfRangeException')
            || family === 'InvalidOperationException' && type === 'ObjectDisposedException')
            return true;
    }
    return primitives.ExceptionIs(error, family);
}
