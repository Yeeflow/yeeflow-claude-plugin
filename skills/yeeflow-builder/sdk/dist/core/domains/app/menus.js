import { canonicalJson, object, requireValue, sha256, text } from '../../../contracts/values.js';
const key = (node) => text(object(node, 'menu').ListID ?? object(node, 'menu').ID, 'menu/identity');
const flatten = (nodes) => nodes.flatMap(node => [node,
    ...flatten(Array.isArray(object(node, 'menu').list) ? object(node, 'menu').list : [])]);
const resource = (node) => typeof object(node, 'menu').Type === 'number';
const movable = (node) => resource(node) || object(node, 'menu').Type === 'process';
const processRoutes = {
    '/p/todo': ['Process_Waiting_Task', '待办任务'], '/p/claim': ['Process_Receive_Task', '待领取任务'],
    '/p/completed': ['Process_Finish_Task', '已完成任务'], '/p/requests': ['Process_My_Request', '我的申请'],
};
/** Align validation history by stable identity after a move/reorder; never change the wire definition. */
export function appMenuValidationBaseline(prior, updated) {
    const originals = flatten(prior);
    const align = (nodes) => nodes.map(node => {
        const matches = originals.filter(old => key(old) === key(node));
        const old = matches.find(value => canonicalJson(value) === canonicalJson(node)) ?? matches[0];
        if (old === undefined && !Array.isArray(object(node, 'menu').list))
            return null;
        // A newly created group may contain saved resources with historical extension fields.
        const baseline = (old === undefined ? {} : structuredClone(object(old, 'menu')));
        if (Array.isArray(object(node, 'menu').list))
            baseline.list = align(object(node, 'menu').list);
        return baseline;
    });
    return align(updated);
}
/** Move a resource by its identity; preserve omitted siblings and extensions. */
export function mergeAppMenus(prior, patches, identity, references, reorder = false, removeEmptyGroupIds = [], removeItemIds = []) {
    const originals = flatten(prior), requested = flatten(patches), requestedIds = new Set(requested.map(key));
    requireValue(requestedIds.size === requested.length, 'DuplicateAppMenu', 'sort');
    // The saved menu is authoritative even when its target no longer exists.
    const removals = new Set([...removeItemIds, ...removeEmptyGroupIds]);
    requireValue(removals.size === removeItemIds.length + removeEmptyGroupIds.length, 'DuplicateAppMenuRemoval', 'Menus');
    for (const id of removals) {
        requireValue(text(id, 'menu/removal').trim().length > 0 && !requestedIds.has(id), 'AppMenuRemovalConflict', id);
        const matches = originals.filter(node => key(node) === id);
        requireValue(matches.length === 1, 'AppMenuRemovalNotUnique', id);
        const saved = object(matches[0], 'menu');
        requireValue((saved.AppID === undefined || saved.AppID === identity.appId || saved.AppID === String(identity.appId))
            && (saved.ListSetID === undefined || saved.ListSetID === identity.listSetId), 'WrongAppMenuOwner', id);
        if (removeItemIds.includes(id)) {
            requireValue((saved.Type === 'link' ? saved.ID === id : movable(matches[0]) && saved.ListID === id)
                && (saved.list == null || Array.isArray(saved.list) && saved.list.length === 0), 'AppMenuLeafRequired', id);
        }
        else
            requireValue(saved.Type === 'classes', 'AppMenuGroupMissing', id);
    }
    const oldResources = originals.filter(movable), resources = new Map(oldResources.map(node => [key(node), node]));
    const duplicates = new Set(oldResources.filter(node => oldResources.filter(other => key(other) === key(node)).length > 1).map(key));
    requireValue(![...duplicates].some(id => requestedIds.has(id)), 'AmbiguousAppMenuResource', 'sort');
    const moved = new Set(requested.filter(node => movable(node) || resources.has(key(node))).map(key));
    function validate(node, old, id) {
        requireValue(old === undefined || object(old, 'menu').Type === node.Type, 'AppMenuTypeChanged', 'Type');
        if (typeof node.Type === 'number') {
            const matches = references.filter(r => r.componentId === id && r.applicationId === identity.applicationId
                && r.appId === identity.appId && r.type === node.Type);
            requireValue(matches.length === 1 && matches[0].proof === 'McpComponentOwnerRead', 'UnconfirmedAppMenuResource', 'ListID');
            sha256(matches[0].readHash);
            // Saved workflow menus can carry the numeric owner as a decimal string.
            // Only the exact retained owner qualifies. Keep its wire type even when the patch repeats the numeric ID.
            const savedOwner = old === undefined ? undefined : object(old, 'menu').AppID;
            const legacyOwner = savedOwner === String(identity.appId);
            requireValue(node.ListSetID === identity.listSetId && node.Title === matches[0].title
                && (node.AppID === identity.appId || (legacyOwner && node.AppID === savedOwner)), 'WrongAppMenuOwner', 'menu');
            if (legacyOwner)
                node.AppID = savedOwner;
        }
        else if (node.Type === 'classes') {
            requireValue(typeof node.ID === 'string' && node.ListSetID === identity.listSetId && node.AppID === identity.appId && Array.isArray(node.list), 'WrongAppMenuOwner', 'menu');
        }
        else if (node.Type === 'link') {
            requireValue(typeof node.ID === 'string' && (old !== undefined || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(node.ID)), 'AppLinkMenuIdentity', 'ID');
        }
        else if (node.Type === 'process') {
            const route = Object.hasOwn(processRoutes, id) ? processRoutes[id] : undefined;
            requireValue(route && node.ListID === id && node.Path === id && node.Key === route[0] && (node.Title === route[1]
                || (old !== undefined && node.Title === object(old, 'menu').Title)), 'AppProcessMenuRoute', 'menu');
            requireValue(node.ListSetID === identity.listSetId && node.AppID === identity.appId, 'WrongAppMenuOwner', 'menu');
        }
        else
            requireValue(old !== undefined && canonicalJson(old) === canonicalJson(node), 'AppMenuTypeNotMigrated', 'Type');
    }
    function level(existing, changes) {
        let visibilityChanged = false;
        const updates = changes.map(raw => {
            const id = key(raw), patch = object(raw, 'menu');
            const old = existing.find(node => key(node) === id) ?? resources.get(id);
            // Native menu properties are flat except the separately merged child collection.
            const ref = old === undefined && patch.ListID === id && patch.Type !== 'process'
                ? references.find(r => r.componentId === id && r.applicationId === identity.applicationId && r.appId === identity.appId)
                : undefined;
            const route = old === undefined && patch.Type === 'process' && Object.hasOwn(processRoutes, id)
                ? processRoutes[id] : undefined;
            const defaults = route ? { Path: id, Key: route[0], Title: route[1],
                AppID: identity.appId, ListSetID: identity.listSetId } : ref ? { Type: ref.type, Title: ref.title, DisplayName: ref.title,
                AppID: identity.appId, ListSetID: identity.listSetId } : {};
            const next = { ...(old === undefined ? defaults : structuredClone(object(old, 'menu'))), ...structuredClone(patch) };
            if (Object.hasOwn(patch, 'IsHidden') && patch.IsHidden !== (old === undefined ? undefined : object(old, 'menu').IsHidden))
                visibilityChanged = true;
            if (patch.Icon === null)
                delete next.Icon;
            else if (Object.hasOwn(patch, 'Icon'))
                next.Icon = text(typeof patch.Icon === 'string' ? patch.Icon.trim() : patch.Icon, 'menu/Icon');
            if (Array.isArray(next.list))
                next.list = level(old && Array.isArray(object(old, 'menu').list) ? object(old, 'menu').list : [], Object.hasOwn(patch, 'list') ? patch.list : []);
            validate(next, old, id);
            return next;
        });
        const selected = new Set(changes.map(key)), anchors = new Set(existing.map(key).filter(id => selected.has(id)));
        const result = [], queue = [...updates];
        if (!reorder) {
            for (const node of existing) {
                const updated = updates.find(update => key(update) === key(node));
                if (updated) {
                    result.push(updated);
                    queue.splice(queue.indexOf(updated), 1);
                }
                else if (!movable(node) || !moved.has(key(node)))
                    result.push(retain(node));
            }
        }
        else {
            let remaining = anchors.size;
            for (const node of existing) {
                if (anchors.has(key(node))) {
                    let next;
                    do {
                        next = queue.shift();
                        result.push(next);
                    } while (!anchors.has(key(next)));
                    if (--remaining === 0)
                        result.push(...queue.splice(0));
                }
                else if (!movable(node) || !moved.has(key(node)))
                    result.push(retain(node));
            }
        }
        result.push(...queue);
        if (!reorder && !visibilityChanged)
            return result;
        return result.sort((a, b) => Number(object(a, 'menu').IsHidden === true) - Number(object(b, 'menu').IsHidden === true));
    }
    function retain(raw) {
        const node = structuredClone(object(raw, 'menu'));
        if (Array.isArray(node.list))
            node.list = level(node.list, []);
        return node;
    }
    const appendEmptyGroups = !reorder && removeEmptyGroupIds.length === 0 && patches.length > 0
        && patches.every(raw => {
            const node = object(raw, 'menu');
            return node.Type === 'classes' && Array.isArray(node.list) && node.list.length === 0;
        })
        && originals.every(node => !requestedIds.has(key(node)));
    const result = appendEmptyGroups ? [...structuredClone(prior), ...level([], patches)] : level(prior, patches);
    // Items precede groups so an explicitly selected parent can become empty in this edit.
    function remove(nodes, id) {
        const index = nodes.findIndex(node => key(node) === id);
        if (index < 0)
            return nodes.some(node => {
                const children = object(node, 'menu').list;
                return Array.isArray(children) && remove(children, id);
            });
        const node = object(nodes[index], 'menu');
        if (node.Type === 'classes')
            requireValue(Array.isArray(node.list) && node.list.length === 0, 'AppMenuGroupNotEmpty', id);
        nodes.splice(index, 1);
        return true;
    }
    for (const id of removals)
        requireValue(remove(result, id), 'AppMenuRemovalConflict', id);
    const ids = new Set();
    for (const node of flatten(result)) {
        const id = key(node);
        requireValue(!removals.has(id), 'AppMenuRemovalConflict', id);
        requireValue(!ids.has(id) || resource(node) && duplicates.has(id), 'DuplicateAppMenu', id);
        ids.add(id);
    }
    return result;
}
