import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { NativeServicePortalListFormsSectionSchema, NativeServicePortalPermissionsSectionSchema } from '../design-plan/native-service-portal-section-schemas.js';
import { nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where } from '../list/native-definition-projection.js';
import { NativeServicePortalListFormsResource } from './native-service-portal-resource-constants.js';
import { NativeServicePortalObjectSupport, NativeServicePortalChanges } from './native-service-portal-object-support.js';
export class NativeServicePortalListFormsPatch {
    ListId;
    Forms;
    constructor(ListId, Forms) {
        this.ListId = ListId;
        this.Forms = Forms;
    }
}
export class NativeServicePortalFormPatch {
    Type;
    Id;
    OpenType;
    constructor(Type, Id, OpenType) {
        this.Type = Type;
        this.Id = Id;
        this.OpenType = OpenType;
    }
}
export class NativeServicePortalOpenOptions {
    Open;
    Size;
    constructor(Open, Size) {
        this.Open = Open;
        this.Size = Size;
    }
}
export class NativeServicePortalPermissionViews {
    Views;
    constructor(Views) {
        this.Views = Views;
    }
}
export class NativeServicePortalPermissionPatch {
    ID;
    Perm;
    Ext;
    Delete;
    ItemID;
    PermObjID;
    constructor(ID, Perm, Ext, Delete = false, ItemID = null, PermObjID = null) {
        this.ID = ID;
        this.Perm = Perm;
        this.Ext = Ext;
        this.Delete = Delete;
        this.ItemID = ItemID;
        this.PermObjID = PermObjID;
    }
    get Key() { return this.ID ?? listGroupKey(this.ItemID, this.PermObjID); }
}
const string = { kind: 'string' }, int = { kind: 'int32', nullable: true };
const record = (name, members) => ({ kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.ServicePortal.ServicePortalListAccessContract+' + name, constructorParameters: true, members });
export const nativeServicePortalOpenOptionsJsonType = record('OpenOptions', [{ name: 'Open', jsonName: 'open', type: string }, { name: 'Size', jsonName: 'size', type: int }]);
export const nativeServicePortalFormPatchJsonType = record('FormPatch', [{ name: 'Type', jsonName: 'type', type: string },
    { name: 'Id', jsonName: 'id', type: string }, { name: 'OpenType', jsonName: 'opentype', type: nativeServicePortalOpenOptionsJsonType }]);
export const nativeServicePortalListFormsPatchJsonType = record('ListFormsPatch', [{ name: 'ListId', jsonName: 'listId', type: string },
    { name: 'Forms', jsonName: 'forms', type: { kind: 'array', element: nativeServicePortalFormPatchJsonType } }]);
export const nativeServicePortalPermissionViewsJsonType = record('PermissionViews', [{ name: 'Views', jsonName: 'views', type: { kind: 'array', element: string } }]);
export const nativeServicePortalPermissionPatchJsonType = { ...record('PermissionPatch', [
        { name: 'ID', type: string }, { name: 'Perm', type: int }, { name: 'Ext', type: nativeServicePortalPermissionViewsJsonType },
        { name: 'Delete', jsonName: 'delete', type: { kind: 'boolean' }, defaultValue: false }, { name: 'ItemID', type: string },
        { name: 'PermObjID', type: string }, { name: 'Key', type: string, constructorParameter: false },
    ]), disallow: true };
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function* objects(values) {
    for (const value of values)
        if (value instanceof NativeJsonDomObject)
            yield value;
}
const str = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
const number = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.int32);
const listGroupKey = (itemId, groupId) => 'list-group:' + (itemId ?? '') + ':' + (groupId ?? '');
function* unionKeys(next, before) {
    const seen = new Set();
    for (const [key] of next) {
        if (!seen.has(key)) {
            seen.add(key);
            yield key;
        }
    }
    if (before !== null)
        for (const [key] of before)
            if (!seen.has(key)) {
                seen.add(key);
                yield key;
            }
}
const ordinal = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1;
/** All pure members of the original ServicePortalListAccessContract.cs. Its two async members use the Runtime class. */
export class NativeServicePortalListAccessContract {
    HashContext;
    ObjectSupport;
    Primitives;
    constructor(HashContext, ObjectSupport, Primitives) {
        this.HashContext = HashContext;
        this.ObjectSupport = ObjectSupport;
        this.Primitives = Primitives;
    }
    object() { return new NativeJsonDomObject(undefined, undefined, this.HashContext); }
    array() { return new NativeJsonDomArray(undefined, undefined, this.HashContext); }
    IsForms(resource) {
        return n(resource).Type === NativeServicePortalListFormsResource.Type && NativeServicePortalListFormsResource.IsCategory(resource.Category, this.Primitives);
    }
    ApplyForms(portal, input, appId) {
        const resources = n(n(portal).get('Resources')).asArray(), seen = new Set();
        for (const value of source(this.Primitives.DeserializeInput(input, this.Primitives.Types.ListFormsPatches))) {
            const patch = n(value);
            if (seen.has(patch.ListId))
                invalid('Duplicate list form target.');
            seen.add(patch.ListId);
            const parsed = this.Primitives.TryParseInt64InvariantNone(patch.ListId);
            if (!parsed.Success || parsed.Value <= 0n)
                invalid('List form targets require a positive Int64 list ID.');
            const category = NativeServicePortalListFormsResource.GetCategory(appId, parsed.Value, this.Primitives);
            let resource = this.Primitives.SingleOrDefault(objects(resources), item => (item.get('Category')?.toString() ?? null) === category
                && (item.get('Type')?.toString() ?? null) === NativeServicePortalListFormsResource.Type);
            if (resource === null) {
                resource = this.object();
                resource.set('Category', str(category));
                resource.set('Type', str(NativeServicePortalListFormsResource.Type));
                resource.set('Title', str(''));
                const content = this.object();
                content.set('forms', this.array());
                resource.set('Content', content);
                resource.set('Version', number(1));
                resources.add(resource);
            }
            const forms = n(n(resource.get('Content')).get('forms')).asArray(), actions = new Set();
            for (const value of source(patch.Forms)) {
                const form = n(value);
                if (actions.has(form.Type))
                    invalid('Duplicate list form action.');
                actions.add(form.Type);
                let entry = this.Primitives.SingleOrDefault(objects(forms), item => (item.get('type')?.toString() ?? null) === form.Type);
                if (entry === null) {
                    entry = this.object();
                    entry.set('type', str(form.Type));
                    entry.set('id', str('default'));
                    const open = this.object();
                    open.set('open', str('current'));
                    open.set('size', number(-1));
                    entry.set('opentype', open);
                    forms.add(entry);
                }
                if (form.Id !== null)
                    entry.set('id', str(form.Id));
                const legacy = entry.get('opentype');
                if (legacy instanceof NativeJsonDomValue) {
                    const open = this.object();
                    open.set('open', str(legacy.getValue(nativeJsonDomTypes.string)));
                    open.set('size', number(-1));
                    entry.set('opentype', open);
                }
                if (form.OpenType !== null) {
                    const target = n(entry.get('opentype')).asObject();
                    if (form.OpenType.Open !== null)
                        target.set('open', str(form.OpenType.Open));
                    if (form.OpenType.Size !== null)
                        target.set('size', number(form.OpenType.Size));
                }
            }
        }
    }
    ApplyPermissions(portal, input, nextId) {
        const permissions = n(n(portal).get('Perms')).asArray(), seen = new Set();
        for (const value of source(this.Primitives.DeserializeInput(input, this.Primitives.Types.PermissionPatches))) {
            const patch = n(value);
            let row;
            if (patch.ID !== null)
                row = this.Primitives.SingleOrDefault(objects(permissions), item => (item.get('ID')?.toString() ?? null) === patch.ID)
                    ?? invalid('Query the existing Portal permission before updating it; the requested ID is unavailable.');
            else {
                const matches = Array.from(where(objects(permissions), item => (item.get('ItemType')?.getValue(nativeJsonDomTypes.int32) ?? null) === 1
                    && (item.get('PermType')?.getValue(nativeJsonDomTypes.int32) ?? null) === 3 && (item.get('ItemID')?.toString() ?? null) === patch.ItemID
                    && (item.get('PermObjID')?.toString() ?? null) === patch.PermObjID));
                if (matches.length > 1)
                    invalid('The list/group permission target is ambiguous.');
                row = this.Primitives.SingleOrDefault(matches);
                if (row === null) {
                    if (patch.ItemID === null || patch.PermObjID === null || patch.Perm === null || patch.Perm <= 0 || patch.Delete)
                        invalid('First grants require ItemID, PermObjID, positive Perm, without an ID.');
                    row = this.object();
                    row.set('ItemType', number(1));
                    row.set('ItemID', str(patch.ItemID));
                    row.set('PermType', number(3));
                    row.set('PermObjID', str(patch.PermObjID));
                    row.set('Perm', number(0));
                    permissions.add(row);
                }
            }
            const identity = this.ReadPermission(row), key = this.PermissionKey(identity);
            if (seen.has(key))
                invalid('Duplicate permission target.');
            seen.add(key);
            if (patch.Delete) {
                if (patch.Perm !== null || patch.Ext !== null)
                    invalid('Permission deletion cannot include field changes.');
                permissions.remove(row);
                continue;
            }
            const perm = patch.Perm ?? identity.Perm, extension = patch.Ext !== null ? this.PermissionViewsValue(row.get('Ext'), patch.Ext) : row.get('Ext');
            if (perm === identity.Perm && NativeJsonDomNode.deepEquals(extension, row.get('Ext')))
                continue;
            if (identity.ID === 0n)
                row.set('ID', str(this.Primitives.FormatInt64Invariant(nextId())));
            row.set('Perm', number(perm));
            if (patch.Ext !== null)
                row.set('Ext', extension);
        }
    }
    PermissionViewsValue(extension, views) {
        const value = this.PermissionExtension(extension);
        value.set('views', this.Primitives.SerializeDefaultViewsToNode(n(views).Views));
        return extension instanceof NativeJsonDomValue ? n(str(value.toJsonString())) : value;
    }
    PermissionChanges(next, before, input) {
        const baseline = this.Primitives.ToDictionary(before, row => this.PermissionKey(n(row))), retained = new Set(Array.from(source(next), row => this.PermissionKey(n(row))));
        const changed = Array.from(where(next, row => {
            const original = baseline.TryGetValue(this.PermissionKey(n(row)));
            return !original.found
                || !this.ObjectSupport.Equal(row, original.value, this.Primitives.Types.Permission);
        }));
        const deleted = Array.from(where(before, row => !retained.has(this.PermissionKey(n(row)))), row => this.Primitives.FormatInt64Invariant(n(row).ID));
        if (changed.length === 0 && deleted.length === 0)
            return new NativeServicePortalChanges([], []);
        if (input === null || input.valueKind !== 'Array')
            invalid('The original permission operation is unavailable; replan before writing.');
        const patches = this.Primitives.ToDictionary(this.Primitives.DeserializeInput(input, this.Primitives.Types.PermissionPatches), patch => n(patch).Key);
        for (const id of deleted) {
            const patch = patches.TryGetValue(id);
            if (!patch.found || !n(patch.value).Delete)
                invalid('Permission record deletion has no retained delete request.');
        }
        const writes = changed.map(value => {
            const row = n(value), target = this.PermissionKey(row), original = baseline.TryGetValue(target).value, id = this.Primitives.FormatInt64Invariant(row.ID);
            let lookup = patches.TryGetValue(id);
            if (!lookup.found)
                lookup = patches.TryGetValue(target);
            const patch = lookup.value;
            if (!lookup.found || n(patch).Delete || row.ID <= 0n || original !== null && original.ID > 0n && row.ID !== original.ID
                || original === null && (n(patch).ID !== null || row.Perm <= 0) || (n(patch).Perm ?? original?.Perm ?? 0) !== row.Perm)
                invalid('The projected permission state differs from its retained operation; no permission write was performed.');
            const extension = n(patch).Ext !== null ? this.Primitives.SerializeDefaultNodeToElement(this.PermissionViewsValue(original?.Ext !== null && original?.Ext !== undefined
                ? NativeJsonDomNode.parse(original.Ext.getRawText(), undefined, {}, this.HashContext) : null, n(patch).Ext)) : original?.Ext ?? null;
            if (!this.ObjectSupport.Equal(extension, row.Ext, this.Primitives.Types.NullableElement))
                invalid('The projected view permissions differ from their retained operation.');
            return row;
        });
        return new NativeServicePortalChanges(writes, deleted);
    }
    NormalizePermission(row) { return this.ObjectSupport.Clone(row, this.Primitives.Types.Permission); }
    PermissionRows(rows) {
        if (rows === null)
            invalid('The Portal permissions query returned no data.');
        const permissions = Array.from(rows, row => this.NormalizePermission(row));
        this.ValidatePermissionKeys(permissions);
        const ids = permissions.map(row => ({ Row: row, ID: this.Primitives.FormatInt64Invariant(n(row).ID) }));
        const items = ids.map(item => ({ ...item, ItemID: item.Row.ItemID }));
        const groups = items.map(item => ({ ...item, PermObjID: item.Row.PermObjID }));
        groups.sort((a, b) => ordinal(a.ID, b.ID) || ordinal(a.ItemID, b.ItemID) || ordinal(a.PermObjID, b.PermObjID));
        return groups.map(item => item.Row);
    }
    ValidateForms(resource, before) {
        const content = n(n(resource).get('Content')).asObject(), oldContent = before?.get('Content'), previous = oldContent instanceof NativeJsonDomObject ? oldContent : null;
        for (const key of unionKeys(content, previous))
            if (key !== 'forms')
                this.Unchanged(content.get(key), previous?.get(key) ?? null, 'List form content metadata');
        const forms = n(content.get('forms')).asArray(), oldForms = previous?.get('forms');
        const old = this.Primitives.ToDictionary(objects(oldForms instanceof NativeJsonDomArray ? oldForms : this.array()), entry => n(entry.get('type')).toString());
        const seen = new Set();
        for (const entry of objects(forms)) {
            const action = n(entry.get('type')).toString();
            if (seen.has(action))
                invalid('Duplicate list form action.');
            seen.add(action);
            const original = old.TryGetValue(action).value;
            if (NativeJsonDomNode.deepEquals(entry, original))
                continue;
            if (action !== 'add' && action !== 'edit' && action !== 'view')
                invalid('Unknown list form action.');
            for (const key of unionKeys(entry, original))
                if (key !== 'id' && key !== 'opentype' && key !== 'type')
                    this.Unchanged(entry.get(key), original?.get(key) ?? null, 'List form metadata');
            const check = this.object(), targets = this.array(), target = this.object(), checks = this.array(), form = this.object();
            form.set('type', str(action));
            form.set('id', entry.get('id')?.deepClone() ?? null);
            form.set('opentype', entry.get('opentype')?.deepClone() ?? null);
            checks.add(form);
            target.set('listId', str('1'));
            target.set('forms', checks);
            targets.add(target);
            check.set('listForms', targets);
            const open = entry.get('opentype');
            if (!(open instanceof NativeJsonDomObject) || !open.containsKey('open') || !open.containsKey('size')
                || !compileNativeJsonSchemaRaw(new NativeServicePortalListFormsSectionSchema(this.HashContext).GetSchema(false)).evaluateHierarchyText(this.Primitives.SerializeDefaultNodeToElement(check).getRawText()).valid)
                invalid('Invalid list form ID or opening options.');
        }
        if (forms.count !== seen.size || Array.from(old.Keys).some(key => !seen.has(n(key))))
            invalid('List form actions cannot be removed.');
    }
    ValidatePermissions(next, before) {
        const previousRows = Array.from(objects(n(before)), row => ({ Node: row, Permission: this.ReadPermission(row) }));
        this.ValidatePermissionKeys(previousRows.map(row => row.Permission));
        const old = this.Primitives.ToDictionary(previousRows, row => this.PermissionKey(row.Permission)), oldIds = new Set(previousRows.filter(row => row.Permission.ID > 0n).map(row => row.Permission.ID));
        const rows = Array.from(objects(n(next)), row => ({ Node: row, Permission: this.ReadPermission(row) }));
        if (rows.length !== next.count)
            invalid('Permission rows must be objects.');
        this.ValidatePermissionKeys(rows.map(row => row.Permission));
        for (const { Node: row, Permission: identity } of rows) {
            const prior = old.TryGetValue(this.PermissionKey(identity)).value, original = prior?.Node ?? null;
            if (NativeJsonDomNode.deepEquals(row, original))
                continue;
            this.ValidateWritablePermission(identity);
            if ((original === null || n(prior).Permission.ID === 0n) && oldIds.has(identity.ID))
                invalid('A new Portal permission ID conflicts with an existing record.');
            if (original === null) {
                if (identity.Perm <= 0 || n(identity.AdditionalProperties).size !== 0)
                    invalid('Invalid first permission grant.');
                continue;
            }
            for (const key of unionKeys(row, original))
                if (key !== 'Ext' && key !== 'Perm') {
                    if (key === 'ID' && n(prior).Permission.ID === 0n)
                        continue;
                    this.Unchanged(row.get(key), original.get(key), 'Permission identity and metadata');
                }
            if (!NativeJsonDomNode.deepEquals(row.get('Ext'), original.get('Ext'))) {
                const ext = this.PermissionExtension(row.get('Ext')), previous = this.PermissionExtension(original.get('Ext'));
                for (const key of unionKeys(ext, previous))
                    if (key !== 'views')
                        this.Unchanged(ext.get(key), previous.get(key), 'Permission Ext metadata');
                const patch = this.object(), entries = this.array(), entry = this.object(), extension = this.object();
                entry.set('ID', str(this.Primitives.FormatInt64Invariant(identity.ID)));
                extension.set('views', ext.get('views')?.deepClone() ?? null);
                entry.set('Ext', extension);
                entries.add(entry);
                patch.set('permissions', entries);
                if (!compileNativeJsonSchemaRaw(new NativeServicePortalPermissionsSectionSchema(this.HashContext).GetSchema(false)).evaluateHierarchyText(this.Primitives.SerializeDefaultNodeToElement(patch).getRawText()).valid)
                    invalid('Ext.views must contain unique list view IDs; default is unsupported.');
            }
        }
    }
    PermissionExtension(value) {
        if (value === null)
            return this.object();
        if (value instanceof NativeJsonDomObject)
            return value.deepClone().asObject();
        if (value instanceof NativeJsonDomValue) {
            const read = value.tryGetValue(nativeJsonDomTypes.string);
            if (read.success) {
                const text = read.value;
                if (text === null || text.length === 0)
                    return this.object();
                const parsed = NativeJsonDomNode.parse(text, undefined, {}, this.HashContext);
                return parsed instanceof NativeJsonDomObject ? parsed : invalid('Permission Ext must contain a JSON object.');
            }
        }
        return invalid('Permission Ext must be an object or JSON object string.');
    }
    Unchanged(next, before, name) { if (!NativeJsonDomNode.deepEquals(next, before))
        invalid(name + ' cannot change.'); }
    PermissionKey(row) { return n(row).ItemType === 1 && row.PermType === 3 ? listGroupKey(row.ItemID, row.PermObjID) : this.Primitives.FormatInt64Invariant(row.ID); }
    ValidatePermissionKeys(rows) {
        const ids = new Set(), targets = new Set();
        for (const value of source(rows)) {
            const row = n(value);
            if (row.ID < 0n || row.ID > 0n && ids.has(row.ID))
                invalid('Portal permission query contains invalid or duplicate native IDs.');
            if (row.ID > 0n)
                ids.add(row.ID);
            const key = this.PermissionKey(row);
            if (targets.has(key))
                invalid('Portal permission query contains a duplicate list/group target.');
            targets.add(key);
        }
    }
    ValidateWritablePermission(row) {
        if (n(row).ID <= 0n || row.ItemType !== 1 || row.PermType !== 3 || row.Perm < 0)
            invalid('Portal list permissions require positive ID, ItemID and PermObjID, ItemType=1, PermType=3 and nonnegative Perm.');
        const listId = this.Primitives.TryParseInt64InvariantNone(row.ItemID);
        if (!listId.Success || listId.Value <= 0n)
            invalid('Portal list permissions require positive ID, ItemID and PermObjID, ItemType=1, PermType=3 and nonnegative Perm.');
        const groupId = this.Primitives.TryParseInt64InvariantNone(row.PermObjID);
        if (!groupId.Success || groupId.Value <= 0n)
            invalid('Portal list permissions require positive ID, ItemID and PermObjID, ItemType=1, PermType=3 and nonnegative Perm.');
    }
    ReadPermission(row) { return this.Primitives.DeserializeNode(row, this.Primitives.Types.Permission); }
}
