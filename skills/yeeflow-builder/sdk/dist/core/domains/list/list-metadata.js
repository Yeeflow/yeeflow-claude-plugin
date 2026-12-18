import { assertJson, canonicalJson, ProtocolError } from '../../../contracts/values.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
const actions = ['add', 'edit', 'view'];
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = (message) => { throw new ProtocolError('InvalidListMetadata', message); };
export function isUnconfiguredListLayout(value) {
    return value === undefined || value === '' || isObject(value) && Object.keys(value).length === 0;
}
export function isSupportedListInfoType(type) {
    return [1, 8, 16, 32, 64, 103, 105].includes(type);
}
/** Hard listInfo contract, including the product's compatibility rule for a missing historical LayoutView. */
export function validateListInfo(value, baseline) {
    if (isBuilderWhitespace(value.ListID ?? ''))
        fail('listInfo.ListID is required.');
    if (isBuilderWhitespace(value.Title ?? ''))
        fail('listInfo.Title is required.');
    if (![0, 1, 2].includes(value.Status))
        fail('listInfo.Status must be 0, 1, or 2.');
    if (!isSupportedListInfoType(value.Type))
        fail('listInfo.Type is not a supported Data List type.');
    const layout = value.LayoutView;
    if (isUnconfiguredListLayout(layout) && (layout !== undefined
        || baseline?.ListID === value.ListID && baseline.LayoutView === undefined))
        return;
    if (!isObject(layout))
        return fail('listInfo.LayoutView must be a JSON object.');
    for (const action of actions) {
        if (Object.hasOwn(layout, action) && (typeof layout[action] !== 'string' || isBuilderWhitespace(layout[action])))
            fail(`listInfo.LayoutView.${action} must be a non-empty string.`);
    }
}
function merge(target, patch) {
    for (const [key, value] of Object.entries(patch)) {
        const previous = target[key];
        if (isObject(previous) && isObject(value))
            merge(previous, value);
        else
            Object.defineProperty(target, key, { value: structuredClone(value), enumerable: true, writable: true, configurable: true });
    }
}
/** Update only the documented mutable listInfo properties; identifiers and native extensions survive unchanged. */
export function updateListMetadata(current, patch, formIds = []) {
    assertJson(patch);
    if (patch.title == null && patch.description == null && patch.isVerRecord == null
        && patch.hasComment == null && patch.layoutView === undefined)
        fail('At least one editable listInfo property is required.');
    if (patch.title != null && isBuilderWhitespace(patch.title))
        fail("title cannot be empty. (Parameter 'title')");
    if (patch.layoutView !== undefined && !isObject(patch.layoutView))
        fail("layoutView must be a JSON object. (Parameter 'layoutView')");
    const updated = structuredClone(current);
    if (patch.title != null)
        updated.Title = trimBuilderWhitespace(patch.title);
    if (patch.description != null)
        updated.Description = patch.description;
    if (patch.isVerRecord != null)
        updated.IsVerRecord = patch.isVerRecord;
    if (patch.hasComment != null)
        updated.HasComment = patch.hasComment;
    updated.IsItemPerm = true;
    if (patch.layoutView !== undefined) {
        const previous = current.LayoutView;
        if (!isUnconfiguredListLayout(previous) && !isObject(previous))
            fail('Existing LayoutView must be an object.');
        const layout = isObject(previous) ? structuredClone(previous) : {};
        merge(layout, patch.layoutView);
        updated.LayoutView = layout;
    }
    validateListInfo(updated, current);
    const binding = (value, action) => isObject(value.LayoutView) ? value.LayoutView[action] : undefined;
    const same = (left, right) => left === undefined || right === undefined ? left === right : canonicalJson(left) === canonicalJson(right);
    if (formIds.length && actions.some(action => !same(binding(updated, action), binding(current, action)))) {
        for (const action of actions) {
            const id = binding(updated, action);
            if (id !== undefined && id !== 'default' && !formIds.includes(id))
                fail(`listInfo.LayoutView.${action} must reference an existing form LayoutID.`);
        }
    }
    return updated;
}
