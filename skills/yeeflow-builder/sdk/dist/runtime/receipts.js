import { assertJson, exact, int64, object, requireValue } from '../contracts/values.js';
import { validateResult } from './operation-result.js';
function unknown(code, status) {
    return validateResult({ status: 'Unknown', partialReceipts: [], ...(status === undefined ? {} : { actualStatus: status }),
        error: { code, paths: [], source: 'Protocol', disposition: 'manual' } });
}
function success(receipt, status) {
    return validateResult({ status: 'Succeeded', receipt, partialReceipts: [], ...(status === undefined ? {} : { actualStatus: status }) });
}
/** A malformed post-submit response is uncertain, not evidence of NoWrite. */
function decode(value, parser) {
    let status;
    try {
        const record = object(value, 'response');
        if (typeof record.Status === 'string' || (typeof record.Status === 'number' && Number.isSafeInteger(record.Status)))
            status = record.Status;
        assertJson(record);
        for (const key of ['Message', 'Code'])
            if (record[key] !== undefined)
                requireValue(record[key] === null || typeof record[key] === 'string', 'InvalidResponseField', key);
        if (record.TotalCount !== undefined)
            requireValue(record.TotalCount === null || Number.isSafeInteger(record.TotalCount), 'InvalidResponseField', 'TotalCount');
        return parser(record);
    }
    catch {
        return unknown('InvalidReceiptEnvelope', status);
    }
}
/** Match the acknowledged target IDs. Only a separate read can supply VerifiedReadback. */
function confirmListReceipt(value, expected, status) {
    const receipt = exact(value, ['ListId', 'Kind', 'ObjectIds', 'Deleted'], ['DeletedIds'], 'Receipt');
    requireValue(expected && receipt.ListId === expected.ListId && receipt.Kind === expected.Kind, 'IdentityMismatch', 'Receipt');
    requireValue(Array.isArray(receipt.ObjectIds) && receipt.ObjectIds.length === expected.ObjectIds.length
        && receipt.ObjectIds.every((id, i) => id === expected.ObjectIds[i]), 'IdentityMismatch', 'ObjectIds');
    return success({ kind: 'McpList', ListId: int64(receipt.ListId), Kind: expected.Kind,
        ObjectIds: receipt.ObjectIds.map(id => int64(id)), Deleted: receipt.Deleted,
        ...(receipt.DeletedIds === undefined ? {} : { DeletedIds: receipt.DeletedIds }) }, status);
}
/** Status-only call success policy; Data may be absent, boolean or an object ID.
 * A write acknowledgement still requires the exact receipt. */
