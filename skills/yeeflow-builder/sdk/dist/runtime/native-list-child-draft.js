import { deepFreeze, exact, int64, object, requireValue } from '../contracts/values.js';
import notificationPins from '../contracts/native-notification.generated.js';
import publicFormPins from '../contracts/native-public-form.generated.js';
import { decodeNotification, decodePublicForm, decodeUatMetadataReadV2, encodeNotification, encodePublicForm, parseMcpBody, validateFormWire } from '../adapters/index.js';
import { decodeMaintenanceOwner, decodeSuccessfulListRead } from '../adapters/list-maintenance/index.js';
import { notificationDelivery } from './notification-delivery.js';
import { evaluateListNotificationMetadata, validateNotificationDelivery, validateNotificationRules, prepareCompletePublicFormUpdate } from '../core/index.js';
import { completeFormResources } from './form-resources.js';
import { formValidationFields } from './form-validation-metadata.js';
import { listCurrentResources } from './list-current-resources.js';
import { contentHash, interruptedSubmission } from './protocol.js';
import { decodeNumericReceipt } from './receipts.js';
import { restoreResourceSnapshot } from './resource-snapshot.js';
import { asJson } from './step-record.js';
export async function prepareExistingListChildDraft(input, reads, source, signal) {
    asJson({ input, reads, source });
    const fixed = structuredClone({ input, reads, source });
    const { kind, target } = fixed.input;
    requireValue(kind === 'Notification' || kind === 'PublicForm', 'ListChildDraftKindUnsupported', 'kind');
    exact(fixed.input, ['kind', 'target', 'patch'], [], 'input');
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    exact(fixed.reads, ['contract', 'metadata', 'child'], kind === 'Notification' ? ['recipients', 'mailSetting'] : [], 'reads');
    const childId = int64(target.objectId, 'objectId');
    requireValue(childId !== int64(target.listId), 'ListChildDraftTargetMismatch', 'objectId');
    const patch = object(fixed.input.patch, 'patch');
    let notificationStatus;
    if (kind === 'Notification' && Object.hasOwn(patch, 'Status')) {
        const { Status } = exact(patch, ['Status'], [], 'patch');
        requireValue(Status === 0 || Status === 1, 'InvalidNotificationStatus', 'patch.Status');
        notificationStatus = Status;
    }
    else {
        exact(patch, [], kind === 'Notification' ? ['Title', 'Subject', 'Content', 'Receiver', 'SendType', 'From', 'Rules'] : ['Name', 'Desc', 'Resource', 'Status'], 'patch');
        requireValue(Object.keys(patch).length > 0 && Object.entries(patch).every(([key, value]) => {
            if (['Resource', 'Rules', 'Receiver'].includes(key))
                return !!object(value, key);
            if (key === 'Status')
                return value === 0 || value === 1 || value === 2;
            if (key === 'SendType')
                return typeof value === 'number' && [1, 2, 4, 8].includes(value);
            return typeof value === 'string' && (key === 'Desc' || key === 'From' || value.trim().length > 0);
        }), 'InvalidListChildDraftPatch', 'patch');
    }
    const pins = kind === 'Notification' ? notificationPins : publicFormPins;
    const operation = pins.updateOperation;
    const owner = decodeMaintenanceOwner(fixed.reads.metadata, target);
    requireValue(!owner.readOnly, 'ReadOnlyListChildDraft', 'metadata');
    const index = object(object(owner.wire, 'metadata').ObjectIndex, 'ObjectIndex');
    requireValue(Array.isArray(index.Items) && (index.TotalCount === undefined || index.TotalCount === index.Items.length), 'IncompleteObjectIndex', 'ObjectIndex');
    const matches = index.Items.map(item => object(item, 'item')).filter(item => item.ObjectID === childId);
    requireValue(matches.length === 1 && matches[0].Kind === kind, 'ListChildDraftTargetMismatch', 'ObjectIndex');
    const otherMembers = ['Layout', 'Notification', 'WorkflowBundle', 'PublicForm'].filter(member => member !== kind);
    const child = exact(decodeSuccessfulListRead(fixed.reads.child, 'child'), [kind], otherMembers, 'child.Data');
    requireValue(otherMembers.every(member => child[member] === undefined || child[member] === null), 'ListChildDraftTargetMismatch', 'child.Data');
    const native = object(child[kind], kind);
    requireValue(target.listType === 1 || (target.listType === 16 && kind === 'Notification'), 'ListChildDraftListTypeUnsupported', 'target');
    const expectedAgent = kind === 'PublicForm' ? 'PublicFormFormAgent' : 'ListAgent';
    requireValue(fixed.source.ref.agentType === expectedAgent, 'ListChildDraftSnapshotAgentMismatch', 'source');
    const snapshot = await restoreResourceSnapshot(fixed.source.ref, { releaseDirectory: fixed.source.releaseDirectory }, fixed.source.profileRoot, signal);
    const keys = Object.keys(patch).filter(key => patch[key] !== native[key]);
    requireValue(keys.length > 0, 'EmptyListChildDraftChange', 'patch');
    let args;
    if (fixed.input.kind === 'Notification') {
        const current = await listCurrentResources(fixed.source, snapshot, signal);
        await current.get('schemas/datalist/notification/schema.json', signal);
        const baseline = decodeNotification(native, target);
        requireValue(baseline.Status === 0 || baseline.Status === 1, 'InvalidNotificationStatus', 'Notification.Status');
        object(baseline.Rules, 'Rules');
        object(baseline.Receiver, 'Receiver');
        // MCP publishes a status change through full Update. Preserve the original wire values for every other property.
        const definition = notificationStatus === undefined ? { ...baseline, ...fixed.input.patch } : { ...baseline, Status: notificationStatus };
        const metadata = evaluateListNotificationMetadata([definition]);
        requireValue(metadata.valid && (notificationStatus !== undefined || typeof definition.Subject === 'string' && typeof definition.Content === 'string'), 'NotificationMetadataInvalid', 'definition');
        const fields = formValidationFields(owner);
        const delivery = notificationDelivery(fixed.reads, definition.From === baseline.From ? undefined : definition.From);
        validateNotificationDelivery(definition, { ...delivery, fields }, baseline);
        if (Object.hasOwn(patch, 'Rules'))
            validateNotificationRules(definition, fields);
        args = encodeNotification(definition, target, 'Update', native);
    }
    else {
        const baseline = decodePublicForm(native, target);
        const resources = await completeFormResources(fixed.source, snapshot, true);
        const fields = formValidationFields(decodeUatMetadataReadV2(owner.wire, target));
        const definition = { ...baseline.definition, ...fixed.input.patch };
        if (fixed.input.patch.Resource !== undefined) {
            definition.Ext = object(definition.Resource, 'Resource').ext;
            keys.push('Ext');
        }
        const candidate = prepareCompletePublicFormUpdate(target, baseline.definition, definition, [], keys.map(key => '/' + key), resources, fields);
        args = encodePublicForm(candidate.input.definition, target, 'Update', baseline);
    }
    validateFormWire(args, operation.InputSchema);
    signal?.throwIfAborted();
    const artifact = { kind: 'ListChildDraft', target, arguments: args, contract: { tool: 'appbuilder_list_object_write',
            toolHash: pins.tools.appbuilder_list_object_write.declarationHash }, expectedReceipt: { Kind: kind, ListId: int64(target.listId), ObjectIds: [childId] },
        readsHash: contentHash(asJson(fixed.reads)), approvalHash: contentHash(asJson(fixed.input)), snapshotHash: fixed.source.ref.snapshotHash,
        ...(native.Status !== 0 && !Object.hasOwn(patch, 'Status') ? { preserveStatus: true } : {}),
        ...(kind === 'PublicForm' && Object.hasOwn(patch, 'Status') ? { publicFormStatus: patch.Status } : {}),
        ...(notificationStatus === undefined ? {} : { notificationStatus }) };
    return deepFreeze({ ...artifact, requestHash: contentHash(asJson(artifact)) });
}
export function decodeListChildDraftReceipt(artifact, response) {
    try {
        return decodeNumericReceipt(parseMcpBody(response), 'List', { success: 0, failed: [] }, artifact.expectedReceipt);
    }
    catch {
        return interruptedSubmission('Transport', 'ListChildDraftUncertain');
    }
}
