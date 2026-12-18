import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { isNativeGuid } from '../../../contracts/native-guid.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeListEnumerable } from './native-definition-projection.js';
import { dataListLookupSourceIssue } from './field-rules.js';
const builtInFileTypes = new Set(['word', 'excel', 'ppt', 'pdf', 'img', 'video', 'audio']);
const placeholderRequiredOnCreate = new Set(['metadata', 'mutiple-metadata', 'datepicker', 'time']);
const fileExtensionCategories = new Map([
    ['doc', 'word'], ['docx', 'word'], ['xls', 'excel'], ['xlsx', 'excel'], ['ppt', 'ppt'], ['pptx', 'ppt'], ['pdf', 'pdf'],
    ['jpg', 'img'], ['jpeg', 'img'], ['png', 'img'], ['gif', 'img'], ['webp', 'img'],
    ['mp4', 'video'], ['mov', 'video'], ['avi', 'video'], ['mkv', 'video'],
    ['mp3', 'audio'], ['wav', 'audio'], ['aac', 'audio'], ['flac', 'audio'],
].map(([extension, category]) => [ordinalIgnoreCaseKey(extension), category]));
function argument(message, parameter) {
    throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter);
}
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function required(value) {
    if (value === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
const stringNode = (value, hashContext) => Val.create(value, nativeJsonDomTypes.string, undefined, hashContext);
const stringValue = (value) => value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
const nonblank = (value) => value !== null && !isBuilderWhitespace(value);
const trimDots = (value) => value.replace(/^\.+/, '');
export function validateNativeDataListFieldDefaultValue(type, value) {
    if (type === 'switch' && (value.valueKind !== 'String' || !['true', 'false'].includes(value.getString() ?? '')))
        argument('switch defaultValue must be the string "true" or "false".', 'value');
}
export function normalizeNativeDataListFieldDefaultValue(type, value, operations) {
    if (type !== 'switch')
        return value;
    const requested = value.valueKind === 'String' ? value.getString() : value.valueKind === 'True' ? 'true' : value.valueKind === 'False' ? 'false' : null;
    const normalizedRequest = requested === null ? null : operations.ToLowerInvariant(trimBuilderWhitespace(requested));
    const normalized = ['true', 'yes', 'y', '1', '是', '是的', '对', '开启', '开', '启用'].includes(normalizedRequest ?? '') ? 'true'
        : ['false', 'no', 'n', '0', '否', '不是', '不', '关闭', '关', '禁用'].includes(normalizedRequest ?? '') ? 'false' : null;
    if (normalized === null)
        argument('switch defaultValue must clearly mean true/yes/是 or false/no/否.', 'value');
    return new NativeJsonElement(serializeNativeJson(normalized, { kind: 'string' }, 'default'));
}
export function ensureNativeDataListFieldCreatePlaceholder(type, displayName, rules) {
    const needsPlaceholder = placeholderRequiredOnCreate.has(type ?? '') || type === 'radio' && required(rules).get('displayStyle')?.getValue(nativeJsonDomTypes.string) === 'dropdown';
    if (!needsPlaceholder)
        return;
    const existing = stringValue(required(rules).get('placeholder'));
    if (existing?.success && nonblank(existing.value))
        return;
    const name = trimBuilderWhitespace(required(displayName));
    required(rules).set('placeholder', stringNode(/[\u3400-\u9fff\uf900-\ufaff]/.test(name) ? `请选择${name}` : `Please select ${name}`, required(rules).hashContext));
}
export function normalizeNativeDataListFieldDisplayThousandths(rules) {
    const node = required(rules).get('displayThousandths'), value = node instanceof Val ? node.tryGetValue(nativeJsonDomTypes.int32) : null;
    if (value?.success)
        required(rules).set('displayThousandths', stringNode(String(value.value), required(rules).hashContext));
}
export function normalizeNativeDataListFieldRoundedTo(rules, operations) {
    if (required(rules).get('rounded-to') === null)
        return;
    const node = required(rules).get('rounded-to');
    const error = () => argument('rules.rounded-to must be a string or number from 0 to 10.', 'rules.rounded-to');
    const scalar = node instanceof Val ? node : error();
    const text = scalar.tryGetValue(nativeJsonDomTypes.string);
    let precision;
    if (text.success)
        precision = operations.TryParseInvariantInt32None(text.value) ?? error();
    else {
        const value = scalar.tryGetValue(nativeJsonDomTypes.int32);
        if (!value.success)
            error();
        precision = value.value;
    }
    if (precision < 0 || precision > 10)
        error();
    required(rules).set('rounded-to', stringNode(String(precision), required(rules).hashContext));
}
export function normalizeNativeDataListFieldLookupAddition(rules) {
    const assignments = required(rules).get('addition');
    if (!(assignments instanceof Arr))
        return;
    for (const assignment of assignments)
        if (assignment instanceof Obj && assignment.get('IsShow') === null)
            assignment.set('IsShow', Val.create(true, nativeJsonDomTypes.boolean, undefined, assignment.hashContext));
}
export function normalizeNativeDataListFieldListVariables(rules, operations) {
    const variables = required(rules).get('list-variables');
    if (!(variables instanceof Arr))
        return;
    const normalized = new Arr(undefined, undefined, required(rules).hashContext);
    for (let index = 0; index < variables.count; index++) {
        const variable = variables.getAt(index);
        if (!(variable instanceof Obj) || [...variable].some(([name]) => !['idx', 'id', 'name', 'type', 'editable', 'value', 'displayFieldName'].includes(name))
            || !variable.containsKey('type') || !variable.containsKey('editable')) {
            normalized.add(variable?.deepClone() ?? null);
            continue;
        }
        const fieldIndex = index + 1, generated = new Obj(undefined, undefined, required(rules).hashContext);
        generated.set('idx', stringNode(operations.NewGuid(), generated.hashContext));
        generated.set('id', stringNode(`field_${fieldIndex}`, generated.hashContext));
        const name = stringValue(variable.get('name'));
        generated.set('name', stringNode(name?.success && nonblank(name.value) ? trimBuilderWhitespace(name.value) : `field${fieldIndex}`, generated.hashContext));
        generated.set('type', required(variable.get('type')).deepClone());
        generated.set('editable', required(variable.get('editable')).deepClone());
        if (variable.get('value') !== null)
            generated.set('value', required(variable.get('value')).deepClone());
        if (variable.get('displayFieldName') !== null)
            generated.set('displayFieldName', required(variable.get('displayFieldName')).deepClone());
        normalized.add(generated);
    }
    required(rules).set('list-variables', normalized);
}
export function normalizeNativeDataListFileTypeRestrictions(rules, operations) {
    let fileTypes, requested;
    const configured = required(rules).get('file_types');
    if (configured instanceof Arr) {
        requested = configured;
        fileTypes = new Obj(undefined, undefined, required(rules).hashContext);
        required(rules).set('file_types', fileTypes);
    }
    else if (configured instanceof Obj && configured.get('value') instanceof Arr) {
        fileTypes = configured;
        requested = configured.get('value');
    }
    else
        argument('file-upload Rules.file_types must be an array of extensions or an object with a value array.');
    const values = new Arr(undefined, undefined, required(rules).hashContext);
    let customExtensions = [];
    for (const item of requested) {
        const text = stringValue(item);
        if (!text?.success || !nonblank(text.value))
            argument('file-upload Rules.file_types.value entries must be non-empty strings.');
        const type = operations.ToLowerInvariant(trimBuilderWhitespace(text.value)), category = builtInFileTypes.has(type) ? type : fileExtensionCategories.get(ordinalIgnoreCaseKey(type)) ?? null;
        if (category !== null) {
            if (![...values].some(node => node?.getValue(nativeJsonDomTypes.string) === category))
                values.add(stringNode(category, values.hashContext));
        }
        else if (type !== 'other')
            customExtensions.push(trimDots(type));
    }
    const custom = stringValue(fileTypes.get('cusValue'));
    if (custom?.success && nonblank(custom.value))
        for (const item of custom.value.split(',')) {
            const extension = trimBuilderWhitespace(item);
            if (extension.length > 0)
                customExtensions.push(operations.ToLowerInvariant(trimDots(extension)));
        }
    customExtensions = [...new Set(customExtensions)];
    // Original Any reads requested strings again, without trimming them, after normalization of custom extensions.
    if ([...requested].some(node => { const value = node?.getValue(nativeJsonDomTypes.string); return typeof value === 'string' && ordinalIgnoreCaseKey(value) === 'OTHER'; }) && customExtensions.length === 0)
        argument("file-upload Rules.file_types.value 'other' requires Rules.file_types.cusValue.");
    if (customExtensions.length > 0) {
        values.add(stringNode('other', values.hashContext));
        fileTypes.set('cusValue', stringNode(customExtensions.join(','), fileTypes.hashContext));
    }
    else
        fileTypes.remove('cusValue');
    fileTypes.set('value', values);
    required(rules).set('file_typeslimit', Val.create(true, nativeJsonDomTypes.boolean, undefined, required(rules).hashContext));
}
export class NativeDataListFieldRulesValidationError extends NativeChildRuntimeError {
    FieldType;
    InvalidPath;
    AllowedRules;
    SampleRules;
    constructor(FieldType, InvalidPath, message, AllowedRules, sampleRules) {
        super('ArgumentException', message);
        this.FieldType = FieldType;
        this.InvalidPath = InvalidPath;
        this.AllowedRules = AllowedRules;
        this.SampleRules = sampleRules?.clone() ?? null;
    }
    ToDetails() {
        return { FieldType: this.FieldType, InvalidPath: this.InvalidPath, AllowedRules: this.AllowedRules, SampleRules: this.SampleRules,
            RetryInstruction: 'Correct invalidPath using allowedRules and sampleRules, preserving unrecognized properties. Formula-backed values must be delegated to the Formula Agent.' };
    }
}
export function validateNativeNewLookupSource(rules) {
    const input = rules?.valueKind === 'Object' ? JSON.parse(rules.getRawText()) : undefined;
    const appId = rules?.valueKind === 'Object' ? rules.tryGetProperty('appid') : undefined;
    const issue = dataListLookupSourceIssue(input, appId?.valueKind === 'Number' && /^-?\d+$/.test(appId.getRawText()));
    if (issue)
        throw new NativeDataListFieldRulesValidationError('lookup', issue.path, issue.message, [], null);
}
export function createNativeDataListAllowedFieldRules(allowed) {
    return [...nativeListEnumerable(allowed)].map(([name, value]) => createRuleContract(name, value?.asObject() ?? null));
}
function createRuleContract(name, contract) {
    const ValueType = contract?.get('valueType')?.getValue(nativeJsonDomTypes.string) ?? null;
    const Description = contract?.get('description')?.getValue(nativeJsonDomTypes.string) ?? null;
    const values = contract?.get('enum'), EnumValues = values instanceof Obj ? [...values].map(([key]) => key) : null;
    const properties = contract?.get('properties'), Properties = properties instanceof Obj ? createNativeDataListAllowedFieldRules(properties) : null;
    return { Name: name, ValueType, Description, EnumValues, Properties };
}
const fieldRuleMembers = [];
const fieldRuleContractType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListFieldRuleContract', constructorParameters: true, members: fieldRuleMembers };
fieldRuleMembers.push({ name: 'Name', jsonName: 'name', type: { kind: 'string' } }, { name: 'ValueType', jsonName: 'valueType', type: { kind: 'string' } }, { name: 'Description', jsonName: 'description', type: { kind: 'string' } }, { name: 'EnumValues', jsonName: 'enumValues', type: { kind: 'array', element: { kind: 'string' } } }, { name: 'Properties', jsonName: 'properties', type: { kind: 'array', element: fieldRuleContractType } });
export const nativeDataListFieldRuleContractJsonType = fieldRuleContractType;
export const nativeDataListFieldRulesValidationDetailsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListFieldRulesValidationDetails', constructorParameters: true, members: [
        { name: 'FieldType', jsonName: 'fieldType', type: { kind: 'string' } }, { name: 'InvalidPath', jsonName: 'invalidPath', type: { kind: 'string' } },
        { name: 'AllowedRules', jsonName: 'allowedRules', type: { kind: 'array', element: fieldRuleContractType } },
        { name: 'SampleRules', jsonName: 'sampleRules', type: { kind: 'json-element', nullable: true } }, { name: 'RetryInstruction', jsonName: 'retryInstruction', type: { kind: 'string' } },
    ] };
