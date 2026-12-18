import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildNotNull, nativeChildRequired } from './native-child-errors.js';
/** Complete original AIBuilderToolFactory.Create overloads and its schema-generation business. */
export class NativeAIBuilderToolFactory {
    Platform;
    constructor(Platform) {
        this.Platform = Platform;
    }
    Create(method, name, description, serializerOptions = null, inputSchemaJson = null, strictFunctionCalling = false, validateTopLevelArguments = false) {
        nativeChildNotNull(method, 'method');
        nativeChildRequired(name, 'name');
        nativeChildRequired(description, 'description');
        if (serializerOptions !== null && !this.Platform.HasTypeInfoResolver(serializerOptions)) {
            serializerOptions = this.Platform.CloneSerializerOptions(serializerOptions);
            this.Platform.MakeSerializerOptionsReadOnly(serializerOptions, true);
        }
        const function_ = this.Platform.CreateAIFunction(method, {
            Name: name, Description: description, SerializerOptions: serializerOptions,
            JsonSchemaCreateOptions: { TransformSchemaNode: (context, node) => this.TransformSchemaNode(context, node) },
            AdditionalProperties: new Map([['strict', strictFunctionCalling]]),
            // Original ValueTask.FromResult keeps the exact ToolExecutionResult/StructData object identity.
            MarshalResult: (result, _context, _cancellationToken) => this.Platform.ValueTaskFromResult(result),
        });
        if (inputSchemaJson === null || isBuilderWhitespace(inputSchemaJson))
            return function_;
        const document = new NativeJsonDocument(inputSchemaJson);
        try {
            return this.Platform.MaterializeSchemaConfiguredFunction(new NativeSchemaConfiguredAIFunction(this.Platform, function_, document.rootElement.clone(), validateTopLevelArguments));
        }
        finally {
            document.dispose();
        }
    }
    TransformSchemaNode(context, node) {
        const p = this.Platform, type = p.GetClrType(p.GetSchemaTypeInfo(context)), enumType = p.NullableGetUnderlyingType(type) ?? type;
        if (p.IsEnum(enumType)) {
            const converterType = p.GetConverterType(p.GetConverter(p.GetTypeInfoSerializerOptions(p.GetSchemaTypeInfo(context)), enumType));
            if (p.IsGenericType(converterType) && p.TypeEquals(p.GetGenericTypeDefinition(converterType), p.GetStrictStringEnumConverterTypeDefinition())) {
                const enumSchema = node instanceof NativeJsonDomObject ? node : new NativeJsonDomObject(undefined, undefined, p.JsonDomHashContext);
                const nullable = !p.TypeEquals(type, enumType);
                enumSchema.set('type', nullable ? new NativeJsonDomArray([this.StringValue('string'), this.StringValue('null')]) : this.StringValue('string'));
                const values = new NativeJsonDomArray(p.EnumGetNames(enumType).map(name => this.StringValue(name)));
                if (nullable)
                    values.add(null);
                enumSchema.set('enum', values);
                return enumSchema;
            }
        }
        if (p.TypeEquals(p.GetClrType(p.GetSchemaTypeInfo(context)), p.GetPlanRefType()) && node instanceof NativeJsonDomObject) {
            node.get('properties')?.asObject().remove('contentHash');
            node.get('properties')?.asObject().remove('ContentHash');
            const required = node.get('required');
            if (required instanceof NativeJsonDomArray) {
                const remove = [];
                for (const item of required) {
                    const value = item === null ? null : item.getValue(nativeJsonDomTypes.string);
                    if (typeof value === 'string' && p.JsonDomHashContext.keysEqual(value, 'contentHash', true))
                        remove.push(item);
                }
                for (const item of remove)
                    required.remove(item);
            }
        }
        return node;
    }
    StringValue(value) { return NativeJsonDomValue.create(value, nativeJsonDomTypes.string); }
}
/** Full original SchemaConfiguredAIFunction forwarding metadata and shared invocation validation.
 * The host only materializes the actual Microsoft AIFunction inheritance boundary around this implementation.
 */
export class NativeSchemaConfiguredAIFunction {
    platform;
    inner;
    JsonSchema;
    validateTopLevelArguments;
    constructor(platform, inner, JsonSchema, validateTopLevelArguments) {
        this.platform = platform;
        this.inner = inner;
        this.JsonSchema = JsonSchema;
        this.validateTopLevelArguments = validateTopLevelArguments;
    }
    get Name() { return this.platform.GetFunctionName(this.inner); }
    get Description() { return this.platform.GetFunctionDescription(this.inner); }
    get ReturnJsonSchema() { return this.platform.GetFunctionReturnJsonSchema(this.inner); }
    get UnderlyingMethod() { return this.platform.GetFunctionUnderlyingMethod(this.inner); }
    get JsonSerializerOptions() { return this.platform.GetFunctionSerializerOptions(this.inner); }
    get AdditionalProperties() { return this.platform.GetFunctionAdditionalProperties(this.inner); }
    InvokeCoreAsync(arguments_, cancellationToken) {
        this.platform.ThrowIfCancellationRequested(cancellationToken);
        if (this.validateTopLevelArguments) {
            const additional = this.JsonSchema.tryGetProperty('additionalProperties');
            if (additional !== undefined && additional.valueKind === 'False') {
                const properties = this.JsonSchema.tryGetProperty('properties');
                if (properties !== undefined) {
                    const unknown = [];
                    for (const key of this.platform.GetFunctionArgumentKeys(arguments_))
                        if (properties.tryGetProperty(key) === undefined)
                            unknown.push(key);
                    if (unknown.length !== 0)
                        return this.platform.ValueTaskFromResult(NativeToolExecutionResult.Reject('tool_arguments_invalid', `Unknown top-level arguments: ${unknown.join(', ')}. Follow the tool schema and place nested properties inside their declared object.`));
                }
            }
        }
        return this.platform.InvokeFunctionAsync(this.inner, arguments_, cancellationToken);
    }
}
/** Bind the original Base.CreateRegistration call directly to this single shared Factory business implementation. */
export function createNativeBuilderToolFunctionOperation(factory) {
    return (handler, name, description, serializerOptions, inputSchemaJson, strictFunctionCalling, validateTopLevelArguments) => factory.Create(handler, name, description, serializerOptions, inputSchemaJson, strictFunctionCalling, validateTopLevelArguments);
}
/** Bind the shared Factory while forwarding actual CLR operations with their original receiver and full values. */
export function createNativeBuilderToolPlatform(operations, factory) {
    return {
        MaterializeExecutionPolicy: value => operations.MaterializeExecutionPolicy(value),
        MaterializeRegistration: value => operations.MaterializeRegistration(value),
        CreateFunction: createNativeBuilderToolFunctionOperation(factory),
        GetCallArguments: call => operations.GetCallArguments(call),
        TryGetCallArgument: (values, name) => operations.TryGetCallArgument(values, name),
        SerializeDefaultToElement: value => operations.SerializeDefaultToElement(value),
        IsJsonException: error => operations.IsJsonException(error),
        IsNotSupportedException: error => operations.IsNotSupportedException(error),
    };
}
