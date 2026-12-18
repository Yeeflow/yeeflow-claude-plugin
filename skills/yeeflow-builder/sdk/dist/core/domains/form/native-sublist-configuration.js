import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { createNativeControlToolDeviceValue } from './native-control-tool-support.js';
export function throwNativeSublistArgument(message, parameter) {
    throw new NativeChildRuntimeError('ArgumentException', parameter === undefined ? message : `${message} (Parameter '${parameter}')`, null, parameter ?? null);
}
export function throwNativeSublistInvalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export class NativeSublistFieldReference {
    Id;
    Name;
    Type;
    ControlId;
    ControlType;
    constructor(Id, Name, Type, ControlId, ControlType) {
        this.Id = Id;
        this.Name = Name;
        this.Type = Type;
        this.ControlId = ControlId;
        this.ControlType = ControlType;
    }
}
export class NativeSublistFieldControlMapping {
    Default;
    Allowed;
    constructor(Default, Allowed) {
        this.Default = Default;
        this.Allowed = Allowed;
    }
}
export const nativeSublistFieldReferenceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.SublistConfigureTool+FieldReference', constructorParameters: true,
    members: ['Id', 'Name', 'Type', 'ControlId', 'ControlType'].map(name => ({ name, type: { kind: 'string' } })) };
export const nativeSublistFieldControlMappingJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.SublistConfigureTool+FieldControlMapping', constructorParameters: true,
    members: [{ name: 'Default', type: { kind: 'string' } }, { name: 'Allowed', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: { kind: 'string' } } }] };
/** Original static dictionary insertion order also determines the generated supported-type arrays. */
export const nativeSublistFieldControlMappings = new Map([
    ['text', new NativeSublistFieldControlMapping('input', ['input', 'textarea', 'richtext', 'radio', 'checkbox', 'hyperlink', 'rate', 'calculated'])],
    ['number', new NativeSublistFieldControlMapping('input_number', ['input_number', 'percent', 'currency', 'rate', 'calculated'])],
    ['boolean', new NativeSublistFieldControlMapping('switch', ['switch', 'calculated'])], ['date', new NativeSublistFieldControlMapping('datepicker', ['datepicker', 'time', 'calculated'])],
    ['metadata', new NativeSublistFieldControlMapping('metadata', ['metadata', 'calculated'])], ['mutiple-metadata', new NativeSublistFieldControlMapping('mutiple-metadata', ['mutiple-metadata', 'calculated'])],
    ['user', new NativeSublistFieldControlMapping('identity-picker', ['identity-picker', 'calculated'])], ['costcenter', new NativeSublistFieldControlMapping('cost-center-picker', ['cost-center-picker', 'calculated'])],
    ['groupselect', new NativeSublistFieldControlMapping('organization-picker', ['organization-picker', 'calculated'])], ['location', new NativeSublistFieldControlMapping('location-picker', ['location-picker', 'calculated'])],
    ['file', new NativeSublistFieldControlMapping('file-upload', ['file-upload', 'calculated'])], ['lookup', new NativeSublistFieldControlMapping('lookup', ['lookup', 'calculated'])],
    ['img', new NativeSublistFieldControlMapping('icon-upload', ['icon-upload', 'signer', 'calculated'])], ['signature', new NativeSublistFieldControlMapping('signer', ['signer'])], ['vacation', new NativeSublistFieldControlMapping('vacation', ['vacation'])],
]);
export const nativeSublistSupportedFieldTypes = [...nativeSublistFieldControlMappings.keys()];
export const nativeSublistSupportedControlTypes = [...new Set([...nativeSublistFieldControlMappings.values()].flatMap(mapping => [...n(mapping.Allowed)]))];
export function readNativeSublistString(value, name) {
    return value.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? '') ? trimBuilderWhitespace(n(value.getString())) : throwNativeSublistArgument(`${name} must be a non-empty string.`);
}
export function readRequiredNativeSublistString(source, name) {
    const value = source.tryGetProperty(name);
    return value !== undefined ? readNativeSublistString(value, name) : throwNativeSublistArgument(`${name} is required.`);
}
export function readRequiredNativeSublistNodeString(source, name) {
    const value = n(source).get(name)?.getValue(nativeJsonDomTypes.string);
    return value != null && value.length > 0 ? value : throwNativeSublistInvalidData(`Sublist must contain non-empty '${name}'.`);
}
export function readNativeSublistEnum(value, name, allowed) {
    const candidate = readNativeSublistString(value, name);
    return n(allowed).includes(candidate) ? candidate : throwNativeSublistArgument(`${name} must be one of: ${allowed.map(value => value ?? '').join(', ')}.`);
}
export function nativeSublistDeviceValue(value) { return createNativeControlToolDeviceValue(n(Val.create(value, nativeJsonDomTypes.boolean))); }
export function resolveNativeSublistFieldControlType(fieldType, field) {
    if (fieldType == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
    const mapping = nativeSublistFieldControlMappings.get(fieldType);
    if (mapping === undefined)
        throw new NativeChildRuntimeError('KeyNotFoundException', `The given key '${fieldType}' was not present in the dictionary.`);
    const requested = field.tryGetProperty('controlType');
    if (requested === undefined)
        return mapping.Default;
    const controlType = readNativeSublistString(requested, 'field.controlType');
    if (!n(mapping.Allowed).includes(controlType))
        throwNativeSublistArgument(`Control type '${controlType}' is not supported for Sublist field type '${fieldType}'.`);
    return controlType;
}
export function getNativeSublistFieldDescriptorError(requestedFields, formatInt32) {
    if (requestedFields.valueKind !== 'Array' || requestedFields.getArrayLength() === 0)
        return 'fields must be a non-empty array. Each item must contain the exact existing listref field id, name, and type.';
    let index = 0;
    for (const field of requestedFields.enumerateArray()) {
        if (field.valueKind !== 'Object')
            return `fields[${formatInt32(index)}] must be an object with id, name, and type.`;
        for (const requiredProperty of ['id', 'name', 'type']) {
            const property = field.tryGetProperty(requiredProperty);
            if (property === undefined || property.valueKind !== 'String' || isBuilderWhitespace(property.getString() ?? ''))
                return `fields[${formatInt32(index)}].${requiredProperty} is required and must be a non-empty string. Use the exact existing listref field ID for id; do not substitute its label, fieldId, or controlType.`;
        }
        index = (index + 1) | 0;
    }
    return null;
}
