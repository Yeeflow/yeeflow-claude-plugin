import { getCompleteNativeFormReportContextStateData } from './form-report-native-context.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeReportNullReferenceError } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildNotNull, nativeChildRequired, nativeExecutionStateError } from './native-child-errors.js';
/** Complete original Handler. No local store, serializer, model-owned trusted ID or explicit WithDefinition reset. */
export function createCompleteNativeFormReportLoad(bindings) {
    const resources = bindings.resources;
    if (resources === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'The host must provide IFormReportResourceService before enabling formreport_load.');
    return async (reportId, cancellationToken) => {
        nativeChildRequired(reportId, 'reportId');
        const context = bindings.accessor.GetRequired(bindings.contextType), normalizedId = trimBuilderWhitespace(reportId);
        if (context.RequirementsObject.Operation !== null && ordinalIgnoreCaseKey(context.RequirementsObject.Operation) === ordinalIgnoreCaseKey('create')
            || getCompleteNativeFormReportContextStateData(context).Definition !== null && !getCompleteNativeFormReportContextStateData(context).IsEditingExisting)
            return NativeToolExecutionResult.Reject('formreport_load_not_allowed', 'formreport_load is only available for editing an existing report, not creating a report.');
        const trustedId = context.RequirementsObject.ReportId;
        if (trustedId !== null && normalizedId !== trustedId)
            return NativeToolExecutionResult.Reject('formreport_id_mismatch', 'formreport_load must use the exact trusted reportId supplied for this update.', { expectedReportId: trustedId, reportId: normalizedId });
        const definition = getCompleteNativeFormReportContextStateData(context).Definition ?? await resources.GetFormReportAsync(normalizedId, cancellationToken)
            ?? nativeExecutionStateError(`Form Report '${normalizedId}' was not found.`);
        if (definition.FormReport === null)
            throw new NativeReportNullReferenceError();
        if (definition.FormReport.Id !== normalizedId)
            nativeExecutionStateError('The loaded Form Report ID must match its backing ListID and requested reportId.');
        if (definition.ListInfo === null)
            throw new NativeReportNullReferenceError();
        if (definition.ListInfo.ListId !== normalizedId)
            nativeExecutionStateError('The loaded Form Report ID must match its backing ListID and requested reportId.');
        if (getCompleteNativeFormReportContextStateData(context).Definition === null)
            await bindings.accessor.UpdateStateAsync(bindings.contextType, actual => bindings.asAgentState({ ...getCompleteNativeFormReportContextStateData(actual), Definition: definition, IsEditingExisting: true }), cancellationToken);
        return NativeToolExecutionResult.Ok({ loaded: true, reportId: normalizedId, definition });
    };
}
/** Original FormReportLoadTool metadata and per-execution actual SDK function factory. */
export class NativeFormReportLoadTool {
    platform;
    static ToolName = 'formreport_load';
    policy;
    constructor(platform) {
        this.platform = platform;
        this.policy = platform.CreateDefaultExecutionPolicy();
    }
    get Name() { return NativeFormReportLoadTool.ToolName; }
    get EventDisplayName() { return 'Load Form Report for Editing'; }
    get Description() { return 'Load an existing complete Form Report definition by its trusted report ID.'; }
    get AgentContextType() { return this.platform.GetFormReportAgentContextType(); }
    get Policy() { return this.policy; }
    CreateEventDescription(call) { return this.platform.DescribeEvent(call, ['reportId']); }
    GetInputSchemaJson(_context) { return null; }
    CreateHandler(context) { return createCompleteNativeFormReportLoad(this.platform.GetExecutionBindings(context)); }
    CreateRegistration() {
        const name = this.Name, eventDisplayName = this.EventDisplayName, description = this.Description, policy = this.Policy;
        nativeChildNotNull(policy, 'policy');
        return this.platform.CreateRegistration({ OnDemand: false, Name: name, EventDisplayName: eventDisplayName, AgentContextType: this.AgentContextType, Policy: policy,
            ContinuationFactory: (_context) => null, ConnectionCredentialContinuation: null, EventDescriptionFactory: call => this.CreateEventDescription(call),
            Factory: context => {
                nativeChildNotNull(context, 'context');
                const handler = this.CreateHandler(context);
                return this.platform.CreateFunction(handler, name, description, null, this.GetInputSchemaJson(context), false, false);
            } });
    }
}
