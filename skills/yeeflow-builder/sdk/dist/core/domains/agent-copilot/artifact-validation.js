import { isBuilderWhitespace } from '../../../contracts/text.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { sameAkAgentValue as same, validateCompleteAkAgentDefinition } from './definition-validation.js';
import { validateAkAgentComponentValues } from './component-values.js';
import { akAgentSettingsContractIssues, akAgentToolSettingsIssues } from './settings-contract.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonempty = (v) => typeof v === 'string' && !isBuilderWhitespace(v);
function changedVariables(before, after) {
    const changed = new Set();
    for (const direction of ['InputVariables', 'OutputVariables']) {
        const a = new Map((before?.[direction] ?? []).filter(v => v != null && v.id).map(v => [v.id, v.type]));
        const b = new Map((after?.[direction] ?? []).filter(v => v != null && v.id).map(v => [v.id, v.type]));
        for (const id of new Set([...a.keys(), ...b.keys()]))
            if (a.has(id) !== b.has(id) || a.get(id) !== b.get(id))
                changed.add(id);
    }
    return changed;
}
function references(value, changed) {
    return Array.isArray(value) ? value.some(v => references(v, changed))
        : object(value) && (typeof value.id === 'string' && changed.has(value.id) || Object.values(value).some(v => references(v, changed)));
}
function bindingSettings(settings, inputs, outputs, changed) {
    const selected = {};
    for (const key of ['Inputs', 'Outputs'])
        if (Object.hasOwn(settings, key)) {
            const value = settings[key];
            if (key === 'Inputs' ? inputs : outputs)
                selected[key] = value;
            else if (Array.isArray(value) && changed.size)
                selected[key] = value.filter(item => references(item, changed));
        }
    return selected;
}
/** All eleven subtype resources and the shared value contract are consumed from the fixed resource snapshot. */
export function validateCompleteAkAgentArtifact(value, copilot, resources, baseline) {
    validateCompleteAkAgentDefinition(value, copilot, baseline);
    const changedVars = changedVariables(baseline?.Draft, value.Draft), varsChanged = baseline != null && changedVars.size > 0;
    for (const component of (value.Components ?? []).filter(c => c.Type === 2)) {
        const original = baseline?.Components?.find(c => BigInt(c.ID) === BigInt(component.ID)), settings = component.Settings, old = original?.Settings;
        if (original && same(old, settings) && !varsChanged)
            continue;
        if (!object(settings))
            continue;
        const changed = (...keys) => !original || keys.some(k => Object.hasOwn(old, k) !== Object.hasOwn(settings, k) || !same(old[k], settings[k]));
        if (copilot && changed('resType', 'messageToDisplay') && (changed('resType') && !(typeof settings.resType === 'string' && ['1', '2', '3'].includes(settings.resType))
            || settings.resType === '3' && !nonempty(settings.messageToDisplay)))
            return { code: 'agent_component_settings_invalid', message: 'Copilot Tool responses require resType 1, 2 or 3; mode 3 requires messageToDisplay.', componentId: component.ID };
        const path = `schemas/akagent/components/subtype-${component.SubType}.schema.json`;
        if (!resources.some(r => r.relativePath === path))
            return { code: 'agent_component_schema_unavailable', message: `Settings schema for Tool SubType ${component.SubType} is unavailable.`, subType: component.SubType };
        const schemaDocument = requireFixedResource(resources, path, 'Schema');
        const valuePath = 'schemas/akagent/components/variable-value.schema.json';
        if (!resources.some(r => r.relativePath === valuePath))
            return { code: 'agent_component_schema_unavailable', message: 'The shared Tool input/output Value schema is unavailable.' };
        const valueSchema = JSON.parse(requireFixedResource(resources, valuePath, 'Schema').content);
        const validateBindings = (selected, editor = (direction, id) => component.SubType === 3 && direction === 'Inputs' && ['Filters', 'Fields', 'Sorts'].includes(id)) => validateAkAgentComponentValues(valueSchema, selected, value.Draft.InputVariables ?? [], value.Draft.OutputVariables ?? [], editor, [4, 5].includes(component.SubType));
        const issues = validateBindings(bindingSettings(settings, changed('Inputs'), changed('Outputs'), changedVars));
        if (component.SubType === 11 && Object.hasOwn(settings, 'generateFileName') && (changed('generateFileName') || varsChanged && references(settings.generateFileName, changedVars)))
            issues.push(...validateBindings({ Inputs: [{ Id: 'generateFileName', Type: 'text', FillType: '2', Value: settings.generateFileName }] }, () => false));
        if (component.SubType === 11 && Array.isArray(settings.templateFiles) && (changed('templateFiles') || varsChanged && references(settings.templateFiles, changedVars)))
            for (const template of settings.templateFiles)
                if (object(template) && Object.hasOwn(template, 'fields'))
                    issues.push(...validateBindings(bindingSettings({ Inputs: template.fields }, changed('templateFiles'), false, changedVars), () => false));
        if (issues.length)
            return { code: 'agent_component_settings_invalid', message: issues[0], componentId: component.ID, issues };
        const configurations = JSON.parse(schemaDocument.content).configurations;
        if (!object(configurations))
            throw new Error(`Component schema '${path}' must define configurations.`);
        const schemaIssues = akAgentSettingsContractIssues(settings, { valueType: 'object', properties: configurations }, 'Settings', old, original != null);
        if (schemaIssues.length)
            return { code: 'agent_component_settings_invalid', message: `Tool component SubType ${component.SubType} settings do not match its subtype schema.`, componentId: component.ID, issues: schemaIssues };
        const contractIssues = akAgentToolSettingsIssues(component.SubType, settings, old);
        if (contractIssues.length)
            return { code: 'agent_component_settings_invalid', message: `Tool component SubType ${component.SubType} settings do not match its subtype contract.`, componentId: component.ID, issues: contractIssues };
    }
    return null;
}
export function validateAkAgentTemperature(model, baseline, approved) {
    if (same(model.Temperature, baseline?.Temperature))
        return;
    if (typeof model.Temperature !== 'number')
        throw new Error('Temperature changes must specify an approved numeric value.');
    if (!Number.isFinite(model.Temperature) || model.Temperature < 0 || model.Temperature > 2)
        throw new Error('/Draft/Model/Temperature: must be a number between 0 and 2.');
    if (approved?.allowTemperature !== true)
        throw new Error("Temperature changes require the selected model's authoritative AllowTemperature=true.");
    const selection = approved.model;
    if (!selection || ['Id', 'Type', 'ConnectionId', 'Temperature'].some(k => !same(selection[k], model[k])))
        throw new Error('Temperature and model identity must match the approved model selection.');
}
