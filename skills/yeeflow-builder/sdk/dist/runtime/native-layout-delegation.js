import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest, NativeAgentPlanConfirmationMode } from '../contracts/native-child-agent.js';
import { NativePlanConfirmationStatus } from '../contracts/native-task-runtime-state.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject, nativeListEnumerable, readNativeDataListViewIndex, deserializeNativeJson, serializeNativeJson } from '../core/index.js';
import { NativeListAgentContext } from './native-list-context.js';
import { NativeTaskRuntimeStateAccessor } from './native-task-runtime-state.js';
import { NativeChildArtifactIntegrator } from './native-child-artifact-integrator.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const intentType = { kind: 'object', name: 'DataListLayoutDelegationTool.Intent', members: [
        ...['operation', 'requirement'].map(name => ({ name, type: { kind: 'string' } })),
        { name: 'type', type: { kind: 'int32', nullable: true } }, ...['title', 'layoutId'].map(name => ({ name, type: { kind: 'string', nullable: true } })),
        ...['targetDefault', 'isDefault', 'isItemPerm'].map(name => ({ name, type: { kind: 'boolean', nullable: true } })),
    ] };
export const nativeLayoutDelegationContinuationJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListLayoutDelegationTool+ContinuationState', constructorParameters: true,
    members: [{ name: 'TargetLayoutId', type: { kind: 'string' } }] };
