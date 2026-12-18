import { parseMcpBody, validateFormWire } from '../adapters/index.js';
import { decodeMaintenanceOwner } from '../adapters/list-maintenance/index.js';
import pins from '../contracts/native-notification.generated.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue } from '../contracts/values.js';
import { contentHash } from './protocol.js';
function notificationIndex(metadata, target) {
    const owner = decodeMaintenanceOwner(metadata, target);
    const index = object(object(owner.wire, 'metadata.Data').ObjectIndex, 'ObjectIndex');
    requireValue(Array.isArray(index.Items) && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'IncompleteNotificationObjectIndex', 'ObjectIndex');
    return { owner, items: index.Items.map(item => object(item, 'ObjectIndex.Items')) };
}
export function prepareNotificationDelete(preparation) {
    const fixed = structuredClone(preparation);
    exact(fixed, ['kind', 'target', 'reads'], [], 'preparation');
    exact(fixed.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    exact(fixed.reads, ['contract', 'metadata'], [], 'reads');
    const { target, reads } = fixed;
    const applicationId = int64(target.applicationId), listId = int64(target.listId), id = int64(target.objectId);
    requireValue(fixed.kind === 'NotificationDelete' && target.listType === 1 && id !== listId, 'NotificationDeleteTargetMismatch', 'target');
    const { owner, items } = notificationIndex(reads.metadata, target);
    const matches = items.filter(item => item.ObjectID === id);
    requireValue(!owner.readOnly && matches.length === 1 && matches[0].Kind === 'Notification', 'NotificationDeleteTargetMismatch', 'ObjectIndex');
    const contract = object(parseMcpBody(reads.contract), 'contract');
    const tool = 'appbuilder_list_object_write';
    requireValue(contract.ToolName === tool && contract.Mode === 'Delete' && contract.Target === 'Notification'
        && contract.DefinitionMember === 'Notification', 'NotificationDeleteContractMismatch', 'contract');
    const args = { applicationId, listId, kind: 'Notification', input: { Mode: 'Delete', DeleteIds: [id] } };
    assertJson(contract.InputSchema);
    validateFormWire(args, contract.InputSchema);
    assertJson(reads);
    const artifact = { kind: 'NotificationDelete', target, arguments: args, readsHash: contentHash(reads),
        contract: { tool, toolHash: pins.tools.appbuilder_list_object_write.declarationHash } };
    const material = artifact;
    assertJson(material);
    return deepFreeze({ ...artifact, requestHash: contentHash(material) });
}
export function decodeNotificationDelete(artifact, response, _legacyReadback) {
    const pending = { kind: 'NotificationDelete', status: 'Unknown', automaticReplay: false };
    try {
        const body = object(parseMcpBody(response ?? { isError: true }), 'response');
        const receipt = object(body.Receipt, 'Receipt');
        const { target } = artifact;
        requireValue(body.Status === 0 && body.Data === true && receipt.Kind === 'Notification' && receipt.ListId === target.listId
            && (body.PartialReceipts === undefined || Array.isArray(body.PartialReceipts) && body.PartialReceipts.length === 0)
            && receipt.Deleted === true && Array.isArray(receipt.DeletedIds) && receipt.DeletedIds.length === 1
            && receipt.DeletedIds[0] === target.objectId, 'NotificationDeleteReceiptMismatch', 'Receipt');
        requireValue(response?.isError !== true, 'NotificationDeleteReceiptMismatch', 'response');
        return { ...pending, status: 'Succeeded', deletedId: target.objectId };
    }
    catch {
        return pending;
    }
}
