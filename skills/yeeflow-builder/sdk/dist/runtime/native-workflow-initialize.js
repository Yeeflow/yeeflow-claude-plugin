// Complete WorkflowInitializeTool.cs, including snapshot schema composition and the original Handler.
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeJsonDomNode, NativeJsonDomObject, compileNativeJsonSchemaRaw, getNativeSchemaListDetails, NativeFormReportPlanCompletionCore, nativeWorkflowVariablesJsonType, readNativeWorkflowInitializationRequirements, serializeNativeJson } from '../core/index.js';
import { NativeWorkflowAgentContext } from './native-workflow-context.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeChildConfigurationError } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { createNativeFormBuilderToolPlatform } from './native-form-init-tools.js';
import { readNativeListDesignPlanExecutionFrame } from './native-list-execution-frame.js';
const variablesSchemaPath = 'schemas/workflow/variables/schema.json';
const workflowIntentJson = `{
  "type":"object","additionalProperties":false,"required":["key","name","description","workflowType"],
  "properties":{
    "key":{"type":"string","minLength":1,"maxLength":100,"pattern":"^[A-Za-z0-9][A-Za-z0-9_-]*$","description":"Immutable Workflow key for a new Workflow."},
    "name":{"type":"string","minLength":1,"maxLength":200},"description":{"type":"string","maxLength":2000},
    "workflowType":{"type":"integer","enum":[1,2,3],"description":"Immutable Yeeflow Workflow type for a new Workflow: 1 for list, 2 for approval, and 3 for scheduled."}
  }
}`;
export const nativeWorkflowInitializeParameters = [
    { Name: 'workflow', ClrType: 'System.Text.Json.JsonElement', Description: 'New Workflow identity and metadata. Include workflowType: 1=list, 2=approval, or 3=scheduled.', Optional: false },
    { Name: 'variables', ClrType: 'System.Text.Json.JsonElement', Description: 'Complete initial Workflow variable registry for the new Workflow.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Uses the current Run's snapshot, not a second catalog lookup or an embedded variable Schema. */
export function buildNativeWorkflowInitializeInputSchema(context) {
    nativeChildNotNull(context.ResourceSnapshot.Resources, 'source');
    let document = null;
    for (const resource of context.ResourceSnapshot.Resources) {
        if (resource === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (resource.RelativePath !== null && ordinalIgnoreCaseKey(resource.RelativePath) === ordinalIgnoreCaseKey(variablesSchemaPath)) {
            if (document !== null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
            document = resource;
        }
    }
    const text = document?.Content ?? nativeChildConfigurationError(`WorkflowAgent must preload '${variablesSchemaPath}' before workflow_initialize can be created.`);
    const parse = (json) => NativeJsonDomNode.parse(json, undefined, {}, context.JsonDomHashContext);
    const variablesSchema = parse(text)?.asObject() ?? nativeChildConfigurationError(`Workflow variable Schema '${variablesSchemaPath}' must be a JSON object.`);
    const variableDefinitions = variablesSchema.get('$defs')?.asObject() ?? nativeChildConfigurationError(`Workflow variable Schema '${variablesSchemaPath}' must define its reusable contracts.`);
    const variablesContract = variablesSchema.deepClone().asObject();
    variablesContract.remove('$defs');
    const definitions = variableDefinitions.deepClone().asObject();
    definitions.set('workflowIntent', parse(workflowIntentJson));
    const schema = parse(`{"type":"object","additionalProperties":false,"required":["workflow","variables"],"properties":{
    "workflow":{"$ref":"#/$defs/workflowIntent","description":"New Workflow identity, metadata, and immutable workflowType. Use workflowType=2 for an approval Workflow."}
  }}`).asObject();
    schema.get('properties').asObject().set('variables', variablesContract.deepClone());
    schema.set('$defs', definitions);
    schema.get('properties').get('variables').asObject().set('description', parse('"Complete initial variable registry for a new Workflow. Add one compatible basic variable plus any supporting listref definitions for every persisted Form field already confirmed by the request before delegating Form creation. Required when creating. Empty arrays are allowed only when the Workflow genuinely has no persisted fields."'));
    return schema.toJsonString();
}
export class NativeWorkflowInitializeTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'workflow_initialize';
    policy;
    constructor(bindings) {
        super(createNativeFormBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeWorkflowInitializeTool.ToolName; }
    get EventDisplayName() { return 'Create Workflow'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get Policy() { return this.policy; }
    get Description() {
        return 'Create and initialize the current Workflow exactly once. Pass workflow with key, name, description, '
            + 'and workflowType (1=list, 2=approval, 3=scheduled), plus variables. Put every named or typed business value in variables.basic, '
            + 'including persisted Form fields, QueryData fieldMap targets, routing values, and values referenced '
            + 'by later nodes or formulas, plus any supporting listref definitions. variables.tempVars is only for '
            + 'runtime ID references shaped exactly as {id}; never add name, type, or value and never use it for a '
            + 'QueryData output or routing value. Do not supply or change an ID. This Tool is only available for a '
            + 'new, Engine-owned Definition; the delegating Engine assigns its ID when it persists the result. '
            + 'An empty variable registry is valid only when the new Workflow genuinely has no persisted fields.';
    }
    get Parameters() { return nativeWorkflowInitializeParameters; }
    GetInputSchemaJson(context) { return buildNativeWorkflowInitializeInputSchema(this.bindings.GetExecutionBindings(context)); }
    CreateEventDescription(call) {
        const args = this.Platform.GetCallArguments(call);
        if (args === null)
            return this.DescribeEvent(call, null);
        const found = this.Platform.TryGetCallArgument(args, 'workflow');
        if (found.Found) {
            const value = found.Value;
            if (value !== null) {
                const workflow = value instanceof NativeJsonElement ? value : this.Platform.SerializeDefaultToElement(value);
                if (workflow.valueKind === 'Object') {
                    const nameProperty = workflow.tryGetProperty('name'), keyProperty = workflow.tryGetProperty('key');
                    const name = nameProperty?.valueKind === 'String' ? nameProperty.getString() : null, key = keyProperty?.valueKind === 'String' ? keyProperty.getString() : null;
                    if (name !== null && key !== null && !isBuilderWhitespace(name) && !isBuilderWhitespace(key))
                        return `'${name}' (key=${key})`;
                }
            }
        }
        return this.DescribeEvent(call, ['workflow.name', 'workflow.key']);
    }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeWorkflowInitializeHandler(this.bindings.GetExecutionBindings(context)), this.Parameters);
    }
}
export function createNativeWorkflowInitializeHandler(context) {
    const inputSchema = buildNativeWorkflowInitializeInputSchema(context);
    return async (workflow, variables, signal) => {
        const current = context.AgentContext.GetRequired(context.WorkflowContextType), existing = current.State.WorkflowDefinition;
        if (existing !== null)
            return NativeToolExecutionResult.Reject('workflow_already_initialized', `Workflow '${existing.Key ?? ''}' is already initialized.`, { key: existing.Key });
        const inputNode = new NativeJsonDomObject([
            ['workflow', NativeJsonDomNode.parse(workflow.getRawText(), undefined, {}, context.JsonDomHashContext)],
            ['variables', NativeJsonDomNode.parse(variables.getRawText(), undefined, {}, context.JsonDomHashContext)],
        ], undefined, context.JsonDomHashContext);
        const input = new NativeJsonElement(inputNode.toJsonString('default'));
        const result = compileNativeJsonSchemaRaw(inputSchema).evaluateHierarchyText(input.getRawText());
        if (!result.valid) {
            const issues = [...new Set(getNativeSchemaListDetails(result).filter(detail => !detail.valid)
                    .map(detail => `${detail.path} [${detail.evaluationPath}]`))].slice(0, 20);
            return NativeToolExecutionResult.Reject('workflow_initialization_invalid', 'Workflow initialization input does not match the authoritative Schema.', { issues });
        }
        let requirements;
        try {
            requirements = readNativeWorkflowInitializationRequirements(input);
        }
        catch (error) {
            if (!(error instanceof NativeChildRuntimeError) || error.exceptionType !== 'AIPlanningException')
                throw error;
            return NativeToolExecutionResult.Reject('workflow_initialization_invalid', error.message);
        }
        const definition = requirements.Workflow, variablesValue = requirements.Variables;
        const scope = current.Requirements?.ContextScope;
        const frame = scope ? readNativeListDesignPlanExecutionFrame(scope) : null;
        if (frame) {
            const plan = context.ReportPlan, reference = frame.PlanRef;
            const tree = plan && reference ? await plan.store.GetAsync(plan.tenantId, reference.RevisionId, signal) : null;
            if (!plan || !reference || !tree?.Revision || tree.Revision.ChatId !== plan.chatId || tree.Revision.TreeHash !== frame.TreeHash)
                return NativeToolExecutionResult.Reject('approved_workflow_plan_unavailable', 'The fixed Workflow plan is unavailable.');
            const source = plan.validator.Resolve(tree, reference).Contract?.WorkflowReportSource;
            if (source) {
                try {
                    if (definition.Key !== source.WorkflowKey)
                        throw new NativeChildRuntimeError('InvalidDataException', 'Workflow key does not match the approved Form Report source.');
                    const normalized = new NativeJsonElement(serializeNativeJson(variablesValue, nativeWorkflowVariablesJsonType, 'context'));
                    NativeFormReportPlanCompletionCore.RequireDeclaredWorkflowFields(normalized, source.Fields ?? []);
                }
                catch (error) {
                    if (!(error instanceof NativeChildRuntimeError) || error.exceptionType !== 'InvalidDataException')
                        throw error;
                    return NativeToolExecutionResult.Reject('workflow_report_source_mismatch', error.message, { retryable: true });
                }
            }
        }
        await context.AgentContext.UpdateStateAsync(context.WorkflowContextType, current => current.State.Initialize(requirements), signal);
        if (definition === null || variablesValue === null || variablesValue.Basic === null || variablesValue.ListReferences === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return new NativeToolExecutionResult({ initialized: true, id: definition.Id, key: definition.Key, workflowType: definition.WorkflowType,
            variableCount: variablesValue.Basic.length, listReferenceCount: variablesValue.ListReferences.length });
    };
}
