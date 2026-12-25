import "./main-part16-standalone-workflow-layout.js";
import { NativeChildRuntimeError, isBuilderWhitespace } from "./main-part0.js";


// dist/runtime/native-child-errors.js
var nativeExecutionStateError = function(message) {
  throw new NativeChildRuntimeError("AIExecutionStateException", message, "AI_EXECUTION_INVALID_STATE");
};
var nativeChildConfigurationError = function(message) {
  throw new NativeChildRuntimeError("AIBuilderConfigurationException", message, "AI_CONFIGURATION_INVALID");
};
var nativeChildValidationError = function(message) {
  throw new NativeChildRuntimeError("AIBuilderValidationException", message, "AI_INVALID_REQUEST");
};
function nativeChildNotNull(value, name) {
  if (value == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter '".concat(name, "')"), null, name);
}
function nativeChildRequired(value, name) {
  if (value == null)
    throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter '".concat(name, "')"), null, name);
  if (isBuilderWhitespace(value))
    throw new NativeChildRuntimeError("ArgumentException", "The value cannot be an empty string or composed entirely of whitespace. (Parameter '".concat(name, "')"), null, name);
}
function nativeChildArgument(message, name) {
  throw new NativeChildRuntimeError("ArgumentException", message + (name === void 0 ? "" : " (Parameter '".concat(name, "')")), null, name ?? null);
}
export { nativeChildArgument, nativeChildNotNull, nativeExecutionStateError, nativeChildConfigurationError, nativeChildValidationError, nativeChildRequired };
