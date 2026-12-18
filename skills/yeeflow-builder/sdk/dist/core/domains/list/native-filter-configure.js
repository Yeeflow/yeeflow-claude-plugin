import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as types } from '../../native-json-dom.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeDataListMetadataJsonTypes, normalizeNativeDataListFieldRules } from '../../data-list-metadata-json.js';
import { nativeFilterOperator, NativeFilterClarificationError, resolveNativeLookupFieldName } from './native-filter-mutation.js';
import { NativeFilterNullReferenceError } from './filter-source-error.js';
import { nativeFilterJsonOptions, nativeFilterPlanJsonType } from './native-filter-json.js';
import { nativeFilterFieldContractJsonType } from './native-filter-metadata.js';
const nullableText = { kind: 'string', nullable: true }, fieldsType = { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata };
export const nativeFilterPlanArtifactJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterPlanArtifact', constructorParameters: true,
    members: [{ name: 'Plan', type: nativeFilterPlanJsonType }, { name: 'Formulas', type: { kind: 'dictionary', value: { kind: 'json-element' }, collection: 'System.Collections.Generic.IReadOnlyDictionary`2' } }] };
const stateType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterConfigureState', constructorParameters: true,
    members: [...['Kind', 'Path', 'Mode', 'ControlType'].map(name => ({ name, type: nullableText })), { name: 'CurrentFilter', type: { kind: 'json-element' } },
        { name: 'Fields', type: fieldsType }, { name: 'Legacy', type: { kind: 'boolean' }, defaultValue: false }, { name: 'FieldContracts', type: { kind: 'array', element: nativeFilterFieldContractJsonType } }, { name: 'BoundListId', type: nullableText, defaultValue: null }] };
