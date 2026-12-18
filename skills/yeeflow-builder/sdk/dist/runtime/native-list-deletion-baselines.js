import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeListObject as n, nativeListEnumerable, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, NativeDataListDeletionKind as Kind, nativeDataListDeletionTargetEquals, nativeListInvariantId as id } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire independent Expand/ReadCurrent/ReadCapturedObjects/ReadObjects/Id chain from DataListDeletionBaselines. */
export class NativeListDeletionBaselineReader {
    Serialization;
    Integrity;
    constructor(Serialization, Integrity) {
        this.Serialization = Serialization;
        this.Integrity = Integrity;
    }
    IndexScopeHash(index) {
        const scope = { ...index, Notifications: [...select(index.Notifications, item => ({ ...n(item), Type: 0, SendType: 0, Status: 0 }))] };
        return this.Integrity.Hash(this.Serialization.SerializeContextObjectIndexToElement(scope));
    }
    async ExpandAsync(host, basis, targets, ct) {
        const indexJson = n(n(basis).AdditionalProperties).get('objectIndex');
        if (indexJson === undefined)
            invalid('The fixed List object index is unavailable.');
        const index = this.Serialization.DeserializeContextObjectIndex(indexJson) ?? invalid('The fixed List object index is invalid.');
        const fields = any(targets, target => n(target).Kind === Kind.Field), selected = (kind, value) => any(targets, target => nativeDataListDeletionTargetEquals(target, { Kind: kind, Id: value }));
        const triggerMappings = new Set([...select(where(index.Notifications, item => selected(Kind.Notification, n(item).NotificationId) && item.MappingId !== null), item => n(item).MappingId)]);
        const required = { Views: index.Views, Forms: index.Forms,
            Notifications: [...where(index.Notifications, item => fields || selected(Kind.Notification, n(item).NotificationId))],
            Workflows: [...where(index.Workflows, item => { let workflowId; return fields || triggerMappings.has(n(item).MappingId) || (workflowId = item.WorkflowId) !== null && selected(Kind.Workflow, workflowId); })],
            PublicForms: [...where(index.PublicForms, item => fields || selected(Kind.PublicForm, n(item).PublicFormId))] };
        return await this.ReadObjectsAsync(host, basis, required, true, ct);
    }
    async ReadCurrentAsync(host, frozen, ct) {
        const info = await n(host).GetListInfoAsync(n(n(frozen).ListInfo).ListId, ct) ?? invalid('The target List is unavailable.');
        if (info.ListId !== n(frozen.ListInfo).ListId)
            invalid('The target List identity changed.');
        const fields = await host.GetFieldsAsync(info.ListId, ct) ?? invalid('The target fields are unavailable.');
        const currentIndex = await host.ListObjectsAsync(info.ListId, ct) ?? invalid('The current List object index is unavailable.');
        const fixedIndex = n(frozen.AdditionalProperties).get('objectIndex');
        if (fixedIndex === undefined || this.IndexScopeHash(currentIndex) !== this.IndexScopeHash(n(this.Serialization.DeserializeContextObjectIndex(fixedIndex))))
            invalid('The List object scope changed after deletion approval. Replan the current dependencies.');
        return await this.ReadCapturedObjectsAsync(host, { ...frozen, ListInfo: info, Fields: fields }, ct);
    }
    ReadCapturedObjectsAsync(host, frozen, ct) {
        const scope = {
            Views: [...select(n(frozen).Layouts, value => { const view = n(value); return { LayoutId: view.LayoutId, Title: view.Title, IsDefault: view.IsDefault, Url: null, Type: view.Type }; })],
            Forms: [...select(frozen.Forms, value => ({ LayoutId: n(value).LayoutId, Title: value.Title }))],
            Notifications: [...select(frozen.Notifications, value => {
                    const notification = n(value), category = notification.CategoryID;
                    return { NotificationId: id(notification.ID), Title: notification.Title, MappingId: category !== null && category > 1n ? id(category) : null,
                        Type: 0, SendType: 0, Status: 0 };
                })],
            Workflows: [...select(frozen.ListFlowMappings, value => ({ MappingId: id(n(value).ID), WorkflowId: null, WorkflowKey: value.DefKey, Title: value.Title }))],
            PublicForms: [...select(frozen.PublicForms, value => ({ PublicFormId: id(n(value).ID), Name: value.Name }))],
        };
        return this.ReadObjectsAsync(host, frozen, scope, false, ct);
    }
    async ReadObjectsAsync(host, basis, scope, reuseCaptured, ct) {
        const listId = n(n(basis).ListInfo).ListId;
        const views = reuseCaptured ? [...nativeListEnumerable(basis.Layouts)] : [], forms = reuseCaptured ? [...nativeListEnumerable(basis.Forms)] : [];
        let notifications = reuseCaptured ? [...nativeListEnumerable(basis.Notifications)] : [], workflows = reuseCaptured ? [...nativeListEnumerable(basis.Workflows)] : [];
        const mappings = reuseCaptured ? [...nativeListEnumerable(basis.ListFlowMappings)] : [], publicForms = reuseCaptured ? [...nativeListEnumerable(basis.PublicForms)] : [];
        for (const entry of where(n(scope).Views, item => all(views, view => n(view).LayoutId !== n(item).LayoutId))) {
            const item = n(entry), value = await n(host).GetViewAsync(listId, item.LayoutId, ct);
            if ((value?.LayoutId ?? null) !== item.LayoutId)
                invalid('List view identity changed or is unavailable.');
            views.push(value);
        }
        for (const entry of where(scope.Forms, item => all(forms, form => n(form).LayoutId !== n(item).LayoutId))) {
            const item = n(entry), value = await n(host).GetFormAsync(listId, item.LayoutId, ct);
            if ((value?.LayoutId ?? null) !== item.LayoutId)
                invalid('List form identity changed or is unavailable.');
            forms.push(value);
        }
        for (const entry of where(scope.Workflows, item => all(mappings, mapping => id(n(mapping).ID) !== n(item).MappingId))) {
            const item = n(entry), value = await n(host).GetWorkflowBundleAsync(listId, item.MappingId, ct);
            let workflowKey, workflowId;
            if (value === null || id(n(value.Mapping).ID) !== item.MappingId || n(value.Workflow).Key !== n(value.Mapping).DefKey
                || (workflowKey = item.WorkflowKey) !== null && n(value.Mapping).DefKey !== workflowKey || (workflowId = item.WorkflowId) !== null && n(value.Workflow).Id !== workflowId)
                invalid('List Workflow identity changed or is unavailable.');
            mappings.push(value.Mapping);
            workflows.push(value.Workflow);
            for (const trigger of where(value.Triggers, item => all(notifications, notification => n(notification).ID !== n(item).ID)))
                notifications.push(trigger);
        }
        for (const entry of where(scope.Notifications, item => all(notifications, notification => id(n(notification).ID) !== n(item).NotificationId))) {
            const item = n(entry), value = await n(host).GetNotificationAsync(listId, item.NotificationId, ct);
            if (value === null || id(value.ID) !== item.NotificationId)
                invalid('List notification identity changed or is unavailable.');
            notifications.push(value);
        }
        for (const entry of where(scope.PublicForms, item => all(publicForms, form => id(n(form).ID) !== n(item).PublicFormId))) {
            const item = n(entry), value = await n(host).GetPublicFormAsync(listId, item.PublicFormId, ct);
            if (value === null || id(value.ID) !== item.PublicFormId)
                invalid('List Public Form identity changed or is unavailable.');
            publicForms.push(value);
        }
        if (!reuseCaptured) {
            const notificationOrder = [...select(basis.Notifications, value => n(value).ID)];
            const orderedNotifications = notifications.map((notification, index) => { const position = notificationOrder.indexOf(n(notification).ID); return { notification, index, key: position >= 0 ? position : 2147483647 }; });
            orderedNotifications.sort((left, right) => left.key - right.key || left.index - right.index);
            notifications = orderedNotifications.map(item => item.notification);
            const workflowOrder = [...select(basis.Workflows, value => n(value).Id)];
            const orderedWorkflows = workflows.map((workflow, index) => { const position = workflowOrder.indexOf(n(workflow).Id); return { workflow, index, key: position >= 0 ? position : 2147483647 }; });
            orderedWorkflows.sort((left, right) => left.key - right.key || left.index - right.index);
            workflows = orderedWorkflows.map(item => item.workflow);
        }
        return { ...basis, Layouts: views, Forms: forms, Notifications: notifications, Workflows: workflows, ListFlowMappings: mappings, PublicForms: publicForms };
    }
}
