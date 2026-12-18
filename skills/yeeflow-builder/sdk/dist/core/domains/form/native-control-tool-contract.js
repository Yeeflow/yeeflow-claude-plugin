import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDictionary, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeFormJsonPointer as Pointer } from './native-json-pointer.js';
import { nativeLookupControlAttrs, normalizeNativeLookupListMultiple, validateNativeLookupControlRebind } from './native-lookup-control.js';
const string = { kind: 'string' }, boolean = { kind: 'boolean' };
const strings = { kind: 'array', element: string, collection: 'System.Collections.Generic.IReadOnlyList`1' };
export const nativeControlPropertyContractJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlPropertyContract', constructorParameters: true, members: [
        { name: 'ValueType', type: string }, { name: 'Required', type: boolean },
        { name: 'AllowDevice', type: boolean, defaultValue: false }, { name: 'Format', type: string, defaultValue: null },
        { name: 'AcceptedValueTypes', type: strings, defaultValue: null }, { name: 'IsDataFilter', type: boolean, defaultValue: false },
        { name: 'EnumValues', type: strings, defaultValue: null }, { name: 'IsCode', type: boolean, defaultValue: false },
    ],
};
export const nativeControlBuildContractJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlBuildContract', constructorParameters: true, members: [
        { name: 'Type', type: string }, { name: 'Properties', type: { kind: 'dictionary', value: nativeControlPropertyContractJsonType,
                comparer: 'ordinal', collection: 'System.Collections.Generic.IReadOnlyDictionary`2' } },
    ],
};
const property = (ValueType, Required = false, AllowDevice = false) => ({ ValueType, Required, AllowDevice, Format: null, AcceptedValueTypes: null, IsDataFilter: false, EnumValues: null, IsCode: false });
const sharedCommonProperties = new Map([
    ['/attrs/common/css', property('string')], ['/attrs/common/hide', property('boolean', false, true)],
    ['/attrs/common/cid', property('string')], ['/attrs/common/class', property('string')],
    ['/attrs/common/zidx', property('number', false, true)], ['/attrs/common/margin', property('object', false, true)],
    ['/attrs/common/padding', property('object', false, true)], ['/attrs/common/grid/position', property('object', false, true)],
]);
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const encode = (segment) => n(segment).replace(/~/g, '~0').replace(/\//g, '~1');
const literal = (value) => new NativeJsonElement(serializeNativeJson(value, typeof value === 'string' ? string : boolean, 'default'));
function readEnumValues(values) {
    if (values === null)
        return null;
    if (values instanceof Obj)
        return [...values].map(([key]) => key);
    if (values instanceof Arr)
        return [...values].map(item => item?.getValue(nativeJsonDomTypes.string)
            ?? invalidData('Control property enum items must be strings.'));
    return invalidData('Control property enum must be an object or an array.');
}
function addContract(properties, path, definition, includeAllProperties) {
    if (!(definition instanceof Obj))
        return;
    const isKeyAttribute = definition.get('isKeyAttribute')?.getValue(nativeJsonDomTypes.boolean) === true;
    const isRequired = definition.get('requiredForBuild')?.getValue(nativeJsonDomTypes.boolean) === true;
    const hasValueType = definition.get('valueType') !== null;
    if (includeAllProperties && hasValueType || isKeyAttribute || isRequired) {
        const ValueType = definition.get('valueType')?.getValue(nativeJsonDomTypes.string) ?? null;
        const AllowDevice = definition.get('allowDevice')?.getValue(nativeJsonDomTypes.boolean) === true;
        const Format = definition.get('format')?.getValue(nativeJsonDomTypes.string) ?? null;
        const accepted = definition.get('acceptedValueTypes')?.asArray();
        const AcceptedValueTypes = accepted === undefined ? null : [...accepted].map(item => n(item).getValue(nativeJsonDomTypes.string));
        const IsDataFilter = definition.get('isDataFilter')?.getValue(nativeJsonDomTypes.boolean) === true;
        const EnumValues = readEnumValues(definition.get('enum'));
        const IsCode = definition.get('isCode')?.getValue(nativeJsonDomTypes.boolean) === true;
        properties.add(path, { ValueType, Required: isRequired, AllowDevice, Format, AcceptedValueTypes, IsDataFilter, EnumValues, IsCode });
    }
    const nested = definition.get('properties');
    if (nested instanceof Obj)
        for (const [name, child] of nested)
            addContract(properties, `${path}/${encode(name)}`, child, includeAllProperties);
}
/** Complete contract construction stage of the original LoadContractAsync, including AddContract and common defaults. */
export function buildNativeControlToolContract(type, configurations, includeAllProperties = false) {
    const properties = new NativeJsonDictionary(nativeControlPropertyContractJsonType);
    for (const [name, node] of n(configurations)) {
        if (name === 'attrs') {
            const attrs = node?.get('properties')?.asObject();
            if (attrs !== undefined)
                for (const [key, child] of attrs)
                    addContract(properties, `/attrs/${encode(key)}`, child, includeAllProperties);
        }
        else if (!['id', 'type', 'children'].includes(name))
            addContract(properties, `/${encode(name)}`, node, includeAllProperties);
    }
    if (!properties.has('/nv_label'))
        properties.add('/nv_label', property('string'));
    if (includeAllProperties)
        for (const [path, rule] of sharedCommonProperties)
            if (!properties.has(path))
                properties.add(path, rule);
    return { Type: type, Properties: properties };
}
/** Complete inline-panel contract construction stage of the original LoadTogglePanelContractAsync. */
export function buildNativeTogglePanelControlToolContract(schema) {
    const attrs = n(schema).get('configurations')?.get('attrs')?.get('properties')?.asObject()
        ?? invalidData('Toggle Schema inline toggle-panel definition must declare attrs.properties.');
    const properties = new NativeJsonDictionary(nativeControlPropertyContractJsonType);
    for (const [name, definition] of attrs) {
        if (!(definition instanceof Obj))
            continue;
        const valueType = definition.get('type')?.getValue(nativeJsonDomTypes.string);
        if (valueType == null || isBuilderWhitespace(valueType))
            continue;
        properties.add('/attrs/' + name.split('.').map(encode).join('/'), property(valueType));
    }
    return { Type: 'toggle-panel', Properties: properties };
}
function readText(node) {
    if (!(node instanceof Val))
        return null;
    const value = node.tryGetValue(nativeJsonDomTypes.string);
    return value.success && typeof value.value === 'string' && !isBuilderWhitespace(value.value) ? value.value : null;
}
/** Original ControlToolSupport.ApplyPresentationDefaults, distinct from FormControlBuildSupport defaults. */
export function applyNativeControlToolPresentationDefaults(control, contract = null, explicitPaths = null) {
    const label = readText(n(control).get('label'));
    if (explicitPaths?.has('/nv_label') !== true && readText(control.get('nv_label')) === null) {
        const binding = readText(control.get('binding'));
        const value = binding !== null ? binding.startsWith('field_') ? binding : `field_${binding}`
            : label ?? `${readText(control.get('type')) ?? ''}_${readText(control.get('id')) ?? ''}`;
        control.set('nv_label', Val.create(value, nativeJsonDomTypes.string, undefined, control.hashContext));
    }
    if (contract !== null && n(contract.Properties).has('/attrs/placeholder') && explicitPaths?.has('/attrs/placeholder') !== true) {
        const attrs = control.get('attrs');
        if (attrs instanceof Obj && attrs.get('placeholder') === null && label !== null) {
            let chinese = false;
            for (let index = 0; index < label.length; index++)
                if (label.charCodeAt(index) >= 0x3400 && label.charCodeAt(index) <= 0x9fff) {
                    chinese = true;
                    break;
                }
            const selection = ['checkbox', 'radio', 'datepicker', 'daterange', 'time', 'identity-picker', 'organization-picker',
                'cost-center-picker', 'location-picker', 'metadata', 'mutiple-metadata', 'lookup', 'lookup-list'].includes(readText(control.get('type')) ?? '');
            attrs.set('placeholder', Val.create(chinese ? `${selection ? '请选择' : '请输入'}${label}` : `${selection ? 'Select' : 'Enter'} ${label}`, nativeJsonDomTypes.string, undefined, attrs.hashContext));
        }
    }
}
function expectedType(value, type, _enumValues = null) {
    switch (type) {
        case 'string': return value.valueKind === 'String';
        case 'boolean': return value.valueKind === 'True' || value.valueKind === 'False';
        case 'number': return value.valueKind === 'Number';
        case 'array': return value.valueKind === 'Array';
        default: return true;
    }
}
function isExpectedType(value, rule) {
    if (n(rule).AllowDevice) {
        if (value.valueKind !== 'Array')
            return false;
        for (const item of value.enumerateArray())
            if (item.valueKind !== 'Null' && !expectedType(item, rule.ValueType))
                return false;
        return true;
    }
    if (expectedType(value, rule.ValueType))
        return true;
    if (rule.AcceptedValueTypes !== null)
        for (const type of rule.AcceptedValueTypes)
            if (expectedType(value, type))
                return true;
    return false;
}
function isLabelLayout(value) {
    if (value.valueKind !== 'Array')
        return false;
    for (const item of value.enumerateArray())
        if (item.valueKind !== 'Null' && (item.valueKind !== 'String' || !['default', 'side', 'top'].includes(item.getString())))
            return false;
    return true;
}
function normalizeNumericDefault(value, path, controlType, rule) {
    return path === '/value' && n(rule).ValueType === 'string' && value.valueKind === 'Number' && ['input_number', 'currency', 'percent'].includes(controlType ?? '')
        ? literal(value.getRawText()) : value;
}
function normalizeValue(value, rule, operations) {
    if (n(rule).Format === 'boolean' && value.valueKind === 'String') {
        const parsed = n(operations).TryParseBoolean(value.getString());
        if (parsed.Success)
            return literal(parsed.Value);
    }
    if (rule.Format !== 'font-awesome-class' || value.valueKind !== 'String')
        return value;
    const raw = trimBuilderWhitespace(value.getString() ?? '');
    if (raw.length === 0)
        return value;
    for (let index = 0; index < raw.length; index++)
        if (isBuilderWhitespace(raw[index]))
            return value;
    for (let index = 0; index < raw.length; index++)
        if (!n(operations).IsLetterOrDigit(raw[index]) && raw[index] !== '-')
            return value;
    return literal('fa-regular ' + (raw.startsWith('fa-') ? raw : 'fa-' + raw));
}
/** Entire original ApplyOverrides and its full normalization/type-check call chain. */
export function applyNativeControlToolOverrides(control, overrides, contract, requireRequiredProperties, applyPresentationDefaults, currentCulture, operations, hashContext) {
    const paths = new Set(), seenPaths = new Set();
    const entries = [...overrides.enumerateArray()];
    const previous = entries.some(item => ['/attrs', '/attrs/listid', '/attrs/addition-list'].includes(item.getProperty('path').getString() ?? ''))
        ? nativeLookupControlAttrs(control)?.deepClone().asObject() ?? null : null;
    for (const item of entries) {
        const path = item.getProperty('path').getString() ?? '';
        if (['/id', '/type', '/children'].includes(path) || path.startsWith('/children/'))
            argument('Control identity and children must be changed with the dedicated structural Tools.');
        const rules = n(n(contract).Properties), found = rules.get(path), rule = found === undefined ? property('any') : n(found);
        if (rule.IsCode)
            argument(`Control type '${contract.Type ?? ''}' property '${path}' must be configured through control_configure_codein.`);
        if (seenPaths.has(path))
            argument(`Control type '${contract.Type ?? ''}' has duplicate property path '${path}'.`);
        seenPaths.add(path);
        paths.add(path);
        const value = normalizeNumericDefault(item.getProperty('value'), path, contract.Type, rule);
        for (const [filterPath, filter] of rules) {
            if (!n(filter).IsDataFilter)
                continue;
            const direct = path === filterPath || path.startsWith(filterPath + '/');
            const includesFilter = filterPath.startsWith(path + '/') && Pointer.Get(Node.parse(value.getRawText(), undefined, {}, hashContext), filterPath.slice(path.length), currentCulture) !== null;
            if (direct || includesFilter)
                argument('Data Filter properties must be configured through data_filter_configure.');
        }
        if (value.valueKind === 'Null') {
            Pointer.Remove(control, path);
            paths.delete(path);
            continue;
        }
        if (path === '/attrs/lablay' && !isLabelLayout(value))
            argument(`Control type '${contract.Type ?? ''}' property '/attrs/lablay' must use only default, side, or top as a device-aware value such as [null, "top"]. Use /displayLabel to show or hide a label.`);
        if (!isExpectedType(value, rule)) {
            const expected = rule.ValueType === 'enum' && rule.EnumValues !== null && rule.EnumValues.length > 0 ? `one of: ${rule.EnumValues.join(', ')}` : `a ${rule.ValueType ?? ''} value`;
            argument(`Control type '${contract.Type ?? ''}' property '${path}' must be ${expected}.${rule.AllowDevice ? ' Use a device-aware array such as [null, value] when configuring this property.' : ''}`);
        }
        Pointer.SetElement(control, path, normalizeValue(value, rule, operations), hashContext);
    }
    validateNativeLookupControlRebind(control, previous, propertyPath => {
        const fieldPath = `/attrs/${propertyPath}`;
        return entries.some(item => {
            const overridePath = item.getProperty('path').getString() ?? '';
            return fieldPath === overridePath || fieldPath.startsWith(overridePath + '/')
                && Pointer.Get(Node.parse(item.getProperty('value').getRawText(), undefined, {}, hashContext), fieldPath.slice(overridePath.length), currentCulture) !== null;
        });
    });
    normalizeNativeLookupListMultiple(control);
    if (applyPresentationDefaults)
        applyNativeControlToolPresentationDefaults(control, contract, seenPaths);
    if (requireRequiredProperties) {
        const missing = [];
        for (const [key, rule] of n(contract.Properties)) {
            const current = n(rule);
            if (current.Required && !current.IsCode && !paths.has(key))
                missing.push(key);
        }
        if (missing.length > 0)
            argument(`Control type '${contract.Type ?? ''}' requires properties: ${missing.join(', ')}.`);
    }
}
/** Full original ExpandObjectOverrides, preserving Source nested traversal and default serialization. */
export function expandNativeControlToolObjectOverrides(overrides, contract) {
    const expanded = [], entryType = { kind: 'object', name: 'System.Object', members: [
            { name: 'path', type: string }, { name: 'value', type: { kind: 'json-element' } },
        ] };
    const expand = (path, value) => {
        const properties = n(n(contract).Properties);
        if (!properties.has(path) && value.valueKind === 'Object') {
            const iterator = value.enumerateObject();
            let hasItems = false;
            for (const _item of iterator) {
                hasItems = true;
                break;
            }
            let hasSupported = false;
            if (hasItems)
                for (const key of properties.keys())
                    if (key.startsWith(path + '/')) {
                        hasSupported = true;
                        break;
                    }
            if (hasSupported) {
                for (const child of value.enumerateObject())
                    expand(`${path}/${encode(child.name)}`, child.value);
                return;
            }
        }
        expanded.push(new NativeJsonElement(serializeNativeJson({ path, value }, entryType, 'default')));
    };
    for (const item of overrides.enumerateArray())
        expand(item.getProperty('path').getString() ?? '', item.getProperty('value'));
    return new NativeJsonElement(serializeNativeJson(expanded, { kind: 'array', element: { kind: 'json-element' }, collection: 'System.Collections.Generic.List`1' }, 'default'));
}
