import { COMPONENT_PERMISSION_BINDING, componentPermissionToolHash } from './component-permission-execution.js';
import { permissionToolNames } from '../contracts/permission-tool-names.js';
import { checkProductionAtomicBinding } from './atomic-native-policy.js';
import { isNativeHost } from '../contracts/native-host.js';
import { AKAGENT_SAVE_BINDINGS, isAkAgentSaveBinding } from './akagent-save.js';
import { DASHBOARD_SAVE_BINDING } from './dashboard-save.js';
import { DATA_REPORT_DRAFT_BINDING } from './data-report-draft.js';
import { DATA_REPORT_PARENT_BINDING } from './data-report-parent.js';
import { FORM_REPORT_DRAFT_BINDING, FORM_REPORT_STATUS_REPAIR_BINDING } from './form-report-draft.js';
import { SCHEDULED_WORKFLOW_DRAFT_BINDING } from './scheduled-workflow-draft.js';
import basicListExecution from '../contracts/basic-list-execution.generated.js';
import basicListPins from '../contracts/native-basic-list.generated.js';
import { AKAGENT_EXECUTION_BINDINGS, akAgentObjectId, akAgentSaveToolHash, isAkAgentBinding } from './akagent-execution.js';
import { DASHBOARD_EXECUTION_BINDING, dashboardSaveToolHash } from './dashboard-execution.js';
import { SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING } from './scheduled-workflow-construction.js';
import { SCHEDULED_WORKFLOW_EXECUTION_BINDING, scheduledWorkflowSaveToolHash } from './scheduled-workflow-native-codec.js';
import { REAL_SOURCE_FORM_REPORT_BINDING } from './form-report-real-source.js';
import { FORM_REPORT_EXECUTION_BINDING, formReportSaveToolHash } from './form-report-execution.js';
import { DATA_REPORT_EXECUTION_BINDING, dataReportSaveToolHash } from './data-report-execution.js';
import { WORKFLOW_EXECUTION_BINDING, WORKFLOW_NATIVE_SAVE_BINDING, workflowSaveToolHash } from './workflow-execution.js';
import { LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash } from './list-workflow-execution.js';
import { APP_EXECUTION_BINDING, appToolHash } from './app-execution.js';
import data, { domains, operationNames, unitIds } from './registration.generated.js';
import { deepFreeze, requireValue } from '../contracts/values.js';
import native from '../contracts/native-view.generated.js';
import fieldsNative from '../contracts/native-fields.generated.js';
import formNative from '../contracts/native-form.generated.js';
import notificationNative from '../contracts/native-notification.generated.js';
import publicFormNative from '../contracts/native-public-form.generated.js';
import documentNative from '../contracts/native-document-library.generated.js';
import { DOCUMENT_MCP_CONTRACT_HASHES } from '../contracts/document-library.js';
deepFreeze(data);
export const registration = data;
const units = new Map(data.units.map(unit => [unit.objectId, unit]));
const operations = new Map(data.operations.map(action => [`${action.objectId}/${action.operation}`, action]));
export function capability(objectId, operation, host, environment = 'uat') {
    requireValue(environment === 'uat', 'HistoricalEnvironmentNotExecutable', 'environment');
    requireValue(['codex', 'claude', 'workbuddy', 'product'].includes(host), 'UnknownHost', 'host');
    const unit = units.get(objectId);
    const action = operations.get(`${objectId}/${operation}`);
    requireValue(unit && action, 'OperationOutsideScope', `${objectId}/${operation}`);
    const extension = ['Knowledge', 'CustomService', 'ServicePortal'].includes(unit.domain);
    const fieldsUpdate = ['list.fields', 'document.fields'].includes(objectId) && operation !== 'create' && operation !== 'read';
    const scope = operation === 'delete' ? 'disabled-delete' : extension ? 'design-only' : fieldsUpdate ? 'fields-add-only'
        : ['outside-builder-scope', 'outside-object-builder-flow', 'runtime-only', 'not-in-first-scope', 'not-supported', 'not-planned', 'not-required'].includes(action.interfaceStatus) ? 'not-provided' : 'planned';
    return deepFreeze({ ...unit, ...action, host, environment, objectKind: objectId, scope,
        ...data.initialImplementationState, implementationStatus: 'planned',
        executionEnabled: false, remoteGuarantees: { conditionalWrite: 'unsupported', serverDeduplication: 'unsupported', operationResultQuery: 'absent' } });
}
export function checkBinding(binding) {
    if (binding.environment === 'production') {
        checkProductionAtomicBinding(binding);
        return;
    }
    if (binding.adapterBinding === COMPONENT_PERMISSION_BINDING) {
        requireValue(binding.environment === 'uat' && isNativeHost(binding.host) && binding.objectId === 'component.permissions' && binding.contractHash === componentPermissionToolHash && (binding.operation === 'update' && binding.toolName === permissionToolNames.apply || binding.operation === 'read' && binding.toolName === permissionToolNames.get), 'PermissionBindingMismatch', 'binding');
        return;
    }
    if (binding.adapterBinding === basicListExecution.adapterBinding) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.info'
            && binding.operation === 'create' && binding.toolName === 'appbuilder_list_write'
            && binding.contractHash === basicListPins.tools.appbuilder_list_write.declarationHash, 'ContractMismatch', 'list.binding');
        return;
    }
    if (isAkAgentSaveBinding(binding.adapterBinding)) {
        const kind = binding.adapterBinding === AKAGENT_SAVE_BINDINGS.AIAgent ? 'AIAgent' : 'Copilot';
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === akAgentObjectId(kind)
            && ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_component_save' && binding.contractHash === akAgentSaveToolHash, 'ContractMismatch', 'akAgent.nativeBinding');
        return;
    }
    if (isAkAgentBinding(binding.adapterBinding)) {
        const kind = binding.adapterBinding === AKAGENT_EXECUTION_BINDINGS.AIAgent ? 'AIAgent' : 'Copilot';
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === akAgentObjectId(kind)
            && binding.operation === 'update' && binding.toolName === 'appbuilder_component_save' && binding.contractHash === akAgentSaveToolHash, 'ContractMismatch', 'akAgent.binding');
        return;
    }
    if ([DASHBOARD_EXECUTION_BINDING, DASHBOARD_SAVE_BINDING].includes(binding.adapterBinding)) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'dashboard.page'
            && (binding.operation === 'update' || binding.adapterBinding === DASHBOARD_SAVE_BINDING && binding.operation === 'create') && binding.toolName === 'appbuilder_component_save' && binding.contractHash === dashboardSaveToolHash, 'ContractMismatch', 'dashboard.binding');
        return;
    }
    if ([DATA_REPORT_EXECUTION_BINDING, DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'report.data'
            && (binding.operation === 'update' || [DATA_REPORT_PARENT_BINDING, DATA_REPORT_DRAFT_BINDING].includes(binding.adapterBinding) && binding.operation === 'create') && binding.toolName === 'appbuilder_component_save' && binding.contractHash === dataReportSaveToolHash, 'ContractMismatch', 'dataReport.binding');
        return;
    }
    if (binding.adapterBinding === FORM_REPORT_EXECUTION_BINDING || binding.adapterBinding === REAL_SOURCE_FORM_REPORT_BINDING || binding.adapterBinding === FORM_REPORT_DRAFT_BINDING || binding.adapterBinding === FORM_REPORT_STATUS_REPAIR_BINDING) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'report.form'
            && (binding.operation === 'update' || binding.operation === 'create' && [REAL_SOURCE_FORM_REPORT_BINDING, FORM_REPORT_DRAFT_BINDING].includes(binding.adapterBinding)) && binding.toolName === 'appbuilder_component_save' && binding.contractHash === formReportSaveToolHash, 'ContractMismatch', 'report.binding');
        return;
    }
    if (binding.adapterBinding === SCHEDULED_WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING || binding.adapterBinding === SCHEDULED_WORKFLOW_DRAFT_BINDING) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'workflow.scheduled'
            && (binding.operation === 'update' || binding.operation === 'create' && [SCHEDULED_WORKFLOW_CONSTRUCTION_BINDING, SCHEDULED_WORKFLOW_DRAFT_BINDING].includes(binding.adapterBinding))
            && binding.toolName === 'appbuilder_component_save' && binding.contractHash === scheduledWorkflowSaveToolHash, 'ContractMismatch', 'scheduled.binding');
        return;
    }
    if (binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.workflow-bundle'
            && ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write' && binding.contractHash === listWorkflowSaveToolHash, 'ContractMismatch', 'bundle.binding');
        return;
    }
    if (binding.adapterBinding === WORKFLOW_EXECUTION_BINDING || binding.adapterBinding === WORKFLOW_NATIVE_SAVE_BINDING) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'workflow.approval'
            && ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_component_save'
            && binding.contractHash === workflowSaveToolHash, 'ContractMismatch', 'workflow.binding');
        return;
    }
    if (binding.adapterBinding === APP_EXECUTION_BINDING) {
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && ['create', 'update'].includes(binding.operation)
            && (binding.objectId === 'app.info' ? binding.toolName === 'appbuilder_application_save'
                : ['app.group', 'app.metadata', 'app.tag', 'app.theme'].includes(binding.objectId) && binding.operation === 'update' && binding.toolName === 'appbuilder_resource_save')
            && binding.contractHash === appToolHash(binding.toolName), 'ContractMismatch', 'app.binding');
        return;
    }
    const entry = capability(binding.objectId, binding.operation, binding.host, binding.environment);
    const action = entry.selectedAction;
    if (binding.adapterBinding === documentNative.adapterBinding) {
        const tools = { 'document.info': 'appbuilder_list_write', 'document.fields': 'appbuilder_list_fields_write',
            'document.view': 'appbuilder_list_object_write', 'document.form': 'appbuilder_list_object_write', 'document.notification': 'appbuilder_list_object_write' };
        const selected = documentNative.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && tools[binding.objectId] === binding.toolName
            && ['create', 'update'].includes(binding.operation) && selected && (binding.contractHash === selected.declarationHash
            || binding.contractHash === DOCUMENT_MCP_CONTRACT_HASHES[binding.toolName])
            && (binding.objectId !== 'document.fields' || binding.operation === 'create')
            && (binding.objectId !== 'document.notification' || binding.operation === 'create')
            && (!['document.view', 'document.form'].includes(binding.objectId) || binding.operation === 'update'), 'ContractMismatch', 'document.binding');
        return;
    }
    if (binding.adapterBinding === publicFormNative.adapterBinding) {
        const read = binding.operation === 'read' && binding.toolName === 'appbuilder_list_object_get';
        const write = ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write';
        const selected = publicFormNative.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.public-form'
            && (read || write) && selected && binding.contractHash === selected.declarationHash, 'ContractMismatch', 'binding');
        return;
    }
    if (binding.adapterBinding === notificationNative.adapterBinding) {
        const read = binding.operation === 'read' && binding.toolName === 'appbuilder_list_object_get';
        const write = ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write';
        const selected = notificationNative.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.notification'
            && (read || write) && selected && binding.contractHash === selected.declarationHash, 'ContractMismatch', 'binding');
        return;
    }
    if (binding.adapterBinding === formNative.adapterBinding) {
        const form = binding.objectId === 'list.form' && ['create', 'update'].includes(binding.operation) && binding.toolName === 'appbuilder_list_object_write';
        const display = binding.objectId === 'list.form-display' && binding.operation === 'update' && binding.toolName === 'appbuilder_list_write';
        const selected = formNative.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && (form || display) && selected
            && binding.contractHash === selected.declarationHash, 'ContractMismatch', 'binding');
        return;
    }
    if (binding.adapterBinding === fieldsNative.adapterBinding) {
        const selected = fieldsNative.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.fields'
            && binding.operation === 'create' && selected && binding.contractHash === selected.declarationHash, 'ContractMismatch', 'binding');
        return;
    }
    requireValue(action.mcpTools.includes(binding.toolName), 'UnregisteredTool', 'binding.toolName');
    if (binding.adapterBinding === native.adapterBinding) {
        const selected = native.tools[binding.toolName];
        requireValue(isNativeHost(binding.host) && binding.environment === 'uat' && binding.objectId === 'list.view'
            && ['create', 'update', 'read'].includes(binding.operation) && selected && binding.contractHash === selected.declarationHash, 'ContractMismatch', 'binding.contractHash');
        return;
    }
    const contract = data.contractIndex.tools[binding.toolName];
    requireValue(contract && binding.contractHash === contract.safeContentHash, 'ContractMismatch', 'binding.contractHash');
}
