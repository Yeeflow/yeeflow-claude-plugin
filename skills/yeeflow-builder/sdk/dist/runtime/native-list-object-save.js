import { NativeDesignObjectRef } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all, concatNativeListSequence as concat, singleNativeListSequence as single, nativeListInvariantId as id, isNativeListFieldReplacementReady, orderNativeListViewsByDefault, withNativeDefaultViewTitle, confirmedNativeListView, updateNativeListObjectIndex, NativeDataListObjectKind as Kind, NativeDataListObjectWriteMode as Mode, NativeDataListDeletionKind as DeletionKind, createNativeDataListSavedObject as savedObject, NativeDataListObjectWrite as Write, NativeDataListFieldChanges as FieldChanges, NativeDataListWriteDefinition as ListWriteDefinition, NativeDataListSampleRecord as SampleRecord, NativeDataListSampleBatch as SampleBatch } from '../core/index.js';
import { NativeListAgentState } from './native-list-context.js';
import { NativeListObjectWriteSession, copyNativeListObjectWriteDictionary as copyDictionary, tryGetNativeListObjectWriteValue as tryGet } from './native-list-object-write.js';
import { readNativeListDesignPlanExecutionFrame } from './native-list-execution-frame.js';
import { ensureNativeListWorkflowBundleRetainsIdentity } from './native-object-validation.js';
import { mergeNativeListChild, mergeNativeListWorkflowBundle } from './native-list-child-merge.js';
import { writeNativePublicForm } from './native-public-form-save.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const containsString = (source, value) => any(source, item => item === value);
/** Entire original SaveReadyAsync with both original SaveFields/SaveView closures and complete shared owning dependencies. */
export class NativeListObjectSave {
    BusinessExecution;
    Deletions;
    DefinitionDeletion;
    Bindings;
    constructor(BusinessExecution, Deletions, DefinitionDeletion, Bindings) {
        this.BusinessExecution = BusinessExecution;
        this.Deletions = Deletions;
        this.DefinitionDeletion = DefinitionDeletion;
        this.Bindings = Bindings;
    }
    ExecutedWorkflowIds(tree, frame) {
        const dictionary = this.BusinessExecution.Bindings.Dictionary;
        return select(where(where(n(tree).Nodes, item => n(item).ParentNodeId === n(frame.PlanRef).NodeId), item => dictionary.ContainsKey(n(n(tree.Revision).Execution).NestedWorkflowResults, n(item).NodeId)), item => n(dictionary.Get(n(n(tree.Revision).Execution).NestedWorkflowResults, n(item).NodeId)).WorkflowId);
    }
    async SaveReadyAsync(context, ct, finalizing = false) {
        const self = this;
        const list = n(n(context).AgentContext).GetRequired(this.Bindings.ContextType);
        let definition = list.State.ListDefinition ?? invalid('The List projection is unavailable.');
        const service = n(context.HostServices).DataLists, listId = n(definition.ListInfo).ListId;
        if (any(n(list.State.PendingObjectWrites).keys(), key => n(key).startsWith('delete:') && key !== 'delete:Fields:' + (listId ?? '')))
            invalid('A previous deletion outcome is unknown; no write was repeated.');
        const bundleWorkflowIds = new Set();
        let fieldsToDelete = [];
        const executionFrame = readNativeListDesignPlanExecutionFrame(list.Requirements.ContextScope);
        let deletionPlan = null, deletionBaseline = null;
        let approvedBaseline = null;
        const deferredMappings = new Set();
        const validator = this.Deletions.Validation.DefinitionValidator, validation = this.Deletions.Validation;
        const write = new NativeListObjectWriteSession({ AgentContext: context.AgentContext, ContextType: this.Bindings.ContextType, Equivalence: this.Bindings.Equivalence, Resources: service }, ct);
        if (executionFrame !== null) {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(executionFrame.PlanRef).RevisionId, ct) ?? invalid('The approved List plan is unavailable.');
            const node = this.BusinessExecution.Baselines.Validator.Resolve(tree, executionFrame.PlanRef);
            deletionPlan = n(node.Contract).DataListDeletion;
            approvedBaseline = await this.BusinessExecution.BaselineAsync(context, tree, node, this.BusinessExecution.Baselines.Bindings.DefinitionTypes.DataList, ct);
            if (!finalizing && approvedBaseline !== null) {
                const workflowKeys = new Set(select(where(tree.Nodes, child => n(child).ParentNodeId === node.NodeId && n(child).Kind === 'workflow-plan'), child => n(child).Key));
                const notificationIds = new Set(select(where(n(node.Contract).ResourceRefs, reference => n(reference).Kind === 'notification'), reference => n(reference).Id));
                const editedMappings = new Set(select(where(approvedBaseline.Notifications, item => notificationIds.has(id(n(item).ID))), item => n(item).CategoryID));
                for (const mapping of n(definition.ListFlowMappings))
                    if (workflowKeys.has(n(mapping).DefKey) && editedMappings.has(n(mapping).ID))
                        deferredMappings.add(n(mapping).ID);
            }
            if (deletionPlan !== null) {
                deletionBaseline = approvedBaseline ?? invalid('The approved deletion baseline is unavailable.');
                if (!isNativeListFieldReplacementReady(deletionBaseline, definition, deletionPlan))
                    return { ListId: listId, ListType: n(definition.ListInfo).Type, Title: n(definition.ListInfo).Title, SavedObjects: [], WorkflowIds: [] };
                definition = this.DefinitionDeletion.Services.Replacement.RestoreReferences(deletionBaseline, definition, deletionPlan);
                this.DefinitionDeletion.ValidateResult(deletionBaseline, definition, deletionPlan);
                await validator.ValidateAsync(definition, context.ResourceCatalog, ct, deletionBaseline);
                await context.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: definition }), ct);
            }
            await this.BusinessExecution.SharedResources.ValidateBeforeSaveAsync(context, node, new NativeDesignObjectRef('datalist', listId), ct);
            let replacements;
            if (deletionPlan !== null && deletionBaseline !== null && !((replacements = deletionPlan.FieldReplacements) !== null && replacements.length > 0))
                fieldsToDelete = [...select(where(deletionPlan.Targets, target => n(target).Kind === DeletionKind.Field), target => n(target).Id)];
            for (const workflowId of this.ExecutedWorkflowIds(tree, executionFrame))
                bundleWorkflowIds.add(workflowId);
        }
        let storedWrite;
        const storedInfo = !n(list.State.PendingObjectWrites).has('list') && (storedWrite = tryGet(list.State.ObjectWrites, 'list')).Found
            ? this.Bindings.InfoType.deserialize(storedWrite.Value) : await n(service).GetListInfoAsync(listId, ct);
        const indexJson = definition.AdditionalProperties.get('objectIndex');
        const index = indexJson !== undefined ? this.Bindings.DeserializeContextObjectIndex(indexJson) ?? invalid('The List object index is invalid.')
            : storedInfo === null ? { Views: [], Forms: [], Notifications: [], Workflows: [], PublicForms: [] }
                : await n(service).ListObjectsAsync(listId, ct) ?? invalid('The List object index is unavailable.');
        if (!definition.AdditionalProperties.has('objectIndex'))
            await context.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => {
                const currentDefinition = n(current.State.ListDefinition), properties = copyDictionary(n(current.State.ListDefinition).AdditionalProperties, { kind: 'json-element' });
                properties.set('objectIndex', this.Bindings.SerializeContextObjectIndexToElement(index));
                return new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...currentDefinition, AdditionalProperties: properties } });
            }, ct);
        let storedFields = !n(list.State.PendingObjectWrites).has('fields') && (storedWrite = tryGet(list.State.ObjectWrites, 'fields')).Found
            ? this.Bindings.FieldsType.deserialize(storedWrite.Value) ?? invalid('The saved field collection is invalid.')
            : storedInfo === null ? [] : await n(service).GetFieldsAsync(listId, ct) ?? invalid('The authoritative field collection is unavailable.');
        if (!n(list.State.PendingObjectWrites).has('list') && this.Bindings.Equivalence.Equivalent(storedInfo, definition.ListInfo))
            await write.Confirm('list', this.Bindings.InfoType.serialize(definition.ListInfo));
        let replacements;
        if (deletionPlan !== null && deletionBaseline !== null && (replacements = deletionPlan.FieldReplacements) !== null && replacements.length > 0) {
            let transition = this.DefinitionDeletion.Apply(deletionBaseline, deletionPlan);
            if (!any(transition.Layouts, view => n(view).IsDefault))
                transition = { ...transition, Layouts: [...select(transition.Layouts, view => ({ ...n(view), IsDefault: any(definition.Layouts, current => n(current).LayoutId === view.LayoutId && current.IsDefault) }))] };
            for (const view of orderNativeListViewsByDefault(where(transition.Layouts, item => any(deletionBaseline.Layouts, old => n(old).LayoutId === n(item).LayoutId && !this.Bindings.Equivalence.Equivalent(old, item)))))
                await SaveView(n(view), true);
            for (const item of where(transition.Forms, item => any(deletionBaseline.Forms, old => n(old).LayoutId === n(item).LayoutId && !this.Bindings.Equivalence.Equivalent(old, item)))) {
                const form = n(item);
                await write.Save(this.Bindings.LayoutType, 'transition:form:' + (form.LayoutId ?? ''), form, () => n(service).GetFormAsync(listId, form.LayoutId, ct), async () => { await n(service).WriteFormAsync(listId, new Write(Mode.Update, form), ct); }, (value, saved) => validation.Form(value, saved));
            }
            for (const item of where(transition.PublicForms, item => any(deletionBaseline.PublicForms, old => n(old).ID === n(item).ID && !this.Bindings.Equivalence.Equivalent(old, item)))) {
                const form = n(item);
                await write.Save(this.Bindings.PublicFormType, 'transition:publicForm:' + validator.Globalization.FormatCurrentCultureInt64(form.ID), form, () => n(service).GetPublicFormAsync(listId, id(form.ID), ct), async () => { await n(service).WritePublicFormAsync(listId, new Write(Mode.Update, form), ct); }, value => validation.PublicForm(value));
            }
            if (!this.Bindings.Equivalence.Equivalent(transition.ListInfo, deletionBaseline.ListInfo))
                await write.Save(this.Bindings.InfoType, 'transition:list', transition.ListInfo, () => n(service).GetListInfoAsync(listId, ct), async () => { await n(service).WriteListAsync(new Write(Mode.Update, new ListWriteDefinition(transition.ListInfo)), ct); }, (value, baseline) => validation.ListInfo(value, baseline));
            await this.Deletions.ApplyDeletionsAsync(context, definition, ct);
            const deletedIds = new Set(select(where(deletionPlan.Targets, target => n(target).Kind === DeletionKind.Field), target => n(target).Id));
            storedFields = [...where(storedFields, field => !deletedIds.has(n(field).FieldId))];
        }
        const fieldsToWrite = [...where(definition.Fields, field => !any(storedFields, saved => n(saved).FieldId === n(field).FieldId && this.Bindings.Equivalence.Equivalent(saved, field)))];
        const retainedFields = [...where(storedFields, field => !containsString(fieldsToDelete, n(field).FieldId))];
        const expectedFields = [...concat(where(retainedFields, saved => all(fieldsToWrite, field => n(field).FieldId !== saved.FieldId)), fieldsToWrite)];
        await validation.FieldChangesAsync(fieldsToWrite, expectedFields, n(definition.ListInfo).Type, context.ResourceCatalog, ct, retainedFields);
        const fieldChanges = deletionPlan === null && fieldsToWrite.length > 0 ? new FieldChanges(fieldsToWrite) : null;
        let fieldsCommittedWithList = false;
        await write.Save(this.Bindings.InfoType, 'list', definition.ListInfo, () => Promise.resolve(storedInfo), async (current) => {
            await n(service).WriteListAsync(new Write(current === null ? Mode.Create : Mode.Update, new ListWriteDefinition(definition.ListInfo, fieldChanges)), ct);
            fieldsCommittedWithList = fieldChanges !== null;
        }, (value, baseline) => validation.ListInfo(value, baseline));
        if (fieldsToDelete.length === 0)
            await SaveFields();
        const hasDefaultView = any(definition.Layouts, view => n(view).IsDefault) || any(index.Views, view => n(view).IsDefault && !any(definition.Layouts, projected => n(projected).LayoutId === view.LayoutId));
        for (const view of orderNativeListViewsByDefault(definition.Layouts)) {
            if (!n(view).IsDefault && !hasDefaultView)
                continue;
            await SaveView(view);
        }
        for (const item of n(definition.Forms)) {
            const form = n(item);
            await write.Save(this.Bindings.LayoutType, 'form:' + (form.LayoutId ?? ''), form, () => n(service).GetFormAsync(listId, form.LayoutId, ct), async (current) => { await n(service).WriteFormAsync(listId, new Write(current === null ? Mode.Create : Mode.Update, form), ct); }, (value, saved) => validation.Form(value, saved));
        }
        for (const value of n(definition.ListFlowMappings)) {
            const mapping = n(value);
            if (deferredMappings.has(mapping.ID))
                continue;
            const workflow = n(single(definition.Workflows, item => n(item).Key === mapping.DefKey));
            if (workflow.Id === null || !bundleWorkflowIds.has(workflow.Id))
                continue;
            const bundle = { Workflow: workflow, Mapping: mapping, Triggers: [...where(definition.Notifications, item => n(item).CategoryID === mapping.ID)] }, mappingId = id(mapping.ID);
            if (bundle.Triggers?.some(trigger => list.State.PendingNotificationConditions.includes(n(trigger).ID)))
                continue;
            const key = 'workflow:' + mappingId, acknowledged = tryGet(list.State.ObjectWrites, key);
            const previousWorkflow = approvedBaseline?.Workflows?.find(item => item?.Id === workflow.Id);
            const previousMapping = approvedBaseline?.ListFlowMappings?.find(item => item?.ID === mapping.ID);
            const original = acknowledged.Found ? this.Bindings.WorkflowBundleType.deserialize(acknowledged.Value)
                : previousWorkflow && previousMapping ? { Workflow: previousWorkflow, Mapping: previousMapping,
                    Triggers: [...where(approvedBaseline.Notifications, item => n(item).CategoryID === mapping.ID)] } : null;
            await write.SaveMerged(this.Bindings.WorkflowBundleType, key, bundle, () => n(service).GetWorkflowBundleAsync(listId, mappingId, ct), (desired, current) => mergeNativeListWorkflowBundle(this.Bindings.WorkflowBundleType, this.Bindings.NotificationType, original, desired, current), async (current, payload) => { await n(service).WriteWorkflowBundleAsync(listId, new Write(current === null ? Mode.Create : Mode.Update, payload), ct); }, (value, saved) => {
                validation.WorkflowBundle(value, saved);
                if (saved !== null)
                    ensureNativeListWorkflowBundleRetainsIdentity(value, saved);
                else if (original !== null || any(index.Workflows, item => n(item).MappingId === mappingId))
                    invalid(`List Workflow mapping '${mappingId}' no longer exists.`);
            });
        }
        for (const item of where(definition.Notifications, item => {
            let category;
            return ((category = n(item).CategoryID) === null || category === 0n || any(definition.ListFlowMappings, mapping => n(mapping).ID === item.CategoryID))
                && ((category = item.CategoryID) === null || category === 0n || !any(definition.ListFlowMappings, mapping => n(mapping).ID === item.CategoryID && any(definition.Workflows, workflow => n(workflow).Key === mapping.DefKey && workflow.Id !== null && bundleWorkflowIds.has(workflow.Id))));
        })) {
            const notification = n(item), notificationId = id(notification.ID);
            if (list.State.PendingNotificationConditions.includes(notification.ID) || (notification.CategoryID !== null && deferredMappings.has(notification.CategoryID)))
                continue;
            const key = 'notification:' + notificationId, acknowledged = tryGet(list.State.ObjectWrites, key);
            const original = acknowledged.Found ? this.Bindings.NotificationType.deserialize(acknowledged.Value)
                : approvedBaseline?.Notifications?.find(item => item?.ID === notification.ID) ?? null;
            await write.SaveMerged(this.Bindings.NotificationType, key, notification, () => n(service).GetNotificationAsync(listId, notificationId, ct), (desired, current) => original === null ? desired : mergeNativeListChild(this.Bindings.NotificationType, original, desired, current, '/notifications/' + notificationId), async (current, payload) => { await n(service).WriteNotificationAsync(listId, new Write(current === null ? Mode.Create : Mode.Update, payload), ct); }, (value, saved) => {
                validation.Notification(value, this.BusinessExecution.Baselines.Validator.Bindings.Query.SingleOrDefault(definition.ListFlowMappings, mapping => n(mapping).ID === value.CategoryID));
                if (saved === null && (original !== null || any(index.Notifications, item => n(item).NotificationId === notificationId)))
                    invalid(`List notification '${notificationId}' no longer exists.`);
            });
        }
        for (const item of n(definition.PublicForms)) {
            const form = n(item), formId = id(form.ID);
            const read = () => n(service).GetPublicFormAsync(listId, formId, ct);
            await write.Save(this.Bindings.PublicFormType, 'publicForm:' + formId, form, read, current => writeNativePublicForm(form, current, async () => { await n(service).WritePublicFormAsync(listId, new Write(current === null ? Mode.Create : Mode.Update, form), ct); }, read), value => validation.PublicForm(value));
        }
        await this.Deletions.ApplyDeletionsAsync(context, definition, ct);
        if (fieldsToDelete.length > 0)
            await SaveFields();
        if (n(definition.Items).size > 0) {
            const payload = this.Bindings.ItemsType.serialize(definition.Items), currentState = context.AgentContext.GetRequired(this.Bindings.ContextType).State, savedSamples = tryGet(currentState.ObjectWrites, 'samples');
            if (!savedSamples.Found || savedSamples.Value !== payload) {
                if (n(currentState.PendingObjectWrites).has('samples'))
                    invalid('The previous sample write outcome is unknown; no records were recreated.');
                await context.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => {
                    const pending = copyDictionary(current.State.PendingObjectWrites);
                    pending.set('samples', payload);
                    return new NativeListAgentState(current.State.Codecs, { ...current.State, PendingObjectWrites: pending });
                }, ct);
                const records = [...select(definition.Items, item => new SampleRecord(item[1], item[0]))];
                const ids = await n(service).WriteSampleRecordsAsync(listId, new Write(Mode.Create, new SampleBatch(records)), ct);
                if (!this.Bindings.Enumerable.SequenceEqualInt64(ids, select(records, item => item.Id)))
                    invalid('The host changed sample record identities.');
                await context.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => {
                    const pending = copyDictionary(current.State.PendingObjectWrites);
                    pending.delete('samples');
                    const writes = copyDictionary(current.State.ObjectWrites);
                    writes.set('samples', payload);
                    return new NativeListAgentState(current.State.Codecs, { ...current.State, ObjectWrites: writes, PendingObjectWrites: pending });
                }, ct);
            }
        }
        await context.AgentContext.UpdateStateAsync(this.Bindings.ContextType, current => {
            const currentDefinition = n(current.State.ListDefinition);
            const layouts = deletionPlan === null ? [...select(n(current.State.ListDefinition).Layouts, view => confirmedNativeListView(n(view), current.State) ?? view)] : n(current.State.ListDefinition).Layouts;
            const properties = copyDictionary(n(current.State.ListDefinition).AdditionalProperties, { kind: 'json-element' });
            properties.set('objectIndex', this.Bindings.SerializeContextObjectIndexToElement(updateNativeListObjectIndex(index, definition, current.State, { SerializeContextWorkflowBundle: value => this.Bindings.WorkflowBundleType.serialize(value) })));
            return new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...currentDefinition, Layouts: layouts, AdditionalProperties: properties } });
        }, ct);
        let executedWorkflowIds = [];
        const frame = readNativeListDesignPlanExecutionFrame(list.Requirements.ContextScope);
        if (frame !== null) {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(frame.PlanRef).RevisionId, ct) ?? invalid('The approved List plan is unavailable.');
            executedWorkflowIds = [...this.ExecutedWorkflowIds(tree, frame)];
        }
        const savedState = context.AgentContext.GetRequired(this.Bindings.ContextType).State, confirmedSamples = tryGet(savedState.ObjectWrites, 'samples');
        const sampleRecords = confirmedSamples.Found && confirmedSamples.Value === this.Bindings.ItemsType.serialize(definition.Items) && !n(savedState.PendingObjectWrites).has('samples')
            ? select(n(definition.Items).keys(), value => savedObject(Kind.SampleRecords, id(value), Mode.Create)) : [];
        const resultType = n(definition.ListInfo).Type, resultTitle = n(definition.ListInfo).Title;
        const receipts = this.Bindings.Enumerable.DistinctBySavedTuple(concat(concat(select(where(n(savedState.ObjectWrites).keys(), key => key !== 'samples' && !n(key).startsWith('transition:')), key => {
            const separator = key.indexOf(':'), parts = separator < 0 ? [key] : [key.slice(0, separator), key.slice(separator + 1)];
            const kind = parts[0] === 'list' ? Kind.ListInfo : parts[0] === 'fields' ? Kind.Fields : parts[0] === 'view' ? Kind.View : parts[0] === 'form' ? Kind.Form : parts[0] === 'workflow' ? Kind.WorkflowBundle : parts[0] === 'notification' ? Kind.Notification : Kind.PublicForm;
            return savedObject(kind, parts.length === 2 ? parts[1] : listId);
        }), sampleRecords), savedState.DeletedObjects), item => [n(item).Kind, item.ObjectId, item.Mode]);
        return { ListId: listId, ListType: resultType, Title: resultTitle, SavedObjects: [...receipts], WorkflowIds: executedWorkflowIds };
        async function SaveFields() {
            if (fieldsToWrite.length > 0 || fieldsToDelete.length > 0 || n(list.State.PendingObjectWrites).has('fields')) {
                if (fieldsCommittedWithList)
                    await write.Confirm('fields', self.Bindings.FieldsType.serialize(expectedFields));
                else
                    await write.Save(self.Bindings.FieldsType, 'fields', expectedFields, () => Promise.resolve(storedFields), () => n(service).WriteFieldsAsync(listId, new Write(Mode.Update, new FieldChanges(fieldsToWrite, fieldsToDelete)), ct));
                if (fieldsToDelete.length > 0)
                    await context.AgentContext.UpdateStateAsync(self.Bindings.ContextType, current => new NativeListAgentState(current.State.Codecs, {
                        ...current.State, DeletedObjects: [...self.Bindings.Enumerable.DistinctBySavedTuple(concat(current.State.DeletedObjects, select(fieldsToDelete, value => savedObject(Kind.Fields, value, Mode.Delete))), item => [n(item).Kind, item.ObjectId, item.Mode])],
                    }), ct);
            }
            else
                await write.Confirm('fields', self.Bindings.FieldsType.serialize(expectedFields));
        }
        function SaveView(view, transition = false) {
            const writeView = withNativeDefaultViewTitle(view), prefix = transition ? 'transition:view:' : 'view:';
            return write.Save(self.Bindings.LayoutType, prefix + (view.LayoutId ?? ''), view, () => n(service).GetViewAsync(listId, view.LayoutId, ct), async (current) => { await n(service).WriteViewAsync(listId, new Write(current === null && !transition ? Mode.Create : Mode.Update, writeView), ct); }, (value, saved) => validation.View(value, n(definition.ListInfo).Type, saved), view === writeView ? null : writeView);
        }
    }
}
