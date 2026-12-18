import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDictionary, nativeListObject as n, nativeListEnumerable, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, allNativeListSequence as all, concatNativeListSequence as concat, nativeListInvariantId as id, NativeDataListDeletionKind, nativeDataListDeletionTargetEquals } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { readNativeListFieldProjection } from './native-list-field-projection.js';
import { readNativeListDesignPlanExecutionFrame } from './native-list-execution-frame.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const containsTarget = (source, target) => any(source, item => nativeDataListDeletionTargetEquals(item, target));
/** Entire original LoadProjectionAsync/LoadTargetsAsync; baseline and captured reads use their full owning classes. */
export class NativeListObjectLoad {
    Baselines;
    Reader;
    Primitives;
    constructor(Baselines, Reader, Primitives) {
        this.Baselines = Baselines;
        this.Reader = Reader;
        this.Primitives = Primitives;
    }
    async LoadProjectionAsync(context, tree, node, listId, ct) {
        const service = n(n(context).HostServices).DataLists;
        const basis = await readNativeListFieldProjection(service, listId, ct);
        if (basis === null)
            return null;
        const index = await n(service).ListObjectsAsync(listId, ct) ?? invalid('The List object index is unavailable.');
        let captured = null;
        if (tree !== null && n(n(node).Contract).Baseline !== null) {
            const baseline = await this.Baselines.ResolveAsync(context, tree, node, ct) ?? invalid('The approved List baseline is unavailable.');
            const frozen = this.Baselines.ReadDataListDefinition(baseline.Definition);
            captured = await this.Reader.ReadCapturedObjectsAsync(service, frozen, ct);
            if (this.Baselines.Bindings.Integrity.Hash(this.Primitives.SerializeContextDefinitionToElement(captured))
                !== this.Baselines.Bindings.Integrity.Hash(this.Primitives.SerializeContextDefinitionToElement(frozen)))
                invalid('A captured List object changed after planning. Replan the current target and obtain approval.');
        }
        const views = captured === null ? [] : [...nativeListEnumerable(captured.Layouts)], forms = captured === null ? [] : [...nativeListEnumerable(captured.Forms)];
        const notifications = captured === null ? [] : [...nativeListEnumerable(captured.Notifications)], workflows = captured === null ? [] : [...nativeListEnumerable(captured.Workflows)];
        const mappings = captured === null ? [] : [...nativeListEnumerable(captured.ListFlowMappings)], publicForms = captured === null ? [] : [...nativeListEnumerable(captured.PublicForms)];
        const targets = new Set(concat(select(n(n(node).Contract).ResourceRefs, reference => n(reference).Id), tree === null ? [] : select(where(tree.Nodes, item => n(item).ParentNodeId === node.NodeId && n(item.Contract).TargetRef !== null), item => n(n(n(item).Contract).TargetRef).Id)));
        for (const entry of where(index.Views, item => targets.has(n(item).LayoutId) && all(views, view => n(view).LayoutId !== item.LayoutId)))
            views.push(await n(service).GetViewAsync(listId, n(entry).LayoutId, ct) ?? invalid('The target view is unavailable.'));
        for (const entry of where(index.Forms, item => targets.has(n(item).LayoutId) && all(forms, form => n(form).LayoutId !== item.LayoutId)))
            forms.push(await n(service).GetFormAsync(listId, n(entry).LayoutId, ct) ?? invalid('The target form is unavailable.'));
        for (const entry of where(index.Notifications, item => targets.has(n(item).NotificationId) && all(notifications, notification => id(n(notification).ID) !== item.NotificationId)))
            notifications.push(await n(service).GetNotificationAsync(listId, n(entry).NotificationId, ct) ?? invalid('The target notification is unavailable.'));
        for (const entry of where(index.Workflows, item => (targets.has(n(item).MappingId) || item.WorkflowId !== null && targets.has(item.WorkflowId)
            || any(notifications, notification => { const category = n(notification).CategoryID; return (category === null ? null : id(category)) === item.MappingId; })) && all(mappings, mapping => id(n(mapping).ID) !== item.MappingId))) {
            const bundle = await n(service).GetWorkflowBundleAsync(listId, n(entry).MappingId, ct) ?? invalid('The target Workflow is unavailable.');
            workflows.push(bundle.Workflow);
            mappings.push(bundle.Mapping);
            for (const trigger of where(bundle.Triggers, item => all(notifications, other => n(other).ID !== n(item).ID)))
                notifications.push(trigger);
        }
        for (const entry of where(index.PublicForms, item => targets.has(n(item).PublicFormId) && all(publicForms, form => id(n(form).ID) !== item.PublicFormId)))
            publicForms.push(await n(service).GetPublicFormAsync(listId, n(entry).PublicFormId, ct) ?? invalid('The target Public Form is unavailable.'));
        return { ...basis, Layouts: views, Forms: forms, Notifications: notifications, Workflows: workflows, ListFlowMappings: mappings, PublicForms: publicForms,
            AdditionalProperties: new NativeJsonDictionary({ kind: 'json-element' }, [['objectIndex', this.Primitives.SerializeContextObjectIndexToElement(index)]]) };
    }
    async LoadTargetsAsync(context, arguments_, ct) {
        const current = n(n(context).AgentContext).Current;
        if (!this.Primitives.ContextType.is(current))
            return;
        const definition = current.State.ListDefinition;
        if (definition === null)
            return;
        const indexJson = n(definition.AdditionalProperties).get('objectIndex');
        if (indexJson === undefined)
            return;
        const index = this.Primitives.DeserializeContextObjectIndex(indexJson);
        const targets = new Set(select(where(n(arguments_).values(), item => item !== null), item => this.Primitives.ConvertToInvariantString(item) ?? ''));
        if (arguments_.has('operation') && this.Primitives.ConvertToInvariantString(arguments_.get('operation')) === 'update'
            && (arguments_.has('targetDefault') && arguments_.get('targetDefault') === true || arguments_.has('isDefault') && arguments_.get('isDefault') === true))
            for (const view of where(n(index).Views, item => n(item).IsDefault))
                targets.add(n(view).LayoutId);
        const service = n(context.HostServices).DataLists;
        const views = [...nativeListEnumerable(definition.Layouts)], forms = [...nativeListEnumerable(definition.Forms)];
        const notifications = [...nativeListEnumerable(definition.Notifications)], workflows = [...nativeListEnumerable(definition.Workflows)];
        const mappings = [...nativeListEnumerable(definition.ListFlowMappings)], publicForms = [...nativeListEnumerable(definition.PublicForms)];
        let missingViews = [...where(n(index).Views, item => targets.has(n(item).LayoutId) && all(views, view => n(view).LayoutId !== item.LayoutId))];
        const frame = readNativeListDesignPlanExecutionFrame(context.AgentContext.GetRequired(this.Primitives.ContextType).Requirements.ContextScope);
        if (missingViews.length > 0 && frame !== null) {
            const tree = await n(context.DesignPlans).GetAsync(n(context.Task).TenantId, n(frame.PlanRef).RevisionId, ct) ?? invalid('The approved List plan is unavailable.');
            const deletion = n(this.Baselines.Validator.Resolve(tree, frame.PlanRef).Contract).DataListDeletion;
            missingViews = [...where(missingViews, view => deletion === null || !containsTarget(deletion.Targets, { Kind: NativeDataListDeletionKind.View, Id: n(view).LayoutId }))];
        }
        for (const item of missingViews)
            views.push(await n(service).GetViewAsync(n(definition.ListInfo).ListId, n(item).LayoutId, ct) ?? invalid('Target view is unavailable.'));
        for (const item of where(n(index).Forms, item => targets.has(n(item).LayoutId) && all(forms, form => n(form).LayoutId !== item.LayoutId)))
            forms.push(await n(service).GetFormAsync(n(definition.ListInfo).ListId, n(item).LayoutId, ct) ?? invalid('Target form is unavailable.'));
        for (const item of where(n(index).Notifications, item => targets.has(n(item).NotificationId) && all(notifications, notification => id(n(notification).ID) !== item.NotificationId)))
            notifications.push(await n(service).GetNotificationAsync(n(definition.ListInfo).ListId, n(item).NotificationId, ct) ?? invalid('Target notification is unavailable.'));
        for (const item of where(n(index).PublicForms, item => targets.has(n(item).PublicFormId) && all(publicForms, form => id(n(form).ID) !== item.PublicFormId)))
            publicForms.push(await n(service).GetPublicFormAsync(n(definition.ListInfo).ListId, n(item).PublicFormId, ct) ?? invalid('Target Public Form is unavailable.'));
        for (const item of where(n(index).Workflows, item => (targets.has(n(item).MappingId) || item.WorkflowId !== null && targets.has(item.WorkflowId)
            || any(notifications, notification => { const category = n(notification).CategoryID; return (category === null ? null : id(category)) === item.MappingId; })) && all(mappings, mapping => id(n(mapping).ID) !== item.MappingId))) {
            const bundle = await n(service).GetWorkflowBundleAsync(n(definition.ListInfo).ListId, n(item).MappingId, ct) ?? invalid('Target Workflow is unavailable.');
            workflows.push(bundle.Workflow);
            mappings.push(bundle.Mapping);
            for (const trigger of where(bundle.Triggers, trigger => all(notifications, notification => n(notification).ID !== n(trigger).ID)))
                notifications.push(trigger);
        }
        await context.AgentContext.UpdateStateAsync(this.Primitives.ContextType, current => new NativeListAgentState(current.State.Codecs, {
            ...current.State, ListDefinition: { ...definition, Layouts: views, Forms: forms, Notifications: notifications, Workflows: workflows, ListFlowMappings: mappings, PublicForms: publicForms },
        }), ct);
    }
}
