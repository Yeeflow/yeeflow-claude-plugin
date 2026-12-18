import { routeForms, routeMenus } from './portal-resource-routing.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { assertJson, canonicalJson, exact, int64, object, requireValue } from '../contracts/values.js';
import { NativeServicePortalResourceConstants, nativeJsonNodeDeepEquals } from '../core/index.js';
const { CustomPages, PortalSource } = NativeServicePortalResourceConstants;
export function portalResourceTarget(patch) {
    if (patch.section !== 'Resources')
        return;
    if (patch.type === 'listforms')
        return { id: int64(patch.listId, 'Resources.listId'), type: 1 };
    if (patch.category !== PortalSource.Category || patch.type !== PortalSource.Type)
        return;
    for (const [key, type] of [['addListId', 1], ['addDocumentLibraryId', 16], ['addDashboardId', 103]]) {
        if (!Object.hasOwn(patch.changes, key))
            continue;
        const changes = exact(patch.changes, [key], [], 'Resources');
        return { id: int64(changes[key], 'Resources.' + key), type };
    }
}
const isPortalSource = (row) => row.Category === PortalSource.Category && row.Type === PortalSource.Type;
function readPortalSelection(value, resourceId) {
    const matching = rows('Resources', value).filter(isPortalSource);
    requireValue(matching.length <= 1, 'PortalSectionIdentityUnconfirmed', 'Resources');
    const row = matching[0];
    requireValue(!row || row.Content !== null, 'PortalResourceContentUnconfirmed', 'Resources');
    const content = new NativeJsonElement(row?.Content ?? '{}');
    requireValue(content.valueKind === 'Object', 'PortalResourceContentUnconfirmed', 'Resources');
    const fields = [...content.enumerateObject()];
    requireValue(new Set(fields.map(field => field.name)).size === fields.length, 'PortalResourceContentAmbiguous', 'Resources');
    const items = (key) => {
        const value = content.tryGetProperty(key);
        if (!value || value.valueKind === 'Null')
            return [];
        requireValue(value.valueKind === 'Array', 'IncompletePortalSection', 'Resources/' + key);
        return [...value.enumerateArray()];
    };
    const lists = items('lists'), dashboards = items('dashboards');
    const ids = [...lists, ...dashboards].map(item => {
        requireValue(item.valueKind === 'Object', 'PortalResourceContentUnconfirmed', 'Resources');
        const id = item.tryGetProperty('id');
        requireValue(id?.valueKind === 'String', 'PortalResourceContentUnconfirmed', 'Resources/id');
        return id.getString();
    });
    requireValue(new Set(ids).size === ids.length, 'PortalResourceContentAmbiguous', 'Resources/id');
    return { row, fields, lists, dashboards, contains: ids.includes(resourceId) };
}
function prepareSelection(approvedValue, latestValue, { id, type }, title) {
    const approved = readPortalSelection(approvedValue, id);
    const latest = readPortalSelection(latestValue, id);
    requireValue(approved.contains === latest.contains, 'PortalSectionBaselineConflict', 'Resources');
    requireValue(!latest.contains, 'PortalSectionNoChange', 'Resources');
    const key = type === 103 ? 'dashboards' : 'lists';
    const other = type === 103 ? 'lists' : 'dashboards';
    const entries = latest.fields.filter(field => field.name !== key)
        .map(field => field.getRawName() + ':' + field.value.getRawText());
    if (!latest.fields.some(field => field.name === other))
        entries.push(JSON.stringify(other) + ':[]');
    const items = latest[key].map(item => item.getRawText());
    items.push(JSON.stringify({ id, type, title, isHidden: false }));
    entries.push(JSON.stringify(key) + ':[' + items.join(',') + ']');
    return { ...(latest.row ?? { ...PortalSource, Title: 'portal source', Ext: null, Version: 0 }),
        Content: '{' + entries.join(',') + '}' };
}
function isLoginPageConfig(resource) {
    return resource.Category === CustomPages.Category && resource.Type === CustomPages.Config;
}
export const portalListOperationBits = 249;
const nullableText = (value) => value === null || typeof value === 'string';
const int32 = (value) => typeof value === 'number' && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
const nonblank = (value) => typeof value === 'string' && value.trim().length > 0;
const validMask = (value) => int32(value) && value >= 0;
const same = (left, right) => {
    assertJson(left);
    assertJson(right);
    return canonicalJson(left) === canonicalJson(right);
};
const decoders = {
    Groups(value) {
        const { ID, Code, Name, Description } = exact(value, ['ID', 'Code', 'Name', 'Description'], [], 'Groups');
        requireValue(nullableText(Code) && nullableText(Name) && nullableText(Description), 'InvalidPortalSectionRow', 'Groups');
        return { ID: int64(ID, 'Groups.ID'), Code, Name, Description };
    },
    Resources(value) {
        const { Category, Type, Title, Content, Ext, Version } = exact(value, ['Category', 'Type', 'Title', 'Content', 'Ext', 'Version'], [], 'Resources');
        requireValue(nullableText(Category) && nullableText(Type) && nullableText(Title) && nullableText(Content) && nullableText(Ext)
            && int32(Version), 'InvalidPortalSectionRow', 'Resources');
        return { Category, Type, Title, Content, Ext, Version };
    },
    Permissions(value) {
        const { ID, ItemType, ItemID, PermType, PermObjID, Perm, Ext } = exact(value, ['ID', 'ItemType', 'ItemID', 'PermType', 'PermObjID', 'Perm', 'Ext'], [], 'Permissions');
        requireValue(int32(ItemType) && nullableText(ItemID) && int32(PermType) && nullableText(PermObjID) && int32(Perm) && nullableText(Ext), 'InvalidPortalSectionRow', 'Permissions');
        return { ID: int64(ID, 'Permissions.ID'), ItemType, ItemID, PermType, PermObjID, Perm, Ext };
    },
    LoginAuths(value) {
        const { ID, Type, Name, DisplayName, Description, Status, IsVisible, SortOrder, Config } = exact(value, ['ID', 'Type', 'Name', 'DisplayName', 'Description', 'Status', 'IsVisible', 'SortOrder', 'Config'], [], 'LoginAuths');
        requireValue(Config === null, 'PortalLoginConfigNotRedacted', 'LoginAuths.Config');
        requireValue(nonblank(Type) && nullableText(Name) && nullableText(DisplayName) && nullableText(Description)
            && int32(Status) && typeof IsVisible === 'boolean' && int32(SortOrder), 'InvalidPortalSectionRow', 'LoginAuths');
        return { ID: int64(ID, 'LoginAuths.ID'), Type, Name, DisplayName, Description, Status, IsVisible, SortOrder };
    },
};
function rows(section, value) {
    requireValue(Array.isArray(value), 'IncompletePortalSection', section);
    return value.map(decoders[section]);
}
function uniqueRow(values, match, section) {
    const selected = values.filter(match);
    requireValue(selected.length === 1, 'PortalSectionIdentityUnconfirmed', section);
    return selected[0];
}
function merge(approved, latest, changes, section) {
    const keys = Object.keys(changes);
    requireValue(keys.length > 0 && keys.every(key => same(approved[key], latest[key]) || same(latest[key], changes[key])), 'PortalSectionBaselineConflict', section);
    const next = { ...latest, ...changes };
    requireValue(!same(latest, next), 'PortalSectionNoChange', section);
    return next;
}
function loginPageConfigProperties(content) {
    requireValue(content !== null, 'PortalResourceContentUnconfirmed', 'Resources.custompage.Config');
    const config = new NativeJsonElement(content);
    requireValue(config.valueKind === 'Object', 'PortalResourceContentUnconfirmed', 'Resources.custompage.Config');
    const properties = [...config.enumerateObject()];
    requireValue(new Set(properties.map(property => property.name)).size === properties.length, 'PortalResourceContentAmbiguous', 'Resources.custompage.Config');
    return properties;
}
function prepareWelcomeText(approvedValue, latestValue, changes) {
    const { WelcomeText } = exact(changes, ['WelcomeText'], [], 'Resources.custompage.Config');
    requireValue(typeof WelcomeText === 'string', 'InvalidPortalWelcomeText', 'Resources.custompage.Config.WelcomeText');
    const approved = rows('Resources', approvedValue).filter(isLoginPageConfig);
    const latest = rows('Resources', latestValue).filter(isLoginPageConfig);
    requireValue(approved.length <= 1 && latest.length <= 1, 'PortalSectionIdentityUnconfirmed', 'Resources.custompage.Config');
    requireValue(approved.length === latest.length, 'PortalSectionBaselineConflict', 'Resources.custompage.Config');
    const original = approved[0];
    const current = latest[0];
    const fields = current ? loginPageConfigProperties(current.Content) : [];
    const welcomeText = (properties) => properties.find(property => property.name === 'WelcomeText')?.value.getString();
    const currentText = welcomeText(fields);
    requireValue(currentText !== WelcomeText, 'PortalSectionNoChange', 'Resources.custompage.Config.WelcomeText');
    requireValue(!original || welcomeText(loginPageConfigProperties(original.Content)) === currentText, 'PortalSectionBaselineConflict', 'Resources.custompage.Config.WelcomeText');
    // Keep untouched JSON values verbatim, including numeric tokens beyond JavaScript precision.
    const entries = fields.filter(property => property.name !== 'WelcomeText')
        .map(property => property.getRawName() + ':' + property.value.getRawText());
    entries.push('"WelcomeText":' + JSON.stringify(WelcomeText));
    return { ...(current ?? { Category: CustomPages.Category, Type: CustomPages.Config, Title: CustomPages.Config, Ext: null, Version: 0 }),
        Content: '{' + entries.join(',') + '}' };
}
function isCustomGroup(group) {
    return group.ID !== '999999' && group.Code?.trim().toLowerCase() !== 'portal_all_users' && group.Name?.trim().toLowerCase() !== 'all users';
}
export function validateDefaultGroup(value, id) {
    const group = uniqueRow(rows('Groups', value), row => row.ID === int64(id, 'DefaultGroupId'), 'Groups');
    requireValue(isCustomGroup(group), 'PortalVirtualGroupReadOnly', 'Groups');
}
function sameResourceGroup(row, itemType, itemId, groupId) {
    return row.ItemType === itemType && row.PermType === 3 && row.ItemID === itemId && row.PermObjID === groupId;
}
export function portalMenuWarnings(content, groups, permissions) {
    const visible = new Map();
    function visit(entries) {
        for (const item of entries) {
            if (item.isHidden)
                continue;
            if (item.type === 'classes')
                visit(item.childs);
            else if (typeof item.type === 'number')
                visible.set(String(item.id), item.type === 103 ? 2 : 1);
        }
    }
    visit(JSON.parse(content).menus);
    const grants = rows('Permissions', permissions);
    return rows('Groups', groups).filter(isCustomGroup).filter(group => !grants.some(grant => grant.ItemID && visible.get(grant.ItemID) === grant.ItemType && grant.PermType === 3
        && (grant.PermObjID === group.ID || grant.PermObjID === '999999') && (grant.Perm & 1) !== 0))
        .map(group => ({ code: 'PortalGroupNoVisibleGrantedItem', groupId: group.ID }));
}
const grantTypes = {
    CreateListGroupGrant: 1, UpdateListGroupGrant: 1, RevokeListGroupGrant: 1,
    CreateDocumentLibraryGroupGrant: 16, UpdateDocumentLibraryGroupGrant: 16, RevokeDocumentLibraryGroupGrant: 16,
    CreateDashboardGroupGrant: 103, UpdateDashboardGroupGrant: 103, RevokeDashboardGroupGrant: 103,
};
export function validateNativePortalGrantMutation(grant) {
    requireValue(typeof grant?.operation === 'string' && Object.hasOwn(grantTypes, grant.operation), 'AppPortalDirectGrantOperationUnavailable', 'operation');
    const type = grantTypes[grant.operation], dashboard = type === 103;
    const action = grant.operation.startsWith('Create') ? 'create' : grant.operation.startsWith('Update') ? 'update' : 'revoke';
    const key = dashboard ? 'dashboardId' : 'listId';
    const record = exact(grant, ['operation', 'portalId', 'grantId', key, 'groupId'], action === 'revoke' ? [] : dashboard ? ['operationBits'] : ['operationBits', 'allowedViewIds'], 'grant');
    const id = int64(record[key], key);
    int64(grant.grantId, 'grantId');
    int64(grant.groupId, 'groupId');
    requireValue(Number.isInteger(grant.portalId) && grant.portalId > 0 && grant.portalId <= 2147483647, 'InvalidPortalId', 'portalId');
    const operationBits = 'operationBits' in grant ? grant.operationBits : undefined;
    const allowedViewIds = 'allowedViewIds' in grant ? grant.allowedViewIds : undefined;
    if (action === 'create' || operationBits !== undefined)
        requireValue(validMask(operationBits) && (operationBits & 1) === 1
            && (dashboard ? operationBits === 1 : (operationBits & ~portalListOperationBits) === 0), 'InvalidAppPortalGrantOperationBits', 'operationBits');
    requireValue(action === 'revoke' || operationBits !== undefined || allowedViewIds !== undefined, 'PortalGrantChangeRequired', 'grant');
    if (allowedViewIds !== undefined) {
        requireValue(Array.isArray(allowedViewIds) && new Set(allowedViewIds).size === allowedViewIds.length, 'InvalidPortalViewIds', 'allowedViewIds');
        for (const id of allowedViewIds)
            int64(id, 'allowedViewIds');
    }
    return { id, type, action, operationBits, allowedViewIds };
}
// Preserve the raw values of unrelated extension properties, including large numeric IDs.
function permissionExtension(current, ids, index) {
    if (ids === undefined)
        return current;
    if (ids.length) {
        const items = object(index, 'ObjectIndex').Items;
        requireValue(Array.isArray(items), 'PortalViewIndexRequired', 'ObjectIndex.Items');
        const views = new Map();
        for (const item of items) {
            if (item?.Kind === 'View')
                views.set(item.ObjectID, (views.get(item.ObjectID) ?? 0) + 1);
        }
        requireValue(ids.every(id => views.get(id) === 1), 'PortalViewNotInList', 'allowedViewIds');
    }
    const extension = new NativeJsonElement(current || '{}');
    requireValue(extension.valueKind === 'Object', 'InvalidPortalPermissionExtension', 'Ext');
    const fields = [...extension.enumerateObject()];
    requireValue(new Set(fields.map(field => field.name)).size === fields.length, 'InvalidPortalPermissionExtension', 'Ext');
    const views = new NativeJsonElement(JSON.stringify(ids));
    const previous = extension.tryGetProperty('views');
    if (previous && nativeJsonNodeDeepEquals(previous, views))
        return current;
    const retained = fields.filter(field => field.name !== 'views').map(field => field.getRawName() + ':' + field.value.getRawText());
    retained.push('"views":' + views.getRawText());
    return '{' + retained.join(',') + '}';
}
export function prepareNativePortalGrantArguments(applicationId, grant, sources) {
    const { id, type, action, operationBits, allowedViewIds } = validateNativePortalGrantMutation(grant);
    const { portalId, grantId, groupId } = grant;
    const group = uniqueRow(rows('Groups', sources.groups), row => row.ID === groupId, 'Groups');
    requireValue(isCustomGroup(group), 'PortalVirtualGroupReadOnly', 'Groups');
    const { lists, dashboards } = readPortalSelection(sources.resources, id);
    const selected = (type === 103 ? dashboards : lists).find(item => item.getProperty('id').getString() === id);
    const nativeType = selected?.tryGetProperty('type')?.getRawText();
    requireValue(nativeType === String(type) || nativeType === JSON.stringify(String(type)), type === 103 ? 'AppPortalDashboardNotAssociated' : 'AppPortalListNotAssociated', type === 103 ? 'Resources/dashboards' : 'Resources/lists');
    const itemType = type === 103 ? 2 : 1;
    const associated = (row) => row.ID === grantId || sameResourceGroup(row, itemType, id, groupId);
    const approved = rows('Permissions', sources.approved).filter(associated);
    const latest = rows('Permissions', sources.latest).filter(associated);
    const target = { applicationId, portalId, section: 'Permissions' };
    if (action === 'create') {
        requireValue(approved.length === 0 && latest.length === 0, 'AppPortalGrantAlreadyExists', 'Permissions');
        return { ...target, input: { Permissions: { Upserts: [{ ID: grantId, ItemType: itemType, ItemID: id,
                            PermType: 3, PermObjID: groupId, Perm: operationBits,
                            Ext: permissionExtension('', allowedViewIds, sources.objectIndex) }] } } };
    }
    requireValue(approved.length === 1 && latest.length === 1 && latest[0].ID === grantId && sameResourceGroup(latest[0], itemType, id, groupId)
        && same(approved[0], latest[0]), 'PortalPermissionScopeChanged', 'Permissions');
    if (action === 'update') {
        const current = latest[0];
        const Perm = operationBits ?? current.Perm;
        const Ext = permissionExtension(current.Ext, allowedViewIds, sources.objectIndex);
        requireValue(current.Perm !== Perm || current.Ext !== Ext, 'PortalSectionNoChange', 'Permissions');
        return { ...target, input: { Permissions: { Upserts: [{ ...current, Perm, Ext }] } } };
    }
    return { ...target, input: { Permissions: { Deletes: [grantId] } } };
}
export function preparePortalSectionArguments(applicationId, portalId, patch, approvedValue, latestValue, metadata) {
    const { section, changes } = patch;
    assertJson(patch);
    const target = { applicationId, portalId };
    const scopedRows = (name, match) => [
        uniqueRow(rows(name, approvedValue), match, name), uniqueRow(rows(name, latestValue), match, name),
    ];
    switch (section) {
        case 'Groups': {
            exact(patch, ['section', 'id', 'changes'], [], section);
            exact(changes, [], ['Name', 'Description'], section);
            requireValue((!Object.hasOwn(changes, 'Name') || nonblank(changes.Name) && changes.Name.trim().toLowerCase() !== 'all users')
                && (changes.Description === undefined || changes.Description === null
                    || typeof changes.Description === 'string' && changes.Description.length <= 200), 'InvalidPortalGroupChange', section);
            const id = int64(patch.id);
            const [approved, latest] = scopedRows(section, row => row.ID === id);
            requireValue(isCustomGroup(approved) && isCustomGroup(latest), 'PortalVirtualGroupReadOnly', section);
            requireValue(approved.Code === latest.Code, 'PortalSectionIdentityChanged', section);
            return { ...target, section, input: { Groups: { Upserts: [merge(approved, latest, changes, section)] } } };
        }
        case 'Resources': {
            if (patch.type === 'listforms') {
                exact(patch, ['section', 'type', 'listId', 'changes'], [], section);
                exact(patch.changes, ['forms'], [], section);
                const { lists } = readPortalSelection(latestValue, patch.listId);
                requireValue(metadata && lists.some(item => item.getProperty('id').getString() === patch.listId
                    && item.tryGetProperty('type')?.getRawText() === '1'), 'AppPortalListNotAssociated', section);
                const row = routeForms(rows(section, approvedValue), rows(section, latestValue), patch.listId, patch.changes.forms, metadata);
                return { ...target, section, input: { Resources: [row] } };
            }
            exact(patch, ['section', 'category', 'type', 'changes'], [], section);
            if (patch.category === 'portal' && patch.type === 'menus' && 'menus' in patch.changes) {
                exact(patch.changes, ['menus'], [], section);
                const { row, lists, dashboards } = readPortalSelection(latestValue, '');
                requireValue(row, 'PortalResourceContentUnconfirmed', section);
                const menu = routeMenus(rows(section, approvedValue), rows(section, latestValue), [...lists, ...dashboards], patch.changes.menus);
                return { ...target, section, input: { Resources: [menu] } };
            }
            if (patch.category === CustomPages.Category && patch.type === CustomPages.Config) {
                return { ...target, section, input: { Resources: [prepareWelcomeText(approvedValue, latestValue, changes)] } };
            }
            const selection = portalResourceTarget(patch);
            if (selection) {
                requireValue(metadata && nullableText(metadata.Title), 'PortalListMetadataRequired', 'Resources');
                return { ...target, section, input: { Resources: [prepareSelection(approvedValue, latestValue, selection, metadata.Title)] } };
            }
            const { Title } = exact(changes, ['Title'], [], section);
            requireValue(patch.category === 'portal' && ['resource', 'menus'].includes(patch.type) && nullableText(Title), 'InvalidPortalResourceChange', section);
            const [approved, latest] = scopedRows(section, row => row.Category === patch.category && row.Type === patch.type);
            requireValue(latest.Content !== null && new NativeJsonElement(latest.Content).valueKind === 'Object', 'PortalResourceContentUnconfirmed', section);
            return { ...target, section, input: { Resources: [merge(approved, latest, { Title }, section)] } };
        }
        case 'Permissions': {
            exact(patch, ['section', 'id', 'listId', 'groupId', 'changes'], [], section);
            exact(changes, ['Perm'], [], section);
            const id = int64(patch.id), listId = int64(patch.listId), groupId = int64(patch.groupId);
            const [approved, latest] = scopedRows(section, row => row.ID === id);
            requireValue(latest.ItemType === 1 && latest.PermType === 3 && latest.ItemID === listId && latest.PermObjID === groupId
                && same(approved, latest), 'PortalPermissionScopeChanged', section);
            requireValue(validMask(latest.Perm) && validMask(changes.Perm) && changes.Perm > 0 && (changes.Perm & ~latest.Perm) === 0, 'PortalPermissionReductionOnly', section);
            return { ...target, section, input: { Permissions: { Upserts: [merge(approved, latest, changes, section)] } } };
        }
        case 'LoginAuths': {
            exact(patch, ['section', 'id', 'type', 'changes'], [], section);
            exact(changes, [], ['DisplayName', 'Description', 'IsVisible', 'SortOrder'], section);
            requireValue((!Object.hasOwn(changes, 'DisplayName') || nullableText(changes.DisplayName))
                && (!Object.hasOwn(changes, 'Description') || nullableText(changes.Description))
                && (!Object.hasOwn(changes, 'IsVisible') || typeof changes.IsVisible === 'boolean')
                && (!Object.hasOwn(changes, 'SortOrder') || int32(changes.SortOrder)), 'InvalidPortalLoginMethodChange', section);
            const id = int64(patch.id);
            const [approved, latest] = scopedRows(section, row => row.ID === id);
            requireValue(approved.Type === patch.type && latest.Type === patch.type && approved.Name === latest.Name, 'PortalSectionIdentityChanged', section);
            return { ...target, section, input: { LoginAuths: { Upserts: [merge(approved, latest, changes, section)] } } };
        }
        default: throw new Error('UnsupportedPortalSection');
    }
}
export function comparePortalSectionRows(request, value) {
    const match = (section, expected, identity) => {
        const observed = rows(section, value).filter(identity);
        return observed.length === 1 && same(observed[0], expected);
    };
    switch (request.section) {
        case 'Groups': {
            const expected = request.input.Groups.Upserts[0];
            return match(request.section, expected, row => row.ID === expected.ID);
        }
        case 'Resources': {
            const expected = request.input.Resources[0];
            if (isLoginPageConfig(expected)) {
                const observed = rows(request.section, value).filter(isLoginPageConfig);
                if (observed.length !== 1 || observed[0].Content === null)
                    return false;
                const properties = loginPageConfigProperties(observed[0].Content);
                const actual = properties.find(property => property.name === 'WelcomeText')?.value;
                const intended = loginPageConfigProperties(expected.Content).find(property => property.name === 'WelcomeText')?.value;
                return actual?.valueKind === 'String' && actual.getString() === intended?.getString();
            }
            if ((isPortalSource(expected) || expected.Type === 'menus' || expected.Type === 'listforms') && expected.Content !== null) {
                const [observed, ...duplicates] = rows(request.section, value).filter(row => row.Category === expected.Category && row.Type === expected.Type);
                return !!observed && duplicates.length === 0 && observed.Content !== null
                    && observed.Title === expected.Title && observed.Ext === expected.Ext
                    && nativeJsonNodeDeepEquals(new NativeJsonElement(observed.Content), new NativeJsonElement(expected.Content));
            }
            return match(request.section, expected, row => row.Category === expected.Category && row.Type === expected.Type);
        }
        case 'Permissions': {
            const change = request.input.Permissions;
            if ('Deletes' in change) {
                const [id] = change.Deletes;
                requireValue(change.Deletes.length === 1, 'InvalidPortalPermissionDelete', 'Permissions');
                int64(id, 'Permissions.Deletes');
                return rows('Permissions', value).every(row => row.ID !== id);
            }
            const expected = change.Upserts[0];
            const observed = rows(request.section, value).filter(row => row.ID === expected.ID || (expected.PermType === 3
                && sameResourceGroup(row, expected.ItemType, expected.ItemID, expected.PermObjID)));
            if (observed.length !== 1)
                return false;
            const actual = observed[0];
            if (!same({ ...actual, Ext: expected.Ext }, expected))
                return false;
            return actual.Ext === expected.Ext || !!actual.Ext && !!expected.Ext
                && nativeJsonNodeDeepEquals(new NativeJsonElement(actual.Ext), new NativeJsonElement(expected.Ext));
        }
        case 'LoginAuths': {
            const expected = request.input.LoginAuths.Upserts[0];
            return match(request.section, expected, row => row.ID === expected.ID);
        }
    }
}
