import { object } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { canonicalFormControlType } from './legacy.js';
import { formPointerGet, formPointerSet, formPointerRemove, requireFormMutation } from './mutations.js';
import { readFormPropertyResource } from './property-resource.js';
import { hasNativeFormText, trimNativeFormText } from './native-text.js';
import { nativeRegex } from '../../json-schema-regex.js';
const record = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
const encode = (key) => key.replace(/~/g, '~0').replace(/\//g, '~1');
const bareIcon = nativeRegex('^[\\p{L}\\p{Nd}-]+$');
const rule = (type, required = false, allowDevice = false) => ({ valueType: type, required, allowDevice, format: null, acceptedValueTypes: null, isDataFilter: false, enumValues: null, isCode: false });
/** Full ControlToolSupport property metadata, including historical aliases and inline toggle panels. */
export function controlPropertyContract(type, resources, includeAllProperties = false) {
    const canonical = canonicalFormControlType(type);
    requireFormMutation(hasNativeFormText(canonical) && !/[\\/]/.test(canonical) && canonical !== '.' && canonical !== '..', `'${canonical}' is not a valid control type.`);
    const path = `schemas/control/${canonical === 'toggle-panel' ? 'toggle' : canonical}/schema.json`;
    const source = readFormPropertyResource(requireFixedResource(resources, path, 'Schema').content);
    const schema = object(source.value, path);
    requireFormMutation(Array.isArray(schema.control_types) && schema.control_types.includes(canonical === 'toggle-panel' ? 'toggle' : canonical), `Control Schema '${path}' does not declare '${canonical}'.`);
    const configurations = object(schema.configurations, 'configurations'), properties = {};
    if (canonical === 'toggle-panel') {
        const description = record(configurations.children) ? configurations.children.description : undefined;
        requireFormMutation(typeof description === 'string', 'Toggle Schema must declare its inline toggle-panel definition.');
        const inline = JSON.parse(description), items = object(inline.items, 'items');
        const attrs = object(object(items.properties, 'properties').attrs.properties, 'attrs.properties');
        for (const [name, value] of Object.entries(attrs))
            if (record(value) && hasNativeFormText(value.type))
                properties['/attrs/' + name.split('.').map(encode).join('/')] = rule(value.type);
        return { type: 'toggle-panel', properties };
    }
    function add(path, value) {
        if (!record(value))
            return;
        if (includeAllProperties && value.valueType != null || value.isKeyAttribute === true || value.requiredForBuild === true) {
            requireFormMutation(properties[path] === undefined, `Duplicate control property '${path}'.`);
            requireFormMutation(value.enum == null || record(value.enum) || Array.isArray(value.enum), 'Control property enum must be an object or an array.');
            if (Array.isArray(value.enum))
                requireFormMutation(value.enum.every(item => typeof item === 'string'), 'Control property enum items must be strings.');
            properties[path] = { valueType: typeof value.valueType === 'string' ? value.valueType : null, required: value.requiredForBuild === true,
                allowDevice: value.allowDevice === true, format: typeof value.format === 'string' ? value.format : null,
                acceptedValueTypes: Array.isArray(value.acceptedValueTypes) ? value.acceptedValueTypes : null, isDataFilter: value.isDataFilter === true,
                enumValues: record(value.enum) ? source.keys(value.enum) : Array.isArray(value.enum) ? value.enum : null, isCode: value.isCode === true };
        }
        if (record(value.properties))
            for (const [key, child] of Object.entries(value.properties))
                add(`${path}/${encode(key)}`, child);
    }
    for (const [key, value] of Object.entries(configurations)) {
        if (key === 'attrs' && record(value) && record(value.properties))
            for (const [name, child] of Object.entries(value.properties))
                add('/attrs/' + encode(name), child);
        else if (!['attrs', 'id', 'type', 'children'].includes(key))
            add('/' + encode(key), value);
    }
    properties['/nv_label'] ??= rule('string');
    if (includeAllProperties)
        for (const [path, type, devices] of [
            ['/attrs/common/css', 'string', false], ['/attrs/common/hide', 'boolean', true], ['/attrs/common/cid', 'string', false],
            ['/attrs/common/class', 'string', false], ['/attrs/common/zidx', 'number', true], ['/attrs/common/margin', 'object', true],
            ['/attrs/common/padding', 'object', true], ['/attrs/common/grid/position', 'object', true],
        ])
            properties[path] ??= rule(type, false, devices);
    return { type, properties };
}
function expected(value, type) {
    return type === 'string' ? typeof value === 'string' : type === 'boolean' ? typeof value === 'boolean' : type === 'number' ? typeof value === 'number'
        : type === 'array' ? Array.isArray(value) : true;
}
export function expandControlPropertyOverrides(overrides, contract) {
    const expanded = [];
    function expand(path, value) {
        if (!contract.properties[path] && record(value) && Object.keys(value).length
            && Object.keys(contract.properties).some(supported => supported.startsWith(path + '/'))) {
            for (const [key, child] of Object.entries(value))
                expand(path + '/' + encode(key), child);
        }
        else
            expanded.push({ path, value: structuredClone(value) });
    }
    for (const override of overrides)
        expand(override.path, override.value);
    return expanded;
}
/** Complete static override stage. Unknown native properties retain Builder's 'any' contract. */
export function applyControlPropertyOverrides(value, overrides, contract, requireRequiredProperties = false, applyPresentationDefaults = true) {
    const control = structuredClone(object(value, 'control')), paths = new Set(), seen = new Set();
    for (const override of overrides) {
        const path = override.path;
        requireFormMutation(!['/id', '/type', '/children'].includes(path) && !path.startsWith('/children/'), 'Control identity and children must be changed with the dedicated structural Tools.');
        const property = contract.properties[path] ?? rule('any');
        requireFormMutation(!property.isCode, `Control type '${contract.type}' property '${path}' must be configured through control_configure_codein.`);
        requireFormMutation(!seen.has(path), `Control type '${contract.type}' has duplicate property path '${path}'.`);
        seen.add(path);
        paths.add(path);
        let value = structuredClone(override.value);
        if (path === '/value' && property.valueType === 'string' && typeof value === 'number' && ['input_number', 'currency', 'percent'].includes(contract.type))
            value = String(value);
        for (const [filter, rule] of Object.entries(contract.properties))
            if (rule.isDataFilter)
                requireFormMutation(!(path === filter || path.startsWith(filter + '/') || filter.startsWith(path + '/') && formPointerGet(value, filter.slice(path.length)) != null), 'Data Filter properties must be configured through data_filter_configure.');
        if (value === null) {
            formPointerRemove(control, path);
            paths.delete(path);
            continue;
        }
        requireFormMutation(path !== '/attrs/lablay' || Array.isArray(value) && value.every(slot => slot === null || ['default', 'side', 'top'].includes(String(slot))), `Control type '${contract.type}' property '/attrs/lablay' must use only default, side, or top as a device-aware value such as [null, "top"]. Use /displayLabel to show or hide a label.`);
        const valid = property.allowDevice ? Array.isArray(value) && value.every(slot => slot === null || expected(slot, property.valueType))
            : expected(value, property.valueType) || property.acceptedValueTypes?.some(type => expected(value, type));
        const description = property.valueType === 'enum' && property.enumValues?.length ? `one of: ${property.enumValues.join(', ')}` : `a ${property.valueType ?? ''} value`;
        requireFormMutation(valid, `Control type '${contract.type}' property '${path}' must be ${description}.${property.allowDevice ? ' Use a device-aware array such as [null, value] when configuring this property.' : ''}`);
        if (property.format === 'boolean' && typeof value === 'string' && /^(true|false)$/i.test(trimNativeFormText(value)))
            value = trimNativeFormText(value).toLowerCase() === 'true';
        else if (property.format === 'font-awesome-class' && typeof value === 'string' && hasNativeFormText(value)
            && bareIcon.test(trimNativeFormText(value))) {
            const icon = trimNativeFormText(value);
            value = 'fa-regular ' + (icon.startsWith('fa-') ? icon : 'fa-' + icon);
        }
        formPointerSet(control, path, value);
    }
    if (applyPresentationDefaults) {
        const label = hasNativeFormText(control.label) ? control.label : undefined;
        if (!seen.has('/nv_label') && !hasNativeFormText(control.nv_label)) {
            const binding = hasNativeFormText(control.binding) ? control.binding : undefined;
            control.nv_label = binding ? (binding.startsWith('field_') ? binding : 'field_' + binding) : label ?? `${control.type ?? ''}_${control.id ?? ''}`;
        }
        if (contract.properties['/attrs/placeholder'] && !seen.has('/attrs/placeholder') && record(control.attrs) && control.attrs.placeholder == null && label) {
            const selection = ['checkbox', 'radio', 'datepicker', 'daterange', 'time', 'identity-picker', 'organization-picker', 'cost-center-picker', 'location-picker', 'metadata', 'mutiple-metadata', 'lookup', 'lookup-list'].includes(String(control.type));
            control.attrs.placeholder = /[\u3400-\u9fff]/.test(label) ? `${selection ? '请选择' : '请输入'}${label}` : `${selection ? 'Select' : 'Enter'} ${label}`;
        }
    }
    if (requireRequiredProperties) {
        const missing = Object.entries(contract.properties).filter(([path, rule]) => rule.required && !rule.isCode && !paths.has(path)).map(([path]) => path);
        requireFormMutation(!missing.length, `Control type '${contract.type}' requires properties: ${missing.join(', ')}.`);
    }
    return control;
}
