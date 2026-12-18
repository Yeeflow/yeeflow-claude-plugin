import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeChildAgentRequest, NativeChildAgentStartMode } from '../contracts/native-child-agent.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, singleNativeListSequence as single, nativeJsonElementDeepEquals, NativeDataReportViewDraft, NativeDataReportViewOperation, nativeDataReportViewRequestJsonType, validateNativeDataReportViewRequests, completeNativeReportViewChildRequirement } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
export const nativeDataReportBuildViewsInputSchema = '{"type":"object","additionalProperties":false,"required":["views"],"properties":{"views":{"type":"array","minItems":1,"maxItems":20,"items":{"type":"object","additionalProperties":false,"required":["title","type","isDefault","requirement"],"properties":{"title":{"type":"string","minLength":1},"type":{"type":"integer","enum":[0,100,102,105,998,999]},"isDefault":{"type":"boolean"},"requirement":{"type":"string","minLength":1},"layoutId":{"type":["string","null"]}}}}}}';
export const nativeDataReportBuildViewsParameters = [
    { Name: 'views', ClrType: 'Akmii.AIBuilder.Engine.Context.DataReportViewRequest[]', Description: 'Approved requested view changes in plan order. Include complete displayed fields/order, sorting, view filtering and Type-specific settings in requirement. layoutId targets an existing view on update; omit for creation.', Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeDataReportViewContinuationState {
    ChildRunIds;
    constructor(ChildRunIds) {
        this.ChildRunIds = ChildRunIds;
    }
}
export const nativeDataReportViewContinuationStateJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportBuildViewsTool.ContinuationState', constructorParameters: true,
    members: [{ name: 'ChildRunIds', type: { kind: 'array', element: { kind: 'int64' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } }] };
const messageType = { kind: 'object', name: 'DataReportBuildViewsTool.DispatchNextAsync', members: [
        { name: 'operation', type: { kind: 'string' } }, { name: 'requirement', type: { kind: 'string' } }, { name: 'title', type: { kind: 'string' } },
        { name: 'type', type: { kind: 'int32' } }, { name: 'layoutId', type: { kind: 'string' } }, { name: 'isDefault', type: { kind: 'boolean' } },
    ] };
/** Entire original Handler, Continuation and DispatchNextAsync, sharing one frozen request list and actual parent State. */
export class NativeDataReportBuildViewsHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    IsCaught(error) { const s = this.Bindings.DefinitionSupport; return s.ExceptionIs(error, 'ArgumentException') || s.ExceptionIs(error, 'AIExecutionStateException') || s.ExceptionIs(error, 'JsonException'); }
    async ExecuteAsync(views, cancellationToken) {
        const b = this.Bindings, context = b.Factory, p = b.Primitives;
        try {
            const state = context.AgentContext.GetRequired(b.ContextType).DataReportState, graph = state.Draft, metadata = state.Metadata;
            if (graph === null || metadata === null)
                return NativeToolExecutionResult.Reject('datareport_draft_missing', 'Set report metadata and prepare its graph before building views.');
            if (any(graph.Operations, operation => n(operation).AppliedContentHash === null))
                return NativeToolExecutionResult.Reject('datareport_draft_incomplete', 'Finish every filter/formula operation before building views.');
            const approved = state.ApprovedViews;
            if (approved !== null && approved.length > 0) {
                if (n(views).length !== approved.length || [...p.DistinctOrdinal(select(views, request => n(request).Title))].length !== n(views).length
                    || any(views, request => !any(approved, view => n(view).Title === n(request).Title && n(view).Type === n(request).Type
                        && n(view).IsDefault === n(request).IsDefault && n(view).LayoutId === n(request).LayoutId)))
                    return NativeToolExecutionResult.Reject('report_view_configuration_mismatch', 'Submit exactly the approved view configuration targets, including configured standard/default views.', { views: approved });
                views = [...select(views, request => b.WithRecord(n(request), () => ({ Requirement: completeNativeReportViewChildRequirement(n(single(approved, view => n(view).Title === n(request).Title))) })))];
            }
            const registered = state.ViewDraft;
            if (registered !== null) {
                const serializer = b.DefinitionSupport.Primitives;
                if (!nativeJsonElementDeepEquals(serializer.SerializeToElement(views, { kind: 'array', element: nativeDataReportViewRequestJsonType, collection: 'System.Array' }, 'context'), serializer.SerializeToElement(select(registered.Operations, operation => n(operation).Request), { kind: 'array', element: nativeDataReportViewRequestJsonType, collection: 'System.Collections.Generic.IEnumerable`1' }, 'context')))
                    return NativeToolExecutionResult.Reject('datareport_views_frozen', 'Registered view requirements cannot be replaced during this execution.');
                if (registered.Completed)
                    return NativeToolExecutionResult.Ok({ configured: true, alreadyApplied: true });
            }
            else {
                const retained = state.IsEditingExisting ? n(state.Definition).Views : [];
                validateNativeDataReportViewRequests(views, retained, p);
                if (state.FinalizedDraftId !== graph.DraftId) {
                    const built = await b.SetDefinition.BuildAsync(metadata, graph.Resource, cancellationToken, true);
                    if (built.Status !== NativeToolExecutionStatus.Completed)
                        return built;
                }
                const draft = new NativeDataReportViewDraft([...select(views, request => new NativeDataReportViewOperation(request, context.IdGenerator.NextId()))], retained);
                await context.AgentContext.UpdateStateAsync(b.ContextType, current => current.Bindings.State.WithRecord(current.State, () => ({ ViewDraft: draft, Definition: b.WithRecord(current.DataReportState.Definition, () => ({ Views: [] })) })), cancellationToken);
            }
            return await this.DispatchNextAsync(cancellationToken);
        }
        catch (error) {
            if (this.IsCaught(error))
                return NativeToolExecutionResult.Reject('datareport_views_invalid', b.DefinitionSupport.Primitives.ExceptionMessage(error));
            throw error;
        }
    }
    async ResumeAsync(context, cancellationToken) {
        const b = this.Bindings, p = b.Primitives, state = p.DeserializeContinuation(context.ContinuationState, p.ContinuationType)
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Data Report view continuation state is missing.'); })();
        if (!p.SequenceEqualInt64(p.OrderInt64(state.ChildRunIds), p.OrderInt64(select(context.ChildResults, child => n(n(child).Task).RunId))))
            throw new NativeChildRuntimeError('InvalidDataException', 'Data Report view child results do not match the dispatched runs.');
        try {
            for (const child of source(context.ChildResults)) {
                if (!n(child).IsSuccessful || child.Artifact === null)
                    return NativeToolExecutionResult.Reject('datareport_view_failed', child.ErrorMessage ?? 'A requested Data Report view did not complete.');
                if (child.Artifact.ArtifactType !== 'list-layout-definition' || child.Artifact.RunId !== n(child.Task).RunId)
                    return NativeToolExecutionResult.Reject('datareport_views_invalid', 'A view child returned an unexpected artifact or run identity.');
                await b.Integrator.ApplyArtifactAsync(b.Factory.AgentContext, child.Artifact, n(n(single(n(b.Factory.AgentContext.GetRequired(b.ContextType).DataReportState.ViewDraft).Operations, operation => n(operation).ChildRunId === n(child.Task).RunId)).Request).LayoutId, cancellationToken);
            }
            return await this.DispatchNextAsync(cancellationToken);
        }
        catch (error) {
            if (this.IsCaught(error))
                return NativeToolExecutionResult.Reject('datareport_views_invalid', b.DefinitionSupport.Primitives.ExceptionMessage(error));
            throw error;
        }
    }
    async DispatchNextAsync(cancellationToken) {
        const b = this.Bindings, context = b.Factory, state = context.AgentContext.GetRequired(b.ContextType).DataReportState, draft = n(state.ViewDraft);
        let operation = null;
        for (const item of b.Primitives.OrderByDescending(where(draft.Operations, item => n(item).Result === null), item => n(draft.RetainedViews).length === 0 && n(n(item).Request).IsDefault)) {
            operation = item;
            break;
        }
        if (operation === null) {
            await b.ViewSupport.CompleteAsync(cancellationToken);
            return NativeToolExecutionResult.Ok({ configured: true, viewCount: n(n(context.AgentContext.GetRequired(b.ContextType).DataReportState.Definition).Views).length });
        }
        const index = b.Primitives.IndexOf([...source(draft.Operations)], operation), request = n(operation.Request);
        const sequence = await createNativeChildAgentSequence(context, [nativeChildAgentRequest({ ReservedRunId: operation.ChildRunId,
                AgentType: 'ListLayoutAgent', DisplayTitle: request.Title, TargetObjectKey: request.LayoutId, StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan,
                OperationKey: `datareport-view:${n(state.Draft).DraftId ?? ''}:${request.LayoutId ?? `new:${b.Primitives.FormatInt32CurrentCulture(index)}`}`,
                UserMessage: b.Primitives.SerializeMessage({ operation: request.LayoutId === null ? 'create' : 'update', requirement: request.Requirement,
                    title: request.Title, type: request.Type, layoutId: request.LayoutId, isDefault: request.IsDefault }, messageType),
            })], cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(sequence, new NativeDataReportViewContinuationState(sequence.ChildRunIds), b.StorageSerializer);
    }
}
export class NativeDataReportBuildViewsTool extends NativeAIBuilderTool {
    Bindings;
    static ToolName = 'datareport_build_views';
    constructor(Bindings) {
        super(createNativeBuilderToolPlatform(Bindings.Base, Bindings.Factory));
        this.Bindings = Bindings;
    }
    get Name() { return NativeDataReportBuildViewsTool.ToolName; }
    get EventDisplayName() { return 'Build Data Report Views'; }
    get Description() { return 'Build approved view configuration through ListLayoutAgent after graph operations finish, including sorting, columns, filters, access or type-specific settings on the standard/default view. Backing fields are generated first. Updates preserve untargeted views. Omit only when no view configuration is requested.'; }
    get AgentContextType() { return this.Bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeDataReportBuildViewsInputSchema; }
    CreateEventDescription(_call) { return null; }
    CreateHandler(context) { return this.Bindings.BindHandler(new NativeDataReportBuildViewsHandler(this.Bindings.GetExecutionBindings(context)), nativeDataReportBuildViewsParameters); }
    CreateContinuationHandler(context) { return this.Bindings.BindContinuation(new NativeDataReportBuildViewsHandler(this.Bindings.GetExecutionBindings(context))); }
}
