// Complete DesignerFrameProjection.cs, reusing the sole Workflow/Form/endpoint representations.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes, NativeDesignerObjectAddress, nativeDesignerObjectAddressJsonType, equalNativeDesignerObjectAddresses, deserializeNativeJson, nativeWorkflowFormDefinitionType, parseNativeWorkflowInitializationVariables, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
import { withNativeWorkflowConnectionEndpoints } from './native-workflow-scope.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const text = (value) => value?.getValue(nativeJsonDomTypes.string) ?? null;
function requiredElement(value) { if (value === null)
    throw new NativeChildRuntimeError('InvalidOperationException', 'Nullable object must have a value.'); return value; }
function address(value) { return deserializeNativeJson(value.getRawText(), nativeDesignerObjectAddressJsonType, 'default'); }
function paths(value) { return deserializeNativeJson(value.getRawText(), { kind: 'array', element: { kind: 'string' }, clrArray: true }, 'default'); }
export function projectNativeDesignerWorkflowFrame(frame, state, changes, serialization) {
    if (n(state).Operation === 'variables')
        return { ...n(frame), Variables: parseNativeWorkflowInitializationVariables(requiredElement(state.Variables)) };
    for (const change of changes.enumerateArray()) {
        const target = address(change.getProperty('target'));
        if (n(target).Kind === 'form') {
            if (change.getProperty('op').getString() === 'delete')
                frame = { ...n(frame), Pages: [...nativeListEnumerable(frame.Pages)].filter(page => n(page).Id !== target.Id) };
            else {
                const value = change.getProperty('value'), source = state.Original !== null && state.Operation === 'edit' ? serialization.DeserializeAIJsonObject(state.Original) : new Obj([], undefined, serialization.JsonDomHashContext);
                mergeNativeDesignerObjects(source, serialization.DeserializeAIJsonObject(value));
                const unset = change.tryGetProperty('unsetPaths');
                if (unset !== undefined)
                    unsetNativeDesignerObjectPaths(source, paths(unset), serialization);
                n(source).set('id', Value.create(target.Id, nativeJsonDomTypes.string, undefined, source.hashContext));
                frame = withNativeDesignerWorkflowForm(frame, serialization.SerializeContextNodeToElement(source));
            }
        }
        else if (target.Kind === 'flow')
            frame = { ...n(frame), Nodes: [...designerNodes(change.getProperty('value').getProperty('childshapes'))] };
        else if (target.Kind === 'node' && change.getProperty('op').getString() === 'upsert') {
            const node = state.Original !== null ? serialization.DeserializeAIJsonObject(state.Original) : invalid('A node edit requires its original definition.');
            mergeNativeDesignerObjects(node, serialization.DeserializeAIJsonObject(change.getProperty('value')));
            const unset = change.tryGetProperty('unsetPaths');
            if (unset !== undefined)
                unsetNativeDesignerObjectPaths(node, paths(unset), serialization);
            const type = text(n(node).get('stencil')?.get('id') ?? null) ?? invalid('The edited node has no stencil type.'), name = text(node.get('properties')?.get('name') ?? null), nodes = [...nativeListEnumerable(n(frame).Nodes)], index = nodes.findIndex(item => n(item).Id === target.Id);
            if (index < 0)
                invalid('The edited node is absent from the Workflow context.');
            nodes[index] = { ...n(nodes[index]), Type: type, Name: name };
            frame = { ...frame, Nodes: nodes };
        }
    }
    return frame;
}
export function withNativeDesignerWorkflowForm(frame, value) {
    const form = nativeWorkflowFormDefinitionType.deserialize(value.getRawText()) ?? invalid('Form metadata is missing.');
    if (isBuilderWhitespace(form.Id ?? '') || isBuilderWhitespace(form.Title ?? '') || ![1, 2, 5].includes(form.Type))
        invalid('Form metadata has invalid identity, title or type.');
    const page = { Id: form.Id, Type: form.Type, Name: form.Name, Title: form.Title, PageType: form.PageType === 0 ? form.Type : form.PageType }, pages = [...nativeListEnumerable(n(frame).Pages)], index = pages.findIndex(existing => n(existing).Id === form.Id);
    if (index < 0)
        pages.push(page);
    else
        pages[index] = page;
    return { ...frame, Pages: pages };
}
function* designerNodes(shapes, includeEndpoints = true) {
    for (const shape of shapes.enumerateArray()) {
        const identity = shape.tryGetProperty('resourceid') ?? shape.tryGetProperty('resourceId') ?? shape.getProperty('id'), id = identity.getString(), type = shape.getProperty('stencil').getProperty('id').getString(), properties = shape.tryGetProperty('properties'), label = properties?.tryGetProperty('name'), name = label?.valueKind === 'String' ? label.getString() : null;
        const node = { Id: id, Type: type, Name: name, SourceNodeId: null, TargetNodeId: null };
        yield includeEndpoints ? withNativeWorkflowConnectionEndpoints(node, shape) : node;
        const children = shape.tryGetProperty('childshapes');
        if (children?.valueKind === 'Array')
            yield* designerNodes(children, false);
    }
}
export function nativeDesignerReceiptMatches(state, receipt) {
    const expected = [...requiredElement(n(state).Changes).enumerateArray()].map(change => ({ Op: change.getProperty('op').getString(), Target: address(change.getProperty('target')) })), changed = [...receipt.getProperty('changed').enumerateArray()].map(address), deleted = [...receipt.getProperty('deleted').enumerateArray()].map(address);
    if (changed.length === 0 && deleted.length === 0)
        return false;
    if (changed.some(target => !expected.some(item => item.Op !== 'delete' && equalNativeDesignerObjectAddresses(item.Target, target))))
        return false;
    if (deleted.some(target => !expected.some(item => item.Op === 'delete' && equalNativeDesignerObjectAddresses(item.Target, target))
        && !expected.some(item => n(item.Target).Kind === 'flow' && ['node', 'sequenceFlow'].includes(n(target).Kind))
        && !expected.some(item => n(item.Target).Kind === 'form' && n(target).Kind === 'control' && target.FormId === item.Target.Id)
        && !isRemovedControlDescendant(state, target)))
        return false;
    return true;
}
function isRemovedControlDescendant(state, target) {
    if (n(target).Kind !== 'control' || state.Original === null)
        return false;
    const original = state.Original;
    for (const change of requiredElement(state.Changes).enumerateArray()) {
        const owner = address(change.getProperty('target'));
        if (change.getProperty('op').getString() !== 'upsert' || n(owner).Kind !== 'control' || owner.FormId !== target.FormId || owner.Id === target.Id)
            continue;
        const originalControl = findControl(original.tryGetProperty('formdef') ?? original, owner.Id);
        if (originalControl === null || !containsControl(originalControl, target.Id))
            continue;
        const replace = change.tryGetProperty('replaceDefinition');
        if (replace?.valueKind === 'True')
            return !containsControl(change.getProperty('value'), target.Id);
        const children = change.getProperty('value').tryGetProperty('children');
        if (children !== undefined)
            return !containsControl(children, target.Id);
        const unset = change.tryGetProperty('unsetPaths');
        if (unset !== undefined && [...unset.enumerateArray()].some(path => path.getString() === '/children'))
            return true;
    }
    return false;
}
function findControl(value, id) {
    if (value.valueKind === 'Array') {
        for (const child of value.enumerateArray()) {
            const found = findControl(child, id);
            if (found !== null)
                return found;
        }
    }
    else if (value.valueKind === 'Object') {
        const identity = value.tryGetProperty('id');
        if (identity !== undefined && identity.getString() === id)
            return value;
        const children = value.tryGetProperty('children');
        if (children !== undefined)
            return findControl(children, id);
    }
    return null;
}
function containsControl(value, id) {
    if (value.valueKind === 'Array') {
        for (const child of value.enumerateArray())
            if (containsControl(child, id))
                return true;
        return false;
    }
    if (value.valueKind !== 'Object')
        return false;
    const identity = value.tryGetProperty('id');
    if (identity !== undefined && identity.getString() === id)
        return true;
    const children = value.tryGetProperty('children');
    return children !== undefined && containsControl(children, id);
}
export function mergeNativeDesignerObjects(target, patch) {
    rejectUnsafeKeys(patch);
    for (const [name, value] of n(patch)) {
        if (value instanceof Obj) {
            const current = n(target).get(name);
            if (current instanceof Obj) {
                mergeNativeDesignerObjects(current, value);
                continue;
            }
        }
        n(target).set(name, value?.deepClone() ?? null);
    }
}
function rejectUnsafeKeys(node) {
    if (node instanceof Obj)
        for (const [name, value] of node) {
            if (['__proto__', 'prototype', 'constructor'].includes(name))
                invalid('Unsafe property name.');
            rejectUnsafeKeys(value);
        }
    else if (node instanceof Arr)
        for (const item of node)
            rejectUnsafeKeys(item);
}
const protectedFields = new Set(['id', 'idx', 'type', 'resourceid', 'stencil', 'fields', 'children', 'formdef', 'pageurls', 'childshapes', 'source', 'target', 'incoming', 'outgoing', '__proto__', 'prototype', 'constructor']);
export function unsetNativeDesignerObjectPaths(target, values, primitives) {
    for (const pointer of values ?? []) {
        if (!n(pointer).startsWith('/') || pointer.length === 1)
            invalid('unsetPaths requires object JSON Pointers.');
        const parts = pointer.slice(1).split('/').map(segment => { for (let i = 0; i < segment.length; i++)
            if (segment[i] === '~' && (++i >= segment.length || segment[i] !== '0' && segment[i] !== '1'))
                invalid('Invalid JSON Pointer escape.'); return segment.replaceAll('~1', '/').replaceAll('~0', '~'); });
        if (parts.some(part => primitives.TryParseInt32CurrentCulture(part) || protectedFields.has(part)))
            invalid('unsetPaths cannot remove protected fields or address array elements.');
        let current = target;
        for (const part of parts.slice(0, -1)) {
            if (current?.get(part) instanceof Arr)
                invalid('unsetPaths cannot traverse arrays.');
            const value = current?.get(part) ?? null;
            current = value instanceof Obj ? value : null;
        }
        current?.remove(parts.at(-1));
    }
}
export function validateNativeDesignerVariableRegistry(registry, originalRegistry) {
    for (const group of ['basic', 'listref', 'filter', 'tempVars']) {
        const ids = [...n(n(registry).get(group)).asArray()].map(item => text(n(n(item).get('id'))));
        if (new Set(ids).size !== ids.length)
            invalid('Duplicate variable identities.');
    }
    const objects = (array) => [...array].filter((node) => node instanceof Obj), basics = objects(n(registry.get('basic')).asArray()), lists = objects(n(registry.get('listref')).asArray()), originalBasics = objects(n(n(originalRegistry).get('basic')).asArray()), originalLists = objects(n(originalRegistry.get('listref')).asArray());
    const referenced = (values, list) => values.some(variable => { const type = text(variable.get('type')); return (type === 'dict' || type === 'list') && Node.deepEquals(variable.get('value'), list.get('id')); });
    for (const variable of basics) {
        const type = text(variable.get('type'));
        if ((type === 'dict' || type === 'list') && !lists.some(list => Node.deepEquals(variable.get('value'), list.get('id'))))
            invalid('A dict/list variable requires an existing listref.');
    }
    for (const list of lists) {
        if (!referenced(basics, list) && (referenced(originalBasics, list) || !originalLists.some(original => Node.deepEquals(original, list))))
            invalid('A listref must be referenced by a dict/list variable.');
        const fields = [...n(list.get('fields')).asArray()].map(field => text(n(n(field).get('id'))));
        if (new Set(fields).size !== fields.length)
            invalid('Duplicate listref field identities.');
    }
}
