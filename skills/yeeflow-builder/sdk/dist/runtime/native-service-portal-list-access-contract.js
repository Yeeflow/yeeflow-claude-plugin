import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeServicePortalListAccessContract, NativeServicePortalGroupConstants, NativeServicePortalResourceConstants as R, NativeJsonDomNode, NativeJsonDomArray, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where, anyNativeListSequence as any, getRequiredApplicationScopeFromToolContext } from '../core/index.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function unsupported(message) { throw new NativeChildRuntimeError('NotSupportedException', message); }
/** Both complete async members of Source ServicePortalListAccessContract.cs. */
export class NativeServicePortalListAccessRuntime {
    Contract;
    Primitives;
    constructor(Contract, Primitives) {
        this.Contract = Contract;
        this.Primitives = Primitives;
    }
    async VerifyUnchangedPermissionsAsync(factory, next, before, ct) {
        const access = this.Contract, expected = access.PermissionRows(n(n(before).Portal).Perms);
        if (!access.ObjectSupport.Equal(access.PermissionRows(n(n(next).Portal).Perms), expected, access.Primitives.Types.Permissions))
            return;
        const service = n(n(factory).HostServices).ServicePortals ?? unsupported('Portal persistence is unavailable.');
        if (!access.ObjectSupport.Equal(access.PermissionRows(await service.GetServicePortalPermissionsAsync(ct)), expected, access.Primitives.Types.Permissions))
            invalid('Portal permissions changed after planning; replan the target.');
        n(next.Portal).Perms = access.ObjectSupport.Clone(n(before.Portal).Perms, access.Primitives.Types.Permissions);
    }
    async ValidateReferencesAsync(factory, next, before, ct) {
        const access = this.Contract, indexes = this.Primitives.CreateOrdinalObjectIndexDictionary();
        const list = async (id) => {
            const cached = indexes.TryGetValue(id);
            if (cached.found)
                return n(cached.value);
            const selected = any(where(n(n(next).Portal).Resources ?? [], value => n(value).Category === R.PortalSource.Category && value.Type === R.PortalSource.Type), value => any(n(value).Content.getProperty('lists').enumerateArray(), item => item.getProperty('id').getString() === id
                && (() => { const type = this.Primitives.GetInt32(item.getProperty('type')); return type === 1 || type === 16; })()));
            if (!selected)
                invalid('List access configuration requires a selected Portal list.');
            const lists = n(n(factory).HostServices).DataLists ?? unsupported('List object queries are unavailable.');
            const info = await lists.GetListInfoAsync(id, ct);
            if (info === null || info.ListId !== id || info.Type !== 1 && info.Type !== 16)
                invalid('The target is not a list in this application.');
            const index = await lists.ListObjectsAsync(id, ct) ?? invalid('The target list object index is unavailable.');
            indexes.Set(id, index);
            return index;
        };
        for (const value of where(n(next.Portal).Resources ?? [], row => access.IsForms(n(row)))) {
            const resource = n(value), original = access.Primitives.SingleOrDefault(n(n(before).Portal).Resources, row => n(row).Category === resource.Category && row.Type === resource.Type);
            if (original !== null && access.ObjectSupport.Equal(resource.Content, original.Content, access.Primitives.Types.Element))
                continue;
            const scope = getRequiredApplicationScopeFromToolContext(factory), prefix = access.Primitives.FormatInt32Invariant(scope.AppId) + '_';
            if (!n(resource.Category).startsWith(prefix))
                invalid('List forms belong to another application.');
            const listId = n(resource.Category).slice(prefix.length), index = await list(listId);
            const forms = access.Primitives.DeserializeInput(resource.Content.getProperty('forms'), access.Primitives.Types.FormPatches);
            for (const value of source(forms)) {
                const form = n(value);
                if (form.Id !== 'default' && !any(index.Forms, entry => n(entry).LayoutId === form.Id))
                    invalid('Routing must reference a form on the same list or default.');
            }
        }
        if (access.ObjectSupport.Equal(n(next.Portal).Perms, n(before.Portal).Perms, access.Primitives.Types.Permissions))
            return;
        const previous = access.Primitives.ToDictionary(n(before.Portal).Perms ?? [], row => access.PermissionKey(n(row)));
        for (const value of n(next.Portal).Perms ?? []) {
            const row = n(value), original = previous.TryGetValue(access.PermissionKey(row)).value;
            if (original !== null && (row.Perm & ~original.Perm) === 0 && access.ObjectSupport.Equal(row.Ext, original.Ext, access.Primitives.Types.NullableElement))
                continue;
            if (row.PermObjID !== access.Primitives.FormatInt64Invariant(NativeServicePortalGroupConstants.AllUsersId)
                && !any(n(next.Portal).Groups ?? [], group => access.Primitives.FormatInt64Invariant(n(group).ID) === row.PermObjID))
                invalid('Permission group does not belong to this Portal.');
            const index = await list(row.ItemID), ext = access.PermissionExtension(row.Ext !== null ? NativeJsonDomNode.parse(row.Ext.getRawText(), undefined, {}, access.HashContext) : null);
            const views = ext.get('views');
            if (views instanceof NativeJsonDomArray)
                for (const id of views)
                    if (!any(index.Views, view => n(view).LayoutId === (id?.getValue(nativeJsonDomTypes.string) ?? null)))
                        invalid('Permission Ext.views must reference views on the same list; default is unsupported.');
        }
    }
}
