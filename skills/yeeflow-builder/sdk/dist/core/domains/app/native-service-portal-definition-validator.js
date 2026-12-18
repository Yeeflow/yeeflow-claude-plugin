import { parseNativeGuidExact } from '../../../contracts/native-guid.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { nativeListObject as n, nativeListEnumerable as source, filterNativeListSequence as where, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { validateAllNativeDataListForms } from '../list/native-form-definition-validator.js';
import { validateNativeServicePortalGroupRemoval } from '../design-plan/native-service-portal-sections.js';
import { NativeServicePortalResourceConstants as R } from './native-service-portal-resource-constants.js';
import { NativeServicePortalGroupConstants } from './native-service-portal-object-support.js';
import { nativeServicePortalUpdateChanges } from './native-service-portal-update-changes.js';
/** Complete original ServicePortalDefinitionValidator; update validation uses its sole full Source class below. */
export class NativeServicePortalDefinitionValidator {
    static ValidateCreate(value, bindings) {
        this.Validate(value, bindings);
        if (n(n(value).PortalUser).List === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'A new Service Portal requires a complete PortalUser list package.');
    }
    static ValidateUpdate(value, baseline, bindings, snapshot = null) {
        new NativeServicePortalUpdateValidator(bindings).Validate(value, baseline, snapshot);
    }
    static Validate(value, bindings, requireUserForms = true) {
        if (value == null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'value')", null, 'value');
        const portal = value.Portal ?? invalid('/Portal: is required.'), p = bindings.Primitives;
        if (portal.ID !== null) {
            const parsed = p.TryParseInt64InvariantNone(portal.ID);
            this.Require(parsed.Success && parsed.Value > 0n, '/Portal/ID', 'must be a positive decimal ID.');
        }
        this.Require(portal.Type === 1 || portal.Type === 2, '/Portal/Type', 'must be 1 or 2.');
        this.Require(portal.Name !== null && !isBuilderWhitespace(portal.Name), '/Portal/Name', 'is required.');
        this.Require(portal.IconUrl !== null && portal.LogoUrl !== null && portal.Domain !== null, '/Portal', 'IconUrl, LogoUrl and Domain must be strings.');
        const description = n(portal.AdditionalProperties).get('Description');
        if (description !== undefined)
            this.Require(description.valueKind === 'String', '/Portal/Description', 'must be a string.');
        this.Require(portal.Settings.valueKind === 'Object', '/Portal/Settings', 'must be an object.');
        this.Require(portal.Status === 0 || portal.Status === 1, '/Portal/Status', 'must be 0 or 1.');
        this.Require(portal.DefaultGroupId >= 0n, '/Portal/DefaultGroupId', 'must be non-negative.');
        if (portal.Groups === null)
            invalid('/Portal/Groups: must be an array.');
        const groupIds = new Set(), groupCodes = p.CreateOrdinalIgnoreCaseStringSet();
        for (const group of portal.Groups) {
            if (group === null)
                invalid('/Portal/Groups: must contain group objects.');
            this.Require(group.ID >= 0n, '/Portal/Groups/ID', 'must be non-negative.');
            this.Require(group.Name !== null && group.Code !== null, '/Portal/Groups', 'Name and Code must be strings.');
            const unique = !groupIds.has(group.ID);
            groupIds.add(group.ID);
            this.Require(unique, '/Portal/Groups/ID', 'must be unique.');
            this.Require(groupCodes.Add(group.Code), '/Portal/Groups/Code', 'must be unique.');
        }
        if (portal.Resources === null)
            invalid('/Portal/Resources: must be an array.');
        for (const resource of portal.Resources) {
            if (resource === null)
                invalid('/Portal/Resources: must contain resource objects.');
            this.Require(resource.Category !== null && resource.Category.length > 0 && resource.Type !== null && resource.Type.length > 0, '/Portal/Resources', 'Category and Type are required.');
            this.Require(resource.Content.valueKind === 'Object', '/Portal/Resources/Content', 'must be an object.');
            if (resource.Category !== R.PortalSource.Category)
                continue;
            if (resource.Type === R.PortalSource.Type) {
                this.ValidateResources(resource.Content, 'lists', p);
                this.ValidateResources(resource.Content, 'dashboards', p);
            }
            else if (resource.Type === R.Menus.Type) {
                const menus = resource.Content.tryGetProperty('menus');
                this.Require(menus !== undefined, '/Portal/Resources/Content/menus', 'is required.');
                this.ValidateMenus(menus, p);
            }
        }
        this.Require(portal.Perms !== null && portal.Perms.every(item => item !== null), '/Portal/Perms', 'must be an array of permission objects.');
        if (portal.LoginAuths === null)
            invalid('/Portal/LoginAuths: must be an array.');
        for (const login of portal.LoginAuths) {
            if (login === null)
                invalid('/Portal/LoginAuths: must contain login objects.');
            this.Require(login.ID >= 0n, '/Portal/LoginAuths/ID', 'must be non-negative.');
            this.Require(p.IsExternalUserTypeDefined(login.Type), '/Portal/LoginAuths/Type', 'is unsupported.');
            this.Require(login.Name !== null && login.DisplayName !== null && login.Description !== null, '/Portal/LoginAuths', 'Name, DisplayName and Description must be strings.');
            let configValid = login.Config === null;
            if (!configValid) {
                const kind = n(login.Config).valueKind;
                configValid = kind === 'Object' || kind === 'Null';
            }
            this.Require(configValid, '/Portal/LoginAuths/Config', 'must be an object or null.');
        }
        const users = value.PortalUser ?? invalid('/PortalUser: is required.');
        this.Require(users.Fields !== null && users.Fields.every(item => item !== null), '/PortalUser/Fields', 'must be an array of field objects.');
        this.Require(users.Layouts !== null && users.Layouts.every(item => item !== null), '/PortalUser/Layouts', 'must be an array of layout objects.');
        this.Require(users.Forms !== null && users.Forms.every(item => item !== null), '/PortalUser/Forms', 'must be an array of form objects.');
        bindings.UserContract.Validate(users, portal.ID, requireUserForms);
    }
    static ValidateMenus(menus, primitives) {
        const identities = new Set(), resources = new Map();
        const visit = (items, path) => {
            this.Require(items.valueKind === 'Array', path, 'must be an array.');
            let index = 0;
            for (const item of items.enumerateArray()) {
                const itemPath = path + '/' + index;
                index = (index + 1) | 0;
                this.Require(item.valueKind === 'Object', itemPath, 'must be a menu object.');
                const id = this.RequiredString(item, 'id', itemPath);
                const type = item.tryGetProperty('type');
                this.Require(type !== undefined, itemPath + '/type', 'is required.');
                for (const property of ['title', 'displayname', 'icon']) {
                    const optional = item.tryGetProperty(property);
                    if (optional !== undefined)
                        this.Require(optional.valueKind === 'String' || optional.valueKind === 'Null', itemPath + '/' + property, 'must be a string or null.');
                }
                const hidden = item.tryGetProperty('isHidden');
                if (hidden !== undefined)
                    this.Require(hidden.valueKind === 'True' || hidden.valueKind === 'False', itemPath + '/isHidden', 'must be a boolean.');
                if (type.valueKind === 'Number') {
                    const parsed = primitives.TryGetInt32(type);
                    this.Require(parsed.Success && [1, 16, 103].includes(parsed.Value), itemPath + '/type', 'is unsupported.');
                    this.Require(item.tryGetProperty('isHidden') !== undefined, itemPath + '/isHidden', 'is required.');
                    const values = resources.get(id), unique = values === undefined || !values.has(parsed.Value);
                    if (values === undefined)
                        resources.set(id, new Set([parsed.Value]));
                    else
                        values.add(parsed.Value);
                    this.Require(unique, itemPath, 'references a resource more than once.');
                    continue;
                }
                const kind = type.valueKind === 'String' ? type.getString() : null;
                this.Require(kind === 'link' || kind === 'classes', itemPath + '/type', 'must be 1, 16, 103, link or classes.');
                const guid = parseNativeGuidExact(id, 'D');
                this.Require(guid !== null, itemPath + '/id', 'must be a GUID.');
                const unique = !identities.has(guid);
                identities.add(guid);
                this.Require(unique, itemPath + '/id', 'duplicates another link or group ID.');
                if (type.getString() === 'link') {
                    this.RequiredString(item, 'displayname', itemPath);
                    this.RequiredString(item, 'url', itemPath);
                }
                else {
                    this.RequiredString(item, 'title', itemPath);
                    const children = item.tryGetProperty('childs');
                    this.Require(children !== undefined, itemPath + '/childs', 'is required.');
                    visit(children, itemPath + '/childs');
                }
            }
        };
        visit(menus, '/Portal/Resources/Content/menus');
    }
    static RequiredString(item, property, path) {
        const value = item.tryGetProperty(property);
        this.Require(value !== undefined && value.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? ''), path + '/' + property, 'must be a non-empty string.');
        return value.getString();
    }
    static ValidateResources(content, collection, primitives) {
        const path = '/Portal/Resources/Content/' + collection, items = content.tryGetProperty(collection);
        this.Require(items !== undefined && items.valueKind === 'Array', path, 'must be an array.');
        for (const item of items.enumerateArray()) {
            this.Require(item.valueKind === 'Object', path, 'must contain resource objects.');
            const id = item.tryGetProperty('id');
            let validId = false;
            if (id !== undefined && id.valueKind === 'String') {
                const text = id.getString();
                validId = text !== null && text.length > 0;
            }
            this.Require(validId, path + '/id', 'must be a non-empty string.');
            const title = item.tryGetProperty('title');
            if (title !== undefined)
                this.Require(title.valueKind === 'String' || title.valueKind === 'Null', path + '/title', 'must be a string or null.');
            const hidden = item.tryGetProperty('isHidden');
            this.Require(hidden !== undefined && (hidden.valueKind === 'True' || hidden.valueKind === 'False'), path + '/isHidden', 'must be a boolean.');
            const type = item.tryGetProperty('type');
            let valid = false;
            if (type !== undefined && type.valueKind === 'Number') {
                const read = primitives.TryGetInt32(type);
                valid = read.Success && (collection === 'lists' ? read.Value === 1 || read.Value === 16 : collection === 'dashboards' ? read.Value === 103 : read.Value === 1 || read.Value === 16 || read.Value === 103);
            }
            this.Require(valid, path + '/type', 'is unsupported for this collection.');
        }
    }
    static Require(valid, path, message) {
        if (!valid)
            throw new NativeChildRuntimeError('InvalidDataException', `${path}: ${message}`);
    }
}
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function* objects(values) { for (const value of source(values))
    if (value instanceof NativeJsonDomObject)
        yield value; }
