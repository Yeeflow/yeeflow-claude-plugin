import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeCollectionSceneToolSupport, NativeCollectionActionSupport, NativeCollectionActionContinuationState, nativeCollectionActionContinuationStateJsonType, nativeListObject as n } from '../core/index.js';
import { NativeWorkflowCollectionControlAgentContext, NativeWorkflowKanbanControlAgentContext } from './native-specialized-control-context.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Entire original GetCollection context dispatch; Kanban short-circuits before selected-sample access. */
export function getNativeCollectionActionRoot(root, context) {
    if (n(root).get('type')?.getValue(nativeJsonDomTypes.string) === 'kanban')
        return root;
    const primaryId = context instanceof NativeWorkflowCollectionControlAgentContext ? n(context.State).SelectedSample?.PrimaryCollectionNodeId ?? null : null;
    return NativeCollectionSceneToolSupport.GetPrimaryCollection(root, primaryId);
}
export class NativeCollectionActionHandler {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ExecuteAsync(operation, requirement, actionId = null, usage = null, usages = null, cancellationToken) {
        const b = this.Context, request = b.Actions.ParseRequest(operation, requirement, actionId, usage, usages);
        const root = b.Support.GetCurrentDefinition(b.AgentContext.Current), collection = getNativeCollectionActionRoot(root, b.AgentContext.Current);
        const existingAction = request.ActionId === null ? null : b.Actions.FindAction(collection, request.ActionId);
        if (request.Operation === 'update' && existingAction === null)
            return Result.Reject('collection_action_not_found', `Collection Action '${request.ActionId ?? ''}' was not found.`, { actionId: request.ActionId });
        b.Actions.ValidateUsages(root, collection, request.Usages);
        const intent = new Obj(undefined, undefined, b.Actions.Primitives.HashContext);
        intent.set('operation', Val.create(request.Operation === 'update' ? 'edit' : 'create', nativeJsonDomTypes.string));
        intent.set('requirement', Val.create(request.Requirement, nativeJsonDomTypes.string));
        intent.set('ownerType', Val.create('collection', nativeJsonDomTypes.string));
        const dataSource = collection.get('attrs')?.get('data');
        if (dataSource != null)
            intent.set('collectionDataSource', dataSource.deepClone());
        if (existingAction !== null)
            intent.set('targetAction', existingAction.deepClone());
        const sequence = await createNativeChildAgentSequence(b.ChildFactory, [nativeChildAgentRequest({ AgentType: 'ActionAgent', UserMessage: b.SerializeDefaultNode(intent),
                DisplayTitle: request.Operation === 'create' ? 'Create Collection Action' : 'Update Collection Action', TargetObjectKey: request.ActionId,
                InitialDefinition: existingAction === null ? null : b.SerializeContextNodeToElement(existingAction) })], cancellationToken);
        return Result.WaitForChildAgents(sequence, new NativeCollectionActionContinuationState(request.Operation, request.ActionId, request.Usages), b.ToolResultSerializer);
    }
}
export class NativeCollectionActionContinuation {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ResumeAsync(context, cancellationToken) {
        if (n(n(context).ChildResults).length !== 1)
            return Result.Reject('collection_action_child_result_invalid', 'Collection Action upsert expected exactly one ActionAgent result.');
        const child = n(context.ChildResults[0]);
        if (!child.IsSuccessful || child.Artifact === null)
            return Result.Reject('collection_action_agent_failed', child.ErrorMessage ?? 'ActionAgent did not produce a completed Collection Action.', { childRunId: n(child.Task).RunId, ErrorCode: child.ErrorCode });
        const b = this.Context, state = b.DeserializeContextContinuation(context.ContinuationState.getRawText(), nativeCollectionActionContinuationStateJsonType) ?? invalidData('Collection Action continuation state is invalid.');
        const action = Node.parse(n(child.Artifact).Content, undefined, {}, b.Actions.Primitives.HashContext)?.asObject() ?? invalidData('ActionAgent Artifact must be a JSON object.');
        const actionId = b.Actions.ReadRequiredString(action, 'id');
        if (state.ActionId !== null && state.ActionId !== actionId)
            return Result.Reject('collection_action_id_changed', 'ActionAgent changed the immutable Collection Action ID during update.', { expectedActionId: state.ActionId, actualActionId: actionId });
        if (action.get('type')?.getValue(nativeJsonDomTypes.string) !== 'coll')
            return Result.Reject('collection_action_type_invalid', "Collection Action must have root type 'coll'.");
        await b.AgentContext.SetDefinitionAsync(b.Actions.UpsertActionAndBindUsages(b.Support.GetRequiredDefinition(b.AgentContext.Current), action, actionId, state.Usages), cancellationToken);
        return new Result({ action: { id: actionId, name: b.Actions.ReadRequiredString(action, 'name'), type: 'coll' }, operation: state.Operation, usagesUpdated: n(state.Usages).length });
    }
}
export const nativeCollectionActionParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: 'Create a new Collection Action or update an existing one.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete Collection Action business behavior, forwarded verbatim to ActionAgent. Put every action_button binding only in usage or usages.', Optional: false },
    { Name: 'actionId', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Existing Collection Action ID, required for update and omitted for create.', Optional: true, DefaultValue: null },
    { Name: 'usage', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Optional one Collection action_button to bind after the Action is created or updated.', Optional: true, DefaultValue: null },
    { Name: 'usages', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: 'Optional Collection action_buttons to bind after the Action is created or updated.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeCollectionUpsertActionTool extends NativeAIBuilderTool {
    Bindings;
    static ToolName = 'collection_upsert_action';
    constructor(Bindings) {
        super(createNativeBuilderToolPlatform(Bindings.Base, Bindings.Factory));
        this.Bindings = Bindings;
    }
    get Name() { return NativeCollectionUpsertActionTool.ToolName; }
    get EventDisplayName() { return 'Upsert Collection Action'; }
    get AgentContextType() { return this.Bindings.GetContextType(NativeWorkflowCollectionControlAgentContext); }
    get Description() { return "Create or update one Collection-owned Action through ActionAgent. The resulting Action is stored in the current Collection attrs.actions, must use type 'coll', and can be bound to existing Collection action_button controls. The requirement is Action behavior only; pass button binding only through usage or usages."; }
    get InputSchemaJson() { return nativeCollectionActionInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'actionId']); }
    CreateHandler(context) { return this.Bindings.BindHandler(new NativeCollectionActionHandler(this.Bindings.GetExecutionBindings(context)), nativeCollectionActionParameters); }
    CreateContinuationHandler(context) { return this.Bindings.MaterializeContinuation(new NativeCollectionActionContinuation(this.Bindings.GetExecutionBindings(context))); }
}
/** Original ten-line derived wrapper, with the single durable parent pipeline. */
export class NativeKanbanUpsertActionTool extends NativeCollectionUpsertActionTool {
    get Name() { return 'kanban_upsert_action'; }
    get EventDisplayName() { return 'Upsert Kanban Action'; }
    get AgentContextType() { return this.Bindings.GetContextType(NativeWorkflowKanbanControlAgentContext); }
    get Description() { return super.Description.replaceAll('Collection', 'Kanban'); }
    get InputSchemaJson() { return super.InputSchemaJson.replaceAll('Collection', 'Kanban').replaceAll('collection_configure_children', 'kanban_configure_children'); }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'actionId']); }
}
export const nativeCollectionActionInputSchema = `{
  "type": "object",
  "additionalProperties": false,
  "required": ["operation", "requirement"],
  "properties": {
    "operation": { "type": "string", "enum": ["create", "update"] },
    "actionId": { "type": "string", "minLength": 1, "maxLength": 128 },
    "requirement": {
      "type": "string",
      "minLength": 1,
      "maxLength": 20000,
      "description": "Only the complete business behavior of the Action. It is forwarded verbatim to ActionAgent, which owns Step selection and Step attribute defaults. Do not include an action_button, button binding, button ID, control_action, or other control-reference details."
    },
    "usages": {
      "type": "array",
      "maxItems": 20,
      "items": { "$ref": "#/$defs/usage" },
      "description": "Optional Collection action buttons to bind after ActionAgent returns the final Action ID."
    },
    "usage": {
      "$ref": "#/$defs/usage",
      "description": "Optional one Collection action button to bind. Use usages to bind the same Action to more than one button."
    }
  },
  "$defs": {
    "usage": {
      "type": "object",
      "additionalProperties": false,
      "required": ["type", "objectId"],
      "properties": {
        "type": { "const": "action_button" },
        "objectId": {
          "type": "string",
          "minLength": 1,
          "description": "ID returned by collection_configure_children for the Collection action_button to bind."
        }
      }
    }
  },
  "allOf": [
    {
      "if": { "properties": { "operation": { "const": "update" } } },
      "then": { "required": ["actionId"] }
    },
    {
      "if": { "properties": { "operation": { "const": "create" } } },
      "then": { "not": { "required": ["actionId"] } }
    }
  ]
}
`;
