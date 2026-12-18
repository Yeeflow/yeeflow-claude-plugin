import { isBuilderWhitespace } from '../../../contracts/text.js';
import { sameAkAgentValue } from './definition-validation.js';
import { akAgentAccessAppResourcesIssues } from './access-app-resources.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonempty = (v) => typeof v === 'string' && !isBuilderWhitespace(v);
const elementText = (value) => value == null ? ''
    : typeof value === 'object' ? JSON.stringify(value) : typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value);
/** Builder's metadata contract differs from JSON Schema; every supported valueType and recursive shape is retained. */
export function akAgentSettingsContractIssues(value, definition, path, original, updating = false) {
    if (updating && sameAkAgentValue(value, original))
        return [];
    if (value == null)
        return updating && definition.enum != null ? [`${path} must not be null.`] : [];
    const type = definition.valueType;
    if (typeof type === 'string' && !(type === 'any' || type === 'string' && typeof value === 'string' || type === 'boolean' && typeof value === 'boolean'
        || type === 'number' && typeof value === 'number' || type === 'object' && object(value) || type === 'array' && Array.isArray(value)
        || type === 'enum' && !object(value) && !Array.isArray(value)))
        return [`${path} must be ${type}.`];
    const issues = [];
    if (object(definition.enum) && !Object.hasOwn(definition.enum, typeof value === 'string' ? value : JSON.stringify(value)))
        issues.push(`${path} must be one of: ${Object.keys(definition.enum).join(', ')}.`);
    if (object(value) && object(definition.properties))
        for (const [key, contract] of Object.entries(definition.properties))
            if (object(contract) && Object.hasOwn(value, key))
                issues.push(...akAgentSettingsContractIssues(value[key], contract, path + '.' + key, object(original) ? original[key] : undefined, updating));
    if (Array.isArray(value) && object(definition.items))
        value.forEach((item, index) => { if (item != null)
            issues.push(...akAgentSettingsContractIssues(item, definition.items, `${path}[${index}]`)); });
    return issues;
}
export function akAgentToolSettingsIssues(subType, settings, baseline, accessAppResourcesIssues = akAgentAccessAppResourcesIssues) {
    const issues = [], changed = (...keys) => !baseline || keys.some(k => Object.hasOwn(baseline, k) !== Object.hasOwn(settings, k) || !sameAkAgentValue(baseline[k], settings[k]));
    if (!object(settings))
        return ['Settings must be an object.'];
    if (subType < 1 || subType > 11)
        return [`Unsupported Tool SubType ${subType}.`];
    const runType = elementText(settings.runType), userType = elementText(settings.userType), data = settings.Data;
    if (baseline && changed('runType') && !(typeof settings.runType === 'string' && ['1', '2'].includes(runType)))
        issues.push("Settings.runType must be '1' or '2'.");
    if (baseline && changed('userType') && !(typeof settings.userType === 'string' && ['1', '2'].includes(userType)))
        issues.push("Settings.userType must be '1' or '2'.");
    if (subType !== 11 && changed('Data') && !(object(data) && data.Value != null && nonempty(elementText(data.Value))))
        issues.push('Settings.Data.Value must identify the selected source for this Tool.');
    if (subType >= 1 && subType <= 6 && changed('userType', 'runAsUserID') && userType === '2' && !nonempty(elementText(settings.runAsUserID)))
        issues.push("Settings.runAsUserID is required when userType is '2'.");
    if ([3, 4, 5, 6].includes(subType) && changed('Data') && !(object(data) && Object.hasOwn(data, 'AppID') && Object.hasOwn(data, 'ListSetID')))
        issues.push('Data list Tools require Settings.Data.AppID and Settings.Data.ListSetID from the selected list.');
    if (subType === 4 && changed('Inputs') && Array.isArray(settings.Inputs) && settings.Inputs.length === 0)
        issues.push('Add Item requires at least one input mapped to a field in the selected data list.');
    if (subType === 7)
        for (const key of ['method', 'address'])
            if (changed(key) && !nonempty(settings[key]))
                issues.push(`Call API requires Settings.${key}.`);
    if (subType === 8 && changed('baseurl', 'schema') && !nonempty(settings.baseurl))
        issues.push('Call REST API requires Settings.baseurl; ask the customer to supply it when absent from schema.');
    if (subType === 10 && changed('Data', 'resources')) {
        if (!(object(data) && ['WorkspaceID', 'AppID', 'ListSetID'].every(k => Object.hasOwn(data, k)) && object(settings.resources)))
            issues.push('Access App Resources requires Data.WorkspaceID, Data.AppID, Data.ListSetID, and a resources object.');
        issues.push(...accessAppResourcesIssues(settings));
    }
    const fileName = settings.generateFileName;
    const documentName = object(fileName) && (fileName.type === 1 && object(fileName.value) || fileName.type === 2 && Array.isArray(fileName.value) && fileName.value.length > 0 && fileName.value.every(object));
    if (subType === 11 && changed('generateFileName') && !documentName)
        issues.push('Generate Document requires generateFileName as a variable binding or formula Value wrapper.');
    if (subType === 11 && changed('generateMode', 'templateFiles') && settings.generateMode === 'template' && !(Array.isArray(settings.templateFiles) && settings.templateFiles.length > 0))
        issues.push('Generate Document template mode requires at least one templateFiles entry with source field bindings.');
    const shape = (vars, name) => vars.forEach((v, i) => {
        if (!(object(v) && nonempty(v.Id) && nonempty(v.Name) && nonempty(v.Type) && ['1', '2'].includes(elementText(v.FillType))))
            issues.push(`Settings.${name}[${i}] must include Id, Name, Type, and FillType ('1' or '2').`);
    });
    const inputs = settings.Inputs, outputs = settings.Outputs;
    if (changed('Inputs')) {
        if (!Array.isArray(inputs))
            issues.push('Settings.Inputs must be an array.');
        else
            shape(inputs, 'Inputs');
    }
    if (subType === 7 && changed('Inputs') && Array.isArray(inputs))
        for (const input of inputs) {
            const types = ['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'];
            if (object(input) && Object.hasOwn(input, 'Type') && !types.includes(elementText(input.Type)))
                issues.push(`Call API input Type '${elementText(input.Type)}' is unsupported. Use one of: ${types.join(', ')}.`);
        }
    if (changed('runType', 'Outputs') && runType === '1') {
        if (!Array.isArray(outputs))
            issues.push("Settings.Outputs must be an array when runType is '1'.");
        else
            shape(outputs, 'Outputs');
    }
    else if (changed('runType', 'Outputs') && runType === '2' && outputs !== undefined)
        issues.push("Settings.Outputs must be omitted when runType is '2'.");
    else if (changed('Outputs') && outputs !== undefined) {
        if (!Array.isArray(outputs))
            issues.push('Settings.Outputs must be an array.');
        else
            shape(outputs, 'Outputs');
    }
    const fixed = (vars, expected, name) => {
        if (!Array.isArray(vars) || vars.length !== expected.length)
            issues.push(`Settings.${name} must contain exactly these fixed IDs: ${expected.join(', ')}.`);
        else if (!expected.every((id, i) => object(vars[i]) && vars[i].Id === id))
            issues.push(`Settings.${name} IDs and order must be: ${expected.join(', ')}.`);
    };
    const inputIds = subType === 3 ? ['Filters', 'Fields', 'Sorts', 'PageNumber', 'PageSize'] : [5, 6].includes(subType) ? ['ListDataID'] : subType === 11 && settings.generateMode !== 'template' ? ['Content'] : [];
    if (inputIds.length && changed('Inputs', 'generateMode')) {
        if (subType === 5) {
            if (!Array.isArray(inputs) || inputs.length === 0)
                issues.push('Edit Item Inputs must include the fixed ListDataID input.');
            else {
                if (!object(inputs[0]) || inputs[0].Id !== 'ListDataID')
                    issues.push('Edit Item Inputs must start with the fixed ListDataID input.');
                if (inputs.slice(1).some(v => object(v) && v.Id === 'ListDataID'))
                    issues.push('Edit Item may contain the fixed ListDataID input only once.');
            }
        }
        else
            fixed(inputs, inputIds, 'Inputs');
    }
    const outputIds = subType === 3 ? ['Data', 'Message', 'Status', 'TotalCount'] : [4, 5, 6].includes(subType) ? ['Data', 'Message', 'Status']
        : [7, 8, 10].includes(subType) ? ['Data', 'Status'] : subType === 11 ? ['FileObject'] : [];
    if (runType === '1' && outputIds.length && changed('runType', 'Outputs'))
        fixed(outputs, outputIds, 'Outputs');
    return issues;
}
