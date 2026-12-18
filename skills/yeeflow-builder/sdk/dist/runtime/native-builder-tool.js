import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildRequired } from './native-child-errors.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
/** Full original AIBuilderTool base. One reusable tool instance creates a strongly typed handler per execution. */
export class NativeAIBuilderTool {
    Platform;
    defaultPolicy;
    constructor(Platform) {
        this.Platform = Platform;
        this.defaultPolicy = Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy());
    }
    get Policy() { return this.defaultPolicy; }
    get AgentContextType() { return null; }
    get SerializerOptions() { return null; }
    get InputSchemaJson() { return null; }
    get StrictFunctionCalling() { return false; }
    get ValidateTopLevelArguments() { return false; }
    GetInputSchemaJson(_context) { return this.InputSchemaJson; }
    CreateContinuationHandler(_context) { return null; }
    DescribeEvent(call, argumentPaths) {
        return describeNativeBuilderToolEvent(this.Platform, call, argumentPaths);
    }
    CreateRegistration() {
        // Source reads every captured metadata getter before validating any of them.
        const name = this.Name, eventDisplayName = this.EventDisplayName, description = this.Description, policy = this.Policy, serializerOptions = this.SerializerOptions, strictFunctionCalling = this.StrictFunctionCalling, validateTopLevelArguments = this.ValidateTopLevelArguments;
        nativeChildRequired(name, 'name');
        nativeChildRequired(eventDisplayName, 'eventDisplayName');
        nativeChildRequired(description, 'description');
        nativeChildNotNull(policy, 'policy');
        return this.Platform.MaterializeRegistration({
            OnDemand: false, Name: name, EventDisplayName: eventDisplayName, AgentContextType: this.AgentContextType, Policy: policy,
            ContinuationFactory: context => this.CreateContinuationHandler(context),
            EventDescriptionFactory: call => this.CreateEventDescription(call),
            Factory: context => {
                nativeChildNotNull(context, 'context');
                const handler = this.CreateHandler(context);
                if (handler == null)
                    throw new NativeChildRuntimeError('InvalidOperationException', `AI Builder Tool '${name}' returned a null handler.`);
                return this.Platform.CreateFunction(handler, name, description, serializerOptions, this.GetInputSchemaJson(context), strictFunctionCalling, validateTopLevelArguments);
            },
            ConnectionCredentialContinuation: null,
        });
    }
}
/** Full Source DescribeEvent, including the lazy Where/Take(3) evaluation order. */
export function describeNativeBuilderToolEvent(platform, call, argumentPaths) {
    if (argumentPaths == null || argumentPaths.length === 0)
        return null;
    nativeChildNotNull(call, 'call');
    const details = [];
    for (const path of argumentPaths) {
        const part = tryFormatNativeBuilderToolEventArgument(platform, call, path);
        if (part !== null) {
            details.push(part);
            if (details.length === 3)
                break;
        }
    }
    return details.length === 0 ? null : details.join(', ');
}
function tryFormatNativeBuilderToolEventArgument(platform, call, path) {
    if (platform.GetCallArguments(call) === null || path == null || isBuilderWhitespace(path))
        return null;
    // RemoveEmptyEntries does not trim segments. Lookup uses the original dictionary's comparer.
    const segments = path.split('.').filter(segment => segment.length !== 0);
    if (segments.length === 0)
        return null;
    const arguments_ = platform.GetCallArguments(call);
    if (arguments_ === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const found = platform.TryGetCallArgument(arguments_, segments[0]);
    if (!found.Found || found.Value == null)
        return null;
    let element;
    try {
        element = found.Value instanceof NativeJsonElement ? found.Value : platform.SerializeDefaultToElement(found.Value);
    }
    catch (error) {
        if (platform.IsJsonException(error) || platform.IsNotSupportedException(error))
            return null;
        throw error;
    }
    for (let at = 1; at < segments.length; at++) {
        if (element.valueKind !== 'Object')
            return null;
        const child = element.tryGetProperty(segments[at]);
        if (child === undefined)
            return null;
        element = child;
    }
    let text;
    switch (element.valueKind) {
        case 'String':
            text = element.getString();
            break;
        case 'Number':
        case 'True':
        case 'False':
            text = element.getRawText();
            break;
        case 'Array':
            text = `${element.getArrayLength()} items`;
            break;
        case 'Object': {
            let count = 0;
            for (const _property of element.enumerateObject())
                count++;
            text = `${count} fields`;
            break;
        }
        default: text = null;
    }
    if (text === null || isBuilderWhitespace(text))
        return null;
    // .NET ReplaceLineEndings recognizes CRLF as one line ending, plus CR/LF/FF/NEL/LS/PS.
    let normalized = trimBuilderWhitespace(text.replace(/\r\n|[\r\n\f\u0085\u2028\u2029]/g, ' '));
    // CLR String.Length/range measure UTF-16 code units, including an unpaired surrogate at the boundary.
    if (normalized.length > 80)
        normalized = normalized.slice(0, 79) + '…';
    return `${segments.at(-1)}=${normalized}`;
}
