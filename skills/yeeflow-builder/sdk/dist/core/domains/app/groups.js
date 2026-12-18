import { deepFreeze } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { compileNativeJsonSchema } from '../../json-schema.js';
export class AppGroupInputError extends Error {
    path;
    constructor(path, message) {
        super(message);
        this.path = path;
    }
}
export const PORTAL_ALL_USERS_GROUP = deepFreeze({ ID: '999999', Code: 'portal_all_users', Name: 'All Users' });
export const isDefaultPortalGroup = (id) => id === '0' || id === PORTAL_ALL_USERS_GROUP.ID;
export const normalizeDefaultPortalGroupId = (id) => id === '0' ? PORTAL_ALL_USERS_GROUP.ID : id;
const positiveId = (value) => /^[1-9][0-9]*$/.test(value) && BigInt(value) <= 9223372036854775807n && String(BigInt(value)) === value;
const blank = (value) => value == null || isBuilderWhitespace(value);
const same = (a, b) => {
    if (a === b)
        return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
        return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key)
        && same(a[key], b[key]));
};
/** Complete AppSharedSettingsBatch.Groups stage; IDs and GUIDs come from trusted invocation services. */
export function buildCompleteAppGroups(existing, changes, allocator) {
    if (!changes.length)
        throw new AppGroupInputError('$.data.groups', 'The batch must contain at least one record.');
    if (changes.length > 200)
        throw new AppGroupInputError('$.data.groups', 'A batch may contain at most 200 records.');
    const allocated = new Set(existing.map(record => record.ID)), supplied = new Set(), records = structuredClone([...existing]), bindings = [];
    for (const [index, change] of changes.entries()) {
        const path = `$.data.groups[${index}]`;
        let id;
        if (change.id != null) {
            id = change.id;
            if (!positiveId(id))
                throw new AppGroupInputError(path + '.id', 'Use an existing positive record ID without leading zeros.');
            if (supplied.has(id))
                throw new AppGroupInputError(path + '.id', 'The same ID appears more than once in this batch.');
            supplied.add(id);
        }
        else {
            id = allocator.nextId();
            if (!positiveId(id) || allocated.has(id) || supplied.has(id))
                throw new Error('The ID generator returned an invalid or duplicate settings record ID.');
            allocated.add(id);
            supplied.add(id);
        }
        const matching = existing.filter(record => record.ID === id);
        if (matching.length > 1)
            throw new Error('Sequence contains more than one matching element');
        const old = matching[0];
        if (change.id != null && !old)
            throw new AppGroupInputError(path + '.id', 'The existing record is unavailable at this location; records cannot move between categories.');
        if ((change.id == null || change.name != null) && blank(change.name))
            throw new AppGroupInputError(path + '.name', 'A nonempty name is required.');
        if ((change.description?.length ?? 0) > 200)
            throw new AppGroupInputError(path + '.description', 'Description must not exceed 200 characters.');
        if (change.name == null && change.description == null)
            throw new AppGroupInputError(path, 'Supply at least one changed field or child record.');
        let code = old?.Code ?? null;
        if (!old) {
            code = allocator.nextGuid();
            if (code.length !== 36 || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(code))
                throw new Error('The GUID allocator must return a valid D-format GUID.');
        }
        const updated = { ID: id, Name: change.name ?? old.Name };
        if (code != null)
            updated.Code = code;
        const description = change.description ?? old?.Description;
        if (description != null)
            updated.Description = description;
        if (!old)
            records.push(updated);
        else
            records[existing.indexOf(old)] = updated;
        bindings.push({ InputPath: path, Id: id, Created: change.id == null, ...(change.ref == null ? {} : { Ref: change.ref }), Name: updated.Name });
    }
    const refs = bindings.flatMap(binding => binding.Ref == null ? [] : [binding.Ref]);
    if (new Set(refs).size !== refs.length)
        throw new AppGroupInputError('$.data.groups', 'Group resource refs must be unique.');
    return deepFreeze({ Records: records, Bindings: bindings });
}
/** Full fixed native group Schema and cross-record identity checks precede submission. */
export function validateCompleteAppGroupRecords(records, resources) {
    const schema = JSON.parse(requireFixedResource(resources, 'schemas/app/user-groups/schema.json', 'Schema').content);
    const result = compileNativeJsonSchema(schema).evaluateList({ Groups: records });
    if (!result.valid) {
        const issues = [...new Set(result.diagnostics.flatMap(detail => Object.values(detail.errors).map(message => `${detail.path}: ${message}`)))].slice(0, 8);
        throw new Error('Application data Schema: ' + issues.join('; '));
    }
    if (records.some(record => !positiveId(record.ID)) || new Set(records.map(record => record.ID)).size !== records.length)
        throw new Error('Resource IDs are duplicated or outside the supported range.');
}
/** Receipt/readback comparison ignores record order, while retaining every native property and nested array order. */
export function completeAppGroupsEquivalent(current, prepared) {
    const sort = (records) => [...records].sort((a, b) => a.ID < b.ID ? -1 : a.ID > b.ID ? 1 : 0);
    return same(sort(current), sort(prepared));
}
/** Draft application matches ServicePortalGroupsContract.Apply; live removal checks remain a separate required save phase. */
export function applyCompletePortalGroupChanges(existing, changes, allocator) {
    const targets = new Set();
    for (const change of changes)
        if (change.ID != null) {
            if (change.ID === PORTAL_ALL_USERS_GROUP.ID)
                throw new Error('The virtual All Users group cannot be changed or deleted.');
            if (targets.has(change.ID))
                throw new Error('Duplicate Portal group target.');
            targets.add(change.ID);
            if (!existing.some(group => BigInt(group.ID) > 0 && group.ID === change.ID))
                throw new Error('The group ID must identify an existing group in this Portal.');
        }
    const records = structuredClone([...existing]), byId = new Map(records.map(group => [group.ID, group]));
    if (byId.size !== records.length)
        throw new Error('An item with the same key has already been added.');
    const upserts = [];
    for (const change of changes.filter(change => !change.delete)) {
        const old = change.ID != null ? byId.get(change.ID) : undefined;
        const name = change.Name === old?.Name ? null : change.Name, description = change.Description === old?.Description ? null : change.Description;
        if (!old || name != null || description != null)
            upserts.push({ id: change.ID ?? null, name: name ?? null, description: description ?? null });
    }
    if (upserts.length) {
        const before = records.map(({ ID, Code, Name, Description }) => ({ ID, Code, Name, Description: Description ?? null }));
        for (const record of buildCompleteAppGroups(before, upserts, allocator).Records) {
            const old = byId.get(record.ID);
            if (old) {
                old.Name = record.Name;
                if (record.Description == null)
                    delete old.Description;
                else
                    old.Description = record.Description;
            }
            else
                records.push({ ID: record.ID, Code: record.Code ?? '', Name: record.Name, ...(record.Description == null ? {} : { Description: record.Description }) });
        }
    }
    const deletes = new Set(changes.filter(change => change.delete).map(change => {
        if (change.ID == null)
            throw new Error('A Portal group deletion must specify its existing ID.');
        return byId.get(change.ID).ID;
    }));
    const retained = records.filter(group => !deletes.has(group.ID));
    for (const group of retained)
        if (group.Description == null)
            delete group.Description;
    return deepFreeze(retained);
}
export function validateCompletePortalGroupRemoval(id, defaultGroupId, permissions) {
    if (id === PORTAL_ALL_USERS_GROUP.ID)
        throw new Error('The virtual All Users group cannot be deleted.');
    if (id === defaultGroupId)
        throw new Error('Change the default Portal group before deleting it.');
    if (permissions.some(row => row.PermType === 3 && row.PermObjID === id))
        throw new Error("Remove the group's Portal permission records before deleting it.");
}
const sortedPortalGroups = (groups) => structuredClone(groups.filter(group => group.ID !== PORTAL_ALL_USERS_GROUP.ID))
    .sort((a, b) => BigInt(a.ID) < BigInt(b.ID) ? -1 : BigInt(a.ID) > BigInt(b.ID) ? 1 : 0);
