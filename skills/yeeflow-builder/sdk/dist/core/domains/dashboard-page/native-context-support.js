import { NativeJsonElement, NativeJsonDocument } from '../../../contracts/native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as ObjectNode, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeContextScopeChainJsonType } from '../../native-context-json.js';
import { nativeFormulaDashboardFilterBindingJsonType, nativeFormulaDashboardFrameValue } from '../workflow/formula-native-context.js';
import { nativeFormTraverse, nativeFormDomNode, nativeFormDomView, NativeFormTreeVisitAction } from '../form/native-node.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const string = { kind: 'string' };
export const nativeDashboardRequirementsJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DashboardAgentRequirements', members: [
        { name: 'DashboardIntent', type: { kind: 'json-element', nullable: true } }, { name: 'IsNew', type: { kind: 'boolean', nullable: true } },
        { name: 'ContextScope', type: nativeContextScopeChainJsonType, defaultValue: { Frames: [] } },
    ] };
export const nativeDashboardStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.DashboardAgentState', members: [
        { name: 'Definition', type: { kind: 'json-element', nullable: true } },
        { name: 'AppliedChildArtifacts', type: { kind: 'dictionary', collection: 'System.Collections.Generic.IReadOnlyDictionary`2', value: string }, defaultValue: new Map() },
        { name: 'PublishedFilterBindings', type: { kind: 'dictionary', collection: 'System.Collections.Generic.IReadOnlyDictionary`2', comparer: 'ordinal', value: nativeFormulaDashboardFilterBindingJsonType }, defaultValue: new Map() },
    ] };
