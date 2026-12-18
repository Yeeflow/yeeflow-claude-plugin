import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { nativeFilterJsonOptions } from './native-filter-json.js';
import { NativeFilterClarificationError } from './native-filter-mutation.js';
import { NativeFilterNullReferenceError } from './filter-source-error.js';
const text = { kind: 'string', nullable: true }, stringList = { kind: 'array', element: text }, strings = { kind: 'array', element: text, clrArray: true };
const optionType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.FilterMetadataOption', constructorParameters: true,
    members: ['Id', 'Name', 'Code'].map(name => ({ name, type: text })) };
const categoryType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.FilterMetadataCategory', constructorParameters: true,
    members: [...['ListId', 'Source', 'CategoryId'].map(name => ({ name, type: text })),
        { name: 'Items', type: { kind: 'array', element: optionType } }, { name: 'Name', type: text }] };
const contractType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Filter.FilterFieldContract', constructorParameters: true,
    members: [{ name: 'FieldName', type: text }, { name: 'Operators', type: stringList }, { name: 'Metadata', type: categoryType }, { name: 'MetadataQueryError', type: text }] };
export const nativeFilterFieldContractJsonType = contractType;
/** Original typed continuation data; parsing alone does not establish a trusted metadata source. */
export function readNativeFilterFieldContractsJson(json) {
    return deserializeNativeJson(json, { kind: 'array', element: contractType, clrArray: true }, nativeFilterJsonOptions);
}
export function requireNativeFilterMetadataValue(value) {
    if (value === null || value === undefined)
        throw new NativeFilterNullReferenceError();
    return value;
}
export function requireNativeFilterMetadataSequence(values) {
    if (values === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", undefined, 'source');
    return values;
}
const notNull = requireNativeFilterMetadataValue, sourceSequence = requireNativeFilterMetadataSequence;
function single(values, predicate) {
    let found = null, hasValue = false;
    for (const value of values)
        if (predicate(value)) {
            if (hasValue)
                throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
            found = value;
            hasValue = true;
        }
    return found;
}
function rootArray(json, hashContext) {
    return notNull(NativeJsonDomNode.parse(json, undefined, {}, hashContext)).asArray();
}
function* leaves(nodes) {
    for (const node of nodes) {
        if (!(node instanceof NativeJsonDomObject))
            continue;
        const children = node.get('conditions');
        if (children instanceof NativeJsonDomArray && children.count > 0)
            yield* leaves(children);
        else
            yield node;
    }
}
/** Original ID-first SingleOrDefault and exact name/code matching; no case or numeric coercion. */
export function resolveNativeFilterMetadataOption(category, value) {
    const items = sourceSequence(notNull(category).Items);
    const exact = single(items, item => notNull(item).Id === value);
    if (exact !== null)
        return exact;
    const matches = items.filter(item => notNull(item).Name === value || notNull(item).Code === value);
    if (matches.length === 1)
        return notNull(matches[0]);
    throw new NativeFilterClarificationError(`Metadata option '${value ?? ''}' is missing or ambiguous in category '${category.CategoryId ?? ''}'.`);
}
/** Original exact-ID metadata expression; category selection is retained contract data, not model-copied options. */
export function nativeFilterMetadataExpression(input, fieldName, source) {
    const value = input.tryGetProperty('fieldContracts'), contracts = value === undefined ? null : readNativeFilterFieldContractsJson(value.getRawText()), contract = contracts === null ? null : single(contracts, item => notNull(item).FieldName === fieldName), category = contract?.Metadata;
    if (category == null)
        throw new NativeFilterClarificationError(contract?.MetadataQueryError ?? "The metadata expression requires the trusted field's category options.");
    const id = source.tryGetProperty('id');
    if (id?.valueKind !== 'String')
        throw new NativeFilterClarificationError('Use an exact metadata ID from the trusted category options.');
    const option = single(sourceSequence(category.Items), item => notNull(item).Id === id.getString());
    if (option === null)
        throw new NativeFilterClarificationError("The metadata expression ID is not in this field's trusted category.");
    const token = { type: 'expr', exprType: 'metadata', valueType: 'string', id: option.Id, name: `${category.Name ?? fieldName ?? ''}:${option.Name ?? ''}` }, tokenType = { kind: 'object', name: 'FilterMetadataExpression', members: Object.keys(token).map(name => ({ name, type: text })) };
    return new NativeJsonElement(serializeNativeJson([token], { kind: 'array', element: tokenType, clrArray: true }));
}
/** Original Resolve stage. Materialization requires the caller's actual host hash context; retained contracts alone grant no metadata authority. */
export function resolveNativeFilterMetadata(filter, contracts, currentFilter = null, hashContext) {
    if (contracts === null)
        return filter.getRawText();
    const nodes = rootArray(filter.getRawText(), hashContext), existing = currentFilter?.valueKind === 'Array' ? [...leaves(rootArray(currentFilter.getRawText(), hashContext))] : [];
    for (const node of leaves(nodes)) {
        if (existing.some(previous => ['key', 'left', 'op', 'showCus', 'right'].every(key => NativeJsonDomNode.deepEquals(previous.get(key), node.get(key)))))
            continue;
        const contract = single(contracts, item => notNull(item).FieldName === (node.get('left')?.getValue('System.String') ?? null));
        if (contract === null)
            continue;
        const marker = node.get('showCus');
        if (!(marker instanceof NativeJsonDomValue))
            continue;
        const isStatic = marker.tryGetValue('System.Boolean');
        if (!isStatic.success || isStatic.value !== true)
            continue;
        const right = node.get('right');
        if (!(right instanceof NativeJsonDomValue))
            continue;
        const raw = right.tryGetValue('System.String');
        if (!raw.success)
            continue;
        if (contract.Metadata === null && contract.MetadataQueryError === null)
            continue;
        const metadata = contract.Metadata;
        if (metadata === null)
            throw new NativeFilterClarificationError(contract.MetadataQueryError);
        const op = node.get('op')?.getValue('System.String'), multiple = op === '9' || op === '17', values = multiple ? notNull(deserializeNativeJson(raw.value, strings)) : [raw.value];
        for (let index = 0; index < values.length; index++)
            values[index] = resolveNativeFilterMetadataOption(metadata, values[index]).Id;
        const value = multiple ? serializeNativeJson(values, strings) : values[0];
        node.set('right', NativeJsonDomValue.create(value, nativeJsonDomTypes.string, undefined, hashContext));
    }
    return nodes.toJsonString(nativeFilterJsonOptions);
}