export function resolveNativeCreateViewType(viewKind, legacyType) {
    if (isBuilderWhitespace(viewKind ?? ''))
        return legacyType;
    const values = new Map([['list', 0], ['gallery', 999], ['calendar', 100], ['kanban', 104], ['gantt', 105], ['timeline', 102], ['news', 998]]);
    return values.get(trimBuilderWhitespace(viewKind).toLowerCase()) ?? nativeChildArgument('viewKind must be a supported canonical view kind.', 'viewKind');
}
function singleLayout(values, id) {
    let result = null;
    for (const value of nativeListEnumerable(values)) {
        const layout = nativeListObject(value);
        if (layout.LayoutId !== id)
            continue;
        if (result !== null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
        result = layout;
    }
    if (result === null)
        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains no matching element');
    return result;
}
/** Entire original delegation Handler; full State and child sequence/Artifact implementations are reused. */
export class NativeDataListLayoutDelegationHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async DelegateAsync(operation, requirement, viewKind = null, type = null, title = null, layoutId = null, targetDefault = null, isDefault = null, isItemPerm = null, signal) {
        if (operation !== 'create' && operation !== 'update')
            return NativeToolExecutionResult.Reject('invalid_layout_operation', 'operation must be create or update.');
        if (isBuilderWhitespace(requirement ?? ''))
            return NativeToolExecutionResult.Reject('layout_requirement_required', 'requirement is required.');
        const normalizedId = isBuilderWhitespace(layoutId ?? '') ? null : trimBuilderWhitespace(layoutId), normalizedTitle = isBuilderWhitespace(title ?? '') ? null : trimBuilderWhitespace(title);
        if (targetDefault === true && operation !== 'update')
            return NativeToolExecutionResult.Reject('target_default_update_only', 'targetDefault is valid only for operation=update.');
        if (targetDefault === true && normalizedId !== null)
            return NativeToolExecutionResult.Reject('layout_target_conflict', 'Specify layoutId or targetDefault, not both.');
        const listContext = this.Services.AgentContext.GetRequired(this.Services.ContextType), definition = listContext.State.ListDefinition;
        if (definition === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Data List definition must be initialized or loaded before a layout Agent is delegated.');
        const selectsDefaultTarget = targetDefault === true || targetDefault === null && isDefault === true;
        const effectiveOperation = operation === 'update' && normalizedId === null && selectsDefaultTarget && readNativeDataListViewIndex(definition).length === 0 ? 'create' : operation;
        const effectiveType = effectiveOperation === 'create' ? resolveNativeCreateViewType(viewKind, type) : type;
        if (effectiveOperation === 'create') {
            if (normalizedId !== null)
                return NativeToolExecutionResult.Reject('layout_id_forbidden_on_create', 'layoutId is generated for a new view. Omit it; a title is not a LayoutID.');
            if (effectiveType === null || normalizedTitle === null)
                return NativeToolExecutionResult.Reject('layout_create_details_required', 'Creating a view requires both type and title.');
        }
        else {
            if (normalizedId === null && !selectsDefaultTarget)
                return NativeToolExecutionResult.Reject('layout_update_target_required', 'Updating a view requires an existing layoutId, unless targetDefault is true to target the current default view.');
            if (normalizedId !== null && ![...nativeListEnumerable(definition.Layouts)].some(layout => nativeListObject(layout).LayoutId === normalizedId))
                return NativeToolExecutionResult.Reject('layout_not_found', `Data List view '${normalizedId}' was not found. layoutId must be a trusted LayoutID, not a view title.`, { layoutId: normalizedId });
        }
        if (listContext.IsCreateContinuation && effectiveOperation === 'update') {
            const completed = normalizedId === null ? [...nativeListEnumerable(definition.Layouts)].find(layout => nativeListObject(layout).IsDefault) ?? null : singleLayout(definition.Layouts, normalizedId);
            if (completed !== null)
                return NativeToolExecutionResult.Ok({ delegated: false, skipped: true, layoutId: completed.LayoutId, reason: 'completed_view_in_create_continuation',
                    instruction: 'This view was already completed during the create operation. Do not update it merely to replay the approved creation plan; continue with the remaining incomplete work and final validation.' });
        }
        const plan = this.Services.RuntimeState.GetPlanConfirmation();
        if (this.Services.AgentDefinition.Planning.ConfirmationMode === NativeAgentPlanConfirmationMode.User && plan?.Status !== NativePlanConfirmationStatus.Approved)
            return NativeToolExecutionResult.Reject('approved_plan_required', 'ListLayoutAgent cannot be delegated until the user approves the current plan.');
        const intent = new NativeJsonElement(serializeNativeJson({ operation: effectiveOperation, requirement: trimBuilderWhitespace(requirement), type: effectiveType,
            title: normalizedTitle, layoutId: normalizedId, targetDefault, isDefault, isItemPerm }, intentType, 'context'), { maxDepth: 224 });
        const sequence = await this.Services.CreateChildAgentSequenceAsync([nativeChildAgentRequest({ AgentType: 'ListLayoutAgent', DisplayTitle: normalizedTitle ?? 'Update Data List view',
                TargetObjectKey: normalizedId, UserMessage: intent.getRawText() })], signal);
        const continuation = { TargetLayoutId: normalizedId };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, continuation, this.Services.StorageSerializer);
    }
}
export class NativeDataListLayoutDelegationContinuation {
    Services;
    Resume;
    constructor(Services, Resume) {
        this.Services = Services;
        this.Resume = Resume;
    }
    async ResumeAsync(context, signal) {
        const state = deserializeNativeJson(this.Resume.GetContinuationState(context).getRawText(), nativeLayoutDelegationContinuationJsonType, 'context');
        if (state === null)
            throw new NativeChildRuntimeError('InvalidDataException', 'Data List layout delegation continuation is invalid.');
        const results = nativeListObject(this.Resume.GetChildResults(context));
        if (results.length !== 1)
            throw new NativeChildRuntimeError('InvalidDataException', 'Data List layout delegation must receive exactly one child result.');
        const child = nativeListObject(results[0]), artifact = this.Resume.IsSuccessful(child) ? this.Resume.GetArtifact(child) : null;
        if (artifact === null)
            return NativeToolExecutionResult.Reject('delegated_agent_failed', this.Resume.GetErrorMessage(child) ?? 'ListLayoutAgent did not produce a completed layout.', { childRunId: nativeListObject(this.Resume.GetTask(child)).RunId, ErrorCode: this.Resume.GetErrorCode(child) });
        if (artifact.ArtifactType !== 'list-layout-definition')
            return NativeToolExecutionResult.Reject('unexpected_delegated_agent_artifact', 'ListLayoutAgent returned an unexpected Artifact.');
        const applied = await this.Services.Integrator.ApplyArtifactAsync(this.Services.AgentContext, artifact, state.TargetLayoutId, signal);
        return NativeToolExecutionResult.Ok({ delegated: true, applied: true, layoutId: applied.TargetKey, stateChanged: applied.StateChanged });
    }
}
export const nativeLayoutDelegationParameters = [
    { Name: 'operation', ClrType: 'System.String', Description: 'create for a new view; update for an existing or default view.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete natural-language configuration requirement for this one view.', Optional: false },
    { Name: 'viewKind', ClrType: 'System.String', Description: 'Canonical view kind for a new view. The server derives its numeric Type.', Optional: true, DefaultValue: null },
    { Name: 'type', ClrType: 'System.Nullable<System.Int32>', Description: 'Legacy numeric view Type. For a new view, provide viewKind instead.', Optional: true, DefaultValue: null },
    { Name: 'title', ClrType: 'System.String', Description: 'Required title when operation is create; optional replacement title when updating.', Optional: true, DefaultValue: null },
    { Name: 'layoutId', ClrType: 'System.String', Description: 'Existing trusted LayoutID. Required for a non-default update and forbidden for create.', Optional: true, DefaultValue: null },
    { Name: 'targetDefault', ClrType: 'System.Nullable<System.Boolean>', Description: 'Set true only with update and no layoutId to select the current unique default view as the target.', Optional: true, DefaultValue: null },
    { Name: 'isDefault', ClrType: 'System.Nullable<System.Boolean>', Description: 'Whether the created or updated view is the default view.', Optional: true, DefaultValue: null },
    { Name: 'isItemPerm', ClrType: 'System.Nullable<System.Boolean>', Description: 'Whether item permissions apply to this view.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeDataListLayoutDelegationTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'delegate_to_list_layout_agent';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeDataListLayoutDelegationTool.ToolName; }
    get EventDisplayName() { return 'Data List Layout Agent'; }
    get Description() { return 'Delegate one Data List view creation or update to ListLayoutAgent. Use create for every new view, including the first default view after custom-view initialization, and never supply layoutId; use update only with an existing LayoutID, or set targetDefault true to update the current default view.'; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeLayoutDelegationInputSchema; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['operation', 'title', 'layoutId']); }
    CreateHandler(context) {
        const handler = new NativeDataListLayoutDelegationHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((...args) => handler.DelegateAsync(...args), nativeLayoutDelegationParameters);
    }
    CreateContinuationHandler(context) {
        const continuation = new NativeDataListLayoutDelegationContinuation(this.bindings.GetExecutionServices(context), this.bindings.Resume);
        return this.bindings.BindContinuation((resume, signal) => continuation.ResumeAsync(resume, signal));
    }
}
export const nativeLayoutDelegationInputSchema = '{"type":"object","additionalProperties":false,"required":["operation","requirement"],"properties":{"operation":{"type":"string","enum":["create","update"]},"requirement":{"type":"string","minLength":1},"viewKind":{"type":"string","enum":["list","gallery","calendar","kanban","gantt","timeline","news"],"description":"For a new view, use this canonical kind; the server derives the immutable numeric Type. Use kanban for a status/stage board and timeline only for a chronological sequence."},"type":{"type":"integer","enum":[0,100,102,104,105,998,999],"description":"Legacy compatibility only. For a new view, use viewKind instead."},"title":{"type":"string","minLength":1},"layoutId":{"type":"string","minLength":1},"targetDefault":{"type":"boolean"},"isDefault":{"type":"boolean"},"isItemPerm":{"type":"boolean"}}}';
