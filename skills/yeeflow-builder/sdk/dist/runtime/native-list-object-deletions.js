import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all, nativeListInvariantId as id, NativeDataListObjectKind as Kind, NativeDataListObjectWriteMode as Mode, NativeDataListDeletionKind, NativeDataListObjectWrite as Write, NativeDataListFieldChanges as FieldChanges } from '../core/index.js';
import { NativeListObjectWriteSession } from './native-list-object-write.js';
import { readNativeListDesignPlanExecutionFrame } from './native-list-execution-frame.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original ApplyDeletionsAsync, invoking the existing complete Delete/RecordDeletion implementation. */
export class NativeListObjectDeletions {
    BusinessExecution;
    Validation;
    Bindings;
    constructor(BusinessExecution, Validation, Bindings) {
        this.BusinessExecution = BusinessExecution;
        this.Validation = Validation;
        this.Bindings = Bindings;
    }
    async ApplyDeletionsAsync(context, definition, ct) {
        const list = n(n(context).AgentContext).GetRequired(this.Bindings.ContextType);
        const frame = readNativeListDesignPlanExecutionFrame(list.Requirements.ContextScope);
        if (frame === null)
            return;
        const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(frame.PlanRef).RevisionId, ct) ?? invalid('The approved deletion plan is unavailable.');
        const node = this.BusinessExecution.Baselines.Validator.Resolve(tree, frame.PlanRef);
        if (n(node.Contract).DataListDeletion === null)
            return;
        const baseline = await this.BusinessExecution.BaselineAsync(context, tree, node, this.BusinessExecution.Baselines.Bindings.DefinitionTypes.DataList, ct) ?? invalid('The approved deletion baseline is unavailable.');
        const service = n(context.HostServices).DataLists, listId = n(n(definition).ListInfo).ListId;
        const write = new NativeListObjectWriteSession({ AgentContext: context.AgentContext, ContextType: this.Bindings.ContextType, Equivalence: this.Bindings.Equivalence, Resources: service }, ct);
        for (const value of where(baseline.Notifications, item => all(definition.Notifications, current => n(current).ID !== n(item).ID))) {
            const item = n(value), notificationId = id(item.ID);
            let category;
            if ((category = item.CategoryID) !== null && category > 1n && any(baseline.ListFlowMappings, mapping => n(mapping).ID === item.CategoryID && all(definition.ListFlowMappings, current => n(current).ID !== mapping.ID)))
                continue;
            const state = context.AgentContext.GetRequired(this.Bindings.ContextType).State;
            const categoryId = item.CategoryID, bundleKey = 'workflow:' + (categoryId === null ? '' : id(categoryId));
            let bundle;
            const removedByBundle = (category = item.CategoryID) !== null && category > 1n && !n(state.PendingObjectWrites).has(bundleKey) && n(state.ObjectWrites).has(bundleKey)
                && (bundle = this.Bindings.WorkflowBundleType.deserialize(n(state.ObjectWrites).get(bundleKey))) !== null && all(bundle.Triggers, trigger => n(trigger).ID !== item.ID);
            await write.Delete(listId, Kind.Notification, notificationId, async () => { await n(service).WriteNotificationAsync(listId, new Write(Mode.Delete, null, [notificationId]), ct); }, null, removedByBundle);
        }
        for (const value of where(baseline.ListFlowMappings, item => all(definition.ListFlowMappings, current => n(current).ID !== n(item).ID))) {
            const mappingId = id(n(value).ID);
            await write.Delete(listId, Kind.WorkflowBundle, mappingId, async () => { await n(service).WriteWorkflowBundleAsync(listId, new Write(Mode.Delete, null, [mappingId]), ct); });
        }
        for (const item of where(baseline.Layouts, item => all(definition.Layouts, current => n(current).LayoutId !== n(item).LayoutId)))
            await write.Delete(listId, Kind.View, n(item).LayoutId, async () => { await n(service).WriteViewAsync(listId, new Write(Mode.Delete, null, [item.LayoutId]), ct); });
        for (const item of where(baseline.Forms, item => all(definition.Forms, current => n(current).LayoutId !== n(item).LayoutId)))
            await write.Delete(listId, Kind.Form, n(item).LayoutId, async () => { await n(service).WriteFormAsync(listId, new Write(Mode.Delete, null, [item.LayoutId]), ct); });
        for (const item of where(baseline.PublicForms, item => all(definition.PublicForms, current => n(current).ID !== n(item).ID))) {
            const formId = id(n(item).ID);
            await write.Delete(listId, Kind.PublicForm, formId, async () => { await n(service).WritePublicFormAsync(listId, new Write(Mode.Delete, null, [formId]), ct); });
        }
        const replacements = n(n(node.Contract).DataListDeletion).FieldReplacements;
        const fields = replacements !== null && replacements.length > 0 ? [...select(where(n(n(node.Contract).DataListDeletion).Targets, target => n(target).Kind === NativeDataListDeletionKind.Field), target => n(target).Id)] : [];
        for (const fieldId of fields) {
            const field = this.BusinessExecution.Baselines.Validator.Bindings.Query.SingleOrDefault(baseline.Fields, item => n(item).FieldId === fieldId);
            if (field === null || field.IsSystem || this.Validation.IsProtectedField(field, n(baseline.ListInfo).Type) || any(definition.Fields, item => n(item).FieldId === fieldId))
                invalid('Only explicitly approved non-system fields absent from the final definition may be deleted.');
        }
        if (fields.length > 0)
            await write.Delete(listId, Kind.Fields, listId, () => n(service).WriteFieldsAsync(listId, new Write(Mode.Update, new FieldChanges(null, fields)), ct), fields);
    }
}
