import { nativeListObject, validateAllNativeDataListLayouts } from '../core/index.js';
import { NativeChildArtifactApplicatorBase } from './native-child-artifact-applicator.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { nativeExecutionStateError } from './native-child-errors.js';
/** Complete Source applicator; shared Parse/target/idempotency/Upsert/AddApplied remain in the single base. */
export class NativeDataListLayoutArtifactApplicator extends NativeChildArtifactApplicatorBase {
    ContextType;
    constructor(artifactType, ContextType) {
        super('ListAgent', 'list-layout-definition', artifactType);
        this.ContextType = ContextType;
    }
    async ApplyAsync(parentContext, artifact, expectedTargetKey, signal) {
        const layout = this.Parse(artifact), context = parentContext.GetRequired(this.ContextType);
        // Source checks the initial definition before target validation; the updater separately re-reads current State.
        context.State.ListDefinition ?? nativeExecutionStateError('Data List definition must be initialized before child layouts are applied.');
        const layoutId = NativeDataListLayoutArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, layout.LayoutId, 'LayoutID');
        if (NativeDataListLayoutArtifactApplicator.IsAlreadyApplied(context.State.AppliedChildArtifacts, artifact))
            return [layoutId, false];
        await parentContext.UpdateStateAsync(this.ContextType, current => {
            const currentDefinition = current.State.ListDefinition ?? nativeExecutionStateError('Data List definition must be initialized before child layouts are applied.');
            const layouts = NativeDataListLayoutArtifactApplicator.Upsert(currentDefinition.Layouts, item => nativeListObject(item).LayoutId, layoutId, layout).map(value => {
                const item = nativeListObject(value);
                return { ...item, IsDefault: item.LayoutId === layoutId ? layout.IsDefault : layout.IsDefault ? false : item.IsDefault };
            });
            validateAllNativeDataListLayouts(layouts, nativeListObject(currentDefinition.ListInfo).Type, false);
            return new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...currentDefinition, Layouts: layouts },
                AppliedChildArtifacts: NativeDataListLayoutArtifactApplicator.AddApplied(current.State.AppliedChildArtifacts, artifact) });
        }, signal);
        return [layoutId, true];
    }
}
