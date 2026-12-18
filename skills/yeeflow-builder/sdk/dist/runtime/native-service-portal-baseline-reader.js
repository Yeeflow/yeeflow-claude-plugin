import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeResourceBaselineRef } from '../contracts/native-resource-baseline.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeServicePortalDefinition, NativeAppPortalInfo, NativeListBasePackageInfo, NativeDesignPlanTree, NativeDesignPlanStatus, nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where, anyNativeListSequence as any, resolveNativeJsonSerializerPolicy } from '../core/index.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function unsupported(message) { throw new NativeChildRuntimeError('NotSupportedException', message); }
const blank = (value) => value === null || isBuilderWhitespace(value);
/** Entire original ServicePortalBaselineReader.cs; planning reads authenticated sections and expands only selected indexed bodies. */
export class NativeServicePortalBaselineReader {
    Bindings;
    static IndexedOnly = 'portalPlanningIndexOnly';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ReadAsync(context, ct, includeUserBodies = true) {
        const portals = n(n(context).HostServices).ServicePortals ?? unsupported('Service Portal section queries are unavailable.');
        const summary = await portals.GetServicePortalSummaryAsync(ct);
        if (summary === null)
            return null;
        let badIdentity = blank(summary.PortalId);
        if (!badIdentity) {
            const userListId = summary.PortalUserListId;
            badIdentity = userListId !== null && blank(userListId);
        }
        if (badIdentity)
            invalid('The Portal summary contains an invalid identity.');
        let info = await portals.GetServicePortalInfoAsync(ct) ?? invalid('The Portal basic information disappeared during baseline capture.');
        info = this.Bindings.InfoProjection.Normalize(info);
        const portal = new NativeAppPortalInfo();
        portal.ID = summary.PortalId;
        portal.Name = info.Name;
        portal.Domain = info.Domain;
        portal.Type = info.Type;
        portal.Status = info.Status;
        portal.IconUrl = info.IconUrl;
        portal.LogoUrl = info.LogoUrl;
        portal.Settings = info.Settings;
        portal.Flag = info.Flag;
        portal.DefaultGroupId = info.DefaultGroupId;
        portal.Groups = Array.from(await portals.GetServicePortalGroupsAsync(ct) ?? this.Missing('groups'));
        portal.Resources = Array.from(await portals.GetServicePortalResourcesAsync(ct) ?? this.Missing('resources'));
        portal.Perms = Array.from(await portals.GetServicePortalPermissionsAsync(ct) ?? this.Missing('permissions'));
        portal.LoginAuths = Array.from(await portals.GetServicePortalLoginAuthsAsync(ct) ?? this.Missing('login configuration'));
        this.Bindings.ListAccess.ValidatePermissionKeys(portal.Perms);
        if (info.Description !== null)
            n(portal.AdditionalProperties).set('Description', this.Bindings.Primitives.SerializeDefaultValueToElement(info.Description));
        const users = new NativeListBasePackageInfo(), listId = summary.PortalUserListId;
        if (listId !== null) {
            const lists = n(context.HostServices).DataLists ?? unsupported('PortalUser section queries are unavailable.');
            users.List = await lists.GetListInfoAsync(listId, ct) ?? this.Missing('user list');
            if (users.List.ListId !== listId || users.List.Type !== 128)
                invalid('The PortalUser list identity or type differs from the Portal summary.');
            users.Fields = Array.from(await lists.GetFieldsAsync(listId, ct) ?? this.Missing('user fields'));
            const index = await lists.ListObjectsAsync(listId, ct) ?? this.Missing('user object index');
            if (index.Views === null || index.Forms === null || any(index.Views, item => item === null || blank(item.LayoutId))
                || any(index.Forms, item => item === null || blank(item.LayoutId)) || new Set(index.Views.map(item => n(item).LayoutId)).size !== index.Views.length
                || new Set(index.Forms.map(item => n(item).LayoutId)).size !== index.Forms.length)
                invalid('The PortalUser view/form index contains missing or duplicate entries.');
            if (!includeUserBodies) {
                users.Layouts = index.Views.map(view => this.Indexed(n(view).LayoutId, view.Title, view.Type));
                users.Forms = index.Forms.map(form => this.Indexed(n(form).LayoutId, form.Title, 1));
            }
            else {
                for (const entry of index.Views) {
                    const view = await lists.GetViewAsync(listId, n(entry).LayoutId, ct) ?? this.Missing('user view');
                    if (view.LayoutId !== entry.LayoutId)
                        this.Missing('indexed user view identity');
                    n(users.Layouts).push(view);
                }
                for (const entry of index.Forms) {
                    const form = await lists.GetFormAsync(listId, n(entry).LayoutId, ct) ?? this.Missing('user form');
                    if (form.LayoutId !== entry.LayoutId)
                        this.Missing('indexed user form identity');
                    n(users.Forms).push(form);
                }
            }
        }
        const confirmed = await portals.GetServicePortalSummaryAsync(ct);
        if (confirmed === null || confirmed.PortalId !== summary.PortalId || confirmed.PortalUserListId !== summary.PortalUserListId || confirmed.Name !== info.Name
            || confirmed.Domain !== info.Domain || confirmed.Type !== info.Type || confirmed.Status !== info.Status || summary.Name !== info.Name || summary.Domain !== info.Domain
            || summary.Type !== info.Type || summary.Status !== info.Status)
            invalid('The Portal changed during baseline capture; query the current target again.');
        const result = new NativeServicePortalDefinition();
        result.Portal = portal;
        result.PortalUser = users;
        return result;
    }
    Indexed(id, title, type) {
        return { LayoutId: id, Title: title, Type: type, LayoutView: this.Bindings.Primitives.SerializeDefaultEmptyObjectToElement(),
            AdditionalProperties: new Map([[NativeServicePortalBaselineReader.IndexedOnly, this.Bindings.Primitives.SerializeDefaultValueToElement(true)]]),
            IsDefault: false, IsItemPerm: false, Read: null, Ext1: null, Ext2: null, Ext3: null };
    }
    async ExpandAsync(context, tree, node, baseline, viewIds, formIds, all, ct) {
        const portal = this.Bindings.ObjectSupport.Json.Deserialize(n(baseline).Definition, this.Bindings.PortalType, resolveNativeJsonSerializerPolicy('context')) ?? invalid('The Portal planning baseline is invalid.');
        const users = n(portal.PortalUser), views = Array.from(where(users.Layouts, view => n(n(view).AdditionalProperties).has(NativeServicePortalBaselineReader.IndexedOnly) && (all || n(viewIds).has(view.LayoutId)))), forms = Array.from(where(users.Forms, form => n(n(form).AdditionalProperties).has(NativeServicePortalBaselineReader.IndexedOnly) && (all || n(formIds).has(form.LayoutId))));
        if (((views.length + forms.length) | 0) === 0)
            return { Tree: tree, Node: node, Baseline: baseline };
        if (n(n(tree).Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only a draft can capture a native PortalUser object body.');
        const list = users.List;
        if (list === null || list.Type !== 128)
            invalid('Only a draft can capture a native PortalUser object body.');
        const host = n(n(context).HostServices).DataLists ?? unsupported('PortalUser object queries are unavailable.');
        if (views.length > 0) {
            if (n(users.Layouts).length !== 1 || n(views[0]).Type !== 0)
                invalid('PortalUser requires a single Type 0 view.');
            const view = await host.GetViewAsync(list.ListId, n(views[0]).LayoutId, ct) ?? this.Missing('user view');
            if (view.LayoutId !== n(views[0]).LayoutId || view.Type !== 0)
                invalid('The PortalUser view identity or type differs from the fixed index.');
            this.Bindings.Primitives.LayoutSetItem(n(users.Layouts), 0, view);
        }
        for (const value of forms) {
            const form = n(value), body = await host.GetFormAsync(list.ListId, form.LayoutId, ct);
            if (body === null || body.LayoutId !== form.LayoutId || body.Title !== form.Title || body.Type !== form.Type)
                invalid('The PortalUser object changed after index capture. Plan again using the current list.');
            this.Bindings.Primitives.LayoutSetItem(n(users.Forms), this.Bindings.Primitives.LayoutIndexOf(n(users.Forms), form), body);
        }
        const payload = this.Bindings.ObjectSupport.Json.SerializeToElement(portal, this.Bindings.PortalType, resolveNativeJsonSerializerPolicy('context'));
        const expanded = { ...baseline, BaselineId: n(n(context).IdGenerator).NextStringId(), Definition: payload,
            ContentHash: this.Bindings.Integrity.Hash(payload), CapturedAt: this.Bindings.Primitives.UtcNow() };
        const reference = new NativeResourceBaselineRef(n(tree.Revision).RevisionId, expanded.BaselineId, expanded.ResourceRef, expanded.ContentHash);
        node = { ...node, Contract: { ...n(n(node).Contract), Baseline: reference } };
        tree = new NativeDesignPlanTree({ ...n(tree.Revision), Baselines: [...n(tree.Revision).Baselines ?? [], expanded] }, Array.from(source(tree.Nodes), item => n(item).NodeId === node.NodeId ? node : item));
        this.Bindings.Integrity.Validate(tree, this.Bindings.Query);
        return { Tree: tree, Node: node, Baseline: expanded };
    }
    Missing(part) { return invalid('The Portal ' + part + ' query returned no data; baseline capture is incomplete.'); }
}
