import { assertJson, deepFreeze, exact, int64, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkComponentPermissionExecutionTarget } from '../core/index.js';
export function validateResult(value) {
    const result = exact(value, ['status', 'partialReceipts'], ['receipt', 'actualStatus', 'error', 'serverRequestId'], 'result');
    requireValue(['Succeeded', 'Failed', 'Unknown', 'Cancelled'].includes(String(result.status)), 'InvalidResultStatus', 'result.status');
    requireValue(Array.isArray(result.partialReceipts), 'InvalidReceipts', 'partialReceipts');
    assertJson(result);
    if (result.actualStatus !== undefined)
        requireValue(typeof result.actualStatus === 'string' || typeof result.actualStatus === 'number', 'InvalidActualStatus', 'actualStatus');
    if (result.serverRequestId !== undefined)
        text(result.serverRequestId, 'serverRequestId');
    if (result.error !== undefined) {
        const error = exact(result.error, ['code', 'paths', 'source', 'disposition'], [], 'error');
        text(error.code, 'error.code');
        requireValue(typeof error.code === 'string' && /^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(error.code), 'InvalidErrorCode', 'error.code');
        requireValue(Array.isArray(error.paths) && error.paths.every(p => typeof p === 'string'), 'InvalidPaths', 'error.paths');
        requireValue(['Protocol', 'Host', 'User', 'Transport'].includes(String(error.source)) && ['manual', 'none'].includes(String(error.disposition)), 'InvalidError', 'error');
    }
    requireValue(result.status !== 'Succeeded' || result.receipt !== undefined, 'MissingReceipt', 'receipt');
    requireValue(result.status === 'Succeeded' || result.receipt === undefined, 'UnexpectedSuccessReceipt', 'receipt');
    requireValue(result.status !== 'Unknown' || result.error?.disposition === 'manual', 'UnknownRequiresManual', 'error');
    // Receipt-specific checks are centralized, shared with the wire decoders.
    for (const receipt of [...result.partialReceipts, ...(result.receipt ? [result.receipt] : [])])
        validateReceipt(receipt);
    return deepFreeze(structuredClone(result));
}
export function validateReceipt(value) {
    const record = object(value, 'receipt');
    const keys = {
        ComponentPermissionAcknowledgement: ['kind', 'source', 'target', 'requestHash', 'responseHash', 'toolHash'],
        AkAgentSaveAcknowledgement: ['kind', 'source', 'agentKind', 'applicationId', 'listSetId', 'appId', 'workspaceId', 'agentId', 'componentIds', 'requestHash', 'responseHash', 'saveContractHash'],
        DashboardSaveAcknowledgement: ['kind', 'source', 'applicationId', 'listSetId', 'appId', 'workspaceId', 'pageId', 'layoutType', 'requestHash', 'responseHash', 'saveContractHash'],
        DataReportSaveAcknowledgement: ['kind', 'source', 'applicationId', 'listSetId', 'appId', 'workspaceId', 'reportId', 'listType', 'requestHash', 'responseHash', 'saveContractHash'],
        FormReportSaveAcknowledgement: ['kind', 'source', 'applicationId', 'listSetId', 'appId', 'workspaceId', 'reportId', 'listType', 'requestHash', 'responseHash', 'saveContractHash'],
        ScheduledWorkflowSaveAcknowledgement: ['kind', 'source', 'applicationId', 'appId', 'workspaceId', 'workflowId', 'key', 'workflowType', 'definitionResourceId', 'requestHash', 'responseHash', 'saveContractHash'],
        WorkflowSaveAcknowledgement: ['kind', 'source', 'applicationId', 'appId', 'workspaceId', 'workflowId', 'key', 'workflowType', 'definitionResourceId', 'requestHash', 'responseHash', 'saveContractHash'],
        AppAcknowledgement: ['kind', 'applicationId', 'workspaceId', 'appId', 'category', 'requestHash', 'responseHash', 'submittedIds', 'data'],
        HostAcknowledged: ['kind'], HostObject: ['kind', 'ListId', 'ObjectId'], HostDefinition: ['kind', 'definition'],
        McpList: ['kind', 'ListId', 'Kind', 'ObjectIds', 'Deleted'], McpBoolean: ['kind', 'acknowledged'],
        Published: ['kind', 'ResourceId'], Applied: ['kind'], Deployed: ['kind', 'DeploymentId', 'deployment', 'permissions'], Created: ['kind', 'PortalId', 'value']
    };
    const required = keys[String(record.kind)];
    requireValue(Array.isArray(required), 'UnknownReceiptKind', 'receipt.kind');
    exact(record, required, record.kind === 'McpList' ? ['DeletedIds', 'source']
        : record.kind === 'WorkflowSaveAcknowledgement' ? ['readbackHash'] : [], 'receipt');
    for (const key of ['ListId', 'ObjectId', 'ResourceId', 'DeploymentId'])
        if (record[key] !== undefined) {
            int64(record[key], key);
        }
    if (record.kind === 'ComponentPermissionAcknowledgement') {
        checkComponentPermissionExecutionTarget(record.target, 'Update');
        sha256(record.requestHash);
        sha256(record.responseHash);
        sha256(record.toolHash);
        requireValue(['AppliedResponse', 'VerifiedReadback'].includes(String(record.source)), 'InvalidPermissionReceipt', 'receipt');
    }
    if (record.kind === 'AppAcknowledgement') {
        int64(record.applicationId);
        text(record.workspaceId, 'workspaceId');
        sha256(record.requestHash);
        sha256(record.responseHash);
        requireValue(Number.isInteger(record.appId) && Number(record.appId) > 0 && Number(record.appId) <= 999
            && ['Info', 'Appearance', 'Menus', 'Css', 'Group', 'Metadata', 'Tag', 'Theme'].includes(String(record.category))
            && (record.data === true || record.data === record.applicationId) && Array.isArray(record.submittedIds)
            && record.submittedIds.every(id => typeof id === 'string' && id.length > 0) && new Set(record.submittedIds).size === record.submittedIds.length, 'InvalidAppReceipt', 'receipt');
    }
    if (record.kind === 'WorkflowSaveAcknowledgement' || record.kind === 'ScheduledWorkflowSaveAcknowledgement') {
        int64(record.applicationId);
        int64(record.workflowId);
        int64(record.definitionResourceId);
        text(record.workspaceId, 'workspaceId');
        text(record.key, 'key');
        sha256(record.requestHash);
        sha256(record.responseHash);
        sha256(record.saveContractHash);
        if (record.readbackHash !== undefined)
            sha256(record.readbackHash);
        requireValue((record.kind === 'WorkflowSaveAcknowledgement' ? record.source === 'CompletedSaveAndPreservedRequest' && record.workflowType === 2
            : record.source === 'CompletedScheduledDraftSaveAndPreservedRequest' && record.workflowType === 3)
            && Number.isInteger(record.appId) && Number(record.appId) > 0 && Number(record.appId) <= 999, 'InvalidWorkflowReceipt', 'receipt');
    }
    if (record.kind === 'AkAgentSaveAcknowledgement') {
        int64(record.applicationId);
        int64(record.listSetId);
        int64(record.agentId);
        text(record.workspaceId, 'workspaceId');
        sha256(record.requestHash);
        sha256(record.responseHash);
        sha256(record.saveContractHash);
        requireValue(record.source === 'CompletedAkAgentSaveAndPreservedRequest' && ['AIAgent', 'Copilot'].includes(String(record.agentKind)) && Number.isInteger(record.appId) && Number(record.appId) > 0 && Number(record.appId) <= 999 && Array.isArray(record.componentIds), 'InvalidAkAgentReceipt', 'receipt');
        for (const id of record.componentIds)
            int64(id);
        requireValue(new Set(record.componentIds).size === record.componentIds.length && !record.componentIds.includes(record.agentId), 'InvalidAkAgentReceipt', 'componentIds');
    }
    if (record.kind === 'DashboardSaveAcknowledgement') {
        int64(record.applicationId);
        int64(record.listSetId);
        int64(record.pageId);
        text(record.workspaceId, 'workspaceId');
        sha256(record.requestHash);
        sha256(record.responseHash);
        sha256(record.saveContractHash);
        requireValue(record.source === 'CompletedDashboardSaveAndPreservedRequest' && record.layoutType === 103 && Number.isInteger(record.appId) && Number(record.appId) > 0 && Number(record.appId) <= 999, 'InvalidDashboardReceipt', 'receipt');
    }
    if (record.kind === 'FormReportSaveAcknowledgement' || record.kind === 'DataReportSaveAcknowledgement') {
        int64(record.applicationId);
        int64(record.listSetId);
        int64(record.reportId);
        text(record.workspaceId, 'workspaceId');
        sha256(record.requestHash);
        sha256(record.responseHash);
        sha256(record.saveContractHash);
        requireValue((record.kind === 'FormReportSaveAcknowledgement' ? record.source === 'CompletedFormReportSaveAndPreservedRequest' && record.listType === 32 : record.source === 'CompletedDataReportSaveAndPreservedRequest' && record.listType === 64) && Number.isInteger(record.appId) && Number(record.appId) > 0 && Number(record.appId) <= 999, 'InvalidReportReceipt', 'receipt');
    }
    if (record.kind === 'McpList') {
        requireValue(record.source === undefined || record.source === 'VerifiedReadback' && ['List', 'Fields', 'Form', 'View'].includes(String(record.Kind)), 'InvalidReceiptSource', 'source');
        text(record.Kind, 'Kind');
        requireValue(record.Deleted === false && Array.isArray(record.ObjectIds) && record.ObjectIds.length > 0, 'InvalidReceipt', 'McpList');
        for (const id of record.ObjectIds)
            int64(id, 'ObjectIds');
        requireValue(new Set(record.ObjectIds).size === record.ObjectIds.length, 'DuplicateReceiptId', 'ObjectIds');
        requireValue(record.DeletedIds === undefined || record.DeletedIds === null || (Array.isArray(record.DeletedIds) && record.DeletedIds.length === 0), 'UnexpectedDeletion', 'DeletedIds');
    }
    if (record.kind === 'McpBoolean')
        requireValue(record.acknowledged === true, 'InvalidReceipt', 'acknowledged');
    if (record.kind === 'HostDefinition')
        object(record.definition, 'receipt.definition');
    if (record.kind === 'Deployed') {
        const deployment = object(record.deployment, 'receipt.deployment');
        requireValue(deployment.Id === record.DeploymentId, 'IdentityMismatch', 'receipt.deployment.Id');
    }
    if (record.kind === 'Created') {
        object(record.value, 'receipt.value');
        requireValue(Number.isInteger(record.PortalId) && Number(record.PortalId) > 0 && Number(record.PortalId) <= 2147483647, 'InvalidPortalId', 'PortalId');
    }
}
