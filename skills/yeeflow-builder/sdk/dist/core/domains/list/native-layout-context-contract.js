import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomValue } from '../../native-json-dom.js';
import { NativeJsonValueError, nativeJsonRethrowableExceptionSource } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeDataListLayoutDefinitionJsonType, normalizeNativeDataListLayoutDefinition } from './native-layout-definition.js';
import { nativeDataListLayoutContract } from './native-layout-contract.js';
export const nativeListLayoutAgentContextFrameJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIListLayoutAgentContextFrame', members: [
        { name: 'Intent', jsonName: 'intent', type: { kind: 'json-element' }, required: true },
        { name: 'TargetLayout', jsonName: 'targetLayout', type: nativeDataListLayoutDefinitionJsonType },
    ],
};
export function getRequiredNativeListLayoutAgentFrame(scope) {
    if (scope == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'scope')", null, 'scope');
    let frame;
    for (let index = scope.Frames.length - 1; index >= 0; index--) {
        const item = scope.Frames[index];
        if (item == null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (item.Kind === 'datalist.layout') {
            frame = item;
            break;
        }
    }
    const value = frame?.Data == null ? null : deserializeNativeJson(frame.Data.getRawText(), nativeListLayoutAgentContextFrameJsonType, 'context');
    if (value === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'Data List layout Context Scope must contain a typed datalist.layout Frame.', 'AI_EXECUTION_INVALID_STATE');
    normalizeNativeDataListLayoutDefinition(value.TargetLayout);
    return value;
}
export function tryNativeListJsonInteger(value, type) {
    if (value.valueKind !== 'Number') {
        if (value.valueKind === 'Undefined')
            value.getRawText();
        throw new NativeJsonValueError('InvalidOperationException', `The requested operation requires an element of type 'Number', but the target element has type '${value.valueKind}'.`, nativeJsonRethrowableExceptionSource);
    }
    const node = NativeJsonDomNode.fromElement(value), result = node instanceof NativeJsonDomValue ? node.tryGetValue(type) : null;
    return result?.success ? result.value : null;
}
function addDictionaryValue(target, name, value) {
    if (target.has(name))
        throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${name}`);
    target.set(name, value);
}
export function isNativeListLayoutIntegerEnum(schema, numbers) {
    const values = schema.tryGetProperty('enum');
    if (values?.valueKind !== 'Object')
        return false;
    if (values.enumerateObject().next().done)
        return false;
    for (const item of values.enumerateObject())
        if (numbers.TryParseInt32(item.name) === null)
            return false;
    return true;
}
export function copyNativeListLayoutSchemaMetadata(schema, target, propertyNames) {
    for (const name of propertyNames) {
        const value = schema.tryGetProperty(name);
        if (value !== undefined)
            target.set(name === 'default' ? 'defaultValue' : name, value.valueKind === 'Null' ? null : new NativeJsonElement(value.getRawText()));
    }
}
export function addNativeListLayoutRequiredOptional(schema, properties, target) {
    const element = schema.tryGetProperty('required'), required = new Set();
    if (element?.valueKind === 'Array')
        for (const item of element.enumerateArray())
            if (item.valueKind === 'String')
                required.add(item.getString());
    const names = [...properties.enumerateObject()].map(item => item.name);
    target.set('requiredProperties', names.filter(name => required.has(name)));
    target.set('optionalProperties', names.filter(name => !required.has(name)));
}
export function createNativeListLayoutSchemaPropertyContract(schema, numbers) {
    const valueType = schema.tryGetProperty('valueType')?.getString() ?? 'unknown';
    const type = valueType === 'enum' ? isNativeListLayoutIntegerEnum(schema, numbers) ? 'integer' : 'string' : valueType;
    const contract = new Map([['type', type]]);
    copyNativeListLayoutSchemaMetadata(schema, contract, ['description', 'default', 'minimum', 'maximum', 'isDataFilter', 'isFormula', 'requiredWhen', 'addedByToolWhenOmitted']);
    const values = schema.tryGetProperty('enum');
    if (values?.valueKind === 'Object') {
        contract.set('allowedValues', [...values.enumerateObject()].map(item => type === 'integer' ? numbers.TryParseInt32(item.name) ?? item.name : item.name));
        const descriptions = new Map();
        for (const item of values.enumerateObject())
            addDictionaryValue(descriptions, item.name, item.value.getString());
        contract.set('valueDescriptions', descriptions);
    }
    if (type === 'object') {
        const properties = schema.tryGetProperty('properties');
        if (properties?.valueKind === 'Object') {
            contract.set('properties', createNativeListLayoutSchemaSettingContracts(properties, numbers));
            addNativeListLayoutRequiredOptional(schema, properties, contract);
            contract.set('additionalProperties', false);
        }
    }
    if (type === 'array') {
        const items = schema.tryGetProperty('items');
        if (items !== undefined)
            contract.set('items', createNativeListLayoutSchemaPropertyContract(items, numbers));
    }
    return contract;
}
export function createNativeListLayoutSchemaSettingContracts(properties, numbers) {
    const contract = new Map();
    for (const item of properties.enumerateObject())
        addDictionaryValue(contract, item.name, createNativeListLayoutSchemaPropertyContract(item.value, numbers));
    return contract;
}
export function createNativeListLayoutRuntimeContract(type, schemaJson, numbers) {
    if (schemaJson === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'schemaJson')", null, 'schemaJson');
    const schema = new NativeJsonElement(schemaJson), view = schema.getProperty('configurations').getProperty('LayoutView'), properties = view.getProperty('properties');
    const requiredValue = view.tryGetProperty('required');
    const required = new Set(requiredValue === undefined ? [] : [...requiredValue.enumerateArray()].map(item => item.getString()));
    const names = [...properties.enumerateObject()].map(item => item.name), requiredExt = nativeDataListLayoutContract.GetRequiredExt1Properties(type);
    const settingContracts = createNativeListLayoutSchemaSettingContracts(properties, numbers);
    // Ordinal string ordering places null before non-null strings; Except also removes duplicate source values.
    const sort = (values) => [...values].sort((a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);
    return new Map([
        ['type', type], ['requiredSettings', sort(required)], ['optionalSettings', sort(new Set(names.filter(name => !required.has(name))))],
        ['requiredExt1Settings', sort(requiredExt)], ['optionalExt1Settings', sort(new Set([...nativeDataListLayoutContract.GetExt1Properties(type)].filter(name => !requiredExt.has(name))))],
        ['settingContracts', settingContracts],
    ]);
}
/** Complete retained Source private helper; Source has no caller for this alternative contract representation. */
export function createNativeListLayoutSettingContract(contract) {
    const required = contract.RequiredProperties ?? new Set();
    return new Map([
        ['type', contract.Type], ['properties', contract.Properties === null ? null : new Map([...contract.Properties].sort().map(name => [name, 'string']))],
        ['requiredProperties', contract.RequiredProperties === null ? null : [...contract.RequiredProperties].sort()],
        ['optionalProperties', contract.Properties === null ? null : [...contract.Properties].filter(name => !required.has(name)).sort()],
        ['allowedValues', contract.AllowedIntegerValues === null ? contract.AllowedStringValues === null ? null : [...contract.AllowedStringValues].sort() : [...contract.AllowedIntegerValues].sort((a, b) => a - b)],
        ['defaultValue', contract.DefaultValue], ['additionalProperties', contract.Type === 'object' ? false : null],
    ]);
}
