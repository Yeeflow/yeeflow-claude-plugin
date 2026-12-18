import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { formatNativeFormReportSchemaIssues } from './schema-issue-formatting.js';
/** Original input/result rejection branches share the actual public FormatSchemaIssues implementation.
 * Raw input and schema text preserve tokens; snapshot resources/hash context and current culture are mandatory host bindings.
 * Result evaluation still runs for custom views, while its invalid result is deferred exactly as in Source.
 */
export function validateCompleteNativeFormReportDefinitionSchema(input, phase, schemas, hasCustomViews = false) {
    const schemaJson = phase === 'settings' ? schemas.inputSchemaJson : schemas.resultSchemaJson;
    const validation = compileNativeJsonSchemaRaw(schemaJson, schemas.options).evaluateHierarchyText(input.getRawText());
    if (validation.valid || phase === 'definition' && hasCustomViews)
        return { valid: true };
    return { valid: false, code: 'formreport_definition_invalid', message: phase === 'settings'
            ? 'Form Report settings do not match the authoritative Schema.'
            : 'The generated Form Report result does not match the authoritative Schema.',
        issues: formatNativeFormReportSchemaIssues(validation, input, schemaJson, schemas.snapshot, schemas.culture) };
}
