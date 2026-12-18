import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeListObject as n, anyNativeListSequence as any, validateAllNativeDataListLayouts, validateCompleteNativeFormReportViewFields, validateCompleteNativeReportViewResults, nativeDataReportDefinitionJsonType } from '../core/index.js';
/** Entire DataReportViewSupport.CompleteAsync; validation precedes the one State record update. */
export class NativeDataReportViewSupportRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async CompleteAsync(cancellationToken) {
        const b = this.Bindings, context = b.Factory, agent = context.AgentContext.GetRequired(b.ContextType), state = agent.DataReportState;
        const draft = state.ViewDraft ?? (() => { throw new NativeChildRuntimeError('AIExecutionStateException', 'Report views are not registered.', 'AI_EXECUTION_INVALID_STATE'); })();
        if (draft.Completed)
            return;
        if (any(draft.Operations, operation => n(operation).Result === null))
            throw new NativeChildRuntimeError('ArgumentException', 'Every requested view must finish successfully before finalization.');
        const views = draft.ResolveViews(agent.Bindings.ViewDraftPrimitives), definition = b.WithRecord(state.Definition, () => ({ Views: views }));
        validateAllNativeDataListLayouts(views, 64);
        for (const view of n(views))
            validateCompleteNativeFormReportViewFields(n(view), n(definition).Fields);
        validateCompleteNativeReportViewResults(state.ApprovedViews, views, definition.Fields, b.ViewOperations, state.ApprovedViewApplicationCategory);
        const support = b.DefinitionSupport;
        if (!support.Schemas.IsValid(support.Schemas.Evaluate(support.Schemas.FromText(context.ResourceSnapshot.ResultSchemaJson), support.Primitives.SerializeToElement(definition, nativeDataReportDefinitionJsonType, 'context'), null)))
            throw new NativeChildRuntimeError('ArgumentException', 'The completed Data Report views do not match the result Schema.');
        await context.AgentContext.UpdateStateAsync(b.ContextType, current => current.Bindings.State.WithRecord(current.State, () => ({ Definition: definition, ViewDraft: b.WithRecord(draft, () => ({ Completed: true })) })), cancellationToken);
    }
}
