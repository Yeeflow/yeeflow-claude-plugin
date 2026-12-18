import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
export { NativeChildRuntimeError } from '../contracts/native-child-error.js';
export const nativeExecutionStateError = (message) => { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); };
export const nativeChildConfigurationError = (message) => { throw new NativeChildRuntimeError('AIBuilderConfigurationException', message, 'AI_CONFIGURATION_INVALID'); };
export const nativeChildValidationError = (message) => { throw new NativeChildRuntimeError('AIBuilderValidationException', message, 'AI_INVALID_REQUEST'); };
export function nativeChildNotNull(value, name) { if (value == null)
    throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name); }
export function nativeChildRequired(value, name) {
    if (value == null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    if (isBuilderWhitespace(value))
        throw new NativeChildRuntimeError('ArgumentException', `The value cannot be an empty string or composed entirely of whitespace. (Parameter '${name}')`, null, name);
}
export function nativeChildArgument(message, name) { throw new NativeChildRuntimeError('ArgumentException', message + (name === undefined ? '' : ` (Parameter '${name}')`), null, name ?? null); }
