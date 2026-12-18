import { assertJson, canonicalJson, exact, int64, object, requireValue } from '../../contracts/values.js';
import { parseMcpBody } from '../uat-list-view.js';
import { decodeUatLayoutMetadataRead } from '../uat-metadata-read-v2.js';
export function decodeSuccessfulListRead(response, path) {
    const body = exact(parseMcpBody(response), ['Status', 'Data'], ['Message', 'TotalCount'], path);
    requireValue(body.Status === 0, 'ListReadUnavailable', path);
    return body.Data;
}
export function decodeMaintenanceOwner(response, target) {
    const listType = target.listType;
    requireValue(listType === 1 || listType === 16, 'UnsupportedListType', 'target');
    return decodeUatLayoutMetadataRead(decodeSuccessfulListRead(response, 'metadata'), { ...target, listType });
}
export function decodeListMaintenanceRoot(response, owner) {
    const root = object(decodeSuccessfulListRead(response, 'list'), 'list.Data');
    assertJson(root);
    requireValue(root.ListID === owner.owner.listId && root.AppID === owner.metadataAppId && root.Type === owner.owner.listType
        && typeof root.Title === 'string' && Number.isInteger(root.Status), 'ListMaintenanceOwnerMismatch', 'list.Data');
    const metadata = object(owner.wire, 'metadata.Data');
    for (const key of ['Title', 'LayoutView', 'IsVerRecord', 'HasComment']) {
        if (Object.hasOwn(metadata, key))
            requireValue(Object.hasOwn(root, key)
                && canonicalJson(metadata[key]) === canonicalJson(root[key]), 'ListMaintenanceBaselineMismatch', key);
    }
    return root;
}
export function decodeListMaintenanceFields(response, owner) {
    const fields = decodeSuccessfulListRead(response, 'fields');
    const native = owner.definitions.map(field => ({ definition: field.Definition, readOnly: field.ReadOnly }));
    assertJson(fields);
    requireValue(Array.isArray(fields) && canonicalJson(fields) === canonicalJson(native.map(field => field.definition)), 'ListMaintenanceBaselineMismatch', 'Fields');
    return native;
}
export function decodeMaintenanceFormIds(owner) {
    const index = object(object(owner.wire, 'metadata.Data').ObjectIndex, 'ObjectIndex');
    requireValue(Array.isArray(index.Items) && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'CompleteFormIndexRequired', 'ObjectIndex');
    const ids = new Set();
    for (const raw of index.Items) {
        const item = object(raw, 'ObjectIndex.Item');
        if (item.Kind !== 'Form')
            continue;
        const id = int64(item.ObjectID, 'ObjectID');
        requireValue(item.Type === 1 && !ids.has(id), 'InvalidFormIndex', id);
        ids.add(id);
    }
    return [...ids];
}
