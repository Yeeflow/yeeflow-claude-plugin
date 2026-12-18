import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
export class NativeFormReportSchemaResourceError extends Error {
    exceptionType = 'InvalidDataException';
    nativeMessage = 'The Form Report field Schema is missing from the execution snapshot.';
    constructor() { super('The Form Report field Schema is missing from the execution snapshot.'); }
}
function singleOrDefault(values, predicate) {
    let selected;
    for (const value of values)
        if (predicate(value)) {
            if (selected !== undefined)
                throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
            selected = value;
        }
    return selected;
}
const stringValue = (node) => node.getValue('System.String');
const referenceName = (node) => stringValue(node).split('/').at(-1);
/** FormReportFieldSchemaDiagnostics.Constraints follows refs, direct properties and allOf in source order. */
function* constraints(node, property, definitions) {
    const reference = node.get('$ref');
    if (reference instanceof NativeJsonDomValue)
        yield* constraints(definitions.get(referenceName(reference)), property, definitions);
    const direct = node.get('properties')?.get(property);
    if (direct !== null && direct !== undefined)
        yield direct;
    const parts = node.get('allOf');
    if (parts instanceof NativeJsonDomArray)
        for (const part of parts)
            yield* constraints(part, property, definitions);
}
function allows(constraint, value) {
    const constant = constraint.get('const');
    if (constant instanceof NativeJsonDomValue) {
        const exact = constant.tryGetValue('System.String');
        if (exact.success && exact.value === value)
            return true;
    }
    const choices = constraint.get('enum');
    if (choices instanceof NativeJsonDomArray)
        for (const choice of choices)
            if (choice?.getValue('System.String') === value)
                return true;
    return false;
}
function hasAllowedConstraint(node, property, definitions, value) {
    for (const constraint of constraints(node, property, definitions))
        if (allows(constraint, value.getString()))
            return true;
    return false;
}
function rulesScore(schema, value) {
    const type = schema.get('type');
    const wrongType = type instanceof NativeJsonDomValue && stringValue(type) !== value.valueKind.toLowerCase();
    let properties = 0;
    if (value.valueKind === 'Object') {
        const required = schema.get('required');
        if (required instanceof NativeJsonDomArray)
            for (const name of required)
                if (!value.tryGetProperty(stringValue(name)))
                    properties++;
        const additional = schema.get('additionalProperties');
        if (additional instanceof NativeJsonDomValue) {
            const allowed = additional.tryGetValue('System.Boolean');
            if (allowed.success && allowed.value === false) {
                const declared = schema.get('properties');
                if (declared instanceof NativeJsonDomObject)
                    for (const property of value.enumerateObject())
                        if (!declared.containsKey(property.name))
                            properties++;
            }
        }
    }
    return [wrongType, properties];
}
const compareScore = (left, right) => Number(left[0]) - Number(right[0]) || left[1] - right[1];
function selectControl(node, field, definitions) {
    const reference = node.get('$ref');
    if (reference !== null)
        selectControl(definitions.get(referenceName(reference)), field, definitions);
    const branches = node.get('oneOf'), control = field.tryGetProperty('L_Type');
    if (branches instanceof NativeJsonDomArray && control?.valueKind === 'String') {
        const selected = singleOrDefault(branches, branch => hasAllowedConstraint(branch, 'L_Type', definitions, control));
        if (selected !== undefined && selected !== null)
            node.set('oneOf', new NativeJsonDomArray([selected.deepClone()]));
        for (const branch of node.get('oneOf').asArray())
            selectControl(branch, field, definitions);
    }
    const rules = node.get('properties')?.get('Rules'), value = field.tryGetProperty('Rules');
    if (rules instanceof NativeJsonDomObject && rules.get('oneOf') instanceof NativeJsonDomArray && value) {
        const ranked = [...rules.get('oneOf').asArray()].map(schema => ({ schema: schema, score: rulesScore(schema, value) }))
            .sort((left, right) => compareScore(left.score, right.score));
        if (ranked.length > 1 && compareScore(ranked[0].score, ranked[1].score) < 0)
            rules.set('oneOf', new NativeJsonDomArray([ranked[0].schema.deepClone()]));
    }
    const parts = node.get('allOf');
    if (parts instanceof NativeJsonDomArray)
        for (const part of parts)
            selectControl(part, field, definitions);
}
/** Complete Describe policy. Projected diagnostics never replace the full input Schema acceptance gate. */
export function describeNativeFormReportFieldSchema(snapshot, input, failingIndexes) {
    if (!failingIndexes.size)
        return [];
    const settings = input.tryGetProperty('settings'), fields = settings?.tryGetProperty('Fields');
    if (!settings || fields?.valueKind !== 'Array')
        return [];
    const resource = singleOrDefault(snapshot.resources, document => document.relativePath === 'schemas/workflow/formreport/fields/schema.json');
    if (!resource)
        throw new NativeFormReportSchemaResourceError();
    const definitions = NativeJsonDomNode.parse(resource.content, undefined, {}, snapshot.jsonDomHashContext).get('$defs').asObject(), issues = [];
    const entries = [...fields.enumerateArray()];
    for (const index of [...failingIndexes].sort((left, right) => left - right)) {
        if (index < 0 || index >= fields.getArrayLength())
            continue;
        const field = entries[index], system = field.valueKind === 'Object' ? field.tryGetProperty('IsSystem') : undefined;
        if (!system || !['True', 'False'].includes(system.valueKind))
            continue;
        const isSystem = system.valueKind === 'True', discriminator = isSystem ? 'Key' : 'Type', identity = field.tryGetProperty(discriminator);
        if (identity?.valueKind !== 'String')
            continue;
        const candidates = definitions.get(isSystem ? 'systemField' : 'variableField').get('oneOf').asArray();
        const selected = singleOrDefault(candidates, candidate => hasAllowedConstraint(candidate, discriminator, definitions, identity));
        if (selected === undefined || selected === null)
            continue;
        const definitionName = referenceName(selected.get('$ref')), projected = definitions.deepClone();
        selectControl(projected.get(definitionName), field, projected);
        const schema = new NativeJsonDomObject([['$defs', projected],
            ['$ref', NativeJsonDomValue.create('#/$defs/' + definitionName, nativeJsonDomTypes.string)]], undefined, snapshot.jsonDomHashContext);
        const result = compileNativeJsonSchemaRaw(schema.toJsonString()).evaluateHierarchyText(field.getRawText());
        const seen = new Set();
        let count = 0;
        for (const detail of getNativeSchemaListDetails(result)) {
            if (detail.valid)
                continue;
            for (const [keyword, message] of Object.entries(detail.errors)) {
                if (['oneOf', 'allOf', 'properties'].includes(keyword))
                    continue;
                const path = '/settings/Fields/' + index + detail.path, key = JSON.stringify([path, keyword, message]);
                if (seen.has(key))
                    continue;
                seen.add(key);
                issues.push({ path, schemaPath: detail.evaluationPath, keyword, message });
                if (++count === 8)
                    break;
            }
            if (count === 8)
                break;
        }
    }
    return issues;
}
