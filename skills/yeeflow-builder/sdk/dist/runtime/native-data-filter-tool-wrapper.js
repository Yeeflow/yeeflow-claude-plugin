import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeDataFilterConfigureTool } from './native-data-filter-tools.js';
import { getNativeDataFilterInputSchema } from './native-data-filter-schema.js';
import { nativeChildNotNull } from './native-child-errors.js';
/** Source RoutedContinuation captures the factory context; the actual resumed context is retained through the SDK port. */
class NativeDataFilterRoutedContinuation {
    context;
    platform;
    constructor(context, platform) {
        this.context = context;
        this.platform = platform;
    }
    ResumeAsync(context, cancellationToken) {
        const execution = new NativeDataFilterConfigureTool(this.platform.GetExecutionHost(this.context));
        return execution.resume(this.platform.GetContinuationState(context), this.platform.GetChildResults(context), cancellationToken);
    }
}
/** Stateless Source Tool metadata and per-execution Handler/Continuation factories over the existing business execution. */
export class NativeDataFilterConfigureBuilderTool {
    platform;
    static ToolName = 'data_filter_configure';
    policy;
    constructor(platform) {
        this.platform = platform;
        // Original AIBuilderTool.Policy initializes once per reusable Tool, not once per registration or execution.
        this.policy = platform.CreateDefaultExecutionPolicy();
    }
    get Name() { return NativeDataFilterConfigureBuilderTool.ToolName; }
    get EventDisplayName() { return 'Configure Data Filter'; }
    get Description() {
        return 'Configure Data Filters at the caller-supplied JSON Pointer, including controls, action steps and nested tool definitions. For WorkflowNode, supply alias instead of path to target that node\'s ContentList.wheres or QueryData.filters property. The caller owns path suitability; explicit paths do not require Schema lookup or an isDataFilter marker. Use path-or-alias/mode/requirement to create, append, modify, delete, clear or replace; natural language delegates to FilterPlanningAgent. Supply source with trusted listId and fields (fieldName, rules, optional type) when available; omit type for standard Data List FieldNames because the tool infers their storage types; the supplied source takes precedence over target bindings and is used directly without source verification or a host metadata query. configuration supports optional path and mode (create, replace, append, auto), defaults to replace, and uses auto to create an empty target or replace existing conditions; omit path only when the definition has exactly one Schema-declared filter target. '
            + 'Use staticValue for a fixed right operand, formulaRequirement for a calculated right operand; supply Boolean staticValue as JSON true/false and the persisted right operand is the string true/false. '
            + 'and omit both for empty, not-empty, current-user, or contains-current-user operators. For AIAgent Query Items, use aiLabel and aiDescription to build an AI-generated right operand; the tool returns a Filters value without modifying a control. '
            + 'The tool creates stable rule IDs, enforces the two-level UI nesting limit, and delegates formula right operands to WorkflowFormulaAgent.';
    }
    CreateEventDescription(call) {
        // Source DescribeEvent(call) supplies no paths and returns null before reading call.Arguments.
        return this.platform.DescribeEvent(call, []);
    }
    GetInputSchemaJson(context) {
        const host = this.platform.GetExecutionHost(context);
        return getNativeDataFilterInputSchema(host.hashContext, host.toolContextKind);
    }
    CreateHandler(context) {
        const handler = new NativeDataFilterConfigureTool(this.platform.GetExecutionHost(context));
        return (configuration = null, path = null, alias = null, mode = null, requirement = null, source = null, cancellationToken) => handler.execute(configuration, path, alias, mode, requirement, source, cancellationToken);
    }
    CreateContinuationHandler(context) {
        return new NativeDataFilterRoutedContinuation(context, this.platform);
    }
    /** Registers actual per-context AIFunction/continuation/event factories; no second tool registry or result protocol. */
    CreateRegistration() {
        const name = this.Name, eventDisplayName = this.EventDisplayName, description = this.Description, policy = this.policy;
        nativeChildNotNull(policy, 'policy');
        return this.platform.CreateRegistration({
            OnDemand: false, Name: name, EventDisplayName: eventDisplayName, AgentContextType: null, Policy: policy, ConnectionCredentialContinuation: null,
            ContinuationFactory: context => this.CreateContinuationHandler(context), EventDescriptionFactory: call => this.CreateEventDescription(call),
            Factory: context => {
                nativeChildNotNull(context, 'context');
                const handler = this.CreateHandler(context);
                return this.platform.CreateFunction(handler, name, description, null, this.GetInputSchemaJson(context), false, false);
            },
        });
    }
}
