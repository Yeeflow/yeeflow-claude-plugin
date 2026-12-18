import { nativePlanRefEquals } from '../contracts/native-task-runtime-state.js';
import { isNativeDesignPlanAppChild, nativeListObject as n, nativeListEnumerable, anyNativeListSequence as any } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
/** All original context-bound AppExecutionPlan methods and both ConfirmationAsync overloads. */
export class NativeAppExecutionPlanRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ConfirmationAsync(context, cancellationToken, reference = null) {
        if (this.Bindings.Task(context).AgentType !== 'AppAgent')
            return this.Bindings.RuntimeState(context).GetPlanConfirmation() ?? await this.Bindings.Recovery.RestoreAsync(context, reference, cancellationToken);
        if (this.Bindings.ExecutionStore(context) === null)
            return null;
        const chatId = this.Bindings.Task(context).ChatId;
        if (chatId === null)
            return null;
        return this.Bindings.ExecutionStore(context).GetCurrentChatPlanAsync(this.Bindings.Task(context).TenantId, chatId, cancellationToken);
    }
    MatchesScope(context, tree, reference, confirmation) {
        if (n(n(tree).Revision).ChatId !== this.Bindings.Task(context).ChatId || n(tree.Revision).RevisionId !== n(confirmation).DesignRevisionId)
            return false;
        if (this.Bindings.Task(context).AgentType !== 'AppAgent')
            return n(tree.Revision).EntryAgentType === this.Bindings.Task(context).AgentType && n(tree.Revision).RootNodeId === n(reference).NodeId
                && nativePlanRefEquals(confirmation.RootPlanRef, reference);
        const requirementsPlanRef = this.Bindings.AppAgentRequirementsPlanRef(context);
        return n(tree.Revision).EntryAgentType === 'AppChatAgent' && nativePlanRefEquals(requirementsPlanRef, confirmation.RootPlanRef)
            && any(tree.Nodes, node => n(node).NodeId === reference.NodeId && n(node).ParentNodeId === n(tree.Revision).RootNodeId);
    }
    ValidateReady(context, tree, node) {
        if (this.Bindings.Task(context).AgentType !== 'AppAgent')
            return;
        if (!isNativeDesignPlanAppChild(tree, node))
            throw new NativeChildRuntimeError('InvalidDataException', 'Execution requires an application resource node.');
        for (const id of nativeListEnumerable(n(node).ExecutionDependsOn))
            if (!this.Bindings.Core.IsNodeComplete(tree, n(this.Bindings.Query.Single(tree.Nodes, candidate => n(candidate).NodeId === id))))
                throw new NativeChildRuntimeError('InvalidDataException', 'Complete every declared dependency before executing this resource.');
    }
}