function* keysUnion(next, before) {
    const seen = new Set();
    for (const [key] of next) {
        seen.add(key);
        yield key;
    }
    if (before !== null)
        for (const [key] of before)
            if (!seen.has(key)) {
                seen.add(key);
                yield key;
            }
}
/** Entire original ServicePortalUpdateValidator.cs; unchanged legacy values retain the exact early exits. */
export class NativeServicePortalUpdateValidator {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Array() { return new NativeJsonDomArray(undefined, undefined, this.Bindings.ListAccess.HashContext); }
    Validate(value, baseline, snapshot) {
        const next = this.Node(value), before = this.Node(baseline);
        for (const [key, item] of next)
            if (key !== 'Portal' && key !== 'PortalUser')
                this.Unchanged(item, before.get(key), key);
        const portal = n(next.get('Portal')).asObject(), old = n(before.get('Portal')).asObject();
        for (const key of keysUnion(portal, old)) {
            const item = portal.get(key);
            if (this.Equal(item, old.get(key)))
                continue;
            switch (key) {
                case 'Name':
                case 'Domain':
                    this.Text(item, '/Portal/' + key, true);
                    break;
                case 'IconUrl':
                case 'LogoUrl':
                    this.Text(item, '/Portal/' + key);
                    break;
                case 'Type':
                    this.Number(item, '/Portal/Type', [1, 2]);
                    break;
                case 'Status':
                    this.Number(item, '/Portal/Status', [0, 1]);
                    break;
                case 'DefaultGroupId': {
                    const groupId = n(n(value).Portal).DefaultGroupId;
                    if (groupId !== NativeServicePortalGroupConstants.AllUsersId && (groupId <= 0n || !any(n(n(baseline).Portal).Groups, group => n(group).ID === groupId)))
                        invalid('/Portal/DefaultGroupId must reference an existing group in this Portal or All Users (999999).');
                    break;
                }
                case 'Settings': {
                    if (!(item instanceof NativeJsonDomObject))
                        invalid('/Portal/Settings must be an object.');
                    const settings = item.asObject(), prior = old.get(key), previous = prior instanceof NativeJsonDomObject ? prior : null;
                    for (const name of keysUnion(settings, previous))
                        if (name !== 'appearance' && name !== 'navigator-menu' && name !== 'customcss')
                            this.Unchanged(settings.get(name), previous?.get(name) ?? null, 'Settings.' + name);
                    if (!this.Equal(settings.get('customcss'), previous?.get('customcss') ?? null))
                        this.Text(settings.get('customcss'), 'Settings.customcss');
                    if (snapshot !== null)
                        this.Bindings.Settings.Validate(snapshot, settings, previous);
                    break;
                }
                case 'Groups': {
                    if (!(item instanceof NativeJsonDomArray) || !(old.get(key) instanceof NativeJsonDomArray))
                        invalid('Portal.Groups must be an array.');
                    this.Groups(item.asArray(), n(old.get(key)).asArray(), n(baseline.Portal));
                    break;
                }
                case 'Perms': {
                    if (!(item instanceof NativeJsonDomArray) || !(old.get(key) instanceof NativeJsonDomArray))
                        invalid('Portal.Perms must be an array.');
                    this.Bindings.ListAccess.ValidatePermissions(item.asArray(), n(old.get(key)).asArray());
                    break;
                }
                case 'Resources': {
                    if (!(item instanceof NativeJsonDomArray) || !(old.get(key) instanceof NativeJsonDomArray))
                        invalid('Portal.Resources must be an array.');
                    this.Resources(item.asArray(), n(old.get(key)).asArray());
                    break;
                }
                default: invalid('/Portal/' + key + ' cannot be changed by this Agent.');
            }
        }
        if (!this.Equal(next.get('PortalUser'), before.get('PortalUser')))
            this.Users(n(next.get('PortalUser')).asObject(), n(before.get('PortalUser')).asObject());
    }
    Groups(next, before, baseline) {
        const old = this.Index(before, 'ID'), ids = new Set();
        for (const node of next) {
            const group = n(node).asObject(), id = n(group.get('ID')).toString();
            if (ids.has(id))
                invalid('Duplicate portal group ID.');
            ids.add(id);
            const original = old.TryGetValue(id).value;
            if (id === this.Bindings.Primitives.FormatInt64Invariant(NativeServicePortalGroupConstants.AllUsersId))
                this.Unchanged(group, original, 'Virtual All Users group');
            for (const [key, item] of group) {
                if (original !== null && this.Equal(item, original.get(key)))
                    continue;
                if (key === 'Name')
                    this.Text(item, 'Groups.Name', true);
                else if (key === 'Description') {
                    if (item !== null)
                        this.Text(item, 'Groups.Description');
                    if (item !== null && n(item.getValue(nativeJsonDomTypes.string)).length > 200)
                        invalid('Groups.Description exceeds 200 characters.');
                }
                else if (original !== null)
                    invalid('Existing group identities and metadata cannot change.');
            }
            if (original === null) {
                this.Text(group.get('Name'), 'Groups.Name', true);
                const number = this.Bindings.Primitives.TryParseInt64CurrentCulture(id);
                if (!number.Success || number.Value <= 0n)
                    invalid('New group IDs must be positive.');
                this.Text(group.get('Code'), 'Groups.Code', true);
                if (this.Bindings.Primitives.Count(objects(next), candidate => this.Bindings.Primitives.StringEqualsOrdinalIgnoreCase(candidate.get('Code')?.toString() ?? null, group.get('Code')?.toString() ?? null)) > 1)
                    invalid('New group Codes must be unique.');
            }
        }
        for (const removed of where(n(baseline).Groups, group => !ids.has(this.Bindings.Primitives.FormatInt64Invariant(n(group).ID))))
            validateNativeServicePortalGroupRemoval(n(removed).ID, baseline.DefaultGroupId, baseline.Perms, this.Bindings.Primitives);
    }
    Resources(next, before) {
        for (const original of where(objects(before), row => !this.Editable(row)))
            if (!any(next, item => this.Equal(item, original)))
                invalid('Custompage and other existing resources must be preserved.');
        for (const node of objects(next)) {
            const matching = Array.from(where(objects(before), row => this.Equal(row.get('Category'), node.get('Category')) && this.Equal(row.get('Type'), node.get('Type'))));
            if (matching.some(original => this.Equal(node, original)))
                continue;
            if (!this.Editable(node))
                invalid('Only Portal selections, menus and list forms may be changed.');
            if (matching.length > 1)
                invalid('Ambiguous portal resource record.');
            const original = this.Bindings.Primitives.SingleOrDefault(matching);
            if (original !== null)
                for (const key of keysUnion(node, original))
                    if (key !== 'Content' && key !== 'Title' && key !== 'Version' && key !== 'Ext')
                        this.Unchanged(node.get(key), original.get(key), 'Resources.' + key);
            if ((node.get('Type')?.toString() ?? null) === R.ListForms.Type) {
                this.Bindings.ListAccess.ValidateForms(node, original);
                continue;
            }
            const content = n(node.get('Content')).asObject(), prior = original?.get('Content'), previous = prior instanceof NativeJsonDomObject ? prior : null;
            for (const [key, item] of content) {
                if (this.Equal(item, previous?.get(key) ?? null))
                    continue;
                const old = previous?.get(key);
                if (key === 'lists' || key === 'dashboards')
                    this.Items(n(item).asArray(), old instanceof NativeJsonDomArray ? old : this.Array(), key);
                else if (key === 'menus')
                    this.Menus(n(item).asArray(), old instanceof NativeJsonDomArray ? old : this.Array());
                else
                    invalid('Existing resource metadata cannot be changed.');
            }
        }
        const keys = Array.from(objects(next), row => [row.get('Category')?.toString() ?? null, row.get('Type')?.toString() ?? null]);
        const counts = new Map(), groups = [];
        for (const [category, type] of keys) {
            let types = counts.get(category);
            if (types === undefined) {
                types = new Map();
                counts.set(category, types);
            }
            let group = types.get(type);
            if (group === undefined) {
                group = { Category: category, Type: type, Count: 0 };
                types.set(type, group);
                groups.push(group);
            }
            group.Count++;
        }
        for (const { Category: category, Type: type, Count: count } of groups)
            if (count > 1 && count > this.Bindings.Primitives.Count(objects(before), row => {
                const categoryValue = row.get('Category')?.toString() ?? null, typeValue = row.get('Type')?.toString() ?? null;
                return categoryValue === category && typeValue === type;
            }))
                invalid('Duplicate Portal resource record.');
        for (const original of where(objects(before), row => this.Editable(row))) {
            const categoryValue = original.get('Category')?.toString() ?? null, typeValue = original.get('Type')?.toString() ?? null;
            if (!keys.some(([category, type]) => category === categoryValue && type === typeValue))
                invalid('Portal resource records cannot be removed.');
        }
        const selected = this.Selected(next), oldMenus = this.ResourceMenus(before), menus = this.ResourceMenus(next);
        for (const reference of menus)
            if (!oldMenus.has(reference) && !selected.has(reference))
                invalid('Menus must reference selected portal resources.');
    }
    Editable(resource) {
        if ((resource.get('Category')?.toString() ?? null) === R.PortalSource.Category) {
            const type = resource.get('Type')?.toString() ?? null;
            if (type === R.PortalSource.Type || type === R.Menus.Type)
                return true;
        }
        return (resource.get('Type')?.toString() ?? null) === R.ListForms.Type && R.ListForms.IsCategory(resource.get('Category')?.toString() ?? null, this.Bindings.ListAccess.Primitives);
    }
    Items(next, before, collection) {
        const old = this.Index(before, 'id'), ids = new Set();
        for (const node of next) {
            if (!(node instanceof NativeJsonDomObject))
                invalid('Resource selections must contain objects.');
            this.Text(node.get('id'), collection + '.id', true);
            const id = n(node.get('id')).getValue(nativeJsonDomTypes.string);
            if (ids.has(id))
                invalid('Duplicate selected resource.');
            ids.add(id);
            this.Entry(node, old.TryGetValue(id).value, collection === 'lists' ? [1, 16] : [103]);
        }
    }
    Menus(next, before) {
        const old = this.Index(this.Flatten(before), 'id'), ids = new Set(), references = new Set();
        for (const item of this.Flatten(next)) {
            this.Text(item.get('id'), 'menus.id', true);
            const id = n(item.get('id')).getValue(nativeJsonDomTypes.string);
            if (ids.has(id))
                invalid('Duplicate menu ID.');
            ids.add(id);
            const original = old.TryGetValue(id).value;
            this.Entry(item, original, [1, 16, 103]);
            const type = item.get('type')?.toString() ?? '';
            if (type !== 'link' && type !== 'classes') {
                const reference = id + ':' + type;
                if (references.has(reference))
                    invalid('Duplicate resource menu reference.');
                references.add(reference);
                continue;
            }
            if (original !== null && this.Equal(item, original))
                continue;
            if (original === null && parseNativeGuidExact(id, 'D') === null)
                invalid('New link/group IDs must be GUIDs.');
            if (type === 'link') {
                if (original === null || !this.Equal(item.get('displayname'), original.get('displayname')))
                    this.Text(item.get('displayname'), 'menus.displayname', true);
                if (original === null || !this.Equal(item.get('url'), original.get('url')))
                    this.Text(item.get('url'), 'menus.url', true);
            }
            else if (!(item.get('childs') instanceof NativeJsonDomArray))
                invalid('Menu groups require a childs array.');
        }
    }
    Entry(item, before, types) {
        if (before !== null)
            this.Unchanged(item.get('type'), before.get('type'), 'Existing resource/menu type and source');
        else {
            const type = item.get('type');
            if (!(type instanceof NativeJsonDomValue))
                invalid('Unsupported resource/menu type.');
            const text = type.tryGetValue(nativeJsonDomTypes.string);
            if (!text.success || text.value !== 'link' && text.value !== 'classes') {
                const number = type.tryGetValue(nativeJsonDomTypes.int32);
                if (!number.success || !types.includes(number.value))
                    invalid('Unsupported resource/menu type.');
            }
        }
        for (const [key, value] of item) {
            if (before !== null && this.Equal(value, before.get(key)))
                continue;
            if (key === 'url')
                this.Text(value, 'Resource.url', true);
            if ((key === 'title' || key === 'displayname' || key === 'icon') && value !== null)
                this.Text(value, 'Resource.' + key);
            if (key === 'isHidden' && (!(value instanceof NativeJsonDomValue) || !value.tryGetValue(nativeJsonDomTypes.boolean).success))
                invalid('isHidden must be a boolean.');
            if (!['id', 'type', 'title', 'displayname', 'icon', 'url', 'isHidden', 'childs'].includes(key))
                invalid('Resource/menu metadata and data sources cannot be changed.');
        }
        if ((item.get('type')?.toString() ?? null) === 'classes')
            this.Text(item.get('title'), 'Resource.title', true);
    }
    Users(users, before) {
        for (const [key, item] of users) {
            if (this.Equal(item, before.get(key)))
                continue;
            switch (key) {
                case 'Fields': {
                    const old = this.Index(n(before.get(key)).asArray(), 'FieldID'), next = this.Index(n(item).asArray(), 'FieldID');
                    for (const [id, field] of this.Bindings.Primitives.DictionaryEntries(old)) {
                        const nextField = next.TryGetValue(id).value;
                        if ((field.get('IsSystem')?.getValue(nativeJsonDomTypes.boolean) ?? null) === true)
                            this.Unchanged(nextField, field, 'PortalUser system field');
                        else if (nextField !== null)
                            for (const identity of ['FieldName', 'FieldType', 'FieldIndex', 'InternalName', 'Type', 'IsSystem'])
                                this.Unchanged(nextField.get(identity), field.get(identity), 'PortalUser field identity');
                    }
                    if (any(this.Bindings.Primitives.DictionaryEntries(next), ([id, field]) => !old.ContainsKey(id) && (field.get('IsSystem')?.getValue(nativeJsonDomTypes.boolean) ?? null) === true))
                        invalid('PortalUser cannot add system fields.');
                    break;
                }
                case 'Forms':
                    this.Forms(n(item).asArray(), n(before.get(key)).asArray());
                    break;
                case 'List': {
                    const list = n(item).asObject(), old = n(before.get(key)).asObject();
                    for (const [name, value] of list)
                        if (name !== 'LayoutView')
                            this.Unchanged(value, old.get(name), 'PortalUser.List.' + name);
                    const oldBindings = old.get('LayoutView');
                    this.BindingsValue(n(list.get('LayoutView')).asObject(), oldBindings instanceof NativeJsonDomObject ? oldBindings : new NativeJsonDomObject(undefined, undefined, this.Bindings.ListAccess.HashContext), n(users.get('Forms')).asArray());
                    break;
                }
                case 'Layouts': {
                    const old = this.Index(n(before.get(key)).asArray(), 'LayoutID'), views = this.Index(n(item).asArray(), 'LayoutID'), keys = new Set(views.Keys);
                    if (keys.size !== Array.from(old.Keys).length || any(old.Keys, id => !keys.has(id)))
                        invalid('PortalUser views cannot be added or removed.');
                    for (const [id, view] of this.Bindings.Primitives.DictionaryEntries(views)) {
                        const oldView = n(old.Get(id));
                        if (this.Equal(view, oldView))
                            continue;
                        for (const [name, value] of view)
                            if (name !== 'LayoutView')
                                this.Unchanged(value, n(old.Get(id)).get(name), 'PortalUser view metadata');
                        const layout = n(view.get('LayoutView')).asObject(), oldLayout = n(n(old.Get(id)).get('LayoutView')).asObject();
                        for (const [part, descriptors] of layout) {
                            if (this.Equal(descriptors, oldLayout.get(part)))
                                continue;
                            if (part !== 'layout' && part !== 'query')
                                invalid('PortalUser supports layout and query changes only.');
                            const prior = oldLayout.get(part);
                            this.ValidateDescriptors(n(descriptors).asArray(), prior instanceof NativeJsonDomArray ? prior : this.Array(), n(users.get('Fields')).asArray(), part);
                        }
                    }
                    break;
                }
                default: invalid('PortalUser metadata must be preserved.');
            }
        }
        if (this.Equal(users.get('Forms'), before.get('Forms')))
            return;
        const oldKeys = this.Index(n(before.get('Forms')).asArray(), 'LayoutID').Keys, newKeys = new Set(this.Index(n(users.get('Forms')).asArray(), 'LayoutID').Keys), removed = new Set(Array.from(oldKeys).filter(id => !newKeys.has(id)));
        const bindings = users.get('List')?.get('LayoutView');
        if (bindings instanceof NativeJsonDomObject)
            for (const action of ['add', 'edit', 'view'])
                if (removed.has(bindings.get(action)?.toString() ?? ''))
                    invalid('Cannot delete a bound PortalUser form.');
    }
    Forms(next, before) {
        const old = this.Index(before, 'LayoutID'), forms = this.Index(next, 'LayoutID');
        for (const [id, form] of this.Bindings.Primitives.DictionaryEntries(forms)) {
            const lookup = old.TryGetValue(id), original = lookup.value;
            if (!lookup.found) {
                validateAllNativeDataListForms([this.Bindings.Primitives.DeserializeLayoutNode(form)]);
                continue;
            }
            for (const [key, value] of form) {
                if (this.Equal(value, n(original).get(key)))
                    continue;
                if (key === 'Title') {
                    if (value !== null)
                        this.Text(value, 'Form.Title');
                }
                else if (key === 'LayoutView') {
                    if (!(value instanceof NativeJsonDomObject) || !(value.get('children') instanceof NativeJsonDomArray))
                        invalid('Form layout requires a children array.');
                    validateAllNativeDataListForms([this.Bindings.Primitives.DeserializeLayoutNode(form)]);
                }
                else
                    invalid('Existing form type, identity and metadata cannot change.');
            }
        }
    }
    BindingsValue(next, before, forms) {
        const ids = this.Index(forms, 'LayoutID');
        for (const [key, value] of next) {
            if (this.Equal(value, before.get(key)))
                continue;
            if (key === 'add' || key === 'edit' || key === 'view') {
                if (!ids.ContainsKey(value?.toString() ?? ''))
                    invalid('Form bindings must reference an existing form.');
            }
            else if (key === 'opentype' || key === 'modalsize') {
                for (const [action, option] of n(value).asObject()) {
                    const prior = before.get(key);
                    if (this.Equal(option, prior instanceof NativeJsonDomObject ? prior.get(action) : null))
                        continue;
                    if (action !== 'add' && action !== 'edit' && action !== 'view')
                        invalid('Unknown form binding action.');
                    if (key === 'opentype' && !['modal', 'slide', 'new'].includes(option?.toString() ?? ''))
                        invalid('Invalid form opentype.');
                    if (key === 'modalsize')
                        this.Number(option, 'modalsize', [-1, 0, 1, 2, 3]);
                }
            }
            else
                invalid('Unknown form binding property.');
        }
    }
    ValidateDescriptors(next, before, fields, _collection) {
        const old = this.Index(before, 'FieldName'), available = this.Index(fields, 'FieldName'), descriptors = this.Index(next, 'FieldName');
        for (const [name, descriptor] of this.Bindings.Primitives.DictionaryEntries(descriptors)) {
            const original = old.TryGetValue(name).value;
            if (this.Equal(descriptor, original))
                continue;
            const lookup = available.TryGetValue(name);
            if (!lookup.found)
                invalid('Unknown PortalUser field.');
            const field = n(lookup.value);
            for (const [key, value] of descriptor) {
                if (original !== null && this.Equal(value, original.get(key)))
                    continue;
                if (key === 'FieldID' || key === 'ID')
                    this.Unchanged(value, original === null ? field.get('FieldID') : original.get(key), 'View field identity');
                else if (key === 'Type')
                    this.Unchanged(value, original === null ? field.get('Type') : original.get(key), 'View field type');
                else if (key === 'Mobile') {
                    this.Number(value, 'Mobile', [0, 1, 2, 3, 4, 5]);
                    const position = n(value).getValue(nativeJsonDomTypes.int32);
                    if (position > 0 && this.Bindings.Primitives.Count(objects(next), item => {
                        const entry = item.get('Mobile');
                        if (!(entry instanceof NativeJsonDomValue))
                            return false;
                        const read = entry.tryGetValue(nativeJsonDomTypes.int32);
                        return read.success && read.value === position;
                    }) > 1)
                        invalid('Duplicate mobile position.');
                }
                else if (key === 'Show' && (!(value instanceof NativeJsonDomValue) || !value.tryGetValue(nativeJsonDomTypes.boolean).success))
                    invalid('Show must be a boolean.');
                else if (key === 'DisplayName' || key === 'Name')
                    this.Text(value, 'View label', true);
                else if (key === 'Rules')
                    this.Unchanged(value, original === null ? field.get('Rules') : original.get(key), 'Search Rules');
            }
        }
    }
    Selected(records) {
        const values = new Set();
        for (const record of where(objects(records), row => (row.get('Category')?.toString() ?? null) === R.PortalSource.Category && (row.get('Type')?.toString() ?? null) === R.PortalSource.Type))
            for (const key of ['lists', 'dashboards']) {
                const collection = record.get('Content')?.get(key);
                for (const row of objects(collection instanceof NativeJsonDomArray ? collection : this.Array()))
                    values.add((row.get('id')?.toString() ?? '') + ':' + (row.get('type')?.toString() ?? ''));
            }
        return values;
    }
    ResourceMenus(records) {
        const values = new Set();
        for (const record of where(objects(records), row => (row.get('Category')?.toString() ?? null) === R.PortalSource.Category && (row.get('Type')?.toString() ?? null) === R.Menus.Type)) {
            const items = record.get('Content')?.get('menus');
            for (const row of this.Flatten(items instanceof NativeJsonDomArray ? items : this.Array())) {
                const type = row.get('type')?.toString() ?? null;
                if (type !== 'link' && type !== 'classes')
                    values.add((row.get('id')?.toString() ?? '') + ':' + (row.get('type')?.toString() ?? ''));
            }
        }
        return values;
    }
    *Flatten(array) {
        for (const node of n(array)) {
            if (!(node instanceof NativeJsonDomObject))
                invalid('Menus must contain objects.');
            yield node;
            const children = node.get('childs');
            if (children instanceof NativeJsonDomArray)
                yield* this.Flatten(children);
        }
    }
    Index(items, key) {
        const entries = this.Bindings.Primitives.SelectIndexed(objects(items), (item, index) => ({ Item: item,
            Id: item.get(key)?.toString() ?? '\0' + this.Bindings.Primitives.FormatInt32CurrentCulture(index) }));
        return this.Bindings.Primitives.ToDictionaryElementOrdinal(entries, entry => entry.Id, entry => entry.Item);
    }
    static Changes = nativeServicePortalUpdateChanges;
    Node(value) { return n(this.Bindings.Primitives.SerializeObjectToNode(value, resolveNativeJsonSerializerPolicy('context'))).asObject(); }
    Equal(left, right) { return NativeJsonDomNode.deepEquals(left, right); }
    Unchanged(value, baseline, path) { if (!this.Equal(value, baseline))
        invalid(path + ' cannot be changed.'); }
    Text(node, path, nonempty = false) {
        if (!(node instanceof NativeJsonDomValue))
            invalid(path + ' must be a ' + (nonempty ? 'non-empty ' : '') + 'string.');
        const read = node.tryGetValue(nativeJsonDomTypes.string);
        if (!read.success || nonempty && (read.value === null || isBuilderWhitespace(read.value)))
            invalid(path + ' must be a ' + (nonempty ? 'non-empty ' : '') + 'string.');
    }
    Number(node, path, allowed) {
        if (!(node instanceof NativeJsonDomValue))
            invalid(path + ' has an unsupported value.');
        const read = node.tryGetValue(nativeJsonDomTypes.int32);
        if (!read.success || !allowed.includes(read.value))
            invalid(path + ' has an unsupported value.');
    }
}