export function decodeStatusReceipt(value, expected, isError = false) {
    return decode(value, record => {
        exact(record, ['Status'], ['Data', 'Message', 'TotalCount', 'Receipt'], 'response');
        requireValue(Number.isSafeInteger(record.Status), 'InvalidNumericEnvelope', 'Status');
        const status = record.Status;
        if (isError || status !== 0)
            return unknown(isError ? 'McpIsError' : 'UncertainNumericResult', status);
        return confirmListReceipt(record.Receipt, expected, status);
    });
}
export function decodeNumericReceipt(value, kind, policy, expected, isError = false) {
    return decode(value, record => {
        exact(record, ['Status', 'Data'], ['Message', 'TotalCount', 'Receipt'], 'response');
        requireValue(Number.isSafeInteger(record.Status) && typeof record.Data === 'boolean', 'InvalidNumericEnvelope', 'Status/Data');
        const status = record.Status;
        if (isError || !policy)
            return unknown(isError ? 'McpIsError' : 'NumericStatusUnverified', status);
        if (policy.failed.includes(status))
            return validateResult({ status: 'Failed', actualStatus: status, partialReceipts: [], error: { code: 'RemoteFailed', paths: [], source: 'Host', disposition: 'none' } });
        if (status !== policy.success || record.Data !== true)
            return unknown('UncertainNumericResult', status);
        if (kind === 'Boolean')
            return success({ kind: 'McpBoolean', acknowledged: true }, status);
        return confirmListReceipt(record.Receipt, expected, status);
    });
}
export function decodePublication(value, expectedId, isError = false) {
    return decode(value, record => {
        exact(record, ['Status', 'ResourceId'], ['Code', 'Message'], 'publish');
        if (isError)
            return unknown('McpIsError', String(record.Status));
        if (record.Status === 'Failed')
            return validateResult({ status: 'Failed', actualStatus: 'Failed', partialReceipts: [], error: { code: 'PublicationFailed', paths: [], source: 'Host', disposition: 'none' } });
        if (record.Status !== 'Published' || record.ResourceId !== expectedId)
            return unknown('PublicationUncertain', typeof record.Status === 'string' ? record.Status : undefined);
        return success({ kind: 'Published', ResourceId: int64(record.ResourceId) }, 'Published');
    });
}
export function decodePermissionApply(value, isError = false) {
    return decode(value, record => {
        exact(record, ['Status'], ['Error'], 'permissions');
        if (isError)
            return unknown('McpIsError', String(record.Status));
        if (record.Status === 'Applied')
            return success({ kind: 'Applied' }, 'Applied');
        if (record.Status === 'Rejected' || record.Status === 'Failed')
            return validateResult({ status: 'Failed', actualStatus: record.Status, partialReceipts: [], error: { code: 'PermissionsFailed', paths: [], source: 'Host', disposition: 'none' } });
        return unknown('PermissionsUncertain', typeof record.Status === 'string' ? record.Status : undefined);
    });
}
export function decodeDeployment(value, expected, isError = false) {
    return decode(value, record => {
        exact(record, ['Status', 'DeploymentId'], ['Deployment', 'Permissions', 'Message'], 'deploy');
        if (isError || record.Status !== 'Deployed')
            return unknown('DeploymentUncertain', typeof record.Status === 'string' ? record.Status : undefined);
        const id = int64(record.DeploymentId);
        const deployment = exact(record.Deployment, ['Id', 'SourceCopilotId', 'TargetApplicationId', 'Name', 'Status'], [], 'Deployment');
        requireValue(deployment.Name === null || typeof deployment.Name === 'string', 'InvalidResponseField', 'Deployment.Name');
        requireValue((!expected.deploymentId || id === expected.deploymentId) && deployment.Id === id && deployment.SourceCopilotId === expected.sourceCopilotId
            && deployment.TargetApplicationId === expected.applicationId && deployment.Status === expected.status, 'IdentityMismatch', 'Deployment');
        return success({ kind: 'Deployed', DeploymentId: id, deployment: deployment, permissions: (record.Permissions ?? null) }, 'Deployed');
    });
}
export function decodePortalCreate(value, isError = false) {
    return decode(value, record => {
        exact(record, ['Status'], ['Portal', 'Message'], 'portal');
        if (isError || record.Status !== 'Created')
            return unknown('PortalCreationUncertain', typeof record.Status === 'string' ? record.Status : undefined);
        const portal = object(record.Portal, 'Portal');
        requireValue(Number.isInteger(portal.ID) && Number(portal.ID) > 0 && Number(portal.ID) <= 2147483647, 'InvalidPortalId', 'Portal.ID');
        return success({ kind: 'Created', PortalId: portal.ID, value: portal }, 'Created');
    });
}
export function hostAcknowledged() { return success({ kind: 'HostAcknowledged' }); }
export function decodeHostObject(value, expected) {
    return decode(value, record => {
        exact(record, ['ListId', 'ObjectId'], [], 'host');
        requireValue(record.ListId === expected.ListId && record.ObjectId === expected.ObjectId, 'IdentityMismatch', 'host');
        return success({ kind: 'HostObject', ListId: int64(record.ListId), ObjectId: int64(record.ObjectId) });
    });
}