export const readNativeDashboardRequirements = (json) => deserializeNativeJson(json, nativeDashboardRequirementsJsonType, 'context');
export const writeNativeDashboardRequirements = (value) => serializeNativeJson(value, nativeDashboardRequirementsJsonType, 'context');
export const readNativeDashboardState = (json) => deserializeNativeJson(json, nativeDashboardStateJsonType, 'context');
export const writeNativeDashboardState = (value) => serializeNativeJson(value, nativeDashboardStateJsonType, 'context');
/** Full original default64 TryParseJson with document Clone/finally lifetime and JsonException-only fallback. */
export function tryParseNativeDashboardTaskInput(input) {
    if (input === null || isBuilderWhitespace(input))
        return null;
    try {
        const document = new NativeJsonDocument(input);
        try {
            return document.rootElement.clone();
        }
        finally {
            document.dispose();
        }
    }
    catch (error) {
        if (!(error instanceof NativeJsonParseError))
            throw error;
        return null;
    }
}
export function readNativeDashboardIsNew(input) {
    const parsed = tryParseNativeDashboardTaskInput(input), flag = parsed?.valueKind === 'Object' ? parsed.tryGetProperty('isNew') : undefined;
    return flag?.valueKind === 'True' || flag?.valueKind === 'False' ? flag.getBoolean() : null;
}
export function resolveNativeDashboardFrameObjectKey(definition) {
    for (const key of ['id', 'layoutId', 'LayoutID']) {
        const value = definition.valueKind === 'Object' ? definition.tryGetProperty(key) : undefined;
        if (value?.valueKind === 'String' && !isBuilderWhitespace(value.getString()))
            return value.getString();
    }
    return null;
}
export function readNativeDashboardIdReferences(definition, property) {
    const references = definition?.valueKind === 'Object' ? definition.tryGetProperty(property) : undefined;
    if (references?.valueKind !== 'Array')
        return [];
    const result = [];
    for (const reference of references.enumerateArray()) {
        const id = reference.valueKind === 'Object' ? reference.tryGetProperty('id') : undefined;
        if (id?.valueKind === 'String' && !isBuilderWhitespace(id.getString()))
            result.push({ Id: reference.getProperty('id').getString() });
    }
    return result;
}
function requiredString(source, property) {
    const value = source.tryGetProperty(property);
    if (value?.valueKind !== 'String')
        return null;
    const text = trimBuilderWhitespace(value.getString() ?? '');
    return isBuilderWhitespace(text) ? null : text;
}
export function readNativeDashboardActions(definition) {
    const actions = definition?.valueKind === 'Object' ? definition.tryGetProperty('actions') : undefined;
    if (actions?.valueKind !== 'Array')
        return [];
    const result = [];
    for (const action of actions.enumerateArray())
        if (action.valueKind === 'Object' && requiredString(action, 'id') !== null && requiredString(action, 'name') !== null)
            result.push({ Id: requiredString(action, 'id') ?? '', Name: requiredString(action, 'name') ?? '' });
    return result;
}
export function readNativeDashboardNonEmptyString(node) {
    if (node instanceof Value) {
        const text = node.tryGetValue(nativeJsonDomTypes.string);
        if (text.success && text.value !== null && !isBuilderWhitespace(text.value))
            return trimBuilderWhitespace(text.value);
        const numeric = node.tryGetValue(nativeJsonDomTypes.int64);
        if (numeric.success)
            return numeric.value.toString();
    }
    return null;
}
export function readNativeDashboardFilterVariableId(binding) {
    return binding !== null && !isBuilderWhitespace(binding) && binding.startsWith('__filter_') && binding.length > 9 ? binding.slice(9) : null;
}
export function readNativeDashboardFilterOperator(type) {
    switch (type) {
        case 'search-filter':
        case 'select-filter':
        case 'check-filter':
        case 'radio-filter':
        case 'range-filter':
        case 'check-range':
        case 'date-filter':
        case 'relative-period':
        case 'hierarchy-filter': return 'equals';
        default: return null;
    }
}
function readFilterSource(control) {
    const list = control.get('attrs')?.get('data')?.get('list')?.asObject() ?? null;
    const AppId = readNativeDashboardNonEmptyString(list?.get('AppID') ?? null), ListId = readNativeDashboardNonEmptyString(list?.get('ListID') ?? null), ListSetId = readNativeDashboardNonEmptyString(list?.get('ListSetID') ?? null);
    return AppId !== null && ListId !== null && ListSetId !== null ? { AppId, ListId, ListSetId } : null;
}
function readFilterFieldName(control) {
    const attrs = control.get('attrs')?.asObject() ?? null;
    const field = readNativeDashboardNonEmptyString(attrs?.get('value_f') ?? null) ?? readNativeDashboardNonEmptyString(attrs?.get('field') ?? null) ?? readNativeDashboardNonEmptyString(attrs?.get('fieldName') ?? null);
    if (field !== null)
        return field;
    const conditions = attrs?.get('data')?.get('filter')?.asArray() ?? attrs?.get('filter')?.asArray() ?? null, fields = new Set();
    if (conditions !== null)
        for (const condition of conditions)
            if (condition instanceof ObjectNode) {
                const left = readNativeDashboardNonEmptyString(condition.get('left'));
                if (left !== null)
                    fields.add(left);
            }
    return fields.size === 1 ? [...fields][0] : null;
}
function declaredVariables(root) {
    const result = new Set(), variables = root.get('filterVars')?.asArray() ?? null;
    if (variables !== null)
        for (const variable of variables)
            if (variable instanceof ObjectNode) {
                const id = readNativeDashboardNonEmptyString(variable.get('id'));
                if (id !== null)
                    result.add(id);
            }
    return result;
}
function sourceEquals(left, right) {
    return left === right || left !== null && right !== null && left.AppId === right.AppId && left.ListId === right.ListId && left.ListSetId === right.ListSetId;
}
export function readNativeDashboardFilterBindings(definition, hashContext) {
    const root = Node.parse(definition.getRawText(), undefined, {}, hashContext)?.asObject();
    if (root == null)
        return [];
    const declared = declaredVariables(root), bindings = [];
    nativeFormTraverse(nativeFormDomView(root.get('children')), item => {
        const control = n(nativeFormDomNode(item)).asObject(), variable = readNativeDashboardFilterVariableId(control.get('binding')?.getValue(nativeJsonDomTypes.string) ?? null), field = readFilterFieldName(control), operator = readNativeDashboardFilterOperator(control.get('type')?.getValue(nativeJsonDomTypes.string) ?? null);
        if (variable !== null && declared.has(variable) && field !== null && operator !== null)
            bindings.push({ FilterVariableId: variable, FieldName: field, Operator: operator, Source: readFilterSource(control) });
        return { action: NativeFormTreeVisitAction.Continue };
    });
    const groups = new Map();
    for (const binding of bindings) {
        const values = groups.get(binding.FilterVariableId) ?? [];
        values.push(binding);
        groups.set(binding.FilterVariableId, values);
    }
    return [...groups.values()].filter(group => group.every(item => item.FieldName === group[0].FieldName && item.Operator === group[0].Operator && sourceEquals(item.Source, group[0].Source))).map(group => group[0]);
}
export function mergeNativeDashboardFilterBindings(definition, published, hashContext) {
    const values = published?.values() ?? [], read = readNativeDashboardFilterBindings(definition, hashContext), groups = new Map();
    function* concatenated() { yield* values; yield* read; }
    for (const item of concatenated()) {
        const binding = n(item);
        if (!groups.has(binding.FilterVariableId))
            groups.set(binding.FilterVariableId, binding);
    }
    return [...groups.values()];
}
export function readNativeDashboardSortingBindings(definition, hashContext) {
    const root = Node.parse(definition.getRawText(), undefined, {}, hashContext)?.asObject();
    if (root == null)
        return [];
    const declared = declaredVariables(root), result = [];
    nativeFormTraverse(nativeFormDomView(root.get('children')), item => {
        const control = n(nativeFormDomNode(item)).asObject();
        if (control.get('type')?.getValue(nativeJsonDomTypes.string) !== 'sorting-filters')
            return { action: NativeFormTreeVisitAction.Continue };
        const variable = readNativeDashboardFilterVariableId(control.get('binding')?.getValue(nativeJsonDomTypes.string) ?? null), options = [];
        const list = control.get('attrs')?.get('sort_list')?.asArray() ?? null;
        if (list !== null)
            for (const option of list)
                if (option instanceof ObjectNode) {
                    const Value = readNativeDashboardNonEmptyString(option.get('mapkey')) ?? '', FieldName = readNativeDashboardNonEmptyString(option.get('orderby')) ?? '', Order = readNativeDashboardNonEmptyString(option.get('order')) ?? '';
                    if (!isBuilderWhitespace(Value) && !isBuilderWhitespace(FieldName) && (Order === 'asc' || Order === 'desc'))
                        options.push({ Value, FieldName, Order });
                }
        if (variable !== null && declared.has(variable) && options.length > 0)
            result.push({ FilterVariableId: variable, Source: readFilterSource(control), Options: options });
        return { action: NativeFormTreeVisitAction.Continue };
    });
    const groups = new Map();
    for (const item of result) {
        const group = groups.get(item.FilterVariableId) ?? [];
        group.push(item);
        groups.set(item.FilterVariableId, group);
    }
    return [...groups.values()].filter(group => group.length === 1).map(group => group[0]);
}
function dataContextText(context, property) {
    const value = context.tryGetProperty(property);
    return value?.valueKind === 'String' ? trimBuilderWhitespace(value.getString() ?? '') : value?.valueKind === 'Number' ? value.getRawText() : null;
}
export function prepareNativeDashboardControlFilterBinding(control, dataContext, operations) {
    if (dataContext.valueKind !== 'Object')
        return null;
    const fields = dataContext.tryGetProperty('fields');
    if (fields?.valueKind !== 'Array' || fields.getArrayLength() !== 1)
        return null;
    const field = operations.GetArrayItem(fields, 0);
    if (field.valueKind !== 'Object')
        return null;
    const value = field.tryGetProperty('FieldName') ?? field.tryGetProperty('fieldName');
    if (value === undefined)
        return null;
    const fieldName = value.getString();
    if (fieldName === null || isBuilderWhitespace(trimBuilderWhitespace(fieldName)))
        return null;
    const variable = readNativeDashboardFilterVariableId(n(control).get('binding')?.getValue(nativeJsonDomTypes.string) ?? null), operator = readNativeDashboardFilterOperator(control.get('type')?.getValue(nativeJsonDomTypes.string) ?? null);
    if (variable === null || operator === null)
        return null;
    const AppId = dataContextText(dataContext, 'AppID'), ListId = dataContextText(dataContext, 'ListID'), ListSetId = dataContextText(dataContext, 'ListSetID');
    return { FilterVariableId: variable, FieldName: trimBuilderWhitespace(fieldName), Operator: operator, Source: AppId !== null && ListId !== null && ListSetId !== null ? { AppId, ListId, ListSetId } : null };
}
export function createNativeDashboardFrameData(definition, published, hashContext) {
    return { Variables: definition === null ? { TempVars: [], Filter: [] } : { TempVars: readNativeDashboardIdReferences(definition, 'tempVars'), Filter: readNativeDashboardIdReferences(definition, 'filterVars') },
        Actions: definition === null ? [] : readNativeDashboardActions(definition), FilterBindings: definition === null ? [...published?.values() ?? []] : mergeNativeDashboardFilterBindings(definition, published, hashContext),
        SortingBindings: definition === null ? [] : readNativeDashboardSortingBindings(definition, hashContext) };
}
/** Original two-member anonymous metadata, sharing the existing complete frame member descriptors. */
export function writeNativeDashboardInstructionMetadata(Variables, Actions) {
    const frame = nativeFormulaDashboardFrameValue({ Variables, Actions, FilterBindings: null, SortingBindings: null });
    const type = { kind: 'object', name: 'DashboardAgentContext.Metadata', members: frame.type.members.filter(member => member.name === 'Variables' || member.name === 'Actions') };
    return serializeNativeJson({ Variables, Actions }, type, 'context');
}
