import { checkComponentPermissionExecutionTarget } from '../core/index.js';
import { isComponentPermissionInput, validateComponentPermissionResult, validateComponentPermissionResponse, validatePermissionReadbackAction } from './component-permission-execution.js';
import { isAkAgentSaveBinding, isNativeAkAgentSaveInput, validateAkAgentSaveResult, validateAkAgentSaveResponse } from './akagent-save.js';
import { DASHBOARD_SAVE_BINDING, isNativeDashboardSaveInput, validateDashboardSaveResult, validateDashboardSaveResponse } from './dashboard-save.js';
import { DATA_REPORT_DRAFT_BINDING, isNativeDataReportDraftInput, validateDataReportDraftResult, validateDataReportDraftResponse } from './data-report-draft.js';
import { DATA_REPORT_PARENT_BINDING } from './data-report-parent.js';
import { checkDataReportParentExecutionTarget } from '../core/index.js';
import { isFormReportNativeBinding, isNativeFormReportDraftInput, validateFormReportDraftResult, validateFormReportDraftResponse } from './form-report-draft.js';
import { SCHEDULED_WORKFLOW_DRAFT_BINDING, isNativeScheduledDraftInput, validateScheduledDraftResult, validateScheduledDraftSaveResponse } from './scheduled-workflow-draft.js';
import { listDefaultStep, validateListWriteReadback } from './basic-list-create-readback.js';
import basicListExecution from '../contracts/basic-list-execution.generated.js';
import { createPreparationRevision } from './uat-view-revision.js';
import { isAkAgentKind } from '../contracts/agent-copilot.js';
import { checkAkAgentExecutionTarget } from '../core/index.js';
import { isAkAgentBinding, validateAkAgentResult, validateAkAgentSimulationResponse } from './akagent-execution.js';
import { checkDashboardExecutionTarget } from '../core/index.js';
import { DASHBOARD_EXECUTION_BINDING, validateDashboardResult, validateDashboardSimulationResponse } from './dashboard-execution.js';
import { DATA_REPORT_EXECUTION_BINDING, validateDataReportResult, validateDataReportSimulationResponse } from './data-report-execution.js';
import { checkFormReportExecutionTarget, checkRealSourceFormReportExecutionTarget } from '../core/index.js';
import { REAL_SOURCE_FORM_REPORT_BINDING } from './form-report-real-source.js';
import { FORM_REPORT_EXECUTION_BINDING, validateFormReportResult, validateFormReportSimulationResponse } from './form-report-execution.js';
import { checkListWorkflowExecutionTarget } from '../core/index.js';
import { LIST_WORKFLOW_EXECUTION_BINDING, validateListWorkflowResult, validateListWorkflowSaveResponse } from './list-workflow-execution.js';
import { validateWorkflowResult, validateWorkflowSimulationObservation, isWorkflowStoreBinding, validateNativeWorkflowResult, validateWorkflowSaveResponse, WORKFLOW_NATIVE_SAVE_BINDING, isNativeWorkflowExecutionInput } from './workflow-execution.js';
import { validateWorkflowLifecycle } from './workflow-lifecycle.js';
import { checkWorkflowExecutionTarget } from '../core/index.js';
import { validateAppResult } from './app-execution.js';
import { checkAppExecutionTarget } from '../core/index.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, requireValue, objectPlanId, sha256, text } from '../contracts/values.js';
import { normalizedScopes, scopeAllows } from '../resources/index.js';
import { contentHash, parseEnvelope, validateResult } from './protocol.js';
import nativeView from '../contracts/native-view.generated.js';
export function confirmedSubmission(run, stepKey, attempt) {
    const step = run.steps.find(s => s.definition.stepKey === stepKey);
    if (!step)
        return null;
    const state = currentAttempt(step), request = state.prepared?.request, result = state.result, receipt = result?.receipt;
    if (attempt !== undefined && state.attempt !== attempt)
        return null;
    if (isAkAgentKind(step.definition.objectKind) && !(request && isAkAgentSaveBinding(request.binding.adapterBinding) && isNativeAkAgentSaveInput(request.candidate.input)) || step.definition.objectKind === 'Dashboard' && !(request && request.binding.adapterBinding === DASHBOARD_SAVE_BINDING && isNativeDashboardSaveInput(request.candidate.input)) || step.definition.objectKind === 'DataReport' && !(request && request.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING && isNativeDataReportDraftInput(request.candidate.input)) || step.definition.objectKind === 'FormReport' && !(request && isFormReportNativeBinding(request.binding.adapterBinding) && isNativeFormReportDraftInput(request.candidate.input)) || step.definition.objectKind === 'Workflow' && !([WORKFLOW_NATIVE_SAVE_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(request?.binding.adapterBinding ?? '')))
        return null;
    if (state.state !== 'Succeeded' || result?.status !== 'Succeeded' || result.actualStatus !== 0 || !state.fileAction || !request
        || result.partialReceipts.length)
        return null;
    if (!same(request.candidate.input.target, step.definition.target) || request.candidate.input.objectKind !== step.definition.objectKind
        || request.candidate.input.operation !== step.definition.operation || !same(request.binding, state.fileAction.binding))
        return null;
    let ids;
    if (isNativeAkAgentSaveInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'AkAgentSaveAcknowledgement')
            return null;
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.akAgentSaveResponse;
        if (!response)
            return null;
        validateAkAgentSaveResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.agentId, ...receipt.componentIds];
    }
    else if (isNativeDashboardSaveInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'DashboardSaveAcknowledgement')
            return null;
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.dashboardSaveResponse;
        if (!response)
            return null;
        validateDashboardSaveResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.pageId];
    }
    else if (isNativeDataReportDraftInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'DataReportSaveAcknowledgement')
            return null;
        validateDataReportDraftResult(request.candidate.input, request.requestHash, result);
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.dataReportDraftResponse;
        if (!response)
            return null;
        validateDataReportDraftResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.reportId];
    }
    else if (isNativeFormReportDraftInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'FormReportSaveAcknowledgement')
            return null;
        validateFormReportDraftResult(request.candidate.input, request.requestHash, result);
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.formReportDraftResponse;
        if (!response)
            return null;
        validateFormReportDraftResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.reportId];
    }
    else if (isNativeScheduledDraftInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'ScheduledWorkflowSaveAcknowledgement')
            return null;
        validateScheduledDraftResult(request.candidate.input, request.requestHash, result);
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.scheduledSaveResponse;
        if (!response)
            return null;
        validateScheduledDraftSaveResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.workflowId];
    }
    else if (isNativeWorkflowExecutionInput(request.candidate.input)) {
        if (run.cancelled || receipt?.kind !== 'WorkflowSaveAcknowledgement')
            return null;
        validateNativeWorkflowResult(request.candidate.input, request.requestHash, result);
        const response = state.fileReceipts?.find(r => r.outcome.result.status === 'Succeeded')?.outcome.workflowSaveResponse;
        if (!response)
            return null;
        validateWorkflowSaveResponse(request.candidate.input, request.requestHash, result, response);
        ids = [receipt.workflowId];
    }
    else if (request.candidate.input.objectKind === 'AppRoot') {
        validateAppResult(request.candidate.input, request.requestHash, result);
        if (receipt?.kind !== 'AppAcknowledgement' || receipt.data !== receipt.applicationId)
            return null;
        ids = [receipt.applicationId]; // AppResource Data=true and its submitted IDs are not identity echoes.
    }
    else {
        if (receipt?.kind !== 'McpList' || receipt.ListId !== step.definition.target.listId || receipt.Deleted !== false || receipt.DeletedIds?.length)
            return null;
        const kind = ['BasicList', 'DocumentLibrary', 'ListInfo', 'FormDisplay'].includes(step.definition.objectKind) ? 'List' : step.definition.objectKind === 'ListWorkflowBundle' ? 'WorkflowBundle' : step.definition.objectKind;
        ids = request.candidate.input.objectKind === 'Fields' ? request.candidate.input.definition.Upserts.map(f => f.FieldID) : [step.definition.target.objectId];
        if (receipt.Kind !== kind || !same(receipt.ObjectIds, ids))
            return null;
    }
    return deepFreeze({ identity: run.identity, definition: step.definition, attempt: state.attempt, operationId: state.operationId,
        actionRef: state.fileAction.actionRef, requestHash: request.requestHash, sourceSchema: request.candidate.input.definition,
        sourceSchemaHash: contentHash(asJson(request.candidate.input.definition)), confirmedIds: ids,
        proof: isNativeAkAgentSaveInput(request.candidate.input) || request.candidate.input.objectKind === 'Workflow' || isNativeDashboardSaveInput(request.candidate.input) || isNativeDataReportDraftInput(request.candidate.input) || isNativeFormReportDraftInput(request.candidate.input) ? 'CompletedSaveAndPreservedRequest' : 'OwnReceiptAndSubmittedSchema' });
}
export const asJson = (value) => { assertJson(value); return value; };
export const same = (left, right) => canonicalJson(asJson(left)) === canonicalJson(asJson(right));
export const currentAttempt = (step) => step.attempts[step.attempts.length - 1];
export const dependsOn = (run, step, key) => step.definition.dependencyStepKeys.some(dependency => dependency === key || dependsOn(run, run.steps.find(s => s.definition.stepKey === dependency), key));
export function checkConnection(value) {
    exact(value, ['environment', 'host', 'endpoint', 'connectionIdentity'], [], 'connection');
    requireValue(['uat', 'production'].includes(value.environment) && ['codex', 'claude', 'workbuddy', 'product'].includes(value.host), 'InvalidConnection', 'connection');
    const url = new URL(text(value.endpoint, 'endpoint'));
    requireValue(['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash && url.href === value.endpoint, 'InvalidEndpoint', 'endpoint');
    text(value.connectionIdentity, 'connectionIdentity');
}
export function connectionOf(identity) {
    const { environment, host, endpoint, connectionIdentity } = identity;
    return { environment, host, endpoint, connectionIdentity };
}
export function checkIdentity(value) {
    exact(value, ['runId', 'planRef', 'planHash', 'environment', 'host', 'endpoint', 'connectionIdentity'], [], 'identity');
    text(value.runId, 'runId');
    text(value.planRef, 'planRef');
    if (value.planHash !== value.runId)
        sha256(value.planHash);
    checkConnection(connectionOf(value));
}
export function checkDefinition(value) {
    exact(value, ['stepKey', 'target', 'objectKind', 'operation', 'dependencyStepKeys'], ['identitySource'], 'step');
    if (value.identitySource) {
        exact(value.identitySource, ['kind', 'responseHash'], [], 'identitySource');
        requireValue(value.identitySource.kind === 'McpNecessaryIdentityRead', 'InvalidIdentitySource', 'kind');
        sha256(value.identitySource.responseHash);
    }
    text(value.stepKey, 'stepKey');
    if (value.operation === 'Delete') {
        requireValue(value.objectKind !== 'AppRoot' && value.objectKind !== 'AppResource', 'AppOperationOutsideScope', 'operation');
        requireValue(value.objectKind === 'Notification' && !value.identitySource, 'InvalidStepDefinition', 'step');
        exact(value.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
        for (const key of ['applicationId', 'listId', 'objectId'])
            int64(value.target[key]);
        requireValue(value.target.listType === 1 && value.target.objectId !== value.target.listId, 'InvalidStepDefinition', 'target');
    }
    else if (value.objectKind === 'ComponentPermissions') {
        checkComponentPermissionExecutionTarget(value.target, value.operation);
        requireValue(!value.identitySource, 'PermissionIdentitySourceUnexpected', 'identitySource');
    }
    else if (isAkAgentKind(value.objectKind)) {
        checkAkAgentExecutionTarget(value.target, value.operation, true);
        requireValue(value.target.kind === value.objectKind && !value.identitySource, 'AkAgentFormalIdentityUnavailable', 'identitySource/target');
    }
    else if (value.objectKind === 'Dashboard') {
        checkDashboardExecutionTarget(value.target, value.operation, true);
        requireValue(!value.identitySource, 'DashboardFormalIdentityUnavailable', 'identitySource');
    }
    else if (value.objectKind === 'DataReport') {
        checkDataReportParentExecutionTarget(value.target, value.operation);
        requireValue(!value.identitySource, 'DataReportFormalIdentityUnavailable', 'identitySource');
    }
    else if (value.objectKind === 'FormReport') {
        (value.operation === 'Create' ? checkRealSourceFormReportExecutionTarget : checkFormReportExecutionTarget)(value.target, value.operation);
        requireValue(!value.identitySource, 'FormReportFormalIdentityUnavailable', 'identitySource');
    }
    else if (value.objectKind === 'ListWorkflowBundle') {
        checkListWorkflowExecutionTarget(value.target, value.operation);
    }
    else if (value.objectKind === 'Workflow') {
        checkWorkflowExecutionTarget(value.target, value.operation);
        requireValue(!value.identitySource, 'WorkflowFormalIdentityUnavailable', 'identitySource');
    }
    else if (value.objectKind === 'AppRoot' || value.objectKind === 'AppResource')
        checkAppExecutionTarget(value.target, value.operation, value.objectKind);
    else {
        exact(value.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
        for (const key of ['applicationId', 'listId', 'objectId'])
            int64(value.target[key]);
        requireValue([1, 16].includes(requireListTarget(value.target).listType) && ['DocumentLibrary', 'BasicList', 'View', 'Form', 'ListInfo', 'Fields', 'FormDisplay', 'Notification', 'PublicForm'].includes(value.objectKind)
            && ['Create', 'Update'].includes(value.operation), 'InvalidStepDefinition', 'step');
    }
    requireValue(Array.isArray(value.dependencyStepKeys) && value.dependencyStepKeys.every(key => typeof key === 'string' && key.length > 0)
        && new Set(value.dependencyStepKeys).size === value.dependencyStepKeys.length, 'InvalidDependencies', 'step');
}
export function targetKey(run, step) {
    // Connection/host/operation are deliberately excluded: two connectors can still write the same target.
    const target = isAkAgentKind(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, agentId: step.definition.target.agentId } : step.definition.objectKind === 'Dashboard' ? { applicationId: step.definition.target.applicationId, pageId: step.definition.target.pageId } : ['DataReport', 'FormReport'].includes(step.definition.objectKind) ? { applicationId: step.definition.target.applicationId, reportId: step.definition.target.reportId }
        : step.definition.objectKind === 'Workflow' ? { applicationId: step.definition.target.applicationId, workflowId: step.definition.target.workflowId } : step.definition.objectKind === 'AppRoot' ? { ...step.definition.target, category: 'Root' } : step.definition.target;
    return contentHash(asJson({ environment: run.identity.environment, endpoint: run.identity.endpoint,
        target, objectKind: isAkAgentKind(step.definition.objectKind) ? 'AkAgent' : step.definition.objectKind }));
}
export function validateNoWrite(evidence, attempt, result) {
    exact(evidence, ['source', 'operationId', 'code'], [], 'noWrite');
    requireValue(['LocalPreDispatch', 'Adapter', 'VerifiedReadback'].includes(evidence.source) && evidence.operationId === attempt.operationId
        && ['Failed', 'Cancelled'].includes(result.status) && result.partialReceipts.length === 0 && !result.receipt, 'InvalidNoWriteEvidence', 'noWrite');
    requireValue(/^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(evidence.code), 'InvalidNoWriteEvidence', 'noWrite.code');
}
export function businessReceipt(result) { return result.status === 'Succeeded' && result.receipt?.kind !== 'HostAcknowledged'; }
/** Extract only IDs actually present in the receipt; boolean/Applied/ack receipts imply no object ID. */
export function actualReceiptRefs(receipt) {
    switch (receipt.kind) {
        case 'AkAgentSaveAcknowledgement': return [receipt.agentId, ...receipt.componentIds];
        case 'AppAcknowledgement': return typeof receipt.data === 'string' ? [receipt.data] : [];
        case 'ScheduledWorkflowSaveAcknowledgement':
        case 'WorkflowSaveAcknowledgement': return [receipt.workflowId];
        case 'HostObject': return [receipt.ListId, receipt.ObjectId];
        case 'McpList': return [receipt.ListId, ...receipt.ObjectIds];
        case 'Published': return [receipt.ResourceId];
        case 'Deployed': return [receipt.DeploymentId];
        case 'Created': return [String(receipt.PortalId)];
        default: return [];
    }
}
/** Shared preparation/restore association check; original Catalog snapshots contain no synthetic profile. */
export function validateWorkflowPreparedBinding(identity, definition, prepared) {
    if (definition.objectKind === 'ComponentPermissions' || prepared.request?.candidate.input.objectKind === 'ComponentPermissions') {
        const input = prepared.request?.candidate.input;
        requireValue(prepared.kind === 'FixedRequest' && isComponentPermissionInput(input) && definition.objectKind === 'ComponentPermissions' && same(input.target, definition.target) && input.operation === definition.operation && same(prepared.request.binding, prepared.binding)
            && prepared.snapshots.length === 0 && prepared.request.resourceSnapshotHash === contentHash(asJson([])) && input.publication.environment === identity.environment && input.publication.host === identity.host && input.publication.endpoint === identity.endpoint, 'PermissionStoreBindingMismatch', 'prepared');
        const context = input.definition.input.context;
        if ('source' in context)
            requireValue(context.source === 'ApprovedObjectPlan' && context.planHash === prepared.objectPlanHash, 'PermissionObjectPlanBindingRequired', 'prepared/objectPlanHash');
        return;
    }
    if (!['Workflow', 'ListWorkflowBundle', 'FormReport', 'DataReport', 'Dashboard', 'AIAgent', 'Copilot'].includes(definition.objectKind) && !['Workflow', 'ListWorkflowBundle', 'FormReport', 'DataReport', 'Dashboard', 'AIAgent', 'Copilot'].includes(prepared.request?.candidate.input.objectKind ?? ''))
        return;
    const input = prepared.request?.candidate.input;
    requireValue(prepared.kind === 'FixedRequest' && input && (input.objectKind === 'AIAgent' || input.objectKind === 'Copilot' || input.objectKind === 'Dashboard' || input.objectKind === 'DataReport' || input.objectKind === 'FormReport' || input.objectKind === 'Workflow' || input.objectKind === 'ListWorkflowBundle') && input.objectKind === definition.objectKind
        && same(input.target, definition.target) && input.operation === definition.operation
        && same(prepared.request.binding, prepared.binding) && input.publication.environment === identity.environment
        && input.publication.host === identity.host && input.publication.endpoint === identity.endpoint
        && prepared.request.resourceSnapshotHash === contentHash(asJson(prepared.snapshots.map(s => s.ref.snapshotHash)))
        && prepared.snapshots.length === 1 && 'kind' in prepared.snapshots[0].ref, 'WorkflowStoreBindingMismatch', 'prepared');
    requireValue(input.objectKind === 'AIAgent' || input.objectKind === 'Copilot' || input.objectKind === 'Dashboard' || input.objectKind === 'DataReport' || input.objectKind === 'FormReport' || input.objectKind === 'Workflow' || input.objectKind === 'ListWorkflowBundle', 'WorkflowStoreBindingMismatch', 'kind');
    const ref = prepared.snapshots[0].ref;
    const completeApproval = input.objectKind === 'Workflow' && input.target.workflowType === 2
        && 'builderBindings' in input && input.builderBindings !== undefined;
    const scopes = completeApproval ? normalizedScopes(input.allowedScopes) : undefined;
    const catalogResources = scopes ? input.resources.filter(resource => scopeAllows(resource.relativePath, scopes)) : input.resources;
    requireValue('kind' in ref && same(ref.release, input.resourceRelease) && same(ref.allowedScopes, input.allowedScopes)
        && same(ref.resources, catalogResources.map(r => ({ relativePath: r.relativePath, contentHash: r.contentHash, length: Buffer.byteLength(r.content) }))), 'WorkflowSnapshotBindingMismatch', 'snapshot');
}
/** Structural/integrity validation only. T07 and T04 validate the retained artifact before use. */
export function checkedRun(value) {
    assertJson(value);
    exact(value, ['formatVersion', 'sdkVersion', 'protocolVersion', 'revision', 'identity', 'cancelled', 'steps'], ['workflowLifecycle'], 'run');
    requireValue(value.formatVersion === '1.0' && value.sdkVersion === '0.1.0' && value.protocolVersion === '1.0', 'StoreVersionMismatch', 'run');
    requireValue(Number.isSafeInteger(value.revision) && value.revision > 0 && typeof value.cancelled === 'boolean' && Array.isArray(value.steps) && value.steps.length > 0, 'InvalidRun', 'run');
    checkIdentity(value.identity);
    const keys = new Set(value.steps.map(step => step.definition.stepKey));
    requireValue(keys.size === value.steps.length, 'DuplicateStep', 'steps');
    for (const step of value.steps) {
        exact(step, ['definition', 'attempts'], [], 'step');
        checkDefinition(step.definition);
        requireValue(Array.isArray(step.attempts) && step.attempts.length > 0, 'InvalidAttempts', 'attempts');
        for (const key of step.definition.dependencyStepKeys)
            requireValue(keys.has(key) && key !== step.definition.stepKey, 'InvalidDependency', key);
        for (const [index, attempt] of step.attempts.entries()) {
            exact(attempt, ['attempt', 'operationId', 'state', 'evidenceLevel'], ['prepared', 'result', 'uncertainty', 'noWrite', 'pausedBy', 'readAction', 'fileAction', 'fileReceipts', 'permissionReadbackAction'], 'attempt');
            requireValue(attempt.attempt === index + 1, 'InvalidAttempt', 'attempt');
            text(attempt.operationId, 'operationId');
            requireValue(['Pending', 'Prepared', 'Submitting', 'Succeeded', 'Failed', 'WaitingManual'].includes(attempt.state)
                && ['None', 'BusinessReceipt', 'CallObserved', 'PartialReceipt', 'KnownNoWrite', 'Unknown'].includes(attempt.evidenceLevel), 'InvalidStepState', 'attempt');
            requireValue(!['Prepared', 'Submitting', 'Succeeded'].includes(attempt.state) || attempt.prepared, 'MissingPrepared', 'attempt');
            if (attempt.prepared) {
                const prepared = attempt.prepared;
                requireValue(['PreparedView', 'FixedRequest'].includes(prepared.kind), 'InvalidPreparedKind', 'prepared');
                exact(prepared, prepared.kind === 'PreparedView' ? ['kind', 'input', 'view', 'binding', 'snapshots', 'payloadHash'] : ['kind', 'request', 'binding', 'snapshots', 'payloadHash'], prepared.kind === 'PreparedView' ? ['request', 'objectPlanHash'] : ['objectPlanHash'], 'prepared');
                if (Object.hasOwn(prepared, 'objectPlanHash'))
                    objectPlanId(prepared.objectPlanHash);
                requireValue(prepared.payloadHash === contentHash(asJson(prepared.kind === 'PreparedView' ? prepared.request ?? prepared.view : prepared.request)), 'PayloadHashMismatch', 'prepared');
                requireValue(Array.isArray(prepared.snapshots) && (step.definition.objectKind === 'ComponentPermissions' ? prepared.snapshots.length === 0 : prepared.snapshots.length > 0), 'SnapshotBindingMismatch', 'prepared');
                for (const snapshot of prepared.snapshots) {
                    exact(snapshot, ['ref', 'directory'], [], 'snapshot');
                    requireValue(snapshot.directory === 'snapshots/' + sha256(snapshot.ref.snapshotHash), 'SnapshotPathMismatch', 'snapshot');
                }
                if (prepared.kind === 'PreparedView') {
                    const { artifactHash, ...material } = prepared.view;
                    requireValue(sha256(artifactHash) === contentHash(asJson(material)) && same(prepared.view.resourceSnapshotHashes, prepared.snapshots.map(s => s.ref.snapshotHash)), 'FixedArtifactMismatch', 'prepared');
                }
                if (prepared.request)
                    parseEnvelope({ protocolVersion: '1.0', sdkVersion: '0.1.0', context: { requestId: 'store', traceId: 'store' }, message: 'FixedRequest', payload: prepared.request });
                validateWorkflowPreparedBinding(value.identity, step.definition, prepared);
            }
            if (attempt.result) {
                validateResult(attempt.result);
                const appInput = attempt.prepared?.request?.candidate.input;
                if (isComponentPermissionInput(appInput))
                    validateComponentPermissionResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                if (step.definition.objectKind === 'Workflow') {
                    if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING)
                        validateScheduledDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else if (isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING)
                        validateNativeWorkflowResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else
                        validateWorkflowResult(attempt.result);
                }
                if (step.definition.objectKind === 'FormReport') {
                    if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? ''))
                        validateFormReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else
                        validateFormReportResult(attempt.result);
                }
                if (isAkAgentKind(step.definition.objectKind)) {
                    if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? ''))
                        validateAkAgentSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else
                        validateAkAgentResult(attempt.result);
                }
                if (step.definition.objectKind === 'Dashboard') {
                    if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING)
                        validateDashboardSaveResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else
                        validateDashboardResult(attempt.result);
                }
                if (step.definition.objectKind === 'DataReport') {
                    if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING)
                        validateDataReportDraftResult(appInput, attempt.prepared.request.requestHash, attempt.result);
                    else
                        validateDataReportResult(attempt.result);
                }
                if (appInput?.objectKind === 'ListWorkflowBundle')
                    validateListWorkflowResult(appInput, attempt.result);
                if (appInput?.objectKind === 'AppRoot' || appInput?.objectKind === 'AppResource')
                    validateAppResult(appInput, attempt.prepared.request.requestHash, attempt.result);
            }
            for (const action of [attempt.readAction, attempt.fileAction, attempt.permissionReadbackAction])
                if (action) {
                    exact(action, ['formatVersion', 'actionRef', 'kind', 'identity', 'stepKey', 'attempt', 'operationId', 'target', 'binding', 'artifactHash', 'payloadHash', 'snapshots'], [], 'action');
                    requireValue(action.formatVersion === '1.0' && same(action.identity, value.identity) && action.stepKey === step.definition.stepKey
                        && action.attempt === attempt.attempt && action.operationId === attempt.operationId && same(action.target, step.definition.target), 'ActionBindingMismatch', 'action');
                    text(action.actionRef, 'actionRef');
                    sha256(action.artifactHash);
                    sha256(action.payloadHash);
                    const listColumns = step.definition.objectKind === 'View' && step.definition.operation === 'Update' && step.definition.stepKey === 'default-view'
                        && step.definition.identitySource?.kind === 'McpNecessaryIdentityRead' && action.binding.adapterBinding === nativeView.adapterBinding && action.binding.operation === 'update';
                    const libraryViewCreate = step.definition.objectKind === 'View' && step.definition.operation === 'Create'
                        && step.definition.target.listType === 16 && createPreparationRevision(action.binding) !== undefined
                        && action.binding.objectId === 'list.view' && action.binding.operation === 'create';
                    if (libraryViewCreate)
                        requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 3
                            && action.snapshots[0].agentType === 'ListLayoutAgent' && action.snapshots[1].agentType === 'FilterPlanningAgent'
                            && action.snapshots[2].agentType === 'ListAgent' && action.snapshots.every(ref => same(ref.release, action.snapshots[0].release)), 'SnapshotBindingMismatch', 'libraryViewCreate');
                    if (listColumns)
                        requireValue(Array.isArray(action.snapshots) && action.snapshots.length === 1 && action.snapshots[0].agentType === 'ListAgent', 'SnapshotBindingMismatch', 'listColumns');
                    requireValue(Array.isArray(action.snapshots) && action.snapshots.length === (step.definition.objectKind === 'ComponentPermissions' ? 0 : step.definition.objectKind === 'Fields'
                        || action.binding.adapterBinding === basicListExecution.adapterBinding || action.binding.adapterBinding === 'codex-native-document-library-v1' || action.binding.adapterBinding === 'codex-native-form-display-v1'
                        || action.binding.adapterBinding === 'codex-native-notification-v1' || action.binding.adapterBinding === 'codex-native-public-form-v1' || action.binding.adapterBinding === 'codex-native-app-t18-v1' || isFormReportNativeBinding(action.binding.adapterBinding) || action.binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || action.binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || [DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(action.binding.adapterBinding) || [DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(action.binding.adapterBinding) || isAkAgentSaveBinding(action.binding.adapterBinding) || isAkAgentBinding(action.binding.adapterBinding) || isWorkflowStoreBinding(action.binding.adapterBinding) || action.binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING || listColumns ? 1 : libraryViewCreate ? 3 : 2), 'SnapshotBindingMismatch', 'action');
                }
            if (attempt.permissionReadbackAction) {
                const input = attempt.prepared?.request?.candidate.input;
                requireValue(isComponentPermissionInput(input) && attempt.fileAction, 'PermissionReadbackActionMismatch', 'action');
                validatePermissionReadbackAction(input, attempt.prepared.request.requestHash, attempt.permissionReadbackAction);
            }
            if (attempt.readAction)
                requireValue(attempt.readAction.kind === 'Read', 'ActionKindMismatch', 'readAction');
            if (attempt.fileAction) {
                const action = attempt.fileAction, prepared = attempt.prepared;
                requireValue(prepared && ['PreparedView', 'Submit'].includes(action.kind) && same(action.binding, prepared.binding)
                    && action.payloadHash === prepared.payloadHash && action.artifactHash === (prepared.kind === 'PreparedView' ? prepared.view.artifactHash : prepared.request.requestHash)
                    && same(action.snapshots, prepared.snapshots.map(s => s.ref)), 'ActionArtifactMismatch', 'action');
            }
            if (attempt.fileReceipts) {
                requireValue(attempt.fileAction && Array.isArray(attempt.fileReceipts) && attempt.fileReceipts.length > 0, 'MissingFileAction', 'receipts');
                for (const receipt of attempt.fileReceipts) {
                    exact(receipt, ['receiptHash', 'outcome'], [], 'receipt');
                    requireValue(receipt.receiptHash === contentHash(asJson({ action: attempt.fileAction, outcome: receipt.outcome })), 'FileReceiptHashMismatch', 'receipt');
                    exact(receipt.outcome, ['result'], ['basicListCreateReadback', 'listFieldsReadback', 'listDefaultReadback', 'permissionResponse', 'noWrite', 'observation', 'workflowSaveResponse', 'scheduledSaveResponse', 'formReportDraftResponse', 'dataReportDraftResponse', 'dashboardSaveResponse', 'bundleResponse', 'formReportResponse', 'dataReportResponse', 'dashboardResponse', 'akAgentResponse', 'akAgentSaveResponse'], 'outcome');
                    validateResult(receipt.outcome.result);
                    validateListWriteReadback(attempt.prepared?.request, receipt.outcome.result, receipt.outcome.basicListCreateReadback, receipt.outcome.listFieldsReadback, receipt.outcome.listDefaultReadback, receipt.outcome.noWrite, true);
                    if (receipt.outcome.listDefaultReadback)
                        requireValue(attempt.prepared?.request && attempt.prepared.objectPlanHash
                            && (step.definition.stepKey === 'display' || step.definition.identitySource)
                            && step.definition.stepKey === listDefaultStep(attempt.prepared.request), 'ListDefaultReadbackOutsideScope', step.definition.stepKey);
                    const appInput = attempt.prepared?.request?.candidate.input;
                    requireValue(isComponentPermissionInput(appInput) || !receipt.outcome.permissionResponse, 'UnexpectedPermissionResponse', 'outcome');
                    if (isComponentPermissionInput(appInput)) {
                        requireValue(!receipt.outcome.noWrite, 'PermissionNoWriteUnsupported', 'outcome');
                        validateComponentPermissionResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.permissionResponse, attempt.permissionReadbackAction ? contentHash(asJson(attempt.permissionReadbackAction)) : undefined);
                    }
                    if (isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
                        requireValue(!receipt.outcome.observation && !receipt.outcome.noWrite, 'UnexpectedScheduledDraftObservation', 'outcome');
                        validateScheduledDraftSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.scheduledSaveResponse);
                    }
                    else if (step.definition.objectKind === 'Workflow' && isNativeWorkflowExecutionInput(appInput) && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
                        requireValue(!receipt.outcome.observation, 'UnexpectedWorkflowObservation', 'outcome');
                        validateWorkflowSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.workflowSaveResponse);
                    }
                    else if (step.definition.objectKind === 'Workflow') {
                        validateWorkflowResult(receipt.outcome.result);
                        validateWorkflowSimulationObservation(receipt.outcome.result, receipt.outcome.observation);
                    }
                    else
                        requireValue(!receipt.outcome.observation, 'UnexpectedWorkflowObservation', 'outcome');
                    requireValue(isNativeScheduledDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING || !receipt.outcome.scheduledSaveResponse, 'UnexpectedScheduledSaveResponse', 'outcome');
                    requireValue(step.definition.objectKind === 'Workflow' && attempt.prepared?.binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING || !receipt.outcome.workflowSaveResponse, 'UnexpectedWorkflowSaveResponse', 'outcome');
                    requireValue(isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? '') || !receipt.outcome.formReportDraftResponse, 'UnexpectedReportDraftResponse', 'outcome');
                    if (isNativeFormReportDraftInput(appInput) && isFormReportNativeBinding(attempt.prepared?.binding.adapterBinding ?? '')) {
                        requireValue(!receipt.outcome.formReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, 'UnexpectedReportDraftObservation', 'outcome');
                        validateFormReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.formReportDraftResponse);
                    }
                    else if (step.definition.objectKind === 'FormReport') {
                        validateFormReportResult(receipt.outcome.result);
                        validateFormReportSimulationResponse(receipt.outcome.result, receipt.outcome.formReportResponse);
                    }
                    else
                        requireValue(!receipt.outcome.formReportResponse, 'UnexpectedReportSimulationResponse', 'outcome');
                    requireValue(isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING || !receipt.outcome.dataReportDraftResponse, 'UnexpectedDataReportDraftResponse', 'outcome');
                    if (isNativeDataReportDraftInput(appInput) && attempt.prepared?.binding.adapterBinding === DATA_REPORT_DRAFT_BINDING) {
                        requireValue(!receipt.outcome.dataReportResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, 'UnexpectedDataReportDraftObservation', 'outcome');
                        validateDataReportDraftResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dataReportDraftResponse);
                    }
                    else if (step.definition.objectKind === 'DataReport') {
                        validateDataReportResult(receipt.outcome.result);
                        validateDataReportSimulationResponse(receipt.outcome.result, receipt.outcome.dataReportResponse);
                    }
                    else
                        requireValue(!receipt.outcome.dataReportResponse, 'UnexpectedDataReportSimulationResponse', 'outcome');
                    if (isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? '')) {
                        requireValue(!receipt.outcome.akAgentResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, 'UnexpectedAkAgentSaveObservation', 'outcome');
                        validateAkAgentSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.akAgentSaveResponse);
                    }
                    else if (isAkAgentKind(step.definition.objectKind)) {
                        validateAkAgentResult(receipt.outcome.result);
                        validateAkAgentSimulationResponse(receipt.outcome.result, receipt.outcome.akAgentResponse, step.definition.objectKind);
                    }
                    else
                        requireValue(!receipt.outcome.akAgentResponse, 'UnexpectedAkAgentSimulationResponse', 'outcome');
                    requireValue(isNativeAkAgentSaveInput(appInput) && isAkAgentSaveBinding(attempt.prepared?.binding.adapterBinding ?? '') || !receipt.outcome.akAgentSaveResponse, 'UnexpectedAkAgentSaveResponse', 'outcome');
                    if (isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING) {
                        requireValue(!receipt.outcome.dashboardResponse && !receipt.outcome.noWrite && !receipt.outcome.observation, 'UnexpectedDashboardObservation', 'outcome');
                        validateDashboardSaveResponse(appInput, attempt.prepared.request.requestHash, receipt.outcome.result, receipt.outcome.dashboardSaveResponse);
                    }
                    else if (step.definition.objectKind === 'Dashboard') {
                        validateDashboardResult(receipt.outcome.result);
                        validateDashboardSimulationResponse(receipt.outcome.result, receipt.outcome.dashboardResponse);
                    }
                    else
                        requireValue(!receipt.outcome.dashboardResponse, 'UnexpectedDashboardSimulationResponse', 'outcome');
                    requireValue(isNativeDashboardSaveInput(appInput) && attempt.prepared?.binding.adapterBinding === DASHBOARD_SAVE_BINDING || !receipt.outcome.dashboardSaveResponse, 'UnexpectedDashboardSaveResponse', 'outcome');
                    if (appInput?.objectKind === 'ListWorkflowBundle') {
                        validateListWorkflowResult(appInput, receipt.outcome.result);
                        validateListWorkflowSaveResponse(appInput, receipt.outcome.result, receipt.outcome.bundleResponse);
                    }
                    else
                        requireValue(!receipt.outcome.bundleResponse, 'UnexpectedBundleResponse', 'outcome');
                    if (appInput?.objectKind === 'AppRoot' || appInput?.objectKind === 'AppResource')
                        validateAppResult(appInput, attempt.prepared.request.requestHash, receipt.outcome.result);
                    if (receipt.outcome.noWrite)
                        validateNoWrite(receipt.outcome.noWrite, attempt, receipt.outcome.result);
                }
                requireValue(new Set(attempt.fileReceipts.map(r => r.receiptHash)).size === attempt.fileReceipts.length, 'DuplicateFileReceipt', 'receipts');
            }
            if (attempt.result?.receipt?.kind === 'McpList' && attempt.result.receipt.source === 'VerifiedReadback')
                requireValue(attempt.fileReceipts?.some(r => (r.outcome.basicListCreateReadback || r.outcome.listFieldsReadback || r.outcome.listDefaultReadback) && same(r.outcome.result, attempt.result)), 'ListCreateReadbackEvidenceMismatch', 'result');
            if (attempt.noWrite?.source === 'VerifiedReadback')
                requireValue(attempt.fileReceipts?.some(r => r.outcome.listFieldsReadback
                    && same(r.outcome.noWrite, attempt.noWrite) && same(r.outcome.result, attempt.result)), 'ListFieldsReadbackEvidenceMismatch', 'noWrite');
            if (attempt.uncertainty)
                requireValue(validateResult(attempt.uncertainty).status === 'Unknown' && attempt.state === 'WaitingManual', 'InvalidUncertainty', 'attempt');
            if (attempt.noWrite) {
                requireValue(attempt.result, 'MissingNoWriteResult', 'attempt');
                validateNoWrite(attempt.noWrite, attempt, attempt.result);
            }
            if (['Pending', 'Prepared', 'Submitting'].includes(attempt.state))
                requireValue(!attempt.result && !attempt.noWrite && !attempt.uncertainty && attempt.evidenceLevel === 'None', 'InvalidPendingEvidence', 'attempt');
            if (attempt.state === 'Pending')
                requireValue(!attempt.prepared, 'UnexpectedPrepared', 'attempt');
            if (attempt.state === 'Failed')
                requireValue(attempt.result && ['Failed', 'Cancelled'].includes(attempt.result.status) && !attempt.uncertainty, 'InvalidFailedResult', 'attempt');
            if (attempt.state === 'WaitingManual')
                requireValue(!attempt.noWrite && (attempt.result?.status === 'Unknown' || attempt.uncertainty), 'MissingUnknownEvidence', 'attempt');
            if (attempt.pausedBy !== undefined)
                requireValue(keys.has(attempt.pausedBy) && attempt.pausedBy !== step.definition.stepKey && attempt.state === 'WaitingManual', 'InvalidDependencyPause', 'attempt');
            if (attempt.state === 'Succeeded')
                requireValue(attempt.result && businessReceipt(attempt.result) && attempt.evidenceLevel === 'BusinessReceipt', 'MissingBusinessReceipt', 'attempt');
            if (index < step.attempts.length - 1)
                requireValue(attempt.state === 'Failed' && attempt.noWrite, 'AttemptNotRetryable', 'attempt');
        }
    }
    const visited = new Set(), active = new Set();
    const visit = (key) => {
        requireValue(!active.has(key), 'DependencyCycle', key);
        if (visited.has(key))
            return;
        active.add(key);
        for (const dependency of value.steps.find(s => s.definition.stepKey === key).definition.dependencyStepKeys)
            visit(dependency);
        active.delete(key);
        visited.add(key);
    };
    for (const key of keys)
        visit(key);
    requireValue(new Set(value.steps.flatMap(step => step.attempts.map(attempt => attempt.operationId))).size === value.steps.reduce((count, step) => count + step.attempts.length, 0), 'DuplicateOperationId', 'attempts');
    for (const [index, step] of value.steps.entries())
        for (const other of value.steps.slice(index + 1))
            requireValue(targetKey(value, step) !== targetKey(value, other) || dependsOn(value, step, other.definition.stepKey) || dependsOn(value, other, step.definition.stepKey), 'SharedTargetDependencyRequired', 'steps');
    validateWorkflowLifecycle(value);
    return deepFreeze(structuredClone(value));
}
/** List consumers require their own target. This guard adds no synthetic IDs. */
export function requireListTarget(target) {
    exact(target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'listTarget');
    int64(target.applicationId);
    int64(target.listId);
    int64(target.objectId);
    requireValue(target.listType === 1 || target.listType === 16, 'ListTargetRequired', 'target');
    return target;
}
export function requireInstructionSource(source) {
    requireValue(!('kind' in source.ref) && typeof source.profileRoot === 'string', 'InstructionSnapshotRequired', 'source');
    return source;
}
