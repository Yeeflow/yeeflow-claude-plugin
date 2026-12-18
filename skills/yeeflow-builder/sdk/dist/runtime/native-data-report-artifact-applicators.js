import { validateCompleteNativeFormReportViewFields, validateCompleteNativeReportViewResult, validateNativeDataListLayout, validateAllNativeDataListLayouts, nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any } from '../core/index.js';
import { NativeDataReportAgentContextRuntime, bindNativeDataReportStateInterface } from './native-data-report-agent-context.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { nativeExecutionStateError as invalid } from './native-child-errors.js';
/** Entire DataReportChildArtifactApplicator.cs, forwarding to the actual full DraftSupport. */
export class NativeDataReportChildArtifactApplicator {
    ArtifactType;
    DraftSupport;
    ParentAgentType = 'DataReportAgent';
    constructor(ArtifactType, DraftSupport) {
        this.ArtifactType = ArtifactType;
        this.DraftSupport = DraftSupport;
    }
    ApplyAsync(parentContext, artifact, expectedTargetKey, cancellationToken) {
        return this.DraftSupport.ApplyAsync(parentContext, artifact, expectedTargetKey, cancellationToken);
    }
}
/** Entire DataReportLayoutArtifactApplicator.cs, retaining idempotency and all saved-layout checks. */
export class NativeDataReportLayoutArtifactApplicator extends NativeChildArtifactApplicatorBase {
    Bindings;
    constructor(Bindings) {
        super('DataReportAgent', 'list-layout-definition', Bindings.LayoutType);
        this.Bindings = Bindings;
    }
    async ApplyAsync(parentContext, artifact, expectedTargetKey, cancellationToken) {
        const layout = this.Parse(artifact), layoutId = NativeDataReportLayoutArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, layout.LayoutId, 'LayoutID');
        let stateChanged = false;
        await parentContext.UpdateStateAsync(this.Bindings.ContextType, current => {
            const operations = current.Bindings.State, state = operations.GetStateData(current.State), draft = state.ViewDraft
                ?? invalid('Data Report views must be registered before applying a child layout.');
            const operation = this.Bindings.SingleOrDefault(draft.Operations, item => n(item).ChildRunId === artifact.RunId)
                ?? invalid('This child run is not a registered Data Report view operation.');
            if (operation.AppliedContentHash !== null) {
                if (operation.AppliedContentHash !== artifact.ContentHash)
                    invalid('The view child was already applied with a different content hash.');
                return current.State;
            }
            const request = operation.Request;
            if (n(request).LayoutId !== null && request.LayoutId !== layoutId
                || request.LayoutId === null && any(draft.RetainedViews, view => n(view).LayoutId === layoutId)
                || any(draft.Operations, item => n(item).ChildRunId !== artifact.RunId && (item.Result?.LayoutId ?? null) === layoutId)
                || request.Title !== layout.Title || request.Type !== layout.Type || request.IsDefault !== layout.IsDefault)
                invalid('The returned view does not match its registered identity, title, Type or default status.');
            validateCompleteNativeFormReportViewFields(layout, n(state.Definition).Fields);
            const approved = state.ApprovedViews === null ? null : this.Bindings.SingleOrDefault(state.ApprovedViews, view => n(view).Title === layout.Title);
            if (approved !== null)
                validateCompleteNativeReportViewResult(approved, layout, n(state.Definition).Fields, this.Bindings.ViewResultOperations, state.ApprovedViewApplicationCategory);
            validateNativeDataListLayout(layout, 64);
            const updated = this.Bindings.Records.WithRecord(draft, () => ({ Operations: Array.from(source(draft.Operations), item => n(item).ChildRunId === artifact.RunId
                    ? this.Bindings.Records.WithRecord(n(item), () => ({ Result: layout, AppliedContentHash: artifact.ContentHash })) : item) }));
            validateAllNativeDataListLayouts(updated.ResolveViews(this.Bindings.Records), 64, false);
            stateChanged = true;
            return bindNativeDataReportStateInterface(operations.WithRecord(current.State, () => ({ ViewDraft: updated })), operations, current.Bindings.DesignerBaseline);
        }, cancellationToken);
        return [layoutId, stateChanged];
    }
}
