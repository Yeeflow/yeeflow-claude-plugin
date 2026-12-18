import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes, NativeJsonSerializerError, nativeListObject as n, nativeAIJsonStorageOptions, canonicalFormControlType, NativeWorkflowFormPropertyValidator, NativeWorkflowFormValidationResult, normalizeNativeNewFormDefinition, validateNativeFormControlStructure, prepareNativeLegacyFormControlForValidation } from '../core/index.js';
import { resolveNativeControlSchemaReferences } from './native-control-schema-references.js';
export const nativeWorkflowFormSchemaPath = 'schemas/workflow/form/schema.json';
export const nativeWorkflowControlSchemaPrefix = 'schemas/control';
export const nativeWorkflowFormResourceScopes = ['workflow/form'];
export const nativeWorkflowControlResourceScopes = ['control'];
function matches(error, family, bindings) {
    if (family === 'JsonException' && error instanceof NativeJsonParseError)
        return true;
    if (error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError || error instanceof NativeChildRuntimeError) {
        if (error.exceptionType === family || family === 'JsonException' && error.exceptionType === 'JsonReaderException'
            || family === 'InvalidOperationException' && error.exceptionType === 'ObjectDisposedException')
            return true;
    }
    return bindings.ExceptionIs(error, family);
}
function jsonException(message) { throw new NativeJsonSerializerError('JsonException', message, null, null, null); }
/** Entire original WorkflowFormDefinitionValidator asynchronous form/control/subtree consumers. */
export class NativeWorkflowFormDefinitionValidator extends NativeWorkflowFormPropertyValidator {
    ResourceCatalog;
    Bindings;
    constructor(ResourceCatalog, Bindings) {
        super(Bindings);
        this.ResourceCatalog = ResourceCatalog;
        this.Bindings = Bindings;
    }
    async ValidateAsync(definition, isNew = false, cancellationToken) {
        if (this.ResourceCatalog === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'resourceCatalog')", null, 'resourceCatalog');
        const issues = [];
        let form;
        try {
            form = this.Bindings.DeserializeDefinitionObject(definition, nativeAIJsonStorageOptions) ?? jsonException('The Form definition must be a JSON object.');
        }
        catch (exception) {
            if (!matches(exception, 'JsonException', this.Bindings) && !matches(exception, 'InvalidOperationException', this.Bindings))
                throw exception;
            issues.push(this.Error('FORM_MUST_BE_OBJECT', '$', exception.message));
            return new NativeWorkflowFormValidationResult(issues);
        }
        normalizeNativeNewFormDefinition(form, isNew);
        const formSchemaDocument = await this.ResourceCatalog.GetAsync(nativeWorkflowFormSchemaPath, nativeWorkflowFormResourceScopes, cancellationToken);
        if (formSchemaDocument === null) {
            issues.push(this.Error('FORM_SCHEMA_NOT_FOUND', '$', `Workflow Form schema '${nativeWorkflowFormSchemaPath}' was not found.`));
            return new NativeWorkflowFormValidationResult(issues);
        }
        let formSchema;
        try {
            formSchema = Node.parse(formSchemaDocument.Content, undefined, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? jsonException('The Form schema must be a JSON object.');
        }
        catch (exception) {
            if (!matches(exception, 'JsonException', this.Bindings) && !matches(exception, 'InvalidOperationException', this.Bindings))
                throw exception;
            issues.push(this.Error('FORM_SCHEMA_INVALID', '$', exception.message));
            return new NativeWorkflowFormValidationResult(issues);
        }
        const configurations = formSchema.get('configurations');
        if (!(configurations instanceof Obj)) {
            issues.push(this.Error('FORM_SCHEMA_INVALID', '$', 'The Form schema must contain a configurations object.'));
            return new NativeWorkflowFormValidationResult(issues);
        }
        this.ValidateDocumentProperties(form, configurations, '$', issues);
        const formDefinition = form.get('formdef');
        if (formDefinition instanceof Obj) {
            const children = formDefinition.get('children');
            if (children instanceof Arr)
                await this.ValidateControlsAsync(children, '$.formdef.children', issues, cancellationToken, true);
            else if (children !== null)
                issues.push(this.Error('FORM_CHILDREN_MUST_BE_ARRAY', '$.formdef.children', 'The Form definition children property must be an array.', children));
        }
        return new NativeWorkflowFormValidationResult(issues);
    }
    async ValidateControlsAsync(controls, path, issues, cancellationToken, validateChildSupport = false) {
        for (let index = 0; index < controls.count; index++) {
            this.Bindings.ThrowIfCancellationRequested(cancellationToken);
            const controlPath = `${path}[${index}]`, control = controls.getAt(index);
            if (!(control instanceof Obj)) {
                issues.push(this.Error('CONTROL_MUST_BE_OBJECT', controlPath, 'A Form control must be a JSON object.', control));
                continue;
            }
            const typeNode = control.get('type'), type = typeNode !== null && typeNode.getValueKind() === 'String' ? typeNode.getValue(nativeJsonDomTypes.string) : null;
            if (type === null || isBuilderWhitespace(type))
                issues.push(this.Error('CONTROL_TYPE_REQUIRED', `${controlPath}['type']`, 'A Form control must contain a non-empty type.', control));
            else
                await this.ValidateControlAsync(control, type, controlPath, issues, cancellationToken, validateChildSupport);
            const children = control.get('children');
            if (children instanceof Arr)
                await this.ValidateControlsAsync(children, `${controlPath}['children']`, issues, cancellationToken, validateChildSupport);
            else if (children !== null)
                issues.push(this.Error('CONTROL_CHILDREN_MUST_BE_ARRAY', `${controlPath}['children']`, 'A control children property must be an array.', children));
        }
    }
    async ValidateControlAsync(control, type, path, issues, cancellationToken, validateChildSupport = false) {
        const schemaType = type === null ? null : canonicalFormControlType(type), schemaPath = `${nativeWorkflowControlSchemaPrefix}/${schemaType ?? ''}/schema.json`;
        const schemaDocument = await n(this.ResourceCatalog).GetAsync(schemaPath, nativeWorkflowControlResourceScopes, cancellationToken);
        if (schemaDocument === null)
            return;
        let schema;
        try {
            schema = Node.parse(schemaDocument.Content, undefined, {}, this.Bindings.JsonDomHashContext)?.asObject() ?? jsonException('The control schema must be a JSON object.');
        }
        catch (exception) {
            if (!matches(exception, 'JsonException', this.Bindings) && !matches(exception, 'InvalidOperationException', this.Bindings))
                throw exception;
            issues.push(this.Error('CONTROL_SCHEMA_INVALID', path, exception.message, control));
            return;
        }
        await resolveNativeControlSchemaReferences(schema, this.ResourceCatalog, nativeWorkflowControlResourceScopes, cancellationToken, this.Bindings.JsonDomHashContext);
        const controlTypes = schema.get('control_types');
        if (controlTypes instanceof Arr) {
            let supported = false;
            for (const item of controlTypes) {
                const value = item?.getValue(nativeJsonDomTypes.string);
                if (value === null || value === undefined ? schemaType === null : schemaType !== null && ordinalIgnoreCaseKey(value) === ordinalIgnoreCaseKey(schemaType)) {
                    supported = true;
                    break;
                }
            }
            if (!supported)
                issues.push(this.Error('CONTROL_TYPE_MISMATCH', `${path}['type']`, `Control type '${type ?? ''}' is not supported by schema '${schemaPath}'.`, control.get('type')));
        }
        const configurations = schema.get('configurations');
        if (configurations instanceof Obj) {
            let validationControl;
            try {
                validationControl = prepareNativeLegacyFormControlForValidation(control, this.Bindings, configurations);
            }
            catch (exception) {
                if (!matches(exception, 'InvalidDataException', this.Bindings))
                    throw exception;
                issues.push(this.Error('CONTROL_LEGACY_INVALID', path, exception.message, control));
                return;
            }
            this.ValidateDocumentProperties(validationControl, configurations, path, issues);
            if (validateChildSupport && control.get('children') instanceof Arr && control.get('children').count > 0 && configurations.get('children') === null)
                issues.push(this.Error('CONTROL_CHILDREN_UNSUPPORTED', `${path}['children']`, `Control type '${type ?? ''}' does not support children.`));
        }
    }
    async ValidateControlSubtreeAsync(definition, cancellationToken) {
        const controls = new Arr([this.Bindings.DeserializeDefinitionNode(definition, nativeAIJsonStorageOptions)], undefined, this.Bindings.JsonDomHashContext);
        const issues = validateNativeFormControlStructure(controls, '$', true).map(message => this.Error('CONTROL_STRUCTURE_INVALID', '$', message));
        await this.ValidateControlsAsync(controls, '$', issues, cancellationToken, true);
        return new NativeWorkflowFormValidationResult(issues);
    }
}
