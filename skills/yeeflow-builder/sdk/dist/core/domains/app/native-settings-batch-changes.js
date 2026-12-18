import { NativeJsonElement } from '../../../contracts/native-json-element.js';
/** All eight complete original AppSettingsBatchChanges.cs records. */
export class NativeAppUserGroupsChanges {
    Groups;
    constructor(Groups = null) {
        this.Groups = Groups;
    }
}
export class NativeAppGroupChange {
    Ref;
    Id;
    Name;
    Description;
    constructor(Ref = null, Id = null, Name = null, Description = null) {
        this.Ref = Ref;
        this.Id = Id;
        this.Name = Name;
        this.Description = Description;
    }
}
export class NativeAppMetadataChanges {
    Categories;
    constructor(Categories = null) {
        this.Categories = Categories;
    }
}
export class NativeAppMetadataCategoryChange {
    Id;
    Name;
    Description;
    Code;
    Enabled;
    Items;
    constructor(values = {}) {
        this.Id = values.Id ?? null;
        this.Name = values.Name ?? null;
        this.Description = values.Description ?? null;
        this.Code = values.Code ?? null;
        this.Enabled = values.Enabled ?? null;
        this.Items = values.Items ?? null;
    }
}
export class NativeAppMetadataItemChange {
    Order;
    Id;
    Name;
    Description;
    Code;
    Enabled;
    Ext;
    Children;
    constructor(values = {}) {
        this.Order = values.Order ?? null;
        this.Id = values.Id ?? null;
        this.Name = values.Name ?? null;
        this.Description = values.Description ?? null;
        this.Code = values.Code ?? null;
        this.Enabled = values.Enabled ?? null;
        this.Ext = values.Ext ?? null;
        this.Children = values.Children ?? null;
    }
}
export class NativeAppTagsChanges {
    Categories;
    constructor(Categories = null) {
        this.Categories = Categories;
    }
}
export class NativeAppTagCategoryChange {
    Id;
    Name;
    Description;
    Enabled;
    Extension;
    Tags;
    constructor(values = {}) {
        this.Id = values.Id ?? null;
        this.Name = values.Name ?? null;
        this.Description = values.Description ?? null;
        this.Enabled = values.Enabled ?? null;
        this.Extension = values.Extension ?? new NativeJsonElement();
        this.Tags = values.Tags ?? null;
    }
}
export class NativeAppTagChange {
    Id;
    Name;
    constructor(Id = null, Name = null) {
        this.Id = Id;
        this.Name = Name;
    }
}
const text = { kind: 'string' }, boolean = { kind: 'boolean', nullable: true };
const member = (name, jsonName, type = text) => ({ name, jsonName, type });
const record = (name, members) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.' + name, disallow: true, members });
const extension = { name: 'Extension', jsonName: 'extension', type: { kind: 'json-element' }, ignore: 'default' };
const metadataExt = { ...member('Ext', 'ext'), ignore: 'default' };
export const nativeAppGroupChangeJsonType = record('AppGroupChange', [member('Ref', 'ref'), member('Id', 'id'), member('Name', 'name'), member('Description', 'description')]);
export const nativeAppUserGroupsChangesJsonType = record('AppUserGroupsChanges', [{ ...member('Groups', 'groups', { kind: 'array', element: nativeAppGroupChangeJsonType }), required: true }]);
export const nativeAppMetadataItemChangeJsonType = record('AppMetadataItemChange', []);
// The sole recursive descriptor is initialized once; no truncated recursive shape is substituted.
nativeAppMetadataItemChangeJsonType.members = [member('Order', 'order', { kind: 'int32', nullable: true }), member('Id', 'id'), member('Name', 'name'), member('Description', 'description'),
    member('Code', 'code'), member('Enabled', 'enabled', boolean), metadataExt, member('Children', 'children', { kind: 'array', element: nativeAppMetadataItemChangeJsonType })];
export const nativeAppMetadataCategoryChangeJsonType = record('AppMetadataCategoryChange', [member('Id', 'id'), member('Name', 'name'), member('Description', 'description'), member('Code', 'code'), member('Enabled', 'enabled', boolean),
    member('Items', 'items', { kind: 'array', element: nativeAppMetadataItemChangeJsonType })]);
export const nativeAppMetadataChangesJsonType = record('AppMetadataChanges', [{ ...member('Categories', 'categories', { kind: 'array', element: nativeAppMetadataCategoryChangeJsonType }), required: true }]);
export const nativeAppTagChangeJsonType = record('AppTagChange', [member('Id', 'id'), member('Name', 'name')]);
export const nativeAppTagCategoryChangeJsonType = record('AppTagCategoryChange', [member('Id', 'id'), member('Name', 'name'), member('Description', 'description'), member('Enabled', 'enabled', boolean), extension,
    member('Tags', 'tags', { kind: 'array', element: nativeAppTagChangeJsonType })]);
export const nativeAppTagsChangesJsonType = record('AppTagsChanges', [{ ...member('Categories', 'categories', { kind: 'array', element: nativeAppTagCategoryChangeJsonType }), required: true }]);
