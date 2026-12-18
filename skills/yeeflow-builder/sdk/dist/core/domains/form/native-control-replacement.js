import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { readNativeDataListFormOptionalString } from './native-init-support.js';
import { publishNativeFormControlNode } from './native-control-build.js';
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function requiredSource(source) {
    if (source === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return source;
}
/** Original ControlToolSupport.ApplyRunContextDefaults over physical DOM and complete original run context. */
export function applyNativeFormControlRunContextDefaults(control, runContext) {
    if (control === null)
        nullReference();
    if (control.get('type')?.getValue(nativeJsonDomTypes.string) !== 'currency')
        return;
    const attrs = control.get('attrs');
    if (!(attrs instanceof NativeJsonDomObject))
        return;
    const existing = readNativeDataListFormOptionalString(attrs, 'currencyCode');
    if (existing !== null && !isBuilderWhitespace(existing))
        return;
    const currency = runContext.get('currency');
    if (currency?.valueKind !== 'String' || isBuilderWhitespace(currency.getString()))
        return;
    attrs.set('currencyCode', NativeJsonDomValue.create(trimBuilderWhitespace(currency.getString()), nativeJsonDomTypes.string));
}
export function requiredNativeFormControlVariableType(type) {
    switch (type) {
        case 'input':
        case 'textarea':
        case 'richtext':
        case 'checkbox':
        case 'radio':
        case 'hyperlink':
        case 'tag': return 'text';
        case 'input_number':
        case 'currency':
        case 'percent':
        case 'rate': return 'number';
        case 'switch': return 'boolean';
        case 'datepicker':
        case 'daterange':
        case 'time': return 'date';
        case 'calculated': return 'any';
        case 'location-picker': return 'location';
        case 'signer': return 'signature';
        case 'file-upload': return 'file';
        case 'icon-upload': return 'img';
        case 'identity-picker': return 'user';
        case 'organization-picker': return 'groupselect';
        case 'cost-center-picker': return 'costcenter';
        case 'metadata':
        case 'mutiple-metadata':
        case 'list': return type;
        case 'lookup':
        case 'lookup-list': return 'lookup';
        case 'search-filter':
        case 'select-filter':
        case 'check-filter':
        case 'radio-filter':
        case 'range-filter':
        case 'check-range':
        case 'date-filter':
        case 'relative-period':
        case 'hierarchy-filter':
        case 'sorting-filters': return 'filter';
        default: return null;
    }
}
/** Complete Source ValidateWorkflowBinding decision tree. Runtime materializes its original ToolExecutionResult only when returned. */
export function validateNativeFormControlWorkflowBinding(variables, owner, property, requiredType) {
    if (variables === null || requiredType === null)
        return null;
    const binding = readNativeDataListFormOptionalString(owner, property);
    if (binding === null || isBuilderWhitespace(binding))
        return { Code: 'control_binding_required', Message: `'${property}' requires a compatible '${requiredType}' variable.` };
    if (requiredType === 'filter') {
        const id = binding.startsWith('__filter_') ? binding.slice(9) : binding;
        return requiredSource(variables.Filters).some(value => value === null ? nullReference() : value.Id === id) ? null : { Code: 'control_binding_invalid', Message: `Filter variable '${binding}' is unavailable.` };
    }
    if (binding.startsWith('__temp_'))
        return requiredSource(variables.TemporaryVariables).some(value => value === null ? nullReference() : value.Id === binding.slice(7))
            ? null : { Code: 'control_binding_invalid', Message: `Temporary variable '${binding}' is unavailable.` };
    let variable = null;
    for (const value of requiredSource(variables.Basic)) {
        if (value === null)
            nullReference();
        if (value.Id === binding) {
            variable = value;
            break;
        }
    }
    if (variable === null)
        return { Code: 'control_binding_invalid', Message: `Binding '${binding}' requires a trusted '${requiredType}' variable.` };
    return requiredType === 'any' || variable.Type === requiredType ? null : { Code: 'control_binding_type_mismatch', Message: `Variable '${binding}' has type '${variable.Type ?? ''}'; the replacement requires '${requiredType}'. Supply another compatible variable.` };
}
/** Entire original FormControlReplacementSupport.Prepare; caller resolves original WorkflowVariables before entering. */
export function prepareNativeFormControlReplacement(existing, initial, schema, variables, hashContext) {
    const replacement = NativeJsonDomNode.parse(initial.getRawText(), undefined, {}, hashContext) ?? nullReference();
    const object = replacement.asObject(), typeNode = object.get('type') ?? nullReference();
    const type = typeNode.getValue(nativeJsonDomTypes.string);
    const configurations = schema.get('configurations'), properties = configurations instanceof NativeJsonDomObject ? configurations : new NativeJsonDomObject(undefined, undefined, hashContext);
    object.remove('binding');
    if (type === 'daterange')
        (object.get('attrs') ?? nullReference()).asObject().remove('binding-date-range');
    const binding = properties.containsKey('binding') ? existing.get('binding') : null;
    if (binding instanceof NativeJsonDomValue) {
        object.set('binding', binding.deepClone());
        if (validateNativeFormControlWorkflowBinding(variables, object, 'binding', requiredNativeFormControlVariableType(type)) !== null)
            object.remove('binding');
    }
    for (const property of ['label', 'nv_label', 'displayLabel', 'readonly'])
        if (property === 'nv_label' || properties.containsKey(property)) {
            const value = existing.get(property);
            if (value !== null)
                object.set(property, value.deepClone());
        }
    const parentCol = existing.get('parentCol');
    if (parentCol !== null)
        object.set('parentCol', parentCol.deepClone());
    const common = existing.get('attrs')?.get('common');
    if (common != null)
        (object.get('attrs') ?? nullReference()).set('common', common.deepClone());
    return publishNativeFormControlNode(object);
}
