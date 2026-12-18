import { getCompleteNativeFormReportContextStateData } from './form-report-native-context.js';
import { completeNativeFormReportViewsForDataListValidation, validateCompleteNativeFormReportViewFields, validateAllNativeDataListLayouts, applyCompleteNativeReportViewFormMetadata, validateCompleteNativeReportViewResult, nativeFormReportNotNull as n, nativeFormReportSource as source, nativeFormReportSingle as single } from '../core/index.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { nativeExecutionStateError } from './native-child-errors.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
/** Full FormReportLayoutArtifactApplicator, reusing the one shared ChildArtifactApplicatorBase. */
export class NativeFormReportLayoutArtifactApplicator extends NativeChildArtifactApplicatorBase {
    bindings;
    constructor(bindings) {
        super('FormReportAgent', 'list-layout-definition', bindings.LayoutType);
        this.bindings = bindings;
    }
    async ApplyAsync(parentContext, artifact, expectedTargetKey, cancellationToken) {
        // Source deliberately captures and may replace layout across actual SDK update callback invocations.
        let layout = this.Parse(artifact);
        const layoutId = NativeFormReportLayoutArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, layout.LayoutId, 'LayoutID');
        await parentContext.UpdateStateAsync(this.bindings.ContextType, current => {
            const state = getCompleteNativeFormReportContextStateData(current), composite = state.Definition
                ?? nativeExecutionStateError('Form Report definition must be initialized before views are applied.');
            validateCompleteNativeFormReportViewFields(layout, composite.Fields);
            const approved = state.ApprovedViews === null ? null : single(state.ApprovedViews, view => n(view).Title === layout.Title);
            if (approved !== null) {
                layout = applyCompleteNativeReportViewFormMetadata(approved, layout, this.bindings.NodeSerialization, this.bindings.JsonDomHashContext);
                validateCompleteNativeReportViewResult(approved, layout, composite.Fields, this.bindings.ViewResultOperations, state.ApprovedViewApplicationCategory);
            }
            else if (state.ApprovedViews !== null && state.ApprovedViews.length > 0)
                throw new NativeChildRuntimeError('ArgumentException', `View '${layout.Title ?? ''}' is not an approved configuration target.`);
            function* retained() {
                for (const view of source(composite.Views))
                    if (n(view).LayoutId !== layoutId)
                        yield n(view);
                yield layout;
            }
            function* updated() {
                for (const view of retained())
                    yield view.LayoutId === layoutId ? view : { ...view, IsDefault: layout.IsDefault ? false : view.IsDefault };
            }
            const views = [...updated()];
            const validating = completeNativeFormReportViewsForDataListValidation(views, this.bindings.JsonDomHashContext);
            if (this.bindings.ValidateAll === undefined)
                validateAllNativeDataListLayouts(validating, 32, false);
            else
                this.bindings.ValidateAll(validating, 32, false);
            return this.bindings.AsAgentState({ ...state, Definition: { ...composite, Views: views },
                AppliedCustomViewIds: source(state.AppliedCustomViewIds).filter(id => id !== layoutId).concat(layoutId) });
        }, cancellationToken);
        return [layoutId, true];
    }
}
