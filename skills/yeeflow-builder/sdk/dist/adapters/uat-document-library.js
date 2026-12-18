import { DOCUMENT_LAYOUT_CARRIER_PATH } from '../contracts/document-library.js';
import { assertJson, canonicalJson, deepFreeze, object, requireValue } from '../contracts/values.js';
import { parseMcpBody } from './uat-list-view.js';
import { decodeFormUpdateLayout, encodeFormUpdate, validateFormWire } from './uat-form.js';
import { decodeUatView, encodeUatView, encodeUatViewColumns, encodeUatViewLayoutUpdate } from './uat-list-view.js';
import { requireFixedResource, validateResourceContents } from '../contracts/fixed-resources.js';
import { encodeFields } from './uat-fields.js';
import { encodeNotification } from './uat-notification.js';
import pins from '../contracts/native-document-library.generated.js';
import { nativeLayoutTypes } from '../contracts/layout.js';
export function documentReadBody(response) {
    const body = object(parseMcpBody(response), 'response');
    requireValue(body.Status === 0, 'DocumentReadUnavailable', 'Status');
    return object(body.Data, 'Data');
}
export function decodeDocumentList(response, target) {
    requireValue(target.listType === 16 && target.objectId === target.listId, 'DocumentIdentityMismatch', 'target');
    const value = documentReadBody(response);
    assertJson(value);
    requireValue(value.ListID === target.listId && value.Type === 16 && typeof value.Title === 'string'
        && (value.Description === null || typeof value.Description === 'string') && Number.isInteger(value.Status) && Number.isInteger(value.Flags)
        && (value.LayoutView === null || typeof value.LayoutView === 'string'), 'DocumentListBaselineIncomplete', 'List');
    return deepFreeze(structuredClone(value));
}
export function decodeDocumentLayout(response, target, kind) {
    requireValue(target.listType === 16, 'DocumentIdentityMismatch', 'target');
    const layout = object(documentReadBody(response).Layout, 'Layout');
    assertJson(layout);
    requireValue(layout.LayoutID === target.objectId && layout.ListID === target.listId && Number.isInteger(layout.Type)
        && (kind === 'Form' ? layout.Type === 1 : nativeLayoutTypes(16).includes(Number(layout.Type))) && typeof layout.Title === 'string'
        && Object.hasOwn(layout, 'LayoutView') && typeof layout.IsDefault === 'boolean' && typeof layout.IsItemPerm === 'boolean', 'DocumentLayoutBaselineIncomplete', 'Layout');
    return deepFreeze(structuredClone(layout));
}
/** Root metadata is a patch. Layout Update is a complete preserved carrier; unsupported wire extensions fail closed. */
export function encodeDocument(candidate) {
    const input = candidate.input, target = input.target;
    requireValue(target.listType === 16, 'DocumentIdentityMismatch', 'target');
    validateResourceContents(input.resources);
    let args, schema;
    if (input.objectKind === 'DocumentLibrary') {
        requireValue(target.objectId === target.listId && input.definition.ListID === target.listId && input.definition.Type === 16, 'DocumentIdentityMismatch', 'definition');
        const d = input.definition;
        requireValue(input.operation === 'Create' || input.operation === 'Update', 'DocumentOperationUnsupported', 'operation');
        if (input.operation === 'Update')
            requireValue(Array.isArray(input.changedPaths) && input.changedPaths.length > 0
                && input.changedPaths.every(path => ['/Title', '/Description', '/IsVerRecord', '/HasComment', '/IsItemPerm', '/LayoutView'].includes(path)), 'DocumentMetadataChangeOutsideScope', 'changedPaths');
        const metadata = input.operation === 'Create' ? { Type: 16, Title: d.Title, Description: d.Description }
            : Object.fromEntries(input.changedPaths.map(p => [p.slice(1), d[p.slice(1)]]));
        args = { applicationId: target.applicationId, listId: target.listId, input: { Mode: input.operation, Metadata: metadata } };
        schema = input.operation === 'Create' ? pins.createOperation.InputSchema : pins.updateOperation.InputSchema;
    }
    else if (input.objectKind === 'View' || input.objectKind === 'Form') {
        requireValue(input.operation === 'Update', 'DocumentNativeLayoutCreateUnconfirmed', 'operation');
        requireValue(input.definition.LayoutID === target.objectId
            && (input.objectKind === 'Form' ? input.definition.Type === 1 : nativeLayoutTypes(16).includes(input.definition.Type))
            && Array.isArray(input.changedPaths) && input.changedPaths.length > 0, 'DocumentLayoutIdentityOrTypeMismatch', 'definition');
        let layout = input.definition;
        if (!input.changedPaths.every(p => p === '/Title')) {
            const carrier = JSON.parse(requireFixedResource(input.resources, DOCUMENT_LAYOUT_CARRIER_PATH, 'Default').content);
            if (input.objectKind === 'Form') {
                requireValue(input.changedPaths.every(p => p.startsWith('/LayoutView/children/')), 'DocumentLayoutOutsideScope', 'changedPaths');
                const decoded = decodeFormUpdateLayout(carrier, target);
                requireValue(canonicalJson(input.baseline) === canonicalJson(decoded.definition), 'DocumentLayoutBaselineMismatch', 'baseline');
                // The shared codec restores the observed native resource carrier and unedited strings.
                args = encodeFormUpdate(decoded, input.definition);
                validateFormWire(args, pins.operations.Form.InputSchema);
                return args;
            }
            requireValue(input.changedPaths.every(p => ['/Title', '/IsDefault', '/LayoutView', '/Ext1'].includes(p)
                || p.startsWith('/LayoutView/')), 'DocumentLayoutOutsideScope', 'changedPaths');
            const decoded = decodeUatView(carrier, target);
            requireValue(canonicalJson(input.baseline) === canonicalJson(decoded.definition), 'DocumentLayoutBaselineMismatch', 'baseline');
            const settingsUpdate = input.changedPaths.some(p => ['/IsDefault', '/LayoutView', '/Ext1'].includes(p));
            requireValue(settingsUpdate || input.changedPaths.length === 1, 'DocumentLayoutOutsideScope', 'changedPaths');
            layout = settingsUpdate ? encodeUatViewLayoutUpdate(decoded, input.definition)
                : input.changedPaths[0] === '/LayoutView/layout' ? encodeUatViewColumns(decoded, input.definition)
                    : encodeUatView(decoded, input.definition, input.changedPaths[0]);
        }
        args = { applicationId: target.applicationId, listId: target.listId, kind: input.objectKind,
            input: { Mode: 'Update', ObjectId: target.objectId, Definition: { Layout: layout } } };
        schema = pins.operations[input.objectKind].InputSchema;
    }
    else if (input.objectKind === 'Fields') {
        requireValue(input.operation === 'Create', 'DocumentFieldOperationUnsupported', 'operation');
        args = encodeFields(input.definition.Upserts, target);
        schema = pins.operations.Fields.InputSchema;
    }
    else if (input.objectKind === 'Notification') {
        requireValue(input.operation === 'Create' || input.operation === 'Update', 'DocumentNotificationOperationUnsupported', 'operation');
        args = encodeNotification(input.definition, target, input.operation);
        schema = (input.operation === 'Create' ? pins.operations.Notification : pins.operations.NotificationUpdate).InputSchema;
    }
    else {
        requireValue(false, 'DocumentNativeOperationNotMigrated', input.objectKind);
    }
    validateFormWire(args, schema);
    return args;
}
