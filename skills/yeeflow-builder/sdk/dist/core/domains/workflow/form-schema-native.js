import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeFormImportDom } from '../form/native-dom-view.js';
import { NativeWorkflowFormPropertyValidator } from '../form/native-workflow-form-validator.js';
function validator(context) {
    return new NativeWorkflowFormPropertyValidator({
        JsonDomHashContext: context.hashContext,
        CurrentCulture: context.currentCultureIntegerInfo,
        ToLowerInvariant: value => context.ToLowerInvariant(value),
        SerializeDefinitionNodeToElement: (value, options) => context.SerializeDefinitionNodeToElement(value, options),
    });
}
function result(issues) {
    return { valid: issues.length === 0, issues: issues.map(issue => ({
            code: issue.Code, path: issue.Path, message: issue.Message, fragment: issue.Fragment,
            schemaPath: issue.SchemaPath, suggestedFix: issue.SuggestedFix,
        })) };
}
/** Existing public entry points consume the one complete original property validator. */
export function validateNativeWorkflowFormProperty(value, definition, path, context) {
    return result(validator(context).ValidateProperty(value, definition, path));
}
export function validateNativeWorkflowFormDocumentProperties(value, definitions, path, context) {
    const issues = [];
    validator(context).ValidateDocumentProperties(value, definitions, path, issues);
    return result(issues);
}
/** Native Map/Array/Element callbacks retain the physical DOM through the shared view bridge. */
export function validateNativeWorkflowFormPropertyTree(value, definition, path, context) {
    const node = nativeFormImportDom(value, context.hashContext);
    if (node === null)
        return { valid: true, issues: [] };
    const schema = nativeFormImportDom(definition, context.hashContext);
    if (schema === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return validateNativeWorkflowFormProperty(node, schema.asObject(), path, context);
}
