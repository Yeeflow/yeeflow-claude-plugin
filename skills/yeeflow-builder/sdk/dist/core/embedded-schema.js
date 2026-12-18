import { parseNativeJson, materializeProviderJson, serializeProviderJsonNode, NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { compileNativeJsonSchema } from './json-schema.js';
import { NativeSchemaBuildError } from './json-schema-errors.js';
import { nativeObjectSchema } from './native-object-schema.js';
const valueFix = 'Update the value at this path so it conforms to the embedded JSON Schema.';
const schemaFix = 'The validator resource schema must be corrected; this is not necessarily caused by the generated form value.';
/** WorkflowFormDefinitionValidator's embedded-schema diagnostic policy; inputs remain caller-owned. */
export function evaluateEmbeddedSchema(schemaText, value, options = {}) {
    let parsed;
    try {
        parsed = JSON.parse(serializeProviderJsonNode(materializeProviderJson(parseNativeJson(schemaText))));
    }
    catch (error) {
        if (error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException')
            return [{
                    code: 'EMBEDDED_SCHEMA_INVALID', instancePointer: '', message: 'The embedded JSON Schema could not be evaluated: ' + error.nativeMessage,
                    schemaPointer: null, suggestedFix: schemaFix
                }];
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return [{ code: 'EMBEDDED_SCHEMA_INVALID', instancePointer: '',
                message: 'The embedded JSON Schema is invalid JSON: ' + error.message,
                schemaPointer: null, suggestedFix: schemaFix }];
    }
    if (parsed === null)
        return [{ code: 'EMBEDDED_SCHEMA_INVALID', instancePointer: '',
                message: 'The embedded JSON Schema is invalid JSON: Embedded JSON Schema must be a JSON object.',
                schemaPointer: null, suggestedFix: schemaFix }];
    try {
        const schema = nativeObjectSchema(parsed);
        const legacy = JSON.stringify(schema).includes('#/definitions/') || schema !== null && typeof schema === 'object'
            && !Array.isArray(schema) && Object.hasOwn(schema, 'definitions');
        const result = compileNativeJsonSchema(schema, { ...options,
            ...(legacy ? { defaultDialect: 'http://json-schema.org/draft-07/schema#' } : {}) }).evaluateList(value);
        if (result.valid)
            return [];
        const seen = new Set(), diagnostics = [];
        for (const detail of result.diagnostics) {
            const message = [...new Set(Object.values(detail.errors))].join('; ');
            if (!message.trim())
                continue;
            const diagnostic = { code: 'EMBEDDED_SCHEMA_VALUE_INVALID', instancePointer: detail.path, message,
                schemaPointer: detail.schemaPath, suggestedFix: valueFix };
            const identity = JSON.stringify(diagnostic);
            if (seen.has(identity))
                continue;
            seen.add(identity);
            diagnostics.push(diagnostic);
            if (diagnostics.length === 20)
                break;
        }
        return diagnostics.length ? diagnostics : [{ code: 'EMBEDDED_SCHEMA_VALUE_INVALID', instancePointer: '',
                message: 'Value does not match its embedded JSON Schema.', schemaPointer: null,
                suggestedFix: 'Update this value so it conforms to the embedded JSON Schema.' }];
    }
    catch (error) {
        let message;
        if (error instanceof NativeSchemaBuildError && ['JsonSchemaException', 'RefResolutionException'].includes(error.exceptionType))
            message = 'The embedded JSON Schema is invalid: ' + error.nativeMessage;
        else
            throw error;
        return [{ code: 'EMBEDDED_SCHEMA_INVALID', instancePointer: '', message, schemaPointer: null, suggestedFix: schemaFix }];
    }
}
