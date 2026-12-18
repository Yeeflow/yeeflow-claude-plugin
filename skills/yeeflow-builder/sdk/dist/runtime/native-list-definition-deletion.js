import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as JsonNode, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, nativeDataListLayoutContract, filterNativeListSequence as where, anyNativeListSequence as any, mapNativeListSequence, nativeDataListDeletionTargetEquals, NativeDataListDeletionKind as Kind, validateNativeListDeletionTargets, validateNativeListFieldReplacementPlan, nativeListDeletionAliases, nativeListDeletionText as text, nativeListDeletionScalar as scalar, requireNativeListDeletionArray as array, hasNativeListDeletionForeignList, isNativeListDeletionColumn, nativeListInvariantId, escapeNativeListReferencePath as escape, findNativeListDefinitionReference, validateAllNativeDataListLayouts, validateNativeDataListFormReferences, validateNativeListIdentity, createNativeDataListDeletionPlan } from '../core/index.js';
import { NativeListFieldReplacementSupport } from './native-list-field-replacement.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original owning deterministic deletion/cascade business. No host deletion or record write occurs here. */
export class NativeListDefinitionDeletion {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    HashDefinition(value) { return this.Services.Integrity.Hash(this.Services.SerializeContextDefinitionToElement(value)); }
    HashPlan(value) { return this.Services.Integrity.Hash(this.Services.SerializeContextDeletionPlanToElement(value)); }
    FindReference(node, aliases, path = '') { return findNativeListDefinitionReference(node, aliases, path, this.Services.Regex); }
    Build(baseline, targets, additionalChanges = null, fieldReplacements = null) {
        validateNativeListDeletionTargets(baseline, targets);
        validateNativeListFieldReplacementPlan(baseline, targets, additionalChanges ?? [], fieldReplacements ?? []);
        const root = n(this.Services.SerializeContextDefinitionToNode(baseline)).asObject(), changes = [], removedControlIds = new Set();
        const selected = (kind, id) => any(targets, target => nativeDataListDeletionTargetEquals(target, { Kind: kind, Id: id }));
        const deletingDefault = any(n(baseline).Layouts, view => n(view).IsDefault && selected(Kind.View, view.LayoutId));
        const removedFields = [...where(baseline.Fields, field => selected(Kind.Field, n(field).FieldId))].map(n), aliases = nativeListDeletionAliases(removedFields);
        const removedWorkflowKeys = new Set([...mapNativeListSequence(where(baseline.Workflows, workflow => selected(Kind.Workflow, n(workflow).Id ?? '')), workflow => n(workflow).Key)]);
        const mappingIds = new Set([...mapNativeListSequence(where(baseline.ListFlowMappings, mapping => removedWorkflowKeys.has(n(mapping).DefKey)), mapping => n(mapping).ID)]);
        const record = (path, before, after, reason) => { changes.push({ Path: path, Before: this.Services.SerializeDefaultNodeToElement(before), After: after === null ? null : this.Services.SerializeDefaultNodeToElement(after), Description: reason }); };
        const removeFromArray = (values, path, remove, reason) => { for (let index = values.count - 1; index >= 0; index--)
            if (remove(values.getAt(index))) {
                record(path + '/' + index, values.getAt(index), null, reason);
                values.removeAt(index);
            } };
        const removeProperty = (obj, property, path, reason) => { record(path, obj.get(property), null, reason); obj.remove(property); };
        const set = (obj, property, value, path, reason) => { record(path, obj.get(property), value, reason); obj.set(property, value); };
        removeFromArray(array(root, 'fields'), '/fields', node => selected(Kind.Field, text(node, 'FieldID')), 'field');
        removeFromArray(array(root, 'views'), '/views', node => selected(Kind.View, text(node, 'LayoutID')), 'view');
        removeFromArray(array(root, 'forms'), '/forms', node => selected(Kind.Form, text(node, 'LayoutID')), 'form');
        removeFromArray(array(root, 'workflows'), '/workflows', node => selected(Kind.Workflow, text(node, 'id')), 'workflow');
        removeFromArray(array(root, 'publicForms'), '/publicForms', node => selected(Kind.PublicForm, text(node, 'ID')), 'public form');
        removeFromArray(array(root, 'listFlowMappings'), '/listFlowMappings', node => any(mappingIds, id => nativeListInvariantId(id) === text(node, 'ID')), 'workflow mapping');
        removeFromArray(array(root, 'notifications'), '/notifications', node => {
            if (selected(Kind.Notification, text(node, 'ID')) || any(mappingIds, id => nativeListInvariantId(id) === text(node, 'CategoryID')))
                return true;
            if (this.FindReference(node, aliases) === null)
                return false;
            if (hasNativeListDeletionForeignList(node, n(baseline.ListInfo).ListId))
                invalid(`Notification '${text(node, 'ID')}' contains another list scope. Resolve its field references explicitly before deletion.`);
            const category = this.Services.Numbers.TryParseInt64(text(node, 'CategoryID'));
            if (category !== null && category > 1n)
                invalid(`Field deletion affects workflow trigger '${text(node, 'ID')}'. Explicitly update or delete that workflow first.`);
            const rules = node?.get('Rules');
            let watched, recipients;
            const direct = aliases.has(text(rules?.get('Rules') ?? null, 'Duedate')) || aliases.has(text(rules ?? null, 'RunAsUser'))
                || (watched = rules?.get('Rules')?.get('Fields')) instanceof Arr && any(watched, value => aliases.has(scalar(value)))
                || (recipients = node?.get('Receiver')?.get('ListDefs')) instanceof Arr && any(recipients, value => aliases.has(scalar(value)));
            if (!direct)
                invalid(`Notification '${text(node, 'ID')}' has an expression or ambiguous field reference. Resolve it explicitly before deleting the field.`);
            return true;
        }, 'notification (including field/workflow dependency)');
        const views = array(root, 'views');
        if (views.count === 0)
            invalid('A Data List must retain a view; deleting its last view is not supported.');
        if (n(baseline.ListInfo).Type !== 128 && !any(views, view => view?.get('IsDefault')?.getValue(nativeJsonDomTypes.boolean) === true)) {
            if (!deletingDefault)
                invalid('The existing list has no default view; fix it before planning deletion.');
            if (views.count === 1 && views.getAt(0)?.get('IsItemPerm')?.getValue(nativeJsonDomTypes.boolean) !== true)
                set(n(views.getAt(0)).asObject(), 'IsDefault', Val.create(true, nativeJsonDomTypes.boolean), '/views/0/IsDefault', 'replacement default view');
        }
        const infoLayout = n(n(root.get('listInfo')).get('LayoutView')).asObject();
        for (const action of ['add', 'edit', 'view']) {
            const formId = text(infoLayout, action);
            if (!selected(Kind.Form, formId))
                continue;
            const forms = array(root, 'forms');
            if (forms.count !== 1)
                invalid(`Deleting form '${formId}' requires a unique replacement for ${action}; choose it first.`);
            set(infoLayout, action, Val.create(text(forms.getAt(0), 'LayoutID'), nativeJsonDomTypes.string), '/listInfo/LayoutView/' + action, 'replacement form binding');
        }
        const viewOrder = infoLayout.get('sort');
        if (viewOrder instanceof Arr)
            removeFromArray(viewOrder, '/listInfo/LayoutView/sort', node => selected(Kind.View, scalar(node)), 'view order entry');
        const removeOptionalReferences = (obj, required, path) => {
            for (const property of ['TitleField', 'SummaryField', 'ImageField', 'CoverField', 'CategoryField', 'ColorClass', 'TaskNameField', 'StartDateField', 'EndDateField', 'ProgressField', 'ParentField']) {
                if (!aliases.has(scalar(obj.get(property))))
                    continue;
                if (required.has(property))
                    invalid(`${path}/${property} requires a replacement field before deletion.`);
                removeProperty(obj, property, path + '/' + property, 'optional view field binding');
            }
        };
        for (let index = 0; index < views.count; index++) {
            const view = n(views.getAt(index)).asObject(), type = n(view.get('Type')).getValue(nativeJsonDomTypes.int32), layout = view.get('LayoutView');
            if (layout instanceof Obj) {
                for (const property of ['layout', 'query', 'sort', 'Sort', 'OtherField']) {
                    const entries = layout.get(property);
                    if (entries instanceof Arr)
                        removeFromArray(entries, `/views/${index}/LayoutView/${property}`, node => isNativeListDeletionColumn(node, aliases), 'field reference in view');
                }
                removeOptionalReferences(layout, nativeDataListLayoutContract.GetRequiredViewProperties(type), `/views/${index}/LayoutView`);
                const columns = type === 0 ? layout.get('layout') : null;
                if (columns instanceof Arr && columns.count === 0)
                    invalid(`View '${text(view, 'LayoutID')}' would have no columns. Configure a remaining column before deleting the field.`);
            }
            const ext = view.get('Ext1');
            if (ext instanceof Obj)
                removeOptionalReferences(ext, nativeDataListLayoutContract.GetRequiredExt1Properties(type), `/views/${index}/Ext1`);
        }
        const collectControlIds = (node) => { if (!(node instanceof Obj))
            return; const id = text(node, 'id'); if (id.length > 0)
            removedControlIds.add(id); const children = node.get('children'); if (children instanceof Arr)
            for (const child of children)
                collectControlIds(child); };
        const removeBoundControls = (node, path) => {
            if (!(node instanceof Obj))
                return;
            const children = node.get('children');
            if (!(children instanceof Arr))
                return;
            for (let index = children.count - 1; index >= 0; index--) {
                const child = children.getAt(index), type = text(child, 'type');
                if (['collection', 'data-list', 'document-library', 'list', 'gallery', 'news', 'gantt', 'timeline-h', 'timeline-v'].includes(type)) {
                    const deletingBoundSublist = text(child, 'type') === 'list' && aliases.has(text(child, 'binding'));
                    if (!deletingBoundSublist) {
                        const reference = this.FindReference(child, aliases, path + '/children/' + index);
                        if (reference !== null)
                            invalid(`A nested data-source reference at '${reference}' requires explicit resolution before field deletion.`);
                        continue;
                    }
                }
                if (aliases.has(text(child, 'binding')) || aliases.has(text(child, 'fieldID'))) {
                    collectControlIds(child);
                    record(path + '/children/' + index, child, null, 'form control bound to deleted field');
                    children.removeAt(index);
                }
                else
                    removeBoundControls(child, path + '/children/' + index);
            }
        };
        for (const section of ['forms', 'publicForms']) {
            const forms = array(root, section);
            for (let index = 0; index < forms.count; index++) {
                const property = section === 'forms' ? 'LayoutView' : 'Resource';
                removeBoundControls(forms.getAt(index)?.get(property) ?? null, `/${section}/${index}/${property}`);
            }
        }
        const samples = root.get('items');
        if (samples instanceof Obj) {
            const rows = [...samples].map((row, order) => ({ row, key: row[0], order })).sort((left, right) => left.key < right.key ? -1 : left.key > right.key ? 1 : left.order - right.order);
            for (const { row } of rows)
                if (row[1] instanceof Obj)
                    for (const field of removedFields)
                        if (row[1].containsKey(field.FieldName))
                            removeProperty(row[1], field.FieldName, '/items/' + escape(row[0]) + '/' + escape(field.FieldName), 'creation-only sample value');
        }
        const next = this.Services.DeserializeContextDefinitionFromNode(root) ?? invalid('The deletion result is invalid.');
        this.ValidateReferences(next, removedFields);
        const controlReference = this.FindReference(this.Services.SerializeContextDefinitionToNode(next), removedControlIds);
        if (controlReference !== null)
            invalid(`Deleted field controls are still referenced at '${controlReference}'. Update those Actions or conditions first.`);
        if (n(next.ListInfo).Type !== 128)
            validateAllNativeDataListLayouts(next.Layouts, n(next.ListInfo).Type, !deletingDefault);
        validateNativeDataListFormReferences(next.ListInfo, next.Forms);
        return { Definition: next, Plan: createNativeDataListDeletionPlan(n(baseline.ListInfo).ListId, [...nativeListEnumerable(targets)], changes, this.HashDefinition(next), { AdditionalChanges: additionalChanges === null ? [] : [...additionalChanges], FieldReplacements: fieldReplacements !== null && fieldReplacements.length > 0 ? [...fieldReplacements] : null }) };
    }
    Apply(baseline, plan) {
        const rebuilt = this.Build(baseline, n(plan).Targets, plan.AdditionalChanges, plan.FieldReplacements);
        if (this.HashPlan(rebuilt.Plan) !== this.HashPlan(plan))
            invalid('The deletion target or dependencies differ from the approved plan. Replan and approve the current impact.');
        return rebuilt.Definition;
    }
    ValidateReferences(definition, fields) {
        if (n(fields).length === 0)
            return;
        const aliases = nativeListDeletionAliases(fields), node = this.Services.SerializeContextDefinitionToNode(definition), path = this.FindReference(node, aliases);
        if (path !== null)
            invalid(`Field deletion leaves an unsupported reference at '${path}'. Explicitly change this dependency before deleting the field.`);
    }
    ValidateResult(baseline, candidate, plan) {
        const businessContent = (value) => { const node = n(this.Services.SerializeContextDefinitionToNode(value)).asObject(); node.remove('objectIndex'); return node; };
        let expected = this.Apply(baseline, plan);
        if (any(n(baseline).Layouts, view => n(view).IsDefault && any(n(plan).Targets, target => nativeDataListDeletionTargetEquals(target, { Kind: Kind.View, Id: view.LayoutId })))) {
            validateAllNativeDataListLayouts(n(candidate).Layouts, n(candidate.ListInfo).Type);
            const replacements = plan.FieldReplacements;
            if (replacements !== null && replacements.length > 0 && !any(expected.Layouts, view => any(candidate.Layouts, current => n(current).LayoutId === n(view).LayoutId && current.IsDefault)))
                invalid('When replacing fields and deleting the default view together, select an existing retained view as default before deletion.');
            expected = { ...expected, Layouts: [...mapNativeListSequence(expected.Layouts, view => ({ ...n(view), IsDefault: any(candidate.Layouts, current => n(current).LayoutId === n(view).LayoutId && current.IsDefault) }))] };
        }
        if (n(plan.AdditionalChanges).length === 0 && !JsonNode.deepEquals(businessContent(expected), businessContent(candidate)))
            invalid('The definition differs from the approved deletion-only result. Preserve every other configuration value unchanged.');
        validateNativeListIdentity(expected, candidate, this.Services.Numbers);
        const candidateJson = n(this.Services.SerializeContextDefinitionToNode(candidate)).asObject(), deletedControlIds = new Set();
        const collectIds = (control) => {
            if (control.valueKind !== 'Object')
                return;
            const id = control.tryGetProperty('id');
            if (id?.valueKind === 'String') {
                const value = id.getString();
                if (value !== null && value.length > 0)
                    deletedControlIds.add(value);
            }
            const children = control.tryGetProperty('children');
            if (children?.valueKind === 'Array')
                for (const child of children.enumerateArray())
                    collectIds(child);
        };
        for (const value of where(plan.Changes, change => n(change).After === null)) {
            const change = n(value), parts = n(change.Path).split('/'), currentObjects = parts.length === 3 ? candidateJson.get(parts[1]) : null;
            if (currentObjects instanceof Arr && change.Before.valueKind === 'Object') {
                const identity = parts[1] === 'fields' ? 'FieldID' : parts[1] === 'views' || parts[1] === 'forms' ? 'LayoutID' : parts[1] === 'workflows' ? 'id' : ['notifications', 'publicForms', 'listFlowMappings'].includes(parts[1]) ? 'ID' : '';
                const oldId = identity.length > 0 ? change.Before.tryGetProperty(identity) : undefined;
                if (oldId !== undefined && any(currentObjects, obj => text(obj, identity) === oldId.toString()))
                    invalid(`Approved cascade removal '${change.Path ?? ''}' was not applied.`);
            }
            if (change.Description === 'form control bound to deleted field')
                collectIds(change.Before);
        }
        for (const id of this.Services.Replacement.RestoredControlIds(baseline, candidate, plan))
            deletedControlIds.delete(id);
        const controlPath = this.FindReference(candidateJson, deletedControlIds);
        if (controlPath !== null)
            invalid(`A deleted control or its reference was reintroduced at '${controlPath}'.`);
        const fields = [...where(baseline.Fields, field => any(plan.Targets, target => nativeDataListDeletionTargetEquals(target, { Kind: Kind.Field, Id: n(field).FieldId })))].map(n);
        for (const field of fields)
            if (any(candidate.Fields, value => n(value).FieldId === field.FieldId || value.FieldName === field.FieldName || value.InternalName === field.InternalName))
                invalid(`Deleted field '${field.FieldId ?? ''}' was reintroduced.`);
        this.ValidateReferences(candidate, fields);
        for (const value of n(plan.Targets)) {
            const target = n(value), reintroduced = target.Kind === Kind.View ? any(candidate.Layouts, view => n(view).LayoutId === target.Id) : target.Kind === Kind.Form ? any(candidate.Forms, form => n(form).LayoutId === target.Id)
                : target.Kind === Kind.Notification ? any(candidate.Notifications, notification => nativeListInvariantId(n(notification).ID) === target.Id) : target.Kind === Kind.Workflow ? any(candidate.Workflows, workflow => n(workflow).Id === target.Id)
                    : target.Kind === Kind.PublicForm && any(candidate.PublicForms, form => nativeListInvariantId(n(form).ID) === target.Id);
            if (reintroduced)
                invalid(`Deleted object '${target.Id ?? ''}' was reintroduced.`);
        }
    }
}