/** Empty object Rules return before Catalog access in the original asynchronous entry. */
export const nativeDataListFieldRulesAreEmpty = (rules) => rules.valueKind === 'Object' && rules.enumerateObject().next().done === true;
/** Original post-Catalog ValidateAsync stages. No normalizer runs while validating the caller's Rules. */
export function validateNativeDataListFieldRulesDocument(type, rules, content, relativePath, sampleRules = null, allowFormulaValues = false, baselineRules = null, hashContext) {
    const schema = Node.parse(content, undefined, {}, hashContext)?.asObject() ?? invalidData(`Schema '${relativePath}' must be a JSON object.`);
    const allowed = schema.get('configurations')?.get('Rules')?.get('properties')?.asObject() ?? invalidData(`Schema '${relativePath}' does not define Rules properties.`);
    const fail = (path, message, currentAllowed = allowed) => {
        throw new NativeDataListFieldRulesValidationError(type, path, message, createNativeDataListAllowedFieldRules(currentAllowed), sampleRules);
    };
    if (rules.valueKind !== 'Object')
        fail('Rules', 'Data List field Rules must be a JSON object.');
    const requested = required(Node.parse(rules.getRawText(), undefined, {}, hashContext)).asObject();
    const baseline = baselineRules?.valueKind === 'Object' ? required(Node.parse(baselineRules.getRawText(), undefined, {}, hashContext)).asObject() : null;
    const changed = (...names) => baseline === null || names.some(name => !Node.deepEquals(requested.get(name), baseline.get(name)));
    if (type === 'radio' && changed('choices'))
        validateRadioChoices(rules, fail);
    if (type === 'richtext' && changed('richtext-type', 'richtext-choose-toolbar'))
        validateRichTextToolbar(rules, fail);
    if (type === 'rate' && changed('rate-type', 'icon'))
        validateRateShape(rules, fail);
    if (type === 'list' && changed('list-variables'))
        validateListVariables(rules, fail);
    validateRuleObject(requested, allowed, allowFormulaValues, 'Rules', fail, baseline);
}
function validateRadioChoices(rules, fail) {
    const choices = rules.tryGetProperty('choices');
    if (choices === undefined)
        return;
    if (choices.valueKind !== 'Array')
        fail('Rules.choices', 'Rules.choices must be an array of non-empty strings.');
    for (const choice of choices.enumerateArray())
        if (choice.valueKind !== 'String' || isBuilderWhitespace(choice.getString() ?? ''))
            fail('Rules.choices', 'Rules.choices entries must be non-empty strings; label/value objects are not supported.');
}
function validateRichTextToolbar(rules, fail) {
    const type = rules.tryGetProperty('richtext-type'), custom = type?.valueKind === 'String' && type.getString() === 'custom';
    const toolbar = rules.tryGetProperty('richtext-choose-toolbar');
    if (toolbar !== undefined && !custom)
        fail('Rules.richtext-choose-toolbar', "Rules.richtext-choose-toolbar is allowed only when Rules.richtext-type is 'custom'.");
    if (!custom)
        return;
    if (toolbar === undefined || toolbar.valueKind !== 'Array')
        fail('Rules.richtext-choose-toolbar', "Rules.richtext-type 'custom' requires Rules.richtext-choose-toolbar as a string array.");
    for (const item of toolbar.enumerateArray())
        if (item.valueKind !== 'String' || isBuilderWhitespace(item.getString() ?? ''))
            fail('Rules.richtext-choose-toolbar', 'Rules.richtext-choose-toolbar entries must be non-empty strings.');
}
function validateRateShape(rules, fail) {
    const type = rules.tryGetProperty('rate-type'), custom = type?.valueKind === 'String' && type.getString() === 'custom', icon = rules.tryGetProperty('icon');
    if (icon !== undefined && !custom)
        fail('Rules.icon', "Rules.icon is allowed only when Rules.rate-type is 'custom'.");
    if (custom && (icon === undefined || icon.valueKind !== 'String' || isBuilderWhitespace(icon.getString() ?? '')))
        fail('Rules.icon', "Rules.rate-type 'custom' requires a non-empty FontAwesome class in Rules.icon.");
}
function requiredListVariableString(variable, property, path, fail) {
    const value = variable.tryGetProperty(property);
    if (value?.valueKind === 'String' && nonblank(value.getString()))
        return trimBuilderWhitespace(value.getString());
    return fail(`${path}.${property}`, `${path}.${property} must be a non-empty string.`);
}
function validateListVariables(rules, fail) {
    const variables = rules.tryGetProperty('list-variables');
    if (variables === undefined)
        return;
    if (variables.valueKind !== 'Array' || variables.getArrayLength() === 0)
        fail('Rules.list-variables', 'Rules.list-variables must be a non-empty array.');
    const supportedTypes = ['text', 'number', 'boolean', 'date', 'file', 'metadata', 'user', 'costcenter', 'groupselect', 'location', 'lookup', 'img', 'mutiple-metadata'];
    let index = 0;
    for (const variable of variables.enumerateArray()) {
        const path = `Rules.list-variables[${index++}]`;
        if (variable.valueKind !== 'Object')
            fail(path, `${path} must be an object.`);
        const idx = requiredListVariableString(variable, 'idx', path, fail);
        if (!isNativeGuid(idx))
            fail(`${path}.idx`, `${path}.idx must be a UUID.`);
        requiredListVariableString(variable, 'id', path, fail);
        requiredListVariableString(variable, 'name', path, fail);
        const type = requiredListVariableString(variable, 'type', path, fail);
        if (!supportedTypes.includes(type))
            fail(`${path}.type`, `${path}.type is not a supported list-variable type.`);
        const editable = variable.tryGetProperty('editable');
        if (editable === undefined || !['True', 'False'].includes(editable.valueKind))
            fail(`${path}.editable`, `${path}.editable must be a boolean.`);
        const displayName = variable.tryGetProperty('displayFieldName');
        if (displayName !== undefined && (displayName.valueKind !== 'String' || isBuilderWhitespace(displayName.getString() ?? '')))
            fail(`${path}.displayFieldName`, `${path}.displayFieldName must be a non-empty FieldName string.`);
        validateListVariableValue(variable, type, path, fail);
    }
}
function validateListVariableValue(variable, variableType, path, fail) {
    const requiresValue = ['metadata', 'mutiple-metadata', 'lookup'].includes(variableType);
    let value = variable.tryGetProperty('value');
    if (value === undefined) {
        if (requiresValue)
            fail(`${path}.value`, `${path}.value is required when type is '${variableType}'.`);
        return;
    }
    if (value.valueKind === 'String' && variableType === 'lookup') {
        try {
            const document = new NativeJsonDocument(value.getString());
            try {
                value = document.rootElement.clone();
            }
            finally {
                document.dispose();
            }
        }
        catch (error) {
            if (!(error instanceof NativeJsonParseError))
                throw error;
            fail(`${path}.value`, `${path}.value must be a JSON object for lookup fields.`);
        }
    }
    if (value.valueKind !== 'Object')
        fail(`${path}.value`, `${path}.value must be an object.`);
    if (variableType === 'metadata' || variableType === 'mutiple-metadata') {
        const source = value.tryGetProperty('source');
        if (source === undefined || source.valueKind !== 'String' || !['0', 'app'].includes(source.getString() ?? ''))
            fail(`${path}.value`, `${path}.value requires source ('0' or 'app') and non-empty categoryId.`);
        const categoryId = value.tryGetProperty('categoryId');
        if (categoryId === undefined || categoryId.valueKind !== 'String' || isBuilderWhitespace(categoryId.getString() ?? ''))
            fail(`${path}.value`, `${path}.value requires source ('0' or 'app') and non-empty categoryId.`);
    }
    else if (variableType === 'lookup') {
        const listId = value.tryGetProperty('ListID');
        if (listId === undefined || listId.valueKind !== 'String' || isBuilderWhitespace(listId.getString() ?? ''))
            fail(`${path}.value.ListID`, `${path}.value.ListID must be a non-empty string.`);
    }
}
function validateRuleObject(requested, allowed, allowFormulaValues, path, fail, baseline = null) {
    for (const [name, value] of requested) {
        if (baseline !== null && baseline.containsKey(name) && Node.deepEquals(value, baseline.get(name)))
            continue;
        const contract = allowed.get(name)?.asObject() ?? null;
        if (contract === null)
            continue;
        if (contract.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true && !allowFormulaValues)
            fail(`${path}.${name}`, `${path}.${name} is formula-backed and must be configured through a Formula Agent.`, allowed);
        validateRuleValue(value, contract, allowed, allowFormulaValues, `${path}.${name}`, fail, baseline?.get(name) ?? null);
    }
}
function validateRuleValue(value, contract, allowed, allowFormulaValues, path, fail, baseline = null) {
    if (value === null)
        fail(path, `${path} cannot be null.`, allowed);
    const type = contract.get('valueType')?.getValue(nativeJsonDomTypes.string);
    const valid = type === 'string' ? value instanceof Val && value.tryGetValue(nativeJsonDomTypes.string).success
        : type === 'boolean' ? value instanceof Val && value.tryGetValue(nativeJsonDomTypes.boolean).success
            : type === 'number' ? value instanceof Val && (value.tryGetValue(nativeJsonDomTypes.int32).success || value.tryGetValue(nativeJsonDomTypes.int64).success || value.tryGetValue(nativeJsonDomTypes.decimal).success)
                : type === 'array' ? value instanceof Arr : type === 'object' ? value instanceof Obj : type === 'enum' ? value instanceof Val : true;
    if (!valid)
        fail(path, `${path} must have Schema valueType '${type ?? ''}'.`, allowed);
    if (allowFormulaValues && contract.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) === true && value instanceof Arr && value.count === 0)
        fail(path, `${path} must contain a non-empty formula token array.`, allowed);
    const properties = contract.get('properties');
    if (properties instanceof Obj && value instanceof Obj)
        validateRuleObject(value, properties, allowFormulaValues, path, fail, baseline instanceof Obj ? baseline : null);
    if (type === 'enum' && contract.get('enum') instanceof Obj) {
        const values = contract.get('enum'), candidate = value.toJsonString().replace(/^"+|"+$/g, '');
        if (!values.containsKey(candidate))
            fail(path, `${path} must be one of: ${[...values].map(([name]) => name).join(', ')}.`, allowed);
    }
}
