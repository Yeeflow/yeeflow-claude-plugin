import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { deserializeNativeDataListJson } from '../../data-list-metadata-json.js';
import { readNativeListAgentContextFrame } from './native-context-frame.js';
export function nativeListObject(value) {
    if (value == null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return value;
}
export function nativeListEnumerable(source) {
    if (source == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source');
    return source;
}
export function singleNativeListSequence(source, predicate) {
    const values = nativeListEnumerable(source);
    if (predicate == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'predicate')", null, 'predicate');
    let found = false, result;
    for (const value of values) {
        if (!predicate(value))
            continue;
        if (found)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
        found = true;
        result = value;
    }
    if (!found)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
    return result;
}
export function mapNativeListSequence(source, select) {
    const values = nativeListEnumerable(source);
    return (function* () { for (const value of values)
        yield select(value); })();
}
/** Original predicate Any/All consume only through the first decisive item. */
export function anyNativeListSequence(source, predicate) {
    const values = nativeListEnumerable(source);
    if (predicate == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'predicate')", null, 'predicate');
    for (const value of values)
        if (predicate(value))
            return true;
    return false;
}
export function allNativeListSequence(source, predicate) {
    const values = nativeListEnumerable(source);
    if (predicate == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'predicate')", null, 'predicate');
    for (const value of values)
        if (!predicate(value))
            return false;
    return true;
}
function filterSequence(source, predicate) {
    const values = nativeListEnumerable(source);
    return (function* () { for (const value of values)
        if (predicate(value))
            yield value; })();
}
export function distinctNativeListSequence(first, second, key) {
    const tail = nativeListEnumerable(second), seen = new Set(), result = [];
    for (const sequence of [first, tail])
        for (const value of sequence) {
            const identity = key(value);
            if (!seen.has(identity)) {
                seen.add(identity);
                result.push(value);
            }
        }
    return result;
}
function lookup(source, key) {
    const result = new Map();
    for (const item of nativeListEnumerable(source)) {
        const identity = key(item), values = result.get(identity);
        if (values)
            values.push(item);
        else
            result.set(identity, [item]);
    }
    return result;
}
export function createNativeDataListNotificationReference(value) {
    const notification = nativeListObject(value);
    return { Id: notification.ID.toString(), Title: notification.Title, Type: notification.Type, Status: notification.Status };
}
/** Complete AIListAgentContextFrame.FromDefinition; lookup/merge order and original identities are retained. */
export function nativeListAgentFrameFromDefinition(definition) {
    if (definition == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'definition')", null, 'definition');
    const notificationsByCategory = lookup(definition.Notifications, value => nativeListObject(value).CategoryID);
    const mappingsByKey = lookup(definition.ListFlowMappings, value => nativeListObject(value).DefKey);
    let frame = {
        ListInfo: definition.ListInfo, Fields: definition.Fields,
        Notifications: [...mapNativeListSequence(filterSequence(definition.Notifications, value => {
                const category = nativeListObject(value).CategoryID;
                return category === null || category === 0n;
            }), createNativeDataListNotificationReference)],
        Workflows: [...mapNativeListSequence(definition.Workflows, value => {
                const workflow = nativeListObject(value), mappings = mappingsByKey.get(workflow.Key) ?? [];
                const triggers = (function* () { for (const mapping of mappings)
                    yield* notificationsByCategory.get(nativeListObject(mapping).ID) ?? []; })();
                return { Id: workflow.Id, Key: workflow.Key, Name: workflow.Name,
                    Triggers: [...mapNativeListSequence(triggers, createNativeDataListNotificationReference)],
                    MappingIds: mappings.map(mapping => nativeListObject(mapping).ID.toString()) };
            })],
        Forms: [...mapNativeListSequence(definition.Forms, value => { const form = nativeListObject(value); return { LayoutId: form.LayoutId, Title: form.Title }; })],
        Views: [...mapNativeListSequence(definition.Layouts, value => { const view = nativeListObject(value); return { LayoutId: view.LayoutId, Title: view.Title }; })],
        PublicForms: [...mapNativeListSequence(definition.PublicForms, value => { const form = nativeListObject(value); return { Id: form.ID.toString(), Name: form.Name }; })],
    };
    const raw = nativeListObject(definition.AdditionalProperties).get('objectIndex');
    const index = raw === undefined ? null : deserializeNativeDataListJson(raw.getRawText(), 'DataListObjectIndex', 'context');
    if (index !== null)
        frame = { ...frame,
            Forms: distinctNativeListSequence(nativeListEnumerable(frame.Forms), mapNativeListSequence(index.Forms, value => { const item = nativeListObject(value); return { LayoutId: item.LayoutId, Title: item.Title }; }), value => nativeListObject(value).LayoutId),
            Views: distinctNativeListSequence(nativeListEnumerable(frame.Views), mapNativeListSequence(index.Views, value => { const item = nativeListObject(value); return { LayoutId: item.LayoutId, Title: item.Title }; }), value => nativeListObject(value).LayoutId),
            PublicForms: distinctNativeListSequence(nativeListEnumerable(frame.PublicForms), mapNativeListSequence(index.PublicForms, value => { const item = nativeListObject(value); return { Id: item.PublicFormId, Name: item.Name }; }), value => nativeListObject(value).Id),
            Workflows: distinctNativeListSequence(nativeListEnumerable(frame.Workflows), mapNativeListSequence(index.Workflows, value => {
                const item = nativeListObject(value);
                return { Id: item.WorkflowId, Key: item.WorkflowKey ?? '', Name: item.Title, Triggers: [], MappingIds: [item.MappingId] };
            }), value => nativeListObject(value).Key),
        };
    return frame;
}
export const nativeListHasCompletedLayoutView = (layoutView) => layoutView.valueKind === 'Object' && layoutView.tryGetProperty('children')?.valueKind === 'Array';
export function getRequiredNativeListAgentFrame(scope) {
    if (scope == null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'scope')", null, 'scope');
    const frame = scope.Frames.find(item => nativeListObject(item).Kind === 'datalist');
    const data = frame?.Data == null ? null : readNativeListAgentContextFrame(frame.Data.getRawText());
    if (data === null)
        throw new NativeChildRuntimeError('AIExecutionStateException', 'Data List Context Scope must contain a typed datalist Frame.', 'AI_EXECUTION_INVALID_STATE');
    return data;
}
export function nativeDataListViewIndexFromLayouts(layouts) {
    return [...mapNativeListSequence(layouts, value => {
            const layout = nativeListObject(value), ext = layout.Ext1, url = ext?.valueKind === 'Object' ? ext.tryGetProperty('Url') : undefined;
            return { LayoutId: layout.LayoutId, Title: layout.Title, IsDefault: layout.IsDefault,
                Url: url?.valueKind === 'String' ? url.getString() : null, Type: layout.Type };
        })];
}
export function readNativeDataListViewIndex(definition) {
    const loaded = nativeDataListViewIndexFromLayouts(nativeListObject(definition).Layouts), raw = nativeListObject(definition.AdditionalProperties).get('objectIndex');
    if (raw === undefined)
        return loaded;
    const index = deserializeNativeDataListJson(raw.getRawText(), 'DataListObjectIndex', 'context');
    if (index === null)
        throw new NativeChildRuntimeError('InvalidDataException', 'The List object index is invalid.');
    return distinctNativeListSequence(loaded, index.Views, value => nativeListObject(value).LayoutId);
}
export { filterSequence as filterNativeListSequence };
/** Original Concat validates first/second before returning its lazy sequence. */
export function concatNativeListSequence(first, second) {
    if (first === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'first')", null, 'first');
    if (second === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'second')", null, 'second');
    return (function* () { yield* first; yield* second; })();
}
