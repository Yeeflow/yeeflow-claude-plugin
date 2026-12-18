import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject, nativeJsonNodeDeepEquals, writeNativeJsonNode } from '../../native-json-node.js';
import { deserializeNativeJson, NativeJsonSerializerError } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeAkAgentElementText, sameCompleteNativeAkAgentProperty, isCompleteNativeAkAgentDocumentNameElement } from './native-validation-json.js';
import { validateCompleteNativeAkAgentAccessAppResources } from './native-access-resources.js';
const nil = (node) => node == null || node instanceof NativeJsonElement && node.valueKind === 'Null';
const isObject = (node) => node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object';
const object = (node) => nativeNodeObject(node ?? null);
const array = (node) => Array.isArray(node) ? node
    : node instanceof NativeJsonElement && node.valueKind === 'Array' ? [...node.enumerateArray()] : undefined;
function strictString(node) {
    if (nil(node))
        return null;
    if (node instanceof NativeJsonElement && node.valueKind === 'String')
        return node.getString();
    throw new NativeJsonValueError('InvalidOperationException', node instanceof NativeJsonElement && !['Object', 'Array'].includes(node.valueKind)
        ? `An element of type '${node.valueKind}' cannot be converted to a 'System.String'.` : "The node must be of type 'JsonValue'.");
}
function matches(node, type) {
    if (type === 'any')
        return true;
    if (type === 'object')
        return node instanceof Map || node instanceof NativeJsonElement && node.valueKind === 'Object';
    if (type === 'array')
        return Array.isArray(node) || node instanceof NativeJsonElement && node.valueKind === 'Array';
    if (!(node instanceof NativeJsonElement) || !['String', 'Number', 'True', 'False'].includes(node.valueKind))
        return false;
    if (type === 'enum')
        return true;
    if (type === 'string') {
        if (node.valueKind !== 'String')
            return false;
        node.getString();
        return true;
    }
    if (type === 'boolean')
        return ['True', 'False'].includes(node.valueKind);
    if (type === 'number' && node.valueKind === 'Number') {
        try {
            deserializeNativeJson(node.getRawText(), { kind: 'double' });
            return true;
        }
        catch (error) {
            if (error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException')
                return false;
            throw error;
        }
    }
    return false;
}
/** Complete original recursive Settings contract; raw values are visited only at their original read points. */
export function validateCompleteNativeAkAgentSettingsContract(value, definition, path, original = null, updating = false) {
    if (updating && nativeJsonNodeDeepEquals(value, original))
        return [];
    const contract = object(definition);
    if (nil(value))
        return updating && !nil(contract.get('enum')) ? [`${path} must not be null.`] : [];
    const type = strictString(contract.get('valueType'));
    if (type !== null && !matches(value, type))
        return [`${path} must be ${type}.`];
    const issues = [], allowedNode = contract.get('enum');
    if (isObject(allowedNode)) {
        let actual = writeNativeJsonNode(value), start = 0, end = actual.length;
        while (actual[start] === '"')
            start++;
        while (end > start && actual[end - 1] === '"')
            end--;
        actual = actual.slice(start, end);
        const allowed = object(allowedNode);
        if (!allowed.has(actual))
            issues.push(`${path} must be one of: ${[...allowed.keys()].join(', ')}.`);
    }
    const propertiesNode = isObject(value) ? contract.get('properties') : undefined;
    if (isObject(value) && isObject(propertiesNode))
        for (const [name, raw] of object(propertiesNode)) {
            if (isObject(raw)) {
                const fields = object(value);
                if (fields.has(name))
                    issues.push(...validateCompleteNativeAkAgentSettingsContract(fields.get(name), raw, `${path}.${name}`, object(original)?.get(name) ?? null, updating));
            }
        }
    const values = array(value), items = values ? contract.get('items') : undefined;
    if (values && isObject(items))
        for (let index = 0; index < values.length; index++)
            if (!nil(values[index]))
                issues.push(...validateCompleteNativeAkAgentSettingsContract(values[index], items, `${path}[${index}]`));
    return issues;
}
function nonempty(value, key) {
    if (value.valueKind !== 'Object')
        return false;
    const property = value.tryGetProperty(key);
    return property?.valueKind === 'String' && !isBuilderWhitespace(property.getString());
}
function shape(variables, direction, issues) {
    let index = 0;
    for (const variable of variables.enumerateArray()) {
        if (variable.valueKind !== 'Object' || !nonempty(variable, 'Id') || !nonempty(variable, 'Name') || !nonempty(variable, 'Type')
            || variable.tryGetProperty('FillType') === undefined || !['1', '2'].includes(nativeAkAgentElementText(variable.getProperty('FillType'))))
            issues.push(`Settings.${direction}[${index}] must include Id, Name, Type, and FillType ('1' or '2').`);
        index++;
    }
}
function fixed(variables, ids, direction, issues) {
    if (variables?.valueKind !== 'Array' || variables.getArrayLength() !== ids.length) {
        issues.push(`Settings.${direction} must contain exactly these fixed IDs: ${ids.join(', ')}.`);
        return;
    }
    const actual = [...variables.enumerateArray()].map(item => item.valueKind === 'Object' ? item.tryGetProperty('Id')?.getString() ?? '' : '');
    if (actual.some((id, index) => id !== ids[index]))
        issues.push(`Settings.${direction} IDs and order must be: ${ids.join(', ')}.`);
}
function editInputs(variables, issues) {
    if (variables?.valueKind !== 'Array' || !variables.getArrayLength()) {
        issues.push('Edit Item Inputs must include the fixed ListDataID input.');
        return;
    }
    const entries = [...variables.enumerateArray()], id = entries[0].tryGetProperty('Id');
    if (id === undefined || id.getString() !== 'ListDataID')
        issues.push('Edit Item Inputs must start with the fixed ListDataID input.');
    if (entries.slice(1).some(input => input.tryGetProperty('Id')?.getString() === 'ListDataID'))
        issues.push('Edit Item may contain the fixed ListDataID input only once.');
}
/** Complete original ValidateToolSettings, using JsonElement last-property lookup and exact fixed-ID order. */
export function validateCompleteNativeAkAgentToolSettings(subType, settings, baseline = null) {
    if (settings.valueKind !== 'Object')
        return ['Settings must be an object.'];
    if (subType < 1 || subType > 11)
        return [`Unsupported Tool SubType ${subType}.`];
    const issues = [], changed = (...keys) => baseline === null || keys.some(key => !sameCompleteNativeAkAgentProperty(baseline, settings, key));
    const run = settings.tryGetProperty('runType'), user = settings.tryGetProperty('userType'), runType = nativeAkAgentElementText(run), userType = nativeAkAgentElementText(user);
    if (baseline !== null && changed('runType') && (run?.valueKind !== 'String' || !['1', '2'].includes(runType)))
        issues.push("Settings.runType must be '1' or '2'.");
    if (baseline !== null && changed('userType') && (user?.valueKind !== 'String' || !['1', '2'].includes(userType)))
        issues.push("Settings.userType must be '1' or '2'.");
    const data = settings.tryGetProperty('Data'), selected = data?.valueKind === 'Object' ? data.tryGetProperty('Value') : undefined;
    const hasData = selected !== undefined && !['Null', 'Undefined'].includes(selected.valueKind) && !isBuilderWhitespace(nativeAkAgentElementText(selected));
    if (subType !== 11 && changed('Data') && !hasData)
        issues.push('Settings.Data.Value must identify the selected source for this Tool.');
    if (subType >= 1 && subType <= 6 && changed('userType', 'runAsUserID') && userType === '2' && isBuilderWhitespace(nativeAkAgentElementText(settings.tryGetProperty('runAsUserID'))))
        issues.push("Settings.runAsUserID is required when userType is '2'.");
    if ([3, 4, 5, 6].includes(subType) && changed('Data') && (data?.valueKind !== 'Object' || data.tryGetProperty('AppID') === undefined || data.tryGetProperty('ListSetID') === undefined))
        issues.push('Data list Tools require Settings.Data.AppID and Settings.Data.ListSetID from the selected list.');
    if (subType === 4 && changed('Inputs')) {
        const addInputs = settings.tryGetProperty('Inputs');
        if (addInputs?.valueKind === 'Array' && addInputs.getArrayLength() === 0)
            issues.push('Add Item requires at least one input mapped to a field in the selected data list.');
    }
    if (subType === 7) {
        if (changed('method') && !nonempty(settings, 'method'))
            issues.push('Call API requires Settings.method.');
        if (changed('address') && !nonempty(settings, 'address'))
            issues.push('Call API requires Settings.address.');
    }
    if (subType === 8 && changed('baseurl', 'schema') && !nonempty(settings, 'baseurl'))
        issues.push('Call REST API requires Settings.baseurl; ask the customer to supply it when absent from schema.');
    if (subType === 10 && changed('Data', 'resources') && (data?.valueKind !== 'Object' || data.tryGetProperty('WorkspaceID') === undefined || data.tryGetProperty('AppID') === undefined
        || data.tryGetProperty('ListSetID') === undefined || settings.tryGetProperty('resources')?.valueKind !== 'Object'))
        issues.push('Access App Resources requires Data.WorkspaceID, Data.AppID, Data.ListSetID, and a resources object.');
    if (subType === 10 && changed('Data', 'resources'))
        issues.push(...validateCompleteNativeAkAgentAccessAppResources(settings));
    if (subType === 11 && changed('generateFileName') && (settings.tryGetProperty('generateFileName') === undefined || !isCompleteNativeAkAgentDocumentNameElement(settings.getProperty('generateFileName'))))
        issues.push('Generate Document requires generateFileName as a variable binding or formula Value wrapper.');
    if (subType === 11 && changed('generateMode', 'templateFiles')) {
        const generateMode = settings.tryGetProperty('generateMode');
        if (generateMode?.valueKind === 'String' && generateMode.getString() === 'template'
            && (settings.tryGetProperty('templateFiles')?.valueKind !== 'Array' || !settings.getProperty('templateFiles').getArrayLength()))
            issues.push('Generate Document template mode requires at least one templateFiles entry with source field bindings.');
    }
    const inputs = settings.tryGetProperty('Inputs');
    if (changed('Inputs')) {
        if (inputs?.valueKind !== 'Array')
            issues.push('Settings.Inputs must be an array.');
        else
            shape(inputs, 'Inputs', issues);
    }
    if (subType === 7 && changed('Inputs') && inputs?.valueKind === 'Array')
        for (const input of inputs.enumerateArray()) {
            const type = input.tryGetProperty('Type'), supported = ['text', 'number', 'boolean', 'date', 'img', 'file', 'richtext'];
            if (type !== undefined && !supported.includes(nativeAkAgentElementText(type)))
                issues.push(`Call API input Type '${nativeAkAgentElementText(type)}' is unsupported. Use one of: ${supported.join(', ')}.`);
        }
    const outputs = settings.tryGetProperty('Outputs');
    if (changed('runType', 'Outputs') && runType === '1') {
        if (outputs?.valueKind !== 'Array')
            issues.push("Settings.Outputs must be an array when runType is '1'.");
        else
            shape(outputs, 'Outputs', issues);
    }
    else if (changed('runType', 'Outputs') && runType === '2' && outputs !== undefined)
        issues.push("Settings.Outputs must be omitted when runType is '2'.");
    else if (changed('Outputs') && outputs !== undefined) {
        if (outputs.valueKind !== 'Array')
            issues.push('Settings.Outputs must be an array.');
        else
            shape(outputs, 'Outputs', issues);
    }
    const inputIds = subType === 3 ? ['Filters', 'Fields', 'Sorts', 'PageNumber', 'PageSize'] : [5, 6].includes(subType) ? ['ListDataID']
        : subType === 11 && (settings.tryGetProperty('generateMode') === undefined || settings.getProperty('generateMode').getString() !== 'template') ? ['Content'] : [];
    if (inputIds.length && changed('Inputs', 'generateMode')) {
        if (subType === 5)
            editInputs(inputs, issues);
        else
            fixed(inputs, inputIds, 'Inputs', issues);
    }
    const outputIds = subType === 3 ? ['Data', 'Message', 'Status', 'TotalCount'] : [4, 5, 6].includes(subType) ? ['Data', 'Message', 'Status']
        : [7, 8, 10].includes(subType) ? ['Data', 'Status'] : subType === 11 ? ['FileObject'] : [];
    if (runType === '1' && outputIds.length && changed('runType', 'Outputs'))
        fixed(outputs, outputIds, 'Outputs', issues);
    return issues;
}
