import { nativeDataListMetadataJsonTypes } from '../../data-list-metadata-json.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { NativeDataListObjectKind as Kind, writeNativeListOwnedJson } from './native-definition.js';
import { withNativeDefaultViewTitle, writeNativeDataListLayoutDefinition } from './native-layout-definition.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence, singleNativeListSequence, filterNativeListSequence, nativeDataListViewIndexFromLayouts } from './native-definition-projection.js';
/** Original OrderByDescending buffers every source item, captures each default key once, and keeps equal-key order. */
export function orderNativeListViewsByDefault(source) {
    const values = [...nativeListEnumerable(source)];
    return values.map((view, order) => ({ view, order, isDefault: n(view).IsDefault }))
        .sort((left, right) => Number(right.isDefault) - Number(left.isDefault) || left.order - right.order).map(value => value.view);
}
/** Complete original ConfirmedView; the original/default-title instance is returned only for an acknowledged, non-pending payload. */
export function confirmedNativeListView(view, state) {
    const key = 'view:' + (n(view).LayoutId ?? '');
    if (n(n(state).PendingObjectWrites).has(key) || !n(state.ObjectWrites).has(key))
        return null;
    const saved = n(state.ObjectWrites).get(key);
    if (saved === writeNativeDataListLayoutDefinition(view))
        return view;
    const writeView = withNativeDefaultViewTitle(view);
    return saved === writeNativeDataListLayoutDefinition(writeView) ? writeView : null;
}
function dictionary(values, key, type) {
    // One original Dictionary implementation preserves duplicate/null keys, overwrites and freed-slot enumeration.
    const entries = nativeListEnumerable(values), result = new NativeJsonDictionary(type);
    for (const value of entries) {
        const item = n(value);
        result.add(key(item), item);
    }
    return result;
}
export function createNativeListNotificationIndexEntry(item) {
    return { NotificationId: n(item).ID.toString(), Title: item.Title, MappingId: item.CategoryID !== null && item.CategoryID > 0n ? item.CategoryID.toString() : null,
        Type: item.Type, SendType: item.SendType, Status: item.Status };
}
/** Entire original UpdateIndex business; only confirmed bodies are projected and deleted receipts remove indexed objects. */
export function updateNativeListObjectIndex(index, definition, state, serialization) {
    const confirmed = (key, serialize) => !n(n(state).PendingObjectWrites).has(key) && n(state.ObjectWrites).has(key) && n(state.ObjectWrites).get(key) === serialize();
    const deleted = (kind, id) => anyNativeListSequence(n(state).DeletedObjects, item => n(item).Kind === kind && n(item).ObjectId === id);
    const views = dictionary(n(index).Views, item => item.LayoutId, nativeDataListMetadataJsonTypes.DataListViewIndexEntry);
    const forms = dictionary(index.Forms, item => item.LayoutId, nativeDataListMetadataJsonTypes.DataListFormIndexEntry);
    const notifications = dictionary(index.Notifications, item => item.NotificationId, nativeDataListMetadataJsonTypes.DataListNotificationIndexEntry);
    const workflows = dictionary(index.Workflows, item => item.MappingId, nativeDataListMetadataJsonTypes.DataListWorkflowIndexEntry);
    const publicForms = dictionary(index.PublicForms, item => item.PublicFormId, nativeDataListMetadataJsonTypes.DataListPublicFormIndexEntry);
    for (const value of orderNativeListViewsByDefault(n(definition).Layouts)) {
        const view = n(value), savedView = confirmedNativeListView(view, state);
        if (savedView === null)
            continue;
        if (view.IsDefault)
            for (const id of [...views.keys()])
                views.set(id, { ...views.getItem(id), IsDefault: false });
        views.set(view.LayoutId, nativeDataListViewIndexFromLayouts([savedView])[0]);
    }
    for (const value of filterNativeListSequence(definition.Forms, item => confirmed('form:' + (n(item).LayoutId ?? ''), () => writeNativeDataListLayoutDefinition(item)))) {
        const form = n(value);
        forms.set(form.LayoutId, { LayoutId: form.LayoutId, Title: form.Title });
    }
    for (const value of n(definition.ListFlowMappings)) {
        const mapping = n(value), workflow = singleNativeListSequence(definition.Workflows, item => n(item).Key === mapping.DefKey);
        const triggers = [...filterNativeListSequence(definition.Notifications, item => n(item).CategoryID === mapping.ID)], id = mapping.ID.toString();
        if (!confirmed('workflow:' + id, () => serialization.SerializeContextWorkflowBundle({ Workflow: n(workflow), Mapping: mapping, Triggers: triggers })))
            continue;
        workflows.set(id, { MappingId: id, WorkflowId: n(workflow).Id, WorkflowKey: n(workflow).Key, Title: mapping.Title });
        for (const value of triggers) {
            const trigger = n(value);
            notifications.set(trigger.ID.toString(), createNativeListNotificationIndexEntry(trigger));
        }
    }
    for (const value of n(definition.Notifications)) {
        const notification = n(value), id = notification.ID.toString();
        if (confirmed('notification:' + id, () => writeNativeListOwnedJson(notification, 'ListRemindRuleInfo')))
            notifications.set(id, createNativeListNotificationIndexEntry(notification));
    }
    for (const value of n(definition.PublicForms)) {
        const form = n(value), id = form.ID.toString();
        if (confirmed('publicForm:' + id, () => writeNativeListOwnedJson(form, 'DataListPublicFormInfo')))
            publicForms.set(id, { PublicFormId: id, Name: form.Name });
    }
    return { Views: [...filterNativeListSequence(views.values(), item => !deleted(Kind.View, item.LayoutId))], Forms: [...filterNativeListSequence(forms.values(), item => !deleted(Kind.Form, item.LayoutId))],
        Notifications: [...filterNativeListSequence(notifications.values(), item => !deleted(Kind.Notification, item.NotificationId) && (item.MappingId === null || !deleted(Kind.WorkflowBundle, item.MappingId)))],
        Workflows: [...filterNativeListSequence(workflows.values(), item => !deleted(Kind.WorkflowBundle, item.MappingId))], PublicForms: [...filterNativeListSequence(publicForms.values(), item => !deleted(Kind.PublicForm, item.PublicFormId))] };
}
