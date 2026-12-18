import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createCompleteNativeFormReportPrepareUpdate, createCompleteNativeFormReportMutate, createCompleteNativeFormReportFinalize } from './form-report-native-update.js';
export class NativeFormReportPrepareUpdateTool extends NativeAIBuilderTool {
    operations;
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get AgentContextType() { return this.operations.GetFormReportAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    get Name() { return 'formreport_prepare_update'; }
    get EventDisplayName() { return 'Prepare Form Report Update'; }
    get Description() { return 'Prepare the trusted loaded Form Report for incremental edits. Accepts no definition or settings; returns existing field keys and view IDs. Unchanged content is retained by the tools.'; }
    get InputSchemaJson() { return '{"type":"object","properties":{},"additionalProperties":false}'; }
    CreateHandler(context) {
        return this.operations.MaterializeNoArgumentDelegate(cancellationToken => createCompleteNativeFormReportPrepareUpdate(this.operations.GetExecutionBindings(context))(cancellationToken));
    }
}
export class NativeFormReportMutateTool extends NativeAIBuilderTool {
    operations;
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get AgentContextType() { return this.operations.GetFormReportAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    get Name() { return 'formreport_mutate'; }
    get EventDisplayName() { return 'Modify Form Report'; }
    get Description() { return 'Apply one ordered batch of incremental edits to the prepared Form Report. Never submit complete settings. Target retained fields by Key; renameField changes only Label. updateField accepts only Label, L_Type and Rules; Rules objects merge supplied options. addField accepts one new field; removeField and reorderFields change selection/order. addFilter/updateFilter/removeFilter preserve other conditions; setFilters is only for approved whole-predicate replacement or clearing. updateMetadata changes only name, description or allowViewDetails. View changes use the layout delegation tool. Unmentioned content and retained IDs remain unchanged.'; }
    get InputSchemaJson() {
        return `{"type":"object","additionalProperties":false,"required":["operations"],"properties":{
    "operations":{"type":"array","minItems":1,"maxItems":50,"items":{"type":"object","additionalProperties":false,
      "required":["kind"],"properties":{
        "kind":{"type":"string","enum":["updateMetadata","renameField","updateField","addField","removeField","reorderFields","addFilter","updateFilter","removeFilter","setFilters","setSubList","removeView"]},
        "key":{"type":"string","minLength":1},"name":{"type":"string","minLength":1},
        "properties":{"type":"object","minProperties":1},"field":{"type":"object","minProperties":1},
        "keys":{"type":"array","items":{"type":"string"}},"filters":{"type":["array","null"],"items":{"type":"object"}},
        "condition":{"type":"object"},"conditionKey":{"type":"string","minLength":1},"parentKey":{"type":"string","minLength":1},
        "subListId":{"type":"string"},"layoutId":{"type":"string","minLength":1}
      }}}}}`;
    }
    CreateHandler(context) {
        return this.operations.MaterializeMutationDelegate((operations, cancellationToken) => createCompleteNativeFormReportMutate(this.operations.GetExecutionBindings(context))(operations, cancellationToken));
    }
}
export class NativeFormReportFinalizeDefinitionTool extends NativeAIBuilderTool {
    operations;
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get AgentContextType() { return this.operations.GetFormReportAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    static ToolName = 'formreport_finalize_definition';
    get Name() { return NativeFormReportFinalizeDefinitionTool.ToolName; }
    get EventDisplayName() { return 'Finalize Form Report'; }
    get Description() { return 'Validate the complete current Form Report after incremental edits and approved view updates. For an incremental update this completes the Agent; the parent saves the validated definition.'; }
    get InputSchemaJson() { return '{"type":"object","additionalProperties":false}'; }
    CreateHandler(context) {
        return this.operations.MaterializeNoArgumentDelegate(cancellationToken => createCompleteNativeFormReportFinalize(this.operations.GetExecutionBindings(context))(cancellationToken));
    }
}
