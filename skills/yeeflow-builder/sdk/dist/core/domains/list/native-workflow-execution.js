import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativePlanRefEquals } from '../../../contracts/native-task-runtime-state.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, filterNativeListSequence as where } from './native-definition-projection.js';
/** Original generated nested-result record equality, including the unique PlanRef custom equality. */
export function nativeDesignPlanNestedWorkflowResultEquals(left, right) {
    return left === right || left !== null && right !== null && nativePlanRefEquals(left.PlanRef, right.PlanRef)
        && left.RunId === right.RunId && left.WorkflowId === right.WorkflowId && left.DefinitionHash === right.DefinitionHash;
}
/** Complete original Validate/Hash; the complete context-bound RecordAppliedAsync has one Runtime companion. */
export class NativeDataListWorkflowExecutionCore {
    Integrity;
    Primitives;
    constructor(Integrity, Primitives) {
        this.Integrity = Integrity;
        this.Primitives = Primitives;
    }
    Validate(tree, parent, definition) {
        for (const value of where(n(tree).Nodes, node => n(node).ParentNodeId === n(parent).NodeId && node.Kind === 'workflow-plan')) {
            const child = n(value), workflow = definition === null ? null : this.Primitives.SingleOrDefault(definition.Workflows, item => n(item).Key === child.Key);
            const reference = { RevisionId: child.RevisionId, NodeId: child.NodeId, ContentHash: child.ContentHash };
            let applied;
            if (workflow === null || isBuilderWhitespace(workflow.Id ?? '')
                || !(applied = this.Primitives.TryGetNestedWorkflowResult(n(n(tree.Revision).Execution).NestedWorkflowResults, child.NodeId)).Found
                || !nativePlanRefEquals(n(applied.Value).PlanRef, reference) || n(applied.Value).WorkflowId !== workflow.Id || n(applied.Value).DefinitionHash !== this.Hash(workflow))
                throw new NativeChildRuntimeError('InvalidDataException', `Complete approved List Workflow '${child.Key ?? ''}' through delegate_to_list_workflow_agent before validating or saving this Data List. Existing baseline content does not prove execution.`);
        }
    }
    Hash(definition) { return this.Integrity.Hash(this.Primitives.SerializeDesignPlanWorkflowToElement(definition)); }
}
