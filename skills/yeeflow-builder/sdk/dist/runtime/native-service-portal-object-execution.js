import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignObjectRef, nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { NativeJsonDictionary, nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, allNativeListSequence as all, getRequiredApplicationScopeFromToolContext, NativeDesignPlanStatus, NativeDesignPlanAgentTypes, NativeAppExecutionPlan, NativeDataListObjectWriteMode as Mode, withNativeDefaultViewTitle, NativeDataListFormBindings, readNativeServicePortalUserFormChanges, NativeServicePortalExecutionResult, NativeServicePortalSavedObject, NativeServicePortalObjectSupport, NativeServicePortalInfoProjection, NativeServicePortalImagePolicy, NativeServicePortalPermissionCreation, NativeServicePortalChanges, NativeServicePortalGroupConstants, NativeServicePortalBasicConflictException, NativeDataListObjectWrite, NativeDataListFieldChanges, NativeDataListWriteDefinition, NativeDesignPlanExecutionFrame, validateNativeServicePortalGroupRemoval, resolveNativeJsonSerializerPolicy, NativeServicePortalDefinitionValidator, nativeServicePortalAppliedInput } from '../core/index.js';
import { NativeServicePortalAgentContext, NativeServicePortalAgentState } from './native-service-portal-context.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const unsupported = (message) => { throw new NativeChildRuntimeError('NotSupportedException', message); };
const elementType = { kind: 'json-element' };
function copyElements(values) {
    if (values === null)
        throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'dictionary')", null, 'dictionary');
    return new NativeJsonDictionary(elementType, values);
}
function orderedGroups(values) {
    const groups = Array.from(where(values, value => n(value).ID !== NativeServicePortalGroupConstants.AllUsersId));
    const keys = groups.map(value => ({ value: n(value), key: n(value).ID }));
    keys.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    return keys.map(value => value.value);
}
/** Entire ServicePortalObjectExecution parent methods and original local delegates; no Save/Complete business callback is accepted. */
export class NativeServicePortalObjectExecution {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    agent(factory) { return factory.AgentContext.GetRequired(this.Bindings.ContextType); }
    update(factory, update, ct) {
        return factory.AgentContext.UpdateStateAsync(this.Bindings.ContextType, update, ct);
    }
    state(current, values) {
        return new NativeServicePortalAgentState(current.Bindings, { ...current.State, ...values });
    }
    SameUserView(actual, expected) {
        return this.Bindings.ObjectSupport.SameUserView(actual, expected, this.Bindings.Primitives.Types.Element);
    }
    async ValidatePlanAsync(factory, ct) {
        const scope = getRequiredApplicationScopeFromToolContext(factory), agent = this.agent(factory);
        const captured = agent.State.ExecutionScope;
        if (captured !== null && !this.Bindings.Primitives.ApplicationScopeEquals(captured, scope))
            invalid('The Portal execution application scope changed; no host write was performed.');
        if (agent.State.ExecutionScope === null)
            await this.update(factory, current => this.state(current, { ExecutionScope: scope }), ct);
        const selected = this.Bindings.Primitives.LastOrDefault(n(agent.Requirements.ContextScope).Frames, value => n(value).Kind === NativeDesignPlanExecutionFrame.Kind);
        const frame = selected === null ? null : this.Bindings.Primitives.GetFrameData(selected, this.Bindings.Primitives.Types.Frame);
        if (frame === null)
            return null;
        const tree = await (factory.DesignPlans ?? invalid('The Portal plan store is unavailable.')).GetAsync(factory.Task.TenantId, n(frame.PlanRef).RevisionId, ct)
            ?? invalid('The approved Portal plan is unavailable.');
        const node = this.Bindings.Validator.Resolve(tree, n(frame.PlanRef));
        if (n(tree.Revision).TenantId !== factory.Task.TenantId || n(tree.Revision).ChatId !== factory.Task.ChatId
            || n(tree.Revision).Status !== NativeDesignPlanStatus.Approved || n(tree.Revision).TreeHash !== frame.TreeHash
            || node.PlannerAgentType !== NativeDesignPlanAgentTypes.ServicePortal
            || (() => { const target = NativeAppExecutionPlan.Target(tree, node); return target !== null && !nativeDesignObjectRefEquals(target, new NativeDesignObjectRef('service-portal', scope.AppCategory)); })())
            invalid('The Portal plan is not the fixed approved revision.');
        await this.Bindings.SharedResourceExecution.ValidateBeforeSaveAsync(factory, node, new NativeDesignObjectRef('service-portal', scope.AppCategory), ct);
        return { Tree: tree, Node: node };
    }
    async SaveReadyAsync(factory, ct, section = null, refreshedBaseline = null, allowFieldDeletes = false) {
        const runtime = this;
        const approved = await this.ValidatePlanAsync(factory, ct);
        let agent = this.agent(factory);
        const usesApprovedConfiguration = ((approved === null ? null : n(approved.Node.Contract).ServicePortalSections) ?? agent.Requirements.ApprovedSections)?.Basic != null;
        const desired = section?.Projection ?? agent.State.PortalConfiguration ?? invalid('Initialize the Portal first.');
        const baseline = refreshedBaseline ?? agent.State.SavedConfiguration ?? invalid('Legacy Portal draft has no native creation/save receipt; replan the operation.');
        const portalId = n(desired.Portal).ID ?? invalid('The native Portal ID is missing.');
        const { ObjectSupport: support, InfoProjection: projection, Primitives: p, SourceDependencies: dependencies, ListAccess: access } = this.Bindings;
        const t = p.Types, equal = (left, right, type) => support.Equal(left, right, type);
        const hasWrites = n(agent.State.PendingWrites).size > 0 || !equal(desired, baseline, t.Portal);
        if (!hasWrites && section === null)
            return;
        this.Bindings.ImagePolicy.Validate(n(desired.Portal), n(baseline.Portal), approved !== null
            ? dependencies.ImageAttachments.FromSources(n(approved.Tree.Revision).Sources) : agent.Requirements.UploadedImages);
        NativeServicePortalDefinitionValidator.ValidateUpdate(desired, baseline, this.Bindings.DefinitionValidation, factory.ResourceSnapshot);
        await dependencies.ListAccess.ValidateReferencesAsync(factory, desired, baseline, ct);
        if (desired.PortalUser?.List?.Type === 128 && !equal(desired.PortalUser.Fields, baseline.PortalUser?.Fields ?? null, t.FieldList))
            await this.Bindings.FieldValidator.ValidateFieldsAsync(desired.PortalUser.Fields, 128, factory.ResourceCatalog, ct, baseline.PortalUser?.Fields ?? null);
        if (section !== null) {
            if (section.Key === 'permissions')
                await dependencies.ListAccess.VerifyUnchangedPermissionsAsync(factory, desired, baseline, ct);
            await this.update(factory, current => {
                const inputs = copyElements(current.State.SectionInputs);
                inputs.set(section.Key, section.Input.clone());
                return this.state(current, { PortalConfiguration: desired, SavedConfiguration: baseline, ExecutionResult: null,
                    ScopedResourceWrite: refreshedBaseline !== null && hasWrites, SectionInputs: inputs });
            }, ct);
            agent = this.agent(factory);
        }
        if (!hasWrites)
            return;
        const service = factory.HostServices.ServicePortals ?? unsupported('Portal persistence is unavailable.');
        const info = projection.FromPortal(n(desired.Portal));
        if (!n(agent.State.PendingWrites).has('info') && !p.EqualsOrdinalIgnoreCase(n(desired.Portal).Domain, n(baseline.Portal).Domain)) {
            const parsed = p.TryParseInt32InvariantNone(portalId);
            if (!parsed.Success)
                invalid('The Portal ID is outside the host domain-check contract.');
            await service.CheckExternalDomainAsync(n(desired.Portal).Domain, parsed.Value, ct);
        }
        await Save(t.Info, 'info', portalId, info, projection.FromPortal(n(baseline.Portal)), async () => { const actual = await service.GetServicePortalInfoAsync(ct); return actual === null ? null : projection.Normalize(actual); }, () => service.WriteServicePortalInfoAsync(portalId, info, ct), saved => {
            n(saved.Portal).Name = n(desired.Portal).Name;
            saved.Portal.Domain = desired.Portal.Domain;
            saved.Portal.Type = desired.Portal.Type;
            saved.Portal.Status = desired.Portal.Status;
            if (NativeServicePortalGroupConstants.NormalizeDefaultGroupId(saved.Portal.DefaultGroupId) !== info.DefaultGroupId)
                saved.Portal.DefaultGroupId = info.DefaultGroupId;
            saved.Portal.IconUrl = desired.Portal.IconUrl;
            saved.Portal.LogoUrl = desired.Portal.LogoUrl;
            saved.Portal.Settings = desired.Portal.Settings.clone();
        });
        if (!equal(n(desired.Portal).Groups, n(baseline.Portal).Groups, t.GroupList) || n(agent.State.PendingWrites).has('groups'))
            await SaveGroupsAsync();
        if (!equal(n(desired.Portal).Resources, n(baseline.Portal).Resources, t.ResourceList) || n(agent.State.PendingWrites).has('resources')) {
            const resources = support.EditableResources(n(desired.Portal).Resources, row => access.IsForms(row));
            const original = support.EditableResources(n(baseline.Portal).Resources, row => access.IsForms(row));
            const writes = Array.from(where(resources, item => !any(original, old => n(old).Category === item.Category && old.Type === item.Type && equal(old, item, t.Resource))));
            const scopedWrite = agent.State.ScopedResourceWrite;
            const resourceIntent = scopedWrite ? nativeServicePortalAppliedInput(agent.State, 'resources', access.HashContext, runtime.Bindings.SectionInputs) ?? invalid('The scoped Portal resource intent is missing.') : null;
            let readback = null;
            const VerifyIntent = () => resourceIntent !== null && readback !== null
                && all(writes, item => Array.from(where(readback, row => n(row).Category === item.Category && row.Type === item.Type)).length === 1)
                && dependencies.ResourceUpdate.MatchesIntent(resourceIntent, resources, readback);
            const Touched = (row) => any(writes, item => item.Category === n(row).Category && item.Type === row.Type);
            await Save(t.ResourceArray, 'resources', portalId, scopedWrite ? writes : resources, scopedWrite ? Array.from(where(original, Touched)) : original, async () => {
                readback = await service.GetServicePortalResourcesAsync(ct) ?? invalid('Portal resource query returned no data.');
                const actual = support.EditableResources(readback, row => access.IsForms(row));
                return scopedWrite ? Array.from(where(actual, Touched)) : actual;
            }, async () => {
                const current = source(readback);
                const projected = [
                    ...Array.from(select(current, row => writes.find(item => item.Category === n(row).Category && item.Type === row.Type) ?? row)),
                    ...writes.filter(item => !any(current, row => item.Category === n(row).Category && item.Type === row.Type)),
                ];
                await service.WriteServicePortalResourcesAsync(portalId, writes, ct);
                readback = projected;
            }, saved => { n(saved.Portal).Resources = support.Clone(scopedWrite ? Array.from(source(readback)) : n(desired.Portal).Resources, t.ResourceList); }, Mode.Update, scopedWrite ? VerifyIntent : null);
        }
        if (!equal(n(desired.Portal).Perms, n(baseline.Portal).Perms, t.PermissionList) || n(agent.State.PendingWrites).has('permissions')) {
            const permissions = access.PermissionRows(n(desired.Portal).Perms), oldPermissions = access.PermissionRows(n(baseline.Portal).Perms);
            const changes = access.PermissionChanges(permissions, oldPermissions, nativeServicePortalAppliedInput(agent.State, 'permissions', access.HashContext, runtime.Bindings.SectionInputs));
            const recovering = n(agent.State.PendingWrites).has('permissions');
            let actualPermissions = [];
            await Save(t.PermissionArray, 'permissions', portalId, permissions, oldPermissions, async () => {
                actualPermissions = access.PermissionRows(await service.GetServicePortalPermissionsAsync(ct));
                return recovering ? this.Bindings.PermissionCreation.ForComparison(actualPermissions, permissions, oldPermissions) : actualPermissions;
            }, async () => {
                await service.WriteServicePortalPermissionsAsync(portalId, changes, ct);
                actualPermissions = permissions;
            }, saved => { n(saved.Portal).Perms = support.Clone(Array.from(actualPermissions), t.PermissionList); });
        }
        const listId = desired.PortalUser?.List?.ListId ?? null;
        if (listId !== null) {
            const lists = factory.HostServices.DataLists, priorUsers = baseline.PortalUser ?? invalid('The PortalUser baseline is unavailable.');
            const wantedFields = n(desired.PortalUser).Fields, priorFields = priorUsers.Fields;
            const upserts = Array.from(where(wantedFields, field => !any(priorFields, old => n(old).FieldId === n(field).FieldId && equal(old, field, t.Field))));
            const deletes = Array.from(where(priorFields, old => all(wantedFields, field => n(field).FieldId !== n(old).FieldId)));
            if (upserts.length > 0 || n(agent.State.PendingWrites).has('fields')) {
                const previous = select(priorFields, old => p.SingleOrDefault(wantedFields, field => n(field).FieldId === n(old).FieldId) ?? old);
                const added = where(upserts, field => all(priorFields, old => n(old).FieldId !== n(field).FieldId));
                const expected = Array.from((function* () { yield* previous; yield* added; })());
                await Save(t.Fields, 'fields', listId, expected, priorFields, () => RequireLists().GetFieldsAsync(listId, ct), () => RequireLists().WriteFieldsAsync(listId, new NativeDataListObjectWrite(Mode.Update, new NativeDataListFieldChanges(upserts)), ct), saved => { n(saved.PortalUser).Fields = Array.from(expected); });
            }
            for (const value of source(n(desired.PortalUser).Layouts ?? [])) {
                const view = n(value), old = p.Single(priorUsers.Layouts, x => n(x).LayoutId === view.LayoutId);
                await Save(t.Layout, 'view:' + (view.LayoutId ?? ''), view.LayoutId, view, old, () => RequireLists().GetViewAsync(listId, view.LayoutId, ct), async () => {
                    const requestView = withNativeDefaultViewTitle(view);
                    support.VerifyReceipt(await RequireLists().WriteViewAsync(listId, new NativeDataListObjectWrite(Mode.Update, requestView), ct), listId, view.LayoutId);
                }, saved => {
                    p.SetListItem(n(saved.PortalUser).Layouts, p.FindIndex(n(saved.PortalUser).Layouts, x => n(x).LayoutId === view.LayoutId), view);
                }, Mode.Update, null, (actual, expected) => this.SameUserView(actual, expected));
            }
            for (const value of source(n(desired.PortalUser).Forms ?? [])) {
                const form = n(value);
                if (n(agent.State.PendingForms).has(form.LayoutId))
                    continue;
                const old = p.SingleOrDefault(priorUsers.Forms, x => n(x).LayoutId === form.LayoutId);
                await Save(t.Layout, 'form:' + (form.LayoutId ?? ''), form.LayoutId, form, old, () => RequireLists().GetFormAsync(listId, form.LayoutId, ct), async () => support.VerifyReceipt(await RequireLists().WriteFormAsync(listId, new NativeDataListObjectWrite(old === null ? Mode.Create : Mode.Update, form), ct), listId, form.LayoutId), saved => { p.RemoveAll(n(saved.PortalUser).Forms, x => n(x).LayoutId === form.LayoutId); p.Add(n(saved.PortalUser).Forms, form); }, old === null ? Mode.Create : Mode.Update);
            }
            const list = n(n(desired.PortalUser).List);
            await Save(t.List, 'bindings', listId, list, priorUsers.List, () => RequireLists().GetListInfoAsync(listId, ct), async () => support.VerifyReceipt(await RequireLists().WriteListAsync(new NativeDataListObjectWrite(Mode.Update, new NativeDataListWriteDefinition(list)), ct), listId, listId), saved => { n(saved.PortalUser).List = list; });
            for (const value of where(priorUsers.Forms ?? [], x => all(n(desired.PortalUser).Forms ?? [], y => n(y).LayoutId !== n(x).LayoutId))) {
                const form = n(value);
                await Save(t.Layout, 'delete-form:' + (form.LayoutId ?? ''), form.LayoutId, null, form, () => RequireLists().GetFormAsync(listId, form.LayoutId, ct), async () => support.VerifyReceipt(await RequireLists().WriteFormAsync(listId, new NativeDataListObjectWrite(Mode.Delete, null, [form.LayoutId]), ct), listId, form.LayoutId), saved => { p.RemoveAll(n(saved.PortalUser).Forms, x => n(x).LayoutId === form.LayoutId); }, Mode.Delete);
            }
            if (deletes.length > 0 && (allowFieldDeletes || n(agent.State.PendingWrites).has('delete-fields'))) {
                const before = n(this.agent(factory).State.SavedConfiguration).PortalUser;
                if (!n(agent.State.PendingWrites).has('delete-fields'))
                    await dependencies.UserChanges.VerifyFieldDeletionAsync(RequireLists(), before, deletes, ct);
                await Save(t.Fields, 'delete-fields', listId, wantedFields, n(before).Fields, () => RequireLists().GetFieldsAsync(listId, ct), () => RequireLists().WriteFieldsAsync(listId, new NativeDataListObjectWrite(Mode.Update, new NativeDataListFieldChanges(null, Array.from(select(deletes, field => n(field).FieldId)))), ct), saved => { n(saved.PortalUser).Fields = Array.from(source(wantedFields)); }, Mode.Delete);
            }
            function RequireLists() { return lists ?? unsupported('PortalUser List object operations are unavailable.'); }
        }
        async function SaveGroupsAsync() {
            const groups = orderedGroups(n(desired.Portal).Groups ?? []), oldGroups = orderedGroups(n(baseline.Portal).Groups ?? []);
            const previous = p.ToInt64Dictionary(oldGroups, group => group.ID);
            const changed = Array.from(where(groups, group => { const old = previous.TryGetValue(group.ID); return !old.Found || !equal(group, old.Value, t.Group); }));
            const currentIds = new Set(select(groups, group => group.ID)), deleted = new Set(Array.from(previous.keys()).filter(id => !currentIds.has(id)));
            const deletes = Array.from(deleted).sort((a, b) => a < b ? -1 : a > b ? 1 : 0).map(id => p.FormatInt64Invariant(id));
            if (deletes.length > 0) {
                const input = nativeServicePortalAppliedInput(agent.State, 'groups', access.HashContext, runtime.Bindings.SectionInputs);
                const requested = input === null ? null : support.Json.Deserialize(input, t.GroupChanges, resolveNativeJsonSerializerPolicy('context'));
                if (requested === null || !p.SetEqualsOrdinal(deletes, select(where(requested, group => n(group).Delete), group => n(group).ID)))
                    invalid('Portal group removals must match the retained delete requests.');
            }
            async function ReadGroupsAsync() {
                return orderedGroups(await service.GetServicePortalGroupsAsync(ct) ?? invalid('Portal group query returned no data.'));
            }
            await Save(t.GroupArray, 'groups', portalId, groups, oldGroups, async () => {
                const current = await ReadGroupsAsync();
                if (any(current, group => deleted.has(group.ID))) {
                    const currentInfo = await service.GetServicePortalInfoAsync(ct) ?? invalid('Portal info query returned no data.');
                    const currentPermissions = await service.GetServicePortalPermissionsAsync(ct) ?? invalid('Portal permissions query returned no data.');
                    for (const id of deleted)
                        validateNativeServicePortalGroupRemoval(id, currentInfo.DefaultGroupId, currentPermissions, p);
                }
                return current;
            }, () => service.WriteServicePortalGroupsAsync(portalId, new NativeServicePortalChanges(changed, deletes), ct), saved => { n(saved.Portal).Groups = support.Clone(n(desired.Portal).Groups ?? [], t.GroupList); });
        }
        async function Save(type, key, objectId, expected, before, read, write, apply, mode = Mode.Update, confirmPending = null, matches = null) {
            matches ??= (actual, value) => equal(actual, value, type);
            const state = runtime.agent(factory).State, checkpoint = p.TryGetElementValue(state.PendingWrites, key), pending = checkpoint.Found;
            let prepared = checkpoint.Value;
            if (!pending && equal(expected, before, type))
                return;
            const payload = support.Json.SerializeToElement(expected, type, resolveNativeJsonSerializerPolicy('context'));
            if (pending && key === 'info')
                prepared = support.Json.SerializeToElement(projection.ReadPendingIntent(prepared), t.Info, resolveNativeJsonSerializerPolicy('context'));
            if (pending && !equal(prepared, payload, t.Element))
                invalid(`Pending Portal write '${key}' changed; recover the original request first.`);
            const actual = await read(), alreadyMatches = pending && confirmPending !== null ? confirmPending() : matches(actual, expected);
            if (!alreadyMatches) {
                if (pending)
                    invalid(`The outcome of Portal write '${key}' is unknown; no write was repeated.`);
                if (!matches(actual, before)) {
                    const message = `Portal object '${key}' changed before it could be saved; replan the target.`;
                    if (usesApprovedConfiguration || refreshedBaseline !== null)
                        throw new NativeServicePortalBasicConflictException(message);
                    invalid(message);
                }
                await runtime.update(factory, current => {
                    const writes = copyElements(current.State.PendingWrites);
                    writes.set(key, payload);
                    return runtime.state(current, { PendingWrites: writes, ExecutionResult: null });
                }, ct);
                await write();
            }
            await runtime.update(factory, current => {
                const saved = support.Clone(current.State.SavedConfiguration, t.Portal);
                apply(saved);
                const writes = copyElements(current.State.PendingWrites);
                writes.delete(key);
                let projected = current.State.PortalConfiguration;
                if (key === 'permissions' || key === 'resources' && current.State.ScopedResourceWrite) {
                    projected = support.Clone(projected, t.Portal);
                    if (key === 'permissions')
                        n(projected.Portal).Perms = support.Clone(n(saved.Portal).Perms, t.PermissionList);
                    else
                        n(projected.Portal).Resources = support.Clone(n(saved.Portal).Resources, t.ResourceList);
                }
                let receipts = current.State.SavedObjects;
                if (!usesApprovedConfiguration || pending || !alreadyMatches) {
                    const previous = where(receipts, value => n(value).Kind !== key), receipt = new NativeServicePortalSavedObject(key, objectId, mode);
                    receipts = [...previous, receipt];
                }
                return runtime.state(current, { SavedConfiguration: saved, PortalConfiguration: projected, PendingWrites: writes, SavedObjects: receipts,
                    ScopedResourceWrite: key !== 'resources' && current.State.ScopedResourceWrite });
            }, ct);
        }
    }
    async CompleteAsync(factory, ct) {
        const sections = await this.Bindings.SourceDependencies.PlanExecution.ResolveAsync(factory, ct);
        if (this.agent(factory).State.ExecutionResult !== null)
            return;
        await this.Bindings.SourceDependencies.PlanExecution.ApplyAsync(factory, sections, ct);
        await this.CompleteAppliedAsync(factory, sections, ct);
    }
    async CompleteAppliedAsync(factory, sections, ct) {
        let agent = this.agent(factory);
        if (n(agent.State.PendingForms).size > 0)
            invalid('Complete the pending PortalUser forms first.');
        if (n(agent.State.DeferredSectionInputs).size > 0)
            invalid('The deferred Portal section requests have not completed.');
        if (any(readNativeServicePortalUserFormChanges(sections), form => !any(agent.State.CompletedUserFormKeys, key => key === n(form).Key)))
            invalid('Complete all approved PortalUser form operations first.');
        await this.SaveReadyAsync(factory, ct, null, null, true);
        agent = this.agent(factory);
        const definition = n(agent.State.PortalConfiguration), list = definition.PortalUser?.List ?? null;
        if (agent.Requirements.ExistingPortal === null) {
            const forms = definition.PortalUser?.Forms;
            if (list === null || forms == null || forms.length === 0)
                invalid('A new Portal requires a user list and completed default form.');
            NativeDataListFormBindings.ValidateRequired(n(list).LayoutView);
            const formIds = new Set(select(forms ?? null, value => n(value).LayoutId));
            for (const action of ['add', 'edit', 'view'])
                if (!formIds.has(n(list).LayoutView.getProperty(action).getString()))
                    invalid('A new Portal must bind each user action to a completed native or generated form.');
        }
        if (n(agent.State.PendingWrites).size > 0)
            invalid('Portal write outcomes are unknown.');
        const changes = this.Bindings.SourceDependencies.ResourceUpdate.ConfirmChanges(sections?.Resources ?? null, n(definition.Portal).Resources, n(n(agent.State.SavedConfiguration).Portal).Resources);
        await this.update(factory, current => this.state(current, { ExecutionResult: new NativeServicePortalExecutionResult(n(definition.Portal).ID, list?.ListId ?? null, n(definition.Portal).Name, current.State.SavedObjects, sections?.Basic == null ? null : current.State.SaveStatus, changes) }), ct);
    }
}
