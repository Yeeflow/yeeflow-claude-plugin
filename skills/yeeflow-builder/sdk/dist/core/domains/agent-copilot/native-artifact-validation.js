import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, cloneNativeJsonNode } from '../../native-json-node.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { validateCompleteNativeAkAgentDefinition } from './native-definition-validation.js';
import { sameCompleteNativeAkAgentElements, sameCompleteNativeAkAgentProperty, nativeAkAgentNullReference } from './native-validation-json.js';
import { validateCompleteNativeAkAgentComponentValues } from './native-component-values.js';
import { validateCompleteNativeAkAgentSettingsContract, validateCompleteNativeAkAgentToolSettings } from './native-settings-contract.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
export class NativeAkAgentArtifactSchemaError extends Error {
    exceptionType = 'InvalidDataException';
}
function changedVariables(before, after) {
    const changed = new Set();
    for (const direction of ['InputVariables', 'OutputVariables']) {
        const collect = (draft) => {
            const types = new Map();
            for (const variable of draft?.[direction] ?? [])
                if (variable !== null && variable.Id !== null && variable.Id !== '')
                    types.set(variable.Id, variable.Type);
            return types;
        };
        const a = collect(before), b = collect(after);
        for (const id of new Set([...a.keys(), ...b.keys()]))
            if (a.has(id) !== b.has(id) || a.get(id) !== b.get(id))
                changed.add(id);
    }
    return changed;
}
function referencesChanged(value, changed) {
    if (value.valueKind === 'Array')
        return [...value.enumerateArray()].some(item => referencesChanged(item, changed));
    if (value.valueKind !== 'Object')
        return false;
    const id = value.tryGetProperty('id');
    return id?.valueKind === 'String' && changed.has(id.getString()) || [...value.enumerateObject()].some(property => referencesChanged(property.value, changed));
}
function bindingSettings(settings, inputs, outputs, changed) {
    const selected = new Map();
    for (const key of ['Inputs', 'Outputs']) {
        const value = settings.tryGetProperty(key);
        if (!value)
            continue;
        if (key === 'Inputs' ? inputs : outputs)
            selected.set(key, new NativeJsonElement(value.getRawText()));
        else if (value.valueKind === 'Array' && changed.size > 0)
            selected.set(key, new NativeJsonElement(serializeNativeJson([...value.enumerateArray()].filter(item => referencesChanged(item, changed)), { kind: 'array', element: { kind: 'json-element' } }, 'default')));
    }
    return serializeCompleteNativeAkAgentNodeValue(selected, 'default');
}
function* values(...args) {
    const iterator = validateCompleteNativeAkAgentComponentValues(...args);
    let step = iterator.next();
    while (!step.done) {
        let valid;
        try {
            valid = yield step.value;
        }
        catch (error) {
            step = iterator.throw(error);
            continue;
        }
        step = iterator.next(valid);
    }
    return step.value;
}
const nonempty = (value, key) => {
    const item = value.tryGetProperty(key);
    return item?.valueKind === 'String' && !isBuilderWhitespace(item.getString());
};
const objectRequired = () => { throw new NativeJsonValueError('InvalidOperationException', "The node must be of type 'JsonObject'."); };
/** Complete original pure Artifact validation. The consumer drives the current token, authorized Catalog and actual independent Schema registry. */
export function* validateCompleteNativeAkAgentArtifact(value, copilot, baseline = null) {
    yield { kind: 'CheckCancellation' };
    validateCompleteNativeAkAgentDefinition(value, copilot, baseline);
    const changed = changedVariables(baseline?.Draft ?? null, value.Draft), variablesChanged = baseline !== null && changed.size > 0;
    let compiled = false;
    for (const component of value.Components ?? []) {
        if (component === null)
            nativeAkAgentNullReference();
        if (component.Type !== 2)
            continue;
        const original = baseline?.Components?.find(item => { if (item === null)
            nativeAkAgentNullReference(); return item.ID === component.ID; });
        const settingsChanged = !original || !sameCompleteNativeAkAgentElements(original.Settings, component.Settings);
        if (!settingsChanged && !variablesChanged || component.Settings.valueKind !== 'Object')
            continue;
        const propertyChanged = (...keys) => !original || keys.some(key => !sameCompleteNativeAkAgentProperty(original.Settings, component.Settings, key));
        const reject = (message, issues) => ({ code: 'agent_component_settings_invalid', message, componentId: String(component.ID), ...(issues ? { issues } : {}) });
        if (copilot && propertyChanged('resType', 'messageToDisplay')) {
            const response = component.Settings.tryGetProperty('resType');
            if (propertyChanged('resType') && (!response || response.valueKind !== 'String' || !['1', '2', '3'].includes(response.getString()))
                || response?.valueKind === 'String' && response.getString() === '3' && !nonempty(component.Settings, 'messageToDisplay'))
                return reject('Copilot Tool responses require resType 1, 2 or 3; mode 3 requires messageToDisplay.');
        }
        const document = (yield { kind: 'ReadSchema', relativePath: `schemas/akagent/components/subtype-${component.SubType}.schema.json` });
        if (document === null)
            return { code: 'agent_component_schema_unavailable', message: `Settings schema for Tool SubType ${component.SubType} is unavailable.`, subType: component.SubType };
        if (!compiled) {
            const valueDocument = (yield { kind: 'ReadSchema', relativePath: 'schemas/akagent/components/variable-value.schema.json' });
            if (valueDocument === null)
                return { code: 'agent_component_schema_unavailable', message: 'The shared Tool input/output Value schema is unavailable.' };
            yield { kind: 'CompileVariableValueSchema', document: valueDocument };
            compiled = true;
        }
        const inputs = value.Draft?.InputVariables ?? [], outputs = value.Draft?.OutputVariables ?? [];
        const bindingIssues = yield* values(bindingSettings(component.Settings, propertyChanged('Inputs'), propertyChanged('Outputs'), changed), inputs, outputs, (direction, id) => component.SubType === 3 && direction === 'Inputs' && ['Filters', 'Fields', 'Sorts'].includes(id), [4, 5].includes(component.SubType));
        const name = component.SubType === 11 ? component.Settings.tryGetProperty('generateFileName') : undefined;
        if (name && (propertyChanged('generateFileName') || variablesChanged && referencesChanged(name, changed))) {
            const variable = new Map([['Id', new NativeJsonElement('"generateFileName"')], ['Type', new NativeJsonElement('"text"')], ['FillType', new NativeJsonElement('"2"')], ['Value', name]]);
            bindingIssues.push(...yield* values(serializeCompleteNativeAkAgentNodeValue(new Map([['Inputs', [variable]]]), 'default'), inputs, outputs, () => false));
        }
        const templates = component.SubType === 11 ? component.Settings.tryGetProperty('templateFiles') : undefined;
        if (templates && (propertyChanged('templateFiles') || variablesChanged && referencesChanged(templates, changed)) && templates.valueKind === 'Array') {
            for (const template of templates.enumerateArray()) {
                const fields = template.tryGetProperty('fields');
                if (fields)
                    bindingIssues.push(...yield* values(bindingSettings(serializeCompleteNativeAkAgentNodeValue(new Map([['Inputs', fields]]), 'default'), propertyChanged('templateFiles'), false, changed), inputs, outputs, () => false));
            }
        }
        if (bindingIssues.length > 0)
            return reject(bindingIssues[0], bindingIssues);
        const schema = new NativeJsonElement(document.content);
        if (schema.valueKind === 'Null')
            throw new NativeAkAgentArtifactSchemaError(`Component schema '${document.relativePath}' must be a JSON object.`);
        if (schema.valueKind !== 'Object')
            objectRequired();
        const configurations = nativeNodeObject(schema).get('configurations');
        if (configurations === undefined || configurations === null || configurations instanceof NativeJsonElement && configurations.valueKind === 'Null')
            throw new NativeAkAgentArtifactSchemaError(`Component schema '${document.relativePath}' must define configurations.`);
        if (!(configurations instanceof Map) && !(configurations instanceof NativeJsonElement && configurations.valueKind === 'Object'))
            objectRequired();
        const settingsNode = new NativeJsonElement(serializeNativeJson(component.Settings, { kind: 'json-element' }, 'context'));
        const contract = new Map([['valueType', new NativeJsonElement('"object"')], ['properties', cloneNativeJsonNode(configurations)]]);
        const previous = original ? new NativeJsonElement(original.Settings.getRawText()) : null;
        const schemaIssues = validateCompleteNativeAkAgentSettingsContract(settingsNode, contract, 'Settings', previous, original !== undefined);
        if (schemaIssues.length > 0)
            return reject(`Tool component SubType ${component.SubType} settings do not match its subtype schema.`, schemaIssues);
        const componentIssues = validateCompleteNativeAkAgentToolSettings(component.SubType, component.Settings, original?.Settings ?? null);
        if (componentIssues.length > 0)
            return reject(`Tool component SubType ${component.SubType} settings do not match its subtype contract.`, componentIssues);
    }
    return null;
}
