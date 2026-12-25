import "./main-part24-native-builder-tool-platform.js";
import { NativeAIToolExecutionPolicy } from "./main-part24-native-builder-tool-platform.js";
import { nativeChildRequired, nativeChildNotNull } from "./main-part17-native-child-errors.js";
import { NativeChildRuntimeError, isBuilderWhitespace, NativeJsonElement, trimBuilderWhitespace } from "./main-part0.js";


// dist/runtime/native-builder-tool.js
var NativeAIBuilderTool = class {
  Platform;
  defaultPolicy;
  constructor(Platform) {
    this.Platform = Platform;
    this.defaultPolicy = Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy());
  }
  get Policy() {
    return this.defaultPolicy;
  }
  get AgentContextType() {
    return null;
  }
  get SerializerOptions() {
    return null;
  }
  get InputSchemaJson() {
    return null;
  }
  get StrictFunctionCalling() {
    return false;
  }
  get ValidateTopLevelArguments() {
    return false;
  }
  GetInputSchemaJson(_context) {
    return this.InputSchemaJson;
  }
  CreateContinuationHandler(_context) {
    return null;
  }
  DescribeEvent(call, argumentPaths) {
    return describeNativeBuilderToolEvent(this.Platform, call, argumentPaths);
  }
  CreateRegistration() {
    var _this = this;
    const name = this.Name, eventDisplayName = this.EventDisplayName, description2 = this.Description, policy2 = this.Policy, serializerOptions = this.SerializerOptions, strictFunctionCalling = this.StrictFunctionCalling, validateTopLevelArguments = this.ValidateTopLevelArguments;
    nativeChildRequired(name, "name");
    nativeChildRequired(eventDisplayName, "eventDisplayName");
    nativeChildRequired(description2, "description");
    nativeChildNotNull(policy2, "policy");
    return this.Platform.MaterializeRegistration({
      OnDemand: false,
      Name: name,
      EventDisplayName: eventDisplayName,
      AgentContextType: this.AgentContextType,
      Policy: policy2,
      ContinuationFactory: function(context2) {
        return _this.CreateContinuationHandler(context2);
      },
      EventDescriptionFactory: function(call) {
        return _this.CreateEventDescription(call);
      },
      Factory: function(context2) {
        nativeChildNotNull(context2, "context");
        const handler = _this.CreateHandler(context2);
        if (handler == null)
          throw new NativeChildRuntimeError("InvalidOperationException", "AI Builder Tool '".concat(name, "' returned a null handler."));
        return _this.Platform.CreateFunction(handler, name, description2, serializerOptions, _this.GetInputSchemaJson(context2), strictFunctionCalling, validateTopLevelArguments);
      },
      ConnectionCredentialContinuation: null
    });
  }
};
function describeNativeBuilderToolEvent(platform, call, argumentPaths) {
  if (argumentPaths == null || argumentPaths.length === 0)
    return null;
  nativeChildNotNull(call, "call");
  const details = [];
  for (const path of argumentPaths) {
    const part = tryFormatNativeBuilderToolEventArgument(platform, call, path);
    if (part !== null) {
      details.push(part);
      if (details.length === 3)
        break;
    }
  }
  return details.length === 0 ? null : details.join(", ");
}
function tryFormatNativeBuilderToolEventArgument(platform, call, path) {
  if (platform.GetCallArguments(call) === null || path == null || isBuilderWhitespace(path))
    return null;
  const segments = path.split(".").filter(function(segment) {
    return segment.length !== 0;
  });
  if (segments.length === 0)
    return null;
  const arguments_ = platform.GetCallArguments(call);
  if (arguments_ === null)
    throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
  const found = platform.TryGetCallArgument(arguments_, segments[0]);
  if (!found.Found || found.Value == null)
    return null;
  let element6;
  try {
    element6 = found.Value instanceof NativeJsonElement ? found.Value : platform.SerializeDefaultToElement(found.Value);
  } catch (error2) {
    if (platform.IsJsonException(error2) || platform.IsNotSupportedException(error2))
      return null;
    throw error2;
  }
  for (let at = 1; at < segments.length; at++) {
    if (element6.valueKind !== "Object")
      return null;
    const child3 = element6.tryGetProperty(segments[at]);
    if (child3 === void 0)
      return null;
    element6 = child3;
  }
  let text6;
  switch (element6.valueKind) {
    case "String":
      text6 = element6.getString();
      break;
    case "Number":
    case "True":
    case "False":
      text6 = element6.getRawText();
      break;
    case "Array":
      text6 = "".concat(element6.getArrayLength(), " items");
      break;
    case "Object": {
      let count = 0;
      for (const _property of element6.enumerateObject())
        count++;
      text6 = "".concat(count, " fields");
      break;
    }
    default:
      text6 = null;
  }
  if (text6 === null || isBuilderWhitespace(text6))
    return null;
  let normalized = trimBuilderWhitespace(text6.replace(/\r\n|[\r\n\f\u0085\u2028\u2029]/g, " "));
  if (normalized.length > 80)
    normalized = normalized.slice(0, 79) + "…";
  return "".concat(segments.at(-1), "=").concat(normalized);
}
export { NativeAIBuilderTool };
