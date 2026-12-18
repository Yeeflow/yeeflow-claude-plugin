import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { assertJson, canonicalJson, object, ProtocolError } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { isDataListFieldGuid } from './field-guid.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonblank = (value) => typeof value === 'string' && !isBuilderWhitespace(value);
export function dataListLookupSourceIssue(rules, integerToken = true) {
    if (!record(rules))
        return { path: 'Rules', message: 'Specify the source list and display field when creating a Lookup field.' };
    const appId = rules.appid;
    if (!integerToken || typeof appId !== 'number' || !Number.isInteger(appId) || appId < -2147483648 || appId > 2147483647)
        return { path: 'Rules.appid', message: 'Specify the AppID of the Lookup source list.' };
    for (const property of ['listid', 'listsetid', 'listfield'])
        if (!nonblank(rules[property]))
            return { path: `Rules.${property}`, message: `Specify the Lookup source ${property}.` };
}
export class FieldRulesError extends ProtocolError {
    details;
    constructor(type, path, message, allowed, sample) {
        super('datalist_field_rules_invalid', message);
        this.message = message;
        this.details = { fieldType: type, invalidPath: path, allowedRules: fieldRuleContracts(allowed), sampleRules: structuredClone(sample ?? null),
            retryInstruction: 'Correct invalidPath using allowedRules and sampleRules, preserving unrecognized properties. Formula-backed values must be delegated to the Formula Agent.' };
    }
}
export function fieldRuleContracts(allowed) {
    return Object.entries(allowed).map(([name, node]) => {
        const contract = record(node) ? node : {};
        return { name, valueType: typeof contract.valueType === 'string' ? contract.valueType : null,
            description: typeof contract.description === 'string' ? contract.description : null,
            enumValues: record(contract.enum) ? Object.keys(contract.enum) : null,
            properties: record(contract.properties) ? fieldRuleContracts(contract.properties) : null };
    });
}
/** DataListFieldRulesValidator's complete property and type-specific stage, including unchanged historical rules. */
export function validateDataListFieldRules(type, rules, resources, options = {}) {
    assertJson(rules);
    if (record(rules) && Object.keys(rules).length === 0)
        return;
    const schema = object(JSON.parse(requireFixedResource(resources, `schemas/datalist/field/${type}/schema.json`, 'Schema').content), 'schema');
    const allowed = object(object(object(schema.configurations, 'configurations').Rules, 'Rules').properties, 'properties');
    const fail = (path, message) => { throw new FieldRulesError(type, path, message, allowed, options.sampleRules); };
    if (!record(rules))
        fail('Rules', 'Data List field Rules must be a JSON object.');
    const requested = rules, baseline = record(options.baselineRules) ? options.baselineRules : undefined;
    const same = (a, b) => canonicalJson(a ?? null) === canonicalJson(b ?? null);
    const changed = (...keys) => !baseline || keys.some(key => !same(requested[key], baseline[key]));
    function stringArray(value, path, emptyMessage, entryMessage) {
        if (!Array.isArray(value))
            fail(path, emptyMessage);
        if (!value.every(nonblank))
            fail(path, entryMessage);
    }
    if (type === 'radio' && changed('choices') && Object.hasOwn(requested, 'choices'))
        stringArray(requested.choices, 'Rules.choices', 'Rules.choices must be an array of non-empty strings.', 'Rules.choices entries must be non-empty strings; label/value objects are not supported.');
    if (type === 'richtext' && changed('richtext-type', 'richtext-choose-toolbar')) {
        const custom = requested['richtext-type'] === 'custom', has = Object.hasOwn(requested, 'richtext-choose-toolbar');
        if (has && !custom)
            fail('Rules.richtext-choose-toolbar', "Rules.richtext-choose-toolbar is allowed only when Rules.richtext-type is 'custom'.");
        if (custom)
            stringArray(requested['richtext-choose-toolbar'], 'Rules.richtext-choose-toolbar', "Rules.richtext-type 'custom' requires Rules.richtext-choose-toolbar as a string array.", 'Rules.richtext-choose-toolbar entries must be non-empty strings.');
    }
    if (type === 'rate' && changed('rate-type', 'icon')) {
        const custom = requested['rate-type'] === 'custom';
        if (Object.hasOwn(requested, 'icon') && !custom)
            fail('Rules.icon', "Rules.icon is allowed only when Rules.rate-type is 'custom'.");
        if (custom && !nonblank(requested.icon))
            fail('Rules.icon', "Rules.rate-type 'custom' requires a non-empty FontAwesome class in Rules.icon.");
    }
    if (type === 'list' && changed('list-variables') && Object.hasOwn(requested, 'list-variables')) {
        const variables = requested['list-variables'];
        if (!Array.isArray(variables) || variables.length === 0)
            fail('Rules.list-variables', 'Rules.list-variables must be a non-empty array.');
        for (const [index, entry] of variables.entries()) {
            const path = `Rules.list-variables[${index}]`;
            if (!record(entry))
                fail(path, `${path} must be an object.`);
            const variable = entry;
            if (!nonblank(variable.idx))
                fail(`${path}.idx`, `${path}.idx must be a non-empty string.`);
            if (!isDataListFieldGuid(String(variable.idx)))
                fail(`${path}.idx`, `${path}.idx must be a UUID.`);
            for (const key of ['id', 'name', 'type'])
                if (!nonblank(variable[key]))
                    fail(`${path}.${key}`, `${path}.${key} must be a non-empty string.`);
            const childType = trimBuilderWhitespace(String(variable.type));
            if (!['text', 'number', 'boolean', 'date', 'file', 'metadata', 'user', 'costcenter', 'groupselect', 'location', 'lookup', 'img', 'mutiple-metadata'].includes(childType))
                fail(`${path}.type`, `${path}.type is not a supported list-variable type.`);
            if (typeof variable.editable !== 'boolean')
                fail(`${path}.editable`, `${path}.editable must be a boolean.`);
            if (Object.hasOwn(variable, 'displayFieldName') && !nonblank(variable.displayFieldName))
                fail(`${path}.displayFieldName`, `${path}.displayFieldName must be a non-empty FieldName string.`);
            if (!Object.hasOwn(variable, 'value')) {
                if (['metadata', 'mutiple-metadata', 'lookup'].includes(childType))
                    fail(`${path}.value`, `${path}.value is required when type is '${childType}'.`);
                continue;
            }
            let value = variable.value;
            if (childType === 'lookup' && typeof value === 'string') {
                try {
                    value = JSON.parse(value);
                }
                catch {
                    fail(`${path}.value`, `${path}.value must be a JSON object for lookup fields.`);
                }
            }
            if (!record(value))
                fail(`${path}.value`, `${path}.value must be an object.`);
            const source = value;
            if (['metadata', 'mutiple-metadata'].includes(childType) && (!(typeof source.source === 'string' && ['0', 'app'].includes(source.source)) || !nonblank(source.categoryId)))
                fail(`${path}.value`, `${path}.value requires source ('0' or 'app') and non-empty categoryId.`);
            if (childType === 'lookup' && !nonblank(source.ListID))
                fail(`${path}.value.ListID`, `${path}.value.ListID must be a non-empty string.`);
        }
    }
    function visit(value, contracts, path, original) {
        for (const [name, item] of Object.entries(value)) {
            if (original && Object.hasOwn(original, name) && same(item, original[name]))
                continue;
            const contract = contracts[name];
            if (!record(contract))
                continue;
            const location = `${path}.${name}`, formula = contract.isFormula === true;
            if (formula && !options.allowFormulaValues)
                fail(location, `${location} is formula-backed and must be configured through a Formula Agent.`);
            if (item === null)
                fail(location, `${location} cannot be null.`);
            const kind = contract.valueType;
            const valid = kind === 'string' ? typeof item === 'string' : kind === 'boolean' ? typeof item === 'boolean'
                : kind === 'number' ? typeof item === 'number' : kind === 'array' ? Array.isArray(item)
                    : kind === 'object' ? record(item) : kind === 'enum' ? !record(item) && !Array.isArray(item) : true;
            if (!valid)
                fail(location, `${location} must have Schema valueType '${kind}'.`);
            if (formula && options.allowFormulaValues && Array.isArray(item) && item.length === 0)
                fail(location, `${location} must contain a non-empty formula token array.`);
            if (record(contract.properties) && record(item))
                visit(item, contract.properties, location, record(original?.[name]) ? original[name] : undefined);
            if (kind === 'enum' && record(contract.enum) && !Object.hasOwn(contract.enum, JSON.stringify(item).replace(/^"|"$/g, '')))
                fail(location, `${location} must be one of: ${Object.keys(contract.enum).join(', ')}.`);
        }
    }
    visit(requested, allowed, 'Rules', baseline);
}
