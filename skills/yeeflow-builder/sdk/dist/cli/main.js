#!/usr/bin/env node
import { isDashboardFieldPath } from '../runtime/index.js';
import { matchesMcpEndpoint } from '../contracts/native-host.js';
import { product } from '../contracts/product-profile.js';
import { ComponentPermissionStoreAdapter } from '../runtime/index.js';
import { NativeFileHostAdapter } from '../adapters/index.js';
import { ClaudeCodeHostAdapter } from '../adapters/index.js';
import { NativeBasicListAdapter } from '../runtime/index.js';
import { RealSourceFormReportAdapter } from '../runtime/index.js';
import { prepareCurrentDataReportGraph, prepareCurrentDataReportGraphSave } from '../runtime/index.js';
import { managedUpdate, managedUpdateInputs, checkPlannedUpdate, asJson, readWorkflowResource, decodeListWorkflowDefinition, NativeListWorkflowStoreAdapter } from '../runtime/index.js';
import { requireListTarget } from '../runtime/index.js';
import { readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { CodexHostAdapter } from '../adapters/index.js';
import { assertJson, deepFreeze, exact, ListFieldFormulaError, object, ProtocolError, requireValue, sha256, text } from '../contracts/index.js';
import { FormReportParentStatusError } from '../runtime/index.js';
import { workflowFormDiagnostic } from './workflow-diagnostic.js';
import { NativeAgentRunStore, NativeBusinessComponentStore, NativeBusinessComponentExecutor, same } from '../runtime/index.js';
import { BusinessComponentCliAdapter, BUSINESS_COMPONENT_COMMANDS, BUSINESS_COMPONENT_COMMAND_INPUTS, businessComponentMcpCall } from './business-components.js';
import { AGENT_RUNTIME_COMMANDS, AGENT_RUNTIME_COMMAND_INPUTS, AgentRuntimeCliAdapter, agentRunMcpCall, assertAgentRunPublication } from './agent-runtime.js';
import { executeScopedReportLifecycle, SCOPED_REPORT_LIFECYCLE_INPUTS } from './scoped-report-lifecycle.js';
import { executeListWriteCliCommand, LIST_WRITE_CLI_COMMANDS, LIST_WRITE_CLI_COMMAND_INPUTS } from './list-write-lifecycle.js';
import { executeServicePortalLifecycle, SERVICE_PORTAL_LIFECYCLE_INPUTS } from './service-portal-lifecycle.js';
import { LocalStepStore, LocalResourceCatalog, canonicalLocalPath, createRuntimeLogger, ExecutionObservation, currentAttempt, diagnosticStatus, diagnosticRun, diagnosticLogs, exportDiagnostics, schemaValidationDiagnostic, DashboardResourceScopeDenied, cliRunDirectory, editPublicForm, executeObjectPlanCommand, OBJECT_PLAN_COMMAND_INPUTS, cliObjectPlanPublication, loadCliRelease, assertCliRelease, cliReleaseStatus, buildBuilderInstructionProfile, readBuilderControlSchemaBehavior, currentCliResourceSource, currentCliResourceCatalog, currentCliResourceSnapshot, isNewResourcePreparation, validatePublishedCustomCode, verifyCliPreparationResources } from '../runtime/index.js';
import { NativeViewAdapter, NativeFieldsAdapter, NativeFormAdapter, NativeNotificationAdapter, notificationAuthorityFromPublication, NotificationBaselineReader, NativePublicFormAdapter, PublicFormBaselineReader } from '../runtime/index.js';
import { acceptNextListWrite, claimNextListWrite, listCreateContinuation, listCreatePreflight, listRunPreparationUpgrade, prepareStandardListChild, reconcileListDefault, reconcileListFields, verifyListCreate } from '../runtime/index.js';
import { NativeWorkflowBundleAdapter } from '../runtime/index.js';
import { NativeAgentAdapter, NativeCopilotAdapter } from '../runtime/index.js';
import { AppCoordinator, NativeAppAdapter, NativeAppStoreAdapter } from '../runtime/index.js';
import { NativeDocumentLibraryAdapter, currentDocumentSnapshotSource } from '../runtime/index.js';
import { NativeScheduledWorkflowAdapter, NativeScheduledWorkflowStoreAdapter } from '../runtime/index.js';
import { NativeWorkflowAdapter, NativeWorkflowStoreAdapter, initializeCurrentWorkflowDefinition, evaluateCurrentWorkflowFormula } from '../runtime/index.js';
import { approvalStoreRoutes, executeWorkflowHostCommand, isWorkflowHostCommand, WORKFLOW_HOST_COMMAND_INPUTS, WORKFLOW_MCP_DRAFT_PREPARE } from './workflow-host.js';
import { APP_CHAT_HOST_COMMAND, APP_CHAT_HOST_COMMAND_INPUTS, executeAppChatHostCommand } from './app-chat-host.js';
import { ListCoordinator } from '../runtime/index.js';
import { NativeFormReportAdapter, NativeFormReportStoreAdapter } from '../runtime/index.js';
import { NativeDataReportAdapter, NativeDataReportStoreAdapter, DATA_REPORT_PUBLICATION_CONTRACTS, DataReportPublicationStore, inspectDataReportGraphSource } from '../runtime/index.js';
import { NativeDashboardAdapter, NativeDashboardStoreAdapter } from '../runtime/index.js';
import { NativeAgentStoreAdapter, NativeCopilotStoreAdapter } from '../runtime/index.js';
import { executeStandaloneWorkflowExpression } from './standalone-workflow-artifacts.js';
import { preparePublishedApprovalWorkflow } from '../runtime/workbuddy-local/index.js';
import { workflowLifecycleSummary } from '../runtime/index.js';
import { composeForm, composeDashboardLayout, runControlStyles } from '../runtime/index.js';
function summary(run) {
    const attempts = run.steps.map(currentAttempt);
    const status = attempts.some(a => a.state === 'WaitingManual') ? 'Unknown' : run.cancelled ? 'Cancelled' : attempts.some(a => a.state === 'Submitting') ? 'Accepted'
        : attempts.some(a => a.state === 'Failed') ? 'Failed' : attempts.every(a => a.state === 'Succeeded') ? 'Succeeded' : 'Ready';
    return { status, retryDisposition: ['Unknown', 'Accepted'].includes(status) ? 'manual' : 'none', runId: run.identity.runId, planRef: run.identity.planRef, planHash: run.identity.planHash, revision: run.revision, cancelled: run.cancelled,
        steps: run.steps.map(step => {
            const a = currentAttempt(step);
            return { stepKey: step.definition.stepKey, attempt: a.attempt, operationId: a.operationId,
                state: a.state, evidenceLevel: a.evidenceLevel, ...(a.prepared?.objectPlanHash ? { objectPlanHash: a.prepared.objectPlanHash } : {}),
                ...(a.prepared ? { artifactHash: a.prepared.kind === 'PreparedView' ? a.prepared.view.artifactHash : a.prepared.request.requestHash,
                    payloadHash: a.prepared.payloadHash, snapshotRefs: a.prepared.snapshots.map(s => s.ref) } : {}),
                ...(a.fileAction ? { actionRef: a.fileAction.actionRef } : {}), ...(a.result ? { result: a.result } : {}), ...(a.pausedBy ? { pausedBy: a.pausedBy } : {}) };
        }) };
}
function exitCode(status) { return status === 'Accepted' ? 2 : ['Unknown', 'WaitingIdentity'].includes(String(status)) ? 3 : status === 'Unsupported' ? 4 : ['Failed', 'Cancelled', 'RepairRequired'].includes(String(status)) ? 1 : 0; }
function required(value, path) { requireValue(value !== undefined, 'MissingInput', path); return value; }
const keys = {
    ...SERVICE_PORTAL_LIFECYCLE_INPUTS,
    ...SCOPED_REPORT_LIFECYCLE_INPUTS,
    ...LIST_WRITE_CLI_COMMAND_INPUTS,
    [LIST_WRITE_CLI_COMMANDS.claim]: [...LIST_WRITE_CLI_COMMAND_INPUTS[LIST_WRITE_CLI_COMMANDS.claim], 'approvedRequestHash'],
    [LIST_WRITE_CLI_COMMANDS.accept]: [...LIST_WRITE_CLI_COMMAND_INPUTS[LIST_WRITE_CLI_COMMANDS.accept], 'readback'],
    ...AGENT_RUNTIME_COMMAND_INPUTS,
    ...BUSINESS_COMPONENT_COMMAND_INPUTS,
    ...OBJECT_PLAN_COMMAND_INPUTS,
    ...managedUpdateInputs,
    ...WORKFLOW_HOST_COMMAND_INPUTS,
    [APP_CHAT_HOST_COMMAND]: APP_CHAT_HOST_COMMAND_INPUTS,
    'permissions store-capabilities': ['identity'],
    'permissions store-prepare': ['identity', 'revision', 'stepKey', 'attempt', 'permissionInput', 'permissionTools'],
    'permissions store-verify': ['identity', 'revision', 'stepKey', 'attempt', 'response'],
    'permissions store-restore': ['identity', 'revision', 'stepKey', 'attempt'],
    'permissions store-handoff': ['identity', 'revision', 'stepKey', 'attempt'],
    'permissions store-dispatch-gate': ['identity', 'revision', 'action'],
    'permissions store-accept-response': ['identity', 'revision', 'action', 'response'],
    'permissions store-readback': ['identity', 'revision', 'stepKey', 'attempt'],
    'permissions store-accept-readback': ['identity', 'revision', 'action', 'response'],
    'permissions store-new-attempt': ['identity', 'revision', 'stepKey', 'attempt'],
    'release status': ['availableHostTools'],
    'agent store-prepare-save-create': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'akAgentSaveInput'],
    'agent store-prepare-save-update': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'akAgentSaveInput'],
    'agent store-save-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'agent store-save-dispatch-gate': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'agent store-accept-save-response': ['identity', 'revision', 'action', 'response', 'akAgentAllowedScopes'],
    'agent store-confirmed-save': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'copilot store-prepare-save-create': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'akAgentSaveInput'],
    'copilot store-prepare-save-update': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'akAgentSaveInput'],
    'copilot store-save-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'copilot store-save-dispatch-gate': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'copilot store-accept-save-response': ['identity', 'revision', 'action', 'response', 'akAgentAllowedScopes'],
    'copilot store-confirmed-save': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'agent store-capabilities': ['identity'],
    'agent store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'agent store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'agent store-claim-simulation': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'agent store-dispatch-gate': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'agent store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'akAgentAllowedScopes'],
    'agent store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'agentUpdateInput'],
    'agent capabilities': ['akAgentConnection'],
    'agent submit-handoff': ['akAgentConnection'],
    'agent prepare-create': ['akAgentConnection', 'agentCreateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'agent prepare-update': ['akAgentConnection', 'agentUpdateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'agent prepare-create-snapshot': ['akAgentConnection', 'agentCreateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'agent prepare-update-snapshot': ['akAgentConnection', 'agentUpdateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'agent restore-preparation': ['akAgentConnection', 'akAgentSnapshot', 'akAgentSource', 'akAgentAllowedScopes'],
    'copilot store-capabilities': ['identity'],
    'copilot store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'copilot store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentAllowedScopes'],
    'copilot store-claim-simulation': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'copilot store-dispatch-gate': ['identity', 'revision', 'action', 'akAgentAllowedScopes'],
    'copilot store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'akAgentAllowedScopes'],
    'copilot store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'akAgentSource', 'akAgentAllowedScopes', 'akAgentParentApp', 'copilotUpdateInput'],
    'copilot capabilities': ['akAgentConnection'],
    'copilot submit-handoff': ['akAgentConnection'],
    'copilot prepare-create': ['akAgentConnection', 'copilotCreateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'copilot prepare-update': ['akAgentConnection', 'copilotUpdateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'copilot prepare-create-snapshot': ['akAgentConnection', 'copilotCreateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'copilot prepare-update-snapshot': ['akAgentConnection', 'copilotUpdateInput', 'akAgentSource', 'akAgentAllowedScopes'],
    'copilot restore-preparation': ['akAgentConnection', 'akAgentSnapshot', 'akAgentSource', 'akAgentAllowedScopes'],
    'dashboard capabilities': ['dashboardConnection'],
    'dashboard prepare-create': ['dashboardConnection', 'dashboardCreateInput', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard prepare-update': ['dashboardConnection', 'dashboardUpdateInput', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard submit-handoff': ['dashboardConnection'],
    'dashboard prepare-create-snapshot': ['dashboardConnection', 'dashboardCreateInput', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard prepare-update-snapshot': ['dashboardConnection', 'dashboardUpdateInput', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard restore-preparation': ['dashboardConnection', 'dashboardSnapshot', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard prepare-native-update': ['dashboardConnection', 'dashboardNativeInput', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard restore-native-context': ['dashboardConnection', 'dashboardPreparation', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard store-prepare-save-create': ["identity", "revision", "stepKey", "attempt", "dashboardSaveInput", "dashboardParentApp", "dashboardSource", "dashboardAllowedScopes"],
    'dashboard store-prepare-save-update': ["identity", "revision", "stepKey", "attempt", "dashboardSaveInput", "dashboardParentApp", "dashboardSource", "dashboardAllowedScopes"],
    'dashboard store-save-handoff': ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
    'dashboard store-save-dispatch-gate': ["identity", "revision", "action", "dashboardAllowedScopes"],
    'dashboard store-accept-save-response': ["identity", "revision", "action", "response", "dashboardAllowedScopes"],
    'dashboard store-confirmed-save': ["identity", "revision", "stepKey", "attempt", "dashboardAllowedScopes"],
    'dashboard store-capabilities': ['identity'],
    'dashboard store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'dashboardNativeInput', 'dashboardParentApp', 'dashboardSource', 'dashboardAllowedScopes'],
    'dashboard store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'dashboardAllowedScopes'],
    'dashboard store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'dashboardAllowedScopes'],
    'dashboard store-claim-simulation': ['identity', 'revision', 'action', 'dashboardAllowedScopes'],
    'dashboard store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'dashboardAllowedScopes'],
    'dashboard store-dispatch-gate': ['identity', 'revision', 'action', 'dashboardAllowedScopes'],
    'data-report prepare-parent-create': ['dataReportConnection', 'dataReportParentInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report prepare-parent-rename': ['dataReportConnection', 'dataReportParentInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report restore-parent-context': ['dataReportConnection', 'dataReportParentContext', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-prepare-parent-create': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportParentInput', 'dataReportParentApp', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-prepare-parent-rename': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportParentInput', 'dataReportParentApp', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report capabilities': ['dataReportConnection'],
    'data-report prepare-graph': ['dataReportSource', 'dataReportAllowedScopes', 'dataReportGraphInput'],
    'data-report graph-source-preflight': ['response'],
    'data-report prepare-graph-save': ['dataReportSource', 'dataReportAllowedScopes', 'dataReportGraphSaveInput'],
    'data-report prepare-create': ['dataReportConnection', 'dataReportCreateInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report prepare-update': ['dataReportConnection', 'dataReportUpdateInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report prepare-create-snapshot': ['dataReportConnection', 'dataReportCreateInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report prepare-update-snapshot': ['dataReportConnection', 'dataReportUpdateInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report restore-preparation': ['dataReportConnection', 'dataReportSnapshot', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report prepare-native-update': ['dataReportConnection', 'dataReportNativeInput', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report restore-native-context': ['dataReportConnection', 'dataReportPreparation', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-prepare-draft-create': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportDraftInput', 'dataReportParentApp', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-prepare-draft-rename': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportDraftInput', 'dataReportParentApp', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-draft-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportAllowedScopes'],
    'data-report store-draft-dispatch-gate': ['identity', 'revision', 'action', 'dataReportAllowedScopes'],
    'data-report store-accept-draft-response': ['identity', 'revision', 'action', 'response', 'dataReportAllowedScopes'],
    'data-report store-confirmed-draft': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportAllowedScopes'],
    'data-report store-capabilities': ['identity'],
    'data-report store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportNativeInput', 'dataReportParentApp', 'dataReportSource', 'dataReportAllowedScopes'],
    'data-report store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportAllowedScopes'],
    'data-report store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'dataReportAllowedScopes'],
    'data-report store-claim-simulation': ['identity', 'revision', 'action', 'dataReportAllowedScopes'],
    'data-report store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'dataReportAllowedScopes'],
    'data-report store-dispatch-gate': ['identity', 'revision', 'action', 'dataReportAllowedScopes'],
    'data-report submit-handoff': ['dataReportConnection'],
    'form-report capabilities': ['formReportConnection'],
    'form-report prepare-create': ['formReportConnection', 'formReportCreateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-update': ['formReportConnection', 'formReportUpdateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-create-snapshot': ['formReportConnection', 'formReportCreateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-update-snapshot': ['formReportConnection', 'formReportUpdateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report restore-preparation': ['formReportConnection', 'formReportSnapshot', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-native-update': ['formReportConnection', 'formReportNativeInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report restore-native-context': ['formReportConnection', 'formReportPreparation', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-real-create': ['formReportConnection', 'formReportRealCreateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report prepare-real-update': ['formReportConnection', 'formReportRealUpdateInput', 'formReportSource', 'formReportAllowedScopes'],
    'form-report restore-real-context': ['formReportConnection', 'formReportRealContext', 'formReportSource', 'formReportAllowedScopes'],
    'form-report store-prepare-real-create': ['identity', 'revision', 'stepKey', 'attempt', 'formReportRealCreateInput', 'formReportParentApp', 'formReportSource', 'formReportAllowedScopes'],
    'form-report store-prepare-real-update': ['identity', 'revision', 'stepKey', 'attempt', 'formReportRealUpdateInput', 'formReportParentApp', 'formReportSource', 'formReportAllowedScopes'],
    'form-report store-prepare-status-repair': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes', 'formReportSource', 'formReportParentApp', 'formReportStatusRepairInput'],
    'form-report store-prepare-draft-create': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes', 'formReportDraftCreateInput', 'formReportDraftComponents', 'formReportDraftAllocation', 'formReportSource', 'formReportParentApp'],
    'form-report store-prepare-draft-rename': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes', 'formReportDraftRenameInput', 'formReportSource', 'formReportParentApp'],
    'form-report store-draft-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes'],
    'form-report store-confirmed-draft': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes'],
    'form-report store-draft-dispatch-gate': ['identity', 'revision', 'action', 'formReportAllowedScopes'],
    'form-report store-accept-draft-response': ['identity', 'revision', 'action', 'formReportAllowedScopes', 'response'],
    'form-report store-capabilities': ['identity'],
    'form-report store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'formReportNativeInput', 'formReportParentApp', 'formReportSource', 'formReportAllowedScopes'],
    'form-report store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes'],
    'form-report store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'formReportAllowedScopes'],
    'form-report store-claim-simulation': ['identity', 'revision', 'action', 'formReportAllowedScopes'],
    'form-report store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'formReportAllowedScopes'],
    'form-report store-dispatch-gate': ['identity', 'revision', 'action', 'formReportAllowedScopes'],
    'form-report submit-handoff': ['formReportConnection'],
    'document capabilities': ['identity'],
    'document prepare': ['identity', 'revision', 'stepKey', 'attempt', 'documentInput', 'documentReads', 'snapshots'],
    'document restore-prepared': ['identity', 'revision', 'stepKey', 'attempt'],
    'document verify-create': ['identity', 'revision', 'stepKey', 'attempt', 'documentReadback'],
    'document submit-handoff': ['identity', 'revision', 'stepKey', 'attempt'],
    'document dispatch-gate': ['identity', 'revision', 'action'],
    'document accept-response': ['identity', 'revision', 'action', 'response'],
    "app store-prepare-create": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appReads", "appCreateInput"],
    "app store-prepare-settings": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appSettingsInput", "response"],
    "app store-prepare-resources": ["identity", "revision", "stepKey", "appSource", "appAllowedScopes", "appResourceInput", "appResourceBaseline"],
    "app store-submit-handoff": ["identity", "revision", "stepKey", "attempt", "appAllowedScopes", "response", "compactAppResult"],
    "app store-dispatch-gate": ["identity", "revision", "action", "appAllowedScopes", "compactAppResult"],
    "app store-accept-response": ["identity", "revision", "action", "response", "appAllowedScopes"],
    "app store-resolve-identity": ["identity", "revision", "stepKey", "response"],
    "app store-confirmed-identity": ["identity", "stepKey"],
    'app capabilities': ['appConnection'],
    'scheduled decode': ['scheduledResource'],
    'bundle decode': ['bundleResource'],
    'bundle store-capabilities': ['identity'],
    'bundle store-prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'bundleStoreSource', 'bundleStoreScopes', 'bundleStoreParentApp', 'bundleStoreTarget', 'bundleStorePreparation'],
    'bundle store-prepare-create': ['identity', 'revision', 'stepKey', 'attempt', 'bundleStoreSource', 'bundleStoreScopes', 'bundleStoreParentApp', 'bundleStoreTarget', 'bundleStorePreparation'],
    'bundle store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'bundleStoreScopes'],
    'bundle store-submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'bundleStoreScopes'],
    'bundle store-dispatch-gate': ['identity', 'revision', 'action', 'bundleStoreScopes', 'freshBundle'],
    'bundle store-accept-response': ['identity', 'revision', 'action', 'response', 'bundleStoreScopes'],
    'bundle store-confirmed-source': ['identity', 'revision', 'stepKey', 'attempt', 'bundleStoreScopes'],
    'workflow store-capabilities': ['identity'],
    'workflow store-prepare-create': ['identity', 'revision', 'stepKey', 'attempt', 'workflowSource', 'workflowAllowedScopes', 'workflowParentApp', 'workflowReads', 'workflowCreateInput'],
    'workflow store-prepare-rename': ['identity', 'revision', 'stepKey', 'attempt', 'workflowSource', 'workflowAllowedScopes', 'workflowParentApp', 'workflowRenameInput'],
    'workflow store-prepare-native-create': ['identity', 'revision', 'stepKey', 'attempt', 'workflowSource', 'workflowAllowedScopes', 'workflowParentApp', 'workflowReads', 'workflowCreateInput'],
    'workflow store-prepare-native-rename': ['identity', 'revision', 'stepKey', 'attempt', 'workflowSource', 'workflowAllowedScopes', 'workflowParentApp', 'workflowRenameInput'],
    'workflow store-submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'workflowAllowedScopes'],
    'workflow store-accept-response': ['identity', 'revision', 'action', 'response', 'workflowAllowedScopes'],
    'workflow store-confirmed-source': ['identity', 'revision', 'stepKey', 'attempt', 'workflowAllowedScopes'],
    'workflow store-lifecycle-initialize': ['identity', 'revision', 'stepKey', 'attempt', 'workflowAllowedScopes', 'workflowLifecycleInput'],
    'workflow store-lifecycle-next': ['identity', 'revision', 'workflowAllowedScopes'],
    'workflow store-lifecycle-accept': ['identity', 'revision', 'workflowAllowedScopes', 'lifecycleActionRef', 'response'],
    'workflow store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'workflowAllowedScopes'],
    'workflow store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'workflowAllowedScopes'],
    'workflow store-claim-simulation': ['identity', 'revision', 'action', 'workflowAllowedScopes'],
    'workflow store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'workflowAllowedScopes'],
    'workflow store-dispatch-gate': ['identity', 'revision', 'action', 'workflowAllowedScopes'],
    'workflow capabilities': ['workflowConnection'],
    'workflow initialize-definition': ['workflowSource', 'workflowAllowedScopes', 'workflowInitialization'],
    'workflow prepare': ['workflowInput'],
    'workflow prepare-definition': ['workflowConnection', 'workflowSource', 'workflowAllowedScopes', 'workflowReads', 'workflowDefinitionInput'],
    'workflow validate-formula': ['workflowSource', 'workflowAllowedScopes', 'workflowFormula'],
    'workflow compile-expression': ['workflowExpression'],
    'workflow prepare-native-create': ['workflowConnection', 'workflowSource', 'workflowAllowedScopes', 'workflowReads', 'workflowCreateInput'],
    'workflow prepare-native-rename': ['workflowConnection', 'workflowSource', 'workflowAllowedScopes', 'workflowRenameInput'],
    'workflow restore-native-context': ['workflowConnection', 'workflowSource', 'workflowAllowedScopes', 'workflowPreparation'],
    'workflow submit-handoff': ['workflowConnection'],
    'data-report publication-contracts': [],
    'data-report publication-prepare': ['identity', 'revision', 'dataReportPublicationTarget', 'dataReportPublicationRead'],
    'data-report publication-claim': ['identity', 'revision', 'dataReportPublicationTarget', 'dataReportPublicationRead', 'dataReportPublicationRequestHash'],
    'data-report publication-accept': ['identity', 'dataReportPublicationTarget', 'dataReportPublicationActionRef', 'dataReportPublicationRequestHash', 'response'],
    'data-report publication-status': ['identity', 'dataReportPublicationTarget'],
    'app prepare-create': ['appConnection', 'appReads', 'appCreateInput', 'appSource', 'appAllowedScopes'],
    'app prepare-settings': ['appConnection', 'appSettingsInput', 'appSource', 'appAllowedScopes'],
    'app prepare-portal-settings': ['appConnection', 'portalSettingsInput', 'appSource', 'appAllowedScopes'],
    'app prepare-resources': ['appConnection', 'appResourceInput', 'appResourceBaseline', 'appSource', 'appAllowedScopes'],
    'app prepare-create-context': ['appConnection', 'appReads', 'appCreateInput', 'appSource', 'appAllowedScopes'],
    'app restore-create-context': ['appConnection', 'appPreparation', 'appSource', 'appAllowedScopes'],
    'app bind-create-response': ['appConnection', 'appPreparation', 'appAction', 'appAllowedScopes'],
    'app analyze-create-response': ['appConnection', 'appResponseContext', 'appAction', 'response', 'appAllowedScopes'],
    'app submit-handoff': ['appConnection'],
    'app summary': ['appConnection', 'appPlan'],
    'app component-result': ['appConnection', 'appPlan', 'stepKey', 'runId', 'childStepKey', 'attempt'],
    'list init': ['identity', 'listPlan'],
    'list create-preflight': ['listPlan', 'listDefaultOperations', 'listPreflightContracts'],
    'list continuation': ['identity', 'listPlan'],
    'list claim-next': ['identity', 'listPlan', 'revision'],
    'list accept-next': ['identity', 'listPlan', 'revision', 'action', 'response', 'hostDurationMs'],
    'list reconcile-create': ['identity', 'listPlan', 'revision', 'listCreateReadback'],
    'list reconcile-default': ['identity', 'listPlan', 'revision', 'stepKey', 'listDefaultReadback'],
    'list reconcile-fields': ['identity', 'listPlan', 'revision', 'listFieldsReadback'],
    'list verify-create': ['identity', 'listPlan', 'listReadback'],
    'list prepare-create': ['identity', 'listPlan', 'revision', 'listCreateReads', 'snapshots', 'listDefaultTitles'],
    'list prepare-standard-child': ['identity', 'listPlan', 'revision', 'listChildReads', 'listDefaultTitles'],
    'list restore-create': ['identity', 'listPlan', 'revision'],
    'list submit-handoff': ['identity', 'listPlan', 'revision'],
    'list dispatch-gate': ['identity', 'listPlan', 'revision', 'action'],
    'list accept-response': ['identity', 'listPlan', 'revision', 'action', 'response'],
    'list draft': ['identity', 'listPlan'],
    'list next': ['identity', 'listPlan'],
    'list summary': ['identity', 'listPlan'],
    'list attach-defaults': ['identity', 'listPlan', 'revision', 'listMetadata', 'listMissingViewId'],
    'list initialize-children': ['identity', 'listPlan', 'revision', 'listMetadata', 'listChildIdentities'],
    'list resume': ['identity', 'listPlan', 'revision'],
    'list repair': ['identity', 'listPlan', 'revision', 'stepKey', 'attempt'],
    'list fields': ['identity', 'listPlan'],
    'list form': ['identity', 'listPlan'],
    'list notification-scope': ['identity', 'listPlan'],
    'list child-context': ['identity', 'listPlan', 'revision', 'stepKey', 'attempt'],
    'list bind-child-reads': ['identity', 'listPlan', 'revision', 'stepKey', 'attempt', 'listChildReads', 'snapshots'],
    'list prepare-child': ['identity', 'listPlan', 'revision', 'stepKey', 'attempt', 'listChildReads', 'listChildInput', 'snapshots'],
    'list restore-child': ['identity', 'listPlan', 'revision', 'stepKey', 'attempt'],
    'bundle capabilities': ['bundleConnection'],
    'bundle prepare': ['bundleConnection', 'bundleReads', 'bundleInput', 'bundleSource', 'bundleAllowedScopes'],
    'bundle prepare-native-create': ['bundleConnection', 'bundleReads', 'bundleNativeCreateInput', 'bundleSource', 'bundleAllowedScopes'],
    'bundle prepare-native-title-update': ['bundleConnection', 'bundleNativeTitleInput', 'bundleSource', 'bundleAllowedScopes'],
    'bundle restore-native-context': ['bundleConnection', 'bundlePreparation', 'bundleSource', 'bundleAllowedScopes'],
    'bundle submit-handoff': ['bundleConnection'],
    'scheduled capabilities': ['scheduledConnection'],
    'scheduled prepare-create': ['scheduledConnection', 'scheduledReads', 'scheduledInput', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-update': ['scheduledConnection', 'scheduledTarget', 'scheduledBaseline', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-create-snapshot': ['scheduledConnection', 'scheduledReads', 'scheduledInput', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-update-snapshot': ['scheduledConnection', 'scheduledTarget', 'scheduledBaseline', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled restore-preparation': ['scheduledConnection', 'scheduledSnapshot', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-native-rename': ['scheduledConnection', 'scheduledRenameInput', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled restore-native-context': ['scheduledConnection', 'scheduledPreparation', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-native-create': ['scheduledConnection', 'scheduledCreateCarrierInput', 'scheduledReads', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled prepare-native-carrier-rename': ['scheduledConnection', 'scheduledRenameInput', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled restore-construction': ['scheduledConnection', 'scheduledConstruction', 'scheduledSource', 'scheduledAllowedScopes'],
    'scheduled store-prepare-create': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledSource', 'scheduledAllowedScopes', 'scheduledParentApp', 'scheduledCreateCarrierInput', 'scheduledReads'],
    'scheduled store-prepare-carrier-rename': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledSource', 'scheduledAllowedScopes', 'scheduledParentApp', 'scheduledRenameInput'],
    'scheduled store-capabilities': ['identity'],
    'scheduled store-prepare-draft-create': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledSource', 'scheduledAllowedScopes', 'scheduledParentApp', 'scheduledCreateCarrierInput', 'scheduledReads', 'scheduledAllocation'],
    'scheduled store-prepare-draft-rename': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledSource', 'scheduledAllowedScopes', 'scheduledParentApp', 'scheduledRenameInput', 'scheduledConfirmedCreate', 'scheduledBaselineRead'],
    'scheduled store-draft-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledAllowedScopes'],
    'scheduled store-draft-dispatch-gate': ['identity', 'revision', 'action', 'scheduledAllowedScopes'],
    'scheduled store-accept-draft-response': ['identity', 'revision', 'action', 'response', 'scheduledAllowedScopes'],
    'scheduled store-confirmed-draft': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledAllowedScopes'],
    'scheduled store-prepare-rename': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledSource', 'scheduledAllowedScopes', 'scheduledParentApp', 'scheduledRenameInput'],
    'scheduled store-restore': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledAllowedScopes'],
    'scheduled store-simulation-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'scheduledAllowedScopes'],
    'scheduled store-claim-simulation': ['identity', 'revision', 'action', 'scheduledAllowedScopes'],
    'scheduled store-accept-simulated-response': ['identity', 'revision', 'action', 'response', 'scheduledAllowedScopes'],
    'scheduled store-dispatch-gate': ['identity', 'revision', 'action', 'scheduledAllowedScopes'],
    'scheduled submit-handoff': ['scheduledConnection'],
    'notification bind-reads': ['identity', 'revision', 'stepKey', 'attempt', 'notificationOperation', 'notificationReads', 'snapshots'],
    'notification prepare': ['identity', 'revision', 'stepKey', 'attempt', 'notificationOperation', 'notificationReads', 'snapshots', 'notificationInput'],
    'notification prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'notificationOperation', 'notificationReads', 'snapshots', 'createStepKey', 'createAttempt', 'baselineDirectory'],
    'notification submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'notificationOperation'],
    'notification dispatch-gate': ['identity', 'revision', 'action', 'notificationOperation'],
    'notification accept-response': ['identity', 'revision', 'action', 'response', 'notificationOperation'],
    'notification baseline-prepare': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory', 'snapshot'],
    'notification baseline-dispatch': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory'],
    'notification baseline-accept': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory', 'baselineAction', 'response'],
    'public-form edit': ['identity', 'publicFormTarget', 'publicFormReads', 'publicFormUpdateInput', 'snapshots', 'editSummary', 'review'],
    'public-form capabilities': ['identity', 'publicFormOperation'],
    'public-form bind-reads': ['identity', 'revision', 'stepKey', 'attempt', 'publicFormOperation', 'publicFormReads', 'snapshots'],
    'public-form prepare': ['identity', 'revision', 'stepKey', 'attempt', 'publicFormOperation', 'publicFormReads', 'snapshots', 'publicFormInput'],
    'public-form prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'publicFormOperation', 'publicFormReads', 'snapshots', 'createStepKey', 'createAttempt', 'baselineDirectory', 'publicFormUpdateInput'],
    'public-form restore-prepared': ['identity', 'revision', 'stepKey', 'attempt', 'publicFormOperation'],
    'public-form submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'publicFormOperation'],
    'public-form dispatch-gate': ['identity', 'revision', 'action', 'publicFormOperation'],
    'public-form accept-response': ['identity', 'revision', 'action', 'response', 'publicFormOperation'],
    'public-form baseline-prepare': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory', 'snapshot'],
    'public-form baseline-dispatch': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory'],
    'public-form baseline-accept': ['identity', 'revision', 'createStepKey', 'createAttempt', 'baselineDirectory', 'publicFormBaselineAction', 'response'],
    'form bind-reads': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'formReads', 'snapshots', 'listPlan'],
    'form prepare': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'formReads', 'snapshots', 'formInput', 'listPlan'],
    'form prepare-existing-fields': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'formReads', 'snapshots', 'existingFieldsFormInput'],
    'form prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'formReads', 'snapshots', 'formUpdateInput', 'listPlan'],
    'form restore-prepared': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'listPlan'],
    'form verify-readback': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'listPlan', 'response'],
    'form prepare-display': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'formReads', 'snapshots', 'formStepKey', 'formAttempt', 'listPlan'],
    'form submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'formOperation', 'listPlan'],
    'form dispatch-gate': ['identity', 'revision', 'action', 'formOperation', 'listPlan'],
    'form accept-response': ['identity', 'revision', 'action', 'response', 'formOperation', 'listPlan'],
    'fields bind-reads': ['identity', 'revision', 'stepKey', 'attempt', 'fieldsReads', 'snapshots'],
    'fields prepare': ['identity', 'revision', 'stepKey', 'attempt', 'fieldsReads', 'snapshots', 'additions', 'approved'],
    'fields submit-handoff': ['identity', 'revision', 'stepKey', 'attempt'],
    'fields dispatch-gate': ['identity', 'revision', 'action'],
    'fields reconcile': ['identity', 'revision', 'stepKey', 'attempt', 'listFieldsReadback'],
    'fields accept-response': ['identity', 'revision', 'action', 'response'],
    'native read-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'nativeOperation', 'snapshots'],
    'native read-layout-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'nativeOperation', 'snapshots'],
    'native layout-neighbor-read-handoff': ['identity', 'revision', 'reads'],
    'native decode-read': ['identity', 'revision', 'nativeOperation', 'reads'],
    'native prepare-create': ['identity', 'revision', 'stepKey', 'attempt', 'viewInput', 'reads', 'snapshots'],
    'native prepare-layout-create': ['identity', 'revision', 'stepKey', 'attempt', 'viewInput', 'reads', 'snapshots'],
    'native prepare-update': ['identity', 'revision', 'stepKey', 'attempt', 'viewInput', 'reads', 'snapshots'],
    'native prepare-layout-update': ['identity', 'revision', 'stepKey', 'attempt', 'viewLayoutUpdateInput', 'reads', 'snapshots'],
    'native submit-handoff': ['identity', 'revision', 'stepKey', 'attempt', 'nativeOperation'],
    'native dispatch-gate': ['identity', 'revision', 'nativeOperation', 'action'],
    'native accept-response': ['identity', 'revision', 'nativeOperation', 'action', 'response'],
    capabilities: ['host'], resources: ['builderAgentType', 'operation', 'path', 'query', 'page', 'offset', 'length'],
    'resources snapshot-create': ['builderAgentType'],
    'run init': ['identity', 'steps'], 'run status': ['runId', 'environment'], 'run resume': ['identity', 'revision', 'recoveryToken'],
    'run cancel': ['identity', 'revision'], 'run new-attempt': ['identity', 'revision', 'stepKey', 'attempt'],
    'view prepare': ['identity', 'revision', 'stepKey', 'attempt', 'value', 'fixedRequest', 'host'],
    'read handoff': ['identity', 'revision', 'stepKey', 'attempt', 'host', 'snapshots'],
    'submit handoff': ['identity', 'revision', 'stepKey', 'attempt', 'host'],
    'prepared handoff': ['identity', 'revision', 'stepKey', 'attempt', 'host'],
    'accept-receipt': ['identity', 'revision', 'receipt'],
    'diagnostics status': ['runId', 'environment'], 'diagnostics logs': ['diagnostics', 'environment'], 'diagnostics export': ['diagnostics', 'outputDirectory', 'runId', 'environment'],
    'builder profile': ['builderAgentType'],
    'builder form-compose': ['formDesign'],
    'builder dashboard-layout': ['dashboardLayout'],
    'builder control-styles': ['controlStyle'],
    'builder validate-custom-code': ['customCode']
};
const publicationSourceInputs = ['akAgentSource', 'appSource', 'bundleSource', 'bundleStoreSource', 'dashboardSource',
    'dataReportSource', 'formReportSource', 'scheduledSource', 'workflowSource'];
export const cliCommandNames = Object.freeze(Object.keys(keys).sort());
/** The JSON input carries command data; executable services are injected by the trusted host. */
export async function executeCli(command, input, projectRoot, logger, release, signal, hostServices = {}) {
    return executeCommand(command, input, projectRoot, logger, release, signal, hostServices);
}
async function executeCommand(command, input, projectRoot, logger, release, signal, hostServices, approvedPlan) {
    requireValue(Object.hasOwn(keys, command), 'UnknownCommand', 'command');
    const notificationContext = command.startsWith('notification ') || ['list bind-child-reads', 'list prepare-child', 'list restore-child'].includes(command);
    exact(input, [], [...keys[command], 'directory', ...(notificationContext ? ['notificationAuthoritySource'] : [])], 'input');
    if (release)
        assertCliRelease(release, command, input);
    if (Object.hasOwn(OBJECT_PLAN_COMMAND_INPUTS, command))
        return executeObjectPlanCommand(command, input, projectRoot, release, keys, (prepareCommand, prepareInput, plan) => executeCommand(prepareCommand, prepareInput, projectRoot, logger, release, signal, hostServices, plan), signal);
    if (command === 'public-form edit') {
        return editPublicForm(input, (next, args) => executeCommand(next, args, projectRoot, logger, release, signal, hostServices));
    }
    const planning = cliObjectPlanPublication(release);
    const saveActions = planning ? release?.hostActions?.filter(action => action.path.handoff) : undefined;
    requireValue(approvedPlan || !saveActions?.some(action => action.path.prepare.includes(command))
        && !(planning && (command === 'report-designer prepare-data-report-create'
            || command === BUSINESS_COMPONENT_COMMANDS.prepareDefinition
            || command === WORKFLOW_MCP_DRAFT_PREPARE)), 'ObjectPlanApprovalRequired', 'command');
    if (command === APP_CHAT_HOST_COMMAND)
        return executeAppChatHostCommand(input, release, hostServices, signal);
    if (command === 'resources' || command.startsWith('builder ') || command.startsWith('permissions ') || command.startsWith('agent ') || command.startsWith('copilot ') || command.startsWith('list ') || command.startsWith('document ') || command.startsWith('scheduled ') || command.startsWith('form-report ') || command.startsWith('data-report ') || command.startsWith('dashboard ')) {
        assertJson(input);
        input = deepFreeze(structuredClone(input));
    }
    if ((command.startsWith('form-report ') && !['form-report store-accept-simulated-response', 'form-report store-accept-draft-response'].includes(command)) || (command.startsWith('data-report ') && !['data-report store-accept-simulated-response', 'data-report store-accept-draft-response', 'data-report publication-accept'].includes(command)))
        signal?.throwIfAborted();
    if ((command.startsWith('agent ') || command.startsWith('copilot ')) && command !== AGENT_RUNTIME_COMMANDS.accept
        && !command.endsWith('store-accept-simulated-response') && !command.endsWith('store-accept-save-response'))
        signal?.throwIfAborted();
    if (command.startsWith('dashboard ') && !['dashboard store-accept-simulated-response', 'dashboard store-accept-save-response'].includes(command))
        signal?.throwIfAborted();
    if (command.startsWith('scheduled ') && !['scheduled store-accept-simulated-response', 'scheduled store-accept-draft-response', 'scheduled publication-accept'].includes(command))
        signal?.throwIfAborted();
    if (command.startsWith('document ') && command !== 'document accept-response')
        signal?.throwIfAborted();
    if (command === 'release status') {
        exact(input, [], ['availableHostTools'], 'input');
        const tools = input.availableHostTools;
        requireValue(tools === undefined || Array.isArray(tools) && tools.every(name => typeof name === 'string' && name.length > 0), 'InvalidHostToolInventory', 'availableHostTools');
        return cliReleaseStatus(release, hostServices.builderDesignPlan, tools);
    }
    if (release && isNewResourcePreparation(command)) {
        const sources = publicationSourceInputs.filter(key => keys[command].includes(key) && input[key] === undefined);
        if (sources.length) {
            const current = currentCliResourceSource(release);
            input = { ...input, ...Object.fromEntries(sources.map(key => [key, current])) };
        }
    }
    await verifyCliPreparationResources(release, command, input, projectRoot, signal);
    const openStore = (directory) => LocalStepStore.open({ directory: cliRunDirectory(projectRoot, directory), logger,
        ...(release ? { publication: release } : {}), ...(approvedPlan ? { objectPlan: approvedPlan } : {}),
        requirePlanForHandoff: saveActions?.some(action => action.path.handoff === command) ?? false,
        requirePlanForNativeClaim: Boolean(planning) });
    if (Object.hasOwn(managedUpdateInputs, command)) {
        const id = command.startsWith('scheduled ') ? 'ScheduledWorkflow/Manage' : 'Connection/Update';
        requireValue(release && matchesMcpEndpoint(release) && release.hostActions?.some(action => action.id === id), 'ManagedActionUnavailable', 'release');
        return managedUpdate(command, input, await openStore(input.directory), command.startsWith('connection ') ? currentCliResourceCatalog(release) : undefined);
    }
    if (Object.hasOwn(BUSINESS_COMPONENT_COMMAND_INPUTS, command)) {
        requireValue(release && matchesMcpEndpoint(release), 'BusinessComponentPublicationRequired', 'release');
        const fixed = deepFreeze(structuredClone(input));
        assertJson(fixed);
        const raw = fixed;
        const identity = required(fixed.identity, 'identity'), stepKey = text(fixed.stepKey, 'stepKey');
        const runStore = await openStore(fixed.directory), run = await runStore.loadRun(identity.runId);
        requireValue(same(run.identity, identity), 'BusinessComponentRunMismatch', 'identity');
        const store = new NativeBusinessComponentStore(join(runStore.directory, 'business-components'));
        const catalog = currentCliResourceCatalog(release);
        const adapter = new BusinessComponentCliAdapter(store, catalog, hostServices.businessComponents);
        if (command === BUSINESS_COMPONENT_COMMANDS.accept) {
            return { ...await adapter.accept(identity, stepKey, sha256(raw.requestHash, 'requestHash'), required(fixed.response, 'response')) };
        }
        if (command === BUSINESS_COMPONENT_COMMANDS.status) {
            const call = await store.restoreClaimed(identity, stepKey, sha256(raw.requestHash, 'requestHash'));
            return call ? await adapter.status(call) ?? { status: 'Unknown' } : { status: 'NotClaimed' };
        }
        if (command === BUSINESS_COMPONENT_COMMANDS.reconcileSave)
            return { ...await adapter.reconcileSave(identity, stepKey, sha256(raw.requestHash, 'requestHash'), required(raw.freshBaselineResponse, 'freshBaselineResponse')) };
        signal?.throwIfAborted();
        requireValue(!run.cancelled, 'BusinessComponentRunCancelled', 'run');
        if (command === BUSINESS_COMPONENT_COMMANDS.claim) {
            const claim = await adapter.claim(identity, stepKey, sha256(raw.requestHash, 'requestHash'), raw.freshBaselineResponse, raw.freshModelContractResponse, raw.availableHostTools);
            const call = businessComponentMcpCall(claim);
            return { status: 'Ready', claim, call, nativeInvocation: call };
        }
        const scope = object(raw.scope, 'scope');
        requireValue(run.steps.some(step => 'applicationId' in step.definition.target
            && step.definition.target.applicationId === scope.applicationId), 'BusinessComponentRunMismatch', 'scope/applicationId');
        switch (command) {
            case BUSINESS_COMPONENT_COMMANDS.hostSaveArtifact: {
                requireValue(raw.revision === run.revision, 'RevisionConflict', 'revision');
                const host = hostServices.businessComponents;
                requireValue(host, 'BusinessAgentTrustedHostRequired', 'host');
                const intent = object(raw.agentArtifactIntent, 'agentArtifactIntent');
                const profile = intent.componentType === 'AIAgent' ? 'AkAgent' : intent.componentType === 'Copilot' ? 'Copilot' : '';
                requireValue(profile, 'BusinessComponentKindUnsupported', 'agentArtifactIntent.componentType');
                const { allowedScopes } = await catalog.resolveInstruction(profile, signal);
                const context = { run: identity, scope, actionKey: stepKey, attempt: raw.attempt, catalog, allowedScopes };
                const executor = new NativeBusinessComponentExecutor(host, store);
                const call = await executor.prepareAgentArtifactTemplate(context, intent, required(raw.agentArtifactTemplate, 'agentArtifactTemplate'), signal);
                return { ...await executor.submit(call, signal) };
            }
            case BUSINESS_COMPONENT_COMMANDS.prepareDefinition: {
                if (approvedPlan || raw.revision !== undefined)
                    requireValue(raw.revision === run.revision, 'RevisionConflict', 'revision');
                const profiles = { AIAgent: 'AkAgent', Copilot: 'Copilot', Knowledge: 'AppKnowledgeAgent', CustomService: 'AppCustomServiceAgent' };
                const kind = text(raw.componentType, 'componentType');
                requireValue(Object.hasOwn(profiles, kind), 'BusinessComponentKindUnsupported', 'componentType');
                const { allowedScopes } = await catalog.resolveInstruction(profiles[kind], signal);
                return { status: 'Prepared', preparation: await adapter.prepareDefinition({ ...raw, allowedScopes: [...allowedScopes] }, signal, approvedPlan) };
            }
            case BUSINESS_COMPONENT_COMMANDS.preparePublish:
                return { status: 'Prepared', preparation: await adapter.preparePublish(raw) };
            case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentDisabled:
                return { status: 'Prepared', preparation: await adapter.prepareDeploymentDisabled(raw) };
            case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentAccess: {
                const prepared = await adapter.prepareDeploymentAccess(raw);
                return { status: 'Prepared', ...prepared };
            }
            case BUSINESS_COMPONENT_COMMANDS.prepareDeploymentEnable:
                return { status: 'Prepared', preparation: await adapter.prepareDeploymentEnable(raw) };
        }
    }
    if (Object.hasOwn(AGENT_RUNTIME_COMMAND_INPUTS, command)) {
        assertAgentRunPublication(release);
        const raw = input;
        const identity = required(input.identity, 'identity'), stepKey = text(raw.stepKey, 'stepKey');
        const runStore = await openStore(input.directory), run = await runStore.loadRun(identity.runId);
        requireValue(same(run.identity, identity), 'AgentRunIdentityMismatch', 'identity');
        const store = new NativeAgentRunStore(join(runStore.directory, 'agent-runtime'));
        const adapter = new AgentRuntimeCliAdapter(store);
        if (command === AGENT_RUNTIME_COMMANDS.status) {
            const call = await store.restoreClaimed(identity, stepKey, sha256(raw.requestHash, 'requestHash'));
            return call ? await adapter.status(call) ?? { status: 'Unknown' } : { status: 'NotClaimed' };
        }
        if (command === AGENT_RUNTIME_COMMANDS.accept)
            return { ...await adapter.accept(identity, stepKey, sha256(raw.requestHash, 'requestHash'), required(input.response, 'response')) };
        requireValue(!run.cancelled, 'AgentRunCancelled', 'run');
        if (command === AGENT_RUNTIME_COMMANDS.claim) {
            const call = await adapter.claim(identity, stepKey, sha256(raw.requestHash, 'requestHash'));
            return { status: 'Ready', call, nativeInvocation: agentRunMcpCall(call) };
        }
        const scope = object(raw.scope, 'scope');
        requireValue(run.steps.some(step => step.definition.target.applicationId === scope.applicationId), 'AgentRunIdentityMismatch', 'scope');
        return { status: 'Prepared', call: await adapter.prepare(raw) };
    }
    if (Object.hasOwn(SCOPED_REPORT_LIFECYCLE_INPUTS, command))
        return executeScopedReportLifecycle(command, input, openStore, release, signal, approvedPlan);
    if (Object.hasOwn(SERVICE_PORTAL_LIFECYCLE_INPUTS, command))
        return executeServicePortalLifecycle(command, input, openStore, release, signal);
    if (Object.hasOwn(LIST_WRITE_CLI_COMMAND_INPUTS, command)) {
        const { approvedRequestHash, ...raw } = input;
        const result = await executeListWriteCliCommand(command, raw, projectRoot, logger, release, undefined, signal, {
            async confirm(binding) {
                requireValue(binding.requestHash === sha256(approvedRequestHash, 'approvedRequestHash'), 'ListWriteExplicitApprovalMismatch', 'approvedRequestHash');
                return { decision: 'Approved', requestHash: binding.requestHash, actionRef: binding.approvalHash, identity: binding.identity,
                    revision: required(input.revision, 'revision'), stepKey: binding.stepKey, attempt: binding.attempt, target: binding.target };
            }
        });
        if (approvedPlan && command === LIST_WRITE_CLI_COMMANDS.prepare && 'artifact' in result) {
            const args = object(object(result.artifact, 'artifact').arguments, 'arguments');
            checkPlannedUpdate(approvedPlan, asJson(args.input));
        }
        return command === LIST_WRITE_CLI_COMMANDS.claim ? { ...result, nativeInvocation: result.call } : result;
    }
    if (isWorkflowHostCommand(command))
        return executeWorkflowHostCommand(command, input, openStore, release, hostServices, signal);
    const notificationAuthority = () => input.notificationAuthoritySource ?? (release ? notificationAuthorityFromPublication(release) : undefined);
    if (command.startsWith('permissions store-')) {
        requireValue(release, 'PermissionPublicationRequired', 'verifiedPluginRelease');
        assertCliRelease(release, command, input);
        const adapter = new ComponentPermissionStoreAdapter(required(input.identity, 'identity'), release);
        if (command === 'permissions store-capabilities')
            return { status: 'Ready', ...adapter.capabilities() };
        const store = await openStore(input.directory);
        const revision = required(input.revision, 'revision');
        if (command === 'permissions store-dispatch-gate')
            return { status: 'Ready', ...await adapter.dispatchGate(store, revision, required(input.action, 'action'), signal) };
        if (command === 'permissions store-accept-response')
            return { status: 'Observed', ...await adapter.acceptResponse(store, revision, required(input.action, 'action'), required(input.response, 'response')) };
        if (command === 'permissions store-accept-readback')
            return { status: 'Observed', ...await adapter.acceptReadback(store, revision, required(input.action, 'action'), required(input.response, 'response')) };
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'permissions store-prepare') {
            const intent = required(input.permissionInput, 'permissionInput');
            const context = approvedPlan
                ? { source: 'ApprovedObjectPlan', planHash: approvedPlan.planHash }
                : required(intent.context, 'permissionInput/context');
            if (approvedPlan)
                requireValue(!Object.hasOwn(intent, 'context'), 'PermissionPlanContextMustBeOmitted', 'permissionInput/context');
            else
                requireValue(!Object.hasOwn(context, 'source'), 'PermissionObjectPlanBindingRequired', 'permissionInput/context');
            return { status: 'Prepared', run: await adapter.prepare(store, revision, stepKey, attempt, { ...intent, context }, required(input.permissionTools, 'permissionTools'), signal) };
        }
        if (command === 'permissions store-verify')
            return adapter.verifyApplied(store, revision, stepKey, attempt, input.response, signal);
        if (command === 'permissions store-restore')
            return { status: 'Ready', request: await adapter.restore(store, revision, stepKey, attempt, signal) };
        if (command === 'permissions store-handoff')
            return { status: 'Accepted', ...await adapter.handoff(store, revision, stepKey, attempt, signal) };
        if (command === 'permissions store-readback')
            return { status: 'Ready', ...await adapter.readback(store, revision, stepKey, attempt, signal) };
        if (command === 'permissions store-new-attempt')
            return { status: 'Pending', run: await adapter.newAttempt(store, revision, stepKey, attempt) };
    }
    if (command === 'scheduled decode') {
        const { encoding, text } = readWorkflowResource(required(input.scheduledResource, 'scheduledResource'), signal);
        const definition = object(JSON.parse(text), 'definition');
        requireValue(definition.workflowType === 3 && definition.graphver === 2 && Array.isArray(definition.childshapes), 'ScheduledDefinitionRootMismatch', 'scheduledResource');
        return { status: 'Ready', encoding, definition };
    }
    if (command === 'bundle decode')
        return { status: 'Ready', ...decodeListWorkflowDefinition(required(input.bundleResource, 'bundleResource'), signal) };
    if (command.startsWith('bundle store-')) {
        const fixed = deepFreeze(structuredClone(input));
        requireValue(release, 'BundleStorePublicationRequired', 'verifiedPluginRelease');
        assertCliRelease(release, command, fixed);
        const adapter = new NativeListWorkflowStoreAdapter(required(fixed.identity, 'identity'), release);
        if (command === 'bundle store-capabilities')
            return { status: 'Ready', ...adapter.capabilities() };
        const store = await openStore(fixed.directory);
        const revision = required(fixed.revision, 'revision'), scopes = required(fixed.bundleStoreScopes, 'bundleStoreScopes');
        if (command === 'bundle store-dispatch-gate')
            return { status: 'Ready', ...await adapter.dispatchGate(store, revision, required(fixed.action, 'action'), scopes, signal, fixed.freshBundle) };
        if (command === 'bundle store-accept-response') {
            const action = required(fixed.action, 'action');
            const { run } = await adapter.acceptResponse(store, revision, action, required(fixed.response, 'response'), scopes);
            const step = run.steps.find(item => item.definition.stepKey === action.stepKey);
            const attempt = step && currentAttempt(step);
            const planId = attempt?.prepared?.objectPlanHash;
            const saved = summary(run);
            if (attempt?.state === 'Succeeded' && planId)
                return { ...saved, status: 'SaveConfirmed', next: { command: 'plan next', input: { planId } } };
            return saved;
        }
        const stepKey = required(fixed.stepKey, 'stepKey'), attempt = required(fixed.attempt, 'attempt');
        if (command === 'bundle store-submit-handoff')
            return { status: 'Accepted', ...await adapter.submitHandoff(store, revision, stepKey, attempt, scopes, signal) };
        if (command === 'bundle store-restore')
            return { status: 'Ready', request: (await adapter.restorePrepared(store, revision, stepKey, attempt, scopes, signal)).request };
        if (command === 'bundle store-confirmed-source')
            return { status: 'Ready', parent: await adapter.confirmedSource(store, revision, stepKey, attempt, scopes, signal) };
        const source = required(fixed.bundleStoreSource, 'bundleStoreSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'bundleStoreSource');
        const preparation = required(fixed.bundleStorePreparation, 'bundleStorePreparation');
        if (command === 'bundle store-prepare-create') {
            requireValue(preparation.kind === 'Create', 'BundleStorePreparationModeMismatch', 'preparation');
            return summary(await adapter.prepareCreate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(fixed.bundleStoreParentApp, 'bundleStoreParentApp'), required(fixed.bundleStoreTarget, 'bundleStoreTarget'), preparation, scopes, signal));
        }
        requireValue(command === 'bundle store-prepare-update' && preparation.kind !== 'Create', 'BundleStorePreparationModeMismatch', 'preparation');
        return summary(await adapter.prepareUpdate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(fixed.bundleStoreParentApp, 'bundleStoreParentApp'), required(fixed.bundleStoreTarget, 'bundleStoreTarget'), preparation, scopes, signal));
    }
    if (command.startsWith('workflow store-')) {
        const fixed = deepFreeze(structuredClone(input));
        requireValue(release, 'WorkflowPublicationRequired', 'verifiedPluginRelease');
        assertCliRelease(release, command, fixed);
        const identity = required(fixed.identity, 'identity');
        const workflow = new NativeWorkflowStoreAdapter(identity, release, {
            ...hostServices.workflow,
            async observePreparation(phase, status, durationMs) {
                logger.log({ level: 'INFO', event: status === 'Started' ? 'stage.started' : 'stage.finished', component: 'Runtime',
                    phase, status, context: { requestId: identity.planRef, traceId: identity.runId,
                        runId: identity.runId, planRef: identity.planRef, objectKind: 'Workflow',
                        ...(fixed.stepKey ? { stepKey: fixed.stepKey } : {}), ...(fixed.attempt ? { attempt: fixed.attempt } : {}) },
                    ...(durationMs === undefined ? {} : { durationMs }) });
                await logger.flush?.();
            },
        });
        if (command === 'workflow store-capabilities')
            return { status: 'Ready', ...workflow.capabilities(), storeRoutes: approvalStoreRoutes(release) };
        const store = await openStore(fixed.directory);
        const revision = required(fixed.revision, 'revision'), scopes = required(fixed.workflowAllowedScopes, 'workflowAllowedScopes');
        if (command === 'workflow store-lifecycle-next') {
            const next = await workflow.lifecycleNext(store, revision, scopes, signal);
            return { status: next.call ? 'Accepted' : next.summary.status, ...next };
        }
        if (command === 'workflow store-lifecycle-accept') {
            const result = await workflow.acceptLifecycleResponse(store, revision, required(fixed.lifecycleActionRef, 'lifecycleActionRef'), required(fixed.response, 'response'), scopes);
            const lifecycle = workflowLifecycleSummary(result.run);
            return { status: lifecycle.status, run: result.run, summary: lifecycle, duplicate: result.duplicate };
        }
        if (command === 'workflow store-dispatch-gate')
            return workflow.dispatchGate(store, revision, required(fixed.action, 'action'), scopes, signal);
        if (command === 'workflow store-claim-simulation')
            return { status: 'Ready', ...await workflow.claimSimulation(store, revision, required(fixed.action, 'action'), scopes, signal) };
        if (command === 'workflow store-accept-response') {
            const result = await workflow.acceptResponse(store, revision, required(fixed.action, 'action'), required(fixed.response, 'response'), scopes);
            return { ...summary(result.run), duplicate: result.duplicate, identitySource: 'CompletedSaveAndPreservedRequest' };
        }
        if (command === 'workflow store-accept-simulated-response') {
            const result = await workflow.acceptSimulatedResponse(store, revision, required(fixed.action, 'action'), required(fixed.response, 'response'), scopes);
            return { ...summary(result.run), nativeSubmit: false, formalIdentity: null, mode: result.mode, responseHash: result.responseHash };
        }
        const stepKey = required(fixed.stepKey, 'stepKey'), attempt = required(fixed.attempt, 'attempt');
        if (command === 'workflow store-lifecycle-initialize') {
            const run = await workflow.initializeLifecycle(store, revision, stepKey, attempt, required(fixed.workflowLifecycleInput, 'workflowLifecycleInput'), scopes, signal);
            const lifecycle = workflowLifecycleSummary(run);
            return { status: lifecycle.status, run, summary: lifecycle };
        }
        if (command === 'workflow store-submit-handoff')
            return { status: 'Accepted', ...await workflow.submitHandoff(store, revision, stepKey, attempt, scopes, signal) };
        if (command === 'workflow store-confirmed-source')
            return { status: 'Ready', source: await workflow.confirmedSource(store, revision, stepKey, attempt, scopes, signal) };
        if (command === 'workflow store-simulation-handoff')
            return { status: 'Accepted', ...await workflow.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
        if (command === 'workflow store-restore') {
            const restored = await workflow.restorePrepared(store, revision, stepKey, attempt, scopes, signal);
            return { ...summary(restored.run), request: restored.request, nativeSubmit: restored.input.nativeSaveContractHash !== undefined, formalIdentity: null };
        }
        const source = required(fixed.workflowSource, 'workflowSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'workflowSource');
        const catalog = new LocalResourceCatalog(source), parent = required(fixed.workflowParentApp, 'workflowParentApp');
        const native = command === 'workflow store-prepare-native-create' || command === 'workflow store-prepare-native-rename';
        const mode = native ? 'Native' : 'Simulation';
        const run = command.endsWith('create')
            ? await workflow.prepareCreate(store, revision, stepKey, attempt, catalog, parent, required(fixed.workflowReads, 'workflowReads'), required(fixed.workflowCreateInput, 'workflowCreateInput'), scopes, signal, mode)
            : await workflow.prepareRename(store, revision, stepKey, attempt, catalog, parent, required(fixed.workflowRenameInput, 'workflowRenameInput'), scopes, signal, mode);
        return { ...summary(run), nativeSubmit: native, formalIdentity: null };
    }
    if (command.startsWith('workflow ')) {
        if (command === 'workflow compile-expression')
            return executeStandaloneWorkflowExpression(input, release, signal);
        if (command === 'workflow prepare') {
            requireValue(release, 'WorkflowPublicationRequired', 'release');
            return { status: 'Ready', saved: false, storeRoutes: approvalStoreRoutes(release),
                workflow: await preparePublishedApprovalWorkflow(currentCliResourceCatalog(release), input.workflowInput, signal) };
        }
        if (release)
            assertCliRelease(release, command, input);
        if (command === 'workflow initialize-definition' || command === 'workflow validate-formula') {
            const source = required(input.workflowSource, 'workflowSource'), scopes = required(input.workflowAllowedScopes, 'workflowAllowedScopes');
            const catalog = new LocalResourceCatalog(source);
            if (command === 'workflow initialize-definition')
                return { status: 'Ready',
                    definition: await initializeCurrentWorkflowDefinition(catalog, scopes, required(input.workflowInitialization, 'workflowInitialization'), signal), nativeSubmit: false };
            const formula = required(input.workflowFormula, 'workflowFormula');
            exact(formula, ['expressionJson', 'frames', 'state'], [], 'workflowFormula');
            const validation = await evaluateCurrentWorkflowFormula(catalog, scopes, formula.expressionJson, formula.frames, formula.state, signal);
            return { status: validation.accepted ? 'Ready' : 'Failed', validation, nativeSubmit: false };
        }
        const workflow = new NativeWorkflowAdapter(required(input.workflowConnection, 'workflowConnection'), release, hostServices.workflow);
        if (command === 'workflow capabilities')
            return { status: 'Ready', ...workflow.capabilities(), storeRoutes: approvalStoreRoutes(release) };
        if (command === 'workflow submit-handoff')
            return workflow.submitHandoff();
        const source = required(input.workflowSource, 'workflowSource'), scopes = required(input.workflowAllowedScopes, 'workflowAllowedScopes');
        const resourceCatalog = new LocalResourceCatalog({ lock: source.lock, releaseDirectory: source.releaseDirectory });
        if (command === 'workflow prepare-definition')
            return { status: 'Ready', nativeSubmit: false, formalIdentity: null,
                definition: await workflow.prepareCreate(resourceCatalog, required(input.workflowReads, 'workflowReads'), required(input.workflowDefinitionInput, 'workflowDefinitionInput'), scopes, signal) };
        const preparation = command === 'workflow prepare-native-create'
            ? await workflow.prepareNativeCreateContext(resourceCatalog, required(input.workflowReads, 'workflowReads'), required(input.workflowCreateInput, 'workflowCreateInput'), scopes, signal)
            : command === 'workflow prepare-native-rename'
                ? await workflow.prepareNativeRenameContext(resourceCatalog, required(input.workflowRenameInput, 'workflowRenameInput'), scopes, signal)
                : await workflow.restoreNativeContext(resourceCatalog, required(input.workflowPreparation, 'workflowPreparation'), scopes, signal);
        return { status: 'Ready', nativeSubmit: false, formalIdentity: null, preparation };
    }
    if (command.startsWith('agent ') || command.startsWith('copilot ')) {
        if (command.includes(' store-')) {
            requireValue(release, 'AkAgentPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
            const isAgent = command.startsWith('agent '), identity = required(input.identity, 'identity');
            const agent = isAgent ? new NativeAgentStoreAdapter(identity, release) : new NativeCopilotStoreAdapter(identity, release);
            if (command.endsWith('store-capabilities'))
                return { status: 'Ready', ...agent.capabilities() };
            const store = await openStore(input.directory);
            const revision = required(input.revision, 'revision'), scopes = required(input.akAgentAllowedScopes, 'akAgentAllowedScopes');
            if (command.endsWith('store-save-dispatch-gate'))
                return { status: 'Ready', ...await agent.saveDispatchGate(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command.endsWith('store-accept-save-response'))
                return { status: 'Observed', ...await agent.acceptSaveResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            if (command.endsWith('store-claim-simulation'))
                return { status: 'Ready', ...await agent.claimSimulation(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command.endsWith('store-dispatch-gate'))
                return agent.dispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command.endsWith('store-accept-simulated-response'))
                return { status: 'Observed', ...await agent.acceptSimulatedResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
            if (command.endsWith('store-save-handoff'))
                return { status: 'Accepted', ...await agent.saveHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command.endsWith('store-confirmed-save'))
                return { status: 'Ready', submission: await agent.confirmedSave(store, revision, stepKey, attempt, scopes, signal) };
            if (command.endsWith('store-simulation-handoff'))
                return { status: 'Accepted', ...await agent.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command.endsWith('store-restore'))
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null, request: await agent.restorePrepared(store, revision, stepKey, attempt, scopes, signal) };
            const source = required(input.akAgentSource, 'akAgentSource');
            exact(source, ['releaseDirectory', 'lock'], [], 'akAgentSource');
            const resourceCatalog = new LocalResourceCatalog(source), parent = required(input.akAgentParentApp, 'akAgentParentApp');
            if (command.endsWith('store-prepare-save-create') || command.endsWith('store-prepare-save-update')) {
                const p = required(input.akAgentSaveInput, 'akAgentSaveInput');
                requireValue(p.kind === (command.endsWith('-create') ? 'AkAgentSaveCreate' : 'AkAgentSaveUpdate'), 'AkAgentSaveCommandMismatch', 'kind');
                return { status: 'Prepared', nativeSubmit: true, run: await agent.prepareSave(store, revision, stepKey, attempt, resourceCatalog, parent, p, scopes, signal) };
            }
            const run = agent instanceof NativeAgentStoreAdapter
                ? await agent.prepareUpdate(store, revision, stepKey, attempt, resourceCatalog, parent, required(input.agentUpdateInput, 'agentUpdateInput'), scopes, signal)
                : await agent.prepareUpdate(store, revision, stepKey, attempt, resourceCatalog, parent, required(input.copilotUpdateInput, 'copilotUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run };
        }
        const isAgent = command.startsWith('agent '), connection = required(input.akAgentConnection, 'akAgentConnection');
        const adapter = isAgent ? new NativeAgentAdapter(connection, logger) : new NativeCopilotAdapter(connection, logger);
        if (command.endsWith('capabilities'))
            return { status: 'Ready', ...adapter.capabilities() };
        if (command.endsWith('submit-handoff'))
            return adapter.submitHandoff();
        const source = required(input.akAgentSource, 'akAgentSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'akAgentSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.akAgentAllowedScopes, 'akAgentAllowedScopes');
        if (command.endsWith('restore-preparation'))
            return { status: 'Ready', nativeSubmit: false, formalIdentity: null,
                snapshot: await adapter.restorePreparation(resourceCatalog, required(input.akAgentSnapshot, 'akAgentSnapshot'), scopes, signal) };
        if (command.endsWith('-snapshot')) {
            const snapshot = adapter instanceof NativeAgentAdapter
                ? command.includes('prepare-create') ? await adapter.prepareCreateSnapshot(resourceCatalog, required(input.agentCreateInput, 'agentCreateInput'), scopes, signal)
                    : await adapter.prepareUpdateSnapshot(resourceCatalog, required(input.agentUpdateInput, 'agentUpdateInput'), scopes, signal)
                : command.includes('prepare-create') ? await adapter.prepareCreateSnapshot(resourceCatalog, required(input.copilotCreateInput, 'copilotCreateInput'), scopes, signal)
                    : await adapter.prepareUpdateSnapshot(resourceCatalog, required(input.copilotUpdateInput, 'copilotUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'Ready', nativeSubmit: false, formalIdentity: null, snapshot };
        }
        const result = adapter instanceof NativeAgentAdapter
            ? command.endsWith('prepare-create') ? await adapter.prepareOfflineCreate(resourceCatalog, required(input.agentCreateInput, 'agentCreateInput'), scopes, signal)
                : await adapter.prepareOfflineUpdate(resourceCatalog, required(input.agentUpdateInput, 'agentUpdateInput'), scopes, signal)
            : command.endsWith('prepare-create') ? await adapter.prepareOfflineCreate(resourceCatalog, required(input.copilotCreateInput, 'copilotCreateInput'), scopes, signal)
                : await adapter.prepareOfflineUpdate(resourceCatalog, required(input.copilotUpdateInput, 'copilotUpdateInput'), scopes, signal);
        signal?.throwIfAborted();
        return result;
    }
    if (command.startsWith('dashboard ')) {
        if (command.startsWith('dashboard store-')) {
            requireValue(release, 'DashboardPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
            const report = new NativeDashboardStoreAdapter(required(input.identity, 'identity'), release);
            if (command === 'dashboard store-capabilities')
                return { status: 'Ready', ...report.capabilities() };
            const store = await openStore(input.directory);
            const revision = required(input.revision, 'revision'), scopes = required(input.dashboardAllowedScopes, 'dashboardAllowedScopes');
            if (command === 'dashboard store-save-dispatch-gate')
                return { status: 'Ready', ...await report.saveDispatchGate(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'dashboard store-accept-save-response')
                return { status: 'Observed', ...await report.acceptSaveResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            if (command === 'dashboard store-claim-simulation')
                return { status: 'Ready', ...await report.claimSimulation(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'dashboard store-dispatch-gate')
                return report.dispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command === 'dashboard store-accept-simulated-response')
                return { status: 'Observed', ...await report.acceptSimulatedResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
            if (command === 'dashboard store-save-handoff')
                return { status: 'Accepted', ...await report.saveHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'dashboard store-confirmed-save')
                return { status: 'Ready', confirmed: await report.confirmedSave(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'dashboard store-simulation-handoff')
                return { status: 'Accepted', ...await report.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'dashboard store-restore')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null, request: await report.restorePrepared(store, revision, stepKey, attempt, scopes, signal) };
            const source = required(input.dashboardSource, 'dashboardSource');
            exact(source, ['releaseDirectory', 'lock'], [], 'dashboardSource');
            if (command === 'dashboard store-prepare-save-create' || command === 'dashboard store-prepare-save-update') {
                const p = required(input.dashboardSaveInput, 'dashboardSaveInput');
                requireValue(p.kind === (command.endsWith('-create') ? 'DashboardSaveCreate' : 'DashboardSaveUpdate'), 'DashboardSaveCommandMismatch', 'kind');
                return { status: 'Prepared', nativeSubmit: true, run: await report.prepareSave(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.dashboardParentApp, 'dashboardParentApp'), p, scopes, signal) };
            }
            return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run: await report.prepareUpdate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.dashboardParentApp, 'dashboardParentApp'), required(input.dashboardNativeInput, 'dashboardNativeInput'), scopes, signal) };
        }
        const report = new NativeDashboardAdapter(required(input.dashboardConnection, 'dashboardConnection'), logger);
        if (command === 'dashboard capabilities')
            return { status: 'Ready', ...report.capabilities() };
        if (command === 'dashboard submit-handoff')
            return report.submitHandoff();
        const source = required(input.dashboardSource, 'dashboardSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'dashboardSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.dashboardAllowedScopes, 'dashboardAllowedScopes');
        if (command === 'dashboard restore-preparation')
            return { status: 'PreparedSnapshot', nativeSubmit: false,
                snapshot: await report.restorePreparation(resourceCatalog, required(input.dashboardSnapshot, 'dashboardSnapshot'), scopes, signal) };
        if (command === 'dashboard prepare-native-update')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.prepareNativeUpdateContext(resourceCatalog, required(input.dashboardNativeInput, 'dashboardNativeInput'), scopes, signal) };
        if (command === 'dashboard restore-native-context')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.restoreNativeContext(resourceCatalog, required(input.dashboardPreparation, 'dashboardPreparation'), scopes, signal) };
        if (command === 'dashboard prepare-create-snapshot' || command === 'dashboard prepare-update-snapshot') {
            const snapshot = command === 'dashboard prepare-create-snapshot'
                ? await report.prepareCreateSnapshot(resourceCatalog, required(input.dashboardCreateInput, 'dashboardCreateInput'), scopes, signal)
                : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required(input.dashboardUpdateInput, 'dashboardUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'PreparedSnapshot', nativeSubmit: false, snapshot };
        }
        const prepared = command === 'dashboard prepare-create'
            ? await report.prepareOfflineCreate(resourceCatalog, required(input.dashboardCreateInput, 'dashboardCreateInput'), scopes, signal)
            : await report.prepareOfflineUpdate(resourceCatalog, required(input.dashboardUpdateInput, 'dashboardUpdateInput'), scopes, signal);
        signal?.throwIfAborted();
        return { status: 'OfflineCandidate', prepared };
    }
    if (command === 'data-report graph-source-preflight') {
        return { status: 'Ready', ...inspectDataReportGraphSource(required(input.response, 'response')), remoteWrite: false };
    }
    if (command.startsWith('data-report ')) {
        if (command.startsWith('data-report publication-')) {
            requireValue(release, 'DataReportPublicationRequired', 'verifiedPluginRelease');
            if (command === 'data-report publication-contracts')
                return { status: 'Ready', contracts: DATA_REPORT_PUBLICATION_CONTRACTS };
            const identity = required(input.identity, 'identity'), target = required(input.dataReportPublicationTarget, 'dataReportPublicationTarget');
            const publication = new DataReportPublicationStore(await openStore(input.directory));
            if (command === 'data-report publication-status') {
                const record = await publication.status(identity, target);
                return record ? { ...record, status: record.result.status } : { status: 'NotClaimed' };
            }
            if (command === 'data-report publication-accept') {
                const record = await publication.accept(identity, target, required(input.dataReportPublicationActionRef, 'dataReportPublicationActionRef'), required(input.dataReportPublicationRequestHash, 'dataReportPublicationRequestHash'), required(input.response, 'response'));
                return { ...record, status: record.result.status };
            }
            const revision = required(input.revision, 'revision'), read = required(input.dataReportPublicationRead, 'dataReportPublicationRead');
            if (command === 'data-report publication-prepare')
                return { status: 'Prepared', preparation: await publication.prepare(identity, revision, target, read) };
            const record = await publication.claim(identity, revision, target, read, required(input.dataReportPublicationRequestHash, 'dataReportPublicationRequestHash'), signal);
            return { status: 'Ready', ...record, nativeInvocation: { toolName: 'appbuilder_component_publish', arguments: record.call.arguments } };
        }
        if (command === 'data-report prepare-graph-save') {
            const source = required(input.dataReportSource, 'dataReportSource');
            const prepared = await prepareCurrentDataReportGraphSave(new LocalResourceCatalog(source), required(input.dataReportGraphSaveInput, 'dataReportGraphSaveInput'), required(input.dataReportAllowedScopes, 'dataReportAllowedScopes'), signal);
            return { status: 'OfflineNativeCandidate', nativeSubmit: false, prepared };
        }
        if (command === 'data-report prepare-graph') {
            const source = required(input.dataReportSource, 'dataReportSource');
            const result = await prepareCurrentDataReportGraph(new LocalResourceCatalog(source), required(input.dataReportGraphInput, 'dataReportGraphInput'), required(input.dataReportAllowedScopes, 'dataReportAllowedScopes'), signal);
            return { status: result.valid ? 'Ready' : 'Failed', nativeSubmit: false, result };
        }
        if (command.startsWith('data-report store-')) {
            requireValue(release, 'DataReportPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
            const report = new NativeDataReportStoreAdapter(required(input.identity, 'identity'), release);
            if (command === 'data-report store-capabilities')
                return { status: 'Ready', ...report.capabilities() };
            const store = await openStore(input.directory);
            const revision = required(input.revision, 'revision'), scopes = required(input.dataReportAllowedScopes, 'dataReportAllowedScopes');
            if (command === 'data-report store-draft-dispatch-gate')
                return { status: 'Ready', ...await report.draftDispatchGate(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'data-report store-accept-draft-response')
                return { status: 'Observed', ...await report.acceptDraftResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            if (command === 'data-report store-claim-simulation')
                return { status: 'Ready', ...await report.claimSimulation(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'data-report store-dispatch-gate')
                return report.dispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command === 'data-report store-accept-simulated-response')
                return { status: 'Observed', ...await report.acceptSimulatedResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
            if (command === 'data-report store-draft-handoff')
                return { status: 'Accepted', ...await report.draftHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'data-report store-confirmed-draft')
                return { status: 'Ready', confirmed: await report.confirmedDraft(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'data-report store-simulation-handoff')
                return { status: 'Accepted', ...await report.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'data-report store-restore')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null, request: await report.restorePrepared(store, revision, stepKey, attempt, scopes, signal) };
            const source = required(input.dataReportSource, 'dataReportSource');
            exact(source, ['releaseDirectory', 'lock'], [], 'dataReportSource');
            if (command === 'data-report store-prepare-draft-create' || command === 'data-report store-prepare-draft-rename') {
                const p = required(input.dataReportDraftInput, 'dataReportDraftInput');
                requireValue(p.kind === (command.endsWith('-create') ? 'DataReportDraftCreate' : 'DataReportDraftRename'), 'DataReportDraftCommandMismatch', 'kind');
                return { status: 'Prepared', nativeSubmit: true, run: await report.prepareDraft(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.dataReportParentApp, 'dataReportParentApp'), p, scopes, signal) };
            }
            if (command === 'data-report store-prepare-parent-create' || command === 'data-report store-prepare-parent-rename') {
                const preparation = required(input.dataReportParentInput, 'dataReportParentInput');
                requireValue(preparation.kind === (command.endsWith('-create') ? 'DataReportParentCreate' : 'DataReportParentRename'), 'DataReportParentCommandMismatch', 'kind');
                return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run: await report.prepareParent(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.dataReportParentApp, 'dataReportParentApp'), preparation, scopes, signal) };
            }
            return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run: await report.prepareUpdate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.dataReportParentApp, 'dataReportParentApp'), required(input.dataReportNativeInput, 'dataReportNativeInput'), scopes, signal) };
        }
        const report = new NativeDataReportAdapter(required(input.dataReportConnection, 'dataReportConnection'), logger);
        if (command === 'data-report capabilities')
            return { status: 'Ready', ...report.capabilities() };
        if (command === 'data-report submit-handoff')
            return report.submitHandoff();
        const source = required(input.dataReportSource, 'dataReportSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'dataReportSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.dataReportAllowedScopes, 'dataReportAllowedScopes');
        if (command === 'data-report prepare-parent-create' || command === 'data-report prepare-parent-rename') {
            const preparation = required(input.dataReportParentInput, 'dataReportParentInput');
            requireValue(preparation.kind === (command.endsWith('-create') ? 'DataReportParentCreate' : 'DataReportParentRename'), 'DataReportParentCommandMismatch', 'kind');
            return { status: 'PreparedParentContext', nativeSubmit: false, context: await report.prepareParentContext(resourceCatalog, preparation, scopes, signal) };
        }
        if (command === 'data-report restore-parent-context')
            return { status: 'PreparedParentContext', nativeSubmit: false,
                context: await report.restoreParentContext(resourceCatalog, required(input.dataReportParentContext, 'dataReportParentContext'), scopes, signal) };
        if (command === 'data-report restore-preparation')
            return { status: 'PreparedSnapshot', nativeSubmit: false,
                snapshot: await report.restorePreparation(resourceCatalog, required(input.dataReportSnapshot, 'dataReportSnapshot'), scopes, signal) };
        if (command === 'data-report prepare-native-update')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.prepareNativeUpdateContext(resourceCatalog, required(input.dataReportNativeInput, 'dataReportNativeInput'), scopes, signal) };
        if (command === 'data-report restore-native-context')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.restoreNativeContext(resourceCatalog, required(input.dataReportPreparation, 'dataReportPreparation'), scopes, signal) };
        if (command === 'data-report prepare-create-snapshot' || command === 'data-report prepare-update-snapshot') {
            const snapshot = command === 'data-report prepare-create-snapshot'
                ? await report.prepareCreateSnapshot(resourceCatalog, required(input.dataReportCreateInput, 'dataReportCreateInput'), scopes, signal)
                : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required(input.dataReportUpdateInput, 'dataReportUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'PreparedSnapshot', nativeSubmit: false, snapshot };
        }
        const prepared = command === 'data-report prepare-create'
            ? await report.prepareOfflineCreate(resourceCatalog, required(input.dataReportCreateInput, 'dataReportCreateInput'), scopes, signal)
            : await report.prepareOfflineUpdate(resourceCatalog, required(input.dataReportUpdateInput, 'dataReportUpdateInput'), scopes, signal);
        signal?.throwIfAborted();
        return { status: 'OfflineCandidate', prepared };
    }
    if (command.startsWith('form-report ')) {
        if (command.startsWith('form-report store-')) {
            requireValue(release, 'ReportPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
            const report = new NativeFormReportStoreAdapter(required(input.identity, 'identity'), release);
            if (command === 'form-report store-capabilities')
                return { status: 'Ready', ...report.capabilities() };
            const store = await openStore(input.directory);
            const revision = required(input.revision, 'revision'), scopes = required(input.formReportAllowedScopes, 'formReportAllowedScopes');
            if (command === 'form-report store-draft-dispatch-gate')
                return report.draftDispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command === 'form-report store-accept-draft-response')
                return { status: 'Observed', ...await report.acceptDraftResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            if (command === 'form-report store-claim-simulation')
                return { status: 'Ready', ...await report.claimSimulation(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'form-report store-dispatch-gate')
                return report.dispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command === 'form-report store-accept-simulated-response')
                return { status: 'Observed', ...await report.acceptSimulatedResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
            if (command === 'form-report store-draft-handoff')
                return { status: 'Accepted', ...await report.draftHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'form-report store-confirmed-draft')
                return { status: 'Ready', source: await report.confirmedDraft(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'form-report store-simulation-handoff')
                return { status: 'Accepted', ...await report.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'form-report store-restore')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null, request: await report.restorePrepared(store, revision, stepKey, attempt, scopes, signal) };
            const source = required(input.formReportSource, 'formReportSource');
            exact(source, ['releaseDirectory', 'lock'], [], 'formReportSource');
            if (command === 'form-report store-prepare-status-repair')
                return { status: 'Prepared', nativeSubmit: true, run: await report.prepareStatusRepair(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.formReportParentApp, 'formReportParentApp'), required(input.formReportStatusRepairInput, 'formReportStatusRepairInput'), scopes, signal) };
            if (command === 'form-report store-prepare-draft-create')
                return { status: 'Prepared', nativeSubmit: true, formalIdentity: null, run: await report.prepareDraftCreate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.formReportParentApp, 'formReportParentApp'), required(input.formReportDraftCreateInput, 'formReportDraftCreateInput'), required(input.formReportDraftComponents, 'formReportDraftComponents'), required(input.formReportDraftAllocation, 'formReportDraftAllocation'), scopes, signal) };
            if (command === 'form-report store-prepare-draft-rename') {
                const rename = required(input.formReportDraftRenameInput, 'formReportDraftRenameInput');
                return { status: 'Prepared', nativeSubmit: true, formalIdentity: null, run: await report.prepareDraftRename(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.formReportParentApp, 'formReportParentApp'), rename.target, rename.baseline, rename.name, rename.confirmedCreate, rename.baselineRead, scopes, signal) };
            }
            if (command === 'form-report store-prepare-real-create' || command === 'form-report store-prepare-real-update') {
                const catalog = new LocalResourceCatalog(source), parent = required(input.formReportParentApp, 'formReportParentApp');
                const run = command === 'form-report store-prepare-real-create'
                    ? await report.prepareRealCreate(store, revision, stepKey, attempt, catalog, parent, required(input.formReportRealCreateInput, 'formReportRealCreateInput'), scopes, signal)
                    : await report.prepareRealUpdate(store, revision, stepKey, attempt, catalog, parent, required(input.formReportRealUpdateInput, 'formReportRealUpdateInput'), scopes, signal);
                signal?.throwIfAborted();
                return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run };
            }
            return { status: 'Prepared', nativeSubmit: false, formalIdentity: null, run: await report.prepareUpdate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.formReportParentApp, 'formReportParentApp'), required(input.formReportNativeInput, 'formReportNativeInput'), scopes, signal) };
        }
        const report = new NativeFormReportAdapter(required(input.formReportConnection, 'formReportConnection'), logger);
        if (command === 'form-report capabilities')
            return { status: 'Ready', ...report.capabilities() };
        if (command === 'form-report submit-handoff')
            return report.submitHandoff();
        const source = required(input.formReportSource, 'formReportSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'formReportSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.formReportAllowedScopes, 'formReportAllowedScopes');
        if (['form-report prepare-real-create', 'form-report prepare-real-update', 'form-report restore-real-context'].includes(command)) {
            const actual = new RealSourceFormReportAdapter(required(input.formReportConnection, 'formReportConnection'));
            const context = command === 'form-report restore-real-context'
                ? await actual.restoreContext(resourceCatalog, required(input.formReportRealContext, 'formReportRealContext'), scopes, signal)
                : command === 'form-report prepare-real-create'
                    ? await actual.prepareCreateContext(resourceCatalog, required(input.formReportRealCreateInput, 'formReportRealCreateInput'), scopes, signal)
                    : await actual.prepareUpdateContext(resourceCatalog, required(input.formReportRealUpdateInput, 'formReportRealUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'RealSourceCandidate', nativeSubmit: false, formalIdentity: null, context };
        }
        if (command === 'form-report restore-preparation')
            return { status: 'PreparedSnapshot', nativeSubmit: false,
                snapshot: await report.restorePreparation(resourceCatalog, required(input.formReportSnapshot, 'formReportSnapshot'), scopes, signal) };
        if (command === 'form-report prepare-native-update')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.prepareNativeUpdateContext(resourceCatalog, required(input.formReportNativeInput, 'formReportNativeInput'), scopes, signal) };
        if (command === 'form-report restore-native-context')
            return { status: 'OfflineNativeCandidate', nativeSubmit: false,
                context: await report.restoreNativeContext(resourceCatalog, required(input.formReportPreparation, 'formReportPreparation'), scopes, signal) };
        if (command === 'form-report prepare-create-snapshot' || command === 'form-report prepare-update-snapshot') {
            const snapshot = command === 'form-report prepare-create-snapshot'
                ? await report.prepareCreateSnapshot(resourceCatalog, required(input.formReportCreateInput, 'formReportCreateInput'), scopes, signal)
                : await report.prepareOfflineUpdateSnapshot(resourceCatalog, required(input.formReportUpdateInput, 'formReportUpdateInput'), scopes, signal);
            signal?.throwIfAborted();
            return { status: 'PreparedSnapshot', nativeSubmit: false, snapshot };
        }
        const prepared = command === 'form-report prepare-create'
            ? await report.prepareOfflineCreate(resourceCatalog, required(input.formReportCreateInput, 'formReportCreateInput'), scopes, signal)
            : await report.prepareOfflineUpdate(resourceCatalog, required(input.formReportUpdateInput, 'formReportUpdateInput'), scopes, signal);
        signal?.throwIfAborted();
        return { status: 'OfflineCandidate', prepared };
    }
    if (command.startsWith('scheduled ')) {
        if (command.startsWith('scheduled store-')) {
            requireValue(release, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
            const scheduled = new NativeScheduledWorkflowStoreAdapter(required(input.identity, 'identity'), release);
            if (command === 'scheduled store-capabilities')
                return { status: 'Ready', ...scheduled.capabilities() };
            const store = await openStore(input.directory);
            const revision = required(input.revision, 'revision'), scopes = required(input.scheduledAllowedScopes, 'scheduledAllowedScopes');
            if (command === 'scheduled store-draft-dispatch-gate')
                return { status: 'Ready', ...await scheduled.draftDispatchGate(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'scheduled store-accept-draft-response')
                return { status: 'Ready', ...await scheduled.acceptDraftResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            if (command === 'scheduled store-dispatch-gate')
                return scheduled.dispatchGate(store, revision, required(input.action, 'action'), scopes, signal);
            if (command === 'scheduled store-claim-simulation')
                return { status: 'Ready', ...await scheduled.claimSimulation(store, revision, required(input.action, 'action'), scopes, signal) };
            if (command === 'scheduled store-accept-simulated-response')
                return { status: 'Ready', ...await scheduled.acceptSimulatedResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'), scopes) };
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
            if (command === 'scheduled store-draft-handoff')
                return { status: 'Accepted', ...await scheduled.draftHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'scheduled store-confirmed-draft')
                return { status: 'Ready', source: await scheduled.confirmedDraft(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'scheduled store-simulation-handoff')
                return { status: 'Accepted', ...await scheduled.simulationHandoff(store, revision, stepKey, attempt, scopes, signal) };
            if (command === 'scheduled store-restore')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null, request: await scheduled.restorePrepared(store, revision, stepKey, attempt, scopes, signal) };
            const source = required(input.scheduledSource, 'scheduledSource');
            exact(source, ['releaseDirectory', 'lock'], [], 'scheduledSource');
            if (command === 'scheduled store-prepare-draft-create')
                return { status: 'Ready', nativeSubmit: true, formalIdentity: null,
                    run: await scheduled.prepareDraftCreate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.scheduledParentApp, 'scheduledParentApp'), required(input.scheduledCreateCarrierInput, 'scheduledCreateCarrierInput'), required(input.scheduledReads, 'scheduledReads'), required(input.scheduledAllocation, 'scheduledAllocation'), scopes, signal) };
            if (command === 'scheduled store-prepare-draft-rename')
                return { status: 'Ready', nativeSubmit: true, formalIdentity: null,
                    run: await scheduled.prepareDraftRename(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.scheduledParentApp, 'scheduledParentApp'), required(input.scheduledRenameInput, 'scheduledRenameInput'), required(input.scheduledConfirmedCreate, 'scheduledConfirmedCreate'), required(input.scheduledBaselineRead, 'scheduledBaselineRead'), scopes, signal) };
            if (command === 'scheduled store-prepare-create')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null,
                    run: await scheduled.prepareCreate(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.scheduledParentApp, 'scheduledParentApp'), required(input.scheduledCreateCarrierInput, 'scheduledCreateCarrierInput'), required(input.scheduledReads, 'scheduledReads'), scopes, signal) };
            if (command === 'scheduled store-prepare-carrier-rename')
                return { status: 'Ready', nativeSubmit: false, formalIdentity: null,
                    run: await scheduled.prepareCarrierRename(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.scheduledParentApp, 'scheduledParentApp'), required(input.scheduledRenameInput, 'scheduledRenameInput'), scopes, signal) };
            return { status: 'Ready', nativeSubmit: false, formalIdentity: null, run: await scheduled.prepareRename(store, revision, stepKey, attempt, new LocalResourceCatalog(source), required(input.scheduledParentApp, 'scheduledParentApp'), required(input.scheduledRenameInput, 'scheduledRenameInput'), scopes, signal) };
        }
        if (['scheduled prepare-native-create', 'scheduled prepare-native-carrier-rename', 'scheduled restore-construction'].includes(command)) {
            requireValue(release, 'ScheduledPublicationRequired', 'verifiedPluginRelease');
            assertCliRelease(release, command, input);
        }
        const scheduled = new NativeScheduledWorkflowAdapter(required(input.scheduledConnection, 'scheduledConnection'), logger, release);
        if (command === 'scheduled capabilities')
            return { status: 'Ready', ...scheduled.capabilities() };
        if (command === 'scheduled submit-handoff')
            return scheduled.submitHandoff();
        const source = required(input.scheduledSource, 'scheduledSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'scheduledSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.scheduledAllowedScopes, 'scheduledAllowedScopes');
        if (command === 'scheduled prepare-native-create')
            return { status: 'Ready', nativeSubmit: false,
                context: await scheduled.prepareNativeCreateContext(resourceCatalog, required(input.scheduledCreateCarrierInput, 'scheduledCreateCarrierInput'), required(input.scheduledReads, 'scheduledReads'), scopes, signal) };
        if (command === 'scheduled prepare-native-carrier-rename')
            return { status: 'Ready', nativeSubmit: false,
                context: await scheduled.prepareNativeCarrierRenameContext(resourceCatalog, required(input.scheduledRenameInput, 'scheduledRenameInput'), scopes, signal) };
        if (command === 'scheduled restore-construction')
            return { status: 'Ready', nativeSubmit: false,
                context: await scheduled.restoreConstructionContext(resourceCatalog, required(input.scheduledConstruction, 'scheduledConstruction'), scopes, signal) };
        if (command === 'scheduled prepare-native-rename')
            return { status: 'Ready', nativeSubmit: false,
                context: await scheduled.prepareNativeRenameContext(resourceCatalog, required(input.scheduledRenameInput, 'scheduledRenameInput'), scopes, signal) };
        if (command === 'scheduled restore-native-context')
            return { status: 'Ready', nativeSubmit: false,
                context: await scheduled.restoreNativeContext(resourceCatalog, required(input.scheduledPreparation, 'scheduledPreparation'), scopes, signal) };
        if (command === 'scheduled restore-preparation')
            return { status: 'Ready', nativeSubmit: false,
                snapshot: await scheduled.restorePreparation(resourceCatalog, required(input.scheduledSnapshot, 'scheduledSnapshot'), scopes, signal) };
        if (command.endsWith('-snapshot'))
            return { status: 'Ready', nativeSubmit: false, snapshot: command === 'scheduled prepare-create-snapshot'
                    ? await scheduled.prepareCreateSnapshot(resourceCatalog, required(input.scheduledReads, 'scheduledReads'), required(input.scheduledInput, 'scheduledInput'), scopes, signal)
                    : await scheduled.prepareOfflineUpdateSnapshot(resourceCatalog, required(input.scheduledTarget, 'scheduledTarget'), required(input.scheduledBaseline, 'scheduledBaseline'), scopes, signal) };
        const prepared = command === 'scheduled prepare-create'
            ? await scheduled.prepareCreate(resourceCatalog, required(input.scheduledReads, 'scheduledReads'), required(input.scheduledInput, 'scheduledInput'), scopes, signal)
            : await scheduled.prepareOfflineUpdate(resourceCatalog, required(input.scheduledTarget, 'scheduledTarget'), required(input.scheduledBaseline, 'scheduledBaseline'), scopes, signal);
        return { status: 'Ready', proof: 'OfflineHardValidatedCandidate', preparedScheduledWorkflow: prepared, nativeSubmit: false, issueIds: ['AUTO-011', 'AUTO-012'] };
    }
    if (command === 'document capabilities')
        return { status: 'Ready', ...new NativeDocumentLibraryAdapter(required(input.identity, 'identity'), logger, undefined, release).capabilities() };
    if (command.startsWith('app store-')) {
        const fixed = deepFreeze(structuredClone(input));
        requireValue(release, 'AppPublicationRequired', 'pluginRelease');
        assertCliRelease(release, command, fixed);
        const identity = required(fixed.identity, 'identity'), app = new NativeAppStoreAdapter(identity, release, logger);
        const store = await openStore(fixed.directory);
        if (command === 'app store-resolve-identity')
            return { status: 'Ready', nativeSubmit: false,
                ...await app.resolveIdentity(store, required(fixed.revision, 'revision'), required(fixed.stepKey, 'stepKey'), required(fixed.response, 'response')) };
        if (command === 'app store-confirmed-identity')
            return { status: 'Ready', formalIdentity: await app.confirmedApp(store, required(fixed.stepKey, 'stepKey')) };
        const revision = required(fixed.revision, 'revision'), scopes = required(fixed.appAllowedScopes, 'appAllowedScopes');
        if (command === 'app store-submit-handoff') {
            const handoff = await app.submitHandoff(store, revision, required(fixed.stepKey, 'stepKey'), required(fixed.attempt, 'attempt'), scopes, signal, fixed.response);
            return fixed.compactAppResult === true ? { status: 'Accepted', revision: handoff.run.revision, action: handoff.action }
                : { status: 'Accepted', ...handoff };
        }
        if (command === 'app store-dispatch-gate') {
            const claim = await app.dispatchGate(store, revision, required(fixed.action, 'action'), scopes, signal);
            return fixed.compactAppResult === true ? { status: 'Ready', revision: claim.run.revision, action: claim.action, call: claim.call }
                : { status: 'Ready', ...claim };
        }
        if (command === 'app store-accept-response')
            return { ...summary((await app.acceptResponse(store, revision, required(fixed.action, 'action'), required(fixed.response, 'response'), scopes)).run) };
        const source = required(fixed.appSource, 'appSource'), catalog = new LocalResourceCatalog(source), stepKey = required(fixed.stepKey, 'stepKey');
        let settings = fixed.appSettingsInput;
        if (command === 'app store-prepare-settings' && fixed.response !== undefined) {
            requireValue(settings && !Object.hasOwn(settings, 'baseline'), 'AppBaselineAmbiguous', 'appSettingsInput.baseline');
            const { baseline } = await app.resolveIdentity(store, revision, stepKey, fixed.response);
            settings = { ...settings, baseline };
        }
        const run = command === 'app store-prepare-create' ? await app.prepareCreate(store, revision, stepKey, catalog, required(fixed.appReads, 'appReads'), required(fixed.appCreateInput, 'appCreateInput'), scopes, signal)
            : command === 'app store-prepare-settings' ? await app.prepareSettings(store, revision, stepKey, catalog, required(settings, 'appSettingsInput'), scopes, signal)
                : await app.prepareResources(store, revision, stepKey, catalog, required(fixed.appResourceInput, 'appResourceInput'), required(fixed.appResourceBaseline, 'appResourceBaseline'), scopes, signal);
        return summary(run);
    }
    if (command.startsWith('app ') && !['app summary', 'app component-result'].includes(command)) {
        if (release)
            assertCliRelease(release, command, input);
        const app = new NativeAppAdapter(required(input.appConnection, 'appConnection'), logger, release);
        if (command === 'app capabilities')
            return { status: 'Ready', ...app.capabilities() };
        if (command === 'app submit-handoff')
            return app.submitHandoff();
        if (command === 'app bind-create-response')
            return { status: 'Ready', nativeSubmit: false,
                responseContext: app.bindCreateResponseContext(required(input.appPreparation, 'appPreparation'), required(input.appAction, 'appAction'), required(input.appAllowedScopes, 'appAllowedScopes'), signal) };
        if (command === 'app analyze-create-response')
            return { ...app.analyzeCreateResponse(required(input.appResponseContext, 'appResponseContext'), required(input.appAction, 'appAction'), required(input.response, 'response'), required(input.appAllowedScopes, 'appAllowedScopes'), signal) };
        const source = required(input.appSource, 'appSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'appSource');
        const resourceCatalog = new LocalResourceCatalog(source), scopes = required(input.appAllowedScopes, 'appAllowedScopes');
        if (command === 'app prepare-create-context' || command === 'app restore-create-context')
            return { status: 'Ready', nativeSubmit: false,
                preparationContext: command === 'app prepare-create-context'
                    ? await app.prepareCreateContext(resourceCatalog, required(input.appReads, 'appReads'), required(input.appCreateInput, 'appCreateInput'), scopes, signal)
                    : await app.restoreCreateContext(resourceCatalog, required(input.appPreparation, 'appPreparation'), scopes, signal) };
        if (command === 'app prepare-portal-settings')
            return { status: 'Ready', nativeSubmit: false,
                preparedPortal: await app.preparePortalSettings(resourceCatalog, required(input.portalSettingsInput, 'portalSettingsInput'), scopes, signal) };
        const prepared = command === 'app prepare-create' ? await app.prepareCreate(resourceCatalog, required(input.appReads, 'appReads'), required(input.appCreateInput, 'appCreateInput'), scopes, signal)
            : command === 'app prepare-settings' ? await app.prepareSettings(resourceCatalog, required(input.appSettingsInput, 'appSettingsInput'), scopes, signal)
                : await app.prepareResources(resourceCatalog, required(input.appResourceInput, 'appResourceInput'), required(input.appResourceBaseline, 'appResourceBaseline'), scopes, signal);
        return { status: 'Ready', proof: 'OfflineHardValidatedCandidateAndCodec', preparedApp: prepared, nativeSubmit: false, issueId: 'AUTO-008' };
    }
    if (command === 'builder form-compose') {
        return composeForm(required(input.formDesign, 'formDesign'), release ? currentCliResourceCatalog(release) : undefined, signal);
    }
    if (command === 'builder dashboard-layout') {
        requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
        return composeDashboardLayout(currentCliResourceCatalog(release), required(input.dashboardLayout, 'dashboardLayout'), signal);
    }
    if (command === 'builder control-styles') {
        requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
        return runControlStyles(currentCliResourceCatalog(release), input.controlStyle, signal);
    }
    if (command === 'builder validate-custom-code') {
        requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
        const request = exact(input.customCode, ['codeType', 'code'], [], 'customCode');
        requireValue(typeof request.codeType === 'string' && typeof request.code === 'string', 'InvalidCustomCodeInput', 'customCode');
        const validation = await validatePublishedCustomCode(currentCliResourceCatalog(release), request.codeType, request.code, signal);
        return { status: validation.valid ? 'Ready' : 'Failed', validation };
    }
    if (command === 'resources snapshot-create') {
        requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
        return { status: 'Ready', snapshot: await currentCliResourceSnapshot(release, required(input.builderAgentType, 'builderAgentType'), signal) };
    }
    if (command === 'builder profile' || command === 'resources') {
        requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
        const resourceCatalog = currentCliResourceCatalog(release);
        const agentType = required(input.builderAgentType, 'builderAgentType');
        if (command === 'builder profile') {
            const profile = await buildBuilderInstructionProfile(resourceCatalog, agentType, signal);
            // Preserve the catalog text and hashes. Embedded Agent tool names are not MCP registrations.
            const applicationHost = ['AppAgent', 'AppChatAgent', 'AppPlanAgent'].includes(agentType) ? {
                profileTools: 'EmbeddedBuilderOnly',
                settingsRead: 'appbuilder_application_get', resourcesRead: 'appbuilder_resource_list',
                ...(release.commands.includes('resources') ? { catalogCommand: 'resources' } : {}),
                settingsActions: (release.hostActions ?? []).filter(action => ['AppRoot/Update', 'AppResource/Save'].includes(action.id)),
            } : undefined;
            return { status: 'Ready', ...(applicationHost ? { applicationHost } : {}), content: profile.content, stateBackedContent: profile.stateBackedContent, manifest: profile.manifest };
        }
        const { allowedScopes } = await resourceCatalog.resolveInstruction(agentType, signal);
        const result = { status: 'Ready', release: resourceCatalog.lock };
        if (input.operation === 'list')
            return { ...result, page: await resourceCatalog.list(input.path ?? '', allowedScopes, signal, input.page) };
        if (input.operation === 'search')
            return { ...result, page: await resourceCatalog.search(required(input.query, 'query'), allowedScopes, signal, input.page) };
        if (input.operation === 'get') {
            const document = await resourceCatalog.get(required(input.path, 'path'), allowedScopes, signal);
            return { ...result, document, ...readBuilderControlSchemaBehavior(document) };
        }
        requireValue(input.operation === 'segment', 'UnknownResourceOperation', 'operation');
        return { ...result, segment: await resourceCatalog.getSegment(required(input.path, 'path'), allowedScopes, input.offset ?? 0, input.length ?? 4096, signal) };
    }
    const selectedHost = release?.host ?? input.host?.connection.host;
    const adapter = selectedHost === 'workbuddy' ? new NativeFileHostAdapter('workbuddy', input.host)
        : selectedHost === 'claude' ? new ClaudeCodeHostAdapter(input.host)
            : new CodexHostAdapter(input.host);
    if (command === 'capabilities')
        return { status: 'Ready', local: ['capabilities', 'resources', 'run init/status/resume/cancel/new-attempt', 'view prepare', 'prepared/read/submit handoff', 'accept-receipt', 'diagnostics status/logs/export'], host: adapter.capabilities(),
            realCodec: 'unsupported', subAgents: 'unavailable', unknownManualUnlock: 'unsupported', postSuccessReadback: false, performanceLimits: false };
    if (command.startsWith('bundle ')) {
        if (release)
            assertCliRelease(release, command, input);
        const bundle = new NativeWorkflowBundleAdapter(required(input.bundleConnection, 'bundleConnection'), logger, release);
        if (command === 'bundle capabilities')
            return { status: 'Ready', ...bundle.capabilities() };
        if (command === 'bundle submit-handoff')
            return bundle.submitHandoff();
        const source = required(input.bundleSource, 'bundleSource');
        exact(source, ['releaseDirectory', 'lock'], [], 'bundleSource');
        const resourceCatalog = new LocalResourceCatalog(source);
        if (command !== 'bundle prepare') {
            const scopes = required(input.bundleAllowedScopes, 'bundleAllowedScopes');
            const preparation = command === 'bundle prepare-native-create'
                ? await bundle.prepareNativeCreateContext(resourceCatalog, required(input.bundleReads, 'bundleReads'), required(input.bundleNativeCreateInput, 'bundleNativeCreateInput'), scopes, signal)
                : command === 'bundle prepare-native-title-update'
                    ? await bundle.prepareNativeTitleUpdateContext(resourceCatalog, required(input.bundleNativeTitleInput, 'bundleNativeTitleInput'), scopes, signal)
                    : await bundle.restoreNativeContext(resourceCatalog, required(input.bundlePreparation, 'bundlePreparation'), scopes, signal);
            return { status: 'Ready', nativeSubmit: false, formalIdentity: null, preparation };
        }
        const prepared = await bundle.prepareCreate(resourceCatalog, required(input.bundleReads, 'bundleReads'), required(input.bundleInput, 'bundleInput'), required(input.bundleAllowedScopes, 'bundleAllowedScopes'), signal);
        return { status: 'Ready', proof: 'OfflineHardValidatedCandidate', preparedBundle: prepared, nativeSubmit: false };
    }
    const environment = release?.environment ?? input.environment ?? input.identity?.environment ?? input.host?.connection.environment ?? 'uat';
    if (command === 'list create-preflight') {
        return listCreatePreflight(required(input.listPlan, 'listPlan'), required(input.listDefaultOperations, 'listDefaultOperations'), input.listPreflightContracts);
    }
    if (command === 'diagnostics logs') {
        await logger.flush();
        return { status: 'Ready', ...await diagnosticLogs(projectRoot, environment, input.diagnostics) };
    }
    const directory = resolve(input.directory ?? join(projectRoot, '.ai-builder/shared-builder/local'));
    const inside = relative(join(projectRoot, '.ai-builder'), directory);
    requireValue(inside !== '' && !inside.startsWith('..'), 'StorePathEscape', 'directory');
    const store = await openStore(directory);
    if (release && input.runId)
        assertCliRelease(release, command, { identity: (await store.loadRun(input.runId)).identity });
    if (command === 'app summary' || command === 'app component-result') {
        const coordinator = new AppCoordinator(store, required(input.appConnection, 'appConnection'), required(input.appPlan, 'appPlan'));
        if (command === 'app summary')
            return coordinator.summary();
        return { status: 'Ready', component: await coordinator.componentResult(required(input.stepKey, 'stepKey'), required(input.runId, 'runId'), required(input.childStepKey, 'childStepKey'), required(input.attempt, 'attempt')) };
    }
    if (command === 'diagnostics status')
        return { status: 'Ready', ...diagnosticStatus(logger), storeDirectory: directory,
            writer: await store.writerOwner() ?? null, ...(input.runId ? { run: diagnosticRun(await store.loadRun(input.runId)) } : {}) };
    if (command === 'diagnostics export') {
        await logger.flush();
        return { status: 'Ready', ...await exportDiagnostics(projectRoot, environment, logger, input.diagnostics ?? {}, required(input.outputDirectory, 'outputDirectory'), input.runId ? await store.loadRun(input.runId) : undefined) };
    }
    if (command === 'run status')
        return summary(await store.loadRun(required(input.runId, 'runId')));
    const identity = required(input.identity, 'identity');
    if (command.startsWith('list ')) {
        const coordinator = new ListCoordinator(store, identity, required(input.listPlan, 'listPlan'));
        if (command === 'list continuation') {
            requireValue(release, 'VerifiedPluginPublicationRequired', 'release');
            return { ...await listCreateContinuation(coordinator, release, signal) };
        }
        if (command === 'list verify-create') {
            return verifyListCreate(coordinator, input.listReadback);
        }
        if (command === 'list init') {
            await coordinator.start();
            return { ...await coordinator.summary() };
        }
        if (command === 'list draft')
            return { status: 'Unsupported', ...coordinator.draft([]) };
        if (command === 'list next' || command === 'list summary')
            return { ...await coordinator.summary() };
        if (command === 'list fields')
            return { status: 'Ready', ...await coordinator.fields() };
        if (command === 'list form')
            return { status: 'Ready', ...await coordinator.form() };
        if (command === 'list notification-scope')
            return { status: 'Ready', ...await coordinator.notificationScope() };
        const selectedRevision = required(input.revision, 'revision');
        if (command === 'list prepare-standard-child') {
            requireValue(release && approvedPlan, 'ObjectPlanApprovalRequired', 'command');
            return prepareStandardListChild(coordinator, release, selectedRevision, input.listDefaultTitles, input.listChildReads, logger, signal);
        }
        if (command === 'list reconcile-create') {
            return new NativeBasicListAdapter(identity, coordinator.plan).reconcileCreate(store, selectedRevision, input.listCreateReadback);
        }
        if (command === 'list reconcile-default')
            return reconcileListDefault(coordinator, selectedRevision, required(input.stepKey, 'stepKey'), input.listDefaultReadback);
        if (command === 'list reconcile-fields')
            return reconcileListFields(coordinator, selectedRevision, input.listFieldsReadback);
        if (command === 'list claim-next')
            return claimNextListWrite(coordinator, selectedRevision, logger);
        if (command === 'list accept-next') {
            return acceptNextListWrite(coordinator, selectedRevision, required(input.action, 'action'), required(input.response, 'response'), logger, input.hostDurationMs);
        }
        if (command === 'list initialize-children') {
            if (release) {
                const upgrade = await listRunPreparationUpgrade(coordinator, release, selectedRevision);
                if (upgrade)
                    return { ...await coordinator.summary(), status: 'Unsupported', error: upgrade };
            }
            await coordinator.initializeChildren(selectedRevision, required(input.listMetadata, 'listMetadata'), required(input.listChildIdentities, 'listChildIdentities'));
            return { ...await coordinator.summary() };
        }
        if (['list prepare-create', 'list restore-create', 'list submit-handoff', 'list dispatch-gate', 'list accept-response'].includes(command)) {
            const root = new NativeBasicListAdapter(identity, coordinator.plan);
            if (command === 'list prepare-create') {
                const run = await root.prepare(store, selectedRevision, required(input.listCreateReads, 'listCreateReads'), required(input.snapshots, 'snapshots'));
                return { status: 'Ready', revision: run.revision, proof: 'HardValidatedFixedRequest', remoteWrite: false };
            }
            if (command === 'list restore-create')
                return { status: 'Ready', fixedRequest: await root.restorePrepared(store, selectedRevision), remoteWrite: false };
            if (command === 'list submit-handoff')
                return { status: 'Accepted', ...await root.submitHandoff(store, selectedRevision) };
            if (command === 'list dispatch-gate')
                return { status: 'Accepted', ...await root.dispatchGate(store, selectedRevision, required(input.action, 'action')) };
            return { status: 'Ready', ...await root.acceptResponse(store, selectedRevision, required(input.action, 'action'), required(input.response, 'response')) };
        }
        if (command === 'list child-context')
            return { status: 'Ready', context: await coordinator.childContext(selectedRevision, required(input.stepKey, 'stepKey'), required(input.attempt, 'attempt')) };
        if (['list bind-child-reads', 'list prepare-child', 'list restore-child'].includes(command)) {
            const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt'), restore = command === 'list restore-child';
            const child = await coordinator.childContext(selectedRevision, stepKey, attempt, restore ? 'Restore' : 'Prepare');
            const createsView = child.objectKind === 'View' && child.operation === 'Create';
            requireValue(!createsView || restore, 'ListViewCreateRequiresNativePrepare', stepKey);
            const plan = coordinator.plan, fieldAdapter = new NativeFieldsAdapter(identity, logger), viewAdapter = new NativeViewAdapter(identity, createsView ? 'create' : 'update', logger);
            const formAdapter = child.objectKind === 'Form' || child.objectKind === 'FormDisplay'
                ? new NativeFormAdapter(identity, child.objectKind === 'Form' ? child.operation === 'Create' ? 'form' : 'form-update' : 'display', logger, plan) : undefined;
            const notification = child.objectKind === 'Notification' ? new NativeNotificationAdapter(identity, 'create', plan, notificationAuthority()) : undefined;
            if (restore) {
                const request = await (child.objectKind === 'Fields' ? fieldAdapter : child.objectKind === 'View' ? viewAdapter : formAdapter ?? notification)
                    .restorePrepared(store, selectedRevision, stepKey, attempt);
                return { status: 'Ready', request, proof: 'HardValidatedFixedRequest', automaticReplay: false, automaticReadback: false };
            }
            const sources = required(input.snapshots, 'snapshots');
            const reads = required(input.listChildReads, 'listChildReads'), key = child.objectKind === 'FormDisplay' ? 'display' : child.objectKind.toLowerCase();
            exact(reads, [key], [], 'listChildReads');
            if (command === 'list bind-child-reads') {
                const bound = child.objectKind === 'Fields' ? await fieldAdapter.bindReads(store, selectedRevision, stepKey, attempt, required(reads.fields, 'fields'), sources)
                    : child.objectKind === 'View' ? await viewAdapter.bindListReads(store, selectedRevision, stepKey, attempt, required(reads.view, 'view'), sources, plan)
                        : formAdapter ? await formAdapter.bindReads(store, selectedRevision, stepKey, attempt, required(child.objectKind === 'Form' ? reads.form : reads.display, key), sources)
                            : await notification.bindReads(store, selectedRevision, stepKey, attempt, required(reads.notification, 'notification'), sources);
                return { status: 'Ready', ...bound, proof: 'NecessaryReadBinding', remoteRead: false };
            }
            const childInput = input.listChildInput ?? {};
            const inputKey = child.objectKind === 'Form' && child.operation === 'Create' ? 'formCreate' : key;
            exact(childInput, ['Form', 'View', 'Notification'].includes(child.objectKind) ? [inputKey] : [], [], 'listChildInput');
            const prepared = child.objectKind === 'Fields' ? await fieldAdapter.prepare(store, selectedRevision, stepKey, attempt, required(reads.fields, 'fields'), sources, plan.fields, plan.fields.map(({ fieldId, generatedIds, ...intent }) => intent))
                : child.objectKind === 'Form' ? child.operation === 'Create'
                    ? await formAdapter.prepareListCreate(store, selectedRevision, stepKey, attempt, required(reads.form, 'form'), sources, required(childInput.formCreate, 'formCreate'))
                    : await formAdapter.prepareUpdate(store, selectedRevision, stepKey, attempt, required(reads.form, 'form'), sources, required(childInput.form, 'form'))
                    : child.objectKind === 'FormDisplay' ? await formAdapter.prepareDisplay(store, selectedRevision, stepKey, attempt, required(reads.display, 'display'), sources, child.form.stepKey, child.form.attempt)
                        : child.objectKind === 'View' ? await viewAdapter.prepareListColumns(store, selectedRevision, stepKey, attempt, required(reads.view, 'view'), sources, required(childInput.view, 'view'), plan)
                            : await notification.prepareList(store, selectedRevision, stepKey, attempt, required(reads.notification, 'notification'), sources, required(childInput.notification, 'notification'));
            const saved = 'run' in prepared ? prepared.run : prepared;
            return { status: 'Ready', revision: saved.revision, stepKey, attempt, proof: 'HardValidatedFixedRequest', remoteWrite: false };
        }
        if (command === 'list resume')
            return { ...await coordinator.resume(selectedRevision) };
        if (command === 'list repair')
            return { ...await coordinator.repair(selectedRevision, required(input.stepKey, 'stepKey'), required(input.attempt, 'attempt')) };
        await coordinator.attachDefaults(selectedRevision, required(input.listMetadata, 'listMetadata'), input.listMissingViewId);
        return { ...await coordinator.summary() };
    }
    if (command === 'run init')
        return summary(await store.createRun(identity, required(input.steps, 'steps')));
    const revision = required(input.revision, 'revision');
    requireValue(Number.isSafeInteger(revision) && revision > 0, 'InvalidRevision', 'revision');
    if (command.startsWith('document ')) {
        const document = new NativeDocumentLibraryAdapter(identity, logger, undefined, release);
        if (command !== 'document accept-response')
            signal?.throwIfAborted();
        if (command === 'document dispatch-gate')
            return { status: 'Accepted', ...await document.dispatchGate(store, revision, required(input.action, 'action'), signal) };
        if (command === 'document accept-response') {
            const accepted = await document.acceptResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(accepted.run), ...accepted };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'document verify-create')
            return document.verifyCreate(store, revision, stepKey, attempt, input.documentReadback, signal);
        if (command === 'document restore-prepared')
            return { status: 'Ready', fixedRequest: await document.restorePrepared(store, revision, stepKey, attempt, signal), remoteWrite: false };
        if (command === 'document submit-handoff')
            return { status: 'Accepted', ...await document.submitHandoff(store, revision, stepKey, attempt, signal) };
        const snapshots = input.snapshots ?? (release ? [await currentDocumentSnapshotSource(release, signal)] : undefined);
        const prepared = await document.prepare(store, revision, stepKey, attempt, required(input.documentInput, 'documentInput'), required(input.documentReads, 'documentReads'), required(snapshots, 'snapshots'), signal);
        return { status: 'Ready', ...prepared, proof: 'HardValidatedFixedRequest', remoteWrite: false };
    }
    if (command.startsWith('notification ')) {
        if (command.startsWith('notification baseline-')) {
            const create = new NativeNotificationAdapter(identity, 'create', undefined, notificationAuthority()), key = required(input.createStepKey, 'createStepKey'), attempt = required(input.createAttempt, 'createAttempt');
            const confirmed = await create.confirmedNotification(store, key, attempt), run = await store.loadRun(identity.runId);
            requireValue(run.revision === revision, 'RevisionConflict', 'revision');
            requireValue(!run.cancelled || command === 'notification baseline-accept', 'RunCancelled', 'identity');
            const target = requireListTarget(run.steps.find(s => s.definition.stepKey === key).definition.target);
            const reader = new NotificationBaselineReader(required(input.baselineDirectory, 'baselineDirectory'), identity, store);
            if (command === 'notification baseline-prepare')
                return { status: 'Ready', readStep: await reader.prepare(confirmed, target, required(input.snapshot, 'snapshot')) };
            if (command === 'notification baseline-dispatch')
                return { status: 'Accepted', call: await reader.dispatch(confirmed) };
            const baseline = await reader.confirmed(confirmed).catch(() => undefined);
            requireValue(!baseline, 'BaselineReadAlreadySucceeded', 'read');
            const result = await reader.accept(confirmed, required(input.baselineAction, 'baselineAction'), required(input.response, 'response'));
            return { status: result.phase === 'Succeeded' ? 'Succeeded' : 'Unknown', readStep: result };
        }
        const notification = new NativeNotificationAdapter(identity, required(input.notificationOperation, 'notificationOperation'), undefined, notificationAuthority());
        if (command === 'notification accept-response') {
            const result = await notification.acceptResponse(store, required(input.revision, 'revision'), required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(result.run), duplicate: result.duplicate, callSucceeded: result.callSucceeded };
        }
        if (command === 'notification dispatch-gate') {
            const result = await notification.dispatchGate(store, required(input.revision, 'revision'), required(input.action, 'action'));
            return { ...summary(result.run), call: result.call, action: result.action };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'notification submit-handoff') {
            const result = await notification.submitHandoff(store, revision, stepKey, attempt);
            return { ...summary(result.run), action: result.action, payload: result.payload };
        }
        const reads = required(input.notificationReads, 'notificationReads'), sources = required(input.snapshots, 'snapshots');
        if (command === 'notification bind-reads') {
            const result = await notification.bindReads(store, revision, stepKey, attempt, reads, sources);
            return { ...summary(result.run), action: result.action };
        }
        const result = command === 'notification prepare' ? await notification.prepare(store, revision, stepKey, attempt, reads, sources, required(input.notificationInput, 'notificationInput'))
            : await notification.prepareUpdate(store, revision, stepKey, attempt, reads, sources, required(input.createStepKey, 'createStepKey'), required(input.createAttempt, 'createAttempt'), required(input.baselineDirectory, 'baselineDirectory'));
        return { ...summary(result.run), preparedNotification: result.prepared, fixedRequest: result.fixedRequest, proof: result.proof };
    }
    if (command.startsWith('public-form ')) {
        const form = new NativePublicFormAdapter(identity, command.includes('baseline-') ? 'create' : required(input.publicFormOperation, 'publicFormOperation'), logger);
        if (command === 'public-form capabilities')
            return { status: 'Ready', ...form.capabilities() };
        if (command.includes('baseline-')) {
            const create = await form.confirmedPublicForm(store, required(input.createStepKey, 'createStepKey'), required(input.createAttempt, 'createAttempt'));
            const reader = new PublicFormBaselineReader(required(input.baselineDirectory, 'baselineDirectory'), identity, store);
            if (command === 'public-form baseline-prepare')
                return { status: 'Ready', readStep: await reader.prepare(create, requireListTarget((await store.loadRun(identity.runId)).steps.find(s => s.definition.stepKey === create.stepKey).definition.target), required(input.snapshot, 'snapshot')) };
            if (command === 'public-form baseline-dispatch')
                return { status: 'Ready', call: await reader.dispatch(create) };
            const readStep = await reader.accept(create, required(input.publicFormBaselineAction, 'publicFormBaselineAction'), required(input.response, 'response'));
            return { status: readStep.phase === 'Succeeded' ? 'Ready' : 'Unknown', readStep };
        }
        if (command === 'public-form accept-response') {
            const result = await form.acceptResponse(store, required(input.revision, 'revision'), required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(result.run), duplicate: result.duplicate };
        }
        if (command === 'public-form dispatch-gate') {
            const result = await form.dispatchGate(store, required(input.revision, 'revision'), required(input.action, 'action'));
            return { ...summary(result.run), call: result.call, dispatch: result.dispatch };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'public-form submit-handoff') {
            const result = await form.submitHandoff(store, required(input.revision, 'revision'), stepKey, attempt);
            return { ...summary(result.run), action: result.action, payload: result.payload };
        }
        if (command === 'public-form restore-prepared')
            return { status: 'Ready', fixedRequest: await form.restorePrepared(store, required(input.revision, 'revision'), stepKey, attempt), remoteWrite: false };
        const reads = required(input.publicFormReads, 'publicFormReads'), sources = required(input.snapshots, 'snapshots');
        if (command === 'public-form bind-reads') {
            const result = await form.bindReads(store, required(input.revision, 'revision'), stepKey, attempt, reads, sources);
            return { ...summary(result.run), action: result.action };
        }
        let publicFormRevision = required(input.revision, 'revision');
        if (command === 'public-form prepare-update' && reads.existing !== undefined) {
            required(input.publicFormUpdateInput, 'publicFormUpdateInput');
            requireValue(input.createStepKey === undefined && input.createAttempt === undefined && input.baselineDirectory === undefined, 'UnexpectedPublicFormCreateDependency', 'publicFormReads.existing');
            const step = (await store.loadRun(identity.runId)).steps.find(item => item.definition.stepKey === stepKey);
            if (step && !currentAttempt(step).readAction) {
                const bound = await form.bindReads(store, publicFormRevision, stepKey, attempt, reads, sources);
                publicFormRevision = bound.run.revision;
            }
        }
        const result = command === 'public-form prepare'
            ? await form.prepare(store, publicFormRevision, stepKey, attempt, reads, sources, required(input.publicFormInput, 'publicFormInput'))
            : await form.prepareUpdate(store, publicFormRevision, stepKey, attempt, reads, sources, input.createStepKey, input.createAttempt, input.baselineDirectory, required(input.publicFormUpdateInput, 'publicFormUpdateInput'));
        return { ...summary(result.run), fixedRequest: result.fixedRequest };
    }
    if (command.startsWith('form ')) {
        if (release)
            assertCliRelease(release, command, input);
        const form = new NativeFormAdapter(identity, required(input.formOperation, 'formOperation'), logger, input.listPlan);
        if (command === 'form accept-response') {
            const result = await form.acceptResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(result.run), duplicate: result.duplicate, receiptSource: 'host-reported' };
        }
        if (command === 'form dispatch-gate') {
            const result = await form.dispatchGate(store, revision, required(input.action, 'action'));
            return { ...summary(result.run), action: result.action, call: result.call, dispatch: result.dispatch, authorization: result.authorization };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'form verify-readback')
            return form.verifyReadback(store, revision, stepKey, attempt, input.response);
        if (command === 'form restore-prepared')
            return { status: 'Ready', fixedRequest: await form.restorePrepared(store, revision, stepKey, attempt), remoteWrite: false };
        if (command === 'form submit-handoff') {
            const result = await form.submitHandoff(store, revision, stepKey, attempt);
            return { ...summary(result.run), action: result.action, payload: result.payload, dispatch: 'requires-one-time-native-gate' };
        }
        const reads = required(input.formReads, 'formReads'), sources = required(input.snapshots, 'snapshots');
        if (command === 'form bind-reads') {
            const result = await form.bindReads(store, revision, stepKey, attempt, reads, sources);
            return { ...summary(result.run), action: result.action, dispatch: 'none-already-host-observed' };
        }
        if (command === 'form prepare-existing-fields') {
            const result = await form.prepareExistingFields(store, revision, stepKey, attempt, reads, sources, required(input.existingFieldsFormInput, 'existingFieldsFormInput'));
            return { ...summary(result.run), preparedForm: result.prepared, fixedRequest: result.fixedRequest };
        }
        const result = command === 'form prepare-update'
            ? await form.prepareUpdate(store, revision, stepKey, attempt, reads, sources, required(input.formUpdateInput, 'formUpdateInput'))
            : command === 'form prepare'
                ? await form.prepare(store, revision, stepKey, attempt, reads, sources, required(input.formInput, 'formInput'))
                : await form.prepareDisplay(store, revision, stepKey, attempt, reads, sources, required(input.formStepKey, 'formStepKey'), required(input.formAttempt, 'formAttempt'));
        return { ...summary(result.run), preparedForm: result.prepared, fixedRequest: result.fixedRequest };
    }
    if (command.startsWith('fields ')) {
        const fields = new NativeFieldsAdapter(identity, logger);
        if (command === 'fields accept-response') {
            const result = await fields.acceptResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(result.run), duplicate: result.duplicate, confirmedFields: result.confirmedFields, receiptSource: 'host-reported' };
        }
        if (command === 'fields dispatch-gate') {
            const result = await fields.dispatchGate(store, revision, required(input.action, 'action'));
            return { ...summary(result.run), action: result.action, call: result.call, dispatch: result.dispatch, authorization: result.authorization };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'fields reconcile') {
            const recovered = await fields.reconcileUnknown(store, revision, stepKey, attempt, input.listFieldsReadback);
            return 'calls' in recovered ? recovered : { ...summary(recovered.run), duplicate: recovered.duplicate };
        }
        if (command === 'fields submit-handoff') {
            const result = await fields.submitHandoff(store, revision, stepKey, attempt);
            return { ...summary(result.run), action: result.action, payload: result.payload, dispatch: 'requires-one-time-native-gate' };
        }
        const reads = required(input.fieldsReads, 'fieldsReads'), sources = required(input.snapshots, 'snapshots');
        if (command === 'fields bind-reads') {
            const result = await fields.bindReads(store, revision, stepKey, attempt, reads, sources);
            return { ...summary(result.run), action: result.action, dispatch: 'none-already-host-observed' };
        }
        const result = await fields.prepare(store, revision, stepKey, attempt, reads, sources, required(input.additions, 'additions'), required(input.approved, 'approved'));
        return { ...summary(result.run), preparedFields: result.preparedFields, fixedRequest: result.fixedRequest, skippedFields: result.skippedFields };
    }
    if (command.startsWith('native ')) {
        const operation = ['native prepare-create', 'native prepare-layout-create'].includes(command) ? 'create'
            : ['native prepare-update', 'native prepare-layout-update'].includes(command) ? 'update'
                : command === 'native layout-neighbor-read-handoff' ? required(input.reads, 'reads').action.binding.operation === 'create' ? 'create' : 'update'
                    : required(input.nativeOperation, 'nativeOperation');
        const native = new NativeViewAdapter(identity, operation, logger);
        if (command === 'native layout-neighbor-read-handoff')
            return { status: 'Ready', ...await native.layoutNeighborReadHandoff(store, revision, required(input.reads, 'reads')) };
        if (command === 'native decode-read')
            return { status: 'Ready', context: await native.decodeReads(store, revision, required(input.reads, 'reads')), source: 'host-reported-response', authorization: 'none-from-file' };
        if (command === 'native accept-response') {
            const result = await native.acceptResponse(store, revision, required(input.action, 'action'), required(input.response, 'response'));
            return { ...summary(result.run), duplicate: result.duplicate, receiptSource: 'host-reported', execution: 'native-host-handoff' };
        }
        if (command === 'native dispatch-gate') {
            const result = await native.dispatchGate(store, revision, required(input.action, 'action'));
            return { ...summary(result.run), action: result.action, call: result.call, dispatch: result.dispatch, authorization: result.authorization };
        }
        const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
        if (command === 'native read-handoff' || command === 'native read-layout-handoff') {
            const result = await native.readHandoff(store, revision, stepKey, attempt, required(input.snapshots, 'snapshots'), command === 'native read-layout-handoff');
            return { ...summary(result.run), action: result.action, calls: result.calls, dispatch: result.dispatch };
        }
        if (command === 'native submit-handoff') {
            const result = await native.submitHandoff(store, revision, stepKey, attempt);
            return { ...summary(result.run), action: result.action, payload: result.payload, dispatch: 'requires-one-time-native-gate' };
        }
        const reads = required(input.reads, 'reads'), sources = required(input.snapshots, 'snapshots');
        const run = command === 'native prepare-create'
            ? await native.prepareCreate(store, revision, stepKey, attempt, required(input.viewInput, 'viewInput'), reads, sources)
            : command === 'native prepare-layout-create'
                ? await native.prepareLayoutCreate(store, revision, stepKey, attempt, required(input.viewInput, 'viewInput'), reads, sources)
                : command === 'native prepare-layout-update'
                    ? await native.prepareLayoutUpdate(store, revision, stepKey, attempt, required(input.viewLayoutUpdateInput, 'viewLayoutUpdateInput'), reads, sources)
                    : await native.prepareUpdate(store, revision, stepKey, attempt, required(input.viewInput, 'viewInput'), reads, sources);
        const prepared = currentAttempt(run.steps.find(s => s.definition.stepKey === stepKey)).prepared;
        return { ...summary(run), preparedView: prepared.kind === 'PreparedView' ? prepared.view : null, fixedRequest: prepared.request };
    }
    if (command === 'run resume') {
        if (input.recoveryToken)
            await store.recoverWriter(input.recoveryToken);
        return summary(await store.resume(identity, revision));
    }
    if (command === 'run cancel')
        return summary(await store.cancelRun(identity, revision));
    if (command === 'accept-receipt') {
        const result = await store.acceptReceipt(identity, revision, required(input.receipt, 'receipt'));
        return { ...summary(result.run), duplicate: result.duplicate, receiptSource: 'host-reported', validation: 'local-correlation-only', liveAdapter: 'unsupported', businessRuntime: 'unproven' };
    }
    const stepKey = required(input.stepKey, 'stepKey'), attempt = required(input.attempt, 'attempt');
    if (command === 'run new-attempt')
        return summary(await store.newAttempt(identity, revision, stepKey, attempt));
    if (command === 'view prepare') {
        const value = required(input.value, 'value');
        exact(value, ['input', 'snapshots', 'binding'], ['fixed'], 'value');
        if (input.fixedRequest)
            adapter.requireHandoff(true); // File-based transport evidence is an explicit offline fixture only.
        const run = await store.prepareView(identity, revision, stepKey, attempt, { ...value, ...(input.fixedRequest ? { encode: () => input.fixedRequest } : {}) });
        const prepared = currentAttempt(run.steps.find(s => s.definition.stepKey === stepKey)).prepared;
        return { ...summary(run), artifactRef: { directory, runId: identity.runId, stepKey, attempt },
            preview: prepared.kind === 'PreparedView' ? { diffPaths: prepared.view.diffPaths, allocatedKeys: prepared.view.allocatedKeys, projectionIgnored: prepared.view.projectionIgnored, payloadRemoved: prepared.view.payloadRemoved } : {} };
    }
    const host = adapter.requireHandoff(command !== 'read handoff');
    const handoff = command === 'read handoff' ? await store.readHandoff(identity, revision, stepKey, attempt, host.binding, host.connection, required(input.snapshots, 'snapshots'))
        : await store.fileHandoff(identity, revision, stepKey, attempt, command === 'submit handoff' ? 'Submit' : 'PreparedView', host.binding, host.connection);
    return { ...summary(handoff.run), action: handoff.action, payload: handoff.payload, execution: host.mode,
        dispatch: command === 'prepared handoff' ? 'host-review-only-requires-independent-codec' : 'offline-host-request', retryDisposition: 'manual' };
}
const localSystemErrorCodes = new Set(['EACCES', 'EPERM', 'ENOENT', 'EEXIST', 'ENOTDIR', 'EISDIR', 'ELOOP', 'ENOSPC', 'EROFS', 'EIO', 'EMFILE', 'EBUSY', 'EXDEV']);
const localSystemOperations = new Set(['realpath', 'lstat', 'stat', 'access', 'mkdir', 'open', 'read', 'write', 'fsync', 'rename', 'unlink', 'link', 'chmod', 'scandir']);
// A validator path can contain user-supplied keys. Never emit an arbitrary exception or value.
export function dashboardFieldDiagnostic(error) {
    if (!(error instanceof ProtocolError) || !/^(?:UnknownField|MissingField|Dashboard\w+|Invalid(?:String|Object|Int64))$/.test(error.code))
        return undefined;
    const path = error.path;
    if (!isDashboardFieldPath(path))
        return undefined;
    return { field: path, invalidPaths: [path] };
}
function localSystemDiagnostic(error) {
    const { code, syscall } = error ?? {};
    return typeof code === 'string' && localSystemErrorCodes.has(code)
        ? { systemErrorCode: code, ...(typeof syscall === 'string' && localSystemOperations.has(syscall) ? { systemOperation: syscall } : {}) }
        : undefined;
}
class InvalidCommandInputJson extends ProtocolError {
    location;
    constructor(error) {
        super('InvalidInputJson', 'command input');
        const match = / at position \d+ \(line (\d+) column (\d+)\)$/.exec(error.message);
        if (match)
            this.location = { line: Number(match[1]), column: Number(match[2]) };
    }
}
export async function main(argv = process.argv.slice(2), hostServices = {}) {
    let logger, command = 'unavailable';
    const observation = new ExecutionObservation();
    let finish = observation.stage('startup'), phase = 'startup';
    let context = { requestId: 'cli-' + randomUUID(), traceId: 'cli' };
    try {
        const words = [], options = {};
        for (let i = 0; i < argv.length; i++) {
            const arg = argv[i];
            if (!arg.startsWith('--')) {
                requireValue(Object.keys(options).length === 0, 'InvalidArguments', 'arguments');
                words.push(arg);
                continue;
            }
            requireValue(['--input', '--project-root'].includes(arg) && !Object.hasOwn(options, arg) && argv[i + 1] && !argv[i + 1].startsWith('--'), 'InvalidArguments', 'arguments');
            options[arg] = argv[++i];
        }
        command = words.join(' ');
        requireValue(Object.hasOwn(keys, command), 'UnknownCommand', 'command');
        const projectRoot = resolve(required(options['--project-root'], 'project-root'));
        requireValue(await canonicalLocalPath(projectRoot) === projectRoot, 'InvalidProjectRoot', 'project-root');
        const release = await loadCliRelease(fileURLToPath(new URL('../../', import.meta.url)));
        let input = {};
        if (options['--input']) {
            const bytes = await readFile(resolve(options['--input']), 'utf8');
            let parsed;
            try {
                parsed = JSON.parse(bytes);
            }
            catch (error) {
                if (!(error instanceof SyntaxError))
                    throw error;
                logger = await createRuntimeLogger({ projectRoot, environment: release?.environment ?? 'uat', host: release?.host ?? 'codex',
                    pluginVersion: release?.pluginVersion ?? '0.1.0', sdkVersion: '0.1.0', processInstanceId: 'cli-' + randomUUID() });
                throw new InvalidCommandInputJson(error);
            }
            input = object(parsed, 'input');
        }
        if (release)
            assertCliRelease(release, command, input);
        if (release && keys[command].includes('environment') && input.environment === undefined)
            input.environment = release.environment;
        context = { ...context, traceId: input.identity?.runId ?? input.runId ?? 'cli',
            ...(input.identity ? { runId: input.identity.runId, planRef: input.identity.planRef } : input.runId ? { runId: input.runId } : {}),
            ...(input.stepKey ? { stepKey: input.stepKey, attempt: input.attempt } : {}), ...(input.receipt?.action ? { actionRef: input.receipt.action.actionRef } : {}) };
        logger = await createRuntimeLogger({ projectRoot, environment: release?.environment ?? input.environment ?? input.identity?.environment ?? input.host?.connection.environment ?? 'uat', host: release?.host ?? input.identity?.host ?? input.host?.connection.host ?? 'codex', pluginVersion: release?.pluginVersion ?? '0.1.0', sdkVersion: '0.1.0', processInstanceId: 'cli-' + randomUUID() });
        finish('Succeeded');
        finish = undefined;
        logger.log({ level: 'INFO', event: 'runtime.started', component: 'CLI', context });
        phase = command.includes('handoff') || command.endsWith('dispatch-gate') || /[ -]claim$/.test(command) ? 'handoff'
            : command === 'accept-receipt' || /[ -]accept(?:-response)?$/.test(command) ? 'receipt'
                : command.includes('resume') ? 'recovery' : command.includes('prepare') ? 'prepare' : 'read';
        finish = observation.stage(phase);
        logger.log({ level: 'INFO', event: 'stage.started', component: 'CLI', phase, context });
        const original = await executeCli(command, input, projectRoot, logger, release, undefined, hostServices);
        const result = (release?.host === 'claude' || release?.host === 'workbuddy') ? new ClaudeCodeHostAdapter().projectHandoff(original, command, product.plugins[release.host], release.host) : original;
        if (result.action && typeof result.action === 'object' && 'actionRef' in result.action && typeof result.action.actionRef === 'string')
            context = { ...context, actionRef: result.action.actionRef };
        const completed = finish(String(result.status), { modelCalls: 0, mcpCalls: 0 });
        finish = undefined;
        logger.log({ level: 'INFO', event: 'stage.finished', component: 'CLI', phase, context, durationMs: completed.durationMs, status: String(result.status) });
        logger.log({ level: 'INFO', event: 'run.statistics', component: 'CLI', ...observation.summary(['Failed', 'Cancelled', 'Unknown'].includes(String(result.status)) ? result.status : 'Succeeded'),
            context });
        await logger.close();
        process.stdout.write(JSON.stringify({ protocolVersion: '1.0', sdkVersion: '0.1.0', command, ...result,
            ...(release ? { logging: logger.effectiveConfiguration() } : {}) }) + '\n');
        return exitCode(result.status);
    }
    catch (error) {
        const code = error instanceof ProtocolError ? error.code : error instanceof Error && error.message === 'LocalWriterConflict' ? 'LocalWriterConflict' : 'CliOperationFailed';
        const status = ['TrustedHostUnavailable', 'RequiredHostCapabilityUnavailable', 'UntrustedHostEvidence'].includes(code) ? 'Unsupported' : 'Failed';
        // Use structured diagnostics without raw input, local paths or exception text.
        const details = error instanceof InvalidCommandInputJson ? { inputStage: 'CommandInput', ...error.location }
            : error instanceof FormReportParentStatusError ? { field: error.path, expectedStatus: error.expectedStatus, actualStatus: error.actualStatus }
                : error instanceof ListFieldFormulaError ? { field: error.field, reason: error.reason, formulaPath: error.formulaPath }
                    : code === 'SampleFieldNotWritableUseFieldName' && error instanceof ProtocolError
                        ? { field: error.path, expectedKey: 'FieldName', fieldSource: 'data_fields_get' }
                        : (code === 'ReportDraftParentMismatch' || code === 'ReportSettingsInvalid') && error instanceof ProtocolError ? { field: error.path }
                            : error instanceof DashboardResourceScopeDenied ? { resourcePath: error.path, requiredScope: error.requiredScope }
                                : code === 'AppMetadataParentRequired' || code === 'AppMetadataParentMissing'
                                    ? { field: 'Metadatas[].ParentID', root: 'CategoryID', child: 'Parent metadata ID in the same category' }
                                    : code === 'DataReportResourceDraftRequired' ? { field: 'detail.Model.ResourceDraft', expected: 'Serialized report graph object' }
                                        : code === 'RequiredFormIdMissing' ? { field: 'Model.Settings.Fields', requiredSystemKey: 'FormID', count: 1 }
                                            : code === 'AppSchemaConst' ? schemaValidationDiagnostic(error)
                                                : code === 'InvalidMcpEvidenceJson' ? { inputStage: 'McpEvidence' }
                                                    : workflowFormDiagnostic(command, error) ?? dashboardFieldDiagnostic(error) ?? (code === 'ObjectPlanPublicationMismatch' || code === 'RunSnapshotBindingMismatch' ? { recoveryDiscovery: 'OriginalPublicationOrCompatibleMigrationRequired' }
                                                        : code === 'CliOperationFailed' ? localSystemDiagnostic(error) : undefined);
        const diagnostic = { level: 'ERROR', event: 'runtime.error', component: 'CLI', phase, status, errorCode: code,
            retryDisposition: 'none', ...(details ? { details } : {}) };
        const completed = finish?.('Failed');
        logger?.log({ ...diagnostic, context });
        logger?.log({ level: 'INFO', event: 'stage.finished', component: 'CLI', phase, context, status: 'Failed', ...(completed ? { durationMs: completed.durationMs } : {}) });
        logger?.log({ level: 'INFO', event: 'run.statistics', component: 'CLI', context, ...observation.summary('Failed') });
        await logger?.close();
        process.stderr.write(JSON.stringify(diagnostic) + '\n');
        process.stdout.write(JSON.stringify({ protocolVersion: '1.0', sdkVersion: '0.1.0', command, status, error: { code, ...(details ? { details } : {}) }, retryDisposition: 'none',
            ...(command === 'run cancel' ? { cancellationDurability: 'unconfirmed', restartAction: 'explicitly-cancel-again' } : {}) }) + '\n');
        return exitCode(status);
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
    process.exitCode = await main();
