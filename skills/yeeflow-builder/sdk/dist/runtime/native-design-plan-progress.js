import { NativeDesignObjectRef as ObjectRef, nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignPlanTree as Tree, NativeDesignPlanSaveResult as SaveResult, NativeBusinessChatDomains, NativeDataListDesignPlanProgressCore as ListProgress, nativeListObject as n, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** All three original DesignPlanProgress.cs members, including the complete optimistic saved-progress transaction. */
export class NativeDesignPlanProgress {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async RecordSavedAsync(context, reference, savedObject, runId, cancellationToken, listExecution = null) {
        if (n(savedObject).Id === null || isBuilderWhitespace(n(savedObject).Id))
            invalid('Saved object identity is missing.');
        const store = n(context).DesignPlans ?? invalid('Approved plan store is unavailable.');
        for (let retry = 0; retry < 3; retry++) {
            const tree = await store.GetAsync(context.Task.TenantId, n(reference).RevisionId, cancellationToken)
                ?? invalid('Approved revision is unavailable.');
            const node = this.Bindings.Validator.Resolve(tree, reference);
            const reserved = this.Bindings.Dictionary.TryGetValue(n(n(tree.Revision).Execution).ReservedObjectIds, n(node).NodeId);
            if (reserved.Found && reserved.Value !== savedObject.Id)
                invalid('The saved object differs from its reserved identity.');
            const saved = this.Bindings.Dictionary.ToSavedObjectDictionaryOrdinal(n(n(tree.Revision).Execution).SavedObjects, pair => pair[0], pair => pair[1]);
            const existing = this.Bindings.Dictionary.TryGetValue(saved, node.NodeId);
            if (existing.Found && !nativeDesignObjectRefEquals(n(existing.Value).ObjectRef, savedObject))
                invalid('The persisted object identity changed during execution replay.');
            saved.set(node.NodeId, new SaveResult(runId, savedObject));
            if (node.Kind === 'datalist-plan') {
                if (listExecution === null) {
                    const receipt = this.Bindings.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.SavedDefinition;
                    listExecution = receipt == null ? null : ListProgress.ReadObjectResult(receipt, this.Bindings.ListProgressPrimitives);
                }
                if (listExecution !== null) {
                    if (listExecution.ListId !== savedObject.Id)
                        invalid('The saved List identity differs from its execution result.');
                    for (const [key, value] of ListProgress.WorkflowResults(tree, node, listExecution, this.Bindings.ListProgressPrimitives)) {
                        const identity = new ObjectRef('workflow', value), prior = this.Bindings.Dictionary.TryGetValue(saved, key);
                        if (prior.Found && !nativeDesignObjectRefEquals(n(prior.Value).ObjectRef, identity))
                            invalid('A saved nested Workflow changed identity during replay.');
                        saved.set(key, new SaveResult(runId, identity));
                    }
                }
                else if (any(tree.Nodes, child => n(child).ParentNodeId === node.NodeId && n(child).Kind === 'workflow-plan'))
                    invalid('Nested Workflow progress requires the saved List execution result.');
            }
            let updated = new Tree({ ...n(tree.Revision), Execution: { ...n(n(tree.Revision).Execution), ActiveRootRunId: context.Task.RunId, SavedObjects: saved } }, tree.Nodes);
            updated = new Tree({ ...n(updated.Revision), Execution: { ...n(n(updated.Revision).Execution), Status: this.Bindings.AppExecution.IsComplete(updated) ? 'Completed' : 'Running' } }, updated.Nodes);
            if (await store.TrySaveAsync(updated, n(tree.Revision).VersionNo, cancellationToken))
                return;
        }
        invalid('Saved object progress could not be committed.');
    }
    static RequiredSaveNodes(tree) {
        return where(this.RequiredExecutionNodes(tree), node => !n(n(node).Contract).DeleteConnection);
    }
    static RequiredExecutionNodes(tree) {
        return where(n(tree).Nodes, node => n(node).Kind !== 'app-plan' && NativeBusinessChatDomains.ResolveKind(n(node).PlannerAgentType) !== null);
    }
}
