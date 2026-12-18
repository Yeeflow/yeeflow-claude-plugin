import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Complete private DataListPlanCompletion continuation record, including its ordered child IDs. */
export class NativeDataListPlanContinuationState {
    RevisionId;
    NodeId;
    ChildNodeIds;
    constructor(RevisionId, NodeId, ChildNodeIds) {
        this.RevisionId = RevisionId;
        this.NodeId = NodeId;
        this.ChildNodeIds = ChildNodeIds;
    }
}
export const nativeDataListPlanContinuationStateJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.DesignPlans.DataListPlanCompletion+ContinuationState', constructorParameters: true, members: [
        { name: 'RevisionId', type: { kind: 'string' } }, { name: 'NodeId', type: { kind: 'string' } },
        { name: 'ChildNodeIds', type: { kind: 'array', element: { kind: 'string' }, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
    ] };
/** All nine original anonymous dispatch members, bound to the complete sole Source model metadata. */
export function createNativeDataListPlanInstructionsJsonType(node, requirement, source, reference, previous) {
    return { kind: 'object', name: 'System.Object', members: [
            { name: 'Language', type: { kind: 'string' } }, { name: 'Sources', type: { kind: 'array', element: source, collection: 'System.Collections.Generic.IReadOnlyList`1' } },
            { name: 'targetRef', type: reference }, { name: 'requirements', type: { kind: 'array', element: requirement, clrArray: true } },
            { name: 'previousPlan', type: previous }, { name: 'changeRequest', type: source },
            { name: 'parentContract', type: n(node.members.find(member => member.name === 'Contract')).type },
            { name: 'parentPlan', type: node }, { name: 'currentNode', type: node },
        ] };
}