/** Original changed-only ServicePortalUpdateValidator.Groups, including historical metadata and baseline removal checks. */
export function validateCompletePortalGroupUpdate(desired, baseline, baselineDefaultGroupId, baselinePermissions) {
    if (same(desired, baseline))
        return;
    const previous = new Map(baseline.map(group => [group.ID, group])), ids = new Set();
    if (previous.size !== baseline.length)
        throw new Error('An item with the same key has already been added.');
    const text = (value, path, nonempty = false) => {
        if (typeof value !== 'string' || nonempty && blank(value))
            throw new Error(path + ' must be a ' + (nonempty ? 'non-empty ' : '') + 'string.');
    };
    for (const group of desired) {
        if (ids.has(group.ID))
            throw new Error('Duplicate portal group ID.');
        ids.add(group.ID);
        const old = previous.get(group.ID);
        if (group.ID === PORTAL_ALL_USERS_GROUP.ID && (old == null || !same(group, old)))
            throw new Error('Virtual All Users group cannot be changed.');
        for (const [key, value] of Object.entries(group)) {
            if (old != null && (value === old[key] || value != null && old[key] != null && same(value, old[key])))
                continue;
            if (key === 'Name')
                text(value, 'Groups.Name', true);
            else if (key === 'Description') {
                if (value != null)
                    text(value, 'Groups.Description');
                if (typeof value === 'string' && value.length > 200)
                    throw new Error('Groups.Description exceeds 200 characters.');
            }
            else if (old != null)
                throw new Error('Existing group identities and metadata cannot change.');
        }
        if (old == null) {
            text(group.Name, 'Groups.Name', true);
            if (!positiveId(group.ID))
                throw new Error('New group IDs must be positive.');
            text(group.Code, 'Groups.Code', true);
            if (desired.filter(item => item.Code != null && ordinalIgnoreCaseKey(item.Code) === ordinalIgnoreCaseKey(group.Code)).length > 1)
                throw new Error('New group Codes must be unique.');
        }
    }
    for (const removed of baseline.filter(group => !ids.has(group.ID)))
        validateCompletePortalGroupRemoval(removed.ID, baselineDefaultGroupId, baselinePermissions);
}
/** Exact ServicePortalObjectExecution group write preparation; the common runtime owns claims, writes and recovery. */
export function prepareCompletePortalGroupWrite(desired, baseline, retainedRequests, context) {
    validateCompletePortalGroupUpdate(desired, baseline, context.baselineDefaultGroupId, context.baselinePermissions);
    const records = sortedPortalGroups(desired), before = sortedPortalGroups(baseline), previous = new Map(before.map(group => [group.ID, group]));
    if (previous.size !== before.length)
        throw new Error('An item with the same key has already been added.');
    const upserts = records.filter(group => !previous.has(group.ID) || !same(group, previous.get(group.ID)));
    const currentIds = new Set(records.map(group => group.ID)), deletes = before.filter(group => !currentIds.has(group.ID)).map(group => group.ID);
    if (deletes.length) {
        const requested = retainedRequests == null ? null : new Set(retainedRequests.filter(change => change.delete).map(change => change.ID));
        if (requested == null || requested.size !== deletes.length || deletes.some(id => !requested.has(id)))
            throw new Error('Portal group removals must match the retained delete requests.');
    }
    return deepFreeze({ Records: records, Baseline: before, Upserts: upserts, Deletes: deletes });
}
export function completePortalGroupsReadbackEquivalent(current, expected) {
    return same(sortedPortalGroups(current), sortedPortalGroups(expected));
}