export function readNativeFilterPlanArtifact(json) {
    return deserializeNativeJson(json, nativeFilterPlanArtifactJsonType, nativeFilterJsonOptions);
}
export function readNativeFilterConfigureState(element) {
    const state = deserializeNativeJson(element.getRawText(), stateType, nativeFilterJsonOptions);
    for (const field of state?.Fields ?? [])
        if (field !== null)
            field.Rules = normalizeNativeDataListFieldRules(field.Rules);
    return state;
}
export const writeNativeFilterConfigureState = (state) => serializeNativeJson(state, stateType, nativeFilterJsonOptions);
export function normalizeNativeLookupFilterFields(input, fields, hashContext, strict = false, listId = null) {
    const root = Node.parse(input.getRawText(), undefined, {}, hashContext).asArray();
    const visit = (array) => {
        for (const node of array) {
            if (!(node instanceof Obj))
                continue;
            const children = node.get('conditions');
            if (children instanceof Arr && children.count > 0) {
                visit(children);
                continue;
            }
            const left = node.get('left'), text = left instanceof Value ? left.tryGetValue('System.String') : null;
            if (!text?.success)
                continue;
            const reference = text.value, resolved = resolveNativeLookupFieldName(fields, reference);
            if (resolved === null && strict)
                throw new NativeFilterClarificationError(`Field '${reference}' is missing or ambiguous in the bound list '${listId ?? ''}'.`);
            if (resolved !== null)
                node.set('left', Value.create(resolved, types.string, undefined, hashContext));
        }
    };
    visit(root);
    return new NativeJsonElement(root.toJsonString());
}
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
const readString = (node, key) => { const value = node.tryGetProperty(key); return value?.valueKind === 'String' ? value.getString() : null; };
function fieldMetadata(fieldId, name, internal, type, label, isUnique, isSystem, rules) {
    return { FieldID: fieldId, FieldName: name, InternalName: internal, Type: type, DisplayName: label, IsUnique: isUnique, IsSystem: isSystem, ReadOnly: false,
        Rules: normalizeNativeDataListFieldRules(rules), DefaultValue: null };
}
function resolveSourceType(field) {
    if (field.Type !== null && !isBuilderWhitespace(field.Type))
        return field.Type;
    const name = field.FieldName, known = name === 'Title' || name === '_Path' ? 'input' : name === 'ListDataID' ? 'input_number' : name === 'Created' || name === 'Modified' ? 'datepicker'
        : name === 'CreatedBy' || name === 'ModifiedBy' ? 'identity-picker' : null;
    if (known !== null)
        return known;
    if (name === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'input')", undefined, 'input');
    const match = /^(Text|Datetime|Decimal|Bigint|Bit)[1-9][0-9]*$/.exec(name);
    if (match !== null && match[0].length === name.length)
        return match[1] === 'Text' ? 'input' : match[1] === 'Datetime' ? 'datepicker' : match[1] === 'Bit' ? 'switch' : 'input_number';
    throw new NativeFilterClarificationError(`Cannot infer the storage type of field '${name}'; supply its type for this non-standard FieldName.`);
}
export function nativeFilterSourceFields(source) {
    if (source.Fields == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return source.Fields.map(value => { const field = nonnull(value); return fieldMetadata('', field.FieldName, field.InternalName ?? field.FieldName, resolveSourceType(field), field.DisplayName ?? field.FieldName, false, false, field.Rules.clone()); });
}
export const nativeFilterScopeFields = (fields) => {
    if (fields == null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return fields.map(value => { const field = nonnull(value); return fieldMetadata(field.FieldId, field.FieldName, field.InternalName, field.Type, field.DisplayName, field.IsUnique, field.IsSystem, field.Rules); });
};
export function readNativeFilterTrustedControlFields(intent) {
    const source = intent.tryGetProperty('fields');
    if (source?.valueKind !== 'Array')
        return null;
    const fields = [];
    for (const field of source.enumerateArray()) {
        if (field.valueKind !== 'Object')
            return null;
        const name = readString(field, 'id') ?? readString(field, 'fieldName') ?? readString(field, 'FieldName'), type = readString(field, 'type') ?? readString(field, 'Type');
        if (name === null || isBuilderWhitespace(name) || type === null || isBuilderWhitespace(type))
            return null;
        const label = readString(field, 'label') ?? readString(field, 'name') ?? readString(field, 'displayName') ?? name, value = field.tryGetProperty('rules'), rules = value?.valueKind === 'Object' ? value.clone() : new NativeJsonElement('{}');
        fields.push(fieldMetadata('', name, name, type, label, false, false, rules));
    }
    return fields;
}
export function containsNativeFilterFormulaRequirement(element) {
    if (element.valueKind === 'Object')
        return [...element.enumerateObject()].some(property => property.name === 'formulaRequirement' || property.name === 'formulaRef' || containsNativeFilterFormulaRequirement(property.value));
    return element.valueKind === 'Array' && [...element.enumerateArray()].some(containsNativeFilterFormulaRequirement);
}
export function normalizeNativeFilterPlanRequirement(requirement, { hashContext }) {
    if (requirement.valueKind !== 'Object')
        return requirement;
    const root = nonnull(Node.parse(requirement.getRawText(), undefined, {}, hashContext)).asObject(), operation = root.get('operation');
    let changed = false;
    const name = operation instanceof Value ? operation.tryGetValue('System.String') : null;
    if (name?.success && ordinalIgnoreCaseKey(name.value) === 'MODIFY') {
        root.set('operation', Value.create('update', types.string, undefined, hashContext));
        changed = true;
    }
    const rawMatch = root.get('match');
    if (root.containsKey('changes') || !(rawMatch instanceof Obj))
        return changed ? new NativeJsonElement(root.toJsonString()) : requirement;
    const match = rawMatch.deepClone().asObject(), field = match.get('fieldName');
    if (field !== null) {
        match.set('left', field.deepClone());
        match.remove('fieldName');
    }
    const comparison = match.get('operator'), comparisonName = comparison instanceof Value ? comparison.tryGetValue('System.String') : null;
    if (comparisonName?.success) {
        match.set('op', Value.create(nativeFilterOperator(comparisonName.value), types.string, undefined, hashContext));
        match.remove('operator');
    }
    const value = match.get('value');
    if (value !== null) {
        match.set('right', value.deepClone());
        match.remove('value');
    }
    const change = new Obj(undefined, undefined, hashContext);
    change.set('match', match);
    for (const key of ['set', 'all', 'index', 'groupKey']) {
        const node = root.get(key);
        if (node !== null)
            change.set(key, node.deepClone());
    }
    for (const key of ['match', 'set', 'all', 'index', 'groupKey'])
        root.remove(key);
    root.set('changes', new Arr([change], undefined, hashContext));
    return new NativeJsonElement(root.toJsonString());
}
