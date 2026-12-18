import { buildCompleteNativeFormReportInputSchema } from '../core/index.js';
import { createCompleteNativeFormReportSetDefinition } from './form-report-native-definition.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { nativeChildNotNull } from './native-child-errors.js';
/** Original reusable Tool metadata and per-execution Handler/Builder factory, over the complete Native business chain. */
export class NativeFormReportSetDefinitionTool {
    platform;
    static ToolName = 'formreport_set_definition';
    policy;
    constructor(platform) {
        this.platform = platform;
        this.policy = platform.CreateDefaultExecutionPolicy();
    }
    get Name() { return NativeFormReportSetDefinitionTool.ToolName; }
    get EventDisplayName() { return 'Build Form Report'; }
    get Description() {
        return 'Create a Form Report and its backing Data List. Creation only: load and prepare existing reports, then apply incremental changes through formreport_mutate.';
    }
    get Policy() { return this.policy; }
    get AgentContextType() { return this.platform.GetFormReportAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    BuildInputSchema(context) {
        const bindings = this.platform.GetExecutionBindings(context);
        return buildCompleteNativeFormReportInputSchema(bindings.schemas.resultSchemaJson, bindings.schemas.snapshot.jsonDomHashContext);
    }
    GetInputSchemaJson(context) { return this.BuildInputSchema(context); }
    CreateBuilder(context) {
        const execute = createCompleteNativeFormReportSetDefinition(this.platform.GetExecutionBindings(context));
        return { ExecuteAsync: async (name, description, settings, allowViewDetails = null, hasCustomViews = false, cancellationToken) => {
                const result = await execute(name, description, settings, allowViewDetails, hasCustomViews, cancellationToken);
                if (!result.accepted)
                    return NativeToolExecutionResult.Reject(result.rejection.code, result.rejection.message, result.rejection.details ?? null);
                return new NativeToolExecutionResult(result.content);
            } };
    }
    CreateHandler(context) {
        const builder = this.CreateBuilder(context);
        return (name, description, settings, allowViewDetails = null, hasCustomViews = false, cancellationToken) => builder.ExecuteAsync(name, description, settings, allowViewDetails, hasCustomViews, cancellationToken);
    }
    /** Original CreateRegistration calls CreateHandler before GetInputSchemaJson for each execution's complete factory context. */
    CreateRegistration() {
        const name = this.Name, eventDisplayName = this.EventDisplayName, description = this.Description, policy = this.Policy;
        nativeChildNotNull(policy, 'policy');
        return this.platform.CreateRegistration({
            OnDemand: false, Name: name, EventDisplayName: eventDisplayName, AgentContextType: this.AgentContextType, Policy: policy,
            ContinuationFactory: (_context) => null, ConnectionCredentialContinuation: null, EventDescriptionFactory: call => this.CreateEventDescription(call),
            Factory: context => {
                nativeChildNotNull(context, 'context');
                const handler = this.CreateHandler(context);
                return this.platform.CreateFunction(handler, name, description, null, this.GetInputSchemaJson(context), false, false);
            },
        });
    }
}
