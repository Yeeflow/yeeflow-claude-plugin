import { productionListObjectWriteHash } from '../contracts/production-atomic-create.generated.js';
import { COMPONENT_PERMISSION_BINDING, componentPermissionToolHash, componentPermissionExecutionArguments } from './component-permission-execution.js';
import { akAgentExecutionBinding, anyAkAgentExecutionArguments, isNativeAkAgentSaveInput } from './akagent-save.js';
import { isNativeDashboardSaveInput } from './dashboard-save.js';
import { dashboardExecutionBinding } from './dashboard-execution.js';
import { formReportNativeBinding, formReportDraftExecutionArguments, isNativeFormReportDraftInput } from './form-report-draft.js';
import { akAgentObjectId } from './akagent-execution.js';
import { dashboardExecutionArguments } from './dashboard-execution.js';
import { dataReportExecutionArguments, dataReportExecutionBinding } from './data-report-execution.js';
import { REAL_SOURCE_FORM_REPORT_BINDING, anyFormReportExecutionArguments } from './form-report-real-source.js';
import { FORM_REPORT_EXECUTION_BINDING } from './form-report-execution.js';
import { workflowExecutionArguments, workflowExecutionBinding } from './workflow-execution.js';
import { listWorkflowExecutionArguments, LIST_WORKFLOW_EXECUTION_BINDING, listWorkflowSaveToolHash } from './list-workflow-execution.js';
import { appExecutionArguments } from './app-execution.js';
import { contentHash, bytesHash } from './content-hash.js';
export { contentHash, bytesHash } from './content-hash.js';
import { candidate } from '../core/index.js';
import { encodeBasicList, UAT_VIEW_CONTRACT } from '../adapters/index.js';
import { PROTOCOL_VERSION, SDK_VERSION, assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256, text } from '../contracts/values.js';
import { checkBinding } from './registry.js';
import nativeView from '../contracts/native-view.generated.js';
import uatViewRevision from '../contracts/uat-view-revision.generated.js';
import nativeForm from '../contracts/native-form.generated.js';
import { validateResult } from './operation-result.js';
export { validateResult, validateReceipt } from './operation-result.js';
function json(value) { assertJson(value); return value; }
function checkedCandidate(value) {
    const record = exact(value, ['kind', 'input'], ['baselineEvidence'], 'candidate');
    requireValue(record.kind === 'Candidate', 'WrongMessageKind', 'candidate.kind');
    const result = candidate(record.input);
    if (result.input.baseline) {
        const evidence = exact(record.baselineEvidence, ['source', 'contentHash', 'complete'], [], 'baselineEvidence');
        requireValue(['HostRead', 'McpRead'].includes(String(evidence.source)) && evidence.complete === true, 'UntrustedBaseline', 'baselineEvidence');
        requireValue(contentHash(json(result.input.baseline)) === sha256(evidence.contentHash), 'BaselineHashMismatch', 'baseline');
    }
    else
        requireValue(record.baselineEvidence === undefined, 'UnexpectedBaselineEvidence', 'baselineEvidence');
    for (const resource of result.input.resources)
        requireValue(bytesHash(resource.content) === resource.contentHash, 'ResourceHashMismatch', resource.relativePath);
    return deepFreeze({ ...result, ...(record.baselineEvidence ? { baselineEvidence: structuredClone(record.baselineEvidence) } : {}) });
}
function checkedBinding(value) {
    const binding = exact(value, ['environment', 'host', 'objectId', 'operation', 'toolName', 'contractHash', 'adapterBinding'], [], 'binding');
    for (const key of ['objectId', 'operation', 'toolName', 'adapterBinding'])
        text(binding[key], `binding.${key}`);
    sha256(binding.contractHash);
    checkBinding(binding);
    return binding;
}
function checkedValidation(value, input, argumentsValue) {
    const record = exact(value, ['candidateHash', 'encodedArgumentsHash', 'schemaHash', 'policy', 'checkedPaths'], [], 'validation');
    sha256(record.schemaHash);
    requireValue(record.candidateHash === contentHash(json(input)), 'StaleValidation', 'validation.candidateHash');
    requireValue(record.encodedArgumentsHash === contentHash(argumentsValue), 'StaleCodecValidation', 'validation.encodedArgumentsHash');
    requireValue(['ProductStrict', 'ProductChangeScopedCompatibility'].includes(String(record.policy)), 'InvalidValidationPolicy', 'validation.policy');
    requireValue(Array.isArray(record.checkedPaths) && record.checkedPaths.every(p => typeof p === 'string'), 'InvalidPaths', 'validation.checkedPaths');
    requireValue(input.input.changedPaths.every(p => record.checkedPaths.some(c => p === c || p.startsWith(c + '/'))), 'MissingChangeValidation', 'validation.checkedPaths');
    return record;
}
/** Called after one domain validation and codec validation; never calls an Adapter or a model. */
export function fixRequest(input) {
    exact(input, ['candidate', 'validation', 'binding', 'arguments', 'resourceSnapshotHash'], [], 'fixed');
    const fixedCandidate = checkedCandidate(input.candidate);
    const binding = checkedBinding(input.binding);
    const args = json(input.arguments);
    if (fixedCandidate.input.objectKind === 'ComponentPermissions') {
        requireValue(binding.adapterBinding === COMPONENT_PERMISSION_BINDING && binding.objectId === 'component.permissions' && binding.operation === 'update' && binding.contractHash === componentPermissionToolHash
            && canonicalJson(args) === canonicalJson(componentPermissionExecutionArguments(fixedCandidate.input)), 'PermissionFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === componentPermissionToolHash && input.validation.policy === 'ProductChangeScopedCompatibility' && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'PermissionValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'AIAgent' || fixedCandidate.input.objectKind === 'Copilot') {
        const kind = fixedCandidate.input.objectKind;
        requireValue(binding.adapterBinding === akAgentExecutionBinding(fixedCandidate.input) && binding.objectId === akAgentObjectId(kind) && binding.operation === fixedCandidate.input.operation.toLowerCase()
            && canonicalJson(args) === canonicalJson(anyAkAgentExecutionArguments(fixedCandidate.input)), 'AkAgentFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === binding.contractHash && input.validation.policy === (isNativeAkAgentSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'AkAgentValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'Dashboard') {
        requireValue(binding.adapterBinding === dashboardExecutionBinding(fixedCandidate.input) && binding.objectId === 'dashboard.page' && binding.operation === fixedCandidate.input.operation.toLowerCase()
            && canonicalJson(args) === canonicalJson(dashboardExecutionArguments(fixedCandidate.input)), 'DashboardFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === binding.contractHash && input.validation.policy === (isNativeDashboardSaveInput(fixedCandidate.input) && fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'DashboardValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'DataReport') {
        requireValue(binding.adapterBinding === dataReportExecutionBinding(fixedCandidate.input) && binding.objectId === 'report.data' && binding.operation === fixedCandidate.input.operation.toLowerCase()
            && canonicalJson(args) === canonicalJson(dataReportExecutionArguments(fixedCandidate.input)), 'DataReportFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === binding.contractHash && input.validation.policy === (fixedCandidate.input.definition.kind === 'NativeDataReportDraftCandidate' && fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'DataReportValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'FormReport') {
        requireValue(binding.adapterBinding === (isNativeFormReportDraftInput(fixedCandidate.input) ? formReportNativeBinding(fixedCandidate.input) : fixedCandidate.input.definition.kind === 'NativeRealSourceFormReportCandidate' ? REAL_SOURCE_FORM_REPORT_BINDING : FORM_REPORT_EXECUTION_BINDING) && binding.objectId === 'report.form' && binding.operation === fixedCandidate.input.operation.toLowerCase()
            && canonicalJson(args) === canonicalJson(isNativeFormReportDraftInput(fixedCandidate.input) ? formReportDraftExecutionArguments(fixedCandidate.input) : anyFormReportExecutionArguments(fixedCandidate.input)), 'ReportFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === binding.contractHash && input.validation.policy === (fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'ReportValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'ListWorkflowBundle') {
        requireValue(binding.adapterBinding === LIST_WORKFLOW_EXECUTION_BINDING && binding.objectId === 'list.workflow-bundle'
            && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(listWorkflowExecutionArguments(fixedCandidate.input)), 'BundleStoreFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === listWorkflowSaveToolHash && input.validation.policy === (fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'BundleStoreValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'Workflow') {
        requireValue(binding.adapterBinding === workflowExecutionBinding(fixedCandidate.input)
            && binding.objectId === (fixedCandidate.input.target.workflowType === 3 ? 'workflow.scheduled' : 'workflow.approval')
            && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(workflowExecutionArguments(fixedCandidate.input)), 'WorkflowFixedRequestMismatch', 'arguments/binding');
        requireValue(input.validation.schemaHash === binding.contractHash
            && input.validation.policy === (fixedCandidate.input.operation === 'Create' ? 'ProductStrict' : 'ProductChangeScopedCompatibility')
            && canonicalJson(json(input.validation.checkedPaths)) === canonicalJson(json(fixedCandidate.input.changedPaths)), 'WorkflowValidationMismatch', 'validation');
    }
    else if (fixedCandidate.input.objectKind === 'AppRoot' || fixedCandidate.input.objectKind === 'AppResource') {
        requireValue(binding.objectId === (fixedCandidate.input.objectKind === 'AppRoot' ? 'app.info' : 'app.' + fixedCandidate.input.target.category.toLowerCase())
            && binding.operation === fixedCandidate.input.operation.toLowerCase() && canonicalJson(args) === canonicalJson(appExecutionArguments(fixedCandidate.input)), 'AppFixedRequestMismatch', 'arguments/binding');
    }
    else {
        const unit = { DocumentLibrary: 'info', BasicList: 'info', View: 'view', Form: 'form', ListInfo: 'info', Fields: 'fields', FormDisplay: 'form-display', Notification: 'notification', PublicForm: 'public-form' }[fixedCandidate.input.objectKind];
        const domain = fixedCandidate.input.target.listType === 16 ? 'document' : 'list';
        // The observed native list-object tool also carries library Views. Its fixed route is
        // validated against its bound declaration; ordinary document bindings stay distinct.
        const nativeLibraryView = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === 'View'
            && ['codex', 'claude', 'workbuddy', 'product'].includes(binding.host)
            && binding.adapterBinding === nativeView.adapterBinding && binding.toolName === 'appbuilder_list_object_write'
            && binding.contractHash === (binding.environment === 'production' ? productionListObjectWriteHash
                : nativeView.tools.appbuilder_list_object_write.declarationHash);
        const completeLibraryCreate = fixedCandidate.input.target.listType === 16 && fixedCandidate.input.objectKind === 'View'
            && fixedCandidate.input.operation === 'Create' && ['codex', 'claude', 'workbuddy', 'product'].includes(binding.host)
            && binding.adapterBinding === uatViewRevision.adapterBinding && binding.toolName === 'appbuilder_list_object_write'
            && binding.contractHash === UAT_VIEW_CONTRACT.tools.appbuilder_list_object_write.safeContentHash;
        const libraryForm = fixedCandidate.input.target.listType === 16
            && binding.adapterBinding === nativeForm.adapterBinding
            && (fixedCandidate.input.objectKind === 'Form' && binding.objectId === 'list.form' && binding.toolName === 'appbuilder_list_object_write'
                && binding.contractHash === nativeForm.tools.appbuilder_list_object_write.declarationHash
                || fixedCandidate.input.objectKind === 'FormDisplay' && binding.objectId === 'list.form-display' && binding.toolName === 'appbuilder_list_write'
                    && binding.contractHash === nativeForm.tools.appbuilder_list_write.declarationHash);
        requireValue((binding.objectId === `${domain}.${unit}` || (nativeLibraryView || completeLibraryCreate) && binding.objectId === 'list.view' || libraryForm)
            && binding.operation === fixedCandidate.input.operation.toLowerCase(), 'OperationMismatch', 'binding');
        const outer = exact(args, ['applicationId', 'listId', 'input'], ['View', 'Form', 'Notification', 'PublicForm'].includes(fixedCandidate.input.objectKind) ? ['kind'] : [], 'arguments');
        requireValue(outer.applicationId === fixedCandidate.input.target.applicationId && outer.listId === fixedCandidate.input.target.listId, 'IdentityMismatch', 'arguments');
        const operationInput = object(outer.input, 'arguments.input');
        requireValue(operationInput.Mode === fixedCandidate.input.operation && !Object.hasOwn(operationInput, 'DeleteIds') && !Object.hasOwn(operationInput, 'Deletes'), 'OperationMismatch', 'arguments.input');
        if (fixedCandidate.input.objectKind === 'Notification' || fixedCandidate.input.objectKind === 'PublicForm') {
            const kind = fixedCandidate.input.objectKind;
            requireValue(outer.kind === kind, 'OperationMismatch', 'kind');
            exact(operationInput, ['Mode', 'ObjectId', 'Definition'], [], 'input');
            const definition = object(exact(operationInput.Definition, [kind], [], 'Definition')[kind], kind);
            const approved = object(fixedCandidate.input.definition, kind);
            const allowedStatus = definition.Status === approved.Status
                && (definition.Status === 0 || definition.Status === 1 || kind === 'PublicForm' && definition.Status === 2);
            requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId && definition.ID === operationInput.ObjectId
                && definition.ListID === fixedCandidate.input.target.listId && allowedStatus, 'IdentityMismatch', kind);
        }
        else if (fixedCandidate.input.objectKind === 'View' || fixedCandidate.input.objectKind === 'Form') {
            requireValue(outer.kind === fixedCandidate.input.objectKind, 'OperationMismatch', 'arguments.kind');
            exact(operationInput, ['Mode', 'ObjectId', 'Definition'], [], 'arguments.input');
            requireValue(operationInput.ObjectId === fixedCandidate.input.target.objectId, 'IdentityMismatch', 'ObjectId');
            const definition = exact(operationInput.Definition, ['Layout'], [], 'arguments.input.Definition');
            const layout = object(definition.Layout, 'Layout');
            requireValue(layout.LayoutID === fixedCandidate.input.target.objectId && layout.ListID === fixedCandidate.input.target.listId, 'IdentityMismatch', 'Layout');
        }
        else if (fixedCandidate.input.objectKind === 'Fields') {
            const changes = ['codex-native-fields-v1', 'codex-native-document-library-v1'].includes(binding.adapterBinding)
                ? exact(exact(operationInput, ['Mode', 'Fields'], [], 'arguments.input').Fields, ['Upserts'], [], 'Fields')
                : exact(operationInput, ['Mode', 'Upserts'], [], 'arguments.input');
            requireValue(Array.isArray(changes.Upserts) && changes.Upserts.length > 0, 'InvalidFields', 'Upserts');
        }
        else {
            exact(operationInput, ['Mode', 'Metadata'], fixedCandidate.input.objectKind === 'BasicList' ? ['Fields'] : [], 'arguments.input');
            object(operationInput.Metadata, 'Metadata');
            if (fixedCandidate.input.objectKind === 'BasicList')
                requireValue(canonicalJson(args) === canonicalJson(encodeBasicList(fixedCandidate.input.definition, fixedCandidate.input.target)), 'BasicListFieldsMismatch', 'arguments');
        }
    }
    const fixed = { kind: 'FixedRequest', candidate: fixedCandidate, validation: checkedValidation(input.validation, fixedCandidate, args),
        binding, arguments: args, resourceSnapshotHash: sha256(input.resourceSnapshotHash) };
    return deepFreeze(structuredClone({ ...fixed, requestHash: contentHash(json(fixed)) }));
}
export function parseEnvelope(value) {
    const envelope = exact(value, ['protocolVersion', 'sdkVersion', 'context', 'message', 'payload'], [], 'envelope');
    requireValue(envelope.protocolVersion === PROTOCOL_VERSION && envelope.sdkVersion === SDK_VERSION, 'VersionMismatch', 'version');
    const context = exact(envelope.context, ['requestId', 'traceId'], ['parentRequestId', 'runId', 'planRef', 'stepKey', 'attempt'], 'context');
    for (const [key, val] of Object.entries(context)) {
        if (key === 'attempt')
            requireValue(Number.isSafeInteger(val) && Number(val) > 0, 'InvalidAttempt', key);
        else
            text(val, `context.${key}`);
    }
    let payload;
    if (envelope.message === 'Candidate')
        payload = checkedCandidate(envelope.payload);
    else if (envelope.message === 'FixedRequest') {
        const fixed = exact(envelope.payload, ['kind', 'candidate', 'validation', 'binding', 'arguments', 'requestHash', 'resourceSnapshotHash'], [], 'fixed');
        requireValue(fixed.kind === 'FixedRequest', 'WrongMessageKind', 'fixed.kind');
        const { kind: _kind, requestHash, ...input } = fixed;
        payload = fixRequest(input);
        requireValue(payload.requestHash === requestHash, 'RequestHashMismatch', 'requestHash');
    }
    else {
        requireValue(envelope.message === 'Result', 'UnknownMessage', 'message');
        payload = validateResult(envelope.payload);
    }
    return deepFreeze({ protocolVersion: PROTOCOL_VERSION, sdkVersion: SDK_VERSION, context: structuredClone(context), message: envelope.message, payload });
}
export function serializeEnvelope(envelope) { return canonicalJson(json(parseEnvelope(envelope))); }
export function stateAfterResult(result) {
    validateResult(result);
    return result.status === 'Unknown' ? 'WaitingManual' : result.status === 'Succeeded' ? 'Succeeded' : 'Failed';
}
export function transitionStep(from, to) {
    const allowed = {
        Pending: ['Prepared', 'Failed', 'WaitingManual'], Prepared: ['Submitting', 'Failed', 'WaitingManual'],
        Submitting: ['Succeeded', 'Failed', 'WaitingManual'], Succeeded: [], Failed: [], WaitingManual: []
    };
    requireValue(allowed[from]?.includes(to), 'InvalidStepTransition', `${from}/${to}`);
    return to;
}
export function interruptedSubmission(source, code) {
    return validateResult({ status: 'Unknown', partialReceipts: [], error: { code, paths: [], source, disposition: 'manual' } });
}
