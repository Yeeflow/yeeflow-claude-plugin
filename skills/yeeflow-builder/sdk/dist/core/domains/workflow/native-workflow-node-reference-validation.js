// WorkflowNodeGraphJson: complete Loop/List/SequenceFlow scope checks and GenerateDocument approved-resource guards.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence } from '../list/native-definition-projection.js';
import { nativeFormulaWorkflowFrameJsonType } from './formula-native-context.js';
import { readNativeListAgentContextFrame } from '../list/native-context-frame.js';
import { readNativeWorkflowNodeStencil } from './native-workflow-node-graph-mutations.js';
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
function lastContextFrame(scope, kind) {
    const frames = n(scope).Frames;
    nativeListEnumerable(frames);
    for (let index = frames.length - 1; index >= 0; index--)
        if (n(frames[index]).Kind === kind)
            return frames[index];
}
function tryGetNativeWorkflowGraphContext(scope) {
    const data = lastContextFrame(scope, 'workflow')?.Data;
    return data ? deserializeNativeJson(data.getRawText(), nativeFormulaWorkflowFrameJsonType, 'context') : null;
}
export function tryGetNativeWorkflowGraphVariables(scope) {
    return tryGetNativeWorkflowGraphContext(scope)?.Variables ?? null;
}
export function validateNativeWorkflowLoopListVariableReference(type, properties, scope) {
    if (type !== 'Loop' || text(properties.get('loopType')) !== 'list')
        return;
    const loopValue = properties.get('loopValue');
    if (!(loopValue instanceof Obj))
        return;
    const value = loopValue.get('value');
    if (!(value instanceof Value))
        return;
    const read = value.tryGetValue(nativeJsonDomTypes.string);
    if (!read.success || isBuilderWhitespace(read.value ?? ''))
        return;
    const variableId = read.value, variables = tryGetNativeWorkflowGraphVariables(scope);
    if (variables === null)
        return;
    let variable = null;
    for (const item of nativeListEnumerable(variables.Basic))
        if (n(item).Id === variableId) {
            variable = item;
            break;
        }
    if (variable !== null && variable.Type === 'list')
        return;
    let listReference = null;
    for (const item of nativeListEnumerable(variables.ListReferences))
        if (n(item).Id === variableId) {
            listReference = item;
            break;
        }
    if (listReference !== null) {
        const owners = [];
        for (const item of nativeListEnumerable(variables.Basic))
            if (n(item).Type === 'list' && item.Value instanceof NativeJsonElement
                && item.Value.valueKind === 'String' && item.Value.getString() === listReference.Id)
                owners.push(item.Id);
        const hint = owners.length === 0 ? 'Use the owning basic Workflow list variable ID.' : `Use its owning basic Workflow list variable ID '${owners.map(value => value ?? '').join("' or '")}'.`;
        argument(`Loop.loopValue.value '${variableId}' is a listref schema ID, not a runtime Workflow list variable. ${hint}`);
    }
    argument(`Loop.loopValue.value '${variableId}' does not identify a basic Workflow variable of type 'list'.`);
}
export function validateNativeWorkflowExplicitLoopIterationSource(type, properties) {
    if (type !== 'Loop')
        return;
    const missing = [];
    if (!properties.containsKey('loopType'))
        missing.push('loopType');
    if (!properties.containsKey('loopValue'))
        missing.push('loopValue');
    if (missing.length === 0)
        return;
    argument(`Workflow node 'Loop' requires explicit ${missing.join(' and ')} ${missing.length === 1 ? 'property' : 'properties'}. Default samples do not provide a runnable iteration source.`);
}
export function extractNativeWorkflowApprovedResourceIds(request, labels, primitives) {
    const pattern = `(?:${labels.join('|')})[^0-9]{0,40}(?<id>[1-9][0-9]{5,})`, ids = new Set();
    for (const match of primitives.MatchesIgnoreCaseCultureInvariant(request, pattern))
        ids.add(n(match.groups.find(group => group.name === 'id')).value);
    return ids;
}
export function validateNativeWorkflowApprovedResourceId(valueNode, approvedIds, propertyPath) {
    const read = valueNode instanceof Value ? valueNode.tryGetValue(nativeJsonDomTypes.string) : null, actual = read?.success ? read.value : null;
    if (actual !== null && approvedIds.has(actual))
        return;
    argument(`GenerateDocument ${propertyPath} must exactly match an authoritative ID from the approved request. Received '${actual ?? ''}'; expected one of: ${[...approvedIds].sort((a, b) => a < b ? -1 : a > b ? 1 : 0).join(', ')}. Copy the ID verbatim; do not insert, remove, shorten, or retype digits.`);
}
export function validateNativeWorkflowGenerateDocumentResources(type, properties, request, primitives) {
    if (type !== 'GenerateDocument')
        return;
    const files = properties.get('templateFiles');
    if (!(files instanceof Arr))
        return;
    const listSets = extractNativeWorkflowApprovedResourceIds(request, ['(?<![A-Za-z0-9])ListSet\\s*ID(?![A-Za-z0-9])'], primitives), lists = extractNativeWorkflowApprovedResourceIds(request, ['(?<![A-Za-z0-9])List\\s*ID(?![A-Za-z0-9])'], primitives), items = extractNativeWorkflowApprovedResourceIds(request, ['(?<![A-Za-z0-9])ListData\\s*ID(?![A-Za-z0-9])', '文档项\\s*ID', 'path\\.selected', '(?<![A-Za-z0-9])selected(?![A-Za-z0-9])'], primitives);
    if (files.count > 0 && (listSets.size === 0 || lists.size === 0 || items.size === 0))
        argument('GenerateDocument template references require authoritative ListSetID, ListID and ListDataID in the approved request. Leave templateFiles empty for an incomplete Designer draft; never copy sample references.');
    for (let index = 0; index < files.count; index++) {
        const file = files.get(index);
        if (!(file instanceof Obj))
            continue;
        validateNativeWorkflowApprovedResourceId(file.get('list')?.get('ListSetID') ?? null, listSets, `templateFiles[${index}].list.ListSetID`);
        validateNativeWorkflowApprovedResourceId(file.get('list')?.get('ListID') ?? null, lists, `templateFiles[${index}].list.ListID`);
        validateNativeWorkflowApprovedResourceId(file.get('path')?.get('selected') ?? null, items, `templateFiles[${index}].path.selected`);
    }
}
export function validateNativeWorkflowSequenceDirectReferences(conditions, scope, insideLoopBody) {
    const workflow = tryGetNativeWorkflowGraphContext(scope), variables = workflow?.Variables;
    if (!variables)
        return;
    const listFrame = workflow?.WorkflowType === 1 ? lastContextFrame(scope, 'datalist') : undefined;
    let list = null;
    for (let index = 0; index < conditions.count; index++) {
        const condition = conditions.get(index);
        if (!(condition instanceof Obj))
            continue;
        const left = condition.get('left');
        if (!(left instanceof Obj) || left.get('type')?.getValue(nativeJsonDomTypes.int32) !== 1)
            continue;
        const reference = left.get('value');
        if (!(reference instanceof Obj) || text(reference.get('exprType')) !== 'list_field')
            continue;
        const id = text(reference.get('id')) ?? '', prop = text(reference.get('prop')) ?? '';
        let referencedList = null, fieldOwner = null;
        for (const item of nativeListEnumerable(variables.ListReferences))
            if (n(item).Id === id) {
                referencedList = item;
                break;
            }
        for (const item of nativeListEnumerable(variables.ListReferences))
            if (anyNativeListSequence(n(item).Fields, field => n(field).Id === id || n(field).Id === prop)) {
                fieldOwner = item;
                break;
            }
        if (referencedList !== null)
            argument(`SequenceFlow conditioninfo[${index}].left uses listref ID '${id}' as a direct list field. A listref is a schema identity, not a runtime variable or field identity. `
                + (insideLoopBody ? `Use a type 2 Formula placeholder and delegate the current Loop item field 'LoopItem.${prop}' through FormulaAgent.` : 'Use the exact context-confirmed field identity or a Formula expression.'));
        if (insideLoopBody && fieldOwner !== null) {
            let selected = null;
            for (const field of nativeListEnumerable(fieldOwner.Fields))
                if (n(field).Id === id || n(field).Id === prop) {
                    selected = field;
                    break;
                }
            if (selected === null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
            argument(`SequenceFlow conditioninfo[${index}].left references Workflow list field '${selected.Id ?? ''}' inside a LoopBody. Current Loop item fields must use a type 2 Formula placeholder and FormulaAgent with 'LoopItem.${selected.Id ?? ''}', not a type 1 list_field reference.`);
        }
        if (workflow?.WorkflowType === 1) {
            if (list === null && listFrame?.Data)
                list = readNativeListAgentContextFrame(listFrame.Data.getRawText());
            if (list === null)
                argument(`SequenceFlow conditioninfo[${index}].left requires fields from the owning Data List context.`);
            if (!anyNativeListSequence(list.Fields, field => n(field).InternalName === id && n(field).FieldName === prop))
                argument(`SequenceFlow conditioninfo[${index}].left references an unknown Data List field (id '${id}', prop '${prop}'). Copy id from InternalName and prop from FieldName of the same field.`);
        }
    }
}
export function* enumerateNativeWorkflowSequenceFlows(elements, insideLoopBody = false) {
    for (const element of elements)
        if (element instanceof Obj) {
            if (readNativeWorkflowNodeStencil(element) === 'SequenceFlow')
                yield [element, insideLoopBody];
            const children = element.get('children');
            if (children instanceof Arr)
                yield* enumerateNativeWorkflowSequenceFlows(children, insideLoopBody || readNativeWorkflowNodeStencil(element) === 'LoopBody');
        }
}
