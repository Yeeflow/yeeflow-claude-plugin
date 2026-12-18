import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeJsonSerializerError } from './native-json-serializer.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject } from './native-json-dom.js';
import { allowNativeObjectSchemaAdditionalProperties } from './native-object-schema-dom.js';
import { compileNativeJsonSchemaRaw } from './json-schema.js';
import { NativeSchemaBuildError } from './json-schema-errors.js';
import { getNativeSchemaListDetails } from './json-schema-diagnostics.js';
import { nativeAIJsonStorageOptions, NATIVE_AI_JSON_DEFAULT_MAX_DEPTH } from './native-ai-json-options.js';
const schemaFix = 'The validator resource schema must be corrected; this is not necessarily caused by the generated form value.';
const invalid = (message) => [{ code: 'EMBEDDED_SCHEMA_INVALID', instancePointer: '',
        message, schemaPointer: null, suggestedFix: schemaFix }];
/** Complete TryValidateEmbeddedSchema path using the shared physical JsonNode and raw Schema engine. */
export function evaluateNativeEmbeddedSchema(schemaText, value, options) {
    try {
        const schema = NativeJsonDomNode.parse(schemaText, undefined, {}, options.hashContext);
        if (schema === null)
            return invalid('The embedded JSON Schema is invalid JSON: Embedded JSON Schema must be a JSON object.');
        allowNativeObjectSchemaAdditionalProperties(schema);
        const text = schema.toJsonString();
        const legacy = text.includes('#/definitions/') || schema instanceof NativeJsonDomObject && schema.containsKey('definitions');
        // DefinitionJsonOptions is AIJsonSerializer.CreateOptions(): shared storage encoder and MaxDepth 224.
        const element = new NativeJsonElement(value.toJsonString(nativeAIJsonStorageOptions), { maxDepth: NATIVE_AI_JSON_DEFAULT_MAX_DEPTH });
        const result = compileNativeJsonSchemaRaw(text, { ...(options.baseUri === undefined ? {} : { baseUri: options.baseUri }),
            ...(legacy ? { defaultDialect: 'http://json-schema.org/draft-07/schema#' } : {}) }).evaluateHierarchyText(element.getRawText());
        if (result.valid)
            return [];
        const seen = new Set(), diagnostics = [];
        for (const detail of getNativeSchemaListDetails(result)) {
            if (detail.valid || !Object.keys(detail.errors).length)
                continue;
            const message = [...new Set(Object.values(detail.errors))].join('; ');
            if (!trimBuilderWhitespace(message))
                continue;
            const diagnostic = { code: 'EMBEDDED_SCHEMA_VALUE_INVALID', instancePointer: detail.path,
                message, schemaPointer: detail.schemaPath,
                suggestedFix: 'Update the value at this path so it conforms to the embedded JSON Schema.' };
            const key = JSON.stringify(diagnostic);
            if (seen.has(key))
                continue;
            seen.add(key);
            diagnostics.push(diagnostic);
            if (diagnostics.length === 20)
                break;
        }
        return diagnostics.length ? diagnostics : [{ code: 'EMBEDDED_SCHEMA_VALUE_INVALID', instancePointer: '',
                message: 'Value does not match its embedded JSON Schema.', schemaPointer: null,
                suggestedFix: 'Update this value so it conforms to the embedded JSON Schema.' }];
    }
    catch (error) {
        if (error instanceof NativeSchemaBuildError && ['JsonSchemaException', 'RefResolutionException'].includes(error.exceptionType))
            return invalid('The embedded JSON Schema is invalid: ' + error.nativeMessage);
        if (error instanceof NativeSchemaBuildError && error.exceptionType === 'JsonException')
            return invalid('The embedded JSON Schema is invalid JSON: ' + error.nativeMessage);
        if (error instanceof NativeJsonParseError)
            return invalid('The embedded JSON Schema is invalid JSON: ' + error.message);
        if ((error instanceof NativeJsonSerializerError || error instanceof NativeChildRuntimeError)
            && ['JsonException', 'JsonReaderException'].includes(error.exceptionType))
            return invalid('The embedded JSON Schema is invalid JSON: ' + error.message);
        if ((error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError || error instanceof NativeChildRuntimeError)
            && ['InvalidOperationException', 'ObjectDisposedException'].includes(error.exceptionType))
            return invalid('The embedded JSON Schema could not be evaluated: ' + error.nativeMessage);
        throw error;
    }
}
